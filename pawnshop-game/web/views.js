// Aanzichten van de winkel: zaal, vitrine, opslag en voorgevel. De toonbank zelf staat in scene.js.
const LOOKS = { zaal: 'Winkelzaal', balie: 'Toonbank', vitrine: 'Vitrine', magazijn: 'Opslag', buiten: 'Buiten' };
/** Kleuren van het gekozen thema, met donker hout als standaard. */
function decor() {
  const T = THEMES[using('th')], base = using('th') === 'klassiek', w = T.w || WALLS[S.wall].c, wood = base ? ['#8a3527', '#64221b', '#b5523a'] : [T.top[1], T.top[2], T.top[0]];
  const total = 5 + S.up.bord + PANDEN[S.pand].cust, prog = 1 - S.left / total, k = SKY[Math.max(0, Math.min(3, Math.floor(prog * 3.99)))];
  return { T, base, w, wood, sky: T.sky || k, k, night: prog >= .75, view: T.view || (S.at !== 'thuis' ? S.at : null) };
}
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const outsideView = (d, box) => `<svg x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" viewBox="122 50 156 200" preserveAspectRatio="xMidYMax slice"><rect x="0" y="-100" width="400" height="500" fill="url(#vsky)"/>${d.view ? VIEWS[d.view]() : `<g transform="translate(60 84) scale(.95)">${skyline(d.k[2])}${buildings.map(a => re(a[0], a[1], 6, 8, '#ffe27a', 1)).join('')}</g>${re(122, 236, 156, 44, d.k[3])}`}</svg>`;
/** Een klant van top tot teen; x,y = tussen de voeten, h = lengte. */
function figure(seed, x, y, h, cls = '') {
  const p = { seed, name: FIRST[seed % FIRST.length] }, s = h / 100, c = ['#33294d', '#1f4d7a', '#5a3a2c', '#3b3550'][seed % 4];
  return `<g transform="translate(${x} ${y}) scale(${s})">${el(0, 0, 25, 5, '#1c123044')}<g class="${cls}" style="animation-delay:-${seed % 7}s">${layer(re(-13, -34, 11, 32, c, 2) + re(2, -34, 11, 32, c, 2) + re(-17, -5, 15, 7, '#fff3d6', 3) + re(2, -5, 15, 7, '#fff3d6', 3), 5)}<svg x="-31" y="-104" width="62" height="74" viewBox="70 40 260 310">${face(p, 1)}</svg></g></g>`;
}
const tapItem = (it, x, y, s, extra = '') => `<g class="tap" role="button" tabindex="0" aria-label="${D(it).n}, ${eur(it.shown ? tagPrice(it) : worth(it))}" data-a="goto" data-v="${it.uid}">${re(x, y, s, s, 'transparent')}<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="-6 -6 112 112">${D(it).art}</svg>${extra}</g>`;
const priceCard = (it, x, y, w = 44) => { const h = w * .32; return re(x - w / 2 - 2, y - 2, w + 4, h + 4, INK, 4) + re(x - w / 2, y, w, h, '#ffd23f', 2) + `<text x="${x}" y="${y + h * .8}" text-anchor="middle" font-size="${(w * .26).toFixed(1)}" font-weight="900" fill="${INK}">${eur(tagPrice(it))}</text>`; };
const viewBoxed = (label, defs, body) => `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax meet" role="group" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;

/* ---------- de winkelzaal, in perspectief ---------- */
function roomSvg() {
  const d = decor(), { T, w, wood } = d, zf = [2.5, 3, 3.6, 4.4][S.pand], f = n => +n.toFixed(1);
  const Q = (x, y, z) => [f(200 + x * 4 / z), f(132 + y * 4 / z)], quad = (a, c) => pt('M' + a.map(p => p.join(' ')).join('L') + 'Z', c);
  /** Vlak op een zijwand (x vast) of een liggend vlak (y vast). */
  const side = (x, y1, y2, z1, z2, c) => quad([Q(x, y1, z1), Q(x, y1, z2), Q(x, y2, z2), Q(x, y2, z1)], c), flat = (y, x1, x2, z1, z2, c) => quad([Q(x1, y, z1), Q(x2, y, z1), Q(x2, y, z2), Q(x1, y, z2)], c);
  const line = (a, b, c, wd) => ln(`M${a.join(' ')}L${b.join(' ')}`, c, wd), near = .55, [fx, fy] = Q(-60, -38, zf), [gx, gy] = Q(60, 47, zf), fw = gx - fx, fh = gy - fy;
  const ceil = d.base ? '#f3e3c6' : w[1], floor = d.base ? '#40304a' : T.top[2], bays = [1.05, 1.5, 2.1, 2.9, 3.7, 4.4].filter(z => z < zf - .25).concat(zf - .12);
  const items = showcase().slice(0, 12), n = S.pand ? 3 : 2, slots = [], zAt = i => [1.42, 2.02, 2.95][i] * (S.pand ? 1 : .98);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) slots.push({ s, z: zAt(i), x: 40, y: 31, u: 22 });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) slots.push({ s, z: zAt(i) * 1.13, x: 56, y: 3.500, u: 19 });
  const put = low => slots.map((o, i) => ({ ...o, it: items[i] })).filter(o => o.it && (o.x === 40) === low).sort((a, b) => b.z - a.z).map(o => { const [x, y] = Q(o.s * o.x, o.y, o.z), k = o.u * 4 / o.z; return tapItem(o.it, f(x - k / 2), f(y - k), f(k)); }).join('');
  const wallSide = s => side(s * 60, -38, 47, near, zf, s < 0 ? w[0] : w[1]) +
    bays.slice(0, -1).map((z, i) => { const z2 = bays[i + 1]; return i % 2 && S.pand > 1 ? '' : side(s * 60, -19, 14, z, z2 - .05, INK) + side(s * 60, -18, 13, z + .02, z2 - .07, wood[0]) + side(s * 60, -15, 11, z + .07, z2 - .12, '#ffe2a6') + side(s * 60, -3, -1.500, z + .07, z2 - .12, wood[1]) + side(s * 60, 3, 4.200, z + .07, z2 - .12, wood[1]) + [-3, 3, 11].map((y, r) => [.12, .4, .68].map((q, j) => (i + r + j) % 4 === 3 ? '' : side(s * 60, y - [4, 5.500, 3][(i + j + r) % 3], y, z + (z2 - z) * q + .02, z + (z2 - z) * (q + .18), ['#c9743f', '#2f9ad6', '#e0a52e', '#c2264f', '#5aa87a'][(i * 2 + r + j) % 5])).join('')).join(''); }).join('') +
    // lijsten hoog aan de muur
    Array.from({ length: 9 }, (_, i) => { const z = 1.05 * 1.2 ** i, z2 = z * 1.12; return z2 > zf - .1 ? '' : side(s * 60, -34, -22, z, z2, INK) + side(s * 60, -33, -23, z * 1.012, z2 * .988, ['#e0a52e', '#7a3d1c', '#33294d'][i % 3]) + side(s * 60, -31.500, -24.500, z * 1.03, z2 * .972, ['#8fd8e8', '#fff3d6', '#ff9fb8', '#b6f07a'][(i + (s > 0 ? 2 : 0)) % 4]); }).join('');
  const caseBack = s => flat(33, s * 30, s * 53, .62, zf - .3, '#8f1639') + side(s * 53, 15, 33, .62, zf - .3, '#c2264f') + Array.from({ length: 26 }, (_, i) => 1.02 * 1.055 ** i).filter(z => z < zf - .4).map((z, i) => { const [a, b] = Q(s * (i % 2 ? 48 : 34), 32, z); return el(a, b, f(9 / z), f(4 / z), i % 2 ? '#fff3d6' : '#5a0f2c') + ci(a, f(b - 5 / z), f(4.500 / z), ['#ffd23f', '#e6ecff', '#5cd6ff', '#ffd23f', '#5ee6a0'][i % 5]); }).join('');
  const caseFront = s => side(s * 30, 33, 47, .62, zf - .3, wood[0]) + side(s * 30, 44.500, 47, .62, zf - .3, wood[1]) + bays.slice(0, -1).map((z, i) => side(s * 30, 35.500, 42.500, z + .06, bays[i + 1] - .1, wood[1])).join('') +
    side(s * 30, 14, 33, .62, zf - .3, '#bfeaff22') + flat(14, s * 30, s * 53, .62, zf - .3, '#e6f7ff33') + bays.map(z => z > zf - .3 ? '' : line(Q(s * 30, 14, z), Q(s * 30, 33, z), '#fff3d6', f(7 / z)) + line(Q(s * 30, 14, z), Q(s * 53, 14, z), '#fff3d6', f(5 / z))).join('') +
    line(Q(s * 30, 14, .62), Q(s * 30, 14, zf - .3), INK, 3) + line(Q(s * 30, 33, .62), Q(s * 30, 33, zf - .3), INK, 3) + bays.slice(0, -1).map((z, i) => side(s * 30, 16, 30, z + .15, z + .15 + (bays[i + 1] - z) * .2, '#ffffff40')).join('') + quad([Q(s * 30, 14, zf - .3), Q(s * 53, 14, zf - .3), Q(s * 53, 14.800, zf - .3), Q(s * 30, 14.800, zf - .3)], INK);
  const lamps = [1.1, 1.55, 2.1, 2.8, 3.6].filter(z => z < zf - .2).map(z => [-32, 32].map(x => { const [a, b] = Q(x, -38, z), [p, q] = Q(x * .45, 47, z); return el(a, b, f(18 / z), f(6 / z), '#fff') + el(p, q, f(34 / z), f(9 / z), '#ffffff1f'); }).join('')).join('');
  const fan = z => { const [x, y] = Q(0, -38, z), k = +(1.45 / z).toFixed(3); return `<g transform="translate(${x} ${y}) scale(${k})">${ln('M0 0V26', INK, 5)}<g transform="translate(0 30) scale(1 .24)"><g class="spin">${[0, 72, 144, 216, 288].map(a => `<path d="M6 -7H66Q74 0 66 7H6Z" fill="#5a321a" stroke="${INK}" stroke-width="5" transform="rotate(${a})"/>`).join('')}</g></g>${layer(ci(0, 31, 8, '#7a3d1c') + [-11, 0, 11].map(a => ci(a, 43, 7, '#fff3b8')).join(''), 4)}</g>`; };
  const posts = S.pand ? [1.35, 1.75, 2.3, 3].filter(z => z < zf - .4) : [], post = z => { const [x, y] = Q(-10, 47, z), k = f(4 / z); return `<g transform="translate(${x} ${y}) scale(${k})">${layer(el(0, 0, 6, 1.700, '#ffd23f') + re(-1, -22, 2, 22, '#ffd23f') + ci(0, -23, 2, '#ffd23f'), 2)}</g>`; };
  const rope = posts.slice(0, -1).map((z, i) => { const a = Q(-10, 27, z), b = Q(-10, 27, posts[i + 1]); return `<path d="M${a.join(' ')}Q${f((a[0] + b[0]) / 2)} ${f(Math.max(a[1], b[1]) + 14 / z)} ${b.join(' ')}" fill="none" stroke="#c2264f" stroke-width="${f(9 / z)}" stroke-linecap="round"/>`; }).join('');
  const crowd = Math.min(4, 1 + S.pand + (S.rep > 70 ? 1 : 0)), folk = [[14, 1.8], [-22, 2.4], [12, 2.75], [-20, 3.5]].filter(a => a[1] < zf - .2).slice(0, crowd).map((a, i) => { const [x, y] = Q(a[0], 47, a[1]); return { z: a[1], s: figure(S.day * 977 + i * 5311 + S.pand, x, y, f(46 * 4 / a[1]), 'stroll') }; });
  const actors = [...folk, ...posts.map(z => ({ z, s: post(z) }))].sort((a, b) => b.z - a.z).map(a => a.s).join('');
  const win = [f(fx + fw * .2), f(fy + fh * .3), f(fw * .6), f(fh * .7)];
  return viewBoxed('Je winkelzaal', grad('vsky', d.sky[0], d.sky[1]),
    `<rect x="-900" y="-700" width="2200" height="1400" fill="${ceil}"/>` + flat(47, -60, 60, near, zf, floor) + [-24, -12, 0, 12, 24].map(x => line(Q(x, 47, near), Q(x, 47, zf), '#ffffff14', 3)).join('') + [1.2, 1.6, 2.2, 3].filter(z => z < zf).map(z => line(Q(-60, 47, z), Q(60, 47, z), '#ffffff14', 2)).join('') +
    [-22, 22].map(x => flat(-38, x - 2, x + 2, near, zf, '#1c123022')).join('') + wallSide(-1) + wallSide(1) + lamps +
    re(fx, fy, fw, fh, d.base ? '#ffe2b0' : w[0]) + re(win[0] - 5, win[1] - 5, win[2] + 10, win[3] + 5, INK, 3) + outsideView(d, win) + re(f(win[0] + win[2] / 2 - 2.500), win[1], 5, win[3], INK) + ci(f(win[0] + win[2] / 2 - 7), f(win[1] + win[3] * .6), 2.500, '#ffd23f') + ci(f(win[0] + win[2] / 2 + 7), f(win[1] + win[3] * .6), 2.500, '#ffd23f') +
    layer(re(f(fx + fw * .17), f(fy + fh * .06), f(fw * .66), f(fh * .17), '#2b1c4a', 3), 3) + `<text x="200" y="${f(fy + fh * .19)}" text-anchor="middle" font-size="${f(fh * .125)}" textLength="${f(fw * .58)}" lengthAdjust="spacingAndGlyphs" fill="#ffe27a" style="font-family:Lilita,sans-serif">DE LOMMERD</text>` +
    [[[-60, -38], [-60, 47]], [[60, -38], [60, 47]]].map(a => line(Q(...a[0], zf), Q(...a[1], zf), INK, 3)).join('') + [[-60, -38], [60, -38], [-60, 47], [60, 47]].map(a => line(Q(...a, near), Q(...a, zf), INK, 3)).join('') + line(Q(-60, -38, zf), Q(60, -38, zf), INK, 3) + line(Q(-60, 47, zf), Q(60, 47, zf), INK, 3) +
    (S.pand > 1 ? fan(3) : '') + (S.pand ? fan(2) : '') + fan(1.28) + put(false) + [-1, 1].map(caseBack).join('') + [-1, 1].map(caseFront).join('') + put(true) + rope + actors +
    (T.fall ? Array.from({ length: 12 }, (_, i) => `<g transform="translate(${-20 + i * 38} 0)"><g class="fall ${T.fall === 'bubble' || T.fall === 'ghost' ? 'rise' : ''}" style="animation-delay:-${i * 1.7 % 9}s;animation-duration:${8 + i % 4}s"><g transform="translate(0 ${(i * 67) % 230})">${FALL[T.fall]()}</g></g></g>`).join('') : '') + `<g transform="translate(212 252) scale(.95)">${cat()}</g>`);
}

/* ---------- de vitrine van dichtbij ---------- */
function vitrineSvg() {
  const d = decor(), all = showcase().slice(0, 12), cap = Math.min(12, showCap()), cols = cap > 6 ? 4 : cap > 4 ? 3 : 2, rows = Math.ceil(cap / cols), cw = 332 / cols, rh = 222 / rows, s = Math.min(cw - 14, rh - 30);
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
const VIEW = { zaal: roomSvg, vitrine: vitrineSvg, magazijn: magazijnSvg, buiten: buitenSvg };
const viewNav = look => { const ks = Object.keys(LOOKS); return `<div class="views${look === 'balie' && S.c ? ' slim' : ''}">${btn('view', '‹', { v: 'prev' })}<span><b>${LOOKS[look]}</b><i>${ks.map(k => `<u class="${k === look ? 'on' : ''}"></u>`).join('')}</i></span>${btn('view', '›', { v: 'next' })}</div>`; };
