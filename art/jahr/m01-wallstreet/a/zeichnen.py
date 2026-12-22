"""Rüther GO × Wall Street, Agent A: Figuren, Gegenstände und Kulissen der Januar-Missionen (js/jahr/m01-wallstreet/a/).
Stil wie art/kraemer.py: 32x32 Kunst-Pixel, dunkelgrüne Kontur, auf 64x64 verdoppelt. Aufruf im Projektordner:
    python art/jahr/m01-wallstreet/a/zeichnen.py
Die drei Bilder q-micha, q-viktor, q-christian tragen das echte Pixel-Gesicht aus sprites/<id>.png (kein Foto, keine gemalte Figur).
Kulissen (bg-*.png): 320x180 Kunst-Pixel, auf 1280x720 vervierfacht.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
INK = (22, 58, 44, 255)
SKIN, SKIN_D, BLUSH = (242, 200, 160), (214, 160, 120), (236, 150, 130)
GOLD, GOLD_D, TEAL, RED, RED_D, GREEN, CREAM = (242, 201, 76), (224, 165, 43), (63, 193, 176), (176, 59, 43), (130, 40, 30), (47, 107, 79), (244, 232, 200)
WHITE, GREY, GREY_D, STEEL, DARK = (250, 250, 245), (190, 196, 204), (120, 128, 138), (150, 158, 168), (40, 46, 54)
BLUE, NAVY, BROWN, BROWN_D = (63, 142, 245), (34, 48, 90), (138, 93, 54), (90, 58, 30)
NIX = (0, 0, 0, 0)


def new():
    im = Image.new("RGBA", (32, 32), NIX)
    return im, ImageDraw.Draw(im)


def finish(im, name):
    """Kontur um alles Deckende, dann x2."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    edge = a.filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, NIX)
    out.paste(INK, (0, 0), edge)
    out.alpha_composite(im)
    out.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def figure(name, coat, coat_d, hair, legs=(40, 50, 70), shoes=(30, 30, 36), hair_style="short", glasses=False, extra=None, collar=None, mouth="smile", arms=None, tie=None):
    im, d = new()
    r(d, 12, 24, 14, 27, legs); r(d, 17, 24, 19, 27, legs)
    r(d, 11, 28, 14, 29, shoes); r(d, 17, 28, 20, 29, shoes)
    r(d, 9, 15, 22, 24, coat); r(d, 7, 16, 8, 22, arms or coat); r(d, 23, 16, 24, 22, arms or coat)
    r(d, 9, 23, 22, 24, coat_d); r(d, 15, 16, 16, 24, coat_d)
    r(d, 7, 23, 8, 24, SKIN); r(d, 23, 23, 24, 24, SKIN)
    if collar:
        r(d, 13, 15, 18, 16, collar)
    if tie:
        r(d, 15, 16, 16, 21, tie)
    r(d, 11, 5, 20, 14, SKIN); r(d, 10, 7, 21, 12, SKIN)
    r(d, 13, 9, 13, 10, INK); r(d, 18, 9, 18, 10, INK)
    r(d, 11, 11, 12, 11, BLUSH); r(d, 19, 11, 20, 11, BLUSH)
    if mouth == "smile":
        r(d, 14, 12, 17, 12, (150, 60, 50))
    elif mouth == "flat":
        r(d, 14, 13, 17, 13, (150, 60, 50))
    elif mouth == "open":
        r(d, 14, 12, 17, 13, (110, 30, 30)); r(d, 15, 12, 16, 12, WHITE)
    elif mouth == "grin":
        r(d, 13, 12, 18, 13, WHITE); r(d, 13, 13, 18, 13, (150, 60, 50))
    if glasses == "dark":
        r(d, 11, 8, 20, 10, (20, 20, 26)); r(d, 15, 9, 16, 9, SKIN_D)
    elif glasses:
        r(d, 12, 8, 14, 8, INK); r(d, 17, 8, 19, 8, INK); r(d, 15, 9, 16, 9, INK)
    if hair_style == "short":
        r(d, 11, 3, 20, 6, hair); r(d, 10, 5, 11, 8, hair); r(d, 20, 5, 21, 8, hair)
    elif hair_style == "side":
        r(d, 11, 3, 20, 5, hair); r(d, 10, 5, 12, 7, hair); r(d, 17, 5, 21, 7, hair)
    elif hair_style == "slick":
        r(d, 11, 3, 20, 5, hair); r(d, 10, 4, 11, 10, hair); r(d, 20, 4, 21, 10, hair); r(d, 12, 6, 19, 6, hair)
    elif hair_style == "long":
        r(d, 11, 3, 20, 6, hair); r(d, 9, 5, 11, 17, hair); r(d, 20, 5, 22, 17, hair)
    elif hair_style == "cap":
        r(d, 10, 2, 21, 6, hair); r(d, 10, 6, 21, 7, tuple(max(0, c - 40) for c in hair))
    if extra:
        extra(d)
    finish(im, name)


# ---------- Beiwerk der Figuren ----------
def earpiece(d):   # Knopf im Ohr mit Spiralkabel, Funkgerät am Gürtel
    r(d, 21, 9, 21, 10, WHITE); r(d, 22, 11, 22, 13, WHITE); r(d, 21, 14, 21, 15, WHITE)
    r(d, 20, 21, 22, 23, (20, 20, 26)); r(d, 12, 18, 13, 18, GOLD)


