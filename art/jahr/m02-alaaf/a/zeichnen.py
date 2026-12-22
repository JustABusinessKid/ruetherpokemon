"""Alaaf & Ahoi (Februar 2027), Agent A: Figuren, Gegenstände, Fähigkeits-Icon und Kulissen der neun Missionen.
Stil wie art/kraemer.py: Figuren und Gegenstände 64x64 (Pixel in 2er-Schritten, dunkelgrüne Kontur), Kulissen 1280x720 (Pixel in 4er-Schritten).
Aufruf im Projektordner: python -B art/jahr/m02-alaaf/a/zeichnen.py
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2]))  # art/
import kraemer  # noqa: E402
from kraemer import figure, icon, r, INK, SKIN, SKIN_D  # noqa: E402

kraemer.OUT = HERE  # figure() und icon() schreiben hierher
WHITE, CREAM, TEAL, BRICK, GOLD, BLUE, GREEN, PINK = (247, 245, 239), (244, 232, 200), (63, 193, 176), (176, 59, 43), (242, 201, 76), (63, 142, 245), (91, 181, 90), (233, 107, 168)
WOOD, WOOD_D, STEEL, STEEL_D, STRAW, STRAW_D = (176, 130, 80), (125, 85, 48), (154, 163, 171), (95, 103, 111), (226, 196, 110), (186, 150, 70)


# ---------- Figuren: Zutaten für figure(extra=…) ----------
def kranz_tablett(d):  # Köbes: blaue Schürze, Kranz in der Hand
    r(d, 10, 19, 21, 24, (30, 52, 110)); r(d, 14, 20, 17, 22, (200, 170, 90))
    r(d, 23, 13, 29, 14, WOOD_D); r(d, 24, 10, 25, 12, GOLD); r(d, 27, 10, 28, 12, GOLD); r(d, 24, 9, 25, 9, WHITE); r(d, 27, 9, 28, 9, WHITE); r(d, 26, 6, 26, 12, WOOD_D)


def pappnase(d):  # Jeck: rote Nase, spitzer Hut, Ringel
    r(d, 15, 10, 16, 11, BRICK)
    r(d, 13, 1, 18, 3, GOLD); r(d, 14, -1, 17, 1, GOLD); r(d, 15, 0, 16, 0, BRICK); r(d, 12, 3, 19, 3, BRICK)
    for y in (17, 20): r(d, 9, y, 22, y, GOLD)


def weste(d):  # Ordner: Reflexstreifen, Funkgerät
    r(d, 9, 18, 22, 19, (200, 206, 214)); r(d, 9, 22, 22, 22, (200, 206, 214)); r(d, 25, 12, 26, 18, (30, 30, 36)); r(d, 25, 10, 25, 11, (30, 30, 36))


def dreispitz(d):  # Funkenmariechen: Dreispitz, Zöpfe, weiße Borten, Röckchen
    r(d, 9, 2, 22, 4, (30, 30, 36)); r(d, 12, 0, 19, 2, (30, 30, 36)); r(d, 9, 4, 22, 4, GOLD)
    r(d, 8, 8, 9, 15, WHITE); r(d, 22, 8, 23, 15, WHITE)
    r(d, 15, 15, 16, 24, WHITE); r(d, 9, 15, 22, 15, WHITE)
    r(d, 8, 22, 23, 25, WHITE); r(d, 8, 24, 23, 25, BRICK)


def helm(d):  # Brandwache: Helm, Reflexstreifen, Eimer
    r(d, 10, 2, 21, 5, GOLD); r(d, 9, 5, 22, 6, GOLD); r(d, 14, 1, 17, 2, (200, 160, 50))
    r(d, 9, 20, 22, 21, GOLD); r(d, 7, 20, 8, 21, GOLD); r(d, 23, 20, 24, 21, GOLD)
    r(d, 24, 22, 29, 27, BRICK); r(d, 25, 23, 28, 23, (120, 180, 230)); r(d, 25, 20, 28, 20, STEEL_D)


def rolle(d):  # Trauerredner: Zylinder, weißes Beffchen, Anklageschrift
    r(d, 11, -1, 20, 4, (26, 26, 32)); r(d, 9, 4, 22, 5, (26, 26, 32)); r(d, 11, 3, 20, 3, BRICK)
    r(d, 14, 15, 17, 18, WHITE)
    r(d, 24, 12, 29, 22, CREAM); r(d, 25, 14, 28, 14, INK); r(d, 25, 16, 28, 16, INK); r(d, 25, 18, 27, 18, INK)


def schluesselbund(d):  # Strandkorbvermieter: Schirmmütze, Schlüsselbund, Quittungsblock
    r(d, 10, 2, 21, 5, BLUE); r(d, 8, 5, 15, 6, BLUE); r(d, 24, 21, 26, 23, GOLD); r(d, 27, 22, 28, 25, GOLD)
    r(d, 3, 17, 7, 22, WHITE); r(d, 4, 18, 6, 18, INK); r(d, 4, 20, 6, 20, INK)


def sonnenhut(d):  # Kurgast: Sonnenhut, Kurkarte um den Hals, Klappkissen
    r(d, 8, 4, 23, 5, CREAM); r(d, 11, 1, 20, 4, CREAM); r(d, 11, 3, 20, 3, TEAL)
    r(d, 14, 16, 17, 19, WHITE); r(d, 15, 17, 16, 17, TEAL)
    r(d, 3, 18, 7, 24, BRICK); r(d, 4, 19, 6, 23, (210, 100, 80))


def kapitaen(d):  # Kurdirektor: weiße Mütze mit Anker, goldene Knöpfe, Klemmbrett „Kurtaxe“
    r(d, 10, 1, 21, 4, WHITE); r(d, 9, 4, 22, 5, (26, 36, 70)); r(d, 15, 2, 16, 3, GOLD)
    for y in (17, 20, 23): r(d, 13, y, 13, y, GOLD); r(d, 18, y, 18, y, GOLD)
    r(d, 24, 15, 29, 23, WOOD); r(d, 25, 16, 28, 22, WHITE); r(d, 25, 17, 28, 17, INK); r(d, 25, 19, 28, 19, INK); r(d, 26, 14, 27, 15, STEEL)


# ---------- Gegenstände ----------
def i_pferd(d):  # Pferd vom Reiterkorps, von vorn, mit rot-weißer Schabracke
    brown, brown_d = (138, 90, 50), (100, 62, 34)
    r(d, 8, 14, 23, 25, brown); r(d, 8, 23, 23, 25, brown_d)
    r(d, 9, 25, 12, 29, brown_d); r(d, 19, 25, 22, 29, brown_d); r(d, 9, 29, 12, 30, (30, 30, 36)); r(d, 19, 29, 22, 30, (30, 30, 36))
    r(d, 7, 15, 24, 20, BRICK); r(d, 7, 17, 24, 18, WHITE); r(d, 7, 20, 24, 20, GOLD)
    r(d, 12, 3, 19, 14, brown); r(d, 13, 12, 18, 16, (170, 120, 80))
    r(d, 11, 1, 12, 4, brown_d); r(d, 19, 1, 20, 4, brown_d)
    r(d, 14, 1, 17, 6, (40, 30, 26))
    r(d, 13, 7, 13, 8, INK); r(d, 18, 7, 18, 8, INK); r(d, 15, 6, 16, 12, WHITE)
    r(d, 14, 14, 14, 14, INK); r(d, 17, 14, 17, 14, INK)
    r(d, 11, 9, 20, 9, BRICK); r(d, 15, 9, 16, 10, GOLD)


def i_kranz(d):  # Kölschkranz: rundes Tablett mit Griff und Stangen
    r(d, 4, 20, 27, 24, WOOD); r(d, 4, 24, 27, 25, WOOD_D); r(d, 15, 3, 16, 20, WOOD_D); r(d, 12, 2, 19, 4, WOOD)
    for x in (5, 10, 19, 24):
        r(d, x, 11, x + 2, 19, GOLD); r(d, x, 9, x + 2, 10, WHITE); r(d, x, 11, x, 19, (255, 226, 130))


def i_theke(d):  # Zapfanlage auf der Theke
    r(d, 2, 18, 29, 28, WOOD); r(d, 2, 18, 29, 20, WOOD_D); r(d, 2, 26, 29, 28, WOOD_D)
    r(d, 13, 4, 18, 18, STEEL); r(d, 13, 4, 14, 18, (210, 216, 222)); r(d, 9, 7, 22, 9, STEEL_D); r(d, 9, 9, 10, 13, STEEL_D); r(d, 21, 9, 22, 13, STEEL_D)
    r(d, 8, 4, 11, 7, BRICK); r(d, 20, 4, 23, 7, BRICK)
    r(d, 8, 14, 11, 18, GOLD); r(d, 8, 13, 11, 13, WHITE); r(d, 20, 14, 23, 18, GOLD); r(d, 20, 13, 23, 13, WHITE)


def i_fass(d):
    r(d, 7, 4, 24, 27, WOOD); r(d, 5, 8, 26, 23, WOOD); r(d, 21, 4, 24, 27, WOOD_D); r(d, 24, 8, 26, 23, WOOD_D)
    r(d, 5, 9, 26, 10, STEEL); r(d, 5, 21, 26, 22, STEEL); r(d, 7, 5, 24, 5, STEEL)
    r(d, 13, 14, 16, 17, INK); r(d, 14, 17, 15, 21, GOLD); r(d, 10, 12, 10, 19, WOOD_D); r(d, 18, 12, 18, 19, WOOD_D)


def i_glocke(d):
    r(d, 14, 3, 17, 5, WOOD_D); r(d, 10, 6, 21, 20, GOLD); r(d, 8, 12, 23, 22, GOLD); r(d, 6, 21, 25, 24, GOLD); r(d, 18, 7, 20, 20, (200, 160, 50)); r(d, 6, 23, 25, 24, (200, 160, 50))
    r(d, 11, 8, 12, 14, (255, 236, 160)); r(d, 14, 25, 17, 28, STEEL_D)


def i_bierdeckel(d):
    r(d, 6, 5, 25, 26, CREAM); r(d, 4, 8, 27, 23, CREAM); r(d, 6, 5, 25, 6, BRICK); r(d, 6, 25, 25, 26, BRICK)
    for x in (8, 11, 14, 17): r(d, x, 11, x, 19, INK)
    r(d, 7, 15, 19, 15, INK); r(d, 21, 11, 21, 19, INK); r(d, 23, 11, 23, 19, INK)


def i_bollerwagen(d):  # Bollerwagen mit Kölsch-Kisten (Start und Ziel der Kölsch-Mission)
    r(d, 4, 12, 25, 22, WOOD); r(d, 4, 20, 25, 22, WOOD_D); r(d, 4, 12, 25, 13, WOOD_D)
    r(d, 6, 5, 14, 12, BRICK); r(d, 7, 6, 13, 6, WHITE); r(d, 16, 7, 23, 12, GOLD); r(d, 17, 8, 22, 8, WHITE)
    r(d, 6, 23, 11, 28, (40, 40, 46)); r(d, 8, 25, 9, 26, STEEL); r(d, 18, 23, 23, 28, (40, 40, 46)); r(d, 20, 25, 21, 26, STEEL)
    r(d, 26, 14, 29, 15, STEEL_D); r(d, 29, 9, 30, 15, STEEL_D)


def i_kamelle(d):  # Karton voller Kamelle
    r(d, 4, 12, 27, 27, WOOD); r(d, 4, 12, 27, 14, WOOD_D); r(d, 22, 14, 27, 27, WOOD_D); r(d, 14, 14, 17, 27, CREAM)
    for x, y, c in ((6, 7, BRICK), (11, 5, GOLD), (16, 7, TEAL), (21, 6, PINK), (9, 9, BLUE), (19, 9, GREEN), (14, 9, BRICK), (24, 9, GOLD)):
        r(d, x, y, x + 2, y + 2, c); r(d, x - 1, y + 1, x - 1, y + 1, c); r(d, x + 3, y + 1, x + 3, y + 1, c)


def i_kanone(d):  # Kamelle-Kanone
    r(d, 6, 12, 22, 20, BRICK); r(d, 22, 10, 26, 22, GOLD); r(d, 6, 12, 22, 13, (210, 100, 80)); r(d, 3, 14, 6, 18, (120, 36, 26))
    r(d, 9, 21, 14, 27, (40, 40, 46)); r(d, 11, 23, 12, 25, STEEL); r(d, 16, 20, 19, 27, WOOD_D)
    for x, y, c in ((27, 5, GOLD), (29, 9, TEAL), (25, 3, PINK), (30, 14, BLUE), (28, 18, GREEN)): r(d, x, y, x + 1, y + 1, c)


def i_traktor(d):
    r(d, 8, 10, 23, 22, GREEN); r(d, 8, 20, 23, 22, (47, 107, 79)); r(d, 10, 4, 21, 10, (47, 107, 79)); r(d, 12, 5, 19, 9, (150, 210, 240))
    r(d, 11, 13, 13, 15, GOLD); r(d, 18, 13, 20, 15, GOLD); r(d, 13, 17, 18, 19, (30, 30, 36))
    r(d, 3, 16, 8, 28, (40, 40, 46)); r(d, 23, 16, 28, 28, (40, 40, 46)); r(d, 4, 18, 7, 19, STEEL_D); r(d, 24, 18, 27, 19, STEEL_D); r(d, 4, 24, 7, 25, STEEL_D); r(d, 24, 24, 27, 25, STEEL_D)
    r(d, 9, 2, 10, 4, STEEL_D)


def i_struessjer(d):
    r(d, 14, 15, 17, 28, GREEN); r(d, 11, 19, 20, 21, CREAM)
    for x, y, c in ((8, 6, BRICK), (14, 3, GOLD), (20, 6, PINK), (11, 10, PINK), (17, 10, BRICK)):
        r(d, x, y, x + 5, y + 5, c); r(d, x + 2, y + 2, x + 3, y + 3, GOLD if c != GOLD else BRICK)


def i_nubbel(d):  # Der Nubbel: Strohpuppe mit Hut und Jacke am Pfahl
    r(d, 15, 20, 16, 31, WOOD_D); r(d, 5, 12, 26, 13, WOOD_D)
    r(d, 11, 2, 20, 10, STRAW); r(d, 12, 1, 19, 2, STRAW_D); r(d, 9, 0, 22, 2, (40, 40, 46)); r(d, 12, -3, 19, 0, (40, 40, 46)); r(d, 12, 0, 19, 0, BRICK)
    r(d, 13, 5, 13, 6, INK); r(d, 18, 5, 18, 6, INK); r(d, 14, 8, 17, 8, INK)
    r(d, 9, 11, 22, 22, (70, 90, 150)); r(d, 15, 11, 16, 22, (50, 66, 116)); r(d, 5, 11, 8, 15, (70, 90, 150)); r(d, 23, 11, 26, 15, (70, 90, 150))
    r(d, 3, 12, 4, 16, STRAW); r(d, 27, 12, 28, 16, STRAW)
    r(d, 10, 23, 14, 28, STRAW); r(d, 17, 23, 21, 28, STRAW); r(d, 10, 27, 14, 28, STRAW_D); r(d, 17, 27, 21, 28, STRAW_D)
    r(d, 12, 14, 19, 18, CREAM); r(d, 13, 15, 18, 15, INK); r(d, 13, 17, 16, 17, INK)  # Zettel „Schuld“


def i_strandkorb(d):
    r(d, 4, 2, 27, 28, (217, 192, 138)); r(d, 4, 2, 27, 4, (184, 154, 98))
    for y in range(6, 28, 3): r(d, 4, y, 27, y, (184, 154, 98))
    r(d, 7, 8, 24, 25, INK)
    for k in range(4): r(d, 8 + k * 4, 9, 11 + k * 4, 18, WHITE if k % 2 else BLUE)
    r(d, 8, 19, 23, 23, BLUE); r(d, 8, 24, 23, 24, (184, 154, 98))
    r(d, 4, 28, 7, 30, WOOD_D); r(d, 24, 28, 27, 30, WOOD_D)


def i_handtuch(d):
    r(d, 4, 9, 27, 24, TEAL)
    for y in (12, 16, 20): r(d, 4, y, 27, y + 1, CREAM)
    r(d, 4, 24, 27, 26, (44, 150, 136)); r(d, 5, 27, 5, 28, CREAM); r(d, 9, 27, 9, 28, CREAM); r(d, 13, 27, 13, 28, CREAM); r(d, 17, 27, 17, 28, CREAM); r(d, 21, 27, 21, 28, CREAM); r(d, 25, 27, 25, 28, CREAM)


def i_tasche(d):  # Strandtasche voller Handtücher
    r(d, 6, 12, 25, 28, BRICK); r(d, 6, 16, 25, 17, CREAM); r(d, 6, 26, 25, 28, (130, 40, 30))
    r(d, 9, 5, 10, 12, WOOD_D); r(d, 21, 5, 22, 12, WOOD_D); r(d, 9, 4, 22, 5, WOOD_D)
    r(d, 8, 8, 14, 12, TEAL); r(d, 15, 7, 20, 12, GOLD); r(d, 18, 9, 23, 12, BLUE)


def i_sandburg(d):
    sand, sand_d = (232, 208, 150), (196, 170, 110)
    r(d, 4, 18, 27, 28, sand); r(d, 4, 26, 27, 28, sand_d); r(d, 8, 10, 23, 18, sand); r(d, 12, 5, 19, 10, sand)
    for x in (4, 9, 14, 19, 24): r(d, x, 16, x + 2, 18, sand)
    r(d, 14, 20, 17, 28, sand_d); r(d, 15, -1, 15, 5, WOOD_D); r(d, 16, -1, 21, 2, BRICK); r(d, 17, 0, 20, 0, WHITE)


def i_broetchen(d):  # Fischbrötchen mit extra Zwiebeln
    bun, bun_d = (222, 170, 100), (180, 126, 66)
    r(d, 5, 8, 26, 13, bun); r(d, 7, 6, 24, 8, bun); r(d, 5, 12, 26, 13, bun_d)
    r(d, 3, 14, 28, 17, (150, 170, 190)); r(d, 26, 13, 30, 18, (150, 170, 190)); r(d, 5, 15, 5, 15, INK)
    r(d, 6, 18, 25, 18, GREEN); r(d, 8, 17, 11, 18, WHITE); r(d, 15, 17, 18, 18, WHITE); r(d, 21, 17, 23, 18, WHITE)
    r(d, 5, 19, 26, 24, bun); r(d, 5, 23, 26, 24, bun_d)


def i_tonne(d):
    r(d, 7, 8, 24, 28, (70, 80, 90)); r(d, 5, 5, 26, 8, (90, 102, 114)); r(d, 12, 3, 19, 5, (90, 102, 114)); r(d, 20, 8, 24, 28, (50, 58, 66))
    r(d, 10, 12, 10, 25, (50, 58, 66)); r(d, 14, 12, 14, 25, (50, 58, 66)); r(d, 12, 14, 19, 19, CREAM); r(d, 14, 15, 17, 18, GREEN)


def i_schild(d):  # „Möwen füttern verboten“
    r(d, 15, 16, 16, 30, STEEL_D); r(d, 5, 2, 26, 17, WHITE); r(d, 5, 2, 26, 3, BRICK); r(d, 5, 16, 26, 17, BRICK); r(d, 5, 2, 6, 17, BRICK); r(d, 25, 2, 26, 17, BRICK)
    r(d, 11, 8, 19, 11, STEEL); r(d, 19, 7, 21, 8, GOLD); r(d, 13, 12, 14, 13, GOLD)
    for k in range(10): r(d, 9 + k, 5 + k, 10 + k, 5 + k, BRICK)


def i_dusche(d):
    r(d, 14, 6, 17, 30, STEEL); r(d, 14, 6, 15, 30, (210, 216, 222)); r(d, 8, 3, 17, 6, STEEL); r(d, 6, 6, 11, 8, STEEL_D)
    for x, y in ((7, 11), (9, 14), (7, 17), (10, 20), (8, 23)): r(d, x, y, x, y + 1, (120, 190, 235))
    r(d, 18, 16, 21, 18, BRICK); r(d, 9, 29, 22, 30, STEEL_D)


def i_kasse(d):  # Kurtaxe-Kasse
    r(d, 4, 10, 27, 26, (47, 107, 79)); r(d, 4, 10, 27, 12, (70, 140, 100)); r(d, 4, 24, 27, 26, (30, 76, 54)); r(d, 12, 5, 19, 10, STEEL_D); r(d, 14, 7, 17, 10, (0, 0, 0, 0))
    r(d, 13, 15, 18, 20, GOLD); r(d, 15, 16, 16, 19, INK); r(d, 7, 14, 10, 14, CREAM); r(d, 21, 14, 24, 14, CREAM)


def i_noten(d):  # Notenständer
    r(d, 15, 14, 16, 28, STEEL_D); r(d, 10, 28, 21, 29, STEEL_D); r(d, 6, 3, 25, 15, WHITE); r(d, 6, 14, 25, 15, STEEL_D)
    for y in (6, 9, 12): r(d, 8, y, 23, y, INK)
    for x, y in ((10, 5), (14, 8), (18, 5), (21, 11), (12, 11)): r(d, x, y, x + 1, y + 1, INK)


def tuba(d):  # Kurkapelle (Deko auf der Bühne): Musiker mit Tuba und Schirmmütze
    r(d, 10, 2, 21, 5, (26, 36, 70)); r(d, 9, 5, 22, 5, GOLD)
    r(d, 19, 13, 27, 19, GOLD); r(d, 21, 9, 29, 13, GOLD); r(d, 22, 10, 28, 11, (150, 110, 30)); r(d, 18, 19, 24, 25, GOLD); r(d, 20, 15, 22, 23, (200, 160, 50))
    r(d, 3, 6, 4, 7, INK); r(d, 5, 3, 5, 7, INK); r(d, 5, 3, 7, 4, INK)


def i_eimer(d):  # Sandeimer mit Schaufel
    r(d, 7, 13, 22, 28, BRICK); r(d, 9, 26, 20, 28, (130, 40, 30)); r(d, 6, 11, 23, 13, (210, 100, 80)); r(d, 8, 5, 9, 11, STEEL_D); r(d, 8, 4, 21, 5, STEEL_D); r(d, 20, 5, 21, 11, STEEL_D)
    r(d, 9, 16, 20, 17, GOLD); r(d, 25, 6, 26, 22, BLUE); r(d, 23, 21, 28, 28, BLUE)


def i_buetzchen(d):  # Fähigkeit „Bützchen“: Kussmund mit Herzen
    r(d, 5, 12, 26, 20, BRICK); r(d, 8, 9, 13, 12, BRICK); r(d, 18, 9, 23, 12, BRICK); r(d, 8, 20, 23, 23, BRICK); r(d, 12, 23, 19, 25, BRICK)
    r(d, 6, 15, 25, 16, (110, 26, 20)); r(d, 9, 11, 11, 12, (236, 130, 120)); r(d, 19, 11, 21, 12, (236, 130, 120))
    for x, y in ((3, 2), (24, 1)):
        r(d, x, y + 1, x + 4, y + 3, PINK); r(d, x, y, x + 1, y, PINK); r(d, x + 3, y, x + 4, y, PINK); r(d, x + 1, y + 4, x + 3, y + 4, PINK); r(d, x + 2, y + 5, x + 2, y + 5, PINK)


# ---------- Kulissen (320x180 Kunst-Pixel, x4) ----------
def kulisse(name, paint):
    im = Image.new("RGB", (320, 180), (20, 30, 40))
    paint(ImageDraw.Draw(im))
    im.resize((1280, 720), Image.NEAREST).save(HERE / f"{name}.png")
    print("ok", name)


def konfetti(d, seed, n, y0=0, y1=180):
    cols = [BRICK, GOLD, TEAL, BLUE, PINK, GREEN]
    s = seed
    for k in range(n):
        s = (s * 1103515245 + 12345) & 0x7FFFFFFF
        x = s % 320
        s = (s * 1103515245 + 12345) & 0x7FFFFFFF
        y = y0 + s % (y1 - y0)
        r(d, x, y, x + 1, y + 1, cols[k % 6])


def girlande(d, y, cols):
    for k in range(0, 320, 10):
        r(d, k, y, k + 9, y, INK[:3])
        c = cols[(k // 10) % len(cols)]
        d.polygon([(k + 1, y + 1), (k + 8, y + 1), (k + 4, y + 8)], fill=c)


def bg_brauhaus(d):  # Schwemme: Ziegelgewölbe, Theke mit Zapfhahn, Fässer, Stehtische, Girlanden
    r(d, 0, 0, 319, 179, (94, 58, 44))
    for y in range(0, 120, 8):
        r(d, 0, y, 319, y, (74, 36, 24))
        for x in range((y // 8 % 2) * 10, 320, 20): r(d, x, y, x, y + 7, (74, 36, 24))
    r(d, 0, 120, 319, 179, (122, 104, 85))
    for x in range(0, 320, 32): r(d, x, 120, x, 179, (87, 73, 61))
    r(d, 0, 148, 319, 148, (87, 73, 61))
    girlande(d, 10, [BRICK, WHITE]); girlande(d, 26, [GOLD, TEAL, PINK])
    r(d, 30, 86, 200, 128, WOOD); r(d, 30, 86, 200, 92, WOOD_D); r(d, 30, 122, 200, 128, WOOD_D)
    r(d, 104, 52, 116, 86, STEEL); r(d, 92, 60, 128, 64, STEEL_D); r(d, 92, 64, 96, 74, STEEL_D); r(d, 124, 64, 128, 74, STEEL_D)
    for x in (50, 64, 78, 142, 156, 170): r(d, x, 72, x + 7, 86, GOLD); r(d, x, 68, x + 7, 71, WHITE)
    for x in (222, 268):
        r(d, x, 60, x + 38, 128, WOOD); r(d, x + 30, 60, x + 38, 128, WOOD_D); r(d, x, 72, x + 38, 75, STEEL); r(d, x, 112, x + 38, 115, STEEL); r(d, x + 16, 90, x + 21, 95, INK[:3])
    konfetti(d, 7, 160, 122, 178)


def bg_zoch(d):  # Zugweg: Häuserzeile, Prinzenwagen, Absperrgitter, Konfetti
    r(d, 0, 0, 319, 60, (120, 170, 220)); r(d, 0, 60, 319, 110, (150, 110, 90))
    for x, c in ((0, (190, 150, 110)), (64, (170, 96, 80)), (128, (210, 190, 150)), (192, (150, 120, 100)), (256, (190, 110, 90))):
        r(d, x, 20, x + 62, 110, c); r(d, x, 20, x + 62, 24, (90, 50, 40))
        for wx in (x + 8, x + 26, x + 44):
            for wy in (34, 62): r(d, wx, wy, wx + 11, wy + 16, (60, 80, 110)); r(d, wx, wy, wx + 11, wy + 1, WHITE)
    girlande(d, 28, [BRICK, WHITE]); girlande(d, 52, [GOLD, TEAL, PINK, BLUE])
    r(d, 0, 110, 319, 179, (127, 136, 148))
    for y in range(112, 180, 8):
        for x in range((y // 8 % 2) * 6, 320, 12): r(d, x, y, x + 9, y + 5, (139, 148, 160))
    r(d, 70, 78, 250, 138, BRICK)
    for x in range(70, 250, 20): r(d, x, 78, x + 9, 138, WHITE)
    r(d, 70, 78, 250, 84, GOLD); r(d, 70, 132, 250, 138, GOLD)
    r(d, 120, 40, 200, 78, GOLD); r(d, 132, 28, 188, 40, GOLD); r(d, 150, 16, 170, 28, BRICK); r(d, 128, 48, 192, 70, (150, 30, 30))
    for x in (92, 156, 220): r(d, x, 132, x + 24, 156, (40, 40, 46)); r(d, x + 8, 140, x + 15, 147, STEEL)
    for x in range(0, 320, 40):
        r(d, x, 150, x + 36, 152, STEEL); r(d, x, 170, x + 36, 172, STEEL)
        for k in range(x + 2, x + 36, 6): r(d, k, 152, k + 1, 170, (201, 211, 221))
    konfetti(d, 3, 420)


def bg_nubbel(d):  # Veedel bei Nacht: Kneipe, brennender Nubbel, Trauergemeinde
    r(d, 0, 0, 319, 179, (14, 18, 34))
    for x, y in ((20, 12), (70, 30), (130, 8), (180, 24), (250, 14), (300, 34), (100, 40), (220, 44)): r(d, x, y, x, y, WHITE)
    r(d, 0, 50, 130, 130, (74, 44, 36)); r(d, 0, 50, 130, 54, (40, 22, 18)); r(d, 196, 40, 319, 130, (64, 50, 46)); r(d, 196, 40, 319, 44, (40, 22, 18))
    for wx in (12, 48, 84, 212, 252, 288):
        r(d, wx, 68, wx + 22, 92, (242, 201, 76)); r(d, wx + 10, 68, wx + 11, 92, (120, 80, 30)); r(d, wx, 79, wx + 22, 80, (120, 80, 30))
    r(d, 50, 100, 78, 130, (50, 30, 22)); r(d, 34, 94, 94, 99, BRICK)
    r(d, 0, 130, 319, 179, (61, 66, 74))
    for y in range(132, 180, 8):
        for x in range((y // 8 % 2) * 6, 320, 12): r(d, x, y, x + 9, y + 5, (69, 74, 82))
    # Scheiterhaufen und Nubbel
    for k in range(6): r(d, 136 + k * 4, 150 - k * 3, 188 - k * 4, 153 - k * 3, STRAW_D if k % 2 else STRAW)
    r(d, 160, 70, 163, 134, WOOD_D); r(d, 142, 88, 181, 91, WOOD_D)
    r(d, 152, 66, 171, 84, STRAW); r(d, 148, 60, 175, 66, (40, 40, 46)); r(d, 154, 50, 169, 60, (40, 40, 46))
    r(d, 150, 86, 173, 116, (70, 90, 150)); r(d, 156, 73, 158, 75, INK[:3]); r(d, 165, 73, 167, 75, INK[:3]); r(d, 157, 79, 166, 80, INK[:3])
    for x, h, c in ((138, 40, BRICK), (146, 62, (236, 130, 50)), (156, 84, GOLD), (166, 96, (236, 130, 50)), (176, 70, GOLD), (184, 46, BRICK)):
        d.polygon([(x - 6, 150), (x + 6, 150), (x, 150 - h)], fill=c)
    for x, h in ((150, 30), (162, 44), (172, 34)): d.polygon([(x - 4, 150), (x + 4, 150), (x, 150 - h)], fill=(255, 240, 170))
    for x in (30, 62, 250, 286):  # Trauergemeinde von hinten
        r(d, x, 128, x + 18, 166, (30, 30, 40)); r(d, x + 3, 114, x + 15, 128, (200, 160, 130)); r(d, x + 1, 108, x + 17, 116, (30, 30, 40))


def meer(d, y0, y1):
    r(d, 0, y0, 319, y1, (47, 134, 196))
    for y in range(y0 + 4, y1, 7):
        for x in range((y % 3) * 14, 320, 44): r(d, x, y, x + 18, y, (111, 198, 234))


def moewe(d, x, y):
    r(d, x, y, x + 5, y, WHITE); r(d, x + 8, y, x + 13, y, WHITE); r(d, x + 5, y + 1, x + 8, y + 1, WHITE); r(d, x + 6, y + 2, x + 7, y + 2, STEEL)


def bg_strand(d):  # Zingst: Ostsee, Seebrücke, Strandkörbe in Reihen
    r(d, 0, 0, 319, 70, (150, 200, 235)); r(d, 0, 0, 319, 20, (120, 180, 228))
    for x, y in ((30, 18), (120, 30), (230, 14), (280, 40)): r(d, x, y, x + 40, y + 5, WHITE); r(d, x + 8, y - 4, x + 30, y, WHITE)
    meer(d, 70, 112)
    r(d, 214, 82, 319, 86, WOOD_D)
    for x in range(218, 320, 16): r(d, x, 86, x + 2, 112, WOOD_D)
    r(d, 0, 112, 319, 179, (236, 217, 168))
    for k in range(60): r(d, (k * 53) % 318, 114 + (k * 29) % 64, (k * 53) % 318 + 2, 114 + (k * 29) % 64, (201, 178, 122))
    for i, x in enumerate((18, 78, 138, 198, 258)):
        c = [BLUE, BRICK, TEAL, GOLD, BLUE][i]
        r(d, x, 116, x + 42, 168, (217, 192, 138))
        for y in range(120, 168, 6): r(d, x, y, x + 42, y, (184, 154, 98))
        r(d, x + 6, 126, x + 36, 162, INK[:3])
        for k in range(5): r(d, x + 7 + k * 6, 127, x + 12 + k * 6, 148, WHITE if k % 2 else c)
        r(d, x + 7, 149, x + 35, 158, c)
    r(d, 84, 132, 112, 146, TEAL); r(d, 84, 136, 112, 137, CREAM); r(d, 84, 141, 112, 142, CREAM)  # das Handtuch
    moewe(d, 60, 40); moewe(d, 180, 52); moewe(d, 250, 30)


def bg_lokal(d):  # Futterkutter und Küstenbengel: Terrasse am Hafen, gedeckte Tische, Fischplatten
    r(d, 0, 0, 319, 64, (150, 200, 235)); meer(d, 64, 96)
    r(d, 16, 58, 96, 78, BRICK); r(d, 24, 44, 70, 58, WHITE); r(d, 40, 20, 42, 44, WOOD_D); r(d, 42, 22, 64, 34, CREAM); r(d, 16, 74, 96, 78, (120, 36, 26))  # Kutter
    r(d, 0, 96, 319, 100, WOOD_D)
    for x in range(0, 320, 24): r(d, x, 86, x + 3, 100, WOOD_D)
    r(d, 0, 100, 319, 179, WOOD)
    for y in range(108, 180, 10): r(d, 0, y, 319, y, WOOD_D)
    for x in (30, 130, 230):
        r(d, x, 118, x + 70, 150, WHITE)
        for k in range(x, x + 70, 14): r(d, k, 118, k + 6, 150, (150, 190, 235))
        r(d, x + 14, 124, x + 56, 144, (247, 245, 239)); r(d, x + 20, 130, x + 44, 138, (150, 170, 190)); r(d, x + 44, 128, x + 50, 140, (150, 170, 190)); r(d, x + 24, 132, x + 25, 133, INK[:3])
        r(d, x + 6, 150, x + 10, 172, WOOD_D); r(d, x + 60, 150, x + 64, 172, WOOD_D)
    r(d, 286, 60, 316, 100, BRICK); r(d, 290, 44, 296, 60, GREEN); r(d, 300, 40, 308, 60, PINK); r(d, 306, 48, 312, 60, GOLD)  # Blumenkübel
    moewe(d, 110, 30); moewe(d, 200, 44); moewe(d, 262, 22)


def bg_kurpark(d):  # Kurpark: Konzertmuschel, Stuhlreihen, Hecken
    r(d, 0, 0, 319, 80, (150, 200, 235)); r(d, 0, 80, 319, 179, (122, 169, 74))
    for x in range(0, 320, 26): r(d, x, 62, x + 22, 82, (63, 122, 52)); r(d, x + 4, 56, x + 18, 62, (63, 122, 52))
    d.pieslice([90, 20, 230, 150], 180, 360, fill=WHITE); d.pieslice([104, 34, 216, 138], 180, 360, fill=(120, 170, 210)); r(d, 90, 84, 230, 96, WOOD); r(d, 90, 96, 230, 100, WOOD_D)
    for x in (122, 150, 178): r(d, x, 62, x + 12, 84, (30, 30, 40)); r(d, x + 2, 52, x + 10, 62, (220, 180, 150)); r(d, x + 12, 60, x + 20, 72, GOLD)
    for y, n in ((112, 9), (134, 10), (156, 11)):
        for k in range(n):
            x = 160 - n * 14 + k * 28
            r(d, x, y, x + 16, y + 12, WHITE); r(d, x + 2, y + 12, x + 3, y + 18, INK[:3]); r(d, x + 13, y + 12, x + 14, y + 18, INK[:3])
    r(d, 262, 90, 319, 130, WHITE); r(d, 262, 84, 319, 90, BRICK); r(d, 280, 104, 296, 130, (47, 107, 79)); r(d, 270, 94, 312, 100, GOLD)  # Kurverwaltung


if __name__ == "__main__":
    figure("q-koebes", (40, 70, 140), (30, 52, 110), (90, 60, 40), legs=(30, 34, 44), hair_style="side", extra=kranz_tablett, collar=WHITE)
    figure("q-jeck", BRICK, (130, 40, 30), (236, 130, 50), legs=BLUE, shoes=GOLD, hair_style="long", extra=pappnase)
    figure("q-ordner", (236, 130, 50), (200, 100, 30), (60, 40, 30), legs=(40, 46, 58), hair_style="cap", extra=weste)
    figure("q-mariechen", BRICK, (130, 40, 30), WHITE, legs=SKIN_D, shoes=(30, 30, 36), hair_style="short", extra=dreispitz)
    figure("q-feuerwehr", (30, 40, 70), (20, 28, 50), (60, 40, 30), legs=(30, 40, 70), hair_style="bald", extra=helm)
    figure("q-redner", (26, 26, 32), (14, 14, 20), (150, 150, 156), legs=(26, 26, 32), hair_style="bald", extra=rolle, smile=False)
    figure("q-vermieter", WHITE, (214, 210, 200), (150, 110, 60), legs=(63, 110, 180), shoes=WOOD_D, hair_style="bald", extra=schluesselbund)
    figure("q-kurgast", (214, 196, 150), (180, 160, 114), (200, 200, 206), legs=(120, 130, 110), shoes=WOOD_D, hair_style="bald", glasses=True, extra=sonnenhut)
    figure("q-tuba", (26, 36, 70), (16, 24, 50), (90, 60, 40), legs=(26, 36, 70), hair_style="bald", extra=tuba, collar=WHITE)
    figure("q-kurdirektor", (26, 36, 70), (16, 24, 50), (150, 150, 156), legs=WHITE, shoes=(30, 30, 36), hair_style="bald", extra=kapitaen, collar=WHITE)
    for n, f in [("q-pferd", i_pferd), ("q-kranz", i_kranz), ("q-theke", i_theke), ("q-fass", i_fass), ("q-glocke", i_glocke), ("q-bierdeckel", i_bierdeckel),
                 ("q-bollerwagen", i_bollerwagen), ("q-kamelle", i_kamelle), ("q-kanone", i_kanone), ("q-traktor", i_traktor), ("q-struessjer", i_struessjer),
                 ("q-nubbel", i_nubbel), ("q-strandkorb", i_strandkorb), ("q-handtuch", i_handtuch), ("q-tasche", i_tasche), ("q-sandburg", i_sandburg),
                 ("q-broetchen", i_broetchen), ("q-tonne", i_tonne), ("q-schild", i_schild), ("q-dusche", i_dusche), ("q-kasse", i_kasse), ("q-noten", i_noten),
                 ("q-eimer", i_eimer), ("ab-buetzchen", i_buetzchen)]:
        icon(n, f)
    for n, f in [("bg-brauhaus", bg_brauhaus), ("bg-zoch", bg_zoch), ("bg-nubbel", bg_nubbel), ("bg-strand", bg_strand), ("bg-lokal", bg_lokal), ("bg-kurpark", bg_kurpark)]:
        kulisse(n, f)
