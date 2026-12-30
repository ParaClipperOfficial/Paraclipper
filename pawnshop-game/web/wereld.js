// De wereldbol: een echte aarde om te draaien en in te zoomen, met al je winkels en alle opgravingen erop.
/** Breedte- en lengtegraad. Wat in het echt bijna op elkaar ligt, staat iets uit elkaar zodat je het kunt aantikken. */
const LIGT = {
  thuis: [53.1, 6.6], haven: [51.9, 4.4], parijs: [48.85, 2.35], tokio: [35.7, 139.7], cairo: [30.05, 31.25], newyork: [40.7, -74], londen: [51.5, -.6], berlijn: [52.5, 13.4], venetie: [45.4, 12.3], istanbul: [41, 29],
  athene: [38, 23.7], mumbai: [19.1, 72.9], sydney: [-33.9, 151.2], rio: [-22.9, -43.2], lasvegas: [36.2, -115.1], romeins: [43.7, 4.6], viking: [59.3, 10.4], stonehenge: [50.4, -4.4], jungle: [-5, -62], maya: [19.6, -89], egypte: [27.3, 30.4], verzonken: [36.5, -27]
};
const plekXYZ = ([b, l]) => { b *= Math.PI / 180; l *= Math.PI / 180; return [Math.cos(b) * Math.sin(l), Math.sin(b), Math.cos(b) * Math.cos(l)]; };
/** Draait een punt op de aarde naar de kijker: x naar rechts, y omhoog, z naar je toe. */
const draaiPunt = ([x, y, z], lo, la) => { const a = Math.cos(lo) * x - Math.sin(lo) * z, d = Math.sin(lo) * x + Math.cos(lo) * z; return [a, Math.cos(la) * y - Math.sin(la) * d, Math.sin(la) * y + Math.cos(la) * d]; };
let aardeKlaar = null;
/** De beelden zijn groot en worden pas geladen als er een bol in beeld komt. */
const aardeLaden = () => aardeKlaar = aardeKlaar || new Promise((ok, mis) => { const s = document.createElement('script'); s.src = 'aarde.js'; s.onerror = mis; s.onload = () => Promise.all([AARDE.dag, AARDE.laag].map(u => { const i = new Image(); i.src = u; return i.decode().then(() => i); })).then(ok, mis); document.head.append(s); });
const BOLTEKEN = `precision highp float;uniform vec2 maat;uniform vec2 mid;uniform float straal,lo,la,tijd,lucht;uniform sampler2D dag,laag;const float PI=3.14159265;
float ruis(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 kaart(vec3 q){return vec2(atan(q.x,q.z)/(2.*PI)+.5,.5-asin(clamp(q.y,-1.,1.))/PI);}
vec3 terug(vec3 n){float y=cos(la)*n.y+sin(la)*n.z,d=-sin(la)*n.y+cos(la)*n.z;return vec3(cos(lo)*n.x+sin(lo)*d,y,-sin(lo)*n.x+cos(lo)*d);}
void main(){vec2 p=(gl_FragCoord.xy-mid)/straal;float r=length(p);vec3 zon=normalize(vec3(-.5,.5,.72));vec4 uit=vec4(0.);
if(lucht>.5){vec2 g=floor(gl_FragCoord.xy/3.);float s=ruis(g);uit=vec4(vec3(.02,.03,.075)+vec3(.02,.02,.05)*(gl_FragCoord.y/maat.y)+step(.9975,s)*vec3(.9,.93,1.)*(.25+.75*fract(s*7919.)),1.);}
float buiten=max(r-1.,0.),halo=exp(-buiten*11.)*.75*clamp(.55+dot(normalize(p+1e-5),zon.xy)*.7,.08,1.);if(r>.98){vec3 h=vec3(.35,.62,1.)*halo;uit=vec4(uit.rgb+h,max(uit.a,lucht>.5?1.:halo*.9));}
if(r<1.){vec3 n=vec3(p,sqrt(1.-r*r)),q=terug(n);vec2 k=kaart(q);vec3 c=texture2D(dag,k).rgb;vec4 l=texture2D(laag,k);float water=l.r;
c=pow(c,vec3(.8))*1.18;c=mix(c,c*vec3(.85,1.05,1.2)+vec3(.0,.035,.075),water);
vec2 kw=vec2(fract(k.x+tijd*.0012),k.y);float w=texture2D(laag,kw).b,sch=texture2D(laag,kw+vec2(-.0035,-.003)).b;
float d=dot(n,zon),licht=smoothstep(-.22,.75,d);c*=1.-sch*.38;
float glim=pow(max(dot(reflect(-zon,n),vec3(0.,0.,1.)),0.),26.)*water*(1.-w)*.55;
vec3 nacht=c*.13+vec3(1.,.72,.36)*l.g*1.5*(1.-w);c=mix(nacht,c*(.35+.85*licht)+glim*vec3(1.,.93,.8),licht);c=mix(c,vec3(1.)*(.13+.9*licht),w*.8);
float rand=pow(1.-n.z,2.6);c+=vec3(.3,.58,1.)*rand*(.2+.85*licht);float a=1.-smoothstep(1.-1.6/straal,1.,r);uit=mix(uit,vec4(c,1.),a);}
gl_FragColor=vec4(uit.rgb*(lucht>.5?1.:1.),uit.a);}`;
/** Zet een aarde op een canvas. Geeft een tekenfunctie terug, of niets als het toestel geen WebGL kan. */
function maakBol(cv, beelden, lucht) {
  const g = cv.getContext('webgl', { alpha: !lucht, premultipliedAlpha: true, antialias: false }); if (!g) return;
  const P = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, BOLTEKEN]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(P, h); }
  g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return; g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'a'); const a = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  // op een klein bolletje, of een toestel met een kleine grens, volstaat een kleiner beeld
  beelden.forEach((im, i) => { let b = im; const max = Math.min(g.getParameter(g.MAX_TEXTURE_SIZE), lucht ? 4096 : 512); if (im.width > max) { b = document.createElement('canvas'); b.width = max; b.height = max / 2; const x = b.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, max, max / 2); }
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, b); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); });
  const U = {}; for (const n of ['maat', 'mid', 'straal', 'lo', 'la', 'tijd', 'lucht', 'dag', 'laag']) U[n] = g.getUniformLocation(P, n); g.uniform1i(U.dag, 0); g.uniform1i(U.laag, 1); g.uniform1f(U.lucht, lucht ? 1 : 0);
  const teken = (x, y, r, lo, la, t) => { g.viewport(0, 0, cv.width, cv.height); g.uniform2f(U.maat, cv.width, cv.height); g.uniform2f(U.mid, x, cv.height - y); g.uniform1f(U.straal, r); g.uniform1f(U.lo, lo); g.uniform1f(U.la, la); g.uniform1f(U.tijd, t); g.drawArrays(g.TRIANGLES, 0, 3); };
  teken.weg = () => { const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }; return teken;
}
/** Het draaiende bolletje bij de naam op het beginscherm. */
const titelBol = '<button type="button" id="b-wereld" data-a="wereld" class="titelbol" aria-label="' + tl('Wereldbol') + '"><canvas width="160" height="160"></canvas></button>';
function titelBolStart() {
  const cv = document.querySelector('.titelbol canvas'); if (!cv) return;
  aardeLaden().then(b => { if (!cv.isConnected) return; const teken = maakBol(cv, b, false); if (!teken) return; cv.classList.add('aan'); let vorig = 0;
    const lus = t => { if (!cv.isConnected) return teken.weg(); if (t - vorig > 32 && !WB) { vorig = t; teken(80, 80, 66, (calm ? .2 : t / 5200) % (2 * Math.PI), .25, t / 1000); } requestAnimationFrame(lus); }; requestAnimationFrame(lus); }, () => {});
}

