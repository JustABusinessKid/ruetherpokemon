"""Grafik des Pakets gaeste der Ibiza-Welt (js/ibiza/gaeste), gezeichnet im Stil von art/kraemer.py: 64x64, Pixel in 2er-Schritten,
dunkelgrüne Kontur. Keine echten Gesichter, keine Marken, kein lesbarer Text. Aufruf im Projektordner:
    python art/ibiza-welt/gaeste/gaeste.py            zeichnet alle PNGs neu
    python art/ibiza-welt/gaeste/gaeste.py bogen.png  dazu ein Kontaktbogen (Pfad frei wählbar, nicht ins Repo)
"""
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
CREME, WEISS, GRAU, DUNKEL = (244, 232, 200), (250, 250, 245), (190, 196, 204), (40, 46, 54)
ROT, ROT_D, ORANGE, ORANGE_D, GOLD, GOLD_D = (224, 99, 76), (176, 59, 43), (242, 153, 74), (206, 116, 44), (242, 201, 76), (206, 158, 40)
GRUEN, GRUEN_D, TEAL, TEAL_D, BLAU, BLAU_D = (91, 181, 90), (47, 107, 79), (63, 193, 176), (36, 140, 128), (63, 142, 245), (38, 94, 180)
HOLZ, HOLZ_D, HOLZ_H, ROSA, LILA, SAND, HAUT = (138, 93, 54), (90, 58, 30), (176, 130, 80), (242, 143, 176), (155, 107, 223), (240, 212, 138), (242, 200, 160)
fertig = []


def new():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def o(d, x0, y0, x1, y1, c):
    d.ellipse((x0, y0, x1, y1), fill=c)


def p(d, pts, c):
    d.polygon(pts, fill=c)


def speichere(im, name, kontur=True):
    a = im.split()[3].point(lambda v: 255 if v else 0)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    if kontur:
        out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    out.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png", optimize=True)
    fertig.append(name)


def bild(name, kontur=True):
    def deko(f):
        im, d = new()
        f(d)
        speichere(im, name, kontur)
        return f
    return deko


# ---------- Figuren mit eigener Gestalt ----------
@bild("kroko")
def _(d):  # Maskottchen: Krokodilkostüm, aufrecht, offenes Maul, in dem man zwei müde Augen sieht
    p(d, [(7, 22), (2, 27), (3, 29), (10, 27)], GRUEN_D)                                   # Schwanz
    r(d, 10, 14, 21, 26, GRUEN); r(d, 13, 16, 18, 26, SAND)                                # Körper, Bauch
    for y in (18, 21, 24):
        r(d, 13, y, 18, y, GOLD_D)
    r(d, 10, 27, 14, 29, GRUEN_D); r(d, 17, 27, 21, 29, GRUEN_D)                           # Füße
    r(d, 7, 15, 9, 20, GRUEN); r(d, 22, 9, 24, 16, GRUEN); r(d, 22, 7, 25, 9, GRUEN)       # Arme, einer winkt
    r(d, 8, 5, 22, 13, GRUEN); r(d, 5, 8, 7, 12, GRUEN)                                    # Kopf
    r(d, 7, 9, 19, 11, DUNKEL); r(d, 11, 10, 12, 10, WEISS); r(d, 15, 10, 16, 10, WEISS)   # Maul, dahinter jemand
    for x in (7, 10, 13, 16, 19):
        r(d, x, 9, x, 9, WEISS)
    for x in (8, 11, 14, 17):
        r(d, x, 11, x, 11, WEISS)
    o(d, 9, 2, 13, 6, WEISS); o(d, 16, 2, 20, 6, WEISS); r(d, 11, 4, 12, 5, INK); r(d, 18, 4, 19, 5, INK)
    r(d, 12, 14, 19, 15, ORANGE); r(d, 14, 15, 17, 16, ORANGE)                             # Halstuch der Animation


