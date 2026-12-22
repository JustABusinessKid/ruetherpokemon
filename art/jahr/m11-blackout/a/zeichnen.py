"""Blackout (November 2027), Agent A: Figuren, Gegenstände und Kulissen der Missionen, gezeichnet im Stil der q-*.png
(64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur; Kulissen 320x180, NEAREST x4). Kein Bildmodell, keine Fotos.
Aufruf im Projektordner: python -B art/jahr/m11-blackout/a/zeichnen.py
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent
sys.path.insert(0, str(OUT.parents[2]))  # art/
import kraemer as K  # Figuren-Baukasten und Kontur (nur lesen)

K.OUT = OUT
r, INK, SKIN = K.r, K.INK, K.SKIN
STEEL, STEEL_D, DARK, BLACK = (190, 196, 204), (110, 118, 130), (60, 66, 78), (30, 32, 38)
RED, GOLD, AMBER, GREEN, TEAL = (176, 59, 43), (242, 201, 76), (224, 165, 43), (91, 181, 90), (63, 193, 176)
CREAM, WHITE, WOOD, WOOD_D, BLUE = (244, 232, 200), (250, 250, 245), (138, 93, 54), (90, 58, 30), (63, 142, 245)


# ---------- Gegenstände ----------
def blitz(d, x, y):  # Blitz als Zacke (kein Kreuz)
    r(d, x + 3, y, x + 5, y + 2, GOLD); r(d, x, y + 3, x + 5, y + 4, GOLD); r(d, x, y + 5, x + 2, y + 7, GOLD); r(d, x - 1, y + 8, x, y + 9, GOLD)


def regler(d):
    r(d, 6, 4, 25, 28, STEEL); r(d, 6, 26, 25, 28, STEEL_D)
    r(d, 9, 6, 22, 13, WHITE); r(d, 10, 7, 13, 8, GOLD); r(d, 14, 7, 18, 8, GREEN); r(d, 19, 7, 21, 8, RED); r(d, 16, 8, 16, 12, INK); r(d, 15, 12, 17, 12, INK)
    r(d, 11, 16, 20, 25, DARK); r(d, 12, 17, 19, 24, STEEL_D); r(d, 15, 17, 16, 20, GOLD); r(d, 15, 20, 16, 21, BLACK)
    r(d, 7, 29, 10, 30, DARK); r(d, 21, 29, 24, 30, DARK)


def hauptschalter(d):
    r(d, 5, 3, 26, 29, DARK); r(d, 5, 3, 26, 6, GOLD)
    for x in (7, 13, 19, 25):
        r(d, x, 3, x + 1, 6, BLACK)
    r(d, 14, 10, 17, 24, BLACK); r(d, 14, 12, 17, 17, STEEL); r(d, 10, 8, 21, 12, RED); r(d, 10, 8, 21, 9, (220, 110, 90))
    r(d, 8, 25, 10, 27, GREEN); r(d, 21, 25, 23, 27, RED); r(d, 13, 26, 18, 26, STEEL_D)


def melder(d):
    r(d, 15, 13, 16, 28, STEEL_D); r(d, 12, 29, 19, 30, DARK)
    r(d, 10, 4, 21, 11, WHITE); r(d, 12, 9, 19, 13, STEEL); r(d, 15, 5, 16, 6, RED)
    r(d, 6, 6, 7, 7, RED); r(d, 24, 6, 25, 7, RED); r(d, 4, 10, 5, 11, RED); r(d, 26, 10, 27, 11, RED)


def ueberwachung(d):
    r(d, 22, 6, 23, 28, STEEL_D); r(d, 19, 29, 26, 30, DARK); r(d, 14, 7, 22, 8, STEEL_D)
    r(d, 4, 8, 19, 8, STEEL_D); r(d, 5, 9, 18, 15, WHITE); r(d, 5, 14, 18, 15, STEEL); r(d, 2, 10, 5, 14, BLACK); r(d, 3, 11, 4, 13, BLUE); r(d, 15, 10, 16, 11, RED)


def batterie(d):
    for x, y in ((8, 8), (17, 11)):
        r(d, x, y, x + 6, y + 17, GREEN); r(d, x, y, x + 6, y + 4, GOLD); r(d, x + 2, y - 2, x + 4, y - 1, STEEL); r(d, x + 1, y + 6, x + 1, y + 15, (150, 220, 140))
        r(d, x + 3, y + 8, x + 3, y + 11, WHITE); r(d, x + 2, y + 9, x + 4, y + 10, WHITE)


def kerzen(d):
    for x, y in ((8, 15), (14, 11), (20, 17)):
        r(d, x, y, x + 3, 27, CREAM); r(d, x + 3, y, x + 3, 27, (214, 200, 166)); r(d, x + 1, y - 1, x + 2, y - 1, BLACK)
        r(d, x + 1, y - 5, x + 2, y - 2, GOLD); r(d, x + 1, y - 3, x + 2, y - 2, AMBER)
    r(d, 5, 28, 26, 29, WOOD)


def rig(d):
    r(d, 4, 4, 27, 29, BLACK); r(d, 4, 4, 27, 5, STEEL_D); r(d, 4, 16, 27, 17, STEEL_D)
    for x, y in ((6, 7), (17, 7), (6, 19), (17, 19)):
        r(d, x, y, x + 8, y + 7, (224, 100, 43)); r(d, x + 2, y + 1, x + 6, y + 6, (120, 40, 24)); r(d, x + 4, y + 3, x + 4, y + 4, GOLD)
    r(d, 6, 27, 7, 28, GREEN); r(d, 9, 27, 10, 28, GREEN); r(d, 12, 27, 13, 28, RED); r(d, 20, 27, 25, 28, TEAL)


def lueftung(d):
    r(d, 12, 2, 19, 5, STEEL_D); r(d, 5, 6, 26, 27, STEEL); r(d, 5, 25, 26, 27, STEEL_D)
    r(d, 9, 9, 22, 23, BLACK); r(d, 15, 10, 16, 22, STEEL); r(d, 10, 15, 21, 16, STEEL); r(d, 14, 14, 17, 17, GOLD)
    r(d, 6, 28, 9, 29, DARK); r(d, 22, 28, 25, 29, DARK); r(d, 2, 12, 3, 13, TEAL); r(d, 1, 16, 3, 17, TEAL); r(d, 28, 12, 29, 13, TEAL); r(d, 28, 16, 30, 17, TEAL)


def sirene(d):
    r(d, 11, 23, 20, 28, DARK); r(d, 9, 11, 22, 22, RED); r(d, 11, 8, 20, 10, RED); r(d, 13, 6, 18, 7, RED); r(d, 11, 12, 12, 19, (220, 110, 90))
    r(d, 4, 9, 5, 10, GOLD); r(d, 2, 13, 4, 14, GOLD); r(d, 4, 17, 5, 18, GOLD); r(d, 26, 9, 27, 10, GOLD); r(d, 27, 13, 29, 14, GOLD); r(d, 26, 17, 27, 18, GOLD)


def netzteil(d):
    r(d, 6, 12, 25, 22, BLACK); r(d, 6, 21, 25, 22, DARK); r(d, 9, 14, 16, 19, STEEL); r(d, 10, 15, 14, 15, DARK); r(d, 10, 17, 13, 17, DARK); r(d, 21, 14, 22, 15, GREEN)
    r(d, 2, 16, 5, 17, DARK); r(d, 26, 16, 28, 17, DARK); r(d, 27, 18, 28, 23, DARK); r(d, 26, 24, 29, 27, STEEL); r(d, 26, 28, 26, 29, STEEL_D); r(d, 29, 28, 29, 29, STEEL_D)


def aggregat(d):
    r(d, 7, 11, 24, 24, DARK); r(d, 9, 7, 22, 10, RED); r(d, 14, 5, 17, 6, BLACK)
    r(d, 4, 8, 5, 27, GOLD); r(d, 26, 8, 27, 27, GOLD); r(d, 4, 26, 27, 27, GOLD)
    r(d, 9, 14, 13, 18, WHITE); r(d, 10, 15, 10, 16, INK); r(d, 12, 15, 12, 16, INK); r(d, 16, 14, 22, 15, STEEL_D); r(d, 16, 17, 22, 18, STEEL_D); r(d, 16, 20, 22, 21, STEEL_D)
    r(d, 5, 28, 9, 30, BLACK); r(d, 22, 28, 26, 30, BLACK); r(d, 28, 4, 29, 5, STEEL); r(d, 29, 1, 30, 2, STEEL)


def mms(d):
    r(d, 7, 6, 24, 27, GOLD); r(d, 7, 6, 24, 8, AMBER); r(d, 7, 26, 24, 27, AMBER); r(d, 8, 9, 8, 25, (250, 226, 140))
    for x, y, c in ((10, 11, RED), (15, 10, GREEN), (20, 12, BLUE), (12, 17, WOOD), (18, 18, (240, 130, 40)), (10, 22, BLUE), (16, 22, RED), (21, 22, GREEN)):
        r(d, x, y, x + 2, y + 2, c)


def kuehlschrank(d):
    r(d, 7, 3, 24, 28, WHITE); r(d, 7, 12, 24, 12, STEEL_D); r(d, 22, 5, 23, 10, STEEL_D)
    r(d, 9, 14, 22, 27, DARK); r(d, 9, 18, 22, 18, STEEL_D); r(d, 9, 23, 22, 23, STEEL_D); r(d, 11, 19, 15, 22, GOLD); r(d, 12, 20, 12, 20, RED); r(d, 14, 21, 14, 21, BLUE)
    r(d, 17, 15, 19, 17, (120, 170, 90)); r(d, 4, 29, 27, 30, (120, 190, 230))


def sicherung(d):
    r(d, 14, 2, 17, 5, STEEL_D); r(d, 10, 5, 21, 8, STEEL); r(d, 11, 8, 20, 24, CREAM); r(d, 19, 8, 20, 24, (214, 200, 166)); r(d, 10, 24, 21, 27, STEEL); r(d, 14, 27, 17, 30, STEEL_D)
    blitz(d, 13, 10); r(d, 12, 21, 13, 22, RED)


def regal(d):
    r(d, 5, 3, 26, 29, WOOD)
    for y in (3, 11, 19, 28):
        r(d, 5, y, 26, y + 1, WOOD_D)
    r(d, 7, 5, 24, 10, (60, 40, 24)); r(d, 7, 13, 24, 18, (60, 40, 24)); r(d, 7, 21, 24, 27, (60, 40, 24))
    r(d, 8, 6, 11, 10, (200, 80, 60)); r(d, 14, 6, 17, 10, (240, 200, 90)); r(d, 20, 7, 23, 10, (120, 170, 90))
    r(d, 8, 14, 12, 18, STEEL); r(d, 16, 13, 18, 18, (60, 120, 70)); r(d, 21, 15, 23, 18, CREAM)
    r(d, 8, 22, 15, 27, CREAM); r(d, 18, 23, 23, 27, (176, 130, 80))


def powerbank(d):
    r(d, 8, 7, 23, 25, WHITE); r(d, 8, 24, 23, 25, STEEL); r(d, 19, 9, 21, 10, GOLD)
    r(d, 11, 12, 19, 19, DARK); r(d, 12, 13, 18, 18, WHITE); r(d, 12, 13, 13, 18, RED); r(d, 20, 14, 20, 17, DARK)
    r(d, 15, 26, 16, 29, DARK); r(d, 14, 29, 17, 30, STEEL_D)


def stoertafel(d):
    r(d, 4, 4, 27, 24, DARK); r(d, 4, 4, 27, 5, STEEL_D); r(d, 14, 25, 17, 28, STEEL_D); r(d, 10, 29, 21, 30, DARK)
    for j, y in enumerate((8, 13, 18)):
        for i, x in enumerate((7, 12, 17, 22)):
            r(d, x, y, x + 2, y + 2, GOLD if (i + j) % 5 == 4 else RED if (i * 2 + j) % 3 else BLACK)


def lastabwurf(d):
    r(d, 8, 13, 23, 28, GOLD); r(d, 8, 26, 23, 28, AMBER)
    for x in (9, 15, 21):
        r(d, x, 24, x + 1, 25, BLACK)
    r(d, 14, 11, 17, 14, BLACK); r(d, 10, 6, 21, 11, RED); r(d, 12, 4, 19, 5, RED); r(d, 12, 5, 13, 8, (220, 110, 90))
    r(d, 11, 17, 20, 21, WHITE); r(d, 12, 19, 19, 19, STEEL_D)


def abgang(d):
    r(d, 6, 4, 25, 28, (47, 107, 79)); r(d, 6, 26, 25, 28, (30, 80, 58)); r(d, 15, 4, 16, 28, (30, 80, 58)); r(d, 9, 6, 22, 9, CREAM); r(d, 11, 7, 20, 7, STEEL_D)
    blitz(d, 18, 12); r(d, 13, 17, 13, 20, STEEL); r(d, 7, 29, 10, 30, DARK); r(d, 21, 29, 24, 30, DARK)


def werkbank(d):
    r(d, 3, 14, 28, 17, WOOD); r(d, 3, 17, 28, 17, WOOD_D); r(d, 5, 18, 7, 29, WOOD_D); r(d, 24, 18, 26, 29, WOOD_D); r(d, 8, 23, 23, 24, WOOD)
    r(d, 4, 9, 8, 13, STEEL_D); r(d, 5, 7, 7, 8, STEEL); r(d, 11, 10, 17, 13, BLACK); r(d, 12, 11, 14, 12, STEEL); r(d, 20, 9, 26, 13, BLACK); r(d, 21, 10, 23, 11, STEEL)
    r(d, 17, 12, 20, 12, GOLD); r(d, 10, 20, 15, 22, BLACK); r(d, 17, 19, 21, 22, RED)


# ---------- Figuren ----------
def koffer(d):  # Werkzeugkoffer, Reflexstreifen
    r(d, 23, 20, 28, 25, RED); r(d, 25, 18, 26, 19, DARK); r(d, 23, 22, 28, 22, (140, 40, 30)); r(d, 9, 19, 22, 19, (250, 240, 170))


def kerze_hand(d):  # Kerze in der Hand, Streifenpulli, Stirnband
    r(d, 25, 15, 26, 22, CREAM); r(d, 25, 11, 26, 14, GOLD); r(d, 25, 13, 26, 14, AMBER)
    for y in (17, 20):
        r(d, 9, y, 22, y, (240, 200, 90))
    r(d, 11, 6, 20, 6, RED)


def hund():
    im, d = K.new()
    fur, sattel, dunkel = (176, 120, 60), (48, 42, 38), (70, 54, 40)
    r(d, 3, 13, 6, 15, sattel); r(d, 2, 15, 4, 19, sattel)                            # Rute
    r(d, 7, 14, 23, 21, fur); r(d, 8, 13, 21, 16, sattel)                             # Rumpf mit Sattel
    for x in (8, 12, 18, 21):
        r(d, x, 22, x + 2, 28, fur); r(d, x, 28, x + 2, 29, dunkel)
    r(d, 20, 8, 27, 15, fur); r(d, 27, 11, 30, 14, dunkel); r(d, 30, 11, 30, 11, BLACK)  # Kopf, Schnauze
    r(d, 20, 4, 22, 8, sattel); r(d, 25, 4, 27, 8, sattel)                            # Ohren
    r(d, 24, 10, 24, 11, INK); r(d, 28, 14, 29, 14, WHITE); r(d, 19, 14, 22, 15, RED)  # Auge, Zähne, Halsband
    r(d, 29, 6, 30, 7, GOLD); r(d, 30, 3, 31, 4, GOLD)                                # bellt
    K.finish(im, "q-hund")


# ---------- Kulissen (320x180, x4) ----------
def bg(name, paint):
    im = Image.new("RGB", (320, 180))
    paint(ImageDraw.Draw(im))
    im.resize((1280, 720), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def mast(d, x, top, c):
    d.line((x - 10, 150, x - 2, top), fill=c); d.line((x + 10, 150, x + 2, top), fill=c)
    for y in range(top + 10, 150, 14):
        d.line((x - 2 - (y - top) // 16, y, x + 2 + (y - top) // 16, y), fill=c)
        d.line((x - 2 - (y - top) // 16, y, x + 3 + (y - top + 14) // 16, y + 14), fill=c)
    for dy, w in ((6, 22), (22, 30)):
        d.rectangle((x - w, top + dy, x + w, top + dy + 1), fill=c)
        d.rectangle((x - w, top + dy + 2, x - w + 1, top + dy + 6), fill=c); d.rectangle((x + w - 1, top + dy + 2, x + w, top + dy + 6), fill=c)


def werk(d):
    for i, c in enumerate(((10, 13, 26), (13, 18, 34), (17, 24, 44), (22, 31, 54))):
        d.rectangle((0, i * 34, 319, i * 34 + 33), fill=c)
    d.rectangle((0, 136, 319, 179), fill=(14, 18, 24))
    for k in range(60):                                                              # Sterne
        x, y = (k * 97 + 13) % 320, (k * 53 + 7) % 110
        d.point((x, y), fill=(200, 210, 230) if k % 4 else (242, 201, 76))
    d.ellipse((250, 16, 274, 40), fill=(226, 230, 214)); d.ellipse((258, 14, 280, 36), fill=(10, 13, 26))  # Mondsichel
    sil = (6, 8, 14)
    mast(d, 60, 34, sil); mast(d, 170, 22, sil); mast(d, 286, 44, sil)
    d.line((38, 40, 148, 28), fill=sil); d.line((82, 40, 192, 28), fill=sil); d.line((192, 30, 264, 50), fill=sil); d.line((148, 30, 264, 52), fill=sil)
    for x in (96, 124, 206, 232):                                                     # Trafos mit Isolatoren
        d.rectangle((x, 118, x + 20, 150), fill=sil)
        for i in (2, 9, 16):
            d.rectangle((x + i, 104, x + i + 2, 118), fill=sil); d.rectangle((x + i - 1, 108, x + i + 3, 109), fill=sil); d.rectangle((x + i - 1, 113, x + i + 3, 114), fill=sil)
        for i in range(3, 20, 4):
            d.line((x + i, 124, x + i, 146), fill=(18, 22, 30))
    d.rectangle((0, 150, 319, 153), fill=(24, 30, 38))
    for x in range(0, 320, 8):                                                        # Zaun
        d.line((x, 140, x, 160), fill=(30, 38, 48)); d.line((x, 140, x + 8, 160), fill=(24, 30, 40))
    d.rectangle((0, 139, 319, 140), fill=(40, 48, 60))
    d.rectangle((18, 120, 44, 150), fill=(20, 26, 34)); d.rectangle((16, 116, 46, 120), fill=sil); d.rectangle((24, 128, 32, 136), fill=(8, 10, 16))  # Pförtnerhaus, dunkel
    d.polygon(((150, 142), (214, 170), (214, 179), (140, 179)), fill=(92, 84, 44)); d.polygon(((150, 142), (196, 170), (190, 179), (150, 179)), fill=(150, 132, 60))  # Lichtkegel
    d.rectangle((143, 128, 151, 150), fill=(28, 36, 60)); d.rectangle((144, 121, 150, 127), fill=(214, 160, 120)); d.rectangle((143, 119, 151, 121), fill=(20, 26, 44)); d.rectangle((151, 138, 155, 140), fill=(242, 201, 76))
    d.rectangle((0, 160, 319, 179), fill=(10, 13, 18))
    for x in range(6, 320, 26):
        d.rectangle((x, 168, x + 10, 169), fill=(18, 22, 30))


def kerzenzimmer(d):
    d.rectangle((0, 0, 319, 179), fill=(26, 18, 14)); d.rectangle((0, 124, 319, 179), fill=(38, 26, 18))
    for x in range(0, 320, 40):
        d.line((x, 124, x - 30, 179), fill=(30, 20, 14))
    d.rectangle((0, 122, 319, 124), fill=(54, 36, 22))
    d.rectangle((40, 24, 112, 90), fill=(66, 44, 26)); d.rectangle((44, 28, 108, 86), fill=(10, 13, 26)); d.rectangle((75, 28, 77, 86), fill=(66, 44, 26)); d.rectangle((44, 56, 108, 58), fill=(66, 44, 26))  # Fenster
    for x, h in ((46, 16), (58, 24), (80, 20), (94, 28)):
        d.rectangle((x, 86 - h, x + 10, 85), fill=(6, 8, 14))
    for k in range(9):
        d.point((46 + (k * 23) % 60, 30 + (k * 11) % 22), fill=(200, 210, 230))
    d.rectangle((216, 52, 286, 100), fill=(20, 22, 28)); d.rectangle((220, 56, 282, 96), fill=(8, 9, 12)); d.rectangle((244, 100, 258, 108), fill=(20, 22, 28)); d.rectangle((228, 108, 274, 110), fill=(20, 22, 28))  # Fernseher, aus
    d.rectangle((20, 118, 120, 150), fill=(58, 30, 26)); d.rectangle((14, 104, 28, 150), fill=(70, 38, 32)); d.rectangle((112, 104, 126, 150), fill=(70, 38, 32)); d.rectangle((28, 100, 112, 120), fill=(70, 38, 32))  # Sofa
    d.rectangle((140, 132, 250, 138), fill=(110, 72, 40)); d.rectangle((146, 138, 152, 170), fill=(80, 52, 28)); d.rectangle((238, 138, 244, 170), fill=(80, 52, 28))  # Tisch
    for x, h in ((156, 20), (176, 30), (196, 16), (214, 26), (232, 18)):
        d.ellipse((x - 22, 132 - h - 30, x + 26, 132 - h + 18), fill=(70, 50, 24))
    for x, h in ((156, 20), (176, 30), (196, 16), (214, 26), (232, 18)):
        d.ellipse((x - 10, 132 - h - 18, x + 14, 132 - h + 6), fill=(120, 88, 34))
    for x, h in ((156, 20), (176, 30), (196, 16), (214, 26), (232, 18)):
        d.rectangle((x, 132 - h, x + 4, 131), fill=(244, 232, 200)); d.rectangle((x + 4, 132 - h, x + 4, 131), fill=(214, 200, 166))
        d.rectangle((x + 1, 132 - h - 7, x + 3, 132 - h - 2), fill=(242, 201, 76)); d.rectangle((x + 1, 132 - h - 4, x + 3, 132 - h - 2), fill=(224, 165, 43)); d.point((x + 2, 132 - h - 1), fill=(30, 32, 38))


if __name__ == "__main__":
    for n, f in [("regler", regler), ("hauptschalter", hauptschalter), ("melder", melder), ("ueberwachung", ueberwachung), ("batterie", batterie), ("kerzen", kerzen),
                 ("rig", rig), ("lueftung", lueftung), ("sirene", sirene), ("netzteil", netzteil), ("aggregat", aggregat), ("mms", mms), ("kuehlschrank", kuehlschrank),
                 ("sicherung", sicherung), ("regal", regal), ("powerbank", powerbank), ("stoertafel", stoertafel), ("lastabwurf", lastabwurf), ("abgang", abgang), ("werkbank", werkbank)]:
        K.icon(f"q-{n}", f)
    K.figure("q-monteur", (240, 140, 40), (200, 100, 30), GOLD, legs=(50, 60, 90), hair_style="cap", extra=koffer)
    K.figure("q-kommunarde", (150, 60, 60), (120, 44, 44), (110, 70, 40), legs=(90, 110, 80), shoes=(150, 110, 70), hair_style="long", extra=kerze_hand)
    hund()
    bg("bg-werk", werk)
    bg("bg-kerzen", kerzenzimmer)
