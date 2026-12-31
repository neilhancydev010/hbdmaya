"""Him, and her hands. Built from the MakeHuman base mesh (CC0 assets): shape targets, a trimmed skeleton, expression morphs,
plus a blazer, shirt, tie, hair and a painted skin made here.  usage: person.py <makehuman/data> <mpfb/data/textures> <out>"""
import sys, json, numpy as np, scipy.sparse as sp
from scipy.spatial import cKDTree
from scipy.interpolate import LinearNDInterpolator, NearestNDInterpolator
from scipy.ndimage import gaussian_filter
from lib import *
D, MASKS, OUT = sys.argv[1:4]; rng = np.random.default_rng(12)

V0, VT, G, cur = [], [], {}, None
for l in open(f'{D}/3dobjs/base.obj'):
    if l[:2] == 'v ': V0.append([float(x) for x in l.split()[1:4]])
    elif l[:3] == 'vt ': VT.append([float(x) for x in l.split()[1:3]])
    elif l[:2] == 'g ': cur = l.split()[1]
    elif l[:2] == 'f ': G.setdefault(cur, []).append([[int(q) - 1 for q in x.split('/')[:2]] for x in l.split()[1:]])
V0, VT = np.array(V0), np.array(VT)
quads = {k: np.array([[q[0] for q in (f + f[-1:])[:4]] for f in v]) for k, v in G.items()}; quadt = {k: np.array([[q[1] for q in (f + f[-1:])[:4]] for f in v]) for k, v in G.items()}
def target(n):
    d = np.zeros_like(V0)
    for l in open(f'{D}/targets/{n}.target'):
        if l[0] in '#\n': continue
        a = l.split(); d[int(a[0])] = [float(x) for x in a[1:4]]
    return d
def shape(ws): return V0 + sum(w * target(n) for n, w in ws.items())
skel = json.load(open(f'{D}/rigs/default.mhskel')); wts = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']; B = skel['bones']
KEEP = ['spine04', 'spine02', 'spine01', 'neck01', 'head'] + [f'{b}.{s}' for s in 'LR' for b in ['clavicle', 'upperarm01', 'lowerarm01', 'lowerarm02', 'wrist'] + [f'finger{i}-{j}' for i in range(1, 6) for j in (1, 2, 3)]]
def kept(b):
    while b and b not in KEEP: b = B[b]['parent']
    return b or KEEP[0]
W = np.zeros((len(V0), len(KEEP)))
for b, l in wts.items():
    k = KEEP.index(kept(b))
    for i, w in l: W[i, k] += w
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
joint = lambda V, n: V[skel['joints'][n]].mean(0)
def bones(V, names):
    out = []
    for n in names: p = B[n]['parent']; p = kept(p) if p else None; out.append((n, names.index(p) if p in names and p != n else -1, joint(V, B[n]['head']), joint(V, B[n]['tail'])))
    return out

# ---- mesh helpers: everything is a sparse mix of base vertices, so weights and morphs come along for free
def compact(q, uvq=None):
    if uvq is None: u, i = np.unique(q, return_inverse=True); return u, i.reshape(q.shape), None
    key = q.astype(np.int64) * 100000 + uvq; k, i = np.unique(key, return_inverse=True); return k // 100000, i.reshape(q.shape), k % 100000
def subdivide(q, n):
    e = np.sort(np.concatenate([q[:, [i, (i + 1) % 4]] for i in range(4)]), 1); ue, inv = np.unique(e, axis=0, return_inverse=True); inv = inv.ravel().reshape(4, -1).T; E, F = len(ue), len(q)
    r = np.concatenate([np.arange(n), n + np.repeat(np.arange(E), 2), n + E + np.repeat(np.arange(F), 4)]); c = np.concatenate([np.arange(n), ue.ravel(), q.ravel()]); d = np.concatenate([np.ones(n), np.full(2 * E, .5), np.full(4 * F, .25)]); M = sp.csr_matrix((d, (r, c)), (n + E + F, n)); m = n + E + np.arange(F)
    nq = np.concatenate([np.stack([q[:, i], n + inv[:, i], m, n + inv[:, (i + 3) % 4]], 1) for i in range(4)]); return M, nq
def laplace(q, n, it, lam=.5, pin=None):
    e = np.concatenate([q[:, [i, (i + 1) % 4]] for i in range(4)]); A = sp.csr_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)); A = ((A + A.T) > 0).astype(float); dg = np.asarray(A.sum(1)).ravel(); L = sp.diags(1 / np.maximum(dg, 1)) @ A; M = sp.eye(n)
    k = np.full(n, lam) if pin is None else lam * (1 - pin); S = sp.diags(1 - k) + sp.diags(k) @ L
    for _ in range(it): M = S @ M
    return sp.csr_matrix(M)
tri = lambda q: (lambda t: t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])])(np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]))
def skin4(w):
    i = np.argsort(-w, 1)[:, :4]; v = np.take_along_axis(w, i, 1); return i, v / np.maximum(v.sum(1, keepdims=True), 1e-9)
def smoothN(P, q): return vnormals(P, tri(q))

