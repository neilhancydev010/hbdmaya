import * as T from 'three';
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .82, ...o });
export const mesh = (g, m, p = [0, 0, 0], s) => { const x = new T.Mesh(g, typeof m === 'object' ? m : mat(m)); x.position.set(...p); if (s) Array.isArray(s) ? x.scale.set(...s) : x.scale.setScalar(s); x.castShadow = x.receiveShadow = true; return x; };
const ball = (r, d = 24) => new T.SphereGeometry(r, d, d * .7 | 0), rad = d => d * Math.PI / 180;
export { mat, ball };

/* ---------- cake: a big wedge and the slice that comes out of it ---------- */
export const CAKE_R = 1.45, A0 = 252, A1 = 288; // slice edges in degrees; 270 faces the camera
function sector(r0, r1, a0, a1, y, hgt, m) {
  const s = new T.Shape();
  if (r0) { s.absarc(0, 0, r1, rad(a0), rad(a1)); s.absarc(0, 0, r0, rad(a1), rad(a0), true); } else { s.moveTo(0, 0); s.absarc(0, 0, r1, rad(a0), rad(a1)); s.lineTo(0, 0); }
  const g = new T.ExtrudeGeometry(s, { depth: hgt, bevelEnabled: false, curveSegments: Math.max(8, (a1 - a0) / 5 | 0) }); g.rotateX(-Math.PI / 2);
  return mesh(g, m, [0, y, 0]);
}
const M = { sponge: mat('#f0c48a'), cream: mat('#fff3e4'), jam: mat('#d9476a', { roughness: .4 }), frost: mat('#f0437c', { roughness: .5 }), frostTop: mat('#ff7aa5', { roughness: .45 }), pipe: mat('#fff4e8', { roughness: .5 }), cherry: mat('#d3203f', { roughness: .22 }), stem: mat('#5b7a3a') };
const at = (r, a) => [Math.cos(rad(a)) * r, 0, -Math.sin(rad(a)) * r];
export function cherry(s = 1) { const g = new T.Group(); g.add(mesh(ball(.13), M.cherry)); const st = mesh(new T.CylinderGeometry(.012, .012, .24, 6), M.stem, [.03, .19, 0]); st.rotation.z = -.3; g.add(st); g.scale.setScalar(s); return g; }
function wedge(a0, a1) {
  const g = new T.Group(), R = CAKE_R;
  g.add(sector(0, R - .07, a0, a1, 0, .36, M.sponge), sector(0, R - .07, a0, a1, .36, .07, M.jam), sector(0, R - .07, a0, a1, .43, .07, M.cream), sector(0, R - .07, a0, a1, .5, .36, M.sponge));
  g.add(sector(R - .07, R, a0, a1, 0, .86, M.frost), sector(0, R, a0, a1, .86, .1, M.frostTop));
  const step = 12;
  for (let a = Math.ceil(a0 / step) * step; a <= a1; a += step) { if (a - a0 < 4 || a1 - a < 4) continue;
    const [x, , z] = at(R - .13, a); g.add(mesh(ball(.11, 14), M.pipe, [x, .99, z], [1, .9, 1]));
    const [u, , w] = at(R, a); g.add(mesh(ball(.08, 12), M.pipe, [u, .05, w]));
    const [k, , l] = at(R - .01, a + 5); if (a + 8 < a1) g.add(mesh(new T.CapsuleGeometry(.055, .12 + (a * 7 % 5) * .035, 4, 8), M.frostTop, [k, .8, l])); }
  return g;
}
export function makeCake() {
  const g = new T.Group(), main = wedge(A1, A0 + 360), slice = wedge(A0, A1);
  const [cx, , cz] = at(.98, 270); const c = cherry(); c.position.set(cx, 1.08, cz); slice.add(c);
  for (const a of [320, 0, 40, 140, 180, 220]) { const q = cherry(.85), [x, , z] = at(1, a); q.position.set(x, 1.06, z); main.add(q); }
  const plate = mesh(new T.CylinderGeometry(1.8, 1.55, .1, 48), mat('#fbe9da', { roughness: .35 }), [0, -.05, 0]);
  const candles = [-.42, 0, .42].map((x, i) => {
    const k = new T.Group(); k.position.set(x, .95, -.35 - (i === 1 ? .12 : 0));
    k.add(mesh(new T.CylinderGeometry(.05, .05, .55, 12), ['#ffb38a', '#fff1d6', '#8fd0c8'][i], [0, .27, 0]), mesh(new T.CylinderGeometry(.008, .008, .08, 5), '#332', [0, .58, 0]));
    const flame = new T.Mesh(ball(.075, 14), new T.MeshBasicMaterial({ color: '#ffd67a' })); flame.scale.set(.8, 1.7, .8); flame.position.y = .72; k.add(flame); k.flame = flame; main.add(k); return k; });
  g.add(plate, main, slice);
  return Object.assign(g, { main, slice, plate, candles });
}

