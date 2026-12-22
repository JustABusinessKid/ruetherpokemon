"""Hagener Summer Splash, Agent A: Figuren, Gegenstände und Kulissen der sieben Missionen (js/jahr/m07-splash/a/*.js).
Von Hand als Pillow-Pixelart im Stil der q-*.png: 64x64, Kunst-Pixel in 2er-Schritten, dunkelgrüne Kontur. Kulissen 320x180, x4.
Keine Fotos, keine Schrift, keine Logos. Aufruf im Projektordner: python art/jahr/m07-splash/a/splash_a.py [name ...]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
SKIN, SKIN_D, BLUSH = (242, 200, 160), (214, 160, 120), (236, 150, 130)
RED, RED_D, GREEN, GREEN_L = (176, 59, 43), (138, 47, 42), (47, 107, 79), (106, 168, 69)
BLUE, BLUE_D, WATER, WATER_L, FOAM = (63, 142, 245), (42, 100, 190), (58, 127, 178), (124, 196, 242), (217, 241, 255)
TEAL, GOLD, AMBER, CREAM, WHITE = (63, 193, 176), (242, 201, 76), (224, 165, 43), (244, 232, 200), (250, 250, 250)
GREY, GREY_D, DARK = (154, 163, 171), (95, 103, 111), (40, 44, 52)
WOOD, WOOD_D, ORANGE, PINK = (176, 130, 80), (125, 85, 48), (232, 120, 50), (236, 130, 170)


def new():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def finish(im, name):
    """Kontur um alles Deckende, dann x2."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    edge = a.filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), edge)
    out.alpha_composite(im)
    out.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png")


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def drops(d, pts, c=WATER_L):
    for x, y in pts:
        r(d, x, y, x, y + 1, c)


def person(d, coat, coat_d, hair, legs=(50, 60, 90), shoes=DARK, style="short", dy=0, bare_legs=False):
    """Stehende Figur von vorn (Maße wie art/kraemer.py), dy verschiebt nach unten (im Boot sitzend)."""
    y = dy
    lg = SKIN if bare_legs else legs
    r(d, 12, 24 + y, 14, 27 + y, lg); r(d, 17, 24 + y, 19, 27 + y, lg)
    if bare_legs:
        r(d, 12, 24 + y, 14, 25 + y, legs); r(d, 17, 24 + y, 19, 25 + y, legs)
    r(d, 11, 28 + y, 14, 29 + y, shoes); r(d, 17, 28 + y, 20, 29 + y, shoes)
    r(d, 9, 15 + y, 22, 24 + y, coat); r(d, 7, 16 + y, 8, 22 + y, coat); r(d, 23, 16 + y, 24, 22 + y, coat)
    r(d, 9, 23 + y, 22, 24 + y, coat_d)
    r(d, 7, 23 + y, 8, 24 + y, SKIN); r(d, 23, 23 + y, 24, 24 + y, SKIN)
    r(d, 11, 5 + y, 20, 14 + y, SKIN); r(d, 10, 7 + y, 21, 12 + y, SKIN)
    r(d, 13, 9 + y, 13, 10 + y, INK); r(d, 18, 9 + y, 18, 10 + y, INK)
    r(d, 11, 11 + y, 12, 11 + y, BLUSH); r(d, 19, 11 + y, 20, 11 + y, BLUSH)
    r(d, 14, 12 + y, 17, 12 + y, (150, 60, 50))
    if style == "short":
        r(d, 11, 3 + y, 20, 6 + y, hair); r(d, 10, 5 + y, 11, 8 + y, hair); r(d, 20, 5 + y, 21, 8 + y, hair)
    elif style == "bald":
        r(d, 10, 7 + y, 11, 9 + y, hair); r(d, 20, 7 + y, 21, 9 + y, hair)
    elif style == "cap":
        r(d, 10, 3 + y, 21, 6 + y, hair); r(d, 8, 6 + y, 14, 7 + y, hair)
    elif style == "badekappe":
        r(d, 10, 3 + y, 21, 7 + y, hair); r(d, 11, 2 + y, 20, 3 + y, hair)


# ---------------------------------------------------------------- Figuren
def q_nachbar():
    im, d = new()
    person(d, (238, 238, 230), (205, 205, 196), GREY, legs=(70, 90, 120), shoes=WOOD, style="bald", bare_legs=True)
    r(d, 13, 12, 18, 12, (110, 80, 60)); r(d, 14, 13, 17, 13, (150, 60, 50))   # Schnurrbart
    r(d, 12, 16, 13, 22, (205, 205, 196)); r(d, 18, 16, 19, 22, (205, 205, 196))  # Feinripp-Träger
    r(d, 25, 20, 27, 21, GOLD); r(d, 27, 22, 28, 25, GREY)                    # Autoschlüssel
    r(d, 3, 18, 6, 24, BLUE); r(d, 3, 17, 6, 17, WHITE); r(d, 4, 15, 5, 16, GREY)  # Eimer mit Schwamm
    finish(im, "q-nachbar")


def q_wasserkid():
    im, d = new()
    r(d, 12, 23, 14, 27, SKIN); r(d, 17, 23, 19, 27, SKIN); r(d, 12, 22, 19, 23, (60, 70, 100))
    r(d, 11, 28, 14, 29, TEAL); r(d, 17, 28, 20, 29, TEAL)
    r(d, 10, 15, 21, 22, GOLD); r(d, 10, 18, 21, 19, RED)                    # Ringelshirt
    r(d, 8, 16, 9, 20, GOLD); r(d, 22, 16, 23, 18, GOLD)
    r(d, 11, 6, 20, 14, SKIN); r(d, 10, 8, 21, 12, SKIN)
    r(d, 13, 10, 13, 11, INK); r(d, 18, 10, 18, 11, INK); r(d, 14, 13, 17, 13, WHITE)   # Zahnlücken-Grinsen
    r(d, 10, 4, 21, 7, RED); r(d, 17, 7, 24, 8, RED)                         # Kappe, Schirm zur Seite
    r(d, 22, 17, 29, 19, GREEN_L); r(d, 23, 20, 24, 22, GREEN_L); r(d, 25, 15, 27, 16, ORANGE); r(d, 29, 18, 30, 18, ORANGE)  # Wasserpistole
    r(d, 22, 19, 23, 20, SKIN)
    drops(d, [(31, 16), (30, 21)])
    finish(im, "q-wasserkid")