def write_skin(g, names, bn):
    base = len(g.j['nodes']); 
    for n, p, h_, t in bn: g.j['nodes'].append(dict(name=n.replace('.', '_'), translation=(h_ - (bn[p][2] if p >= 0 else 0)).tolist()))
    for i, (n, p, *_r) in enumerate(bn):
        if p >= 0: g.j['nodes'][base + p].setdefault('children', []).append(base + i)
        else: g.j['scenes'][0]['nodes'].append(base + i)
    ib = np.tile(np.eye(4), (len(bn), 1, 1)); ib[:, :3, 3] = [-b[2] for b in bn]; a = g.acc(ib.transpose(0, 2, 1).reshape(-1, 16).astype(np.float32), 'MAT4'); g.j.setdefault('skins', []).append(dict(joints=list(range(base, base + len(bn))), inverseBindMatrices=a, skeleton=base)); return len(g.j['skins']) - 1

# ==================================================================== him
him = shape({'macrodetails/caucasian-male-young': .5, 'macrodetails/african-male-young': .3, 'macrodetails/asian-male-young': .2, 'macrodetails/universal-male-young-averagemuscle-averageweight': 1, 'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions': .35,
    'head/head-round': .45, 'head/head-fat-incr': .3, 'head/head-age-decr': .5, 'cheek/l-cheek-volume-incr': .3, 'cheek/r-cheek-volume-incr': .3, 'chin/chin-prominent-decr': .15, 'chin/chin-height-decr': .2, 'nose/nose-scale-horiz-incr': .3, 'nose/nose-point-width-incr': .3, 'nose/nose-hump-decr': .2, 'mouth/mouth-lowerlip-volume-incr': .15, 'mouth/mouth-upperlip-volume-incr': .1, 'mouth/mouth-scale-horiz-decr': .15, 'eyes/l-eye-scale-incr': .6, 'eyes/r-eye-scale-incr': .6, 'eyes/l-eye-height2-incr': .25, 'eyes/r-eye-height2-incr': .25, 'chin/chin-width-decr': .15, 'torso/torso-scale-horiz-incr': .35, 'torso/torso-vshape-incr': .25, 'mouth/mouth-dimples-in': .4, 'mouth/mouth-angles-up': .35})
U = 'expression/units/caucasian/'; ex = lambda **k: sum(w * target(U + n.replace('_', '-')) for n, w in k.items())
MORPH = dict(smile=ex(mouth_corner_puller=.85, mouth_part_later=.12, mouth_retraction=.15) + .3 * (target('cheek/l-cheek-trans-up') + target('cheek/r-cheek-trans-up')) + .3 * ex(eye_left_slit=1, eye_right_slit=1), open=ex(mouth_open=.85, mouth_parling=.12), blink=ex(eye_left_closure=1, eye_right_closure=1), brow=ex(eyebrows_left_up=1, eyebrows_right_up=1), worry=ex(eyebrows_left_inner_up=1, eyebrows_right_inner_up=1, mouth_depression=.35), flat=ex(mouth_compression=.55, mouth_retraction=.25))
bn = bones(him, KEEP); J = {n: h_ for n, _, h_, _ in bn}; ti = {n: t for n, _, _, t in bn}
g = GLB(); sk = write_skin(g, KEEP, bn); dom = W.argmax(1); neckY = J['neck01'][1]; headC = J['head']
eye = {s: him[np.unique(quads[f'helper-{s}-eye'])] for s in 'lr'}; EC = {s: (e.min(0) + e.max(0)) / 2 for s, e in eye.items()}; ER = {s: (e.max(0) - e.min(0)).mean() / 2 for s, e in eye.items()}
print('neck', J['neck01'], 'head', headC, 'eyes', EC, ER, 'wrist', J['wrist.L'], 'top', him[:13380, 1].max(), 'shoulder', J['upperarm01.L'])


lin = lambda c: np.asarray(c) ** 2.2
from PIL import Image as PI
def mask(n): a = np.asarray(PI.open(f'{MASKS}/mpfb_{n}.jpg').convert('L'), float) / 255; uv = np.zeros((len(V0), 2)); uv[quads['body'].ravel()] = VT[quadt['body'].ravel()]; return a[np.clip(((1 - uv[:, 1]) * a.shape[0]).astype(int), 0, a.shape[0] - 1), np.clip((uv[:, 0] * a.shape[1]).astype(int), 0, a.shape[1] - 1)]
LIPS, EARS, LIDS, NAILS, INM = [mask(n) for n in ('lips', 'ears', 'eyelids', 'fingernails', 'inside-mouth')]
def occlusion(P, N, trisets, n=72, far=1.6):
    import bpy  # brings mathutils
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    V = np.concatenate([t[0] for t in trisets]); off = np.cumsum([0] + [len(t[0]) for t in trisets[:-1]]); F = np.concatenate([t[1] + o for t, o in zip(trisets, off)]); T = BVHTree.FromPolygons(V.tolist(), F.tolist()); k = np.arange(n) + .5; ph = np.arccos(1 - 2 * k / n); th = np.pi * (1 + 5 ** .5) * k; S = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], -1); out = np.ones(len(P))
    for i, (p, q) in enumerate(zip(P, N)):
        c = S @ q; hit = tot = 0.
        for d, w in zip(S[c > .1], c[c > .1]): r = T.ray_cast(Vector(p + q * .012), Vector(d), far); tot += w; hit += w * (1 - r[3] / far) if r[0] is not None else 0
        out[i] = 1 - hit / tot
    return out
