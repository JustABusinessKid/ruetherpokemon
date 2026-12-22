"""Weinlese an der Mosel (m09, Agent A): Figuren und Gegenstände der Missionen, gezeichnet im Stil der q-*.png
(64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur). Baukasten aus art/kraemer.py (figure, icon, r).
Aufruf im Projektordner: python -B art/jahr/m09-mosel/a/zeichnen.py            (alle Bilder)
                         python -B art/jahr/m09-mosel/a/zeichnen.py --bogen x.png  (dazu ein Kontaktbogen zum Ansehen, nicht committen)
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2]))  # art/
import kraemer  # noqa: E402
from kraemer import figure, icon, r, INK, SKIN, SKIN_D  # noqa: E402
from PIL import Image  # noqa: E402

kraemer.OUT = HERE  # finish() speichert hierhin

CREAM, BRICK, GREEN, GOLD, TEAL = (244, 232, 200), (176, 59, 43), (47, 107, 79), (242, 201, 76), (63, 193, 176)
WOOD, WOOD_D, GREY, GREY_D, WHITE = (176, 130, 80), (125, 85, 48), (190, 196, 204), (120, 128, 138), (250, 250, 245)
BLUE, WATER, WATER_L, PURPLE, DARK = (63, 142, 245), (92, 159, 207), (191, 227, 245), (107, 58, 122), (40, 44, 52)
LEAF, LEAF_D, ORANGE, AMBER = (106, 168, 69), (63, 122, 52), (230, 126, 34), (224, 165, 43)
NAMES = []


def fig(name, *a, **k):
    NAMES.append(name); figure(name, *a, **k)


def ico(name, paint):
    NAMES.append(name); icon(name, paint)


# ---------- Requisiten der Figuren ----------
def brause(d):      # Duschkontrolleur: Klemmbrett rechts, Duschbrause links
    r(d, 23, 15, 28, 23, WOOD); r(d, 24, 17, 27, 22, WHITE); r(d, 25, 18, 26, 18, TEAL); r(d, 25, 20, 26, 20, TEAL)
    r(d, 2, 9, 7, 10, GREY); r(d, 4, 11, 5, 15, GREY_D); r(d, 2, 12, 2, 13, TEAL); r(d, 7, 12, 7, 14, TEAL); r(d, 3, 15, 3, 16, TEAL)


def schuerze(d):    # Kioskbesitzer: grüne Schürze, Schnauzbart
    r(d, 11, 17, 20, 24, GREEN); r(d, 13, 15, 13, 17, GREEN); r(d, 18, 15, 18, 17, GREEN); r(d, 14, 19, 17, 21, (36, 84, 62))
    r(d, 13, 12, 18, 12, (90, 60, 40)); r(d, 12, 13, 13, 13, (90, 60, 40)); r(d, 18, 13, 19, 13, (90, 60, 40))


def karton(d):      # Aushilfe: Karton vor dem Bauch
    r(d, 10, 17, 21, 23, WOOD); r(d, 10, 17, 21, 18, WOOD_D); r(d, 15, 17, 16, 23, CREAM)


def strohhut(d):    # Winzer: Strohhut, Rebschere
    r(d, 8, 5, 23, 6, GOLD); r(d, 11, 2, 20, 5, GOLD); r(d, 11, 4, 20, 4, BRICK)
    r(d, 25, 14, 25, 20, GREY); r(d, 27, 14, 27, 20, GREY); r(d, 25, 21, 27, 23, BRICK)
    r(d, 11, 17, 20, 24, (36, 84, 62)); r(d, 14, 19, 17, 21, GREEN)


def eimer(d):       # Erntehelfer: Kopftuch, Eimer mit Trauben
    r(d, 10, 3, 21, 6, BRICK); r(d, 21, 6, 23, 8, BRICK)
    r(d, 23, 19, 28, 25, GREY); r(d, 23, 19, 28, 19, GREY_D); r(d, 24, 17, 27, 18, PURPLE); r(d, 25, 16, 26, 16, PURPLE)


def krone(d):       # Weinkönigin: Krone, Schärpe, Glas
    r(d, 12, 1, 19, 3, GOLD); r(d, 12, 0, 12, 0, GOLD); r(d, 15, 0, 16, 0, GOLD); r(d, 19, 0, 19, 0, GOLD); r(d, 15, 2, 16, 2, BRICK)
    for i in range(8):
        r(d, 10 + i, 16 + i, 12 + i, 16 + i, WHITE)
    r(d, 25, 12, 27, 15, (226, 214, 150)); r(d, 26, 16, 26, 19, WHITE); r(d, 25, 20, 27, 20, WHITE)


def helm(d):        # Feuerwerker: Helm, Reflexstreifen, Zündstab mit Funken
    r(d, 10, 2, 21, 6, GOLD); r(d, 9, 6, 22, 6, AMBER)
    r(d, 9, 19, 22, 20, GOLD); r(d, 7, 19, 8, 20, GOLD); r(d, 23, 19, 24, 20, GOLD)
    r(d, 26, 9, 26, 22, WOOD_D); r(d, 25, 6, 27, 8, GOLD); r(d, 26, 4, 26, 5, WHITE); r(d, 24, 7, 24, 7, WHITE); r(d, 28, 7, 28, 7, WHITE)


def anglerhut(d):   # Angler: Hut, Rute mit Schnur
    r(d, 9, 4, 22, 6, (110, 120, 70)); r(d, 11, 1, 20, 4, (130, 140, 86)); r(d, 13, 2, 13, 2, BRICK)
    for i in range(10):
        r(d, 24 + i // 2, 20 - 2 * i, 24 + i // 2, 21 - 2 * i, WOOD_D)
    r(d, 29, 2, 29, 12, WHITE); r(d, 28, 13, 30, 14, BRICK)


# ---------- Boote und Tiere ----------
def kanu_rumpf(d, c, c_d, y=19):
    r(d, 4, y, 27, y + 5, c); r(d, 2, y, 3, y + 2, c); r(d, 28, y, 29, y + 2, c); r(d, 6, y + 5, 25, y + 6, c_d); r(d, 4, y, 27, y, c_d)
    r(d, 1, y + 8, 6, y + 8, WATER_L); r(d, 12, y + 9, 20, y + 9, WATER_L); r(d, 24, y + 8, 30, y + 8, WATER_L)


def paddler(d, shirt, extra):
    r(d, 12, 7, 19, 13, SKIN); r(d, 14, 10, 14, 11, INK); r(d, 17, 10, 17, 11, INK); r(d, 15, 12, 16, 12, (150, 60, 50))
    r(d, 11, 14, 20, 19, shirt); r(d, 9, 15, 10, 17, shirt); r(d, 21, 15, 22, 17, shirt); r(d, 8, 17, 9, 18, SKIN); r(d, 22, 17, 23, 18, SKIN)
    extra(d)
    for i in range(9):          # Paddel quer vor dem Körper
        r(d, 5 + 2 * i, 20 - i, 6 + 2 * i, 20 - i, WOOD_D)
    r(d, 3, 20, 5, 23, WOOD); r(d, 23, 9, 25, 12, WOOD)


def i_kanu_stefan(d):
    kanu_rumpf(d, BRICK, (140, 40, 30))
    paddler(d, ORANGE, lambda d: (r(d, 12, 5, 19, 7, (70, 50, 40)), r(d, 12, 7, 19, 8, BRICK), r(d, 20, 8, 21, 9, BRICK)))


def i_kanute(d):
    kanu_rumpf(d, GREEN, (36, 84, 62))
    paddler(d, BLUE, lambda d: (r(d, 11, 4, 20, 7, WHITE), r(d, 9, 7, 14, 7, WHITE), r(d, 13, 12, 18, 13, GREY), r(d, 15, 12, 16, 12, (150, 60, 50))))


def i_kanu(d):      # leeres Kanu als Fahrzeug: liegt unter dem Gesicht des Rüthers
    kanu_rumpf(d, WOOD, WOOD_D, 16)
    r(d, 6, 17, 25, 18, (90, 58, 30)); r(d, 10, 17, 11, 20, WOOD_D); r(d, 20, 17, 21, 20, WOOD_D)
    for i in range(7):
        r(d, 22 + i, 15 - i, 23 + i, 15 - i, WOOD_D)
    r(d, 28, 6, 30, 9, WOOD)


def i_dampfer(d):
    r(d, 2, 17, 29, 22, WHITE); r(d, 4, 23, 27, 24, DARK); r(d, 2, 17, 29, 17, BRICK); r(d, 1, 17, 1, 19, WHITE); r(d, 30, 17, 30, 19, WHITE)
    r(d, 7, 10, 24, 16, CREAM); r(d, 7, 10, 24, 10, GREY_D)
    for x in (9, 13, 17, 21):
        r(d, x, 12, x + 1, 14, TEAL)
    for x in (5, 10, 15, 20, 25):
        r(d, x, 19, x + 1, 20, WATER)
    r(d, 14, 4, 18, 9, BRICK); r(d, 14, 4, 18, 5, DARK); r(d, 19, 1, 21, 2, GREY); r(d, 22, 0, 23, 0, GREY)
    r(d, 0, 26, 8, 26, WATER_L); r(d, 12, 27, 20, 27, WATER_L); r(d, 24, 26, 31, 26, WATER_L)


def i_schwan(d):
    r(d, 7, 17, 23, 24, WHITE); r(d, 5, 19, 6, 23, WHITE); r(d, 9, 15, 20, 16, WHITE); r(d, 10, 19, 18, 21, (226, 230, 236)); r(d, 3, 16, 6, 18, WHITE)
    r(d, 20, 8, 22, 18, WHITE); r(d, 20, 5, 25, 8, WHITE); r(d, 26, 6, 28, 7, ORANGE); r(d, 25, 5, 25, 5, DARK); r(d, 23, 6, 23, 6, INK)
    r(d, 2, 26, 10, 26, WATER_L); r(d, 14, 27, 22, 27, WATER_L); r(d, 25, 26, 30, 26, WATER_L)


# ---------- Gegenstände ----------
def i_gespann(d):   # Auto mit Wohnwagen, liegt unter Christians Gesicht
    r(d, 1, 12, 18, 24, WHITE); r(d, 1, 12, 18, 13, GREY); r(d, 1, 19, 18, 20, TEAL); r(d, 4, 15, 9, 18, WATER); r(d, 13, 15, 16, 24, CREAM)
    r(d, 6, 25, 10, 28, DARK); r(d, 7, 26, 9, 27, GREY); r(d, 19, 23, 21, 23, GREY_D)
    r(d, 22, 18, 30, 24, BRICK); r(d, 23, 15, 28, 18, BRICK); r(d, 24, 16, 27, 17, WATER); r(d, 23, 25, 25, 27, DARK); r(d, 27, 25, 29, 27, DARK); r(d, 30, 20, 30, 21, GOLD)


def i_iglu(d):
    for i, w in enumerate((3, 6, 8, 10, 11, 12, 13, 13, 14, 14)):
        r(d, 16 - w, 10 + i * 2 - 2, 15 + w, 11 + i * 2 - 2, TEAL if i % 4 < 2 else (52, 168, 154))
    r(d, 13, 16, 18, 27, (30, 60, 56)); r(d, 15, 16, 16, 27, DARK); r(d, 2, 28, 29, 28, LEAF_D)
    r(d, 1, 24, 1, 28, WOOD_D); r(d, 30, 24, 30, 28, WOOD_D); r(d, 15, 6, 16, 8, GOLD)


def i_markierung(d):
    for x in (3, 9, 15, 21, 27):
        r(d, x, 22, x + 2, 23, WHITE)
    r(d, 3, 27, 29, 28, WHITE); r(d, 3, 22, 4, 28, WHITE); r(d, 28, 22, 29, 28, WHITE)
    r(d, 13, 5, 18, 20, ORANGE); r(d, 14, 3, 17, 5, ORANGE); r(d, 13, 9, 18, 11, WHITE); r(d, 13, 15, 18, 16, WHITE); r(d, 10, 20, 21, 22, ORANGE)


def i_glocke(d):
    r(d, 6, 4, 7, 28, WOOD_D); r(d, 6, 4, 22, 5, WOOD_D); r(d, 4, 28, 10, 29, WOOD_D)
    r(d, 15, 8, 22, 18, GOLD); r(d, 13, 18, 24, 20, GOLD); r(d, 17, 6, 20, 8, AMBER); r(d, 16, 10, 17, 16, (250, 230, 150)); r(d, 18, 21, 19, 23, AMBER)
    r(d, 26, 10, 27, 11, WHITE); r(d, 27, 14, 28, 15, WHITE); r(d, 10, 12, 11, 13, WHITE)


def i_kocher(d):
    r(d, 10, 20, 21, 28, BLUE); r(d, 10, 20, 21, 21, (40, 100, 190)); r(d, 12, 23, 19, 25, WHITE); r(d, 13, 17, 18, 19, GREY_D)
    r(d, 12, 15, 13, 16, ORANGE); r(d, 15, 14, 16, 16, GOLD); r(d, 18, 15, 19, 16, ORANGE)
    r(d, 9, 8, 22, 13, GREY); r(d, 9, 8, 22, 9, GREY_D); r(d, 23, 9, 26, 10, DARK); r(d, 11, 10, 20, 11, (90, 58, 30))
    r(d, 13, 3, 14, 6, WHITE); r(d, 17, 1, 18, 5, WHITE); r(d, 20, 4, 21, 6, WHITE)


def i_dusche(d):
    r(d, 22, 2, 24, 28, GREY); r(d, 10, 2, 24, 4, GREY); r(d, 10, 4, 12, 7, GREY); r(d, 6, 7, 16, 9, GREY_D); r(d, 21, 16, 25, 18, BRICK)
    for x, y in ((6, 11), (9, 13), (12, 11), (15, 13), (7, 16), (11, 17), (14, 16), (8, 20), (12, 21), (10, 24)):
        r(d, x, y, x, y + 1, TEAL)
    r(d, 4, 28, 26, 29, WATER_L)


def i_sprenger(d):
    r(d, 14, 18, 17, 24, GREY); r(d, 10, 25, 21, 26, GREY_D); r(d, 8, 27, 10, 28, GREY_D); r(d, 21, 27, 23, 28, GREY_D); r(d, 13, 15, 18, 17, BRICK)
    for i in range(6):
        r(d, 12 - 2 * i, 13 - i - (i > 3), 13 - 2 * i, 13 - i - (i > 3), TEAL); r(d, 18 + 2 * i, 13 - i - (i > 3), 19 + 2 * i, 13 - i - (i > 3), TEAL)
    r(d, 1, 12, 2, 14, WATER_L); r(d, 29, 12, 30, 14, WATER_L); r(d, 15, 8, 16, 12, TEAL); r(d, 15, 5, 16, 6, WATER_L)


def i_leine(d):
    r(d, 3, 4, 4, 28, WOOD_D); r(d, 27, 4, 28, 28, WOOD_D); r(d, 3, 6, 28, 6, CREAM)
    r(d, 7, 7, 15, 20, TEAL); r(d, 7, 10, 15, 11, WHITE); r(d, 7, 15, 15, 16, WHITE); r(d, 7, 6, 8, 7, WOOD); r(d, 14, 6, 15, 7, WOOD)
    r(d, 19, 7, 22, 15, BRICK); r(d, 19, 14, 24, 16, BRICK); r(d, 20, 6, 21, 7, WOOD)


def i_automat(d):
    r(d, 7, 3, 24, 28, GREY); r(d, 7, 3, 24, 5, GREY_D); r(d, 10, 8, 21, 14, DARK); r(d, 11, 9, 20, 13, TEAL); r(d, 14, 10, 15, 12, WATER_L)
    r(d, 10, 18, 21, 19, DARK); r(d, 12, 19, 19, 24, WHITE); r(d, 14, 21, 17, 22, TEAL); r(d, 22, 8, 22, 9, (91, 181, 90)); r(d, 9, 27, 22, 28, GREY_D)


def i_marke(d):
    r(d, 5, 9, 26, 23, WHITE); r(d, 5, 9, 26, 10, CREAM); r(d, 8, 12, 12, 13, TEAL); r(d, 9, 14, 11, 18, TEAL); r(d, 8, 15, 12, 17, TEAL)
    r(d, 15, 13, 23, 14, GREY_D); r(d, 15, 17, 21, 18, GREY_D); r(d, 19, 19, 24, 22, GOLD); r(d, 20, 20, 23, 21, AMBER)


def i_pumpe(d):
    r(d, 13, 8, 18, 27, GREEN); r(d, 11, 27, 20, 29, GREY_D); r(d, 12, 6, 19, 8, (36, 84, 62)); r(d, 19, 12, 25, 14, GREEN); r(d, 24, 14, 25, 16, GREEN)
    r(d, 5, 4, 13, 5, GREY); r(d, 4, 4, 5, 10, GREY); r(d, 24, 18, 25, 21, TEAL); r(d, 23, 23, 26, 24, TEAL); r(d, 21, 27, 28, 28, WATER_L)


def i_buch(d):
    r(d, 6, 8, 25, 25, BRICK); r(d, 6, 8, 8, 25, (140, 40, 30)); r(d, 9, 24, 25, 26, WHITE); r(d, 12, 11, 22, 13, GOLD); r(d, 14, 16, 20, 20, GOLD); r(d, 16, 17, 18, 19, BRICK)
    r(d, 20, 3, 23, 10, TEAL)


def i_schlafsack(d):
    r(d, 4, 12, 27, 24, BLUE); r(d, 4, 12, 27, 13, (40, 100, 190)); r(d, 8, 12, 8, 24, (40, 100, 190)); r(d, 4, 8, 12, 12, WHITE); r(d, 5, 9, 11, 10, CREAM)
    r(d, 14, 16, 25, 17, (40, 100, 190)); r(d, 14, 20, 25, 21, (40, 100, 190)); r(d, 26, 15, 27, 21, GOLD)


def i_regal(d):
    r(d, 3, 3, 28, 28, WOOD_D); r(d, 5, 5, 26, 10, (90, 58, 30)); r(d, 5, 13, 26, 18, (90, 58, 30)); r(d, 5, 21, 26, 26, (90, 58, 30))
    for x, c in ((6, BRICK), (10, GOLD), (14, TEAL), (18, BRICK), (22, GREEN)):
        r(d, x, 6, x + 2, 10, c)
    for x, c in ((6, GREEN), (11, WHITE), (16, GOLD), (21, BLUE)):
        r(d, x, 14, x + 3, 18, c)
    for x, c in ((6, DARK), (12, DARK), (18, BRICK), (22, BRICK)):
        r(d, x, 22, x + 3, 26, c)


def i_kasse(d):
    r(d, 5, 14, 26, 27, GREY); r(d, 5, 14, 26, 15, GREY_D); r(d, 8, 5, 23, 13, DARK); r(d, 9, 6, 22, 12, TEAL); r(d, 11, 8, 20, 9, WATER_L)
    for y in (17, 20, 23):
        for x in (8, 12, 16):
            r(d, x, y, x + 2, y + 1, WHITE)
    r(d, 21, 17, 24, 25, GOLD); r(d, 21, 19, 24, 20, DARK)


def i_trinkgeld(d):
    r(d, 9, 8, 22, 27, WATER_L); r(d, 9, 8, 22, 9, WHITE); r(d, 8, 6, 23, 7, GREY); r(d, 11, 20, 20, 26, GOLD); r(d, 12, 17, 15, 19, GOLD); r(d, 16, 18, 19, 19, AMBER)
    r(d, 11, 22, 20, 22, AMBER); r(d, 11, 25, 20, 25, AMBER); r(d, 14, 2, 17, 5, GOLD)


def i_pfand(d):
    r(d, 5, 2, 26, 29, GREY); r(d, 5, 2, 26, 4, GREY_D); r(d, 9, 8, 22, 18, DARK); r(d, 11, 10, 20, 16, (20, 24, 30)); r(d, 13, 11, 18, 15, GREEN); r(d, 12, 12, 12, 14, GREEN)
    r(d, 9, 21, 15, 23, TEAL); r(d, 18, 21, 22, 25, WHITE); r(d, 23, 9, 24, 10, BRICK)


def i_postkarten(d):
    r(d, 15, 2, 16, 27, GREY_D); r(d, 10, 27, 21, 29, GREY_D)
    for x, y, c in ((6, 4, WATER), (18, 4, GOLD), (6, 12, GREEN), (18, 12, BRICK), (6, 20, TEAL), (18, 20, PURPLE)):
        r(d, x, y, x + 7, y + 6, WHITE); r(d, x + 1, y + 1, x + 6, y + 4, c)


def i_bollerwagen(d):
    r(d, 5, 12, 26, 20, WOOD); r(d, 5, 12, 26, 13, WOOD_D); r(d, 5, 16, 26, 16, WOOD_D); r(d, 26, 14, 30, 15, WOOD_D); r(d, 30, 10, 31, 15, WOOD_D)
    r(d, 6, 21, 11, 26, DARK); r(d, 8, 23, 9, 24, GREY); r(d, 20, 21, 25, 26, DARK); r(d, 22, 23, 23, 24, GREY)


def i_rebe(d):
    r(d, 15, 4, 16, 28, WOOD_D); r(d, 6, 8, 25, 9, WOOD_D); r(d, 7, 5, 13, 8, LEAF); r(d, 18, 4, 24, 8, LEAF); r(d, 9, 10, 12, 12, LEAF_D); r(d, 20, 10, 24, 12, LEAF_D)
    for x, y in ((8, 13), (20, 14)):
        r(d, x, y, x + 5, y + 3, PURPLE); r(d, x + 1, y + 4, x + 4, y + 6, PURPLE); r(d, x + 2, y + 7, x + 3, y + 8, PURPLE); r(d, x + 1, y + 1, x + 1, y + 1, (160, 110, 180))


def i_trauben(d):
    r(d, 4, 16, 27, 27, WOOD); r(d, 4, 16, 27, 17, WOOD_D); r(d, 4, 21, 27, 22, WOOD_D); r(d, 9, 19, 12, 20, DARK); r(d, 19, 19, 22, 20, DARK)
    r(d, 6, 11, 25, 15, PURPLE); r(d, 9, 8, 22, 11, PURPLE); r(d, 13, 6, 18, 8, PURPLE)
    for x, y in ((8, 12), (13, 9), (18, 12), (22, 13), (15, 13)):
        r(d, x, y, x, y, (160, 110, 180))
    r(d, 17, 3, 21, 5, LEAF)


def i_schreck(d):
    r(d, 4, 12, 22, 17, GREY); r(d, 22, 11, 25, 18, GREY_D); r(d, 4, 12, 5, 17, DARK); r(d, 8, 18, 9, 27, GREY_D); r(d, 17, 18, 18, 27, GREY_D); r(d, 5, 27, 21, 28, GREY_D)
    r(d, 10, 20, 16, 26, BLUE); r(d, 27, 13, 28, 16, GOLD); r(d, 29, 11, 30, 12, ORANGE); r(d, 29, 17, 30, 18, ORANGE); r(d, 30, 14, 31, 15, WHITE)


def i_scheuche(d):
    r(d, 15, 8, 16, 29, WOOD_D); r(d, 4, 14, 27, 15, WOOD_D); r(d, 9, 13, 22, 22, BRICK); r(d, 15, 13, 16, 22, (140, 40, 30)); r(d, 4, 13, 8, 16, BRICK); r(d, 23, 13, 27, 16, BRICK)
    r(d, 12, 6, 19, 12, CREAM); r(d, 14, 8, 14, 9, INK); r(d, 17, 8, 17, 9, INK); r(d, 14, 11, 17, 11, INK); r(d, 9, 5, 22, 6, GOLD); r(d, 12, 2, 19, 5, GOLD)
    r(d, 2, 16, 3, 18, GOLD); r(d, 28, 16, 29, 18, GOLD); r(d, 10, 23, 12, 24, GOLD); r(d, 19, 23, 21, 24, GOLD)


def i_fass(d):
    r(d, 6, 6, 25, 23, WOOD); r(d, 4, 9, 27, 20, WOOD); r(d, 4, 10, 27, 11, GREY_D); r(d, 4, 18, 27, 19, GREY_D); r(d, 10, 6, 10, 23, WOOD_D); r(d, 16, 6, 16, 23, WOOD_D); r(d, 21, 6, 21, 23, WOOD_D)
    r(d, 5, 24, 9, 28, WOOD_D); r(d, 22, 24, 26, 28, WOOD_D); r(d, 5, 28, 26, 29, WOOD_D)
    r(d, 14, 13, 17, 16, GOLD); r(d, 15, 17, 16, 21, GOLD); r(d, 13, 21, 18, 22, AMBER); r(d, 15, 24, 16, 26, (236, 226, 170))


def i_glas(d):
    r(d, 10, 5, 21, 15, WATER_L); r(d, 11, 9, 20, 15, (236, 226, 170)); r(d, 10, 5, 21, 5, WHITE); r(d, 12, 16, 19, 17, WATER_L); r(d, 15, 18, 16, 24, (120, 170, 120)); r(d, 11, 25, 20, 26, (120, 170, 120))
    r(d, 13, 11, 13, 11, WHITE); r(d, 17, 13, 17, 13, WHITE); r(d, 12, 7, 12, 8, WHITE)


def i_ab_schoppen(d):   # Fähigkeits-Icon: voller Römer auf goldenem Grund
    r(d, 3, 3, 28, 28, GOLD); r(d, 5, 5, 26, 26, AMBER)
    r(d, 10, 7, 21, 16, WATER_L); r(d, 11, 9, 20, 16, (250, 240, 190)); r(d, 12, 17, 19, 18, WATER_L); r(d, 15, 19, 16, 23, GREEN); r(d, 11, 24, 20, 25, GREEN)
    r(d, 13, 11, 13, 11, WHITE); r(d, 17, 13, 17, 13, WHITE); r(d, 15, 10, 15, 10, WHITE); r(d, 14, 5, 15, 6, WHITE); r(d, 18, 4, 19, 5, WHITE)


def i_boje(d):
    r(d, 12, 6, 19, 22, BRICK); r(d, 10, 14, 21, 22, BRICK); r(d, 12, 12, 19, 14, WHITE); r(d, 14, 3, 17, 6, DARK); r(d, 15, 1, 16, 2, GOLD)
    r(d, 4, 23, 27, 24, WATER); r(d, 2, 26, 10, 26, WATER_L); r(d, 16, 27, 26, 27, WATER_L)


def i_ziel(d):
    r(d, 12, 14, 19, 22, GOLD); r(d, 10, 18, 21, 22, GOLD); r(d, 15, 2, 16, 14, DARK)
    for y in range(3):
        for x in range(5):
            r(d, 17 + 2 * x, 2 + 2 * y, 18 + 2 * x, 3 + 2 * y, WHITE if (x + y) % 2 else DARK)
    r(d, 4, 23, 27, 24, WATER); r(d, 2, 26, 10, 26, WATER_L); r(d, 16, 27, 26, 27, WATER_L)


def i_strudel(d):
    r(d, 8, 6, 23, 7, WATER_L); r(d, 5, 8, 7, 11, WATER_L); r(d, 24, 8, 26, 20, WATER_L); r(d, 4, 12, 5, 20, WATER_L); r(d, 6, 21, 9, 23, WATER_L); r(d, 10, 24, 21, 25, WATER_L); r(d, 22, 21, 24, 23, WATER_L)
    r(d, 11, 11, 20, 12, WHITE); r(d, 9, 13, 10, 17, WHITE); r(d, 11, 18, 18, 19, WHITE); r(d, 19, 14, 20, 17, WHITE); r(d, 14, 14, 16, 16, WATER)


def i_flaschenpost(d):
    r(d, 8, 12, 23, 20, GREEN); r(d, 24, 14, 28, 18, GREEN); r(d, 29, 15, 30, 17, WOOD); r(d, 8, 12, 23, 13, (36, 84, 62)); r(d, 11, 14, 20, 18, WHITE); r(d, 13, 15, 18, 15, GREY_D); r(d, 13, 17, 16, 17, GREY_D)
    r(d, 3, 22, 28, 23, WATER); r(d, 2, 25, 10, 25, WATER_L); r(d, 16, 26, 26, 26, WATER_L)


def i_werbeboje(d):
    r(d, 12, 16, 19, 23, GOLD); r(d, 10, 19, 21, 23, GOLD); r(d, 15, 10, 16, 16, DARK); r(d, 6, 2, 25, 11, WHITE); r(d, 6, 2, 25, 3, BRICK)
    r(d, 9, 5, 14, 9, AMBER); r(d, 10, 6, 13, 8, GOLD); r(d, 17, 5, 23, 6, GREY_D); r(d, 17, 8, 21, 9, GREY_D)
    r(d, 4, 24, 27, 25, WATER); r(d, 2, 27, 10, 27, WATER_L); r(d, 16, 28, 26, 28, WATER_L)


def i_steg(d):      # Bild auf der Startfläche: Holzsteg von oben
    r(d, 1, 1, 30, 30, WOOD)
    for y in (1, 7, 13, 19, 25):
        r(d, 1, y + 5, 30, y + 5, WOOD_D)
    for x, y in ((6, 3), (22, 9), (12, 15), (26, 21), (8, 27)):
        r(d, x, y, x, y + 1, WOOD_D)
    r(d, 1, 1, 2, 30, WOOD_D); r(d, 29, 1, 30, 30, WOOD_D); r(d, 3, 3, 4, 4, GREY_D); r(d, 27, 27, 28, 28, GREY_D)


def i_wohnwagen(d):
    r(d, 3, 7, 25, 22, WHITE); r(d, 3, 7, 25, 8, GREY); r(d, 3, 15, 25, 16, TEAL); r(d, 6, 10, 12, 14, WATER); r(d, 17, 10, 21, 22, CREAM); r(d, 20, 15, 20, 16, GOLD)
    r(d, 9, 23, 14, 27, DARK); r(d, 11, 24, 12, 25, GREY); r(d, 26, 20, 30, 21, GREY_D); r(d, 29, 22, 30, 24, GREY_D); r(d, 28, 25, 31, 25, GREY_D)
    r(d, 7, 4, 9, 6, BRICK); r(d, 13, 3, 15, 6, GOLD); r(d, 19, 4, 21, 6, BRICK)   # die Raketenbatterien stehen schon auf dem Dach


def i_stuetze(d):
    r(d, 13, 4, 18, 22, GREY); r(d, 13, 4, 18, 5, GREY_D); r(d, 14, 8, 17, 9, GREY_D); r(d, 14, 13, 17, 14, GREY_D); r(d, 9, 23, 22, 25, GREY_D); r(d, 7, 26, 24, 27, DARK)
    r(d, 19, 9, 25, 10, DARK); r(d, 25, 9, 26, 15, DARK); r(d, 24, 15, 28, 17, BRICK)


def i_vorzelt(d):
    for i in range(8):
        r(d, 3, 6 + i, 28, 6 + i, BRICK if (i // 2) % 2 == 0 else WHITE)
    r(d, 2, 14, 29, 15, GREY_D); r(d, 4, 16, 5, 28, GREY); r(d, 26, 16, 27, 28, GREY); r(d, 6, 16, 25, 27, CREAM); r(d, 13, 18, 18, 27, (214, 200, 170)); r(d, 2, 28, 29, 29, LEAF_D)


def i_zuendpult(d):
    r(d, 4, 12, 27, 26, DARK); r(d, 4, 12, 27, 13, GREY_D); r(d, 6, 27, 8, 29, GREY_D); r(d, 23, 27, 25, 29, GREY_D)
    r(d, 7, 15, 12, 20, BRICK); r(d, 8, 16, 11, 19, (230, 90, 70)); r(d, 15, 15, 16, 16, GOLD); r(d, 19, 15, 20, 16, (91, 181, 90)); r(d, 23, 15, 24, 16, GOLD)
    r(d, 15, 19, 24, 20, GREY); r(d, 15, 22, 24, 23, GREY); r(d, 18, 8, 19, 12, GREY); r(d, 17, 6, 20, 8, GOLD)
    r(d, 28, 16, 31, 16, BRICK); r(d, 28, 20, 31, 20, GOLD)


def bogen(path):
    """Kontaktbogen aller Bilder auf hellem und dunklem Grund, x2, zum Ansehen."""
    cols, cell = 10, 72
    rows = (len(NAMES) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * cell, rows * cell * 2), (134, 181, 82, 255))
    sheet.paste((27, 46, 28, 255), (0, rows * cell, cols * cell, rows * cell * 2))
    for i, n in enumerate(NAMES):
        im = Image.open(HERE / f"{n}.png")
        for k in range(2):
            sheet.alpha_composite(im, ((i % cols) * cell + 4, (i // cols) * cell + 4 + k * rows * cell))
    sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(path)
    print("Bogen", path, len(NAMES), "Bilder")


if __name__ == "__main__":
    W2, W2D = (250, 250, 245), (206, 212, 220)
    fig("q-kontrolle", W2, W2D, (120, 70, 40), legs=(40, 60, 110), shoes=WHITE, hair_style="short", extra=brause, collar=TEAL, smile=False)
    fig("q-kioskmann", CREAM, (214, 200, 170), (120, 110, 100), legs=(70, 60, 50), hair_style="bald", extra=schuerze, smile=False)
    fig("q-aushilfe", BRICK, (140, 40, 30), BLUE, legs=(60, 66, 80), shoes=WHITE, hair_style="cap", extra=karton)
    fig("q-winzer", (120, 140, 90), (90, 110, 66), (150, 150, 156), legs=(90, 70, 50), shoes=(70, 50, 30), hair_style="bald", extra=strohhut, smile=False)
    fig("q-leser", (70, 110, 170), (50, 84, 140), (90, 50, 30), legs=(70, 110, 170), shoes=(70, 50, 30), hair_style="short", extra=eimer)
    fig("q-weinkoenigin", (150, 40, 70), (116, 26, 52), (240, 214, 130), legs=SKIN_D, shoes=(116, 26, 52), hair_style="long", extra=krone)
    fig("q-feuerwerker", DARK, (24, 28, 34), (60, 40, 30), legs=DARK, shoes=(20, 20, 24), hair_style="bald", extra=helm, smile=False)
    fig("q-angler", (110, 120, 70), (84, 94, 50), (150, 150, 156), legs=(90, 100, 110), shoes=(47, 107, 79), hair_style="bald", extra=anglerhut, smile=False)
    for n, f in [("q-kanu-stefan", i_kanu_stefan), ("q-kanute", i_kanute), ("q-kanu", i_kanu), ("q-dampfer", i_dampfer), ("q-schwan", i_schwan),
                 ("q-gespann", i_gespann), ("q-iglu", i_iglu), ("q-markierung", i_markierung), ("q-glocke", i_glocke), ("q-kocher", i_kocher),
                 ("q-dusche", i_dusche), ("q-sprenger", i_sprenger), ("q-leine", i_leine), ("q-automat", i_automat), ("q-marke", i_marke),
                 ("q-pumpe", i_pumpe), ("q-buch", i_buch), ("q-schlafsack", i_schlafsack), ("q-regal", i_regal), ("q-kasse", i_kasse),
                 ("q-trinkgeld", i_trinkgeld), ("q-pfand", i_pfand), ("q-postkarten", i_postkarten), ("q-bollerwagen", i_bollerwagen),
                 ("q-rebe", i_rebe), ("q-trauben", i_trauben), ("q-schreck", i_schreck), ("q-scheuche", i_scheuche), ("q-fass", i_fass),
                 ("q-glas", i_glas), ("ab-schoppen", i_ab_schoppen), ("q-boje", i_boje), ("q-ziel", i_ziel), ("q-strudel", i_strudel),
                 ("q-flaschenpost", i_flaschenpost), ("q-werbeboje", i_werbeboje), ("q-steg", i_steg), ("q-wohnwagen", i_wohnwagen),
                 ("q-stuetze", i_stuetze), ("q-vorzelt", i_vorzelt), ("q-zuendpult", i_zuendpult)]:
        ico(n, f)
    if "--bogen" in sys.argv:
        bogen(sys.argv[sys.argv.index("--bogen") + 1])
