// Spelregels. Alles staat in S (gewone JSON), zodat opslaan en laden vanzelf werkt.
const DEBT = 7500, DEADLINE = 30, SAVE_VERSION = 1;
const CONDS = [{ n: tl('versleten'), m: .5 }, { n: tl('gebruikt'), m: .75 }, { n: tl('goed'), m: 1 }, { n: tl('topstaat'), m: 1.25 }];
/** Een reeks teksten, één per niveau: stap(0) tot en met stap(n). */
const trap = (n, stap) => Array.from({ length: n + 1 }, (_, i) => stap(i));
/* Wat elk niveau doet. De eerste waarde is het begin, zonder verbetering. */
const REPAIR = [0, 10, 20, 30, 40, 50, 60], INTEREST = [25, 35, 40, 45, 50, 55], MUSEUM = [2, 3, 4, 5, 6], BREAKIN = [.07, .05, .03, .02, .01, .003], RICH = [0, 0, 0, 8, 10, 12, 15];
const LOEP = [tl('Een krasserig vergrootglas'), tl('Schattingen nauwkeuriger, meer vervalsingen gezien'), tl('Juweliersloep: nog scherper'), tl('Lamp met vergrootglas: ook kleine krasjes vallen op'), tl('Uv-lamp: oude verf en nieuwe lijm lichten op'), tl('Microscoop: bijna niets ontgaat je'), tl('Röntgenapparaat: je kijkt dwars door de verf'), tl('Eigen laboratorium: je schat bijna altijd raak')];
const UPS = {
  vitrine: { n: tl('Grotere etalage'), d: trap(10, i => i ? tl`${i * 2} extra plekken` : tl('Een paar planken')), cost: [400, 700, 1300, 2200, 3800, 6500, 11000, 18000, 28000, 42000] },
  toonbank: { n: tl('Glazen toonbank'), d: trap(8, i => i ? tl`${i * 2} extra plekken` : tl('Een paar planken')), cost: [300, 600, 1100, 1900, 3400, 6000, 11000, 19000] },
  vloer: { n: tl('Showvloer'), d: trap(4, i => i ? tl`${i * 2} extra plekken` : tl('Plek voor vier grote dingen')), cost: [900, 2600, 7500, 20000] },
  opslag: { n: tl('Grotere opslagkamer'), d: trap(10, i => i ? tl`${i * 6} extra plekken` : tl('Een klein hok')), cost: [300, 600, 1100, 2000, 3600, 6000, 10000, 16000, 24000, 34000] },
  loep: { n: tl('Betere loep'), d: LOEP, cost: [300, 600, 1200, 2200, 4500, 11000, 25000] },
  bank: { n: tl('Werkplaats'), d: trap(6, i => i ? tl`${i + 1} reparaties per dag, ${REPAIR[i]}% goedkoper` : tl('1 reparatie per dag')), cost: [300, 700, 1400, 3000, 8000, 20000] },
  kluis: { n: tl('Kluisruimte'), d: trap(5, i => tl`${INTEREST[i]}% rente op leningen`), cost: [650, 1200, 2400, 8000, 20000] },
  thee: { n: tl('Theehoek'), d: trap(4, i => i > 1 ? tl`Klanten hebben ${i} extra geduld` : i ? tl('Klanten hebben 1 extra geduld') : tl('Klanten staan te wachten')), cost: [600, 1700, 6000, 16000] },
  parkeer: { n: tl('Parkeerplaats'), d: trap(6, i => i > 1 ? tl`${i} extra plekken` : i ? tl('1 extra plek') : tl('Een stukje stoep naast je winkel')), cost: [500, 1000, 1800, 3600, 9000, 20000] },
  zaal: { n: tl('Museumzaal'), d: trap(4, i => tl`Museumstuk: kopers betalen ${MUSEUM[i]}% meer`), cost: [1300, 2600, 8000, 22000] },
  slot: { n: tl('Slot en alarm'), d: [tl('Een roestig hangslot'), tl('Een stevig slot: minder kans op inbraak'), tl('Rolluik: nog minder kans op inbraak'), tl('Alarm met sirene'), tl('Camera\'s: inbrekers lopen liever door'), tl('Een kluisdeur: vrijwel niemand komt binnen')], cost: [300, 700, 1400, 3500, 10000] },
  bord: { n: tl('Uithangbord'), d: trap(6, i => i > 2 ? tl`${i} extra klanten per dag, kopers betalen ${RICH[i]}% meer` : i > 1 ? tl`${i} extra klanten per dag` : i ? tl('1 extra klant per dag') : tl('Een verbleekt bordje')), cost: [600, 1500, 3300, 7500, 16000, 30000] }
};
const ROOMS = ['vitrine', 'vloer', 'toonbank', 'opslag', 'bank', 'kluis', 'thee', 'zaal', 'parkeer'];
/** Tot 7.5 waren er minder, grotere stappen. Zo krijgt niemand iets terug dat minder kan dan wat hij kocht. */
const VROEGER = { vitrine: [0, 1, 3, 4], opslag: [0, 1, 2, 3], loep: [0, 2, 3, 5], bank: [0, 2, 4], kluis: [0, 1, 3], thee: [0, 1, 2], parkeer: [0, 1, 2, 4], zaal: [0, 1, 3], slot: [0, 2, 4], bord: [0, 1, 2, 3] };
/** Hoe je eerste winkel er op elk niveau uitziet en wat hij dan geeft: ruimte, klanten en ruimtes die je verder kunt uitbouwen. S.pand is het niveau. */
const PANDEN = [
  { n: tl('Winkeltje in de steeg'), cost: 0, show: 0, store: 0, cust: 0, rent: 0, cats: ['spul', 'gereed', 'speel'], t: tl('Klein, tochtig, maar van jou.') },
  { n: tl('Zaak in de winkelstraat'), cost: 2500, show: 2, store: 3, cust: 1, rent: 20, cats: ['elektro', 'muziek', 'auto', 'sport'], t: tl('Meer etalage, meer loop.') },
  { n: tl('Grachtenpand'), cost: 8000, show: 4, store: 8, cust: 2, rent: 50, cats: ['antiek', 'schilderij', 'boek'], t: tl('Statig pand met rijkere klanten.') },
  { n: tl('Het oude veilinghuis'), cost: 25000, show: 8, store: 16, cust: 3, rent: 110, cats: ['kunst', 'sieraad', 'horloge', 'mode'], t: tl('Het beroemdste adres van de stad.') },
  { n: tl('Warenhuis aan het plein'), cost: 70000, show: 10, store: 24, cust: 4, rent: 200, cats: ['elektro', 'horloge', 'auto', 'mode'], t: tl('Vijf etalages breed en altijd druk.') },
  { n: tl('Het stadspaleis'), cost: 160000, show: 12, store: 34, cust: 5, rent: 350, cats: ['artefact', 'schilderij', 'sieraad', 'fossiel'], t: tl('Marmer, goud en klanten met een chauffeur.') },
  { n: tl('De oude molen'), cost: 240000, show: 13, store: 40, cust: 5, rent: 450, cats: ['antiek', 'gereed', 'drank'], t: tl('Vier wieken, dikke balken en overal meel.') },
  { n: tl('Station van weleer'), cost: 340000, show: 14, store: 46, cust: 5, rent: 560, cats: ['bagage', 'spul', 'gereed', 'boek'], t: tl('De treinen zijn weg, de reizigers niet.') },
  { n: tl('De vuurtoren'), cost: 460000, show: 15, store: 52, cust: 6, rent: 680, cats: ['vlieg', 'bagage', 'munt', 'fossiel'], t: tl('Het laatste licht van de kust.') },
  { n: tl('Theater De Gouden Lijst'), cost: 600000, show: 16, store: 58, cust: 6, rent: 820, cats: ['muziek', 'kunst', 'film'], t: tl('Rood pluche en elke avond applaus.') },
  { n: tl('De verborgen bibliotheek'), cost: 780000, show: 17, store: 65, cust: 6, rent: 980, cats: ['kaart', 'antiek', 'boek'], t: tl('Tienduizend boeken en één geheime kluis.') },
  { n: tl('De oude bank'), cost: 1000000, show: 18, store: 72, cust: 7, rent: 1200, cats: ['munt', 'sieraad', 'drank'], t: tl('Marmeren zuilen en een deur van drie ton.') },
  { n: tl('Het ridderkasteel'), cost: 1300000, show: 19, store: 80, cust: 7, rent: 1450, cats: ['wapen', 'schilderij', 'drank'], t: tl('Een slotgracht, twee torens en één spook.') },
  { n: tl('De sterrenwacht'), cost: 1700000, show: 20, store: 90, cust: 7, rent: 1750, cats: ['elektro', 'vlieg', 'artefact', 'ruimte'], t: tl('Onder de koepel ligt de halve hemel.') },
  { n: tl('De gouden wolkenkrabber'), cost: 2200000, show: 22, store: 100, cust: 8, rent: 2200, cats: ['legende', 'horloge', 'auto', 'film'], t: tl('Hoger kan niet. Duurder ook niet.') }
];
/** Winkels in andere steden. Je staat er zelf, of je zet er een beheerder neer (zie staff.js). */
const STORES = {
  thuis: { n: tl('Thuis'), city: tl('Thuis'), cost: 0, cats: [], t: tl('Je eerste winkel. Van alles wat.') },
  haven: { n: tl('Havenloods'), city: tl('Rotterdam'), cost: 6000, cats: ['spul', 'gereed', 'bagage', 'drank'], hot: ['scheepsbel', 'lantaarn', 'harpoen', 'scheepsklok', 'kleipijp', 'k_walvis', 'piaster', 'melkbus'], t: tl('Verse lading uit containers.') },
  parijs: { n: tl('Petit Trésor'), city: tl('Parijs'), cost: 14000, cats: ['kunst', 'schilderij', 'antiek', 'mode'], hot: ['a_cabrio', 'lelies', 'zelfkat', 'banaan', 'glasinlood', 'secretaire', 'affiche', 'accordeon', 'deco'], t: tl('Schilders, dromers en dure smaak.') },
  tokio: { n: tl('Lucky Neko'), city: tl('Tokio'), cost: 28000, cats: ['elektro', 'kaart', 'speel'], hot: ['katana', 'masker', 'arcade', 'robot', 'robothond', 'k_tijger', 'snoermunt', 'synth'], t: tl('Retro-gadgets en zeldzame kaarten.') },
  cairo: { n: tl('Bazaar van de Farao'), city: tl('Caïro'), cost: 50000, cats: ['artefact', 'munt', 'wapen', 'fossiel'], hot: ['goudmasker', 'canope', 'scarabee', 'kattenbeeld', 'sarcofaag', 'goudendolk', 'olielamp', 'romlamp'], t: tl('Echte artefacten en oude munten. En heel veel neppe.') },
  newyork: { n: tl('Big Apple Pawn'), city: tl('New York'), cost: 85000, cats: ['sieraad', 'horloge', 'muziek', 'auto', 'sport'], hot: ['a_taxi', 'a_muscle', 'graffiti', 'jukebox', 'saxofoon', 'pophandschoen', 'honkbal', 'arcade', 'diamantuur', 'sneakers'], t: tl('Grote deals, grote ego\'s.') },
  londen: { n: tl('The Copper Crown'), city: tl('Londen'), cost: 130000, cats: ['antiek', 'legende', 'boek'], hot: ['theepot', 'staandeklok', 'paraplu', 'grammofoon', 'poppenhuis', 'dubbeldekker', 'scheepsklok', 'typemachine'], t: tl('Antiek, thee en heel beleefd onderhandelen.') },
  berlijn: { n: tl('Kiez und Krempel'), city: tl('Berlijn'), cost: 190000, cats: ['muziek', 'spul', 'kunst', 'film'], hot: ['graffiti', 'synth', 'platenspeler', 'lp', 'neon', 'bakfiets', 'designstoel', 'a_kever'], t: tl('Vlooienmarkt overdag, muziek de hele nacht.') },
  venetie: { n: tl('Bottega del Canale'), city: tl('Venetië'), cost: 270000, cats: ['kunst', 'sieraad', 'drank'], hot: ['venetie', 'glasvogel', 'marmerhand', 'medaillon', 'gouddukaat', 'viool', 'barnsteen'], t: tl('Maskers, glas en natte voeten bij hoogwater.') },
  istanbul: { n: tl('Grote Bazaar 77'), city: tl('Istanbul'), cost: 370000, cats: ['munt', 'sieraad', 'antiek', 'mode'], hot: ['goudendolk', 'olielamp', 'keizermunt', 'smaragd', 'mozaiek', 'saffier', 'sabel'], t: tl('Vierduizend kraampjes, en die van jou is de beste.') },
  athene: { n: tl('De Blauwe Zuil'), city: tl('Athene'), cost: 490000, cats: ['artefact', 'munt', 'boek'], hot: ['uilmunt', 'marmerhand', 'potscherf', 'romlamp', 'drietand', 'goudmasker', 'goudappel'], t: tl('Onder elke straat ligt nog een oudere straat.') },
  mumbai: { n: 'Maharaja Mahal', city: tl('Mumbai'), cost: 640000, cats: ['sieraad', 'elektro', 'film'], hot: ['robijnoor', 'smaragd', 'saffier', 'oorringen', 'filmcamera', 'filmprijs', 'scooter'], t: tl('Kleuren, juwelen en filmsterren.') },
  sydney: { n: tl('Down Under Pawn'), city: tl('Sydney'), cost: 820000, cats: ['spul', 'bagage', 'vlieg', 'fossiel'], hot: ['boemerang', 'surf', 'snorkel', 'haaientand', 'schelpketting', 'parels', 'a_jeep', 'bbq'], t: tl('Surfplanken, parels en altijd zand op de vloer.') },
  rio: { n: tl('Casa do Carnaval'), city: tl('Rio de Janeiro'), cost: 1050000, cats: ['muziek', 'spul', 'sport'], hot: ['bongos', 'tamboerijn', 'shirt', 'wereldbeker', 'smaragd', 'accordeon', 'drumstel', 'a_busje'], t: tl('Samba in de zaal en voetbal op de stoep.') },
  lasvegas: { n: tl('Lucky Seven Pawn'), city: tl('Las Vegas'), cost: 1400000, cats: ['horloge', 'auto', 'legende', 'film'], hot: ['diamantuur', 'tourbillon', 'pophandschoen', 'a_limo', 'a_hotrod', 'flipperkast', 'trouwjurk', 'neon', 'goochelkoffer'], t: tl('Wie vannacht verloor, staat morgen bij jou.') }
};
/** Het eigen voordeel van elke plek: [soort, sterkte, tekst]. Dat van je eerste winkel telt overal; dat van een stad alleen als je daar staat. */
const PLUS = {
  winkelstraat: ['klant', 1, tl('1 klant extra per dag')], gracht: ['geduld', 1, tl('klanten hebben 1 extra geduld')], veilinghuis: ['veiling', .12, tl('nachtveilingen brengen 12% meer op')], warenhuis: ['klant', 2, tl('2 klanten extra per dag')], paleis: ['koper', .04, tl('kopers betalen 4% meer')],
  molen: ['herstel', 2, tl('elke dag 2 spullen extra opknappen')], station: ['klant', 3, tl('3 klanten extra per dag')], vuurtoren: ['inbraak', .5, tl('de helft minder inbraken')], theater: ['koper', .06, tl('kopers betalen 6% meer')], bibliotheek: ['leer', 1, tl('je leert twee keer zo snel')],
  bank: ['rente', 12, tl('12% meer rente op leningen')], kasteel: ['inbraak', 0, tl('hier kan niemand inbreken')], sterrenwacht: ['oog', .3, tl('je schattingen zijn 30% scherper')], wolkenkrabber: ['top', 2.5, tl('topstukken komen veel vaker langs')],
  haven: ['koop', .05, tl('verkopers vragen 5% minder')], parijs: ['koper', .05, tl('kopers betalen 5% meer')], tokio: ['leer', 1, tl('je leert twee keer zo snel')], cairo: ['oog', .2, tl('je schattingen zijn 20% scherper')], newyork: ['klant', 2, tl('2 klanten extra per dag')],
  londen: ['geduld', 2, tl('klanten hebben 2 extra geduld')], berlijn: ['koop', .08, tl('verkopers vragen 8% minder')], venetie: ['koper', .07, tl('kopers betalen 7% meer')], istanbul: ['klant', 4, tl('4 klanten extra per dag')], athene: ['echt', .5, tl('de helft minder vervalsingen')], mumbai: ['rente', 15, tl('15% meer rente op leningen')],
  sydney: ['herstel', 4, tl('elke dag 4 spullen extra opknappen')], rio: ['vrolijk', 1, tl('elke deal geeft 1 reputatie extra')], lasvegas: ['top', 3, tl('topstukken komen veel vaker langs')]
};
const plusVan = (n, soort, anders) => { const p = PLUS[n]; return p && p[0] === soort ? p[1] : anders; };
/** anders = 0: de voordelen tellen op. anders = 1: het zijn factoren en ze vermenigvuldigen. */
const plus = (soort, anders = 0) => { const a = plusVan(HOMES[S.pand].n, soort, anders); if (S.at === 'thuis') return a; const b = plusVan(S.at, soort, anders); return anders ? a * b : a + b; };
/* ---------- verbouwen ---------- */
/* Elke winkel heeft een eigen niveau. Je eerste winkel telt van 0 tot 14 (S.pand) en helpt al je winkels; een stad van 0 tot 3 (S.bouw) en helpt alleen zichzelf.
   Een verbouwing kost geld en geeft een schuld. Pas als de schuld van die winkel weg is, kun je er verder bouwen. */