def swan(d, ox=0, oy=0):
    r(d, 8 + ox, 16 + oy, 23 + ox, 23 + oy, WHITE); r(d, 6 + ox, 18 + oy, 25 + ox, 22 + oy, WHITE)
    r(d, 4 + ox, 15 + oy, 8 + ox, 18 + oy, WHITE); r(d, 10 + ox, 19 + oy, 20 + ox, 20 + oy, (225, 228, 232))   # Flügel
    r(d, 21 + ox, 6 + oy, 23 + ox, 17 + oy, WHITE); r(d, 22 + ox, 4 + oy, 26 + ox, 8 + oy, WHITE)             # Hals, Kopf
    r(d, 27 + ox, 6 + oy, 29 + ox, 7 + oy, ORANGE); r(d, 26 + ox, 5 + oy, 26 + ox, 6 + oy, DARK); r(d, 24 + ox, 5 + oy, 24 + ox, 5 + oy, INK)


def q_schwan():
    im, d = new()
    r(d, 3, 23, 28, 25, WATER); r(d, 5, 26, 26, 26, WATER_L); r(d, 9, 24, 14, 24, WATER_L)
    swan(d)
    finish(im, "q-schwan")


def q_dlrg():
    im, d = new()
    person(d, RED, RED_D, (224, 190, 110), legs=GOLD, shoes=CREAM, style="cap", bare_legs=True)
    r(d, 10, 3, 21, 6, RED); r(d, 8, 6, 14, 7, RED_D)
    r(d, 12, 18, 19, 19, GOLD)                                               # gelber Bruststreifen
    r(d, 15, 14, 16, 16, GREY); r(d, 15, 17, 16, 17, GOLD)                   # Pfeife am Band
    r(d, 25, 12, 28, 23, ORANGE); r(d, 25, 16, 28, 17, WHITE); r(d, 26, 10, 27, 11, WHITE)   # Rettungsboje
    finish(im, "q-dlrg")


def q_kursler():
    im, d = new()
    person(d, BLUE, BLUE_D, PINK, legs=BLUE_D, shoes=TEAL, style="badekappe", bare_legs=True)
    r(d, 9, 15, 10, 17, SKIN); r(d, 21, 15, 22, 17, SKIN); r(d, 7, 16, 8, 22, SKIN); r(d, 23, 16, 24, 22, SKIN)   # Badeanzug: Arme frei
    r(d, 4, 19, 27, 21, GOLD); r(d, 4, 15, 6, 19, GOLD); r(d, 25, 15, 27, 19, GOLD); r(d, 5, 20, 26, 20, AMBER)   # Schwimmnudel
    r(d, 12, 8, 14, 8, INK); r(d, 17, 8, 19, 8, INK); r(d, 15, 9, 16, 9, INK)                                      # Schwimmbrille
    finish(im, "q-kursler")


def q_stefan_boot():
    im, d = new()
    r(d, 2, 26, 29, 28, WATER); r(d, 4, 29, 27, 29, WATER_L)
    r(d, 3, 19, 26, 26, WHITE); r(d, 5, 27, 24, 27, (225, 228, 232)); r(d, 3, 19, 26, 20, (225, 228, 232))   # Rumpf
    r(d, 25, 8, 27, 20, WHITE); r(d, 26, 6, 30, 10, WHITE); r(d, 30, 8, 31, 9, ORANGE); r(d, 28, 7, 28, 7, INK)  # Schwanenhals
    r(d, 9, 12, 20, 19, ORANGE); r(d, 7, 13, 8, 18, ORANGE); r(d, 21, 13, 22, 17, ORANGE)                    # Funktionsshirt
    r(d, 10, 3, 19, 11, SKIN); r(d, 9, 5, 20, 9, SKIN)
    r(d, 12, 7, 12, 8, INK); r(d, 17, 7, 17, 8, INK); r(d, 13, 10, 16, 10, (150, 60, 50))
    r(d, 10, 1, 19, 3, (110, 80, 60)); r(d, 9, 4, 20, 4, RED)                                               # Haare, rotes Stirnband
    r(d, 22, 14, 24, 18, WHITE); r(d, 22, 13, 24, 13, GREY_D); r(d, 23, 10, 23, 11, GREY)                   # Kaffeebecher mit Dampf
    r(d, 7, 19, 8, 19, SKIN)
    finish(im, "q-stefan-boot")


def q_dlrg_boot():
    im, d = new()
    r(d, 2, 26, 29, 28, WATER); r(d, 4, 29, 27, 29, WATER_L)
    r(d, 3, 19, 28, 25, RED); r(d, 5, 26, 26, 26, RED_D); r(d, 3, 21, 28, 22, GOLD); r(d, 27, 17, 29, 20, RED)   # Schlauchboot
    r(d, 11, 11, 20, 19, RED); r(d, 9, 12, 10, 17, RED); r(d, 21, 12, 22, 17, RED); r(d, 12, 14, 19, 15, GOLD)
    r(d, 11, 3, 20, 10, SKIN); r(d, 13, 6, 13, 7, INK); r(d, 18, 6, 18, 7, INK); r(d, 14, 9, 17, 9, (150, 60, 50))
    r(d, 10, 1, 21, 3, RED); r(d, 8, 3, 14, 4, RED_D)
    r(d, 5, 5, 5, 19, GREY); r(d, 6, 5, 9, 8, GOLD); r(d, 6, 6, 9, 7, RED)                                   # Wimpel
    finish(im, "q-dlrg-boot")


