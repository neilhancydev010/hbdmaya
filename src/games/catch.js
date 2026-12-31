// Catch the cat: it hides in the book's earlier pages with the birthday candles.
import gsap from 'gsap';
import { h, stage, hint, wait, to, button, say, calm } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { SCENES } from '../book/scenes.js';
import { makeCat } from '../cat/cat.js';
const SPOTS = [[13, 2], [37, 2], [62, 1], [84, 2], [25, 3], [73, 3], [50, 3]];
const CAUGHT = ['Hey! I was HOLDING that.', 'Okay that one was luck.', 'Fine. FINE. Take your fire sticks.'];
export async function catchCat() {
  const g = h('section', 'game catch'), box = h('div', 'pop big'), tray = h('div', 'tray'); g.append(h('h2', '', 'Who took the candles?'), box, tray); for (let i = 0; i < 3; i++) tray.append(h('i')); tray.setAttribute('aria-label', 'Candles found'); stage().append(g);
  for (let r = 0; r < 3; r++) {
    box.innerHTML = SCENES[['stars', 'roofs', 'lake'][r]].join(''); const un = hint(['Tap the cat when it peeks out', 'It ran to another page! Tap it again', 'Last candle. It’s getting nervous'][r], 'press');
    const layers = [...box.children], cat = makeCat('smug'), b = button('', 'peek'); b.setAttribute('aria-label', 'The cat'); b.append(cat, h('i', 'candle')); let got = false, prev = -1, miss = 0;
    const hit = new Promise(ok => b.onpointerdown = b.onclick = () => { if (!got) { got = true; ok(); } });
    while (!got) {
      let k; do k = Math.random() * SPOTS.length | 0; while (k === prev); prev = k; const [x, l] = SPOTS[k]; b.style.left = x + '%'; layers[l].after(b); layers[l].style.pointerEvents = 'none'; b.style.bottom = [0, 40, 24, 12][l] + '%'; b.style.zIndex = '';
      gsap.set(b, { yPercent: 90, opacity: 0 }); box.insertBefore(b, layers[l]); layers.forEach(q => q.style.pointerEvents = 'none'); await Promise.race([to(b, { yPercent: 0, opacity: 1, duration: .28 }), hit]);
      await Promise.race([hit, wait(1150 - r * 130 + miss++ * 220)]); if (!got) await Promise.race([to(b, { yPercent: 90, opacity: 0, duration: .2 }), hit]); if (!got) await wait(260);
    }
    gsap.killTweensOf(b); un(); sfx.meow(); cat.mood('sad'); box.append(b); gsap.set(b, { yPercent: 0, opacity: 1 }); if (!calm) gsap.fromTo(b, { rotate: -9 }, { rotate: 9, duration: .08, repeat: 5, yoyo: true }); tray.children[r].classList.add('on'); sfx.star(r * 2 + 2); await say('the cat', CAUGHT[r]); b.remove();
  }
  sfx.win(); await wait(500);
}
