// Personeel: vijf mensen die je per week betaalt. S.staff[k] = dag waarop het volgende weekloon betaald wordt.
const STAFF = {
  hulp: { n: tl('Winkelhulp'), pay: 140, F: folk('Sjors|m|0|1|zij|kastanje|tuinbroek|#5a7a5a|#efe6d2|181|1|'), t: tl('Helpt klanten voor je en onderhandelt zelf. Verkoopt nooit met verlies: twijfelt hij, dan vraagt hij jou om advies. Je kunt ook 1 klant extra aan per dag.'), say: [tl('Zal ik deze klant doen?'), tl('Ik vraag het even aan de baas.'), tl('Alles onder controle hier!')] },
  expert: { n: tl('Expert in dienst'), pay: 280, F: folk('Vera|v|1|2|knot|donker|pak|#5a3a66|#5a3a66|170|.95|bril'), t: tl('Keurt alles aan de toonbank gratis. Vervalsingen vallen meteen door de mand, ook als je winkelhulp aan het werk is.'), say: [tl('Hm, dit is een echte.'), tl('Kijk eens naar dat stempeltje.'), tl('Daar trap ik niet in.')] },
  wacht: { n: tl('Bewaker'), pay: 180, F: folk('Boris|m|1|0|pet|donker|politie|#2f3440|#23262f|194|1.25|baard'), t: tl('Houdt 4 van de 5 inbraken tegen. Elke betrapte inbreker levert je reputatie op.'), say: [tl('Ik houd alles in de gaten.'), tl('Handjes thuis, graag.'), tl('Rustig nachtje gehad, baas.')] },
  klus: { n: tl('Restaurateur'), pay: 160, F: folk('Gijs|m|2|1|muts|grijs|tuinbroek|#5a7a9a|#d9b98a|174|1.15|snor'), t: tl('Knapt 3 spullen extra op per dag, voor de halve prijs.'), say: [tl('Even schuren en hij is als nieuw.'), tl('Wie heeft mijn schroevendraaier?')] },
  promo: { n: tl('Reclamemaker'), pay: 200, F: folk('Kiki|v|0|0|golf|blond|sport|#e0568a|#3b3350|171|.94|koptel'), t: tl('Deelt flyers uit op straat. 2 extra klanten per dag, en elke dag 1 reputatie erbij.'), say: [tl('Kom binnen, kijken kost niks!'), tl('Mooie spullen, eerlijke prijzen!'), tl('Flyertje?')] }
};
Object.values(STAFF).forEach((s, i) => s.F.nr = 51 + i);
const hired = k => !!(S.staff && S.staff[k]), staffName = k => STAFF[k].F.name;
/** Hoeveel klanten er per dag langskomen. */
const custMax = () => 5 + S.up.bord + PANDEN[S.pand].cust + staffCust('hulp') + staffCust('promo');
const staffCust = k => hired(k) ? k === 'promo' ? 2 : 1 : 0;
/** De eerste week betaal je vooraf. */
function hire(k) {
  const s = STAFF[k]; if (hired(k) || S.cash < s.pay) return;
  S.cash -= s.pay; S.today.out += s.pay; S.staff[k] = S.day + 7; S.left += staffCust(k); if (k === 'hulp') S.auto = true; return true;
}
function fire(k) { delete S.staff[k]; }
/** 's Nachts: wie een week gewerkt heeft krijgt loon. Zonder geld vertrekt iemand. */
function payroll(add) {
  for (const k in STAFF) if (hired(k) && S.staff[k] <= S.day) {
    const s = STAFF[k];
    if (S.cash >= s.pay) { add(tl`Weekloon ${staffName(k)}, ${low(s.n)}`, -s.pay); S.staff[k] = S.day + 7; }
    else { fire(k); rep(-2); add(tl`${staffName(k)} is vertrokken: er was geen geld voor het weekloon`); }
  }
  if (hired('promo')) rep(1);
}
/** Aangifte van een vervalsing: aan de toonbank of uit je eigen voorraad. */
function reportFake(it) {
  if (!it) { S.c.note = tl('De politie neemt de vervalsing in beslag en bedankt je. Je reputatie gaat 4 omhoog.'); rep(4); end('gone', tl('De politie? Eh... ik moet ineens weg!')); return; }
  S.stock = S.stock.filter(i => i !== it); S.stat.profit -= it.paid; rep(3);
}

