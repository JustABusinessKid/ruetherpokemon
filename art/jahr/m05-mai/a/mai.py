"""Mai 2027 (m05-mai), Agent A: Figuren, Gegenstände und Kulissen der Mai-Missionen (js/jahr/m05-mai/missionen.js).
Stil wie art/kraemer.py: 64x64, Kunst-Pixel in 2er-Schritten, dunkelgrüne Kontur. Kulissen 320x180, NEAREST x4 = 1280x720.
Alle Figuren sind ausgedachte Statisten (kein Rüther, keine echte Person), kein Text, keine Logos.
Aufruf im Projektordner: python -B art/jahr/m05-mai/a/mai.py   (Kontaktbogen zum Ansehen: … mai.py --bogen <datei.png>)
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2]))  # art/
import kraemer  # noqa: E402
from kraemer import figure, icon, r, INK, SKIN  # noqa: E402

kraemer.OUT = HERE  # figure() und icon() speichern hierhin

WHITE, CREAM, GOLD, AMBER, BRICK, TEAL, GREEN, GREEN_D = (250, 250, 245), (244, 232, 200), (242, 201, 76), (224, 165, 43), (176, 59, 43), (63, 193, 176), (91, 181, 90), (47, 107, 79)
WOOD, WOOD_D, WOOD_L, STEEL, STEEL_D, DARK, BLUE = (138, 93, 54), (90, 58, 30), (176, 130, 80), (190, 196, 204), (120, 128, 138), (40, 46, 54), (63, 142, 245)
NONE = (0, 0, 0, 0)


# ---------- Figuren (Beigaben) ----------
def schaerpe(d):   # Junggeselle: grüne Schärpe, Strohhut, Flasche
    for i in range(8):
        r(d, 10 + i, 16 + i, 11 + i, 17 + i, GREEN)
    r(d, 9, 3, 22, 5, GOLD); r(d, 7, 5, 24, 6, AMBER); r(d, 9, 4, 22, 4, BRICK)
    r(d, 25, 14, 26, 21, GREEN_D); r(d, 25, 12, 26, 13, CREAM)


def zylinder(d):   # Vorsitzender: Zylinder, Schärpe, Schnauzbart, Liste
    r(d, 11, 0, 20, 5, DARK); r(d, 8, 5, 23, 6, DARK); r(d, 11, 4, 20, 4, BRICK)
    for i in range(8):
        r(d, 10 + i, 16 + i, 11 + i, 17 + i, GOLD)
    r(d, 13, 11, 18, 11, (90, 80, 70))
    r(d, 24, 15, 28, 22, WHITE); r(d, 25, 17, 27, 17, STEEL_D); r(d, 25, 19, 27, 19, STEEL_D)


def schild(d):     # Demonstrant: Schild am Stock (Striche statt Schrift)
    r(d, 25, 2, 26, 22, WOOD_D); r(d, 20, 1, 31, 9, WHITE); r(d, 20, 1, 31, 1, BRICK); r(d, 22, 4, 29, 4, BRICK); r(d, 22, 6, 27, 6, DARK)


def fahrrad(d):    # Radler: Helm, Lenker, Vorderrad
    r(d, 10, 2, 21, 5, TEAL); r(d, 12, 1, 19, 2, TEAL); r(d, 12, 3, 13, 4, WHITE); r(d, 17, 3, 18, 4, WHITE)
    r(d, 6, 19, 25, 20, DARK); r(d, 15, 20, 16, 24, DARK)
    r(d, 11, 24, 20, 31, DARK); r(d, 13, 26, 18, 29, STEEL); r(d, 15, 27, 16, 28, DARK)


def scanner(d):    # Kassiererin: Handscanner, Namensschild
    r(d, 24, 14, 27, 17, DARK); r(d, 25, 18, 26, 21, DARK); r(d, 27, 15, 28, 16, BRICK)
    r(d, 17, 17, 20, 18, WHITE)


def klemmbrett(d):  # Marktleiter: Krawatte, Klemmbrett
    r(d, 15, 16, 16, 21, BRICK)
    r(d, 23, 15, 28, 23, WOOD_L); r(d, 24, 17, 27, 22, WHITE); r(d, 25, 15, 26, 15, STEEL_D); r(d, 25, 19, 26, 19, GREEN)


def geldguertel(d):  # Trödler: Schiebermütze, Bauchtasche, Preisschild
    r(d, 10, 3, 21, 5, (110, 100, 80)); r(d, 8, 5, 14, 6, (90, 80, 62))
    r(d, 10, 21, 21, 23, DARK); r(d, 14, 21, 17, 23, GOLD)
    r(d, 25, 13, 29, 17, CREAM); r(d, 26, 15, 28, 15, BRICK); r(d, 24, 17, 25, 20, WOOD_D)


# ---------- Gegenstände ----------
def wagen(d, y=0, kasten=True):   # Bollerwagen von der Seite: Holzkasten, vier Räder (zwei sichtbar), Deichsel
    r(d, 5, 13 + y, 24, 21 + y, WOOD); r(d, 5, 13 + y, 24, 14 + y, WOOD_L); r(d, 5, 17 + y, 24, 17 + y, WOOD_D)
    for x in (9, 14, 19):
        r(d, x, 14 + y, x, 21 + y, WOOD_D)
    r(d, 24, 18 + y, 29, 19 + y, WOOD_D); r(d, 28, 14 + y, 29, 18 + y, WOOD_D); r(d, 27, 13 + y, 30, 14 + y, BRICK)
    for x in (6, 18):
        r(d, x, 21 + y, x + 5, 26 + y, DARK); r(d, x + 1, 22 + y, x + 4, 25 + y, STEEL_D); r(d, x + 2, 23 + y, x + 3, 24 + y, GOLD)
    if kasten:
        r(d, 8, 8 + y, 17, 13 + y, BRICK); r(d, 8, 10 + y, 17, 10 + y, (130, 40, 30))
        for x in (9, 12, 15):
            r(d, x, 6 + y, x + 1, 8 + y, GREEN_D); r(d, x, 5 + y, x + 1, 5 + y, GOLD)
        r(d, 19, 10 + y, 22, 13 + y, GOLD); r(d, 19, 11 + y, 22, 11 + y, GREEN_D)


def i_bollerwagen(d):
    wagen(d)


def i_rennwagen(d):   # Bollerwagen der Junggesellen: zwei Köpfe mit Strohhut, Wimpel
    wagen(d, 2, kasten=False)
    for x in (8, 16):
        r(d, x, 8, x + 5, 14, SKIN); r(d, x + 1, 10, x + 1, 11, INK); r(d, x + 4, 10, x + 4, 11, INK); r(d, x + 2, 13, x + 3, 13, (150, 60, 50))
        r(d, x, 6, x + 5, 7, GOLD); r(d, x - 1, 8, x + 6, 8, AMBER)
    r(d, 4, 3, 4, 15, WOOD_D); r(d, 5, 3, 9, 5, GREEN); r(d, 5, 4, 7, 4, WHITE)


def i_achse(d):       # umgekippter Bollerwagen, Rad ab, Achse gebrochen
    r(d, 5, 12, 24, 20, WOOD); r(d, 5, 19, 24, 20, WOOD_L); r(d, 5, 16, 24, 16, WOOD_D)
    for x in (9, 14, 19):
        r(d, x, 12, x, 20, WOOD_D)
    r(d, 7, 9, 22, 10, STEEL_D); r(d, 13, 8, 14, 11, BRICK); r(d, 15, 7, 16, 9, BRICK)
    r(d, 5, 5, 10, 10, DARK); r(d, 6, 6, 9, 9, STEEL_D); r(d, 7, 7, 8, 8, GOLD)
    r(d, 22, 22, 28, 28, DARK); r(d, 23, 23, 27, 27, STEEL_D); r(d, 25, 25, 25, 25, GOLD)
    r(d, 3, 24, 4, 25, GOLD); r(d, 9, 26, 10, 27, GOLD)


def i_maibaum(d):     # stehender Maibaum: Birkenstamm, Kranz, bunte Bänder, grüne Spitze
    r(d, 15, 6, 16, 29, WHITE); r(d, 15, 12, 15, 12, DARK); r(d, 16, 18, 16, 18, DARK); r(d, 15, 24, 15, 24, DARK)
    r(d, 15, 0, 16, 1, GREEN); r(d, 14, 2, 17, 3, GREEN); r(d, 12, 4, 19, 5, GREEN); r(d, 13, 6, 18, 6, GREEN_D); r(d, 11, 5, 12, 5, GREEN_D); r(d, 19, 5, 20, 5, GREEN_D)
    r(d, 9, 9, 22, 10, GREEN_D); r(d, 9, 9, 10, 10, GREEN); r(d, 21, 9, 22, 10, GREEN)
    for x, c in ((9, BRICK), (11, GOLD), (13, BLUE), (18, WHITE), (20, BRICK), (22, GOLD)):
        r(d, x, 11, x, 17 + (x % 3), c)
    r(d, 12, 29, 19, 30, WOOD_D)


def i_maibaum_liegt(d):  # getragener Maibaum, liegend
    r(d, 3, 15, 28, 16, WHITE); r(d, 9, 15, 9, 15, DARK); r(d, 16, 16, 16, 16, DARK); r(d, 23, 15, 23, 15, DARK)
    r(d, 24, 12, 30, 19, GREEN); r(d, 26, 11, 29, 20, GREEN); r(d, 27, 14, 28, 15, GREEN_D)
    r(d, 19, 12, 20, 19, GREEN_D)
    for y, c in ((11, BRICK), (13, GOLD), (18, BLUE), (20, BRICK)):
        r(d, 13, y, 19, y, c)
    r(d, 2, 14, 3, 17, WOOD_D)


def i_megafon(d):
    r(d, 6, 13, 12, 18, STEEL); r(d, 12, 11, 16, 20, WHITE); r(d, 16, 9, 20, 22, WHITE); r(d, 20, 7, 23, 24, BRICK)
    r(d, 8, 19, 10, 24, DARK); r(d, 4, 14, 5, 17, DARK)
    r(d, 26, 10, 27, 11, GOLD); r(d, 27, 15, 29, 16, GOLD); r(d, 26, 20, 27, 21, GOLD)


def i_automat(d):     # Leergutautomat: grauer Kasten, runde Öffnung, grünes Display, Bon-Schlitz
    r(d, 6, 3, 25, 29, STEEL); r(d, 6, 3, 25, 5, STEEL_D); r(d, 6, 27, 25, 29, STEEL_D)
    r(d, 10, 10, 21, 20, DARK); r(d, 12, 11, 19, 19, (20, 24, 30)); r(d, 14, 13, 17, 17, GOLD); r(d, 14, 14, 17, 14, GREEN_D)
    r(d, 9, 6, 16, 8, GREEN); r(d, 19, 6, 22, 8, BRICK)
    r(d, 11, 23, 20, 24, DARK); r(d, 13, 24, 18, 26, WHITE)


def i_dosensack(d):   # blauer Sack voller Dosen
    r(d, 8, 10, 23, 28, BLUE); r(d, 6, 14, 25, 26, BLUE); r(d, 8, 26, 23, 28, (44, 104, 190)); r(d, 12, 8, 19, 10, (44, 104, 190)); r(d, 13, 9, 18, 9, CREAM)
    for x, y in ((10, 4), (15, 3), (19, 5)):
        r(d, x, y, x + 2, y + 5, GOLD); r(d, x, y + 2, x + 2, y + 3, GREEN_D); r(d, x, y, x + 2, y, STEEL)
    r(d, 10, 16, 12, 20, (120, 180, 250)); r(d, 18, 19, 20, 23, (120, 180, 250))


def i_dose40(d):      # die vierzigste Dose: verbeult
    r(d, 11, 7, 20, 26, GOLD); r(d, 11, 7, 20, 8, STEEL); r(d, 11, 25, 20, 26, STEEL_D); r(d, 11, 13, 20, 17, GREEN_D)
    r(d, 18, 10, 20, 12, AMBER); r(d, 19, 9, 20, 10, NONE); r(d, 11, 19, 12, 22, AMBER); r(d, 11, 20, 11, 21, NONE); r(d, 13, 10, 14, 11, (255, 232, 140))
    r(d, 14, 5, 17, 6, STEEL_D)


def i_pfandbon(d):
    r(d, 9, 3, 22, 28, WHITE); r(d, 9, 27, 10, 28, NONE); r(d, 13, 27, 14, 28, NONE); r(d, 17, 27, 18, 28, NONE); r(d, 21, 27, 22, 28, NONE)
    for y in (6, 9, 12):
        r(d, 11, y, 20, y, STEEL_D)
    r(d, 11, 16, 20, 20, DARK)
    for x in (12, 14, 17, 19):
        r(d, x, 16, x, 20, WHITE)
    r(d, 14, 23, 20, 24, GREEN_D)


def i_laufwerk(d):    # PS3-Teile: Laufwerk mit Scheibe, Lüfter, Schrauben
    r(d, 4, 9, 20, 22, DARK); r(d, 6, 11, 18, 20, STEEL_D); r(d, 9, 12, 15, 19, STEEL); r(d, 11, 14, 13, 17, DARK); r(d, 12, 15, 12, 16, GOLD)
    r(d, 19, 17, 28, 26, DARK); r(d, 21, 19, 26, 24, STEEL); r(d, 23, 21, 24, 22, DARK); r(d, 21, 19, 22, 20, DARK); r(d, 25, 23, 26, 24, DARK)
    r(d, 22, 7, 23, 8, GOLD); r(d, 26, 10, 27, 11, GOLD); r(d, 5, 25, 6, 26, GOLD)


def i_werkzeug(d):    # Werkzeugkasten, aufgeklappt, Schraubenschlüssel
    r(d, 5, 15, 26, 26, BRICK); r(d, 5, 15, 26, 17, (130, 40, 30)); r(d, 13, 12, 18, 14, DARK); r(d, 14, 19, 17, 21, GOLD)
    r(d, 8, 5, 9, 14, STEEL); r(d, 7, 3, 10, 5, STEEL); r(d, 8, 4, 9, 4, NONE)
    r(d, 20, 6, 21, 14, WOOD_L); r(d, 19, 3, 22, 6, STEEL_D)


def i_blumen(d):
    r(d, 14, 16, 17, 28, GREEN_D); r(d, 12, 20, 19, 22, CREAM); r(d, 13, 21, 18, 21, BRICK)
    for x, y, c in ((9, 7, BRICK), (15, 4, GOLD), (20, 8, (236, 130, 170)), (12, 11, WHITE), (18, 12, BRICK)):
        r(d, x, y, x + 4, y + 4, c); r(d, x + 1, y + 1, x + 3, y + 3, c); r(d, x + 2, y + 2, x + 2, y + 2, AMBER)
    r(d, 10, 15, 12, 17, GREEN); r(d, 19, 15, 21, 17, GREEN)


def i_waschbecken(d):
    r(d, 5, 14, 26, 21, WHITE); r(d, 7, 21, 24, 23, STEEL); r(d, 8, 15, 23, 19, (200, 226, 240)); r(d, 14, 23, 17, 29, STEEL_D)
    r(d, 15, 7, 16, 14, STEEL_D); r(d, 15, 7, 20, 8, STEEL_D); r(d, 19, 9, 20, 10, STEEL_D); r(d, 19, 12, 20, 13, TEAL)
    r(d, 7, 10, 10, 13, (236, 130, 170)); r(d, 8, 9, 9, 9, WHITE)


def i_bierkasten(d):
    r(d, 5, 13, 26, 27, BRICK); r(d, 5, 13, 26, 14, (214, 90, 70)); r(d, 5, 20, 26, 20, (130, 40, 30)); r(d, 11, 16, 20, 18, NONE)
    for x in (7, 12, 17, 22):
        r(d, x, 8, x + 2, 13, GREEN_D); r(d, x, 6, x + 2, 7, GOLD)
    r(d, 9, 23, 22, 24, CREAM)


def i_ziel(d):        # Zielbanner: zwei Pfosten, Karoband
    r(d, 4, 6, 5, 29, WOOD_D); r(d, 26, 6, 27, 29, WOOD_D); r(d, 6, 6, 25, 13, WHITE)
    for y in range(6, 14, 2):
        for x in range(6, 26, 2):
            if (x + y) // 2 % 2 == 0:
                r(d, x, y, x + 1, y + 1, DARK)
    r(d, 3, 4, 6, 5, GOLD); r(d, 25, 4, 28, 5, GOLD); r(d, 2, 29, 7, 30, GREEN_D); r(d, 24, 29, 29, 30, GREEN_D)


def i_glocke(d):
    r(d, 12, 7, 19, 9, GOLD); r(d, 10, 9, 21, 19, GOLD); r(d, 8, 19, 23, 22, AMBER); r(d, 12, 10, 13, 17, (255, 232, 140))
    r(d, 14, 23, 17, 26, STEEL_D); r(d, 14, 3, 17, 6, WOOD_D); r(d, 4, 10, 5, 11, TEAL); r(d, 26, 10, 27, 11, TEAL); r(d, 3, 15, 4, 16, TEAL); r(d, 27, 15, 28, 16, TEAL)


def i_mms(d):         # Tüte Schokolinsen, eingedrückt, ohne Marke
    r(d, 7, 6, 24, 26, GOLD); r(d, 7, 6, 24, 8, AMBER); r(d, 7, 24, 24, 26, AMBER); r(d, 9, 3, 10, 6, AMBER); r(d, 21, 3, 22, 6, AMBER)
    for x, y, c in ((10, 11, BRICK), (15, 10, GREEN), (19, 13, BLUE), (11, 17, (120, 70, 40)), (16, 16, WHITE), (20, 19, BRICK), (13, 21, GREEN)):
        r(d, x, y, x + 2, y + 2, c)
    r(d, 22, 9, 24, 12, NONE)


def i_duschgel(d):    # Duschgel mit Schleife, ungeöffnet
    r(d, 11, 9, 20, 27, TEAL); r(d, 11, 25, 20, 27, (44, 150, 138)); r(d, 13, 5, 18, 9, WHITE); r(d, 14, 3, 17, 5, STEEL)
    r(d, 13, 14, 18, 20, WHITE); r(d, 14, 16, 17, 16, TEAL); r(d, 14, 18, 16, 18, TEAL)
    r(d, 9, 11, 22, 12, BRICK); r(d, 15, 9, 16, 14, BRICK); r(d, 12, 8, 14, 10, BRICK); r(d, 17, 8, 19, 10, BRICK)


def i_broetchen(d):   # Brötchentüte
    r(d, 8, 12, 23, 28, CREAM); r(d, 8, 12, 23, 13, (214, 206, 190)); r(d, 8, 12, 9, 13, NONE); r(d, 12, 12, 13, 13, NONE); r(d, 16, 12, 17, 13, NONE); r(d, 20, 12, 21, 13, NONE)
    r(d, 10, 6, 15, 12, AMBER); r(d, 11, 7, 14, 8, GOLD); r(d, 16, 5, 21, 12, (200, 140, 60)); r(d, 17, 6, 20, 7, GOLD)
    r(d, 13, 19, 18, 22, BRICK)


def i_stempel(d):     # Stempelstation: Pfosten mit Kasten und Karte
    r(d, 14, 14, 17, 29, WOOD_D); r(d, 8, 5, 23, 15, GREEN_D); r(d, 10, 7, 21, 13, CREAM); r(d, 12, 9, 15, 11, BRICK); r(d, 17, 9, 19, 9, DARK); r(d, 17, 11, 19, 11, DARK)
    r(d, 10, 29, 21, 30, GREEN)


# ---------- Kulissen (320x180, x4) ----------
def kulisse(name, paint):
    im = Image.new("RGB", (320, 180), (0, 0, 0))
    paint(ImageDraw.Draw(im))
    im.resize((1280, 720), Image.NEAREST).save(HERE / f"{name}.png")
    print("ok", name)


def haus(d, x, w, h, wand, dach):
    y = 128 - h
    r(d, x, y, x + w, 128, wand); r(d, x - 3, y - 10, x + w + 3, y, dach); r(d, x + 2, y - 16, x + w - 2, y - 10, dach)
    for fx in range(x + 6, x + w - 10, 16):
        r(d, fx, y + 10, fx + 8, y + 22, (255, 232, 140)); r(d, fx + 4, y + 10, fx + 4, y + 22, WOOD_D)
    for bx in range(x, x + w, 12):   # Fachwerk
        r(d, bx, y, bx + 1, 128, WOOD_D)
    r(d, x, y + 30, x + w, y + 31, WOOD_D)


def bg_dorfplatz(d):  # Dorfplatz am Abend: Fachwerkhäuser, Maibaum in der Mitte, Bierzeltgarnituren, Pflaster
    r(d, 0, 0, 319, 128, (240, 190, 120)); r(d, 0, 0, 319, 30, (226, 140, 96)); r(d, 0, 30, 319, 46, (236, 166, 108))
    r(d, 250, 14, 266, 30, (255, 232, 140))
    haus(d, 6, 70, 62, CREAM, BRICK); haus(d, 86, 50, 48, (236, 220, 190), (130, 70, 50)); haus(d, 196, 54, 54, (236, 220, 190), BRICK); haus(d, 258, 60, 66, CREAM, (130, 70, 50))
    r(d, 0, 128, 319, 179, (150, 140, 128))
    for y in range(128, 180, 8):
        for x in range((y // 8 % 2) * 8, 320, 16):
            r(d, x, y, x + 7, y + 3, (166, 156, 142))
    # Maibaum
    r(d, 158, 22, 161, 150, WHITE)
    for y in range(40, 150, 18):
        r(d, 158, y, 159, y + 1, DARK)
    r(d, 156, 0, 163, 6, GREEN); r(d, 152, 6, 167, 14, GREEN); r(d, 148, 14, 171, 22, GREEN); r(d, 150, 20, 169, 22, GREEN_D)
    r(d, 140, 44, 179, 47, GREEN_D)
    for i, c in enumerate((BRICK, GOLD, BLUE, WHITE, BRICK, GOLD, BLUE, BRICK)):
        x = 141 + i * 5 + (2 if i > 3 else 0)
        r(d, x, 48, x + 1, 70 + (i * 7) % 16, c)
    r(d, 150, 150, 169, 154, WOOD_D)
    # Bierzeltgarnituren
    for x in (30, 230):
        r(d, x, 146, x + 60, 149, WOOD_L); r(d, x + 4, 150, x + 6, 160, WOOD_D); r(d, x + 54, 150, x + 56, 160, WOOD_D)
        r(d, x + 2, 158, x + 58, 160, WOOD); r(d, x + 14, 140, x + 17, 146, GOLD); r(d, x + 40, 140, x + 43, 146, GOLD)


def bg_rheinwiese(d):  # Rheindeich am Nachmittag: Fluss, Pappeln, Weg, Bollerwagen mit Kasten
    r(d, 0, 0, 319, 80, (200, 226, 240)); r(d, 0, 60, 319, 80, (226, 236, 236))
    for x, w in ((30, 40), (120, 56), (236, 44)):
        r(d, x, 18, x + w, 24, WHITE); r(d, x + 8, 12, x + w - 10, 18, WHITE)
    r(d, 0, 80, 319, 104, (63, 126, 178)); r(d, 0, 86, 319, 87, (120, 180, 220)); r(d, 40, 94, 120, 95, (120, 180, 220)); r(d, 200, 98, 300, 99, (120, 180, 220))
    r(d, 0, 70, 319, 80, (70, 130, 80))
    for x in (20, 52, 270, 298):
        r(d, x, 20, x + 12, 76, GREEN_D); r(d, x + 2, 12, x + 10, 22, GREEN_D); r(d, x + 5, 76, x + 7, 86, WOOD_D); r(d, x + 3, 30, x + 5, 50, GREEN)
    r(d, 0, 104, 319, 179, GREEN); r(d, 0, 104, 319, 108, (120, 200, 110))
    for i in range(40):
        x, y = (i * 53) % 316, 112 + (i * 29) % 64
        r(d, x, y, x + 1, y + 2, GREEN_D)
    r(d, 0, 140, 319, 156, (214, 196, 150)); r(d, 0, 140, 319, 141, (176, 160, 120))
    # Bollerwagen (wie q-bollerwagen, x4)
    ox, oy, k = 120, 96, 3
    def b(x0, y0, x1, y1, c):
        r(d, ox + x0 * k, oy + y0 * k, ox + x1 * k + k - 1, oy + y1 * k + k - 1, c)
    b(5, 13, 24, 21, WOOD); b(5, 13, 24, 14, WOOD_L); b(5, 17, 24, 17, WOOD_D)
    for x in (9, 14, 19):
        b(x, 14, x, 21, WOOD_D)
    b(24, 18, 29, 19, WOOD_D); b(28, 14, 29, 18, WOOD_D); b(27, 13, 30, 14, BRICK)
    for x in (6, 18):
        b(x, 21, x + 5, 26, DARK); b(x + 1, 22, x + 4, 25, STEEL_D); b(x + 2, 23, x + 3, 24, GOLD)
    b(8, 8, 17, 13, BRICK); b(8, 10, 17, 10, (130, 40, 30))
    for x in (9, 12, 15):
        b(x, 6, x + 1, 8, GREEN_D); b(x, 5, x + 1, 5, GOLD)


FIGUREN = [
    ("q-junggeselle", dict(coat=WHITE, coat_d=(214, 214, 206), hair=(120, 80, 40), legs=DARK, hair_style="bald", extra=schaerpe)),
    ("q-vorsitz", dict(coat=DARK, coat_d=(24, 28, 34), hair=(150, 150, 156), legs=(30, 32, 38), hair_style="bald", extra=zylinder, collar=WHITE, smile=False)),
    ("q-demonstrant", dict(coat=BRICK, coat_d=(140, 40, 30), hair=(60, 40, 30), legs=(60, 80, 130), hair_style="long", extra=schild)),
    ("q-radler", dict(coat=GOLD, coat_d=AMBER, hair=(60, 40, 30), legs=DARK, shoes=WHITE, hair_style="bald", glasses=True, extra=fahrrad, smile=False)),
    ("q-kassiererin", dict(coat=GREEN, coat_d=GREEN_D, hair=(176, 59, 43), legs=DARK, hair_style="tail", extra=scanner)),
    ("q-marktleiter", dict(coat=WHITE, coat_d=(214, 214, 206), hair=(70, 50, 40), legs=(50, 56, 76), hair_style="side", glasses=True, extra=klemmbrett, smile=False)),
    ("q-troedler", dict(coat=(120, 110, 80), coat_d=(90, 82, 58), hair=(150, 150, 156), legs=(70, 60, 50), hair_style="bald", extra=geldguertel, collar=CREAM)),
]
ICONS = [("q-bollerwagen", i_bollerwagen), ("q-rennwagen", i_rennwagen), ("q-achse", i_achse), ("q-maibaum", i_maibaum), ("q-maibaum-liegt", i_maibaum_liegt),
         ("q-megafon", i_megafon), ("q-automat", i_automat), ("q-dosensack", i_dosensack), ("q-dose40", i_dose40), ("q-pfandbon", i_pfandbon), ("q-laufwerk", i_laufwerk),
         ("q-werkzeug", i_werkzeug), ("q-blumen", i_blumen), ("q-waschbecken", i_waschbecken), ("q-bierkasten", i_bierkasten), ("q-ziel", i_ziel), ("q-glocke", i_glocke),
         ("q-mms", i_mms), ("q-duschgel", i_duschgel), ("q-broetchen", i_broetchen), ("q-stempel", i_stempel)]
KULISSEN = [("bg-dorfplatz", bg_dorfplatz), ("bg-rheinwiese", bg_rheinwiese)]


def bogen(ziel):      # Kontaktbogen: alle 64er x3 auf hellem und dunklem Grund, darunter die Kulissen verkleinert
    namen = [n for n, _ in FIGUREN] + [n for n, _ in ICONS]
    cols, k = 10, 3
    rows = -(-len(namen) // cols)
    w, h = cols * 64 * k, rows * 64 * k * 2 + 190
    sheet = Image.new("RGB", (w, h), (236, 226, 200))
    ImageDraw.Draw(sheet).rectangle((0, rows * 64 * k, w, rows * 64 * k * 2), fill=(40, 46, 54))
    for i, n in enumerate(namen):
        im = Image.open(HERE / f"{n}.png").resize((64 * k, 64 * k), Image.NEAREST)
        for off in (0, rows * 64 * k):
            sheet.paste(im, ((i % cols) * 64 * k, (i // cols) * 64 * k + off), im)
    for i, (n, _) in enumerate(KULISSEN):
        sheet.paste(Image.open(HERE / f"{n}.png").resize((320, 180), Image.NEAREST), (10 + i * 330, rows * 64 * k * 2 + 5))
    sheet.save(ziel)
    print("Kontaktbogen", ziel)


if __name__ == "__main__":
    for name, kw in FIGUREN:
        figure(name, **kw)
    for name, f in ICONS:
        icon(name, f)
    for name, f in KULISSEN:
        kulisse(name, f)
    # Selbsttest: Größe, Modus, Alpha nur 0/255
    for name in [n for n, _ in FIGUREN] + [n for n, _ in ICONS]:
        im = Image.open(HERE / f"{name}.png")
        assert im.size == (64, 64) and im.mode == "RGBA", name
        assert set(im.split()[3].getdata()) <= {0, 255}, name
    for name, _ in KULISSEN:
        assert Image.open(HERE / f"{name}.png").size == (1280, 720), name
    if "--bogen" in sys.argv:
        bogen(sys.argv[sys.argv.index("--bogen") + 1])