@bild("putzwagen")
def _(d):  # beladen: Handtuchstapel, Flaschen, Wäschesack, Besen
    r(d, 4, 12, 27, 14, TEAL); r(d, 4, 20, 27, 22, TEAL); r(d, 4, 12, 5, 26, TEAL_D); r(d, 26, 12, 27, 26, TEAL_D)
    r(d, 7, 15, 14, 19, WEISS); r(d, 7, 16, 14, 16, BLAU); r(d, 7, 18, 14, 18, BLAU)
    r(d, 7, 6, 13, 11, WEISS); r(d, 7, 8, 13, 8, ROSA); r(d, 7, 10, 13, 10, ROSA)
    r(d, 16, 7, 17, 11, GRUEN); r(d, 19, 6, 20, 11, GOLD); r(d, 19, 5, 20, 5, ROT)
    p(d, [(16, 15), (25, 15), (24, 25), (17, 25)], CREME); r(d, 16, 15, 25, 16, SAND)
    r(d, 23, 1, 23, 11, HOLZ); r(d, 21, 1, 25, 3, SAND)
    o(d, 4, 26, 8, 30, DUNKEL); o(d, 23, 26, 27, 30, DUNKEL)


# ---------- Dinge ----------
@bild("chip")
def _(d):
    o(d, 5, 6, 26, 27, ORANGE_D); o(d, 5, 4, 26, 25, ORANGE)
    for w in range(0, 360, 45):
        x, y = 15.5 + 9 * math.cos(math.radians(w)), 14.5 + 9 * math.sin(math.radians(w)); r(d, round(x) - 1, round(y) - 1, round(x), round(y), WEISS)
    o(d, 9, 8, 22, 21, CREME); p(d, [(15, 9), (17, 13), (21, 13), (18, 16), (19, 20), (15, 18), (12, 20), (13, 16), (10, 13), (14, 13)], GOLD_D)


@bild("ente")
def _(d):
    o(d, 5, 14, 26, 28, GOLD); o(d, 14, 4, 25, 16, GOLD); p(d, [(5, 19), (3, 14), (10, 17)], GOLD)
    r(d, 25, 9, 29, 12, ORANGE); r(d, 25, 11, 29, 12, ORANGE_D); r(d, 20, 8, 22, 10, WEISS); r(d, 21, 8, 22, 10, INK); r(d, 19, 6, 23, 6, GOLD_D)
    p(d, [(9, 19), (18, 18), (16, 24), (10, 24)], GOLD_D)


@bild("schwan")
def _(d):  # aus einem Handtuch gefaltet
    p(d, [(4, 26), (7, 16), (17, 20), (27, 14), (28, 26)], WEISS); p(d, [(8, 18), (17, 21), (15, 26), (7, 26)], (226, 230, 236))
    r(d, 19, 6, 22, 18, WEISS); r(d, 15, 4, 22, 8, WEISS); r(d, 12, 6, 15, 7, ORANGE); r(d, 17, 5, 17, 5, INK)
    r(d, 5, 24, 28, 24, TEAL); r(d, 20, 10, 21, 16, (226, 230, 236))


@bild("blume")
def _(d):
    r(d, 15, 17, 16, 29, GRUEN_D); p(d, [(16, 25), (23, 20), (24, 24)], GRUEN)
    for w in range(-90, 270, 72):
        x, y = 15.5 + 6 * math.cos(math.radians(w)), 12 + 6 * math.sin(math.radians(w)); o(d, x - 4.5, y - 4.5, x + 4.5, y + 4.5, ROT)
    o(d, 12, 9, 19, 16, ROT_D); r(d, 15, 6, 16, 13, GOLD); r(d, 14, 5, 17, 6, GOLD)


@bild("krimi")
def _(d):
    r(d, 7, 4, 24, 27, DUNKEL); r(d, 7, 4, 9, 27, ROT_D); r(d, 11, 24, 24, 26, WEISS); r(d, 12, 7, 22, 9, GOLD)
    r(d, 15, 12, 19, 20, GRUEN_D); r(d, 14, 14, 20, 16, GRUEN_D); r(d, 16, 11, 18, 12, SAND); r(d, 13, 12, 21, 12, SAND)   # der Gärtner, als Schatten
    r(d, 20, 17, 21, 21, GRAU)


