"""The cat. One recipe of soft shapes, three poses (sitting, on his feet, asleep), a separate head.  usage: cat.py <out>"""
import sys, numpy as np
from skimage.measure import marching_cubes
from lib import *
OUT = sys.argv[1]; A = lambda *v: np.array(v, float)
def rcone(P, a, b, ra, rb):
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(P - a - t[..., None] * ab, axis=-1) - mix(ra, rb, t)
def ell(P, c, r): q = (P - c) / r; k = np.linalg.norm(q, axis=-1); k2 = np.linalg.norm(q / r, axis=-1); return k * (k - 1) / np.maximum(k2, 1e-6)
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
SEG, BONES = {}, ['body', 'chest', 'armL0', 'armL1', 'armR0', 'armR1', 'legL0', 'legL1', 'legR0', 'legR1', 'tail0', 'tail1', 'tail2', 'tail3']
def poses():
    lr = lambda x, *v: (A(x, *v), A(-x, *v))
    stand = dict(core=[('ell', A(0, 2.05, -.95), A(.86, .86, 1.15), 'body'), ('ell', A(0, 1.95, .0), A(.96, .95, 1.2), 'body'), ('ell', A(0, 2.12, .95), A(.80, .92, .95), 'chest'), ('cone', A(0, 2.35, 1.1), A(0, 2.95, 1.75), .72, .52, 'chest')], arm=[A(.46, 1.75, 1.15), A(.52, 1.05, .92), A(.46, .30, 1.02)], leg=[A(.48, 1.75, -1.2), A(.62, 1.15, -.78), A(.56, .62, -1.55), A(.55, .2, -1.32)], tail=[A(0, 2.35, -1.95), A(0, 2.55, -2.7), A(0, 3.15, -3.25), A(0, 3.95, -3.35), A(.1, 4.6, -3.05)], haunch=(A(.52, 1.75, -1.1), A(.46, .72, .72)), head=(0, 3.3, 2.1), collar=(0, 2.72, 1.52, .72), spine=[A(0, 2.9, -2), A(0, 2.95, 1.2)])
    sit = dict(core=[('ell', A(0, .98, -.62), A(1.02, .95, .98), 'body'), ('ell', A(0, 1.55, -.18), A(.92, .98, .84), 'body'), ('ell', A(0, 2.2, .18), A(.76, .85, .68), 'chest'), ('cone', A(0, 2.5, .22), A(0, 3.15, .45), .64, .52, 'chest')], arm=[A(.44, 1.95, .42), A(.46, 1.15, .52), A(.33, .28, .80)], leg=[A(.78, .85, -.35), A(.95, .5, .1), A(.80, .22, .35), A(.74, .19, .62)], tail=[A(0, .42, -1.35), A(.85, .26, -1.5), A(1.45, .24, -.75), A(1.5, .23, .2), A(1.12, .22, .92)], haunch=(A(.72, .78, -.28), A(.42, .72, .82)), head=(0, 3.62, .72), collar=(0, 2.92, .42, .68), spine=[A(0, 1.0, -1.6), A(0, 3.0, -.3)])
    sleep = dict(core=[('ell', A(0, 1.02, -.35), A(1.42, 1.06, 1.65), 'body'), ('ell', A(0, .92, .75), A(1.0, .9, .95), 'chest'), ('cone', A(0, .95, 1.0), A(0, .8, 1.6), .72, .55, 'chest')], arm=[A(.62, .7, 1.05), A(.78, .3, 1.35), A(.34, .22, 1.95)], leg=[A(1.0, .7, -.6), A(1.25, .4, .0), A(1.1, .22, .35), A(1.0, .2, .55)], tail=[A(0, .45, -1.85), A(1.0, .28, -1.95), A(1.78, .26, -1.0), A(1.85, .25, .2), A(1.45, .24, 1.25)], haunch=(A(1.0, .72, -.55), A(.55, .7, .85)), head=(0, .78, 2.02), collar=(0, .85, 1.38, .70), spine=[A(0, 1.7, -1.9), A(0, 1.5, 1)])
    return dict(sit=sit, stand=stand, sleep=sleep)
