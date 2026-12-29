"""Freizeitpark im Februar (m02-park): Grafiken des normalen Spiels, von Hand als Pillow-Pixelart.
Aufruf im Projektordner: python -B art/park/monat/monat.py   (einzelne Bilder: Namen dahinter)
Stil wie art/README.md: Kunst-Pixel, dunkelgrüne 1-px-Kontur, flache Farben, kein Text, keine Logos.
Variante „Parkdirektor“: ein Overlay je Rüther (64x64 über dem um 12 % vergrößerten Rahmen, css/jahr.css .x-skin), das echte Gesicht bleibt
frei: Direktorenmütze mit Zahnrad, Amtskette am unteren Rand, unten rechts die Hand mit dem Generalschlüssel.
"""
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
CREAM, PAPER2 = (244, 232, 200), (222, 206, 168)
RED, RED_D, RED_L = (150, 38, 52), (102, 24, 38), (196, 70, 74)
GOLD, GOLD_D, GOLD_L = (242, 201, 76), (190, 140, 40), (255, 232, 150)
TEAL, BLUE, BLUE_D = (63, 193, 176), (58, 132, 214), (34, 84, 156)
LEAF, ICE = (92, 168, 72), (170, 220, 246)
WOOD, WOOD_D = (176, 130, 80), (120, 82, 44)
STEEL, STEEL_D, STEEL_L = (150, 160, 170), (98, 108, 120), (206, 214, 222)
WHITE, BLACK = (255, 255, 255), (22, 26, 32)
SKIN, SKIN_D = (236, 178, 140), (196, 134, 100)


