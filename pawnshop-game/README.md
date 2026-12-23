# De Lommerd

Nederlandstalige pandjeshuisgame voor Android en browser. Koop, beleen, ruil en verkoop spullen waarvan je de
prijs niet weet, richt je etalage in, koop grotere panden en los de schuld op tijd af.

- `web/`: de game zelf (gewone HTML, CSS en JavaScript; open `index.html`)
  - `engine.js`: spelregels, prijzen en balans
  - `items.js`: alle spullen met tekening, basisprijs en kans op vervalsing
  - `people.js` en `scene.js`: tekenen klanten, winkel en titelscherm; `ui.js`: schermen, bediening en effecten
- `android/`: Android-schil. `./build.sh` maakt `android/build/lommerd.apk`

Lettertypen: Lilita One en Nunito, SIL Open Font License 1.1.