@bild("teamshirt")
def _(d):
    p(d, [(4, 9), (11, 5), (20, 5), (27, 9), (25, 15), (22, 14), (22, 27), (9, 27), (9, 14), (6, 15)], ORANGE)
    r(d, 12, 5, 19, 7, ORANGE_D); r(d, 12, 14, 19, 16, WEISS); r(d, 12, 18, 19, 18, WEISS); r(d, 9, 25, 22, 27, ORANGE_D)


@bild("pokal")
def _(d):
    r(d, 10, 4, 21, 14, GOLD); r(d, 12, 15, 19, 17, GOLD); r(d, 14, 18, 17, 22, GOLD_D); r(d, 10, 23, 21, 27, DUNKEL); r(d, 13, 24, 18, 25, WEISS)
    r(d, 6, 6, 9, 7, GOLD_D); r(d, 6, 8, 7, 11, GOLD_D); r(d, 8, 11, 9, 12, GOLD_D); r(d, 22, 6, 25, 7, GOLD_D); r(d, 24, 8, 25, 11, GOLD_D); r(d, 22, 11, 23, 12, GOLD_D)
    r(d, 11, 5, 12, 12, (255, 240, 170)); r(d, 19, 5, 21, 14, GOLD_D)


@bild("bademantel")
def _(d):
    p(d, [(5, 10), (12, 5), (19, 5), (26, 10), (26, 20), (23, 20), (23, 28), (8, 28), (8, 20), (5, 20)], WEISS)
    p(d, [(12, 5), (15, 14), (19, 5)], HAUT); p(d, [(11, 5), (13, 5), (16, 15), (15, 19)], GRAU); p(d, [(20, 5), (18, 5), (15, 15), (16, 19)], GRAU)
    r(d, 8, 18, 23, 20, ORANGE); r(d, 16, 21, 17, 25, ORANGE); r(d, 19, 11, 21, 13, GOLD)


@bild("krokodil")
def _(d):  # Schwimmreifen
    o(d, 3, 11, 26, 29, GRUEN); o(d, 9, 16, 20, 24, (0, 0, 0, 0))
    for x, y in ((5, 17), (8, 25), (15, 27), (22, 24)):
        r(d, x, y, x + 1, y + 1, GRUEN_D)
    r(d, 20, 5, 29, 13, GRUEN); r(d, 23, 10, 30, 10, DUNKEL); r(d, 24, 10, 24, 10, WEISS); r(d, 26, 10, 26, 10, WEISS); r(d, 28, 10, 28, 10, WEISS); o(d, 20, 3, 24, 7, WEISS); r(d, 22, 5, 22, 5, INK)


@bild("fluegel")
def _(d):
    for x in (4, 18):
        o(d, x, 8, x + 9, 23, ORANGE); r(d, x + 3, 12, x + 6, 19, ORANGE_D); r(d, x + 1, 10, x + 2, 14, (255, 200, 140)); r(d, x + 4, 6, x + 5, 8, WEISS)


@bild("dose")
def _(d):
    r(d, 10, 6, 21, 26, GOLD); r(d, 11, 4, 20, 5, GRAU); r(d, 11, 27, 20, 28, GRAU); r(d, 10, 11, 21, 19, WEISS); r(d, 13, 13, 18, 17, ROT_D); r(d, 11, 6, 12, 26, (255, 236, 160)); r(d, 14, 3, 17, 3, DUNKEL)


@bild("stempelkarte")
def _(d):
    r(d, 3, 7, 28, 25, CREME); r(d, 3, 7, 28, 10, ORANGE)
    for i, (x, y) in enumerate([(5, 12), (11, 12), (17, 12), (23, 12), (5, 19), (11, 19), (17, 19), (23, 19)]):
        o(d, x, y, x + 4, y + 4, [ROT_D, BLAU_D, GRUEN_D, LILA, ROT_D, (214, 200, 164), (214, 200, 164), (214, 200, 164)][i])


