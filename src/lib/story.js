import { deriveKey, open, unb64 } from './crypto.js';
export const story = {};
let key, head;
const urls = {};
export async function loadHead() { return head ??= await (await fetch('./vault/book.json')).json(); }
export async function unlock(phrase) {
  const h = await loadHead();
  const k = await deriveKey(phrase, unb64(h.salt), h.iter);
  let raw; try { raw = await open(k, h); } catch { return false; }
  key = k; Object.assign(story, JSON.parse(new TextDecoder().decode(raw)));
  return true;
}
/** Object URL for a photo, or null when it hasn't been supplied yet. */
export async function photo(name) {
  const f = story.photoMap?.[name]; if (!f) return null;
  return urls[name] ??= (async () => {
    const p = await (await fetch('./vault/' + f)).json();
    return URL.createObjectURL(new Blob([await open(key, p)], { type: p.type }));
  })();
}
/** {her2} is her second name; a book with only one name uses that. */
export const fill = t => t.replace(/\{(\w+)\}/g, (m, k) => (story.names?.[k] || (k === 'her2' && story.names?.her)) || m);
export const isTodo = t => typeof t === 'string' && t.startsWith('TODO');
