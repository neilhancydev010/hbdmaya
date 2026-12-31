"""The cake: frosting, glaze, piping, sponge faces. Units are decimetres, y up, slice edges at A0/A1 degrees (270 faces her)."""
import sys, numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from lib import *
OUT = sys.argv[1]; R, H, B = 1.12, .9, .085; A0, A1, N = 252, 288, 480; rad = np.deg2rad
TH = np.arange(N) * 360 / N; rng = np.random.default_rng(3)
UMAX, VMAX = 1.2, 1.0

# ---- frosting shell, as one ring so both pieces share the same edge
def profile(n_top=26, n_c=9, n_side=30):
    r = np.concatenate([np.linspace(.001, R - B, n_top), R - B + B * np.sin(np.linspace(0, np.pi / 2, n_c + 1)[1:]), np.full(n_side, R)])
    y = np.concatenate([np.full(n_top, H), H - B + B * np.cos(np.linspace(0, np.pi / 2, n_c + 1)[1:]), np.linspace(H - B, 0, n_side + 1)[1:]])
    a = np.concatenate([np.full(n_top, np.pi / 2), np.pi / 2 - np.linspace(0, np.pi / 2, n_c + 1)[1:], np.zeros(n_side)]); return r, y, np.cos(a), np.sin(a)
def frost_disp(r, y, th):
    c, s = np.cos(rad(th)), np.sin(rad(th)); side = sstep(.5 * R, R, r) * sstep(H, H - B, y)
    d = .009 * fbm(c * r * 1.3, y * 1.6, s * r * 1.3, 3)
    d = d + side * (.0042 * perlin(c * 1.2, y * 11, s * 1.2) + .0014 * perlin(c * 1.6 + 9, y * 34, s * 1.6))          # palette-knife bands
    d = d + (1 - side) * .005 * np.sin(r * 34 + rad(th) * 2 + 1.5 * perlin(c * r * 2, 3, s * r * 2)) * sstep(.05, .3, r)  # turntable swirl
    return d
def place(r, y, th): return np.stack([np.cos(rad(th)) * r, y, -np.sin(rad(th)) * r], -1)
pr, py, nr, ny = profile(); rr, tt = np.meshgrid(pr, TH, indexing='ij'); yy = np.repeat(py[:, None], N, 1); d = frost_disp(rr, yy, tt)
FR, FY = rr + nr[:, None] * d, np.maximum(yy + ny[:, None] * d, 0); FP = place(FR, FY, tt)

# ---- glaze: a flood on top with drips
arc = np.concatenate([[0], np.cumsum(np.hypot(np.diff(pr), np.diff(py)))]); edge = R - B + B * np.pi / 2
drips = []; a = 6
while a < 366:
    if min(abs(a - A0), abs(a - A1), abs(a - 360 - A0)) > 6: drips.append((a % 360, rng.uniform(3.2, 5.2), rng.choice([.14, .2, .28, .36, .46]) * rng.uniform(.85, 1.15)))
    a += rng.uniform(9, 15)
def drip(th):
    out = .045 + .018 * perlin(np.cos(rad(th)) * 3, 0, np.sin(rad(th)) * 3)
    for c, w, L in drips: q = (np.abs((th - c + 180) % 360 - 180) / w); out = np.maximum(out, .045 + L * np.exp(-q ** 3.2)); 
    return out
Dr = drip(TH); Dr = (np.roll(Dr, 1) + 2 * Dr + np.roll(Dr, -1)) / 4; T = np.concatenate([np.linspace(0, .62, 12)[:-1], np.linspace(.62, 1, 40)]) ; smax = edge + Dr
k0 = edge - .12; s = np.where(T[:, None] <= .62, T[:, None] / .62 * k0, k0 + (T[:, None] - .62) / .38 * (smax[None] - k0)); # sample the frosting profile at arc length s
ip = lambda arr: np.interp(s, arc, arr); gr, gy, gnr, gny = ip(pr), ip(py), ip(nr), ip(ny); L = np.hypot(gnr, gny); gnr /= L; gny /= L
left = (smax[None] - s); body = np.sqrt(np.clip(1 - (1 - np.clip(left / .05, 0, 1)) ** 2, 0, 1)); hang = np.clip((s - edge) / .3, 0, 1)
thick = (.017 + .012 * hang * np.exp(-((left - .05) / .05) ** 2) + .006 * np.exp(-((s - edge + .04) / .07) ** 2)) * body - .006 * (1 - body)
gd = frost_disp(gr, gy, np.broadcast_to(TH, gr.shape)) * .75 + thick + .002; GR, GY = gr + gnr * gd, gy + gny * gd; GP = place(GR, GY, np.broadcast_to(TH, gr.shape))

