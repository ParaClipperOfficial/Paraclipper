// Opgravingen: vlieg naar een vindplaats en zoek in vijf lagen naar schatten. Per laag kies je een gang met een zichtbare kans.
// Terwijl jij weg bent is de winkel waar je stond dicht; je andere winkels draaien door met hun beheerders.
/** kans = basiskans van een gewone gang in laag 1, dagen = hoe lang je weg bent, met = hoe je reist, beeld = het uitzicht. */
const SITES = {
  romeins: { n: tl('Romeins veld'), city: tl('het Romeinse veld'), fee: 500, dagen: 1, kans: 80, met: 'auto', beeld: 'romeins', t: tl('Een akker vol zuilen en scherven. Goed om te leren graven.') },
  viking: { n: tl('Vikinggraf'), city: tl('het vikinggraf'), fee: 1800, dagen: 2, kans: 72, met: 'boot', beeld: 'viking', t: tl('Onder de heuvel ligt een heel schip. En misschien de kapitein.') },
  jungle: { n: tl('Jungletempel'), city: tl('de jungletempel'), fee: 5000, dagen: 3, kans: 64, met: 'vliegtuig', beeld: 'jungle', t: tl('Lianen, stenen koppen en gangen vol valstrikken.') },
  egypte: { n: tl('Piramides van Egypte'), city: tl('de piramides'), fee: 13000, dagen: 3, kans: 56, met: 'vliegtuig', beeld: 'cairo', t: tl('De farao nam alles mee in zijn graf. Haal jij het eruit?') },
  verzonken: { n: tl('Verzonken stad'), city: tl('de verzonken stad'), fee: 34000, dagen: 4, kans: 48, met: 'boot', beeld: 'verzonken', t: tl('Diep onder water, half gezonken en helemaal vergeten.') }
};
const siteVondsten = k => [...SITEVONDST[k], ...(SITEEXTRA[k] || [])];
const etmalen = n => n === 1 ? tl('1 dag') : tl`${n} dagen`;
const LAGEN = 5, OPENLAAG = 3, TOUWEN = 2, KUNDEMAX = 5, KUNDEPLUS = 5, LESPRIJS = [400, 1200, 3500, 9000, 20000];
const KUNDE = {
  graven: { n: tl('Graven'), t: tl('Voor ingestorte gangen.'), gang: tl('Ingestorte gang'), mis: tl('De gang stort in!') },
  speuren: { n: tl('Speuren'), t: tl('Voor gangen vol valstrikken.'), gang: tl('Gang met valstrikken'), mis: tl('Een valstrik!') },
  klimmen: { n: tl('Klimmen'), t: tl('Voor diepe schachten.'), gang: tl('Diepe schacht'), mis: tl('Je glijdt weg!') }
};
/** Hoe gevaarlijker de gang, hoe groter de schat: 0 veilig, 1 gewoon, 2 riskant. */
const ZWAAR = [{ n: tl('kleine schat'), p: 10, uit: [0, 0, 0, 1] }, { n: tl('gewone schat'), p: 0, uit: [1, 1, 2] }, { n: tl('grote schat'), p: -13, uit: [2, 3, 3] }];
const graaf = () => S.graaf = S.graaf || { kunde: { graven: 0, speuren: 0, klimmen: 0 }, les: 0, run: null, best: {}, top: {}, keer: 0 };
const siteOpen = k => { const l = Object.keys(SITES), i = l.indexOf(k); return !i || (graaf().best[l[i - 1]] || 0) >= OPENLAAG; };
const graafKans = (site, laag, zwaar, soort) => Math.max(5, Math.min(95, SITES[site].kans - 4 * (laag - 1) + ZWAAR[zwaar].p + KUNDEPLUS * graaf().kunde[soort]));
/** Drie gangen: altijd een veilige, een gewone en een riskante, in een willekeurige volgorde en elk van een andere soort. */
function graafGangen(site, laag) { const s = Object.keys(KUNDE).sort(() => R() - .5); return [0, 1, 2].sort(() => R() - .5).map((z, i) => ({ z, soort: s[i], p: graafKans(site, laag, z, s[i]) })); }
function train(k) { const G = graaf(), l = G.kunde[k]; if (l >= KUNDEMAX || G.les >= S.day || S.cash < LESPRIJS[l]) return; S.cash -= LESPRIJS[l]; S.today.out += LESPRIJS[l]; G.kunde[k]++; G.les = S.day; return true; }
const graafMag = () => S.phase === 'open' && !S.auc && !(S.c && !S.c.done);
function graafStart(k) {
  const G = graaf(), P = SITES[k]; if (G.run || !P || !siteOpen(k) || !graafMag() || S.cash < P.fee) return;
  S.cash -= P.fee; S.today.out += P.fee; S.c = null; G.keer++; G.run = { site: k, laag: 1, touw: TOUWEN, tas: [], gang: graafGangen(k, 1), stap: 'kies' }; return true;
}
function graafVondst(id) { const it = makeItem(id); it.fake = it.stolen = false; it.insp = true; return it; }
/** Kiest een gang. De uitslag ligt meteen vast, zodat opnieuw laden niets verandert. */
function graafKies(i) {
  const G = graaf(), r = G.run, g = r && r.stap === 'kies' && r.gang[i]; if (!g) return; r.keus = i; const V = SITEVONDST[r.site];
  if (R() * 100 < g.p) {
    G.best[r.site] = Math.max(G.best[r.site] || 0, r.laag); const eind = r.laag === LAGEN;
    let n = pick(ZWAAR[g.z].uit); if (R() < (r.laag - 1) * .1) n++;
    const laagje = eind ? 4 : Math.min(3, n), extra = (SITEEXTRA[r.site] || [])[laagje], it = graafVondst(extra && R() < .5 ? extra : V[laagje]); r.tas.push(it); r.nieuw = it.uid; r.kwijt = null; r.stap = eind ? 'schat' : 'vondst'; r.schoon = 0;
    if (eind && !G.top[r.site]) { G.top[r.site] = S.day; r.gem = GEMS.graf; gem(GEMS.graf); }
  } else { r.touw--; const it = r.tas.length ? pick(r.tas) : null; r.kwijt = it && it.id; r.tas = r.tas.filter(x => x !== it); r.nieuw = null; r.stap = 'mis'; }
  return r.stap;
}
function graafVerder() { const r = graaf().run; if (!r || !r.touw || !['vondst', 'mis'].includes(r.stap)) return; if (r.stap === 'vondst') r.laag++; r.gang = graafGangen(r.site, r.laag); r.stap = 'kies'; r.keus = null; return true; }
/** Naar huis: de vondsten gaan mee en de dagen dat je weg was worden afgesloten. Jouw eigen winkel was dan dicht. */
function graafThuis() {
  const G = graaf(), r = G.run; if (!r) return; const P = SITES[r.site], n = r.tas.length; G.run = null;
  for (const it of r.tas) { it.paid = Math.round(P.fee / n); it.exp = true; reveal(it); S.stock.push(it); learn('opgraving'); } S.stat.bought += n;
  const som = r.tas.reduce((a, i) => a + worth(i), 0), regels = new Map(), tel = l => l.forEach(x => regels.set(x.t, (regels.get(x.t) || 0) + x.m));
  let d = 0; for (; d < P.dagen; d++) { closeDay(); tel(S.report); if (S.phase !== 'news') break; }
  const kop = [tl('Omzet vandaag'), tl('Uitgaven vandaag')], uit = [...regels].map(([t, m]) => ({ t, m }));
  S.report = [...uit.filter(x => kop.includes(x.t)).map(x => ({ t: x.t === kop[0] ? tl('Omzet in jouw winkel') : tl('Uitgaven'), m: x.m })), { t: n ? tl`Opgraving: voor ongeveer ${eur(nice(som))} aan vondsten mee naar huis` : tl('Opgraving: met lege handen terug'), m: 0 }, { t: tl`${storeName(S.at)} was dicht terwijl jij weg was: ${etmalen(P.dagen)}`, m: 0 }, ...uit.filter(x => !kop.includes(x.t))];
  return { site: r.site, ids: r.tas.map(i => i.uid), paid: P.fee };
}
/* ---------- beeld ---------- */
const GANGX = [66, 200, 334], kansKleur = p => p >= 65 ? 'goed' : p >= 40 ? 'midden' : 'slecht';
const SOORTICON = { graven: 'M4 20L14 10M12 4L20 12L17 15L9 7ZM3 21L6 18', speuren: 'M10 4A6 6 0 1 0 10 16A6 6 0 1 0 10 4M14.5 14.5L21 21', klimmen: 'M8 2V22M16 2V22M8 6H16M8 12H16M8 18H16' };
const soortIcon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SOORTICON[k]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const siteBeeld = (k, cls = '') => { const P = SITES[k]; return `<svg viewBox="60 10 300 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"${cls}><defs><linearGradient id="gl-${k}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${GRAAFLUCHT[k][0]}"/><stop offset="1" stop-color="${GRAAFLUCHT[k][1]}"/></linearGradient></defs><rect width="420" height="420" fill="url(#gl-${k})"/><image href="img/uit-${P.beeld}.webp" x="-60" y="-47" width="520" height="357" preserveAspectRatio="none"/></svg>`; };
const GRAAFLUCHT = { romeins: ['#8fc4e8', '#f4e3c4'], viking: ['#7f9cb4', '#dfe6e4'], jungle: ['#7cc0b0', '#eef0c4'], egypte: ['#79bfe6', '#ffe2ae'], verzonken: ['#0e4a6e', '#4fb0bc'] };
const graafPop = x => `<g id="graver" class="graver" style="--dx:0px"><g transform="translate(${x - 210 * .165} ${324 - 1240 * .165}) scale(.165)"><ellipse cx="210" cy="1236" rx="150" ry="26" fill="#000" opacity=".38"/>${ikLagen(S.ik, true)}</g></g>`;
function graafSvg() {
  const r = graaf().run, zaal = r.stap === 'schat', it = r.nieuw && r.tas.find(i => i.uid === r.nieuw);
  const vb = r.stap === 'vondst' ? `${Math.max(12, Math.min(388 - 210, GANGX[r.keus] - 105))} 146 210 182` : '12 4 376 322';
  return `<svg class="scene" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${SITES[r.site].n}"><defs>${soft}<radialGradient id="glans"><stop stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>${DARK}${shot((zaal ? 'schat-' : 'gang-') + r.site)}
    ${zaal ? `<circle class="glans" cx="200" cy="160" r="96" fill="url(#glans)"/><svg x="150" y="104" width="100" height="100" viewBox="-6 -6 112 112">${ITEMS[it.id].art}</svg>${graafPop(92)}` : r.stap === 'vondst' ? '' : `${r.gang.map((g, i) => `<g class="poort ${kansKleur(g.p)}" data-a="graafkies" data-v="${i}"><rect x="${GANGX[i] - 46}" y="96" width="92" height="196" fill="transparent"/><rect x="${GANGX[i] - 27}" y="72" width="54" height="25" rx="8"/><text x="${GANGX[i]}" y="90" text-anchor="middle">${g.p}%</text></g>`).join('')}${graafPop(133)}`}</svg>`;
}
const graafTas = r => `<div class="buit">${r.tas.filter(i => i.uid !== r.nieuw || r.schoon).map(i => `<span title="${D(i).n}">${pic(i.id)}</span>`).join('') || `<em>${tl`Je tas is nog leeg.`}</em>`}</div>`;
function graafScherm() {
  const r = graaf().run, P = SITES[r.site], it = r.nieuw && r.tas.find(i => i.uid === r.nieuw), som = r.tas.reduce((a, i) => a + worth(i), 0);
  const stand = `<div class="title"><h2>${P.n}</h2><span class="lotnr">${tl`laag ${r.laag} van ${LAGEN}`}</span></div><div class="diepte" aria-hidden="true">${Array.from({ length: LAGEN }, (_, i) => `<i class="${i + 1 < r.laag || i + 1 === r.laag && ['vondst', 'schat'].includes(r.stap) ? 'f' : i + 1 === r.laag ? 'nu' : ''}">${i + 1 === LAGEN ? '★' : i + 1}</i>`).join('')}<span class="touw">${tl`Touwen`}: <b>${r.touw}</b></span></div>`;
  const huis = c => btn('graafhuis', r.tas.length ? tl`Naar huis met ${eur(nice(som))} aan vondsten` : tl('Naar huis'), { c: c + ' wide' });
  let t = '', k = '';
  if (r.stap === 'kies') { t = `<p class="info">${r.laag === LAGEN ? tl('Achter deze gangen ligt de schatkamer. Kies goed!') : tl('Kies een gang. Mislukt het, dan kost dat een touw en raak je een vondst kwijt.')}</p>`; k = `<div class="gangen">${r.gang.map((g, i) => btn('graafkies', `${soortIcon(g.soort)}<b>${KUNDE[g.soort].gang}</b><strong>${g.p}%</strong><small>${r.laag === LAGEN ? tl('topstuk') : ZWAAR[g.z].n}</small>`, { v: i, c: kansKleur(g.p) })).join('')}</div>${huis('alt')}`; }
  else if (r.stap === 'mis') { const g = r.gang[r.keus]; t = `<p class="info"><b>${KUNDE[g.soort].mis}</b> ${r.kwijt ? tl`Je verliest een touw en je raakt dit kwijt: ${ITEMS[r.kwijt].n}.` : tl('Je verliest een touw.')} ${r.touw ? '' : tl('Je touwen zijn op. Je moet terug.')}</p>`; k = (r.touw ? btn('graafdoor', tl('Probeer een andere gang'), { c: 'main wide' }) : '') + huis(r.touw ? 'alt' : 'main'); }
  else { t = r.schoon ? `<p class="info"><b>${D(it).n}.</b> ${INFO[it.id]}</p><div class="cards"><div class="ask"><span>${tl`Waard`}</span><b>${eur(worth(it))}</b></div><div class="est"><span>${tl`Zeldzaam`}</span><b class="small">${RARE[rarity(it.id)].n}</b></div></div>${r.gem ? `<p class="info">${GEM} ${tl`Eerste keer de schatkamer gehaald: ${r.gem} diamanten!`}</p>` : ''}` : `<p class="info">${tl('Er ligt iets onder het zand. Veeg het schoon met je vinger.')}</p>`;
    k = r.schoon ? (r.stap === 'vondst' ? btn('graafdoor', tl`Dieper, naar laag ${r.laag + 1}`, { c: 'main wide' }) : '') + huis(r.stap === 'vondst' ? 'alt' : 'main') : btn('graafveeg', tl('Blaas het zand weg'), { c: 'alt wide' }); }
  return `<section class="stage graafstage ${r.stap}" id="gstage">${graafSvg()}${['vondst', 'schat'].includes(r.stap) && (r.stap === 'vondst' || !r.schoon) ? `<div class="zandbak${r.schoon ? ' schoon' : ''}" id="zandbak">${pic(it.id)}${r.schoon ? '' : '<canvas id="zand" width="300" height="300"></canvas>'}</div>` : ''}<div id="stamp"></div></section><section class="panel graafpaneel">${stand}${t}${graafTas(r)}${k}</section>`;
}
/** Zand over de vondst: vegen haalt het weg, en als het meeste weg is, ligt hij bloot. */
function zandKlaar() {
  const c = $('zand'); if (!c) return; const x = c.getContext('2d'), r = graaf().run, [a, b] = { romeins: ['#a9814f', '#7d5a34'], viking: ['#6b5a42', '#4a3c2a'], jungle: ['#6f6a3c', '#4a4a28'], egypte: ['#dcb676', '#b98a4a'], verzonken: ['#9fb0a0', '#6a8078'] }[r.site];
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
const graafVraag = k => modal(`<h1>${tl`Op reis naar ${SITES[k].city}?`}</h1><p>${tl`Je bent ${etmalen(SITES[k].dagen)} weg. ${esc(storeName(S.at))} is dan dicht.`} ${S.stores.length > 1 ? tl('Je andere winkels draaien gewoon door met hun beheerders.') : tl('Heb je later meer winkels, dan draaien die gewoon door.')}</p>${graafLet(SITES[k].dagen)}<div class="row">${btn('close', tl('Toch niet'), { c: 'alt' })}${btn('graafga', tl`Vertrek voor ${eur(SITES[k].fee)}`, { v: k, c: 'main' })}</div>`, 'keus');
const graafPage = () => { const G = graaf(), l = Object.keys(SITES), bezig = S.c && !S.c.done; return `<section class="page graven" id="graven"><h1>${tl`Opgravingen`}</h1><p>${tl`Reis naar een vindplaats en zoek in vijf lagen naar schatten. Per laag kies je een gang: hoe kleiner de kans, hoe groter de schat. In laag 5 wacht het topstuk.`}</p>
  <h2>${tl`Training`}</h2><p>${G.les >= S.day ? tl('Je hebt vandaag al getraind. Morgen kan het weer.') : tl('Eén les per dag. Elk niveau geeft 5% meer kans in dat soort gangen.')}</p><div class="list">${Object.entries(KUNDE).map(([k, s]) => { const n = G.kunde[k]; return `<div><i class="kunde">${soortIcon(k)}</i><p><b>${s.n}</b>${dots(n, KUNDEMAX)}<span>${s.t}</span></p>${n >= KUNDEMAX ? `<span class="maxed">${tl`compleet`}</span>` : btn('graafles', eur(LESPRIJS[n]), { v: k, c: 'alt', off: G.les >= S.day || S.cash < LESPRIJS[n] })}</div>`; }).join('')}</div>
  <h2>${tl`Vindplaatsen`}</h2>${bezig ? `<p class="fine">${tl`Help eerst je klant, dan kun je op reis.`}</p>` : ''}<div class="panden sites">${l.map((k, i) => { const P = SITES[k], op = siteOpen(k), alles = siteVondsten(k), had = alles.filter(v => S.album[v]).length; return `<div class="${op ? '' : 'far'}"><span class="hallpic">${siteBeeld(k)}</span><div><b>${P.n}</b><p>${P.t}<br><b class="spot">${tl`${etmalen(P.dagen)} weg. Gevonden: ${had} van ${alles.length}. Diepste laag: ${G.best[k] || 0}.`}</b></p>${op ? btn('graafvraag', tl`Reis voor ${eur(P.fee)}`, { v: k, c: 'main', off: bezig || S.cash < P.fee }) : `<span class="maxed">${tl`Op slot. Haal eerst laag ${OPENLAAG} van: ${SITES[l[i - 1]].n}.`}</span>`}</div></div>`; }).join('')}</div></section>`; };
