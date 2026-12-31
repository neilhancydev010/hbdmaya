// Build the cake: tap to drop each layer. A bad drop just makes a more interesting cake.
import gsap from 'gsap';
import { h, stage, wait, to, hint, button, calm, clamp } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { makeCat } from '../art/cat.js';
import { cherry } from '../art/parts.js';
import { printScene } from '../book/book.js';
/* the icing's edge: a strip of drips, long and short, that repeats without a seam */
const DRIP = (() => { let x = 0, d = 'M0 0H124V20'; const run = [[11, 34], [8, 26], [12, 46], [9, 30], [10, 38], [8, 24]]; let q = 124; for (const [w, y] of run) { const g = 124 / run.length - w; d += `H${q - g / 2 + .01}Q${q - g / 2} 17 ${q - g / 2 - 1.5} 20V${y - w / 2}a${w / 2} ${w / 2} 0 0 1-${w - 3} 0V20Q${q - g / 2 - w} 17 ${q - g / 2 - w - 1} 19`; q -= w + g; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 124 48' preserveAspectRatio='none'><path d='${d}H0z'/></svg>`)}")`; })();
const N = 6;
export async function stack() {
  const g = h('section', 'game stack'), top = h('header', 'game-top'), msg = h('p', 'count', 'You bake. I supervise.'), pile = h('div', 'pile-up'), pad = button('', 'whole'), cat = makeCat('curious', 'peek'), plate = h('div', 'plate'); msg.setAttribute('role', 'status'); pad.setAttribute('aria-label', 'Drop the layer'); top.append(h('h2', '', 'Build the cake'), msg); pile.append(plate, cat); pile.style.setProperty('--drip', DRIP); g.append(printScene('kitchen'), pile, pad, top); stage().append(g);
  const un = hint('Tap to drop the layer', 'press'), full = pile.clientWidth, LH = Math.min(58, pile.clientHeight / (N + 2.6)); pile.style.setProperty('--lh', LH + 'px'); let w = full * .72, x = (full - w) / 2, perfect = 0;
  pad.focus({ preventScroll: true });
  for (let i = 0; i < N; i++) {
    const l = h('div', 'cake-layer c' + i % 3); l.style.width = w + 'px'; l.style.bottom = 24 + i * LH + 'px'; pile.insertBefore(l, cat); let u = i % 2 ? 1 : 0, dir = i % 2 ? -1 : 1, last = performance.now(), pos = 0, live = true; const span = full - w * .55 + 30;
    const speed = (calm ? .45 : .62) + i * .055; const move = now => { if (!live) return; const dt = Math.min(.05, (now - last) / 1000); last = now; u += dir * speed * dt; if (u > 1) { u = 1; dir = -1; } if (u < 0) { u = 0; dir = 1; } pos = -w * .22 - 15 + u * span; l.style.transform = `translate(${pos}px, -${LH * .9}px)`; requestAnimationFrame(move); }; requestAnimationFrame(move);
    await new Promise(r => { pad.onpointerdown = e => { e.preventDefault(); r(); }; pad.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); r(); } }; }); pad.onpointerdown = pad.onkeydown = null; live = false; if (!g.isConnected) return;
    let off = pos - x; if (!i) off = 0; const good = Math.abs(off) < full * .035;
    if (i && !good) { const nx = Math.max(x, pos), nw = Math.min(x + w, pos + w) - nx, floor = full * .3; if (nw >= floor) { x = nx; w = nw; } else { x = clamp(pos, x, x + w - Math.min(w, floor)); w = Math.min(w, floor); } }
    if (good) perfect++; await to(l, { y: 0, duration: .14, ease: 'power2.in' }); gsap.set(l, { x: 0, y: 0 }); l.style.left = x + 'px'; l.style.width = w + 'px'; good ? sfx.star(i + 2) : sfx.thud(); if (!calm) gsap.fromTo(l, { scaleY: .72, scaleX: 1.05 }, { scaleY: 1, scaleX: 1, duration: .35, ease: 'expo.out', transformOrigin: '50% 100%' });
    msg.textContent = i === N - 1 ? 'Magnificent. Slightly illegal.' : good ? ['Perfect.', 'Oh, showing off.', 'Clean.'][perfect % 3] : ['Bold choice.', 'I’ll eat the bit that fell off.', 'It’s called character.'][i % 3]; cat.mood(good ? 'joy' : 'smug'); await wait(170);
  }
  un(); const ch = h('div', 'top-cherry'); ch.innerHTML = `<svg viewBox="-11 -27 26 38" aria-hidden="true">${cherry(0, 0)}</svg>`; ch.style.left = x + w / 2 + 'px'; ch.style.bottom = 26 + N * LH + 6 + 'px'; pile.append(ch); await to(ch, { startAt: { y: -200 }, y: 0, duration: calm ? 0 : .5, ease: 'bounce.out' }); sfx.win(); cat.mood('excited'); await wait(1400);
}
