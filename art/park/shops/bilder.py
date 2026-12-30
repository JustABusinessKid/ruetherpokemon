"""Symbole des Park-Pakets „shops“: Waren (32x32, verdoppelt), getragene Kleidung (an-*: 20x20, verdoppelt auf 40x40; das Gesicht liegt auf 3..16 / 4..17
und bleibt frei), Szenen der Fahrtfotos (foto-*: 32x32). Zeichenhilfen aus art/ibiza-welt/gastro/gastro.py.
Aufruf im Projektordner: python -B art/park/shops/bilder.py [Name ...]
"""
import math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

QUELLE = Path(__file__).resolve().parents[2] / "ibiza-welt/gastro/gastro.py"
G = {"__file__": str(QUELLE)}
exec(QUELLE.read_text(encoding="utf8").split("\nfor f in (p_tor")[0], G)  # nur die Hilfen
R, E, INK, RED, GREEN, GREEN_D, GOLD, CREAM, WOOD, WOOD_D, SHINE, kleckse, dunkler = (G[n] for n in "R E INK RED GREEN GREEN_D GOLD CREAM WOOD WOOD_D SHINE kleckse dunkler".split())
KUPFER, KUPFER_D, STAHL, STAHL_D, KOHLE, BLAU, BLAU_D, LEDER, PAPIER, SAND, TUERKIS, ORANGE = (206, 116, 66), (150, 74, 44), (176, 184, 190), (110, 118, 126), (52, 48, 56), (79, 134, 184), (47, 74, 107), (138, 93, 54), (244, 231, 200), (226, 190, 120), (63, 193, 176), (240, 130, 50)
W, AN, FOTO = {}, {}, {}


def heller(c, f=0.35):
    return tuple(int(v + (255 - v) * f) for v in c[:3])


def ware(f):
    W[f.__name__] = f
    return f


def getragen(f):
    AN["an-" + f.__name__[3:]] = f
    return f


# ---------- Mechanikerladen ----------
def rad(d, x, y, r, c, loch=(0, 0, 0, 0)):
    for i in range(8):
        a = i * math.pi / 4; E(d, x + r * math.cos(a) - 1.6, y + r * math.sin(a) - 1.6, x + r * math.cos(a) + 1.6, y + r * math.sin(a) + 1.6, c)
    E(d, x - r, y - r, x + r, y + r, c); E(d, x - r + 2, y - r + 2, x + r - 2, y + r - 2, heller(c, 0.2)); E(d, x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.4, loch)


@ware
def dampfmaschine(d):
    R(d, 2, 26, 29, 29, WOOD_D); R(d, 3, 25, 28, 26, WOOD); R(d, 4, 13, 17, 22, KUPFER); R(d, 5, 14, 16, 15, heller(KUPFER)); R(d, 6, 22, 7, 25, STAHL_D); R(d, 14, 22, 15, 25, STAHL_D); R(d, 5, 4, 8, 13, KUPFER_D); R(d, 4, 3, 9, 5, KOHLE); R(d, 12, 10, 14, 13, GOLD)
    rad(d, 23, 19, 6, RED, SHINE); d.line((16, 18, 23, 19), fill=STAHL, width=2); E(d, 9, 16, 13, 20, SHINE); d.point((11, 18), fill=RED)


@ware
def zahnrad(d):
    rad(d, 15.5, 15.5, 10, STAHL_D); E(d, 9, 9, 22, 22, STAHL); E(d, 12, 12, 19, 19, (0, 0, 0, 0)); d.line((10, 11, 13, 9), fill=SHINE)


@ware
def schiebermuetze(d):
    E(d, 3, 7, 28, 23, (110, 96, 78)); R(d, 3, 17, 28, 20, (86, 74, 60)); d.polygon([(2, 19), (22, 19), (16, 25), (4, 25)], fill=(70, 60, 50)); E(d, 14, 5, 17, 8, (86, 74, 60))
    for x in (9, 15, 21):
        d.line((x, 9, x - 1, 17), fill=(140, 124, 100))
    d.line((5, 13, 27, 13), fill=(140, 124, 100))


@ware
def weste(d):
    d.polygon([(7, 3), (12, 3), (16, 14), (20, 3), (25, 3), (27, 12), (25, 28), (17, 28), (16, 25), (15, 28), (7, 28), (5, 12)], fill=(96, 62, 44)); d.polygon([(12, 3), (16, 14), (20, 3)], fill=SHINE); d.line((16, 14, 16, 26), fill=(66, 42, 30)); kleckse(d, [(14, 17), (14, 21)], GOLD, 0); d.arc((15, 14, 25, 24), 20, 170, fill=GOLD); E(d, 22, 19, 26, 23, GOLD); d.line((8, 5, 7, 25), fill=(130, 90, 64))


