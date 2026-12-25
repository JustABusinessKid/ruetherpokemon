"""Alle Bilder des Pakets „nachts“. Aufruf: python art/ibiza-welt/nachts/bilder.py (Zeichenhilfen aus ../entdecken/kunst.py)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = Path(__file__).resolve().parent
WEISS, GRAU, BRAUN, NACHT = (232, 228, 220), (190, 190, 192), (70, 48, 36), (40, 40, 48)
WEIN, STROH = (122, 31, 43), (236, 214, 150)


def muetze(d):
    r(d, 10, 2, 21, 5, WEIN); r(d, 9, 5, 22, 6, dunkler(WEIN)); r(d, 10, 4, 21, 4, GOLD)


def leute():
    figur("g-portier", WEIN, WEISS, hose=(60, 24, 34), alt=True, bart=WEISS, frisur="kranz", laecheln=False, extra=lambda d: (muetze(d), r(d, 15, 16, 16, 23, GOLD), px(d, GOLD, (10, 17), (21, 17)), r(d, 13, 9, 14, 9, HAUT_D), r(d, 17, 9, 18, 9, HAUT_D), r(d, 13, 10, 14, 10, INK), r(d, 17, 10, 18, 10, INK)))
    figur("g-baecker", WS, (50, 38, 32), hose=(206, 212, 218), haut=(222, 168, 120), extra=lambda d: (r(d, 10, 0, 21, 4, WS), r(d, 11, 5, 20, 5, HG), r(d, 11, 17, 20, 24, CREME), px(d, WS, (12, 8), (19, 11), (20, 8)), e(d, 21, 20, 28, 25, (214, 150, 80)), l(d, [(23, 22), (26, 22)], (250, 220, 160))))
    figur("g-pool", TEAL, (40, 32, 30), hose=(50, 110, 130), haut=(206, 150, 104), frisur="locken", extra=lambda d: (l(d, [(26, 28), (26, 3)], HG), e(d, 22, 0, 30, 6, BLAU), e(d, 24, 2, 28, 4, (150, 210, 250))))
    figur("g-bohner", (150, 200, 226), BRAUN, hose=(70, 96, 130), haut=(222, 168, 120), frisur="dutt", extra=lambda d: (l(d, [(23, 23), (28, 27)], GR), r(d, 22, 27, 31, 30, GRAU), r(d, 23, 30, 30, 31, ROT), r(d, 12, 16, 19, 23, (236, 240, 240))))
    figur("g-wache", (44, 56, 92), (120, 70, 50), hose=(34, 40, 62), haut=(222, 168, 120), frisur="dutt", brille=True, extra=lambda d: (r(d, 10, 17, 12, 19, GOLD), r(d, 19, 18, 28, 25, WS), *[px(d, SW, (x, y)) for x in range(20, 28, 2) for y in range(19, 25, 2)], l(d, [(28, 16), (25, 20)], GOLD)))
    figur("g-tito", (60, 70, 60), (40, 32, 30), hose=NACHT, haut=(206, 150, 104), bart=(40, 32, 30), extra=lambda d: (r(d, 5, 5, 26, 6, STROH), r(d, 10, 1, 21, 4, STROH), r(d, 10, 4, 21, 4, WEIN)))


def tiere():
    def igel(d):
        e(d, 3, 10, 25, 26, (112, 82, 56)); r(d, 3, 21, 25, 27, (0, 0, 0, 0)); e(d, 4, 11, 24, 25, (112, 82, 56))
        for x in range(4, 24, 3):
            for y in range(9 + abs(x - 13) // 3, 20, 3):
                px(d, (206, 178, 132), (x, y)); px(d, (74, 52, 36), (x + 1, y + 1))
        p(d, [(20, 16), (30, 22), (20, 25)], (222, 186, 140)); px(d, SW, (30, 22), (29, 22), (24, 19), (24, 20))
        r(d, 8, 25, 10, 27, (150, 110, 76)); r(d, 18, 25, 20, 27, (150, 110, 76))
    ding("t-igel", igel)


def dinge():
    def kiste(d):
        r(d, 3, 9, 28, 27, HOLZ); r(d, 3, 9, 28, 11, dunkler(HOLZ, 1.18)); r(d, 3, 17, 28, 18, HOLZ_D); r(d, 5, 9, 7, 27, HOLZ_D); r(d, 24, 9, 26, 27, HOLZ_D); px(d, GR, (6, 13), (6, 23), (25, 13), (25, 23))
        r(d, 12, 20, 19, 24, CREME); l(d, [(13, 22), (18, 22)], SW)
    ding("d-kiste", kiste)
    ding("d-muetze", lambda d: (r(d, 7, 8, 24, 16, WEIN), r(d, 9, 6, 22, 8, WEIN), r(d, 7, 15, 24, 17, GOLD), p(d, [(4, 18), (27, 18), (22, 22), (9, 22)], dunkler(WEIN, 0.7)), r(d, 14, 10, 17, 13, GOLD)))
    ding("d-broetchen", lambda d: (e(d, 2, 12, 17, 25, (214, 150, 80)), e(d, 13, 9, 29, 24, (226, 168, 92)), l(d, [(5, 17), (13, 16)], (250, 220, 160), 2), l(d, [(17, 13), (25, 17)], (250, 220, 160), 2)))
    ding("d-toupet", lambda d: (e(d, 4, 10, 27, 24, (40, 36, 42)), r(d, 4, 20, 27, 25, (0, 0, 0, 0)), l(d, [(8, 14), (18, 12)], (90, 84, 96)), l(d, [(9, 17), (23, 15)], (90, 84, 96)), p(d, [(22, 17), (29, 22), (21, 20)], (40, 36, 42)), px(d, POOL_H, (9, 24), (16, 26), (24, 25), (16, 23))))
    ding("d-hummus", lambda d: [(r(d, x, 11, x + 8, 26, (230, 200, 140)), r(d, x, 9, x + 8, 11, GRUEN), r(d, x + 1, 16, x + 7, 21, WS), l(d, [(x + 2, 18), (x + 6, 18)], SW)) for x in (5, 18)])
    ding("d-leberwurst", lambda d: (e(d, 4, 10, 28, 22, (178, 110, 96)), r(d, 1, 14, 4, 17, GOLD), r(d, 27, 14, 30, 17, GOLD), l(d, [(8, 13), (21, 12)], (216, 156, 140), 1), r(d, 12, 14, 20, 19, WS), l(d, [(13, 16), (19, 16)], ROT)))
    ding("d-strohhut", lambda d: (e(d, 1, 16, 30, 26, STROH), e(d, 8, 6, 23, 21, dunkler(STROH, 0.93)), r(d, 8, 16, 23, 18, ROT), l(d, [(4, 21), (27, 21)], dunkler(STROH, 0.85))))
    ding("d-ente", lambda d: (e(d, 4, 14, 26, 27, GOLD), e(d, 14, 4, 26, 16, GOLD), p(d, [(3, 13), (10, 17), (5, 21)], GOLD), r(d, 25, 10, 30, 12, ORANGE), r(d, 21, 8, 22, 9, SW), l(d, [(9, 20), (17, 21)], dunkler(GOLD, 0.8))))
    ding("d-zwerg", lambda d: (p(d, [(16, 0), (22, 11), (10, 11)], ROT), r(d, 11, 11, 21, 16, HAUT), px(d, SW, (13, 12), (18, 12)), l(d, [(12, 11), (14, 11)], SW), l(d, [(17, 11), (19, 11)], SW), p(d, [(10, 14), (22, 14), (16, 23)], WS), r(d, 9, 19, 23, 27, BLAU), p(d, [(11, 15), (21, 15), (16, 24)], WS), r(d, 9, 25, 23, 26, HOLZ_D), r(d, 10, 28, 14, 30, SW), r(d, 18, 28, 22, 30, SW), px(d, ROT, (16, 14))))
    ding("d-foto", lambda d: (r(d, 5, 4, 27, 28, WS), r(d, 7, 6, 25, 21, (56, 30, 84)), r(d, 13, 10, 19, 14, HAUT), r(d, 12, 15, 20, 21, (40, 46, 58)), r(d, 12, 8, 20, 10, (60, 60, 64)), px(d, GOLD, (9, 8), (23, 9), (22, 14), (9, 15)), l(d, [(9, 25), (20, 25)], GR)))
    ding("d-fahrschein", lambda d: (r(d, 4, 9, 28, 23, CREME), r(d, 4, 9, 9, 23, ORANGE), e(d, 13, 11, 21, 21, SW), e(d, 15, 13, 19, 19, CREME), l(d, [(23, 12), (26, 12)], GR), l(d, [(23, 15), (26, 15)], GR), l(d, [(23, 18), (26, 18)], GR)))
    ding("d-mondsalz", lambda d: (p(d, [(4, 24), (9, 10), (15, 7), (19, 14), (25, 11), (28, 24)], (226, 236, 246)), p(d, [(9, 10), (15, 7), (14, 23), (8, 24)], WS), p(d, [(19, 14), (25, 11), (28, 24), (20, 24)], (186, 206, 232)), px(d, WS, (23, 5), (27, 7), (5, 6))))

    def automat(d):
        r(d, 6, 1, 25, 29, ROT); r(d, 8, 3, 19, 19, (24, 34, 60)); r(d, 21, 5, 23, 12, HG); px(d, GRUEN, (22, 6)); r(d, 8, 22, 23, 26, SW); r(d, 6, 1, 25, 1, dunkler(ROT, 1.15)); r(d, 7, 30, 9, 31, SW); r(d, 22, 30, 24, 31, SW)
        for i, x in enumerate(range(9, 18, 3)):
            for j, y in enumerate((4, 9, 14)):
                r(d, x, y, x + 1, y + 3, (GOLD, TEAL, ORANGE, WS)[(i + j) % 4])
    ding("automat", automat)


leute(); tiere(); dinge()
if len(sys.argv) > 1:  # Bogen zum Ansehen: python bilder.py <ziel.png>
    alle = sorted(kunst.OUT.glob("*.png")); bogen = Image.new("RGBA", (6 * 140, -(-len(alle) // 6) * 140), (120, 170, 130, 255))
    for i, f in enumerate(alle):
        b = Image.open(f).resize((128, 128), Image.NEAREST); bogen.alpha_composite(b, (i % 6 * 140 + 6, i // 6 * 140 + 6))
    bogen.save(sys.argv[1]); print([f.stem for f in alle])
