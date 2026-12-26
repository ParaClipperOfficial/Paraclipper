// De plekken: welk pand of welke stad, en wie er rondloopt. Hoe een plek eruitziet staat in render/ (rooms.py en views3d.py).
const HOMES = [
  { n: 'steeg', wood: ['#8a6848', '#64492f', '#a98660'] },
  { n: 'winkelstraat', wood: ['#8a3527', '#64221b', '#b5523a'] },
  { n: 'gracht', wood: ['#2d5068', '#1f394c', '#5e8ba6'] },
  { n: 'veilinghuis', wood: ['#6a2236', '#471423', '#d9a93b'] },
  { n: 'warenhuis', wood: ['#4a352a', '#2b1e17', '#c79a45'] },
  { n: 'paleis', wood: ['#24563f', '#143327', '#d9ae45'] },
  { n: 'molen', wood: ['#8a6238', '#5f4224', '#a98050'] }, { n: 'station', wood: ['#2b5a4a', '#1a382e', '#c79a45'] }, { n: 'vuurtoren', wood: ['#b5432f', '#7f2a1f', '#eee8da'] },
  { n: 'theater', wood: ['#5f1a2a', '#3a0f1a', '#dcae48'] }, { n: 'bibliotheek', wood: ['#4e301c', '#301c10', '#b98a3c'] }, { n: 'bank', wood: ['#2a3f4c', '#182630', '#cfa03a'] },
  { n: 'kasteel', wood: ['#5c4028', '#3a2818', '#8d8a80'] }, { n: 'sterrenwacht', wood: ['#26385e', '#16223c', '#b9924a'] }, { n: 'wolkenkrabber', wood: ['#23252b', '#131418', '#e0b64d'] }
];
const PLACES = {
  haven: { wood: ['#d8622c', '#a5431b', '#f39452'] },
  parijs: { wood: ['#fbf4e6', '#dcc69a', '#e3b84f'] },
  tokio: { wood: ['#4a3a86', '#251c50', '#ff5fa8'], night: 1 },
  cairo: { wood: ['#a8622e', '#7a431c', '#2fa3a0'] },
  newyork: { wood: ['#33373f', '#1f2228', '#f0b429'] },
  londen: { wood: ['#6e2824', '#481614', '#c79a3a'] }, berlijn: { wood: ['#34373c', '#1f2124', '#e2b31c'] }, venetie: { wood: ['#7a2c3a', '#4e1822', '#d9ae45'], avond: 1 }, istanbul: { wood: ['#7a3c26', '#4e2416', '#1f8f8a'], avond: 1 }, athene: { wood: ['#2f6db5', '#1c4576', '#f1efe8'] },
  mumbai: { wood: ['#9c2c66', '#641a40', '#e0aa3a'], avond: 1 }, sydney: { wood: ['#d39a5a', '#a06f38', '#f4efe2'] }, rio: { wood: ['#e8953a', '#ab641c', '#f2c230'] }, lasvegas: { wood: ['#4a1430', '#2a0a1a', '#e6b83f'], night: 1 }
};
const away = () => S.at !== 'thuis', place = () => away() ? PLACES[S.at] : HOMES[S.pand];
/** Hoe ver een winkel verbouwd is, van 0 tot 3. Een stad en een thema hebben daar eigen beelden voor (-n1, -n2, -n3); in je eigen winkel zit het al in het beeld van het niveau. */
const FASE = [0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3], fase = () => away() ? niv() : using('th') === 'klassiek' ? 0 : FASE[S.pand], fnaam = (n = fase()) => n ? '-n' + n : '';
/** Hoe ver de stad op de achtergrond is meegegroeid (render/stadgroei.py), ook als je thuis een thema gebruikt. */
/** De kassa wordt bij elke verbouwing moderner: thuis elk niveau een andere, in een stad springt hij vier of vijf modellen vooruit. kant 'a' = de achterkant, zoals de klant hem ziet; zonder a zoals jij hem ziet. */
const kassaBeeld = (kant = '') => `kassa-${away() ? [0, 4, 9, 13][niv()] : S.pand}${kant}`;
const stadFase = () => away() ? niv() : FASE[S.pand];
/** De winkelzaal wordt dieper als je meer plekken hebt. Elk pand begint op zijn eigen maat; om de drie uitbreidingen van de etalage komt er een stuk bij. */
const DIEP = [2.9, 3.4, 4, 4.8, 5.8], DIEP0 = [0, 1, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
const maat = () => { const c = showCap(), g = Math.max(DIEP0[S.pand], fase() && fase() + 1); return Math.min(4, Math.max(g + Math.floor(S.up.vitrine / 3), Math.min(g + 1, c < 8 ? 0 : c < 13 ? 1 : c < 19 ? 2 : c < 27 ? 3 : 4))); }, zaalDiep = () => DIEP[maat()];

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
    greet: [tl('Hey, how you doin\'?'), tl('Yo!'), tl('Snel graag, taxi wacht.')], chat: [tl('In de Bronx betaal ik de helft.'), tl('Dit kost op Fifth Avenue tien keer zoveel.'), tl('Ik heb een taxi buiten staan.'), tl('Deal or no deal?')], chat2: [tl('Taxi!'), tl('Eerst een hotdog.'), tl('Loop door, mensen, loop door!')] },
  londen: { m: 'Arthur Nigel Oliver Winston Rajesh Alfie', v: 'Eleanor Poppy Beatrice Imogen Harriet Adaeze', skin: [0, 1, 0, 4, 2, 0], hair: ['bruin', 'grijs', 'rood', 'donker', 'blond', 'zwart'],
    wm: ['pak:#2f3440:#2f3440:hoed/#23262f', 'regen:#c9b48a:#3a3a46', 'trui:#7a2434:#4a4a55', 'jas:#4a5a3f:#3a3a2f:pet/#6b5a3a'], wv: ['regen:#a51f26:#2f3440', 'jurk:#23482f:#183324', 'pak:#4a5a78:#4a5a78', 'jas:#c9a878:#7a2434:baret/#7a2434'],
    greet: [tl('Good day!'), tl('Hello, love!'), tl('Pardon me...')], chat: [tl('Vreselijk weer, vindt u niet?'), tl('Eerst thee, dan een bod.'), tl('Mijn overgrootvader was een lord. Bijna.'), tl('Dat is werkelijk een schappelijke prijs.')], chat2: [tl('Lovely weather!'), tl('De bus is weer te laat.'), tl('Netjes in de rij graag!')] },
  berlijn: { m: 'Jürgen Kai Emre Uwe Lukas Moritz', v: 'Heike Lena Aylin Greta Frieda Nele', skin: [0, 0, 2, 0, 1], hair: ['blond', 'donker', 'paars', 'grijs', 'zwart', 'rood'],
    wm: ['jas:#23262c:#2f3a4a', 'hoodie:#e2b31c:#23262c', 'tshirt:#23262c:#4a4a55:pet/#d8413a', 'overhemd:#a5422a:#3a4a3a'], wv: ['jas:#23262c:#7a4ad0', 'hoodie:#59a85a:#23262c', 'tuinbroek:#3a5f8a:#e6d9b4', 'tshirt:#d8413a:#23262c:muts/#23262c'],
    greet: [tl('Na, alles klar?'), tl('Moin!'), tl('Hallo!')], chat: [tl('Dit heb ik vannacht in de club geruild.'), tl('Vintage. Niet oud, vintage.'), tl('Eerst een currywurst.'), tl('Op de vlooienmarkt was hij duurder.')], chat2: [tl('Wo ist die Party?'), tl('Mooie graffiti hier.'), tl('Ik ga zo weer dansen.')] },
  venetie: { m: 'Giovanni Marco Alessandro Paolo Enzo Luca', v: 'Giulia Chiara Francesca Bianca Valentina Elena', skin: [1, 1, 2, 0, 1], hair: ['donker', 'zwart', 'kastanje', 'grijs', 'bruin'],
    wm: ['streep:#23407a:#23262f:strohoed/#e0c078', 'pak:#5a4a6a:#5a4a6a', 'overhemd:#f2ead8:#3a4a5a', 'streep:#a5262c:#23262f:strohoed/#e0c078'], wv: ['jurk:#7a2434:#541824', 'jurk:#d9ae45:#a5802c', 'overhemd:#f2ead8:#a5262c:strohoed/#e0c078', 'pak:#23407a:#23407a'],
    greet: [tl('Buongiorno!'), tl('Ciao, ciao!'), tl('Permesso...')], chat: [tl('Mijn gondel ligt voor de deur.'), tl('Dit masker droeg mijn oma. Of haar vriend.'), tl('Bellissimo, wat een winkel!'), tl('Mijn schoenen zijn nog nat.')], chat2: [tl('Ciao bella!'), tl('Morgen weer hoogwater.'), tl('Eerst een espresso.')] },
  istanbul: { m: 'Mehmet Kemal Orhan Cem Hasan Selim', v: 'Elif Zeynep Defne Fatma Leyla Sevgi', skin: [1, 2, 1, 2, 1], hair: ['zwart', 'donker', 'grijs', 'zwart', 'kastanje'],
    wm: ['vest:#7a2434:#3a3a46:fez/#a5262c', 'overhemd:#f2ead8:#4a5a6a', 'jas:#4a3a2a:#3a3a46', 'trui:#1f7f8a:#3a3a46:muts/#e6e0d0'], wv: ['jurk:#1f7f8a:#155a62:hoofddoek', 'overhemd:#d9694a:#2f3446', 'jurk:#5a3a7a:#40285a', 'jas:#c98a2a:#4a3a2a:hoofddoek'],
    greet: [tl('Merhaba!'), tl('Selam!'), tl('Hoş geldiniz... o nee, dat ben jij.')], chat: [tl('Voor jou een vriendenprijs, vriend.'), tl('Dit komt uit een echt paleis!'), tl('Drink eerst een glaasje thee.'), tl('Mijn neef heeft precies zo\'n winkel.')], chat2: [tl('Merhaba!'), tl('Mooi kleed heb je daar.'), tl('De veerboot wacht niet.')] },
  athene: { m: 'Nikos Yiannis Kostas Stavros Dimitris Theo', v: 'Eleni Katerina Despina Ioanna Zoi Daphne', skin: [1, 1, 2, 1, 0], hair: ['zwart', 'donker', 'grijs', 'bruin', 'wit'],
    wm: ['overhemd:#f4f2ec:#2a63a5', 'streep:#2a63a5:#e6e0d0:kapitein/#fff', 'tshirt:#2a63a5:#c9b48a', 'vest:#23262f:#4a4a55:pet/#23262f'], wv: ['jurk:#f4f2ec:#c9d4e2', 'jurk:#2a63a5:#1c4576', 'overhemd:#e6b8a0:#f4f2ec:strohoed/#e0c078', 'tshirt:#f4f2ec:#2a63a5'],
    greet: [tl('Yassou!'), tl('Kalimera!'), tl('Ela!')], chat: [tl('Gevonden toen we de metro groeven.'), tl('Rustig aan, het is veertig graden.'), tl('Hier staat een echte handtekening op. Van een god.'), tl('Mijn geit heeft het opgegraven.')], chat2: [tl('Yassou!'), tl('Eerst olijven, dan zaken.'), tl('Wat een uitzicht op de tempel!')] },
  mumbai: { m: 'Arjun Vikram Rohan Sanjay Imran Deepak', v: 'Ananya Kavya Meera Sunita Aisha Lakshmi', skin: [3, 2, 3, 4, 2, 3], hair: ['zwart', 'zwart', 'donker', 'grijs', 'zwart'],
    wm: ['galabia:#f2ead8:#d9a43a:tulband/#e0722a', 'overhemd:#e0722a:#f2ead8', 'galabia:#a32a6a:#e6c36a', 'pak:#4a2f6a:#4a2f6a'], wv: ['galabia:#a32a6a:#e6b040', 'jurk:#e0722a:#b5541c', 'galabia:#1f8f7a:#e6c36a', 'jurk:#6a2a8a:#4a1c62'],
    greet: [tl('Namaste!'), tl('Hallo, hallo!'), tl('Kya haal hai?')], chat: [tl('Deze droeg ze in de film met de regen.'), tl('Mijn bruiloft duurt vier dagen. Ik heb goud nodig.'), tl('De trein was vol, dus ik zat erbovenop.'), tl('Extra scherp graag. De prijs bedoel ik.')], chat2: [tl('Namaste!'), tl('Ze filmen hier om de hoek!'), tl('Pas op, een koe op de weg.')] },
  sydney: { m: 'Lachlan Bruce Cooper Jarrah Finn Mitch', v: 'Matilda Kylie Sheila Ruby Tahlia Bronte', skin: [0, 1, 0, 4, 1], hair: ['blond', 'lichtblond', 'bruin', 'donker', 'rood', 'blond'],
    wm: ['tshirt:#f0862a:#c9b48a', 'overhemd:#c9b48a:#8a7a52:hoed/#8a6238', 'tshirt:#1f8fa8:#e6e0d0:pet/#f0c23a', 'overhemd:#e8574a:#c9b48a:strohoed/#e0c078'], wv: ['tshirt:#f2c230:#1f8fa8', 'jurk:#1f8fa8:#166a7c:strohoed/#e0c078', 'sport:#e8574a:#23262f', 'overhemd:#c9b48a:#8a7a52:hoed/#8a6238'],
    greet: [tl('G\'day!'), tl('Hé, mate!'), tl('No worries!')], chat: [tl('Gevonden op het strand, onder een kwal.'), tl('Pas op, er kan een spin in zitten.'), tl('Mijn kangoeroe heeft er één keer op gezeten.'), tl('De golven zijn vandaag top, dus snel graag.')], chat2: [tl('G\'day!'), tl('Eerst de barbecue aan.'), tl('Veeg je voeten, zand!')] },
  rio: { m: 'João Thiago Rafael Caio Mateus Zeca', v: 'Beatriz Larissa Fernanda Juliana Luana Marina', skin: [2, 3, 4, 1, 5, 2], hair: ['zwart', 'donker', 'bruin', 'zwart', 'kastanje'],
    wm: ['tshirt:#f2c230:#2f8f4c', 'sport:#2f8f4c:#f4f2ec', 'overhemd:#2a8fd0:#f4f2ec:strohoed/#e0c078', 'tshirt:#f4f2ec:#2a63b5:pet/#f2c230'], wv: ['jurk:#d8407a:#a82c5c', 'sport:#f2c230:#2f8f4c', 'jurk:#2f9a5c:#1f6a3f', 'tshirt:#f0862a:#f4f2ec'],
    greet: [tl('Oi!'), tl('Tudo bem?'), tl('Olá, olá!')], chat: [tl('Na carnaval heb ik altijd geld nodig.'), tl('Deze bal is door een kampioen geschopt.'), tl('Kunnen we dansend onderhandelen?'), tl('Mijn hele straat speelt trommel.')], chat2: [tl('Oi, oi!'), tl('Gooooal!'), tl('Hoor je de samba?')] },
  lasvegas: { m: 'Dean Rusty Elvin Chip Ray Dwight', v: 'Crystal Dolores Roxy Peggy Candice Trixie', skin: [0, 1, 4, 0, 2, 5], hair: ['zwart', 'grijs', 'lichtblond', 'donker', 'rood', 'blond'],
    wm: ['pak:#f2efe6:#f2efe6', 'pak:#7a1c34:#7a1c34:hoed/#23262f', 'overhemd:#e0a01c:#23262f', 'jas:#6b4426:#3a4a6a:hoed/#c9a45a'], wv: ['jurk:#c9202e:#8f1420', 'jurk:#e6b83f:#b5882a', 'pak:#23262f:#23262f', 'jurk:#7a4ad0:#5a34a0'],
    greet: [tl('Howdy!'), tl('Alles op rood!'), tl('Hé, geluksvogel!')], chat: [tl('Ik win het zo weer terug. Echt.'), tl('Zeven is mijn geluksgetal.'), tl('We zijn vannacht getrouwd. Denk ik.'), tl('Dubbel of niets?')], chat2: [tl('Jackpot!'), tl('Hoe laat is het? Is het dag?'), tl('Eerst nog één gokje.')] }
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
const crowds = {}, NR0 = { haven: 56, parijs: 82, tokio: 106, cairo: 130, newyork: 154, chic: 178, londen: 233, berlijn: 245, venetie: 257, istanbul: 269, athene: 281, mumbai: 293, sydney: 305, rio: 317, lasvegas: 329 };
/** In de chiquere panden komt men netjes gekleed. */
const CHIC = { tshirt: 'overhemd', hoodie: 'jas', sport: 'pak', streep: 'overhemd', tuinbroek: 'pak', vest: 'pak' };
function crowd() {
  const k = away() ? S.at : S.pand >= 3 ? 'chic' : 'thuis';
  return crowds[k] = crowds[k] || (k === 'thuis' ? FOLK : k === 'chic' ? FOLK.map((F, i) => { const w = !F.man && i % 2 && F.wear !== 'jas' ? 'jurk' : CHIC[F.wear] || F.wear; return { ...F, nr: NR0.chic + i, wear: w, c: w === F.wear ? F.c : ['#2f3446', '#6a2236', '#3f5a4c', '#54406e', '#2b4468', '#7a5a34'][i % 6], c2: w === 'pak' || w === 'overhemd' ? '#2b2d3a' : F.c2, x: F.x.filter(x => x !== 'rugzak' && x !== 'koptel') }; }) : makeLocals(k).map((F, i) => (F.nr = NR0[k] + i, F)));
}
const talk = k => away() ? LOCALS[S.at][k] : null;
