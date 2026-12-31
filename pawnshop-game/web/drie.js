/* ---------- de 3D-winkel: door je eigen zaal lopen ----------
   Elke winkelstijl heeft een eigen bestand drie/kamer-<stijl>.js. De ruimte komt uit render/drie.py (het licht zit al in het beeld), de spullen uit render/drievorm.py. Alles wordt pas geladen als je de 3D-winkel opent.
   Maten: x naar rechts, y omhoog, z naar je toe; een eenheid is dertig-tweehonderdste van een tekeneenheid (D3U), dezelfde maat als in render/rooms.py. */
const D3U = .03, D3K_ = 2.25, D3CM = .008, D3F = { zf: 5.8, W: 74, FL: 52, KT: -27, KB: 6, C: 42, B: 64, TOP: 10, DECK: 36, PLANK: 22.8 };
let d3 = null; const D3V = {}, d3wacht = {}; let d3kamer = null, d3volk = null;
/** Deze twee worden aangeroepen door de losse bestanden in drie/. */
function D3I(id, v) { D3V[id] = v; }
function D3K(v) { d3kamer = v; }
function D3M(v) { d3volk = v; }
/** Een beeld uit img/ voor in 3D. De telefoon geeft het zelf door via een eigen adres (MainActivity.java), want 3D mag losse bestanden niet rechtstreeks gebruiken. */
const D3ADRES = 'https://appassets.androidplatform.net/img/', d3img = async n => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = D3ADRES + n + '.webp'; await i.decode(); return i; };
const d3laad = src => d3wacht[src] = d3wacht[src] || new Promise((goed, fout) => { const s = document.createElement('script'); s.src = src; s.onload = goed; s.onerror = () => { delete d3wacht[src]; s.remove(); fout(new Error(src)); }; document.head.append(s); });
const d3beeld = async (b64, soort = 'webp') => { const i = new Image(); i.src = `data:image/${soort};base64,${b64}`; await i.decode(); return i; };
const d3bytes = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };

async function d3open() {
  if (d3) return; const el = document.createElement('div'); el.id = 'drie'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', tl('3D-winkel'));
  el.innerHTML = `<canvas></canvas><div class="d3laad"><b>${tl('De 3D-winkel wordt klaargezet')}</b><i><u></u></i></div><button class="d3uit" data-d3="uit">${tl('Terug')}</button><div class="d3stok" aria-hidden="true"><i></i></div><p class="d3tip">${tl('Sleep links om te lopen en rechts om rond te kijken. Tik op een stuk om het te bekijken.')}</p>${!S.c && S.left && S.phase === 'open' && !home ? `<button class="d3klant" data-d3="klant">${isOpen() ? tl('Laat klant binnen') : tl('Open de winkel')}</button>` : ''}<div class="d3kaart" hidden></div>`;
  document.body.append(el); d3 = { el, uit: 0 }; const mijn = d3, balk = el.querySelector('.d3laad u'), stap = p => balk.style.width = p + '%';
  el.addEventListener('click', e => { if (e.target.closest('[data-d3=uit]')) d3dicht(); if (e.target.closest('[data-d3=weg]')) d3kies(null); const q = e.target.closest('[data-d3=min],[data-d3=plus]'); if (q) { d3.kies.userData.it.tag += q.dataset.d3 === 'plus' ? .1 : -.1; sound('tap'); save(); d3kies(d3.kies); } if (e.target.closest('[data-d3=klant]')) { d3dicht(); tab = 'shop'; look = 'zaal'; vel = 0; render(true); $('b-next')?.click(); } });
  try {
    stap(8); await d3laad('drie/three.js'); stap(25); const src = `drie/kamer-${skinOf()}.js`; if (d3kamer?.src !== src) { if (d3kamer) delete d3wacht[d3kamer.src]; d3kamer = null; await d3laad(src); d3kamer.src = src; } stap(50); if (mijn.uit) return;
    await d3bouw(mijn, p => stap(50 + p * 50)); if (mijn.uit) return; el.querySelector('.d3laad').remove(); setTimeout(() => el.querySelector('.d3tip')?.classList.add('weg'), 7000);
  } catch (e) { if (!mijn.uit) { el.querySelector('.d3laad').innerHTML = `<b>${tl('De 3D-winkel start niet op dit toestel.')}</b>`; console.warn(e); } }
}
function d3dicht() {
  if (!d3) return; const d = d3; d3 = null; d.uit = 1; cancelAnimationFrame(d.raf); d.af?.();
  if (d.gl) { for (const p of d.volk || []) for (const m of [p.ver, p.dicht]) { m?.map.dispose(); m?.dispose(); } d.scene.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { for (const k of ['map', 'roughnessMap', 'metalnessMap']) m[k]?.dispose(); m.dispose(); } }); d.gl.dispose(); d.gl.forceContextLoss(); } d.el.remove(); render(true);
}