def ring(P, a0, a1, uvs, ao):
    nor = grid_normals(P); nor *= np.sign(np.sum(nor * (P * [1, .3, 1]))); nor[0] = [0, 1, 0]; k = [(int(round(a0 * N / 360)) + i) % N for i in range(int(round((a1 - a0) * N / 360)) + 1)]
    q = P[:, k]; f = grid_faces(q.shape[0], q.shape[1]); m = dict(pos=q.reshape(-1, 3), nor=nor[:, k].reshape(-1, 3), idx=f)
    fn = np.cross(m['pos'][f[:, 1]] - m['pos'][f[:, 0]], m['pos'][f[:, 2]] - m['pos'][f[:, 0]]); 
    if np.sum(fn * m['nor'][f[:, 0]]) < 0: m['idx'] = f[:, ::-1]
    uu = np.repeat((a0 + np.arange(len(k)) * 360 / N)[None], q.shape[0], 0); m['uv'] = np.stack([uu / 360 * 12, np.repeat(uvs[:, None], len(k), 1) * 2.2], -1).reshape(-1, 2); m['col'] = np.repeat(ao[:, k].reshape(-1, 1), 3, 1); return m
# soft contact shading baked in vertex colour: under the drips, and at the foot
foot = sstep(0, .13, FY) * .42 + .58; under = np.ones_like(FY); sarc = arc[:, None]
for i, sg in enumerate((.03, .07)): under *= 1 - (.32 if i == 0 else .16) * np.exp(-np.clip(sarc - smax[None], 0, 9) / sg) * (sarc > edge - .05)
FA = foot * under; GA = .86 + .14 * sstep(0, .5, np.repeat(T[:, None], N, 1)) * 1
g = GLB(); pieces = dict(main=(A1, A0 + 360), slice=(A0, A1))
for n, (a, b) in pieces.items(): g.mesh(f'frost_{n}', ring(FP, a, b, arc, FA)); g.mesh(f'glaze_{n}', ring(GP, a, b, s[:, 0] * 0 + T * edge, GA))

# ---- cut faces
def column(th):
    i = int(round(th * N / 360)) % N; fr, fy, qr, qy = FR[:, i], FY[:, i], GR[:, i], GY[:, i]
    side = lambda y: np.interp(y, fy[::-1][:40], fr[::-1][:40]) ; top = lambda r: np.maximum(np.interp(r, qr[:46], qy[:46]) - .002, 0); return side, top
def face(th, sgn, r0=0., nu=96, nv=72, wob=1):
    side, top = column(th); u, v = np.meshgrid(r0 + (1 - r0) * np.linspace(0, 1, nu) ** .9, np.linspace(0, 1, nv)); y0 = v * (H - .02); r = u * (side(y0) - .001); y = v * top(np.minimum(r, R - .004)); y = np.where(r > R - B, np.minimum(y, v * top(r)), y)
    nrm = np.array([np.sin(rad(th)), 0, np.cos(rad(th))]) * sgn; P = place(r, y, th)
    crumb = (fbm(r * 13, y * 13, th, 3) * .008 + perlin(r * 40, y * 40, th) * .0035) * wob * sstep(R - .02, R - .12, r) * sstep(0, .05, y) * sstep(H - .03, H - .1, y); P = P + nrm * (crumb - .006 * wob * 0)[..., None]
    n = grid_normals(P, False); n *= np.sign(np.sum(n * nrm)); f = grid_faces(nv, nu); m = dict(pos=P.reshape(-1, 3), nor=n.reshape(-1, 3), idx=f, uv=np.stack([r / UMAX, 1 - y / VMAX], -1).reshape(-1, 2))
    fn = np.cross(m['pos'][f[:, 1]] - m['pos'][f[:, 0]], m['pos'][f[:, 2]] - m['pos'][f[:, 0]]); 
    if np.sum(fn * nrm) < 0: m['idx'] = f[:, ::-1]
    m['col'] = np.repeat((.8 + .2 * sstep(0, .25, y)).reshape(-1, 1), 3, 1); return m
