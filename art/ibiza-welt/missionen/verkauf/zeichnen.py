"""Figuren und Gegenstände der Missionen „Strandverkauf“ und „Unlimited Credits“ (js/ibiza/missionen/verkauf/).
Stil der q-*.png: 64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur. Aufruf: python art/ibiza-welt/missionen/verkauf/zeichnen.py
Echte Gesichter (Micha, Ramona, Christian, Hildegard, Viktor, Maita) kommen aus sprites/, hier entstehen nur Statisten und Dinge.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
SKIN, TAN, RED, DARK = (242, 200, 160), (222, 168, 118), (236, 128, 104), (150, 100, 70)
WHITE, PAPER, BLACK, GREY = (250, 248, 240), (244, 232, 200), (34, 34, 40), (150, 156, 162)
GOLD, ORANGE, BLUE, TEAL, PINK, GREEN, PURPLE, BROWN = (242, 201, 76), (242, 153, 74), (63, 142, 245), (63, 193, 176), (242, 155, 200), (91, 181, 90), (150, 90, 200), (138, 90, 50)


def neu():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def fertig(im, name):
    a = im.split()[3].point(lambda v: 255 if v else 0)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    out.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def figur(name, haut=SKIN, hemd=None, hose=BLUE, haar=BROWN, frisur="kurz", brille=None, extra=None, beine=None):
    """Strandfigur: hemd None = Oberkörper frei, 'anzug' = Badeanzug in Hosenfarbe."""
    im, d = neu()
    top = haut if hemd is None else hose if hemd == "anzug" else hemd
    r(d, 12, 24, 14, 28, beine or haut); r(d, 17, 24, 19, 28, beine or haut)      # Beine
    r(d, 11, 28, 14, 29, BROWN); r(d, 17, 28, 20, 29, BROWN)                      # Schlappen
    r(d, 10, 15, 21, 23, top); r(d, 8, 16, 9, 22, top if hemd not in (None, "anzug") else haut); r(d, 22, 16, 23, 22, top if hemd not in (None, "anzug") else haut)
    r(d, 8, 22, 9, 23, haut); r(d, 22, 22, 23, 23, haut)
    r(d, 10, 21, 21, 24, hose)
    if hemd == "anzug":
        r(d, 13, 15, 18, 15, haut)
    r(d, 11, 5, 20, 14, haut); r(d, 10, 7, 21, 12, haut)
    r(d, 13, 9, 13, 10, INK); r(d, 18, 9, 18, 10, INK); r(d, 14, 12, 17, 12, (150, 60, 50))
    if frisur == "kurz":
        r(d, 11, 3, 20, 5, haar); r(d, 10, 5, 11, 8, haar); r(d, 20, 5, 21, 8, haar)
    elif frisur == "lang":
        r(d, 11, 3, 20, 6, haar); r(d, 9, 5, 11, 16, haar); r(d, 20, 5, 22, 16, haar)
    elif frisur == "dutt":
        r(d, 11, 3, 20, 6, haar); r(d, 10, 5, 11, 9, haar); r(d, 20, 5, 21, 9, haar); r(d, 14, 1, 17, 3, haar)
    elif frisur == "glatze":
        r(d, 10, 8, 11, 10, haar); r(d, 20, 8, 21, 10, haar)
    elif frisur == "stroh":
        r(d, 7, 5, 24, 6, GOLD); r(d, 11, 2, 20, 5, GOLD); r(d, 11, 4, 20, 4, RED)
    elif frisur == "kappe":
        r(d, 10, 3, 21, 6, haar); r(d, 19, 6, 25, 7, haar)
    elif frisur == "krone":
        r(d, 11, 4, 20, 5, haar); r(d, 11, 2, 20, 4, GOLD); [r(d, x, 0, x + 1, 2, GOLD) for x in (11, 15, 19)]
    if brille:
        r(d, 12, 8, 15, 10, brille); r(d, 17, 8, 20, 10, brille); r(d, 15, 9, 17, 9, brille)
    if extra:
        extra(d)
    fertig(im, name)


# ---------- Gäste am Strand ----------
figur("gast-raetsel", hemd="anzug", hose=PINK, haar=(214, 214, 220), frisur="dutt", brille=(90, 90, 110), extra=lambda d: (r(d, 21, 16, 28, 23, WHITE), [r(d, x, y, x, y, INK) for x in (22, 24, 26) for y in (17, 19, 21)]))
figur("gast-vater", haut=RED, hose=GREEN, haar=BROWN, extra=lambda d: (r(d, 23, 14, 29, 20, ORANGE), r(d, 23, 14, 29, 15, BLUE), r(d, 26, 11, 26, 14, GREY)))
figur("gast-kegel", haut=RED, hemd=(230, 230, 236), hose=BLACK, haar=GREY, frisur="glatze", extra=lambda d: (r(d, 24, 18, 29, 23, PURPLE), r(d, 26, 19, 26, 19, BLACK), r(d, 13, 17, 18, 17, BLUE)))
figur("gast-selfie", haut=TAN, hemd="anzug", hose=TEAL, haar=GOLD, frisur="lang", brille=BLACK, extra=lambda d: (r(d, 24, 6, 24, 20, GREY), r(d, 22, 2, 27, 8, BLACK), r(d, 23, 3, 26, 7, (140, 210, 240))))
figur("gast-student", haut=SKIN, hemd=PURPLE, hose=BROWN, haar=(120, 70, 40), frisur="lang", extra=lambda d: (r(d, 14, 13, 17, 14, (120, 70, 40)), r(d, 15, 18, 16, 20, GOLD)))
figur("gast-banker", haut=SKIN, hose=BLUE, haar=BLACK, brille=(90, 90, 110), extra=lambda d: (r(d, 13, 15, 18, 15, WHITE), r(d, 15, 16, 16, 21, (176, 59, 43)), r(d, 23, 20, 29, 25, BROWN), r(d, 25, 19, 27, 19, BLACK)))
figur("gast-braeutigam", haut=RED, hemd=WHITE, hose=PINK, haar=BROWN, frisur="krone", extra=lambda d: (r(d, 11, 16, 20, 17, PINK), r(d, 24, 14, 27, 20, GOLD), r(d, 24, 12, 27, 14, WHITE)))
figur("gast-lehrer", haut=SKIN, hemd=(200, 190, 150), hose=BROWN, haar=GREY, brille=(90, 90, 110), extra=lambda d: (r(d, 21, 15, 28, 21, GREEN), r(d, 22, 16, 27, 17, WHITE), r(d, 11, 26, 14, 28, WHITE), r(d, 17, 26, 20, 28, WHITE)))
figur("gast-thermos", haut=SKIN, hemd=(176, 59, 43), hose=BLUE, haar=(120, 60, 60), frisur="stroh", extra=lambda d: (r(d, 24, 13, 28, 23, TEAL), r(d, 25, 11, 27, 13, WHITE)))
figur("gast-surfer", haut=DARK, hose=ORANGE, haar=GOLD, frisur="lang", extra=lambda d: (r(d, 25, 4, 29, 28, WHITE), r(d, 26, 2, 28, 4, WHITE), r(d, 27, 4, 27, 28, BLUE)))
figur("gast-fernglas", haut=TAN, hemd=(120, 130, 80), hose=(90, 100, 60), haar=WHITE, frisur="stroh", extra=lambda d: (r(d, 11, 8, 15, 12, BLACK), r(d, 17, 8, 21, 12, BLACK), r(d, 12, 9, 14, 11, (140, 210, 240)), r(d, 18, 9, 20, 11, (140, 210, 240)), r(d, 15, 9, 17, 10, BLACK)))
figur("streife", haut=TAN, hemd=(220, 232, 90), hose=(36, 44, 84), haar=(36, 44, 84), frisur="kappe", brille=BLACK, beine=(36, 44, 84), extra=lambda d: (r(d, 10, 18, 21, 19, WHITE), r(d, 23, 21, 24, 27, BLACK)))
figur("sonde", haut=SKIN, hemd=(200, 190, 150), hose=(110, 100, 70), haar=(110, 100, 70), frisur="stroh", extra=lambda d: (d.line((23, 20, 28, 27), fill=GREY, width=1), r(d, 25, 27, 31, 29, ORANGE), r(d, 9, 7, 10, 11, BLACK), r(d, 21, 7, 22, 11, BLACK)))
figur("englaender", haut=RED, hemd=WHITE, hose=(176, 59, 43), haar=(200, 130, 60), extra=lambda d: (r(d, 15, 15, 16, 20, (176, 59, 43)), r(d, 10, 17, 21, 18, (176, 59, 43)), r(d, 23, 15, 27, 21, GOLD), r(d, 23, 13, 27, 15, WHITE)))
# ---------- Leute in der Boutique ----------
figur("verkaeuferin", hemd=BLACK, hose=BLACK, haar=(80, 40, 40), frisur="dutt", beine=BLACK, extra=lambda d: (r(d, 13, 15, 18, 16, WHITE), r(d, 11, 18, 14, 19, GOLD), r(d, 22, 17, 27, 22, (140, 210, 240))))
figur("kundin", haut=TAN, hemd=ORANGE, hose=WHITE, haar=BLACK, frisur="lang", extra=lambda d: (r(d, 23, 18, 28, 24, BROWN), r(d, 24, 16, 27, 17, BROWN)))
figur("touristin", haut=RED, hemd=TEAL, hose=(200, 190, 150), haar=GREY, frisur="stroh", extra=lambda d: (r(d, 13, 17, 18, 21, BLACK), r(d, 15, 18, 16, 20, (140, 210, 240))))
figur("tourist", haut=RED, hemd=(230, 110, 80), hose=(120, 130, 80), haar=GREY, frisur="kappe", brille=BLACK, extra=lambda d: (r(d, 11, 17, 12, 18, GOLD), r(d, 16, 19, 17, 20, GOLD), r(d, 19, 16, 20, 17, GOLD), r(d, 23, 14, 23, 24, GREY), r(d, 22, 10, 28, 14, RED)))
figur("reiseleiterin", haut=TAN, hemd=(63, 142, 245), hose=(36, 44, 84), haar=(176, 59, 43), frisur="lang", beine=(36, 44, 84), extra=lambda d: (r(d, 24, 1, 24, 22, GREY), r(d, 25, 1, 30, 6, GOLD), r(d, 13, 16, 18, 17, WHITE)))


# ---------- Dinge ----------
def ding(name, *teile):
    im, d = neu()
    for t in teile:
        if callable(t):
            t(d)
        else:
            r(d, *t)
    fertig(im, name)


def ps3(d, x, y):
    r(d, x, y, x + 13, y + 7, BLACK); r(d, x + 1, y - 1, x + 12, y, (70, 70, 80)); r(d, x + 2, y + 5, x + 11, y + 5, GREY)
    r(d, x + 5, y + 1, x + 8, y + 4, ORANGE); r(d, x + 6, y + 1, x + 6, y + 4, WHITE)


ding("wallet", lambda d: ps3(d, 9, 12), (12, 20, 19, 21, GOLD))
ding("bollerwagen", (4, 14, 25, 22, BROWN), (4, 14, 25, 15, (180, 120, 70)), lambda d: ps3(d, 5, 7), lambda d: ps3(d, 11, 5), (6, 23, 10, 27, BLACK), (19, 23, 23, 27, BLACK), (8, 25, 8, 25, GREY), (21, 25, 21, 25, GREY), lambda d: d.line((26, 18, 30, 10), fill=GREY, width=1))
ding("haufen", lambda d: d.ellipse((5, 15, 26, 27), fill=(226, 196, 130)), lambda d: d.ellipse((9, 13, 22, 21), fill=(240, 214, 152)), (13, 11, 18, 14, BLACK), (15, 8, 15, 11, GREY), (16, 7, 20, 10, ORANGE))
ding("muschel", lambda d: d.pieslice((3, 6, 28, 36), 180, 360, fill=BLUE), lambda d: d.pieslice((9, 6, 22, 36), 180, 360, fill=WHITE), lambda d: d.pieslice((12, 10, 19, 32), 180, 360, fill=(40, 60, 90)), (3, 21, 28, 22, ORANGE))
ding("kuehlbox", (6, 14, 25, 26, BLUE), (6, 11, 25, 14, WHITE), (6, 18, 25, 19, WHITE), (10, 7, 13, 11, GREY), (15, 6, 18, 11, GREY), (10, 8, 13, 9, GOLD), (15, 7, 18, 8, GOLD))
ding("eis", (12, 15, 19, 18, ORANGE), (13, 19, 18, 22, ORANGE), (15, 23, 16, 26, ORANGE), lambda d: d.ellipse((9, 8, 16, 15), fill=PINK), lambda d: d.ellipse((15, 8, 22, 15), fill=WHITE), lambda d: d.ellipse((12, 3, 19, 10), fill=BROWN))
ding("eisfahrrad", (5, 12, 20, 22, WHITE), (5, 12, 20, 14, PINK), (8, 16, 11, 20, PINK), (14, 16, 17, 20, BROWN), lambda d: d.ellipse((5, 21, 13, 29), outline=BLACK, width=2), lambda d: d.ellipse((20, 21, 28, 29), outline=BLACK, width=2), (20, 18, 25, 19, GREY), (23, 12, 24, 18, GREY), (12, 3, 12, 12, GREY), (5, 2, 19, 5, RED), (9, 2, 11, 5, WHITE), (15, 2, 17, 5, WHITE))
ding("volleyball", lambda d: d.ellipse((7, 7, 24, 24), fill=WHITE), lambda d: d.arc((2, 7, 16, 24), 300, 60, fill=BLUE), lambda d: d.arc((15, 7, 29, 24), 120, 240, fill=GOLD), (8, 15, 23, 15, BLUE))
ding("sandburg", (5, 18, 26, 27, (226, 196, 130)), (5, 11, 10, 18, (240, 214, 152)), (21, 11, 26, 18, (240, 214, 152)), (12, 9, 19, 18, (240, 214, 152)), (14, 21, 17, 27, BROWN), (15, 3, 15, 9, BROWN), (16, 3, 20, 6, ORANGE), (8, 21, 11, 23, BLACK), (20, 21, 23, 23, BLACK))
ding("mms", (8, 10, 23, 26, (180, 60, 40)), (8, 10, 23, 12, GOLD), (11, 16, 13, 18, GREEN), (16, 15, 18, 17, BLUE), (13, 21, 15, 23, ORANGE), (18, 20, 20, 22, GOLD), (5, 27, 26, 28, (226, 196, 130)))
ding("trio", *[t for x, h in ((2, BLUE), (11, WHITE), (20, (176, 59, 43))) for t in ((x + 1, 8, x + 8, 16, RED), (x + 1, 6, x + 8, 8, (200, 130, 60)), (x + 3, 11, x + 3, 12, INK), (x + 6, 11, x + 6, 12, INK), (x + 3, 14, x + 6, 14, WHITE), (x, 17, x + 9, 25, h), (x + 2, 26, x + 3, 29, RED), (x + 6, 26, x + 7, 29, RED))])
for n, c, b in (("tuete-a", PINK, WHITE), ("tuete-b", TEAL, GOLD), ("tuete-c", GOLD, (176, 59, 43))):
    ding(n, (8, 12, 23, 27, c), (8, 12, 23, 13, WHITE), (12, 6, 13, 12, b), (18, 6, 19, 12, b), (12, 6, 19, 7, b), (12, 17, 19, 22, b))
ding("w-hut", (4, 19, 27, 21, GOLD), (9, 11, 22, 19, GOLD), (9, 16, 22, 17, RED))
ding("w-tasche", (6, 13, 25, 25, (176, 59, 43)), (6, 13, 25, 15, (120, 40, 30)), (14, 15, 17, 18, GOLD), (10, 6, 11, 13, BROWN), (20, 6, 21, 13, BROWN), (10, 6, 21, 7, BROWN))
ding("w-kleid", (12, 4, 13, 8, PINK), (18, 4, 19, 8, PINK), (11, 8, 20, 15, PINK), (12, 15, 19, 16, GOLD), (9, 17, 22, 22, PINK), (7, 22, 24, 27, PINK))
ding("w-brille", (4, 12, 14, 20, BLACK), (17, 12, 27, 20, BLACK), (14, 14, 17, 15, GOLD), (6, 14, 9, 16, (140, 210, 240)), (19, 14, 22, 16, (140, 210, 240)))
ding("w-parfum", (9, 14, 22, 27, PURPLE), (11, 16, 14, 25, (200, 160, 230)), (13, 9, 18, 14, GOLD), (14, 5, 17, 9, WHITE))
ding("w-andenken", (6, 20, 25, 26, BROWN), lambda d: d.ellipse((8, 8, 23, 22), fill=(140, 210, 240)), (11, 16, 20, 20, GREEN), (13, 13, 14, 16, WHITE), (17, 11, 18, 16, WHITE))
ding("w-tuch", (6, 7, 25, 25, TEAL), (6, 10, 25, 12, WHITE), (6, 18, 25, 20, WHITE), (6, 26, 7, 28, TEAL), (12, 26, 13, 28, TEAL), (18, 26, 19, 28, TEAL), (24, 26, 25, 28, TEAL))
ding("spiegel", (8, 3, 23, 26, GOLD), (10, 5, 21, 24, (170, 220, 240)), (12, 7, 13, 14, WHITE), (15, 7, 15, 11, WHITE), (6, 27, 25, 28, BROWN))
ding("kasse", (6, 15, 25, 26, (60, 70, 80)), (8, 7, 20, 15, (90, 100, 110)), (10, 9, 18, 12, GREEN), (22, 11, 25, 15, WHITE), (8, 18, 11, 20, PAPER), (13, 18, 16, 20, PAPER), (18, 18, 21, 20, PAPER), (8, 23, 23, 24, GOLD))
ding("schild", (4, 6, 27, 20, GOLD), (6, 8, 25, 18, PAPER), (8, 10, 23, 11, INK), (10, 14, 21, 15, INK), (14, 21, 17, 29, BROWN))
ding("quittung", (10, 2, 21, 28, WHITE), *[(12, y, 19, y, GREY) for y in range(5, 24, 3)], (12, 25, 19, 26, (176, 59, 43)))