# ---------------------------------------------------------------- Gegenstände: Die Rutsche
def q_anker():
    im, d = new()
    r(d, 4, 22, 27, 27, BLUE); r(d, 4, 22, 27, 23, WATER_L); r(d, 4, 26, 27, 27, GOLD)        # Planenrand
    r(d, 14, 8, 17, 22, GREY); r(d, 12, 6, 19, 8, GREY); r(d, 15, 10, 16, 20, WHITE)           # Hering
    r(d, 8, 14, 23, 16, ORANGE); r(d, 8, 14, 9, 22, ORANGE); r(d, 22, 14, 23, 22, ORANGE)      # Spanngurt
    r(d, 14, 13, 17, 17, GREY_D); r(d, 15, 14, 16, 16, GOLD)                                   # Ratsche
    finish(im, "q-anker")


def q_hering():
    im, d = new()
    for k, x in enumerate((7, 13, 19)):
        r(d, x, 6 + k, x + 2, 25, GREY); r(d, x - 1, 5 + k, x + 4, 7 + k, GREY); r(d, x + 1, 9 + k, x + 1, 22, WHITE); r(d, x, 26, x + 1, 27, GREY_D)
    r(d, 4, 14, 27, 17, ORANGE); r(d, 24, 12, 28, 19, GREY_D); r(d, 25, 14, 27, 17, GOLD)      # Gurt mit Ratsche
    finish(im, "q-hering")


def q_halteverbot():
    im, d = new()
    r(d, 15, 16, 16, 29, GREY); r(d, 12, 29, 19, 30, GREY_D)
    r(d, 9, 3, 22, 16, RED); r(d, 7, 5, 24, 14, RED); r(d, 10, 5, 21, 14, BLUE); r(d, 9, 6, 22, 13, BLUE)
    for k in range(10):                                                                        # rotes Kreuz
        r(d, 11 + k, 5 + k, 12 + k, 5 + k, RED); r(d, 20 - k, 5 + k, 21 - k, 5 + k, RED)
    finish(im, "q-halteverbot")


def q_laterne():
    im, d = new()
    r(d, 15, 9, 16, 28, GREY_D); r(d, 12, 28, 19, 30, GREY_D); r(d, 15, 12, 15, 26, GREY)
    r(d, 10, 3, 21, 9, DARK); r(d, 11, 5, 20, 8, GOLD); r(d, 12, 5, 14, 6, WHITE); r(d, 12, 1, 19, 3, DARK)
    r(d, 17, 16, 20, 19, CREAM); r(d, 18, 17, 19, 18, RED)                                     # Zettel am Mast
    finish(im, "q-laterne")


def q_zwerg():
    im, d = new()
    r(d, 11, 21, 20, 28, BLUE); r(d, 10, 28, 14, 29, DARK); r(d, 17, 28, 21, 29, DARK); r(d, 11, 24, 20, 24, DARK)
    r(d, 11, 13, 20, 20, SKIN); r(d, 13, 15, 13, 16, INK); r(d, 18, 15, 18, 16, INK); r(d, 15, 17, 16, 17, BLUSH)
    r(d, 11, 18, 20, 23, WHITE); r(d, 13, 24, 18, 25, WHITE)                                   # Bart
    r(d, 10, 10, 21, 13, RED); r(d, 12, 6, 19, 10, RED); r(d, 14, 3, 17, 6, RED); r(d, 15, 1, 16, 3, RED)   # Zipfelmütze
    r(d, 22, 14, 23, 27, WOOD); r(d, 21, 12, 26, 14, GREY)                                     # Schaufel
    finish(im, "q-zwerg")


# ---------------------------------------------------------------- Wasserpistolen-Sale
def pistole(d, ox, oy, c=GREEN_L):
    r(d, ox, oy + 3, ox + 15, oy + 7, c); r(d, ox + 2, oy + 8, ox + 5, oy + 13, c); r(d, ox + 16, oy + 4, ox + 18, oy + 6, ORANGE)
    r(d, ox + 6, oy, ox + 11, oy + 3, ORANGE); r(d, ox + 7, oy + 1, ox + 10, oy + 2, WATER_L); r(d, ox + 6, oy + 8, ox + 8, oy + 10, ORANGE)


def q_wasserpistole():
    im, d = new()
    r(d, 5, 22, 26, 29, WOOD); r(d, 5, 22, 26, 23, WOOD_D); r(d, 7, 25, 24, 27, CREAM)         # Aufsteller
    pistole(d, 4, 3); pistole(d, 9, 10, TEAL)
    drops(d, [(25, 5), (28, 8), (30, 13)])
    finish(im, "q-wasserpistole")


def q_karton():
    im, d = new()
    r(d, 4, 12, 27, 28, WOOD); r(d, 4, 12, 27, 14, WOOD_D); r(d, 15, 12, 16, 28, CREAM); r(d, 4, 20, 27, 20, WOOD_D)
    r(d, 4, 8, 13, 12, WOOD); r(d, 18, 8, 27, 12, WOOD); r(d, 4, 8, 13, 8, CREAM); r(d, 18, 8, 27, 8, CREAM)   # offene Klappen
    r(d, 8, 5, 20, 8, GREEN_L); r(d, 21, 6, 22, 7, ORANGE); r(d, 11, 3, 15, 5, ORANGE); r(d, 20, 9, 24, 11, TEAL)   # Pistolen schauen raus
    r(d, 7, 22, 12, 26, GREEN_L); r(d, 13, 23, 13, 24, ORANGE)                                 # Aufdruck: kleine Pistole
    finish(im, "q-karton")


