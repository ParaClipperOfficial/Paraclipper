// Laat mensen echt lopen: door de winkelzaal en over straat. Elk beeldje schuift iedereen een stukje op.
const mobs = { zaal: [], buiten: [] };
let mobDay = '', mobRaf = 0, mobT = 0, mobNext = 0, mobDoor = 0, mobLook = '';
const FL = 52, depthOf = () => [2.9, 3.4, 4, 4.8][S.pand], between = (a, b) => a + Math.random() * (b - a), oneOf = a => a[Math.floor(Math.random() * a.length)];
const CHAT = ['Mooi spul heb je hier!', 'Ik kijk even rond, hoor.', 'Is dat echt goud?', 'Mijn oma had er ook zo een.', 'Wat een leuke kat!', 'Zo, dat is geen koopje...', 'Hier had ik nou naar gezocht.', 'Mag ik dat even vasthouden?', 'Ik kom zo bij je.', 'Dat zou mooi staan op de kast.'], CHAT2 = ['Goedemorgen!', 'Leuke etalage!', 'Ik moet door, de bus komt zo.', 'Hé, die wil ik hebben!', 'Lekker weertje, hè?', 'Tot hoe laat ben je open?'];
/** Wie nu niet al rondloopt of aan de toonbank staat. */
function stranger() { const busyNames = [...mobs.zaal, ...mobs.buiten].map(p => p.F.name).concat(S.c ? who(S.c.p).name : ''); return oneOf(crowd().filter(f => !busyNames.includes(f.name))); }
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
const streetSpan = () => { const st = document.getElementById('stage'), half = st ? Math.max(188, 161 * st.clientWidth / Math.max(1, st.clientHeight)) : 188; return [200 - half - 22, 200 + half + 22]; };
function enterStreet(F, o = {}) {
  const [l, r] = streetSpan(), out = isOpen() && Math.random() < .3, left = Math.random() < .5, y = between(293, 306), end = { x: left ? r : l, y, end: 1 }, look = { x: between(76, 206), y: 293, wait: between(2.5, 4.5), back: 1 }, door = [{ x: 312, y: 293 }, { x: 312, y: 289, back: 1, wait: .35 }, { x: 312, y: 286.500, fade: 1, end: 1 }];
  const p = { F, ph: 0, amp: 0, sp: between(.9, 1.15), y, a: 1, x: left ? l : r, plan: isOpen() && Math.random() < .4 ? door : Math.random() < .5 ? [look, end] : [end], ...o };
  if (out && !o.plan) Object.assign(p, { x: 312, y: 286.500, a: 0, plan: [{ x: 312, y: 294, show: 1 }, end] });
  mobs.buiten.push(p); return p;
}
/** Je personeel hoort bij de winkel en blijft de hele dag: ze doen rondjes en lopen niet weg. */
const staffHere = { zaal: ['hulp', 'expert', 'wacht'], buiten: ['promo'] };
function staffPlan(k) {
  const zf = depthOf(), spot = (x, z, w) => ({ x, z, wait: w, face: Math.sign(x) });
  if (k === 'wacht') return Math.random() < .3 ? [{ x: -8, z: between(2.1, zf - .8), wait: 1.5 }, { x: -20, z: zf - .28, wait: between(6, 12) }] : [{ x: -20, z: zf - .28, wait: between(6, 12) }];
  if (k === 'promo') return [{ x: between(206, 282), y: 299, wait: between(2, 4) }];
  if (k === 'expert') return [spot(27, between(2, zf - .8), between(4, 8))];
  return [spot(oneOf([-26, 26]), between(1.95, zf - .5), between(2, 5)), { x: between(-8, 8), z: between(1.9, 2.3), wait: 2 }];
}
function staffJoin(look) {
  for (const k of staffHere[look] || []) if (hired(k) && !mobs[look].some(p => p.staff === k)) { const plan = staffPlan(k), q = plan.at(-1); mobs[look].push({ F: STAFF[k].F, staff: k, x: q.x, z: q.z, y: q.y, a: 1, ph: 0, amp: 0, sp: .8, plan }); }
  mobs[look] = mobs[look].filter(p => !p.staff || hired(p.staff));
}
const guests = look => mobs[look].filter(p => !p.staff).length;
/** Wordt aangeroepen zodra een aanzicht opnieuw getekend is. */
function mobStart(look) {
  const key = [S.day, S.at, S.pand].join(); if (key !== mobDay) { mobDay = key; mobs.zaal = []; mobs.buiten = []; }
  mobLook = look; cancelAnimationFrame(mobRaf); mobRaf = 0;
  if (!mobs[look] || !document.getElementById('mob')) return;
  const list = mobs[look]; for (const p of list) p.el = null;
  if (S.c) mobs[look] = list.filter(p => p.F !== who(S.c.p));
  if (!isOpen()) mobs.zaal = mobs.zaal.filter(p => p.staff);
  staffJoin(look);
  mobNext = .5;
  if (look === 'zaal' && isOpen() && guests('zaal') < 2) for (let i = guests('zaal'); i < crowdSize() - 1; i++) { const p = enterHall(stranger()), q = p.plan[1]; p.plan.shift(); Object.assign(p, { x: q.x * .6, z: q.z }); }
  if (look === 'buiten' && !guests('buiten')) { const p = enterStreet(stranger()); if (p.a) p.x = between(60, 330); }
  if (calm) { for (let i = 0; i < 12; i++) mobStep(.25); mobDraw(); return; }
  mobT = performance.now(); mobRaf = requestAnimationFrame(mobTick);
}
const crowdSize = () => Math.min(5, 2 + S.pand + (S.rep >= 60 ? 1 : 0) - (S.rep < 30 ? 1 : 0));
function mobTick(now) {
  if (!document.getElementById('mob')) { mobRaf = 0; return; }
  const dt = Math.max(0, Math.min(.06, (now - mobT) / 1000)); mobT = now; mobStep(dt); mobDraw(); mobRaf = requestAnimationFrame(mobTick);
}
function mobStep(dt) {
  const hall = mobLook === 'zaal', list = mobs[mobLook];
  mobNext -= dt;
  if (mobNext <= 0) { mobNext = between(1.4, 4); if (hall ? isOpen() && guests('zaal') < crowdSize() : guests('buiten') < 2 + Math.min(2, S.pand)) hall ? enterHall(stranger()) : enterStreet(stranger()); }
  for (const p of list) {
    if (p.staff && !p.plan.length) p.plan = staffPlan(p.staff);
    const t = p.plan[0]; if (!t) { p.gone = !p.main; p.amp = Math.max(0, p.amp - dt * 5); continue; }
    const dx = t.x - p.x, dy = hall ? t.z - p.z : t.y - p.y, far = hall ? Math.hypot(dx / 24, dy / .5) : Math.hypot(dx / 36, dy / 12), step = dt * p.sp;
    if (p.say) { p.say -= dt; if (p.say <= 0) p.say = 0; else { p.amp = Math.max(0, p.amp - dt * 5); p.view = 'v'; continue; } }
    if (far > step) {
      p.x += dx * step / far; if (hall) p.z += dy * step / far; else p.y += dy * step / far;
      p.ph += dt * p.sp * 6.2; p.amp = Math.min(1, p.amp + dt * 5); p.peer = 0;
      const across = hall ? Math.abs(dx) / 24 > Math.abs(dy) / .5 : Math.abs(dx) > 3;
      p.view = across ? 'z' : dy > 0 === hall ? 'a' : 'v'; if (across) p.dir = Math.sign(dx) || 1;
      if (t.fade) p.a = Math.min(p.a, Math.max(0, 1 - (p.fa = (p.fa || 0) + dt * 2.4))); if (t.show) p.a = Math.min(1, p.a + dt * 3);
    } else if (t.wait > 0) {
      t.wait -= dt; p.amp = Math.max(0, p.amp - dt * 5); p.peer = (p.peer || 0) + dt;
      if (t.face) { p.view = 'z'; p.dir = t.face; } else p.view = t.back ? 'a' : 'v';
    } else { p.plan.shift(); if (t.end) p.gone = 1; }
  }
  mobs[mobLook] = list.filter(p => { if (p.gone && p.el) p.el.remove(); return !p.gone; });
  const zf = depthOf(), want = mobs[mobLook].some(p => p.staff ? false : hall ? Math.abs(p.z - zf) < .5 : Math.abs(p.x - 312) < 13 && p.y < 293.500) ? 1 : 0;
  mobDoor += Math.max(-dt * 2.6, Math.min(dt * 3.4, want - mobDoor));
}
const r1 = n => n.toFixed(2);
function mobDraw() {
  const hall = mobLook === 'zaal', zf = depthOf(), box = document.getElementById('mob'), outer = document.getElementById('mobout'), order = [];
  for (const p of mobs[mobLook]) {
    if (!p.el || !p.el.isConnected) { p.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.el.setAttribute('class', 'mens'); p.el.dataset.a = 'hoi'; p.el.dataset.v = p.F.name; p.drawn = ''; box.append(p.el); }
    const v = p.view || 'v'; if (p.drawn !== v) { p.drawn = v; p.el.innerHTML = '<ellipse rx="12" ry="2.600" fill="#1c123044"/>' + human(p.F, v); p.q = {}; for (const c of ['up', 'hd', 'l1', 'l2', 'l1k', 'l2k', 'a1', 'a2', 'a1k', 'a2k']) p.q[c] = p.el.querySelector('.' + c); }
    const k = hall ? 4 / p.z : 1, sc = hall ? k * p.F.cm / 300 : 1.42 * p.F.cm / 175, X = hall ? 200 + p.x * k : p.x, Y = hall ? 138 + FL * k : p.y, flip = v === 'z' && p.dir < 0 ? -1 : 1;
    p.el.setAttribute('transform', `translate(${r1(X)} ${r1(Y)}) scale(${r1(sc * flip)} ${r1(sc)})`); if (!hall) p.el.setAttribute('opacity', r1(p.a));
    const wide = p.F.robe ? .55 : 1, s = Math.sin(p.ph) * p.amp * wide, c = Math.cos(p.ph) * p.amp * wide, set = (n, t) => p.q[n] && p.q[n].setAttribute('transform', t), rot = (n, a) => set(n, `rotate(${r1(a)})`), up = Math.max(0, s), dn = Math.max(0, -s);
    if (v === 'z') {
      rot('l1', -25 * s); rot('l2', 25 * s); rot('l1k', 4 * p.amp + 34 * Math.max(0, c)); rot('l2k', 4 * p.amp + 34 * Math.max(0, -c));
      // bij een vitrine: voorover kijken en af en toe een hand aan de kin
      const peer = p.peer ? Math.min(1, p.peer * 2) : 0, chin = p.peer > 1.1 && p.F.cm % 3 ? Math.min(1, (p.peer - 1.1) * 3) : 0;
      rot('a1', 22 * s - 38 * chin); rot('a2', -22 * s); rot('a1k', -14 * p.amp - 98 * chin); rot('a2k', -14 * p.amp);
      set('hd', `rotate(${r1(peer * (10 + 3 * Math.sin(p.peer * 1.7)))} 0 -85)`); set('up', `translate(0 ${r1(-1.4 * Math.abs(c))})`);
    } else {
      set('l1', `translate(0 ${r1(-2.4 * up)})`); set('l2', `translate(0 ${r1(-2.4 * dn)})`); set('l1k', `scale(1 ${r1(1 - .2 * up)})`); set('l2k', `scale(1 ${r1(1 - .2 * dn)})`);
      const wave = p.say ? 1 : 0; set('a1', wave ? 'rotate(-140)' : `scale(1 ${r1(1 - .11 * dn)})`); rot('a1k', wave ? -28 + 22 * Math.sin(p.say * 11) : 0); set('a2', `scale(1 ${r1(1 - .11 * up)})`);
      set('hd', p.peer ? `translate(${r1(Math.sin(p.peer * 1.6) * .8)} 0)` : ''); set('up', `translate(0 ${r1(-1.2 * Math.abs(c))}) rotate(${r1(1.1 * s)})`);
    }
    if (outer) { const to = p.z > zf ? outer : box; if (p.el.parentNode !== to) to.append(p.el); }
    order.push([hall ? -p.z : p.y, p.el]);
  }
  for (const g of [box, outer]) if (g) { const o = order.filter(a => a[1].parentNode === g).sort((a, b) => a[0] - b[0]); if (o.some((a, i) => g.children[i] !== a[1])) o.forEach(a => g.append(a[1])); }
  const l = document.getElementById('leafL'), r = document.getElementById('leafR'), e = mobDoor * mobDoor * (3 - 2 * mobDoor);
  if (l) { const w = +l.dataset.w; l.setAttribute('transform', `translate(${r1(-w * e)} 0)`); r.setAttribute('transform', `translate(${r1(w * e)} 0)`); } else if (r) r.setAttribute('transform', `translate(358 0) scale(${r1(1 - .72 * e)} 1) translate(-358 0)`);
  const bub = document.getElementById('praat'), t = mobs[mobLook].find(p => p.say);
  if (bub) { bub.hidden = !t; if (t) { const h = t.el.querySelector('.hd').getBoundingClientRect(), b = box.ownerSVGElement.parentNode.getBoundingClientRect(); bub.textContent = t.line; bub.style.left = Math.max(84, Math.min(b.width - 84, h.x - b.x + h.width / 2)) + 'px'; bub.style.top = Math.max(38, h.y - b.y - 6) + 'px'; } }
}
/** Tik op iemand: die blijft staan, zwaait en zegt wat. */
function mobTalk(name) { const p = (mobs[mobLook] || []).find(q => q.F.name === name); if (!p || p.main) return; for (const q of mobs[mobLook]) q.say = 0; p.say = 2.4; p.line = oneOf(p.staff ? STAFF[p.staff].say : mobLook === 'zaal' ? talk('chat') || CHAT : talk('chat2') || CHAT2); if (calm) { p.view = 'v'; mobDraw(); } }
/** De klant voor de toonbank komt binnen; geeft terug hoeveel milliseconden dat duurt. */
function mobArrive(p) {
  const F = who(p), zf = depthOf(), first = guests(mobLook) === 0;
  for (const k in mobs) mobs[k] = mobs[k].filter(q => { if (q.F === F && q.el) q.el.remove(); return q.F !== F; });
  if (mobLook === 'zaal') { const time = Math.min(2.9, (zf + .3 - 1.8) / .5); enterHall(F, { x: 6, z: zf + .3, sp: (zf + .3 - 1.8) / .5 / time, main: 1, plan: [{ x: 3, z: 1.8 }] }); if (first) mobNext = 1.1; return time * 1000 + 350; }
  enterStreet(F, { x: 190, y: 298, a: 1, sp: 1.7, main: 1, plan: [{ x: 312, y: 293 }, { x: 312, y: 289, back: 1, wait: .3 }, { x: 312, y: 286.500, fade: 1, end: 1 }] }); return 3100;
}
/** Wie klaar is aan de toonbank loopt door de zaal weer naar buiten. */
function mobLeave(p) { const F = who(p); if (isOpen() && !mobs.zaal.some(q => q.F === F)) mobs.zaal.push({ F, x: 4, z: 1.85, ph: 0, amp: 0, sp: 1.1, plan: wayOut() }); }
