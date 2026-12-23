// Aanzichten van de winkel: zaal, vitrine, opslag en voorgevel. De toonbank zelf staat in scene.js.
const LOOKS = { zaal: 'Winkelzaal', balie: 'Toonbank', vitrine: 'Vitrine', muur: 'Muur en vloer', magazijn: 'Opslag', buiten: 'Buiten' };
/** Kleuren van het gekozen thema, met donker hout als standaard. */
function decor() {
  const T = THEMES[using('th')], base = using('th') === 'klassiek', w = T.w || WALLS[S.wall].c, wood = base ? ['#8a3527', '#64221b', '#b5523a'] : [T.top[1], T.top[2], T.top[0]];
  const total = 5 + S.up.bord + PANDEN[S.pand].cust, prog = 1 - S.left / total, k = SKY[Math.max(0, Math.min(3, Math.floor(prog * 3.99)))];
  return { T, base, w, wood, sky: T.sky || k, k, night: prog >= .75, view: T.view || (S.at !== 'thuis' ? S.at : null) };
}
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const outsideView = (d, box) => `<svg x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" viewBox="122 50 156 200" preserveAspectRatio="xMidYMax slice"><rect x="0" y="-100" width="400" height="500" fill="url(#vsky)"/>${d.view ? VIEWS[d.view]() : `<g transform="translate(60 84) scale(.95)">${skyline(d.k[2])}${buildings.map(a => re(a[0], a[1], 6, 8, '#ffe27a', 1)).join('')}</g>${re(122, 236, 156, 44, d.k[3])}`}</svg>`;
const tapItem = (it, x, y, s, extra = '') => `<g class="tap" role="button" tabindex="0" aria-label="${D(it).n}, ${eur(it.shown ? tagPrice(it) : worth(it))}" data-a="goto" data-v="${it.uid}">${re(x, y, s, s, 'transparent')}<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="-6 -6 112 112">${D(it).art}</svg>${extra}</g>`;
const priceCard = (it, x, y, w = 44) => { const h = w * .32; return re(x - w / 2 - 2, y - 2, w + 4, h + 4, INK, 4) + re(x - w / 2, y, w, h, '#ffd23f', 2) + `<text x="${x}" y="${y + h * .8}" text-anchor="middle" font-size="${(w * .26).toFixed(1)}" font-weight="900" fill="${INK}">${eur(tagPrice(it))}</text>`; };
const viewBoxed = (label, defs, body) => `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax meet" role="group" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;

/* ---------- waar hoort iets in de winkel? ---------- */
const HANGS = ['affiche', 'graffiti', 'contract', 'honkbal', 'shirt', 'gitaar', 'egitaar', 'gitaar59', 'viool', 'sabel', 'zwaard', 'musket', 'kruisboog', 'propeller', 'surf', 'skis', 'neon', 'kaart', 'masker', 'lp', 'vertrekbord', 'raampje', 'jack', 'trouwjurk'];
const STANDS = ['fiets', 'step', 'arcade', 'drumstel', 'harnas', 'kanon', 'motor', 'cockpit', 'stoel', 'golf', 'kinderwagen', 'bagageband', 'staartvin', 'trolley', 'aambeeld', 'stofzuiger', 'ballonhond', 'telescoop', 'detector'];
const SMALLS = ['telefoon', 'handheld', 'camera', 'scarabee', 'tand', 'meteoriet', 'meter', 'gebit', 'parfum', 'spin', 'ei', 'adelaar', 'maansteen', 'digitaal', 'kattenbeeld', 'theepot'];
/** muur, vloer, glas (vitrine) of kast */
const spotOf = it => { const d = D(it); return d.cat === 'schilderij' || HANGS.includes(it.id) ? 'muur' : STANDS.includes(it.id) ? 'vloer' : ['sieraad', 'horloge', 'munt', 'kaart'].includes(d.cat) || SMALLS.includes(it.id) ? 'glas' : 'kast'; };

/** Een mens met echte verhoudingen (hoofd ongeveer 1/6 van de lengte). x,y = tussen de voeten, h = lengte. */
function figure(seed, x, y, h, cls = '', back = false) {
  const r = n => Math.floor(seed / n), skin = ['#ffd9b8', '#e8b48c', '#c68a5e', '#8e5a3a', '#6b4128'][seed % 5], hair = ['#33203a', '#7a3d1c', '#e0a52e', '#c9c3d6', '#a8432a', '#1c1230'][r(5) % 6], long = r(3) % 2,
    [c, c2] = [['#4f8fe0', '#3b72bd'], ['#e8604f', '#c44839'], ['#3fae86', '#2f8c6a'], ['#f0b84a', '#d0962c'], ['#8a6fd6', '#6d53b8'], ['#e6e9f5', '#c3c9de'], ['#59617a', '#454c62']][r(7) % 7], leg = ['#33405f', '#4a4458', '#6b563f', '#2b2a3d'][r(11) % 4], dress = long && r(13) % 3 === 0;
  const legs = dress ? pt('M-6 62H-1.500V95H-5.500ZM1.500 62H6V95H2Z', skin) : pt('M-9.500 50H-.4L-1.200 95H-7.500Z', leg) + pt('M.4 50H9.500L7.500 95H1.200Z', leg);
  const body = legs + re(-9, 93.500, 8, 4.500, '#2b2238', 2) + re(1, 93.500, 8, 4.500, '#2b2238', 2) + (long && !back ? pt('M-7.500 6Q-8 -2 0 -2Q8 -2 7.500 6L8.500 23H-8.500Z', hair) : '') + re(-2.800, 13, 5.600, 8, skin) +
    pt('M-10 20.500Q-15.500 21.500 -16 30L-15 49H-11L-9.500 32Z', c2) + pt('M10 20.500Q15.500 21.500 16 30L15 49H11L9.500 32Z', c2) + ci(-13, 51, 2.500, skin) + ci(13, 51, 2.500, skin) +
    pt(dress ? 'M-10.500 20.500Q0 16.500 10.500 20.500L9 40L13 68H-13L-9 40Z' : 'M-10.500 20.500Q0 16.500 10.500 20.500L10 54H-10Z', c) + el(0, 7.500, 6.300, 7.800, skin);
  const top = back ? (long ? pt('M-7.300 7Q-8 -2 0 -2Q8 -2 7.300 7L8.500 24H-8.500Z', hair) : pt('M-7 8Q-8 -2 0 -2Q8 -2 7 8Q6 14 0 14Q-6 14 -7 8Z', hair)) + (r(17) % 2 ? re(-7, 23, 14, 19, ['#c9743f', '#2ec4a6', '#ff7ab0'][r(2) % 3], 4) + re(-4.500, 32, 9, 7, '#ffffff66', 2) : '')
    : pt('M-7 8Q-8 -2 0 -2Q8 -2 7 8Q5.500 2.500 0 2.500Q-5.500 2.500 -7 8Z', hair) + ci(-2.400, 7.800, .9, INK) + ci(2.400, 7.800, .9, INK) + ln('M-2 11.500Q0 13 2 11.500', INK, .8) + (r(19) % 3 ? '' : ln('M-9 22L9 48', '#7a3d1c', 1.600));
  return `<g transform="translate(${x} ${y}) scale(${(h / 98).toFixed(3)}) translate(0 -97)">${el(0, 97, 14, 2.500, '#1c123044')}<g class="${cls}" style="animation-delay:-${seed % 7}s">${layer(body + top, 3)}</g></g>`;
}
/* ---------- de winkelzaal, in perspectief ----------
   Eén eenheid is ongeveer 3 cm. Ooghoogte ligt op y = 0, de vloer op 52, het plafond op -62. */
function roomSvg() {
  const d = decor(), { T, w, wood } = d, zf = [2.9, 3.4, 4, 4.8][S.pand], f = n => +n.toFixed(1), W = 74, C = 42, B = 64, TOP = 20, DECK = 37, FL = 52, CE = -62, near = .6, ce = zf - .45;
  const Q = (x, y, z) => [f(200 + x * 4 / z), f(138 + y * 4 / z)], quad = (a, c) => pt('M' + a.map(p => p.join(' ')).join('L') + 'Z', c);
  const side = (x, y1, y2, z1, z2, c) => quad([Q(x, y1, z1), Q(x, y1, z2), Q(x, y2, z2), Q(x, y2, z1)], c), flat = (y, x1, x2, z1, z2, c) => quad([Q(x1, y, z1), Q(x2, y, z1), Q(x2, y, z2), Q(x1, y, z2)], c), front = (x1, x2, y1, y2, z, c) => quad([Q(x1, y1, z), Q(x2, y1, z), Q(x2, y2, z), Q(x1, y2, z)], c);
  const line = (a, b, c, wd) => ln(`M${a.join(' ')}L${b.join(' ')}`, c, wd);
  const ceil = d.base ? '#f5ead6' : w[1], floor = d.base ? '#4a3a52' : T.top[2], cuts = [near, 1.45, 2, 2.75, 3.7, 4.8].filter(z => z < zf - .25).concat(zf - .08);
  // plekken, van voor naar achter en om en om links en rechts
  const both = zs => zs.filter(z => z < ce - .12).flatMap(z => [[-1, z], [1, z]]);
  const slots = {
    glas: both([1.42, 1.92, 2.6, 3.5]).map(([s, z]) => ({ s, z, x: 54, y: DECK, u: 15.500 })),
    kast: [13, -4].flatMap(y => both([1.72, 2.36, 3.2, 4.15]).map(([s, z]) => ({ s, z, x: 70, y, u: 15 }))),
    vloer: both([2.15, 3.05]).map(([s, z], i) => ({ s, z: z + i % 2 * .35, x: 32, y: FL, u: 31 })),
    muur: [[1.62, 2.1], [2.2, 2.85], [2.98, 3.85]].filter(a => a[1] < zf).flatMap(a => [[-1, a], [1, a]]).map(([s, a]) => ({ s, a, z: a[0] })).concat([-1, 1].map(s => ({ s, z: zf, far: 1 })))
  };
  const order = { glas: ['glas', 'kast', 'muur', 'vloer'], kast: ['kast', 'glas', 'vloer', 'muur'], vloer: ['vloer', 'kast', 'glas', 'muur'], muur: ['muur', 'kast', 'glas', 'vloer'] }, used = { glas: [], kast: [], vloer: [], muur: [] };
  for (const k of ['muur', 'vloer', 'glas', 'kast']) for (const it of showcase()) if (spotOf(it) === k) { const to = order[k].find(q => used[q].length < slots[q].length); if (to) used[to].push({ ...slots[to][used[to].length], it }); }
  const stand = o => { const [x, y] = Q(o.s * o.x, o.y, o.z), k = o.u * 4 / o.z; return el(x, y, f(k * .42), f(k * .07), '#1c12302e') + tapItem(o.it, f(x - k / 2), f(y - k * .95), f(k)); };
  const row = k => used[k].slice().sort((a, b) => b.z - a.z).map(stand).join('');
  /** Hangt een werk plat tegen de zijmuur, meebuigend met het perspectief. */
  const hang = o => {
    const tap = (m, sh) => `<g class="tap" role="button" tabindex="0" aria-label="${D(o.it).n}, ${eur(tagPrice(o.it))}" data-a="goto" data-v="${o.it.uid}"><g transform="matrix(${m.map(n => n.toFixed(4)).join(' ')})">${sh}${D(o.it).art}</g></g>`, shade = D(o.it).cat === 'schilderij' ? re(9, 15, 88, 80, '#1c123033', 3) : '';
    if (o.far) { const k = 27 * 4 / zf, [x, y] = Q(o.s * 51, -40, zf); return tap([k / 100, 0, 0, k / 100, x - k / 2, y], shade); }
    const zl = o.s < 0 ? o.a[0] : o.a[1], zr = o.s < 0 ? o.a[1] : o.a[0], a = Q(o.s * W, -54, zl), b = Q(o.s * W, -54, zr), a2 = Q(o.s * W, -25, zl), b2 = Q(o.s * W, -25, zr), mt = (a[1] + a2[1]) / 2, mb = (b[1] + b2[1]) / 2, h = ((a2[1] - a[1]) + (b2[1] - b[1])) / 2, ww = b[0] - a[0];
    return tap([ww / 100, (mb - mt) / 100, 0, h / 100, a[0], mt - h / 2], shade);
  };
  const wallSide = s => side(s * W, CE, FL, near, zf, s < 0 ? w[0] : w[1]) + side(s * W, CE, CE + 3, near, zf, wood[0]) +
    cuts.slice(0, -1).map((z, i) => { const a = z + .05, b = cuts[i + 1] - .05; return side(s * W, -23, FL, a, b, INK) + side(s * W, -22, FL, a + .015, b - .015, wood[0]) + side(s * W, -19.500, 15, a + .06, b - .06, d.base ? '#ffe9bd' : '#fff1d2') + side(s * W, -19.500, -17, a + .06, b - .06, '#fffbe6') + [[-4, 7, .14], [-4, 4, .42], [-4, 9, .62], [13, 9, .1], [13, 5, .36], [13, 11, .7]].map(([y, h, q], j) => side(s * W, y - h - (i + j) % 3, y, a + (b - a) * q, a + (b - a) * (q + .15), d.base ? '#f3d69f' : '#efdcb4')).join('') + side(s * W, -4, -2.600, a + .06, b - .06, wood[1]) + side(s * W, 13, 15, a + .06, b - .06, wood[1]); }).join('');
  const caseBack = s => side(s * B, TOP, DECK, near, ce, '#c4d8ea') + flat(DECK, s * C, s * B, near, ce, '#eef5fc');
  const ribs = cuts.filter(z => z < ce - .1 && z > near).concat(ce), caseFront = s => side(s * C, DECK, FL, near, ce, wood[0]) + side(s * C, 49.500, FL, near, ce, wood[1]) + [near, ...ribs].slice(0, -1).map((z, i) => side(s * C, DECK + 3.500, 47, z + .08, [near, ...ribs][i + 1] - .08, wood[1])).join('') +
    side(s * C, TOP, DECK, near, ce, '#bfe6ff26') + flat(TOP, s * C, s * B, near, ce, '#ffffff1f') + ribs.map(z => line(Q(s * C, TOP, z), Q(s * C, DECK, z), '#7a88a4', f(5 / z)) + line(Q(s * C, TOP, z), Q(s * B, TOP, z), '#7a88a4', f(4 / z))).join('') +
    line(Q(s * C, TOP, near), Q(s * C, TOP, ce), INK, 4) + line(Q(s * C, TOP, near), Q(s * C, TOP, ce), '#e6ecff', 1.500) + line(Q(s * C, DECK, near), Q(s * C, DECK, ce), INK, 3) + line(Q(s * C, FL, near), Q(s * C, FL, ce), INK, 2.500) + line(Q(s * B, TOP, near), Q(s * B, TOP, ce), INK, 2) + line(Q(s * C, TOP, ce), Q(s * C, FL, ce), INK, 2);
  const lamps = [1.7, 2.3, 3.1, 4.2].filter(z => z < zf - .1).map(z => [-45, 45].map(x => { const [a, b] = Q(x, CE, z); return el(a, b, f(16 / z), f(5 / z), '#fff'); }).join('')).join('');
  const fan = z => { const [x, y] = Q(0, CE, z); return `<g transform="translate(${x} ${y}) scale(${(1.15 / z).toFixed(3)})">${ln('M0 0V34', INK, 5)}<g transform="translate(0 38) scale(1 .22)"><g class="spin">${[0, 72, 144, 216, 288].map(a => `<path d="M8 -7H68Q76 0 68 7H8Z" fill="#7a4a2e" stroke="${INK}" stroke-width="5" transform="rotate(${a})"/>`).join('')}</g></g>${layer(ci(0, 39, 8, '#5a321a') + [-10, 0, 10].map(a => ci(a, 50, 6, '#fff3b8')).join(''), 4)}</g>`; };
  const posts = S.pand ? [1.75, 2.4, 3.3].filter(z => z < zf - .4) : [], PX = -7, post = z => { const [x, y] = Q(PX, FL, z), k = 4 / z; return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})">${layer(el(0, 0, 4.500, 1.400, '#e0a52e') + re(-.7, -30, 1.400, 30, '#e0a52e') + ci(0, -31, 1.300, '#ffd23f'), 1.300)}</g>`; };
  const rope = posts.slice(0, -1).map((z, i) => { const a = Q(PX, 23, z), b = Q(PX, 23, posts[i + 1]); return `<path d="M${a.join(' ')}Q${f((a[0] + b[0]) / 2)} ${f(Q(PX, 34, (z + posts[i + 1]) / 2)[1])} ${b.join(' ')}" fill="none" stroke="#c2264f" stroke-width="${f(6 / z)}" stroke-linecap="round"/>`; }).join('');
  // klanten: de een kijkt in een vitrine (rug naar ons), de ander loopt rond
  const crowd = Math.min(5, 2 + S.pand - (S.rep < 30 ? 1 : 0)), folk = [[12, 2.05, 0], [-27, 2.75, 1], [27, 3.15, 1], [8, 3.6, 0], [-19, 4.1, 0]].filter(a => a[1] < zf - .15).slice(0, crowd).map((a, i) => { const seed = S.day * 977 + i * 5311 + S.pand * 13, [x, y] = Q(a[0], FL, a[1]); return { z: a[1], s: figure(seed, x, y, f((55 + seed % 6) * 4 / a[1]), 'stroll', !!a[2]) }; });
  const actors = [...folk, ...posts.map(z => ({ z, s: post(z) })), ...used.vloer.map(o => ({ z: o.z, s: stand(o) }))].sort((a, b) => b.z - a.z).map(a => a.s).join('');
  const [dx, dy] = Q(-25, -17, zf), [ex, ey] = Q(25, FL, zf), win = [dx, dy, f(ex - dx), f(ey - dy)], [sx, sy] = Q(-32, -36, zf), [tx, ty] = Q(32, -21, zf);
  return viewBoxed('Je winkelzaal', grad('vsky', d.sky[0], d.sky[1]),
    `<rect x="-1200" y="-900" width="2800" height="1800" fill="${ceil}"/>` + flat(FL, -W, W, near, zf, floor) + [-28, -14, 0, 14, 28].map(x => line(Q(x, FL, near), Q(x, FL, zf), '#ffffff17', 2)).join('') + [1.15, 1.45, 1.85, 2.4, 3.2, 4.2].filter(z => z < zf).map(z => line(Q(-W, FL, z), Q(W, FL, z), '#ffffff17', 2)).join('') + lamps + wallSide(-1) + wallSide(1) +
    front(-W, W, CE, FL, zf, d.base ? '#fbe3b8' : w[0]) + front(-W, W, CE, CE + 3, zf, wood[0]) + re(win[0] - 4, win[1] - 4, win[2] + 8, win[3] + 4, INK, 2) + outsideView(d, win) + re(f(win[0] + win[2] / 2 - 1.500), win[1], 3, win[3], INK) + [-4.500, 4.500].map(o => re(f(200 + o - .8), f(win[1] + win[3] * .5), 1.600, 9, '#ffd23f', .8)).join('') +
    layer(re(sx, sy, f(tx - sx), f(ty - sy), '#2b1c4a', 2), 3) + `<text x="200" y="${f(ty - (ty - sy) * .24)}" text-anchor="middle" font-size="${f((ty - sy) * .74)}" textLength="${f((tx - sx) * .86)}" lengthAdjust="spacingAndGlyphs" fill="#ffe27a" style="font-family:Lilita,sans-serif">DE LOMMERD</text>` +
    [-1, 1].flatMap(s => [[s * W, CE, near, zf], [s * W, FL, near, zf]]).map(a => line(Q(a[0], a[1], a[2]), Q(a[0], a[1], a[3]), INK, 2.500)).join('') + [-1, 1].map(s => line(Q(s * W, CE, zf), Q(s * W, FL, zf), INK, 2.500)).join('') + line(Q(-W, CE, zf), Q(W, CE, zf), INK, 2.500) + line(Q(-W, FL, zf), Q(W, FL, zf), INK, 2.500) +
    used.muur.map(hang).join('') + row('kast') + [-1, 1].map(caseBack).join('') + row('glas') + [-1, 1].map(caseFront).join('') + (S.pand > 1 ? fan(3.2) : '') + fan(1.9) + actors + rope +
    (T.fall ? Array.from({ length: 9 }, (_, i) => `<g transform="translate(${-10 + i * 50} 0)"><g class="fall ${T.fall === 'bubble' || T.fall === 'ghost' ? 'rise' : ''}" style="animation-delay:-${i * 1.7 % 9}s;animation-duration:${8 + i % 4}s"><g transform="translate(0 ${(i * 67) % 230}) scale(.6)">${FALL[T.fall]()}</g></g></g>`).join('') : '') + `<g transform="translate(222 268) scale(.5)">${cat()}</g>`).replace('class="scene"', 'class="scene room"');
}

