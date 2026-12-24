'use strict';
// Sfeergeluid. Alles wordt ter plekke gemaakt, er zitten geen geluidsbestanden in de app.
// De straat van een winkel klinkt buiten helder en binnen gedempt, alsof je door de muur luistert.
const gr = (a, b) => a + Math.random() * (b - a), gk = a => a[Math.floor(Math.random() * a.length)];
let sBus = null, straat = null, sNoise = null, sTimer = 0, sNu = null, belT = -99, slaapt = false;
function soundCtx() {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended' && !slaapt) audio.resume();
  return audio;
}
/* ---------- bouwstenen ---------- */
/** Zachte ruis van vier seconden, de basis voor verkeer, water en wind. */
function noise() {
  if (sNoise) return sNoise; const n = audio.sampleRate * 4; sNoise = audio.createBuffer(1, n, audio.sampleRate);
  const d = sNoise.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = b * 3 + w * .25; }
  const f = 4000; for (let i = 0; i < f; i++) d[i] = d[i] * i / f + d[n - f + i] * (1 - i / f); // zonder tik aan elkaar
  sNoise.lus = (n - f) / audio.sampleRate; return sNoise;
}
function env(t, d, v, a = .01) { const g = audio.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); return g; }
function filt(type, f, q = .7) { const b = audio.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function pan(p, uit) { if (!audio.createStereoPanner) return uit; const n = audio.createStereoPanner(); n.pan.value = p; n.connect(uit); return n; }
/** Eén toon; f mag een rijtje zijn, dan glijdt hij daar langs. */
function toon(type, f, t, d, v, uit, a) {
  const o = audio.createOscillator(), g = env(t, d, v, a), fs = [].concat(f); o.type = type; o.frequency.setValueAtTime(fs[0], t);
  fs.slice(1).forEach((x, i) => o.frequency.exponentialRampToValueAtTime(x, t + d * (i + 1) / (fs.length - 1))); o.connect(g).connect(uit); o.start(t); o.stop(t + d + .05); return o;
}
function ruis(t, d, type, f, v, uit, a = .05, q = .7) {
  const s = audio.createBufferSource(), b = filt(type, 400, q), g = env(t, d, v, a), fs = [].concat(f); s.buffer = noise(); s.loop = true; s.loopEnd = noise().lus;
  b.frequency.setValueAtTime(fs[0], t); fs.slice(1).forEach((x, i) => b.frequency.exponentialRampToValueAtTime(x, t + d * (i + 1) / (fs.length - 1))); s.connect(b).connect(g).connect(uit); s.start(t, gr(0, 3)); s.stop(t + d + .05);
}
/** Metaal dat naklinkt: hoe hoger de boventoon, hoe korter. */
const klank = (f, t, d, v, uit, delen = [1, 2.76, 5.4]) => delen.forEach((k, i) => f * k < 15000 && toon('sine', f * k, t, d / (1 + i * .8), v / (1 + i * 1.1), uit, .004));
/* ---------- losse geluiden: (tijd, sterkte, uitgang) ---------- */
const GELUID = {
  auto(t, v, u) {
    const d = gr(4, 6.5), l = Math.random() < .5 ? -1 : 1, p = pan(0, u); if (p.pan) { p.pan.setValueAtTime(-.9 * l, t); p.pan.linearRampToValueAtTime(.9 * l, t + d); }
    ruis(t, d, 'lowpass', [260, 1500, 240], v, p, d * .48); const lp = filt('lowpass', 420), f = gr(62, 95); lp.connect(p); toon('sawtooth', [f * 1.08, f * 1.05, f * .92], t, d, v * .35, lp, d * .48);
  },
  claxon(t, v, u) { const lp = filt('lowpass', 1600), n = gk([1, 1, 2]), f = gr(370, 440); lp.connect(pan(gr(-.8, .8), u)); for (let i = 0; i < n; i++) for (const k of [1, 1.26]) toon('square', f * k, t + i * .28, i === n - 1 ? .42 : .2, v * .5, lp, .02); },
  mus(t, v, u) { const p = pan(gr(-.8, .8), u), f = gr(3000, 4300); for (let i = 0, n = ri2(3, 7); i < n; i++) { const s = t + i * gr(.11, .17); toon('sine', [f, f * gr(1.15, 1.4), f * .9], s, .08, v, p); } },
  merel(t, v, u) { const p = pan(gr(-.8, .8), u); let s = t; for (let i = 0, n = ri2(4, 7); i < n; i++) { const f = gr(1700, 2900), d = gr(.12, .28); toon('sine', [f, f * gr(.8, 1.3), f * gr(.8, 1.2)], s, d, v, p, .03); s += d + gr(.02, .1); } for (let i = 0; i < 4; i++) toon('sine', [4200, 5200], s + i * .05, .045, v * .5, p); },
  duif(t, v, u) { const p = pan(gr(-.6, .6), u), am = audio.createGain(), l = audio.createOscillator(), lg = audio.createGain(); l.frequency.value = 21; lg.gain.value = .45; am.gain.value = .55; l.connect(lg).connect(am.gain); am.connect(p); l.start(t); l.stop(t + 3); for (let i = 0; i < 2; i++) { toon('triangle', [390, 470, 400], t + i * 1.2, .5, v, am, .08); toon('triangle', [430, 380], t + .55 + i * 1.2, .45, v * .8, am, .06); } },
  eend(t, v, u) { const b = filt('bandpass', 1150, 2.5); b.connect(pan(gr(-.7, .7), u)); for (let i = 0, n = ri2(2, 5); i < n; i++) toon('sawtooth', [330, 260], t + i * .21, .16, v * 1.6 * (1 - i * .13), b, .015); },
  meeuw(t, v, u) { const b = filt('bandpass', 1900, 1.2); b.connect(pan(gr(-.9, .9), u)); let s = t; for (let i = 0, n = ri2(3, 6); i < n; i++) { const d = i ? .26 : .6, f = gr(950, 1100); toon('sawtooth', [f * .9, f * 1.45, f * .85], s, d, v, b, .05); s += d + .07; } },
  fiets(t, v, u) { const p = pan(gr(-.7, .7), u); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) klank(2350, t + r * .42 + i * .045, .5, v * .45, p, [1, 2.4]); },
  tram(t, v, u) { const p = pan(gr(-.5, .5), u); for (let i = 0; i < 3; i++) klank(960, t + i * .24, .7, v, p, [1, 2.1, 3.3]); ruis(t + .5, 5, 'bandpass', [300, 900, 350], v * 1.1, p, 2.2, 1); },
  kerk(t, v, u) { for (let i = 0, n = ri2(2, 4); i < n; i++) klank(415, t + i * 1.7, 4, v, u, [.5, 1, 1.19, 1.5, 2, 2.74]); },
  hoorn(t, v, u) { const lp = filt('lowpass', 700); lp.connect(u); for (const f of [98, 147, 196]) toon('sawtooth', [f * .97, f, f, f * .98], t, 2.8, v * .5, lp, .25); },
  kraan(t, v, u) { const p = pan(gr(-.8, .8), u); for (let i = 0, n = ri2(1, 3); i < n; i++) { klank(gr(280, 420), t + i * gr(.3, .6), 1.1, v, p, [1, 1.83, 2.94, 4.6]); ruis(t + i * .45, .12, 'bandpass', 1600, v * .8, p, .004); } },
  piep(t, v, u) { const p = pan(gr(-.7, .7), u); for (let i = 0; i < 4; i++) toon('triangle', 1150, t + i * .75, .38, v, p, .01); },
  golf(t, v, u) { ruis(t, gr(1.6, 2.8), 'bandpass', [420, 1000, 380], v, pan(gr(-.7, .7), u), .7, .6); },
  drup(t, v, u) { const p = pan(gr(-.7, .7), u), f = gr(800, 1200); toon('sine', [f, f * 1.9], t, .07, v, p, .003); toon('sine', [f, f * 1.9], t + .17, .07, v * .35, p, .003); },
  /** Een paar walsmaten op de trekzak, elke keer net anders. */
  trekzak(t, v, u) {
    const lp = filt('lowpass', 2300), T = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15], q = .27, hz = n => 220 * 2 ** (n / 12); lp.connect(pan(gr(-.7, .7), u)); let k = ri2(3, 6);
    for (let m = 0; m < 5; m++) { const c = gk([0, 5, 7]) - 12; toon('sawtooth', hz(c), t + m * 3 * q, q * 1.2, v * .3, lp, .03); for (const b of [1, 2]) for (const h of [12, 15, 19]) toon('sawtooth', hz(c + h), t + (m * 3 + b) * q, q * .6, v * .09, lp, .02);
      for (const b of m === 4 ? [0] : gk([[0, 1, 2], [0, 2], [0, 1.5, 2]])) { k = Math.max(0, Math.min(9, k + ri2(-2, 2))); for (const o of [1, 1.007]) toon('sawtooth', hz(T[k] + 12) * o, t + (m * 3 + b) * q, m === 4 ? 1 : q * 1.3, v * .3, lp, .03); } }
  },
  /** Getokkelde snaren met een woestijntoonladder. */
  oud(t, v, u) { const lp = filt('lowpass', 1900), T = [0, 1, 4, 5, 7, 8, 10, 12]; lp.connect(pan(gr(-.7, .7), u)); let k = ri2(2, 6), s = t; for (let i = 0, n = ri2(7, 12); i < n; i++) { k = Math.max(0, Math.min(7, k + ri2(-2, 2))); const f = 147 * 2 ** (T[k] / 12); toon('sawtooth', f, s, .7, v * .55, lp, .004); toon('triangle', f * 2, s, .4, v * .4, lp, .004); s += gk([.17, .17, .34]); } },
  trommel(t, v, u) { const p = pan(gr(-.6, .6), u); for (let r = 0; r < 2; r++) [0, 1.5, 2, 3, 3.5].forEach((b, i) => { const s = t + (r * 4 + b) * .2; i % 3 ? ruis(s, .07, 'bandpass', 2400, v, p, .003, 1) : toon('sine', [210, 120], s, .25, v, p, .004); }); },
  windbel(t, v, u) { const p = pan(gr(-.7, .7), u); for (let i = 0, n = ri2(2, 5); i < n; i++) klank(gk([2093, 2349, 2794, 3136]), t + i * gr(.15, .5), 1.6, v * gr(.5, 1), p, [1, 2.7]); },
  perron(t, v, u) { const p = pan(gr(-.5, .5), u), T = gk([[0, 4, 7, 12, 9, 7], [7, 4, 9, 5, 12], [12, 7, 9, 4, 5, 0]]); T.forEach((n, i) => klank(659 * 2 ** (n / 12), t + i * .2, .9, v, p, [1, 2, 3])); },
  spelhal(t, v, u) { const p = pan(gr(-.8, .8), u); for (let i = 0; i < 9; i++) toon('square', 440 * 2 ** (gk([0, 3, 5, 7, 10, 12, 15]) / 12), t + i * .085, .075, v * .4, p, .004); },
  cicade(t, v, u) { const p = pan(gr(-.8, .8), u), am = audio.createGain(), l = audio.createOscillator(), lg = audio.createGain(); l.type = 'triangle'; l.frequency.value = gr(14, 20); lg.gain.value = .5; am.gain.value = .5; l.connect(lg).connect(am.gain); am.connect(p); l.start(t); l.stop(t + 5); ruis(t, gr(3, 4.5), 'bandpass', 4600, v * 2.2, am, 1.2, 7); },
  sirene(t, v, u) { const lp = filt('lowpass', 1500), p = pan(gr(-.6, .6), u); lp.connect(p); const f = []; for (let i = 0; i < 9; i++) f.push(i % 2 ? 1180 : 620); toon('triangle', f, t, 7.5, v, lp, 2.5); },
  metro(t, v, u) { ruis(t, 5.5, 'lowpass', [150, 420, 140], v * 1.5, u, 2.4); for (let i = 0; i < 7; i++) for (const k of [0, .11]) ruis(t + 1 + i * .52 + k, .06, 'bandpass', 700, v * .8, u, .004, 1.5); },
  /** Praten in de verte, zonder woorden. */
  praat(t, v, u) { const p = pan(gr(-.8, .8), u), hoog = Math.random() < .5; let s = t; for (let i = 0, n = ri2(4, 9); i < n; i++) { const b = filt('bandpass', gr(450, 1000), 3), f = (hoog ? 205 : 118) * gr(.88, 1.18), d = gr(.1, .22); b.connect(p); toon('sawtooth', [f, f * gr(.9, 1.1)], s, d, v * 1.7, b, .03); s += d * gr(.8, 1.4); } },
  stap(t, v, u) { const p = pan(gr(-.7, .7), u); for (let i = 0; i < 6; i++) ruis(t + i * .52, .07, 'bandpass', i % 2 ? 900 : 1100, v, p, .004, 1.2); },
  kraak(t, v, u) { const b = filt('bandpass', 700, 4); b.connect(pan(gr(-.6, .6), u)); toon('sawtooth', [70, 95, 60], t, .4, v, b, .1); },
  tik(t, v, u) { ruis(t, .03, 'bandpass', 2600, v, u, .002, 3); ruis(t + 1, .03, 'bandpass', 2000, v, u, .002, 3); },
  omroep(t, v, u) { [784, 988, 659].forEach((f, i) => klank(f, t + i * .36, 1.3, v, u, [1, 2])); GELUID.praat(t + 1.5, v * 3.5, u); },
  straal(t, v, u) { ruis(t, 7, 'lowpass', [300, 1400, 260], v * 1.4, u, 3.2); }
};
const ri2 = (a, b) => Math.floor(gr(a, b + 1));
/* ---------- plekken ---------- */
/** laag = doorlopende ruis [soort filter, hoogte, sterkte, deining per seconde]; los = [geluid, om de zoveel seconden, sterkte]. */
const PLEK = {
  pand0: { laag: [['lowpass', 380, .05, 0.07]], los: [['mus', 3, 7, 0.085], ['merel', 8, 16, 0.058], ['duif', 9, 20, 0.07], ['auto', 10, 20, 0.1], ['fiets', 14, 30, 0.08], ['drup', 5, 12, 0.072], ['stap', 9, 18, 0.3]] },
  pand1: { laag: [['lowpass', 520, .08, 0.09]], los: [['auto', 4, 9, 0.17], ['praat', 3, 7, 0.18], ['tram', 16, 32, 0.07], ['fiets', 10, 22, 0.08], ['mus', 6, 14, 0.068], ['claxon', 20, 40, 0.049], ['stap', 5, 11, 0.3]] },
  pand2: { laag: [['lowpass', 420, .05, 0.06], ['bandpass', 700, .025, 0.21]], los: [['golf', 3, 6, 0.14], ['eend', 9, 20, 0.21], ['merel', 6, 13, 0.058], ['mus', 6, 12, 0.068], ['fiets', 8, 18, 0.08], ['kerk', 28, 55, 0.032], ['auto', 12, 24, 0.1]] },
  pand3: { laag: [['lowpass', 480, .07, 0.08]], los: [['auto', 5, 11, 0.15], ['kerk', 20, 45, 0.038], ['duif', 8, 18, 0.07], ['merel', 9, 18, 0.052], ['praat', 5, 11, 0.162], ['tram', 24, 45, 0.06], ['stap', 6, 13, 0.3]] },
  haven: { laag: [['bandpass', 520, .08, 0.13], ['lowpass', 260, .09, 0.05]], los: [['meeuw', 3, 9, 0.102], ['golf', 3, 6, 0.18], ['hoorn', 18, 38, 0.11], ['kraan', 6, 14, 0.06], ['piep', 18, 36, 0.04], ['auto', 13, 26, 0.13]] },
  parijs: { laag: [['lowpass', 460, .06, 0.08]], los: [['trekzak', 11, 22, 0.225], ['praat', 4, 9, 0.18], ['duif', 8, 17, 0.07], ['auto', 7, 14, 0.13], ['mus', 6, 13, 0.068], ['claxon', 18, 36, 0.042], ['kerk', 40, 75, 0.028]] },
  tokio: { laag: [['lowpass', 520, .07, 0.09]], los: [['cicade', 6, 13, 0.2], ['perron', 14, 28, 0.04], ['spelhal', 8, 18, 0.078], ['windbel', 6, 14, 0.035], ['auto', 5, 11, 0.13], ['praat', 4, 9, 0.162], ['metro', 22, 42, 0.1]] },
  cairo: { laag: [['bandpass', 480, .06, 0.1]], los: [['praat', 1.5, 4, 0.216], ['oud', 10, 20, 0.128], ['trommel', 12, 24, 0.112], ['claxon', 7, 16, 0.049], ['duif', 12, 24, 0.06], ['auto', 9, 18, 0.12], ['kraan', 14, 28, 0.03]] },
  newyork: { laag: [['lowpass', 560, .1, 0.1]], los: [['auto', 2.5, 6, 0.18], ['claxon', 5, 12, 0.063], ['sirene', 22, 45, 0.04], ['metro', 16, 32, 0.13], ['praat', 4, 9, 0.18], ['duif', 14, 28, 0.06], ['stap', 5, 12, 0.3]] },
  hal: { laag: [['bandpass', 420, .05, 0.06]], los: [['praat', 1.5, 4, 0.18], ['omroep', 16, 32, 0.04], ['straal', 14, 28, 0.1], ['stap', 6, 14, 0.25]] }
};
/** Wat je binnen hoort, bovenop de gedempte straat. */
const BINNEN = [['tik', 2, 2, 0.11], ['kraak', 14, 34, 0.225]], DRUK = [['praat', 5, 11, 0.126], ['stap', 5, 12, 0.225]];
const plek = () => S.at === 'thuis' ? 'pand' + S.pand : S.at;
const klaarzetten = (los, uit) => los.map(([k, a, b, v]) => ({ k, a, b, v, uit, t: audio.currentTime + gr(.3, a) }));
function straatAan(naam) {
  const P = PLEK[naam], g = audio.createGain(), lp = filt('lowpass', 900, .3), t = audio.currentTime, bron = []; g.gain.value = .0001; lp.connect(g).connect(sBus);
  for (const [type, f, v, w] of P.laag) {
    const s = audio.createBufferSource(), b = filt(type, f), h = audio.createGain(), l = audio.createOscillator(), lg = audio.createGain(); s.buffer = noise(); s.loop = true; s.loopEnd = noise().lus;
    h.gain.value = v; l.frequency.value = w; lg.gain.value = v * .45; l.connect(lg).connect(h.gain); s.connect(b).connect(h).connect(lp); s.start(t, gr(0, 3)); l.start(t); bron.push(s, l);
  }
  return { naam, g, lp, bron, los: klaarzetten(P.los, lp) };
}
function straatUit(s) { const t = audio.currentTime; s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, .25); for (const b of s.bron) b.stop(t + 1.5); setTimeout(() => s.g.disconnect(), 1800); }
/** Zet het juiste geluid aan bij wat je nu ziet. Wordt na elke tekenronde aangeroepen. */
function sfeer() {
  try {
    if (muted || home || slaapt) { clearInterval(sTimer); sTimer = 0; if (straat) { straatUit(straat); straat = null; } sNu = null; return; }
    soundCtx(); if (!sBus) { sBus = audio.createDynamicsCompressor(); sBus.threshold.value = -20; sBus.ratio.value = 5; const g = audio.createGain(); g.gain.value = 1.5; sBus.connect(g).connect(audio.destination); }
    const naam = tab === 'hangar' ? 'hal' : plek(), waar = tab === 'hangar' ? 'hal' : tab !== 'shop' ? 'kantoor' : look === 'buiten' ? 'buiten' : look === 'zaal' && isOpen() ? 'druk' : 'binnen', nu = naam + waar;
    if (!sTimer) sTimer = setInterval(sfeerTik, 300);
    if (nu === sNu) return; sNu = nu;
    if (!straat || straat.naam !== naam) { if (straat) straatUit(straat); straat = straatAan(naam); }
    const t = audio.currentTime, open = waar === 'buiten' || waar === 'hal'; straat.open = open;
    straat.g.gain.cancelScheduledValues(t); straat.g.gain.setTargetAtTime(open ? 1 : waar === 'kantoor' ? .22 : .4, t, .3);
    straat.lp.frequency.cancelScheduledValues(t); straat.lp.frequency.setTargetAtTime(open ? 15000 : 750, t, .15);
    straat.binnen = open ? [] : klaarzetten(waar === 'druk' ? [...BINNEN, ...DRUK] : BINNEN, sBus);
  } catch (e) { /* geen geluid beschikbaar */ }
}
function sfeerTik() {
  if (!straat || audio.state !== 'running') return; const t = audio.currentTime;
  for (const e of [...straat.los, ...straat.binnen]) if (t >= e.t) { if (t - e.t < 3) GELUID[e.k](t + .05, e.v * gr(.6, 1), e.uit); e.t = t + (e.k === 'tik' ? 2 - (t - e.t) % 2 : gr(e.a, e.b)); }
}
/** De bel boven de deur; elke winkel heeft een eigen klank. zacht = een klant die alleen rondkijkt. */
const DEURBEL = {
  haven: (t, v, u) => [0, .3].forEach(s => klank(740, t + s, 1.8, v * 1.2, u, [1, 1.5, 2.4, 3.9])),
  parijs: (t, v, u) => [1319, 1661, 1976, 1661].forEach((f, i) => klank(f, t + i * .11, 1.1, v, u)),
  tokio: (t, v, u) => [988, 1319, 1175, 1568].forEach((f, i) => klank(f, t + i * .16, .8, v, u, [1, 2, 3])),
  cairo: (t, v, u) => { for (let i = 0; i < 9; i++) klank(gr(1500, 2700), t + i * gr(.05, .08), .7, v * gr(.4, .8), u, [1, 1.7, 3.1]); },
  newyork: (t, v, u) => [[1047, 0], [831, .32]].forEach(([f, s]) => klank(f, t + s, 1.3, v * 1.2, u, [1, 2, 4])),
  thuis: (t, v, u) => { let s = t; for (let i = 0; i < 7; i++) { klank(i % 2 ? 2210 : 1890, s, .9, v * (1 - i * .11), u); s += .07 + i * .012; } }
};
function deurbel(zacht) {
  if (muted || home) return;
  try {
    soundCtx(); const t = audio.currentTime + .02; if (zacht && t - belT < 9 || t - belT < .4) return; belT = t;
    DEURBEL[S.at](t, zacht ? .03 : .15, audio.destination);
    // door de open deur komt even meer straatgeluid naar binnen
    if (straat && !straat.open && !zacht) { const f = straat.lp.frequency; f.cancelScheduledValues(t); f.setTargetAtTime(5000, t, .12); f.setTargetAtTime(750, t + 1.1, .35); }
  } catch (e) { /* geen geluid beschikbaar */ }
}
/** Stil zodra de app naar de achtergrond gaat; de Android-app roept dit ook zelf aan. */
function stilte(weg) { slaapt = weg; try { if (audio) weg ? audio.suspend() : audio.resume(); } catch (e) { /* mag ontbreken */ } sfeer(); }
document.addEventListener('visibilitychange', () => stilte(document.hidden));
