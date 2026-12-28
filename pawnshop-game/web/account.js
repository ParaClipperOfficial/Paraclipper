// Inloggen en online bewaren via Firebase, zonder extra bibliotheek. Het spel zelf werkt ook zonder internet; bewaren gebeurt zodra het kan.
// De sleutel hieronder is openbaar: wat iemand mag, staat in firebase/firestore.rules.
const WOLK = window.WOLKPROEF || { auth: 'https://identitytoolkit.googleapis.com/v1', token: 'https://securetoken.googleapis.com/v1', db: 'https://firestore.googleapis.com/v1' };
const WOLKSLEUTEL = 'AIzaSyBeqcOAWMJDz-NLzrtAN1aRxyHC7D44evM', WOLKPAD = 'projects/pawnshopworldwide-c7994/databases/(default)/documents';
/** Automatische tests mogen de echte spelers niet raken, tenzij ze een nagemaakte Firebase meegeven. */
const wolkAan = !navigator.webdriver || !!window.WOLKPROEF;
const BEWAARTIJD = 120000, NAAMREGEL = /^[A-Za-z0-9_]{3,16}$/, WWMIN = 8;
/** Wie er speelt: { soort: 'gast' | 'mail', google, uid, refresh, email, naam, tijd, hash, toestel, laatst }. tijd en hash horen bij het laatste spel dat online staat. */
let ACC = (() => { try { return JSON.parse(stored('lommerd-account')); } catch (e) { return null; } })(), accPas = null, accBezig = null, accStop = false, accFout = '', accOnline = null, accVorige = null, accLater = false;
const accBewaar = () => store_('lommerd-account', ACC ? JSON.stringify(ACC) : '');
const accIn = () => !!ACC && ACC.soort === 'mail';
const accHash = t => { let a = 5381, b = 52711; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = a * 33 ^ c; b = b * 31 ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + t.length; };
const accSpel = () => JSON.stringify({ S, zaak });

/* ---------- praten met Firebase ---------- */
class WolkFout extends Error { constructor(code) { super(code); this.code = code; } }
async function wolkVraag(url, body, pas, method) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000); let r, d;
  try {
    r = await fetch(url, { method: method || (body ? 'POST' : 'GET'), headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(pas ? { Authorization: 'Bearer ' + pas } : {}), ...(url.startsWith(WOLK.auth) ? { 'X-Firebase-Locale': LANG } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: stop.signal });
    d = await r.json();
  } catch (e) { throw new WolkFout('NET'); } finally { clearTimeout(t); }
  if (!r.ok) { const e = d.error || (d[0] || {}).error || {}; throw new WolkFout(url.startsWith(WOLK.db) ? e.status || 'ONBEKEND' : String(e.message || 'ONBEKEND').split(' ')[0]); }
  return d;
}
const accVraag = (wat, body) => wolkVraag(`${WOLK.auth}/accounts:${wat}?key=${WOLKSLEUTEL}`, body);
function accPasIn(d) { accPas = { t: d.idToken || d.id_token, tot: Date.now() + (+(d.expiresIn || d.expires_in) - 120) * 1000 }; return accPas.t; }
/** Een geldige toegangspas; een oude wordt vanzelf ververst. */
async function accToken() {
  if (accPas && accPas.tot > Date.now()) return accPas.t;
  const d = await wolkVraag(`${WOLK.token}/token?key=${WOLKSLEUTEL}`, { grant_type: 'refresh_token', refresh_token: ACC.refresh }); ACC.refresh = d.refresh_token; accBewaar(); return accPasIn(d);
}
const wolkDoc = p => `${WOLKPAD}/${p}`;
async function wolkHaal(p) { try { return await wolkVraag(`${WOLK.db}/${wolkDoc(p)}`, null, await accToken()); } catch (e) { if (e.code === 'NOT_FOUND') return null; throw e; } }
const wolkSchrijf = async writes => wolkVraag(`${WOLK.db}/${WOLKPAD}:commit`, { writes }, await accToken());
/** Het spel dat online staat, of null. */
async function accHaal() { const d = await wolkHaal('spelers/' + ACC.uid); ACC.gevel = d && d.fields.gevel ? d.fields.gevel.stringValue : ''; if (!d) return null; const f = d.fields; return { tijd: d.updateTime, spel: f.spel.stringValue, toestel: f.toestel.stringValue, naam: (f.naam || {}).stringValue || '' }; }
const accVeld = spel => ({ spel: { stringValue: spel }, toestel: { stringValue: ACC.toestel } });
const accVoorwaarde = tijd => tijd ? { updateTime: tijd } : { exists: false };
async function accZet(spel, tijd) {
  const r = await wolkSchrijf([{ update: { name: wolkDoc('spelers/' + ACC.uid), fields: accVeld(spel) }, updateMask: { fieldPaths: ['spel', 'toestel'] }, currentDocument: accVoorwaarde(tijd) }]);
  Object.assign(ACC, { tijd: r.writeResults[0].updateTime, hash: accHash(spel), laatst: Date.now() }); accBewaar();
}

