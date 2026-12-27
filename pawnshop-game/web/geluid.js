'use strict';
// Geluid. Alles is een echte opname (zie render/geluid.py en de bronnen in de README).
// De straat van een winkel klinkt buiten helder en binnen gedempt, alsof je door de muur luistert.
/** De makers van de opnames; staat onderaan de speluitleg. */
const KLANKBRON = 'kvgarlic, Falcet, gezortenplotz, stephan, Luftrum, gluckose, Lisa Redfern, felix.blume, SDLx, kiddpark, Vanessa Ezekowitz, Ted John (OpenRCT2), Unknown Horizons, Scratch, LinCity-NG, Simutrans, Flare, SUMO, OpenGameArt, Widelands, Tux Paint, Freesound (FSD50K). CC0, CC BY, CC BY-SA, GPL-2, Artistic. Edited.';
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
const PLEKKEN = ['pand0', 'pand1', 'pand2', 'pand3', 'pand4', 'haven', 'parijs', 'tokio', 'cairo', 'newyork', 'hal', 'nachtland', 'nachtstad', 'nachtcafe', 'nachtzee'];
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
  great: [['kassa', .6], ['munt', .45, 1, .5], ['munt', .4, 1.08, .72], ['munt', .3, .94, .98]], hamer: [['hamer', .8]], schip: [['scheepsbel', .8]], knip: [['tik', .8, .7], ['neer', .8, 1.5, .12], ['deur', .8, .8, .3]], deur: [['deur', .8], ['dicht', .7, 1, .95]]
};
let laatst = {};
function sound(soort) {
  if (muted) return; if (soort === 'bell') return deurbel();
  try { const nu = performance.now(); if (nu - (laatst[soort] || 0) < 90) return; laatst[soort] = nu; for (const [k, v, toon = 1, over = 0] of DOE[soort] || []) speel(k, { v, toon, over }); } catch (e) { /* geen geluid beschikbaar */ }
}

/* ---------- de sfeer van een plek ---------- */
const opKade = () => tab === 'hangar' && inHaven();
/** Elk pand, elke stad en elk gekocht thema heeft een eigen straat. */
const plek = () => opKade() ? 'haven' : S.at !== 'thuis' ? S.at : using('th') !== 'klassiek' && GROND[using('th')] ? using('th') : 'pand' + S.pand;
/* Plekken zonder eigen ondergrond lenen er een; wat er langskomt is wel overal anders. */
const GROND = { pand5: 'pand3', west: 'cairo', jungle: 'pand0', snoep: 'parijs', zee: 'haven', spook: 'pand0', kerst: 'pand3', neon: 'tokio', ruimte: 'hal',
  pand6: 'pand0', pand7: 'hal', pand8: 'haven', pand9: 'pand3', pand10: 'pand2', pand11: 'pand3', pand12: 'pand0', pand13: 'pand0', pand14: 'newyork', londen: 'pand4', berlijn: 'newyork', venetie: 'haven', istanbul: 'cairo', athene: 'parijs', mumbai: 'cairo', sydney: 'haven', rio: 'parijs', lasvegas: 'newyork' }, grond = () => GROND[plek()] || plek();