def body_part(P, Wm, keepq, morphs, colour, name, g, sk, sub=1, extra_occ=(), ao=True):
    """Pick quads of the body, round them off once, paint vertex colour."""
    q = quads['body'][keepq]; vi, qi, _ = compact(q); n = len(vi); M = sp.csr_matrix((np.ones(n), (np.arange(n), vi)), (n, len(P)))
    for _ in range(sub):
        S_, qi2 = subdivide(qi, M.shape[0]); e = np.sort(np.concatenate([qi2[:, [i, (i + 1) % 4]] for i in range(4)]), 1); ue, c = np.unique(e, axis=0, return_counts=True); pin = np.zeros(S_.shape[0]); pin[ue[c == 1].ravel()] = 1; M = laplace(qi2, S_.shape[0], 1, .42, pin) @ S_ @ M; qi = qi2
    X = M @ P; N = smoothN(X, qi); w = M @ Wm; ij, wv = skin4(w); col = colour(X, N, M); 
    if ao: col = np.c_[col, occlusion(X, N, [(X, tri(qi))] + list(extra_occ)) ** 1.25]
    mo = {k: (M @ d, smoothN(X + M @ d, qi) - N) for k, d in morphs.items()}; g.mesh(name, dict(pos=X, nor=N, idx=tri(qi), col=col, joints=ij, weights=wv), mo or None, skin=sk); return X, N, qi

def scalpf(X):
    hy, hz, hx_ = X[:, 1] - headC[1], X[:, 2] - headC[2], np.abs(X[:, 0]); fore = .91 + .10 * np.cos(hx_ * 4.2)
    line = np.where(hz > .55, fore, np.interp(hz, [-1.2, -.6, -.2, .12, .3, .55], [-.32, -.25, .02, .32, .22, .77])); return sstep(-.05, .07, hy - line + .05 * fbm(X[:, 0] * 5, X[:, 1] * 5, X[:, 2] * 5, 2)) * (hx_ < .95)
def paint(base, lip, headc, nail, P0):
    def f(X, N, M):
        c = np.tile(np.array(hexc(base)), (len(X), 1)); lips, ears, lids, nails, inm = [np.clip(M @ m, 0, 1)[:, None] for m in (LIPS, EARS, LIDS, NAILS, INM)]
        c *= (1 + .07 * fbm(X[:, 0] * 2.2, X[:, 1] * 2.2, X[:, 2] * 2.2, 3) + .045 * fbm(X[:, 0] * 14, X[:, 1] * 14, X[:, 2] * 14, 2))[:, None]
        if headc is not None:
            y, z, x = X[:, 1] - headc[1], X[:, 2], np.abs(X[:, 0]); g3 = lambda cx, cy, cz, r: np.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / r ** 2)[:, None]
            red = .55 * g3(.42, .12, 1.25, .28) + .8 * g3(0, .14, 1.65, .16) + .5 * ears; c = c * (1 - red * np.array([-.05, .14, .16])); dark = .45 * g3(.3, .26, 1.32, .11) + .5 * g3(.12, .4, 1.4, .1); c *= 1 - .24 * dark
            beard = g3(0, -.02, 1.55, .13) * .9 + g3(0, -.52, 1.3, .3) * .55 + g3(.42, -.35, .95, .35) * .4; c = mix(c, np.array(hexc('#4a352c')), np.clip(beard, 0, 1) * .22); fore = sstep(.62, 1.0, y)[:, None]; c *= 1 + .05 * fore
        c = mix(c, np.array(hexc(lip)) * (1 + .1 * fbm(X[:, 0] * 30, X[:, 1] * 9, 0, 2))[:, None], sstep(.25, .8, lips) * .85); c = mix(c, c * np.array([.8, .72, .7]), lids * .5); c = mix(c, np.array(hexc(nail)), sstep(.3, .7, nails) * .8); c = mix(c, np.array(hexc('#4a1418')), sstep(.3, .7, inm))
        if headc is not None: c = mix(c, np.array(hexc('#1c1311')), scalpf(X)[:, None] * .92)
        return lin(np.clip(c, 0, 1))
    return f

qb = quads['body']; HANDB = [KEEP.index(k) for k in KEEP if 'finger' in k or 'wrist' in k]; wrist_along = {s: (lambda a, b: (him - a) @ ((b - a) / np.linalg.norm(b - a)))(J[f'lowerarm02.{s}'], J[f'wrist.{s}']) for s in 'LR'}; La = {s: np.linalg.norm(J[f'wrist.{s}'] - J[f'lowerarm02.{s}']) for s in 'LR'}
ishead = np.isin(dom, [KEEP.index('head'), KEEP.index('neck01')]) | ((him[:, 1] > neckY - .75) & (np.abs(him[:, 0]) < 1.0)); ishand = np.isin(dom, HANDB) | sum([(np.isin(dom, [KEEP.index(f'lowerarm02.{s}')]) & (wrist_along[s] > La[s] - .55)) for s in 'LR']).astype(bool)
print('painting skin'); HX, HN, HQ = body_part(him, W, ishead[qb].all(1), MORPH, paint('#b6937a', '#9c6f64', headC, '#c08f74', him), 'head_skin', g, sk); body_part(him, W, ishand[qb].all(1), {}, paint('#a37f66', '#9c6f64', None, '#cf9d83', him), 'hands', g, sk, 1)
for nm, k in (('teeth', ('helper-upper-teeth', 'helper-lower-teeth')), ('tongue', ('helper-tongue',))):
    q = np.concatenate([quads[x] for x in k]); vi, qi, _ = compact(q); X = him[vi]; N = smoothN(X, qi); ij, wv = skin4(W[vi]); g.mesh(nm, dict(pos=X, nor=N, idx=tri(qi), joints=ij, weights=wv), {'open': (MORPH['open'][vi], N * 0), 'smile': (MORPH['smile'][vi], N * 0)}, skin=sk)