def body(name, p, vox=.075):
    m = A(-1, 1, 1); prim = []  # (distance fn, bone, radius)
    for c in p['core']: prim.append((lambda P, c=c: ell(P, c[1], c[2]), c[3]) if c[0] == 'ell' else (lambda P, c=c: rcone(P, c[1], c[2], c[3], c[4]), c[5]))
    for s, f in (('L', 1), ('R', -1)):
        mg = lambda v, f=f: v * A(f, 1, 1); a, l = [mg(v) for v in p['arm']], [mg(v) for v in p['leg']]; hc, hr = p['haunch']; fw = A(0, 0, 1)
        prim += [(lambda P, a=a: rcone(P, a[0], a[1], .42, .27), f'arm{s}0'), (lambda P, a=a: rcone(P, a[1], a[2], .26, .215), f'arm{s}1'), (lambda P, a=a: ell(P, a[2] + A(0, -.09, .13), A(.265, .19, .32)), f'arm{s}1'),
                 (lambda P, hc=hc, hr=hr, mg=mg: ell(P, mg(hc), hr), f'leg{s}0'), (lambda P, l=l: rcone(P, l[1], l[2], .36, .22), f'leg{s}0' if name != 'stand' else f'leg{s}1'), (lambda P, l=l: rcone(P, l[2], l[3], .21, .2), f'leg{s}1'), (lambda P, l=l: ell(P, l[3] + A(0, -.02, .16), A(.27, .18, .38)), f'leg{s}1')]
        for t in (-.13, 0, .13): prim.append((lambda P, a=a, t=t: ell(P, a[2] + A(t, -.13, .37), A(.095, .1, .14)), f'arm{s}1'))
    T = p['tail']; fine = [T[0] + (T[1] - T[0]) * 0]; 
    for i in range(4): prim.append((lambda P, i=i: rcone(P, T[i], T[i + 1], .27 - .012 * i, .26 - .015 * i), f'tail{i}'))
    lo, hi = A(-2.4, -.15, -4.1), A(2.4, 5.1, 3.0); 
    if name != 'stand': lo, hi = A(-2.4, -.15, -2.7), A(2.4, 4.0, 2.8)
    ax = [np.arange(lo[i], hi[i], vox) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); d = None
    for f, b in prim: e = f(G); k = .12 if 'tail' in b else (.10 if 'arm' in b and '1' in b else .22); d = e if d is None else smin(d, e, k)
    d = smax(d, .035 - G[..., 1], .08); V, F, _, _ = marching_cubes(d, 0, spacing=(vox,) * 3); V += lo; F = F[:, ::-1]; e = 1e-2
    fld = lambda P: (lambda D: __import__('functools').reduce(lambda a, x: smin(a, x[0], x[1]), D[1:], D[0][0]))([(f(P), .12 if 'tail' in b else (.10 if 'arm' in b and '1' in b else .22)) for f, b in prim]); 
    N = np.stack([fld(V + A(e, 0, 0)) - fld(V - A(e, 0, 0)), fld(V + A(0, e, 0)) - fld(V - A(0, e, 0)), fld(V + A(0, 0, e)) - fld(V - A(0, 0, e))], -1); N /= np.linalg.norm(N, axis=1, keepdims=True); gn = V[:, 1] < .05; N[gn] = A(0, -1, 0)
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F if np.mean(np.sum(fn * N[F[:, 0]], 1)) > 0 else F[:, ::-1]
    D = np.stack([f(V) for f, _ in prim], 1); w = np.exp(-np.maximum(D, 0) / .11); W = np.zeros((len(V), len(BONES))); [np.add.at(W, (slice(None), BONES.index(b)), w[:, i]) for i, (_, b) in enumerate(prim)]; W /= W.sum(1, keepdims=True)
    # markings: rings round the spine, bands on legs and tail, a pale front
    a, b = p['spine']; ax_ = b - a; t = ((V - a) @ ax_) / (ax_ @ ax_); L = np.linalg.norm(ax_); wob = fbm(V[:, 0] * .9, V[:, 1] * .9, V[:, 2] * .9, 3); sp = lambda x, s=.35: sstep(-s, s + .25, np.sin(x)); bw = lambda *n: sum(W[:, BONES.index(k)] for k in n)
    core = bw('body', 'chest'); limbs = bw('armL0', 'armL1', 'armR0', 'armR1', 'legL0', 'legL1', 'legR0', 'legR1'); tail = bw('tail0', 'tail1', 'tail2', 'tail3'); st = core * sp(t * L * 7.6 + wob * 2.6) * sstep(-.75, .25, (V[:, 1] - np.interp(t, [0, 1], [a[1], b[1]]) + .9) / 1.0 if name != 'sit' else np.abs(V[:, 0]) - .15 - sstep(0, .7, V[:, 2] - .15) * 0)
    st = np.maximum(st, limbs * sp((V[:, 1] + .3 * np.abs(V[:, 0])) * 11.5 + wob * 1.8) * .85); tl = np.zeros(len(V)); acc = 0
    for i in range(4): ab = T[i + 1] - T[i]; l_ = np.linalg.norm(ab); q = np.clip(((V - T[i]) @ ab) / (ab @ ab), 0, 1); tl = np.where(D[:, [k for k, (_, b_) in enumerate(prim) if b_ == f'tail{i}'][0]] < .05, acc + q * l_, tl); acc += l_
    st = np.maximum(st, tail * np.maximum(sp(tl * 9.5 + wob), sstep(acc - .7, acc - .4, tl)))
    front = (N[:, 2] > .1) * sstep(.1, .7, N[:, 2]) * bw('chest') * sstep(.62, .3, np.abs(V[:, 0])); under = sstep(-.35, -.8, N[:, 1]) * core; sock = sum(bw(f'{k}') * sstep(y0 + .32, y0 + .1, V[:, 1]) for k, y0 in ((('armL1'), .12), (('armR1'), .12), (('legL1'), .05), (('legR1'), .05))); pale = np.clip(front + under + sock, 0, 1)
    ora = mix(hexc('#c98244'), hexc('#e3a765'), (.5 + .5 * wob)[:, None]); c = mix(ora, hexc('#935026'), np.clip(st, 0, 1)[:, None] * .82); c = mix(c, hexc('#f2dfc6'), pale[:, None] * .93)
    comb = np.where((tail > .5)[:, None], np.array([0, 0, 0.]), 0) + core[:, None] * (-ax_ / L) * .8 + (limbs[:, None] + .2) * A(0, -1, 0) * .7; 
    for i in range(4): ab = T[i + 1] - T[i]; comb += W[:, [BONES.index(f'tail{i}')]] * ab / np.linalg.norm(ab) * .9
    comb -= N * np.sum(comb * N, 1, keepdims=True); ln = np.clip(1 - .62 * sock - .25 * limbs + .45 * tail + .35 * front, .28, 1.5) * (1 - gn)
    i4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, i4, 1); w4 /= w4.sum(1, keepdims=True)
    g.mesh(name, dict(pos=V, nor=N, idx=F, col=np.c_[c ** 2.2, np.clip(ln / 1.5, 0, 1)], uv=np.clip(comb[:, :2] * .5 + .5, 0, 1), uv1=np.clip(comb[:, [2, 2]] * .5 + .5, 0, 1), joints=i4, weights=w4), skin=skins[name])
