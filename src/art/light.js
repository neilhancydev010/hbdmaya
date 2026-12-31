// The light in the paper theatre: every gradient the drawings share, plus the grain of the paper itself.
const stops = s => s.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('');
const lin = (id, s, x1 = 0, y1 = 0, x2 = 0, y2 = 1, user) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops(s)}</linearGradient>`;
const rad = (id, s, cx = .5, cy = .5, r = .5, fx = cx, fy = cy) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stops(s)}</radialGradient>`;
const DEFS = [
  // sky and air
  lin('g-sky', [[0, '#020c17', .62], [.5, '#020c17', 0], [.74, '#2a8398', .10], [1, '#4aa9b4', .42]], 0, 0, 0, 470, true),
  lin('g-dawn', [[0, '#f0506a', .5], [.4, '#ff8f5a', .1], [1, '#fff3c4', .75]], 0, 0, 0, 430, true),
  lin('g-mist', [[0, '#2c8194', 0], [1, '#1c6a80', .8]], 0, 330, 0, 560, true), lin('g-mistd', [[0, '#ffcf8f', 0], [1, '#ffb877', .85]], 0, 330, 0, 560, true),
  rad('g-vig', [[.55, '#000', 0], [1, '#02080f', .42]], .5, .5, .72), rad('g-haze', [[0, '#bfe6ee', .16], [.5, '#bfe6ee', .06], [1, '#bfe6ee', 0]]), rad('g-lift', [[0, '#fff', .2], [1, '#fff', 0]], .5, .38, .6),
  // surfaces
  lin('g-lit', [[0, '#fff', .2], [.12, '#fff', .05], [.4, '#000', 0], [1, '#00060d', .45]]), lin('g-castr', [[0, '#00060d', .42], [1, '#00060d', 0]], 0, 0, 1, 0), lin('g-castl', [[0, '#00060d', 0], [1, '#00060d', .36]], 0, 0, 1, 0), lin('g-castd', [[0, '#00060d', .46], [1, '#00060d', 0]]),
  rad('g-soft', [[.72, '#00060d', .4], [1, '#00060d', 0]]), rad('g-shadow', [[0, '#00060d', .5], [.5, '#00060d', .28], [1, '#00060d', 0]]),
  lin('g-paper', [[0, '#fffaf0'], [.45, '#fdebcf'], [1, '#eccd9f']], .1, 0, .6, 1), lin('g-cope', [[0, '#fffdf6'], [.5, '#fbe6c4'], [1, '#d3ab77']]),
  // lamps, windows, moon
  rad('g-win', [[0, '#fffbe0'], [.45, '#ffe07a'], [1, '#f59f22']], .5, .7, .75), rad('g-glow', [[0, '#ffd166', .6], [.35, '#ffb93d', .24], [1, '#ff9d1f', 0]]), rad('g-halo', [[0, '#fff0c9', .6], [.45, '#ffe3a8', .2], [1, '#ffe3a8', 0]]),
  rad('g-moon', [[0, '#fffef8'], [.55, '#fdeccc'], [1, '#dcae78']], .38, .34, .72), rad('g-crater', [[0, '#c9975f', .7], [.7, '#d8ab74', .5], [1, '#fff6e0', .5]], .4, .36, .6), rad('g-sun', [[0, '#fffdf0'], [.6, '#fff1c4'], [1, '#ffd27a']]),
  // the two stars
  rad('g-a', [[0, '#fff6bd'], [.36, '#ffd84f'], [.76, '#fbb226'], [1, '#ee8c12']], .36, .26, .84), rad('g-b', [[0, '#ffc9d9'], [.36, '#ff6d99'], [.76, '#ec2f6b'], [1, '#bd1249']], .36, .26, .84), rad('g-ah', [[0, '#ffd34d', .5], [.5, '#ffb21f', .16], [1, '#ffb21f', 0]]), rad('g-bh', [[0, '#ff5c8d', .5], [.5, '#ff5c8d', .16], [1, '#ff5c8d', 0]]), lin('g-spec', [[0, '#fff', .95], [1, '#fff', .1]]),
  // the cat
  rad('g-fur', [[0, '#ffca74'], [.32, '#fda23c'], [.72, '#f08019'], [1, '#c9530f']], .4, .2, .86), rad('g-fur2', [[0, '#f59333'], [1, '#b5480f']], .4, .15, .9), rad('g-cream', [[0, '#fffdf7'], [.55, '#fff1d8'], [1, '#e6c08c']], .45, .3, .78), lin('g-ear', [[0, '#ff9aa9'], [1, '#d9506c']]), rad('g-iris', [[.5, '#f6e27a'], [.78, '#c3b13a'], [1, '#5f6a1d']], .5, .62, .56), rad('g-white', [[.55, '#fffdf6'], [1, '#e3d3bd']], .5, .6, .6), lin('g-rim', [[0, '#fff4d6', .85], [.45, '#fff4d6', 0]], .7, 0, .35, .8), lin('g-nose', [[0, '#ff8ca1'], [1, '#d23358']]),
  // treats
  rad('g-cherry', [[0, '#ffa4ab'], [.2, '#ec3049'], [.7, '#b50d28'], [1, '#6f0415']], .34, .28, .8), lin('g-sponge', [[0, '#ffe0a3'], [1, '#e8a94e']]), lin('g-berry', [[0, '#ff7fa5'], [.5, '#e62d66'], [1, '#a90f41']]), lin('g-whip', [[0, '#fffefa'], [1, '#ead3b4']]), lin('g-round', [[0, '#00060d', .3], [.22, '#000', 0], [.4, '#fff', .22], [.6, '#000', 0], [1, '#00060d', .38]], 0, 0, 1, 0), rad('g-fire', [[0, '#fffbe2'], [.45, '#ffdc62'], [1, '#ff8a1c']], .5, .72, .7), rad('g-seal', [[0, '#ff8aa9'], [.4, '#dc2059'], [1, '#8f0d38']], .36, .3, .8),
].join('');
const holder = document.createElement('div'); holder.setAttribute('aria-hidden', 'true'); holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; holder.innerHTML = `<svg width="0" height="0"><defs>${DEFS}</defs></svg>`; document.body.prepend(holder);

/* Paper grain, made here so nothing has to be downloaded. */
const S = 240, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), im = c.createImageData(S, S), d = im.data;
for (let i = 0; i < d.length; i += 4) { const v = Math.random() + Math.random() - 1; d[i] = d[i + 1] = d[i + 2] = v > 0 ? 255 : 0; d[i + 3] = Math.abs(v) * 34; } c.putImageData(im, 0, 0);
for (let i = 0; i < 70; i++) { const x = Math.random() * S, y = Math.random() * S, a = Math.random() * 6.3, l = 5 + Math.random() * 11; c.strokeStyle = Math.random() > .5 ? '#ffffff1f' : '#0000001c'; c.lineWidth = .8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + .7) * l * 1.5, y + Math.sin(a + .7) * l * 1.5); c.stroke(); }
cv.toBlob(b => document.documentElement.style.setProperty('--grain', `url(${URL.createObjectURL(b)})`));
