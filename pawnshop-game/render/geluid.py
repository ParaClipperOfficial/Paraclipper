# Bouwt de geluiden van het spel uit echte opnames. Gebruik: python3 geluid.py <bronmap> <uitmap> [namen]
# Per plek een lus van 44 seconden met alleen een rustige ondergrond; losse gebeurtenissen (vogel, auto, hond) staan apart in voorval.js.
# De bronnen, makers en licenties staan in de README. Uitvoer: web/klank/<naam>.js (ogg/opus in base64, want een app zonder server kan geen losse bestanden lezen).
import sys, os, subprocess, base64, tempfile, numpy as np
B, OUT = sys.argv[1:3]; WIL = sys.argv[3].split(',') if len(sys.argv) > 3 else None; SR = 48000; T = 44; F = 3
os.makedirs(OUT, exist_ok=True)
X = {k: f'{B}/{v}' for k, v in dict(
    vogels='bl/birds.ogg', boot='bl/boat.ogg', stad='bl/city.ogg', cafe='bl/coffee-shop.ogg', trein='bl/train.ogg', golven='bl/waves.ogg', beek='bl/stream.ogg', krekels='bl/summer-night.ogg', wind='bl/wind.ogg', menigte='rct/samples/crowd.wav',
    scheepsbel='x/unknown-horizons/usr/share/unknown-horizons/content/audio/sounds/ships_bell.ogg', plein='x/unknown-horizons/usr/share/unknown-horizons/content/audio/sounds/main_square.ogg',
    auto='x/scratch/usr/share/scratch/Media/Sounds/Effects/CarPassing.wav', klok='x/scratch/usr/share/scratch/Media/Sounds/Effects/BellToll.wav', hond2='x/game-sound-effects/package/public/sounds/opengameart/dog-2.mp3', hond3='x/game-sound-effects/package/public/sounds/opengameart/dog-3.mp3', hap3='x/game-sound-effects/package/public/sounds/opengameart/eat-3.mp3', hap4='x/game-sound-effects/package/public/sounds/opengameart/eat-4.mp3', koala='x/tuxpaint-stamps-default/usr/share/tuxpaint/stamps/animals/marsupials/koala.ogg', kraai='x/tuxpaint-stamps-default/usr/share/tuxpaint/stamps/animals/birds/crow.ogg', muis='x/tuxpaint-stamps-default/usr/share/tuxpaint/stamps/animals/mammals/rodents/mouse.ogg', konijn='x/tuxpaint-stamps-default/usr/share/tuxpaint/stamps/animals/mammals/rodents/rabbit.ogg', miauw='x/scratch/usr/share/scratch/Media/Sounds/Animal/Meow.wav', poes='x/scratch/usr/share/scratch/Media/Sounds/Animal/Kitten.wav', haan='x/scratch/usr/share/scratch/Media/Sounds/Animal/Rooster.wav', paard='x/scratch/usr/share/scratch/Media/Sounds/Animal/HorseGallop.wav', stappen='x/scratch/usr/share/scratch/Media/Sounds/Human/Footsteps-1.wav', deurdicht='x/scratch/usr/share/scratch/Media/Sounds/Effects/DoorClose.mp3',
    eenden='x/lincity-ng-data/usr/share/lincity-ng/sounds/ParklandLake1.wav', hond='x/lincity-ng-data/usr/share/lincity-ng/sounds/Shanty5.wav', verkeer='x/lincity-ng-data/usr/share/lincity-ng/sounds/TraficLow1.wav',
    meeuw='x/simutrans-pak64/usr/share/games/simutrans/pak/sound/seagulls.wav', hoorn='x/simutrans-pak64/usr/share/games/simutrans/pak/sound/boat-horn.wav', hamer='x/simutrans-pak64/usr/share/games/simutrans/pak/sound/gavel.wav', kassa='x/c-evo-dh-data/usr/share/games/c-evo-dh/Sounds/Cash-Register.mp3', munten='x/flare-game/usr/share/games/flare/mods/fantasycore/soundfx/inventory/inventory_coins.ogg',
    open='x/minetest-mod-homedecor/usr/share/games/minetest/mods/homedecor/homedecor_doors_and_gates/sounds/homedecor_door_open.ogg', dicht='x/minetest-mod-homedecor/usr/share/games/minetest/mods/homedecor/homedecor_doors_and_gates/sounds/homedecor_door_close.ogg',
    **{f'weg{i}': f'x/game-sound-effects/package/public/sounds/freesound/traffic-{i}.mp3' for i in (1, 2, 4, 5)}, fietsbel='x/game-sound-effects/package/public/sounds/opengameart/bicycle_bell-1.mp3',
    claxon1='x/sumo-tools/usr/share/sumo/tools/game/sounds/car_horn1.wav', claxon2='x/sumo-tools/usr/share/sumo/tools/game/sounds/car_horn2.wav').items()}
