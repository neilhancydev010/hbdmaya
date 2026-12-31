// Night post: run the rooftops, tap to jump, catch the letters. Falling only costs dignity.
import { h, stage, hint, button, clamp, calm } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { makeCat } from '../art/cat.js';
import { P } from '../art/parts.js';
import { printScene } from '../book/book.js';
const NEED = 10, COL = [P.pink, P.teal, P.gold, '#c2185b', '#0f6d7a', '#f08a1d'];
export async function post() {
  const g = h('section', 'game post'), back = printScene('postman', 'only-sky'), cv = h('canvas'), cat = makeCat('excited', 'run'), top = h('header', 'game-top'), count = h('p', 'count', `0 of ${NEED} letters`), pad = button('', 'whole'); count.setAttribute('role', 'status'); pad.setAttribute('aria-label', 'Jump'); top.append(h('h2', '', 'Night post'), count); g.append(back, cv, cat, pad, top); stage().append(g);
  const c = cv.getContext('2d'), d = Math.min(2, devicePixelRatio || 1); let W, H, S; const size = () => { W = g.clientWidth; H = g.clientHeight; S = clamp(H / 780, .72, 1.1); cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }; size(); addEventListener('resize', size);
  const un = hint('Tap to jump. Tap again in the air for one more', 'press'), cw = 112 * S, px = Math.min(W * .3, 260); cat.style.width = cw + 'px';
  let roofs = [{ x: 0, w: Math.max(W * .95, 520), y: H * .62, k: 0 }], mail = [], bits = [], cam = 0, y = roofs[0].y, vy = 0, jumps = 0, got = 0, last = performance.now(), over = false, dizzy = 0;
  const grow = () => { while (roofs.at(-1).x < cam + W * 2) { const p = roofs.at(-1), gap = (64 + Math.random() * 62) * S, w = (210 + Math.random() * 190) * S, ny = clamp(p.y + (Math.random() - .5) * 150 * S, H * .46, H * .74), x = p.x + p.w + gap; roofs.push({ x, w, y: ny, k: roofs.length }); mail.push({ x: x + w * .32, y: ny - 44 * S, c: COL[roofs.length % 3] }, { x: x - gap / 2, y: Math.min(ny, p.y) - 128 * S, c: COL[(roofs.length + 1) % 3] }); if (w > 300 * S) mail.push({ x: x + w * .72, y: ny - 44 * S, c: P.pink }); } roofs = roofs.filter(r => r.x + r.w > cam - 80); mail = mail.filter(m => m.x > cam - 60 && !m.got); };
  const jump = () => { if (over) return; if (jumps < 2) { vy = -720 * S * (jumps ? .82 : 1); jumps++; sfx.jump(); } }; pad.onpointerdown = e => { e.preventDefault(); jump(); }; pad.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') && !e.repeat) { e.preventDefault(); jump(); } }; pad.focus({ preventScroll: true });
  await new Promise(done => (function loop(now) {
    if (!cv.isConnected) { removeEventListener('resize', size); return; } const dt = Math.min(.034, (now - last) / 1000); last = now; cam += (over ? 0 : 205 + Math.min(45, got * 5)) * S * dt; grow(); const X = cam + px;
    const was = y; vy += 1900 * S * dt; y += vy * dt; const r = roofs.find(r => X > r.x - 16 * S && X < r.x + r.w + 16 * S);
    if (r && vy >= 0 && was <= r.y + 12 && y >= r.y) { if (vy > 380 * S) sfx.thud(); y = r.y; vy = 0; jumps = 0; }
    if (y > H + 40) { const n = roofs.find(r => r.x > X - 40) || roofs.at(-1); cam = n.x - px + 30; y = n.y - 210 * S; vy = 0; jumps = 1; dizzy = 1.1; sfx.meow(); cat.mood('sad'); } if (dizzy > 0 && (dizzy -= dt) <= 0) cat.mood('excited');
    for (const m of mail) if (!m.got && Math.hypot(m.x - X - 14 * S, m.y - (y - 42 * S)) < 58 * S) { m.got = true; got++; sfx.star(got - 1); for (let i = 0; i < 7; i++) bits.push({ x: m.x, y: m.y, vx: (Math.random() - .5) * 260, vy: -Math.random() * 220, t: .6, c: COL[i % 6] }); count.textContent = got < NEED ? `${got} of ${NEED} letters` : 'All delivered'; if (got >= NEED && !over) { over = true; un(); sfx.win(); cat.mood('joy'); cat.classList.add('still'); setTimeout(done, 1500); } }
    c.clearRect(0, 0, W, H);
    for (const r of roofs) { const x = r.x - cam, col = COL[r.k % 6]; c.fillStyle = col; c.fillRect(x, r.y, r.w, H); c.fillStyle = '#0003'; c.fillRect(x + r.w - 22 * S, r.y, 22 * S, H); c.fillRect(x, r.y + 14 * S, r.w, 5 * S); c.fillStyle = P.paper; c.fillRect(x - 6 * S, r.y, r.w + 12 * S, 14 * S); const n = Math.floor(r.w / (58 * S)), sp = r.w / n; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const wx = x + sp * (i + .5) - 11 * S, wy = r.y + (46 + j * 66) * S; c.fillStyle = (i * 7 + j * 5 + r.k * 3) % 4 ? '#0002' : P.sun; c.beginPath(); c.roundRect(wx, wy, 22 * S, 36 * S, [11 * S, 11 * S, 2, 2]); c.fill(); } }
    for (const m of mail) if (!m.got) { const x = m.x - cam, yy = m.y + Math.sin(now / 260 + m.x) * 5; c.save(); c.translate(x, yy); c.rotate(Math.sin(now / 420 + m.x) * .16); c.scale(S, S); c.fillStyle = P.paper; c.beginPath(); c.roundRect(-21, -14, 42, 28, 3); c.fill(); c.strokeStyle = '#d9a877'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-20, -12); c.lineTo(0, 4); c.lineTo(20, -12); c.stroke(); c.fillStyle = m.c; c.beginPath(); c.arc(0, 4, 5, 0, 7); c.fill(); c.restore(); }
    bits = bits.filter(b => (b.t -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.vy += 700 * dt; b.y += b.vy * dt; c.fillStyle = b.c; c.fillRect(b.x - cam - 3, b.y - 3, 7, 7); }
    const tilt = calm ? 0 : clamp(vy / 1500, -.28, .34) * 57; cat.style.transform = `translate(${px - cw * .62}px, ${y - cw * .725}px) rotate(${tilt}deg)`; cat.classList.toggle('air', jumps > 0); requestAnimationFrame(loop);
  })(last)); removeEventListener('resize', size);
}
