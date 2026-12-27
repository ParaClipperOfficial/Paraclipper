// Taal en namen. De Nederlandse tekst in de code is meteen de sleutel; talen/<taal>.js geeft de vertaling.
/** De naam van de game zelf. Verander hem hier en in android/res/values/values.xml. */
const GAME = 'PawnShop Worldwide';
const LANGS = { nl: 'Nederlands', en: 'English', de: 'Deutsch', fr: 'Français', es: 'Español', pt: 'Português', it: 'Italiano', tr: 'Türkçe' };
const stored = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, store_ = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* zonder opslag geldt het tot je afsluit */ } };
// Bij file:// (de app) kan de opslag vlak na herladen nog oud zijn. Een taalwissel geeft daarom taal, naam en spel zelf door via window.name.
try { const mee = JSON.parse(window.name); if (mee.lommerd) { window.name = ''; for (const k in mee.lommerd) store_(k, mee.lommerd[k]); } } catch (e) { /* gewone start */ }
/** Zelf gekozen taal, anders de taal van de telefoon, anders Engels. */
const LANG = LANGS[stored('lommerd-taal')] ? stored('lommerd-taal') : (navigator.languages || [navigator.language || 'en']).map(l => l.slice(0, 2).toLowerCase()).find(l => LANGS[l]) || 'en';
let TEKST = {}, SPUL = {};
document.documentElement.lang = LANG; document.title = GAME;
if (LANG !== 'nl') document.write(`<script src="talen/${LANG}.js"><\/script>`);
/** tl('tekst') of tl`tekst met ${waarde}`. Ontbreekt een vertaling, dan blijft het Nederlands. */
const tl = (s, ...v) => {
  const k = typeof s === 'string' ? s : s.reduce((a, b, i) => a + `{${i - 1}}` + b), t = TEKST[k] ?? k;
  return v.length ? t.replace(/\{(\d)\}/g, (m, i) => v[i]) : t;
};
const upper = s => s.toLocaleUpperCase(LANG), esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const setLang = v => { window.name = JSON.stringify({ lommerd: { 'lommerd-taal': v, 'lommerd-naam': zaak, 'lommerd-save': JSON.stringify(S), 'lommerd-account': stored('lommerd-account') } }); location.reload(); };

/* ---------- de naam van jouw zaak ---------- */
const NAMEMAX = 18;
let zaak = stored('lommerd-naam');
const cleanName = s => s.replace(/\s+/g, ' ').trim().slice(0, NAMEMAX), saveName = n => { zaak = n; store_('lommerd-naam', n); };
const shopNamed = () => !!zaak, myShop = () => zaak || tl('Pandjeshuis');
const nameWidth = max => Math.min(max, Math.max(1, myShop().length) * 21);
