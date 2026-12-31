// The birthday cake, its candles, and what happens where the blade goes in.
import * as T from 'three';
import { loadGLB, tex, soft, canvasTex, packed } from './look.js';
export const A0 = 252, A1 = 288, R = 1.12, H = .9; const rad = d => d * Math.PI / 180;
export const at = (r, a, y = 0) => new T.Vector3(Math.cos(rad(a)) * r, y, -Math.sin(rad(a)) * r);
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* Each side of a cut leans away from the blade; frosting dips where it is pressed. */
const cutU = { uEdge: { value: [9, 9] }, uOpen: { value: [0, 0] }, uPress: { value: [0, 0] } };
const cutGLSL = side => `
  #define SIDE ${side.toFixed(1)}
  uniform float uEdge[2], uOpen[2], uPress[2];
  vec3 cutBend(vec3 p) { vec3 o = p; for (int i = 0; i < 2; i++) { float a = radians(i == 0 ? ${A0}. : ${A1}.); vec3 out_ = vec3(cos(a), 0., -sin(a)), t = vec3(-sin(a), 0., -cos(a)); float d = abs(dot(p, t)), r = dot(p, out_), m = smoothstep(-.02, .12, r), s = (i == 0 ? 1. : -1.) * SIDE;
    o += t * s * uOpen[i] * smoothstep(uEdge[i] - .03, uEdge[i] + .22, p.y) * exp(-d * 7.) * m; o.y -= uPress[i] * exp(-d * 13.) * m * smoothstep(${H - .3}, ${H}, p.y); } return o; }`;
