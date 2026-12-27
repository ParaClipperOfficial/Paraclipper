// Personeel: vier mensen die je per winkel inhuurt en per week betaalt. S.ploeg[winkel][k] = dag waarop het volgende weekloon betaald wordt.
const STAFF = {
  expert: { n: tl('Expert in dienst'), pay: 280, F: folk('Vera|v|1|2|knot|donker|pak|#5a3a66|#5a3a66|170|.95|bril'), t: tl('Keurt alles aan de toonbank gratis. Vervalsingen vallen meteen door de mand.'), waar: tl('Staat naast jou achter de toonbank.'), say: [tl('Hm, dit is een echte.'), tl('Kijk eens naar dat stempeltje.'), tl('Daar trap ik niet in.')] },
  wacht: { n: tl('Bewaker'), pay: 180, F: folk('Boris|m|1|0|pet|donker|politie|#2f3440|#23262f|194|1.25|baard'), t: tl('Houdt 4 van de 5 inbraken tegen. Elke betrapte inbreker levert je reputatie op.'), waar: tl('Staat in de winkelzaal, ook als je dicht bent.'), say: [tl('Ik houd alles in de gaten.'), tl('Handjes thuis, graag.'), tl('Rustig nachtje gehad, baas.')] },
  klus: { n: tl('Restaurateur'), pay: 160, F: folk('Gijs|m|2|1|muts|grijs|tuinbroek|#5a7a9a|#d9b98a|174|1.15|snor'), t: tl('Knapt 3 spullen extra op per dag, voor de halve prijs.'), waar: tl('Staat achter de werkbank in de opslag. Tik op hem om spullen op te knappen.'), say: [tl('Even schuren en hij is als nieuw.'), tl('Wie heeft mijn schroevendraaier?')] },
  promo: { n: tl('Reclamemaker'), pay: 200, F: folk('Kiki|v|0|0|golf|blond|sport|#e0568a|#3b3350|171|.94|koptel'), t: tl('Deelt flyers uit op straat. 2 extra klanten per dag, en elke dag 1 reputatie erbij.'), waar: tl('Loopt buiten rond met flyers.'), say: [tl('Kom binnen, kijken kost niks!'), tl('Mooie spullen, eerlijke prijzen!'), tl('Flyertje?')] }
};
Object.values(STAFF).forEach((s, i) => s.F.nr = 52 + i);
/** Het personeel van een winkel; zonder k van de winkel waar jij staat. */
const ploeg = (w = S.at) => S.ploeg[w] = S.ploeg[w] || {}, hired = (k, w) => !!ploeg(w)[k], staffName = k => STAFF[k].F.name;
/** Hoeveel klanten er per dag langskomen. */
const custMax = () => 5 + S.up.bord + PANDEN[S.pand].cust + stad('cust') + staffCust('promo') + kracht('tijger') + plus('klant');
const staffCust = k => k === 'promo' && hired(k) ? 2 : 0;
/** De eerste week betaal je vooraf. */
function hire(k) {
  const s = STAFF[k]; if (hired(k) || S.cash < s.pay) return;
  S.cash -= s.pay; S.today.out += s.pay; ploeg()[k] = S.day + 7; S.left += staffCust(k); return true;
}
function fire(k, w) { delete ploeg(w)[k]; }
/** 's Nachts: wie een week gewerkt heeft krijgt loon. Zonder geld vertrekt iemand. */
function payroll(add) {
  for (const w of S.stores) for (const k in STAFF) if (hired(k, w) && ploeg(w)[k] <= S.day) {
    const s = STAFF[k], waar = S.stores.length > 1 ? ` (${storeName(w)})` : '';
    if (S.cash >= s.pay) { add(tl`Weekloon ${staffName(k)}, ${low(s.n)}` + waar, -s.pay, 'loon'); ploeg(w)[k] = S.day + 7; }
    else { fire(k, w); rep(-2); add(tl`${staffName(k)} is vertrokken: er was geen geld voor het weekloon` + waar, 0, 'loon'); }
  }
  for (const k in S.boss) if (S.boss[k].due <= S.day) {
    const M = BOSSES[S.boss[k].who];
    if (S.cash >= M.pay) { add(tl`Weekloon ${M.F.name}, ${low(M.n)}`, -M.pay, 'loon'); S.boss[k].due = S.day + 7; }
    else { delete S.boss[k]; rep(-2); add(tl`${M.F.name} is vertrokken: er was geen geld voor het weekloon`, 0, 'loon'); }
  }
  for (const w of S.stores) if (hired('promo', w)) rep(1);
  // waar een beheerder staat, let de bewaker op winkeldieven
  for (const w of S.stores) if (w !== S.at && S.boss[w] && hired('wacht', w) && R() < .1) { rep(2); add(tl`${staffName('wacht')} betrapte een winkeldief in ${STORES[w].city}`); }
}
/** Aangifte van een vervalsing: aan de toonbank of uit je eigen voorraad. */
function reportFake(it) {
  if (!it) { S.c.note = tl('De politie neemt de vervalsing in beslag en bedankt je. Je reputatie gaat 4 omhoog.'); rep(4); end('gone', tl('De politie? Eh... ik moet ineens weg!')); return; }
  S.stock = S.stock.filter(i => i !== it); S.stat.profit -= it.paid; rep(3);
}

