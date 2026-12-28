"""Bilder der Krämer-Mission „Die Prüfung“ (js/quest/kraemer/pruefung.js), im Stil von art/kraemer.py (64x64, dunkelgrüne Kontur).
Aufruf im Projektordner: python art/kraemer_pruefung.py
Der Prüfer ist eine erfundene Figur ohne Vorbild. Alle Dateien heißen q-pruef-*, damit sie sich mit keiner anderen Mission beißen.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kraemer import r, figure, icon, SKIN  # noqa: E402

GREEN, GOLD, RED, BLUE = (91, 181, 90), (242, 201, 76), (176, 59, 43), (63, 142, 245)
PAPER, GREY, GREY_D, DARK = (250, 250, 245), (190, 196, 204), (150, 158, 168), (40, 46, 54)
WOOD, WOOD_D, WOOD_L = (138, 93, 54), (90, 58, 30), (176, 130, 80)
SUIT, SUIT_D = (104, 112, 128), (78, 86, 102)
NONE = (0, 0, 0, 0)


def uhr(d):  # rechts das Klemmbrett, der linke Arm angewinkelt: Blick auf die Uhr
    r(d, 23, 15, 28, 23, WOOD_L); r(d, 24, 17, 27, 22, PAPER); r(d, 25, 15, 26, 15, GREY_D); r(d, 25, 18, 26, 18, GREEN); r(d, 25, 20, 26, 20, GREEN)
    r(d, 7, 16, 8, 24, NONE); r(d, 5, 16, 8, 18, SUIT); r(d, 4, 13, 6, 15, SKIN); r(d, 4, 16, 6, 16, GOLD)
    r(d, 15, 17, 16, 22, RED)  # Krawatte


def i_akten(d):  # Aktenschrank: zwei Böden voller Ordner
    r(d, 4, 3, 27, 28, WOOD); r(d, 6, 5, 25, 15, WOOD_D); r(d, 6, 17, 25, 26, WOOD_D)
    for i, c in enumerate([DARK, BLUE, DARK, GOLD, BLUE, DARK]):
        x = 7 + i * 3
        r(d, x, 6, x + 1, 15, c); r(d, x, 8, x + 1, 9, PAPER); r(d, x, 18, x + 1, 26, c); r(d, x, 20, x + 1, 21, PAPER)


def i_ordner(d):  # ein Ordner, grün
    r(d, 9, 4, 22, 28, (47, 107, 79)); r(d, 9, 4, 11, 28, (34, 84, 60)); r(d, 13, 8, 20, 13, PAPER); r(d, 14, 10, 19, 10, DARK)
    r(d, 15, 21, 18, 25, GREY); r(d, 16, 22, 17, 24, NONE)


def i_protokoll(d):  # Temperaturprotokoll am Klemmbrett: die Kurve ist ein Strich
    r(d, 6, 4, 25, 28, WOOD_L); r(d, 8, 6, 23, 26, PAPER); r(d, 12, 2, 19, 5, GREY_D)
    r(d, 10, 9, 10, 22, GREY_D); r(d, 10, 22, 21, 22, GREY_D); r(d, 11, 15, 21, 15, GREEN); r(d, 10, 24, 15, 24, BLUE)


def i_laufzettel(d):  # Laufzettel: alles abgehakt
    r(d, 7, 3, 24, 28, PAPER); r(d, 12, 2, 19, 4, GREY_D)
    for y in (7, 12, 17, 22):
        r(d, 9, y, 11, y + 2, GREEN); r(d, 14, y + 1, 22, y + 1, GREY_D)


def i_kuehlschrank(d):  # Arzneikühlschrank mit Glastür und Anzeige
    r(d, 7, 2, 24, 29, (226, 230, 236)); r(d, 7, 2, 24, 6, GREY); r(d, 14, 3, 21, 5, DARK); r(d, 16, 4, 19, 4, GREEN)
    r(d, 9, 8, 21, 27, (150, 210, 235))
    for y in (13, 19, 25):
        r(d, 9, y, 21, y, GREY)
    r(d, 10, 10, 12, 12, PAPER); r(d, 14, 10, 16, 12, BLUE); r(d, 18, 9, 19, 12, PAPER)
    r(d, 10, 16, 13, 18, GOLD); r(d, 15, 15, 17, 18, PAPER); r(d, 11, 22, 13, 24, PAPER); r(d, 16, 21, 19, 24, GREEN)
    r(d, 23, 13, 23, 20, GREY_D)


def i_waage(d):  # Rezepturwaage: Windschutz aus Glas, Schale, Anzeige
    r(d, 6, 20, 25, 27, (214, 220, 226)); r(d, 8, 22, 17, 25, DARK); r(d, 9, 23, 10, 24, GREEN); r(d, 12, 23, 13, 24, GREEN); r(d, 15, 23, 16, 24, GREEN)
    r(d, 20, 22, 23, 24, GREY_D)
    r(d, 9, 5, 22, 19, (200, 230, 245)); r(d, 9, 5, 22, 6, GREY_D); r(d, 9, 5, 9, 19, GREY_D); r(d, 22, 5, 22, 19, GREY_D)
    r(d, 12, 16, 19, 17, GREY); r(d, 15, 18, 16, 19, GREY_D)


def i_kasse(d):  # Kasse mit offener Schublade
    r(d, 5, 14, 26, 23, (70, 78, 90)); r(d, 3, 24, 28, 28, DARK); r(d, 5, 25, 9, 26, GREEN); r(d, 11, 25, 15, 26, GOLD); r(d, 17, 25, 21, 26, GOLD); r(d, 23, 25, 26, 26, GREY)
    r(d, 8, 6, 19, 13, (70, 78, 90)); r(d, 10, 8, 17, 11, (150, 220, 160))
    for x in (8, 12, 16):
        for y in (16, 20):
            r(d, x, y, x + 2, y + 1, GREY)
    r(d, 21, 9, 24, 17, PAPER); r(d, 22, 11, 23, 11, GREY_D); r(d, 22, 13, 23, 13, GREY_D)


def i_korb(d):  # Präsentkorb mit Schleife
    r(d, 9, 5, 22, 6, WOOD); r(d, 8, 6, 9, 15, WOOD); r(d, 22, 6, 23, 15, WOOD)
    r(d, 11, 8, 13, 16, (47, 107, 79)); r(d, 12, 6, 12, 7, GOLD); r(d, 15, 11, 17, 16, RED); r(d, 19, 10, 21, 16, GOLD)
    r(d, 5, 16, 26, 27, WOOD_L); r(d, 5, 16, 26, 17, WOOD)
    for x in (8, 13, 18, 23):
        r(d, x, 18, x, 27, WOOD)
    r(d, 13, 20, 18, 23, RED); r(d, 15, 21, 16, 22, (236, 150, 130))


def i_tisch(d):  # Beratungstisch mit Prospektständer und Taschentüchern
    r(d, 3, 13, 28, 17, WOOD_L); r(d, 3, 18, 28, 19, WOOD); r(d, 5, 20, 7, 28, WOOD_D); r(d, 24, 20, 26, 28, WOOD_D)
    r(d, 8, 7, 12, 12, PAPER); r(d, 9, 8, 11, 9, GREEN); r(d, 18, 9, 23, 12, BLUE); r(d, 20, 7, 21, 8, PAPER)


if __name__ == "__main__":
    figure("q-pruef-pruefer", SUIT, SUIT_D, (96, 88, 80), legs=(60, 66, 80), hair_style="side", glasses=True, extra=uhr, collar=PAPER, smile=False)
    for n, f in [("akten", i_akten), ("ordner", i_ordner), ("protokoll", i_protokoll), ("laufzettel", i_laufzettel), ("kuehlschrank", i_kuehlschrank),
                 ("waage", i_waage), ("kasse", i_kasse), ("korb", i_korb), ("tisch", i_tisch)]:
        icon(f"q-pruef-{n}", f)
