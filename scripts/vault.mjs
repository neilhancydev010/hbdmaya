// Encrypts content/ into public/vault/ and back again.
//   npm run pack      content -> vault (drafts allowed)
//   npm run release   same, but refuses while anything is unfinished
//   npm run unpack    vault -> content (needs the phrase)
//   npm run check     used by the deploy workflow: refuses to publish a draft
import { webcrypto as wc } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { deriveKey, seal, open, b64, unb64 } from '../src/lib/crypto.js';

const [cmd, ...flags] = process.argv.slice(2);
const C = 'content', V = 'public/vault';
const die = m => { console.error('✗ ' + m); process.exit(1); };
const phraseFile = path.join(C, 'phrase.txt');
const phrase = () => process.env.PHRASE || (fs.existsSync(phraseFile) && fs.readFileSync(phraseFile, 'utf8').trim()) || die(`Put the secret phrase in ${phraseFile}`);
const readVault = () => fs.existsSync(`${V}/book.json`) ? JSON.parse(fs.readFileSync(`${V}/book.json`)) : die('No vault yet. Run: npm run pack');

if (cmd === 'pack') {
  const file = fs.existsSync(`${C}/story.json`) ? `${C}/story.json` : `${C}/example.json`;
  const story = JSON.parse(fs.readFileSync(file, 'utf8'));
  const p = file.endsWith('example.json') ? 'sample phrase for testing' : phrase();
  const photos = [...new Set([...JSON.stringify(story).matchAll(/"photo":"([^"]+)"/g)].map(m => m[1]))];
  const missing = photos.filter(f => !f.startsWith('TODO') && !fs.existsSync(`${C}/photos/${f}`));
  if (missing.length) die('Missing photos in content/photos: ' + missing.join(', '));
  const todo = (JSON.stringify(story).match(/TODO/g) || []).length;
  const draft = todo > 0 || file.endsWith('example.json');
  if (flags.includes('--release')) {
    if (todo) die(`${todo} TODO item(s) left in ${file}`);
    if (draft) die('This is the example story, not the real one');
    if (p.split(/\s+/).length < 4) die('Use a phrase of at least 4 words. The encrypted files are public, so a date or single word can be guessed.');
  }
  const salt = wc.getRandomValues(new Uint8Array(16)), iter = 600000;
  const key = await deriveKey(p, salt, iter);
  fs.rmSync(V, { recursive: true, force: true }); fs.mkdirSync(V, { recursive: true });
  const map = {};
  let i = 0;
  for (const f of photos.filter(f => !f.startsWith('TODO'))) {
    const out = `p${i++}.json`; map[f] = out;
    const type = /png$/i.test(f) ? 'image/png' : /webp$/i.test(f) ? 'image/webp' : 'image/jpeg';
    fs.writeFileSync(`${V}/${out}`, JSON.stringify({ type, ...await seal(key, fs.readFileSync(`${C}/photos/${f}`)) }));
  }
  const body = await seal(key, new TextEncoder().encode(JSON.stringify({ ...story, photoMap: map })));
  fs.writeFileSync(`${V}/book.json`, JSON.stringify({ v: 1, draft, hint: story.hint || '', iter, salt: b64(salt), ...body }));
  console.log(`✓ packed ${photos.length - missing.length} photo reference(s)${draft ? `, DRAFT (${todo} TODO left)` : ', ready to publish'}`);
} else if (cmd === 'unpack') {
  const b = readVault(), key = await deriveKey(phrase(), unb64(b.salt), b.iter);
  const raw = await open(key, b).catch(() => die('Wrong phrase'));
  const { photoMap, ...story } = JSON.parse(new TextDecoder().decode(raw));
  if (fs.existsSync(`${C}/story.json`) && !flags.includes('--force')) die('content/story.json exists. Add -- --force to overwrite it.');
  fs.mkdirSync(`${C}/photos`, { recursive: true });
  fs.writeFileSync(`${C}/story.json`, JSON.stringify(story, null, 2) + '\n');
  for (const [name, f] of Object.entries(photoMap)) fs.writeFileSync(`${C}/photos/${path.basename(name)}`, Buffer.from(await open(key, JSON.parse(fs.readFileSync(`${V}/${f}`)))));
  console.log('✓ restored content/');
} else if (cmd === 'check') {
  if (readVault().draft) die('The vault is still a draft. Finish the TODOs, then run: npm run release');
  console.log('✓ vault is final');
} else die('Use pack, unpack or check');
