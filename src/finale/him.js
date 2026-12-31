// Him, across the table.
import * as T from 'three';
import gsap from 'gsap';
import { loadGLB, canvasTex, soft } from './look.js';
import { readBones, makeArm, skinMat, HOLD, V } from './body.js';
export async function makeHim() {
  const g = await loadGLB('him.glb'), { m } = g, root = new T.Group(), body = g.scene; root.add(body); const rig = readBones(body), { b, at } = rig, info = g.asset?.extras || g.parser.json.asset.extras;
  Object.values(b).forEach(x => x.userData.bind = x.matrixWorld.clone());
  const P = T.MeshPhysicalMaterial, skin = skinMat(), hands = skinMat(), DS = { side: T.DoubleSide, vertexColors: true };
  const cloth = (o, frag = '', key) => { const x = new P({ ...DS, ...o }); x.customProgramCacheKey = () => 'cloth' + key; x.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vU = uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vU; float hh(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }').replace('#include <color_fragment>', '#include <color_fragment>\n' + frag); }; x.defines = { ...x.defines, USE_UV: '' }; return x; };
  const yb = info.yb.toFixed(3), yt = info.yt.toFixed(3), wool = 'float tw = sin((vU.x + vU.y) * 520.) * .5 + .5; diffuseColor.rgb *= .8 + .3 * tw * hh(floor(vU * 300.)) + .1;';
  const front = ''; const jacket = cloth({ color: '#20222e', roughness: .82, sheen: .5, sheenRoughness: .55, sheenColor: '#5a6078' }, `float hx = abs(vU.x) * 2., hy = vU.y * 2.; float open_ = .06 + .66 * pow(clamp((hy - ${yb}) / (${yt} - ${yb}), 0., 1.4), .85); if (gl_FrontFacing && vN0 > .0 && hx < open_ && hy > ${yb}) discard;` + wool, 'jacket');
  { const was = jacket.onBeforeCompile; jacket.onBeforeCompile = s => { was(s); s.vertexShader = s.vertexShader.replace('varying vec2 vU;', 'varying vec2 vU; varying float vN0;').replace(' vU = uv;', ' vU = uv; vN0 = normal.z;'); s.fragmentShader = s.fragmentShader.replace('varying vec2 vU;', 'varying vec2 vU; varying float vN0;'); }; }
  const lapel = cloth({ color: '#1c1e29', roughness: .7, sheen: .5, sheenRoughness: .5, sheenColor: '#666c86' }, 'diffuseColor.rgb *= .9 + .2 * hh(floor(vU * vec2(90., 500.)));', 'lapel');
  const shirt = cloth({ color: '#eee9e6', roughness: .75, sheen: .3, sheenColor: '#fff' }, 'float st = smoothstep(.55, .75, sin(vU.x * 260.) * .5 + .5); diffuseColor.rgb *= mix(vec3(1.), vec3(.66,.64,.72), st * .75);', 'shirt'), collar = cloth({ color: '#eee9e6', roughness: .7 }, 'float st = smoothstep(.55, .75, sin(vU.x * 62.) * .5 + .5); diffuseColor.rgb *= mix(vec3(1.), vec3(.66,.64,.72), st * .75);', 'collar');
  const tie = cloth({ color: '#5a1024', roughness: .45, sheen: 1, sheenRoughness: .35, sheenColor: '#c0506a' }, 'float ds = fract((vU.x * .5 + vU.y) * 5.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.32,.13,.05), smoothstep(.0,.03,ds) * smoothstep(.13,.1,ds)); diffuseColor.rgb *= .88 + .2 * hh(floor(vU * 260.));', 'tie');
  const hairM = new P({ color: '#1d1513', roughness: .62, ...DS, sheen: .3, sheenRoughness: .5, sheenColor: '#6b4a3a', envMapIntensity: .7 }), browM = new T.MeshStandardMaterial({ color: '#120c0b', roughness: .7, side: T.DoubleSide });
  const lashT = canvasTex(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#0b0706'; for (let i = 0; i < 70; i++) { const x = i / 70 * w; for (const low of [0, 1]) { if (low && i % 2) continue; c.globalAlpha = low ? .35 : .95; const L = (low ? .28 : .46) * h * (.7 + Math.random() * .3), y0 = low * h / 2; for (let j = 0; j < 6; j++) { c.lineWidth = (low ? 1.2 : 2.2) * (1 - j / 6.5); c.beginPath(); c.moveTo(x + j * .8, y0 + j / 6 * L); c.lineTo(x + (j + 1) * .8, y0 + (j + 1) / 6 * L); c.stroke(); } } } }); lashT.flipY = false; lashT.needsUpdate = true;
  const give = { head_skin: skin, hands, teeth: new P({ color: '#8d8378', roughness: .35, envMapIntensity: .25 }), tongue: new P({ color: '#9b3f42', roughness: .4 }), jacket, shirt, cuffs: shirt, lapel_l: lapel, lapel_r: lapel, jcollar: lapel, collar_l: collar, collar_r: collar, knot: tie, tie, hair: hairM, brows: browM, lashes: new T.MeshStandardMaterial({ color: '#0b0706', roughness: .8, side: T.DoubleSide, transparent: true, depthWrite: false, map: lashT }) };
  for (const k in give) { const x = m[k]; x.material = give[k]; x.castShadow = !/brows|lashes|teeth|tongue|scalp/.test(k); x.receiveShadow = k !== 'hair'; x.frustumCulled = false; if (x.isSkinnedMesh) give[k].bindTo?.(x); }
  // head-fixed pieces
  for (const k of ['hair']) b.head.attach(m[k]);
  const eyeT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#e9e1d8'; c.fillRect(0, 0, w, h); const R = 23; let gr = c.createLinearGradient(0, 40, 0, 100); gr.addColorStop(0, '#e9e1d800'); gr.addColorStop(1, '#c9857088'); c.fillStyle = gr; c.fillRect(0, 0, w, h); gr = c.createLinearGradient(0, 0, 0, R); gr.addColorStop(0, '#3a1d0e'); gr.addColorStop(.62, '#6a3a1c'); gr.addColorStop(.86, '#2a1208'); gr.addColorStop(1, '#2a120800'); c.fillStyle = gr; c.fillRect(0, 0, w, R + 1); for (let i = 0; i < 160; i++) { c.strokeStyle = i % 2 ? '#a8693a55' : '#1c0c0566'; const x = Math.random() * w; c.beginPath(); c.moveTo(x, 9); c.lineTo(x + Math.random() * 4 - 2, R - 3 - Math.random() * 5); c.stroke(); } c.fillStyle = '#060303'; c.fillRect(0, 0, w, 9.5); });
  const eg = new T.SphereGeometry(info.eyeRad, 32, 24); eg.rotateX(Math.PI / 2); eyeT.flipY = true; eyeT.needsUpdate = true; const eyeM = new P({ map: eyeT, roughness: .22, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.6 });
  const eyes = ['eyeL', 'eyeR'].map(k => { const e = new T.Mesh(eg, eyeM); e.position.fromArray(info[k]).sub(at.head); b.head.add(e); return e; });

  const morph = { smile: .35, open: 0, blink: 0, brow: 0, worry: 0, flat: 0 }, mm = Object.values(m).filter(x => x.morphTargetDictionary);
  const L = makeArm(rig, 'L'), R = makeArm(rig, 'R'), local = V(); root.position.set(0, -3.35, -5.1);
  // a point on the table (world) for each wrist, elbow out and low
  const arms = { L: { arm: L, to: V(1.45, .32, -2.75), pole: V(3.1, -5, -5.6), f: V(-.82, -.12, .55), p: V(.12, -.95, -.05) }, R: { arm: R, to: V(-1.45, .32, -2.75), pole: V(-3.1, -5, -5.6), f: V(.82, -.12, .55), p: V(-.12, -.95, -.05) } };
  L.hand.pose(HOLD.rest); R.hand.pose(HOLD.rest);
  const pose = { lean: .1, nod: 0, look: 0, tilt: 0, breathe: 0 }, gaze = { x: 0, y: -.02 }, w2l = v => root.worldToLocal(local.copy(v)).clone(), r2l = v => v.clone().applyQuaternion(root.quaternion.clone().invert());
  const face = { smile: { smile: .8 }, flat: { flat: .9, worry: .3 }, open: { open: .8 }, joy: { smile: 1, blink: .55, brow: .25 }, wow: { open: .7, brow: 1 }, aww: { smile: .75, worry: .5 } };
  const o = { root, rig, arms, pose, gaze, morph, eyes, skin, mats: give, hairM,
    face(n, d = .22) { gsap.to(morph, { smile: 0, open: 0, blink: 0, brow: 0, worry: 0, flat: 0, ...face[n], duration: d, overwrite: 'auto', ease: 'power2.out' }); o.now = n; },
    blink() { const was = o.now === 'joy' ? .55 : 0; gsap.to(o, { lid: 1, duration: .07, yoyo: true, repeat: 1, onComplete: () => o.lid = 0 }); }, lid: 0,
    mouth: () => b.head.localToWorld(V(0, .02, 1.12)),
    update(t) {
      const s = Math.sin(t * 1.35) * .012; b.spine04.rotation.set(pose.lean * .5 + s, 0, 0); b.spine02.rotation.set(pose.lean * .5, pose.look * .12, 0); b.spine01.rotation.set(s, 0, 0); b.neck01.rotation.set(pose.nod * .4 - pose.lean * .4, pose.look * .4, pose.tilt * .4); b.head.rotation.set(pose.nod * .6 - pose.lean * .45 + Math.sin(t * .7) * .012, pose.look * .6 + Math.sin(t * .43) * .015, pose.tilt * .6 + Math.sin(t * .55) * .014);
      for (const k of ['L', 'R']) { const a = arms[k]; a.arm.reach(root, w2l(a.to), w2l(a.pole), r2l(a.f).normalize(), r2l(a.p).normalize()); }
      eyes.forEach(e => e.rotation.set(gaze.y * -1, gaze.x, 0)); for (const x of mm) for (const k in x.morphTargetDictionary) x.morphTargetInfluences[x.morphTargetDictionary[k]] = k === 'blink' ? Math.max(morph.blink, o.lid) : morph[k];
    } };
  o.update(0); return o;
}
