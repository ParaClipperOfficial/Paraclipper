# PawnShop Worldwide

Pandjeshuisgame (eerder: De Lommerd) voor Android en browser, in acht talen. De speler geeft zijn eigen zaak een naam. Koop, beleen, ruil en verkoop spullen waarvan je de
prijs niet weet, richt je etalage in, verbouw je winkels en los de schuld op tijd af.

- `web/`: de game zelf (gewone HTML, CSS en JavaScript; open `index.html`)
  - `taal.js`: naam van de game (`GAME`), de taalkeuze, de vertaalfunctie `tl` en de naam die de speler zijn zaak geeft
  - `talen/`: de vertalingen Engels, Duits, Frans, Spaans, Portugees, Italiaans en Turks; de Nederlandse tekst is de sleutel
  - `engine.js`: spelregels, prijzen en balans; de huur per stad staat in `STADHUUR`
  - `items.js`: alle spullen met tekening, basisprijs en kans op vervalsing
  - `muurmaat.js`: de vorm en draaiing van alles wat aan de muur hangt; een nieuw muurstuk hoort hier een regel te krijgen
  - `posters.js`: de 45 posters en de vijf posterplekken per winkel; de beelden maak je met `render/posters.js` en daarna `render/posters.py`
  - `views.js`: de aanzichten voorgevel, parkeerplaats, zaal, vitrine, muur, showvloer en opslag
  - `zweef.js`: naar een kast zweven en terug, en het paneel onder een kast
  - `items2.js`: verzamelkaarten, schilderijen en luchtvaart; `items3.js`: gereedschap, horloges, munten, wapens, topstukken en verloren bagage; `auction.js`: de luchthaven met vier veilingzalen
  - `items4.js`: vult elke categorie aan tot minstens 20 stuks, plus zeldzaamheid, faam en specialiteiten per plek
  - `items6.js`: acht extra soorten, stadsvondsten (`x_<stad><n>`, alleen in die stad), extra vondsten bij opgravingen (`SITEEXTRA`) en de wereldwonderen (kans `WONDERKANS` in `engine.js`)
  - `items7.js`: nog 400 producten, verdeeld over alle soorten (samen precies 1.000). Nieuwe spullen komen op een eigen vel (`spul-<soort>2.webp`) via `render/vellen.py`
  - `soorten.js`: zeldzaamheid per soort en op welk beeldvel elk voorwerp staat
  - `items5.js` en `graven.js`: de opgravingen. `SITES` zijn de zeven vindplaatsen, `KUNDE` de training, `ZWAAR` hoe gevaarlijk een gang is en wat erin ligt. Tijdens de reis sluit `graafThuis` de dagen af; de winkel waar je stond is dan dicht
  - `account.js`: spelen als gast, account maken, inloggen en online bewaren via Firebase (gewone webaanvragen, geen bibliotheek). Het spel is één tekst in `spelers/<uid>`; gebruikersnamen staan in `namen/` en gevelnamen in `gevels/`, zodat elke naam van één speler is (een gewijzigde gevelnaam komt weer vrij). Wat iemand mag, staat in `firebase/firestore.rules`; die moet je in de Firebase-console plakken. Tests geven met `window.WOLKPROEF` een nagemaakte Firebase mee (`firebase emulators:start --only auth,firestore`); zonder dat blijft bij automatische tests alles offline
  - `gids.js`: de speluitleg (Kasboek, dan Instellingen, of vanaf de voorpagina), per onderwerp. **Werk deze bij elke wijziging aan de regels of elk nieuw onderdeel bij**, in alle acht talen. Getallen komen uit de constanten van het spel. De makers van de geluiden (`KLANKBRON`, verplicht door de licenties) staan bij Instellingen
  - De weeklimiet staat in `inlog.js`: `WEEKGRATIS` opgravingen en veilingen per echte week (maandag tot en met zondag) zijn gratis, daarna kost elke keer diamanten (`weekPrijs`)
  - `items8.js`: 90 vondsten die alleen bij opgravingen bestaan. `SITELAAG` zegt welke 20 stukken bij welke vindplaats en laag (1 tot en met 8) horen; `VONDSTPLEK` is de omgekeerde lijst. Beeld: `spul-opgraving3.webp`
  - `items9.js`: 40 containervondsten uit de hele wereld (soort `zee`, alleen in containers) en 10 voertuigen. Beeld: `spul-zee.webp` en `spul-auto2.webp`
  - `haven.js`: de containerveiling in vier havens (Rotterdam, Kaapstad, Singapore, New York): inhoud, heftruck, bieden op het geheel en uitladen (meenemen of op de kade verkopen voor de helft). `KISTVORM` en `HM` horen bij de beelden uit `render/haven.py` en `render/veilzaal.py`
  - `veil.js`: de zaal waar je zelf iets laat veilen: laagste prijs, bieders met een eigen smaak, aanprijzen, verkocht of terug
  - `vrij.js`: vrijspelen. `DOELEN` zegt per plek (`g:` opgraving, `h:` veilingzaal, `v:` haven, `w:` winkel, `z:` eigen zaal) welke doelen nodig zijn; wat open is staat in `S.vrij` en blijft open. Spellen van voor 12.7 houden wat ze al hadden (`vrijOud`)
  - Archeologen (`ARCHEO`), uitrusting (`UITRUST`, opgeslagen in `S.graaf.uit`), eerlijke kansen (`kansDiep`) en het bonnetje na een reis (`bonHtml`) staan ook in `graven.js`. `closeDay` geeft elke regel een soort mee (`winkel`, `loon`), zodat het bonnetje per winkel kan optellen
  - Beheerders verdelen: `moveBoss` ruilt twee beheerders, `bossVerdeel` zet de besten in de duurste winkels (`staff.js`)
  - Wat een beheerder per nacht mag uitgeven: `S.limiet[winkel]`, met een schuifknop (`limietHtml` in `ui.js`); niets ingesteld is `BOSSDEEL` van de kas
  - `wand.js`: de achterwand van de 3D-winkel aankleden met diamanten (11 borden, zijkanten, verlichting en rand; elk gekocht bord opent een plek erbij)
  - `echt.js` en `img/`: de gerenderde 3D-beelden en hoe ze aan de spullen hangen
  - `people.js` en `scene.js`: klanten, toonbank en titelscherm; `ui.js`: schermen, bediening en effecten
  - `film.js`: het filmpje bij een uitbreiding, met je winkel ervoor en erna
  - `reis.js`: de reis naar een andere winkel; `VERVOER` bepaalt wat met de auto of de boot gaat, de rest vliegt
  - `wereld.js`: de wereldbol (WebGL) met alle winkels en opgravingen (`LIGT`); de beelden staan in `aarde.js`, gemaakt met `render/aarde.py` uit NASA-beelden (publiek domein)
  - `ik.js`: je eigen poppetje, opgebouwd uit losse lagen (`img/ik-*`, plekken in `ikplek.js`), met heren- en dameskleding, hoeden en prijzen. Aan de toonbank zie je jezelf van achteren (aan of uit te zetten), in de zaal van voren
  - `inlog.js`: de dagelijkse inlogbonus (dag 1 geeft 1 diamant, dag 100 geeft er 200). Diamanten, stijl, poppetje en inlogdagen blijven bij een nieuw spel
  - `ui.js`, `MENU` en `LEAF`: de groepen en bladen onder Uitbreiden; `LOOKS` in `views.js` bepaalt de volgorde van de aanzichten
  - `kat.js`: je huisdier (katten, hond, hamster, schildpad, koala, chinchilla, papegaai) dat rondloopt in de zaal, bij de parkeerplaats of in de opslag, en van zich laat horen als je het aantikt (beelden uit `render/klein.py` en `render/dieren.py`, op een strook gezet met `render/katstrook.py`; prijzen, voordelen en niveaus staan in `themes.js`)
  - `geluid.js` en `klank/`: echte opnames per winkel, de deurbel, voetstappen en alle korte geluiden (gebouwd met `render/geluid.py`)
  - `versleep.js`: vaste plekken voor spullen, en twee seconden vasthouden om iets te verplaatsen
  - `praat.js`: wat mensen zeggen als je op ze tikt, per plek en per stad (`PRAAT`); een zin komt pas terug als de rest geweest is
  - `mob.js`: laat klanten en voorbijgangers lopen, kijken en praten; de vijftig personages staan in `FOLK` in `people.js`
  - `staff.js`: personeel per winkel (`S.ploeg[winkel]`), weekloon, aangifte, en de beheerders (`BOSSES`) die je andere winkels runnen. Elke winkel heeft een eigen voorraad: `S.stock` waar jij staat, `S.branch` voor de rest
  - `ploeg.js`: waar je personeel staat (Vera achter de toonbank, Boris in de zaal, Kiki op straat, Gijs achter de werkbank), het venster van de werkbank en de bladzijde Personeel
  - `daglicht.js`: dag en nacht. Dicht = avond, open = licht; in `NACHTSTAD` andersom. Beelden heten dan `...-nacht` of `...-dag`; de avondgeluiden per plek staan in `STILLE_` in `geluid.js`
  - Prijzen en niveaus staan boven in `engine.js`: `UPS` (ruimtes en gereedschap), `BOOKS` (kennis), `PANDEN` (de vijftien niveaus van je eerste winkel, `S.pand`), `STADBOUW` (de vier niveaus van een winkel in een andere stad, `S.bouw`), `STORES` (vijftien winkels), `PLUS` (het eigen voordeel van elke plek) en `LOANS` (de schuld bij elke nieuwe winkel). Verbouwen gaat met `verbouw`: het kost geld, geeft een schuld en kan pas weer als die weg is; `alsIn` rekent of tekent alsof je in een andere winkel of op een ander niveau staat. De winkelzaal wordt dieper met het aantal plekken (`maat` in `places.js`)
  - `places.js`: per niveau en per stad de mensen, hun kleding en wat ze zeggen
  - `themes.js`: thema's, katten, effecten en hun prijs in diamanten. Wat een kat oplevert staat in `b` en wordt met `kat()` toegepast; `GEMS` in `engine.js` bepaalt wat je verdient
  - `versleep.js`, `groepVan`: waar iets staat. Tot 20 cm in de glazen toonbank in de zaal (de toonbank van dichtbij zie je alleen met een klant), groter in de vitrine, boven de 65 cm op de showvloer (`isVloer` in `items4.js`) en wat rijdt buiten
  - Verhoudingen: alles wordt getekend naar de echte centimeters (`cm` per stuk, `cmOf`). Op de showvloer (de strook langs de rechtermuur van de zaal) staat een stuk op bijna ware grootte in een eigen vak (`staat` in `views.js`, met `VLOERVORM` en `VLOERBEELD` uit `muurmaat.js`); op de andere plekken is het in verhouding tot het grootste dat daar past (`relOf`)
