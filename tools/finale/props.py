"""Table, plate, cake board, knife, fork, chai glass, matchbox."""
import sys, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from lib import *
OUT = sys.argv[1]; g = GLB(); rng = np.random.default_rng(4)
def outward(m, c=(0, 0, 0)):
    V, F = m['pos'], m['idx']; fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); n = m['nor'] if 'nor' in m else vnormals(V, F)
    if np.sum(fn * (V[F].mean(1) - np.array(c))) < 0: m['idx'] = F[:, ::-1]
    m['nor'] = vnormals(V, m['idx']) if 'nor' not in m else (n if np.sum(n * (V - np.array(c))) > 0 else -n); return m
def spin(prof, seg=64, uvr=1., wob=0):
    """Turn a profile (r, y) round the axis; double a point to keep a crease."""
    p = np.array(prof, float); a = np.linspace(0, 2 * np.pi, seg + 1); r = p[:, 0][:, None] * (1 + wob * np.sin(a * 3)); P = np.stack([np.cos(a) * r, np.repeat(p[:, 1][:, None], seg + 1, 1), -np.sin(a) * r], -1)
    d = np.gradient(p, axis=0)
    for i in range(len(p) - 1):
        if np.allclose(p[i], p[i + 1]): d[i] = p[i] - p[i - 1]; d[i + 1] = p[min(i + 2, len(p) - 1)] - p[i + 1]
    nr, ny = d[:, 1], -d[:, 0]; L = np.hypot(nr, ny) + 1e-9; nr, ny = nr / L, ny / L; N = np.stack([np.cos(a) * nr[:, None], np.repeat(ny[:, None], seg + 1, 1), -np.sin(a) * nr[:, None]], -1); f = grid_faces(len(p), seg + 1); V = P.reshape(-1, 3); n = N.reshape(-1, 3)
    fn = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]]); 
    if np.sum(fn * n[f[:, 0]]) < 0: f = f[:, ::-1]
    return dict(pos=V, nor=n, idx=f, uv=np.stack([V[:, 0], V[:, 2]], -1) * uvr + .5, col=np.ones_like(V))
def bez(pts, n=8): # smooth a coarse profile
    from scipy.interpolate import CubicSpline
    p = np.array(pts, float); t = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); return np.stack([CubicSpline(t, p[:, 0])(np.linspace(0, t[-1], n)), CubicSpline(t, p[:, 1])(np.linspace(0, t[-1], n))], -1)
flip = lambda p: list(p)[::-1]
g.mesh('table', spin(flip([(0.001, 0), (4.2, 0), (4.36, 0)] + list(bez([(4.36, 0), (4.46, -.05), (4.5, -.14), (4.46, -.24), (4.3, -.3)], 12)) + [(3.4, -.34)]), 96, .115))
# cake board: a low ceramic stand with a rolled gold rim. top at y = 0
g.mesh('stand', spin(flip([(0.001, 0), (1.42, 0)] + list(bez([(1.42, 0), (1.52, .035), (1.555, .02), (1.53, -.03), (1.3, -.075), (.75, -.13), (.42, -.2)], 22)) + list(bez([(.42, -.2), (.38, -.27), (.5, -.335), (.62, -.355)], 8)) + [(.62, -.37)]), 96))
g.mesh('plate', spin(flip([(0.001, .035), (.62, .035)] + list(bez([(.62, .035), (.72, .055), (.9, .105), (.955, .115), (.965, .1), (.9, .075), (.7, .015), (.55, 0)], 24))), 80))
rim = lambda R_, y, r_: outward(dict(pos=(q := np.stack(np.meshgrid(np.linspace(0, 2 * np.pi, 97), np.linspace(0, 2 * np.pi, 9)), -1).reshape(-1, 2)) @ np.zeros((2, 3)) + np.stack([(R_ + r_ * np.cos(q[:, 1])) * np.cos(q[:, 0]), y + r_ * .7 * np.sin(q[:, 1]), (R_ + r_ * np.cos(q[:, 1])) * np.sin(q[:, 0])], -1), idx=grid_faces(9, 97), uv=q, col=np.ones((len(q), 3))))
def torus(R_, y, r_):
    m = rim(R_, y, r_); q = m['uv']; n = np.stack([np.cos(q[:, 1]) * np.cos(q[:, 0]), np.sin(q[:, 1]), np.cos(q[:, 1]) * np.sin(q[:, 0])], -1); f = m['idx']; V = m['pos']; fn = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]])
    if np.sum(fn * n[f[:, 0]]) < 0: m['idx'] = f[:, ::-1]
    m['nor'] = n; return m
g.mesh('rim_stand', torus(1.54, .022, .018)); g.mesh('rim_plate', torus(.955, .108, .011))

