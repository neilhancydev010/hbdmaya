// Catch the cat: he's behind the walls with the birthday candles.
import gsap from 'gsap';
import { h, stage, hint, wait, to, button, say, calm } from '../lib/ui.js';
import { sfx } from '../lib/audio.js';
import { printScene } from '../book/book.js';
import { ROWS } from '../art/scenes.js';
import { makeCat } from '../art/cat.js';
const CAUGHT = [['Hey! I was HOLDING that.', 'sad'], ['Okay, that one was luck.', 'flat'], ['Fine. FINE. Take your fire sticks.', 'flat']];
export async function catchCat() {
  const g = h('section', 'game catch'), room = printScene('rows'), top = h('header', 'game-top'), tray = h('div', 'tray'); for (let i = 0; i < 3; i++) tray.append(h('i')); tray.setAttribute('role', 'img'); tray.setAttribute('aria-label', 'Candles found'); top.append(h('h2', '', 'Find the candles'), tray); g.append(room, top); stage().append(g); const rows = [...room.querySelectorAll('.row')];
  for (let r = 0; r < 3; r++) {
    const un = hint(['Tap the cat when he peeks out', 'He moved. Tap him again', 'Last candle. He’s getting nervous'][r], 'press'), cat = makeCat('smug', 'peek'), b = button('', 'peek'); b.setAttribute('aria-label', 'The cat'); b.append(cat, h('i', 'candle')); let got = false, prev = '', miss = 0;
    const hit = new Promise(ok => b.onpointerdown = b.onclick = () => { if (!got) { got = true; ok(); } });
    while (!got && g.isConnected) {
      let k, x; do { k = Math.random() * 3 | 0; x = [20, 50, 78][Math.random() * 3 | 0]; } while (k + '-' + x === prev); prev = k + '-' + x; const s = Math.max(innerWidth / 1200, innerHeight / 700); b.style.left = x + '%'; b.style.bottom = 300 + (700 - ROWS[k] - 13) * s + 'px' /* the print hangs 300px below the screen */; room.insertBefore(b, rows[k]);
      gsap.set(b, { yPercent: 105 }); await Promise.race([to(b, { yPercent: 0, duration: .26, ease: 'expo.out' }), hit]); await Promise.race([hit, wait(1150 - r * 130 + miss++ * 220)]); if (!got) await Promise.race([to(b, { yPercent: 105, duration: .18 }), hit]); if (!got) await wait(240);
    }
    if (!g.isConnected) return; gsap.killTweensOf(b); un(); sfx.meow(); cat.mood('sad'); gsap.set(b, { yPercent: 0 }); if (!calm) gsap.fromTo(b, { rotate: -7 }, { rotate: 7, duration: .08, repeat: 5, yoyo: true, onComplete: () => gsap.set(b, { rotate: 0 }) }); b.classList.add('caught'); tray.children[r].classList.add('on'); sfx.star(r * 2 + 2); await say('{cat}', CAUGHT[r][0], { mood: CAUGHT[r][1] }); b.remove();
  }
  sfx.win(); await wait(500);
}
