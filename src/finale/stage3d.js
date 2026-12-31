import * as T from 'three';
import gsap from 'gsap';
import { to, wait, rand, calm, clamp } from '../lib/ui.js';
import * as K from './models.js';

export function createStage(host) {
  const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio || 1, 2); R.setPixelRatio(ratio); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; host.append(R.domElement); R.domElement.setAttribute('aria-label', 'A candlelit table with a birthday cake'); R.domElement.setAttribute('role', 'img');
  const S = new T.Scene(); S.background = new T.Color('#1c1c4a'); S.fog = new T.Fog('#2c2858', 11, 30);
  const cam = new T.PerspectiveCamera(50, 1, .1, 80), eye = { x: 0, y: 3.75, z: 5.5, tx: 0, ty: 1.25, tz: -1.1, bob: 0 };

  /* light */
  S.add(new T.HemisphereLight('#a99cf0', '#6a4260', 1.25));
  const key = new T.DirectionalLight('#ffe0bd', 2.1); key.position.set(-3.5, 7, 4.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 18 }); key.shadow.bias = -.0008; key.shadow.normalBias = .03; S.add(key);
  const glow = new T.PointLight('#ffb566', 14, 9, 1.7); glow.position.set(0, 2, .1); S.add(glow);
  const back = new T.PointLight('#9a7cff', 22, 14, 1.6); back.position.set(2.5, 4, -6); S.add(back);

  /* place: a rooftop table under paper hills */
  const table = K.mesh(new T.CylinderGeometry(3.5, 3.4, .22, 72), '#8d4f55', [0, -.21, 0]); S.add(table);
  const cloth = K.mesh(new T.CylinderGeometry(2.55, 2.55, .015, 64), '#e9b8a6', [0, -.092, 0]); S.add(cloth);
  const ridge = (z, y, col, seed, amp) => { const s = new T.Shape(); s.moveTo(-22, -9); for (let i = 0; i <= 60; i++) { const x = -22 + i * 44 / 60; s.lineTo(x, y + Math.sin(x * .42 + seed) * amp + Math.sin(x * .93 + seed * 2) * amp * .45); } s.lineTo(22, -9); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: col, fog: false })); m.position.z = z; S.add(m); };
  ridge(-20, 1.6, '#433a83', 1, 1.2); ridge(-16, .3, '#352f70', 3.4, .9); ridge(-12, -1.2, '#28265c', 5.1, .7);
  const moon = new T.Mesh(new T.CircleGeometry(1.25, 40), new T.MeshBasicMaterial({ color: '#ffeecb', fog: false })); moon.position.set(-5.2, 7.6, -22); S.add(moon);
  const sg = new T.BufferGeometry(), sp = []; for (let i = 0; i < 500; i++) { const a = rand(-1.5, 1.5), e = rand(.05, 1.5); sp.push(Math.sin(a) * Math.cos(e) * 40, Math.sin(e) * 40, -Math.cos(a) * Math.cos(e) * 40); } sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  S.add(new T.Points(sg, new T.PointsMaterial({ color: '#fff3d6', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })));
  const bulbs = []; // fairy lights
  for (const [y, z, sag, ph] of [[5.4, -4.6, 1, 0], [6.3, -6.4, 1.3, 1]]) { const p = []; for (let i = 0; i <= 18; i++) { const u = i / 18, x = (u - .5) * 13, v = new T.Vector3(x, y - Math.sin(((u * 2) % 1) * Math.PI) * sag, z); p.push(v); if (i % 1 === 0) { const b = new T.Mesh(K.ball(.085, 10), new T.MeshBasicMaterial({ color: ['#ffd98f', '#ffb48a', '#fff0c9'][(i + ph) % 3] })); b.position.copy(v); b.position.y -= .1; b.ph = i; S.add(b); bulbs.push(b); } } S.add(new T.Line(new T.BufferGeometry().setFromPoints(new T.CatmullRomCurve3(p).getPoints(90)), new T.LineBasicMaterial({ color: '#17153c' }))); }
  for (const x of [-6.5, 6.5]) S.add(K.mesh(new T.CylinderGeometry(.07, .09, 12, 8), '#241f4d', [x, 0, -4.7]));

  /* cast */
  const k = .84, HZ = -3.75; // cake size, and where he sits
  const cake = K.makeCake(); cake.scale.setScalar(k); cake.position.set(0, 0, -.45); S.add(cake);
  const him = K.makeHim(); him.position.set(0, .22, HZ); S.add(him);
  const cat = K.makeCat3D(); cat.position.set(1.85, -.1, -1.5); cat.rotation.y = -.45; S.add(cat);
  const plate = K.makePlate(); plate.position.set(1.08, -.05, 1.62); S.add(plate);
  const knife = K.makeKnife(); knife.visible = false; S.add(knife);
  const cherry = K.cherry(1.1); cherry.visible = false; S.add(cherry);
  const herSkin = K.mat('#dca27e'), herSleeve = K.mat('#2f4f78');
  const fork = K.makeFork(), hand = K.makeArm(herSkin, herSleeve); hand.position.z = 1.25; fork.add(hand); fork.visible = hand.tube.visible = false; S.add(fork, hand.tube);
  const fork2 = K.makeFork(), hand2 = K.makeArm(him.skin, him.coat); hand2.position.z = 1.2; fork2.add(hand2); fork2.rotation.y = Math.PI; fork2.visible = hand2.tube.visible = false; S.add(fork2, hand2.tube);
  const guide = new T.Mesh(new T.BoxGeometry(K.CAKE_R, .012, .05), new T.MeshBasicMaterial({ color: '#fffbe8', transparent: true, opacity: 0 })); S.add(guide);

  /* crumbs and smoke */
  const bits = []; const cubes = new T.BoxGeometry(.06, .06, .06), puff = K.ball(.05, 12);
  const burst = (pos, n, cols, sp = 1) => { for (let i = 0; i < n; i++) { const m = K.mesh(cubes, cols[i % cols.length], pos.toArray(), rand(.5, 1.3)); m.v = new T.Vector3(rand(-1, 1) * sp, rand(.6, 2.2) * sp, rand(-1, 1) * sp); m.life = 1.6; m.g = 6; S.add(m); bits.push(m); } };
  const smoke = pos => { for (let i = 0; i < 5; i++) { const m = new T.Mesh(puff, new T.MeshBasicMaterial({ color: '#cfc6ee', transparent: true, opacity: .16 })); m.position.copy(pos); m.position.y += i * .1; m.v = new T.Vector3(rand(-.12, .12), rand(.5, .9), 0); m.life = 1.7; m.g = 0; S.add(m); bits.push(m); } };

  function size() { const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; R.setSize(w, h); cam.aspect = w / h; cam.fov = clamp(2 * Math.atan(Math.tan(.36) / cam.aspect) * 180 / Math.PI, 46, 67); cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(size); ro.observe(host); size();

  const himIdle = { on: true, nod: 0, lean: 0, look: 0, tilt: 0 }; let blinkAt = 2, chew = 0, raf, last = performance.now(), slow = 0, frames = 0, flameK = 1, tailK = 1;
  const v1 = new T.Vector3(), herFrom = new T.Vector3(1.5, .6, 7), hisFrom = new T.Vector3();
  (function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000), gap = now - last, t = now / 1000; last = now; if (document.hidden) return;
    // drop quality on phones that struggle
    if (++frames > 20 && frames < 400 && gap < 400) { slow = slow * .95 + gap * .05; if (slow > 36 && ratio > 1) { ratio = Math.max(1, ratio - .5); R.setPixelRatio(ratio); slow = 0; frames = 0; } else if (slow > 46 && key.castShadow) { key.castShadow = false; frames = 0; slow = 0; } }
    him.position.y = .22 + Math.sin(t * 1.5) * .018; him.rotation.x = himIdle.lean; him.position.z = HZ + Math.sin(himIdle.lean) * 1.5; him.head.rotation.set(himIdle.nod - himIdle.lean * .55, himIdle.look, himIdle.tilt + Math.sin(t * .8) * .02);
    if (t > blinkAt) { gsap.to(him.eyes.map(e => e.scale), { y: .1, duration: .07, yoyo: true, repeat: 1 }); blinkAt = t + rand(2, 4.5); }
    if (chew > 0) { chew -= dt; him.mouths.flat.scale.set(1, 1 + Math.sin(t * 16) * .35, 1); him.mouths.flat.position.y = .3 + Math.sin(t * 16) * .025; }
    cat.tail.rotation.z = Math.sin(t * 2.1) * .28 * tailK; if (cat.asleep) { const b = 1 + Math.sin(t * 1.7) * .025; cat.body.scale.set(1.75 * b, 1.35 * b, 1.6 * b); }
    cake.candles.forEach((c, i) => { const f = flameK * (1 + Math.sin(t * 11 + i * 2) * .1 + Math.sin(t * 17 + i) * .06); c.flame.scale.set(.8 * flameK, 1.7 * f, .8 * flameK); c.flame.position.x = Math.sin(t * 6 + i) * .012 + (1 - flameK) * .05; c.flame.visible = flameK > .03; });
    glow.intensity = 14 * flameK * (1 + Math.sin(t * 9) * .06) + 3; bulbs.forEach(b => b.scale.setScalar(1 + Math.sin(t * 1.4 + b.ph) * .16));
    if (guide.on) guide.material.opacity = .5 + Math.sin(t * 5) * .4;
    for (let i = bits.length; i--;) { const m = bits[i]; m.life -= dt; m.v.y -= m.g * dt; m.position.addScaledVector(m.v, dt); if (m.g) { if (m.position.y < -.06 && Math.hypot(m.position.x, m.position.z) < 3.4) { m.position.y = -.06; m.v.set(0, 0, 0); } } else { m.scale.multiplyScalar(1 + dt * .8); m.material.opacity = Math.max(0, m.life * .1); } if (m.life <= 0) { S.remove(m); if (!m.g) m.material.dispose(); bits.splice(i, 1); } }
    const sway = calm ? 0 : 1; cam.position.set(eye.x + Math.sin(t * .5) * .035 * sway, eye.y + Math.sin(t * .9) * .025 * sway + eye.bob, eye.z); cam.lookAt(eye.tx, eye.ty + eye.bob * 1.4, eye.tz);
    S.updateMatrixWorld(); hand.reach(herFrom); him.localToWorld(hisFrom.set(-.86, .62, .1)); hand2.reach(hisFrom);
    R.render(S, cam);
  })(last);

  /* paths */
  const curve = (...p) => new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)));
  const toHim = curve([1.15, .55, 2.1], [.8, 1.25, 1], [.28, 1.9, -1.2], [0, 1.9, -2.32]);
  const toHer = curve([-1, .8, -1.9], [-.9, 1.7, .2], [-.35, 2.6, 2.3], [0, 2.86, 3.8]);
  const put = (f, c, t, sx = 0) => { c.getPoint(t, v1); f.position.copy(v1); f.position.x += sx; };
  const him_ = (v, d = .45) => to(himIdle, { ...v, duration: d, ease: 'power2.out' });
  const look = (v, d = 1) => to(eye, { ...v, duration: calm ? .01 : d, ease: 'power2.inOut' });
  const home = { x: 0, y: 3.75, z: 5.5, tx: 0, ty: 1.25, tz: -1.1 };
  async function chewHim(ms = 1500) { him.face('flat', true); chew = ms / 1000; await wait(ms); him.mouths.flat.scale.set(1, 1, 1); }

  return {
    async intro() { Object.assign(eye, { y: 6.5, z: 8, ty: 3.4 }); await look(home, 2.6); },
    blow(t) { flameK = 1 - t * .96; }, blown() { flameK = 0; cake.candles.forEach(c => smoke(c.flame.getWorldPosition(new T.Vector3()))); him.face('open', true); setTimeout(() => him.face('smile'), 1500); },
    async knifeOut() { await look(cam.aspect > 1 ? { y: 3.7, z: 5, ty: 1.05, tz: -.8 } : { y: 3.5, z: 4.3, ty: .55, tz: -.1 }, 1.1); },
    async cutReady(i) {
      const a = [K.A0, K.A1][i] * Math.PI / 180; knife.visible = true; const p = { x: cake.position.x + Math.cos(a) * .06, z: cake.position.z - Math.sin(a) * .06 };
      gsap.to(knife.rotation, { y: a, duration: .5 }); guide.rotation.y = a; guide.position.set(cake.position.x + Math.cos(a) * K.CAKE_R * k / 2, .975 * k, cake.position.z - Math.sin(a) * K.CAKE_R * k / 2); guide.scale.x = k; guide.on = true;
      if (!i) knife.position.set(p.x + 1, 2.6, p.z + 1.5); await to(knife.position, { ...p, y: 1.2, duration: .6, ease: 'power2.out' });
    },
    cut(i, t) { knife.position.y = 1.2 - t * 1.18; if (t > .3 && Math.random() < .25) burst(knife.position.clone().add(new T.Vector3(0, .6, .7)), 1, ['#f0c48a', '#dcc4fb'], .5); },
    async cutDone(i) { guide.on = false; const a = [K.A0, K.A1][i] * Math.PI / 180; guide.material.opacity = 1; guide.material.color.set('#7a4a8a'); guide.scale.z = .35; if (i) guide.material.opacity = 0; await to(knife.position, { y: 1.6, duration: .35 }); guide.material.color.set('#fffbe8'); guide.scale.z = 1; },
    async serve() {
      gsap.to(knife.position, { x: 4, y: 2, z: 4, duration: .6, onComplete: () => knife.visible = false });
      S.attach(cake.slice); const s = cake.slice; await to(s.position, { z: s.position.z + .85, duration: .7, ease: 'power2.inOut' });
      gsap.to(s.rotation, { y: -.5, duration: .9 }); await to(s.position, { y: 1, duration: .35 });
      // the slice's own centre sits ~0.95 from its tip, so aim the tip behind the plate
      await to(s.position, { x: plate.position.x + .34, z: plate.position.z - .68, duration: .6 }); await to(s.position, { y: -.01, duration: .3, ease: 'bounce.out' }); burst(s.position.clone().add(new T.Vector3(-.3, .3, .8)), 6, ['#f0c48a'], .5); await look(home, 1);
    },
    async forkUp() { fork.visible = true; fork.bite.visible = true; fork.rotation.set(0, .22, 0); put(fork, toHim, 0); await to(fork.position, { y: fork.position.y + .25, duration: .4 }); gsap.to(cake.slice.scale, { x: k * .84, z: k * .84, duration: .3 }); him.face('open', false); },
    feed(t, dx) { put(fork, toHim, t * .82); fork.rotation.x = .12 * t; fork.rotation.y = .22 * (1 - t); himIdle.look = clamp((1 - t) * .22, 0, .3); },
    async refuse() { him.face('flat'); gsap.to(fork.position, { z: '+=.35', duration: .4 }); await him_({ lean: -.16, tilt: .05 }, .35); for (const v of [.42, -.42, .34, 0]) await him_({ look: v }, .19); him.face('smile'); gsap.to(him.brows.map(b => b.position), { y: .95, duration: .2 }); },
    async lower() { gsap.to(him.brows.map(b => b.position), { y: .88, duration: .3 }); await Promise.all([to(fork.position, { x: 1.7, y: .3, z: 3.3, duration: .7 }), him_({ lean: 0, tilt: 0 }, .6)]); fork.visible = false; },
    async offer() { him.arms[0].visible = false; fork2.visible = true; fork2.bite.visible = true; put(fork2, toHer, 0); fork2.rotation.set(0, Math.PI, 0); him_({ lean: .24, look: 0, tilt: .06 }, 1.4); him.face('open', true); const o = { t: 0 }; await to(o, { t: 1, duration: calm ? .6 : 1.9, ease: 'power1.inOut', onUpdate: () => { put(fork2, toHer, o.t); fork2.rotation.x = -.2 * o.t; } }); },
    async herBite() { gsap.to(eye, { bob: -.16, duration: .14, yoyo: true, repeat: 5 }); fork2.bite.visible = false; burst(fork2.position.clone(), 12, ['#f0c48a', '#dcc4fb', '#d9476a'], .55); him.face('smile', true); await wait(900); const o = { t: 1 }; him_({ lean: 0, tilt: 0 }, 1.1); await to(o, { t: 0, duration: 1, onUpdate: () => put(fork2, toHer, o.t) }); fork2.visible = false; him.arms[0].visible = true; eye.bob = 0; },
    openWide() { him.face('open', true); him_({ lean: .16 }, .5); },
    feedReal(t) { put(fork, toHim, t); fork.rotation.x = .1 * t; fork.rotation.y = .22 * (1 - t); },
    async hisBite() { fork.bite.visible = false; him.dab.visible = true; burst(fork.position.clone(), 10, ['#f0c48a', '#dcc4fb'], .5); gsap.to(fork.position, { x: 1.2, y: .8, z: 2.6, duration: .8 }); await chewHim(1700); him.face('smile', true); him_({ lean: 0 }, .5); },

    /* ---- the crime ---- */
    async paw() { look(cam.aspect > 1 ? { x: .4, tx: .9, ty: 1.1, tz: -.4 } : { x: .8, tx: 1.5, ty: .8, tz: .2 }, .9); him.face('smile'); him_({ look: 0 }); cat.rotation.y = 0; const p = plate.position; await to(cat.position, { x: 2.75, z: p.z - .1, y: -1.75, duration: .6 }); cat.rotation.y = -Math.PI / 2; await to(cat.position, { x: 2.75, y: -.98, duration: .9 }); const w = cat.paws[1]; gsap.to(cat.paws.map(x => x.position), { y: 1.02, duration: .3 }); await to(w.position, { z: 1, duration: .8, ease: 'power1.inOut' }); await to(w.position, { z: 1.12, duration: .16, yoyo: true, repeat: 1 }); },
    async stealPlate() { const s = cake.slice; gsap.to(cat.paws[1].position, { z: .3, duration: .55 }); gsap.to([plate.position, s.position, cat.position], { x: '+=2.2', duration: .6, ease: 'power2.in' }); await wait(620); gsap.to([plate.position, s.position, cat.position], { y: '-=3', duration: .4 }); await wait(420); plate.visible = s.visible = false; him.face('flat'); await him_({ look: .75, nod: .15 }, .3); },
    async stealFork() { await him_({ look: 0, nod: .2 }, .3); look(home, .8); await to(fork.position, { x: 1.3, y: 0, z: 2.6, duration: .25 }); hand.visible = false; await to(fork.position, { x: 7, y: 1, duration: .28, ease: 'power2.in' }); fork.visible = false; him.face('open'); },
    async stealCake() {
      cat.position.set(-4.2, -.1, -.15); cat.paws.forEach((p, i) => p.position.set(i ? .2 : -.2, .11, .32)); cat.rotation.y = Math.PI / 2; gsap.to(cat.position, { y: .12, duration: .1, yoyo: true, repeat: 5 }); him_({ look: -.6 }, .3); await to(cat.position, { x: -1.9, duration: .6, ease: 'none' }); cat.position.y = -.1;
      gsap.to(cake.position, { y: 1.5, duration: .4, ease: 'back.out(2)' }); await to(cat.position, { x: 0, duration: .35 }); cat.rotation.y = 0; await wait(850); // eye contact
      cat.rotation.y = Math.PI / 2; him_({ look: .8 }, .7); gsap.to(cat.position, { y: .15, duration: .09, yoyo: true, repeat: 9 }); gsap.to(cake.rotation, { z: .1, duration: .1, yoyo: true, repeat: 7 });
      cherry.visible = true; cherry.position.set(.3, 1.6, .3); gsap.to(cherry.position, { y: .05, duration: .7, ease: 'bounce.out', delay: .25 }); gsap.to(cherry.position, { x: 0, z: .9, duration: 1.2, delay: .25 }); gsap.to(cherry.rotation, { z: 9.42, duration: 1.2, delay: .25 });
      await to([cat.position, cake.position], { x: 7.5, duration: .9, ease: 'power2.in' }); cake.visible = cat.visible = false; await wait(500);
    },
    async stare() { him.face('flat'); look(cam.aspect > 1 ? { y: 3.3, z: 5, ty: 1.3, tz: -1 } : { y: 3.4, z: 4.8, ty: .5, tz: 0 }, 1.2); await him_({ look: 0, nod: .38 }, .6); await wait(900); await him_({ nod: 0 }, .5); },
    async after() { cat.visible = true; cat.position.set(.95, -.1, .35); cat.rotation.y = -.5; cat.sleep(true); cat.asleep = true; tailK = .25; cat.belly.scale.set(1.6, 1.4, 1.35); cat.belly.position.set(0, .45, .36); cat.head.position.set(0, .92, .55); him.face('smile', true); await look(home, .1); },
    async upToStars() { him_({ nod: -.35 }, 1.6); him.face('smile'); await look({ ty: 9, tz: -7 }, 3.4); },
    debug: { eye, him, cat, cake, fork, fork2 },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); gsap.killTweensOf([eye, himIdle, cat.position, cake.position]); S.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); R.dispose(); R.forceContextLoss(); R.domElement.remove(); },
  };
}
