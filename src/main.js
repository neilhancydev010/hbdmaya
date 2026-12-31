import './style.css';
import { $, clearStage, button, to, calm, stage, h } from './lib/ui.js';
import { story, unlock } from './lib/story.js';
import { setDawn } from './lib/sky.js';
import { setSound, soundOn, wake, sfx } from './lib/audio.js';
import { readChapter } from './book/book.js';
import { lock, again, interlude } from './scenes.js';
import { stitch } from './games/stitch.js';
import { orbit } from './games/orbit.js';
import { catchCat } from './games/catch.js';
import { finale } from './finale/finale.js';
import { home } from './home/home.js';

const KEY = 'sky-place'; let place = { step: 0, page: 0, done: false }; try { place = { ...place, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = v => { Object.assign(place, v); try { localStorage.setItem(KEY, JSON.stringify(place)); } catch {} };
const chapter = (i, last) => async (page, keep) => { setDawn(story.chapters[i].time === 'dawn' ? 1 : i === 2 ? .25 : 0); await readChapter(story.chapters[i], { start: page, last, onPage: p => keep && save({ page: p }) }); };
const STEPS = [
  ['again', () => again()], ['stars', chapter(0, 'Look up')], ['stitch', () => stitch(story.stitch)], ['friends', chapter(1, 'Then what?')], ['before', chapter(2, 'Help them out')], ['orbit', () => orbit()], ['us', chapter(3, 'Is there cake?')],
  ['missing', () => interlude([['smug', 'Cake? Yes. Obviously there’s cake.'], ['curious', 'Candles? …what candles.'], ['excited', 'BYE']])], ['catch', () => catchCat()], ['finale', () => finale()],
];
async function run() {
  while (place.step < STEPS.length) { const [id, fn] = STEPS[place.step]; document.body.dataset.scene = id; await clearStage(); await fn(place.page, true); save({ step: place.step + 1, page: 0 }); }
  save({ done: true }); showHome();
}
async function showHome() { document.body.dataset.scene = 'home'; setDawn(0); await clearStage(); home({ replay }); }
async function replay(k) {
  await clearStage(); document.body.dataset.scene = 'replay-' + k; const bye = button('Back to our sky', 'btn quiet leave'); bye.onclick = () => location.reload(); document.body.append(bye);
  if (k === 'letter') { const c = story.chapters[3]; setDawn(1); await readChapter({ ...c, pages: c.pages.filter(p => p.kind === 'letter') }, { last: 'Back to our sky' }); }
  if (k === 'book') for (let i = 0; i < 4; i++) { await chapter(i, i < 3 ? 'Next chapter' : 'Back to our sky')(0); await clearStage(); }
  if (k === 'stitch') await stitch(story.stitch); if (k === 'orbit') { setDawn(0); await orbit(); } if (k === 'catch') await catchCat(); if (k === 'finale') await finale();
  bye.remove(); showHome();
}
const snd = $('#sound'), paintSound = () => { snd.setAttribute('aria-pressed', soundOn()); snd.setAttribute('aria-label', soundOn() ? 'Mute sound' : 'Turn sound on'); }; snd.onclick = () => { setSound(!soundOn()); paintSound(); }; paintSound();
addEventListener('pointerdown', wake, { once: true });
$('#boot')?.remove();
(async () => {
  document.body.dataset.scene = 'lock'; setDawn(0, 0); let ok = false; try { const p = sessionStorage.getItem('sky-phrase'); if (p) ok = await unlock(p); } catch {}
  if (!ok) await lock(); run();
})().catch(e => { console.error(e); const m = h('p', 'lock-msg', 'Something tripped (probably the cat). Refresh and you’ll be right back here.'); stage().replaceChildren(m); });
