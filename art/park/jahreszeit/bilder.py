"""Alle Bilder des Pakets „jahreszeit“. Aufruf: python art/park/jahreszeit/bilder.py (Zeichenhilfen aus art/ibiza-welt/entdecken/kunst.py)."""
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parents[1] / "ibiza-welt" / "entdecken"))
import kunst
from kunst import *

kunst.OUT = HIER
BLATT, KUERBIS, KUERBIS_D = (74, 150, 70), (236, 126, 40), (190, 88, 26)


def blume(farbe, mitte):
    def f(d):
        for x, y in ((6, 12), (15, 7), (24, 13)):
            l(d, [(x, y + 3), (x, 29)], BLATT, 2); p(d, [(x, 24), (x + 4, 19), (x + 2, 26)], BLATT); e(d, x - 4, y - 4, x + 4, y + 4, farbe); e(d, x - 1, y - 1, x + 2, y + 2, mitte)
    return f


def lampion(form):
    def f(d):
        l(d, [(16, 0), (16, 7)], SW)
        if form == 0: e(d, 7, 8, 24, 24, ORANGE); p(d, [(24, 16), (31, 9), (31, 23)], ORANGE); e(d, 11, 12, 20, 21, (255, 214, 120)); r(d, 11, 13, 12, 14, SW)
        if form == 1: p(d, [(16, 5), (19, 13), (28, 13), (21, 18), (24, 27), (16, 22), (8, 27), (11, 18), (4, 13), (13, 13)], GOLD); e(d, 12, 13, 20, 20, (255, 244, 190))
        if form == 2: e(d, 6, 6, 26, 26, (246, 236, 190)); e(d, 14, 4, 30, 22, (0, 0, 0, 0)); r(d, 10, 14, 11, 15, SW); l(d, [(10, 20), (13, 21)], SW)
    return f


def kuerbis(gesicht):
    G = (255, 220, 90)
    def f(d):
        r(d, 14, 3, 17, 9, BLATT); e(d, 3, 8, 28, 28, KUERBIS_D); e(d, 6, 8, 25, 28, KUERBIS); e(d, 12, 8, 19, 28, dunkler(KUERBIS, 1.06))
        if gesicht < 2: p(d, [(8, 16), (13, 16), (11, 12)], G); p(d, [(18, 16), (23, 16), (20, 12)], G)
        if gesicht == 0: p(d, [(7, 19), (24, 19), (20, 25), (11, 25)], G); r(d, 11, 19, 13, 21, KUERBIS_D); r(d, 18, 23, 20, 25, KUERBIS_D)
        if gesicht == 1: e(d, 12, 19, 19, 26, G)
        if gesicht == 2: r(d, 7, 14, 12, 15, G); l(d, [(12, 15), (9, 24)], G, 2); e(d, 14, 14, 18, 19, G); l(d, [(23, 14), (19, 24)], G, 2); e(d, 21, 20, 25, 24, G); e(d, 18, 14, 21, 17, G)
    return f


def kugel(sorte):
    def f(d):
        r(d, 14, 3, 17, 7, HG)
        if sorte == 0: e(d, 6, 7, 25, 26, ROT); e(d, 9, 10, 13, 15, (250, 170, 150))
        if sorte == 1: p(d, [(16, 6), (19, 14), (28, 14), (21, 19), (24, 28), (16, 23), (8, 28), (11, 19), (4, 14), (13, 14)], GOLD)
        if sorte == 2: e(d, 6, 7, 25, 26, (178, 116, 62)); r(d, 11, 12, 12, 13, SW); r(d, 19, 12, 20, 13, SW); l(d, [(11, 19), (15, 21), (20, 19)], WS); px(d, WS, (8, 16), (23, 16), (15, 9), (17, 9)); r(d, 20, 6, 26, 11, (0, 0, 0, 0))
    return f


def baum():  # größer als ein Feld, darum in echter Auflösung: 96 x 104 Punkte, verdoppelt
    from PIL import Image, ImageDraw
    import random
    z, im = random.Random(7), Image.new("RGBA", (96, 104), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle((43, 86, 52, 101), (74, 52, 36)); d.rectangle((43, 86, 46, 101), (110, 78, 52)); d.ellipse((30, 96, 65, 103), (70, 54, 44))
    for i in range(6):
        y, b = 74 - i * 13, 44 - i * 7
        for x in range(-b, b + 1):
            tief = y + 14 - abs(x) // 5 + z.randint(0, 3) + (3 if x % 7 < 2 else 0); hoch = y - 12 + abs(x) * 24 // max(b, 1)
            if hoch >= tief: hoch = tief - 3
            for q in range(int(hoch), int(tief)): d.point((48 + x, q), (30, 78, 48) if tief - q < 4 else (62, 138, 82) if z.random() < 0.16 and x < 4 else (44, 112, 66) if x < b // 3 else (36, 94, 56))
            if z.random() < 0.7 and abs(x) > 3: d.point((48 + x, int(hoch)), (232, 240, 248)); d.point((48 + x, int(hoch) + 1), (206, 222, 238))
        for x in range(-b + 5, b - 3, 5): d.rectangle((48 + x, y + 5 - abs(x) // 5, 49 + x, y + 6 - abs(x) // 5), z.choice([(255, 226, 130), (255, 170, 90), (255, 244, 200)]))
    for r_, f in ((5, (201, 150, 40)), (4, (255, 214, 90))): d.polygon([(48, 1 - r_ + 5), (48 + r_, 6), (48, 6 + r_), (48 - r_, 6)], f)
    im.resize((192, 208), 0).save(HIER / "baum.png")


for i, (a, b) in enumerate((((220, 60, 60), GOLD), (GOLD, ORANGE), ((86, 140, 236), WS))): ding(f"fruehling-{i}", blume(a, b))
for i in range(3): ding(f"sommer-{i}", lampion(i)); ding(f"halloween-{i}", kuerbis(i)); ding(f"winter-{i}", kugel(i))
baum()
figur("kind-a", (242, 201, 76), (70, 48, 36), hose=(50, 90, 150), klein=True, frisur="zopf", extra=lambda d: (r(d, 9, 20, 11, 26, ROT), r(d, 20, 20, 22, 26, ROT)))
figur("kind-b", (63, 142, 245), (40, 32, 30), hose=(70, 70, 80), haut=(190, 134, 92), klein=True, extra=lambda d: (r(d, 10, 6, 21, 8, GRUEN), r(d, 20, 8, 24, 9, GRUEN)))
figur("kind-c", (216, 70, 52), (226, 180, 90), hose=(60, 60, 66), klein=True, frisur="locken", extra=lambda d: l(d, [(24, 24), (28, 8)], HOLZ, 1))
ding("kiste", lambda d: (r(d, 3, 10, 28, 28, HOLZ), r(d, 3, 10, 28, 12, dunkler(HOLZ, 1.15)), r(d, 3, 19, 28, 20, HOLZ_D), r(d, 12, 13, 19, 18, CREME), r(d, 13, 15, 18, 15, SW)))
