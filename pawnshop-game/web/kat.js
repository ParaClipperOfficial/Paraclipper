'use strict';
// Je huisdier (kat, hond, papegaai...) loopt of vliegt rond: in de winkel, op de stoep bij de parkeerplaats of in de opslag, maar altijd op één plek (catAt in views.js). Tik hem aan en je hoort hem.
let kater = null, katWeg = 0;
/** Waar hij op elke plek mag lopen en hoe snel. In de zaal is z de afstand tot de kassa. */
const KATVELD = {
  zaal: () => ({ x: between(-29, 29), z: between(1.55, depthOf() - .6) }),
  parkeer: () => ({ x: between(10, 390), y: between(297, 308) }),
  magazijn: () => ({ x: between(34, 270), y: between(308, 319) })
};
/** Wat elk dier zegt: [tekst, geluiden, toonhoogte]. Een papegaai praat ook na wat hij in de winkel hoort. */
const ROEP = {
  kat: [[tl('Miauw!')], ['miauw', 'poes'], 1], robot: [[tl('Bliep. Miauw.')], ['miauw'], .72], hond: [[tl('Woef woef!'), tl('Woef!')], ['hond1', 'hond2'], 1], papegaai: [[tl('Krrra! Lorre!'), tl('Koopje! Koopje!'), tl('Krrra! Te duur!')], ['papegaai1', 'papegaai2'], 1],
  hamster: [[tl('Piep piep!'), tl('Piep!')], ['hamster'], 1], koala: [[tl('Grrrom...'), tl('Grrrom... slaapje?')], ['koala'], 1], chinchilla: [[tl('Tsjirp!'), tl('Tsjirp tsjirp!')], ['chinchilla'], 1], schildpad: [[tl('Knabbel, knabbel...'), tl('Rustig aan...')], ['schildpad'], 1]
};
const roepVan = k => ROEP[k] || ROEP.kat;
/** Laat een dier horen en geeft de tekst voor het wolkje. */
function dierRoept(k, v) { const [w, g, toon] = roepVan(k); speel(oneOf(g), { v, toon: toon * between(.95, 1.06) }); return oneOf(w); }
function katStap(dt) {
  const w = mobLook; if (w !== catAt()) { kater = null; return; } const sleutel = [w, S.at, S.pand].join(); if (!kater || kater.sleutel !== sleutel) kater = { ...KATVELD[w](), sleutel, zit: between(1, 3), ph: 0, dir: 1, say: 0, roep: between(15, 35) };
  const n = using('cat'), snel = CATSKINS[n].v || 1, vliegt = n === 'papegaai' && kater.zit <= 0 && kater.doel;
  if (isOpen() && !calm && (kater.roep -= dt) <= 0) { kater.roep = between(25, 55); if (kater.el && kater.el.isConnected && !document.querySelector('#modal:not([hidden])')) { kater.line = dierRoept(n, .35); kater.say = 1.900; if (!vliegt) kater.zit = Math.max(kater.zit, 1.500); } }
  if (kater.say > 0) { kater.say -= dt; if (!vliegt) return; } if (kater.zit > 0) { kater.zit -= dt; if (kater.zit <= 0) kater.doel = KATVELD[w](); return; } if (calm) return;
  const d = kater.doel, hall = w === 'zaal', dx = d.x - kater.x, dy = hall ? d.z - kater.z : d.y - kater.y, ver = hall ? Math.hypot(dx / 15, dy / .42) / snel : Math.hypot(dx / (w === 'parkeer' ? 26 : 38), dy / 9) / snel;
  if (ver <= dt) { kater.zit = between(2.500, 8); return; } kater.x += dx * dt / ver; if (hall) kater.z += dy * dt / ver; else kater.y += dy * dt / ver;
  const zij = hall ? dx * 4 / kater.z - kater.x * 4 / kater.z ** 2 * dy * .5 : dx; if (Math.abs(zij) > 1.500) kater.dir = Math.sign(zij); kater.ph += dt * (vliegt ? 13 : 9 * Math.max(.6, Math.min(snel, 1.300)));
}
/** Tekent hem in de laag met mensen, zodat hij netjes voor of achter hen langs loopt. */
function katTeken(laag) {
  if (!kater || !laag) return; const n = using('cat');
  if (!kater.el || !kater.el.isConnected || kater.skin !== n) {
    if (kater.el) kater.el.remove(); kater.skin = n; const e = kater.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.setAttribute('class', 'poes'); e.dataset.a = 'kat';
    // maten in de eenheden van de 3D-kat: de zittende is 9 x 10,8 en de lopende 9,8 x 7,42; de vloer ligt op 0
    e.innerHTML = `<ellipse rx="3.400" ry=".6" fill="url(#schaduw)"/><rect x="-4.500" y="-7" width="9" height="7.500" fill="transparent"/><g class="zit"><g transform="translate(-3.600 -10.200) scale(.1)"><g transform="translate(16 34)">${cat()}</g></g></g><svg class="stap" x="-4.900" y="-7.070" width="9.800" height="7.420" viewBox="0 0 330 250" preserveAspectRatio="none"><image href="img/katloop-${n}.webp" width="2640" height="250" preserveAspectRatio="none"/></svg>`; laag.append(e); kater.fr = null;
  }
  const hall = mobLook === 'zaal', k = 2.965, sc = hall ? k * 4 / kater.z : mobLook === 'parkeer' ? k * 1.300 * (kater.y - 60) / 230 : k * 3, X = hall ? 200 + kater.x * 4 / kater.z : kater.x, Y = hall ? 138 + FL * 4 / kater.z : kater.y, stil = kater.zit > 0 || kater.say > 0 && n !== 'papegaai' || !kater.doel, fr = stil ? 'zit' : Math.floor(kater.ph) % 8;
  kater.el.setAttribute('transform', `translate(${r1(X)} ${r1(Y)}) scale(${r1(sc * (stil ? 1 : kater.dir))} ${r1(sc)})`);
  if (fr !== kater.fr) { kater.fr = fr; kater.el.querySelector('.zit').style.display = stil ? '' : 'none'; const s = kater.el.querySelector('.stap'); s.style.display = stil ? 'none' : ''; if (!stil) s.setAttribute('viewBox', `${fr * 330} 0 330 250`); }
}
/** Aangetikt: in de zaal en buiten blijft hij even zitten; aan de toonbank verschijnt alleen het wolkje. */
function katMiauw() {
  const n = using('cat'), zin = dierRoept(n, .9); if (kater && kater.el && kater.el.isConnected) { kater.say = 1.900; if (n !== 'papegaai' || kater.zit > 0) kater.zit = Math.max(kater.zit, 1.500); kater.line = zin; if (calm) mobDraw(); return; }
  const e = document.querySelector('#stage .poes'), b = $('praat'); if (!e || !b) return; const r = e.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); b.textContent = zin; b.style.left = Math.max(84, Math.min(s.width - 84, r.x - s.x + r.width / 2)) + 'px'; b.style.top = Math.max(38, r.y - s.y + r.height * .35) + 'px'; b.hidden = false; clearTimeout(katWeg); katWeg = setTimeout(() => { b.hidden = true; }, 1900);
}
