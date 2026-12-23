"""Lichterkrieg mit den Rubberts (Dezember 2027), Agent A: Gegenstände, Figuren und die Kulisse der Missionen, gezeichnet im Stil der
q-*.png (64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur; Kulisse 320x180, NEAREST x4). Kein Bildmodell, keine Fotos.
Stefan und Vater Rubbert sind die gemeinsamen Figuren (art/q-bernd.png, art/q-vater-rubbert.png, nur gelesen) mit Requisit darüber.
Aufruf im Projektordner: python -B art/jahr/m12-lichterkrieg/a/zeichnen.py   (mit --bogen zusätzlich ein Kontaktbogen nach argv[2])
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent
ART = OUT.parents[2]
sys.path.insert(0, str(ART))
import kraemer as K  # Kontur und Raster (nur lesen)

K.OUT = OUT
r, INK = K.r, K.INK
STEEL, STEEL_D, DARK, BLACK = (190, 196, 204), (110, 118, 130), (60, 66, 78), (30, 32, 38)
RED, RED_D, GOLD, AMBER, GREEN, GREEN_D, TEAL = (176, 59, 43), (122, 40, 24), (242, 201, 76), (224, 165, 43), (91, 181, 90), (47, 107, 79), (63, 193, 176)
CREAM, WHITE, WOOD, WOOD_D, BLUE, SNOW, SNOW_D = (244, 232, 200), (250, 250, 245), (138, 93, 54), (90, 58, 30), (63, 142, 245), (244, 248, 251), (185, 201, 216)
BROWN, PINK, ORANGE = (150, 104, 60), (236, 150, 130), (224, 100, 43)


def lichter(d, pts, farben=(GOLD, RED, TEAL, GOLD, GREEN)):
    for i, (x, y) in enumerate(pts):
        r(d, x, y, x + 1, y + 1, farben[i % len(farben)])


# ---------- Gegenstände ----------
def stromkasten(d):
    r(d, 6, 3, 25, 29, STEEL); r(d, 6, 27, 25, 29, STEEL_D); r(d, 15, 4, 16, 28, STEEL_D); r(d, 13, 14, 14, 17, BLACK)
    r(d, 8, 6, 13, 11, GOLD); r(d, 10, 7, 11, 8, BLACK); r(d, 9, 9, 10, 10, BLACK); r(d, 18, 6, 23, 9, WHITE); r(d, 18, 11, 23, 12, DARK); r(d, 18, 14, 23, 15, DARK)
    r(d, 18, 19, 20, 21, GREEN); r(d, 22, 19, 23, 21, RED)


def kabeltrommel(d):
    r(d, 8, 5, 23, 26, ORANGE); r(d, 6, 8, 25, 23, ORANGE); r(d, 10, 9, 21, 22, BLACK); r(d, 12, 11, 19, 20, AMBER); r(d, 14, 13, 17, 18, DARK)
    r(d, 5, 27, 26, 29, STEEL_D); r(d, 24, 22, 29, 23, BLACK); r(d, 28, 20, 29, 23, BLACK); r(d, 27, 17, 30, 19, WHITE)


def steckdose(d):
    r(d, 8, 6, 23, 25, WHITE); r(d, 8, 23, 23, 25, STEEL); r(d, 11, 9, 20, 20, CREAM); r(d, 13, 13, 14, 15, BLACK); r(d, 17, 13, 18, 15, BLACK)
    r(d, 15, 9, 16, 10, STEEL_D); r(d, 15, 19, 16, 20, STEEL_D); lichter(d, [(4, 4), (26, 4), (4, 27), (26, 27)])


def steckerturm(d):
    for i, y in enumerate((23, 18, 13, 8)):
        x = 5 + (i % 2) * 3
        r(d, x, y, x + 18, y + 4, WHITE); r(d, x, y + 3, x + 18, y + 4, STEEL)
        for k in (2, 7, 12):
            r(d, x + k, y + 1, x + k + 2, y + 2, BLACK)
        r(d, x + 16, y + 1, x + 17, y + 2, RED)
    r(d, 14, 3, 17, 7, BLACK); r(d, 15, 1, 16, 3, STEEL_D)


def rentier(d):
    r(d, 8, 13, 23, 24, BROWN); r(d, 6, 15, 25, 22, BROWN); r(d, 8, 22, 23, 24, WOOD_D)
    r(d, 9, 25, 12, 29, BROWN); r(d, 19, 25, 22, 29, BROWN); r(d, 9, 29, 12, 29, BLACK); r(d, 19, 29, 22, 29, BLACK)
    r(d, 18, 5, 27, 14, BROWN); r(d, 26, 8, 29, 12, BROWN); r(d, 28, 9, 30, 11, RED); r(d, 21, 8, 22, 9, BLACK)
    r(d, 18, 1, 19, 5, WOOD_D); r(d, 16, 2, 18, 3, WOOD_D); r(d, 23, 1, 24, 5, WOOD_D); r(d, 24, 2, 26, 3, WOOD_D)
    r(d, 10, 15, 11, 16, WHITE); r(d, 14, 17, 15, 18, WHITE); r(d, 19, 16, 20, 17, WHITE); r(d, 5, 16, 6, 18, CREAM)


def rentier_platt(d):
    r(d, 3, 22, 28, 27, BROWN); r(d, 5, 20, 20, 22, BROWN); r(d, 3, 26, 28, 27, WOOD_D); r(d, 22, 19, 29, 23, BROWN); r(d, 28, 21, 30, 22, RED)
    r(d, 20, 16, 21, 19, WOOD_D); r(d, 25, 16, 26, 19, WOOD_D); r(d, 8, 23, 9, 24, WHITE); r(d, 14, 24, 15, 25, WHITE); r(d, 11, 18, 12, 20, STEEL)


def zeitschaltuhr(d):
    r(d, 8, 5, 23, 28, WHITE); r(d, 8, 26, 23, 28, STEEL); r(d, 10, 7, 21, 18, CREAM); r(d, 15, 8, 16, 13, BLACK); r(d, 15, 12, 19, 13, BLACK)
    for x, y in ((15, 7), (20, 12), (15, 17), (10, 12)):
        r(d, x, y, x + 1, y + 1, RED)
    r(d, 12, 21, 13, 24, BLACK); r(d, 18, 21, 19, 24, BLACK)


def lichterkette(d):
    r(d, 5, 9, 26, 10, GREEN_D); r(d, 5, 9, 6, 22, GREEN_D); r(d, 5, 21, 26, 22, GREEN_D); r(d, 25, 9, 26, 22, GREEN_D); r(d, 10, 14, 21, 15, GREEN_D); r(d, 10, 14, 11, 18, GREEN_D); r(d, 10, 17, 21, 18, GREEN_D)
    lichter(d, [(8, 6), (14, 11), (20, 6), (27, 13), (22, 23), (15, 19), (9, 23), (3, 15), (16, 12)])


def plaetzchen(d):
    r(d, 6, 12, 25, 27, RED); r(d, 6, 25, 25, 27, RED_D); r(d, 5, 9, 26, 13, GOLD); r(d, 5, 12, 26, 13, AMBER)
    r(d, 13, 15, 18, 22, CREAM); r(d, 11, 17, 20, 20, CREAM); r(d, 15, 18, 16, 19, AMBER); r(d, 14, 5, 17, 8, GOLD); r(d, 15, 3, 16, 5, GOLD)


def gabenteller(d):
    r(d, 4, 19, 27, 24, WHITE); r(d, 7, 25, 24, 26, STEEL)
    r(d, 7, 14, 12, 19, AMBER); r(d, 9, 12, 10, 14, AMBER); r(d, 14, 11, 19, 18, RED); r(d, 16, 9, 17, 11, GREEN_D); r(d, 21, 15, 25, 19, WOOD); r(d, 22, 16, 23, 17, CREAM)
    r(d, 12, 17, 14, 19, GOLD); r(d, 19, 17, 21, 19, WOOD_D)


def klingel(d):
    r(d, 10, 5, 21, 27, GOLD); r(d, 10, 25, 21, 27, AMBER); r(d, 13, 9, 18, 14, WHITE); r(d, 14, 10, 17, 13, RED); r(d, 13, 18, 18, 22, CREAM); r(d, 14, 19, 17, 19, BLACK); r(d, 14, 21, 16, 21, BLACK)
    r(d, 5, 8, 6, 9, GOLD); r(d, 3, 12, 4, 13, GOLD); r(d, 25, 8, 26, 9, GOLD); r(d, 27, 12, 28, 13, GOLD)


def lightning(d):
    r(d, 14, 18, 17, 28, WOOD_D); r(d, 10, 28, 21, 29, WOOD_D)
    r(d, 6, 3, 25, 20, BLACK); r(d, 7, 4, 24, 19, WHITE)
    for x, y in ((9, 6), (12, 6), (9, 9), (20, 6), (22, 9), (9, 15), (12, 17), (20, 15), (22, 17), (18, 12), (11, 12)):
        r(d, x, y, x + 1, y + 1, BLACK)
    r(d, 16, 6, 17, 9, AMBER); r(d, 14, 9, 17, 10, AMBER); r(d, 14, 11, 15, 13, AMBER); r(d, 13, 14, 14, 15, AMBER)


def geschenkberg(d):
    for x, y, w, h, c, b in ((3, 19, 11, 10, RED, GOLD), (15, 17, 13, 12, GREEN, RED), (8, 9, 12, 9, BLUE, GOLD), (19, 7, 8, 9, GOLD, RED), (11, 2, 8, 6, TEAL, WHITE)):
        r(d, x, y, x + w, y + h, c); r(d, x + w // 2, y, x + w // 2 + 1, y + h, b); r(d, x, y + h // 2, x + w, y + h // 2, b)
    r(d, 13, 0, 15, 1, WHITE); r(d, 16, 0, 18, 1, WHITE)


def schrank(d):
    r(d, 5, 2, 26, 29, WOOD); r(d, 5, 2, 26, 4, WOOD_D); r(d, 5, 27, 26, 29, WOOD_D); r(d, 15, 5, 16, 26, WOOD_D)
    r(d, 7, 7, 13, 24, BROWN); r(d, 18, 7, 24, 24, BROWN); r(d, 12, 15, 13, 17, GOLD); r(d, 18, 15, 19, 17, GOLD); r(d, 22, 25, 27, 27, RED); r(d, 24, 24, 25, 25, GOLD)


def schneemann(d):
    r(d, 8, 16, 23, 28, SNOW); r(d, 6, 19, 25, 26, SNOW); r(d, 8, 27, 23, 28, SNOW_D); r(d, 11, 7, 20, 16, SNOW); r(d, 10, 9, 21, 14, SNOW)
    r(d, 13, 10, 14, 11, BLACK); r(d, 17, 10, 18, 11, BLACK); r(d, 15, 12, 19, 13, ORANGE); r(d, 15, 19, 16, 20, BLACK); r(d, 15, 23, 16, 24, BLACK)
    r(d, 10, 15, 21, 16, RED); r(d, 20, 16, 21, 20, RED); r(d, 11, 3, 20, 6, BLACK); r(d, 9, 6, 22, 7, BLACK)


def naehkasten(d):
    r(d, 5, 14, 26, 27, WOOD); r(d, 5, 25, 26, 27, WOOD_D); r(d, 5, 14, 26, 15, WOOD_D); r(d, 12, 9, 19, 14, WOOD_D); r(d, 14, 11, 17, 12, (0, 0, 0, 0))
    r(d, 8, 18, 11, 22, RED); r(d, 14, 18, 17, 22, BLUE); r(d, 20, 18, 23, 22, GOLD); r(d, 22, 4, 23, 14, STEEL); r(d, 24, 6, 25, 14, STEEL)


def nadel(d):
    for i in range(22):
        r(d, 5 + i, 26 - i, 6 + i, 27 - i, STEEL)
    r(d, 26, 3, 29, 6, RED); r(d, 4, 27, 5, 28, DARK)


def geblaese(d):
    r(d, 6, 12, 25, 27, DARK); r(d, 6, 25, 25, 27, BLACK); r(d, 9, 14, 22, 24, STEEL_D); r(d, 11, 16, 20, 22, BLACK); r(d, 15, 16, 16, 22, STEEL); r(d, 11, 18, 20, 19, STEEL)
    r(d, 12, 5, 19, 12, STEEL); r(d, 13, 3, 18, 5, STEEL_D); r(d, 26, 20, 30, 21, BLACK); r(d, 22, 13, 23, 14, GREEN)


def lautsprecher(d):
    r(d, 8, 3, 23, 29, BLACK); r(d, 10, 5, 21, 12, DARK); r(d, 13, 7, 18, 10, STEEL_D); r(d, 10, 15, 21, 26, DARK); r(d, 12, 17, 19, 24, STEEL_D); r(d, 14, 19, 17, 22, BLACK)
    r(d, 3, 8, 4, 9, GOLD); r(d, 1, 13, 2, 14, GOLD); r(d, 27, 8, 28, 9, GOLD); r(d, 29, 13, 30, 14, GOLD); r(d, 26, 2, 27, 3, RED)


def plakette(d):
    r(d, 9, 5, 22, 26, GREEN); r(d, 5, 9, 26, 22, GREEN); r(d, 7, 7, 24, 24, GREEN); r(d, 10, 10, 21, 21, WHITE)
    r(d, 12, 15, 14, 17, GREEN_D); r(d, 14, 17, 15, 19, GREEN_D); r(d, 16, 13, 17, 17, GREEN_D); r(d, 18, 11, 19, 14, GREEN_D)


def pruefkoffer(d):
    r(d, 4, 11, 27, 27, DARK); r(d, 4, 25, 27, 27, BLACK); r(d, 4, 17, 27, 18, STEEL_D); r(d, 12, 6, 19, 11, STEEL_D); r(d, 14, 8, 17, 9, (0, 0, 0, 0)); r(d, 14, 16, 17, 19, GOLD)
    for x in (7, 11, 20, 24):
        r(d, x, 21, x + 2, 23, GREEN)
    r(d, 6, 13, 10, 15, WHITE)


def feuerloescher(d):
    r(d, 10, 10, 21, 28, RED); r(d, 10, 26, 21, 28, RED_D); r(d, 12, 6, 19, 10, STEEL_D); r(d, 14, 3, 17, 6, BLACK); r(d, 17, 4, 23, 5, BLACK); r(d, 22, 5, 23, 12, BLACK)
    r(d, 12, 14, 19, 20, WHITE); r(d, 14, 16, 17, 16, RED); r(d, 14, 18, 16, 18, RED); r(d, 11, 12, 12, 24, (220, 110, 90))


def schild(d):
    r(d, 15, 14, 16, 29, WOOD_D); r(d, 4, 2, 27, 15, WHITE); r(d, 4, 2, 27, 3, RED); r(d, 4, 14, 27, 15, RED)
    for y, xs in ((6, ((6, 11), (13, 18), (20, 25))), (9, ((6, 9), (11, 19), (21, 25))), (12, ((8, 23),))):
        for a, b in xs:
            r(d, a, y, b, y, BLACK)
    lichter(d, [(6, 17), (10, 19), (21, 17), (24, 19)])


def muetze(d):
    r(d, 4, 19, 27, 27, WOOD); r(d, 4, 25, 27, 27, WOOD_D)
    r(d, 8, 10, 19, 19, RED); r(d, 10, 6, 17, 10, RED); r(d, 12, 3, 15, 6, RED); r(d, 7, 17, 20, 19, WHITE); r(d, 14, 1, 17, 4, WHITE)
    r(d, 20, 13, 25, 19, RED); r(d, 19, 17, 26, 19, WHITE)


def moai(d):
    r(d, 8, 2, 23, 27, (125, 116, 104)); r(d, 8, 2, 23, 5, (154, 145, 132)); r(d, 8, 10, 23, 11, (94, 86, 76)); r(d, 11, 12, 12, 13, BLACK); r(d, 19, 12, 20, 13, BLACK)
    r(d, 14, 12, 17, 20, (94, 86, 76)); r(d, 12, 22, 19, 23, (77, 70, 62)); r(d, 6, 26, 25, 29, (94, 86, 76)); r(d, 6, 12, 7, 18, (125, 116, 104)); r(d, 24, 12, 25, 18, (125, 116, 104))


# Palme an der Poolbar (Tür 17): erst kahl, umwickelt leuchtet sie
def palme(d):
    for i, y in enumerate(range(12, 30, 3)):
        x = 14 + (i % 3 == 1)
        r(d, x, y, x + 4, y + 2, BROWN); r(d, x, y + 2, x + 4, y + 2, WOOD_D)
    r(d, 11, 28, 22, 30, (209, 187, 136))
    for x0, y0, x1, y1 in ((9, 5, 23, 9), (4, 7, 11, 10), (21, 7, 28, 10), (2, 10, 6, 14), (26, 10, 30, 14), (8, 2, 13, 6), (19, 2, 24, 6), (8, 10, 11, 15), (21, 10, 24, 15)):
        r(d, x0, y0, x1, y1, GREEN)
    for x0, y0, x1, y1 in ((9, 9, 23, 9), (4, 10, 11, 10), (21, 10, 28, 10), (2, 13, 4, 14), (28, 13, 30, 14), (8, 14, 11, 15), (21, 14, 24, 15)):
        r(d, x0, y0, x1, y1, GREEN_D)
    r(d, 13, 10, 15, 12, WOOD); r(d, 17, 10, 19, 12, WOOD)


def palme_licht(d):
    palme(d)
    lichter(d, [(13, 15), (18, 17), (13, 20), (18, 22), (13, 25), (18, 27), (3, 13), (6, 8), (11, 4), (15, 7), (20, 4), (25, 8), (28, 13), (9, 13), (22, 13)])


def kugel(d):
    r(d, 9, 9, 22, 26, RED); r(d, 7, 12, 24, 23, RED); r(d, 9, 24, 22, 26, RED_D); r(d, 11, 11, 13, 14, (220, 110, 90)); r(d, 7, 17, 24, 18, GOLD)
    r(d, 13, 5, 18, 9, GOLD); r(d, 15, 2, 16, 5, STEEL_D)


def stern(d):
    r(d, 14, 1, 17, 30, GOLD); r(d, 1, 14, 30, 17, GOLD); r(d, 12, 6, 19, 25, GOLD); r(d, 6, 12, 25, 19, GOLD); r(d, 10, 10, 21, 21, GOLD)
    r(d, 7, 7, 9, 9, AMBER); r(d, 22, 7, 24, 9, AMBER); r(d, 7, 22, 9, 24, AMBER); r(d, 22, 22, 24, 24, AMBER); r(d, 13, 13, 18, 18, WHITE); r(d, 15, 11, 16, 20, WHITE); r(d, 11, 15, 20, 16, WHITE)


def duftbaum(d):
    r(d, 15, 1, 16, 6, STEEL_D); r(d, 13, 6, 18, 10, GREEN); r(d, 10, 10, 21, 15, GREEN); r(d, 7, 15, 24, 21, GREEN); r(d, 5, 21, 26, 25, GREEN); r(d, 13, 25, 18, 28, GREEN_D)
    r(d, 12, 17, 19, 20, WHITE); r(d, 14, 18, 17, 18, GREEN_D)


def wurst(d):
    r(d, 4, 20, 27, 26, STEEL); r(d, 4, 25, 27, 26, STEEL_D)
    r(d, 6, 13, 25, 19, (150, 80, 50)); r(d, 4, 14, 27, 17, (150, 80, 50)); r(d, 8, 13, 23, 14, (190, 110, 70)); r(d, 10, 16, 11, 19, WOOD_D); r(d, 16, 16, 17, 19, WOOD_D); r(d, 21, 16, 22, 19, WOOD_D)


def schneeball(d):
    r(d, 9, 10, 22, 25, SNOW); r(d, 7, 13, 24, 22, SNOW); r(d, 9, 23, 22, 25, SNOW_D); r(d, 11, 12, 13, 14, WHITE); r(d, 4, 6, 5, 7, SNOW); r(d, 25, 5, 26, 6, SNOW); r(d, 27, 26, 28, 27, SNOW)


def schneekanone(d):
    r(d, 9, 20, 22, 23, DARK); r(d, 7, 24, 12, 29, BLACK); r(d, 19, 24, 24, 29, BLACK); r(d, 8, 25, 11, 28, STEEL_D); r(d, 20, 25, 23, 28, STEEL_D)
    r(d, 8, 9, 23, 20, BLUE); r(d, 10, 11, 21, 18, DARK); r(d, 15, 11, 16, 18, STEEL); r(d, 10, 14, 21, 15, STEEL)
    for x, y in ((3, 4), (7, 2), (13, 3), (19, 1), (25, 4), (28, 8), (1, 9)):
        r(d, x, y, x + 1, y + 1, SNOW)


def bowle(d):
    r(d, 5, 15, 26, 26, DARK); r(d, 7, 26, 24, 28, BLACK); r(d, 3, 14, 28, 16, STEEL_D); r(d, 7, 17, 24, 19, RED_D)
    r(d, 6, 10, 25, 11, STEEL); r(d, 12, 5, 19, 10, WHITE); r(d, 13, 3, 18, 5, WHITE); r(d, 14, 0, 17, 3, AMBER); r(d, 15, 0, 16, 1, GOLD); r(d, 9, 28, 11, 30, STEEL_D); r(d, 20, 28, 22, 30, STEEL_D)


def kamin(d):
    r(d, 4, 4, 27, 29, RED_D); r(d, 4, 4, 27, 7, WOOD); r(d, 8, 12, 23, 29, BLACK)
    for y in (9, 14, 19, 24):
        r(d, 4, y, 7, y, (90, 30, 18)); r(d, 24, y, 27, y, (90, 30, 18))
    r(d, 12, 20, 19, 28, ORANGE); r(d, 14, 17, 17, 28, AMBER); r(d, 15, 22, 16, 28, GOLD); r(d, 9, 27, 22, 29, WOOD_D)
    r(d, 9, 2, 12, 4, RED); r(d, 19, 2, 22, 4, RED)


def futterkutter(d):
    r(d, 3, 9, 22, 24, WHITE); r(d, 22, 13, 29, 24, WHITE); r(d, 23, 14, 27, 18, BLUE); r(d, 3, 22, 29, 24, STEEL)
    r(d, 5, 12, 20, 16, BLUE); r(d, 7, 13, 12, 15, WHITE); r(d, 14, 13, 18, 15, WHITE); r(d, 5, 18, 20, 19, RED)
    r(d, 6, 24, 11, 29, BLACK); r(d, 20, 24, 25, 29, BLACK); r(d, 8, 26, 9, 27, STEEL); r(d, 22, 26, 23, 27, STEEL); r(d, 9, 5, 14, 9, TEAL); r(d, 15, 7, 17, 9, TEAL)


def steuerbescheid(d):
    r(d, 5, 8, 26, 25, CREAM); r(d, 5, 23, 26, 25, (214, 200, 166)); r(d, 5, 8, 26, 9, (214, 200, 166))
    for k in range(10):
        r(d, 6 + k, 9 + k // 1, 6 + k, 9 + k, (214, 200, 166)); r(d, 25 - k, 9 + k, 25 - k, 9 + k, (214, 200, 166))
    r(d, 14, 8, 17, 25, RED); r(d, 5, 15, 26, 17, RED); r(d, 12, 13, 19, 19, RED); r(d, 14, 15, 17, 17, GOLD); r(d, 19, 20, 24, 22, BLACK)


# ---------- Figuren: gemeinsame Figur + Requisit ----------
def ueber(name, basis, paint):
    im = Image.open(ART / f"{basis}.png").convert("RGBA")
    paint(ImageDraw.Draw(im))
    im.save(OUT / f"{name}.png")
    print("ok", name)


def box(d, x0, y0, x1, y1, c):  # Kasten mit Kontur, in echten Pixeln
    d.rectangle((x0 - 1, y0 - 1, x1 + 1, y1 + 1), fill=INK); d.rectangle((x0, y0, x1, y1), fill=c)


def stefan_schild(d):  # Schild „Lichter sind Klassenkampf“ an der Stange
    box(d, 50, 22, 52, 56, WOOD_D); box(d, 38, 4, 62, 22, WHITE)
    d.rectangle((38, 4, 62, 6), fill=RED)
    for y, a, b in ((10, 41, 59), (14, 41, 55), (18, 44, 59)):
        d.rectangle((a, y, b, y + 1), fill=BLACK)


def stefan_tuev(d):  # Helm und Klemmbrett
    box(d, 20, 1, 44, 8, GOLD); d.rectangle((18, 8, 46, 9), fill=INK); d.rectangle((19, 7, 45, 8), fill=AMBER)
    box(d, 42, 30, 56, 48, WOOD); d.rectangle((44, 33, 54, 46), fill=WHITE)
    for y in (36, 39, 42):
        d.rectangle((46, y, 52, y), fill=BLACK)
    d.rectangle((47, 29, 51, 31), fill=STEEL_D); d.rectangle((45, 44, 48, 46), fill=GREEN)


def stefan_bescheid(d):  # Stapel Umschläge mit Schleife
    box(d, 42, 32, 60, 46, CREAM); d.rectangle((42, 36, 60, 37), fill=(214, 200, 166)); d.rectangle((42, 41, 60, 42), fill=(214, 200, 166))
    d.rectangle((50, 32, 52, 46), fill=RED); d.rectangle((42, 38, 60, 39), fill=RED); box(d, 48, 27, 54, 31, RED)


def vater_licht(d):  # Lichterkette quer über Bauch und Schultern
    for x, y, c in ((16, 30, GOLD), (22, 34, RED), (28, 37, TEAL), (34, 39, GOLD), (40, 38, GREEN), (46, 35, RED), (50, 30, GOLD), (20, 44, TEAL), (28, 47, GOLD), (36, 48, RED), (44, 46, GOLD)):
        d.rectangle((x - 1, y - 1, x + 3, y + 3), fill=INK); d.rectangle((x, y, x + 2, y + 2), fill=c)
    d.line((16, 31, 28, 38, 40, 39, 51, 31), fill=GREEN_D); d.line((20, 45, 36, 49, 45, 47), fill=GREEN_D)


# ---------- Kulisse (320x180, x4): zwei Häuser bei Nacht, links eine Lichterkette, rechts zwölftausend ----------
def nachbarn(d):
    for i, c in enumerate(((10, 13, 30), (14, 19, 40), (19, 26, 52), (26, 34, 64))):
        d.rectangle((0, i * 30, 319, i * 30 + 29), fill=c)
    for k in range(70):
        x, y = (k * 97 + 13) % 320, (k * 53 + 7) % 100
        d.point((x, y), fill=(220, 228, 240))
    d.rectangle((0, 120, 319, 179), fill=(226, 234, 242)); d.rectangle((0, 150, 319, 179), fill=(196, 208, 222)); d.rectangle((0, 160, 319, 179), fill=(60, 66, 76))
    for x in range(6, 320, 30):
        d.rectangle((x, 169, x + 12, 170), fill=(200, 200, 190))
    # Hildegards Haus (links)
    d.rectangle((24, 66, 128, 130), fill=(120, 60, 44)); d.polygon(((16, 68), (76, 30), (136, 68)), fill=(70, 40, 34)); d.polygon(((22, 66), (76, 32), (130, 66)), fill=(236, 242, 248))
    for x in (40, 92):
        d.rectangle((x, 82, x + 20, 104), fill=(242, 201, 76)); d.rectangle((x + 9, 82, x + 10, 104), fill=(120, 60, 44)); d.rectangle((x, 92, x + 20, 93), fill=(120, 60, 44))
    d.rectangle((68, 100, 84, 130), fill=(70, 40, 34)); d.rectangle((80, 114, 81, 116), fill=(242, 201, 76))
    for i, x in enumerate(range(26, 128, 9)):
        d.rectangle((x, 68 + (i % 2), x + 1, 69 + (i % 2)), fill=((242, 201, 76), (176, 59, 43), (63, 193, 176))[i % 3])
    # Hecke dazwischen
    d.rectangle((140, 104, 164, 132), fill=(36, 73, 44)); d.rectangle((140, 102, 164, 105), fill=(236, 242, 248))
    # Haus der Rubberts (rechts): jede Kante in Lichtern
    d.rectangle((176, 60, 296, 130), fill=(150, 140, 120)); d.polygon(((168, 62), (236, 22), (304, 62)), fill=(60, 50, 60))
    kanten = [(176 + k, 60) for k in range(0, 121, 4)] + [(176, 60 + k) for k in range(0, 71, 4)] + [(296, 60 + k) for k in range(0, 71, 4)] + [(168 + int(k * 68 / 40), 62 - k) for k in range(0, 41, 2)] + [(304 - int(k * 68 / 40), 62 - k) for k in range(0, 41, 2)]
    for i, (x, y) in enumerate(kanten):
        d.rectangle((x, y, x + 1, y + 1), fill=((242, 201, 76), (176, 59, 43), (63, 193, 176), (91, 181, 90), (250, 250, 245))[i % 5])
    for x in (192, 258):
        d.rectangle((x, 78, x + 22, 102), fill=(250, 232, 150)); d.rectangle((x + 10, 78, x + 11, 102), fill=(150, 140, 120))
    d.rectangle((226, 98, 244, 130), fill=(90, 58, 30))
    # Aufblas-Rentier und Stern im Vorgarten
    d.rectangle((262, 112, 292, 134), fill=(150, 104, 60)); d.rectangle((284, 96, 300, 114), fill=(150, 104, 60)); d.rectangle((300, 104, 304, 108), fill=(176, 59, 43))
    d.rectangle((266, 134, 270, 146), fill=(150, 104, 60)); d.rectangle((284, 134, 288, 146), fill=(150, 104, 60)); d.rectangle((286, 86, 288, 96), fill=(90, 58, 30)); d.rectangle((296, 86, 298, 96), fill=(90, 58, 30))
    d.rectangle((200, 118, 202, 146), fill=(30, 32, 38)); d.rectangle((192, 124, 210, 128), fill=(242, 201, 76)); d.rectangle((198, 116, 204, 136), fill=(242, 201, 76))
    # Stefan mit Schild auf der Straße
    d.rectangle((150, 140, 158, 160), fill=(40, 50, 70)); d.rectangle((151, 133, 157, 139), fill=(242, 200, 160)); d.rectangle((160, 122, 161, 160), fill=(90, 58, 30)); d.rectangle((150, 112, 172, 124), fill=(250, 250, 245)); d.rectangle((150, 112, 172, 113), fill=(176, 59, 43))
    d.rectangle((153, 116, 169, 116), fill=(30, 32, 38)); d.rectangle((153, 119, 165, 119), fill=(30, 32, 38))


ICONS = [("stromkasten", stromkasten), ("kabeltrommel", kabeltrommel), ("steckdose", steckdose), ("steckerturm", steckerturm), ("rentier", rentier), ("rentier-platt", rentier_platt),
         ("zeitschaltuhr", zeitschaltuhr), ("lichterkette", lichterkette), ("plaetzchen", plaetzchen), ("gabenteller", gabenteller), ("klingel", klingel), ("lightning", lightning),
         ("geschenkberg", geschenkberg), ("schrank", schrank), ("schneemann", schneemann), ("naehkasten", naehkasten), ("nadel", nadel), ("geblaese", geblaese), ("lautsprecher", lautsprecher),
         ("plakette", plakette), ("pruefkoffer", pruefkoffer), ("feuerloescher", feuerloescher), ("schild", schild), ("muetze", muetze), ("moai", moai), ("palme", palme), ("palme-licht", palme_licht), ("kugel", kugel), ("stern", stern),
         ("duftbaum", duftbaum), ("wurst", wurst), ("schneeball", schneeball), ("schneekanone", schneekanone), ("bowle", bowle), ("kamin", kamin), ("futterkutter", futterkutter),
         ("steuerbescheid", steuerbescheid)]
FIGUREN = [("stefan-schild", "q-bernd", stefan_schild), ("stefan-tuev", "q-bernd", stefan_tuev), ("stefan-bescheid", "q-bernd", stefan_bescheid), ("vater-licht", "q-vater-rubbert", vater_licht)]

if __name__ == "__main__":
    for n, f in ICONS:
        K.icon(f"q-{n}", f)
    for n, basis, f in FIGUREN:
        ueber(f"q-{n}", basis, f)
    im = Image.new("RGB", (320, 180))
    nachbarn(ImageDraw.Draw(im))
    im.resize((1280, 720), Image.NEAREST).save(OUT / "bg-nachbarn.png")
    print("ok bg-nachbarn")
    if len(sys.argv) > 2 and sys.argv[1] == "--bogen":  # Kontaktbogen zum Ansehen (nicht committen)
        namen = [f"q-{n}" for n, _ in ICONS] + [f"q-{n}" for n, _, _ in FIGUREN]
        sheet = Image.new("RGBA", (10 * 140, 4 * 150 + 370), (27, 46, 28, 255))
        for i, n in enumerate(namen):
            t = Image.open(OUT / f"{n}.png").convert("RGBA").resize((128, 128), Image.NEAREST)
            sheet.paste(t, (6 + (i % 10) * 140, 6 + (i // 10) * 150), t)
        sheet.paste(Image.open(OUT / "bg-nachbarn.png").resize((640, 360), Image.NEAREST), (6, 4 * 150 + 4))
        sheet.save(sys.argv[2])
        print("Bogen", sys.argv[2])
