// Klanten: losse onderdelen op basis van een vast getal per persoon, in lagen met inktlijn.
const MEN = ['Bram', 'Henk', 'Youssef', 'Milan', 'Joop', 'Kees', 'Omar', 'Willem', 'Ravi', 'Luuk', 'Piet', 'Daan'];
const layer = (s, w = 9) => outline(s, w) + s;
function face(p, mood) {
  let s = p.seed; const g = n => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; };
  const skin = [['#ffcba4', '#eda478'], ['#e8a877', '#c98453'], ['#bd7a4a', '#985a32'], ['#81492b', '#62331b'], ['#ffdcc4', '#f0b697']][g(5)];
  const hair = ['#33203a', '#7a3d1c', '#f0a62e', '#e0482a', '#cfd6e6', '#ff5a9a', '#2b6fd0'][g(10) % 7 > 4 && g(2) ? 0 : g(7)];
  const coat = p.cop ? ['#2f6fd6', '#1f4da0'] : [['#ff5a4f', '#d13a38'], ['#ffd23f', '#e0a41a'], ['#7b5cff', '#573bd0'], ['#fff3d6', '#e0cba0'], ['#2ec4a6', '#1b9580'], ['#ff7ab0', '#d9508a'], ['#3fb8ff', '#1f8ad0']][g(7)];
  const man = MEN.includes(p.name), style = [0, 2, 3, 4, 5, 6, 8, 1, 7][man ? g(7) : [0, 2, 3, 5, 7, 8][g(6)]];
  const beard = man && !p.cop && g(3) === 0, glasses = g(4), collar = g(4), nose = g(3), extra = g(4);
  const brow = [['M168 114L190 125', 'M232 114L210 125'], ['M170 119Q181 113 191 119', 'M209 119Q219 113 230 119'], ['M170 114Q181 105 191 113', 'M209 113Q219 105 230 114']][mood];
  const mouth = [ln('M184 170Q200 158 216 170', '#5a1428', 5), ln('M186 164Q200 171 214 163', '#5a1428', 5), pt('M180 157Q200 163 220 157Q216 184 200 184Q184 184 180 157Z', '#5a1428') + pt('M185 160Q200 165 215 160L213 167H187Z', '#fff') + pt('M190 178Q200 170 210 178Q206 184 200 184Q194 184 190 178Z', '#ff5a6e')][mood];
  const back = style === 1 ? pt('M142 130Q136 60 200 60Q264 60 258 130L266 208H134Z', hair) : style === 4 ? ci(200, 54, 24, hair) : style === 7 ? pt('M136 130Q134 56 200 56Q266 56 264 130Q268 200 246 220H154Q132 200 136 130Z', coat[0]) : style === 8 && !man ? ci(142, 92, 20, hair) + ci(258, 92, 20, hair) : '';
  const front = p.cop ? pt('M140 100Q146 58 200 56Q254 58 260 100Z', '#1f4da0') + pt('M136 98Q200 82 264 98L252 113Q200 100 148 113Z', '#152f66') + pt('M200 66L207 74L204 86H196L193 74Z', '#ffd23f') :
    [pt('M146 128Q134 62 200 60Q266 62 254 128Q248 96 224 92Q190 106 160 94Q152 106 146 128Z', hair),
      pt('M146 134Q140 68 200 66Q260 68 254 134Q246 100 200 88Q154 100 146 134Z', hair),
      pt('M149 122Q146 98 158 90Q150 112 152 128ZM251 122Q254 98 242 90Q250 112 248 128Z', hair),
      [[156, 102], [162, 82], [180, 70], [202, 66], [222, 72], [240, 86], [246, 106], [200, 84]].map(a => ci(a[0], a[1], 19, hair)).join(''),
      pt('M146 126Q142 72 200 70Q258 72 254 126Q232 92 200 92Q168 92 146 126Z', hair),
      pt('M144 100Q144 56 200 54Q256 56 256 100Z', coat[1]) + re(138, 92, 124, 15, coat[0], 7) + ci(200, 50, 10, coat[0]),
      pt('M144 102Q146 58 200 56Q254 58 256 102Z', '#ff5a4f') + pt('M144 102Q146 92 200 90Q220 90 226 102Q180 98 118 112Q122 98 144 102Z', '#d13a38') + ci(200, 57, 5, '#ffd23f'),
      `<path d="M150 132Q146 78 200 78Q254 78 250 132" fill="none" stroke="${coat[1]}" stroke-width="17"/>`,
      pt('M146 122Q146 74 200 70Q254 74 254 122Q240 88 212 96Q170 100 146 122Z', hair)][style];
  const spec = glasses === 0 ? `<g fill="none" stroke="${INK}" stroke-width="4"><circle cx="180" cy="134" r="16"/><circle cx="220" cy="134" r="16"/><path d="M196 133Q200 129 204 133"/></g>` : glasses === 1 && extra === 1 ? pt('M160 124H240V134Q236 150 220 149Q206 148 203 134H197Q194 148 180 149Q164 150 160 134Z', INK) + ln('M168 131L176 142M210 131L218 142', '#5cc8ff', 4) : '';
  const cloth = collar === 0 || p.cop ? pt('M164 210L200 242L174 260L152 214ZM236 210L200 242L226 260L248 214Z', coat[1]) : collar === 1 ? `<path d="M170 208Q200 242 230 208" fill="none" stroke="${coat[1]}" stroke-width="13"/>` : collar === 2 ? pt('M164 204Q200 224 236 204L240 228Q200 248 160 228Z', '#fff3d6') + pt('M210 230L230 226L238 286L214 288Z', '#ffd23f') : pt('M178 208H222L200 246Z', '#fff') + ln('M180 232L176 330M220 232L224 330', coat[1], 6);
  const body = pt('M88 340Q86 226 164 208H236Q314 226 312 340Z', coat[0]) + pt('M236 208Q314 226 312 340H262Q268 246 226 208Z', coat[1]);
  const head = ci(147, 137, 12, skin[1]) + ci(253, 137, 12, skin[1]) + pt('M148 118Q148 70 200 70Q252 70 252 118V146Q248 198 200 200Q152 198 148 146Z', skin[0]);
  return (back ? layer(back) : '') + layer(body) + layer(pt('M178 176H222V214Q200 236 178 214Z', skin[1]), 6) + cloth + layer(head) +
    pt('M228 76Q252 88 252 118V146Q248 198 200 200Q240 178 228 76Z', skin[1]) + (mood === 2 ? el(166, 154, 9, 5, '#ff6b6b77') + el(234, 154, 9, 5, '#ff6b6b77') : '') +
    (beard ? pt('M149 140Q160 158 176 152Q200 144 224 152Q240 158 251 140Q256 208 200 210Q144 208 149 140Z', hair) : '') +
    `<g class="mouth">${mouth}</g><g class="eyes">${el(181, 134, 9, 10, '#fff')}${el(219, 134, 9, 10, '#fff')}${ci(182, 135, 5.5, INK)}${ci(218, 135, 5.5, INK)}${ci(184, 132, 2, '#fff')}${ci(220, 132, 2, '#fff')}</g>` +
    ln(brow[0], hair === '#cfd6e6' ? '#98a3bd' : hair, 6) + ln(brow[1], hair === '#cfd6e6' ? '#98a3bd' : hair, 6) + ln(['M200 136Q210 149 198 152', 'M200 134L208 150H197', 'M194 150Q201 156 208 149'][nose], skin[1], 5) +
    (extra === 2 && !man ? ci(146, 156, 5, '#ffd23f') + ci(254, 156, 5, '#ffd23f') : '') + (mood === 0 ? `<g class="steam">${ln('M262 72L276 58M262 58L276 72', '#ff3b3b', 5)}</g>` : '') + spec + layer(front, 6);
}
const handColor = p => { let s = (p.seed * 1103515245 + 12345) % 2147483648; return ['#ffcba4', '#e8a877', '#bd7a4a', '#81492b', '#ffdcc4'][Math.floor(s / 65536) % 5]; };
