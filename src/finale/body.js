// Bones: a two-joint arm that reaches for a point, and hands that can hold things.
import * as T from 'three';
import { soft } from './look.js';
const V = (...a) => new T.Vector3(...a), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m1 = new T.Matrix4(), m2 = new T.Matrix4();
const basis = (m, d, n) => { const x = d.clone().normalize(), z = n.clone().addScaledVector(x, -n.dot(x)).normalize(), y = z.clone().cross(x); return m.makeBasis(x, y, z); };
/** World rotation that carries bind directions (d0, n0) onto (d, n). */
export const turn = (out, d0, n0, d, n) => { basis(m1, d, n); basis(m2, d0, n0); return out.setFromRotationMatrix(m1.multiply(m2.transpose())); };
/** Give a bone a rotation measured in the figure's own space. */
export const setQ = (b, q, rootQ) => { b.parent.getWorldQuaternion(q2); b.quaternion.copy(q2.invert().multiply(q1.copy(rootQ).multiply(q))); b.updateMatrixWorld(true); };

export function readBones(scene) { const b = {}, at = {}; scene.updateMatrixWorld(true); scene.traverse(o => { if (o.isBone) { b[o.name] = o; at[o.name] = o.getWorldPosition(V()); } }); return { b, at }; }
/** fingers: how far each of the five is curled at its three joints, plus how far they fan out. */
export function makeHand({ b, at }, s) {
  const w = at['wrist_' + s], mid = at['finger3-1_' + s], f0 = mid.clone().sub(w).normalize(), across = at['finger2-1_' + s].clone().sub(at['finger5-1_' + s]).normalize(), palm = across.clone().cross(f0).normalize().multiplyScalar(s === 'R' ? 1 : -1); // points out of the palm
  const seg = i => [1, 2, 3].map(j => `finger${i}-${j}_${s}`), ax = {};
  for (let i = 1; i <= 5; i++) { const n = seg(i); n.forEach((k, j) => { const d = (j < 2 ? at[n[j + 1]].clone().sub(at[k]) : at[k].clone().sub(at[n[j - 1]])).normalize(); ax[k] = { curl: d.clone().cross(palm).normalize(), fan: palm.clone(), d }; if (i === 1) ax[k].curl = d.clone().cross(palm.clone().multiplyScalar(.45).addScaledVector(across, -.9)).normalize(); }); }
  return { f0, palm, across, pose(p) { for (let i = 1; i <= 5; i++) { const c = p[i - 1]; seg(i).forEach((k, j) => { b[k].quaternion.setFromAxisAngle(ax[k].curl, c[j] || 0); if (!j && c[3]) b[k].quaternion.premultiply(q1.setFromAxisAngle(ax[k].fan, c[3])); if (!j && c[4]) b[k].quaternion.premultiply(q1.setFromAxisAngle(ax[k].d, c[4])); }); } } };
}
export const HOLD = { rest: [[.15, .2, .25], [.35, .45, .3], [.42, .5, .35], [.48, .5, .35], [.55, .5, .35, 0]], fork: [[.1, .2, .35, .3], [.6, .8, .35], [.95, 1.05, .6], [1.15, 1.2, .7], [1.25, 1.2, .7]], knife: [[.25, .5, .6, .5], [.95, 1.2, .7], [1.1, 1.25, .8], [1.2, 1.3, .85], [1.25, 1.3, .85]] };

