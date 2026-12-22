"""Grafik des Ibiza-Pakets „gastro“: Gläser (g-), Essen (e-), Dinge (d-) und Bildschirm-Programm (p-). Von Hand gesetzte Pixel im Stil
von art/kraemer.py: Raster 32x32, dunkelgrüne Kontur, verdoppelt auf 64x64 (Programm: 24x32 hochkant, ohne Kontur).
Aufruf im Projektordner: python -B art/ibiza-welt/gastro/gastro.py
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
GLAS, GLAS_D, SHINE = (214, 236, 240), (150, 190, 205), (255, 255, 255)
CREAM, WOOD, WOOD_D, GOLD, RED, GREEN, GREEN_D = (244, 232, 200), (176, 120, 66), (130, 84, 44), (242, 201, 76), (200, 62, 48), (92, 158, 78), (54, 110, 60)
PLATE, PLATE_D, BREAD, BREAD_D, MEAT, MEAT_D, CHEESE = (250, 248, 240), (205, 208, 206), (222, 164, 92), (176, 116, 56), (150, 82, 52), (108, 54, 36), (250, 212, 96)
bilder = {}


def bild(f):
    bilder[f.__name__.replace("_", "-")] = f
    return f


def R(d, x0, y0, x1, y1, c):
    if x1 >= x0 and y1 >= y0:
        d.rectangle((x0, y0, x1, y1), fill=c)


def E(d, x0, y0, x1, y1, c):
    d.ellipse((x0, y0, x1, y1), fill=c)


def dunkler(c, f=0.75):
    return tuple(int(v * f) for v in c[:3])


# ---------- Gläser: Form, Farben von oben nach unten, Garnitur ----------
def trapez(d, y0, y1, a0, a1, farben, voll=3):
    """Glaskörper: links/rechts von a0 (oben) nach a1 (unten) um die Mitte 16, die Füllung beginnt voll Zeilen unter dem Rand."""
    n = y1 - y0
    for y in range(y0, y1 + 1):
        a = a0 + (a1 - a0) * (y - y0) / max(1, n)
        l, r = round(16 - a), round(15 + a)
        R(d, l, y, r, y, GLAS_D)
        if y - y0 < voll:
            R(d, l + 1, y, r - 1, y, GLAS)
        else:
            k = (y - y0 - voll) / max(1, n - voll + 1)
            c = farben[min(len(farben) - 1, int(k * len(farben)))]
            R(d, l + 1, y, r - 1, y, c)
    for y in range(y0 + 2, y1 - 1):
        a = a0 + (a1 - a0) * (y - y0) / max(1, n)
        d.point((round(16 - a) + 2, y), fill=SHINE)


def stiel(d, y0, y1, fuss=5):
    R(d, 15, y0, 16, y1, GLAS_D)
    R(d, 16 - fuss, y1, 15 + fuss, y1 + 1, GLAS)


def halm(d, x, y0, y1, c=RED):
    for y in range(y0, y1 + 1):
        d.point((x + (y1 - y) // 4, y), fill=c if (y // 2) % 2 else SHINE)
        d.point((x + 1 + (y1 - y) // 4, y), fill=c if (y // 2) % 2 else SHINE)


def scheibe(d, x, y, c=(250, 200, 60), innen=(255, 236, 150)):
    E(d, x, y, x + 7, y + 7, c)
    E(d, x + 1, y + 1, x + 6, y + 6, innen)
    d.line((x + 3, y + 1, x + 3, y + 6), fill=c); d.line((x + 1, y + 3, x + 6, y + 3), fill=c)


def schirm(d, x, y, c=(226, 92, 130)):
    for i in range(4):
        R(d, x - i * 2 + 5, y + i, x + 6 + i * 2, y + i, c if i % 2 else (250, 214, 120))
    d.line((x + 6, y + 3, x + 3, y + 12), fill=WOOD_D)


def long_(farben, **x):
    def f(d):
        if x.get("halm"):
            halm(d, 18, 2, 12)
        trapez(d, 7, 28, 6.5, 5, farben)
        if x.get("scheibe"):
            scheibe(d, 19, 4, *x["scheibe"])
        if x.get("blatt"):
            E(d, 11, 3, 16, 8, GREEN); E(d, 15, 2, 20, 8, GREEN_D)
    return f


ZITRONE, LIMETTE, ORANGE = ((250, 206, 60), (255, 240, 150)), ((110, 180, 70), (206, 236, 150)), ((240, 146, 46), (252, 200, 120))
GLAESER = {
    "g-long": long_([(250, 176, 66), (244, 150, 50)], halm=True, scheibe=ORANGE),
    "g-wasser": long_([(178, 224, 240), (150, 208, 232)], scheibe=LIMETTE),
    "g-blau": long_([(98, 200, 240), (52, 140, 226), (40, 98, 200)], halm=True, scheibe=ZITRONE),
    "g-gelb": long_([(252, 226, 90), (244, 196, 50)], halm=True),
    "g-rot": long_([(226, 74, 60), (176, 38, 46)], halm=True),
    "g-gruen": long_([(170, 214, 96), (96, 168, 70)], blatt=True),
    "g-rosa": long_([(250, 180, 200), (236, 120, 160)], halm=True, scheibe=((226, 92, 100), (250, 160, 160))),
    "g-orange": long_([(250, 160, 60), (232, 100, 40)], scheibe=ORANGE),
    "g-lila": long_([(190, 140, 220), (130, 84, 180)], blatt=True),
    "g-weiss": long_([(252, 250, 244), (232, 230, 226)], halm=True),
    "g-tomate": long_([(214, 66, 44), (190, 48, 36)], blatt=True, scheibe=LIMETTE),
    "g-schicht": long_([(98, 200, 240), (250, 226, 90), (240, 146, 46), (214, 60, 60)], halm=True),
}
for name, f in GLAESER.items():
    bilder[name] = f


@bild
def g_schirm(d):
    trapez(d, 11, 22, 9, 3, [(250, 170, 70), (236, 110, 90)], 2); stiel(d, 23, 28); schirm(d, 14, 2)


@bild
def g_sekt(d):
    trapez(d, 3, 19, 4, 2.5, [(250, 226, 140), (242, 208, 100)]); stiel(d, 20, 28, 4)
    for x, y in ((15, 8), (17, 11), (14, 13), (16, 16)):
        d.point((x, y), fill=SHINE)


@bild
def g_wein(d):
    for y in range(4, 18):
        a = 5.5 + 2 * math.sin((y - 4) / 14 * math.pi)
        a = a if y < 14 else a * (1 - (y - 13) * 0.16)
        l, r = round(16 - a), round(15 + a)
        R(d, l, y, r, y, GLAS_D); R(d, l + 1, y, r - 1, y, GLAS if y < 9 else (150, 30, 54))
    d.line((11, 7, 11, 12), fill=SHINE); stiel(d, 18, 28)


@bild
def g_martini(d):
    trapez(d, 6, 17, 11, 1, [(232, 240, 206), (214, 226, 180)], 2); stiel(d, 18, 28)
    d.line((12, 13, 22, 3), fill=WOOD_D); E(d, 12, 8, 16, 12, GREEN); d.point((14, 10), fill=RED)


@bild
def g_tumbler(d):
    trapez(d, 11, 27, 9, 8, [(214, 140, 60), (176, 100, 40)], 5); R(d, 11, 16, 16, 21, (240, 214, 170)); R(d, 17, 19, 21, 24, (230, 190, 140))


@bild
def g_gold(d):
    trapez(d, 8, 19, 9, 5, [(255, 232, 130), GOLD, (214, 160, 40)], 2); stiel(d, 20, 28, 6)
    for x, y in ((6, 4), (25, 5), (16, 3)):
        R(d, x, y - 1, x, y + 1, GOLD); R(d, x - 1, y, x + 1, y, GOLD)


@bild
def g_shot(d):
    trapez(d, 12, 27, 5, 4, [(240, 214, 120), (226, 180, 80)], 3); E(d, 20, 20, 27, 27, LIMETTE[0]); E(d, 21, 21, 26, 26, LIMETTE[1])


@bild
def g_kaffee(d):
    trapez(d, 7, 28, 6.5, 5.5, [(246, 232, 210), (150, 96, 60), (84, 50, 34)], 2); E(d, 9, 3, 22, 10, (252, 246, 232)); d.point((14, 5), fill=MEAT_D); d.point((18, 6), fill=MEAT_D)


@bild
def g_shake(d):
    halm(d, 18, 1, 10); trapez(d, 10, 24, 8, 4, [(250, 226, 180), (244, 206, 150)], 1); stiel(d, 25, 28); E(d, 8, 4, 23, 13, (252, 248, 236)); E(d, 13, 2, 17, 6, RED)


@bild
def g_slush(d):
    trapez(d, 11, 28, 8, 5, [(150, 220, 246), (90, 180, 236)], 1); E(d, 7, 4, 24, 16, (206, 240, 252))
    for x, y in ((11, 8), (17, 7), (20, 11), (14, 12)):
        R(d, x, y, x + 1, y + 1, SHINE)
    halm(d, 18, 1, 9)


@bild
def g_rauch(d):
    trapez(d, 14, 27, 8, 7, [(206, 160, 110), (170, 120, 76)], 4)
    for x, y, r in ((10, 8, 3), (16, 5, 4), (22, 9, 3), (14, 11, 2)):
        E(d, x - r, y - r, x + r, y + r, (222, 226, 224))
    d.line((20, 16, 25, 6), fill=GREEN_D)


@bild
def g_bier(d):
    trapez(d, 6, 28, 7, 5, [(246, 196, 70), (232, 160, 40)], 2); R(d, 9, 5, 22, 9, (255, 252, 240)); E(d, 8, 3, 14, 9, (255, 252, 240)); E(d, 15, 2, 23, 9, (255, 252, 240))


@bild
def g_krug(d):
    R(d, 22, 12, 27, 23, GLAS_D); R(d, 22, 15, 24, 20, (0, 0, 0, 0)); trapez(d, 7, 29, 8, 8, [(246, 196, 70), (232, 160, 40)], 1)
    for x in (11, 15, 19):
        d.line((x, 12, x, 26), fill=(214, 140, 30))
    E(d, 6, 2, 14, 10, (255, 252, 240)); E(d, 12, 2, 24, 10, (255, 252, 240)); R(d, 8, 7, 23, 10, (255, 252, 240))


@bild
def g_dose(d):
    R(d, 10, 6, 21, 27, GOLD); R(d, 11, 4, 20, 5, PLATE_D); R(d, 11, 28, 20, 28, PLATE_D); R(d, 10, 12, 21, 20, RED); R(d, 12, 6, 13, 26, (255, 236, 160)); R(d, 13, 15, 18, 17, CREAM); R(d, 14, 3, 17, 3, PLATE_D)


@bild
def g_tasse(d):
    E(d, 3, 24, 28, 30, PLATE_D); E(d, 5, 24, 26, 28, PLATE); E(d, 20, 13, 28, 22, PLATE); E(d, 22, 15, 26, 20, (0, 0, 0, 0)); R(d, 8, 13, 22, 22, PLATE); E(d, 8, 18, 22, 27, PLATE); E(d, 8, 10, 22, 16, PLATE_D); E(d, 9, 11, 21, 15, (96, 58, 38))
    for x in (12, 17):
        d.line((x, 8, x + 1, 6), fill=PLATE_D); d.line((x + 1, 5, x, 3), fill=PLATE_D)


@bild
def g_becher(d):
    halm(d, 17, 1, 8); R(d, 8, 8, 23, 10, PLATE); trapez(d, 11, 29, 7, 5, [(236, 110, 90), (250, 176, 66)], 1); R(d, 10, 17, 21, 21, CREAM)


@bild
def g_kokos(d):
    halm(d, 17, 1, 11); E(d, 5, 9, 26, 29, WOOD_D); E(d, 7, 11, 23, 27, (150, 98, 54)); E(d, 8, 8, 23, 15, CREAM); E(d, 10, 9, 21, 14, SHINE)
    for x, y in ((11, 20), (15, 23), (20, 19)):
        d.point((x, y), fill=WOOD_D)
    schirm(d, 5, 2)


@bild
def g_eimer(d):
    d.arc((6, 3, 25, 25), 180, 360, fill=PLATE_D)
    for x, c in ((10, RED), (14, (60, 140, 220)), (18, GOLD), (21, GREEN)):
        halm(d, x, 3, 12, c)
    trapez(d, 12, 29, 10, 7, [(206, 60, 60), (176, 40, 50)], 1); E(d, 6, 10, 25, 15, (160, 30, 44)); E(d, 9, 10, 14, 14, ORANGE[0]); E(d, 17, 10, 22, 14, LIMETTE[0]); R(d, 9, 20, 22, 23, CREAM)


@bild
def g_flasche(d):
    R(d, 14, 3, 17, 11, GREEN_D); R(d, 14, 3, 17, 5, GOLD); E(d, 10, 9, 21, 19, GREEN_D); R(d, 10, 14, 21, 29, GREEN_D); R(d, 11, 18, 20, 24, CREAM); R(d, 13, 20, 18, 20, RED); d.line((12, 13, 12, 16), fill=GREEN)
    for x, y in ((6, 4), (25, 3), (24, 9), (8, 9)):
        R(d, x, y - 1, x, y + 1, GOLD); R(d, x - 1, y, x + 1, y, GOLD)


# ---------- Essen: Teller von schräg oben, darauf das Gericht ----------
def teller(d):
    E(d, 1, 10, 30, 30, PLATE_D); E(d, 1, 9, 30, 28, PLATE); E(d, 5, 12, 26, 26, (236, 236, 228))


def kleckse(d, pts, c, r=1):
    for x, y in pts:
        E(d, x - r, y - r, x + r, y + r, c)


@bild
def e_teller(d):
    teller(d)
    for i, x in enumerate(range(7, 18, 2)):
        d.line((x, 22 - i % 3, x + 5, 12 + i % 2), fill=(246, 206, 90), width=2)
    E(d, 16, 14, 24, 21, (206, 138, 60)); E(d, 18, 15, 22, 18, (232, 176, 90)); E(d, 17, 20, 23, 24, RED)


@bild
def e_fruehstueck(d):
    teller(d); E(d, 6, 12, 18, 22, SHINE); E(d, 10, 14, 15, 19, (250, 190, 40)); d.line((17, 14, 25, 18), fill=MEAT, width=3); d.line((18, 14, 25, 17), fill=(236, 160, 130)); kleckse(d, [(12, 23), (16, 24), (20, 23)], (206, 90, 50), 2)


@bild
def e_suppe(d):
    E(d, 3, 11, 28, 24, PLATE_D); d.pieslice((3, 6, 28, 30), 0, 180, fill=PLATE); E(d, 4, 12, 27, 23, PLATE); E(d, 6, 13, 25, 22, (224, 120, 50)); kleckse(d, [(11, 17), (19, 16), (16, 19)], GREEN); kleckse(d, [(14, 15), (21, 19)], CREAM)
    for x in (11, 17, 22):
        d.line((x, 8, x + 1, 5), fill=PLATE_D)


@bild
def e_paella(d):
    R(d, 0, 18, 3, 20, INK); R(d, 28, 18, 31, 20, INK); E(d, 2, 9, 29, 29, (60, 60, 64)); E(d, 4, 10, 27, 26, (246, 196, 60)); kleckse(d, [(9, 15), (22, 21), (14, 23)], RED); kleckse(d, [(13, 14), (19, 24), (23, 16)], GREEN)
    d.arc((13, 14, 21, 21), 150, 20, fill=(240, 130, 90), width=2); E(d, 7, 18, 11, 21, INK)


@bild
def e_steak(d):
    teller(d); E(d, 6, 11, 21, 23, MEAT_D); E(d, 7, 11, 20, 21, MEAT); d.line((9, 17, 14, 12), fill=MEAT_D); d.line((13, 19, 18, 14), fill=MEAT_D); E(d, 16, 13, 19, 16, CREAM); kleckse(d, [(23, 17), (24, 20), (21, 22)], GREEN, 2)


@bild
def e_fisch(d):
    teller(d); E(d, 6, 13, 22, 23, (120, 160, 180)); E(d, 7, 14, 21, 20, (170, 204, 216)); d.polygon([(20, 18), (27, 12), (27, 24)], fill=(120, 160, 180)); R(d, 9, 16, 10, 17, INK); d.arc((11, 14, 16, 22), 270, 90, fill=(90, 130, 150)); E(d, 13, 21, 19, 26, ZITRONE[0]); E(d, 14, 22, 18, 25, ZITRONE[1])


@bild
def e_tapas(d):
    R(d, 2, 21, 29, 25, WOOD_D); R(d, 2, 20, 29, 23, WOOD)
    for x, c in ((3, RED), (12, GREEN), (21, (232, 150, 60))):
        E(d, x, 14, x + 8, 22, BREAD); E(d, x + 1, 12, x + 7, 18, c); d.line((x + 4, 13, x + 5, 5), fill=WOOD_D); R(d, x + 4, 4, x + 6, 5, GOLD)


@bild
def e_salat(d):
    d.pieslice((3, 6, 28, 30), 0, 180, fill=WOOD); E(d, 3, 13, 28, 22, WOOD_D)
    kleckse(d, [(9, 14), (15, 11), (21, 13), (12, 17), (19, 17), (24, 17), (7, 17)], GREEN, 4); kleckse(d, [(12, 13), (18, 15), (22, 11)], (150, 206, 96), 2); kleckse(d, [(10, 16), (20, 12)], RED, 2); R(d, 15, 16, 17, 18, CREAM)


@bild
def e_brot(d):
    E(d, 3, 12, 28, 26, BREAD_D); E(d, 3, 10, 28, 24, BREAD)
    for x in (9, 14, 19):
        d.line((x, 18, x + 3, 12), fill=CREAM, width=2)


@bild
def e_pizza(d):
    E(d, 2, 7, 29, 29, BREAD_D); E(d, 3, 7, 28, 27, BREAD); E(d, 5, 9, 26, 25, RED); E(d, 6, 10, 25, 24, CHEESE); kleckse(d, [(10, 14), (18, 13), (13, 20), (21, 19)], (196, 60, 44), 2); kleckse(d, [(15, 16), (20, 15), (10, 18)], GREEN)


@bild
def e_burger(d):
    E(d, 5, 5, 26, 20, BREAD); R(d, 5, 13, 26, 15, BREAD); kleckse(d, [(11, 9), (16, 7), (20, 10)], CREAM, 0); R(d, 4, 16, 27, 17, GREEN); R(d, 5, 18, 26, 21, MEAT_D); d.polygon([(5, 18), (26, 18), (20, 22), (15, 18)], fill=CHEESE); R(d, 5, 22, 26, 23, RED); R(d, 5, 24, 26, 28, BREAD_D)


@bild
def e_obst(d):
    E(d, 3, 18, 28, 29, PLATE_D); d.pieslice((3, 3, 24, 24), 0, 180, fill=GREEN_D); d.pieslice((5, 5, 22, 21), 0, 180, fill=(232, 74, 74)); kleckse(d, [(10, 15), (14, 17), (18, 15)], INK, 0); E(d, 19, 14, 27, 23, ORANGE[0]); kleckse(d, [(8, 23), (11, 24), (9, 26)], (120, 70, 150), 2)


@bild
def e_dessert(d):
    teller(d); d.polygon([(7, 20), (22, 13), (24, 20), (9, 26)], fill=(120, 72, 46)); d.polygon([(7, 17), (22, 10), (24, 16), (9, 22)], fill=CREAM); d.polygon([(7, 14), (21, 7), (24, 13), (9, 19)], fill=(150, 92, 58)); E(d, 14, 6, 18, 10, RED)


@bild
def e_eis(d):
    d.polygon([(9, 15), (22, 15), (16, 30), (15, 30)], fill=BREAD); d.line((11, 17, 17, 27), fill=BREAD_D); d.line((20, 17, 14, 27), fill=BREAD_D); E(d, 6, 7, 16, 17, (250, 180, 196)); E(d, 14, 7, 25, 17, CREAM); E(d, 10, 1, 21, 12, (150, 206, 170)); d.point((13, 4), fill=SHINE); d.point((9, 10), fill=SHINE)


@bild
def e_pasta(d):
    teller(d)
    for i in range(5):
        d.arc((6 + i, 9 + i, 25 - i, 24 - i), 0, 360, fill=(248, 214, 110) if i % 2 else (226, 180, 76))
    E(d, 11, 11, 20, 18, RED); kleckse(d, [(14, 12), (18, 14)], MEAT); d.line((21, 8, 19, 12), fill=GREEN, width=2)


@bild
def e_taco(d):
    for dx in (8, 0):
        d.pieslice((3 + dx, 8, 23 + dx, 30), 180, 360, fill=(246, 200, 90)); kleckse(d, [(7 + dx, 9), (12 + dx, 7), (17 + dx, 8)], GREEN, 2); kleckse(d, [(10 + dx, 8), (15 + dx, 7)], RED, 1); d.pieslice((5 + dx, 11, 21 + dx, 29), 180, 360, fill=(232, 176, 66))
    R(d, 2, 19, 30, 21, PLATE); R(d, 4, 22, 28, 23, PLATE_D)


@bild
def e_nachos(d):
    teller(d)
    for x, y in ((6, 20), (12, 21), (18, 20), (9, 14), (15, 13), (12, 8)):
        d.polygon([(x, y + 4), (x + 8, y + 4), (x + 4, y - 3)], fill=(240, 180, 60)); d.line((x + 1, y + 4, x + 4, y - 2), fill=BREAD_D)
    kleckse(d, [(14, 13), (19, 18), (11, 19)], CHEESE, 2); kleckse(d, [(16, 10), (22, 20)], RED); kleckse(d, [(12, 16)], GREEN)


@bild
def e_dip(d):
    d.pieslice((5, 6, 26, 30), 0, 180, fill=(110, 110, 112)); E(d, 5, 12, 26, 22, (84, 84, 88)); E(d, 7, 13, 24, 21, (150, 194, 84)); kleckse(d, [(12, 16), (18, 18)], RED); d.polygon([(17, 15), (27, 9), (24, 3)], fill=(240, 180, 60))


@bild
def e_fajita(d):
    R(d, 26, 17, 31, 20, WOOD); E(d, 2, 10, 27, 28, (50, 50, 54)); E(d, 4, 12, 25, 25, (76, 76, 80))
    for y, c in ((15, RED), (18, GREEN), (21, GOLD)):
        d.line((7, y, 21, y - 2), fill=c, width=2)
    d.line((8, 17, 20, 16), fill=MEAT, width=2); d.line((9, 23, 19, 22), fill=MEAT, width=2)
    for x in (9, 15, 21):
        d.line((x, 8, x + 1, 5), fill=PLATE_D); d.line((x + 1, 4, x, 2), fill=PLATE_D)


@bild
def e_fluegel(d):
    teller(d)
    for x, y in ((6, 13), (14, 11), (11, 18)):
        E(d, x, y, x + 9, y + 6, (206, 84, 36)); E(d, x + 1, y, x + 6, y + 3, (236, 130, 60)); R(d, x + 9, y + 3, x + 11, y + 4, CREAM)
    E(d, 21, 17, 26, 22, SHINE)


@bild
def e_gross(d):
    teller(d); E(d, 13, 16, 18, 21, GREEN); d.point((14, 17), fill=(190, 230, 140)); kleckse(d, [(21, 15), (23, 18), (22, 21)], (120, 40, 60), 0); d.line((8, 14, 11, 13), fill=GOLD)


@bild
def e_hummer(d):
    teller(d); E(d, 11, 13, 21, 26, RED); d.line((13, 17, 19, 17), fill=dunkler(RED)); d.line((13, 20, 19, 20), fill=dunkler(RED)); d.line((13, 23, 19, 23), fill=dunkler(RED)); d.line((12, 15, 7, 10), fill=RED, width=2); d.line((20, 15, 25, 10), fill=RED, width=2); E(d, 3, 4, 10, 12, RED); E(d, 22, 4, 29, 12, RED); R(d, 6, 4, 7, 7, PLATE); R(d, 25, 4, 26, 7, PLATE); d.line((14, 13, 12, 7), fill=RED); d.line((18, 13, 20, 7), fill=RED); R(d, 13, 14, 14, 15, INK); R(d, 18, 14, 19, 15, INK)


@bild
def e_auster(d):
    teller(d)
    for x, y in ((5, 13), (14, 11), (10, 19), (19, 18)):
        E(d, x, y, x + 8, y + 6, (120, 130, 136)); E(d, x + 1, y + 1, x + 7, y + 5, (230, 226, 220)); E(d, x + 3, y + 2, x + 5, y + 4, SHINE)
    E(d, 22, 12, 26, 16, ZITRONE[0])


@bild
def e_sushi(d):
    R(d, 2, 23, 29, 26, WOOD_D); R(d, 2, 21, 29, 23, WOOD)
    for x in (3, 12):
        E(d, x, 13, x + 7, 22, INK); E(d, x + 1, 13, x + 6, 20, SHINE); R(d, x + 3, 15, x + 4, 17, (240, 120, 90))
    R(d, 21, 16, 28, 21, SHINE); E(d, 20, 12, 29, 18, (244, 130, 90)); d.line((23, 13, 22, 16), fill=CREAM); d.line((26, 13, 25, 16), fill=CREAM); d.line((4, 9, 27, 4), fill=WOOD_D); d.line((4, 11, 28, 7), fill=WOOD_D)


@bild
def e_toast(d):
    teller(d); R(d, 7, 12, 23, 22, BREAD_D); R(d, 7, 10, 23, 20, BREAD); R(d, 9, 11, 21, 18, (150, 194, 84)); E(d, 12, 11, 18, 17, SHINE); E(d, 14, 13, 16, 15, (250, 190, 40)); R(d, 15, 2, 15, 11, WOOD_D); d.polygon([(16, 2), (22, 4), (16, 6)], fill=RED)


@bild
def e_bowl(d):
    d.pieslice((2, 5, 29, 30), 0, 180, fill=(63, 193, 176)); E(d, 2, 12, 29, 23, (40, 140, 130)); E(d, 4, 12, 27, 22, (120, 70, 130)); d.pieslice((4, 12, 27, 22), 180, 260, fill=(240, 146, 46)); d.pieslice((4, 12, 27, 22), 260, 330, fill=GREEN); kleckse(d, [(17, 19), (20, 18), (22, 20)], RED); kleckse(d, [(9, 19), (12, 20)], CREAM)


# ---------- Dinge ----------
@bild
def d_teller(d):
    teller(d); kleckse(d, [(11, 17), (15, 20)], RED, 3); kleckse(d, [(19, 16), (21, 20)], GREEN, 2); E(d, 12, 12, 18, 17, (246, 206, 90))


@bild
def d_doggybag(d):
    c, h = (196, 204, 210), (238, 242, 246)
    E(d, 7, 16, 27, 28, c); d.polygon([(16, 18), (29, 10), (25, 22)], fill=c); d.line((10, 20, 8, 12), fill=c, width=4); d.line((8, 12, 12, 7), fill=c, width=3); E(d, 9, 4, 15, 9, c); R(d, 6, 7, 9, 8, GOLD); R(d, 12, 6, 12, 6, INK)
    d.line((11, 21, 18, 19), fill=h); d.line((14, 25, 22, 22), fill=h); d.line((20, 18, 26, 13), fill=h)


@bild
def d_leihhose(d):
    c = (138, 106, 62)
    R(d, 6, 4, 25, 8, dunkler(c)); R(d, 6, 8, 25, 14, c); R(d, 6, 14, 14, 29, c); R(d, 17, 14, 25, 29, c); d.line((15, 9, 15, 15), fill=dunkler(c)); R(d, 14, 5, 17, 6, CREAM); R(d, 7, 20, 11, 24, (176, 60, 50)); d.line((12, 5, 10, 11), fill=CREAM); d.line((18, 5, 20, 11), fill=CREAM)


def schirmchen(d, x, y):
    for i in range(7):
        R(d, x - i, y + i, x + 1 + i, y + i, (226, 92, 130) if (i // 2) % 2 else (250, 214, 120))
    d.line((x, y + 6, x, y + 19), fill=WOOD_D)


@bild
def d_schirmchen_icon(d):
    schirmchen(d, 15, 5)


@bild
def d_schirmchen(d):  # liegt als Overlay über dem Gesicht (40 px um den Kopf): nur rechts oben am Ohr, die Mitte bleibt frei
    for i in range(5):
        R(d, 25 - i, 3 + i, 26 + i, 3 + i, (226, 92, 130) if i % 2 else (250, 214, 120))
    d.line((25, 7, 23, 13), fill=WOOD_D)


@bild
def d_bastelband(d):
    d.arc((4, 9, 27, 26), 0, 360, fill=GOLD, width=5); d.arc((4, 9, 27, 26), 200, 260, fill=(255, 240, 170), width=2); R(d, 13, 21, 19, 27, CREAM)
    for x, y in ((7, 6), (24, 6), (28, 24), (3, 24)):
        R(d, x, y - 1, x, y + 1, GOLD); R(d, x - 1, y, x + 1, y, GOLD)


@bild
def d_tippzettel(d):
    R(d, 7, 4, 24, 28, CREAM); R(d, 7, 4, 24, 8, GREEN)
    for y, k in ((12, 0), (17, 1), (22, 0)):
        R(d, 10, y, 13, y + 3, PLATE_D); R(d, 15, y + 1, 21, y + 2, (150, 150, 140))
        if k:
            d.line((9, y, 14, y + 4), fill=RED, width=2); d.line((14, y, 9, y + 4), fill=RED, width=2)


@bild
def d_beleg(d):
    R(d, 9, 1, 22, 24, SHINE); R(d, 11, 24, 24, 29, SHINE); d.line((9, 24, 22, 24), fill=PLATE_D)
    for y in range(4, 22, 3):
        R(d, 11, y, 15, y, (120, 120, 120)); R(d, 18, y, 20, y, RED if y > 17 else (120, 120, 120))
    R(d, 13, 26, 21, 27, RED)


@bild
def d_goldgabel(d):
    for x in (11, 15, 19):
        R(d, x, 3, x + 1, 11, GOLD)
    R(d, 11, 11, 20, 14, GOLD); R(d, 14, 15, 17, 29, GOLD); R(d, 14, 15, 14, 28, (255, 240, 170)); R(d, 11, 4, 11, 11, (255, 240, 170))


# ---------- Bildschirm-Programm (24x32 hochkant wie die Fernseher an der Wand des Xtra Time) ----------
def programm(f):
    im = Image.new("RGBA", (24, 32), (16, 21, 26, 255)); f(ImageDraw.Draw(im)); return im


def p_tor(d):
    R(d, 0, 0, 23, 31, (60, 160, 80)); R(d, 3, 6, 20, 7, SHINE); R(d, 3, 6, 4, 22, SHINE); R(d, 19, 6, 20, 22, SHINE)
    for x in (8, 12, 16):
        d.line((x, 8, x, 22), fill=(150, 210, 160))
    for y in (11, 15, 19):
        d.line((5, y, 18, y), fill=(150, 210, 160))
    E(d, 8, 11, 15, 18, SHINE); R(d, 11, 13, 12, 15, INK); R(d, 0, 25, 23, 31, RED); R(d, 4, 28, 19, 28, SHINE)


def p_darts(d):
    R(d, 0, 0, 23, 31, (60, 30, 44)); E(d, 1, 5, 22, 26, INK)
    for i, c in enumerate((RED, CREAM, GREEN, CREAM, RED)):
        E(d, 2 + i * 2, 6 + i * 2, 21 - i * 2, 25 - i * 2, c)
    d.line((20, 2, 12, 15), fill=GOLD, width=2); d.line((23, 8, 14, 15), fill=(80, 160, 240), width=2); R(d, 3, 28, 20, 29, SHINE)


def p_quiz(d):
    R(d, 0, 0, 23, 31, (44, 70, 140)); R(d, 2, 2, 21, 10, CREAM); R(d, 4, 4, 17, 5, INK); R(d, 4, 7, 12, 8, INK)
    for i, c in enumerate((RED, GREEN, GOLD, (80, 160, 240))):
        R(d, 2, 12 + i * 5, 21, 15 + i * 5, c); R(d, 4, 13 + i * 5, 12 - i, 14 + i * 5, SHINE)


def p_rennen(d):
    R(d, 0, 0, 23, 31, GREEN); R(d, 4, 0, 19, 31, (90, 90, 96))
    for y in range(0, 32, 8):
        R(d, 11, y, 12, y + 3, SHINE); R(d, 3, y, 4, y + 3, RED); R(d, 3, y + 4, 4, y + 7, SHINE); R(d, 19, y, 20, y + 3, RED); R(d, 19, y + 4, 20, y + 7, SHINE)
    for x, y, c in ((6, 4, RED), (14, 17, (80, 160, 240))):
        R(d, x, y, x + 3, y + 9, c); R(d, x + 1, y + 3, x + 2, y + 5, INK); R(d, x - 1, y + 1, x - 1, y + 2, INK); R(d, x + 4, y + 1, x + 4, y + 2, INK); R(d, x - 1, y + 7, x - 1, y + 8, INK); R(d, x + 4, y + 7, x + 4, y + 8, INK)


def p_boxen(d):
    R(d, 0, 0, 23, 31, (30, 34, 50)); R(d, 0, 24, 23, 31, (200, 206, 214))
    for y in (8, 14, 20):
        d.line((0, y, 23, y), fill=RED if y == 14 else SHINE)
    H = (242, 200, 160)
    for x, c, s in ((3, RED, 1), (16, (80, 140, 240), -1)):
        E(d, x, 5, x + 4, 10, H); R(d, x, 11, x + 4, 18, H); R(d, x, 19, x + 4, 22, c); R(d, x, 23, x + 1, 28, H); R(d, x + 3, 23, x + 4, 28, H); X = x + 2 + s * 5; d.line((x + 2, 13, X, 11), fill=H, width=2); E(d, X - 1, 9, X + 2, 12, c)


def p_golf(d):
    R(d, 0, 0, 23, 31, (150, 210, 240)); E(d, -12, 15, 34, 52, (100, 190, 100)); E(d, 6, 20, 20, 26, (140, 214, 130)); R(d, 14, 6, 14, 23, SHINE); d.polygon([(15, 6), (21, 8), (15, 11)], fill=RED); R(d, 7, 25, 8, 26, SHINE)


def p_tabelle(d):
    R(d, 0, 0, 23, 31, (20, 40, 60)); R(d, 0, 0, 23, 4, GOLD)
    for i, y in enumerate(range(7, 31, 4)):
        R(d, 2, y, 3, y + 1, SHINE); R(d, 6, y, 15 - i, y + 1, (150, 190, 210)); R(d, 19, y, 21, y + 1, GREEN if i < 3 else RED)


for f in (p_tor, p_darts, p_quiz, p_rennen, p_boxen, p_golf, p_tabelle):
    programm(f).save(OUT / f"{f.__name__.replace('_', '-')}.png")
for name, f in bilder.items():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0)); f(ImageDraw.Draw(im))
    edge = im.split()[3].point(lambda v: 255 if v else 0).filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.paste(INK, (0, 0), edge); out.alpha_composite(im)
    out.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png")
print(len(bilder) + 7, "Bilder")
