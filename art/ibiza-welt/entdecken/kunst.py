"""Zeichenhilfen für die Bilder des Pakets „entdecken“ (art/README.md: grobe Pixel, dunkelgrüne Kontur, keine Weichzeichnung).
Gezeichnet wird auf 32x32, gespeichert 64x64 (jeder Kunst-Pixel 2x2). Kein eigener Aufruf: python art/ibiza-welt/entdecken/alles.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[2]
INK = (22, 58, 44, 255)
SW, WS, GR, HG = (30, 30, 36), (250, 250, 245), (150, 158, 168), (206, 212, 218)
ROT, ORANGE, GOLD, GRUEN, TEAL, BLAU, LILA, ROSA = (216, 70, 52), (242, 153, 74), (242, 201, 76), (60, 160, 80), (63, 193, 176), (63, 142, 245), (155, 107, 223), (242, 143, 176)
HOLZ, HOLZ_D, HAUT, HAUT_D, CREME = (170, 122, 74), (120, 82, 48), (242, 200, 160), (214, 160, 120), (240, 222, 180)
SAND, SAND_D, MEER, MEER_H, POOL, POOL_H = (238, 214, 160), (218, 188, 130), (40, 120, 190), (90, 170, 226), (72, 190, 220), (150, 226, 240)


def new():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)), fill=c)


def e(d, x0, y0, x1, y1, c):
    d.ellipse((x0, y0, x1, y1), fill=c)


def l(d, pts, c, w=1):
    d.line(pts, fill=c, width=w)


def p(d, pts, c):
    d.polygon(pts, fill=c)


def px(d, c, *pts):
    for q in pts:
        d.point(q, fill=c)


def save(im, name):
    im.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png")


def finish(im, name):
    """Freigestelltes Ding: Kontur um alles Deckende."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    edge = a.filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), edge)
    out.alpha_composite(im)
    save(out, name)


def ding(name, fn):
    im, d = new()
    fn(d)
    finish(im, name)


def dunkler(c, k=0.75):
    return tuple(int(v * k) for v in c[:3])


# ---------- Menschen (ganze Figur, 32x32) ----------
def figur(name, hemd, haar, hose=(40, 50, 70), schuhe=SW, haut=HAUT, frisur="kurz", brille=False, extra=None, laecheln=True, alt=False, bart=None, klein=False):
    im, d = new()
    o = 4 if klein else 0  # Kinder sind kürzer
    r(d, 12, 24, 14, 27, hose); r(d, 17, 24, 19, 27, hose); r(d, 11, 28, 14, 29, schuhe); r(d, 17, 28, 20, 29, schuhe)
    r(d, 9, 15 + o, 22, 24, hemd); r(d, 7, 16 + o, 8, 22, hemd); r(d, 23, 16 + o, 24, 22, hemd); r(d, 9, 24, 22, 24, dunkler(hemd)); r(d, 7, 23, 8, 24, haut); r(d, 23, 23, 24, 24, haut)
    r(d, 11, 5 + o, 20, 14 + o, haut); r(d, 10, 7 + o, 21, 12 + o, haut)
    px(d, INK, (13, 9 + o), (13, 10 + o), (18, 9 + o), (18, 10 + o))
    r(d, 11, 11 + o, 12, 11 + o, dunkler(haut, 0.9)); r(d, 19, 11 + o, 20, 11 + o, dunkler(haut, 0.9))
    y = 12 + o if laecheln else 13 + o
    r(d, 14, y, 17, y, (150, 60, 50))
    if laecheln:
        px(d, (150, 60, 50), (13, y - 1), (18, y - 1))
    if alt:
        px(d, dunkler(haut, 0.8), (12, 8 + o), (19, 8 + o), (13, 12 + o), (18, 12 + o))
    if bart:
        r(d, 13, 11 + o, 18, 11 + o, bart)
    if frisur in ("kurz", "lang", "zopf", "dutt", "locken"):
        r(d, 11, 3 + o, 20, 6 + o, haar); r(d, 10, 5 + o, 11, 8 + o, haar); r(d, 20, 5 + o, 21, 8 + o, haar)
    if frisur == "lang":
        r(d, 9, 5 + o, 10, 17 + o, haar); r(d, 21, 5 + o, 22, 17 + o, haar)
    if frisur == "zopf":
        r(d, 21, 4 + o, 23, 6 + o, haar); r(d, 23, 6 + o, 24, 12 + o, haar)
    if frisur == "dutt":
        r(d, 13, 0 + o, 18, 2 + o, haar)
    if frisur == "locken":
        for x in range(9, 23, 3):
            e(d, x, 1 + o, x + 3, 5 + o, haar)
        e(d, 8, 5 + o, 11, 9 + o, haar); e(d, 20, 5 + o, 23, 9 + o, haar)
    if frisur == "kranz":
        r(d, 10, 7 + o, 11, 9 + o, haar); r(d, 20, 7 + o, 21, 9 + o, haar)
    if frisur == "kappe":
        r(d, 10, 3 + o, 21, 6 + o, haar); r(d, 7, 6 + o, 14, 7 + o, haar)
    if brille:
        r(d, 12, 8 + o, 14, 10 + o, INK); r(d, 17, 8 + o, 19, 10 + o, INK); px(d, INK, (15, 9 + o), (16, 9 + o)); px(d, (170, 220, 240), (13, 9 + o), (18, 9 + o))
    if extra:
        extra(d)
    finish(im, name)


