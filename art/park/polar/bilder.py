"""Alle Bilder des Pakets „polar“ (Personal, Gäste, Tiere, Dinge und Fotomotive der Polarlichterwelt). Aufruf: python -B art/park/polar/bilder.py [kontakt.png]
Zeichenhilfen aus ../../ibiza-welt/entdecken/kunst.py (32x32 gezeichnet, 64x64 gespeichert). Nur erfundene Leute, keine Marken."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "ibiza-welt" / "entdecken"))
import kunst
from kunst import *
from PIL import Image

kunst.OUT = Path(__file__).resolve().parent
FELL, FELL_D, SCHNEE, SCHNEE_D, EIS, EIS_D, EIS_T = (236, 232, 220), (200, 192, 176), (240, 246, 252), (204, 220, 236), (176, 222, 242), (112, 176, 214), (58, 104, 150)
NACHT, NACHT_H, A_G, A_B, A_V, KAKAO, SEIL = (14, 22, 50), (26, 40, 80), (96, 240, 170), (84, 176, 240), (160, 104, 236), (110, 66, 40), (236, 200, 90)


# ---------- Leute ----------
def strick(c, muster):  # Strickpullover: gemustertes Band über der Brust, Kragen
    def f(d):
        r(d, 9, 17, 22, 19, muster)
        for x in range(9, 23, 2): px(d, c, (x, 18)); px(d, muster, (x, 16), (x + 1, 20))
        r(d, 12, 15, 19, 15, dunkler(c))
    return f


def pelz(c=FELL):  # Kapuze mit Fellrand um das Gesicht
    def f(d):
        for x, y in ((9, 6), (9, 9), (9, 12), (11, 3), (14, 2), (17, 2), (20, 4), (21, 7), (21, 10), (21, 12), (11, 14), (19, 14)): e(d, x, y, x + 2, y + 2, c)
    return f


def alle(*fs):
    def f(d):
        for g in fs: g(d)
    return f


def muetze(c, bund, bommel=None):
    def f(d):
        r(d, 11, 2, 20, 6, c); r(d, 10, 5, 21, 7, bund)
        if bommel: e(d, 14, 0, 17, 3, bommel)
    return f


def tut(fn): return lambda d: fn(d)


def helm(c):
    def f(d): e(d, 9, 1, 22, 10, c); r(d, 9, 6, 22, 7, dunkler(c)); r(d, 14, 3, 17, 4, WS); r(d, 9, 8, 22, 10, (0, 0, 0, 0)); r(d, 11, 8, 20, 10, HAUT); px(d, INK, (13, 9), (13, 10), (18, 9), (18, 10))
    return f


def gurt(c):  # Klettergurt und Seil über der Schulter
    def f(d): r(d, 9, 21, 22, 22, c); r(d, 11, 23, 12, 26, c); r(d, 19, 23, 20, 26, c); l(d, [(9, 15), (18, 21)], SEIL, 2); e(d, 14, 20, 17, 23, GR)
    return f


figur("runa", (70, 120, 176), (232, 204, 130), frisur="zopf", extra=alle(strick((70, 120, 176), WS), muetze((176, 52, 52), WS, WS)))
figur("bruna", (214, 128, 60), (120, 76, 44), frisur="locken", extra=alle(strick((214, 128, 60), CREME), tut(lambda d: (r(d, 11, 20, 20, 27, WS), r(d, 13, 22, 18, 24, CREME)))))
figur("ole", (150, 44, 40), (196, 196, 200), haut=(236, 186, 146), alt=True, bart=(206, 206, 210), extra=alle(muetze((70, 74, 84), (50, 54, 62)), tut(lambda d: (r(d, 12, 12, 19, 15, (206, 206, 210)), r(d, 14, 12, 17, 12, (150, 60, 50)), r(d, 15, 16, 16, 24, SEIL), l(d, [(25, 24), (28, 12)], HOLZ), e(d, 27, 9, 29, 12, ORANGE)))))
figur("lauritz", (34, 58, 104), (60, 44, 34), extra=alle(tut(lambda d: (r(d, 9, 1, 22, 7, FELL_D), r(d, 9, 5, 11, 12, FELL_D), r(d, 20, 5, 22, 12, FELL_D), r(d, 13, 2, 18, 5, (34, 58, 104)), px(d, GOLD, (15, 3), (16, 3)), r(d, 15, 16, 16, 23, GOLD), r(d, 9, 16, 11, 16, GOLD), r(d, 20, 16, 22, 16, GOLD)))))
figur("sturla", (232, 120, 40), (150, 140, 130), alt=True, haut=(232, 180, 140), extra=alle(helm(WS), tut(lambda d: (r(d, 12, 12, 19, 14, (176, 168, 160)), r(d, 14, 12, 17, 12, (150, 60, 50)))), gurt((60, 60, 70))))
figur("ylva", (50, 160, 160), (190, 80, 40), frisur="zopf", extra=alle(helm(GOLD), gurt((60, 60, 70))))
figur("edda", (222, 236, 246), (70, 60, 60), brille=True, extra=alle(pelz(), tut(lambda d: (r(d, 9, 20, 22, 20, EIS_D), r(d, 12, 17, 14, 18, ROT)))))
figur("nils", (240, 190, 50), (90, 60, 40), frisur="locken", extra=tut(lambda d: (r(d, 9, 20, 22, 20, (60, 70, 90)), r(d, 15, 15, 16, 24, (60, 70, 90)), r(d, 21, 12, 22, 14, SW), r(d, 9, 6, 10, 10, SW), r(d, 21, 6, 22, 10, SW), r(d, 11, 3, 20, 3, SW))))
# Gäste
figur("frierer-1", (240, 110, 90), (110, 70, 40), hose=HAUT, extra=tut(lambda d: (px(d, GOLD, (11, 17), (14, 20), (19, 18), (21, 22), (12, 23)), r(d, 14, 12, 17, 12, (90, 110, 190)), r(d, 11, 24, 20, 25, (60, 160, 120)))), laecheln=False)
figur("frierer-2", (240, 200, 90), (230, 190, 110), hose=HAUT, frisur="lang", extra=tut(lambda d: (r(d, 14, 13, 17, 13, (90, 110, 190)), r(d, 10, 15, 21, 17, (60, 160, 120)), r(d, 11, 24, 20, 25, (240, 110, 90)))), laecheln=False)
figur("spurenkind", (220, 70, 90), (220, 70, 90), hose=(220, 70, 90), klein=True, frisur="keine", extra=tut(lambda d: (r(d, 10, 6, 21, 9, (220, 70, 90)), e(d, 14, 3, 17, 6, WS), r(d, 10, 9, 21, 9, WS), r(d, 24, 18, 29, 19, HOLZ), e(d, 26, 13, 31, 18, GR), e(d, 27, 14, 30, 17, EIS))))
figur("fotografin", (90, 100, 80), (50, 40, 40), frisur="dutt", extra=tut(lambda d: (r(d, 12, 17, 20, 22, SW), e(d, 14, 17, 18, 21, EIS_D), r(d, 13, 16, 15, 16, GR), l(d, [(10, 15), (12, 18)], HOLZ_D))))


def husky(d):
    r(d, 8, 15, 23, 22, (110, 118, 132)); r(d, 9, 20, 22, 23, WS)
    for x in (8, 12, 18, 22): r(d, x, 22, x + 1, 27, WS)
    e(d, 18, 7, 28, 17, (110, 118, 132)); r(d, 21, 11, 27, 16, WS); p(d, [(19, 9), (20, 3), (23, 8)], (80, 86, 100)); p(d, [(24, 8), (27, 3), (28, 9)], (80, 86, 100))
    px(d, (90, 190, 250), (22, 11), (26, 11)); r(d, 23, 13, 25, 14, SW); px(d, ROT, (24, 16), (24, 17))
    e(d, 3, 8, 9, 15, (110, 118, 132)); e(d, 4, 10, 8, 16, WS); r(d, 18, 17, 24, 18, ROT)


def fuchs(d):
    r(d, 9, 18, 21, 23, SCHNEE); e(d, 1, 14, 11, 21, SCHNEE); e(d, 1, 15, 6, 20, WS)
    for x in (10, 13, 18, 21): r(d, x, 23, x, 27, SCHNEE_D)
    e(d, 18, 11, 27, 20, SCHNEE); p(d, [(19, 12), (20, 7), (23, 12)], SCHNEE); p(d, [(24, 12), (26, 7), (27, 13)], SCHNEE); p(d, [(25, 15), (30, 18), (25, 19)], SCHNEE); px(d, SW, (24, 15), (30, 18)); r(d, 9, 22, 21, 23, SCHNEE_D)


ding("husky", husky); ding("fuchs", fuchs)


# ---------- Dinge ----------
def umhang(d, c=(56, 88, 150)):  # getragen: Mitte frei für das Gesicht (Gesicht um 16/17.5, Halbmesser 12)
    e(d, 0, 1, 31, 33, c); e(d, 2, 3, 29, 31, FELL)
    for i in range(0, 32, 3): px(d, FELL_D, (i, 4 + abs(16 - i) // 3))
    r(d, 1, 27, 30, 31, c); r(d, 0, 27, 31, 27, FELL); r(d, 15, 28, 16, 31, GOLD)
    e(d, 4, 5, 27, 29, (0, 0, 0, 0))


def umhang_ding(d): p(d, [(10, 6), (21, 6), (28, 28), (3, 28)], (56, 88, 150)); r(d, 9, 5, 22, 9, FELL); r(d, 3, 26, 28, 28, FELL); r(d, 15, 10, 16, 25, GOLD); l(d, [(9, 12), (6, 25)], (40, 66, 120)); l(d, [(22, 12), (25, 25)], (40, 66, 120))


def becher(c, sahne=True):
    def f(d):
        r(d, 8, 12, 22, 28, c); r(d, 9, 26, 21, 29, dunkler(c)); r(d, 22, 15, 26, 17, c); r(d, 25, 17, 26, 22, c); r(d, 22, 22, 26, 23, c); r(d, 9, 12, 21, 14, KAKAO)
        if sahne: e(d, 9, 7, 16, 14, WS); e(d, 14, 6, 21, 14, WS); px(d, KAKAO, (12, 9), (16, 8), (18, 11), (14, 11))
        r(d, 11, 18, 18, 19, WS); px(d, WS, (12, 21), (15, 21), (18, 21))
    return f


ding("umhang", umhang_ding)
im, d = new(); umhang(d); save(im, "umhang-an"); im, d = new(); umhang(d, (240, 190, 50)); save(im, "jacke-an")
ding("jacke", tut(lambda d: (r(d, 9, 9, 22, 27, (240, 190, 50)), p(d, [(9, 9), (3, 13), (5, 23), (9, 21)], (240, 190, 50)), p(d, [(22, 9), (28, 13), (26, 23), (22, 21)], (240, 190, 50)), e(d, 9, 3, 22, 13, FELL), e(d, 12, 6, 19, 13, (90, 66, 40)), r(d, 15, 13, 16, 27, (60, 70, 90)), r(d, 9, 18, 22, 19, (60, 70, 90)))))
ding("schoko", becher((176, 60, 60))); ding("schoko-gross", becher((60, 100, 160))); ding("schoko-schuss", becher((90, 60, 120)))
ding("punsch", becher((60, 130, 90), False))
ding("waffel", tut(lambda d: (e(d, 4, 6, 27, 28, GOLD), [l(d, [(x, 8), (x, 26)], dunkler(GOLD, .8)) for x in (9, 14, 19, 24)], [l(d, [(6, y), (25, y)], dunkler(GOLD, .8)) for y in (11, 16, 21)], e(d, 12, 10, 19, 17, ROT), px(d, WS, (8, 20), (20, 9), (22, 22), (10, 12)))))
ding("bohrkern", tut(lambda d: (r(d, 11, 2, 20, 29, EIS), r(d, 11, 2, 13, 29, SCHNEE), [r(d, 11, y, 20, y, EIS_D) for y in (6, 9, 15, 18, 25)], r(d, 11, 11, 20, 13, (90, 90, 96)), r(d, 11, 21, 20, 22, EIS_T), px(d, WS, (17, 7), (18, 16), (16, 27)))))
ding("ausweis", tut(lambda d: (r(d, 4, 8, 27, 25, WS), r(d, 4, 8, 27, 11, EIS_T), r(d, 7, 14, 13, 21, EIS), e(d, 8, 14, 12, 18, HAUT), r(d, 16, 14, 25, 14, GR), r(d, 16, 17, 23, 17, GR), r(d, 16, 20, 25, 22, A_G))))
ding("steigeisen", tut(lambda d: (r(d, 6, 14, 25, 17, ORANGE), [p(d, [(x, 18), (x + 3, 18), (x + 1, 25)], GR) for x in (7, 12, 17, 22)], p(d, [(25, 15), (30, 19), (25, 18)], GR), r(d, 9, 9, 12, 13, SW), r(d, 19, 9, 22, 13, SW))))
ding("raute", tut(lambda d: (p(d, [(16, 3), (26, 14), (16, 28), (6, 14)], EIS), p(d, [(16, 3), (16, 28), (6, 14)], SCHNEE), l(d, [(6, 14), (26, 14)], EIS_D), px(d, WS, (20, 9)))))

ding("wagen", tut(lambda d: ([r(d, 3 + i * 4, 3, 6 + i * 4, 9, ROT if i % 2 else WS) for i in range(6)] + [r(d, 3, 2, 26, 3, ROT), r(d, 4, 10, 5, 18, HOLZ_D), r(d, 25, 10, 26, 18, HOLZ_D), r(d, 3, 18, 28, 25, (150, 70, 50)), r(d, 3, 18, 28, 19, CREME), e(d, 5, 23, 11, 29, SW), e(d, 20, 23, 26, 29, SW), e(d, 7, 25, 9, 27, GR), e(d, 22, 25, 24, 27, GR), r(d, 8, 12, 14, 17, GR), r(d, 8, 12, 14, 12, KAKAO), r(d, 18, 14, 20, 17, (176, 60, 60)), r(d, 22, 14, 24, 17, (60, 100, 160)), e(d, 14, 20, 18, 23, GOLD)])))


# ---------- Fotomotive (Bild mit Rand) ----------
def foto(name, fn):
    im, d = new(); fn(d); d.rectangle((0, 0, 31, 31), outline=CREME); r(d, 0, 28, 31, 31, CREME); save(im, f"foto-{name}")


def polar(d, farben=(A_G, A_B, A_V), y0=0, y1=18):
    r(d, 0, y0, 31, 31, NACHT); r(d, 0, y1 - 4, 31, 31, NACHT_H); px(d, WS, (3, 3), (9, 1), (15, 5), (22, 2), (28, 6), (6, 9), (25, 11))
    import math
    for i, c in enumerate(farben):
        for x in range(1, 31):
            y = int(6 + i * 3 + 2.5 * math.sin(x / 4 + i * 2)); h = 4 + (x * 7 + i * 3) % 4
            for k in range(h): d.point((x, y + 3 - k), fill=tuple(int(a + (b - a) * (1 - k / h) * 0.85) for a, b in zip(NACHT, c)))


def boden(d, y=20): r(d, 0, y, 31, 31, SCHNEE_D); r(d, 0, y, 31, y, SCHNEE)
def huette(d, x, y, c=(140, 60, 44), an=True): p(d, [(x - 1, y), (x + 5, y - 5), (x + 11, y)], SCHNEE); r(d, x, y, x + 10, y + 7, c); r(d, x + 4, y + 3, x + 6, y + 7, HOLZ_D); r(d, x + 1, y + 2, x + 2, y + 4, GOLD if an else EIS_T); r(d, x + 8, y + 2, x + 9, y + 4, GOLD if an else EIS_T)
def flamme(d, x, y): r(d, x - 2, y, x + 3, y + 1, SW); p(d, [(x - 2, y - 1), (x, y - 6), (x + 3, y - 1)], ORANGE); r(d, x, y - 3, x + 1, y - 1, GOLD)
def tanne(d, x, y): [p(d, [(x - 4 + i, y - i * 3), (x + 4 - i, y - i * 3), (x, y - 5 - i * 3)], (30, 80, 70)) for i in range(3)]; px(d, SCHNEE, (x, y - 11), (x - 1, y - 7), (x + 1, y - 4))


foto("feuer", lambda d: (himmel(d, "nacht", 20), boden(d), huette(d, 2, 14), huette(d, 19, 13, (60, 96, 130)), flamme(d, 15, 25)))
foto("kompass", lambda d: (r(d, 0, 0, 31, 31, SCHNEE_D), e(d, 5, 4, 26, 25, EIS_T), e(d, 7, 6, 24, 23, SCHNEE), p(d, [(16, 6), (18, 15), (13, 15)], ROT), p(d, [(16, 23), (18, 15), (13, 15)], NACHT_H), e(d, 14, 13, 17, 16, GOLD)))
foto("cafe", lambda d: (himmel(d, "lila", 18), boden(d, 19), huette(d, 9, 13, (90, 70, 60)), tanne(d, 5, 22), tanne(d, 27, 21), px(d, GOLD, (8, 11), (12, 9), (16, 10), (20, 9), (24, 11))))
foto("schleuse", lambda d: (r(d, 0, 0, 31, 31, NACHT_H), r(d, 0, 0, 10, 31, (40, 120, 70)), r(d, 10, 0, 20, 31, (40, 90, 110)), [r(d, x, 4, x + 1, 27, HOLZ) for x in (3, 10, 17, 24)], r(d, 0, 3, 31, 5, HOLZ_D), px(d, (120, 200, 90), (6, 9), (2, 14), (8, 20)), px(d, WS, (22, 9), (27, 14), (20, 20), (29, 22), (26, 25))))
foto("spalte", lambda d: (r(d, 0, 0, 31, 31, EIS_T), p(d, [(0, 0), (11, 0), (8, 31), (0, 31)], EIS), p(d, [(31, 0), (20, 0), (23, 31), (31, 31)], EIS_D), r(d, 13, 8, 18, 27, NACHT), px(d, WS, (4, 6), (6, 15), (26, 9), (27, 21))))
for n, f in (("gruen", (A_G, A_G)), ("blau", (A_B, A_B, A_G)), ("violett", (A_V, A_V, A_B))): foto(n, lambda d, f=f: (polar(d, f), boden(d, 23), tanne(d, 6, 25), tanne(d, 25, 25)))
foto("krone", lambda d: (polar(d, ()), [l(d, [(16, 11), (x, y)], c, 2) for x, y, c in ((2, 3, A_G), (10, 0, A_B), (22, 0, A_V), (30, 4, A_G), (29, 18, A_B), (3, 18, A_V), (16, 1, A_G))], boden(d, 23)))
foto("wand", lambda d: (polar(d, (A_B,)), p(d, [(6, 28), (9, 3), (22, 2), (26, 28)], EIS), p(d, [(9, 3), (13, 3), (11, 28), (6, 28)], SCHNEE), l(d, [(18, 2), (18, 17)], SEIL), r(d, 17, 15, 20, 20, ORANGE), e(d, 17, 12, 20, 15, HAUT), l(d, [(14, 9), (24, 11)], EIS_D), l(d, [(12, 20), (25, 22)], EIS_D)))
foto("rentier", lambda d: (polar(d, (A_G, A_V)), boden(d, 22), r(d, 8, 15, 20, 20, (140, 104, 76)), [r(d, x, 20, x, 26, (100, 72, 52)) for x in (9, 11, 17, 19)], r(d, 19, 10, 24, 14, (140, 104, 76)), l(d, [(20, 10), (17, 4)], FELL), l(d, [(18, 6), (15, 5)], FELL), l(d, [(22, 10), (25, 4)], FELL), l(d, [(24, 6), (27, 5)], FELL), px(d, INK, (23, 11)), r(d, 24, 13, 25, 14, INK)))
foto("raupe", lambda d: (himmel(d, "nacht", 18), boden(d, 18), r(d, 6, 11, 24, 20, ROT), r(d, 15, 6, 23, 12, ROT), r(d, 16, 7, 22, 10, EIS), r(d, 4, 20, 27, 25, SW), [e(d, x, 21, x + 3, 24, GR) for x in (6, 12, 18, 23)], r(d, 1, 14, 4, 24, GR)))
foto("schneefall", lambda d: (himmel(d, "regen", 18), boden(d, 18), huette(d, 4, 13), huette(d, 18, 14, (60, 96, 130)), px(d, WS, *[((i * 7) % 31, (i * 11) % 27) for i in range(30)])))
foto("kohle", lambda d: (r(d, 0, 0, 31, 31, (54, 30, 26)), r(d, 18, 0, 31, 31, EIS_T), p(d, [(18, 0), (0, 0), (0, 31), (22, 31)], (90, 44, 30)), r(d, 11, 4, 20, 27, (70, 70, 76)), r(d, 13, 7, 18, 27, (240, 130, 50)), [e(d, x, y, x + 6, y + 5, HG) for x, y in ((8, 16), (16, 20), (4, 22), (20, 14))], px(d, GOLD, (9, 8), (5, 12), (7, 20)), px(d, WS, (25, 5), (28, 12), (26, 23))))

# ---------- Symbole im Tagebuch ----------
def spur(d, x, y, c=EIS_T): e(d, x, y + 3, x + 5, y + 7, c); px(d, c, (x - 1, y + 2), (x + 1, y), (x + 2, y), (x + 4, y), (x + 6, y + 2), (x - 1, y + 1), (x + 1, y + 1), (x + 4, y + 1), (x + 6, y + 1))
ding("t-ofen", tut(lambda d: (r(d, 14, 1, 17, 10, SW), r(d, 7, 9, 24, 27, (60, 64, 74)), r(d, 6, 8, 25, 10, SW), r(d, 10, 14, 21, 22, SW), p(d, [(11, 22), (16, 14), (21, 22)], ORANGE), r(d, 14, 19, 17, 22, GOLD), r(d, 8, 27, 10, 30, SW), r(d, 21, 27, 23, 30, SW))))
ding("t-skulptur", tut(lambda d: (e(d, 18, 4, 21, 8, EIS), e(d, 25, 4, 28, 8, EIS), e(d, 4, 11, 23, 25, EIS), [r(d, x, 21, x + 4, 26, EIS) for x in (5, 11, 17)], e(d, 17, 6, 29, 17, EIS), r(d, 25, 12, 29, 15, SCHNEE), px(d, INK, (21, 10), (26, 10), (28, 12)), px(d, WS, (9, 14), (10, 13), (14, 15), (20, 8)), r(d, 9, 23, 10, 25, EIS_D), r(d, 15, 23, 16, 25, EIS_D), r(d, 2, 27, 29, 29, EIS_D))))
ding("t-robbe", tut(lambda d: (e(d, 4, 14, 27, 26, (120, 132, 150)), e(d, 3, 6, 15, 18, (140, 152, 170)), px(d, INK, (6, 11), (12, 11)), e(d, 7, 13, 11, 16, (170, 180, 196)), r(d, 8, 13, 10, 13, INK), p(d, [(24, 20), (30, 15), (30, 25)], (120, 132, 150)), p(d, [(12, 24), (18, 24), (14, 29)], (100, 112, 130)))))
ding("t-iglu", tut(lambda d: (e(d, 3, 7, 28, 32, SCHNEE), r(d, 3, 21, 28, 27, SCHNEE), [l(d, [(5, y), (26, y)], SCHNEE_D) for y in (12, 17, 22)], [r(d, x, y, x, y + 4, SCHNEE_D) for x, y in ((11, 13), (20, 13), (7, 18), (24, 18), (15, 8))], e(d, 11, 17, 20, 30, NACHT_H), e(d, 14, 21, 17, 26, GOLD), r(d, 0, 28, 31, 31, SCHNEE_D))))
ding("t-oberlicht", tut(lambda d: (r(d, 3, 3, 28, 28, EIS_D), r(d, 5, 5, 26, 26, (70, 60, 50)), r(d, 8, 14, 23, 23, FELL), r(d, 8, 11, 23, 15, (150, 90, 60)), e(d, 13, 9, 18, 14, HAUT), r(d, 12, 7, 19, 9, ROT), l(d, [(5, 15), (26, 15)], EIS_D), l(d, [(16, 5), (16, 26)], EIS_D), px(d, WS, (7, 7), (8, 7), (7, 8)))))
ding("t-seismograf", tut(lambda d: (r(d, 3, 6, 28, 26, HOLZ_D), r(d, 5, 8, 26, 22, WS), l(d, [(5, 15), (10, 15), (12, 10), (14, 21), (16, 9), (18, 20), (20, 14), (26, 15)], ROT), l(d, [(26, 5), (18, 14)], SW), r(d, 5, 24, 8, 25, GOLD))))
ding("t-logbuch", tut(lambda d: (r(d, 3, 7, 15, 26, CREME), r(d, 16, 7, 28, 26, CREME), r(d, 2, 26, 29, 28, (120, 50, 40)), r(d, 15, 6, 16, 27, HOLZ), [r(d, 5, y, 13, y, GR) for y in (11, 14, 17, 20)], [r(d, 18, y, 26, y, GR) for y in (11, 14)], l(d, [(20, 23), (28, 13)], GOLD, 2))))
ding("t-wettermast", tut(lambda d: (r(d, 15, 6, 16, 29, GR), l(d, [(7, 8), (24, 8)], GR), e(d, 4, 5, 9, 11, WS), e(d, 13, 2, 18, 8, WS), e(d, 22, 5, 27, 11, WS), p(d, [(17, 13), (26, 16), (17, 19)], ORANGE), r(d, 9, 20, 13, 26, WS), r(d, 10, 23, 12, 25, ROT), l(d, [(15, 29), (9, 30)], GR), l(d, [(16, 29), (22, 30)], GR))))
ding("t-theodolit", tut(lambda d: (l(d, [(16, 18), (7, 30)], HOLZ, 2), l(d, [(16, 18), (25, 30)], HOLZ, 2), l(d, [(16, 18), (16, 29)], HOLZ_D, 2), r(d, 12, 14, 20, 18, SW), l(d, [(7, 14), (24, 5)], (70, 90, 130), 6), e(d, 21, 1, 28, 8, EIS), px(d, GOLD, (4, 3), (12, 2), (29, 13)))))
ding("t-glocke", tut(lambda d: (r(d, 13, 2, 18, 5, HOLZ_D), e(d, 8, 5, 23, 20, GOLD), p(d, [(8, 13), (23, 13), (27, 24), (4, 24)], GOLD), r(d, 4, 23, 27, 25, dunkler(GOLD)), e(d, 13, 24, 18, 29, SW), r(d, 11, 9, 12, 18, CREME))))
ding("t-funk", tut(lambda d: (r(d, 4, 11, 27, 27, (60, 74, 70)), r(d, 6, 13, 16, 18, NACHT), l(d, [(7, 16), (9, 14), (11, 17), (13, 14), (15, 16)], A_G), [r(d, x, 21, x + 2, 24, GOLD) for x in (6, 10, 14)], e(d, 19, 14, 25, 20, GR), l(d, [(22, 17), (24, 15)], SW), l(d, [(7, 11), (4, 2)], GR), px(d, ROT, (4, 1), (4, 2)))))
ding("t-kanne", tut(lambda d: (r(d, 10, 8, 21, 28, (176, 60, 60)), r(d, 12, 3, 19, 7, GR), r(d, 10, 13, 21, 14, CREME), r(d, 22, 12, 25, 13, SW), r(d, 25, 13, 26, 21, SW), r(d, 22, 21, 25, 22, SW), px(d, WS, (13, 18), (13, 19), (13, 20), (13, 21)))))
ding("t-bellen", tut(lambda d: ([l(d, [(3 + i * 2, 16), (4 + i * 2, 16 - (i * 5) % 9), (5 + i * 2, 16 + (i * 7) % 8)], A_G) for i in range(13)], px(d, WS, (20, 4), (22, 4), (26, 6)), p(d, [(20, 5), (22, 1), (24, 5)], WS), p(d, [(26, 5), (28, 1), (30, 5)], WS), e(d, 20, 4, 30, 12, WS), px(d, INK, (23, 7), (27, 7), (25, 10)))))
ding("t-spuren", tut(lambda d: (r(d, 1, 1, 30, 30, SCHNEE), spur(d, 5, 20), spur(d, 13, 12), spur(d, 20, 3))))
ding("t-fuenfte", tut(lambda d: (r(d, 1, 1, 30, 30, NACHT_H), spur(d, 5, 20, A_G), spur(d, 13, 12, A_B), spur(d, 20, 3, A_V))))
foto("nacht", lambda d: (polar(d, (A_V,)), boden(d, 24), px(d, WS, *[((i * 13) % 30 + 1, (i * 5) % 20 + 2) for i in range(16)])))

if len(sys.argv) > 1:
    l_ = sorted(kunst.OUT.glob("*.png")); n = 8; k = Image.new("RGBA", (n * 136, ((len(l_) + n - 1) // n) * 136), (90, 120, 140, 255))
    for i, q in enumerate(l_): b = Image.open(q).convert("RGBA").resize((128, 128), Image.NEAREST); k.alpha_composite(b, (i % n * 136 + 4, i // n * 136 + 4))
    k.save(sys.argv[1])
