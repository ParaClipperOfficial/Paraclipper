// Vijftig vaste mensen. Ieder heeft een eigen gezicht aan de toonbank en hetzelfde lichaam in de zaal en op straat.
const layer = (s, w = 9) => outline(s, w) + s;
const SKIN = [['#ffdcc4', '#eebb9c'], ['#f6c7a0', '#dda177'], ['#e0aa7c', '#c08656'], ['#bf8455', '#9a6438'], ['#91593a', '#6f3f25'], ['#663c28', '#472717']];
const HAIR = { zwart: '#241c26', donker: '#43291f', bruin: '#6e4327', kastanje: '#8a4526', rood: '#b8512a', blond: '#d9aa55', lichtblond: '#ecd08a', grijs: '#9d9ba6', wit: '#e4e2e6', paars: '#7d4a9c' };
// naam | m/v | leeftijd (0 jong, 1 volwassen, 2 oud) | huid | kapsel | haarkleur | kleding | kleur | tweede kleur | lengte in cm | bouw | extra's
const folk = r => { const a = r.split('|'); return { name: a[0], man: a[1] === 'm', age: +a[2], skin: SKIN[a[3]], cut: a[4], hair: HAIR[a[5]], wear: a[6], c: a[7], c2: a[8], cm: +a[9], b: +a[10], x: a[11].split('+') }; };
const FOLK = `Bram|m|1|0|kort|bruin|overhemd|#4f7fb8|#3a4560|184|1.05|bril
Fatima|v|1|2|hoofddoek|zwart|jas|#8a5a7c|#3b3350|166|1|tas
Henk|m|2|1|krans|grijs|vest|#6d7d4a|#5a4a3a|176|1.25|snor
Sanne|v|0|0|staart|blond|trui|#e08a9a|#44598a|172|.92|rugzak
Youssef|m|0|2|fade|zwart|sport|#2f3f5c|#23293a|181|1|baard
Ria|v|2|0|krul|wit|jas|#b0455a|#4c4458|160|1.12|bril+tas
Milan|m|0|1|zij|donker|hoodie|#d9b13f|#3d4b6b|178|.94|koptel
Aisha|v|0|4|vlechten|zwart|tshirt|#e8784a|#38507a|169|.96|oorbel
Joop|m|2|0|pet|grijs|jas|#6b6257|#3f3a38|171|1.15|stok
Lotte|v|1|0|bob|rood|jurk|#3f8a78|#2f6a5c|168|.95|bril
Dewi|v|1|2|lang|zwart|overhemd|#f0e6d6|#5b3f52|158|.9|tas
Kees|m|1|1|kaal|bruin|tuinbroek|#4a6a9c|#c7583f|187|1.2|baard
Noor|v|0|1|knot|donker|hoodie|#8f7cc0|#2f3142|165|.92|
Omar|m|1|3|kort|zwart|pak|#33405e|#33405e|182|1.05|baard+bril
Tess|v|0|0|bob|paars|tshirt|#38343f|#5a5a68|170|.93|oorbel
Willem|m|2|0|krans|wit|pak|#6a5a4a|#6a5a4a|179|1.12|bril+snor
Ingrid|v|2|0|bob|grijs|trui|#5a86a8|#e0d8c8|170|1.02|sjaal
Ravi|m|1|3|zij|zwart|overhemd|#7a3f58|#2f3446|174|.98|snor
Greet|v|2|1|knot|wit|jurk|#7a6aa0|#5f5284|157|1.18|bril
Luuk|m|0|0|stekel|blond|streep|#d9544a|#3f5682|186|.92|
Esra|v|1|1|golf|donker|jas|#c89a5a|#2f3038|167|.96|zonnebril
Piet|m|2|1|muts|grijs|trui|#3a5a7a|#4a4238|173|1.2|baard
Romy|v|0|1|staart|kastanje|sport|#e0568a|#2b2b38|173|.9|
Daan|m|1|0|krul|kastanje|hoodie|#5a9a6a|#4c5468|180|1.04|rugzak
Kwame|m|1|5|fade|zwart|tshirt|#f0c24a|#4a5a78|188|1.1|
Mei|v|1|0|lang|zwart|pak|#2f3040|#2f3040|162|.88|bril
Hassan|m|2|2|tulband|wit|jas|#e0d6c4|#8a7a66|175|1.08|baard
Joyce|v|1|5|afro|zwart|jurk|#d98a2f|#b86f1f|171|1.08|oorbel
Sem|m|0|1|pet|bruin|hoodie|#c0483f|#333a4e|177|.93|rugzak
Bep|v|2|0|krul|grijs|vest|#c87a9a|#6a5a6a|155|1.2|tas+stok
Diego|m|1|2|golf|donker|overhemd|#f2ede2|#39506e|179|1|zonnebril
Anouk|v|1|0|golf|lichtblond|jas|#3d5a52|#20242e|176|.92|sjaal
Tariq|m|0|3|krul|zwart|streep|#3a6ab0|#2c2f3c|176|.95|koptel
Marga|v|2|1|zij|rood|overhemd|#4f8a92|#514a5c|164|1.14|bril
Sven|m|1|0|knot|blond|trui|#7a4f3a|#2f3a50|191|1.1|baard
Chantal|v|1|3|bob|zwart|tshirt|#b83f6a|#e8e2d6|167|1.05|oorbel+tas
Rinus|m|2|0|kaal|wit|tuinbroek|#5a7a5a|#d9c9a0|170|1.22|snor+bril
Yara|v|0|4|afro|donker|hoodie|#e6e0f0|#5a78a8|168|.95|
Pim|m|0|0|zij|rood|pak|#7a86a0|#7a86a0|183|.88|bril
Zeynep|v|0|1|hoofddoek|zwart|jurk|#4a9a9a|#2f7070|164|.94|rugzak
Otto|m|2|0|hoed|wit|jas|#3a3f52|#2c2c36|180|1.1|snor+stok
Imani|v|1|5|knot|zwart|pak|#8a3f4a|#8a3f4a|174|.98|oorbel
Niels|m|1|1|stekel|donker|vest|#d9732f|#4a4f3a|185|1.08|baard
Carmen|v|1|2|krul|kastanje|jurk|#c03a44|#96282f|165|1.06|
Theo|m|2|1|zij|wit|trui|#8a3f3a|#5c5a50|177|1|bril+sjaal
Lina|v|0|2|vlechten|donker|streep|#3f9a72|#3a4a72|163|.9|tas
Jamal|m|0|5|vlechten|zwart|jas|#46603a|#22242c|184|.98|oorbel
Wilma|v|2|0|bob|blond|jas|#5a5aa0|#38344a|169|1.15|zonnebril+tas
Ferry|m|1|1|lang|donker|tshirt|#2b2a33|#3c4a63|178|1.06|baard+oorbel
Suus|v|1|0|muts|rood|jas|#d9a03f|#3f5a7a|166|.95|sjaal`.split('\n').map(folk);
const COP = { name: 'Agent Visser', man: true, age: 1, skin: SKIN[1], cut: 'politie', hair: HAIR.bruin, wear: 'politie', c: '#2f5fae', c2: '#1f3560', cm: 186, b: 1.1, x: [] };
const DOUBLES = { 'Baron Bas': 'Otto', 'Mevrouw Vogel': 'Marga', 'Kees Schroot': 'Rinus', 'Tante Truus': 'Bep', 'Dokter Goud': 'Omar', 'Lady Pearl': 'Imani' };
const who = p => p.F ? p.F : p.cop ? COP : crowd().find(f => f.name === p.name) || FOLK.find(f => f.name === (DOUBLES[p.name] || p.name)) || FOLK[(p.seed || 0) % 50];
/** Lichter (n > 0) of donkerder (n < 0) maken van een kleur. */
const tint = (h, n) => !h ? '' : '#' + [1, 3, 5].map(i => { const v = parseInt(h.length === 4 ? h[(i + 1) / 2].repeat(2) : h.slice(i, i + 2), 16); return Math.round(Math.max(0, Math.min(255, n > 0 ? v + (255 - v) * n : v * (1 + n)))).toString(16).padStart(2, '0'); }).join('');

