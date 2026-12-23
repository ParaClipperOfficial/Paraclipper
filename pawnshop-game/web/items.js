// Alle spullen in de game. svg = tekening in een vlak van 100 x 100.
const CATS = {
  spul: { n: 'Dagelijks', repair: 10 }, elektro: { n: 'Elektronica', repair: 20 }, muziek: { n: 'Muziek', repair: 35 },
  sieraad: { n: 'Sieraden', repair: 40 }, antiek: { n: 'Antiek', repair: 35 }, kunst: { n: 'Kunst', repair: 60 },
  artefact: { n: 'Artefacten', repair: 120 }
};
const ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pt = (d, c) => `<path d="${d}" fill="${c}"/>`;
const ci = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const re = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const el = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const ITEMS = {
  fiets: { n: 'Stadsfiets', cat: 'spul', base: 160, fake: 0, svg:
    [24, 76].map(x => `<circle cx="${x}" cy="68" r="19" fill="none" stroke="#22292b" stroke-width="5"/>` + ln(`M${x - 17} 68H${x + 17}M${x} 51V85`, '#9fb0b0', 1.2)).join('') + ln('M24 68L40 40H68L48 68H24M48 68L36 32M76 68L66 30', '#d8452f', 5) + ln('M29 31H43', '#22292b', 6) + ln('M66 30H56M66 30L74 27', '#22292b', 4) + ci(48, 68, 6, '#8d9a9a') },
  gereedschap: { n: 'Gereedschapskist', cat: 'spul', base: 85, fake: 0, svg:
    ln('M34 40V26H66V40', '#2b2f33', 6) + re(12, 40, 76, 46, '#c93b2c', 5) + re(12, 40, 76, 14, '#e85a44', 5) + re(12, 76, 76, 10, '#9c2a20', 5) + re(42, 48, 16, 13, '#e9d9a3', 2) + re(47, 52, 6, 6, '#6b5a2c') },
  skateboard: { n: 'Skateboard', cat: 'spul', base: 70, fake: 0, svg:
    pt('M6 48Q8 42 16 46Q22 54 34 54H66Q78 54 84 46Q92 42 94 48Q90 64 74 64H26Q10 64 6 48Z', '#2f8f8a') + pt('M9 52Q14 62 26 62H74Q86 62 91 52Q88 64 74 66H26Q12 64 9 52Z', '#d9a35b') + re(26, 64, 10, 6, '#8d9a9a') + re(64, 64, 10, 6, '#8d9a9a') + ci(31, 75, 8, '#f3e6c4') + ci(69, 75, 8, '#f3e6c4') + ci(31, 75, 3, '#8d9a9a') + ci(69, 75, 3, '#8d9a9a') },
  koffiemolen: { n: 'Koffiemolen', cat: 'spul', base: 75, fake: 0, svg:
    re(24, 50, 52, 38, '#8a4f2a', 3) + re(60, 50, 16, 38, '#6d3b1e', 3) + re(32, 62, 32, 17, '#a9683c', 2) + ci(48, 70, 3, '#f0c95a') + pt('M28 50Q30 26 50 26Q70 26 72 50Z', '#c8862e') + pt('M56 27Q72 30 72 50H60Z', '#a0651d') + ln('M50 26V16H82', '#44505a', 5) + ci(82, 13, 7, '#8a3a22') },
  console: { n: 'Spelcomputer', cat: 'elektro', base: 150, fake: .04, svg:
    re(8, 28, 84, 30, '#b9bfc4', 5) + re(8, 46, 84, 12, '#8b9298', 4) + re(20, 33, 42, 7, '#4a5056', 2) + re(70, 34, 13, 5, '#d8452f', 2) + re(18, 64, 50, 22, '#3a4046', 11) + ln('M30 70V80M25 75H35', '#dfe4e6', 4) + ci(53, 77, 4, '#d8452f') + ci(61, 72, 4, '#f0b93a') + ln('M68 74Q84 78 80 58', '#3a4046', 3) },
  camera: { n: 'Analoge camera', cat: 'elektro', base: 270, fake: .06, svg:
    re(32, 22, 36, 18, '#c4cacc', 4) + re(10, 34, 80, 48, '#2c3236', 6) + re(10, 34, 80, 12, '#c4cacc', 5) + re(16, 27, 12, 8, '#8f989b', 2) + ci(50, 60, 21, '#596267') + ci(50, 60, 16, '#161b1e') + ci(50, 60, 10, '#315d74') + ci(45, 55, 4, '#bfe3ec') + re(74, 37, 10, 6, '#d8452f', 1) },
  koptelefoon: { n: 'Studiokoptelefoon', cat: 'elektro', base: 120, fake: .12, svg:
    ln('M20 62V48Q20 18 50 18Q80 18 80 48V62', '#30383d', 8) + ln('M30 28Q50 12 70 28', '#6c777d', 4) + re(10, 50, 20, 34, '#d8452f', 9) + re(70, 50, 20, 34, '#b43424', 9) + re(24, 52, 10, 30, '#22282c', 5) + re(66, 52, 10, 30, '#22282c', 5) },
  gettoblaster: { n: 'Gettoblaster', cat: 'elektro', base: 190, fake: 0, svg:
    ln('M22 32V18H78V32', '#59646a', 6) + re(4, 32, 92, 52, '#c9ced0', 5) + re(4, 72, 92, 12, '#9ba4a7', 5) + [24, 76].map(x => ci(x, 60, 17, '#2a3034') + ci(x, 60, 11, '#4c565c') + ci(x, 60, 4, '#c9ced0')).join('') + re(42, 48, 16, 18, '#2a3034', 2) + re(42, 36, 34, 6, '#e8b23a', 1) + ci(14, 39, 3, '#d8452f') + ci(24, 39, 3, '#2a3034') },
  gitaar: { n: 'Akoestische gitaar', cat: 'muziek', base: 420, fake: .08, svg:
    '<g transform="rotate(38 50 50)">' + re(46, -4, 8, 54, '#4b2817') + re(43, -10, 14, 14, '#33190d', 2) + pt('M50 40C66 38 68 52 63 58C76 66 74 94 50 94C26 94 24 66 37 58C32 52 34 38 50 40Z', '#d98c3a') + pt('M50 94C74 94 76 66 63 58C68 52 66 38 52 40C62 60 66 84 50 94Z', '#b86c25') + ci(50, 62, 8, '#33190d') + re(40, 78, 20, 4, '#33190d', 1) + ln('M48 0V79M52 0V79', '#f4e9cf', .9) + '</g>' },
  viool: { n: 'Viool', cat: 'muziek', base: 900, fake: .2, svg:
    '<g transform="rotate(28 50 50)">' + re(47, 2, 6, 42, '#24130b') + ci(50, 4, 5, '#5d2712') + pt('M50 36C68 34 68 48 60 54Q57 60 62 66C72 76 66 96 50 96C34 96 28 76 38 66Q43 60 40 54C32 48 32 34 50 36Z', '#a6431d') + pt('M50 96C66 96 72 76 62 66Q57 60 60 54C68 48 68 34 52 36C60 56 58 84 50 96Z', '#7d2c10') + ln('M42 60Q38 66 43 74M58 60Q62 66 57 74', '#24130b', 2) + re(46, 78, 8, 14, '#24130b', 2) + ln('M49 8V80M51 8V80', '#f4e9cf', .8) + '</g>' + ln('M84 12L60 92', '#d9a35b', 2.5) },
  trompet: { n: 'Trompet', cat: 'muziek', base: 310, fake: .04, svg:
    ln('M8 42H76', '#e0a52e', 6) + pt('M70 40Q84 38 94 22V64Q84 48 70 46Z', '#f2c14b') + pt('M70 44Q84 48 94 64V44Z', '#c1861c') + `<rect x="28" y="42" width="40" height="24" rx="12" fill="none" stroke="#c1861c" stroke-width="5"/>` + [38, 48, 58].map(x => re(x - 3.5, 32, 7, 38, '#f2c14b', 2) + re(x - 4, 25, 8, 5, '#f4efe0', 2)).join('') + re(4, 37, 6, 10, '#c1861c', 2) },
  platenspeler: { n: 'Platenspeler', cat: 'muziek', base: 200, fake: 0, svg:
    re(8, 30, 84, 50, '#9a5a30', 4) + re(8, 70, 84, 12, '#6f3c1c', 4) + el(42, 51, 28, 18, '#1b1f22') + el(42, 51, 20, 12.5, '#2d3337') + el(42, 51, 9, 6, '#d8452f') + el(42, 51, 1.6, 1.2, '#fff') + ln('M80 38V54L58 60', '#d5dadb', 3.5) + ci(80, 38, 5, '#d5dadb') + ci(82, 65, 3, '#e8b23a') },
  ring: { n: 'Gouden ring', cat: 'sieraad', base: 260, fake: .25, svg:
    '<ellipse cx="50" cy="64" rx="25" ry="24" fill="none" stroke="#e5ab30" stroke-width="8"/>' + ln('M29 54Q35 43 46 41', '#ffe08a', 3) + pt('M50 40L34 24L41 14H59L66 24Z', '#d33f4f') + pt('M41 14L44 24H34ZM59 14L56 24H66Z', '#f08793') + pt('M44 24H56L50 40Z', '#a92638') },
  parels: { n: 'Parelketting', cat: 'sieraad', base: 330, fake: .28, svg:
    Array.from({ length: 21 }, (_, i) => { const a = Math.PI * (-.08 + i * 1.16 / 20), x = 50 + Math.cos(a) * 38, y = 28 + Math.sin(a) * 50, r = 3.6 + 2.6 * Math.sin(Math.max(0, a)); return ci(x.toFixed(1), y.toFixed(1), r.toFixed(1), '#efe4d2') + ci((x - 1.4).toFixed(1), (y - 1.4).toFixed(1), (r * .4).toFixed(1), '#fff'); }).join('') + re(46, 82, 8, 9, '#e5ab30', 3) },
  zakhorloge: { n: 'Zakhorloge', cat: 'sieraad', base: 390, fake: .16, svg:
    ln('M50 24Q64 2 88 16Q96 26 84 34', '#c98e22', 3.5) + re(45, 20, 10, 10, '#c98e22', 2) + ci(50, 60, 32, '#c98e22') + ci(50, 60, 28, '#f0be4e') + ci(50, 60, 24, '#fbf5e4') + Array.from({ length: 12 }, (_, i) => `<rect x="49" y="38" width="2" height="5" fill="#2a2320" transform="rotate(${i * 30} 50 60)"/>`).join('') + ln('M50 60V44M50 60L61 66', '#2a2320', 2.6) + ci(50, 60, 2.6, '#d8452f') },
  broche: { n: 'Diamanten broche', cat: 'sieraad', base: 1150, fake: .26, svg:
    Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45} 50 50)">` + pt('M50 38Q38 22 50 8Q62 22 50 38Z', '#dfb04a') + pt('M50 34Q43 23 50 13Q57 23 50 34Z', '#c9eef4') + pt('M50 34Q57 23 50 13Z', '#86c9d6') + '</g>').join('') + ci(50, 50, 14, '#dfb04a') + ci(50, 50, 10, '#eafafd') + pt('M50 40L58 50L50 60Z', '#9fd8e4') },
  typemachine: { n: 'Typemachine', cat: 'antiek', base: 230, fake: 0, svg:
    re(28, 8, 44, 34, '#f8f1de', 1) + ln('M34 17H64M34 24H58', '#a79f8b', 2) + re(12, 34, 76, 10, '#20272a', 5) + pt('M20 44H80L92 84H8Z', '#2e6b62') + pt('M14 72H88L92 84H8Z', '#1d4a44') + [54, 63, 72].map((y, r) => Array.from({ length: 8 }, (_, i) => ci(25 + i * 7.2 - r * 1.5 + (r === 1 ? 2 : 0), y, 2.8, '#f4ead0')).join('')).join('') + re(34, 78, 32, 3, '#f4ead0', 1) },
  klok: { n: 'Pendule', cat: 'antiek', base: 560, fake: .12, svg:
    pt('M18 88V44Q18 10 50 10Q82 10 82 44V88Z', '#7a3f20') + pt('M66 14Q82 22 82 44V88H70V44Q70 24 60 11Z', '#5b2b13') + re(12, 86, 76, 8, '#4a210d', 2) + ci(50, 42, 22, '#dfac44') + ci(50, 42, 18, '#fbf5e4') + ln('M50 42V29M50 42L59 46', '#2a2320', 2.8) + re(38, 68, 24, 16, '#2b140a', 2) + ci(50, 77, 5, '#f0be4e') + re(49, 68, 2, 6, '#f0be4e') },
  theepot: { n: 'Zilveren theepot', cat: 'antiek', base: 350, fake: .2, svg:
    ln('M74 44Q96 40 90 60Q86 72 72 72', '#6d7c80', 6) + pt('M28 60Q14 56 8 34L18 32Q22 46 34 46Z', '#aebcbf') + pt('M24 58Q24 34 50 34Q76 34 76 58Q76 82 50 82Q24 82 24 58Z', '#cfdadb') + pt('M64 37Q76 44 76 58Q76 82 50 82Q70 70 64 37Z', '#97a8ac') + el(50, 35, 20, 5, '#e9f0f0') + ci(50, 26, 5, '#8a5a34') + re(36, 82, 28, 6, '#97a8ac', 2) + ln('M33 50Q34 42 42 41', '#fff', 3) },
  olielamp: { n: 'Olielamp', cat: 'antiek', base: 135, fake: .05, svg:
    pt('M40 12H60Q58 30 66 42Q68 54 58 58H42Q32 54 34 42Q42 30 40 12Z', '#d9eee9') + pt('M50 28Q60 42 50 54Q40 42 50 28Z', '#f6a02c') + pt('M50 38Q55 46 50 54Q45 46 50 38Z', '#ffe890') + re(38, 57, 24, 7, '#b4781f', 2) + pt('M30 76Q32 64 50 64Q68 64 70 76L64 84H36Z', '#d99a35') + pt('M56 64Q68 66 70 76L64 84H52Z', '#a66a18') + re(28, 84, 44, 7, '#a66a18', 3) },
  schilderij: { n: 'Landschap in olieverf', cat: 'kunst', base: 680, fake: .24, svg:
    re(6, 14, 88, 72, '#c08a2b', 2) + re(10, 18, 80, 64, '#e6b750', 1) + re(16, 24, 68, 52, '#f2c79a') + ci(62, 40, 7, '#fff0c2') + pt('M16 52Q34 38 50 50T84 46V76H16Z', '#5f8f86') + pt('M16 62Q40 52 84 62V76H16Z', '#3c6350') + ln('M32 62V46', '#4e2b18', 4) + ln('M25 40L39 52M39 40L25 52', '#f8f1de', 2.5) + pt('M52 76Q62 66 58 60H64Q72 68 70 76Z', '#a8d2d6') },
  vaas: { n: 'Delfts blauwe vaas', cat: 'kunst', base: 490, fake: .26, svg:
    pt('M40 10H60L57 26Q78 36 76 58Q74 80 60 90H40Q26 80 24 58Q22 36 43 26Z', '#f3f6f4') + pt('M60 10L57 26Q78 36 76 58Q74 80 60 90H52Q68 62 52 26L54 10Z', '#cbd9dd') + ln('M41 20H59M27 46Q50 54 73 46M31 76Q50 82 69 76', '#2556a5', 3) + ci(50, 63, 5, '#2556a5') + [0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="54.5" rx="3" ry="4.5" fill="#4d7cc4" transform="rotate(${a} 50 63)"/>`).join('') },
  beeld: { n: 'Bronzen paardje', cat: 'kunst', base: 780, fake: .16, svg:
    pt('M20 54Q24 40 44 42L58 40L64 18L70 12L73 18L86 28L82 34L73 33Q76 48 72 56L76 78H69L63 60H42L36 78H29L30 60Q22 60 20 54Z', '#8c6a34') + pt('M42 60H63Q74 50 73 33Q64 50 24 50L20 54Q22 60 30 60Z', '#654819') + ln('M20 50Q10 54 13 70', '#654819', 5) + ln('M62 22Q54 30 54 40', '#54390f', 4) + ci(74, 23, 1.5, '#241703') + re(16, 78, 68, 12, '#2b3433', 2) },
  affiche: { n: 'Circusaffiche', cat: 'kunst', base: 170, fake: .15, svg:
    re(20, 6, 60, 88, '#f3dfae', 1) + re(24, 10, 52, 80, '#cf3d2c') + pt('M50 18L72 46H28Z', '#f6e6bd') + pt('M50 18L57 46H43ZM50 18L72 46H64ZM50 18L28 46H36Z', '#21645f') + ln('M50 18V11', '#f6e6bd', 2) + re(30, 46, 40, 20, '#f6e6bd') + pt('M44 66V54Q50 48 56 54V66Z', '#2c1a14') + re(30, 72, 40, 6, '#f0b93a') + re(36, 81, 28, 4, '#f6e6bd') },
  munt: { n: 'Romeinse munt', cat: 'artefact', base: 540, fake: .28, svg:
    pt('M50 12Q74 11 85 32Q94 52 82 72Q68 91 46 87Q22 84 14 62Q8 38 24 22Q35 13 50 12Z', '#a8803a') + pt('M50 17Q71 17 80 35Q87 52 77 68Q65 84 47 82Q27 79 19 61Q14 40 28 26Q38 17 50 17Z', '#d1a653') + pt('M38 72Q42 62 40 56Q34 50 38 36Q46 24 58 32Q62 38 61 44L66 51L61 53Q62 62 54 62Q54 68 62 72Z', '#8a6424') + ln('M36 40Q42 28 58 32', '#6d7f3a', 4) + Array.from({ length: 14 }, (_, i) => `<circle cx="50" cy="20.5" r="1.3" fill="#8a6424" transform="rotate(${i * 25.7} 49 50)"/>`).join('') },
  scarabee: { n: 'Egyptische scarabee', cat: 'artefact', base: 1650, fake: .3, svg:
    ln('M28 42L12 30M25 58H8M30 72L16 86M72 42L88 30M75 58H92M70 72L84 86', '#c8932d', 5) + el(50, 58, 28, 32, '#17837f') + pt('M50 28Q78 32 78 58Q78 88 50 90Z', '#0f5f61') + pt('M26 42Q50 26 74 42Q66 50 50 50Q34 50 26 42Z', '#e0ab3b') + ln('M50 50V90', '#e0ab3b', 3) + pt('M36 32Q38 14 50 14Q62 14 64 32Q50 26 36 32Z', '#17837f') + ci(50, 13, 7, '#d8452f') + ln('M34 60Q36 74 42 80', '#5fc4b8', 3) },
  masker: { n: 'Samoeraimasker', cat: 'artefact', base: 2200, fake: .24, svg:
    pt('M50 24L16 6Q18 26 34 32ZM50 24L84 6Q82 26 66 32Z', '#e5b13d') + pt('M20 32Q50 14 80 32L76 66Q68 88 50 92Q32 88 24 66Z', '#a82a24') + pt('M56 22Q70 24 80 32L76 66Q68 88 50 92Q66 62 56 22Z', '#7a1917') + pt('M28 44L46 50Q42 58 32 54ZM72 44L54 50Q58 58 68 54Z', '#170d0c') + ln('M27 39L45 45M73 39L55 45', '#f4ead0', 3) + pt('M50 50L57 64H43Z', '#c8443a') + pt('M34 70Q50 64 66 70L60 80H40Z', '#170d0c') + pt('M38 70L41 78L44 69ZM62 70L59 78L56 69Z', '#f4ead0') },
  helm: { n: 'Vikinghelm', cat: 'artefact', base: 2900, fake: .26, svg:
    pt('M18 60Q18 16 50 14Q82 16 82 60Z', '#8d9b9c') + pt('M58 15Q82 20 82 60H64Q68 34 58 15Z', '#63716f') + re(45, 12, 10, 48, '#c4933b') + re(14, 54, 72, 12, '#c4933b', 2) + [22, 36, 64, 78].map(x => ci(x, 60, 2.4, '#6b4a14')).join('') + pt('M44 64H56L54 90H46Z', '#a87827') + `<ellipse cx="33" cy="72" rx="11" ry="9" fill="none" stroke="#c4933b" stroke-width="5"/><ellipse cx="67" cy="72" rx="11" ry="9" fill="none" stroke="#c4933b" stroke-width="5"/>` + ln('M28 40Q30 28 38 24', '#d9e2e0', 3) }
};
Object.assign(ITEMS, {
  sneakers: { n: 'Limited sneakers', cat: 'spul', base: 290, fake: .3, svg:
    pt('M8 44Q20 50 32 34L58 54Q78 58 92 64V74H8Z', '#ff5a4f') + pt('M32 34L58 54L48 60L22 44Z', '#fff3d6') + ln('M34 44L42 38M41 50L49 44M48 55L56 50', '#1c1230', 3) + pt('M8 74H92Q94 84 86 84H14Q6 84 8 74Z', '#fff') + pt('M60 56Q78 58 92 64V74H56Z', '#ffd23f') + ln('M16 60Q34 70 50 62', '#2ec4a6', 5) },
  step: { n: 'Elektrische step', cat: 'spul', base: 340, fake: .05, svg:
    ln('M74 74L62 16M52 18H74', '#3b3550', 6) + ln('M66 36L70 56', '#2ec4a6', 5) + pt('M16 66H72L76 76H12Z', '#2ec4a6') + ci(20, 80, 10, '#2b2440') + ci(78, 80, 10, '#2b2440') + ci(20, 80, 4, '#cfd6e6') + ci(78, 80, 4, '#cfd6e6') + ci(64, 24, 5, '#ffd23f') },
  lavalamp: { n: 'Lavalamp', cat: 'spul', base: 95, fake: 0, svg:
    pt('M38 14H62L70 62H30Z', '#ff8a3d') + pt('M40 58Q36 44 48 46Q62 50 60 62H38Z', '#ff3d7f') + ci(52, 34, 7, '#ff3d7f') + ci(46, 21, 4, '#ff3d7f') + re(38, 6, 24, 10, '#cfd6e6', 3) + pt('M30 62H70L62 78L72 94H28L38 78Z', '#cfd6e6') + pt('M56 62H70L62 78L72 94H58L52 78Z', '#98a3bd') },
  shirt: { n: 'Gesigneerd voetbalshirt', cat: 'spul', base: 380, fake: .32, svg:
    pt('M34 12Q50 24 66 12L94 28L84 48L74 42V90H26V42L16 48L6 28Z', '#ff7a2f') + pt('M66 12L94 28L84 48L74 42V90H60Z', '#e05a14') + ln('M38 16Q50 28 62 16', '#fff', 4) + `<path d="M42 44H58L49 72" fill="none" stroke="#fff" stroke-width="6"/>` + ln('M32 80Q40 70 44 80T56 78T70 76', '#1c1230', 2.5) },
  telefoon: { n: 'Smartphone', cat: 'elektro', base: 420, fake: .16, svg:
    re(26, 6, 48, 88, '#2b2440', 9) + re(31, 12, 38, 76, '#3fb8ff', 5) + pt('M31 60Q50 40 69 62V83Q69 88 64 88H36Q31 88 31 83Z', '#ff5a8a') + ci(56, 30, 8, '#ffe27a') + re(43, 14, 14, 4, '#2b2440', 2) + ln('M36 78L50 20', '#ffffff66', 5) },
  drone: { n: 'Cameradrone', cat: 'elektro', base: 520, fake: .04, svg:
    ln('M18 34L42 50M82 34L58 50M18 76L42 58M82 76L58 58', '#59617a', 6) + [[18, 32], [82, 32], [18, 76], [82, 76]].map(a => el(a[0], a[1], 16, 5, '#9fe3ff') + ci(a[0], a[1], 4, '#2b2440')).join('') + re(34, 40, 32, 28, '#f1f4fb', 10) + re(34, 56, 32, 12, '#c3cbdc', 6) + ci(50, 60, 8, '#2b2440') + ci(50, 60, 3.5, '#ff5a4f') },
  handheld: { n: 'Zakspelcomputer', cat: 'elektro', base: 130, fake: .06, svg:
    re(24, 6, 52, 88, '#ffd23f', 8) + re(64, 6, 12, 88, '#e0a81a', 6) + re(31, 14, 38, 32, '#3b3550', 4) + re(36, 18, 28, 24, '#a9d86e', 1) + re(42, 32, 6, 6, '#37621f') + re(48, 26, 6, 12, '#37621f') + ln('M38 56V68M32 62H44', '#3b3550', 5) + ci(58, 65, 5, '#ff3d7f') + ci(67, 58, 5, '#ff3d7f') + ln('M42 82H48M53 82H59', '#3b3550', 3) },
  vrbril: { n: 'VR-bril', cat: 'elektro', base: 360, fake: .05, svg:
    ln('M16 50Q12 18 50 16Q88 18 84 50', '#59617a', 7) + pt('M12 42Q12 34 22 34H78Q88 34 88 42V66Q88 78 76 78H64Q56 78 50 68Q44 78 36 78H24Q12 78 12 66Z', '#f1f4fb') + pt('M12 60Q30 70 88 58V66Q88 78 76 78H64Q56 78 50 68Q44 78 36 78H24Q12 78 12 66Z', '#c3cbdc') + re(20, 42, 60, 18, '#2b2440', 8) + ln('M27 51H40M60 51H73', '#2ec4a6', 5) },
  robot: { n: 'Blikken speelgoedrobot', cat: 'elektro', base: 310, fake: .18, svg:
    ln('M50 14V6', '#59617a', 4) + ci(50, 6, 4, '#ff5a4f') + re(32, 12, 36, 26, '#3fb8ff', 5) + ci(42, 24, 6, '#fff') + ci(58, 24, 6, '#fff') + ci(42, 24, 2.6, '#1c1230') + ci(58, 24, 2.6, '#1c1230') + re(40, 32, 20, 3, '#1c1230') + re(26, 40, 48, 34, '#ff5a4f', 5) + re(60, 40, 14, 34, '#cf3a35', 5) + ci(42, 54, 8, '#ffd23f') + ln('M42 54L46 49', '#1c1230', 2.5) + ln('M20 44V64M80 44V64', '#3fb8ff', 8) + re(30, 74, 14, 18, '#59617a', 3) + re(56, 74, 14, 18, '#59617a', 3) },
  egitaar: { n: 'Elektrische gitaar', cat: 'muziek', base: 780, fake: .2, svg:
    '<g transform="rotate(35 50 50)">' + re(46, -6, 8, 58, '#e8b678') + pt('M42 -16H56L58 -4H43Z', '#2b2440') + pt('M30 48Q28 36 40 42Q46 48 54 48Q66 36 70 46Q72 56 66 64Q78 92 50 94Q22 92 34 64Q28 56 30 48Z', '#ff3d6e') + pt('M58 47Q66 36 70 46Q72 56 66 64Q78 92 50 94Q68 78 58 47Z', '#c41f4e') + pt('M40 58H60L62 84Q50 90 40 80Z', '#fff3d6') + re(42, 62, 16, 4, '#2b2440', 1) + re(42, 71, 16, 4, '#2b2440', 1) + re(43, 80, 14, 4, '#98a3bd', 1) + '</g>' },
  synth: { n: 'Synthesizer', cat: 'muziek', base: 640, fake: .05, svg:
    pt('M8 30H92L96 78H4Z', '#3b3550') + pt('M5 66H95L96 78H4Z', '#241b38') + re(14, 58, 72, 16, '#fff', 1) + Array.from({ length: 9 }, (_, i) => re(20 + i * 7.4, 58, 3.6, 9, '#1c1230')).join('') + [18, 29, 40].map((x, i) => ci(x, 42, 4.5, ['#ff5a4f', '#ffd23f', '#2ec4a6'][i])).join('') + re(50, 36, 34, 13, '#8ff0d4', 2) + ln('M53 44Q57 34 61 43T69 42T80 42', '#1a6b5a', 2.5) },
  lp: { n: 'Zeldzame elpee', cat: 'muziek', base: 150, fake: .14, svg:
    ci(62, 50, 32, '#2b2440') + ci(62, 50, 24, '#3b3550') + ci(62, 50, 17, '#2b2440') + re(6, 18, 62, 64, '#ff8a3d', 2) + pt('M6 82L68 30V82Z', '#ff3d7f') + ci(37, 44, 15, '#ffe27a') + ln('M14 74H40', '#fff', 4) },
  accordeon: { n: 'Accordeon', cat: 'muziek', base: 470, fake: .05, svg:
    pt('M34 24L66 20V80L34 76Z', '#fff3d6') + ln('M40 24V76M46 23V77M52 22V78M58 21V79', '#ff5a4f', 3) + re(10, 18, 26, 64, '#d8325a', 6) + re(64, 14, 26, 72, '#d8325a', 6) + re(82, 14, 8, 72, '#a01e40', 4) + Array.from({ length: 6 }, (_, i) => re(68, 20 + i * 10, 14, 7, '#fff', 1)).join('') + [28, 40, 52, 64].map(y => ci(18, y, 3, '#ffd23f') + ci(28, y, 3, '#ffd23f')).join('') },
  ketting: { n: 'Zware gouden ketting', cat: 'sieraad', base: 880, fake: .34, svg:
    Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12), x = 50 + Math.cos(a) * 36, y = 16 + Math.sin(a) * 46; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="4.6" fill="none" stroke="${i % 2 ? '#ffd23f' : '#e39a16'}" stroke-width="4" transform="rotate(${(i / 12 * 180 + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('') + ci(50, 76, 17, '#e39a16') + ci(50, 76, 13, '#ffd23f') + pt('M50 66L53 73L60 73L55 78L57 85L50 81L43 85L45 78L40 73L47 73Z', '#fff3d6') },
  horloge: { n: 'Zwitsers duikhorloge', cat: 'sieraad', base: 1900, fake: .38, svg:
    pt('M36 4H64L68 30H32ZM32 70H68L64 96H36Z', '#98a3bd') + pt('M56 4H64L68 30H56ZM56 70H68L64 96H56Z', '#6d7894') + ln('M35 13H65M34 21H66M34 79H66M35 87H65', '#59617a', 2.5) + ci(50, 50, 29, '#1f5fd0') + ci(50, 50, 22, '#dfe6f3') + ci(50, 50, 19, '#16326e') + Array.from({ length: 12 }, (_, i) => `<circle cx="50" cy="25" r="1.8" fill="#fff" transform="rotate(${i * 30} 50 50)"/>`).join('') + ln('M50 50V37M50 50L60 55', '#fff', 3) + re(78, 46, 6, 8, '#98a3bd', 2) },
  diadeem: { n: 'Prinsessendiadeem', cat: 'sieraad', base: 2400, fake: .28, svg:
    pt('M10 76Q14 48 22 34L34 56L50 14L66 56L78 34Q86 48 90 76Q50 62 10 76Z', '#dfe6f3') + pt('M66 56L78 34Q86 48 90 76Q74 70 60 69Z', '#a9b6d0') + ci(22, 32, 5, '#ff5a8a') + ci(78, 32, 5, '#ff5a8a') + ci(50, 13, 6, '#3fb8ff') + pt('M50 34L58 48L50 60L42 48Z', '#3fb8ff') + pt('M50 34L58 48L50 60Z', '#1f7fd0') + ci(28, 64, 3.5, '#ff5a8a') + ci(72, 64, 3.5, '#ff5a8a') },
  globe: { n: 'Antieke wereldbol', cat: 'antiek', base: 450, fake: .1, svg:
    `<path d="M68 12A40 40 0 1 1 22 74" fill="none" stroke="#c98e22" stroke-width="5"/>` + ci(49, 44, 29, '#3f9fc4') + pt('M30 28Q40 18 50 22Q54 34 42 36Q40 46 32 46Q22 40 30 28ZM56 40Q70 34 74 46Q70 62 60 64Q52 54 56 40Z', '#e8c46a') + pt('M60 17Q78 26 78 44Q78 68 54 73Q72 48 60 17Z', '#1c123026') + re(46, 80, 8, 8, '#8a4f2a') + re(30, 86, 40, 8, '#8a4f2a', 3) },
  telescoop: { n: 'Koperen telescoop', cat: 'antiek', base: 820, fake: .14, svg:
    ln('M50 52L28 92M50 52L72 92M50 52V90', '#8a4f2a', 5) + '<g transform="rotate(-24 50 44)">' + re(6, 36, 24, 14, '#8a5a18', 3) + re(26, 33, 34, 20, '#e0a52e', 3) + re(26, 45, 34, 8, '#b87a1a', 3) + re(56, 29, 36, 28, '#f2c14b', 3) + re(56, 46, 36, 11, '#c98e22', 3) + re(88, 27, 7, 32, '#8a5a18', 2) + '</g>' + ci(50, 52, 6, '#3b3550') },
  sabel: { n: 'Officierssabel', cat: 'antiek', base: 690, fake: .16, svg:
    pt('M14 10Q58 18 72 68L64 72Q48 32 14 10Z', '#dfe6f3') + pt('M14 10Q54 26 68 70L64 72Q48 32 14 10Z', '#98a3bd') + ln('M56 76L80 64', '#f2c14b', 6) + ln('M70 72L82 92', '#3b3550', 8) + `<path d="M80 64Q98 76 84 94" fill="none" stroke="#f2c14b" stroke-width="4"/>` + ci(83, 93, 4, '#f2c14b') },
  grammofoon: { n: 'Grammofoon', cat: 'antiek', base: 930, fake: .1, svg:
    pt('M52 60Q46 46 34 42L30 34Q58 34 60 60Z', '#c98e22') + pt('M6 12Q34 4 46 24Q46 42 22 50Q6 36 6 12Z', '#f2c14b') + pt('M46 24Q46 42 22 50Q32 38 34 12Q42 16 46 24Z', '#c98e22') + el(18, 31, 9, 19, '#8a4f14') + re(22, 66, 60, 24, '#8a4f2a', 3) + re(22, 82, 60, 8, '#6d3b1e', 3) + el(52, 65, 26, 6, '#2b2440') + el(52, 64, 7, 2, '#ff5a4f') + ln('M82 76H94V68', '#59617a', 4) },
  graffiti: { n: 'Graffitidoek', cat: 'kunst', base: 1250, fake: .26, svg:
    re(8, 12, 84, 74, '#fff', 2) + pt('M8 60L40 12H70L30 86H8Z', '#2ec4a6') + pt('M92 30V86H50Z', '#ffd23f') + ln('M24 66V34Q42 26 42 42Q40 50 28 50L44 66', '#ff3d7f', 9) + ln('M58 34Q80 26 74 44Q64 54 58 48M58 32V66', '#1c1230', 7) + ln('M30 72V82M62 70V80M44 70V77', '#ff3d7f', 3) + ci(80, 24, 5, '#ff3d7f') },
  neon: { n: 'Neonflamingo', cat: 'kunst', base: 390, fake: .04, svg:
    re(8, 8, 84, 84, '#2b1c4a', 10) + ln('M44 84V60M56 84V60', '#ffd23f', 4) + ln('M58 60Q30 66 30 48Q44 36 62 42Q74 50 58 60ZM60 42Q42 30 54 18Q66 14 66 26L72 30', '#ff5a9a', 5) + ln('M22 84H78', '#3fe0ff', 4) + ln('M58 58Q36 62 34 50', '#ffc4dd', 1.8) },
  ballonhond: { n: 'Ballonhond van staal', cat: 'kunst', base: 2600, fake: .22, svg:
    [[30, 80, 8, 13], [44, 80, 8, 13], [66, 80, 8, 13], [80, 80, 8, 13]].map((a, i) => el(...a, i % 2 ? '#d11f6a' : '#ff4f96')).join('') + el(56, 58, 26, 12, '#ff4f96') + el(26, 44, 8, 16, '#d11f6a') + el(22, 24, 15, 9, '#ff4f96') + el(36, 14, 6, 11, '#d11f6a') + el(28, 12, 6, 11, '#ff4f96') + el(86, 40, 5, 14, '#ff4f96') + ci(7, 24, 4, '#d11f6a') + ln('M40 54H62M16 21H24', '#ffd3e6', 4) },
  zwaard: { n: 'Vikingzwaard', cat: 'artefact', base: 3200, fake: .24, svg:
    '<g transform="rotate(38 50 50)">' + pt('M43 -10L50 -20L57 -10V62H43Z', '#dfe6f3') + pt('M50 -20L57 -10V62H50Z', '#98a3bd') + ln('M50 0V54', '#59617a', 2) + re(28, 62, 44, 9, '#e0a52e', 4) + re(45, 71, 10, 20, '#7a3020', 2) + ln('M45 76H55M45 82H55', '#e0a52e', 2) + ci(50, 95, 8, '#e0a52e') + ci(50, 95, 3.5, '#ff5a4f') + '</g>' },
  tand: { n: 'Tand van een T. rex', cat: 'artefact', base: 1350, fake: .3, svg:
    pt('M28 22Q50 8 72 22Q78 40 66 62Q56 84 32 94Q44 74 38 54Q26 40 28 22Z', '#f2e2b8') + pt('M60 16Q68 18 72 22Q78 40 66 62Q56 84 32 94Q62 66 60 16Z', '#cda968') + pt('M28 22Q50 8 72 22L74 34Q50 24 27 36Z', '#8a5a34') + ln('M44 44Q48 56 46 66', '#cda968', 3) },
  meteoriet: { n: 'Brok meteoriet', cat: 'artefact', base: 1050, fake: .26, svg:
    pt('M22 30L44 14L70 18L88 42L82 70L58 88L28 80L12 56Z', '#5a5470') + pt('M70 18L88 42L82 70L58 88L62 54Z', '#3b3550') + ci(38, 40, 9, '#3b3550') + ci(56, 66, 7, '#2b2440') + ci(30, 62, 5, '#3b3550') + pt('M50 28L58 34L52 42ZM70 48L76 56L68 60ZM40 72L48 74L42 79Z', '#7dffd6') },
  kaart: { n: 'Piratenkaart', cat: 'artefact', base: 870, fake: .36, svg:
    pt('M8 24Q20 14 34 22T64 20T92 24L90 78Q76 86 62 78T34 80T10 78Z', '#ecc981') + pt('M64 20Q78 16 92 24L90 78Q76 86 62 78Z', '#d4a656') + `<path d="M20 64Q30 40 44 52T66 42" fill="none" stroke="#7a3020" stroke-width="3" stroke-dasharray="6 5"/>` + ln('M66 32L78 44M78 32L66 44', '#e0322c', 5) + pt('M20 38Q28 28 36 36Q34 44 24 44Z', '#5aa87a') + ln('M30 68Q34 64 38 68T46 68', '#3f9fc4', 3) },
  kattenbeeld: { n: 'Kat van de farao', cat: 'artefact', base: 4200, fake: .22, svg:
    pt('M36 8L42 20H58L64 8L68 32Q66 42 60 46Q74 62 72 86H28Q26 62 40 46Q34 42 32 32Z', '#3b3550') + pt('M58 20L64 8L68 32Q66 42 60 46Q74 62 72 86H54Q62 50 58 20Z', '#241b38') + ln('M38 48Q50 56 62 48', '#ffd23f', 6) + ln('M36 56Q50 66 64 56', '#2ec4a6', 4) + ln('M40 30L46 32M60 30L54 32', '#ffd23f', 4) + ci(50, 60, 4, '#ff5a4f') + re(20, 86, 60, 9, '#c98e22', 2) }
});
const INFO = {
  fiets: 'Heeft meer grachten gezien dan jij. Het slot is er nog, de sleutel niet.', gereedschap: 'Vol sleutels, moeren en één raadselachtige lepel.', skateboard: 'Esdoornhout met verse krassen. Knie niet inbegrepen.', koffiemolen: 'Maalt nog steeds. Ruikt naar oma op zondagochtend.',
  sneakers: 'Er zijn er maar 500 van gemaakt. Er lopen er 5.000 rond.', step: 'Haalt 25 per uur. Volgens de vorige eigenaar 60.', lavalamp: 'Al vijftig jaar hypnotiserend. Kijk er niet te lang naar.', shirt: 'Met handtekening van de spits. Of van zijn neefje.',
  console: 'De grijze doos waar een hele generatie blaren van kreeg.', camera: 'Volledig mechanisch. Er zit nog een rolletje in.', koptelefoon: 'Uit een echte studio. De bas voel je in je kiezen.', gettoblaster: 'Acht batterijen, twee cassettes, nul schaamte.',
  telefoon: 'Een paar jaar oud, keurig gewist. Hoop je.', drone: 'Filmt in haarscherp beeld. De buren zijn er niet blij mee.', handheld: 'Geel, onverwoestbaar en verslavend. Blokjes stapelen maar.', vrbril: 'Zet hem op en loop tegen de kast.', robot: 'Opwindbaar blik uit de jaren zestig. Loopt altijd naar links.',
  gitaar: 'Warme klank, kampvuurgeur zit er gratis bij.', viool: 'Binnenin staat een vaag etiket. Italiaans misschien?', trompet: 'Koper met karakter. Je buren kennen hem al.', platenspeler: 'Loopt precies op 33 toeren, met een zacht tikje.', egitaar: 'Knalroze en genadeloos luid. Heeft podia gezien.', synth: 'Elke hit uit 1984 zit ergens onder deze knoppen.', lp: 'Teruggetrokken persing. Verzamelaars worden er zenuwachtig van.', accordeon: 'Ademt zwaar, zingt prachtig. Weegt als een hond.',
  ring: 'Er staat een datum in gegraveerd. Hopelijk is het goed afgelopen.', parels: 'Echte parels voelen ruw langs je tanden. Probeer maar.', zakhorloge: 'Loopt vier minuten achter, al sinds 1911.', broche: 'Acht blaadjes vol diamant. Of heel knap geslepen glas.', ketting: 'Zo zwaar dat je er scheef van loopt.', horloge: 'Waterdicht tot 300 meter. Meestal gedragen op kantoor.', diadeem: 'Gedragen op één bal, daarna spoorloos verdwenen.',
  typemachine: 'De letter E blijft hangen. Er is een roman op geschreven.', klok: 'Slaat elk uur. Ook om vier uur in de nacht.', theepot: 'Zilver met een keurmerk. Kijk goed of het klopt.', olielamp: 'Wrijven helpt niet. Dat heeft iedereen al geprobeerd.', globe: 'Er staan landen op die niet meer bestaan.', telescoop: 'Van een kapitein die de sterren beter kende dan zijn vrouw.', sabel: 'Voor parades. Zegt men.', grammofoon: 'Krakende muziek uit een enorme koperen bloem.',
  schilderij: 'Een molen bij zonsondergang. Linksonder staat iets gekrabbeld.', vaas: 'Delfts blauw. De echte hebben een merkje onderop.', beeld: 'Klein, zwaar en trots. Brons hoort koud aan te voelen.', affiche: 'Het circus kwam in 1926. De leeuw is nooit gevonden.', graffiti: 'Van een kunstenaar die niemand ooit gezien heeft.', neon: 'Zoemt zachtjes en maakt elke kamer een feest.', ballonhond: 'Lijkt van lucht, weegt negentig kilo.',
  munt: 'Een keizer met een grote neus. Gevonden in een akker.', scarabee: 'Beschermt de drager. De vorige drager is overleden.', masker: 'Maakte vijanden bang. Werkt ook bij klanten.', helm: 'Zonder hoorns, dus misschien wel echt.', zwaard: 'Er staat een naam in het staal: Ulfbert, of zoiets.', tand: 'Zesenzestig miljoen jaar oud en nog steeds scherp.', meteoriet: 'Gevallen in een weiland. Gloeit soms een beetje.', kaart: 'X geeft de plek aan. De rest is weggevlekt.', kattenbeeld: 'Vierduizend jaar oud. Volgt je met haar ogen.'
};
/** Eigenschappen die één exemplaar bijzonder maken. Je ontdekt ze pas met de loep. */
const TRAITS = {
  doos: { n: 'Met originele doos', m: 1.3, c: ['spul', 'elektro', 'sieraad'] }, eerste: { n: 'Eerste editie', m: 1.7, c: ['elektro', 'muziek', 'kunst'] },
  sign: { n: 'Gesigneerd', m: 1.9, c: ['muziek', 'kunst'] }, ster: { n: 'Van een beroemdheid', m: 2.3, c: ['spul', 'muziek', 'sieraad'] },
  kleur: { n: 'Zeldzame kleur', m: 1.5, c: ['spul', 'elektro', 'antiek'] }, defect: { n: 'Hapert een beetje', m: .6, c: ['elektro', 'muziek', 'antiek'] },
  naam: { n: 'Naam ingekrast', m: .75, c: ['spul', 'sieraad', 'antiek'] }, adel: { n: 'Uit adellijk bezit', m: 1.8, c: ['sieraad', 'antiek', 'kunst'] },
  papier: { n: 'Met certificaat', m: 1.4, c: ['artefact', 'kunst'] }, vloek: { n: 'Er rust een vloek op', m: 1.6, c: ['artefact'] }, barst: { n: 'Met een barst', m: .65, c: ['artefact', 'kunst', 'antiek'] }
};
const RARE = [{ n: 'Gewoon', c: '#cfd6e6' }, { n: 'Bijzonder', c: '#5cc8ff' }, { n: 'Zeldzaam', c: '#ff7ab0' }, { n: 'Legendarisch', c: '#ffd23f' }];
const rarity = id => { const b = ITEMS[id].base; return b < 200 ? 0 : b < 700 ? 1 : b < 1800 ? 2 : 3; };
/** Dikke inktlijn: tekent alles er eerst iets groter in inkt achter. */
const INK = '#1c1230';
const outline = (s, w = 7) => s.replace(/ class="[^"]*"/g, '').replace(/<(path|circle|rect|ellipse)\b([^>]*?)\/>/g, (m, t, a) => {
  const none = /fill="none"/.test(a), sw = a.match(/stroke-width="([\d.]+)"/);
  a = a.replace(/ (fill|stroke|stroke-width|stroke-linejoin|stroke-dasharray)="[^"]*"/g, '');
  return `<${t}${a} fill="${none ? 'none' : INK}" stroke="${INK}" stroke-width="${(sw ? +sw[1] : 0) + w}" stroke-linejoin="round"/>`;
});
for (const d of Object.values(ITEMS)) d.art = outline(d.svg) + d.svg;