def canvas(w, h=None):
    im = Image.new("RGBA", (w, h or w), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def outlined(im):
    a = im.split()[3].point(lambda v: 255 if v else 0)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    return out


def save(im, name, k=1):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(OUT / f"{name}.png", optimize=True)
    print("ok", name)


def zahnrad(d, x, y, r, farbe, loch, zaehne=8):
    for i in range(zaehne):
        a = i * math.tau / zaehne
        px, py = round(x + math.cos(a) * r), round(y + math.sin(a) * r)
        d.rectangle((px, py, px + (r > 3), py + (r > 3)), fill=farbe)
    d.ellipse((x - r + 1, y - r + 1, x + r - 1, y + r - 1), fill=farbe)
    k = max(0, r // 3)
    d.ellipse((x - k, y - k, x + k, y + k), fill=loch)


# ---------- Variante ----------
def P(x, y):
    """Punkt im 32er-Raster des Gesichts (sprites/<rüther>.png) → Pixel im Overlay"""
    return round((x / 32 + 0.12) / 1.24 * 64), round((y / 32 + 0.12) / 1.24 * 64)


# muetze: Mitte x, Unterkante des Bands y, halbe Breite (alles im 32er-Raster) · hinten: von hinten gesehen, ohne Schirm
RUETHER = {
    "christian": {"muetze": (15.4, 5.2, 10.4)},
    "hildegard": {"muetze": (14.4, 8.4, 7.4)},
    "micha": {"muetze": (14.8, 5.0, 11.4)},
    "ramona": {"muetze": (16, 5.8, 8.4)},
    "viktor": {"muetze": (13.6, 2.6, 4.8), "hinten": True},
}


def muetze(d, x, y, w, hinten=False, hoch=None):
    """Direktorenmütze: weiter Teller, Band mit Goldlitze, Zahnrad, Schirm"""
    h = hoch or max(5, round(w * 0.62))
    band = 3 if w > 9 else 2
    oben = max(1, y - band - h)
    d.polygon([(x - w + 1, y - band), (x - w - 3, y - band - h // 2), (x - w + 2, oben + 1), (x + w - 2, oben + 1), (x + w + 3, y - band - h // 2), (x + w - 1, y - band)], fill=RED)
    d.rectangle((x - w + 3, oben, x + w - 3, oben + 1), fill=RED_L)
    d.polygon([(x + w - 4, y - band), (x + w + 3, y - band - h // 2), (x + w - 1, y - band)], fill=RED_D)
    d.rectangle((x - w + 1, y - band, x + w - 1, y), fill=BLACK)
    d.rectangle((x - w + 1, y - band, x + w - 1, y - band), fill=GOLD)
    if hinten:
        d.rectangle((x - w + 1, y, x + w - 1, y), fill=GOLD_D)
        return
    d.chord((x - w + 1, y - 4, x + w - 1, y + 5), 0, 180, fill=BLACK)
    d.arc((x - w + 1, y - 4, x + w - 1, y + 5), 20, 160, fill=GOLD)
    zahnrad(d, x, y - band - max(1, h // 3), 4 if w > 9 else 3, GOLD, RED_D)


def skin(name):
    R = RUETHER[name]
    im, _ = canvas(64)
    # Amtskette: Glieder in einem flachen Bogen unter dem Kinn, in der Mitte ein Zahnrad
    g, q = canvas(64)
    for i in range(-7, 8):
        if i:
            gx, gy = 28 + round(i * 3.4), 61 - round(abs(i) ** 1.6 * 0.6)
            q.rectangle((gx - 1, gy - 1, gx + 1, gy + 1), fill=GOLD if i % 2 else GOLD_D)
            q.point((gx - 1, gy - 1), fill=GOLD_L)
    im.alpha_composite(outlined(g))
    g, q = canvas(64)
    zahnrad(q, 28, 59, 4, GOLD, RED)
    im.alpha_composite(outlined(g))
    # Mütze
    g, q = canvas(64)
    (x, y), w = P(*R["muetze"][:2]), round(R["muetze"][2] / 32 / 1.24 * 64)
    muetze(q, x, y, w, R.get("hinten"))
    im.alpha_composite(outlined(g))
    # Hand mit dem Generalschlüssel, von unten rechts
    g, q = canvas(64)
    q.rectangle((52, 28, 54, 47), fill=GOLD)                       # Halm
    q.rectangle((54, 28, 54, 47), fill=GOLD_D)
    q.rectangle((55, 28, 59, 30), fill=GOLD)                       # Bart
    q.rectangle((55, 33, 58, 35), fill=GOLD)
    q.rectangle((58, 28, 59, 31), fill=GOLD_L)
    q.rectangle((50, 54, 60, 62), fill=RED)                        # Ärmel
    q.rectangle((58, 54, 60, 62), fill=RED_D)
    q.rectangle((50, 54, 60, 55), fill=GOLD)                       # Litze
    q.rectangle((49, 44, 59, 52), fill=SKIN)                       # Faust
    for fy in (46, 48, 50):
        q.rectangle((55, fy, 59, fy), fill=SKIN_D)
    q.rectangle((48, 45, 51, 47), fill=SKIN)                       # Daumen
    q.rectangle((49, 52, 59, 52), fill=SKIN_D)
    im.alpha_composite(outlined(g))
    save(im, f"skin-{name}")


# ---------- Deko und Symbole (32er-Raster x2) ----------
def deko_wegweiser():
    im, d = canvas(32)
    d.rectangle((14, 3, 17, 29), fill=WOOD)
    d.rectangle((17, 3, 17, 29), fill=WOOD_D)
    d.rectangle((13, 1, 18, 3), fill=GOLD)
    for y, farbe, links, z in ((5, RED, False, "rad"), (11, BLUE, True, "welle"), (17, LEAF, False, "blatt"), (23, ICE, True, "flocke")):
        p = [(5, y), (25, y), (29, y + 2), (25, y + 4), (5, y + 4)]
        if links:
            p = [(31 - a, b) for a, b in p]
        d.polygon(p, fill=farbe)
        x = 10 if not links else 21
        if z == "rad":
            d.rectangle((x - 1, y + 1, x + 1, y + 3), fill=GOLD)
            d.point((x, y + 2), fill=RED_D)
        elif z == "welle":
            for i in range(-3, 4):
                d.point((x + i, y + 2 + (i % 2)), fill=WHITE)
        elif z == "blatt":
            d.line([(x - 2, y + 3), (x + 2, y + 1)], fill=GOLD_L)
            d.point((x, y + 1), fill=GOLD_L)
        else:
            d.line([(x - 1, y + 1), (x + 1, y + 3)], fill=BLUE_D)
            d.line([(x + 1, y + 1), (x - 1, y + 3)], fill=BLUE_D)
    d.ellipse((8, 28, 23, 31), fill=WHITE)                         # Schnee am Fuß
    save(outlined(im), "deko-wegweiser", 2)


def drehkreuz(d, x=0):
    d.rectangle((3 + x, 11, 12 + x, 28), fill=STEEL)               # Säule
    d.rectangle((10 + x, 11, 12 + x, 28), fill=STEEL_D)
    d.rectangle((2 + x, 8, 13 + x, 11), fill=RED)
    d.rectangle((2 + x, 8, 13 + x, 8), fill=RED_L)
    d.rectangle((5 + x, 14, 8 + x, 17), fill=LEAF)                 # grüne Lampe
    d.rectangle((5 + x, 14, 6 + x, 15), fill=GOLD_L)
    d.rectangle((5 + x, 20, 8 + x, 21), fill=BLACK)                # Schlitz für die Karte
    d.line([(14 + x, 19), (27 + x, 19)], fill=STEEL_L, width=2)    # drei Arme
    d.line([(14 + x, 20), (22 + x, 9)], fill=STEEL_L, width=2)
    d.line([(14 + x, 20), (22 + x, 29)], fill=STEEL, width=2)
    d.ellipse((12 + x, 17, 17 + x, 22), fill=GOLD)
    d.ellipse((14 + x, 19, 15 + x, 20), fill=RED_D)


def deko_drehkreuz():
    im, d = canvas(32)
    drehkreuz(d)
    d.rectangle((1, 28, 14, 30), fill=STEEL_D)
    save(outlined(im), "deko-drehkreuz", 2)


def ballon(d, x, y, r, farbe, hell):
    d.ellipse((x - r, y - r, x + r, y + r + 1), fill=farbe)
    d.rectangle((x - 1, y + r + 1, x + 1, y + r + 2), fill=farbe)
    d.rectangle((x - r + 2, y - r + 2, x - r + 3, y - r + 4), fill=hell)


def deko_ballon():
    im, d = canvas(32)
    for x in (9, 22, 16):
        d.line([(x, 14), (16, 27)], fill=CREAM)
    ballon(d, 9, 11, 5, TEAL, WHITE)
    ballon(d, 22, 11, 5, GOLD, WHITE)
    ballon(d, 16, 8, 6, RED_L, WHITE)
    d.rectangle((14, 26, 18, 28), fill=GOLD)
    save(outlined(im), "deko-ballon", 2)


def deko_muetze():
    im, d = canvas(32)
    muetze(d, 15, 20, 11, hoch=10)
    save(outlined(im), "deko-muetze", 2)


def icon_popcorn():
    im, d = canvas(32)
    d.polygon([(6, 13), (25, 13), (22, 29), (9, 29)], fill=CREAM)
    for a, b, c, e in ((6, 9, 9, 11), (13, 18, 14, 17), (22, 25, 20, 22)):
        d.polygon([(a, 13), (b, 13), (e, 29), (c, 29)], fill=RED_L)
    d.rectangle((6, 13, 25, 14), fill=GOLD)
    for x, y in ((8, 10), (13, 11), (18, 10), (23, 11), (10, 7), (15, 6), (20, 7), (13, 3), (18, 3)):
        d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=GOLD_L)
        d.rectangle((x - 1, y - 1, x, y), fill=WHITE)
        d.point((x + 1, y + 1), fill=GOLD_D)
    save(outlined(im), "icon-popcorn", 2)


def icon_anteil():
    im, d = canvas(32)
    d.rectangle((3, 4, 27, 26), fill=CREAM)
    d.rectangle((3, 4, 27, 5), fill=GOLD)
    d.rectangle((3, 25, 27, 26), fill=GOLD)
    d.rectangle((3, 4, 4, 26), fill=GOLD)
    d.rectangle((26, 4, 27, 26), fill=GOLD)
    d.rectangle((7, 11, 11, 20), fill=STEEL_D)                     # Drehkreuz als Stich
    d.line([(12, 15), (18, 15)], fill=STEEL_D)
    d.line([(12, 15), (16, 10)], fill=STEEL_D)
    d.line([(12, 15), (16, 20)], fill=STEEL_D)
    for x in range(8, 23, 2):
        d.point((x, 8), fill=RED)
    for y in (22, 23):                                             # das Kleingedruckte
        for x in range(7, 17, 2):
            d.point((x + y % 2, y), fill=(120, 130, 120))
    d.ellipse((17, 17, 28, 28), fill=RED)                          # Siegel mit Zahnrad
    zahnrad(d, 22, 22, 3, GOLD, RED_D)
    save(outlined(im), "icon-anteil", 2)


BILDER = {**{f"skin-{n}": (lambda n=n: skin(n)) for n in RUETHER}, "deko-wegweiser": deko_wegweiser, "deko-drehkreuz": deko_drehkreuz, "deko-ballon": deko_ballon, "deko-muetze": deko_muetze, "icon-popcorn": icon_popcorn, "icon-anteil": icon_anteil}
for n in sys.argv[1:] or BILDER:
    BILDER[n]()
