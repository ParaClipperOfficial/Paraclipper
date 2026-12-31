/* ---------- de 3D-proef: door de zaal van Caïro lopen ----------
   De ruimte komt uit render/drie.py (het licht zit al in het beeld), de spullen uit render/drievorm.py. Alles wordt pas geladen als je de proef opent.
   Maten: x naar rechts, y omhoog, z naar je toe; een eenheid is dertig-tweehonderdste van een tekeneenheid (D3U), dezelfde maat als in render/rooms.py. */
const D3U = .03, D3K_ = 2.25, D3CM = .008, D3F = { zf: 5.8, W: 74, FL: 52, KT: -27, KB: 6, C: 42, B: 64, TOP: 10, DECK: 36, PLANK: 22.8 };
let d3 = null; const D3V = {}, d3wacht = {}; let d3kamer = null;
/** Deze twee worden aangeroepen door de losse bestanden in drie/. */
function D3I(id, v) { D3V[id] = v; }
function D3K(v) { d3kamer = v; }
const d3laad = src => d3wacht[src] = d3wacht[src] || new Promise((goed, fout) => { const s = document.createElement('script'); s.src = src; s.onload = goed; s.onerror = () => { delete d3wacht[src]; s.remove(); fout(new Error(src)); }; document.head.append(s); });
const d3beeld = async (b64, soort = 'webp') => { const i = new Image(); i.src = `data:image/${soort};base64,${b64}`; await i.decode(); return i; };
const d3bytes = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };

async function d3open() {
  if (d3) return; const el = document.createElement('div'); el.id = 'drie'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', tl('3D-winkel'));
  el.innerHTML = `<canvas></canvas><div class="d3laad"><b>${tl('De 3D-winkel wordt klaargezet')}</b><i><u></u></i></div><button class="d3uit" data-d3="uit">${tl('Terug')}</button><div class="d3stok" aria-hidden="true"><i></i></div><p class="d3tip">${tl('Sleep links om te lopen en rechts om rond te kijken. Tik op een stuk om het te bekijken.')}</p><div class="d3kaart" hidden></div>`;
  document.body.append(el); d3 = { el, uit: 0 }; const mijn = d3, balk = el.querySelector('.d3laad u'), stap = p => balk.style.width = p + '%';
  el.addEventListener('click', e => { if (e.target.closest('[data-d3=uit]')) d3dicht(); if (e.target.closest('[data-d3=weg]')) d3kies(null); });
  try {
    stap(8); await d3laad('drie/three.js'); stap(25); await d3laad('drie/kamer-cairo.js'); stap(50); if (mijn.uit) return;
    await d3bouw(mijn, p => stap(50 + p * 50)); if (mijn.uit) return; el.querySelector('.d3laad').remove(); setTimeout(() => el.querySelector('.d3tip')?.classList.add('weg'), 7000);
  } catch (e) { if (!mijn.uit) { el.querySelector('.d3laad').innerHTML = `<b>${tl('De 3D-winkel start niet op dit toestel.')}</b>`; console.warn(e); } }
}
function d3dicht() {
  if (!d3) return; const d = d3; d3 = null; d.uit = 1; cancelAnimationFrame(d.raf); d.af?.();
  if (d.gl) { d.scene.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { for (const k of ['map', 'roughnessMap', 'metalnessMap']) m[k]?.dispose(); m.dispose(); } }); d.gl.dispose(); d.gl.forceContextLoss(); } d.el.remove();
}

