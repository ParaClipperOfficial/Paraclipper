'use strict';
// Spullen verplaatsen: houd iets twee seconden vast, dan til je het op en zet je het ergens anders neer.
/** In welke groep plekken hoort iets? Aan de muur, in de vitrine of op de parkeerplaats. */
const groepVan = it => isBig(it) ? 'parkeer' : spotOf(it) === 'muur' ? 'muur' : 'vitrine';
const inGroep = g => showcase().filter(i => groepVan(i) === g);
/** Geeft alles in een groep een eigen plek en onthoudt die. Twee kleintjes passen samen op één plek. */
function zetels(g) {
  const its = inGroep(g), n = its.length, klein = i => g === 'vitrine' && isTiny(i), k = its.filter(klein).length, nodig = n - k + Math.ceil(k / 2), hoogst = Math.max(-1, ...its.map(i => i.plek ?? -1));
  const ruim = g === 'parkeer' ? lotCap() : g === 'muur' ? Math.max(3, Math.ceil((n + (canShow({ id: 'affiche' }) ? 1 : 0)) / 3) * 3) : Math.max(nodig, Math.min(Math.ceil(showCap()), Math.max(8, nodig + 2, hoogst + 1)));
  const vol = Array(ruim).fill(0), past = (i, p) => p != null && p < ruim && vol[p] + (klein(i) ? .5 : 1) <= 1, zet = (i, p) => { i.plek = p; vol[p] += klein(i) ? .5 : 1; }, los = [];
  for (const i of its) past(i, i.plek) ? zet(i, i.plek) : los.push(i);
  for (const i of bySize(los)) { let p = klein(i) ? vol.indexOf(.5) : -1; if (p < 0) p = vol.indexOf(0); if (p < 0) { vol.fill(0); bySize(its).forEach(j => { let q = klein(j) ? vol.indexOf(.5) : -1; if (q < 0) q = vol.indexOf(0); zet(j, q); }); break; } zet(i, p); }
  return ruim;
}
const opPlek = g => { zetels(g); return inGroep(g).sort((a, b) => a.plek - b.plek || a.uid - b.uid); };
/** Zet een stuk neer op doel (groep:plek). Geeft een zin terug als het niet mag. */
function verzet(it, doel) {
  const [g, n] = doel.split(':'), p = +n, eigen = groepVan(it);
  if (g === 'opslag') { if (eigen === 'parkeer') return tl('Dit past niet door de deur. Het blijft op de parkeerplaats.'); if (!it.shown) return ''; if (!D(it).card && bulky() >= storeCap()) return tl('Je opslagkamer is vol.'); show(it, false); delete it.plek; return ''; }
  if (g !== eigen) return eigen === 'muur' ? tl('Dit hoort aan de muur.') : eigen === 'parkeer' ? tl('Dit is te groot voor binnen. Het hoort op de parkeerplaats.') : tl('Dit hoort in de vitrine.');
  if (!it.shown && !show(it, true)) return eigen === 'parkeer' ? tl('Je parkeerplaats is vol.') : tl('Etalage is vol');
  const daar = inGroep(g).filter(i => i !== it && i.plek === p), klein = i => g === 'vitrine' && isTiny(i), van = it.plek;
  if (klein(it) && daar.length === 1 && klein(daar[0])) { it.plek = p; return ''; }
  const weg = klein(it) && daar.length > 1 ? daar.slice(0, 1) : daar, ruil = inGroep(g).filter(i => i !== it && i.plek === van && !weg.includes(i));
  it.plek = p; for (const i of weg) van == null || !klein(i) && ruil.length ? delete i.plek : i.plek = van;
  return '';
}

