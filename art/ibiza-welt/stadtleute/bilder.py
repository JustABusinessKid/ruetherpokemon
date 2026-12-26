"""Alle Bilder des Pakets „stadtleute“. Aufruf: python art/ibiza-welt/stadtleute/bilder.py (Zeichenhilfen aus ../entdecken/kunst.py).
Nur Dinge, Kulisse und erfundene Gestalten; kein Bild einer echten Person (die Karikatur entsteht zur Laufzeit aus dem Pixelgesicht)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = Path(__file__).resolve().parent
SILBER, SILBER_D, STEIN, LADEN = (196, 204, 212), (140, 150, 162), (226, 214, 190), (70, 130, 110)


def gestalten():
    def katz(d):
        c, dk = (206, 150, 90), (150, 100, 56)
        e(d, 6, 14, 24, 28, c); r(d, 15, 8, 25, 17, c); p(d, [(15, 9), (15, 4), (19, 8)], c); p(d, [(25, 9), (25, 4), (21, 8)], c); l(d, [(7, 24), (3, 20), (4, 15)], c, 2)
        px(d, (90, 170, 100), (18, 12), (22, 12)); px(d, SW, (20, 14)); l(d, [(19, 15), (21, 15)], dk); l(d, [(9, 18), (12, 17)], dk); l(d, [(10, 22), (14, 21)], dk); r(d, 12, 27, 14, 28, WS); r(d, 19, 27, 21, 28, WS)
    ding("katze", katz)

    def wagen(d):
        e(d, 6, 24, 12, 30, SW); e(d, 20, 24, 26, 30, SW); e(d, 8, 26, 10, 28, HG); e(d, 22, 26, 24, 28, HG)
        p(d, [(5, 14), (24, 14), (22, 24), (8, 24)], BLAU); p(d, [(14, 6), (24, 6), (24, 14), (12, 14)], dunkler(BLAU, 0.8)); l(d, [(24, 14), (29, 8)], SW, 1); r(d, 8, 12, 13, 14, HAUT); px(d, SW, (9, 13), (11, 13))
    ding("kinderwagen", wagen)

    def moped(d):
        e(d, 2, 21, 11, 30, SW); e(d, 20, 21, 29, 30, SW); e(d, 5, 24, 8, 27, HG); e(d, 23, 24, 26, 27, HG)
        r(d, 7, 19, 24, 23, ROT); p(d, [(21, 12), (25, 12), (27, 22), (22, 22)], ROT); l(d, [(23, 11), (27, 9)], SW, 1)
        r(d, 11, 8, 17, 18, (60, 110, 90)); r(d, 12, 3, 17, 8, HAUT); r(d, 11, 1, 18, 4, (40, 46, 58)); px(d, SW, (16, 6)); r(d, 16, 11, 23, 12, HAUT); r(d, 11, 18, 15, 23, (40, 50, 70))
        r(d, 2, 13, 10, 19, (214, 178, 120)); r(d, 2, 15, 10, 15, dunkler((214, 178, 120))); px(d, GR, (0, 22), (1, 20), (0, 18))
    ding("moped", moped)

    def statue(d):
        r(d, 9, 26, 22, 30, HOLZ); r(d, 9, 26, 22, 26, HOLZ_D)
        r(d, 12, 19, 14, 26, SILBER_D); r(d, 17, 19, 19, 26, SILBER_D); r(d, 10, 10, 21, 20, SILBER); r(d, 7, 10, 9, 15, SILBER); r(d, 22, 8, 24, 12, SILBER); r(d, 22, 5, 24, 8, SILBER)
        r(d, 12, 2, 19, 9, SILBER); r(d, 11, 1, 20, 3, SILBER_D); r(d, 9, 3, 22, 3, SILBER_D); px(d, SW, (14, 5), (17, 5)); r(d, 14, 7, 17, 7, SILBER_D); px(d, WS, (13, 3), (11, 12), (18, 13))
    ding("statue", statue)

    def kehr(d):
        r(d, 3, 10, 28, 24, ORANGE); r(d, 17, 5, 28, 12, ORANGE); r(d, 19, 6, 26, 10, (170, 220, 240)); r(d, 3, 22, 28, 24, dunkler(ORANGE)); r(d, 5, 12, 14, 18, WS); l(d, [(6, 14), (13, 14)], GR); l(d, [(6, 16), (13, 16)], GR)
        e(d, 5, 23, 11, 29, SW); e(d, 20, 23, 26, 29, SW); e(d, 0, 25, 6, 31, GR); e(d, 26, 25, 31, 30, GR); px(d, GOLD, (22, 3), (23, 3)); r(d, 22, 4, 23, 5, GOLD); px(d, POOL_H, (1, 22), (0, 20), (30, 23))
    ding("kehrmaschine", kehr)


def fenster():
    def auf(d):
        r(d, 4, 3, 27, 28, STEIN); r(d, 7, 6, 24, 24, (60, 50, 60)); r(d, 3, 5, 6, 25, LADEN); r(d, 25, 5, 28, 25, LADEN)
        for y in range(7, 25, 3):
            l(d, [(3, y), (6, y)], dunkler(LADEN)); l(d, [(25, y), (28, y)], dunkler(LADEN))
        r(d, 11, 12, 20, 24, (60, 60, 70)); r(d, 12, 8, 19, 15, HAUT); r(d, 11, 6, 20, 9, (236, 232, 226)); r(d, 14, 4, 17, 6, (236, 232, 226)); px(d, SW, (14, 11), (17, 11)); r(d, 14, 13, 17, 13, (150, 60, 50))
        r(d, 7, 21, 24, 24, ROT); r(d, 7, 21, 24, 21, dunkler(ROT, 1.15)); r(d, 9, 18, 13, 21, HAUT); r(d, 18, 18, 22, 21, HAUT); r(d, 5, 25, 26, 26, dunkler(STEIN, 0.85)); px(d, ROSA, (8, 27), (10, 26)); px(d, GRUEN, (9, 27))
    ding("fenster", auf)

    def zu(d):
        r(d, 4, 3, 27, 28, STEIN); r(d, 7, 6, 15, 24, LADEN); r(d, 16, 6, 24, 24, LADEN); r(d, 15, 6, 16, 24, dunkler(LADEN, 0.7))
        for y in range(8, 24, 2):
            l(d, [(8, y), (14, y)], dunkler(LADEN)); l(d, [(17, y), (23, y)], dunkler(LADEN))
        r(d, 5, 25, 26, 26, dunkler(STEIN, 0.85))
    ding("fenster-zu", zu)


def dinge():
    ding("d-futter", lambda d: (p(d, [(8, 8), (24, 8), (27, 28), (5, 28)], (150, 110, 76)), r(d, 10, 5, 22, 8, (120, 82, 48)), l(d, [(11, 9), (21, 9)], CREME), r(d, 11, 15, 21, 22, CREME), katze(d, 16, 22, ORANGE)))
    ding("d-kappe", lambda d: (e(d, 6, 8, 26, 24, GOLD), r(d, 6, 17, 26, 24, (0, 0, 0, 0)), r(d, 6, 16, 26, 18, dunkler(GOLD, 0.85)), p(d, [(3, 18), (17, 18), (14, 22), (2, 21)], dunkler(GOLD, 0.7)), e(d, 13, 10, 19, 15, ORANGE), px(d, WS, (16, 7))))
    ding("d-aufkleber", lambda d: (e(d, 4, 4, 28, 28, WS), e(d, 6, 6, 26, 26, BLAU), l(d, [(12, 11), (20, 11), (15, 22)], WS, 2), px(d, GOLD, (8, 16), (24, 16))))
    ding("d-lunch", lambda d: (r(d, 5, 10, 27, 27, CREME), p(d, [(5, 10), (16, 4), (27, 10)], dunkler(CREME, 0.9)), l(d, [(16, 13), (16, 21)], BLAU, 1), l(d, [(12, 15), (20, 15)], BLAU), e(d, 12, 19, 20, 24, (0, 0, 0, 0)), l(d, [(12, 21), (16, 24), (20, 21)], BLAU), e(d, 21, 20, 28, 27, ROT), px(d, GRUEN, (24, 19))))
    ding("d-fuehrer", lambda d: (r(d, 6, 4, 25, 28, TEAL), r(d, 6, 4, 9, 28, dunkler(TEAL)), r(d, 12, 8, 22, 14, WS), l(d, [(13, 10), (21, 10)], SW), l(d, [(13, 12), (18, 12)], SW), e(d, 13, 17, 21, 25, GOLD), px(d, CREME, (26, 9), (26, 15), (26, 22)), l(d, [(22, 3), (24, 8)], ROT, 2)))
    ding("d-ballon", lambda d: (e(d, 8, 2, 24, 20, ROT), px(d, WS, (12, 6), (13, 6), (12, 7)), p(d, [(15, 20), (17, 20), (16, 22)], dunkler(ROT)), l(d, [(16, 22), (14, 26), (17, 29)], GR)))
    ding("d-rose", lambda d: (l(d, [(16, 14), (15, 30)], GRUEN, 2), p(d, [(15, 22), (9, 19), (12, 24)], GRUEN), e(d, 10, 3, 22, 15, ROT), e(d, 13, 6, 19, 12, dunkler(ROT)), px(d, dunkler(ROT, 0.6), (16, 9)), p(d, [(10, 12), (13, 16), (16, 13)], dunkler(ROT, 0.85))))
    ding("d-karikatur", lambda d: (r(d, 5, 2, 26, 29, CREME), e(d, 10, 5, 21, 18, HAUT), e(d, 8, 12, 23, 22, HAUT), e(d, 13, 13, 18, 18, HAUT_D), px(d, SW, (13, 10), (18, 10)), l(d, [(11, 19), (16, 21), (20, 19)], (150, 60, 50)), r(d, 10, 4, 21, 6, HOLZ_D), l(d, [(16, 23), (16, 27)], SW), l(d, [(13, 25), (19, 25)], SW), l(d, [(19, 27), (23, 27)], GR)))
    ding("d-zopf", lambda d: (l(d, [(14, 2), (18, 8), (13, 14), (18, 20), (14, 27)], HOLZ_D, 3), px(d, ROT, (16, 5)), px(d, GOLD, (15, 11)), px(d, TEAL, (16, 17)), px(d, ROSA, (16, 23)), e(d, 12, 26, 17, 30, GOLD)))
    ding("d-ware", lambda d: (e(d, 4, 10, 28, 28, (60, 70, 96)), p(d, [(16, 4), (10, 12), (22, 12)], (60, 70, 96)), l(d, [(12, 5), (16, 9), (20, 5)], CREME), r(d, 17, 13, 25, 15, SW), r(d, 8, 17, 12, 20, SW), r(d, 14, 17, 18, 20, SW), l(d, [(12, 18), (14, 18)], SW), px(d, GOLD, (23, 22))))
    ding("d-brille", lambda d: (r(d, 3, 12, 13, 19, SW), r(d, 18, 12, 28, 19, SW), l(d, [(13, 14), (18, 14)], SW), l(d, [(3, 13), (1, 10)], SW), l(d, [(28, 13), (30, 10)], SW), px(d, HG, (5, 14), (20, 14)), r(d, 20, 21, 27, 24, WS), l(d, [(21, 22), (26, 22)], ROT)))
    ding("d-faecher", lambda d: (p(d, [(16, 28), (2, 12), (8, 5), (16, 3), (24, 5), (30, 12)], ROT), *[l(d, [(16, 28), (x, y)], GOLD) for x, y in ((4, 11), (9, 6), (16, 4), (23, 6), (28, 11))], e(d, 14, 26, 18, 30, HOLZ_D)))
    # Kleidung am Kopf: Das Gesicht in der Mitte bleibt frei, der Zopf hängt an der Seite
    im, d = new()
    l(d, [(28, 9), (30, 13), (28, 17), (30, 21), (28, 25)], HOLZ_D, 2); px(d, ROT, (29, 11)); px(d, GOLD, (29, 15)); px(d, TEAL, (29, 19)); px(d, ROSA, (29, 23)); e(d, 27, 25, 30, 28, GOLD)
    finish(im, "k-zopf")


if __name__ == "__main__":
    gestalten(); fenster(); dinge()
    print("fertig:", len(list(kunst.OUT.glob("*.png"))), "Bilder")