/* ---------- de vitrine van dichtbij ---------- */
function vitrineSvg() {
  const d = decor(), all = showcase().filter(i => !['muur', 'vloer'].includes(spotOf(i))), cap = Math.max(all.length, Math.min(8, showCap() - showcase().length + all.length)), cols = cap > 15 ? 6 : cap > 12 ? 5 : cap > 6 ? 4 : cap > 4 ? 3 : 2, rows = Math.max(1, Math.ceil(cap / cols)), cw = 332 / cols, rh = 222 / rows, s = Math.min(cw - 10, rh - 30, 96);
  let body = '';
  for (let r = 0; r < rows; r++) {
    const y = 40 + (r + 1) * rh;
    body += re(34, y - 6, 332, 7, '#d9f8ffcc') + re(34, y + 1, 332, 3, '#5fb8d4');
    for (let c = 0; c < cols && r * cols + c < cap; c++) { const it = all[r * cols + c], x = 34 + cw * (c + .5); body += el(x, y - 6, s * .42, 5, '#1c123044') + (it ? tapItem(it, x - s / 2, y - 6 - s - 9, s, priceCard(it, x, y - 14, Math.min(58, cw - 12))) : layer(pt(`M${x - 22} ${y - 8}Q${x - 26} ${y - 26} ${x - 12} ${y - 22}Q${x} ${y - 28} ${x + 12} ${y - 22}Q${x + 26} ${y - 26} ${x + 22} ${y - 8}Z`, '#e0486a'), 4)); }
  }
  return viewBoxed('Je vitrine van dichtbij', grad('velvet', '#8f1639', '#5a0f2c') + grad('led', '#fff6cc', '#fff6cc00'),
    `<rect x="-600" y="-500" width="1600" height="1000" fill="${d.w[0]}"/>` + layer(re(16, 14, 368, 330, d.wood[0], 6), 8) + re(16, 14, 368, 16, d.wood[2], 6) + layer(re(34, 34, 332, 232, 'url(#velvet)', 2), 6) + re(34, 34, 332, 70, 'url(#led)') + body +
    `<g pointer-events="none">${pt('M60 34H120L34 230V90Z', '#ffffff1c') + pt('M150 34H172L34 266V262Z', '#ffffff14') + pt('M366 130V190L300 266H250Z', '#ffffff14')}</g>` + layer(re(236, 284, 120, 24, d.wood[1], 4) + re(284, 291, 24, 9, '#ffd23f', 3), 5));
}