@ware
def schweisserbrille(d):
    d.line((1, 13, 30, 13), fill=LEDER, width=5); E(d, 3, 9, 15, 21, KUPFER_D); E(d, 17, 9, 29, 21, KUPFER_D); E(d, 5, 11, 13, 19, (40, 90, 70)); E(d, 19, 11, 27, 19, (40, 90, 70)); R(d, 14, 13, 18, 15, STAHL_D); d.line((6, 14, 9, 12), fill=TUERKIS); d.line((20, 14, 23, 12), fill=TUERKIS)


@ware
def taschenuhr(d):
    E(d, 7, 9, 26, 28, GOLD); E(d, 9, 11, 24, 26, SHINE); R(d, 15, 5, 18, 9, GOLD); E(d, 13, 1, 20, 7, GOLD); E(d, 15, 3, 18, 5, (0, 0, 0, 0)); d.line((16, 18, 16, 13), fill=INK); d.line((16, 18, 21, 20), fill=INK); d.point((16, 18), fill=RED); d.line((13, 4, 4, 9), fill=(196, 150, 40)); d.line((4, 9, 2, 16), fill=(196, 150, 40))


@ware
def becher(d):
    E(d, 20, 12, 29, 23, RED); E(d, 22, 14, 27, 21, (0, 0, 0, 0)); R(d, 6, 8, 23, 27, RED); R(d, 8, 10, 9, 25, heller(RED)); R(d, 6, 26, 23, 27, KOHLE); E(d, 6, 5, 23, 11, KOHLE); E(d, 8, 6, 21, 10, (90, 56, 40)); rad(d, 15, 18, 3, SHINE, RED)


@ware
def latzhose(d):
    R(d, 10, 7, 21, 15, BLAU_D); R(d, 9, 1, 11, 8, BLAU_D); R(d, 20, 1, 22, 8, BLAU_D); kleckse(d, [(10, 7), (21, 7)], GOLD, 0); R(d, 7, 14, 24, 19, BLAU_D); R(d, 7, 18, 14, 30, BLAU_D); R(d, 17, 18, 24, 30, BLAU_D); R(d, 12, 9, 19, 13, BLAU); R(d, 8, 28, 14, 30, BLAU); R(d, 17, 28, 23, 30, BLAU); R(d, 17, 3, 18, 10, STAHL)


@ware
def blaupause(d):
    karte(d, (60, 104, 168), [], [])
    for p in ((5, 10, 12, 8, 12, 16, 5, 18, 5, 10), (15, 9, 26, 8), (15, 13, 24, 12, 24, 20, 15, 21, 15, 13), (6, 22, 10, 21)):
        d.line(p, fill=(200, 224, 250))
    for x, y in ((9, 13), (20, 16)):
        d.line((x - 2, y - 2, x + 2, y + 2), fill=GOLD); d.line((x - 2, y + 2, x + 2, y - 2), fill=GOLD)


# ---------- Schiffskammer ----------
def schiff(d, x, y, k=1.0, rumpf=WOOD_D):
    d.polygon([(x - 13 * k, y), (x + 13 * k, y), (x + 9 * k, y + 6 * k), (x - 10 * k, y + 6 * k)], fill=rumpf); d.line((x - 13 * k, y, x + 13 * k, y), fill=WOOD)
    for i, h in ((-7, 15), (0, 19), (7, 15)):
        d.line((x + i * k, y, x + i * k, y - h * k), fill=WOOD_D); d.polygon([(x + (i - 1) * k, y - (h - 1) * k), (x + (i + 5) * k, y - 3 * k), (x + (i - 1) * k, y - 3 * k)], fill=SHINE); d.polygon([(x + (i - 2) * k, y - (h - 4) * k), (x + (i - 6) * k, y - 3 * k), (x + (i - 2) * k, y - 3 * k)], fill=PAPIER)
    d.polygon([(x, y - 20 * k), (x + 5 * k, y - 18 * k), (x, y - 16 * k)], fill=RED)


@ware
def dreimaster(d):
    schiff(d, 15.5, 21); R(d, 6, 28, 25, 30, WOOD); R(d, 10, 27, 12, 28, WOOD_D); R(d, 19, 27, 21, 28, WOOD_D)


@ware
def buddelschiff(d):
    E(d, 1, 8, 25, 25, (196, 226, 236)); R(d, 23, 14, 28, 19, (196, 226, 236)); R(d, 28, 14, 30, 19, WOOD); E(d, 3, 17, 23, 24, BLAU); R(d, 3, 10, 23, 18, (220, 240, 246)); schiff(d, 12, 18, 0.5); d.arc((3, 9, 23, 24), 190, 260, fill=SHINE, width=2); R(d, 5, 26, 20, 28, WOOD_D)


