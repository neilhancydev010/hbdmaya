// The shelf: every chapter and game is a matchbox she can open again.
import gsap from 'gsap';
import { h, button, stage, calm, label } from '../lib/ui.js';
import { story } from '../lib/story.js';
import { renderPage, printScene } from '../book/book.js';
import { sfx } from '../lib/audio.js';
import { makeCat } from '../art/cat.js';
const GAMES = [['stitch', 'stitch', 'Star stitch'], ['post', 'post', 'Night post'], ['pairs', 'pairs', 'Match the evidence'], ['lamp', 'lamp', 'Lights out'], ['orbit', 'orbit', 'Find the orbit'], ['stack', 'stack', 'Build the cake'], ['catch', 'catch', 'Catch the cat']];
export function home({ replay }) {
  const s = h('section', 'home'), top = h('header', 'home-top'), cat = makeCat('asleep', 'loaf'); top.append(printScene('roof'), cat, h('h1', '', 'Our sky'), h('p', '', 'Everything’s still here.')); s.append(top); const fit = () => top.style.setProperty('--s', Math.max(top.clientWidth / 1200, top.clientHeight / 700)); new ResizeObserver(fit).observe(top);
  const shelf = (name, items, cls = '') => { const w = h('div', 'shelf ' + cls); w.append(h('h2', '', name)); const r = h('div', 'row-of'); for (const [k, pic, n] of items) { const b = label(pic, n, 'button'); b.dataset.k = k; b.onclick = () => { sfx.strike(); typeof k === 'object' ? openCard(k, b) : replay(k); }; const c = h('div', 'cell'); c.append(b); r.append(c); } w.append(r); s.append(w); return r; };
  shelf('The big ones', [['finale', 'cake', 'Cut the cake again'], ['letter', 'letter', 'Read the letter']], 'big'); shelf('The story', story.chapters.map((c, i) => ['ch' + i, c.pic, c.title])); shelf('The games', GAMES);
  if (story.extras?.length) shelf('New ones', story.extras.map(p => [p, p.pic || 'moon', p.title]));
  stage().append(s); cat.onclick = () => { sfx.meow(); cat.mood('flat'); setTimeout(() => cat.mood('asleep'), 1400); }; if (!calm) gsap.from(s.querySelectorAll('.big .label'), { y: 50, opacity: 0, stagger: .08, duration: .6, ease: 'expo.out' });
}
function openCard(p, from) { const d = h('dialog', 'card'), x = button('Close', 'btn'), pg = renderPage(p); pg.slip.append(x); d.append(pg); document.body.append(d); d.showModal(); x.onclick = () => d.close(); d.onclose = () => { d.remove(); from.focus(); }; }
