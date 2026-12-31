// Lights out: move the lamp through the dark, find four things, then the two who matter.
import gsap from 'gsap';
import { h, stage, wait, hint, button, calm } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { P, star, letter, cherry, kite, catAt } from '../art/parts.js';
import { printScene } from '../book/book.js';
const svg = (b, s = 60) => `<svg viewBox="${-s} ${-s} ${s * 2} ${s * 2}" aria-hidden="true">${b}</svg>`;
const THINGS = [['a letter', svg(letter(0, 0, 2.2, -8)), 20, 66], ['a cherry', svg(cherry(-4, 14, 3)), 84, 41], ['a kite', svg(kite(0, -4, 1.35, 18)), 24, 25], ['the culprit', svg(catAt('peek', 'flat', 0, 8, .62)), 77, 60]];
export async function lamp() {
  const g = h('section', 'game lamp'), room = printScene('terrace'), dark = h('div', 'dark'), top = h('header', 'game-top'), msg = h('p', 'count', 'Someone turned off the sky.'); msg.setAttribute('role', 'status'); top.append(h('h2', '', 'Lights out'), msg); const spot = h('div', 'things'); g.append(room, spot, dark, top); stage().append(g);
  let un = hint('Move the light. Tap what you find', 'press'); const aim = (x, y) => { g.style.setProperty('--lx', x + 'px'); g.style.setProperty('--ly', y + 'px'); }; aim(innerWidth / 2, innerHeight * .46);
  g.onpointermove = g.onpointerdown = e => aim(e.clientX, e.clientY - (e.pointerType === 'touch' ? 26 : 0));
  const put = ([name, pic, x, y], cls = '') => { const b = button('', 'thing ' + cls); b.innerHTML = pic; b.setAttribute('aria-label', name); b.style.left = x + '%'; b.style.top = y + '%'; b.onfocus = () => { if (b.matches(':focus-visible')) { const r = b.getBoundingClientRect(); aim(r.x + r.width / 2, r.y + r.height / 2); } }; spot.append(b); return b; };
  const NAMES = ['A letter. Undelivered. Oops.', 'Cherry. That’s mine.', 'A kite? At night? Okay.', 'You found me. I was not on the switch.'];
  await new Promise(done => { let n = 0; THINGS.forEach((t, i) => { const b = put(t); b.onclick = () => { if (b.classList.contains('ok')) return; b.classList.add('ok'); sfx.star(n++); msg.textContent = NAMES[i]; if (!calm) gsap.fromTo(b, { scale: 1.3 }, { scale: 1, duration: .5, ease: 'expo.out' }); if (n === 4) done(); }; }); });
  await wait(900); un(); msg.textContent = 'Wait. Someone else is out here.'; un = hint('Find the two of them', 'press');
  const both = put(['the two stars', `<svg viewBox="-96 -52 192 104" aria-hidden="true">${star('a', -40, 0, .95, 'worry')}${star('b', 40, 0, .95, 'worry', true)}</svg>`, 50, 45], 'two'); await new Promise(r => both.onclick = r);
  un(); sfx.click(); both.innerHTML = `<svg viewBox="-96 -52 192 104" aria-hidden="true">${star('a', -34, 0, .95, 'joy')}${star('b', 34, 0, .95, 'joy', true)}</svg>`; g.classList.add('lit'); msg.textContent = 'There you are.'; sfx.win(); await wait(calm ? 900 : 2300);
}