def headset(d):    # Headset und Telefonhörer
    r(d, 10, 3, 21, 3, DARK); r(d, 9, 4, 9, 10, DARK); r(d, 9, 11, 12, 11, DARK); r(d, 12, 12, 13, 12, DARK)
    r(d, 25, 13, 27, 19, DARK); r(d, 26, 14, 26, 18, GREY)


def coffee_tray(d):  # Tablett mit zwei Bechern
    r(d, 1, 18, 8, 19, GREY); r(d, 2, 14, 4, 17, WHITE); r(d, 2, 14, 4, 14, BROWN_D); r(d, 6, 14, 8, 17, WHITE); r(d, 6, 14, 8, 14, BROWN_D)
    r(d, 3, 11, 3, 12, GREY); r(d, 7, 10, 7, 12, GREY)


def vest_laptop(d):  # Fleece-Weste über dem Hemd, Laptop unter dem Arm
    r(d, 9, 15, 13, 24, (110, 116, 126)); r(d, 18, 15, 22, 24, (110, 116, 126)); r(d, 9, 23, 13, 24, (84, 90, 100)); r(d, 18, 23, 22, 24, (84, 90, 100))
    r(d, 19, 17, 20, 18, WHITE)
    r(d, 24, 17, 29, 23, STEEL); r(d, 25, 18, 28, 22, (120, 196, 230)); r(d, 25, 20, 27, 20, WHITE)


def slips(d):        # Verkaufszettel in beiden Händen, einer fliegt
    r(d, 23, 9, 24, 16, (224, 165, 43)); r(d, 22, 5, 26, 9, WHITE); r(d, 23, 6, 25, 6, RED); r(d, 23, 8, 24, 8, GREY_D)
    r(d, 3, 19, 7, 23, WHITE); r(d, 4, 20, 6, 20, RED); r(d, 4, 22, 5, 22, GREY_D)
    r(d, 27, 13, 30, 16, WHITE); r(d, 28, 14, 29, 14, RED)
    r(d, 18, 18, 20, 20, WHITE); r(d, 19, 19, 19, 19, INK)


def pinstripes_phone(d):  # Nadelstreifen, Telefon am Ohr, goldene Uhr
    for x in (10, 12, 14, 17, 19, 21):
        r(d, x, 17, x, 23, (90, 110, 170))
    r(d, 23, 10, 24, 16, NAVY); r(d, 22, 7, 24, 12, (20, 20, 26)); r(d, 23, 8, 23, 11, GREY)
    r(d, 23, 15, 24, 15, GOLD); r(d, 10, 18, 12, 19, WHITE)


GLYPH = {"9": ["111", "101", "111", "001", "111"], "%": ["101", "001", "010", "100", "101"]}


def text(d, s, x, y, c, k=1):
    """Ziffern 3x5 (mal k), ein Pixel Abstand."""
    for ch in s:
        for gy, row in enumerate(GLYPH[ch]):
            for gx, on in enumerate(row):
                if on == "1":
                    d.rectangle((x + gx * k, y + gy * k, x + gx * k + k - 1, y + gy * k + k - 1), fill=c)
        x += 4 * k


def protest_sign(d):  # Schild „99 %“ am Stiel
    r(d, 26, 9, 26, 24, BROWN); r(d, 20, 0, 31, 8, WHITE); r(d, 20, 0, 31, 0, GREY)
    text(d, "99%", 21, 2, RED)
    r(d, 12, 19, 19, 20, GOLD)


def dog():
    im, d = new()
    fur, fur_d, belly = (176, 120, 64), (80, 56, 36), (226, 190, 140)
    r(d, 7, 14, 23, 21, fur); r(d, 8, 13, 20, 14, fur_d); r(d, 9, 20, 21, 21, belly)          # Rumpf
    r(d, 8, 22, 10, 27, fur); r(d, 12, 22, 14, 27, fur_d); r(d, 18, 22, 20, 27, fur); r(d, 22, 22, 23, 27, fur_d)  # Beine
    r(d, 8, 28, 11, 28, fur_d); r(d, 18, 28, 21, 28, fur_d)
    r(d, 4, 10, 7, 15, fur_d); r(d, 3, 8, 4, 11, fur_d)                                        # Rute
    r(d, 21, 11, 27, 17, fur); r(d, 26, 15, 30, 18, belly); r(d, 29, 15, 30, 16, (20, 20, 26))  # Kopf, Schnauze, Nase
    r(d, 21, 7, 23, 11, fur_d); r(d, 25, 8, 27, 11, fur_d)                                     # Ohren
    r(d, 25, 13, 25, 14, INK); r(d, 27, 19, 29, 19, RED)                                       # Auge, Zunge
    r(d, 11, 13, 18, 19, GOLD); r(d, 11, 16, 18, 16, GOLD_D); r(d, 13, 14, 16, 15, (20, 20, 26))  # Geschirr „K9“
    r(d, 30, 11, 31, 11, TEAL); r(d, 31, 13, 31, 13, TEAL); r(d, 29, 9, 29, 9, TEAL)           # schnüffelt
    finish(im, "q-hund")


# ---------- Gegenstände ----------
def icon(name, paint):
    im, d = new()
    paint(d)
    finish(im, name)