g = GLB(); skins = {}; P_ = poses(); ex = {}
def skel(name, p):
    base = len(g.j['nodes']); h = {'body': p['core'][0][1], 'chest': p['core'][-1][1]}; par = {'body': None, 'chest': 'body'}
    for s, f in (('L', 1), ('R', -1)): m = A(f, 1, 1); h[f'arm{s}0'] = p['arm'][0] * m; h[f'arm{s}1'] = p['arm'][1] * m; h[f'leg{s}0'] = p['leg'][0] * m; h[f'leg{s}1'] = p['leg'][2 if name != 'stand' else 1] * m; par.update({f'arm{s}0': 'chest', f'arm{s}1': f'arm{s}0', f'leg{s}0': 'body', f'leg{s}1': f'leg{s}0'})
    for i in range(4): h[f'tail{i}'] = p['tail'][i]; par[f'tail{i}'] = f'tail{i - 1}' if i else 'body'
    for b in BONES: q = par[b]; g.j['nodes'].append(dict(name=f'{name}_{b}', translation=(h[b] - (h[q] if q else 0)).tolist()))
    for i, b in enumerate(BONES):
        if par[b]: g.j['nodes'][base + BONES.index(par[b])].setdefault('children', []).append(base + i)
        else: g.j['scenes'][0]['nodes'].append(base + i)
    ib = np.tile(np.eye(4), (len(BONES), 1, 1)); ib[:, :3, 3] = [-h[b] for b in BONES]; a = g.acc(ib.transpose(0, 2, 1).reshape(-1, 16).astype(np.float32), 'MAT4'); g.j.setdefault('skins', []).append(dict(joints=list(range(base, base + len(BONES))), inverseBindMatrices=a, skeleton=base)); return len(g.j['skins']) - 1
for n, p in P_.items(): skins[n] = skel(n, p); body(n, p); ex[n] = dict(head=p['head'], collar=p['collar'], paw=(p['arm'][2] * A(-1, 1, 1)).tolist())

