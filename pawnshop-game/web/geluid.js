'use strict';
// Geluid. Alles is een echte opname (zie render/geluid.py en de bronnen in de README).
// De straat van een winkel klinkt buiten helder en binnen gedempt, alsof je door de muur luistert.
/** De makers van de opnames; staat onderaan de speluitleg. */
const KLANKBRON = 'kvgarlic, Falcet, gezortenplotz, stephan, Luftrum, gluckose, Lisa Redfern, felix.blume, SDLx, kiddpark, Vanessa Ezekowitz, Ted John (OpenRCT2), Unknown Horizons, Scratch, LinCity-NG, Simutrans, Flare, SUMO. CC0, CC BY, CC BY-SA, Artistic. Edited.';
const KLANK = {}, klaar = {}, bezigMet = {};
let sBus = null, straat = null, binnen = {}, sNu = null, belT = -99, slaapt = false;
function soundCtx() {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended' && !slaapt) audio.resume();
  return audio;
}
/** Haalt een bestand met opnames op (één keer) en maakt het klaar om af te spelen. */
const bestand = naam => bezigMet[naam] = bezigMet[naam] || new Promise((ok, mis) => { const s = document.createElement('script'); s.src = `klank/${naam}.js`; s.onload = ok; s.onerror = mis; document.head.append(s); });
async function klank(naam, uit = 'los') {
  if (klaar[naam]) return klaar[naam]; await bestand(uit); const [b, duur] = KLANK[naam], t = atob(b), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i);
  const buf = await new Promise((ok, mis) => audio.decodeAudioData(a.buffer, ok, mis)); return klaar[naam] = { buf, duur };
}
/** Alle korte geluiden vast klaarzetten, zodat ze straks precies op tijd komen. */
let losKlaar = false;
function losse() { if (losKlaar) return; losKlaar = true; bestand('los').then(() => { for (const k in KLANK) if (k !== 'bel' && !PLEKKEN.includes(k) && !VOORVAL.has(k)) klank(k).catch(() => {}); return klank('bel'); }).catch(() => { losKlaar = false; }); }
const PLEKKEN = ['pand0', 'pand1', 'pand2', 'pand3', 'haven', 'parijs', 'tokio', 'cairo', 'newyork', 'hal'];
/** Speelt een kort geluid. Is het nog niet geladen, dan mag het hooguit een tel later: te laat is erger dan niet. */
function speel(naam, { v = 1, toon = 1, over = 0, kant = 0, nog = 0, hz = 0 } = {}) {
  if (muted || slaapt) return; soundCtx(); losse(); if (home) return; const k = klaar[naam], vraag = performance.now();
  if (!k) { if (!nog) klank(naam).then(() => performance.now() - vraag < 450 && speel(naam, { v, toon, over, kant, nog: 1 })).catch(() => {}); return; }
  const s = audio.createBufferSource(), g = audio.createGain(), t = audio.currentTime + over; s.buffer = k.buf; s.playbackRate.value = toon; g.gain.value = v; hz ? s.connect(Object.assign(audio.createBiquadFilter(), { type: 'lowpass' })).connect(g) : s.connect(g);
  if (kant && audio.createStereoPanner) { const p = audio.createStereoPanner(); p.pan.value = kant; g.connect(p).connect(audio.destination); } else g.connect(audio.destination);
  s.start(t); return s;
}
/** Geluiden bij wat je doet: [opname, sterkte, toonhoogte, wachten]. */
const DOE = {
  tap: [['tik', .6]], drop: [['neer', .8]], pak: [['neer', .5, 1.35]], deal: [['kassa', .55]], gone: [['weg', .6]], count: [['munt', .3]], magic: [['ting', .7]],
  great: [['kassa', .6], ['munt', .45, 1, .5], ['munt', .4, 1.08, .72], ['munt', .3, .94, .98]], hamer: [['hamer', .8]], deur: [['deur', .8], ['dicht', .7, 1, .95]]
};
let laatst = {};
function sound(soort) {
  if (muted) return; if (soort === 'bell') return deurbel();
  try { const nu = performance.now(); if (nu - (laatst[soort] || 0) < 90) return; laatst[soort] = nu; for (const [k, v, toon = 1, over = 0] of DOE[soort] || []) speel(k, { v, toon, over }); } catch (e) { /* geen geluid beschikbaar */ }
}