let WB = null;
/** Hoe het er met een plek voor staat: hier, eigen, koop (genoeg geld), duur, graven of dicht. */
const plekStaat = k => SITES[k] ? siteOpen(k) ? 'graven' : 'dicht' : S.phase !== 'intro' && k === S.at ? 'hier' : S.stores.includes(k) ? 'eigen' : !isVrij('w:' + k) ? 'dicht' : S.cash >= kost(STORES[k].cost) ? 'koop' : 'duur';
const PINICOON = { winkel: 'M4 10L5.500 5H18.500L20 10M5 10V19H19V10M9 19V14H14V19M4 10H20', graven: 'M5 19L14 10M11 5C15 5 19 9 19 13M9 7L17 15', slot: 'M6 11H18V19H6ZM8.500 11V8A3.500 3.500 0 0 1 15.500 8V11' };
const speldTeken = k => { const s = plekStaat(k); return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PINICOON[s === 'dicht' ? 'slot' : SITES[k] ? 'graven' : 'winkel']}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };
const oordNaam = k => k === 'thuis' ? tl('Thuis') : SITES[k] ? SITES[k].n : STORES[k].city;
function wereldKaart() {
  const k = WB.k, s = plekStaat(k), P = oord(k), speelt = S.phase === 'open' && !S.auc && !graaf().run, bezig = S.c && !S.c.done, voorraad = k === S.at ? S.stock : S.branch[k] ? S.branch[k].stock : [];
  const kop = { hier: tl('Hier sta je nu'), eigen: tl('Van jou'), koop: tl('Te koop'), duur: tl('Te koop'), graven: tl('Opgraving'), dicht: tl('Op slot') }[s]; let tekst = P.t, knop = '';
  if (SITES[k]) {
    const alles = siteVondsten(k); tekst += `<br><b>${s === 'dicht' ? '' : tl`${dagenTekst(k, [])} weg. Gevonden: ${alles.filter(v => S.album[v]).length} van ${alles.length}. Diepste laag: ${graaf().best[k] || 0} van ${LAGEN}.`}</b>`;
    if (s === 'graven' && speelt) knop = btn('wgraaf', tl`Reis voor ${eur(reisSom(k))}`, { v: k, c: 'main wide', off: bezig || S.cash < reisSom(k) });
  } else {
    const uniek = Object.keys(STADVAN).filter(i => STADVAN[i] === k), eigen = s === 'hier' || s === 'eigen';
    if (P.cats.length) tekst += ` <b>${tl`Vooral ${catList(P.cats)}`}.</b>`;
    if (eigen) tekst += `<br>${voorraad.length ? tl`${voorraad.length} spullen, samen ${eur(voorraad.reduce((a, i) => a + worth(i), 0))} waard.` : tl('Er liggen nog geen spullen.')}`;
    if (uniek.length) tekst += `<br>${tl`Alleen hier te vinden: ${uniek.filter(i => S.album[i]).length} van ${uniek.length} gevonden.`}`;
    if (S.loans[k]) tekst += `<br><b class="rood">${tl`Schuld: ${eur(S.loans[k].left)}, ${days(S.loans[k].due - S.day)}`}</b>`;
    if (!eigen) tekst += `<br>${tl`Plus ${eur(nextLoan(k))} schuld, af te lossen in ${LOANDAYS} dagen.`}`;
    if (speelt && s !== 'hier' && s !== 'dicht') knop = btn('wwinkel', eigen ? tl('Ga hierheen') : tl`Koop voor ${eur(kost(P.cost))}`, { v: k, c: 'main wide', off: bezig || s === 'duur' });
    else if (!eigen) tekst += `<br><b>${tl`Prijs: ${eur(kost(P.cost))}`}</b>`;
  }
  if (knop && bezig) tekst += `<br><b>${tl`Help eerst je klant, dan kun je reizen.`}</b>`;
  return `<div class="wkop"><button type="button" data-w="vorige" aria-label="${tl`Vorige`}">‹</button><div><small class="${s}">${kop}</small><b>${k === 'thuis' ? esc(myShop()) : P.n}</b>${SITES[k] || k === 'thuis' ? '' : `<span>${P.city}</span>`}</div><button type="button" data-w="volgende" aria-label="${tl`Volgende`}">›</button></div><p>${tekst}</p>${s === 'dicht' ? slotHtml((SITES[k] ? 'g:' : 'w:') + k) : knop}`;
}
/** Vliegt naar een plek toe en laat zien wat daar is. */
function wereldKies(k, zoom) {
  if (!WB) return; WB.k = k; WB.zelf = true; const [b, l] = LIGT[k]; let lo = l * Math.PI / 180; lo += Math.round((WB.lo - lo) / (2 * Math.PI)) * 2 * Math.PI; WB.doel = { lo, la: b * Math.PI / 180, z: zoom || Math.max(WB.z, 2.1) }; WB.vx = WB.vy = 0;
  if (calm) { Object.assign(WB, WB.doel); WB.doel = null; }
  WB.el.querySelector('.wkaart').innerHTML = wereldKaart(); for (const q in WB.pin) WB.pin[q].classList.toggle('kies', q === k);
}
function wereldDicht() { if (!WB) return; const w = WB; WB = null; cancelAnimationFrame(w.raf); if (w.teken) w.teken.weg(); w.el.remove(); removeEventListener('keydown', w.toets); $('app').inert = home || !$('modal').hidden; $('home').inert = false; }
function wereldOpen(k) {
  if (WB) return; if (!STORES[S.at]) S.at = 'thuis'; const e = document.createElement('div'), alle = Object.keys(LIGT), n = S.stores.length; e.id = 'wereld'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', tl('Wereldbol'));
  e.innerHTML = `<div class="wtop"><div><b>${tl`Jouw wereld`}</b><span>${tl`${n} van ${Object.keys(STORES).length} winkels van jou`}</span></div><button type="button" data-w="dicht" aria-label="${tl`Sluiten`}">✕</button></div><div class="wbol"><canvas class="aarde"></canvas><canvas class="lijn"></canvas><div class="pins">${alle.map(q => `<button type="button" class="pin ${plekStaat(q)}" data-w="pin" data-k="${q}" aria-label="${esc(oordNaam(q))}"><i>${speldTeken(q)}</i><span>${oordNaam(q)}</span></button>`).join('')}</div><div class="wzoom"><button type="button" data-w="in" aria-label="${tl`Inzoomen`}">+</button><button type="button" data-w="uit" aria-label="${tl`Uitzoomen`}">−</button></div><div class="wleg"><span class="eigen">${tl`Van jou`}</span><span class="koop">${tl`Te koop`}</span><span class="graven">${tl`Opgraving`}</span></div></div><div class="wkaart"></div>`;
  document.body.append(e); $('app').inert = $('home').inert = true;
  const bol = e.querySelector('.wbol'), cv = e.querySelector('.aarde'), lijn = e.querySelector('.lijn'), start = k || S.at, [b, l] = LIGT[start];
  WB = { el: e, lo: (l - (calm ? 0 : 70)) * Math.PI / 180, la: .2, z: 1, vx: 0, vy: 0, pin: {}, xyz: {}, breed: {}, doel: null };
  for (const p of e.querySelectorAll('.pin')) { const q = p.dataset.k; WB.pin[q] = p; WB.xyz[q] = plekXYZ(LIGT[q]); WB.breed[q] = p.querySelector('span').offsetWidth + 8; }
  WB.toets = ev => { if (ev.key === 'Escape') wereldDicht(); }; addEventListener('keydown', WB.toets);
  wereldKies(start, k ? 2.1 : 1.15); const mij = WB;
  aardeLaden().then(beeld => { if (WB === mij) { WB.teken = maakBol(cv, beeld, true); if (!WB.teken) WB && (WB.vlak = true); } }, () => WB && (WB.vlak = true));
  // slepen draait, twee vingers zoomen, tikken kiest de dichtstbijzijnde plek
  const V = new Map(); let ver = 0, afstand = 0;
  const klem = () => { WB.z = Math.max(.9, Math.min(7, WB.z)); WB.la = Math.max(-1.35, Math.min(1.35, WB.la)); }; WB.klem = klem;
  bol.addEventListener('pointerdown', ev => { if (ev.target.closest('.wzoom')) return; V.set(ev.pointerId, [ev.clientX, ev.clientY]); if (V.size === 1) ver = 0; afstand = 0; WB.vx = WB.vy = 0; });
  const beweeg = ev => { const o = V.get(ev.pointerId); if (!o || WB !== mij) return; const dx = ev.clientX - o[0], dy = ev.clientY - o[1]; V.set(ev.pointerId, [ev.clientX, ev.clientY]); ver += Math.hypot(dx, dy); if (ver < 6) return; WB.doel = null; if (!bol.hasPointerCapture(ev.pointerId)) bol.setPointerCapture(ev.pointerId);
    if (V.size === 2) { const [p, q] = [...V.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (afstand) WB.z *= d / afstand; afstand = d; }
    const r = WB.straal || 150; WB.lo -= dx / V.size / r; WB.la += dy / V.size / r; if (V.size === 1) { WB.vx = -dx / r; WB.vy = dy / r; WB.tv = performance.now(); } klem(); };
  const los = ev => { V.delete(ev.pointerId); afstand = 0; if (WB === mij && performance.now() - (WB.tv || 0) > 60) WB.vx = WB.vy = 0; };
  bol.addEventListener('pointermove', beweeg); bol.addEventListener('pointerup', los); bol.addEventListener('pointercancel', los);
  bol.addEventListener('wheel', ev => { ev.preventDefault(); WB.doel = null; WB.z *= Math.exp(-ev.deltaY * .0015); klem(); }, { passive: false });
  e.addEventListener('click', ev => { const t = ev.target.closest('[data-w]'); if (!t || WB !== mij) return; const w = t.dataset.w; if (w === 'pin' && ver > 8) return; sound('tap'); const i = alle.indexOf(WB.k);
    if (w === 'dicht') wereldDicht(); else if (w === 'pin') wereldKies(t.dataset.k); else if (w === 'volgende' || w === 'vorige') wereldKies(alle[(i + (w === 'volgende' ? 1 : alle.length - 1)) % alle.length]);
    else WB.doel = { lo: WB.doel ? WB.doel.lo : WB.lo, la: WB.doel ? WB.doel.la : WB.la, z: Math.max(.9, Math.min(7, (WB.doel ? WB.doel.z : WB.z) * (w === 'in' ? 1.6 : 1 / 1.6))) }; });
  let vorig = 0;
  const lus = t => { if (WB !== mij) return; WB.raf = requestAnimationFrame(lus); const dt = Math.min(3, (t - (vorig || t)) / 16.7); vorig = t;
    const w = bol.clientWidth, h = bol.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) for (const c of [cv, lijn]) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    if (WB.doel) { const s = 1 - Math.pow(.9, dt); WB.lo += (WB.doel.lo - WB.lo) * s; WB.la += (WB.doel.la - WB.la) * s; WB.z *= Math.pow(WB.doel.z / WB.z, s); if (Math.abs(WB.doel.lo - WB.lo) + Math.abs(WB.doel.la - WB.la) + Math.abs(WB.doel.z - WB.z) < .002) WB.doel = null; }
    else if (!V.size) { WB.lo += WB.vx * dt; WB.la += WB.vy * dt; const f = Math.pow(.93, dt); WB.vx *= f; WB.vy *= f; klem(); }
    const R = WB.straal = Math.min(w, h) * .44 * WB.z, x0 = w / 2, y0 = h / 2; if (WB.teken) WB.teken(x0 * d, y0 * d, R * d, WB.lo, WB.la, calm ? 0 : t / 1000);
    wereldPins(x0, y0, R, w, h); wereldLijnen(lijn.getContext('2d'), x0, y0, R, d, t); };
  WB.raf = requestAnimationFrame(lus); const m = e.querySelector('[data-w=dicht]'); m.focus({ preventScroll: true });
}
/** Zet de spelden goed. Waar het te druk is, blijft de belangrijkste staan en worden de andere stipjes tot je inzoomt. */
function wereldPins(x0, y0, R, w, h) {
  const rang = { hier: 1, eigen: 2, koop: 3, graven: 4, duur: 5, dicht: 6 }, l = Object.keys(WB.pin).map(k => [k, k === WB.k ? 0 : rang[plekStaat(k)]]).sort((a, b) => a[1] - b[1]), vol = [], naam = [], zien = [];
  for (const [k, r] of l) {
    const p = WB.pin[k], [x, y, z] = draaiPunt(WB.xyz[k], WB.lo, WB.la), X = x0 + x * R, Y = y0 - y * R, weg = z < .08 || X < -20 || X > w + 20 || Y < -20 || Y > h + 40; p.style.display = weg ? 'none' : ''; if (weg) continue;
    const druk = vol.some(q => Math.hypot(q[0] - X, q[1] - Y) < 27); p.classList.toggle('stip', druk); if (!druk) vol.push([X, Y, k]);
    zien.push([k, X, Y, druk]);
    p.style.zIndex = druk ? 1 : 20 - r; p.style.opacity = Math.min(1, (z - .08) * 6).toFixed(2); p.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;
  }
  for (const [k, X, Y, druk] of zien) {
    const p = WB.pin[k], b = WB.breed[k], vak = [X - b / 2, Y, X + b / 2, Y + 18], past = !druk && vak[0] > 2 && vak[2] < w - 2 && !vol.some(q => q[2] !== k && q[0] + 13 > vak[0] && q[0] - 13 < vak[2] && q[1] > vak[1] && q[1] - 32 < vak[3]) && !naam.some(q => q[0] < vak[2] && q[2] > vak[0] && q[1] < vak[3] && q[3] > vak[1]); p.classList.toggle('naam', past); if (past) naam.push(vak);
  }
}
/** Gouden vluchten van huis naar elke winkel die van jou is. */
function wereldLijnen(c, x0, y0, R, d, t) {
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, x0 * 2, y0 * 2); if (WB.vlak) { c.shadowBlur = 0; c.fillStyle = '#1f5f9c'; c.beginPath(); c.arc(x0, y0, R, 0, 7); c.fill(); } c.lineWidth = 2; c.lineCap = 'round'; c.strokeStyle = '#ffd98a'; c.setLineDash([5, 6]); c.lineDashOffset = calm ? 0 : -t / 45; c.shadowColor = '#000a'; c.shadowBlur = 3; const A = WB.xyz.thuis;
  for (const k of S.stores) { if (k === 'thuis') continue; const B = WB.xyz[k], hoek = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])), n = 40; c.beginPath(); let pen = false;
    for (let i = 0; i <= n; i++) { const f = i / n, a = Math.sin((1 - f) * hoek) / Math.sin(hoek), b = Math.sin(f * hoek) / Math.sin(hoek), op = 1 + Math.sin(Math.PI * f) * hoek * .13, [x, y, z] = draaiPunt(A.map((v, j) => (v * a + B[j] * b) * op), WB.lo, WB.la); if (z < 0 && Math.hypot(x, y) < 1) { pen = false; continue; } c[pen ? 'lineTo' : 'moveTo'](x0 + x * R, y0 - y * R); pen = true; } c.stroke(); }
}
