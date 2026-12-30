// Opgravingen: reis naar een vindplaats en zoek in acht lagen naar schatten. Per laag kies je een gang met een zichtbare, eerlijke kans.
// Terwijl jij weg bent gaat elke dag gewoon door: beheerders, personeel, huur en leningen. Thuis ligt er een bonnetje van al die dagen.
/** kans = basiskans van een gewone gang in laag 1, dagen = hoe lang de reis minstens duurt, met = hoe je reist, beeld = het uitzicht, na = welke plek eerst open moet. */
const SITES = {
  romeins: { n: tl('Romeins veld'), city: tl('het Romeinse veld'), fee: 500, dagen: 2, kans: 76, met: 'auto', beeld: 'romeins', t: tl('Een akker vol zuilen en scherven. Goed om te leren graven.') },
  viking: { n: tl('Vikinggraf'), city: tl('het vikinggraf'), fee: 1800, dagen: 2, kans: 72, met: 'boot', beeld: 'viking', na: 'romeins', t: tl('Onder de heuvel ligt een heel schip. En misschien de kapitein.') },
  stonehenge: { n: 'Stonehenge', city: 'Stonehenge', fee: 3000, dagen: 2, kans: 69, met: 'boot', beeld: 'stonehenge', na: 'viking', t: tl('Boven staan de stenen. Eronder lopen gangen waar niemand van weet.') },
  jungle: { n: tl('Jungletempel'), city: tl('de jungletempel'), fee: 5000, dagen: 3, kans: 66, met: 'vliegtuig', beeld: 'jungle', na: 'viking', t: tl('Lianen, stenen koppen en gangen vol valstrikken.') },
  maya: { n: tl('Maya-tempel'), city: tl('de Maya-tempel'), fee: 9000, dagen: 3, kans: 63, met: 'vliegtuig', beeld: 'maya', na: 'jungle', t: tl('Onder de trappiramide zit een tweede piramide. En daaronder nog een.') },
  egypte: { n: tl('Piramides van Egypte'), city: tl('de piramides'), fee: 13000, dagen: 3, kans: 60, met: 'vliegtuig', beeld: 'cairo', na: 'jungle', t: tl('De farao nam alles mee in zijn graf. Haal jij het eruit?') },
  verzonken: { n: tl('Verzonken stad'), city: tl('de verzonken stad'), fee: 34000, dagen: 4, kans: 55, met: 'boot', beeld: 'verzonken', na: 'egypte', t: tl('Diep onder water, half gezonken en helemaal vergeten.') }
};
const siteVondsten = k => SITELAAG[k].flat();
const etmalen = n => n === 1 ? tl('1 dag') : tl`${n} dagen`;
/** SCHATLAAG is de schatkamer halverwege; wie daar geweest is, mag er de volgende keer beginnen. DAGLAAG: vanaf deze lagen kost het graven een dag extra. */
const LAGEN = 8, SCHATLAAG = 5, DIEPLAAG = 6, DAGLAAG = [3, 6], OPENLAAG = 3, TOUWEN = 3, PECHPLUS = 8, LAAGMIN = 7, TEAMMAX = 2, KUNDEMAX = 5, KUNDEPLUS = 5, LESPRIJS = [400, 1200, 3500, 9000, 20000];
const KUNDE = {
  graven: { n: tl('Graven'), t: tl('Voor ingestorte gangen.'), gang: tl('Ingestorte gang'), mis: tl('De gang stort in!') },
  speuren: { n: tl('Speuren'), t: tl('Voor gangen vol valstrikken.'), gang: tl('Gang met valstrikken'), mis: tl('Een valstrik!') },
  klimmen: { n: tl('Klimmen'), t: tl('Voor diepe schachten.'), gang: tl('Diepe schacht'), mis: tl('Je glijdt weg!') }
};
/** Hoe gevaarlijker de gang, hoe groter de schat: 0 veilig, 1 gewoon, 2 riskant. */
const ZWAAR = [{ n: tl('kleine schat'), p: 9 }, { n: tl('gewone schat'), p: 0 }, { n: tl('grote schat'), p: -12 }];
/** Archeologen huur je per reis in. deel = welk deel van de reissom ze vragen; de rest zegt wat ze doen. */
const ARCHEO = {
  nora: { n: tl('Graafmeester'), nr: 349, deel: .12, soort: 'graven', plus: 12, F: folk('Nora|v|1|1|knot|kastanje|overhemd|#b5894a|#5a4a34|172|1|sjaal'), t: tl('12% meer kans in ingestorte gangen.') },
  idris: { n: tl('Valstrikkenkenner'), nr: 350, deel: .12, soort: 'speuren', plus: 12, F: folk('Idris|m|1|4|kort|zwart|vest|#4a6a4a|#3a3a30|184|1|bril'), t: tl('12% meer kans in gangen met valstrikken.') },
  tove: { n: tl('Klimmer'), nr: 351, deel: .12, soort: 'klimmen', plus: 12, F: folk('Tove|v|0|0|vlechten|lichtblond|sport|#d9694a|#33405f|176|.96|'), t: tl('12% meer kans in diepe schachten.') },
  kofi: { n: tl('Touwmeester'), nr: 352, deel: .16, touw: 1, F: folk('Kofi|m|0|5|kort|zwart|overhemd|#c9a05a|#5a4a34|188|1.06|rugzak'), t: tl('Neemt een extra touw mee. Je mag dus een keer vaker missen.') },
  bram: { n: tl('Scherpe schepper'), nr: 354, deel: .18, dubbel: .3, F: folk('Bram|m|1|1|muts|rood|tuinbroek|#6a5a3a|#d9b98a|180|1.16|baard'), t: tl('Vindt 3 van de 10 keer nog iets extra in dezelfde laag.') },
  ada: { n: tl('Museumkenner'), nr: 353, deel: .2, nieuw: 1, F: folk('Ada|v|2|3|bob|grijs|pak|#5a3a4a|#5a3a4a|166|1|bril'), t: tl('Zoekt altijd eerst naar iets wat nog niet in je album staat.') },
  yara: { n: tl('Kampleider'), nr: 355, deel: .2, dag: 1, F: folk('Yara|v|0|2|golf|zwart|hoodie|#2f8a7a|#3a3a46|169|.94|rugzak'), t: tl('Regelt alles vooraf. Je bent een dag eerder thuis.') },
  linde: { n: tl('Professor'), nr: 356, deel: .28, soort: 'alles', plus: 7, F: folk('Linde|m|2|1|zij|wit|vest|#7a5a34|#3a3a46|178|1.04|bril+snor'), t: tl('Weet van alles iets. 7% meer kans in elke gang.') }
};
for (const k in ARCHEO) ARCHEO[k].F.nr = ARCHEO[k].nr;
/** Uitrusting koop je één keer en geldt voor elke reis daarna. prijs = wat elk niveau kost, per = wat een niveau oplevert. */
const UITRUST = {
  touw: { n: tl('Extra touw'), prijs: [20000, 150000], per: 1, t: tl('Je mag per niveau een keer vaker missen.') },
  lamp: { n: tl('Mijnlampen'), prijs: [2500, 8000, 25000, 70000, 160000], per: 3, t: tl`Per niveau ${3}% meer kans vanaf laag ${SCHATLAAG}.` },
  zeef: { n: tl('Fijne zeef'), prijs: [3500, 12000, 35000, 90000, 200000], per: 6, t: tl`Per niveau ${6}% kans op een extra vondst in dezelfde laag.` },
  kist: { n: tl('Kisten met stro'), prijs: [3000, 10000, 30000, 80000, 180000], per: 12, t: tl`Per niveau ${12}% kans dat een vondst in betere staat is, en dus meer waard.` },
  reis: { n: tl('Reisbureau'), prijs: [1500, 5000, 15000, 40000, 90000], per: 4, t: tl`Per niveau ${4}% korting op elke reis.` },
  tent: { n: tl('Grotere tent'), prijs: [120000], per: 1, t: tl('Er kan een derde archeoloog mee.') }
};
const uitNiv = k => (graaf().uit || {})[k] || 0, uitPlus = k => uitNiv(k) * UITRUST[k].per;
function koopUit(k) { const G = graaf(), n = uitNiv(k), c = UITRUST[k].prijs[n]; if (c == null || G.run || S.cash < c) return; S.cash -= c; S.today.out += c; (G.uit = G.uit || {})[k] = n + 1; return true; }
const teamMax = () => TEAMMAX + uitPlus('tent'), reisSom = k => nice(SITES[k].fee * (1 - uitPlus('reis') / 100));
const archPrijs = (k, site) => nice(Math.max(60, reisSom(site) * ARCHEO[k].deel)), teamPrijs = (team, site) => team.reduce((a, k) => a + archPrijs(k, site), 0);
function graaf() {
  const G = S.graaf = S.graaf || { kunde: { graven: 0, speuren: 0, klimmen: 0 }, les: 0, run: null, best: {}, top: {}, keer: 0 };
  if (!G.stat) { G.stat = { n: 0, p: 0, ok: 0 }; G.diep = {}; if (G.run) Object.assign(G.run, { team: [], pech: 0, van: S.day, kas: S.cash + SITES[G.run.site].fee, kost: 0 }); }
  return G;
}
const siteOpen = k => isVrij('g:' + k);
/** De kans die op een gang staat. Precies dit getal wordt gebruikt bij het trekken; elke misser maakt de volgende gang makkelijker. */
const graafKans = (site, laag, zwaar, soort, team = [], pech = 0) => Math.max(10, Math.min(95, SITES[site].kans - LAAGMIN * (laag - 1) + (laag >= SCHATLAAG ? uitPlus('lamp') : 0) + ZWAAR[zwaar].p + KUNDEPLUS * graaf().kunde[soort] + PECHPLUS * pech + team.reduce((a, k) => a + (['alles', soort].includes(ARCHEO[k].soort) ? ARCHEO[k].plus : 0), 0)));
/** Na een misser lukt de veilige gang altijd: zo gaat het nooit twee keer achter elkaar mis, tenzij je zelf voor meer risico kiest. */
const gangKans = (site, laag, z, soort, team, pech) => pech && !z ? 100 : graafKans(site, laag, z, soort, team, pech);
/** Drie gangen: altijd een veilige, een gewone en een riskante, in een willekeurige volgorde en elk van een andere soort. */
function graafGangen(site, laag, team, pech) { const s = Object.keys(KUNDE).sort(() => R() - .5); return [0, 1, 2].sort(() => R() - .5).map((z, i) => ({ z, soort: s[i], p: gangKans(site, laag, z, s[i], team, pech) })); }
/** De echte kans om elke laag te halen als je steeds de veiligste gang neemt: alle mogelijke gangen en missers doorgerekend. */
function kansDiep(site, begin, team) {
  const K = Object.keys(KUNDE), rij = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], beste = (l, m) => rij.reduce((a, q) => a + Math.max(...q.map((s, z) => gangKans(site, l, z, K[s], team, m))), 0) / 600;
  let staat = [1]; const touw = graafTouw(team), uit = {}; // staat[m] = kans dat je hier bent met m gebroken touwen
  for (let l = begin; l <= LAGEN; l++) { const na = []; for (let m = 0; m < touw; m++) { let hier = staat[m] || 0; for (let q = m, pech = 0; q < touw; q++, pech++) { const p = beste(l, pech); na[q] = (na[q] || 0) + hier * p; hier *= 1 - p; } } staat = na; uit[l] = na.reduce((a, b) => a + b, 0); }
  return uit;
}
const graafTouw = team => TOUWEN + uitPlus('touw') + team.reduce((a, k) => a + (ARCHEO[k].touw || 0), 0);
/** Hoeveel dagen je weg bent als je tot deze laag graaft. */
const graafDagen = (site, laag, team = []) => Math.max(1, SITES[site].dagen + DAGLAAG.filter(l => laag >= l).length - team.filter(k => ARCHEO[k].dag).length);
function train(k) { const G = graaf(), l = G.kunde[k]; if (l >= KUNDEMAX || G.les >= S.day || S.cash < LESPRIJS[l]) return; S.cash -= LESPRIJS[l]; S.today.out += LESPRIJS[l]; G.kunde[k]++; G.les = S.day; return true; }
const graafMag = () => S.phase === 'open' && !S.auc && !(S.c && !S.c.done);
function graafStart(k, team = [], begin = 1) {
  const G = graaf(), P = SITES[k]; if (G.run || !P || !siteOpen(k) || !graafMag() || team.length > teamMax()) return;
  if (begin !== 1 && !(begin === SCHATLAAG && (G.best[k] || 0) >= SCHATLAAG)) return; const loon = teamPrijs(team, k), kas = S.cash, som = reisSom(k); if (S.cash < som + loon || !weekMag('graaf')) return;
  weekTel('graaf');  S.cash -= som + loon; S.today.out += som + loon; S.c = null; G.keer++;
  G.run = { site: k, som, laag: begin, touw: graafTouw(team), tas: [], team, pech: 0, van: S.day, kas, kost: loon, gang: graafGangen(k, begin, team, 0), stap: 'kies' }; return true;
}
function graafVondst(id) { const it = makeItem(id); if (it.cond < CONDS.length - 1 && R() * 100 < uitPlus('kist')) it.cond++; it.fake = it.stolen = false; it.insp = true; return it; }
/** Pakt iets uit een laag: nooit twee keer hetzelfde op één reis, en het liefst iets wat nog niet in je album staat. */
function graafPak(r, laag) {
  const mee = new Set(r.tas.map(i => i.id)), vrij = l => SITELAAG[r.site][l - 1].filter(i => !mee.has(i)); let l = laag, V = vrij(l); while (!V.length && l > 1) V = vrij(--l); if (!V.length) V = SITELAAG[r.site][laag - 1];
  const nieuw = V.filter(i => !S.album[i]), it = graafVondst(pick(nieuw.length && (r.team.some(k => ARCHEO[k].nieuw) || R() < .75) ? nieuw : V)); r.tas.push(it); return it;
}
/** Kiest een gang. De uitslag ligt meteen vast, zodat opnieuw laden niets verandert. Een misser kost een touw; wat je al vond, blijft van jou. */
function graafKies(i) {
  const G = graaf(), r = G.run, g = r && r.stap === 'kies' && r.gang[i]; if (!g) return; r.keus = i; r.extra = r.gem = null; G.stat.n++; G.stat.p += g.p;
  if (R() * 100 < g.p) {
    G.stat.ok++; r.pech = 0; G.best[r.site] = Math.max(G.best[r.site] || 0, r.laag); const kamer = r.laag === SCHATLAAG || r.laag === LAGEN;
    // klein = deze laag of een laag hoger, groot = een laag dieper; in een schatkamer levert de grote schat iets extra op
    const laag = kamer ? r.laag : g.z === 0 && R() < .5 ? Math.max(1, r.laag - 1) : g.z === 2 && r.laag + 1 !== SCHATLAAG && r.laag + 1 !== LAGEN ? r.laag + 1 : r.laag, it = graafPak(r, laag);
    if (g.z === 2 && laag === r.laag || r.team.some(k => R() < (ARCHEO[k].dubbel || 0)) || R() * 100 < uitPlus('zeef')) r.extra = graafPak(r, Math.max(1, r.laag - (kamer ? 1 : 0))).uid;
    r.nieuw = it.uid; r.stap = kamer ? 'schat' : 'vondst'; r.schoon = 0;
    const T = r.laag === LAGEN ? G.diep : G.top; if (kamer && !T[r.site]) { T[r.site] = S.day; r.gem = GEMS.graf; gem(GEMS.graf); }
  } else { r.touw--; r.pech++; r.nieuw = null; r.stap = 'mis'; }
  return r.stap;
}
function graafVerder() { const r = graaf().run; if (!r || !r.touw || !['vondst', 'schat', 'mis'].includes(r.stap) || r.stap !== 'mis' && r.laag >= LAGEN) return; if (r.stap !== 'mis') r.laag++; r.gang = graafGangen(r.site, r.laag, r.team, r.pech); r.stap = 'kies'; r.keus = r.nieuw = null; return true; }
/** Naar huis: de vondsten gaan mee en elke dag dat je weg was wordt afgesloten, met alles wat er die dag in je winkels gebeurde. */
function graafThuis() {
  const G = graaf(), r = G.run; if (!r) return; if (!r.tas.length) graafPak(r, 1); // nooit met lege handen
  const fee = r.som ?? SITES[r.site].fee, n = r.tas.length, dagen = [], som = r.tas.reduce((a, i) => a + worth(i), 0), N = graafDagen(r.site, r.laag, r.team); G.run = null;
  const bonus = S.cash; for (const it of r.tas) { it.paid = Math.round((fee + r.kost) / n); it.exp = true; reveal(it); S.stock.push(it); learn('opgraving'); } S.stat.bought += n; G.bon = { bonus: S.cash - bonus };
  S.weg = 1; for (let d = 0; d < N; d++) { const voor = S.cash; closeDay(); const l = S.report.slice(2), extra = S.cash - voor - l.reduce((a, x) => a + x.m, 0); if (Math.abs(extra) > .01) l.push({ t: tl('Bonus voor je album'), m: extra }); dagen.push(l); if (S.phase !== 'news') break; } delete S.weg;
  Object.assign(G.bon, { site: r.site, laag: r.laag, van: r.van, dagen, fee, team: r.team.map(k => [k, archPrijs(k, r.site)]), n, som: nice(som), kas: r.kas, thuis: S.cash }); G.nieuwBon = S.phase === 'news';
  return { site: r.site, ids: r.tas.map(i => i.uid), paid: fee + r.kost };
}
/* ---------- het bonnetje ---------- */
const bonRij = (t, m, klein = '') => `<div><dt>${t}${klein ? `<small>${klein}</small>` : ''}</dt><dd class="${m < 0 ? 'badt' : ''}">${m ? eur(m) : ''}</dd></div>`;
/** Alles wat er gebeurde terwijl jij weg was: de reis, elke winkel, elk loon, en onderaan elke dag apart. */
function bonHtml(B) {
  const alles = B.dagen.flat(), winkels = new Map(), los = soort => { const M = new Map(); alles.filter(soort).forEach(x => { const o = M.get(x.t) || { m: 0, n: 0 }; o.m += x.m; o.n++; M.set(x.t, o); }); return [...M].map(([t, o]) => bonRij(t + (o.n > 1 && o.m ? ` × ${o.n}` : ''), o.m)).join(''); };
  for (const x of alles) if (x.k === 'winkel') { const o = winkels.get(x.w) || { m: 0, b: 0, s: 0, dicht: 0, wie: new Set() }; o.m += x.m; o.b += x.b || 0; o.s += x.s || 0; if (x.dicht) o.dicht++; else o.wie.add(x.wie); winkels.set(x.w, o); }
  const lonen = los(x => x.k === 'loon'), rest = los(x => !['winkel', 'loon', 'let'].includes(x.k)), totaal = B.thuis - B.kas, N = B.dagen.length;
  return `<div class="bon"><header><b>${esc(myShop())}</b><span>${tl`Opgraving: ${SITES[B.site].n}`}</span><span>${N > 1 ? tl`Dag ${B.van} tot en met ${B.van + N - 1}: ${etmalen(N)} weg` : tl`Dag ${B.van}: ${etmalen(1)} weg`}</span></header>
  <h3>${tl`Jouw reis`}</h3><dl>${bonRij(tl('Reissom'), -B.fee)}${B.team.map(([k, m]) => bonRij(`${ARCHEO[k].F.name}, ${low(ARCHEO[k].n)}`, -m)).join('')}${B.bonus ? bonRij(tl('Bonus voor je album'), B.bonus) : ''}</dl><p>${tl`Tot laag ${B.laag} gegraven. ${B.n} vondsten mee, samen ongeveer ${eur(B.som)} waard.`}</p>
  <h3>${tl`Jouw winkels`}</h3><dl>${[...winkels].map(([w, o]) => bonRij(esc(storeName(w)), o.m, o.wie.size ? `${esc([...o.wie].join(', '))}: ${tl`${o.b} gekocht, ${o.s} verkocht`}${o.dicht ? `. ${tl`${etmalen(o.dicht)} dicht`}` : ''}` : tl`${etmalen(o.dicht)} dicht, er was niemand`)).join('')}</dl>
  ${[...winkels.values()].some(o => o.m < 0) ? `<p>${tl`Een min betekent: meer ingekocht dan verkocht. Die spullen liggen nog in de winkel.`}</p>` : ''}
  <h3>${tl`Medewerkers`}</h3>${lonen ? `<dl>${lonen}</dl>` : `<p>${tl`Er viel geen loondag in deze dagen.`}</p>`}
  <h3>${tl`Vaste lasten en de rest`}</h3><dl>${rest}</dl>
  <dl class="tot">${bonRij(tl('Kas bij vertrek'), B.kas)}${bonRij(tl('Totaal van dit bonnetje'), totaal)}${bonRij(tl('Kas bij thuiskomst'), B.thuis)}</dl>
  <details><summary>${tl`Bekijk het per dag`}</summary>${B.dagen.map((d, i) => { const m = d.reduce((a, x) => a + x.m, 0); return `<h3>${tl`Dag ${B.van + i}`}<span class="${m < 0 ? 'badt' : ''}">${eur(m)}</span></h3><dl>${d.map(x => bonRij(x.t, x.m)).join('')}</dl>`; }).join('')}</details></div>`;
}
/* ---------- beeld ---------- */
const GANGX = [66, 200, 334], kansKleur = p => p >= 65 ? 'goed' : p >= 40 ? 'midden' : 'slecht';
const SOORTICON = { graven: 'M4 20L14 10M12 4L20 12L17 15L9 7ZM3 21L6 18', speuren: 'M10 4A6 6 0 1 0 10 16A6 6 0 1 0 10 4M14.5 14.5L21 21', klimmen: 'M8 2V22M16 2V22M8 6H16M8 12H16M8 18H16' };
const UITICON = { touw: 'M12 4A7 7 0 1 0 12 18A7 7 0 1 0 12 4M12 8A3 3 0 1 0 12 14A3 3 0 1 0 12 8M17 16L21 21', lamp: 'M9 3H15M12 3V6M7 9L9 6H15L17 9V17H7ZM6 21H18M12 10V14', zeef: 'M3 8H21L18 15H6ZM8 8V15M12 8V15M16 8V15M8 19V20M12 18V21M16 19V20', kist: 'M3 9H21V20H3ZM3 14H21M7 9L9 4M12 9V4M17 9L15 4', reis: 'M3 7L9 4L15 7L21 4V17L15 20L9 17L3 20ZM9 4V17M15 7V20', tent: 'M12 4L22 20H2ZM12 11L16 20H8Z' };
const uitIcon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${UITICON[k]}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const soortIcon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SOORTICON[k]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const siteBeeld = (k, cls = '') => { const P = SITES[k]; return `<svg viewBox="60 10 300 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"${cls}><defs><linearGradient id="gl-${k}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${GRAAFLUCHT[k][0]}"/><stop offset="1" stop-color="${GRAAFLUCHT[k][1]}"/></linearGradient></defs><rect width="420" height="420" fill="url(#gl-${k})"/><image href="img/uit-${P.beeld}.webp" x="-60" y="-47" width="520" height="357" preserveAspectRatio="none"/></svg>`; };
const GRAAFLUCHT = { romeins: ['#8fc4e8', '#f4e3c4'], viking: ['#7f9cb4', '#dfe6e4'], jungle: ['#7cc0b0', '#eef0c4'], stonehenge: ['#7f9fc8', '#ffd9a8'], maya: ['#6fb8e0', '#ffe6b4'], egypte: ['#79bfe6', '#ffe2ae'], verzonken: ['#0e4a6e', '#4fb0bc'] };
const graafPop = x => `<g id="graver" class="graver" style="--dx:0px"><g transform="translate(${x - 210 * .16} ${319 - 1240 * .16}) scale(.16)"><ellipse cx="200" cy="1236" rx="185" ry="24" fill="#000" opacity=".38"/>${ikLagen(S.ik, true, true)}</g></g>`;
function graafSvg() {
  const r = graaf().run, zaal = r.stap === 'schat', it = r.nieuw && r.tas.find(i => i.uid === r.nieuw);
  const vb = r.stap === 'vondst' ? `${Math.max(12, Math.min(388 - 210, GANGX[r.keus] - 105))} 146 210 182` : '12 4 376 322';
  return `<svg class="scene" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${SITES[r.site].n}"><defs>${soft}<radialGradient id="glans"><stop stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>${DARK}${shot((zaal ? 'schat-' : r.laag >= DIEPLAAG ? 'diep-' : 'gang-') + r.site)}
    ${zaal ? `<circle class="glans" cx="200" cy="160" r="96" fill="url(#glans)"/><svg x="150" y="104" width="100" height="100" viewBox="-6 -6 112 112">${ITEMS[it.id].art}</svg>${graafPop(92)}` : r.stap === 'vondst' ? '' : `${r.gang.map((g, i) => `<g class="poort ${kansKleur(g.p)}" data-a="graafkies" data-v="${i}"><rect x="${GANGX[i] - 46}" y="96" width="92" height="196" fill="transparent"/><rect x="${GANGX[i] - 27}" y="72" width="54" height="25" rx="8"/><text x="${GANGX[i]}" y="90" text-anchor="middle">${g.p}%</text></g>`).join('')}${graafPop(133)}`}</svg>`;
}
const graafTas = r => `<div class="buit">${r.tas.filter(i => i.uid !== r.nieuw && i.uid !== r.extra || r.schoon).map(i => `<span title="${D(i).n}">${pic(i.id)}</span>`).join('') || `<em>${tl`Je tas is nog leeg.`}</em>`}</div>`;
const kopKlein = F => `<svg class="archkop" viewBox="112 40 176 176" role="img" aria-label="${F.name}">${face({ F }, 2)}</svg>`, archKop = k => kopKlein(ARCHEO[k].F);
function graafScherm() {
  const r = graaf().run, P = SITES[r.site], it = r.nieuw && r.tas.find(i => i.uid === r.nieuw), ex = r.extra && r.tas.find(i => i.uid === r.extra), som = r.tas.reduce((a, i) => a + worth(i), 0), kamer = r.laag === SCHATLAAG || r.laag === LAGEN, nu = graafDagen(r.site, r.laag, r.team);
  const stand = `<div class="title"><h2>${P.n}</h2><span class="lotnr">${tl`laag ${r.laag} van ${LAGEN}`}</span></div><div class="diepte" aria-hidden="true">${Array.from({ length: LAGEN }, (_, i) => `<i class="${i + 1 < r.laag || i + 1 === r.laag && ['vondst', 'schat'].includes(r.stap) ? 'f' : i + 1 === r.laag ? 'nu' : ''}">${i + 1 === LAGEN || i + 1 === SCHATLAAG ? '★' : i + 1}</i>`).join('')}</div><p class="standje">${r.team.map(archKop).join('')}<span>${tl`Touwen`}: <b>${r.touw}</b></span><span>${tl`Weg`}: <b>${etmalen(nu)}</b></span></p>`;
  const huis = c => btn('graafhuis', r.tas.length ? tl`Naar huis met ${eur(nice(som))} aan vondsten` : tl('Naar huis'), { c: c + ' wide' });
  const erbij = r.laag < LAGEN ? graafDagen(r.site, r.laag + 1, r.team) - nu : 0, dieper = erbij ? tl`Dieper, naar laag ${r.laag + 1} (1 dag extra)` : tl`Dieper, naar laag ${r.laag + 1}`;
  let t = '', k = '';
  if (r.stap === 'kies') { t = `<p class="info">${kamer ? r.laag === LAGEN ? tl('De allerlaatste kamer. Wat hier ligt, ligt nergens anders ter wereld.') : tl('Achter deze gangen ligt de schatkamer. Kies goed!') : tl('Kies een gang. Mislukt het, dan kost dat een touw. Je vondsten houd je altijd.')}${r.pech ? ` <b>${tl('Je leert van je misser: één gang lukt nu zeker.')}</b>` : ''}</p>`; k = `<div class="gangen">${r.gang.map((g, i) => btn('graafkies', `${soortIcon(g.soort)}<b>${KUNDE[g.soort].gang}</b><strong>${g.p}%</strong><small>${kamer ? g.z === 2 ? tl('topstuk en iets extra') : tl('topstuk') : ZWAAR[g.z].n}</small>`, { v: i, c: kansKleur(g.p) })).join('')}</div>${huis('alt')}`; }
  else if (r.stap === 'mis') { const g = r.gang[r.keus]; t = `<p class="info"><b>${KUNDE[g.soort].mis}</b> ${tl('Je verliest een touw. Je vondsten zijn veilig.')} ${r.touw ? tl('Eén van de volgende gangen lukt zeker.') : tl('Je touwen zijn op. Je moet terug.')}</p>`; k = (r.touw ? btn('graafdoor', tl('Probeer een andere gang'), { c: 'main wide' }) : '') + huis(r.touw ? 'alt' : 'main'); }
  else { t = r.schoon ? `<p class="info"><b>${D(it).n}.</b> ${INFO[it.id]}</p><p class="uniek">${tl`Alleen hier, in laag ${VONDSTPLEK[it.id][1]}. Nooit in een winkel te koop.`}</p><div class="cards"><div class="ask"><span>${tl`Waard`}</span><b>${eur(worth(it))}</b></div><div class="est"><span>${tl`Zeldzaam`}</span><b class="small">${RARE[rarity(it.id)].n}</b></div></div>${ex ? `<p class="info extra">${pic(ex.id)}<span>${tl`En je vond er nog iets bij: ${D(ex).n}, ${eur(worth(ex))}.`}</span></p>` : ''}${r.gem ? `<p class="info">${GEM} ${r.laag === LAGEN ? tl`Eerste keer het diepste punt gehaald: ${r.gem} diamanten!` : tl`Eerste keer de schatkamer gehaald: ${r.gem} diamanten!`}</p>` : ''}` : `<p class="info">${tl('Er ligt iets onder het zand. Veeg het schoon met je vinger.')}</p>`;
    k = r.schoon ? (r.laag < LAGEN ? btn('graafdoor', dieper, { c: 'main wide' }) : '') + huis(r.laag < LAGEN ? 'alt' : 'main') : btn('graafveeg', tl('Blaas het zand weg'), { c: 'alt wide' }); }
  return `<section class="stage graafstage ${r.stap}" id="gstage">${graafSvg()}${['vondst', 'schat'].includes(r.stap) && (r.stap === 'vondst' || !r.schoon) ? `<div class="zandbak${r.schoon ? ' schoon' : ''}" id="zandbak">${pic(it.id)}${r.schoon ? '' : '<canvas id="zand" width="300" height="300"></canvas>'}</div>` : ''}<div id="stamp"></div></section><section class="panel graafpaneel">${stand}${t}${graafTas(r)}${k}</section>`;
}
/** Zand over de vondst: vegen haalt het weg, en als het meeste weg is, ligt hij bloot. */
function zandKlaar() {
  const c = $('zand'); if (!c) return; const x = c.getContext('2d'), r = graaf().run, [a, b] = { romeins: ['#a9814f', '#7d5a34'], viking: ['#6b5a42', '#4a3c2a'], stonehenge: ['#8a8468', '#5a5640'], maya: ['#b5a684', '#7a6c4e'], jungle: ['#6f6a3c', '#4a4a28'], egypte: ['#dcb676', '#b98a4a'], verzonken: ['#9fb0a0', '#6a8078'] }[r.site];
  const g = x.createRadialGradient(150, 140, 20, 150, 150, 170); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); for (let i = 0; i <= 40; i++) { const h = i / 40 * 6.2832, s = 134 + 12 * Math.sin(i * 2.3) + 6 * Math.sin(i * 5.1); x.lineTo(150 + s * Math.cos(h), 152 + s * Math.sin(h)); } x.fill();
  for (let i = 0; i < 2600; i++) { const h = Math.random() * 6.2832, s = Math.sqrt(Math.random()) * 134; x.fillStyle = Math.random() < .5 ? '#ffffff30' : '#2a180830'; const d = 1 + Math.random() * 3.4; x.fillRect(150 + s * Math.cos(h), 152 + s * Math.sin(h), d, d); }
  let vorig = null, tik = 0; const heel = x.getImageData(0, 0, 300, 300).data, telAlles = d => { let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 60) n++; return n; }, begin = telAlles(heel);
  const veeg = e => { const q = c.getBoundingClientRect(), p = [(e.clientX - q.x) / q.width * 300, (e.clientY - q.y) / q.height * 300]; x.globalCompositeOperation = 'destination-out'; x.lineWidth = 58; x.lineCap = 'round'; x.beginPath(); x.moveTo(...(vorig || p)); x.lineTo(p[0] + .1, p[1]); x.stroke(); vorig = p; if (++tik % 7 === 1) { speel('stap1', { v: .12, toon: 1.6 }); buzz(6); } if (tik % 5 === 0 && telAlles(x.getImageData(0, 0, 300, 300).data) < begin * .42) graafSchoon(); };
  c.onpointerdown = e => { e.preventDefault(); c.setPointerCapture(e.pointerId); vorig = null; veeg(e); }; c.onpointermove = e => { if (e.buttons) veeg(e); }; c.onpointerup = c.onpointercancel = () => vorig = null;
}
function graafSchoon() { const r = graaf().run; if (!r || !r.nieuw || r.schoon) return; r.schoon = 1; const w = worth(r.tas.find(i => i.uid === r.nieuw)), e = $('zand'); if (e) e.classList.add('weg'); sound('great'); buzz(30); setTimeout(() => { if (graaf().run !== r || !r.schoon) return; if (tab === 'graaf') render(true); confetti(innerWidth / 2, innerHeight * .3, r.stap === 'schat' ? 90 : Math.min(50, 14 + w / 200)); }, calm ? 0 : 420); }
/** Je poppetje loopt de gekozen gang in; daarna zie je hoe het afliep. */
async function graafLoop(i) {
  if (busy) return; const stap = graafKies(i); if (!stap) return; save(); const x = GANGX[i] - 133;
  await slow(calm ? 60 : 1150, () => { const e = $('graver'); document.querySelectorAll('.graafpaneel button').forEach(b => b.disabled = true); if (e) { e.style.setProperty('--dx', x + 'px'); e.classList.add('loopt'); } if (!muted) for (let k = 0; k < 4; k++) speel('stap' + k, { v: .3, over: k * .25 }); }, () => {
    render(true); if (stap === 'mis') { const s = $('gstage'); s.classList.add('beeft'); s.insertAdjacentHTML('beforeend', '<i class="gruis"></i>'); speel('hamer', { v: .8, toon: .5 }); speel('neer', { v: 1, toon: .5, over: .15 }); buzz([80, 40, 120]); stamp(tl('MISLUKT'), false); } else sound('magic');
  });
}
/** Waarschuwt als er tijdens de reis een schuld afloopt. */
const graafLet = n => { const w = []; if (!S.won && S.debt > 0 && S.day + n > DEADLINE) w.push(tl('Let op: je schuld bij meneer Krook loopt af terwijl je weg bent!')); if (Object.values(S.loans).some(l => l.due <= S.day + n)) w.push(tl('Let op: een winkelschuld loopt af terwijl je weg bent!')); if (S.left) w.push(tl('Je laatste klanten van vandaag loop je mis.')); return w.map(t => `<p class="warn">${t}</p>`).join(''); };
/** Wat je kiest voordat je vertrekt: wie er meegaat en in welke laag je begint. */
let plan = { k: '', team: [], begin: 1 };
const dagenTekst = (k, team) => { const a = graafDagen(k, 1, team), b = graafDagen(k, LAGEN, team); return tl`${a} tot ${b} dagen`; };
const archRij = (k, site, aan, vol) => { const A = ARCHEO[k]; return `<${site ? `button type="button" data-a="graafteam" data-v="${k}" aria-pressed="${aan}"${vol && !aan ? ' disabled' : ''}` : 'div'} class="arch${aan ? ' aan' : ''}">${archKop(k)}<span><b>${A.F.name}, ${low(A.n)}</b><small>${A.t}</small></span><em>${site ? eur(archPrijs(k, site)) : `${Math.round(A.deel * 100)}%`}</em></${site ? 'button' : 'div'}>`; };
function graafVraag(k) {
  if (plan.k !== k) plan = { k, team: plan.team, begin: 1 };
  const P = SITES[k], { team, begin } = plan, prijs = reisSom(k) + teamPrijs(team, k), extra = weekPrijs('graaf'), K = kansDiep(k, begin, team), n = graafDagen(k, LAGEN, team), diep = (graaf().best[k] || 0) >= SCHATLAAG, hoog = document.querySelector('.reisplan') ? $('modal').scrollTop : 0;
  modal(`<div class="reisplan"><h1>${tl`Op reis naar ${P.city}?`}</h1><p>${tl`Je bent ${dagenTekst(k, team)} weg, hoe dieper hoe langer.`} ${tl('Thuis gaat alles door: beheerders, personeel, huur en leningen. Je krijgt er een bonnetje van.')} ${Object.keys(ploeg()).length ? tl('Je personeel houdt jouw winkel open.') : tl`${esc(storeName(S.at))} is dan dicht. Met personeel blijft hij open.`}</p>${graafLet(n)}${weekBlok('graaf')}
  <h2>${tl`Jouw kans om zo diep te komen`}</h2><div class="kansen">${Object.entries(K).map(([l, p]) => `<div class="${kansKleur(p * 100)}"><i><u style="height:${Math.round(p * 100)}%"></u></i><b>${Math.round(p * 100)}%</b><small>${+l === SCHATLAAG || +l === LAGEN ? '★' : ''}${l}</small></div>`).join('')}</div><p class="fine">${tl`Als je steeds de veiligste gang neemt, met ${graafTouw(team)} touwen.`}</p>
  ${diep ? `<div class="row begin">${[1, SCHATLAAG].map(l => btn('graafbegin', l === 1 ? tl('Begin bovenaan') : tl`Begin in laag ${l}`, { v: l, c: begin === l ? 'main' : 'alt' })).join('')}</div>` : ''}
  <h2>${tl`Wie gaat er mee?`} <small>${team.length}/${teamMax()}</small></h2><div class="archs">${Object.keys(ARCHEO).map(a => archRij(a, k, team.includes(a), team.length >= teamMax())).join('')}</div>
  <div class="row vast">${btn('close', tl('Toch niet'), { c: 'alt' })}${btn('graafga', extra ? tl`Vertrek voor ${eur(prijs)} en ${gemTekst(extra)}` : tl`Vertrek voor ${eur(prijs)}`, { v: k, c: 'main', off: S.cash < prijs || !weekMag('graaf') })}</div></div>`, 'keus'); $('modal').scrollTop = hoog;
}
function graafTeam(a) { plan.team = plan.team.includes(a) ? plan.team.filter(q => q !== a) : plan.team.length < teamMax() ? [...plan.team, a] : plan.team; graafVraag(plan.k); }
/** Alle lagen van een vindplaats met wat er ligt. Wat je nog niet vond, zie je alleen als schaduw. */
const graafBoek = k => modal(`<h1>${SITES[k].n}</h1><p>${tl`Alles hieronder ligt alleen op deze plek. In een winkel kom je het nooit tegen.`}</p><div class="lagen">${SITELAAG[k].map((l, i) => `<div class="${i + 1 >= DIEPLAAG ? 'diep' : ''}"><b>${i + 1 === SCHATLAAG ? `★ ${tl`Laag ${i + 1}: de schatkamer`}` : i + 1 === LAGEN ? `★ ${tl`Laag ${i + 1}: het diepste punt`}` : tl`Laag ${i + 1}`}</b><p>${l.map(id => S.album[id] ? `<span>${pic(id)}<small>${ITEMS[id].n}</small></span>` : `<span class="dicht">${pic(id)}<small>?</small></span>`).join('')}</p></div>`).join('')}</div>${btn('close', tl('Terug'), { c: 'main wide' })}`, 'keus');
const graafPage = () => { const G = graaf(), l = Object.keys(SITES), bezig = S.c && !S.c.done, T = G.stat; return `<section class="page graven" id="graven"><h1>${tl`Opgravingen`} ${weekTeller('graaf')}</h1><div class="snel">${btn('naar', tl('Training'), { v: 'beter:training' })}${btn('naar', tl('Archeologen'), { v: 'team:archeologen' })}${G.bon ? btn('graafbon', tl('Bekijk je laatste bonnetje')) : ''}</div><p>${tl`Reis naar een vindplaats en zoek in ${LAGEN} lagen naar schatten. Elke laag heeft eigen vondsten die je nergens kunt kopen. In laag ${SCHATLAAG} ligt de schatkamer, in laag ${LAGEN} iets waar er maar één van is.`}</p>${weekTekst('graaf')}
  <h2>${tl`Eerlijke kansen`}</h2><p>${tl('Het percentage op een gang is precies je kans. Een misser kost een touw, je vondsten houd je. Na een misser staat er altijd een gang bij die zeker lukt, en je komt nooit met lege handen thuis.')}${T.n ? ` <b class="spot">${tl`Nageteld over ${T.n} gangen: beloofd ${Math.round(T.p / T.n)}%, gelukt ${Math.round(T.ok / T.n * 100)}%.`}</b>` : ''}</p>
  <h2>${tl`Vindplaatsen`}</h2>${bezig ? `<p class="fine">${tl`Help eerst je klant, dan kun je op reis.`}</p>` : ''}<div class="panden sites">${l.map(k => { const P = SITES[k], op = siteOpen(k), alles = siteVondsten(k), had = alles.filter(v => S.album[v]).length; return `<div class="${op ? '' : 'far'}"><span class="hallpic">${siteBeeld(k)}</span><div><b>${P.n}</b><p>${P.t}<br><b class="spot">${tl`${dagenTekst(k, [])} weg. Gevonden: ${had} van ${alles.length}. Diepste laag: ${G.best[k] || 0} van ${LAGEN}.`}</b></p>${op ? btn('graafvraag', weekPrijs('graaf') ? tl`Reis voor ${eur(reisSom(k))} en ${gemTekst(weekPrijs('graaf'))}` : tl`Reis voor ${eur(reisSom(k))}`, { v: k, c: 'main', off: bezig || S.cash < reisSom(k) }) : slotHtml('g:' + k)}${btn('graafboek', tl('Bekijk de lagen'), { v: k, c: 'alt' })}</div></div>`; }).join('')}</div></section>`; };
