// Posters: sier voor aan de muur, te koop voor diamanten. De beelden komen uit render/posters.js en render/posters.py.
const POSTERS = {
  zon: { n: tl('Avondzon'), d: tl('Palmen, zee en niemand die afdingt.'), gems: 50 },
  vormen: { n: tl('Rond en recht'), d: tl('Moderne kunst. Hij hangt niet scheef, dat hoort zo.'), gems: 50 },
  berg: { n: tl('Maan boven de bergen'), d: tl('Zo stil dat je de kassa hoort.'), gems: 60 },
  circus: { n: tl('Het circus komt'), d: tl('Clowns zijn welkom, mits ze betalen.'), gems: 70 },
  piramide: { n: tl('Karavaan bij de piramides'), d: tl('Drie kamelen en geen parkeerplaats.'), gems: 70 },
  bokser: { n: tl('Knock-out'), d: tl('Voor klanten die hard onderhandelen.'), gems: 80 },
  jazz: { n: tl('Nacht vol jazz'), d: tl('Je hoort de saxofoon bijna.'), gems: 90 },
  vlucht: { n: tl('De wereld rond'), d: tl('Vliegen naar al je winkels tegelijk.'), gems: 90 },
  parijs: { n: tl('Avond in Parijs'), d: tl('Ruikt naar croissants, zeggen ze.'), gems: 90 },
  walvis: { n: tl('De blauwe reus'), d: tl('Past net niet in de vitrine.'), gems: 100 },
  skyline: { n: tl('New York bij nacht'), d: tl('De stad die ook na sluitingstijd koopt.'), gems: 120 },
  raket: { n: tl('Raket naar de sterren'), d: tl('Enkele reis, bagage kost extra.'), gems: 120 },
  tokio: { n: tl('Rode zon'), d: tl('Kersenbloesem die nooit uitvalt.'), gems: 140 },
  oldtimer: { n: tl('Oldtimer uit 1957'), d: tl('Eén eigenaar, altijd binnen gestaan.'), gems: 140 },
  golf: { n: tl('De hoge golf'), d: tl('Hang hem niet boven een stopcontact.'), gems: 160 },
  kat: { n: tl('Coole kat'), d: tl('Je eigen dier is een beetje jaloers.'), gems: 180 },
  gitaar: { n: tl('Donder en rock'), d: tl('Staat zelfs stil te hard.'), gems: 200 },
  tijger: { n: tl('Tijger in het groen'), d: tl('Kijkt elke dief strak aan.'), gems: 250 },
  diamant: { n: tl('De grote diamant'), d: tl('De enige die niemand kan stelen.'), gems: 300 },
  bollen: { n: tl('De drie gouden bollen'), d: tl('Het oude teken van het pandjeshuis.'), gems: 400 },
  d_sneeuw: { n: tl('Witte pracht'), d: tl('Koude poten, warm hart.'), gems: 80, g: 'dier' },
  d_hamster: { n: tl('Zonnebloemenkoning'), d: tl('Spaart pitten zoals jij munten.'), gems: 90, g: 'dier' },
  d_koala: { n: tl('Even niets doen'), d: tl('Twintig uur slaap, vier uur eten.'), gems: 100, g: 'dier' },
  d_schildpad: { n: tl('De eindsprint'), d: tl('De race begon drie weken geleden.'), gems: 110, g: 'dier' },
  d_papegaai: { n: tl('Tropisch geklets'), d: tl('Vertelt iedereen wat je ervoor betaalde.'), gems: 120, g: 'dier' },
  d_chinchilla: { n: tl('Bad vol bellen'), d: tl('Zachter dan elke wolk.'), gems: 130, g: 'dier' },
  d_zwart: { n: tl('Schim van de nacht'), d: tl('Brengt alleen dieven ongeluk.'), gems: 150, g: 'dier' },
  d_hond: { n: tl('Speurneus'), d: tl('Ruikt een vervalsing op tien meter.'), gems: 160, g: 'dier' },
  d_piraat: { n: tl('Kapitein Snorhaar'), d: tl('Schip ahoi, vis aan boord.'), gems: 180, g: 'dier' },
  d_tijger: { n: tl('Koele tijger'), d: tl('De jungle begint achter de toonbank.'), gems: 200, g: 'dier' },
  d_robot: { n: tl('Kat van de toekomst'), d: tl('Spint op zonlicht en bliepjes.'), gems: 220, g: 'dier' },
  d_rood: { n: tl('Het regent munten'), d: tl('Zo ziet een goede dag eruit.'), gems: 250, g: 'dier' },
  d_koning: { n: tl('Zijne Majesteit'), d: tl('Buigen mag, aaien alleen op afspraak.'), gems: 350, g: 'dier' },
  loep: { n: tl('Tot in detail'), d: tl('Wie goed kijkt, betaalt minder.'), gems: 120, g: 'zaak' },
  schatkaart: { n: tl('Kruisje op de kaart'), d: tl('De schat is er nog. Waarschijnlijk.'), gems: 130, g: 'zaak' },
  jukebox: { n: tl('Rock in de zaak'), d: tl('Eén munt en iedereen danst.'), gems: 150, g: 'zaak' },
  skelet: { n: tl('Heel oude klant'), d: tl('Wacht al miljoenen jaren op een goed bod.'), gems: 160, g: 'zaak' },
  maya: { n: tl('Tempel in de jungle'), d: tl('Veel treden, geen lift.'), gems: 180, g: 'zaak' },
  steenkring: { n: tl('Licht tussen de stenen'), d: tl('Niemand weet wie het licht aanliet.'), gems: 200, g: 'zaak' },
  masker: { n: tl('Het rode masker'), d: tl('Kijkt boos, brengt geluk.'), gems: 220, g: 'zaak' },
  inbreker: { n: tl('Gezocht: de inbreker'), d: tl('Hij komt altijd terug, jouw alarm ook.'), gems: 250, g: 'zaak' },
  reuzenrobot: { n: tl('Reuzenrobot valt aan'), d: tl('Paste helaas niet meer in zijn doos.'), gems: 300, g: 'zaak' },
  veiling: { n: tl('Eenmaal, andermaal'), d: tl('Verkocht aan de persoon met de grootste glimlach.'), gems: 350, g: 'zaak' },
  kassa: { n: tl('Ka-ching!'), d: tl('Het mooiste geluid van de dag.'), gems: 400, g: 'zaak' },
  kroon: { n: tl('De kroon op je werk'), d: tl('Alleen voor echte pandjesbazen.'), gems: 500, g: 'zaak' }
};
const POSTERSOORT = { dier: tl('Je dieren op een poster'), zaak: tl('Uit het pandjeshuis'), '': tl('Klassiekers') };
/** Vijf vaste plekken per winkel. Zijmuur: kant, afstand tot het midden voor en achter, boven en onder; die getallen staan ook in render/posters.py.
    Achtermuur, naast de deur: kant en afstand tot het midden links en rechts. */
