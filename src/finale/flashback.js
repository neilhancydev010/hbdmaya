// Last year's cake robbery, played back in its original look.
import gsap from 'gsap';
import { h, to, wait, say, calm } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { makeOldCat as makeCat } from '../oldcat/cat.js';
export function drawOldCake(c, x, y) { // simplified from last year's drawCake()
  const rr = (a, b, w, k, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(a, b, w, k, r); c.fill(); }, drip = (w, top, ds, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, top, w / 2 + 3, 11, 0, 0, 7); c.fill(); ds.forEach(([o, k]) => { c.beginPath(); c.roundRect(x - w / 2 + o * w - 5, top, 10, k + 6, 5); c.fill(); }); };
  rr(x - 81, y + 36, 162, 74, 9, '#fbe6cf'); drip(162, y + 36, [[.08, 17], [.2, 11], [.33, 19], [.46, 9], [.59, 15], [.72, 13], [.84, 18], [.93, 10]], '#f0e8ff');
  for (let i = 0; i < 8; i++) for (const j of [0, 1]) { c.fillStyle = (i + j) % 2 ? '#c8b0f8' : '#f8b0d0'; c.beginPath(); c.arc(x - 67 + i * 19, y + 66 + j * 26, 3.5, 0, 7); c.fill(); }
  rr(x - 51, y - 20, 102, 56, 8, '#ffe0ec'); drip(102, y - 20, [[.1, 13], [.26, 9], [.44, 16], [.62, 8], [.8, 14], [.92, 11]], '#fff0fb'); rr(x - 5, y - 52, 10, 30, 3, '#f3d977');
}
export async function flashback() {
  const f = h('div', 'flash'), cap = h('p', 'flash-cap', 'last year…'), box = h('div', 'flash-frame'), cv = h('canvas'), cat = makeCat('excited'); cv.width = 720; cv.height = 460;
  box.append(cv, cat); f.append(cap, box); document.body.append(f); const c = cv.getContext('2d'); c.scale(2, 2);
  const stars = Array.from({ length: 60 }, () => [Math.random() * 360, Math.random() * 230, Math.random() * 1.2 + .3]); const st = { cake: 1, three: 0 };
  const draw = () => { c.fillStyle = '#05020f'; c.fillRect(0, 0, 360, 230); c.fillStyle = '#fff'; stars.forEach(([x, y, r]) => { c.globalAlpha = .3 + r / 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); c.globalAlpha = st.cake; if (st.cake) drawOldCake(c, 180, 72); c.globalAlpha = st.three; if (st.three) [90, 180, 270].forEach(x => { c.fillStyle = '#ffe8f0'; c.beginPath(); c.roundRect(x - 24, 88, 48, 36, 4); c.fill(); c.fillStyle = '#ffcce0'; c.beginPath(); c.roundRect(x - 24, 88, 48, 9, 4); c.fill(); }); c.globalAlpha = 1; }; draw();
  sfx.scratch(); gsap.set(cat, { left: '-24%' }); await to(f, { opacity: 1, duration: .35 });
  await wait(900); await to(cat, { left: '37%', duration: .5, ease: 'back.out(1.4)' }); await say('the cat, last year', 'Muehehehehe 😈');
  sfx.zip(); gsap.to(st, { cake: 0, duration: .4, onUpdate: draw }); await to(cat, { left: '110%', duration: .5, ease: 'power2.in' });
  gsap.to(st, { three: 1, duration: .4, onUpdate: draw }); cat.mood('smug'); await to(cat, { left: '72%', duration: .5 }); await say('the cat, last year', 'Okay, I left three 😈');
  await to(f, { opacity: 0, duration: calm ? 0 : .4 }); f.remove();
}
