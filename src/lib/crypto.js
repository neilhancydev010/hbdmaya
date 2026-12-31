// AES-GCM with a PBKDF2 key. Shared by the browser and scripts/vault.mjs.
const c = globalThis.crypto;
export const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
export const unb64 = s => Uint8Array.from(atob(s), x => x.charCodeAt(0));
// Capitals, extra spaces and punctuation don't matter, so autocorrect can't lock her out.
export const normal = p => p.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}\p{M}\s]/gu, '').replace(/\s+/g, ' ').trim();
export async function deriveKey(phrase, salt, iterations) {
  const base = await c.subtle.importKey('raw', new TextEncoder().encode(normal(phrase)), 'PBKDF2', false, ['deriveKey']);
  return c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function seal(key, bytes) {
  const iv = c.getRandomValues(new Uint8Array(12));
  return { iv: b64(iv), data: b64(new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes))) };
}
export const open = async (key, { iv, data }) => new Uint8Array(await c.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(data)));
