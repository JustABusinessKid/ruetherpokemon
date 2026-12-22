"""Sommerfest auf der Schanze, Agent B: alle Bilder der Welt-Hälfte, gezeichnet mit Pillow (kein Bildgenerator, keine Fotos).
Stil wie art/kraemer.py: Kunst-Pixel in 2er-Schritten, dunkelgrüne Kontur, Palette der Pixel-Kneipe.
Aufruf im Projektordner: python -B art/jahr/m06-sommerfest/b/zeichnen.py

  bg-grillplatz.png   Kulisse der Arena „Grillplatz der Rubberts“ (1280x720)
  bg-schanze.png      Wiese der Schanze für den Screen „Schanzen-Ausbau“ (640x360), die Stücke liegen als eigene Bilder darüber
  boss-tisch.png      Wut-Phase: alle drei Rubberts am Tisch (aus den Figuren des Fundaments zusammengesetzt)
  st-<stück>-<1..3>.png  die sechs Stücke in drei Stufen (64x64)
  mat-<material>.png  Material-Icons, mat-selten.png für die seltenen Teile
  skin-sommerfest-<rüther>.png  Overlay Sonnenbrille und Hawaiihemd (64x64 = Rahmen 1:1, das echte Gesicht bleibt frei)
  icon-eiswagen.png, deko-schirm.png, deko-wespe.png  Stops, Sonnenschirm an den Markern, Wespen um Ramona
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
ART = OUT.parents[2]
INK = (22, 58, 44, 255)
CREAM, PAPER2, BRICK, BRICK_D, GREEN, GREEN_D = (244, 232, 200), (232, 215, 168), (176, 59, 43), (132, 44, 34), (47, 107, 79), (31, 74, 54)
AMBER, GOLD, TEAL, NIGHT, WOOD, WOOD_D = (224, 165, 43), (242, 201, 76), (63, 193, 176), (27, 43, 75), (150, 100, 56), (90, 58, 30)
WHITE, GREY, GREY_D, BLACK, PINK, BLUE = (250, 248, 240), (150, 156, 160), (96, 102, 108), (26, 28, 34), (229, 143, 176), (86, 160, 220)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def kontur(im):
    """Dunkelgrüne Kontur um alles Deckende."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    return out


