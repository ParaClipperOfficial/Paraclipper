// Vrijspelen: winkels, vindplaatsen, veilingzalen en havens gaan pas open als je de doelen ervoor hebt gehaald.
// De sleutel is soort:plek; g = opgraving, h = veilingzaal, v = haven, w = winkel, z = de zaal voor je eigen spullen.
const DOELEN = {
  'z:zaal': { sold: 20 },
  'g:romeins': { sold: 15, album: 12 }, 'g:viking': { laag: ['romeins', 3], sold: 40 }, 'g:stonehenge': { laag: ['viking', 3], winkels: 2 }, 'g:jungle': { laag: ['viking', 3], album: 70 }, 'g:maya': { laag: ['jungle', 3], winkels: 3 }, 'g:egypte': { laag: ['jungle', 3], profit: 50000 }, 'g:verzonken': { laag: ['egypte', 3], winkels: 5 },
  'h:bagage': { schuld: 1 }, 'h:hangar': { air: 2, sold: 60 }, 'h:douane': { air: 5, album: 90 }, 'h:top': { air: 10, winkels: 3, rep: 70 },
  'v:rotterdam': { schuld: 1, sold: 50 }, 'v:kaapstad': { cont: 2, winkels: 2 }, 'v:singapore': { cont: 4, album: 120 }, 'v:newyork': { cont: 7, winkels: 5 },
  'w:haven': { sold: 25 }, 'w:parijs': { sold: 50, pand: 1 }, 'w:tokio': { winkels: 2, album: 60 }, 'w:cairo': { laag: ['romeins', 3], sold: 100 }, 'w:newyork': { air: 3, profit: 60000 }, 'w:londen': { winkels: 4, album: 110 }, 'w:berlijn': { winkels: 5, sold: 220 }, 'w:venetie': { pand: 3, album: 150 },
  'w:istanbul': { cont: 5, sold: 320 }, 'w:athene': { laag: ['egypte', 3], winkels: 6 }, 'w:mumbai': { winkels: 8, profit: 500000 }, 'w:sydney': { cont: 10, sold: 550 }, 'w:rio': { winkels: 10, rep: 80 }, 'w:lasvegas': { winkels: 11, album: 300, profit: 1500000 }
};
const DOELSOORT = {
  sold: { n: tl('Spullen verkocht'), nu: () => S.stat.sold }, profit: { n: tl('Winst op spullen'), nu: () => Math.max(0, S.stat.profit), geld: 1 }, album: { n: tl('Verschillende spullen gevonden'), nu: () => Object.keys(S.album).length }, rep: { n: tl('Reputatie'), nu: () => S.rep },
  winkels: { n: tl('Winkels in bezit'), nu: () => S.stores.length }, air: { n: tl('Kavels gewonnen op de luchthaven'), nu: () => S.stat.air || 0 }, cont: { n: tl('Containers gewonnen'), nu: () => S.stat.cont || 0 }
};
/** Eén doel: wat het is, hoe ver je bent en hoeveel er nodig is. */
function doel(s, w) {
  if (s === 'schuld') return { n: tl('Schuld bij meneer Krook afgelost'), nu: S.debt <= 0 ? 1 : 0, w: 1, deel: Math.min(1, Math.max(0, 1 - S.debt / DEBT)), tekst: S.debt > 0 ? tl`nog ${eur(S.debt)}` : '' };
  if (s === 'pand') return { n: tl`Verbouw thuis tot: ${PANDEN[w].n}`, nu: niv('thuis'), w, deel: Math.min(1, niv('thuis') / w), tekst: `${Math.min(w, niv('thuis'))}/${w}` };
  if (s === 'laag') { const nu = Math.min(w[1], graaf().best[w[0]] || 0); return { n: tl`Diepste laag bij: ${SITES[w[0]].n}`, nu, w: w[1], deel: nu / w[1], tekst: `${nu}/${w[1]}` }; }
  const D_ = DOELSOORT[s], nu = Math.min(w, D_.nu()); return { n: D_.n, nu, w, deel: nu / w, tekst: D_.geld ? `${eur(nu)} / ${eur(w)}` : `${nu}/${w}` };
}
const doelen = k => Object.entries(DOELEN[k] || {}).map(([s, w]) => doel(s, w)), isVrij = k => !DOELEN[k] || (S.vrij || []).includes(k), doelDeel = k => { const l = doelen(k); return l.reduce((a, d) => a + d.deel, 0) / l.length; };
const doelNaam = k => { const [s, p] = k.split(':'); return s === 'g' ? SITES[p].n : s === 'h' ? HALLS[p].n : s === 'v' ? tl`Haven van ${HAVENS[p].n}` : s === 'w' ? tl`Winkel in ${STORES[p].city}` : tl('Je eigen veilingzaal'); };
const doelSoort = k => ({ g: tl('Opgraving'), h: tl('Veilingzaal'), v: tl('Containerveiling'), w: tl('Winkel'), z: tl('Veilingzaal') })[k[0]];
const doelBeeld = k => { const [s, p] = k.split(':'); return s === 'g' ? siteBeeld(p) : s === 'h' ? hallSvg(p, '-' + p) : s === 'v' ? havenSvg(p) : s === 'w' ? cityPic(p) : `<svg class="scene" viewBox="110 80 240 220" preserveAspectRatio="xMidYMax slice"><image href="img/veilzaal-zuil.webp" width="376" height="322"/></svg>`; };
/** Kijkt welke doelen net gehaald zijn. Wat open is, blijft open, ook als je later een winkel verliest. */
function vrijKijk() {
  if (!S || !S.vrij || S.phase === 'intro') return; const n = Object.keys(DOELEN).filter(k => !S.vrij.includes(k) && doelen(k).every(d => d.nu >= d.w)); if (!n.length) return;
  S.vrij.push(...n); S.vrijNieuw = [...(S.vrijNieuw || []), ...n]; return n;
}
/** Een spel van voor 12.7: waar je al mocht komen, mag je blijven komen. */
function vrijOud() {
  const G = graaf(), oud = k => !SITES[k].na || G.best[k] > 0 || (G.best[SITES[k].na] || 0) >= OPENLAAG; if (S.debt <= 0) S.stat.air = Math.max(S.stat.air || 0, 3);
  S.vrij = [...Object.keys(SITES).filter(oud).map(k => 'g:' + k), ...(S.debt <= 0 ? Object.keys(HALLS).map(k => 'h:' + k) : []), ...S.stores.filter(k => k !== 'thuis').map(k => 'w:' + k)];
  vrijKijk(); S.vrijNieuw = [];
}
const doelRijen = k => `<ul class="doelen">${doelen(k).map(d => { const klaar = d.nu >= d.w; return `<li class="${klaar ? 'klaar' : ''}"><span>${d.n}</span><b>${klaar ? '✓' : d.tekst}</b><i><u style="width:${Math.round(d.deel * 100)}%"></u></i></li>`; }).join('')}</ul>`;
/** Komt op een kaart in de plaats van de knop zolang iets nog dicht is. */
const slotHtml = k => `<div class="opslot"><p>${icon('hangslot')}<b>${tl('Nog vrij te spelen')}</b></p>${doelRijen(k)}</div>`;
const vrijTel = () => Object.keys(DOELEN).filter(isVrij).length;
/** Het blad Doelen: wat je bijna hebt staat bovenaan. */
const doelPage = () => { const dicht = Object.keys(DOELEN).filter(k => !isVrij(k)).sort((a, b) => doelDeel(b) - doelDeel(a)), open = Object.keys(DOELEN).filter(isVrij);
  return `<section class="page doelpage" id="doelpage"><h1>${tl`Doelen`} <small>${vrijTel()}/${Object.keys(DOELEN).length}</small></h1><p>${dicht.length ? tl('Haal doelen en speel nieuwe plekken vrij. Wat je bijna hebt, staat bovenaan. Wat open is, blijft altijd open.') : tl('Alles is open. De hele wereld is van jou.')}</p><div class="panden halls">${dicht.map((k, i) => `<div class="far"><span class="hallpic">${doelBeeld(k)}</span><div><b>${doelNaam(k)}</b><p>${doelSoort(k)}${i || doelDeel(k) < .5 ? '' : ` <b class="spot">${tl('Bijna van jou')}</b>`}</p>${doelRijen(k)}</div></div>`).join('')}</div>${open.length ? `<h2>${tl('Al vrijgespeeld')}</h2><p class="vrijlijst">${open.map(k => `<span class="chip">${doelNaam(k)}</span>`).join('')}</p>` : ''}</section>`; };