/* ---------- him ---------- */
export function makeHim() {
  const g = new T.Group(), skin = mat('#b67a50', { roughness: .7 }), hair = mat('#17131a', { roughness: .95 }), dark = mat('#1b1016'), coat = mat('#23232f'), white = mat('#f3ede6');
  const torso = mesh(new T.CapsuleGeometry(.86, 1, 8, 24), coat, [0, .1, 0], [1.08, 1, .72]); g.add(torso);
  const shirt = mesh(ball(.62), white, [0, .72, .27], [.62, .85, .62]); g.add(shirt);
  for (const s of [-1, 1]) { const l = mesh(new T.BoxGeometry(.2, .85, .06), coat, [s * .29, .62, .61]); l.rotation.set(-.12, s * .3, s * -.34); g.add(l); g.add(mesh(ball(.34), coat, [s * .86, .72, 0])); }
  const tie = mesh(new T.ConeGeometry(.12, .85, 4), '#8f1741', [0, .52, .69], [1, 1, .35]); tie.rotation.x = -.06; g.add(tie, mesh(ball(.09, 10), '#8f1741', [0, .98, .62]));
  g.add(mesh(new T.CylinderGeometry(.25, .3, .4, 16), skin, [0, 1.18, 0]));
  const arms = [-1, 1].map(s => { // resting on the table
    const a = new T.Group(), from = new T.Vector3(s * .9, .62, .05), elbow = new T.Vector3(s * 1.12, -.08, .55), hand = new T.Vector3(s * .5, -.14, 1.3);
    a.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([from, elbow, hand]), 16, .23, 12), coat), mesh(new T.TorusGeometry(.2, .05, 8, 16), white, hand.toArray()), mesh(ball(.21, 16), skin, [s * .38, -.14, 1.42], [1.15, .75, .9]));
    a.children[1].lookAt(new T.Vector3(s * .2, -.16, 1.62)); g.add(a); return a; });
  const head = new T.Group(); head.position.y = 1.35; g.add(head);
  head.add(mesh(ball(.82, 36), skin, [0, .68, 0], [.95, 1, .92]));
  for (const s of [-1, 1]) head.add(mesh(ball(.17), skin, [s * .79, .62, 0], [.55, 1, .8]));
  // wavy hair: overlapping tufts, thick on top with a loose fringe
  let k = 0; const tuft = (x, y, z, r) => head.add(mesh(ball(r, 12), hair, [x, y, z], [1, .85 + (k++ % 3) * .12, 1]));
  head.add(mesh(ball(.83, 30), hair, [0, .82, -.12], [.98, .92, .9]));
  for (let i = 0; i < 9; i++) { const a = -1.25 + i * 2.5 / 8; tuft(Math.sin(a) * .7, 1.22 + Math.cos(a) * .1 + (i % 2) * .05, Math.cos(a) * .5, .25); }
  for (let i = 0; i < 8; i++) { const a = -1.4 + i * 2.8 / 7; tuft(Math.sin(a) * .58, 1.42 + Math.cos(a) * .07, Math.cos(a) * .18 - .05, .27); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; tuft(Math.sin(a) * .36, 1.52, Math.cos(a) * .3 - .15, .25); }
  const eyes = [-1, 1].map(s => { const e = new T.Group(); e.position.set(s * .28, .66, .7); e.add(mesh(ball(.105, 18), dark, [0, 0, 0], [.85, 1.1, .5])); const c = new T.Mesh(ball(.032, 8), new T.MeshBasicMaterial({ color: '#fff' })); c.position.set(-.03, .045, .055); e.add(c); head.add(e); return e; });
  const happy = [-1, 1].map(s => { const e = mesh(new T.TorusGeometry(.1, .027, 8, 16, Math.PI), dark, [s * .28, .62, .73]); head.add(e); return e; });
  const brows = [-1, 1].map(s => { const b = mesh(new T.CapsuleGeometry(.032, .17, 4, 8), hair, [s * .29, .88, .7]); b.rotation.z = Math.PI / 2 + s * -.12; head.add(b); return b; });
  head.add(mesh(ball(.1, 16), mat('#a86c45'), [0, .5, .78], [1, .8, .7]));
  for (const s of [-1, 1]) { const b = mesh(ball(.13, 14), new T.MeshStandardMaterial({ color: '#c0563f', transparent: true, opacity: .32, roughness: 1 }), [s * .46, .44, .6], [1, .6, .4]); b.castShadow = false; head.add(b); }
  const smile = mesh(new T.TorusGeometry(.16, .028, 8, 20, Math.PI * .8), dark, [0, .4, .74]); smile.rotation.z = Math.PI * 1.1;
  const flat = mesh(new T.CapsuleGeometry(.025, .16, 4, 8), dark, [0, .3, .73]); flat.rotation.z = Math.PI / 2;
  const open = new T.Group(); open.position.set(0, .27, .69); open.add(mesh(ball(.15, 18), mat('#5a1426'), [0, 0, 0], [1.1, .95, .4]), mesh(ball(.09, 14), mat('#e2708a'), [0, -.06, .03], [1, .6, .45]));
  const dab = mesh(ball(.09, 12), M.frostTop, [.03, .55, .86], [1.1, .8, .7]); dab.visible = false;
  head.add(smile, flat, open, dab);
  const mouths = { smile, flat, open };
  g.face = (m, joy = false) => { for (const n in mouths) mouths[n].visible = n === m; eyes.forEach(e => e.visible = !joy); happy.forEach(e => e.visible = joy); };
  g.face('smile');
  return Object.assign(g, { head, arms, eyes, brows, dab, mouths, skin, coat });
}

