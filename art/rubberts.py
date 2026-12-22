"""Die Rubberts (Stefans Familie) und die Teller-Requisiten, gezeichnet (es gibt keine Fotos), im Stil der q-*.png:
Quest-Figuren 64x64 (Pixel in 2er-Schritten, dunkelgrüne Kontur), Boss-Bilder 256x256 (Brustbild, Pixel in 4er-Schritten).
Gemeinsame Figuren des Jahresplans 2027 (js/jahr/figuren.js): Februar (Zingst), Juni (Grillplatz) und Dezember (Lichterkrieg) nutzen sie.
Aufruf im Projektordner: python -B art/rubberts.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
from kraemer import figure, icon, r, INK, SKIN, SKIN_D, BLUSH

OUT = Path(__file__).resolve().parent
RED_SKIN, RED_SKIN_D = (240, 176, 140), (212, 130, 100)  # Vater Rubbert: Sonnenbrand von der Seebrücke
WHITE, CREAM, TEAL, BRICK, GOLD = (244, 240, 228), (244, 232, 200), (63, 193, 176), (176, 59, 43), (242, 201, 76)


# ---------- Quest-Figuren ----------
def zange(d):   # Grillzange in der rechten Hand
    r(d, 25, 12, 25, 22, (150, 156, 160)); r(d, 27, 12, 27, 22, (150, 156, 160)); r(d, 25, 22, 27, 23, (90, 60, 40))


def handtuch(d):  # Handtuch über dem Arm, Sonnenbrille im Haar
    r(d, 5, 17, 8, 25, TEAL); r(d, 5, 19, 8, 19, CREAM); r(d, 5, 22, 8, 22, CREAM)
    r(d, 12, 4, 14, 5, INK); r(d, 17, 4, 19, 5, INK); r(d, 15, 4, 16, 4, INK)


# ---------- Boss-Brustbilder (64x64 Kunst-Pixel, x4) ----------
def bust(name, skin, skin_d, shirt, shirt_d, paint):
    im = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Schultern und Hals
    r(d, 8, 46, 55, 63, shirt); r(d, 12, 42, 51, 46, shirt); r(d, 8, 60, 55, 63, shirt_d)
    r(d, 26, 38, 37, 46, skin_d)
    # Kopf
    r(d, 18, 12, 45, 40, skin); r(d, 16, 16, 47, 34, skin); r(d, 22, 40, 41, 42, skin)
    r(d, 14, 22, 16, 28, skin_d); r(d, 47, 22, 49, 28, skin_d)  # Ohren
    # Augen, Brauen, Nase, Wangen
    r(d, 23, 23, 26, 26, WHITE); r(d, 37, 23, 40, 26, WHITE); r(d, 25, 24, 26, 26, INK); r(d, 37, 24, 38, 26, INK)
    r(d, 22, 20, 27, 21, INK); r(d, 36, 20, 41, 21, INK)
    r(d, 30, 26, 33, 31, skin_d)
    r(d, 19, 29, 22, 31, BLUSH); r(d, 41, 29, 44, 31, BLUSH)
    paint(d)
    a = im.split()[3].point(lambda v: 255 if v else 0)
    edge = a.filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), edge)
    out.alpha_composite(im)
    out.resize((256, 256), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def vater(d):
    hat, hat_d = (214, 196, 150), (170, 150, 110)
    r(d, 16, 6, 47, 14, hat); r(d, 10, 13, 53, 16, hat); r(d, 16, 12, 47, 13, hat_d)  # Anglerhut
    r(d, 22, 33, 41, 35, (120, 110, 100)); r(d, 20, 34, 23, 37, (120, 110, 100)); r(d, 40, 34, 43, 37, (120, 110, 100))  # Schnauzbart
    r(d, 27, 37, 36, 38, (150, 60, 50))  # zufriedenes Grinsen
    # Grillschürze mit Fisch, Grillzange hoch
    r(d, 20, 46, 43, 63, WHITE); r(d, 24, 42, 26, 47, WHITE); r(d, 37, 42, 39, 47, WHITE)
    r(d, 26, 52, 35, 56, TEAL); r(d, 36, 51, 38, 57, TEAL); r(d, 28, 53, 28, 53, INK)
    r(d, 54, 22, 55, 50, (150, 156, 160)); r(d, 58, 22, 59, 50, (150, 156, 160)); r(d, 53, 50, 60, 54, (90, 60, 40))
    r(d, 52, 16, 61, 22, BRICK); r(d, 54, 17, 59, 18, (222, 120, 90))  # Wurst in der Zange


def mutter(d):
    hair, hair_d = (226, 200, 140), (190, 160, 100)
    # Dauerwelle: Locken als Reihen von Blöcken
    for x in range(14, 50, 6):
        r(d, x, 6, x + 4, 12, hair); r(d, x + 1, 4, x + 3, 6, hair)
    r(d, 12, 10, 51, 16, hair); r(d, 12, 16, 17, 30, hair); r(d, 46, 16, 51, 30, hair)
    r(d, 12, 28, 16, 32, hair_d); r(d, 47, 28, 51, 32, hair_d)
    r(d, 20, 8, 28, 11, INK); r(d, 35, 8, 43, 11, INK); r(d, 29, 9, 34, 9, INK)  # Sonnenbrille im Haar
    r(d, 26, 35, 37, 36, BRICK); r(d, 28, 37, 35, 37, BRICK)  # Lippenstift, strahlt
    for x in range(22, 42, 4):
        r(d, x, 44, x + 1, 45, WHITE)  # Perlenkette
    # Handtuch über der Schulter (reserviert!)
    r(d, 8, 44, 19, 63, TEAL); r(d, 8, 48, 19, 49, CREAM); r(d, 8, 54, 19, 55, CREAM); r(d, 8, 60, 19, 61, CREAM)


# ---------- Requisiten der Teller-Mechanik (64x64) ----------
def i_teller(d):   # Fischplatte
    r(d, 5, 12, 26, 22, WHITE); r(d, 7, 10, 24, 24, WHITE); r(d, 8, 13, 23, 21, (226, 222, 210))
    r(d, 10, 15, 19, 19, (120, 150, 170)); r(d, 20, 14, 22, 20, (120, 150, 170)); r(d, 11, 16, 11, 16, INK)
    r(d, 13, 21, 15, 22, GOLD); r(d, 17, 12, 18, 13, (91, 181, 90))


def i_kuebel(d):   # Blumenkübel
    r(d, 7, 16, 24, 20, BRICK); r(d, 9, 20, 22, 28, (150, 50, 36)); r(d, 7, 16, 24, 17, (222, 120, 90))
    r(d, 11, 8, 13, 16, (47, 107, 79)); r(d, 18, 6, 20, 16, (47, 107, 79)); r(d, 14, 10, 17, 16, (91, 181, 90))
    r(d, 10, 5, 14, 8, GOLD); r(d, 17, 3, 21, 6, (236, 130, 170)); r(d, 14, 7, 17, 10, WHITE)


def i_moewe(d):    # Möwe, wartet
    r(d, 9, 12, 21, 20, WHITE); r(d, 18, 8, 24, 14, WHITE); r(d, 5, 14, 9, 18, (180, 186, 190)); r(d, 9, 16, 17, 20, (180, 186, 190))
    r(d, 25, 10, 28, 11, GOLD); r(d, 22, 10, 22, 10, INK)
    r(d, 12, 21, 12, 25, GOLD); r(d, 17, 21, 17, 25, GOLD); r(d, 11, 26, 14, 26, GOLD); r(d, 16, 26, 19, 26, GOLD)


def i_reling(d):   # Reling am Hafenbecken
    r(d, 3, 10, 28, 12, (176, 130, 80)); r(d, 3, 18, 28, 19, (176, 130, 80))
    for x in (4, 15, 26):
        r(d, x, 8, x + 1, 26, (120, 84, 50))
    r(d, 3, 26, 28, 29, (63, 142, 200)); r(d, 6, 27, 10, 27, WHITE); r(d, 18, 28, 23, 28, WHITE)


if __name__ == "__main__":
    figure("q-vater-rubbert", WHITE, (214, 208, 196), (120, 110, 100), legs=(176, 150, 110), shoes=(120, 84, 50), hair_style="short", extra=zange, collar=TEAL)
    figure("q-mutter-rubbert", (236, 130, 170), (200, 96, 136), (226, 200, 140), legs=(244, 240, 228), shoes=(250, 250, 250), hair_style="long", extra=handtuch)
    bust("boss-vater-rubbert", RED_SKIN, RED_SKIN_D, (63, 142, 200), (40, 100, 150), vater)
    bust("boss-mutter-rubbert", SKIN, SKIN_D, (236, 130, 170), (200, 96, 136), mutter)
    icon("q-teller", i_teller)
    icon("q-kuebel", i_kuebel)
    icon("q-moewe", i_moewe)
    icon("q-reling", i_reling)
