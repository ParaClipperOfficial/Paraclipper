// Aanzichten van de winkel: zaal, vitrine, opslag en voorgevel. De toonbank zelf staat in scene.js.
/** Waar je met de klant staat: aan de toonbank, of buiten bij de auto. */
const werkplek = () => S.c && S.c.mee ? 'parkeer' : 'balie';
const LOOKS = { buiten: tl('Buiten'), parkeer: tl('Parkeerplaats'), zaal: tl('Winkelzaal'), vitrine: tl('Vitrine'), muur: tl('Aan de muur'), balie: tl('Toonbank'), magazijn: tl('Opslag') };
/* Grote winkels hebben meer dan één vitrine, muur, opslagrek of rij auto's: dan blader je per vel verder. */
const VEL = { vitrine: 12, muur: 9, parkeer: 9, magazijn: 12 };
let vel = 0;
const vellen = l => l === 'magazijn' ? Math.max(1, Math.ceil(bulky() / VEL.magazijn)) : l === 'parkeer' && S.c && S.c.mee ? 1 : VEL[l] ? Math.max(1, Math.ceil(zetels(l) / VEL[l])) : 1;
/** Eén stap verder of terug: eerst door de vellen, dan naar het volgende aanzicht. */
function blader(d) {
  const k = Object.keys(LOOKS); vel += d; if (vel >= 0 && vel < vellen(look)) return;
  look = k[(k.indexOf(look) + d + k.length) % k.length]; vel = d > 0 ? 0 : vellen(look) - 1;
}
const shopName = () => upper(myShop());
/** Lucht, uitzicht en houtkleur van de plek of het gekozen thema. */
function decor() {
  const T = THEMES[using('th')], L = place(), far = away(), own = far || using('th') === 'klassiek', prog = 1 - S.left / custMax(), k = SKY[Math.max(0, Math.min(3, Math.floor(prog * 3.99)))];
  return { T, far, wood: own ? L.wood : [T.top[1], T.top[2]], sky: far && L.night ? ['#241a4d', '#8a3f86'] : far ? k : T.sky || k, k, view: far ? S.at : T.view };
}
/* ---------- de gerenderde winkels: elk beeld past precies op de tekeneenheden (zie render/) ---------- */
const skinOf = (th = using('th')) => away() ? S.at : th === 'klassiek' ? HOMES[S.pand].n : th, paintOf = () => !away() && using('th') === 'klassiek' ? '-' + S.wall : '';
const shot = (n, extra = '') => `<image href="img/${n}.webp" x="-130" y="-210" width="660" height="540" preserveAspectRatio="none"${extra}/>`;
const DARK = '<rect x="-1500" y="-1200" width="3400" height="2400" fill="#17120f"/>', soft = '<radialGradient id="schaduw"><stop stop-color="#000" stop-opacity=".62"/><stop offset=".6" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>', shade = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#schaduw)"/>`;
/** Het uitzicht: onscherp, zoals achter glas. */
const scenery = (view, k) => `<image href="img/uit-${view || 'stad' + Math.max(0, SKY.indexOf(k))}.webp" x="-20" y="-6" width="440" height="302" preserveAspectRatio="none"/>`;
const signText = (x, y, w, size, name) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="url(#bladgoud)" style="font-family:Lilita,sans-serif">${esc(name)}</text>`;
const goldDef = '<linearGradient id="bladgoud" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff1c4"/><stop offset=".45" stop-color="#e2b04a"/><stop offset=".55" stop-color="#b98526"/><stop offset="1" stop-color="#f3d27c"/></linearGradient>';
const plaqueDef = '<linearGradient id="bord" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3a2a1e"/><stop offset="1" stop-color="#1d130c"/></linearGradient><linearGradient id="kaartje" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#e6dcc6"/></linearGradient>';
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const outsideView = (d, box) => `<svg x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" viewBox="122 50 156 200" preserveAspectRatio="xMidYMax slice"><rect x="0" y="-100" width="400" height="500" fill="url(#vsky)"/>${scenery(d.view, d.k)}</svg>`;
const tapItem = (it, x, y, s, extra = '') => `<g class="tap" role="button" tabindex="0" aria-label="${D(it).n}, ${eur(it.shown ? tagPrice(it) : worth(it))}" data-a="goto" data-v="${it.uid}" data-plek="${it.shown ? groepVan(it) + ':' + it.plek : 'opslag:0'}">${re(x, y, s, s, 'transparent')}<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="-6 -6 112 112">${D(it).art}</svg>${extra}</g>`;
const priceCard = (it, x, y, w = 44) => { const h = w * .32; return shade(x, y + h, w * .56, h * .3) + re(x - w / 2, y, w, h, 'url(#kaartje)', 1.6) + `<text x="${x}" y="${y + h * .78}" text-anchor="middle" font-size="${(w * .26).toFixed(1)}" font-weight="800" fill="#2a2018">${eur(tagPrice(it))}</text>`; };
const viewBoxed = (label, defs, body) => `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax meet" role="group" aria-label="${label}"><defs>${soft + goldDef + plaqueDef + defs}</defs>${body}</svg>`;

/* ---------- waar hoort iets in de winkel? ---------- */
const HANGS = ['affiche', 'graffiti', 'contract', 'shirt', 'gitaar', 'egitaar', 'gitaar59', 'viool', 'sabel', 'zwaard', 'musket', 'kruisboog', 'propeller', 'neon', 'kaart', 'masker'];
/** muur, glas (kleine dingen in de toonbankvitrine) of kast (grote dingen in de wandetalage). Er staat nooit iets in het looppad. */
const spotOf = it => D(it).cat === 'schilderij' || D(it).hang || HANGS.includes(it.id) ? 'muur' : cmOf(it) <= 20 ? 'glas' : 'kast';
/* Getekende maat, afgeleid van de echte centimeters. Iets gedempt, anders zie je een munt naast een fiets niet meer. */
const unitOf = it => 3.1 * cmOf(it) ** .46, relOf = (it, top = 20) => Math.max(.45, Math.min(1, unitOf(it) / top)), bySize = a => [...a].sort((p, q) => cmOf(q) - cmOf(p) || p.uid - q.uid);
/** De kat is altijd maar op één plek tegelijk, en nooit buiten. */
const catAt = () => ['zaal', 'zaal', 'balie', 'zaal', 'magazijn'][(S.day * 2 + S.left) % 5];
const openSign = (x, y, w) => { const h = w * .46; return ln(`M${x + w * .12} ${y}L${x + w / 2} ${y - w * .22}L${x + w * .88} ${y}`, '#3a3028', Math.max(.6, w * .025)) + [['sOpen', '#1f7a4d', tl('OPEN')], ['sDicht', '#a32a24', tl('DICHT')]].map(a => `<g class="${a[0]}">${re(x, y, w, h, '#f4ecd9', w * .05) + re(x + w * .035, y + w * .035, w * .93, h - w * .07, a[1], w * .035)}<text x="${x + w / 2}" y="${y + h * .72}" text-anchor="middle" font-size="${(h * .58).toFixed(1)}" font-weight="900" fill="#fdf6e6">${a[2]}</text></g>`).join(''); };

function roomSvg() {
  const d = decor(), { T, wood } = d, zf = zaalDiep(), f = n => +n.toFixed(1), W = 74, C = 42, B = 64, TOP = 10, DECK = 36, KT = -27, KB = 6, CE = -62, near = .6, ce = zf - .45;
  const Q = (x, y, z) => [f(200 + x * 4 / z), f(138 + y * 4 / z)], quad = (a, c) => pt('M' + a.map(p => p.join(' ')).join('L') + 'Z', c);
  const side = (x, y1, y2, z1, z2, c) => quad([Q(x, y1, z1), Q(x, y1, z2), Q(x, y2, z2), Q(x, y2, z1)], c), flat = (y, x1, x2, z1, z2, c) => quad([Q(x1, y, z1), Q(x2, y, z1), Q(x2, y, z2), Q(x1, y, z2)], c), front = (x1, x2, y1, y2, z, c) => quad([Q(x1, y1, z), Q(x2, y1, z), Q(x2, y2, z), Q(x1, y2, z)], c);
  /* Vakken: elke wand is verdeeld in n vakken, van voor (a) naar achter (b), in pixels vanaf het midden.
     Een ding krijgt de grootste maat die helemaal binnen de schuine randen van zijn vak past. */
  const cells = (from, to, n) => Array.from({ length: n }, (_, i) => { const r = (to / from) ** (1 / n), a = from * r ** i, b = a * r; return { a, b, c: (a + b) / 2 }; });
  const glass = cells(188, C * 4 / ce, [2, 3, 3, 4, 5][maat()]), closet = cells(190, W * 4 / (zf - .08), [1, 2, 2, 3, 4][maat()]);
  const put = { muur: [], kast: [], glas: [] }, shelves = [], its = { muur: [], kast: [], glas: [] }; for (const it of [...opPlek('muur'), ...opPlek('vitrine')]) its[spotOf(it)].push(it);
  const kleinst = () => its.kast.reduce((a, b) => cmOf(b) < cmOf(a) ? b : a);
  const bays = closet.flatMap(o => [{ ...o, s: -1, its: [], n: 0 }, { ...o, s: 1, its: [], n: 0 }]);
  while (its.kast.length > bays.length * 4 && cmOf(kleinst()) < 62) { const q = kleinst(); its.kast.splice(its.kast.indexOf(q), 1); its.glas.unshift(q); }
  // wandetalages: het grootste krijgt een eigen kast, de rest verdeelt zich over de planken
  for (const it of its.kast) { const b = bays.reduce((p, q) => q.n < p.n ? q : p); b.its.push(it); b.n += cmOf(it) >= 90 ? 3 : 1; }
  for (const b of bays) {
    b.its = bySize(b.its);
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
  const row = k => put[k].map(o => shade(f(o.x), f(o.y - 1), f(o.k * .5), f(o.k * .09)) + tapItem(o.it, f(o.x - o.k / 2), f(o.y - o.k), f(o.k))).join('');
  /** Hangt een werk plat tegen de zijmuur, meebuigend met het perspectief. */
  const hang = o => {
    const framed = D(o.it).cat === 'schilderij', sh0 = framed ? re(7, 12, 92, 86, '#00000055', 4) : re(3, 5, 100, 100, '#00000055', 4) + re(1, 1, 98, 98, 'url(#lijst)', 2) + re(7, 7, 86, 86, '#cfc4ae', 1) + re(7, 7, 86, 3, '#00000033');
    const tap = (m, sh) => `<g class="tap" role="button" tabindex="0" aria-label="${D(o.it).n}, ${eur(tagPrice(o.it))}" data-a="goto" data-v="${o.it.uid}" data-plek="muur:${o.it.plek}"><g transform="matrix(${m.map(n => n.toFixed(4)).join(' ')})">${sh}${framed ? D(o.it).art : `<g transform="translate(14 14) scale(.72)">${D(o.it).art}</g>`}</g></g>`;
    const zl = o.s < 0 ? o.a[0] : o.a[1], zr = o.s < 0 ? o.a[1] : o.a[0], a = Q(o.s * W, o.y0, zl), b = Q(o.s * W, o.y0, zr), a2 = Q(o.s * W, o.y1, zl), b2 = Q(o.s * W, o.y1, zr), mt = (a[1] + a2[1]) / 2, mb = (b[1] + b2[1]) / 2, h = ((a2[1] - a[1]) + (b2[1] - b[1])) / 2, ww = b[0] - a[0];
    return tap([ww / 100, (mb - mt) / 100, 0, h / 100, a[0], mt - h / 2], sh0);
  };
  const reflect = s => pt('M' + [Q(s * C, TOP, near), Q(s * C, TOP, ce), Q(s * C, DECK, ce), Q(s * C, DECK, near)].map(p => p.join(' ')).join('L') + 'Z', 'url(#glas)') + glass.filter((_, i) => i % 2 === 0).map(c => { const z1 = C * 4 / c.a, z2 = C * 4 / c.b, m = z1 + (z2 - z1) * .45, q = z1 + (z2 - z1) * .75; return pt('M' + [Q(s * C, TOP, m), Q(s * C, TOP, q), Q(s * C, DECK, z1 + (q - m)), Q(s * C, DECK, z1)].map(p => p.join(' ')).join('L') + 'Z', '#ffffff17'); }).join('');
  const planks = shelves.map(([b, y]) => side(b.s * W, y, y + 1.300, W * 4 / b.a + .06, W * 4 / b.b - .06, wood[0]) + side(b.s * W, y, y + .4, W * 4 / b.a + .06, W * 4 / b.b - .06, '#ffffff55')).join('');
  const name = shopName(), sw = Math.max(16, Math.min(48, name.length * 3.200)), [dx, dy] = Q(-25, -17, zf), [ex, ey] = Q(25, FL, zf), win = [dx, dy, f(ex - dx), f(ey - dy)], [sx, sy] = Q(-sw, -36, zf), [tx, ty] = Q(sw, -21, zf);
  return viewBoxed(tl('Je winkelzaal'), grad('vsky', d.sky[0], d.sky[1]) + grad('lijst', '#6b4a2c', '#3d2816') + grad('glas', '#dff2ff26', '#dff2ff05'),
    DARK + `<svg x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" viewBox="${win.join(' ')}">${outsideView(d, win)}<g id="mobout"></g>` + [['leafL', win[0], 1], ['leafR', 200, 0]].map(([id, x, l]) => `<g id="${id}" data-w="${f(win[2] / 2)}">${re(x, win[1], f(win[2] / 2), win[3], '#dff4ff24')}${pt(`M${x + 2} ${win[1] + win[3] * .7}L${f(x + win[2] * .3)} ${win[1]}H${f(x + win[2] * .42)}L${x + 2} ${win[1] + win[3] * .95}Z`, '#ffffff1f')}<rect x="${f(x + .7)}" y="${win[1]}" width="${f(win[2] / 2 - 1.4)}" height="${win[3]}" fill="none" stroke="#4a4038" stroke-width="1.700"/>${re(f(l ? 200 - 4.500 : 200 + 3.200), f(win[1] + win[3] * .5), 1.200, 9, '#d8b264', .6)}</g>`).join('') + '</svg>' +
    shot(`zaal-${skinOf()}-${zf.toFixed(1)}${paintOf()}`) + openSign(f(Q(-49, -8, zf)[0]), Q(-49, -8, zf)[1], f(19 * 4 / zf)) +
    re(f(sx - 1), f(sy + 1), f(tx - sx + 2), f(ty - sy + 1), '#00000055', 1.500) + re(sx, sy, f(tx - sx), f(ty - sy), 'url(#bord)', 1) + `<rect x="${f(sx + 1)}" y="${f(sy + 1)}" width="${f(tx - sx - 2)}" height="${f(ty - sy - 2)}" rx=".6" fill="none" stroke="#c9a050" stroke-width=".6"/>` + signText(200, f(ty - (ty - sy) * .24), f((tx - sx) * .84), f((ty - sy) * .7), name) +
    put.muur.map(hang).join('') + planks + row('kast') + row('glas') + [-1, 1].map(reflect).join('') + (catAt() !== 'zaal' ? '' : `<g transform="translate(${f(200 + closet.at(-1).b - 25)} ${f(138 + (closet.at(-1).b - 17) * .2 - 28)}) scale(.41)">${cat()}</g>`) + `<rect class="sDicht" x="-1200" y="-900" width="2800" height="1800" fill="#0c081480" pointer-events="none"/><g id="mob"></g>` +
    (T.fall && !d.far ? Array.from({ length: 9 }, (_, i) => `<g transform="translate(${-10 + i * 50} 0)"><g class="fall ${T.fall === 'bubble' || T.fall === 'ghost' ? 'rise' : ''}" style="animation-delay:-${i * 1.7 % 9}s;animation-duration:${8 + i % 4}s"><g transform="translate(0 ${(i * 67) % 230}) scale(.6)">${FALL[T.fall]()}</g></g></g>`).join('') : '')).replace('class="scene"', 'class="scene room"');
}

/* ---------- de vitrine van dichtbij ---------- */
const leeg = (g, i, x, y, w, h) => `<rect class="plek" data-plek="${g}:${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
function vitrineSvg() {
  const its = opPlek('vitrine'), alle = zetels('vitrine'), v0 = vel * VEL.vitrine, cap = Math.min(VEL.vitrine, alle - v0), veel = alle > VEL.vitrine ? VEL.vitrine : alle, cols = veel > 6 ? 4 : veel > 4 ? 3 : 2, rows = Math.ceil(veel / cols), cw = 332 / cols, rh = 222 / rows, s = Math.min(cw - 10, rh - 30, 96);
  let body = '';
  for (let r = 0; r < rows; r++) {
    const y = 40 + (r + 1) * rh;
    body += re(34, y - 1, 332, 9, '#00000030') + re(34, y - 6, 332, 6, '#dff4f638') + re(34, y, 332, 2, '#e9fffbcc', 1);
    for (let c = 0; c < cols && r * cols + c < cap; c++) { const p = v0 + r * cols + c, g = its.filter(i => i.plek === p), x = 34 + cw * (c + .5), nauw = g.length > 1; body += leeg('vitrine', p, x - cw / 2 + 4, y - rh + 14, cw - 8, rh - 20) + (g.length ? shade(x, y - 4, s * .5, 6) : '') + g.map((it, i) => { const mx = nauw ? x + (i - .5) * cw * .47 : x, k = Math.min(s * relOf(it), nauw ? cw * .44 : s); return tapItem(it, mx - k / 2, y - 15 - k, k, priceCard(it, mx, y - 14, Math.min(58, nauw ? cw * .47 - 3 : cw - 12))); }).join(''); }
  }
  return viewBoxed(tl('Je vitrine van dichtbij'), '', DARK + shot(`vitrine-${skinOf()}${paintOf()}`) + body + `<g pointer-events="none">${pt('M60 34H120L34 230V90Z', '#ffffff12') + pt('M150 34H172L34 266V262Z', '#ffffff0d') + pt('M366 130V190L300 266H250Z', '#ffffff0d')}</g>`);
}

/* ---------- de opslagkamer ---------- */
function magazijnSvg() {
  const its = storage().filter(i => !D(i).card), show = its.slice(vel * VEL.magazijn, (vel + 1) * VEL.magazijn), spots = []; for (const y of [102, 182, 262]) for (const x of [26, 88, 150, 212]) spots.push([x, y]);
  return viewBoxed(tl('Je opslagkamer'), '', DARK + shot(`opslag-${away() ? S.at : HOMES[S.pand].n}`) +
    '<rect class="plek" data-plek="opslag:0" x="18" y="26" width="260" height="242" rx="5"/>' + spots.map(([x, y], i) => show[i] ? shade(x + 28, y, 28, 4) + tapItem(show[i], x, y - 58, 60) : '').join('') +
    re(300, 246, 70, 18, 'url(#kaartje)', 2) + `<text x="335" y="259" text-anchor="middle" font-size="12" font-weight="800" fill="#2a2018">${tl`${S.pawns.length} in pand`}</text>` + (catAt() === 'magazijn' ? `<g transform="translate(238 264) scale(.72)">${cat()}</g>` : '') +
    (hired('klus') ? `<g transform="translate(284 306) scale(1.32)">${shade(0, 0, 14, 3)}${human(STAFF.klus.F, 'v')}</g>` : '') + (its.length ? '' : re(36, 128, 222, 32, '#000000a0', 6) + `<text x="147" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${tl`Hier ligt nog niets van jou`}</text>`));
}

/* ---------- de voorgevel ---------- */
function buitenSvg() {
  const d = decor(), name = shopName(), its = opPlek('vitrine').slice(0, 6);
  return viewBoxed(tl('Je winkel van buiten'), grad('vsky', d.sky[0], d.sky[1]) + grad('straat', '#00000000', '#00000066'),
    `<rect x="-1500" y="-1200" width="3400" height="1800" fill="url(#vsky)"/>` + [-406, 366].map(x => `<svg x="${x}" y="-150" width="440" height="446" viewBox="-20 -10 440 306" preserveAspectRatio="xMidYMax slice">${scenery(d.view, d.k)}</svg>`).join('') + re(-1500, 288, 3400, 900, '#4a474c') + shot('gevel-' + skinOf()) +
    its.map((it, i) => (k => shade(77 + i % 3 * 66, i < 3 ? 250 : 166, k * .5, 4) + tapItem(it, 77 + i % 3 * 66 - k / 2, (i < 3 ? 252 : 167) - k, k))(Math.min(i < 3 ? 66 : 60, 62 * relOf(it, 26)))).join('') + (its.length ? '' : re(74, 196, 138, 28, '#000000a0', 5) + `<text x="143" y="215" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${tl`Lege etalage`}</text>`) +
    `<g pointer-events="none">${re(40, 92, 206, 158, '#cfe8f512') + pt('M60 92H96L50 250H40V170Z', '#ffffff24') + pt('M150 92H166L120 250H104Z', '#ffffff1a')}</g><rect class="sDicht" x="40" y="92" width="206" height="158" fill="#0c0814a0" pointer-events="none"/><rect class="sDicht" x="267" y="92" width="91" height="196" fill="#0c0814a0" pointer-events="none"/>` +
    `<g id="leafR">${pt('M267 93H357V288H267ZM276 106V222H348V106Z', 'url(#deur)').replace('/>', ' fill-rule="evenodd"/>') + re(276, 106, 72, 116, '#dff1fa1c') + pt('M280 210L330 106H344L284 222H276Z', '#ffffff1c') + re(276, 232, 72, 44, '#00000022', 1) + openSign(289, 146, 46) + ci(273, 236, 3, '#d8b264')}</g>` +
    signText(200, 55, Math.min(280, name.length * 19), 26, name).replace('<text', '<text stroke="#2c1a0c" stroke-width="4" stroke-linejoin="round" paint-order="stroke"') + `<g id="mob"></g>`).replace('</defs>', grad('deur', d.wood[0], d.wood[1]) + '</defs>');
}
/* ---------- de muur met schilderijen, instrumenten en wapens ---------- */
/** Drie panelen onder de drie lampen; alles hangt recht binnen de lijsten van zijn paneel. */
const PANEEL = { x: [81, 200, 319], w: 96, y0: 27, y1: 246 };
function muurSvg() {
  const all = opPlek('muur'), alle = zetels('muur'), v0 = vel * VEL.muur, n = Math.min(VEL.muur, alle - v0), rows = alle > VEL.muur ? 3 : alle / 3, cw = PANEEL.w, rh = (PANEEL.y1 - PANEEL.y0) / rows, kaart = 19, s = Math.min(cw - 4, rh - kaart - 6);
  return viewBoxed(tl('De muur van je winkel'), '', DARK + shot(`muur-${skinOf()}${paintOf()}`) +
    Array.from({ length: n }, (_, i) => {
      const k = Math.floor(i / 3), x = PANEEL.x[i % 3], y = PANEEL.y0 + k * rh + (rh - s - kaart) / 2, it = all.find(q => q.plek === v0 + i);
      return leeg('muur', v0 + i, x - s / 2 + 2, y + 2, s - 4, s - 4) + (it ? (D(it).cat === 'schilderij' ? `<rect x="${x - s / 2 + 6}" y="${y + s * .12}" width="${s - 10}" height="${s * .84}" rx="3" fill="#00000055"/>` : '') + tapItem(it, x - s / 2, y, s, priceCard(it, x, y + s + 1, Math.min(54, cw - 4))) : `<rect x="${x - s / 2 + 8}" y="${y + 8}" width="${s - 16}" height="${s - 16}" rx="4" fill="none" stroke="#ffffff38" stroke-width="1.500" stroke-dasharray="6 6" pointer-events="none"/>` + ci(x, y + 2, 2, '#c9a050'));
    }).join('') +
    (all.length ? '' : `<text x="200" y="264" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">${tl`Hier hangen schilderijen, gitaren en zwaarden`}</text>`));
}
/* ---------- de parkeerplaats naast de winkel ---------- */
/** Drie rijen, van voor naar achter. k = hoe groot iets daar lijkt. */
const RIJEN = [{ y: 269, k: 1 }, { y: 227, k: .8 }, { y: 198, k: .66 }];
const vakken = () => { const v0 = look === 'parkeer' ? vel * VEL.parkeer : 0, n = Math.min(lotCap(), v0 + VEL.parkeer), uit = []; for (let r = 0, i = v0; i < n; r++) { const in_ = Math.min(3, n - i), R = RIJEN[r]; for (let c = 0; c < in_; c++, i++) uit.push({ i, r, y: R.y, k: R.k, x: 200 + (c - (in_ - 1) / 2) * 122 * R.k }); } return uit; };
const lotMaat = it => 122 * Math.min(1.12, Math.max(.52, (cmOf(it) / 460) ** .6));
/** De auto staat met zijn wielen op de grond: onder in het plaatje zit nog wat lucht. */
const parkeerItem = (it, x, y, s, extra = '') => shade(x, y - s * .02, s * .47, s * .07) + tapItem(it, x - s / 2, y - s * .9, s, extra);
function parkeerSvg() {
  const d = decor(), c = S.c && S.c.mee ? S.c : null, its = opPlek('parkeer'), vs = vakken(), bezig = c && (c.it || c.sold || S.stock.find(i => i.uid === c.uid)), skin = away() ? S.at : HOMES[S.pand].n;
  const lijn = (x1, y1, x2, y2, w) => pt(`M${x1 - w * .7} ${y1}L${x1 + w * .7} ${y1}L${x2 + w} ${y2}L${x2 - w} ${y2}Z`, '#f4f0e4aa');
  const streep = RIJEN.map((R, r) => { const q = vs.filter(v => v.r === r), hoog = 34 * R.k, b = R.y + 5 * R.k, a = b - hoog, k2 = (a - 60) / (b - 60); return q.length ? Array.from({ length: q.length + 1 }, (_, i) => { const x = q[0].x + (i - .5) * 122 * R.k; return lijn(200 + (x - 200) * k2, a, x, b, 1.3 * R.k); }).join('') : ''; }).join('');
  const rij = r => vs.filter(v => v.r === r).map(v => { const it = its.find(i => i.plek === v.i && i !== bezig), s = 116 * v.k; return leeg('parkeer', v.i, v.x - s / 2, v.y - s * .5, s, s * .54) + (it ? (m => parkeerItem(it, v.x, v.y, m, priceCard(it, v.x, v.y - m * (v.r ? .43 : .3), Math.max(36, 48 * v.k))))(lotMaat(it) * v.k) : ''); }).join('');
  const lucht = `<rect x="-1500" y="-1200" width="3400" height="1800" fill="url(#vsky)"/><svg x="-150" y="-130" width="700" height="330" viewBox="-20 -10 440 230" preserveAspectRatio="xMidYMid slice">${scenery(d.view, d.k)}</svg>` + re(-1500, 200, 3400, 900, '#4a474c') + shot('parkeer-' + skin);
  if (c) { const m = 268 * Math.min(1, Math.max(.6, (cmOf(bezig || { id: 'fiets' }) / 420) ** .5)); return viewBoxed(tl('Je parkeerplaats'), grad('vsky', d.sky[0], d.sky[1]), lucht + `<g opacity=".95">${rij(2)}</g>` + `<g id="thing">${bezig ? `<g class="drop">${shade(256, 312, m * .47, m * .07)}<svg x="${256 - m / 2}" y="${318 - m * .9}" width="${m}" height="${m}" viewBox="-6 -6 112 112" class="item">${D(bezig).art}</svg></g>` : ''}</g><g transform="translate(72 320) scale(1.300)"><g id="who"></g></g>`); }
  return viewBoxed(tl('Je parkeerplaats'), grad('vsky', d.sky[0], d.sky[1]), lucht + streep + [2, 1, 0].map(r => `<g id="mobr${r + 1}"></g>${rij(r)}`).join('') + `<g id="mob"></g>` +
    (its.length ? '' : re(62, 226, 276, 28, '#000000a0', 5) + `<text x="200" y="245" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${tl`Hier staan je auto's en andere grote dingen`}</text>`));
}
const VIEW = { muur: muurSvg, parkeer: parkeerSvg, zaal: roomSvg, vitrine: vitrineSvg, magazijn: magazijnSvg, buiten: buitenSvg };
const viewNav = look => { const ks = Object.keys(LOOKS); return `<div class="views${look === werkplek() && S.c ? ' slim' : ''}">${btn('view', '‹', { v: 'prev' })}<span><b>${LOOKS[look]}${vellen(look) > 1 ? ` ${vel + 1}/${vellen(look)}` : ''}</b><i>${ks.map(k => `<u class="${k === look ? 'on' : ''}"></u>`).join('')}</i></span>${btn('view', '›', { v: 'next' })}</div>`; };
