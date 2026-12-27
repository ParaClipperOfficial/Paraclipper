// Laat mensen echt lopen: door de winkelzaal en over straat. Elk beeldje schuift iedereen een stukje op.
const mobs = { zaal: [], buiten: [], parkeer: [], magazijn: [] };
let mobDicht = -1, vastWolk = 0, mobDay = '', mobRaf = 0, mobT = 0, mobNext = 0, mobDoor = 0, mobLook = '';
const FL = 52, depthOf = () => zaalDiep(), between = (a, b) => a + Math.random() * (b - a), oneOf = a => a[Math.floor(Math.random() * a.length)];
const CHAT = [tl('Mooi spul heb je hier!'), tl('Ik kijk even rond, hoor.'), tl('Is dat echt goud?'), tl('Mijn oma had er ook zo een.'), tl('Wat een leuk dier!'), tl('Zo, dat is geen koopje...'), tl('Hier had ik nou naar gezocht.'), tl('Mag ik dat even vasthouden?'), tl('Ik kom zo bij je.'), tl('Dat zou mooi staan op de kast.')], CHAT2 = [tl('Goedemorgen!'), tl('Leuke etalage!'), tl('Ik moet door, de bus komt zo.'), tl('Hé, die wil ik hebben!'), tl('Lekker weertje, hè?'), tl('Tot hoe laat ben je open?')], CHAT3 = [tl('Wat een plaatje!'), tl('Doet hij het nog?'), tl('Mag ik er even in zitten?'), tl('Zo een had mijn vader ook!'), tl('Hoeveel loopt hij op een liter?'), tl('Die past nooit in mijn garage.')];
/** Als de winkel dicht is, zijn er andere mensen op straat: de nachtbrakers, die je anders niet ziet. */
const volkNu = () => { const dicht = !isOpen(); return crowd().filter((f, i) => i % 4 === 3 === dicht); };
/** Wie nu niet al rondloopt of aan de toonbank staat. */
function stranger() { const busyNames = [...mobs.zaal, ...mobs.buiten, ...mobs.parkeer].map(p => p.F.name).concat(S.c ? who(S.c.p).name : ''); return oneOf(volkNu().filter(f => !busyNames.includes(f.name))); }
/** Rondje door de zaal: langs een paar vitrines, dingen bekijken, en weer naar buiten. */
function tour() {
  const zf = depthOf(), stops = [], n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { let s; for (let k = 0; k < 8; k++) { s = { x: oneOf([-26, 26]), z: between(1.95, zf - .55), wait: between(2.2, 4.8) }; s.face = Math.sign(s.x); if (!mobs.zaal.some(p => p.plan.some(q => q.wait && q.face === s.face && Math.abs(q.z - s.z) < .4))) break; } stops.push(s); }
  if (Math.random() < .35) stops.splice(1, 0, { x: between(-12, 12), z: 1.85, wait: 1.6, front: 1 });
  return [...stops, ...wayOut()];
}
const wayOut = () => { const x = between(-11, -5), zf = depthOf(); return [{ x, z: zf + .02 }, { x, z: zf + .6, end: 1 }]; };
function enterHall(F, o = {}) { const x = between(5, 11), zf = depthOf(), p = { F, x, z: zf + .6, ph: 0, amp: 0, sp: between(.9, 1.15), plan: [{ x, z: zf - .1 }, ...tour()], ...o }; mobs.zaal.push(p); return p; }
/** Het zichtbare stuk straat hangt af van hoe breed het scherm is. */
const streetSpan = () => { const st = document.getElementById('stage'), [b, h] = mobLook === 'buiten' ? [316, 223] : [188, 161], half = st ? Math.max(b, h * st.clientWidth / Math.max(1, st.clientHeight)) : b; return [200 - half - 22, 200 + half + 22]; };
function enterStreet(F, o = {}) {
  const [l, r] = streetSpan(), out = isOpen() && Math.random() < .3, left = Math.random() < .5, y = between(293, 306), end = { x: left ? r : l, y, end: 1 }, look = { x: between(76, 206), y: 293, wait: between(2.5, 4.5), back: 1 }, door = [{ x: 312, y: 293 }, { x: 312, y: 289, back: 1, wait: .35 }, { x: 312, y: 286.500, fade: 1, end: 1 }];
  const p = { F, ph: 0, amp: 0, sp: between(.9, 1.15), y, a: 1, x: left ? l : r, plan: isOpen() && Math.random() < .4 ? door : Math.random() < .5 ? [look, end] : [end], ...o };
  if (out && !o.plan) Object.assign(p, { x: 312, y: 286.500, a: 0, plan: [{ x: 312, y: 294, show: 1 }, end] });
  mobs.buiten.push(p); return p;
}
/** De parkeerplaats is afgesloten met een hek: wie langskomt, blijft op de stoep. */
const STOEP = () => between(295, 309);
function enterLot(F) {
  const [l, r] = streetSpan(), links = Math.random() < .5, y = STOEP(), p = { F, ph: 0, amp: 0, sp: between(.8, 1.05), a: 1, y, x: links ? Math.max(l, -70) : r, plan: [{ x: links ? r : Math.max(l, -70), y, end: 1 }] };
  mobs.parkeer.push(p); return p;
}
/** Je personeel hoort bij de winkel en blijft de hele dag: ze doen rondjes en lopen niet weg. */
const staffHere = { zaal: ['wacht'], buiten: ['promo'] }, opPost = k => hired(k) && (k !== 'promo' || isOpen());
function staffPlan(k) {
  const zf = depthOf(), spot = (x, z, w) => ({ x, z, wait: w, face: Math.sign(x) });
  if (k === 'wacht') { const post = { x: -21, z: Math.min(zf - .28, 3), wait: between(8, 14) }; return Math.random() < .3 ? [{ x: -8, z: between(2.1, zf - .6), wait: 1.5 }, post] : [post]; }
  if (k === 'promo') { const g = zonderFlyer()[0]; return [g ? { x: Math.max(70, Math.min(300, g.x + (g.view === 'z' ? 30 * (g.dir || 1) : 22))), y: 301, wait: .3 } : { x: between(110, 285), y: 301, wait: between(1, 2.5) }]; }
  return [spot(oneOf([-26, 26]), between(1.95, zf - .5), between(2, 5)), { x: between(-8, 8), z: between(1.9, 2.3), wait: 2 }];
}
function staffJoin(look) {
  for (const k of staffHere[look] || []) if (opPost(k) && !mobs[look].some(p => p.staff === k)) { const plan = staffPlan(k), q = plan.at(-1); mobs[look].push({ F: STAFF[k].F, staff: k, x: q.x, z: q.z, y: q.y, a: 1, ph: 0, amp: 0, sp: .8, plan }); }
  mobs[look] = mobs[look].filter(p => !p.staff || opPost(p.staff));
}
/** Voorbijgangers die nog geen flyer van Kiki hebben. */
const zonderFlyer = () => mobs.buiten.filter(p => !p.staff && !p.main && !p.flyer && p.a > .9 && p.x > 60 && p.x < 340);
/** Kiki geeft een flyer aan wie langs haar loopt: ze staan even stil, kijken elkaar aan en het papiertje gaat van hand tot hand. */
function flyeren(k) {
  const g = zonderFlyer().find(p => Math.abs(p.x - k.x) < 34 && !p.say); if (!g || k.say || k.geef > 0) return; const d = Math.sign(g.x - k.x) || 1;
  Object.assign(k, { geef: 1.7, view: 'z', dir: d, peer: .3 }); Object.assign(g, { geef: 1.5, flyer: 1, view: 'z', dir: -d, peer: .3 });
}
const guests = look => mobs[look].filter(p => !p.staff).length;
/** Wordt aangeroepen zodra een aanzicht opnieuw getekend is. */
function mobStart(look) {
  const key = [S.day, S.at, S.pand, niv()].join(); if (key !== mobDay) { mobDay = key; mobs.zaal = []; mobs.buiten = []; mobs.parkeer = []; } const dn = isOpen() ? 1 : 0; if (dn !== mobDicht) { mobDicht = dn; for (const k of ['buiten', 'parkeer']) mobs[k] = mobs[k].filter(p => p.main); renner = null; }
  mobLook = look; cancelAnimationFrame(mobRaf); mobRaf = 0;
  if (!mobs[look] || !document.getElementById('mob')) return;
  const list = mobs[look]; for (const p of list) p.el = null;
  if (S.c) mobs[look] = list.filter(p => p.F !== who(S.c.p));
  if (!isOpen()) mobs.zaal = mobs.zaal.filter(p => p.staff);
  staffJoin(look);
  mobNext = .5;
  if (look === 'zaal' && isOpen() && guests('zaal') < 2) for (let i = guests('zaal'); i < crowdSize() - 1; i++) { const p = enterHall(stranger()), q = p.plan[1]; p.plan.shift(); Object.assign(p, { x: q.x * .6, z: q.z }); }
  if (look === 'buiten' && !guests('buiten')) { const p = enterStreet(stranger()); if (p.a) p.x = between(60, 330); }
  if (look === 'parkeer' && !guests('parkeer')) { const p = enterLot(stranger()); p.x = between(60, 330); }
  if (calm) { for (let i = 0; i < 12; i++) mobStep(.25); mobDraw(); return; }
  mobT = performance.now(); mobRaf = requestAnimationFrame(mobTick);
}
const crowdSize = () => Math.min(6, 2 + maat() + (S.rep >= 60 ? 1 : 0) - (S.rep < 30 ? 1 : 0));
function mobTick(now) {
  if (!document.getElementById('mob')) { mobRaf = 0; return; }
  const dt = Math.max(0, Math.min(.06, (now - mobT) / 1000)); mobT = now; mobStep(dt); mobDraw(); mobRaf = requestAnimationFrame(mobTick);
}
function mobStep(dt) {
  katStap(dt); if (mobLook === 'magazijn') return;
  const hall = mobLook === 'zaal', list = mobs[mobLook];
  mobNext -= dt; const stil = !hall && !isOpen(); if (!hall) renStap(dt);
  if (mobNext <= 0) { mobNext = stil ? between(4, 10) : between(1.4, 4); if (hall ? isOpen() && guests('zaal') < crowdSize() : mobLook === 'parkeer' ? guests('parkeer') < (stil ? 1 : 3) : guests('buiten') < (stil ? 1 + (S.day + S.pand & 1) : 2 + Math.min(2, S.pand + niv()))) hall ? enterHall(stranger()) : mobLook === 'parkeer' ? enterLot(stranger()) : enterStreet(stranger()); }
  for (const p of list) {
    if (p.staff && !p.plan.length) p.plan = staffPlan(p.staff);
    if (p.staff === 'promo') flyeren(p); if (p.geef > 0) { p.geef -= dt; p.amp = Math.max(0, p.amp - dt * 5); p.peer += dt; if (p.geef <= 0 && p.flyer && !calm && Math.random() < .4) { p.say = 1.6; p.line = nieuweZin(PRAAT.flyer); } continue; }
    const t = p.plan[0]; if (!t) { p.gone = !p.main; p.amp = Math.max(0, p.amp - dt * 5); continue; }
    const dx = t.x - p.x, dy = hall ? t.z - p.z : t.y - p.y, far = hall ? Math.hypot(dx / 24, dy / .5) : Math.hypot(dx / 36, dy / 12), step = dt * p.sp;
    if (p.say) { p.say -= dt; if (p.say <= 0) p.say = 0; else { p.amp = Math.max(0, p.amp - dt * 5); p.view = 'v'; continue; } }
    if (far > step) {
      p.x += dx * step / far; if (hall) p.z += dy * step / far; else p.y += dy * step / far;
      const tred = Math.floor(p.ph / Math.PI); p.ph += dt * p.sp * 4.6; if (!calm && Math.floor(p.ph / Math.PI) !== tred && (p.main || !hall && list.filter(q => q.amp > .4).indexOf(p) < 2)) voetstap(hall ? .22 + .5 / Math.max(1, p.z) : p.main ? .4 : mobLook === 'parkeer' ? .22 : .3, hall ? 0 : Math.max(-.7, Math.min(.7, (p.x - 200) / 200))); p.amp = Math.min(1, p.amp + dt * 5); p.peer = 0;
      const across = hall ? Math.abs(dx) / 24 > Math.abs(dy) / .5 : Math.abs(dx) > 3;
      p.view = across ? 'z' : dy > 0 === hall ? 'a' : 'v'; if (across) p.dir = Math.sign(dx) || 1;
      if (t.fade) p.a = Math.min(p.a, Math.max(0, 1 - (p.fa = (p.fa || 0) + dt * 2.4))); if (t.show) p.a = Math.min(1, p.a + dt * 3);
    } else if (t.wait > 0) {
      t.wait -= dt; p.amp = Math.max(0, p.amp - dt * 5); p.peer = (p.peer || 0) + dt;
      if (t.face) { p.view = 'z'; p.dir = t.face; } else p.view = t.back ? 'a' : 'v';
    } else { p.plan.shift(); if (t.end) p.gone = 1; }
  }
  mobs[mobLook] = list.filter(p => { if (p.gone && p.el) p.el.remove(); return !p.gone; });
  const zf = depthOf(), inDoor = mobs[mobLook].filter(p => p.staff ? false : hall ? Math.abs(p.z - zf) < .5 : mobLook === 'buiten' && Math.abs(p.x - 312) < 13 && p.y < 293.500), want = inDoor.length ? 1 : 0;
  if (!calm) for (const p of inDoor) if (!p.rang) { p.rang = 1; deurbel(!p.main); }
  mobDoor += Math.max(-dt * 2.6, Math.min(dt * 3.4, want - mobDoor));
}
const r1 = n => n.toFixed(2);
function mobDraw() {
  const hall = mobLook === 'zaal', zf = depthOf(), box = document.getElementById('mob'), outer = document.getElementById('mobout'), order = [];
  const op = mobLook === 'parkeer';
  for (const p of mobs[mobLook]) {
    if (!p.el || !p.el.isConnected) { p.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.el.setAttribute('class', 'mens'); p.el.dataset.a = 'hoi'; p.el.dataset.v = p.F.name; p.drawn = ''; box.append(p.el); }
    const v = p.view || 'v'; if (!p.drawn) { p.drawn = 1; p.fr = -1; p.el.innerHTML = '<ellipse rx="13" ry="2.800" fill="url(#schaduw)"/>' + human(p.F, v); p.q = p.el.querySelector('.lijf'); if (p.staff === 'promo' || !hall && !op) { p.el.insertAdjacentHTML('beforeend', '<g class="flyer"><rect x="-3.500" y="-5" width="7" height="9.500" rx=".6" fill="#fff6e0" stroke="#c9315f" stroke-width="1.200"/><path d="M-2 -2.500H2M-2 0H2M-2 2H1" stroke="#c9315f" stroke-width=".9"/></g>'); p.papier = p.el.querySelector('.flyer'); } }
    const k = hall ? 4 / p.z : 1, sc = hall ? k * p.F.cm / 300 : op ? .66 * (p.y - 60) / 230 * p.F.cm / 175 : 1.42 * p.F.cm / 175, X = hall ? 200 + p.x * k : p.x, Y = hall ? 138 + FL * k : p.y, flip = v === 'z' && p.dir < 0 ? -1 : 1;
    p.el.setAttribute('transform', `translate(${r1(X)} ${r1(Y)}) scale(${r1(sc * flip)} ${r1(sc)})`); if (!hall) p.el.setAttribute('opacity', r1(p.a));
    // welke houding: een stap uit de loop, of stilstaan, kijken, hand aan de kin, zwaaien
    const t = ((p.ph / 6.283) % 1 + 1) % 1, step = p.amp > .4, still = v === 'z' ? p.peer > 1.1 && p.F.cm % 3 ? POSE.kin : p.peer > .25 ? POSE.kijk : POSE.z : p.say ? POSE.zwaai + (Math.floor(p.say * 5) & 1) : v === 'v' && p.peer % 3 > 1.6 ? POSE.om : POSE[v];
    const fr = step ? v === 'z' ? Math.floor(t * 12) : (v === 'v' ? 12 : 20) + Math.floor(t * 8) : still; if (fr !== p.fr) { p.fr = fr; p.q.setAttribute('viewBox', poseBox(fr)); }
    // het papiertje: Kiki heeft er altijd een in haar hand en steekt hem uit; wie er een kreeg, houdt hem vast
    if (p.papier) { const kiki = p.staff === 'promo', uit = kiki && p.geef > 0 ? Math.sin(Math.min(1, (1.7 - p.geef) / 1) * Math.PI / 2) : 0, heeft = kiki ? 1 : p.flyer && !(p.geef > .75); p.papier.setAttribute('display', heeft && v !== 'a' ? 'inline' : 'none'); p.papier.setAttribute('transform', kiki ? uit ? `translate(${r1(7 + uit * 9)} ${r1(-50 - uit * 8)}) rotate(8)` : `translate(${v === 'z' ? 6 : 9} -46) rotate(-8)` : `translate(${v === 'z' ? 7 : 9} -45) rotate(-10)`); }
    if (outer) { const to = p.z > zf ? outer : box; if (p.el.parentNode !== to) to.append(p.el); }
    if (op) { const to = document.getElementById(p.y > 262 ? 'mob' : p.y > 224 ? 'mobr1' : 'mobr2') || box; if (p.el.parentNode !== to) to.append(p.el); }
    order.push([hall ? -p.z : p.y, p.el]);
  }
  if (!hall) { renTeken(box); if (renner && renner.el) order.push([renner.y, renner.el]); }
  katTeken(box); if (kater && kater.el) order.push([hall ? -kater.z : kater.y, kater.el]);
  for (const g of [box, outer, ...['mobr1', 'mobr2'].map(i => document.getElementById(i))]) if (g) { const o = order.filter(a => a[1].parentNode === g).sort((a, b) => a[0] - b[0]); if (o.some((a, i) => g.children[i] !== a[1])) o.forEach(a => g.append(a[1])); }
  const l = document.getElementById('leafL'), r = document.getElementById('leafR'), e = mobDoor * mobDoor * (3 - 2 * mobDoor);
  if (l) { const w = +l.dataset.w; l.setAttribute('transform', `translate(${r1(-w * e)} 0)`); r.setAttribute('transform', `translate(${r1(w * e)} 0)`); } else if (r) r.setAttribute('transform', `translate(358 0) scale(${r1(1 - .72 * e)} 1) translate(-358 0)`);
  const bub = document.getElementById('praat'), t = kater && kater.el && kater.say > 0 ? kater : mobs[mobLook].find(p => p.say);
  if (bub && !vastWolk) { bub.hidden = !t; if (t) { const h = (t === kater ? t.el : t.el.querySelector('.hd')).getBoundingClientRect(), b = box.ownerSVGElement.parentNode.getBoundingClientRect(); bub.textContent = t.line; bub.style.left = Math.max(84, Math.min(b.width - 84, h.x - b.x + h.width / 2)) + 'px'; bub.style.top = Math.max(38, h.y - b.y - 6) + 'px'; } }
}
/** Tik op iemand: die blijft staan, zwaait en zegt wat. */
function mobTalk(name) { const p = (mobs[mobLook] || []).find(q => q.F.name === name); if (!p || p.main) return !!p; for (const q of mobs[mobLook]) q.say = 0; p.say = 2.4; p.line = nieuweZin(p.staff ? [...STAFF[p.staff].say, ...PRAAT[p.staff]] : praatHier(mobLook)); if (calm) { p.view = 'v'; mobDraw(); } return true; }
/** De klant voor de toonbank komt binnen; geeft terug hoeveel milliseconden dat duurt. */
function mobArrive(p) {
  const F = who(p), zf = depthOf(), first = guests(mobLook) === 0;
  for (const k in mobs) mobs[k] = mobs[k].filter(q => { if (q.F === F && q.el) q.el.remove(); return q.F !== F; });
  if (mobLook === 'zaal') { const time = Math.min(2.9, (zf + .3 - 1.8) / .5); enterHall(F, { x: 6, z: zf + .3, sp: (zf + .3 - 1.8) / .5 / time, main: 1, plan: [{ x: 3, z: 1.8 }] }); if (first) mobNext = 1.1; return time * 1000 + 350; }
  enterStreet(F, { x: 190, y: 298, a: 1, sp: 1.7, main: 1, plan: [{ x: 312, y: 293 }, { x: 312, y: 289, back: 1, wait: .3 }, { x: 312, y: 286.500, fade: 1, end: 1 }] }); return 3100;
}
/** Wie klaar is aan de toonbank loopt door de zaal weer naar buiten. */
function mobLeave(p) { const F = who(p); if (isOpen() && !mobs.zaal.some(q => q.F === F)) mobs.zaal.push({ F, x: 4, z: 1.85, ph: 0, amp: 0, sp: 1.1, plan: wayOut() }); }
/* ---------- een hond of kat die 's avonds voorbij rent ---------- */
let renner = null, renNext = 4;
function renStap(dt) {
  if (isOpen() || calm) { renner = null; return; }
  if (!renner) { if ((renNext -= dt) > 0) return; const [l, r] = streetSpan(), d = Math.random() < .5 ? 1 : -1, hond = Math.random() < .7; renNext = between(9, 24); renner = { d, x: d > 0 ? l - 20 : r + 20, eind: d > 0 ? r + 30 : l - 30, y: mobLook === 'parkeer' ? 304 : between(298, 308), soort: hond ? 'hond' : oneOf(['rood', 'zwart']), v: hond ? 105 : 80, ph: 0, blaf: hond && Math.random() < .6 ? between(100, 300) : null }; }
  const n = renner; n.x += n.d * n.v * dt; n.ph += dt * 17; if (n.blaf != null && (n.d > 0 ? n.x > n.blaf : n.x < n.blaf)) { n.blaf = null; try { speel(oneOf(['hond1', 'hond2']), { v: .3, toon: between(.9, 1.1), kant: Math.max(-.7, Math.min(.7, (n.x - 200) / 200)) }); } catch (e) { /* mag ontbreken */ } }
  if (n.d > 0 ? n.x > n.eind : n.x < n.eind) { if (n.el) n.el.remove(); renner = null; }
}
function renTeken(laag) {
  const n = renner; if (!n || !laag) { document.querySelectorAll('.renner').forEach(e => e.remove()); return; }
  if (!n.el || !n.el.isConnected) { if (n.el) n.el.remove(); const e = n.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.setAttribute('class', 'renner'); e.innerHTML = `<ellipse rx="4" ry=".6" fill="url(#schaduw)"/><svg x="-4.900" y="-7.070" width="9.800" height="7.420" viewBox="0 0 330 250" preserveAspectRatio="none"><image href="img/katloop-${n.soort}.webp" width="2640" height="250" preserveAspectRatio="none"/></svg>`; laag.append(e); }
  const k = (mobLook === 'parkeer' ? 3.6 : 7) * (n.soort === 'hond' ? 1 : .7); n.el.setAttribute('transform', `translate(${r1(n.x)} ${r1(n.y - Math.abs(Math.sin(n.ph * .8)) * k * .5)}) scale(${r1(k * n.d)} ${r1(k)})`); n.el.querySelector('svg').setAttribute('viewBox', `${Math.floor(n.ph) % 8 * 330} 0 330 250`);
}
