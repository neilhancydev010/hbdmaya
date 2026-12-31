"""Shared helpers: smooth 3D noise, a tiny GLB writer, texture helpers."""
import json, struct, numpy as np
from PIL import Image

_rng = np.random.default_rng(7); _p = _rng.permutation(256); _p = np.concatenate([_p, _p, _p])
_g = _rng.normal(size=(256, 3)); _g /= np.linalg.norm(_g, axis=1, keepdims=True)
def perlin(x, y, z):
    x, y, z = np.broadcast_arrays(*[np.asarray(a, dtype=np.float64) for a in (x, y, z)])
    xi, yi, zi = [np.floor(a).astype(int) for a in (x, y, z)]; xf, yf, zf = x - xi, y - yi, z - zi; xi &= 255; yi &= 255; zi &= 255
    f = lambda t: t * t * t * (t * (t * 6 - 15) + 10); u, v, w = f(xf), f(yf), f(zf); out = 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1):
                g = _g[_p[_p[_p[xi + i] + yi + j] + zi + k]]; d = g[..., 0] * (xf - i) + g[..., 1] * (yf - j) + g[..., 2] * (zf - k)
                out = out + d * (u if i else 1 - u) * (v if j else 1 - v) * (w if k else 1 - w)
    return out * 1.6
def fbm(x, y, z, o=4, gain=.5): return sum(perlin(x * 2 ** i, y * 2 ** i + 17 * i, z * 2 ** i) * gain ** i for i in range(o))
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def hexc(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])

def grid_normals(P, closed=True):
    """P: (rows, cols, 3). Smooth normals from finite differences; cols wrap if closed."""
    dv = np.gradient(P, axis=0)
    du = (np.roll(P, -1, 1) - np.roll(P, 1, 1)) if closed else np.gradient(P, axis=1)
    n = np.cross(dv, du); L = np.linalg.norm(n, axis=-1, keepdims=True); return n / np.maximum(L, 1e-12)
def grid_faces(r, c, flip=False):
    a = np.arange(r * c).reshape(r, c); q = np.stack([a[:-1, :-1], a[1:, :-1], a[1:, 1:], a[:-1, 1:]], -1).reshape(-1, 4)
    t = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); return t[:, ::-1] if flip else t
def vnormals(V, F):
    n = np.zeros_like(V); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for i in range(3): np.add.at(n, F[:, i], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def join(*ms):
    out = {}; off = 0; I = []
    for m in ms: I.append(m['idx'] + off); off += len(m['pos'])
    for k in ms[0]:
        if k != 'idx': out[k] = np.concatenate([m[k] for m in ms])
    out['idx'] = np.concatenate(I); return out

class GLB:
    def __init__(s): s.bin = bytearray(); s.j = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], accessors=[], bufferViews=[], materials=[dict(name='m')])
    def acc(s, a, kind, target=None, mm=False, norm=False):
        a = np.ascontiguousarray(a); ct = {np.dtype('float32'): 5126, np.dtype('uint32'): 5125, np.dtype('uint16'): 5123, np.dtype('uint8'): 5121}[a.dtype]
        while len(s.bin) % 4: s.bin.append(0)
        bv = dict(buffer=0, byteOffset=len(s.bin), byteLength=a.nbytes)
        if target: bv['target'] = target
        s.bin += a.tobytes(); s.j['bufferViews'].append(bv); d = dict(bufferView=len(s.j['bufferViews']) - 1, componentType=ct, count=len(a), type=kind)
        if norm: d['normalized'] = True
        if mm: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
        s.j['accessors'].append(d); return len(s.j['accessors']) - 1
    def mesh(s, name, m, morphs=None, node=True, skin=None):
        f = lambda k: np.asarray(m[k], dtype=np.float32); at = dict(POSITION=s.acc(f('pos'), 'VEC3', 34962, True), NORMAL=s.acc(f('nor'), 'VEC3', 34962))
        if 'uv' in m: at['TEXCOORD_0'] = s.acc(f('uv'), 'VEC2', 34962)
        if 'uv1' in m: at['TEXCOORD_1'] = s.acc(f('uv1'), 'VEC2', 34962)
        if 'col' in m: c = f('col'); at['COLOR_0'] = s.acc(c, 'VEC4' if c.shape[1] == 4 else 'VEC3', 34962)
        if 'joints' in m: at['JOINTS_0'] = s.acc(m['joints'].astype(np.uint16), 'VEC4', 34962); at['WEIGHTS_0'] = s.acc(f('weights'), 'VEC4', 34962)
        pr = dict(attributes=at, indices=s.acc(np.asarray(m['idx'], dtype=np.uint32).ravel(), 'SCALAR', 34963), material=0); me = dict(name=name, primitives=[pr])
        if morphs: pr['targets'] = [dict(POSITION=s.acc(d.astype(np.float32), 'VEC3', 34962, True), NORMAL=s.acc(n.astype(np.float32), 'VEC3', 34962)) for d, n in morphs.values()]; me['extras'] = dict(targetNames=list(morphs)); me['weights'] = [0] * len(morphs)
        s.j['meshes'].append(me); i = len(s.j['meshes']) - 1; nd = dict(name=name, mesh=i)
        if skin is not None: nd['skin'] = skin
        s.j['nodes'].append(nd); s.j['scenes'][0]['nodes'].append(len(s.j['nodes']) - 1); print(f"  {name}: {len(m['pos'])} verts, {len(m['idx'])} tris"); return i
    def save(s, path):
        s.j['buffers'] = [dict(byteLength=len(s.bin))]; js = json.dumps(s.j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); b = bytes(s.bin) + b'\0' * (-len(s.bin) % 4)
        open(path, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(b)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(b), 0x004E4942) + b)

def img(path, a, q=88): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(path, quality=q, method=6)
def normal_map(h, k, wrap=True):
    if wrap: dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / 2; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / 2
    else: dy, dx = np.gradient(h)
    n = np.stack([-dx * k, dy * k, np.ones_like(h)], -1); return n / np.linalg.norm(n, axis=-1, keepdims=True) * .5 + .5
