# Paket betriebshof: Teile, die sich bewegen, aus den gebackenen Karten schneiden (js/park/bild/betriebshof.js legt sie an derselben Stelle wieder hin).
# Aufruf: python tools/park/betriebshof_teile.py   -> art/park/betriebshof/{puppe-leer,puppe-kopf,puppe-arm,ost-leer}.png
# Nach einem neuen Backen der Karten park-werkstatt oder park noch einmal laufen lassen.
import glob, os
from PIL import Image

AUS = 'art/park/betriebshof/'


def karte(n, x0, y0, x1, y1):  # Ausschnitt in Weltpixeln, base und top
    im = Image.new('RGBA', (x1 - x0, y1 - y0))
    for e in ('base', 'top'):
        for cx in range(x0 // 512, x1 // 512 + 1):
            for cy in range(y0 // 512, y1 // 512 + 1):
                f = f'art/park/karte-{n}/{e}-0-{cx}-{cy}.webp'
                if os.path.exists(f):
                    t = Image.open(f).convert('RGBA')
                    im.paste(t, (cx * 512 - x0, cy * 512 - y0), t)
    return im


def boden(p):  # Werkstattboden: grau ohne Farbstich, ohne Tinte
    r, g, b = p[:3]
    return abs(r - g) < 9 and abs(g - b) < 9 and 95 < r < 200 and b <= g + 3


def puppe():
    X, Y = 464, 296
    im = karte('park-werkstatt', X, Y, 528, 392)
    leer = im.copy()
    # Kopf, Arm mit Hand: Rechtecke in Weltpixeln, darin alles, was nicht Boden ist
    teile = {'kopf': [(470, 320, 490, 341)], 'arm': [(490, 334, 503, 347), (496, 325, 510, 338), (500, 316, 511, 328)]}
    for name, rs in teile.items():
        t = Image.new('RGBA', im.size)
        for r in rs:
            for y in range(r[1], r[3]):
                for x in range(r[0], r[2]):
                    p = im.getpixel((x - X, y - Y))
                    if name == 'arm' and x < 491 and y > 339:
                        continue  # Schulter gehört zum Rumpf
                    if not boden(p):
                        t.putpixel((x - X, y - Y), p)
                        leer.putpixel((x - X, y - Y), im.getpixel((512 + (x * 7 + y * 3) % 14 - X, 300 + (y * 5 + x) % 12 - Y)))
        t.save(AUS + f'puppe-{name}.png')
    leer.save(AUS + 'puppe-leer.png')


def ost():  # Schranken und Poller am Serviceeingang Ost wegnehmen, das Pflaster links daneben schließt die Lücke
    X, Y = 440 * 32 + 528, 356 * 32 + 224
    im = karte('park', X, Y, X + 104, Y + 176)
    leer = im.copy()
    for x in range(69, 97):  # Poller
        for y in range(30, 170):
            q = max(y, 38) + (9 if y > 142 else 0)  # über 38 steht links daneben der Kartenleser
            leer.putpixel((x, y), im.getpixel((x - 28, min(im.height - 1, q))))
    for x in range(11, 23):  # Schrankenbäume
        for y in list(range(37, 82)) + list(range(104, 158)):
            leer.putpixel((x, y), im.getpixel((x + 16, y)))
    leer.save(AUS + 'ost-leer.png')


os.makedirs(AUS, exist_ok=True)
puppe()
ost()
