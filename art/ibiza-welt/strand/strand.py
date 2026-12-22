"""Grafik des Pakets „strand“ der Ibiza-Welt (js/ibiza/strand/): Bühnenfiguren, Strandverkäufer, Kinderclub, Michas Handtuch, Dinge.
Stil wie art/kraemer.py (Stilregeln art/README.md): 64x64, Kunst-Pixel in 2er-Schritten, dunkelgrüne Kontur, keine Verläufe.
Alles gezeichnet; echte Gesichter kommen nur aus sprites/*.png und stehen nie in diesen Bildern.
Aufruf im Projektordner: python art/ibiza-welt/strand/strand.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
SKIN, SKIN_D, BLUSH = (242, 200, 160), (214, 160, 120), (236, 150, 130)
WHITE, GOLD, TEAL, RED, PINK, BLUE = (250, 250, 250), (242, 201, 76), (63, 193, 176), (224, 99, 76), (242, 143, 176), (63, 142, 245)
DARK, WOOD, SAND = (40, 40, 47), (138, 93, 54), (240, 212, 138)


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
    print("ok", name)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def figure(name, coat, coat_d, hair, legs=(40, 50, 70), shoes=(30, 30, 36), hair_style="short", skin=SKIN, extra=None, bare_legs=False, smile=True, y=0):
    """Ganze Figur, Füße unten in der Mitte (so stellt figuren.js das Bild auf den Boden). y verschiebt (Kinder sind kleiner)."""
    im, d = new()
    leg = skin if bare_legs else legs
    r(d, 12, 24, 14, 28, leg); r(d, 17, 24, 19, 28, leg)
    if bare_legs:
        r(d, 12, 24, 14, 25, legs); r(d, 17, 24, 19, 25, legs)
    r(d, 11, 29, 14, 30, shoes); r(d, 17, 29, 20, 30, shoes)
    r(d, 9, 15 + y, 22, 24, coat); r(d, 7, 16 + y, 8, 22, coat); r(d, 23, 16 + y, 24, 22, coat)
    r(d, 9, 23, 22, 24, coat_d); r(d, 7, 23, 8, 24, skin); r(d, 23, 23, 24, 24, skin)
    r(d, 11, 5 + y, 20, 14 + y, skin); r(d, 10, 7 + y, 21, 12 + y, skin)
    r(d, 13, 9 + y, 13, 10 + y, INK); r(d, 18, 9 + y, 18, 10 + y, INK)
    r(d, 11, 11 + y, 12, 11 + y, BLUSH); r(d, 19, 11 + y, 20, 11 + y, BLUSH)
    r(d, 14, 12 + y, 17, 12 + y, (150, 60, 50)) if smile else r(d, 14, 13 + y, 17, 13 + y, (150, 60, 50))
    if hair_style == "short":
        r(d, 11, 3 + y, 20, 6 + y, hair); r(d, 10, 5 + y, 11, 8 + y, hair); r(d, 20, 5 + y, 21, 8 + y, hair)
    elif hair_style == "long":
        r(d, 11, 3 + y, 20, 6 + y, hair); r(d, 9, 5 + y, 11, 17 + y, hair); r(d, 20, 5 + y, 22, 17 + y, hair)
    elif hair_style == "tail":
        r(d, 11, 3 + y, 20, 6 + y, hair); r(d, 10, 5 + y, 11, 9 + y, hair); r(d, 20, 5 + y, 21, 9 + y, hair); r(d, 21, 3 + y, 23, 5 + y, hair); r(d, 23, 5 + y, 24, 10 + y, hair)
    elif hair_style == "cap":
        r(d, 10, 3 + y, 21, 6 + y, hair); r(d, 8, 6 + y, 14, 7 + y, hair)
    elif hair_style == "bald":
        r(d, 10, 7 + y, 11, 9 + y, hair); r(d, 20, 7 + y, 21, 9 + y, hair)
    elif hair_style == "hat":      # Strohhut der Verkäufer
        r(d, 7, 5 + y, 24, 6 + y, SAND); r(d, 11, 2 + y, 20, 5 + y, SAND); r(d, 11, 4 + y, 20, 4 + y, RED)
    if extra:
        extra(d)
    finish(im, name)


# ---------- was die Figuren halten ----------
def zylinder(d):        # Zauberer: Zylinder, Stab mit Stern
    r(d, 9, 4, 22, 5, DARK); r(d, 11, 0, 20, 4, DARK); r(d, 11, 3, 20, 3, RED)
    r(d, 25, 9, 25, 20, DARK); r(d, 25, 8, 25, 8, WHITE); r(d, 24, 5, 26, 7, GOLD); r(d, 23, 6, 27, 6, GOLD)


def mikro(d):
    r(d, 24, 12, 26, 14, DARK); r(d, 25, 15, 25, 21, (150, 160, 170))


def pendel(d):          # Hypnotiseur: Pendel, Brille mit Spiralen
    r(d, 12, 8, 14, 10, WHITE); r(d, 17, 8, 19, 10, WHITE); r(d, 13, 9, 13, 9, INK); r(d, 18, 9, 18, 9, INK)
    r(d, 26, 12, 26, 19, GOLD); r(d, 25, 20, 27, 22, GOLD)


def baelle(d):          # Akrobat: drei Bälle über dem Kopf
    r(d, 4, 3, 6, 5, RED); r(d, 14, 0, 16, 2, GOLD); r(d, 25, 3, 27, 5, TEAL)
    r(d, 7, 12, 8, 16, SKIN); r(d, 23, 12, 24, 16, SKIN)


def fackel(d):          # Feuerspucker: Fackel und Flamme
    r(d, 25, 13, 25, 22, WOOD); r(d, 24, 9, 26, 12, (242, 153, 74)); r(d, 25, 6, 25, 9, GOLD); r(d, 23, 8, 23, 10, RED); r(d, 27, 9, 27, 11, RED)
    r(d, 3, 9, 8, 11, (242, 153, 74)); r(d, 1, 10, 3, 10, GOLD)


def pfeife(d):          # Betreuerin: Pfeife, Klemmbrett
    r(d, 14, 16, 17, 17, GOLD); r(d, 23, 15, 28, 23, WOOD); r(d, 24, 17, 27, 22, WHITE)


def brillen(d):         # Brett voller Sonnenbrillen
    r(d, 23, 9, 30, 23, WOOD)
    for y in (11, 15, 19):
        r(d, 24, y, 26, y + 1, DARK); r(d, 28, y, 29, y + 1, DARK); r(d, 27, y, 27, y, GOLD)
    r(d, 1, 14, 6, 20, WOOD); r(d, 2, 15, 5, 16, GOLD); r(d, 2, 18, 5, 19, WHITE)


def tuecher(d):         # Stapel Tücher über dem Arm
    r(d, 1, 14, 8, 16, TEAL); r(d, 1, 17, 8, 19, PINK); r(d, 1, 20, 8, 22, GOLD); r(d, 2, 23, 7, 27, BLUE); r(d, 3, 15, 4, 15, WHITE); r(d, 3, 21, 4, 21, WHITE)


def obst(d):            # Korb auf dem Kopf, Melone in der Hand
    r(d, 9, 0, 22, 3, WOOD); r(d, 10, -2 + 2, 13, 1, (60, 160, 80)); r(d, 15, 0, 17, 1, GOLD); r(d, 19, 0, 21, 1, RED)
    r(d, 24, 17, 29, 21, (60, 160, 80)); r(d, 25, 18, 28, 20, RED)


def oel(d):             # Massage: Ölflasche, Handtuch
    r(d, 25, 14, 27, 21, GOLD); r(d, 25, 12, 27, 13, WHITE); r(d, 2, 16, 8, 21, WHITE); r(d, 2, 18, 8, 18, TEAL)


def zopf(d):            # Zöpfe: Perlen, Kamm
    r(d, 9, 6, 10, 20, DARK); r(d, 21, 6, 22, 20, DARK)
    for y in (9, 13, 17):
        r(d, 9, y, 10, y, GOLD); r(d, 21, y, 22, y, TEAL)
    r(d, 24, 16, 28, 17, PINK); r(d, 24, 18, 24, 20, PINK); r(d, 26, 18, 26, 20, PINK); r(d, 28, 18, 28, 20, PINK)


def luft(d):            # Luftmatratze unter dem Arm, Wasserball
    r(d, 24, 4, 29, 26, PINK); r(d, 24, 9, 29, 9, WHITE); r(d, 24, 15, 29, 15, WHITE); r(d, 24, 21, 29, 21, WHITE)
    r(d, 2, 17, 7, 22, WHITE); r(d, 2, 17, 4, 19, RED); r(d, 5, 20, 7, 22, BLUE)


def paddel(d):
    r(d, 26, 4, 26, 26, WOOD); r(d, 25, 2, 27, 7, GOLD); r(d, 25, 23, 27, 28, GOLD)


def fernglas(d):        # Rettungsschwimmer
    r(d, 12, 8, 14, 10, DARK); r(d, 17, 8, 19, 10, DARK); r(d, 15, 9, 16, 9, DARK); r(d, 14, 17, 17, 20, WHITE); r(d, 15, 17, 16, 20, RED); r(d, 14, 18, 17, 19, RED)


def klemmbrett(d):
    r(d, 23, 14, 29, 23, WOOD); r(d, 24, 16, 28, 22, WHITE); r(d, 25, 18, 27, 18, DARK); r(d, 25, 20, 27, 20, DARK); r(d, 13, 15, 18, 16, RED)


def perlen(d):          # Gastgeber der Strandclubs: Leinen, Perlenkette, Tablett
    r(d, 13, 15, 18, 15, GOLD); r(d, 15, 16, 16, 17, TEAL); r(d, 22, 18, 30, 19, (190, 196, 204)); r(d, 24, 13, 25, 17, PINK); r(d, 27, 14, 28, 17, GOLD)


def flamingo():
    """Maskottchen: ein Mensch im Flamingo-Kostüm (rosa Bauch, langer Hals, Schnabel)."""
    im, d = new()
    r(d, 13, 25, 14, 29, GOLD); r(d, 18, 25, 19, 29, GOLD); r(d, 11, 30, 15, 30, GOLD); r(d, 17, 30, 21, 30, GOLD)
    r(d, 8, 14, 23, 25, PINK); r(d, 6, 16, 7, 22, (224, 110, 150)); r(d, 24, 16, 25, 22, (224, 110, 150)); r(d, 10, 22, 21, 25, (224, 110, 150))
    r(d, 14, 6, 17, 14, PINK); r(d, 12, 1, 19, 7, PINK); r(d, 14, 3, 14, 4, INK); r(d, 18, 3, 18, 4, INK)
    r(d, 19, 5, 23, 6, GOLD); r(d, 22, 7, 23, 8, DARK)
    r(d, 13, 17, 18, 20, SKIN); r(d, 14, 18, 14, 18, INK); r(d, 17, 18, 17, 18, INK)  # das Gesicht im Bauch
    finish(im, "flamingo")


def icon(name, paint):
    im, d = new()
    paint(d)
    finish(im, name)


def i_stand(d):         # Michas Handtuch mit gebrannten Scheiben und Pappschild
    r(d, 2, 10, 29, 28, BLUE); r(d, 2, 13, 29, 14, WHITE); r(d, 2, 24, 29, 25, WHITE)
    for x, y, c in ((5, 16, WHITE), (12, 16, GOLD), (19, 16, WHITE), (8, 20, TEAL), (15, 20, WHITE), (22, 20, RED)):
        r(d, x, y, x + 4, y + 3, (200, 206, 214)); r(d, x + 1, y + 1, x + 3, y + 2, c); r(d, x + 2, y + 1, x + 2, y + 2, DARK)
    r(d, 20, 2, 29, 8, (201, 162, 74)); r(d, 22, 4, 27, 4, DARK); r(d, 22, 6, 25, 6, DARK); r(d, 24, 9, 25, 10, WOOD)


def i_scheibe(d):
    r(d, 7, 7, 24, 24, (200, 206, 214)); r(d, 9, 5, 22, 26, (200, 206, 214)); r(d, 5, 9, 26, 22, (200, 206, 214))
    r(d, 10, 10, 21, 21, (160, 220, 230)); r(d, 14, 14, 17, 17, WHITE); r(d, 15, 15, 16, 16, DARK); r(d, 9, 9, 13, 10, DARK); r(d, 9, 12, 11, 12, DARK)


def i_karton(d):
    r(d, 5, 10, 26, 26, (201, 162, 74)); r(d, 5, 10, 26, 13, (176, 130, 80)); r(d, 14, 10, 17, 26, (176, 130, 80)); r(d, 8, 17, 12, 20, WHITE); r(d, 9, 18, 11, 18, DARK)


def burg(stufe):
    def paint(d):
        r(d, 6, 22, 25, 28, SAND); r(d, 4, 26, 27, 28, (224, 190, 120))
        if stufe >= 2:
            r(d, 8, 14, 23, 22, SAND); r(d, 8, 12, 10, 14, SAND); r(d, 14, 12, 17, 14, SAND); r(d, 21, 12, 23, 14, SAND); r(d, 14, 18, 17, 22, (176, 140, 90))
        if stufe >= 3:
            r(d, 13, 5, 18, 12, SAND); r(d, 15, 1, 15, 5, WOOD); r(d, 16, 1, 19, 3, RED); r(d, 15, 8, 16, 10, (176, 140, 90)); r(d, 3, 20, 5, 22, (240, 240, 250)); r(d, 26, 21, 27, 22, PINK)
    return paint


def i_qualle(d):
    r(d, 9, 8, 22, 16, (200, 150, 230)); r(d, 11, 6, 20, 8, (200, 150, 230)); r(d, 12, 10, 14, 11, WHITE)
    for x in (10, 13, 16, 19, 21):
        r(d, x, 17, x, 24 - (x % 3), (170, 120, 210))


def i_boje(d):
    r(d, 10, 12, 21, 24, GOLD); r(d, 10, 17, 21, 19, RED); r(d, 15, 4, 16, 12, DARK); r(d, 14, 2, 17, 4, RED); r(d, 4, 25, 27, 26, (160, 220, 240))


def i_insel(d):         # Badeinsel mit zwei Handtüchern
    r(d, 2, 14, 29, 24, WOOD); r(d, 2, 14, 29, 15, (176, 130, 80)); r(d, 4, 25, 5, 28, DARK); r(d, 26, 25, 27, 28, DARK)
    r(d, 5, 16, 13, 22, RED); r(d, 5, 18, 13, 18, WHITE); r(d, 17, 16, 25, 22, WHITE); r(d, 17, 19, 25, 19, BLUE); r(d, 14, 10, 16, 13, GOLD)


def i_flaschenpost(d):
    r(d, 9, 12, 22, 20, (150, 210, 190)); r(d, 22, 14, 26, 18, (150, 210, 190)); r(d, 27, 15, 28, 17, WOOD); r(d, 12, 14, 19, 18, WHITE); r(d, 13, 16, 17, 16, DARK)


def i_fischer(d):       # Fischerboot mit Fischer (gezeichnet)
    r(d, 2, 18, 29, 25, BLUE); r(d, 4, 26, 27, 27, (40, 100, 190)); r(d, 2, 18, 29, 19, WHITE)
    r(d, 13, 9, 18, 17, (60, 160, 80)); r(d, 13, 4, 18, 9, SKIN); r(d, 12, 2, 19, 4, DARK); r(d, 14, 6, 14, 6, INK); r(d, 17, 6, 17, 6, INK)
    r(d, 23, 3, 23, 18, WOOD); r(d, 24, 4, 28, 4, (200, 206, 214)); r(d, 28, 5, 28, 12, (200, 206, 214))


def i_muschel(d):
    r(d, 8, 10, 23, 22, (250, 226, 200)); r(d, 10, 8, 21, 10, (250, 226, 200)); r(d, 12, 22, 19, 24, (236, 190, 160))
    for x in (11, 15, 16, 20):
        r(d, x, 10, x, 21, (236, 190, 160))


def i_kette(d):
    for x, y in ((6, 8), (4, 13), (6, 18), (10, 22), (15, 24), (20, 22), (24, 18), (26, 13), (24, 8)):
        r(d, x, y, x + 2, y + 2, (250, 226, 200)); r(d, x + 1, y + 1, x + 1, y + 1, PINK)


def i_matratze(d):
    r(d, 4, 8, 27, 24, PINK); r(d, 4, 8, 27, 12, (224, 110, 150))
    for y in (15, 19, 23):
        r(d, 4, y, 27, y, WHITE)


def i_ball(d):
    r(d, 8, 8, 23, 23, WHITE); r(d, 10, 6, 21, 25, WHITE); r(d, 6, 10, 25, 21, WHITE)
    r(d, 8, 8, 15, 15, RED); r(d, 16, 16, 23, 23, BLUE); r(d, 16, 8, 23, 15, GOLD)


def i_urkunde(d):       # Ferienwohnrecht
    r(d, 5, 5, 26, 27, (250, 246, 230)); r(d, 5, 5, 26, 6, GOLD); r(d, 8, 9, 23, 10, DARK); r(d, 8, 13, 21, 13, (150, 150, 150)); r(d, 8, 16, 23, 16, (150, 150, 150)); r(d, 8, 19, 18, 19, (150, 150, 150))
    r(d, 19, 20, 24, 25, RED); r(d, 20, 26, 21, 28, RED); r(d, 23, 26, 24, 28, RED)


def i_schild(d):        # Namensschild
    r(d, 4, 10, 27, 22, WHITE); r(d, 4, 10, 27, 13, RED); r(d, 7, 16, 22, 17, DARK); r(d, 7, 19, 16, 19, (150, 150, 150)); r(d, 14, 6, 17, 10, (150, 160, 170))


def i_zettel(d):
    r(d, 7, 4, 24, 28, (250, 246, 230)); r(d, 9, 7, 22, 8, PINK); r(d, 9, 11, 20, 11, DARK); r(d, 9, 14, 22, 14, DARK); r(d, 9, 17, 18, 17, DARK); r(d, 9, 20, 21, 20, DARK); r(d, 16, 23, 22, 26, TEAL)


def i_brille(d):
    r(d, 3, 12, 13, 19, DARK); r(d, 18, 12, 28, 19, DARK); r(d, 14, 13, 17, 14, GOLD); r(d, 5, 13, 8, 14, GOLD); r(d, 20, 13, 23, 14, GOLD); r(d, 1, 12, 2, 13, GOLD); r(d, 29, 12, 30, 13, GOLD)


def i_uhr(d):
    r(d, 12, 2, 19, 29, WOOD); r(d, 8, 9, 23, 22, GOLD); r(d, 10, 11, 21, 20, WHITE); r(d, 15, 12, 15, 16, DARK); r(d, 15, 16, 19, 16, DARK)


def i_tuch(d):
    r(d, 4, 6, 27, 26, TEAL); r(d, 4, 6, 27, 8, WHITE); r(d, 4, 24, 27, 26, WHITE); r(d, 11, 13, 19, 16, (120, 150, 200)); r(d, 19, 11, 22, 13, (120, 150, 200)); r(d, 9, 16, 11, 18, (120, 150, 200))


def i_pendel(d):
    r(d, 15, 2, 16, 18, GOLD); r(d, 12, 18, 19, 25, GOLD); r(d, 14, 20, 17, 23, WHITE); r(d, 15, 21, 16, 22, DARK)


def i_bild(d):          # Viktors Bild aus dem Kinderclub
    r(d, 3, 5, 28, 26, WOOD); r(d, 5, 7, 26, 24, WHITE); r(d, 8, 12, 14, 24, (150, 160, 170)); r(d, 16, 9, 23, 24, (150, 160, 170)); r(d, 10, 14, 12, 16, GOLD); r(d, 18, 12, 21, 14, GOLD); r(d, 12, 21, 13, 24, DARK)


def i_kuchen(d):
    r(d, 6, 14, 25, 24, (242, 226, 182)); r(d, 6, 12, 25, 14, WHITE); r(d, 6, 18, 25, 19, RED); r(d, 14, 8, 17, 11, RED); r(d, 3, 25, 28, 26, (190, 196, 204))


def i_blatt(d):         # Flipchartblatt mit Pyramide
    r(d, 5, 3, 26, 28, WHITE); r(d, 15, 7, 16, 9, RED); r(d, 13, 10, 18, 12, RED); r(d, 11, 13, 20, 15, GOLD); r(d, 9, 16, 22, 18, GOLD); r(d, 7, 19, 24, 21, TEAL); r(d, 9, 24, 20, 24, DARK)


def i_fisch(d):
    r(d, 6, 12, 21, 20, (120, 170, 210)); r(d, 9, 10, 18, 22, (120, 170, 210)); r(d, 22, 10, 25, 13, (90, 140, 190)); r(d, 22, 19, 25, 22, (90, 140, 190)); r(d, 20, 14, 23, 18, (90, 140, 190))
    r(d, 9, 17, 18, 20, WHITE); r(d, 9, 13, 10, 14, INK); r(d, 13, 11, 13, 16, (90, 140, 190))


def i_riff(d):          # Riff unter Wasser: Steine, Koralle, zwei Fische
    r(d, 3, 18, 28, 27, (90, 110, 130)); r(d, 7, 14, 14, 18, (90, 110, 130)); r(d, 18, 15, 25, 18, (110, 130, 150)); r(d, 9, 8, 10, 14, RED); r(d, 7, 10, 12, 11, RED); r(d, 21, 9, 22, 15, PINK); r(d, 19, 11, 24, 12, PINK)
    r(d, 13, 4, 17, 6, GOLD); r(d, 18, 5, 18, 5, GOLD); r(d, 5, 21, 8, 22, TEAL); r(d, 16, 22, 21, 23, (60, 160, 80))


def i_horizont(d):      # die ganze Anlage, winzig, von weit draußen
    r(d, 2, 20, 29, 25, (160, 220, 240)); r(d, 2, 17, 29, 19, SAND); r(d, 5, 11, 12, 16, WHITE); r(d, 14, 9, 20, 16, WHITE); r(d, 22, 12, 27, 16, WHITE)
    for x in (6, 9, 15, 18, 23, 25):
        r(d, x, 13, x, 14, BLUE)
    r(d, 13, 12, 13, 16, WOOD); r(d, 11, 10, 15, 11, (60, 160, 80)); r(d, 4, 22, 9, 22, WHITE); r(d, 18, 23, 24, 23, WHITE)


def flagge(farbe):
    def paint(d):
        r(d, 9, 2, 10, 29, WOOD); r(d, 11, 3, 25, 12, farbe); r(d, 11, 5, 23, 5, tuple(min(255, v + 40) for v in farbe)); r(d, 6, 28, 13, 30, SAND)
    return paint


def i_netz(d):          # Volleyballnetz mit Ball
    r(d, 2, 8, 3, 29, WOOD); r(d, 28, 8, 29, 29, WOOD); r(d, 4, 9, 27, 10, WHITE); r(d, 4, 17, 27, 18, WHITE)
    for x in range(6, 27, 4):
        r(d, x, 11, x, 16, WHITE)
    r(d, 13, 1, 18, 6, GOLD); r(d, 15, 1, 16, 6, WHITE)


if __name__ == "__main__":
    figure("zauberer", DARK, (24, 24, 30), (40, 30, 26), legs=DARK, extra=zylinder)
    figure("saengerin", RED, (176, 59, 43), (240, 214, 130), legs=RED, shoes=GOLD, hair_style="long", extra=mikro)
    figure("moderator", GOLD, (224, 165, 43), (70, 50, 40), legs=BLUE, shoes=WHITE, extra=mikro)
    figure("hypnotiseur", (120, 70, 170), (90, 50, 130), (220, 220, 226), legs=DARK, hair_style="bald", extra=pendel, smile=False)
    figure("akrobat", TEAL, (40, 150, 140), (60, 40, 30), legs=TEAL, shoes=WHITE, extra=baelle)
    figure("feuerspucker", (176, 59, 43), (140, 40, 30), (30, 30, 36), legs=DARK, hair_style="tail", skin=SKIN_D, extra=fackel)
    figure("betreuerin", (242, 153, 74), (214, 120, 50), (120, 70, 40), legs=BLUE, shoes=WHITE, hair_style="tail", extra=pfeife, bare_legs=True)
    figure("kind-a", GOLD, (224, 165, 43), (120, 70, 40), legs=BLUE, shoes=RED, bare_legs=True, y=6)
    figure("kind-b", PINK, (224, 110, 150), (240, 214, 130), legs=TEAL, shoes=WHITE, hair_style="long", bare_legs=True, y=6)
    figure("brillenmann", WHITE, (206, 212, 220), (30, 30, 36), legs=(90, 110, 150), hair_style="hat", skin=SKIN_D, extra=brillen, bare_legs=True)
    figure("tuchfrau", (155, 107, 223), (120, 80, 180), (30, 30, 36), legs=(155, 107, 223), hair_style="long", skin=SKIN_D, extra=tuecher)
    figure("obstmann", (60, 160, 80), (40, 130, 60), (30, 30, 36), legs=SAND, hair_style="bald", skin=SKIN_D, extra=obst, bare_legs=True)
    figure("masseurin", WHITE, (206, 212, 220), (60, 40, 30), legs=WHITE, shoes=WHITE, hair_style="tail", extra=oel)
    figure("zopffrau", PINK, (224, 110, 150), DARK, legs=GOLD, hair_style="short", skin=SKIN_D, extra=zopf, bare_legs=True)
    figure("luftmann", BLUE, (40, 100, 190), (150, 150, 156), legs=RED, hair_style="hat", extra=luft, bare_legs=True)
    figure("verleiher", TEAL, (40, 150, 140), (150, 150, 156), legs=SAND, hair_style="cap", skin=SKIN_D, extra=paddel, bare_legs=True)
    figure("retter", RED, (176, 59, 43), (240, 214, 130), legs=RED, hair_style="short", extra=fernglas, bare_legs=True)
    figure("gastgeber", (250, 246, 230), (214, 206, 180), (60, 40, 30), legs=(214, 206, 180), shoes=WOOD, hair_style="tail", skin=SKIN_D, extra=perlen)
    figure("assistent", WHITE, (206, 212, 220), (70, 50, 40), legs=DARK, hair_style="short", extra=klemmbrett)
    flamingo()
    for n, f in [("stand", i_stand), ("scheibe", i_scheibe), ("karton", i_karton), ("burg-1", burg(1)), ("burg-2", burg(2)), ("burg-3", burg(3)), ("qualle", i_qualle),
                 ("boje", i_boje), ("insel", i_insel), ("flaschenpost", i_flaschenpost), ("fischer", i_fischer), ("muschel", i_muschel), ("kette", i_kette),
                 ("matratze", i_matratze), ("ball", i_ball), ("urkunde", i_urkunde), ("schild", i_schild), ("zettel", i_zettel), ("brille", i_brille), ("uhr", i_uhr),
                 ("tuch", i_tuch), ("pendel", i_pendel), ("bild", i_bild), ("kuchen", i_kuchen), ("blatt", i_blatt),
                 ("fisch", i_fisch), ("riff", i_riff), ("horizont", i_horizont), ("netz", i_netz), ("flagge-gruen", flagge((60, 160, 80))), ("flagge-gelb", flagge(GOLD)), ("flagge-rot", flagge(RED))]:
        icon(n, f)
