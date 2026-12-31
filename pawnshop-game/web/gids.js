// De speluitleg, onder Kasboek en dan Instellingen. Getallen komen uit het spel zelf, dus die kloppen altijd.
// Verandert er iets aan de regels of komt er iets bij? Werk dan hier het hoofdstuk bij, plus de vertalingen in talen/.
/** Elk hoofdstuk: [icoon, titel, regels]. */
const GIDS = () => [
  ['book', tl('Het doel'), [
    tl`Los de schuld van ${eur(DEBT)} bij meneer Krook af binnen ${DEADLINE} dagen. Dat doe je in je kasboek.`,
    tl('Ben je te laat of raakt je kas te ver onder nul, dan is het spel voorbij.'),
    tl('Is de schuld weg, dan speel je gewoon door: met meer winkels, een voller album en veilingen op de luchthaven.'),
    tl('Onder Uitbreiden vind je Op pad. Daar haal je bijzondere spullen: je biedt op de veilingen van de luchthaven of je gaat zelf opgraven.'),
    tl('Elke nacht betaal je huur voor elke winkel die je hebt. Hoe duurder de stad en hoe groter de winkel, hoe hoger de huur. In het Kasboek zie je precies wat je vannacht betaalt.'),
    tl('In de krant lees je elke ochtend welke spullen die dag meer of minder waard zijn.'),
    tl('Onder Kasboek vind je ook de Instellingen: geluid, taal, de naam van je zaak, deze uitleg en opnieuw beginnen.')]],
  ['peep', tl('Kopen'), [
    tl('Een klant noemt zijn prijs. Bied lager en kom langzaam bij elkaar. Elk bod kost geduld. Is dat op, dan loopt de klant weg.'),
    tl('Met de loep zie je de staat, en soms of iets nep is. De expert weet het zeker, maar kost geld.'),
    tl('Vraag waar iets vandaan komt. Klinkt het verdacht, bel dan de politie. Is het echt gestolen, dan krijg je tipgeld. Bij vals alarm daalt je reputatie.'),
    tl('Een dichte kist kun je schudden om de soort te raden. Je kunt hem ook tegen betaling laten openen.'),
    tl('Sommige klanten willen ruilen. Een auto bekijk je eerst buiten.')]],
  ['fake', tl('Nep, gestolen en je reputatie'), [
    tl('Een vervalsing is bijna niets waard. Geef hem aan bij de politie of zeg eerlijk tegen de koper dat hij nep is. Allebei is goed voor je reputatie.'),
    tl('Verkoop je nep als echt, dan kan de koper zijn geld terugeisen.'),
    tl('Vindt agent Visser gestolen spullen, dan neemt hij ze mee en krijg je een boete.'),
    tl('Hoe beter je reputatie, hoe meer kopers willen betalen.')]],
  ['shop', tl('Verkopen'), [
    tl('Alleen wat in je winkel staat, trekt kopers. Spullen in de opslag ziet niemand.'),
    tl('Kies zelf het prijskaartje. Een lage prijs trekt sneller een koper, een hoge prijs kan meer opbrengen.'),
    tl('Staan er drie of meer van dezelfde soort, dan betalen kopers er 10% meer voor.'),
    tl('Knap versleten spullen op, dan worden ze meer waard.'),
    tl('Raak je iets niet kwijt? Laat het die nacht veilen, of doe het meteen weg voor de helft van de waarde.'),
    tl('Soms staat er een bestelling in de krant. Lever je op tijd, dan krijg je veel meer dan normaal.')]],
  ['doos', tl('Belenen'), [
    tl('Een klant leent geld en laat iets achter in je kluis. Na een paar dagen betaalt hij terug met rente. Komt hij niet, dan is het stuk van jou.'),
    tl('Hoe meer je uitleent, hoe groter de kans dat de klant niet terugkomt. Een betere kluisruimte geeft meer rente.')]],
  ['etalage', tl('Je winkel inrichten'), [
    tl('Kleine spullen liggen in de glazen toonbank en grotere in de vitrine. Schilderijen hangen aan de muur, stukken groter dan 65 centimeter staan op de showvloer en auto\'s op de parkeerplaats.'),
    tl('Groot spul staat op de vloer langs de rechtermuur, elk stuk in een eigen vak. Houd een stuk vast om het naar een ander vak te slepen.'),
    tl('In de winkelzaal opent de knop 3D-winkel je zaal in 3D. Loop rond, tik op een stuk om de prijs te veranderen, en kijk bij de deur naar buiten. Klanten en personeel zie je er alleen als je winkel open is.'),
    tl('Buiten zie je in het grote raam de eerste zes stukken uit je vitrine. Heeft je winkel zijvleugels, dan staan de volgende stukken in de ramen links en rechts, vier per raam.'),
    tl('Bij Spullen zie je bovenaan alles in je winkel, met per plek hoeveel er staat en hoeveel er past. Opslag, kluis en museumkast staan er apart onder.'),
    tl('Zwaarden, gitaren en kleding hangen ook aan de muur. De lijst krijgt de vorm van wat erin hangt: breed voor een zwaard, hoog voor een cape. In de 3D-winkel heeft elk stuk aan de muur een eigen vak met een prijskaartje.'),
    tl('Je begint met een open parkeerplaats voor hoogstens tien auto\'s. Verbouw je de winkel of heb je meer plek nodig, dan komt daar een garage te staan. Alle auto\'s verhuizen mee naar binnen. Elke verdieping heeft vijf vakken, en er kunnen vijf verdiepingen op.'),
    tl`Tik op een kast om dichterbij te kijken. Houd een stuk ${VASTHOUDEN / 1000} seconden vast om het te verplaatsen.`,
    tl('Onder Uitbreiden en dan Verbeteren koop je meer plekken, een betere loep en een alarm. Voor de hoogste niveaus moet je eerste winkel groot genoeg zijn.'),
    tl('Met kennis schat je prijzen beter. Je leert door te handelen of door boeken te kopen.')]],
  ['wereld', tl('Winkels en verbouwen'), [
    tl`Er zijn ${Object.keys(STORES).length} winkels, je eigen zaak meegeteld. Op de wereldbol zie je waar ze zitten. Elke winkel heeft een eigen voordeel en eigen spullen. In een andere stad betalen kopers 15% meer voor de specialiteit.`,
    tl`Elke winkel kun je verbouwen: je eerste winkel tot niveau ${PANDEN.length}, een winkel in een andere stad tot niveau ${STADBOUW.n.length}. Je ziet het buiten, binnen, in de opslag en op de parkeerplaats.`,
    tl('Ook je kassa verandert mee: van een oude messing kassa tot een modern aanraakscherm.'),
    tl('De stad achter je winkel groeit mee: eerst lampjes en hogere gebouwen, dan luchtballonnen en op het laatst vuurwerk.'),
    tl('Wat je aan je eerste winkel verbouwt, helpt al je winkels: meer klanten, meer plek en kopers die meer betalen. Een verbouwing in een andere stad telt alleen daar.'),
    tl('Je verbouwt alleen in de winkel waar je zelf bent. Reis er dus eerst heen.'),
    tl`Bij elke verbouwing komt een schuld, af te lossen in ${LOANDAYS} dagen. Pas daarna kun je die winkel verder verbouwen. Bij je eerste winkel moet ook de schuld bij meneer Krook weg zijn. Ben je te laat, dan draait de bank de verbouwing terug.`,
    tl('Elke verbouwing en elke extra winkel geeft faam, en met meer faam komen er zeldzamere spullen langs.'),
    tl`Elke nieuwe winkel heeft een eigen schuld, die je binnen ${LOANDAYS} dagen aflost. Lukt dat niet, dan neemt de bank de winkel terug.`,
    tl('Je staat zelf altijd in één winkel. De andere zijn dicht, tenzij er een beheerder is.')]],
  ['nacht', tl('Dag en nacht'), [
    tl('Is je winkel dicht, dan is het buiten avond. Laat je de eerste klant binnen, dan wordt het licht. In Tokio en Las Vegas is het andersom: daar ga je open als het donker is.'),
    tl('Na sluitingstijd is het stil op straat. Je ziet andere mensen, er rent weleens een hond voorbij en elke stad heeft zijn eigen avondgeluiden.')]],
  ['team', tl('Personeel en beheerders'), [
    tl('Personeel huur je per winkel apart in, als je er zelf bent. Wie je ergens inhuurt, werkt alleen daar en blijft er ook als jij weggaat.'),
    tl`${staffName('expert')} staat naast jou achter de toonbank, ${staffName('wacht')} bewaakt de winkelzaal, ${staffName('promo')} deelt op straat flyers uit en ${staffName('klus')} staat achter de werkbank.`,
    tl('Tik in de opslag op de werkbank om spullen op te knappen. Met een restaurateur kan dat vaker en voor de halve prijs.'),
    tl('In een winkel met een beheerder helpt je personeel ook mee: betere keuring, meer klanten, opgeknapte spullen en minder dieven.'),
    tl('Een beheerder koopt en verkoopt voor jou in een andere winkel. Je kiest zelf wie waar staat. Neem je een winkel over, dan past die beheerder op de winkel die jij verlaat.'),
    tl`Met de schuifknop stel je per winkel in hoeveel een beheerder elke nacht mag uitgeven. Kies je niets, dan is dat ${BOSSDEEL * 100}% van je kas plus de verkoop van die nacht. Bij een eigen limiet blijft er altijd genoeg over voor de huur, en voor lonen en schulden die dan betaald moeten worden.`,
    tl('De schuifknop zit op slot, zodat je hem niet per ongeluk verzet. Tik er twee keer op, dan kun je schuiven.'),
    tl('Je betaalt elke week loon. Is er geen geld, dan vertrekken ze.')]],
  ['plane', tl('Veilingen'), [
    tl('Veilingen gaan open als de schuld bij meneer Krook is afgelost. In vier zalen bied je tegen drie rivalen, één zaal per dag.'),
    tl('Iedereen mag op elk moment bieden, jij ook. Blijft het stil, dan telt de veilingmeester: eenmaal, andermaal, verkocht.'),
    tl('In een dichte tas kun je tegen betaling eerst kijken.'),
    tl('Zelf iets verkopen? Tik bij je spullen op Naar de veiling. Je kiest een laagste prijs: hoe lager, hoe meer bieders. Haalt het die prijs niet, dan krijg je het terug.'),
    tl`In de zaal prijs je het zelf aan. Elke zin werkt één keer, en alleen bij bieders die daar gevoelig voor zijn. De zaal kost ${VEILKOST * 100}% van de waarde. Vannacht laten veilen is gratis, maar brengt meestal iets minder op.`,
    weekRegel()]],
  ['hangslot', tl('Vrijspelen'), [
    tl('Winkels, veilingzalen, havens en vindplaatsen speel je vrij. Op elke kaart die nog dicht is, zie je welke doelen je moet halen en hoe ver je bent.'),
    tl('Doelen zijn bijvoorbeeld: genoeg spullen verkopen, winkels bezitten, je schuld aflossen, veilingen winnen of diep genoeg graven.'),
    tl('Alle doelen op een rij vind je bij Uitbreiden, onder Op pad. Wat je hebt vrijgespeeld, blijft altijd open.')]],
  ['doos', tl('Containers in de haven'), [
    tl`In vier havens worden hele containers geveild: ${Object.values(HAVENS).map(h => h.n).join(', ')}. Je vindt ze bij Uitbreiden, onder Op pad. Per bezoek zijn er ${KAVELS} containers.`,
    tl`Knip het slot door en kijk naar binnen. Ongeveer de helft zie je staan, de rest zit in kisten of onder een zeil. De heftruck zet er tegen betaling hoogstens ${HEFTRUCKS} open.`,
    tl('Je biedt op alles tegelijk. Win je, dan laad je uit en kies je wat er meegaat. De rest verkoop je meteen op de kade voor de helft van de waarde.'),
    tl`In containers zitten ${BYCAT.zee.length} spullen die je nergens anders vindt. Soms staat er een auto in; die gaat alleen mee als er plek is op je parkeerplaats.`,
    weekRegel()]],
  ['tools', tl('Opgravingen'), [
    tl`Een vindplaats heeft ${LAGEN} lagen. Kies steeds een gang; het percentage is precies je kans. Een misser kost een touw. Zijn je touwen op, dan ga je naar huis met alles wat je vond.`,
    tl('Mislukt een gang, dan lukt de veilige gang daarna altijd. Kies je die, dan gaat het nooit twee keer achter elkaar mis.'),
    tl`In laag ${SCHATLAAG} ligt de schatkamer, in laag ${LAGEN} het bijzonderste stuk. Haal je laag ${OPENLAAG}, dan komt de volgende vindplaats dichterbij.`,
    tl`Met training en hoogstens ${TEAMMAX} archeologen wordt je kans groter. Trainen doe je bij Verbeteren, je archeologen staan bij Team.`,
    tl('Onder Verbeteren, bij Training, koop je ook uitrusting: touwen, lampen, een zeef, kisten, een reisbureau en een grotere tent. Die gaat voortaan met elke reis mee.'),
    tl('Een reis duurt een paar dagen. Met personeel blijft je winkel open. Na afloop zie je op een bonnetje wat er thuis gebeurde.'),
    weekRegel()]],
  ['album', tl('Album en museumkast'), [
    tl`Er zijn ${Object.keys(ITEMS).length} verschillende spullen, van gewoon tot legendarisch. Elk echt stuk dat je krijgt, komt in je album.`,
    tl('Bij 10 en 25 stuks van een soort, en bij een volle soort, krijg je geld en diamanten.'),
    tl('In het album staan de soorten op alfabet. Met het zoekveld vind je een spul of een hele soort. Wat je nog niet hebt, blijft een schaduw met vraagtekens.'),
    tl('Bij spullen die in het museum mogen, staat museumstuk. Tik erop en je ziet de knop voor je museumkast. In de museumkast zelf zie je ook wat er nu in kan.'),
    tl`Zet echte artefacten en opgravingen in je museumkast. Elk stuk laat alle kopers meer betalen, tot ${MUSEUMMAX} stuks.`]],
  ['', tl('Diamanten, dieren en stijl'), [
    tl`Elke dag dat je inlogt krijg je 1 of 2 diamanten, elke zevende dag ${INLOGWEEK}. Dag ${INLOGDAGEN} geeft er ${INLOGTOP}.`,
    tl`Is de dag voorbij? Voor diamanten komen er nog ${EXTRAKLANT} klanten, hoogstens ${EXTRAPRIJS.length} keer per dag. Elke keer wordt het duurder.`,
    tl('Je krijgt ze ook voor een nieuwe winkel, een afgeloste schuld, je album en de schatkamers.'),
    tl('Tik bovenin op Shop. Daar style je je winkel met thema\'s, kleuren, effecten en huisdieren, en zie je hoe je aan diamanten komt.'),
    tl('Posters koop je ook in de shop. Elke winkel heeft vijf posterplekken: achter de kassa, twee rechts bij de vitrine en aan elke kant van de deur een. Tik in de winkelzaal op zo\'n plek om een poster op te hangen.'),
    tl('De muur achter je kassa kleed je aan in de 3D-winkel: tik op Wand aankleden of op het bord zelf. Je past alles eerst. Elk bord dat je koopt, opent een plek erbij: links, rechts, licht erboven en de rand eronder. Wat je koopt, mag je in al je winkels ophangen.'),
    tl`Elk dier heeft een eigen voordeel en gaat tot niveau ${DIERTOP}. Er helpt één dier tegelijk.`,
    tl('Je maakt ook je eigen poppetje, met kleding en hoeden.'),
    tl('Je spel wordt vanzelf bewaard: op je telefoon na elke stap, en online zodra er internet is. Spelen kan ook zonder internet.'),
    tl('Met een account ga je op een nieuwe telefoon verder waar je was. Je maakt het op de voorpagina of bij Instellingen, met Google of met je e-mailadres. Je gebruikersnaam kies je één keer.'),
    tl`De naam van je zaak kies je als je een nieuw spel begint. Wijzigen kan één keer per maand gratis. Vaker kost ${NAAMPRIJS} diamanten.`,
    tl('Elke gevelnaam en elke gebruikersnaam is van één speler. Kies je een andere gevelnaam, dan komt je oude weer vrij.'),
    tl('Begin je opnieuw, dan houd je je diamanten, stijl, dieren en poppetje.')]]
];
const weekRegel = () => tl`Per week zijn ${WEEKGRATIS} veilingen, ${WEEKGRATIS} containerveilingen en ${WEEKGRATIS} opgravingen gratis. Daarna kost elke keer diamanten: eerst ${WEEKSTAP}, oplopend tot ${WEEKTOP}. Op maandag begin je weer opnieuw.`;
const gidsHtml = () => `<div class="gids"><h1>${tl`Zo speel je`}</h1><p>${tl`Tik op een onderwerp om het te openen.`}</p>${GIDS().map(([i, t, r], n) => `<details${n ? '' : ' open'}><summary>${i ? icon(i) : GEM}<b>${t}</b></summary><ul>${r.map(x => `<li>${x}</li>`).join('')}</ul></details>`).join('')}<div class="vast">${btn('close', tl('Terug naar de winkel'), { c: 'main wide' })}</div></div>`;
