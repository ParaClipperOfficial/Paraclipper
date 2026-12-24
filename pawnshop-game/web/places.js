// De plekken: welk pand of welke stad, en wie er rondloopt. Hoe een plek eruitziet staat in render/ (rooms.py en views3d.py).
const HOMES = [
  { n: 'steeg', wood: ['#8a6848', '#64492f', '#a98660'] },
  { n: 'winkelstraat', wood: ['#8a3527', '#64221b', '#b5523a'] },
  { n: 'gracht', wood: ['#2d5068', '#1f394c', '#5e8ba6'] },
  { n: 'veilinghuis', wood: ['#6a2236', '#471423', '#d9a93b'] },
  { n: 'warenhuis', wood: ['#4a352a', '#2b1e17', '#c79a45'] },
  { n: 'paleis', wood: ['#24563f', '#143327', '#d9ae45'] }
];
const PLACES = {
  haven: { wood: ['#d8622c', '#a5431b', '#f39452'] },
  parijs: { wood: ['#fbf4e6', '#dcc69a', '#e3b84f'] },
  tokio: { wood: ['#4a3a86', '#251c50', '#ff5fa8'], night: 1 },
  cairo: { wood: ['#a8622e', '#7a431c', '#2fa3a0'] },
  newyork: { wood: ['#33373f', '#1f2228', '#f0b429'] }
};
const away = () => S.at !== 'thuis', place = () => away() ? PLACES[S.at] : HOMES[S.pand];
/** De winkelzaal wordt dieper als je meer plekken hebt. Elk pand begint op zijn eigen maat; om de drie uitbreidingen van de etalage komt er een stuk bij. */
const DIEP = [2.9, 3.4, 4, 4.8, 5.8], DIEP0 = [0, 1, 2, 3, 3, 4];
const maat = () => { const c = showCap(), g = DIEP0[S.pand]; return Math.min(4, Math.max(g + Math.floor(S.up.vitrine / 3), Math.min(g + 1, c < 8 ? 0 : c < 13 ? 1 : c < 19 ? 2 : c < 27 ? 3 : 4))); }, zaalDiep = () => DIEP[maat()];