def i_plane(d):      # zusammengerollte Abdeckplane mit Gurt
    r(d, 4, 11, 27, 22, (120, 128, 118)); r(d, 4, 11, 27, 13, (150, 158, 146)); r(d, 4, 20, 27, 22, (90, 98, 90))
    r(d, 9, 10, 11, 23, (60, 66, 60)); r(d, 20, 10, 22, 23, (60, 66, 60)); r(d, 9, 15, 11, 17, GOLD); r(d, 20, 15, 22, 17, GOLD)
    r(d, 2, 13, 4, 20, (150, 158, 146)); r(d, 3, 15, 3, 18, (90, 98, 90))


def i_oese(d):       # Ringöse auf einer Stahlplatte
    r(d, 6, 20, 25, 26, STEEL); r(d, 6, 20, 25, 21, GREY); r(d, 8, 23, 9, 24, DARK); r(d, 22, 23, 23, 24, DARK)
    r(d, 11, 7, 20, 20, GREY_D); r(d, 13, 9, 18, 17, NIX); r(d, 11, 7, 20, 8, GREY); r(d, 14, 18, 17, 20, GREY_D)


def i_lueftung(d):   # Lüftungskasten mit Lamellen und Schalter
    r(d, 5, 6, 26, 26, STEEL); r(d, 5, 6, 26, 8, GREY); r(d, 5, 24, 26, 26, GREY_D)
    for y in (11, 14, 17, 20):
        r(d, 8, y, 19, y + 1, DARK)
    r(d, 21, 11, 24, 16, DARK); r(d, 22, 12, 23, 13, RED); r(d, 22, 18, 23, 19, GOLD)


def i_teleskop(d):   # Münzfernrohr auf Säule
    r(d, 14, 14, 17, 26, GREY_D); r(d, 11, 26, 20, 27, DARK)
    r(d, 7, 7, 24, 13, STEEL); r(d, 7, 7, 24, 8, GREY); r(d, 22, 5, 27, 15, DARK); r(d, 24, 7, 26, 13, (120, 196, 230))
    r(d, 4, 8, 7, 12, DARK); r(d, 13, 15, 18, 17, GOLD); r(d, 15, 16, 16, 16, DARK)


def i_kasse(d):      # Kasse mit Bon und Kartenleser
    r(d, 5, 14, 22, 26, DARK); r(d, 5, 14, 22, 15, GREY_D); r(d, 7, 18, 20, 24, GREY)
    for x in (8, 11, 14, 17):
        r(d, x, 19, x + 1, 20, WHITE); r(d, x, 22, x + 1, 23, WHITE)
    r(d, 8, 7, 19, 13, STEEL); r(d, 9, 8, 18, 11, (150, 220, 160)); r(d, 12, 3, 16, 7, WHITE); r(d, 13, 4, 15, 4, GREY_D)
    r(d, 24, 16, 28, 25, DARK); r(d, 25, 17, 27, 19, TEAL); r(d, 25, 21, 27, 23, GREY)


def i_tuete(d):      # zwei Einkaufstüten
    r(d, 4, 12, 17, 27, RED); r(d, 4, 12, 17, 13, RED_D); r(d, 7, 7, 8, 12, CREAM); r(d, 13, 7, 14, 12, CREAM); r(d, 8, 6, 13, 7, CREAM)
    r(d, 8, 17, 13, 21, GOLD)
    r(d, 15, 15, 27, 27, TEAL); r(d, 15, 15, 27, 16, (40, 150, 136)); r(d, 18, 10, 19, 15, CREAM); r(d, 23, 10, 24, 15, CREAM); r(d, 19, 9, 23, 10, CREAM)
    r(d, 19, 20, 23, 23, WHITE)


def i_schaufenster(d):   # Schaufenster mit Handtasche und Preisschild
    r(d, 3, 4, 28, 27, BROWN_D); r(d, 5, 6, 26, 24, (150, 210, 235)); r(d, 5, 6, 26, 7, (200, 235, 250)); r(d, 3, 25, 28, 27, BROWN)
    r(d, 10, 14, 19, 22, RED); r(d, 12, 10, 13, 14, RED_D); r(d, 16, 10, 17, 14, RED_D); r(d, 13, 9, 16, 10, RED_D); r(d, 14, 17, 15, 18, GOLD)
    r(d, 21, 17, 25, 21, WHITE); r(d, 22, 18, 24, 18, INK); r(d, 22, 20, 23, 20, INK)


def i_hotdog(d):     # Hot-Dog-Wagen mit Schirm
    r(d, 4, 3, 27, 8, RED); r(d, 9, 3, 13, 8, GOLD); r(d, 19, 3, 23, 8, GOLD); r(d, 15, 9, 16, 15, GREY_D)
    r(d, 5, 15, 26, 23, STEEL); r(d, 5, 15, 26, 16, GREY); r(d, 8, 18, 17, 21, GOLD); r(d, 9, 19, 16, 19, RED)
    r(d, 20, 18, 24, 21, WHITE); r(d, 7, 24, 11, 28, DARK); r(d, 8, 25, 10, 27, GREY); r(d, 20, 24, 24, 28, DARK); r(d, 21, 25, 23, 27, GREY)


