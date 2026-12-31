// The sky behind everything. dawn: 0 = night, 1 = the morning after.
import gsap from 'gsap';
import { calm } from './ui.js';
import '../art/light.js';
import { layer, twinkles, scallop, P } from '../art/parts.js';
const el = document.querySelector('#sky'), s = { v: 0 };
el.innerHTML = layer(`<path d="M0 0h1200v700H0z" fill="${P.night}"/><path d="M0 0h1200v700H0z" fill="url(#g-sky)"/><ellipse cx="560" cy="210" rx="560" ry="150" transform="rotate(-24 560 210)" fill="url(#g-haze)"/>${twinkles(70, 90, P.paper, 680)}`) + `<div class="morning">${layer(`<path d="M0 20q75-40 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0V900H0z" fill="#ff8f5a"/><path d="M0 170h1200v730H0z" fill="#ffb35c"/><path d="M0 40h1200v860H0z" fill="url(#g-dawn)"/><path d="M0 150q150-26 300 0t300 0 300 0 300 0v70H0z" fill="#ffa259"/>${scallop(600, 640, 330, 30, '#ffca73')}<circle cx="600" cy="640" r="250" fill="url(#g-sun)"/>`)}</div>`;
const paint = () => el.style.setProperty('--dawn', s.v);
export const nudgeDawn = v => { s.v = v; paint(); };
export const setDawn = (v, secs = 1.4) => { gsap.to(s, { v, duration: calm ? 0 : secs, overwrite: true, onUpdate: paint }); document.body.dataset.time = v > .5 ? 'dawn' : 'night'; };