# ---- clothes, grown from the fitted body-suit helper
tq = quads['helper-tights']; cy = him[tq][:, :, 1].mean(1); cx = np.abs(him[tq][:, :, 0]).mean(1); armw = lambda s: sum(W[:, KEEP.index(k)] for k in KEEP if k.endswith('.' + s) and 'clav' not in k)
isarm = np.maximum(armw('L'), armw('R')); al = np.maximum(wrist_along['L'] / La['L'] * (him[:, 0] > 0), wrist_along['R'] / La['R'] * (him[:, 0] < 0)); leg = np.zeros(len(him)); hipY = joint(him, B['spine05']['head'])[1]
arm_q = isarm[tq].mean(1) > .5; keep = np.where(arm_q, (al[tq].max(1) < .90), (cy > hipY - .2))
def garment(keep, it, off, sub=1):
    q = tq[keep]; vi, qi, _ = compact(q); n = len(vi); M = sp.csr_matrix((np.ones(n), (np.arange(n), vi)), (n, len(him)))
    for _ in range(sub): S_, qi2 = subdivide(qi, M.shape[0]); M = S_ @ M; qi = qi2
    e = np.sort(np.concatenate([qi[:, [i, (i + 1) % 4]] for i in range(4)]), 1); ue, c = np.unique(e, axis=0, return_counts=True); pin = np.zeros(M.shape[0]); pin[ue[c == 1].ravel()] = .8; L = laplace(qi, M.shape[0], it, .55, pin); X = L @ (M @ him); N = smoothN(X, qi); N *= np.sign(np.sum(N * (X - X.mean(0)))) if 0 else 1; w = L @ (M @ W); a = (M @ isarm); X = X + N * off(X, N, a)[:, None]; return X, qi, w, a
def jo(X, N, a):
    o = mix(.15, .115, sstep(.3, .9, a)); pad = np.exp(-((np.abs(X[:, 0]) - 1.72) / .42) ** 2 - ((X[:, 1] - J['upperarm01.L'][1] - .32) / .4) ** 2) * .12; folds = .035 * fbm(X[:, 0] * 1.1, X[:, 1] * 2.6, X[:, 2] * 1.3, 3)
    for s in 'LR': el = J[f'lowerarm01.{s}']; ax = J[f'wrist.{s}'] - J[f'upperarm01.{s}']; ax = ax / np.linalg.norm(ax); u = (X - el) @ ax; folds = folds + a * .05 * np.exp(-(u / .8) ** 2) * np.sin(u * 13 + 2.2 * perlin(X[:, 0] * 1.3, X[:, 1] * 1.3, X[:, 2] * 1.3)) + a * .022 * np.sin(u * 7 + 5 * perlin(X[:, 0] * .8, X[:, 1] * .8, X[:, 2] * .8 + 5))
    waist = (1 - a) * .20 * np.exp(-((X[:, 1] - (hipY + 1.35)) / 1.0) ** 2); tap = np.zeros(len(X))
    for s, sg in (('L', 1), ('R', -1)): ax = J[f'wrist.{s}'] - J[f'lowerarm01.{s}']; L_ = np.linalg.norm(ax); tap = np.maximum(tap, sstep(.45, .95, ((X - J[f'lowerarm01.{s}']) @ (ax / L_)) / L_) * (X[:, 0] * sg > 0) * sstep(.5, .9, a))
    return (o + pad + folds + waist) * (1 - .42 * tap)
JX, JQ, JW, JA = garment(keep, 7, jo); SX, SQ, SW, SA = garment(keep & ~arm_q, 5, lambda X, N, a: .045 + .012 * fbm(X[:, 0] * 2, X[:, 1] * 1.2, X[:, 2], 2))
CX, CQ, CW, CA = garment(arm_q & (al[tq].min(1) > .3) & (al[tq].max(1) < 1.0), 3, lambda X, N, a: .05 + 0 * a)
fr = (smoothN(JX, JQ)[:, 2] > .12) & (JX[:, 2] > 0) & (JA < .4); zi = LinearNDInterpolator(JX[fr][:, :2], JX[fr][:, 2]); zn = NearestNDInterpolator(JX[fr][:, :2], JX[fr][:, 2]); zf = lambda x, y: (lambda a: np.where(np.isnan(a), zn(x, y), a))(zi(x, y))
fs = (smoothN(SX, SQ)[:, 2] > .12) & (SX[:, 2] > 0); si = LinearNDInterpolator(SX[fs][:, :2], SX[fs][:, 2]); sn = NearestNDInterpolator(SX[fs][:, :2], SX[fs][:, 2]); zs = lambda x, y: (lambda a: np.where(np.isnan(a), sn(x, y), a))(si(x, y))
YT, YB = neckY - .55, neckY - 3.05; vee = lambda y: .06 + .66 * np.clip((y - YB) / (YT - YB), 0, 1.4) ** .85   # half-width of the opening
jt = cKDTree(JX); near = lambda P: JW[jt.query(P, k=4)[1]].mean(1)
def add(name, P, q, w=None, uv=None, ao=None, two=True):
    N = smoothN(P, q); ij, wv = skin4(near(P) if w is None else w); m = dict(pos=P, nor=N, idx=tri(q), joints=ij, weights=wv, col=np.repeat((np.ones(len(P)) if ao is None else ao)[:, None], 3, 1), uv=uv if uv is not None else P[:, :2] * .5); g.mesh(name, m, skin=sk)