const bendable = (m, side, tint, amt, more) => soft(m, tint, amt, s => { Object.assign(s.uniforms, cutU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + cutGLSL(side)).replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = cutBend(transformed);'); more?.(s); }, 'bend' + side + (more || ''));

export async function makeCake() {
  const [{ m }, sponge, spongeN, creamN] = await Promise.all([loadGLB('cake.glb'), tex('sponge.webp', { srgb: true }), tex('sponge-n.webp'), tex('cream-n.webp', { wrap: true })]);
  const P = T.MeshPhysicalMaterial, S = T.MeshStandardMaterial, V = { vertexColors: true };
  const mk = {
    frost: s => bendable(new P({ ...V, color: '#ffd3d3', roughness: .5, normalMap: creamN, normalScale: new T.Vector2(.13, .13), sheen: .25, sheenRoughness: .6, sheenColor: '#ffd9d0' }), s, '#ff8f7a', .55),
    glaze: s => bendable(new P({ ...V, color: '#780826', roughness: .16, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.25 }), s, '#ff2040', .8),
    crumb: s => { const x = bendable(new S({ ...V, color: new T.Color(1.1, 1.02, .92), map: sponge, normalMap: spongeN, normalScale: new T.Vector2(1.1, 1.1), roughness: 1, roughnessMap: spongeN, side: T.DoubleSide }), s, '#ffb060', .5, q => { packed(q); q.fragmentShader = q.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = max(.36, texture2D(roughnessMap, vRoughnessMapUv).b);'); }); return x; },
  };
  const cream = soft(new P({ ...V, color: '#fff0dc', roughness: .46, normalMap: creamN, normalScale: new T.Vector2(.25, .25), sheen: .2, sheenColor: '#fff' }), '#ffb487', .6), skin = soft(new P({ ...V, color: '#a50a1c', roughness: .2, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.3 }), '#ff3020', .9), stemM = new S({ ...V, roughness: .6 }), nutM = soft(new S({ color: '#8fa646', roughness: .7 }), '#c8ff60', .3);
  const G = (n, mat, o = {}) => { const x = new T.Mesh(m[n].geometry, mat); x.castShadow = x.receiveShadow = true; m[n].updateMatrixWorld(true); x.applyMatrix4(m[n].matrixWorld); Object.assign(x, o); return x; };
  const geoM = n => (m[n].updateMatrixWorld(true), m[n].matrixWorld.clone());
  const many = (n, mat, list) => { const I = new T.InstancedMesh(m[n].geometry, mat, list.length), b = geoM(n), q = new T.Object3D(); list.forEach((l, i) => { q.position.copy(l.p); q.rotation.set(...(l.r || [0, 0, 0])); q.scale.setScalar(l.s || 1); if (l.sv) q.scale.set(...l.sv); q.updateMatrix(); I.setMatrixAt(i, q.matrix.clone().multiply(b)); if (l.c) I.setColorAt(i, new T.Color(l.c)); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; return I; };

  const root = new T.Group(), main = new T.Group(), slice = new T.Group(); root.add(main, slice);
  for (const [g, n, s] of [[main, 'main', -1], [slice, 'slice', 1]]) { g.add(G('frost_' + n, mk.frost(s)), G('glaze_' + n, mk.glaze(s)), G('face_' + n, mk.crumb(s)));
    const mine = a => (a > A0 && a < A1) === (n === 'slice'), ros = [], che = [], ste = [], nuts = [];
    for (let i = 0; i < 20; i++) { const a = (A0 + 9 + i * 18) % 360; if (!mine(a)) continue; const p = at(.925, a, H + .012); ros.push({ p, r: [0, rnd() * 6, 0], s: .94 + rnd() * .1 }); if (i % 2) { const r = [rnd() * .4 - .2, rnd() * 6, rnd() * .4 - .2]; che.push({ p: p.clone().setY(H + .21), r, s: .98 + rnd() * .12 }); ste.push(che.at(-1)); } }
    for (let i = 0; i < 520 && nuts.length < 400; i++) { const top = i < 150, a = rnd() * 360; if (!mine(a) || Math.abs(a - A0) < 3 || Math.abs(a - A1) < 3) continue; const r = top ? .5 + rnd() * .22 : R + .02 + rnd() * rnd() * .06, y = top ? H + .03 : .012 + rnd() * rnd() * .13; if (!top && n === 'slice') continue; nuts.push({ p: at(r, a, y), r: [rnd() * 6, rnd() * 6, rnd() * 6], s: .014 + rnd() * .016, c: ['#9db24f', '#7f9a3b', '#b9c46a', '#a88b4e'][rnd() * 4 | 0] }); }
    nutM.color.set('#fff'); g.add(many('rosette', cream, ros), many('cherry', skin, che), many('stem', stemM, ste), many('nut', nutM, nuts)); }
  // a forkful gone from the tip
  const capM = mk.crumb(1), cap = G('cap_slice', capM); cap.visible = false; slice.add(cap); const biteU = { value: 0 };
  slice.children.slice(0, 3).forEach(o => { const was = o.material.onBeforeCompile, k = o.material.customProgramCacheKey(); o.material.customProgramCacheKey = () => k + 'bite'; o.material.onBeforeCompile = (s, r) => { was(s, r); s.uniforms.uBite = biteU; s.vertexShader = s.vertexShader.replace('varying vec3 vW;', 'varying vec3 vW; varying vec3 vO;').replace('vW = (modelMatrix * wq).xyz;', 'vW = (modelMatrix * wq).xyz; vO = transformed;'); s.fragmentShader = s.fragmentShader.replace('varying vec3 vW;', 'varying vec3 vW; varying vec3 vO; uniform float uBite;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (uBite > .5 && length(vO.xz) < .43 + .035 * sin(vO.y * 9.) + .02 * sin(vO.y * 31.)) discard;'); }; });

  /* candles */
  const wax = ['#f6e6cf', '#f3a9a4', '#9fcfc6'].map(c => soft(new P({ color: c, roughness: .42, clearcoat: .25, clearcoatRoughness: .4 }), '#ffb070', 1.1, s => { s.vertexShader = s.vertexShader.replace('varying vec3 vW;', 'varying vec3 vW; varying float vY;').replace('vW = (modelMatrix * wq).xyz;', 'vW = (modelMatrix * wq).xyz; vY = transformed.y;'); s.fragmentShader = s.fragmentShader.replace('varying vec3 vW;', 'varying vec3 vW; varying float vY;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1.6,.62,.2) * pow(smoothstep(.12, .64, vY), 3.) * uCandleI;'); }));
  const flameM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'attribute float ph; varying vec2 v; varying float p; uniform float k; void main(){ v = uv; p = ph; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); vec3 rt = normalize(cross(up, vec3(0., 0., 1.))); c.xyz += rt * position.x + up * position.y * mix(.4, 1., k); gl_Position = projectionMatrix * c; }',
    fragmentShader: `varying vec2 v; varying float p; uniform float t, k; void main(){ vec2 q = vec2((v.x - .5) * 2., v.y); float y = (q.y - .18) / .62; float tt = t * 2.6 + p * 7.; q.x += (sin(tt * 1.7 + y * 2.6) * .045 + sin(tt * 4.3 + y * 5.) * .02) * smoothstep(0., 1., y) * (1. + (1. - k) * 7.); y /= (.92 + .08 * sin(tt * 3.1) ) * max(k, .05);
      float w = .25 * sqrt(max(0., y + .06)) * pow(max(0., 1.03 - y), .72) * 1.5; float e = abs(q.x) / max(w, .001), b = (1. - smoothstep(.55, 1., e)) * step(-.06, y) * step(y, 1.03); float core = (1. - smoothstep(0., .8, e)) * smoothstep(.02, .32, y) * smoothstep(1.05, .55, y);
      vec3 c = mix(vec3(.95,.26,.03), vec3(2.3,1.35,.5), core) * b * smoothstep(-.03, .24, y) * 1.25; c += vec3(.06,.16,.7) * b * smoothstep(.26, .0, y) * 1.1; c *= 1. - .55 * exp(-pow(q.x * 16., 2.) - pow((y - .07) * 9., 2.)); float g = length(vec2((v.x - .5) * 1.35, v.y - .46)); c += vec3(.9,.42,.13) * .13 * pow(max(0., 1. - g * 2.1), 2.6); gl_FragColor = vec4(c * smoothstep(0., .18, k), 1.); }` });
  const fg = i => { const g = new T.PlaneGeometry(.52, .62); g.translate(0, .2, 0); g.setAttribute('ph', new T.Float32BufferAttribute(Array(4).fill(i * 1.3), 1)); return g; };
  const candles = [[-.27, -.04, .02], [.02, -.3, -.02], [.29, -.02, .03]].map(([x, z, tilt], i) => { const c = G('candle', wax[i]), k = new T.Group(); k.position.set(x, H - .02, z); k.rotation.z = tilt; k.add(c); const wick = new T.Mesh(new T.CylinderGeometry(.0065, .0075, .075, 6), new S({ color: '#1a100c', roughness: 1, emissive: '#ff5a10', emissiveIntensity: .8 })); wick.position.y = .625; wick.rotation.z = .16; k.add(wick); const f = new T.Mesh(fg(i), flameM); f.position.set(-.005, .615, 0); f.renderOrder = 5; k.add(f); main.add(k); k.wick = wick; k.flame = f; return k; });

  /* loose bits, reused */
  const crumbM = soft(new S({ color: '#fff', roughness: .95 }), '#ffb060', .4), loose = new T.InstancedMesh(m.crumb.geometry, crumbM, 90); loose.castShadow = loose.receiveShadow = true; loose.frustumCulled = false; loose.count = 90; loose.base = geoM('crumb'); const zero = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < 90; i++) { loose.setMatrixAt(i, zero); loose.setColorAt(i, new T.Color('#e2b46a')); }
  const biteM = soft(new S({ map: sponge, roughness: .5 }), '#ffb060', .5, null, 'bite'); const biteG = () => { const g = new T.Group(), b = G('bite', biteM); g.add(b); return g; };
  return { root, main, slice, cap, candles, flameM, cut: cutU, biteU, loose, bite: biteG, cherry: (s = 1) => { const g = new T.Group(); g.add(G('cherry', skin), G('stem', stemM)); g.scale.setScalar(s); return g; }, geo: m, mats: { cream, skin } };
}