/* ---------- de naam op de gevel: elke naam is van één speler ---------- */
/** Hoofdletters, spaties, accenten en leestekens tellen niet mee: "Dub's Pawn" en "dubspawn" zijn dezelfde naam. */
function gevelSleutel(n) { const k = n.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]/gu, ''); return k || 'teken-' + [...n].map(c => c.codePointAt(0).toString(16)).join('-'); }
/** gevelBezet: een ander had de naam eerder, dus deze speler moet een nieuwe kiezen. gevelUit: de regels in Firebase kennen gevelnamen nog niet. */
let gevelBezet = false, gevelUit = false;
/** Legt de naam vast en geeft de vorige vrij, in één stap. Geeft GEVELWEG als hij van een ander is. */
async function gevelClaim(naam) {
  const k = gevelSleutel(naam), oud = ACC.gevel || '', pad = q => 'gevels/' + encodeURIComponent(q); if (k === oud) return; const van = d => d ? d.fields.uid.stringValue : '';
  const had = van(await wolkHaal(pad(k))); if (had && had !== ACC.uid) throw new WolkFout('GEVELWEG'); const vorige = oud && van(await wolkHaal(pad(oud))) === ACC.uid; let r;
  try { r = await wolkSchrijf([...(had ? [] : [{ update: { name: wolkDoc('gevels/' + k), fields: { uid: { stringValue: ACC.uid } } }, currentDocument: { exists: false } }]), ...(vorige ? [{ delete: wolkDoc('gevels/' + oud) }] : []), { update: { name: wolkDoc('spelers/' + ACC.uid), fields: { gevel: { stringValue: k } } }, updateMask: { fieldPaths: ['gevel'] }, currentDocument: accVoorwaarde(ACC.tijd) }]); }
  catch (e) { const nu = van(await wolkHaal(pad(k))); if (nu && nu !== ACC.uid) throw new WolkFout('GEVELWEG'); throw e; }
  Object.assign(ACC, { gevel: k, tijd: r.writeResults[r.writeResults.length - 1].updateTime }); accBewaar();
}
/** Hoort bij elke bewaarronde: een naam die zonder internet of in een oudere versie gekozen is, wordt alsnog vastgelegd. */
async function gevelBij() {
  if (!zaak || gevelUit || gevelBezet || accStop || accVorige || !ACC.tijd || gevelSleutel(zaak) === ACC.gevel) return; const naam = zaak;
  try { await gevelClaim(naam); } catch (e) { if (e.code === 'GEVELWEG') { if (zaak === naam) { gevelBezet = true; S.naamDag = ''; phase(); } } else if (e.code === 'PERMISSION_DENIED') gevelUit = true; else if (!e.code) console.error(e); }
}
/** Mag deze naam? Zonder internet wel, voorlopig: dan kijkt gevelBij later. Een trage verbinding houdt niemand langer dan een paar tellen op. */
async function gevelVrij(naam) {
  if (!wolkAan || !ACC || gevelUit) return true;
  const kijk = (async () => { if (accBezig) await accBezig; if (!ACC.uid || !ACC.tijd) await accSync(); if (accStop || !ACC.tijd) return true; await gevelClaim(naam); return true; })();
  try { return await Promise.race([kijk, new Promise(ja => setTimeout(ja, 7000, true))]); } catch (e) { if (e.code === 'PERMISSION_DENIED') gevelUit = true; return e.code !== 'GEVELWEG'; }
}

