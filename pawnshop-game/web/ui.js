// Schermen en bediening. Elke knop heeft data-a (actie) en eventueel data-v (waarde).
const $ = id => document.getElementById(id), KEY = 'lommerd-save';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tab = 'shop', open = null, muted = false, amount = 0, amountFor = '', audio, toastT, home = true, busy = false, shown = null, typeT, typed = '', reveal_ = null, seen = null, page = '';
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const btn = (a, label, o = {}) => `<button type="button" id="b-${a}${o.v != null ? '-' + o.v : ''}" data-a="${a}"${o.v != null ? ` data-v="${o.v}"` : ''} class="${o.c || ''}"${o.off ? ' disabled' : ''}>${label}</button>`;
const pic = (id, c = '') => `<svg viewBox="-6 -6 112 112" class="${c}" aria-hidden="true">${ITEMS[id].art}</svg>`;
const BOX = (() => { const s = re(12, 40, 76, 48, '#c9743f', 4) + `<g class="lid">${pt('M10 44Q12 16 50 16Q88 16 90 44Z', '#e08a48') + re(20, 18, 10, 26, '#ffd23f') + re(70, 18, 10, 26, '#ffd23f')}</g>` + re(62, 44, 26, 44, '#a5582b', 4) + re(20, 44, 10, 44, '#ffd23f') + re(70, 44, 10, 44, '#ffd23f') + re(41, 38, 18, 20, '#fff3d6', 4) + ci(50, 46, 3.4, INK) + re(48.4, 47, 3.2, 7, INK); return outline(s) + s; })();
const hidden = it => S.c && S.c.box && !it.known;
const art = it => hidden(it) ? BOX : D(it).art;
const range = it => { const g = guess(it); return g ? it.known ? eur(g[0]) : `${eur(g[0])} – ${eur(g[1])}` : 'geen idee'; };
const state = it => it.insp ? CONDS[it.cond].n : 'staat onbekend';
const days = n => n === 1 ? 'nog 1 dag' : `nog ${n} dagen`;
const chip = (t, c, x = '') => `<span class="chip ${x}" style="--c:${c}">${t}</span>`;
const chips = it => chip(RARE[rarity(it.id)].n, RARE[rarity(it.id)].c) + chip(CATS[D(it).cat].n, '#fff') + (it.insp ? chip(CONDS[it.cond].n, '#c6f5dd') + (it.trait ? chip(TRAITS[it.trait].n, TRAITS[it.trait].m > 1 ? '#ffb84d' : '#d8cfe6') : '') : chip('staat onbekend', '#d8cfe6')) + (it.knownFake ? chip('Vervalsing', '#ff5a4f', 'fake') : it.exp || it.known ? chip('Echt', '#5ee6b0') : '');
const GEM = `<svg class="gem" viewBox="-3 0 30 25" aria-hidden="true">${layer(pt('M6 3H18L23.500 10L12 23L.5 10Z', '#5cd6ff') + pt('M12 23L7.500 10H16.500Z', '#d9f8ff') + pt('M6 3L7.500 10H.5ZM18 3L16.500 10H23.500Z', '#2ba8e0'), 3)}</svg>`;
const ICON = {
  shop: 'M3 10L5 4H19L21 10M4 10V20H20V10M3 10H21M9 20V14H15V20', stock: 'M4 4H20V20H4ZM4 12H20M9 8H15M9 16H15', up: 'M12 20V5M5 12L12 5L19 12', album: 'M4 4H11V11H4ZM13 4H20V11H13ZM4 13H11V20H4ZM13 13H20V20H13Z', book: 'M5 3H19V21H5ZM9 8H15M9 12H15M9 16H12',
  on: 'M4 9V15H8L13 19V5L8 9ZM16 9Q18 12 16 15M19 6Q23 12 19 18', off: 'M4 9V15H8L13 19V5L8 9ZM17 9L22 15M22 9L17 15',
  inspect: 'M10 4A6 6 0 1 0 10 16A6 6 0 1 0 10 4M14.5 14.5L21 21', origin: 'M4 5H20V16H12L7 20V16H4ZM8 9H16M8 12H13', expert: 'M12 3L15 9L21 10L16.5 14L18 21L12 17.5L6 21L7.500 14L3 10L9 9Z', fake: 'M5 21V4H19L15 8.500L19 13H5', police: 'M12 3L20 6V12Q20 18 12 21Q4 18 4 12V6Z', refuse: 'M6 6L18 18M18 6L6 18', shake: 'M7 5H17V19H7ZM3 9V15M21 9V15', confess: 'M5 13L10 18L20 6'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const tool = (a, t, o = {}) => btn(a, icon(a) + `<span>${t}</span>`, { ...o, c: 'tool ' + (o.c || '') });

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* spelen kan ook zonder opslag */ } }
function sound(kind) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const N = { deal: [[660, 0], [880, .08], [1320, .16], [1760, .24]], gone: [[260, 0], [190, .12]], bell: [[1568, 0], [1245, .14]], tap: [[520, 0]], drop: [[180, 0], [120, .05]], great: [[523, 0], [659, .09], [784, .18], [1047, .27], [1319, .36], [1568, .45]], count: [[900, 0]], magic: [[1200, 0], [1500, .1], [1900, .2]] }[kind];
    for (const [f, d] of N) {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d;
      o.type = kind === 'gone' || kind === 'drop' ? 'triangle' : kind === 'great' ? 'square' : 'sine'; o.frequency.value = f;
      const v = kind === 'tap' || kind === 'count' ? .035 : kind === 'great' ? .05 : .12;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + (kind === 'bell' ? .6 : .17));
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .65);
    }
  } catch (e) { /* geen geluid beschikbaar */ }
}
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
  const c = S.c, box = $('say'); if (!box || !c) return; const who = $('who').firstElementChild;
  const id = c.p.seed + c.say; if (typed === id) { box.textContent = c.say; return; }
  typed = id; clearInterval(typeT); let n = calm ? c.say.length : 0; who.classList.add('talk');
  const step = () => { if (!box.isConnected) return clearInterval(typeT); n = Math.min(c.say.length, n + 2); box.innerHTML = `${c.say.slice(0, n)}<span class="ghost">${c.say.slice(n)}</span>`; if (n >= c.say.length) { clearInterval(typeT); who.classList.remove('talk'); setTimeout(() => { if (box.isConnected && typed === id) box.parentNode.classList.add('old'); }, 2600); } };
  box.parentNode.classList.remove('old');
  step(); typeT = setInterval(step, 34);
}