/** Een doorlopende opname met een eigen volume en demping. */
function lus(naam, uit, v, hz = 20000) {
  const g = audio.createGain(), lp = audio.createBiquadFilter(), o = { naam, g, lp, weg: false }; g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = hz; lp.Q.value = .3; lp.connect(g).connect(sBus);
  klank(naam, uit).then(k => { if (o.weg) return; const s = o.s = audio.createBufferSource(); s.buffer = k.buf; s.loop = true; s.loopEnd = Math.min(k.duur, k.buf.duration); s.connect(lp); s.start(0, uit === 'los' ? 0 : Math.random() * k.duur); g.gain.setTargetAtTime(o.v ?? v, audio.currentTime, .5); }).catch(() => {});
  return o;
}
function zacht(o, v, hz, tc = .3) { const t = audio.currentTime; o.v = v; if (o.s) { o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(v, t, tc); } if (hz) { o.lp.frequency.cancelScheduledValues(t); o.lp.frequency.setTargetAtTime(hz, t, tc / 2); } }
function uitLus(o) { if (!o) return; o.weg = true; const t = audio.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, .25); if (o.s) o.s.stop(t + 1.5); setTimeout(() => o.g.disconnect(), 1800); if (PLEKKEN.includes(o.naam)) for (const k of PLEKKEN) if (klaar[k] && (!straat || k !== straat.naam)) delete klaar[k]; }
const BUITENHZ = 20000, MUURHZ = 620;
/** De opnames van de straat zijn zacht; buiten staan ze harder, de stilste plekken het meest. */
const STRAAT = { pand0: 4.4, pand1: 3.5, pand2: 3.8, pand3: 2.9, pand4: 2.9, parijs: 3, tokio: 2.6, cairo: 3, haven: .8, nachtland: 1.6, nachtstad: 3.6, nachtcafe: 2.6, nachtzee: .9 };
/* De zee ruist door alles heen; binnen hoor je hem nog maar net. */
const BINNEN = { haven: .13 };
/* Niet elke opname is even hard: zo klinkt alles wat langskomt ongeveer gelijk. */
const HARDER = { auto: 1.3, vogel: 1.5, hond: 1.7, eenden: 1.3, toren: 1.8, meeuw: 1.2, hoorn: 1, trein: 2.6, haan: 1.8, paard: 2.8, claxon: 2, fietsbel: 1.5, ting: 2, scheepsbel: 1, deur: 1, kassa: 1, uil: 1.3, huil: 1, kikker: 1.6 };
/* Wat er af en toe langskomt: [opname, hoe vaak, sterkte]. Nooit twee keer hetzelfde achter elkaar, en steeds met een andere pauze. */
const V = (v, n = 1) => [0, 1, 2, 3, 4].map(i => ['vogel' + i, n / 5, v]);
const LANGS_ = {
  pand0: [['auto', 3, .35], ['fietsbel', 1.5, .4], ['hond', .7, .4]], pand1: [['auto', 4, .45], ['fietsbel', 2, .45], ['claxon2', .5, .3]], pand2: [['auto', 4, .4], ['fietsbel', 2.5, .45], ['claxon2', .4, .25]], pand3: [['auto', 4, .5], ['claxon1', .7, .35], ['fietsbel', 1, .4], ['toren', .5, .45]],
  haven: [['meeuw', 3, .5], ['hoorn', 1, .5], ['auto', 1, .3]], parijs: [['auto', 2.5, .4], ...V(.35, 1.5), ['toren', .6, .45]], tokio: [['trein', 1, .5], ['auto', 3, .4]], cairo: [['haan', .7, .5], ['paard', 1.2, .5], ['claxon1', 1, .4], ['hond', .8, .4]], newyork: [['auto', 4, .5], ['claxon1', 1, .45], ['claxon2', .8, .45]],
  pand4: [['auto', 5, .55], ['trein', 1, .45], ['claxon1', .8, .4], ['claxon2', .8, .4], ['fietsbel', 1, .4]], pand5: [['auto', 3.5, .45], ['paard', 1.5, .5], ['toren', .8, .5], ['claxon2', .4, .3]],
  west: [['paard', 3, .55], ['haan', 1, .45], ['hond', 1, .4], ['trein', .6, .4]], jungle: [...V(.55, 4), ['meeuw', .8, .3, .6], ['eenden', .6, .35, .7]], snoep: [['ting', 2.5, .5, 1.2], ...V(.35, 1.5), ['kassa', .5, .25, 1.3]],
  zee: [['meeuw', 2.5, .45], ['scheepsbel', 1, .4], ['hoorn', 1, .4]], spook: [['toren', 1.5, .55, .75], ['hond', 1, .4, .8], ['deur', 1, .5, .6], ['meeuw', .5, .25, .5]], kerst: [['ting', 2, .5, 1.1], ['paard', 1.5, .5], ['toren', 1, .5]],
  neon: [['trein', 1, .5], ['auto', 3, .45, 1.15], ['ting', .8, .4, .7], ['claxon2', .6, .35]], ruimte: [['ting', 2, .5, .5], ['hoorn', .8, .3, .5], ['auto', 1, .35, 1.6]],
  pand6: [...V(.5, 2), ['paard', 1.5, .5], ['haan', 1, .45], ['hond', .7, .4]], pand7: [['trein', 3, .6], ['hoorn', .8, .3, 1.5], ['ting', 1, .4, .9]], pand8: [['meeuw', 3, .5], ['hoorn', 1.5, .5, .8], ['scheepsbel', 1, .4]], pand9: [['auto', 4, .45], ['claxon2', .6, .3], ['paard', 1.2, .45], ['ting', 1, .45, .8], ['toren', .5, .4]],
  pand10: [['auto', 3, .35], ['fietsbel', 2, .4], ['toren', .8, .45], ['ting', .6, .3, .7]], pand11: [['auto', 4, .5], ['claxon1', .7, .35], ['toren', 1, .5], ['munt', 1, .35]], pand12: [['paard', 2.5, .55], ['toren', 1, .5, .8], ['hond', 1, .4, .85], ['hamer', 1, .3, 1.4]], pand13: [['auto', 1.5, .25], ['ting', 1.5, .4, .6], ['toren', .6, .4, 1.2], ['hond', .5, .3]], pand14: [['auto', 5, .5], ['claxon1', 1.2, .4], ['claxon2', 1, .35], ['trein', .7, .4], ['ting', .8, .3]],
  londen: [['toren', 2, .6, .85], ['auto', 3, .45, .92], ['paard', .8, .45], ['claxon2', .7, .35, 1.1]], berlijn: [['trein', 2.5, .5, 1.1], ['auto', 2.5, .45], ['ting', 1.2, .45, 1.3], ['hond', .8, .4]], venetie: [['scheepsbel', 1.5, .4, 1.2], ['toren', 1.5, .5, 1.1], ['meeuw', 1.5, .35], ...V(.35, 1)], istanbul: [['meeuw', 2, .45], ['hoorn', 1.5, .45], ['claxon1', 1, .4], ['paard', .7, .45]], athene: [...V(.45, 2), ['toren', .8, .4, 1.2], ['auto', 1.5, .4], ['haan', .8, .45]],
  mumbai: [['claxon1', 2.5, .4], ['claxon2', 2, .4], ['trein', 1.2, .5], ['haan', .6, .4], ['ting', 1, .4, 1.1]], sydney: [['meeuw', 3, .5, 1.1], ...V(.55, 1.5), ['hoorn', .7, .4, 1.1], ['hond', .8, .45]], rio: [['meeuw', 1, .4], ['auto', 2, .45], ['hond', 1.2, .5], ['claxon1', 1, .4, 1.1], ...V(.5, 1.5)], lasvegas: [['munt', 2.5, .45], ['ting', 1.5, .5, 1.2], ['auto', 3, .45], ['claxon2', 1, .4], ['kassa', 1, .35]]
};
/* Als je dicht bent: elke plek zijn eigen avond. [ondergrond, wat er langskomt]. In Tokio en Las Vegas is het dan juist een stille dag. */
const UIL = (v = .4, n = 1) => ['uil1', 'uil2', 'uil3'].map(k => [k, n / 3, v]), VER = [['hond', 1, .22, .92], ['auto', 1, .2, .95]];
const STILLE_ = {
  pand0: ['nachtstad', [...VER, ...UIL(.25, .6), ['toren', .5, .3]]], pand1: ['nachtcafe', [...VER, ['fietsbel', 1, .3], ['toren', .5, .3]]], pand2: ['nachtstad', [...VER, ['eenden', .7, .25], ['fietsbel', .8, .25], ['toren', .8, .35]]], pand3: ['nachtstad', [...VER, ['toren', 1, .4], ['paard', .4, .3]]], pand4: ['nachtcafe', [...VER, ['trein', 1, .3], ['toren', .5, .3]]], pand5: ['nachtstad', [['paard', 1.2, .35], ['toren', 1, .4], ...UIL(.3, .8)]],
  pand6: ['nachtland', [...UIL(.45, 2), ['kikker', 1.5, .4], ['hond', .7, .25]]], pand7: ['nachtstad', [['trein', 2, .4], ['hoorn', .5, .2, 1.4], ...UIL(.25, .5)]], pand8: ['nachtzee', [['hoorn', 1.5, .4, .7], ['scheepsbel', 1, .3], ['meeuw', .4, .2, .9]]], pand9: ['nachtcafe', [...VER, ['paard', .8, .3], ['toren', .6, .35]]], pand10: ['nachtstad', [['toren', 1.2, .4], ...UIL(.35, 1), ['fietsbel', .5, .25]]], pand11: ['nachtstad', [...VER, ['toren', 1.2, .4]]],
  pand12: ['nachtland', [...UIL(.45, 2), ['huil', .8, .3], ['toren', .8, .4, .8], ['paard', .6, .3]]], pand13: ['nachtland', [...UIL(.45, 2.5), ['ting', .5, .25, .6], ['huil', .3, .2]]], pand14: ['nachtstad', [['auto', 2, .25], ['trein', .8, .3], ['claxon2', .4, .18]]],
  haven: ['nachtzee', [['hoorn', 1.4, .4], ['scheepsbel', 1.4, .35], ['hond', .5, .22]]], parijs: ['nachtcafe', [['toren', 1, .35], ['auto', 1, .2], ['fietsbel', .6, .25], ...UIL(.2, .4)]], cairo: ['nachtland', [['hond', 1.6, .3], ['paard', .7, .3], ['huil', .4, .2], ['claxon1', .3, .15]]], newyork: ['nachtstad', [['auto', 2.5, .3], ['trein', 1, .35], ['claxon1', .6, .2], ['hond', .6, .22]]],
  londen: ['nachtcafe', [['toren', 2, .5, .85], ['auto', 1, .22, .92], ['paard', .4, .25]]], berlijn: ['nachtstad', [['trein', 2, .4, 1.1], ['hond', .8, .25], ['ting', .5, .25, 1.3]]], venetie: ['nachtcafe', [['scheepsbel', 1.4, .3, 1.2], ['toren', 1.2, .4, 1.1], ['hoorn', .4, .2, 1.3]]], istanbul: ['nachtcafe', [['hoorn', 1.5, .35], ['hond', 1, .25], ['meeuw', .5, .2]]], athene: ['nachtland', [...UIL(.45, 2), ['toren', .6, .3, 1.2], ['hond', .7, .22]]],
  mumbai: ['nachtland', [['hond', 1.5, .3], ['trein', 1.4, .4], ['kikker', 1, .35], ['claxon1', .6, .2]]], sydney: ['nachtzee', [['kikker', 1.2, .35, 1.1], ...UIL(.35, 1), ['hoorn', .7, .3, 1.1]]], rio: ['nachtland', [['kikker', 1.8, .4], ['hond', 1, .28], ['auto', .8, .2]]],
  tokio: ['pand0', [...V(.4, 2), ['trein', 1, .35], ['fietsbel', 1.4, .35]]], lasvegas: ['pand0', [...V(.35, 1.5), ['auto', 1.5, .25], ['haan', .5, .3]]],
  west: ['nachtland', [['huil', 1.5, .4], ['paard', 1, .35], ...UIL(.4, 1)]], jungle: ['nachtland', [['kikker', 3, .5], ...UIL(.4, 1.5), ['meeuw', .4, .2, .5]]], snoep: ['nachtstad', [['ting', 2, .35, 1.2], ...UIL(.25, .6)]], zee: ['nachtzee', [['hoorn', 1, .3], ['scheepsbel', 1.4, .35]]], spook: ['nachtland', [['huil', 2, .45], ...UIL(.45, 2), ['toren', 1, .45, .75], ['deur', .7, .35, .6]]], kerst: ['nachtstad', [['ting', 1.6, .35, 1.1], ['toren', 1, .4], ...UIL(.3, .8)]],
  neon: ['tokio', [['trein', 1, .4], ['auto', 1.5, .3, 1.15], ['ting', .6, .3, .7]]], ruimte: ['hal', [['ting', 1.5, .4, .5], ['hoorn', .8, .25, .5]]]
};
/** Dicht en je staat buiten: dan geldt de stille lijst. */
const stilBuiten = () => !isOpen() && tab === 'shop' && (look === 'buiten' || look === 'parkeer');
const NACHTKLANK = new Set(['uil1', 'uil2', 'uil3', 'huil', 'kikker']);
const VOORVAL = new Set(['auto', 'hond', 'eenden', 'toren', 'meeuw', 'hoorn', 'trein', 'haan', 'paard', 'claxon1', 'claxon2', 'fietsbel', ...V(1).map(a => a[0])]);
let voorvalT = 0, vorig = '';
/** Buiten komt er iets voorbij; binnen hoor je heel zacht dat er iemand rondloopt of iets terugzet. */
function voorval(waar, eerste) {
  clearTimeout(voorvalT); if (waar === 'hal' || waar === 'kantoor') return;
  const buiten = waar === 'buiten', wacht = buiten ? eerste ? 1200 + Math.random() * 1800 : stilBuiten() ? 6000 + Math.random() * 9000 : 4000 + Math.random() * 7000 : 12000 + Math.random() * 18000;
  voorvalT = setTimeout(async () => {
    if (muted || home || slaapt || !sNu) return;
    try {
      if (buiten) {
        const L = [...(stilBuiten() ? STILLE_[plek()][1] : LANGS_[plek()]), ...(!stilBuiten() && look === 'parkeer' && LANGS_[plek()].some(a => a[0] === 'auto') ? [['auto', 2, .5]] : [])].filter(a => a[0].replace(/\d/, '') !== vorig); let r = Math.random() * L.reduce((s, a) => s + a[1], 0); const [n, , v, toon = 1] = L.find(a => (r -= a[1]) <= 0) || L[0];
        const toen = sNu; await klank(n, NACHTKLANK.has(n) ? 'nacht' : VOORVAL.has(n) ? 'voorval' : 'los'); if (sNu === toen) { vorig = n.replace(/\d/, ''); speel(n, { v: v * HARDER[vorig] * (.7 + Math.random() * .3), toon: toon * (.95 + Math.random() * .1), kant: n === 'auto' ? 0 : Math.random() * 1.2 - .6 }); }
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
    const kade = opKade(), hal = tab === 'hangar' && !kade || tab === 'veil'; if (tab === 'graaf' && !muted) { const s = straat; straat = null; uitLus(s); for (const k in binnen) uitLus(binnen[k]); binnen = {}; sNu = null; clearTimeout(voorvalT); return; }
    const buiten = kade || tab === 'shop' && (look === 'buiten' || look === 'parkeer');
    // op straat is altijd leven; in een gesloten winkel is niemand, dus daar is het stil
    if (muted || home || slaapt || !hal && !buiten && !isOpen()) { const s = straat; straat = null; uitLus(s); for (const k in binnen) uitLus(binnen[k]); binnen = {}; sNu = null; clearTimeout(voorvalT); return; }
    soundCtx(); losse(); if (!sBus) { sBus = audio.createGain(); sBus.gain.value = .9; sBus.connect(audio.destination); }
    const stil = buiten && stilBuiten(), naam = hal ? 'hal' : stil ? STILLE_[plek()][0] : grond(), waar = hal ? 'hal' : tab !== 'shop' ? 'kantoor' : buiten ? 'buiten' : look === 'zaal' ? 'druk' : 'binnen', nu = (hal ? 'hal' : plek()) + waar + (stil ? 'stil' : '');
    if (nu === sNu) return; sNu = nu; voorval(waar, 1);
    if (!straat || straat.naam !== naam) { const s = straat; straat = lus(naam, naam, 0); uitLus(s); }
    const open = waar === 'buiten' || waar === 'hal'; straat.open = open; zacht(straat, hal ? 1 : open ? (plek() === 'ruimte' ? 1 : STRAAT[naam] || 2.4) : (BINNEN[naam] || .4) * (waar === 'kantoor' ? .5 : 1), open ? BUITENHZ : MUURHZ);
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
