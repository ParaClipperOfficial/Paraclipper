// Vliegveldveiling: live bieden tegen drie vaste rivalen. Komt vrij als de schuld is afgelost.
const AIRFEE = 250;
const RIVALS = [{ name: 'Baron Bas', seed: 311 }, { name: 'Mevrouw Vogel', seed: 9042 }, { name: 'Kees Schroot', seed: 77123 }];
const airOpen = () => S.debt <= 0;
const airReady = () => airOpen() && !S.auc && S.day >= S.airNext;
const lotValue = l => l.items.reduce((a, i) => a + worth(i), 0);
function newLot(l) {
  const v = lotValue(l), idea = l.kind === 'koffer' ? v * .5 + 280 : v;
  S.auc.riv = RIVALS.map(r => ({ max: idea * rnd(.45, 1), last: 0 })); S.auc.start = nice(idea * rnd(.22, .36)); Object.assign(S.auc, { bid: 0, who: null, calls: 0, done: null });
}
function enterAir() {
  if (!airReady() || S.cash < AIRFEE) return; S.cash -= AIRFEE; S.today.out += AIRFEE; S.airNext = S.day + 2;
  const air = Object.keys(ITEMS).filter(i => ITEMS[i].cat === 'vlieg'), some = max => pick(air.filter(i => ITEMS[i].base <= max));
  const one = id => { const it = makeItem(id); it.stolen = false; it.insp = true; return { kind: 'stuk', items: [it] }; };
  const bag = () => ({ kind: 'koffer', items: Array.from({ length: ri(2, 3) }, () => { const it = makeItem(randomId()); it.stolen = false; return it; }) });
  const limit = Math.max(1300, S.cash * 1.3);
  S.auc = { lots: [one(some(1300)), bag(), one(some(limit)), bag(), one(R() < .75 ? pick(air.filter(i => ITEMS[i].base > 2000)) : pick(['kattenbeeld', 'zwaard', 'nachtstuk', 'k_draak']))], i: 0 };
  newLot(S.auc.lots[0]); return true;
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
const lotArt = l => l.kind === 'koffer' ? outline(KOFFER) + KOFFER : D(l.items[0]).art;
const bust = (p, mood) => `<svg viewBox="96 36 208 190" aria-hidden="true">${face(p, mood)}</svg>`;
function hangarSvg() {
  return `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Veiling in een vliegtuighangar"><defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff9a7a"/><stop offset="1" stop-color="#ffe0a0"/></linearGradient></defs>
  <rect x="-600" y="-500" width="1600" height="900" fill="#4b5a9c"/>${Array.from({ length: 24 }, (_, i) => re(-590 + i * 68, -500, 30, 900, '#43518f')).join('')}
  ${layer(pt('M-90 270V110Q200 -90 490 110V270Z', 'url(#hsky)'), 12)}${ci(330, 130, 24, '#fff3d6')}<g class="cloud">${el(60, 120, 34, 8, '#ffffff99')}</g>${re(-90, 226, 580, 44, '#8f9ac4')}${ln('M-60 250H20M60 250H140M260 250H340M380 250H460', '#fff', 5)}
  <g class="cloud slow">${layer(pt('M268 60L288 58L302 44H312L306 60L330 64L332 70L304 72L296 88H288L290 72L270 70Z', '#fff'), 4)}</g>
  ${layer(pt('M-140 232V136Q-10 122 70 138Q112 150 116 180Q112 206 70 214Q-20 226 -140 226Z', '#fff') + pt('M-140 190H115Q110 206 70 214Q-20 226 -140 226Z', '#ff5a4f') + pt('M66 148Q92 154 98 170H64Z', '#5cc8ff'), 8)}${[-30, -6, 18, 42].map(x => layer(re(x, 156, 12, 16, '#5cc8ff', 5), 4)).join('')}${layer(re(20, 214, 8, 32, '#59617a') + ci(24, 250, 11, '#3b3550'), 5)}${layer(pt('M-90 200L-20 200L40 262H10Z', '#cfd6e6'), 6)}
  <g transform="translate(116 76) scale(.6)"><g id="who"><g class="breathe" id="face">${face({ seed: 4242, name: 'Willem' }, 1)}</g></g></g>
  ${layer(pt('M176 216H296L288 330H184Z', '#a5582b') + re(168, 206, 136, 16, '#ffd23f', 4), 8)}${layer(ci(236, 266, 20, '#ffd23f'), 5)}${pt('M222 268L250 258L246 266L252 272L244 272L238 282L234 272Z', '#ff5a4f')}
  <g class="gavel" id="gavel">${layer(re(286, 176, 12, 34, '#8e4a24', 3) + re(270, 164, 44, 20, '#c9743f', 5), 5)}</g>
  ${re(-600, 296, 1600, 100, '#2b1c4a')}<g id="lot"></g></svg>`;
}
const CALLS = ['Wie biedt meer?', 'Eenmaal...', 'Andermaal...'];
function hangar() {
  const a = S.auc, l = a.lots[a.i], bag = l.kind === 'koffer', it = l.items[0], g = bag ? null : guess(it);
  return `<section class="stage" id="hstage">${hangarSvg()}<div class="bubble"><b>Veilingmeester</b><span id="call"></span></div><div id="stamp"></div></section><section class="panel hangar">
    <div class="title"><h2>${bag ? 'Verloren koffer' : D(it).n}</h2>${bag ? chip('Inhoud onbekend', '#d8cfe6') : chips(it)}<span class="lotnr">kavel ${a.i + 1} van ${a.lots.length}</span></div>
    <p class="info">${bag ? 'Nooit opgehaald van de bagageband. Er zitten 2 of 3 dingen in.' : INFO[it.id]}</p>
    <div class="bidders">${RIVALS.map((r, i) => `<div id="r-${i}">${bust(r, 1)}<b>${r.name.split(' ').pop()}</b><span></span></div>`).join('')}<div id="r-ik">${pic(S.use.cat ? 'zakhorloge' : 'ring')}<b>Jij</b><span></span></div></div>
    <div class="cards"><div class="ask"><span>Hoogste bod</span><b id="hbid"></b></div><div class="est"><span>Jij schat</span><b class="small">${g ? `${eur(g[0])} – ${eur(g[1])}` : 'geen idee'}</b></div></div>
    <p class="warn" id="hwarn"></p><div id="live" class="row">${btn('airbid', '', { c: 'main' })}${btn('airpass', 'Laat maar gaan', { c: 'alt' })}</div><div id="after" hidden>${btn('airnext', a.i + 1 < a.lots.length ? 'Volgende kavel' : 'Terug naar de winkel', { c: 'main wide' })}</div></section>`;
}
/** Werkt alleen teksten bij, zodat een tik op een knop nooit verloren gaat. */
function paintAuction() {
  const a = S.auc; if (!a || !$('hbid')) return; const n = nextBid(), mine = a.who === 'ik', l = a.lots[a.i];
  if (!$('lot').innerHTML) $('lot').innerHTML = `<g class="drop"><svg x="70" y="186" width="112" height="112" viewBox="-6 -6 112 112">${lotArt(l)}</svg></g>`;
  $('hbid').textContent = a.bid ? eur(a.bid) : 'nog geen';
  RIVALS.forEach((r, i) => { const e = $('r-' + i); e.className = a.who === i ? 'lead' : a.riv[i].max < n && !a.done ? 'out' : ''; e.lastElementChild.textContent = a.who === i ? eur(a.bid) : a.riv[i].last ? eur(a.riv[i].last) : ''; });
  $('r-ik').className = mine ? 'lead' : ''; $('r-ik').lastElementChild.textContent = mine ? eur(a.bid) : '';
  $('call').textContent = a.done === 'won' ? `Verkocht aan jou voor ${eur(a.bid)}!` : a.done === 'lost' ? `Verkocht aan ${RIVALS[a.who].name} voor ${eur(a.bid)}!` : a.done ? 'Geen biedingen. Volgende!' : a.calls ? CALLS[a.calls] : a.who === null ? `Wie opent met ${eur(a.start)}?` : mine ? `${eur(a.bid)} van de pandjesbaas!` : `${eur(a.bid)} van ${RIVALS[a.who].name}!`;
  const b = $('b-airbid'), off = mine || S.cash < n || !airRoom(); b.disabled = off; b.textContent = mine ? 'Jij staat bovenaan' : `Bied ${eur(n)}`;
  $('b-airpass').disabled = mine; $('hwarn').textContent = a.done || mine ? '' : !airRoom() ? 'Je opslagkamer is vol. Maak eerst ruimte.' : S.cash < n ? 'Je hebt niet genoeg geld voor dit bod.' : '';
  $('live').hidden = !!a.done; $('after').hidden = !a.done;
}
function settled() {
  const a = S.auc; if (!a || !a.done) return; const g = $('gavel'); if (g) g.classList.add('hit'); sound(a.done === 'won' ? 'deal' : 'drop'); buzz(40);
  stamp(a.done === 'won' ? 'GEWONNEN' : a.done === 'lost' ? 'WEG!' : 'NIET VERKOCHT', a.done === 'won'); bar(); save();
  if (a.done === 'won') { const l = a.lots[a.i]; setTimeout(() => { if (S.auc !== a) return; if (l.kind === 'koffer') loot = { t: 'In de koffer zat...', ids: l.items.map(i => i.uid), paid: a.bid }; else reveal_ = l.items[0].uid; phase(); }, calm ? 0 : 900); }
}
function runAuction() {
  clearInterval(aucTimer); if (!S.auc || tab !== 'hangar') return; paintAuction();
  aucTimer = setInterval(() => { if (tab !== 'hangar' || !S.auc || S.auc.done) return clearInterval(aucTimer); if (document.hidden || !$('modal').hidden) return; const e = airTick(); paintAuction(); if (e === 'raise') sound('count'); else if (e === 'call') sound('tap'); if (S.auc.done) settled(); else save(); }, 850);
}
function lootHtml() {
  const its = loot.ids.map(id => S.stock.find(i => i.uid === id)).filter(Boolean), sum = its.reduce((a, i) => a + worth(i), 0), win = sum - loot.paid;
  return `<h1>${loot.t}</h1><div class="loot">${its.map((it, i) => `<div class="flip" style="--i:${i};--c:${RARE[rarity(it.id)].c}"><span class="${it.trait === 'holo' ? 'holo' : ''}">${pic(it.id)}</span><b>${D(it).n}</b><small>${it.fake ? 'vervalsing' : it.trait ? TRAITS[it.trait].n.toLowerCase() : RARE[rarity(it.id)].n.toLowerCase()}${it.fresh ? ', nieuw!' : ''}</small><strong>${eur(worth(it))}</strong></div>`).join('')}</div><div class="cards"><div class="ask"><span>Betaald</span><b>${eur(loot.paid)}</b></div><div class="est"><span>Samen waard</span><b>${eur(sum)}</b></div></div><p class="verdict on ${win >= 0 ? 'good' : 'badt'}">${win >= 0 ? `${eur(win)} winst` : `${eur(-win)} verlies`}</p>${btn('unloot', 'Naar de opslag', { c: 'main wide' })}`;
}
const airCard = () => `<section class="page air"><h1>Vliegveldveiling</h1><div class="airpic">${hangarSvg().replace(/ id="(who|face|gavel|lot)"/g, '').replace(/hsky/g, 'hsky2')}</div><p>In een hangar worden propellers, cockpits en verloren koffers geveild. Je biedt live tegen drie rivalen.</p>${!airOpen() ? '<p><b>Nog op slot.</b> Los eerst je hele schuld af, dan krijg je een uitnodiging.</p>' : S.auc ? btn('air', 'Terug naar de veiling', { c: 'main wide' }) : S.day < S.airNext ? `<p><b>De volgende veiling is op dag ${S.airNext}.</b></p>` : btn('air', `Ga erheen voor ${eur(AIRFEE)} entree`, { c: 'main wide', off: S.cash < AIRFEE })}</section>`;
