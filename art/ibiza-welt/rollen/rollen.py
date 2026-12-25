"""Bilder des Pakets „rollen“ neu zeichnen: python -B art/ibiza-welt/rollen/rollen.py [--blatt datei.png]
k-… liegt über dem 28-px-Gesicht (Hut nur Zeile 0 bis 8, Oberteil erst ab Zeile 23), i-… liegt in der Tasche, g-… sind ganze Figuren, p-… stehen in der Welt.
"""
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = HIER
RING, GELB, PINK, PAPIER = (226, 60, 52), (250, 206, 70), (236, 84, 150), (246, 240, 222)


def muetze(d, y=0):
    e(d, 7, y, 14, y + 6, WS); e(d, 12, y - 1, 19, y + 5, WS); e(d, 17, y, 24, y + 6, WS); r(d, 9, y + 4, 22, y + 8, WS); r(d, 9, y + 7, 22, y + 8, HG); px(d, HG, (13, y + 4), (18, y + 4))


def oben(d, c, c2):  # Schultern unter dem Kinn
    p(d, [(3, 31), (3, 26), (6, 24), (25, 24), (28, 26), (28, 31)], c); r(d, 3, 30, 28, 31, c2); p(d, [(12, 24), (19, 24), (15, 27)], HAUT)


def hemd(d, c, c2):  # dasselbe Teil in der Tasche
    p(d, [(3, 9), (10, 4), (21, 4), (28, 9), (25, 15), (22, 13), (22, 27), (9, 27), (9, 13), (6, 15)], c); r(d, 9, 26, 22, 27, c2); p(d, [(12, 4), (19, 4), (15, 8)], (0, 0, 0, 0))


def pfeife(d, x, y):
    l(d, [(x - 4, y - 8), (x, y)], GELB); l(d, [(x + 4, y - 8), (x, y)], GELB); r(d, x - 1, y, x + 2, y + 1, GR)


def stethoskop(d, x, y):
    l(d, [(x - 4, y - 7), (x - 4, y - 2), (x, y), (x + 4, y - 2), (x + 4, y - 7)], (60, 90, 130)); r(d, x, y, x + 1, y + 2, GR)


def stern(d, x, y, c=GELB):
    r(d, x, y - 2, x, y + 2, c); r(d, x - 2, y, x + 2, y, c); px(d, c, (x - 1, y + 1), (x + 1, y + 1), (x - 1, y - 1), (x + 1, y - 1))


def brett(d, x=7, y=4, w=18, h=24):
    r(d, x, y, x + w, y + h, HOLZ); r(d, x + 2, y + 3, x + w - 2, y + h - 2, PAPIER); r(d, x + 6, y - 1, x + w - 6, y + 2, GR)
    for q in range(y + 7, y + h - 3, 4):
        r(d, x + 4, q, x + 5, q + 1, RING); r(d, x + 7, q, x + w - 4, q, GR)


def kleidung():
    ding("k-koch", muetze); ding("i-koch", lambda d: (muetze(d, 10)))
    ding("k-bademeister", lambda d: (oben(d, RING, (180, 40, 36)), r(d, 3, 28, 28, 28, WS), l(d, [(10, 24), (15, 29)], GELB), l(d, [(20, 24), (15, 29)], GELB), r(d, 14, 29, 17, 30, GR)))
    ding("i-bademeister", lambda d: (hemd(d, RING, (180, 40, 36)), r(d, 9, 20, 22, 21, WS), pfeife(d, 15, 16)))
    ding("k-arzt", lambda d: (oben(d, WS, HG), l(d, [(9, 24), (9, 28), (12, 30)], (60, 90, 130)), l(d, [(21, 24), (21, 27)], (60, 90, 130)), r(d, 20, 28, 22, 30, GR), r(d, 15, 28, 15, 31, HG)))
    ding("i-arzt", lambda d: (hemd(d, WS, HG), stethoskop(d, 15, 17), r(d, 17, 21, 20, 24, HG)))
    ding("k-animateur", lambda d: (oben(d, GELB, PINK), stern(d, 8, 28, PINK), stern(d, 23, 28, TEAL), r(d, 14, 29, 17, 31, PINK)))
    ding("i-animateur", lambda d: (hemd(d, GELB, PINK), stern(d, 15, 16, PINK), stern(d, 12, 22, TEAL), stern(d, 19, 22, TEAL)))
    ding("i-klemmbrett", brett)
    ding("i-buch", lambda d: (r(d, 6, 4, 25, 27, (70, 92, 150)), r(d, 6, 4, 8, 27, (48, 64, 110)), r(d, 11, 8, 22, 13, PAPIER), e(d, 12, 16, 16, 21, WS), e(d, 18, 16, 22, 21, RING), r(d, 24, 6, 25, 25, PAPIER)))
    ding("i-dienstplan", lambda d: (r(d, 5, 5, 26, 27, PAPIER), r(d, 5, 5, 26, 8, TEAL), *[r(d, x, 11, x, 25, HG) for x in (10, 15, 20)], *[r(d, 6, y, 25, y, HG) for y in (14, 18, 22)], r(d, 16, 15, 19, 17, RING), r(d, 11, 19, 14, 21, GELB)))