/* ---------- balk en toonbank ---------- */
function bar() {
  if (!$('cash')) $('top').innerHTML = `<div class="money"><b id="cash"></b><span>in kas</span></div><div id="t-day"></div><div id="t-rep"></div>${btn('tab', '', { v: 'style', c: 'gems' })}${btn('mute', '', { c: 'ic' })}`;
  const total = custMax();
  if (shown === null) $('cash').textContent = eur(S.cash); else if (shown !== S.cash) { tween($('cash'), shown, S.cash, 700); $('cash').parentNode.classList.remove('bump'); void $('cash').offsetWidth; $('cash').parentNode.classList.add('bump'); }
  shown = S.cash; $('cash').classList.toggle('neg', S.cash < 0);
  $('t-day').innerHTML = `<b>Dag ${S.day}</b><span class="queue" role="img" aria-label="Nog ${S.left} klanten">${Array.from({ length: Math.max(total, S.left) }, (_, i) => `<i class="${i < S.left ? 'f' : ''}"></i>`).join('')}</span>`;
  $('t-rep').innerHTML = `<b>${S.rep}</b><span>reputatie</span>`;
  $('b-tab-style').innerHTML = `${GEM}<b>${S.gems}</b>`; $('b-tab-style').setAttribute('aria-label', `Stijlwinkel, ${S.gems} diamanten`); $('b-tab-style').classList.toggle('cur', tab === 'style');
  document.documentElement.style.setProperty('--sun', THEMES[using('th')].a || '#ffd23f');
  $('b-mute').innerHTML = icon(muted ? 'off' : 'on'); $('b-mute').setAttribute('aria-label', muted ? 'Geluid aan' : 'Geluid uit');
  $('nav').innerHTML = [['shop', 'Winkel'], ['stock', 'Spullen'], ['up', 'Uitbreiden'], ['album', 'Album'], ['book', 'Kasboek']].map(([k, n]) => btn('tab', icon(k) + `<span>${n}</span>${k === 'stock' && storage().length ? `<em>${storage().length}</em>` : ''}`, { v: k, c: tab === k ? 'cur' : '' })).join('');
}
/** Hulp in de eerste dagen: één tip tegelijk, met de juiste knop die oplicht. */
function coach(c) {
  if (S.day > 2) return null;
  if (!c || c.done) return storage().some(i => !i.shown) && !showcase().length ? ['Zet je aankoop in de etalage, dan komen er kopers op af.', c ? 'b-show-' + storage()[0].uid : 'b-tab-stock'] : null;
  const it = cItem();
  if (c.t === 'buy') return ['Een koper! Vraag wat meer dan het bod, maar let op het geduld.', 'b-offer'];
  if (c.t === 'swap') return ['Kijk goed of je er met ruilen op vooruitgaat.', 'b-inspect'];
  if (c.box) return ['Een gok! Schud eraan voor een hint.', 'b-shake'];
  if (!it.insp) return ['Je weet nog niet wat het waard is. Pak eerst je loep.', 'b-inspect'];
  return ['Sleep de balk en bied minder dan de vraagprijs.', 'b-offer'];
}
const coachHtml = c => { const h = coach(c); return h ? `<p class="coach" data-hint="${h[1]}">${h[0]}</p>` : ''; };
function haggle(c, it) {
  const buying = c.t === 'buy', key = [S.day, S.left, it.uid, c.last, c.ask, c.bid, c.honest].join();
  if (amountFor !== key) { amountFor = key; amount = buying ? nice(c.last ? (c.last + c.bid) / 2 : c.full ? c.bid : tagPrice(it)) : Math.min(nice(c.last ? (c.last + c.ask) / 2 : c.ask * .6), Math.max(0, S.cash)); }
  const max = buying ? Math.max(nice(c.bid * 2.2), nice(tagPrice(it) * 1.3)) : c.ask, step = max > 1500 ? 50 : max > 300 ? 10 : 5, full = !canTake(), poor = !buying && S.cash < c.ask, g = hidden(it) ? null : guess(it);
  const at = v => Math.max(0, Math.min(100, v / max * 100)), mark = (v, t, k) => `<span class="mark ${k}" style="left:${at(v)}%"><i></i></span>`;
  const band = buying ? mark(it.paid, 'betaald', 'paid') + mark(worth(it), 'waarde', 'val') : g && g[0] < max ? `<span class="band" style="left:${at(g[0])}%;width:${at(g[1]) - at(g[0])}%"></span>` : '';
  const key2 = buying ? `<span><i class="k paid"></i>betaald ${eur(it.paid)}</span><span><i class="k val"></i>waarde ${eur(worth(it))}</span>` : g ? `<span><i class="k band"></i>jouw schatting</span>${g[0] >= max ? '<span>vraagprijs ligt eronder!</span>' : ''}` : '';
  return `<div class="amt">${btn('dec', '−', { v: step })}<div><output id="amt">${eur(amount)}</output><span id="hint"></span></div>${btn('inc', '+', { v: step })}</div>
    <div class="scale">${band}<input type="range" id="slide" aria-label="${buying ? 'Jouw vraagprijs' : 'Jouw bod'}" min="0" max="${max}" step="5" value="${amount}"></div>${key2 ? `<p class="keys">${key2}</p>` : ''}
    ${full ? '<p class="warn">Je opslagkamer is vol. Zet iets in de etalage of veil iets.</p>' : ''}
    <div class="row">${btn('offer', buying ? 'Vraag dit' : 'Bied dit', { c: 'main', off: full })}${buying ? btn('take', `Verkoop voor ${eur(c.bid)}`, { c: 'alt' }) : btn('accept', `Koop voor ${eur(c.ask)}`, { c: 'alt', off: full || poor })}</div>`;
}
function hint() {
  const e = $('hint'), c = S.c; if (!e || !c) return; const it = cItem(), g = hidden(it) ? null : guess(it);
  if (c.t === 'buy') { const w = amount - it.paid; e.textContent = w >= 0 ? `${eur(w)} winst` : `${eur(-w)} verlies`; e.className = w >= 0 ? 'good' : 'badt'; return; }
  if (!g) { e.textContent = 'puur gokken'; e.className = ''; return; }
  const lo = g[0] - amount, hi = g[1] - amount; e.className = lo >= 0 ? 'good' : hi <= 0 ? 'badt' : '';
  e.textContent = lo >= 0 ? 'ziet er goed uit' : hi <= 0 ? 'te duur!' : 'kan goed of slecht uitpakken';
}
const MOODTXT = { haast: 'heeft haast', sluw: 'is een sluwe vos', naief: 'weet er weinig van', trots: 'is snel beledigd', aardig: 'is vriendelijk', kenner: 'is een kenner' };
function panel() {
  const c = S.c;
  if (!c) return `<h2>${S.left ? S.at === 'thuis' ? PANDEN[S.pand].n : `${STORES[S.at].n}, ${STORES[S.at].city}` : 'Sluitingstijd'}</h2><p>${S.ev.c || S.ev.cop ? `<b>Nieuws:</b> ${S.ev.t}` : S.left && !isOpen() ? 'Je winkel is nog dicht. Laat je eerste klant binnen, dan gaat de deur open.' : S.left ? 'Je hoort de deurbel al bijna gaan.' : 'Tijd om de kas op te maken.'}</p>${coachHtml(null)}${btn('next', S.left ? 'Laat klant binnen' : 'Sluit de winkel', { c: 'main wide' })}<div class="idle">${S.debt ? `<div class="goal"><p><span>Schuld ${eur(S.debt)}</span><span>${S.won ? '' : days(Math.max(1, DEADLINE - S.day + 1))}</span></p><div class="prog"><i style="width:${Math.max(0, 100 - S.debt / DEBT * 100)}%"></i></div></div>` : ''}${S.order ? orderHtml(S.order) : ''}<div class="row">${btn('tab', 'Stijlwinkel', { v: 'style', c: 'alt' })}${btn('cities', 'Winkels', { c: 'alt' })}</div>${btn('team', `Personeel${Object.keys(S.staff).length ? ` (${Object.keys(S.staff).length} van 5)` : ' inhuren'}`, { c: 'alt wide' })}${autoBtn()}${S.auc || Object.keys(HALLS).some(airReady) ? btn('port', S.auc ? 'Terug naar de veiling' : 'Naar de luchthaven', { c: 'alt wide' }) : ''}</div>`;
  const it = c.t === 'cop' ? null : cItem() || c.sold, next = btn('next', S.left ? 'Volgende klant' : 'Sluit de winkel', { c: 'main wide' });
  if (c.done) {
    const good = c.done === 'deal', here = good && c.it && c.t !== 'pawn' && cur(it), t = c.t === 'cop' ? (c.hit.length ? 'Gestolen waar in beslag genomen' : 'Alles in orde. Reputatie omhoog!') : c.done === 'gone' ? 'Geen deal' : c.t === 'buy' ? (c.win >= 0 ? `${eur(c.win)} winst!` : `${eur(-c.win)} verlies`) : c.t === 'pawn' ? `${eur(it.paid)} uitgeleend` : c.t === 'swap' ? (c.diff >= 0 ? `Goed geruild: ${eur(c.diff)} erbij` : `Slecht geruild: ${eur(-c.diff)} eraf`) : `${D(it).n} is van jou`;
    return `<div class="done"><h2>${t}</h2>${here ? `<p>Betaald ${eur(it.paid)}, waard ${eur(worth(it))}. ${cur(it).shown ? 'Staat in je etalage.' : 'Ligt in je opslagkamer.'}</p>` : c.t === 'pawn' && good ? `<p>${D(it).n} ligt ${c.days} dagen in je kluis.</p>` : ''}${c.note ? `<p>${c.note}</p>` : ''}${c.by ? `<p class="fine">Geholpen door ${staffName('hulp')}.</p>` : ''}</div>${coachHtml(c)}${here && !cur(it).shown ? btn('show', canShow(cur(it)) ? 'Zet in de etalage' : 'Etalage is vol', { v: it.uid, c: 'alt wide', off: !canShow(cur(it)) }) : ''}${next}${autoBtn()}`;
  }
  if (c.adv) return `<div class="title"><h2>${hidden(it) ? 'Gesloten kist' : D(it).n}</h2>${hidden(it) ? chip('Inhoud onbekend', '#d8cfe6') : chips(it)}</div>${advHtml(c)}`;
  const g = c.give && S.stock.find(i => i.uid === c.give), box = hidden(it);
  const deal = c.t === 'swap' ? ['Wil jouw', `${D(g).n}, ${eur(worth(g))}`] : c.t === 'buy' ? [`${c.p.name} biedt`, eur(c.bid)] : c.t === 'pawn' ? [`Wil ${c.days} dagen lenen`, eur(c.ask)] : [`${c.p.name} vraagt`, eur(c.ask)];
  return `<div class="title"><h2>${box ? 'Gesloten kist' : D(it).n}</h2>${box ? chip('Inhoud onbekend', '#d8cfe6') : chips(it)}</div>
    ${coachHtml(c) || `<p class="info">${c.note || (box ? 'Niemand weet wat erin zit. Het kan een schat zijn, of een lavalamp.' : INFO[it.id])}</p>`}
    <div class="cards"><div class="ask"><span>${deal[0]}</span><b class="${c.t === 'swap' ? 'small' : ''}">${deal[1]}</b></div><div class="est"><span>${it.known ? 'Echte waarde' : 'Jij schat'}</span><b class="${box || !guess(it) || !it.known ? 'small' : ''}">${box ? 'geen idee' : range(it)}</b></div></div>
    ${c.t === 'pawn' ? `<p class="fine">Komt ${c.p.name} terug, dan krijg je ${Math.round(interest() * 100)}% extra. Zo niet, dan is het van jou.</p>` : ''}
    <div class="tools">${c.box ? tool('shake', 'Schudden', { off: c.shook }) : c.t !== 'buy' ? tool('inspect', 'Loep', { off: it.insp }) + (c.t === 'sell' ? tool('origin', 'Herkomst', { off: c.asked }) : '') + tool('expert', `Expert ${hired('expert') ? 'gratis' : eur(expertCost(it))}`, { off: it.exp || S.cash < expertFee(it) }) : it.knownFake && !c.honest ? tool('confess', 'Zeg: het is nep') : ''}${it.knownFake && c.t !== 'buy' ? tool('fake', 'Aangifte', { c: 'bad' }) : c.shady ? tool('police', 'Politie', { c: 'bad' }) : ''}${tool('refuse', 'Weigeren')}</div>
    ${c.t === 'swap' ? btn('swap', 'Ruilen!', { c: 'main wide' }) : haggle(c, it)}${hired('hulp') ? btn('hulp', `Laat ${staffName('hulp')} het doen`, { c: 'alt wide' }) : ''}`;
}
/** De winkelhulp weet het niet zeker en vraagt jou wat hij moet doen. */
const hulpFace = () => `<svg viewBox="100 40 200 190" aria-hidden="true">${face({ F: STAFF.hulp.F }, 1)}</svg>`;
const advHtml = c => `<div class="adv">${hulpFace()}<p aria-live="polite"><b>${staffName('hulp')} vraagt advies</b><br>${c.adv.t}</p></div><div class="row">${c.adv.k === 'vol' ? '' : btn('adv', 'Ja, doe maar', { v: 'ja', c: 'main' })}${btn('adv', 'Nee, bedank maar', { v: 'nee', c: 'alt' })}</div>${btn('adv', 'Ik neem het zelf over', { v: 'zelf', c: 'wide' })}`;
const autoBtn = () => hired('hulp') ? btn('auto', `${staffName('hulp')} helpt klanten: ${S.auto ? 'aan' : 'uit'}`, { c: 'wide' + (S.auto ? ' alt' : '') }) : '';
const cur = it => S.stock.find(i => i.uid === it.uid);
/** Bouwt de winkel alleen opnieuw als er een andere klant is, zodat animaties doorlopen. */
let look = 'zaal', lookFor = '';
function shop() {
  const c = S.c, visit = [S.day, S.left, c ? c.p.seed + c.t : '-'].join(); if (visit !== lookFor) { lookFor = visit; look = c ? 'balie' : 'zaal'; }
  const key = [look, look === 'balie' ? '' : S.stock.map(i => i.uid + (i.shown ? tagPrice(i) : '')).join() + S.pawns.length, S.day, S.left, c ? c.p.seed + c.t : '-', S.pand, S.wall, S.use.th, S.use.cat, S.at].join(), m = $('main'); let st = $('stage'), fresh = !st || st.dataset.key !== key;
  if (fresh) {
    m.innerHTML = `<section class="stage${isOpen() ? ' open' : ''}" id="stage" data-key="${key}">${look === 'balie' ? shopSvg() : VIEW[look]()}<div id="bub"></div><div id="stamp"></div><div id="praat" hidden></div>${viewNav(look)}</section><section class="panel" id="panel"></section>`; st = $('stage');
    if (c && look === 'balie') {
      $('who').innerHTML = `<g class="enter"><g class="breathe" id="face"></g></g>`;
      if (!c.p.cop) $('hands').innerHTML = `<g class="enter2">${layer([150, 250].map(x => re(x - 15, 254, 30, 20, handColor(c.p), 10)).join(''), 6)}</g>`;
      const it = c.t === 'cop' ? null : c.it || c.sold || S.stock.find(i => i.uid === c.uid);
      if (it) $('thing').innerHTML = `<g class="drop">${el(86, 276, 50, 6, '#1c123055')}<svg x="24" y="152" width="124" height="124" viewBox="-6 -6 112 112" class="item">${art(it)}</svg></g>`;
      $('bub').innerHTML = `<div class="bubble" aria-live="polite"><b>${c.p.name}</b><small>${c.p.cop ? 'controle' : MOODTXT[c.p.type]}</small><span id="say"></span></div>${c.done ? '' : '<div class="pat" id="pat"></div>'}`;
      if (!c.done || c.done === 'info') setTimeout(() => sound('drop'), 420);
    }
  }
  if (fresh) mobStart(look);
  const sh = shelfSvg(); if ($('shelves') && $('shelves').dataset.n !== String(sh.length)) { if (!fresh) $('shelves').innerHTML = sh; $('shelves').dataset.n = sh.length; }
  if (c && look === 'balie') {
    const f = $('face'), sig = c.mood + '|' + c.done + '|' + c.pat;
    if (f.dataset.m !== sig) {
      const first = !f.dataset.m; f.dataset.m = sig; f.innerHTML = face(c.p, c.mood); f.setAttribute('class', 'breathe' + (first ? '' : c.mood === 0 ? ' angry' : c.mood === 2 ? ' happy' : ' nod'));
      const p = $('pat'); if (p) { p.innerHTML = c.done ? '' : `<span>geduld</span>${Array.from({ length: Math.max(c.patMax || 0, c.pat) }, (_, i) => `<i class="${i < c.pat ? 'f' : ''}"></i>`).join('')}`; p.setAttribute('aria-label', `Geduld ${c.pat}`); p.className = 'pat' + (c.pat <= 1 ? ' low' : ''); }
    }
    if (c.done === 'deal' && (c.t === 'buy' || c.t === 'pawn' || cur(c.it))) $('thing').setAttribute('class', c.t === 'buy' ? 'sold' : 'mine');
    speak();
  }
  $('panel').innerHTML = panel(); hint();
  document.querySelectorAll('.pulse').forEach(e => e.classList.remove('pulse')); const h = document.querySelector('.coach'), t = h && $(h.dataset.hint); if (t) t.classList.add('pulse');
}
function stamp(t, good) { const e = $('stamp'); if (e) e.innerHTML = `<b class="${good ? 'g' : 'r'}">${t}</b>`; }