# ---------------------------------------------------------------- Nicht nass werden
def kid(d, ox, oy, shirt, cap):
    r(d, ox + 1, oy + 12, ox + 2, oy + 15, SKIN); r(d, ox + 5, oy + 12, ox + 6, oy + 15, SKIN); r(d, ox, oy + 16, ox + 2, oy + 16, DARK); r(d, ox + 5, oy + 16, ox + 7, oy + 16, DARK)
    r(d, ox, oy + 7, ox + 7, oy + 12, shirt)
    r(d, ox + 1, oy + 1, ox + 6, oy + 6, SKIN); r(d, ox + 2, oy + 3, ox + 2, oy + 4, INK); r(d, ox + 5, oy + 3, ox + 5, oy + 4, INK)
    r(d, ox, oy - 1, ox + 7, oy + 1, cap)


def q_bande():
    im, d = new()
    kid(d, 2, 9, RED, BLUE); kid(d, 21, 9, GOLD, GREEN_L); kid(d, 11, 4, BLUE, RED)
    r(d, 8, 18, 14, 19, GREEN_L); r(d, 15, 18, 15, 18, ORANGE); r(d, 27, 18, 31, 19, TEAL); r(d, 17, 13, 23, 14, ORANGE)   # Wasserpistolen
    drops(d, [(16, 16), (30, 15), (25, 11), (8, 14)])
    r(d, 13, 24, 19, 29, BLUE); r(d, 13, 24, 19, 24, WHITE); r(d, 14, 22, 18, 23, GREY)        # Wassereimer zum Nachladen
    finish(im, "q-bande")


def q_sprenger():
    im, d = new()
    r(d, 13, 22, 18, 27, GREY_D); r(d, 9, 27, 22, 28, GREEN); r(d, 15, 17, 16, 22, GREY); r(d, 12, 15, 19, 17, GOLD)
    for k in range(5):
        drops(d, [(14 - k * 2, 12 - k), (17 + k * 2, 12 - k)]); drops(d, [(13 - k * 2, 16 - k), (18 + k * 2, 16 - k)], FOAM)
    r(d, 2, 29, 9, 29, GREEN_L)                                                               # Schlauch
    finish(im, "q-sprenger")


def q_haltestelle():
    im, d = new()
    r(d, 2, 4, 29, 7, GREY_D); r(d, 2, 4, 29, 4, GREY); r(d, 4, 8, 5, 28, GREY_D); r(d, 26, 8, 27, 28, GREY_D)
    r(d, 6, 8, 25, 20, (170, 215, 235)); r(d, 6, 8, 25, 8, WATER_L); r(d, 8, 10, 10, 18, FOAM)   # Glasrückwand
    r(d, 7, 22, 24, 24, WOOD); r(d, 9, 25, 10, 28, GREY_D); r(d, 21, 25, 22, 28, GREY_D)       # Bank
    r(d, 13, 0, 18, 4, GOLD); r(d, 14, 1, 17, 3, GREEN)                                        # Haltestellenschild
    finish(im, "q-haltestelle")


def q_eiswagen():
    im, d = new()
    r(d, 3, 10, 26, 24, CREAM); r(d, 3, 10, 26, 12, PINK); r(d, 22, 14, 29, 24, CREAM); r(d, 23, 15, 28, 19, (170, 215, 235))
    r(d, 6, 14, 18, 20, (170, 215, 235)); r(d, 5, 21, 19, 21, PINK); r(d, 3, 23, 29, 24, TEAL)
    r(d, 6, 25, 10, 28, DARK); r(d, 7, 26, 9, 27, GREY); r(d, 21, 25, 25, 28, DARK); r(d, 22, 26, 24, 27, GREY)
    r(d, 12, 5, 15, 10, WOOD); r(d, 11, 2, 16, 6, PINK); r(d, 12, 1, 15, 2, WHITE)             # Eistüte auf dem Dach
    r(d, 19, 6, 21, 9, GOLD); r(d, 20, 10, 20, 10, GOLD)                                       # Glocke
    finish(im, "q-eiswagen")


def q_brunnen():
    im, d = new()
    r(d, 3, 20, 28, 27, GREY); r(d, 3, 20, 28, 21, CREAM); r(d, 5, 22, 26, 25, WATER); r(d, 7, 23, 12, 23, WATER_L); r(d, 18, 24, 23, 24, WATER_L)
    r(d, 14, 10, 17, 22, GREY_D); r(d, 11, 9, 20, 11, GREY)
    r(d, 15, 3, 16, 9, WATER_L); r(d, 12, 5, 13, 12, WATER_L); r(d, 18, 5, 19, 12, WATER_L); r(d, 9, 9, 10, 18, FOAM); r(d, 21, 9, 22, 18, FOAM)
    finish(im, "q-brunnen")


# ---------------------------------------------------------------- Die Bierdusche
def can(d, x, y, c=GOLD):
    r(d, x, y, x + 3, y + 7, c); r(d, x, y, x + 3, y, GREY); r(d, x, y + 3, x + 3, y + 4, RED); r(d, x + 1, y + 1, x + 1, y + 6, WHITE)


def q_bierpack():
    im, d = new()
    for k in range(5):
        can(d, 4 + k * 5, 9); can(d, 4 + k * 5, 18)
    r(d, 3, 15, 28, 17, WOOD); r(d, 3, 26, 28, 28, WOOD); r(d, 12, 4, 19, 6, WOOD_D); r(d, 12, 6, 13, 9, WOOD_D); r(d, 18, 6, 19, 9, WOOD_D)   # Pappträger mit Griff
    finish(im, "q-bierpack")


