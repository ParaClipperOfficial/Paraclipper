// De luchthaven: vier veilingzalen waar je live biedt tegen drie rivalen. Welke zaal open is, staat in vrij.js.
const RIVALS = [{ name: tl('Baron Bas'), seed: 311 }, { name: tl('Mevrouw Vogel'), seed: 9042 }, { name: tl('Kees Schroot'), seed: 77123 }, { name: tl('Tante Truus'), seed: 5120 }, { name: tl('Dokter Goud'), seed: 8803 }, { name: tl('Lady Pearl'), seed: 60017 }];
/** wait = dagen tot de zaal weer open is, riv = wie er meebieden. */
const HALLS = {
  bagage: { n: tl('Verloren bagage'), t: tl('Rugzakken, koffers en alles wat reizigers vergaten. Goedkoop en onvoorspelbaar.'), fee: 75, wait: 2, riv: [3, 2, 1], face: 90210, pod: ['#2f9ad6', '#ffd23f'] },
  hangar: { n: tl('Vliegtuighangar'), t: tl('Van pilotenpet tot complete cockpit.'), fee: 250, wait: 2, riv: [0, 1, 2], face: 4242, pod: ['#a5582b', '#ffd23f'] },
  douane: { n: tl('Douanedepot'), t: tl('In beslag genomen luxe: horloges, goud, kunst en wapens. Pas op, er zit nep tussen.'), fee: 400, wait: 3, riv: [2, 4, 0], face: 1377, pod: ['#3f8f63', '#fff3d6'] },
  top: { n: tl('Topstukkenzaal'), t: tl('Wereldberoemde vondsten. Neem veel geld mee.'), fee: 1500, wait: 5, riv: [5, 4, 0], face: 27182, pod: ['#8f1639', '#ffd23f'] }
};
const airOpen = () => Object.keys(HALLS).some(h => isVrij('h:' + h));
const airReady = h => isVrij('h:' + h) && !S.auc && S.day >= S.airNext && S.day >= (S.halls[h] || 0);
const lotValue = l => l.items.reduce((a, i) => a + worth(i), 0);
const hallNow = () => S.auc.hall || 'hangar', rival = i => RIVALS[(HALLS[hallNow()] || HAVENS[hallNow()]).riv[i]];
const BAGS = { rugzak: { n: tl('Verloren rugzak'), c: [2, 2], t: tl('Er zitten 2 dingen in.') }, koffer: { n: tl('Verloren koffer'), c: [2, 3], t: tl('Nooit opgehaald van de bagageband. Er zitten 2 of 3 dingen in.') }, kist: { n: tl('Vergeten vrachtkist'), c: [4, 5], t: tl('Stond jaren in een loods. Er zitten 4 of 5 dingen in.') } };
/** Wat er in een tas zit: vaak iets gewoons, soms iets dat niemand had verwacht. */
function bagItem(kind) {
  const r = R(), from = f => pick(Object.keys(ITEMS).filter(i => !ITEMS[i].card && !isBig({ id: i }) && f(ITEMS[i])));
  const id = r < .5 ? from(d => d.cat === 'bagage' && d.base < (kind === 'kist' ? 9999 : 1000)) : r < .955 ? from(d => !RARECATS.includes(d.cat) && d.base < (kind === 'rugzak' ? 500 : 1500)) : r < .998 ? from(d => !RARECATS.includes(d.cat) && d.base >= 1500 && d.base < 6000) : from(d => d.cat === 'legende' && d.base < 40000);
  const it = makeItem(id); it.stolen = false; return it;
}
function newLot(l) {
  let idea = l.kind !== 'stuk' ? lotValue(l) : looks(l.items[0]); // aan het bieden kun je niet zien of iets nep is
  // Bij een dichte tas weten de rivalen ook niet alles: zij gaan half af op wat er gemiddeld in zit.
  if (BAGS[l.kind]) { const u = S.uid; let avg = 0; for (let i = 0; i < 60; i++) avg += worth(bagItem(l.kind)) / 60; S.uid = u; idea = idea * .35 + avg * l.items.length * .65; }
  if (l.kind === 'container') idea = kistIdee(l) * .72;
  S.auc.riv = [0, 1, 2].map(() => ({ max: idea * rnd(.45, 1), last: 0 })); S.auc.start = nice(idea * rnd(.22, .36)); Object.assign(S.auc, { bid: 0, who: null, calls: 0, done: null });
}
function enterAir(h) {
  const H = HALLS[h]; if (!airReady(h) || S.cash < H.fee || !weekMag('lucht')) return; weekTel('lucht'); S.cash -= H.fee; S.today.out += H.fee; S.airNext = S.day + 1; S.halls[h] = S.day + H.wait;
  const had = new Set(), limit = Math.max(900, S.cash * 1.4);
  const one = f => { const all = Object.keys(ITEMS).filter(i => f(ITEMS[i]) && !had.has(i)), can = all.filter(i => ITEMS[i].base <= limit), id = pick(can.length ? can : [all.sort((a, b) => ITEMS[a].base - ITEMS[b].base)[0]]); had.add(id); const it = makeItem(id); it.stolen = false; it.insp = true; return { kind: 'stuk', items: [it] }; };
  const bag = kind => ({ kind, items: Array.from({ length: ri(...BAGS[kind].c) }, () => bagItem(kind)) });
  const cat = (c, lo = 0, hi = 1e9) => one(d => c.includes(d.cat) && !d.pack && d.base >= lo && d.base < hi), lux = ['horloge', 'sieraad', 'munt', 'kunst', 'schilderij', 'wapen', 'artefact', 'film', 'mode', 'boek', 'fossiel'];
  const lots = {
    bagage: () => [bag('rugzak'), cat(['bagage'], 100), bag('koffer'), bag(pick(['rugzak', 'koffer'])), cat(['bagage'], 250), bag('kist')],
    hangar: () => [cat(['vlieg'], 0, 1300), bag('koffer'), cat(['vlieg', 'ruimte']), cat(['ruimte'], 200), cat(['vlieg', 'ruimte'], 2000)],
    douane: () => [cat(['horloge'], 200), cat(lux, 400), cat(['elektro', 'muziek', 'gereed'], 350), cat(['munt', 'sieraad'], 300), cat(lux, 1200)],
    top: () => [cat(lux, 2000), cat(['legende']), cat([...lux, 'vlieg', 'ruimte', 'sport', 'muziek', 'kaart'], 3000), one(d => d.cat === 'legende')]
  }[h]();
  S.auc = { hall: h, lots, i: 0 }; newLot(lots[0]); return true;
}
const nextBid = () => { const a = S.auc; if (a.who === null) return a.start; let n = nice(a.bid * 1.13); if (n <= a.bid) n = a.bid + (a.bid < 100 ? 5 : a.bid < 1000 ? 10 : 50); return n; };
const airRoom = () => inHaven() || bulky() < storeCap(); // in de haven kan alles ook meteen op de kade weg
/** Welke rivaal nu wil bieden: iemand die niet al bovenaan staat en het nog kan betalen, of niemand. */
function airWil() { const a = S.auc, n = nextBid(), can = a.riv.map((r, i) => i).filter(i => i !== a.who && a.riv[i].max >= n); return can.length && R() < .74 ? pick(can) : null; }
function airRaise(i) { const a = S.auc, n = nextBid(); a.bid = n; a.who = i; a.riv[i].last = n; a.calls = 0; return 'raise'; }
/** De veilingmeester telt verder: eenmaal, andermaal, verkocht. Geeft terug wat er gebeurde. */
function airTel() {
  const a = S.auc; if (!a || a.done) return; a.calls++; if (a.calls < 3) return 'call';
  const l = a.lots[a.i];
  if (a.who === 'ik') {
    S.cash -= a.bid; S.today.out += a.bid; S.stat.bought += l.items.length; const teller = l.kind === 'container' ? 'cont' : 'air'; S.stat[teller] = (S.stat[teller] || 0) + 1; const v = lotValue(l);
    for (const it of l.items) { it.paid = l.items.length > 1 ? Math.round(a.bid * worth(it) / v) : a.bid; reveal(it); if (l.kind !== 'container') S.stock.push(it); learn(D(it).cat); }
    if (l.kind === 'container') { l.prijs = a.bid; uitladen(l); } // eerst uitladen, zie haven.js
    a.done = 'won';
  } else a.done = a.who === null ? 'none' : 'lost';
  return a.done;
}
/** Eén ronde: iemand biedt, of de veilingmeester telt door. */
function airTick() { const a = S.auc; if (!a || a.done) return; const i = airWil(); return i === null ? airTel() : airRaise(i); }
function airBid() { const a = S.auc, n = nextBid(); if (a.done || a.who === 'ik' || S.cash < n || !airRoom()) return; a.bid = n; a.who = 'ik'; a.calls = 0; return true; }
/** Tegen betaling eerst in een dichte tas kijken. Echt of nep zie je zo niet. */
const BAGPEEP = { rugzak: 45, koffer: 80, kist: 250 };
function airPeep() { const a = S.auc, l = a.lots[a.i], k = BAGPEEP[l.kind]; if (!k || l.open || a.done || S.cash < k) return; S.cash -= k; S.today.out += k; l.open = 1; for (const it of l.items) it.insp = true; return true; }
/** Jouw schatting van alles wat er in de open tas zit. */
const bagGuess = l => l.items.map(guess).reduce((a, g) => [a[0] + g[0], a[1] + g[1]], [0, 0]).map(nice);
function airPass() { let n = 0; while (S.auc.who !== 'ik' && !S.auc.done && n++ < 400) airTick(); }
function airNext(over) { const a = S.auc; if (!a.done && !(over && inHaven() && !kavel().live)) return; if (a.done === 'won' && inHaven() && !kavel().weg) return; /* eerst uitladen */ if (++a.i >= a.lots.length) { S.auc = null; return; } newLot(a.lots[a.i]); }
/** Boosterpakje: drie kaarten, de laatste met de beste kans op iets zeldzaams. */
const ODDS = [[.9567, .04, .003, .0003], [.9567, .04, .003, .0003], [.8236, .16, .015, .0014]];
function openPack(it) {
  const got = ODDS.map(o => { let r = R(), k = 0; while (k < 3 && (r -= o[k]) > 0) k++; const c = makeItem(pick(Object.keys(CARDS).filter(i => CARDS[i].r === k))); c.fake = c.stolen = false; c.cond = pick([2, 2, 3, 3]); if (c.trait === 'vouw') c.trait = null, c.v = ITEMS[c.id].base; c.paid = Math.round(it.paid / 3); reveal(c); return c; });
  S.stock = S.stock.filter(i => i !== it); S.stock.push(...got); learn('kaart'); return got;
}
/* ---------- beeld ---------- */
let loot = null, aucTimer = null;
const lotArt = l => BAGS[l.kind] ? bagArt[l.kind] : D(l.items[0]).art;
const bust = (p, mood) => `<svg viewBox="96 36 208 190" aria-hidden="true">${face({ F: FOLK.find(f => f.name === (DOUBLES[p.name] || p.name)) || FOLK[(p.seed || 0) % 50] }, mood)}</svg>`;
const prop = (i, x, y, s) => `${shade(x + s / 2, y + s * .97, s * .5, s * .07)}<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="-6 -6 112 112">${bagArt[i] || ITEMS[i].art}</svg>`;
/** Achter elke zaal: een gerenderde ruimte, wat er buiten te zien is en de spullen die er staan. */
const HALLBACK = {
  hangar: ['zaal-haven-4.8', 'haven', [['propeller', 26, 222, 74], ['koffer', 318, 232, 60]]],
  bagage: ['opslag-haven', '', [['rugzak', 14, 240, 58], ['koffer', 306, 236, 64], ['rugzak', 350, 242, 50]]],
  douane: ['opslag-steeg', '', [['vaas', 14, 236, 60], ['kist', 312, 232, 66]]],
  top: ['zaal-veilinghuis-4.8-wijn', 'stad2', [['vaas', 24, 236, 62], ['kroon', 322, 240, 54]]]
};
function hallSvg(h, id = '') {
  const H = HALLS[h], live = !id, [bg, uit, its] = HALLBACK[h];
  return `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax ${live ? 'meet' : 'slice'}" role="img" aria-label="${H.n}"><defs>${soft}</defs>${DARK}
  ${uit ? `<image href="img/uit-${uit}.webp" x="120" y="60" width="160" height="110" preserveAspectRatio="none"/>` : ''}${shot(bg)}${its.map(a => prop(...a)).join('')}
  <g transform="translate(116 60) scale(.6)"><g${live ? ' id="who"' : ''}><g class="breathe"${live ? ' id="face"' : ''}>${face({ F: FOLK[H.face % 50] }, 1)}</g></g></g>
  ${shade(236, 326, 86, 9)}<image href="img/podium-${h}.webp" x="162" y="198" width="148" height="141"/>
  <image class="gavel"${live ? ' id="gavel"' : ''} href="img/hamer.webp" x="268" y="158" width="38" height="52"/>${live ? '<g id="lot"></g>' : ''}</svg>`;
}
const CALLS = [tl('Wie biedt meer?'), tl('Eenmaal...'), tl('Andermaal...')];
function hangar() {
  if (inHaven()) return havenScherm();
  const a = S.auc, l = a.lots[a.i], bag = BAGS[l.kind], it = l.items[0], g = bag ? l.open ? bagGuess(l) : null : guess(it);
  return `<section class="stage" id="hstage">${hallSvg(hallNow())}<div class="bubble"><b>${tl`Veilingmeester`}</b><span id="call"></span></div><div id="stamp"></div></section><section class="panel hangar">
    <div class="title"><h2>${bag ? bag.n : D(it).n}</h2>${bag ? chip(l.open ? tl('Geopend') : tl('Inhoud onbekend'), '#d8cfe6') : chips(it)}<span class="lotnr">${tl`kavel ${a.i + 1} van ${a.lots.length}`}</span></div>
    ${bag && l.open ? `<div class="inhoud">${l.items.map(i => `<div>${pic(i.id)}<b>${D(i).n}</b><span>${CONDS[i.cond].n}</span></div>`).join('')}</div>` : `<p class="info">${bag ? bag.t : INFO[it.id]}</p>`}
    <div class="bidders">${[0, 1, 2].map(rival).map((r, i) => `<div id="r-${i}">${bust(r, 1)}<b>${r.name.split(' ').pop()}</b><span></span></div>`).join('')}<div id="r-ik">${ikPlaat(S.ik, 1)}<b>${tl`Jij`}</b><span></span></div></div>
    <div class="cards"><div class="ask"><span>${tl`Hoogste bod`}</span><b id="hbid"></b></div><div class="est"><span>${tl`Jij schat`}</span><b class="small">${g ? `${eur(g[0])} – ${eur(g[1])}` : tl('geen idee')}</b></div></div>
    <div id="tijd" aria-hidden="true"></div><p class="warn" id="hwarn"></p><div id="live" class="row">${btn('airbid', '', { c: 'main' })}${btn('airpass', tl('Laat maar gaan'), { c: 'alt' })}</div>${bag && !l.open ? btn('airpeep', icon('peep') + `<span>${tl`Kijk erin voor ${eur(BAGPEEP[l.kind])}`}</span>`, { c: 'wide kijk', off: S.cash < BAGPEEP[l.kind] }) : ''}<div id="after" hidden>${btn('airnext', a.i + 1 < a.lots.length ? tl('Volgende kavel') : tl('Terug naar de winkel'), { c: 'main wide' })}</div></section>`;
}
/** Werkt alleen teksten bij, zodat een tik op een knop nooit verloren gaat. */
function paintAuction() {
  const a = S.auc; if (!a || !$('hbid')) return; const n = nextBid(), mine = a.who === 'ik', l = a.lots[a.i];
  if ($('lot') && !$('lot').innerHTML) $('lot').innerHTML = `<g class="drop"><svg x="70" y="186" width="112" height="112" viewBox="-6 -6 112 112">${lotArt(l)}</svg></g>`;
  $('hbid').textContent = a.bid ? eur(a.bid) : tl('nog geen');
  a.riv.forEach((r, i) => { const e = $('r-' + i); e.className = a.who === i ? 'lead' : a.riv[i].max < n && !a.done ? 'out' : ''; e.lastElementChild.textContent = a.who === i ? eur(a.bid) : a.riv[i].last ? eur(a.riv[i].last) : ''; });
  $('r-ik').className = mine ? 'lead' : ''; $('r-ik').lastElementChild.textContent = mine ? eur(a.bid) : '';
  $('call').textContent = a.done === 'won' ? tl`Verkocht aan jou voor ${eur(a.bid)}!` : a.done === 'lost' ? tl`Verkocht aan ${rival(a.who).name} voor ${eur(a.bid)}!` : a.done ? tl('Geen biedingen. Volgende!') : a.calls ? CALLS[a.calls] : a.who === null ? tl`Wie opent met ${eur(a.start)}?` : mine ? tl`${eur(a.bid)} van de pandjesbaas!` : tl`${eur(a.bid)} van ${rival(a.who).name}!`;
  const b = $('b-airbid'), off = mine || S.cash < n || !airRoom(); b.disabled = off; b.textContent = mine ? tl('Jij staat bovenaan') : tl`Bied ${eur(n)}`;
  $('b-airpass').disabled = mine; $('hwarn').textContent = a.done || mine ? '' : !airRoom() ? tl('Je opslagkamer is vol. Maak eerst ruimte.') : S.cash < n ? tl('Je hebt niet genoeg geld voor dit bod.') : '';
  $('live').hidden = $('tijd').hidden = !!a.done; if ($('b-airpeep')) $('b-airpeep').hidden = !!a.done; $('after').hidden = !a.done; if (a.done === 'won' && l.kind === 'container') $('b-airnext').textContent = tl('Uitladen');
}
function settled() {
  const a = S.auc; if (!a || !a.done) return; const g = $('gavel'); if (g) g.classList.add('hit'); sound(a.done === 'won' ? 'deal' : 'drop'); buzz(40);
  stamp(a.done === 'won' ? tl('GEWONNEN') : a.done === 'lost' ? tl('WEG!') : tl('NIET VERKOCHT'), a.done === 'won'); bar(); save();
  if (a.done === 'won') { const l = a.lots[a.i]; setTimeout(() => { if (S.auc !== a) return; if (l.kind === 'container') { if (tab !== 'hangar') return; l.net = 1; render(); l.net = 0; sound('great'); if (lotValue(l) > a.bid) confetti(innerWidth / 2, innerHeight * .3, 60); return; } if (BAGS[l.kind]) loot = { t: tl('Dit zat erin:'), ids: l.items.map(i => i.uid), paid: a.bid }; else reveal_ = l.items[0].uid; phase(); }, calm ? 0 : l.kind === 'container' ? 1300 : 900); }
}
/** Hoe snel een rivaal reageert. Op jouw bod meteen; onderling nemen ze iets meer tijd, zodat jij ertussen kunt komen. */
const reactie = () => { const a = S.auc; return a.who === null ? rnd(2500, 5000) : a.who === 'ik' ? rnd(700, 2300) : rnd(1700, 3300); };
/** Hoe lang het stil blijft voor de veilingmeester verdergaat. Ruim genoeg om te kijken, te rekenen en te bieden. */
const bedenktijd = () => { const a = S.auc; return a.calls ? 4000 : a.who === null ? 7000 : a.who === 'ik' ? rnd(2600, 3800) : rnd(3400, 4800); };
function runAuction() {
  clearTimeout(aucTimer); if (!S.auc || tab !== 'hangar' || inHaven() && (!kavel().live || kavel().mee)) return; paintAuction(); if (S.auc.done) return;
  // de balk loopt naar de volgende tel van de veilingmeester; wie wil bieden, wacht daar niet op
  const ms = bedenktijd(), wie = airWil(), k = $('tijd'); if (k) k.innerHTML = `<i style="animation-duration:${Math.round(ms)}ms"></i>`;
  aucTimer = setTimeout(() => {
    if (tab !== 'hangar' || !S.auc || S.auc.done) return; if (document.hidden || !$('modal').hidden) return runAuction();
    if (wie !== null) { airRaise(wie); sound('count'); } else if (airTel() === 'call') sound('tap');
    if (S.auc.done) { paintAuction(); if (S.auc.done !== 'none') sound('hamer'); settled(); } else { save(); runAuction(); }
  }, wie === null ? ms : Math.min(reactie(), ms * .85));
}
function lootHtml() {
  const its = loot.ids.map(id => S.stock.find(i => i.uid === id)).filter(Boolean), sum = its.reduce((a, i) => a + worth(i), 0), win = sum - loot.paid;
  return `<h1>${loot.t}</h1><div class="loot">${its.map((it, i) => `<div class="flip" style="--i:${i};--c:${RARE[rarity(it.id)].c}"><span class="${it.trait === 'holo' ? 'holo' : ''}">${pic(it.id)}</span><b>${D(it).n}</b><small>${it.fake ? tl('vervalsing') : it.trait ? low(TRAITS[it.trait].n) : low(RARE[rarity(it.id)].n)}${it.fresh ? tl(', nieuw!') : ''}</small><strong>${eur(worth(it))}</strong></div>`).join('')}</div><div class="cards"><div class="ask"><span>${tl`Betaald`}</span><b>${eur(loot.paid)}</b></div><div class="est"><span>${tl`Samen waard`}</span><b>${eur(sum)}</b></div></div><p class="verdict on ${win >= 0 ? 'good' : 'badt'}">${win >= 0 ? tl`${eur(win)} winst` : tl`${eur(-win)} verlies`}</p>${btn('unloot', tl('Naar de opslag'), { c: 'main wide' })}`;
}
/** De gratis veilingen van deze week zijn op: eerst vragen, want diamanten geef je niet per ongeluk uit. */
const luchtVraag = h => modal(`<h1>${HALLS[h].n}</h1>${weekBlok('lucht')}<div class="row">${btn('close', tl('Toch niet'), { c: 'alt' })}${btn('airga', tl`Entree ${eur(HALLS[h].fee)} en ${gemTekst(weekPrijs('lucht'))}`, { v: h, c: 'main', off: S.cash < HALLS[h].fee || !weekMag('lucht') })}</div>`, 'keus');
const airCard = () => `<section class="page air" id="air"><h1>${tl`Veilingen`}${airOpen() ? ' ' + weekTeller('lucht') : ''}</h1><p>${tl`Op de luchthaven blijft van alles achter en dat wordt geveild. In vier zalen bied je live tegen drie rivalen. Je kunt één zaal per dag bezoeken.`}</p>${airOpen() ? weekTekst('lucht') : ''}<div class="panden halls">${Object.entries(HALLS).map(([h, H]) => { const back = Math.max(S.airNext, S.halls[h] || 0), here = S.auc && hallNow() === h; return `<div><span class="hallpic">${hallSvg(h, '-' + h)}</span><div><b>${H.n}</b><p>${H.t}</p>${!isVrij('h:' + h) ? slotHtml('h:' + h) : here ? btn('air', tl('Terug naar de veiling'), { v: h, c: 'main' }) : S.auc ? `<span class="maxed">${tl`Je bent nu in een andere zaal`}</span>` : airReady(h) ? btn('air', weekPrijs('lucht') ? tl`Entree ${eur(H.fee)} en ${gemTekst(weekPrijs('lucht'))}` : tl`Entree ${eur(H.fee)}`, { v: h, c: 'main', off: S.cash < H.fee }) : `<span class="maxed">${tl`Weer open op dag ${back}`}</span>`}</div></div>`; }).join('')}</div></section>`;