const STADBOUW = { n: [tl('Zoals je hem kocht'), tl('Een zijvleugel en een garage'), tl('Twee zijvleugels en een hogere garage'), tl('Het vlaggenschip van de stad')], prijs: [.5, 1, 1.75], schuld: [.5, .75, 1], show: [0, 3, 6, 10], store: [0, 6, 12, 20], cust: [0, 1, 2, 3], balie: [0, 2, 4, 6], koper: [0, .02, .04, .06] };
const niv = (k = S.at) => k === 'thuis' ? S.pand : (S.bouw || {})[k] || 0, bouwTop = k => k === 'thuis' ? PANDEN.length - 1 : STADBOUW.n.length - 1, zetNiv = (k, n) => { if (k === 'thuis') S.pand = n; else S.bouw[k] = n; };
const stad = wat => S.at === 'thuis' ? 0 : STADBOUW[wat][niv()], rond = n => Math.round(n / 250) * 250;
/** Alles bij elkaar: hoe vaak je al verbouwd hebt. */
const verbouwd = () => S.pand + Object.values(S.bouw || {}).reduce((a, n) => a + n, 0);
/** Wat de volgende verbouwing kost, en welke schuld erbij komt. */
function bouwPlan(k) {
  const n = niv(k); if (n >= bouwTop(k)) return null;
  return k === 'thuis' ? { cost: kost(PANDEN[n + 1].cost), debt: rond(PANDEN[n + 1].cost / 2) } : { cost: kost(rond(STORES[k].cost * STADBOUW.prijs[n])), debt: rond(nextLoan(k) * STADBOUW.schuld[n]) };
}
/** De schuld die eerst weg moet: thuis is dat ook die van meneer Krook. */
const bouwSchuld = k => S.loans[k] ? S.loans[k].left : k === 'thuis' ? S.debt : 0;
/** Verbouwen kan alleen in de winkel waar je zelf staat. */
function verbouw(k) {
  const p = bouwPlan(k); if (!p || S.at !== k || bouwSchuld(k) || S.cash < p.cost) return;
  const voor = custMax(); S.cash -= p.cost; S.today.out += p.cost; zetNiv(k, niv(k) + 1); S.loans[k] = { left: p.debt, total: p.debt, due: S.day + LOANDAYS, bouw: 1 }; S.left += Math.max(0, custMax() - voor); rep(5); parkAll(); return true;
}
/** Voert f uit alsof je in winkel k staat, eventueel op een ander niveau. */
function alsIn(k, f, n = niv(k)) {
  const { at, stock, c } = S, was = niv(k); if (k !== at) { S.at = k; S.stock = [...branch(k).stock]; S.c = null; } zetNiv(k, n);
  try { return f(); } finally { zetNiv(k, was); Object.assign(S, { at, stock, c }); }
}
const special = cat => STORES[S.at].cats.includes(cat === 'opgraving' ? 'artefact' : cat);
/** Wat hier het meest langskomt: in een andere stad sterk, thuis per niveau een beetje. */
const spotCats = () => S.at === 'thuis' ? PANDEN[S.pand].cats : STORES[S.at].cats;
const pull = id => { const c = ITEMS[id].cat; return (special(c) ? 5 : spotCats().includes(c) ? 2.5 : 1) * ((STORES[S.at].hot || []).includes(id) ? 4 : 1) * (c === 'legende' ? plus('top', 1) : 1); };
/** Faam: elke verbouwing en elke extra stad brengt zeldzamere spullen naar je toonbank. */
const fame = () => verbouwd() + S.stores.length - 1, FAMEMAX = 28, FAMEKNIK = 10;
const DULL = [260, 6];
const ODDS_LOW = [34, 40, 22, 3.6, .4], ODDS_HIGH = [16.5, 27.5, 30.75, 19.1, 6.15], ODDS_TOP = [8, 18, 32, 29, 13];
const odds = (f = fame()) => f <= FAMEKNIK ? ODDS_LOW.map((a, i) => a + (ODDS_HIGH[i] - a) * f / FAMEKNIK) : ODDS_HIGH.map((a, i) => a + (ODDS_TOP[i] - a) * Math.min(1, (f - FAMEKNIK) / (FAMEMAX - FAMEKNIK)));
/** De kat die nu in de winkel zit, geeft een voordeel. */
const kost = n => kracht('koning') ? nice(n * (1 - kracht('koning') / 100)) : n;
/** Diamanten zijn schaars: je krijgt ze alleen voor grote mijlpalen. */
const GEMS = { half: 2, veel: 3, soort: 8, winkel: 3, lening: 2, schuld: 10, graf: 2 };
const gem = n => { S.gems += n; };
/** Elke nieuwe winkel brengt een eigen schuld mee, en elke volgende is hoger. */
const LOANS = [10000, 17500, 30000, 50000, 80000, 110000, 150000, 200000, 260000, 330000, 410000, 500000, 600000, 750000], LOANDAYS = 30, nextLoan = k => LOANS[Object.keys(STORES).indexOf(k) - 1]; // hoort bij de winkel zelf: hoe duurder de stad, hoe hoger de schuld
function payLoan(k, n) { const l = S.loans[k]; n = Math.min(n, S.cash, l ? l.left : 0); if (n <= 0) return; S.cash -= n; l.left -= n; if (!l.left) { schuldWeg(k); return 'af'; } return true; }
const schuldWeg = k => { if (!S.loans[k].bouw) gem(GEMS.lening); delete S.loans[k]; rep(3); };
const schuldNaam = k => S.loans[k].bouw ? k === 'thuis' ? tl('Schuld voor de verbouwing van je eerste winkel') : tl`Schuld voor de verbouwing in ${STORES[k].city}` : tl`Schuld voor ${STORES[k].city}`;
/** De bank neemt een winkel terug. De spullen die er lagen komen naar jou toe. */
function loseStore(k) {
  if (S.at === k) goTo('thuis');
  for (const it of branch(k).stock) { it.shown = false; delete it.by; delete it.plek; S.stock.push(it); }
  for (const p of S.pawns) if (p.at === k) p.at = S.at;
  delete S.branch[k]; delete S.boss[k]; delete S.loans[k]; delete S.bouw[k]; if (S.limiet) delete S.limiet[k]; S.stores = S.stores.filter(s => s !== k); parkAll(); rep(-10);
}
/** 's Nachts: op de laatste dag haalt de bank het restant zelf uit je kas. Is dat er niet, dan ben je de winkel kwijt. */
function loansDue(add) {
  for (const k of Object.keys(S.loans)) {
    const l = S.loans[k], left = l.due - S.day;
    if (left > 0) { if (left <= 5) add(tl`${schuldNaam(k)}: nog ${eur(l.left)}, ${days(left)}`, 0, 'let'); }
    else if (S.cash >= l.left) { add(tl`${schuldNaam(k)}: afgelost`, -l.left); l.left = 0; schuldWeg(k); }
    else if (l.bouw) { add(tl`${schuldNaam(k)}: niet op tijd betaald. De bank draait de verbouwing terug`); zetNiv(k, Math.max(0, niv(k) - 1)); delete S.loans[k]; rep(-5); }
    else { add(tl`Schuld voor ${STORES[k].city} niet op tijd betaald. De bank neemt de winkel terug, jouw spullen liggen bij jou`); loseStore(k); }
  }
}
/** Koopt een winkel, of reist ernaartoe als hij al van jou is. */
function store(k) {
  if (S.c && !S.c.done) return; const s = STORES[k];
  if (!S.stores.includes(k)) { const m = kost(s.cost); if (S.cash < m || !isVrij('w:' + k)) return; S.cash -= m; S.today.out += m; const n = nextLoan(k); S.loans[k] = { left: n, total: n, due: S.day + LOANDAYS }; S.stores.push(k); gem(GEMS.winkel); rep(5); }
  goTo(k); S.c = null; return true;
}
/** Stijl kopen met diamanten, of omwisselen als je hem al hebt. */
function style(kind, k) { const own = S.own[kind]; if (!own.includes(k)) { const c = STYLES[kind][k].gems; if (S.gems < c) return; S.gems -= c; own.push(k); } S.use[kind] = k; return true; }
/** Direct verkopen aan een opkoper: snel geld, slechte prijs. */
const dumpPrice = it => nice(worth(it) * .5);
function dump(it) { const p = dumpPrice(it); S.cash += p; S.today.in += p; S.stat.sold++; S.stat.profit += p - it.paid; S.stock = S.stock.filter(i => i !== it); return p; }
/** Nieuwe velden voor spellen die met een oudere versie zijn begonnen. */
function upgradeSave() {
  S.ev = EVENTS.find(e => e.c === S.ev.c && e.m === S.ev.m && e.cop === S.ev.cop) || S.ev; // het nieuws in de taal van nu
  if (S.up.parkeer == null) { S.up.parkeer = 0; for (const it of S.stock) if (isBig(it)) it.shown = false; for (const k in S.branch || {}) for (const it of S.branch[k].stock) if (isBig(it)) it.shown = false; }
  if (S.up.toonbank == null) S.up.toonbank = 0;
  // tot 9.0 stonden kanonnen en harnassen op een plank; ze verhuizen naar de showvloer, ook als het er meer zijn dan er plek is
  if (S.up.vloer == null) { S.up.vloer = 0; for (const it of S.stock) if (isVloer(it)) delete it.plek; for (const k in S.branch || {}) for (const it of S.branch[k].stock) if (isVloer(it)) delete it.plek; }
  parkAll();
  // tot 8.1 telden de vakken in de vitrine gewoon van links naar rechts; alles blijft staan waar het stond
  if (!S.vak) { S.vak = 1; for (const st of [S.stock, ...Object.values(S.branch || {}).map(b => b.stock)]) for (const it of st) if (it.plek != null && it.shown && groepVan(it) === 'vitrine') it.plek += [0, 1, 1, -2][it.plek % 4]; }
  if (S.airNext == null) { S.airNext = 0; S.auc = null; }
  if (!S.halls) S.halls = {}; if (S.portNext == null) S.portNext = 0;
  if (!S.staff) S.staff = {}; if (!S.ploeg) S.ploeg = {};
  if (!S.boss) { S.boss = {}; S.branch = {}; }
  if (S.gems == null) { S.gems = 0; S.own = { th: ['klassiek'], cat: ['rood'], fx: ['confetti'] }; S.use = { th: 'klassiek', cat: 'rood', fx: 'confetti' }; S.stores = ['thuis']; S.at = 'thuis'; }
  if (!S.inlog) S.inlog = { n: 0, d: '' };
  if (!S.week) S.week = { w: '', graaf: 0, lucht: 0, haven: 0 };
  if (!S.dier) S.dier = {};
  if (!S.own.ik) S.own.ik = [];
  if (!S.own.poster) S.own.poster = [];
  if (!S.poster) S.poster = {};
  if (!S.own.wand) S.own.wand = [];
  if (!S.wand) S.wand = {};
  if (!S.ik) S.ik = ikNieuw();
  if (!S.ik.v) ikOpruimen();
  // vroeger was Sjors een hulp aan jouw toonbank; nu runt hij een van je andere winkels, of je krijgt zijn weekloon terug
  if (S.staff.hulp) { const k = unmanned()[0]; if (k) S.boss[k] = { who: 'sjors', due: S.staff.hulp }; else S.cash += BOSSES.sjors.pay; delete S.staff.hulp; }
  // tot 11.6 liep je personeel met je mee; nu hoort iedereen bij de winkel waar jij stond
  for (const k in S.staff) if (STAFF[k]) S.ploeg[S.at] = { ...S.ploeg[S.at], [k]: S.staff[k] }; S.staff = {};
  if (!S.verf) S.verf = {};
  if (!S.bouw) S.bouw = {};
  if (!S.loans) { S.loans = {}; for (const k in VROEGER) S.up[k] = VROEGER[k][S.up[k]] ?? S.up[k]; }
  if (!S.vrij) vrijOud(); if (!S.vrijNieuw) S.vrijNieuw = [];
  if (S.tip == null) S.tip = S.stores.length > 1 && !S.phase.startsWith('intro') ? 1 : 0;
}
const WALLS = { groen: { n: tl('Zeegroen'), c: '#4fae9e', gems: 0 }, wijn: { n: tl('Wijnrood'), c: '#a83f55', gems: 30 }, paars: { n: tl('Pruimpaars'), c: '#7d6bbd', gems: 30 }, oker: { n: tl('Okergeel'), c: '#dda347', gems: 30 }, room: { n: tl('Roomwit'), c: '#f3ead6', gems: 45 }, zand: { n: tl('Zandbeige'), c: '#d3b88f', gems: 45 }, hemel: { n: tl('Hemelsblauw'), c: '#86bfe0', gems: 60 }, munt: { n: tl('Mintgroen'), c: '#a5dcbd', gems: 60 }, zalm: { n: tl('Zalmroze'), c: '#f0a08c', gems: 60 }, bos: { n: tl('Bosgroen'), c: '#3d7a4a', gems: 80 }, nacht: { n: tl('Nachtblauw'), c: '#34548f', gems: 80 }, roest: { n: tl('Roestoranje'), c: '#d06f35', gems: 80 }, choco: { n: tl('Chocoladebruin'), c: '#80563c', gems: 100 }, lavendel: { n: tl('Lavendel'), c: '#bba6e6', gems: 100 }, antraciet: { n: tl('Antraciet'), c: '#5a616b', gems: 130 }, fuchsia: { n: tl('Fuchsia'), c: '#d64f96', gems: 130 }, zon: { n: tl('Zonnegeel'), c: '#f6cf4a', gems: 160 }, goud: { n: tl('Bladgoud'), c: '#d9a72e', gems: 300 } };
/** Elke plek heeft een eigen muurkleur. 'eigen' is de kleur waarmee een stad of thema begint; thuis begin je met zeegroen. */
const verfPlek = () => S.at !== 'thuis' ? S.at : S.use.th !== 'klassiek' ? 'th-' + S.use.th : 'thuis', verfVan = (p = verfPlek()) => p === 'thuis' ? S.wall : S.verf && S.verf[p] || 'eigen';
const EVENTS = [
  { h: tl('Rustige dag in de stad'), t: tl('Geen bijzonder nieuws. De prijzen zijn normaal.') },
  { h: tl('Goudprijs schiet omhoog'), t: tl('Sieraden zijn vandaag 40% meer waard.'), c: 'sieraad', m: 1.4 },
  { h: tl('Nepgoud overspoelt de markt'), t: tl('Sieraden zijn vandaag 30% minder waard.'), c: 'sieraad', m: .7 },
  { h: tl('Retro is weer helemaal in'), t: tl('Elektronica is vandaag 45% meer waard.'), c: 'elektro', m: 1.45 },
  { h: tl('Muziekfestival in het park'), t: tl('Muziekspullen zijn vandaag 40% meer waard.'), c: 'muziek', m: 1.4 },
  { h: tl('Conservatorium houdt uitverkoop'), t: tl('Muziekspullen zijn vandaag 30% minder waard.'), c: 'muziek', m: .7 },
  { h: tl('Kunstbeurs geopend'), t: tl('Kunst is vandaag 35% meer waard.'), c: 'kunst', m: 1.35 },
  { h: tl('Museum opent nieuwe vleugel'), t: tl('Artefacten zijn vandaag 35% meer waard.'), c: 'artefact', m: 1.35 },
  { h: tl('Tv-programma over antiek breekt records'), t: tl('Antiek is vandaag 40% meer waard.'), c: 'antiek', m: 1.4 },
  { h: tl('Rommelmarkt trekt duizenden mensen'), t: tl('Dagelijkse spullen zijn vandaag 40% meer waard.'), c: 'spul', m: 1.4 },
  { h: tl('Kaartenbeurs in de Jaarbeurs'), t: tl('Verzamelkaarten zijn vandaag 50% meer waard.'), c: 'kaart', m: 1.5 },
  { h: tl('Verloren meesterwerk teruggevonden'), t: tl('Schilderijen zijn vandaag 35% meer waard.'), c: 'schilderij', m: 1.35 },
  { h: tl('Vervalser opgepakt in Antwerpen'), t: tl('Schilderijen zijn vandaag 30% minder waard.'), c: 'schilderij', m: .7 },
  { h: tl('Vliegshow trekt honderdduizend bezoekers'), t: tl('Luchtvaartspullen zijn vandaag 40% meer waard.'), c: 'vlieg', m: 1.4 },
  { h: tl('Goudprijs schiet omhoog'), t: tl('Munten en goud zijn vandaag 40% meer waard.'), c: 'munt', m: 1.4 },
  { h: tl('Rapper draagt drie horloges tegelijk'), t: tl('Horloges zijn vandaag 45% meer waard.'), c: 'horloge', m: 1.45 },
  { h: tl('Klusweekend voor de deur'), t: tl('Gereedschap is vandaag 50% meer waard.'), c: 'gereed', m: 1.5 },
  { h: tl('Ridderfilm breekt alle records'), t: tl('Historische wapens zijn vandaag 40% meer waard.'), c: 'wapen', m: 1.4 },
  { h: tl('Hollywood ruimt zijn loodsen op'), t: tl('Filmspullen zijn vandaag 45% meer waard.'), c: 'film', m: 1.45 },
  { h: tl('Speelgoedbeurs zit bomvol'), t: tl('Speelgoed is vandaag 40% meer waard.'), c: 'speel', m: 1.4 },
  { h: tl('Heel het land kijkt naar de finale'), t: tl('Sportspullen zijn vandaag 45% meer waard.'), c: 'sport', m: 1.45 },
  { h: tl('Modeweek begint vandaag'), t: tl('Mode is vandaag 40% meer waard.'), c: 'mode', m: 1.4 },
  { h: tl('Nieuwe maanlanding aangekondigd'), t: tl('Ruimtevaartspullen zijn vandaag 40% meer waard.'), c: 'ruimte', m: 1.4 },
  { h: tl('Dinosaurus gevonden onder een parkeerplaats'), t: tl('Fossielen zijn vandaag 40% meer waard.'), c: 'fossiel', m: 1.4 },
  { h: tl('Bibliotheek dicht wegens verbouwing'), t: tl('Boeken zijn vandaag 35% meer waard.'), c: 'boek', m: 1.35 },
  { h: tl('Sterrenkok opent restaurant om de hoek'), t: tl('Spullen uit kelder en keuken zijn vandaag 40% meer waard.'), c: 'drank', m: 1.4 },
  { h: tl('Politie waarschuwt voor helers'), t: tl('Vandaag is de kans op controle groter. Pas op met gestolen waar.'), cop: .3 }
];
const TYPES = {
  haast: { n: tl('heeft haast'), pat: 3, seller: .82, buyer: 1.08 }, sluw: { n: tl('sluwe onderhandelaar'), pat: 5, seller: 1.05, buyer: .86 },
  naief: { n: tl('weet niet veel van spullen'), pat: 5, seller: .72, buyer: 1.05 }, trots: { n: tl('trots en snel beledigd'), pat: 3, seller: 1.1, buyer: 1.05 },
  aardig: { n: tl('vriendelijk'), pat: 6, seller: .95, buyer: 1 }, kenner: { n: tl('kenner'), pat: 4, seller: 1.1, buyer: 1.1 }
};
let S;
const R = Math.random, rnd = (a, b) => a + R() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(R() * a.length)];
const nice = n => { const s = n < 100 ? 5 : n < 1000 ? 10 : 50; return Math.max(5, Math.round(n / s) * s); };
const eur = n => (n < 0 ? '−' : '') + '€' + Math.abs(Math.round(n)).toLocaleString(LANG, { useGrouping: 'always' });
const D = it => ITEMS[it.id];
const showcase = () => S.stock.filter(i => i.shown), storage = () => S.stock.filter(i => !i.shown);
/** Losse kaarten passen in de map en nemen geen ruimte in. */
const binder = () => storage().filter(i => D(i).card), bulky = () => storage().length - binder().length;
/** De vitrine, de muur, de toonbank en de showvloer hebben elk hun eigen plekken: elk leeg vak dat je ziet, kun je vullen. */
const balieCap = () => 12 + 2 * S.up.toonbank + 2 * S.pand + stad('balie');
const showCap = () => 4 + 2 * S.up.vitrine + PANDEN[S.pand].show + stad('show'), muurCap = () => { const m = Math.max(6, Math.ceil(showCap() / 2)), p = m > 18 ? 18 : 6; return Math.ceil(m / p) * p; }, storeCap = () => 6 + 6 * S.up.opslag + PANDEN[S.pand].store + stad('store') + kracht('hamster');
/** Drie of meer spullen van dezelfde soort in de etalage: kopers betalen er 10% meer voor. */
const themed = cat => showcase().filter(i => D(i).cat === cat).length >= 3;
/** Op het kaartje van een kopie staat de prijs van een echte; dat is jouw risico. */
const tagPrice = it => nice(looks(it) * it.tag);
/** De deur gaat open bij de eerste klant van de dag en weer dicht bij sluitingstijd. */
const isOpen = () => !!S.c || S.phase === 'open' && S.door === S.day;
/* Echte grootte in centimeters. Die bepaalt waar iets staat: achter de toonbank, in de vitrine of buiten. */
const CM = { cat: { sieraad: 4, horloge: 6, munt: 3, kaart: 9, schilderij: 70, kunst: 50, antiek: 34, elektro: 30, muziek: 70, gereed: 36, spul: 32, artefact: 14, opgraving: 24, wapen: 95, zee: 60, speel: 24, sport: 30, film: 30, mode: 30, drank: 28, ruimte: 40, boek: 26, fossiel: 20, stad: 30, wonder: 30, vlieg: 60, bagage: 60, legende: 18 },
  fiets: 175, skateboard: 80, koffiemolen: 22, sneakers: 30, step: 105, lavalamp: 38, shirt: 72, rooster: 27, stofzuiger: 95, kettingzaag: 75, naaimachine: 42, detector: 125, laskap: 32, aambeeld: 50, camera: 14, koptelefoon: 20, gettoblaster: 48, telefoon: 14, handheld: 13, vrbril: 22, robot: 40, laptop: 36, arcade: 172, bandrecorder: 42,
  gitaar: 100, egitaar: 100, gitaar59: 100, viool: 60, trompet: 48, platenspeler: 44, synth: 92, lp: 31, accordeon: 44, drumstel: 150, saxofoon: 68, versterker: 58, parels: 14, ketting: 14, diadeem: 15, goudbaar: 9, klok: 36, theepot: 24, olielamp: 32, telescoop: 110, grammofoon: 60, vaas: 38, beeld: 55, affiche: 85, graffiti: 90, neon: 80, ballonhond: 45,
  masker: 34, helm: 32, kaart: 60, meteoriet: 12, tand: 11, kattenbeeld: 19, scarabee: 6, duel: 34, kanon: 170, trolley: 58, raampje: 45, vliegkap: 30, meter: 10, jack: 74, zwartedoos: 42, propeller: 180, stoel: 120, staartvin: 230, motor: 250, cockpit: 230, pet: 28, vertrekbord: 130, bagageband: 250,
  gebit: 9, paraplu: 92, tulpen: 42, snorkel: 38, parfum: 10, skis: 165, surf: 185, kinderwagen: 105, golf: 120, trouwjurk: 150, harnas: 180, diplomaat: 45, scheepsbel: 40, codeer: 34, spin: 5, maansteen: 9, honkbal: 7, contract: 50, ei: 11, adelaar: 4 };