/* ---------- de opslagkamer ---------- */
function magazijnSvg() {
  const its = storage().filter(i => !D(i).card), show = its.slice(0, 12), more = its.length - show.length, box = (x, y, s, c = '#d9a05a') => layer(re(x, y, s, s * .72, c, 2) + re(x + s * .4, y, s * .2, s * .72, '#fff3d6aa') + re(x, y, s, s * .14, '#b87a38', 2), 4);
  const spots = []; for (const y of [102, 182, 262]) for (const x of [26, 88, 150, 212]) spots.push([x, y]);
  const rack = [102, 182, 262].map(y => layer(re(16, y, 262, 9, '#7a88a4'), 5)).join('');
  return viewBoxed('Je opslagkamer', grad('bulb', '#fff2b0aa', '#fff2b000'),
    `<rect x="-600" y="-500" width="1600" height="1000" fill="#5b6bb5"/>` + Array.from({ length: 14 }, (_, r) => ln(`M-600 ${-190 + r * 34}H1000`, '#5061a8', 3) + Array.from({ length: 26 }, (_, i) => ln(`M${-600 + i * 62 + r % 2 * 31} ${-190 + r * 34}v34`, '#5061a8', 3)).join('')).join('') + re(-600, 286, 1600, 300, '#33294d') + re(-600, 286, 1600, 5, INK) +
    pt('M200 20L40 300H360Z', 'url(#bulb)') + ln('M200 -400V8', INK, 4) + layer(ci(200, 18, 10, '#fff2b0'), 5) + layer(re(14, 26, 9, 268, '#59617a') + re(271, 26, 9, 268, '#59617a'), 5) + rack +
    spots.map(([x, y], i) => show[i] ? tapItem(show[i], x, y - 58, 56) : i < 12 && (i * 7 + S.day) % 5 < 2 ? box(x + 6, y - 32, 44, i % 3 ? '#d9a05a' : '#c98a4a') : '').join('') +
    (more > 0 ? layer(re(222, 30, 48, 24, '#ffd23f', 12), 4) + `<text x="246" y="47" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">+${more}</text>` : '') +
    // de kluis met panden
    layer(re(292, 150, 86, 136, '#98a3bd', 6) + re(300, 158, 70, 116, '#7a88a4', 4), 7) + layer(ci(335, 208, 19, '#cfd6e6'), 5) + ln('M335 193V223M320 208H350', INK, 4) + ci(335, 208, 5, '#ffd23f') + `<text x="335" y="261" text-anchor="middle" font-size="13" font-weight="900" fill="${INK}">${S.pawns.length} in pand</text>` + box(300, 106, 58) + box(312, 74, 42, '#c98a4a') + `<g transform="translate(238 264) scale(.72)">${cat()}</g>` +
    (its.length ? '' : `<text x="147" y="150" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">Nog helemaal leeg</text>`));
}

