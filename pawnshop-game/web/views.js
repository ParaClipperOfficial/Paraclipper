// Aanzichten van de winkel: zaal, vitrine, opslag en voorgevel. De toonbank zelf staat in scene.js.
const LOOKS = { zaal: 'Winkelzaal', balie: 'Toonbank', vitrine: 'Vitrine', muur: 'Aan de muur', magazijn: 'Opslag', buiten: 'Buiten' };
const shopName = () => (S.at === 'thuis' ? 'De Lommerd' : STORES[S.at].n).toUpperCase();
/** Kleuren van het gekozen thema, met donker hout als standaard. */
function decor() {
  const T = THEMES[using('th')], base = using('th') === 'klassiek', L = place(), far = away(), own = far || base, w = far ? L.w : T.w || WALLS[S.wall].c, wood = own ? L.wood : [T.top[1], T.top[2], T.top[0]];
  const total = custMax(), prog = 1 - S.left / total, k = SKY[Math.max(0, Math.min(3, Math.floor(prog * 3.99)))];
  return { T, L, far, base: own, w, wood, ceil: own ? L.ceil : w[1], floor: own ? L.floor : T.top[2], back: own ? L.back : w[0], sky: far && L.night ? ['#241a4d', '#8a3f86'] : far ? k : T.sky || k, k, night: prog >= .75, view: far ? S.at : T.view };
}
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const outsideView = (d, box) => `<svg x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" viewBox="122 50 156 200" preserveAspectRatio="xMidYMax slice"><rect x="0" y="-100" width="400" height="500" fill="url(#vsky)"/>${d.view ? VIEWS[d.view]() : `<g transform="translate(60 84) scale(.95)">${skyline(d.k[2])}${buildings.map(a => re(a[0], a[1], 6, 8, '#ffe27a', 1)).join('')}</g>${re(122, 236, 156, 44, d.k[3])}`}</svg>`;
const tapItem = (it, x, y, s, extra = '') => `<g class="tap" role="button" tabindex="0" aria-label="${D(it).n}, ${eur(it.shown ? tagPrice(it) : worth(it))}" data-a="goto" data-v="${it.uid}">${re(x, y, s, s, 'transparent')}<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="-6 -6 112 112">${D(it).art}</svg>${extra}</g>`;
const priceCard = (it, x, y, w = 44) => { const h = w * .32; return re(x - w / 2 - 2, y - 2, w + 4, h + 4, INK, 4) + re(x - w / 2, y, w, h, '#ffd23f', 2) + `<text x="${x}" y="${y + h * .8}" text-anchor="middle" font-size="${(w * .26).toFixed(1)}" font-weight="900" fill="${INK}">${eur(tagPrice(it))}</text>`; };
const viewBoxed = (label, defs, body) => `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax meet" role="group" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;

/* ---------- waar hoort iets in de winkel? ---------- */
const HANGS = ['affiche', 'graffiti', 'contract', 'shirt', 'gitaar', 'egitaar', 'gitaar59', 'viool', 'sabel', 'zwaard', 'musket', 'kruisboog', 'propeller', 'neon', 'kaart', 'masker'];
/** muur, glas (kleine dingen in de toonbankvitrine) of kast (grote dingen in de wandetalage). Er staat nooit iets in het looppad. */
const spotOf = it => D(it).cat === 'schilderij' || D(it).hang || HANGS.includes(it.id) ? 'muur' : cmOf(it) <= 20 ? 'glas' : 'kast';
/* Getekende maat, afgeleid van de echte centimeters. Iets gedempt, anders zie je een munt naast een fiets niet meer. */
const unitOf = it => 3.1 * cmOf(it) ** .46, relOf = (it, top = 20) => Math.max(.45, Math.min(1, unitOf(it) / top)), bySize = a => [...a].sort((p, q) => cmOf(q) - cmOf(p) || p.uid - q.uid);
/** De kat is altijd maar op één plek tegelijk, en nooit buiten. */
const catAt = () => ['zaal', 'zaal', 'balie', 'zaal', 'magazijn'][(S.day * 2 + S.left) % 5];
const openSign = (x, y, w) => { const h = w * .46; return ln(`M${x} ${y}L${x + w / 2} ${y - w * .22}L${x + w} ${y}`, INK, Math.max(1, w * .04)) + [['sOpen', '#5ee6a0', 'OPEN', INK], ['sDicht', '#e0483f', 'DICHT', '#fff']].map(a => `<g class="${a[0]}">${re(x - w * .04, y - w * .04, w * 1.080, h + w * .08, INK, w * .1) + re(x, y, w, h, a[1], w * .07)}<text x="${x + w / 2}" y="${y + h * .73}" text-anchor="middle" font-size="${(h * .62).toFixed(1)}" font-weight="900" fill="${a[3]}">${a[2]}</text></g>`).join(''); };

function roomSvg() {
  const d = decor(), { T, w, wood } = d, zf = [2.9, 3.4, 4, 4.8][S.pand], f = n => +n.toFixed(1), W = 74, C = 42, B = 64, TOP = 10, DECK = 36, KT = -27, KB = 6, CE = -62, near = .6, ce = zf - .45;
  const Q = (x, y, z) => [f(200 + x * 4 / z), f(138 + y * 4 / z)], quad = (a, c) => pt('M' + a.map(p => p.join(' ')).join('L') + 'Z', c);
  const side = (x, y1, y2, z1, z2, c) => quad([Q(x, y1, z1), Q(x, y1, z2), Q(x, y2, z2), Q(x, y2, z1)], c), flat = (y, x1, x2, z1, z2, c) => quad([Q(x1, y, z1), Q(x2, y, z1), Q(x2, y, z2), Q(x1, y, z2)], c), front = (x1, x2, y1, y2, z, c) => quad([Q(x1, y1, z), Q(x2, y1, z), Q(x2, y2, z), Q(x1, y2, z)], c);
  const line = (a, b, c, wd) => ln(`M${a.join(' ')}L${b.join(' ')}`, c, wd);
  const { ceil, floor, L } = d, h = { Q, side, flat, line, zf };
  /* Vakken: elke wand is verdeeld in n vakken, van voor (a) naar achter (b), in pixels vanaf het midden.
     Een ding krijgt de grootste maat die helemaal binnen de schuine randen van zijn vak past. */
  const cells = (from, to, n) => Array.from({ length: n }, (_, i) => { const r = (to / from) ** (1 / n), a = from * r ** i, b = a * r; return { a, b, c: (a + b) / 2 }; });
  const glass = cells(188, C * 4 / ce, [2, 3, 3, 4][S.pand]), closet = cells(190, W * 4 / (zf - .08), [1, 2, 2, 3][S.pand]);
  const put = { muur: [], kast: [], glas: [] }, shelves = [], its = { muur: [], kast: [], glas: [] }; for (const it of bySize(showcase())) its[spotOf(it)].push(it);
  const bays = closet.flatMap(o => [{ ...o, s: -1, its: [], n: 0 }, { ...o, s: 1, its: [], n: 0 }]);
  while (its.kast.length > bays.length * 4 && cmOf(its.kast.at(-1)) < 62) its.glas.unshift(its.kast.pop());
  // wandetalages: het grootste krijgt een eigen kast, de rest verdeelt zich over de planken
  for (const it of its.kast) { const b = bays.reduce((p, q) => q.n < p.n ? q : p); b.its.push(it); b.n += cmOf(it) >= 90 ? 3 : 1; }
  for (const b of bays) {
    const two = b.its.length > 2, low = two ? Math.ceil(b.its.length / 2) : b.its.length, mid = KT + (KB - KT) * (two && cmOf(b.its[0]) >= 90 ? .4 : .5);
    if (two) shelves.push([b, mid]);
    [[b.its.slice(0, low), two ? mid + 1 : KT + 2, KB - 2.500], [b.its.slice(low), KT + 2, mid]].forEach(([row, up, base]) => {
      const sum = row.reduce((a, i) => a + unitOf(i), 0), span = (b.a - b.b) * .93; let cur = b.a - (b.a - b.b) * .035;
      for (const it of row) { const seg = span * unitOf(it) / sum, X = cur - seg / 2, h = (base - up) / W, k = Math.min(unitOf(it) * X / W, seg * .97, h * X / (1 + h / 2) * .96); put.kast.push({ it, x: 200 + b.s * X, y: 138 + base / W * (base > 0 ? X - k / 2 : X), k }); cur -= seg; }
    });
  }
  // toonbankvitrines: kleine dingen op ware grootte, de allerkleinste twee rijen dik
  const lanes = [[], []]; { const tiny = its.glas.filter(isTiny), rest = its.glas.filter(i => !isTiny(i)).reverse(), g = []; for (let i = 0; i < tiny.length; i += 2) g.push(tiny.slice(i, i + 2)); rest.forEach(i => g.push([i])); g.forEach((a, i) => lanes[i % 2].push(a)); }
  lanes.forEach((lane, n) => {
    const s = n ? 1 : -1, end = 53 * 4 / ce + 2; let out, f = 1;
    for (; f > .15; f *= .94) { let cur = 185; out = []; for (const g of lane) { const x0 = isTiny(g[0]) ? 47.500 : 53, u = Math.min(21, Math.max(...g.map(unitOf))) * f, X = cur / (1 + u / 2 / x0); g.forEach((it, i) => { const x = isTiny(it) ? i ? 59 : 47.500 : 53, k = Math.min(21, unitOf(it)) * f * X / x; out.push({ it, x: 200 + s * X, y: 138 + (DECK - .6) * X / x, k }); }); cur = X * (1 - u / 2 / x0) - u * .3 * X / x0; } if (cur >= end) break; }
    put.glas.push(...out.reverse());
  });
  // muur: schilderijen, instrumenten en wapens
  const halls = [its.muur.filter((_, i) => i % 2 === 0), its.muur.filter((_, i) => i % 2)];
  for (let r = 1; r < 5; r++) {
    const h = 29 / r, out = []; let ok = true;
    halls.forEach((list, n) => { const cur = Array(r).fill(190); list.forEach((it, i) => { const c = i % r, a = h * .94 / 2 / W, X1 = cur[c], X2 = X1 * (1 - a) / (1 + a); if (X2 < W * 4 / zf + 2) ok = false; out.push({ s: n ? 1 : -1, it, a: [W * 4 / X1, W * 4 / X2], y0: -59 + c * h + h * .04, y1: -59 + (c + 1) * h - h * .06 }); cur[c] = X2 - X2 * .05; }); });
    put.muur = out; if (ok) break;
  }
  const row = k => put[k].map(o => el(f(o.x), f(o.y - 1), f(o.k * .4), f(o.k * .07), '#1c123033') + tapItem(o.it, f(o.x - o.k / 2), f(o.y - o.k), f(o.k))).join('');
  /** Hangt een werk plat tegen de zijmuur, meebuigend met het perspectief. */
  const hang = o => {
    const framed = D(o.it).cat === 'schilderij', shade = framed ? re(9, 15, 88, 80, '#1c123033', 3) : re(-3, -3, 106, 106, INK, 5) + re(1, 1, 98, 98, wood[0], 3) + re(8, 8, 84, 84, '#fff1d2', 2);
    const tap = (m, sh) => `<g class="tap" role="button" tabindex="0" aria-label="${D(o.it).n}, ${eur(tagPrice(o.it))}" data-a="goto" data-v="${o.it.uid}"><g transform="matrix(${m.map(n => n.toFixed(4)).join(' ')})">${sh}${framed ? D(o.it).art : `<g transform="translate(14 14) scale(.72)">${D(o.it).art}</g>`}</g></g>`;
    const zl = o.s < 0 ? o.a[0] : o.a[1], zr = o.s < 0 ? o.a[1] : o.a[0], a = Q(o.s * W, o.y0, zl), b = Q(o.s * W, o.y0, zr), a2 = Q(o.s * W, o.y1, zl), b2 = Q(o.s * W, o.y1, zr), mt = (a[1] + a2[1]) / 2, mb = (b[1] + b2[1]) / 2, h = ((a2[1] - a[1]) + (b2[1] - b[1])) / 2, ww = b[0] - a[0];
    return tap([ww / 100, (mb - mt) / 100, 0, h / 100, a[0], mt - h / 2], shade);
  };
  const wallSide = s => side(s * W, CE, FL, near, zf, s < 0 ? w[0] : w[1]) + L.wall(h, s) + side(s * W, CE, CE + 3, near, zf, wood[0]) +
    closet.map(c => { const a = W * 4 / c.a + .02, b = W * 4 / c.b - .02, m = (b - a) * .05; return side(s * W, KT - 1.500, FL, a, b, INK) + side(s * W, KT - .5, FL, a + .015, b - .015, wood[0]) + side(s * W, KT + 1.500, KB, a + m, b - m, d.base ? '#ffe9bd' : '#fff1d2') + side(s * W, KT + 1.500, KT + 4, a + m, b - m, '#fffdf0') + side(s * W, KB - 2.500, KB, a + m, b - m, wood[2]) + shelves.filter(q => q[0].s === s && q[0].a === c.a).map(q => side(s * W, q[1], q[1] + 1.300, a + m, b - m, wood[2])).join(''); }).join('');
  const caseBack = s => side(s * B, TOP, DECK, near, ce, '#c4d8ea') + flat(DECK, s * C, s * B, near, ce, '#eef5fc') + flat(DECK, s * 44, s * 62.500, near, ce - .05, '#7c1a3c');
  const ribs = glass.map(c => C * 4 / c.b), caseFront = s => side(s * C, DECK, FL, near, ce, wood[0]) + side(s * C, 49.500, FL, near, ce, wood[1]) + [near, ...ribs].slice(0, -1).map((z, i) => side(s * C, DECK + 3.500, 47, z + .08, [near, ...ribs][i + 1] - .08, wood[1])).join('') +
    side(s * C, TOP, DECK, near, ce, '#bfe6ff26') + flat(TOP, s * C, s * B, near, ce, '#ffffff1f') + ribs.map(z => line(Q(s * C, TOP, z), Q(s * C, DECK, z), '#7a88a4', f(5 / z)) + line(Q(s * C, TOP, z), Q(s * B, TOP, z), '#7a88a4', f(4 / z))).join('') +
    line(Q(s * C, TOP, near), Q(s * C, TOP, ce), INK, 4) + line(Q(s * C, TOP, near), Q(s * C, TOP, ce), '#e6ecff', 1.500) + line(Q(s * C, DECK, near), Q(s * C, DECK, ce), INK, 3) + line(Q(s * C, FL, near), Q(s * C, FL, ce), INK, 2.500) + line(Q(s * B, TOP, near), Q(s * B, TOP, ce), INK, 2) + line(Q(s * C, TOP, ce), Q(s * C, FL, ce), INK, 2);
  const lamps = [1.7, 2.3, 3.1, 4.2].filter(z => z < zf - .1).map(z => [-45, 45].map(x => { const [a, b] = Q(x, CE, z); return el(a, b, f(16 / z), f(5 / z), '#fff'); }).join('')).join('');
  const fan = z => { const [x, y] = Q(0, CE, z); return `<g transform="translate(${x} ${y}) scale(${(1.15 / z).toFixed(3)})">${ln('M0 0V34', INK, 5)}<g transform="translate(0 38) scale(1 .22)"><g class="spin">${[0, 72, 144, 216, 288].map(a => `<path d="M8 -7H68Q76 0 68 7H8Z" fill="#7a4a2e" stroke="${INK}" stroke-width="5" transform="rotate(${a})"/>`).join('')}</g></g>${layer(ci(0, 39, 8, '#5a321a') + [-10, 0, 10].map(a => ci(a, 50, 6, '#fff3b8')).join(''), 4)}</g>`; };
  const name = shopName(), sw = Math.max(32, Math.min(48, name.length * 2.900)), [dx, dy] = Q(-25, -17, zf), [ex, ey] = Q(25, FL, zf), win = [dx, dy, f(ex - dx), f(ey - dy)], [sx, sy] = Q(-sw, -36, zf), [tx, ty] = Q(sw, -21, zf);
  return viewBoxed('Je winkelzaal', grad('vsky', d.sky[0], d.sky[1]),
    `<rect x="-1200" y="-900" width="2800" height="1800" fill="${ceil}"/>` + flat(FL, -W, W, near, zf, floor) + L.fl(h) + L.ce(h) + (L.fan ? lamps : '') + wallSide(-1) + wallSide(1) +
    front(-W, W, CE, FL, zf, d.back) + L.backw(h) + front(-W, W, CE, CE + 3, zf, wood[0]) + re(win[0] - 4, win[1] - 4, win[2] + 8, win[3] + 4, INK, 2) + `<svg x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" viewBox="${win.join(' ')}">${outsideView(d, win)}<g id="mobout"></g>` + [['leafL', win[0], 1], ['leafR', 200, 0]].map(([id, x, l]) => `<g id="${id}" data-w="${f(win[2] / 2)}">${re(x, win[1], f(win[2] / 2), win[3], '#dff4ff3d')}<rect x="${f(x + 1)}" y="${win[1]}" width="${f(win[2] / 2 - 2)}" height="${win[3]}" fill="none" stroke="${INK}" stroke-width="2.500"/>${re(f(l ? 200 - 5 : 200 + 3.500), f(win[1] + win[3] * .5), 1.600, 9, '#ffd23f', .8)}</g>`).join('') + '</svg>' + openSign(f(Q(-49, -8, zf)[0]), Q(-49, -8, zf)[1], f(19 * 4 / zf)) +
    layer(re(sx, sy, f(tx - sx), f(ty - sy), '#2b1c4a', 2), 3) + `<text x="200" y="${f(ty - (ty - sy) * .24)}" text-anchor="middle" font-size="${f((ty - sy) * .74)}" textLength="${f((tx - sx) * .86)}" lengthAdjust="spacingAndGlyphs" fill="#ffe27a" style="font-family:Lilita,sans-serif">${name}</text>` + L.corner(h) +
    [-1, 1].flatMap(s => [[s * W, CE, near, zf], [s * W, FL, near, zf]]).map(a => line(Q(a[0], a[1], a[2]), Q(a[0], a[1], a[3]), INK, 2.500)).join('') + [-1, 1].map(s => line(Q(s * W, CE, zf), Q(s * W, FL, zf), INK, 2.500)).join('') + line(Q(-W, CE, zf), Q(W, CE, zf), INK, 2.500) + line(Q(-W, FL, zf), Q(W, FL, zf), INK, 2.500) +
    put.muur.map(hang).join('') + row('kast') + [-1, 1].map(caseBack).join('') + [-1, 1].map(caseFront).join('') + row('glas') + (catAt() !== 'zaal' ? '' : `<g transform="translate(${f(200 + closet.at(-1).b - 25)} ${f(138 + (closet.at(-1).b - 17) * .2 - 28)}) scale(.41)">${cat()}</g>`) + (L.fan ? fan(1.9) : L.hang(h)) + `<rect class="sDicht" x="-1200" y="-900" width="2800" height="1800" fill="#160d3340" pointer-events="none"/><g id="mob"></g>` +
    (T.fall ? Array.from({ length: 9 }, (_, i) => `<g transform="translate(${-10 + i * 50} 0)"><g class="fall ${T.fall === 'bubble' || T.fall === 'ghost' ? 'rise' : ''}" style="animation-delay:-${i * 1.7 % 9}s;animation-duration:${8 + i % 4}s"><g transform="translate(0 ${(i * 67) % 230}) scale(.6)">${FALL[T.fall]()}</g></g></g>`).join('') : '')).replace('class="scene"', 'class="scene room"');
}