/* ---------- andere schermen ---------- */
const lockOf = it => { const c = S.c && !S.c.done ? S.c : null; return c && (it.uid === c.uid || it.uid === c.give); };
function card(it, i) {
  const on = open === it.uid, d = D(it), o = S.order, lock = lockOf(it), win = worth(it) - it.paid, pct = Math.round(it.tag * 100);
  return `<article class="${on ? 'on' : ''}" style="--c:${RARE[rarity(it.id)].c};--i:${i}"><button type="button" id="it-${it.uid}" data-a="open" data-v="${it.uid}" aria-expanded="${on}"><span class="art">${pic(it.id)}${o && o.id === it.id ? '<em>gezocht!</em>' : ''}</span><b>${d.n}</b>${on ? `<span class="chips">${chips(it)}</span><span class="info">${INFO[it.id]}</span>` : ''}<span class="price">${it.shown ? `Kaartje ${eur(tagPrice(it))}` : `Waard ${eur(worth(it))}`}</span></button>${on ? `<div class="acts"><p class="sums"><span>Betaald<b>${eur(it.paid)}</b></span><span>Waard<b>${eur(worth(it))}</b></span><span>${win >= 0 ? 'Winst' : 'Verlies'}<b class="${win >= 0 ? 'good' : 'badt'}">${eur(Math.abs(win))}</b></span></p>${lock ? '<p>Een klant onderhandelt hier nu over.</p>' : `
    ${it.shown ? `<div class="tagrow">${btn('tagdown', '−', { v: it.uid, off: it.tag < .85 })}<p><b>${eur(tagPrice(it))}</b>${it.tag <= 1.05 ? 'gaat snel weg' : it.tag <= 1.35 ? 'eerlijke prijs' : it.tag <= 1.65 ? 'flink aan de prijs' : 'voor geduldige verkopers'}</p>${btn('tagup', '+', { v: it.uid, off: it.tag > 1.95 })}</div>${btn('hide', 'Naar de opslag', { v: it.uid, off: !D(it).card && bulky() >= storeCap() })}` : btn('show', !canShow(it) ? 'Etalage is vol' : 'Zet in de etalage', { v: it.uid, c: 'main', off: !canShow(it) })}
    ${d.pack ? btn('unpack', 'Scheur open!', { v: it.uid, c: 'main' }) : ''}${it.cond < 3 && !d.pack ? btn('repair', `Opknappen voor ${eur(repairCost(it))}`, { v: it.uid, off: S.cash < repairCost(it) || repairsLeft() < 1 }) : ''}${btn('auction', 'Naar de veiling', { v: it.uid })}${it.fake ? btn('report', 'Aangifte van vervalsing', { v: it.uid }) : ''}${btn('dump', `Nu weg voor ${eur(dumpPrice(it))}`, { v: it.uid })}
    ${o && o.id === it.id ? btn('deliver', `Lever voor ${eur(o.pay)}`, { v: it.uid, c: 'main' }) : ''}${d.cat === 'artefact' && !it.fake && !S.museum.includes(it.id) ? btn('museum', 'In je museumkast', { v: it.uid }) : ''}`}</div>` : ''}</article>`;
}
const holes = (n, t) => Array.from({ length: Math.max(0, n) }, () => `<div class="empty">${t}</div>`).join('');
const orderHtml = o => `<div class="order">${pic(o.id)}<p><b>Gezocht: ${ITEMS[o.id].n}</b><br>Een verzamelaar betaalt ${eur(o.pay)}, ${days(o.due - S.day + 1)}.</p></div>`;
function stock() {
  const a = showcase(), b = storage().filter(i => !D(i).card), k = binder(), themes = Object.keys(CATS).filter(themed);
  return `<section class="page"><h1>Etalage <small>${showUse().toLocaleString('nl')}/${showCap()}</small></h1><p>Dit zien je klanten. Tik op iets om de prijs te bepalen. Munten, ringen en andere kleintjes nemen maar een halve plek in.</p>${S.order ? orderHtml(S.order) : ''}
    <div class="grid">${a.map(card).join('')}${holes(Math.floor(showCap() - showUse()), 'lege plek')}</div>
    <p class="fine">${themes.length ? `Thema-etalage actief: ${themes.map(t => CATS[t].n.toLowerCase()).join(' en ')}. Kopers betalen 10% meer.` : 'Zet 3 spullen van dezelfde soort neer voor een thema-etalage: kopers betalen dan 10% meer.'}</p></section>
    <section class="page store"><h1>Opslagkamer <small>${b.length}/${storeCap()}</small></h1><p>Alles wat je koopt komt hier binnen. Nog ${repairsLeft()} keer opknappen vandaag.</p>
    <div class="grid">${b.map(card).join('')}${holes(Math.min(2, storeCap() - b.length), 'ruimte vrij')}</div>
    <p class="fine">De veiling betaalt morgenochtend, meestal 55 tot 95% van de waarde. Vervalsingen worden geweigerd.</p></section>
    ${k.length ? `<section class="page binder"><h1>Kaartenmap <small>${k.length}</small></h1><p>Losse kaarten nemen geen opslagruimte in.</p><div class="grid">${k.map(card).join('')}</div></section>` : ''}
    <section class="page vault"><h1>Kluis</h1>${S.pawns.length ? S.pawns.map(p => `<div class="order">${pic(p.it.id)}<p><b>${D(p.it).n}</b> van ${p.name}<br>${eur(p.loan)} geleend, ${eur(p.back)} terug, ${days(p.due - S.day)}.</p></div>`).join('') : '<p>Geen beleende spullen.</p>'}
    <h1>Museumkast</h1><p>Zet hier echte artefacten in. Elk stuk laat kopers ${[2, 3, 5][S.up.zaal]}% meer betalen, tot ${MUSEUMMAX} stuks. Nu: ${S.museum.length}.</p><div class="museum">${BYCAT.artefact.map(i => `<div class="${S.museum.includes(i) ? 'has' : ''}">${pic(i)}</div>`).join('')}</div></section>`;
}
const dots = (n, m) => `<span class="dots" role="img" aria-label="Niveau ${n} van ${m}">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join('')}</span>`;
const upRow = k => { const u = UPS[k], l = S.up[k], c = u.cost[l]; return `<div><p><b>${u.n}</b> ${dots(l, u.cost.length)}<br>${c == null ? u.d[l] : u.d[l + 1]}${c != null && locked(k) ? `. Eerst verhuizen naar: ${D2(PANDEN[S.pand + 1].n)}` : ''}</p>${c == null ? '<span class="maxed">compleet</span>' : btn('upgrade', eur(c), { v: k, c: 'alt', off: S.cash < c || locked(k) })}</div>`; };
function facade(i) {
  const w = [44, 62, 66, 90][i], h = [46, 56, 80, 78][i], x = 50 - w / 2, y = 92 - h, c = ['#d99a6c', '#ff5a4f', '#7b5cff', '#fff3d6'][i], n = [1, 2, 3, 4][i], floors = [1, 1, 2, 2][i];
  const win = Array.from({ length: floors }, (_, f) => Array.from({ length: n }, (_, k) => layer(re(x + 6 + k * ((w - 10) / n), y + 6 + f * 19, (w - 10) / n - 4, 12, '#ffe27a'), 3)).join('')).join('');
  const roof = [pt(`M${x - 5} ${y}L50 ${y - 18}L${x + w + 5} ${y}Z`, '#8e4a24'), re(x - 4, y - 8, w + 8, 9, '#2ec4a6', 2), pt(`M${x} ${y}V${y - 5}H${x + 14}V${y - 13}H${x + w - 14}V${y - 5}H${x + w}V${y}Z`, '#fff3d6'), pt(`M${x - 4} ${y}L50 ${y - 13}L${x + w + 4} ${y}Z`, '#ffd23f')][i];
  const cols = i === 3 ? [0, 1, 2, 3].map(k => layer(re(x + 4 + k * 26, y + 42, 5, h - 42, '#ffd23f'), 3)).join('') : '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${re(-60, -100, 220, 300, ['#8fe3ff', '#ffc46b', '#ff8fa8', '#8f7bff'][i])}${ci(82, 18, 8, '#fff3d6')}${layer(re(x, y, w, h, c) + roof, 5)}${win}${layer(re(x + 4, 68, w - 8, 6, ['#ff5a4f', '#fff3d6', '#ffd23f', '#c2264f'][i], 2) + re(43, 76, 14, 18, '#3b3550', 2), 3)}${ci(54, 85, 1.4, '#ffd23f')}${cols}${re(-60, 92, 220, 108, INK)}</svg>`;
}
const catList = c => c.map(k => CATS[k].n.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' en $1');
const pct = n => n < 1 ? n.toFixed(1).replace('.', ',') : Math.round(n);
/** Hoe vaak iets zeldzaams langskomt, nu en na de volgende stap. */
const fameHtml = () => { const f = Math.min(FAMEMAX, fame()), now = odds(), next = odds(f + 1); return `<div class="fame"><p><b>Faam ${f} van ${FAMEMAX}</b> Elk groter pand en elke winkel in een andere stad geeft 1 faam. Hoe meer faam, hoe vaker klanten iets zeldzaams meebrengen.</p>${RARE.map((r, i) => `<div><span>${r.n}</span><i><u style="width:${Math.max(2, now[i])}%;background:${r.c}"></u></i><em>${pct(now[i])}%${f < FAMEMAX && i > 1 ? ` <small>→ ${pct(next[i])}%</small>` : ''}</em></div>`).join('')}</div>`; };
/** Waar je iets het vaakst tegenkomt. */
const whereTo = id => { const c = ITEMS[id].cat; if (AIRONLY.includes(c) && c !== 'bagage') return 'Alleen op de luchthaven.'; const p = [...Object.values(STORES).filter(s => s.cats.includes(c) || (s.hot || []).includes(id)).map(s => s.city), ...PANDEN.filter(q => q.cats.includes(c)).map(q => `thuis (${D2(q.n)})`)]; return `${p.length ? `Kom je het vaakst tegen in: ${p.join(', ')}.` : 'Duikt overal zelden op.'}${c === 'bagage' ? ' En op de luchthaven.' : c === 'legende' ? ' Verschijnt pas als je schuld is afgelost.' : ''}`; };
function ups() {
  const team = `<section class="page team" id="team"><h1>Personeel <small>${Object.keys(S.staff).length}/5</small></h1><p>Je betaalt per week, de eerste week meteen. Kun je het loon niet betalen, dan vertrekt iemand.</p><div class="panden">${Object.entries(STAFF).map(([k, s]) => `<div class="${hired(k) ? 'on' : ''}"><svg viewBox="92 36 216 200" aria-hidden="true">${face({ F: s.F }, hired(k) ? 2 : 1)}</svg><div><b>${s.F.name}, ${s.n.toLowerCase()}</b><p>${s.t}</p>${hired(k) ? `<span class="maxed">In dienst. Loon ${eur(s.pay)}, ${days(Math.max(1, S.staff[k] - S.day))}</span>${btn('fire', 'Ontslaan', { v: k })}` : btn('hire', `Huur in: ${eur(s.pay)} per week`, { v: k, c: 'main', off: S.cash < s.pay })}</div></div>`).join('')}</div>${autoBtn()}</section>`;
  return `${airOpen() ? airCard() : ''}<section class="page homes"><h1>Panden</h1><p>Groter pand, meer plek, meer klanten. En hogere huur.</p>${fameHtml()}
    <div class="panden">${PANDEN.map((p, i) => `<div class="${i === S.pand ? 'on' : i > S.pand + 1 ? 'far' : ''}">${facade(i)}<div><b>${p.n}</b><p>${i ? `+${p.show} etalage, +${p.store} opslag, +${p.cust} ${p.cust === 1 ? 'klant' : 'klanten'}, ${eur(p.rent)} extra huur` : p.t}<br><b class="spot">Vooral ${catList(p.cats)}</b></p>${i === S.pand ? '<span class="maxed">Hier zit je nu</span>' : i < S.pand ? '<span>Verlaten</span>' : i === S.pand + 1 ? btn('move', `Koop voor ${eur(p.cost)}`, { c: 'main', off: S.cash < p.cost }) : `<span>${eur(p.cost)}</span>`}</div></div>`).join('')}</div></section>
    ${team}<section class="page cities" id="cities"><h1>Winkels <small>${S.stores.length}/${Object.keys(STORES).length}</small></h1><p>Koop winkels in andere steden. Ze verdienen elke nacht geld en trekken zeldzamere spullen aan. Sta je er zelf, dan komen er vooral spullen van hun specialiteit langs, en kopers betalen er 15% meer voor.</p><div class="panden">${Object.entries(STORES).map(([k, s]) => { const own = S.stores.includes(k), here = S.at === k, wait = S.c && !S.c.done; return `<div class="${here ? 'on' : ''}">${cityPic(k)}<div><b>${s.n}</b><p>${s.city}. ${s.t}${s.cats.length ? ` <b class="spot">Vooral ${catList(s.cats)}</b>` : ''} <br>Verdient zonder jou zo'n ${eur(s.inc)} per nacht.</p>${here ? '<span class="maxed">Hier sta je nu</span>' : btn('store', own ? 'Ga hierheen' : `Koop voor ${eur(s.cost)}`, { v: k, c: own ? 'alt' : 'main', off: wait || !own && S.cash < s.cost })}</div></div>`; }).join('')}</div>${S.c && !S.c.done ? '<p class="fine">Help eerst je klant, dan kun je reizen.</p>' : ''}</section>
    ${airOpen() ? '' : airCard()}<section class="page rooms"><h1>Ruimtes</h1><div class="list">${ROOMS.map(upRow).join('')}</div><h1>Gereedschap</h1><div class="list">${['loep', 'slot', 'bord'].map(upRow).join('')}</div></section>
    <section class="page paint"><h1>Kleur van de winkel</h1><div class="walls">${Object.entries(WALLS).map(([k, w]) => btn('paint', `<i style="background:${w.c[0]}"></i>${w.n}<br>${S.wall === k ? 'in gebruik' : S.walls.includes(k) ? 'gekocht' : eur(w.cost)}`, { v: k, c: S.wall === k ? 'on' : '', off: !S.walls.includes(k) && S.cash < w.cost })).join('')}</div>
    <h1>Kennis</h1><p>Hoe meer je weet, hoe scherper je schat en hoe sneller je nep herkent. Je leert van elke deal, of uit een vakboek.</p>
    <div class="list">${Object.entries(CATS).map(([k, c]) => { const l = level(k); return `<div><p><b>${c.n}</b> ${dots(l, 3)}<br>${['Je weet er niets van', 'Je kent de basis', 'Je bent ervaren', 'Je bent een expert'][l]}</p>${l > 2 ? '<span class="maxed">compleet</span>' : btn('book', eur(bookCost(k)), { v: k, c: 'alt', off: S.cash < bookCost(k) })}</div>`; }).join('')}</div></section>`;
}
function cityPic(k) { return `<svg viewBox="122 14 156 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${re(100, 0, 200, 290, { thuis: '#8fe3ff', haven: '#bfeaff', parijs: '#ffc4d6', tokio: '#ffe0b8', cairo: '#ffdf8f', newyork: '#ff9a7a' }[k])}${k === 'thuis' ? `<g transform="translate(60 40)">${skyline('#4fb0c8')}</g>` : `<g transform="translate(0 ${{ haven: -45, parijs: -40, tokio: -60, cairo: -75, newyork: 0 }[k]})">${VIEWS[k]()}</g>`}</svg>`; }
/* Stijlwinkel: kleine voorbeelden staan stil, het grote voorbeeld beweegt. */
let kind = 'th';
const withLook = (o, f) => { preview = o; try { return f(); } finally { preview = null; } };
const catPic = k => `<svg viewBox="-14 -34 84 110" aria-hidden="true">${cat(k)}</svg>`;
const fxPic = k => k === 'confetti' ? `<svg viewBox="0 0 60 60" aria-hidden="true">${layer([[12, 14, '#ff5a4f'], [32, 10, '#ffd23f'], [46, 24, '#2ec4a6'], [18, 36, '#5cc8ff'], [38, 42, '#ff7ab0']].map(a => re(a[0], a[1], 9, 9, a[2], 2)).join(''), 4)}</svg>` : `<svg viewBox="-3 -3 30 30" aria-hidden="true">${layer(EFFECTS[k].s, 3)}</svg>`;
const thumb = (kd, k) => kd === 'th' ? withLook({ th: k }, () => shopSvg('-t-' + k)) : kd === 'cat' ? catPic(k) : fxPic(k);
const priceTag = (kd, k) => S.use[kd] === k ? 'in gebruik' : S.own[kd].includes(k) ? 'van jou' : `${GEM}${STYLES[kd][k].gems}`;
function styleShop() {
  return `<section class="page"><h1>Stijlwinkel</h1><p>Je hebt <b>${S.gems}</b> ${GEM} diamanten. Alles hier is puur voor de looks.</p>
    <div class="seg">${[['th', "Thema's"], ['cat', 'Katten'], ['fx', 'Effecten']].map(([k, n]) => btn('kind', n, { v: k, c: kind === k ? 'cur' : '' })).join('')}</div>
    <div class="wares ${kind}">${Object.entries(STYLES[kind]).map(([k, s]) => `<button type="button" id="st-${k}" data-a="peek" data-v="${k}" class="${S.use[kind] === k ? 'on' : ''}"><span class="thumb">${thumb(kind, k)}</span><b>${s.n}</b><span class="cost">${priceTag(kind, k)}</span></button>`).join('')}</div></section>
    <section class="page earn"><h1>Diamanten verdienen</h1><dl>${[['Elke dag dat je de winkel sluit', 3], ['Nieuw stuk in je album', 2], ['Album: 10 stuks van een soort', 10], ['Album: soort compleet', 50], ['Nieuwe winkel in een andere stad', 20], ['Schuld helemaal afgelost', 50]].map(r => `<div><dt>${r[0]}</dt><dd>+${r[1]} ${GEM}</dd></div>`).join('')}</dl></section>
    <section class="page packs"><h1>Diamanten kopen</h1><p>Kopen met echt geld kan nog niet. Dat gaat pas open als de game in Google Play staat.</p><div class="packrow">${PACKS.map(p => `<div>${GEM}<b>${p.g}</b><span>${p.eur}</span><small>binnenkort</small></div>`).join('')}</div></section>`;
}
function peek(k) {
  const s = STYLES[kind][k], own = S.own[kind].includes(k), use = S.use[kind] === k, short = !own && S.gems < s.gems;
  modal(`<div class="big ${kind}">${kind === 'th' ? withLook({ th: k }, () => shopSvg('-big')) : kind === 'cat' ? catPic(k) : fxPic(k)}</div><h1>${s.n}</h1><p>${s.d}</p>${short ? `<p class="badt">Je mist nog ${s.gems - S.gems} diamanten. Speel door om ze te verdienen.</p>` : ''}${use ? '' : btn('wear', own ? 'Gebruik dit' : `Koop voor ${GEM} ${s.gems}`, { v: k, c: 'main wide', off: short })}${btn('close', 'Terug', { c: 'alt wide' })}`, 'reveal');
  if (kind === 'fx') setTimeout(() => confetti(innerWidth / 2, innerHeight * .4, 30, k), 200);
}
function album() {
  const all = Object.keys(ITEMS), n = all.filter(i => S.album[i]).length;
  return `<section class="page"><h1>Album <small>${n}/${all.length}</small></h1><p>Elk echt stuk dat je koopt komt in je album. Bij ${HALFSET} stuks van een soort krijg je ${eur(HALFBONUS)}, een volle soort levert ${eur(SETBONUS)} op.</p></section>${Object.entries(CATS).map(([k, c], j) => { const ids = BYCAT[k], have = ids.filter(i => S.album[i]).length; return `<section class="page set s${j % 4}"><h2>${c.n} <small>${have}/${ids.length}</small></h2><div class="stickers">${ids.map(i => `<button type="button" id="al-${i}" data-a="look" data-v="${i}" class="${S.album[i] ? 'has' : ''}" style="--c:${RARE[rarity(i)].c}">${pic(i)}<span>${S.album[i] ? ITEMS[i].n : '???'}</span></button>`).join('')}</div></section>`; }).join('')}`;
}
function ledger() {
  const s = S.stat, left = DEADLINE - S.day + 1;
  return `<section class="page"><h1>Kasboek</h1>
    ${S.debt ? `<div class="debt"><p>Schuld bij meneer Krook</p><b>${eur(S.debt)}</b><div class="prog"><i style="width:${100 - S.debt / DEBT * 100}%"></i></div><p>${S.won ? '' : left > 1 ? `Nog ${left} dagen om alles af te lossen.` : 'Vandaag is de laatste dag!'}</p><div class="row">${[100, 500].map(n => btn('pay', `Los ${eur(n)} af`, { v: n, c: 'alt', off: S.cash < n })).join('')}${btn('pay', 'Zoveel mogelijk', { v: 999999, c: 'main', off: S.cash < 1 })}</div></div>` : '<div class="debt"><p>Schuld bij meneer Krook</p><b>Afgelost</b><p>De winkel is helemaal van jou.</p></div>'}
    <dl>${[['Huur vannacht', eur(rent())], ['Gekocht', s.bought], ['Verkocht', s.sold], ['Totale winst op spullen', eur(s.profit)], ['Beste deal', s.best ? `${eur(s.best)} op ${D2(s.bestN)}` : 'nog geen']].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
    ${btn('help', 'Speluitleg', { c: 'wide alt' })}${btn('restart', 'Nieuw spel beginnen', { c: 'wide bad' })}</section>`;
}

/* ---------- vensters ---------- */
const HELP = `<ol class="steps"><li>${pic('zakhorloge')}<p><b>Koop slim</b>Niemand vertelt je de prijs. Kijk met je loep, vraag door en bied laag.</p></li><li>${pic('vaas')}<p><b>Pas op voor nep</b>Vervalsingen zijn bijna niets waard. Gestolen spullen trekken agent Visser aan.</p></li><li>${pic('ring')}<p><b>Verkoop met winst</b>Zet je vondsten in de etalage, kies een prijs en groei door naar een groter pand.</p></li></ol>`;
let modalKey = '';
function modal(html, cls = '') { const m = $('modal'); modalKey = html; m.hidden = !html; m.className = cls; m.innerHTML = html ? `<div class="sheet" role="dialog" aria-modal="true" aria-label="Bericht">${html}</div>` : ''; $('app').inert = !!html || home; if (html) { const b = m.querySelector('.main'); if (b) b.focus({ preventScroll: true }); } }
function revealHtml(it) {
  const w = worth(it), win = w - it.paid, r = RARE[rarity(it.id)], v = it.fake ? 'Vervalsing!' : win > it.paid * .8 ? 'Topdeal!' : win > 0 ? 'Goede koop' : win === 0 ? 'Quitte' : 'Miskoop...';
  return `<div class="rays" style="--c:${it.fake ? '#98a3bd' : r.c}"><i></i>${it.fresh ? '<em>nieuw in album</em>' : ''}${pic(it.id, 'pop')}</div><div class="chips mid">${chips(it)}</div><h1>${D(it).n}</h1><p>${INFO[it.id]}</p><div class="cards"><div class="ask"><span>Betaald</span><b>${eur(it.paid)}</b></div><div class="est"><span>Echte waarde</span><b id="count">€0</b></div></div><p class="verdict ${win > 0 ? 'good' : 'badt'}" id="verdict">${v} ${win ? `${win > 0 ? '+' : '−'}${eur(Math.abs(win))}` : ''}</p>${btn('stow', 'Mooi', { c: 'main wide' })}`;
}
function phase() {
  const over = (t, p) => `<h1>${t}</h1><p>${p}</p><dl><div><dt>Dagen gespeeld</dt><dd>${S.day - 1}</dd></div><div><dt>Totale winst op spullen</dt><dd>${eur(S.stat.profit)}</dd></div></dl>${btn('fresh', 'Opnieuw beginnen', { c: 'main wide' })}`;
  let h = '', cls = '';
  const it = reveal_ && S.stock.find(i => i.uid === reveal_);
  if (home) h = '';
  else if (S.phase === 'intro') h = `<h1>Jouw winkel, zijn schuld</h1><p>Je oom laat je zijn pandjeshuis na, plus een schuld van <b>${eur(DEBT)}</b> bij meneer Krook. Je hebt <b>${DEADLINE} dagen</b>.</p>${HELP}${btn('begin', 'Open de winkel', { c: 'main wide' })}`;
  else if (S.phase === 'news') { cls = 'news'; h = `<p class="paper"><b>De Stadskrant</b><span>dag ${S.day}</span></p><h1>${S.ev.h}</h1><p>${S.ev.t}</p>${S.order ? orderHtml(S.order) : ''}<h2>Gisteren in je kas</h2><dl>${S.report.map(r => `<div><dt>${r.t}</dt><dd class="${r.m < 0 ? 'badt' : ''}">${r.m || / vandaag$/.test(r.t) ? eur(r.m) : ''}</dd></div>`).join('')}<div class="sum"><dt>In kas</dt><dd>${eur(S.cash)}</dd></div></dl>${btn('begin', 'Open de winkel', { c: 'main wide' })}`; }
  else if (S.phase === 'won') h = `<div class="rays" style="--c:#ffd23f"><i></i>${pic('diadeem', 'pop')}</div><h1>Schuldenvrij!</h1><p>Meneer Krook telt het geld, knikt en vertrekt. Op dag ${S.day} is De Lommerd helemaal van jou. Er ligt meteen een uitnodiging op de mat: <b>de luchthaven</b>, met vier veilingzalen. Je vindt hem bij Uitbreiden.</p>${btn('begin', 'Speel verder', { c: 'main wide' })}`;
  else if (S.phase === 'broke') h = over('Failliet', 'De kas is leeg en de rekeningen stapelen zich op. De winkel gaat dicht.');
  else if (S.phase === 'late') h = over('Te laat', `De ${DEADLINE} dagen zijn om en er staat nog ${eur(S.debt)} open. Meneer Krook neemt de winkel over.`);
  else if (loot) { h = lootHtml(); cls = 'lootbox'; }
  else if (it) { h = revealHtml(it); cls = 'reveal'; }
  if (h === modalKey && !$('modal').hidden === !!h) return;
  modal(h, cls);
  if (S.phase === 'won' && h) { confetti(innerWidth / 2, innerHeight * .35, 60); sound('great'); }
  if (cls === 'lootbox') { sound('great'); setTimeout(() => confetti(innerWidth / 2, innerHeight * .35, 30), calm ? 0 : 900); }
  if (cls === 'reveal') setTimeout(() => { const e = $('count'); if (!e) return; const w = worth(it); tween(e, 0, w, 900, () => { const v = $('verdict'); if (!v) return; v.classList.add('on'); if (w > it.paid) { sound('great'); confetti(innerWidth / 2, innerHeight * .3, w > it.paid * 1.8 ? 60 : 26); buzz(40); } else sound('gone'); }); }, calm ? 0 : 450);
}
function title() {
  const e = $('home'); e.hidden = !home; $('app').inert = home || !$('modal').hidden;
  if (!home) { e.innerHTML = ''; return; } if (e.innerHTML) return;
  const old = S.phase !== 'intro';
  e.innerHTML = `${titleSvg()}<div class="start"><p>Koop laag. Verkoop hoog. Trap er niet in.</p>${btn('play', old ? `Verder op dag ${S.day}` : 'Spelen', { c: 'main wide' })}</div>`;
}
function render(keep) {
  if (tab === 'hangar' && !S.auc) tab = 'shop';
  const m = $('main'), y = m.scrollTop, f = document.activeElement && document.activeElement.id;
  bar(); m.className = tab + (page !== tab ? ' slide' : ''); page = tab;
  if (tab === 'shop') { if (!$('stage')) m.innerHTML = ''; shop(); } else m.innerHTML = { stock, up: ups, album, book: ledger, style: styleShop, hangar }[tab]();
  if (!keep) m.scrollTop = 0; else { m.classList.add('still'); m.scrollTop = y; }
  title(); phase(); if (f && S.phase === 'open' && $(f) && $('modal').hidden) $(f).focus({ preventScroll: true });
  if (tab === 'hangar') runAuction();
  if (S.setDone) { const q = S.setDone; if (q.cat) toast(`${CATS[q.cat].n}: ${q.half ? `${HALFSET} stuks` : 'compleet'}! Bonus: ${eur(q.b)} en ${q.g} diamanten.`); S.setDone = null; }
  save(); if (window.claude && claude.hot && claude.hot.snapshot) claude.hot.snapshot(() => ({ S, tab, muted, home }));
}
/* ---------- acties ---------- */
const byId = v => S.stock.find(i => i.uid === +v);
async function slow(ms, before, after) { if (busy) return; busy = true; before(); await wait(ms); busy = false; after(); }
/** Na een deal of ruzie: stempel, munten, geluid en eventueel de onthulling. */
function finish() {
  const c = S.c; if (!c || !c.done || c.done === 'info') return;
  if (c.done === 'gone') { sound('gone'); stamp('GEEN DEAL', false); return; }
  sound('deal'); buzz(25); coins(c.t === 'buy');
  if (c.t === 'buy') { stamp('VERKOCHT', true); if (c.win > 0) { const r = $('stage').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height * .5, 30); } }
  else if (c.t === 'pawn') stamp('BELEEND', true);
  else { stamp(c.t === 'swap' ? 'GERUILD' : 'GEKOCHT', true); const id = c.it.uid, s = S; setTimeout(() => { if (S === s && S.c === c) { reveal_ = id; phase(); } }, calm ? 0 : 750); }
}
/** Staat de winkelhulp aan, dan pakt hij elke nieuwe klant meteen op. */
function autoHulp() { const c = S.c; if (!busy && S.auto && hired('hulp') && c && !c.done && !c.adv && !c.self && !c.by && tab === 'shop' && look === 'balie') ACT.hulp(); }
const ACT = {
  kind(v) { kind = v; }, peek(v) { peek(v); return 1; }, wear(v) { const had = S.own[kind].includes(v); if (style(kind, v)) { modal(''); toast(`${STYLES[kind][v].n} staat klaar!`); sound(had ? 'magic' : 'great'); if (!had) confetti(innerWidth / 2, innerHeight * .4, 40); if (kind === 'th') tab = 'shop'; } },
  store(v) { const had = S.stores.includes(v); if (store(v)) { tab = 'shop'; toast(had ? `Welkom terug in: ${STORES[v].city}.` : `${STORES[v].n} is van jou!`); sound(had ? 'bell' : 'great'); if (!had) confetti(innerWidth / 2, innerHeight * .4, 60); } },
  cities() { tab = 'up'; render(); $('cities').scrollIntoView(); return 1; }, team() { tab = 'up'; render(); $('team').scrollIntoView(); return 1; },
  hire(v) { if (hire(v)) { toast(`${staffName(v)} komt bij je werken!`); sound('great'); } },
  fire(v) { modal(`<h1>${staffName(v)} ontslaan?</h1><p>Het weekloon dat je al betaald hebt, krijg je niet terug.</p><div class="row">${btn('close', 'Toch niet', { c: 'main' })}${btn('fired', 'Ontslaan', { v, c: 'bad' })}</div>`); return 1; }, fired(v) { fire(v); modal(''); toast(`${staffName(v)} pakt de jas en vertrekt.`); },
  auto() { S.auto = !S.auto; }, fake() { reportFake(); }, report(v) { const n = D(byId(v)).n; reportFake(byId(v)); open = null; toast(`Aangifte gedaan van: ${n}. Reputatie +3.`); sound('magic'); },
  adv(v) { advies(v); },
  hulp() { slow(1500, () => { S.c.adv = null; $('panel').innerHTML = `<div class="adv busy">${hulpFace()}<p><b>${staffName('hulp')} helpt ${S.c.p.name}</b><br>Even onderhandelen...</p></div>`; }, () => { hulpWerkt(); render(true); finish(); if (S.c.adv) sound('bell'); }); return 1; },
  dump(v) { const n = D(byId(v)).n; toast(`${n} verkocht aan de opkoper voor ${eur(dump(byId(v)))}.`); sound('deal'); open = null; },
  port() { if (S.auc) { tab = 'hangar'; return; } tab = 'up'; render(); $('air').scrollIntoView(); return 1; }, air(v) { if (!S.auc && !enterAir(v)) return; tab = 'hangar'; sound('bell'); }, airbid() { if (airBid()) { sound('magic'); clearInterval(aucTimer); runAuction(); bar(); save(); } return 1; }, airpass() { airPass(); clearInterval(aucTimer); paintAuction(); settled(); return 1; }, airnext() { airNext(); if (!S.auc) tab = 'shop'; },
  unpack(v) { const it = byId(v), paid = it.paid; loot = { t: 'Uit het pakje...', ids: openPack(it).map(i => i.uid), paid }; open = null; }, unloot() { loot = null; },
  play() { home = false; sound('bell'); }, mute() { muted = !muted; }, tab(v) { tab = v; open = null; },
  next() {
    const go = () => { nextCustomer(); if (S.c) sound('bell'); render(); autoHulp(); };
    if (S.c) mobLeave(S.c.p);
    if (S.c && $('who')) { slow(380, () => { $('who').classList.add('leave'); $('hands').classList.add('leave'); $('thing').classList.add('leave'); $('bub').innerHTML = ''; $('stamp').innerHTML = ''; }, go); return 1; } if (busy) return 1;
    // de deur gaat open, de klant loopt naar binnen en komt naar de toonbank
    if (S.left && !S.c && !calm && $('mob')) { let ms = 0; nextCustomer(); ms = mobArrive(S.c.p); $('stage').classList.add('open'); sound('bell'); save(); $('b-next').disabled = true; slow(ms, () => { }, () => { render(true); autoHulp(); }); return 1; }
    nextCustomer(); if (S.c) sound('bell'); setTimeout(autoHulp);
  },
  hoi(v) { mobTalk(v); return 1; }, begin() { S.phase = 'open'; },
  inspect() { slow(950, () => { $('stage').insertAdjacentHTML('beforeend', `<svg class="loupe" viewBox="0 0 100 100">${layer('<circle cx="42" cy="42" r="28" fill="#bff0ff66" stroke="#ffd23f" stroke-width="7"/>' + ln('M64 64L88 88', '#c2264f', 12), 6).replace(`fill="${INK}"`, 'fill="none"')}${ln('M28 36Q32 26 42 24', '#fff', 5)}</svg>`); sound('magic'); }, () => { const l = document.querySelector('.loupe'); if (l) l.remove(); inspect(); finish(); render(); }); return 1; },
  shake() { slow(600, () => { const t = $('thing'); t.classList.add('shaking'); sound('drop'); buzz([30, 30, 30]); }, () => { $('thing') && $('thing').classList.remove('shaking'); shake(); finish(); render(); }); return 1; },
  swap, origin: askOrigin, police, refuse, confess, expert() { S.c.note = expert(cItem()); sound('magic'); },
  offer() { S.c.t === 'buy' ? price(amount) : amount > S.cash ? toast('Zoveel geld heb je niet.') : offer(amount); },
  accept() { offer(S.c.ask); }, take() { price(S.c.bid); }, stow() { reveal_ = null; $('modal').hidden = true; },
  dec(v) { setAmount(amount - +v); return 1; }, inc(v) { setAmount(amount + +v); return 1; },
  view(v) { const k = Object.keys(LOOKS); look = k[(k.indexOf(look) + (v === 'next' ? 1 : k.length - 1)) % k.length]; sound('tap'); }, goto(v) { open = +v; tab = 'stock'; render(); const e = $('it-' + v); if (e) e.scrollIntoView({ block: 'center' }); return 1; },
  open(v) { open = open === +v ? null : +v; },
  repair(v) { if (repair(byId(v))) { toast(`Opgeknapt, nu: ${CONDS[byId(v).cond].n}.`); sound('magic'); } },
  show(v) { show(byId(v), true); open = null; sound('drop'); }, hide(v) { show(byId(v), false); open = null; },
  tagup(v) { byId(v).tag += .1; }, tagdown(v) { byId(v).tag -= .1; }, paint(v) { paint(v); },
  auction(v) { const it = byId(v); auction(it); toast(`${D(it).n} gaat vannacht onder de hamer.`); },
  museum(v) { toast(toMuseum(byId(v)) ? 'Een pronkstuk in je museumkast!' : 'De curator ziet het meteen: dit is nep.'); },
  deliver(v) { const p = S.order.pay; if (deliver(byId(v))) { toast(`De verzamelaar betaalt ${eur(p)}!`); sound('great'); confetti(innerWidth / 2, innerHeight / 2); } else toast('Nep! De verzamelaar loopt boos weg.'); },
  upgrade(v) { if (upgrade(v)) { toast(`${UPS[v].n}: klaar voor gebruik.`); sound('deal'); } }, move() { if (move()) { toast(`Verhuisd! Welkom in: ${PANDEN[S.pand].n}.`); sound('great'); confetti(innerWidth / 2, innerHeight * .4, 60); } },
  book(v) { if (book(v)) { toast('Weer iets geleerd.'); sound('magic'); } }, pay(v) { payDebt(+v); sound('deal'); },
  look(v) { const h = S.album[v]; modal(`<div class="rays${h ? '' : ' dark'}" style="--c:${RARE[rarity(v)].c}"><i></i>${pic(v, 'pop')}</div><div class="chips mid">${chip(RARE[rarity(v)].n, RARE[rarity(v)].c)}${chip(CATS[ITEMS[v].cat].n, '#fff')}</div><h1>${h ? ITEMS[v].n : 'Nog niet ontdekt'}</h1><p>${h ? `${INFO[v]} Jouw beste exemplaar was ${eur(h)} waard.` : 'Koop een echt exemplaar om dit plaatje vrij te spelen.'}</p><p class="where">${whereTo(v)}</p>${btn('close', 'Terug', { c: 'main wide' })}`, 'reveal'); return 1; },
  help() { modal(`<h1>Zo speel je</h1>${HELP}${btn('close', 'Terug naar de winkel', { c: 'main wide' })}`); return 1; },
  restart() { modal(`<h1>Opnieuw beginnen?</h1><p>Je huidige winkel gaat verloren.</p><div class="row">${btn('close', 'Doorspelen', { c: 'main' })}${btn('fresh', 'Nieuw spel', { c: 'bad' })}</div>`); return 1; },
  close() { modal(''); return 1; }, fresh() { newGame(); tab = 'shop'; amountFor = ''; reveal_ = null; loot = null; $('main').innerHTML = ''; }
};
function setAmount(n) { const s = $('slide'); amount = Math.max(0, Math.min(+s.max, n)); s.value = amount; $('amt').textContent = eur(amount); hint(); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || busy) return;
  // wie iets met de klant doet, kijkt vanzelf weer naar de toonbank
  if (S.c && tab === 'shop' && look !== 'balie' && !['view', 'goto', 'hoi', 'auto', 'team', 'cities', 'tab', 'mute', 'inc', 'dec'].includes(b.dataset.a)) { look = 'balie'; shop(); }
  const was = S.c && S.c.done, c = S.c, a = b.dataset.a; sound('tap');
  if (ACT[a](b.dataset.v)) return;
  render(['open', 'repair', 'show', 'hide', 'tagup', 'tagdown', 'paint', 'auction', 'upgrade', 'book', 'museum', 'pay', 'mute', 'dump'].includes(a));
  if (S.c && S.c === c && S.c.done && !was) finish();
});
document.addEventListener('input', e => { if (e.target.id === 'slide') { amount = +e.target.value; $('amt').textContent = eur(amount); hint(); } });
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

/* Vegen over de winkel wisselt van aanzicht; Enter werkt op spullen in de winkel. */
let swipe = null;
document.addEventListener('touchstart', e => { swipe = e.touches.length === 1 && e.target.closest('#stage') && tab === 'shop' ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
document.addEventListener('touchend', e => { if (!swipe || busy) return; const t = e.changedTouches[0], x = t.clientX - swipe[0], y = t.clientY - swipe[1]; swipe = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) { ACT.view(x < 0 ? 'next' : 'prev'); render(true); } }, { passive: true });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.tap')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
