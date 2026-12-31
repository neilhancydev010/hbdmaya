// The sky behind everything. dawn: 0 = the friend-era night, 1 = the morning after.
import gsap from 'gsap';
import { calm, rand } from './ui.js';
const cv = document.querySelector('#sky'), c = cv.getContext('2d');
const s = { dawn: 0 }; let W, H, stars = [], grain;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = a => `rgb(${a.map(Math.round)})`;
const top = [[17, 21, 58], [88, 74, 142]], mid = [[38, 38, 94], [226, 132, 128]], low = [[74, 62, 134], [255, 196, 146]];
function size() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); stars = Array.from({ length: Math.min(190, W * H / 5200) }, () => ({ x: rand(0, W), y: H * Math.pow(Math.random(), 1.25), r: rand(.5, 1.7), p: rand(0, 7), s: rand(.4, 1.4) })); draw(0); }
function draw(t) {
  const d = s.dawn, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, css(mix(...top, d))); g.addColorStop(.58, css(mix(...mid, d))); g.addColorStop(1, css(mix(...low, d)));
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#fff6e2';
  for (const p of stars) { c.globalAlpha = (.55 + .4 * Math.sin(t / 1000 * p.s + p.p)) * (1 - d * .8); c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}
addEventListener('resize', size); size();
let last = 0; (function loop(t) { if (t - last > 45 && !document.hidden && !document.body.classList.contains('no-sky')) { draw(calm ? 0 : t); last = t; } requestAnimationFrame(loop); })(0);
export const setDawn = (v, secs = 1.6) => { gsap.to(s, { dawn: v, duration: calm ? 0 : secs, overwrite: true }); document.body.dataset.time = v > .5 ? 'dawn' : 'night'; };
export const nudgeDawn = v => { s.dawn = v; };
