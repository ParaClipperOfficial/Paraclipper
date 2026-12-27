'use strict';
// Naar een kast zweven en weer terug: de camera draait en vliegt vanuit de winkelzaal naar wat je aantikt.
const ZWEEFTIJD = 640;
let tikX = 0; document.addEventListener('click', e => { tikX = e.clientX; }, true);
/** Net naast een kast getikt? Dan telt de kast die binnen een duimbreedte ligt. */
document.addEventListener('click', e => {
  if (busy || tab !== 'shop' || look !== 'zaal' || !e.target.closest || !e.target.closest('#stage') || e.target.closest('[data-a]')) return;
  for (const r of [8, 16, 24]) for (let h = 0; h < 8; h++) { const z = document.elementFromPoint(e.clientX + r * Math.cos(h * Math.PI / 4), e.clientY + r * Math.sin(h * Math.PI / 4)), d = z && z.closest('#stage .zone'); if (d) return ACT[d.dataset.a](d.dataset.v); }
});
/** Waar een kast in de winkelzaal staat, in punten binnen het beeld. Staat hij links en rechts, dan telt de kant waar je tikte. */
function zoneVak(k) {
  const s = $('stage').getBoundingClientRect(), a = [...document.querySelectorAll(`#stage .zone[data-v="${k}"]`)].map(e => e.getBoundingClientRect()).sort((p, q) => Math.abs(p.x + p.width / 2 - tikX) - Math.abs(q.x + q.width / 2 - tikX))[0]; if (!a) return null;
  const l = Math.max(0, a.left - s.left), r = Math.min(s.width, a.right - s.left), t = Math.max(0, a.top - s.top), b = Math.min(s.height, a.bottom - s.top); return { x: (l + r) / 2, y: (t + b) / 2, w: Math.max(40, r - l), h: Math.max(40, b - t), W: s.width, H: s.height };
}
function zweef(naar, v) {
  const erin = naar !== 'zaal', sleutel = erin ? `${naar}:${v}` : `${look}:${vel}`, oud = $('stage') && $('stage').querySelector('svg.scene'), kloon = !calm && oud && oud.cloneNode(true); let vak = erin && kloon && look === 'zaal' ? zoneVak(sleutel) : null;
  document.querySelectorAll('.zweef').forEach(e => e.remove());
  if (!erin) open = null; else S.zw = (S.zw || 0) + 1; look = naar; vel = v; render(true); merk(); if (!erin && kloon) vak = zoneVak(sleutel); if (!vak || !kloon) return;
  const st = $('stage'), nieuw = st.querySelector('svg.scene'), d = document.createElement('div'); d.className = 'zweef'; kloon.querySelectorAll(':scope > :not(defs) [id], :scope > [id]').forEach(e => e.removeAttribute('id')); d.append(kloon); st.append(d);
  const { x, y, w, h, W, H } = vak, s = Math.min(3.4, Math.max(1.5, Math.min(W / w, H / h) * .92)), o = `${x}px ${y}px`, dicht = `perspective(900px) translate(${(W / 2 - x).toFixed(1)}px,${(H / 2 - y).toFixed(1)}px) scale(${s.toFixed(2)}) rotateY(${x < W / 2 ? 24 : -24}deg)`, ver = 'perspective(900px) translate(0px,0px) scale(1) rotateY(0deg)', tijd = { duration: ZWEEFTIJD, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'both' };
  const zaal = erin ? kloon : nieuw, kast = erin ? nieuw : kloon; zaal.style.transformOrigin = o;
  const van = [{ transform: ver, opacity: 1 }, { opacity: 1, offset: .55 }, { transform: dicht, opacity: erin ? 0 : 1 }], bij = [{ transform: 'scale(.82)', opacity: 0 }, { opacity: erin ? 1 : 0, offset: .5 }, { transform: 'scale(1)', opacity: 1 }];
  const a = zaal.animate(erin ? van : van.reverse().map(({ offset, ...q }) => offset ? { ...q, offset: 1 - offset } : q), tijd), b = kast.animate(erin ? bij : bij.reverse(), tijd);
  a.onfinish = () => { d.remove(); a.cancel(); b.cancel(); zaal.style.transformOrigin = ''; };
}
const terugKnop = () => `<button type="button" id="b-terug" data-a="terug"><span aria-hidden="true">‹</span>${LOOKS.zaal}</button>`;
/** Wat je in de winkel hebt aangetikt; de kaart daarvan staat onder het beeld. */
const gekozen = () => { const it = open != null && tab === 'shop' && look !== 'zaal' && byId(open); return it && (it.shown ? groepVan(it) === (KAST[look] || look) : look === 'magazijn') ? it : null; };
/** Tikken op een ding: vanuit de zaal zweef je naar zijn kast, van dichtbij zie je meteen zijn kaart. */
function tapInWinkel(it) {
  if (!it || tab !== 'shop') return false; const k = it.shown && kastVan(groepVan(it));
  if (look === 'zaal' && k) { open = S.c ? null : it.uid; zweef(k, velVan(k, it.plek)); return true; }
  if (S.c || look === 'zaal' || look === 'buiten') return false; open = open === it.uid ? null : it.uid; render(true); const p = $('panel'); if (p) p.scrollTop = 0; return true;
}
const merkKeuze = () => { const it = !S.c && gekozen(); document.querySelectorAll('#stage .tap.keus').forEach(e => e.classList.remove('keus')); if (it) document.querySelectorAll(`#stage .tap[data-v="${it.uid}"]`).forEach(e => e.classList.add('keus')); };
/** Onder de kast: hoe vol hij is en wat er uit de opslag in past. */
function kastPaneel() {
  const g = KAST[look], its = inGroep(g), vol = g === 'balie' ? [balieUse(), balieCap()] : g === 'vloer' ? [vloerUse(), vloerCap()] : g === 'muur' ? [muurUse(), muurCap()] : [showUse(), showCap()], los = storage().filter(i => groepVan(i) === g && !D(i).pack);
  return `<h2>${LOOKS[look]} <small>${vol[0]}/${vol[1]}</small></h2><p>${its.length ? tl`Tik op iets om de prijs te bepalen, of houd het vast om het te verplaatsen.` : tl`Hier staat nog niets.`}</p>${los.length ? `<h3>${tl`Uit je opslag`}</h3><div class="uitopslag">${los.map(i => `<button type="button" data-a="show" data-v="${i.uid}"${canShow(i) ? '' : ' disabled'}>${pic(i.id)}<b>${D(i).n}</b></button>`).join('')}</div>` : ''}${btn('next', S.left ? tl('Laat klant binnen') : tl('Sluit de winkel'), { c: 'main wide' })}`;
}
