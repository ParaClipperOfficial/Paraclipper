// Schermen en bediening. Elke knop heeft data-a (actie) en eventueel data-v (waarde).
const $ = id => document.getElementById(id), KEY = 'lommerd-save';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tab = 'shop', open = null, muted = (() => { try { return localStorage.getItem('lommerd-stil') === '1'; } catch (e) { return false; } })(), amount = 0, amountFor = '', audio, toastT, home = true, busy = false, shown = null, typeT, typed = '', reveal_ = null, seen = null, page = '';
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const btn = (a, label, o = {}) => `<button type="button" id="b-${a}${o.v != null ? '-' + o.v : ''}" data-a="${a}"${o.v != null ? ` data-v="${o.v}"` : ''} class="${o.c || ''}"${o.off ? ' disabled' : ''}>${label}</button>`;
const pic = (id, c = '') => `<svg viewBox="-6 -6 112 112" class="${c}" aria-hidden="true">${ITEMS[id].art}</svg>`;
const BOX = bagArt.kist;
const hidden = it => S.c && S.c.box && !it.known;
const art = it => hidden(it) ? BOX : D(it).art;
const range = it => { const g = guess(it); return g ? it.known ? eur(g[0]) : `${eur(g[0])} – ${eur(g[1])}` : tl('geen idee'); };
const state = it => it.insp ? CONDS[it.cond].n : tl('staat onbekend');
const days = n => n === 1 ? tl('nog 1 dag') : tl`nog ${n} dagen`;
const chip = (t, c, x = '') => `<span class="chip ${x}" style="--c:${c}">${t}</span>`;
const chips = it => chip(RARE[rarity(it.id)].n, RARE[rarity(it.id)].c) + chip(CATS[D(it).cat].n, '#fff') + (it.insp ? chip(CONDS[it.cond].n, '#d5e2cd') + (it.trait ? chip(TRAITS[it.trait].n, TRAITS[it.trait].m > 1 ? '#e6c07a' : '#e0d8cb') : '') : chip(tl('staat onbekend'), '#e0d8cb')) + (it.knownFake ? chip(tl('Vervalsing'), '#d9786c', 'fake') : it.exp || it.known ? chip(tl('Echt'), '#a9cfae') : '');
const GEM = `<svg class="gem" viewBox="-3 0 30 25" aria-hidden="true">${layer(pt('M6 3H18L23.500 10L12 23L.5 10Z', '#5cd6ff') + pt('M12 23L7.500 10H16.500Z', '#d9f8ff') + pt('M6 3L7.500 10H.5ZM18 3L16.500 10H23.500Z', '#2ba8e0'), 3)}</svg>`;
const ICON = {
  hangslot: 'M5.500 11H18.500V20.500H5.500ZM8 11V7.500A4 4 0 0 1 16 7.500V11M12 14.500V17',
  tandwiel: 'M12 8.500A3.500 3.500 0 1 0 12 15.500A3.500 3.500 0 1 0 12 8.500M12 2.500V5.500M12 18.500V21.500M2.500 12H5.500M18.500 12H21.500M5.300 5.300L7.400 7.400M16.600 16.600L18.700 18.700M18.700 5.300L16.600 7.400M7.400 16.600L5.300 18.700', vraag: 'M8 9A4 4 0 1 1 13.500 12.700Q12 13.400 12 15.500M12 19.500V20', noot: 'M9 18V5L20 3V16M9 18A3 3 0 1 1 3 18A3 3 0 1 1 9 18M20 16A3 3 0 1 1 14 16A3 3 0 1 1 20 16', opnieuw: 'M20 12A8 8 0 1 1 17 5.700M17.500 2V6.500H13',
  stijl: 'M4 20L13 11M11 8L16 13L21 8L16 3ZM4 20L3 21', gem: 'M7 4H17L21 9L12 20L3 9ZM3 9H21M9 9L12 20L15 9',
  tas: 'M5 8H19L20.500 21H3.500ZM8.500 11V7A3.500 3.500 0 0 1 15.500 7V11',
  muur: 'M3 5H15V14H3ZM6 11L8.500 8L10.500 10.500L12 9M18 8H21V20H18ZM8 14V18', kluis: 'M4 4H20V19H4ZM7 19V21M17 19V21M12 8A3.500 3.500 0 1 0 12 15A3.500 3.500 0 1 0 12 8M12 11.500L14.500 9', museum: 'M3 9L12 4L21 9ZM5 12V18M10 12V18M14 12V18M19 12V18M3 21H21',
  kompas: 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M16 8L13.500 13.500L8 16L10.500 10.500Z',
  kubus: 'M12 3L20 7.500V16.500L12 21L4 16.500V7.500ZM4 7.500L12 12L20 7.500M12 12V21', nacht: 'M20 14A8 8 0 1 1 10 4A6.500 6.500 0 0 0 20 14Z', wereld: 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M3 12H21M12 3C8 7 8 17 12 21C16 17 16 7 12 3', vloer: 'M2 20H22M4 20V15H20V20M7 15V9H12V15M12 11L18 7M18 15V12', etalage: 'M3 4H21V20H3ZM3 12H21M8 12V8H12V12M14 20V16H18V20', toonbank: 'M2 11H22M4 11V20H20V11M9 11V7H15V11M10 15H14', auto: 'M3 17V12L6 6H18L21 12V17ZM3 12H21M6 17V20M18 17V20M7 14.500H8M16 14.500H17', doos: 'M3 8L12 3L21 8V17L12 21L3 17ZM3 8L12 12.500L21 8M12 12.500V21',
  shop: 'M3 10L5 4H19L21 10M4 10V20H20V10M3 10H21M9 20V14H15V20', stock: 'M4 4H20V20H4ZM4 12H20M9 8H15M9 16H15', up: 'M12 20V5M5 12L12 5L19 12', album: 'M4 4H11V11H4ZM13 4H20V11H13ZM4 13H11V20H4ZM13 13H20V20H13Z', book: 'M5 3H19V21H5ZM9 8H15M9 12H15M9 16H12',
  on: 'M4 9V15H8L13 19V5L8 9ZM16 9Q18 12 16 15M19 6Q23 12 19 18', off: 'M4 9V15H8L13 19V5L8 9ZM17 9L22 15M22 9L17 15',
  peep: 'M2 12Q12 1 22 12Q12 23 2 12ZM12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9', team: 'M9 4A4 4 0 1 0 9 12A4 4 0 1 0 9 4M2 21Q2 15 9 15Q16 15 16 21M16 5A3.5 3.5 0 0 1 16 12M19 15Q22 16.500 22 21', tools: 'M14 6A4.500 4.500 0 0 0 8.500 11.500L3 17L7 21L12.500 15.500A4.500 4.500 0 0 0 18 10L15 13L11 9Z', plane: 'M2 13L22 4L16 20L11 14ZM11 14L22 4',
  inspect: 'M10 4A6 6 0 1 0 10 16A6 6 0 1 0 10 4M14.5 14.5L21 21', origin: 'M4 5H20V16H12L7 20V16H4ZM8 9H16M8 12H13', expert: 'M12 3L15 9L21 10L16.5 14L18 21L12 17.5L6 21L7.500 14L3 10L9 9Z', fake: 'M5 21V4H19L15 8.500L19 13H5', police: 'M12 3L20 6V12Q20 18 12 21Q4 18 4 12V6Z', refuse: 'M6 6L18 18M18 6L6 18', shake: 'M7 5H17V19H7ZM3 9V15M21 9V15', confess: 'M5 13L10 18L20 6'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const tool = (a, t, o = {}) => btn(a, icon(a) + `<span>${t}</span>`, { ...o, c: 'tool ' + (o.c || '') });

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* spelen kan ook zonder opslag */ } }
const buzz = n => { try { if (!muted && navigator.vibrate) navigator.vibrate(n); } catch (e) { /* mag ontbreken */ } };
function toast(t) { const e = $('toast'); e.textContent = t; e.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 2800); }

