import gsap from 'gsap';
import { fill } from './story.js';
import { sfx } from './audio.js';
import { makeCat } from '../art/cat.js';
import { art } from '../art/scenes.js';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const to = (t, v) => new Promise(r => gsap.to(t, { ...v, onComplete: r }));
export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export function h(tag, cls = '', text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = fill(text); return e; }
export function button(text, cls = 'btn') { const b = h('button', cls, text); b.type = 'button'; return b; }
export const stage = () => $('#stage');
export async function clearStage() { const s = stage(); if (s.children.length) await to(s, { opacity: 0, duration: calm ? 0 : .45 }); s.replaceChildren(); s.className = ''; gsap.set(s, { opacity: 1 }); }
export const once = (el, ev) => new Promise(r => el.addEventListener(ev, r, { once: true }));

/** One line of dialogue. First tap finishes the typing, second tap moves on. */
export function say(who, text, { onStart, mood = 'talking' } = {}) {
  text = fill(text); const isCat = who === '{cat}'; who = fill(who);
  return new Promise(done => {
    const catcher = button('', 'talk-catch'); catcher.setAttribute('aria-label', 'Continue');
    const box = h('div', 'talk' + (who ? '' : ' bare'));
    if (isCat) { const f = makeCat(mood, 'peek'); f.classList.add('talk-face'); box.classList.add('with-face'); box.append(f); }
    if (who) box.append(h('b', '', who));
    const p = h('p'), next = h('span', 'talk-next');
    const ghost = h('span', 'ghost', text), live = h('span', 'live');
    ghost.setAttribute('aria-hidden', 'true'); p.append(ghost, live); box.append(p, next);
    catcher.append(box); document.body.append(catcher); catcher.focus({ preventScroll: true });
    gsap.from(box, { y: 24, opacity: 0, duration: .3 });
    onStart?.();
    const chars = [...text]; let i = calm ? chars.length : 0, over = false;
    const finish = () => { clearInterval(iv); live.textContent = text; over = true; box.classList.add('ready'); };
    const iv = setInterval(() => { if (i >= chars.length) return finish(); live.textContent += chars[i++]; if (i % 3 === 1) sfx.tick(); }, 30);
    catcher.onclick = () => { if (!over) return finish(); catcher.onclick = null; gsap.to(catcher, { opacity: 0, duration: .15, onComplete: () => catcher.remove() }); done(); };
  });
}
export async function lines(list) { for (const [who, text, o] of list) await say(who, text, o); }

/** Paper label with a picture, as on a matchbox. */
export function label(pic, name, tag = 'div') { const e = h(tag, 'label'); if (tag === 'button') e.type = 'button'; const f = h('span', 'label-art'); f.innerHTML = art(pic); e.append(f); if (name) e.append(h('span', 'label-name', name)); return e; }
/** Runs a game, offering a way past it if she's been at it a while. */
export async function playGame(fn, after = 25000) { let t; const b = button('Skip this game', 'btn plain skip'); const out = new Promise(r => { b.onclick = r; t = setTimeout(() => document.body.append(b), after); }); try { await Promise.race([fn(), out.then(() => { document.querySelectorAll('.hint,.pad,.talk-catch').forEach(e => e.remove()); })]); } finally { clearTimeout(t); b.remove(); } }

/** A visible instruction that grows more obvious if nothing happens. Returns a remover. */
export function hint(text, icon = '') {
  document.querySelectorAll('.hint').forEach(e => e.remove());
  const e = h('div', 'hint ' + icon); e.setAttribute('role', 'status'); e.append(h('i'), h('span', '', text)); document.body.append(e);
  gsap.from(e, { opacity: 0, y: 10, duration: .4 });
  const t = setTimeout(() => e.classList.add('loud'), 5000);
  return () => { clearTimeout(t); e.remove(); };
}
export function choose(options, cls = 'choices') {
  return new Promise(r => { const box = h('div', cls); options.forEach((o, i) => { const b = button(o, 'btn'); b.onclick = () => { sfx.pop(); box.remove(); r(i); }; box.append(b); }); document.body.append(box); gsap.from(box.children, { y: 20, opacity: 0, stagger: .1, duration: .4 }); box.children[0].focus({ preventScroll: true }); });
}
/** Drag in one direction to move 0 -> 1. Progress is kept between drags; arrows and space work too. */
export function drag({ dir = 1, dist = .32, hintText, onMove }) {
  return new Promise(done => {
    const pad = h('div', 'pad'); pad.tabIndex = 0; pad.setAttribute('role', 'slider'); pad.setAttribute('aria-label', hintText); pad.setAttribute('aria-valuenow', 0);
    document.body.append(pad); pad.focus({ preventScroll: true });
    const un = hint(hintText, dir > 0 ? 'down' : 'up'); let y = null, x = 0, t = 0;
    const set = (v, dx = 0) => { t = clamp(Math.max(t, v)); pad.setAttribute('aria-valuenow', Math.round(t * 100)); onMove(t, dx); if (t >= 1) { pad.remove(); un(); done(); } };
    pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); y = e.clientY; x = e.clientX; };
    pad.onpointermove = e => { if (y == null) return; const d = (e.clientY - y) * dir; y = e.clientY; set(t + Math.max(0, d) / (innerHeight * dist), (e.clientX - x) / innerWidth); };
    pad.onpointerup = pad.onpointercancel = () => { y = null; };
    pad.onkeydown = e => { if ([' ', 'Enter', 'ArrowUp', 'ArrowDown'].includes(e.key)) { e.preventDefault(); set(t + .12); } };
  });
}
/** Press and hold for `ms`. Letting go loses a little progress, never all of it. */
export function hold({ ms = 1700, hintText, onMove }) {
  return new Promise(done => {
    const pad = button('', 'pad'); pad.setAttribute('aria-label', hintText); document.body.append(pad); pad.focus({ preventScroll: true });
    const un = hint(hintText, 'press'); let on = false, t = 0, last = performance.now(), raf;
    pad.onpointerdown = () => { on = true; t = clamp(t + .09); }; pad.onpointerup = pad.onpointercancel = pad.onpointerleave = () => on = false;
    pad.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { on = true; if (!e.repeat) t = clamp(t + .09); } }; pad.onkeyup = () => on = false; pad.oncontextmenu = e => e.preventDefault();
    (function loop(now) { const dt = Math.min(60, now - last); last = now; t = clamp(t + (on ? dt / ms : -dt / ms / 12)); onMove(t, on); if (t >= 1) { pad.remove(); un(); return done(); } raf = requestAnimationFrame(loop); })(last);
  });
}
