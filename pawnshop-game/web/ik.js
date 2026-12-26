// Je eigen poppetje: man of vrouw, met huid, haar, kleding en hoed. Losse 3D-lagen (img/ik-*.webp) liggen precies op elkaar; waar ze horen staat in ikplek.js.
/** Wat je kunt kiezen. Zonder prijs is het gratis. Een naam die in beide lijsten staat past bij allebei. */
const IKHUID = ['#e8b89c', '#d9a37e', '#bd875f', '#96623f', '#754a31', '#5a3a28'];
const IKKLEUR = { zwart: '#26211f', donker: '#46301f', bruin: '#744a2c', kastanje: '#8c4a2b', rood: '#c05a26', blond: '#d8ae62', wit: '#efece6', grijs: '#9d9ba0', blauw: '#4a7fd0', roze: '#e07aa8', groen: '#4f9a68', paars: '#8a62c0' };
const IKHAAR = { m: ['kaal', 'kort', 'zij', 'fade', 'stekel', 'krul', 'knot', 'lang', 'vlechten', 'afro'], v: ['lang', 'golf', 'bob', 'staart', 'knot', 'krul', 'vlechten', 'afro', 'kort', 'kaal'] };
const IKBAARD = ['', 'snor', 'baard'];
const IKKLEREN = { tshirt: [tl('T-shirt')], hoodie: [tl('Hoodie')], overhemd: [tl('Overhemd')], trui: [tl('Wollen trui')], streep: [tl('Streepjesshirt')], bloes: [tl('Roze bloes')], jurk: [tl('Groene jurk')], tuinbroek: [tl('Tuinbroek'), 40], sport: [tl('Trainingspak'), 50], vest: [tl('Gilet'), 60], zomer: [tl('Zomerjurk'), 60], regen: [tl('Regenjas'), 70], galabia: [tl('Galabia'), 100], leer: [tl('Leren jas'), 120], kimono: [tl('Kimono'), 120], pak: [tl('Net pak'), 150], avond: [tl('Avondjurk'), 200], goud: [tl('Gouden pak'), 500] };
const IKHOED = { '': [tl('Geen hoed')], pet: [tl('Pet')], muts: [tl('Muts')], hoofddoek: [tl('Hoofddoek')], tulband: [tl('Tulband')], strohoed: [tl('Strohoed'), 40], baret: [tl('Baret'), 40], helm: [tl('Bouwhelm'), 50], fez: [tl('Fez'), 60], hoed: [tl('Deftige hoed'), 60], kapitein: [tl('Kapiteinspet'), 80], cowboy: [tl('Cowboyhoed'), 100], hoge: [tl('Hoge hoed'), 120], tover: [tl('Tovenaarshoed'), 200], kroon: [tl('Kroon'), 500] };
const IKEXTRA = { '': [tl('Niets')], bril: [tl('Bril')], oorbel: [tl('Oorbellen'), 40], zonnebril: [tl('Zonnebril'), 60], koptel: [tl('Koptelefoon'), 80] };
const IKLIJST = { kleren: IKKLEREN, hoed: IKHOED, extra: IKEXTRA };
const ikNieuw = () => ({ g: 'm', huid: 1, haar: 'kort', kleur: 'bruin', baard: '', kleren: 'overhemd', hoed: '', extra: '', klaar: 0, v: 2 });
/** Herenkleding en dameskleding: wat hier staat is er alleen voor de een. De rest is voor allebei. */
const IKALLEEN = { m: { kleren: ['overhemd', 'galabia'], hoed: ['tulband', 'fez'] }, v: { kleren: ['bloes', 'jurk', 'zomer', 'avond'], hoed: ['hoofddoek'] } };
const ikMag = (g, s, k) => !(IKALLEEN[g === 'm' ? 'v' : 'm'][s] || []).includes(k);
/** Gekochte kleding staat in S.own.ik als soort-naam. */
const ikPrijs = (s, k) => IKLIJST[s][k][1] || 0, ikVanMij = (s, k) => !ikPrijs(s, k) || S.own.ik.includes(s + '-' + k);
const ikTekort = o => Object.keys(IKLIJST).filter(s => !ikVanMij(s, o[s]));
/** Onder een hoed past niet elk kapsel: dan komt het kapsel dat er het meest op lijkt. */
const ONDER = { m: ['kort', 'lang', 'krul', 'afro', 'vlechten'], v: ['kort', 'lang', 'golf', 'bob', 'krul', 'afro', 'vlechten'] };
function ikHaar(o) { if (o.haar === 'kaal' || o.hoed === 'hoofddoek') return ''; return o.hoed ? (ONDER[o.g].includes(o.haar) ? o.haar : 'kort') + '-h' : o.haar; }
/** Kleurt de grijze haarlagen: donker in de diepte, de haarkleur in het midden en glans op de lichtste haren. */
function ikVerf(c, donker = 1) {
  const n = i => parseInt(IKKLEUR[c].slice(i, i + 2), 16) / 255 * donker, t = [0, .1, .2, .3, .42, .55, .7, .85, 1];
  const f = i => t.map(g => { const v = n(i) * Math.min(1.25, .10 + g * 1.75), gl = Math.max(0, g - .5) * .55; return Math.min(1, v + (1 - v) * gl).toFixed(3); }).join(' ');
  return `<filter id="hv-${c}${donker === 1 ? '' : 'd'}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feComponentTransfer><feFuncR type="table" tableValues="${f(1)}"/><feFuncG type="table" tableValues="${f(3)}"/><feFuncB type="table" tableValues="${f(5)}"/></feComponentTransfer></filter>`;
}
/** Tekent het poppetje in een vak van 420 x 1260; achter = op de rug gezien. */
function ikLagen(o, achter) {
  const L = (n, x = '') => { const b = IKPLEK[`${o.g}-${achter ? 'a-' : ''}${n}`]; return b ? `<image href="img/ik-${o.g}-${achter ? 'a-' : ''}${n}.webp" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" preserveAspectRatio="none"${x}/>` : ''; };
  const h = ikHaar(o), verf = ` filter="url(#hv-${o.kleur})"`, donker = ` filter="url(#hv-${o.kleur}d)"`, haar = h ? L(`haar-${h}-s`) + L('haar-' + h, verf) : '';
  return `<defs>${ikVerf(o.kleur)}${ikVerf(o.kleur, .72)}</defs>${L('huid' + o.huid)}${L('kop' + o.huid)}${L('brauw', donker)}${L('kleren-' + o.kleren)}${o.baard && o.g === 'm' ? L('baard-' + o.baard, verf) : ''}${o.extra && o.extra !== 'koptel' ? L('extra-' + o.extra) : ''}${haar}${o.extra === 'koptel' ? L('extra-koptel') : ''}${o.hoed ? L(`hoed-${o.hoed}-s`) + L('hoed-' + o.hoed) : ''}`;
}
/** Een plaatje van het poppetje; kop = alleen hoofd en schouders. */
const ikPlaat = (o, kop) => { const y = o.g === 'm' ? 0 : 92; return `<svg viewBox="${kop ? o.hoed ? `50 ${y + 20} 320 330` : `90 ${y + 100} 240 260` : `0 ${y} 420 ${1260 - y}`}" aria-hidden="true">${ikLagen(o)}</svg>`; };
/** Aan de toonbank kijk je over je eigen schouder mee naar de klant; je kunt jezelf daar ook verbergen. */
const ikRug = () => `<g class="ikbalie" id="ikbalie"${S.ik.weg ? ' visibility="hidden"' : ''} transform="translate(${334 - 210 * .62} ${S.ik.g === 'm' ? 74 : 30}) scale(.62)" pointer-events="none"><g class="breathe">${ikLagen(S.ik, 1)}</g></g>`;
/** In de winkelzaal sta je achter de vitrine, tussen de toonkast en de wand, zodat het pad vrij blijft voor klanten; cm = 180 of 168, net als de klanten.
    spullen = [{ x, y, k }] uit de wandkasten: je staat links bij de kassa, op de plek waar je daar het minst voor staat. Alles onder het blad van de toonkast valt weg achter die kast. */