def q_kuehlschrank():
    im, d = new()
    r(d, 7, 2, 24, 29, WHITE); r(d, 7, 2, 24, 3, GREY); r(d, 7, 11, 24, 12, GREY); r(d, 21, 5, 22, 9, GREY_D); r(d, 21, 14, 22, 22, GREY_D)
    r(d, 9, 14, 12, 17, GOLD); r(d, 14, 15, 18, 18, RED); r(d, 10, 20, 13, 21, TEAL)           # Magnete und Zettel
    r(d, 9, 29, 11, 30, DARK); r(d, 20, 29, 22, 30, DARK)
    finish(im, "q-kuehlschrank")


def q_schaumkanone():
    im, d = new()
    r(d, 4, 22, 20, 28, GREY_D); r(d, 5, 28, 8, 30, DARK); r(d, 16, 28, 19, 30, DARK); r(d, 6, 24, 9, 26, RED); r(d, 12, 24, 14, 26, GOLD)   # Kompressor
    r(d, 8, 12, 24, 20, BLUE); r(d, 22, 9, 29, 17, BLUE); r(d, 26, 6, 30, 12, BLUE_D); r(d, 8, 12, 24, 13, WATER_L)                          # Rohr
    r(d, 10, 6, 17, 12, GREY); r(d, 9, 5, 18, 6, GREY_D); can(d, 12, 0)                                                                      # Trichter mit Dose
    for x, y in ((27, 2), (30, 4), (24, 3), (29, 0), (31, 8)):
        r(d, x, y, x + 1, y + 1, FOAM)
    finish(im, "q-schaumkanone")


def q_radio():
    im, d = new()
    r(d, 3, 10, 28, 27, DARK); r(d, 3, 10, 28, 11, GREY_D); r(d, 5, 14, 13, 25, GREY); r(d, 7, 16, 11, 23, DARK); r(d, 18, 14, 26, 25, GREY); r(d, 20, 16, 24, 23, DARK)
    r(d, 14, 14, 17, 17, GOLD); r(d, 14, 20, 17, 22, RED); r(d, 8, 6, 23, 8, GREY); r(d, 22, 1, 22, 9, GREY)   # Regler, Griff, Antenne
    r(d, 27, 3, 28, 4, GOLD); r(d, 29, 1, 29, 6, GOLD); r(d, 30, 7, 30, 8, GOLD)                                # Noten
    finish(im, "q-radio")


def q_grill():
    im, d = new()
    r(d, 6, 12, 25, 18, DARK); r(d, 8, 18, 23, 20, DARK); r(d, 6, 12, 25, 12, GREY)
    r(d, 9, 20, 10, 29, GREY_D); r(d, 21, 20, 22, 29, GREY_D); r(d, 9, 26, 22, 26, GREY_D)
    r(d, 8, 9, 13, 11, RED_D); r(d, 15, 9, 20, 11, (190, 120, 70)); r(d, 8, 11, 23, 11, AMBER)   # Würstchen, Glut
    r(d, 10, 4, 10, 7, GREY); r(d, 15, 2, 15, 6, GREY); r(d, 20, 4, 20, 7, GREY)                 # Rauch
    finish(im, "q-grill")


# ---------------------------------------------------------------- Hengsteysee
def q_tretboot():
    im, d = new()
    r(d, 3, 10, 28, 24, WHITE); r(d, 5, 8, 26, 10, WHITE); r(d, 5, 24, 26, 26, (225, 228, 232)); r(d, 3, 10, 28, 11, (225, 228, 232))
    r(d, 6, 12, 14, 20, TEAL); r(d, 17, 12, 25, 20, TEAL); r(d, 6, 12, 14, 13, GOLD); r(d, 17, 12, 25, 13, GOLD)   # zwei Sitze
    r(d, 14, 22, 17, 24, GREY_D); r(d, 9, 22, 11, 23, DARK); r(d, 20, 22, 22, 23, DARK)                           # Lenker, Pedale
    r(d, 2, 15, 3, 19, BLUE); r(d, 28, 15, 29, 19, BLUE); r(d, 10, 5, 21, 7, BLUE)                                # Schaufelräder, Nummernschild
    finish(im, "q-tretboot")


def q_brot():
    im, d = new()
    r(d, 4, 18, 27, 27, WOOD); r(d, 4, 18, 27, 19, WOOD_D); r(d, 6, 21, 25, 21, WOOD_D); r(d, 6, 24, 25, 24, WOOD_D)   # Korb
    r(d, 7, 10, 18, 18, (214, 170, 110)); r(d, 9, 8, 16, 10, (214, 170, 110)); r(d, 9, 12, 10, 14, CREAM); r(d, 13, 11, 14, 13, CREAM)
    r(d, 17, 13, 25, 18, (190, 140, 80)); r(d, 19, 14, 20, 15, GREEN_L)                                                 # Kanten, einer mit Flaum
    finish(im, "q-brot")


def q_futterstelle():
    im, d = new()
    r(d, 15, 12, 16, 29, WOOD_D); r(d, 11, 29, 20, 30, WOOD_D)
    r(d, 6, 10, 25, 13, WOOD); r(d, 6, 10, 25, 10, CREAM); r(d, 8, 4, 23, 9, RED); r(d, 11, 2, 20, 4, RED_D)          # Futterhaus auf Pfahl
    r(d, 9, 8, 12, 9, (214, 170, 110)); r(d, 15, 7, 18, 9, (214, 170, 110)); r(d, 20, 8, 22, 9, (190, 140, 80))      # Brotkrumen
    r(d, 21, 20, 28, 24, WHITE); r(d, 26, 15, 27, 20, WHITE); r(d, 26, 14, 29, 16, WHITE); r(d, 30, 15, 31, 15, ORANGE)   # ein Schwan wartet schon
    finish(im, "q-futterstelle")