G = 'x/game-sound-effects/package/public/sounds/freesound/'; X.update({k: f'{B}/{v}' for k, v in dict(uil1=G + 'owl-1.mp3', uil2=G + 'owl-2.mp3', uil3=G + 'owl-3.mp3', huil=G + 'wolf_howl-2.mp3', kikker='x/widelands-data/usr/share/games/widelands/data/sound/animals/frog.ogg').items()})  # avondgeluiden
MOTOR = {'motoren': ('Low2', 'High2', 'Low3', 'High1', 'Low2', 'High1')}  # korte opnames van auto's, na elkaar geplakt zodat je geen herhaling hoort
X.update({'m' + n: f'{B}/x/lincity-ng-data/usr/share/lincity-ng/sounds/Trafic{n}.wav' for n in ('Low2', 'Low3', 'High1', 'High2')})
def lees(k, tempo=1.):
    if k in MOTOR:
        o = np.zeros(0); f = SR; u = np.sin(np.linspace(0, np.pi / 2, f))
        for n in MOTOR[k]:
            a = lees('m' + n); a = a / rms(a) * .1; a[:f] *= u; a[-f:] *= u[::-1]; e = max(0, len(o) - f); o = np.pad(o, (0, e + len(a) - len(o))); o[e:] += a
        return o
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', X[k], '-f', 'f32le', '-ac', '1', '-ar', str(int(SR / tempo)), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(r, np.float32).astype(float); return a - a.mean()
db = lambda x: 10 ** (x / 20); rms = lambda a: np.sqrt((a ** 2).mean() + 1e-12)
def hoog(a, f):  # haalt gebrom onder f weg
    q = np.fft.rfft(a); w = np.fft.rfftfreq(len(a), 1 / SR); return np.fft.irfft(q / (1 + (f / np.maximum(w, 1)) ** 4), len(a))
