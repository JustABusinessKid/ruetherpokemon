"""Grafik des Pakets „weltlauf“ der Ibiza-Welt (js/ibiza/weltlauf/): Deko der sieben Themenabende, Ereignisfiguren und -kulissen,
alles nach der Flut (Sandsäcke, Pfützen, Schlamm, treibende Liege, Treibgut). Von Hand als PIL-Pixelart im Stil der q-*.png:
64x64, Kunst-Pixel in 2er-Schritten, dunkelgrüne Kontur (art/README.md, Vorbild art/kraemer.py). Keine Fotos, keine echten Gesichter.
Aufruf im Projektordner: python -B art/ibiza-welt/weltlauf/weltlauf.py   (einzelne Bilder: Namen dahinter)
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
sys.path.insert(0, str(OUT.parents[1]))
from kraemer import INK, SKIN, SKIN_D, BLUSH  # noqa: E402  (gleiche Kontur, gleiche Hautfarben)

WHITE, WHITE_D, CREAM = (250, 250, 250), (206, 212, 220), (244, 232, 200)
RED, RED_D, GOLD, GOLD_D = (224, 99, 76), (176, 59, 43), (242, 201, 76), (224, 165, 43)
GREEN, GREEN_D, TEAL, BLUE, BLUE_D = (60, 160, 80), (47, 107, 79), (63, 193, 176), (63, 142, 245), (40, 96, 190)
PINK, PURPLE, ORANGE, BROWN, BROWN_D = (242, 143, 176), (155, 107, 223), (242, 153, 74), (138, 93, 54), (90, 58, 30)
BLACK, GREY, GREY_D, SAND, SAND_D, WATER, WATER_L = (30, 30, 36), (190, 196, 204), (120, 128, 138), (224, 200, 140), (196, 166, 104), (110, 176, 220), (176, 216, 240)
MUD, MUD_D = (122, 92, 60), (92, 66, 42)
FLUT, FLUT_L = (188, 150, 98), (232, 206, 152)  # Lehmwasser wie die Flut selbst (js/quest/ibiza-weather.js BANDS), nicht blau


def new():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def finish(im, name, kontur=True):
    """Kontur um alles Deckende, dann x2."""
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    if kontur:
        a = im.split()[3].point(lambda v: 255 if v else 0)
        out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    out.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def mensch(d, hemd, hemd_d, haar, beine=(40, 50, 70), schuhe=BLACK, lang=False, haut=SKIN):
    """Figur von vorn wie in kraemer.figure, ohne zu speichern (damit Kleid, Schleier, Helm darüber passen)."""
    r(d, 12, 24, 14, 27, beine); r(d, 17, 24, 19, 27, beine)
    r(d, 11, 28, 14, 29, schuhe); r(d, 17, 28, 20, 29, schuhe)
    r(d, 9, 15, 22, 24, hemd); r(d, 7, 16, 8, 22, hemd); r(d, 23, 16, 24, 22, hemd)
    r(d, 9, 23, 22, 24, hemd_d); r(d, 7, 23, 8, 24, haut); r(d, 23, 23, 24, 24, haut)
    r(d, 11, 5, 20, 14, haut); r(d, 10, 7, 21, 12, haut)
    r(d, 13, 9, 13, 10, INK); r(d, 18, 9, 18, 10, INK)
    r(d, 11, 11, 12, 11, BLUSH); r(d, 19, 11, 20, 11, BLUSH); r(d, 14, 12, 17, 12, (150, 60, 50))
    r(d, 11, 3, 20, 6, haar); r(d, 10, 5, 11, 8, haar); r(d, 20, 5, 21, 8, haar)
    if lang:
        r(d, 9, 5, 11, 17, haar); r(d, 20, 5, 22, 17, haar)


# ---------- Deko der Themenabende: je ein Stück zum Hinstellen (deko-…) und eins für den Tisch (tisch-…) ----------
def deko_weiss(d):      # weißer Lampion am Stab
    r(d, 15, 20, 16, 30, BROWN); r(d, 10, 6, 21, 19, WHITE); r(d, 12, 4, 19, 21, WHITE); r(d, 10, 9, 21, 9, WHITE_D); r(d, 10, 13, 21, 13, WHITE_D); r(d, 10, 17, 21, 17, WHITE_D); r(d, 14, 2, 17, 3, GOLD)


def tisch_weiss(d):     # weiße Kerze im Glas mit Blüte
    r(d, 11, 14, 20, 27, WATER_L); r(d, 13, 10, 18, 26, WHITE); r(d, 15, 6, 16, 9, GOLD); r(d, 15, 4, 16, 5, ORANGE); r(d, 8, 26, 23, 28, WHITE_D); r(d, 21, 22, 24, 25, WHITE); r(d, 22, 23, 23, 24, GOLD)


def deko_spanisch(d):   # Wimpelkette rot-gelb am Pfosten
    r(d, 4, 4, 5, 30, BROWN); r(d, 26, 4, 27, 30, BROWN); r(d, 5, 6, 26, 6, BROWN_D)
    for i, c in enumerate((RED, GOLD, RED, GOLD, RED)):
        x = 6 + i * 4; r(d, x, 7, x + 3, 9, c); r(d, x + 1, 10, x + 2, 12, c)
    r(d, 12, 18, 19, 27, RED); r(d, 10, 20, 21, 24, RED); r(d, 14, 20, 17, 24, GOLD)


def tisch_spanisch(d):  # Nelke im Krug
    r(d, 12, 16, 19, 27, RED_D); r(d, 11, 18, 20, 24, RED_D); r(d, 13, 18, 18, 19, GOLD); r(d, 15, 8, 16, 15, GREEN); r(d, 12, 3, 19, 8, RED); r(d, 14, 2, 17, 9, RED); r(d, 15, 5, 16, 6, RED_D)


def deko_piraten(d):    # Flagge mit Schädel
    r(d, 5, 2, 6, 30, BROWN); r(d, 7, 3, 26, 16, BLACK); r(d, 13, 6, 20, 11, WHITE); r(d, 14, 12, 19, 13, WHITE); r(d, 14, 8, 15, 9, BLACK); r(d, 18, 8, 19, 9, BLACK); r(d, 10, 13, 12, 14, WHITE); r(d, 21, 13, 23, 14, WHITE)


def tisch_piraten(d):   # kleine Schatzkiste, offen
    r(d, 6, 16, 25, 27, BROWN); r(d, 6, 20, 25, 21, BROWN_D); r(d, 6, 10, 25, 15, BROWN_D); r(d, 8, 13, 23, 17, GOLD); r(d, 10, 12, 13, 13, GOLD); r(d, 17, 11, 20, 13, GOLD); r(d, 14, 21, 17, 24, GOLD_D); r(d, 11, 14, 12, 15, WHITE)


def deko_gala(d):       # Kandelaber mit drei Kerzen
    r(d, 15, 12, 16, 28, GOLD); r(d, 10, 28, 21, 30, GOLD_D); r(d, 7, 13, 24, 14, GOLD); r(d, 7, 10, 8, 13, GOLD); r(d, 23, 10, 24, 13, GOLD)
    for x in (7, 15, 23):
        r(d, x, 5, x + 1, 10 if x != 15 else 11, WHITE); r(d, x, 2, x + 1, 4, ORANGE)


def tisch_gala(d):      # Sektkühler mit Flasche
    r(d, 9, 16, 22, 28, GREY); r(d, 8, 15, 23, 17, WHITE_D); r(d, 9, 26, 22, 28, GREY_D); r(d, 14, 5, 17, 16, GREEN_D); r(d, 14, 3, 17, 6, GOLD); r(d, 11, 13, 13, 15, WATER_L); r(d, 18, 12, 20, 15, WATER_L)


def deko_neunziger(d):  # Discokugel
    r(d, 15, 1, 16, 6, GREY_D); r(d, 9, 9, 22, 22, GREY); r(d, 11, 7, 20, 24, GREY)
    for (x, y, c) in ((11, 10, WHITE), (15, 9, PINK), (19, 11, WHITE), (10, 15, TEAL), (14, 14, WHITE), (18, 16, PURPLE), (12, 19, WHITE), (16, 20, TEAL), (20, 19, WHITE)):
        r(d, x, y, x + 1, y + 1, c)
    r(d, 5, 12, 6, 13, GOLD); r(d, 25, 20, 26, 21, PINK); r(d, 6, 24, 7, 25, TEAL)


def tisch_neunziger(d):  # Kassette
    r(d, 4, 10, 27, 24, PURPLE); r(d, 6, 12, 25, 18, CREAM); r(d, 9, 14, 12, 16, BLACK); r(d, 19, 14, 22, 16, BLACK); r(d, 13, 15, 18, 15, BLACK); r(d, 9, 20, 22, 23, GREY_D); r(d, 6, 20, 7, 21, PINK)


def deko_schlager(d):   # Herz auf dem Stab mit Lichtern
    r(d, 15, 20, 16, 30, BROWN); r(d, 7, 6, 14, 13, RED); r(d, 17, 6, 24, 13, RED); r(d, 6, 8, 25, 14, RED); r(d, 9, 15, 22, 17, RED); r(d, 12, 18, 19, 19, RED); r(d, 14, 20, 17, 21, RED)
    for (x, y) in ((9, 8), (21, 8), (15, 11), (11, 15), (19, 15)):
        r(d, x, y, x + 1, y + 1, GOLD)


def tisch_schlager(d):  # Mikrofon im Ständer
    r(d, 8, 28, 23, 29, GREY_D); r(d, 15, 14, 16, 28, GREY_D); r(d, 12, 3, 19, 10, GREY); r(d, 13, 2, 18, 11, GREY); r(d, 13, 5, 18, 5, GREY_D); r(d, 13, 8, 18, 8, GREY_D); r(d, 14, 11, 17, 14, BLACK); r(d, 22, 6, 23, 7, GOLD); r(d, 7, 9, 8, 10, PINK)


def deko_karibik(d):    # Fackel
    r(d, 15, 14, 16, 30, BROWN); r(d, 12, 11, 19, 14, BROWN_D); r(d, 12, 5, 19, 10, ORANGE); r(d, 14, 2, 17, 10, ORANGE); r(d, 14, 6, 17, 10, GOLD); r(d, 15, 8, 16, 10, WHITE)


def tisch_karibik(d):   # Kokosnuss mit Schirmchen
    r(d, 8, 14, 23, 26, BROWN); r(d, 10, 12, 21, 28, BROWN); r(d, 11, 13, 20, 15, CREAM); r(d, 17, 5, 18, 14, GREY_D); r(d, 12, 3, 23, 6, PINK); r(d, 14, 2, 21, 3, PINK); r(d, 12, 8, 13, 13, GREEN)


# ---------- Stationen der Themenabende ----------
def fotowand(d):
    r(d, 4, 4, 27, 26, WHITE); r(d, 6, 6, 25, 24, WATER_L); r(d, 6, 18, 25, 24, SAND); r(d, 19, 8, 22, 11, GOLD); r(d, 9, 10, 10, 20, BROWN); r(d, 6, 8, 13, 11, GREEN); r(d, 6, 27, 7, 30, BROWN); r(d, 24, 27, 25, 30, BROWN)


def schatz(d):          # rotes Kreuz im Sand
    r(d, 6, 20, 25, 28, SAND); r(d, 8, 18, 23, 29, SAND); r(d, 10, 21, 12, 22, RED_D); r(d, 13, 23, 18, 24, RED_D); r(d, 19, 21, 21, 22, RED_D); r(d, 10, 25, 12, 26, RED_D); r(d, 19, 25, 21, 26, RED_D)
    r(d, 22, 8, 23, 20, BROWN); r(d, 18, 12, 27, 17, GREY); r(d, 20, 17, 25, 18, GREY_D)


def limbo(d):
    r(d, 5, 6, 6, 29, BROWN); r(d, 25, 6, 26, 29, BROWN); r(d, 3, 28, 8, 29, BROWN_D); r(d, 23, 28, 28, 29, BROWN_D); r(d, 4, 14, 27, 15, GOLD); r(d, 9, 14, 11, 15, RED); r(d, 15, 14, 17, 15, RED); r(d, 21, 14, 23, 15, RED); r(d, 5, 4, 6, 5, ORANGE); r(d, 25, 4, 26, 5, ORANGE)


def paella(d):
    r(d, 4, 14, 27, 24, BLACK); r(d, 6, 15, 25, 22, GOLD); r(d, 1, 17, 3, 19, GREY_D); r(d, 28, 17, 30, 19, GREY_D)
    for (x, y, c) in ((8, 16, RED), (13, 18, GREEN), (18, 16, RED), (22, 19, ORANGE), (10, 20, ORANGE), (16, 20, RED)):
        r(d, x, y, x + 1, y + 1, c)
    r(d, 9, 25, 10, 29, GREY_D); r(d, 21, 25, 22, 29, GREY_D); r(d, 14, 8, 15, 12, WHITE_D); r(d, 18, 6, 19, 11, WHITE_D)


def themenstand(d):     # kleine Bude mit Markise
    r(d, 4, 14, 27, 28, BROWN); r(d, 6, 16, 25, 22, CREAM); r(d, 3, 6, 28, 13, RED); r(d, 8, 6, 12, 13, WHITE); r(d, 18, 6, 22, 13, WHITE); r(d, 9, 17, 11, 21, GOLD); r(d, 14, 18, 17, 21, TEAL); r(d, 20, 17, 22, 21, PINK)


# ---------- Ereignisse ----------
def bus(d):             # Reisebus von der Seite
    r(d, 1, 9, 30, 24, CREAM); r(d, 1, 19, 30, 24, TEAL); r(d, 3, 11, 26, 16, WATER); r(d, 9, 11, 9, 16, CREAM); r(d, 15, 11, 15, 16, CREAM); r(d, 21, 11, 21, 16, CREAM); r(d, 27, 11, 29, 17, WATER_L)
    r(d, 5, 23, 10, 28, BLACK); r(d, 21, 23, 26, 28, BLACK); r(d, 7, 25, 8, 26, GREY); r(d, 23, 25, 24, 26, GREY); r(d, 29, 20, 30, 21, GOLD); r(d, 1, 8, 30, 8, WHITE_D)


def feuerwehrauto(d):
    r(d, 1, 12, 30, 24, RED); r(d, 20, 8, 30, 16, RED); r(d, 23, 10, 29, 14, WATER_L); r(d, 1, 18, 30, 19, WHITE); r(d, 3, 8, 17, 10, GREY); r(d, 3, 10, 4, 12, GREY); r(d, 16, 10, 17, 12, GREY)
    r(d, 5, 23, 10, 28, BLACK); r(d, 21, 23, 26, 28, BLACK); r(d, 7, 25, 8, 26, GREY); r(d, 23, 25, 24, 26, GREY); r(d, 24, 5, 26, 7, BLUE); r(d, 29, 20, 30, 21, GOLD)


def braut(d):
    mensch(d, WHITE, WHITE_D, (120, 70, 40), beine=WHITE, schuhe=WHITE, lang=True)
    r(d, 7, 20, 24, 29, WHITE); r(d, 5, 24, 26, 29, WHITE); r(d, 5, 28, 26, 29, WHITE_D); r(d, 9, 2, 22, 4, WHITE); r(d, 21, 4, 24, 16, WHITE)
    r(d, 13, 17, 18, 21, PINK); r(d, 14, 16, 17, 22, GREEN); r(d, 14, 18, 15, 19, RED); r(d, 17, 19, 18, 20, GOLD)


def braeutigam(d):
    mensch(d, (40, 44, 56), (24, 28, 36), (60, 40, 30), beine=(40, 44, 56))
    r(d, 14, 15, 17, 22, WHITE); r(d, 15, 16, 16, 17, RED_D); r(d, 10, 17, 11, 18, PINK); r(d, 11, 1, 20, 3, BLACK); r(d, 9, 4, 22, 4, BLACK)


def bogen(d):           # Hochzeitsbogen mit Blumen
    r(d, 4, 8, 6, 30, WHITE); r(d, 25, 8, 27, 30, WHITE); r(d, 4, 4, 27, 7, WHITE); r(d, 7, 2, 24, 4, WHITE)
    for (x, y, c) in ((4, 9, PINK), (6, 14, GREEN), (4, 19, PINK), (25, 11, PINK), (27, 16, GREEN), (25, 21, PINK), (9, 2, PINK), (14, 1, GREEN), (19, 2, PINK), (12, 5, RED), (22, 5, RED)):
        r(d, x, y, x + 2, y + 2, c)


def junggeselle(d):     # Bräutigam im Hasenkostüm mit Bauchladen
    mensch(d, PINK, (210, 110, 146), PINK, beine=PINK, schuhe=WHITE)
    r(d, 11, 0, 13, 5, PINK); r(d, 18, 0, 20, 5, PINK); r(d, 12, 1, 12, 4, WHITE); r(d, 19, 1, 19, 4, WHITE); r(d, 10, 3, 21, 6, PINK)
    r(d, 6, 19, 25, 23, BROWN); r(d, 8, 17, 10, 19, GOLD); r(d, 13, 16, 15, 19, GREEN); r(d, 18, 17, 20, 19, RED); r(d, 22, 17, 23, 19, WHITE); r(d, 9, 14, 9, 18, BROWN_D); r(d, 22, 14, 22, 18, BROWN_D)


def feuerwehr(d):       # Feuerwehrmann
    mensch(d, (40, 50, 90), (28, 36, 66), (60, 40, 30), beine=(40, 50, 90))
    r(d, 9, 20, 22, 21, GOLD); r(d, 7, 19, 8, 20, GOLD); r(d, 23, 19, 24, 20, GOLD); r(d, 10, 1, 21, 5, RED); r(d, 9, 5, 22, 6, RED_D); r(d, 14, 2, 17, 4, GOLD); r(d, 25, 12, 26, 26, GREY_D); r(d, 24, 10, 27, 12, RED)


def wespen(d):          # Schwarm
    for (x, y) in ((6, 8), (17, 5), (24, 13), (10, 18), (20, 21), (13, 12)):
        r(d, x, y, x + 4, y + 2, GOLD); r(d, x + 1, y, x + 1, y + 2, BLACK); r(d, x + 3, y, x + 3, y + 2, BLACK); r(d, x + 1, y - 2, x + 3, y - 1, WATER_L)


def kerze(d):
    r(d, 13, 12, 18, 26, WHITE); r(d, 13, 12, 18, 13, WHITE_D); r(d, 15, 9, 16, 11, BLACK); r(d, 14, 4, 17, 8, ORANGE); r(d, 15, 5, 16, 8, GOLD); r(d, 10, 26, 21, 28, GOLD_D); r(d, 18, 15, 18, 19, WHITE_D)


def absperrung(d):      # rot-weißes Band zwischen zwei Pfosten
    r(d, 4, 8, 6, 29, GREY_D); r(d, 25, 8, 27, 29, GREY_D); r(d, 2, 28, 8, 29, BLACK); r(d, 23, 28, 29, 29, BLACK)
    for i in range(6):
        r(d, 7 + i * 3, 12, 9 + i * 3, 15, RED if i % 2 == 0 else WHITE)
    r(d, 4, 6, 6, 7, RED); r(d, 25, 6, 27, 7, RED)


def sicherung(d):       # Sicherungskasten
    r(d, 6, 4, 25, 27, GREY); r(d, 8, 6, 23, 25, WHITE_D); r(d, 10, 8, 12, 14, BLACK); r(d, 15, 8, 17, 14, BLACK); r(d, 20, 8, 22, 14, BLACK); r(d, 10, 8, 12, 10, GREEN); r(d, 15, 8, 17, 10, GREEN); r(d, 20, 12, 22, 14, RED)
    r(d, 12, 18, 19, 22, GOLD); r(d, 15, 17, 16, 23, BLACK); r(d, 14, 20, 17, 20, BLACK)


def teleskop(d):
    r(d, 15, 16, 16, 22, GREY_D); r(d, 10, 22, 11, 29, BROWN); r(d, 20, 22, 21, 29, BROWN); r(d, 15, 22, 16, 29, BROWN); r(d, 6, 14, 22, 17, WHITE); r(d, 20, 10, 27, 13, WHITE); r(d, 22, 12, 25, 15, WHITE); r(d, 4, 15, 6, 16, BLACK); r(d, 26, 9, 28, 12, BLUE)


def sand(d):            # Sandverwehung
    r(d, 4, 22, 27, 27, SAND); r(d, 8, 18, 23, 22, SAND); r(d, 12, 15, 19, 18, SAND); r(d, 6, 26, 25, 27, SAND_D); r(d, 10, 20, 12, 20, SAND_D); r(d, 17, 17, 19, 17, SAND_D)


def spender(d):         # Desinfektionsspender auf dem Ständer
    r(d, 15, 16, 16, 28, GREY_D); r(d, 10, 28, 21, 29, GREY_D); r(d, 11, 5, 20, 16, WHITE); r(d, 13, 8, 18, 13, WATER_L); r(d, 14, 2, 17, 4, BLUE); r(d, 17, 3, 21, 4, BLUE); r(d, 14, 14, 17, 15, GREEN)


# ---------- nach der Flut ----------
def sandsack(d):        # drei Sandsäcke gestapelt
    r(d, 3, 20, 15, 27, SAND); r(d, 16, 20, 28, 27, SAND); r(d, 9, 12, 22, 19, SAND); r(d, 3, 26, 15, 27, SAND_D); r(d, 16, 26, 28, 27, SAND_D); r(d, 9, 18, 22, 19, SAND_D); r(d, 14, 13, 17, 13, SAND_D); r(d, 7, 21, 10, 21, SAND_D); r(d, 21, 21, 24, 21, SAND_D)


def pfuetze(d):
    r(d, 5, 18, 26, 25, FLUT); r(d, 8, 16, 22, 27, FLUT); r(d, 9, 19, 14, 20, FLUT_L); r(d, 18, 23, 21, 23, FLUT_L); r(d, 3, 20, 4, 22, FLUT); r(d, 27, 21, 28, 23, FLUT)


def lache(d):           # große Wasserlache mit Glanz (wird in Kacheln geschnitten)
    w, l = FLUT + (225,), FLUT_L + (240,)
    r(d, 6, 9, 25, 24, w); r(d, 3, 12, 28, 21, w); r(d, 9, 6, 21, 27, w); r(d, 1, 14, 30, 18, w); r(d, 12, 4, 18, 28, w); r(d, 22, 7, 26, 9, w); r(d, 5, 22, 8, 25, w)
    r(d, 7, 12, 13, 12, l); r(d, 9, 13, 11, 13, l); r(d, 18, 9, 22, 9, l); r(d, 19, 20, 25, 20, l); r(d, 21, 21, 23, 21, l); r(d, 10, 23, 14, 23, l); r(d, 15, 16, 17, 16, WHITE + (240,)); r(d, 4, 16, 6, 16, l)


def schlamm(d):
    r(d, 4, 19, 27, 26, MUD); r(d, 8, 16, 23, 28, MUD); r(d, 10, 20, 13, 21, MUD_D); r(d, 18, 23, 22, 24, MUD_D); r(d, 14, 17, 16, 17, MUD_D); r(d, 24, 14, 25, 15, MUD); r(d, 5, 15, 6, 16, MUD)


def liege_treibt(d):    # Sonnenliege, halb im Wasser
    r(d, 2, 20, 29, 27, WATER); r(d, 4, 12, 25, 19, WHITE); r(d, 5, 13, 24, 18, TEAL); r(d, 22, 6, 27, 14, WHITE); r(d, 23, 7, 26, 13, TEAL); r(d, 5, 15, 24, 15, WHITE); r(d, 4, 22, 9, 22, WATER_L); r(d, 18, 24, 25, 24, WATER_L); r(d, 11, 26, 15, 26, WATER_L)


# ---------- Treibgut (Dinge in der Tasche) ----------
def flipflop(d):
    r(d, 10, 5, 21, 26, ORANGE); r(d, 12, 3, 19, 28, ORANGE); r(d, 15, 8, 16, 14, BLUE); r(d, 12, 14, 14, 16, BLUE); r(d, 17, 14, 19, 16, BLUE)


def ente(d):
    r(d, 7, 15, 24, 25, GOLD); r(d, 9, 13, 22, 27, GOLD); r(d, 15, 6, 22, 14, GOLD); r(d, 23, 10, 26, 12, ORANGE); r(d, 19, 8, 20, 9, BLACK); r(d, 9, 18, 14, 21, GOLD_D)


def flaschenpost(d):
    r(d, 8, 12, 25, 21, WATER_L); r(d, 4, 14, 8, 19, WATER_L); r(d, 2, 15, 4, 18, BROWN); r(d, 12, 14, 21, 19, CREAM); r(d, 14, 16, 19, 16, GREY_D); r(d, 9, 13, 24, 13, WHITE)


def schwimmfluegel(d):
    r(d, 6, 8, 25, 23, ORANGE); r(d, 8, 6, 23, 25, ORANGE); r(d, 12, 11, 19, 20, (0, 0, 0, 0)); r(d, 8, 14, 11, 17, WHITE); r(d, 20, 14, 23, 17, WHITE); r(d, 14, 5, 17, 7, WHITE)


def muschel(d):
    r(d, 7, 12, 24, 24, PINK); r(d, 10, 9, 21, 26, PINK); r(d, 13, 25, 18, 27, CREAM)
    for x in (10, 13, 16, 19, 22):
        r(d, x, 11, x, 23, (210, 110, 146))


def flamingo(d):
    r(d, 15, 20, 15, 29, RED_D); r(d, 13, 29, 16, 29, RED_D); r(d, 17, 20, 17, 23, RED_D); r(d, 16, 23, 17, 24, RED_D); r(d, 9, 13, 21, 19, PINK); r(d, 7, 14, 9, 17, PINK); r(d, 11, 15, 17, 17, (226, 116, 152)); r(d, 20, 5, 22, 15, PINK); r(d, 20, 3, 25, 6, PINK); r(d, 25, 5, 27, 7, BLACK); r(d, 23, 4, 23, 4, INK)


def torte(d):           # Hochzeitstorte, drei Stöcke
    r(d, 5, 20, 26, 27, CREAM); r(d, 8, 13, 23, 19, WHITE); r(d, 11, 7, 20, 12, CREAM); r(d, 5, 20, 26, 21, PINK); r(d, 8, 13, 23, 14, PINK); r(d, 11, 7, 20, 8, PINK); r(d, 3, 28, 28, 29, GREY)
    r(d, 13, 2, 14, 6, BLACK); r(d, 17, 2, 18, 6, WHITE); r(d, 13, 1, 13, 1, PINK); r(d, 9, 23, 11, 25, RED); r(d, 20, 23, 22, 25, RED); r(d, 14, 16, 17, 17, RED)


# ---------- Kleidung als Overlay ums Gesicht (gezeichnet 40 x 40 um die Kopfmitte, das Gesicht bleibt frei) ----------
def piratenhut(d):
    r(d, 3, 4, 28, 7, BLACK); r(d, 7, 1, 24, 4, BLACK); r(d, 1, 6, 4, 7, BLACK); r(d, 27, 6, 30, 7, BLACK); r(d, 14, 2, 17, 4, WHITE); r(d, 15, 5, 16, 5, WHITE); r(d, 3, 7, 28, 7, GOLD)


def hasenohren(d):
    r(d, 9, 0, 12, 6, PINK); r(d, 19, 0, 22, 6, PINK); r(d, 10, 1, 11, 5, WHITE); r(d, 20, 1, 21, 5, WHITE); r(d, 8, 6, 23, 7, PINK)


# ---------- Tagesrhythmus ----------
def sprinkler(d):
    r(d, 14, 22, 17, 27, GREY_D); r(d, 12, 27, 19, 28, BLACK); r(d, 13, 19, 18, 21, GREY)
    for (x, y) in ((8, 16), (5, 11), (10, 8), (15, 5), (20, 8), (25, 11), (22, 16), (15, 12), (3, 18), (27, 18)):
        r(d, x, y, x + 1, y + 1, WATER_L)


def liegenstapel(d):    # fünf Liegen übereinander
    for i in range(5):
        y = 24 - i * 4; r(d, 4, y, 27, y + 2, WHITE); r(d, 5, y, 26, y, TEAL)
    r(d, 5, 27, 6, 29, GREY_D); r(d, 25, 27, 26, 29, GREY_D)


BILDER = {
    "deko-weiss": deko_weiss, "tisch-weiss": tisch_weiss, "deko-spanisch": deko_spanisch, "tisch-spanisch": tisch_spanisch, "deko-piraten": deko_piraten, "tisch-piraten": tisch_piraten,
    "deko-gala": deko_gala, "tisch-gala": tisch_gala, "deko-neunziger": deko_neunziger, "tisch-neunziger": tisch_neunziger, "deko-schlager": deko_schlager, "tisch-schlager": tisch_schlager,
    "deko-karibik": deko_karibik, "tisch-karibik": tisch_karibik, "fotowand": fotowand, "schatz": schatz, "limbo": limbo, "paella": paella, "themenstand": themenstand,
    "bus": bus, "feuerwehrauto": feuerwehrauto, "braut": braut, "braeutigam": braeutigam, "bogen": bogen, "junggeselle": junggeselle, "feuerwehr": feuerwehr, "wespen": wespen, "kerze": kerze,
    "absperrung": absperrung, "sicherung": sicherung, "teleskop": teleskop, "sand": sand, "spender": spender, "sandsack": sandsack, "pfuetze": pfuetze, "lache": lache, "lache-klein": lache, "schlamm": schlamm, "liege-treibt": liege_treibt,
    "flipflop": flipflop, "ente": ente, "flaschenpost": flaschenpost, "schwimmfluegel": schwimmfluegel, "muschel": muschel, "piratenhut": piratenhut, "hasenohren": hasenohren,
    "sprinkler": sprinkler, "liegenstapel": liegenstapel, "flamingo": flamingo, "torte": torte,
}
GROSS = {"bus": 4, "feuerwehrauto": 4, "bogen": 3, "lache": 4, "lache-klein": 3}  # was draußen größer als ein Punkt sein muss: n x n Kacheln <name>-<zeile><spalte> (gross() in hilfe.js)


def kacheln(name, n):
    im = Image.open(OUT / f"{name}.png").resize((64 * n, 64 * n), Image.NEAREST)
    for i in range(n * n):
        z, s = divmod(i, n)
        im.crop((s * 64, z * 64, s * 64 + 64, z * 64 + 64)).save(OUT / f"{name}-{z}{s}.png")
    print("ok", name, n * n, "Kacheln")

OHNE_KONTUR = {"wespen", "pfuetze", "lache", "lache-klein", "schlamm", "sand"}  # Flächen am Boden und der Schwarm wirken ohne Rand besser

if __name__ == "__main__":
    for name in (sys.argv[1:] or BILDER):
        im, d = new()
        BILDER[name](d)
        finish(im, name, kontur=name not in OHNE_KONTUR)
        if name in GROSS:
            kacheln(name, GROSS[name])
