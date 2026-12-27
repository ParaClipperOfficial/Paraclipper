// Eerst de vertaling van alle spullen, soorten en bijzonderheden (zie taal.js en talen/).
for (const k in SPUL) {
  const [soort, id] = k.split(':'), v = SPUL[k];
  if (soort === 'c') CATS[id].n = v; else if (soort === 't') TRAITS[id].n = v; else if (soort === 'r') RARE[id].n = v;
  else { const [n, d] = v.split(' | '); ITEMS[id].n = n; INFO[id] = d; }
}

// De echte beelden: elk voorwerp is een 3D-render (zie render/). Per categorie een vel, zodat de app klein en vlot blijft.
const SHEETCOLS = 5;
for (const c in VELLEN) VELLEN[c].forEach((vel, v) => vel.forEach((id, i) => {
  const rows = Math.ceil(vel.length / SHEETCOLS);
  ITEMS[id].art = `<svg x="-6" y="-6" width="112" height="112" viewBox="${i % SHEETCOLS * 112} ${Math.floor(i / SHEETCOLS) * 112} 112 112"><image href="img/spul-${c}${v ? v + 1 : ''}.webp" width="${SHEETCOLS * 112}" height="${rows * 112}" preserveAspectRatio="none"/></svg>`;
}));
const BAGSVG = { ...bagArt };
for (const k in bagArt) bagArt[k] = `<image href="img/tas-${k}.webp" x="-6" y="-6" width="112" height="112"/>`;
/** Beelden die net gebruikt zijn blijven klaarstaan, zodat wisselen van aanzicht niet flitst. */
const KEEP = new Map(), keep = n => { if (!KEEP.has(n)) { const i = new Image(); i.src = `img/${n}.webp`; i.decode?.().catch(() => {}); KEEP.set(n, i); if (KEEP.size > 16) KEEP.delete(KEEP.keys().next().value); } };

/** De aanzichten van de huidige plek alvast klaarzetten, eentje per keer zodat het spel niet hapert. */
const readyViews = () => {
  const s = skinOf(), p = paintOf(), z = zaalDiep().toFixed(1);
  [`zaal-${s}-${z}${fnaam()}${p}`, `balie-${s}${p}`, `glas-${s}${p}`, `vloer-${s}${p}`, `vitrine-${s}${p}`, `muur-${s}${p}`, opslagBeeld(), `gevel-${s}${fnaam()}`, `gevel-${s}${fnaam()}${lichtNaam()}`, `parkeer-${s}${lotNaam()}${lichtNaam()}`, `toog-${s}`, kassaBeeld(), kassaBeeld('a')].forEach((n, i) => KEEP.has(n) || setTimeout(keep, 300 + i * 150, n));
};

/** Zeldzaamheid in rustige kleuren: tin, blauw, paars, goud en robijn. */
['#d3cbbb', '#a3bfcc', '#c3a6cc', '#e3bd62', '#d98277'].forEach((c, i) => { if (RARE[i]) RARE[i].c = c; });
