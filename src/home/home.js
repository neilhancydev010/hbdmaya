// Our sky: every memory is a star she can open again.
import gsap from 'gsap';
import { h, button, stage, calm } from '../lib/ui.js';
import { story, fill, isTodo } from '../lib/story.js';
import { renderPage } from '../book/book.js';
import { sfx } from '../lib/audio.js';
import { makeCat } from '../cat/cat.js';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.5l-6.3 3.6 1.5-7.1L1.8 9.2l7.2-.8z"/></svg>';
export function home({ replay }) {
  const s = h('section', 'home'), sky = h('div', 'memories'), top = h('header'); top.append(h('h1', '', 'Our sky'), h('p', '', 'Tap a star to go back there.'));
  const mem = []; story.chapters.forEach(ch => ch.pages.forEach(p => { if (p.kind !== 'title' && p.kind !== 'letter') mem.push([p, ch]); })); (story.extras || []).forEach(p => mem.push([p, { time: 'dawn' }]));
  // sunflower spiral: any number of memories spreads out evenly around the two of us
  mem.forEach(([p, ch], i) => { const r = Math.sqrt((i + 2.4) / (mem.length + 2)), a = i * 2.39996 + .6, b = button('', 'mem ' + (ch.time || 'night')), name = fill(isTodo(p.title) ? 'Waiting for its story' : p.title || p.caption || 'A memory'); b.style.left = 50 + Math.cos(a) * r * 41 + '%'; b.style.top = 48 + Math.sin(a) * r * 41 + '%'; b.style.setProperty('--d', -i * .7 + 's'); b.innerHTML = STAR; b.append(h('span', '', name)); b.onclick = () => { sfx.star(i); openCard(p, ch, b); }; sky.append(b); });
  const us = h('div', 'us'); us.setAttribute('aria-hidden', 'true'); us.innerHTML = STAR + STAR; sky.append(us);
  const nav = h('nav'); for (const [label, k] of [['Read the letter', 'letter'], ['The whole book', 'book'], ['Star stitch', 'stitch'], ['Find the orbit', 'orbit'], ['Catch the cat', 'catch'], ['Cake again', 'finale']]) { const b = button(label, 'btn' + (k === 'finale' ? '' : ' quiet')); b.onclick = () => replay(k); nav.append(b); }
  const cat = makeCat('asleep'); s.append(top, sky, nav, cat); stage().append(s); if (!calm) gsap.from(sky.querySelectorAll('.mem'), { scale: 0, opacity: 0, stagger: .06, duration: .6, ease: 'back.out(2)', clearProps: 'scale,opacity,transform' });
}
function openCard(p, ch, from) { const d = h('dialog', 'card'), x = button('Close', 'btn quiet'); d.append(renderPage(p, ch), x); document.body.append(d); d.showModal(); x.onclick = () => d.close(); d.onclick = e => e.target === d && d.close(); d.onclose = () => { d.remove(); from.focus(); }; }
