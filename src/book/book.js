import gsap from 'gsap';
import { h, button, stage, to, calm, once } from '../lib/ui.js';
import { story, photo, isTodo, fill } from '../lib/story.js';
import { sfx } from '../lib/audio.js';
import { popup } from './scenes.js';

export function text(t, cls = '') { // unfinished text is shown as a pencilled note, so drafts are obvious
  const p = h('p', cls); if (isTodo(t)) { p.classList.add('todo'); p.textContent = t.replace(/^TODO:?\s*/, ''); } else p.textContent = fill(t); return p;
}
export function polaroid(name, caption, tilt = -2) {
  const f = h('figure', 'polaroid'); f.style.setProperty('--tilt', tilt + 'deg'); const box = h('div', 'shot'); f.append(box); if (caption) f.append(h('figcaption', isTodo(caption) ? 'todo' : '', caption.replace(/^TODO:?\s*/, '')));
  if (isTodo(name)) box.append(h('span', 'todo', name.replace(/^TODO:?\s*/, ''))); else photo(name).then(u => { if (!u) return; const i = new Image(); i.src = u; i.alt = fill(caption || 'A photo of us'); box.append(i); });
  return f;
}
/** Something to tap, pull or open that reveals the punchline. */
function secret(p) {
  const kind = p.reveal || 'flip', w = h('div', 'secret ' + kind), b = button('', 'secret-btn'); b.setAttribute('aria-expanded', 'false');
  b.append(h('span', '', p.tap || { flip: 'Turn it over', pull: 'Pull the tab', open: 'Open it' }[kind])); const inside = h('div', 'inside'); inside.append(text(p.hidden)); w.append(b, inside); inside.inert = true;
  b.onclick = () => { const o = w.classList.toggle('open'); b.setAttribute('aria-expanded', o); inside.inert = !o; o ? sfx.star(4) : sfx.page(); }; return w;
}
export function renderPage(p, ch) {
  const a = h('article', 'sheet ' + (ch.time || 'night') + ' k-' + p.kind); a.tabIndex = -1; const art = h('div', 'art'), body = h('div', 'words');
  if (p.kind === 'title') { art.append(popup(ch.scene)); body.append(h('h2', '', ch.title)); }
  else if (p.title) body.append(h('h3', '', p.title));
  if (p.photo) { art.append(polaroid(p.photo, p.caption, p.tilt)); if (p.photo2) art.append(polaroid(p.photo2, p.caption2, 4)); }
  else if (p.kind !== 'title') { a.classList.add('no-art'); }
  for (const t of [].concat(p.text || [])) body.append(text(t)); if (p.hidden) body.append(secret(p)); if (p.sign) body.append(h('p', 'sign', p.sign));
  if (art.children.length) a.append(art); a.append(body); return a;
}
/** Shows a chapter's pages; resolves when she turns past the last one. */
export async function readChapter(ch, { start = 0, onPage, last = 'Turn the page' } = {}) {
  const wrap = h('section', 'book'), leaf = h('div', 'leaf'), bar = h('nav', 'bar'), back = button('Back', 'btn quiet'), next = button('Turn the page', 'btn'), dots = h('div', 'dots'); wrap.setAttribute('aria-label', fill(ch.title));
  ch.pages.forEach(() => dots.append(h('i'))); bar.append(back, dots, next); wrap.append(leaf, bar); stage().append(wrap);
  let i = Math.min(start, ch.pages.length - 1), busy = false, cur;
  const paint = () => { back.disabled = i === 0; next.textContent = i === ch.pages.length - 1 ? last : 'Turn the page'; [...dots.children].forEach((d, k) => d.className = k === i ? 'on' : ''); onPage?.(i); };
  cur = renderPage(ch.pages[i], ch); leaf.append(cur); paint(); gsap.from(wrap, { y: 40, opacity: 0, duration: calm ? 0 : .6 });
  async function go(d) {
    if (busy) return; busy = true; sfx.page(); i += d; const n = renderPage(ch.pages[i], ch); paint();
    if (calm) cur.replaceWith(n); else if (d > 0) { leaf.prepend(n); gsap.set(cur, { zIndex: 2 }); await to(cur, { rotateY: -110, opacity: .2, duration: .65, ease: 'power2.in' }); cur.remove(); } else { gsap.set(n, { zIndex: 2, rotateY: -110, opacity: .2 }); leaf.append(n); await to(n, { rotateY: 0, opacity: 1, duration: .65, ease: 'power2.out' }); cur.remove(); }
    cur = n; cur.scrollTop = 0; cur.focus({ preventScroll: true }); busy = false;
  }
  const key = e => { if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft' && !back.disabled) back.click(); }; addEventListener('keydown', key); let x0 = null;
  leaf.onpointerdown = e => x0 = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null; leaf.onpointerup = leaf.onpointercancel = e => { if (!x0) return; const dx = e.clientX - x0[0], dy = e.clientY - x0[1]; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) dx < 0 ? next.click() : !back.disabled && back.click(); };
  return new Promise(done => { back.onclick = () => i > 0 && go(-1); next.onclick = () => { if (busy) return; if (i < ch.pages.length - 1) return go(1); removeEventListener('keydown', key); sfx.page(); done(); }; });
}
