"""Figuren und Gegenstände der Missionsgruppe „pool“ (Liegen-Krieg, Duschpflicht vor der Sauna, Masterclass Ibiza), von Hand als
PIL-Pixelart im Stil der q-*.png: 64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur. Figuren-Baukasten aus art/kraemer.py.
Aufruf im Projektordner: python -B art/ibiza-welt/missionen/pool/zeichne.py
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parents[2]))
import kraemer  # noqa: E402
from kraemer import INK, SKIN, figure, icon, r  # noqa: E402

kraemer.OUT = HIER
WHITE, CREAM, TEAL, BRICK, GOLD = (250, 250, 245), (244, 232, 200), (63, 193, 176), (176, 59, 43), (242, 201, 76)
ORANGE, BLUE, PINK, GREEN, WOOD, STEEL = (242, 153, 74), (63, 142, 245), (242, 143, 176), (91, 181, 90), (138, 93, 54), (150, 158, 168)
ROT, ROT_D = (236, 128, 104), (206, 92, 76)  # englischer Sonnenbrand
DARK, WATER, FOAM = (40, 46, 54), (110, 200, 236), (226, 246, 252)


# ---------- Figuren ----------
def haut(d, c):  # Gesicht und Hände umfärben (Sonnenbrand), Augen und Mund neu
    r(d, 11, 6, 20, 14, c); r(d, 10, 7, 21, 12, c); r(d, 7, 23, 8, 24, c); r(d, 23, 23, 24, 24, c)
    r(d, 13, 9, 13, 10, INK); r(d, 18, 9, 18, 10, INK); r(d, 14, 12, 17, 12, (120, 40, 34))


def krug(d, x=24):
    r(d, x, 15, x + 4, 22, GOLD); r(d, x, 13, x + 4, 15, WHITE); r(d, x + 5, 16, x + 6, 20, WHITE)


def tuch_arm(d, a, b):
    r(d, 3, 16, 8, 26, a)
    for y in (18, 22):
        r(d, 3, y, 8, y + 1, b)


def e_tuch(d):
    haut(d, ROT); r(d, 9, 15, 22, 17, ROT); r(d, 7, 16, 8, 22, ROT); r(d, 23, 16, 24, 22, ROT)
    r(d, 10, 3, 21, 5, WHITE); r(d, 14, 3, 17, 5, BRICK); r(d, 8, 5, 21, 6, WHITE); tuch_arm(d, WHITE, BRICK)


def e_bier(d):
    haut(d, ROT); r(d, 9, 15, 22, 22, ROT); r(d, 7, 16, 8, 22, ROT); r(d, 23, 16, 24, 22, ROT); r(d, 11, 19, 12, 19, ROT_D); r(d, 19, 19, 20, 19, ROT_D)
    r(d, 11, 8, 14, 10, INK); r(d, 17, 8, 20, 10, INK); r(d, 15, 9, 16, 9, INK); krug(d)


def poolboy(d):
    r(d, 13, 15, 18, 16, WHITE); r(d, 26, 6, 27, 27, WOOD); r(d, 23, 4, 30, 7, WATER); r(d, 23, 4, 30, 4, STEEL)


def spa_schlauch(d):
    r(d, 24, 18, 29, 20, STEEL); r(d, 29, 17, 30, 21, DARK); r(d, 20, 21, 25, 22, GREEN); r(d, 18, 22, 21, 23, GREEN); r(d, 17, 23, 18, 29, GREEN)
    r(d, 13, 15, 18, 15, TEAL)


def spa_eimer(d):
    r(d, 22, 20, 30, 28, WOOD); r(d, 22, 22, 30, 22, STEEL); r(d, 22, 26, 30, 26, STEEL); r(d, 23, 18, 29, 20, FOAM); r(d, 5, 9, 6, 24, WOOD); r(d, 3, 6, 8, 9, WOOD)
    r(d, 10, 15, 21, 16, WHITE)


def badekappe(d):
    r(d, 10, 3, 21, 7, PINK); r(d, 13, 2, 18, 3, PINK)
    for x in (11, 14, 17, 20):
        r(d, x, 4, x, 5, WHITE)
    r(d, 12, 8, 14, 9, BLUE); r(d, 17, 8, 19, 9, BLUE); r(d, 3, 17, 9, 24, TEAL); r(d, 5, 19, 7, 22, CREAM)


def kegler(d):
    r(d, 13, 15, 18, 15, WHITE); r(d, 11, 18, 14, 20, GOLD); r(d, 23, 18, 29, 24, DARK); r(d, 25, 19, 25, 19, WHITE); r(d, 27, 19, 27, 19, WHITE)


def busgast(d):
    r(d, 12, 8, 14, 10, WHITE); r(d, 17, 8, 19, 10, WHITE); r(d, 13, 9, 13, 10, INK); r(d, 18, 9, 18, 10, INK)
    r(d, 12, 18, 19, 22, DARK); r(d, 14, 19, 17, 21, WATER); r(d, 24, 20, 29, 27, BRICK); r(d, 25, 18, 28, 20, WOOD)


def closer(d):
    r(d, 13, 15, 18, 22, WHITE); r(d, 15, 16, 16, 22, GOLD); r(d, 23, 14, 28, 22, WOOD); r(d, 24, 15, 27, 21, WHITE); r(d, 22, 12, 23, 19, BLUE)
    r(d, 21, 8, 22, 11, DARK); r(d, 19, 12, 21, 12, DARK)


# ---------- Liegen (gedreht wie auf der gebackenen Karte: a = 28 Grad nach rechts, b = 62 Grad nach links) ----------
def liege(name, paint):
    for art, winkel in (("a", -28), ("b", 62)):
        im = Image.new("RGBA", (40, 40), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        r(d, 13, 5, 26, 35, (236, 222, 200)); r(d, 13, 5, 26, 9, (250, 244, 230)); r(d, 13, 10, 26, 10, (190, 170, 140))
        paint(d)
        im = im.rotate(winkel, resample=Image.NEAREST)
        im = im.crop((4, 4, 36, 36))
        im.paste((0, 0, 0, 0), (0, 0, 32, 1)); im.paste((0, 0, 0, 0), (0, 31, 32, 32)); im.paste((0, 0, 0, 0), (0, 0, 1, 32)); im.paste((0, 0, 0, 0), (31, 0, 32, 32))  # Platz für die Kontur
        kraemer.finish(im, f"{name}-{art}")


def t_eng(d):
    r(d, 13, 9, 26, 34, WHITE); r(d, 18, 9, 21, 34, BRICK); r(d, 13, 18, 26, 21, BRICK)


def t_rub(d):
    r(d, 13, 9, 26, 34, TEAL)
    for x, y in ((15, 12), (21, 15), (16, 20), (22, 24), (16, 29)):
        r(d, x, y, x + 3, y + 3, PINK); r(d, x + 1, y + 1, x + 2, y + 2, GOLD)


def t_kra(d):
    r(d, 13, 9, 26, 34, (240, 226, 170)); r(d, 13, 11, 26, 12, GOLD); r(d, 13, 31, 26, 32, GOLD)
    r(d, 16, 16, 18, 27, (176, 130, 40)); r(d, 19, 20, 20, 22, (176, 130, 40)); r(d, 21, 16, 23, 19, (176, 130, 40)); r(d, 21, 23, 23, 27, (176, 130, 40))


def t_wir(d):
    r(d, 13, 9, 26, 34, ORANGE); r(d, 13, 9, 26, 10, DARK); r(d, 13, 33, 26, 34, DARK)
    r(d, 16, 15, 18, 28, WHITE); r(d, 18, 15, 22, 17, WHITE); r(d, 18, 20, 22, 22, WHITE); r(d, 18, 26, 22, 28, WHITE); r(d, 22, 16, 24, 20, WHITE); r(d, 22, 22, 24, 27, WHITE)
    r(d, 19, 13, 20, 14, WHITE); r(d, 19, 29, 20, 30, WHITE)


# ---------- Gegenstände ----------
def i_stapel(d):  # eigene Handtücher, gefaltet
    for y, c in ((8, ORANGE), (14, (226, 134, 58)), (20, ORANGE)):
        r(d, 5, y, 26, y + 5, c); r(d, 5, y + 4, 26, y + 5, DARK); r(d, 7, y + 1, 9, y + 2, WHITE)


def i_eigen(d):
    r(d, 6, 9, 25, 23, ORANGE); r(d, 6, 9, 25, 11, DARK); r(d, 6, 21, 25, 23, DARK); r(d, 13, 13, 14, 19, WHITE); r(d, 15, 13, 17, 13, WHITE); r(d, 15, 16, 17, 16, WHITE); r(d, 15, 19, 17, 19, WHITE); r(d, 18, 14, 18, 15, WHITE); r(d, 18, 17, 18, 18, WHITE)


def i_fremd(d):  # zerknülltes fremdes Handtuch
    r(d, 7, 13, 24, 24, WHITE); r(d, 10, 9, 20, 13, WHITE); r(d, 5, 17, 7, 22, WHITE); r(d, 11, 11, 13, 24, BRICK); r(d, 14, 16, 24, 18, TEAL); r(d, 19, 10, 20, 15, PINK)


def i_wagen(d):  # Handtuchwagen
    r(d, 4, 9, 27, 23, STEEL); r(d, 6, 11, 25, 21, CREAM); r(d, 7, 5, 14, 10, WHITE); r(d, 15, 6, 23, 10, TEAL); r(d, 27, 5, 29, 7, DARK); r(d, 27, 5, 27, 12, DARK)
    r(d, 6, 24, 9, 27, DARK); r(d, 22, 24, 25, 27, DARK)


def i_kuehlbox(d):
    r(d, 5, 11, 26, 26, BLUE); r(d, 4, 7, 27, 11, WHITE); r(d, 13, 4, 18, 6, STEEL); r(d, 7, 14, 24, 15, WHITE); r(d, 12, 18, 19, 23, GOLD); r(d, 12, 18, 19, 18, WHITE)


def i_glocke(d):
    r(d, 7, 14, 24, 22, GOLD); r(d, 10, 10, 21, 14, GOLD); r(d, 14, 6, 17, 9, STEEL); r(d, 5, 23, 26, 26, WOOD); r(d, 10, 12, 12, 19, (255, 236, 160))


def i_wecker(d):
    r(d, 8, 9, 23, 24, BRICK); r(d, 10, 11, 21, 22, WHITE); r(d, 15, 12, 16, 17, INK); r(d, 16, 16, 19, 17, INK); r(d, 6, 5, 11, 8, GOLD); r(d, 20, 5, 25, 8, GOLD); r(d, 9, 25, 11, 27, DARK); r(d, 20, 25, 22, 27, DARK)


def i_regeln(d):
    r(d, 14, 20, 17, 29, WOOD); r(d, 4, 4, 27, 20, WHITE); r(d, 4, 4, 27, 7, BLUE); r(d, 7, 10, 24, 10, STEEL); r(d, 7, 13, 20, 13, STEEL); r(d, 7, 16, 22, 16, STEEL); r(d, 20, 15, 25, 19, BRICK)


def i_ofen(d):  # Saunaofen mit Steinen
    r(d, 6, 12, 25, 27, DARK); r(d, 8, 16, 23, 18, (90, 98, 108)); r(d, 8, 21, 23, 25, (232, 110, 60)); r(d, 10, 22, 12, 25, GOLD); r(d, 18, 22, 20, 25, GOLD)
    for x, y in ((6, 9), (11, 7), (16, 8), (21, 9)):
        r(d, x, y, x + 4, y + 4, STEEL); r(d, x, y, x + 2, y + 1, (200, 206, 214))


def i_aufguss(d):  # Kübel mit Kelle
    r(d, 6, 13, 21, 27, WOOD); r(d, 6, 16, 21, 17, STEEL); r(d, 6, 23, 21, 24, STEEL); r(d, 7, 11, 20, 13, WATER); r(d, 22, 5, 23, 18, WOOD); r(d, 20, 17, 26, 20, WOOD)


def i_oel(d):
    r(d, 11, 11, 20, 27, GREEN); r(d, 13, 7, 18, 11, GREEN); r(d, 13, 4, 18, 6, WOOD); r(d, 12, 15, 19, 22, WHITE); r(d, 14, 16, 17, 20, (47, 107, 79))


def i_salz(d):
    r(d, 7, 14, 24, 27, (230, 240, 250)); r(d, 9, 16, 22, 25, PINK); r(d, 7, 9, 24, 13, WOOD); r(d, 11, 18, 13, 20, WHITE); r(d, 17, 21, 19, 23, WHITE)


def i_rucksack(d):
    r(d, 7, 9, 24, 27, (47, 107, 79)); r(d, 12, 4, 19, 8, (36, 84, 62)); r(d, 9, 17, 22, 25, (36, 84, 62))
    for x, c in ((10, BRICK), (13, GOLD), (16, BLUE), (19, GREEN)):
        r(d, x, 13, x + 2, 15, c)


def i_kanne(d):  # Kaffee mit Butter
    r(d, 7, 11, 20, 26, WHITE); r(d, 21, 14, 25, 21, WHITE); r(d, 21, 16, 23, 19, (0, 0, 0, 0)); r(d, 9, 9, 18, 12, (110, 70, 40)); r(d, 11, 7, 16, 9, GOLD); r(d, 9, 3, 10, 6, STEEL); r(d, 15, 2, 16, 5, STEEL)


def i_dusche(d):  # Schwalldusche
    r(d, 14, 2, 17, 16, STEEL); r(d, 7, 14, 24, 17, STEEL); r(d, 7, 18, 24, 18, DARK)
    for x, y in ((8, 20), (12, 22), (16, 20), (20, 22), (23, 20)):
        r(d, x, y, x, y + 5, WATER)


def i_sprinkler(d):
    r(d, 14, 2, 17, 8, BRICK); r(d, 10, 9, 21, 11, STEEL); r(d, 13, 12, 18, 13, STEEL)
    for x, y in ((6, 15), (10, 18), (15, 16), (20, 18), (25, 15), (8, 23), (15, 24), (22, 23)):
        r(d, x, y, x + 1, y + 2, WATER)


def i_hahn(d):
    r(d, 6, 14, 25, 19, STEEL); r(d, 14, 8, 17, 14, STEEL); r(d, 8, 4, 23, 8, BRICK); r(d, 14, 4, 17, 8, WHITE); r(d, 6, 12, 8, 21, DARK); r(d, 23, 12, 25, 21, DARK); r(d, 12, 23, 13, 26, WATER)


def i_waermer(d):  # Handtuchwärmer
    for y in (5, 11, 17, 23):
        r(d, 5, y, 26, y + 1, STEEL)
    r(d, 5, 3, 7, 28, STEEL); r(d, 24, 3, 26, 28, STEEL); r(d, 10, 6, 21, 20, ORANGE); r(d, 10, 9, 21, 10, WHITE)


def i_duschliste(d):
    r(d, 7, 5, 24, 27, WOOD); r(d, 9, 8, 22, 25, WHITE); r(d, 12, 3, 19, 7, STEEL)
    for y in (11, 15, 19):
        r(d, 11, y, 17, y, STEEL); r(d, 19, y - 1, 20, y, GREEN)
    r(d, 11, 23, 20, 23, BRICK)


def i_stifte(d):  # Becher mit Kugelschreibern
    r(d, 9, 15, 22, 28, DARK); r(d, 9, 18, 22, 19, GOLD); r(d, 10, 5, 12, 15, BLUE); r(d, 14, 3, 16, 15, BRICK); r(d, 18, 6, 20, 15, BLUE); r(d, 10, 4, 12, 5, WHITE); r(d, 18, 5, 20, 6, WHITE)


def i_gong(d):
    r(d, 5, 4, 7, 28, WOOD); r(d, 24, 4, 26, 28, WOOD); r(d, 5, 4, 26, 6, WOOD); r(d, 10, 9, 21, 22, GOLD); r(d, 12, 7, 19, 24, GOLD); r(d, 14, 13, 17, 18, (224, 165, 43))


def i_banner(d):  # „Nur noch 12 Plätze“
    r(d, 4, 4, 27, 21, (36, 60, 120)); r(d, 4, 4, 27, 6, GOLD); r(d, 9, 10, 10, 18, WHITE); r(d, 8, 11, 8, 11, WHITE)
    r(d, 14, 10, 20, 11, WHITE); r(d, 19, 12, 20, 13, WHITE); r(d, 14, 14, 20, 14, WHITE); r(d, 14, 15, 15, 17, WHITE); r(d, 14, 18, 20, 18, WHITE); r(d, 8, 22, 9, 29, STEEL); r(d, 22, 22, 23, 29, STEEL)


def i_vertrag(d):
    r(d, 7, 4, 24, 28, WHITE); r(d, 9, 7, 22, 8, GOLD)
    for y in (11, 13, 15, 17, 19):
        r(d, 9, y, 22, y, (190, 196, 204))
    r(d, 9, 25, 15, 25, BLUE); r(d, 18, 21, 21, 26, BRICK)


def i_gast(d):  # Symbol: Leute im Saal
    for x, c in ((4, ORANGE), (12, TEAL), (20, PINK)):
        r(d, x + 1, 8, x + 6, 14, SKIN); r(d, x, 15, x + 7, 24, c)


if __name__ == "__main__":
    figure("q-tuchtrupp", ROT, ROT_D, WHITE, legs=(63, 110, 190), extra=e_tuch)
    figure("q-englaender", ROT, ROT_D, (214, 170, 90), legs=(230, 230, 236), extra=e_bier)
    figure("q-poolboy", TEAL, (44, 150, 136), (60, 40, 30), legs=WHITE, extra=poolboy)
    figure("q-spa", WHITE, (214, 224, 226), (110, 70, 40), legs=WHITE, hair_style="tail", extra=spa_schlauch, smile=False)
    figure("q-saunameister", TEAL, (44, 150, 136), (90, 60, 40), legs=SKIN, hair_style="bald", extra=spa_eimer, smile=False)
    figure("q-dame", (150, 90, 190), (120, 66, 156), PINK, legs=SKIN, extra=badekappe)
    figure("q-kegler", (226, 190, 60), (190, 150, 40), (170, 170, 176), legs=(90, 80, 70), hair_style="side", extra=kegler)
    figure("q-busgast", (220, 206, 176), (190, 174, 140), (226, 226, 230), legs=(150, 130, 100), hair_style="long", extra=busgast)
    figure("q-closer", (36, 60, 120), (26, 44, 92), (40, 30, 26), legs=(36, 60, 120), hair_style="side", extra=closer)
    for n, f in (("tuch-eng", t_eng), ("tuch-rub", t_rub), ("tuch-kra", t_kra), ("tuch-wir", t_wir)):
        liege(n, f)
    for n, f in list(globals().items()):
        if n.startswith("i_") and callable(f):
            icon(n[2:], f)