/* ---------- bewaren ---------- */
const accNieuw = o => { ACC = { toestel: (ACC || {}).toestel || Math.random().toString(36).slice(2) + Date.now().toString(36), tijd: '', hash: '', ...o }; accBewaar(); };
/** Is het spel van een ander toestel? Dan kiest de speler, tenzij hier niets nieuws is. */
async function accVergelijk(c, kijk) {
  const p = JSON.parse(c.spel), hier = accSpel(); if (c.naam && c.naam !== ACC.naam) { ACC.naam = c.naam; accBewaar(); }
  if (p.S.v !== SAVE_VERSION) { accStop = true; throw new WolkFout('VERSIE'); }
  if (accHash(hier) === accHash(c.spel)) { Object.assign(ACC, { tijd: c.tijd, hash: accHash(hier), laatst: Date.now() }); accBewaar(); return; }
  if (c.toestel === ACC.toestel && ACC.hash) return accZet(hier, c.tijd); // de vorige keer is wel aangekomen, alleen het antwoord niet
  if (accHash(hier) === ACC.hash || kijk && S.phase === 'intro') return accNeem(c);
  accOnline = c; accStop = true; accLater = false; accKeuze();
}
/** Zet het spel van online op deze telefoon en start opnieuw op. */
function accNeem(c) {
  const p = JSON.parse(c.spel); accStop = true; Object.assign(ACC, { tijd: c.tijd, hash: accHash(c.spel), laatst: Date.now() }); accHerstart({ 'lommerd-save': JSON.stringify(p.S), 'lommerd-naam': p.zaak || '' });
}
function accHerstart(o) { const alles = { ...o, 'lommerd-account': ACC ? JSON.stringify(ACC) : '' }; for (const k in alles) store_(k, alles[k]); window.name = JSON.stringify({ lommerd: alles }); location.reload(); }
/** Bewaart het spel online als er iets veranderd is. eerst = vlak na het opstarten of inloggen: kijk dan eerst wat er online staat. */
function accSync(eerst) {
  if (!wolkAan || !ACC || accStop) return Promise.resolve(false); if (accBezig) return accBezig.then(() => accSync(eerst)); // eerst afmaken, dan nog eens met het laatste spel
  return accBezig = (async () => {
    await null; // anders is een ronde zonder werk al klaar voordat accBezig gezet is
    try {
      if (!ACC.uid) { const d = await accVraag('signUp', { returnSecureToken: true }); Object.assign(ACC, { uid: d.localId, refresh: d.refreshToken }); accPasIn(d); accBewaar(); }
      if (eerst || !ACC.tijd) { const c = await accHaal(); if (c && c.tijd !== ACC.tijd) { await accVergelijk(c, eerst); accFout = ''; return !accStop; } if (!c) ACC.tijd = ''; else if (c.naam) ACC.naam = c.naam; }
      const spel = accSpel(); if (accHash(spel) !== ACC.hash || !ACC.tijd) try { await accZet(spel, ACC.tijd); } catch (e) { if (!['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED', 'NOT_FOUND'].includes(e.code)) throw e; const c = await accHaal(); if (c) await accVergelijk(c); else await accZet(spel, ''); }
      accFout = ''; await gevelBij(); return !accStop;
    } catch (e) {
      accFout = e.code || 'ONBEKEND'; if (!e.code) console.error(e);
      if (['TOKEN_EXPIRED', 'USER_NOT_FOUND', 'INVALID_REFRESH_TOKEN', 'USER_DISABLED'].includes(accFout)) { accPas = null; if (!accIn()) { accNieuw({ soort: 'gast' }); } else accFout = 'OPNIEUW'; }
      return false;
    } finally { accBezig = null; }
  })();
}
function accStart() { if (!ACC) return; accSync(true).then(() => { if (accIn() && !ACC.naam && !accFout && !accStop && home) accNaamKies(); }); }
setInterval(() => { if (!document.hidden) accSync(); }, BEWAARTIJD);
document.addEventListener('visibilitychange', () => { if (document.hidden) accSync(); });
addEventListener('online', () => accSync());
/** Wie op spelen tikt zonder account, speelt als gast. */
function accGast() { if (!ACC) { accNieuw({ soort: 'gast' }); accSync(); } }