def i_chart(d):      # Ausdruck: Kurve nach oben, „+70 %“
    r(d, 6, 3, 25, 28, WHITE); r(d, 6, 3, 25, 5, GREEN)
    r(d, 9, 22, 22, 22, GREY_D); r(d, 9, 9, 9, 22, GREY_D)
    for i, (x, y) in enumerate([(10, 20), (12, 19), (14, 17), (16, 16), (18, 13), (20, 10), (22, 8)]):
        r(d, x, y, x + 1, y + 1, (91, 181, 90))
    r(d, 20, 7, 23, 8, (91, 181, 90)); r(d, 22, 8, 23, 11, (91, 181, 90))
    r(d, 10, 25, 13, 26, GOLD_D); r(d, 15, 25, 21, 26, (91, 181, 90))


def i_leinwand(d):   # Leinwand mit roter Kurve nach unten, davor ein Laptop
    r(d, 3, 3, 28, 18, GREY_D); r(d, 4, 4, 27, 17, WHITE)
    for x, y in [(6, 7), (9, 8), (12, 10), (15, 11), (18, 13), (21, 14), (24, 15)]:
        r(d, x, y, x + 1, y + 1, RED)
    r(d, 15, 19, 16, 22, GREY_D)
    r(d, 9, 22, 22, 27, DARK); r(d, 10, 23, 21, 25, (120, 196, 230)); r(d, 7, 28, 24, 28, STEEL)


def i_ablage(d):     # Schreibtisch mit freier Stelle (gestrichelter Rahmen) und Lampe
    r(d, 3, 16, 28, 19, BROWN); r(d, 3, 16, 28, 16, (176, 130, 80)); r(d, 5, 20, 7, 28, BROWN_D); r(d, 24, 20, 26, 28, BROWN_D)
    for x in (9, 13, 17):
        r(d, x, 8, x + 1, 8, GOLD); r(d, x, 14, x + 1, 14, GOLD)
    r(d, 8, 9, 8, 10, GOLD); r(d, 8, 12, 8, 13, GOLD); r(d, 20, 9, 20, 10, GOLD); r(d, 20, 12, 20, 13, GOLD)
    r(d, 23, 6, 26, 9, TEAL); r(d, 24, 10, 25, 15, GREY_D)


def i_karton(d):     # PS3-Karton: schwarzer Karton mit Konsole drauf
    r(d, 4, 9, 27, 25, (30, 32, 40)); r(d, 4, 9, 27, 11, (60, 64, 76)); r(d, 4, 23, 27, 25, (16, 18, 24))
    r(d, 8, 14, 19, 19, (70, 74, 86)); r(d, 8, 14, 19, 15, (110, 116, 130)); r(d, 9, 20, 18, 20, GREY_D)
    r(d, 21, 13, 25, 15, WHITE); r(d, 22, 14, 24, 14, RED); r(d, 21, 18, 25, 21, BLUE); r(d, 13, 6, 18, 9, (200, 170, 110)); r(d, 15, 9, 16, 25, (200, 170, 110))


def i_ausweis(d):    # Besucherausweis am Band
    r(d, 13, 2, 14, 9, BLUE); r(d, 17, 2, 18, 9, BLUE)
    r(d, 7, 9, 24, 27, WHITE); r(d, 7, 9, 24, 12, RED); r(d, 14, 10, 17, 11, WHITE)
    r(d, 9, 15, 14, 21, SKIN); r(d, 9, 14, 14, 15, BROWN_D); r(d, 16, 16, 22, 16, GREY_D); r(d, 16, 19, 21, 19, GREY_D); r(d, 9, 24, 22, 25, INK)


def i_pokal(d):      # Pokal auf Sockel
    r(d, 10, 5, 21, 13, GOLD); r(d, 10, 5, 21, 6, (255, 232, 140)); r(d, 12, 14, 19, 16, GOLD_D)
    r(d, 6, 6, 9, 11, GOLD_D); r(d, 7, 7, 8, 10, NIX); r(d, 22, 6, 25, 11, GOLD_D); r(d, 23, 7, 24, 10, NIX)
    r(d, 14, 17, 17, 21, GOLD_D); r(d, 9, 22, 22, 27, BROWN_D); r(d, 11, 24, 20, 25, GOLD)


def i_scanner(d):    # Metalldetektor-Tor
    r(d, 5, 4, 9, 28, STEEL); r(d, 22, 4, 26, 28, STEEL); r(d, 5, 4, 26, 8, GREY_D); r(d, 5, 4, 26, 5, GREY)
    r(d, 6, 10, 8, 26, GREY); r(d, 23, 10, 25, 26, GREY)
    r(d, 13, 5, 14, 6, (91, 181, 90)); r(d, 17, 5, 18, 6, RED); r(d, 3, 28, 11, 29, DARK); r(d, 20, 28, 28, 29, DARK)


def i_wanne(d):      # graue Wanne vom Röntgenband
    r(d, 3, 13, 28, 24, GREY); r(d, 5, 15, 26, 22, GREY_D); r(d, 3, 13, 28, 14, WHITE); r(d, 2, 15, 3, 18, GREY); r(d, 28, 15, 29, 18, GREY)
    r(d, 12, 17, 19, 20, (150, 158, 168))


