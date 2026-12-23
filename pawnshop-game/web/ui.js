// Schermen en bediening. Elke knop heeft data-a (actie) en eventueel data-v (waarde).
const $ = id => document.getElementById(id), KEY = 'lommerd-save';
let tab = 'shop', open = null, muted = false, amount = 0, amountFor = '', audio, toastT;
const btn = (a, label, o = {}) => `<button type="button" id="b-${a}${o.v != null ? '-' + o.v : ''}" data-a="${a}"${o.v != null ? ` data-v="${o.v}"` : ''} class="${o.c || ''}"${o.off ? ' disabled' : ''}>${label}</button>`;
const pic = (id, c = '') => `<svg viewBox="0 0 100 100" class="${c}" aria-hidden="true">${ITEMS[id].svg}</svg>`;
const BOX = re(12, 36, 76, 50, '#8a4f2a', 3) + pt('M12 40Q14 18 50 18Q86 18 88 40V46H12Z', '#a9683c') + re(62, 46, 26, 40, '#6d3b1e', 3) + [22, 68].map(x => re(x, 22, 9, 64, '#d9a33a')).join('') + re(12, 44, 76, 6, '#5a2f17') + re(42, 40, 16, 18, '#f0be4e', 3) + ci(50, 47, 3, '#3a1d0c') + re(48.8, 48, 2.4, 6, '#3a1d0c');
const art = it => S.c && S.c.box && !it.known ? BOX : D(it).svg;
const range = it => { const g = guess(it); return g ? it.known ? eur(g[0]) : `${eur(g[0])} – ${eur(g[1])}` : 'geen idee'; };
const state = it => it.insp ? CONDS[it.cond].n : 'staat onbekend';
const days = n => n === 1 ? 'nog 1 dag' : `nog ${n} dagen`;
const ICON = {
  shop: 'M3 10L5 4H19L21 10M4 10V20H20V10M3 10H21M9 20V14H15V20', stock: 'M4 4H20V20H4ZM4 12H20M9 8H15M9 16H15', up: 'M14 6A4 4 0 0 0 19 11L9 21L5 17L15 7M14 6L17 3', book: 'M5 3H19V21H5ZM9 8H15M9 12H15M9 16H12',
  on: 'M4 9V15H8L13 19V5L8 9ZM16 9Q18 12 16 15M19 6Q23 12 19 18', off: 'M4 9V15H8L13 19V5L8 9ZM17 9L22 15M22 9L17 15'
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* spelen kan ook zonder opslag */ } }
function sound(kind) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const notes = { deal: [660, 880, 1320], gone: [260, 190], bell: [1180, 940], tap: [420] }[kind];
    notes.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .09;
      o.type = kind === 'gone' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'tap' ? .04 : .12, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + (kind === 'bell' ? .5 : .16));
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .55);
    });
  } catch (e) { /* geen geluid beschikbaar */ }
}
function toast(t) { const e = $('toast'); e.textContent = t; e.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 2800); }

