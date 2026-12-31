import gsap from 'gsap';
import { h, button, stage, clearStage, say, lines, wait, to, once, calm, hint, label } from './lib/ui.js';
import { unlock, loadHead, story, fill } from './lib/story.js';
import { sfx, wake } from './lib/audio.js';
import { makeOldCat } from './oldcat/cat.js';
import { makeCat } from './art/cat.js';
import { P, scallop } from './art/parts.js';
import { printScene } from './book/book.js';

const WRONG = [['Nope. Suspicious. Try again.', 'smug'], ['Are you even the birthday girl?', 'flat'], ['Wrong. I’m telling the moon about this.', 'smug'], ['Hmm. Warmer. (I have no idea. I’m a cat.)', 'curious'], ['Take your time. I nap between guesses.', 'asleep']];
export async function lock() {
  const s = h('section', 'lock'), box = h('div', 'matchbox'), sleeve = h('div', 'sleeve paper'), art = h('div', 'sleeve-art'), cat = makeCat('smug', 'peek'), tray = h('div', 'tray-box'), f = h('form'), i = h('input'), b = h('button', 'btn', 'Open'), msg = h('p', 'lock-msg', 'Halt. Secret phrase, please.'), l = h('label', 'sr', 'Secret phrase'); msg.setAttribute('role', 'status');
  art.innerHTML = `<svg viewBox="0 0 300 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h300v250H0z" fill="${P.sea}"/>${scallop(150, 138, 116, 26, P.gold)}<circle cx="150" cy="138" r="98" fill="${P.sun}"/></svg>`; art.append(cat); for (let k = 0; k < 9; k++) tray.append(h('i'));
  sleeve.append(h('strong', '', 'Same sky'), art, h('span', 'small', 'Extra long wishes. Keep away from cats.')); box.append(tray, sleeve);
  i.id = 'phrase'; l.htmlFor = 'phrase'; Object.assign(i, { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, placeholder: 'the secret phrase', enterKeyHint: 'go' }); f.append(l, i, b); s.append(printScene('lock'), box, msg, f); stage().append(s);
  loadHead().then(x => { if (x.hint) f.after(h('p', 'lock-hint', 'Hint: ' + x.hint)); }).catch(() => msg.textContent = 'The box won’t load. Check your internet and refresh.');
  let n = 0;
  await new Promise(ok => f.onsubmit = async e => { e.preventDefault(); wake(); if (!i.value.trim() || b.disabled) return; b.disabled = true; msg.textContent = 'Checking…'; let yes = false; try { yes = await unlock(i.value); } catch { msg.textContent = 'Something broke. Check your internet and try again.'; b.disabled = false; return; } b.disabled = false;
    if (yes) { try { sessionStorage.setItem('sky-phrase', i.value); } catch {} i.blur(); cat.mood('joy'); msg.textContent = 'Oh. OH. It’s you.'; sfx.strike(); s.classList.add('open'); await wait(1500); return ok(); }
    sfx.nope(); const [t, m] = WRONG[n++ % WRONG.length]; cat.mood(m); msg.textContent = t; if (!calm) gsap.fromTo(box, { x: -9 }, { x: 0, duration: .5, ease: 'elastic.out(1.4,.25)' }); i.select(); });
}

export async function again() { // last year's opening, interrupted
  const s = h('section', 'old'), cv = h('canvas'), t = h('div', 'old-lines'); s.append(cv, t); stage().append(s); document.body.classList.add('no-sky');
  const c = cv.getContext('2d'), w = cv.width = innerWidth, hh = cv.height = innerHeight, cols = ['#fff', '#ffe8f0', '#e0d0ff', '#c8f2ff', '#ffe0a0'], st = Array.from({ length: 200 }, () => ({ x: Math.random() * w, y: Math.random() * hh, r: Math.random() * 1.5 + .15, a: Math.random(), d: (Math.random() * .009 + .002) * (Math.random() > .5 ? 1 : -1), c: cols[Math.random() * 5 | 0] })); let live = true;
  (function loop() { if (!live || !cv.isConnected) return; c.clearRect(0, 0, w, hh); st.forEach(p => { p.a += p.d; if (p.a > 1 || p.a < .06) p.d *= -1; c.globalAlpha = Math.max(.05, Math.min(1, p.a)); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }); requestAnimationFrame(loop); })();
  const old = makeOldCat('happy'), cat = makeCat('flat', 'sit'); old.classList.add('past'); cat.classList.add('now'); s.append(old, cat); let skip = false; s.onclick = () => skip = true; const nap = async ms => { for (let k = 0; k < ms && !skip; k += 40) await wait(40); }; await nap(600);
  for (const l of story.opening) { const p = h('p'); t.append(p); for (const ch of [...fill(l)]) { p.textContent += ch; if (!skip) await wait(46); } await nap(750); }
  s.onclick = null; sfx.scratch(); t.classList.add('frozen'); await to(cat, { x: 0, startAt: { x: innerWidth * .8 }, opacity: 1, duration: calm ? 0 : .5, ease: 'expo.out' }); const line = (tx, m) => { cat.mood(m); return say('{cat}', tx, { mood: m }); };
  await line('Stop. Stop stop stop. This is LAST year’s site.', 'flat'); await line('…why was I PURPLE.', 'curious'); if (!calm) sfx.zip(); await to(old, { x: -innerWidth, rotate: -40, duration: calm ? 0 : .5, ease: 'power2.in' });
  await line('It was a phase. We don’t discuss it.', 'smug'); await line('That one was from a friend. This one is from your boyfriend. Huge upgrade.', 'joy'); await line('Come. I’ll tell you the real story. I was there for all of it.', 'happy');
  sfx.strike(); document.body.classList.remove('no-sky'); gsap.to([t, cat], { opacity: 0, duration: .25 }); await to(cv, { yPercent: -100, duration: calm ? 0 : .6, ease: 'power3.in' }); live = false;
  const btn = label('stars', '', 'button'); btn.classList.add('huge', 'cover'); btn.append(h('span', 'label-name', 'Same sky, one orbit'), h('em', '', 'as told by {cat}, who was there')); btn.setAttribute('aria-label', 'Open the story'); s.replaceChildren(btn); if (!calm) gsap.from(btn, { yPercent: 60, rotate: 7, opacity: 0, duration: .7, ease: 'expo.out' }); const un = hint('Tap to open', 'press'); await once(btn, 'click'); un(); sfx.page(); await to(btn, { yPercent: -130, duration: calm ? 0 : .45, ease: 'power3.in' });
}
export async function interlude(scene, list) { const s = h('section', 'mid'), cat = makeCat(list[0][0], 'sit'); s.append(printScene(scene), cat); stage().append(s); if (!calm) gsap.from(cat, { yPercent: 60, duration: .5, ease: 'expo.out' }); for (const [m, t] of list) { cat.mood(m); await say('{cat}', t, { mood: m }); } sfx.zip(); if (!calm) { cat.pose('run'); cat.classList.add('off'); await to(cat, { x: innerWidth, duration: .5, ease: 'power2.in' }); } }
