"""Alle Bilder des Pakets „nacht“. Aufruf: python art/park/nacht/bilder.py (Zeichenhilfen aus art/ibiza-welt/entdecken/kunst.py)."""
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parents[1] / "ibiza-welt" / "entdecken"))
import kunst
from kunst import *

kunst.OUT = HIER
FUCHS, FUCHS_D, WEISS, NACHT = (214, 104, 44), (166, 70, 32), (240, 236, 226), (40, 40, 48)


def fuchs(d):
    p(d, [(1, 15), (7, 13), (11, 18), (9, 23), (3, 22)], FUCHS); p(d, [(1, 15), (4, 14), (5, 18), (2, 19)], WEISS)  # Schwanz mit weißer Spitze
    e(d, 8, 14, 23, 23, FUCHS); r(d, 10, 21, 21, 23, FUCHS_D)
    for x in (10, 13, 18, 21): r(d, x, 23, x + 1, 28, NACHT)
    p(d, [(18, 8), (20, 3), (22, 8)], FUCHS); p(d, [(24, 8), (27, 3), (28, 9)], FUCHS); px(d, NACHT, (20, 5), (27, 5))
    e(d, 18, 7, 28, 17, FUCHS); p(d, [(19, 13), (27, 13), (25, 18), (22, 18)], WEISS); p(d, [(24, 14), (31, 16), (24, 18)], WEISS); px(d, SW, (30, 16), (31, 16), (22, 11), (26, 11), (22, 12), (26, 12)); r(d, 19, 17, 23, 20, WEISS)


def eule(d):
    r(d, 13, 24, 18, 31, HOLZ_D); r(d, 11, 23, 20, 25, HOLZ)
    e(d, 9, 5, 22, 24, (126, 96, 66)); e(d, 11, 12, 20, 24, (196, 168, 124)); p(d, [(9, 9), (9, 3), (14, 6)], (126, 96, 66)); p(d, [(22, 9), (22, 3), (17, 6)], (126, 96, 66))
    for y in (15, 18, 21): px(d, (126, 96, 66), (13, y), (16, y), (18, y + 1))
    e(d, 9, 7, 15, 13, WEISS); e(d, 16, 7, 22, 13, WEISS); e(d, 11, 9, 14, 12, GOLD); e(d, 17, 9, 20, 12, GOLD); r(d, 12, 10, 13, 11, SW); r(d, 18, 10, 19, 11, SW); p(d, [(15, 12), (17, 12), (16, 15)], ORANGE); px(d, ORANGE, (13, 24), (14, 24), (17, 24), (18, 24))


def fleder(d):  # kopfüber am Balken
    r(d, 2, 3, 29, 6, HOLZ_D); r(d, 2, 3, 29, 3, HOLZ)
    for x, h in ((7, 13), (15, 16), (23, 12)):
        r(d, x - 1, 7, x - 1, 8, SW); r(d, x + 1, 7, x + 1, 8, SW); p(d, [(x - 3, 9), (x + 3, 9), (x + 2, 9 + h - 4), (x, 9 + h), (x - 2, 9 + h - 4)], (74, 56, 64)); l(d, [(x, 10), (x, 9 + h - 3)], (110, 84, 92)); px(d, GOLD, (x - 1, 9 + h - 2), (x + 1, 9 + h - 2))


def ballon(d):
    l(d, [(16, 19), (15, 24), (17, 31)], HG); e(d, 8, 1, 24, 18, ROT); p(d, [(14, 18), (18, 18), (17, 21), (15, 21)], dunkler(ROT)); e(d, 11, 4, 15, 9, (250, 160, 140))


def rad(d):
    r(d, 14, 14, 17, 31, GR); r(d, 11, 28, 20, 31, dunkler(GR)); e(d, 4, 2, 27, 25, ROT); e(d, 8, 6, 23, 21, (0, 0, 0, 0)); r(d, 14, 3, 17, 24, ROT); r(d, 5, 12, 26, 15, ROT); e(d, 12, 10, 19, 17, dunkler(ROT)); px(d, WS, (14, 12), (8, 6), (22, 6))