def i_roentgen(d):   # Röntgengerät mit Tunnel und Bildschirm
    r(d, 3, 9, 28, 25, STEEL); r(d, 3, 9, 28, 11, GREY); r(d, 8, 15, 23, 25, DARK); r(d, 9, 16, 22, 17, (60, 68, 78))
    for x in (9, 12, 15, 18, 21):
        r(d, x, 18, x + 1, 24, (60, 68, 78))
    r(d, 19, 3, 27, 9, DARK); r(d, 20, 4, 26, 8, TEAL); r(d, 22, 5, 24, 7, (190, 250, 240)); r(d, 5, 12, 7, 13, RED); r(d, 3, 26, 28, 27, DARK)


def i_leser(d):      # Ausweisleser auf Säule mit grün/rot
    r(d, 13, 16, 18, 27, GREY_D); r(d, 10, 27, 21, 28, DARK)
    r(d, 8, 5, 23, 16, DARK); r(d, 10, 7, 21, 11, TEAL); r(d, 10, 13, 12, 14, RED); r(d, 14, 13, 16, 14, GOLD); r(d, 18, 13, 20, 14, (91, 181, 90))
    r(d, 24, 8, 26, 9, GOLD); r(d, 24, 11, 27, 12, GOLD)


def i_leckerli(d):   # Dose mit Hundeleckerli (Knochen)
    r(d, 8, 10, 23, 27, RED); r(d, 8, 10, 23, 12, RED_D); r(d, 7, 7, 24, 10, GREY); r(d, 7, 7, 24, 8, WHITE)
    r(d, 11, 17, 20, 20, WHITE); r(d, 10, 16, 12, 17, WHITE); r(d, 10, 20, 12, 21, WHITE); r(d, 19, 16, 21, 17, WHITE); r(d, 19, 20, 21, 21, WHITE)


def i_taxi(d):       # gelbes Taxi von der Seite, Tür offen
    r(d, 2, 15, 29, 23, GOLD); r(d, 2, 21, 29, 23, GOLD_D); r(d, 8, 8, 22, 15, GOLD); r(d, 10, 10, 14, 14, (150, 210, 235)); r(d, 16, 10, 20, 14, (150, 210, 235))
    r(d, 12, 5, 18, 7, WHITE); r(d, 13, 6, 17, 6, INK)
    for x in range(3, 29, 4):
        r(d, x, 18, x + 1, 19, (20, 20, 26))
    r(d, 5, 22, 10, 27, (20, 20, 26)); r(d, 7, 24, 8, 25, GREY); r(d, 21, 22, 26, 27, (20, 20, 26)); r(d, 23, 24, 24, 25, GREY)
    r(d, 28, 16, 29, 17, WHITE); r(d, 2, 16, 2, 17, RED)


def i_gong(d):       # Gong im Holzrahmen
    r(d, 4, 3, 6, 28, BROWN); r(d, 25, 3, 27, 28, BROWN); r(d, 4, 3, 27, 5, BROWN_D); r(d, 2, 27, 9, 28, BROWN_D); r(d, 22, 27, 29, 28, BROWN_D)
    r(d, 10, 9, 21, 22, GOLD); r(d, 9, 11, 22, 20, GOLD); r(d, 12, 12, 19, 19, GOLD_D); r(d, 14, 14, 17, 17, (255, 232, 140))
    r(d, 11, 6, 11, 9, GREY_D); r(d, 20, 6, 20, 9, GREY_D)


def i_ticker(d):     # Kurstafel: rote und grüne Zeilen
    r(d, 3, 4, 28, 24, (16, 20, 28)); r(d, 3, 4, 28, 5, DARK)
    for y, c, w in [(7, (91, 181, 90), 9), (10, RED, 12), (13, (91, 181, 90), 7), (16, RED, 10), (19, GOLD, 8)]:
        r(d, 5, y, 9, y + 1, WHITE); r(d, 12, y, 12 + w, y + 1, c)
    r(d, 13, 25, 18, 27, GREY_D); r(d, 9, 28, 22, 28, DARK)


def i_megafon(d):    # Megafon mit Schallwellen
    r(d, 4, 12, 9, 19, WHITE); r(d, 10, 10, 13, 21, RED); r(d, 14, 8, 17, 23, RED); r(d, 18, 6, 21, 25, WHITE); r(d, 18, 6, 21, 7, GREY)
    r(d, 6, 20, 8, 26, DARK); r(d, 24, 9, 25, 10, GOLD); r(d, 25, 14, 28, 15, GOLD); r(d, 24, 20, 25, 21, GOLD); r(d, 27, 10, 28, 11, GOLD); r(d, 27, 19, 28, 20, GOLD)


def i_plakat(d):     # Pappschild mit Faust
    r(d, 14, 20, 16, 29, BROWN); r(d, 4, 3, 27, 20, (200, 170, 110)); r(d, 4, 3, 27, 4, (226, 200, 150))
    r(d, 12, 7, 19, 13, RED); r(d, 12, 6, 13, 8, RED); r(d, 15, 5, 16, 8, RED); r(d, 18, 6, 19, 8, RED); r(d, 13, 14, 18, 17, RED)
    r(d, 6, 17, 10, 18, INK); r(d, 21, 17, 25, 18, INK)