- `render/`: maakt alle beelden met Blender (`pip install bpy scipy pillow numpy scikit-image`). Alleen nodig als er iets aan het uiterlijk verandert
  - `masks.js` + `items.py`: van tekening naar 3D-voorwerp (goud, staal, hout, stof)
  - `schuin.py`, `items.py` met `SCHUIN` en `pakschuin.py`: groot spul als massief stuk dat schuin naar het gangpad staat (`sta-<id>.webp`); nieuw groot spul heeft zo'n beeld ook nodig
  - `plakzaal.py`: zet alleen het stuk rechtsonder van de zaal terug in de bestaande beelden (`RAND=215,530,140,330 python3 rooms.py …`)
  - `drie.py`, `drievorm.py`, `driepak.py` en `drieschoon.py` (haalt botsende lampen weg): de 3D-winkel (`web/drie.js`): per winkelstijl een zaal met ingebakken licht (`web/drie/kamer-<stijl>.js`) en elk voorwerp als echte 3D-vorm (`web/drie/i/`). Hoe een voorwerp in de diepte is opgebouwd (zitting, poten, wielen, rond of plat) staat in `web/drie/diepte.js`. `web/drie/zalen.js` zegt welke zalen er zijn (`android/zalen.sh` maakt hem). De scherpe figuren (`web/img/mens-*.webp`) komen uit `mensen.py` met stand `s`. `web/drie/three.js` is three.js (MIT), gebundeld met esbuild
  - `icoon.py` en `icoonpak.py`: het icoon van de app en van de Play Store
  - `rooms.py`, `views3d.py`, `alles.sh`: de winkels, van binnen en van buiten; `plein.py`: bomen, bankjes en spullen op elke parkeerplaats; `garage.py`: de garage die op die plek komt, met 2 tot 5 verdiepingen, voor elke winkel een eigen ontwerp (`parkeer:cairo:n2` = twee verdiepingen; de maten staan ook in `GARAGE` in `views.js`); `uitzichten.py`: wat je door het raam ziet; `stadgroei.py`: hoe die stad meegroeit met je winkel (`haven-n1` tot `-n3`), daarna met `python3 pakuit.py <map>` naar `web/img`; `meer.py`: de tweede reeks panden en steden; `bouw.py`: wat er bij een verbouwing bijkomt (zijvleugels, garage, betere opslag en zaal), als `-n1`, `-n2` en `-n3` achter de naam van een beeld; `graf.py`: gangen en schatkamers van de opgravingen
  - `mensen.py`: klanten met gezicht, haar, kleding en loophoudingen; `klein.py`: katten, veilingmeubels
  - `licht.sh` en `paklicht.py`: dezelfde gevels, parkeerplaatsen en steden bij avond (`LICHT=nacht`) of bij dag (`LICHT=dag`)
  - `plakgarage.py`: zet opnieuw gerenderde verdiepingen (alleen dat stuk van het beeld, met `RAND`) terug in de bestaande garagebeelden
  - `werkbank.py`: de drie werkbanken in de opslag en de goudstaaf (via `reis.py`)
  - `speler.py` en `kapsel.py`: alle lagen van je eigen poppetje, van voren en van achteren, met haar en hoeden (`a-` = rug tot het middel voor achter de toonbank, `b-` = rug van top tot teen voor opgravingen; daarna `vlekjes.py`); `reis.py`: auto, boot, vliegtuig, kassa's (`kassa.py`: vijftien stuks, van messing tot aanraakscherm; `kassa-0` tot `kassa-14`, met een `a` erachter de achterkant voor de klant) en het hek van de parkeerplaats
  - `verf.py`: maakt van elke kamer één beeld met een doorzichtige muur (`-verf.webp`), waar het spel elke kleur uit `WALLS` achter legt. Eerst de maskers: `MASKER=1 python3 rooms.py <map> zaal:parijs:4.0 …`
  - `pak.py`: verkleint alles naar webp in `web/img`
