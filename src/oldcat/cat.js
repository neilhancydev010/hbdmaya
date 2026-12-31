import svg from './svg.js';
import { h } from '../lib/ui.js';
let n = 0;
const MOODS = { happy: ['happy', 'smile'], talking: ['open', 'open'], smug: ['smug', 'smug'], sad: ['sad', 'sad'], asleep: ['closed', 'smile'], dreamy: ['dreamy', 'smile'], excited: ['excited', 'open'], curious: ['curious', 'o'] };
export function makeOldCat(mood = 'happy') {
  const el = h('div', 'cat old-cat'); el.innerHTML = svg.replaceAll('§', '_' + n++);
  el.mood = m => { const [e, mo] = MOODS[m] || MOODS.happy; el.querySelectorAll('.cat-eye').forEach(g => g.style.display = g.dataset.f === e ? '' : 'none'); el.querySelectorAll('.cat-mouth').forEach(g => g.style.display = g.dataset.f === mo ? '' : 'none'); return el; };
  return el.mood(mood);
}