const POSTERPLEK = [{ k: 'l', n: tl('Achter de kassa'), s: -1, a: 220, b: 189, y0: -45, y1: -20 }, { k: 'r', n: tl('Rechts naast de vitrine'), s: 1, a: 219, b: 191.5, y0: -22, y1: 0 }, { k: 'b', n: tl('Rechts boven de vitrine'), s: 1, a: 205, b: 187.5, y0: -46, y1: -31 }, { n: tl('Links van de deur'), a: -61, b: -39, y0: -50, y1: -17 }, { n: tl('Rechts van de deur'), a: 39, b: 61, y0: -50, y1: -17 }];
const postersHier = () => S.poster[S.at] || [], posterBeeld = (k, w = '') => `<img src="img/poster-${k}${w}.webp" alt="" loading="lazy">`;
function posterKoop(k) { const c = POSTERS[k].gems; if (S.own.poster.includes(k) || S.gems < c) return false; S.gems -= c; S.own.poster.push(k); return true; }
/** Hangt een poster op; hing hij al ergens in deze winkel, dan verhuist hij. Zonder poster wordt de plek leeg. */
function posterHang(i, k) { const l = POSTERPLEK.map((_, j) => { const nu = postersHier()[j] || null; return j === i ? k || null : nu === k ? null : nu; }); S.poster = { ...S.poster, [S.at]: l }; }
/** Naast de deur kijk je recht op de poster. De lijst wordt hier getekend, zo past hij bij elke diepte van de zaal. */
function posterDeur(q, i) {
  const m = 4 / zaalDiep(), k = postersHier()[i], x = 200 + q.a * m, y = 138 + q.y0 * m, w = (q.b - q.a) * m, h = (q.y1 - q.y0) * m, r = 1.1 * m, cx = x + w / 2, cy = y + h / 2, z = 1.500;
  return (k ? `${re(x + m, y + 1.500 * m, w, h, '#00000055', .5)}${re(x, y, w, h, '#181412', .4)}<image href="img/poster-${k}.webp" x="${x + r}" y="${y + r}" width="${w - 2 * r}" height="${h - 2 * r}" preserveAspectRatio="none" pointer-events="none"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".4" fill="none" stroke="#5c5046" stroke-width=".4" pointer-events="none"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#00000014" stroke="#ffffff70" stroke-width=".7" stroke-dasharray="2 1.800" pointer-events="none"/><path d="M${cx - 2.500} ${cy}h5M${cx} ${cy - 2.500}v5" stroke="#ffffffb0" stroke-width="1" stroke-linecap="round" pointer-events="none"/>`) + `<path class="zone" data-a="posterplek" data-v="${i}" role="button" tabindex="0" aria-label="${tl('Poster')}: ${q.n}${k ? ', ' + POSTERS[k].n : ''}" d="M${x - z} ${y - z}h${w + 2 * z}v${h + 2 * z}h${-w - 2 * z}Z"/>`;
}
/** De posters aan de muren van de winkelzaal. Een lege plek is een dunne stippellijn waar je op kunt tikken. */
const posterZaal = () => POSTERPLEK.map((q, i) => {
  if (!q.k) return posterDeur(q, i);
  const h = [[q.a, q.y0], [q.b, q.y0], [q.b, q.y1], [q.a, q.y1]].map(([a, y]) => [200 + q.s * a, 138 + y * a / 74]), k = postersHier()[i], xs = h.map(p => p[0]), ys = h.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys), b = Math.max(...xs) - x, H = Math.max(...ys) - y, mx = x + b / 2, my = h.reduce((s, p) => s + p[1], 0) / 4, d = 'M' + h.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
  return (k ? `<image href="img/poster-${k}-${q.k}.webp" x="${(x - 4).toFixed(2)}" y="${(y - 4).toFixed(2)}" width="${(b + 8).toFixed(2)}" height="${(H + 8).toFixed(2)}" preserveAspectRatio="none" pointer-events="none"/>` : `<path d="${d}" fill="#00000014" stroke="#ffffff70" stroke-width=".9" stroke-dasharray="3 2.500" pointer-events="none"/><path d="M${mx - 3.500} ${my}h7M${mx} ${my - 3.500}v7" stroke="#ffffffb0" stroke-width="1.300" stroke-linecap="round" pointer-events="none"/>`) + `<path class="zone" data-a="posterplek" data-v="${i}" role="button" tabindex="0" aria-label="${tl('Poster')}: ${q.n}${k ? ', ' + POSTERS[k].n : ''}" d="${d}"/>`;
}).join('');
/** Van dichtbij bij de toonbank hangt dezelfde poster achter de kassa. */
const posterDichtbij = () => { const k = postersHier()[0]; return k ? `${re(238, 12, 73, 106, '#00000050', 1)}${re(236, 8, 73, 106, '#181412', 1)}<image href="img/poster-${k}.webp" x="239" y="11" width="67" height="100" preserveAspectRatio="none"/><rect x="236" y="8" width="73" height="106" rx="1" fill="none" stroke="#5c5046" stroke-width=".8"/>` : ''; };
const posterTegels = (hang = '') => `<div class="posterplekken">${POSTERPLEK.map((q, i) => { const k = postersHier()[i]; return btn(hang ? 'posterop' : 'posterplek', `<span class="lijstje${hang && k === hang ? ' on' : ''}">${k ? posterBeeld(k) : '<b>+</b>'}</span><small>${q.n}</small>`, { v: hang ? `${i}:${hang}` : i }); }).join('')}</div>`;
function posterKeus() {
  const hier = postersHier();
  return `<h2>${tl('Aan de muur')}: ${esc(storeName(S.at))}</h2>${posterTegels()}<h2>${tl('Alle posters')} <small>${S.own.poster.length}/${Object.keys(POSTERS).length}</small></h2>${Object.entries(POSTERSOORT).map(([g, naam]) => `<h3>${naam}</h3><div class="wares poster">${Object.entries(POSTERS).filter(([, q]) => (q.g || '') === g).map(([k, q]) => `<button type="button" id="po-${k}" data-a="posterkijk" data-v="${k}" class="${hier.includes(k) ? 'on' : ''}">${posterBeeld(k)}<b>${q.n}</b><span class="cost">${hier.includes(k) ? tl('hangt hier') : S.own.poster.includes(k) ? tl('van jou') : `${GEM}${q.gems}`}</span></button>`).join('')}</div>`).join('')}`;
}
/** Een poster van dichtbij: kopen, en daarna kiezen waar hij hangt. */
function posterKijk(k) {
  const q = POSTERS[k], van = S.own.poster.includes(k), mis = q.gems - S.gems, i = postersHier().indexOf(k);
  modal(`<div class="posterbeeld${van ? ' klein' : ''}">${posterBeeld(k)}</div><h1>${q.n}</h1><p>${q.d}</p>${van ? `<p><b>${tl('Kies waar hij hangt.')}</b></p>${posterTegels(k)}${i >= 0 ? btn('posterweg', tl('Haal van de muur'), { v: i, c: 'wide' }) : ''}` : `${gemMis(mis)}${btn('posterkoop', tl`Koop voor ${GEM} ${q.gems}`, { v: k, c: 'main wide', off: mis > 0 })}`}${btn('close', tl('Terug'), { c: 'alt wide' })}`);
}
/** Je tikt in de winkel op een posterplek: kies een van je eigen posters. */
function posterPlekKeus(i) {
  const nu = postersHier()[i], l = S.own.poster;
  modal(`<h1>${POSTERPLEK[i].n}</h1><p>${l.length ? tl('Kies een poster voor deze plek.') : tl('Je hebt nog geen posters. Je koopt ze in de shop voor diamanten.')}</p>${l.length ? `<div class="wares poster klein">${l.map(k => `<button type="button" data-a="posterop" data-v="${i}:${k}" class="${nu === k ? 'on' : ''}">${posterBeeld(k)}<b>${POSTERS[k].n}</b></button>`).join('')}</div>` : ''}${nu ? btn('posterweg', tl('Haal van de muur'), { v: i, c: 'wide' }) : ''}${btn('postershop', tl('Naar de posters in de shop'), { c: 'main wide' })}${btn('close', tl('Terug'), { c: 'alt wide' })}`);
}