@ware
def kapitaensmuetze(d):
    E(d, 2, 4, 29, 18, SHINE); R(d, 5, 13, 26, 19, BLAU_D); d.polygon([(6, 19), (25, 19), (21, 25), (10, 25)], fill=KOHLE); d.line((6, 18, 25, 18), fill=GOLD); E(d, 13, 11, 18, 17, GOLD); d.line((15, 12, 15, 16), fill=BLAU_D); d.line((14, 15, 17, 15), fill=BLAU_D); d.line((11, 23, 20, 23), fill=(110, 106, 120))


@ware
def troyer(d):
    c = (47, 74, 107); d.polygon([(10, 3), (21, 3), (28, 9), (30, 24), (25, 25), (23, 16), (23, 28), (8, 28), (8, 16), (6, 25), (1, 24), (3, 9)], fill=c); R(d, 11, 2, 20, 7, dunkler(c)); d.line((16, 3, 16, 12), fill=STAHL)
    for y in range(12, 28, 3):
        d.line((9, y, 22, y), fill=heller(c, 0.15))
    R(d, 8, 26, 23, 28, dunkler(c))


@ware
def oelzeug(d):
    c = (246, 200, 50); d.polygon([(8, 12), (23, 12), (28, 17), (29, 27), (25, 27), (23, 21), (24, 30), (7, 30), (8, 21), (6, 27), (2, 27), (3, 17)], fill=c); E(d, 8, 2, 23, 11, c); d.polygon([(4, 8), (27, 8), (24, 12), (7, 12)], fill=dunkler(c)); d.line((16, 13, 16, 29), fill=dunkler(c)); kleckse(d, [(18, 16), (18, 21), (18, 26)], INK, 0)


@ware
def fernrohr(d):
    d.line((3, 25, 12, 18), fill=KUPFER_D, width=6); d.line((11, 19, 20, 12), fill=GOLD, width=8); d.line((19, 13, 28, 6), fill=KUPFER, width=10); E(d, 24, 1, 31, 10, STAHL_D); E(d, 26, 3, 30, 8, (190, 226, 240)); d.line((12, 15, 18, 10), fill=SHINE)


def karte(d, farbe, linien, kreuze):
    d.polygon([(2, 6), (11, 3), (20, 6), (29, 3), (29, 25), (20, 28), (11, 25), (2, 28)], fill=farbe); d.polygon([(11, 3), (20, 6), (20, 28), (11, 25)], fill=dunkler(farbe, 0.92))
    for p in linien:
        d.line(p, fill=dunkler(farbe, 0.6))
    for x, y in kreuze:
        d.line((x - 2, y - 2, x + 2, y + 2), fill=RED, width=2); d.line((x - 2, y + 2, x + 2, y - 2), fill=RED, width=2)


@ware
def seekarte(d):
    karte(d, (206, 226, 226), [(4, 20, 9, 14, 15, 17, 26, 9), (6, 9, 12, 11, 17, 8)], [(8, 19), (22, 12)]); E(d, 21, 18, 27, 24, (150, 190, 200)); d.line((24, 18, 24, 24), fill=INK); d.line((21, 21, 27, 21), fill=INK)


@ware
def kompass(d):
    E(d, 3, 4, 28, 29, KUPFER); E(d, 5, 6, 26, 27, SHINE); d.polygon([(16, 8), (18, 16), (14, 16)], fill=RED); d.polygon([(16, 25), (18, 17), (14, 17)], fill=BLAU_D); E(d, 15, 15, 17, 17, GOLD); kleckse(d, [(7, 16), (24, 16)], INK, 0); E(d, 13, 0, 18, 4, KUPFER)


# ---------- Tempelwächter ----------
@ware
def tropenhelm(d):
    d.pieslice((5, 4, 26, 32), 180, 360, fill=SAND); E(d, 1, 15, 30, 24, SAND); E(d, 3, 16, 28, 21, dunkler(SAND)); R(d, 6, 14, 25, 17, LEDER); E(d, 14, 2, 17, 5, LEDER); d.line((10, 8, 8, 13), fill=heller(SAND)); d.line((7, 23, 24, 23), fill=heller(SAND))


@ware
def grabungsset(d):
    d.line((5, 27, 17, 13), fill=WOOD, width=3); d.polygon([(15, 8), (22, 5), (27, 12), (20, 17)], fill=STAHL); d.polygon([(22, 5), (27, 12), (29, 3)], fill=SHINE); d.line((27, 28, 19, 18), fill=RED, width=3); d.polygon([(20, 20), (15, 16), (12, 20), (16, 25)], fill=SAND); d.line((14, 19, 17, 23), fill=WOOD_D); kleckse(d, [(6, 8), (9, 11), (5, 13)], SAND)