/* ---------- Google ---------- */
/** Het Google-venster hoort bij Android; in een gewone browser is er dus geen Google-knop. */
const googleKan = () => !!(window.Toestel && Toestel.google);
let googleBelofte = null;
/** Android roept dit aan als het Google-venster dicht is. */
function googleKlaar(token, fout) {
  const b = googleBelofte; googleBelofte = null; if (!b) return; if (token) return b.ja(token); console.warn(fout);
  b.nee(new WolkFout(/NO_CREDENTIAL|NoCredential/i.test(fout) ? 'GOOGLEGEEN' : /CANCEL/i.test(fout) && !/\[\d+\]/.test(fout) ? 'GESTOPT' : 'GOOGLESTUK'));
}
/** Laat de speler een Google-account kiezen en geeft het bewijs van Google terug. Het nummer van ons project vragen we aan Firebase. */
async function googleBewijs() {
  const d = await accVraag('createAuthUri', { providerId: 'google.com', continueUri: 'https://pawnshopworldwide-c7994.firebaseapp.com/__/auth/handler' }), client = new URL(d.authUri).searchParams.get('client_id');
  if (googleBelofte) googleBelofte.nee(new WolkFout('GESTOPT')); return new Promise((ja, nee) => { googleBelofte = { ja, nee }; Toestel.google(client); });
}
const googleLogin = (bewijs, meer) => accVraag('signInWithIdp', { requestUri: 'http://localhost', postBody: 'providerId=google.com&id_token=' + encodeURIComponent(bewijs), returnSecureToken: true, ...meer });
/** Inloggen of een account maken met Google. Een gast houdt zijn plek, tenzij er al een account bij dit Google-adres hoort. */
async function accGoogle() {
  const bewijs = await googleBewijs(); if (accBezig) await accBezig; let d;
  if (ACC && ACC.uid && !accIn()) try { d = await googleLogin(bewijs, { idToken: await accToken() }); } catch (e) { if (!['EMAIL_EXISTS', 'FEDERATED_USER_ID_ALREADY_LINKED', 'CREDENTIAL_ALREADY_IN_USE', 'TOKEN_EXPIRED', 'USER_NOT_FOUND', 'INVALID_REFRESH_TOKEN'].includes(e.code)) throw e; }
  if (d && d.errorMessage || !d) d = await googleLogin(bewijs); if (d.needConfirmation || !d.idToken) throw new WolkFout('EMAIL_EXISTS');
  await accBinnen(d, d.email || '', true);
}
/** Google erbij zetten als je al met een wachtwoord bent ingelogd. */
async function accKoppel() {
  const bewijs = await googleBewijs(), d = await googleLogin(bewijs, { idToken: await accToken() }); if (d.errorMessage) throw new WolkFout(d.errorMessage);
  Object.assign(ACC, { google: true, refresh: d.refreshToken || ACC.refresh }); accPas = null; accBewaar(); accBlad(); toast(tl('Google is gekoppeld.'));
}

