// Waar je personeel staat: Vera achter de toonbank naast jou, Boris in de zaal, Kiki op straat met flyers en Gijs achter zijn werkbank in de opslag.
/** Wat Gijs (of jij) kan opknappen: beschadigde spullen, geen dichte pakjes. */
const teKlussen = it => it.cond < 3 && !D(it).pack;
/** Hetzelfde als human() van voren, maar drie keer zo scherp: voor wie dichtbij stilstaat. */
const mensDicht = F => `<rect class="hd" x="-6" y="-100" width="12" height="16" fill="none"/><image class="lijf" href="img/mens-${F.nr}.webp" x="-32" y="-111" width="64" height="118"/>`;
const staffPop = (k, x, y, sc, view = 'v') => `<g transform="translate(${x} ${y}) scale(${sc})" class="mens" data-a="hoi" data-v="${staffName(k)}">${shade(0, 0, 14, 3)}<g class="breathe">${view === 'v' ? mensDicht(STAFF[k].F) : human(STAFF[k].F, view)}</g></g>`;
/** Vera staat een stap achter jou, tussen de wandkast en de toonbank; de toonbank komt er daarna overheen. */
const veraZaal = () => hired('expert') ? staffPop('expert', 66, 222, 1.12) : '';
/** Aan de toonbank kijkt ze over je schouder mee. */
const veraBalie = () => hired('expert') && !S.c?.mee ? `<g transform="translate(374 446) scale(2.62)" class="mens" data-a="hoi" data-v="${staffName('expert')}"><g class="breathe">${human(STAFF.expert.F, 'a')}</g></g>` : '';
/** De werkbank staat voor de kluis en groeit mee met je Werkplaats. Tik erop, of op Gijs, om spullen op te knappen. */
function werkbankSvg() {
  const n = S.stock.filter(teKlussen).length, m = S.up.bank > 3 ? 2 : S.up.bank > 1 ? 1 : 0;
  return `<g data-a="werkbank" class="mens" role="button" tabindex="0" aria-label="${tl('Werkbank')}">${hired('klus') ? `<g transform="translate(333 314) scale(1.32)"><g class="breathe">${mensDicht(STAFF.klus.F)}</g></g>` : ''}${shade(338, 319, 58, 5)}<image href="img/werkbank-${m}.webp" x="276" y="213" width="124" height="108.500"/>${n ? re(293, 262, 90, 17, 'url(#kaartje)', 2) + `<text x="338" y="274" text-anchor="middle" font-size="10" font-weight="800" fill="#2a2018">${tl`${n} op te knappen`}</text>` : ''}</g>`;
}
let klusZin = '';
/** Het venster van de werkbank: alles wat beter kan, met het duurste bovenaan. */
function werkbank(net) {
  const G = hired('klus'), l = S.stock.filter(teKlussen).sort((a, b) => worth(b) - worth(a)), over = Math.max(0, repairsLeft()); if (net || !klusZin) klusZin = nieuweZin([...STAFF.klus.say, ...PRAAT.klus]);
  modal(`<h1>${tl`Werkbank`}</h1>${G ? `<div class="klusser">${kopKlein(STAFF.klus.F)}<p><b>${staffName('klus')}</b><br>${klusZin}</p></div>` : `<p>${tl`Met een restaurateur in deze winkel kun je per dag 3 spullen extra opknappen, voor de halve prijs.`}</p>${btn('naar', tl('Huur een restaurateur in'), { v: 'team:personeel' })}`}
    <p><b>${over ? tl`Vandaag nog ${over} keer opknappen.` : tl('Voor vandaag is het klaar. Morgen kun je weer verder.')}</b></p>
    ${l.length ? l.slice(0, 40).map(i => { const k = repairCost(i); return `<div class="order">${pic(i.id)}<p><b>${D(i).n}</b><br>${CONDS[i.cond].n} → ${CONDS[i.cond + 1].n}</p>${btn('klusop', tl`Knap op: ${eur(k)}`, { v: i.uid, c: 'main', off: !over || S.cash < k })}</div>`; }).join('') : `<p>${tl`Alles is in topstaat. Er valt niets op te knappen.`}</p>`}${btn('close', tl('Terug'), { c: 'main wide' })}`, 'keus');
}
/** Een vaste medewerker aangetikt: het wolkje boven zijn hoofd. */
let ploegWeg = 0;
function ploegPraat(name) {
  const k = Object.keys(STAFF).find(q => staffName(q) === name), e = k && document.querySelector(`#stage [data-v="${name}"] .hd`), b = $('praat'); if (!e || !b) return;
  const r = e.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); b.textContent = nieuweZin([...STAFF[k].say, ...PRAAT[k]]); b.style.left = Math.max(84, Math.min(s.width - 84, r.x - s.x + r.width / 2)) + 'px'; b.style.top = Math.max(38, r.y - s.y - 6) + 'px'; b.hidden = false; vastWolk = 1; clearTimeout(ploegWeg); ploegWeg = setTimeout(() => { vastWolk = 0; b.hidden = true; }, 2400);
}
/** De bladzijde Personeel: wie werkt er in deze winkel, en wie in je andere winkels. */
function ploegPage() {
  const hier = storeName(S.at), rij = w => { const l = Object.keys(STAFF).filter(k => hired(k, w)); return `<div class="arch${l.length ? '' : ' leeg'}">${l.length ? kopKlein(STAFF[l[0]].F) : '<i class="archkop">?</i>'}<span><b>${esc(storeName(w))}</b><small>${l.length ? l.map(k => `${staffName(k)}, ${low(STAFF[k].n)}`).join('<br>') : tl('Nog geen personeel.')}</small></span></div>`; };
  return `<section class="page team" id="team"><h1>${tl`Personeel`} <small>${Object.keys(ploeg()).length}/4</small></h1><p>${tl`Zij werken alleen in ${esc(hier)}. Voor elke winkel huur je apart personeel in, en dat doe je als je er zelf bent.`} ${tl`Je betaalt per week, de eerste week meteen. Kun je het loon niet betalen, dan vertrekt iemand.`}</p><div class="panden">${Object.entries(STAFF).map(([k, s]) => personCard(s.F, s.n, `${s.t} <b class="spot">${s.waar}</b>`, hired(k), hired(k) ? `<span class="maxed">${tl`In dienst.`} ${wage(s.pay, ploeg()[k])}</span>${btn('fire', tl('Ontslaan'), { v: k })}` : btn('hire', tl`Huur in: ${eur(s.pay)} per week`, { v: k, c: 'main', off: S.cash < s.pay }))).join('')}</div>${S.stores.length > 1 ? `<h2>${tl`In je andere winkels`}</h2><div class="archs rooster">${S.stores.filter(w => w !== S.at).map(rij).join('')}</div>` : ''}</section>`;
}
