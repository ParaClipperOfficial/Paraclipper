# Naar de Play Store

## Wat er klaar is
- `android/build/pawnshop.aab`: het bestand om te uploaden (gemaakt door `android/build.sh`, voor Android 16 / API 36).
- `pawnshop/privacy.html` (https://paraclipperofficial.github.io/Paraclipper/pawnshop/privacy.html): privacyverklaring in 8 talen. Dezelfde tekst staat in het spel bij Instellingen, Privacy.
- `pawnshop/delete-account.html` (https://paraclipperofficial.github.io/Paraclipper/pawnshop/delete-account.html): account verwijderen zonder het spel.

De website toont de map `pawnshop/` van de tak `main`; zet wijzigingen daar dus ook neer.

## Wat er nog moet
1. Na het aanmaken van de app in Play Console: de SHA-1 van "App signing" bij de Android-app in Firebase toevoegen, anders werkt inloggen met Google niet in de Play Store-versie.

## Antwoorden voor het formulier Gegevensveiligheid (Data safety)
| Gegeven | Verzameld | Gedeeld | Waarvoor | Verplicht |
|---|---|---|---|---|
| E-mailadres | ja | nee | accountbeheer | nee, je kunt als gast spelen |
| Naam (alleen via Google) | ja | nee | accountbeheer | nee |
| Gebruikers-ID's (uid, gebruikersnaam) | ja | nee | accountbeheer, werking van de app | ja |
| Foto's: profielfoto (alleen via Google) | ja | nee | accountbeheer | nee |
| App-activiteit: spelvoortgang | ja | nee | werking van de app | ja |
| Toestel- of andere ID's: willekeurige code | ja | nee | werking van de app | ja |

- Versleuteld verstuurd: ja. Verwijderen mogelijk: ja, in het spel en via de webpagina.
- Advertenties: nee. Leeftijd: 13 jaar en ouder.
- Google (Firebase) is hier verwerker; dat telt in het formulier niet als delen.