# knife: origin at the tip, edge along y = 0, blade runs to +x
def loft(sections, us):
    P = np.array(sections); P = np.concatenate([P, P[:, :1]], 1); n = P.shape; f = grid_faces(n[0], n[1]); V = P.reshape(-1, 3); m = dict(pos=V, idx=f, uv=np.stack([np.repeat(us[:, None], n[1], 1), np.repeat(np.linspace(0, 1, n[1])[None], n[0], 0)], -1).reshape(-1, 2), col=np.ones_like(V)); c = np.repeat(P.mean(1, keepdims=True), n[1], 1).reshape(-1, 3)
    fn = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]]); 
    if np.sum(fn * (V[f].mean(1) - c[f[:, 0]])) < 0: m['idx'] = f[:, ::-1]
    return m
def flat(m): # hard edges
    V = m['pos'][m['idx']].reshape(-1, 3); f = np.arange(len(V)).reshape(-1, 3); return dict(pos=V, nor=np.repeat((lambda q: q / np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-9))(np.cross(V[1::3] - V[0::3], V[2::3] - V[0::3])), 3, 0), idx=f, uv=m['uv'][m['idx']].reshape(-1, 2), col=np.ones_like(V))
x = np.concatenate([np.linspace(0, .5, 14) ** 1.0, np.linspace(.5, 1.78, 12)[1:]]); top = .02 + .25 * np.sqrt(np.clip(1 - (1 - np.clip(x / .5, 0, 1)) ** 2, 0, 1)); bot = .035 * np.clip(1 - x / .28, 0, 1) ** 2; th = .012 * np.clip(x / .12, .15, 1)
blade = loft([[[X, b, 0], [X, b + (t - b) * .3, h_ * .7], [X, b + (t - b) * .98, h_], [X, t, h_ * .7], [X, t, -h_ * .7], [X, b + (t - b) * .98, -h_], [X, b + (t - b) * .3, -h_ * .7]] for X, t, b, h_ in zip(x, top, bot, th)], x); g.mesh('blade', flat(blade))
def oval(xs, cy, ry, rz, n=20): a = np.arange(n) / n * 2 * np.pi; return [[[X, c + np.sign(np.sin(t)) * abs(np.sin(t)) ** .8 * h_, np.sign(np.cos(t)) * abs(np.cos(t)) ** .8 * z_] for t in a] for X, c, h_, z_ in zip(xs, cy, ry, rz)]
def smooth(m, cols): # share normals across the seam
    V = m['pos']; key = np.round(V, 5); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); fn = np.cross(V[m['idx'][:, 1]] - V[m['idx'][:, 0]], V[m['idx'][:, 2]] - V[m['idx'][:, 0]]); n = np.zeros((inv.max() + 1, 3)); [np.add.at(n, inv[m['idx'][:, i]], fn) for i in range(3)]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); m['nor'] = n[inv]; return m
hx = np.linspace(0, 1, 26); H_ = lambda t: .105 + .018 * np.sin(t * 7) + .02 * sstep(.8, 1, t); cap = np.sqrt(np.clip(1 - np.clip((hx - .94) / .06, 0, 1) ** 2, 0, 1)) * np.sqrt(np.clip(np.clip(hx / .03, 0, 1), .25, 1)); g.mesh('handle', smooth(loft(oval(1.82 + hx * 1.12, .13 - .012 * np.sin(hx * 4), H_(hx) * cap, .062 * cap * (1 + .12 * np.sin(hx * 7))), hx), 20)); bx = np.linspace(0, 1, 6); g.mesh('bolster', smooth(loft(oval(1.765 + bx * .085, np.full(6, .132), np.linspace(.128, .104, 6), .05 + .014 * np.sin(bx * 3.14)), bx), 20))
# fork: food end at the origin, tines to -z
def strip(path, w, t, n=10): a = np.arange(n) / n * 2 * np.pi; T_ = np.gradient(path, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); s = np.array([1, 0, 0]); u = np.cross(T_, s); return [[p + s * np.cos(q) * w_ + uu * np.sin(q) * t_ for q in a] for p, uu, w_, t_ in zip(path, u, w, t)]
parts = []; z = np.linspace(0, 1, 30); hp = np.stack([0 * z, .02 + .1 * np.sin(z * 2.2) * z + .035 * (1 - z) ** 3 * 0, .06 + z * 1.55], -1); w = np.interp(z, [0, .05, .12, .3, .8, .96, 1], [.115, .105, .045, .026, .05, .055, .03]); parts.append(smooth(loft(strip(hp, w, np.interp(z, [0, .1, .3, 1], [.012, .014, .022, .014])), z), 10))
for k in (-1.5, -.5, .5, 1.5): q = np.linspace(0, 1, 12); pt = np.stack([k * (.056 + .004 * np.sin(q * 3)), .02 - .045 * np.sin(q * 1.9), .075 - q * .42], -1); pt[:, 0] = k * .057; parts.append(smooth(loft(strip(pt, np.interp(q, [0, .1, .8, 1], [.027, .018, .013, .004]), np.interp(q, [0, .8, 1], [.012, .01, .003]), 8), q), 8))
g.mesh('fork', join(*parts))
# little chai glass, straight ribbed sides
gl = [(.001, .05), (.2, .05), (.235, .12), (.27, .5), (.31, .88), (.318, .9), (.322, .885), (.288, .5), (.255, .1), (.24, .012), (.22, 0), (.001, 0)]; g.mesh('glass', spin(gl[::-1] if 0 else gl, 40)); g.mesh('chai', spin(flip([(.001, .66), (.27, .66), (.284, .667), (.284, .667), (.23, .13), (.2, .07), (.001, .07)]), 40))
g.save(f'{OUT}/props.raw.glb')

