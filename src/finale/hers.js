// Her own right hand, seen from behind her eyes.
import * as T from 'three';
import { loadGLB, soft } from './look.js';
import { readBones, makeHand, skinMat, HOLD, V, turn, setQ, gripOn } from './body.js';
export async function makeHers() {
  const g = await loadGLB('her.glb'), { m } = g, root = new T.Group(); root.add(g.scene); const rig = readBones(g.scene), { b, at } = rig; Object.values(b).forEach(x => x.userData.bind = x.matrixWorld.clone());
  const skin = skinMat(), knit = soft(new T.MeshPhysicalMaterial({ color: '#24486e', roughness: .85, sheen: .8, sheenRoughness: .5, sheenColor: '#7fa6cf', side: T.DoubleSide }), '#4a6a9a', .1, s => { s.vertexShader = s.vertexShader.replace('varying vec3 vW;', 'varying vec3 vW; varying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vU = uv;'); s.fragmentShader = s.fragmentShader.replace('varying vec3 vW;', 'varying vec3 vW; varying vec2 vU;').replace('#include <color_fragment>', '#include <color_fragment>\n float rib = sin(vU.x * 190.) * .5 + .5, st = sin(vU.y * 240. + step(.5, fract(vU.x * 30.24)) * 3.14) * .5 + .5; diffuseColor.rgb *= .62 + .38 * rib * (.5 + .5 * st);'); }, 'knit'); knit.defines = { ...knit.defines, USE_UV: '' };
  for (const [k, mat] of [['arm', skin], ['sleeve', knit]]) { const x = m[k]; x.material = mat; x.castShadow = x.receiveShadow = true; x.frustumCulled = false; mat.bindTo?.(x); }
  const hand = makeHand(rig, 'R'), el = at.lowerarm01_R, wr = at.wrist_R, d0 = wr.clone().sub(el), len = d0.length(); d0.normalize(); const n0 = hand.palm.clone().addScaledVector(d0, -hand.palm.dot(d0)).normalize(), Q = new T.Quaternion(), Qh = new T.Quaternion(), rq = new T.Quaternion(); root.visible = false;
  // the rest of the arm, always just out of sight
  const upper = new T.Mesh(new T.CylinderGeometry(.50, .42, 1, 24, 1), knit), cuffEnd = new T.Mesh(new T.SphereGeometry(.425, 20, 14), knit), Y = V(0, 1, 0); upper.add(cuffEnd); cuffEnd.position.y = -.5; const outer = new T.Group(); outer.add(upper); outer.visible = false;
  return { root, outer, hand, kind: '', show(v) { root.visible = outer.visible = v; }, hold(k, pose = k) { this.kind = k; hand.pose(HOLD[pose]); },
    /** Follow a tool; `elbow` is where the arm comes from. */
    follow(tool, elbow) { const h = gripOn(hand, this.kind, tool); const dir = h.to.clone().sub(elbow).normalize(), e = h.to.clone().addScaledVector(dir, -len), pn = h.p.clone().addScaledVector(dir, -h.p.dot(dir)); if (pn.lengthSq() < .02) pn.copy(h.f).cross(dir); pn.normalize();
      root.position.copy(e).sub(el); root.quaternion.identity(); root.updateMatrixWorld(true); turn(Q, d0, n0, dir, pn); setQ(b.lowerarm01_R, Q, rq); setQ(b.lowerarm02_R, Q, rq); turn(Qh, hand.f0, hand.palm, h.f, h.p); setQ(b.wrist_R, Qh, rq); const L = 3; upper.scale.set(1, L, 1); cuffEnd.scale.set(1, 1 / L, 1); upper.position.copy(e).addScaledVector(dir, .12 - L / 2).add(V(.03, -.05, 0)); upper.quaternion.setFromUnitVectors(Y, dir.clone().negate()); } };
}
