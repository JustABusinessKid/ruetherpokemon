"""Bilder des Pakets „fahrt“ (64x64, gezeichnet auf 32x32). Aufruf: python art/ibiza-welt/fahrt/alles.py
Zeichenhilfen: art/ibiza-welt/entdecken/kunst.py. Fahrzeuge stehen unten im Bild; oben ist Platz für die Gesichter der Gruppe."""
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "entdecken"))
sys.dont_write_bytecode = True
import kunst as K
from kunst import *  # noqa: F401,F403

K.OUT = HIER
GELB, REIFEN, GLAS, TUCH = (242, 201, 76), (40, 42, 48), (176, 222, 238), (236, 240, 244)
WEISS2 = (222, 226, 226)


def rad(d, x, y, s=3):
    e(d, x - s, y - s, x + s, y + s, REIFEN); r(d, x - 1, y - 1, x, y, HG)


def wagen(d, dach=(60, 160, 120), nass=False, gast=False):
    r(d, 4, 5, 27, 7, dach); r(d, 5, 4, 26, 4, WS); r(d, 4, 8, 27, 8, dunkler(dach))
    r(d, 6, 8, 6, 20, GR); r(d, 25, 8, 25, 20, GR)
    r(d, 7, 9, 8, 15, GLAS)
    r(d, 13, 15, 23, 17, (150, 100, 60)); r(d, 21, 11, 23, 17, (150, 100, 60))
    r(d, 2, 18, 28, 23, WS); r(d, 2, 22, 28, 23, dach); r(d, 1, 19, 2, 21, GOLD); r(d, 9, 17, 12, 18, WS)
    r(d, 26, 15, 30, 19, HOLZ); r(d, 26, 13, 28, 15, BLAU); r(d, 29, 14, 30, 15, ROT)
    l(d, [(10, 17), (12, 13)], SW); r(d, 11, 13, 13, 13, SW)
    rad(d, 7, 25); rad(d, 23, 25)
    if gast:
        r(d, 17, 13, 20, 17, ORANGE); r(d, 17, 9, 20, 12, HAUT); r(d, 15, 8, 22, 8, (226, 196, 120)); r(d, 17, 7, 20, 7, (226, 196, 120)); px(d, INK, (17, 10), (19, 10))