/* ---------- de winkelhulp ---------- */
/** Laagste prijs die hij uit zichzelf accepteert: altijd winst, en dicht bij de echte waarde. */
const hulpMin = it => Math.max(Math.ceil(it.paid * 1.1), Math.ceil(worth(it) * .9), it.paid + 1);
/** Handelt een klant af. Weet hij het niet zeker, dan zet hij een vraag klaar in c.adv en gebeurt er niets. */
function hulpWerkt() {
  const c = S.c; if (!c || c.done || c.t === 'cop' || !hired('hulp')) return;
  const it = cItem(), ask = (k, t) => { c.adv = { k, t }; }, weg = t => { refuse(); c.note = t; }; c.adv = null; c.by = 1; c.self = 0;
  if (c.t === 'buy') {
    if (it.fake && !c.honest) return ask('nep', tl`Dit is een vervalsing. Als ik dat eerlijk zeg, betaalt ${c.p.name} nog maar zo'n ${eur(nice(c.max * .11))}. Zullen we dat doen?`);
    const min = hulpMin(it);
    for (let i = 0; i < 6 && !c.done && c.pat > 1 && !(c.full && c.bid >= min); i++) { const n = Math.max(min, nice(c.bid * 1.25)); if (n > c.bid * 1.6 && c.pat < 3) break; price(n); }
    if (c.done) return;
    if (c.bid >= min) return price(c.bid);
    const w = c.bid - it.paid;
    return ask('prijs', tl`${c.p.name} gaat niet hoger dan ${eur(c.bid)}. Wij betaalden ${eur(it.paid)} en het is ${eur(worth(it))} waard. Dat is ${w > 0 ? tl`maar ${eur(w)} winst` : w < 0 ? tl`${eur(-w)} verlies` : tl('geen winst')}. Toch verkopen?`);
  }
  if (c.box && !c.ok) return ask('prijs', tl`Een gesloten kist voor ${eur(c.ask)}. Ik heb geen idee wat erin zit. Gokken we het erop?`);
  if (!it.exp && hired('expert')) c.note = expert(it); else if (!it.insp) inspect();
  if (c.done) return;
  if (it.knownFake) return reportFake();
  const q = guess(it), d = D(it), twijfel = !it.exp && d.fake >= .2 && !c.ok;
  if (c.t === 'swap') {
    const g = S.stock.find(i => i.uid === c.give), v = worth(g);
    if (q[1] <= v) return weg(tl`${staffName('hulp')} vond de ruil niet eerlijk: die van ons is meer waard.`);
    if (q[0] > v && !twijfel) return swap();
    return ask('ruil', tl`Onze ${D2(D(g).n)} is ${eur(v)} waard. Die van ${c.p.name} schat ik op ${eur(q[0])} tot ${eur(q[1])}${twijfel ? tl(', maar hij kan nep zijn') : ''}. Ruilen?`);
  }
  if (!canTake()) return ask('vol', tl('De opslagkamer is vol, dus ik kan dit niet kopen. Wil jij eerst ruimte maken?'));
  if (c.t === 'sell' && !c.asked && c.pat > 3) askOrigin();
  if (c.done) return;
  if (c.shady && !c.ok) return ask('door', tl`Ik vertrouw dit verhaal niet, misschien is het gestolen. Zal ik toch proberen te kopen? Ik schat het op ${eur(q[0])} tot ${eur(q[1])}.`);
  if (twijfel) return ask('door', tl`Dit soort spullen wordt vaak vervalst en ik weet het niet zeker. Echt is het ${eur(q[0])} tot ${eur(q[1])} waard. Zal ik onderhandelen?`);
  const lim = Math.min(q[0] * (c.t === 'pawn' ? .75 : .92), S.cash * .5);
  for (let i = 0; i < 8 && !c.done && c.pat > 1; i++) {
    if (c.last && c.ask <= lim && c.ask <= c.last * 1.12) break;
    const n = Math.min(nice(c.last ? (c.last + c.ask) / 2 : c.ask * .62), Math.floor(lim / 5) * 5);
    if (n < c.ask * .52 || n <= (c.last || 0)) break; offer(n);
  }
  if (c.done) return;
  if (c.ask <= lim) return offer(c.ask);
  if (c.ask > S.cash) return weg(tl('Daar hadden we niet genoeg geld voor in kas.'));
  // duidelijk te duur: daar hoeft hij de baas niet voor te storen
  if (c.ask >= (q[0] + q[1]) / 2 * (c.t === 'pawn' ? .7 : .85)) return weg(tl`${staffName('hulp')} vond ${eur(c.ask)} te duur en heeft netjes bedankt.`);
  ask('prijs', tl`${c.p.name} wil er ${eur(c.ask)} voor. Ik schat de waarde op ${eur(q[0])} tot ${eur(q[1])}${c.ask > S.cash * .5 ? tl(', en het is een flink deel van onze kas') : ''}. Doen?`);
}
/** Jouw antwoord op de vraag van de winkelhulp. */
function advies(v) {
  const c = S.c, a = c.adv; if (!a || c.done) return; c.adv = null;
  if (v === 'zelf') { c.self = 1; c.by = 0; return; }
  if (v === 'nee') return refuse();
  if (a.k === 'nep') { confess(); return price(c.bid); }
  if (a.k === 'ruil') return swap();
  if (a.k === 'door') { c.ok = 1; return hulpWerkt(); }
  if (c.t === 'buy') return price(c.bid);
  if (c.ask > S.cash) { refuse(); c.note = tl('Daar is niet genoeg geld voor in kas.'); return; }
  offer(c.ask);
}