open_ = lambda P: sstep(0, .5, np.abs(P[:, 0]) - vee(P[:, 1]) + .1)
JN = smoothN(JX, JQ); add('jacket', JX, JQ, JW, ao=.55 + .45 * occlusion(JX, JN, [(JX, tri(JQ)), (HX, tri(HQ))], 40, 1.4)); kq = (SX[SQ][:, :, 1].max(1) < neckY - .06 - .30 * (SX[SQ][:, :, 2].mean(1) > .5)); add('shirt', SX, SQ[kq], SW, ao=np.ones(len(SX)))
add('cuffs', CX, CQ, CW, two=True)
def sheet(fn, nu, nv): u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv)); P = fn(u, v); a = np.arange(nu * nv).reshape(nv, nu); return P.reshape(-1, 3), np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, 1:], a[1:, :-1]], -1).reshape(-1, 4), np.stack([u, v], -1).reshape(-1, 2)
def thick(P, q, uv, t, nu, nv): # give a sheet a back and rolled edges
    N = smoothN(P, q); n = len(P); e = np.minimum(np.minimum(uv[:, 0], 1 - uv[:, 0]) * nu / 2, np.minimum(uv[:, 1], 1 - uv[:, 1]) * nv / 2).clip(0, 1) ** .5; return np.concatenate([P + N * (t * e)[:, None], P - N * (t * e * .4)[:, None]]), np.concatenate([q, q[:, ::-1] + n]), np.concatenate([uv, uv])
for sx, nm in ((1, 'lapel_l'), (-1, 'lapel_r')):
    def lap(u, v): # v: collar (0) to button (1), u: opening edge to outer edge
        y = mix(YT + .5, YB, v); wd = np.interp(v, [0, .12, .235, .25, .3, .55, 1], [.42, .5, .56, .40, .74, .60, .05]); x = vee(y) - .03 + u * wd; y2 = y + u * np.interp(v, [0, .24, .25, .3, 1], [-.02, .02, .06, .12, .0]) ; roll = .055 * np.sin(np.pi * np.clip(u * 1.0, 0, 1)) + .05 * (1 - u) ** 3; return np.stack([sx * x, y2, zf(sx * x, y2) + .035 + roll * sstep(1, .85, v)], -1)
    P, q, uv = sheet(lap, 14, 70); q = q if sx > 0 else q[:, ::-1]; nz = smoothN(P, q)[:, 2].mean(); q = q if nz > 0 else q[:, ::-1]; P, q, uv = thick(P, q, uv, .035, 14, 70); add(nm, P, q, uv=uv * 2)
# neck ring for the shirt collar
ny = neckY - .02; nr = HX[(np.abs(HX[:, 1] - ny) < .12)]; NC = np.array([0, ny, (nr[:, 2].max() + nr[:, 2].min()) / 2]); an = np.arctan2(nr[:, 0], nr[:, 2] - NC[2]); rr = np.hypot(nr[:, 0], nr[:, 2] - NC[2]); o = np.argsort(an); ra = lambda a: np.interp((a + np.pi) % (2 * np.pi) - np.pi, an[o], gaussian_filter(rr[o], 6, mode='wrap'))
tilt = lambda a: -.30 * np.cos(a)  # lower at the throat
for sx, nm in ((1, 'collar_l'), (-1, 'collar_r')):
    def col_(u, v):
        a = sx * mix(.10, np.pi + .02, u); L = np.interp(u, [0, .06, .18, .32, 1], [.50, .62, .47, .42, .42]); st_ = np.clip(v / .32, 0, 1); fo = np.clip((v - .32) / .68, 0, 1); top = ny + .12 + tilt(a); y = np.where(v < .32, top - .34 * (1 - st_), top - fo * L + .015 * np.sin(fo * 3)); r = ra(a) + .05 + .02 * st_ + np.where(v < .32, 0, .05 * np.sin(np.minimum(fo * 4, 1.57)) + .13 * fo ** 1.3); a2 = a + sx * np.interp(u, [0, .2, 1], [.10, .02, 0]) * fo; return np.stack([np.sin(a2) * r, y, NC[2] + np.cos(a2) * r * 1.02], -1)
    P, q, uv = sheet(col_, 40, 16); c = P - NC; q = q if np.sum(smoothN(P, q) * (c * [1, 0, 1])) > 0 else q[:, ::-1]; P, q, uv = thick(P, q, uv, .02, 40, 16); w = np.zeros((len(P), len(KEEP))); w[:, KEEP.index('neck01')] = .35; w[:, KEEP.index('spine01')] = .65; add(nm, P, q, w, uv=uv * [6, 1])