/** Maakt van omtrek, kleur en reliëf een dicht voorwerp: een bolle voorkant, dezelfde achterkant en een zijwand. */
async function d3vorm(id) {
  if (!D3V[id]) await d3laad(`drie/i/${id}.js`); const v = D3V[id]; if (v.geo) return v;
  const T = THREE, [kb, mb] = await Promise.all([d3beeld(v.k), d3beeld(v.m)]), n = mb.width, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(mb, 0, 0); const px = g.getImageData(0, 0, n, n).data;
  const G = v.d > .1 && v.b[2] > .3 ? 56 : 40, P = [], N = [], UV = [], I = [], mat = [], bol = v.d > .1 ? 1.35 : 1, h = (x, y) => { x = Math.max(0, Math.min(n - 1.001, x * n - .5)); y = Math.max(0, Math.min(n - 1.001, y * n - .5)); const a = x | 0, b = y | 0, u = x - a, w = y - b, q = (i, j) => px[(j * n + i) * 4]; return ((q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - w) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * w) / 255 * v.h * bol; };
  const [bx, by, bb, bh] = v.b, e = .012, x0 = bx - e, y0 = by - e, dx = (bb + 2 * e) / G, dy = (bh + 2 * e) / G;
  for (const kant of [1, -1]) {
    const o = P.length / 3; for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const x = x0 + i * dx, y = y0 + j * dy, hx = (h(x + dx, y) - h(x - dx, y)) / (2 * dx), hy = (h(x, y + dy) - h(x, y - dy)) / (2 * dy), l = Math.hypot(hx, hy, 1); P.push(x - .5, .5 - y, kant * (v.d / 2 + h(x, y))); N.push(-hx / l, hy / l, kant / l); UV.push(x, 1 - y); }
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = o + j * (G + 1) + i, b = a + 1, k = a + G + 1; kant > 0 ? I.push(a, k, b, b, k, k + 1) : I.push(a, b, k, b, k + 1, k); }
  }
  const naad = I.length;
  for (const r of v.r) {
    const m = r.length / 2, q = []; let opp = 0; for (let i = 0; i < m; i++) { q.push([r[i * 2] / 1000, r[i * 2 + 1] / 1000]); const j = (i + 1) % m; opp += r[i * 2] * r[j * 2 + 1] - r[j * 2] * r[i * 2 + 1]; }
    const nr = q.map((_, i) => { const a = q[(i + m - 1) % m], b = q[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), s = 1;
    // skimage loopt altijd met de volle kant aan dezelfde zijde; welke dat is, lees je af aan het beeld zelf (binnen is hoger)
    let in_ = 0; for (let i = 0; i < m; i += 3) in_ += h(q[i][0] - nr[i][0] * .015, q[i][1] - nr[i][1] * .015) - h(q[i][0] + nr[i][0] * .015, q[i][1] + nr[i][1] * .015); const f = in_ >= 0 ? s : -s;
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, o = P.length / 3, len = Math.hypot(q[j][0] - q[i][0], q[j][1] - q[i][1]) || 1, vl = [(q[j][1] - q[i][1]) / len, -(q[j][0] - q[i][0]) / len];
      for (const [k, z] of [[i, 1], [i, -1], [j, 1], [j, -1]]) { const w = nr[k][0] * vl[0] + nr[k][1] * vl[1] > .75 ? nr[k] : vl, t = f * .009; P.push(q[k][0] - .5 - w[0] * t * .5, .5 - q[k][1] + w[1] * t * .5, z * (v.d / 2 + .011)); N.push(w[0] * f, -w[1] * f, 0); UV.push(q[k][0] - w[0] * f * .022, 1 - q[k][1] + w[1] * f * .022); }
      f > 0 ? I.push(o, o + 2, o + 1, o + 2, o + 3, o + 1) : I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
  }
  const geo = v.geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setIndex(I); geo.addGroup(0, naad, 0); geo.addGroup(naad, I.length - naad, 1);
  const map = new T.Texture(kb); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; map.needsUpdate = true; const rm = new T.Texture(mb); rm.needsUpdate = true;
  const st = { map, roughnessMap: rm, metalnessMap: rm, roughness: 1, metalness: 1 }; v.mat = [new T.MeshStandardMaterial({ ...st, alphaTest: .5 }), new T.MeshStandardMaterial({ ...st, color: 0xf4efe9 })]; delete v.k; delete v.m; return v;
}

async function d3bouw(d, klaar) {
  const T = THREE, F = D3F, k = d3kamer, canvas = d.el.querySelector('canvas'), gl = d.gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), scene = d.scene = new T.Scene(), cam = d.cam = new T.PerspectiveCamera(68, 1, .05, 60);
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.toneMapping = T.NoToneMapping; scene.background = new T.Color(0x9fd0e0); const Y = y => -y * D3U, vloer = Y(F.FL), diep = z => -z * D3K_, eind = -k.zb;
  // de kamer
  const geo = new T.BufferGeometry(), p16 = new Uint16Array(d3bytes(k.p)), u16 = new Uint16Array(d3bytes(k.u)), pos = new Float32Array(p16.length); for (let i = 0; i < p16.length; i++) { const a = i % 3; pos[i] = k.lo[a] + p16[i] / 65535 * (k.hi[a] - k.lo[a]); }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(u16, 2, true)); geo.setIndex(new T.BufferAttribute(new (k.n > 65535 ? Uint32Array : Uint16Array)(d3bytes(k.i)), 1));
  const tk = new T.Texture(await d3beeld(k.beeld)); tk.colorSpace = T.SRGBColorSpace; tk.anisotropy = gl.capabilities.getMaxAnisotropy(); tk.needsUpdate = true; scene.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map: tk, side: T.DoubleSide })));
  const tb = new T.Texture(await d3beeld(k.buiten)); tb.colorSpace = T.SRGBColorSpace; tb.needsUpdate = true; const uit = new T.Mesh(new T.PlaneGeometry(7.4, 5.1), new T.MeshBasicMaterial({ map: tb })); uit.position.set(0, .15, eind - 2.6); scene.add(uit);
  // licht voor de spullen; de kamer zelf heeft het al in zijn beeld
  const pm = new T.PMREMGenerator(gl), ks = new T.Scene(); ks.add(new T.Mesh(new T.BoxGeometry(10, 6, 10), new T.MeshBasicMaterial({ color: 0x6b5138, side: T.BackSide }))); for (const [x, y, z, b, h, c, s] of [[0, 2.9, 0, 5, 5, 0xfff2dc, 7], [-4.9, .6, 0, 3, 1.6, 0xffe2b8, 5], [4.9, .6, 0, 3, 1.6, 0xffe2b8, 5], [0, .8, 4.9, 4, 2, 0xffffff, 3.5]]) { const m = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(s), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); ks.add(m); }
  scene.environment = pm.fromScene(ks, .03).texture; scene.environmentIntensity = .62; pm.dispose(); const zon = new T.DirectionalLight(0xfff0d8, 1.5); zon.position.set(-2, 4, 3); scene.add(zon);
  const hout = new T.MeshStandardMaterial({ color: 0xc06a2c, roughness: .6 }), glas = new T.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: .13, roughness: .05, metalness: 0, depthWrite: false }), rand = new T.MeshStandardMaterial({ color: 0xc8ced6, roughness: .3, metalness: 1 }), goud = new T.MeshBasicMaterial({ color: 0xd9a94a });
  const doos = (x0, x1, y0, y1, z0, z1, m) => { const o = new T.Mesh(new T.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), m); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); scene.add(o); return o; };
  const sc = document.createElement('canvas'); sc.width = sc.height = 64; { const g = sc.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, '#000000b8'); r.addColorStop(.5, '#00000062'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } const st = new T.CanvasTexture(sc), smat = new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }), splat = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const taps = d.taps = [];
  /** Zet een stuk neer: (x, y, z) is het midden van de onderkant, maat = hoe groot het grootste stuk ervan is, draai = waar de voorkant heen kijkt. */
  const zet = async (it, x, y, z, maat, draai, hangt) => {
    const v = await d3vorm(it.id); if (d.uit) return; const s = maat / Math.max(v.b[2], v.b[3]), o = new T.Mesh(v.geo, v.mat), as = new T.Group(); o.scale.setScalar(s); o.position.set(-(v.b[0] + v.b[2] / 2 - .5) * s, hangt ? (v.b[1] + v.b[3] / 2 - .5) * s : (v.b[1] + v.b[3] - .5) * s, hangt ? (v.d / 2) * s : 0); as.add(o); as.position.set(x, y, z); as.rotation.y = draai; as.userData = { it, s, v }; scene.add(as); o.userData.as = as; taps.push(o);
    if (!hangt) { const q = new T.Mesh(splat, smat); q.position.y = .006; q.scale.set(v.b[2] * s * 1.25, 1, Math.max(v.d * s * 2.2, v.b[2] * s * .42)); q.renderOrder = 1; as.add(q); } return as;
  };
  const werk = [], cells = (a, b, n) => Array.from({ length: n }, (_, i) => { const r = (b / a) ** (1 / n); return { a: a * r ** i, b: a * r ** (i + 1) }; }), dz = c => diep(F.W * 4 / c);
  { // de vitrines in de zijmuren, met dezelfde vakken als in het gewone spel
    const { alle, cols, rows } = vitrineVorm(), half = cols / 2, n = Math.ceil(alle / VEL.vitrine), vak = cells(190, F.W * 4 / (F.zf - .08), n * half), y0 = F.KT + 2, h = (F.KB - y0) / rows, its = []; for (const it of opPlek('vitrine')) its[it.plek] = it;
    for (const s of [-1, 1]) { const x = [s * (F.W + .4) * D3U, s * (F.W + 12) * D3U]; for (let r = 1; r < rows; r++) doos(...x, Y(y0 + r * h) - .012, Y(y0 + r * h) + .012, dz(190), dz(F.W * 4 / (F.zf - .08)), hout); for (const c of vak.slice(1)) doos(...x, Y(y0), Y(F.KB), dz(c.a) - .012, dz(c.a) + .012, hout); }
    for (let i = 0; i < alle; i++) { const it = its[i]; if (!it) continue; const p = i % VEL.vitrine, r = Math.floor(p / cols), c = vitrineKol(p, cols), s = c < half ? -1 : 1, o = vak[Math.floor(i / VEL.vitrine) * half + (s < 0 ? c : cols - 1 - c)], za = dz(o.a), zb = dz(o.b); werk.push(() => zet(it, s * (F.W + 5.5) * D3U, Y(y0 + (r + 1) * h) + .013, (za + zb) / 2, Math.min(h * D3U * .9, (za - zb) * .9) * relOf(it, PLANKMAX, .7, .5), -s * 1.3)); }
  }
  { // de glazen toonbank links: twee lagen
    const its = opPlek('balie'), z0 = -1.25, z1 = diep(F.zf - .45) + .15, n = Math.max(8, Math.ceil(its.length / 2)), st_ = Math.min(.62, (z0 - z1) / n), x0 = -F.C * D3U, x1 = -F.B * D3U; doos(x0, x1, Y(F.PLANK) - .006, Y(F.PLANK), z0 + .15, z1 - .1, glas).renderOrder = 2; for (const x of [x0 - .01, x1 + .01]) doos(x - .004, x + .004, Y(F.PLANK) - .01, Y(F.PLANK) + .004, z0 + .15, z1 - .1, rand);
    its.forEach((it, i) => { const l = i % 2, m = Math.max(.13, Math.min(.3, cmOf(it) * D3CM * 1.5)); werk.push(() => zet(it, (x0 + x1) / 2 + (l ? .02 : -.02), Y(l ? F.DECK - .5 : F.PLANK) + .004, z0 - .1 - (Math.floor(i / 2) + .5) * Math.min(st_, .5), m, 1.25)); });
    for (const [a, b, c, e] of [[x0 - .004, x0 + .004, Y(F.DECK), Y(F.TOP)], [x1, x0, Y(F.TOP) - .004, Y(F.TOP) + .004]]) doos(a, b, c, e, -1.06, z1 - .15, glas).renderOrder = 3; doos(x0 - .012, x0 + .012, Y(F.TOP) - .012, Y(F.TOP) + .012, -1.06, z1 - .15, rand);
  }
  { // de muur
    const its = opPlek('muur'), per = perVel('muur'), rows = per / 3, n = Math.ceil(vellen('muur') / 2), vak = cells(174, F.W * 4 / F.zf + 2, n * 3), h = 22.5 / rows;
    for (const it of its) { const v = Math.floor(it.plek / per), p = it.plek % per, s = v % 2 ? 1 : -1, c = p % 3, o = vak[(v >> 1) * 3 + (s < 0 ? c : 2 - c)]; if (!o) continue; const za = dz(o.a), zb = dz(o.b); werk.push(async () => { const w = await d3vorm(it.id), b = w.b, top = Math.max(b[2], b[3]); return zet(it, s * (F.W - .4) * D3U, Y(-57.5 + (Math.floor(p / 3) + .5) * h), (za + zb) / 2, Math.min(h * D3U * .86 / b[3], (za - zb) * .86 / b[2]) * top, -s * Math.PI / 2, 1); }); }
  }
  { // groot spul op de vloer, elk in zijn vak
    const nV = zetels('vloer'), z = i => diep(1.28 + (F.zf - .3 - 1.28) * i / nV), its = []; for (const it of opPlek('vloer')) its[it.plek] = it;
    for (let i = 0; i < nV; i++) { const a = z(i) - .04, b = z(i + 1) + .04, y = vloer + .004, x0 = 41 * D3U, x1 = 71 * D3U; doos(x0, x1, y, y + .002, a, a - .014, goud); doos(x0, x1, y, y + .002, b, b + .014, goud); doos(x0, x0 + .014, y, y + .002, a, b, goud); doos(x1 - .014, x1, y, y + .002, a, b, goud);
      const it = its[i]; if (it) werk.push(() => zet(it, 56 * D3U, vloer, (a + b) / 2, Math.min(cmOf(it) * D3CM, 1.7), -.95)); }
  }
  // klanten: platte figuren die altijd naar je toe draaien, met echte loophoudingen
  const volk = d.volk = []; for (const [i, q] of k.volk.entries()) { const m = new T.Texture(await d3beeld(q.b)); m.colorSpace = T.SRGBColorSpace; m.repeat.set(1 / 9, .25); m.needsUpdate = true; const hh = q.cm * D3CM * 118 / 104, g = new T.PlaneGeometry(hh * 64 / 118, hh).translate(0, hh / 2 - hh * 7 / 118, 0), o = new T.Mesh(g, new T.MeshBasicMaterial({ map: m, alphaTest: .4, side: T.DoubleSide })), sh = new T.Mesh(splat, smat); sh.scale.set(.5, 1, .36); o.position.set(i % 2 ? .5 : -.5, vloer, -4 - i * 1.9); sh.position.y = vloer + .005; scene.add(o, sh); volk.push({ o, m, sh, ph: i, wacht: 1 + i, doel: null, kant: 1 }); }
  let n = 0; for (const w of werk) { await w(); if (d.uit) return; klaar(++n / werk.length); if (n % 6 === 0) await new Promise(r => setTimeout(r)); }

  // lopen en kijken
  const ik = d.ik = { x: 0, z: -1.6, gier: 0, val: -.09, vx: 0, vz: 0 }, stok = d.el.querySelector('.d3stok'), knop = stok.firstChild, vinger = {}; let sx = 0, sy = 0; const toets = {};
  const maat = () => { const w = innerWidth, h = innerHeight; gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 58; cam.updateProjectionMatrix(); }; maat(); addEventListener('resize', maat);
  const zoek = new T.Raycaster(), tik = (x, y) => { zoek.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const r = zoek.intersectObjects(taps, false).find(a => a.distance < 7); d3kies(r ? r.object.userData.as : null); };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); const l = e.clientX < innerWidth * .45 && e.clientY > innerHeight * .45 && !Object.values(vinger).some(f => f.l); vinger[e.pointerId] = { l, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; if (l) { stok.style.left = e.clientX + 'px'; stok.style.top = e.clientY + 'px'; } });
  canvas.addEventListener('pointermove', e => { const f = vinger[e.pointerId]; if (!f) return; if (f.l) { let a = (e.clientX - f.x0) / 52, b = (e.clientY - f.y0) / 52; const l = Math.max(1, Math.hypot(a, b)); sx = a / l; sy = b / l; knop.style.transform = `translate(${sx * 34}px,${sy * 34}px)`; stok.classList.add('aan'); } else { ik.gier -= (e.clientX - f.x) * .0052; ik.val = Math.max(-1.1, Math.min(.8, ik.val - (e.clientY - f.y) * .0042)); } f.x = e.clientX; f.y = e.clientY; });
  const los = e => { const f = vinger[e.pointerId]; if (!f) return; delete vinger[e.pointerId]; if (f.l) { sx = sy = 0; knop.style.transform = ''; stok.classList.remove('aan'); stok.style.left = stok.style.top = ''; } if (e.type === 'pointerup' && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 9 && performance.now() - f.t < 400) tik(e.clientX, e.clientY); };
  canvas.addEventListener('pointerup', los); canvas.addEventListener('pointercancel', los); const druk = e => { if (e.key === 'Escape') return d3dicht(); toets[e.key] = e.type === 'keydown'; }; addEventListener('keydown', druk); addEventListener('keyup', druk); d.af = () => { removeEventListener('resize', maat); removeEventListener('keydown', druk); removeEventListener('keyup', druk); };
  let oud = 0; const beeld = t => {
    if (d.uit) return; d.raf = requestAnimationFrame(beeld); if (document.hidden) return; const dt = Math.min(.05, (t - oud) / 1000 || .016); oud = t; d.tel = (d.tel || 0) + 1;
    const a = sx + (toets.d ? 1 : 0) - (toets.a ? 1 : 0), b = sy + (toets.s || toets.ArrowDown ? 1 : 0) - (toets.w || toets.ArrowUp ? 1 : 0); if (toets.ArrowLeft) ik.gier += dt * 1.6; if (toets.ArrowRight) ik.gier -= dt * 1.6;
    const c = Math.cos(ik.gier), s = Math.sin(ik.gier), v = 1.75, f = Math.min(1, dt * 9); ik.vx += ((a * c + b * s) * v - ik.vx) * f; ik.vz += ((b * c - a * s) * v - ik.vz) * f;
    ik.x = Math.max(-.98, Math.min(.98, ik.x + ik.vx * dt)); ik.z = Math.max(eind + .45, Math.min(-.45, ik.z + ik.vz * dt)); const gang = Math.hypot(ik.vx, ik.vz); ik.ph = (ik.ph || 0) + gang * dt * 5.2;
    cam.position.set(ik.x, vloer + 1.33 + (calm ? 0 : Math.sin(ik.ph) * .012 * Math.min(1, gang)), ik.z); cam.rotation.set(ik.val, ik.gier, 0, 'YXZ');
    for (const p of volk) { const o = p.o; let fr;
      if (p.wacht > 0) { p.wacht -= dt; if (p.wacht <= 0) p.doel = [(Math.random() < .5 ? -1 : 1) * (.35 + Math.random() * .5), -2.4 - Math.random() * (-eind - 3.4)]; }
      const kx = ik.x - o.position.x, kz = ik.z - o.position.z, ver = Math.hypot(kx, kz); o.rotation.y = Math.atan2(kx, kz);
      if (p.doel) { const gx = p.doel[0] - o.position.x, gz = p.doel[1] - o.position.z, l = Math.hypot(gx, gz); if (l < .06 || ver < .75 && (gx * kx + gz * kz) > 0) { p.doel = null; p.wacht = 2 + Math.random() * 5; } else { const st = Math.min(l, dt * .62); o.position.x += gx / l * st; o.position.z += gz / l * st; p.ph += dt * .95; const dwars = (gx * kz - gz * kx) / l / ver, recht = (gx * kx + gz * kz) / l / ver, q = ((p.ph % 1) + 1) % 1; p.kant = Math.abs(dwars) > .72 ? Math.sign(dwars) : 1; fr = Math.abs(dwars) > .72 ? Math.floor(q * 12) : (recht > 0 ? 12 : 20) + Math.floor(q * 8); } }
      if (fr == null) { p.kant = o.position.x > 0 ? 1 : -1; fr = ver < 1.7 ? POSE.v : POSE.kijk; if (fr === POSE.v) p.kant = 1; }
      p.m.offset.set(fr % 9 / 9, .75 - Math.floor(fr / 9) * .25); o.scale.x = p.kant; p.sh.position.x = o.position.x; p.sh.position.z = o.position.z; o.visible = p.sh.visible = ver > .6; }

    gl.render(scene, cam);
  }; d.raf = requestAnimationFrame(beeld);
}
/** Een kaartje met naam, uitleg en prijs van het stuk waar je op tikt. */
function d3kies(as) {
  const k = d3.el.querySelector('.d3kaart'); k.hidden = !as; if (!as) return; const it = as.userData.it;
  k.innerHTML = `<b>${D(it).n}</b><span>${INFO[it.id] || ''}</span><strong>${eur(tagPrice(it))}</strong><button data-d3="weg">${tl('Sluiten')}</button>`;
}
