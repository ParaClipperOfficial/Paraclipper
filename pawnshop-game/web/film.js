// Het filmpje bij een uitbreiding: eerst je oude winkel, dan een knal, en dan zie je wat erbij is gekomen.
/** Welk aanzicht laat het verschil het best zien? */
const FILMKIJK = { vitrine: 'zaal', vloer: 'vloer', toonbank: 'balie', opslag: 'magazijn', parkeer: 'parkeer', bord: 'buiten', zaal: 'zaal', thee: 'zaal', slot: 'buiten', kluis: 'magazijn', bank: 'magazijn', loep: 'balie' };
let filmKlaar = null;
/** Tekent een aanzicht los van wat er nu op het scherm staat, zonder klant en op het laatste vel. */
function filmBeeld(l) {
  const oud = [look, vel, S.c]; look = l; S.c = null; vel = l === 'balie' || l === 'parkeer' || l === 'vloer' ? vellen(l) - 1 : 0;
  try { return (VIEW[l] ? VIEW[l]() : shopSvg()).replace(/ id="(mob\w*|leaf\w|shelves|who|thing)"/g, ''); } finally { [look, vel, S.c] = oud; }
}
/** Wacht tot de beelden in een tekening geladen zijn, maar nooit langer dan een seconde. */
const beeldenKlaar = html => Promise.race([Promise.all([...new Set([...html.matchAll(/href="(img\/[^"]+)"/g)].map(m => m[1]))].map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); })), new Promise(r => setTimeout(r, 1000))]);
/** doe voert de uitbreiding uit en geeft waar terug als het gelukt is. */
async function film(l, doe, tekst) {
  if (filmKlaar) return false; const voor = filmBeeld(l); if (!doe()) return false; const na = filmBeeld(l), [kop, sub] = tekst();
  const e = document.createElement('div'); e.id = 'film'; e.setAttribute('role', 'status'); e.innerHTML = `<div class="doek stage open"><div class="voor">${voor}</div><div class="na">${na}</div><i class="stof"></i><i class="flits"></i></div><b class="boem">${tl('BOEM!')}</b><div class="bij"><b>${tl('Geüpgraded!')}</b><span>${kop}</span><small>${sub}</small></div>`;
  let weg, tijden = []; const klaar = new Promise(r => weg = r); filmKlaar = weg; e.addEventListener('click', ev => { ev.stopPropagation(); weg(); }); document.body.append(e);
  const straks = (ms, f) => tijden.push(setTimeout(f, ms));
  await beeldenKlaar(voor + na);
  if (calm) { e.className = 'stil'; sound('deal'); straks(2200, weg); } else {
    e.className = 'loopt'; for (const [t, toon] of [[150, 1.25], [420, 1.1], [690, 1.3]]) straks(t, () => { speel('hamer', { v: .5, toon }); buzz(15); });
    straks(1000, () => { speel('hamer', { v: 1, toon: .55 }); speel('dicht', { v: 1, toon: .5 }); speel('neer', { v: 1, toon: .6 }); buzz([60, 40, 90]); const r = e.firstChild.getBoundingClientRect(); confetti(r.x + r.width / 2, r.y + r.height / 2, 46); });
    straks(1350, () => sound('great')); straks(4200, weg);
  }
  await klaar; tijden.forEach(clearTimeout); filmKlaar = null; e.classList.add('uit'); setTimeout(() => e.remove(), calm ? 0 : 250); return true;
}