# ---- the head
EY = A(.315, .07, .600)
def hf(P):
    X = np.abs(P[..., 0]); Q = np.stack([X, P[..., 1], P[..., 2]], -1); d = ell(P, A(0, .04, 0), A(.80, .70, .72)); d = smin(d, ell(Q, A(.42, -.20, .20), A(.44, .40, .44)), .18); d = smin(d, rcone(P, A(0, .16, .52), A(0, -.13, .74), .20, .15), .12); d = smin(d, ell(Q, A(.165, -.265, .665), A(.215, .175, .20)), .05); d = smin(d, ell(P, A(0, -.44, .56), A(.19, .13, .19)), .09); d = smin(d, ell(Q, A(.33, .27, .52), A(.25, .09, .14)), .1); d = smax(d, -(np.linalg.norm(Q - EY, axis=-1) - .150), .03)
    e = rcone(Q, A(.47, .48, -.05), A(.72, 1.16, -.06), .33, .035); e = smax(e, np.abs(P[..., 2] + .07 - (P[..., 1] - .5) * .02) - .15, .06); e = smax(e, -(rcone(Q, A(.49, .50, .16), A(.72, 1.1, .02), .26, .012)), .04); nt = np.linalg.norm(P - A(.87, .98, -.05), axis=-1) - .10; e = smax(e, -nt, .02); return smin(d, e, .07)
vox = .038; lo, hi = A(-1.1, -.85, -.95), A(1.1, 1.35, 1.1); ax = [np.arange(lo[i], hi[i], vox) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1); V, F, _, _ = marching_cubes(hf(G), 0, spacing=(vox,) * 3); V += lo; F = F[:, ::-1]; e = 6e-3
N = np.stack([hf(V + A(e, 0, 0)) - hf(V - A(e, 0, 0)), hf(V + A(0, e, 0)) - hf(V - A(0, e, 0)), hf(V + A(0, 0, e)) - hf(V - A(0, 0, e))], -1); N /= np.linalg.norm(N, axis=1, keepdims=True); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F if np.mean(np.sum(fn * N[F[:, 0]], 1)) > 0 else F[:, ::-1]
x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; wob = fbm(V[:, 0] * 1.4, y * 1.4, z * 1.4, 3); sp = lambda q, s=.35: sstep(-s, s + .25, np.sin(q)); Q = np.stack([x, y, z], -1)
fore = sstep(.2, .32, y) * sstep(.05, .3, z) * sstep(.62, .5, y - .0 * x); M_ = fore * sp(x * 21 + 1.1 + wob * .8) * sstep(.5, .42, x); back = sstep(.35, .1, z) * sstep(.2, .4, y) * sp(x * 13 + 1.2 + wob) * .9; cheek = sstep(.42, .58, x) * sstep(.2, -.05, y) * sp((y + .35 * z) * 17 + wob * 1.5) * .9; eyel = np.exp(-((y - .06 - (x - .5) * .25) / .045) ** 2) * sstep(.5, .6, x) * sstep(-.1, .2, z); st = np.clip(np.maximum.reduce([M_, back, cheek, eyel]), 0, 1)
de = np.linalg.norm(Q - EY, axis=1); muz = sstep(.42, .26, np.linalg.norm((Q - A(.12, -.32, .66)) / A(1.05, .9, 1), axis=1)); ring = sstep(.27, .20, de); inner = (rcone(Q, A(.49, .50, .16), A(.72, 1.1, .02), .26, .012) < .035) & (y > .42); ear = sstep(.62, .75, y)
ora = mix(hexc('#c98244'), hexc('#e3a765'), (.5 + .5 * wob)[:, None]); c = mix(ora, hexc('#935026'), st[:, None] * .82); c = mix(c, hexc('#f4e4ce'), np.clip(muz + ring * .75 + sstep(-.4, -.55, y) * .8, 0, 1)[:, None] * .95); rim = sstep(.182, .158, de); c = mix(c, hexc('#3a1a10'), rim[:, None] * .9); c = mix(c, hexc('#d98f80'), inner[:, None] * .85); c = mix(c, hexc('#7a3612'), (ear * ~inner)[:, None] * .35)
ln = np.clip(.62 + .5 * sstep(.45, .7, x) * sstep(.25, -.1, y) - .45 * muz - .42 * sstep(.5, .3, x) * sstep(.45, .7, z) - .4 * ear, .1, 1.2) * (1 - rim) * np.where(inner, .25, 1); comb = Q * 0; comb[:] = V * A(1.1, .35, 0) + A(0, 0, -.8); comb[:, 1] -= .15; comb -= N * np.sum(comb * N, 1, keepdims=True)
g.mesh('head', dict(pos=V, nor=N, idx=F, col=np.c_[c ** 2.2, np.clip(ln / 1.5, 0, 1)], uv=np.clip(comb[:, :2] * .5 + .5, 0, 1), uv1=np.clip(comb[:, [2, 2]] * .5 + .5, 0, 1))); g.j['asset']['extras'] = dict(poses=ex, eye=EY.tolist()); g.save(f'{OUT}/cat.raw.glb')