/* ---------- de voorgevel ---------- */
function buitenSvg() {
  const d = decor(), P = S.pand, wall = d.base ? ['#c9573a', '#d8784a', '#a8384a', '#f0d9a8'][P] : d.w[0], wall2 = d.base ? ['#b54a30', '#c4683c', '#962f40', '#e0c48c'][P] : d.w[1], awn = DECO[P].awn || '#2ec4a6', name = (S.at === 'thuis' ? 'De Lommerd' : STORES[S.at].n).toUpperCase(), its = showcase().slice(0, 6);
  const upper = [54, 122, 214, 282].map((x, i) => layer(re(x, -50, 46, 66, (i + S.day) % 3 ? '#ffe27a' : '#8fd8e8', P > 1 ? 20 : 3), 6) + ln(`M${x + 23} -50V16M${x} -18H${x + 46}`, INK, 3)).join('');
  return viewBoxed('Je winkel van buiten', grad('vsky', d.sky[0], d.sky[1]),
    `<rect x="-600" y="-700" width="1600" height="1200" fill="url(#vsky)"/>` + `<g class="cloud">${el(60, -120, 60, 13, '#ffffff88')}</g>` + [-330, 380].map(x => `<svg x="${x}" y="-150" width="350" height="430" viewBox="122 14 156 262" preserveAspectRatio="xMidYMax slice">${d.view ? VIEWS[d.view]() : `<g transform="translate(60 84)">${skyline(d.k[2])}</g>`}</svg>`).join('') +
    layer(re(24, -92, 352, 380, wall, 3), 9) + Array.from({ length: 9 }, (_, r) => ln(`M28 ${-76 + r * 40}h30M330 ${-60 + r * 40}h34`, wall2, 6)).join('') + layer(P > 1 ? pt('M12 -90L60 -150H340L388 -90Z', '#4b3a8f') : re(12, -106, 376, 20, wall2, 3), 8) + upper +
    layer(re(40, 92, 206, 158, 'url(#shopglow)', 3) + re(266, 92, 92, 196, d.wood[0], 3), 8) + re(278, 106, 68, 116, INK, 3) + re(282, 110, 60, 108, '#ffe9a8', 2) + layer(re(290, 146, 44, 22, '#5ee6a0', 3), 3) + `<text x="312" y="162" text-anchor="middle" font-size="13" font-weight="900" fill="${INK}">OPEN</text>` + ci(276, 236, 4, '#ffd23f') +
    re(40, 164, 206, 5, d.wood[1]) + (its.length ? its : ['vaas', 'gitaar', 'klok'].map(i => null)).map((it, i) => it ? tapItem(it, 48 + i % 3 * 66, i < 3 ? 186 : 104, 58) : '').join('') + (its.length ? '' : `<text x="143" y="214" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">Lege etalage</text>`) + `<g pointer-events="none">${pt('M60 92H96L50 250H40V170Z', '#ffffff44') + pt('M150 92H166L120 250H104Z', '#ffffff33')}</g>` + layer(re(34, 250, 218, 36, d.wood[1], 2), 6) +
    layer(Array.from({ length: 9 }, (_, i) => pt(`M${28 + i * 38.200} 62H${66.200 + i * 38.200}V88Q${47 + i * 38.200} 106 ${28 + i * 38.200} 88Z`, i % 2 ? '#fff3d6' : awn)).join(''), 7) + layer(re(44, 26, 312, 40, '#2b1c4a', 8), 7) + `<text class="bulb" x="200" y="56" text-anchor="middle" font-size="28" textLength="${Math.min(280, name.length * 19)}" lengthAdjust="spacingAndGlyphs" fill="#ffe27a" style="font-family:Lilita,sans-serif">${name}</text>` +
    // drie gouden bollen: het oude teken van een pandjeshuis
    ln('M376 34H396M396 34V48', INK, 5) + layer(ci(386, 58, 9, '#ffd23f') + ci(404, 58, 9, '#ffd23f') + ci(395, 74, 9, '#ffd23f'), 5) +
    re(-600, 286, 1600, 300, INK) + re(-600, 290, 1600, 300, '#a9a0c4') + Array.from({ length: 30 }, (_, i) => ln(`M${-560 + i * 60} 290L${-600 + i * 62} 330`, '#8f86ad', 3)).join('') + `<g class="walker front">${figure(S.day * 31 + 7, 0, 318, 104)}</g>` + (S.pand ? `<g class="walker front b">${figure(S.day * 57 + 12, 0, 324, 112)}</g>` : '') + `<g transform="translate(246 246) scale(.62)">${cat()}</g>`).replace('</defs>', grad('shopglow', '#fff2b0', '#ffb45e') + '</defs>');
}
/* ---------- de muur met schilderijen, instrumenten en wapens ---------- */
function muurSvg() {
  const d = decor(), all = showcase().filter(i => spotOf(i) === 'muur'), big = showcase().filter(i => spotOf(i) === 'vloer'), bs = Math.min(92, 356 / Math.max(1, big.length) - 8), n = Math.max(all.length, 3), cols = n > 12 ? 6 : n > 8 ? 5 : n > 6 ? 4 : n > 4 ? 3 : n > 3 ? 2 : 3, rows = Math.ceil(n / cols), cw = 356 / cols, rh = (big.length ? 132 : 236) / rows, fy = big.length ? 250 : 272, s = Math.min(cw - 12, rh - 30, 132);
  const lamp = x => layer(ln(`M${x} 4V14`, '#7a88a4', 3) + pt(`M${x - 12} 26L${x - 7} 14H${x + 7}L${x + 12} 26Z`, '#ffd23f'), 4) + pt(`M${x - 12} 27L${x - 62} 250H${x + 62}L${x + 12} 27Z`, 'url(#spot)');
  return viewBoxed('De muur van je winkel', grad('spot', '#fff6cc77', '#fff6cc00'),
    `<rect x="-600" y="-500" width="1600" height="1000" fill="${d.w[0]}"/>` + Array.from({ length: 28 }, (_, i) => re(-600 + i * 58, -500, 29, 1000, d.w[1])).join('') + re(-600, fy, 1600, 240, d.wood[0]) + re(-600, fy, 1600, 9, d.wood[2]) + ln(`M-600 ${fy}H1000`, INK, 4) + Array.from({ length: 16 }, (_, i) => re(-560 + i * 96, fy + 20, 80, 80, d.wood[1], 3)).join('') + [80, 200, 320].map(lamp).join('') +
    Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), x = 200 + (i % cols - (inRow - 1) / 2) * cw, y = 30 + r * rh + (rh - s - 26) / 2, it = all[i]; return it ? `${D(it).cat === 'schilderij' ? `<rect x="${x - s / 2 + 8}" y="${y + s * .13}" width="${s - 10}" height="${s * .8}" rx="4" fill="#1c123022"/>` : ''}` + tapItem(it, x - s / 2, y, s, priceCard(it, x, y + s + 3, Math.min(60, cw - 12))) : `<rect x="${x - s / 2 + 8}" y="${y + 8}" width="${s - 16}" height="${s - 24}" rx="4" fill="none" stroke="#ffffff77" stroke-width="3" stroke-dasharray="8 7"/>` + ci(x, y + 2, 3, INK); }).join('') +
    big.map((it, i) => { const x = 200 + (i - (big.length - 1) / 2) * (bs + 8); return el(x, fy, bs * .42, 6, '#1c123055') + tapItem(it, x - bs / 2, fy + 2 - bs, bs, priceCard(it, x, fy - 12, Math.min(60, bs - 6))); }).join('') +
    (all.length || big.length ? '' : `<text x="200" y="264" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">Hier hangen schilderijen, gitaren en zwaarden</text>`));
}
const VIEW = { muur: muurSvg, zaal: roomSvg, vitrine: vitrineSvg, magazijn: magazijnSvg, buiten: buitenSvg };
const viewNav = look => { const ks = Object.keys(LOOKS); return `<div class="views${look === 'balie' && S.c ? ' slim' : ''}">${btn('view', '‹', { v: 'prev' })}<span><b>${LOOKS[look]}</b><i>${ks.map(k => `<u class="${k === look ? 'on' : ''}"></u>`).join('')}</i></span>${btn('view', '›', { v: 'next' })}</div>`; };