g.mesh('face_main', join(face(A0, 1), face(A1, -1))); g.mesh('face_slice', join(face(A0, -1), face(A1, 1)))
# where a forkful came off the tip of the slice
def cap(rb=.42, nu=40, nv=60):
    th, v = np.meshgrid(np.linspace(A0, A1, nu), np.linspace(0, 1, nv)); y = v * (H + .012); r = rb + .05 * fbm(th * .12, y * 3.3, 2, 3) + .016 * perlin(th * .5, y * 14, 5) + .03 * np.sin(v * 3)
    P = place(r, y, th); n = grid_normals(P, False); inward = -place(np.ones_like(r), 0 * y, th); n *= np.sign(np.sum(n * inward)); f = grid_faces(nv, nu); f2 = f
    fn = np.cross(P.reshape(-1, 3)[f[:, 1]] - P.reshape(-1, 3)[f[:, 0]], P.reshape(-1, 3)[f[:, 2]] - P.reshape(-1, 3)[f[:, 0]])
    if np.sum(fn * inward.reshape(-1, 3)[f[:, 0]]) < 0: f2 = f[:, ::-1]
    return dict(pos=P.reshape(-1, 3), nor=n.reshape(-1, 3), idx=f2, uv=np.stack([.3 + (th - A0) * .0068, 1 - y / VMAX], -1).reshape(-1, 2), col=np.full((nu * nv, 3), .88))
g.mesh('cap_slice', cap())

# ---- a forkful: a torn little block of the same cake
def bite(n=22):
    fs = []; w, h, dpt = .19, .30, .17; o = np.linspace(-1, 1, n)
    for ax in range(3):
        for sg in (-1, 1):
            a, b = np.meshgrid(o, o); c = np.full_like(a, sg); q = [None] * 3; q[ax] = c; q[(ax + 1) % 3] = a; q[(ax + 2) % 3] = b; q = np.stack(q, -1)
            l = np.abs(q) ** 5; q = q / (l.sum(-1, keepdims=True) ** .2); tear = sstep(.95, .6, q[..., 1]); rr = 1 + tear * (.1 * fbm(q[..., 0] * 1.7 + 3, q[..., 1] * 1.7, q[..., 2] * 1.7, 4))
            P = q * np.array([w, h / 2, dpt]) * np.stack([rr, np.ones_like(rr), rr], -1); f = grid_faces(n, n); V = P.reshape(-1, 3); nn = vnormals(V, f)
            if np.sum(nn * V) < 0: f = f[:, ::-1]; nn = -nn
            yv = .56 + (V[:, 1] + h / 2) / h * .355; fs.append(dict(pos=V, nor=nn, idx=f, uv=np.stack([.3 + (V[:, 0] + V[:, 2] * .7) / UMAX * .9, 1 - yv / VMAX], -1), col=np.full((n * n, 3), .95)))
    return join(*fs)
g.mesh('bite', bite())