/** Iedereen heeft een nummer: dat hoort bij de beelden kop-<nr> en loop-<nr> (zie render/mensen.py). */
FOLK.forEach((F, i) => F.nr = i); COP.nr = 50;
/** Portret aan de toonbank. mood: 0 boos, 1 gewoon, 2 blij. Het vel heeft vier gezichten: boos, gewoon, blij en knipperend. */
function face(p, mood) {
  const F = who(p), v = (m, c = '') => `<svg x="53.700" y="-10" width="292.700" height="351" viewBox="${m * 392} 0 392 470"${c}><image href="img/kop-${F.nr}.webp" width="1568" height="470"/></svg>`;
  return `<g class="hoofd">${v(mood)}${mood === 1 ? v(3, ' class="knip"') : ''}</g>`;
}
/** Loopvel: 9 x 4 houdingen van 64 x 118. Voeten op 0, kruin op -100. v = van voren, a = van achteren, z = van opzij (kijkt naar rechts). */
const POSE = { z: 28, v: 29, a: 30, kijk: 31, kin: 32, zwaai: 33, om: 35 }, poseBox = n => `${n % 9 * 64} ${Math.floor(n / 9) * 118} 64 118`;
const human = (F, v, n = POSE[v]) => `<rect class="hd" x="-6" y="-100" width="12" height="16" fill="none"/><svg class="lijf" x="-32" y="-111" width="64" height="118" viewBox="${poseBox(n)}"><image href="img/loop-${F.nr}.webp" width="576" height="472"/></svg>`;