@ware
def maske(d):
    d.polygon([(7, 3), (24, 3), (29, 24), (24, 30), (7, 30), (2, 24)], fill=GOLD)
    for i in range(4):
        d.line((6 - i, 8 + i * 5, 10, 8 + i * 5), fill=BLAU_D, width=2); d.line((21, 8 + i * 5, 25 + i, 8 + i * 5), fill=BLAU_D, width=2)
    E(d, 9, 6, 22, 24, (250, 214, 110)); R(d, 11, 13, 14, 14, SHINE); R(d, 17, 13, 20, 14, SHINE); d.point((13, 13), fill=INK); d.point((18, 13), fill=INK); d.line((10, 11, 14, 11), fill=INK); d.line((17, 11, 21, 11), fill=INK); d.line((13, 19, 18, 19), fill=KUPFER_D); R(d, 14, 24, 17, 30, BLAU_D); d.line((15, 0, 15, 5), fill=GREEN)


@ware
def laterne(d):
    d.arc((9, 0, 22, 12), 180, 360, fill=KUPFER_D, width=2); d.polygon([(8, 10), (23, 10), (20, 6), (11, 6)], fill=KUPFER); R(d, 9, 10, 22, 26, (255, 232, 150)); R(d, 7, 26, 24, 29, KUPFER); R(d, 9, 10, 10, 26, KUPFER_D); R(d, 21, 10, 22, 26, KUPFER_D); d.polygon([(16, 12), (19, 20), (16, 24), (13, 20)], fill=ORANGE); d.polygon([(16, 16), (18, 21), (16, 23), (14, 21)], fill=SHINE)


@ware
def expeditionsweste(d):
    c = (176, 150, 100); d.polygon([(7, 3), (12, 3), (16, 9), (20, 3), (25, 3), (27, 12), (25, 28), (17, 28), (16, 10), (15, 28), (7, 28), (5, 12)], fill=c); R(d, 7, 11, 13, 16, dunkler(c)); R(d, 18, 11, 24, 16, dunkler(c)); R(d, 7, 19, 13, 26, dunkler(c)); R(d, 18, 19, 24, 26, dunkler(c)); kleckse(d, [(10, 13), (21, 13), (10, 21), (21, 21)], GOLD, 0); d.line((9, 8, 9, 12), fill=RED, width=2); E(d, 19, 7, 23, 11, BLAU)


@ware
def mumie(d):
    c = (236, 224, 196); E(d, 10, 1, 21, 12, c); R(d, 9, 11, 22, 22, c); R(d, 10, 21, 14, 31, c); R(d, 17, 21, 21, 31, c); d.line((9, 13, 3, 20), fill=c, width=4); d.line((22, 13, 29, 9), fill=c, width=4)
    for y in (4, 8, 13, 16, 19, 24, 28):
        d.line((10, y, 21, y + 1), fill=(190, 172, 134))
    R(d, 12, 6, 14, 7, INK); R(d, 17, 6, 19, 7, INK); d.point((13, 6), fill=GOLD); d.point((18, 6), fill=GOLD); d.line((22, 20, 26, 27), fill=c)


@ware
def papyrus(d):
    karte(d, (232, 204, 140), [(4, 10, 9, 8, 14, 14, 18, 12, 27, 19), (5, 23, 11, 19, 17, 22)], [(7, 16), (16, 18), (25, 9)]); d.polygon([(22, 24), (25, 18), (28, 24)], fill=(190, 150, 80))


@ware
def postkarten(d):
    d.polygon([(9, 4), (30, 9), (26, 24), (5, 19)], fill=dunkler(PAPIER, 0.85)); d.polygon([(2, 9), (24, 6), (26, 22), (4, 25)], fill=PAPIER); d.polygon([(4, 11), (14, 10), (15, 21), (6, 22)], fill=TUERKIS); d.polygon([(6, 21), (10, 14), (15, 20)], fill=SAND); R(d, 19, 9, 22, 12, RED); d.line((17, 15, 23, 14), fill=INK); d.line((17, 18, 22, 17), fill=INK)


# ---------- Arktisstation ----------
def jacke(d, c, kragen, streifen=None):
    d.polygon([(9, 6), (22, 6), (28, 11), (30, 25), (25, 26), (23, 17), (24, 30), (7, 30), (8, 17), (6, 26), (1, 25), (3, 11)], fill=c); E(d, 7, 1, 24, 13, kragen); E(d, 11, 4, 20, 12, dunkler(c)); d.line((16, 12, 16, 29), fill=dunkler(c, 0.7)); R(d, 9, 21, 13, 26, dunkler(c)); R(d, 19, 21, 23, 26, dunkler(c))
    if streifen:
        R(d, 7, 17, 24, 18, streifen)


@ware
def parka(d):
    jacke(d, (214, 70, 50), (236, 224, 200), (250, 214, 90))


@ware
def fellmuetze(d):
    c = (150, 108, 74); E(d, 4, 3, 27, 20, (92, 64, 46)); E(d, 3, 10, 28, 20, c); E(d, 1, 14, 8, 28, c); E(d, 23, 14, 30, 28, c); kleckse(d, [(7, 14), (13, 13), (19, 14), (25, 15), (4, 21), (27, 22), (10, 17), (17, 17)], heller(c), 1); R(d, 14, 6, 17, 9, RED)