function scene() {
  const c = S.c, spots = [], P = S.pand, wood = [['#a8623a', '#6d3a20'], ['#c07a44', '#83482a'], ['#7a3f24', '#4d2413'], ['#dcae4c', '#9a6f22']][P], top = [['#d08a4e', '#8a4a2a', '#793f23', '#5f2f1a'], ['#e0a05c', '#a35a33', '#8e4c2a', '#6d381e'], ['#b7c7c4', '#5d2b18', '#4b2112', '#35160b'], ['#f1ead8', '#7d1f2d', '#69172a', '#e0ab3b']][P];
  for (const y of [128, 194, 62]) for (const x of [62, 296, 12, 346]) spots.push([x, y]);
  const shown = showcase().slice(0, 12).map((it, i) => `<svg x="${spots[i][0]}" y="${spots[i][1] - 42}" width="42" height="42" viewBox="0 0 100 100">${D(it).svg}</svg><g>${re(spots[i][0] + 7, spots[i][1] - 3, 28, 10, "#fbf4e1", 2)}<text x="${spots[i][0] + 21}" y="${spots[i][1] + 5}" text-anchor="middle" font-size="8.5" font-weight="900" fill="#17302f">${eur(tagPrice(it))}</text></g>`).join('');
  const shelf = [8, 292].map(x => [62, 128, 194].map(y => re(x, y - 4, 100, 8, wood[0]) + re(x, y + 4, 100, 4, wood[1])).join('')).join('');
  const it = c && (c.it || c.sold || S.stock.find(i => i.uid === c.uid)), showIt = it && !(c.done === 'gone' && c.it) && !c.sold;
  return `<svg class="scene" viewBox="0 0 400 330" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${c ? c.p.name + ' staat aan de toonbank' : 'Je lege winkel'}">
    <rect x="-300" y="-300" width="1000" height="700" fill="${WALLS[S.wall].c[0]}"/>${Array.from({ length: 21 }, (_, i) => re(-290 + i * 48, -300, 22, 640, WALLS[S.wall].c[1])).join('')}
    ${re(130, 20, 140, 260, '#174f50', 6)}${re(138, 28, 124, 252, '#f2a65a', 4)}${pt('M138 150Q170 120 196 146T262 130V280H138Z', '#c95f43')}${re(150, 160, 22, 120, '#7c3340')}${re(176, 135, 34, 145, '#8d3d45')}${re(214, 170, 40, 110, '#6b2b3a')}${[[182, 148], [196, 148], [182, 170], [222, 184], [238, 184], [156, 176]].map(a => re(a[0], a[1], 8, 11, '#ffd98a')).join('')}${re(197, 28, 6, 252, '#174f50')}
    ${P === 0 ? ln('M114 30L122 48L116 60L126 78M276 200L284 214L278 230', '#0e333466', 3) : ''}${P >= 1 ? pt('M124 20H276V44Q266 54 257 44Q247 54 238 44Q228 54 219 44Q209 54 200 44Q190 54 181 44Q171 54 162 44Q152 54 143 44Q133 54 124 44Z', ['', '#d8503a', '#f1ead8', '#7d1f2d'][P]) : ''}${P >= 2 ? re(116, 14, 10, 260, '#dcae4c') + re(274, 14, 10, 260, '#dcae4c') + re(110, 8, 180, 10, '#dcae4c') : ''}${P >= 3 ? re(-300, 236, 1000, 6, '#dcae4c') + re(-300, 246, 1000, 30, '#7d1f2d') : ''}
    ${shelf}${shown}
    ${c && c.t !== 'none' ? face(c.p, c.mood) : ''}
    ${re(-300, 268, 1000, 14, top[0])}${re(-300, 282, 1000, 120, top[1])}${re(-300, 282, 1000, 7, top[3])}${Array.from({ length: 11 }, (_, i) => re(-280 + i * 92, 298, 74, 60, top[2], 4)).join('')}
    ${showIt ? `<ellipse cx="86" cy="271" rx="56" ry="8" fill="#8a4a2a"/><svg x="30" y="162" width="112" height="112" viewBox="0 0 100 100" class="item">${art(it)}</svg>` : ''}
    ${c && c.done === 'deal' ? `<g class="coins">${[[318, 264], [334, 266], [326, 256], [344, 258]].map(a => el(a[0], a[1], 13, 6, '#c98e22') + el(a[0], a[1] - 3, 13, 6, '#ffcf3f')).join('')}</g>` : ''}
    ${!c ? el(200, 266, 24, 5, '#8a4a2a') + pt('M178 264Q180 240 200 240Q220 240 222 264Z', '#ffcf3f') + pt('M204 240Q220 242 222 264H210Q212 248 204 240Z', '#d99c1e') + ci(200, 237, 5, '#d99c1e') : ''}</svg>`;
}
function bar() {
  $('top').innerHTML = `<div><b class="cash${S.cash < 0 ? ' red' : ''}">${eur(S.cash)}</b><span>in kas</span></div><div><b>Dag ${S.day}</b><span>${S.left ? S.left + ' in de rij' : 'sluitingstijd'}</span></div><div><b>${S.rep}</b><span>reputatie</span></div>${btn('mute', icon(muted ? 'off' : 'on'), { c: 'ic' })}`;
  $('b-mute').setAttribute('aria-label', muted ? 'Geluid aan' : 'Geluid uit');
  $('nav').innerHTML = [['shop', 'Toonbank'], ['stock', `Spullen ${S.stock.length}`], ['up', 'Uitbreiden'], ['book', 'Kasboek']].map(([k, n]) => btn('tab', icon(k) + `<span>${n}</span>`, { v: k, c: tab === k ? 'cur' : '' })).join('');
}
function haggle(c, it) {
  const buying = c.t === 'buy', key = [S.day, S.left, it.uid, c.last, c.ask, c.bid, c.honest].join();
  if (amountFor !== key) { amountFor = key; amount = buying ? nice(c.last ? (c.last + c.bid) / 2 : c.full ? c.bid : tagPrice(it)) : Math.min(nice(c.last ? (c.last + c.ask) / 2 : c.ask * .6), Math.max(0, S.cash)); }
  const max = buying ? Math.max(nice(c.bid * 2.2), nice(tagPrice(it) * 1.3)) : c.ask, step = max > 1500 ? 50 : max > 300 ? 10 : 5;
  const full = !canTake(), poor = !buying && S.cash < c.ask;
  return `<div class="amt">${btn('dec', '−', { v: step })}<output id="amt">${eur(amount)}</output>${btn('inc', '+', { v: step })}</div>
    <input type="range" id="slide" aria-label="Bedrag" min="0" max="${max}" step="5" value="${amount}">
    ${full ? '<p class="warn">Je opslagkamer is vol. Zet iets in de etalage of veil iets.</p>' : ''}
    <div class="row">${btn('offer', buying ? 'Vraag dit bedrag' : 'Doe dit bod', { c: 'main', off: full })}${buying ? btn('take', `Pak ${eur(c.bid)}`, { c: 'alt' }) : btn('accept', `Betaal ${eur(c.ask)}`, { c: 'alt', off: full || poor })}</div>`;
}
const cur = it => S.stock.find(i => i.uid === it.uid);
function shop() {
  const c = S.c;
  if (!c) return `<section class="stage">${scene()}</section><section class="panel"><h2>${S.left ? PANDEN[S.pand].n : 'Sluitingstijd'}</h2><p>${S.ev.c || S.ev.cop ? `Nieuws: ${S.ev.h.toLowerCase()}. ${S.ev.t}` : 'Er wacht iemand bij de deur.'}</p>${btn('next', S.left ? 'Volgende klant' : 'Sluit de winkel', { c: 'main wide' })}</section>`;
  const it = c.t === 'cop' ? null : cItem() || c.sold, b = `<div class="bubble"><b>${c.p.name}</b> ${c.say}</div>`;
  let body = '';
  if (it) {
    body = `<div class="head"><div><h2>${c.box && !it.known ? 'Gesloten kist' : D(it).n}</h2><p>${c.box && !it.known ? 'inhoud onbekend' : `${CATS[D(it).cat].n}, ${state(it)}`}${it.knownFake ? ', <b class="red">vervalsing</b>' : it.exp ? ', echt' : ''}</p></div><div class="tag"><span>${it.known ? 'echte waarde' : 'jouw schatting'}</span><b>${c.box && !it.known ? 'geen idee' : range(it)}</b></div></div>`;
    if (!c.done) {
      const g = c.give && S.stock.find(i => i.uid === c.give), pats = c.patMax;
      body += `<p class="line">${c.t === 'swap' ? `Wil ruilen tegen jouw <b>${D2(D(g).n)}</b> van ${eur(worth(g))}.` : c.t === 'buy' ? `Biedt <b>${eur(c.bid)}</b>. Kaartje ${eur(tagPrice(it))}, jij betaalde ${eur(it.paid)}.` : c.t === 'pawn' ? `Wil <b>${eur(c.ask)}</b> lenen voor ${c.days} dagen, jij krijgt ${Math.round(interest() * 100)}% extra terug.` : `Vraagt <b>${eur(c.ask)}</b>.`}<span class="pat" role="img" aria-label="Geduld ${c.pat} van ${pats}">geduld ${Array.from({ length: Math.max(pats, c.pat) }, (_, i) => `<i class="${i < c.pat ? 'f' : ''}"></i>`).join('')}</span></p>
        ${c.note ? `<p class="note">${c.note}</p>` : `<p class="note soft">${c.p.name} ${({ haast: 'kijkt steeds op de klok.', sluw: 'glimlacht iets te breed.', naief: 'lijkt weinig van spullen te weten.', trots: 'kijkt je streng aan.', aardig: 'maakt een vriendelijke indruk.', kenner: 'bekijkt alles met een kennersblik.' })[c.p.type]}</p>`}
        <div class="tools">${c.box ? btn('shake', 'Schudden', { off: c.shook }) : c.t !== 'buy' ? btn('inspect', 'Loep', { off: it.insp }) + (c.t === 'sell' ? btn('origin', 'Herkomst?', { off: c.asked }) : '') + btn('expert', `Expert ${eur(expertCost(it))}`, { off: it.exp || S.cash < expertCost(it) }) : it.knownFake && !c.honest ? btn('confess', 'Zeg dat het nep is') : ''}${c.shady ? btn('police', 'Bel politie', { c: 'bad' }) : ''}${btn('refuse', 'Weigeren')}</div>${c.t === 'swap' ? btn('swap', 'Akkoord, ruilen', { c: 'main wide' }) : haggle(c, it)}`;
    }
  }
  if (c.done) {
    const t = c.t === 'cop' ? (c.hit.length ? 'Gestolen waar in beslag genomen.' : 'Je reputatie stijgt.') : c.done === 'gone' ? 'Geen deal.' : c.t === 'buy' ? (c.win >= 0 ? `Verkocht met ${eur(c.win)} winst.` : `Verkocht met ${eur(-c.win)} verlies.`) : c.t === 'pawn' ? `Beleend voor ${eur(it.paid)}. Het ligt in de kluis.` : c.t === 'swap' ? `Geruild. ${c.diff >= 0 ? `Je wint ${eur(c.diff)} aan waarde.` : `Je verliest ${eur(-c.diff)} aan waarde.`}` : `Gekocht voor ${eur(it.paid)}. Echte waarde: ${eur(worth(it))}.`;
    body += `<p class="result ${c.done === 'deal' ? 'ok' : ''}">${t}</p>${c.note ? `<p class="note">${c.note}</p>` : ''}${c.done === 'deal' && c.it && c.t !== 'pawn' && S.stock.includes(cur(it)) ? cur(it).shown ? '<p class="note">Het staat nu in je etalage.</p>' : `<div class="row">${btn('show', showcase().length < showCap() ? 'Zet in de etalage' : 'Etalage is vol', { v: it.uid, c: 'alt', off: showcase().length >= showCap() })}</div><p class="note soft" style="margin-top:8px">Het ligt nu in de opslagkamer.</p>` : ''}${btn('next', S.left ? 'Volgende klant' : 'Sluit de winkel', { c: 'main wide' })}`;
  }
  return `<section class="stage">${scene()}${b}</section><section class="panel">${body}</section>`;
}
function card(it) {
  const on = open === it.uid, d = D(it), o = S.order, c = S.c && !S.c.done ? S.c : null, lock = c && (it.uid === c.uid || it.uid === c.give), win = worth(it) - it.paid;
  const pct = Math.round(it.tag * 100);
  return `<article class="${on ? 'on' : ''}"><button type="button" id="it-${it.uid}" data-a="open" data-v="${it.uid}" aria-expanded="${on}">${pic(it.id)}<b>${d.n}</b><span>${it.fake ? 'vervalsing' : state(it)}</span><span class="price">waarde ${eur(worth(it))}</span>${it.shown ? `<span>kaartje ${eur(tagPrice(it))}</span>` : ''}</button>${on ? `<div class="acts"><p>Betaald ${eur(it.paid)}, ${win >= 0 ? eur(win) + ' meer waard' : eur(-win) + ' minder waard'}</p>${lock ? '<p>Een klant onderhandelt hier nu over.</p>' : `
    ${it.shown ? `<p>Prijskaartje: ${eur(tagPrice(it))}, ${pct}% van ${it.fake ? 'een echte' : 'de waarde'}</p><div class="row two">${btn('tagdown', 'Lager', { v: it.uid, off: it.tag < .85 })}${btn('tagup', 'Hoger', { v: it.uid, off: it.tag > 1.95 })}</div>${btn('hide', 'Naar de opslag', { v: it.uid, off: storage().length >= storeCap() })}` : btn('show', 'Zet in de etalage', { v: it.uid, c: 'main', off: showcase().length >= showCap() })}
    ${it.cond < 3 ? btn('repair', `Repareer ${eur(repairCost(it))}`, { v: it.uid, off: S.cash < repairCost(it) || repairsLeft() < 1 }) : ''}${btn('auction', 'Naar de veiling', { v: it.uid })}
    ${o && o.id === it.id ? btn('deliver', `Lever voor ${eur(o.pay)}`, { v: it.uid, c: 'main' }) : ''}${d.cat === 'artefact' && !it.fake && !S.museum.includes(it.id) ? btn('museum', 'In je museumkast', { v: it.uid }) : ''}`}</div>` : ''}</article>`;
}
const holes = (n, t) => Array.from({ length: Math.max(0, n) }, () => `<div class="empty">${t}</div>`).join('');
function stock() {
  const o = S.order, a = showcase(), b = storage(), themes = Object.keys(CATS).filter(themed);
  return `<section class="page"><h1>Etalage <small>${a.length} van ${showCap()}</small></h1><p>Alleen wat hier staat, kunnen klanten kopen. Met een laag kaartje verkoop je sneller, met een hoog kaartje verdien je meer.</p>
    ${o ? `<div class="order">${pic(o.id)}<p><b>Verzamelaar zoekt: ${ITEMS[o.id].n}</b><br>Betaalt ${eur(o.pay)}, ${days(o.due - S.day + 1)}.</p></div>` : ''}
    <div class="grid">${a.map(card).join('')}${holes(showCap() - a.length, 'lege plek')}</div>
    <p class="fine">${themes.length ? `Thema-etalage: ${themes.map(t => CATS[t].n.toLowerCase()).join(' en ')}. Kopers betalen 10% meer voor deze spullen.` : 'Tip: zet 3 spullen van dezelfde soort neer voor een thema-etalage. Kopers betalen dan 10% meer.'}</p></section>
    <section class="page store"><h1>Opslagkamer <small>${b.length} van ${storeCap()}</small></h1><p>Alles wat je koopt komt hier binnen. Je ziet meteen wat het echt waard is.</p>
    <div class="grid">${b.map(card).join('')}${holes(Math.min(2, storeCap() - b.length), 'ruimte vrij')}</div>
    <p class="fine">Vandaag nog ${repairsLeft()} ${repairsLeft() === 1 ? 'reparatie' : 'reparaties'} mogelijk. De veiling betaalt morgenochtend, meestal 55 tot 95% van de waarde. Vervalsingen worden geweigerd.</p>
    <h2>In de kluis</h2>${S.pawns.length ? S.pawns.map(p => `<div class="order">${pic(p.it.id)}<p><b>${D(p.it).n}</b> van ${p.name}<br>${eur(p.loan)} geleend, ${eur(p.back)} terug, ${days(p.due - S.day)}.</p></div>`).join('') : '<p>Geen beleende spullen.</p>'}
    <h2>Museumkast</h2><p>Bewaar hier echte artefacten. Elk stuk laat kopers ${[3, 5, 8][S.up.zaal]}% meer betalen.</p><div class="museum">${Object.keys(ITEMS).filter(i => ITEMS[i].cat === 'artefact').map(i => `<div class="${S.museum.includes(i) ? 'has' : ''}">${pic(i)}<span>${ITEMS[i].n}</span></div>`).join('')}</div></section>`;
}
const dots = (n, m) => `<span class="dots" role="img" aria-label="Niveau ${n} van ${m}">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join('')}</span>`;
const upRow = k => { const u = UPS[k], l = S.up[k], c = u.cost[l]; return `<div><p><b>${u.n}</b> ${dots(l, u.cost.length)}<br>${c == null ? u.d[l] : u.d[l + 1]}${c != null && locked(k) ? `. Eerst verhuizen naar: ${D2(PANDEN[S.pand + 1].n)}` : ''}</p>${c == null ? '<span class="maxed">compleet</span>' : btn('upgrade', eur(c), { v: k, c: 'alt', off: S.cash < c || locked(k) })}</div>`; };
/** Gevel van een pand, groter en rijker per niveau. */
function facade(i) {
  const w = [44, 62, 66, 90][i], h = [46, 56, 80, 82][i], x = 50 - w / 2, y = 92 - h, c = ['#8c6a58', '#d8503a', '#7a3f24', '#efe4cc'][i], n = [1, 2, 3, 4][i], floors = [1, 1, 2, 2][i];
  const win = Array.from({ length: floors }, (_, f) => Array.from({ length: n }, (_, k) => re(x + 5 + k * ((w - 10) / n) + 1, y + 6 + f * 19, (w - 10) / n - 3, 13, '#ffd98a')).join('')).join('');
  const roof = [pt(`M${x - 4} ${y}L50 ${y - 16}L${x + w + 4} ${y}Z`, '#4d3a33'), re(x - 3, y - 6, w + 6, 7, '#8e2f20'), pt(`M${x} ${y}V${y - 5}H${x + 14}V${y - 13}H${x + w - 14}V${y - 5}H${x + w}V${y}Z`, '#f1ead8'), pt(`M${x - 3} ${y}L50 ${y - 14}L${x + w + 3} ${y}Z`, '#dcae4c')][i];
  const cols = i === 3 ? [0, 1, 2, 3].map(k => re(x + 4 + k * 26, y + 42, 5, h - 42, '#dcae4c')).join('') : '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${re(0, 92, 100, 8, '#0e3334')}${re(x, y, w, h, c)}${roof}${win}${re(x + 4, 70, w - 8, 5, ['#4d3a33', '#fbf4e1', '#1f6b68', '#7d1f2d'][i])}${re(43, 75, 14, 17, '#2b1a14')}${ci(54, 84, 1.2, '#ffcf3f')}${cols}</svg>`;
}
function ups() {
  return `<section class="page"><h1>Panden</h1><p>Een groter pand geeft meer plek en klanten, en ruimte om verder uit te bouwen. De huur stijgt mee.</p>
    <div class="panden">${PANDEN.map((p, i) => `<div class="${i === S.pand ? 'on' : i > S.pand + 1 ? 'far' : ''}">${facade(i)}<div><b>${p.n}</b><p>${i ? `+${p.show} etalage, +${p.store} opslag, +${p.cust} ${p.cust === 1 ? 'klant' : 'klanten'}, ${eur(p.rent)} extra huur` : p.t}</p>${i === S.pand ? '<span class="maxed">Hier zit je nu</span>' : i < S.pand ? '<span>verlaten</span>' : i === S.pand + 1 ? btn('move', `Koop voor ${eur(p.cost)}`, { c: 'main', off: S.cash < p.cost }) : `<span>${eur(p.cost)}</span>`}</div></div>`).join('')}</div>
    <h2>Ruimtes</h2><div class="list">${ROOMS.map(upRow).join('')}</div>
    <h2>Gereedschap en winkel</h2><div class="list">${['loep', 'slot', 'bord'].map(upRow).join('')}</div>
    <h2>Kleur van de winkel</h2><div class="walls">${Object.entries(WALLS).map(([k, w]) => btn('paint', `<i style="background:${w.c[0]}"></i>${w.n}<br>${S.wall === k ? 'in gebruik' : S.walls.includes(k) ? 'gekocht' : eur(w.cost)}`, { v: k, c: S.wall === k ? 'on' : '', off: !S.walls.includes(k) && S.cash < w.cost })).join('')}</div>
    <h2>Kennis</h2><p>Hoe meer je weet, hoe scherper je de prijs schat en hoe sneller je nep herkent. Je leert van elke deal, of uit een vakboek.</p>
    <div class="list">${Object.entries(CATS).map(([k, c]) => { const l = level(k); return `<div><p><b>${c.n}</b> ${dots(l, 3)}<br>${['Je weet er niets van', 'Je kent de basis', 'Je bent ervaren', 'Je bent een expert'][l]}</p>${l > 2 ? '<span class="maxed">compleet</span>' : btn('book', `Boek ${eur(bookCost(k))}`, { v: k, c: 'alt', off: S.cash < bookCost(k) })}</div>`; }).join('')}</div></section>`;
}
function ledger() {
  const s = S.stat, left = DEADLINE - S.day + 1;
  return `<section class="page"><h1>Kasboek</h1>
    ${S.debt ? `<div class="debt"><p>Schuld bij meneer Krook</p><b>${eur(S.debt)}</b><div class="bar"><i style="width:${100 - S.debt / DEBT * 100}%"></i></div><p>${S.won ? '' : left > 1 ? `Nog ${left} dagen om alles af te lossen.` : 'Vandaag is de laatste dag!'}</p><div class="row">${[100, 500].map(n => btn('pay', `Los ${eur(n)} af`, { v: n, off: S.cash < n })).join('')}${btn('pay', 'Zoveel mogelijk', { v: 999999, c: 'main', off: S.cash < 1 })}</div></div>` : '<div class="debt"><p>Schuld bij meneer Krook</p><b>Afgelost</b><p>De winkel is helemaal van jou.</p></div>'}
    <dl>${[['Huur vannacht', eur(rent())], ['Gekocht', s.bought], ['Verkocht', s.sold], ['Totale winst op spullen', eur(s.profit)], ['Beste deal', s.best ? `${eur(s.best)} op ${D2(s.bestN)}` : 'nog geen']].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
    ${btn('help', 'Speluitleg', { c: 'wide' })}${btn('restart', 'Nieuw spel beginnen', { c: 'wide bad' })}</section>`;
}
const HELP = `<ul><li>Klanten verkopen, belenen of kopen. Niemand vertelt je wat iets waard is.</li><li>Met de <b>loep</b> zie je de staat en soms een vervalsing. Vragen kost wel geduld.</li><li>Is het geduld op, dan loopt de klant weg.</li><li>Gestolen spullen zijn goedkoop, maar agent Visser komt langs.</li><li>Wat je koopt gaat naar de <b>opslagkamer</b>. Dan zie je de echte waarde.</li><li>Zet spullen in je <b>etalage</b> met een prijskaartje, dan komen er kopers.</li><li>Koop met je winst <b>grotere panden</b> en nieuwe ruimtes.</li><li>Verkoop met winst, of stuur iets naar de veiling als je geld nodig hebt.</li></ul>`;
function modal(html) { const m = $('modal'); m.hidden = !html; m.innerHTML = html ? `<div class="sheet" role="dialog" aria-modal="true" aria-label="Bericht">${html}</div>` : ''; $('app').inert = !!html; if (html) { const b = m.querySelector('.main'); if (b) b.focus({ preventScroll: true }); } }
function phase() {
  const over = (t, p) => modal(`<h1>${t}</h1><p>${p}</p><dl><div><dt>Dagen gespeeld</dt><dd>${S.day - 1}</dd></div><div><dt>Totale winst op spullen</dt><dd>${eur(S.stat.profit)}</dd></div></dl>${btn('fresh', 'Opnieuw beginnen', { c: 'main wide' })}`);
  if (S.phase === 'intro') modal(`<div class="hero">${pic('zakhorloge')}${pic('vaas')}${pic('masker')}</div><h1>De Lommerd</h1><p>Je oom heeft je zijn pandjeshuis nagelaten, en een schuld van ${eur(DEBT)} bij meneer Krook. Los die binnen ${DEADLINE} dagen af.</p>${HELP}${btn('begin', 'Open de winkel', { c: 'main wide' })}`);
  else if (S.phase === 'news') modal(`<p class="paper">De Stadskrant, dag ${S.day}</p><h1>${S.ev.h}</h1><p>${S.ev.t}</p>${S.order ? `<div class="order">${pic(S.order.id)}<p><b>Verzamelaar zoekt: ${ITEMS[S.order.id].n}</b><br>Betaalt ${eur(S.order.pay)}.</p></div>` : ''}<h2>Afgelopen dag</h2><dl>${S.report.map(r => `<div><dt>${r.t}</dt><dd class="${r.m < 0 ? 'red' : ''}">${r.m || / vandaag$/.test(r.t) ? eur(r.m) : ''}</dd></div>`).join('')}<div class="sum"><dt>In kas</dt><dd>${eur(S.cash)}</dd></div></dl>${btn('begin', 'Open de winkel', { c: 'main wide' })}`);
  else if (S.phase === 'won') modal(`<div class="hero">${pic('ring')}${pic('helm')}${pic('klok')}</div><h1>Schuldenvrij!</h1><p>Meneer Krook telt het geld, knikt en vertrekt. Op dag ${S.day} is De Lommerd helemaal van jou. Speel door en vul je museumkast.</p>${btn('begin', 'Speel verder', { c: 'main wide' })}`);
  else if (S.phase === 'broke') over('Failliet', 'De kas is leeg en de rekeningen stapelen zich op. De winkel gaat dicht.');
  else if (S.phase === 'late') over('Te laat', `De ${DEADLINE} dagen zijn om en er staat nog ${eur(S.debt)} open. Meneer Krook neemt de winkel over.`);
  else modal('');
}
function render(keep) {
  const m = $('main'), y = m.scrollTop, f = document.activeElement && document.activeElement.id;
  bar(); m.className = tab; m.innerHTML = { shop, stock, up: ups, book: ledger }[tab](); if (keep) m.scrollTop = y; else m.scrollTop = 0;
  phase(); if (f && S.phase === 'open' && $(f)) $(f).focus({ preventScroll: true });
  save(); if (window.claude && claude.hot && claude.hot.snapshot) claude.hot.snapshot(() => ({ S, tab, muted }));
}
const byId = v => S.stock.find(i => i.uid === +v);
const ACT = {
  mute() { muted = !muted; }, tab(v) { tab = v; open = null; },
  next() { nextCustomer(); if (S.c) sound('bell'); }, begin() { S.phase = 'open'; },
  inspect, shake, swap, origin: askOrigin, police, refuse, confess, expert() { S.c.note = expert(cItem()); },
  offer() { S.c.t === 'buy' ? price(amount) : amount > S.cash ? toast('Zoveel geld heb je niet.') : offer(amount); },
  accept() { offer(S.c.ask); }, take() { price(S.c.bid); },
  dec(v) { setAmount(amount - +v); return 1; }, inc(v) { setAmount(amount + +v); return 1; },
  open(v) { open = open === +v ? null : +v; },
  repair(v) { if (repair(byId(v))) toast(`Gerepareerd, nu: ${CONDS[byId(v).cond].n}.`); }, show(v) { show(byId(v), true); open = null; }, hide(v) { show(byId(v), false); open = null; },
  tagup(v) { byId(v).tag += .1; }, tagdown(v) { byId(v).tag -= .1; }, paint(v) { paint(v); },
  auction(v) { const it = byId(v); auction(it); toast(`${D(it).n} gaat vannacht onder de hamer.`); },
  museum(v) { toast(toMuseum(byId(v)) ? 'Een pronkstuk in je museumkast!' : 'De museumcurator ziet het meteen: dit is nep.'); },
  deliver(v) { const p = S.order.pay; if (deliver(byId(v))) { toast(`De verzamelaar betaalt ${eur(p)}!`); sound('deal'); } else toast('Nep! De verzamelaar loopt boos weg.'); },
  upgrade(v) { if (upgrade(v)) toast(`${UPS[v].n}: klaar voor gebruik.`); }, move() { if (move()) { toast(`Verhuisd! Welkom in: ${PANDEN[S.pand].n}.`); sound('deal'); } }, book(v) { if (book(v)) toast('Weer iets geleerd.'); }, pay(v) { payDebt(+v); },
  help() { modal(`<h1>Speluitleg</h1>${HELP}${btn('close', 'Terug naar de winkel', { c: 'main wide' })}`); return 1; },
  restart() { modal(`<h1>Opnieuw beginnen?</h1><p>Je huidige winkel gaat verloren.</p><div class="row">${btn('close', 'Doorspelen', { c: 'main' })}${btn('fresh', 'Nieuw spel', { c: 'bad' })}</div>`); return 1; },
  close() { modal(''); return 1; }, fresh() { newGame(); tab = 'shop'; amountFor = ''; }
};
function setAmount(n) { const s = $('slide'); amount = Math.max(0, Math.min(+s.max, n)); s.value = amount; $('amt').textContent = eur(amount); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const was = S.c && S.c.done, a = b.dataset.a;
  const quiet = ACT[a](b.dataset.v);
  if (S.c && S.c.done && !was && a !== 'next') sound(S.c.done === 'deal' ? 'deal' : 'gone'); else if (a !== 'next') sound('tap');
  if (!quiet) render(['open', 'repair', 'show', 'hide', 'tagup', 'tagdown', 'paint', 'auction', 'upgrade', 'book', 'museum', 'pay', 'mute'].includes(a));
});
document.addEventListener('input', e => { if (e.target.id === 'slide') { amount = +e.target.value; $('amt').textContent = eur(amount); } });
function start(d) {
  let old = d && d.S; if (d && d.S) { tab = d.tab; muted = d.muted; }
  if (!old) try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* geen opgeslagen spel */ }
  if (old && old.v === SAVE_VERSION) S = old; else newGame();
  render();
}
if (window.claude && claude.hot && claude.hot.ready) claude.hot.ready(start); else start();
