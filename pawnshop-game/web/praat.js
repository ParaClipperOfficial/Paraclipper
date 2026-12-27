// Wat mensen zeggen als je op ze tikt. Wat er per stad bij hoort, staat ook in LOCALS in places.js.
const PRAAT = {
  zaal: [tl('Daar zit vast een verhaal achter.'), tl('Mijn buurman heeft er drie. Opschepper.'), tl('Als ik dit koop, mag ik een week niet thuiskomen.'), tl('Werkt dit nog, of is het voor de sier?'), tl('Ik zoek een cadeau voor mijn schoonmoeder. Niet te mooi.'), tl('Hier kan ik uren rondlopen.'), tl('Niet aankomen, zeg ik steeds tegen mezelf.'), tl('Is er ook korting als ik lief kijk?'), tl('Dit rook vroeger precies zo bij opa.'), tl('Ik zag je winkel al van ver.'), tl('Verkoop je ook geluk?'), tl('Ik spaar nog even door. Bijna genoeg!'), tl('Zie ik daar nou een krasje?'), tl('Mijn horloge staat stil. Hoe laat is het?'), tl('Bij de vorige winkel was het duurder.'), tl('Dit zag ik laatst op televisie!'), tl('Ik kwam voor een schroef en nu wil ik alles.'), tl('Stof hoort erbij. Dan is het echt.'), tl('Mag je hier ook ruilen?'), tl('Ik doe net of ik er verstand van heb.')],
  straat: [tl('Ik loop hier elke dag langs.'), tl('Heb jij mijn sleutels gezien?'), tl('Ik kom morgen terug, met geld!'), tl('Mijn tas is al vol, helaas.'), tl('Weet jij waar het station is?'), tl('Rustig aan, ik ben met vakantie.'), tl('Zwaai maar terug, hoor!'), tl('Ik heb hier ooit mijn fiets verkocht. Spijt!'), tl('Even kijken, niet kopen. Dat zeg ik altijd.'), tl('Mijn voeten doen zeer van al dat winkelen.'), tl('Wist je dat je beroemd bent in deze straat?'), tl('Pas op, vers geverfd! Nee hoor, grapje.'), tl('Ik ben te laat. Alweer.'), tl('Heb je een momentje? Nee? Ik ook niet.'), tl('Dat raam mag wel eens gelapt worden.'), tl('Ruik je dat? Verse broodjes!'), tl('Ik oefen voor de marathon. Vanaf morgen.'), tl('Zeg, heb jij wisselgeld?')],
  auto: [tl('Even tegen de banden schoppen.'), tl('Is dit de originele lak?'), tl('Mag ik een rondje rijden?'), tl('Hier krijg je alle bekijks mee.'), tl('Hoor ik daar een rammeltje?'), tl('Parkeren kan ik niet, kopen wel.'), tl('Past er een kinderstoel in?'), tl('Netjes geparkeerd, hoor.'), tl('Ik ben met de bus, maar ik droom door.'), tl('Eén vorige eigenaar? Dat zeggen ze allemaal.')],
  groei: [tl('Wat is de winkel groot geworden!'), tl('Sinds jij hier zit, bouwen ze overal.'), tl('Die lampjes staan de buurt goed.')],
  ballon: [tl('Kijk, een luchtballon!'), tl('Ik herken de buurt bijna niet meer.')],
  vuur: [tl('Vuurwerk! Is er iemand jarig?'), tl('Een rode loper! Voor mij?')],
  nacht: [tl('Goedenavond!'), tl('Jij bent ook nog laat op.'), tl('Wat is het stil op straat.'), tl('Kijk eens, zoveel sterren.'), tl('Ik loop nog een rondje voor het slapen.'), tl('Zag jij die hond ook rennen?'), tl('Nachtdienst. Iemand moet het doen.'), tl('Morgen kom ik terug als je open bent.')],
  uitslapen: [tl('Overdag is het hier zo rustig.'), tl('De stad slaapt nog uit.'), tl('Vanavond ga je weer open, toch?'), tl('Wat een licht. Waar is mijn zonnebril?')],
  flyer: [tl('Een flyer? Leuk, dank je!'), tl('Oh, daar ga ik eens kijken.'), tl('Tien procent korting? Nee? Jammer.'), tl('Dank je wel!')],
  dicht: [tl('Ben je al open?'), tl('Ik wacht wel even tot je opengaat.')],
  leeg: [tl('Je etalage is leeg! Alles verkocht?')],
  expert: [tl('Mag ik mijn loep even terug?'), tl('Vervalsers worden steeds slimmer. Ik ook.'), tl('Dit is minstens honderd jaar oud.'), tl('Altijd eerst de achterkant bekijken.')],
  wacht: [tl('Die ene met die hoed houd ik in de gaten.'), tl('Bij mij komt niemand langs. Behalve jij.'), tl('Mag ik ook een stoel?'), tl('Alles veilig. Tijd voor koffie.')],
  klus: [tl('Niet weggooien! Daar kan ik nog iets van maken.'), tl('Een beetje lijm en veel geduld.'), tl('Dit schroefje was over. Vast niet belangrijk.'), tl('Zo maken ze ze niet meer.'), tl('Pas op, de lijm is nog nat.')],
  promo: [tl('Al honderd flyers uitgedeeld vandaag!'), tl('Vertel het je buren!'), tl('Wij gaan viral, let maar op.'), tl('De beste winkel van de stad, echt waar!')],
  haven: [tl('Ruik je de zee?'), tl('Die meeuw heeft mijn broodje gejat!'), tl('Nog twintig containers en dan naar huis.'), tl('Eerst een bakkie, dan weer aan de slag.'), tl('Niet kletsen maar poetsen, zeggen we hier.'), tl('Die kraan is hoger dan de kerk.')],
  parijs: [tl('Ik schilder de rivier, maar die staat nooit stil.'), tl('De toren ziet er vandaag extra mooi uit.'), tl('Een terrasje, een koffie, en de dag is goed.'), tl('De metro staakt weer. Dan maar lopen.'), tl('Voilà, precies wat ik zocht!')],
  tokio: [tl('Zullen we karaoke doen?'), tl('Mijn robot doet thuis de afwas.'), tl('Deze stad slaapt nooit. Ik ook niet.'), tl('De kersenbloesem komt eraan!'), tl('Hoogste score in de speelhal, vannacht!')],
  cairo: [tl('Overal zand. Zelfs in mijn thee.'), tl('De piramides? Die waren er al toen ik kwam.'), tl('Vanavond varen we op de Nijl.'), tl('In de schaduw is het nog veertig graden.'), tl('Mijn neef weet de weg in het museum.')],
  newyork: [tl('Koffie to go, leven to go.'), tl('Ik heb zo auditie op Broadway!'), tl('De lift is stuk. Veertig verdiepingen!'), tl('Die pizzapunt was groter dan mijn hoofd.'), tl('Tijd is geld, en ik heb geen van beide.')],
  londen: [tl('Paraplu vergeten. Natuurlijk regent het zo.'), tl('Is het al theetijd?'), tl('De klok slaat, dus ik ben te laat.'), tl('Let op het gat bij de metro!'), tl('Ik heb de koning gezien! Of iemand met een hoed.')],
  berlijn: [tl('De club gaat pas maandag dicht.'), tl('Mijn fiets is kunst. Zegt de galerie.'), tl('Zwart staat bij alles.'), tl('Ik zoek een lamp uit een oude fabriek.'), tl('Döner of currywurst? Lastige keuze.')],
  venetie: [tl('Hier heb je geen auto nodig, wel laarzen.'), tl('Die duif zit op mijn hoofd, hè?'), tl('Al drie keer verdwaald vandaag. Heerlijk.'), tl('De gondelier zingt vals, maar met gevoel.'), tl('Is dit glas uit Murano?')],
  istanbul: [tl('Die kat was hier eerder dan de winkel.'), tl('Vandaag in Europa, morgen in Azië.'), tl('Een simit voor onderweg, meer heb ik niet nodig.'), tl('Afdingen is hier een sport.'), tl('Hoor je de meeuwen boven het water?')],
  athene: [tl('Die zuil staat al eeuwen scheef.'), tl('Ik denk, dus ik koop niks.'), tl('Waar je ook graaft, je vindt een tempel.'), tl('Eerst siësta, dan de rest.'), tl('Vanavond dansen we op het plein.')],
  mumbai: [tl('Het verkeer staat vast. Dan maar lopen.'), tl('Ruik je de kruiden van de markt?'), tl('Heb je de cricketstand gehoord?'), tl('Straks komt de regen. Echt veel regen.'), tl('Ik mocht meedansen in een film!')],
  sydney: [tl('Mijn surfplank past niet in de bus.'), tl('Die vogel lachte me net uit!'), tl('Smeer je in, de zon is fel.'), tl('Vanavond naar de opera. Op slippers.'), tl('Haaien? Vandaag niet gezien.')],
  rio: [tl('Het strand roept me!'), tl('Nog honderd dagen tot carnaval!'), tl('Kokosnoot, ijskoud. Meer wil ik niet.'), tl('Bukken! Daar komt een bal!'), tl('Mijn heupen staan nooit stil.')],
  lasvegas: [tl('Ik ben niet Elvis. Dank je, dank je wel.'), tl('Mijn hotel heeft een vulkaan.'), tl('Buffet nummer drie van vandaag!'), tl('Wat in Vegas gebeurt, staat op mijn bon.'), tl('De goochelaar heeft mijn horloge nog.')]
};
let gezegd = [];
/** Kiest een zin die je nog niet gehoord hebt; pas als alles geweest is, begint het opnieuw. */
function nieuweZin(l) {
  let over = l.filter(z => !gezegd.includes(z)); if (!over.length) { const laatst = gezegd[gezegd.length - 1]; gezegd = gezegd.filter(z => !l.includes(z)); over = l.length > 1 ? l.filter(z => z !== laatst) : l; }
  const z = oneOf(over); gezegd.push(z); return z;
}
/** Alle zinnen die hier en nu passen: van de stad, van de plek waar je kijkt, en van hoe je winkel ervoor staat. */
function praatHier(waar) {
  const f = stadFase(), hier = PRAAT[S.at] || [], groei = [...(f ? PRAAT.groei : []), ...(f > 1 ? PRAAT.ballon : []), ...(f > 2 ? PRAAT.vuur : [])];
  if (waar === 'zaal') return [...(talk('chat') || []), ...CHAT, ...PRAAT.zaal, ...hier, ...(f ? PRAAT.groei.slice(0, 1) : [])];
  if (waar === 'parkeer' && lot().length) return [...CHAT3, ...PRAAT.auto, ...(f ? PRAAT.groei.slice(1) : [])];
  const overdag = [tl('Goedemorgen!'), tl('Lekker weertje, hè?')], straat = donker() ? CHAT2.filter(z => !overdag.includes(z)) : CHAT2;
  if (!isOpen()) return [...(donker() ? PRAAT.nacht : PRAAT.uitslapen), ...PRAAT.dicht, ...hier, ...(opPlek('vitrine').length ? [] : PRAAT.leeg)];
  return [...(talk('chat2') || []), ...straat, ...PRAAT.straat, ...hier, ...groei, ...(opPlek('vitrine').length ? [] : PRAAT.leeg)];
}