const ikZaal = (spullen, zf) => {
  const m = S.ik.g === 'm', cm = m ? 180 : 168, top = m ? 175 : 267, X = 66; let best = null;
  for (const z of [1.8, 2, 2.25, 2.5]) for (const s of [-1]) {
    const k = 4 / z, x = 200 + s * X * k, b = 9 * k, kop = 138 + (52 - cm / 3) * k, score = spullen.reduce((n, o) => n + Math.max(0, Math.min(x + b, o.x + o.k / 2) - Math.max(x - b, o.x - o.k / 2)) * Math.max(0, o.y - Math.max(kop, o.y - o.k)), 0) + z * 4 + (s > 0 ? 1 : 0);
    if (!best || score < best.score) best = { score, s, k, x };
  }
  const { s, k, x } = best, sc = k * cm / 300 * 100 / (1240 - top), r = n => n.toFixed(1), lijn = (q, d) => r(138 + q * d), a = Math.abs(x - 200) - 22 * k, b = Math.abs(x - 200) + 22 * k, px = d => r(200 + s * d);
  // de stijlen tussen de ruiten, op dezelfde plek als in het beeld (render/rooms.py): voor en achter in de kast
  const ng = zf < 3 ? 2 : zf < 4.5 ? 3 : zf < 5 ? 4 : 5, g1 = 168 / (zf - .45), stijl = Array.from({ length: ng + 1 }, (_, i) => 188 * (g1 / 188) ** (i / ng)).flatMap(d => [[d, 42], [d * 63.5 / 42, 63.5]]).filter(([d]) => d > a && d < b).map(([d, q]) => `<path d="M${px(d)} ${lijn(10 / q, d)}V${lijn(36 / q, d)}" stroke="#8d9499" stroke-opacity=".65" stroke-width="${r(d / q * .55)}"/>`).join('');
  return `<g id="ikzaal" pointer-events="none"><clipPath id="achterkast"><path d="M${px(a)} -60H${px(b)}V${lijn(36 / 64, b)}L${px(a)} ${lijn(36 / 64, a)}Z"/></clipPath><g clip-path="url(#achterkast)"><g transform="translate(${r(x)} ${r(138 + 52 * k)}) scale(${sc.toFixed(4)}) translate(-210 -1240)">${ikLagen(S.ik)}</g><path d="M${px(a)} ${lijn(10 / 64, a)}L${px(b)} ${lijn(10 / 64, b)}L${px(b)} ${lijn(36 / 64, b)}L${px(a)} ${lijn(36 / 64, a)}Z" fill="#e6f3f81c"/><path d="M${px(a)} ${lijn(10.4 / 64, a)}L${px(b)} ${lijn(10.4 / 64, b)}" stroke="#9aa1a7" stroke-opacity=".75" stroke-width="${r(.8 * k)}"/>${stijl}</g></g>`;
};
const ikOog = () => `<button type="button" id="ikoog" data-a="ikoog" aria-pressed="${!S.ik.weg}" aria-label="${S.ik.weg ? tl('Laat mij zien aan de toonbank') : tl('Verberg mij aan de toonbank')}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.500-7 8-7s8 2 8 7"/>${S.ik.weg ? '<path d="M3 3l18 18"/>' : ''}</svg></button>`;