- Inloggen met Google: `MainActivity` opent het Google-venster via Credential Manager en geeft het bewijs terug aan `googleKlaar` in `account.js`. De onderdelen daarvoor staan vast in `android/onderdelen.txt` (met sha256) en worden door `build.sh` opgehaald. In Firebase moeten Google als inlogmethode aanstaan en de Android-app `com.paraclipper.lommerd` met de SHA-1 van de sleutel zijn toegevoegd; een andere sleutel (ook die van Google Play) moet er dus bij
- `play/`: spullen voor de Play Store. `node play/pagina.mjs` maakt `pawnshop/privacy.html` en `pawnshop/delete-account.html` in de hoofdmap; de tekst komt uit `web/privacy.js`. Zie `play/PLAY-STORE.md`
- `android/`: Android-schil. `./build.sh` maakt `android/build/lommerd.apk` en `android/build/pawnshop.aab` (Play Store)

De lichamen van de klanten zijn gebaseerd op MakeHuman/MPFB2 (CC0). Lettertypen: Lilita One en Nunito, SIL Open Font License 1.1.

## Echt geld (nog niet actief)

De Stijlwinkel toont de pakketten uit `PACKS` in `web/themes.js` als "binnenkort". Om ze te verkopen is nodig:
een Google Play-ontwikkelaarsaccount met betaalprofiel, een app met eigen releasesleutel, de producten `gems_100`,
`gems_300` en `gems_700` in Play Console, en de Google Play Billing Library in de Android-schil. Controleer elke
aankoop voordat er diamanten worden bijgeschreven.