/* ---------- beheerders ---------- */
/* Een beheerder runt een winkel waar jij niet bent, met dezelfde klanten en regels als jij.
   S.boss[winkel] = { who, due }; S.branch[winkel] = { stock, seen, log }. Waar jij zelf staat, is nooit een beheerder: daar geldt S.stock.
   cust: klanten per dag, mis: hoe ver hij er met schatten naast zit, oog: kans dat hij nep herkent, buy: wat hij hooguit betaalt, sell: wat hij minstens wil hebben. */
const BOSSES = {
  joep: { n: tl('Beginner'), pay: 90, nr: 228, cust: 3, mis: .3, oog: .35, buy: .75, sell: .85, F: folk('Joep|m|0|0|kort|blond|hoodie|#3f7d6a|#3a4560|183|.95|'), t: tl('Goedkoop en leergierig, maar schat er nog vaak naast en trapt weleens in nep.') },
  sjors: { n: tl('Voorzichtige beheerder'), pay: 140, nr: 51, cust: 4, mis: .15, oog: .65, buy: .7, sell: .95, F: folk('Sjors|m|0|1|zij|kastanje|tuinbroek|#5a7a5a|#efe6d2|181|1|'), t: tl('Koopt alleen als het echt een koopje is. Weinig risico, rustige winst.') },
  mila: { n: tl('Vlotte verkoper'), pay: 220, nr: 229, cust: 6, mis: .2, oog: .55, buy: .78, sell: .88, F: folk('Mila|v|0|3|golf|zwart|overhemd|#d9694a|#33405f|170|.95|'), t: tl('Kent iedereen en trekt veel klanten. Verkoopt snel, voor een vriendelijke prijs.') },
  nadir: { n: tl('Kenner'), pay: 260, nr: 230, cust: 5, mis: .06, oog: .97, buy: .8, sell: 1, F: folk('Nadir|m|2|3|kort|grijs|vest|#7a4a2e|#3a3a46|178|1.1|bril+snor'), t: tl('Weet precies wat iets waard is en haalt bijna elke vervalsing eruit.') },
  lorenzo: { n: tl('Gladde onderhandelaar'), pay: 320, nr: 232, cust: 5, mis: .12, oog: .7, buy: .72, sell: 1.08, F: folk('Lorenzo|m|1|1|zij|zwart|pak|#33303f|#33303f|186|1.02|baard'), t: tl('Koopt laag en verkoopt duur. Klanten lopen soms weg, maar de winst per stuk is hoog.') },
  helga: { n: tl('Topbeheerder'), pay: 450, nr: 231, cust: 7, mis: .08, oog: .9, buy: .8, sell: 1, F: folk('Helga|v|2|0|bob|grijs|pak|#2f5a6e|#2f5a6e|173|1|bril'), t: tl('Dertig jaar ervaring. Veel klanten, scherpe prijzen en een goed oog voor nep.') },
  priya: { n: tl('Juwelenkenner'), pay: 480, nr: 341, cust: 6, mis: .08, oog: .92, buy: .78, sell: 1.02, F: folk('Priya|v|0|3|vlechten|zwart|overhemd|#a32a6a|#2f3446|166|.93|oorbel'), t: tl('Ziet aan de glans of iets echt is. Verkoopt nooit te goedkoop.') },
  henk: { n: tl('Oude rot'), pay: 380, nr: 342, cust: 5, mis: .1, oog: .85, buy: .74, sell: .98, F: folk('Henk|m|2|1|kaal|wit|tuinbroek|#4a5f7a|#d9c39a|177|1.14|bril+baard'), t: tl('Heeft alles al een keer gezien. Koopt rustig en scherp in.') },
  zola: { n: tl('Publiekstrekker'), pay: 540, nr: 343, cust: 8, mis: .14, oog: .75, buy: .8, sell: .94, F: folk('Zola|v|0|5|afro|zwart|jurk|#e0a02c|#b57a1c|174|1|oorbel'), t: tl('Waar Zola werkt, staat een rij. Veel klanten, vlotte verkoop.') },
  emil: { n: tl('Rekenwonder'), pay: 600, nr: 344, cust: 6, mis: .04, oog: .88, buy: .76, sell: 1.06, F: folk('Emil|m|0|0|zij|rood|vest|#2f5a4a|#3a3a46|180|.92|bril'), t: tl('Kent elke prijs uit het hoofd en geeft nooit een euro te veel weg.') },
  sofia: { n: tl('Kunstkenner'), pay: 660, nr: 345, cust: 6, mis: .05, oog: .98, buy: .8, sell: 1.05, F: folk('Sofia|v|1|1|knot|kastanje|pak|#7a2434|#7a2434|172|.96|sjaal'), t: tl('Werkte jaren in een museum. Een vervalsing komt er bij haar niet in.') },
  chen: { n: tl('Snelle handelaar'), pay: 720, nr: 346, cust: 9, mis: .1, oog: .84, buy: .8, sell: .98, F: folk('Chen|m|1|1|stekel|zwart|hoodie|#c0392e|#23262f|175|.98|koptel'), t: tl('Doet drie deals tegelijk en onthoudt ze allemaal.') },
  olga: { n: tl('IJskoude onderhandelaar'), pay: 800, nr: 347, cust: 7, mis: .06, oog: .93, buy: .7, sell: 1.12, F: folk('Olga|v|1|0|lang|lichtblond|jas|#3a5f7a|#23262f|178|1.02|zonnebril'), t: tl('Knippert nooit met haar ogen. Klanten geven vanzelf toe.') },
  baptiste: { n: tl('Meester van het vak'), pay: 950, nr: 348, cust: 9, mis: .03, oog: .99, buy: .8, sell: 1.08, F: folk('Baptiste|m|2|4|kort|wit|pak|#23262f|#23262f|185|1.06|snor'), t: tl('De beste die er is. Leerde het vak van zijn grootvader, en die van de zijne.') }
};
for (const k in BOSSES) BOSSES[k].F.nr = BOSSES[k].nr;
const bossOf = k => S.boss[k] && BOSSES[S.boss[k].who], postOf = who => Object.keys(S.boss).find(k => S.boss[k].who === who);
const branch = k => S.branch[k] = S.branch[k] || { stock: [] };
/** Jouw winkels waar nu niemand staat. */
const unmanned = () => S.stores.filter(k => k !== S.at && !S.boss[k]);
const storeName = k => k === 'thuis' ? myShop() : STORES[k].n;
const branchRoom = (k, it) => alsIn(k, () => plekIn(k, it)), plekIn = (k, it) => isBig(it) ? branch(k).stock.filter(isBig).length < lotCap() : D(it).card || branch(k).stock.filter(i => !i.shown && !D(i).card && !isBig(i)).length < storeCap();
/** Zet een beheerder in een winkel. De eerste week betaal je vooraf. */
function hireBoss(who, k) {
  const M = BOSSES[who]; if (postOf(who) || k === S.at || S.boss[k] || !S.stores.includes(k) || S.cash < M.pay) return;
  S.cash -= M.pay; S.today.out += M.pay; S.boss[k] = { who, due: S.day + 7 }; return true;
}
/** Zet een beheerder in een andere winkel; het loon loopt gewoon door. Staat daar al iemand, dan ruilen die twee van plek. */
function moveBoss(who, k) { const van = postOf(who); if (!van || k === S.at || k === van || !S.stores.includes(k)) return; const daar = S.boss[k]; S.boss[k] = S.boss[van]; if (daar) S.boss[van] = daar; else delete S.boss[van]; return true; }
/** Van goed naar minder goed: wie het meeste kost, is de beste. Winkels van duur naar goedkoop. */
const bossRang = () => Object.keys(S.boss).map(k => S.boss[k]).sort((a, b) => BOSSES[b.who].pay - BOSSES[a.who].pay), winkelRang = () => S.stores.filter(k => k !== S.at).sort((a, b) => (STORES[b].cost || 0) - (STORES[a].cost || 0));
/** De beste beheerder in de duurste winkel, de tweede in de winkel daaronder, en zo door. */
function bossVerdeel() { const b = bossRang(), w = winkelRang(), nieuw = {}; b.forEach((x, i) => nieuw[w[i]] = x); const anders = w.some(k => (S.boss[k] || {}).who !== (nieuw[k] || {}).who); S.boss = nieuw; return anders; }
/** Jij gaat ergens anders staan. De voorraad blijft waar hij is; wie daar de baas was, past op de winkel die jij verlaat. */
function goTo(k) {
  if (k === S.at) return; const van = S.at;
  branch(van).stock = S.stock; S.stock = branch(k).stock; branch(k).stock = []; S.at = k;
  if (S.boss[k]) { S.boss[van] = S.boss[k]; delete S.boss[k]; }
}
function send(it, k) { if (k === S.at || !S.stores.includes(k) || !branchRoom(k, it)) return; S.stock = S.stock.filter(i => i !== it); it.shown = false; it.by = 1; branch(k).stock.push(it); return true; }
function fetchItem(k, uid) { const it = branch(k).stock.find(i => i.uid === uid); if (!it || (isBig(it) ? !canShow(it) : !D(it).card && bulky() >= storeCap())) return; branch(k).stock = branch(k).stock.filter(i => i !== it); it.shown = false; delete it.by; S.stock.push(it); return it; }
/** Laagste prijs die een beheerder accepteert: altijd winst, en dicht bij de echte waarde. */
const bossMin = (M, it) => Math.max(Math.ceil(it.paid * 1.1), Math.ceil(worth(it) * M.sell), it.paid + 1);
/** Eén klant bij de beheerder. pot is wat hij vandaag nog mag uitgeven. */
function bossDeal(M, pot) {
  const c = S.c, it = cItem(); if (c.done) return;
  if (c.t === 'buy') {
    if (it.fake) return refuse();
    const min = bossMin(M, it);
    for (let i = 0; i < 6 && !c.done && c.pat > 1 && !(c.full && c.bid >= min); i++) price(Math.max(min, nice(c.bid * 1.25)));
    if (!c.done) c.bid >= min ? price(c.bid) : refuse();
    return;
  }
  if (c.box || it.fake && R() < M.oog) return refuse();
  const est = looks(it) * (1 + rnd(-M.mis, M.mis));
  if (c.t === 'swap') { const g = S.stock.find(i => i.uid === c.give); return g.by && est > worth(g) * 1.05 ? swap() : refuse(); }
  if (!canTake()) return refuse();
  if (c.t === 'sell' && c.pat > 3) { askOrigin(); if (c.done || c.shady) return c.done || refuse(); }
  const lim = Math.min(est * M.buy * (c.t === 'pawn' ? .8 : 1), pot, S.cash);
  for (let i = 0; i < 8 && !c.done && c.pat > 1; i++) {
    if (c.last && c.ask <= lim && c.ask <= c.last * 1.12) break;
    const n = Math.min(nice(c.last ? (c.last + c.ask) / 2 : c.ask * .62), Math.floor(lim / 5) * 5);
    if (n < c.ask * .52 || n <= (c.last || 0)) break; offer(n);
  }
  if (!c.done) c.ask <= lim ? offer(c.ask) : refuse();
}
/** Hoeveel een beheerder per nacht mag uitgeven. Zelf ingesteld per winkel (S.limiet), anders undefined: dan een deel van de kas plus wat hij die nacht verkoopt. */
const BOSSDEEL = .1, limiet = k => (S.limiet || {})[k];
function zetLimiet(k, n) { (S.limiet = S.limiet || {})[k] = Math.max(0, Math.round(n)); }
/** Wat er in kas moet blijven bij een eigen limiet: de volgende huur en alle lonen en schulden die deze nacht betaald moeten worden. */
const reserve = () => { const d = S.day + 1; return rent() + S.stores.reduce((a, w) => a + Object.keys(STAFF).reduce((b, s) => b + (ploeg(w)[s] <= d ? STAFF[s].pay : 0), 0), 0) + Object.values(S.boss).reduce((a, b) => a + (b.due <= d ? BOSSES[b.who].pay : 0), 0) + Object.values(S.loans).reduce((a, l) => a + (l.due <= d ? l.left : 0), 0); };
/** De schuifknop loopt van niets tot de hele kas. Onderaan gaat hij in kleine stappen, bovenaan in grote. */
const limietTop = k => Math.max(1000, S.cash, limiet(k) || 0), limietRond = n => { const s = n < 1e3 ? 10 : n < 1e4 ? 100 : n < 1e5 ? 500 : 1e3; return Math.floor(n / s + .5) * s; };
const limietVan = (stand, top) => stand >= 100 ? Math.floor(top) : Math.min(top, limietRond(top * (stand / 100) ** 2)), limietStand = (n, top) => Math.sqrt(Math.max(0, n) / top) * 100;
/** Een hele werkdag van een beheerder, 's avonds afgerekend. Kennis, reputatie en gezichten van jouw winkel blijven buiten schot. */
function bossDay(k, add, M = bossOf(k)) {
  const B = branch(k), cash = S.cash, { at, stock, c, left, first, seen, door, rep: r, know, today } = S, log = { b: 0, s: 0, win: 0 };
  const vast = M === bossOf(k) ? limiet(k) : null; let pot = Math.max(0, vast == null ? cash * BOSSDEEL : Math.min(vast, cash - reserve())); if (hired('expert', k)) M = { ...M, oog: Math.max(.98, M.oog) };
  // alleen wat de beheerder zelf kocht of kreeg gaat in de etalage; wat jij in de opslag legde blijft daar
  const shelve = () => { for (const it of [...S.stock]) if (it.by && !it.shown) { if (it.fake) reportFake(it); else show(it, true); } };
  Object.assign(S, { at: k, stock: B.stock, left: 99, first: false, seen: B.seen || [], know: { ...know }, today: { in: 0, out: 0 } });
  for (let i = 0; i < M.cust + (M.F.nr ? stad('cust') + staffCust('promo') : 0); i++) {
    shelve(); newCustomer(); const q = S.cash, d = S.c; bossDeal(M, pot); pot += vast == null ? S.cash - q : Math.min(0, S.cash - q);
    if (d.done !== 'deal') continue;
    if (d.t === 'buy') { log.s++; log.win += d.win; } else { log.b++; d.it.by = 1; }
  }
  // een restaurateur knapt op wat de beheerder zelf kocht
  if (M.F.nr && hired('klus')) for (const it of S.stock.filter(i => i.by && teKlussen(i)).slice(0, 3)) { const p = repairCost(it); if (S.cash > p * 4 && (vast == null || p <= pot)) { S.cash -= p; pot -= p; it.paid += p; it.cond++; } }
  shelve(); B.stock = S.stock; B.seen = S.seen; B.log = log; const win = S.cash - cash;
  Object.assign(S, { at, stock, c, left, first, seen, door, rep: r, know, today, cash });
  add(tl`${STORES[k].city}, ${M.F.name}: ${log.b} gekocht, ${log.s} verkocht`, win, 'winkel', { w: k, b: log.b, s: log.s, wie: M.F.name });
}
/** Ben jij op reis, dan houdt je personeel de winkel open waar jij stond: twee klanten per persoon per dag. Zonder personeel is hij dicht. */
function eigenDag(add) {
  const wie = Object.keys(STAFF).filter(hired), k = S.at; if (!wie.length) return add(tl`${STORES[k].city} was dicht: jij was op reis en er is geen personeel`, 0, 'winkel', { w: k, dicht: 1 });
  const B = branch(k), oud = B.stock; B.stock = S.stock; bossDay(k, add, { cust: Math.min(wie.length * 2, S.left), mis: .15, oog: hired('expert') ? .98 : .55, buy: .75, sell: .95, F: { name: wie.map(staffName).join(', ') } }); S.stock = B.stock; B.stock = oud;
}