/* ---------- het volk ---------- */
// kleding:kleur:tweede kleur[:hoofddeksel/kleur]
const LOCALS = {
  haven: { m: 'Arie Cor Dirk Gerrit Huib Jaap Koos Leen Nico Wout Murat Winston Andrzej Rui Bas Teun', v: 'Annie Corrie Dina Floor Janna Loes Mien Nel Sjaan Toos', skin: [0, 1, 0, 3, 1, 0, 2, 4], hair: ['blond', 'bruin', 'grijs', 'zwart', 'rood', 'donker'],
    wm: ['hesje:#ff8a2b:#2f3b52:helm/#ffd23f', 'regen:#f2c230:#d9a81e:zuidwester/#f2c230', 'matroos:#2b4468:#e6e9f0:kapitein/#fff', 'hesje:#d6e83a:#3d4a5c:helm/#fff', 'trui:#2f4a63:#3f4450:muts/#b8503f', 'tuinbroek:#4a6a9c:#c7583f:pet/#33405f', 'hesje:#ff8a2b:#4a4438:helm/#e8483a', 'streep:#2f5f8f:#33405f:muts/#2b4468'], wv: ['hesje:#d6e83a:#2f3b52:helm/#fff', 'regen:#f2c230:#d9a81e:zuidwester/#f2c230', 'matroos:#2b4468:#33405f', 'hesje:#ff8a2b:#3d4a5c:helm/#ffd23f', 'streep:#d9544a:#33405f:muts/#2b4468'],
    greet: [tl('Moi!'), tl('Hé, maat!'), tl('Net van boord.')], chat: [tl('Ik moet zo weer lossen.'), tl('Stevig windje buiten!'), tl('Vers uit de container, dit.'), tl('Mijn schip vaart om zes uur.'), tl('Geen woorden maar daden.')], chat2: [tl('De brug staat weer open.'), tl('Pas op, heftruck!'), tl('Er ligt een groot schip aan de kade.')] },
  parijs: { m: 'Pierre Luc Antoine Jules Henri Marcel Olivier Bastien Émile Rémy Didier Karim', v: 'Claire Amélie Margot Colette Élodie Sylvie Brigitte Inès Camille Odette Manon Aminata', skin: [0, 1, 0, 2, 1, 4, 0, 5], hair: ['donker', 'kastanje', 'bruin', 'zwart', 'grijs', 'blond'],
    wm: ['streep:#2b3a5c:#2b2f3a:baret/#2b2430', 'pak:#5a6478:#5a6478', 'jas:#c9a878:#3a3a46', 'trui:#7a2f48:#4a4a55:baret/#7a2f48', 'pak:#2f3040:#2f3040:hoed/#4a4450', 'overhemd:#dfe6f0:#3f4a66'], wv: ['streep:#2b3a5c:#c03a4a:baret/#c03a4a', 'jurk:#2b2430:#1d1822', 'jas:#d9bf94:#2f3040', 'jurk:#c03a4a:#96282f', 'pak:#efe2e6:#4a3f55', 'jurk:#6f86b8:#566a96:baret/#2b2430'],
    greet: [tl('Bonjour!'), tl('Salut!'), tl('Excusez-moi...')], chat: [tl('Très chic, dit winkeltje.'), tl('Mijn atelier is hier om de hoek.'), tl('Dit ruikt naar een meesterwerk.'), tl('Oh là là, die prijs!')], chat2: [tl('Bonjour!'), tl('Ik haal even croissants.'), tl('Quelle belle vitrine!')] },
  tokio: { m: 'Haruto Ren Kenji Takumi Hiroshi Daiki Sota Yuto Kaito Shin Goro Akira', v: 'Yuki Sakura Hana Aiko Emi Naomi Rin Mio Keiko Chiyo Kaori Asuka', skin: [0, 1, 0, 1, 1], hair: ['zwart', 'zwart', 'donker', 'zwart', 'grijs', 'paars'],
    wm: ['pak:#2f3446:#2f3446', 'kimono:#33507a:#e8dcc0', 'hoodie:#ff5fa8:#2b2b38', 'jas:#1f1c2e:#3a3a55', 'kimono:#4a4f58:#b8453f', 'tshirt:#45c8dc:#33334a'], wv: ['kimono:#e87a9a:#ffd98a', 'hoodie:#8f7cf0:#2b2b38', 'kimono:#5f8fd0:#fff0d0', 'pak:#2f3446:#2f3446', 'jurk:#ff8fc0:#e06aa0', 'kimono:#d8483a:#33406a'],
    greet: [tl('Konnichiwa!'), tl('Sumimasen...'), tl('Hai!')], chat: [tl('Sugoi! Wat een verzameling.'), tl('Heb je ook oude spelcomputers?'), tl('Deze kaart zoek ik al jaren!'), tl('Mijn trein gaat precies om 18.04.')], chat2: [tl('Konnichiwa!'), tl('Eerst ramen, dan winkelen.'), tl('Wat een mooie neonletters!')] },
  cairo: { m: 'Ahmed Mahmoud Khaled Tarek Samir Yusuf Ibrahim Farid Nabil Amr Sharif Zaki', v: 'Layla Nour Salma Amira Dalia Heba Mona Yasmin Farida Rania Samira Zahra', skin: [2, 3, 2, 3, 4, 2], hair: ['zwart', 'donker', 'zwart', 'grijs', 'wit'],
    wm: ['galabia:#f2ead8:#c9a45a:tulband/#fff', 'galabia:#8fb0c8:#f2ead8:fez/#b8322c', 'overhemd:#f6efe0:#b89a6a:strohoed/#e0c078', 'galabia:#6f8f7a:#e6d3a0:tulband/#e0d0a8', 'galabia:#d9c29a:#7a4a2e', 'jas:#c9a878:#6b5a44:fez/#b8322c'], wv: ['jurk:#1f8f8c:#166a68:hoofddoek', 'galabia:#c8683a:#ffd98a', 'jurk:#a83a5c:#7f2a44:hoofddoek', 'galabia:#3f6a9c:#ffd98a', 'overhemd:#f6efe0:#b89a6a:strohoed/#e0c078', 'galabia:#7a4a8a:#e6c36a:hoofddoek'],
    greet: [tl('Salaam!'), tl('Ahlan!'), tl('Mijn vriend!')], chat: [tl('Speciale prijs, alleen voor vandaag!'), tl('Deze komt uit het graf van... laat maar.'), tl('Eerst thee, dan zaken.'), tl('Mijn kameel staat dubbel geparkeerd.')], chat2: [tl('Salaam!'), tl('Warm vandaag, hè?'), tl('Kom ook eens op de bazaar.')] },
  newyork: { m: 'Mike Tony Darnell Jayden Vinnie Carlos Brad Marcus Eddie Jerome Frank Leo', v: 'Ashley Keisha Maria Brooklyn Tiffany Denise Gloria Zoe Monique Jackie Rosa Stacy', skin: [0, 4, 2, 5, 1, 3, 0, 4], hair: ['zwart', 'bruin', 'donker', 'blond', 'grijs', 'kastanje'],
    wm: ['hoodie:#33373f:#4a5a78:pet/#2f5fae', 'pak:#2f3a52:#2f3a52', 'sport:#d8392c:#23262c', 'jas:#23232b:#3f5a86:muts/#4a4a55', 'overhemd:#e8c04a:#3a3a46:pet/#2b2b33', 'tshirt:#f0f0f0:#33446a:pet/#c0362a', 'pak:#6a6f7d:#6a6f7d:hoed/#33373f'], wv: ['sport:#7a4ad0:#23262c', 'jas:#c03a34:#23262c', 'pak:#23232b:#23232b', 'hoodie:#f0b429:#33446a', 'jurk:#2f7d4f:#235f3c', 'tshirt:#f0f0f0:#3f5a86:pet/#2f5fae'],
    greet: [tl('Hey, how you doin\'?'), tl('Yo!'), tl('Snel graag, taxi wacht.')], chat: [tl('In de Bronx betaal ik de helft.'), tl('Dit kost op Fifth Avenue tien keer zoveel.'), tl('Ik heb een taxi buiten staan.'), tl('Deal or no deal?')], chat2: [tl('Taxi!'), tl('Eerst een hotdog.'), tl('Loop door, mensen, loop door!')] }
};
const HATCUTS = ['pet', 'muts', 'hoed', 'tulband', 'hoofddoek', 'krans', 'kaal'];
/** Maakt het volk van een stad: andere gezichten en lijven, in de kleren die daarbij horen. */
const makeLocals = k => {
  const L = LOCALS[k], off = Object.keys(LOCALS).indexOf(k) * 5 + 3;
  return [true, false].flatMap(man => { const base = FOLK.filter(f => f.man === man), wear = man ? L.wm : L.wv; return (man ? L.m : L.v).split(' ').map((name, i) => {
    const B = base[(i * 7 + off) % base.length], own = HATCUTS.includes(B.cut) ? man ? 'kort' : 'bob' : B.cut, [w, c, c2, hat] = wear[i % wear.length].split(':'), [cut, hc] = (hat || '').split('/'), robe = ['kimono', 'galabia'].includes(w);
    return { ...B, name, skin: SKIN[L.skin[i % L.skin.length]], hair: HAIR[L.hair[(i * 5 + (man ? 0 : 1)) % L.hair.length]], wear: w, c, c2, cut: cut || own, under: cut && cut !== 'hoofddoek' ? own : '', hat: hc || (cut === 'hoofddoek' ? tint(c, .25) : ''), robe, x: B.x.filter(x => !(robe || hat) || !['rugzak', 'sjaal', 'koptel', 'stok'].includes(x)) };
  }); });
};
const crowds = {}, NR0 = { haven: 56, parijs: 82, tokio: 106, cairo: 130, newyork: 154, chic: 178 };
/** In de chiquere panden komt men netjes gekleed. */
const CHIC = { tshirt: 'overhemd', hoodie: 'jas', sport: 'pak', streep: 'overhemd', tuinbroek: 'pak', vest: 'pak' };
function crowd() {
  const k = away() ? S.at : S.pand >= 3 ? 'chic' : 'thuis';
  return crowds[k] = crowds[k] || (k === 'thuis' ? FOLK : k === 'chic' ? FOLK.map((F, i) => { const w = !F.man && i % 2 && F.wear !== 'jas' ? 'jurk' : CHIC[F.wear] || F.wear; return { ...F, nr: NR0.chic + i, wear: w, c: w === F.wear ? F.c : ['#2f3446', '#6a2236', '#3f5a4c', '#54406e', '#2b4468', '#7a5a34'][i % 6], c2: w === 'pak' || w === 'overhemd' ? '#2b2d3a' : F.c2, x: F.x.filter(x => x !== 'rugzak' && x !== 'koptel') }; }) : makeLocals(k).map((F, i) => (F.nr = NR0[k] + i, F)));
}
const talk = k => away() ? LOCALS[S.at][k] : null;
