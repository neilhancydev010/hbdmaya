import gsap from 'gsap';
import { h, button, stage, clearStage, say, lines, wait, to, once, calm, hint } from './lib/ui.js';
import { unlock, loadHead, story, fill } from './lib/story.js';
import { sfx, wake } from './lib/audio.js';
import { makeCat } from './cat/cat.js';

const WRONG = ['Nope. Suspicious. Try again.', 'Are you even the birthday girl?', 'Wrong. I’m telling the moon about this.', 'Hmm. Warmer. (I have no idea. I’m a cat.)', 'Take your time. I nap between guesses.'];
export async function lock() {
  const s = h('section', 'lock'), cat = makeCat('curious'), book = h('div', 'cover shut'), f = h('form'), i = h('input'), b = h('button', 'btn', 'Open'), msg = h('p', 'lock-msg', 'Halt. Secret phrase, please.'), l = h('label', 'sr', 'Secret phrase'); msg.setAttribute('role', 'status');
  i.id = 'phrase'; l.htmlFor = 'phrase'; Object.assign(i, { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, placeholder: 'the secret phrase', enterKeyHint: 'go' }); book.append(h('span', 'clasp')); f.append(l, i, b); const pile = h('div', 'pile'); pile.append(cat, book); s.append(pile, msg, f); stage().append(s);
  loadHead().then(x => { if (x.hint) f.after(h('p', 'lock-hint', 'Hint: ' + x.hint)); }).catch(() => msg.textContent = 'The book won’t load. Check your internet and refresh.');
  let n = 0;
  await new Promise(ok => f.onsubmit = async e => { e.preventDefault(); wake(); if (!i.value.trim() || b.disabled) return; b.disabled = true; msg.textContent = 'Checking…'; let yes = false; try { yes = await unlock(i.value); } catch { msg.textContent = 'Something broke. Check your internet and try again.'; b.disabled = false; return; } b.disabled = false;
    if (yes) { try { sessionStorage.setItem('sky-phrase', i.value); } catch {} i.blur(); cat.mood('excited'); msg.textContent = 'Oh. OH. It’s you.'; sfx.win(); book.classList.remove('shut'); await wait(1300); return ok(); }
    sfx.nope(); cat.mood(n % 2 ? 'smug' : 'sad'); msg.textContent = WRONG[n++ % WRONG.length]; if (!calm) gsap.fromTo(pile, { x: -9 }, { x: 0, duration: .5, ease: 'elastic.out(1.4,.25)' }); i.select(); });
}

export async function again() { // last year's opening, interrupted
  const s = h('section', 'old'), cv = h('canvas'), t = h('div', 'old-lines'); s.append(cv, t); stage().append(s); document.body.classList.add('no-sky');
  const c = cv.getContext('2d'), w = cv.width = innerWidth, hh = cv.height = innerHeight, cols = ['#fff', '#ffe8f0', '#e0d0ff', '#c8f2ff', '#ffe0a0'], st = Array.from({ length: 200 }, () => ({ x: Math.random() * w, y: Math.random() * hh, r: Math.random() * 1.5 + .15, a: Math.random(), d: (Math.random() * .009 + .002) * (Math.random() > .5 ? 1 : -1), c: cols[Math.random() * 5 | 0] })); let live = true;
  (function loop() { if (!live) return; c.clearRect(0, 0, w, hh); st.forEach(p => { p.a += p.d; if (p.a > 1 || p.a < .06) p.d *= -1; c.globalAlpha = Math.max(.05, Math.min(1, p.a)); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }); requestAnimationFrame(loop); })();
  const cat = makeCat('happy'); cat.classList.add('walk-on'); s.append(cat); let skip = false; s.onclick = () => skip = true; const nap = async ms => { for (let k = 0; k < ms && !skip; k += 40) await wait(40); }; await nap(600);
  for (const l of story.opening) { const p = h('p'); t.append(p); for (const ch of [...fill(l)]) { p.textContent += ch; if (!skip) await wait(46); } await nap(750); }
  s.onclick = null; gsap.to(cat, { right: '50%', xPercent: 50, duration: calm ? 0 : .6 }); sfx.scratch(); cat.mood('curious'); t.classList.add('frozen');
  await say('the cat', 'Wait wait wait. Stop.', {}); cat.mood('smug'); await say('the cat', 'I know this one. This is LAST year’s site.'); cat.mood('talking'); await say('the cat', 'That was the friend version.'); cat.mood('excited'); await say('the cat', 'We have a new one now 😌');
  sfx.page(); document.body.classList.remove('no-sky'); gsap.to([t, cat], { opacity: 0, duration: .3 }); await to(cv, { scaleX: .34, scaleY: .3, rotate: -5, borderRadius: 40, duration: calm ? 0 : .9, ease: 'power3.inOut' }); live = false;
  const btn = button('', 'cover'); btn.append(h('span', 'cover-stars'), h('strong', '', 'Same sky, one orbit'), h('em', '', 'a book for {her}')); btn.setAttribute('aria-label', 'Open the book'); s.replaceChildren(btn); gsap.from(btn, { scale: .7, rotate: -5, duration: .7, ease: 'back.out(1.6)' }); const un = hint('Tap to open the book', 'press'); await once(btn, 'click'); un(); sfx.page(); await to(btn, { rotateY: -80, scale: 1.25, opacity: 0, duration: calm ? 0 : .7, ease: 'power2.in' });
}
export async function interlude(list) { const s = h('section', 'mid'), cat = makeCat('smug'); s.append(cat); stage().append(s); gsap.from(cat, { y: 80, opacity: 0, duration: .5, ease: 'back.out(1.7)' }); for (const [m, t] of list) { cat.mood(m); await say('the cat', t); } }
