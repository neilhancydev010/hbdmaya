// Every sound is made here, so there are no files to go missing.
let ac, out, music, on = true;
try { on = localStorage.getItem('sky-sound') !== 'off'; } catch {}
export const soundOn = () => on;
export function wake() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); tune(); }
  ac.resume?.();
}
export function setSound(v) { on = v; try { localStorage.setItem('sky-sound', v ? 'on' : 'off'); } catch {} wake(); out?.gain.linearRampToValueAtTime(v ? .5 : 0, ac.currentTime + .2); }
function note(f, { t = 0, len = .5, vol = .2, type = 'sine', slide } = {}) {
  if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); if (slide) o.frequency.exponentialRampToValueAtTime(slide, s + len);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + .01); g.gain.exponentialRampToValueAtTime(.0008, s + len);
  o.connect(g).connect(out); o.start(s); o.stop(s + len + .05);
}
function noise({ t = 0, len = .3, vol = .2, from = 800, to = 3000 } = {}) {
  if (!ac || !on) return; const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), at = ac.currentTime + t;
  s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(at);
}
const box = (f, t = 0, vol = .09) => { note(f, { t, len: 1.8, vol }); note(f * 3, { t, len: .5, vol: vol * .22 }); };
// A slow music-box phrase that wanders, so it never sounds like a short loop.
function tune() {
  const scale = [392, 440, 494, 587, 659, 784, 880], bass = [196, 165, 131, 147]; let bar = 0, k = 3;
  clearInterval(music);
  music = setInterval(() => { if (document.hidden) return; note(bass[bar++ % 4], { len: 2.8, vol: .05 }); for (let i = 0; i < 4; i++) if (Math.random() < .72) { k = Math.max(0, Math.min(6, k + [-2, -1, 1, 2][Math.random() * 4 | 0])); box(scale[k], i * .6, .045); } }, 2400);
}
export const sfx = {
  tick: () => note(rand(620, 700), { len: .04, vol: .018 }), pop: () => note(440, { len: .14, vol: .12, slide: 760 }),
  star: i => box([392, 440, 494, 587, 659, 784, 880, 988, 1175][i % 9], 0, .16), win: () => [587, 740, 880, 1175].forEach((f, i) => box(f, i * .12, .15)),
  page: () => noise({ len: .38, vol: .22, from: 900, to: 3800 }), blow: () => noise({ len: .9, vol: .25, from: 1400, to: 500 }), cut: () => noise({ len: .18, vol: .2, from: 2600, to: 700 }),
  nom: () => [0, .16, .32].forEach(t => note(190, { t, len: .11, vol: .16, type: 'triangle', slide: 90 })), nope: () => { note(330, { len: .15, vol: .12, type: 'triangle' }); note(262, { t: .16, len: .24, vol: .12, type: 'triangle' }); },
  jump: () => note(300, { len: .16, vol: .1, slide: 620 }), thud: () => note(130, { len: .16, vol: .22, type: 'triangle', slide: 70 }), click: () => { noise({ len: .05, vol: .5, from: 2600, to: 900 }); note(180, { len: .06, vol: .2, type: 'square' }); }, strike: () => { noise({ len: .28, vol: .35, from: 5200, to: 1500 }); noise({ t: .22, len: .5, vol: .16, from: 900, to: 400 }); },
  meow: () => note(540, { len: .5, vol: .1, type: 'triangle', slide: 340 }), zip: () => noise({ len: .22, vol: .3, from: 500, to: 5200 }), scratch: () => { noise({ len: .16, vol: .4, from: 3800, to: 500 }); noise({ t: .12, len: .2, vol: .35, from: 400, to: 3000 }); },
};
const rand = (a, b) => a + Math.random() * (b - a);