/* ---------- de vitrine van dichtbij ---------- */
function vitrineSvg() {
  const d = decor(), its = bySize(showcase().filter(i => spotOf(i) !== 'muur')), tiny = its.filter(isTiny), all = [...its.filter(i => !isTiny(i)).map(i => [i]), ...tiny.flatMap((_, i) => i % 2 ? [] : [tiny.slice(i, i + 2)])], cap = Math.max(all.length, Math.min(8, all.length + Math.floor(showCap() - showUse()))), cols = cap > 15 ? 6 : cap > 12 ? 5 : cap > 6 ? 4 : cap > 4 ? 3 : 2, rows = Math.max(1, Math.ceil(cap / cols)), cw = 332 / cols, rh = 222 / rows, s = Math.min(cw - 10, rh - 30, 96);
  let body = '';
  for (let r = 0; r < rows; r++) {
    const y = 40 + (r + 1) * rh;
    body += re(34, y - 6, 332, 7, '#d9f8ffcc') + re(34, y + 1, 332, 3, '#5fb8d4');
    for (let c = 0; c < cols && r * cols + c < cap; c++) { const g = all[r * cols + c], x = 34 + cw * (c + .5); body += el(x, y - 6, s * .42, 5, '#1c123044') + (g ? g.map((it, i) => { const half = isTiny(it), mx = half ? x + (i - (g.length - 1) / 2) * cw * .47 : x, k = Math.min(s * relOf(it), half ? cw * .44 : s); return tapItem(it, mx - k / 2, y - 15 - k, k, priceCard(it, mx, y - 14, Math.min(58, half ? cw * .47 - 3 : cw - 12))); }).join('') : layer(pt(`M${x - 22} ${y - 8}Q${x - 26} ${y - 26} ${x - 12} ${y - 22}Q${x} ${y - 28} ${x + 12} ${y - 22}Q${x + 26} ${y - 26} ${x + 22} ${y - 8}Z`, '#e0486a'), 4)); }
  }
  return viewBoxed('Je vitrine van dichtbij', grad('velvet', '#8f1639', '#5a0f2c') + grad('led', '#fff6cc', '#fff6cc00'),
    `<rect x="-600" y="-500" width="1600" height="1000" fill="${d.w[0]}"/>` + layer(re(16, 14, 368, 330, d.wood[0], 6), 8) + re(16, 14, 368, 16, d.wood[2], 6) + layer(re(34, 34, 332, 232, 'url(#velvet)', 2), 6) + re(34, 34, 332, 70, 'url(#led)') + body +
    `<g pointer-events="none">${pt('M60 34H120L34 230V90Z', '#ffffff1c') + pt('M150 34H172L34 266V262Z', '#ffffff14') + pt('M366 130V190L300 266H250Z', '#ffffff14')}</g>` + layer(re(236, 284, 120, 24, d.wood[1], 4) + re(284, 291, 24, 9, '#ffd23f', 3), 5));
}