/* ---------- het poppetje maken ---------- */
let ikPas = null, ikBlad = 'lijf';
const IKBLADEN = { lijf: tl('Wie ben je?'), haar: tl('Haar'), kleren: tl('Kleding'), hoed: tl('Hoeden'), extra: tl('Extra') };
const HAARNAAM = { kaal: tl('Kaal'), kort: tl('Kort'), zij: tl('Zijscheiding'), fade: tl('Opgeschoren'), stekel: tl('Stekels'), krul: tl('Krullen'), knot: tl('Knot'), lang: tl('Lang'), vlechten: tl('Vlechten'), afro: tl('Afro'), golf: tl('Golvend'), bob: tl('Halflang'), staart: tl('Staart') };
const ikWens = () => ikPas || (ikPas = { ...S.ik });
/** De keuzelijst; hetzelfde scherm staat in een venster (nieuw spel) en in de Stijlwinkel. */
function ikKiezer() {
  const o = ikWens(), mis = ikTekort(o), som = mis.reduce((s, k) => s + ikPrijs(k, o[k]), 0), vast = JSON.stringify({ ...o, klaar: 1 }) === JSON.stringify({ ...S.ik, klaar: 1 }) && S.ik.klaar;
  const vak = (s, v, naam, plaat, prijs = '') => `<button type="button" id="ik-${s}-${v || 'geen'}" data-a="ik" data-v="${s}:${v}" class="${o[s] === (s === 'huid' ? +v : v) ? 'on' : ''}" aria-pressed="${o[s] === (s === 'huid' ? +v : v)}"><span class="ikthumb">${plaat}</span><b>${naam}</b>${prijs ? `<span class="cost">${prijs}</span>` : ''}</button>`;
  const stip = (s, v, c, n) => `<button type="button" id="ik-${s}-${v}" data-a="ik" data-v="${s}:${v}" class="stip${String(o[s]) === String(v) ? ' on' : ''}" style="--k:${c}" aria-label="${n}" aria-pressed="${String(o[s]) === String(v)}"></button>`;
  const lijst = s => `<div class="ikvakken">${Object.entries(IKLIJST[s]).filter(([k]) => ikMag(o.g, s, k)).map(([k, a]) => vak(s, k, a[0], ikPlaat({ ...o, [s]: k }, s !== 'kleren'), !a[1] ? '' : ikVanMij(s, k) ? tl('van jou') : `${GEM}${a[1]}`)).join('')}</div>`;
  const blad = { lijf: () => `<div class="ikvakken twee">${[['m', tl('Man')], ['v', tl('Vrouw')]].map(([g, n]) => vak('g', g, n, ikPlaat(ikWissel(o, g), 1))).join('')}</div><h2>${tl`Huidskleur`}</h2><div class="stippen">${IKHUID.map((c, i) => stip('huid', i, c, tl`Huidskleur ${i + 1}`)).join('')}</div>`,
    haar: () => `<h2>${tl`Haarkleur`}</h2><div class="stippen">${Object.entries(IKKLEUR).map(([k, c], i) => stip('kleur', k, c, tl`Haarkleur ${i + 1}`)).join('')}</div><div class="ikvakken">${IKHAAR[o.g].map(k => vak('haar', k, HAARNAAM[k], ikPlaat({ ...o, haar: k, hoed: '' }, 1))).join('')}</div>${o.g === 'm' ? `<h2>${tl`Baard`}</h2><div class="ikvakken">${IKBAARD.map(k => vak('baard', k, k ? k === 'snor' ? tl('Snor') : tl('Volle baard') : tl('Geen baard'), ikPlaat({ ...o, baard: k }, 1))).join('')}</div>` : ''}`,
    kleren: () => lijst('kleren'), hoed: () => lijst('hoed'), extra: () => lijst('extra') }[ikBlad]();
  return `<div class="ikmaken"><div class="ikgroot">${ikPlaat(o)}</div><div class="ikrechts"><div class="iktabs">${Object.entries(IKBLADEN).map(([k, n]) => btn('ikblad', n, { v: k, c: k === ikBlad ? 'cur' : '' })).join('')}</div></div></div>
    <div class="ikonder">${mis.length ? `${S.gems < som ? `<p class="badt">${tl`Je mist nog ${som - S.gems} diamanten.`}</p>` : ''}${btn('ikkoop', tl`Koop voor ${GEM} ${som}`, { c: 'main wide', off: S.gems < som })}` : btn('ikklaar', vast ? tl('Dit ben jij') : tl('Zo wil ik eruitzien'), { c: 'main wide', off: vast })}</div>${S.ik.klaar ? `<button type="button" class="ikschakel" data-a="ikoog" aria-pressed="${!S.ik.weg}"><b>${tl`Zichtbaar aan de toonbank`}</b><i></i></button>` : ''}<div class="ikblad">${blad}</div>`;
}
const ikVenster = () => `<h1>${tl`Maak je eigen poppetje`}</h1><p>${tl`Zo sta jij straks achter de toonbank en in je winkel. Je kunt dit later altijd veranderen in de Stijlwinkel.`}</p>${ikKiezer()}`;
/** Wisselen tussen man en vrouw: wat bij de ander niet bestaat, wordt iets dat er wel is. */
const ikWissel = (o, g) => ikPassend(o.g === g ? o : { ...o, g, haar: o.haar === 'kort' || o.haar === 'golf' || !IKHAAR[g].includes(o.haar) ? g === 'v' ? 'golf' : 'kort' : o.haar });
const ikPassend = o => ({ ...o, kleren: ikMag(o.g, 'kleren', o.kleren) ? o.kleren : o.g === 'v' ? 'bloes' : 'overhemd', hoed: ikMag(o.g, 'hoed', o.hoed) ? o.hoed : '' });
/** Tot 8.4 kon iedereen alles kopen. Wat nu niet meer past verdwijnt, en de diamanten komen terug. */
function ikOpruimen() {
  S.ik.v = 2; const weg = S.own.ik.filter(n => { const [s, k] = n.split('-'); return !ikMag(S.ik.g, s, k); });
  S.own.ik = S.own.ik.filter(n => !weg.includes(n)); S.gems += weg.reduce((a, n) => a + ikPrijs(...n.split('-')), 0); S.ik = ikPassend(S.ik);
}

function ikKies(v) {
  const i = v.indexOf(':'), s = v.slice(0, i), w = v.slice(i + 1); const o = s === 'g' ? ikWissel(ikWens(), w) : { ...ikWens(), [s]: s === 'huid' ? +w : w };
  if (s === 'haar') o.hoed = ''; ikPas = o;
}
function ikBewaar() { const o = ikWens(); if (ikTekort(o).length) return false; S.ik = { ...o, klaar: 1 }; ikPas = null; return true; }
function ikKoop() { const o = ikWens(), mis = ikTekort(o), som = mis.reduce((s, k) => s + ikPrijs(k, o[k]), 0); if (S.gems < som) return false; S.gems -= som; for (const s of mis) S.own.ik.push(s + '-' + o[s]); return ikBewaar(); }