@ware
def elchpulli(d):
    c = (176, 50, 56); d.polygon([(10, 4), (21, 4), (28, 9), (30, 24), (25, 25), (23, 16), (23, 28), (8, 28), (8, 16), (6, 25), (1, 24), (3, 9)], fill=c); R(d, 11, 3, 20, 6, SHINE); R(d, 8, 26, 23, 28, SHINE)
    for x in range(9, 23, 3):
        d.point((x, 9), fill=SHINE); d.point((x + 1, 24), fill=SHINE)
    E(d, 12, 14, 19, 20, (150, 96, 60)); d.line((12, 14, 10, 10), fill=SAND); d.line((10, 12, 8, 11), fill=SAND); d.line((19, 14, 21, 10), fill=SAND); d.line((21, 12, 23, 11), fill=SAND); E(d, 14, 18, 17, 21, RED); d.point((14, 16), fill=INK); d.point((17, 16), fill=INK)


@ware
def stiefel(d):
    for x, c in ((3, (98, 74, 60)), (15, (122, 92, 74))):
        R(d, x + 2, 5, x + 9, 23, c); E(d, x, 17, x + 14, 27, c); R(d, x, 25, x + 14, 28, KOHLE); E(d, x + 1, 2, x + 10, 8, (236, 224, 200)); d.line((x + 3, 12, x + 9, 13), fill=GOLD); d.line((x + 3, 16, x + 9, 17), fill=GOLD)


@ware
def handwaermer(d):
    E(d, 3, 8, 20, 27, ORANGE); E(d, 11, 5, 28, 24, RED); E(d, 14, 8, 22, 15, heller(RED)); d.polygon([(19, 11), (23, 17), (19, 21), (16, 17)], fill=GOLD); d.arc((6, 0, 12, 8), 90, 270, fill=ORANGE); d.arc((20, 24, 27, 32), 270, 90, fill=RED)


@ware
def schneekugel(d):
    E(d, 4, 1, 27, 25, (200, 228, 242)); d.pieslice((5, 4, 26, 24), 10, 170, fill=SHINE); d.polygon([(9, 19), (15, 8), (20, 19)], fill=(120, 150, 190)); d.polygon([(13, 12), (15, 8), (17, 12)], fill=SHINE); R(d, 18, 14, 22, 19, WOOD); d.polygon([(17, 14), (20, 11), (23, 14)], fill=RED); kleckse(d, [(9, 8), (13, 5), (21, 7), (11, 13), (23, 11)], SHINE, 0); d.polygon([(6, 23), (25, 23), (28, 30), (3, 30)], fill=WOOD_D); R(d, 10, 26, 21, 28, GOLD)


@ware
def polarlicht(d):
    R(d, 2, 4, 29, 25, WOOD_D); R(d, 4, 6, 27, 23, (24, 30, 62))
    for x, c, h in ((6, (80, 226, 160), 9), (9, (110, 240, 180), 12), (12, (80, 226, 160), 10), (15, (120, 170, 240), 11), (18, (170, 120, 230), 9), (21, (80, 226, 160), 12), (24, (110, 240, 180), 8)):
        R(d, x, 8, x + 1, 8 + h, c)
    d.polygon([(4, 23), (10, 17), (15, 21), (21, 16), (27, 23)], fill=(200, 220, 236)); R(d, 10, 26, 21, 28, WOOD)


@ware
def eisbaer(d):
    c = (246, 244, 236); s = (206, 206, 200); E(d, 6, 12, 26, 30, c); E(d, 8, 2, 24, 17, c); E(d, 6, 1, 12, 7, c); E(d, 20, 1, 26, 7, c); E(d, 12, 9, 20, 15, s); E(d, 14, 9, 18, 12, INK); d.point((12, 7), fill=INK); d.point((20, 7), fill=INK); E(d, 2, 16, 10, 24, s); E(d, 22, 16, 30, 24, s); E(d, 6, 25, 13, 31, s); E(d, 19, 25, 26, 31, s); R(d, 10, 16, 22, 18, RED); R(d, 19, 18, 21, 23, RED)


@ware
def polarkarte(d):
    karte(d, (226, 236, 244), [(4, 21, 10, 15, 16, 19, 21, 12, 28, 16), (5, 10, 10, 8, 14, 11)], [(23, 20)]); d.polygon([(7, 17), (10, 11), (13, 17)], fill=(150, 180, 210))


# ---------- Allgemeines, Funde ----------
@ware
def mappe(d):
    R(d, 3, 5, 28, 27, LEDER); R(d, 3, 5, 6, 27, dunkler(LEDER)); R(d, 9, 9, 25, 22, SHINE); R(d, 10, 10, 24, 18, BLAU); E(d, 12, 12, 16, 17, (246, 200, 168)); E(d, 18, 12, 22, 17, (246, 200, 168)); R(d, 11, 17, 23, 18, RED)