def i_regie(d):      # Regiepult mit Monitor und Reglern, Schlüssel am Haken
    r(d, 3, 15, 28, 26, DARK); r(d, 3, 15, 28, 16, GREY_D)
    for x in (6, 10, 14, 18):
        r(d, x, 18, x, 24, GREY_D)
    r(d, 5, 19, 7, 20, RED); r(d, 9, 22, 11, 23, GOLD); r(d, 13, 18, 15, 19, TEAL); r(d, 17, 21, 19, 22, WHITE)
    r(d, 5, 4, 20, 14, (30, 34, 44)); r(d, 6, 5, 19, 12, (120, 196, 230)); r(d, 11, 7, 14, 10, GOLD)
    r(d, 23, 4, 26, 5, GREY); r(d, 24, 6, 25, 9, GOLD); r(d, 23, 9, 26, 12, GOLD); r(d, 24, 10, 25, 11, NIX); r(d, 22, 19, 26, 23, RED)


def i_zertifikat(d):  # Stapel Aktienzertifikate mit Siegel
    r(d, 6, 9, 26, 27, (226, 214, 180)); r(d, 5, 7, 25, 25, (236, 226, 196)); r(d, 4, 5, 24, 23, CREAM)
    r(d, 4, 5, 24, 6, GREEN); r(d, 4, 22, 24, 23, GREEN); r(d, 4, 5, 5, 23, GREEN); r(d, 23, 5, 24, 23, GREEN)
    r(d, 8, 9, 20, 10, INK); r(d, 8, 13, 17, 13, GREY_D); r(d, 8, 16, 15, 16, GREY_D); r(d, 17, 15, 21, 19, GOLD); r(d, 18, 16, 20, 18, RED)


def i_kanone(d):     # Konfettikanone auf Lafette, Konfetti fliegt
    r(d, 5, 13, 21, 20, RED); r(d, 5, 13, 21, 14, (214, 90, 74)); r(d, 20, 11, 24, 22, GOLD); r(d, 3, 14, 5, 19, RED_D)
    r(d, 7, 21, 9, 24, BROWN_D); r(d, 15, 21, 17, 24, BROWN_D); r(d, 5, 24, 11, 28, DARK); r(d, 7, 26, 9, 27, GREY); r(d, 13, 24, 19, 28, DARK); r(d, 15, 26, 17, 27, GREY)
    for x, y, c in [(26, 8, GOLD), (28, 12, TEAL), (27, 16, WHITE), (29, 5, RED), (25, 4, WHITE), (29, 19, GOLD), (26, 21, (91, 181, 90))]:
        r(d, x, y, x + 1, y + 1, c)


def i_glocke(d):     # die Eröffnungsglocke: Messing an der Wandplatte, mit Zugseil
    r(d, 5, 2, 26, 5, BROWN_D); r(d, 5, 2, 26, 2, BROWN); r(d, 14, 5, 17, 8, GREY_D)
    r(d, 11, 8, 20, 11, GOLD); r(d, 9, 11, 22, 19, GOLD); r(d, 7, 19, 24, 22, GOLD); r(d, 7, 21, 24, 22, GOLD_D)
    r(d, 11, 9, 13, 18, (255, 232, 140)); r(d, 19, 12, 21, 19, GOLD_D)
    r(d, 14, 23, 17, 25, GOLD_D); r(d, 15, 26, 16, 29, RED); r(d, 14, 29, 17, 30, RED_D)
    r(d, 3, 12, 4, 13, TEAL); r(d, 27, 12, 28, 13, TEAL); r(d, 2, 16, 3, 17, TEAL); r(d, 28, 16, 29, 17, TEAL)


# ---------- echte Gesichter: Rahmen, Gesicht aus sprites/<id>.png, kleines Beiwerk unten rechts ----------
def face(name, rid, badge):
    im = Image.new("RGBA", (64, 64), NIX)
    d = ImageDraw.Draw(im)
    d.rectangle((2, 2, 61, 61), fill=INK); d.rectangle((4, 4, 59, 59), fill=CREAM)
    f = Image.open(ROOT / "sprites" / f"{rid}.png").convert("RGBA").resize((54, 54), Image.NEAREST)
    im.alpha_composite(f, (5, 5))
    b = Image.new("RGBA", (16, 16), NIX)
    badge(ImageDraw.Draw(b))
    a = b.split()[3].point(lambda v: 255 if v else 0).filter(ImageFilter.MaxFilter(3))
    o = Image.new("RGBA", (16, 16), NIX); o.paste(INK, (0, 0), a); o.alpha_composite(b)
    im.alpha_composite(o.resize((32, 32), Image.NEAREST), (32, 32))
    im.save(OUT / f"{name}.png")
    print("ok", name)


def b_controller(d):
    r(d, 3, 6, 12, 10, DARK); r(d, 2, 8, 4, 12, DARK); r(d, 11, 8, 13, 12, DARK); r(d, 5, 7, 6, 8, GREY); r(d, 10, 7, 10, 7, RED); r(d, 9, 9, 9, 9, TEAL)


def b_bell(d):
    r(d, 6, 3, 9, 5, GOLD); r(d, 5, 5, 10, 9, GOLD); r(d, 4, 9, 11, 11, GOLD_D); r(d, 7, 12, 8, 13, RED)