/* ---------- the thief ---------- */
export function makeCat3D() {
  const g = new T.Group(), fur = mat('#f58a22', { roughness: .95 }), dark = mat('#cf5a17', { roughness: .95 }), light = mat('#fff0d8'), pink = mat('#ff7d96'), ink = mat('#2a1320', { roughness: .35 }), white = mat('#fffaf0', { roughness: .4 });
  const body = mesh(ball(.46), fur, [0, .42, -.12], [1, .98, 1.12]), belly = mesh(ball(.31), light, [0, .38, .2], [1, 1.12, .7]); g.add(body, belly);
  const head = new T.Group(); head.position.set(0, 1.02, .1); g.add(head); head.add(mesh(ball(.45, 32), fur, [0, 0, 0], [1.2, .95, .95]));
  for (const s of [-1, 1]) { const e = mesh(new T.ConeGeometry(.19, .36, 24), fur, [s * .33, .36, -.02], [1, 1, .6]); e.rotation.z = s * -.32; const i = mesh(new T.ConeGeometry(.12, .24, 20), pink, [s * .325, .345, .075], [1, 1, .4]); i.rotation.z = s * -.32; head.add(e, i); }
  for (const [x, l] of [[-.12, .1], [0, .15], [.12, .1]]) { const b = mesh(new T.CapsuleGeometry(.026, l, 4, 8), dark, [x, .3 - Math.abs(x) * .16, .325 - Math.abs(x) * .12]); b.rotation.x = -.72; head.add(b); }
  for (const s of [-1, 1]) for (const y of [-.02, -.12]) { const b = mesh(new T.CapsuleGeometry(.022, .1, 4, 8), dark, [s * .475, y, .2]); b.rotation.set(0, s * .9, Math.PI / 2); head.add(b); }
  for (const [y, r] of [[.42, .47], [.6, .43]]) for (const s of [-1, 1]) { const b = mesh(new T.TorusGeometry(r, .035, 8, 14, .7), dark, [0, y, -.12], [1, 1, 1]); b.rotation.set(Math.PI / 2, 0, s > 0 ? -.35 : Math.PI - .35); g.add(b); }
  const open = [-1, 1].map(s => { const e = new T.Group(); e.position.set(s * .195, .03, .365); e.rotation.y = s * .32; e.add(mesh(ball(.115, 18), white, [0, 0, 0], [.95, 1.05, .45]), mesh(ball(.09, 18), ink, [-s * .012, -.005, .026], [.95, 1.05, .42])); const c = new T.Mesh(ball(.032, 10), new T.MeshBasicMaterial({ color: '#fff' })); c.position.set(-.03, .038, .062); e.add(c); head.add(e); return e; });
  const shut = [-1, 1].map(s => { const e = mesh(new T.TorusGeometry(.085, .02, 6, 14, Math.PI), ink, [s * .2, .03, .4]); e.rotation.z = Math.PI; head.add(e); return e; });
  head.add(mesh(ball(.13, 16), light, [-.08, -.14, .36], [1.05, .78, .6]), mesh(ball(.13, 16), light, [.08, -.14, .36], [1.05, .78, .6]), mesh(ball(.042, 10), mat('#e8476c'), [0, -.07, .455], [1.2, .85, .8]));
  const fang = mesh(new T.ConeGeometry(.022, .06, 8), white, [.06, -.24, .43]); fang.rotation.x = Math.PI; head.add(fang);
  for (const s of [-1, 1]) for (const k of [0, 1]) { const w = mesh(new T.CylinderGeometry(.006, .006, .34, 4), light, [s * .4, -.1 - k * .06, .33]); w.rotation.z = Math.PI / 2 + s * (k * .3 - .1); w.castShadow = false; head.add(w); }
  const collar = mesh(new T.TorusGeometry(.27, .035, 8, 24), '#0f7c84', [0, .7, .06]); collar.rotation.x = Math.PI / 2 - .25; g.add(collar, mesh(ball(.062, 14), mat('#ffd34d', { roughness: .3 }), [0, .62, .34]));
  const paws = [-1, 1].map(s => { const p = mesh(ball(.14, 16), light, [s * .2, .11, .32], [1, .8, 1.25]); g.add(p); return p; });
  const tail = new T.Group(), path = new T.CatmullRomCurve3([[0, 0, 0], [.12, .1, -.3], [.3, .45, -.42], [.2, .8, -.35]].map(v => new T.Vector3(...v))); tail.position.set(0, .3, -.5); g.add(tail); tail.add(mesh(new T.TubeGeometry(path, 24, .095, 12), fur), mesh(ball(.115, 14), light, [.2, .82, -.35]));
  for (const u of [.3, .5, .7]) { const r = mesh(new T.TorusGeometry(.082, .028, 8, 16), dark, path.getPoint(u).toArray()); r.lookAt(path.getPoint(u).add(path.getTangent(u))); tail.add(r); }
  g.sleep = v => { open.forEach(e => e.visible = !v); shut.forEach(e => e.visible = v); collar.visible = !v; }; g.sleep(false);
  return Object.assign(g, { head, body, belly, paws, tail });
}