def leute():
    figur("g-salgado", (96, 92, 88), (70, 66, 66), hose=(66, 62, 60), haut=(222, 168, 120), brille=True, laecheln=False, extra=lambda d: (r(d, 15, 16, 16, 22, (40, 70, 60)), r(d, 24, 15, 30, 24, HOLZ), r(d, 25, 17, 29, 23, PAPIER), r(d, 26, 14, 28, 15, GR), r(d, 3, 21, 8, 26, (90, 58, 40)), r(d, 5, 20, 6, 20, SW)))
    figur("g-vidal", WS, (60, 40, 36), hose=(80, 130, 130), haut=(206, 150, 104), frisur="zopf", brille=True, extra=lambda d: (l(d, [(12, 15), (12, 19), (15, 21)], (60, 90, 130)), l(d, [(19, 15), (19, 18)], (60, 90, 130)), r(d, 18, 19, 20, 21, GR), r(d, 3, 20, 8, 25, (120, 60, 50)), r(d, 5, 19, 6, 19, SW)))
    figur("g-quark", (90, 160, 200), (120, 90, 60), hose=(230, 160, 70), haut=(236, 130, 100), extra=lambda d: (e(d, 8, 0, 23, 8, WS), r(d, 9, 5, 12, 9, WS), r(d, 19, 5, 21, 11, WS), px(d, HG, (12, 3), (17, 2), (20, 5)), px(d, GRUEN, (15, 1), (16, 0), (17, 1))))
    figur("g-mumie", PAPIER, PAPIER, hose=PAPIER, haut=PAPIER, laecheln=False, extra=lambda d: (*[l(d, [(9, y), (22, y + 2)], HG) for y in (4, 7, 12, 16, 19, 22)], r(d, 12, 8, 19, 10, HAUT), px(d, INK, (13, 9), (18, 9)), l(d, [(22, 20), (28, 27)], PAPIER), r(d, 11, 28, 14, 30, WS), px(d, RING, (20, 29), (19, 29))))


def welt():
    ding("p-tafel", lambda d: (l(d, [(6, 30), (9, 24)], HOLZ_D, 2), l(d, [(25, 30), (22, 24)], HOLZ_D, 2), r(d, 5, 2, 26, 25, HOLZ), r(d, 7, 4, 24, 23, (44, 66, 60)), r(d, 10, 7, 21, 7, WS), r(d, 9, 11, 19, 11, GELB), r(d, 9, 14, 22, 14, WS), r(d, 12, 19, 19, 20, RING)))
    ding("p-karton", lambda d: (r(d, 3, 15, 17, 29, (196, 152, 98)), r(d, 18, 17, 29, 29, (182, 138, 86)), r(d, 8, 3, 23, 14, (206, 162, 108)), *[r(d, x, 0, x + 1, 4, GELB) for x in (11, 14, 17, 20)], r(d, 9, 15, 11, 29, PAPIER), r(d, 23, 17, 24, 29, PAPIER), r(d, 14, 5, 16, 14, PAPIER)))
    ding("p-fax", lambda d: (r(d, 4, 16, 27, 27, (206, 206, 200)), r(d, 4, 24, 27, 27, (160, 160, 158)), r(d, 9, 2, 22, 17, WS), r(d, 11, 5, 14, 8, GOLD), *[r(d, 11, y, 20, y, GR) for y in (10, 12, 14)], r(d, 7, 20, 13, 22, SW), px(d, RING, (24, 21))))
    ding("p-matratze", lambda d: (r(d, 3, 9, 28, 24, PINK), *[r(d, x, 9, x, 24, (200, 60, 120)) for x in (8, 13, 18, 23)], r(d, 3, 9, 7, 24, GELB), r(d, 10, 15, 12, 16, INK), r(d, 19, 15, 21, 16, INK), r(d, 13, 19, 18, 20, INK)))
    ding("p-aushang", lambda d: (r(d, 4, 3, 27, 28, HOLZ), r(d, 6, 5, 25, 26, PAPIER), r(d, 8, 7, 23, 10, RING), *[r(d, 9, y, 22, y, GR) for y in (13, 16, 19)], r(d, 8, 23, 12, 26, WS), r(d, 14, 23, 18, 26, WS), r(d, 20, 23, 23, 26, WS), px(d, RING, (15, 4), (16, 4))))
    ding("p-monat", lambda d: (r(d, 1, 1, 30, 30, GOLD), r(d, 5, 5, 26, 24, (0, 0, 0, 0)), r(d, 5, 25, 26, 28, (70, 92, 150)), r(d, 8, 26, 23, 26, WS), stern(d, 3, 3, WS), stern(d, 28, 3, WS)))  # Rahmen mit Loch: Dahinter hängt das echte Gesicht
    ding("p-schild", lambda d: (r(d, 14, 16, 17, 30, GR), e(d, 5, 1, 26, 20, RING), e(d, 8, 4, 23, 17, WS), l(d, [(12, 14), (15, 10), (19, 14)], INK, 2), r(d, 14, 6, 17, 9, INK), l(d, [(8, 16), (23, 5)], RING, 2)))
    for n, c in (("gruen", GRUEN), ("gelb", GELB), ("rot", RING)):
        ding(f"p-flagge-{n}", lambda d, c=c: (r(d, 7, 2, 8, 30, GR), p(d, [(9, 3), (27, 6), (24, 10), (27, 15), (9, 14)], c)))


kleidung(); leute(); welt()
if "--blatt" in sys.argv:
    bilder = sorted(HIER.glob("*.png")); sp = 8; b = Image.new("RGBA", (sp * 132, (len(bilder) + sp - 1) // sp * 132), (110, 150, 120, 255))
    for i, f in enumerate(bilder):
        m = Image.open(f).convert("RGBA").resize((128, 128), Image.NEAREST); b.alpha_composite(m, (i % sp * 132, i // sp * 132))
    b.save(sys.argv[sys.argv.index("--blatt") + 1]); print([f.stem for f in bilder])