def icon(name, paint, size=32, scale=2, outline=True):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    paint(ImageDraw.Draw(im))
    if outline:
        im = kontur(im)
    im.resize((size * scale, size * scale), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


# ---------- Kulissen ----------
def wiese(d, haus):
    """Abendlicht, ferne Bäume, Hecke, Zaun, Rasen mit Mähstreifen (320x180 Kunst-Pixel)."""
    for y0, y1, c in [(0, 26, (243, 206, 140)), (27, 50, (246, 222, 162)), (51, 90, (249, 236, 194))]:
        r(d, 0, y0, 319, y1, c)
    d.ellipse((246, 12, 276, 42), fill=(252, 244, 214))
    for x0, y0, w in [(30, 14, 46), (150, 30, 60), (200, 8, 30)]:   # Wolken als Streifen
        r(d, x0, y0, x0 + w, y0 + 3, WHITE); r(d, x0 + 6, y0 - 3, x0 + w - 10, y0, WHITE)
    for i, x in enumerate(range(-8, 330, 13)):                      # ferne Bäume
        top = 58 + (i * 7) % 11
        d.ellipse((x, top, x + 24, top + 34), fill=GREEN if i % 2 else (58, 122, 88))
    r(d, 0, 84, 319, 97, GREEN_D)                                   # Hecke
    for i, x in enumerate(range(2, 320, 6)):
        r(d, x, 85 + (i * 5) % 9, x + 1, 86 + (i * 5) % 9, GREEN)
    if haus:                                                        # die Schanze: Backsteinhaus links hinten
        r(d, 8, 40, 86, 96, BRICK)
        for y in range(44, 96, 6):
            r(d, 8, y, 86, y, BRICK_D)
            for x in range(12 + (y // 6 % 2) * 6, 86, 12):
                r(d, x, y - 5, x, y, BRICK_D)
        d.polygon([(2, 42), (47, 14), (92, 42)], fill=(70, 52, 48)); d.polygon([(10, 42), (47, 20), (84, 42)], fill=(96, 70, 60))
        r(d, 20, 54, 36, 70, AMBER); r(d, 27, 54, 28, 70, WOOD_D); r(d, 20, 61, 36, 62, WOOD_D)      # Fenster, Licht an
        r(d, 54, 62, 70, 96, WOOD_D); r(d, 56, 64, 68, 96, WOOD); r(d, 65, 80, 66, 81, GOLD)        # Tür
    for i, y in enumerate(range(97, 180, 12)):                      # Rasen
        r(d, 0, y, 319, y + 11, (104, 164, 88) if i % 2 else (92, 152, 80))
    for i in range(70):                                             # Grasbüschel und Gänseblümchen
        x, y = (i * 53) % 316, 100 + (i * 29) % 76
        r(d, x, y, x, y + 1, GREEN)
        if i % 5 == 0:
            r(d, x + 2, y, x + 2, y, WHITE)
    for x in range(0, 320, 16):                                     # Jägerzaun vor der Hecke
        r(d, x + 6, 88, x + 8, 100, CREAM); r(d, x + 6, 88, x + 8, 88, PAPER2)
    r(d, 0, 92, 319, 93, CREAM); r(d, 0, 97, 319, 97, PAPER2)


def bg_schanze():
    im = Image.new("RGB", (320, 180)); d = ImageDraw.Draw(im)
    wiese(d, True)
    im.resize((640, 360), Image.NEAREST).save(OUT / "bg-schanze.png")
    print("ok bg-schanze")


def bg_grillplatz():
    im = Image.new("RGB", (320, 180)); d = ImageDraw.Draw(im)
    wiese(d, False)
    # rechts: der beste Platz. Langer Tisch mit Karodecke, Bänke, Sonnenschirm, Handtuch auf der Bank, Schild
    r(d, 262, 70, 264, 132, WOOD_D)                                                                # Schirmstange
    d.polygon([(222, 74), (263, 52), (304, 74)], fill=BRICK)
    for i, x in enumerate(range(226, 300, 12)):
        d.polygon([(x, 74), (263, 52), (x + 6, 74)], fill=CREAM)
    r(d, 222, 74, 304, 76, BRICK_D)
    r(d, 226, 120, 312, 128, WHITE)                                                                # Tischdecke
    for x in range(226, 312, 6):
        for y in range(120, 128, 3):
            if (x // 6 + y // 3) % 2:
                r(d, x, y, x + 2, y + 2, BRICK)
    r(d, 228, 129, 310, 131, WOOD_D); r(d, 232, 132, 235, 150, WOOD_D); r(d, 303, 132, 306, 150, WOOD_D)
    r(d, 244, 114, 258, 119, CREAM); r(d, 246, 112, 256, 113, (150, 190, 210)); r(d, 248, 115, 254, 117, (120, 170, 190))   # Fischplatte
    r(d, 280, 113, 290, 119, GOLD); r(d, 282, 111, 288, 112, WHITE)                                                      # Kartoffelsalat
    r(d, 220, 146, 316, 151, WOOD); r(d, 220, 152, 316, 153, WOOD_D); r(d, 226, 154, 229, 166, WOOD_D); r(d, 308, 154, 311, 166, WOOD_D)   # Bank
    r(d, 236, 142, 262, 147, TEAL); r(d, 236, 144, 262, 144, CREAM); r(d, 262, 147, 266, 160, TEAL); r(d, 262, 152, 266, 152, CREAM)    # Handtuch drauf
    r(d, 286, 132, 304, 144, CREAM); r(d, 286, 132, 304, 133, BRICK); r(d, 286, 143, 304, 144, BRICK); r(d, 289, 136, 301, 137, BRICK_D); r(d, 289, 139, 298, 140, BRICK_D)   # Schild „Reserviert“
    # links: Kugelgrill mit Rauch, Kohlesack, Bierkasten
    r(d, 30, 124, 60, 134, BLACK); d.ellipse((28, 112, 62, 132), fill=BLACK); r(d, 30, 120, 60, 122, GREY_D)
    r(d, 34, 134, 36, 156, GREY_D); r(d, 54, 134, 56, 156, GREY_D); r(d, 44, 134, 46, 150, GREY_D)
    r(d, 34, 117, 56, 119, BRICK); r(d, 36, 115, 42, 117, WOOD); r(d, 46, 115, 54, 117, WOOD)          # Glut und Würstchen
    for x, y, w in [(40, 100, 8), (46, 90, 10), (38, 80, 12), (48, 70, 8)]:
        r(d, x, y, x + w, y + 5, (236, 230, 214))
    r(d, 68, 138, 86, 160, (70, 60, 56)); r(d, 70, 144, 84, 150, CREAM); r(d, 72, 146, 82, 147, BLACK)   # Kohlesack
    r(d, 8, 146, 26, 160, BRICK); r(d, 8, 150, 26, 151, BRICK_D)
    for x in range(10, 26, 4):
        r(d, x, 142, x + 2, 146, GOLD)
    # Lichterkette quer oben
    for i, x in enumerate(range(0, 320, 10)):
        y = 44 + int(8 * (1 - abs((x % 160) - 80) / 80))
        r(d, x, y, x + 9, y, BLACK)
        if i % 2:
            r(d, x + 3, y + 1, x + 5, y + 4, [GOLD, TEAL, BRICK, PINK][i // 2 % 4])
    im.resize((1280, 720), Image.NEAREST).save(OUT / "bg-grillplatz.png")
    print("ok bg-grillplatz")


def boss_tisch():
    """Wut-Phase: Vater und Mutter Rubbert und Stefan sitzen zusammen am Tisch und bestellen nach."""
    im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    def figur(name, size, x, y):
        f = Image.open(ART / f"boss-{name}.png").convert("RGBA").resize((size, size), Image.NEAREST)
        im.alpha_composite(f, (x, y))
    figur("stefan", 176, 40, -10)
    figur("vater-rubbert", 148, -14, 44)
    figur("mutter-rubbert", 148, 122, 44)
    t = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    r(d, 0, 46, 63, 63, WHITE)
    for x in range(0, 64, 4):
        for y in range(46, 64, 4):
            if (x // 4 + y // 4) % 2:
                r(d, x, y, x + 3, y + 3, BRICK)
    r(d, 0, 44, 63, 45, WOOD_D)
    r(d, 6, 40, 24, 44, CREAM); r(d, 9, 37, 21, 40, (150, 190, 210)); r(d, 11, 38, 13, 39, BLACK)      # Fischplatte
    r(d, 27, 38, 37, 44, GOLD); r(d, 29, 36, 35, 38, WHITE)                                           # Kartoffelsalat
    r(d, 42, 36, 48, 44, WHITE); r(d, 43, 38, 47, 43, (120, 78, 40)); r(d, 49, 38, 50, 42, WHITE)       # Bulletproof Coffee
    r(d, 53, 40, 61, 44, CREAM); r(d, 55, 38, 59, 40, AMBER)
    im.alpha_composite(kontur(t).resize((256, 256), Image.NEAREST))
    im.save(OUT / "boss-tisch.png")
    print("ok boss-tisch")


# ---------- Stücke der Schanze, je drei Stufen (32x32 Kunst-Pixel) ----------
def pavillon(lv):
    def p(d):
        for x in (4, 26):
            r(d, x, 10, x + 1, 30, GREY)
        r(d, 4, 9, 27, 10, GREY); d.line((4, 9, 15, 3), fill=GREY); d.line((27, 9, 16, 3), fill=GREY)
        if lv >= 2:
            d.polygon([(2, 10), (15, 2), (16, 2), (29, 10)], fill=WHITE)
            for x in range(4, 28, 6):
                d.polygon([(x, 10), (15, 2), (16, 2), (x + 2, 10)], fill=TEAL)
            r(d, 2, 10, 29, 12, WHITE)
            for x in range(2, 30, 4):
                r(d, x, 12, x + 1, 13, TEAL)
        if lv >= 3:
            r(d, 6, 13, 9, 29, CREAM); r(d, 22, 13, 25, 29, CREAM); r(d, 6, 20, 9, 20, PAPER2); r(d, 22, 20, 25, 20, PAPER2)
            for x, c in ((11, BRICK), (15, GOLD), (19, PINK)):
                r(d, x, 14, x + 1, 17, c); r(d, x, 13, x + 1, 13, BLACK)
    return p


def grill(lv):
    def p(d):
        if lv == 1:
            d.line((8, 30, 15, 8), fill=GREY_D, width=2); d.line((24, 30, 17, 8), fill=GREY_D, width=2); r(d, 15, 8, 16, 30, GREY_D)
            r(d, 15, 10, 16, 18, GREY); r(d, 9, 19, 22, 20, BLACK); r(d, 11, 17, 20, 18, WOOD)
            r(d, 12, 26, 19, 29, BRICK); r(d, 14, 24, 17, 26, AMBER); r(d, 15, 22, 16, 23, GOLD)
        elif lv == 2:
            d.ellipse((6, 8, 25, 22), fill=BRICK); r(d, 6, 15, 25, 16, BLACK); r(d, 14, 6, 17, 8, BLACK)
            r(d, 9, 22, 10, 30, GREY_D); r(d, 21, 22, 22, 30, GREY_D); r(d, 15, 22, 16, 28, GREY_D); r(d, 7, 30, 12, 30, BLACK)
        else:
            r(d, 3, 14, 28, 30, BRICK)
            for y in range(17, 30, 4):
                r(d, 3, y, 28, y, BRICK_D)
            r(d, 7, 18, 24, 26, BLACK); r(d, 9, 22, 22, 25, AMBER); r(d, 11, 23, 14, 24, GOLD); r(d, 17, 23, 20, 24, GOLD)
            r(d, 2, 12, 29, 14, GREY); r(d, 26, 2, 27, 12, GREY_D); r(d, 14, 2, 27, 3, GREY_D)
            r(d, 14, 4, 14, 8, GREY); r(d, 9, 9, 20, 10, GREY_D); r(d, 10, 7, 13, 8, WOOD); r(d, 15, 7, 19, 8, WOOD)
    return p


def becken(lv):
    def p(d):
        d.ellipse((2, 16, 29, 30), fill=BLUE); d.ellipse((5, 18, 26, 27), fill=(150, 210, 240))
        r(d, 9, 21, 12, 21, WHITE); r(d, 17, 23, 21, 23, WHITE)
        d.arc((2, 16, 29, 30), 20, 160, fill=(60, 120, 190))
        if lv >= 2:
            r(d, 1, 8, 9, 16, BLACK); r(d, 3, 10, 7, 14, GREY_D); r(d, 4, 11, 6, 13, GREY); r(d, 9, 13, 12, 14, GREY); r(d, 11, 14, 12, 18, GREY)
        if lv >= 3:
            d.polygon([(30, 4), (30, 7), (18, 20), (15, 20)], fill=GOLD); r(d, 28, 4, 29, 22, AMBER); r(d, 24, 10, 25, 22, AMBER); r(d, 24, 12, 29, 12, AMBER); r(d, 24, 17, 29, 17, AMBER)
    return p


def dj(lv):
    def ps3(d, y):
        r(d, 7, y, 24, y + 5, BLACK); r(d, 7, y, 24, y, GREY_D); r(d, 9, y + 3, 15, y + 3, GREY); r(d, 21, y + 2, 22, y + 3, (80, 200, 90))
    def p(d):
        if lv == 1:
            ps3(d, 14); r(d, 9, 20, 22, 21, WOOD); r(d, 10, 22, 11, 30, WOOD_D); r(d, 20, 22, 21, 30, WOOD_D); r(d, 10, 26, 21, 26, WOOD_D)
        elif lv == 2:
            ps3(d, 14); d.ellipse((9, 6, 22, 15), fill=BLACK); d.ellipse((13, 9, 18, 12), fill=BRICK); r(d, 15, 10, 16, 11, CREAM)
            r(d, 23, 6, 24, 12, GREY); r(d, 9, 20, 22, 21, WOOD); r(d, 10, 22, 11, 30, WOOD_D); r(d, 20, 22, 21, 30, WOOD_D)
        else:
            r(d, 1, 10, 8, 30, BLACK); r(d, 23, 10, 30, 30, BLACK)
            for x in (2, 24):
                d.ellipse((x, 12, x + 5, 17), fill=GREY_D); d.ellipse((x, 20, x + 5, 27), fill=GREY_D); r(d, x + 2, 23, x + 3, 24, GREY)
            r(d, 9, 18, 22, 30, NIGHT); r(d, 9, 18, 22, 19, TEAL); r(d, 11, 22, 12, 23, GOLD); r(d, 15, 22, 16, 23, PINK); r(d, 19, 22, 20, 23, TEAL)
            r(d, 10, 12, 21, 17, BLACK); r(d, 10, 12, 21, 12, GREY_D); d.ellipse((11, 6, 20, 13), fill=BLACK); r(d, 15, 9, 16, 10, BRICK)
    return p


def bierwagen(lv):
    def p(d):
        if lv == 1:
            r(d, 2, 22, 29, 23, WOOD); r(d, 4, 24, 5, 30, WOOD_D); r(d, 26, 24, 27, 30, WOOD_D)
            r(d, 10, 14, 22, 21, BRICK); r(d, 10, 17, 22, 17, BRICK_D)
            for x in range(11, 22, 3):
                r(d, x, 11, x + 1, 14, GOLD)
        elif lv == 2:
            r(d, 2, 16, 29, 30, WOOD); r(d, 2, 16, 29, 17, CREAM); r(d, 2, 22, 29, 22, WOOD_D); r(d, 15, 18, 15, 30, WOOD_D)
            r(d, 13, 8, 14, 15, GREY); r(d, 13, 8, 18, 9, GREY); r(d, 17, 10, 18, 11, GREY_D); r(d, 12, 6, 15, 7, GOLD)
            r(d, 22, 11, 26, 15, GOLD); r(d, 22, 10, 26, 10, WHITE); r(d, 27, 12, 27, 14, GREY)
        else:
            r(d, 1, 12, 30, 26, BRICK); r(d, 1, 12, 30, 13, BRICK_D); r(d, 5, 15, 26, 21, NIGHT); r(d, 5, 21, 26, 22, CREAM)
            d.polygon([(0, 12), (3, 6), (28, 6), (31, 12)], fill=CREAM)
            for x in range(3, 28, 6):
                d.polygon([(x - 2, 12), (x, 6), (x + 3, 6), (x + 2, 12)], fill=GOLD)
            r(d, 9, 16, 10, 20, GREY); r(d, 14, 17, 17, 20, GOLD); r(d, 14, 16, 17, 16, WHITE); r(d, 20, 17, 23, 20, GOLD); r(d, 20, 16, 23, 16, WHITE)
            d.ellipse((5, 24, 11, 30), fill=BLACK); d.ellipse((20, 24, 26, 30), fill=BLACK); r(d, 7, 26, 8, 27, GREY); r(d, 22, 26, 23, 27, GREY)
    return p


def kette(lv):
    def p(d):   # hängt von Rand zu Rand durch: lässt sich nebeneinander legen
        for x in range(32):
            y = 3 + round(7 * (1 - ((x - 15.5) / 15.5) ** 2))
            r(d, x, y, x, y, BLACK)
            if x % 5 == 2:
                r(d, x, y + 1, x + 1, y + 3, [GOLD, TEAL, BRICK, PINK][x // 5 % 4])
        if lv == 3:
            r(d, 15, 10, 16, 14, GREY_D); d.ellipse((10, 14, 21, 25), fill=GREY)
            for x, y in ((12, 17), (16, 16), (18, 20), (13, 21), (16, 23)):
                r(d, x, y, x + 1, y + 1, WHITE)
            r(d, 11, 19, 20, 19, GREY_D); r(d, 15, 15, 15, 24, GREY_D)
            r(d, 6, 18, 7, 19, GOLD); r(d, 24, 22, 25, 23, TEAL); r(d, 23, 14, 24, 15, PINK)
    return p


STUECKE = {"pavillon": pavillon, "grill": grill, "becken": becken, "dj": dj, "bierwagen": bierwagen, "lichterkette": kette}


# ---------- Material ----------
def m_dosen(d):
    for x, c in ((5, GOLD), (17, BRICK)):
        r(d, x, 8, x + 9, 27, c); r(d, x, 8, x + 9, 9, GREY); r(d, x, 26, x + 9, 27, GREY); r(d, x + 2, 14, x + 7, 20, CREAM); r(d, x + 4, 6, x + 6, 7, GREY_D)


def m_holz(d):
    for y, x in ((18, 3), (18, 16), (9, 9)):
        r(d, x, y, x + 13, y + 8, WOOD); r(d, x, y + 4, x + 13, y + 4, WOOD_D); d.ellipse((x - 1, y, x + 5, y + 8), fill=CREAM); r(d, x + 1, y + 4, x + 2, y + 4, WOOD_D)


def m_ps3(d):
    r(d, 4, 10, 27, 24, BLACK); r(d, 4, 10, 27, 11, GREY_D); r(d, 7, 14, 13, 20, GREY_D); r(d, 9, 16, 11, 18, GREY)
    r(d, 16, 14, 24, 15, (80, 200, 90)); r(d, 16, 18, 22, 19, GOLD); r(d, 24, 21, 25, 22, BRICK)
    for x in range(6, 26, 4):
        r(d, x, 25, x + 1, 27, GOLD)


def m_birne(d):
    d.ellipse((8, 3, 23, 19), fill=GOLD); r(d, 12, 18, 19, 21, GOLD); r(d, 11, 7, 12, 10, WHITE)
    r(d, 12, 22, 19, 27, GREY); r(d, 12, 24, 19, 24, GREY_D); r(d, 14, 28, 17, 29, GREY_D); r(d, 14, 12, 17, 16, AMBER)


def m_flicken(d):
    r(d, 5, 7, 26, 24, BLUE); r(d, 5, 7, 26, 8, (60, 120, 190))
    for x in range(7, 26, 4):
        r(d, x, 10, x + 1, 10, WHITE); r(d, x, 21, x + 1, 21, WHITE)
    for y in range(12, 21, 4):
        r(d, 7, y, 7, y + 1, WHITE); r(d, 24, y, 24, y + 1, WHITE)
    r(d, 13, 13, 18, 18, PINK); r(d, 15, 15, 16, 16, WHITE)


def m_kohle(d):
    r(d, 7, 6, 24, 28, (70, 60, 56)); r(d, 7, 6, 24, 8, (96, 84, 78)); r(d, 10, 13, 21, 21, CREAM); r(d, 12, 15, 19, 16, BLACK); r(d, 12, 18, 17, 19, BRICK)
    r(d, 3, 25, 8, 29, BLACK); r(d, 22, 26, 28, 29, BLACK); r(d, 4, 26, 5, 26, GREY_D)


def m_selten(d):
    r(d, 4, 12, 27, 28, WOOD); r(d, 4, 12, 27, 13, WOOD_D); r(d, 4, 19, 27, 20, WOOD_D); r(d, 15, 12, 16, 28, WOOD_D)
    d.polygon([(16, 1), (19, 8), (26, 8), (20, 12), (23, 19), (16, 15), (9, 19), (12, 12), (6, 8), (13, 8)], fill=GOLD); r(d, 15, 8, 16, 11, WHITE)


def eiswagen(d):
    r(d, 2, 12, 24, 25, WHITE); r(d, 24, 16, 30, 25, PINK); r(d, 25, 17, 29, 20, (150, 210, 240)); r(d, 2, 22, 30, 25, PINK)
    r(d, 5, 14, 15, 20, TEAL); r(d, 5, 20, 15, 21, CREAM)
    d.polygon([(8, 12), (11, 4), (14, 12)], fill=AMBER); d.ellipse((7, 0, 15, 7), fill=PINK); r(d, 10, 1, 11, 2, WHITE)
    d.ellipse((5, 23, 11, 29), fill=BLACK); d.ellipse((20, 23, 26, 29), fill=BLACK); r(d, 7, 25, 8, 26, GREY); r(d, 22, 25, 23, 26, GREY)
    r(d, 18, 14, 22, 15, BRICK)


def schirm(d):
    d.pieslice((2, 4, 29, 30), 180, 360, fill=BRICK)
    for a in (180, 252, 324):
        d.pieslice((2, 4, 29, 30), a, a + 36, fill=CREAM)
    r(d, 15, 16, 16, 30, WOOD_D); r(d, 15, 2, 16, 4, GOLD)


def wespe(d):
    r(d, 2, 3, 6, 5, GOLD); r(d, 3, 3, 3, 5, BLACK); r(d, 5, 3, 5, 5, BLACK); r(d, 1, 4, 1, 4, BLACK); r(d, 3, 1, 4, 2, WHITE); r(d, 7, 4, 7, 4, BLACK)


# ---------- Varianten: Sonnenbrille und Hawaiihemd über dem echten Gesicht ----------
# 64x64 = der Rahmen 1:1 (ein Overlay-Pixel = vier Pixel des 256er-Gesichts). brille = (linkes Glas x, y, Breite, Höhe, Abstand),
# hemd = 'kragen' (Hemdkragen unten, Kinn bleibt frei) oder Blüten auf dem Rücken bzw. dem Oberteil (Viktor steht mit dem Rücken zu uns).
SKIN = {
    "christian": dict(brille=(17, 27, 12, 7, 5), hemd="kragen"),
    "hildegard": dict(brille=(19, 28, 10, 7, 4), hemd="kragen"),
    "micha": dict(brille=(15, 28, 13, 7, 5), hemd="kragen"),
    "viktor": dict(brille=(22, 3, 8, 5, 3), hemd=(9, 18, 47, 62)),
    "ramona": dict(brille=(22, 19, 9, 6, 4), hemd=(17, 44, 48, 62)),
}
HEMD, HEMD_D = (224, 72, 60), (176, 59, 43)


def bluete(d, x, y, c):
    r(d, x, y + 1, x + 2, y + 1, c); r(d, x + 1, y, x + 1, y + 2, c); r(d, x + 1, y + 1, x + 1, y + 1, GOLD)


def skin(name, brille, hemd):
    im = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x, y, w, h, gap = brille
    for gx in (x, x + w + gap):
        r(d, gx - 1, y - 1, gx + w, y + h, INK); r(d, gx, y, gx + w - 1, y + h - 1, BLACK)
        r(d, gx + 1, y + 1, gx + 2, y + 1, TEAL); r(d, gx + 1, y + 2, gx + 1, y + 2, TEAL)
    r(d, x + w, y, x + w + gap - 1, y + 1, INK)                                   # Steg
    r(d, x - 5, y, x - 2, y + 1, INK); r(d, x + 2 * w + gap + 1, y, x + 2 * w + gap + 4, y + 1, INK)   # Bügel
    if hemd == "kragen":
        d.polygon([(0, 52), (20, 57), (28, 63), (0, 63)], fill=HEMD); d.polygon([(63, 52), (43, 57), (35, 63), (63, 63)], fill=HEMD)
        d.line((0, 52, 20, 57), fill=HEMD_D); d.line((63, 52, 43, 57), fill=HEMD_D); d.line((20, 57, 28, 63), fill=CREAM); d.line((43, 57, 35, 63), fill=CREAM)
        for bx, by, c in ((3, 57, WHITE), (12, 59, GOLD), (56, 57, WHITE), (47, 59, GOLD)):
            bluete(d, bx, by, c)
    else:
        x0, y0, x1, y1 = hemd
        i = 0
        for row, gy in enumerate(range(y0, y1 - 3, 7)):                              # versetztes Raster, leicht verwackelt
            for gx in range(x0 + (row % 2) * 4, x1 - 3, 9):
                i += 1
                bx, by = gx + (i * 7) % 3, gy + (i * 5) % 3
                bluete(d, bx, by, [WHITE, PINK, GOLD][i % 3]); r(d, bx + 3, by + 2, bx + 4, by + 2, TEAL)
    im.save(OUT / f"skin-sommerfest-{name}.png")
    print("ok skin", name)


if __name__ == "__main__":
    bg_schanze(); bg_grillplatz(); boss_tisch()
    for s, f in STUECKE.items():
        for lv in (1, 2, 3):
            icon(f"st-{s}-{lv}", f(lv), outline=s != "lichterkette")
    for n, f in dict(dosen=m_dosen, holz=m_holz, ps3=m_ps3, birne=m_birne, flicken=m_flicken, kohle=m_kohle, selten=m_selten).items():
        icon(f"mat-{n}", f)
    icon("icon-eiswagen", eiswagen); icon("deko-schirm", schirm); icon("deko-wespe", wespe, size=8)
    for name, k in SKIN.items():
        skin(name, **k)
