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
const who = p => p.F ? p.F : p.cop ? COP : FOLK.find(f => f.name === (DOUBLES[p.name] || p.name)) || FOLK[(p.seed || 0) % 50];
/** Lichter (n > 0) of donkerder (n < 0) maken van een kleur. */
const tint = (h, n) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(Math.max(0, Math.min(255, n > 0 ? v + (255 - v) * n : v * (1 + n)))).toString(16).padStart(2, '0'); }).join('');
const handColor = p => who(p).skin[0];

/** Portret aan de toonbank. mood: 0 boos, 1 gewoon, 2 blij. */
function face(p, mood) {
  const F = who(p), [sk, sd] = F.skin, H = F.hair, hd = tint(H, -.25), c = F.c, cd = tint(c, -.22), has = k => F.x.includes(k), w = F.b, old = F.age === 2, grey = [HAIR.wit, HAIR.grijs].includes(H), bw = F.cut === 'kaal' && !has('baard') ? HAIR.bruin : H;
  const sx = n => +(200 + (n - 200) * w).toFixed(1);
  // haar achter en voor het hoofd
  const back = { lang: pt('M144 124Q138 62 200 62Q262 62 256 124L264 236Q232 246 200 246Q168 246 136 236Z', H), golf: pt('M146 120Q136 60 200 60Q264 60 254 120Q272 142 260 166Q274 194 254 222Q226 232 200 230Q174 232 146 222Q126 194 140 166Q128 142 146 120Z', H), bob: pt('M146 118Q138 60 200 60Q262 60 254 118Q264 160 252 182Q200 194 148 182Q136 160 146 118Z', H), staart: pt('M238 82Q282 86 270 146Q264 188 246 202Q256 150 236 112Z', H), knot: ci(200, 52, 21, H), afro: ci(200, 104, 72, H), krul: F.man ? '' : [[142, 112], [140, 138], [146, 162], [258, 112], [260, 138], [254, 162]].map(a => ci(a[0], a[1], 17, H)).join(''), vlechten: F.man ? '' : [[142, 0], [258, 0]].map(([x]) => [130, 150, 170, 190, 210].map((y, i) => ci(x + (x < 200 ? -1 : 1) * i, y, 11 - i, H)).join('')).join(''), hoofddoek: pt('M138 128Q136 58 200 58Q264 58 262 128Q266 196 250 224H150Q134 196 138 128Z', c === '#8a5a7c' ? '#a7748f' : '#5fb0ac') }[F.cut] || '';
  const top = 'M150 122Q142 66 200 64Q258 66 250 122';
  const scarf = c === '#8a5a7c' ? ['#a7748f', '#8a5a7c'] : ['#5fb0ac', '#428c88'];
  const front = {
    kort: pt(top + 'Q246 100 236 92Q200 100 166 90Q154 100 150 122Z', H), zij: pt(top + 'Q248 100 238 92Q206 102 176 82Q158 98 150 122Z', H), stekel: pt('M150 118Q146 88 158 78L160 62L172 70L180 54L192 66L204 50L214 66L228 56L232 72L244 68L242 82Q254 94 250 118Q244 98 232 92Q200 98 168 92Q156 100 150 118Z', H), fade: pt(top + 'Q248 106 240 94Q200 86 160 94Q152 106 150 122Z', H),
    krul: [[156, 104], [160, 86], [176, 74], [196, 68], [216, 70], [234, 80], [244, 98], [200, 82], [220, 84], [180, 86]].map(a => ci(a[0], a[1], 15, H)).join(''), afro: pt('M150 122Q142 76 200 74Q258 76 250 122Q240 96 200 94Q160 96 150 122Z', H), kaal: '', krans: pt('M150 134Q142 112 152 98Q156 114 155 134ZM250 134Q258 112 248 98Q244 114 245 134Z', H),
    lang: pt('M148 132Q142 64 200 64Q258 64 252 132Q246 96 202 82Q156 96 148 132Z', H), golf: pt('M147 134Q140 62 206 63Q262 66 253 134Q250 102 224 86Q190 104 164 98Q152 110 147 134Z', H), bob: pt('M146 142Q140 62 200 62Q260 62 254 142Q250 112 242 102H160Q150 112 146 142Z', H), staart: pt(top + 'Q240 88 200 86Q160 88 150 122Z', H), knot: pt(top + 'Q240 88 200 86Q160 88 150 122Z', H),
    vlechten: pt(top + 'Q242 90 200 88Q158 90 150 122Z', H) + [172, 186, 200, 214, 228].map(x => ln(`M${x} 88Q${x} 74 ${200 + (x - 200) * .7} 68`, hd, 2.5)).join(''),
    hoofddoek: `<path d="M152 196Q144 82 200 80Q256 82 248 196" fill="none" stroke="${scarf[0]}" stroke-width="18"/>` + `<path d="M160 190Q152 90 200 90Q248 90 240 190" fill="none" stroke="${scarf[1]}" stroke-width="3"/>`,
    pet: pt('M148 104Q146 58 200 56Q254 58 252 104Z', cd) + pt('M146 102Q200 86 254 102Q270 108 262 114Q200 100 138 114Q130 108 146 102Z', tint(c, -.4)), muts: pt('M146 104Q142 48 200 46Q258 48 254 104Z', c === '#3a5a7a' ? '#b8503f' : '#4f8a92') + re(142, 92, 116, 17, c === '#3a5a7a' ? '#983c2f' : '#3a6c74', 7), hoed: pt('M156 92L162 48Q200 36 238 48L244 92Z', '#4a4450') + re(156, 80, 88, 12, '#2b2530') + el(200, 95, 78, 10, '#4a4450'), tulband: pt('M146 108Q134 56 200 48Q266 56 254 108Q228 84 200 84Q172 84 146 108Z', '#f0ede6') + ln('M152 92Q196 84 232 54M250 92Q214 76 172 56', '#c9c2b4', 3.5),
    politie: pt('M144 100Q146 60 200 56Q254 60 256 100Z', '#1f3560') + pt('M140 98Q200 82 260 98L250 112Q200 100 150 112Z', '#121f3c') + pt('M200 66L207 74L204 86H196L193 74Z', '#ffd23f')
  }[F.cut];
  // kleding
  const torso = pt(`M${sx(94)} 340Q${sx(92)} 228 168 210H232Q${sx(308)} 228 ${sx(306)} 340Z`, c) + pt(`M232 210Q${sx(308)} 228 ${sx(306)} 340H${sx(268)}Q266 244 232 210Z`, cd), collar = (a = '#fff', b = '#dfe3ec') => pt('M176 208L200 240L178 256L162 214Z', a) + pt('M224 208L200 240L222 256L238 214Z', b);
  const coat = { overhemd: collar(tint(c, .25), tint(c, .1)) + [262, 288, 314].map(y => ci(200, y, 3, cd)).join('') + ln('M200 242V340', cd, 3), jas: pt('M180 208H220L212 340H188Z', '#f2ece2') + pt('M176 206L190 250L176 340H164L156 214Z', cd) + pt('M224 206L210 250L224 340H236L244 214Z', cd), vest: pt('M178 208H222L216 340H184Z', tint(c, .55)) + ln('M182 214L190 340M218 214L210 340', cd, 4), trui: `<path d="M170 210Q200 238 230 210" fill="none" stroke="${cd}" stroke-width="12"/>`, sport: `<path d="M172 208Q200 232 228 208" fill="none" stroke="${tint(c, .3)}" stroke-width="13"/>` + ln('M200 228V340', '#fff', 3) + ln(`M${sx(126)} 246L${sx(116)} 340M${sx(274)} 246L${sx(284)} 340`, '#fff', 5), hoodie: pt('M160 206Q200 250 240 206L246 226Q200 270 154 226Z', cd) + ln('M188 244V276M212 244V276', '#fff', 3.5), tshirt: `<path d="M172 210Q200 236 228 210" fill="none" stroke="${cd}" stroke-width="6"/>`, jurk: pt('M172 206Q200 252 228 206L222 200H178Z', sk) + `<path d="M170 208Q200 254 230 208" fill="none" stroke="${tint(c, .3)}" stroke-width="4"/>`, pak: pt('M176 206H224L200 268Z', '#fff') + pt('M193 226H207L211 290L200 304L189 290Z', F.man ? '#b8453f' : '#fff') + pt('M174 206L200 270L182 292L154 216Z', cd) + pt('M226 206L200 270L218 292L246 216Z', cd), streep: [238, 262, 286, 310].map(y => ln(`M${sx(116)} ${y}H${sx(284)}`, '#ffffffcc', 7)).join('') + `<path d="M172 210Q200 236 228 210" fill="none" stroke="${cd}" stroke-width="6"/>`, tuinbroek: re(166, 262, 68, 80, F.c2 === '#c7583f' ? '#3b557e' : '#486248', 4) + ln('M172 266L158 218M228 266L242 218', F.c2 === '#c7583f' ? '#3b557e' : '#486248', 13) + ci(170, 268, 4, '#ffd23f') + ci(230, 268, 4, '#ffd23f'), politie: collar('#d8e4ff', '#c0d0f0') + pt('M194 236H206L209 292L200 300L191 292Z', '#121f3c') + pt('M240 262L250 266V278Q240 288 230 278V266Z', '#ffd23f') }[F.wear];
  const extraB = (has('sjaal') ? pt('M158 200Q200 226 242 200L246 224Q200 250 154 224Z', '#e8d9b8') + pt('M212 230L234 226L238 296L214 298Z', '#d6c398') : '') + (has('rugzak') ? ln(`M${sx(146)} 218L${sx(140)} 340M${sx(254)} 218L${sx(260)} 340`, '#4a3a5a', 15) : '') + (has('tas') ? ln(`M${sx(146)} 220L250 340`, '#7a4a2e', 9) : '');
  // gezicht
  const headD = F.man ? 'M150 116Q150 72 200 72Q250 72 250 116L248 154Q242 184 222 196Q200 204 178 196Q158 184 152 154Z' : 'M151 116Q151 72 200 72Q249 72 249 116Q250 160 226 188Q200 208 174 188Q150 160 151 116Z';
  const ey = 134, lid = tint(sd, -.1), eye = x => el(x, ey, 8.5, mood === 2 ? 6 : 7, '#fff') + ci(x, ey + .5, 4.6, ['#4a2f22', '#3f6a8a', '#4f6b45'][(F.cm + F.age) % 3 * (F.skin === SKIN[0] || F.skin === SKIN[1] ? 1 : 0)]) + ci(x, ey + .5, 2.3, INK) + ci(x + 1.6, ey - 1.6, 1.4, '#fff') + `<path d="M${x - 10} ${ey - 1}Q${x} ${ey - (mood === 2 ? 8 : 10)} ${x + 10} ${ey - 1}" fill="none" stroke="${INK}" stroke-width="${F.man ? 2.6 : 3.6}" stroke-linecap="round"/>`;
  const br = grey ? '#8d8a94' : tint(bw, -.1), brow = [['M168 115L191 123', 'M232 115L209 123'], ['M169 119Q180 113 191 118', 'M209 118Q220 113 231 119'], ['M169 115Q180 107 191 114', 'M209 114Q220 107 231 115']][mood], lip = F.man ? tint(sd, -.25) : '#b8485a';
  const mouth = [ln('M186 176Q200 168 214 176', lip, 4.5), ln('M186 172Q200 178 214 172', lip, 4.5), pt('M182 168Q200 174 218 168Q214 186 200 186Q186 186 182 168Z', '#6a2030') + pt('M185 170Q200 175 215 170L213 175Q200 179 187 175Z', '#fff')][mood];
  const beard = has('baard') ? pt('M152 140Q154 160 172 163Q186 156 200 160Q214 156 228 163Q246 160 248 140Q250 184 226 202Q200 214 174 202Q150 184 152 140Z', bw) : '', snor = has('snor') ? pt('M200 158Q186 154 176 168Q190 172 200 165Q210 172 224 168Q214 154 200 158Z', bw) : '';
  const glas = has('bril') ? `<g fill="#ffffff22" stroke="#3a3040" stroke-width="3.5"><rect x="164" y="122" width="31" height="25" rx="9"/><rect x="205" y="122" width="31" height="25" rx="9"/><path d="M195 132Q200 128 205 132M164 131L152 128M236 131L248 128" fill="none"/></g>` : has('zonnebril') ? pt('M162 122H196V136Q192 150 178 149Q164 148 162 136ZM204 122H238V136Q236 148 222 149Q208 150 204 136Z', '#2b2330') + ln('M196 126H204M162 126L151 124M238 126L249 124', '#2b2330', 4) + ln('M168 128L175 140M210 128L217 140', '#8fa6c4', 3) : '';
  const earsOn = !['hoofddoek', 'lang', 'golf', 'bob'].includes(F.cut);
  return (back ? layer(back, 7) : '') + layer(torso, 8) + layer(pt('M180 180H220V214Q200 232 180 214Z', sd), 5) + coat + extraB + layer((earsOn ? el(149, 138, 9, 13, sd) + el(251, 138, 9, 13, sd) : '') + pt(headD, sk), 8) +
    pt(F.man ? 'M232 82Q250 92 250 116L248 154Q242 184 222 196Q212 200 200 200Q240 172 232 82Z' : 'M232 82Q249 94 249 116Q250 160 226 188Q212 198 200 199Q240 166 232 82Z', sd + '88') +
    (mood === 2 || !F.man ? el(170, 158, 9, 5, '#e8606022') + el(230, 158, 9, 5, '#e8606022') : '') + (old ? ln('M166 148Q172 152 180 149M234 148Q228 152 220 149M176 164Q172 170 173 177M224 164Q228 170 227 177M182 104Q200 100 218 104', lid, 2.2) : '') +
    beard + `<g class="mouth">${beard && mood !== 2 ? pt('M180 168Q200 162 220 168Q214 184 200 184Q186 184 180 168Z', sk) : ''}${mouth}</g>` + snor + `<g class="eyes">${eye(180)}${eye(220)}</g>` + ln(brow[0], br, F.man ? 5.5 : 4) + ln(brow[1], br, F.man ? 5.5 : 4) + ln('M202 136Q210 152 204 156Q199 159 194 155', lid, 3.4) +
    (mood === 0 ? `<g class="steam">${ln('M266 72L280 58M266 58L280 72', '#ff3b3b', 5)}</g>` : '') + (front ? layer(front, 6) : '') + glas + (has('oorbel') && earsOn ? layer(ci(149, 155, 4.5, '#ffd23f') + ci(251, 155, 4.5, '#ffd23f'), 3) : '') + (has('koptel') ? layer(pt('M144 130Q136 50 200 48Q264 50 256 130H249Q254 60 200 60Q146 60 151 130Z', '#38343f') + re(136, 118, 18, 38, '#e0563f', 8) + re(246, 118, 18, 38, '#e0563f', 8), 5) : '');
}