@ware
def paket(d):
    d.polygon([(3, 11), (16, 6), (29, 11), (16, 17)], fill=heller(SAND, 0.2)); d.polygon([(3, 11), (16, 17), (16, 30), (3, 24)], fill=SAND); d.polygon([(16, 17), (29, 11), (29, 24), (16, 30)], fill=dunkler(SAND)); d.line((9, 9, 22, 14), fill=RED, width=2); d.line((22, 14, 22, 27), fill=RED, width=2); R(d, 5, 17, 10, 20, SHINE)


@ware
def kamera(d):
    R(d, 3, 9, 28, 25, KOHLE); R(d, 8, 5, 17, 9, KOHLE); E(d, 9, 10, 22, 23, STAHL_D); E(d, 11, 12, 20, 21, (60, 90, 130)); E(d, 12, 13, 15, 16, SHINE); R(d, 23, 11, 26, 13, GOLD); R(d, 3, 21, 7, 23, STAHL_D)


@ware
def scherbe(d):
    d.polygon([(5, 9), (19, 4), (27, 13), (22, 26), (9, 23)], fill=KUPFER); d.polygon([(7, 11), (19, 6), (23, 11), (9, 16)], fill=heller(KUPFER)); d.line((9, 19, 13, 16), fill=INK); d.line((13, 16, 17, 19), fill=INK); d.line((17, 19, 21, 16), fill=INK)


@ware
def muenze(d):
    E(d, 4, 4, 27, 27, GOLD); E(d, 6, 6, 25, 25, (214, 164, 50)); d.polygon([(10, 21), (16, 10), (21, 21)], fill=GOLD); d.line((8, 23, 23, 23), fill=GOLD); d.arc((6, 6, 25, 25), 190, 260, fill=SHINE)


@ware
def skarabaeus(d):
    E(d, 8, 6, 23, 28, BLAU); E(d, 10, 2, 21, 11, BLAU_D); d.line((16, 11, 16, 27), fill=BLAU_D); d.arc((9, 8, 22, 26), 190, 260, fill=TUERKIS, width=2)
    for y in (12, 17, 22):
        d.line((8, y, 3, y - 2), fill=BLAU_D, width=2); d.line((23, y, 28, y - 2), fill=BLAU_D, width=2)


@ware
def loeffel(d):
    d.line((26, 27, 14, 14), fill=STAHL, width=3); E(d, 3, 2, 17, 17, STAHL); E(d, 5, 4, 14, 14, STAHL_D); d.line((7, 6, 10, 5), fill=SHINE); kleckse(d, [(22, 22), (17, 19), (8, 11)], SAND)


@ware
def linse(d):
    E(d, 4, 8, 27, 24, (150, 116, 80)); E(d, 6, 8, 25, 20, (180, 142, 100)); d.line((9, 12, 14, 10), fill=(214, 180, 140)); d.line((17, 9, 20, 15), fill=(110, 80, 56)); d.line((20, 15, 18, 20), fill=(110, 80, 56)); kleckse(d, [(3, 25), (26, 26), (10, 27)], SAND)


@ware
def ring(d):
    E(d, 5, 10, 26, 30, GOLD); E(d, 9, 14, 22, 27, (0, 0, 0, 0)); d.polygon([(11, 8), (15, 3), (21, 5), (21, 11), (13, 13)], fill=RED); d.line((14, 6, 17, 5), fill=(250, 180, 180)); d.arc((6, 11, 25, 29), 130, 220, fill=SHINE)


# ---------- An der Figur (20x20) ----------
@getragen
def an_schiebermuetze(d):
    R(d, 2, 1, 17, 5, (110, 96, 78)); R(d, 4, 0, 15, 1, (110, 96, 78)); R(d, 1, 4, 13, 6, (70, 60, 50)); d.line((6, 1, 6, 4), fill=(140, 124, 100)); d.line((11, 1, 11, 4), fill=(140, 124, 100))


@getragen
def an_weste(d):
    R(d, 2, 15, 7, 19, (96, 62, 44)); R(d, 12, 15, 17, 19, (96, 62, 44)); R(d, 8, 15, 11, 19, SHINE); R(d, 9, 16, 10, 18, RED); d.line((12, 17, 16, 18), fill=GOLD)


@getragen
def an_schweisserbrille(d):
    R(d, 2, 5, 17, 6, LEDER); R(d, 4, 4, 8, 7, KUPFER_D); R(d, 11, 4, 15, 7, KUPFER_D); R(d, 5, 5, 7, 6, (60, 130, 100)); R(d, 12, 5, 14, 6, (60, 130, 100))  # hochgeschoben auf der Stirn: Das Gesicht bleibt frei