# ---- piping, cherry, crumbs
def rosette(nu=66, nv=24):
    t = np.linspace(0, 1, nu); ph = t * np.pi * 2 * 2.35; rs = .088 * (1 - t) ** .8 * sstep(1.02, .75, t) + .0; yv = .035 + .125 * t ** 1.15; C = np.stack([np.cos(ph) * rs, yv, np.sin(ph) * rs], -1); rho = np.interp(t, [0, .05, .5, .85, 1], [.012, .058, .052, .034, .004])
    Tn = np.gradient(C, axis=0); Tn /= np.linalg.norm(Tn, axis=1, keepdims=True); out = np.stack([np.cos(ph), np.full(nu, .35), np.sin(ph)], -1); bi = np.cross(Tn, out); bi /= np.linalg.norm(bi, axis=1, keepdims=True); no = np.cross(bi, Tn)
    a = np.arange(nv) / nv * np.pi * 2; lob = 1 + .2 * np.cos(6 * (a[None] + ph[:, None] * .35)); P = C[:, None] + rho[:, None, None] * lob[..., None] * (np.cos(a)[None, :, None] * no[:, None] + np.sin(a)[None, :, None] * bi[:, None]); P[..., 1] = np.maximum(P[..., 1], -.01)
    P = np.concatenate([P, P[:, :1]], 1); n = grid_normals(P[:, :-1]); n = np.concatenate([n, n[:, :1]], 1); n *= np.sign(np.sum(n * (P - C[:, None]))); f = grid_faces(nu, nv + 1); V = P.reshape(-1, 3); fn = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]])
    if np.sum(fn * n.reshape(-1, 3)[f[:, 0]]) < 0: f = f[:, ::-1]
    ao = np.clip(.5 + (lob - .8) * 1.1, 0, 1) * (.72 + .28 * sstep(0, .1, P[:, :-1, 1])); ao = np.concatenate([ao, ao[:, :1]], 1); return dict(pos=V, nor=n.reshape(-1, 3), idx=f, uv=np.stack(np.meshgrid(np.linspace(0, 1, nv + 1), t * 5), -1).reshape(-1, 2), col=np.repeat(ao.reshape(-1, 1), 3, 1))
g.mesh('rosette', rosette())
def lathe(fn, nu, nv, col):
    a = np.linspace(0, 2 * np.pi, nu); t = np.linspace(0, 1, nv); A, Tt = np.meshgrid(a, t); P = fn(A, Tt); n = grid_normals(P[:, :-1]); n = np.concatenate([n, n[:, :1]], 1); f = grid_faces(nv, nu); V = P.reshape(-1, 3); n[0] = n[1].mean(0); n[-1] = n[-2].mean(0); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    fn_ = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]]); 
    if np.sum(fn_ * n.reshape(-1, 3)[f[:, 0]]) < 0: f = f[:, ::-1]
    return dict(pos=V, nor=n.reshape(-1, 3), idx=f, uv=np.stack([A / 6.2832, Tt], -1).reshape(-1, 2), col=col(A, Tt).reshape(-1, 3))
def cherry_fn(A, T):
    p = T * np.pi; r = .118 * np.sin(p) * (1 + .05 * np.cos(A - .4) + .02 * np.cos(2 * A)); y = -.106 * np.cos(p) - .045 * np.exp(-((np.pi - p) / .34) ** 2) + .012 * np.exp(-(p / .3) ** 2); y -= .008 * np.exp(-((A - 3.1) / .25) ** 2) * np.sin(p); return np.stack([np.cos(A) * r, y, np.sin(A) * r], -1)
ch = lathe(cherry_fn, 33, 22, lambda A, T: np.stack([1 - .35 * sstep(.7, 1, T), .9 - .5 * sstep(.8, 1, T), .9 - .4 * sstep(.8, 1, T)], -1))
def cherry_n(): # outward
    n = ch['nor']; 
    if np.sum(n * ch['pos']) < 0: ch['nor'] = -n; ch['idx'] = ch['idx'][:, ::-1]