/** Heel lichaam, voeten op 0 en kruin op -100. v: v = van voren, a = van achteren, z = van opzij (kijkt naar rechts). */
function human(F, v) {
  const [sk, sd] = F.skin, w = F.b, W = (F.man ? 11 : 9.6) * w, n = x => +x.toFixed(2), has = k => F.x.includes(k), c = F.c, cd = tint(c, -.2), H = F.hair, dress = F.wear === 'jurk', shoe = ['#2b2430', '#5a3a2a', '#e8e6ee'][F.wear === 'sport' || F.wear === 'hoodie' || F.wear === 'streep' ? 2 : F.wear === 'pak' ? 0 : F.cm % 2];
  const leg = dress ? sk : F.wear === 'tuinbroek' ? (F.c2 === '#c7583f' ? '#3b557e' : '#486248') : F.c2, top = F.wear === 'tuinbroek' ? F.c2 : c, short = ['tshirt', 'streep', 'jurk'].includes(F.wear), lw = (dress ? 3.2 : 4.6) * (w * .5 + .5), side = v === 'z', far = tint(leg, -.22);
  const limb = (k, x, y, a, b, len, col, col2, foot, hand) => `<g transform="translate(${n(x)} ${y})"><g class="${k}">${pt(`M${-a} 0A${a} ${a} 0 0 1 ${a} 0L${b} ${len}H${-b}Z`, col)}<g transform="translate(0 ${len - 1})"><g class="${k}k">${foot ? (side ? pt(`M-3 ${len - 1.500}H2.500Q7.500 ${len} 7.500 ${len + 3.500}H-3Z`, foot) : el(0, len + 1.400, 3.700, 2.300, foot)) : ''}${pt(`M${-b} 0A${b} ${b} 0 0 1 ${b} 0L${n(b * .78)} ${len}H${n(-b * .78)}Z`, col2)}${col === col2 ? `<rect x="${n(.55 - b)}" y="${n(-b - .8)}" width="${n(b * 2 - 1.1)}" height="${n(b + 2)}" fill="${col}" stroke="none"/>` : ''}${hand ? ci(0, len + 1.200, 2.300, hand) : ''}</g></g></g></g>`;
  const L = (k, x, col) => limb(k, x, -48, n(lw), n(lw * .82), 23, col, col, shoe), A = (k, x, col) => limb(k, x, -77.5, n(2.900 * (w * .4 + .6)), 2.400, 16, col, short ? sk : col, null, sk);
  const hip = n(W * .82), t = side ? n(W * .58) : W;
  let body = side ? pt(`M${-t} -80Q0 -86 ${t} -79Q${n(t + (w > 1.1 ? 3 : 1.200))} -62 ${n(t * .95)} -46H${n(-t * .95)}Q${n(-t - .5)} -64 ${-t} -80Z`, top) : pt(`M${-t} -73Q${-t} -80 ${n(-t * .55)} -82L0 -85L${n(t * .55)} -82Q${t} -80 ${t} -73L${n(hip * (F.man ? 1 : .88))} -62L${hip} -45H${-hip}L${n(-hip * (F.man ? 1 : .88))} -62Z`, top);
  if (dress) body += pt(`M${n(-(side ? t : hip) * .95)} -56H${n((side ? t : hip) * .95)}L${n((side ? t + 3 : hip + 3.500))} -24H${n(-(side ? t + 3 : hip + 3.500))}Z`, c);
  if (F.wear === 'jas') body += pt(`M${n(-(side ? t : hip) - .4)} -62H${n((side ? t : hip) + .4)}L${n((side ? t : hip) + 1.400)} -32H${n(-(side ? t : hip) - 1.400)}Z`, c);
  const q = (d, col, s = 1) => ln(d, col, s);
  if (F.wear === 'streep') body += [-74, -68, -62, -56, -50].map(y => q(`M${n(-t * .8)} ${y}H${n(t * .8)}`, '#ffffffcc', 2.200)).join('');
  if (F.wear === 'tuinbroek') body += re(n(-t * .6), -66, n(t * 1.200), 21, leg, 1) + (side ? '' : q(`M${n(-t * .5)} -66V-81M${n(t * .5)} -66V-81`, leg, 2.600));
  if (F.wear === 'politie') body += re(n(-t * .85), -51, n(t * 1.700), 4, '#121f3c') + (v === 'v' ? pt('M4 -74L7 -73V-70Q4 -67 2 -70V-73Z', '#ffd23f') : '');
  if (v === 'v') body += { jas: pt('M-3 -83H3L2 -34H-2Z', '#f2ece2') + q('M-3 -83L-2 -34M3 -83L2 -34', cd, 1.500), vest: pt('M-3 -83H3V-46H-3Z', tint(c, .55)), pak: pt('M-4 -83H4L0 -66Z', '#fff') + q('M0 -80V-68', F.man ? '#b8453f' : '#fff', 1.800) + q('M-4 -83L0 -65V-46M4 -83L0 -65', cd, 1.200), overhemd: q('M0 -80V-46M-4 -83L0 -78L4 -83', cd, 1.200), hoodie: q('M-5 -82Q0 -74 5 -82', cd, 3) + re(-5, -58, 10, 8, cd, 2), sport: q('M0 -82V-46', '#fff', 1), trui: q('M-4 -83Q0 -79 4 -83', cd, 2) }[F.wear] || '';
  if (v === 'a' && F.wear === 'hoodie') body += pt('M-6 -83Q0 -70 6 -83Z', cd);
  if (has('rugzak')) body = side ? re(n(-t - 6), -80, 8, 25, '#5c4a72', 3) + body + q(`M${n(-t * .2)} -82Q${n(t * .7)} -72 0 -60`, '#463758', 1.800) : v === 'a' ? body + re(-7.500, -80, 15, 26, '#5c4a72', 4) + re(-5, -66, 10, 9, '#463758', 2) : body + q(`M${n(-t * .6)} -81V-60M${n(t * .6)} -81V-60`, '#463758', 2.200);
  if (has('tas')) body += side ? q(`M0 -83L1 -52`, '#7a4a2e', 1.400) + re(-5, -53, 11, 10, '#9a6038', 2) : q(`M${v === 'a' ? 6 : -6} -82L${v === 'a' ? n(-hip) : hip} -52`, '#7a4a2e', 1.600) + re(v === 'a' ? n(-hip - 5) : n(hip - 4), -53, 9, 11, '#9a6038', 2);
  // hoofd, midden op -92
  const cap = side ? 'M-6.4 -90Q-7.6 -101 .5 -101Q6.6 -101 6 -95Q1 -96.500 -1 -93Q-2 -89 -4 -87Z' : 'M-6.2 -91Q-7.400 -101 0 -101Q7.400 -101 6.200 -91Q5 -96 0 -96.500Q-5 -96 -6.200 -91Z', full = side ? cap : 'M-6.300 -88Q-7.600 -101 0 -101Q7.600 -101 6.300 -88Q3 -84.500 0 -84.500Q-3 -84.500 -6.300 -88Z', hairTop = v === 'a' ? full : cap;
  const scarf = c === '#8a5a7c' ? '#a7748f' : '#5fb0ac', hat = { pet: tint(c, -.22), muts: c === '#3a5a7a' ? '#b8503f' : '#4f8a92', hoed: '#4a4450', tulband: '#f0ede6', politie: '#1f3560' }[F.cut];
  const tail = side ? -4 : 0;
  const under = { lang: side ? pt('M-7 -96Q-10 -80 -7 -72H-1V-92Z', H) : pt('M-7 -95L-8 -73Q0 -70 8 -73L7 -95Z', H), golf: side ? pt('M-7 -96Q-11 -84 -7 -75Q-3 -73 -1 -78V-92Z', H) : pt('M-7 -95Q-10 -84 -7.500 -76Q0 -72 7.500 -76Q10 -84 7 -95Z', H), bob: side ? pt('M-7 -96Q-8.500 -88 -6 -84H1V-93Z', H) : pt('M-7 -95Q-8.500 -88 -7 -84H7Q8.500 -88 7 -95Z', H), afro: ci(tail * .4, -94, 10, H), krul: F.man ? '' : ci(-6, -90, 4, H) + ci(side ? -4 : 6, -88, 4, H), knot: ci(side ? -5 : 0, -101.500, 3.400, H), staart: side ? pt('M-5 -98Q-13 -96 -10 -82Q-7 -86 -5 -91Z', H) : v === 'v' ? pt('M5 -98Q11 -96 9 -84Q7 -88 5 -91Z', H) : '', vlechten: F.man ? '' : side ? q('M-5 -90L-7 -74', H, 3) : q('M-6.500 -89L-8 -75M6.500 -89L8 -75', H, 3) }[F.cut] || '';
  const headS = side ? pt('M-5.500 -95Q-5 -100 0 -100Q5.600 -100 5.600 -94L7.200 -91L5.700 -90Q5.600 -85.500 2 -85Q-4 -85.500 -5.500 -91Z', sk) : pt('M-5.800 -94Q-5.800 -100 0 -100Q5.800 -100 5.800 -94Q5.800 -88 3 -85.800Q0 -84 -3 -85.800Q-5.800 -88 -5.800 -94Z', sk);
  const beard = has('baard') ? side ? pt('M-2 -90Q2 -89 5.700 -89.500Q6.500 -83 2 -83.500Q-2 -85 -2 -90Z', F.cut === 'kaal' ? '#6e4327' : H) : v === 'v' ? pt('M-5.700 -91.500Q-3 -88.500 0 -89.300Q3 -88.500 5.700 -91.500Q5.500 -83.500 0 -83Q-5.500 -83.500 -5.700 -91.500Z', F.cut === 'kaal' ? '#6e4327' : H) : '' : '';
  const feat = v === 'v' ? `<g stroke="none">${[-2.500, 2.500].map(x => el(x, -92.800, 1, 1.100, INK) + re(x - 1.500, -95.300, 3, .7, tint(H, -.2))).join('')}${re(-.5, -91.800, 1.100, 2, sd, .5)}${re(-1.700, -88.300, 3.400, .9, F.man ? tint(sd, -.3) : '#b8485a', .4)}${has('snor') ? re(-2.300, -89.700, 4.600, 1.300, H, .6) : ''}</g>` : side ? `<g stroke="none">${el(3.600, -92.800, .8, 1.100, INK)}${re(2.400, -95.200, 2.600, .7, tint(H, -.2))}${re(3.600, -88, 2, .8, F.man ? tint(sd, -.3) : '#b8485a')}${has('snor') ? re(3, -89.600, 3.500, 1.200, H, .6) : ''}${['lang', 'golf', 'bob', 'hoofddoek'].includes(F.cut) ? '' : el(-.8, -91.800, 1.100, 1.700, sd)}</g>` : '';
  const spec = v === 'a' ? '' : has('bril') ? `<g fill="none" stroke="#3a3040" stroke-width=".7">${side ? '<path d="M2 -94H5.500V-91H2ZM2 -93H-1"/>' : '<path d="M-4.300 -94.300H-1V-91.300H-4.300ZM1 -94.300H4.300V-91.300H1ZM-1 -93H1"/>'}</g>` : has('zonnebril') ? `<g stroke="none">${side ? re(1.800, -94.200, 4, 2.800, '#2b2330', .8) : re(-4.600, -94.200, 4, 2.800, '#2b2330', .8) + re(.6, -94.200, 4, 2.800, '#2b2330', .8) + re(-1, -94, 2, .8, '#2b2330')}</g>` : '';
  const crown = F.cut === 'kaal' ? '' : F.cut === 'krans' ? (v === 'a' ? pt('M-6 -93Q0 -90 6 -93L5.500 -88Q0 -85 -5.500 -88Z', H) : side ? pt('M-6 -94Q-3 -92 -1.500 -93.500L-3 -88L-5.500 -89Z', H) : pt('M-6.300 -95L-5 -94.500V-90L-6.300 -91ZM6.300 -95L5 -94.500V-90L6.300 -91Z', H)) :
    F.cut === 'hoofddoek' ? (v === 'v' ? `<path d="M-5 -83Q-7.500 -100 0 -100Q7.500 -100 5 -83" fill="none" stroke="${scarf}" stroke-width="3"/>` + pt('M-6 -85Q0 -82 6 -85L7 -78Q0 -74 -7 -78Z', scarf) : side ? pt('M3 -99Q-8 -104 -7.500 -90L-7 -78Q0 -75 5 -79L3 -85Q-1 -90 3 -99Z', scarf) : pt('M-7 -90Q-7.500 -101.500 0 -101.500Q7.500 -101.500 7 -90L8 -77Q0 -73 -8 -77Z', scarf)) :
    F.cut === 'krul' ? [[-5, -96], [-2.500, -99.500], [1.500, -100], [4.700, -97]].map(a => ci(a[0], a[1], 3.300, H)).join('') + (v === 'a' ? ci(-3, -92, 4, H) + ci(3, -92, 4, H) + ci(0, -95, 4, H) : '') : F.cut === 'stekel' ? pt(hairTop, H) + pt('M-6.200 -93Q-7.800 -98 -5.500 -100L-5.200 -101.300L-3.600 -100.900L-2.600 -102.500L-1.200 -101.500L.4 -103L1.600 -101.600L3.400 -102.300L4 -100.900L5.700 -100.700Q7.600 -98 6.200 -93Q4.500 -97 0 -96.500Q-4.500 -97 -6.200 -93Z', H) :
    F.cut === 'hoed' ? pt(v === 'a' ? full : 'M0 0', H) + pt('M-5.500 -97L-5 -104Q0 -106 5 -104L5.500 -97Z', hat) + el(0, -97, 9.500, 1.700, hat) : F.cut === 'tulband' ? pt('M-6.800 -94Q-9 -104 0 -105Q9 -104 6.800 -94Q0 -98.500 -6.800 -94Z', hat) :
    hat ? (v === 'a' ? pt(full, H) : '') + pt('M-6.600 -95Q-7 -103 0 -103Q7 -103 6.600 -95Z', hat) + (F.cut === 'muts' ? re(-7, -97, 14, 3, tint(hat, -.2), 1.200) : side ? pt('M4 -96.500H12V-94.800H4Z', tint(hat, -.3)) : v === 'v' ? pt('M-6 -96Q0 -98 6 -96L7 -94Q0 -96 -7 -94Z', tint(hat, -.3)) : '') : pt(hairTop, H);
  const over = v === 'a' ? ['lang', 'golf', 'bob', 'afro', 'krul', 'vlechten', 'knot'].includes(F.cut) ? under : F.cut === 'staart' ? pt('M-2 -96Q-4 -84 0 -77Q4 -84 2 -96Z', H) : '' : '';
  const phones = has('koptel') ? side ? `<path d="M-1 -92V-101" fill="none" stroke="#38343f" stroke-width="2"/>` + ci(-.8, -92, 2.500, '#e0563f') : `<path d="M-6.500 -92Q-7 -102.500 0 -102.500Q7 -102.500 6.500 -92" fill="none" stroke="#38343f" stroke-width="1.800"/>` + re(-8, -95, 2.600, 5.500, '#e0563f', 1.200) + re(5.400, -95, 2.600, 5.500, '#e0563f', 1.200) : '';
  const shawl = has('sjaal') ? re(side ? -5 : -6, -86, side ? 10 : 12, 4.500, '#e8d9b8', 2.200) + (v === 'v' ? re(1, -83, 4, 15, '#d6c398', 1) : '') : '';
  const head = `<g class="hd">${v === 'a' ? '' : under}${re(-2.700, -88, 5.400, 7, sd)}${headS}${feat}${beard}${crown}${over}${spec}${phones}</g>${shawl}`;
  const cane = has('stok') ? `<g transform="translate(${n(side ? t + 5 : W + 3)} -46)">${ln('M-2.500 0Q0 -3 2 0V45', '#6b4226', 2)}</g>` : '';
  return `<g class="up" stroke="${INK}" stroke-width="1.100" stroke-linejoin="round">` + (side ? A('a2', 0, tint(top, -.25)) + L('l2', .6, dress ? sd : far) + L('l1', -.6, leg) + body + head + cane + A('a1', 0, cd) : L('l2', -lw - .3, leg) + L('l1', lw + .3, leg) + (v === 'a' ? '' : A('a2', 1.4 - W, cd) + A('a1', W - 1.4, cd)) + body + (v === 'a' ? A('a2', .2 - W, cd) + A('a1', W - .2, cd) : '') + head + cane) + '</g>';
}
