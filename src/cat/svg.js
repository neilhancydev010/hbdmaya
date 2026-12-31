// The same cat as last year. "§" becomes a per-instance suffix so gradients never clash.
export default `<svg class="cat-svg" aria-hidden="true" viewBox="0 0 92 115">
<defs>
<radialGradient id="hG§" cx="32%" cy="26%" r="68%">
<stop offset="0%"   stop-color="#f2e8ff"/>
<stop offset="40%"  stop-color="#d8c2f8"/>
<stop offset="100%" stop-color="#9c78d8"/>
</radialGradient>
<radialGradient id="hShad§" cx="74%" cy="70%" r="52%">
<stop offset="0%"   stop-color="rgba(22,4,60,0.38)"/>
<stop offset="100%" stop-color="rgba(22,4,60,0)"/>
</radialGradient>
<radialGradient id="bG§" cx="36%" cy="24%" r="68%">
<stop offset="0%"   stop-color="#d4bef8"/>
<stop offset="55%"  stop-color="#b090e0"/>
<stop offset="100%" stop-color="#7c58b8"/>
</radialGradient>
<radialGradient id="beG§" cx="50%" cy="36%" r="62%">
<stop offset="0%"   stop-color="#eee6ff"/>
<stop offset="65%"  stop-color="#d8ccf4"/>
<stop offset="100%" stop-color="#bfaee4"/>
</radialGradient>
<linearGradient id="earG§" x1="10%" y1="95%" x2="90%" y2="5%">
<stop offset="0%"   stop-color="#9870cc"/>
<stop offset="100%" stop-color="#c8a8f0"/>
</linearGradient>
<radialGradient id="iEarG§" cx="50%" cy="65%" r="58%">
<stop offset="0%"   stop-color="#ffb4d4"/>
<stop offset="100%" stop-color="#e070a8"/>
</radialGradient>
<radialGradient id="irisG§" cx="38%" cy="32%" r="66%">
<stop offset="0%"   stop-color="#7848d8"/>
<stop offset="55%"  stop-color="#2c14a0"/>
<stop offset="100%" stop-color="#140830"/>
</radialGradient>
<linearGradient id="tailG§" x1="0%" y1="0%" x2="100%" y2="0%">
<stop offset="0%"   stop-color="#a888e0"/>
<stop offset="50%"  stop-color="#c4a8f8"/>
<stop offset="100%" stop-color="#a280d4"/>
</linearGradient>
</defs>
<ellipse class="cat-shadow" cx="46" cy="113" rx="21" ry="3.5" fill="rgba(0,0,0,0.22)"/>
<path class="cat-tail" d="M60,92 Q86,72 80,52" stroke="url(#tailG§)" stroke-width="8.5" fill="none" stroke-linecap="round"/>
<path d="M62,90 Q85,73 80,55" stroke="rgba(220,205,255,0.38)" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="46" cy="88" rx="24" ry="20" fill="url(#bG§)"/>
<ellipse cx="53" cy="94" rx="19" ry="14" fill="rgba(14,3,44,0.22)"/>
<ellipse cx="36" cy="79" rx="10" ry="6.5" fill="rgba(245,235,255,0.24)" transform="rotate(-12 36 79)"/>
<ellipse cx="46" cy="90" rx="14" ry="13" fill="url(#beG§)"/>
<ellipse cx="43" cy="85" rx="5.5" ry="4.5" fill="rgba(255,255,255,0.2)" transform="rotate(-10 43 85)"/>
<ellipse cx="46" cy="72" rx="12" ry="4.5" fill="rgba(14,3,44,0.28)"/>
<circle cx="46" cy="47" r="28" fill="url(#hG§)"/>
<circle cx="46" cy="47" r="28" fill="url(#hShad§)"/>
<ellipse cx="35" cy="31" rx="10" ry="7" fill="rgba(255,255,255,0.22)" transform="rotate(-22 35 31)"/>
<path d="M19,40 Q17.5,47 21,58" stroke="rgba(215,200,255,0.48)" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<ellipse cx="36" cy="40" rx="7" ry="2.2" fill="rgba(14,3,44,0.14)" transform="rotate(-10 36 40)"/>
<ellipse cx="56" cy="40" rx="7" ry="2.2" fill="rgba(14,3,44,0.14)" transform="rotate(10 56 40)"/>
<polygon points="22,27 15,7 33,23" fill="url(#earG§)"/>
<polygon points="70,27 77,7 59,23" fill="url(#earG§)"/>
<polygon points="22,27 17,9 25,21" fill="rgba(10,2,30,0.28)"/>
<polygon points="70,27 75,9 67,21" fill="rgba(10,2,30,0.28)"/>
<polygon points="23,25 18,11 30,21" fill="url(#iEarG§)"/>
<polygon points="69,25 74,11 62,21" fill="url(#iEarG§)"/>
<polygon points="24,23 20,13 27,20" fill="rgba(255,210,230,0.48)"/>
<polygon points="68,23 72,13 65,20" fill="rgba(255,210,230,0.48)"/>
<ellipse cx="24" cy="56" rx="7.5" ry="5.5" fill="rgba(244,120,168,0.3)"/>
<ellipse cx="68" cy="56" rx="7.5" ry="5.5" fill="rgba(244,120,168,0.3)"/>
<ellipse cx="22" cy="54" rx="3"   ry="2"   fill="rgba(255,210,228,0.22)"/>
<ellipse cx="70" cy="54" rx="3"   ry="2"   fill="rgba(255,210,228,0.22)"/>
<line x1="6"  y1="49" x2="31" y2="51" stroke="rgba(255,255,255,0.58)" stroke-width="0.9"/>
<line x1="6"  y1="54" x2="31" y2="54" stroke="rgba(255,255,255,0.52)" stroke-width="0.9"/>
<line x1="7"  y1="59" x2="31" y2="57" stroke="rgba(255,255,255,0.46)" stroke-width="0.9"/>
<line x1="61" y1="51" x2="86" y2="49" stroke="rgba(255,255,255,0.58)" stroke-width="0.9"/>
<line x1="61" y1="54" x2="86" y2="54" stroke="rgba(255,255,255,0.52)" stroke-width="0.9"/>
<line x1="61" y1="57" x2="85" y2="59" stroke="rgba(255,255,255,0.46)" stroke-width="0.9"/>
<path d="M43,55 Q46,52.8 49,55 L47.2,57.8 Q46,58.8 44.8,57.8 Z" fill="#d858a0"/>
<path d="M43.5,54.8 Q46,53 48.5,54.8" stroke="rgba(255,180,220,0.75)" stroke-width="0.8" fill="none" stroke-linecap="round"/>
<line x1="46" y1="57.5" x2="46" y2="60" stroke="rgba(16,4,40,0.45)" stroke-width="1.2" stroke-linecap="round"/>
<g class="cat-eye" data-f="happy">
<path d="M29,44 Q36,37 43,44" stroke="#180a36" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<path d="M49,44 Q56,37 63,44" stroke="#180a36" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<circle cx="34" cy="43" r="1.3" fill="rgba(255,255,255,0.7)"/>
<circle cx="54" cy="43" r="1.3" fill="rgba(255,255,255,0.7)"/>
</g>
<g class="cat-eye" data-f="open">
<ellipse cx="36" cy="44" rx="6.5" ry="6"   fill="rgba(238,232,255,0.96)"/>
<ellipse cx="56" cy="44" rx="6.5" ry="6"   fill="rgba(238,232,255,0.96)"/>
<ellipse cx="36" cy="47" rx="5"   ry="2.8" fill="rgba(170,145,215,0.22)"/>
<ellipse cx="56" cy="47" rx="5"   ry="2.8" fill="rgba(170,145,215,0.22)"/>
<circle cx="36" cy="44" r="4.8" fill="url(#irisG§)"/>
<circle cx="56" cy="44" r="4.8" fill="url(#irisG§)"/>
<circle cx="36" cy="44" r="4.8" fill="none" stroke="rgba(100,60,200,0.4)" stroke-width="0.7"/>
<circle cx="56" cy="44" r="4.8" fill="none" stroke="rgba(100,60,200,0.4)" stroke-width="0.7"/>
<ellipse cx="36" cy="44" rx="2.2" ry="2.8" fill="rgba(6,2,16,0.96)"/>
<ellipse cx="56" cy="44" rx="2.2" ry="2.8" fill="rgba(6,2,16,0.96)"/>
<circle cx="33.8" cy="41.8" r="1.6" fill="rgba(255,255,255,0.94)"/>
<circle cx="53.8" cy="41.8" r="1.6" fill="rgba(255,255,255,0.94)"/>
<circle cx="38"   cy="45.8" r="0.8" fill="rgba(255,255,255,0.5)"/>
<circle cx="58"   cy="45.8" r="0.8" fill="rgba(255,255,255,0.5)"/>
<path d="M30,41.5 Q36,38.2 42,41.5" stroke="rgba(16,4,50,0.55)" stroke-width="1.5" fill="none" stroke-linecap="round"/>
<path d="M50,41.5 Q56,38.2 62,41.5" stroke="rgba(16,4,50,0.55)" stroke-width="1.5" fill="none" stroke-linecap="round"/>
</g>
<g class="cat-eye" data-f="smug">
<path d="M29,45 Q36,38.5 43,45" stroke="#180a36" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<rect x="27" y="38" width="17" height="6.5" fill="url(#hG§)" rx="1" opacity="0.94"/>
<path d="M49,45 Q56,38.5 63,45" stroke="#180a36" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<rect x="47" y="38" width="17" height="6.5" fill="url(#hG§)" rx="1" opacity="0.94"/>
<circle cx="34" cy="43" r="1"   fill="rgba(255,255,255,0.55)"/>
<circle cx="54" cy="43" r="1"   fill="rgba(255,255,255,0.55)"/>
</g>
<g class="cat-eye" data-f="sad">
<path d="M29,42 Q36,49 43,42" stroke="#180a36" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<path d="M49,42 Q56,49 63,42" stroke="#180a36" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<ellipse cx="31"  cy="53"   rx="2.2" ry="3.5" fill="rgba(120,190,255,0.72)"/>
<ellipse cx="61"  cy="53"   rx="2.2" ry="3.5" fill="rgba(120,190,255,0.72)"/>
<ellipse cx="30.5" cy="51.5" rx="0.8" ry="1.3" fill="rgba(210,240,255,0.82)"/>
<ellipse cx="60.5" cy="51.5" rx="0.8" ry="1.3" fill="rgba(210,240,255,0.82)"/>
</g>
<g class="cat-eye" data-f="closed">
<path d="M28,45 Q36,53 44,45" stroke="#180a36" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M48,45 Q56,53 64,45" stroke="#180a36" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M29,46 Q36,53 43,46"  stroke="rgba(175,145,220,0.3)" stroke-width="1.5" fill="none"/>
<path d="M49,46 Q56,53 63,46"  stroke="rgba(175,145,220,0.3)" stroke-width="1.5" fill="none"/>
</g>
<g class="cat-eye" data-f="excited">
<ellipse cx="36" cy="44" rx="7.5" ry="7"   fill="rgba(238,232,255,0.96)"/>
<ellipse cx="56" cy="44" rx="7.5" ry="7"   fill="rgba(238,232,255,0.96)"/>
<circle cx="36" cy="44" r="6.2" fill="url(#irisG§)"/>
<circle cx="56" cy="44" r="6.2" fill="url(#irisG§)"/>
<ellipse cx="36" cy="44" rx="2.8" ry="3.5" fill="rgba(6,2,16,0.96)"/>
<ellipse cx="56" cy="44" rx="2.8" ry="3.5" fill="rgba(6,2,16,0.96)"/>
<circle cx="32.8" cy="41" r="2.2" fill="rgba(255,255,255,0.96)"/>
<circle cx="52.8" cy="41" r="2.2" fill="rgba(255,255,255,0.96)"/>
<circle cx="39"   cy="41.5" r="1"  fill="rgba(255,255,255,0.65)"/>
<circle cx="59"   cy="41.5" r="1"  fill="rgba(255,255,255,0.65)"/>
</g>
<g class="cat-eye" data-f="curious">
<ellipse cx="36" cy="44" rx="7" ry="6.5"  fill="rgba(238,232,255,0.96)"/>
<circle cx="36" cy="44" r="5.5" fill="url(#irisG§)"/>
<ellipse cx="36" cy="44" rx="2.4" ry="3"  fill="rgba(6,2,16,0.96)"/>
<circle cx="33.8" cy="41.8" r="2"  fill="rgba(255,255,255,0.94)"/>
<circle cx="38"   cy="45.5" r="0.8" fill="rgba(255,255,255,0.5)"/>
<path d="M49,45 Q56,38.5 63,45" stroke="#180a36" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<circle cx="54" cy="43" r="1.1" fill="rgba(255,255,255,0.55)"/>
</g>
<g class="cat-eye" data-f="dreamy">
<path d="M28,46 Q36,52 44,46" stroke="#180a36" stroke-width="2.3" fill="none" stroke-linecap="round"/>
<path d="M48,46 Q56,52 64,46" stroke="#180a36" stroke-width="2.3" fill="none" stroke-linecap="round"/>
<path d="M29,47 Q36,52.5 43,47" stroke="rgba(175,145,220,0.38)" stroke-width="1.2" fill="none"/>
<path d="M49,47 Q56,52.5 63,47" stroke="rgba(175,145,220,0.38)" stroke-width="1.2" fill="none"/>
</g>
<g class="cat-mouth" data-f="smile">
<path d="M39,60 Q46,66.5 53,60" stroke="#180a36" stroke-width="1.8" fill="none" stroke-linecap="round"/>
</g>
<g class="cat-mouth" data-f="open">
<ellipse cx="46" cy="62.5" rx="5.5" ry="4.5" fill="rgba(14,3,40,0.92)"/>
<ellipse cx="46" cy="64"   rx="3.5" ry="2.8" fill="#c05570"/>
<ellipse cx="46" cy="65.5" rx="2.5" ry="1.5" fill="#d86880"/>
</g>
<g class="cat-mouth" data-f="smug">
<path d="M41,60.5 Q46,65 51,60.5" stroke="#180a36" stroke-width="1.8" fill="none" stroke-linecap="round"/>
</g>
<g class="cat-mouth" data-f="sad">
<path d="M39,64.5 Q46,59.5 53,64.5" stroke="#180a36" stroke-width="1.8" fill="none" stroke-linecap="round"/>
</g>
<g class="cat-mouth" data-f="o">
<ellipse cx="46" cy="62" rx="3.8" ry="3.8" stroke="#180a36" stroke-width="1.8" fill="rgba(14,3,40,0.7)"/>
</g>
</svg>`;
