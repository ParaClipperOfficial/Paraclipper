// De luchthaven: vier veilingzalen waar je live biedt tegen drie rivalen. Komt vrij als de schuld is afgelost.
const RIVALS = [{ name: 'Baron Bas', seed: 311 }, { name: 'Mevrouw Vogel', seed: 9042 }, { name: 'Kees Schroot', seed: 77123 }, { name: 'Tante Truus', seed: 5120 }, { name: 'Dokter Goud', seed: 8803 }, { name: 'Lady Pearl', seed: 60017 }];
/** wait = dagen tot de zaal weer open is, riv = wie er meebieden. */
const HALLS = {
  bagage: { n: 'Verloren bagage', t: 'Rugzakken, koffers en alles wat reizigers vergaten. Goedkoop en onvoorspelbaar.', fee: 75, wait: 2, riv: [3, 2, 1], face: 90210, pod: ['#2f9ad6', '#ffd23f'] },
  hangar: { n: 'Vliegtuighangar', t: 'Van pilotenpet tot complete cockpit.', fee: 250, wait: 2, riv: [0, 1, 2], face: 4242, pod: ['#a5582b', '#ffd23f'] },
  douane: { n: 'Douanedepot', t: 'In beslag genomen luxe: horloges, goud, kunst en wapens. Pas op, er zit nep tussen.', fee: 400, wait: 3, riv: [2, 4, 0], face: 1377, pod: ['#3f8f63', '#fff3d6'] },
  top: { n: 'Topstukkenzaal', t: 'Wereldberoemde vondsten. Neem veel geld mee.', fee: 1500, wait: 5, riv: [5, 4, 0], face: 27182, pod: ['#8f1639', '#ffd23f'] }
};
const airOpen = () => S.debt <= 0;
const airReady = h => airOpen() && !S.auc && S.day >= S.airNext && S.day >= (S.halls[h] || 0);
const lotValue = l => l.items.reduce((a, i) => a + worth(i), 0);
const hallNow = () => S.auc.hall || 'hangar', rival = i => RIVALS[HALLS[hallNow()].riv[i]];
const BAGS = { rugzak: { n: 'Verloren rugzak', c: [2, 2], t: 'Er zitten 2 dingen in.' }, koffer: { n: 'Verloren koffer', c: [2, 3], t: 'Nooit opgehaald van de bagageband. Er zitten 2 of 3 dingen in.' }, kist: { n: 'Vergeten vrachtkist', c: [4, 5], t: 'Stond jaren in een loods. Er zitten 4 of 5 dingen in.' } };
/** Wat er in een tas zit: vaak iets gewoons, soms iets dat niemand had verwacht. */
function bagItem(kind) {
  const r = R(), from = f => pick(Object.keys(ITEMS).filter(i => !ITEMS[i].card && f(ITEMS[i])));
  const id = r < .5 ? from(d => d.cat === 'bagage' && d.base < (kind === 'kist' ? 9999 : 1000)) : r < .955 ? from(d => !RARECATS.includes(d.cat) && d.base < (kind === 'rugzak' ? 500 : 1500)) : r < .998 ? from(d => !RARECATS.includes(d.cat) && d.base >= 1500 && d.base < 6000) : from(d => d.cat === 'legende' && d.base < 40000);
  const it = makeItem(id); it.stolen = false; return it;
}
function newLot(l) {
  let idea = BAGS[l.kind] ? lotValue(l) : looks(l.items[0]); // aan het bieden kun je niet zien of iets nep is
  // Bij een dichte tas weten de rivalen ook niet alles: zij gaan half af op wat er gemiddeld in zit.
  if (BAGS[l.kind]) { const u = S.uid; let avg = 0; for (let i = 0; i < 60; i++) avg += worth(bagItem(l.kind)) / 60; S.uid = u; idea = idea * .35 + avg * l.items.length * .65; }
  S.auc.riv = [0, 1, 2].map(() => ({ max: idea * rnd(.45, 1), last: 0 })); S.auc.start = nice(idea * rnd(.22, .36)); Object.assign(S.auc, { bid: 0, who: null, calls: 0, done: null });
}
function enterAir(h) {
  const H = HALLS[h]; if (!airReady(h) || S.cash < H.fee) return; S.cash -= H.fee; S.today.out += H.fee; S.airNext = S.day + 1; S.halls[h] = S.day + H.wait;
  const had = new Set(), limit = Math.max(900, S.cash * 1.4);
  const one = f => { const all = Object.keys(ITEMS).filter(i => f(ITEMS[i]) && !had.has(i)), can = all.filter(i => ITEMS[i].base <= limit), id = pick(can.length ? can : [all.sort((a, b) => ITEMS[a].base - ITEMS[b].base)[0]]); had.add(id); const it = makeItem(id); it.stolen = false; it.insp = true; return { kind: 'stuk', items: [it] }; };
  const bag = kind => ({ kind, items: Array.from({ length: ri(...BAGS[kind].c) }, () => bagItem(kind)) });
  const cat = (c, lo = 0, hi = 1e9) => one(d => c.includes(d.cat) && !d.pack && d.base >= lo && d.base < hi), lux = ['horloge', 'sieraad', 'munt', 'kunst', 'schilderij', 'wapen', 'artefact'];
  const lots = {
    bagage: () => [bag('rugzak'), cat(['bagage'], 100), bag('koffer'), bag(pick(['rugzak', 'koffer'])), cat(['bagage'], 250), bag('kist')],
    hangar: () => [cat(['vlieg'], 0, 1300), bag('koffer'), cat(['vlieg']), cat(['vlieg']), cat(['vlieg'], 2000)],
    douane: () => [cat(['horloge'], 200), cat(lux, 400), cat(['elektro', 'muziek', 'gereed'], 350), cat(['munt', 'sieraad'], 300), cat(lux, 1200)],
    top: () => [cat(lux, 2000), cat(['legende']), cat([...lux, 'vlieg', 'muziek', 'kaart'], 3000), one(d => d.cat === 'legende')]
  }[h]();
  S.auc = { hall: h, lots, i: 0 }; newLot(lots[0]); return true;
}
const nextBid = () => { const a = S.auc; if (a.who === null) return a.start; let n = nice(a.bid * 1.13); if (n <= a.bid) n = a.bid + (a.bid < 100 ? 5 : a.bid < 1000 ? 10 : 50); return n; };
const airRoom = () => bulky() < storeCap();
/** Eén tel van de veilingmeester. Geeft terug wat er gebeurde. */
function airTick() {
  const a = S.auc; if (!a || a.done) return; const n = nextBid(), can = a.riv.map((r, i) => i).filter(i => i !== a.who && a.riv[i].max >= n);
  if (can.length && R() < .74) { const i = pick(can); a.bid = n; a.who = i; a.riv[i].last = n; a.calls = 0; return 'raise'; }
  a.calls++; if (a.calls < 3) return 'call';
  const l = a.lots[a.i];
  if (a.who === 'ik') {
    S.cash -= a.bid; S.today.out += a.bid; S.stat.bought += l.items.length; const v = lotValue(l);
    for (const it of l.items) { it.paid = l.items.length > 1 ? Math.round(a.bid * worth(it) / v) : a.bid; reveal(it); S.stock.push(it); learn(D(it).cat); }
    a.done = 'won';
  } else a.done = a.who === null ? 'none' : 'lost';
  return a.done;
}
function airBid() { const a = S.auc, n = nextBid(); if (a.done || a.who === 'ik' || S.cash < n || !airRoom()) return; a.bid = n; a.who = 'ik'; a.calls = 0; return true; }
function airPass() { let n = 0; while (S.auc.who !== 'ik' && !S.auc.done && n++ < 400) airTick(); }
function airNext() { const a = S.auc; if (!a.done) return; if (++a.i >= a.lots.length) { S.auc = null; return; } newLot(a.lots[a.i]); }
/** Boosterpakje: drie kaarten, de laatste met de beste kans op iets zeldzaams. */
const ODDS = [[.9567, .04, .003, .0003], [.9567, .04, .003, .0003], [.8236, .16, .015, .0014]];
function openPack(it) {
  const got = ODDS.map(o => { let r = R(), k = 0; while (k < 3 && (r -= o[k]) > 0) k++; const c = makeItem(pick(Object.keys(CARDS).filter(i => CARDS[i].r === k))); c.fake = c.stolen = false; c.cond = pick([2, 2, 3, 3]); if (c.trait === 'vouw') c.trait = null, c.v = ITEMS[c.id].base; c.paid = Math.round(it.paid / 3); reveal(c); return c; });
  S.stock = S.stock.filter(i => i !== it); S.stock.push(...got); learn('kaart'); return got;
}
/* ---------- beeld ---------- */
let loot = null, aucTimer = null;
const lotArt = l => BAGS[l.kind] ? outline(bagArt[l.kind]) + bagArt[l.kind] : D(l.items[0]).art;
const bust = (p, mood) => `<svg viewBox="96 36 208 190" aria-hidden="true">${face({ F: FOLK.find(f => f.name === (DOUBLES[p.name] || p.name)) || FOLK[(p.seed || 0) % 50] }, mood)}</svg>`;
const mini = (k, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${outline(bagArt[k]) + bagArt[k]}</g>`, prop = (i, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${ITEMS[i].art}</g>`;
const wall = (a, b) => `<rect x="-600" y="-500" width="1600" height="900" fill="${a}"/>${Array.from({ length: 24 }, (_, i) => re(-590 + i * 68, -500, 30, 900, b)).join('')}`;
const HALLBACK = {
  hangar: id => wall('#4b5a9c', '#43518f') + layer(pt('M-90 270V110Q200 -90 490 110V270Z', `url(#hsky${id})`), 12) + ci(330, 130, 24, '#fff3d6') + `<g class="cloud">${el(60, 120, 34, 8, '#ffffff99')}</g>` + re(-90, 226, 580, 44, '#8f9ac4') + ln('M-60 250H20M60 250H140M260 250H340M380 250H460', '#fff', 5) +
    `<g class="cloud slow">${layer(pt('M268 60L288 58L302 44H312L306 60L330 64L332 70L304 72L296 88H288L290 72L270 70Z', '#fff'), 4)}</g>` + layer(pt('M-140 232V136Q-10 122 70 138Q112 150 116 180Q112 206 70 214Q-20 226 -140 226Z', '#fff') + pt('M-140 190H115Q110 206 70 214Q-20 226 -140 226Z', '#ff5a4f') + pt('M66 148Q92 154 98 170H64Z', '#5cc8ff'), 8) + [-30, -6, 18, 42].map(x => layer(re(x, 156, 12, 16, '#5cc8ff', 5), 4)).join('') + layer(re(20, 214, 8, 32, '#59617a') + ci(24, 250, 11, '#3b3550'), 5) + layer(pt('M-90 200L-20 200L40 262H10Z', '#cfd6e6'), 6),
  bagage: () => wall('#2ec4a6', '#28b397') + layer(re(-10, 40, 190, 58, '#1c1230', 6), 4) + [0, 1, 2].map(i => re(2, 50 + i * 15, 66, 8, '#ffe27a', 2) + re(78, 50 + i * 15, 40, 8, '#fff', 2) + re(128, 50 + i * 15, 42, 8, ['#5ee6a0', '#ff5a4f', '#ffb03a'][i], 2)).join('') + layer(re(300, 30, 200, 90, '#8fe3ff', 6) + pt('M326 84L360 80L378 62H390L382 82L420 88L380 94L366 108H356L360 94L326 92Z', '#fff'), 6) +
    layer(re(-600, 216, 1600, 24, '#59617a') + re(-600, 236, 1600, 60, '#3b3550'), 6) + Array.from({ length: 22 }, (_, i) => ln(`M${-220 + i * 36} 218l10 18`, '#98a3bd', 3)).join('') + `<g class="cloud slow">${mini('koffer', -46, 146, .78) + mini('rugzak', 40, 146, .76)}</g>` + mini('koffer', 318, 146, .78) + mini('rugzak', 396, 150, .72),
  douane: () => wall('#e8a03f', '#de9634') + [96, 170].map(y => layer(re(-160, y, 330, 9, '#7a88a4') + re(286, y, 330, 9, '#7a88a4'), 5)).join('') + prop('vaas', -30, 32, .62) + prop('goudbaar', 40, 36, .6) + prop('klok', 108, 32, .6) + prop('zwaard', -30, 106, .62) + prop('gitaar', 38, 106, .62) + prop('masker', 306, 32, .62) + prop('koptelefoon', 370, 32, .6) + mini('koffer', 310, 108, .62) + prop('camera', 374, 110, .58) +
    layer(`<g transform="rotate(-6 60 230)">${re(-120, 218, 260, 15, '#fff', 4) + [-110, -60, -10, 40, 90].map(x => re(x, 218, 25, 15, '#ff5a4f')).join('')}</g>`, 5) + layer(re(-24, 214, 18, 60, '#59617a', 3), 5),
  top: () => wall('#5a1a4a', '#631f52') + layer(pt('M-300 -100H100Q90 120 -20 280H-300Z', '#c2264f') + pt('M700 -100H310Q320 120 420 280H700Z', '#c2264f'), 8) + ln('M20 -60Q30 90 -40 270M62 -60Q60 80 -10 250M380 -60Q370 90 440 270M340 -60Q344 80 410 250', '#8f1639', 6) + layer(pt('M-300 -40H700V24Q640 50 580 24Q520 50 460 24Q400 50 340 24Q280 50 220 24Q160 50 100 24Q40 50 -20 24Q-80 50 -140 24V-40Z', '#ffd23f'), 7) + ln('M206 24V44', INK, 4) + layer(pt('M160 48H252Q246 74 206 76Q166 74 160 48Z', '#ffe99a'), 5) + [168, 187, 206, 225, 244].map(x => layer(ci(x, 44, 5, '#fff'), 3)).join('') + [[176, 78], [206, 86], [236, 78]].map(a => `<g class="twinkle">${layer(ci(a[0], a[1], 4, '#7de8ff'), 3)}</g>`).join('') + re(-600, 240, 1600, 60, '#3a1033')
};
function hallSvg(h, id = '') {
  const H = HALLS[h], [p, q] = H.pod, live = !id;
  return `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax ${live ? 'meet' : 'slice'}" role="img" aria-label="${H.n}"><defs><linearGradient id="hsky${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff9a7a"/><stop offset="1" stop-color="#ffe0a0"/></linearGradient></defs>
  ${HALLBACK[h](id)}<g transform="translate(116 76) scale(.6)"><g${live ? ' id="who"' : ''}><g class="breathe"${live ? ' id="face"' : ''}>${face({ F: FOLK[H.face % 50] }, 1)}</g></g></g>
  ${layer(pt('M176 216H296L288 330H184Z', p) + re(168, 206, 136, 16, q, 4), 8)}${layer(ci(236, 266, 20, '#ffd23f'), 5)}${pt('M222 268L250 258L246 266L252 272L244 272L238 282L234 272Z', '#ff5a4f')}
  <g class="gavel"${live ? ' id="gavel"' : ''}>${layer(re(286, 176, 12, 34, '#8e4a24', 3) + re(270, 164, 44, 20, '#c9743f', 5), 5)}</g>${re(-600, 296, 1600, 100, '#2b1c4a')}${live ? '<g id="lot"></g>' : ''}</svg>`;
}
const CALLS = ['Wie biedt meer?', 'Eenmaal...', 'Andermaal...'];
function hangar() {
  const a = S.auc, l = a.lots[a.i], bag = BAGS[l.kind], it = l.items[0], g = bag ? null : guess(it);
  return `<section class="stage" id="hstage">${hallSvg(hallNow())}<div class="bubble"><b>Veilingmeester</b><span id="call"></span></div><div id="stamp"></div></section><section class="panel hangar">
    <div class="title"><h2>${bag ? bag.n : D(it).n}</h2>${bag ? chip('Inhoud onbekend', '#d8cfe6') : chips(it)}<span class="lotnr">kavel ${a.i + 1} van ${a.lots.length}</span></div>
    <p class="info">${bag ? bag.t : INFO[it.id]}</p>
    <div class="bidders">${[0, 1, 2].map(rival).map((r, i) => `<div id="r-${i}">${bust(r, 1)}<b>${r.name.split(' ').pop()}</b><span></span></div>`).join('')}<div id="r-ik">${pic(S.use.cat ? 'zakhorloge' : 'ring')}<b>Jij</b><span></span></div></div>
    <div class="cards"><div class="ask"><span>Hoogste bod</span><b id="hbid"></b></div><div class="est"><span>Jij schat</span><b class="small">${g ? `${eur(g[0])} – ${eur(g[1])}` : 'geen idee'}</b></div></div>
    <p class="warn" id="hwarn"></p><div id="live" class="row">${btn('airbid', '', { c: 'main' })}${btn('airpass', 'Laat maar gaan', { c: 'alt' })}</div><div id="after" hidden>${btn('airnext', a.i + 1 < a.lots.length ? 'Volgende kavel' : 'Terug naar de winkel', { c: 'main wide' })}</div></section>`;
}
/** Werkt alleen teksten bij, zodat een tik op een knop nooit verloren gaat. */
function paintAuction() {
  const a = S.auc; if (!a || !$('hbid')) return; const n = nextBid(), mine = a.who === 'ik', l = a.lots[a.i];
  if (!$('lot').innerHTML) $('lot').innerHTML = `<g class="drop"><svg x="70" y="186" width="112" height="112" viewBox="-6 -6 112 112">${lotArt(l)}</svg></g>`;
  $('hbid').textContent = a.bid ? eur(a.bid) : 'nog geen';
  a.riv.forEach((r, i) => { const e = $('r-' + i); e.className = a.who === i ? 'lead' : a.riv[i].max < n && !a.done ? 'out' : ''; e.lastElementChild.textContent = a.who === i ? eur(a.bid) : a.riv[i].last ? eur(a.riv[i].last) : ''; });
  $('r-ik').className = mine ? 'lead' : ''; $('r-ik').lastElementChild.textContent = mine ? eur(a.bid) : '';
  $('call').textContent = a.done === 'won' ? `Verkocht aan jou voor ${eur(a.bid)}!` : a.done === 'lost' ? `Verkocht aan ${rival(a.who).name} voor ${eur(a.bid)}!` : a.done ? 'Geen biedingen. Volgende!' : a.calls ? CALLS[a.calls] : a.who === null ? `Wie opent met ${eur(a.start)}?` : mine ? `${eur(a.bid)} van de pandjesbaas!` : `${eur(a.bid)} van ${rival(a.who).name}!`;
  const b = $('b-airbid'), off = mine || S.cash < n || !airRoom(); b.disabled = off; b.textContent = mine ? 'Jij staat bovenaan' : `Bied ${eur(n)}`;
  $('b-airpass').disabled = mine; $('hwarn').textContent = a.done || mine ? '' : !airRoom() ? 'Je opslagkamer is vol. Maak eerst ruimte.' : S.cash < n ? 'Je hebt niet genoeg geld voor dit bod.' : '';
  $('live').hidden = !!a.done; $('after').hidden = !a.done;
}
function settled() {
  const a = S.auc; if (!a || !a.done) return; const g = $('gavel'); if (g) g.classList.add('hit'); sound(a.done === 'won' ? 'deal' : 'drop'); buzz(40);
  stamp(a.done === 'won' ? 'GEWONNEN' : a.done === 'lost' ? 'WEG!' : 'NIET VERKOCHT', a.done === 'won'); bar(); save();
  if (a.done === 'won') { const l = a.lots[a.i]; setTimeout(() => { if (S.auc !== a) return; if (BAGS[l.kind]) loot = { t: `In de ${l.kind} zat...`, ids: l.items.map(i => i.uid), paid: a.bid }; else reveal_ = l.items[0].uid; phase(); }, calm ? 0 : 900); }
}
function runAuction() {
  clearInterval(aucTimer); if (!S.auc || tab !== 'hangar') return; paintAuction();
  aucTimer = setInterval(() => { if (tab !== 'hangar' || !S.auc || S.auc.done) return clearInterval(aucTimer); if (document.hidden || !$('modal').hidden) return; const e = airTick(); paintAuction(); if (e === 'raise') sound('count'); else if (e === 'call') sound('tap'); if (S.auc.done) settled(); else save(); }, 850);
}
function lootHtml() {
  const its = loot.ids.map(id => S.stock.find(i => i.uid === id)).filter(Boolean), sum = its.reduce((a, i) => a + worth(i), 0), win = sum - loot.paid;
  return `<h1>${loot.t}</h1><div class="loot">${its.map((it, i) => `<div class="flip" style="--i:${i};--c:${RARE[rarity(it.id)].c}"><span class="${it.trait === 'holo' ? 'holo' : ''}">${pic(it.id)}</span><b>${D(it).n}</b><small>${it.fake ? 'vervalsing' : it.trait ? TRAITS[it.trait].n.toLowerCase() : RARE[rarity(it.id)].n.toLowerCase()}${it.fresh ? ', nieuw!' : ''}</small><strong>${eur(worth(it))}</strong></div>`).join('')}</div><div class="cards"><div class="ask"><span>Betaald</span><b>${eur(loot.paid)}</b></div><div class="est"><span>Samen waard</span><b>${eur(sum)}</b></div></div><p class="verdict on ${win >= 0 ? 'good' : 'badt'}">${win >= 0 ? `${eur(win)} winst` : `${eur(-win)} verlies`}</p>${btn('unloot', 'Naar de opslag', { c: 'main wide' })}`;
}
const airCard = () => `<section class="page air" id="air"><h1>De luchthaven</h1><p>Op een vliegveld blijft van alles achter. In vier zalen bied je live tegen drie rivalen. Je kunt één zaal per dag bezoeken.</p>${airOpen() ? '' : '<p><b>Nog op slot.</b> Los eerst je hele schuld af, dan krijg je een uitnodiging.</p>'}<div class="panden halls">${Object.entries(HALLS).map(([h, H]) => { const back = Math.max(S.airNext, S.halls[h] || 0), here = S.auc && hallNow() === h; return `<div><span class="hallpic">${hallSvg(h, '-' + h)}</span><div><b>${H.n}</b><p>${H.t}</p>${!airOpen() ? '<span class="maxed">Op slot</span>' : here ? btn('air', 'Terug naar de veiling', { v: h, c: 'main' }) : S.auc ? '<span class="maxed">Je bent nu in een andere zaal</span>' : airReady(h) ? btn('air', `Entree ${eur(H.fee)}`, { v: h, c: 'main', off: S.cash < H.fee }) : `<span class="maxed">Weer open op dag ${back}</span>`}</div></div>`; }).join('')}</div></section>`;