/* ---------- de opslagkamer ---------- */
function magazijnSvg() {
  const [m1, m2] = place().store || ['#5b6bb5', '#5061a8'];
  const its = storage().filter(i => !D(i).card), show = its.slice(0, 12), more = its.length - show.length, box = (x, y, s, c = '#d9a05a') => layer(re(x, y, s, s * .72, c, 2) + re(x + s * .4, y, s * .2, s * .72, '#fff3d6aa') + re(x, y, s, s * .14, '#b87a38', 2), 4);
  const spots = []; for (const y of [102, 182, 262]) for (const x of [26, 88, 150, 212]) spots.push([x, y]);
  const rack = [102, 182, 262].map(y => layer(re(16, y, 262, 9, '#7a88a4'), 5)).join('');
  return viewBoxed('Je opslagkamer', grad('bulb', '#fff2b0aa', '#fff2b000'),
    `<rect x="-600" y="-500" width="1600" height="1000" fill="${m1}"/>` + Array.from({ length: 14 }, (_, r) => ln(`M-600 ${-190 + r * 34}H1000`, m2, 3) + Array.from({ length: 26 }, (_, i) => ln(`M${-600 + i * 62 + r % 2 * 31} ${-190 + r * 34}v34`, m2, 3)).join('')).join('') + re(-600, 286, 1600, 300, '#33294d') + re(-600, 286, 1600, 5, INK) +
    pt('M200 20L40 300H360Z', 'url(#bulb)') + ln('M200 -400V8', INK, 4) + layer(ci(200, 18, 10, '#fff2b0'), 5) + layer(re(14, 26, 9, 268, '#59617a') + re(271, 26, 9, 268, '#59617a'), 5) + rack +
    spots.map(([x, y], i) => show[i] ? tapItem(show[i], x, y - 58, 56) : i < 12 && (i * 7 + S.day) % 5 < 2 ? box(x + 6, y - 32, 44, i % 3 ? '#d9a05a' : '#c98a4a') : '').join('') +
    (more > 0 ? layer(re(222, 30, 48, 24, '#ffd23f', 12), 4) + `<text x="246" y="47" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">+${more}</text>` : '') +
    // de kluis met panden
    layer(re(292, 150, 86, 136, '#98a3bd', 6) + re(300, 158, 70, 116, '#7a88a4', 4), 7) + layer(ci(335, 208, 19, '#cfd6e6'), 5) + ln('M335 193V223M320 208H350', INK, 4) + ci(335, 208, 5, '#ffd23f') + `<text x="335" y="261" text-anchor="middle" font-size="13" font-weight="900" fill="${INK}">${S.pawns.length} in pand</text>` + box(300, 106, 58) + box(312, 74, 42, '#c98a4a') + (catAt() === 'magazijn' ? `<g transform="translate(238 264) scale(.72)">${cat()}</g>` : '') +
    (hired('klus') ? `<g transform="translate(284 306) scale(1.32)">${el(0, 0, 13, 2.600, '#1c123044')}${human(STAFF.klus.F, 'v')}<g transform="translate(-13 -44)">${layer(re(-1.200, -14, 2.400, 18, '#a5682f') + re(-5, -17, 10, 5, '#98a3bd', 1), 2)}</g></g>` : '') + (its.length ? '' : `<text x="147" y="150" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">Nog helemaal leeg</text>`));
}