# ---- wood: long grain with a few planks. rgb + separate relief/roughness
W = 1024; u, v = np.meshgrid(np.arange(W) / W, np.arange(W) / W); pl = np.floor(u * 5); fu = u * 5 - pl; off = np.array([.1, 3.7, 7.3, 11.9, 17.1])[pl.astype(int)]
warp = fbm(u * 7 + off, v * 1.5 + off, off, 3) * .5; rings = np.abs(np.sin((fu * 2.1 + warp * 1.7 + off) * 9 + .7 * perlin(u * 30, v * 2.2, off))) ; fine = fbm(u * 190, v * 5 + off, off, 3); pore = sstep(.42, .7, perlin(u * 260, v * 9, off + 5)); tone = np.array([.0, .32, -.2, .18, -.1])[pl.astype(int)] * .4
t = np.clip(.42 + .3 * (rings - .5) + .2 * fine + tone + .16 * fbm(u * 3, v * 2, off, 2), 0, 1)[..., None]; c = mix(hexc('#3b1c10'), hexc('#8d5230'), t) * (1 - .35 * pore[..., None]); gap = sstep(.012, .0, np.minimum(fu, 1 - fu)); c *= 1 - .8 * gap[..., None]
hg = -.5 * pore - 2.2 * gap + .25 * fine + .12 * rings; rough = np.clip(.36 + .18 * fbm(u * 6, v * 5, 2, 3) + .22 * pore + .3 * gap, .2, 1); img(f'{OUT}/wood.webp', c, 82); n = normal_map(gaussian_filter(hg, .6), 1.5); img(f'{OUT}/wood-n.webp', np.dstack([n[..., 0], n[..., 1], rough]), 80)

# ---- the view: a warm city at night, already out of focus
Wb, Hb = 2048, 768; X, Y = np.meshgrid(np.arange(Wb) / Wb, 1 - np.arange(Hb) / Hb); sky = mix(hexc('#1d5566'), hexc('#071a28'), sstep(.3, 1, Y)[..., None]) ** 2.2; hz = np.exp(-((Y - .3) / .12) ** 2)[..., None]; sky = sky * .75 + hz * np.array([.20, .085, .04]) * (.7 + .4 * fbm(X * 6, 0, 2, 2))[..., None]
land = np.zeros((Hb, Wb)); x0 = 0.
skyl = np.zeros(Wb)
for lay, (hm, col) in enumerate([(.38, (.020, .052, .066)), (.30, (.010, .026, .036))]):
    x0 = 0; skyl = np.zeros(Wb)
    while x0 < Wb: w_ = int(rng.uniform(40, 120)); skyl[x0:x0 + w_] = hm + rng.uniform(-.05, .07); x0 += w_
    m = gaussian_filter((Y < skyl[None]).astype(float), 5 if lay else 7)[..., None]; sky = mix(sky, np.array(col), m)
im = sky
def disc(cx, cy, r, col, k): 
    x1, x2, y1, y2 = int(cx - r - 3), int(cx + r + 4), int(cy - r - 3), int(cy + r + 4); xs, ys = np.meshgrid(np.arange(x1, x2), np.arange(max(0, y1), min(Hb, y2))); d = np.hypot(xs - cx, ys - cy) / r; a = sstep(1.04, .94, d) * (.7 + .45 * sstep(.6, .97, d)) * k; im[max(0, y1):min(Hb, y2), xs[0] % Wb] += a[..., None] * np.array(col)
warm = [(1, .62, .26), (1, .5, .2), (1, .74, .42), (.95, .3, .3), (.3, .75, .8), (1, .8, .55)]
for i in range(420): cy = Hb * (1 - rng.uniform(.03, .41) ** 1.0); disc(rng.uniform(0, Wb), cy, rng.uniform(6, 15), warm[rng.choice(6, p=[.3, .25, .2, .06, .07, .12])], rng.uniform(.06, .34))
img(f'{OUT}/night.webp', np.clip(im, 0, 1) ** (1 / 2.2), 84)
