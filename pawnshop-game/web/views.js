// Aanzichten van de winkel: zaal, vitrine, opslag en voorgevel. De toonbank zelf staat in scene.js.
/** Waar je met de klant staat: aan de toonbank, of buiten bij de auto. */
const werkplek = () => S.c && S.c.mee ? 'parkeer' : 'balie';
/** De toonbank van dichtbij zie je alleen als er een klant staat; de rest doe je in de winkelzaal. */
const kijkjes = () => Object.keys(LOOKS).filter(k => !(k in KAST) && (k !== 'balie' || S.c));
/** Kasten in de winkelzaal waar je naartoe kunt zweven, met de groep spullen die erin staat. */
const KAST = { glas: 'balie', vitrine: 'vitrine', vloer: 'vloer', muur: 'muur' }, kastVan = g => Object.keys(KAST).find(k => KAST[k] === g);
const LOOKS = { buiten: tl('Buiten'), balie: tl('Toonbank'), zaal: tl('Winkelzaal'), glas: tl('Glazen toonbank'), vitrine: tl('Vitrine'), vloer: tl('Showvloer'), muur: tl('Aan de muur'), magazijn: tl('Opslag'), parkeer: tl('Parkeerplaats') };
/* Grote winkels hebben meer dan één vitrine, muur, opslagrek of rij auto's: dan blader je per vel verder. */
const VEL = { glas: 10, vitrine: 12, muur: 9, vloer: 4, magazijn: 12 };
let vel = 0;
const vellen = l => l === 'magazijn' ? Math.min(Math.ceil(storeCap() / VEL.magazijn), Math.floor(bulky() / VEL.magazijn) + 1) : VEL[l] ? Math.max(1, Math.ceil((zetels(KAST[l] || l) - (l === 'glas' ? KASSAKAST : 0)) / perVel(l))) : 1;
/** Het eerste vel van de toonbank heeft tien plekken in het glas en zes in het kastje onder de kassa; elk volgend vel tien in het glas. */
const KASSAKAST = 6, glasVan = v => v ? 10 * v + KASSAKAST : 0, velVan = (l, p) => l === 'glas' ? p < 16 ? 0 : Math.floor((p - KASSAKAST) / 10) : Math.floor(p / perVel(l));
/** De lijst om elke plek aan de muur: goud in de chique winkels, anders van hetzelfde hout als de rest. */
const LIJST = () => ['gracht', 'veilinghuis', 'warenhuis', 'paleis', 'parijs', 'kerst', 'theater', 'bibliotheek', 'sterrenwacht', 'londen', 'wolkenkrabber', 'bank', 'lasvegas', 'mumbai', 'venetie'].includes(skinOf()) ? ['#d9ab4c', '#8a6420'] : decor().wood;
/** Een muurvel is één wand van de winkelzaal: het eerste de linker, het tweede de rechter, en dan weer verder naar achter. */
const perVel = l => l === 'muur' ? Math.min(VEL.muur, zetels('muur') / 2) : VEL[l];
const velNaam = l => { const n = vellen(l); return l !== 'muur' ? (l === 'parkeer' && heeftGarage() ? tl('Garage') : LOOKS[l]) + (n > 1 ? ` ${vel + 1}/${n}` : '') : (vel % 2 ? tl('Rechtermuur') : tl('Linkermuur')) + (n > 2 ? ` ${(vel >> 1) + 1}/${n >> 1}` : ''); };
/** Zo staan de plekken in de vitrine: kolommen en planken per vel. De winkelzaal gebruikt dezelfde indeling. */
const vitrineVorm = () => { const alle = zetels('vitrine'), veel = Math.min(VEL.vitrine, alle), cols = veel > 4 ? 4 : 2; return { alle, cols, rows: Math.ceil(veel / cols) }; };
/** Elke rij vult zich van buiten naar binnen, zodat een uitbreiding links en rechts evenveel ruimte geeft. */
const vitrineKol = (p, cols) => cols === 4 ? [0, 3, 1, 2][p % 4] : p % cols;
/** De stof achter in de vitrine: donkerrood, of paars in de nachtwinkels. */
const stof = () => ['neon', 'tokio', 'spook'].includes(skinOf()) ? ['#2a234d', '#453a78'] : ['#5e1526', '#96304a'];
/** Eén stap verder of terug: eerst door de vellen, dan naar het volgende aanzicht. */
function blader(d) {
  const k = look in KAST ? Object.keys(KAST) : kijkjes(); vel += d; if (vel >= 0 && vel < vellen(look)) return;
  look = k[(k.indexOf(look) + d + k.length) % k.length]; vel = d > 0 ? 0 : vellen(look) - 1;
}
const shopName = () => upper(myShop());
/** Lucht, uitzicht en houtkleur van de plek of het gekozen thema. */
function decor() {
  const T = THEMES[using('th')], L = place(), far = away(), own = far || using('th') === 'klassiek', { k, sky } = luchtNu();
  return { T, far, wood: own ? L.wood : [T.top[1], T.top[2]], sky, k, view: far ? S.at : T.view };
}
/* ---------- de gerenderde winkels: elk beeld past precies op de tekeneenheden (zie render/) ---------- */
const skinOf = (th = using('th')) => away() ? S.at : th === 'klassiek' ? HOMES[S.pand].n : th, verfNu = (th = using('th')) => away() || th === S.use.th ? verfVan() : th === 'klassiek' ? S.wall : 'eigen', paintOf = () => verfNu() === 'eigen' ? '' : '-verf';
/** Legt de muurkleur achter een kamerbeeld waarvan de muur doorzichtig is (zie render/verf.py). gat = [x, y, breed, hoog] van het raam of de deur, daar blijft het uitzicht vrij. */
const verf = (gat, k = verfNu()) => k === 'eigen' ? '' : `<path d="M-130 -210H530V330H-130Z${gat ? `M${gat[0]} ${gat[1]}h${gat[2]}v${gat[3]}h${-gat[2]}Z` : ''}" fill="${WALLS[k].c}" fill-rule="evenodd"/>`, RAAM = [126.5, 22, 147, 248];
const shot = (n, extra = '') => `<image href="img/${n}.webp" x="-130" y="-210" width="660" height="540" preserveAspectRatio="none"${extra}/>`;
const DARK = '<rect x="-1500" y="-1200" width="3400" height="2400" fill="#17120f"/>', soft = '<radialGradient id="schaduw"><stop stop-color="#000" stop-opacity=".62"/><stop offset=".6" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>', shade = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#schaduw)"/>`;
/** Het uitzicht: onscherp, zoals achter glas. */
const scenery = (view, k, n = stadFase(), licht = view ? lichtNaam() : '') => `<image href="img/uit-${view || 'stad' + Math.max(0, SKY.indexOf(k))}${fnaam(n)}${licht}.webp" x="-20" y="-6" width="440" height="302" preserveAspectRatio="none"/>`;
const signText = (x, y, w, size, name) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="url(#bladgoud)" style="font-family:Lilita,sans-serif">${esc(name)}</text>`;
const goldDef = '<linearGradient id="bladgoud" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff1c4"/><stop offset=".45" stop-color="#e2b04a"/><stop offset=".55" stop-color="#b98526"/><stop offset="1" stop-color="#f3d27c"/></linearGradient>';
const plaqueDef = '<linearGradient id="bord" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3a2a1e"/><stop offset="1" stop-color="#1d130c"/></linearGradient><linearGradient id="kaartje" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#e6dcc6"/></linearGradient>';
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const outsideView = (d, box) => `<svg x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" viewBox="122 50 156 200" preserveAspectRatio="xMidYMax slice"><rect x="0" y="-100" width="400" height="500" fill="url(#vsky)"/>${hemel(122, 40, 156, 120, [.75, .2], 8)}${scenery(d.view, d.k)}</svg>`;
/** Deze stukken zijn naar rechts getekend. Op het podium, rechts in de zaal, kijken ze gespiegeld de winkel in en niet naar de muur. */
const ANDERSOM = new Set(['kanon', 'telescoop', 'n_telescoop', 'n_schoteltje', 'step', 'kruiwagen', 'v_draak', 'sp_hobbel', 'fi_haai', 'fo_skelet', 'x_newyork3', 'n_bierfiets', 'n_teleurdraai', 'n_piratenkist']);
const kunst = it => it.shown && ANDERSOM.has(it.id) ? `<g transform="translate(100 0) scale(-1 1)">${D(it).art}</g>` : D(it).art;
const tapItem = (it, x, y, s, extra = '', vak = [x, y, s, s]) => `<g class="tap" role="button" tabindex="0" aria-label="${D(it).n}, ${eur(it.shown ? tagPrice(it) : worth(it))}" data-a="goto" data-v="${it.uid}" data-plek="${it.shown ? groepVan(it) + ':' + it.plek : 'opslag:0'}">${re(...vak, 'transparent')}<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="-6 -6 112 112">${kunst(it)}</svg>${extra}</g>`;
const priceCard = (it, x, y, w = 44) => { const h = w * .32; return shade(x, y + h, w * .56, h * .3) + re(x - w / 2, y, w, h, 'url(#kaartje)', 1.6) + `<text x="${x}" y="${y + h * .78}" text-anchor="middle" font-size="${Math.min(w * .26, w * 1.55 / eur(tagPrice(it)).length).toFixed(1)}" font-weight="800" fill="#2a2018">${eur(tagPrice(it))}</text>`; };
/** Een zin op een donker bordje; de letters worden kleiner tot de zin past. */
const bordje = (t, y, w, max = 14) => { const f = Math.min(max, (w - 14) / (t.length * .56)); return re(200 - w / 2, y - 14, w, 28, '#000000a0', 5) + `<text x="200" y="${y + f * .35}" text-anchor="middle" font-size="${f.toFixed(1)}" font-weight="800" fill="#fff">${t}</text>`; };
/** De kassa van de klant af gezien: schuin, met de toetsen naar jou toe. */
const kassaAchter = () => `${shade(16, 165, 19, 4)}<image href="img/${kassaBeeld('a')}.webp" x="-7" y="125" width="46" height="46" pointer-events="none"/>`;
const viewBoxed = (label, defs, body, top = 4) => `<svg class="scene" viewBox="12 ${top} 376 ${326 - top}" preserveAspectRatio="xMidYMax meet" role="group" aria-label="${label}"><defs>${soft + goldDef + plaqueDef + defs}</defs>${body}</svg>`;

/* ---------- waar hoort iets in de winkel? ---------- */
const HANGS = ['affiche', 'graffiti', 'contract', 'shirt', 'gitaar', 'egitaar', 'gitaar59', 'viool', 'sabel', 'zwaard', 'musket', 'kruisboog', 'propeller', 'neon', 'kaart', 'masker',
  'n_zeis', 'n_jadezwaard', 'r_gladius', 'gv_bijl', 'n_goedendag', 'n_ploertendoder', 'n_donderbus', 'n_pijlengoud', 'n_wandelstok', 'n_bijl', 's_drietand', 'e_staf', 'vi_runen', 'fi_zweep', 'n_supercape', 'gs_mantel', 'jack', 'n_smeerolie', 'n_uniform', 'n_cocktail', 'n_korset', 'x_haven4', 'malien', 'mo_sjaal', 'n_bokslegende', 'x_rio2', 'ju_quetzal', 'koekoek', 'spoorklok', 'r_mozaiek', 'gr_dolfijn', 'gr_kaart', 'x_lasvegas4', 'ukelele', 'n_gitaarbrand', 'beddenpan'];
/** muur, glas (kleine dingen in de toonbankvitrine) of kast (grote dingen in de wandetalage). Er staat nooit iets in het looppad. */
const spotOf = it => D(it).cat === 'schilderij' || D(it).hang || HANGS.includes(it.id) ? 'muur' : cmOf(it) <= 20 ? 'glas' : 'kast';
/* Getekende maat, afgeleid van de echte centimeters: hoe groot iets is naast het grootste dat op die plek past. Alleen piepkleine dingen zijn iets groter dan echt, anders zie je een munt niet meer. */
const relOf = (it, top = PLANKMAX, min = .5, macht = .6) => Math.max(min, Math.min(1, (cmOf(it) / top) ** macht)), relGlas = it => relOf(it, 20, .56, .42);
/** Een groot stuk op ware grootte: hij staat met zijn onderkant op (x, y), px = zoveel pixels per centimeter. Breder dan het podium mag niet, dan staat hij schuin. */
const staat = (it, x, y, px, breed, kaartje = '') => {
  const [l, t, b, h] = VLOERVORM[it.id] || [0, 0, 100, 100], k = Math.min(cmOf(it) * px / Math.max(b, h), breed / b), s = 112 * k, f = n => +n.toFixed(1), l2 = it.shown && ANDERSOM.has(it.id) ? 100 - l - b : l;
  return shade(f(x), f(y - k), f(b * k * .52), f(Math.max(1.5, b * k * .07))) + tapItem(it, f(x - (l2 + b / 2 + 6) * k), f(y - (t + h + 6) * k), f(s), kaartje, [f(x - b * k / 2), f(y - h * k), f(b * k), f(h * k)]);
};
const HALMAAT = .8, VLOERVOOR = 178;
const bySize = a => [...a].sort((p, q) => cmOf(q) - cmOf(p) || p.uid - q.uid);
/** De kat is altijd maar op één plek tegelijk: in de winkel, op de stoep bij de parkeerplaats of in de opslag (zie kat.js). */
const catAt = () => ['zaal', 'parkeer', 'zaal', 'magazijn', 'zaal'][(S.day * 2 + S.left) % 5];
const f1 = n => +n.toFixed(1);
const openSign = (x, y, w) => { const h = w * .46; return ln(`M${x + w * .12} ${y}L${x + w / 2} ${y - w * .22}L${x + w * .88} ${y}`, '#3a3028', Math.max(.6, w * .025)) + [['sOpen', '#1f7a4d', tl('OPEN')], ['sDicht', '#a32a24', tl('DICHT')]].map(a => `<g class="${a[0]}">${re(x, y, w, h, '#f4ecd9', w * .05) + re(x + w * .035, y + w * .035, w * .93, h - w * .07, a[1], w * .035)}<text x="${x + w / 2}" y="${y + h * .72}" text-anchor="middle" font-size="${(h * .58).toFixed(1)}" font-weight="900" fill="#fdf6e6">${a[2]}</text></g>`).join(''); };

function roomSvg() {
  const d = decor(), { T, wood } = d, zf = zaalDiep(), f = n => +n.toFixed(1), W = 74, C = 42, B = 64, TOP = 10, DECK = 36, KT = -27, KB = 6, CE = -62, near = .6, ce = zf - .45;
  const Q = (x, y, z) => [f(200 + x * 4 / z), f(138 + y * 4 / z)], quad = (a, c) => pt('M' + a.map(p => p.join(' ')).join('L') + 'Z', c);
  const side = (x, y1, y2, z1, z2, c) => quad([Q(x, y1, z1), Q(x, y1, z2), Q(x, y2, z2), Q(x, y2, z1)], c), flat = (y, x1, x2, z1, z2, c) => quad([Q(x1, y, z1), Q(x2, y, z1), Q(x2, y, z2), Q(x1, y, z2)], c), front = (x1, x2, y1, y2, z, c) => quad([Q(x1, y1, z), Q(x2, y1, z), Q(x2, y2, z), Q(x1, y2, z)], c);
  /* Alles staat hier op precies dezelfde plek als in de vitrine en aan de muur van dichtbij.
     Klein spul ligt in de glazen toonbanken, te beginnen links vooraan naast de kassa.
     Vitrine: de linkerhelft van een vel staat links, de rechterhelft rechts, en elk volgend vel staat verder naar achter.
     Muur: elk vel is een hele wand, om en om links en rechts. Vakken lopen van voor (a) naar achter (b), in pixels vanaf het midden. */
  const cells = (from, to, n) => Array.from({ length: n }, (_, i) => { const r = (to / from) ** (1 / n), a = from * r ** i, b = a * r; return { a, b, c: (a + b) / 2 }; });
  const glass = cells(188, C * 4 / ce, [2, 3, 3, 4, 5][maat()]), eind = W * 4 / (zf - .08), put = { muur: [], kast: [] }, kast = [], leegte = [], vrij = [];
  const op = g => { const a = []; for (const it of opPlek(g)) a[it.plek] = it; return a; };
  const vak = (g, i, p) => vrij.push(`<path class="plek" data-plek="${g}:${i}" d="M${p.map(q => q.map(f).join(' ')).join('L')}Z"/>`), schuin = (s, o, y0, y1) => [[200 + s * o.a, 138 + y0 * o.a / W], [200 + s * o.b, 138 + y0 * o.b / W], [200 + s * o.b, 138 + y1 * o.b / W], [200 + s * o.a, 138 + y1 * o.a / W]];
  { // wandkasten: voor elke plek een vak, met dezelfde planken en kolommen als de vitrine
    const its = op('vitrine'), { alle, cols, rows } = vitrineVorm(), half = cols / 2, n = Math.ceil(alle / VEL.vitrine), diep = cells(190, eind, n * half), y0 = KT + 2, h = (KB - y0) / rows;
    for (let i = 0; i < (n > 1 ? n * VEL.vitrine : cols * rows); i++) {
      const v = Math.floor(i / VEL.vitrine), p = i % VEL.vitrine, r = Math.floor(p / cols), c = vitrineKol(p, cols), s = c < half ? -1 : 1, o = diep[v * half + (s < 0 ? c : cols - 1 - c)], top = y0 + r * h, base = top + h, it = its[i], rand = (o.a - o.b) * .035, a = { a: o.a - rand, b: o.b + rand };
      if (i >= alle) { kast.push(quad(schuin(s, o, top, base), wood[0]) + quad(schuin(s, { a: o.a - rand * 2.5, b: o.b + rand * 2.5 }, top + h * .14, base - h * .14), wood[1]) + quad(schuin(s, o, base - .5, base), '#00000055')); continue; }
      kast.push(quad(schuin(s, o, top, base), wood[1]) + quad(schuin(s, a, top + .5, base - .9), 'url(#stof)') + quad(schuin(s, a, top + .5, top + 2), '#00000038') + quad(schuin(s, o, base - .9, base), wood[0]) + quad(schuin(s, o, base - .9, base - .6), '#ffffff66')); vak('vitrine', i, schuin(s, a, top + .5, base - .9));
      if (!it) continue; const X = o.c, H = (h - 1.6) / W, y = base - .9, k = Math.min((a.a - a.b) * .98, H * X / (1 + H / 2) * 1.05) * relOf(it, PLANKMAX, .55, .5);
      put.kast.push({ it, x: 200 + s * X, y: 138 + y / W * (y > 0 ? X - k / 2 : X) + k * .06, k });
    }
  }
  /** Hangt een lijst plat tegen de zijmuur, meebuigend met het perspectief. */
  const hang = o => {
    const zl = o.s < 0 ? o.a[0] : o.a[1], zr = o.s < 0 ? o.a[1] : o.a[0], a = Q(o.s * W, o.y0, zl), b = Q(o.s * W, o.y0, zr), a2 = Q(o.s * W, o.y1, zl), b2 = Q(o.s * W, o.y1, zr), mt = (a[1] + a2[1]) / 2, mb = (b[1] + b2[1]) / 2, h = ((a2[1] - a[1]) + (b2[1] - b[1])) / 2;
    const m = [(b[0] - a[0]) / o.lb, (mb - mt) / o.lb, 0, h / o.lh, a[0], mt - h / 2].map(n => n.toFixed(4)).join(' ');
    return muurStuk(o.it, `matrix(${m})`, o.lb, o.lh);
  };
  { // muur: schilderijen, instrumenten en wapens
    const its = op('muur'), per = perVel('muur'), rows = per / 3, n = Math.ceil(vellen('muur') / 2), diep = cells(174, W * 4 / zf + 2, n * 3), h = 22.5 / rows;
    for (let i = 0; i < zetels('muur'); i++) {
      const v = Math.floor(i / per), p = i % per, s = v % 2 ? 1 : -1, c = p % 3, o = diep[(v >> 1) * 3 + (s < 0 ? c : 2 - c)], y = -57.5 + (Math.floor(p / 3) + .5) * h, it = its[i]; vak('muur', i, schuin(s, o, y - h * .47, y + h * .47));
      const [lb, lh] = lijstMaat(it, rows), u = Math.min(h * .92 / muurRuimte(rows)[1], 2 * W * (o.a - o.b) / (o.a + o.b) * .95 / muurRuimte(rows)[0]), a = lb * u / 2 / W, X = 2 * o.a * o.b / (o.a + o.b), q = { s, it, lb, lh, a: [W * 4 / X * (1 - a), W * 4 / X * (1 + a)], y0: y - lh * u / 2, y1: y + lh * u / 2 };
      it ? put.muur.push(q) : leegte.push(hang(q));
    }
  }
  const row = k => put[k].map(o => shade(f(o.x), f(o.y - 1), f(o.k * .5), f(o.k * .09)) + tapItem(o.it, f(o.x - o.k / 2), f(o.y - o.k), f(o.k))).join('');
  /* Groot spul staat rechts op het podium: per vel twee stukken op de onderste tree en twee op de bovenste. Net als van dichtbij is links verder weg. */
  const groot = op('vloer'), nV = zetels('vloer'), kolV = 2 * Math.ceil(nV / VEL.vloer), vloer = [], trede = [[48.5, 46], [64, 36]].map(([x, y]) => ({ x, y, c: cells(VLOERVOOR, x * 4 / (ce - .12), kolV) }));
  for (const r of [1, 0]) for (let c = kolV - 1; c >= 0; c--) {
    const i = (c >> 1) * VEL.vloer + r * 2 + (c % 2 ? 0 : 1), o = trede[r], q = o.c[c], it = groot[i]; if (i >= nV) continue;
    const y = 138 + o.y / o.x * q.c, m = Math.min(q.a - q.b, 62) * 1.04; vrij.push(`<path class="plek" data-plek="vloer:${i}" d="M${f(200 + q.c - m / 2)} ${f(y - m)}h${f(m)}v${f(m * 1.05)}h${f(-m)}Z"/>`);
    vloer.push(it ? staat(it, 200 + q.c, y, q.c / o.x / 3 * HALMAAT, q.c / o.x * 34) : `<ellipse cx="${f(200 + q.c)}" cy="${f(y - 1)}" rx="${f(m * .36)}" ry="${f(m * .07)}" fill="#ffffff10" stroke="#ffffff55" stroke-width=".8" stroke-dasharray="3 2.500" pointer-events="none"/>`);
  }
  /* Klein spul in de glazen toonbank links: twee planken, van voor naar achter, vijf naast elkaar per vel. */
  const klein = op('balie'), nK = zetels('balie'), PLANK = 22.8, zE = ce - .06, bakken = cells(144, 200 / (ce - .1), vellen('glas') * 5), bak = [], kassakast = [], bakKassa = [];
  /* Het kastje in de houten balie onder de kassa: drie planken van twee, dichtbij en dus lekker groot. */
  { const y0 = 13.5, h = 7.6, vlak = (a, b, t, u, k) => quad([[a, t], [b, t], [b, u], [a, u]].map(([x, y]) => [f(200 - x), f(138 + y * x / C)]), k), kol = [[223, 187.500], [185.500, 156]]; kassakast.push(vlak(226, 153, y0 - 1, y0 + 3 * h + .8, '#00000066') + vlak(225, 154, y0 - .7, y0 + 3 * h + .5, wood[0]) + vlak(225, 154, y0 - .7, y0 - .35, '#ffffff40'));
    for (let c = 0; c < KASSAKAST; c++) { const i = 10 + c, [a, b] = kol[c % 2], t = y0 + Math.floor(c / 2) * h, u = t + h - .5, x = (a + b) / 2, it = klein[i]; if (i >= nK) { kassakast.push(vlak(a, b, t, u, wood[1]) + vlak(a - 4, b + 3, t + 1, u - 1, '#00000022')); continue; }
      kassakast.push(vlak(a, b, t, u, 'url(#stof)') + vlak(a, b, t, t + .4, '#fff0d0aa') + vlak(a, b, u - .35, u, '#ffffff77')); vrij.push(`<path class="plek" data-plek="balie:${i}" d="M${[[a, t], [b, t], [b, u], [a, u]].map(([q, y]) => `${f(200 - q)} ${f(138 + y * q / C)}`).join('L')}Z"/>`);
      if (it) { const k = f(26 * relGlas(it)), y = 138 + (u - .4) * x / C; bakKassa.push(shade(f(200 - x), f(y), f(k * .42), f(k * .08)) + tapItem(it, f(200 - x - k / 2), f(y - k), k)); } } }
  for (let i = nK - 1; i >= 0; i--) {
    if (i > 9 && i < 16) continue; const j = i < 10 ? i : i - KASSAKAST, p = j % 10, q = bakken[Math.floor(j / 10) * 5 + p % 5], Y = p < 5 ? PLANK : DECK - .4, x = 200 - q.c, y = 138 + Y / 50 * q.c, m = Math.min(Math.max(q.a - q.b, 9) * 1.12, 11.6 / 50 * q.c), it = klein[i];
    vrij.push(`<path class="plek" data-plek="balie:${i}" d="M${f(x - (q.a - q.b) / 2)} ${f(y - m * 1.1)}h${f(q.a - q.b)}v${f(m * 1.2)}h${f(q.b - q.a)}Z"/>`); if (!it) continue; const k = f(m * relGlas(it));
    bak.push([-q.c, shade(f(x), f(y), f(k * .42), f(k * .09)) + tapItem(it, f(x - k / 2), f(y - k), k)]);
  }
  const diepte = side(.5 - B, TOP + .5, DECK, 1.13, ce, 'url(#stof)') + front(.5 - B, -C, TOP + .5, DECK, ce, stof()[0]) + flat(DECK - .1, -C, .5 - B, 1.13, ce, stof()[1]) + side(1 - B, TOP + .5, TOP + 2, 1.13, ce, '#fff0d0cc');
  const plank = diepte + flat(PLANK, -C - .6, .6 - B, 1.13, zE, '#dff4f62e') + side(-C - .6, PLANK, PLANK + .5, 1.13, zE, '#e9fffb99');
  /* Tikvlakken: tik ergens op en je zweeft erheen. */
  const zones = [], zone = (g, v, p) => { const d = p.map(q => q.map(f)); zones.push({ g, v, x: d.reduce((a, q) => a + q[0], 0) / 4, y: d.reduce((a, q) => a + q[1], 0) / 4, h: `<path class="zone" data-a="kijk" data-v="${g}:${v}" role="button" tabindex="0" aria-label="${LOOKS[g]}" d="M${d.map(q => q.join(' ')).join('L')}Z"/>` }); }, deel = (a, v, n) => ({ a: a[v * n].a, b: a[v * n + n - 1].b });
  { const n = vellen('vitrine'), h = vitrineVorm().cols / 2, a = cells(190, eind, n * h); for (let i = 0; i < n; i++) for (const s of [-1, 1]) zone('vitrine', i, schuin(s, deel(a, i, h), KT, KB)); }
  { const n = Math.ceil(vellen('muur') / 2), a = cells(174, W * 4 / zf + 2, n); for (let i = 0; i < vellen('muur'); i++) zone('muur', i, schuin(i % 2 ? 1 : -1, a[i >> 1], -60, -29)); }
  { const n = vellen('glas'), a = cells(150, C * 4 / ce, n); for (let i = 0; i < n; i++) { const o = a[i]; zone('glas', i, [[200 - o.a, 138 + TOP * o.a / C], [200 - o.b, 138 + TOP * o.b / C], [200 - o.b, 138 + 48 * o.b / C], [200 - o.a, 138 + 48 * o.a / C]]); } }
  { const n = vellen('vloer'), a = cells(230, 41 * 4 / ce, n); for (let i = 0; i < n; i++) { const o = a[i]; zone('vloer', i, [[200 + o.a, 138 + 10 * o.a / 41], [200 + o.b, 138 + 10 * o.b / 41], [200 + o.b, 138 + 52 * o.b / 41], [200 + o.a, 138 + 52 * o.a / 41]]); } }
  const loep = (S.zw || 0) > 3 ? '' : zones.filter(z => z.v === 0 || z.g === 'muur' && z.v === 1).map(z => `<g class="loep" transform="translate(${f(z.x)} ${f(z.y)})"><circle r="9" fill="#fff8e6" stroke="#2a1f16" stroke-width="1.500"/><path d="M-1 -4.200A3.200 3.200 0 1 1 -1 2.200A3.200 3.200 0 1 1 -1 -4.200M1.400 1.400L4.600 4.600" fill="none" stroke="#2a1f16" stroke-width="1.800" stroke-linecap="round"/></g>`).join('');
  const hoek = `<image href="img/hoek-${skinOf()}.webp" x="-130" y="130" width="220" height="200" pointer-events="none"/>${kassaAchter()}`;
  const reflect = s => pt('M' + [Q(s * C, TOP, near), Q(s * C, TOP, ce), Q(s * C, DECK, ce), Q(s * C, DECK, near)].map(p => p.join(' ')).join('L') + 'Z', 'url(#glas)') + glass.filter((_, i) => i % 2 === 0).map(c => { const z1 = C * 4 / c.a, z2 = C * 4 / c.b, m = z1 + (z2 - z1) * .45, q = z1 + (z2 - z1) * .75; return pt('M' + [Q(s * C, TOP, m), Q(s * C, TOP, q), Q(s * C, DECK, z1 + (q - m)), Q(s * C, DECK, z1)].map(p => p.join(' ')).join('L') + 'Z', '#ffffff17'); }).join('');
  const name = shopName(), sw = Math.max(16, Math.min(37, name.length * 3.200)), [dx, dy] = Q(-25, -17, zf), [ex, ey] = Q(25, FL, zf), win = [dx, dy, f(ex - dx), f(ey - dy)], [sx, sy] = Q(-sw, -36, zf), [tx, ty] = Q(sw, -21, zf);
  return viewBoxed(tl('Je winkelzaal'), grad('vsky', d.sky[0], d.sky[1]) + grad('lijst', '#6b4a2c', '#3d2816') + grad('glas', '#dff2ff26', '#dff2ff05') + grad('stof', ...stof()),
    DARK + `<svg x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" viewBox="${win.join(' ')}">${outsideView(d, win)}<g id="mobout"></g>` + [['leafL', win[0], 1], ['leafR', 200, 0]].map(([id, x, l]) => `<g id="${id}" data-w="${f(win[2] / 2)}">${re(x, win[1], f(win[2] / 2), win[3], '#dff4ff24')}${pt(`M${x + 2} ${win[1] + win[3] * .7}L${f(x + win[2] * .3)} ${win[1]}H${f(x + win[2] * .42)}L${x + 2} ${win[1] + win[3] * .95}Z`, '#ffffff1f')}<rect x="${f(x + .7)}" y="${win[1]}" width="${f(win[2] / 2 - 1.4)}" height="${win[3]}" fill="none" stroke="#4a4038" stroke-width="1.700"/>${re(f(l ? 200 - 4.500 : 200 + 3.200), f(win[1] + win[3] * .5), 1.200, 9, '#d8b264', .6)}</g>`).join('') + '</svg>' +
    verf([win[0], win[1], win[2], win[3]]) + shot(`zaal-${skinOf()}-${zf.toFixed(1)}${fnaam()}${paintOf()}`) + openSign(f(Q(-49, -8, zf)[0]), Q(-49, -8, zf)[1], f(19 * 4 / zf)) +
    re(f(sx - 1), f(sy + 1), f(tx - sx + 2), f(ty - sy + 1), '#00000055', 1.500) + re(sx, sy, f(tx - sx), f(ty - sy), 'url(#bord)', 1) + `<rect x="${f(sx + 1)}" y="${f(sy + 1)}" width="${f(tx - sx - 2)}" height="${f(ty - sy - 2)}" rx=".6" fill="none" stroke="#c9a050" stroke-width=".6"/>` + signText(200, f(ty - (ty - sy) * .24), f((tx - sx) * .84), f((ty - sy) * .7), name) +
    kast.join('') + leegte.join('') + vrij.join('') + zones.map(z => z.h).join('') + '<path class="zone" data-a="kijk" data-v="glas:0" d="M-130 96H48V330H-130Z"/>' + put.muur.map(hang).join('') + row('kast') + posterZaal() + ikZaal() + plank + bak.sort((a, b) => b[0] - a[0]).map(b => b[1]).join('') + `<g pointer-events="none">${reflect(-1) + side(-C, TOP - .3, TOP + .7, 1.13, ce, '#e8fbffcc') + side(-C, DECK - .6, DECK + .3, 1.13, ce, '#ffffff66') + [C * 4 / 1.13, ...cells(C * 4 / 1.13, C * 4 / ce, 3).map(q => q.b)].map(x => ln(`M${f(200 - x)} ${f(138 + TOP * x / C)}V${f(138 + DECK * x / C)}`, '#e8fbffaa', f(x / 90))).join('')}</g>` + hoek + kassakast.join('') + `<path class="zone" data-a="kijk" data-v="glas:0" d="M-130 96H48V330H-130Z"/>` + bakKassa.join('') + vloer.join('') + `<rect class="sDicht" x="-1200" y="-900" width="2800" height="1800" fill="#0c081448" pointer-events="none"/><g id="mob"></g>${loep}` +
    (T.fall && !d.far ? Array.from({ length: 9 }, (_, i) => `<g transform="translate(${-10 + i * 50} 0)"><g class="fall ${T.fall === 'bubble' || T.fall === 'ghost' ? 'rise' : ''}" style="animation-delay:-${i * 1.7 % 9}s;animation-duration:${8 + i % 4}s"><g transform="translate(0 ${(i * 67) % 230}) scale(.6)">${FALL[T.fall]()}</g></g></g>`).join('') : '')).replace('class="scene"', 'class="scene room"');
}

/* ---------- de vitrine van dichtbij ---------- */
const leeg = (g, i, x, y, w, h) => `<rect class="plek" data-plek="${g}:${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
function vitrineSvg() {
  const its = opPlek('vitrine'), { alle, cols, rows } = vitrineVorm(), v0 = vel * VEL.vitrine, cap = Math.min(VEL.vitrine, alle - v0), cw = 332 / cols, rh = 222 / rows, s = Math.min(cw - 10, rh - 30, 96);
  let body = '';
  for (let r = 0; r < rows; r++) {
    const y = 40 + (r + 1) * rh;
    body += re(34, y - 1, 332, 9, '#00000030') + re(34, y - 6, 332, 6, '#dff4f638') + re(34, y, 332, 2, '#e9fffbcc', 1);
    for (let q = r * cols; q < (r + 1) * cols; q++) {
      const p = v0 + q, x = 34 + cw * (vitrineKol(q, cols) + .5), it = q < cap && its.find(i => i.plek === p), k = it && s * relOf(it);
      // wat nog niet is uitgebreid blijft dicht; elk open vak is een echte plek
      if (q >= cap) { body += re(x - cw / 2, y - rh + (r ? 9 : 0), cw, rh - (r ? 9 : 0), 'url(#luik)') + `<rect x="${x - cw / 2 + 5}" y="${y - rh + 14}" width="${cw - 10}" height="${rh - 20}" rx="2" fill="none" stroke="#00000040" stroke-width="1.500"/>`; continue; }
      body += `<rect x="${x - cw / 2 + 4}" y="${y - rh + 13}" width="${cw - 8}" height="${rh - 20}" rx="4" fill="#ffffff0b" stroke="#ffffff24"/>` + leeg('vitrine', p, x - cw / 2 + 4, y - rh + 14, cw - 8, rh - 20) + (it ? shade(x, y - 4, s * .5, 6) + tapItem(it, x - k / 2, y - 15 - k, k, priceCard(it, x, y - 14, Math.min(58, cw - 12))) : '');
    }
  }
  return viewBoxed(tl('Je vitrine van dichtbij'), grad('luik', decor().wood[0], decor().wood[1]), DARK + verf() + shot(`vitrine-${skinOf()}${paintOf()}`) + body + `<g pointer-events="none">${pt('M60 34H120L34 230V90Z', '#ffffff12') + pt('M150 34H172L34 266V262Z', '#ffffff0d') + pt('M366 130V190L300 266H250Z', '#ffffff0d')}</g>`);
}

/* ---------- de glazen toonbank van dichtbij ---------- */
function glasSvg() {
  const its = opPlek('balie'), alle = zetels('balie'), v0 = glasVan(vel), cw = 318 / 5; let body = '';
  if (!vel) { // het kastje in de houten balie, onder de kassa
    const w = 48, h = 43, x0 = -15, y0 = 127; body += re(x0 - 3, y0 - 3, 2 * w + 6, 3 * h + 5, 'url(#luik)', 2) + re(x0 - 3, y0 - 3, 2 * w + 6, 1.5, '#ffffff40', 1);
    for (let c = 0; c < KASSAKAST; c++) {
      const p = 10 + c, x = x0 + w * (c % 2 + .5), y = y0 + h * (Math.floor(c / 2) + 1), it = its.find(q => q.plek === p), k = it && 41 * relGlas(it);
      if (p >= alle) { body += `<rect x="${x - w / 2 + 2}" y="${y - h + 2}" width="${w - 4}" height="${h - 5}" rx="2" fill="#00000022" stroke="#00000040" stroke-width="1.500"/>`; continue; }
      body += re(x - w / 2 + 1, y - h + 1, w - 2, h - 3, 'url(#stof)', 1) + re(x - w / 2 + 1, y - h + 1, w - 2, 1.5, '#fff0d0cc') + re(x - w / 2 + 1, y - 3, w - 2, 1, '#ffffffaa') + leeg('balie', p, x - w / 2 + 1, y - h + 1, w - 2, h - 3) + (it ? shade(x, y - 10, k * .45, 2.5) + tapItem(it, x - k / 2, y - 5 - k, k, priceCard(it, x, y - 13, 36)) : '');
    }
  }
  for (const r of [0, 1]) {
    const y = r ? 258 : 194; if (!r) body += re(84, y, 318, 7, '#00000030') + re(84, y - 5, 318, 5, '#dff4f638') + re(84, y, 318, 1.6, '#e9fffbcc', 1);
    for (let c = 0; c < 5; c++) {
      const q5 = r * 5 + c, p = v0 + q5, x = 84 + cw * (c + .5), it = its.find(q => q.plek === p), k = it && 47 * relGlas(it);
      if (p >= alle) { body += re(x - cw / 2, y - 62, cw, 62, 'url(#luik)') + `<rect x="${x - cw / 2 + 4}" y="${y - 57}" width="${cw - 8}" height="52" rx="2" fill="none" stroke="#00000040" stroke-width="1.500"/>`; continue; }
      body += `<rect x="${x - cw / 2 + 3}" y="${y - 60}" width="${cw - 6}" height="57" rx="4" fill="#ffffff0b" stroke="#ffffff24"/>` + leeg('balie', p, x - cw / 2 + 3, y - 61, cw - 6, 59) + (it ? shade(x, y - 14, k * .45, 4) + tapItem(it, x - k / 2, y - 13 - k, k, priceCard(it, x, y - 14, 42)) : '');
    }
  }
  return viewBoxed(LOOKS.glas, grad('luik', decor().wood[0], decor().wood[1]) + grad('stof', ...stof()) + '<clipPath id="achterbalie"><path d="M-200 -300H600V119H-200Z"/></clipPath>', DARK + verf() + shot(`glas-${skinOf()}${paintOf()}`) +
    `<g clip-path="url(#achterbalie)" pointer-events="none"><g transform="translate(34 119) scale(1.18) translate(-6 -168)">${ikZaal() + kassaAchter()}</g></g>` + (vel ? '' : posterDichtbij()) + body + `<g pointer-events="none">${pt('M120 126H160L112 262H84V228Z', '#ffffff12') + pt('M300 126H318L270 262H252Z', '#ffffff0d')}</g>`);
}

/* ---------- de opslagkamer ---------- */
const opslagBeeld = () => `opslag-${away() ? S.at + fnaam() : HOMES[S.pand].n}`;
function magazijnSvg() {
  const its = storage().filter(i => !D(i).card), show = its.slice(vel * VEL.magazijn, (vel + 1) * VEL.magazijn), spots = []; for (const y of [102, 182, 262]) for (const x of [26, 88, 150, 212]) spots.push([x, y]);
  return viewBoxed(tl('Je opslagkamer'), '', DARK + shot(opslagBeeld()) +
    '<rect class="plek" data-plek="opslag:0" x="18" y="26" width="260" height="242" rx="5"/>' + spots.map(([x, y], i) => vel * VEL.magazijn + i < storeCap() && !show[i] ? `<rect x="${x + 2}" y="${y - 52}" width="52" height="50" rx="4" fill="#ffffff0d" stroke="#ffffff45" stroke-dasharray="5 4" pointer-events="none"/>` : show[i] ? (k => shade(x + 28, y, k * .47, 4) + tapItem(show[i], f1(x + 28 - k / 2), f1(y + 2 - k), k))(f1(64 * relOf(show[i], 120, .4, .5))) : '').join('') +
    re(300, 134, 70, 18, 'url(#kaartje)', 2) + `<text x="335" y="147" text-anchor="middle" font-size="12" font-weight="800" fill="#2a2018">${tl`${S.pawns.length} in pand`}</text>` + '<g id="mob"></g>' +
    werkbankSvg() + (its.length ? '' : re(36, 128, 222, 32, '#000000a0', 6) + `<text x="147" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${tl`Hier ligt nog niets van jou`}</text>`));
}

/* ---------- de voorgevel ---------- */
/** De stad links en rechts achter het gebouw. */
const achterGevel = (view, k, n, licht) => [-406, 366].map(x => `<svg x="${x}" y="-150" width="440" height="446" viewBox="-20 -10 440 306" preserveAspectRatio="xMidYMax slice">${scenery(view, k, n, licht)}</svg>`).join('');
/** Buiten kijk je van verder weg, zodat je het hele gebouw ziet, met het dak en de zijvleugels. */
const GEVELVAK = [-116, -122, 632, 446];
/** De ramen van de zijvleugels (render/bouw.py): elk twee ruiten breed met een plank halverwege. [midden, onderkant], om en om links en rechts, eerst onderin. */
const VLEUGELRAAM = () => { const uit = [], n = Math.min(2, stadFase()); for (const y of [246, 177]) for (const x of [28, 84]) for (let v = 0; v < n; v++) uit.push([v ? 398 + 112 - x : -108 + x, y]); return uit; };
function buitenSvg() {
  const d = decor(), name = shopName(), { cols } = vitrineVorm(), kast = opPlek('vitrine'), eerst = kast.slice(0, 6), raam = VLEUGELRAAM(), zij = kast.slice(6, 6 + raam.length), kol = i => vitrineKol(i.plek % VEL.vitrine, cols) / cols; // alleen wat echt in de vitrine ligt; spullen achter de toonbank zie je buiten niet
  // het raam heeft twee planken: wat in de vitrine hoger ligt staat hier boven, van links naar rechts in dezelfde volgorde
  const boven = eerst.length > 3 ? eerst.slice(0, eerst.length - 3) : [], links = a => a.sort((p, q) => kol(p) - kol(q)), its = [...links(eerst.slice(boven.length)), ...links(boven)];
  return viewBoxed(tl('Je winkel van buiten'), grad('vsky', d.sky[0], d.sky[1]) + grad('straat', '#00000000', '#00000066'),
    `<rect x="-1500" y="-1200" width="3400" height="1800" fill="url(#vsky)"/>` + hemel(-116, -122, 632, 260, [.9, .2], 17) + achterGevel(d.view, d.k) + re(-1500, 288, 3400, 900, '#4a474c') + shot('gevel-' + skinOf() + fnaam() + lichtNaam()) +
    its.map((it, i) => (k => shade(77 + i % 3 * 66, i < 3 ? 250 : 166, k * .5, 4) + tapItem(it, 77 + i % 3 * 66 - k / 2, (i < 3 ? 252 : 167) - k, k))(Math.min(i < 3 ? 66 : 60, Math.max(26, cmOf(it) * 1.1)))).join('') + (its.length ? '' : re(74, 196, 138, 28, '#000000a0', 5) + `<text x="143" y="215" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${tl`Lege etalage`}</text>`) +
    zij.map((it, i) => (([x, y], k) => shade(x, y - 1, f1(k * .46), 3) + tapItem(it, f1(x - k / 2), f1(y + 1 - k), k))(raam[i], f1(Math.min(54, Math.max(26, cmOf(it) * 1.1))))).join('') +
    (zij.length ? `<g pointer-events="none">${[-108, 398].slice(0, zij.length > 1 ? Math.min(2, stadFase()) : 1).map(x => pt(`M${x + 14} 113H${x + 34}L${x + 8} 245H${x}V190Z`, '#ffffff1c') + pt(`M${x + 78} 113H${x + 88}L${x + 66} 245H${x + 58}Z`, '#ffffff14')).join('')}</g>` : '') +
    `<g pointer-events="none">${re(40, 92, 206, 158, '#cfe8f512') + pt('M60 92H96L50 250H40V170Z', '#ffffff24') + pt('M150 92H166L120 250H104Z', '#ffffff1a')}</g><rect class="sDicht" x="40" y="92" width="206" height="158" fill="#0c0814a0" pointer-events="none"/><rect class="sDicht" x="267" y="92" width="91" height="196" fill="#0c0814a0" pointer-events="none"/>` +
    `<g id="leafR">${pt('M267 93H357V288H267ZM276 106V222H348V106Z', 'url(#deur)').replace('/>', ' fill-rule="evenodd"/>') + re(276, 106, 72, 116, '#dff1fa1c') + pt('M280 210L330 106H344L284 222H276Z', '#ffffff1c') + re(276, 232, 72, 44, '#00000022', 1) + openSign(289, 146, 46) + ci(273, 236, 3, '#d8b264')}</g>` +
    signText(200, 55, Math.min(280, name.length * 19), 26, name).replace('<text', '<text stroke="#2c1a0c" stroke-width="4" stroke-linejoin="round" paint-order="stroke"') + `<g id="mob"></g>` + schemer(150, 420)).replace('</defs>', grad('deur', d.wood[0], d.wood[1]) + '</defs>').replace('12 4 376 322', GEVELVAK.join(' '));
}
/* ---------- de muur met schilderijen, instrumenten en wapens ---------- */
/** Drie kolommen onder de drie lampen. Elke lijst heeft de vorm van wat erin hangt; de winkelzaal gebruikt dezelfde maten. */
const PANEEL = { x: [81, 200, 319], y0: 27, y1: 246 }, KAARTJE = 19, muurRij = rows => (PANEEL.y1 - PANEEL.y0) / rows;
/** Hoe breed en hoog een lijst mag worden bij zoveel rijen. */
const muurRuimte = rows => [112, Math.min(150, muurRij(rows) - KAARTJE - 5)];
const isDoek = it => D(it).cat === 'schilderij';
/** De maat van de lijst om een stuk: breed voor een zwaard, hoog voor een cape. Een lege lijst is altijd even groot. */
function lijstMaat(it, rows) {
  const [B, H] = muurRuimte(rows), m = it && MUURMAAT[it.id], v = !it ? 1.2 : m ? Math.max(.62, Math.min(2.2, isDoek(it) ? m[3] / m[4] : (m[3] + 14) / (m[4] + 14))) : 1, b = Math.min(B, H * v, rows === 1 && v < 1.5 ? 104 : B) * (it ? relOf(it, 130, .6, .4) : 1); return [b, b / v];
}
/** Een lijst van b bij h met het stuk erin, of leeg. Een schilderij heeft zijn eigen lijst al. */
function muurStuk(it, plaats, b, h, extra = '') {
  const [lk, ld] = LIJST(), p = (n, k, w) => `<rect x="${n}" y="${n}" width="${b - 2 * n}" height="${h - 2 * n}" rx="1.500" fill="none" stroke="${k}" stroke-width="${w}"/>`, rand = p(1.700, ld, 3.400) + p(1.500, lk, 1.700);
  if (!it) return `<g pointer-events="none" transform="${plaats}">${re(0, 0, b, h, '#00000022', 1.5) + rand}<rect x="8" y="8" width="${b - 16}" height="${h - 16}" rx="3" fill="none" stroke="#ffffff38" stroke-width="1.300" stroke-dasharray="6 6"/></g>`;
  const [dr, mx, my, mb, mh] = MUURMAAT[it.id] || [0, 0, 0, 100, 100], doek = isDoek(it), ruim = doek ? 0 : 6, k = Math.min((b - 2 * ruim) / mb, (h - 2 * ruim) / mh);
  const stuk = `<g transform="translate(${b / 2} ${h / 2}) scale(${k.toFixed(4)}) translate(${-mx - mb / 2} ${-my - mh / 2})${dr ? ` rotate(${dr} 50 50)` : ''}">${D(it).art}</g>`;
  return `<g class="tap" role="button" tabindex="0" aria-label="${D(it).n}, ${eur(tagPrice(it))}" data-a="goto" data-v="${it.uid}" data-plek="muur:${it.plek}"><g transform="${plaats}">${re(1.5, 3, b, h, '#00000055', 2) + (doek ? '' : re(0, 0, b, h, '#d6cbb4', 1.5) + re(3, 3, b - 6, 3, '#00000026') + rand) + stuk}</g>${extra}</g>`;
}
function muurSvg() {
  const all = opPlek('muur'), n = perVel('muur'), v0 = vel * n, rows = n / 3, rh = muurRij(rows);
  return viewBoxed(tl('De muur van je winkel'), '', DARK + verf() + shot(`muur-${skinOf()}${paintOf()}`) +
    Array.from({ length: n }, (_, i) => {
      const x = PANEEL.x[i % 3], y = PANEEL.y0 + Math.floor(i / 3) * rh, it = all.find(q => q.plek === v0 + i), [b, h] = lijstMaat(it, rows), top = y + (rh - KAARTJE - h) / 2;
      return leeg('muur', v0 + i, x - 56, y + 1, 112, rh - 4) + muurStuk(it, `translate(${x - b / 2} ${top})`, b, h, it ? priceCard(it, x, top + h + 2, 54) : '');
    }).join('') +
    (all.length ? '' : bordje(tl`Hier hangen schilderijen, gitaren en zwaarden`, 246, 320)));
}
/* ---------- de showvloer voor groot spul ---------- */
/** Het podium rechts in de winkelzaal: twee plekken op de onderste tree en twee op de bovenste. */
const VLOERPLEK = [{ x: 84, y: 250, k: 1 }, { x: 316, y: 250, k: 1 }, { x: 148, y: 173, k: .84 }, { x: 252, y: 173, k: .84 }];
function vloerSvg() {
  const its = opPlek('vloer'), alle = zetels('vloer'), v0 = vel * VEL.vloer; let prijs = ''; const deel = r => VLOERPLEK.map((P, i) => {
    if (i >> 1 !== r || v0 + i >= alle) return ''; const it = its.find(q => q.plek === v0 + i), b = (i < 2 ? 122 : 96) * P.k;
    return leeg('vloer', v0 + i, P.x - b / 2, P.y - 88 * P.k, b, 92 * P.k) + (it ? (prijs += `<g pointer-events="none">${priceCard(it, P.x, P.y + 3, i < 2 ? 60 : 48)}</g>`, staat(it, P.x, P.y, .72 * P.k, 122 * P.k)) : `<ellipse cx="${P.x}" cy="${P.y - 5}" rx="${b * .4}" ry="8" fill="#ffffff14" stroke="#ffffff66" stroke-width="1.500" stroke-dasharray="6 5" pointer-events="none"/>`);
  }).join('');
  return viewBoxed(tl('Je showvloer'), '', DARK + verf() + shot(`vloer-${skinOf()}${paintOf()}`) + deel(1) + deel(0) + prijs + (its.length ? '' : bordje(tl`Plek voor kanonnen, harnassen en ander groot spul`, 289, 320, 13)));
}
/* ---------- de parkeerplaats naast de winkel ---------- */
/** Drie rijen op de grond, van voor naar achter. k = hoe groot iets daar lijkt, n = hoeveel er naast elkaar passen. */
const RIJEN = [{ y: 269, k: 1, n: 3 }, { y: 227, k: .8, n: 3 }, { y: 198, k: .66, n: 4 }];
/** De garage die op dezelfde plek komt: beneden de inrit, daarboven per verdieping vijf vakken van 74 breed en 46 hoog, precies zoals in render/garage.py. */
const GARAGE = { x: 52, y: 170, pw: 74, h: 46, k: .507 };
/** Waar elk vak op het scherm zit. Alles staat op het open terrein, of alles staat in de garage. */
const vakken = () => {
  const uit = []; for (let r = 0, i = 0, n = losVak(); i < n; r++) { const R = RIJEN[r], in_ = Math.min(R.n, n - i); for (let c = 0; c < in_; c++, i++) uit.push({ i, r, y: R.y, k: R.k, x: 200 + (c - (in_ - 1) / 2) * 122 * R.k }); }
  for (let j = 0; j < garage(); j++) uit.push({ i: j, r: 3, y: GARAGE.y - GARAGE.h * Math.floor(j / 5), k: GARAGE.k, x: GARAGE.x + GARAGE.pw * (j % 5) }); return uit;
};
/** Hoe ver het beeld omhoog moet om de hele garage te zien. */
const LOTTOP = [4, 4, 4, -28, -74, -120], lotHoog = () => 326 - LOTTOP[verdiepingen()];
const lotMaat = it => 134 * relOf(it, 520, .36, .9), garageMaat = it => Math.min(Math.max(29, lotMaat(it) * GARAGE.k), D(it).cat === 'auto' ? 66 : 47);
/** De auto staat met zijn wielen op de grond: onder in het plaatje zit nog wat lucht. */
const parkeerItem = (it, x, y, s, extra = '') => shade(x, y - s * .02, s * .47, s * .07) + tapItem(it, x - s / 2, y - s * .9, s, extra);
function parkeerSvg() {
  const d = decor(), c = S.c && S.c.mee ? S.c : null, its = opPlek('parkeer'), vs = vakken(), bezig = c && (c.it || c.sold || S.stock.find(i => i.uid === c.uid)), skin = skinOf(), n = verdiepingen(), top = c ? LOTTOP[0] : LOTTOP[n];
  const lijn = (x1, y1, x2, y2, w) => pt(`M${x1 - w * .7} ${y1}L${x1 + w * .7} ${y1}L${x2 + w} ${y2}L${x2 - w} ${y2}Z`, '#f4f0e4aa');
  const streep = RIJEN.map((R, r) => { const q = vs.filter(v => v.r === r), hoog = 34 * R.k, b = R.y + 5 * R.k, a = b - hoog, k2 = (a - 60) / (b - 60); return q.length ? Array.from({ length: q.length + 1 }, (_, i) => { const x = q[0].x + (i - .5) * 122 * R.k; return lijn(200 + (x - 200) * k2, a, x, b, 1.3 * R.k); }).join('') : ''; }).join('');
  const op = v => its.find(i => i.plek === v.i && i !== bezig), rij = r => vs.filter(v => v.r === r).map(v => { const it = op(v), s = 116 * v.k; return leeg('parkeer', v.i, v.x - s / 2, v.y - s * .5, s, s * .54) + (it ? (m => parkeerItem(it, v.x, v.y, m, priceCard(it, v.x, v.y - m * (v.r ? .43 : .3), Math.max(36, 48 * v.k))))(lotMaat(it) * v.k) : ''); }).join('');
  // in de garage staat alles op de rand van de vloer; vakken die je nog niet hebt, zijn afgezet met een lint
  const boven = vs.filter(v => v.r === 3).map(v => { const it = op(v); return leeg('parkeer', v.i, v.x - 32, v.y - 37, 64, 38) + (it ? (m => parkeerItem(it, v.x, v.y - m * .03, m, priceCard(it, v.x, v.y - 7, 45)))(garageMaat(it)) : ''); }).join('') +
    Array.from({ length: n * 5 - garage() }, (_, j) => { const i = garage() + j, x = GARAGE.x + GARAGE.pw * (i % 5), y = GARAGE.y - GARAGE.h * Math.floor(i / 5); return `<g pointer-events="none">${re(x - 32, y - 15, 64, 5, '#f2ece0')}${[-28, -14, 0, 14].map(q => re(x + q, y - 15, 7, 5, '#c9362c')).join('')}</g>`; }).join('');
  const lucht = `<rect x="-1500" y="-1200" width="3400" height="1800" fill="url(#vsky)"/><svg x="-150" y="${-130 - 34 * Math.max(0, n - 2)}" width="700" height="330" viewBox="-20 -10 440 230" preserveAspectRatio="xMidYMid slice">${hemel(-20, -10, 440, 130, [.86, .2], 11)}${scenery(d.view, d.k)}</svg>` + re(-1500, 200, 3400, 900, '#4a474c') + shot('parkeer-' + skin + lotNaam() + lichtNaam()) + boven;
  if (c) { const m = 268 * Math.min(1, Math.max(.6, (cmOf(bezig || { id: 'fiets' }) / 420) ** .5)); return viewBoxed(tl('Je parkeerplaats'), grad('vsky', d.sky[0], d.sky[1]), lucht + `<g opacity=".95">${rij(2)}</g>` + `<g id="thing">${bezig ? `<g class="drop">${shade(256, 312, m * .47, m * .07)}<svg x="${256 - m / 2}" y="${318 - m * .9}" width="${m}" height="${m}" viewBox="-6 -6 112 112" class="item">${D(bezig).art}</svg></g>` : ''}</g><g transform="translate(72 320) scale(1.300)"><g id="who"></g></g>`, top); }
  return viewBoxed(tl('Je parkeerplaats'), grad('vsky', d.sky[0], d.sky[1]), lucht + streep + [2, 1, 0].map(r => `<g id="mobr${r + 1}"></g>${rij(r)}`).join('') + (n ? '' : hekSvg()) + `<g id="mob"></g>` + schemer(200, 420) +
    (its.length ? '' : bordje(tl`Hier staan je auto's en andere grote dingen`, n ? 126 : 240, 280)), top);
}
/** Het hek met de slagboom, tussen het open terrein en de stoep; een garage heeft zijn eigen slagbomen. */
const hekSvg = () => `<g pointer-events="none">${[-448, 448, 0].map(x => `<image href="img/poort.webp" x="${x - 52}" y="258" width="504" height="36"/>`).join('')}</g>`;
const VIEW = { glas: glasSvg, muur: muurSvg, vloer: vloerSvg, parkeer: parkeerSvg, zaal: roomSvg, vitrine: vitrineSvg, magazijn: magazijnSvg, buiten: buitenSvg };
const viewNav = look => { const ks = look in KAST ? Object.keys(KAST) : kijkjes(); return `<div class="views${look === werkplek() && S.c ? ' slim' : ''}">${btn('view', '‹', { v: 'prev' })}<span><b>${velNaam(look)}</b><i>${ks.map(k => `<u class="${k === look ? 'on' : ''}"></u>`).join('')}</i></span>${btn('view', '›', { v: 'next' })}</div>`; };
