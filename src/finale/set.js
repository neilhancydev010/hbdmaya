// The rooftop: table, crockery, cutlery, lamps and the city behind.
import * as T from 'three';
import { loadGLB, tex, soft, canvasTex, packed } from './look.js';
export const BOARD = .385; // height of the cake board above the table
export async function makeSet(S, env) {
  const [{ m }, wood, woodN, night] = await Promise.all([loadGLB('props.glb'), tex('wood.webp', { srgb: true, wrap: true }), tex('wood-n.webp', { wrap: true }), tex('night.webp', { srgb: true, wrap: true })]);
  const P = T.MeshPhysicalMaterial, M = T.MeshStandardMaterial;
  const G = (n, mat, o = {}) => { const x = new T.Mesh(m[n].geometry, mat); m[n].updateMatrixWorld(true); x.applyMatrix4(m[n].matrixWorld); x.castShadow = x.receiveShadow = true; return Object.assign(x, o); };
  const woodM = new P({ map: wood, color: '#cfd2d6', normalMap: woodN, normalScale: new T.Vector2(.5, .5), roughness: 1, roughnessMap: woodN, clearcoat: .12, clearcoatRoughness: .4, specularIntensity: .55, envMapIntensity: .8 });
  woodM.onBeforeCompile = s => { packed(s); s.uniforms.uSpot = spots; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\n vW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uSpot[4];').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = min(1., texture2D(roughnessMap, vRoughnessMapUv).b + .14);')
      .replace('#include <opaque_fragment>', 'for (int i = 0; i < 4; i++) { float d = length(vW.xz - uSpot[i].xy) / max(uSpot[i].z, .001); outgoingLight *= 1. - uSpot[i].w * (1. - smoothstep(.55, 1.25, d)); }\n#include <opaque_fragment>'); };
  const spots = { value: [0, 1, 2, 3].map(() => new T.Vector4(0, 0, 0, 0)) }; // soft contact shadows: x, z, radius, strength
  const table = G('table', woodM); table.castShadow = false; S.add(table);
  const china = soft(new P({ color: '#fbf3e8', roughness: .2, clearcoat: .8, clearcoatRoughness: .08 }), '#ffd2ae', .25), gold = new M({ color: '#d9a441', metalness: 1, roughness: .24 }), steel = new P({ color: '#c9ced4', metalness: 1, roughness: .17, envMapIntensity: 1.5 }), handleM = new P({ color: '#0f5c5c', roughness: .32, clearcoat: .7, clearcoatRoughness: .15 });
  const stand = new T.Group(); stand.add(G('stand', china), G('rim_stand', gold)); stand.position.y = BOARD - .012; S.add(stand);
  const plate = new T.Group(); plate.add(G('plate', china), G('rim_plate', gold)); S.add(plate);

  // the blade picks up frosting and crumb as it works
  const smear = { value: 0 }, bladeM = steel.clone(); bladeM.side = T.DoubleSide; bladeM.onBeforeCompile = s => { s.uniforms.uSmear = smear; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vO = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; uniform float uSmear; float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n float n1 = vn(vO.xy * vec2(3., 34.) + vO.z * 60.) * .55 + vn(vO.xy * vec2(9., 95.)) * .45; float sm = smoothstep(.62 - uSmear * .34, .72 - uSmear * .3, n1 + (.12 - vO.y) * .9) * step(.001, uSmear) * smoothstep(1.35, 1.0, vO.x); float cr = smoothstep(.62, .75, vn(vO.xy * vec2(40., 52.) + 7.)); vec3 sc = mix(vec3(.86, .55, .5), vec3(.8, .5, .2), cr); sc = mix(sc, vec3(.42, .02, .05), smoothstep(.66, .8, vn(vO.xy * vec2(4., 60.) + 30.))); diffuseColor.rgb = mix(diffuseColor.rgb, sc, sm); metalnessFactor = mix(metalnessFactor, 0., sm); roughnessFactor = mix(roughnessFactor, .55, sm); float brush = vn(vec2(vO.x * 260., vO.y * 5.)); roughnessFactor += (brush - .5) * .1 * (1. - sm);`); };
  const knife = new T.Group(); knife.add(G('blade', bladeM), G('handle', handleM), G('bolster', gold)); knife.smear = smear; knife.visible = false; S.add(knife);
  const makeFork = () => { const f = new T.Group(); f.add(G('fork', steel)); f.visible = false; S.add(f); return f; };

  // two little glasses of chai, keeping warm
  const glassM = new P({ color: '#ffffff', transparent: true, opacity: .2, roughness: .04, clearcoat: 1, envMapIntensity: 2.2, side: T.DoubleSide, depthWrite: false }), chaiM = soft(new P({ color: '#8d4a1f', roughness: .25, clearcoat: .6 }), '#ff9040', .8);
  const chai = [[-2.55, .75], [-2.35, -1.75]].map(([x, z]) => { const c = new T.Group(); const l = G('chai', chaiM), g = G('glass', glassM); g.castShadow = false; g.renderOrder = 3; c.add(l, g); c.scale.setScalar(1.25); c.position.set(x, 0, z); S.add(c); return c; });
  spots.value[0].set(0, -0, .95, .75); spots.value[2].set(-2.55, .75, .42, .6); spots.value[3].set(-2.35, -1.75, .42, .6);

  night.repeat.y = -1; night.offset.y = 1; const back = new T.Mesh(new T.CylinderGeometry(46, 46, 34, 48, 1, true, Math.PI - 1.35, 2.7), new T.MeshBasicMaterial({ map: night, side: T.BackSide, fog: false, color: new T.Color(1.35, 1.35, 1.35) })); back.position.set(0, 8.4, 0); back.material.side = T.DoubleSide; S.add(back);
  const moonT = canvasTex(256, 256, (c, w) => { const g = c.createRadialGradient(118, 116, 10, 128, 128, 126); g.addColorStop(0, '#fff6e2'); g.addColorStop(.8, '#f6e6c8'); g.addColorStop(.97, '#d9c6a4'); g.addColorStop(1, '#d9c6a400'); c.fillStyle = g; c.fillRect(0, 0, w, w); for (const [x, y, r, a] of [[88, 92, 34, .16], [128, 70, 24, .13], [152, 110, 30, .15], [104, 142, 26, .12], [160, 158, 20, .1], [80, 130, 18, .1], [140, 186, 14, .08], [176, 84, 12, .1]]) { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(120,110,105,${a * 2.2})`); q.addColorStop(1, 'rgba(120,110,105,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); } }, { wrap: false });
  const moon = new T.Mesh(new T.CircleGeometry(2.3, 48), new T.MeshBasicMaterial({ map: moonT, transparent: true, fog: false, color: new T.Color(1.7, 1.6, 1.45) })); moon.position.set(-5.5, 33, -40); moon.lookAt(0, 5, 0); S.add(moon);
  const bulbs = [], bulbM = ['#ffd27a', '#ffe2ae', '#ffb38a'].map(c => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(7) })), bg = new T.SphereGeometry(.11, 12, 10), cap = new T.CylinderGeometry(.045, .055, .12, 8), capM = new M({ color: '#10100f', roughness: .8 });
  for (const [y, z, sag, w, n, ph] of [[7.5, -9, 1.3, 17, 17, 0], [8.7, -13, 1.6, 25, 21, 1]]) { const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push(new T.Vector3((u - .5) * w, y - Math.abs(Math.sin(u * Math.PI * 2)) * sag, z)); }
    const c = new T.CatmullRomCurve3(pts); S.add(new T.Mesh(new T.TubeGeometry(c, 90, .022, 5), capM)); for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), b = new T.Mesh(bg, bulbM[(i + ph) % 3]); b.position.copy(p); b.position.y -= .2; b.ph = i * 1.7 + ph; const k = new T.Mesh(cap, capM); k.position.copy(p); k.position.y -= .07; S.add(b, k); bulbs.push(b); } }
  return { table, stand, plate, knife, makeFork, chai, bulbs, back, spots: spots.value, mats: { steel, gold, china } };
}
export function makeLight(S) {
  S.add(new T.HemisphereLight('#2f6270', '#3a1a10', .55));
  const key = new T.SpotLight('#ffd3a0', 420, 0, .46, .9, 2); key.position.set(-5, 10.5, 6); key.target.position.set(.3, .4, -.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4.5; key.shadow.bias = -.0004; key.shadow.normalBias = .014; key.shadow.camera.near = 5; key.shadow.camera.far = 24; S.add(key, key.target);
  const rim = new T.DirectionalLight('#8fc3d0', .35); rim.position.set(6, 5, -9); S.add(rim); const warm = new T.DirectionalLight('#ffb067', .7); warm.position.set(-6, 6, -7); S.add(warm);
  const glow = new T.PointLight('#ff9a45', 7, 0, 2); S.add(glow); return { key, rim, warm, glow };
}
