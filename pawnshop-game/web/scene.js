// Tekent de winkel en het titelscherm. Beweging zit in style.css; hier alleen vormen en klassen.
const DECO = [
  { wood: ['#c9743f', '#8e4a24'], top: ['#ffb45e', '#b85a33', '#9c4827'], awn: null },
  { wood: ['#e08a48', '#a5582b'], top: ['#ffc56e', '#d8503a', '#b53c2c'], awn: '#ff5a4f' },
  { wood: ['#8e4a2c', '#5f2c18'], top: ['#dfe6f3', '#6b3550', '#54273f'], awn: '#fff3d6' },
  { wood: ['#ffd23f', '#d1941a'], top: ['#fff3d6', '#c2264f', '#9c1a3d'], awn: '#c2264f' }
];
/** Lucht volgt de dag: van ochtend via middag en avondrood naar nacht. */
const SKY = [['#8fe3ff', '#ffe9b8', '#4fb0c8', '#3a8fa8'], ['#ffc46b', '#ff8a5c', '#c2567a', '#8e3b68'], ['#4b3a8f', '#ff6f7d', '#5a2f72', '#3c1f56'], ['#1f1a4d', '#4a3a94', '#2c2260', '#1c1545']];
let preview = null; // tijdelijk { th, cat } voor een voorbeeld in de Stijlwinkel
const using = k => preview && preview[k] || S.use[k];
const cat = (skin = using('cat')) => { const K = CATSKINS[skin], [a, b, d] = K.c; return `<g class="cat"><g class="tail"><path d="M34 60Q58 58 54 36Q52 26 60 24" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M34 60Q58 58 54 36Q52 26 60 24" fill="none" stroke="${a}" stroke-width="8" stroke-linecap="round"/></g>${layer(pt('M2 68Q-4 40 14 34H26Q44 40 40 68Z', a) + pt('M12 68Q10 50 20 48Q30 50 28 68Z', b), 7)}<g class="cathead">${layer(pt('M2 8L4 -8L14 0H26L36 -8L38 8Q42 32 20 34Q-2 32 2 8Z', a) + pt('M12 24Q20 16 28 24Q28 33 20 33Q12 33 12 24Z', b), 7)}${ln('M16 2V8M20 1V9M24 2V8', d, 2.5)}<g class="eyes">${el(12, 16, 3.4, 4.4, INK)}${el(28, 16, 3.4, 4.4, INK)}${ci(13, 14.5, 1.2, '#fff')}${ci(29, 14.5, 1.2, '#fff')}</g>${pt('M17 22H23L20 25Z', '#ff5a6e')}${K.hat ? HATS[K.hat]() : ''}</g></g>`; };
const skyline = c => pt('M-20 200V120H20V96H52V130H78V78H112V120H140V60H150V48H160V60H172V120H204V92H240V132H270V104H306V200Z', c);
const buildings = [[28, 106], [28, 120], [90, 88], [100, 102], [90, 116], [150, 72], [160, 88], [212, 102], [226, 116], [282, 114]];
function shelfSvg() {
  const spots = []; for (const y of [128, 196, 60]) for (const x of [58, 298, 8, 348]) spots.push([x, y]);
  return showcase().slice(0, 12).map((it, i) => `<g class="ware" style="animation-delay:${i * .05}s">${(k => `<svg x="${spots[i][0] + 23 - k / 2}" y="${spots[i][1] - 1 - k}" width="${k}" height="${k}" viewBox="-4 -4 108 108">${D(it).art}</svg>`)(46 * relOf(it))}${re(spots[i][0] + 3, spots[i][1] - 3, 40, 13, INK, 4)}${re(spots[i][0] + 5, spots[i][1] - 1, 36, 9, '#ffd23f', 2)}<text x="${spots[i][0] + 23}" y="${spots[i][1] + 6.4}" text-anchor="middle" font-size="8.5" font-weight="900" fill="${INK}">${eur(tagPrice(it))}</text></g>`).join('');
}
/** Dingen die door de winkel zweven, passend bij het thema. */
const FALL = { snow: () => ci(0, 0, 4, '#fff'), leaf: () => pt('M-8 6Q-8 -8 8 -8Q8 6 -8 6Z', '#8ee06a'), bubble: () => `<circle r="7" fill="#ffffff44" stroke="#fff" stroke-width="2"/>`, candy: () => ci(0, 0, 5, '#fff') + ci(0, 0, 3, '#ff5a8a'), ghost: () => pt('M-9 10V-2Q-9 -13 0 -13Q9 -13 9 -2V10L4 6L0 10L-4 6Z', '#ffffffbb') + ci(-3, -3, 1.7, INK) + ci(3, -3, 1.7, INK), spark: () => pt('M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z', '#fff') };
/** Tekent de winkel. id maakt verlopen en patronen uniek, zodat voorbeelden naast de echte winkel kunnen staan. */
function shopSvg(id = '') {
  const th = using('th'), T = THEMES[th], L = id ? null : place(), far = !id && away(), base = th === 'klassiek' && !far, P = far ? { wood: [L.wood[2], L.wood[1]], top: L.top, awn: L.awn[0] } : DECO[S.pand], w = far ? L.w : T.w || WALLS[S.wall].c, top = far ? L.top : T.top || P.top, pat = far || L && base ? L.p : T.p, city = far, view = far ? S.at : T.view;
  const total = custMax(), prog = id ? .1 : 1 - S.left / total, k = SKY[Math.max(0, Math.min(3, Math.floor(prog * 3.99)))], sky = far ? L.night ? ['#241a4d', '#8a3f86'] : k : T.sky || k, rain = base && !id && S.day % 4 === 3, night = prog >= .75;
  const cab = far || L && base ? L.wood : base ? ['#8a3527', '#64221b', '#b5523a'] : [top[1], top[2], top[0]], gems = ['ring', 'parels', 'zakhorloge', 'broche', 'munt', 'ketting'];
  const plank = x => [60, 128, 196].map(y => layer(re(x, y, 100, 8, P.wood[0], 2), 5) + re(x, y + 5, 100, 3, P.wood[1]) + pt(`M${x + 12} ${y + 11}V${y + 19}L${x + 22} ${y + 11}ZM${x + 88} ${y + 11}V${y + 19}L${x + 78} ${y + 11}Z`, INK)).join('');
  const sun = night ? ci(246, 52, 14, '#fff3d6') + [[138, 40], [170, 28], [200, 58], [262, 96]].map(a => ci(a[0], a[1], 1.8, '#fff')).join('') : ci(246, 60 + prog * 90, 20, '#fff3d6');
  const town = `<g transform="translate(60 84) scale(.95)">${skyline(k[2])}${buildings.map((a, i) => re(a[0], a[1], 6, 8, i % 3 || night ? '#ffe27a' : k[3], 1)).join('')}</g>${re(122, 236, 156, 44, k[3])}`;
  return `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${id ? 'Voorbeeld: ' + T.n : S.c ? S.c.p.name + ' staat aan de toonbank' : 'Je winkel'}">
  <defs><pattern id="dots${id}" width="28" height="28" patternUnits="userSpaceOnUse"${pat && pat !== 'dots' ? '' : ' patternTransform="rotate(30)"'}>${PATTERNS[pat || 'dots'](w[1])}</pattern><linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="beam${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff2b0" stop-opacity=".55"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></linearGradient><clipPath id="win${id}"><rect x="122" y="14" width="156" height="262" rx="6"/></clipPath></defs>
  <rect x="-600" y="-500" width="1600" height="900" fill="${w[0]}"/><rect x="-600" y="-500" width="1600" height="900" fill="url(#dots${id})"/>
  ${re(116, 8, 168, 274, INK, 10)}<g clip-path="url(#win${id})"><rect x="122" y="14" width="156" height="262" fill="url(#sky${id})"/>${base ? sun + `<g class="cloud">${el(150, 70, 26, 8, '#ffffffaa')}${el(164, 63, 16, 8, '#ffffffaa')}</g>` : ''}
    ${view ? VIEWS[view]() : town}${view ? '' : `<g class="walker">${layer(ci(0, 214, 8, '#ff7ab0') + pt('M-9 246L-7 224H7L9 246Z', '#ff7ab0'), 4)}</g>`}
    ${rain ? `<g class="rain">${Array.from({ length: 26 }, (_, i) => ln(`M${118 + (i * 37) % 170} ${-60 + (i * 53) % 330}l-5 16`, '#e6f7ffbb', 2)).join('')}</g>` : ''}</g>
  ${re(196, 14, 8, 262, INK)}${re(122, 120, 156, 6, INK)}
  ${P.awn && !T.lights ? layer(pt('M112 6H288V34Q277 46 266 34Q255 46 244 34Q233 46 222 34Q211 46 200 34Q189 46 178 34Q167 46 156 34Q145 46 134 34Q123 46 112 34Z', P.awn), 6) : ''}
  ${T.lights ? `<path d="M-20 6Q50 44 116 10Q200 50 284 10Q350 44 420 6" fill="none" stroke="${INK}" stroke-width="3"/>` + [[10, 19], [40, 26], [76, 24], [104, 15], [140, 20], [172, 28], [214, 29], [250, 24], [300, 16], [330, 24], [366, 24], [396, 15]].map((a, i) => `<g class="twinkle" style="animation-delay:-${i % 4 * .4}s">${layer(ci(a[0], a[1] + 5, 6, ['#ff5a4f', '#ffd23f', '#5cc8ff', '#5ee6a0'][i % 4]), 4)}</g>`).join('') : ''}
  ${base && S.pand === 0 && !city ? ln('M112 214L102 228L110 240L100 256', INK, 3) + ln('M292 20L302 34L294 46', INK, 3) : ''}${S.pand >= 2 || far ? layer(re(104, 0, 12, 274, far ? L.wood[2] : '#ffd23f', 3) + re(284, 0, 12, 274, far ? L.wood[2] : '#ffd23f', 3), 5) : ''}${S.pand === 3 ? layer(re(-600, 232, 1600, 7, '#ffd23f'), 5) : ''}
  ${[4, 296].map(x => layer(re(x - 6, 4, 112, 268, cab[0], 3), 6) + re(x - 6, 4, 112, 9, cab[2], 3) + re(x + 2, 18, 96, 246, '#ffe2a6') + re(x + 2, 18, 96, 12, '#fff6cc')).join('')}${[-150, -84, 6, 60, 300, 354, 440].map((x, i) => layer(re(x, -58, 40, 48, ['#e0a52e', '#7a3d1c', '#33294d'][i % 3], 2) + re(x + 6, -52, 28, 36, ['#8fd8e8', '#fff3d6', '#ff9fb8', '#b6f07a'][i % 4]), 4)).join('')}${plank(4)}${plank(296)}<g${id ? '' : ' id="shelves"'}>${id ? '' : shelfSvg()}</g>
  <g class="lamp"><path d="M86 -500V-14" stroke="${INK}" stroke-width="5"/>${pt('M62 14L10 274H164L110 14Z', `url(#beam${id})`)}${layer(pt('M58 14Q62 -14 86 -16Q110 -14 114 14Z', far ? L.lamp : T.lamp || '#ff5a4f'), 6)}${el(86, 14, 22, 5, '#fff2b0')}</g>
  ${T.fall ? Array.from({ length: 12 }, (_, i) => `<g transform="translate(${-20 + i * 38} 0)"><g class="fall ${T.fall === 'bubble' || T.fall === 'ghost' ? 'rise' : ''}" style="animation-delay:-${i * 1.7 % 9}s;animation-duration:${8 + i % 4}s"><g transform="translate(0 ${(i * 67) % 230}) scale(${.8 + i % 3 * .25})">${FALL[T.fall]()}</g></g></g>`).join('') : [[60, 120], [120, 60], [300, 150], [340, 90], [210, 190], [30, 200]].map((a, i) => `<circle class="dust" cx="${a[0]}" cy="${a[1]}" r="2.2" fill="#fff2b0" style="animation-delay:-${i * 1.3}s"/>`).join('')}
  ${id ? '' : '<g id="who"></g>'}
  ${re(-600, 264, 1600, 200, INK)}${re(-600, 268, 1600, 16, top[0])}${re(-600, 279, 1600, 5, '#1c123033')}${re(-600, 288, 1600, 180, top[1])}${Array.from({ length: 17 }, (_, i) => re(-556 + i * 92, 300, 74, 60, INK, 8) + re(-552 + i * 92, 304, 66, 60, '#8f1639', 6) + re(-552 + i * 92, 304, 66, 9, '#fff2b0aa', 5) + (id || i < 5 || i > 11 ? '' : `<svg x="${-548 + i * 92}" y="306" width="28" height="28" viewBox="-6 -6 112 112">${ITEMS[gems[i % 6]].art}</svg><svg x="${-518 + i * 92}" y="306" width="28" height="28" viewBox="-6 -6 112 112">${ITEMS[gems[(i + 3) % 6]].art}</svg>`) + pt(`M${-544 + i * 92} 304h14l-18 30v-20Z`, '#ffffff44')).join('')}
  ${id ? '' : '<g id="hands"></g>'}${id || catAt() === 'balie' ? `<g transform="translate(330 202)">${cat()}</g>` : ''}${id ? '' : '<g id="thing"></g>'}</svg>`;
}
function titleSvg() {
  const sign = 'DE LOMMERD';
  return `<svg class="scene" viewBox="0 0 400 640" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Pandjeshuis De Lommerd bij avondrood">
  <defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5a3fc0"/><stop offset=".45" stop-color="#ff5f86"/><stop offset=".8" stop-color="#ffc45e"/></linearGradient><linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff2b0"/><stop offset="1" stop-color="#ff9a3d"/></linearGradient></defs>
  <rect x="-400" y="-400" width="1200" height="1100" fill="url(#tsky)"/>${ci(300, 230, 62, '#ffe9a8')}
  <g class="cloud">${el(80, 90, 60, 14, '#ffffff77')}${el(110, 78, 34, 14, '#ffffff77')}</g><g class="cloud slow">${el(310, 140, 70, 12, '#ffffff66')}${el(280, 130, 30, 12, '#ffffff66')}</g>
  <g transform="translate(-60 150) scale(1.8)">${skyline('#b8457f')}</g><g transform="translate(-330 210) scale(1.8)">${skyline('#b8457f')}</g><g transform="translate(360 190) scale(1.8)">${skyline('#b8457f')}</g>
  ${re(-400, 470, 1200, 300, '#6b2f78')}
  ${layer(re(48, 250, 304, 310, '#2ec4a6', 4) + pt('M36 252L70 190H330L364 252Z', '#7b5cff'), 12)}${Array.from({ length: 9 }, (_, i) => ln(`M${76 + i * 31} 200L${58 + i * 35.5} 246`, '#573bd0', 5)).join('')}
  ${layer(re(68, 372, 170, 150, 'url(#glow)', 4) + re(262, 372, 70, 188, '#ff5a4f', 4), 11)}${re(272, 384, 50, 70, INK, 4)}${re(276, 388, 42, 62, '#ffe9a8', 3)}${ci(322, 480, 5, '#ffd23f')}
  ${[['viool', 76, 440, 74], ['vaas', 150, 446, 70], ['masker', 84, 384, 52], ['zakhorloge', 170, 382, 54]].map((a, i) => `<g class="ware" style="animation-delay:${.3 + i * .12}s"><svg x="${a[1]}" y="${a[2]}" width="${a[3]}" height="${a[3]}" viewBox="-6 -6 112 112">${ITEMS[a[0]].art}</svg></g>`).join('')}
  ${re(68, 437, 170, 7, INK)}${ln('M84 512L132 380M100 518L150 380', '#ffffff55', 8)}
  ${layer(Array.from({ length: 8 }, (_, i) => pt(`M${44 + i * 39} 330H${83 + i * 39}V364Q${63.5 + i * 39} 386 ${44 + i * 39} 364Z`, i % 2 ? '#fff3d6' : '#ff5a4f')).join(''), 10)}
  <g class="sign">${layer(re(64, 262, 272, 58, '#2b1c4a', 12), 10)}<rect x="70" y="268" width="260" height="46" rx="9" fill="none" stroke="#ffd23f" stroke-width="3"/><text x="200" y="305" text-anchor="middle" font-size="41" textLength="236" fill="#ffe27a">${[...sign].map((c, i) => `<tspan class="bulb" style="animation-delay:${i * .12}s">${c}</tspan>`).join('')}</text></g>
  ${re(-400, 556, 1200, 200, INK)}${re(-400, 564, 1200, 200, '#ff8f6b')}${Array.from({ length: 14 }, (_, i) => ln(`M${-60 + i * 40} 564L${-120 + i * 48} 660`, '#d9604f', 4)).join('')}
  <g class="walker far">${(() => { const p = { seed: 123456, name: 'Noor' }; return `<svg x="-60" y="440" width="120" height="150" viewBox="70 40 260 310">${face(p, 2)}</svg>`; })()}</g></svg>`;
}