# ---------- Kleidung: Overlay um das echte Gesicht (Mitte bleibt frei, siehe welt.js kleidung: 64 px → 40 px, Gesicht 28 px) ----------
@bild("an-bademantel")
def _(d):
    p(d, [(2, 31), (4, 26), (9, 25), (13, 31)], WEISS); p(d, [(29, 31), (27, 26), (22, 25), (18, 31)], WEISS); r(d, 9, 28, 22, 31, WEISS); p(d, [(12, 28), (19, 28), (15, 31)], HAUT); r(d, 4, 29, 5, 31, GRAU); r(d, 26, 29, 27, 31, GRAU)


@bild("an-krokodil")
def _(d):
    r(d, 2, 26, 26, 30, GRUEN); r(d, 4, 29, 24, 30, GRUEN_D); r(d, 6, 27, 7, 27, GRUEN_D); r(d, 13, 27, 14, 27, GRUEN_D)
    r(d, 25, 22, 31, 27, GRUEN); r(d, 28, 25, 31, 25, DUNKEL); r(d, 29, 25, 29, 25, WEISS); r(d, 27, 21, 28, 22, WEISS); r(d, 28, 22, 28, 22, INK)
    p(d, [(3, 26), (0, 22), (1, 28)], GRUEN_D)


@bild("an-fluegel")
def _(d):
    for x in (0, 28):
        r(d, x, 19, x + 3, 27, ORANGE); r(d, x + 1, 21, x + 2, 25, ORANGE_D); r(d, x, 19, x + 3, 19, (255, 200, 140))


# ---------- Kulisse und Mitmach-Stellen ----------
@bild("zielscheibe")
def _(d):
    r(d, 7, 22, 9, 30, HOLZ); r(d, 22, 22, 24, 30, HOLZ); r(d, 15, 24, 16, 28, HOLZ_D)
    for k, c in enumerate([WEISS, DUNKEL, BLAU, ROT, GOLD]):
        o(d, 4 + 2.3 * k, 2 + 2.3 * k, 27 - 2.3 * k, 25 - 2.3 * k, c)
    r(d, 20, 6, 27, 7, HOLZ_H); r(d, 26, 4, 28, 5, ROT); r(d, 26, 8, 28, 9, ROT)


@bild("bogen")
def _(d):
    d.arc((4, 2, 24, 30), -80, 80, fill=HOLZ, width=3); d.line((16, 3, 16, 29), fill=WEISS); r(d, 6, 15, 25, 16, HOLZ_H); p(d, [(25, 12), (30, 15), (25, 19)], GRAU); r(d, 5, 13, 8, 14, ROT); r(d, 5, 17, 8, 18, ROT)


@bild("boccia")
def _(d):
    r(d, 2, 27, 29, 29, SAND)
    for x, y, c, h in ((3, 14, ROT, (246, 160, 140)), (16, 13, BLAU, (160, 200, 255)), (10, 4, GRUEN, (180, 226, 180))):
        o(d, x, y, x + 12, y + 12, c); r(d, x + 3, y + 3, x + 4, y + 4, h)
    o(d, 13, 22, 18, 27, GOLD)


@bild("minigolf")
def _(d):  # Bahn vier: der Vulkan
    r(d, 2, 24, 29, 28, GRUEN); r(d, 2, 28, 29, 29, GRUEN_D); p(d, [(5, 24), (12, 9), (19, 9), (26, 24)], HOLZ); p(d, [(12, 9), (19, 9), (21, 14), (17, 12), (15, 17), (12, 12), (10, 14)], ROT)
    r(d, 13, 8, 18, 9, GOLD); o(d, 11, 2, 15, 6, GRAU); o(d, 15, 1, 20, 6, (214, 218, 224)); o(d, 22, 21, 26, 25, WEISS); r(d, 4, 16, 4, 24, GRAU); p(d, [(5, 16), (9, 18), (5, 20)], ROT_D)