# ---------- Szenen (Fotos): volles Bild mit cremefarbenem Rand ----------
HIMMEL = {"tag": ((120, 200, 240), (180, 226, 246)), "morgen": ((250, 190, 150), (252, 224, 170)), "abend": ((226, 96, 70), (250, 176, 84)), "nacht": ((20, 28, 62), (34, 44, 92)), "regen": ((86, 102, 122), (124, 140, 156)), "lila": ((92, 70, 120), (140, 104, 146))}


def himmel(d, art="tag", y=16):
    a, b = HIMMEL[art]
    r(d, 0, 0, 31, y, a); r(d, 0, y // 2, 31, y, b)
    for x in range(0, 32, 2):
        px(d, a, (x, y // 2)); px(d, b, (x + 1, y // 2 - 1))
    if art == "nacht":
        px(d, WS, (4, 3), (11, 6), (19, 2), (26, 5), (29, 9), (8, 10))


def raum(d, wand=(232, 214, 176), boden=(176, 130, 84), y=20):
    r(d, 0, 0, 31, y, wand); r(d, 0, y, 31, 31, boden); r(d, 0, y, 31, y, dunkler(boden))
    for x in range(3, 32, 7):
        r(d, x, y + 4, x + 3, y + 4, dunkler(boden, 0.88)); r(d, x - 2, y + 8, x + 1, y + 8, dunkler(boden, 0.88))


def fliesen(d, a=(214, 224, 226), b=(190, 204, 208), y=18):
    r(d, 0, 0, 31, y, a)
    for x in range(3, 32, 6):
        r(d, x, 0, x, y, b)
    for q in range(4, y, 5):
        r(d, 0, q, 31, q, b)
    r(d, 0, y, 31, 31, dunkler(b, 0.8))


def wiese(d, y=16, c=(96, 168, 84)):
    r(d, 0, y, 31, 31, c)
    for i in range(18):
        px(d, dunkler(c, 0.82), ((i * 11) % 32, y + 2 + (i * 7) % (30 - y)))


def pflaster(d, y=16, c=(204, 188, 160)):
    r(d, 0, y, 31, 31, c)
    for q in range(y + 3, 32, 4):
        r(d, 0, q, 31, q, dunkler(c, 0.88))
    for i in range(12):
        px(d, dunkler(c, 0.88), ((i * 9 + 3) % 32, y + 1 + (i * 5) % (31 - y)))


def strand(d, y=16, meer=True, ym=12):
    if meer:
        r(d, 0, ym, 31, y, MEER); r(d, 0, ym, 31, ym, MEER_H)
        for x in range(1, 32, 6):
            r(d, x, ym + 2, x + 2, ym + 2, MEER_H)
        r(d, 0, y, 31, y, WS)
    r(d, 0, y + 1, 31, 31, SAND)
    for i in range(14):
        px(d, SAND_D, ((i * 13 + 2) % 32, y + 3 + (i * 7) % (28 - y)))


def see(d, y=12, c=MEER, h=MEER_H):
    r(d, 0, y, 31, 31, c)
    for i in range(16):
        x, q = (i * 11) % 32, y + 2 + (i * 5) % (29 - y)
        r(d, x, q, x + 2, q, h)


def becken(d, x0, y0, x1, y1, c=POOL, h=POOL_H):
    r(d, x0 - 1, y0 - 1, x1 + 1, y1 + 1, WS); r(d, x0, y0, x1, y1, c)
    for i in range(10):
        x, q = x0 + 1 + (i * 7) % max(1, x1 - x0 - 2), y0 + 1 + (i * 3) % max(1, y1 - y0)
        r(d, x, q, x + 1, q, h)


def sonne(d, x, y, c=GOLD, s=3):
    e(d, x - s, y - s, x + s, y + s, c)


def mond(d, x=25, y=5):
    e(d, x - 3, y - 3, x + 3, y + 3, (244, 238, 204)); e(d, x - 1, y - 4, x + 4, y + 2, HIMMEL["nacht"][0])


def regen(d, n=26, c=(190, 214, 232)):
    for i in range(n):
        x, y = (i * 13) % 32, (i * 19) % 30
        px(d, c, (x, y), (x, y + 1))


def wolke(d, x, y, c=WS, w=10):
    r(d, x, y + 2, x + w, y + 4, c); r(d, x + 2, y, x + w - 3, y + 2, c)


def palme(d, x, y, h=12):
    r(d, x, y - h, x + 1, y, HOLZ_D)
    g = (52, 130, 70)
    for a, b in ((-6, 1), (6, 1), (-5, -3), (6, -3), (-6, 4), (7, 4)):
        l(d, [(x, y - h), (x + a, y - h + b)], g, 2)


def schirm(d, x, y, c=ROT, w=5, h=8):
    r(d, x, y - h, x, y, HOLZ_D); p(d, [(x - w, y - h + 1), (x, y - h - 4), (x + w, y - h + 1)], c); p(d, [(x - 1, y - h + 1), (x, y - h - 4), (x + 1, y - h + 1)], WS)


def liege(d, x, y, tuch=None, w=8):
    r(d, x, y, x + w, y + 1, WS); r(d, x - 1, y - 2, x + 1, y, WS); px(d, GR, (x + 1, y + 2), (x + w - 1, y + 2))
    if tuch:
        r(d, x + 2, y - 1, x + w - 1, y, tuch)


def mensch(d, x, y, hemd=BLAU, haar=HOLZ_D, haut=HAUT, arme=0, sitzt=False, h=9):
    """x = Mitte, y = Füße. arme: 0 hängend, 1 hoch, 2 einer hoch."""
    k = y - h
    if not sitzt:
        r(d, x - 1, y - 2, x - 1, y, (60, 70, 96)); r(d, x + 1, y - 2, x + 1, y, (60, 70, 96))
    r(d, x - 1, k + 3, x + 1, y - 3, hemd); r(d, x - 1, k, x + 1, k + 2, haut); r(d, x - 1, k - 1, x + 1, k, haar)
    if arme == 0:
        r(d, x - 2, k + 3, x - 2, k + 5, haut); r(d, x + 2, k + 3, x + 2, k + 5, haut)
    if arme >= 1:
        r(d, x + 2, k, x + 2, k + 3, haut)
        r(d, x - 2, k if arme == 1 else k + 3, x - 2, k + 3 if arme == 1 else k + 5, haut)


def kopf(d, x, y, haar=HOLZ_D, haut=HAUT, s=2):
    r(d, x - s, y - s, x + s, y + s, haut); r(d, x - s, y - s - 1, x + s, y - s + 1, haar); px(d, INK, (x - 1, y + 1), (x + 1, y + 1))


def moewe(d, x, y, dx=1, c=WS):
    r(d, x - 2, y - 2, x + 2, y, c); r(d, x + 2 * dx, y - 4, x + 3 * dx, y - 2, c); r(d, x - 3 * dx, y - 2, x - 1 * dx, y - 1, GR); px(d, ORANGE, (x + 4 * dx, y - 3), (x, y + 1)); px(d, SW, (x + 3 * dx, y - 4))


def fluegel(d, x, y, c=WS):
    l(d, [(x - 3, y - 1), (x, y + 1), (x + 3, y - 1)], c)


def katze(d, x, y, c=ORANGE, dx=1, auge=SW):
    r(d, x - 2, y - 4, x + 2, y, c); r(d, x - 1 + dx, y - 7, x + 2 + dx, y - 4, c); px(d, c, (x - 1 + dx, y - 8), (x + 2 + dx, y - 8)); px(d, auge, (x + dx, y - 6), (x + 1 + dx, y - 6)); r(d, x - 3 * dx, y - 6, x - 3 * dx, y - 1, c); r(d, x - 2, y - 2, x + 2, y - 2, dunkler(c, 0.82))


def gecko(d, x, y, c=(110, 180, 90)):
    r(d, x, y - 3, x + 1, y + 2, c); r(d, x, y - 5, x + 1, y - 4, c); l(d, [(x, y + 3), (x + 2, y + 5)], c); px(d, c, (x - 1, y - 2), (x + 2, y - 2), (x - 1, y + 1), (x + 2, y + 1)); px(d, SW, (x, y - 5))


def tisch(d, x, y, w=10, c=HOLZ):
    r(d, x, y, x + w, y + 1, c); r(d, x + 1, y + 2, x + 1, y + 6, dunkler(c)); r(d, x + w - 1, y + 2, x + w - 1, y + 6, dunkler(c))


def stuhl(d, x, y, c=HOLZ_D, dx=1):
    r(d, x, y, x + 3, y, c); r(d, x, y, x, y + 3, c); r(d, x + 3, y, x + 3, y + 3, c); r(d, x if dx > 0 else x + 3, y - 4, x if dx > 0 else x + 3, y, c)


def teller(d, x, y, c=ROT, w=6):
    r(d, x, y, x + w, y, WS); r(d, x + 1, y - 1, x + w - 1, y - 1, c)


def glas(d, x, y, c=ORANGE):
    r(d, x, y - 4, x + 2, y - 2, c); px(d, HG, (x + 1, y - 1)); r(d, x, y, x + 2, y, HG)


def flasche(d, x, y, c=(50, 110, 70)):
    r(d, x, y - 5, x + 2, y, c); r(d, x + 1, y - 8, x + 1, y - 5, c); r(d, x, y - 3, x + 2, y - 2, CREME)


def kerze(d, x, y):
    r(d, x, y - 4, x, y, WS); px(d, GOLD, (x, y - 5)); px(d, ORANGE, (x, y - 6))


def bild(d, x, y, w, h, c=(40, 90, 60)):
    r(d, x - 1, y - 1, x + w + 1, y + h + 1, SW); r(d, x, y, x + w, y + h, c)


def auto(d, x, y, c=ROT, w=14):
    r(d, x, y - 4, x + w, y, c); r(d, x + 3, y - 8, x + w - 4, y - 4, c); r(d, x + 4, y - 7, x + w - 5, y - 5, (170, 214, 232)); r(d, x + w // 2 - 1, y - 8, x + w // 2 - 1, y - 4, c); e(d, x + 1, y - 2, x + 4, y + 1, SW); e(d, x + w - 4, y - 2, x + w - 1, y + 1, SW)


def koffer(d, x, y, c=BLAU, w=6, h=7):
    r(d, x, y - h, x + w, y, c); r(d, x + 2, y - h - 2, x + w - 2, y - h - 2, SW); px(d, SW, (x + 2, y - h - 1), (x + w - 2, y - h - 1), (x + 1, y + 1), (x + w - 1, y + 1)); r(d, x + 2, y - h, x + 2, y, dunkler(c)); r(d, x + w - 2, y - h, x + w - 2, y, dunkler(c))


def tuer(d, x, y, c=(190, 150, 100), w=6, h=12):
    r(d, x, y - h, x + w, y, dunkler(c)); r(d, x + 1, y - h + 1, x + w - 1, y, c); px(d, GOLD, (x + w - 2, y - h // 2))


def laterne(d, x, y, h=16):
    r(d, x, y - h, x, y, SW); r(d, x - 1, y - h - 3, x + 1, y - h, GOLD); px(d, (252, 236, 170), (x - 2, y - h - 1), (x + 2, y - h - 1), (x, y - h - 4))


def handtuch(d, x, y, c=BLAU, w=8, h=4):
    r(d, x, y, x + w, y + h, c); r(d, x, y + 1, x + w, y + 1, WS)


def schild(d, x, y, w=10, h=6, c=CREME, stab=True):
    if stab:
        r(d, x + w // 2, y + h, x + w // 2, y + h + 6, HOLZ_D)
    r(d, x, y, x + w, y + h, HOLZ_D); r(d, x + 1, y + 1, x + w - 1, y + h - 1, c)
    for q in range(y + 2, y + h, 2):
        r(d, x + 2, q, x + w - 2, q, GR)


def herzchen(d, x, y, c=ROT):
    px(d, c, (x, y), (x + 2, y), (x, y + 1), (x + 1, y + 1), (x + 2, y + 1), (x + 1, y + 2))


def noten(d, *pts):
    for x, y in pts:
        r(d, x + 1, y - 3, x + 1, y, SW); px(d, SW, (x, y), (x + 2, y - 3))


def szene(name, fn, rand=CREME):
    im, d = new()
    fn(d)
    for q in (0, 31):
        r(d, q, 0, q, 31, rand); r(d, 0, q, 31, q, rand)
    save(im, name)


def gesicht(name, wer, fn=None, hinten=None):
    """Porträt eines Rüthers: das echte Pixel-Gesicht (sprites/<wer>.png) in der Szene, nie ein gemalter Ersatz."""
    im, d = new()
    if hinten:
        hinten(d)
    gross = im.resize((64, 64), Image.NEAREST)
    f = Image.open(ROOT / "sprites" / f"{wer}.png").convert("RGBA").resize((34, 34), Image.NEAREST)
    g = ImageDraw.Draw(gross)
    g.rectangle((14, 14, 49, 49), fill=INK)
    gross.alpha_composite(f, (15, 15))
    vorn, d2 = new()
    if fn:
        fn(d2)
    gross.alpha_composite(vorn.resize((64, 64), Image.NEAREST))
    g = ImageDraw.Draw(gross)
    for q in (0, 1, 62, 63):
        g.line((q, 0, q, 63), fill=CREME); g.line((0, q, 63, q), fill=CREME)
    gross.save(OUT / f"{name}.png")