@getragen
def an_latzhose(d):
    R(d, 3, 14, 4, 17, BLAU_D); R(d, 15, 14, 16, 17, BLAU_D); R(d, 3, 17, 16, 19, BLAU_D); R(d, 8, 17, 11, 18, BLAU); d.point((4, 17), fill=GOLD); d.point((15, 17), fill=GOLD)


@getragen
def an_kapitaensmuetze(d):
    R(d, 1, 0, 18, 3, SHINE); R(d, 3, 3, 16, 5, BLAU_D); d.line((3, 5, 16, 5), fill=GOLD); R(d, 4, 6, 15, 6, KOHLE); R(d, 9, 2, 10, 4, GOLD)


@getragen
def an_troyer(d):
    R(d, 2, 16, 17, 19, BLAU_D); R(d, 6, 15, 13, 17, dunkler(BLAU_D)); d.line((10, 15, 10, 19), fill=STAHL); d.line((3, 18, 8, 18), fill=BLAU); d.line((12, 18, 16, 18), fill=BLAU)


@getragen
def an_oelzeug(d):
    c = (246, 200, 50); R(d, 4, 0, 15, 4, c); R(d, 1, 4, 18, 5, dunkler(c)); R(d, 0, 5, 2, 9, c); R(d, 17, 5, 19, 9, c); R(d, 2, 16, 17, 19, c); d.line((10, 16, 10, 19), fill=dunkler(c)); d.point((11, 17), fill=INK)


@getragen
def an_tropenhelm(d):
    R(d, 5, 0, 14, 1, SAND); R(d, 4, 1, 15, 4, SAND); R(d, 4, 3, 15, 4, LEDER); R(d, 1, 5, 18, 6, SAND); R(d, 2, 6, 17, 6, dunkler(SAND))


@getragen
def an_maske(d):
    R(d, 3, 0, 16, 3, GOLD); R(d, 1, 3, 3, 17, GOLD); R(d, 16, 3, 18, 17, GOLD)  # Kopftuch des Pharao: Das Gesicht bleibt frei
    for y in (4, 7, 10, 13, 16):
        R(d, 1, y, 3, y, BLAU_D); R(d, 16, y, 18, y, BLAU_D)
    for x in (5, 8, 11, 14):
        R(d, x, 0, x, 3, BLAU_D)
    R(d, 9, 0, 10, 2, GREEN); R(d, 9, 17, 10, 19, BLAU_D)


@getragen
def an_expeditionsweste(d):
    c = (176, 150, 100); R(d, 2, 15, 7, 19, c); R(d, 12, 15, 17, 19, c); R(d, 3, 17, 6, 18, dunkler(c)); R(d, 13, 17, 16, 18, dunkler(c)); d.point((4, 17), fill=GOLD); d.point((14, 17), fill=GOLD); d.line((13, 15, 13, 16), fill=RED)


@getragen
def an_parka(d):
    c, f = (214, 70, 50), (236, 224, 200); R(d, 4, 0, 15, 2, c); R(d, 1, 2, 3, 16, c); R(d, 16, 2, 18, 16, c); R(d, 4, 2, 15, 3, f); R(d, 3, 3, 3, 15, f); R(d, 16, 3, 16, 15, f); R(d, 1, 16, 18, 19, c); R(d, 5, 16, 14, 16, f); d.line((10, 17, 10, 19), fill=dunkler(c)); d.line((2, 18, 8, 18), fill=(250, 214, 90)); d.line((12, 18, 17, 18), fill=(250, 214, 90))


@getragen
def an_fellmuetze(d):
    c = (150, 108, 74); R(d, 4, 0, 15, 2, (92, 64, 46)); R(d, 2, 2, 17, 5, c); R(d, 1, 5, 2, 12, c); R(d, 17, 5, 18, 12, c); R(d, 9, 1, 10, 2, RED); kleckse(d, [(5, 3), (13, 4)], heller(c), 0)


@getragen
def an_elchpulli(d):
    c = (176, 50, 56); R(d, 2, 16, 17, 19, c); R(d, 6, 15, 13, 16, SHINE); R(d, 8, 17, 11, 19, (150, 96, 60)); d.point((7, 17), fill=SAND); d.point((12, 17), fill=SAND); d.point((10, 19), fill=(255, 90, 80)); d.point((4, 18), fill=SHINE); d.point((15, 18), fill=SHINE)


@getragen
def an_stiefel(d):
    R(d, 4, 17, 8, 19, (122, 92, 74)); R(d, 11, 17, 15, 19, (122, 92, 74)); R(d, 4, 16, 8, 17, (236, 224, 200)); R(d, 11, 16, 15, 17, (236, 224, 200))