@bild("jury")
def _(d):  # Jurytisch mit Wertungstafeln
    r(d, 2, 20, 29, 23, BLAU_D); r(d, 2, 24, 29, 28, BLAU); r(d, 2, 26, 29, 26, WEISS)
    for x, y, n in ((3, 8, 2), (12, 5, 3), (21, 8, 1)):
        r(d, x + 3, y + 8, x + 4, 19, HOLZ); r(d, x, y, x + 7, y + 8, WEISS)
        for i in range(n):
            r(d, x + 1 + 2 * i, y + 2, x + 1 + 2 * i, y + 6, ROT_D)


@bild("dart")
def _(d):
    o(d, 3, 3, 28, 28, DUNKEL)
    for i in range(12):
        d.pieslice((5, 5, 26, 26), i * 30, i * 30 + 30, fill=CREME if i % 2 else DUNKEL)
    d.arc((5, 5, 26, 26), 0, 360, fill=ROT_D); d.arc((9, 9, 22, 22), 0, 360, fill=GRUEN); o(d, 13, 13, 18, 18, GRUEN_D); r(d, 15, 15, 16, 16, ROT)
    d.line((19, 12, 27, 4), fill=GRAU); r(d, 26, 2, 29, 5, ORANGE)


@bild("volleyball")
def _(d):
    r(d, 2, 5, 3, 29, HOLZ); r(d, 28, 5, 29, 29, HOLZ); r(d, 3, 7, 28, 8, WEISS)
    for x in range(5, 28, 4):
        r(d, x, 8, x, 17, GRAU)
    for y in (11, 14, 17):
        r(d, 3, y, 28, y, GRAU)
    o(d, 9, 15, 22, 28, WEISS); d.arc((5, 11, 18, 26), -30, 80, fill=BLAU, width=2); d.arc((14, 13, 28, 28), 130, 240, fill=GOLD_D, width=2)


@bild("fruehsport")
def _(d):  # Sonne über dem Meer, davor eine Strichfigur mit Armen oben
    o(d, 6, 5, 25, 24, GOLD); r(d, 2, 21, 29, 25, BLAU); r(d, 2, 26, 29, 29, SAND); r(d, 5, 22, 10, 22, WEISS); r(d, 20, 23, 26, 23, WEISS)
    o(d, 13, 9, 18, 14, HAUT); r(d, 13, 15, 18, 21, ORANGE); r(d, 10, 6, 11, 15, HAUT); r(d, 20, 6, 21, 15, HAUT); r(d, 11, 15, 20, 16, ORANGE); r(d, 13, 22, 14, 28, DUNKEL); r(d, 17, 22, 18, 28, DUNKEL)


@bild("nudel")
def _(d):  # Schaumstoffnudeln und Badekappe
    d.arc((3, 8, 28, 40), 180, 360, fill=ROSA, width=4); d.arc((8, 13, 23, 35), 180, 360, fill=TEAL, width=3)
    r(d, 1, 25, 30, 29, BLAU); r(d, 3, 25, 9, 25, WEISS); r(d, 14, 26, 19, 26, WEISS); r(d, 23, 25, 28, 25, WEISS)
    o(d, 11, 16, 20, 25, HAUT); d.pieslice((10, 14, 21, 25), 180, 360, fill=WEISS); r(d, 12, 16, 13, 17, ROSA); r(d, 17, 16, 18, 17, ROSA); r(d, 13, 21, 13, 21, INK); r(d, 18, 21, 18, 21, INK)


@bild("tanz")
def _(d):  # zwei Paar Schuhe mit Schrittspur
    for x, y, c in ((4, 18, DUNKEL), (10, 21, DUNKEL), (19, 6, ROT), (25, 9, ROT)):
        o(d, x, y, x + 4, y + 6, c); r(d, x + 1, y + 7, x + 3, y + 8, c)
    for x, y in ((13, 15), (16, 12)):
        r(d, x, y, x + 1, y + 1, GOLD)
    r(d, 6, 4, 6, 12, TEAL); r(d, 6, 4, 12, 5, TEAL); r(d, 12, 4, 12, 10, TEAL); o(d, 3, 10, 7, 14, TEAL); o(d, 9, 9, 13, 13, TEAL)