cherry_n(); g.mesh('cherry', ch)
def stem_fn(A, T): c = np.stack([.09 * T ** 1.8, .055 + .3 * T, .03 * np.sin(T * 2.4)], -1); r = .0085 + .006 * T ** 8 + .004 * (1 - T) ** 6; return c + np.stack([np.cos(A) * r, 0 * A, np.sin(A) * r], -1)
st = lathe(stem_fn, 8, 14, lambda A, T: np.stack([mix(.62, .4, T), mix(.66, .36, T), mix(.3, .2, T)], -1))
c = np.stack([.09 * st['uv'][:, 1] ** 1.8, 0 * st['uv'][:, 1], .03 * np.sin(st['uv'][:, 1] * 2.4)], -1); q = st['pos'] - c; q[:, 1] = 0
if np.sum(q * st['nor']) < 0: st['nor'] = -st['nor']; st['idx'] = st['idx'][:, ::-1]
g.mesh('stem', st)
def chip(seed, sq):
    from skimage.measure import marching_cubes
    q = np.linspace(-1.4, 1.4, 11); X, Y, Z = np.meshgrid(q, q, q, indexing='ij'); f = np.sqrt((X / sq[0]) ** 2 + (Y / sq[1]) ** 2 + (Z / sq[2]) ** 2) - 1 + .55 * perlin(X * .9 + seed, Y * .9, Z * .9); V, F, _, _ = marching_cubes(f, 0); V = (V / 10 * 2.8 - 1.4); n = vnormals(V, F)
    if np.sum(n * V) < 0: F = F[:, ::-1]; n = -n
    return dict(pos=V, nor=n, idx=F, uv=V[:, :2] * .2 + .5)
g.mesh('crumb', chip(1.7, (.8, .7, .75))); g.mesh('nut', chip(5.2, (.95, .45, .55)))

# candles: a softened top with a small melted pool, plus a few runs of wax
def candle_fn(A, T):
    h = .62; y = np.where(T < .86, T / .86 * h, h - (T - .86) / .14 * .035); r = np.where(T < .86, .045, .045 * (1 - (T - .86) / .14)); tw = .004 * np.cos(4 * A + y * 26) * (T < .86); melt = .012 * sstep(.6, .84, T) * np.maximum(0, np.cos(A * 3 + 1.2 * np.sin(A))) * (T < .9); r = np.maximum(r + tw * sstep(.86, .7, T) + melt - .008 * sstep(.8, .86, T) * (T < .87), 0); return np.stack([np.cos(A) * r, y + .006 * np.sin(A * 2) * sstep(.8, .86, T), np.sin(A) * r], -1)
cd = lathe(candle_fn, 25, 60, lambda A, T: np.ones(A.shape + (3,))); q = cd['pos'].copy(); q[:, 1] = 0
if np.sum(q * cd['nor']) < 0: cd['nor'] = -cd['nor']; cd['idx'] = cd['idx'][:, ::-1]
g.mesh('candle', cd)
g.save(f'{OUT}/cake.raw.glb')

# ---- textures
W, Hh = 1024, 853; u, v = np.meshgrid((np.arange(W) + .5) / W * UMAX, VMAX - (np.arange(Hh) + .5) / Hh * VMAX)
def pores(n, r0, r1, sx=1.35, seed=0):
    q = np.random.default_rng(seed); P = np.stack([q.uniform(0, UMAX, n), q.uniform(0, VMAX, n)], -1); rad_ = r0 + (r1 - r0) * q.random(n) ** 2.4; S = np.array([1 / sx, 1.0]); X = np.stack([(u + .006 * perlin(u * 45, v * 45, seed)).ravel(), (v + .006 * perlin(u * 45, v * 45, seed + 9)).ravel()], -1) * S
    d, i = cKDTree(P * S).query(X, k=3, workers=4); h_ = np.max(np.clip(1 - d / rad_[i], 0, 1), 1); return h_.reshape(u.shape)