const PLANKMAX = 65, cmOf = it => D(it).cm || CM[it.id] || CM.cat[D(it).cat] || 40, isTiny = it => cmOf(it) <= 7, inside = () => showcase().filter(i => !isBig(i)), balieUse = () => inGroep('balie').length, vloerUse = () => inGroep('vloer').length, showUse = () => inGroep('vitrine').length, muurUse = () => inGroep('muur').length;
/** De showvloer: vier plekken om te beginnen, met elke uitbreiding twee erbij. */
const vloerCap = () => 4 + 2 * S.up.vloer;
/** De parkeerplaats naast de winkel, die na een verbouwing een garage wordt. */
const lot = () => showcase().filter(isBig), losPlek = () => 2 + S.pand + S.up.parkeer;
/** Op het open terrein passen tien stuks. Na een grote verbouwing, of als er meer plek nodig is, komt op diezelfde plek een garage met vijf vakken per verdieping. */
const LOSMAX = 10, LOTMAX = 25, lotCap = () => Math.min(LOTMAX, losPlek() + 5 * stadFase()), heeftGarage = () => stadFase() > 0 || losPlek() > LOSMAX, losVak = () => heeftGarage() ? 0 : losPlek(), garage = () => lotCap() - losVak(), verdiepingen = () => heeftGarage() ? Math.max(2, Math.ceil(garage() / 5)) : 0, lotNaam = () => verdiepingen() ? '-n' + verdiepingen() : '';
/** Auto's gaan niet door de deur van de opslag: ze staan altijd buiten zodra er plek is. */
const parkAll = () => { for (const it of S.stock) if (!it.shown && isBig(it) && canShow(it)) it.shown = true; };
const canShow = it => isBig(it) ? lot().length < lotCap() : isVloer(it) ? vloerUse() < vloerCap() : groepVan(it) === 'balie' ? balieUse() < balieCap() : groepVan(it) === 'muur' ? muurUse() < muurCap() : showUse() < showCap();
function show(it, on) { if (on && !canShow(it)) return false; it.shown = on; return true; }
/** Een aankoop: echte waarde zichtbaar, en een plaatje in het album. Tien en vijfentwintig stuks van een soort en een volle soort geven een bonus. */
const SETBONUS = 10000, SOORTBONUS = { 10: [500, 'half'], 25: [2000, 'veel'] };
function reveal(it) {
  it.known = it.insp = true; it.knownFake = it.fake;
  if (it.fake) return;
  const cat = D(it).cat, all = Object.keys(ITEMS).filter(i => ITEMS[i].cat === cat), had = all.filter(i => S.album[i]).length;
  it.fresh = !S.album[it.id]; S.album[it.id] = Math.max(S.album[it.id] || 0, nice(worth(it)));
  const now = all.filter(i => S.album[i]).length, prize = (b, g, half) => { S.cash += b; S.today.in += b; S.setDone = { cat, b, g, half }; gem(g); };
  if (now > had) { const q = SOORTBONUS[now]; if (now === all.length) prize(SETBONUS, GEMS.soort); else if (q) prize(q[0], GEMS[q[1]], now); }
}
const kin = cat => CATS[cat].kin || cat;
/** Zoveel ervaring heb je nodig voor elk kennisniveau. */
const KNOW = [2, 6, 12, 25, 45, 80], KNOWMAX = KNOW.length;
const level = cat => { const x = S.know[kin(cat)] || 0; return KNOW.filter(n => x >= n).length; };
const learn = (c, n = 1) => { const cat = kin(c); S.know[cat] = (S.know[cat] || 0) + n * (1 + plus('leer')); };
const rep = n => { S.rep = Math.max(0, Math.min(100, S.rep + n)); };
const market = cat => S.ev.c === cat ? S.ev.m : 1;
/** Waarde als het echt is, en de werkelijke waarde. */
const looks = it => it.v * CONDS[it.cond].m * market(D(it).cat);
const worth = it => { const v = looks(it) * (it.fake ? .08 : 1); return it.known ? nice(v) : v; };
/** Wat de speler denkt dat het waard is: [laag, hoog], of null als je geen idee hebt. */
function guess(it) {
  if (it.known) return [nice(worth(it)), nice(worth(it))];
  if (it.knownFake) return [nice(worth(it) * .8), nice(worth(it) * 1.2)];
  let e = (1 - plus('oog')) * (it.exp ? .08 : [0, .55, .4, .27, .18, .14, .11, .08][level(D(it).cat) + (it.insp ? 1 : 0)]);
  if (!e) return null;
  if (!it.exp) e *= 1 - .08 * S.up.loep;
  const mid = looks(it) * (1 + it.bias * .5 * e);
  return [nice(mid * (1 - e)), nice(mid * (1 + e))];
}
function newGame() {
  // je diamanten, gekochte stijl en kleuren, poppetje en inlogdagen zijn van jou en niet van de winkel: die gaan mee naar een nieuw spel
  const mijn = S && S.own ? { gems: S.gems, walls: S.walls || ['groen'], own: S.own, poster: S.poster || {}, wand: S.wand || {}, use: S.use, dier: S.dier || {}, inlog: S.inlog, week: S.week, ik: S.ik && { ...S.ik, klaar: 0 }, stores: ['thuis'], at: 'thuis' } : {};
  S = { v: SAVE_VERSION, day: 1, cash: 750, debt: DEBT, rep: 50, stock: [], pawns: [], know: { spul: 2 }, up: { vitrine: 0, vloer: 0, toonbank: 0, opslag: 0, kluis: 0, thee: 0, zaal: 0, loep: 0, bank: 0, slot: 0, bord: 0, parkeer: 0 }, loans: {},
    ev: EVENTS[0], left: 5, c: null, phase: 'intro', order: null, museum: [], album: {}, setDone: null, vrij: [], vrijNieuw: [], pand: 0, wall: 'groen', walls: ['groen'], later: [], repairs: 0, uid: 1, report: [], won: false, first: true,
    today: { in: 0, out: 0 }, stat: { bought: 0, sold: 0, profit: 0, best: 0, bestN: '' }, ...mijn };
  upgradeSave();
}
function makeItem(id) {
  const d = ITEMS[id];
  const trait = R() < .38 ? pick(Object.keys(TRAITS).filter(t => TRAITS[t].c.includes(d.cat))) : null;
  return { uid: S.uid++, id, trait, cond: pick([0, 1, 1, 2, 2, 3]), fake: R() < d.fake * plus('echt', 1) * (1 - kracht('hond') / 100), stolen: R() < .1, v: d.base * rnd(.75, 1.3) * (trait ? TRAITS[trait].m : 1), bias: rnd(-1, 1), paid: 0, shown: false, tag: 1.2 };
}
const WONDERKANS = .008;
function randomId() {
  if (S.order && R() < .22) return S.order.id;
  // heel soms een wereldwonder, maar alleen als je schuldenvrij bent en het kunt betalen
  if (!S.debt && R() < WONDERKANS) { const w = BYCAT.wonder.filter(i => ITEMS[i].base * .8 < S.cash && !S.stock.some(q => q.id === i)); if (w.length) return pick(w); }
  // reach remt wat nog te duur is, dull remt prullaria naarmate je zaak groeit
  const reach = 160 + S.pand * 350 + S.day * 45 + S.rep * 2, dull = DULL[0] + S.day * DULL[1] + S.pand * 40;
  // eerst de zeldzaamheid, daarna een stuk dat daarbij past
  let q = R() * 100, tier = 0; const o = odds(); while (tier < 4 && (q -= o[tier]) > 0) tier++;
  const w = Object.entries(ITEMS).filter(([id, d]) => TIER[id] === tier && (!AIRONLY.includes(d.cat) || spotCats().includes(d.cat)) && d.cat !== 'wonder' && (!STADVAN[id] || STADVAN[id] === S.at) && (d.cat !== 'legende' || !S.debt)).map(([id, d]) => [id, (d.pack ? 1 : d.card ? special('kaart') ? .7 : .3 : d.cat === 'legende' ? 3 : STADVAN[id] ? 12 : d.cat === 'schilderij' ? .7 : d.cat === 'auto' ? .55 : 1) * pull(id) / (1 + (d.base / reach) ** 1.6) / (1 + (dull / d.base) ** 1.6)]);
  let r = R() * w.reduce((a, x) => a + x[1], 0);
  for (const [id, x] of w) if ((r -= x) <= 0) return id;
  return 'fiets';
}
function person() {
  const type = pick(Object.keys(TYPES));
  // niemand komt terug zolang er nog genoeg andere gezichten zijn
  const names = crowd().map(f => f.name), fresh = names.filter(n => !(S.seen || []).includes(n)), name = pick(fresh.length ? fresh : names);
  S.seen = [...(S.seen || []), name].slice(-Math.floor(crowd().length * .7));
  return { name, type, seed: Math.floor(R() * 1e9) };
}
const MUSEUMMAX = 7;
const LINES = {
  sell: [tl('Goedendag. Wat krijg ik hiervoor?'), tl('Ik ben aan het opruimen. Interesse?'), tl('Deze stond nog op zolder. Wat denk je?'), tl('Mijn schoonmoeder wil hem niet meer zien. Kopen?'), tl('Zeg eens eerlijk, wat is dit waard?'), tl('Ik verhuis morgen. Dit moet weg.'), tl('Mijn ex heeft hem laten liggen. Pech.'), tl('Pas op, hij is ouder dan jij.'), tl('Online kreeg ik alleen rare berichten.')],
  pawn: [tl('Ik zit even krap. Kan ik dit belenen?'), tl('Ik heb snel geld nodig, maar ik wil hem wel terug.'), tl('Mag dit een paar dagen in je kluis staan?')],
  buy: [tl('Die daar vind ik mooi. Wat moet hij kosten?'), tl('Ik zoek een cadeau. Dit lijkt me wat!'), tl('Hé, precies wat ik zocht. Maak er een mooie prijs van.'), tl('Ik loop hier al drie keer langs. Nu wil ik hem.'), tl('Wow, die moet ik hebben!'), tl('Mijn partner vermoordt me, maar... hoeveel?')],
  tag: [tl('Ik betaal gewoon wat er op het kaartje staat.'), tl('Mooi stuk, en een eerlijke prijs. Doen!')],
  box: [tl('Kist van een veiling. Op slot, sleutel kwijt. Durf je?'), tl('Geen idee wat erin zit. Koop je hem zo?')],
  swap: [tl('Zullen we ruilen? Die van jou vind ik mooier.'), tl('Ik heb geen geld, maar wel dit. Ruilen?')],
  low: [tl('Dat meen je niet!'), tl('Daar kom ik mijn bed niet voor uit.'), tl('Is dit een grap?'), tl('Ha! En nu serieus.'), tl('Mijn hond biedt meer.')],
  counter: [tl('Hmm. Dan doe ik er iets vanaf.'), tl('Kom op, een beetje meer.'), tl('We komen in de buurt.'), tl('Pff. Goed, een beetje lager dan.'), tl('Je bent een harde, zeg.')],
  raise: [tl('Hmm. Ik kan iets meer bieden.'), tl('Dat is me te veel. Dit dan?'), tl('We komen in de buurt.')],
  high: [tl('Zoveel? Echt niet!'), tl('Voor dat geld koop ik een nieuwe.'), tl('Je maakt me aan het lachen.')],
  yes: [tl('Afgesproken!'), tl('Verkocht!'), tl('Daar doe ik het voor.'), tl('Top, hand erop!'), tl('Zaken doen is een feest.')], gone: [tl('Laat maar. Ik ga ergens anders heen.'), tl('Zo kom ik niet verder. Dag!'), tl('Jammer. Tot nooit.')],
  honest: [tl('Gekregen van mijn oma. Ze was er zuinig op.'), tl('Tien jaar geleden gekocht, bonnetje ben ik kwijt.'), tl('Uit een erfenis. De papieren heb ik thuis.'), tl('Gewonnen met kaarten, eerlijk waar.')],
  shady: [tl('Eh... van een vriend. Moet jij dat weten?'), tl('Gevonden. Gewoon... gevonden.'), tl('Doe nou maar niet zo moeilijk. Kopen of niet?')]
};
const say = k => pick(LINES[k]);
function nextCustomer() {
  newCustomer(); const g = S.c && S.c.t !== 'cop' && talk('greet'); if (g && R() < .6) S.c.say = `${pick(g)} ${S.c.say}`;
}
function newCustomer() {
  if (S.left <= 0) return closeDay();
  S.left--; S.door = S.day;
  const p = person(), T = TYPES[p.type], extra = S.up.thee + kracht('rood') + plus('geduld'), base = { p, pat: T.pat + extra, patMax: T.pat + extra, mood: 1, done: null };
  if (!S.first && R() < (S.ev.cop || .035)) {
    const hit = S.stock.filter(i => i.stolen);
    S.c = { ...base, t: 'cop', p: { name: tl('Agent Visser'), type: tl('kenner'), seed: 77, cop: 1 }, done: 'info', hit: hit.map(i => D(i).n) };
    if (hit.length) {
      const fine = 75 * hit.length;
      S.stock = S.stock.filter(i => !i.stolen); S.cash -= fine; S.today.out += fine; rep(-6);
      S.c.say = tl`Dit is gestolen: ${S.c.hit.join(', ')}. Ik neem het mee, en dat is ${eur(fine)} boete.`;
    } else { rep(2); S.c.say = tl('Even controleren... Alles netjes hier. Fijne dag nog!'); }
    return;
  }
  const sellable = showcase(), pb = S.first || !sellable.length ? 0 : Math.min(.7, .32 + .08 * sellable.length);
  if (R() < pb) {
    // Goedkoop geprijsde spullen trekken vaker een koper; een hoog kaartje stuurt het bod iets omhoog.
    const w = sellable.map(i => i.tag ** -3); let r = R() * w.reduce((x, y) => x + y, 0);
    const it = sellable.find((_, i) => (r -= w[i]) <= 0) || sellable[0], rich = 1 + RICH[S.up.bord] / 100;
    // Wie niet weet dat iets nep is, betaalt de prijs van een echte. Het kaartje verraadt niets.
    const max = nice(looks(it) * rnd(.8, 1.25) * T.buyer * (.9 + S.rep / 500) * (1 + MUSEUM[S.up.zaal] / 100 * Math.min(MUSEUMMAX, S.museum.length)) * (1 + .03 * S.pand + stad('koper')) * rich * (1 + kracht('robot') / 100) * (1 + plus('koper')) * (themed(D(it).cat) ? 1.1 : 1) * (special(D(it).cat) ? 1.15 : 1) * (1 + (it.tag - 1.2) * .15));
    const label = nice(looks(it) * it.tag), full = max >= label, bid = full ? label : nice(max * rnd(.5, .75));
    S.c = { ...base, t: 'buy', uid: it.uid, max, bid, full, say: say(full ? 'tag' : 'buy') };
    if (it.fake && p.type === 'kenner') { S.c.spots = true; }
  } else if (!S.first && S.stock.length && R() < .1) {
    const give = pick(S.stock), goal = looks(give) * rnd(.6, 1.7);
    const id = Object.keys(ITEMS).filter(i => i !== give.id && isBig({ id: i }) === isBig(give) && !RARECATS.includes(ITEMS[i].cat)).sort((a, b) => Math.abs(ITEMS[a].base - goal) - Math.abs(ITEMS[b].base - goal))[ri(0, 2)];
    S.c = { ...base, t: 'swap', it: makeItem(id), give: give.uid, say: say('swap') };
  } else if (!S.first && R() < .1) {
    let id; do id = randomId(); while (isBig({ id }));
    const it = makeItem(id), min = nice((90 + S.day * 4.5) * rnd(.7, 1.3));
    S.c = { ...base, t: 'sell', box: true, it, min, ask: nice(min * rnd(1.2, 1.7)), say: say('box') };
  } else {
    const it = makeItem(S.first ? 'gettoblaster' : randomId());
    if (S.first) { it.fake = it.stolen = false; it.cond = 2; p.type = 'aardig'; base.pat = 6; }
    const pawn = !S.first && R() < .25, idea = looks(it) * rnd(.4, .72) * T.seller * (it.stolen ? .6 : 1) * (1 - kracht('piraat') / 100) * (1 - plus('koop'));
    if (pawn) { it.stolen = false; }
    const min = nice(idea * (pawn ? .65 : 1));
    S.c = { ...base, t: pawn ? 'pawn' : 'sell', it, min, ask: nice(min * rnd(1.25, 1.9)), days: ri(3, 5), say: say(pawn ? 'pawn' : 'sell') };
    S.first = false;
  }
}
/** Een auto bekijk je buiten: pas als je bent meegelopen begint het bieden. */
const buitenKlant = c => !!c && c.t !== 'cop' && !c.box && isBig(c.it || c.sold || S.stock.find(i => i.uid === c.uid) || { id: 'ring' }), moetMee = c => buitenKlant(c) && !c.mee && !c.done;
const cItem = () => S.c.it || S.stock.find(i => i.uid === S.c.uid);
function tire(n) { const c = S.c; c.pat -= n; c.mood = n > 1 ? 0 : c.pat <= 2 ? 0 : 1; if (c.pat <= 0) { c.done = 'gone'; c.mood = 0; c.say = say('gone'); } }
function end(kind, line) { if (kind === 'deal' && plus('vrolijk')) rep(1); if (kind === 'deal' && R() * 100 < kracht('koala')) rep(1); S.c.done = kind; S.c.mood = kind === 'deal' ? 2 : 0; S.c.say = line; }
/** Goed kijken: staat zichtbaar, scherpere schatting, en soms val je over een vervalsing. */
function loupe(it) {
  const d = D(it); it.insp = true;
  if (it.fake && R() < .35 + .09 * level(d.cat) + .08 * S.up.loep) { it.knownFake = true; return tl('De details kloppen niet. Dit is een vervalsing!'); }
  return d.fake ? tl('Je ziet niets verdachts, maar helemaal zeker weet je het niet.') : tl('Eerlijk spul, hier maakt niemand een kopie van.');
}
/** Loep: laat staat zien, verkleint de marge en ontmaskert soms een vervalsing. */
function inspect() {
  const c = S.c, it = cItem(); if (it.insp) return;
  c.note = loupe(it);
  tire(1);
}
/** Schudden aan een gesloten kist verraadt alleen de soort. */
function shake() {
  const c = S.c; if (c.shook) return; c.shook = true;
  c.note = ({ spul: tl('Het rammelt gewoontjes.'), elektro: tl('Je hoort losse draadjes.'), muziek: tl('Er klinkt een zachte toon!'), sieraad: tl('Iets kleins tikt tegen het hout.'), antiek: tl('Het ruikt naar oud hout en stof.'), kunst: tl('Er schuift iets in vloeipapier.'), artefact: tl('Zand loopt uit een kier. Spannend...'), kaart: tl('Er ritselt papier.'), schilderij: tl('Je voelt een zware lijst schuiven.'), gereed: tl('Iets zwaars van metaal schuift heen en weer.'), horloge: tl('Tik. Tik. Tik.'), munt: tl('Rinkel de kinkel!'), wapen: tl('Lang, zwaar en van ijzer.'), legende: tl('Je krijgt kippenvel en weet niet waarom.'), speel: tl('Er piept iets. Zachtjes.'), sport: tl('Het ruikt naar oud zweet en overwinning.'), film: tl('Er plakt nog tape van een filmset op.'), mode: tl('Je voelt zachte stof en een harde gesp.'), drank: tl('Klok, klok, klok.'), ruimte: tl('Het weegt minder dan je dacht.'), boek: tl('Het ruikt naar een oude bibliotheek.'), fossiel: tl('Een steen. Of toch niet?') })[D(c.it).cat];
  tire(1);
}
/** Een slotenmaker maakt de kist open. Dat kost geld, maar dan weet je wat je koopt. De klant blijft bij zijn prijs. */
const peepCost = () => nice(Math.max(15, S.c.ask * .15));
function peep() {
  const c = S.c; if (!c || !c.box || c.done) return; const k = peepCost(); if (S.cash < k) return;
  S.cash -= k; S.today.out += k; c.box = false; c.last = null;
  c.note = `${tl`Erin zit: ${D(c.it).n}.`} ${loupe(c.it)}`; return true;
}
function swap() {
  const c = S.c; if (c.done) return; const g = S.stock.find(i => i.uid === c.give);
  c.it.paid = g.paid; S.stock = S.stock.filter(i => i !== g); reveal(c.it); S.stock.push(c.it); c.gave = D(g).n; learn(D(c.it).cat); c.diff = worth(c.it) - worth(g); end('deal', say('yes'));
}
function askOrigin() {
  const c = S.c; if (c.asked) return;
  c.asked = true; const shady = c.it.stolen ? R() < .8 : R() < .1;
  c.say = say(shady ? 'shady' : 'honest'); c.shady = shady;
  c.note = shady ? tl('Dat klinkt niet zuiver. Misschien is het gestolen.') : tl('Klinkt als een eerlijk verhaal.');
  const line = c.say; tire(1); if (!c.done) c.say = line;
}
const expertCost = it => ({ spul: 15, elektro: 25, muziek: 40, sieraad: 45, antiek: 40, kunst: 60, artefact: 90, opgraving: 120, kaart: 20, schilderij: 80, vlieg: 100, gereed: 15, horloge: 70, munt: 50, wapen: 60, bagage: 15, legende: 400, auto: 90, speel: 20, sport: 25, film: 70, mode: 40, drank: 40, ruimte: 80, boek: 45, fossiel: 70, stad: 50, zee: 60, wonder: 2500 })[D(it).cat];
const expertFee = it => hired('expert') ? 0 : expertCost(it);
function expert(it) {
  const cost = expertFee(it); if (it.exp || S.cash < cost) return;
  S.cash -= cost; S.today.out += cost; it.exp = it.insp = true; if (it.fake) it.knownFake = true;
  learn(D(it).cat);
  return it.fake ? tl('De expert schudt het hoofd: dit is nep.') : tl('De expert knikt: dit is echt.');
}
function acquire(price) {
  const c = S.c, it = c.it;
  S.cash -= price; S.today.out += price; it.paid = price; learn(D(it).cat);
  if (c.t === 'pawn') { S.pawns.push({ it, loan: price, back: nice(price * (1 + interest())), due: S.day + c.days, name: c.p.name, at: S.at, risk: Math.min(.75, .15 + .5 * price / looks(it)) }); rep(1); }
  else { reveal(it); S.stock.push(it); S.stat.bought++; rep(1); }
  end('deal', c.t === 'pawn' ? tl`Dank je! Over ${c.days} dagen kom ik terug.` : say('yes'));
}
const interest = () => (INTEREST[S.up.kluis] + kracht('sneeuw') + plus('rente')) / 100;
const canTake = () => !S.c.it || S.c.t === 'pawn' || (isBig(S.c.it) ? canShow(S.c.it) : D(S.c.it).card || bulky() < storeCap());
/** Bod van de speler op iets wat een klant verkoopt of beleent. */
function offer(n) {
  const c = S.c; if (c.done || n > S.cash || !canTake()) return;
  if (n >= c.min) return acquire(Math.min(n, c.ask));
  if (n < c.min * .55) { c.say = say('low'); if (c.p.type === 'trots') tire(3); else tire(2); }
  else { c.ask = Math.max(c.min, nice(c.ask - (c.ask - c.min) * rnd(.3, .6))); c.say = say('counter'); tire(1); }
  c.last = n;
}
function sellTo(price, honest) {
  const c = S.c, it = cItem();
  S.cash += price; S.today.in += price; S.stock = S.stock.filter(i => i !== it); learn(D(it).cat);
  const win = price - it.paid; S.stat.sold++; S.stat.profit += win; if (win > S.stat.best) { S.stat.best = win; S.stat.bestN = D(it).n; }
  c.sold = it; c.win = win; rep(1);
  if (it.fake && !honest && R() < .5) S.later.push({ k: 'refund', n: D(it).n, price, name: c.p.name });
  end('deal', say('yes'));
}
/** Vraagprijs van de speler aan een koper. */
function price(n) {
  const c = S.c; if (c.done) return;
  if (c.spots && !c.honest) { rep(-4); cItem().knownFake = true; return end('gone', tl('Wacht eens. Dit is een vervalsing! Ik vertel het aan iedereen.')); }
  if (n <= c.max) return sellTo(Math.max(n, c.bid), c.honest);
  if (n > c.max * 1.6) { c.say = say('high'); tire(2); }
  else { c.bid = Math.min(c.max, nice(c.bid + (c.max - c.bid) * rnd(.35, .65))); c.say = say('raise'); tire(1); }
  c.last = n;
}
function confess() {
  const c = S.c; c.honest = true; rep(3); c.max = nice(c.max * .16); c.bid = nice(c.max * .7); c.say = tl('Een kopie? Fijn dat je eerlijk bent. Voor een klein prijsje wil ik hem wel.'); c.last = null;
}
function police() {
  const c = S.c;
  if (c.it.stolen) { const r = nice(60 + c.it.v * .05); S.cash += r; S.today.in += r; rep(6); c.note = tl`De politie bedankt je met ${eur(r)} tipgeld.`; end('gone', tl('Wat?! Ik ben hier weg!')); }
  else { rep(-6); c.note = tl('Vals alarm. Het verhaal klopte, en de klant is woedend.'); end('gone', tl('Schandalig! Hier kom ik nooit meer.')); }
}
const refuse = () => { S.c.done = 'gone'; S.c.mood = 1; S.c.say = tl('Jammer. Dan niet. Fijne dag!'); };
const repairCost = it => Math.round(CATS[D(it).cat].repair * (1 - REPAIR[S.up.bank] / 100) * (hired('klus') ? .5 : 1) * (1 - kracht('chinchilla') / 100));
const repairsLeft = () => S.up.bank + 1 + (hired('klus') ? 3 : 0) + plus('herstel') - S.repairs;
function repair(it) { const k = repairCost(it); if (it.cond > 2 || S.cash < k || repairsLeft() < 1) return; S.cash -= k; S.today.out += k; it.paid += k; it.cond++; S.repairs++; learn(D(it).cat); return true; }
function auction(it) { S.stock = S.stock.filter(i => i !== it); S.later.push({ k: 'auction', it }); }
function toMuseum(it) {
  if (it.fake) { it.knownFake = true; it.insp = true; rep(-3); return false; }
  S.stock = S.stock.filter(i => i !== it); S.museum.push(it.id); rep(5); return true;
}
function deliver(it) {
  if (it.fake) { it.knownFake = true; rep(-5); S.order = null; return false; }
  S.cash += S.order.pay; S.today.in += S.order.pay; S.stat.sold++; S.stat.profit += S.order.pay - it.paid; S.stock = S.stock.filter(i => i !== it); S.order = null; rep(4); return true;
}
/** Hoe ver je een ruimte kunt uitbouwen hangt af van het niveau van je eerste winkel; vanaf niveau 6 kan alles. */
const ruimte = (k, pand = S.pand) => ROOMS.includes(k) ? Math.min(UPS[k].cost.length, Math.ceil(UPS[k].cost.length * (pand + 2) / 7)) : UPS[k].cost.length;
const locked = k => S.up[k] >= ruimte(k), nivVoor = k => PANDEN.findIndex((_, i) => ruimte(k, i) > S.up[k]) + 1;
function upgrade(k) { const n = UPS[k].cost[S.up[k]], c = n && kost(n); if (n == null || locked(k) || S.cash < c) return; S.cash -= c; S.today.out += c; S.up[k]++; return true; }
function paint(k) { const p = verfPlek(); if (k !== 'eigen' && !S.walls.includes(k)) { const c = WALLS[k].gems; if (S.gems < c) return; S.gems -= c; S.walls.push(k); } if (p === 'thuis') { if (k !== 'eigen') S.wall = k; } else S.verf[p] = k; return true; }
const BOOKS = [200, 450, 900, 2500, 6000, 14000], bookCost = cat => BOOKS[level(cat)];
function book(cat) { const k = bookCost(cat); if (level(cat) >= KNOWMAX || S.cash < k) return; S.cash -= k; S.today.out += k; S.know[cat] = KNOW[level(cat)]; return true; }
function payDebt(n) { n = Math.min(n, S.cash, S.debt); if (n <= 0) return; S.cash -= n; S.debt -= n; if (!S.debt && !S.won) { S.won = true; gem(GEMS.schuld); S.phase = 'won'; } }
/** Elke winkel betaalt elke nacht huur. In een andere stad hangt die af van de stad en van hoe ver je daar verbouwd hebt. */
const STADHUUR = { haven: 40, parijs: 60, tokio: 90, cairo: 120, newyork: 180, londen: 220, berlijn: 260, venetie: 320, istanbul: 380, athene: 450, mumbai: 520, sydney: 600, rio: 700, lasvegas: 850 }, HUURNIV = .35;
const huur = (k = S.at) => Math.round((k === 'thuis' ? Math.min(120, 20 + S.day * 2) + PANDEN[S.pand].rent : STADHUUR[k] * (1 + HUURNIV * niv(k))) * (1 - kracht('schildpad') / 100));
const rent = () => S.stores.reduce((a, k) => a + huur(k), 0);
/** Je eerste winkel betaalt altijd. Is er voor een stad geen geld, dan blijft die huur open en kost dat reputatie; daar ga je niet failliet aan. */
function huurDag(add) {
  let som = huur('thuis'), n = 1; const open = [];
  for (const k of S.stores) if (k !== 'thuis') { if (S.cash >= som + huur(k)) { som += huur(k); n++; } else open.push(k); }
  add(n > 1 ? tl`Huur en stroom voor ${n} winkels` : tl('Huur en stroom'), -som); for (const k of open) { add(tl`De huur in ${STORES[k].city} is niet betaald: er was te weinig geld`); rep(-2); }
}
/** Nacht: huur, veiling, leningen, inbraak, en daarna de krant van morgen. */
/** Na sluitingstijd nog wat klanten binnenlaten kost diamanten. Elke keer op dezelfde dag wordt het duurder. */
const EXTRAKLANT = 3, EXTRAPRIJS = [10, 20, 30];
const extraKeer = () => S.extra && S.extra.d === S.day ? S.extra.n : 0, extraPrijs = () => EXTRAPRIJS[extraKeer()] || null;
function extraKlanten() { const c = extraPrijs(); if (!c || S.left > 0 || S.c || S.phase !== 'open' || S.gems < c) return false; S.gems -= c; S.extra = { d: S.day, n: extraKeer() + 1 }; S.left = EXTRAKLANT; return true; }
function closeDay() {
  const out = [], add = (t, m = 0, k = '', x) => { out.push({ t, m, k, ...x }); S.cash += m; }; // k en x: waar de regel op het bonnetje van een opgraving hoort
  havenOp(); S.c = null; S.auc = null; S.veil = null;
  add(tl('Omzet vandaag'), 0); out[0].m = S.today.in; out.push({ t: tl('Uitgaven vandaag'), m: -S.today.out });
  for (const l of S.later) {
    if (l.k === 'refund') { add(tl`${l.name} ontdekte dat de verkochte ${D2(l.n)} nep was en kreeg het geld terug`, -l.price); rep(-8); S.stat.profit -= l.price; }
    else if (l.it.fake) add(tl`Veiling: ${D(l.it).n} geweigerd, het is een vervalsing. Keuringskosten`, -25);
    else { const m = nice(worth(l.it) * rnd(.55, .95) * (1 + plus('veiling')) * (1 + kracht('papegaai') / 100)); add(tl`Veiling: ${D(l.it).n} verkocht`, m); S.stat.sold++; S.stat.profit += m - l.it.paid; }
  }
  S.later = [];
  for (const k of S.stores) if (k !== S.at) S.boss[k] ? bossDay(k, add) : add(tl`${STORES[k].city} was dicht: er is geen beheerder`, 0, 'winkel', { w: k, dicht: 1 });
  if (S.weg) eigenDag(add);
  const na = out.length; huurDag(add); out.splice(2, 0, ...out.splice(na)); // de huur gaat na de verkoop van je beheerders, maar staat bovenaan
  S.day++;
  S.pawns = S.pawns.filter(p => {
    if (p.due > S.day) return true;
    if (R() > p.risk) { add(tl`${p.name} loste de lening af: ${D(p.it).n}`, p.back); S.stat.profit += p.back - p.loan; }
    else { p.it.paid = p.loan; reveal(p.it); if (p.at && p.at !== S.at) { p.it.by = 1; branch(p.at).stock.push(p.it); } else S.stock.push(p.it); add(tl`${p.name} kwam niet terug. ${D(p.it).n} is nu van jou`); }
    return false;
  });
  if (inside().length && S.day > 4 && R() < BREAKIN[S.up.slot] * (1 - kracht('zwart') / 100) * plus('inbraak', 1)) { if (hired('wacht') && R() < .8) { rep(2); add(tl`${staffName('wacht')} betrapte een inbreker. Alles staat er nog!`); } else { const it = pick(inside()); S.stock = S.stock.filter(i => i !== it); add(tl`Inbraak! Gestolen uit de etalage: ${D(it).n}`); } }
  payroll(add); loansDue(add);
  if (S.order && S.order.due < S.day) { out.push({ t: tl`De bestelling voor ${ITEMS[S.order.id].n} is verlopen`, m: 0 }); S.order = null; }
  if (!S.order && S.day > 2 && R() < .5) { const id = pick(Object.keys(ITEMS).filter(i => ITEMS[i].base < 300 + S.day * 90 && ITEMS[i].base >= 60 && !RARECATS.includes(ITEMS[i].cat))); S.order = { id, pay: nice(ITEMS[id].base * rnd(1.6, 2.1)), due: S.day + 6 }; }
  S.ev = R() < .3 ? EVENTS[0] : pick(EVENTS.slice(1));
  S.left = custMax(); S.repairs = 0; S.today = { in: 0, out: 0 }; S.report = out;
  S.phase = S.cash < -400 || (S.cash < 0 && !S.stock.length && !S.pawns.length && !Object.values(S.branch).some(b => b.stock.length)) ? 'broke' : !S.won && S.debt > 0 && S.day > DEADLINE ? 'late' : 'news';
}
const D2 = n => LANG === 'de' ? n : n.charAt(0).toLocaleLowerCase(LANG) + n.slice(1), low = n => LANG === 'de' ? n : n.toLocaleLowerCase(LANG);
