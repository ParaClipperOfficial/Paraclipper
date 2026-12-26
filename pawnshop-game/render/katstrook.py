# Zet de acht stappen van elk lopend dier (uit klein.py en dieren.py) op een strook en de zittende beelden ernaast. Gebruik: python3 katstrook.py <map met png> <web/img>
import glob, os, sys
from PIL import Image
for k in sorted({os.path.basename(f).split('-')[1] for f in glob.glob(sys.argv[1] + '/katloop-*.png')}):
    im = Image.new('RGBA', (2640, 250))
    for i in range(8): im.paste(Image.open(f'{sys.argv[1]}/katloop-{k}-{i}.png').convert('RGBA'), (330 * i, 0))
    im.save(f'{sys.argv[2]}/katloop-{k}.webp', quality=82, alpha_quality=85, method=6)
    for f in glob.glob(f'{sys.argv[1]}/kat-{k}-?.png'): Image.open(f).save(f'{sys.argv[2]}/{os.path.basename(f)[:-4]}.webp', quality=84, alpha_quality=88, method=6)
