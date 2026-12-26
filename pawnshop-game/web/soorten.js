// Zet alle spullen op volgorde: zeldzaamheid per soort en het vel waarop het beeld staat. Komt na alle items-bestanden.
/** Per soort van gewoon naar uniek, op volgorde van waarde. */
const TIER = {}, BYCAT = {};
for (const cat of Object.keys(CATS)) {
  const ids = BYCAT[cat] = Object.keys(ITEMS).filter(i => ITEMS[i].cat === cat).sort((a, b) => ITEMS[a].base - ITEMS[b].base), n = ids.length;
  // topstukken zijn nooit gewoon; van de rest is ongeveer een derde gewoon en is alleen het duurste stuk uniek
  // wonderen zijn altijd uniek; elke stad heeft een gewone, een zeldzame en een unieke vondst
  ids.forEach((id, i) => { const p = i / n; TIER[id] = cat === 'wonder' ? 4 : cat === 'stad' ? [0, 2, 4, 1, 3, 2][+id.slice(-1) - 1] : i === n - 1 ? 4 : cat === 'legende' ? p < .4 ? 2 : p < .8 ? 3 : 4 : p < .35 ? 0 : p < .6 ? 1 : p < .8 ? 2 : 3; });
}
for (const [id, o] of Object.entries(CARDS)) if (TIER[id] < 4) TIER[id] = o.r;
const rarity = id => TIER[id];
/** Latere aanwinsten van een oude soort staan op een tweede vel, zodat het eerste vel gelijk blijft. */
const VELLEN = {};
for (const cat in BYCAT) { const vel = n => BYCAT[cat].filter(i => (/^g[rvsjmez]_/.test(i) ? 2 : EERSTEVEL.has(i) ? 0 : 1) === n); VELLEN[cat] = [vel(0), vel(1), vel(2)].filter(l => l.length); }
