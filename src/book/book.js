// A chapter is a run of full-screen printed scenes with the words on a paper slip below.
import gsap from 'gsap';
import { h, button, stage, to, calm, once, label, wait } from '../lib/ui.js';
import { photo, isTodo, fill } from '../lib/story.js';
import { sfx } from '../lib/audio.js';
import { SCENES } from '../art/scenes.js';
import { setDawn } from '../lib/sky.js';

export function text(t, cls = '') { const p = h('p', cls); if (isTodo(t)) { p.classList.add('todo'); p.textContent = t.replace(/^TODO:?\s*/, ''); } else p.textContent = fill(t); return p; }
export function polaroid(name, caption, tilt = -2) {
  const f = h('figure', 'polaroid'); f.style.setProperty('--tilt', tilt + 'deg'); const box = h('div', 'shot'); f.append(box); if (caption) f.append(h('figcaption', '', caption));
  photo(name).then(u => { if (!u) return; const i = new Image(); i.src = u; i.alt = fill(caption || 'A photo of us'); box.append(i); }); return f;
}
export function printScene(name, cls = '') { const e = h('div', 'print ' + cls); e.innerHTML = (SCENES[name] || SCENES.terrace)().join(''); return e; }
/** Layers rise into place, nearest last. */
export const rise = e => { if (!calm) gsap.from(e.querySelectorAll('.ly:not(.sky)'), { yPercent: i => 9 + i * 7, duration: .75, stagger: .05, ease: 'expo.out' }); };
export function renderPage(p) {
  const a = h('article', 'page' + (p.kind === 'letter' ? ' is-letter' : '')); a.append(printScene(p.scene)); if (p.photo) { const pic = polaroid(p.photo, p.caption, p.tilt); pic.classList.add('pinned'); a.append(pic); }
  const slip = h('div', 'slip paper'), words = h('div', 'words'); slip.tabIndex = -1; if (p.title) words.append(h('h3', '', p.title)); for (const t of [].concat(p.text || [])) words.append(text(t));
  if (p.hidden) { const b = button(p.tap || 'And then?', 'ask'), out = text(p.hidden, 'reply'); b.onclick = () => { sfx.star(4); b.replaceWith(out); out.tabIndex = -1; out.focus({ preventScroll: true }); if (!calm) gsap.from(out, { y: 10, opacity: 0, duration: .35 }); }; words.append(b); }
  if (p.sign) words.append(h('p', 'sign', p.sign)); slip.append(words); a.append(slip); a.slip = slip;
  // when the slip grows, the picture moves up so nobody gets covered
  if (p.kind !== 'letter') new ResizeObserver(() => { const s = Math.max(innerWidth / 1200, innerHeight / 700); a.style.setProperty('--up', Math.max(0, slip.offsetHeight + 14 - 236 * s)); }).observe(slip); return a;
}
async function titleCard(ch, n) {
  const s = h('section', 'title-card t-' + ch.tint), l = label(ch.pic, ch.title), b = button('Open it', 'btn'); l.classList.add('huge'); s.append(l, h('p', 'sub', ch.sub), b); s.setAttribute('aria-label', `Chapter ${n}: ${fill(ch.title)}`); stage().append(s);
  if (!calm) gsap.from([l, s.children[1], b], { y: 60, opacity: 0, rotate: i => i ? 0 : -5, duration: .7, stagger: .09, ease: 'expo.out' }); b.focus({ preventScroll: true }); await once(b, 'click'); sfx.strike(); await to(l, { yPercent: -130, duration: calm ? 0 : .45, ease: 'power3.in' }); s.remove();
}
export async function readChapter(ch, { start = 0, onPage, last = 'Turn the page', number = 1, title = true } = {}) {
  let i = Math.min(start, ch.pages.length - 1); const time = p => setDawn((p.time || ch.time) === 'dawn' ? 1 : 0, .6); time(ch.pages[i]);
  if (title && i === 0) await titleCard(ch, number);
  const wrap = h('section', 'book'); wrap.setAttribute('aria-label', fill(ch.title)); stage().append(wrap);
  return new Promise(done => {
    let cur, busy = false;
    const show = async d => {
      busy = true; const p = ch.pages[i], n = renderPage(p), bar = h('nav', 'bar'), back = button('Back', 'btn plain'), next = button(i === ch.pages.length - 1 ? last : 'Next', 'btn'), dots = h('span', 'dots'); ch.pages.forEach((_, k) => dots.append(h('i', k === i ? 'on' : ''))); back.disabled = i === 0;
      back.onclick = () => go(-1); next.onclick = () => go(1); bar.append(back, dots, next); n.slip.append(bar); wrap.append(n); time(p); onPage?.(i);
      if (d) sfx.page(); if (calm || !cur) { cur?.remove(); rise(n); if (!calm) gsap.from(n.slip, { y: 70, opacity: 0, duration: .6, ease: 'expo.out', delay: .12 }); } else { rise(n); gsap.to(cur, { xPercent: d * -28, duration: .55, ease: 'expo.out' }); await to(n, { startAt: { xPercent: d * 100 }, xPercent: 0, duration: .55, ease: 'expo.out' }); cur.remove(); gsap.set(n, { clearProps: 'transform' }); }
      cur = n; n.slip.focus({ preventScroll: true }); busy = false;
    };
    const go = d => { if (busy) return; if (d > 0 && i === ch.pages.length - 1) { removeEventListener('keydown', key); sfx.page(); return done(); } if (i + d < 0) return; i += d; show(d); };
    const key = e => { if (e.target.closest?.('input')) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }; addEventListener('keydown', key); let x0 = null;
    wrap.onpointerdown = e => x0 = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null; wrap.onpointerup = wrap.onpointercancel = e => { if (!x0) return; const dx = e.clientX - x0[0], dy = e.clientY - x0[1]; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 1 : -1); };
    show(0);
  });
}