def golfwagen_nass(name):
    im, d = new(); wagen(d)
    aus = Image.new("RGBA", im.size, (0, 0, 0, 0)); aus.paste(im.rotate(-9, resample=Image.NEAREST), (0, 4))
    a = aus.split()[3].point(lambda v: 255 if v else 0); kante = Image.new("RGBA", im.size, (0, 0, 0, 0)); kante.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3))); kante.alpha_composite(aus)
    w = Image.new("RGBA", im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(w)
    g.rectangle((0, 17, 31, 31), fill=(60, 176, 214, 150))
    kante.alpha_composite(Image.composite(w, Image.new("RGBA", im.size, (0, 0, 0, 0)), kante.split()[3].point(lambda v: 255 if v else 0)))
    g = ImageDraw.Draw(kante)
    for x, y, b in ((0, 17, 6), (8, 18, 5), (15, 17, 7), (24, 18, 7), (3, 23, 4), (20, 25, 5), (11, 28, 6)):
        g.rectangle((x, y, x + b, y), fill=(214, 244, 250, 255))
    for x, y in ((12, 13), (14, 10), (20, 14)):
        g.rectangle((x, y, x + 1, y + 1), fill=(214, 244, 250, 255))
    g.rectangle((2, 21, 3, 22), fill=GOLD)
    save(kante, name)


def tretboot(d):
    r(d, 2, 19, 29, 25, GELB); r(d, 1, 20, 1, 23, GELB); r(d, 30, 20, 30, 23, GELB); r(d, 2, 24, 29, 25, dunkler(GELB)); r(d, 4, 18, 27, 19, WS)
    r(d, 12, 22, 19, 27, (90, 100, 110)); r(d, 13, 23, 18, 23, HG); r(d, 13, 25, 18, 25, HG)
    for x, hemd, haar, hut in ((3, (224, 99, 76), (201, 162, 107), None), (24, (63, 142, 245), (120, 120, 126), (226, 196, 120))):
        r(d, x, 13, x + 4, 18, hemd); r(d, x, 7, x + 4, 12, HAUT); r(d, x, 6, x + 4, 7, haar); px(d, INK, (x + 1, 9), (x + 3, 9)); r(d, x + 1, 11, x + 3, 11, (150, 60, 50))
        if hut:
            r(d, x - 1, 6, x + 5, 6, hut); r(d, x + 1, 4, x + 3, 5, hut)
        else:
            r(d, x, 7, x, 11, haar)


def insel(d):
    e(d, 1, 18, 30, 29, (242, 201, 76)); e(d, 3, 19, 28, 27, (250, 224, 130)); r(d, 5, 27, 9, 27, WS); r(d, 14, 28, 18, 28, WS)
    palme(d, 8, 22, 14)
    r(d, 16, 21, 26, 23, (63, 142, 245)); r(d, 24, 18, 27, 21, HAUT); r(d, 24, 17, 27, 18, GR); r(d, 17, 14, 23, 20, WS); r(d, 18, 15, 22, 15, SW); r(d, 18, 17, 20, 17, GR); r(d, 18, 19, 22, 19, GR)


def roller(d):
    l(d, [(8, 5), (11, 24)], (70, 80, 92), 2); r(d, 4, 4, 11, 5, SW); r(d, 3, 4, 4, 6, ROT)
    r(d, 11, 22, 25, 23, TEAL); r(d, 11, 24, 25, 24, dunkler(TEAL)); rad(d, 11, 27, 2); rad(d, 25, 27, 2); r(d, 8, 9, 14, 13, CREME); r(d, 9, 10, 13, 10, GR); r(d, 9, 12, 12, 12, GR)


def waesche(d):
    r(d, 3, 13, 28, 25, (150, 170, 186)); r(d, 3, 13, 28, 14, HG); r(d, 5, 16, 26, 23, (182, 200, 212))
    for x in range(8, 26, 5):
        r(d, x, 16, x, 23, (150, 170, 186))
    e(d, 3, 6, 14, 15, TUCH); e(d, 10, 4, 22, 15, WS); e(d, 18, 7, 28, 15, TUCH); r(d, 5, 11, 26, 13, WS); r(d, 7, 8, 11, 8, WEISS2); r(d, 14, 7, 18, 7, WEISS2); r(d, 21, 10, 25, 10, WEISS2)
    r(d, 23, 12, 27, 18, (242, 143, 176)); r(d, 23, 14, 27, 14, WS); rad(d, 7, 27, 2); rad(d, 24, 27, 2)


def gitter(d):
    r(d, 4, 7, 27, 24, HG); r(d, 6, 9, 25, 22, (34, 40, 48))
    for y in range(10, 23, 3):
        r(d, 6, y, 25, y, GR); r(d, 6, y + 1, 25, y + 1, (92, 100, 110))
    px(d, SW, (5, 8), (26, 8), (5, 23), (26, 23))


def klappe(d):
    r(d, 5, 5, 26, 26, GR); r(d, 7, 7, 24, 24, HG); r(d, 7, 7, 24, 8, WS); r(d, 11, 20, 20, 21, SW); r(d, 10, 11, 21, 17, WS); r(d, 12, 12, 13, 16, BLAU); r(d, 18, 12, 19, 16, BLAU); r(d, 14, 12, 17, 16, BLAU); r(d, 12, 17, 19, 17, BLAU)


def parken(d):
    r(d, 15, 18, 16, 30, GR); e(d, 5, 1, 26, 20, ROT); e(d, 7, 3, 24, 18, BLAU)
    r(d, 13, 5, 19, 11, WS); r(d, 15, 7, 17, 9, BLAU); r(d, 13, 5, 14, 16, WS); l(d, [(9, 4), (23, 17)], ROT)


def tempo(d):
    r(d, 15, 20, 16, 30, HOLZ_D); r(d, 5, 4, 26, 21, CREME); r(d, 5, 4, 26, 6, ROT)
    for y, b in ((9, 23), (12, 20), (15, 22), (18, 14)):
        r(d, 8, y, b, y, GR)
    px(d, SW, (6, 5), (25, 5))


def kran(d):
    r(d, 4, 26, 18, 28, (90, 100, 110)); rad(d, 6, 28, 2); rad(d, 16, 28, 2); r(d, 5, 18, 15, 26, ORANGE); r(d, 10, 19, 14, 22, GLAS)
    l(d, [(7, 18), (25, 4)], ORANGE, 2); r(d, 25, 4, 25, 15, SW); r(d, 23, 15, 27, 16, GR); r(d, 23, 17, 23, 19, GR); r(d, 24, 19, 26, 19, GR); px(d, POOL, (25, 22), (24, 25), (26, 27))


def aushang(d):
    r(d, 5, 2, 26, 29, CREME); r(d, 7, 4, 24, 6, ROT); r(d, 8, 9, 23, 20, MEER); r(d, 8, 9, 23, 12, (150, 210, 236)); r(d, 11, 16, 20, 18, GELB)
    for x in (12, 15, 18):
        r(d, x, 13, x + 1, 15, HAUT)
    r(d, 8, 23, 22, 23, GR); r(d, 8, 26, 17, 26, GR); px(d, SW, (15, 3))


def nudel(d):
    for i, (x, y) in enumerate(((4, 24), (7, 25), (10, 23), (13, 19), (16, 14), (19, 10), (22, 8), (25, 9), (27, 12))):
        e(d, x - 2, y - 2, x + 2, y + 2, ORANGE if i != 5 else (250, 200, 150))
    px(d, SW, (27, 12))


def beutel(d):
    r(d, 6, 6, 25, 27, (206, 232, 240)); r(d, 6, 6, 25, 8, BLAU); r(d, 9, 13, 21, 21, SW); e(d, 12, 14, 18, 20, HG); e(d, 14, 16, 16, 18, BLAU); r(d, 10, 12, 13, 12, SW); r(d, 23, 11, 23, 24, WS)


def nass(d):
    r(d, 6, 10, 25, 21, SW); r(d, 9, 8, 14, 10, SW); e(d, 11, 11, 20, 20, HG); e(d, 13, 13, 18, 18, MEER); r(d, 13, 16, 18, 17, POOL_H); px(d, WS, (22, 12))
    for x, y in ((8, 24), (15, 25), (22, 24), (12, 28), (19, 28)):
        r(d, x, y, x + 1, y + 1, POOL)


def bademantel(d):
    r(d, 9, 5, 22, 28, WS); r(d, 4, 7, 9, 19, WS); r(d, 22, 7, 27, 19, WS); p(d, [(12, 5), (19, 5), (16, 15)], HG); r(d, 9, 16, 22, 17, TEAL); r(d, 17, 18, 18, 23, TEAL); r(d, 10, 21, 13, 23, GOLD); r(d, 15, 24, 15, 28, HG)


if __name__ == "__main__":
    ding("golfwagen", wagen)
    ding("golfwagen-gast", lambda d: wagen(d, gast=True))
    golfwagen_nass("golfwagen-nass")
    for n, f in {"tretboot-paar": tretboot, "insel": insel, "roller": roller, "waeschewagen": waesche, "gitter": gitter, "klappe": klappe, "schild-parken": parken, "schild-tempo": tempo, "kran": kran, "aushang": aushang, "nudel": nudel, "beutel": beutel, "nass": nass, "bademantel": bademantel}.items():
        ding(n, f)
    figur("tono", (60, 160, 120), (50, 60, 80), hose=(60, 66, 80), frisur="kappe", bart=(60, 44, 34))
    figur("salva", (63, 142, 245), (200, 200, 204), hose=(60, 66, 80), frisur="kranz", alt=True, bart=(200, 200, 204))
    figur("fina", (242, 201, 76), (90, 58, 40), hose=(40, 90, 110), frisur="zopf")