const vrijHtml = k => `<div class="vrijbeeld">${doelBeeld(k)}</div><h1>${tl`Vrijgespeeld!`}</h1><p><b>${doelNaam(k)}</b><br>${k[0] === 'z' ? tl('Tik bij je spullen op Naar de veiling en sta zelf in de zaal.') : { g: SITES, h: HALLS, v: HAVENS, w: STORES }[k[0]][k.slice(2)].t}</p>${S.vrijNieuw && S.vrijNieuw.length > 1 ? `<p class="vrijlijst">${tl('Ook vrijgespeeld:')} ${S.vrijNieuw.filter(q => q !== k).map(q => `<span class="chip">${doelNaam(q)}</span>`).join('')}</p>` : ''}<div class="row">${btn('vrijdicht', tl('Speel verder'), { c: 'alt' })}${btn('vrijga', tl('Bekijk'), { v: k, c: 'main' })}</div>`;
const vrijPlek = { g: ['lucht', 'graven'], h: ['lucht', 'lucht'], v: ['lucht', 'haven'], w: ['plek', 'winkels'] };
/** Pas vertellen als je even niets anders doet. */
const vrijRust = () => S.vrijNieuw && S.vrijNieuw.length && S.phase === 'open' && !(S.c && !S.c.done) && ['shop', 'stock', 'up'].includes(tab) && !S.auc && !loot && !reveal_;
