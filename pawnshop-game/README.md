# De Lommerd

Nederlandstalige pandjeshuisgame voor Android en browser. Koop, beleen, ruil en verkoop spullen waarvan je de
prijs niet weet, richt je etalage in, koop grotere panden en los de schuld op tijd af.

- `web/`: de game zelf (gewone HTML, CSS en JavaScript; open `index.html`)
  - `engine.js`: spelregels, prijzen en balans
  - `items.js`: alle spullen met tekening, basisprijs en kans op vervalsing
  - `views.js`: de aanzichten zaal, vitrine, muur, opslag en voorgevel
  - `items2.js`: verzamelkaarten, schilderijen en luchtvaart; `items3.js`: gereedschap, horloges, munten, wapens, topstukken en verloren bagage; `auction.js`: de luchthaven met vier veilingzalen
  - `people.js` en `scene.js`: tekenen klanten, winkel en titelscherm; `ui.js`: schermen, bediening en effecten
  - `mob.js`: laat klanten en voorbijgangers lopen, kijken en praten; de vijftig personages staan in `FOLK` in `people.js`
  - `staff.js`: personeel, weekloon, aangifte en de regels van de winkelhulp
  - `places.js`: per pand en per stad het gebouw, de gevel, de straat, de mensen en hun kleding
  - `themes.js`: thema's, katten, effecten en hun prijs in diamanten
- `android/`: Android-schil. `./build.sh` maakt `android/build/lommerd.apk`

Lettertypen: Lilita One en Nunito, SIL Open Font License 1.1.

## Echt geld (nog niet actief)

De Stijlwinkel toont de pakketten uit `PACKS` in `web/themes.js` als "binnenkort". Om ze te verkopen is nodig:
een Google Play-ontwikkelaarsaccount met betaalprofiel, een app met eigen releasesleutel, de producten `gems_100`,
`gems_300` en `gems_700` in Play Console, en de Google Play Billing Library in de Android-schil. Controleer elke
aankoop voordat er diamanten worden bijgeschreven.