def b_phone(d):
    r(d, 5, 2, 10, 13, DARK); r(d, 6, 3, 9, 10, (120, 196, 230)); r(d, 7, 5, 8, 8, (91, 181, 90)); r(d, 7, 12, 8, 12, GREY)


# ---------- Kulissen fürs Ergebnis ----------
def scene(name, paint):
    im = Image.new("RGB", (320, 180), (0, 0, 0))
    paint(ImageDraw.Draw(im))
    im.resize((1280, 720), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def rnd(seed):
    s = [seed]

    def f(n):
        s[0] = (s[0] * 1103515245 + 12345) & 0x7FFFFFFF
        return (s[0] >> 8) % n
    return f


def sky(d, bands):
    y = 0
    for h, c in bands:
        d.rectangle((0, y, 319, y + h - 1), fill=c)
        y += h


def tower(d, x, top, w, c, lit, f, win=(250, 220, 130), step=5):
    d.rectangle((x, top, x + w - 1, 140), fill=c)
    d.rectangle((x, top, x + w - 1, top + 1), fill=lit)
    for wy in range(top + 5, 136, step):
        for wx in range(x + 2, x + w - 3, 4):
            if f(10) < 4:
                d.rectangle((wx, wy, wx + 1, wy + 2), fill=win)


def bg_newyork(d):   # Skyline im Winterabend, vorn das Hoteldach mit der getarnten Haunebu, unten Taxis
    f = rnd(7)
    sky(d, [(30, (20, 24, 52)), (25, (34, 40, 78)), (22, (58, 52, 96)), (20, (110, 70, 100)), (18, (176, 100, 86)), (65, (224, 150, 90))])
    for x, top, w in [(0, 70, 26), (24, 48, 22), (44, 84, 30), (72, 30, 20), (90, 62, 34), (122, 40, 24), (144, 76, 28), (170, 22, 18), (186, 58, 36), (220, 44, 22), (240, 80, 30), (268, 36, 24), (290, 66, 30)]:
        tower(d, x, top, w, (28, 34, 58), (60, 70, 110), f)
    d.rectangle((178, 10, 179, 22), fill=(60, 70, 110)); d.rectangle((80, 18, 81, 30), fill=(60, 70, 110))   # Antennen
    for x, top, w in [(10, 96, 40), (60, 104, 44), (112, 90, 36), (158, 108, 50), (214, 94, 40), (262, 102, 58)]:
        tower(d, x, top, w, (16, 20, 34), (44, 52, 80), f, win=(242, 201, 76), step=6)
    d.rectangle((0, 140, 319, 179), fill=(40, 44, 52)); d.rectangle((0, 140, 319, 141), fill=(120, 128, 138))    # Dachkante
    d.rectangle((0, 150, 319, 179), fill=(58, 62, 72))
    d.ellipse((108, 128, 212, 164), fill=(22, 58, 44)); d.ellipse((110, 130, 210, 162), fill=(120, 128, 118))    # Plane über der Haunebu
    d.rectangle((110, 146, 210, 148), fill=(90, 98, 90)); d.rectangle((136, 126, 184, 132), fill=(150, 158, 146))
    for x in (120, 160, 198):
        d.rectangle((x, 160, x + 3, 166), fill=(22, 58, 44)); d.rectangle((x + 1, 161, x + 2, 165), fill=(242, 201, 76))
    for x in (20, 60, 250, 292):   # Klimaanlagen
        d.rectangle((x, 152, x + 22, 170), fill=(22, 58, 44)); d.rectangle((x + 1, 153, x + 21, 169), fill=(150, 158, 168))
        for k in range(3):
            d.rectangle((x + 3, 156 + k * 4, x + 19, 157 + k * 4), fill=(40, 46, 54))
    for k in range(150):  # Schnee
        x, y = f(320), f(180)
        d.rectangle((x, y, x, y), fill=(244, 248, 251))


def bg_boerse(d):    # Börsenfassade mit Säulen und Flagge, davor Stefans Camp und ein gelbes Taxi
    f = rnd(11)
    sky(d, [(40, (120, 140, 170)), (30, (150, 166, 190)), (30, (186, 196, 210))])
    for x, top, w in [(0, 20, 40), (38, 44, 30), (252, 30, 34), (284, 12, 36)]:
        tower(d, x, top, w, (84, 92, 110), (130, 140, 160), f, win=(200, 214, 230))
    d.rectangle((60, 26, 259, 140), fill=(22, 58, 44)); d.rectangle((62, 28, 257, 140), fill=(214, 202, 176))
    d.polygon([(60, 50), (160, 14), (259, 50)], fill=(22, 58, 44)); d.polygon([(66, 50), (160, 18), (253, 50)], fill=(236, 226, 196))
    d.rectangle((60, 50, 259, 56), fill=(181, 168, 142)); d.rectangle((60, 128, 259, 140), fill=(181, 168, 142))
    for x in range(72, 250, 30):   # Säulen
        d.rectangle((x, 56, x + 13, 128), fill=(22, 58, 44)); d.rectangle((x + 1, 57, x + 12, 127), fill=(239, 230, 208)); d.rectangle((x + 9, 57, x + 12, 127), fill=(200, 190, 166))
        d.rectangle((x + 16, 64, x + 27, 122), fill=(40, 48, 66)); d.rectangle((x + 17, 66, x + 26, 92), fill=(110, 150, 190))
    d.rectangle((148, 96, 171, 128), fill=(22, 58, 44)); d.rectangle((150, 98, 169, 128), fill=(90, 58, 30)); d.rectangle((159, 98, 160, 128), fill=(22, 58, 44))   # Tor
    d.rectangle((100, 60, 220, 84), fill=(22, 58, 44)); d.rectangle((102, 62, 218, 82), fill=(176, 59, 43))    # Banner
    for y in (65, 71, 77):
        d.rectangle((102, y, 218, y + 2), fill=(250, 250, 245))
    d.rectangle((102, 62, 146, 72), fill=(34, 48, 90))
    d.rectangle((152, 30, 168, 44), fill=(22, 58, 44)); d.rectangle((154, 32, 166, 42), fill=(242, 201, 76)); d.rectangle((158, 43, 162, 46), fill=(224, 165, 43))   # Glocke im Giebel
    d.rectangle((0, 140, 319, 179), fill=(120, 116, 108)); d.rectangle((0, 140, 319, 141), fill=(160, 154, 142)); d.rectangle((0, 164, 319, 179), fill=(70, 72, 80))
    for x, c in [(18, (91, 181, 90)), (52, (224, 165, 43)), (262, (63, 142, 245)), (292, (176, 59, 43))]:   # Zelte
        d.polygon([(x, 162), (x + 14, 142), (x + 28, 162)], fill=(22, 58, 44)); d.polygon([(x + 2, 161), (x + 14, 145), (x + 26, 161)], fill=c)
        d.polygon([(x + 10, 161), (x + 14, 152), (x + 18, 161)], fill=(40, 34, 28))
    d.rectangle((84, 144, 85, 160), fill=(90, 58, 30)); d.rectangle((66, 126, 104, 144), fill=(22, 58, 44)); d.rectangle((68, 128, 102, 142), fill=(250, 250, 245))   # Schild 99 %
    text(d, "99%", 72, 130, (176, 59, 43), 2)
    d.rectangle((186, 160, 246, 174), fill=(22, 58, 44)); d.rectangle((188, 162, 244, 172), fill=(242, 201, 76)); d.rectangle((200, 152, 232, 162), fill=(22, 58, 44))   # Taxi
    d.rectangle((202, 154, 230, 161), fill=(242, 201, 76)); d.rectangle((205, 155, 214, 160), fill=(150, 210, 235)); d.rectangle((218, 155, 227, 160), fill=(150, 210, 235))
    for x in range(190, 244, 6):
        d.rectangle((x, 166, x + 2, 167), fill=(20, 20, 26))
    for x in (196, 230):
        d.ellipse((x, 168, x + 9, 177), fill=(20, 20, 26)); d.rectangle((x + 3, 171, x + 5, 173), fill=(190, 196, 204))
    for k in range(60):   # grauer Matsch und Schnee
        x, y = f(320), 142 + f(36)
        d.rectangle((x, y, x + 1, y), fill=(200, 204, 210))


if __name__ == "__main__":
    BLACK, BLACK_D = (34, 38, 46), (20, 22, 28)
    figure("q-security", BLACK, BLACK_D, (40, 34, 30), legs=BLACK, hair_style="short", glasses="dark", extra=earpiece, collar=WHITE, mouth="flat", tie=(20, 22, 28))
    figure("q-empfang", NAVY, (22, 32, 64), (200, 150, 80), legs=NAVY, shoes=(20, 20, 26), hair_style="long", extra=headset, collar=WHITE)
    figure("q-assistent", (150, 190, 230), (110, 150, 196), (110, 70, 40), legs=(60, 66, 80), hair_style="side", extra=coffee_tray, collar=WHITE, mouth="flat", tie=RED)
    figure("q-analyst", (150, 190, 230), (110, 150, 196), (60, 44, 34), legs=(190, 176, 140), shoes=BROWN_D, hair_style="short", glasses=True, extra=vest_laptop, collar=WHITE)
    figure("q-broker", GOLD_D, (190, 130, 30), (70, 50, 40), legs=DARK, hair_style="short", extra=slips, collar=WHITE, mouth="open", arms=GOLD_D, tie=RED)
    figure("q-wolf", NAVY, (22, 32, 64), (20, 20, 26), legs=NAVY, shoes=(20, 20, 26), hair_style="slick", extra=pinstripes_phone, collar=WHITE, mouth="grin", tie=RED)
    figure("q-demonstrant", (90, 120, 70), (64, 90, 50), RED, legs=(60, 80, 130), shoes=BROWN_D, hair_style="cap", extra=protest_sign, mouth="open")
    dog()
    for n in ["plane", "oese", "lueftung", "teleskop", "kasse", "tuete", "schaufenster", "hotdog", "chart", "leinwand", "ablage", "karton", "ausweis", "pokal", "scanner", "wanne",
              "roentgen", "leser", "leckerli", "taxi", "gong", "ticker", "megafon", "plakat", "regie", "zertifikat", "kanone", "glocke"]:
        icon(f"q-{n}", globals()[f"i_{n}"])
    face("q-micha", "micha", b_controller)
    face("q-viktor", "viktor", b_bell)
    face("q-christian", "christian", b_phone)
    scene("bg-newyork", bg_newyork)
    scene("bg-boerse", bg_boerse)
