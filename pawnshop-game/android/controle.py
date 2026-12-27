"""Stopt het bouwen als iets uit het manifest niet in de app zit: dan zou de app bij het openen meteen stoppen."""
import struct, sys, xml.etree.ElementTree as ET
A = '{http://schemas.android.com/apk/res/android}'; klassen = set()
for f in sys.argv[2:]:
    d = open(f, 'rb').read(); g = lambda p: struct.unpack_from('<I', d, p)[0]
    def tekst(i):
        p = g(g(0x3c) + 4 * i)
        while d[p] & 0x80: p += 1
        return d[p + 1:d.index(b'\0', p + 1)].decode('utf8', 'replace')
    klassen |= {tekst(g(g(0x44) + 4 * g(g(0x64) + 32 * i)))[1:-1].replace('/', '.') for i in range(g(0x60))}
wortel = ET.parse(sys.argv[1]).getroot(); app = wortel.find('application')
namen = [e.get(A + 'name') for e in app if e.tag in ('activity', 'service', 'receiver', 'provider')] + [app.get(A + k) for k in ('name', 'appComponentFactory')]
namen = [wortel.get('package') + n if n[0] == '.' else n for n in namen if n]; weg = [n for n in namen if n not in klassen]
if weg or not klassen: sys.exit('Ontbreekt in de app: ' + ', '.join(weg))
print(f'Manifest klopt: {len(namen)} onderdelen, {len(klassen)} klassen')
