// The cake scene in 3D. Everything is in tenths of a metre: the cake is 22 cm across, the cat is a slightly large cat.
import * as T from 'three';
import gsap from 'gsap';
import { to, wait, rand, calm, clamp } from '../lib/ui.js';
import { nightEnv, makeLens, candle, candleI, canvasTex } from './look.js';
import { makeCake, A0, A1, R as CR, H, at } from './cake.js';
import { makeSet, makeLight, BOARD } from './set.js';
import { makeHim } from './him.js';
import { makeHers } from './hers.js';
import { makeCat3D } from './cat3d.js';
import { HOLD, V, gripOn } from './body.js';

const soft3D = R => { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software|basic render/i.test(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''); };
/* Picture quality, best first. Slow phones step down by themselves. */
const LEVELS = [{ px: 2, blur: 1, aa: 4, fur: 16, sh: 2048 }, { px: 1.6, blur: 1, aa: 4, fur: 12, sh: 2048 }, { px: 1.3, blur: 1, aa: 2, fur: 9, sh: 1024 }, { px: 1.1, blur: 0, aa: 2, fur: 7, sh: 1024 }, { px: .85, blur: 0, aa: 0, fur: 5, sh: 1024, still: 1 }, { px: .4, blur: 0, aa: 0, fur: 1, sh: 512, still: 1 }];

