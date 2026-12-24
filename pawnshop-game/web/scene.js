// Tekent de winkel en het titelscherm. Beweging zit in style.css; hier alleen vormen en klassen.
/** Lucht volgt de dag: van ochtend via middag en avondrood naar nacht. */
const SKY = [['#8fe3ff', '#ffe9b8', '#4fb0c8', '#3a8fa8'], ['#ffc46b', '#ff8a5c', '#c2567a', '#8e3b68'], ['#4b3a8f', '#ff6f7d', '#5a2f72', '#3c1f56'], ['#1f1a4d', '#4a3a94', '#2c2260', '#1c1545']];
let preview = null; // tijdelijk { th, cat } voor een voorbeeld in de Stijlwinkel
const using = k => preview && preview[k] || S.use[k];
const cat = (skin = using('cat')) => `<g class="cat">${[0, 1, 2].map(i => `<image class="k${i}" href="img/kat-${skin}-${i}.webp" x="-16" y="-34" width="90" height="108"/>`).join('')}</g>`;
/** De kast achter de toonbank, links en rechts van het raam: vier planken met alleen klein spul. */
function shelfSvg() {
  const its = opPlek('balie'), v0 = vel * VEL.balie, n = Math.min(VEL.balie, zetels('balie') - v0); let uit = '';
  for (let i = 0; i < n; i++) {
    const x = [81, 319, 35, 365][i % 4], y = [131, 198, 64, 252][i >> 2], it = its.find(q => q.plek === v0 + i), k = it && 44 * relOf(it, 12.3);
    uit += (it ? '' : `<rect x="${x - 19}" y="${y - 44}" width="38" height="43" rx="4" fill="#ffffff0d" stroke="#ffffff40" stroke-dasharray="4 3" pointer-events="none"/>`) + leeg('balie', v0 + i, x - 21, y - 48, 42, 60) + (it ? `<g class="ware" style="animation-delay:${i * .04}s">${shade(x, y - 1, 21, 3) + tapItem(it, x - k / 2, y - k, k, priceCard(it, x, y - 1, 42))}</g>` : '');
  }
  return uit;
}
/** Dingen die door de winkel zweven, passend bij het thema. */
const FALL = { snow: () => ci(0, 0, 4, '#fff'), leaf: () => pt('M-8 6Q-8 -8 8 -8Q8 6 -8 6Z', '#8ee06a'), bubble: () => `<circle r="7" fill="#ffffff44" stroke="#fff" stroke-width="2"/>`, candy: () => ci(0, 0, 5, '#fff') + ci(0, 0, 3, '#ff5a8a'), ghost: () => pt('M-9 10V-2Q-9 -13 0 -13Q9 -13 9 -2V10L4 6L0 10L-4 6Z', '#ffffffbb') + ci(-3, -3, 1.7, INK) + ci(3, -3, 1.7, INK), spark: () => pt('M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z', '#fff') };
/** Tekent de winkel. id maakt verlopen en patronen uniek, zodat voorbeelden naast de echte winkel kunnen staan. */
function shopSvg(id = '') {
  const d = decor(), th = using('th'), T = THEMES[th], far = !id && away(), prog = 1 - S.left / custMax(), k = SKY[Math.max(0, Math.min(3, Math.floor(prog * 3.99)))], sky = far ? PLACES[S.at].night ? ['#241a4d', '#8a3f86'] : k : T.sky || k, view = far ? S.at : T.view, rain = !view && !id && S.day % 4 === 3;
  const skin = id ? th === 'klassiek' ? HOMES[S.pand].n : th : skinOf(), paint = id ? th === 'klassiek' ? '-' + S.wall : '' : paintOf();
  return `<svg class="scene" viewBox="12 4 376 322" preserveAspectRatio="xMidYMax meet" role="${id ? 'img' : 'group'}" aria-label="${id ? tl('Voorbeeld: ') + T.n : S.c ? S.c.p.name + tl(' staat aan de toonbank') : tl('Je winkel')}">
  <defs>${soft + plaqueDef}<linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><clipPath id="win${id}"><rect x="118" y="10" width="164" height="270"/></clipPath></defs>
  ${DARK}<g clip-path="url(#win${id})"><rect x="118" y="10" width="164" height="270" fill="url(#sky${id})"/>${scenery(view, k)}${rain ? `<g class="rain">${Array.from({ length: 26 }, (_, i) => ln(`M${118 + (i * 37) % 170} ${-60 + (i * 53) % 330}l-3 16`, '#e6f7ff77', 1)).join('')}</g>` : ''}${pt('M130 200L190 14H214L130 276Z', '#ffffff14') + pt('M214 276L276 90V150L236 276Z', '#ffffff0f')}</g>
  ${shot(`balie-${skin}${paint}`)}<g${id ? '' : ` id="shelves"${S.c ? ' pointer-events="none"' : ''}`}>${id ? '' : shelfSvg()}</g>
  ${T.lights && !far ? [[10, 19], [40, 26], [76, 24], [104, 15], [140, 20], [172, 28], [214, 29], [250, 24], [300, 16], [330, 24], [366, 24], [396, 15]].map((a, i) => `<g class="twinkle" style="animation-delay:-${i % 4 * .4}s">${ci(a[0], a[1] - 12, 7, ['#ff5a4f', '#ffd23f', '#5cc8ff', '#5ee6a0'][i % 4] + '44') + ci(a[0], a[1] - 12, 2.6, ['#ff8a80', '#ffe9a0', '#a8e2ff', '#a6f5cc'][i % 4])}</g>`).join('') : ''}
  ${T.fall && !far ? Array.from({ length: 12 }, (_, i) => `<g transform="translate(${-20 + i * 38} 0)"><g class="fall ${T.fall === 'bubble' || T.fall === 'ghost' ? 'rise' : ''}" style="animation-delay:-${i * 1.7 % 9}s;animation-duration:${8 + i % 4}s"><g transform="translate(0 ${(i * 67) % 230}) scale(${.6 + i % 3 * .2})">${FALL[T.fall]()}</g></g></g>`).join('') : [[60, 120], [120, 60], [300, 150], [340, 90], [210, 190], [30, 200]].map((a, i) => `<circle class="dust" cx="${a[0]}" cy="${a[1]}" r="1.1" fill="#fff2d0" style="animation-delay:-${i * 1.3}s"/>`).join('')}
  ${id ? '' : `<g class="ikbalie" id="ikbalie" transform="translate(${262 - 210 * .56} ${S.ik.g === 'm' ? 26 : -18}) scale(.56)" pointer-events="none"><g class="breathe">${ikLagen(S.ik, 1)}</g></g><g transform="translate(146 300) scale(.68) translate(-200 -300)"><g id="who"></g></g>`}${shot('toog-' + skin, ' pointer-events="none"')}<g transform="translate(178 224) scale(.72)">${cat()}</g>${shade(263, 291, 34, 4)}<image href="img/kassa.webp" x="229" y="228" width="66" height="66" pointer-events="none"/>${id ? '' : '<g id="thing"></g>'}</svg>`;
}
function titleSvg() {
  return `<svg class="scene" viewBox="0 0 400 640" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${tl`Je pandjeshuis bij avondrood`}">
  <defs>${soft + goldDef}<linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1d1a3f"/><stop offset=".4" stop-color="#6a3f6e"/><stop offset=".72" stop-color="#e08a5c"/></linearGradient><linearGradient id="nacht" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0c081400"/><stop offset="1" stop-color="#0c0814d0"/></linearGradient></defs>
  <rect x="-600" y="-400" width="1600" height="1300" fill="url(#tsky)"/>${[-430, 0, 400].map(x => `<image href="img/uit-stad2.webp" x="${x}" y="226" width="440" height="330" preserveAspectRatio="none"/>`).join('')}<rect x="-600" y="548" width="1600" height="300" fill="#3a3436"/>
  <image href="img/titel-gracht.webp" x="-130" y="52" width="660" height="720" preserveAspectRatio="none"/>
  ${[['viool', 48, 446, 62], ['vaas', 114, 450, 58], ['kroon', 178, 452, 56], ['masker', 52, 368, 54], ['zakhorloge', 118, 370, 52], ['camera', 180, 366, 58]].map((a, i) => `<g class="ware" style="animation-delay:${.3 + i * .12}s">${shade(a[1] + a[3] / 2, a[2] + a[3] - 1, a[3] * .5, 4)}<svg x="${a[1]}" y="${a[2]}" width="${a[3]}" height="${a[3]}" viewBox="-6 -6 112 112">${ITEMS[a[0]].art}</svg></g>`).join('')}
  ${pt('M60 354H96L50 512H40V432Z', '#ffffff1c') + pt('M150 354H166L120 512H104Z', '#ffffff14')}
  <text x="200" y="318" text-anchor="middle" font-size="27" textLength="${nameWidth(236)}" lengthAdjust="spacingAndGlyphs" fill="url(#bladgoud)" style="font-family:Lilita,sans-serif" stroke="#2c1a0c" stroke-width="3" stroke-linejoin="round" paint-order="stroke" id="gevelnaam">${esc(upper(myShop()))}</text><rect x="-600" y="540" width="1600" height="360" fill="url(#nacht)"/></svg>`;
}
