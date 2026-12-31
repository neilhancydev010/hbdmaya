// Star Stitch: join the stars in order; the constellation develops into a photo.
import gsap from 'gsap';
import { h, stage, hint, wait, to, calm, button, once } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { polaroid } from '../book/book.js';
import { makeCat } from '../cat/cat.js';
const P = [[50, 78], [27, 68], [19, 46], [22, 17], [38, 31], [62, 31], [78, 17], [81, 46], [73, 68]]; // a cat's face, obviously
export async function stitch({ photo, caption }) {
  const g = h('section', 'game stitch'); g.innerHTML = `<h2>Star stitch</h2><div class="board"><svg viewBox="0 0 100 92"><path class="done"/><path class="live"/></svg></div>`; stage().append(g);
  const board = g.querySelector('.board'), done = g.querySelector('.done'), live = g.querySelector('.live'); let n = 0, held = false;
  const st = P.map(([x, y], i) => { const b = button('', 'dot'); b.style.left = x + '%'; b.style.top = y / .92 + '%'; b.setAttribute('aria-label', 'Star ' + (i + 1)); board.append(b); return b; });
  const un = hint('Join the stars. Start at the glowing one', 'press');
  const paint = () => { st.forEach((b, i) => { b.classList.toggle('lit', i < n); b.classList.toggle('next', i === n % P.length); }); done.setAttribute('d', n ? 'M' + P.slice(0, n).concat(n > P.length ? [P[0]] : []).map(p => p.join(' ')).join('L') : ''); live.setAttribute('d', ''); }; paint();
  await new Promise(win => {
    const pos = e => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 92]; };
    const hit = () => { sfx.star(n); if (!n) st[0].blur(); n++; paint(); if (n > P.length) { board.onpointermove = board.onpointerdown = null; win(); } };
    const near = e => { const [x, y] = pos(e), [a, b] = P[n % P.length]; if (Math.hypot(x - a, y - b) < 8.5) hit(); else if (n) live.setAttribute('d', `M${P[n - 1].join(' ')}L${x} ${y}`); };
    board.onpointerdown = e => { held = true; board.setPointerCapture(e.pointerId); near(e); }; board.onpointermove = e => held && n <= P.length && near(e); board.onpointerup = board.onpointercancel = () => { held = false; live.setAttribute('d', ''); };
    st.forEach((b, i) => b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && i === n % P.length) { e.preventDefault(); hit(); st[n % P.length]?.focus(); } });
  });
  un(); sfx.win(); board.classList.add('won'); const face = makeCat('excited'); face.classList.add('stitched'); board.append(face); await to(face, { opacity: 1, duration: .5 }); await wait(calm ? 300 : 1100);
  const pic = polaroid(photo, caption, -3); g.replaceChildren(h('h2', '', 'It was us all along'), pic); gsap.from(pic, { scale: .7, opacity: 0, rotate: -14, duration: .7, ease: 'back.out(1.4)' }); if (!calm) gsap.fromTo(pic.querySelector('.shot'), { filter: 'brightness(2.4) saturate(0)' }, { filter: 'brightness(1) saturate(1)', duration: 2.2 });
  const b = button('Keep it in the book'); g.append(b); await once(b, 'click'); sfx.page();
}