/* ---------- effecten ---------- */
function bits(x, y, n, make, spread = 170) {
  if (calm) return; const box = $('fx');
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'), a = R() * Math.PI * 2, d = spread * (.4 + R() * .6); make(e, i); e.style.left = x + 'px'; e.style.top = y + 'px'; box.append(e);
    e.animate([{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 70}px) rotate(${R() * 500}deg) scale(1)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d + 260}px) rotate(${R() * 900}deg) scale(.8)`, opacity: 0 }], { duration: 1100 + R() * 500, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => e.remove();
  }
}
const confetti = (x, y, n = 36, fx = S.use.fx) => bits(x, y, n, (e, i) => { if (fx !== 'confetti') { e.innerHTML = `<svg viewBox="-3 -3 30 30" width="${24 + i % 3 * 6}">${layer(EFFECTS[fx].s, 3)}</svg>`; return; } e.className = 'conf'; e.style.background = ['#ff5a4f', '#ffd23f', '#2ec4a6', '#5cc8ff', '#ff7ab0', '#fff'][i % 6]; e.style.borderRadius = i % 3 ? '3px' : '50%'; });
/** Munten vliegen van de toonbank naar de kas, of andersom. */
function coins(into) {
  if (calm || tab !== 'shop' || !$('stage')) return;
  const a = $('stage').getBoundingClientRect(), b = $('cash').getBoundingClientRect(), p = [a.left + a.width * .5, a.bottom - 60], q = [b.left + 26, b.top + 14], [s, t] = into ? [p, q] : [q, p];
  for (let i = 0; i < 9; i++) {
    const e = document.createElement('i'); e.className = 'coin'; e.textContent = '€'; e.style.left = s[0] + 'px'; e.style.top = s[1] + 'px'; $('fx').append(e);
    const dx = t[0] - s[0], dy = t[1] - s[1], w = (R() - .5) * 140;
    e.animate([{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(${dx / 2 + w}px,${dy / 2 - 40}px) scale(1.15)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.6)` }], { duration: 620, delay: i * 45, easing: 'ease-in-out', fill: 'backwards' }).onfinish = () => { e.remove(); if (i % 3 === 0) sound('count'); };
  }
}
let cashRun = 0;
function tween(el, from, to, ms, done) {
  const id = ++cashRun, t0 = performance.now(); el.dataset.run = id;
  if (calm || from === to) { el.textContent = eur(to); if (done) done(); return; }
  (function f(t) { if (el.dataset.run != id) return; const k = Math.max(0, Math.min(1, (t - t0) / ms)); el.textContent = eur(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0);
}
function speak() {
  const c = S.c, box = $('say'); if (!box || !c) return; const who = $('who').firstElementChild, zin = moetMee(c) ? c.t === 'buy' ? tl('Die op je parkeerplaats wil ik hebben. Loop je even mee?') : tl('Hij staat buiten. Loop je even mee?') : c.say;
  const id = c.p.seed + zin; if (typed === id) { box.textContent = zin; return; }
  typed = id; clearInterval(typeT); let n = calm ? zin.length : 0; who.classList.add('talk');
  const step = () => { if (!box.isConnected) return clearInterval(typeT); n = Math.min(zin.length, n + 2); box.innerHTML = `${zin.slice(0, n)}<span class="ghost">${zin.slice(n)}</span>`; if (n >= zin.length) { clearInterval(typeT); who.classList.remove('talk'); setTimeout(() => { if (box.isConnected && typed === id) box.parentNode.classList.add('old'); }, 2600); } };
  box.parentNode.classList.remove('old');
  step(); typeT = setInterval(step, 34);
}

/* ---------- balk en toonbank ---------- */
function bar() {
  if (!$('cash')) $('top').innerHTML = `<div class="money"><b id="cash"></b><span>${tl`in kas`}</span></div><div id="t-day"></div><div id="t-rep"></div>${btn('tab', `${icon('tas')}<span>Shop</span>`, { v: 'style', c: 'shopknop' })}${btn('diamant', '', { c: 'gems' })}${btn('mute', '', { c: 'ic' })}`;
  const total = custMax();
  if (shown === null) $('cash').textContent = eur(S.cash); else if (shown !== S.cash) { tween($('cash'), shown, S.cash, 700); $('cash').parentNode.classList.remove('bump'); void $('cash').offsetWidth; $('cash').parentNode.classList.add('bump'); }
  shown = S.cash; $('cash').classList.toggle('neg', S.cash < 0); $('cash').parentNode.classList.toggle('lang', Math.abs(S.cash) >= 1e5);
  $('t-day').innerHTML = `<b>${tl`Dag ${S.day}`}</b><span class="queue" role="img" aria-label="${tl`Nog ${S.left} klanten`}">${Array.from({ length: Math.max(total, S.left) }, (_, i) => `<i class="${i < S.left ? 'f' : ''}"></i>`).join('')}</span>`;
  $('t-rep').innerHTML = `<b>${S.rep}</b><span data-kort="${tl('reputatie').length < 7 ? tl('reputatie') : 'rep.'}">${tl`reputatie`}</span>`;
  $('b-diamant').innerHTML = `${GEM}<b>${S.gems}</b>`; $('b-diamant').setAttribute('aria-label', tl`Diamanten: ${S.gems}`); $('b-diamant').classList.toggle('cur', tab === 'style' && shopBlad === 'diamant'); $('b-tab-style').classList.toggle('cur', tab === 'style' && shopBlad === 'stijl');
  document.documentElement.style.setProperty('--sun', THEMES[using('th')].a || '#ffd23f');
  $('b-mute').innerHTML = icon(muted ? 'off' : 'on'); $('b-mute').setAttribute('aria-label', muted ? tl('Geluid aan') : tl('Geluid uit'));
  $('nav').innerHTML = [['shop', tl('Winkel')], ['stock', tl('Spullen')], ['up', tl('Uitbreiden')], ['album', tl('Album')], ['book', tl('Kasboek')]].map(([k, n]) => btn('tab', icon(k) + `<span>${n}</span>${k === 'stock' && storage().length ? `<em>${storage().length}</em>` : ''}`, { v: k, c: tab === k || k === 'book' && tab === 'inst' ? 'cur' : '' })).join('');
}
/** Hulp in de eerste dagen: één tip tegelijk, met de juiste knop die oplicht. */
function coach(c) {
  if (S.day > 2) return null;
  if (!c || c.done) return storage().some(i => !i.shown) && !showcase().length ? [tl('Zet je aankoop in de etalage, dan komen er kopers op af.'), c ? 'b-show-' + storage()[0].uid : 'b-tab-stock'] : null;
  const it = cItem(); if (moetMee(c)) return null;
  if (c.t === 'buy') return [tl('Een koper! Vraag wat meer dan het bod, maar let op het geduld.'), 'b-offer'];
  if (c.t === 'swap') return [tl('Kijk goed of je er met ruilen op vooruitgaat.'), 'b-inspect'];
  if (c.box) return [tl('Een gok! Schud eraan voor een hint, of betaal om hem te openen.'), 'b-shake'];
  if (!it.insp) return [tl('Je weet nog niet wat het waard is. Pak eerst je loep.'), 'b-inspect'];
  return [tl('Sleep de balk en bied minder dan de vraagprijs.'), 'b-offer'];
}
const coachHtml = c => { const h = coach(c); return h ? `<p class="coach" data-hint="${h[1]}">${h[0]}</p>` : ''; };
function haggle(c, it) {
  const buying = c.t === 'buy', key = [S.day, S.left, it.uid, c.last, c.ask, c.bid, c.honest].join();
  if (amountFor !== key) { amountFor = key; amount = buying ? nice(c.last ? (c.last + c.bid) / 2 : c.full ? c.bid : tagPrice(it)) : Math.min(nice(c.last ? (c.last + c.ask) / 2 : c.ask * .6), Math.max(0, S.cash)); }
  const max = buying ? Math.max(nice(c.bid * 2.2), nice(tagPrice(it) * 1.3)) : c.ask, step = max > 1500 ? 50 : max > 300 ? 10 : 5, full = !canTake(), poor = !buying && S.cash < c.ask, g = hidden(it) ? null : guess(it);
  const at = v => Math.max(0, Math.min(100, v / max * 100)), mark = (v, t, k) => `<span class="mark ${k}" style="left:${at(v)}%"><i></i></span>`;
  const band = buying ? mark(it.paid, tl('betaald'), 'paid') + mark(worth(it), tl('waarde'), 'val') : g && g[0] < max ? `<span class="band" style="left:${at(g[0])}%;width:${at(g[1]) - at(g[0])}%"></span>` : '';
  const key2 = buying ? `<span><i class="k paid"></i>${tl`betaald ${eur(it.paid)}`}</span><span><i class="k val"></i>${tl`waarde ${eur(worth(it))}`}</span>` : g ? `<span><i class="k band"></i>${tl`jouw schatting`}</span>${g[0] >= max ? `<span>${tl`vraagprijs ligt eronder!`}</span>` : ''}` : '';
  return `<div class="amt">${btn('dec', '−', { v: step })}<div><output id="amt">${eur(amount)}</output><span id="hint"></span></div>${btn('inc', '+', { v: step })}</div>
    <div class="scale">${band}<input type="range" id="slide" aria-label="${buying ? tl('Jouw vraagprijs') : tl('Jouw bod')}" min="0" max="${max}" step="5" value="${amount}"></div>${key2 ? `<p class="keys">${key2}</p>` : ''}
    ${full ? `<p class="warn">${c.it && isBig(c.it) ? tl`Je parkeerplaats is vol. Verkoop eerst iets, of maak hem groter.` : tl`Je opslagkamer is vol. Zet iets in de etalage of veil iets.`}</p>` : ''}
    <div class="row">${btn('offer', buying ? tl('Vraag dit') : tl('Bied dit'), { c: 'main', off: full })}${buying ? btn('take', tl`Verkoop voor ${eur(c.bid)}`, { c: 'alt' }) : btn('accept', tl`Koop voor ${eur(c.ask)}`, { c: 'alt', off: full || poor })}</div>`;
}
function hint() {
  const e = $('hint'), c = S.c; if (!e || !c) return; const it = cItem(), g = hidden(it) ? null : guess(it);
  if (c.t === 'buy') { const w = amount - it.paid; e.textContent = w >= 0 ? tl`${eur(w)} winst` : tl`${eur(-w)} verlies`; e.className = w >= 0 ? 'good' : 'badt'; return; }
  if (!g) { e.textContent = tl('puur gokken'); e.className = ''; return; }
  const lo = g[0] - amount, hi = g[1] - amount; e.className = lo >= 0 ? 'good' : hi <= 0 ? 'badt' : '';
  e.textContent = lo >= 0 ? tl('ziet er goed uit') : hi <= 0 ? tl('te duur!') : tl('kan goed of slecht uitpakken');
}
const MOODTXT = { haast: tl('heeft haast'), sluw: tl('is een sluwe vos'), naief: tl('weet er weinig van'), trots: tl('is snel beledigd'), aardig: tl('is vriendelijk'), kenner: tl('is een kenner') };
function panel() {
  const c = S.c;
  if (!c && gekozen()) return `${card(gekozen(), 0)}${look in KAST ? '' : btn('next', S.left ? tl('Laat klant binnen') : tl('Sluit de winkel'), { c: 'main wide' })}`;
  if (!c && look in KAST) return kastPaneel();
  if (!c) return `<h2>${S.left ? S.at === 'thuis' ? esc(myShop()) : `${STORES[S.at].n}, ${STORES[S.at].city}` : tl('Sluitingstijd')}</h2><p>${S.ev.c || S.ev.cop ? `<b>${tl`Nieuws:`}</b> ${S.ev.t}` : S.left && !isOpen() ? tl('Je winkel is nog dicht. Laat je eerste klant binnen, dan gaat de deur open.') : S.left ? tl('Je hoort de deurbel al bijna gaan.') : tl('Tijd om de kas op te maken.')}</p>${coachHtml(null)}${btn('next', S.left ? tl('Laat klant binnen') : tl('Sluit de winkel'), { c: 'main wide' })}${S.left ? '' : extraKnop()}<div class="idle">${S.debt ? `<div class="goal"><p><span>${tl`Schuld ${eur(S.debt)}`}</span><span>${S.won ? '' : days(Math.max(1, DEADLINE - S.day + 1))}</span></p><div class="prog"><i style="width:${Math.max(0, 100 - S.debt / DEBT * 100)}%"></i></div></div>` : ''}${S.order ? orderHtml(S.order) : ''}${S.auc ? btn('port', tl('Terug naar de veiling'), { c: 'alt wide' }) : ''}</div>`;
  const it = c.t === 'cop' ? null : cItem() || c.sold, next = btn('next', S.left ? tl('Volgende klant') : tl('Sluit de winkel'), { c: 'main wide' });
  if (c.done) {
    const good = c.done === 'deal', here = good && c.it && c.t !== 'pawn' && cur(it), t = c.t === 'cop' ? (c.hit.length ? tl('Gestolen waar in beslag genomen') : tl('Alles in orde. Reputatie omhoog!')) : c.done === 'gone' ? tl('Geen deal') : c.t === 'buy' ? (c.win >= 0 ? tl`${eur(c.win)} winst!` : tl`${eur(-c.win)} verlies`) : c.t === 'pawn' ? tl`${eur(it.paid)} uitgeleend` : c.t === 'swap' ? (c.diff >= 0 ? tl`Goed geruild: ${eur(c.diff)} erbij` : tl`Slecht geruild: ${eur(-c.diff)} eraf`) : tl`${D(it).n} is van jou`;
    return `<div class="done"><h2>${t}</h2>${here ? `<p>${tl`Betaald ${eur(it.paid)}, waard ${eur(worth(it))}. ${isBig(it) ? tl('Staat op je parkeerplaats.') : cur(it).shown ? isVloer(it) ? tl('Staat op je showvloer.') : groepVan(it) === 'balie' ? tl('Ligt in de toonbank.') : groepVan(it) === 'muur' ? tl('Hangt aan de muur.') : tl('Staat in je vitrine.') : tl('Ligt in je opslagkamer.')}`}</p>` : c.t === 'pawn' && good ? `<p>${isBig(it) ? tl`${D(it).n} staat ${c.days} dagen achter slot en grendel.` : tl`${D(it).n} ligt ${c.days} dagen in je kluis.`}</p>` : ''}${c.note ? `<p>${c.note}</p>` : ''}</div>${coachHtml(c)}${here && !cur(it).shown && !isBig(it) ? btn('show', zetTekst(cur(it)), { v: it.uid, c: 'alt wide', off: !canShow(cur(it)) }) : ''}${next}`;
  }
  if (moetMee(c)) return `<div class="title"><h2>${D(it).n}</h2></div><p class="info">${c.t === 'buy' ? tl`${c.p.name} wil deze kopen. Hij staat buiten op je parkeerplaats.` : tl`${c.p.name} heeft hem buiten neergezet. Loop mee, bekijk hem goed en doe daar je bod.`}</p>${btn('mee', tl('Loop mee naar buiten'), { c: 'main wide' })}<div class="tools los">${tool('refuse', tl('Weigeren'))}</div>`;
  const g = c.give && S.stock.find(i => i.uid === c.give), box = hidden(it);
  const deal = c.t === 'swap' ? [tl('Wil jouw'), `${D(g).n}, ${eur(worth(g))}`] : c.t === 'buy' ? [tl`${c.p.name} biedt`, eur(c.bid)] : c.t === 'pawn' ? [tl`Wil ${c.days} dagen lenen`, eur(c.ask)] : [tl`${c.p.name} vraagt`, eur(c.ask)];
  return `<div class="title"><h2>${box ? tl('Gesloten kist') : D(it).n}</h2>${box ? chip(tl('Inhoud onbekend'), '#e0d8cb') : chips(it)}</div>
    ${coachHtml(c) || `<p class="info">${c.note || (box ? tl('Niemand weet wat erin zit. Het kan een schat zijn, of een lavalamp.') : INFO[it.id])}</p>`}
    <div class="cards"><div class="ask"><span>${deal[0]}</span><b class="${c.t === 'swap' ? 'small' : ''}">${deal[1]}</b></div><div class="est"><span>${it.known ? tl('Echte waarde') : tl('Jij schat')}</span><b class="${box || !guess(it) || !it.known ? 'small' : ''}">${box ? tl('geen idee') : range(it)}</b></div></div>
    ${c.t === 'pawn' ? `<p class="fine">${tl`Komt ${c.p.name} terug, dan krijg je ${Math.round(interest() * 100)}% extra. Zo niet, dan is het van jou.`}</p>` : ''}
    <div class="tools">${c.box ? tool('peep', tl`Open voor ${eur(peepCost())}`, { off: S.cash < peepCost() }) + tool('shake', tl('Schudden'), { off: c.shook }) : c.t !== 'buy' ? tool('inspect', tl('Loep'), { off: it.insp }) + (c.t === 'sell' ? tool('origin', tl('Herkomst'), { off: c.asked }) : '') + tool('expert', tl`Expert ${hired('expert') ? tl('gratis') : eur(expertCost(it))}`, { off: it.exp || S.cash < expertFee(it) }) : it.knownFake && !c.honest ? tool('confess', tl('Zeg: het is nep')) : ''}${it.knownFake && c.t !== 'buy' ? tool('fake', tl('Aangifte'), { c: 'bad' }) : c.shady ? tool('police', tl('Politie'), { c: 'bad' }) : ''}${tool('refuse', tl('Weigeren'))}</div>
    ${c.t === 'swap' ? btn('swap', tl('Ruilen!'), { c: 'main wide' }) : haggle(c, it)}`;
}
const cur = it => S.stock.find(i => i.uid === it.uid);
/** Bouwt de winkel alleen opnieuw als er een andere klant is, zodat animaties doorlopen. */
let plaats = '', look = 'buiten', lookFor = '', staatEr = ''; // staatEr: welke klant al is binnengelopen, die blijft daarna staan
function shop() {
  ['balie', 'vitrine', 'muur', 'vloer', 'parkeer'].forEach(zetels);
  const c = S.c, visit = [S.day, S.left, c ? c.p.seed + c.t : '-'].join(); if (visit !== lookFor) { lookFor = visit; look = c ? werkplek() : isOpen() ? 'zaal' : 'buiten'; vel = 0; }
  if (look === 'balie' && !c) { look = 'zaal'; vel = 0; }
  vel = Math.max(0, Math.min(vel, vellen(look) - 1));
  const key = [zaak, look, vel, look === 'balie' ? '' : S.stock.map(i => i.uid + (i.shown ? tagPrice(i) + 'p' + i.plek : '')).join() + S.pawns.length, S.day, S.left, niv(), c ? c.p.seed + c.t + (c.box ? 'dicht' : '') + (c.mee ? 'mee' : '') : '-', S.pand, showCap(), vloerCap(), lotCap(), verfVan(), S.use.th, S.use.cat, S.at, isOpen(), Object.keys(ploeg()), S.stock.filter(teKlussen).length, JSON.stringify(S.ik), postersHier().join('+')].join().replace(/"/g, ''), m = $('main'), zelfde = plaats === look + vel, py = $('panel') ? $('panel').scrollTop : 0; plaats = look + vel; let st = $('stage'), fresh = !st || st.dataset.key !== key;
  if (fresh) {
    const smal = c && look === werkplek(); m.innerHTML = `<section class="stage${isOpen() ? ' open' : ''}${smal ? '' : ' ruim'}${!smal && look === 'parkeer' && verdiepingen() ? ' hoog' : ''}" id="stage" style="--h:${look === 'parkeer' ? lotHoog() : 322}" data-key="${key}">${look === 'balie' ? shopSvg() : VIEW[look]()}<div id="bub"></div><div id="stamp"></div><div id="praat" hidden></div>${smal ? viewNav(look) : ''}${look === 'balie' ? ikOog() : ''}${look in KAST ? terugKnop() : ''}${look === 'zaal' && D3ZALEN.includes(skinOf()) ? `<button type="button" id="b-drie" data-a="drie">${tl('3D-winkel')}</button>` : ''}</section>${smal ? '' : viewNav(look)}<section class="panel" id="panel"></section>`; st = $('stage');
    if (c && look === werkplek()) {
      const nieuw = staatEr !== visit + look; staatEr = visit + look;
      $('who').innerHTML = `<g${nieuw ? ' class="enter"' : ''}><g class="breathe" id="face"></g></g>`;
      const it = c.t === 'cop' ? null : c.it || c.sold || S.stock.find(i => i.uid === c.uid);
      if (it && look === 'balie' && !buitenKlant(c)) $('thing').innerHTML = `<g${nieuw ? ' class="drop"' : ''}>${el(66, 283, 42, 5, '#1c123055')}<svg x="14" y="180" width="104" height="104" viewBox="-6 -6 112 112" class="item">${art(it)}</svg></g>`;
      $('bub').innerHTML = `<div class="bubble" aria-live="polite"><b>${c.p.name}</b><small>${c.p.cop ? 'controle' : MOODTXT[c.p.type]}</small><span id="say"></span></div>${c.done ? '' : '<div class="pat" id="pat"></div>'}`;
      if (nieuw && it && !c.done && look === 'balie' && !buitenKlant(c)) setTimeout(() => sound('drop'), 420);
    }
  }
  if (fresh) mobStart(look);
  if (!home && !S.versleept && !S.sleeptip && !c && (look in KAST || look === 'parkeer') && inGroep(KAST[look] || look).length) { S.sleeptip = 1; toast(tl('Houd iets 2 seconden vast om het te verplaatsen.')); }
  const sh = opPlek('vitrine').map(i => [i.uid, i.plek]).join() + showCap(); if ($('shelves') && $('shelves').dataset.n !== sh) { if (!fresh) $('shelves').innerHTML = shelfSvg(); $('shelves').dataset.n = sh; }
  if (c && look === werkplek()) {
    const f = $('face'), sig = c.mood + '|' + c.done + '|' + c.pat;
    if (f.dataset.m !== sig) {
      const first = !f.dataset.m; f.dataset.m = sig; f.innerHTML = c.mee ? shade(0, 0, 14, 3) + human(who(c.p), 'v', c.mood === 2 ? POSE.zwaai : POSE.v) : face(c.p, c.mood); f.setAttribute('class', 'breathe' + (first ? '' : c.mood === 0 ? ' angry' : c.mood === 2 ? ' happy' : ' nod'));
      const p = $('pat'); if (p) { p.innerHTML = c.done ? '' : `<span>${tl`geduld`}</span>${Array.from({ length: Math.max(c.patMax || 0, c.pat) }, (_, i) => `<i class="${i < c.pat ? 'f' : ''}"></i>`).join('')}`; p.setAttribute('aria-label', tl`Geduld ${c.pat}`); p.className = 'pat' + (c.pat <= 1 ? ' low' : ''); }
    }
    if (c.done === 'deal' && (c.t === 'buy' || c.t === 'pawn' || cur(c.it))) $('thing').setAttribute('class', c.t === 'buy' ? 'sold' : c.mee ? '' : 'mine');
    speak();
  }
  $('panel').innerHTML = panel(); hint(); if (fresh && zelfde) $('panel').scrollTop = py; merkKeuze();
  document.querySelectorAll('.pulse').forEach(e => e.classList.remove('pulse')); const h = document.querySelector('.coach'), t = h && $(h.dataset.hint); if (t) t.classList.add('pulse');
}
function stamp(t, good) { const e = $('stamp'); if (e) e.innerHTML = `<b class="${good ? 'g' : 'r'}">${t}</b>`; }

/* ---------- andere schermen ---------- */
/** Wat er op de knop staat om iets te koop te zetten. */
const zetTekst = it => { const g = groepVan(it); return canShow(it) ? g === 'vloer' ? tl('Zet op de showvloer') : g === 'balie' ? tl('Leg in de toonbank') : g === 'muur' ? tl('Hang aan de muur') : tl('Zet in de vitrine') : g === 'vloer' ? tl('De showvloer is vol') : g === 'balie' ? tl('De toonbank is vol') : g === 'parkeer' ? tl('Je parkeerplaats is vol.') : g === 'muur' ? tl('De muur is vol') : tl('De vitrine is vol'); };
/** Een museumstuk is een echt artefact of een echte opgraving. Geeft 'kan', 'al' (staat er al) of 'nep'; niets voor gewone spullen. */
const museumStaat = it => !['artefact', 'opgraving'].includes(D(it).cat) ? '' : S.museum.includes(it.id) ? 'al' : it.fake ? 'nep' : 'kan';
const museumRegel = it => { const m = museumStaat(it); return m ? `<p class="musregel">${m === 'al' ? tl('Dit museumstuk heb je al in je museumkast. Je kunt het gewoon verkopen.') : m === 'nep' ? tl('Dit is nep en mag niet in je museumkast.') : S.museum.length < MUSEUMMAX ? tl`Dit is een museumstuk. In je museumkast laat het alle kopers ${MUSEUM[S.up.zaal]}% meer betalen, maar daarna kun je het niet meer verkopen.` : tl('Dit is een museumstuk. Je hebt al de hoogste bonus, maar het maakt je verzameling completer. Daarna kun je het niet meer verkopen.')}</p>${m === 'kan' ? btn('museum', tl('Zet in je museumkast'), { v: it.uid, c: 'main' }) : ''}` : ''; };
const lockOf = it => { const c = S.c && !S.c.done ? S.c : null; return c && (it.uid === c.uid || it.uid === c.give); };
function card(it, i) {
  const on = open === it.uid, d = D(it), o = S.order, lock = lockOf(it), win = worth(it) - it.paid, pct = Math.round(it.tag * 100);
  return `<article class="${on ? 'on' : ''}" style="--c:${RARE[rarity(it.id)].c};--i:${i}"><button type="button" id="it-${it.uid}" data-a="open" data-v="${it.uid}" aria-expanded="${on}"><span class="art">${pic(it.id)}${o && o.id === it.id ? `<em>${tl`gezocht!`}</em>` : ''}</span><b>${d.n}</b>${museumStaat(it) === 'kan' ? `<span class="mus">${tl('museumstuk')}</span>` : ''}${on ? `<span class="chips">${chips(it)}</span><span class="info">${INFO[it.id]}</span>` : ''}<span class="price">${it.shown ? tl`Kaartje ${eur(tagPrice(it))}` : tl`Waard ${eur(worth(it))}`}</span></button>${on ? `<div class="acts"><p class="sums"><span>${tl`Betaald`}<b>${eur(it.paid)}</b></span><span>${tl`Waard`}<b>${eur(worth(it))}</b></span><span>${win >= 0 ? tl('Winst') : tl('Verlies')}<b class="${win >= 0 ? 'good' : 'badt'}">${eur(Math.abs(win))}</b></span></p>${lock ? `<p>${tl`Een klant onderhandelt hier nu over.`}</p>` : `
    ${museumRegel(it)}${it.shown ? `<div class="tagrow">${btn('tagdown', '−', { v: it.uid, off: it.tag < .85 })}<p><b>${eur(tagPrice(it))}</b>${it.tag <= 1.05 ? tl('gaat snel weg') : it.tag <= 1.35 ? tl('eerlijke prijs') : it.tag <= 1.65 ? tl('flink aan de prijs') : tl('voor geduldige verkopers')}</p>${btn('tagup', '+', { v: it.uid, off: it.tag > 1.95 })}</div>${isBig(it) ? '' : btn('hide', tl('Naar de opslag'), { v: it.uid, off: !D(it).card && bulky() >= storeCap() })}` : btn('show', zetTekst(it), { v: it.uid, c: 'main', off: !canShow(it) })}
    ${d.pack ? btn('unpack', tl('Scheur open!'), { v: it.uid, c: 'main' }) : ''}${it.cond < 3 && !d.pack ? btn('repair', tl`Opknappen voor ${eur(repairCost(it))}`, { v: it.uid, off: S.cash < repairCost(it) || repairsLeft() < 1 }) : ''}${btn('auction', tl('Naar de veiling'), { v: it.uid })}${S.stores.length > 1 ? btn('stuur', tl('Naar een andere winkel'), { v: it.uid }) : ''}${it.fake ? btn('report', tl('Aangifte van vervalsing'), { v: it.uid }) : ''}${btn('dump', tl`Nu weg voor ${eur(dumpPrice(it))}`, { v: it.uid })}
    ${o && o.id === it.id ? btn('deliver', tl`Lever voor ${eur(o.pay)}`, { v: it.uid, c: 'main' }) : ''}`}</div>` : ''}</article>`;
}
/** Eén vakje dat zegt hoeveel plekken er nog vrij zijn; zo blijf je alles wat er staat in één keer zien. */
const vrijVak = n => n > 0 ? `<div class="empty">${n === 1 ? tl('nog 1 plek vrij') : tl`nog ${n} plekken vrij`}</div>` : '';
const orderHtml = o => `<div class="order">${pic(o.id)}<p><b>${tl`Gezocht: ${ITEMS[o.id].n}`}</b><br>${tl`Een verzamelaar betaalt ${eur(o.pay)}, ${days(o.due - S.day + 1)}.`}</p></div>`;
/** Spullen: wat klanten zien staat bovenaan, met elke plek op een eigen blad. Opslag, kluis en museumkast staan er apart onder. */
const PLEKBLAD = { vitrine: ['etalage', tl('Vitrine')], balie: ['toonbank', tl('Toonbank')], muur: ['muur', tl('Muur')], vloer: ['vloer', tl('Vloer')], parkeer: ['auto', tl('Parkeerplaats')] }, KASTBLAD = { opslag: ['doos', tl('Opslag')], kluis: ['kluis', tl('Kluis')], museum: ['museum', tl('Museumkast')] };
/** Wat er op elk blad staat, en hoeveel er past. */
const TELBLAD = { vitrine: () => [showUse(), showCap()], muur: () => [muurUse(), muurCap()], balie: () => [balieUse(), balieCap()], vloer: () => [vloerUse(), vloerCap()], parkeer: () => [lot().length, lotCap()], opslag: () => [bulky(), storeCap()], kluis: () => [S.pawns.length], museum: () => [S.museum.length, BYCAT.artefact.length + BYCAT.opgraving.length] };
let blad = 'vitrine';
/** Op welk blad iets ligt. */
const bladVan = it => it.shown ? groepVan(it) : 'opslag';
/** Drie van dezelfde soort in je winkel lokt kopers die meer betalen. */
const themaRegel = () => { const themes = Object.keys(CATS).filter(themed); return `<p class="fine">${themes.length ? tl`Thema-etalage actief: ${themes.map(t => low(CATS[t].n)).join(tl(' en '))}. Kopers betalen 10% meer.` : tl('Zet 3 spullen van dezelfde soort neer voor een thema-etalage: kopers betalen dan 10% meer.')}</p>`; };
const telKop = (n, k) => `${n} <small>${TELBLAD[k]().join('/')}</small>`, plekBlad = (k, n, t) => { const [u, c] = TELBLAD[k](); return `<section class="page"><h1>${telKop(n, k)}</h1><p>${t}</p><div class="grid">${inGroep(k).map(card).join('')}${vrijVak(c - u)}</div>${k === 'vitrine' || k === 'muur' ? themaRegel() : ''}</section>`; };
const BLAD = {
  vitrine: () => plekBlad('vitrine', tl('Vitrine'), tl('Grotere spullen staan op de planken van de vitrine, links en rechts in je winkel.')),
  muur: () => plekBlad('muur', tl('Aan de muur'), tl('Hier hangen schilderijen, wapens, gitaren en kleding.')),
  vloer() { const q = inGroep('vloer'); return `<section class="page"><h1>${tl`Showvloer`} <small>${q.length}/${vloerCap()}</small></h1><p>${tl`Kanonnen, harnassen, vleugels en ander groot spul past niet op een plank. Dat staat in eigen vakken op de vloer, langs de rechtermuur van de winkelzaal.`}</p><div class="grid">${q.map(card).join('')}${vrijVak(vloerCap() - q.length)}</div></section>`; },
  balie() { const q = inGroep('balie'); return `<section class="page"><h1>${tl`Toonbank`} <small>${q.length}/${balieCap()}</small></h1><p>${tl`Klein spul zoals ringen, munten en horloges ligt in de glazen toonbank in de winkelzaal.`}</p><div class="grid">${q.map(card).join('')}${vrijVak(balieCap() - q.length)}</div></section>`; },
  parkeer() { const p = lot(); return `<section class="page"><h1>${tl`Parkeerplaats`} <small>${p.length}/${lotCap()}</small></h1><p>${tl`Auto's en andere grote dingen staan buiten, waar iedereen ze kan bewonderen. Houd iets in je winkel 2 seconden vast om het te verplaatsen.`}</p><div class="grid">${p.map(card).join('')}${vrijVak(lotCap() - p.length)}</div></section>`; },
  opslag() {
    const b = storage().filter(i => !D(i).card), k = binder();
    return `<section class="page store"><h1>${tl`Opslagkamer`} <small>${b.length}/${storeCap()}</small></h1><p>${tl`Alles wat je koopt komt hier binnen. Nog ${repairsLeft()} keer opknappen vandaag.`}</p>
    <div class="grid">${b.map(card).join('')}${vrijVak(storeCap() - b.length)}</div>
    <p class="fine">${tl`De veiling betaalt morgenochtend, meestal 55 tot 95% van de waarde. Vervalsingen worden geweigerd.`}</p></section>
    ${k.length ? `<section class="page binder"><h1>${tl`Kaartenmap`} <small>${k.length}</small></h1><p>${tl`Losse kaarten nemen geen opslagruimte in.`}</p><div class="grid">${k.map(card).join('')}</div></section>` : ''}`;
  },
  kluis: () => `<section class="page vault"><h1>${tl`Kluis`} <small>${S.pawns.length}</small></h1>${S.pawns.length ? S.pawns.map(p => `<div class="order">${pic(p.it.id)}<p><b>${D(p.it).n}</b> ${tl`van ${p.name}`}<br>${tl`${eur(p.loan)} geleend, ${eur(p.back)} terug, ${days(p.due - S.day)}.`}</p></div>`).join('') : `<p>${tl`Geen beleende spullen.`}</p>`}</section>`,
  museum: () => `<section class="page vault"><h1>${tl`Museumkast`} <small>${S.museum.length}/${BYCAT.artefact.length + BYCAT.opgraving.length}</small></h1><p>${tl`Zet hier echte artefacten en opgravingen in. Elk stuk laat kopers ${MUSEUM[S.up.zaal]}% meer betalen, tot ${MUSEUMMAX} stuks. Nu: ${S.museum.length}.`}</p>${(k => `<h2>${tl('Dit kan er nu in')}</h2>${k.length ? `<div class="grid">${k.map(card).join('')}</div>` : `<p>${tl('Je hebt nu geen museumstuk in deze winkel. Je vindt ze bij klanten, op veilingen en bij opgravingen.')}</p>`}`)(S.stock.filter((it, i, a) => museumStaat(it) === 'kan' && a.findIndex(q => q.id === it.id && !q.fake) === i))}<h2>${tl('Je verzameling')}</h2><div class="museum">${[...BYCAT.artefact, ...BYCAT.opgraving].map(i => `<div class="${S.museum.includes(i) ? 'has' : ''}">${pic(i)}</div>`).join('')}</div></section>`
};
function stock() {
  const tegel = ([k, [i, t]]) => btn('blad', `<i>${icon(i)}<em>${TELBLAD[k]().join('/')}</em></i><span>${t}</span>`, { v: k, c: k === blad ? 'cur' : '' });
  return `<div class="menu plekken"><p>${tl('In je winkel')}</p><div class="tegels">${Object.entries(PLEKBLAD).map(tegel).join('')}</div><div class="apart"><p>${tl('Apart bewaard')}</p><div class="tegels">${Object.entries(KASTBLAD).map(tegel).join('')}</div></div></div>${S.order && blad === 'opslag' ? `<section class="page gezocht">${orderHtml(S.order)}</section>` : ''}${BLAD[blad]()}`;
}
const dots = (n, m) => `<span class="dots" role="img" aria-label="${tl`Niveau ${n} van ${m}`}">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join('')}</span>`;
const upRow = k => { const u = UPS[k], l = S.up[k], c = u.cost[l], dicht = c != null && locked(k); return `<div><p><b>${u.n}</b>${dots(l, u.cost.length)}${l ? `<span class="nu">${tl`Nu: ${u.d[l]}`}</span>` : ''}${c == null ? '' : `<span>${tl`Volgende: ${u.d[l + 1]}`}</span>`}${dicht ? `<span class="nu">${tl`Hiervoor moet je eerste winkel niveau ${nivVoor(k)} zijn.`}</span>` : ''}</p>${c == null ? `<span class="maxed">${tl`compleet`}</span>` : btn('upgrade', eur(kost(c)), { v: k, c: 'alt', off: S.cash < kost(c) || dicht })}</div>`; };
/** Het eigen voordeel van een plek. */
const plusHtml = k => PLUS[k] ? `<br><b class="plus">★ ${tl`Voordeel: ${PLUS[k][2]}`}</b>` : '';
const catList = c => c.map(k => low(CATS[k].n)).join(', ').replace(/, ([^,]*)$/, (m, a) => tl(' en ') + a);
const pct = n => n.toLocaleString(LANG, { maximumFractionDigits: 1 });
/** Hoe vaak iets zeldzaams langskomt, nu en na de volgende stap. */
const fameHtml = () => { const f = Math.min(FAMEMAX, fame()), now = odds(), next = odds(f + 1); return `<div class="fame"><p><b>${tl`Faam ${f} van ${FAMEMAX}`}</b> ${tl`Elke verbouwing en elke winkel in een andere stad geeft 1 faam. Hoe meer faam, hoe vaker klanten iets zeldzaams meebrengen.`}</p>${RARE.map((r, i) => `<div><span>${r.n}</span><i><u style="width:${Math.max(2, now[i])}%;background:${r.c}"></u></i><em>${pct(now[i])}%${f < FAMEMAX && i > 1 ? ` <small>→ ${pct(next[i])}%</small>` : ''}</em></div>`).join('')}</div>`; };
/** Waar je iets het vaakst tegenkomt. */
const whereTo = id => { const c = ITEMS[id].cat; if (STADVAN[id]) return tl`Alleen te vinden in jouw winkel in ${STORES[STADVAN[id]].city}.`; if (c === 'wonder') return tl('Uiterst zeldzaam. Duikt pas op als je schuldenvrij bent en genoeg geld in kas hebt.'); if (c === 'opgraving') { const [k, l] = VONDSTPLEK[id]; return tl`Alleen op te graven bij: ${SITES[k].n}, laag ${l}. Nooit in een winkel te koop.`; } if (AIRONLY.includes(c) && c !== 'bagage') return c === 'zee' ? tl('Alleen in containers bij de haven.') : tl('Alleen op de luchthaven.'); const p = [...Object.values(STORES).filter(s => s.cats.includes(c) || (s.hot || []).includes(id)).map(s => s.city), ...PANDEN.flatMap((q, i) => q.cats.includes(c) ? [tl`thuis (niveau ${i + 1})`] : [])]; return `${p.length ? tl`Kom je het vaakst tegen in: ${p.join(', ')}.` : tl('Duikt overal zelden op.')}${c === 'bagage' ? tl(' En op de luchthaven.') : c === 'legende' ? tl(' Verschijnt pas als je schuld is afgelost.') : ''}`; };
const personCard = (F, n, t, on, foot) => `<div class="${on ? 'on' : ''}"><svg viewBox="92 36 216 200" aria-hidden="true">${face({ F }, on ? 2 : 1)}</svg><div><b>${F.name}, ${low(n)}</b><p>${t}</p>${foot}</div></div>`;
const wage = (pay, due) => tl`Loon ${eur(pay)}, ${days(Math.max(1, due - S.day))}`;
/** De beheerders voor je andere winkels. Met een winkel (k) erbij: kiezen wie daar gaat staan. */
const bossCards = k => Object.entries(BOSSES).filter(([w]) => !k || !postOf(w)).map(([w, M]) => { const p = postOf(w), free = unmanned();
  return personCard(M.F, M.n, `${M.t} <b class="spot">${tl`${M.cust} klanten per dag`}</b>`, !!p, p ? `<span class="maxed">${tl`Runt ${esc(storeName(p))}.`} ${wage(M.pay, S.boss[p].due)}</span><div class="row">${S.stores.length > 2 ? btn('bossto', tl('Andere winkel'), { v: w, c: 'main' }) : ''}${btn('bossfire', tl('Ontslaan'), { v: w })}</div>`
    : btn('bosshire', tl`Huur in: ${eur(M.pay)} per week`, { v: k ? `${w}:${k}` : w, c: 'main', off: S.cash < M.pay || !free.length })); }).join('');
/** De schuifknop voor wat een beheerder per nacht mag uitgeven. Hij werkt zonder opnieuw te tekenen, zie de luisteraars onderaan. */
const limietZin = k => { const n = limiet(k); return n == null ? tl`Nu ${BOSSDEEL * 100}% van je kas. Schuif om zelf een limiet te kiezen.` : n ? tl('Meer koopt deze beheerder niet in.') : tl('Koopt niets in, verkoopt alleen.'); };
const limietNu = k => limiet(k) ?? Math.max(0, Math.round(S.cash * BOSSDEEL));
const limietHtml = k => { const top = limietTop(k); const los = limietLos === k; return `<div class="limiet${los ? ' los' : ''}" data-slot="${k}"><p>${tl('Mag per nacht uitgeven:')} <b>${eur(limietNu(k))}</b></p><div class="scale"><input type="range"${los ? '' : ' disabled'} data-limiet="${k}" data-top="${top}" min="0" max="100" step=".5" value="${limietStand(limietNu(k), top).toFixed(1)}" aria-label="${tl('Mag per nacht uitgeven:')} ${esc(storeName(k))}"></div><small>${limietZin(k)}</small><small class="slotzin">${slotZin(los)}</small></div>`; };
function limietSchuif(e) { const k = e.dataset.limiet, d = e.closest('.limiet'); zetLimiet(k, limietVan(+e.value, +e.dataset.top)); d.querySelector('b').textContent = eur(limiet(k)); d.querySelector('small').textContent = limietZin(k); }
/** De schuif zit op slot, zodat je hem niet per ongeluk verzet. Twee keer tikken maakt hem los; even later gaat hij vanzelf weer dicht. */
let limietLos = null, slotKlok = 0, slotTik = { k: null, t: 0 };
const slotZin = los => los ? tl('Je kunt nu schuiven. Daarna gaat hij vanzelf op slot.') : tl('Op slot. Tik twee keer om te schuiven.');
function slotZet(k, ms) {
  clearTimeout(slotKlok); limietLos = k; if (k) slotKlok = setTimeout(slotZet, ms, null);
  document.querySelectorAll('.limiet').forEach(d => { const los = d.dataset.slot === k; if (d.classList.contains('los') === los) return; d.classList.toggle('los', los); d.querySelector('input').disabled = !los; d.querySelector('.slotzin').textContent = slotZin(los); });
}
document.addEventListener('click', e => {
  const s = e.target.closest && e.target.closest('.limiet .scale'), k = s && s.parentNode.dataset.slot; if (!k || k === limietLos) { slotTik.k = null; return; }
  if (slotTik.k === k && e.timeStamp - slotTik.t < 500) { slotTik.k = null; slotZet(k, 6000); sound('tap'); } else slotTik = { k, t: e.timeStamp };
});
/** Wie waar staat, met de duurste winkel bovenaan. Per winkel kies je zelf wie er komt. */
const bossRooster = () => `<h2>${tl`Wie staat waar?`}</h2><p>${tl`Kies per winkel zelf je beheerder. Staat er al iemand, dan ruilen ze van plek.`}</p>${Object.keys(S.boss).length && S.stores.length > 2 ? btn('bossbest', tl('Zet de besten in de duurste winkels'), { c: 'alt wide' }) : ''}<div class="archs rooster">${winkelRang().map(k => { const M = bossOf(k); return `<div class="arch${M ? '' : ' leeg'}">${M ? kopKlein(M.F) : '<i class="archkop">?</i>'}<span><b>${esc(storeName(k))}</b><small>${k === 'thuis' ? '' : `${STORES[k].city}. `}${M ? `${M.F.name}, ${low(M.n)}` : tl('Dicht: er is geen beheerder.')}</small></span>${btn('bosspick', M ? tl('Wissel') : tl('Kies'), { v: k, c: M ? 'alt' : 'main' })}${M ? limietHtml(k) : ''}</div>`; }).join('')}<div class="arch ik"><i class="archkop">★</i><span><b>${esc(storeName(S.at))}</b><small>${tl`Hier sta jij zelf.`}</small></span></div></div><h2>${tl`Alle beheerders`}</h2>`;
/** Een rij knoppen met winkels voor een beheerder, met wie er nu staat. */
const bossWaar = (who, l, a = 'bossto') => `<div class="archs">${l.map(k => { const M = bossOf(k); return `<button type="button" class="arch" data-a="${a}" data-v="${who}:${k}">${M ? kopKlein(M.F) : '<i class="archkop">?</i>'}<span><b>${esc(storeName(k))}</b><small>${k === 'thuis' ? '' : `${STORES[k].city}. `}${!M ? tl('Nu leeg.') : S.boss[k].who === who ? tl('Staat hier nu.') : tl`Ruilen met ${M.F.name}.`}</small></span></button>`; }).join('')}</div>`;
const bossPage = () => `<section class="page bazen" id="bazen"><h1>${tl`Beheerders`} <small>${Object.keys(S.boss).length}/${S.stores.length - 1}</small></h1><p>${tl`Jij staat altijd in één winkel. Voor elke andere winkel huur je een beheerder in. Die koopt, verkoopt en bewaart daar spullen, net als jij.`}</p>${S.stores.length < 2 ? `<p class="fine">${tl`Je hebt nog maar één winkel. Koop er eerst een in een andere stad.`}</p>` : unmanned().length ? '' : `<p class="fine">${tl`Al je winkels zijn bezet.`}</p>`}${S.stores.length > 1 ? bossRooster() : ''}<div class="panden">${bossCards()}</div></section>`;
/** Wat er op de kaart van een andere winkel staat: wie er werkt, hoe het gisteren ging en wat er ligt. */
function branchHtml(k) {
  const M = bossOf(k), B = branch(k), l = M && B.log, n = B.stock.length;
  return `${M ? `<span class="maxed">${tl`${M.F.name} runt deze winkel`}</span>${l ? `<p>${tl`Gisteren ${l.b} gekocht en ${l.s} verkocht. Winst: ${eur(l.win)}.`}</p>` : ''}${limietHtml(k)}` : `<p class="warn">${tl`Dicht: er is geen beheerder.`}</p>${btn('bosspick', tl('Kies een beheerder'), { v: k, c: 'main' })}`}${n ? btn('peekin', tl`Bekijk de voorraad (${n})`, { v: k }) : ''}`;
}
/** De voorraad van een andere winkel. Je kunt er iets ophalen. */
function peekIn(k) {
  const L = [...branch(k).stock].sort((a, b) => worth(b) - worth(a));
  modal(`<h1>${esc(storeName(k))}</h1><p>${L.length ? tl`Hier ligt voor ${eur(L.reduce((a, i) => a + worth(i), 0))} aan spullen.` : tl('Hier ligt niets meer.')}</p>${L.map(i => `<div class="order">${pic(i.id)}<p><b>${D(i).n}</b><br>${tl`Betaald ${eur(i.paid)}, waard ${eur(worth(i))}`}</p>${btn('haal', tl('Haal op'), { v: `${k}:${i.uid}`, off: !D(i).card && bulky() >= storeCap() })}</div>`).join('')}${L.length && bulky() >= storeCap() ? `<p class="fine">${tl`Jouw eigen opslagkamer is vol.`}</p>` : ''}${btn('close', tl('Terug'), { c: 'main wide' })}`, 'keus');
}
const pickStore = (t, p, l, a, who) => modal(`<h1>${t}</h1><p>${p}</p>${l.map(k => btn(a, `${esc(storeName(k))}${k === 'thuis' ? '' : `, ${STORES[k].city}`}`, { v: `${who}:${k}`, c: 'main wide' })).join('')}${btn('close', tl('Terug'), { c: 'alt wide' })}`, 'keus');
/* ---------- verbouwen ---------- */
const nivNaam = (k, n = niv(k)) => k === 'thuis' ? PANDEN[n].n : STADBOUW.n[n];
/** Op de kaart van een winkel: hoe groot hij nu is, en de knop om te verbouwen. */
const nivBlok = k => { const n = niv(k), p = bouwPlan(k), klaar = p && S.at === k && !bouwSchuld(k) && S.cash >= p.cost; return `<span class="niv"><b>${tl`Niveau ${n + 1} van ${bouwTop(k) + 1}`}</b> ${nivNaam(k)}</span>${btn('bouw', p ? tl('Verbouwen') : tl('Bekijk je winkel'), { v: k, c: klaar ? 'main' : 'alt' })}`; };
/** Alles wat een niveau geeft, uitgerekend door het spel zelf. */
const nivCijfers = (k, n) => alsIn(k, () => [[tl('Klanten per dag'), custMax()], [tl('Vitrine'), showCap()], [tl('Toonbank'), balieCap()], [tl('Opslag'), storeCap()], [tl('Parkeerplekken'), lotCap()], [tl('Kopers betalen meer'), `${Math.round(3 * S.pand + 100 * stad('koper'))}%`], [tl('Hoogste niveau van de etalage'), ruimte('vitrine')], [tl('Hoogste niveau van de opslag'), ruimte('opslag')], [tl('Huur per nacht'), eur(huur())], [tl('Faam'), Math.min(FAMEMAX, fame())]], n);
let bouwKijk = 1, naReis = ''; // naReis: het bouwblad van deze winkel gaat weer open zodra je er bent
const bouwNaReis = () => { const k = naReis; naReis = ''; if (k && k === S.at && !S.c) { bouwKijk = 1; bouwBlad(k); } };
const BOUWBEELD = ['buiten', 'zaal', 'magazijn', 'parkeer'], beeldNaam = l => ({ buiten: tl('Buiten'), zaal: tl('Binnen'), magazijn: tl('Opslag'), parkeer: tl('Parkeerplaats') })[l];
/** Het bouwblad van een winkel: vier beelden, wat er verandert, en de prijs met de schuld. */
function bouwBlad(k) {
  const n = niv(k), p = bouwPlan(k), m = p && bouwKijk ? n + 1 : n, schuld = bouwSchuld(k), nu = nivCijfers(k, n), straks = p ? nivCijfers(k, n + 1) : nu, rij = nu.map(([t, a], i) => [t, a, straks[i][1]]).filter(r => !p || r[1] !== r[2]);
  const h = HOMES[n].n, h2 = p && k === 'thuis' ? HOMES[n + 1].n : h, voordeel = k === 'thuis' && p ? `<div class="lang"><dt>${tl('Eigen voordeel')}</dt><dd>${PLUS[h2][2]}</dd></div><div class="lang"><dt>${tl('Komt vaker langs')}</dt><dd>${catList(PANDEN[n + 1].cats)}</dd></div>` : '';
  modal(`<div class="bouw"><h1>${esc(storeName(k))}</h1><p><b>${tl`Niveau ${m + 1} van ${bouwTop(k) + 1}`}</b><br>${nivNaam(k, m)}</p>
    ${p ? `<div class="row wissel">${btn('bouwkijk', tl('Nu'), { v: '0:' + k, c: bouwKijk ? '' : 'on' })}${btn('bouwkijk', tl('Na de verbouwing'), { v: '1:' + k, c: bouwKijk ? 'on' : '' })}</div>` : ''}
    <div class="kwart">${alsIn(k, () => BOUWBEELD.map(l => `<figure><div class="stage open">${filmBeeld(l)}</div><figcaption>${beeldNaam(l)}</figcaption></figure>`).join(''), m)}</div>
    ${p ? `<h2>${tl('Dit krijg je erbij')}</h2>` : ''}<dl class="vgl">${rij.map(([t, a, b]) => `<div><dt>${t}</dt><dd>${p ? `${a} <i>→</i> <b>${b}</b>` : a}</dd></div>`).join('')}${voordeel}</dl>
    <p class="fine">${k === 'thuis' ? tl('Dit is je eerste winkel. Wat je hier verbouwt, helpt al je winkels.') : tl('Deze verbouwing telt alleen in deze winkel. Een beheerder krijgt er ook meer klanten door.')}</p>
    ${!p ? `<p class="maxed">${tl('Deze winkel is helemaal uitgebouwd.')}</p>` : schuld ? `<p class="warn">${tl`Los eerst de schuld van deze winkel af: nog ${eur(schuld)}.`}</p>${btn('naarkas', tl('Naar het kasboek'), { c: 'main wide' })}` : `<p>${tl`Er komt ${eur(p.debt)} schuld bij, af te lossen in ${LOANDAYS} dagen. Daarna kun je weer verder bouwen.`}</p>${S.at !== k ? `<p class="warn">${tl('Je verbouwt alleen in de winkel waar je zelf bent. Reis er dus eerst heen.')}</p>${btn('bouwreis', tl('Ga hierheen'), { v: k, c: 'main wide', off: S.c && !S.c.done })}${S.c && !S.c.done ? `<p class="fine">${tl('Help eerst je klant, dan kun je reizen.')}</p>` : ''}` : btn('verbouw', tl`Verbouw voor ${eur(p.cost)}`, { v: k, c: 'main wide', off: S.cash < p.cost })}${S.cash < p.cost ? `<p class="fine">${tl`Je mist nog ${eur(p.cost - S.cash)}.`}</p>` : ''}`}${btn('close', tl('Terug'), { c: 'alt wide' })}</div>`, 'keus');
}
/** Uitbreiden is verdeeld in groepen, elk met eigen bladen, zodat elk scherm kort blijft. */
const MENU = {
  plek: { n: tl('Locaties'), i: 'shop', b: { winkels: tl('Winkels') } },
  team: { n: tl('Team'), i: 'team', b: { personeel: tl('Personeel'), beheerders: tl('Beheerders'), archeologen: tl('Archeologen') } },
  beter: { n: tl('Verbeteren'), i: 'tools', b: { ruimtes: tl('Ruimtes'), training: tl('Training'), gereedschap: tl('Gereedschap'), kennis: tl('Kennis') } },
  lucht: { n: tl('Op pad'), i: 'kompas', b: { doelen: tl('Doelen'), lucht: tl('Veilingen'), haven: tl('Containers'), graven: tl('Opgravingen') } }
};
let group = 'plek'; const leaf = { plek: 'winkels', team: 'personeel', beter: 'ruimtes', lucht: 'lucht' };
const openLeaf = (g, b) => { tab = 'up'; group = g; if (b) leaf[g] = b; modal(''); render(); return 1; };
const LEAF = {
  winkels: () => `<section class="page cities" id="cities"><h1>${tl`Winkels`} <small>${S.stores.length}/${Object.keys(STORES).length}</small></h1><p>${tl`Koop winkels in andere steden en verbouw ze steeds groter. Elke winkel en elke verbouwing brengt een eigen schuld mee. Is die afgelost, dan kun je daar verder bouwen.`}</p>${btn('wereld', `${icon('wereld')} ${tl('Bekijk op de wereldbol')}`, { c: 'main wide wknop' })}${S.c && !S.c.done ? `<p class="fine">${tl`Help eerst je klant, dan kun je reizen.`}</p>` : ''}<div class="panden">${Object.entries(STORES).map(([k, s]) => { const own = S.stores.includes(k), here = S.at === k, wait = S.c && !S.c.done; return `<div class="${here ? 'on' : ''}${own ? ' eigen' : ''}">${cityPic(k)}<div><b>${k === 'thuis' ? esc(myShop()) : s.n}</b><p>${s.city}. ${s.t}${s.cats.length ? ` <b class="spot">${tl`Vooral ${catList(s.cats)}`}</b>` : ''}${k === 'thuis' ? plusHtml(HOMES[S.pand].n) : plusHtml(k)}</p>${own ? nivBlok(k) : ''}${here ? `<span class="maxed">${tl`Hier sta je nu`}</span>` : (own ? branchHtml(k) : '') + (!own && !isVrij('w:' + k) ? slotHtml('w:' + k) : btn('store', own ? tl('Ga hierheen') : tl`Koop voor ${eur(kost(s.cost))}`, { v: k, c: own ? 'alt' : 'main', off: wait || !own && S.cash < kost(s.cost) }))}${S.loans[k] ? `<p class="warn">${tl`Schuld: ${eur(S.loans[k].left)}, ${days(S.loans[k].due - S.day)}`}</p>` : own || !isVrij('w:' + k) ? '' : `<p>${tl`Plus ${eur(nextLoan(k))} schuld, af te lossen in ${LOANDAYS} dagen.`}</p>`}${k === 'thuis' || !own && !isVrij('w:' + k) ? '' : `<p>${tl('Huur per nacht')}: ${eur(huur(k))}</p>`}</div></div>`; }).join('')}</div>${fameHtml()}</section>`,
  personeel: () => ploegPage(),
  beheerders: () => bossPage(),
  ruimtes: () => `<section class="page rooms"><h1>${tl`Ruimtes`}</h1><div class="list">${ROOMS.map(upRow).join('')}</div></section>`,
  gereedschap: () => `<section class="page rooms"><h1>${tl`Gereedschap`}</h1><div class="list">${['loep', 'slot', 'bord'].map(upRow).join('')}</div></section>`,
  kennis: () => `<section class="page paint"><h1>${tl`Kennis`}</h1><p>${tl`Hoe meer je weet, hoe scherper je schat en hoe sneller je nep herkent. Je leert van elke deal, of uit een vakboek.`}</p>
    <div class="list">${Object.entries(CATS).map(([k, c]) => { const l = level(k); return `<div><p><b>${c.n}</b>${dots(l, KNOWMAX)}<span>${[tl('Je weet er niets van'), tl('Je kent de basis'), tl('Je bent ervaren'), tl('Je bent een expert'), tl('Handelaren vragen jou om raad'), tl('Musea bellen je op'), tl('Niemand weet er meer van dan jij')][l]}</span></p>${l >= KNOWMAX ? `<span class="maxed">${tl`compleet`}</span>` : btn('book', eur(bookCost(k)), { v: k, c: 'alt', off: S.cash < bookCost(k) })}</div>`; }).join('')}</div></section>`,
  lucht: () => airCard(),
  haven: () => portPage(),
  doelen: () => doelPage(),
  graven: () => graafPage(),
  training: () => trainPage(),
  archeologen: () => archPage()
};
function ups() {
  const m = MENU[group], now = leaf[group], bs = Object.entries(m.b), leeg = k => k === 'beheerders' && unmanned().length ? `<em>${unmanned().length}</em>` : '';
  return `<div class="menu"><div class="groepen">${Object.entries(MENU).map(([k, g]) => btn('group', icon(g.i) + `<span>${g.n}</span>${k === 'team' ? leeg('beheerders') : ''}`, { v: k, c: k === group ? 'cur' : '' })).join('')}</div>${bs.length > 1 ? `<div class="bladen${bs.length > 3 ? ' veel' : ''}">${bs.map(([k, n]) => btn('leaf', n + leeg(k), { v: k, c: k === now ? 'cur' : '' })).join('')}</div>` : ''}</div>${LEAF[now]()}`;
}
const gevelPic = (n, sky, k) => `<svg viewBox="${GEVELVAK.join(' ')}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="lucht-${n}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect x="-200" y="-300" width="800" height="700" fill="url(#lucht-${n})"/>${achterGevel(k, 0, 0, '')}<rect x="-200" y="288" width="800" height="100" fill="#4a474c"/>${shot('gevel-' + n)}</svg>`;
/** Een eigen winkel zie je precies zoals hij er buiten bij staat, met de stad erachter. */
const cityPic = k => S.stores.includes(k) ? `<div class="stage open" aria-hidden="true">${alsIn(k, () => filmBeeld('buiten'))}</div>` : gevelPic(k, PLACES[k].night ? ['#241a4d', '#8a3f86'] : k === 'cairo' || k === 'newyork' || PLACES[k].avond ? SKY[1] : SKY[0], k);
/* Stijlwinkel: kleine voorbeelden staan stil, het grote voorbeeld beweegt. */
let kind = 'th';
const withLook = (o, f) => { preview = o; try { return f(); } finally { preview = null; } };
/* Kleine dieren komen wat dichterbij, zodat ze in de winkel net zo goed te zien zijn. */
const DIERHOOG = { hond: 74, papegaai: 72, koala: 76, chinchilla: 64, hamster: 54, schildpad: 52 }, catPic = k => { const h = DIERHOOG[k] || 86; return `<svg viewBox="${23 - h / 2} ${77 - h} ${h} ${h}" aria-hidden="true">${cat(k)}</svg>`; };
const fxPic = k => k === 'confetti' ? `<svg viewBox="0 0 60 60" aria-hidden="true">${layer([[12, 14, '#ff5a4f'], [32, 10, '#ffd23f'], [46, 24, '#2ec4a6'], [18, 36, '#5cc8ff'], [38, 42, '#ff7ab0']].map(a => re(a[0], a[1], 9, 9, a[2], 2)).join(''), 4)}</svg>` : `<svg viewBox="-3 -3 30 30" aria-hidden="true">${layer(EFFECTS[k].s, 3)}</svg>`;
const thumb = (kd, k) => kd === 'th' ? withLook({ th: k }, () => shopSvg('-t-' + k)) : kd === 'cat' ? catPic(k) : fxPic(k);
const priceTag = (kd, k) => S.use[kd] === k ? tl('in gebruik') : S.own[kd].includes(k) ? tl('van jou') : `${GEM}${STYLES[kd][k].gems}`;
/** De shop bovenin: je winkel stylen of diamanten kopen. */
let shopBlad = 'stijl';
function styleShop() {
  const keus = `<div class="menu"><div class="groepen shopkeus">${[['stijl', 'stijl', tl('Winkel stylen')], ['diamant', 'gem', tl('Diamanten kopen')]].map(([k, i, n]) => btn('shopblad', `${icon(i)}<span>${n}</span>`, { v: k, c: k === shopBlad ? 'cur' : '' })).join('')}</div></div>`;
  return keus + (shopBlad === 'diamant' ? gemShop() : stijlShop());
}
/** De kleur van je muren, te koop voor diamanten. Een nieuwe kleur zie je eerst op een voorbeeld. */
function kleurKeus() {
  const nu = verfVan(), tegel = (k, w) => { const eigen = k === 'eigen' || S.walls.includes(k); return btn(eigen ? 'paint' : 'verfkijk', `<i style="background:${w.c}"></i>${w.n}<br><small>${nu === k ? tl('in gebruik') : k === 'eigen' ? tl('gratis') : eigen ? tl('van jou') : `${GEM}${w.gems}`}</small>`, { v: k, c: nu === k ? 'on' : '' }); };
  return `<div class="verfbeeld">${verfSvg()}<b>${esc(storeName(S.at))}</b></div><div class="walls">${verfPlek() === 'thuis' ? '' : tegel('eigen', { n: tl('Eigen stijl'), c: 'conic-gradient(#d9a72e,#a83f55,#7d6bbd,#4fae9e,#d9a72e)' })}${Object.entries(WALLS).map(([k, w]) => tegel(k, w)).join('')}</div>`;
}
function verfKijk(k) {
  const w = WALLS[k], mis = w.gems - S.gems;
  modal(`<div class="verfbeeld">${verfSvg(k)}<b>${esc(storeName(S.at))}</b></div><h1>${w.n}</h1>${gemMis(mis)}${btn('verfkoop', tl`Koop voor ${GEM} ${w.gems}`, { v: k, c: 'main wide', off: mis > 0 })}${btn('close', tl('Terug'), { c: 'alt wide' })}`);
}
const stijlShop = () => `<section class="page"><h1>${tl`Stijlwinkel`}</h1><p>${tl`Je hebt`} <b>${S.gems}</b> ${tl`${GEM} diamanten.`} ${kind === 'cat' ? tl('Elk dier koop je los en helpt op zijn eigen manier. Er werkt één dier tegelijk: dat in je winkel. Met diamanten maak je het sterker.') : kind === 'poster' ? tl('Koop een poster en kies waar hij hangt. Elke winkel heeft vijf posterplekken. Een gekochte poster mag je overal gebruiken.') : kind === 'wand' ? tl('Kleed de muur achter je kassa aan. Tik op een stuk, dan hangt het meteen in je 3D-winkel om te passen.') : kind === 'ik' ? tl('Dit poppetje staat achter je kassa.') : kind === 'kleur' ? tl('Verft de muren van de winkel waar je nu bent: de zaal, de toonbank, de vitrine en de wand. Elke winkel heeft zijn eigen kleur. Een gekochte kleur mag je overal gebruiken.') : tl('Dit is puur voor de sier.')}</p>
    <div class="seg">${[['th', tl("Thema's")], ['kleur', tl('Kleur')], ['poster', tl('Posters')], ['wand', tl('Achterwand')], ['cat', tl('Dieren')], ['ik', tl('Poppetje')], ['fx', tl('Effecten')]].map(([k, n]) => btn('kind', n, { v: k, c: kind === k ? 'cur' : '' })).join('')}</div>
    ${kind === 'th' && S.use.th !== 'klassiek' ? `<div class="terug"><p>${tl`Je gebruikt nu het thema ${THEMES[S.use.th].n}. Wat je verbouwt, zie je in de stijl van dat thema.`}</p>${btn('gewoon', tl('Terug naar de gewone winkel'), { c: 'main wide' })}</div>` : ''}${kind === 'ik' ? ikKiezer() + '</section>' : kind === 'kleur' ? kleurKeus() + '</section>' : kind === 'poster' ? posterKeus() + '</section>' : kind === 'wand' ? wandKeus() + '</section>' : `<div class="wares ${kind}">${Object.entries(STYLES[kind]).map(([k, s]) => `<button type="button" id="st-${k}" data-a="peek" data-v="${k}" class="${S.use[kind] === k ? 'on' : ''}"><span class="thumb">${thumb(kind, k)}</span><b>${s.n}</b>${kind === 'cat' ? `<small class="nut">${dierTekst(k)}</small>${S.own.cat.includes(k) ? dots(dierNiv(k), DIERTOP) : ''}` : ''}<span class="cost">${priceTag(kind, k)}</span></button>`).join('')}</div></section>`}`;
/** Bij sluitingstijd: voor diamanten nog een paar klanten. */
const extraKnop = () => { const c = extraPrijs(); return c ? btn('extra', tl`Nog ${EXTRAKLANT} klanten voor ${GEM} ${c}`, { c: 'alt wide' }) : ''; };
const gemShop = () => `<section class="page packs"><h1>${tl`Diamanten kopen`}</h1><p>${tl`Je hebt`} <b>${S.gems}</b> ${tl`${GEM} diamanten.`}</p><p>${tl`Kopen met echt geld kan nog niet. Dat gaat pas open als de game in Google Play staat.`}</p><div class="packrow">${PACKS.map(p => `<div>${GEM}<b>${p.g}</b><span>${p.eur}</span><small>${tl`binnenkort`}</small></div>`).join('')}</div></section>
    <section class="page earn"><h1>${tl`Diamanten verdienen`}</h1><p>${tl`Inloggen: vandaag is dag ${inlogKan() ? inlogDag() : S.inlog.n} van ${INLOGDAGEN}. Morgen: +${inlogPrijs(S.inlog.n >= INLOGDAGEN ? 1 : S.inlog.n + 1 + (inlogKan() ? 1 : 0))}`} ${GEM}</p><dl>${[[tl('Elke dag inloggen'), `1-2`], [tl('Elke zevende inlogdag'), INLOGWEEK], [tl`Inlogdag ${INLOGDAGEN}`, INLOGTOP], [tl('Album: 10 stuks van een soort'), GEMS.half], [tl('Album: 25 stuks van een soort'), GEMS.veel], [tl('Album: soort compleet'), GEMS.soort], [tl('Nieuwe winkel in een andere stad'), GEMS.winkel], [tl('Schuld van een winkel afgelost'), GEMS.lening], [tl('Schuld bij meneer Krook afgelost'), GEMS.schuld]].map(r => `<div><dt>${r[0]}</dt><dd>+${r[1]} ${GEM}</dd></div>`).join('')}</dl></section>`;
/** Wat een dier nu doet, en wat het op het volgende niveau doet. */
const dierBlok = (k, own) => { const n = dierNiv(k), c = dierPrijs(k); return `<p class="nut">${dierTekst(k)}</p>${dots(n, DIERTOP)}<p class="straks">${c == null ? tl('Dit dier is op zijn sterkst.') : tl`Niveau ${n + 1}: ${dierTekst(k, n + 1)}`}</p>${own && c != null ? gemMis(c - S.gems) : ''}`; };
function peek(k) {
  const s = STYLES[kind][k], own = S.own[kind].includes(k), use = S.use[kind] === k, short = !own && S.gems < s.gems;
  modal(`<div class="big ${kind}">${kind === 'th' ? withLook({ th: k }, () => shopSvg('-big')) : kind === 'cat' ? catPic(k) : fxPic(k)}</div><h1>${s.n}</h1><p>${s.d}</p>${kind === 'cat' ? dierBlok(k, own) : ''}${own ? '' : gemMis(s.gems - S.gems)}${use ? '' : btn('wear', own ? tl('Gebruik dit') : tl`Koop voor ${GEM} ${s.gems}`, { v: k, c: 'main wide', off: short })}${kind === 'cat' && own && dierPrijs(k) != null ? btn('sterker', tl`Verbeter voor ${GEM} ${dierPrijs(k)}`, { v: k, c: use ? 'main wide' : 'wide', off: S.gems < dierPrijs(k) }) : ''}${use && kind === 'th' && k !== 'klassiek' ? btn('gewoon', tl('Terug naar de gewone winkel'), { c: 'main wide' }) : ''}${btn('close', tl('Terug'), { c: 'alt wide' })}`, 'reveal');
  if (kind === 'fx') setTimeout(() => confetti(innerWidth / 2, innerHeight * .4, 30, k), 200);
}
/** Welke soorten in het album opengeklapt zijn; blijft bewaard in het spel. */
const openSoort = () => S.soorten || [];
/** Soorten op alfabet; binnen een soort eerst wat je hebt op alfabet, daarna wat je nog mist. */
const opNaam = (a, b) => a.localeCompare(b, LANG), soortenAZ = () => Object.entries(CATS).sort((a, b) => opNaam(a[1].n, b[1].n));
const plakAZ = ids => [...ids.filter(i => S.album[i]).sort((a, b) => opNaam(ITEMS[a].n, ITEMS[b].n)), ...ids.filter(i => !S.album[i])];
const plakkers = ids => `<div class="stickers">${plakAZ(ids).map(i => `<button type="button" id="al-${i}" data-a="look" data-v="${i}" class="${S.album[i] ? 'has' : ''}" style="--c:${RARE[rarity(i)].c}">${pic(i)}<span>${S.album[i] ? ITEMS[i].n : '???'}</span></button>`).join('')}</div>`;
let albumZoek = '';
/** Zonder hoofdletters en accenten, zodat 'poezie' ook 'Poëzie' vindt. */
const kaal = t => t.toLocaleLowerCase(LANG).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
function albumLijst() {
  const w = kaal(albumZoek).split(/\s+/).filter(Boolean), past = t => w.every(q => kaal(t).includes(q));
  const teller = ids => `<small>${ids.filter(i => S.album[i]).length}/${ids.length}</small>`;
  if (w.length) {
    const l = soortenAZ().map(([k, c]) => [k, c, past(c.n) ? BYCAT[k] : BYCAT[k].filter(i => past(ITEMS[i].n))]).filter(q => q[2].length);
    return l.length ? l.map(([k, c, ids], j) => `<section class="page set s${j % 4}"><h2 class="zoekkop"><span>${c.n}</span>${teller(ids)}</h2>${plakkers(ids)}</section>`).join('') : `<section class="page"><p>${tl('Niets gevonden. Probeer een ander woord.')}</p></section>`;
  }
  const alles = openSoort().length === Object.keys(CATS).length;
  return `<section class="page allesknop">${btn('soorten', alles ? tl('Alles inklappen') : tl('Alles openklappen'), { v: alles ? '' : 'alle', c: 'alt' })}</section>${soortenAZ().map(([k, c], j) => { const ids = BYCAT[k], op = openSoort().includes(k); return `<section class="page set s${j % 4}${op ? '' : ' klein'}"><h2><button type="button" class="klap" id="so-${k}" data-a="soort" data-v="${k}" aria-expanded="${op}"><span>${c.n}</span>${teller(ids)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button></h2>${op ? plakkers(ids) : ''}</section>`; }).join('')}`;
}
function album() {
  const all = Object.keys(ITEMS), n = all.filter(i => S.album[i]).length;
  return `<section class="page"><h1>${tl`Album`} <small>${n}/${all.length}</small></h1><p>${tl`Elk echt stuk dat je koopt komt in je album. Bij ${10} stuks van een soort krijg je ${eur(SOORTBONUS[10][0])}, bij ${25} stuks ${eur(SOORTBONUS[25][0])}. Een volle soort levert ${eur(SETBONUS)} op.`}</p></section>
    <div class="zoekbalk" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 1 0 0-13M15.500 15.500L20 20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg><input id="zoek" type="text" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="${tl('Zoek in je album')}" aria-label="${tl('Zoek in je album')}" value="${esc(albumZoek)}"><button type="button" id="zoekweg" data-a="zoekweg" aria-label="${tl('Wissen')}"${albumZoek ? '' : ' hidden'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></div>
    <div id="albumlijst" aria-live="off">${albumLijst()}</div>`;
}
/** Alleen de lijst verversen, zodat het toetsenbord open blijft terwijl je typt. */
function zoekAlbum(t) { albumZoek = t; $('zoekweg').hidden = !t; $('albumlijst').innerHTML = albumLijst(); const m = $('main'), b = document.querySelector('.zoekbalk'), top = b.previousElementSibling.offsetHeight; if (t || m.scrollTop > top) m.scrollTop = top; }
/** De schuld van een winkel in een andere stad. */
/** Voorbeeld van de geverfde zaal, zonder mensen en spullen. */
const verfSvg = (k = verfNu()) => { const z = zaalDiep(), x = 200 - 100 / z, y = 138 - 68 / z, g = [x, y, 200 / z, (FL + 17) * 4 / z]; return `<svg viewBox="20 -30 360 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${tl`Kleur van de winkel`}">${DARK}<rect x="${x}" y="${y}" width="${g[2]}" height="${g[3]}" fill="#bfe3ee"/>${verf(g, k)}${shot(`zaal-${skinOf()}-${z.toFixed(1)}${fnaam()}${k === 'eigen' ? '' : '-verf'}`)}</svg>`; };
const loanHtml = k => { const l = S.loans[k], deel = [.1, .25].map(p => nice(l.total * p)); return `<div class="debt"><p>${l.bouw ? schuldNaam(k) : tl`Schuld voor ${esc(storeName(k))}, ${STORES[k].city}`}</p><b>${eur(l.left)}</b><div class="prog"><i style="width:${100 - l.left / l.total * 100}%"></i></div><p>${l.bouw ? tl`Je hebt ${days(l.due - S.day)}. Daarna haalt de bank het restant uit je kas, of draait de verbouwing terug.` : tl`Je hebt ${days(l.due - S.day)}. Daarna haalt de bank het restant uit je kas, of neemt de winkel terug.`}</p><div class="row">${deel.map(n => btn('payloan', tl`Los ${eur(n)} af`, { v: `${k}:${n}`, c: 'alt', off: S.cash < n })).join('')}${btn('payloan', tl('Zoveel mogelijk'), { v: `${k}:999999`, c: 'main', off: S.cash < 1 })}</div></div>`; };
/** Alles wat er vannacht van je kas af gaat: de huur van elke winkel, de lonen die vannacht vallen en schulden die aflopen. */
function nachtBon() {
  const morgen = S.day + 1, loon = [], schuld = Object.keys(S.loans).filter(k => S.loans[k].due <= morgen); let week = 0;
  for (const w of S.stores) {
    for (const k in STAFF) if (hired(k, w)) { week += STAFF[k].pay; if (ploeg(w)[k] <= morgen) loon.push([`${staffName(k)}, ${low(STAFF[k].n)}`, STAFF[k].pay, w]); }
    if (S.boss[w]) { const M = bossOf(w); week += M.pay; if (S.boss[w].due <= morgen) loon.push([`${M.F.name}, ${low(M.n)}`, M.pay, w]); }
  }
  const kop = t => `<h3>${t}</h3>`, totaal = reserve();
  return `<div class="bon nacht"><header><b>${esc(myShop())}</b><span>${tl('Vannacht te betalen')}, ${tl`dag ${S.day}`}</span></header>
  ${kop(tl('Huur en stroom'))}<dl>${S.stores.map(k => bonRij(esc(storeName(k)), -huur(k), STORES[k].city || '')).join('')}</dl>
  ${kop(tl('Medewerkers'))}${loon.length ? `<dl>${loon.map(([t, m, w]) => bonRij(t, -m, S.stores.length > 1 ? esc(storeName(w)) : '')).join('')}</dl>` : `<p>${tl('Vannacht is er geen loondag.')}</p>`}${week ? `<p>${tl`Alle lonen samen: ${eur(week)} per week.`}</p>` : ''}
  ${schuld.length ? `${kop(tl('Schulden'))}<dl>${schuld.map(k => bonRij(schuldNaam(k), -S.loans[k].left)).join('')}</dl>` : ''}
  <dl class="tot">${bonRij(tl('Totaal vannacht'), -totaal)}</dl>${S.cash < totaal ? `<p class="badt">${tl('Er zit nu te weinig in je kas.')}</p>` : ''}</div>`;
}
function ledger() {
  const s = S.stat, left = DEADLINE - S.day + 1;
  return `<section class="page"><h1>${tl`Kasboek`}</h1>
    ${S.debt ? `<div class="debt"><p>${tl`Schuld bij meneer Krook`}</p><b>${eur(S.debt)}</b><div class="prog"><i style="width:${100 - S.debt / DEBT * 100}%"></i></div><p>${S.won ? '' : left > 1 ? tl`Nog ${left} dagen om alles af te lossen.` : tl('Vandaag is de laatste dag!')}</p><div class="row">${[100, 500].map(n => btn('pay', tl`Los ${eur(n)} af`, { v: n, c: 'alt', off: S.cash < n })).join('')}${btn('pay', tl('Zoveel mogelijk'), { v: 999999, c: 'main', off: S.cash < 1 })}</div></div>` : `<div class="debt"><p>${tl`Schuld bij meneer Krook`}</p><b>${tl`Afgelost`}</b><p>${tl`De winkel is helemaal van jou.`}</p></div>`}
    ${Object.keys(S.loans).map(loanHtml).join('')}
    ${nachtBon()}<h2>${tl('Al je winkels samen')}</h2><dl>${[[tl('Gekocht'), s.bought], [tl('Verkocht'), s.sold], [tl('Totale winst op spullen'), eur(s.profit)], [tl('Beste deal'), s.best ? tl`${eur(s.best)} op ${D2(s.bestN)}` : tl('nog geen')]].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl><div class="instel">${instRij('inst', 'tandwiel', tl('Instellingen'))}</div></section>`;
}
/** Een brede regel met een icoon ervoor; rechts wat er nu gekozen is. */
const instRij = (a, i, n, nu = '', c = '') => btn(a, icon(i) + `<span>${n}</span>${nu ? `<small>${nu}</small>` : ''}`, { c });
/** Alles wat niet met geld te maken heeft: geluid, taal, naam, uitleg en opnieuw beginnen. Op de voorpagina staat het in een venster. */
const instLijst = () => `<div class="instel">${(!home || S.phase !== 'intro') && D3ZALEN.includes(skinOf()) ? instRij('drie', 'kubus', tl('3D-winkel bekijken')) : ''}${instRij('geluid', muted ? 'off' : 'on', tl('Geluid'), muted ? tl('uit') : tl('aan'))}${instRij('acc', 'team', tl('Account'), accIn() ? esc(ACC.naam || ACC.email) : tl('gast'))}${instRij('talen', 'wereld', tl('Taal'), LANGS[LANG])}${!home || S.phase !== 'intro' ? instRij('naam', 'shop', tl('Naam van je zaak'), esc(myShop())) : ''}${instRij('help', 'vraag', tl('Speluitleg'))}${instRij('privacy', 'hangslot', tl('Privacy'))}${instRij('bronnen', 'noot', tl('Makers van de geluiden'))}${!home || S.phase !== 'intro' ? instRij('restart', 'opnieuw', tl('Nieuw spel beginnen'), '', 'weg') : ''}</div>`;
const instVenster = () => modal(`<h1>${tl`Instellingen`}</h1>${instLijst()}${btn('close', tl('Terug'), { c: 'main wide' })}`);
const instellingen = () => `<section class="page"><h1>${tl`Instellingen`}</h1><div class="snel">${btn('naarkas', tl('Terug naar het kasboek'))}</div>
    ${instLijst()}</section>`;

/* ---------- vensters ---------- */
const HELP = `<ol class="steps"><li>${pic('zakhorloge')}<p><b>${tl`Koop slim`}</b>${tl`Niemand vertelt je de prijs. Kijk met je loep, vraag door en bied laag.`}</p></li><li>${pic('vaas')}<p><b>${tl`Pas op voor nep`}</b>${tl`Vervalsingen zijn bijna niets waard. Gestolen spullen trekken agent Visser aan.`}</p></li><li>${pic('ring')}<p><b>${tl`Verkoop met winst`}</b>${tl`Zet je vondsten in de etalage, kies een prijs en verbouw je winkel steeds groter.`}</p></li></ol>`;
let modalKey = '';
function modal(html, cls = '') { const m = $('modal'); modalKey = html; m.hidden = !html; m.className = cls; m.innerHTML = html ? `<div class="sheet" role="dialog" aria-modal="true" aria-label="${tl`Bericht`}">${html}</div>` : ''; $('app').inert = !!html || home; if (html) { const b = m.querySelector('.main'); if (b) b.focus({ preventScroll: true }); } }
function revealHtml(it) {
  const w = worth(it), win = w - it.paid, r = RARE[rarity(it.id)], v = it.fake ? tl('Vervalsing!') : win > it.paid * .8 ? tl('Topdeal!') : win > 0 ? tl('Goede koop') : win === 0 ? tl('Quitte') : tl('Miskoop...');
  return `<div class="rays" style="--c:${it.fake ? '#98a3bd' : r.c}"><i></i>${it.fresh ? `<em>${tl`nieuw in album`}</em>` : ''}${pic(it.id, 'pop')}</div><div class="chips mid">${chips(it)}</div><h1>${D(it).n}</h1><p>${INFO[it.id]}</p><div class="cards"><div class="ask"><span>${tl`Betaald`}</span><b>${eur(it.paid)}</b></div><div class="est"><span>${tl`Echte waarde`}</span><b id="count">€0</b></div></div><p class="verdict ${win > 0 ? 'good' : 'badt'}" id="verdict">${v} ${win ? `${win > 0 ? '+' : '−'}${eur(Math.abs(win))}` : ''}</p>${btn('stow', tl('Mooi'), { c: 'main wide' })}`;
}
function phase() {
  const over = (t, p) => `<h1>${t}</h1><p>${p}</p><dl><div><dt>${tl`Dagen gespeeld`}</dt><dd>${S.day - 1}</dd></div><div><dt>${tl`Totale winst op spullen`}</dt><dd>${eur(S.stat.profit)}</dd></div></dl>${btn('fresh', tl('Opnieuw beginnen'), { c: 'main wide' })}`;
  let h = '', cls = '';
  const it = reveal_ && S.stock.find(i => i.uid === reveal_);
  if (home) h = '';
  else if (!S.ik.klaar && ['intro', 'open', 'news'].includes(S.phase)) { h = ikVenster(); cls = 'ikmaker'; }
  else if (S.phase === 'intro') h = `<h1>${tl`Jouw winkel, zijn schuld`}</h1><p>${tl`Je oom laat je zijn pandjeshuis na, plus een schuld van`} <b>${eur(DEBT)}</b> ${tl`bij meneer Krook. Je hebt`} <b>${tl`${DEADLINE} dagen`}</b>.</p>${HELP}${btn('begin', tl('Open de winkel'), { c: 'main wide' })}`;
  else if (inlogKan() && ['open', 'news'].includes(S.phase) && !loot && !it) { h = inlogHtml(); cls = 'inlogbonus'; }
  else if (S.phase === 'news') { cls = 'news'; h = `<p class="paper"><b>${tl`De Stadskrant`}</b><span>${tl`dag ${S.day}`}</span></p><h1>${S.ev.h}</h1><p>${S.ev.t}</p>${S.order ? orderHtml(S.order) : ''}${graaf().nieuwBon ? bonHtml(graaf().bon) : `<h2>${tl`Gisteren in je kas`}</h2><dl>${S.report.map((r, i) => `<div><dt>${r.t}</dt><dd class="${r.m < 0 ? 'badt' : ''}">${r.m || i < 2 ? eur(r.m) : ''}</dd></div>`).join('')}<div class="sum"><dt>${tl`In kas`}</dt><dd>${eur(S.cash)}</dd></div></dl>`}${btn('begin', tl('Open de winkel'), { c: 'main wide' })}`; }
  else if (S.phase === 'won') h = `<div class="rays" style="--c:#ffd23f"><i></i>${pic('diadeem', 'pop')}</div><h1>${tl`Schuldenvrij!`}</h1><p>${tl`Meneer Krook telt het geld, knikt en vertrekt. Op dag ${S.day} is de zaak helemaal van jou. Er ligt meteen een uitnodiging op de mat:`} <b>${tl`de luchthaven`}</b>${tl`, met vier veilingzalen. Je vindt hem bij Uitbreiden, onder Op pad.`}</p>${btn('begin', tl('Speel verder'), { c: 'main wide' })}`;
  else if (S.phase === 'broke') h = over(tl('Failliet'), tl('De kas is leeg en de rekeningen stapelen zich op. De winkel gaat dicht.'));
  else if (S.phase === 'late') h = over(tl('Te laat'), tl`De ${DEADLINE} dagen zijn om en er staat nog ${eur(S.debt)} open. Meneer Krook neemt de winkel over.`);
  else if (S.tip) h = `<h1>${tl`Beheerders voor je winkels`}</h1><p>${tl`Vanaf nu runt een beheerder elke winkel waar jij niet bent. Hij koopt en verkoopt daar echte spullen. Zonder beheerder is een winkel dicht en verdient hij niets.`}</p>${btn('tip', tl('Kies beheerders'), { c: 'main wide' })}`;
  else if (loot) { h = lootHtml(); cls = 'lootbox'; }
  else if (it) { h = revealHtml(it); cls = 'reveal'; }
  else if (vrijRust()) { h = vrijHtml(S.vrijNieuw[0]); cls = 'reveal vrij'; }
  if (accWacht()) { if (!document.querySelector('#modal .acckies')) accKeuze(); return; }
  if (!h && gevelBezet && (home || S.phase === 'open' && !(S.c && !S.c.done) && !['hangar', 'veil', 'graaf'].includes(tab))) { if (!$('naam')) askName(''); return; }
  if (h === modalKey && !$('modal').hidden === !!h) return;
  const rol = document.querySelector('#modal .sheet'), y = cls === 'ikmaker' && $('modal').className === cls && rol ? [rol.scrollTop, document.activeElement.id] : null;
  modal(h, cls); if (y) { const n = document.querySelector('#modal .sheet'); n.scrollTop = y[0]; if (y[1] && $(y[1])) $(y[1]).focus({ preventScroll: true }); }
  if (S.phase === 'won' && h) { confetti(innerWidth / 2, innerHeight * .35, 60); sound('great'); }
  if (cls === 'reveal vrij') { sound('great'); confetti(innerWidth / 2, innerHeight * .3, 40); }
  if (cls === 'lootbox') { sound('great'); setTimeout(() => confetti(innerWidth / 2, innerHeight * .35, 30), calm ? 0 : 900); }
  if (cls === 'reveal') setTimeout(() => { const e = $('count'); if (!e) return; const w = worth(it); tween(e, 0, w, 900, () => { const v = $('verdict'); if (!v) return; v.classList.add('on'); if (w > it.paid) { sound('great'); confetti(innerWidth / 2, innerHeight * .3, w > it.paid * 1.8 ? 60 : 26); buzz(40); } else sound('gone'); }); }, calm ? 0 : 450);
}
/** De speler geeft zijn eigen zaak een naam. Die komt op de gevel, het titelscherm en het bord in de zaal. */
/** Je naam wijzigen is één keer per maand gratis; daartussen kost het diamanten. S.naamDag is de laatste gratis keuze. */
const NAAMPRIJS = 25;
function naamVrij() {
  if (!shopNamed() || !S.naamDag) return null; if (S.naamDag > vandaag()) S.naamDag = vandaag(); // de klok van de telefoon is teruggezet
  const [j, m, d] = S.naamDag.split('-').map(Number), v = new Date(j, m, Math.min(d, new Date(j, m + 1, 0).getDate())); return datumTekst(v) > vandaag() ? v : null;
}
function askName(oud = zaak) {
  const v = naamVrij(), mis = v ? NAAMPRIJS - S.gems : 0;
  modal(`<h1>${tl`Hoe heet jouw pandjeshuis?`}</h1><p>${gevelBezet ? tl`De naam ${esc(zaak)} is al van een andere speler. Kies een nieuwe, dat is gratis.` : v ? tl`Vanaf ${v.toLocaleDateString(LANG, { day: 'numeric', month: 'long' })} kun je de naam weer gratis wijzigen. Eerder kost het ${NAAMPRIJS} diamanten.` : tl`Deze naam komt op je gevel te staan. Daarna kun je hem één keer per maand gratis wijzigen. Vaker kost ${NAAMPRIJS} diamanten.`}</p><p class="badt" id="naamfout" role="alert" hidden></p><div class="gevelbord"><b id="naambord">${esc(upper(oud || myShop()))}</b></div><input id="naam" type="text" maxlength="${NAMEMAX}" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="${tl`Naam van je zaak`}" value="${esc(oud)}">${v ? gemMis(mis) + btn('naamok', tl`Wijzig voor ${gemTekst(NAAMPRIJS)}`, { c: 'main wide', off: mis > 0 }) : btn('naamok', tl('Zet op de gevel'), { c: 'main wide' })}${shopNamed() && !gevelBezet ? btn('close', tl('Terug'), { c: 'alt wide' }) : ''}`, 'naamvenster');
  const e = $('naam'); fitName(); if (mis <= 0) { e.focus(); e.select(); }
}
/** Brede letters krimpen op het voorbeeldbord, zodat de hele naam zichtbaar blijft. */
function fitName() { const b = $('naambord'); b.style.fontSize = ''; const k = b.clientWidth / b.scrollWidth; if (k < 1) b.style.fontSize = `${parseFloat(getComputedStyle(b).fontSize) * k * .97}px`; }
/** Elke naam kan maar van één speler zijn; pas als hij vrij is, gaat hij op de gevel en worden diamanten afgeschreven. */
async function setName() {
  const e = $('naam'), n = cleanName(e.value); if (!n) { e.classList.remove('mis'); void e.offsetWidth; e.classList.add('mis'); e.focus(); return; }
  const b = $('b-naamok'), t = b.innerHTML; if (b.disabled) return; if (naamVrij() && n !== zaak && S.gems < NAAMPRIJS) return; b.disabled = true; b.textContent = tl('Even wachten...'); if ($('b-close')) $('b-close').disabled = true; $('naamfout').hidden = true;
  const mag = await gevelVrij(n); if ($('naam') !== e) return; b.disabled = false; b.innerHTML = t; if ($('b-close')) $('b-close').disabled = false; // venster intussen gesloten
  if (!mag) { $('naamfout').textContent = tl`${n} is al van een andere speler. Kies een andere naam.`; $('naamfout').hidden = false; e.focus(); return; } gevelBezet = false;
  const had = shopNamed(); if (n !== zaak) { if (naamVrij()) { if (S.gems < NAAMPRIJS) return; S.gems -= NAAMPRIJS; } else S.naamDag = vandaag(); }
  saveName(n); modal(''); $('home').innerHTML = ''; if (home && !had) home = false; // wie de naam op de voorpagina wijzigt, blijft daar
  sound('bell'); render(true);
}
const langMenu = () => modal(`<h1>${tl`Kies je taal`}</h1><div class="talen">${Object.entries(LANGS).map(([k, n]) => btn('taal', n, { v: k, c: k === LANG ? 'main' : 'alt' })).join('')}</div>${btn('close', tl('Terug'), { c: 'wide' })}`);
function title() {
  const e = $('home'); e.hidden = !home; $('app').inert = home || !$('modal').hidden;
  if (!home) { e.innerHTML = ''; return; } if (e.innerHTML) return;
  const old = S.phase !== 'intro';
  e.innerHTML = `${titleSvg()}<b class="logo">${GAME.replace(' ', '<br>')}</b>${titelBol}${btn('inst', icon('tandwiel') + `<span>${tl('Instellingen')}</span>`, { c: 'instknop' })}${btn('talen', LANGS[LANG], { c: 'taalknop' })}<div class="start"><p>${tl`Koop laag. Verkoop hoog. Trap er niet in.`}</p>${btn('play', old ? tl`Verder op dag ${S.day}` : ACC ? tl('Spelen') : tl('Speel als gast'), { c: 'main wide' })}${accHome()}</div>`; titelBolStart();
}
function render(keep) {
  parkAll(); vrijKijk();
  if (tab === 'hangar' && !S.auc) tab = 'shop'; if (graaf().run) tab = 'graaf'; else if (tab === 'graaf') tab = 'shop';
  // een lopende veiling van je eigen spullen loopt eerst af; alleen kijken mag je afbreken
  if (S.veil && !veilItem()) S.veil = null; if (S.veil && S.veil.fase !== 'voor') tab = 'veil'; else if (tab !== 'veil') S.veil = null; if (tab === 'veil' && !S.veil) tab = 'stock';
  const m = $('main'), y = m.scrollTop, f = document.activeElement && document.activeElement.id;
  bar(); m.className = tab + (page !== tab ? ' slide' : ''); page = tab;
  if (tab === 'shop') { if (!$('stage')) m.innerHTML = ''; shop(); } else m.innerHTML = { stock, up: ups, album, book: ledger, inst: instellingen, style: styleShop, hangar, veil: veilScherm, graaf: graafScherm }[tab]();
  if (!keep) m.scrollTop = 0; else { m.classList.add('still'); m.scrollTop = y; }
  $('nav').style.display = tab === 'graaf' || tab === 'veil' ? 'none' : ''; title(); phase(); if (f && S.phase === 'open' && $(f) && $('modal').hidden) $(f).focus({ preventScroll: true });
  if (tab === 'hangar') runAuction(); if (tab === 'veil') runVeil(); if (tab === 'graaf') zandKlaar();
  if (tab === 'shop') readyViews();
  if (S.setDone) { const q = S.setDone; if (q.cat) toast(tl`${CATS[q.cat].n}: ${q.half ? tl`${q.half} stuks` : tl('compleet')}! Bonus: ${eur(q.b)} en ${q.g} diamanten.`); S.setDone = null; }
  sfeer(); save(); if (window.claude && claude.hot && claude.hot.snapshot) claude.hot.snapshot(() => ({ S, tab, muted, home }));
}
/* ---------- acties ---------- */
const byId = v => S.stock.find(i => i.uid === +v);
async function slow(ms, before, after) { if (busy) return; busy = true; before(); await wait(ms); busy = false; after(); }
/** Na een deal of ruzie: stempel, munten, geluid en eventueel de onthulling. */
function finish() {
  const c = S.c; if (!c || !c.done || c.done === 'info') return;
  if (c.done === 'gone') { sound('gone'); stamp(tl('GEEN DEAL'), false); return; }
  sound('deal'); buzz(25); coins(c.t === 'buy');
  if (c.t === 'buy') { stamp(tl('VERKOCHT'), true); if (c.win > 0) { const r = $('stage').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height * .5, 30); } }
  else if (c.t === 'pawn') stamp(tl('BELEEND'), true);
  else { stamp(c.t === 'swap' ? tl('GERUILD') : tl('GEKOCHT'), true); const id = c.it.uid, s = S; setTimeout(() => { if (S === s && S.c === c) { reveal_ = id; phase(); } }, calm ? 0 : 750); }
}
const ACT = {
  ...ACCACT,
  wereld(v) { wereldOpen(v); return 1; }, wwinkel(v) { wereldDicht(); home = false; return ACT.store(v); }, wgraaf(v) { wereldDicht(); if (home) { home = false; render(); } graafVraag(v); return 1; },
  posterkijk(v) { posterKijk(v); return 1; }, posterplek(v) { posterPlekKeus(+v); return 1; }, posterkoop(v) { if (!posterKoop(v)) return; sound('great'); render(true); posterKijk(v); return 1; },
  posterop(v) { const [i, k] = v.split(':'); posterHang(+i, k); modal(''); sound('drop'); toast(`${POSTERS[k].n}: ${low(POSTERPLEK[i].n)}`); render(true); return 1; }, posterweg(v) { posterHang(+v); modal(''); sound('drop'); render(true); return 1; }, postershop() { modal(''); tab = 'style'; shopBlad = 'stijl'; kind = 'poster'; render(); return 1; },
  extra() { const c = extraPrijs(); if (c && S.gems < c) { modal(`<h1>${tl('Nog even open')}</h1>${gemMis(c - S.gems)}${btn('close', tl('Terug'), { c: 'alt wide' })}`); return 1; } if (extraKlanten()) sound('bell'); },
  zoekweg() { $('zoek').value = ''; zoekAlbum(''); $('zoek').focus({ preventScroll: true }); return 1; },
  soort(v) { const o = openSoort(); S.soorten = o.includes(v) ? o.filter(k => k !== v) : [...o, v]; sound('tap'); render(true); return 1; }, soorten(v) { S.soorten = v ? Object.keys(CATS) : []; sound('tap'); render(true); return 1; },
  kind(v) { kind = v; ikPas = null; }, sterker(v) { if (!dierBeter(v)) return; toast(tl`${STYLES.cat[v].n} is nu niveau ${dierNiv(v)}!`); sound('great'); confetti(innerWidth / 2, innerHeight * .4, 40); render(true); peek(v); dierRoept(v, .9); return 1; }, peek(v) { peek(v); return 1; }, wear(v) { const had = S.own[kind].includes(v); if (style(kind, v)) { modal(''); toast(tl`${STYLES[kind][v].n} staat klaar!`); sound(had ? 'magic' : 'great'); if (kind === 'cat') setTimeout(() => dierRoept(v, .9), 500); if (!had) confetti(innerWidth / 2, innerHeight * .4, 40); if (kind === 'th') tab = 'shop'; } },
  store(v) { naReis = ''; const had = S.stores.includes(v), van = S.at, vrij = (S.boss[v] || {}).who; if (!store(v)) return; tab = 'shop'; const op = reis(van, v); render(); op.then(() => { const M = bossOf(van); if (vrij && M && S.stores.length > 2) { sound('bell'); modal(`<h1>${tl`Jij staat nu zelf in ${esc(storeName(v))}`}</h1><p>${tl`${M.F.name} werkte hier en heeft een nieuwe winkel nodig. Waar moet ${M.F.name} heen?`}</p>${bossWaar(vrij, winkelRang())}`, 'keus'); return; } toast(M ? tl`${M.F.name} past nu op ${storeName(van)}.` : had ? tl`Welkom terug in: ${STORES[v].city}.` : tl`${STORES[v].n} is van jou!`); sound(had ? 'bell' : 'great'); if (!had) confetti(innerWidth / 2, innerHeight * .4, 60); bouwNaReis(); }); return 1; }, bouwreis(v) { modal(''); ACT.store(v); naReis = v; return 1; },
  gewoon() { S.use.th = 'klassiek'; modal(''); tab = 'shop'; sound('magic'); toast(tl('Je winkel ziet er weer gewoon uit.')); },
  ikoog() { S.ik.weg = S.ik.weg ? 0 : 1; sound('tap'); toast(S.ik.weg ? tl('Je poppetje is nu verborgen aan de toonbank.') : tl('Je poppetje staat nu aan de toonbank.')); render(true); return 1; }, ik(v) { ikKies(v); sound('tap'); render(true); return 1; }, ikblad(v) { ikBlad = v; render(true); const r = document.querySelector('#modal .sheet'); if (r) r.scrollTop = 0; return 1; }, ikklaar() { if (ikBewaar()) { sound('great'); toast(tl('Je poppetje staat achter de toonbank.')); if (kind === 'ik' && tab === 'style') tab = 'shop'; look = 'zaal'; } }, ikkoop() { if (ikKoop()) { sound('great'); confetti(innerWidth / 2, innerHeight * .4, 40); toast(tl('Je poppetje staat achter de toonbank.')); } render(true); return 1; },
  inlog() { const p = inlogPak(); if (p) { sound('great'); confetti(innerWidth / 2, innerHeight * .35, 40); toast(tl`Diamanten erbij: ${p}`); } },
  blad(v) { blad = v; open = null; }, group(v) { group = v; }, leaf(v) { leaf[group] = v; }, cities() { return openLeaf('plek', 'winkels'); }, team() { return openLeaf('team', 'personeel'); },
  shopblad(v) { shopBlad = v; }, diamant() { modal(''); home = false; tab = 'style'; shopBlad = 'diamant'; },
  naar(v) { return openLeaf(...v.split(':')); },
  tip() { S.tip = 0; return openLeaf('team', 'beheerders'); },
  bosspick(v) { const M = bossOf(v), l = bossRang().filter(b => b.who !== (S.boss[v] || {}).who); modal(`<h1>${tl`Wie runt ${esc(storeName(v))}?`}</h1>${M ? `<p>${tl`Nu staat ${M.F.name} hier. Kies iemand anders, dan ruilen ze van winkel.`}</p>` : ''}${l.length ? `<h2>${tl`Al in dienst`}</h2><div class="archs">${l.map(b => `<button type="button" class="arch" data-a="bossto" data-v="${b.who}:${v}">${kopKlein(BOSSES[b.who].F)}<span><b>${BOSSES[b.who].F.name}, ${low(BOSSES[b.who].n)}</b><small>${tl`Runt ${esc(storeName(postOf(b.who)))}.`} ${tl`${BOSSES[b.who].cust} klanten per dag`}</small></span></button>`).join('')}</div>` : M ? `<p>${tl`Je hebt nog geen andere beheerder om mee te ruilen.`}</p>` : ''}${M ? '' : `<h2>${tl`Nieuw inhuren`}</h2><p>${tl`De eerste week betaal je meteen.`}</p><div class="panden">${bossCards(v) || `<p>${tl`Alle beheerders hebben al een winkel.`}</p>`}</div>`}${btn('close', tl('Terug'), { c: 'alt wide' })}`, 'keus'); return 1; },
  bossbest() { toast(bossVerdeel() ? tl('De beste beheerders staan nu in je duurste winkels.') : tl('Zo staan ze al: de besten in je duurste winkels.')); sound('great'); },
  bosshire(v) { const l = unmanned(), [w, k = l.length === 1 ? l[0] : ''] = v.split(':'), M = BOSSES[w]; if (!k) { pickStore(tl`Waar gaat ${M.F.name} werken?`, tl`De eerste week betaal je meteen.`, l, 'bosshire', w); return 1; } if (hireBoss(w, k)) { modal(''); toast(tl`${M.F.name} runt nu ${storeName(k)}.`); sound('great'); } },
  bossto(v) {
    const [w, k] = v.split(':'), M = BOSSES[w]; if (!k) { modal(`<h1>${tl`Waar gaat ${M.F.name} werken?`}</h1><p>${tl`Het loon loopt gewoon door.`}</p>${bossWaar(w, winkelRang().filter(q => q !== postOf(w)))}${btn('close', tl('Terug'), { c: 'alt wide' })}`, 'keus'); return 1; }
    const van = postOf(w), ander = bossOf(k); if (k === van) { modal(''); setTimeout(bouwNaReis); return; } if (moveBoss(w, k)) { modal(''); toast(ander ? tl`${M.F.name} runt nu ${storeName(k)}, ${ander.F.name} runt ${storeName(van)}.` : tl`${M.F.name} runt nu ${storeName(k)}.`); sound('bell'); setTimeout(bouwNaReis); }
  },
  bossfire(v) { const n = BOSSES[v].F.name; modal(`<h1>${tl`${n} ontslaan?`}</h1><p>${tl`Het weekloon dat je al betaald hebt, krijg je niet terug.`} ${tl`De spullen blijven in de winkel, maar die gaat dicht.`}</p><div class="row">${btn('close', tl('Toch niet'), { c: 'main' })}${btn('bossout', tl('Ontslaan'), { v, c: 'bad' })}</div>`); return 1; }, bossout(v) { delete S.boss[postOf(v)]; modal(''); toast(tl`${BOSSES[v].F.name} pakt de jas en vertrekt.`); },
  peekin(v) { peekIn(v); return 1; }, haal(v) { const [k, u] = v.split(':'), it = fetchItem(k, +u); if (it) { sound('drop'); modal(''); render(true); peekIn(k); toast(tl`${D(it).n} ligt nu in je opslagkamer.`); } return 1; },
  stuur(v) { const [u, k] = v.split(':'), it = byId(u); if (!k) { pickStore(tl`Waar gaat dit heen?`, tl`Een beheerder zet het daar meteen in de verkoop.`, S.stores.filter(q => q !== S.at), 'stuur', u); return 1; } if (send(it, k)) { modal(''); open = null; toast(tl`${D(it).n} gaat naar ${storeName(k)}.`); sound('drop'); } else { toast(tl('Daar is de opslagkamer vol.')); return 1; } },
  hire(v) { if (hire(v)) { toast(tl`${staffName(v)} komt bij je werken!`); sound('great'); } },
  fire(v) { modal(`<h1>${tl`${staffName(v)} ontslaan?`}</h1><p>${tl`Het weekloon dat je al betaald hebt, krijg je niet terug.`}</p><div class="row">${btn('close', tl('Toch niet'), { c: 'main' })}${btn('fired', tl('Ontslaan'), { v, c: 'bad' })}</div>`); return 1; }, fired(v) { fire(v); modal(''); toast(tl`${staffName(v)} pakt de jas en vertrekt.`); },
  fake() { reportFake(); }, report(v) { const n = D(byId(v)).n; reportFake(byId(v)); open = null; toast(tl`Aangifte gedaan van: ${n}. Reputatie +3.`); sound('magic'); },
  dump(v) { const n = D(byId(v)).n; toast(tl`${n} verkocht aan de opkoper voor ${eur(dump(byId(v)))}.`); sound('deal'); open = null; },
  port() { if (S.auc) { tab = 'hangar'; return; } return openLeaf('lucht'); }, portin(v) { if (weekPrijs('haven') && portReady(v)) { havenVraag(v); return 1; } return ACT.portga(v); }, portga(v) { if (!enterHaven(v)) return; modal(''); tab = 'hangar'; sound('schip'); },
  knip() { const l = kavel(); if (l.open) return; l.open = 1; l.net = 1; sound('knip'); buzz(30); render(true); l.net = 0; return 1; }, heftruck(v) { if (heftruck(+v)) { sound('drop'); buzz(20); } else if (S.cash < heftPrijs()) toast(tl('Zoveel geld heb je niet.')); }, havenstart() { kavel().live = 1; sound('bell'); },
  loswissel(v) { if (losWissel(v) === 'vol') toast(isBig(kavel().items.find(q => q.uid === +v)) ? tl('Je parkeerplaats is vol. Zet eerst een andere auto op de kade.') : tl('Je opslag is vol. Zet eerst iets anders op de kade.')); }, losklaar() { const s = losAf(kavel()); sound('deal'); if (s) toast(tl`Op de kade verkocht voor ${eur(s)}.`); airNext(); if (!S.auc) tab = 'stock'; },
  vrijdicht() { S.vrijNieuw = []; }, vrijga(v) { S.vrijNieuw = []; if (v[0] === 'z') { tab = 'stock'; return; } return openLeaf(...vrijPlek[v[0]]); },
  veilstart() { if (!veilStart()) return; sound('bell'); }, veilnacht() { const it = veilItem(); S.veil = null; tab = 'stock'; auction(it); toast(tl`${D(it).n} gaat vannacht onder de hamer.`); }, veilterug() { S.veil = null; tab = 'stock'; }, veildicht() { S.veil = null; tab = 'stock'; open = null; }, veilsnel() { veilSnel(); veilAf(); return 1; },
  veilzeg(v) { if (veilPrijs(v)) { sound('magic'); runVeil(); save(); } return 1; }, airpeep() { if (airPeep()) sound('magic'); }, air(v) { if (!S.auc && weekPrijs('lucht') && airReady(v)) { luchtVraag(v); return 1; } return ACT.airga(v); }, airga(v) { if (!S.auc && !enterAir(v)) return; modal(''); tab = 'hangar'; sound('bell'); }, airbid() { if (airBid()) { sound('magic'); clearInterval(aucTimer); runAuction(); bar(); save(); } return 1; }, airpass() { airPass(); clearInterval(aucTimer); paintAuction(); settled(); return 1; }, airnext(v) { airNext(v === 'over'); if (!S.auc) tab = 'shop'; },
  graafuit(v) { if (koopUit(v)) { sound('magic'); toast(`${UITRUST[v].n}: ${low(tl`Niveau ${uitNiv(v)} van ${UITRUST[v].prijs.length}`)}`); } },
  graafles(v) { if (train(v)) { sound('magic'); toast(tl`${KUNDE[v].n} is nu niveau ${graaf().kunde[v]}.`); } }, graafvraag(v) { graafVraag(v); return 1; }, graafteam(v) { graafTeam(v); sound('tap'); return 1; }, graafbegin(v) { plan.begin = +v; graafVraag(plan.k); sound('tap'); return 1; }, graafboek(v) { graafBoek(v); return 1; }, graafbon() { modal(bonHtml(graaf().bon) + btn('close', tl('Terug'), { c: 'main wide' }), 'news'); return 1; }, graafkies(v) { graafLoop(+v); return 1; }, graafveeg() { graafSchoon(); return 1; }, graafdoor() { graafVerder(); sound('tap'); },
  graafga(v) { const van = S.at; if (!graafStart(v, plan.team, plan.begin)) return; modal(''); save(); reis(van, v).then(() => { tab = 'graaf'; sound('bell'); render(); }); return 1; },
  graafhuis() { const u = graafThuis(); if (!u) return; tab = 'shop'; look = 'buiten'; save(); reis(u.site, S.at).then(() => { if (u.ids.length) loot = { t: tl('Dit bracht je mee:'), ids: u.ids, paid: u.paid }; render(); }); return 1; },
  unpack(v) { const it = byId(v), paid = it.paid; loot = { t: tl('Uit het pakje...'), ids: openPack(it).map(i => i.uid), paid }; open = null; }, unloot() { loot = null; },
  play() { accGast(); if (!shopNamed()) { askName(); return 1; } home = false; sound('bell'); }, naam() { askName(); return 1; }, naamok() { setName(); return 1; }, talen() { langMenu(); return 1; }, taal(v) { save(); setLang(v); return 1; }, mute() { muted = !muted; try { localStorage.setItem('lommerd-stil', muted ? '1' : ''); } catch (e) { /* mag ontbreken */ } }, tab(v) { tab = v; shopBlad = 'stijl'; albumZoek = ''; if (v === 'stock' && !showcase().length && storage().length) blad = 'opslag'; open = null; },
  next() {
    const go = () => { nextCustomer(); if (S.c) deurbel(); render(); };
    if (S.c && !S.c.mee) mobLeave(S.c.p);
    if (S.c && $('who')) { slow(380, () => { $('who').classList.add('leave'); if (!S.c.mee || S.c.done !== 'deal') $('thing').classList.add('leave'); $('bub').innerHTML = ''; $('stamp').innerHTML = ''; }, go); return 1; } if (busy) return 1;
    // de deur gaat open, de klant loopt naar binnen en komt naar de toonbank
    if (S.left && !S.c && !calm && $('mob')) { let ms = 0; const was = isOpen(), oud = $('stage').querySelector('svg.scene').outerHTML; nextCustomer(); if (!was) dageraad(oud); ms = mobArrive(S.c.p); $('stage').classList.add('open'); save(); $('b-next').disabled = true; slow(ms, () => { }, () => { render(true); }); return 1; }
    nextCustomer(); if (S.c) deurbel();
  },
  hoi(v) { mobTalk(v) || ploegPraat(v); return 1; }, werkbank() { werkbank(); return 1; }, klusop(v) { if (repair(byId(v))) { sound('magic'); werkbank(1); } return 1; }, begin() { S.phase = 'open'; graaf().nieuwBon = false; },
  inspect() { slow(950, () => { $('stage').insertAdjacentHTML('beforeend', `<svg class="loupe" viewBox="0 0 100 100">${layer('<circle cx="42" cy="42" r="28" fill="#bff0ff66" stroke="#ffd23f" stroke-width="7"/>' + ln('M64 64L88 88', '#c2264f', 12), 6).replace(`fill="${INK}"`, 'fill="none"')}${ln('M28 36Q32 26 42 24', '#fff', 5)}</svg>`); sound('magic'); }, () => { const l = document.querySelector('.loupe'); if (l) l.remove(); inspect(); finish(); render(); }); return 1; },
  shake() { slow(600, () => { const t = $('thing'); t.classList.add('shaking'); sound('drop'); buzz([30, 30, 30]); }, () => { $('thing') && $('thing').classList.remove('shaking'); shake(); finish(); render(); }); return 1; },
  peep() { slow(700, () => { const t = $('thing'); t.classList.add('shaking'); sound('drop'); buzz(25); }, () => { if (peep()) sound('magic'); render(true); }); return 1; },
  swap, origin: askOrigin, police, refuse, confess, expert() { S.c.note = expert(cItem()); sound('magic'); },
  offer() { S.c.t === 'buy' ? price(amount) : amount > S.cash ? toast(tl('Zoveel geld heb je niet.')) : offer(amount); },
  accept() { offer(S.c.ask); }, take() { price(S.c.bid); }, stow() { reveal_ = null; $('modal').hidden = true; },
  dec(v) { setAmount(amount - +v); return 1; }, inc(v) { setAmount(amount + +v); return 1; },
  kat(v, e) { katMiauw(); return 1; }, kijk(v) { const [k, n] = v.split(':'); zweef(k, +n); return 1; }, terug() { zweef('zaal', 0); return 1; },
  view(v) { open = null; blader(v === 'next' ? 1 : -1); sound('tap'); }, goto(v) { if (tapInWinkel(byId(v))) return 1; open = +v; tab = 'stock'; blad = bladVan(byId(v)); render(); const e = $('it-' + v); if (e) e.scrollIntoView({ block: 'center' }); return 1; },
  open(v) { open = open === +v ? null : +v; },
  repair(v) { if (repair(byId(v))) { toast(tl`Opgeknapt, nu: ${CONDS[byId(v).cond].n}.`); sound('magic'); } },
  mee() { S.c.mee = 1; look = 'parkeer'; vel = 0; sound('deur'); },
  show(v) { const it = byId(v); if (show(it, true) && tab === 'shop' && look in KAST) { zetels(KAST[look]); vel = velVan(look, it.plek); } if (it.shown && tab === 'stock') toast(`${D(it).n}: ${low(PLEKBLAD[bladVan(it)][1])}`); open = null; sound('drop'); }, hide(v) { show(byId(v), false); open = null; },
  tagup(v) { byId(v).tag += .1; }, tagdown(v) { byId(v).tag -= .1; }, paint(v) { paint(v); }, verfkijk(v) { verfKijk(v); return 1; }, verfkoop(v) { if (!paint(v)) return; modal(''); sound('great'); toast(WALLS[v].n); render(true); return 1; },
  auction(v) { const it = byId(v); if (it.fake) { toast(tl('Een vervalsing komt de veilingzaal niet in.')); return 1; } if (!isVrij('z:zaal')) { auction(it); toast(tl`${D(it).n} gaat vannacht onder de hamer.`); return; } veilOpen(it); tab = 'veil'; },
  museum(v) { toast(toMuseum(byId(v)) ? tl('Een pronkstuk in je museumkast!') : tl('De curator ziet het meteen: dit is nep.')); },
  deliver(v) { const p = S.order.pay; if (deliver(byId(v))) { toast(tl`De verzamelaar betaalt ${eur(p)}!`); sound('great'); confetti(innerWidth / 2, innerHeight / 2); } else toast(tl('Nep! De verzamelaar loopt boos weg.')); },
  upgrade(v) { const m = maat(); film(FILMKIJK[v], () => upgrade(v) && (render(true), true), () => [`${UPS[v].n}: ${tl`niveau ${S.up[v]}`}`, UPS[v].d[S.up[v]] + (maat() > m ? '. ' + tl('Je winkelzaal is nu ook dieper.') : '')]); return 1; }, bouw(v) { bouwKijk = 1; bouwBlad(v); return 1; }, bouwkijk(v) { bouwKijk = +v[0]; bouwBlad(v.slice(2)); return 1; }, verbouw(v) { filmBouw(v); return 1; }, inst() { if (home) { instVenster(); return 1; } tab = 'inst'; }, geluid() { ACT.mute(); if (!home) return; render(true); instVenster(); return 1; }, naarkas() { tab = 'book'; modal(''); render(); scrollTo(0, 0); return 1; },
  book(v) { if (book(v)) { toast(tl('Weer iets geleerd.')); sound('magic'); } }, pay(v) { payDebt(+v); sound('deal'); },
  payloan(v) { const [k, n] = v.split(':'), bouw = S.loans[k] && S.loans[k].bouw, r = payLoan(k, +n); if (r === 'af') { toast(bouw ? tl('De verbouwing is afbetaald. Je kunt weer verder bouwen!') : tl`${STORES[k].city} is nu helemaal van jou!`); sound('great'); confetti(innerWidth / 2, innerHeight * .4, 60); } else if (r) sound('deal'); },
  look(v) { const h = S.album[v]; modal(`<div class="rays${h ? '' : ' dark'}" style="--c:${RARE[rarity(v)].c}"><i></i>${pic(v, 'pop')}</div><div class="chips mid">${chip(RARE[rarity(v)].n, RARE[rarity(v)].c)}${chip(CATS[ITEMS[v].cat].n, '#fff')}</div><h1>${h ? ITEMS[v].n : tl('Nog niet ontdekt')}</h1><p>${h ? tl`${INFO[v]} Jouw beste exemplaar was ${eur(h)} waard.` : tl('Koop een echt exemplaar om dit plaatje vrij te spelen.')}</p><p class="where">${whereTo(v)}</p>${btn('close', tl('Terug'), { c: 'main wide' })}`, 'reveal'); return 1; },
  help() { modal(gidsHtml()); return 1; }, drie() { modal(''); d3open(); return 1; }, wandpas(v) { if (D3ZALEN.includes(skinOf())) d3open(v); else toast(tl('Deze winkel heeft nog geen 3D-zaal.')); return 1; }, privacy() { modal(privacyHtml()); return 1; }, bronnen() { modal(`<h1>${tl`Makers van de geluiden`}</h1><p>${KLANKBRON}</p>${btn('close', tl('Terug'), { c: 'main wide' })}`); return 1; },
  restart() { modal(`<h1>${tl`Opnieuw beginnen?`}</h1><p>${tl`Je huidige winkel gaat verloren.`}</p><div class="row">${btn('close', tl('Doorspelen'), { c: 'main' })}${btn('fresh', tl('Nieuw spel'), { c: 'bad' })}</div>`); return 1; },
  close() { modal(''); return 1; }, fresh() { newGame(); ikPas = null; ikBlad = 'lijf'; tab = 'shop'; amountFor = ''; reveal_ = null; loot = null; $('main').innerHTML = $('home').innerHTML = ''; const oud = zaak; gevelBezet = false; saveName(''); home = true; modal(''); render(); askName(oud); return 1; } // een nieuw spel begint met een naam kiezen
};
function setAmount(n) { const s = $('slide'); amount = Math.max(0, Math.min(+s.max, n)); s.value = amount; $('amt').textContent = eur(amount); hint(); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || busy) return;
  // wie iets met de klant doet, kijkt vanzelf weer naar de toonbank
  if (S.c && tab === 'shop' && look !== werkplek() && !['view', 'kat', 'kijk', 'terug', 'goto', 'hoi', 'team', 'cities', 'wereld', 'tab', 'mute', 'inc', 'dec'].includes(b.dataset.a)) { look = werkplek(); vel = 0; shop(); }
  const was = S.c && S.c.done, c = S.c, a = b.dataset.a; sound('tap');
  if (ACT[a](b.dataset.v)) return;
  render(['open', 'repair', 'show', 'hide', 'tagup', 'tagdown', 'paint', 'heftruck', 'loswissel', 'upgrade', 'book', 'museum', 'pay', 'payloan', 'mute', 'geluid', 'dump'].includes(a));
  if (S.c && S.c === c && S.c.done && !was) finish();
});
document.addEventListener('keydown', e => { if (e.target.id === 'zoek' && e.key === 'Enter') e.target.blur(); });
document.addEventListener('input', e => { if (e.target.id === 'naam') { $('naambord').textContent = upper(cleanName(e.target.value) || tl('Pandjeshuis')); fitName(); } if (e.target.id === 'zoek') zoekAlbum(e.target.value); if (e.target.id === 'slide') { amount = +e.target.value; $('amt').textContent = eur(amount); hint(); } if (e.target.dataset.limiet) { clearTimeout(slotKlok); limietSchuif(e.target); } if (e.target.dataset.veil) veilSchuif(e.target); });
document.addEventListener('change', e => { if (e.target.dataset.veil) { sound('tap'); save(); } if (e.target.dataset.limiet) { limietSchuif(e.target); slotZet(e.target.dataset.limiet, 3000); sound('tap'); save(); } });
function start(d) {
  let old = d && d.S; if (old) { tab = d.tab; muted = d.muted; home = !!d.home; }
  if (!old) try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* geen opgeslagen spel */ }
  if (old && old.v === SAVE_VERSION) {
    S = old; // Spellen van vóór het album: vul het met wat er al in de winkel staat.
    if (!S.album) { S.album = {}; S.setDone = null; for (const it of S.stock) if (!it.fake) S.album[it.id] = nice(worth(it)); for (const id of S.museum) S.album[id] = ITEMS[id].base; }
    upgradeSave();
  } else newGame();
  render();
}
if (window.claude && claude.hot && claude.hot.ready) claude.hot.ready(start); else start();
accStart();

/* Vegen over de winkel wisselt van aanzicht; Enter werkt op spullen in de winkel. */
let swipe = null;
document.addEventListener('touchstart', e => { swipe = e.touches.length === 1 && e.target.closest('#stage') && tab === 'shop' ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
document.addEventListener('touchend', e => { if (!swipe || busy) return; const t = e.changedTouches[0], x = t.clientX - swipe[0], y = t.clientY - swipe[1]; swipe = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) { ACT.view(x < 0 ? 'next' : 'prev'); render(true); } }, { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'naam') { e.preventDefault(); setName(); return; } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.tap')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