/* skin: pores, warm light passing through, a little shine */
export function skinMat({ shine = .5 } = {}) {
  const bind = { value: new T.Matrix4() }, m = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .6, clearcoat: .05, clearcoatRoughness: .45, envMapIntensity: .9, side: T.DoubleSide });
  soft(m, '#ff7a50', .3, s => { s.uniforms.uBind = bind; s.vertexShader = s.vertexShader.replace('varying vec3 vW;', 'varying vec3 vW; varying vec3 vB; uniform mat4 uBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vB = (uBind * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vW;', `varying vec3 vW; varying vec3 vB;
      vec3 h3(vec3 p){ p = vec3(dot(p, vec3(127.1,311.7,74.7)), dot(p, vec3(269.5,183.3,246.1)), dot(p, vec3(113.5,271.9,124.6))); return fract(sin(p) * 43758.5453) - .5; }
      vec3 n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n vec3 pr = n3(vB * 46.); normal = normalize(normal + pr * .16 + n3(vB * 15.) * .09);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor += n3(vB * 30.).x * .16 + n3(vB * 4.).y * .12; diffuseColor.rgb *= 1. + n3(vB * 38.).z * .11;')
      .replace('#include <aomap_fragment>', 'float ao_ = clamp(vColor.a, 0., 1.); reflectedLight.indirectDiffuse *= ao_; reflectedLight.indirectSpecular *= ao_ * ao_; reflectedLight.directDiffuse *= mix(.3, 1., smoothstep(0., .6, ao_)); reflectedLight.directSpecular *= smoothstep(.12, .5, ao_); clearcoatSpecularIndirect *= ao_ * ao_; clearcoatSpecularDirect *= smoothstep(.12, .5, ao_);'); }, 'skin');
  m.bindTo = mesh => { const sk = mesh.skeleton; bind.value.makeTranslation(...new T.Vector3().setFromMatrixPosition(m1.copy(sk.bones[0].userData.bind || sk.bones[0].matrixWorld)).toArray()).multiply(sk.boneInverses[0]); return m; }; return m;
}
export { V };
/** Point an arm at `to` (figure space): shoulder and elbow follow, `pole` is where the elbow wants to go. */
export function makeArm({ b, at }, s) {
  const up = at['upperarm01_' + s], el = at['lowerarm01_' + s], wr = at['wrist_' + s], d1 = el.clone().sub(up), d2 = wr.clone().sub(el), L1 = d1.length(), L2 = d2.length(), n0 = d1.clone().cross(d2).normalize(), Q = new T.Quaternion(), Qh = new T.Quaternion(), rq = new T.Quaternion(), p = V(), hand = makeHand({ b, at }, s);
  return { hand, reach(root, to, pole, fdir, palm) { root.updateMatrixWorld(true); root.getWorldQuaternion(rq); b['upperarm01_' + s].getWorldPosition(p); root.worldToLocal(p); const t = to.clone().sub(p), D = Math.min(t.length(), (L1 + L2) * .999), u = t.clone().normalize(), a = Math.acos(T.MathUtils.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), side = pole.clone().sub(p); side.addScaledVector(u, -side.dot(u)).normalize();
    const e = u.clone().multiplyScalar(Math.cos(a) * L1).addScaledVector(side, Math.sin(a) * L1), f = u.clone().multiplyScalar(D).sub(e), n = e.clone().cross(f).normalize(); setQ(b['upperarm01_' + s], turn(Q, d1, n0, e, n), rq); setQ(b['lowerarm01_' + s], turn(Q, d2, n0, f, n), rq);
    turn(Qh, hand.f0, hand.palm, fdir, palm); const half = Q.clone(); { const x = Qh.clone().multiply(Q.clone().invert()); const ax = f.clone().normalize(), v = V(x.x, x.y, x.z), pr = ax.multiplyScalar(v.dot(ax)); const tw = new T.Quaternion(pr.x, pr.y, pr.z, x.w).normalize(); half.premultiply(new T.Quaternion().slerp(tw, .55)); } setQ(b['lowerarm02_' + s], half, rq); setQ(b['wrist_' + s], Qh, rq); } };
}
/* How a hand sits on a handle. `d` runs along the handle towards the business end, `u` is the tool's own up, both measured in the hand:
   [towards the knuckles, towards the thumb, out of the palm]. `g` is where the handle crosses the palm, from the wrist. */
const GRIP = { knife: { d: [.62, .78, .06], u: [-.8, .6, 0], g: [.82, .06, .24], toolD: [-1, 0, 0], toolG: [2.22, .13, 0] }, fork: { d: [.84, .5, .12], u: [-.5, .84, 0], g: [.98, .2, .2], toolD: [0, 0, -1], toolG: [0, .1, .98] } };
const Qt = new T.Quaternion(), Qh2 = new T.Quaternion();
/** Where the wrist has to be, and which way the hand has to face, to hold `tool` (an object already in place). */
export function gripOn(hand, kind, tool) {
  const g = GRIP[kind], w = a => hand.f0.clone().multiplyScalar(a[0]).addScaledVector(hand.across, a[1]).addScaledVector(hand.palm, a[2]); tool.updateWorldMatrix(true, false); tool.getWorldQuaternion(Qt);
  turn(Qh2, w(g.d), w(g.u), V(...g.toolD).applyQuaternion(Qt), V(0, 1, 0).applyQuaternion(Qt)); const p = tool.localToWorld(V(...g.toolG)).sub(w(g.g).applyQuaternion(Qh2)); return { to: p, f: hand.f0.clone().applyQuaternion(Qh2), p: hand.palm.clone().applyQuaternion(Qh2) };
}