# ---------- Szenen der Fahrtfotos: leerer Wagen, Kulisse der Bahn (die Gesichter malt js/park/bild/shops.js darüber) ----------
def szene(name, himmel, male, wagen):
    def f(d):
        R(d, 1, 3, 30, 28, SHINE); R(d, 2, 4, 29, 25, himmel); male(d); R(d, 6, 19, 25, 25, wagen); R(d, 6, 19, 25, 20, heller(wagen)); E(d, 13, 21, 18, 24, GOLD)
    FOTO["foto-" + name] = f


def strahl(d, c, *p):
    for q in p:
        d.line(q, fill=c)


szene("dive", (52, 34, 34), lambda d: (E(d, 8, 18, 24, 34, (230, 110, 40)), strahl(d, STAHL_D, (3, 5, 9, 25), (29, 5, 23, 25)), R(d, 2, 23, 29, 25, (230, 110, 40))), STAHL_D)
szene("mlc", (34, 40, 66), lambda d: (strahl(d, KUPFER, (2, 9, 29, 6), (2, 12, 29, 9)), kleckse(d, [(6, 7), (11, 6), (24, 14), (27, 12)], (226, 230, 236), 2)), KUPFER_D)
szene("inka", (110, 180, 200), lambda d: (d.polygon([(8, 20), (12, 9), (19, 9), (23, 20)], fill=SAND), R(d, 13, 6, 18, 9, SAND), kleckse(d, [(4, 18), (27, 17), (5, 12), (27, 11)], GREEN, 3)), GREEN_D)
szene("familie", (111, 178, 200), lambda d: (d.polygon([(2, 25), (2, 15), (6, 13), (11, 15), (15, 25)], fill=GREEN), d.polygon([(12, 25), (19, 13), (25, 12), (29, 15), (29, 25)], fill=GREEN_D), strahl(d, WOOD_D, (5, 12, 5, 25), (12, 9, 12, 25), (20, 11, 20, 25), (27, 14, 27, 25)), d.line((3, 13, 8, 9, 14, 8, 21, 11, 28, 15), fill=WOOD, width=2), kleckse(d, [(5, 6), (24, 7), (27, 8)], GREEN, 2)), WOOD_D)
szene("grabkammern", (58, 44, 30), lambda d: (R(d, 4, 6, 9, 18, (110, 200, 130)), R(d, 22, 6, 27, 18, (236, 224, 196)), R(d, 23, 9, 24, 9, RED), R(d, 26, 9, 26, 9, RED)), LEDER)
szene("flug", (28, 34, 74), lambda d: ([R(d, x, 5, x + 1, 5 + h, c) for x, h, c in ((4, 9, (80, 226, 160)), (9, 12, (110, 240, 180)), (15, 8, (170, 120, 230)), (21, 12, (80, 226, 160)), (26, 9, (120, 170, 240)))], d.polygon([(2, 25), (8, 16), (14, 22), (22, 15), (29, 25)], fill=(200, 220, 236))), BLAU_D)
szene("nordlicht", (22, 30, 60), lambda d: (E(d, 19, 6, 26, 13, (246, 240, 210)), R(d, 2, 21, 29, 25, (40, 90, 130)), strahl(d, (110, 240, 180), (3, 8, 12, 6), (4, 11, 15, 8))), (110, 60, 90))
szene("eis", (150, 200, 230), lambda d: (d.polygon([(2, 4), (10, 4), (4, 20), (2, 20)], fill=(210, 236, 248)), d.polygon([(29, 4), (22, 4), (27, 22), (29, 22)], fill=(210, 236, 248)), kleckse(d, [(12, 7), (17, 10), (20, 6)], SHINE, 0)), TUERKIS)
szene("grotte", (20, 52, 60), lambda d: (d.polygon([(2, 4), (29, 4), (24, 8), (17, 6), (9, 9)], fill=(70, 66, 70)), E(d, 22, 9, 27, 14, (255, 220, 120)), R(d, 3, 14, 8, 18, WOOD), R(d, 3, 13, 8, 14, GOLD)), WOOD_D)

if __name__ == "__main__":
    OUT = Path(__file__).resolve().parent; nur = sys.argv[1:]
    for menge, n in ((W, 32), (FOTO, 32), (AN, 20)):
        for name, f in menge.items():
            if nur and name not in nur:
                continue
            im = Image.new("RGBA", (n, n), (0, 0, 0, 0)); f(ImageDraw.Draw(im))
            rand = im.split()[3].point(lambda v: 255 if v else 0).filter(ImageFilter.MaxFilter(3)); out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.paste(INK, (0, 0), rand)
            if menge is AN:  # innen keine Kontur: Sie läge auf dem Gesicht
                ImageDraw.Draw(out).rectangle((4, 7, 15, 14), fill=(0, 0, 0, 0))
            out.alpha_composite(im); out.resize((n * 2, n * 2), Image.NEAREST).quantize(64).save(OUT / f"{name}.png", optimize=True)
    print(len(W), "Waren,", len(FOTO), "Szenen,", len(AN), "getragen")
