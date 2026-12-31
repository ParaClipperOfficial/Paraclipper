# Zet de kamer uit drie.py en het uitzicht samen in web/drie/kamer-<stijl>.js. Gebruik: python3 driepak.py <map van drie.py> <stijl> <uitzicht.webp>
# Of het reservevolk (voor als de telefoon de beelden niet doorgeeft): python3 driepak.py volk <nr:cm,nr:cm,...>
import sys, json, base64, os
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web'); b = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
def zet(n, f, o): open(f'{W}/drie/{n}.js', 'w').write(f + '(' + json.dumps(o, separators=(',', ':')) + ')'); print(n, round(os.path.getsize(f'{W}/drie/{n}.js') / 1e6, 1), 'MB')
if sys.argv[1] == 'volk': zet('volk', 'D3M', [dict(cm=int(c), b=b(f'{W}/img/loop-{n}.webp'), m=b(f'{W}/img/mens-{n}.webp')) for n, c in (q.split(':') for q in sys.argv[2].split(','))]); sys.exit()
d, k, u = sys.argv[1:4]; o = json.load(open(d + '/kamer.json')); o['beeld'] = b(d + '/kamer.webp'); o['buiten'] = b(u); zet('kamer-' + k, 'D3K', o)