/** Eigen blad onder Verbeteren. */
const trainPage = () => { const G = graaf(); return `<section class="page rooms" id="training"><h1>${tl`Training`}</h1><div class="snel">${btn('naar', tl('Naar de opgravingen'), { v: 'lucht:graven' })}</div><p>${G.les >= S.day ? tl('Je hebt vandaag al getraind. Morgen kan het weer.') : tl('Eén les per dag. Elk niveau geeft 5% meer kans in dat soort gangen.')}</p><div class="list">${Object.entries(KUNDE).map(([k, s]) => { const n = G.kunde[k]; return `<div><i class="kunde">${soortIcon(k)}</i><p><b>${s.n}</b>${dots(n, KUNDEMAX)}<span>${s.t}</span></p>${n >= KUNDEMAX ? `<span class="maxed">${tl`compleet`}</span>` : btn('graafles', eur(LESPRIJS[n]), { v: k, c: 'alt', off: G.les >= S.day || S.cash < LESPRIJS[n] })}</div>`; }).join('')}</div>
  <h2>${tl`Uitrusting`}</h2><p>${tl('Je koopt het één keer en neemt het mee op elke reis. Hiervoor hoef je niet te wachten tot morgen.')}</p><div class="list" id="uitrusting">${Object.entries(UITRUST).map(([k, u]) => { const n = uitNiv(k), c = u.prijs[n]; return `<div><i class="kunde">${uitIcon(k)}</i><p><b>${u.n}</b>${dots(n, u.prijs.length)}<span>${u.t}</span></p>${c == null ? `<span class="maxed">${tl`compleet`}</span>` : btn('graafuit', eur(c), { v: k, c: 'alt', off: S.cash < c })}</div>`; }).join('')}</div></section>`; };
/** Eigen blad onder Team. */
const archPage = () => `<section class="page team" id="archeologen"><h1>${tl`Archeologen`}</h1><div class="snel">${btn('naar', tl('Naar de opgravingen'), { v: 'lucht:graven' })}</div><p>${tl`Ieder heeft een eigen vak. Bij vertrek kies je er hoogstens ${teamMax()}. Ze vragen een deel van de reissom.`}</p><div class="panden">${Object.values(ARCHEO).map(A => personCard(A.F, A.n, A.t, false, `<span class="maxed">${tl`Vraagt ${Math.round(A.deel * 100)}% van de reissom`}</span>`)).join('')}</div></section>`;
