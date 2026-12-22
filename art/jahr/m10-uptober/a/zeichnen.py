"""Uptober und Halloween, Agent A: Gegenstände, das Trollkid im Kostüm und die Kulissen der Oktober-Missionen
(js/jahr/m10-uptober/a/*.js), von Hand als Pixelart mit Pillow, kein Bildmodell, keine Fotos.
Gegenstände im Stil der q-*.png: 32x32 gezeichnet, dunkelgrüne Kontur um alles Deckende, x2 = 64x64.
Kulissen: 320x180 gezeichnet, x4 = 1280x720 (wie art/bg-*.png).
Aufruf im Projektordner: python art/jahr/m10-uptober/a/zeichnen.py [kontaktbogen.png]
Mit einem Dateinamen dahinter entsteht zusätzlich ein Kontaktbogen zum Ansehen (nicht committen).
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
GOLD, AMBER, CREAM = (242, 201, 76), (224, 165, 43), (244, 232, 200)
ORANGE, ORANGE_L, ORANGE_D = (224, 123, 31), (242, 154, 58), (184, 90, 18)
RED, BLUE, GREEN, PURPLE = (176, 59, 43), (63, 142, 245), (92, 192, 106), (162, 79, 224)
WOOD, WOOD_D, GREY, GREY_D, WHITE = (138, 93, 54), (90, 58, 36), (139, 147, 156), (86, 94, 103), (244, 244, 240)
DONE = []


def new():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def finish(im, name):
    """Kontur um alles Deckende, dann x2."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    edge = a.filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), edge)
    out.alpha_composite(im)
    out = out.resize((64, 64), Image.NEAREST)
    out.save(OUT / f"{name}.png")
    DONE.append((name, out))