for _ in (0,):
    def jc(u, v): a = mix(.95, 2 * np.pi - .95, u); f = np.minimum(u, 1 - u) * 2; r = ra(a) + .20 + .10 * np.sin(v * 1.5) + .22 * v ** 2; y = ny + .02 - .12 * np.cos(a) - .10 + .30 * (1 - v) ** 1.0 * sstep(0, .25, f) - .28 * v - .12 * (1 - sstep(0, .3, f)); return np.stack([np.sin(a) * r * 1.06, y, NC[2] + np.cos(a) * r * 1.02 - .02], -1)
    P, q, uv = sheet(jc, 50, 10); c = P - NC; q = q if np.sum(smoothN(P, q) * (c * [1, 0, 1])) > 0 else q[:, ::-1]; P, q, uv = thick(P, q, uv, .03, 50, 10); w = np.zeros((len(P), len(KEEP))); w[:, KEEP.index('neck01')] = .2; w[:, KEEP.index('spine01')] = .8; add('jcollar', P, q, w, uv=uv * [2, .4])
ky = ny - .40; kz = NC[2] + ra(0.) + .10
def knot(u, v): a = u * 2 * np.pi; y = ky + .13 - v * .40; w_ = mix(.17, .105, v) * np.sin(np.pi * np.clip(v * .92 + .04, 0, 1)) ** .35; return np.stack([np.sin(a) * w_, y, kz + .035 + .02 * v + np.cos(a) * .085 * np.sin(np.pi * np.clip(v * .92 + .04, 0, 1)) ** .4], -1)
P, q, uv = sheet(knot, 22, 14); q = q if np.sum(smoothN(P, q) * (P - P.mean(0))) > 0 else q[:, ::-1]; w = np.zeros((len(P), len(KEEP))); w[:, KEEP.index('neck01')] = .3; w[:, KEEP.index('spine01')] = .7; add('knot', P, q, w, uv=uv * [1, .4])
def blade(u, v): y = mix(ky - .24, YB - .5, v); wd = np.interp(v, [0, .06, .5, 1], [.085, .13, .24, .31]); x = (u - .5) * 2 * wd; z = np.maximum(zs(x * .3, y), mix(kz + .02, 0, sstep(0, .25, v))) + .085 + .03 * np.cos((u - .5) * 3.1) + .015 * np.sin(v * 5) - .02 * np.exp(-((u - .5) / .1) ** 2 - (v / .12) ** 2); return np.stack([x, y, z], -1)
P, q, uv = sheet(blade, 13, 40); q = q if smoothN(P, q)[:, 2].mean() > 0 else q[:, ::-1]; P, q, uv = thick(P, q, uv, .02, 13, 40); add('tie', P, q, uv=uv * [1, 3.4])
meta = dict(yb=float(YB), yt=float(YT)); g.j['asset']['extras'] = meta

# ---- hair, brows, lashes: tapered ribbons
def ribbons(roots, dirs, length, width, segs, curl, grav, headc, rnd_=.25, name='hair', flat_=.5, lift=0):
    n = len(roots); t = np.linspace(0, 1, segs + 1); P = np.zeros((n, segs + 1, 3)); P[:, 0] = roots; d = dirs.copy(); ph = rng.uniform(0, 6.28, n); fr_ = rng.uniform(.75, 1.25, n); st = length / segs; side0 = np.cross(dirs, rng.normal(size=(n, 3))); side0 /= np.linalg.norm(side0, axis=1, keepdims=True); up2 = np.cross(dirs, side0)
    for i in range(segs):
        o = P[:, i] - headc; o /= np.linalg.norm(o, axis=1, keepdims=True); d = d + grav(P[:, i], o, t[i]) / segs + (side0 * np.cos(ph + t[i] * 7 * fr_)[:, None] + up2 * np.sin(ph + t[i] * 7 * fr_)[:, None]) * (curl / segs)[:, None]; d /= np.linalg.norm(d, axis=1, keepdims=True); P[:, i + 1] = P[:, i] + d * st[:, None]
    return strips(P, width, headc, flat_, .3)
def strips(P, width, headc, flat_, deep):
    n, segs = P.shape[0], P.shape[1] - 1; t = np.linspace(0, 1, segs + 1); roots = P[:, 0]
    T_ = np.gradient(P, axis=1); T_ /= np.linalg.norm(T_, axis=2, keepdims=True); O = P - headc; O /= np.linalg.norm(O, axis=2, keepdims=True); S = np.cross(T_, O); S /= np.maximum(np.linalg.norm(S, axis=2, keepdims=True), 1e-6); tw = rng.uniform(-.7, .7, n)[:, None, None]; S = S * np.cos(tw) + O * np.sin(tw); Nn = np.cross(S, T_); Nn *= np.sign(np.sum(Nn * O, 2, keepdims=True)); w = width[:, None] * np.interp(t, [0, .15, .6, 1], [.8, 1, .85, .1])[None]
    A = P - S * w[..., None] / 2; Bb = P + S * w[..., None] / 2; V = np.stack([A, Bb], 2).reshape(-1, 3); Nv = np.stack([Nn - S * flat_, Nn + S * flat_], 2).reshape(-1, 3); Nv /= np.linalg.norm(Nv, axis=1, keepdims=True); b = (np.arange(n) * (segs + 1) * 2)[:, None, None] + (np.arange(segs) * 2)[None, :, None]; F = (b + np.array([0, 1, 2, 1, 3, 2])[None, None]).reshape(-1, 3); dep = np.clip((np.linalg.norm(P - roots[:, None], axis=2) / deep), .0, 1); c = np.repeat((.35 + .65 * dep)[..., None], 2, 2).reshape(-1); uv = np.stack([np.tile([0, 1], n * (segs + 1)), np.repeat(np.tile(t, n), 2)], -1); return dict(pos=V, nor=Nv, idx=F, uv=uv, col=np.repeat(c[:, None], 3, 1))