/** Elk stuk wordt opgebouwd uit dichte delen, elk op zijn eigen diepte (zie drie/diepte.js). */
let d3plan = null;
function D3D(p) { d3plan = { ...p.los }; for (const m of ['r', 'o']) for (const id of p[m].trim().split(/\s+/)) d3plan[id] = d3plan[id] || m; for (const h in p.b) for (const id of p.b[h].split(' ')) d3plan[id] = d3plan[id] || `b-${h} ${h}`; }
/** Leest een bouwtekening: een lijst van { m: soort, r: [x0, y0, x1, y1], a: achter, v: voor, dubbel, kruis }. */
function d3delen(t, dik) {
  if (!t) return [{ m: dik < .05 ? 'p' : 'b', r: [0, 0, 1, 1], a: -dik / 2, v: dik / 2 }]; const uit = [];
  for (const q of t.split(';')) {
    const m = q[0], vlag = '=+'.includes(q[1]) ? q[1] : '', n = (q.slice(vlag ? 2 : 1).match(/-?\d+/g) || []).map(v => v / 100);
    if (m === 'T') { const [x0, x1, z, p, arm] = n; for (const [a, b, c, d, e, f] of [[x0, 0, x1, z + .005, -.23, -.13], [x0 - .08, z, x1 + .08, p, -.23, .19], [0, arm, x0 + .004, p, -.19, .2], [x1 - .004, arm, 1, p, -.19, .2], [0, p - .005, 1, 1, .11, .18], [0, p - .005, 1, 1, -.22, -.15]]) uit.push({ m: 'b', r: [a, b, c, d], a: e, v: f }); continue; }
    const r = n.length > 2 ? n.slice(0, 4) : [0, 0, 1, 1], [a, v] = n.length === 2 ? n : n.length === 6 ? n.slice(4) : [-.5, .5]; uit.push({ m, r, a, v, kruis: vlag === '+' }); if (vlag === '=') uit.push({ m, r, a: -v, v: -a });
  }
  return uit;
}
async function d3vorm(id) {
  if (!D3V[id]) await d3laad(`drie/i/${id}.js`); const v = D3V[id]; if (v.geo) return v; if (!d3plan) await d3laad('drie/diepte.js');
  const T = THREE, [kb, mb] = await Promise.all([d3beeld(v.k), d3beeld(v.m)]), Q = 128, delen = d3delen(D({ id }).card ? '' : d3plan[id] || (D({ id }).cat === 'munt' ? 'b-2 2' : ''), v.d), groot = v.b[2] > .3 && groepVan({ id }) === 'vloer';
  const lees = (px, n, st, of, buiten) => (x, y) => { x = x * n - .5; y = y * n - .5; const a = Math.floor(x), b = Math.floor(y), u = x - a, w = y - b, q = (i, j) => buiten && (i < 0 || j < 0 || i >= n || j >= n) ? 0 : px[(Math.max(0, Math.min(n - 1, j)) * n + Math.max(0, Math.min(n - 1, i))) * st + of]; return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - w) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * w; };
  const punten = (b, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, n, n); return g.getImageData(0, 0, n, n).data; };
  const hpx = punten(mb, mb.width), hl = lees(hpx, mb.width, 4, 0), hoog = (x, y) => hl(x, y) / 255 * v.h, apx = punten(kb, Q), al = lees(apx, Q, 4, 3, 1), vol = (x, y) => al(x, y) / 255, wl = lees(punten(kb, 26), 26, 4, 3, 1), DR = .42, bij = (a, x, y) => a[y * Q + x];
  // afstand tot de rand, en hoe breed het stuk daar is
  const af = new Float32Array(Q * Q); for (let i = 0; i < Q * Q; i++) af[i] = apx[i * 4 + 3] / 255 >= DR ? 1e3 : 0;
  for (const om of [0, 1]) for (let k = 0; k < Q * Q; k++) { const i = om ? Q * Q - 1 - k : k, x = i % Q, y = i / Q | 0, s = om ? 1 : -1; if (!af[i]) continue; const n = (dx, dy, d) => { const X = x + dx, Y = y + dy; af[i] = Math.min(af[i], (X < 0 || Y < 0 || X >= Q || Y >= Q ? 0 : bij(af, X, Y)) + d); }; n(s, 0, 1); n(0, s, 1); n(s, s, 1.414); n(-s, s, 1.414); }
  const breed = () => { const R = new Float32Array(Q * Q); for (let y = 1; y < Q - 1; y++) for (let x = 1; x < Q - 1; x++) { const r = bij(af, x, y); if (r < 1 || r < Math.max(bij(af, x + 1, y), bij(af, x - 1, y), bij(af, x, y + 1), bij(af, x, y - 1)) - .3) continue; const k = Math.ceil(r); for (let j = Math.max(0, y - k); j <= Math.min(Q - 1, y + k); j++) for (let i = Math.max(0, x - k); i <= Math.min(Q - 1, x + k); i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r + 1 && R[j * Q + i] < r) R[j * Q + i] = r; } return R; };
  const vaag = (a, n) => { for (let k = 0; k < n; k++) { const b = a.slice(); for (let y = 1; y < Q - 1; y++) for (let x = 1; x < Q - 1; x++) { if (!af[y * Q + x]) continue; let t = 0, m = 0; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (bij(af, x + i, y + j)) { t += bij(b, x + i, y + j); m++; } a[y * Q + x] = t / m; } } return a; }; let R = null;
  const P = [], N = [], UV = [], I1 = [], I2 = []; let zmin = 9, zmax = -9;
  for (const d of delen) {
    const half = (d.v - d.a) / 2, mid = (d.a + d.v) / 2, dikte = new Float32Array(Q * Q), [rx0, ry0, rx1, ry1] = d.r, X0 = Math.max(rx0, v.b[0] - .02), Y0 = Math.max(ry0, v.b[1] - .02), X1 = Math.min(rx1, v.b[0] + v.b[2] + .02), Y1 = Math.min(ry1, v.b[1] + v.b[3] + .02); if (X1 - X0 < .01 || Y1 - Y0 < .01) continue;
    if (d.m === 'o') { R = R || breed(); for (let i = 0; i < Q * Q; i++) { if (!af[i]) continue; const r = Math.max(R[i], af[i], 1), t = Math.min(1, af[i] / r); dikte[i] = r / Q * Math.sqrt(1 - (1 - t) ** 2); } vaag(dikte, 2); const m = Math.max(...dikte); if (half < m) for (let i = 0; i < Q * Q; i++) dikte[i] = half * (1 - Math.exp(-dikte[i] / half * 1.5)) / .9; }
    else if (d.m === 'r') { let m = 0; for (let y = 0; y < Q; y++) for (let x = Math.max(0, Math.floor(rx0 * Q)); x < Math.min(Q, rx1 * Q); x++) { if (!af[y * Q + x]) continue; let e = x; while (e + 1 < Math.min(Q, rx1 * Q) && af[y * Q + e + 1]) e++; const c = (x + e) / 2, r = (e - x + 1.4) / 2; for (let i = x; i <= e; i++) dikte[y * Q + i] = Math.sqrt(Math.max(0, r * r - (i - c) ** 2)) / Q; m = Math.max(m, r / Q); x = e; } if (half < m) for (let i = 0; i < Q * Q; i++) dikte[i] *= half / m; vaag(dikte, 2); }
    else for (let i = 0; i < Q * Q; i++) { const b = Math.min(half * .5, d.m === 'p' ? .002 : .022), t = Math.min(1, af[i] / Q / (b || 1)); dikte[i] = half - b + b * Math.sqrt(1 - (1 - t) ** 2); }
    const dk = lees(dikte, Q, 1, 0), rel = d.m === 'b' || d.m === 'p' ? Math.min(1, half * 14) : .4, Z = (x, y) => Math.max(.003, dk(x, y)) + Math.max(0, hoog(x, y)) * rel * Math.min(1, dk(x, y) * 30), stap = groot ? 1 / 68 : 1 / 46, nx = Math.max(3, Math.ceil((X1 - X0) / stap)), ny = Math.max(3, Math.ceil((Y1 - Y0) / stap));
    const xs = [X0 - .0008], ys = [Y0 - .0008]; for (let i = 0; i <= nx; i++) xs.push(X0 + (X1 - X0) * i / nx); for (let i = 0; i <= ny; i++) ys.push(Y0 + (Y1 - Y0) * i / ny); xs.push(X1 + .0008); ys.push(Y1 + .0008); const sx = xs.length, sy = ys.length, F = new Float32Array(sx * sy).fill(-.5); for (let j = 1; j < sy - 1; j++) for (let i = 1; i < sx - 1; i++) F[j * sx + i] = vol(xs[i], ys[j]) - DR;
    const p0 = P.length / 3, punt = new Map(), rand = new Map(), zij = [];
    const maak = (sl, x, y, o) => { if (punt.has(sl)) return punt.get(sl); const q = .008, z = Z(x, y), k = v => Math.max(-5, Math.min(5, v)), hx = k((Z(x + q, y) - Z(x - q, y)) / (2 * q)), hy = k((Z(x, y + q) - Z(x, y - q)) / (2 * q)), l = Math.hypot(hx, hy, 1), n = P.length / 3; let u = x, w = y; if (o) { const gx = wl(x + .02, y) - wl(x - .02, y), gy = wl(x, y + .02) - wl(x, y - .02), m = Math.hypot(gx, gy); if (m > 20) { u += gx / m * .014; w += gy / m * .014; } } P.push(x - .5, .5 - y, mid + z, x - .5, .5 - y, mid - z); N.push(-hx / l, hy / l, 1 / l, -hx / l, hy / l, -1 / l); UV.push(u, 1 - w, u, 1 - w); punt.set(sl, n); return n; };
    for (let j = 0; j < sy - 1; j++) for (let i = 0; i < sx - 1; i++) {
      const k = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], f = k.map(([a, b]) => F[b * sx + a]); if (f.every(q => q < 0)) continue; const po = [], uit = [];
      for (let q = 0; q < 4; q++) { const [a, b] = k[q], r = (q + 1) % 4, [c, e] = k[r]; if (f[q] >= 0) po.push(maak(b * sx + a, xs[a], ys[b])); if (f[q] >= 0 !== f[r] >= 0) { const t = f[q] / (f[q] - f[r]), n = maak((q % 2 ? 'v' : 'h') + Math.min(a, c) + ',' + Math.min(b, e), xs[a] + (xs[c] - xs[a]) * t, ys[b] + (ys[e] - ys[b]) * t, 1); po.push(n); uit.push([n, f[q] >= 0]); } }
      for (let q = 1; q < po.length - 1; q++) I1.push(po[0], po[q + 1], po[q], po[0] + 1, po[q] + 1, po[q + 1] + 1);
      for (let q = 0; q < uit.length; q++) if (uit[q][1]) zij.push([uit[q][0], uit[(q + 1) % uit.length][0]]);
    }
    const nz = zij.map(([a, b]) => { const x = P[b * 3] - P[a * 3], y = P[b * 3 + 1] - P[a * 3 + 1], l = Math.hypot(x, y), n = l < 1e-6 ? [0, 0] : [-y / l, x / l]; for (const q of [a, b]) { const r = rand.get(q) || [0, 0]; r[0] += n[0]; r[1] += n[1]; rand.set(q, r); } return n; });
    // de zijkant: licht gebogen, zodat hij zacht overloopt in voor- en achterkant
    zij.forEach(([a, b], i) => { const o = P.length / 3; for (const p of [a, b]) { const r = rand.get(p), l = Math.hypot(...r) || 1; let n = [r[0] / l, r[1] / l]; if (n[0] * nz[i][0] + n[1] * nz[i][1] < .6) n = nz[i]; const zv = P[p * 3 + 2], zm = (zv + P[p * 3 + 5]) / 2, zh = zv - zm, uw = Math.min(.008, zh * .3); for (const [zf, t, zn] of [[1, 0, .7], [.7, uw, .15], [-.7, uw, -.15], [-1, 0, -.7]]) { const c = Math.sqrt(1 - zn * zn); P.push(P[p * 3] + n[0] * t, P[p * 3 + 1] + n[1] * t, zm + zh * zf); N.push(n[0] * c, n[1] * c, zn); UV.push(UV[p * 2], UV[p * 2 + 1]); } } for (let q = 0; q < 3; q++) I2.push(o + q, o + 4 + q, o + 5 + q, o + q, o + 5 + q, o + 1 + q); });
    const p1 = P.length / 3;
    if (d.m === 'l') for (let i = p0; i < p1; i++) { const y = .5 - P[i * 3 + 1], z = P[i * 3 + 2] - mid, nn = N.slice(i * 3, i * 3 + 3), t = (y - ry0) / (ry1 - ry0); P[i * 3 + 1] = .5 - ry1 + .004 + Math.sign(z) * .006 + (z > 0 ? Math.min(.03, hoog(P[i * 3] + .5, y) * .4) : 0); P[i * 3 + 2] = d.a + t * (d.v - d.a); N[i * 3 + 1] = nn[2]; N[i * 3 + 2] = -nn[1]; }
    if (d.kruis) { const as = (rx0 + rx1) / 2 - .5, van1 = I1.length, van2 = I2.length, sch = p1 - p0; for (let i = p0; i < p1; i++) { P.push(as + P[i * 3 + 2], P[i * 3 + 1], -(P[i * 3] - as)); N.push(N[i * 3 + 2], N[i * 3 + 1], -N[i * 3]); UV.push(UV[i * 2], UV[i * 2 + 1]); } for (const [L, tot] of [[I1, van1], [I2, van2]]) for (let i = 0; i < tot; i++) if (L[i] >= p0 && L[i] < p1) L.push(L[i] + sch); }
  }
  for (let i = 2; i < P.length; i += 3) { zmin = Math.min(zmin, P[i]); zmax = Math.max(zmax, P[i]); } for (let i = 2; i < P.length; i += 3) P[i] -= (zmin + zmax) / 2; v.d = zmax - zmin;
  const geo = v.geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setIndex([...I1, ...I2]); geo.addGroup(0, I1.length, 0); geo.addGroup(I1.length, I2.length, 1);
  const map = new T.Texture(kb); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; map.needsUpdate = true; const rm = new T.Texture(mb); rm.needsUpdate = true;
  const ma = { map, roughnessMap: rm, metalnessMap: rm, roughness: 1, metalness: 1 }; v.mat = [new T.MeshStandardMaterial(ma), new T.MeshStandardMaterial({ ...ma, color: 0xf4efe9 })]; delete v.k; delete v.m; return v;
}

