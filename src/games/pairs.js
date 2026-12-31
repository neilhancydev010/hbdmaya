// Match the evidence: twelve matchboxes, six pairs.
import gsap from 'gsap';
import { h, stage, wait, button, calm } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { art } from '../art/scenes.js';
const KINDS = { cat: 'the cat', him: 'the gold star', her: 'the pink star', letter: 'a letter', cherry: 'a cherry', kite: 'a kite' };
export async function pairs() {
  const g = h('section', 'game pairs'), top = h('header', 'game-top'), msg = h('p', 'count', 'Turn over two. Find the pairs.'), grid = h('div', 'cards'); msg.setAttribute('role', 'status'); top.append(h('h2', '', 'Match the evidence'), msg); g.append(top, grid); stage().append(g);
  const deck = [...Object.keys(KINDS), ...Object.keys(KINDS)]; for (let i = deck.length; --i;) { const j = Math.random() * (i + 1) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; }
  await new Promise(done => { let up = [], left = 6, tries = 0, busy = false;
    deck.forEach((k, i) => { const b = button('', 'cd'); b.dataset.k = k; b.setAttribute('aria-label', `Box ${i + 1}, face down`); b.innerHTML = `<span class="in"><span class="bk"></span><span class="fr">${art(k)}</span></span>`; grid.append(b);
      b.onclick = async () => { if (busy || b.classList.contains('up')) return; b.classList.add('up'); b.setAttribute('aria-label', `Box ${i + 1}, ${KINDS[k]}`); sfx.page(); up.push(b); if (up.length < 2) return; const [x, y] = up; up = []; busy = true; await wait(calm ? 300 : 420);
        if (x.dataset.k === y.dataset.k) { left--; sfx.star(6 - left); for (const e of [x, y]) { e.classList.add('ok'); } if (!calm) gsap.fromTo([x, y], { scale: 1.09 }, { scale: 1, duration: .4, ease: 'expo.out' }); msg.textContent = left ? `Got ${KINDS[k]}. ${left} to go.` : 'Case closed.'; busy = false; if (!left) { sfx.win(); await wait(1200); done(); } }
        else { msg.textContent = ['Nope.', 'Close. No, actually, not close.', 'I saw that one. I’m not telling.', 'Hmm. No.'][tries++ % 4]; await wait(520); for (const e of [x, y]) { e.classList.remove('up'); e.setAttribute('aria-label', 'Box, face down'); } busy = false; } }; });
    if (!calm) gsap.from(grid.children, { y: 40, opacity: 0, rotate: () => Math.random() * 20 - 10, stagger: .035, duration: .5, ease: 'expo.out' }); grid.children[0].focus({ preventScroll: true }); });
}