def laag(a, f): q = np.fft.rfft(a); w = np.fft.rfftfreq(len(a), 1 / SR); return np.fft.irfft(q / (1 + (w / f) ** 4), len(a))
def lang(a, n):  # herhaalt een opname met lange overgangen tot n samples
    f = min(F * SR, len(a) // 4); u = np.sin(np.linspace(0, np.pi / 2, f)); a = a.copy(); a[:f] *= u; a[-f:] *= u[::-1]; o = np.zeros(n + len(a)); p = 0
    while p < n: o[p:p + len(a)] += a; p += len(a) - f
    return o[f // 2:n + f // 2] if n + f // 2 <= len(o) else o[:n]
def fade(a, i=.01, u=.05): a = a.copy(); i, u = int(i * SR), int(u * SR); a[:i] *= np.linspace(0, 1, i); a[-u:] *= np.linspace(1, 0, u) ** 2; return a
def lus(lagen, los):
    n = (T + F) * SR; o = np.zeros((n, 2))
    for k, start, g, *q in lagen:
        a = lees(k); a = hoog(a, q[0] if q else 90); a = laag(a, q[1]) if len(q) > 1 else a; a = np.roll(a, -int(start * SR)) if start * SR > len(a) / 2 else a[int(start * SR):]; a = lang(a, n + F * SR); a = a / rms(a) * db(g); d = int(.013 * SR); o[:, 0] += a[:n]; o[:, 1] += a[d:n + d]  # klein verschil links en rechts geeft ruimte
    f = F * SR; u = np.sin(np.linspace(0, np.pi / 2, f))[:, None]; o[:f] = o[:f] * u + o[-f:] * u[::-1]; o = o[:T * SR]
    for k, t, g, p, *q in los:  # gebeurtenis: opname, moment, piek in dB, links-rechts, [tempo, van, tot, dof]
        te, van, tot, dof = (*q, *(1., 0, 99, 0)[len(q):]); a = hoog(lees(k, te), 70)[int(van * SR):int(tot * SR)]; a = laag(a, dof) if dof else a; a = fade(a, .03, min(.6, len(a) / SR / 3)); a = a / np.abs(a).max() * db(g)
        beweeg = k == 'auto'; x = np.linspace(-.85, .85, len(a)) * (1 if p > 0 else -1) if beweeg else np.full(len(a), p); s = np.stack([a * np.cos((x + 1) * np.pi / 4), a * np.sin((x + 1) * np.pi / 4)], 1); i = (int(t * SR) + np.arange(len(a))) % len(o); np.add.at(o, i, s)
    return o
def af(o, piek=-3, doel=None):
    if doel is not None: o = o / rms(o) * db(doel)
    m = np.abs(o).max(); lim = db(piek); return np.where(np.abs(o) > lim * .7, np.sign(o) * lim * (.7 + .3 * np.tanh((np.abs(o) / lim - .7) / .3)), o) if m > lim else o
def schrijf(naam, o, kbps):
    if o.ndim == 1: o = o[:, None]
    p = tempfile.mktemp('.ogg'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(o.shape[1]), '-i', '-', '-c:a', 'libopus', '-b:a', f'{kbps}k', p], input=o.astype(np.float32).tobytes(), check=True); d = open(p, 'rb').read(); os.remove(p); return base64.b64encode(d).decode(), len(o) / SR
# Verkeer: straatverkeer met losse motoren eronder; zo hoor je ook uit een telefoon auto's en geen ruis. Te dof of te veel lagen klinkt juist als regen.
# Water hoor je alleen aan zee, wind nergens in de stad.
W = lambda k, start, g, dof=6000: (k, start, g, 110, dof)
PLEK = {  # alleen de rustige ondergrond (rms in dB). Wat opvalt komt los langs, zie voorval().
    'pand0': ([W('weg1', 0, -42), W('motoren', 0, -46)], []),  # steeg: verkeer een straat verderop
    'pand1': ([W('weg1', 4, -38), W('motoren', 5, -43)], []),  # winkelstraat
    'pand2': ([W('weg1', 6, -40), W('motoren', 9, -44)], []),  # grachtenpand: rustig stadsverkeer, geen water
    'pand3': ([W('weg1', 2, -36), W('weg2', 5, -38)], []),  # veilinghuis aan een doorgaande weg
    'pand4': ([W('weg2', 0, -34), W('motoren', 7, -40)], []),  # druk plein
    'haven': ([('golven', 20, -35), ('boot', 0, -42), ('menigte', 4, -44, 200)], []),
    'parijs': ([W('weg1', 5, -37), W('motoren', 2, -43), ('cafe', 0, -46, 150)], []),
    'tokio': ([W('weg2', 4, -35), W('motoren', 6, -42), ('menigte', 6, -47, 200)], []),
    'cairo': ([W('weg2', 2, -37), ('menigte', 0, -41, 150)], []),
    'newyork': ([W('weg2', 0, -33), W('weg1', 5, -36), ('menigte', 8, -48, 200)], []),
    'hal': ([('menigte', 0, -31, 150)], []),
    # 's avonds, als de winkel dicht is: krekels, een terras verderop, de zee, of een stad die bijna slaapt
    'nachtland': ([('krekels', 0, -37, 1500, 7000)], []),
    'nachtstad': ([W('weg1', 8, -42, 1600), ('krekels', 12, -49, 1800, 7000)], []),
    'nachtcafe': ([('cafe', 0, -38, 150, 3200), W('weg1', 3, -46, 1600)], []),
    'nachtzee': ([('golven', 6, -36), ('krekels', 20, -50, 1800, 7000)], []),
}
def voorval():
    """Losse gebeurtenissen op straat. Het spel kiest er af en toe een, met steeds een andere pauze ertussen."""
    n = lambda a, p: a / np.abs(a).max() * db(p); k = {}; mono = lambda b, van, tot, i=.05, u=.6, dof=0, te=1.: (lambda a: fade(laag(a, dof) if dof else a, i, u))(hoog(lees(b, te), 90)[int(van * SR):int(tot * SR)])
    # vogels: de vijf duidelijkste roepjes uit de opname, elk met rust ervoor en erna
    v = hoog(lees('vogels'), 1400); w = int(.05 * SR); e = np.sqrt(np.convolve(v[:len(v) // w * w] ** 2, np.ones(w) / w, 'same')[::w]); m = 44; som = np.convolve(e, np.ones(m), 'valid'); rust = np.array([som[i] / (e[max(0, i - 14):i + 1].mean() + e[i + m - 1:i + m + 14].mean() + 1e-5) for i in range(len(som))]); keus = []
    for i in np.argsort(-rust):
        if som[i] > np.median(som) and all(abs(i - q) > 60 for q in keus): keus.append(i)
        if len(keus) == 5: break
    for j, i in enumerate(sorted(keus)): k[f'vogel{j}'] = n(fade(v[max(0, i - 2) * w:(i + m + 2) * w], .12, .5), -12)
    for b, p in (('auto', -6),):  # rijdt van links naar rechts voorbij
        a = fade(hoog(lees(b), 70), .4, .9); x = np.linspace(-.85, .85, len(a)); k[b] = n(np.stack([a * np.cos((x + 1) * np.pi / 4), a * np.sin((x + 1) * np.pi / 4)], 1), p)
    k['hond'] = n(mono('hond', 0, 2.2, .01, .5, 2500), -14); k['eenden'] = n(mono('eenden', 0, 4, .1, 1.), -13); k['toren'] = n(mono('klok', 0, 7, .01, 3., 2200), -15)
    k['meeuw'] = n(mono('meeuw', 0, 4, .03, .8), -11); k['hoorn'] = n(mono('hoorn', 0, 7, .1, 2., 1500, .8), -13); k['trein'] = n(mono('trein', 0, 7, 1.2, 2.5), -13)
    k['haan'] = n(mono('haan', 0, 3, .02, .6, 3000), -16); k['paard'] = n(mono('paard', 0, 4, .3, 1.2), -16); k['claxon1'] = n(mono('claxon1', 0, .6, .01, .2, 3000), -17); k['claxon2'] = n(mono('claxon2', 0, .8, .01, .25, 3000), -17); k['fietsbel'] = n(mono('fietsbel', 0, 1.2, .003, .4), -17)
    return k
def eerste(k, dr=.12, voor=.004):  # knipt de stilte vooraan weg, zodat het geluid precies op tijd komt
    a = lees(k); i = np.argmax(np.abs(a) > np.abs(a).max() * dr); return a[max(0, i - int(voor * SR)):]
def los():
    n = lambda a, p: a / np.abs(a).max() * db(p); k = {}
    # de winkelbel: een echte koperen bel, hoger gestemd, die op zijn veer een paar keer natrilt
    b = lees('scheepsbel', 3.1); b = b[np.argmax(np.abs(b) > np.abs(b).max() * .2):][:int(1.1 * SR)]; b = hoog(fade(b, .001, .7), 600); o = np.zeros(int(2.1 * SR))
    for t, g in ((0, 1), (.115, .7), (.25, .85), (.37, .5), (.53, .55), (.71, .3), (.93, .2)): i = int(t * SR); q = b[:len(o) - i]; o[i:i + len(q)] += q * g
    k['bel'] = n(fade(o, .001, .3), -5)
    b = eerste('scheepsbel'); k['scheepsbel'] = n(fade(hoog(b, 200)[:int(2.4 * SR)], .001, .9), -6)
    k['deur'] = n(fade(eerste('open', .05)), -9); k['dicht'] = n(fade(eerste('dicht', .05)), -9)
    s = hoog(lees('stappen'), 60); e = np.convolve(np.abs(s), np.ones(960) / 960, 'same'); p = []; w = int(.28 * SR)
    for i in np.argsort(-e):
        if all(abs(i - j) > w for j in p): p.append(i)
        if len(p) == 5: break
    for j, i in enumerate(sorted(p)[:4]): i = max(0, i - int(.05 * SR)); q = s[i:i + int(.24 * SR)]; k[f'stap{j}'] = n(fade(q, .006, .1), -10)
    k['kassa'] = n(fade(eerste('kassa'), .002, .3), -5); k['munt'] = n(fade(eerste('munten')), -9); h = eerste('hamer'); k['hamer'] = n(fade(h[:int(.5 * SR)], .001, .25), -5)
    k['neer'] = n(fade(laag(h, 1400)[:int(.2 * SR)], .002, .12), -8); k['tik'] = n(fade(laag(eerste('dicht', .3), 2500)[:int(.06 * SR)], .002, .04), -15); k['weg'] = n(fade(eerste('deurdicht', .1)[:int(1.1 * SR)], .002, .4), -9)
    b = lees('scheepsbel', 4.2); b = b[np.argmax(np.abs(b) > np.abs(b).max() * .2):]; k['ting'] = n(fade(hoog(b, 900)[:int(.7 * SR)], .001, .5), -14)
    k['miauw'] = n(fade(hoog(eerste('miauw', .04), 180), .004, .08), -7); k['poes'] = n(fade(hoog(eerste('poes', .04), 180), .004, .1), -7)
    def na(*d):  # opnames achter elkaar: (opname, begin in s, tempo, van, lengte)
        o = np.zeros(int(3 * SR)); e = 0
        for nm, t0, tempo, van, dur in d: q = fade(hoog(lees(nm, tempo), 160)[int(van * SR):int((van + dur) * SR)], .008, .06); i = int(t0 * SR); o[i:i + len(q)] += q / np.abs(q).max(); e = max(e, i + len(q))
        return n(o[:e], -7)
    k['hond1'] = na(('hond2', 0, 1, 0, .4), ('hond3', .36, 1, 0, .4)); k['hond2'] = na(('hond3', 0, .97, 0, .4)); k['papegaai1'] = na(('kraai', 0, 1.35, 0, .75)); k['papegaai2'] = na(('kraai', 0, 1.5, 0, .4), ('kraai', .42, 1.42, 0, .5))
    k['hamster'] = na(('muis', 0, 1.35, 0, .9)); k['chinchilla'] = na(('konijn', 0, 1.2, 0, 1.1)); k['koala'] = na(('koala', 0, 1, 0, 1.9)); k['schildpad'] = na(('hap3', 0, .9, 0, .9), ('hap4', .95, .9, 0, .8))
    m = lang(hoog(lees('cafe'), 150), 15 * SR + F * SR); f = F * SR; u = np.sin(np.linspace(0, np.pi / 2, f)); m[:f] = m[:f] * u + m[-f:] * u[::-1]; k['geroezemoes'] = af(m[:15 * SR], -4, -27)
    return k
for naam in WIL or [*PLEK, 'los', 'voorval', 'nacht']:
    if naam == 'los': d = {k: schrijf(k, a, 40) for k, a in los().items()}
    elif naam == 'voorval': d = {k: schrijf(k, a, 56 if a.ndim == 2 else 40) for k, a in voorval().items()}
    elif naam == 'nacht': n = lambda a, p: a / np.abs(a).max() * db(p); d = {k: schrijf(k, n(fade(hoog(lees(b), 120)[int(van * SR):int(tot * SR)], .03, u), p), 40) for k, b, van, tot, u, p in (('uil1', 'uil1', 0, 5, .8, -14), ('uil2', 'uil2', 0, 3, .5, -14), ('uil3', 'uil3', 0, 5, .8, -14), ('huil', 'huil', 0, 5, 1., -16), ('kikker', 'kikker', 0, 3.6, .4, -14))}
    else: d = {naam: schrijf(naam, af(lus(*PLEK[naam])[:, 0], -4), 64)}  # mono: links en rechts met een klein tijdverschil klinkt op een telefoon (en na het inpakken) waterig
    open(f'{OUT}/{naam}.js', 'w').write('Object.assign(KLANK, {' + ', '.join(f"{k}: ['{b}', {s:.4f}]" for k, (b, s) in d.items()) + '});\n'); print(naam, os.path.getsize(f'{OUT}/{naam}.js') // 1024, 'kB')
