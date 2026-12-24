// De reis naar een andere winkel: met de auto als het dichtbij is, anders met de boot of het vliegtuig. Tikken slaat hem over.
/** Waar een winkel ligt; wat hier niet staat, gaat met het vliegtuig. */
const VERVOER = { 'haven-thuis': 'auto', 'parijs-thuis': 'auto', 'haven-parijs': 'auto', 'cairo-haven': 'boot', 'haven-newyork': 'boot', 'cairo-parijs': 'boot', 'londen-thuis': 'boot', 'berlijn-thuis': 'auto', 'haven-londen': 'boot', 'berlijn-haven': 'auto', 'londen-parijs': 'auto', 'berlijn-parijs': 'auto', 'parijs-venetie': 'auto', 'berlijn-venetie': 'auto', 'athene-venetie': 'boot', 'athene-istanbul': 'boot', 'cairo-istanbul': 'boot', 'athene-cairo': 'boot', 'istanbul-venetie': 'boot' };
const oord = k => STORES[k] || SITES[k], vervoer = (a, b) => SITES[b] ? SITES[b].met : SITES[a] ? SITES[a].met : VERVOER[[a, b].sort().join('-')] || 'vliegtuig';
const REISTEKST = { auto: tl('Met de auto'), boot: tl('Met de boot'), vliegtuig: tl('Met het vliegtuig') };
const REISLUCHT = { thuis: ['#8fc4e8', '#f4e3c4'], haven: ['#86b7d6', '#dfe9ec'], parijs: ['#9ec8ea', '#fbe3cf'], tokio: ['#241a4d', '#b0508f'], cairo: ['#79bfe6', '#ffe2ae'], newyork: ['#28305e', '#e8935e'], londen: ['#9fb4c4', '#e6dccb'], berlijn: ['#96bfe0', '#e6e4dc'], venetie: ['#8fc0e0', '#ffd9b0'], istanbul: ['#6fa0d0', '#ffc890'], athene: ['#5fb0ea', '#f4ecd8'], mumbai: ['#7aa8d0', '#ffc27a'], sydney: ['#5cb8ea', '#e6f2ee'], rio: ['#58b4ea', '#ffe6a8'], lasvegas: ['#1c1240', '#c0407a'], romeins: ['#8fc4e8', '#f4e3c4'], viking: ['#7f9cb4', '#dfe6e4'], jungle: ['#7cc0b0', '#eef0c4'], egypte: ['#79bfe6', '#ffe2ae'], verzonken: ['#2f8fb0', '#cfe9e4'] };
let reisKlaar = null;
function reisBeeld(a, b, v) {
  const lucht = (k, id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${REISLUCHT[k][0]}"/><stop offset="1" stop-color="${REISLUCHT[k][1]}"/></linearGradient>`;
  // de horizon ligt op 300; een skyline is 704 x 483 en staat met zijn voet op de horizon
  const stad = (k, c) => `<g class="${c}"><image mask="url(#rand)" href="img/uit-${k === 'thuis' ? 'stad0' : SITES[k] ? SITES[k].beeld : k}.webp" x="-60" y="${v === 'vliegtuig' ? 96 : 14}" width="520" height="357" preserveAspectRatio="none"/></g>`;
  const wolk = (x, y, s, o = .9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="0" rx="46" ry="15"/><ellipse cx="-18" cy="-10" rx="22" ry="15"/><ellipse cx="12" cy="-15" rx="27" ry="20"/><ellipse cx="34" cy="-5" rx="18" ry="12"/></g>`;
  const wolken = (n, y0, y1, s0, s1, c) => `<g class="${c}" filter="url(#wolkzacht)">${[0, 1].map(d => Array.from({ length: n }, (_, i) => wolk(-600 * d + (i + .5) * 600 / n + (i * 37 % 50) - 25, y0 + (i * 61 % 100) / 100 * (y1 - y0), s0 + (i * 43 % 100) / 100 * (s1 - s0))).join('')).join('')}</g>`;
  const boom = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-26" width="6" height="28" fill="#5a4030"/><circle cy="-44" r="22" fill="#3f7a3c"/><circle cx="-9" cy="-50" r="13" fill="#5a9a4c"/><circle cx="12" cy="-38" r="13" fill="#356a34"/></g>`;
  const twee = (c, w, f) => `<g class="${c}">${[0, 1].map(d => `<g transform="translate(${-w * d} 0)">${f}</g>`).join('')}</g>`;
  const land = { auto: `<rect x="-300" y="300" width="1000" height="60" fill="#7fa45a"/>` + twee('r2', 600, `<path d="M0 304Q75 262 150 300T300 296T450 302T600 304V330H0Z" fill="#6d9450"/>${[40, 150, 235, 390, 520].map((x, i) => boom(x, 336, .55 + i % 3 * .12)).join('')}`) + `<rect x="-300" y="336" width="1000" height="190" fill="#4c4b50"/><rect x="-300" y="336" width="1000" height="5" fill="#d9d3c4"/>` + twee('r1', 600, [0, 100, 200, 300, 400, 500].map(x => `<path d="M${x} 446h52l-8 9h-52Z" fill="#f3ecd9"/>`).join('')) + `<rect x="-300" y="500" width="1000" height="40" fill="#5f8a48"/>`,
    boot: `<rect x="-300" y="300" width="1000" height="260" fill="url(#zeediep)"/>` + twee('r2', 600, [0, 1, 2, 3, 4, 5].map(i => `<path d="M${i * 100} ${316 + i % 3 * 16}q25 -6 50 0" stroke="#d8f1f5" stroke-opacity=".5" stroke-width="2.500" fill="none"/>`).join('')),
    vliegtuig: '' }[v];
  const voor = { auto: twee('r0', 600, [90, 420].map(x => `<g transform="translate(${x} 516)"><rect x="-3" y="-60" width="6" height="62" fill="#d9d4c8"/><rect x="-3" y="-52" width="6" height="8" fill="#c4242a"/></g>`).join('')),
    boot: `<g class="golf">${twee('r1', 600, `<path d="M0 404${Array.from({ length: 12 }, () => 'q12.500 -13 25 0t25 0').join('')}V560H0Z" fill="url(#zeediep)"/><path d="M0 404${Array.from({ length: 12 }, () => 'q12.500 -13 25 0t25 0').join('')}" fill="none" stroke="#e4f6f8" stroke-width="2.500" opacity=".7"/>` + Array.from({ length: 15 }, (_, i) => `<path d="M${i * 40} ${430 + i * 47 % 110}q14 -7 28 0" stroke="#d8f1f5" stroke-opacity=".35" stroke-width="3" fill="none"/>`).join(''))}</g>`, vliegtuig: wolken(3, 330, 470, 1.1, 1.8, 'r0') }[v];
  const ding = { auto: `<ellipse cx="200" cy="467" rx="114" ry="9" fill="#0007" filter="url(#wolkzacht)"/><image class="hobbel" href="img/reis-auto.webp" x="82" y="380" width="236" height="86"/>`, boot: `<image class="dein" href="img/reis-boot.webp" x="74" y="283" width="252" height="131"/>`, vliegtuig: `<image class="zweef" href="img/reis-vliegtuig.webp" x="64" y="208" width="272" height="92"/>` }[v];
  return `<svg viewBox="0 0 400 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${lucht(a, 'rl1')}${lucht(b, 'rl2')}<linearGradient id="zeediep" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5f9fb8"/><stop offset=".5" stop-color="#256a8c"/><stop offset="1" stop-color="#123f58"/></linearGradient><filter id="wolkzacht" x="-.1" y="-.4" width="1.2" height="1.8"><feGaussianBlur stdDeviation="4.5"/></filter><linearGradient id="randv" gradientUnits="userSpaceOnUse" x1="-60" y1="0" x2="460" y2="0"><stop stop-color="#000"/><stop offset=".14" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="rand" maskUnits="userSpaceOnUse" x="-60" y="0" width="520" height="560"><rect x="-60" y="0" width="520" height="560" fill="url(#randv)"/></mask></defs>
    <rect x="-300" y="-200" width="1000" height="1000" fill="url(#rl1)"/><rect class="lucht2" x="-300" y="-200" width="1000" height="1000" fill="url(#rl2)"/>${wolken(4, 40, 150, .5, 1, 'r3')}<g class="grond">${stad(a, 'van')}${stad(b, 'naar')}${v === 'vliegtuig' ? '<rect x="-300" y="378" width="1000" height="400" fill="#6d8f62"/><rect x="-300" y="424" width="1000" height="70" fill="#55545a"/><path d="M-300 459H700" stroke="#f3ecd9" stroke-width="4" stroke-dasharray="34 26"/>' : ''}</g>${land}<g class="ding">${ding}</g>${voor}</svg>`;
}
/** Speelt de reis van a naar b af; klaar als hij voorbij is of als je tikt. */
async function reis(a, b) {
  if (reisKlaar || a === b) return; const v = vervoer(a, b), e = document.createElement('div'); e.id = 'reis'; e.setAttribute('role', 'status');
  e.innerHTML = `<div class="raam ${v}">${reisBeeld(a, b, v)}</div><div class="kaartje"><small>${REISTEKST[v]}</small><b>${esc(oord(a).city)} <i>→</i> ${esc(oord(b).city)}</b><div class="spoor"><u></u></div></div>`;
  let weg, tijden = []; const klaar = new Promise(r => weg = r); reisKlaar = weg; e.addEventListener('click', ev => { ev.stopPropagation(); weg(); }); document.body.append(e);
  await beeldenKlaar(e.innerHTML);
  if (calm) { e.className = 'stil'; tijden.push(setTimeout(weg, 1800)); } else { e.className = 'loopt'; reisGeluid(v); tijden.push(setTimeout(weg, 5200)); }
  await klaar; tijden.forEach(clearTimeout); reisKlaar = null; stilReis(); e.classList.add('uit'); setTimeout(() => e.remove(), calm ? 0 : 300);
}
/* Wind, water of motoren: ruis door een laag filter, met opnames van een auto of een scheepshoorn eroverheen. */
let reisRuis = null;
function reisGeluid(v) {
  if (muted || slaapt) return;
  try {
    soundCtx(); const n = audio.sampleRate * 2, buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0); let q = 0; for (let i = 0; i < n; i++) { q = q * .97 + (Math.random() * 2 - 1) * .03; d[i] = q * 4; }
    for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[n - 4000 + i] * (1 - i / 4000); // zonder tik in de lus
    const s = audio.createBufferSource(), lp = audio.createBiquadFilter(), g = audio.createGain(), t = audio.currentTime; s.buffer = buf; s.loop = true; s.loopEnd = (n - 4000) / audio.sampleRate; lp.type = 'lowpass'; lp.frequency.setValueAtTime(v === 'vliegtuig' ? 240 : 420, t); lp.frequency.linearRampToValueAtTime(v === 'vliegtuig' ? 900 : 500, t + 1.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime({ auto: .1, boot: .09, vliegtuig: .22 }[v], t + .9); g.gain.linearRampToValueAtTime(0, t + 5.2); s.connect(lp).connect(g).connect(audio.destination); s.start(); reisRuis = { s, g };
    const los = (naam, ms, o) => setTimeout(() => reisKlaar && klank(naam, 'voorval').then(() => reisKlaar && speel(naam, o)).catch(() => {}), ms);
    if (v === 'auto') { los('auto', 0, { v: .6 }); los('auto', 2300, { v: .5, toon: 1.08 }); } if (v === 'boot') los('hoorn', 250, { v: .6 });
  } catch (e) { /* geen geluid beschikbaar */ }
}
function stilReis() { if (!reisRuis) return; const { s, g } = reisRuis; reisRuis = null; try { g.gain.cancelScheduledValues(audio.currentTime); g.gain.setTargetAtTime(0, audio.currentTime, .1); s.stop(audio.currentTime + .6); } catch (e) { /* al gestopt */ } }
