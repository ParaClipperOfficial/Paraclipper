// De dagelijkse inlogbonus: 1 of 2 diamanten per dag, elke zevende dag 5. Dag 100 geeft er 200; daarna begint de reeks opnieuw.
const INLOGDAGEN = 100, INLOGTOP = 200, INLOGWEEK = 5;
const inlogPrijs = n => n >= INLOGDAGEN ? INLOGTOP : n % 7 === 0 ? INLOGWEEK : n % 7 < 4 ? 1 : 2;
/** De datum op de telefoon, als 2026-01-31. Een dag overslaan kost niets: de reeks gaat verder waar je was. */
const datumTekst = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'), vandaag = () => datumTekst(new Date());
/* ---------- de weeklimiet ---------- */
/** Per echte week (maandag tot en met zondag) zijn drie opgravingen, drie veilingen en drie containerveilingen gratis. Daarna kost elke extra keer diamanten: 10, 20, 30, 40 en verder steeds 50. */
const WEEKGRATIS = 3, WEEKSTAP = 10, WEEKTOP = 50;
const weekNu = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return datumTekst(d); };
/** De tellers van deze week; soort is 'graaf', 'lucht' of 'haven'. De klok terugzetten levert niets op. */
function weekStand() { const w = weekNu(); if (!S.week || w > S.week.w) S.week = { w, graaf: 0, lucht: 0, haven: 0 }; S.week.haven = S.week.haven || 0; return S.week; }
const weekPrijs = soort => { const n = weekStand()[soort] - WEEKGRATIS; return n < 0 ? 0 : Math.min(WEEKTOP, (n + 1) * WEEKSTAP); };
const weekMag = soort => S.gems >= weekPrijs(soort);
function weekTel(soort) { S.gems -= weekPrijs(soort); weekStand()[soort]++; }
const gemTekst = n => `<span class="gemp">${GEM} ${n}</span>`;
/** Te weinig diamanten: hoeveel je mist, met een knop naar de shop. */
const gemMis = n => n > 0 ? `<p class="badt">${n === 1 ? tl('Je mist nog 1 diamant.') : tl`Je mist nog ${n} diamanten.`}</p>${btn('diamant', tl('Diamanten kopen'), { v: 'mis', c: 'wide mis' })}` : '';
const weekMis = soort => gemMis(weekPrijs(soort) - S.gems);
/** Hoeveel gratis keren je deze week al gebruikt hebt, als 1/3 naast een titel. */
const weekTeller = soort => `<small>${Math.min(WEEKGRATIS, weekStand()[soort])}/${WEEKGRATIS}</small>`;
const weekTekst = soort => { const p = weekPrijs(soort); return `<p>${p ? `${tl`Je ${WEEKGRATIS} gratis keren van deze week zijn op.`} ${tl`Doorgaan kost nu ${gemTekst(p)}. Elke keer erna wordt het duurder, tot hoogstens ${WEEKTOP}.`}` : `${tl`Elke week zijn er ${WEEKGRATIS} gratis.`} ${tl('Daarna kost het diamanten.')}`} ${tl`Maandag krijg je er weer ${WEEKGRATIS}.`}</p>`; };
const weekBlok = soort => `<h2>${tl`Deze week`} ${weekTeller(soort)}</h2>${weekTekst(soort)}${weekMis(soort)}`;
const inlogKan = () => vandaag() > S.inlog.d, inlogDag = () => S.inlog.n >= INLOGDAGEN ? 1 : S.inlog.n + 1;
function inlogPak() { if (!inlogKan()) return 0; const n = inlogDag(), p = inlogPrijs(n); S.inlog = { n, d: vandaag() }; gem(p); return p; }
function inlogHtml() {
  const n = inlogDag(), van = Math.min(Math.max(1, n - 2), INLOGDAGEN - 6);
  return `<div class="inloggem">${GEM}</div><h1>${tl`Welkom terug!`}</h1><p>${tl`Dag ${n} van ${INLOGDAGEN}. Vandaag krijg je:`}</p><p class="inlogwinst">+${inlogPrijs(n)} ${GEM}</p><div class="inlogrij">${Array.from({ length: 7 }, (_, i) => van + i).map(d => `<div class="${d < n ? 'had' : d === n ? 'nu' : ''}"><small>${tl`dag ${d}`}</small>${d < n ? '<b>✓</b>' : `<b>${inlogPrijs(d)}</b>`}</div>`).join('')}</div><div class="prog"><i style="width:${n}%"></i></div><p class="fine">${tl`Elke zevende dag krijg je er ${INLOGWEEK}. Op dag ${INLOGDAGEN} krijg je er ${INLOGTOP}. Een dag gemist? Dan ga je gewoon verder waar je was.`}</p>${btn('inlog', tl('Pak je diamanten'), { c: 'main wide' })}`;
}