## Naam van de game wijzigen

Pas `GAME` aan in `web/taal.js`, `app_name` in `android/res/values/values.xml` en `<title>` in `web/index.html`.

## Taal toevoegen

Zet de code en naam in `LANGS` in `web/taal.js` en maak `web/talen/<code>.js` naar het voorbeeld van `en.js`.
Zet nieuwe tekst in de code altijd in `tl('...')` of tl`` `...${waarde}` ``; ontbreekt de vertaling, dan verschijnt het Nederlands.
`web/fonts/lilita-tr.woff2` bevat de Turkse letters die in Lilita One ontbreken (afgeleid van Lilita One, SIL Open Font License).

## Bronnen van de geluiden

Alle geluiden zijn echte opnames, bijgesneden en gemengd met `render/geluid.py`. De mengsels in `web/klank/` vallen waar nodig onder CC BY-SA.

| Geluid | Maker of project | Licentie |
| --- | --- | --- |
| Vogels, haven, stad, café, golven, beek, krekels, wind, trein | kvgarlic, Falcet, gezortenplotz, stephan, Luftrum, gluckose, Lisa Redfern, felix.blume, SDLx (via Blanket, bewerkt door Porrumentzio) | CC0, publiek domein of CC BY |
| Menigte | OpenRCT2 OpenSoundEffects, Ted John | CC BY 4.0 |
| Scheepsbel (ook de basis van de winkelbel), plein | Unknown Horizons | CC BY-SA 3.0 |
| Auto, kerkklok, haan, paard, kat, voetstappen, deur | Scratch 1.4 | CC BY-SA 3.0 |
| Eenden, hond | LinCity-NG | CC BY-SA 2.0 |
| Meeuwen, scheepshoorn, veilinghamer | Simutrans pak64 | Artistic License |
| Kassa | kiddpark | CC BY 3.0 |
| Munten | Flare | CC BY-SA 3.0 |
| Deur open en dicht | Vanessa Ezekowitz (Home Decor) | CC BY-SA 4.0 |
| Claxons | Eclipse SUMO | CC0 |
| Straatverkeer | Freesound (FSD50K), via npm-pakket game-sound-effects | CC0 |
| Fietsbel | OpenGameArt, via npm-pakket game-sound-effects | CC0 |
| Losse motoren | LinCity-NG | CC BY-SA 2.0 |
| Hond, knabbelen (schildpad) | OpenGameArt, via npm-pakket game-sound-effects | CC0 |
| Koala, papegaai (kraai), hamster (muis), chinchilla (konijn) | Tux Paint Stamps | GPL-2 |
| Uil en huilende hond in de verte | Freesound (FSD50K), via npm-pakket game-sound-effects | CC0 |
| Kikker | Widelands | GPL-2 |

De auto's op de parkeerplaats komen uit `render/autos.py`: `python3 autos.py <uitmap>`. Met `NEUS=1` ervoor maakt het `neus-<id>.png`: dezelfde auto recht van voren, zoals hij in een zeecontainer staat (`zeil` is een auto onder een dekzeil).

De havens komen uit `render/haven.py <uitmap> <haven>-<open|dicht>,…` en de veilingzaal met de kisten uit `render/veilzaal.py <uitmap> zaal,zuil,doos,krat,zeil,kist`.
