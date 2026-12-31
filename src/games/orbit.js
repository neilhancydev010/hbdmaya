// Find the orbit: hold to pull the stars together, let go to give them room.
import { h, stage, hint, clamp, button, calm } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { nudgeDawn, setDawn } from '../lib/sky.js';
import { star } from '../art/parts.js';
export async function orbit() {
  setDawn(0, 0); const g = h('section', 'game orbit'), top = h('header', 'game-top'), msg = h('p', 'count', 'Too close, they crash. Too far, they drift.'), cv = h('canvas'), c = cv.getContext('2d'), pad = button('', 'orbit-pad'); msg.setAttribute('role', 'status'); pad.setAttribute('aria-label', 'Hold to pull the stars closer, release to let them drift'); top.append(h('h2', '', 'Find the orbit'), msg);
  const mk = (w, m, f) => { const e = h('div', 'orb'); e.set = q => { if (e.q !== q) { e.q = q; e.innerHTML = `<svg viewBox="-52 -52 104 104">${star(w, 0, 0, 1, q, f)}</svg>`; } }; e.set(m); return e; }, A = mk('a', 'smile'), B = mk('b', 'smile', true); pad.append(cv, A, B); g.append(top, pad); stage().append(g);
  const un = hint('Hold to pull closer, let go to drift', 'press'); let on = false, r = 1.6, v = 0, a = 0, score = 0, t0 = performance.now(), last = t0, trail = [], bell = 0;
  pad.onpointerdown = () => on = true; pad.onpointerup = pad.onpointercancel = pad.onpointerleave = () => on = false; pad.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on = true; } }; pad.onkeyup = () => on = false; pad.oncontextmenu = e => e.preventDefault(); pad.focus({ preventScroll: true });
  await new Promise(done => (function loop(now) {
    if (!cv.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const w = pad.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== (w * d | 0)) cv.width = cv.height = w * d | 0; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, w);
    const m = w / 2, unit = w * .26, half = .18 + Math.min(.2, (now - t0) / 1000 * .004), won = score >= 1; let good = Math.abs(r - 1) < half;
    if (!won) { v += (on ? -1.5 : 1.05) * dt; v *= .985; r += v * dt; if (r > 1.6) { r = 1.6; v = 0; } if (r < .3) { r = .3; v = .75; sfx.pop(); } good = Math.abs(r - 1) < half; score = clamp(score + (good ? dt / 6 : -dt / 40)); nudgeDawn(score * .9); if (score > (bell + 1) * .14) sfx.star(bell++); const q = good ? 'joy' : r < 1 ? 'wow' : 'worry'; A.set(q); B.set(q); if (score >= 1) { un(); sfx.win(); setDawn(1, 1); msg.textContent = 'There it is.'; setTimeout(done, calm ? 600 : 2300); } } else { r += (1 - r) * .06; good = true; }
    a += dt * (1.1 + .9 / r); c.lineWidth = half * 2 * unit; c.strokeStyle = good ? '#ffd34d66' : '#fdebcf24'; c.beginPath(); c.arc(m, m, unit, 0, 7); c.stroke();
    c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = '#fdebcf2e'; c.beginPath(); c.arc(m, m, w * .478, 0, 7); c.stroke(); c.strokeStyle = '#ff5c8d'; if (score > .01) { c.beginPath(); c.arc(m, m, w * .478, -Math.PI / 2, -Math.PI / 2 + score * Math.PI * 2); c.stroke(); }
    const x = Math.cos(a) * r * unit, y = Math.sin(a) * r * unit; trail.push([x, y]); if (trail.length > 34) trail.shift(); trail.forEach(([p, q], i) => { if (i % 3) return; c.globalAlpha = i / 46; c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(m + p, m + q, 2 + i / 7, 0, 7); c.fill(); c.fillStyle = '#ff5c8d'; c.beginPath(); c.arc(m - p, m - q, 2 + i / 7, 0, 7); c.fill(); }); c.globalAlpha = 1;
    A.style.transform = `translate(${m + x}px, ${m + y}px) translate(-50%, -50%)`; B.style.transform = `translate(${m - x}px, ${m - y}px) translate(-50%, -50%)`; requestAnimationFrame(loop);
  })(last));
}
