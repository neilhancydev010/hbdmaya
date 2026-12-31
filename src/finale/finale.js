// The cake scene, beat by beat. Works with the 3D stage or the flat fallback: both offer the same moves.
import { say, lines, drag, hold, wait, h, choose, hint, stage as host, clearStage, button, once, to, calm } from '../lib/ui.js';
import { fill } from '../lib/story.js';
import { sfx } from '../lib/audio.js';
import { flashback } from './flashback.js';
import { makeCat } from '../art/cat.js';

export const preload = () => { if (has3D()) import('./stage3d.js').then(m => m.preload()).catch(() => {}); };
/** Real 3D hardware only: drawn in software it would crawl, and the illustrated version is lovelier than a slideshow. (?3d insists.) */
function has3D() { const q = new URLSearchParams(location.search); if (q.has('flat')) return false; try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_debug_renderer_info'), soft = x && /swiftshader|llvmpipe|software|basic render/i.test(g.getParameter(x.UNMASKED_RENDERER_WEBGL)); g.getExtension('WEBGL_lose_context')?.loseContext(); return !soft || q.has('3d'); } catch { return false; } }
export async function finale() {
  await clearStage(); const root = h('div', 'finale'); host().append(root); document.body.classList.add('no-sky');
  let s; const veil = h('div', 'laying'); { const c = makeCat('curious', 'peek'); veil.append(c, h('p', '', 'Setting the table')); veil.append(h('span', 'laying-dots')); veil.setAttribute('role', 'status'); root.append(veil); }
  if (has3D()) try { s = await (await import('./stage3d.js')).createStage(root); } catch (e) { console.warn('3D unavailable, using the flat scene', e); root.replaceChildren(veil); }
  if (!s) s = (await import('./stage2d.js')).createStage(root);
  root.dataset.stage = s.flat ? 'flat' : '3d'; await s.ready?.(); to(veil, { opacity: 0, duration: calm ? 0 : .6 }).then(() => veil.remove());
  const him = fill('{him}'), her2 = fill('{her2}'), cat = '{cat}';
  const beat = b => { root.dataset.beat = b; };
  try {
    beat('intro'); await s.intro();
    await lines([[him, 'Okay okay. Sit. This one is all yours.'], [him, 'Make a wish first. A proper one.']]);
    beat('blow'); await hold({ hintText: 'Close your eyes, wish, then hold to blow', onMove: (t, on) => { s.blow(t); if (on && Math.random() < .03) sfx.blow(); } }); sfx.blow(); s.blown(); await wait(900);
    await say(him, 'Wooohooo! Now the important part. You cut it.');
    beat('cut'); await s.knifeOut();
    for (const i of [0, 1]) { await s.cutReady(i); await drag({ dir: 1, dist: .3, hintText: i ? 'One more, drag down' : 'Drag down to cut', onMove: t => s.cut(i, t) }); sfx.cut(); await s.cutDone(i); }
    beat('serve'); await s.serve(); sfx.star(5);
    await say(him, 'Clean cut. Slightly scary, but clean.');
    beat('try'); await s.forkUp(); await drag({ dir: -1, dist: .34, hintText: `Drag up to feed ${him}`, onMove: (t, x) => s.feed(t, x) });
    sfx.nope(); await s.refuse(); await say(him, 'Nope. You first.'); await s.lower();
    beat('hers'); await s.offer(); await say(him, 'Aaaa karo.');
    { const b = button('', 'pad'); b.setAttribute('aria-label', 'Take a bite'); document.body.append(b); b.focus({ preventScroll: true }); const un = hint('Tap to take a bite', 'press'); await once(b, 'click'); b.remove(); un(); }
    sfx.nom(); if (!calm) { const blink = h('div', 'blink'); document.body.append(blink); setTimeout(() => blink.remove(), 700); } await s.herBite();
    await say(him, 'Good? Good. Okay, now me.');
    beat('his'); await s.forkUp(); s.openWide(); await drag({ dir: -1, dist: .34, hintText: `Now feed ${him}`, onMove: t => s.feedReal(t) }); sfx.nom(); await s.hisBite();
    await say(him, 'Mmmm. Best cake of my life. Why are you laughing? What’s on my face?');
    beat('paw'); await s.paw(); await wait(500); sfx.zip(); beat('plate'); await s.stealPlate(); await say(him, '…did the plate just leave?');
    beat('fork'); sfx.zip(); await s.stealFork(); await wait(350); sfx.meow(); beat('cake'); await s.stealCake();
    beat('stare'); await s.stare(); await wait(700);
    beat('reply'); await choose(['i remember something… this same thing happened last year too lmfao'], 'choices her');
    beat('flashback'); await flashback(); await s.after();
    beat('after'); await lines([[cat, 'zzz… stole one cake… got them together…', { mood: 'asleep' }], [cat, 'zzz… steal another… stay together forever… it’s science… zzz', { mood: 'asleep' }], [him, 'Wait. THAT’S why he does it?'], [him, 'Okay. He can have next year’s too.'], [him, 'And the one after that. I’ll be sitting right here.'], [him, `Happy birthday, ${her2}.`], [cat, fill('zzz… happy birthday, {her}… save me a slice… zzz'), { mood: 'asleep' }]]);
    beat('sky'); await s.upToStars(); await to(root, { opacity: 0, duration: calm ? 0 : 1.2 });
  } finally { s.destroy(); document.body.classList.remove('no-sky'); }
}