/* ---------- vasthouden, optillen en neerzetten ---------- */
const VASTHOUDEN = 2000;
let greep = null, til = null, randT = 0, slikKlik = 0;
const doelBij = (x, y) => { for (const e of document.elementsFromPoint(x, y)) { const d = e.closest && e.closest('[data-plek]'); if (d) return d; } return null; };
function pak(x, y, el) {
  if (busy || til || !$('modal').hidden || tab !== 'shop') return; const it = byId(el.dataset.v); if (!it || lockOf(it)) return;
  greep = { x, y, it, t: setTimeout(tilOp, VASTHOUDEN) };
  const r = $('greep'); r.style.left = x + 'px'; r.style.top = y + 'px'; r.className = 'aan';
}
function laatLos() { if (greep) clearTimeout(greep.t); greep = null; $('greep').className = ''; }
function tilOp() {
  const g = greep; laatLos(); if (!g || !S.stock.includes(g.it)) return; til = { it: g.it, x: g.x, y: g.y }; swipe = null; S.versleept = 1;
  const e = $('til'); e.innerHTML = pic(g.it.id); e.className = 'aan'; document.body.dataset.sleep = groepVan(g.it); buzz(30); sound('pak'); sleepNaar(g.x, g.y); merk();
}
/** Het opgetilde stuk zelf wordt doorzichtig, ook als je naar een ander aanzicht gaat. */
const merk = () => { document.querySelectorAll('.opgetild').forEach(e => e.classList.remove('opgetild')); if (til) document.querySelectorAll(`#stage [data-v="${til.it.uid}"]`).forEach(e => e.classList.add('opgetild')); };
function sleepNaar(x, y) {
  til.x = x; til.y = y; const e = $('til'); e.style.left = x + 'px'; e.style.top = y + 'px';
  const d = doelBij(x, y); if (d !== til.d) { if (til.d) til.d.classList.remove('hier'); til.d = d; if (d) d.classList.add('hier'); }
  // tegen de rand houden bladert naar het volgende aanzicht
  const r = $('stage').getBoundingClientRect(), kant = y > r.bottom ? 0 : x < r.left + 26 ? -1 : x > r.right - 26 ? 1 : 0;
  if (kant !== til.kant) { til.kant = kant; clearInterval(randT); if (kant) randT = setInterval(() => { if (!til) return clearInterval(randT); ACT.view(kant > 0 ? 'next' : 'prev'); render(true); til.d = null; merk(); }, 800); }
}
function zetNeer(af) {
  if (!til) return; const { it, x, y } = til, d = af ? null : doelBij(x, y); clearInterval(randT); til = null; $('til').className = ''; delete document.body.dataset.sleep; merk();
  if (d && S.stock.includes(it) && !lockOf(it)) { const w = verzet(it, d.dataset.plek); if (w) { toast(w); sound('gone'); } else sound('drop'); } else if (!af) toast(tl('Laat het los op een vrije plek, of op iets anders om te ruilen.'));
  render(true);
}
const grijpbaar = t => t.closest && t.closest('#stage [data-a="goto"]');
document.addEventListener('touchstart', e => {
  if (e.touches.length > 1) { laatLos(); return zetNeer(1); }
  const el = grijpbaar(e.target), t = e.touches[0], doel = e.target; if (!el) return; pak(t.clientX, t.clientY, el);
  // aan het element zelf hangen: ook als het aanzicht wisselt blijft de vinger gevolgd
  const mee = q => { const p = q.touches[0]; if (til) { q.preventDefault(); sleepNaar(p.clientX, p.clientY); } else if (greep && Math.hypot(p.clientX - greep.x, p.clientY - greep.y) > 12) laatLos(); };
  const klaar = q => { laatLos(); if (til) { q.preventDefault(); zetNeer(q.type === 'touchcancel'); } doel.removeEventListener('touchmove', mee); doel.removeEventListener('touchend', klaar); doel.removeEventListener('touchcancel', klaar); };
  doel.addEventListener('touchmove', mee, { passive: false }); doel.addEventListener('touchend', klaar); doel.addEventListener('touchcancel', klaar);
}, { passive: true });
document.addEventListener('mousedown', e => { const el = grijpbaar(e.target); if (el && e.button === 0 && !e.sourceCapabilities?.firesTouchEvents) pak(e.clientX, e.clientY, el); });
document.addEventListener('mousemove', e => { if (til) sleepNaar(e.clientX, e.clientY); else if (greep && Math.hypot(e.clientX - greep.x, e.clientY - greep.y) > 12) laatLos(); });
document.addEventListener('mouseup', () => { laatLos(); if (til) { slikKlik = Date.now(); zetNeer(); } });
document.addEventListener('click', e => { if (Date.now() - slikKlik < 80) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('#stage')) e.preventDefault(); });
