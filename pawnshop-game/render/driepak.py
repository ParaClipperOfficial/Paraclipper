# Zet de kamer uit drie.py, het uitzicht en zes klanten samen in web/drie/kamer-<stijl>.js. Gebruik: python3 driepak.py <map van drie.py> <stijl> <uitzicht.webp> <nr:cm,nr:cm,...>
import sys, json, base64, os
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web'); b = lambda p: base64.b64encode(open(p, 'rb').read()).decode(); d, k, u, v = sys.argv[1:5]
o = json.load(open(d + '/kamer.json')); o['beeld'] = b(d + '/kamer.webp'); o['buiten'] = b(u); o['volk'] = [dict(cm=int(q.split(':')[1]), b=b(f"{W}/img/loop-{q.split(':')[0]}.webp")) for q in v.split(',')]
open(f'{W}/drie/kamer-{k}.js', 'w').write('D3K(' + json.dumps(o, separators=(',', ':')) + ')'); print(round(os.path.getsize(f'{W}/drie/kamer-{k}.js') / 1e6, 1), 'MB')