export { preload } from './look.js';
export async function createStage(host) {
  const R = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }), S = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .12, 90);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.domElement.setAttribute('aria-label', 'A candlelit rooftop table with a birthday cake'); R.domElement.setAttribute('role', 'img'); host.append(R.domElement);
  S.background = new T.Color('#081a29'); S.environment = nightEnv(R); S.environmentIntensity = .85;
  const light = makeLight(S); light.fill = new T.PointLight('#ffd2a2', 10, 0, 2); light.fill.position.set(2.4, 7, 3.2); S.add(light.fill); const [set, K, him, hers, cat] = await Promise.all([makeSet(S), makeCake(), makeHim(), makeHers(), makeCat3D({ shells: 16 })]);
  S.add(K.root, K.loose, him.root, hers.root, hers.outer, cat.root); K.root.position.y = BOARD; const { plate, knife, stand } = set, slice = K.slice;
  const PLATE = V(1.72, 0, 1.72); plate.position.copy(PLATE); set.spots[1].set(PLATE.x, PLATE.z, .8, .6);
  const fork = set.makeFork(), fork2 = set.makeFork(), bites = [fork, fork2].map(f => { const b = K.bite(); b.position.set(0, .125, -.16); f.add(b); return b; });
  const cherry = K.cherry(1); cherry.visible = false; S.add(cherry);
  const dab = new T.Group(); for (const [x, y, z, r] of [[0, 0, 0, .085], [.06, -.03, .01, .05], [-.05, .04, -.01, .045]]) { const m = new T.Mesh(new T.SphereGeometry(r, 18, 12), new T.MeshPhysicalMaterial({ color: '#ffe9e2', roughness: .42 })); m.position.set(x, y, z); m.scale.z = .55; dab.add(m); } dab.position.set(.05, .13, 1.19); dab.visible = false; him.rig.b.head.add(dab);
  /* stars, for the last look up */
  { const g = new T.BufferGeometry(), p = [], c = []; for (let i = 0; i < 900; i++) { const a = rand(-1.7, 1.7), e = rand(.42, 1.52); p.push(Math.sin(a) * Math.cos(e) * 60, Math.sin(e) * 60, -Math.cos(a) * Math.cos(e) * 60); const k = Math.pow(Math.random(), 3) * 3 + .25; c.push(k, k * rand(.85, 1), k * rand(.7, 1.1)); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); S.add(new T.Points(g, new T.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false }))); }

  /* smoke from the wicks */
  const puffT = canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#ffffff66'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { wrap: false }), puffs = [];
  const puff = (p, o = .13, s = .07) => { const m = new T.Sprite(new T.SpriteMaterial({ map: puffT, color: '#a9b8c4', transparent: true, opacity: o, depthWrite: false })); m.position.copy(p); m.scale.setScalar(s); m.o = o; m.life = 1; m.ph = rand(0, 6); S.add(m); puffs.push(m); };
  /* crumbs that stay where they land */
  const bits = Array.from({ length: 90 }, () => null), bm = new T.Object3D(); let bi = 0; const CR_ = ['#e6bd74', '#d9a65c', '#f0cf92', '#ffd6d2', '#9c1030'];
  const crumbs = (p, n, sp = .6, s = .02) => { for (let i = 0; i < n; i++) { const k = bi++ % 90; bits[k] = { p: p.clone().add(V(rand(-.05, .05), rand(-.03, .05), rand(-.05, .05))), v: V(rand(-1, 1) * sp, rand(.1, 1.1) * sp, rand(-.4, 1) * sp), r: V(rand(0, 6), rand(0, 6), rand(0, 6)), s: s * rand(.55, 1.5), on: true }; K.loose.setColorAt(k, new T.Color(CR_[Math.random() * CR_.length | 0])); } K.loose.instanceColor.needsUpdate = true; };
  const floorAt = p => stand.visible && stand.position.y < 1 && Math.hypot(p.x, p.z) < 1.5 ? BOARD + .03 : Math.hypot(p.x, p.z) < 4.5 ? .015 : -20;

  /* camera: where she sits, where she looks, what is sharp */
  const wide = () => cam.aspect > 1, eye = { x: 0, y: 4.6, z: 6.4, tx: 0, ty: 1.9, tz: -1.6, fx: 0, fy: 1.6, fz: 0, ap: 1.4, bob: 0, roll: 0, zoom: 1 };
  const home = () => wide() ? { x: 0, y: 4.35, z: 6.6, tx: 0, ty: 2.35, tz: -1.6, fx: 0, fy: 1.7, fz: .3, ap: 1.2, zoom: 1 } : { x: 0, y: 4.75, z: 6.7, tx: 0, ty: 2.25, tz: -1.6, fx: 0, fy: 1.7, fz: .3, ap: 1.25, zoom: 1 };
  const HIMF = { fx: 0, fy: 4.2, fz: -3.9 }, look = (v, d = 1, ease = 'power2.inOut') => to(eye, { ...v, overwrite: 'auto', duration: calm ? Math.min(d, .4) : d, ease });
  const lens = makeLens(R); const software = soft3D(R), one = new Uint8Array(4), gl = R.getContext(); let level = software ? 5 : (matchMedia('(pointer: coarse)').matches ? 1 : 0), ratio = 1; const dpr = Math.min(devicePixelRatio || 1, 2);
  function size() { const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; R.setPixelRatio(ratio); R.setSize(w, h); cam.aspect = w / h; cam.baseFov = wide() ? 46 : clamp(2 * Math.atan(Math.tan(.24) / cam.aspect) * 180 / Math.PI, 42, 60); lens.size(); }
  const quality = i => { level = clamp(i, 0, LEVELS.length - 1); const q = LEVELS[level]; ratio = Math.min(dpr, q.px); lens.blur(q.blur); lens.msaa(q.aa); cat.shells(q.fur); light.key.shadow.mapSize.set(q.sh, q.sh); light.key.shadow.map?.dispose(); light.key.shadow.map = null; size(); };
  const ro = new ResizeObserver(size); ro.observe(host); quality(level); if (new URLSearchParams(location.search).has('hd')) quality(1);
  lens.u.dark.value = 1; if (software) gsap.ticker.lagSmoothing(0);

  /* moving parts */
  let raf, dead = false, last = performance.now(), slow = 0, frames = 0, flame = 1, chew = 0, blinkAt = 2, catBlink = 3, tool = null, swayK = 1; const ghost = new T.Object3D(), el = V(), fp = V(), d = V(), T0 = performance.now(); let hisFork = false;
  const world = o => o.getWorldPosition(V());
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000), t = (now - T0) / 1000; last = now;
    const s = calm ? 0 : swayK; cam.position.set(eye.x + Math.sin(t * .5) * .05 * s, eye.y + Math.sin(t * .9) * .035 * s + eye.bob, eye.z); cam.lookAt(eye.tx, eye.ty + eye.bob * 1.3, eye.tz); if (eye.roll) cam.rotateZ(eye.roll); cam.fov = cam.baseFov * eye.zoom; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.getWorldDirection(d); lens.u.focus.value = Math.max(.8, fp.set(eye.fx, eye.fy, eye.fz).sub(cam.position).dot(d)); lens.u.ap.value = eye.ap;
    if (t > blinkAt) { him.blink(); blinkAt = t + rand(2.2, 5); } if (t > catBlink) { cat.blink(); catBlink = t + rand(3, 7); }
    if (chew > 0) { chew -= dt; const c = Math.sin(t * 13); him.morph.open = .10 + .10 * c; him.morph.flat = .35 - .2 * c; }
    if (hisFork) { const g = gripOn(him.arms.R.arm.hand, 'fork', fork2); him.arms.R.to.copy(g.to); him.arms.R.f.copy(g.f); him.arms.R.p.copy(g.p); }
    him.update(t); if (cat.root.visible) cat.update(t);
    if (tool) hers.follow(tool, el.set(cam.position.x + 2.0, cam.position.y - 3.1, cam.position.z + .3));
    const fl = flame * (1 + Math.sin(t * 9) * .05 + Math.sin(t * 23.7) * .03); K.flameM.uniforms.t.value = t; K.flameM.uniforms.k.value = flame; candleI.value = fl; light.glow.intensity = 7 * fl; K.candles.forEach(c => { c.flame.visible = flame > .02; });
    set.bulbs.forEach(b => b.scale.setScalar(1 + Math.sin(t * 1.3 + b.ph) * .05));
    for (let i = puffs.length; i--;) { const p = puffs[i]; p.life -= dt * .42; p.position.y += dt * (.55 + p.life * .25); p.position.x += Math.sin(t * 2.2 + p.position.y * 3 + p.ph * .2) * dt * .16; p.scale.addScalar(dt * .24); p.material.opacity = p.o * Math.max(0, p.life) * Math.min(1, (1 - p.life) * 9); if (p.life <= 0) { S.remove(p); p.material.dispose(); puffs.splice(i, 1); } }
    let dirty = false; bits.forEach((b, i) => { if (!b?.on) return; dirty = true; b.v.y -= 16 * dt; b.p.addScaledVector(b.v, dt); b.r.x += b.v.x * dt * 9; b.r.z += b.v.z * dt * 9; const f = floorAt(b.p); if (b.p.y < f) { b.p.y = f; b.v.y *= -.28; b.v.x *= .45; b.v.z *= .45; if (Math.abs(b.v.y) < .25) b.on = false; } bm.position.copy(b.p); bm.rotation.set(b.r.x, b.r.y, b.r.z); bm.scale.setScalar(b.s); bm.updateMatrix(); K.loose.setMatrixAt(i, bm.matrix.clone().multiply(K.loose.base.clone().setPosition(0, 0, 0))); }); if (dirty) K.loose.instanceMatrix.needsUpdate = true;
    if (LEVELS[level].still) R.shadowMap.autoUpdate = false, R.shadowMap.needsUpdate = frames % 4 === 0; else R.shadowMap.autoUpdate = true;
    lens.render(S, cam, t); if (software) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); // no graphics chip: wait for the picture instead of queueing
  }
  function loop(now) {
    if (dead) return; raf = requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const gap = now - last; frame(now);
    if (++frames > 25 && gap < 500) { slow = slow ? slow * .94 + gap * .06 : gap; if (frames > 55 && slow > 30 && level < 4) { quality(level + 1); frames = 0; slow = 0; } }
  }

  /* paths */
  const line = (...p) => new T.CatmullRomCurve3(p.map(q => V(...q))), run = (dur, fn, ease = 'power2.inOut') => { const o = { t: 0 }; return to(o, { t: 1, duration: calm ? Math.min(dur, .5) : dur, ease, onUpdate: () => fn(o.t) }); }, mv = (o, v, dur, ease = 'power2.inOut') => to(o, { ...v, duration: calm ? Math.min(dur, .4) : dur, ease });
  const pose = (v, dur = .5) => to(him.pose, { ...v, overwrite: 'auto', duration: dur, ease: 'power2.out' }), gaze = (x, y, dur = .3) => gsap.to(him.gaze, { x, y, overwrite: true, duration: dur, ease: 'power3.out' });
  const armTo = (k, v, dur = .6, ease = 'power2.inOut') => { const a = him.arms[k], jobs = []; for (const n in v) jobs.push(to(a[n], { x: v[n].x, y: v[n].y, z: v[n].z, duration: dur, ease, overwrite: true })); return Promise.all(jobs); };
  const REST = { L: { to: him.arms.L.to.clone(), f: him.arms.L.f.clone(), p: him.arms.L.p.clone(), pole: him.arms.L.pole.clone() }, R: { to: him.arms.R.to.clone(), f: him.arms.R.f.clone(), p: him.arms.R.p.clone(), pole: him.arms.R.pole.clone() } };
  const knifeAt = i => { const a = [A0, A1][i] * Math.PI / 180, p = at(-.10, [A0, A1][i]); return { a, p }; }, TOP = BOARD + H;
  const SAT = 2.15; let tipW = V(), feedPath, offerPath; const feedRot = [.06, .32], sitCat = () => { cat.pose('sit'); cat.root.position.set(wide() ? 3.3 : 2.05, 0, wide() ? -2.2 : -2.35); cat.root.rotation.y = wide() ? -.55 : -.4; cat.st.yaw = 0; cat.st.pitch = 0; cat.root.visible = true; cat.mood('calm'); }; sitCat();
  him.face('smile', .01); hers.show(false); Object.assign(eye, home(), { y: 7.4, z: 9.6, ty: 5.2, fz: -30, ap: 1.5 });

  await R.compileAsync(S, cam).catch(() => {});
  { /* some phones accept everything and then draw nothing: look at the first picture, and if it's blank let the flat scene take over */
    lens.u.dark.value = 0; frame(performance.now()); let seen = 0; for (const [x, y] of [[.5, .5], [.2, .7], [.8, .7], [.5, .3], [.3, .2], [.7, .9]]) { gl.readPixels(gl.drawingBufferWidth * x | 0, gl.drawingBufferHeight * y | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); seen = Math.max(seen, one[0], one[1], one[2]); }
    lens.u.dark.value = 1; if (seen < 4) { ro.disconnect(); R.dispose(); R.forceContextLoss(); R.domElement.remove(); throw Error('blank picture'); } }
  frame(performance.now()); frames = 0; raf = requestAnimationFrame(loop);
  const hersCam = () => wide() ? { x: .12, y: 4.35, z: 4.9, tx: 0, ty: .85, tz: .25, fx: 0, fy: 1, fz: 1, ap: .75, zoom: .92 } : { x: .1, y: 4.55, z: 5.0, tx: -.02, ty: .62, tz: .55, fx: 0, fy: 1, fz: 1, ap: .75, zoom: .84 };

  return {
    /** The first pictures are the slow ones, so wait for them before lifting the curtain. */
    async ready() { while (frames < 3 && !dead) await wait(60); },
    async intro() { gsap.to(lens.u.dark, { value: 0, duration: calm ? .3 : 1.6, ease: 'power1.out' }); await look({ ...home(), ...HIMF }, 3.2, 'power2.out'); await look(home(), .9); },
    blow(t) { flame = 1 - t * .72; eye.zoom = 1 - t * .05; him.morph.brow = t * .7; },
    blown() { gsap.killTweensOf(eye); const o = { f: flame }; gsap.to(o, { f: 0, duration: .22, onUpdate: () => flame = o.f }); K.candles.forEach((c, i) => { gsap.to(c.wick.material, { emissiveIntensity: 0, duration: 2.4 }); for (let j = 0; j < 16; j++) setTimeout(() => !dead && puff(world(c.wick).add(V(0, .05, 0))), 120 + i * 60 + j * 90); });
      gsap.to(light.key, { intensity: 620, duration: 1.4 }); gsap.to(light.fill, { intensity: 42, duration: 1.6 }); gsap.to(S, { environmentIntensity: 1.1, duration: 1.4 }); look({ ...home(), ...HIMF }, 1); him.face('joy'); armTo('L', { to: V(.95, 2.5, -3.0), f: V(-.35, .9, .25), p: V(-.7, -.1, .7) }, .4); armTo('R', { to: V(-.95, 2.5, -3.0), f: V(.35, .9, .25), p: V(.7, -.1, .7) }, .4); setTimeout(() => { if (dead) return; him.face('smile'); for (const k of 'LR') armTo(k, REST[k], .9); }, 1900); },
    async knifeOut() { if (wide()) {} look(hersCam(), 1.3); gaze(0, -.28); pose({ nod: .12, lean: .14 }, 1); const { a, p } = knifeAt(0); knife.visible = true; knife.rotation.set(0, a + .35, .12, 'YXZ'); knife.position.set(2.4, 1.6, 5.4); hers.hold('knife'); hers.show(true); tool = knife; await wait(calm ? 100 : 700); },
    async cutReady(i) { const { a, p } = knifeAt(i); knife.rotation.order = 'YXZ'; mv(knife.rotation, { y: a, z: .10, x: 0 }, .8); await mv(knife.position, { x: p.x, y: TOP + .34, z: p.z }, .85, 'power2.out'); },
    cut(i, t) {
      const { a, p } = knifeAt(i), y = t < .16 ? TOP + .34 - t / .16 * .34 : TOP - (t - .16) / .84 * (H - .015), saw = Math.sin(t * 34) * .11 * clamp((t - .12) * 6, 0, 1) * (1 - t * .45), out = at(1, [A0, A1][i]); knife.position.set(p.x + out.x * saw, y, p.z + out.z * saw); knife.rotation.z = .10 * (1 - t);
      const e = y - BOARD, u = K.cut; u.uEdge.value[i] = t < .14 ? 9 : e; u.uPress.value[i] = t < .13 ? 0 : t < .3 ? (t - .13) / .17 * .045 : .045 - (t - .3) * .035; u.uOpen.value[i] = clamp((t - .16) * .11, 0, .05); knife.smear.value = Math.max(knife.smear.value, clamp(t * (i ? 1 : .8), 0, 1));
      if (t > .25 && t < 1 && Math.random() < .3) crumbs(at(CR + .02, [A0, A1][i], y + rand(.0, .25)), 1, .35, .016); if (t > .3) him.morph.brow = Math.max(him.morph.brow, .35);
    },
    async cutDone(i) { const { p } = knifeAt(i), u = K.cut; crumbs(at(CR + .06, [A0, A1][i], BOARD + .12), 5, .4); const o = { v: u.uOpen.value[i] }; await mv(knife.position, { y: TOP + .55, x: p.x, z: p.z }, .55, 'power2.out'); gsap.to(o, { v: .016, duration: .5, onUpdate: () => u.uOpen.value[i] = o.v }); if (i) { him.face('smile'); } },
    async serve() {
      // slide the blade under the slice, lift, carry, set down, turn the plate
      const g = { z: 2.1, y: BOARD + .5, f: 0 }; mv(knife.rotation, { y: -Math.PI / 2, x: 0, z: .12 }, .5); await mv(knife.position, { x: .1, y: BOARD + .75, z: 1.55 }, .55); mv(knife.rotation, { x: -Math.PI / 2 }, .45); await mv(knife.position, { x: .13, y: BOARD + .03, z: 1.35 }, .5); await mv(knife.position, { z: .16 }, .55);
      const off = slice.position.clone().sub(knife.position), ride = () => slice.position.copy(knife.position).add(off), K0 = knife.position; crumbs(V(0, BOARD + .2, 1.15), 4, .3);
      look(wide() ? { x: .5, tx: .7, ty: .7, tz: .5, y: 4.4, z: 5.2 } : { x: .75, tx: .85, ty: .55, tz: .85, y: 4.8, z: 5.6 }, 1.6);
      await to(knife.position, { z: '+=.32', duration: .4, ease: 'power1.in', onUpdate: ride }); await to(knife.position, { z: '+=.75', y: '+=.62', duration: .6, ease: 'none', onUpdate: ride }); crumbs(V(0, BOARD + .4, 1.0), 6, .4);
      const end = V(PLATE.x, .09 - BOARD, PLATE.z - .74); await to(knife.position, { x: end.x - off.x, z: end.z - off.z, duration: .8, ease: 'power1.inOut', onUpdate: ride }); await to(knife.position, { y: end.y - off.y, duration: .4, ease: 'power2.in', onUpdate: ride }); crumbs(V(PLATE.x, .2, PLATE.z + .4), 4, .4);
      await mv(knife.position, { z: '+=1.5' }, .5, 'power2.in'); mv(knife.rotation, { x: 0 }, .5); await mv(knife.position, { x: 3.2, y: 1, z: 6.6 }, .5); knife.visible = false; hers.show(false); tool = null;
      S.attach(slice); const turnT = new T.Group(); turnT.position.copy(PLATE); S.add(turnT); turnT.attach(slice); turnT.attach(plate); this.dish = turnT; await mv(turnT.rotation, { y: 2.15 }, 1.1); look(home(), 1.1); gaze(0, -.02); pose({ nod: 0, lean: .1 });
    },
    async forkUp() {
      const again = K.biteU.value > 0; tipW = slice.localToWorld(V(0, .5, again ? .55 : .2)); fork.visible = true; bites[0].visible = false; hers.hold('fork'); hers.show(true); tool = fork; if (!again) await look(wide() ? { x: .5, tx: .9, ty: .7, tz: .5, y: 4.4, z: 5, fx: tipW.x, fy: .8, fz: tipW.z, ap: .8 } : { x: .75, tx: .95, ty: .6, tz: .9, y: 4.7, z: 5.4, fx: tipW.x, fy: .8, fz: tipW.z, ap: .8 }, .01 + (calm ? 0 : .5));
      fork.position.set(tipW.x + 1.3, 1.8, tipW.z + 2.4); fork.rotation.set(-.5, .3, 0); await mv(fork.position, { x: tipW.x, y: tipW.y + .65, z: tipW.z + .25 }, .6, 'power2.out'); await mv(fork.position, { y: tipW.y + .02, z: tipW.z }, .3, 'power2.in');
      K.biteU.value = 1; K.cap.visible = true; bites[0].visible = true; crumbs(V(tipW.x, tipW.y, tipW.z), again ? 2 : 5, .3); const st = fork.position.clone(); feedPath = line([st.x, st.y + .7, st.z + .15], [.72, 2.75, 1.3], [.32, 3.5, -1], [.05, 3.72, wide() ? -2.92 : -2.92]); mv(fork.rotation, { x: .06, y: .32 }, .55); await mv(fork.position, { x: st.x, y: st.y + .7, z: st.z + .15 }, .55);
      const mouth = wide() ? { x: .15, y: 4.5, z: 3.2, tx: .08, ty: 3.72, tz: -4, ...HIMF, ap: 1, zoom: 1 } : { x: .15, y: 4.55, z: 3.4, tx: .12, ty: 3.45, tz: -4, ...HIMF, ap: 1, zoom: 1 }; this.lean = { from: { ...eye }, to: mouth }; him.face('smile'); gaze(.1, -.12);
    },
    feed(t, dx, top = .80) { const L = this.lean, e = clamp(t * 1.15, 0, 1), k = e * e * (3 - 2 * e); for (const n in L.to) eye[n] = L.from[n] + (L.to[n] - L.from[n]) * k; feedPath.getPoint(t * top, fork.position); fork.rotation.set(.06 + .10 * t, .32 * (1 - t * .8), 0); him.gaze.x = .16 * (1 - t); him.gaze.y = -.14 + .02 * t; cat.root.visible = true; },
    async refuse() { him.face('flat'); gsap.to(fork.position, { z: '+=.35', duration: .4 }); gaze(0, 0); armTo('R', { to: V(-1.15, 2.7, -2.9), f: V(-.05, .98, .15), p: V(.12, -.12, .98), pole: V(-3.6, -3, -4.4) }, .4, 'power3.out'); him.arms.R.arm.hand.pose([[.1, .1, .1], [.05, .08, .05], [.05, .08, .05], [.08, .1, .08], [.12, .12, .1]]); await pose({ lean: -.06, tilt: .06 }, .35); for (const v of [.42, -.42, .36, -.2, 0]) await pose({ look: v }, .2); him.face('smile'); gsap.to(him.morph, { brow: .8, duration: .25 }); },
    async lower() { armTo('R', REST.R, .7); him.arms.R.arm.hand.pose(HOLD.rest); pose({ lean: .1, tilt: 0 }, .6); look({ ...home(), ...HIMF }, 1.1); await mv(fork.position, { x: 2.5, y: 1.2, z: 4.6 }, .8); fork.visible = false; hers.show(false); tool = null; },
    async offer() {
      fork2.visible = true; bites[1].visible = true; fork2.rotation.set(0, Math.PI - .5, 0); him.arms.R.arm.hand.pose(HOLD.fork); offerPath = line([-1.5, .75, -1.35], [-1.25, 2.2, -.6], [-.5, 3.25, .9], [-.03, 3.52, 1.95]); offerPath.getPoint(0, fork2.position); hisFork = true; him.face('aww'); gaze(0, .02); him.arms.R.pole.set(-3.4, -4, -3.8);
      look(wide() ? { x: 0, y: 4.05, z: 3.95, tx: 0, ty: 3.75, tz: -4, ...HIMF, ap: .9, zoom: 1 } : { x: 0, y: 4.15, z: 4.1, tx: 0, ty: 3.62, tz: -4, ...HIMF, ap: .9, zoom: 1 }, 2); pose({ lean: .34, look: 0, tilt: .05, nod: -.05 }, 2); await run(2.1, t => { offerPath.getPoint(t, fork2.position); fork2.rotation.set(.05 * t, Math.PI - .5 + .42 * t, 0); }); look({ fx: -.03, fy: 3.6, fz: 1.8, ap: .55 }, .5); him.face('open'); gsap.to(him.morph, { open: .35, smile: .5, duration: .3 });
    },
    async herBite() { gsap.to(eye, { bob: -.13, duration: .13, yoyo: true, repeat: 7 }); await wait(130); bites[1].visible = false; crumbs(fork2.position.clone(), 9, .5); him.face('joy'); look({ ...HIMF, ap: .9 }, .5); await wait(1000); him.face('smile'); pose({ lean: .1, tilt: 0, nod: 0 }, 1.2); look({ ...home(), ...HIMF }, 1.3); await run(1.1, t => { offerPath.getPoint(1 - t, fork2.position); fork2.rotation.set(0, Math.PI - .08 - .42 * t, 0); }); hisFork = false; fork2.visible = false; him.arms.R.arm.hand.pose(HOLD.rest); armTo('R', REST.R, .5); eye.bob = 0; },
    openWide() { him.face('open'); gsap.to(him.morph, { open: .62, brow: .3, duration: .3 }); pose({ lean: .24, nod: -.04 }, .6); },
    feedReal(t) { this.feed(t, 0, 1); },
    async hisBite() { bites[0].visible = false; gsap.killTweensOf(him.morph); him.morph.open = 0; dab.visible = true; crumbs(fork.position.clone(), 7, .4); him.face('smile', .1); chew = 2.0; mv(fork.position, { x: 1.35, y: 2.2, z: 1.7 }, .9); pose({ lean: .1, tilt: .08 }, .6); await wait(calm ? 500 : 2000); chew = 0; him.face('joy'); await look({ ...home(), ...HIMF }, .8); },

    /* ---- the crime ---- */
    async paw() {
      him.face('smile'); pose({ look: 0, tilt: 0 }); fork.position.set(1.1, 1.2, 3.1); fork.rotation.set(0, .3, 0); this.dish.updateMatrixWorld(true);
      cat.root.position.set(5.1, -3.8, PLATE.z - .12); cat.root.rotation.y = -Math.PI / 2; cat.pose('sit'); cat.mood('wide'); cat.st.reach = 0; cat.st.yaw = .5; await look(wide() ? { x: .6, y: 4.2, z: 6.4, tx: 1.9, ty: 1.2, tz: .5, fx: 3.6, fy: 1.2, fz: 1.6, ap: .8 } : { x: 1.0, y: 4.3, z: 6.8, tx: 2.75, ty: 1.15, tz: .6, fx: 3.6, fy: 1.2, fz: 1.6, ap: .8 }, 1);
      await mv(cat.root.position, { y: -2.55 }, .7, 'power2.out'); await wait(350); cat.mood('evil'); await mv(cat.root.position, { y: -1.72 }, .5); cat.st.target = V(-.1, 2.0, 2.16); await mv(cat.st, { reach: 1, yaw: .15 }, .6); await mv(cat.st, { reach: .92 }, .14); await mv(cat.st, { reach: 1 }, .14); gsap.to(cat.st, { yaw: .75, duration: .3 });
    },
    async stealPlate() { const d_ = this.dish; gsap.to(set.spots[1], { w: 0, duration: .3 }); gsap.to(cat.st, { reach: .25, yaw: 0, duration: .55 }); await to(d_.position, { x: '+=1.75', duration: .5, ease: 'power2.in' }); gsap.to(d_.rotation, { z: -.9, duration: .35 }); gsap.to([d_.position, cat.root.position], { y: '-=4', duration: .45, ease: 'power2.in' }); crumbs(V(3.4, .2, 1.6), 6, .8); await wait(460); d_.visible = false; look({ ...home(), ...HIMF }, .8); him.face('flat'); gaze(.35, -.15); await pose({ look: .55, nod: .1 }, .35); },
    async stealFork() {
      await pose({ look: .1, nod: .16 }, .3); gaze(.1, -.2); await look(wide() ? { x: .1, tx: .7, ty: 1.4, tz: 0, fx: 1, fy: 1.2, fz: 3, ap: .7 } : { x: .3, tx: .75, ty: 1.25, tz: .4, fx: 1, fy: 1.2, fz: 3, ap: .7 }, .7); cat.root.position.set(4.6, -3.6, 2.7); cat.root.rotation.y = -Math.PI / 2; cat.st.reach = 1; cat.st.target = V(0, 2.35, 2.2); cat.st.yaw = .4; await mv(cat.root.position, { x: 3.75, y: -1.05 }, .28, 'power3.out'); ghost.position.copy(fork.position); ghost.rotation.copy(fork.rotation); tool = ghost; hers.hold('fork', 'rest');
      gsap.to(fork.position, { x: 4.6, y: -1.8, duration: .42, ease: 'power2.in' }); gsap.to(fork.rotation, { z: 1.2, y: 1.6, duration: .4 }); await mv(cat.root.position, { x: 5.2, y: -4 }, .42, 'power2.in'); fork.visible = false; him.face('wow'); gsap.to(ghost.position, { y: .9, z: 3.5, duration: .6 }); await look({ ...home(), ...HIMF }, .6); gsap.to(ghost.position, { x: 2.2, y: .6, z: 5.6, duration: .8, onComplete: () => { hers.show(false); tool = null; } });
    },
    async stealCake() {
      const whole = new T.Group(); S.add(whole); whole.attach(stand); whole.attach(K.root); const c = cat.root; cat.pose('stand'); cat.st.reach = 0; cat.st.yaw = 0; cat.st.run = 1; cat.mood('wide'); c.position.set(-6.5, 0, -.55); c.rotation.y = Math.PI / 2; pose({ look: -.5, nod: .05 }, .3); gaze(-.3, -.1); look({ fz: -.5, fy: 2, ap: 1 }, .4);
      await to(c.position, { x: -2.6, duration: .75, ease: 'none' }); gsap.to(set.spots[0], { w: 0, duration: .3 }); gsap.to(whole.rotation, { z: -.12, duration: .16, yoyo: true, repeat: 1 }); gsap.to(whole.position, { y: 2.78, z: -.55, duration: .42, ease: 'back.out(1.6)' }); await to(c.position, { x: -.15, duration: .42, ease: 'power1.out' }); cat.st.run = 0; crumbs(V(0, 1.4, .8), 8, 1); await mv(cat.st, { yaw: -1.25, pitch: .05 }, .4); cat.mood('evil'); pose({ look: 0, nod: .05 }, .3); gaze(0, -.05); await wait(1000);
      cat.mood('wide'); mv(cat.st, { yaw: 0, pitch: 0 }, .2); await wait(180); cat.st.run = 1.15; gsap.to(whole.rotation, { z: .07, duration: .09, yoyo: true, repeat: 11 }); gsap.to(whole.position, { y: '+=.12', duration: .1, yoyo: true, repeat: 9 });
      cherry.visible = true; const cp = world(whole).add(V(.5, 1.5, .8)); cherry.position.copy(cp); gsap.to(cherry.position, { y: .10, duration: .75, ease: 'bounce.out', delay: .15 }); gsap.to(cherry.position, { x: .15, z: 1.35, duration: 1.7, delay: .15, ease: 'power2.out' }); gsap.to(cherry.rotation, { x: 9.4, z: -1.1, duration: 1.7, delay: .15, ease: 'power2.out' }); set.spots[0].set(.15, 1.35, .13, 0); gsap.to(set.spots[0], { w: .7, delay: .9, duration: .4 });
      pose({ look: .6 }, .7); gaze(.35, -.05, .6); await to([c.position, whole.position], { x: '+=8', duration: 1.0, ease: 'power2.in' }); whole.visible = c.visible = false; cat.st.run = 0; await wait(450);
    },
    async stare() { him.face('flat'); gaze(0, -.32); pose({ look: 0, nod: .22 }, .8); await look(wide() ? { x: 0, y: 4.1, z: 5.6, tx: 0, ty: .9, tz: -.4, fx: .15, fy: .1, fz: 1.35, ap: .9 } : { x: 0, y: 4.3, z: 5.6, tx: .05, ty: .55, tz: .3, fx: .15, fy: .1, fz: 1.35, ap: .9 }, 1.4); await wait(1100); gaze(0, 0, .4); pose({ nod: 0 }, .7); await look({ ...home(), ...HIMF, zoom: .86, ty: 2.8 }, 1.3); },
    async after() { dab.visible = true; const c = cat.root; cat.pose('sleep'); cat.st.tail = .5; c.visible = true; c.position.set(-.45, 0, wide() ? -1.2 : -1.0); c.rotation.y = .5; cherry.position.set(.75, .1, 1.75); set.spots[0].set(-.2, -.4, 1.75, .8); set.spots[1].set(.75, 1.75, .13, .7); him.face('smile'); gaze(0, -.12); pose({ nod: .08, lean: .12, tilt: .04, look: 0 }, .2); await look({ ...home(), ...(wide() ? { ty: 1.75, z: home().z + 1.6 } : { y: 5.1, ty: 1.5 }), fx: 0, fy: 1, fz: .6, ap: 1.1 }, .1); setTimeout(() => !dead && look({ ...HIMF }, 1.6), 5200); },
    async upToStars() { gaze(0, .2, 1); him.face('smile'); pose({ nod: -.3 }, 1.8); swayK = .4; await look({ ty: 15, tz: -8, ap: .1, fz: -40, fy: 14 }, 3.6); },
    debug: { eye, him, cat, K, set, hers, fork, fork2, lens, quality, S, cam, R, get level() { return level; }, still() { cancelAnimationFrame(raf); } },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); gsap.killTweensOf([eye, him.pose, him.gaze, him.morph, cat.st, cat.root.position]); S.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => { for (const k in m) m[k]?.isTexture && m[k].dispose(); m.dispose(); }); }); lens.dispose(); R.dispose(); R.forceContextLoss(); R.domElement.remove(); },
  };
}