def q_glocke():
    im, d = new()
    r(d, 15, 14, 16, 29, WOOD_D); r(d, 11, 29, 20, 30, WOOD_D); r(d, 8, 3, 23, 5, WOOD)
    r(d, 12, 6, 19, 8, GOLD); r(d, 10, 8, 21, 14, GOLD); r(d, 8, 14, 23, 16, AMBER); r(d, 12, 8, 13, 13, WHITE); r(d, 15, 17, 16, 18, GREY_D)
    r(d, 24, 10, 26, 11, GREY); r(d, 27, 7, 28, 14, GREY)                                                             # Klang
    finish(im, "q-glocke")


def q_boje():
    im, d = new()
    r(d, 4, 25, 27, 27, WATER); r(d, 7, 28, 24, 28, WATER_L)
    r(d, 9, 14, 22, 25, ORANGE); r(d, 11, 12, 20, 14, ORANGE); r(d, 9, 18, 22, 20, WHITE); r(d, 11, 15, 12, 17, GOLD)
    r(d, 15, 4, 16, 12, GREY_D); r(d, 17, 4, 22, 8, RED); r(d, 17, 6, 22, 6, WHITE)                                   # Wimpel
    finish(im, "q-boje")


def q_algen():
    im, d = new()
    r(d, 4, 12, 27, 24, (63, 122, 52)); r(d, 7, 9, 22, 12, (63, 122, 52)); r(d, 9, 24, 24, 26, (63, 122, 52))
    for x, y in ((7, 14), (13, 11), (19, 15), (10, 19), (22, 21), (16, 22), (24, 14)):
        r(d, x, y, x + 2, y + 1, GREEN_L)
    r(d, 12, 15, 14, 16, (37, 82, 31)); r(d, 19, 19, 20, 20, (37, 82, 31)); r(d, 20, 10, 21, 10, FOAM)
    finish(im, "q-algen")


def q_fontaene():
    im, d = new()
    r(d, 6, 24, 25, 27, WATER); r(d, 9, 28, 22, 28, WATER_L); r(d, 12, 20, 19, 24, GREY_D)
    r(d, 14, 2, 17, 20, WATER_L); r(d, 15, 1, 16, 20, FOAM); r(d, 10, 6, 12, 18, WATER_L); r(d, 19, 6, 21, 18, WATER_L)
    r(d, 6, 11, 8, 22, FOAM); r(d, 23, 11, 25, 22, FOAM); drops(d, [(4, 17), (27, 17), (9, 3), (22, 3)])
    finish(im, "q-fontaene")


def q_zielflagge():
    im, d = new()
    r(d, 6, 3, 7, 29, WOOD_D); r(d, 3, 29, 10, 30, WOOD_D)
    for y in range(4):
        for x in range(5):
            r(d, 8 + x * 4, 4 + y * 4, 11 + x * 4, 7 + y * 4, DARK if (x + y) % 2 else WHITE)
    finish(im, "q-zielflagge")


def q_entenhaus():
    im, d = new()
    r(d, 4, 25, 27, 27, WATER); r(d, 6, 22, 25, 25, WOOD_D)                                                           # Floß
    r(d, 9, 12, 22, 22, WOOD); r(d, 7, 9, 24, 12, RED); r(d, 10, 6, 21, 9, RED); r(d, 13, 4, 18, 6, RED_D)
    r(d, 13, 15, 18, 22, DARK); r(d, 14, 17, 17, 20, GOLD); r(d, 18, 18, 19, 18, ORANGE); r(d, 15, 18, 15, 18, INK)   # Ente schaut raus
    finish(im, "q-entenhaus")


# ---------------------------------------------------------------- Der große Splash
def q_ordner():
    im, d = new()
    r(d, 6, 4, 25, 28, DARK); r(d, 8, 4, 25, 28, (60, 70, 100)); r(d, 9, 6, 16, 15, WHITE); r(d, 10, 8, 15, 8, GREY); r(d, 10, 10, 15, 10, GREY); r(d, 10, 12, 13, 12, GREY)
    r(d, 11, 21, 13, 24, GREY); r(d, 12, 22, 12, 23, DARK)                                                             # Griffloch
    r(d, 22, 2, 27, 5, CREAM); r(d, 22, 8, 28, 10, GOLD); r(d, 22, 13, 27, 15, CREAM); r(d, 22, 18, 28, 20, PINK)      # Zettel und Reiter
    finish(im, "q-ordner")


def q_zollstock():
    im, d = new()
    r(d, 3, 22, 14, 24, GOLD); r(d, 12, 12, 14, 22, GOLD); r(d, 12, 12, 24, 14, GOLD); r(d, 22, 4, 24, 14, GOLD); r(d, 22, 4, 29, 6, GOLD)
    for x in (5, 8, 11, 16, 19, 26):
        r(d, x, 22 if x < 12 else (12 if x < 22 else 4), x, (23 if x < 12 else (13 if x < 22 else 5)), DARK)
    for x, y in ((13, 23), (13, 13), (23, 13), (23, 5)):
        r(d, x, y, x, y, RED)
    finish(im, "q-zollstock")


def q_kaffeetisch():
    im, d = new()
    r(d, 3, 14, 28, 17, WOOD); r(d, 5, 18, 7, 28, WOOD_D); r(d, 24, 18, 26, 28, WOOD_D); r(d, 3, 14, 28, 14, CREAM)
    r(d, 7, 6, 12, 13, GREY_D); r(d, 8, 4, 11, 6, DARK); r(d, 13, 8, 14, 11, GREY_D); r(d, 9, 1, 9, 2, GREY)          # Kanne
    r(d, 16, 10, 19, 13, WHITE); r(d, 20, 11, 20, 12, WHITE); r(d, 22, 10, 25, 13, WHITE); r(d, 26, 11, 26, 12, WHITE)  # Becher
    r(d, 17, 7, 17, 8, GREY); r(d, 23, 7, 23, 8, GREY)
    finish(im, "q-kaffeetisch")


