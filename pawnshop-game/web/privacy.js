// De privacyverklaring. Staat in het spel bij Instellingen; play/pagina.mjs maakt er ook de webpagina voor de Play Store van.
/** Openbaar e-mailadres voor vragen; leeg zolang het er nog niet is. */
const PRIVACYMAIL = '', PRIVACYDATUM = '2026-12-27';
const privacyDelen = () => [
  [tl('Wat we bewaren'), [
    tl('Speel je als gast, dan bewaren we je spel met een willekeurig nummer. Je naam en e-mailadres kennen we dan niet.'),
    tl('Met een account bewaren we ook je e-mailadres en gebruikersnaam. Je wachtwoord wordt onleesbaar opgeslagen: ook wij kunnen het niet zien.'),
    tl('Log je in met Google, dan krijgen we van Google ook je naam en profielfoto. Het spel gebruikt die niet.'),
    tl('Bij je spel horen je voortgang, de naam van je zaak en een willekeurige code voor je toestel.'),
    tl('Google verwerkt ook technische gegevens, zoals je IP-adres, om het inloggen veilig te houden.')]],
  [tl('Waarvoor we het gebruiken'), [
    tl('Alleen om je te laten inloggen en je spel online te bewaren. Zonder deze gegevens kan dat niet.'),
    tl('Er zijn geen advertenties, we volgen je niet en we verkopen je gegevens nooit.')]],
  [tl('Waar het staat en hoe lang'), [
    tl('Je spel staat bij Google Firebase in Europa. Je inloggegevens kan Google ook in de Verenigde Staten verwerken.'),
    tl('We bewaren alles tot je het verwijdert.'),
    tl('Op je telefoon staat ook een kopie van je spel. Android kan die meenemen in de back-up van je eigen Google-account.')]],
  [tl('Jouw rechten'), [
    tl('Je mag je gegevens opvragen, laten verbeteren en laten verwijderen. Verwijderen kun je ook zelf doen: ga in het spel naar Instellingen en dan Account.'),
    tl('Ben je het ergens niet mee eens, dan kun je een klacht indienen bij de privacytoezichthouder van je land.')]],
  [tl('Leeftijd'), [
    tl('Het spel is niet bedoeld voor kinderen onder de 13. Ben je jonger dan 16, vraag dan je ouders om toestemming voordat je een account maakt.')]],
  ...(PRIVACYMAIL ? [[tl('Contact'), [tl`Heb je een vraag over je privacy? Mail naar ${PRIVACYMAIL}.`]]] : [])
];
const privacyDatum = () => tl`Laatst gewijzigd: ${new Date(PRIVACYDATUM + 'T12:00:00Z').toLocaleDateString(LANG, { day: 'numeric', month: 'long', year: 'numeric' })}`;
const privacyHtml = () => `<h1>${tl('Privacy')}</h1><div class="gids priv">${privacyDelen().map(([k, z]) => `<h2>${k}</h2>${z.map(t => `<p>${t}</p>`).join('')}`).join('')}<p class="fine">${privacyDatum()}</p><div class="vast">${btn('close', tl('Terug'), { c: 'main wide' })}</div></div>`;
