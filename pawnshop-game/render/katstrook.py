# Zet de acht stappen van elke lopende kat (uit klein.py) op een strook. Gebruik: python3 katstrook.py <map van klein.py> <web/img>
import sys
from PIL import Image
for k in 'rood zwart sneeuw piraat tijger koning robot'.split():
    im = Image.new('RGBA', (2640, 250))
    for i in range(8): im.paste(Image.open(f'{sys.argv[1]}/katloop-{k}-{i}.png').convert('RGBA'), (330 * i, 0))
    im.save(f'{sys.argv[2]}/katloop-{k}.webp', quality=82, alpha_quality=85, method=6)