@bild("bingotrommel")
def _(d):
    r(d, 7, 25, 24, 28, HOLZ); r(d, 8, 17, 9, 25, GRAU); r(d, 22, 17, 23, 25, GRAU); o(d, 5, 3, 26, 24, (206, 226, 236))
    for x, y, c in ((8, 13, ROT), (13, 16, GOLD), (18, 14, BLAU), (15, 10, GRUEN), (10, 8, LILA), (19, 8, ORANGE), (14, 4, WEISS)):
        o(d, x, y, x + 4, y + 4, c); r(d, x + 1, y + 1, x + 1, y + 1, WEISS)
    d.arc((5, 3, 26, 24), 0, 360, fill=GRAU); r(d, 26, 13, 30, 14, GRAU); r(d, 29, 9, 30, 14, ROT_D)


@bild("quiz")
def _(d):
    r(d, 3, 4, 28, 22, HOLZ); r(d, 5, 6, 26, 20, GRUEN_D); r(d, 12, 8, 18, 9, WEISS); r(d, 17, 9, 19, 12, WEISS); r(d, 14, 12, 17, 14, WEISS); r(d, 14, 17, 16, 18, GOLD)
    r(d, 7, 23, 8, 29, HOLZ_D); r(d, 23, 23, 24, 29, HOLZ_D); r(d, 21, 19, 25, 20, WEISS)


@bild("musikbox")
def _(d):
    r(d, 7, 3, 24, 28, DUNKEL); r(d, 8, 4, 23, 5, (90, 98, 108)); o(d, 10, 6, 21, 13, (90, 98, 108)); o(d, 13, 7, 18, 12, GRAU); o(d, 8, 14, 23, 27, (90, 98, 108)); o(d, 11, 17, 20, 25, DUNKEL); o(d, 14, 19, 17, 22, GRAU); r(d, 22, 6, 22, 7, ROT)
    r(d, 26, 6, 27, 11, ORANGE); r(d, 27, 6, 29, 7, ORANGE); o(d, 25, 10, 27, 12, ORANGE)


@bild("matte")
def _(d):
    p(d, [(3, 12), (26, 8), (29, 20), (6, 25)], LILA); p(d, [(3, 12), (7, 11), (10, 24), (6, 25)], (186, 150, 236)); o(d, 24, 17, 30, 23, (186, 150, 236)); r(d, 26, 19, 27, 20, LILA)


@bild("tafel")
def _(d):  # Aushang mit Programm
    r(d, 4, 2, 27, 20, HOLZ); r(d, 6, 4, 25, 18, CREME); r(d, 6, 4, 25, 7, ORANGE); r(d, 13, 5, 18, 6, WEISS)
    for y, w, c in ((9, 9, ROT_D), (12, 12, BLAU_D), (15, 7, GRUEN_D)):
        r(d, 8, y, 9, y + 1, c); r(d, 11, y, 11 + w, y, DUNKEL)
    r(d, 8, 21, 9, 29, HOLZ_D); r(d, 22, 21, 23, 29, HOLZ_D); r(d, 24, 12, 24, 17, WEISS)


@bild("gewinnregal")
def _(d):
    r(d, 3, 2, 28, 29, HOLZ); r(d, 5, 4, 26, 10, HOLZ_D); r(d, 5, 13, 26, 19, HOLZ_D); r(d, 5, 22, 26, 27, HOLZ_D)
    o(d, 6, 6, 11, 10, GOLD); r(d, 11, 7, 12, 8, ORANGE); r(d, 15, 5, 17, 10, GOLD_D); r(d, 21, 6, 24, 10, WEISS); r(d, 21, 8, 24, 8, BLAU)
    r(d, 6, 15, 12, 19, WEISS); r(d, 6, 17, 12, 17, ROSA); r(d, 15, 14, 24, 19, GRUEN); r(d, 21, 15, 22, 16, WEISS); r(d, 17, 18, 24, 18, WEISS)
    for x, c in ((6, GOLD), (10, GOLD), (14, GOLD)):
        r(d, x, 23, x + 2, 27, c)
    r(d, 19, 22, 24, 27, ORANGE); r(d, 21, 24, 22, 25, WEISS)


