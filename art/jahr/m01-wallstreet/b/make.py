"""Rüther GO × Wall Street, Agent B (Welt): alle Grafiken von Hand als Pillow-Pixelart, kein Bildmodell, keine Fotos.
Bosse 256x256 (64er-Raster x4), Kulissen 1280x720 (320x180 x4), Attacken-Requisiten 128x128 (32er-Raster x4),
Icons, Taxi, Fackel, Glocke und das Overlay der Wall-Street-Rüther 64x64 (32er-Raster x2). Dunkelgrüne Kontur wie art/kraemer.py.
Aufruf im Projektordner: python -B art/jahr/m01-wallstreet/b/make.py
"""
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
WHITE, CREAM, RED, RED_D, GOLD, AMBER, TEAL = (250, 250, 245), (244, 232, 200), (176, 59, 43), (128, 30, 40), (242, 201, 76), (224, 165, 43), (63, 193, 176)
GREEN, NIGHT, STEEL, STEEL_D, DARK, YELLOW = (91, 181, 90), (27, 43, 75), (150, 158, 168), (90, 98, 108), (40, 46, 54), (247, 201, 40)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def sprite(name, grid, scale, paint, outline=True):
    im = Image.new("RGBA", (grid, grid), (0, 0, 0, 0))
    paint(ImageDraw.Draw(im))
    if outline:
        edge = im.split()[3].point(lambda v: 255 if v else 0).filter(ImageFilter.MaxFilter(3))
        out = Image.new("RGBA", im.size, (0, 0, 0, 0))
        out.paste(INK, (0, 0), edge)
        out.alpha_composite(im)
        im = out
    im.resize((grid * scale, grid * scale), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


# ---------------------------------------------------------------- Bosse (64er-Raster)
def bulle(d):
    br, br_d, br_l, horn, horn_d = (176, 120, 60), (128, 82, 38), (220, 170, 96), (240, 228, 196), (200, 186, 150)
    r(d, 6, 46, 57, 63, br); r(d, 6, 58, 57, 63, br_d); r(d, 20, 38, 43, 47, br_d)             # Nacken und Schultern
    r(d, 10, 48, 16, 56, br_l)                                                                   # Glanz auf der Schulter
    r(d, 18, 16, 45, 40, br); r(d, 16, 20, 47, 34, br)                                           # Kopf
    r(d, 10, 20, 17, 26, br_d); r(d, 46, 20, 53, 26, br_d)                                       # Ohren
    r(d, 12, 11, 21, 16, horn_d); r(d, 6, 8, 13, 13, horn); r(d, 4, 2, 8, 9, horn)               # Hörner
    r(d, 42, 11, 51, 16, horn_d); r(d, 50, 8, 57, 13, horn); r(d, 55, 2, 59, 9, horn)
    r(d, 27, 13, 36, 18, br_d); r(d, 19, 18, 21, 30, br_l)                                       # Stirnlocke, Glanz
    r(d, 23, 24, 27, 27, WHITE); r(d, 36, 24, 40, 27, WHITE); r(d, 25, 25, 27, 27, INK); r(d, 36, 25, 38, 27, INK)
    r(d, 21, 20, 28, 21, INK); r(d, 26, 22, 28, 23, INK); r(d, 35, 20, 42, 21, INK); r(d, 35, 22, 37, 23, INK)  # zornige Brauen
    r(d, 21, 33, 42, 46, br_l); r(d, 25, 39, 28, 42, br_d); r(d, 35, 39, 38, 42, br_d)           # Maul, Nüstern
    r(d, 28, 45, 35, 51, GOLD); r(d, 30, 45, 33, 48, br_l)                                       # Nasenring
    r(d, 44, 50, 54, 58, WHITE); r(d, 46, 55, 47, 56, GREEN); r(d, 48, 53, 49, 54, GREEN); r(d, 50, 51, 52, 52, GREEN)  # Schild: Kurs steigt


def wolf(d):
    fur, fur_d, fur_l, ear = (150, 156, 164), (104, 110, 120), (214, 218, 224), (206, 140, 140)
    r(d, 8, 46, 55, 63, WHITE); r(d, 8, 60, 55, 63, (214, 216, 220))                             # Hemd
    r(d, 17, 46, 21, 63, RED); r(d, 42, 46, 46, 63, RED)                                         # Hosenträger
    r(d, 30, 46, 33, 58, RED); r(d, 29, 58, 34, 61, RED_D)                                       # Krawatte
    r(d, 26, 40, 37, 46, fur_d)
    r(d, 18, 6, 24, 17, fur); r(d, 20, 3, 22, 6, fur); r(d, 20, 9, 22, 15, ear)                  # Ohren
    r(d, 39, 6, 45, 17, fur); r(d, 41, 3, 43, 6, fur); r(d, 41, 9, 43, 15, ear)
    r(d, 18, 15, 45, 38, fur); r(d, 13, 24, 18, 34, fur_l); r(d, 45, 24, 50, 34, fur_l)          # Kopf, Backenfell
    r(d, 22, 12, 41, 16, fur_d)                                                                  # zurückgekämmt
    r(d, 22, 21, 27, 24, GOLD); r(d, 24, 21, 25, 24, INK); r(d, 36, 21, 41, 24, GOLD); r(d, 38, 21, 39, 24, INK)
    r(d, 21, 18, 28, 19, fur_d); r(d, 26, 19, 28, 20, fur_d); r(d, 35, 18, 42, 19, fur_d); r(d, 35, 19, 37, 20, fur_d)
    r(d, 24, 27, 39, 42, fur_l); r(d, 29, 27, 34, 30, DARK)                                      # Schnauze, Nase
    r(d, 25, 35, 38, 40, (70, 22, 30))                                                           # Grinsen mit Zähnen
    for x in (26, 30, 34, 37):
        r(d, x, 35, x, 36, WHITE)
    r(d, 28, 39, 29, 40, WHITE); r(d, 33, 39, 34, 40, WHITE)
    r(d, 52, 34, 58, 50, WHITE); r(d, 52, 44, 58, 46, GOLD)                                      # Arm mit Uhr
    r(d, 50, 16, 56, 33, DARK); r(d, 51, 18, 55, 22, (120, 196, 230)); r(d, 48, 28, 57, 35, fur) # Telefon am Ohr


def leerverkaeufer(d):
    bear, bear_d, bear_l, suit, suit_l = (120, 84, 56), (86, 58, 38), (196, 160, 120), (28, 30, 38), (62, 66, 80)
    r(d, 6, 46, 57, 63, suit); r(d, 6, 60, 57, 63, (16, 18, 22))
    r(d, 22, 46, 28, 58, suit_l); r(d, 35, 46, 41, 58, suit_l); r(d, 29, 46, 34, 57, WHITE); r(d, 30, 47, 33, 58, RED_D)
    r(d, 26, 40, 37, 46, bear_d)
    r(d, 12, 7, 21, 16, bear); r(d, 14, 9, 19, 14, bear_d); r(d, 42, 7, 51, 16, bear); r(d, 44, 9, 49, 14, bear_d)   # Ohren
    r(d, 16, 13, 47, 40, bear); r(d, 13, 18, 50, 34, bear)
    r(d, 24, 28, 39, 40, bear_l); r(d, 29, 28, 34, 31, DARK); r(d, 31, 32, 32, 34, DARK)
    r(d, 27, 36, 36, 36, DARK); r(d, 26, 37, 27, 37, DARK); r(d, 36, 37, 37, 37, DARK)           # Mundwinkel nach unten
    r(d, 18, 19, 29, 25, (16, 18, 22)); r(d, 34, 19, 45, 25, (16, 18, 22)); r(d, 30, 20, 33, 21, (16, 18, 22))       # Sonnenbrille
    r(d, 19, 20, 22, 20, STEEL); r(d, 35, 20, 38, 20, STEEL)
    r(d, 45, 36, 61, 54, WHITE); r(d, 45, 36, 61, 37, STEEL)                                     # Tafel: Kurs fällt
    for i in range(5):
        r(d, 47 + i * 2, 40 + i * 2, 49 + i * 2, 41 + i * 2, RED)
    r(d, 55, 50, 59, 51, RED); r(d, 58, 47, 59, 51, RED)


# ---------------------------------------------------------------- Requisiten der Attacken (32er-Raster)
def fx_horn(d):
    horn, horn_d = (240, 228, 196), (200, 186, 150)
    r(d, 4, 20, 13, 26, horn_d); r(d, 10, 14, 19, 22, horn); r(d, 16, 9, 23, 16, horn); r(d, 21, 5, 26, 11, horn); r(d, 25, 3, 28, 6, horn)
    r(d, 4, 24, 13, 26, (176, 120, 60))


def fx_hausse(d):
    r(d, 4, 4, 27, 27, WHITE); r(d, 4, 4, 27, 6, STEEL)
    for i in range(5):
        r(d, 7 + i * 3, 21 - i * 3, 9 + i * 3, 22 - i * 3, GREEN)
    r(d, 19, 8, 24, 9, GREEN); r(d, 23, 8, 24, 13, GREEN)


def fx_tuch(d):
    r(d, 5, 6, 26, 22, RED); r(d, 5, 6, 26, 8, (214, 90, 74)); r(d, 5, 20, 9, 25, RED); r(d, 13, 20, 17, 27, RED); r(d, 21, 20, 26, 24, RED)
    r(d, 9, 11, 10, 18, RED_D); r(d, 17, 11, 18, 18, RED_D); r(d, 3, 4, 28, 5, (138, 93, 54))


def fx_zettel(d):
    r(d, 7, 4, 24, 27, WHITE); r(d, 7, 4, 24, 7, RED)
    for y in (11, 15, 19):
        r(d, 10, y, 21, y, STEEL_D)
    r(d, 10, 23, 15, 24, RED); r(d, 18, 22, 22, 25, GOLD)


def fx_penny(d):
    cu, cu_d = (196, 120, 70), (150, 86, 46)
    for x, y in ((6, 16), (15, 9), (18, 19)):
        r(d, x + 1, y, x + 7, y + 8, cu); r(d, x, y + 1, x + 8, y + 7, cu); r(d, x + 3, y + 2, x + 5, y + 6, cu_d)
    r(d, 4, 6, 6, 8, GREEN); r(d, 26, 8, 28, 10, GREEN)


def fx_sekt(d):
    r(d, 13, 12, 19, 28, (47, 107, 79)); r(d, 14, 6, 18, 12, (47, 107, 79)); r(d, 14, 6, 18, 8, GOLD); r(d, 13, 17, 19, 22, CREAM); r(d, 15, 19, 17, 20, GOLD)
    for x, y in ((9, 3), (16, 1), (22, 4), (6, 8), (25, 9), (11, 0), (20, 0)):
        r(d, x, y, x + 1, y + 1, (236, 244, 250))


def fx_short(d):
    for i in range(5):
        r(d, 5 + i * 4, 5 + i * 4, 9 + i * 4, 8 + i * 4, RED)
    r(d, 17, 24, 27, 27, RED); r(d, 24, 15, 27, 27, RED)


def fx_margin(d):
    r(d, 3, 7, 28, 24, WHITE); r(d, 3, 7, 28, 8, STEEL); r(d, 3, 23, 28, 24, STEEL)
    r(d, 5, 10, 26, 21, RED); r(d, 7, 12, 24, 19, WHITE)
    for x in (9, 13, 17, 21):                                                                    # „CALL“ als vier rote Balken
        r(d, x, 13, x + 1, 18, RED)
    r(d, 22, 3, 27, 8, GOLD); r(d, 24, 4, 25, 7, RED)


def fx_bailout(d):
    sack, sack_d = (214, 196, 150), (170, 150, 110)
    r(d, 8, 12, 23, 27, sack); r(d, 6, 15, 25, 25, sack); r(d, 12, 7, 19, 11, sack); r(d, 11, 10, 20, 11, (138, 93, 54)); r(d, 8, 25, 23, 27, sack_d)
    r(d, 14, 14, 17, 23, GREEN); r(d, 12, 15, 19, 16, GREEN); r(d, 12, 18, 19, 19, GREEN); r(d, 12, 21, 19, 22, GREEN)


# ---------------------------------------------------------------- Icons und Deko (32er-Raster)
def icon_hotdog(d):
    bun, bun_d, wurst = (224, 165, 90), (176, 120, 60), (176, 72, 52)
    r(d, 4, 14, 27, 22, bun); r(d, 6, 12, 25, 14, bun); r(d, 6, 22, 25, 24, bun_d)
    r(d, 2, 11, 29, 16, wurst); r(d, 3, 10, 28, 10, wurst); r(d, 4, 11, 27, 11, (214, 110, 84))
    for x in (5, 11, 17, 23):                                                                    # Senf im Zickzack
        r(d, x, 12, x + 2, 13, YELLOW); r(d, x + 3, 14, x + 5, 15, YELLOW)


def icon_brief(d):
    r(d, 3, 8, 28, 25, CREAM); r(d, 3, 8, 28, 9, (214, 196, 150))
    for i in range(6):                                                                           # Umschlagklappe
        r(d, 4 + i * 2, 10 + i, 5 + i * 2, 10 + i, (170, 150, 110)); r(d, 26 - i * 2, 10 + i, 27 - i * 2, 10 + i, (170, 150, 110))
    r(d, 12, 14, 19, 21, RED); r(d, 14, 16, 17, 19, GOLD)                                        # Siegel
    r(d, 20, 3, 29, 8, YELLOW); r(d, 22, 5, 27, 6, DARK)                                         # Aufkleber „geheim“


def taxi(d):
    r(d, 3, 14, 28, 22, YELLOW); r(d, 8, 8, 23, 14, YELLOW); r(d, 10, 10, 14, 13, (120, 196, 230)); r(d, 17, 10, 21, 13, (120, 196, 230))
    r(d, 13, 5, 18, 7, WHITE); r(d, 14, 6, 17, 6, DARK)                                          # Taxi-Schild
    for x in range(4, 27, 4):                                                                    # Schachbrett-Streifen
        r(d, x, 17, x + 1, 18, DARK)
    r(d, 3, 21, 28, 22, AMBER); r(d, 27, 15, 28, 16, WHITE); r(d, 3, 15, 4, 16, RED)
    r(d, 6, 21, 11, 26, DARK); r(d, 8, 23, 9, 24, STEEL); r(d, 20, 21, 25, 26, DARK); r(d, 22, 23, 23, 24, STEEL)


def fackel(d):
    r(d, 14, 16, 17, 29, (120, 170, 150)); r(d, 11, 13, 20, 16, (150, 196, 176)); r(d, 12, 12, 19, 12, (150, 196, 176))  # Kupfergrün wie die Statue
    r(d, 13, 6, 18, 11, AMBER); r(d, 14, 3, 17, 8, GOLD); r(d, 15, 1, 16, 4, YELLOW); r(d, 15, 7, 16, 10, WHITE)


def glocke(d):
    r(d, 4, 3, 27, 5, (138, 93, 54)); r(d, 15, 5, 16, 8, STEEL_D)                                # Balken, Aufhängung
    r(d, 12, 8, 19, 10, AMBER); r(d, 10, 10, 21, 20, GOLD); r(d, 8, 20, 23, 23, GOLD); r(d, 6, 23, 25, 25, AMBER)
    r(d, 11, 11, 12, 19, (255, 232, 140)); r(d, 14, 25, 17, 28, STEEL_D)                         # Glanz, Klöppel


def skin_wallstreet(d):
    """Overlay über dem echten Gesicht: nur die unteren 8 Zeilen (Kragen, Krawatte, Hosenträger, Sakko), das Gesichtsfeld bleibt leer.
    Die CSS hängt es mit --skin-inset: -4% -12% -20% an den Rahmen: Zeile 24 liegt bei 89 % der Rahmenhöhe, der Rest hängt darunter."""
    suit, suit_l = (34, 44, 78), (58, 72, 116)
    r(d, 6, 26, 25, 31, WHITE)                                                                   # Hemd
    r(d, 0, 26, 6, 31, suit); r(d, 25, 26, 31, 31, suit); r(d, 2, 25, 7, 25, suit); r(d, 24, 25, 29, 25, suit)
    r(d, 6, 27, 7, 31, suit_l); r(d, 24, 27, 25, 31, suit_l)                                     # Revers
    r(d, 9, 26, 10, 31, RED); r(d, 21, 26, 22, 31, RED)                                          # Hosenträger
    r(d, 11, 24, 14, 25, WHITE); r(d, 17, 24, 20, 25, WHITE)                                     # Kragen
    r(d, 15, 24, 16, 30, RED); r(d, 14, 30, 17, 31, RED_D)                                       # Krawatte


# ---------------------------------------------------------------- Kulissen (320x180, x4)
def bg(name, paint):
    im = Image.new("RGB", (320, 180), (0, 0, 0))
    paint(ImageDraw.Draw(im), random.Random(len(name) * 7 + 1))
    im.resize((1280, 720), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def tower(d, rnd, x0, y0, x1, y1, wall, lit, dark, step=6):
    r(d, x0, y0, x1, y1, wall); d.rectangle((x0, y0, x1, y1), outline=INK[:3])
    for y in range(y0 + 4, y1 - 3, step):
        for x in range(x0 + 3, x1 - 3, 5):
            r(d, x, y, x + 2, y + 2, lit if rnd.random() < 0.45 else dark)


def slush(d, rnd, y0, n=40):
    for _ in range(n):                                                                           # grauer Matsch am Boden
        x, y, w = rnd.randrange(0, 310), rnd.randrange(y0, 178), rnd.randrange(6, 22)
        r(d, x, y, x + w, y + 1, (176, 182, 188)); r(d, x + 2, y + 2, x + w - 3, y + 2, (136, 142, 150))


def bg_statue(d, rnd):
    r(d, 0, 0, 319, 99, (168, 184, 198)); r(d, 0, 60, 319, 99, (190, 202, 212))                  # Winterhimmel
    for x0, y0, x1, wall in ((0, 10, 46, (84, 94, 110)), (40, 34, 84, (112, 104, 98)), (236, 24, 280, (104, 110, 124)), (274, 4, 319, (78, 86, 104)), (86, 48, 118, (96, 100, 112)), (202, 44, 240, (120, 110, 100))):
        tower(d, rnd, x0, y0, x1, 99, wall, (244, 226, 150), (52, 60, 76))
    tower(d, rnd, 118, 20, 202, 99, (150, 140, 124), (244, 226, 150), (70, 72, 84), 7)           # altes Zollhaus hinter dem Platz
    for x in range(124, 200, 12):
        r(d, x, 64, x + 3, 99, CREAM); r(d, x - 1, 62, x + 4, 63, CREAM)                         # Säulen
    r(d, 118, 56, 202, 61, CREAM); d.line((118, 56, 202, 56), fill=INK[:3])
    r(d, 0, 100, 319, 179, (128, 132, 138)); r(d, 0, 100, 319, 101, INK[:3])                     # Kopfsteinpflaster
    for y in range(104, 180, 8):
        for x in range((y // 8 % 2) * 8, 320, 16):
            r(d, x, y, x + 13, y + 5, (146, 150, 156)); r(d, x, y + 5, x + 13, y + 5, (104, 108, 116))
    slush(d, rnd, 108)
    r(d, 120, 100, 200, 112, (96, 92, 88)); r(d, 126, 96, 194, 100, (118, 112, 106)); d.rectangle((120, 100, 200, 112), outline=INK[:3])  # Sockel der Statue
    r(d, 14, 60, 17, 118, DARK); r(d, 8, 56, 23, 60, DARK); r(d, 10, 61, 14, 66, GOLD); r(d, 17, 61, 21, 66, GOLD)   # Laterne
    r(d, 250, 96, 306, 122, RED); r(d, 246, 88, 310, 96, WHITE); d.rectangle((250, 96, 306, 122), outline=INK[:3])  # Hot-Dog-Stand
    for x in range(246, 310, 16):
        r(d, x, 88, x + 7, 96, RED)
    r(d, 258, 102, 298, 110, YELLOW); r(d, 262, 104, 294, 107, (176, 72, 52)); r(d, 254, 122, 258, 128, DARK); r(d, 298, 122, 302, 128, DARK)
    r(d, 52, 110, 104, 124, YELLOW); r(d, 62, 102, 94, 110, YELLOW); r(d, 66, 104, 76, 109, (120, 196, 230)); r(d, 80, 104, 90, 109, (120, 196, 230))  # Taxi
    d.rectangle((52, 110, 104, 124), outline=INK[:3]); r(d, 58, 122, 68, 130, DARK); r(d, 88, 122, 98, 130, DARK)
    for x in range(54, 102, 6):
        r(d, x, 116, x + 2, 118, DARK)


def bg_parkett(d, rnd):
    r(d, 0, 0, 319, 95, (24, 34, 60)); r(d, 0, 96, 319, 179, (58, 72, 104))                      # Saal, Teppich
    for y in range(100, 180, 10):
        for x in range((y // 10 % 2) * 10, 320, 20):
            r(d, x, y, x + 9, y + 9, (66, 82, 116))
    for x0 in (8, 112, 216):                                                                     # Kurstafeln
        r(d, x0, 10, x0 + 96, 52, (10, 14, 22)); d.rectangle((x0, 10, x0 + 96, 52), outline=STEEL_D)
        for y in range(15, 50, 6):
            x = x0 + 4
            while x < x0 + 90:
                w = rnd.randrange(5, 14)
                r(d, x, y, min(x + w, x0 + 92), y + 2, rnd.choice(((91, 181, 90), (214, 70, 60), (242, 201, 76), (120, 196, 230))))
                x += w + 3
    r(d, 0, 58, 319, 62, (138, 93, 54)); r(d, 0, 63, 319, 64, (90, 58, 30))                      # Balkon mit Geländer
    for x in range(4, 320, 10):
        r(d, x, 64, x + 1, 78, (176, 130, 80))
    r(d, 0, 78, 319, 81, (138, 93, 54))
    r(d, 146, 30, 173, 33, (90, 58, 30)); r(d, 159, 33, 160, 37, STEEL_D)                        # die Glocke
    r(d, 154, 37, 165, 48, GOLD); r(d, 151, 48, 168, 52, AMBER); r(d, 158, 52, 161, 55, STEEL_D); r(d, 155, 39, 156, 46, (255, 232, 140))
    for x0 in (6, 232):                                                                          # Handelsstände
        r(d, x0, 84, x0 + 82, 128, (90, 58, 30)); d.rectangle((x0, 84, x0 + 82, 128), outline=INK[:3]); r(d, x0 + 2, 86, x0 + 80, 90, (138, 93, 54))
        for i in range(3):
            r(d, x0 + 6 + i * 26, 66, x0 + 26 + i * 26, 82, DARK); r(d, x0 + 8 + i * 26, 68, x0 + 24 + i * 26, 80, (10, 30, 24))
            for k in range(4):
                r(d, x0 + 10 + i * 26 + k * 3, 76 - rnd.randrange(0, 6), x0 + 11 + i * 26 + k * 3, 79, GREEN if rnd.random() < 0.6 else (214, 70, 60))
    for _ in range(70):                                                                          # Verkaufszettel auf dem Boden
        x, y = rnd.randrange(0, 314), rnd.randrange(132, 178)
        r(d, x, y, x + rnd.randrange(3, 6), y + 2, rnd.choice((WHITE, CREAM, (236, 150, 130))))


def bg_turm(d, rnd):
    r(d, 0, 0, 319, 99, (14, 20, 40))                                                            # Nachthimmel hinter Glas
    for _ in range(40):
        x, y = rnd.randrange(0, 320), rnd.randrange(2, 50)
        r(d, x, y, x, y, (220, 226, 240))
    for x0, y0, w in ((4, 46, 30), (30, 62, 26), (64, 34, 34), (100, 56, 28), (132, 40, 24), (160, 60, 34), (196, 30, 30), (228, 52, 36), (268, 38, 30), (296, 58, 24)):
        tower(d, rnd, x0, y0, x0 + w, 99, (30, 38, 62), (244, 226, 150), (20, 26, 46))
    for x in range(0, 320, 64):                                                                  # Fensterrahmen
        r(d, x, 0, x + 3, 99, (58, 62, 74))
    r(d, 0, 0, 319, 3, (58, 62, 74)); r(d, 0, 96, 319, 103, (58, 62, 74)); r(d, 0, 104, 319, 105, INK[:3])
    r(d, 0, 106, 319, 179, (72, 34, 40))                                                         # dunkelroter Teppich
    for y in range(110, 180, 8):
        for x in range((y // 8 % 2) * 12, 320, 24):
            r(d, x, y, x + 11, y + 3, (88, 42, 48))
    r(d, 196, 108, 312, 116, (40, 30, 26)); r(d, 202, 116, 210, 150, (30, 22, 20)); r(d, 298, 116, 306, 150, (30, 22, 20)); d.rectangle((196, 108, 312, 116), outline=INK[:3])  # Schreibtisch
    for i in range(3):                                                                           # drei Monitore, alles rot
        x = 204 + i * 36
        r(d, x, 82, x + 30, 104, DARK); r(d, x + 2, 84, x + 28, 102, (30, 10, 14)); r(d, x + 13, 104, x + 17, 108, STEEL_D)
        for k in range(6):
            r(d, x + 4 + k * 4, 87 + k * 2, x + 6 + k * 4, 88 + k * 2, (214, 70, 60))
    r(d, 20, 112, 40, 140, (138, 93, 54)); d.rectangle((20, 112, 40, 140), outline=INK[:3])    # Kübel mit Palme
    r(d, 29, 84, 31, 112, (47, 107, 79))
    for dx, dy in ((-14, 4), (-10, -4), (0, -8), (10, -4), (14, 4)):
        r(d, 30 + min(dx, 0), 84 + dy, 30 + max(dx, 0) + 2, 86 + dy, GREEN)
    r(d, 84, 18, 132, 50, (30, 22, 20)); r(d, 87, 21, 129, 47, CREAM)                            # Bild an der Säule: Kurs fällt
    for k in range(6):
        r(d, 91 + k * 6, 25 + k * 3, 95 + k * 6, 26 + k * 3, RED)
    r(d, 120, 41, 126, 43, RED); r(d, 124, 37, 126, 43, RED)


SPRITES = {
    "boss-bulle": (64, 4, bulle), "boss-wolf": (64, 4, wolf), "boss-leerverkaeufer": (64, 4, leerverkaeufer),
    "fx-horn": (32, 4, fx_horn), "fx-hausse": (32, 4, fx_hausse), "fx-tuch": (32, 4, fx_tuch), "fx-zettel": (32, 4, fx_zettel), "fx-penny": (32, 4, fx_penny),
    "fx-sekt": (32, 4, fx_sekt), "fx-short": (32, 4, fx_short), "fx-margin": (32, 4, fx_margin), "fx-bailout": (32, 4, fx_bailout),
    "icon-hotdog": (32, 2, icon_hotdog), "icon-brief": (32, 2, icon_brief), "taxi": (32, 2, taxi), "fackel": (32, 2, fackel), "glocke": (32, 2, glocke),
    "skin-wallstreet": (32, 2, skin_wallstreet),
}
BGS = {"bg-statue": bg_statue, "bg-parkett": bg_parkett, "bg-turm": bg_turm}


def kontaktbogen(path):
    """Alle Bilder auf einem Blatt zum Ansehen (nicht committen): python -B make.py --bogen <Datei>."""
    names = [*SPRITES, *BGS]
    sheet = Image.new("RGB", (1300, 1010), (47, 107, 79))
    x = y = 10
    for n in names:
        im = Image.open(OUT / f"{n}.png").convert("RGBA")
        if n in BGS:
            im = im.resize((424, 238), Image.NEAREST)
        elif im.width < 128:
            im = im.resize((128, 128), Image.NEAREST)
        if x + im.width > 1290:
            x, y = 10, y + 266
        sheet.paste(im, (x, y), im)
        x += im.width + 10
    # das Overlay über einem echten Gesicht, wie es im Rahmen sitzt (Rahmen 100 px, --skin-inset: -4% -12% -20%)
    face = OUT.parents[3] / "sprites" / "christian.png"
    if face.exists():
        f = Image.open(face).convert("RGBA").resize((100, 100), Image.NEAREST)
        o = Image.open(OUT / "skin-wallstreet.png").convert("RGBA").resize((124, 124), Image.NEAREST)
        sheet.paste(f, (x + 12, y + 12)); sheet.paste(o, (x, y + 8), o)
    sheet.save(path)
    print("Kontaktbogen", path)


if __name__ == "__main__":
    import sys
    for name, (grid, scale, paint) in SPRITES.items():
        sprite(name, grid, scale, paint)
    for name, paint in BGS.items():
        bg(name, paint)
    if "--bogen" in sys.argv:
        kontaktbogen(sys.argv[sys.argv.index("--bogen") + 1])