def scheibe(d):
    r(d, 4, 3, 27, 29, HOLZ_D); r(d, 6, 5, 25, 27, (120, 160, 196)); r(d, 15, 5, 16, 27, HOLZ_D); r(d, 6, 15, 25, 16, HOLZ_D)
    for x, y in ((8, 26), (20, 25), (11, 12), (23, 11)):
        l(d, [(x, y), (x, y - 6)], WS); l(d, [(x - 2, y - 3), (x, y - 1), (x + 2, y - 3)], WS); l(d, [(x - 1, y - 6), (x, y - 5), (x + 1, y - 6)], WS)


def zug(d):
    r(d, 1, 26, 30, 27, GR); r(d, 3, 28, 5, 29, HOLZ_D); r(d, 13, 28, 15, 29, HOLZ_D); r(d, 24, 28, 26, 29, HOLZ_D)
    r(d, 2, 14, 13, 23, GRUEN); r(d, 2, 9, 6, 14, GRUEN); r(d, 3, 10, 5, 12, GOLD); r(d, 10, 9, 12, 14, SW); r(d, 1, 8, 7, 9, SW); e(d, 3, 21, 7, 26, SW); e(d, 9, 21, 13, 26, SW)
    r(d, 16, 18, 29, 23, ROT); r(d, 17, 15, 28, 18, HOLZ); r(d, 21, 12, 25, 15, GOLD); e(d, 17, 21, 21, 26, SW); e(d, 25, 21, 29, 26, SW)


def pult(d):
    r(d, 5, 12, 26, 29, (74, 84, 94)); r(d, 5, 12, 26, 13, (120, 132, 144)); r(d, 8, 16, 14, 21, SW); r(d, 9, 17, 13, 17, GRUEN); r(d, 9, 19, 11, 19, GRUEN); e(d, 18, 16, 23, 21, ROT); r(d, 8, 24, 23, 25, (50, 58, 66)); px(d, GOLD, (10, 27), (14, 27), (18, 27), (22, 27))


ding("fuchs", fuchs); ding("eule", eule); ding("fleder", fleder); ding("ballon", ballon); ding("rad", rad); ding("scheibe", scheibe); ding("zug", zug); ding("pult", pult)


def kegel(d):  # Übung: steht neben jedem, der einen Gast spielt
    r(d, 5, 27, 26, 30, SW); p(d, [(9, 27), (22, 27), (18, 4), (13, 4)], ORANGE); p(d, [(11, 18), (20, 18), (19, 12), (12, 12)], WS); r(d, 14, 3, 17, 4, SW)


def koffer(d):  # Ennos Drohnenkoffer: offener Deckel, zwei Akkus, einer lädt
    r(d, 3, 6, 28, 16, (40, 44, 52)); r(d, 5, 8, 26, 15, (74, 84, 94)); r(d, 8, 10, 23, 13, SW); px(d, GRUEN, *[(x, 11) for x in range(9, 18)])
    r(d, 2, 17, 29, 28, (50, 58, 66)); r(d, 4, 19, 27, 26, (28, 32, 38))
    for x, f in ((6, GRUEN), (17, GOLD)): r(d, x, 20, x + 8, 25, (112, 122, 134)); r(d, x + 2, 21, x + 6, 22, f)


ding("kegel", kegel); ding("koffer", koffer)
ding("d-feder", lambda d: (p(d, [(6, 27), (12, 10), (24, 3), (25, 12), (14, 24)], (196, 168, 124)), l(d, [(5, 28), (22, 6)], WS), *[l(d, [(12 + i * 3, 21 - i * 4), (19 + i * 2, 17 - i * 4)], (126, 96, 66)) for i in range(3)]))
ding("d-stirnlampe", lambda d: (r(d, 3, 14, 28, 18, (50, 58, 66)), e(d, 10, 9, 21, 22, HG), e(d, 12, 11, 19, 20, (255, 240, 180)), px(d, WS, (14, 13), (15, 13), (14, 14))))
ding("d-schraube", lambda d: (p(d, [(9, 5), (16, 2), (23, 5), (23, 10), (16, 13), (9, 10)], GOLD), r(d, 14, 12, 18, 28, dunkler(GOLD, 0.85)), *[l(d, [(13, y), (19, y - 2)], dunkler(GOLD, 0.6)) for y in (17, 20, 23, 26)]))
