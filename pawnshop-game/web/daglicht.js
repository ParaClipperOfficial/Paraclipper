// Dag en nacht. Is je winkel dicht, dan is het avond; gaat hij open, dan wordt het licht. In uitgaanssteden is het precies andersom.
// Van elke gevel, parkeerplaats en stad staat er een tweede beeld klaar: ...-nacht of ...-dag (zie render/licht.sh).
const NACHTSTAD = ['tokio', 'lasvegas'], ALTIJDNACHT = ['neon', 'spook', 'ruimte'];
/** Welke plek je ziet: een stad, of thuis het thema dat je hebt aangezet. */
const lichtPlek = () => away() ? S.at : using('th');
/** Is het buiten nu donker? */
const donker = (p = lichtPlek()) => ALTIJDNACHT.includes(p) || NACHTSTAD.includes(p) === isOpen();
/** Wat er achter de naam van een beeld komt: het gewone beeld is dat van een open winkel. */
const lichtNaam = (p = lichtPlek()) => isOpen() || ALTIJDNACHT.includes(p) ? '' : NACHTSTAD.includes(p) ? '-dag' : '-nacht';
/** De lucht van dit moment. Overdag schuift hij van ochtend naar avondrood, want pas na sluitingstijd wordt het nacht. */
function luchtNu() {
  const p = lichtPlek(), T = THEMES[using('th')], dag = SKY[Math.max(0, Math.min(2, Math.floor((1 - S.left / custMax()) * 2.99)))];
  if (!away() && ALTIJDNACHT.includes(p)) return { k: SKY[3], sky: T.sky || SKY[3] };
  if (NACHTSTAD.includes(p)) return donker(p) ? { k: SKY[3], sky: ['#241a4d', '#8a3f86'] } : { k: SKY[0], sky: SKY[0] };
  if (donker(p)) return { k: SKY[3], sky: NACHTLUCHT[p] || ['#0a0f33', '#33407e'] };
  return { k: dag, sky: away() ? dag : T.sky || dag };
}
const NACHTLUCHT = { klassiek: SKY[3], cairo: ['#120c36', '#5a3a74'], istanbul: ['#120c36', '#5c3a6e'], mumbai: ['#180c36', '#6a3a68'], rio: ['#0c1040', '#4a3f86'], west: ['#0f0e34', '#5a4470'], snoep: ['#2a1a5c', '#8a4f96'], jungle: ['#06182a', '#1f5058'] };
/** Maan en sterren in een stuk lucht. */
function hemel(x, y, b, h, maan = [.8, .22], r = 15) {
  if (!donker()) return ''; let uit = ''; const mx = x + b * maan[0], my = y + h * maan[1];
  for (let i = 0; i < 46; i++) { const a = (i * 61.8) % 100 / 100, c = (i * 37.3 + i * i * 1.7) % 100 / 100; uit += `<circle${i % 5 ? '' : ` class="twinkle" style="animation-delay:-${i % 7 * .5}s"`} cx="${(x + a * b).toFixed(1)}" cy="${(y + c * h).toFixed(1)}" r="${[.7, 1.1, .8, 1.5][i % 4]}" fill="#fff" opacity="${[.55, .9, .7, .95][i % 4]}"/>`; }
  return `<g pointer-events="none">${uit}<circle cx="${mx}" cy="${my}" r="${r * 2.6}" fill="#cfe0ff" opacity=".07"/><circle cx="${mx}" cy="${my}" r="${r * 1.6}" fill="#dfe9ff" opacity=".12"/><circle cx="${mx}" cy="${my}" r="${r}" fill="#f6f1dc"/>${[[-.35, -.2, .22], [.25, .3, .28], [.3, -.4, .14], [-.2, .45, .13]].map(([p, q, s]) => `<circle cx="${mx + p * r}" cy="${my + q * r}" r="${s * r}" fill="#ddd5b8"/>`).join('')}</g>`;
}
/** 's Avonds zijn ook de mensen op de stoep donkerder. */
const schemer = (y0, y1) => donker() ? `<linearGradient id="schemer" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0a1034" stop-opacity="0"/><stop offset=".45" stop-color="#0a1034" stop-opacity=".3"/><stop offset="1" stop-color="#0a1034" stop-opacity=".34"/></linearGradient><rect x="-1500" y="${y0}" width="3400" height="${y1 - y0}" fill="url(#schemer)" pointer-events="none"/>` : '';
/** De eerste klant van de dag: buiten wordt het langzaam licht (of donker) terwijl hij naar de deur loopt. */
function dageraad(oud) {
  const st = $('stage'), nu = st && st.querySelector('svg.scene'); if (!nu || calm || !['buiten', 'parkeer', 'zaal'].includes(look)) return;
  const c = S.c, div = document.createElement('div'); S.c = null;
  try { div.innerHTML = VIEW[look](); } finally { S.c = c; }
  nu.replaceWith(div.firstElementChild); const laag = document.createElement('div'); laag.className = 'overgang';
  laag.innerHTML = oud.replace(/ data-(a|v|plek)="[^"]*"| tabindex="0"| role="button"/g, '').replace(/ id="([\w-]+)"/g, ' id="$1-oud"').replace(/url\(#([\w-]+)\)/g, 'url(#$1-oud)'); st.querySelector('svg.scene').after(laag); setTimeout(() => laag.remove(), 1700);
}
