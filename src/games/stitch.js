// Star stitch: join the stars in order. The cat, naturally, has drawn himself.
import gsap from 'gsap';
import { h, stage, hint, wait, to, calm, button, once } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { polaroid } from '../book/book.js';
import { catAt } from '../art/cat.js';
export const DOTS = [[50, 82], [21, 71], [14, 53], [21, 10], [42, 25], [58, 25], [79, 10], [86, 53], [79, 71]], P = DOTS;
export async function stitch({ photo, caption } = {}) {
  const g = h('section', 'game stitch'); g.innerHTML = `<header class="game-top"><h2>Star stitch</h2><p class="count" role="status">Help finish tonight’s sky.</p></header><div class="board"><svg viewBox="0 0 100 92"><path class="under"/><path class="done"/><path class="live"/><g class="reveal">${catAt('peek', 'joy', 50, 51, .55)}</g></svg></div>`; stage().append(g);
  const board = g.querySelector('.board'), done = g.querySelector('.done'), under = g.querySelector('.under'), live = g.querySelector('.live'); let n = 0, held = false;
  const st = P.map(([x, y], i) => { const b = button('', 'dot'); b.style.left = x + '%'; b.style.top = y / .92 + '%'; b.setAttribute('aria-label', 'Star ' + (i + 1)); b.innerHTML = '<svg viewBox="-12 -12 24 24"><path d="M0-11Q1.500-1.500 11 0Q1.500 1.500 0 11Q-1.500 1.500-11 0Q-1.500-1.500 0-11z"/></svg>'; board.append(b); return b; });
  const un = hint('Join the stars. Start at the glowing one', 'press');
  const paint = () => { st.forEach((b, i) => { b.classList.toggle('lit', i < n); b.classList.toggle('next', i === n % P.length); }); done.setAttribute('d', n ? 'M' + P.slice(0, n).concat(n > P.length ? [P[0]] : []).map(p => p.join(' ')).join('L') : ''); under.setAttribute('d', done.getAttribute('d')); live.setAttribute('d', ''); }; paint();
  await new Promise(win => {
    const pos = e => { const r = board.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 92]; };
    const hit = () => { sfx.star(n); n++; paint(); if (n > P.length) { board.onpointermove = board.onpointerdown = null; win(); } };
    const near = e => { const [x, y] = pos(e), [a, b] = P[n % P.length]; if (Math.hypot(x - a, y - b) < 8.5) hit(); else if (n) live.setAttribute('d', `M${P[n - 1].join(' ')}L${x} ${y}`); };
    board.onpointerdown = e => { held = true; board.setPointerCapture(e.pointerId); near(e); }; board.onpointermove = e => held && n <= P.length && near(e); board.onpointerup = board.onpointercancel = () => { held = false; live.setAttribute('d', ''); };
    st.forEach((b, i) => b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && i === n % P.length) { e.preventDefault(); hit(); st[n % P.length]?.focus(); } });
  });
  un(); sfx.win(); board.classList.add('won'); g.querySelector('.count').textContent = 'It’s me. I drew myself. It’s my sky.'; await wait(calm ? 900 : 2300);
  if (photo) { const pic = polaroid(photo, caption, -3); g.replaceChildren(h('h2', '', 'And then there were two'), pic); gsap.from(pic, { scale: .8, opacity: 0, rotate: -14, duration: .7, ease: 'expo.out' }); const b = button('Keep it', 'btn'); g.append(b); await once(b, 'click'); }
}
