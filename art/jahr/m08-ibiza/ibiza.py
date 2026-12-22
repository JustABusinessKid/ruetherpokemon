"""Playa Rüther (m08-ibiza): Grafiken des Augusts außerhalb der offenen Welt, von Hand als Pillow-Pixelart.
Aufruf im Projektordner: python -B art/jahr/m08-ibiza/ibiza.py   (einzelne Bilder: Namen dahinter)
Stil wie art/README.md: Kunst-Pixel, dunkelgrüne 1-px-Kontur, flache Farben, kein Text, keine Logos.
Varianten: ein Overlay je Rüther (64x64 über dem um 12 % vergrößerten Rahmen, css/jahr.css .x-skin), das echte Gesicht bleibt darunter:
Sonnenbrand mit hellem Brillenabdruck, die Sonnenbrille steckt auf dem Kopf, unten rechts die Hand mit dem Hotelbändchen.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
CREAM, PAPER2 = (244, 232, 200), (222, 206, 168)
RED, RED_D = (184, 65, 47), (130, 42, 31)
GOLD, GOLD_D, GOLD_L = (242, 201, 76), (190, 140, 40), (255, 232, 150)
TEAL, TEAL_D, TEAL_L = (63, 193, 176), (38, 140, 150), (170, 236, 226)
BLUE, BLUE_D, BLUE_L = (58, 132, 214), (34, 84, 156), (150, 204, 250)
WOOD, WOOD_D = (176, 130, 80), (120, 82, 44)
WHITE, BLACK = (255, 255, 255), (22, 26, 32)
BURN, BURN_D = (226, 96, 74), (184, 62, 48)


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
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


# ---------- Varianten ----------
def P(x, y):
    """Punkt im 32er-Raster des Gesichts (sprites/<rüther>.png) → Pixel im Overlay"""
    return ((x / 32 + 0.12) / 1.24 * 64, (y / 32 + 0.12) / 1.24 * 64)


def box(x0, y0, x1, y1):
    return (*[round(v) for v in P(x0, y0)], *[round(v) for v in P(x1, y1)])


# brand: verbrannte Flächen (Ellipsen), hell: Abdruck der Brille (bleibt blass), brille: (Mitte x, y, halbe Breite) auf dem Kopf
RUETHER = {
    "christian": {"brand": [(5, 6.5, 26, 30)], "hell": [(8, 14, 14, 18.5), (17, 14, 23, 18.5)], "brille": (15.5, 4.8, 9)},
    "hildegard": {"brand": [(9, 10, 20, 26)], "hell": [(9.6, 13.6, 13.8, 17.2), (15, 13.6, 19.2, 17.2)], "brille": (14.4, 7.4, 7)},
    "micha": {"brand": [(3.5, 3, 26, 31)], "hell": [(6.5, 14, 13, 18.5), (16, 14, 22.5, 18.5)], "brille": (14.8, 4.4, 9.5)},
    "ramona": {"brand": [(10, 10, 22, 20.5)], "hell": [(12, 10.4, 15, 13), (17, 10.4, 20, 13)], "brille": (16, 6.6, 7)},
    # Viktor kehrt uns den Rücken zu: verbrannt sind Nacken und Arme, die Brille sitzt am Hinterkopf
    "viktor": {"brand": [(11.4, 5, 16, 7.6), (3.4, 17.5, 6.8, 25), (20.6, 17.5, 24.4, 25)], "hell": [], "brille": (13.6, 2.6, 4.6)},
}


def skin(name):
    R = RUETHER[name]
    im, d = canvas(64)
    # Sonnenbrand: durchscheinendes Rot, das Gesicht bleibt zu erkennen; um die Augen bleibt der Abdruck der Brille frei
    for b in R["brand"]:
        d.ellipse(box(*b), fill=(226, 44, 30, 90))
    for b in R["hell"]:
        d.ellipse(box(*b), fill=(255, 238, 214, 46))
    # Sonnenbrille, hochgeschoben
    g, q = canvas(64)
    x, y = P(R["brille"][0], R["brille"][1])
    w = R["brille"][2] / 32 / 1.24 * 64
    x, y, h = round(x), round(y), 6 if w > 11 else 4
    w = round(w)
    q.rectangle((x - w, y - 1, x + w, y), fill=GOLD)
    for s in (-1, 1):
        a, b = sorted((x + s * 2, x + s * (w - 1)))
        q.rectangle((a, y, b, y + h), fill=BLACK)
        q.rectangle((a + 1, y + h, b - 1, y + h), fill=(48, 58, 76))
        q.rectangle((a + 1, y + 1, a + 2, y + 2), fill=BLUE_L)
    im.alpha_composite(outlined(g))
    # Hand mit Hotelbändchen, winkt von unten rechts herein
    g, q = canvas(64)
    q.rectangle((52, 55, 58, 62), fill=BURN)                       # Unterarm
    q.rectangle((51, 44, 59, 51), fill=BURN)                       # Handfläche
    for fx, fy in ((51, 40), (54, 38), (57, 39)):
        q.rectangle((fx, fy, fx + 1, 45), fill=BURN)
    q.rectangle((48, 46, 50, 48), fill=BURN)                       # Daumen
    q.rectangle((58, 45, 59, 51), fill=BURN_D)
    q.rectangle((57, 58, 58, 62), fill=BURN_D)
    q.rectangle((51, 52, 59, 56), fill=BLUE)                       # Bändchen
    q.rectangle((51, 52, 59, 52), fill=BLUE_L)
    q.rectangle((51, 56, 59, 56), fill=BLUE_D)
    q.rectangle((53, 53, 55, 55), fill=WHITE)                      # Verschluss
    im.alpha_composite(outlined(g))
    save(im, f"skin-{name}")


# ---------- Deko und Symbole (32er-Raster x2) ----------
def deko_liege():
    im, d = canvas(32)
    d.polygon([(3, 9), (6, 8), (13, 19), (10, 20)], fill=CREAM)    # Lehne
    d.polygon([(10, 18), (28, 18), (28, 21), (10, 21)], fill=CREAM)
    d.polygon([(5, 9), (8, 9), (14, 18), (24, 18), (24, 20), (12, 20)], fill=TEAL)  # Handtuch
    d.line([(8, 11), (13, 19)], fill=WHITE)
    d.rectangle((17, 18, 18, 23), fill=TEAL)
    d.rectangle((21, 18, 22, 23), fill=WHITE)
    d.rectangle((11, 22, 12, 26), fill=WOOD_D)
    d.rectangle((26, 22, 27, 26), fill=WOOD_D)
    d.rectangle((15, 14, 21, 17), fill=RED)                        # Buch, das keiner liest
    d.rectangle((15, 17, 21, 17), fill=CREAM)
    save(outlined(im), "deko-liege", 2)


def deko_schirm():
    im, d = canvas(32)
    d.rectangle((15, 8, 16, 28), fill=WOOD)
    d.rectangle((16, 8, 16, 28), fill=WOOD_D)
    d.pieslice((3, 3, 28, 27), 180, 360, fill=GOLD)
    for a, b in ((180, 216), (252, 288), (324, 360)):
        d.pieslice((3, 3, 28, 27), a, b, fill=RED)
    d.rectangle((3, 15, 28, 15), fill=CREAM)
    d.rectangle((15, 1, 16, 3), fill=CREAM)
    d.ellipse((8, 26, 23, 30), fill=GOLD_L)                        # Sand
    save(outlined(im), "deko-schirm", 2)


def icon_poolbar():
    im, d = canvas(32)
    d.polygon([(7, 10), (24, 10), (17, 20), (14, 20)], fill=TEAL_L)
    d.polygon([(9, 12), (22, 12), (17, 19), (14, 19)], fill=(242, 140, 50))
    d.rectangle((10, 12, 21, 12), fill=GOLD)
    d.rectangle((15, 20, 16, 26), fill=TEAL_L)
    d.rectangle((11, 27, 20, 28), fill=TEAL_L)
    d.line([(19, 14), (24, 4)], fill=WOOD_D)
    d.pieslice((17, 1, 30, 12), 180, 360, fill=RED)                # Schirmchen
    d.pieslice((17, 1, 30, 12), 230, 300, fill=CREAM)
    d.ellipse((4, 7, 10, 13), fill=GOLD)                           # Orangenscheibe
    d.ellipse((6, 9, 8, 11), fill=GOLD_L)
    save(outlined(im), "icon-poolbar", 2)


def icon_wohnrecht():
    im, d = canvas(32)
    d.rectangle((5, 3, 25, 28), fill=CREAM)
    d.rectangle((23, 3, 25, 28), fill=PAPER2)
    d.rectangle((8, 6, 20, 14), fill=BLUE_L)                       # Bild vom Meer
    d.rectangle((8, 11, 20, 14), fill=BLUE)
    d.ellipse((15, 6, 18, 9), fill=GOLD)
    for y, x in ((17, 20), (19, 18)):
        d.rectangle((8, y, x, y), fill=INK)
    for y in (21, 22, 23, 24, 25):                                 # das Kleingedruckte
        for x in range(8, 16, 2):
            d.point((x + y % 2, y), fill=(120, 130, 120))
    d.ellipse((17, 19, 27, 29), fill=RED)                          # Siegel
    d.ellipse((20, 22, 24, 26), fill=GOLD)
    save(outlined(im), "icon-wohnrecht", 2)


def deko_hut():
    im, d = canvas(32)
    d.ellipse((1, 17, 30, 27), fill=GOLD)
    d.ellipse((3, 18, 28, 24), fill=GOLD_L)
    d.chord((8, 5, 23, 31), 180, 360, fill=GOLD)
    d.rectangle((8, 17, 23, 20), fill=RED)
    d.rectangle((10, 9, 11, 15), fill=GOLD_L)
    for x in (13, 17, 20):
        d.line([(x, 8), (x, 16)], fill=GOLD_D)
    save(outlined(im), "deko-hut", 2)


BILDER = {**{f"skin-{n}": (lambda n=n: skin(n)) for n in RUETHER}, "deko-liege": deko_liege, "deko-schirm": deko_schirm, "icon-poolbar": icon_poolbar, "icon-wohnrecht": icon_wohnrecht, "deko-hut": deko_hut}
for n in sys.argv[1:] or BILDER:
    BILDER[n]()