async function d3bouw(d, klaar) {
  const T = THREE, k = d3kamer, F = { ...D3F, zf: k.zf }, canvas = d.el.querySelector('canvas'), gl = d.gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), scene = d.scene = new T.Scene(), cam = d.cam = new T.PerspectiveCamera(68, 1, .05, 60);
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.toneMapping = T.NoToneMapping; scene.background = new T.Color(0x140e0a); const vloer = -F.FL * D3U, HK = 1.35, HM = 2 / 3, recht = y => vloer + (y - vloer < HK ? (y - vloer) * HM : y - vloer - HK * (1 - HM)), Y = y => recht(-y * D3U), diep = z => -z * D3K_, eind = -k.zb;
  // de kamer. De tekening heeft een toonbank van anderhalve meter; in 3D trekken we alles tot de onderkant van de kasten (HK) recht tot een echte hoogte van een meter, en zakt de rest mee.
  // Driehoeken die over die grens lopen worden daar eerst doorgesneden, dan blijft het beeld overal precies passen.
  const geo = new T.BufferGeometry(), p16 = new Uint16Array(d3bytes(k.p)), P = [], UV = Array.from(new Uint16Array(d3bytes(k.u))), IX = [], kIx = new (k.n > 65535 ? Uint32Array : Uint16Array)(d3bytes(k.i)), snee = new Map(), grens = vloer + HK; for (let i = 0; i < p16.length; i++) { const a = i % 3; P.push(k.lo[a] + p16[i] / 65535 * (k.hi[a] - k.lo[a])); }
  const snij = (a, b) => { if (a > b) [a, b] = [b, a]; const s = a * 1e6 + b; if (!snee.has(s)) { const t = (grens - P[a * 3 + 1]) / (P[b * 3 + 1] - P[a * 3 + 1]); snee.set(s, P.length / 3); for (let j = 0; j < 3; j++) P.push(j === 1 ? grens : P[a * 3 + j] + (P[b * 3 + j] - P[a * 3 + j]) * t); for (let j = 0; j < 2; j++) UV.push(Math.round(UV[a * 2 + j] + (UV[b * 2 + j] - UV[a * 2 + j]) * t)); } return snee.get(s); };
  for (let i = 0; i < kIx.length; i += 3) { const t = [kIx[i], kIx[i + 1], kIx[i + 2]], h = t.map(a => Math.sign(Math.round((P[a * 3 + 1] - grens) * 1e4))); if (!h.includes(1) || !h.includes(-1)) { IX.push(...t); continue; } for (const kant of [1, -1]) { const v = []; for (let q = 0; q < 3; q++) { const w = (q + 1) % 3; if (h[q] !== -kant) v.push(t[q]); if (h[q] * h[w] < 0) v.push(snij(t[q], t[w])); } for (let q = 1; q < v.length - 1; q++) IX.push(v[0], v[q], v[q + 1]); } }
  const pos = new Float32Array(P), u16 = new Uint16Array(UV); for (let i = 1; i < pos.length; i += 3) pos[i] = recht(pos[i]);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const ix = new (P.length / 3 > 65535 ? Uint32Array : Uint16Array)(IX); geo.setAttribute('uv', new T.BufferAttribute(u16, 2, true)); geo.setIndex(new T.BufferAttribute(ix, 1));
  const kamerbeeld = await d3beeld(k.beeld), tk = new T.Texture(kamerbeeld); tk.colorSpace = T.SRGBColorSpace; tk.anisotropy = gl.capabilities.getMaxAnisotropy(); tk.needsUpdate = true; scene.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map: tk, side: T.DoubleSide })));
  /** De gemiddelde kleur van een stuk van de kamer, om er planken bij te maken die er echt bij horen. */
  const pc = document.createElement('canvas'); pc.width = pc.height = 512; const pg = pc.getContext('2d', { willReadFrequently: true }); pg.drawImage(kamerbeeld, 0, 0, 512, 512); const pp = pg.getImageData(0, 0, 512, 512).data;
  const kleurVan = f => { let t = [0, 0, 0], n = 0; for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]], m = j => (pos[a * 3 + j] + pos[b * 3 + j] + pos[c * 3 + j]) / 3; if (!f(m(0), m(1), m(2))) continue; const q = (Math.min(511, (1 - (u16[a * 2 + 1] + u16[b * 2 + 1] + u16[c * 2 + 1]) / 196605) * 512 | 0) * 512 + Math.min(511, (u16[a * 2] + u16[b * 2] + u16[c * 2]) / 196605 * 512 | 0)) * 4; for (let j = 0; j < 3; j++) t[j] += pp[q + j]; n++; } return n ? t.map(v => v / n) : [150, 90, 50]; };
  const tint = (c, m) => new T.MeshBasicMaterial({ color: new T.Color().setRGB(...c.map(v => Math.min(1, v * m / 255)), T.SRGBColorSpace) }), hk = kleurVan((x, y) => Math.abs(Math.abs(x) - (F.W + 12) * D3U) < .02 && y < Y(F.KT) && y > Y(F.KB)), plankmat = [.92, .92, 1.12, .55, .85, .85].map(m => tint(hk, m));
  // een donkere schil om de kamer: door een kier zie je dan schaduw en nooit de lucht
  { const q = (F.W + 13.8) * D3U, b = Y(-64), m = tint(hk, .22); m.side = T.DoubleSide; const vlak = (w, h, x, y, z, rx, ry) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); scene.add(o); }, L = -eind + .3, H = b - vloer + .1, my = (b + vloer) / 2; for (const s of [-1, 1]) { vlak(L, H, s * q, my, -L / 2 + .06, 0, Math.PI / 2); vlak(q - .8, H, s * (q + .8) / 2, my, eind - .24, 0, 0); } vlak(2 * q, H, 0, my, .06, 0, 0); vlak(2 * q, L, 0, b + .04, -L / 2 + .06, Math.PI / 2, 0); vlak(2 * q, L, 0, vloer - .08, -L / 2 + .06, Math.PI / 2, 0); vlak(1.7, b - Y(-19), 0, (b + Y(-19)) / 2, eind - .24, 0, 0); }
  { // buiten: een straat met lucht, in een halve cirkel om de deur
    const uitz = away() || using('th') !== 'klassiek' ? skinOf() : 'stad' + Math.max(0, SKY.indexOf(luchtNu().k)), b = await d3img(`uit-${uitz}${fnaam(stadFase())}${uitz.startsWith('stad') ? '' : lichtNaam()}`).catch(() => d3beeld(k.buiten)), c = document.createElement('canvas'), w = 700, h = 480; c.width = w * 3; c.height = 740; const g = c.getContext('2d', { willReadFrequently: true }), { sky } = luchtNu(), v = g.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, sky[0]); v.addColorStop(1, sky[1]); g.fillStyle = v; g.fillRect(0, 0, c.width, 740);
    if (donker()) { g.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { g.globalAlpha = .3 + (i * 7 % 10) / 16; g.beginPath(); g.arc(i * 211.7 % c.width, i * 97.3 % 420, i % 5 ? 1.1 : 2, 0, 7); g.fill(); } g.globalAlpha = 1; }
    for (let i = 0; i < 3; i++) { g.save(); g.translate(i * w, 740 - h); if (i !== 1) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(b, 0, 0, w, h); g.restore(); }
    const px = g.getImageData(w, 734, w, 4).data, gem = [0, 1, 2].map(j => { let t = 0; for (let i = j; i < px.length; i += 4) t += px[i]; return t / (px.length / 4); }), tb = new T.CanvasTexture(c); tb.colorSpace = T.SRGBColorSpace; tb.anisotropy = 4; const RB = 9, HB = RB * Math.PI * 740 / c.width, gb = new T.PlaneGeometry(1, HB, 48, 1), p = gb.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getX(i) * Math.PI; p.setX(i, Math.sin(t) * RB); p.setZ(i, -Math.cos(t) * RB); }
    const rond = new T.Mesh(gb, new T.MeshBasicMaterial({ map: tb, side: T.DoubleSide })); rond.position.set(0, vloer - .04 + HB / 2, eind - .1); scene.add(rond); const grond = new T.Mesh(new T.PlaneGeometry(RB * 2, RB).rotateX(-Math.PI / 2), tint(gem, 1)); grond.position.set(0, vloer - .045, eind - .22 - RB / 2); scene.add(grond);
    const sg = document.createElement('canvas'); sg.width = 256; sg.height = 128; { const q = sg.getContext('2d'), n = donker() ? .5 : 1; for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) { const l = (176 + (x * 37 + y * 53) % 22) * n; q.fillStyle = `rgb(${l * .55 + gem[0] * .45},${l * .53 + gem[1] * .45},${l * .5 + gem[2] * .45})`; q.fillRect(x * 64, y * 64, 64, 64); q.strokeStyle = '#00000038'; q.lineWidth = 3; q.strokeRect(x * 64, y * 64, 64, 64); } } const ts = new T.CanvasTexture(sg); ts.colorSpace = T.SRGBColorSpace; ts.anisotropy = 8;
    for (let i = -4; i < 4; i++) { const o = new T.Mesh(new T.PlaneGeometry(2, 1).rotateX(-Math.PI / 2), i === -4 ? new T.MeshBasicMaterial({ map: ts }) : scene.userData.stoep); scene.userData.stoep = o.material; for (const z of [0, 1]) { const q = z ? o.clone() : o; q.position.set(i * 2 + 1, vloer - .03, eind - .7 - z); scene.add(q); } }
    const ruit = new T.Mesh(new T.PlaneGeometry(48 * D3U, Y(-17) - vloer), new T.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: .07, depthWrite: false })); ruit.position.set(0, (vloer + Y(-17)) / 2, eind - .07); scene.add(ruit);
  }
  // licht voor de spullen; de kamer zelf heeft het al in zijn beeld
  const pm = new T.PMREMGenerator(gl), ks = new T.Scene(); ks.add(new T.Mesh(new T.BoxGeometry(10, 6, 10), new T.MeshBasicMaterial({ color: 0x6b5138, side: T.BackSide }))); for (const [x, y, z, b, h, c, s] of [[0, 2.9, 0, 5, 5, 0xfff2dc, 7], [-4.9, .6, 0, 3, 1.6, 0xffe2b8, 5], [4.9, .6, 0, 3, 1.6, 0xffe2b8, 5], [0, .8, 4.9, 4, 2, 0xffffff, 3.5]]) { const m = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(s), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); ks.add(m); }
  scene.environment = pm.fromScene(ks, .03).texture; scene.environmentIntensity = .62; pm.dispose(); const zon = new T.DirectionalLight(0xfff0d8, 1.5); zon.position.set(-2, 4, 3); scene.add(zon);
  const glas = new T.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: .13, roughness: .05, metalness: 0, depthWrite: false }), rand = new T.MeshStandardMaterial({ color: 0xc8ced6, roughness: .3, metalness: 1 }), goud = new T.MeshBasicMaterial({ color: 0xd9a94a });
  const doos = (x0, x1, y0, y1, z0, z1, m) => { const o = new T.Mesh(new T.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), m); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); scene.add(o); return o; };
  const sc = document.createElement('canvas'); sc.width = sc.height = 64; { const g = sc.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, '#000000b8'); r.addColorStop(.5, '#00000062'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } const st = new T.CanvasTexture(sc), smat = new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }), splat = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const taps = d.taps = [];
  /** Zet een stuk neer: (x, y, z) is het midden van de onderkant, maat = hoe groot het grootste stuk ervan is, draai = waar de voorkant heen kijkt. */
  const zet = async (it, x, y, z, maat, draai, hangt) => {
    const v = await d3vorm(it.id); if (d.uit) return; const s = maat / Math.max(v.b[2], v.b[3]), o = new T.Mesh(v.geo, v.mat), as = new T.Group(); o.scale.setScalar(s); o.position.set(-(v.b[0] + v.b[2] / 2 - .5) * s, hangt ? (v.b[1] + v.b[3] / 2 - .5) * s : (v.b[1] + v.b[3] - .5) * s, hangt ? (v.d / 2) * s : 0); as.add(o); as.position.set(x, y, z); as.rotation.y = draai; as.userData = { it, s, v }; scene.add(as); o.userData.as = as; taps.push(o);
    if (!hangt) { const q = new T.Mesh(splat, smat); q.position.y = .006; q.scale.set(v.b[2] * s * 1.25, 1, Math.max(v.d * s * 2.2, v.b[2] * s * .42)); q.renderOrder = 1; as.add(q); } return as;
  };
  /** De echte maat van een stuk (cm uit het spel, dezelfde schaal als de mensen). Alleen wat niet in zijn vak past, wordt zo klein dat het past. */
  const echt = async (it, hoog, breed, diepte, draai) => { const { b, d } = await d3vorm(it.id), top = Math.max(b[2], b[3]), c = Math.abs(Math.cos(draai)), q = Math.abs(Math.sin(draai)); return top * Math.min(Math.max(cmOf(it), 5) * D3CM / top, hoog / b[3], breed / (b[2] * q + d * c), diepte / (b[2] * c + d * q)); };
  const werk = [];
  { // de vitrines in de zijmuren: elke kast krijgt evenveel vakken, en elk stuk staat midden in zijn vak
    const { alle, cols, rows } = vitrineVorm(), half = cols / 2, kol = Math.ceil(alle / VEL.vitrine) * half, per = Math.max(1, Math.ceil(kol / k.nv)), kast = (k.ze - k.za) / k.nv, b = (kast - .1) / per, y0 = F.KT + .2, h = (F.KB - y0) / rows, its = []; for (const it of opPlek('vitrine')) its[it.plek] = it;
    const van = j => -(k.za + Math.floor(j / per) * kast + .05 + j % per * b);
    for (const s of [-1, 1]) { const x = [s * (F.W + .2) * D3U, s * (F.W + 12) * D3U]; for (let q = 0; q < k.nv; q++) { const z = -(k.za + q * kast); for (let r = 1; r < rows; r++) doos(...x, Y(y0 + r * h) - .013, Y(y0 + r * h) + .013, z - .045, z - kast + .045, plankmat); for (let i = 1; i < per; i++) doos(...x, Y(y0), Y(F.KB), z - .05 - i * b - .012, z - .05 - i * b + .012, plankmat); } }
    for (let i = 0; i < alle; i++) { const it = its[i]; if (!it) continue; const p = i % VEL.vitrine, r = Math.floor(p / cols), c = vitrineKol(p, cols), s = c < half ? -1 : 1, z = van(Math.floor(i / VEL.vitrine) * half + (s < 0 ? c : cols - 1 - c)) - b / 2; werk.push(async () => zet(it, s * (F.W + 5.6) * D3U, Y(y0 + (r + 1) * h) + .014, z, await echt(it, h * D3U * .92, b * .9, .33, 1.42), -s * 1.42)); }
  }
  { // de glazen toonbank links: twee lagen
    const its = opPlek('balie'), z0 = -1.25, z1 = diep(F.zf - .45) + .15, n = Math.max(8, Math.ceil(its.length / 2)), st_ = Math.min(.62, (z0 - z1) / n), x0 = -F.C * D3U, x1 = -F.B * D3U; doos(x0, x1, Y(F.PLANK) - .006, Y(F.PLANK), z0 + .15, z1 - .1, glas).renderOrder = 2; for (const x of [x0 - .01, x1 + .01]) doos(x - .004, x + .004, Y(F.PLANK) - .01, Y(F.PLANK) + .004, z0 + .15, z1 - .1, rand);
    its.forEach((it, i) => { const l = i % 2; werk.push(async () => zet(it, (x0 + x1) / 2 + (l ? .02 : -.02), Y(l ? F.DECK - .5 : F.PLANK) + .004, z0 - .1 - (Math.floor(i / 2) + .5) * Math.min(st_, .5), await echt(it, (l ? F.DECK - F.PLANK : F.PLANK - F.TOP) * D3U * .88, Math.min(st_, .5) * .9, Math.abs(x1 - x0) * .86, 1.25), 1.25)); });
    for (const [a, b, c, e] of [[x0 - .004, x0 + .004, Y(F.DECK), Y(F.TOP)], [x1, x0, Y(F.TOP) - .004, Y(F.TOP) + .004]]) doos(a, b, c, e, -1.06, z1 - .15, glas).renderOrder = 3; doos(x0 - .012, x0 + .012, Y(F.TOP) - .012, Y(F.TOP) + .012, -1.06, z1 - .15, rand);
  }
  { // de muur
    const its = opPlek('muur'), per = perVel('muur'), rows = per / 3, n = Math.ceil(vellen('muur') / 2), mb = (k.ze - k.za) / (n * 3), vak = Array.from({ length: n * 3 }, (_, i) => [-(k.za + i * mb), -(k.za + (i + 1) * mb)]), h = 22.5 / rows;
    for (const it of its) { const v = Math.floor(it.plek / per), p = it.plek % per, s = v % 2 ? 1 : -1, c = p % 3, o = vak[(v >> 1) * 3 + (s < 0 ? c : 2 - c)]; if (!o) continue; const [za, zb] = o; werk.push(async () => zet(it, s * (F.W - .4) * D3U, Y(-57.5 + (Math.floor(p / 3) + .5) * h), (za + zb) / 2, await echt(it, h * D3U * .92, (za - zb) * .92, .5, Math.PI / 2), -s * Math.PI / 2, 1)); }
  }
  { // groot spul op de vloer, elk in zijn vak
    const nV = zetels('vloer'), its = []; for (const it of opPlek('vloer')) its[it.plek] = it; const DR = 1.2, van = -2.9, lang = van - eind - .75, y = vloer + .004, x1 = 71 * D3U;
    const maten = [], dwars = []; // hoe groot elk stuk is, en hoeveel ruimte het vanaf de muur nodig heeft
    // elk vak wordt zo lang als het stuk echt nodig heeft; de rest wordt eerlijk verdeeld
    const nodig = await Promise.all(Array.from({ length: nV }, async (_, i) => { if (!its[i]) return .5; const { b, d } = await d3vorm(its[i].id), top = Math.max(b[2], b[3]), w = b[2] * Math.cos(DR) + d * Math.sin(DR), m = Math.min(cmOf(its[i]) * D3CM / top, 1.1 / w); maten[i] = m * top; dwars[i] = m * w; return Math.max(.6, m * (b[2] * Math.sin(DR) + d * Math.cos(DR)) + .16); })), som = nodig.reduce((a, b) => a + b, 0), krap = Math.min(1, lang / som), rest = Math.max(0, lang - som) / nV;
    let a = van; for (let i = 0; i < nV; i++) { const b = a - nodig[i] * krap - rest, p = a - .04, q = b + .04, it = its[i], mid = (a + b) / 2, half = (dwars[i] || 0) * krap / 2, xm = Math.min(56 * D3U, x1 - .03 - half), x0 = Math.min(41 * D3U, xm - half - .03); doos(x0, x1, y, y + .002, p, p - .014, goud); doos(x0, x1, y, y + .002, q, q + .014, goud); doos(x0, x0 + .014, y, y + .002, p, q, goud); doos(x1 - .014, x1, y, y + .002, p, q, goud); a = b;
      if (it) werk.push(() => zet(it, xm, vloer, mid, maten[i] * krap, -DR)); }
  }
  { // de posters, in een lijst, op dezelfde plekken als in het gewone spel
    const lijst = tint([24, 20, 18], 1), waar = [[-(F.W - .2) * D3U, -29, -2.35, Math.PI / 2, 1.16], [(F.W - .2) * D3U, -27, -2.75, -Math.PI / 2, 1.1], [(F.W - .2) * D3U, -27, -1.55, -Math.PI / 2, 1.1], [-50 * D3U, -34, eind + .02, 0, 1.02], [50 * D3U, -34, eind + .02, 0, 1.02]];
    for (const [i, id] of postersHier().entries()) { if (!id || !waar[i]) continue; const b = await d3img('poster-' + id).catch(() => null); if (!b) continue; const [x, y, z, ry, h] = waar[i], t = new T.Texture(b), o = new T.Group(); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; const p = new T.Mesh(new T.PlaneGeometry(h * 2 / 3, h), new T.MeshBasicMaterial({ map: t })), l = new T.Mesh(new T.BoxGeometry(h * 2 / 3 + .06, h + .06, .05), lijst); l.position.z = .025; p.position.z = .052; o.add(l, p); o.position.set(x, Y(y), z); o.rotation.y = ry; scene.add(o); }
  }
  { // de kassa op de houten balie
    const b = await d3img(kassaBeeld('a')).catch(() => null); if (b) { const t = new T.Texture(b); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; const o = new T.Mesh(new T.PlaneGeometry(.4, .4).translate(0, .177, 0), new T.MeshBasicMaterial({ map: t, alphaTest: .4, side: T.DoubleSide })); o.position.set(-52 * D3U, Y(F.TOP - 1.4), -.62); d.kassa = o; scene.add(o); }
  }
  // mensen: platte figuren die altijd naar je toe draaien, met echte loophoudingen. Is de winkel dicht, dan is er niemand: geen klanten, geen voorbijgangers en geen personeel
  const volk = d.volk = [], lijst = []; if (isOpen()) {
  for (const f of volkNu().filter(f => f.nr != null).sort(() => Math.random() - .5).slice(0, 6)) lijst.push({ nr: f.nr, cm: f.cm });
  for (const [i, f] of crowd().filter(f => f.nr != null && !lijst.some(q => q.nr === f.nr)).sort(() => Math.random() - .5).slice(0, 3).entries()) lijst.push({ nr: f.nr, cm: f.cm, straat: eind - 1.25 - i * .8 });
  if (hired('promo')) lijst.push({ nr: STAFF.promo.F.nr, cm: STAFF.promo.F.cm, vast: [.95, eind - 1.1] });
  if (hired('wacht')) lijst.push({ nr: STAFF.wacht.F.nr, cm: STAFF.wacht.F.cm, vast: [.9, eind + .7] }); if (hired('expert')) lijst.push({ nr: STAFF.expert.F.nr, cm: STAFF.expert.F.cm, vast: [-69 * D3U, -1.35] });
  }
  let beelden = await Promise.all(lijst.map(q => Promise.all([q.vast ? null : d3img('loop-' + q.nr), d3img('mens-' + q.nr)]).catch(() => null)));
  for (let i = lijst.length; i--;) if (!beelden[i]) { lijst.splice(i, 1); beelden.splice(i, 1); }
  if (!lijst.length && isOpen()) { if (!d3volk) await d3laad('drie/volk.js'); lijst.length = 0; beelden = []; for (const q of d3volk) { lijst.push({ cm: q.cm }); beelden.push([await d3beeld(q.b), await d3beeld(q.m)]); } }
  for (const [i, q] of lijst.entries()) {
    const [loop, mens] = beelden[i], tx = b => { const m = new T.Texture(b); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 4; m.needsUpdate = true; return new T.MeshBasicMaterial({ map: m, alphaTest: .4, side: T.DoubleSide }); }, ver = loop && tx(loop), dicht = tx(mens); if (ver) ver.map.repeat.set(1 / 9, .25);
    const hh = q.cm * D3CM * 118 / 104, g = new T.PlaneGeometry(hh * 64 / 118, hh).translate(0, hh / 2 - hh * 7 / 118, 0), o = new T.Mesh(g, ver || dicht), sh = new T.Mesh(splat, smat); sh.scale.set(.5, 1, .36); o.position.set(...q.vast ? [q.vast[0], vloer, q.vast[1]] : q.straat ? [i % 2 ? 4 : -2, vloer - .03, q.straat] : [i % 2 ? .5 : -.5, vloer, Math.max(eind + .8, -3.4 - i * 1.5)]); sh.position.y = o.position.y + .005; scene.add(o, sh); volk.push({ o, ver, dicht, sh, ph: i, wacht: q.vast ? 0 : 1 + i, vast: q.vast, straat: q.straat, doel: null, kant: 1 });
  }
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
      if (p.wacht > 0 && !p.vast) { p.wacht -= dt; if (p.wacht <= 0) { if (p.straat) p.doel = [o.position.x > 0 ? -6.5 : 6.5, p.straat]; else for (let i = 0; i < 8; i++) { p.doel = [(Math.random() < .5 ? -1 : 1) * (.35 + Math.random() * .5), -2.4 - Math.random() * (-eind - 3.4)]; if (!volk.some(q => q !== p && Math.hypot(...[q.doel || [q.o.position.x, q.o.position.z]].map(a => [a[0] - p.doel[0], a[1] - p.doel[1]])[0]) < .8)) break; } } }
      const kx = ik.x - o.position.x, kz = ik.z - o.position.z, ver = Math.hypot(kx, kz); o.rotation.y = Math.atan2(kx, kz);
      if (p.doel) { const gx = p.doel[0] - o.position.x, gz = p.doel[1] - o.position.z, l = Math.hypot(gx, gz); if (l < .06 || !p.straat && ver < 2.6 && (gx * kx + gz * kz) / l / ver > -.45) { p.doel = null; p.wacht = p.straat ? .5 + Math.random() * 6 : 2 + Math.random() * 5; } else { const st = Math.min(l, dt * .62); o.position.x += gx / l * st; o.position.z += gz / l * st; p.ph += dt * .95; const dwars = (gx * kz - gz * kx) / l / ver, recht = (gx * kx + gz * kz) / l / ver, q = ((p.ph % 1) + 1) % 1; p.kant = Math.abs(dwars) > .72 ? Math.sign(dwars) : 1; fr = Math.abs(dwars) > .72 ? Math.floor(q * 12) : (recht > 0 ? 12 : 20) + Math.floor(q * 8); } }
      if (fr == null) { p.kant = o.position.x > 0 ? 1 : -1; fr = ver < 3.2 || p.vast ? POSE.v : POSE.kijk; if (fr === POSE.v) p.kant = 1; }
      if (fr === POSE.v) o.material = p.dicht; else { o.material = p.ver; p.ver.map.offset.set(fr % 9 / 9, .75 - Math.floor(fr / 9) * .25); } o.scale.x = p.kant; p.sh.position.x = o.position.x; p.sh.position.z = o.position.z; o.visible = p.sh.visible = ver > .45; }

    if (d.kassa) d.kassa.rotation.y = Math.atan2(ik.x - d.kassa.position.x, ik.z - d.kassa.position.z);
    gl.render(scene, cam);
  }; d.raf = requestAnimationFrame(beeld);
}
/** Een kaartje met naam, uitleg en prijs van het stuk waar je op tikt. De prijs pas je hier meteen aan. */
function d3kies(as) {
  const k = d3.el.querySelector('.d3kaart'), b = d3.el.querySelector('.d3klant'); d3.kies = as; k.hidden = !as; if (b) b.hidden = !!as; if (!as) return; const it = as.userData.it;
  k.innerHTML = `<b>${D(it).n}</b><span>${INFO[it.id] || ''}</span><div><button data-d3="min" aria-label="${tl('Prijs omlaag')}"${it.tag < .85 ? ' disabled' : ''}>−</button><strong>${eur(tagPrice(it))}</strong><button data-d3="plus" aria-label="${tl('Prijs omhoog')}"${it.tag > 1.95 ? ' disabled' : ''}>+</button></div><small>${it.tag <= 1.05 ? tl('gaat snel weg') : it.tag <= 1.35 ? tl('eerlijke prijs') : it.tag <= 1.65 ? tl('flink aan de prijs') : tl('voor geduldige verkopers')}</small><button data-d3="weg">${tl('Sluiten')}</button>`;
}