# ---------- Stempel: runder Abdruck auf Papier, jeder mit eigenem Motiv und leicht anderer Farbe ----------
def stempel(kurz, farbe, motiv, zacken=0):
    im, d = new()
    r(d, 1, 1, 30, 30, CREME); r(d, 1, 29, 30, 30, (214, 200, 164))
    o(d, 3, 3, 28, 28, farbe); o(d, 5, 5, 26, 26, CREME)
    if zacken:
        for w in range(0, 360, 360 // zacken):
            x, y = 15.5 + 12.5 * math.cos(math.radians(w)), 15.5 + 12.5 * math.sin(math.radians(w)); r(d, round(x), round(y), round(x), round(y), CREME)
    motiv(d, farbe)
    for i in range(16):  # der Abdruck ist nie ganz voll
        x, y = (i * 37 + len(kurz) * 11) % 24 + 4, (i * 53 + len(kurz) * 7) % 24 + 4
        r(d, x, y, x, y, CREME)
    speichere(im, f"st-{kurz}")


def m_sonne(d, c):
    o(d, 11, 9, 20, 18, c); r(d, 8, 20, 23, 21, c); r(d, 10, 23, 21, 23, c)
    for x, y in ((15, 6), (9, 8), (22, 8), (7, 14), (24, 14)):
        r(d, x, y, x, y + 1, c)


def m_ziel(d, c):
    o(d, 8, 8, 23, 23, c); o(d, 10, 10, 21, 21, CREME); o(d, 12, 12, 19, 19, c); o(d, 14, 14, 17, 17, CREME); d.line((16, 15, 24, 7), fill=c)


def m_kugeln(d, c):
    o(d, 7, 14, 15, 22, c); o(d, 16, 14, 24, 22, c); o(d, 12, 7, 19, 14, c); r(d, 9, 16, 10, 17, CREME); r(d, 18, 16, 19, 17, CREME)


def m_vulkan(d, c):
    p(d, [(7, 23), (13, 13), (18, 13), (24, 23)], c); r(d, 14, 8, 14, 11, c); r(d, 17, 7, 17, 11, c); r(d, 11, 9, 11, 10, c); r(d, 20, 9, 20, 10, c); p(d, [(14, 14), (17, 14), (16, 19)], CREME)


def m_arme(d, c):
    o(d, 13, 9, 18, 14, c); r(d, 9, 7, 10, 15, c); r(d, 21, 7, 22, 15, c); r(d, 11, 15, 20, 16, c)
    for x in range(7, 24, 4):
        r(d, x, 19, x + 1, 19, c); r(d, x + 2, 20, x + 3, 20, c); r(d, x, 23, x + 1, 23, c); r(d, x + 2, 22, x + 3, 22, c)


def m_schirm(d, c):
    d.pieslice((7, 7, 24, 24), 180, 360, fill=c); r(d, 15, 15, 16, 23, c); r(d, 12, 22, 15, 23, c); r(d, 11, 9, 11, 15, CREME); r(d, 20, 9, 20, 15, CREME)


def m_platsch(d, c):
    r(d, 14, 7, 17, 13, c); p(d, [(7, 20), (10, 12), (12, 20)], c); p(d, [(24, 20), (21, 12), (19, 20)], c); p(d, [(12, 20), (15, 15), (19, 20)], c); r(d, 7, 21, 24, 23, c)


def m_dart(d, c):
    d.line((8, 23, 18, 13), fill=c, width=2); p(d, [(17, 14), (23, 5), (25, 8)], c); p(d, [(18, 15), (26, 10), (24, 7)], c); r(d, 7, 23, 8, 24, c)


def m_lauf(d, c):
    o(d, 15, 6, 19, 10, c); p(d, [(12, 11), (18, 11), (17, 17), (13, 17)], c); d.line((12, 12, 8, 15), fill=c, width=2); d.line((18, 12, 22, 14), fill=c, width=2); r(d, 6, 19, 25, 20, c); r(d, 8, 22, 23, 23, c)


def m_volley(d, c):
    o(d, 7, 7, 24, 24, c); d.arc((3, 3, 18, 22), -30, 80, fill=CREME, width=2); d.arc((14, 6, 30, 26), 130, 240, fill=CREME, width=2)


def m_bingo(d, c):
    for i in range(3):
        for j in range(3):
            r(d, 8 + 6 * i, 8 + 6 * j, 11 + 6 * i, 11 + 6 * j, c)
    r(d, 9, 15, 10, 16, CREME); r(d, 15, 15, 16, 16, CREME); r(d, 21, 15, 22, 16, CREME)


def m_schuh(d, c):
    o(d, 8, 12, 13, 19, c); r(d, 9, 21, 12, 23, c); o(d, 17, 7, 22, 14, c); r(d, 18, 16, 21, 18, c)


def m_frage(d, c):
    r(d, 11, 7, 19, 9, c); r(d, 18, 9, 21, 13, c); r(d, 14, 13, 19, 15, c); r(d, 14, 15, 16, 18, c); r(d, 14, 21, 16, 23, c)


def m_kroko(d, c):
    r(d, 7, 12, 24, 15, c); r(d, 7, 18, 20, 21, c); o(d, 17, 7, 22, 12, c); r(d, 19, 9, 20, 10, CREME)
    for x in (8, 11, 14, 17):
        r(d, x, 16, x + 1, 16, c); r(d, x + 1, 17, x + 1, 17, c)


def m_tomate(d, c):
    o(d, 8, 9, 23, 23, c); r(d, 14, 6, 17, 10, c); r(d, 11, 14, 12, 15, CREME); r(d, 19, 14, 20, 15, CREME); r(d, 13, 19, 18, 19, CREME); r(d, 12, 20, 12, 20, CREME); r(d, 19, 20, 19, 20, CREME)


def m_hand(d, c):
    r(d, 11, 13, 21, 22, c); r(d, 11, 7, 12, 13, c); r(d, 14, 6, 15, 13, c); r(d, 17, 6, 18, 13, c); r(d, 20, 8, 21, 13, c); r(d, 8, 14, 10, 18, c); r(d, 13, 23, 19, 24, c)


for kurz, farbe, motiv, zacken in (
        ("fruehsport", ORANGE_D, m_sonne, 0), ("bogenschiessen", ROT_D, m_ziel, 12), ("boccia", BLAU_D, m_kugeln, 0), ("minigolf", GRUEN_D, m_vulkan, 12), ("wassergymnastik", TEAL_D, m_arme, 0), ("trockengym", LILA, m_schirm, 12),
        ("arschbombe", BLAU_D, m_platsch, 24), ("dart", ROT_D, m_dart, 0), ("aquajogging", TEAL_D, m_lauf, 12), ("volleyball", ORANGE_D, m_volley, 24), ("bingo", LILA, m_bingo, 0), ("tanzkurs", ROT_D, m_schuh, 24),
        ("quiz", GRUEN_D, m_frage, 0), ("kroko", GRUEN_D, m_kroko, 24), ("blamage", ROT_D, m_tomate, 12), ("standhaft", DUNKEL, m_hand, 0)):
    stempel(kurz, farbe, motiv, zacken)

print(len(fertig), "Bilder")
if len(sys.argv) > 1:
    n = 10
    bogen = Image.new("RGB", (n * 72, math.ceil(len(fertig) / n) * 72), (120, 150, 130))
    for i, name in enumerate(fertig):
        im = Image.open(OUT / f"{name}.png"); bogen.paste(im, (i % n * 72 + 4, i // n * 72 + 4), im)
    bogen.resize((bogen.width * 2, bogen.height * 2), Image.NEAREST).save(sys.argv[1])
