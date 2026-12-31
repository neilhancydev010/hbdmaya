import './style.css';
import './art/art.css';
import { $, clearStage, button, to, calm, stage, h, playGame } from './lib/ui.js';
import { story, unlock } from './lib/story.js';
import { setDawn } from './lib/sky.js';
import { setSound, soundOn, wake, sfx } from './lib/audio.js';
import { readChapter } from './book/book.js';
import { lock, again, interlude } from './scenes.js';
import { stitch } from './games/stitch.js';
import { orbit } from './games/orbit.js';
import { post } from './games/post.js';
import { pairs } from './games/pairs.js';
import { lamp } from './games/lamp.js';
import { stack } from './games/stack.js';
import { catchCat } from './games/catch.js';
import { finale, preload } from './finale/finale.js';
import { home } from './home/home.js';

const KEY = 'sky-place-2'; let place = { step: 0, page: 0, done: false }; try { place = { ...place, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = v => { Object.assign(place, v); try { localStorage.setItem(KEY, JSON.stringify(place)); } catch {} };
const chapter = (i, last) => (page, keep) => readChapter(story.chapters[i], { start: page, last, number: i + 1, onPage: p => keep && save({ page: p }) });
const GAMES = { stitch: () => stitch(story.stitch), post, pairs, lamp, orbit, stack, catch: catchCat }, game = k => [k, () => { if (k !== 'orbit') setDawn(0, .4); return playGame(GAMES[k]); }];
const STEPS = [
  ['again', () => again()], ['stars', chapter(0, 'Help me finish')], game('stitch'), ['friends', chapter(1, 'Deliver the mail')], game('post'), ['file', chapter(2, 'Investigate')], game('pairs'), ['power', chapter(3, 'Find a lamp')], game('lamp'),
  ['near', () => readChapter({ ...story.chapters[3], pages: story.chapters[3].after }, { title: false, last: 'And then?' })], game('orbit'), ['orbiting', chapter(4, 'Is there cake?')], ['cake', chapter(5, 'Let’s bake')], game('stack'),
  ['missing', () => interlude('terrace', [['happy', 'See? Beautiful. Now we just need the candles.'], ['curious', 'Candles? …what candles.'], ['excited', 'BYE']])], game('catch'), ['finale', () => finale()],
];
async function run() {
  while (place.step < STEPS.length) { const [id, fn] = STEPS[place.step]; document.body.dataset.scene = id; if (place.step >= STEPS.length - 5) preload(); await clearStage(); await fn(place.page, true); save({ step: place.step + 1, page: 0 }); }
  save({ done: true }); showHome();
}
async function showHome() { document.body.dataset.scene = 'home'; setDawn(0); await clearStage(); home({ replay }); }
async function replay(k) {
  await clearStage(); document.body.dataset.scene = 'replay-' + k; const bye = button('Back to our sky', 'btn plain leave'); bye.onclick = () => location.reload(); document.body.append(bye); const last = 'Back to our sky';
  if (k === 'letter') { const c = story.chapters[4]; await readChapter({ ...c, pages: c.pages.filter(p => p.kind === 'letter') }, { last, title: false }); }
  else if (k === 'finale') await finale(); else if (GAMES[k]) { setDawn(0, .4); await playGame(GAMES[k], 12000); }
  else { const c = story.chapters[+k.slice(2)]; await readChapter({ ...c, pages: [...c.pages, ...(c.after || [])] }, { last, number: +k.slice(2) + 1 }); }
  bye.remove(); showHome();
}
const snd = $('#sound'), paintSound = () => { snd.setAttribute('aria-pressed', soundOn()); snd.setAttribute('aria-label', soundOn() ? 'Mute sound' : 'Turn sound on'); }; snd.onclick = () => { setSound(!soundOn()); paintSound(); }; paintSound();
addEventListener('pointerdown', wake, { once: true });
$('#boot')?.remove();
(async () => {
  document.body.dataset.scene = 'lock'; setDawn(0, 0); let ok = false; try { const p = sessionStorage.getItem('sky-phrase'); if (p) ok = await unlock(p); } catch {}
  if (!ok) await lock(); run();
})().catch(e => { console.error(e); const m = h('p', 'lock-msg', 'Something tripped (probably the cat). Refresh and you’ll be right back here.'); stage().replaceChildren(m); });
