"""Grafik der Park-Pakete einzug und lounge, im Stil von art/ibiza-welt/gaeste/gaeste.py: 32x32 Bildpunkte, dunkelgrüne Kontur, doppelt so groß gespeichert.
Keine echten Gesichter, keine Marken. rad, zahnrad-gold und zahnrad-grau sind aus der gebackenen Parkkarte geschnitten (art/park/karte-park), damit sie sich am Stahltor drehen können.
Aufruf im Projektordner: python art/park/einzug/einzug.py [bogen.png]
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

PARK = Path(__file__).resolve().parent.parent
INK = (22, 58, 44, 255)
CREME, WEISS, GRAU, GRAU_D, DUNKEL = (244, 232, 200), (250, 250, 245), (190, 196, 204), (120, 128, 140), (40, 46, 54)
ROT, ROT_D, ORANGE, GOLD, GOLD_D = (224, 99, 76), (176, 59, 43), (242, 153, 74), (242, 201, 76), (206, 158, 40)
GRUEN, GRUEN_D, TEAL, TEAL_D, BLAU, BLAU_D, MARINE = (91, 181, 90), (47, 107, 79), (63, 193, 176), (36, 140, 128), (63, 142, 245), (38, 94, 180), (34, 52, 92)
HOLZ, HOLZ_D, HOLZ_H, ROSA, LILA, LILA_D, EIS = (138, 93, 54), (90, 58, 30), (176, 130, 80), (242, 143, 176), (155, 107, 223), (104, 66, 160), (200, 232, 250)
HAUT, HAUT_D, BRAUN = (242, 200, 160), (214, 160, 118), (150, 100, 66)
fertig = []


def r(d, x0, y0, x1, y1, c): d.rectangle((x0, y0, x1, y1), fill=c)
def o(d, x0, y0, x1, y1, c): d.ellipse((x0, y0, x1, y1), fill=c)
def p(d, pts, c): d.polygon(pts, fill=c)


def speichere(im, name, mal=2, kontur=True):
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    if kontur:
        out.paste(INK, (0, 0), im.split()[3].point(lambda v: 255 if v else 0).filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    out.resize((im.width * mal, im.height * mal), Image.NEAREST).save(PARK / f"{name}.png", optimize=True)
    fertig.append(name)


def bild(name, w=32, h=32, mal=2, kontur=True):
    def deko(f):
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        f(ImageDraw.Draw(im))
        speichere(im, name, mal, kontur)
        return f
    return deko


def mensch(d, jacke, hose, haar, haut=HAUT, mund=ROT_D, knopf=None, schlips=None, rock=False, bart=None, schuh=DUNKEL):
    r(d, 11, 27, 14, 30, hose if not rock else haut); r(d, 17, 27, 20, 30, hose if not rock else haut); r(d, 10, 29, 14, 30, schuh); r(d, 17, 29, 21, 30, schuh)
    r(d, 9, 17, 22, 26, jacke); r(d, 7, 18, 8, 24, jacke); r(d, 23, 18, 24, 24, jacke); r(d, 7, 24, 8, 25, haut); r(d, 23, 24, 24, 25, haut)
    if rock: r(d, 9, 25, 22, 27, hose)
    r(d, 9, 5, 22, 16, haut); r(d, 8, 9, 8, 12, haut); r(d, 23, 9, 23, 12, haut)
    r(d, 12, 10, 13, 11, DUNKEL); r(d, 18, 10, 19, 11, DUNKEL)
    r(d, 14, 14, 17, 14, mund)
    if bart: r(d, 11, 13, 20, 13, bart)
    r(d, 9, 4, 22, 6, haar)
    if knopf:
        for y in (19, 22, 25): r(d, 15, y, 16, y, knopf)
    if schlips: r(d, 14, 17, 17, 19, WEISS); r(d, 15, 18, 16, 23, schlips)


def zylinder(d, c, band): r(d, 7, 5, 24, 6, c); r(d, 11, 0, 20, 5, c); r(d, 11, 3, 20, 4, band)
def kappe(d, c, schild): r(d, 9, 3, 22, 6, c); r(d, 11, 2, 20, 3, c); r(d, 9, 6, 24, 7, schild)
def brille(d, c=DUNKEL): r(d, 11, 9, 14, 12, c); r(d, 17, 9, 20, 12, c); r(d, 15, 10, 16, 10, c); r(d, 12, 10, 13, 11, WEISS); r(d, 18, 10, 19, 11, WEISS)


# ---------- einzug: Leute ----------
@bild("einzug/losfee")
def _(d):  # Glitzerkleid, hochgestecktes Haar, Kugel in der Hand
    mensch(d, LILA, LILA_D, ROSA, mund=ROT, rock=True, schuh=LILA_D); o(d, 11, 0, 20, 6, ROSA); r(d, 8, 5, 9, 10, ROSA); r(d, 22, 5, 23, 10, ROSA)
    for x, y in ((11, 19), (15, 21), (19, 19), (13, 24), (18, 24), (21, 22)): r(d, x, y, x, y, GOLD)
    o(d, 24, 18, 29, 23, WEISS); r(d, 26, 20, 27, 21, ROT)


@bild("einzug/rost")
def _(d):  # Gehrock, Zylinder, weißer Backenbart, Uhrkette
    mensch(d, (74, 50, 44), DUNKEL, WEISS, bart=WEISS, schlips=ROT_D); zylinder(d, DUNKEL, GOLD_D); r(d, 9, 8, 10, 14, WEISS); r(d, 21, 8, 22, 14, WEISS); r(d, 17, 23, 21, 23, GOLD)


@bild("einzug/kessel")
def _(d):  # strenger Dutt, Kneifer, dunkelgrünes Kostüm mit Brosche
    mensch(d, GRUEN_D, GRUEN_D, GRAU, rock=True); o(d, 12, 0, 19, 5, GRAU); r(d, 9, 6, 9, 9, GRAU); r(d, 22, 6, 22, 9, GRAU); brille(d, GOLD_D); r(d, 11, 19, 12, 20, GOLD)


@bild("einzug/kolben")
def _(d):  # Meister im Blaumann, Schnauzer, das dicke Wartungsbuch vor dem Bauch
    mensch(d, BLAU_D, BLAU_D, HOLZ_D, bart=HOLZ_D); kappe(d, BLAU_D, MARINE); r(d, 10, 19, 21, 26, ROT_D); r(d, 10, 19, 11, 26, HOLZ_D); r(d, 13, 21, 19, 22, CREME)


@bild("einzug/polster")
def _(d):  # Hausdame: hellblau, weiße Schürze, Häubchen
    mensch(d, (128, 176, 214), (128, 176, 214), ORANGE, rock=True); r(d, 12, 19, 19, 27, WEISS); r(d, 10, 2, 21, 4, WEISS); r(d, 8, 5, 9, 12, ORANGE); r(d, 22, 5, 23, 12, ORANGE)


@bild("einzug/ordner")
def _(d):  # Vorzimmer: rote Brille, grauer Blazer, zwei Ordner
    mensch(d, GRAU_D, DUNKEL, HOLZ_D, rock=True, schlips=None); r(d, 8, 4, 9, 13, HOLZ_D); r(d, 22, 4, 23, 13, HOLZ_D); brille(d, ROT); r(d, 1, 15, 5, 26, TEAL_D); r(d, 2, 17, 4, 19, WEISS); r(d, 6, 16, 9, 26, ROT_D); r(d, 7, 18, 8, 20, WEISS)


@bild("einzug/chef-maschinen")
def _(d):  # Dieter Dampf: Schutzbrille auf der Stirn, Lederweste, Vollbart
    mensch(d, HOLZ, DUNKEL, HOLZ_D, knopf=GOLD); r(d, 9, 12, 22, 16, HOLZ_D); r(d, 14, 14, 17, 14, ROT_D); r(d, 9, 5, 22, 6, DUNKEL); o(d, 11, 3, 15, 7, GOLD); o(d, 17, 3, 21, 7, GOLD); r(d, 13, 5, 13, 5, EIS); r(d, 19, 5, 19, 5, EIS)


@bild("einzug/chef-hafen")
def _(d):  # Inge Flut: Südwester und Ölzeug
    mensch(d, GOLD, GOLD_D, GOLD, haut=HAUT_D, knopf=DUNKEL); r(d, 7, 5, 24, 7, GOLD_D); r(d, 10, 1, 21, 5, GOLD); r(d, 8, 8, 9, 13, HOLZ_H); r(d, 22, 8, 23, 13, HOLZ_H)


@bild("einzug/chef-dschungel")
def _(d):  # Björn Bügel: Tropenhelm, Khaki
    mensch(d, (190, 168, 112), (150, 128, 80), HOLZ, haut=BRAUN, mund=WEISS, knopf=HOLZ_D); r(d, 7, 5, 24, 6, (214, 196, 146)); o(d, 9, 0, 22, 8, (230, 214, 168)); r(d, 9, 4, 22, 4, HOLZ); r(d, 7, 6, 24, 6, (190, 168, 112))


@bild("einzug/chef-polar")
def _(d):  # Frida Frost: Pelzkapuze, Eisblau
    r(d, 6, 3, 25, 17, WEISS); mensch(d, BLAU, MARINE, GOLD, mund=ROT, knopf=WEISS); r(d, 9, 17, 22, 18, WEISS); r(d, 7, 2, 24, 4, WEISS)


# ---------- einzug: Dinge ----------
@bild("einzug/los")
def _(d):
    p(d, [(3, 11), (27, 7), (29, 20), (5, 24)], CREME); p(d, [(3, 11), (8, 10), (10, 23), (5, 24)], ROT)
    for i, z in enumerate(("111 001 111 100 111", "111 001 001 001 001", "101 101 111 001 001")):
        for y, zeile in enumerate(z.split()):
            for x, c in enumerate(zeile):
                if c == "1": r(d, 12 + i * 5 + x, 13 - (i > 0) + y, 12 + i * 5 + x, 13 - (i > 0) + y, DUNKEL)
    o(d, 20, 17, 25, 21, HOLZ)


@bild("einzug/mms")
def _(d):
    p(d, [(3, 9), (15, 6), (19, 16), (7, 21)], HOLZ_D); p(d, [(4, 10), (7, 9), (11, 19), (8, 20)], HOLZ)
    for x, y, c in ((18, 14, ROT), (22, 17, GOLD), (17, 20, BLAU), (23, 22, GRUEN), (13, 23, ORANGE), (19, 25, BLAU), (26, 12, GOLD), (8, 25, ROT)): o(d, x, y, x + 4, y + 3, c); r(d, x + 1, y + 1, x + 1, y + 1, WEISS)


@bild("einzug/urkunde")
def _(d):
    r(d, 4, 4, 27, 26, CREME); r(d, 6, 6, 25, 6, GOLD_D); r(d, 6, 24, 18, 24, GOLD_D)
    for y in (10, 13, 16): r(d, 8, y, 23, y, GRAU_D)
    r(d, 11, 19, 17, 19, BLAU_D); p(d, [(20, 22), (19, 30), (22, 28), (25, 30), (24, 22)], ROT_D); o(d, 18, 17, 25, 24, ROT); o(d, 20, 19, 23, 22, GOLD)


@bild("einzug/mappe")
def _(d):
    r(d, 4, 6, 27, 27, HOLZ_D); r(d, 5, 7, 26, 26, HOLZ); r(d, 8, 10, 23, 23, CREME); o(d, 12, 12, 19, 19, GOLD_D); o(d, 14, 14, 17, 17, CREME)
    for x, y in ((15, 10), (15, 20), (10, 15), (20, 15)): r(d, x, y, x + 1, y + 1, GOLD_D)
    r(d, 13, 3, 18, 7, GOLD)


@bild("einzug/leitstand")
def _(d):
    p(d, [(3, 15), (28, 15), (30, 27), (1, 27)], GRAU_D); r(d, 4, 3, 27, 14, DUNKEL); r(d, 5, 4, 12, 13, (20, 70, 60)); r(d, 14, 4, 26, 13, (24, 44, 84))
    for i, h in enumerate((3, 5, 4, 7, 6)): r(d, 15 + i * 2, 12 - h, 15 + i * 2, 12, GOLD)
    p(d, [(5, 11), (7, 8), (9, 10), (12, 5), (12, 6), (9, 11), (7, 9)], GRUEN); r(d, 6, 18, 8, 19, GRUEN); r(d, 10, 18, 12, 19, GOLD); o(d, 20, 18, 26, 24, ROT); r(d, 6, 22, 15, 24, WEISS)


@bild("einzug/foto")
def _(d):
    r(d, 3, 4, 28, 27, WEISS); r(d, 5, 6, 26, 21, BLAU); p(d, [(5, 21), (26, 9), (26, 21)], HOLZ_D); p(d, [(5, 19), (26, 7), (26, 9), (5, 21)], ROT)
    for i, c in enumerate((HOLZ_D, GRAU, ORANGE, GOLD)): x, y = 7 + i * 5, 15 - i * 3; r(d, x, y, x + 2, y + 2, HAUT); r(d, x, y - 1, x + 2, y - 1, c); r(d, x - 1, y - 3, x - 1, y, HAUT); r(d, x + 3, y - 3, x + 3, y, HAUT)


@bild("einzug/foto-boot")
def _(d):  # das runde Boot von oben, sechs Köpfe, ringsum Gischt
    r(d, 3, 4, 28, 27, WEISS); r(d, 5, 6, 26, 21, BLAU_D); o(d, 8, 6, 23, 21, GOLD_D); o(d, 9, 7, 22, 20, DUNKEL); o(d, 13, 11, 18, 16, GRAU_D)
    for (x, y), c in zip(((14, 7), (19, 9), (19, 15), (14, 18), (9, 15), (9, 9)), (HOLZ_D, GRAU, ORANGE, GOLD, DUNKEL, ROT)): r(d, x, y, x + 2, y + 2, HAUT); r(d, x, y - 1, x + 2, y - 1, c)
    for x, y in ((6, 8), (7, 17), (24, 7), (25, 15), (6, 13), (23, 19), (10, 20), (21, 6)): r(d, x, y, x + 1, y, WEISS)


@bild("einzug/torfluegel", 55, 38, 2, False)
def _(d):  # ein Flügel des Stahltors, die Angel links: Stahlplatten, Nieten, Strebe, halbes Zahnrad an der freien Kante
    r(d, 0, 0, 54, 37, (30, 36, 42)); r(d, 1, 1, 53, 36, (72, 80, 90)); r(d, 3, 3, 51, 34, (92, 102, 112))
    for x in (18, 34): r(d, x, 3, x, 34, (62, 70, 78)); r(d, x + 1, 3, x + 1, 34, (116, 126, 136))
    p(d, [(3, 34), (8, 34), (47, 3), (42, 3)], (72, 80, 90)); r(d, 1, 17, 53, 20, (72, 80, 90)); r(d, 1, 21, 53, 21, (48, 56, 64))
    for x in range(3, 52, 6): r(d, x, 1, x, 1, GOLD_D); r(d, x, 35, x, 35, GOLD_D); r(d, x, 18, x, 18, GOLD_D)
    r(d, 0, 4, 2, 9, GOLD_D); r(d, 0, 28, 2, 33, GOLD_D)
    for w in range(5): r(d, 42 - (w == 2) * 2, 13 + w * 4, 46, 15 + w * 4, (184, 104, 70))
    o(d, 44, 12, 65, 33, (184, 104, 70)); o(d, 48, 16, 61, 29, (92, 44, 24)); r(d, 44, 21, 54, 23, (184, 104, 70)); o(d, 51, 19, 58, 26, (56, 62, 68))
    for y in range(0, 38, 4): r(d, 53, y, 54, y + 1, GOLD)


@bild("einzug/goldschluessel")
def _(d):
    o(d, 3, 9, 15, 21, GOLD); o(d, 6, 12, 12, 18, (0, 0, 0, 0)); r(d, 14, 14, 28, 16, GOLD); r(d, 23, 17, 24, 20, GOLD); r(d, 27, 17, 28, 21, GOLD); r(d, 5, 11, 7, 12, WEISS); r(d, 14, 16, 28, 16, GOLD_D)


@bild("einzug/buchstabe")
def _(d):
    r(d, 5, 3, 26, 28, (142, 160, 150)); r(d, 5, 24, 14, 28, (156, 110, 76)); r(d, 9, 7, 22, 24, (226, 222, 200)); r(d, 13, 11, 22, 20, (142, 160, 150)); r(d, 17, 15, 22, 20, (226, 222, 200)); r(d, 18, 15, 22, 17, (226, 222, 200)); r(d, 7, 5, 7, 5, GRAU_D); r(d, 24, 5, 24, 5, GRAU_D)


# ---------- lounge ----------
@bild("lounge/sommer")
def _(d): mensch(d, BLAU_D, MARINE, GOLD, mund=ROT, rock=True); r(d, 8, 4, 9, 15, GOLD); r(d, 22, 4, 23, 15, GOLD); p(d, [(12, 17), (19, 17), (15, 21)], ORANGE); r(d, 19, 20, 21, 21, GOLD)
@bild("lounge/waage")
def _(d): mensch(d, BLAU_D, MARINE, DUNKEL, haut=BRAUN, schlips=ORANGE, bart=DUNKEL); brille(d, DUNKEL); r(d, 9, 3, 22, 5, DUNKEL)
@bild("lounge/detlef")
def _(d): mensch(d, DUNKEL, DUNKEL, GRAU, schlips=GOLD_D, bart=GRAU); kappe(d, DUNKEL, (20, 24, 30)); r(d, 14, 4, 17, 5, GOLD); r(d, 10, 18, 10, 22, GOLD_D); r(d, 21, 18, 21, 22, GOLD_D)
@bild("lounge/bar")
def _(d): mensch(d, WEISS, DUNKEL, ROT_D, mund=ROT); r(d, 11, 20, 20, 26, TEAL_D); r(d, 9, 5, 9, 9, ROT_D); r(d, 22, 5, 22, 9, ROT_D); r(d, 13, 17, 18, 18, DUNKEL)
@bild("lounge/bordkarte")
def _(d):
    p(d, [(2, 10), (27, 6), (30, 21), (5, 25)], WEISS); p(d, [(2, 10), (27, 6), (28, 10), (3, 14)], BLAU_D); p(d, [(9, 18), (15, 16), (15, 15), (19, 16), (15, 19), (10, 20)], ORANGE)
    for i in range(6): r(d, 21 + i, 13 + i % 2, 21 + i, 19, DUNKEL if i % 3 else GRAU)
@bild("lounge/bus", 64, 32, 2)
def _(d):  # Hotelbus, Seitenansicht, ohne Namen
    r(d, 3, 4, 60, 25, CREME); r(d, 3, 17, 60, 20, ROT_D); r(d, 3, 21, 60, 25, (206, 190, 150)); r(d, 5, 2, 56, 4, GRAU)
    for x in (6, 15, 24, 33): r(d, x, 7, x + 7, 14, (120, 170, 196)); r(d, x, 7, x + 2, 9, WEISS)
    r(d, 42, 7, 48, 24, (90, 130, 160)); r(d, 45, 7, 45, 24, DUNKEL); r(d, 51, 7, 60, 15, (120, 170, 196)); r(d, 59, 21, 61, 22, GOLD); r(d, 3, 21, 4, 23, ROT)
    for x in (10, 49): o(d, x, 21, x + 9, 30, DUNKEL); o(d, x + 3, 24, x + 6, 27, GRAU)
@bild("lounge/kugel")
def _(d):  # Schneekugel mit allen vier Welten
    o(d, 4, 2, 27, 25, (170, 214, 240)); p(d, [(5, 17), (26, 17), (22, 24), (9, 24)], WEISS); r(d, 8, 11, 11, 18, ROT_D); r(d, 9, 8, 10, 11, HOLZ_D); r(d, 14, 9, 15, 18, WEISS); r(d, 14, 11, 15, 12, ROT); p(d, [(17, 18), (20, 12), (23, 18)], GOLD_D); r(d, 7, 25, 24, 29, HOLZ); r(d, 7, 25, 24, 25, HOLZ_H)
    for x, y in ((8, 6), (13, 5), (19, 6), (23, 10), (17, 9), (12, 15), (24, 15)): r(d, x, y, x, y, WEISS)


def welt(name, f):
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r(d, 2, 2, 29, 29, CREME); f(d); speichere(im, f"lounge/{name}")
welt("maschinen", lambda d: (r(d, 4, 4, 27, 27, (96, 52, 40)), o(d, 8, 8, 23, 23, GOLD), [r(d, *q, GOLD) for q in ((14, 5, 17, 26), (5, 14, 26, 17))], p(d, [(8, 10), (10, 8), (23, 21), (21, 23)], GOLD), p(d, [(21, 8), (23, 10), (10, 23), (8, 21)], GOLD), o(d, 12, 12, 19, 19, (96, 52, 40))))
welt("hafen", lambda d: (r(d, 4, 4, 27, 27, (110, 180, 220)), r(d, 4, 21, 27, 27, BLAU_D), p(d, [(13, 21), (18, 21), (17, 9), (14, 9)], WEISS), r(d, 13, 12, 18, 14, ROT), r(d, 13, 18, 18, 20, ROT), r(d, 14, 6, 17, 8, GOLD), r(d, 6, 23, 11, 23, WEISS), r(d, 20, 25, 25, 25, WEISS)))
welt("dschungel", lambda d: (r(d, 4, 4, 27, 27, GRUEN_D), p(d, [(6, 25), (25, 25), (18, 9), (13, 9)], GOLD_D), [r(d, 8 + i, 22 - i * 4, 23 - i, 22 - i * 4, HOLZ) for i in range(4)], r(d, 14, 6, 17, 9, GOLD), r(d, 15, 19, 16, 25, DUNKEL), o(d, 3, 3, 9, 9, GRUEN), o(d, 23, 4, 29, 10, GRUEN)))
welt("polar", lambda d: (r(d, 4, 4, 27, 27, MARINE), p(d, [(4, 12), (12, 6), (20, 11), (27, 5), (27, 9), (20, 15), (12, 10), (4, 16)], TEAL), p(d, [(4, 26), (11, 16), (17, 26)], WEISS), p(d, [(13, 27), (21, 14), (27, 24), (27, 27)], EIS), r(d, 4, 25, 27, 27, WEISS)))

# ---------- Schilder am Tor und auf der Bühne ----------
FONT = {"I": "111 010 010 010 010 010 111", "M": "10001 11011 10101 10101 10001 10001 10001", "A": "01110 10001 10001 11111 10001 10001 10001", "G": "01110 10001 10000 10111 10001 10001 01110", "N": "10001 11001 10101 10011 10001 10001 10001",
        "E": "11111 10000 10000 11110 10000 10000 11111", "L": "10000 10000 10000 10000 10000 10000 11111", "R": "11110 10001 10001 11110 10100 10010 10001", "T": "11111 00100 00100 00100 00100 00100 00100", "H": "10001 10001 10001 11111 10001 10001 10001",
        "D": "11110 10001 10001 10001 10001 10001 11110", "Ü": "10001 00000 10001 10001 10001 10001 01110"}


def zeile(d, wort, x, y, c, gross=1):
    for ch in wort:
        z = FONT[ch].split()
        for j, l in enumerate(z):
            for i, b in enumerate(l):
                if b == "1": r(d, x + i * gross, y + j * gross, x + i * gross + gross - 1, y + j * gross + gross - 1, c)
        x += (len(z[0]) + 1) * gross
    return x


@bild("einzug/schild-alt", 82, 17, 2)  # blass, rostig, Glühbirnen zur Hälfte aus
def _(d):
    r(d, 1, 1, 80, 15, (92, 78, 66)); r(d, 3, 3, 78, 13, (142, 160, 150)); r(d, 3, 11, 20, 13, (156, 110, 76)); r(d, 62, 3, 78, 5, (156, 110, 76))
    zeile(d, "IMAGINELANE", 11, 6, (74, 86, 80)); zeile(d, "IMAGINELANE", 10, 5, (226, 222, 200))
    for i, x in enumerate(range(3, 79, 5)): r(d, x, 1, x + 1, 1, GOLD if i % 3 == 0 else GRAU_D); r(d, x, 15, x + 1, 15, GOLD if i % 4 == 1 else GRAU_D)


@bild("einzug/schild-neu", 82, 24, 2)  # Messing auf Dunkelrot, das R größer als der Rest, alle Birnen an
def _(d):
    r(d, 1, 3, 80, 21, GOLD_D); r(d, 2, 4, 79, 20, (120, 26, 26)); r(d, 3, 5, 78, 5, (150, 40, 36))
    for dx, dy, c in ((1, 1, (70, 14, 14)), (0, 0, GOLD)):
        x = zeile(d, "R", 5 + dx, 6 + dy, c, 2); zeile(d, "ÜTHERLAND", x + dx + 1, 9 + dy, c if dx else CREME)
    for x in range(3, 79, 5): r(d, x, 3, x + 1, 3, WEISS); r(d, x, 21, x + 1, 21, WEISS)


@bild("einzug/buehne", 104, 46, 2)
def _(d):  # Podest von schräg oben, Wimpel, Rückwand; das Schild hängt die Schicht davor
    r(d, 6, 4, 97, 27, (120, 26, 26)); [r(d, x, 4, x + 3, 27, (150, 40, 36)) for x in range(8, 97, 8)]; r(d, 4, 1, 6, 28, HOLZ_D); r(d, 97, 1, 99, 28, HOLZ_D); r(d, 4, 2, 99, 4, HOLZ)
    r(d, 2, 28, 101, 40, HOLZ_H); [r(d, 2, y, 101, y, HOLZ) for y in (31, 34, 37)]; r(d, 2, 40, 101, 44, HOLZ_D); [r(d, x, 40, x, 44, HOLZ) for x in range(10, 101, 13)]
    for i, x in enumerate(range(4, 100, 8)): p(d, [(x, 40), (x + 7, 40), (x + 3, 44)], (GOLD, ROT, TEAL)[i % 3])
    r(d, 75, 24, 76, 36, DUNKEL); o(d, 73, 20, 78, 25, GRAU_D)


# ---------- Räder des Stahltors, aus der Karte geschnitten ----------
def schnitt(name, mx, my, rad, farbe, gerade=False):
    im = Image.new("RGBA", (448, 384), (0, 0, 0, 0)); x0, y0 = 273 * 32, 379 * 32
    for a in range(x0 // 512, (x0 + 447) // 512 + 1):
        for b in range(y0 // 512, (y0 + 383) // 512 + 1):
            f = PARK / "karte-park" / f"top-0-{a}-{b}.webp"
            if f.exists(): im.paste(Image.open(f).convert("RGBA"), (a * 512 - x0, b * 512 - y0))
    im = im.crop((mx - rad, my - rad, mx + rad, my + rad)); px = im.load()
    for y in range(rad * 2):
        for x in range(rad * 2):
            q, (cr, cg, cb, ca) = ((x + .5 - rad) ** 2 + (y + .5 - rad) ** 2) ** .5, px[x, y]
            if q > rad or ca < 200 or (q > rad * .84 and not farbe(cr, cg, cb)): px[x, y] = (0, 0, 0, 0)
    alt = im.copy().load()  # angeschnittene Zähne kommen von gegenüber (nur bei gerader Zahl von Zähnen)
    for y in range(rad * 2):
        for x in range(rad * 2):
            if gerade and not alt[x, y][3]: px[x, y] = alt[rad * 2 - 1 - x, rad * 2 - 1 - y]
    im.save(PARK / f"einzug/{name}.png", optimize=True); fertig.append(f"einzug/{name}")
schnitt("rad", 207, 178, 76, lambda a, b, c: a > b * 1.5 and a > 90, True)  # nur Kupfer: Gold dahinter und der Träger darunter bleiben weg
schnitt("zahnrad-gold", 46, 186, 31, lambda a, b, c: a > c * 1.3)
schnitt("zahnrad-grau", 81, 147, 24, lambda a, b, c: abs(a - c) < 40 and a > 95)

if len(sys.argv) > 1:
    M = Image.new("RGB", (8 * 108, ((len(fertig) + 7) // 8) * 100), (128, 144, 128))
    for i, n in enumerate(fertig):
        im = Image.open(PARK / f"{n}.png").convert("RGBA"); im.thumbnail((104, 96)) if im.width > 104 else None; M.paste(im, (i % 8 * 108 + 2, i // 8 * 100 + 2), im)
    M.save(sys.argv[1])
print(len(fertig), "Bilder")
