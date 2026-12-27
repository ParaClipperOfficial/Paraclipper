"""Haalt de onderdelen uit onderdelen.txt, controleert ze en pakt ze uit in build/onderdelen."""
import hashlib, io, os, sys, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
DOEL = sys.argv[1]; regels = [r.split() for r in open('onderdelen.txt') if r.strip() and r[0] != '#']
def haal(url, sha):
    for poging in range(4):
        try: d = urllib.request.urlopen(url, timeout=120).read(); break
        except OSError:
            if poging == 3: raise
    if hashlib.sha256(d).hexdigest() != sha: sys.exit('Klopt niet: ' + url)
    return d
def zet(naam, d):
    f = os.path.join(DOEL, naam); os.makedirs(os.path.dirname(f), exist_ok=True); open(f + '.deel', 'wb').write(d); os.chmod(f + '.deel', 0o755); os.replace(f + '.deel', f)
def pakket(url):
    mijn = [r for r in regels if r[0] == url and not os.path.exists(os.path.join(DOEL, r[3]))]
    if not mijn: return
    d = haal(url, mijn[0][1])
    for _, _, binnen, naam in mijn: zet(naam, d if binnen == '-' else zipfile.ZipFile(io.BytesIO(d)).read(binnen))
with ThreadPoolExecutor(6) as ex: list(ex.map(pakket, dict.fromkeys(r[0] for r in regels)))
