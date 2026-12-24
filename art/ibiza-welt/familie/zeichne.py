"""Ibiza-Welt, Paket „familie“: Jörg im Urlaub, Stefan (beide gezeichnet), Haltungen für die Statisten Jana und Finn, Dinge der Tasche.
Stil wie art/kraemer.py (64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur). Aufruf im Projektordner: python art/ibiza-welt/familie/zeichne.py
Echte Gesichter (Rüthers, Maita, Moshe) kommen nur aus sprites/*.png und werden hier nie gezeichnet.
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent))
import kraemer as K  # noqa: E402  Bausteine der Krämer-Figuren: figure, r, Farben, Kontur

r, SKIN, SKIN_D, INK = K.r, K.SKIN, K.SKIN_D, K.INK
kontur, WEISS, GOLD, ROT = K.finish, (250, 250, 250), (242, 201, 76), (176, 59, 43)
SAND, SAND_D, ORANGE, ORANGE_D = (232, 214, 170), (200, 180, 136), (242, 122, 34), (204, 92, 20)
K.OUT = HERE


def figur(name, *a, sitzt=False, liegt=False, **x):
    """Figur aus kraemer.figure, dazu Haltungen: sitzt = Beine nach vorn, tiefer; liegt = gedreht, Kopf links (wie figuren.js male)."""
    legs, shoes = x.get("legs", (40, 50, 70)), x.get("shoes", (30, 30, 36))
    fang = []
    K.finish = lambda im, _n: fang.append(im)
    K.figure(name, *a, **x)
    K.finish = kontur
    im = fang[0]
    if sitzt:
        d = ImageDraw.Draw(im)
        r(d, 0, 25, 31, 31, (0, 0, 0, 0))
        r(d, 10, 23, 14, 25, legs); r(d, 17, 23, 21, 25, legs); r(d, 10, 26, 13, 27, shoes); r(d, 18, 26, 21, 27, shoes)
        im = ImageChops.offset(im, 0, 3)
    if liegt:
        im = ImageChops.offset(im.rotate(90), 0, 4)
    kontur(im, name)


# ---------- Dinge in der Hand (x25 = rechts, x4 = links) ----------
def zeigefinger(d):
    r(d, 4, 12, 5, 16, SKIN); r(d, 4, 10, 5, 11, SKIN); r(d, 23, 21, 24, 22, GOLD)  # goldenes Bändchen am anderen Arm


def cocktail(d):
    zeigefinger(d); r(d, 25, 14, 28, 17, (240, 130, 90)); r(d, 26, 18, 27, 20, (220, 230, 240)); r(d, 28, 11, 28, 13, (63, 193, 176)); r(d, 25, 13, 26, 13, GOLD)


def karte(d):
    r(d, 11, 17, 20, 23, (250, 250, 245)); r(d, 11, 17, 20, 18, ROT); r(d, 13, 20, 18, 20, INK); r(d, 13, 22, 16, 22, INK); r(d, 23, 21, 24, 22, GOLD)


def handtuecher(d):
    r(d, 8, 17, 23, 23, WEISS); r(d, 8, 19, 23, 19, (206, 212, 220)); r(d, 8, 21, 23, 21, (206, 212, 220)); r(d, 10, 16, 11, 17, (150, 160, 170)); r(d, 20, 16, 21, 17, (150, 160, 170))


def schlaeger(d):
    r(d, 25, 8, 29, 14, WEISS); r(d, 26, 9, 28, 13, (206, 224, 206)); r(d, 26, 15, 27, 20, (138, 93, 54))


def zeitung(d):
    r(d, 9, 16, 22, 23, (250, 250, 245)); r(d, 15, 16, 16, 23, (200, 206, 214)); r(d, 10, 18, 13, 18, INK); r(d, 18, 18, 21, 18, INK); r(d, 10, 20, 13, 21, (150, 158, 168)); r(d, 18, 20, 20, 21, (150, 158, 168))


def stefan(d):
    """Stirnband, breite Arme, Grinsen: dieselbe Figur wie art/boss-stefan.png, klein."""
    r(d, 10, 6, 21, 6, ROT); r(d, 6, 16, 8, 18, ORANGE); r(d, 23, 16, 25, 18, ORANGE); r(d, 5, 19, 8, 23, SKIN); r(d, 23, 19, 26, 23, SKIN)
    r(d, 13, 12, 18, 13, WEISS); r(d, 13, 13, 18, 13, (206, 212, 220)); r(d, 12, 18, 14, 18, ORANGE_D); r(d, 17, 18, 19, 18, ORANGE_D)


def becher(d):
    stefan(d); r(d, 2, 16, 7, 22, WEISS); r(d, 2, 16, 7, 17, (90, 58, 30)); r(d, 4, 15, 6, 16, GOLD); r(d, 3, 11, 3, 13, (220, 226, 232)); r(d, 6, 10, 6, 12, (220, 226, 232))
    r(d, 25, 14, 28, 18, (0, 0, 0, 0)); r(d, 25, 17, 28, 19, SKIN); r(d, 27, 12, 29, 16, SKIN); r(d, 23, 20, 26, 24, (0, 0, 0, 0)); r(d, 23, 16, 25, 18, ORANGE)  # der andere Arm zeigt, was er kann


def hantel(d):
    stefan(d)
    r(d, 5, 19, 8, 24, (0, 0, 0, 0)); r(d, 23, 19, 26, 24, (0, 0, 0, 0)); r(d, 5, 5, 7, 16, SKIN); r(d, 24, 5, 26, 16, SKIN)  # Langhantel über dem Kopf
    r(d, 4, 2, 27, 3, (190, 196, 204)); r(d, 1, 1, 3, 5, (40, 46, 54)); r(d, 28, 1, 30, 5, (40, 46, 54))


def teller(d):
    stefan(d); r(d, 9, 20, 22, 22, WEISS); r(d, 11, 18, 13, 20, (255, 244, 214)); r(d, 15, 18, 17, 20, (255, 244, 214)); r(d, 19, 18, 20, 20, (255, 244, 214)); r(d, 12, 19, 12, 19, GOLD); r(d, 16, 19, 16, 19, GOLD)


# ---------- Dinge der Tasche ----------
def ding(name, *teile):
    im, d = K.new()
    for x0, y0, x1, y1, c in teile:
        r(d, x0, y0, x1, y1, c)
    kontur(im, name)


if __name__ == "__main__":
    J = dict(legs=SAND, shoes=(138, 93, 54), hair_style="side", glasses=True, collar=(63, 142, 245))
    j = (WEISS, (214, 226, 238), (120, 110, 100))
    figur("joerg", *j, extra=zeigefinger, **J)
    figur("joerg-bar", *j, extra=cocktail, **J)
    figur("joerg-karte", *j, sitzt=True, extra=karte, **J)
    figur("joerg-sitzt", *j, sitzt=True, extra=zeigefinger, **J)
    figur("joerg-liegt", *j, liegt=True, extra=zeitung, **J)
    figur("joerg-tuecher", *j, extra=handtuecher, **J)
    figur("joerg-tennis", *j, extra=schlaeger, **{**J, "legs": WEISS, "shoes": WEISS})
    S = dict(legs=(30, 30, 36), shoes=WEISS, hair_style="short")
    s = (ORANGE, ORANGE_D, (30, 26, 26))
    figur("stefan", *s, extra=becher, **S)
    figur("stefan-hantel", *s, extra=hantel, **S)
    figur("stefan-steht", *s, extra=stefan, **S)
    figur("stefan-sitzt", *s, sitzt=True, extra=teller, **S)
    figur("stefan-liegt", *s, liegt=True, extra=stefan, **S)
    figur("jana-liegt", (236, 130, 170), (200, 96, 136), (240, 214, 130), liegt=True, legs=SKIN, shoes=SKIN, hair_style="long", extra=K.phone_up)
    figur("jana-sitzt", (236, 130, 170), (200, 96, 136), (240, 214, 130), sitzt=True, legs=SKIN, shoes=WEISS, hair_style="long", extra=K.phone_up)
    figur("finn-liegt", (60, 68, 82), (40, 46, 58), (30, 40, 60), liegt=True, legs=(63, 142, 245), shoes=SKIN, hair_style="cap", extra=K.phone_down, smile=False)
    figur("finn-sitzt", (60, 68, 82), (40, 46, 58), (30, 40, 60), sitzt=True, legs=(63, 142, 245), shoes=WEISS, hair_style="cap", extra=K.phone_down, smile=False)

    BROT, KRUSTE, PAPIER, BLAU, GRUEN, BRAUN, STAHL = (236, 196, 130), (176, 120, 60), (250, 250, 245), (63, 142, 245), (60, 160, 90), (90, 58, 30), (190, 196, 204)
    ding("stulle", (6, 11, 25, 22, KRUSTE), (7, 12, 24, 15, BROT), (7, 16, 24, 17, (236, 150, 130)), (7, 18, 24, 18, (91, 181, 90)), (7, 19, 24, 21, BROT), (17, 9, 26, 13, STAHL), (18, 10, 25, 11, WEISS))
    ding("mms", (8, 8, 23, 26, BRAUN), (8, 8, 23, 10, (120, 80, 44)), (11, 13, 13, 15, ROT), (16, 12, 18, 14, GOLD), (19, 17, 21, 19, GRUEN), (12, 18, 14, 20, BLAU), (16, 21, 18, 23, ORANGE), (4, 25, 6, 27, BLAU), (25, 25, 27, 27, ROT))
    ding("lesebrille", (4, 13, 13, 20, GOLD), (6, 15, 11, 18, (206, 232, 244)), (18, 13, 27, 20, GOLD), (20, 15, 25, 18, (206, 232, 244)), (14, 14, 17, 15, GOLD))
    ding("raubkopie", (6, 5, 25, 26, (60, 68, 82)), (8, 7, 23, 24, PAPIER), (11, 10, 20, 19, STAHL), (14, 13, 17, 16, PAPIER), (10, 21, 21, 22, INK))
    ding("brause", (9, 9, 22, 26, (206, 232, 244)), (10, 14, 21, 25, (140, 210, 240)), (13, 18, 18, 21, WEISS), (12, 15, 12, 16, WEISS), (19, 16, 19, 17, WEISS), (15, 11, 15, 12, WEISS), (22, 3, 27, 8, WEISS))
    ding("wohnrecht", (6, 3, 25, 28, PAPIER), (6, 3, 25, 6, (47, 107, 79)), (9, 9, 22, 9, INK), (9, 12, 22, 12, (150, 158, 168)), (9, 14, 19, 14, (150, 158, 168)), (9, 16, 22, 16, (150, 158, 168)), (17, 19, 23, 25, ROT), (19, 21, 21, 23, GOLD), (9, 24, 14, 24, BLAU))
    ding("rechnung", (6, 6, 25, 25, (214, 190, 150)), (8, 8, 23, 23, (236, 214, 176)), (10, 10, 21, 11, BLAU), (10, 13, 18, 14, BLAU), (10, 16, 21, 17, ROT), (10, 20, 15, 21, BLAU), (19, 19, 22, 22, (190, 160, 110)))
    ding("prospekt", (5, 5, 15, 27, (120, 196, 230)), (16, 5, 26, 27, PAPIER), (5, 20, 15, 27, (242, 226, 182)), (11, 7, 14, 10, GOLD), (7, 13, 8, 21, (138, 93, 54)), (5, 12, 11, 13, GRUEN), (18, 8, 24, 9, ROT), (18, 12, 24, 12, INK), (18, 14, 22, 14, INK), (18, 20, 24, 24, GOLD))
    ding("butter", (4, 22, 27, 24, STAHL), (7, 14, 24, 21, (255, 226, 120)), (7, 14, 24, 15, (255, 240, 170)), (19, 16, 24, 21, (240, 200, 90)))
    ding("butterkaffee", (7, 11, 20, 25, WEISS), (21, 14, 24, 21, WEISS), (22, 16, 22, 19, (0, 0, 0, 0)), (8, 12, 19, 14, BRAUN), (11, 10, 16, 13, GOLD), (11, 4, 11, 7, (220, 226, 232)), (16, 3, 16, 6, (220, 226, 232)))
    ding("hemd", (8, 7, 23, 26, (242, 143, 176)), (4, 8, 8, 14, (242, 143, 176)), (23, 8, 27, 14, (242, 143, 176)), (13, 7, 18, 9, SKIN_D), (11, 12, 13, 14, GOLD), (17, 17, 19, 19, WEISS), (11, 21, 13, 23, (63, 193, 176)), (18, 11, 20, 12, (63, 193, 176)))
    ding("stirnband", (5, 12, 26, 17, ROT), (5, 13, 26, 14, (214, 90, 74)), (25, 17, 27, 23, ROT), (22, 17, 24, 21, ROT))
    ding("klammer", (6, 9, 25, 12, STAHL), (6, 9, 25, 9, WEISS), (6, 19, 25, 22, STAHL), (6, 22, 25, 22, (140, 150, 162)), (13, 13, 18, 18, (140, 150, 162)), (14, 14, 17, 17, GOLD), (22, 13, 25, 14, STAHL), (22, 17, 25, 18, STAHL), (8, 10, 10, 11, ROT))
    # Overlay am Kopf (das Gesicht bleibt frei): Stirnband über der Stirn
    im, d = K.new()
    r(d, 4, 8, 27, 10, ROT); r(d, 4, 8, 27, 8, (214, 90, 74)); r(d, 27, 10, 29, 15, ROT)
    kontur(im, "stirnband-an")