def scatter(X, N, q, dens): # dens per vertex -> random points
    f = tri(q); a = np.linalg.norm(np.cross(X[f[:, 1]] - X[f[:, 0]], X[f[:, 2]] - X[f[:, 0]]), axis=1) * dens[f].mean(1); return f, a
def pick(X, N, q, dens, n): f, a = scatter(X, N, q, dens); i = rng.choice(len(f), n, p=a / a.sum()); b = rng.dirichlet([1, 1, 1], n)[:, :, None]; return (X[f[i]] * b).sum(1), (lambda m: m / np.linalg.norm(m, axis=1, keepdims=True))((N[f[i]] * b).sum(1))
scalp = scalpf(HX); HC = headC + [0, .55, -.05]
top = lambda R_: sstep(.62, 1.05, R_[:, 1] - headC[1])
sk_t = cKDTree(HX); SEG = 7; ts = np.linspace(0, 1, SEG + 1)
def clear(P, gap):
    d, i = sk_t.query(P); n_ = HN[i]; h_ = np.sum((P - HX[i]) * n_, 1); return P + n_ * np.maximum(gap - h_, 0)[:, None]
def guides(n):
    R1, N1 = pick(HX, HN, HQ, scalp, n); tp = top(R1); fr_ = sstep(.2, .9, R1[:, 2] - headC[2]) * tp; ln = mix(.13, .46, tp) * (1 + .1 * fr_) * rng.uniform(.8, 1.18, n); side = np.sign(R1[:, 0] + .15)[:, None] * np.array([1, 0, 0])
    lay = np.stack([.25 * np.ones(n), np.zeros(n), np.ones(n)], 1) * (.95 * tp)[:, None] + side * (.45 * tp)[:, None] + (1 - tp)[:, None] * np.array([0, -1, -.35]); d = N1 * mix(.10, .62, tp)[:, None] + lay * .75 + rng.normal(size=(n, 3)) * .16; d /= np.linalg.norm(d, axis=1, keepdims=True)
    P = np.zeros((n, SEG + 1, 3)); P[:, 0] = R1; ph = rng.uniform(0, 6.28, n); sp_ = rng.choice([-1, 1], n) * rng.uniform(5, 8.5, n); amp = mix(.35, 3.3, tp)
    for i in range(SEG):
        o = sk_t.query(P[:, i])[1]; o = HN[o]; s0 = np.cross(d, o); s0 /= np.maximum(np.linalg.norm(s0, axis=1, keepdims=True), 1e-6); u0 = np.cross(s0, d); a_ = ph + ts[i] * sp_; d = d + (s0 * np.cos(a_)[:, None] + u0 * np.sin(a_)[:, None] * .7) * (amp / SEG)[:, None] - np.array([0, 1, 0]) * (mix(.5, .6, tp) * ts[i] / SEG * 3)[:, None] - o * (.75 * ts[i] / SEG * 3); d /= np.linalg.norm(d, axis=1, keepdims=True); P[:, i + 1] = clear(P[:, i] + d * (ln / SEG)[:, None], .02 + .10 * tp * min(1, ts[i] * 3))
    return P, tp
GP_, gt_ = guides(760); gk = cKDTree(GP_[:, 0]); R1, N1 = pick(HX, HN, HQ, scalp, 6400); _, gi = gk.query(R1 + rng.normal(size=R1.shape) * .03); off = R1 - GP_[gi, 0]; tp = gt_[gi]
sc = rng.uniform(.82, 1.08, len(R1)); Pc = R1[:, None] + (GP_[gi] - GP_[gi, :1]) * sc[:, None, None] - off[:, None] * (.78 * ts[None, :, None] ** .8) + rng.normal(size=(len(R1), 1, 3)) * .045 * ts[None, :, None] ** 1.5
Pc = np.stack([Pc[:, 0]] + [clear(Pc[:, i], .02) for i in range(1, SEG + 1)], 1)
hair = strips(Pc, mix(.020, .034, tp) * rng.uniform(.6, 1.3, len(R1)), HC, .9, .22)
cp = HX[scalp > .5]; hm = {k: v for k, v in hair.items()}; g.mesh('hair', hm); 
# brows follow the ridge above each eye
br = []
for s, sx in (('l', 1), ('r', -1)):
    c = EC[s]; n = 170; u = rng.beta(1.1, 1.15, n); x = np.interp(u, [0, 1], [c[0] * sx - .185, c[0] * sx + .25]); yb_ = c[1] + np.interp(u, [0, .25, .62, 1], [.232, .252, .268, .215]); half = np.interp(u, [0, .15, .6, 1], [.034, .046, .036, .008]); y = yb_ + half * rng.uniform(-1, 1, n); f = HX[:, 2] > headC[2] + .3; t_ = cKDTree(HX[f][:, :2]); z = LinearNDInterpolator(HX[f][:, :2], HX[f][:, 2])(np.stack([x * sx, y], -1)); r = np.stack([x * sx, y, z + .004], -1); d = np.stack([sx * np.interp(u, [0, .2, 1], [.25, .9, 1]), np.interp(u, [0, .2, .6, 1], [.95, .5, .1, -.35]) + (yb_ - y) * 5, np.full(n, -.05)], -1) + rng.normal(size=(n, 3)) * .1; d[:, 2] = -.25 * np.abs(x) - .02; d /= np.linalg.norm(d, axis=1, keepdims=True); br.append(ribbons(r, d, rng.uniform(.07, .115, n), np.full(n, .0075), 2, np.zeros(n), lambda P, o, t: 0 * P, HC, flat_=.2))
