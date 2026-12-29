# Park-Welt, Paket „dschungel“: liest die Baumkronen des Dschungels aus der gebackenen Karte ab (satte, runde Blattgrün-Flecken) und schreibt sie als Liste
# nach js/park/dschungel/kronen.gen.js. Dort setzt die Bildschicht im Frühling die Blüten hin, nachts strahlt sie jede dritte an, bei jedem Sturz fliegen Vögel aus ihnen auf.
# Aufruf nach jedem Neubau der Karte: python art/park/dschungel/kronen.py   (gleiche Eingabe, gleiche Datei)
from pathlib import Path

import numpy as np
from PIL import Image

WURZEL = Path(__file__).resolve().parents[3]
KARTE = WURZEL / 'art/park/karte-park'
X0, Y0, X1, Y1 = 225, 48, 456, 240  # park.dschungel in Feldern
F, STUECK = 16, 32                  # Stufe 1: 16 Punkte je Feld, 32 Felder je Stück


def zone():
    im = Image.new('RGBA', ((X1 - X0) * F, (Y1 - Y0) * F))
    for lage in ('base', 'top'):
        for cy in range(Y0 // STUECK, (Y1 - 1) // STUECK + 1):
            for cx in range(X0 // STUECK, (X1 - 1) // STUECK + 1):
                p = KARTE / f'{lage}-1-{cx}-{cy}.webp'
                if p.exists():
                    ox, oy = (cx * STUECK - X0) * F, (cy * STUECK - Y0) * F
                    im.alpha_composite(Image.open(p).convert('RGBA'), (max(0, ox), max(0, oy)), (max(0, -ox), max(0, -oy)))
    return np.asarray(im.convert('RGB')).astype(int)


def kronen():
    im = zone()
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    blatt = ((g > r * 1.35) & (g > b * 1.25) & (g > 70)).astype(float)
    h, w = blatt.shape
    summe, s = np.pad(blatt.cumsum(0).cumsum(1), ((1, 0), (1, 0))), 18

    def dichte(x, y):
        x0, y0, x1, y1 = max(0, x - s), max(0, y - s), min(w, x + s), min(h, y + s)
        return (summe[y1, x1] - summe[y0, x1] - summe[y1, x0] + summe[y0, x0]) / ((x1 - x0) * (y1 - y0))

    kand = sorted(((dichte(x, y), x, y) for y in range(12, h - 12, 6) for x in range(12, w - 12, 6)), reverse=True)
    aus = []
    for d, x, y in kand:
        if d > 0.8 and all((x - a) ** 2 + (y - c) ** 2 > (2.3 * F) ** 2 for a, c in aus):
            aus.append((x, y))
    return sorted((round(Y0 + y / F, 1), round(X0 + x / F, 1)) for x, y in aus)


if __name__ == '__main__':
    k = kronen()
    ziel = WURZEL / 'js/park/dschungel/kronen.gen.js'
    ziel.write_text('// Erzeugt von art/park/dschungel/kronen.py: Baumkronen des Dschungels, je zwei Zahlen x, y in Feldern der Karte park, nach y sortiert\n'
                    f'export const KRONEN = [{",".join(f"{x:g},{y:g}" for y, x in k)}];\n', encoding='utf-8', newline='\n')
    print(len(k), 'Kronen')