/* ---------- de voorgevel ---------- */
function buitenSvg() {
  const d = decor(), L = d.L, P = S.pand, wall = d.far ? L.fac[0] : d.base ? ['#c9573a', '#d8784a', '#a8384a', '#f0d9a8'][P] : d.w[0], wall2 = d.far ? L.fac[1] : d.base ? ['#b54a30', '#c4683c', '#962f40', '#e0c48c'][P] : d.w[1], awn = d.far ? L.awn[0] : DECO[P].awn || '#2ec4a6', name = shopName(), its = bySize(showcase()).slice(0, 6);
  const upper = [54, 122, 214, 282].map((x, i) => layer(re(x, -50, 46, 66, (i + S.day) % 3 ? '#ffe27a' : '#8fd8e8', P > 1 ? 20 : 3), 6) + ln(`M${x + 23} -50V16M${x} -18H${x + 46}`, INK, 3)).join('');
  return viewBoxed('Je winkel van buiten', grad('vsky', d.sky[0], d.sky[1]),
    `<rect x="-600" y="-700" width="1600" height="1200" fill="url(#vsky)"/>` + `<g class="cloud">${el(60, -120, 60, 13, '#ffffff88')}</g>` + [-330, 380].map(x => `<svg x="${x}" y="-150" width="350" height="430" viewBox="122 14 156 262" preserveAspectRatio="xMidYMax slice">${d.view ? VIEWS[d.view]() : `<g transform="translate(60 84)">${skyline(d.k[2])}</g>`}</svg>`).join('') +
    layer(re(24, -92, 352, 380, wall, 3), 9) + (d.far ? `<rect x="28" y="-90" width="344" height="374" fill="url(#facp)"/>` : Array.from({ length: 9 }, (_, r) => ln(`M28 ${-76 + r * 40}h30M330 ${-60 + r * 40}h34`, wall2, 6)).join('')) + layer(P > 1 ? pt('M12 -90L60 -150H340L388 -90Z', '#4b3a8f') : re(12, -106, 376, 20, wall2, 3), 8) + (d.far ? FRONTS[S.at]() : upper) +
    layer(re(40, 92, 206, 158, 'url(#shopglow)', 3) + re(266, 92, 92, 196, d.wood[0], 3), 8) + re(269, 95, 86, 192, '#3a2348') + re(269, 95, 86, 192, 'url(#shopglow)') + re(269, 262, 86, 25, d.wood[1]) + `<g id="leafR">${re(266, 92, 92, 196, INK, 3) + re(270, 96, 84, 190, d.wood[0], 2) + re(278, 106, 68, 116, INK, 3) + re(282, 110, 60, 108, '#ffe9a8', 2) + openSign(289, 146, 46) + ci(276, 236, 4, '#ffd23f')}</g>` + 
    re(40, 164, 206, 5, d.wood[1]) + (its.length ? its : ['vaas', 'gitaar', 'klok'].map(i => null)).map((it, i) => it ? (k => el(77 + i % 3 * 66, i < 3 ? 247 : 162, k * .4, 3, '#1c123033') + tapItem(it, 77 + i % 3 * 66 - k / 2, (i < 3 ? 249 : 164) - k, k))(Math.min(i < 3 ? 66 : 60, 62 * relOf(it, 26))) : '').join('') + (its.length ? '' : `<text x="143" y="214" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">Lege etalage</text>`) + `<g pointer-events="none">${pt('M60 92H96L50 250H40V170Z', '#ffffff44') + pt('M150 92H166L120 250H104Z', '#ffffff33')}</g>` + `<rect class="sDicht" x="40" y="92" width="206" height="158" fill="#160d3355" pointer-events="none"/>` + layer(re(34, 250, 218, 36, d.wood[1], 2), 6) +
    layer(Array.from({ length: 9 }, (_, i) => pt(`M${28 + i * 38.200} 62H${66.200 + i * 38.200}V88Q${47 + i * 38.200} 106 ${28 + i * 38.200} 88Z`, i % 2 ? d.far ? L.awn[1] : '#fff3d6' : awn)).join(''), 7) + layer(re(44, 26, 312, 40, '#2b1c4a', 8), 7) + `<text class="bulb" x="200" y="56" text-anchor="middle" font-size="28" textLength="${Math.min(280, name.length * 19)}" lengthAdjust="spacingAndGlyphs" fill="#ffe27a" style="font-family:Lilita,sans-serif">${name}</text>` +
    // drie gouden bollen: het oude teken van een pandjeshuis
    ln('M376 34H396M396 34V48', INK, 5) + layer(ci(386, 58, 9, '#ffd23f') + ci(404, 58, 9, '#ffd23f') + ci(395, 74, 9, '#ffd23f'), 5) +
    re(-600, 286, 1600, 300, INK) + re(-600, 290, 1600, 300, d.far ? L.street[0] : '#a9a0c4') + Array.from({ length: 30 }, (_, i) => ln(`M${-560 + i * 60} 290L${-600 + i * 62} 330`, d.far ? L.street[1] : '#8f86ad', 3)).join('') + (d.far ? `<g transform="translate(372 300)">${L.prop()}</g>` : '') + `<g id="mob"></g>`).replace('</defs>', grad('shopglow', '#fff2b0', '#ffb45e') + `<pattern id="facp" width="28" height="28" patternUnits="userSpaceOnUse">${PATTERNS[L.p](wall2)}</pattern></defs>`);
}
/* ---------- de muur met schilderijen, instrumenten en wapens ---------- */
function muurSvg() {
  const d = decor(), all = showcase().filter(i => spotOf(i) === 'muur'), n = Math.max(all.length, 3), cols = n > 12 ? 6 : n > 8 ? 5 : n > 6 ? 4 : n > 4 ? 3 : n > 3 ? 2 : 3, rows = Math.ceil(n / cols), cw = 356 / cols, rh = 236 / rows, fy = 272, s = Math.min(cw - 12, rh - 30, 132);
  const lamp = x => layer(ln(`M${x} 4V14`, '#7a88a4', 3) + pt(`M${x - 12} 26L${x - 7} 14H${x + 7}L${x + 12} 26Z`, '#ffd23f'), 4) + pt(`M${x - 12} 27L${x - 62} 250H${x + 62}L${x + 12} 27Z`, 'url(#spot)');
  return viewBoxed('De muur van je winkel', grad('spot', '#fff6cc77', '#fff6cc00') + `<pattern id="mup" width="56" height="56" patternUnits="userSpaceOnUse"><g transform="scale(2)">${PATTERNS[d.L.n === 'winkelstraat' ? 'lines' : d.L.p](d.w[1])}</g></pattern>`,
    `<rect x="-600" y="-500" width="1600" height="1000" fill="${d.w[0]}"/>` + `<rect x="-600" y="-500" width="1600" height="1000" fill="url(#mup)"/>` + re(-600, fy, 1600, 240, d.wood[0]) + re(-600, fy, 1600, 9, d.wood[2]) + ln(`M-600 ${fy}H1000`, INK, 4) + Array.from({ length: 16 }, (_, i) => re(-560 + i * 96, fy + 20, 80, 80, d.wood[1], 3)).join('') + [80, 200, 320].map(lamp).join('') +
    Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), x = 200 + (i % cols - (inRow - 1) / 2) * cw, y = 30 + r * rh + (rh - s - 26) / 2, it = all[i]; return it ? `${D(it).cat === 'schilderij' ? `<rect x="${x - s / 2 + 8}" y="${y + s * .13}" width="${s - 10}" height="${s * .8}" rx="4" fill="#1c123022"/>` : ''}` + tapItem(it, x - s / 2, y, s, priceCard(it, x, y + s + 3, Math.min(60, cw - 12))) : `<rect x="${x - s / 2 + 8}" y="${y + 8}" width="${s - 16}" height="${s - 24}" rx="4" fill="none" stroke="#ffffff77" stroke-width="3" stroke-dasharray="8 7"/>` + ci(x, y + 2, 3, INK); }).join('') +
    (all.length ? '' : `<text x="200" y="264" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">Hier hangen schilderijen, gitaren en zwaarden</text>`));
}
const VIEW = { muur: muurSvg, zaal: roomSvg, vitrine: vitrineSvg, magazijn: magazijnSvg, buiten: buitenSvg };
const viewNav = look => { const ks = Object.keys(LOOKS); return `<div class="views${look === 'balie' && S.c ? ' slim' : ''}">${btn('view', '‹', { v: 'prev' })}<span><b>${LOOKS[look]}</b><i>${ks.map(k => `<u class="${k === look ? 'on' : ''}"></u>`).join('')}</i></span>${btn('view', '›', { v: 'next' })}</div>`; };
