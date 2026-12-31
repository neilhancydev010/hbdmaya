// Laddoo: a round orange street cat. One head, one set of markings, six poses.
import { h } from '../lib/ui.js';
export const C = { fur: '#f7922a', light: '#ffb84d', shade: '#d9611c', cream: '#fff1d8', ink: '#2a1320', pink: '#ff7d96', blush: '#ff6a5e' };
const { fur, light, shade, cream, ink, pink } = C;
const HEAD = 'M-66 6C-70-32-40-55 0-55S70-32 66 6C63 15 71 18 68 27C61 27 59 32 54 37C41 51 21 56 0 56S-41 51-54 37C-59 32-61 27-68 27C-71 18-66 15-66 6z';
const eye = s => { const x = s * 27; return `<g transform="translate(${x} 3)">
<g class="e e-open"><ellipse rx="15.5" ry="17" fill="#fffaf0"/><g class="pup"><circle cy="1" r="12" fill="${ink}"/><circle cx="-4" cy="-4.5" r="4.4" fill="#fff"/><circle cx="4.5" cy="6" r="2" fill="#fff"/></g><path d="M${s * 11}-13Q${s * 18}-8 ${s * 23}-14M-15-3Q-13-17 0-17.5T15-3" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/></g>
<g class="e e-wide"><circle r="18" fill="#fffaf0" stroke="${ink}" stroke-width="3"/><g class="pup"><circle r="14" fill="${ink}"/><circle cx="-5" cy="-5" r="5.4" fill="#fff"/><circle cx="5.5" cy="6" r="2.8" fill="#fff"/></g></g>
<g class="e e-smug"><path d="M-15.500 0a15.500 16 0 0 0 31 0z" fill="#fffaf0"/><g class="pup"><path d="M-10 0a10.500 13 0 0 0 21 0z" fill="${ink}"/><circle cx="-3" cy="4" r="2.600" fill="#fff"/></g><path d="M${s * 22}-6Q${s * 14} 1 ${s * -16} 0" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/></g>
<g class="e e-sad"><ellipse cy="2" rx="15" ry="15.500" fill="#fffaf0"/><g class="pup"><circle cy="4" r="11.500" fill="${ink}"/><circle cx="-4" cy="-1" r="5" fill="#fff"/><circle cx="4" cy="8" r="2.600" fill="#fff"/></g><path d="M${s * 17}-4L${s * -11}-17" stroke="${ink}" stroke-width="4" stroke-linecap="round"/></g>
<path class="e e-joy" d="M-14 5Q0-15 14 5" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
<path class="e e-shut" d="M-14 1Q0 13 14 1M${s * 13} 2l${s * 6}-3" fill="none" stroke="${ink}" stroke-width="4.400" stroke-linecap="round"/></g>`; };
const W = `<path d="M0 22V26M-13 25Q-7 34 0 26Q7 34 13 25" fill="none" stroke="${ink}" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`, fang = (x, y) => `<path d="M${x} ${y}l3.500 7 3.500-7z" fill="#fff" stroke="${ink}" stroke-width="1.600" stroke-linejoin="round"/>`;
const mouth = `<g class="m m-smile">${W}${fang(5, 29)}</g>
<g class="m m-open"><path d="M-14 25Q0 29 14 25Q13 45 0 45T-14 25z" fill="#8c1838" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M-8 39Q0 32 8 39Q4 44.500 0 44.500T-8 39z" fill="${pink}"/>${fang(-9, 26)}${fang(3, 26)}</g>
<g class="m m-smug"><path d="M-9 28Q4 35 16 23" fill="none" stroke="${ink}" stroke-width="3.600" stroke-linecap="round"/>${fang(5, 29)}</g>
<path class="m m-sad" d="M-9 33Q0 24 9 33" fill="none" stroke="${ink}" stroke-width="3.600" stroke-linecap="round"/><ellipse class="m m-o" cy="32" rx="5.500" ry="6.500" fill="#8c1838" stroke="${ink}" stroke-width="3"/>`;
const ear = (s, notch) => `<g class="ear ear${s < 0 ? 'L' : 'R'}" transform="translate(${s * 1} -7) scale(.93 .84)"><path d="M${s * 60}-12C${s * 66}-48 ${s * 64}-76 ${s * 54}-80${notch ? `L${s * 49}-70L${s * 42}-73` : `Q${s * 48}-81 ${s * 42}-74`}C${s * 32}-66 ${s * 22}-56 ${s * 14}-46z" fill="${fur}" stroke="${fur}" stroke-width="3" stroke-linejoin="round"/><path d="M${s * 53}-28C${s * 56}-46 ${s * 55}-58 ${s * 51}-62C${s * 43}-58 ${s * 35}-50 ${s * 30}-44z" fill="${pink}"/></g>`;
export const head = `<g class="hd">${ear(-1)}${ear(1, true)}<path d="${HEAD}" fill="${fur}"/><path d="M-54 37C-41 51-21 56 0 56S41 51 54 37C59 32 61 27 68 27C70 22 66 19 64 14C56 34 30 42 0 42S-56 34-64 14C-66 19-70 22-68 27C-61 27-59 32-54 37z" fill="${shade}" opacity=".45"/><path d="M-50-18C-42-38-22-47 2-47C-12-40-34-34-50-18z" fill="${light}"/>
<g stroke="${shade}" stroke-width="7" stroke-linecap="round"><path d="M0-50V-31M-15-48L-12-34M15-48L12-34M-62 7L-50 9M-63 20L-52 19M62 7L50 9M63 20L52 19"/></g>
<path d="M0 14C9 10 27 17 27 29C27 41 14 47 0 47S-27 41-27 29C-27 17-9 10 0 14z" fill="${cream}"/><ellipse cx="-43" cy="26" rx="9" ry="6" fill="${C.blush}" opacity=".55"/><ellipse cx="43" cy="26" rx="9" ry="6" fill="${C.blush}" opacity=".55"/>
${eye(-1)}${eye(1)}<path d="M-6.500 15Q0 12.500 6.500 15Q5 21.500 0 22.500Q-5 21.500-6.500 15z" fill="#e8476c"/>${mouth}
<g fill="${ink}" opacity=".5"><circle cx="-15" cy="27" r="1.300"/><circle cx="-19" cy="32" r="1.300"/><circle cx="18" cy="27" r="1.300"/><circle cx="21" cy="32" r="1.300"/></g><path d="M-34 27L-78 20M-34 33L-77 38M34 27L78 20M34 33L77 38" stroke="${cream}" stroke-width="2.200" stroke-linecap="round"/></g>`;
const tail = d => `<g class="tail" fill="none" stroke-linecap="round"><path d="${d}" stroke="${fur}" stroke-width="23"/><path d="${d}" stroke="${shade}" stroke-width="23" stroke-linecap="butt" stroke-dasharray="9 15" stroke-dashoffset="-14"/><path d="${d}" stroke="${cream}" stroke-width="23" pathLength="100" stroke-dasharray="0 98 2 50"/></g>`;
const paw = (x, y, rx = 16, ry = 11) => `<g transform="translate(${x} ${y})"><ellipse rx="${rx}" ry="${ry}" fill="${cream}"/><path d="M-5 ${ry * .2}V${ry * .75}M5 ${ry * .2}V${ry * .75}" stroke="${shade}" stroke-width="2.600" stroke-linecap="round" opacity=".7"/></g>`;
const BODY = 'M-32 34C-54 60-68 92-58 112C-50 132 50 132 58 112C68 92 54 60 32 34z';
const torso = `<path d="${BODY}" fill="${fur}"/><path d="M58 112C68 92 54 60 32 34L20 38C40 66 46 100 28 127C44 126 54 121 58 112z" fill="${shade}" opacity=".45"/><path d="M-52 78L-38 82M-55 94L-41 96M52 78L38 82M55 94L41 96" stroke="${shade}" stroke-width="7" stroke-linecap="round"/><path d="M0 46C20 50 30 76 28 98C27 114 14 122 0 122S-27 114-28 98C-30 76-20 50 0 46z" fill="${cream}"/>`;
const bell = `<path d="M-33 47Q0 66 33 47" stroke="#0f7c84" stroke-width="8" fill="none" stroke-linecap="round"/><circle cy="60" r="9" fill="#ffd34d"/><path d="M-6 61h12M0 62v5" stroke="${ink}" stroke-width="2.200" stroke-linecap="round"/>`;
const match = `<path d="M0 6L22-66" stroke="#f3d3a0" stroke-width="6" stroke-linecap="round"/><circle cx="22.500" cy="-68" r="6.500" fill="#d81e5b"/><g class="flame"><path d="M23-66C8-78 18-92 26-106C30-94 42-84 34-70C31-64 27-63 23-66z" fill="#ffb21f"/><path d="M25-69C18-76 23-84 27-91C29-84 34-79 31-72z" fill="#fff1c9"/></g>`;
const leg = (x, i) => `<g class="leg leg${i % 2}"><path d="M${x} 58v24" stroke="${i > 1 ? fur : shade}" stroke-width="19" stroke-linecap="round"/><ellipse cx="${x + 4}" cy="88" rx="13" ry="8" fill="${cream}"/></g>`;
const running = `${tail('M-118 34C-152 30-158-2-136-20C-124-30-132-46-146-42')}${leg(-92, 0)}${leg(-22, 1)}<ellipse cx="-58" cy="36" rx="66" ry="38" fill="${fur}"/><path d="M-122 44C-106 80-16 82 4 50C-10 66-96 66-122 44z" fill="${cream}"/><path d="M-84 0L-80 18M-64-2L-62 17M-44-1L-44 16" stroke="${shade}" stroke-width="8" stroke-linecap="round"/>${leg(-78, 2)}${leg(-8, 3)}`;
export const POSES = {
  sit: { box: '-86 -92 196 230', svg: `${tail('M38 112C88 120 98 80 80 60C68 46 78 28 94 34')}${torso}${paw(-20, 123)}${paw(20, 123)}${bell}${head}` },
  reach: { box: '-86 -122 214 260', svg: `${tail('M-38 112C-88 120-98 80-80 60C-68 46-78 28-90 36')}${torso}${paw(-20, 123)}${paw(20, 123)}<g class="arm"><path d="M36 62Q68 58 82 24" stroke="${fur}" stroke-width="23" fill="none" stroke-linecap="round"/><g transform="translate(86 12)">${match}<circle r="14" fill="${cream}"/></g></g>${bell}${head}` },
  peek: { box: '-86 -92 172 156', svg: `${head}${paw(-44, 52, 19, 13)}${paw(44, 52, 19, 13)}` },
  run: { box: '-166 -92 256 192', svg: `${running}<g transform="translate(12 -4)">${head}</g>` },
  loaf: { box: '-112 -62 236 166', svg: `${tail('M84 82C116 88 118 56 100 50')}<path d="M-92 92C-104 20-52-14 8-14C76-14 112 28 98 92Q0 104-92 92z" fill="${fur}"/><path d="M98 92C112 28 76-14 8-14C62 2 84 40 66 95z" fill="${shade}" opacity=".45"/><path d="M34-6L30 14M56 2L48 20M74 18L62 32" stroke="${shade}" stroke-width="8" stroke-linecap="round"/><path d="M-60 95C-58 66-20 58 10 68C34 76 40 90 38 97Q-10 101-60 95z" fill="${cream}"/><g transform="translate(-34 36) rotate(-5)">${head}</g>${paw(-66, 92)}${paw(-20, 95)}` },
};
const MOODS = { happy: ['open', 'smile'], talking: ['open', 'open'], smug: ['smug', 'smug'], sad: ['sad', 'sad'], asleep: ['shut', 'smile'], excited: ['wide', 'open'], curious: ['wide', 'o'], joy: ['joy', 'open'], flat: ['smug', 'sad'] };
const face = m => { const [e, o] = MOODS[m] || MOODS.happy; return `data-e="${e}" data-m="${o}"`; };
/** The cat as a group, for placing inside a drawn scene. */
export const catAt = (pose, mood, x, y, s = 1, flip = false) => `<g class="kt" ${face(mood)} transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${POSES[pose].svg}</g>`;
/** The cat as its own element, with a changeable mood and pose. */
export function makeCat(mood = 'happy', pose = 'sit') {
  const el = h('div', 'cat'); el.pose = p => { el.dataset.pose = p; el.innerHTML = `<svg viewBox="${POSES[p].box}" aria-hidden="true"><g class="kt">${POSES[p].svg}</g></svg>`; return el.mood(el.now); };
  el.mood = m => { el.now = m; const [e, o] = MOODS[m] || MOODS.happy, k = el.querySelector('.kt'); k.dataset.e = e; k.dataset.m = o; return el; };
  el.now = mood; return el.pose(pose);
}
// Her finger or mouse has the cat's full attention.
let raf; addEventListener('pointermove', e => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => document.querySelectorAll('.kt .hd').forEach(k => { const r = k.getBoundingClientRect(); if (!r.width) return; const dx = e.clientX - r.x - r.width / 2, dy = e.clientY - r.y - r.height / 2, d = Math.hypot(dx, dy) || 1, q = Math.min(1, d / 120); k.style.setProperty('--px', dx / d * q * 4 + 'px'); k.style.setProperty('--py', dy / d * q * 4 + 'px'); })); }, { passive: true });