def q_messlatte():
    im, d = new()
    r(d, 14, 2, 17, 29, WHITE); r(d, 11, 29, 20, 30, GREY_D)
    for k in range(7):
        r(d, 14, 2 + k * 4, 17, 3 + k * 4, RED)
    r(d, 19, 8, 26, 16, GOLD); r(d, 20, 9, 25, 15, DARK); r(d, 22, 11, 23, 13, WATER_L); r(d, 21, 17, 22, 28, GREY_D); r(d, 25, 17, 26, 28, GREY_D)   # Messgerät auf Stativ
    finish(im, "q-messlatte")


def q_flatterband():
    im, d = new()
    r(d, 6, 8, 21, 25, WHITE); r(d, 8, 6, 19, 27, WHITE); r(d, 11, 13, 16, 20, GREY_D)
    for k in range(0, 16, 4):
        r(d, 6 + k, 8, 7 + k, 25, RED)
    r(d, 11, 13, 16, 20, GREY_D); r(d, 12, 15, 15, 18, DARK)
    for k in range(4):                                                                                                 # loses Ende
        r(d, 21 + k * 2, 22 + k, 23 + k * 2, 24 + k, RED if k % 2 else WHITE)
    finish(im, "q-flatterband")


# ---------------------------------------------------------------- Kulissen (320x180, x4)
def bg(name, paint):
    im = Image.new("RGB", (320, 180), (0, 0, 0))
    paint(ImageDraw.Draw(im))
    im.resize((1280, 720), Image.NEAREST).save(OUT / f"{name}.png")


def sky(d, top=(120, 190, 235), low=(200, 230, 245), h=90):
    for y in range(h):
        k = y / h
        d.line((0, y, 319, y), fill=tuple(int(top[i] + (low[i] - top[i]) * k) for i in range(3)))
    d.ellipse((262, 12, 292, 42), fill=(250, 226, 120)); d.ellipse((266, 16, 288, 38), fill=(255, 240, 170))
    for x, y, w in ((30, 20, 44), (120, 34, 56), (200, 16, 36)):
        d.rectangle((x, y, x + w, y + 7), fill=(250, 250, 250)); d.rectangle((x + 8, y - 5, x + w - 10, y), fill=(250, 250, 250))