big, mid, small = pores(420, .006, .026, 1.5, 1), pores(3600, .004, .0125, 1.3, 2), pores(26000, .002, .0052, 1.1, 3)
wv = .012 * fbm(u * 5, 0, 1, 3); wv2 = .014 * fbm(u * 4, 4, 1, 3); y = v
grain = fbm(u * 60, v * 60, 0, 3); blot = fbm(u * 6, v * 6, 4, 3)
dep = np.clip(sstep(0, .75, big) * 1. + sstep(0, .8, mid) * .7 + sstep(0, .9, small) * .33, 0, 1.25); sp = mix(hexc('#f8e2ae'), hexc('#edc684'), np.clip(.45 + blot * .55 + grain * .16, 0, 1)[..., None]); sp = sp * (1 - .3 * dep[..., None] * np.array([.5, .8, 1.15])); hgt = -dep * 1.0 + grain * .16
def band(c, h_, edge_=.004, w=wv): return sstep(c + w - h_ - edge_, c + w - h_ + edge_, y) * sstep(c + w + h_ + edge_, c + w + h_ - edge_, y)
alb, rough = sp, np.full(u.shape, .95)
for c in (.02, .27, .335, .575, .64): alb = mix(alb, hexc('#d29a55') * .95, (.45 * np.exp(-((y - c - wv) / .013) ** 2))[..., None])  # baked crust lines
cream, jam = hexc('#fff1da'), hexc('#8f0d22')
for c, w in ((.302, wv), (.608, wv2)):
    ragged = .006 * fbm(u * 26, v * 10, c * 9, 3); m = band(c, .036, .003, w + ragged); smear = .3 * band(c, .055, .02, w + .02 * fbm(u * 40, v * 40, 1, 2)); cr = cream * (1 + .05 * fbm(u * 18, v * 60, 3, 2))[..., None]; alb = mix(alb, cr, np.clip(m + smear, 0, 1)[..., None]); hgt = mix(hgt, .25 + .15 * fbm(u * 22, v * 40, 8, 2), m); rough = mix(rough, .5, m)
    jt = np.maximum(.003, .0125 + .011 * fbm(u * 9, c * 7, 2, 3)); mj = band(c + .006, jt, .0025, w + .5 * ragged); seeds = sstep(.35, .75, pores(1500, .003, .0055, 1.6, 7)); jc = mix(jam, hexc('#d02a3c'), np.clip(.3 + .9 * fbm(u * 24, v * 24, 6, 3), 0, 1)[..., None]); jc = mix(jc, hexc('#e8b15a'), seeds[..., None] * .55); alb = mix(alb, jc, mj[..., None]); hgt = mix(hgt, .4 + .3 * fbm(u * 30, v * 30, 7, 2), mj); rough = mix(rough, .13, mj)
wr = .009 * fbm(2, v * 7, 3, 3); outr = sstep(R - .062 - .004, R - .062 + .004, u + wr); topf = sstep(H - .072 - .004, H - .072 + .004, y + .5 * wv); fr = np.maximum(outr, topf); fc = hexc('#f6cfd0') * (1 + .035 * fbm(u * 20, v * 20, 5, 3))[..., None]; alb = mix(alb, fc, fr[..., None]); hgt = mix(hgt, .3 + .12 * fbm(u * 30, v * 30, 2, 3), fr); rough = mix(rough, .48, fr)
gl = sstep(H - .003, H + .002, y); alb = mix(alb, hexc('#7d0a2a'), gl[..., None]); rough = mix(rough, .12, gl); hgt = mix(hgt, .4, gl)
img(f'{OUT}/sponge.webp', alb, 86); nm = normal_map(gaussian_filter(hgt, .7), 2.6, False); img(f'{OUT}/sponge-n.webp', np.dstack([nm[..., 0], nm[..., 1], rough]), 84)  # normal xy + roughness in blue
# buttercream micro relief, tiles
M = 512; a = np.arange(M) / M * 2 * np.pi; ax, ay = np.meshgrid(a, a); tor = lambda f, o, sd: fbm(np.cos(ax) * f + 9, np.sin(ax) * f + sd, np.cos(ay) * f * 1.0 + np.sin(ay) * f * 1.7, o)
h_ = .5 * tor(2.2, 4, 1) + .25 * tor(7, 3, 5); q = np.random.default_rng(5); pt = q.uniform(0, 1, (420, 2)); X = np.stack([ax / 2 / np.pi, ay / 2 / np.pi], -1).reshape(-1, 2); dd, ii = cKDTree(pt, boxsize=1).query(X % 1, k=1); rd = .003 + .007 * q.random(420) ** 3; h_ -= .5 * np.clip(1 - dd / rd[ii], 0, 1).reshape(M, M) ** .7
img(f'{OUT}/cream-n.webp', normal_map(gaussian_filter(h_, .8, mode='wrap'), 9), 82)