/* ---------- cutlery ---------- */
const steel = () => mat('#dfe4f2', { metalness: .55, roughness: .28 });
export function makeKnife() {
  const g = new T.Group(), s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-.06, .16, .12, .26); s.lineTo(1.75, .26); s.lineTo(1.75, 0); s.lineTo(0, 0);
  const geo = new T.ExtrudeGeometry(s, { depth: .025, bevelEnabled: false }); geo.translate(0, 0, -.012); g.add(mesh(geo, steel()));
  const hd = mesh(new T.CapsuleGeometry(.085, .75, 6, 12), '#0f7c84', [2.2, .14, 0]); hd.rotation.z = Math.PI / 2; g.add(hd); return g;
}
export function makeFork() { // tines point to -z
  const g = new T.Group(), m = steel(); const hd = mesh(new T.CapsuleGeometry(.035, 1.1, 4, 8), m, [0, 0, .75]); hd.rotation.x = Math.PI / 2; g.add(hd, mesh(new T.BoxGeometry(.24, .035, .2), m, [0, 0, .08]));
  for (const x of [-.1, 0, .1]) g.add(mesh(new T.BoxGeometry(.03, .03, .34), m, [x, 0, -.16]));
  const bite = new T.Group(); bite.position.set(0, .08, -.22); bite.add(mesh(new T.BoxGeometry(.36, .13, .3), M.sponge, [0, 0, 0]), mesh(new T.BoxGeometry(.36, .05, .3), M.jam, [0, .09, 0]), mesh(new T.BoxGeometry(.36, .12, .3), M.sponge, [0, .17, 0]), mesh(new T.BoxGeometry(.38, .07, .32), M.frostTop, [0, .26, 0])); g.add(bite); g.bite = bite; return g;
}
export function makeArm(skin, sleeve) { // hand at the group's origin; sleeve is stretched to `from` every frame
  const g = new T.Group(), hand = mesh(ball(.2, 18), skin, [0, 0, 0], [.9, .8, 1.15]), thumb = mesh(ball(.085, 12), skin, [-.13, .1, -.08], [.8, .8, 1.4]);
  const tube = mesh(new T.CylinderGeometry(.19, .3, 1, 16), sleeve); g.add(hand, thumb); g.tube = tube;
  const a = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  g.reach = from => { g.getWorldPosition(a); const d = a.clone().sub(from), L = d.length(); tube.position.copy(from).addScaledVector(d, .5 - .06 / L); tube.scale.set(1, Math.max(.1, L - .15), 1); tube.quaternion.setFromUnitVectors(up, d.normalize()); tube.visible = g.visible && g.parent.visible; };
  return g;
}
export function makePlate() { return mesh(new T.CylinderGeometry(.78, .6, .07, 36), mat('#fdf0e4', { roughness: .35 })); }
