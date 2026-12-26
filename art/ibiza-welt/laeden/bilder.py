"""Alle Bilder des Pakets „laeden“ (Souvenirs aus Ibiza-Stadt). Aufruf: python -B art/ibiza-welt/laeden/bilder.py [kontakt.png]
Zeichenhilfen aus ../entdecken/kunst.py (32x32 gezeichnet, 64x64 gespeichert, dunkelgruene Kontur). Nur Dinge, keine Personen, keine Marken."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import *
from PIL import Image

kunst.OUT = Path(__file__).resolve().parent
STROH, WEISS, SCHWARZ, SILBER, TUERKIS, LEDER, LEDER_D, TON, PINK, VIOLETT = (232, 200, 122), (250, 248, 240), (40, 40, 47), (216, 222, 228), (63, 193, 176), (138, 93, 54), (107, 74, 42), (201, 116, 60), (242, 143, 176), (155, 107, 223)
ECHSE, ECHSE_D, PAPIER = (60, 160, 80), (40, 120, 60), (236, 238, 232)


def hut(c, band=ROT, feder=False):
    def f(d):
        e(d, 3, 17, 28, 25, c); e(d, 9, 7, 22, 21, c); r(d, 9, 16, 22, 18, band); e(d, 5, 19, 26, 23, dunkler(c, 0.9)); e(d, 9, 9, 22, 20, c); r(d, 9, 16, 22, 17, band)
        if feder: l(d, [(21, 8), (26, 3)], ROT, 2)
    return f


def kappe(c, schirm=None, zeichen=None):
    def f(d):
        e(d, 7, 8, 24, 24, c); r(d, 7, 17, 24, 24, c); r(d, 5, 20, 26, 23, schirm or dunkler(c)); r(d, 7, 24, 24, 26, (0, 0, 0, 0))
        if zeichen: e(d, 13, 11, 18, 16, zeichen)
    return f


def kranz(d):
    e(d, 5, 9, 26, 24, ECHSE); e(d, 9, 13, 22, 21, (0, 0, 0, 0))
    for x, y, c in ((6, 12, WEISS), (13, 8, PINK), (22, 10, WEISS), (25, 17, GOLD), (20, 22, PINK), (11, 22, WEISS), (5, 18, GOLD)): e(d, x, y, x + 4, y + 4, c)


def brille(c, herz=False):
    def f(d):
        l(d, [(3, 13), (28, 13)], SCHWARZ, 2)
        for x in (5, 17):
            if herz: e(d, x, 12, x + 5, 17, c); e(d, x + 4, 12, x + 9, 17, c); p(d, [(x, 15), (x + 9, 15), (x + 4, 21)], c)
            else: e(d, x, 12, x + 9, 21, c); e(d, x + 2, 14, x + 4, 16, WS)
    return f


def hemd(c, muster=None, zahl=False, spruch=False, lang=False):
    def f(d):
        p(d, [(8, 6), (13, 6), (16, 9), (19, 6), (24, 6), (29, 12), (25, 15), (23, 13), (23, 28 if lang else 26), (9, 28 if lang else 26), (9, 13), (7, 15), (3, 12)], c)
        if muster:
            for i in range(6): e(d, 10 + (i * 5) % 11, 10 + (i * 7) % 13, 13 + (i * 5) % 11, 13 + (i * 7) % 13, muster)
        if zahl: r(d, 13, 14, 14, 22, WS); r(d, 17, 14, 20, 22, WS); r(d, 18, 16, 19, 20, c)
        if spruch:
            for y in (14, 17, 20): l(d, [(12, y), (20 - (y % 3), y)], SW)
    return f


def weste(d):
    p(d, [(9, 5), (14, 5), (16, 12), (18, 5), (23, 5), (25, 26), (17, 26), (16, 16), (15, 26), (7, 26)], LEDER); l(d, [(16, 12), (16, 26)], LEDER_D)
    for y in (18, 22): px(d, GOLD, (14, y), (18, y))


def poncho(d):
    p(d, [(16, 4), (29, 20), (16, 27), (3, 20)], TON); l(d, [(7, 18), (25, 18)], GOLD, 2); l(d, [(10, 14), (22, 14)], WEISS)
    for x in range(5, 28, 3): l(d, [(x, 22), (x, 26)], dunkler(TON))
    e(d, 13, 5, 19, 10, dunkler(TON))


def hose(c, muster=None, weit=False):
    def f(d):
        w = 3 if weit else 0
        p(d, [(9, 4), (23, 4), (25 + w, 27), (18, 27), (16, 12), (14, 27), (7 - w, 27)], c); r(d, 9, 4, 23, 6, dunkler(c))
        if muster:
            for x, y in ((10, 10), (20, 11), (9, 19), (21, 20), (11, 24), (20, 25)): e(d, x, y, x + 3, y + 2, muster)
    return f


def tuch(d):
    p(d, [(5, 8), (27, 6), (25, 24), (7, 26)], TUERKIS)
    for y in (11, 16, 21): l(d, [(8, y), (24, y - 1)], WEISS)
    for x in range(8, 26, 3): l(d, [(x, 25), (x, 28)], TUERKIS)


def schuhe(c, sandale=False):
    def f(d):
        for x in (4, 17):
            e(d, x, 14, x + 11, 24, c); r(d, x, 20, x + 11, 24, STROH if not sandale else dunkler(c))
            if sandale: l(d, [(x + 2, 15), (x + 9, 19)], dunkler(c), 2); l(d, [(x + 9, 15), (x + 2, 19)], dunkler(c), 2)
    return f


def tasche(c, zeichen=None, korb=False):
    def f(d):
        d.arc((9, 3, 22, 18), 180, 360, fill=dunkler(c), width=2); p(d, [(5, 12), (26, 12), (28, 27), (3, 27)], c)
        if korb:
            for y in range(14, 27, 3): l(d, [(4, y), (27, y)], dunkler(c))
        else: r(d, 5, 12, 26, 14, dunkler(c)); r(d, 14, 15, 17, 18, GOLD)
        if zeichen: l(d, [(11, 21), (14, 24), (17, 21), (20, 24)], zeichen, 2)
    return f


def papierschirm(d):
    p(d, [(16, 4), (29, 14), (3, 14)], PINK); l(d, [(16, 4), (10, 14)], WEISS); l(d, [(16, 4), (22, 14)], WEISS); l(d, [(16, 14), (16, 27)], HOLZ, 2); l(d, [(16, 27), (19, 28)], HOLZ, 2)


def blumen(d):
    p(d, [(13, 16), (19, 16), (17, 28), (15, 28)], PAPIER)
    for x, y, c in ((9, 6, ROT), (16, 3, GOLD), (21, 7, PINK), (12, 11, WEISS), (19, 12, ROT)): e(d, x, y, x + 6, y + 6, c); px(d, GOLD, (x + 3, y + 3))
    l(d, [(11, 17), (20, 17)], ECHSE, 2)


def reif(c, stein=None):
    def f(d):
        e(d, 6, 8, 25, 25, c); e(d, 10, 12, 21, 21, (0, 0, 0, 0))
        if stein: e(d, 12, 4, 19, 11, stein); px(d, WS, (14, 6))
    return f


def kette(d):
    d.arc((6, 2, 25, 26), 20, 160, fill=HOLZ_D, width=1)
    for x, y in ((7, 17), (10, 21), (14, 23), (18, 23), (21, 21), (24, 17)): e(d, x - 1, y - 1, x + 2, y + 2, WEISS)
    e(d, 13, 23, 19, 29, PINK)


def echse(c, gross=1.0, boese=False, auge=SW):
    def f(d):
        s = lambda v: int(16 + (v - 16) * gross)
        e(d, s(8), s(12), s(24), s(20), c); e(d, s(20), s(10), s(28), s(17), c); l(d, [(s(8), s(16)), (s(3), s(20)), (s(5), s(25))], c, max(2, int(3 * gross)))
        for x, y in ((11, 20), (20, 20), (11, 11), (19, 10)): l(d, [(s(x), s(y)), (s(x) - 1, s(y) + (3 if y > 15 else -3))], dunkler(c), 2)
        px(d, auge, (s(25), s(12)))
        if boese: l(d, [(s(23), s(10)), (s(27), s(12))], SW)
        else: l(d, [(s(23), s(15)), (s(26), s(15))], dunkler(c, 0.5))
    return f


def ohrringe(d):
    for x in (7, 19):
        l(d, [(x + 3, 3), (x + 3, 8)], SILBER); e(d, x, 8, x + 6, 16, ECHSE); l(d, [(x + 3, 16), (x + 2, 22)], ECHSE, 2); px(d, SW, (x + 2, 10))


def flasche(c, etikett=WEISS, kopf=False):
    def f(d):
        r(d, 14, 3, 17, 9, dunkler(c)); r(d, 13, 2, 18, 4, GOLD); p(d, [(14, 9), (17, 9), (21, 14), (21, 28), (10, 28), (10, 14)], c); r(d, 11, 17, 20, 24, etikett)
        if kopf: e(d, 13, 18, 18, 22, SW); px(d, WS, (14, 19), (17, 19))
        else: l(d, [(13, 20), (18, 20)], ECHSE)
    return f


def tuete(c, inhalt):
    def f(d):
        p(d, [(8, 10), (24, 10), (21, 28), (11, 28)], c)
        for x, y in ((10, 6), (15, 4), (19, 7), (13, 8)): e(d, x, y, x + 5, y + 5, inhalt)
    return f


def kuchen(d):
    p(d, [(4, 24), (28, 24), (22, 12), (10, 12)], (240, 214, 150)); r(d, 4, 22, 28, 26, HOLZ); l(d, [(11, 15), (21, 15)], ECHSE, 2); e(d, 14, 9, 18, 13, ECHSE)


def glas(d):
    r(d, 9, 8, 22, 27, (190, 214, 190)); r(d, 8, 5, 23, 8, GOLD)
    for x, y in ((11, 12), (16, 11), (13, 17), (18, 18), (11, 22), (17, 23)): e(d, x, y, x + 3, y + 3, (60, 90, 40))


def wurst(d):
    l(d, [(7, 23), (24, 8)], (190, 60, 40), 9); e(d, 3, 19, 11, 27, (190, 60, 40)); e(d, 20, 4, 28, 12, (190, 60, 40)); l(d, [(9, 19), (22, 8)], (226, 110, 80), 2); l(d, [(4, 26), (2, 29)], HOLZ, 2); l(d, [(27, 5), (29, 2)], HOLZ, 2)


def brot(d):
    e(d, 4, 10, 28, 26, HOLZ_D); e(d, 6, 11, 26, 22, HOLZ)
    for x in (10, 15, 20): e(d, x, 14, x + 3, 17, (120, 60, 90))


def lutscher(d):
    l(d, [(16, 16), (16, 29)], WEISS, 2); echse(ECHSE, 0.7)(d)


def obst(c):
    def f(d):
        p(d, [(6, 14), (26, 14), (23, 28), (9, 28)], PAPIER)
        for x, y in ((7, 7), (14, 5), (20, 8), (11, 11), (17, 11)): e(d, x, y, x + 7, y + 7, c); px(d, ECHSE, (x + 3, y))
    return f


def melone(d):
    e(d, 3, 7, 28, 26, ECHSE_D)
    for x in (8, 13, 18, 23): d.arc((x - 6, 7, x + 6, 26), 270, 90, fill=ECHSE, width=2)


def fisch(d):
    p(d, [(3, 8), (28, 5), (29, 26), (5, 28)], PAPIER)
    for y in (10, 13): l(d, [(6, y), (14, y - 1)], GR)
    e(d, 8, 13, 24, 23, (120, 160, 190)); p(d, [(23, 18), (29, 13), (29, 23)], (120, 160, 190)); px(d, SW, (11, 17))


def kraeuter(d):
    for x in (11, 15, 19):
        l(d, [(15, 26), (x, 5)], ECHSE_D, 2)
        for y in range(7, 22, 3): l(d, [(x - 3 + (y // 6), y), (x + 3, y - 2)], ECHSE)
    r(d, 12, 21, 18, 23, ROT)


def saeckchen(c, text=SW):
    def f(d):
        p(d, [(10, 10), (22, 10), (26, 27), (6, 27)], c); p(d, [(11, 4), (21, 4), (19, 10), (13, 10)], c); r(d, 11, 9, 21, 11, HOLZ_D); l(d, [(11, 18), (21, 18)], text); l(d, [(13, 21), (19, 21)], text)
    return f


def faecher(d):
    for i, c in enumerate((ROT, WEISS, ROT, WEISS, ROT, WEISS, ROT)): d.pieslice((2, 4, 30, 32), 200 + i * 20, 220 + i * 20, fill=c)
    e(d, 14, 23, 18, 27, HOLZ_D)


def feuerzeug(d):
    r(d, 11, 10, 20, 28, ROT); r(d, 11, 8, 20, 11, SILBER); p(d, [(14, 8), (16, 2), (18, 8)], GOLD); p(d, [(13, 22), (18, 22), (20, 27), (11, 27)], GOLD); e(d, 14, 14, 17, 17, HAUT); l(d, [(15, 17), (15, 22)], SW)


def messer(d):
    r(d, 4, 16, 20, 21, (150, 104, 62)); px(d, GOLD, (6, 18), (18, 18)); p(d, [(19, 16), (29, 9), (27, 14), (20, 21)], SILBER); l(d, [(10, 16), (8, 9), (12, 11)], SILBER, 2)


def fernglas(d):
    for x in (5, 17): r(d, x, 8, x + 9, 24, (200, 160, 70)); e(d, x, 20, x + 9, 27, SW); e(d, x + 2, 22, x + 7, 26, MEER_H); r(d, x + 1, 6, x + 8, 9, SW)
    r(d, 13, 12, 18, 16, HOLZ_D)


def korkenzieher(d):
    e(d, 9, 3, 22, 13, SW); p(d, [(8, 5), (3, 2), (6, 8)], WEISS); p(d, [(23, 5), (28, 2), (25, 8)], WEISS); px(d, WS, (13, 7), (18, 7))
    for y in range(14, 28, 4): l(d, [(13, y), (19, y + 2), (13, y + 4)], SILBER, 2)


def plan(d):
    p(d, [(4, 7), (12, 5), (20, 8), (28, 5), (28, 25), (20, 27), (12, 24), (4, 26)], PAPIER); l(d, [(12, 5), (12, 24)], GR); l(d, [(20, 8), (20, 27)], GR)
    l(d, [(6, 20), (11, 14), (18, 18), (26, 10)], ROT); px(d, ROT, (26, 10), (25, 9), (27, 11), (25, 11), (27, 9))


def magnet(d):
    e(d, 5, 6, 26, 27, WEISS); echse(ECHSE, 0.75)(d)


def schale(d):
    d.pieslice((3, 2, 28, 27), 0, 180, fill=WEISS); r(d, 11, 25, 20, 27, WEISS)
    for x in range(6, 26, 4): e(d, x, 16, x + 3, 19, BLAU)
    l(d, [(4, 15), (27, 15)], BLAU)


def kachel(d):
    r(d, 5, 5, 26, 26, WEISS); r(d, 6, 6, 25, 7, BLAU); r(d, 6, 24, 25, 25, BLAU); r(d, 6, 6, 7, 25, BLAU); r(d, 24, 6, 25, 25, BLAU); l(d, [(12, 10), (20, 10), (14, 22)], BLAU, 3)


def kugel(d):
    r(d, 7, 23, 24, 28, HOLZ_D); e(d, 5, 3, 26, 24, MEER_H); p(d, [(10, 22), (13, 14), (16, 18), (18, 11), (22, 22)], CREME)
    for x, y in ((9, 8), (14, 6), (20, 9), (17, 14), (11, 13), (22, 15)): px(d, WS, (x, y))


def traumfaenger(d):
    e(d, 7, 2, 24, 19, HOLZ); e(d, 9, 4, 22, 17, (0, 0, 0, 0)); l(d, [(9, 10), (22, 10)], WEISS); l(d, [(15, 4), (15, 17)], WEISS); l(d, [(11, 6), (20, 15)], WEISS); l(d, [(20, 6), (11, 15)], WEISS)
    for x, c in ((10, TUERKIS), (15, ROT), (20, TUERKIS)): l(d, [(x, 19), (x, 25)], HOLZ_D); p(d, [(x - 1, 25), (x + 2, 25), (x, 30)], c)


def windspiel(d):
    r(d, 7, 4, 24, 6, HOLZ)
    for i, x in enumerate((9, 13, 17, 21)): l(d, [(x, 6), (x, 14 + i % 2 * 4)], GR); e(d, x - 2, 14 + i % 2 * 4, x + 2, 20 + i % 2 * 4, WEISS); px(d, PINK, (x, 17 + i % 2 * 4))


def ascher(d):
    p(d, [(4, 18), (9, 10), (17, 13), (25, 8), (28, 15), (22, 24), (10, 25)], TON); p(d, [(9, 17), (12, 14), (18, 16), (23, 13), (24, 16), (20, 21), (12, 21)], dunkler(TON, 0.6)); l(d, [(15, 17), (27, 9)], WEISS, 2); px(d, ROT, (27, 9))


def bild(a, b, strich=None):
    def f(d):
        r(d, 3, 5, 28, 26, GOLD); r(d, 5, 7, 26, 24, a)
        if strich: l(d, [(8, 21), (23, 10)], strich, 2)
        else:
            r(d, 5, 17, 26, 24, b)
            for x in (8, 14, 20): p(d, [(x, 17), (x + 2, 12), (x + 4, 17)], WEISS)
    return f


def schiff(d):
    e(d, 2, 9, 26, 24, (200, 226, 232)); r(d, 25, 13, 30, 20, (200, 226, 232)); r(d, 29, 14, 30, 19, HOLZ); p(d, [(8, 19), (20, 19), (18, 22), (10, 22)], HOLZ_D); l(d, [(14, 19), (14, 11)], SW); p(d, [(14, 11), (19, 17), (14, 17)], WEISS)


def esel(d):
    e(d, 8, 14, 24, 24, STROH); r(d, 9, 22, 11, 29, STROH); r(d, 20, 22, 22, 29, STROH); e(d, 19, 8, 28, 17, STROH); p(d, [(21, 8), (22, 2), (24, 8)], STROH); px(d, SW, (25, 11)); l(d, [(8, 16), (5, 20)], HOLZ_D)
    e(d, 17, 5, 29, 9, ROT); r(d, 21, 2, 25, 6, ROT)


def puppe(d):
    e(d, 13, 2, 19, 8, HAUT); r(d, 13, 1, 19, 3, SW); px(d, ROT, (18, 2)); r(d, 13, 8, 19, 14, ROT); p(d, [(13, 14), (19, 14), (26, 28), (6, 28)], ROT)
    for y in (18, 22, 26): l(d, [(16 - (y - 12), y), (16 + (y - 12), y)], SW)
    l(d, [(13, 9), (8, 5)], HAUT, 2); l(d, [(19, 9), (24, 13)], HAUT, 2)


def bes(d):
    r(d, 10, 25, 22, 28, HG); e(d, 9, 12, 23, 26, WEISS); e(d, 10, 3, 22, 14, WEISS); r(d, 11, 1, 21, 4, HG); px(d, SW, (13, 8), (18, 8)); r(d, 15, 11, 17, 14, ROT); l(d, [(11, 11), (21, 11)], GR)


def lampe(d):
    r(d, 8, 24, 24, 28, HOLZ_D); p(d, [(9, 24), (11, 10), (16, 4), (22, 11), (24, 24)], ORANGE); p(d, [(13, 22), (14, 12), (17, 9), (20, 22)], GOLD)


def sandflasche(d):
    r(d, 14, 3, 18, 8, HOLZ); p(d, [(13, 8), (19, 8), (23, 13), (23, 28), (9, 28), (9, 13)], (220, 236, 240)); r(d, 10, 19, 22, 27, SAND); l(d, [(10, 22), (22, 21)], SAND_D); r(d, 11, 13, 21, 17, WEISS)


def dose(d):
    r(d, 9, 6, 22, 27, SILBER); e(d, 9, 3, 22, 9, HG); e(d, 13, 5, 18, 7, GR); r(d, 9, 13, 22, 21, MEER_H); e(d, 12, 14, 19, 20, WEISS)


def karte3d(d):
    p(d, [(4, 9), (27, 6), (28, 23), (5, 26)], MEER_H); p(d, [(4, 18), (27, 15), (28, 23), (5, 26)], MEER); p(d, [(10, 17), (18, 9), (22, 16)], HG); r(d, 22, 8, 25, 11, WEISS)


def kalender(d):
    r(d, 6, 5, 25, 27, WEISS); r(d, 6, 5, 25, 14, ORANGE); e(d, 12, 8, 19, 15, GOLD)
    for y in (17, 20, 23):
        for x in (9, 13, 17, 21): px(d, GR, (x, y), (x + 1, y))
    for x in (10, 21): r(d, x, 3, x + 1, 6, SW)


def thermometer(d):
    r(d, 12, 3, 19, 28, WEISS); r(d, 15, 7, 16, 22, ROT); e(d, 13, 21, 18, 26, ROT); echse(ECHSE, 0.45)(d)


def boerse(d):
    r(d, 5, 9, 26, 24, LEDER); r(d, 5, 9, 26, 13, LEDER_D); e(d, 14, 14, 18, 18, GOLD)
    for x in range(7, 26, 3): px(d, LEDER_D, (x, 22))


def guertel(d):
    d.arc((4, 6, 27, 27), 0, 300, fill=LEDER, width=4); r(d, 20, 13, 29, 21, GOLD); r(d, 22, 15, 27, 19, LEDER)


def seife(d):
    r(d, 6, 12, 25, 24, (190, 170, 220)); r(d, 6, 12, 25, 14, (210, 196, 236)); l(d, [(10, 18), (21, 18)], VIOLETT)
    for x in (12, 16, 20): l(d, [(x, 11), (x - 1, 5)], ECHSE); e(d, x - 2, 3, x + 1, 6, VIOLETT)


def kristall(d):
    p(d, [(16, 3), (23, 11), (20, 27), (12, 27), (9, 11)], (200, 180, 236)); l(d, [(16, 3), (16, 27)], WS); l(d, [(9, 11), (23, 11)], WS); r(d, 20, 20, 28, 26, PAPIER); l(d, [(22, 23), (26, 23)], SW)


def uhr(d):
    r(d, 12, 2, 19, 29, SCHWARZ); e(d, 7, 8, 24, 24, GOLD); e(d, 9, 10, 22, 22, WEISS); l(d, [(15, 16), (15, 11)], SW); l(d, [(15, 16), (19, 18)], SW); px(d, ROT, (15, 16))


def rolle(d):
    e(d, 4, 8, 22, 26, PAPIER); e(d, 9, 13, 17, 21, HOLZ); r(d, 19, 14, 29, 22, PAPIER); l(d, [(21, 17), (27, 17)], ROT); l(d, [(21, 19), (26, 19)], ECHSE)


def pokal(d):
    r(d, 9, 25, 22, 28, HOLZ_D); r(d, 14, 19, 17, 25, GOLD); echse(GOLD, 0.95, auge=ROT)(d)


def regal(d):
    r(d, 3, 6, 28, 8, HOLZ); r(d, 3, 17, 28, 19, HOLZ); r(d, 3, 6, 4, 28, HOLZ_D); r(d, 27, 6, 28, 28, HOLZ_D)
    e(d, 7, 10, 12, 16, MEER_H); r(d, 15, 11, 18, 16, ROT); e(d, 21, 12, 25, 16, ECHSE); r(d, 8, 22, 12, 27, GOLD); e(d, 16, 21, 22, 27, TON)


BILDER = {
    "hut-stroh": hut(STROH), "hut-panama": hut(WEISS, SCHWARZ), "hut-pirat": kappe(SCHWARZ, SCHWARZ, WEISS), "muetze-kapitaen": kappe(WEISS, SCHWARZ, GOLD), "hut-haekel": hut(PINK, WEISS), "kranz": kranz,
    "brille-herz": brille(PINK, True), "brille-pilot": brille(GR), "brille-fake": brille(SCHWARZ),
    "kleid-weiss": hemd(WEISS, HG, lang=True), "hemd-leinen": hemd((247, 243, 232)), "hemd-batik": hemd(VIOLETT, PINK), "trikot": hemd(BLAU, zahl=True), "shirt-spruch": hemd(GOLD, spruch=True), "poncho": poncho, "weste": weste,
    "hose-elefant": hose(VIOLETT, GOLD, True), "hose-leinen": hose(WEISS), "pareo": tuch, "espadrilles": schuhe(STROH), "sandalen": schuhe(LEDER, True),
    "korb": tasche((217, 179, 106), korb=True), "ledertasche": tasche(LEDER_D), "tasche-fake": tasche((201, 162, 74), SCHWARZ), "papierschirm": papierschirm, "blumen": blumen,
    "armreif": reif(SILBER), "kette-muschel": kette, "ring-tuerkis": reif(SILBER, TUERKIS), "ohrring-eidechse": ohrringe,
    "likoer": flasche((120, 150, 60)), "absinth": flasche(ECHSE, WEISS, True), "mandeln": tuete(PAPIER, HOLZ_D), "flao": kuchen, "oliven": glas, "wurst": wurst, "feigenbrot": brot, "lutscher": lutscher,
    "pfirsiche": obst(ORANGE), "melone": melone, "fisch": fisch, "kraeuter": kraeuter, "salz": saeckchen(WEISS, BLAU),
    "faecher": faecher, "feuerzeug": feuerzeug, "messer": messer, "fernglas": fernglas, "korkenzieher": korkenzieher, "stadtplan": plan,
    "eidechse-plastik": echse((120, 220, 90)), "eidechse-blau": echse(BLAU), "eidechse-boese": echse(ECHSE_D, boese=True), "eidechse-riesig": echse(ECHSE, 1.3), "eidechse-recht": echse((96, 170, 96)),
    "magnet": magnet, "schale": schale, "kachel": kachel, "schneekugel": kugel, "traumfaenger": traumfaenger, "windspiel": windspiel, "ascher": ascher,
    "bild-hafen": bild(MEER_H, MEER), "bild-abstrakt": bild(WEISS, WEISS, ROT), "buddelschiff": schiff, "esel": esel, "puppe": puppe, "bes": bes, "salzlampe": lampe, "sandflasche": sandflasche,
    "dosenluft": dose, "wackelkarte": karte3d, "kalender": kalender, "thermometer": thermometer, "portemonnaie": boerse, "guertel": guertel, "seife": seife, "kristall": kristall,
    "uhr-fake": uhr, "aufkleber": rolle, "pokal": pokal, "regal": regal,
}

if __name__ == "__main__":
    for name, fn in BILDER.items(): ding(name, fn)
    print(f"laeden: {len(BILDER)} Bilder")
    if len(sys.argv) > 1:      # Kontaktbogen zum Ansehen
        n = len(BILDER); cols = 12; sheet = Image.new("RGBA", (cols * 68, ((n + cols - 1) // cols) * 68), (236, 226, 200, 255))
        for i, name in enumerate(BILDER): sheet.alpha_composite(Image.open(kunst.OUT / f"{name}.png"), ((i % cols) * 68 + 2, (i // cols) * 68 + 2))
        sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(sys.argv[1])
