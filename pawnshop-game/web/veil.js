// Zelf iets laten veilen: je kiest een laagste prijs, de zaal biedt, en jij prijst het aan op het goede moment.
const VEILKOST = .03, VEILDUUR = [1100, 2400], VEILTEL = 2300;
/** Waar elke bieder gevoelig voor is; met de juiste zin gaat diegene hoger. */
const AANPRIJS = { zeldzaam: { n: tl('Zeldzaam!'), z: tl('Hier is er maar één van in deze stad!') }, mooi: { n: tl('Prachtig!'), z: tl('Kijk toch eens hoe dat licht erop valt!') }, verhaal: { n: tl('Met een verhaal!'), z: tl('Als dit stuk kon praten, zaten we hier morgen nog!') } };
const SMAAK = ['zeldzaam', 'mooi', 'verhaal', 'verhaal', 'zeldzaam', 'mooi'], AANTREK = .07;
const veilKost = it => Math.max(5, nice(worth(it) * VEILKOST)), veilPlus = () => (1 + plus('veiling')) * (1 + kracht('papegaai') / 100);
/** Hoe lager je laagste prijs, hoe meer bieders er komen. */
const veilBieders = (it, min) => { const q = min / worth(it); return q <= .45 ? 5 : q <= .65 ? 4 : q <= .85 ? 3 : 2; };
const veilItem = () => S.veil && (S.veil.it || byId(S.veil.uid));
function veilOpen(it) { S.veil = { uid: it.uid, fase: 'voor', min: nice(worth(it) * .6) }; }
function veilStart() {
  const v = S.veil, it = veilItem(), k = veilKost(it); if (v.fase !== 'voor' || it.fake || S.cash < k || it.veild === S.day) return; S.cash -= k; S.today.out += k; it.veild = S.day;
  const wie = RIVALS.map((_, i) => i).sort(() => R() - .5).slice(0, veilBieders(it, v.min)), w = looks(it) * veilPlus();
  Object.assign(v, { fase: 'live', kost: k, riv: wie.map(r => ({ r, max: w * rnd(.45, 1.04), last: 0 })), bid: 0, who: null, calls: 0, start: nice(w * rnd(.2, .3)), op: [], zin: '' }); return true;
}
const veilNext = () => { const v = S.veil; if (v.who === null) return v.start; const n = nice(v.bid * 1.09); return n > v.bid ? n : v.bid + (v.bid < 100 ? 5 : v.bid < 1000 ? 10 : 50); };
const veilWil = () => { const v = S.veil, n = veilNext(), can = v.riv.map((_, i) => i).filter(i => i !== v.who && v.riv[i].max >= n); return can.length && R() < .82 ? pick(can) : null; };
function veilBod(i) { const v = S.veil; v.bid = veilNext(); v.who = i; v.riv[i].last = v.bid; v.calls = 0; v.zin = ''; }
function veilTel() {
  const v = S.veil; v.zin = ''; if (++v.calls < 3) return 'call'; const it = veilItem(); v.fase = 'klaar'; v.it = it; v.waard = worth(it);
  if (v.who === null || v.bid < v.min) return v.uit = 'terug';
  S.stock = S.stock.filter(q => q !== it); S.cash += v.bid; S.today.in += v.bid; S.stat.sold++; S.stat.profit += v.bid - v.kost - it.paid; return v.uit = 'weg';
}
/** Elke zin werkt één keer, en alleen bij wie ervan houdt. Geeft terug hoeveel bieders erop aanslaan. */
function veilPrijs(k) { const v = S.veil; if (v.fase !== 'live' || v.op.includes(k)) return; v.op.push(k); v.zin = k; v.calls = 0; const l = v.riv.filter(q => SMAAK[q.r] === k); for (const q of l) q.max *= 1 + AANTREK; return l.length + 1; }
function veilSnel() { let n = 0; while (S.veil.fase === 'live' && n++ < 500) { const i = veilWil(); i === null ? veilTel() : veilBod(i); } }
/* ---------- beeld ---------- */
/** De zaal is 6 meter breed op 376 punten; het plateau staat op vaste plek. Hoort bij render/veilzaal.py. */
const VX = 230.5, VPLAT = 268, VZUIL = 214, VM = 56.7;
function veilSvg(it) {
  const groot = isBig(it) || cmOf(it) >= 95, s = groot ? Math.min(isBig(it) ? 214 : 122, Math.max(70, cmOf(it) / 100 * VM * 1.08)) : Math.max(42, cmOf(it) / 100 * VM * 1.1), y = groot ? VPLAT : VZUIL;
  return `<svg class="scene" viewBox="0 6 376 312" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${tl('De veilingzaal')}"><defs>${soft}<radialGradient id="spotje"><stop stop-color="#fff3cf" stop-opacity=".55"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient></defs><image href="img/veilzaal${groot ? '' : '-zuil'}.webp" x="0" y="0" width="376" height="322"/>
    <ellipse class="gloed" cx="${VX}" cy="${hf(y - s * .5)}" rx="${hf(s * .85)}" ry="${hf(s * .75)}" fill="url(#spotje)"/>${shade(VX, y - 1, hf(s * .42), hf(s * .06))}<g id="veilding"><svg x="${hf(VX - s / 2)}" y="${hf(y - s * .955)}" width="${hf(s)}" height="${hf(s)}" viewBox="0 0 100 100" overflow="visible">${ITEMS[it.id].art}</svg></g>
    <g transform="translate(-22 104) scale(.52)"><g id="who"><g class="breathe" id="face">${face({ F: FOLK[HALLS.top.face % 50] }, 1)}</g></g></g>${shade(82, 288, 52, 6)}<image href="img/podium-top.webp" x="22" y="198" width="118" height="112" preserveAspectRatio="none"/><image class="gavel" id="gavel" href="img/hamer.webp" x="104" y="166" width="31" height="43"/></svg>`;
}
const veilZin = (it, min) => { const n = veilBieders(it, min); return n >= 5 ? tl`Lage drempel: er komen ${n} bieders.` : n >= 4 ? tl`Goede prijs: er komen ${n} bieders.` : n >= 3 ? tl`Stevig: er komen ${n} bieders.` : tl`Hoog: er komen maar ${n} bieders. Grote kans dat het terugkomt.`; };
function veilScherm() {
  const v = S.veil, it = veilItem(), d = D(it), w = worth(it), laat = it.veild === S.day, k = veilKost(it);
  const kop = `<div class="title"><h2>${d.n}</h2>${chips(it)}</div>`, zaal = b => `<section class="stage veil" id="hstage">${veilSvg(it)}${b}<div id="stamp"></div></section>`;
  if (v.fase === 'voor') return `${zaal('')}<section class="panel hangar" id="veilvoor">${kop}<div class="cards"><div class="ask"><span>${tl`Waard`}</span><b>${eur(w)}</b></div><div class="est"><span>${tl`Betaald`}</span><b>${eur(it.paid)}</b></div></div>
    <div class="limiet minst"><p>${tl('Laagste prijs:')} <b id="veilmin">${eur(v.min)}</b></p><div class="scale"><input type="range" data-veil="1" min="20" max="110" step="1" value="${Math.round(v.min / w * 100)}" aria-label="${tl('Laagste prijs:')}"></div><small id="veilzin">${veilZin(it, v.min)}</small></div>
    <div class="row">${btn('veilstart', tl`Open de zaal voor ${eur(k)}`, { c: 'main', off: laat || S.cash < k })}${btn('veilnacht', tl('Vannacht laten veilen'), { c: 'alt' })}</div>
    <p class="fine">${laat ? tl('Dit stuk is vandaag al geveild. Morgen mag het weer.') : tl('In de zaal ben je er zelf bij en prijs je het aan. Haalt het je laagste prijs niet, dan krijg je het terug. Vannacht gaat het zonder jou, zonder kosten en zonder laagste prijs.')}</p>${btn('veilterug', tl('Toch niet'), { c: 'wide' })}</section>`;
  if (v.fase === 'klaar') { const weg = v.uit === 'weg', win = v.bid - v.kost - it.paid; return `${zaal(`<div class="bubble"><b>${tl`Veilingmeester`}</b><span id="call">${weg ? tl`Verkocht aan ${RIVALS[v.riv[v.who].r].name} voor ${eur(v.bid)}!` : tl('Te laag. Dit gaat terug naar de eigenaar.')}</span></div>`)}<section class="panel hangar">${kop}<div class="cards"><div class="ask"><span>${weg ? tl('Opbrengst') : tl('Hoogste bod')}</span><b>${v.bid ? eur(v.bid) : tl('nog geen')}</b></div><div class="est"><span>${tl`Waard`}</span><b>${eur(v.waard)}</b></div></div>
    ${weg ? `<p class="verdict on ${win >= 0 ? 'good' : 'badt'}">${win >= 0 ? tl`${eur(win)} winst` : tl`${eur(-win)} verlies`}</p>` : ''}<p class="fine">${weg ? tl`Betaald: ${eur(it.paid)}. Kosten van de zaal: ${eur(v.kost)}.` : tl`Je laagste prijs was ${eur(v.min)}. Het ligt weer bij je spullen. Een lagere prijs trekt meer bieders.`}</p>${btn('veildicht', tl('Terug naar je spullen'), { c: 'main wide' })}</section>`; }
  return `${zaal(`<div class="bubble"><b>${tl`Veilingmeester`}</b><span id="call"></span></div>`)}<section class="panel hangar" id="veillive"><div class="title"><h2>${d.n}</h2></div>
    <div class="cards"><div class="ask"><span>${tl`Hoogste bod`}</span><b id="hbid"></b></div><div class="est"><span id="minkop"></span><b>${eur(v.min)}</b></div></div>
    <div class="bidders b${v.riv.length}">${v.riv.map((q, i) => `<div id="v-${i}">${bust(RIVALS[q.r], 1)}<b>${RIVALS[q.r].name.split(' ').pop()}</b><small>${low(AANPRIJS[SMAAK[q.r]].n).replace('!', '')}</small><span></span></div>`).join('')}</div>
    <div id="tijd" aria-hidden="true"></div><div class="prijsaan">${Object.keys(AANPRIJS).map(k => btn('veilzeg', AANPRIJS[k].n, { v: k, c: 'main' })).join('')}</div><p class="fine">${tl('Prijs het aan. Onder elke bieder staat waar die voor valt.')}</p>${btn('veilsnel', tl('Sla over'), { c: 'wide' })}</section>`;
}
function paintVeil() {
  const v = S.veil; if (!v || v.fase !== 'live' || !$('hbid')) return; const n = veilNext();
  $('hbid').textContent = v.bid ? eur(v.bid) : tl('nog geen'); $('minkop').textContent = v.bid >= v.min ? tl('Laagste prijs gehaald') : tl('Jouw laagste prijs'); $('minkop').parentNode.classList.toggle('ok', v.bid >= v.min);
  v.riv.forEach((q, i) => { const e = $('v-' + i); e.className = v.who === i ? 'lead' : q.max < n ? 'out' : ''; e.lastElementChild.textContent = q.last ? eur(q.last) : ''; });
  $('call').textContent = v.zin ? AANPRIJS[v.zin].z : v.calls ? CALLS[v.calls] : v.who === null ? tl`Wie opent met ${eur(v.start)}?` : tl`${eur(v.bid)} van ${RIVALS[v.riv[v.who].r].name}!`;
  for (const k in AANPRIJS) $('b-veilzeg-' + k).disabled = v.op.includes(k);
}
let veilTimer = null;
function runVeil() {
  clearTimeout(veilTimer); if (!S.veil || S.veil.fase !== 'live' || tab !== 'veil') return; paintVeil();
  const wie = veilWil(), ms = wie === null ? VEILTEL : rnd(...VEILDUUR), k = $('tijd'); if (k) k.innerHTML = `<i style="animation-duration:${Math.round(wie === null ? ms : VEILTEL)}ms"></i>`;
  veilTimer = setTimeout(() => {
    if (tab !== 'veil' || !S.veil || S.veil.fase !== 'live') return; if (document.hidden || !$('modal').hidden) return runVeil();
    if (wie !== null) { veilBod(wie); sound('count'); } else if (veilTel() === 'call') sound('tap');
    S.veil.fase === 'klaar' ? veilAf() : (save(), runVeil());
  }, ms);
}
function veilAf() {
  clearTimeout(veilTimer); const v = S.veil, weg = v.uit === 'weg'; render(true); const g = $('gavel'); if (g) g.classList.add('hit'); sound('hamer'); setTimeout(() => sound(weg ? 'deal' : 'drop'), 250); buzz(40);
  stamp(weg ? tl('VERKOCHT') : tl('NIET VERKOCHT'), weg); if (weg && v.bid >= v.waard * .85) confetti(innerWidth / 2, innerHeight * .35, 50);
}
function veilSchuif(e) { const v = S.veil, it = veilItem(); v.min = Math.max(5, nice(worth(it) * e.value / 100)); $('veilmin').textContent = eur(v.min); $('veilzin').textContent = veilZin(it, v.min); }
