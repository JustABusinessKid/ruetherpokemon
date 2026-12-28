"""Ostsee-Kur in Zingst (m05-zingst), Missionen: Figuren, Gegenstände und Kulissen der fünf Missionen.
Stil wie art/kraemer.py: Figuren und Gegenstände 64x64 (Pixel in 2er-Schritten, dunkelgrüne Kontur), Kulissen 1280x720 (Pixel in 4er-Schritten).
Aufruf im Projektordner: python -B art/jahr/m05-zingst/a/zeichnen.py
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2]))  # art/
import kraemer  # noqa: E402
from kraemer import figure, icon, r, INK  # noqa: E402

kraemer.OUT = HERE  # figure() und icon() schreiben hierher
WHITE, CREAM, TEAL, BRICK, GOLD, BLUE, GREEN, PINK = (247, 245, 239), (244, 232, 200), (63, 193, 176), (176, 59, 43), (242, 201, 76), (63, 142, 245), (91, 181, 90), (233, 107, 168)
WOOD, WOOD_D, STEEL, STEEL_D = (176, 130, 80), (125, 85, 48), (154, 163, 171), (95, 103, 111)


# ---------- Figuren: Zutaten für figure(extra=…) ----------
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
def i_glocke(d):
    r(d, 14, 3, 17, 5, WOOD_D); r(d, 10, 6, 21, 20, GOLD); r(d, 8, 12, 23, 22, GOLD); r(d, 6, 21, 25, 24, GOLD); r(d, 18, 7, 20, 20, (200, 160, 50)); r(d, 6, 23, 25, 24, (200, 160, 50))
    r(d, 11, 8, 12, 14, (255, 236, 160)); r(d, 14, 25, 17, 28, STEEL_D)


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


# ---------- Kulissen (320x180 Kunst-Pixel, x4) ----------
def kulisse(name, paint):
    im = Image.new("RGB", (320, 180), (20, 30, 40))
    paint(ImageDraw.Draw(im))
    im.resize((1280, 720), Image.NEAREST).save(HERE / f"{name}.png")
    print("ok", name)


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
    figure("q-vermieter", WHITE, (214, 210, 200), (150, 110, 60), legs=(63, 110, 180), shoes=WOOD_D, hair_style="bald", extra=schluesselbund)
    figure("q-kurgast", (214, 196, 150), (180, 160, 114), (200, 200, 206), legs=(120, 130, 110), shoes=WOOD_D, hair_style="bald", glasses=True, extra=sonnenhut)
    figure("q-tuba", (26, 36, 70), (16, 24, 50), (90, 60, 40), legs=(26, 36, 70), hair_style="bald", extra=tuba, collar=WHITE)
    figure("q-kurdirektor", (26, 36, 70), (16, 24, 50), (150, 150, 156), legs=WHITE, shoes=(30, 30, 36), hair_style="bald", extra=kapitaen, collar=WHITE)
    for n, f in [("q-glocke", i_glocke), ("q-strandkorb", i_strandkorb), ("q-handtuch", i_handtuch), ("q-tasche", i_tasche), ("q-sandburg", i_sandburg),
                 ("q-broetchen", i_broetchen), ("q-tonne", i_tonne), ("q-schild", i_schild), ("q-dusche", i_dusche), ("q-kasse", i_kasse), ("q-noten", i_noten),
                 ("q-eimer", i_eimer)]:
        icon(n, f)
    for n, f in [("bg-strand", bg_strand), ("bg-lokal", bg_lokal), ("bg-kurpark", bg_kurpark)]:
        kulisse(n, f)