/* ---------- de sfeer van een plek ---------- */
const plek = () => S.at === 'thuis' ? 'pand' + [0, 1, 2, 3, 1, 3][S.pand] : S.at;
/** Een doorlopende opname met een eigen volume en demping. */
function lus(naam, uit, v, hz = 20000) {
  const g = audio.createGain(), lp = audio.createBiquadFilter(), o = { naam, g, lp, weg: false }; g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = hz; lp.Q.value = .3; lp.connect(g).connect(sBus);
  klank(naam, uit).then(k => { if (o.weg) return; const s = o.s = audio.createBufferSource(); s.buffer = k.buf; s.loop = true; s.loopEnd = Math.min(k.duur, k.buf.duration); s.connect(lp); s.start(0, uit === 'los' ? 0 : Math.random() * k.duur); g.gain.setTargetAtTime(o.v ?? v, audio.currentTime, .5); }).catch(() => {});
  return o;
}
function zacht(o, v, hz, tc = .3) { const t = audio.currentTime; o.v = v; if (o.s) { o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(v, t, tc); } if (hz) { o.lp.frequency.cancelScheduledValues(t); o.lp.frequency.setTargetAtTime(hz, t, tc / 2); } }
function uitLus(o) { if (!o) return; o.weg = true; const t = audio.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, .25); if (o.s) o.s.stop(t + 1.5); setTimeout(() => o.g.disconnect(), 1800); if (PLEKKEN.includes(o.naam)) for (const k of PLEKKEN) if (klaar[k] && (!straat || k !== straat.naam)) delete klaar[k]; }
const BUITENHZ = 20000, MUURHZ = 620;
/* Wat er af en toe langskomt: [opname, hoe vaak, sterkte]. Nooit twee keer hetzelfde achter elkaar, en steeds met een andere pauze. */
const V = (v, n = 1) => [0, 1, 2, 3, 4].map(i => ['vogel' + i, n / 5, v]);
const LANGS_ = {
  pand0: [...V(.5, 2), ['auto', 2, .4], ['hond', 1, .5]], pand1: [['auto', 4, .5], ...V(.3)], pand2: [['eenden', 1.5, .5], ...V(.45, 1.5), ['toren', .6, .5], ['auto', 1, .35]], pand3: [['auto', 3, .45], ['toren', .8, .55], ...V(.35)],
  haven: [['meeuw', 3, .5], ['hoorn', 1, .5], ['auto', 1, .3]], parijs: [['auto', 2.5, .4], ...V(.35, 1.5), ['toren', .6, .45]], tokio: [['trein', 1, .5], ['auto', 3, .4]], cairo: [['haan', .7, .5], ['paard', 1.2, .5], ['claxon1', 1, .4], ['hond', .8, .4]], newyork: [['auto', 4, .5], ['claxon1', 1, .45], ['claxon2', .8, .45]]
};
const VOORVAL = new Set(['auto', 'hond', 'eenden', 'toren', 'meeuw', 'hoorn', 'trein', 'haan', 'paard', 'claxon1', 'claxon2', ...V(1).map(a => a[0])]);
let voorvalT = 0, vorig = '';
/** Buiten komt er iets voorbij; binnen hoor je heel zacht dat er iemand rondloopt of iets terugzet. */
function voorval(waar) {
  clearTimeout(voorvalT); if (waar === 'hal' || waar === 'kantoor') return;
  const buiten = waar === 'buiten', wacht = buiten ? 7000 + Math.random() * 14000 : 12000 + Math.random() * 18000;
  voorvalT = setTimeout(async () => {
    if (muted || home || slaapt || !sNu) return;
    try {
      if (buiten) {
        const L = LANGS_[plek()].filter(a => a[0].replace(/\d/, '') !== vorig); let r = Math.random() * L.reduce((s, a) => s + a[1], 0); const [n, , v] = L.find(a => (r -= a[1]) <= 0) || L[0];
        await klank(n, 'voorval'); if (sNu === plek() + waar) { vorig = n.replace(/\d/, ''); speel(n, { v: v * (.7 + Math.random() * .3), toon: .95 + Math.random() * .1, kant: n === 'auto' ? 0 : Math.random() * 1.2 - .6 }); }
      } else {
        if (Math.random() < .65) for (let i = 0, k = Math.random() - .5, n = 3 + Math.floor(Math.random() * 3); i < n; i++) speel('stap' + (i * 3 + 1) % 4, { v: .09, over: i * .56 + Math.random() * .04, kant: k + i * .08, hz: 1 });
        else speel(Math.random() < .6 ? 'neer' : 'dicht', { v: .1, toon: 1.1, kant: Math.random() - .5, hz: 1 });
      }
    } catch (e) { /* geen geluid beschikbaar */ }
    if (sNu) voorval(waar);
  }, wacht);
}
/** Zet het juiste geluid aan bij wat je nu ziet. Wordt na elke tekenronde aangeroepen. */
function sfeer() {
  try {
    const hal = tab === 'hangar';
    // een gesloten winkel is stil: pas met de eerste klant van de dag komt de straat tot leven
    if (muted || home || slaapt || !hal && !isOpen()) { const s = straat; straat = null; uitLus(s); for (const k in binnen) uitLus(binnen[k]); binnen = {}; sNu = null; clearTimeout(voorvalT); return; }
    soundCtx(); losse(); if (!sBus) { sBus = audio.createGain(); sBus.gain.value = .9; sBus.connect(audio.destination); }
    const naam = hal ? 'hal' : plek(), waar = hal ? 'hal' : tab !== 'shop' ? 'kantoor' : look === 'buiten' || look === 'parkeer' ? 'buiten' : look === 'zaal' ? 'druk' : 'binnen', nu = naam + waar;
    if (nu === sNu) return; sNu = nu; voorval(waar);
    if (!straat || straat.naam !== naam) { const s = straat; straat = lus(naam, naam, 0); uitLus(s); }
    const open = waar === 'buiten' || waar === 'hal'; straat.open = open; zacht(straat, open ? 1 : waar === 'kantoor' ? .2 : .4, open ? BUITENHZ : MUURHZ);
    // binnen: zacht gepraat van mensen die rondkijken, verder rust
    const wil = open || waar === 'kantoor' ? {} : { geroezemoes: waar === 'druk' ? .2 : .1 };
    for (const k in binnen) if (!(k in wil)) { uitLus(binnen[k]); delete binnen[k]; }
    for (const k in wil) if (binnen[k]) zacht(binnen[k], wil[k]); else binnen[k] = lus(k, 'los', wil[k], 3200);
  } catch (e) { /* geen geluid beschikbaar */ }
}
/** De bel boven de deur, met de deur zelf erbij. stil = een klant die alleen rondkijkt. In de haven hangt een scheepsbel. */
function deurbel(stil) {
  if (muted || home) return;
  try {
    soundCtx(); const t = audio.currentTime; if (stil && t - belT < 6 || t - belT < .8) return; belT = t; const v = stil ? .28 : .7;
    speel('deur', { v: v * .9 }); S.at === 'haven' ? speel('scheepsbel', { v: v * .8, over: .12 }) : speel('bel', { v, toon: .97 + Math.random() * .06, over: .12 }); speel('dicht', { v: v * .8, over: 1.5 });
    // door de open deur komt even meer straatgeluid naar binnen
    if (straat && !straat.open) { const f = straat.lp.frequency; f.cancelScheduledValues(t); f.setTargetAtTime(5000, t, .12); f.setTargetAtTime(MUURHZ, t + 1.3, .2); }
  } catch (e) { /* geen geluid beschikbaar */ }
}
/** Voetstappen, precies op het moment dat een voet de grond raakt. */
let stapNr = 0;
const voetstap = (v, kant = 0) => { try { speel('stap' + (stapNr = (stapNr + 1 + Math.floor(Math.random() * 2)) % 4), { v, kant, toon: .94 + Math.random() * .12 }); } catch (e) { /* mag ontbreken */ } };
/** Stil zodra de app naar de achtergrond gaat; de Android-app roept dit ook zelf aan. */
function stilte(weg) { slaapt = weg; try { if (audio) weg ? audio.suspend() : audio.resume(); } catch (e) { /* mag ontbreken */ } sfeer(); }
document.addEventListener('visibilitychange', () => stilte(document.hidden));
