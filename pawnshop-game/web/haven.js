// De containerveiling: zeecontainers in vier havens. Je kijkt naar binnen, ziet de helft, en biedt op alles tegelijk.
/** wait = dagen tot de haven weer open is; mix = kans op spullen van 400, 2.500, 12.000 en meer; met = wat er buiten de containervondsten vaak in zit. */
const HAVENS = {
  rotterdam: { n: tl('Rotterdam'), t: tl('Vaten, kratten en gereedschap van een kade die nooit slaapt.'), fee: 300, wait: 2, riv: [2, 3, 0], face: 90210, mix: [.62, .27, .09, .02], met: ['gereed', 'drank', 'antiek', 'spul', 'speel'] },
  kaapstad: { n: tl('Kaapstad'), t: tl('Aan de voet van de Tafelberg. Houtsnijwerk, fossielen en oude wapens.'), fee: 600, wait: 2, riv: [3, 1, 4], face: 4242, mix: [.5, .34, .13, .03], met: ['artefact', 'fossiel', 'kunst', 'wapen', 'antiek'] },
  singapore: { n: tl('Singapore'), t: tl('Hier komt half Azië langs. Elektronica, kunst en klokken.'), fee: 1200, wait: 3, riv: [1, 4, 5], face: 1377, mix: [.4, .37, .19, .04], met: ['elektro', 'kunst', 'horloge', 'speel', 'muziek'] },
  newyork: { n: tl('New York'), t: tl('Verhuisd, verloren of vergeten door sterren en rijkaards.'), fee: 2500, wait: 4, riv: [5, 4, 0], face: 27182, mix: [.3, .38, .25, .07], met: ['muziek', 'film', 'sport', 'mode', 'ruimte'] }
};
const KAVELS = 3, INHOUD = 8, ZICHTBAAR = 4, HEFTRUCKS = 2, AUTOKANS = .17, ZEILKANS = .45;
/** Auto's die in een container passen: tot zes meter lang. Van elk is er een beeld recht van voren. */
const NEUS = () => BYCAT.auto.filter(i => cmOf({ id: i }) <= 560), inHaven = () => !!S.auc && !!HAVENS[S.auc.hall];
const portOpen = () => Object.keys(HAVENS).some(h => isVrij('v:' + h)), portReady = h => isVrij('v:' + h) && !S.auc && S.day >= (S.portNext || 0) && S.day >= (S.halls[h] || 0);
/** Eén ding voor in een container: ongeveer de helft komt van ver (items9.js), de rest past bij de haven. */
function kistDing(h, top, klein) {
  let q = R(), g = 0; const H = HAVENS[h]; while (g < 3 && (q -= H.mix[g]) > 0) g++;
  const lo = [0, 400, 2500, 12000][g], hi = Math.min(top, [400, 2500, 12000, 170000][g]), c = kistKeus(h, klein), kies = (a, b, l) => l.filter(i => ITEMS[i].base >= a && ITEMS[i].base < b);
  const l = [kies(lo, hi, R() < .5 ? c.zee : c.met), kies(lo, hi, c.al), kies(0, Math.max(400, hi), c.al)].find(x => x.length), it = makeItem(pick(l)); it.stolen = false; return it;
}
/** Wat er in een haven in een kist kan zitten; één keer uitgezocht en dan onthouden. */
const KISTKEUS = {};
function kistKeus(h, klein) {
  const k = h + (klein ? '-' : ''); if (KISTKEUS[k]) return KISTKEUS[k];
  const l = c => c.flatMap(q => BYCAT[q]).filter(i => { const d = ITEMS[i]; return !d.pack && !d.card && !isBig({ id: i }) && (!klein || cmOf({ id: i }) <= 45); }), zee = l(['zee']), met = l(HAVENS[h].met);
  return KISTKEUS[k] = { zee, met, al: [...zee, ...met] };
}
function container(h) {
  const top = Math.max(900, S.cash * .8), l = { kind: 'container', items: [], dicht: [], heft: 0, zeed: ri(1, 1e6) };
  const auto = R() < AUTOKANS && NEUS().filter(i => ITEMS[i].base < top);
  if (auto && auto.length) {
    // hoe duurder de auto, hoe zeldzamer; een paar kleine dozen staan ervoor
    const w = auto.map(i => (400 / (400 + ITEMS[i].base)) ** .35 * (ITEMS[i].nieuw ? 2 : 1)); let r = R() * w.reduce((a, b) => a + b, 0), k = 0; while (k < auto.length - 1 && (r -= w[k]) > 0) k++;
    const a = makeItem(auto[k]); a.stolen = false; l.auto = 1; l.items = [a, kistDing(h, top, 1), kistDing(h, top, 1), kistDing(h, top, 1)]; l.dicht = [R() < ZEILKANS ? 1 : 0, 1, 1, 1]; if (!l.dicht[0]) l.dicht[1] = 0;
  } else {
    const had = new Set(); while (l.items.length < INHOUD) { const it = kistDing(h, top); if (had.has(it.id)) { if (R() < .9) continue; } had.add(it.id); l.items.push(it); }
    // wat groot is kun je goed zien staan; het kleine spul zit vooral in dozen
    l.items.sort((a, b) => cmOf(b) * rnd(.45, 1.3) - cmOf(a) * rnd(.45, 1.3)); l.dicht = l.items.map((_, i) => i < ZICHTBAAR ? 0 : 1);
  }
  l.items.forEach((it, i) => { if (!l.dicht[i]) it.insp = true; }); return l;
}
function enterHaven(h) {
  const H = HAVENS[h]; if (!portReady(h) || S.cash < H.fee || !weekMag('haven')) return; weekTel('haven'); S.cash -= H.fee; S.today.out += H.fee; S.portNext = S.day + 1; S.halls[h] = S.day + H.wait;
  S.auc = { hall: h, lots: Array.from({ length: KAVELS }, () => container(h)), i: 0 }; newLot(S.auc.lots[0]); return true;
}
/** Wat de rivalen denken: wat je ziet telt vol, wat dicht zit schatten ze ongeveer in. */
function kistIdee(l) {
  const h = S.auc.hall, u = S.uid, top = Math.max(900, S.cash * .8); let gem = 0; for (let i = 0; i < 80; i++) gem += looks(kistDing(h, top, l.auto)) / 80; S.uid = u;
  return l.items.reduce((a, it, i) => a + (l.dicht[i] ? looks(it) * .3 + gem * .6 : looks(it)), 0);
}
const kavel = () => S.auc.lots[S.auc.i], heftPrijs = () => nice(HAVENS[S.auc.hall].fee * .2);
/** De heftruck zet één dicht ding open, zodat je het ook ziet voor je biedt. */
function heftruck(i) { const l = kavel(), k = heftPrijs(); if (!l.open || l.live || l.heft >= HEFTRUCKS || !l.dicht[i] || S.cash < k) return; S.cash -= k; S.today.out += k; l.heft++; l.dicht[i] = 0; l.items[i].insp = true; return true; }
/* ---------- uitladen ---------- */
const kadePrijs = it => nice(worth(it) * .5);
const parkVrij = () => lotCap() - lot().length;
/** Neemt alvast het beste mee wat past; de rest gaat voor de helft van de waarde weg op de kade. */
function uitladen(l) { let plek = Math.max(0, storeCap() - bulky()), auto = parkVrij(); l.mee = {}; for (const it of [...l.items].sort((a, b) => worth(b) - worth(a))) l.mee[it.uid] = it.fake ? 0 : isBig(it) ? +(auto-- > 0) : +(plek-- > 0); }
const meeRuimte = (l, it) => { const n = l.items.filter(q => l.mee[q.uid] && isBig(q) === isBig(it)).length; return isBig(it) ? n < parkVrij() : n < storeCap() - bulky(); };
function losWissel(u) { const l = kavel(), it = l.items.find(q => q.uid === +u); if (!it) return; if (l.mee[u]) l.mee[u] = 0; else if (meeRuimte(l, it)) l.mee[u] = 1; else return 'vol'; return true; }
const kadeSom = l => l.items.filter(q => !l.mee[q.uid]).reduce((a, q) => a + kadePrijs(q), 0);
function losAf(l) {
  if (!l || !l.mee || l.weg) return; l.weg = 1; const som = kadeSom(l);
  for (const it of l.items) if (l.mee[it.uid]) { S.stock.push(it); if (isBig(it)) it.shown = canShow(it); } else { S.stat.sold++; S.stat.profit += kadePrijs(it) - it.paid; }
  S.cash += som; S.today.in += som; return som;
}
/** Bij het sluiten van de dag of bij doorlopen gaat er nooit iets verloren. */
const havenOp = () => { if (inHaven()) losAf(kavel()); };
/* ---------- beeld ---------- */
/** De container is 5 meter beeld op 376 punten; d = meters naar achteren. Hoort bij render/haven.py. */
const hf = v => +(+v).toFixed(2), HM = 376 / 5, hq = d => 8 / (8 + d), hx = (x, d) => hf(188 + x * HM * hq(d)), hy = (z, d) => hf(157.2 + (1.62 - z) * HM * hq(d)), VLOERZ = .163;
const KISTVORM = { doos: [1.32, .96, .78], krat: [1.32, 1, .85], kist: [1.32, 1.27, .6], zeil: [1.9, 1.15, 1.75] };
const kistSoort = (it, l, i) => cmOf(it) > 105 ? 'zeil' : ['doos', 'krat', 'kist'][(l.zeed >> i * 2) % 3], kistMaat = (it, s) => s === 'zeil' ? Math.min(1.25, cmOf(it) / 170) : Math.max(.5, Math.min(1.1, cmOf(it) / 90 + .1));
/** Waar alles staat: groot achterin, klein vooraan. Een klein ding dat je mag zien, staat boven op een kist. */
function kistPlekken(l) {
  const uit = [];
  if (l.auto) {
    uit.push({ i: 0, auto: 1, x: 0, d: .35 }); const vak = [[-.8, .1], [.82, .1], [.84, .14]];
    [1, 2, 3].forEach((i, n) => { const s = ['doos', 'krat', 'doos'][n], k = n === 2 ? .4 : .5; uit.push({ i, x: vak[n][0], d: vak[n][1], z: n === 2 ? KISTVORM.krat[2] * .5 : 0, s, k, b: .5 }); });
  } else {
    const maat = (it, i) => l.dicht[i] ? KISTVORM[kistSoort(it, l, i)][1] * kistMaat(it, kistSoort(it, l, i)) : cmOf(it) / 100 * .86, al = l.items.map((it, i) => ({ i, b: maat(it, i), h: l.dicht[i] ? KISTVORM[kistSoort(it, l, i)][2] * kistMaat(it, kistSoort(it, l, i)) : cmOf(it) / 100 })).sort((a, b) => b.h - a.h);
    [[3.7, al.slice(0, 3)], [2.1, al.slice(3, 6)], [.45, al.slice(6)]].forEach(([d, rij], r) => {
      if (r % 2) rij.reverse(); const som = rij.reduce((a, q) => a + q.b, 0), vrij = 2.16 - som, gat = vrij / (rij.length + (vrij > 0 ? 1 : -1)); let x = -1.08 + (vrij > 0 ? gat : 0);
      for (const q of rij) { uit.push({ i: q.i, x: x + q.b / 2, d: d + (q.i % 3) * .12, b: q.b, s: l.dicht[q.i] ? kistSoort(l.items[q.i], l, q.i) : '', k: l.dicht[q.i] ? kistMaat(l.items[q.i], kistSoort(l.items[q.i], l, q.i)) : 1 }); x += q.b + gat; }
    });
  }
  return uit.sort((a, b) => b.d - a.d);
}
function kistBeeld(l) {
  const kan = l.open && !l.live && !S.auc.done && l.heft < HEFTRUCKS;
  return kistPlekken(l).map(q => {
    const it = l.items[q.i], tik = l.dicht[q.i] && kan ? ` class="tap kistje" data-a="heftruck" data-v="${q.i}" role="button" tabindex="0" aria-label="${tl('Open deze kist')}"` : '', w = hq(q.d) * HM, donker = q.d > 3 ? .74 : q.d > 1.5 ? .9 : 1.04;
    if (q.auto) return `<g${tik}><image href="img/neus-${l.dicht[0] ? 'zeil' : it.id}.webp" x="94" y="61" width="188" height="218"/></g>`;
    const z = VLOERZ + (q.z || 0), y = hy(z, q.d), X = hx(q.x, q.d), sch = q.z ? '' : shade(X, y, hf(q.b * w * .55), hf(q.b * w * .09)), v = KISTVORM[q.s], s = q.s ? v[0] * q.k * w : cmOf(it) / 100 * w;
    return `<g${tik} style="filter:brightness(${donker})">${sch}${q.s ? `<image href="img/kist-${q.s}.webp" x="${hf(X - s / 2)}" y="${hf(y - s * (1 - .1 / v[0]))}" width="${hf(s)}" height="${hf(s)}"/>` : `<svg x="${hf(X - s / 2)}" y="${hf(y - s * .95)}" width="${hf(s)}" height="${hf(s)}" viewBox="0 0 100 100" overflow="visible">${ITEMS[it.id].art}</svg>`}</g>`;
  }).join('');
}
/** De kade met de container; id leeg = het echte scherm, anders een plaatje op de kaart van de haven. */
function havenSvg(h, l) {
  return `<svg class="scene" viewBox="${l && l.open ? '38 46 300 250' : '0 4 376 314'}" preserveAspectRatio="xMidYMid ${l ? 'meet' : 'slice'}" role="img" aria-label="${HAVENS[h].n}"><defs>${soft}</defs><image href="img/haven-${h}-${l && l.open ? 'open' : 'dicht'}.webp" x="0" y="0" width="376" height="322"/>${l && l.open ? `<g id="lading">${kistBeeld(l)}</g>${l.net ? `<image class="deuren" href="img/haven-${h}-dicht.webp" x="0" y="0" width="376" height="322"/>` : ''}` : ''}</svg>`;
}
const zichtSom = l => l.items.filter((_, i) => !l.dicht[i]).map(it => guess(it) || [looks(it) * .4, looks(it) * 1.8]).reduce((a, g) => [a[0] + g[0], a[1] + g[1]], [0, 0]).map(nice);
function havenScherm() {
  const a = S.auc, l = kavel(), h = a.hall; if (l.mee) return losScherm(l);
  const dicht = l.dicht.filter(Boolean).length, g = zichtSom(l), zie = l.items.map((it, i) => l.dicht[i] ? '' : `<div>${pic(it.id)}<b>${D(it).n}</b><span>${CONDS[it.cond].n}</span></div>`).join('');
  const kop = `<div class="title"><h2>${tl`Container ${a.i + 1}`}</h2>${chip(HAVENS[h].n, '#cfe0ea')}<span class="lotnr">${tl`kavel ${a.i + 1} van ${a.lots.length}`}</span></div>`;
  const spul = l.open ? `<div class="inhoud zien${l.live ? ' klein' : ''}">${zie}${dicht ? `<div class="raad"><i>?</i><b>${dicht === 1 ? tl('nog 1 ding dicht') : tl`nog ${dicht} dingen dicht`}</b></div>` : ''}</div>` : '';
  const onder = !l.open ? `<p class="info">${tl('Er zitten een slot en een zegel op. Niemand weet precies wat erin zit, ook de veilingmeester niet.')}</p>${btn('knip', `${icon('hangslot')}<span>${tl('Knip het slot door')}</span>`, { c: 'main wide kijk' })}`
    : `<div class="cards"><div class="ask"><span>${l.live ? tl('Hoogste bod') : tl('Begint bij')}</span><b id="hbid">${eur(a.start)}</b></div><div class="est"><span>${tl`Wat je ziet`}</span><b class="small">${zie ? `${eur(g[0])} – ${eur(g[1])}` : '?'}</b></div></div>
    ${l.live ? `<div class="bidders">${[0, 1, 2].map(rival).map((r, i) => `<div id="r-${i}">${bust(r, 1)}<b>${r.name.split(' ').pop()}</b><span></span></div>`).join('')}<div id="r-ik">${ikPlaat(S.ik, 1)}<b>${tl`Jij`}</b><span></span></div></div>
    <div id="tijd" aria-hidden="true"></div><p class="warn" id="hwarn"></p><div id="live" class="row">${btn('airbid', '', { c: 'main' })}${btn('airpass', tl('Laat maar gaan'), { c: 'alt' })}</div><div id="after" hidden>${btn('airnext', a.i + 1 < a.lots.length ? tl('Volgende container') : tl('Terug naar de winkel'), { c: 'main wide' })}</div>`
      : `<div class="row">${btn('havenstart', tl('Start het bieden'), { c: 'main' })}${btn('airnext', a.i + 1 < a.lots.length ? tl('Volgende container') : tl('Terug naar de winkel'), { c: 'alt', v: 'over' })}</div>${dicht ? `<p class="fine">${l.heft >= HEFTRUCKS ? tl('De heftruck is weg. Voor de rest moet je gokken.') : tl`Tik op een kist en de heftruck zet hem open voor ${eur(heftPrijs())}. Dat kan nog ${HEFTRUCKS - l.heft} keer.`}</p>` : ''}`}`;
  return `<section class="stage kade" id="hstage">${havenSvg(h, l)}${l.live ? `<div class="bubble"><b>${tl`Veilingmeester`}</b><span id="call"></span></div>` : ''}<div id="stamp"></div></section><section class="panel hangar">${kop}${spul}${onder}</section>`;
}
/** Na de hamerslag gaat alles eruit: per stuk zie je wat het waard is, en kies je of het meegaat. */
function losScherm(l) {
  const a = S.auc, som = l.items.reduce((q, it) => q + worth(it), 0), win = som - l.prijs, n = l.items.filter(it => l.mee[it.uid]).length, k = kadeSom(l), nieuw = l.net; 
  return `<section class="page uitladen${nieuw ? ' vers' : ''}" id="uitladen"><h1>${tl`Uitladen`} <small>${HAVENS[a.hall].n}</small></h1><div class="cards"><div class="ask"><span>${tl`Betaald`}</span><b>${eur(l.prijs)}</b></div><div class="est"><span>${tl`Samen waard`}</span><b>${eur(som)}</b></div></div><p class="verdict on ${win >= 0 ? 'good' : 'badt'}">${win >= 0 ? tl`${eur(win)} winst` : tl`${eur(-win)} verlies`}</p>
    <p>${tl`Kies wat er meegaat. De rest verkoop je meteen op de kade, voor de helft van de waarde.`} ${tl`Vrij in je opslag: ${Math.max(0, storeCap() - bulky() - l.items.filter(it => l.mee[it.uid] && !isBig(it)).length)}.`}</p>
    <div class="lading">${l.items.map((it, i) => { const mee = l.mee[it.uid]; return `<button type="button" id="los-${it.uid}" data-a="loswissel" data-v="${it.uid}" aria-pressed="${!!mee}" class="${mee ? 'mee' : 'kade'}" style="--i:${i};--c:${RARE[rarity(it.id)].c}"><span class="art">${pic(it.id)}</span><b>${D(it).n}</b><small>${it.fake ? tl('vervalsing') : low(RARE[rarity(it.id)].n)}${it.fresh ? tl(', nieuw!') : ''}</small><strong>${eur(worth(it))}</strong><em>${mee ? tl('Gaat mee') : tl`Kade ${eur(kadePrijs(it))}`}</em></button>`; }).join('')}</div>
    <div class="vast">${btn('losklaar', n === l.items.length ? tl('Alles meenemen') : n ? tl`${n} mee, rest weg voor ${eur(k)}` : tl`Alles weg voor ${eur(k)}`, { c: 'main wide' })}</div></section>`;
}
const havenVraag = h => modal(`<h1>${HAVENS[h].n}</h1>${weekBlok('haven')}<div class="row">${btn('close', tl('Toch niet'), { c: 'alt' })}${btn('portga', tl`Entree ${eur(HAVENS[h].fee)} en ${gemTekst(weekPrijs('haven'))}`, { v: h, c: 'main', off: S.cash < HAVENS[h].fee || !weekMag('haven') })}</div>`, 'keus');
const portPage = () => `<section class="page air" id="haven"><h1>${tl`Containers`}${portOpen() ? ' ' + weekTeller('haven') : ''}</h1><p>${tl`Niet opgehaald, niet betaald: in de haven gaat de hele container onder de hamer. Je knipt het slot door, kijkt wat er vooraan staat en biedt op alles tegelijk. Soms staat er zelfs een auto in.`}</p>${portOpen() ? weekTekst('haven') : ''}<div class="panden halls havens">${Object.entries(HAVENS).map(([h, H]) => { const back = Math.max(S.portNext || 0, S.halls[h] || 0), here = S.auc && S.auc.hall === h; return `<div><span class="hallpic">${havenSvg(h)}</span><div><b>${H.n}</b><p>${H.t}</p>${!isVrij('v:' + h) ? slotHtml('v:' + h) : here ? btn('port', tl('Terug naar de veiling'), { c: 'main' }) : S.auc ? `<span class="maxed">${tl`Je bent nu bij een andere veiling`}</span>` : portReady(h) ? btn('portin', weekPrijs('haven') ? tl`Entree ${eur(H.fee)} en ${gemTekst(weekPrijs('haven'))}` : tl`Entree ${eur(H.fee)}`, { v: h, c: 'main', off: S.cash < H.fee }) : `<span class="maxed">${tl`Weer open op dag ${back}`}</span>`}</div></div>`; }).join('')}</div></section>`;