bm = join(*br); bvi = cKDTree(HX).query(bm['pos'])[1]
hq_ = ishead[qb].all(1); q0 = quads['body'][hq_]; vi0, _, _ = compact(q0); near0 = cKDTree(him[vi0]); d_, i_ = near0.query(bm['pos'], k=3); wd_ = 1 / (d_ + 1e-3); wd_ /= wd_.sum(1, keepdims=True); mv = lambda D_: (D_[vi0][i_] * wd_[..., None]).sum(1)
bw = np.zeros((len(bm['pos']), len(KEEP))); bw[:, KEEP.index('head')] = 1; ij, wv = skin4(bw); g.mesh('brows', dict(**bm, joints=ij, weights=wv), {k: (mv(MORPH[k]), bm['nor'] * 0) for k in ('brow', 'worry', 'smile')}, skin=sk)
la = []; 
for k in ('l', 'r'):
    for j in (1, 2): la.append(quads[f'helper-{k}-eyelashes-{j}'])
q = np.concatenate(la); vi, qi, _ = compact(q); X = him[vi]; N = smoothN(X, qi); ij, wv = skin4(W[vi]); ec = np.where(X[:, :1] > 0, EC['l'], EC['r']); dr = cKDTree(HX).query(X)[0]; up_ = X[:, 1] > ec[:, 1] - .02; g.mesh('lashes', dict(pos=X, nor=N, idx=tri(qi), uv=np.stack([np.arctan2(X[:, 0] - ec[:, 0], .16 * np.ones(len(X))) * 1.6, np.clip(dr / .06, 0, 1) * np.where(up_, .5, .5) + np.where(up_, 0, .5)], -1), joints=ij, weights=wv), {k: (MORPH[k][vi], N * 0) for k in ('blink', 'smile')}, skin=sk)
g.j['asset']['extras'].update(eyeL=EC['l'].tolist(), eyeR=EC['r'].tolist(), eyeRad=float(ER['l']), ny=float(neckY), hip=float(hipY)); g.save(f'{OUT}/him.raw.glb')

# ==================================================================== her right hand and forearm
her = shape({'macrodetails/caucasian-female-young': .55, 'macrodetails/african-female-young': .2, 'macrodetails/asian-female-young': .25, 'macrodetails/universal-female-young-averagemuscle-averageweight': 1, 'armslegs/r-hand-fingers-length-incr': .25, 'armslegs/r-hand-fingers-diameter-decr': .3})
KR = ['lowerarm01.R', 'lowerarm02.R', 'wrist.R'] + [k for k in KEEP if k.startswith('finger') and k.endswith('.R')]; g2 = GLB(); bh = bones(her, KR); sk2 = write_skin(g2, KR, bh); WR = W[:, [KEEP.index(k) for k in KR]]; keepv = WR.sum(1) > .55; WR = WR / np.maximum(WR.sum(1, keepdims=True), 1e-9); JH = {n: h_ for n, _, h_, _ in bh}
ax_h = JH['wrist.R'] - JH['lowerarm02.R']; alh = (her - JH['lowerarm02.R']) @ (ax_h / np.linalg.norm(ax_h)); body_part(her, WR, keepv[qb].all(1) & (alh[qb].min(1) > np.linalg.norm(ax_h) * .14), {}, paint('#c98f68', '#99564c', None, '#e3a99a', her), 'arm', g2, sk2, 1)
tq = quads['helper-tights']; k2 = keepv[tq].all(1); ax = JH['wrist.R'] - JH['lowerarm02.R']; along = (her - JH['lowerarm02.R']) @ (ax / np.linalg.norm(ax)); k2 &= along[tq].max(1) < np.linalg.norm(ax) * .62; q = tq[k2]; vi, qi, _ = compact(q); n = len(vi); M = sp.csr_matrix((np.ones(n), (np.arange(n), vi)), (n, len(her)))
for _ in range(2): S_, qi2 = subdivide(qi, M.shape[0]); M = S_ @ M; qi = qi2
L = laplace(qi, M.shape[0], 4, .5, None); X = L @ (M @ her); N = smoothN(X, qi); ca = (X - JH['lowerarm02.R']) @ (ax / np.linalg.norm(ax)); X = X + N * (.11 + .03 * sstep(1.5, .2, np.abs(ca)) + .028 * np.sin(ca * 9 + 3 * perlin(X[:, 0], X[:, 1], X[:, 2])) + .03 * fbm(X[:, 0] * 2, X[:, 1] * 2, X[:, 2] * 2, 2))[:, None]; ij, wv = skin4(L @ (M @ WR)); g2.mesh('sleeve', dict(pos=X, nor=smoothN(X, qi), idx=tri(qi), uv=X[:, :2] * .5, joints=ij, weights=wv), skin=sk2)
g2.save(f'{OUT}/her.raw.glb'); print('her wrist', JH['wrist.R'], 'elbow', JH['lowerarm01.R'])