def haus(d, x, y, w, h, wall, roof, n=2):
    d.rectangle((x, y, x + w, y + h), fill=wall); d.rectangle((x, y, x + w, y + h), outline=INK[:3])
    d.polygon([(x - 4, y), (x + w // 2, y - 18), (x + w + 4, y)], fill=roof, outline=INK[:3])
    for k in range(n):
        wx = x + 6 + k * (w - 12) // max(1, n)
        d.rectangle((wx, y + 8, wx + 10, y + 20), fill=(170, 215, 235), outline=INK[:3]); d.line((wx + 5, y + 8, wx + 5, y + 20), fill=INK[:3])
    d.rectangle((x + w // 2 - 5, y + h - 20, x + w // 2 + 5, y + h), fill=WOOD_D, outline=INK[:3])


def bg_rutsche(d):
    sky(d)
    d.rectangle((0, 90, 319, 179), fill=(126, 181, 82))
    for k, (x, wall, roof) in enumerate(((6, CREAM, RED), (64, (232, 220, 192), RED_D), (236, (232, 220, 192), RED), (282, CREAM, RED_D))):
        haus(d, x, 62 + (k % 2) * 4, 44, 46, wall, roof)
    d.polygon([(130, 92), (190, 92), (300, 179), (20, 179)], fill=(86, 91, 99))                       # Straße den Berg hinunter
    d.polygon([(146, 92), (174, 92), (236, 179), (84, 179)], fill=BLUE)                               # die Plane
    d.polygon([(146, 92), (150, 92), (98, 179), (84, 179)], fill=GOLD); d.polygon([(170, 92), (174, 92), (236, 179), (222, 179)], fill=GOLD)
    for y, x0, w in ((104, 150, 16), (122, 140, 30), (144, 126, 44), (166, 112, 64)):
        d.rectangle((x0, y, x0 + w, y + 1), fill=WATER_L)
    for x, y in ((158, 110), (150, 132), (176, 150), (140, 160)):
        d.rectangle((x, y, x + 3, y + 1), fill=FOAM)
    d.rectangle((40, 150, 84, 168), fill=RED, outline=INK[:3]); d.rectangle((48, 144, 76, 150), fill=(170, 215, 235), outline=INK[:3])   # ein Kombi, schräg geparkt
    d.rectangle((44, 168, 52, 172), fill=DARK); d.rectangle((72, 168, 80, 172), fill=DARK)
    for x in (112, 208):
        d.rectangle((x, 100, x + 2, 128), fill=GREY_D); d.rectangle((x - 3, 96, x + 5, 100), fill=GOLD, outline=INK[:3])


def bg_stadt(d):
    sky(d, h=70)
    for k, x in enumerate(range(0, 320, 54)):
        col = ((205, 196, 176), (181, 173, 154), (222, 206, 170))[k % 3]
        h = 70 + (k * 13) % 24
        d.rectangle((x, 100 - h, x + 52, 110), fill=col, outline=INK[:3])
        for wy in range(100 - h + 8, 92, 16):
            for wx in range(x + 6, x + 46, 14):
                d.rectangle((wx, wy, wx + 8, wy + 9), fill=(170, 215, 235), outline=INK[:3])
        d.rectangle((x + 4, 94, x + 48, 109), fill=((176, 59, 43), (47, 107, 79), (63, 142, 245))[k % 3], outline=INK[:3])   # Markise
    d.rectangle((0, 110, 319, 179), fill=(166, 158, 139))
    for y in range(114, 180, 8):
        for x in range((y // 8 % 2) * 8, 320, 16):
            d.rectangle((x, y, x + 12, y + 5), fill=(181, 173, 154))
    d.ellipse((120, 132, 200, 160), fill=GREY, outline=INK[:3]); d.ellipse((128, 136, 192, 156), fill=WATER)             # Brunnen
    d.rectangle((158, 104, 162, 146), fill=GREY_D); d.rectangle((152, 96, 168, 104), fill=WATER_L); d.rectangle((146, 104, 150, 140), fill=FOAM); d.rectangle((170, 104, 174, 140), fill=FOAM)
    for x, y in ((40, 150), (70, 166), (240, 146), (280, 164), (214, 170)):
        d.ellipse((x, y, x + 26, y + 6), fill=WATER_L)                                                                    # Pfützen
    d.rectangle((250, 96, 254, 130), fill=GREY_D); d.polygon([(232, 100), (252, 84), (272, 100)], fill=RED, outline=INK[:3])   # Marktschirm


def bg_garten(d):
    sky(d, h=80)
    d.rectangle((0, 80, 319, 179), fill=(126, 181, 82))
    haus(d, 20, 44, 130, 60, CREAM, RED, n=4)
    d.rectangle((0, 100, 319, 112), fill=(63, 122, 52))
    for x in range(0, 320, 12):
        d.ellipse((x, 94, x + 14, 108), fill=(63, 122, 52)); d.ellipse((x + 3, 96, x + 9, 102), fill=(92, 154, 69))
    d.rectangle((170, 126, 319, 179), fill=(185, 180, 166))                                                              # Terrasse
    for x in range(170, 320, 18):
        d.line((x, 126, x, 179), fill=(154, 149, 136))
    d.rectangle((208, 140, 250, 156), fill=BLUE, outline=INK[:3]); d.polygon([(250, 138), (276, 124), (280, 134), (250, 154)], fill=BLUE_D, outline=INK[:3])   # Schaumkanone
    d.rectangle((200, 156, 240, 170), fill=GREY_D, outline=INK[:3])
    for x, y, s in ((282, 108, 10), (296, 96, 14), (270, 92, 8), (306, 118, 9), (288, 82, 7), (258, 104, 6)):
        d.ellipse((x, y, x + s, y + s), fill=FOAM, outline=(170, 215, 235))
    for x in (30, 52, 74):
        d.rectangle((x, 150, x + 18, 166), fill=RED, outline=INK[:3]); d.rectangle((x + 2, 146, x + 16, 150), fill=GOLD)   # Bierkästen
    d.rectangle((112, 128, 116, 160), fill=WOOD_D); d.polygon([(96, 132), (114, 116), (132, 132)], fill=GOLD, outline=INK[:3])


def bg_see(d):
    sky(d, h=76)
    d.polygon([(0, 76), (60, 48), (130, 70), (200, 44), (270, 66), (319, 52), (319, 90), (0, 90)], fill=(72, 138, 84))   # Hügel am anderen Ufer
    d.rectangle((0, 84, 319, 150), fill=(42, 134, 196))
    for y in range(90, 150, 9):
        for x in range((y * 7) % 31, 320, 46):
            d.rectangle((x, y, x + 16, y + 1), fill=(95, 178, 224))
    d.rectangle((0, 150, 319, 179), fill=(226, 207, 152)); d.rectangle((0, 150, 319, 152), fill=(205, 184, 126))
    d.rectangle((60, 120, 76, 168), fill=WOOD, outline=INK[:3])                                                          # Steg
    for y in range(124, 168, 6):
        d.line((60, y, 76, y), fill=WOOD_D)
    for x, col in ((96, TEAL), (132, GOLD)):                                                                             # Tretboote
        d.rectangle((x, 124, x + 26, 134), fill=WHITE, outline=INK[:3]); d.rectangle((x + 3, 118, x + 11, 124), fill=col, outline=INK[:3]); d.rectangle((x + 14, 118, x + 22, 124), fill=col, outline=INK[:3])
    d.rectangle((214, 108, 240, 118), fill=WHITE, outline=INK[:3]); d.rectangle((236, 92, 240, 108), fill=WHITE, outline=INK[:3])   # Schwanenboot
    d.rectangle((236, 88, 246, 94), fill=WHITE, outline=INK[:3]); d.rectangle((246, 90, 250, 92), fill=ORANGE)
    d.ellipse((280, 126, 292, 136), fill=ORANGE, outline=INK[:3]); d.rectangle((285, 116, 286, 126), fill=GREY_D); d.rectangle((287, 116, 292, 120), fill=RED)   # Boje
    d.rectangle((270, 152, 274, 176), fill=WOOD_D); d.polygon([(254, 156), (272, 140), (290, 156)], fill=RED, outline=INK[:3])   # Sonnenschirm


SPRITES = [q_nachbar, q_wasserkid, q_schwan, q_dlrg, q_kursler, q_stefan_boot, q_dlrg_boot, q_anker, q_hering, q_halteverbot, q_laterne,
           q_zwerg, q_wasserpistole, q_karton, q_bande, q_sprenger, q_haltestelle, q_eiswagen, q_brunnen, q_bierpack, q_kuehlschrank,
           q_schaumkanone, q_radio, q_grill, q_tretboot, q_brot, q_futterstelle, q_glocke, q_boje, q_algen, q_fontaene, q_zielflagge, q_entenhaus,
           q_ordner, q_zollstock, q_kaffeetisch, q_messlatte, q_flatterband]
KULISSEN = {"bg-rutsche": bg_rutsche, "bg-stadt": bg_stadt, "bg-garten": bg_garten, "bg-see": bg_see}

if __name__ == "__main__":
    want = set(sys.argv[1:])
    for f in SPRITES:
        name = f.__name__.replace("_", "-")
        if not want or name in want:
            f(); print("ok", name)
    for name, paint in KULISSEN.items():
        if not want or name in want:
            bg(name, paint); print("ok", name)
