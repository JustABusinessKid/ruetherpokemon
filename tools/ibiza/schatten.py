"""Schattenmaske der Außenkarte: wo Baumkronen, Segel, Pergolen und Dächer über dem Kopf sind (1 Bit je Feld).

Aufruf im Projektordner nach jedem Backen der Karte:  python tools/ibiza/schatten.py  →  js/ibiza/strand/schatten.gen.js
Quelle ist die Dach-Ebene der gröbsten Stufe (4 Pixel je Feld), dieselbe, die die Welt über die Figuren legt. Sonnenschirme fliegen
raus: Die gehen auf und zu, das rechnet js/ibiza/strand/haut.js mit schirmOffen."""
import base64, json, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

R = Path(__file__).resolve().parents[2]
Z, KACHEL = 4, 512
teile = {tuple(map(int, f.stem.split('-')[2:])): np.array(Image.open(f).convert('RGBA'))[:, :, 3] for f in (R / 'art/ibiza').glob('top-3-*.webp')}
w = max(x * KACHEL + a.shape[1] for (x, y), a in teile.items()); h = max(y * KACHEL + a.shape[0] for (x, y), a in teile.items())
top = np.zeros((h, w), bool)
for (x, y), a in teile.items(): top[y * KACHEL:y * KACHEL + a.shape[0], x * KACHEL:x * KACHEL + a.shape[1]] = a > 60
JS = "import('./js/ibiza/index.js').then(K=>console.log(JSON.stringify(Object.values(K.ORTE).filter(O=>O.map==='out').flatMap(O=>O.spots?.schirm||[]).map(p=>[p[0],p[1]]))))"
yy, xx = np.mgrid[:h, :w]
for x, y in json.loads(subprocess.run(['node', '-e', JS], cwd=R, capture_output=True, text=True, encoding='utf-8', check=True).stdout):
    a, b = slice(max(0, int(y * Z) - 5), int(y * Z) + 6), slice(max(0, int(x * Z) - 5), int(x * Z) + 6)
    top[a, b] &= (xx[a, b] + .5 - x * Z) ** 2 + (yy[a, b] + .5 - y * Z) ** 2 > 14
top = nd.binary_opening(nd.binary_closing(top, np.ones((3, 3))), np.ones((3, 3)))  # Lattendächer zu, Lichterketten und Masten weg
W, H = w // Z, h // Z
at = lambda dx, dy: top[np.clip(np.arange(H) * Z + 0 + dy, 0, h - 1)][:, np.clip(np.arange(W) * Z + 2 + dx, 0, w - 1)]
m = at(0, 0) | at(-2, -1) | at(2, -1) | at(0, -3)  # dieselbe Probe wie unterDach in js/ibiza/welt.js, für die Feldmitte
bits = np.packbits(m.ravel(), bitorder='little').tobytes()
(R / 'js/ibiza/strand/schatten.gen.js').write_text(f"// ERZEUGT von tools/ibiza/schatten.py, nicht von Hand ändern: Felder der Außenkarte mit etwas über dem Kopf (1 Bit je Feld, Zeile für Zeile)\nexport const B = {W}, H = {H};\nexport const BITS = '{base64.b64encode(bits).decode()}';\n", encoding='utf-8', newline='\n')
print(W, H, int(m.sum()), 'Felder im Schatten,', len(bits), 'Bytes')
