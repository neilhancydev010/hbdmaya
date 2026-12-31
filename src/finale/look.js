// Materials, light and lens for the cake scene.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const files = import.meta.glob('./assets/*', { eager: true, query: '?url', import: 'default' }), url = n => files['./assets/' + n];
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), texl = new T.TextureLoader();
const bytes = {}, fetchBytes = n => bytes[n] ??= fetch(url(n)).then(r => { if (!r.ok) throw Error(n + ' ' + r.status); return r.arrayBuffer(); }).catch(e => { delete bytes[n]; throw e; });
/** Fetches everything the table needs while she's still playing, so the scene opens at once. */
export const preload = () => Promise.allSettled(Object.keys(files).map(k => k.slice(9)).map(n => n.endsWith('.glb') ? fetchBytes(n) : new Promise(r => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = i.onerror = r; i.src = url(n); })));
export const loadGLB = async n => { const g = await gltf.parseAsync(await fetchBytes(n), ''), o = {}; g.scene.traverse(m => { if (m.isMesh) o[m.name] = m; }); return { ...g, m: o }; };
export async function tex(n, { srgb = false, wrap = false, rep } = {}) { const t = await texl.loadAsync(url(n)); if (srgb) t.colorSpace = T.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; if (rep) t.repeat.set(...rep); t.flipY = false; t.anisotropy = 4; return t; }
export function canvasTex(w, h, draw, { srgb = true, wrap = true } = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; }

/** Our relief maps keep x and y of the surface direction, and roughness in blue: work out z here. */
export const packed = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 mapN = vec3(texture2D( normalMap, vNormalMapUv ).xy * 2.0 - 1.0, 0.); mapN.z = sqrt(max(.05, 1. - dot(mapN.xy, mapN.xy)));')); };

/** Light that sinks in a little and comes back warmer: cream, wax, skin. `candle` is where the flames are. */
export const candle = { value: new T.Vector3(0, 1.6, 0) }, candleI = { value: 1 };
export function soft(m, tint, amt = .5, extra, key = '') {
  m.customProgramCacheKey = () => 'soft' + key + (extra || '');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uCandle: candle, uCandleI: candleI, uTint: { value: new T.Color(tint) }, uAmt: { value: amt } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 wq = vec4(transformed, 1.); \n#ifdef USE_INSTANCING\n wq = instanceMatrix * wq;\n#endif\n vW = (modelMatrix * wq).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec3 uCandle, uTint; uniform float uAmt, uCandleI;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 L = uCandle - vW; float d2 = dot(L, L); vec3 l = normalize((viewMatrix * vec4(L, 0.)).xyz); float nl = dot(normal, l), w = max(0., (nl + .6) / 1.6) - max(0., nl); reflectedLight.directDiffuse += diffuseColor.rgb * uTint * w * uAmt * uCandleI * 3.2 / (.8 + d2); }`);
    extra?.(s);
  };
  return m;
}

/** A small night room of lamps, only ever seen in reflections. */
export function nightEnv(R) {
  const s = new T.Scene(), box = (c, i, p, z) => { const m = new T.Mesh(new T.BoxGeometry(...z), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  const sky = new T.Mesh(new T.SphereGeometry(40, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(.030,.016,.012), vec3(.018,.055,.075), smoothstep(-.25,.15,h)); c = mix(c, vec3(.010,.030,.050), smoothstep(.15,.9,h)); c += vec3(.16,.075,.03) * exp(-pow(h * 5. - .35, 2.)); gl_FragColor = vec4(c, 1.); }' })); s.add(sky);
  box('#ffd9a8', 9, [-9, 11, 7], [7, 3.2, .1]); box('#ffc98a', 4, [10, 7, 5], [3, 5, .1]); box('#7fb0b8', .7, [7, 8, -14], [9, 3, .1]); box('#ffb066', 3, [0, 13, -4], [12, .8, .1]);
  for (let i = 0; i < 26; i++) { const a = -1.5 + i / 25 * 3; box(['#ffd28a', '#ffdca8', '#ff9d7a'][i % 3], 26, [Math.sin(a) * 15, 6.5 - Math.abs(Math.sin(i * .62)) * 1.6, -Math.cos(a) * 15], [.34, .34, .34]); }
  const g = new T.PMREMGenerator(R), t = g.fromScene(s, .02).texture; g.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}

/** The lens: focus falls off with distance, bright lamps bloom into discs, a breath of grain. */
export function makeLens(R) {
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType) });
  const u = { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, px: { value: new T.Vector2() }, near: { value: .1 }, far: { value: 100 }, focus: { value: 6 }, ap: { value: 1 }, time: { value: 0 }, asp: { value: 1 }, expo: { value: 1 }, dark: { value: 0 } };
  const mat = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, defines: { N: 32 }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `
    varying vec2 v; uniform sampler2D tC, tD; uniform vec2 px; uniform float near, far, focus, ap, time, asp, expo, dark;
    float z(vec2 p){ float d = texture2D(tD, p).r; return near * far / (far - d * (far - near)); }
    float coc(float d){ return clamp((d - focus) / d * ap, -.6, 1.); }
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 aces(vec3 x){ const mat3 a = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), b = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x = a * x; x = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .4329510) + .238081); return clamp(b * x, 0., 1.); }
    void main(){ float zc = z(v), cc = coc(zc); vec3 c = texture2D(tC, v).rgb;
      #if N > 0
      vec3 s = c; float w = 1., maxR = 13. , rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283;
      for (int i = 0; i < N; i++) { float f = sqrt((float(i) + .5) / float(N)), a = float(i) * 2.39996 + rot; vec2 q = v + vec2(cos(a), sin(a)) * f * maxR * px; float zs = z(q), cs = coc(zs); float r = zs > zc + .15 ? min(abs(cs), abs(cc)) : abs(cs); float k = smoothstep(f - .12, f + .06, r); vec3 t = texture2D(tC, q).rgb; k *= 1. + min(3., dot(t, vec3(.3))) * .8 * r; s += min(t, vec3(14.)) * k; w += k; }
      c = s / w;
      #endif
      vec2 q = (v - .5) * vec2(min(asp, 1.2), 1.); c *= mix(1., smoothstep(1.02, .28, length(q)), .55); c = aces(c * expo / .6); c = pow(c, vec3(1. / 2.2)); c = mix(c, c * c * (3. - 2. * c), .16); c += (h(gl_FragCoord.xy + fract(time) * 91.) - .5) * .014; gl_FragColor = vec4(c * (1. - dark), 1.); }` });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad); const v = new T.Vector2();
  return { u, size() { R.getDrawingBufferSize(v); rt.setSize(v.x, v.y); }, blur(on) { mat.defines.N = on ? 32 : 0; mat.needsUpdate = true; }, msaa(n) { rt.samples = n; rt.dispose(); },
    render(S, cam, t) { const k = R.getPixelRatio(); u.near.value = cam.near; u.far.value = cam.far; u.time.value = t; u.asp.value = cam.aspect; u.px.value.set(k / rt.width, k / rt.height); R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(null); R.render(qs, qc); }, dispose() { rt.dispose(); mat.dispose(); quad.geometry.dispose(); } };
}
