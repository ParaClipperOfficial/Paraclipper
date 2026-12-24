// De dagelijkse inlogbonus: dag 1 geeft 1 diamant, dag 2 twee, en zo door. Dag 100 geeft er 200; daarna begint de reeks opnieuw.
const INLOGDAGEN = 100, INLOGTOP = 200;
const inlogPrijs = n => n >= INLOGDAGEN ? INLOGTOP : n;
/** De datum op de telefoon, als 2026-01-31. Een dag overslaan kost niets: de reeks gaat verder waar je was. */
const vandaag = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const inlogKan = () => vandaag() > S.inlog.d, inlogDag = () => S.inlog.n >= INLOGDAGEN ? 1 : S.inlog.n + 1;
function inlogPak() { if (!inlogKan()) return 0; const n = inlogDag(), p = inlogPrijs(n); S.inlog = { n, d: vandaag() }; gem(p); return p; }
function inlogHtml() {
  const n = inlogDag(), van = Math.min(Math.max(1, n - 2), INLOGDAGEN - 6);
  return `<div class="inloggem">${GEM}</div><h1>${tl`Welkom terug!`}</h1><p>${tl`Dag ${n} van ${INLOGDAGEN}. Vandaag krijg je:`}</p><p class="inlogwinst">+${inlogPrijs(n)} ${GEM}</p><div class="inlogrij">${Array.from({ length: 7 }, (_, i) => van + i).map(d => `<div class="${d < n ? 'had' : d === n ? 'nu' : ''}"><small>${tl`dag ${d}`}</small>${d < n ? '<b>✓</b>' : `<b>${inlogPrijs(d)}</b>`}</div>`).join('')}</div><div class="prog"><i style="width:${n}%"></i></div><p class="fine">${tl`Elke dag eentje meer. Op dag ${INLOGDAGEN} krijg je er ${INLOGTOP}. Een dag gemist? Dan ga je gewoon verder waar je was.`}</p>${btn('inlog', tl('Pak je diamanten'), { c: 'main wide' })}`;
}
