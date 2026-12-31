// Orbit: hold to pull the stars together, let go to give them room. Stay in the glowing ring.
import { h, stage, hint, wait, clamp, button, calm } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { nudgeDawn, setDawn } from '../lib/sky.js';
export async function orbit() {
  const g = h('section', 'game orbit'); g.append(h('h2', '', 'Find the orbit'), h('p', '', 'Too close and they crash. Too far and they drift.')); const cv = h('canvas'), c = cv.getContext('2d'), pad = button('', 'orbit-pad'); pad.setAttribute('aria-label', 'Hold to pull the stars closer, release to let them drift'); pad.append(cv); g.append(pad); stage().append(g);
  const un = hint('Hold to pull closer, let go to drift', 'press'); let on = false, r = 1.6, v = 0, a = 0, score = 0, t0 = performance.now(), last = t0, trail = [], nextBell = .14, bell = 0;
  pad.onpointerdown = () => on = true; pad.onpointerup = pad.onpointercancel = pad.onpointerleave = () => on = false; pad.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') on = true; }; pad.onkeyup = () => on = false; pad.oncontextmenu = e => e.preventDefault();
  const star = (x, y, s, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? s * .5 : s; c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } c.fill(); };
  await new Promise(done => (function loop(now) {
    if (!cv.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const w = pad.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== (w * d | 0)) cv.width = cv.height = w * d | 0; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, w);
    const m = w / 2, unit = w * .27, half = .17 + Math.min(.2, (now - t0) / 1000 * .004), won = score >= 1;
    if (!won) { v += (on ? -1.5 : 1.05) * dt; v *= .985; r += v * dt; if (r > 1.68) { r = 1.68; v = 0; } if (r < .24) { r = .24; v = .75; sfx.pop(); } const ok = Math.abs(r - 1) < half; score = clamp(score + (ok ? dt / 6 : -dt / 40)); nudgeDawn(score * .85); if (score > nextBell) { sfx.star(bell++); nextBell += .14; } if (score >= 1) { un(); sfx.win(); setDawn(1, 1); setTimeout(done, calm ? 600 : 2300); } } else r += (1 - r) * .06;
    a += dt * (1.1 + .9 / r); const good = Math.abs(r - 1) < half;
    c.lineWidth = half * 2 * unit; c.strokeStyle = good ? 'rgba(255,226,176,.3)' : 'rgba(217,193,255,.15)'; c.beginPath(); c.arc(m, m, unit, 0, 7); c.stroke();
    c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#ffd88c'; c.beginPath(); c.arc(m, m, w * .475, -Math.PI / 2, -Math.PI / 2 + score * Math.PI * 2); c.stroke();
    trail.push([Math.cos(a) * r * unit, Math.sin(a) * r * unit]); if (trail.length > 38) trail.shift(); trail.forEach(([x, y], i) => { c.globalAlpha = i / 70; c.fillStyle = '#ffd88c'; c.beginPath(); c.arc(m + x, m + y, 4, 0, 7); c.fill(); c.fillStyle = '#d9c1ff'; c.beginPath(); c.arc(m - x, m - y, 4, 0, 7); c.fill(); }); c.globalAlpha = 1;
    const [x, y] = trail.at(-1); star(m + x, m + y, 17, '#ffd88c'); star(m - x, m - y, 17, '#e2d0ff'); requestAnimationFrame(loop);
  })(last)); await wait(100);
}
