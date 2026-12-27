// De Stijlwinkel. Thema's en effecten zijn versiering; de kat die in je winkel zit geeft een klein voordeel (b), zie kat() in engine.js.
const fish = (c, d) => pt('M0 10Q12 -4 28 8L38 0V20L28 12Q12 24 0 10Z', c) + ci(8, 8, 2.4, INK) + pt('M16 4Q22 10 16 16Z', d);
const THEMES = {
  klassiek: { n: tl('Gewone winkel'), d: tl('Zonder thema. Elk pand heeft weer zijn eigen uiterlijk dat bij het niveau hoort.'), gems: 0 },
  west: { n: tl('Wilde Westen'), d: tl('Stof, cactussen en een deal bij zonsondergang.'), gems: 120, w: ['#d98a4a', '#c97838'], p: 'planks', sky: ['#ffb45e', '#ff7a5c'], view: 'west', top: ['#ffcf8a', '#8e4a24', '#6d3518'], lamp: '#c2264f', a: '#ffcf6b' },
  jungle: { n: tl('Junglehut'), d: tl('Tussen de lianen, naast een waterval.'), gems: 150, w: ['#3fb56f', '#32a061'], p: 'leaves', sky: ['#a6f0ff', '#d9ffc4'], view: 'jungle', top: ['#e8b678', '#7a5a2a', '#5f441d'], lamp: '#ffd23f', a: '#b6f07a', fall: 'leaf' },
  snoep: { n: tl('Snoepwinkel'), d: tl('Alles is roze en ruikt naar suiker.'), gems: 160, w: ['#ff9fd0', '#ffb8dd'], p: 'lines', sky: ['#bff0ff', '#ffe0f2'], view: 'snoep', top: ['#fff', '#7fdcc8', '#5cc9b2'], lamp: '#7b5cff', a: '#ffc4e2', fall: 'candy' },
  zee: { n: tl('Onderzee'), d: tl('Een winkel op de bodem van de oceaan. Vissen kijken mee.'), gems: 200, w: ['#1f8fd0', '#1a7fbd'], p: 'waves', sky: ['#5ce0f0', '#1f7fc4'], view: 'zee', top: ['#ffe2a0', '#c98e4a', '#a87236'], lamp: '#ff7ab0', a: '#8fe9ff', fall: 'bubble' },
  spook: { n: tl('Spookhuis'), d: tl('Klanten komen graag. Of ze weer weggaan?'), gems: 200, w: ['#6a4a9c', '#5d3f8c'], p: 'bricks', sky: ['#3a2670', '#c25a8a'], view: 'spook', top: ['#b7a3d9', '#3b2a5c', '#2b1c4a'], lamp: '#ff8a3d', a: '#ffb35c', fall: 'ghost' },
  kerst: { n: tl('Kerstwinkel'), d: tl('Verse sneeuw, lichtjes en warme chocomel.'), gems: 220, w: ['#d9384a', '#c62f41'], p: 'stars', sky: ['#4b6bd0', '#c4d9ff'], view: 'kerst', top: ['#fff', '#1f8a5a', '#176e47'], lamp: '#ffd23f', a: '#ffd9a0', fall: 'snow', lights: 1 },
  neon: { n: tl('Neonstad'), d: tl('Het jaar 2099. Pandjeshuizen bestaan nog steeds.'), gems: 280, w: ['#33207a', '#40298f'], p: 'grid', sky: ['#241260', '#ff3d9a'], view: 'neon', top: ['#3fe0ff', '#241260', '#3a1f86'], lamp: '#ff3d9a', a: '#7df0ff', fall: 'spark', lights: 1 },
  ruimte: { n: tl('Ruimtestation'), d: tl('Geen zwaartekracht, wel onderhandelen.'), gems: 350, w: ['#8f9ac4', '#808cb8'], p: 'checks', sky: ['#120a33', '#3a2a86'], view: 'ruimte', top: ['#e6ecff', '#59649a', '#465080'], lamp: '#5cc8ff', a: '#c9c2ff', fall: 'spark' }
};
const CATSKINS = {
  rood: { n: tl('Duit'), d: tl('Rood, rond en altijd bij de kassa.'), gems: 0, c: ['#ff9a3d', '#fff3d6', '#d96a16'] }, zwart: { n: tl('Schaduw'), d: tl('Brengt geluk, zegt hij zelf.'), gems: 150, c: ['#4a3f66', '#cfc4e6', '#33294d'] },
  sneeuw: { n: tl('Sneeuwbal'), d: tl('Wit, pluizig en verwend.'), gems: 200, c: ['#fff', '#ffd9e6', '#cfd6e6'], hat: 'bow' }, piraat: { n: tl('Kapitein Klauw'), d: tl('Ruilt alleen voor vis.'), gems: 350, c: ['#a8adc0', '#fff', '#7a8098'], hat: 'pirate' },
  tijger: { n: tl('Miniatuurtijger'), d: tl('Denkt dat hij heel groot is.'), gems: 450, c: ['#ffc23d', '#fff', INK], hat: 'cool' }, koning: { n: tl('Koning Kater'), d: tl('De winkel is eigenlijk van hem.'), gems: 700, c: ['#8a6bff', '#fff3d6', '#573bd0'], hat: 'crown' },
  robot: { n: tl('Robokat 3000'), d: tl('Spint op zonne-energie.'), gems: 1000, c: ['#b9d6e6', '#7dffd6', '#6d94aa'], hat: 'antenna' },
  hamster: { n: tl('Knabbel'), d: tl('Hamster. Propt alles in zijn wangen, ook jouw spullen.'), gems: 250, v: 1.300 }, schildpad: { n: tl('Turbo'), d: tl('Schildpad. Heeft zijn eigen huis bij zich en betaalt nergens huur.'), gems: 300, v: .4 },
  hond: { n: tl('Speurneus Bobbie'), d: tl('Hond. Ruikt een vervalsing al bij de voordeur.'), gems: 400, v: 1.300 }, papegaai: { n: tl('Kapitein Lorre'), d: tl('Papegaai. Praat op de veiling iedereen omver.'), gems: 500, v: 1.800 },
  koala: { n: tl('Knuffel'), d: tl('Koala. Wie hem ziet, gaat blij naar huis.'), gems: 600, v: .6 }, chinchilla: { n: tl('Stofje'), d: tl('Chinchilla. De zachtste poetsdoek van de stad.'), gems: 850, v: 1.200 }
};
/** Wat elk dier doet op niveau 1, 2 en 3. Alleen het dier in je winkel helpt mee. */
const DIERKRACHT = {
  rood: [[1, 2, 3], n => tl`Klanten hebben ${n} extra geduld`], zwart: [[50, 65, 80], n => tl`${n}% minder kans op inbraak`], sneeuw: [[10, 13, 16], n => tl`${n}% meer rente op leningen`], piraat: [[6, 8, 10], n => tl`Verkopers vragen ${n}% minder`],
  tijger: [[2, 3, 4], n => tl`${n} extra klanten per dag`], koning: [[10, 12, 15], n => tl`Panden, winkels en verbeteringen zijn ${n}% goedkoper`], robot: [[8, 10, 12], n => tl`Kopers betalen ${n}% meer`],
  hamster: [[6, 10, 15], n => tl`${n} extra plekken in je opslag`], schildpad: [[20, 35, 50], n => tl`${n}% minder huur en stroom`], hond: [[30, 45, 60], n => tl`${n}% minder vervalsingen aan je toonbank`],
  papegaai: [[10, 15, 20], n => tl`Je veilingen brengen ${n}% meer op`], koala: [[40, 70, 100], n => tl`${n}% kans op 1 extra reputatie bij elke deal`], chinchilla: [[30, 45, 60], n => tl`Opknappen is ${n}% goedkoper`]
}, DIERTOP = 3;
/** Verbeteren kost een deel van de aankoopprijs; het gratis dier heeft een vaste prijs. */
const dierNiv = k => S.dier && S.dier[k] || 1, dierPrijs = k => dierNiv(k) >= DIERTOP ? null : Math.max([80, 160][dierNiv(k) - 1], Math.round(CATSKINS[k].gems * [.4, .8][dierNiv(k) - 1] / 10) * 10);
const dierTekst = (k, n = dierNiv(k)) => DIERKRACHT[k][1](DIERKRACHT[k][0][n - 1]);
/** De kracht van het dier als het in de winkel is, anders 0. */
const kracht = k => S.use.cat === k ? DIERKRACHT[k][0][dierNiv(k) - 1] : 0;
function dierBeter(k) { const c = dierPrijs(k); if (c == null || !S.own.cat.includes(k) || S.gems < c) return false; S.gems -= c; S.dier = { ...S.dier, [k]: dierNiv(k) + 1 }; return true; }
const EFFECTS = {
  confetti: { n: tl('Confetti'), d: tl('Het klassieke feestje.'), gems: 0, s: '' }, hart: { n: tl('Hartjes'), d: tl('Zaken doen met liefde.'), gems: 30, s: pt('M12 21Q0 12 3 6Q8 0 12 7Q16 0 21 6Q24 12 12 21Z', '#ff4f7a') },
  ster: { n: tl('Sterrenregen'), d: tl('Voor wie wil schitteren.'), gems: 40, s: pt('M12 1L15 9L23 9L17 14L19 22L12 17L5 22L7 14L1 9L9 9Z', '#ffd23f') }, geld: { n: tl('Geldregen'), d: tl('Het regent briefjes!'), gems: 60, s: re(1, 6, 22, 13, '#5ee6a0', 2) + ci(12, 12.5, 4, '#fff') },
  vis: { n: tl('Visjes'), d: tl('Je huisdier keurt dit goed.'), gems: 60, s: `<g transform="scale(.6) translate(0 8)">${fish('#5cc8ff', '#fff')}</g>` }, diamant: { n: tl('Diamanten'), d: tl('Subtiel is anders.'), gems: 90, s: pt('M6 4H18L23 10L12 22L1 10Z', '#7de8ff') + pt('M12 22L8 10H16Z', '#fff') }
};
/* Van goedkoop naar duur, katten en andere dieren door elkaar. */
const DIEREN = Object.fromEntries(Object.entries(CATSKINS).sort((a, b) => a[1].gems - b[1].gems));
const STYLES = { th: THEMES, cat: DIEREN, fx: EFFECTS };
/** Pakketten voor echt geld. Pas te koop als de app via Google Play loopt; zie README. */
const PACKS = [{ id: 'gems_100', g: 100, eur: '€1,99' }, { id: 'gems_300', g: 300, eur: '€4,99' }, { id: 'gems_700', g: 700, eur: '€9,99' }];