def kuerbis_form(d, x, y, w=14, h=12, glut=GOLD):
    """Kürbislaterne, linke obere Ecke (x, y)."""
    r(d, x + 2, y, x + w - 3, y + h - 1, ORANGE); r(d, x, y + 2, x + w - 1, y + h - 3, ORANGE)
    r(d, x + 3, y + 1, x + 4, y + h - 2, ORANGE_L); r(d, x + w - 4, y + 1, x + w - 4, y + h - 2, ORANGE_D)
    r(d, x + w // 2 - 1, y - 3, x + w // 2, y - 1, (63, 122, 52))
    if w < 12:  # kleiner Kürbis (vor der Haustür): zwei Augen, ein Strich
        r(d, x + 2, y + 2, x + 2, y + 3, glut); r(d, x + w - 3, y + 2, x + w - 3, y + 3, glut); r(d, x + 2, y + h - 3, x + w - 3, y + h - 3, glut)


def mmdose():
    im, d = new()
    r(d, 9, 10, 22, 27, GOLD); r(d, 8, 7, 23, 10, AMBER); r(d, 10, 11, 10, 26, (255, 232, 150))
    r(d, 9, 15, 22, 21, (110, 66, 38))
    for x, c in ((11, RED), (15, BLUE), (19, GREEN)):
        r(d, x, 17, x + 1, 19, c)
    r(d, 9, 26, 22, 27, AMBER)
    finish(im, "q-mmdose")


def postit():
    im, d = new()
    r(d, 7, 7, 24, 24, GOLD); r(d, 20, 20, 24, 24, AMBER); r(d, 7, 7, 24, 8, (255, 226, 130))
    for y, x1 in ((11, 21), (15, 19), (19, 15)):
        r(d, 10, y, x1, y, (96, 72, 30))
    finish(im, "q-postit")


def ordner():
    im, d = new()
    r(d, 9, 5, 21, 27, (58, 62, 70)); r(d, 9, 5, 10, 27, (40, 44, 52)); r(d, 22, 7, 24, 26, CREAM); r(d, 22, 12, 24, 12, GREY); r(d, 22, 18, 24, 18, GREY)
    r(d, 12, 8, 19, 15, CREAM); r(d, 13, 10, 18, 10, GREY_D); r(d, 13, 12, 17, 12, GREY_D)
    r(d, 13, 20, 18, 25, (200, 204, 210)); r(d, 14, 21, 17, 24, (24, 26, 32))
    finish(im, "q-ordner")


def rechner():
    im, d = new()
    r(d, 4, 14, 27, 27, WOOD); r(d, 4, 14, 27, 16, WOOD_D); r(d, 12, 10, 19, 13, WOOD_D); r(d, 14, 12, 17, 13, (0, 0, 0, 0)); r(d, 14, 18, 17, 20, GOLD)
    r(d, 16, 3, 26, 17, (58, 62, 70)); r(d, 18, 5, 24, 8, (170, 222, 170))
    for y in (10, 12, 14):
        for x in (18, 20, 22, 24):
            r(d, x, y, x, y, CREAM if (x, y) != (24, 14) else RED)
    finish(im, "q-rechner")


def tonne():
    im, d = new()
    r(d, 9, 10, 22, 26, (74, 84, 88)); r(d, 7, 7, 24, 10, (52, 60, 64)); r(d, 10, 11, 10, 25, (104, 114, 118)); r(d, 12, 6, 19, 7, (52, 60, 64))
    r(d, 8, 26, 11, 29, (24, 24, 26)); r(d, 20, 26, 23, 29, (24, 24, 26)); r(d, 13, 15, 18, 20, GOLD); r(d, 14, 17, 17, 18, (96, 72, 30))
    finish(im, "q-tonne")


def waeschekorb():
    im, d = new()
    r(d, 7, 14, 24, 27, (201, 159, 104)); r(d, 8, 26, 23, 27, (164, 123, 72))
    for y in (17, 21, 25):
        r(d, 7, y, 24, y, (164, 123, 72))
    for x in (10, 14, 18, 22):
        r(d, x, 14, x, 27, (164, 123, 72))
    r(d, 8, 10, 13, 14, WHITE); r(d, 13, 8, 19, 14, BLUE); r(d, 19, 10, 23, 14, RED); r(d, 21, 7, 23, 10, RED); r(d, 14, 10, 15, 11, WHITE)
    finish(im, "q-waeschekorb")


def truhe():
    im, d = new()
    r(d, 4, 12, 27, 26, WHITE); r(d, 3, 8, 28, 12, (214, 220, 224)); r(d, 3, 8, 28, 8, WHITE); r(d, 13, 14, 18, 15, GREY)
    r(d, 6, 18, 25, 19, (191, 227, 245)); r(d, 5, 27, 7, 28, GREY_D); r(d, 24, 27, 26, 28, GREY_D); r(d, 23, 22, 25, 24, (92, 159, 207))
    finish(im, "q-truhe")


def haustuer():
    im, d = new()
    r(d, 7, 3, 22, 29, WOOD_D); r(d, 9, 5, 20, 29, (138, 47, 42)); r(d, 11, 7, 18, 12, GOLD); r(d, 14, 7, 15, 12, WOOD_D)
    r(d, 10, 15, 19, 16, (110, 36, 32)); r(d, 18, 19, 19, 20, GOLD); r(d, 5, 29, 24, 30, (110, 100, 86))
    kuerbis_form(d, 19, 21, 9, 8)
    finish(im, "q-haustuer")


def kuerbis():
    im, d = new()
    kuerbis_form(d, 5, 9, 22, 19)
    r(d, 9, 15, 12, 17, GOLD); r(d, 19, 15, 22, 17, GOLD); r(d, 10, 14, 11, 14, GOLD); r(d, 20, 14, 21, 14, GOLD)
    r(d, 9, 21, 22, 23, GOLD); r(d, 12, 21, 13, 21, ORANGE); r(d, 18, 23, 19, 23, ORANGE); r(d, 15, 18, 16, 19, GOLD)
    finish(im, "q-kuerbis")


def mms():
    im, d = new()
    r(d, 8, 8, 23, 27, GOLD); r(d, 8, 5, 23, 7, AMBER); r(d, 8, 28, 23, 29, AMBER)
    for x in (9, 12, 15, 18, 21):
        r(d, x, 5, x, 6, GOLD)
    r(d, 10, 11, 21, 17, (110, 66, 38)); r(d, 12, 13, 19, 15, CREAM)
    for x, y, c in ((11, 21, RED), (15, 20, BLUE), (19, 22, GREEN), (13, 24, ORANGE), (18, 25, RED)):
        r(d, x, y, x + 1, y + 1, c)
    finish(im, "q-mms")


def suppe():
    im, d = new()
    r(d, 6, 16, 25, 25, CREAM); r(d, 4, 18, 27, 23, CREAM); r(d, 8, 24, 23, 26, (214, 204, 176))
    r(d, 8, 17, 23, 22, ORANGE); r(d, 6, 19, 25, 21, ORANGE); r(d, 11, 19, 16, 19, (252, 232, 200)); r(d, 16, 20, 19, 20, (252, 232, 200)); r(d, 20, 18, 21, 18, (63, 122, 52))
    for x, y0, y1 in ((11, 8, 12), (16, 6, 11), (21, 8, 12)):
        r(d, x, y0, x, y1, (226, 226, 226)); r(d, x + 1, y0 - 1, x + 1, y0, (226, 226, 226))
    finish(im, "q-suppe")


def spuele():
    im, d = new()
    r(d, 4, 14, 27, 27, (170, 150, 120)); r(d, 4, 14, 27, 15, (201, 180, 150)); r(d, 7, 16, 24, 23, (206, 212, 218)); r(d, 9, 18, 22, 22, (150, 160, 170)); r(d, 15, 20, 16, 21, (40, 44, 52))
    r(d, 15, 7, 16, 16, GREY); r(d, 16, 6, 21, 7, GREY); r(d, 20, 8, 21, 10, GREY); r(d, 20, 12, 20, 14, (92, 159, 207)); r(d, 11, 12, 12, 14, GREY_D)
    r(d, 6, 25, 12, 26, (138, 120, 92)); r(d, 19, 25, 25, 26, (138, 120, 92))
    finish(im, "q-spuele")


def klo():
    im, d = new()
    r(d, 11, 4, 20, 13, WHITE); r(d, 11, 4, 20, 5, (220, 222, 218)); r(d, 18, 7, 19, 8, GREY)
    r(d, 8, 15, 23, 21, WHITE); r(d, 10, 14, 21, 15, (220, 222, 218)); r(d, 11, 16, 20, 19, (150, 190, 220)); r(d, 12, 22, 19, 28, WHITE); r(d, 11, 27, 20, 28, (220, 222, 218))
    finish(im, "q-klo")


def regentonne():
    im, d = new()
    r(d, 8, 9, 23, 27, (47, 107, 79)); r(d, 9, 10, 9, 26, (80, 140, 106)); r(d, 8, 13, 23, 14, (30, 74, 54)); r(d, 8, 22, 23, 23, (30, 74, 54))
    r(d, 9, 7, 22, 9, (92, 159, 207)); r(d, 12, 8, 15, 8, (191, 227, 245)); r(d, 24, 2, 26, 10, GREY); r(d, 22, 9, 25, 10, GREY); r(d, 15, 25, 17, 26, GOLD)
    finish(im, "q-regentonne")


def kessel():
    im, d = new()
    r(d, 7, 13, 24, 25, (42, 46, 54)); r(d, 5, 15, 26, 23, (42, 46, 54)); r(d, 8, 14, 9, 22, (78, 84, 94)); r(d, 5, 11, 26, 13, (78, 84, 94))
    r(d, 7, 11, 24, 12, ORANGE); r(d, 10, 9, 11, 10, ORANGE_L); r(d, 16, 8, 17, 9, ORANGE_L); r(d, 21, 9, 22, 10, ORANGE_L)
    r(d, 8, 26, 10, 28, (42, 46, 54)); r(d, 21, 26, 23, 28, (42, 46, 54)); r(d, 19, 2, 20, 11, (170, 150, 120)); r(d, 18, 2, 21, 3, (170, 150, 120))
    finish(im, "q-kessel")


def batterie(name, farbe, hell):
    im, d = new()
    r(d, 6, 14, 24, 27, farbe); r(d, 6, 14, 24, 15, hell); r(d, 6, 20, 24, 22, GOLD); r(d, 14, 20, 16, 22, RED)
    for x in (8, 12, 16, 20):
        r(d, x, 9, x + 2, 14, (58, 62, 70)); r(d, x, 9, x + 2, 9, hell)
    r(d, 25, 18, 28, 18, CREAM); r(d, 28, 15, 28, 18, CREAM); r(d, 27, 12, 29, 14, GOLD); r(d, 28, 11, 28, 15, (255, 255, 255))
    for x, y in ((10, 5), (15, 3), (21, 6)):
        r(d, x, y, x, y, hell)
    finish(im, name)


def bowle():
    im, d = new()
    r(d, 7, 14, 24, 25, (206, 236, 228)); r(d, 5, 16, 26, 22, (206, 236, 228)); r(d, 5, 13, 26, 14, WHITE)
    r(d, 8, 16, 23, 24, GREEN); r(d, 7, 17, 24, 21, GREEN); r(d, 9, 17, 10, 20, (150, 226, 160))
    for x, y in ((12, 18), (19, 20), (15, 22)):
        r(d, x, y, x + 1, y + 1, WHITE); r(d, x + 1, y + 1, x + 1, y + 1, RED)
    r(d, 12, 26, 19, 28, (206, 236, 228)); r(d, 21, 5, 22, 15, GREY); r(d, 20, 5, 23, 6, GREY); r(d, 11, 10, 12, 11, (150, 226, 160)); r(d, 16, 8, 16, 9, (150, 226, 160))
    finish(im, "q-bowle")


def nebel():
    im, d = new()
    r(d, 5, 15, 21, 25, (50, 54, 62)); r(d, 5, 15, 21, 16, (86, 92, 102)); r(d, 21, 18, 25, 22, GREY_D); r(d, 9, 11, 17, 12, GREY_D); r(d, 9, 12, 10, 15, GREY_D); r(d, 16, 12, 17, 15, GREY_D)
    r(d, 8, 19, 9, 20, RED); r(d, 12, 19, 13, 20, GREEN); r(d, 6, 26, 8, 27, GREY_D); r(d, 18, 26, 20, 27, GREY_D)
    for x0, y0, x1, y1 in ((25, 13, 29, 17), (23, 8, 27, 12), (27, 6, 30, 9), (19, 4, 23, 7)):
        r(d, x0, y0, x1, y1, (226, 230, 236)); r(d, x0 + 1, y0 + 1, x1 - 1, y1 - 1, WHITE)
    finish(im, "q-nebel")


def trollkid():
    im, d = new()
    r(d, 11, 5, 20, 7, WHITE); r(d, 9, 7, 22, 24, WHITE); r(d, 8, 12, 23, 22, WHITE)
    for x in (9, 13, 17, 21):
        r(d, x, 24, x + 1, 25, WHITE)
    r(d, 9, 8, 10, 23, (214, 220, 228)); r(d, 12, 11, 13, 13, INK); r(d, 18, 11, 19, 13, INK); r(d, 14, 16, 17, 17, INK); r(d, 15, 18, 16, 18, INK)
    r(d, 10, 2, 21, 5, RED); r(d, 19, 5, 25, 5, RED); r(d, 14, 1, 17, 2, RED)
    r(d, 10, 26, 14, 28, BLUE); r(d, 17, 26, 21, 28, BLUE); r(d, 10, 28, 14, 28, WHITE); r(d, 17, 28, 21, 28, WHITE)
    r(d, 23, 15, 28, 21, ORANGE); r(d, 24, 13, 27, 14, ORANGE_D); r(d, 24, 17, 25, 17, GOLD); r(d, 27, 17, 27, 17, GOLD); r(d, 24, 19, 27, 19, GOLD)
    finish(im, "q-trollkid-geist")


def stefan_rechner():
    """Stefan (gemeinsame Figur art/q-bernd.png, nur gelesen) mit Taschenrechner in der freien Hand: für „Stefans Steuererklärung“."""
    im = Image.open(OUT.parents[2] / "q-bernd.png").convert("RGBA")
    d = ImageDraw.Draw(im)
    d.rectangle((39, 25, 50, 40), fill=INK); d.rectangle((40, 26, 49, 39), fill=(58, 62, 70)); d.rectangle((41, 27, 48, 30), fill=(170, 222, 170))
    for y in (32, 34, 36, 38):
        for x in (41, 43, 45, 47):
            d.rectangle((x, y, x + 1, y), fill=CREAM if (x, y) != (47, 38) else RED)
    im.save(OUT / "q-stefan-rechner.png")
    DONE.append(("q-stefan-rechner", im))


# ---------- Kulissen (320x180, x4) ----------
def bg(name, paint):
    im = Image.new("RGB", (320, 180), (0, 0, 0))
    paint(ImageDraw.Draw(im))
    out = im.resize((1280, 720), Image.NEAREST)
    out.save(OUT / f"{name}.png")
    DONE.append((name, out))


def kuerbis_gross(d, x, y, s=1, glut=GOLD):
    """Kürbis für die Kulissen: 16x13 Pixel mal s."""
    def q(x0, y0, x1, y1, c):
        d.rectangle((x + x0 * s, y + y0 * s, x + (x1 + 1) * s - 1, y + (y1 + 1) * s - 1), fill=c)
    q(1, 1, 14, 12, INK[:3]); q(0, 3, 15, 10, INK[:3]); q(2, 2, 13, 11, ORANGE); q(1, 4, 14, 9, ORANGE); q(3, 3, 4, 10, ORANGE_L); q(12, 3, 12, 10, ORANGE_D)
    q(7, -2, 8, 1, (63, 122, 52)); q(4, 5, 5, 6, glut); q(10, 5, 11, 6, glut); q(4, 9, 11, 9, glut); q(6, 10, 9, 10, glut)


def zimmer(wand1, wand2, boden1, boden2, nacht, halloween):
    def paint(d):
        ink = INK[:3]
        d.rectangle((0, 0, 319, 8), fill=(86, 58, 34)); d.rectangle((0, 9, 319, 112), fill=wand1)
        for x in range(0, 320, 16):
            d.rectangle((x, 9, x + 7, 112), fill=wand2)
        d.rectangle((0, 108, 319, 113), fill=(86, 58, 34)); d.rectangle((0, 114, 319, 179), fill=boden1)
        for y in range(114, 180, 16):
            d.line((0, y, 319, y), fill=boden2)
            for x in range((y // 16 % 2) * 30, 320, 60):
                d.line((x, y, x, y + 15), fill=boden2)
        # Fenster: Herbstbaum am Tag bzw. Mond in der Nacht
        d.rectangle((92, 20, 160, 90), fill=ink); d.rectangle((95, 23, 157, 87), fill=(34, 30, 70) if nacht else (170, 208, 226))
        if nacht:
            d.ellipse((132, 30, 148, 46), fill=(244, 236, 200)); d.rectangle((95, 70, 157, 87), fill=(20, 18, 40))
        else:
            d.rectangle((95, 72, 157, 87), fill=(120, 150, 80)); d.rectangle((108, 50, 112, 80), fill=(90, 58, 36))
            for cx, cy, c in ((110, 44, (200, 112, 42)), (102, 50, AMBER), (118, 50, (176, 59, 43)), (110, 54, (200, 112, 42))):
                d.ellipse((cx - 9, cy - 8, cx + 9, cy + 8), fill=c)
            for x, y in ((130, 60), (140, 40), (146, 70), (126, 78)):
                d.rectangle((x, y, x + 2, y + 1), fill=AMBER)
        d.rectangle((125, 23, 127, 87), fill=ink); d.rectangle((95, 54, 157, 56), fill=ink)
        vor = (106, 60, 130) if halloween else (176, 44, 44)
        d.rectangle((84, 16, 96, 92), fill=vor); d.rectangle((156, 16, 168, 92), fill=vor); d.rectangle((80, 12, 172, 16), fill=AMBER)
        # Bilder
        d.rectangle((22, 26, 58, 54), fill=ink); d.rectangle((25, 29, 55, 51), fill=(120, 170, 210)); d.rectangle((25, 42, 55, 51), fill=(60, 120, 60))
        d.rectangle((266, 30, 302, 58), fill=ink); d.rectangle((269, 33, 299, 55), fill=CREAM); d.ellipse((277, 38, 291, 52), fill=ORANGE)
        # Stehlampe mit Schein
        d.ellipse((190, 18, 262, 90), fill=tuple(min(255, c + 22) for c in wand1)); d.polygon([(214, 22), (238, 22), (244, 46), (208, 46)], fill=(250, 226, 150), outline=ink)
        d.rectangle((225, 46, 227, 136), fill=(170, 130, 40)); d.ellipse((214, 132, 238, 140), fill=(170, 130, 40), outline=ink)
        # Sofa und Sessel
        d.rectangle((4, 74, 100, 136), fill=ink); d.rectangle((7, 77, 97, 104), fill=(40, 120, 70)); d.rectangle((7, 104, 97, 124), fill=(70, 160, 96)); d.rectangle((7, 124, 97, 133), fill=(30, 90, 54))
        d.rectangle((0, 92, 16, 136), fill=ink); d.rectangle((2, 94, 14, 134), fill=(40, 120, 70)); d.rectangle((86, 92, 102, 136), fill=ink); d.rectangle((88, 94, 100, 134), fill=(40, 120, 70))
        d.rectangle((24, 86, 40, 102), fill=ORANGE); d.rectangle((60, 86, 78, 102), fill=AMBER)
        d.rectangle((250, 78, 318, 136), fill=ink); d.rectangle((253, 81, 315, 106), fill=(120, 40, 50)); d.rectangle((253, 106, 315, 133), fill=(150, 56, 66))
        # Teppich
        d.ellipse((60, 138, 290, 176), fill=ink); d.ellipse((64, 141, 286, 173), fill=(170, 84, 30) if not halloween else (86, 50, 110)); d.ellipse((84, 147, 266, 167), fill=(214, 150, 60) if not halloween else ORANGE)
        # Regal mit M&M-Dosen
        d.rectangle((176, 92, 216, 136), fill=ink); d.rectangle((178, 94, 214, 134), fill=(138, 93, 54)); d.rectangle((178, 112, 214, 114), fill=(90, 58, 36))
        for x in (181, 192, 203):
            d.rectangle((x, 100, x + 8, 111), fill=GOLD); d.rectangle((x, 104, x + 8, 107), fill=(110, 66, 38)); d.rectangle((x, 98, x + 8, 100), fill=AMBER)
        if halloween:
            kuerbis_gross(d, 120, 118, 3); kuerbis_gross(d, 196, 138, 2, PURPLE); kuerbis_gross(d, 20, 148, 2)
            for x0, y0, sx in ((0, 9, 1), (319, 9, -1)):  # Spinnweben in den Ecken
                for k in (10, 20, 30):
                    d.line((x0, y0 + k, x0 + sx * k, y0), fill=(226, 226, 232))
                d.line((x0, y0, x0 + sx * 26, y0 + 26), fill=(226, 226, 232))
            d.rectangle((182, 120, 210, 134), fill=(42, 46, 54)); d.rectangle((180, 116, 212, 120), fill=(78, 84, 94)); d.rectangle((184, 116, 208, 118), fill=ORANGE)
        elif nacht:
            pass
    return paint


def strasse(himmel, haus1, haus2, pflaster1, pflaster2, abend):
    def paint(d):
        ink = INK[:3]
        d.rectangle((0, 0, 319, 100), fill=himmel)
        if abend:
            d.ellipse((250, 10, 276, 36), fill=(244, 236, 200)); d.ellipse((244, 8, 266, 30), fill=himmel)
            for x, y in ((20, 14), (60, 30), (110, 10), (160, 24), (210, 12), (300, 44)):
                d.point((x, y), fill=(244, 236, 200))
        else:
            for x, y, w in ((30, 16, 50), (150, 28, 70), (250, 12, 44)):
                d.rectangle((x, y, x + w, y + 7), fill=(250, 250, 244)); d.rectangle((x + 8, y - 5, x + w - 10, y), fill=(250, 250, 244))
        # Häuserzeile
        for i, x in enumerate(range(-6, 320, 66)):
            c = haus1 if i % 2 else haus2
            h = 54 + (i * 13) % 20
            d.rectangle((x, 104 - h, x + 62, 110), fill=ink); d.rectangle((x + 3, 107 - h, x + 59, 110), fill=c)
            d.polygon([(x - 2, 106 - h), (x + 31, 86 - h), (x + 64, 106 - h)], fill=(90, 44, 36), outline=ink)
            for wx in (x + 10, x + 38):
                d.rectangle((wx, 116 - h, wx + 14, 132 - h), fill=ink); d.rectangle((wx + 2, 118 - h, wx + 12, 130 - h), fill=GOLD if abend else (170, 208, 226))
            d.rectangle((x + 24, 82, x + 38, 110), fill=ink); d.rectangle((x + 26, 84, x + 36, 110), fill=(138, 47, 42) if i % 2 else (47, 107, 79)); d.rectangle((x + 34, 96, x + 35, 97), fill=GOLD)
            if abend:
                kuerbis_gross(d, x + 42, 98, 1, GOLD if i % 2 else PURPLE)
        # Pflaster
        d.rectangle((0, 110, 319, 179), fill=pflaster2)
        for y in range(112, 180, 8):
            for x in range((y // 8 % 2) * 6 - 6, 320, 12):
                d.rectangle((x, y, x + 9, y + 5), fill=pflaster1)
        # Bäume mit Herbstlaub und Laub auf der Straße
        for tx in (46, 178, 292):
            d.rectangle((tx - 3, 60, tx + 3, 116), fill=ink); d.rectangle((tx - 1, 60, tx + 1, 116), fill=(90, 58, 36))
            for cx, cy, c in ((tx, 46, (200, 112, 42)), (tx - 14, 56, AMBER), (tx + 14, 56, (176, 59, 43)), (tx, 62, (200, 112, 42))):
                d.ellipse((cx - 16, cy - 13, cx + 16, cy + 13), fill=ink); d.ellipse((cx - 14, cy - 11, cx + 14, cy + 11), fill=c)
        for k in range(46):
            x, y = (k * 71) % 316, 116 + (k * 37) % 60
            d.rectangle((x, y, x + 3, y + 1), fill=(AMBER, (200, 112, 42), (176, 59, 43))[k % 3])
        if abend:
            kuerbis_gross(d, 96, 138, 3); kuerbis_gross(d, 214, 150, 2, PURPLE)
    return paint


def schanze_bg(d):
    ink = INK[:3]
    d.rectangle((0, 0, 319, 120), fill=(16, 18, 40))
    for k in range(60):
        d.point(((k * 53) % 320, (k * 29) % 100), fill=(226, 226, 240))
    # Feuerwerk in Grün und Lila
    for cx, cy, c, n in ((70, 36, GREEN, 30), (236, 30, PURPLE, 34), (160, 58, GREEN, 22), (290, 70, PURPLE, 18), (22, 74, PURPLE, 16)):
        for k in range(16):
            import math
            a = k * math.pi / 8
            for s in range(6, n, 4):
                x, y = cx + math.cos(a) * s, cy + math.sin(a) * s * 0.9
                d.rectangle((x, y, x + 1, y + 1), fill=c if s < n - 6 else (250, 250, 244))
        d.rectangle((cx - 1, cy - 1, cx + 2, cy + 2), fill=(250, 250, 244))
    # Hügel und Wiese
    d.ellipse((-60, 96, 380, 260), fill=(30, 70, 40)); d.rectangle((0, 150, 319, 179), fill=(30, 70, 40))
    for k in range(40):
        d.rectangle(((k * 41) % 318, 124 + (k * 23) % 54, (k * 41) % 318 + 1, 126 + (k * 23) % 54), fill=(46, 96, 54))
    # die Schanze: Holzhütte mit Lichterkette aus Kürbissen
    d.rectangle((104, 70, 216, 132), fill=ink); d.rectangle((107, 73, 213, 132), fill=(110, 78, 46))
    for y in range(78, 132, 8):
        d.line((107, y, 213, y), fill=(80, 54, 30))
    d.polygon([(96, 74), (160, 44), (224, 74)], fill=(70, 44, 26), outline=ink)
    d.rectangle((148, 98, 172, 132), fill=ink); d.rectangle((150, 100, 170, 132), fill=(60, 36, 22)); d.rectangle((166, 114, 167, 116), fill=GOLD)
    for wx in (116, 186):
        d.rectangle((wx, 88, wx + 20, 108), fill=ink); d.rectangle((wx + 2, 90, wx + 18, 106), fill=GOLD)
    for k, x in enumerate(range(100, 222, 12)):
        d.rectangle((x, 76 + (k % 2) * 2, x + 3, 79 + (k % 2) * 2), fill=ORANGE if k % 2 else PURPLE)
    kuerbis_gross(d, 60, 128, 3); kuerbis_gross(d, 226, 134, 3, PURPLE); kuerbis_gross(d, 128, 150, 2); kuerbis_gross(d, 180, 154, 2)
    # Stehtisch mit Bowle
    d.rectangle((268, 118, 300, 122), fill=ink); d.rectangle((270, 119, 298, 121), fill=(176, 130, 80)); d.rectangle((283, 122, 285, 160), fill=ink)
    d.rectangle((276, 108, 292, 118), fill=ink); d.rectangle((278, 110, 290, 117), fill=GREEN)


def kontaktbogen(pfad):
    kl = [(n, im) for n, im in DONE if im.size == (64, 64)]
    gr = [(n, im) for n, im in DONE if im.size != (64, 64)]
    w = 10 * 140
    sheet = Image.new("RGB", (w, 3 * 150 + 3 * 200), (120, 150, 110))
    for i, (n, im) in enumerate(kl):
        sheet.paste(im.resize((128, 128), Image.NEAREST), (6 + (i % 10) * 140, 6 + (i // 10) * 150), im.resize((128, 128), Image.NEAREST))
    for i, (n, im) in enumerate(gr):
        sheet.paste(im.resize((320, 180), Image.NEAREST), (6 + (i % 4) * 330, 460 + (i // 4) * 190))
    sheet.save(pfad)
    print("Kontaktbogen:", pfad, [n for n, _ in DONE])


if __name__ == "__main__":
    mmdose(); postit(); ordner(); rechner(); tonne(); waeschekorb(); truhe(); haustuer(); kuerbis(); mms()
    suppe(); spuele(); klo(); regentonne(); kessel(); batterie("q-batterie-gruen", (47, 107, 79), GREEN); batterie("q-batterie-lila", (96, 50, 140), PURPLE)
    bowle(); nebel(); trollkid(); stefan_rechner()
    bg("bg-haus", zimmer((236, 222, 184), (226, 208, 166), (176, 132, 82), (140, 100, 58), False, False))
    bg("bg-hexenhaus", zimmer((120, 96, 140), (106, 82, 126), (130, 96, 70), (96, 68, 48), True, True))
    bg("bg-worringen", strasse((178, 214, 232), (176, 96, 70), (200, 170, 130), (150, 144, 134), (112, 106, 98), False))
    bg("bg-spuk", strasse((52, 36, 84), (120, 70, 80), (104, 84, 110), (104, 98, 112), (74, 68, 84), True))
    bg("bg-schanze", schanze_bg)
    if len(sys.argv) > 1:
        kontaktbogen(sys.argv[1])