/* ---------- vensters ---------- */
const ACCFOUT = c => ({
  NET: tl('Geen verbinding. Kijk of je internet hebt en probeer het opnieuw.'), EMAIL_EXISTS: tl('Met dit e-mailadres is al een account gemaakt. Log in, of kies een ander adres.'),
  INVALID_EMAIL: tl('Dit is geen geldig e-mailadres.'), MISSING_EMAIL: tl('Dit is geen geldig e-mailadres.'), WEAK_PASSWORD: tl`Kies een wachtwoord van minstens ${WWMIN} tekens.`, WWKORT: tl`Kies een wachtwoord van minstens ${WWMIN} tekens.`, PASSWORD_DOES_NOT_MEET_REQUIREMENTS: tl('Dit wachtwoord is te makkelijk. Gebruik letters, cijfers en tekens.'),
  INVALID_LOGIN_CREDENTIALS: tl('Dit e-mailadres of wachtwoord klopt niet.'), INVALID_PASSWORD: tl('Dit e-mailadres of wachtwoord klopt niet.'), EMAIL_NOT_FOUND: tl('Dit e-mailadres of wachtwoord klopt niet.'),
  TOO_MANY_ATTEMPTS_TRY_LATER: tl('Te vaak geprobeerd. Wacht even en probeer het dan opnieuw.'), USER_NOT_FOUND: tl('Kies het Google-account waarmee je bent ingelogd.'), USER_DISABLED: tl('Dit account is geblokkeerd.'),
  NAAMFOUT: tl('Gebruik 3 tot 16 letters, cijfers of streepjes (_), zonder spaties.'), NAAMWEG: tl('Deze gebruikersnaam is al bezet. Kies een andere.'), VERSIE: tl('Je online spel is van een nieuwere versie. Werk eerst de app bij.'), OPNIEUW: tl('Log opnieuw in om verder online te bewaren.'),
  GOOGLEGEEN: tl('Er staat nog geen Google-account op deze telefoon. Voeg er een toe bij de instellingen van je telefoon.'), GOOGLESTUK: tl('Inloggen met Google lukt nu niet. Probeer het later opnieuw of gebruik je e-mailadres.'), OPERATION_NOT_ALLOWED: tl('Inloggen met Google lukt nu niet. Probeer het later opnieuw of gebruik je e-mailadres.'),
  FEDERATED_USER_ID_ALREADY_LINKED: tl('Dit Google-account hoort al bij een andere speler.'), GOOGLEANDER: tl('Kies het Google-account waarmee je bent ingelogd.')
})[c] || tl('Er ging iets mis. Probeer het later opnieuw.');
const accVak = (id, label, type, extra) => `<label class="accvak" for="${id}"><span>${label}</span><input id="${id}" type="${type}" ${extra}></label>`;
const accKop = t => `<h1>${t}</h1><p class="badt" id="accfout" role="alert" hidden></p>`;
const accZeg = c => { const e = $('accfout'); if (!e) return; e.textContent = c ? ACCFOUT(c) : ''; e.hidden = !c; };
const accMailVak = () => accVak('accmail', tl('E-mailadres'), 'email', 'autocomplete="email" autocapitalize="none" spellcheck="false" enterkeyhint="next" maxlength="120"');
const accNaamVak = () => accVak('accnaam', tl('Gebruikersnaam'), 'text', 'autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" maxlength="16"') + `<p class="fine">${tl('Je gebruikersnaam ligt daarna vast. De naam op je gevel kun je wel wijzigen.')}</p>`;
const accWwVak = nieuw => accVak('accww', tl('Wachtwoord'), 'password', `autocomplete="${nieuw ? 'new' : 'current'}-password" enterkeyhint="done" maxlength="100"`);
const googleKnop = (a = 'accgoogle', t = tl('Inloggen met Google')) => googleKan() ? `<button type="button" class="googleknop" id="b-${a}" data-a="${a}"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>${t}</span></button>` : '';
const googleBoven = () => googleKan() ? `${googleKnop()}<p class="accof"><span>${tl('of')}</span></p>` : '';
const accMaakBlad = () => modal(`${accKop(tl('Account maken'))}<p>${tl('Zo houd je je spel, ook op een nieuwe telefoon.')}</p>${googleBoven()}${accNaamVak()}${accMailVak()}${accWwVak(1)}<p class="fine">${tl('We bewaren je e-mailadres, gebruikersnaam en spel bij Google Firebase. Je kunt je account altijd verwijderen.')}</p>${btn('accmaak', tl('Account maken'), { c: 'main wide' })}${btn('acclogblad', tl('Ik heb al een account'), { c: 'alt wide' })}${btn('close', tl('Terug'), { c: 'alt wide' })}`, 'accvenster');
const accLogBlad = () => modal(`${accKop(tl('Inloggen'))}${googleBoven()}${accMailVak()}${accWwVak()}${btn('acclogin', tl('Inloggen'), { c: 'main wide' })}${btn('accvergeten', tl('Wachtwoord vergeten'), { c: 'alt wide' })}${accIn() ? '' : btn('accmaakblad', tl('Account maken'), { c: 'alt wide' })}${btn('close', tl('Terug'), { c: 'alt wide' })}`, 'accvenster');
const accNaamKies = () => modal(`${accKop(tl('Kies je gebruikersnaam'))}${accNaamVak()}${btn('accnaamok', tl('Klaar'), { c: 'main wide' })}${btn('close', tl('Later'), { c: 'alt wide' })}`, 'accvenster');
const accStandT = () => accFout && accFout !== 'NET' ? `<p class="badt">${ACCFOUT(accFout)}</p>` : `<p>${ACC && ACC.laatst ? tl`Laatst online bewaard: ${new Date(ACC.laatst).toLocaleString(LANG, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}` : tl('Nog niet online bewaard. Dat gebeurt vanzelf zodra je speelt en internet hebt.')}</p>`;
const accStand = () => `<p>${tl('Je spel wordt vanzelf bewaard. Je hoeft niets te doen.')}</p><div id="accstand">${accStandT()}</div>${accStop && accOnline ? btn('acckeuze', tl('Met welk spel ga je verder?'), { c: 'main wide' }) : ''}`;
const accBlad = () => modal(accIn() ? `${accKop(tl('Account'))}<dl><div><dt>${tl('Gebruikersnaam')}</dt><dd>${ACC.naam ? esc(ACC.naam) : tl('nog geen')}</dd></div><div><dt>${tl('E-mailadres')}</dt><dd>${esc(ACC.email)}</dd></div></dl>${accStand()}${accFout === 'OPNIEUW' ? btn('acclogblad', tl('Inloggen'), { c: 'main wide' }) : ACC.naam ? '' : btn('accnaamblad', tl('Kies je gebruikersnaam'), { c: 'main wide' })}${ACC.google ? '' : googleKnop('acckoppel', tl('Google koppelen'))}${btn('accuit', tl('Uitloggen'), { c: 'alt wide' })}${btn('accwegblad', tl('Account verwijderen'), { c: 'alt wide weg' })}${btn('close', tl('Terug'), { c: 'main wide' })}`
  : `${accKop(tl('Account'))}<p>${tl('Je speelt als gast. Verwijder je de app of neem je een nieuwe telefoon, dan ben je je spel kwijt. Met een account niet.')}</p>${accStand()}${btn('accmaakblad', tl('Account maken'), { c: 'main wide' })}${btn('acclogblad', tl('Inloggen'), { c: 'alt wide' })}${ACC && ACC.uid ? btn('accwegblad', tl('Online spel verwijderen'), { c: 'alt wide weg' }) : ''}${btn('close', tl('Terug'), { c: 'alt wide' })}`, 'accvenster');
/** Twee verschillende spellen: de speler kiest, er gaat nooit vanzelf iets verloren. */
function accKeuze() {
  const p = JSON.parse(accOnline.spel), kaart = (t, s, z, a) => `<div><b>${t}</b><p>${esc(z || tl('Pandjeshuis'))}<br>${tl`dag ${s.day}`}, ${eur(s.cash)}<br>${GEM} ${s.gems || 0}</p>${btn(a, tl('Hiermee verder'), { c: 'main wide' })}</div>`;
  modal(`<h1>${tl('Met welk spel ga je verder?')}</h1><p>${tl('Online staat een ander spel dan op deze telefoon. Het spel dat je niet kiest, wordt gewist.')}</p><div class="acckies">${kaart(tl('Op deze telefoon'), S, zaak, 'acchier')}${kaart(tl('Online bewaard'), p.S, p.zaak, 'acconline')}</div>${btn('acclater', tl('Later kiezen'), { c: 'alt wide' })}`, 'accvenster');
}
/** Moet de speler nog kiezen? Dan blijft het venster staan, ook als het scherm ververst. */
const accWacht = () => !!accOnline && accStop && !accLater;
/** Voert een knop uit: knop op wachten, en bij een fout blijft het venster met alles erin staan. */
async function accDoe(knop, f) {
  const b = $('b-' + knop); if (!b || b.disabled) return; if (!wolkAan) return accZeg('NET'); const t = b.innerHTML; b.disabled = true; b.textContent = tl('Even wachten...'); accZeg('');
  try { await f(); } catch (e) { if (!e.code) console.error(e); if (e.code !== 'GESTOPT' && $('b-' + knop)) { accZeg(e.code || 'ONBEKEND'); $('accfout').scrollIntoView({ block: 'nearest' }); } } finally { const k = $('b-' + knop); if (k === b) { b.disabled = false; b.innerHTML = t; } }
}
const accLees = id => $(id).value.trim();
/** Legt een gebruikersnaam vast, in één keer met het spel. Daarna kan niemand anders hem nog kiezen. */
async function accClaim(naam) {
  const k = naam.toLowerCase(), had = await wolkHaal('namen/' + k); if (had && had.fields.uid.stringValue !== ACC.uid) throw new WolkFout('NAAMWEG');
  const spel = accSpel(); let r; const zet = () => wolkSchrijf([...(had ? [] : [{ update: { name: wolkDoc('namen/' + k), fields: { uid: { stringValue: ACC.uid } } }, currentDocument: { exists: false } }]), { update: { name: wolkDoc('spelers/' + ACC.uid), fields: { ...accVeld(spel), naam: { stringValue: naam } } }, updateMask: { fieldPaths: ['spel', 'toestel', 'naam'] }, currentDocument: accVoorwaarde(ACC.tijd) }]);
  try { r = await zet(); } catch (e) { const nu = await wolkHaal('namen/' + k); if (nu && nu.fields.uid.stringValue !== ACC.uid) throw new WolkFout('NAAMWEG'); throw e; }
  Object.assign(ACC, { naam, tijd: r.writeResults[r.writeResults.length - 1].updateTime, hash: accHash(spel), laatst: Date.now() }); accBewaar();
}
const accThuis = () => { $('home').innerHTML = ''; render(true); };
async function accMaak() {
  const naam = accLees('accnaam'), email = accLees('accmail'), ww = $('accww').value; if (!NAAMREGEL.test(naam)) throw new WolkFout('NAAMFOUT'); if (!/^\S+@\S+\.\S+$/.test(email)) throw new WolkFout('INVALID_EMAIL'); if (ww.length < WWMIN) throw new WolkFout('WWKORT');
  if (accBezig) await accBezig; const gast = ACC && ACC.uid && !accIn();
  if (gast) { const h = await wolkHaal('namen/' + naam.toLowerCase()); if (h) throw new WolkFout('NAAMWEG'); }
  // een gast houdt zijn plek online en krijgt er alleen een adres en wachtwoord bij
  const d = await accVraag('signUp', { email, password: ww, returnSecureToken: true, ...(gast ? { idToken: await accToken() } : {}) });
  if (gast) Object.assign(ACC, { soort: 'mail', email, uid: d.localId || ACC.uid, refresh: d.refreshToken }); else accNieuw({ soort: 'mail', email, uid: d.localId, refresh: d.refreshToken }); accBewaar(); accStop = false; accFout = '';
  if (d.expiresIn && d.idToken) accPasIn(d); else accPas = null; if (gast) { accPas = null; await accToken(); }
  try { await accClaim(naam); } catch (e) { accThuis(); accNaamKies(); accZeg(e.code || 'ONBEKEND'); return; }
  modal(''); accThuis(); sound('great'); toast(tl`Welkom, ${naam}! Je spel wordt nu online bewaard.`);
}
async function accLogin() {
  const email = accLees('accmail'), ww = $('accww').value; if (!email) throw new WolkFout('INVALID_EMAIL'); if (accBezig) await accBezig;
  const d = await accVraag('signInWithPassword', { email, password: ww, returnSecureToken: true }), zelfde = ACC && ACC.uid === d.localId;
  await accBinnen(d, email, zelfde && !!ACC.google);
}
/** Verder als deze speler, na het inloggen: d is het antwoord van Firebase. */
async function accBinnen(d, email, google) {
  const zelfde = ACC && ACC.uid === d.localId, was = accIn();
  if (ACC && ACC.uid && !was && !zelfde) accVorige = { uid: ACC.uid, gevel: ACC.gevel, pas: await accToken().catch(() => '') };
  if (zelfde) Object.assign(ACC, { soort: 'mail', google, refresh: d.refreshToken, email }); else accNieuw({ soort: 'mail', google, email, uid: d.localId, refresh: d.refreshToken });
  accBewaar(); accPasIn(d); accStop = false; accFout = ''; modal(''); accThuis();
  try { const l = await accVraag('lookup', { idToken: accPas.t }); ACC.google = ((l.users || [])[0].providerUserInfo || []).some(p => p.providerId === 'google.com'); accBewaar(); } catch (e) { /* alleen voor de knoppen in het accountvenster */ }
  await accSync(true);
  if (accStop) return; if (accFout) { toast(ACCFOUT(accFout)); return; } accOpruim().then(() => accSync()); accThuis(); if (!ACC.naam) accNaamKies(); else { sound('great'); toast(tl`Welkom terug, ${ACC.naam}!`); }
}
/** Het losse gastspel van voor het inloggen is niet meer nodig. */
function accOpruim() { const v = accVorige; accVorige = null; if (v && v.pas) return wolkVraag(`${WOLK.db}/${WOLKPAD}:commit`, { writes: [{ delete: wolkDoc('spelers/' + v.uid) }, ...(v.gevel ? [{ delete: wolkDoc('gevels/' + v.gevel) }] : [])] }, v.pas).then(() => accVraag('delete', { idToken: v.pas })).catch(() => { /* blijft dan ongebruikt staan */ }); return Promise.resolve(); }
const accLeeg = () => { accStop = true; ACC = null; accHerstart({ 'lommerd-save': '', 'lommerd-naam': '' }); };
async function accWeg() {
  if (accBezig) await accBezig;
  if (accIn()) { // vlak voor het wissen opnieuw bewijzen wie je bent
    const d = ACC.google ? await googleLogin(await googleBewijs(), { autoCreate: false }) : await accVraag('signInWithPassword', { email: ACC.email, password: $('accww').value, returnSecureToken: true });
    if (d.localId !== ACC.uid) throw new WolkFout('GOOGLEANDER'); accPasIn(d);
  }
  accStop = true; const c = await accHaal(), naam = c && c.naam || ACC.naam, w = [{ delete: wolkDoc('spelers/' + ACC.uid) }]; if (naam) { const h = await wolkHaal('namen/' + naam.toLowerCase()); if (h && h.fields.uid.stringValue === ACC.uid) w.push({ delete: wolkDoc('namen/' + naam.toLowerCase()) }); }
  if (ACC.gevel) { const h = await wolkHaal('gevels/' + encodeURIComponent(ACC.gevel)); if (h && h.fields.uid.stringValue === ACC.uid) w.push({ delete: wolkDoc('gevels/' + ACC.gevel) }); }
  await wolkSchrijf(w); try { await accVraag('delete', { idToken: await accToken() }); } catch (e) { if (accIn()) throw e; } accLeeg();
}
const ACCACT = {
  acc() { accBlad(); accSync().then(() => { const e = $('accstand'); if (e) e.innerHTML = accStandT(); }); return 1; }, accmaakblad() { accMaakBlad(); if (!googleKan()) $('accnaam').focus(); return 1; }, acclogblad() { accLogBlad(); if (ACC && ACC.email) $('accmail').value = ACC.email; if (!googleKan()) $('accmail').focus(); return 1; }, accnaamblad() { accNaamKies(); $('accnaam').focus(); return 1; },
  accmaak() { accDoe('accmaak', accMaak); return 1; }, acclogin() { accDoe('acclogin', accLogin); return 1; },
  accgoogle() { accDoe('accgoogle', accGoogle); return 1; }, acckoppel() { accDoe('acckoppel', accKoppel); return 1; },
  accvergeten() { accDoe('accvergeten', async () => { const email = accLees('accmail'); if (!/^\S+@\S+\.\S+$/.test(email)) throw new WolkFout('INVALID_EMAIL'); try { await accVraag('sendOobCode', { requestType: 'PASSWORD_RESET', email }); } catch (e) { if (e.code !== 'EMAIL_NOT_FOUND') throw e; } modal(`<h1>${tl('Kijk in je e-mail')}</h1><p>${tl`Hoort er een account bij ${esc(email)}, dan krijg je een bericht om een nieuw wachtwoord te kiezen. Kijk ook bij ongewenste e-mail.`}</p>${btn('acclogblad', tl('Inloggen'), { c: 'main wide' })}`, 'accvenster'); }); return 1; },
  accnaamok() { accDoe('accnaamok', async () => { const n = accLees('accnaam'); if (!NAAMREGEL.test(n)) throw new WolkFout('NAAMFOUT'); if (accBezig) await accBezig; await accClaim(n); modal(''); accThuis(); sound('great'); toast(tl`Welkom, ${n}! Je spel wordt nu online bewaard.`); }); return 1; },
  acckeuze() { accLater = false; accKeuze(); return 1; },
  acchier() { accDoe('acchier', async () => { await accZet(accSpel(), accOnline.tijd); accOnline = null; accStop = false; accOpruim().then(() => accSync()); modal(''); accThuis(); if (!ACC.naam) accNaamKies(); else toast(tl('Je spel staat online.')); }); return 1; },
  acconline() { accDoe('acconline', async () => { await accOpruim(); accNeem(accOnline); }); return 1; },
  acclater() { accLater = true; modal(''); return 1; },
  accuit() { accDoe('accuit', async () => { if (!accStop && await accSync()) { accLeeg(); return; } modal(`<h1>${tl('Uitloggen')}</h1><p class="badt">${tl('Je laatste stukje spel staat nog niet online. Log je nu uit, dan ben je dat kwijt.')}</p>${btn('accuittoch', tl('Toch uitloggen'), { c: 'bad wide' })}${btn('acc', tl('Terug'), { c: 'main wide' })}`, 'accvenster'); }); return 1; }, accuittoch() { accLeeg(); return 1; },
  accwegblad() { modal(`${accKop(accIn() ? tl('Account verwijderen') : tl('Online spel verwijderen'))}<p>${tl('Alles wordt gewist: je winkels, je geld en je diamanten, online en op deze telefoon. Dit kun je niet terugdraaien.')}</p>${accIn() && !ACC.google ? accWwVak() : ''}${btn('accweg', tl('Alles verwijderen'), { c: 'bad wide' })}${btn('acc', tl('Terug'), { c: 'main wide' })}`, 'accvenster'); return 1; }, accweg() { accDoe('accweg', accWeg); return 1; }
};
document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.closest || !e.target.closest('.accvak')) return; e.preventDefault(); const v = [...document.querySelectorAll('.accvak input')], n = v[v.indexOf(e.target) + 1]; if (n) n.focus(); else { const b = document.querySelector('#modal .main:not([data-a=close]):not([data-a=acc]),#modal .bad'); if (b) b.click(); } });
/** Onder de startknop op de voorpagina. */
const accHome = () => accIn() ? `<button type="button" class="accregel" id="b-acc" data-a="acc">${icon('team')}<span>${tl`Ingelogd als ${esc(ACC.naam || ACC.email)}`}</span></button>` : `<div class="accrij">${btn('acclogblad', tl('Inloggen'), { c: 'alt' })}${btn('accmaakblad', tl('Account maken'), { c: 'alt' })}</div>`;
