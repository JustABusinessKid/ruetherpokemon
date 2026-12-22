"""Grafik des Pakets „zimmer“ der Ibiza-Welt (docs/ibiza-welt.md): Kleidung als Overlay, Symbole, Dinge, Handtuch-Tiere, Zimmerdetails.
64x64, gezeichnet im 32er-Raster (Kunst-Pixel 2x2), dunkelgrüne Kontur wie art/kraemer.py. Aufruf: python -B art/ibiza-welt/zimmer/zimmer.py [--blatt datei.png]
  k-*  Kleidung an der Figur. welt.js legt das Bild als 40x40 über das echte Gesicht (28 px). Im 32er-Raster liegt das Gesicht auf x 5..26, y 7..28:
       Hüte nur y 0..8, Brillen durchsichtig, Oberteile und Hosen nur ab y 23. Das Gesicht bleibt frei.
  i-*  dasselbe Stück als Symbol für Tasche, Laden und Garderobe   d-*  Dinge   t-*  Handtuch-Tiere   z-*  was im Zimmer herumliegt
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
W, S, SS = (252, 250, 243), (220, 214, 198), (186, 180, 166)      # Frottee: hell, Schatten, Falte
RED, ORANGE, GOLD, TEAL, BLUE, PINK, GREEN, BROWN, DARK, SAND = (224, 99, 76), (242, 153, 74), (242, 201, 76), (63, 193, 176), (63, 142, 245), (242, 143, 176), (60, 160, 80), (138, 93, 54), (40, 40, 47), (240, 212, 138)
SKIN = (242, 200, 160)
ALLE = {}


def bild(name):
    def deko(fn):
        ALLE[name] = fn
        return fn
    return deko


def bau(fn):
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    fn(ImageDraw.Draw(im))
    a = im.split()[3].point(lambda v: 255 if v else 0)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    kante = Image.new("RGBA", im.size, INK)
    rand = Image.composite(kante, out, a.filter(ImageFilter.MaxFilter(3)))
    rand.paste((0, 0, 0, 0), (0, 0), a)                       # unter halb durchsichtigen Gläsern keine Kontur
    rand.alpha_composite(im)
    return rand.resize((64, 64), Image.NEAREST)


def r(d, x0, y0, x1, y1, c): d.rectangle((x0, y0, x1, y1), fill=c)
def e(d, x0, y0, x1, y1, c): d.ellipse((x0, y0, x1, y1), fill=c)
def p(d, c, *xy): d.polygon(xy, fill=c)
def px(d, c, *pts):
    for q in pts: d.point(q, fill=c)
def l(d, c, *xy, w=1): d.line(xy, fill=c, width=w)
def augen(d, x, y, dx=3): px(d, INK, (x, y), (x + dx, y))


# ---------- Kleidung an der Figur ----------
@bild("k-sombrero")
def _(d):
    r(d, 1, 6, 30, 7, GOLD); r(d, 3, 8, 28, 8, (214, 170, 60)); r(d, 0, 4, 2, 6, GOLD); r(d, 29, 4, 31, 6, GOLD)
    p(d, GOLD, (10, 6), (12, 1), (19, 1), (21, 6)); r(d, 10, 4, 21, 5, RED)
    for x in range(2, 30, 4): px(d, TEAL, (x, 7)); px(d, RED, (x + 2, 7))
@bild("k-fischerhut")
def _(d):
    p(d, (150, 170, 120), (8, 6), (9, 1), (22, 1), (23, 6)); r(d, 5, 6, 26, 7, (122, 142, 96)); r(d, 4, 8, 27, 8, (122, 142, 96)); r(d, 8, 5, 23, 5, BROWN); px(d, RED, (20, 3)); px(d, GOLD, (21, 2))
@bild("k-saunahut")
def _(d):
    p(d, (196, 190, 176), (6, 8), (9, 3), (14, 1), (17, 1), (22, 3), (25, 8)); r(d, 5, 7, 26, 8, (160, 152, 138)); r(d, 14, 0, 17, 0, (160, 152, 138)); px(d, TEAL, (15, 4), (16, 4), (14, 5), (17, 5))
@bild("k-taucherbrille")
def _(d):
    r(d, 5, 11, 6, 13, DARK); r(d, 25, 11, 26, 13, DARK)
    d.rectangle((7, 9, 24, 16), fill=(159, 208, 234, 96), outline=TEAL + (255,)); r(d, 15, 14, 16, 16, TEAL); r(d, 27, 2, 28, 15, ORANGE); r(d, 27, 1, 30, 2, ORANGE)
    d.line((9, 11, 11, 11), fill=(255, 255, 255, 220))
def oben(d, c, c2):
    p(d, c, (3, 31), (3, 26), (6, 24), (25, 24), (28, 26), (28, 31)); r(d, 3, 30, 28, 31, c2); r(d, 6, 27, 6, 31, c2); r(d, 25, 27, 25, 31, c2)
def knopfhemd(name, c, c2, kragen):
    @bild(f"k-{name}")
    def _(d): oben(d, c, c2); p(d, kragen, (11, 24), (15, 27), (16, 27), (20, 24)); r(d, 14, 24, 17, 24, SKIN); px(d, kragen, (16, 29), (16, 31)); r(d, 20, 27, 22, 28, c2)
knopfhemd("hemd", (159, 208, 234), (120, 174, 204), W); knopfhemd("weisseshemd", W, S, SS); knopfhemd("polo", (56, 56, 66), (34, 34, 42), (110, 110, 126))
@bild("k-hawaiihemd")
def _(d):
    oben(d, RED, (190, 76, 58)); p(d, W, (12, 24), (15, 27), (16, 27), (19, 24))
    for x, y, c in [(8, 27, GREEN), (10, 29, GOLD), (21, 28, GREEN), (23, 26, GOLD), (13, 30, TEAL), (19, 30, GREEN)]: r(d, x, y, x + 1, y, c); px(d, c, (x, y - 1))
@bild("k-shirt-insel")
def _(d):
    oben(d, (246, 226, 120), (214, 190, 86)); r(d, 11, 29, 20, 30, BLUE); r(d, 13, 28, 18, 28, SAND); r(d, 15, 25, 15, 28, BROWN); r(d, 13, 25, 17, 25, GREEN); px(d, GREEN, (12, 26), (18, 26))
@bild("k-shirt-70")
def _(d):
    oben(d, (43, 58, 92), (30, 42, 70)); l(d, (90, 220, 120), 10, 30, 13, 28, 15, 29, 20, 25); r(d, 18, 25, 20, 25, (90, 220, 120)); r(d, 20, 25, 20, 27, (90, 220, 120))
@bild("k-bademantel")
def _(d):
    oben(d, W, S); p(d, S, (11, 24), (15, 29), (13, 30), (9, 24)); p(d, S, (20, 24), (16, 29), (18, 30), (22, 24)); r(d, 12, 24, 19, 25, SKIN); r(d, 14, 26, 17, 26, SKIN); r(d, 4, 30, 27, 30, TEAL); r(d, 21, 27, 23, 28, GOLD)
@bild("k-kittel")
def _(d):
    oben(d, (150, 200, 226), (116, 168, 198)); p(d, W, (11, 24), (15, 27), (16, 27), (20, 24)); r(d, 15, 27, 15, 31, W); r(d, 19, 27, 23, 28, W); r(d, 20, 28, 22, 28, DARK); r(d, 8, 29, 11, 31, (116, 168, 198)); px(d, GOLD, (9, 28), (10, 28))
@bild("k-sakko")
def _(d):
    oben(d, (214, 190, 150), (182, 156, 116)); p(d, W, (12, 24), (15, 31), (16, 31), (19, 24)); l(d, (182, 156, 116), 11, 24, 14, 30); l(d, (182, 156, 116), 20, 24, 17, 30); r(d, 20, 27, 22, 27, RED); px(d, RED, (21, 26)); px(d, BROWN, (18, 30))
@bild("k-badehose")
def _(d):
    r(d, 8, 28, 23, 29, TEAL); r(d, 7, 29, 14, 31, TEAL); r(d, 17, 29, 24, 31, TEAL); r(d, 8, 28, 23, 28, W); px(d, PINK, (9, 30), (10, 29), (12, 31), (19, 30), (20, 29), (22, 31))
@bild("k-schwimmring")
def _(d):
    d.arc((2, 18, 29, 31), 5, 175, fill=PINK, width=4)
    for x in (6, 13, 20): r(d, x, 28 if x != 13 else 29, x + 2, 30, W)
    r(d, 28, 14, 29, 23, PINK); r(d, 27, 12, 30, 14, PINK); r(d, 25, 13, 26, 14, W); px(d, DARK, (25, 14)); px(d, INK, (28, 13))


# ---------- Symbole der Kleidung ----------
def hemd(name, c, c2, muster=None, kragen=W, lang=False):
    @bild(f"i-{name}")
    def _(d):
        p(d, c, (9, 6), (22, 6), (22, 28), (9, 28)); p(d, c, (9, 6), (3, 10), (3, 24 if lang else 16), (7, 24 if lang else 16), (9, 13)); p(d, c, (22, 6), (28, 10), (28, 24 if lang else 16), (24, 24 if lang else 16), (22, 13))
        r(d, 9, 26, 22, 28, c2); l(d, c2, 9, 13, 9, 25); l(d, c2, 22, 13, 22, 25)
        if kragen: p(d, kragen, (12, 6), (15, 10), (16, 10), (19, 6))
        if muster: muster(d)
def knoepfe(c): return lambda d: px(d, c, (16, 13), (16, 17), (16, 21), (16, 25))
hemd("hemd", (159, 208, 234), (120, 174, 204), knoepfe(W), lang=True)
hemd("weisseshemd", W, S, knoepfe(SS), S, True)
hemd("polo", (56, 56, 66), DARK, knoepfe(SS), (90, 90, 104))
def _m(d):
    for x, y, c in [(11, 12, GREEN), (18, 14, GOLD), (12, 18, GOLD), (19, 20, GREEN), (14, 23, TEAL), (5, 12, GREEN), (25, 13, GOLD)]: r(d, x, y, x + 2, y + 1, c); px(d, c, (x + 1, y - 1)); px(d, DARK, (x + 2, y))
hemd("hawaiihemd", RED, (190, 76, 58), _m)
def _m(d): r(d, 11, 21, 20, 23, BLUE); r(d, 13, 20, 18, 20, SAND); r(d, 15, 14, 16, 20, BROWN); r(d, 12, 13, 19, 14, GREEN); px(d, GREEN, (11, 15), (20, 15))
hemd("shirt-insel", (246, 226, 120), (214, 190, 86), _m, None)
def _m(d): l(d, (90, 220, 120), 11, 23, 14, 18, 16, 20, 20, 13, w=2); r(d, 17, 12, 21, 13, (90, 220, 120)); r(d, 20, 12, 21, 16, (90, 220, 120))
hemd("shirt-70", (43, 58, 92), (30, 42, 70), _m, None)
def _m(d): p(d, S, (11, 6), (15, 18), (13, 18), (9, 8)); p(d, S, (20, 6), (16, 18), (18, 18), (22, 8)); r(d, 9, 18, 22, 19, TEAL); r(d, 15, 19, 16, 24, TEAL); r(d, 18, 12, 20, 13, GOLD)
hemd("bademantel", W, S, _m, SKIN, True)
def _m(d): r(d, 15, 10, 15, 28, W); r(d, 18, 13, 21, 14, W); px(d, DARK, (19, 14), (20, 14)); r(d, 10, 20, 13, 24, (116, 168, 198)); r(d, 18, 20, 21, 24, (116, 168, 198))
hemd("kittel", (150, 200, 226), (116, 168, 198), _m)
def _m(d): p(d, W, (12, 6), (15, 18), (16, 18), (19, 6)); l(d, (182, 156, 116), 11, 7, 15, 18); l(d, (182, 156, 116), 20, 7, 16, 18); r(d, 19, 12, 21, 12, RED); px(d, BROWN, (17, 20), (17, 23))
hemd("sakko", (214, 190, 150), (182, 156, 116), _m, None, True)
def hose(name, c, c2):
    @bild(f"i-{name}")
    def _(d): p(d, c, (9, 4), (22, 4), (24, 28), (17, 28), (16, 12), (15, 12), (14, 28), (7, 28)); r(d, 9, 4, 22, 6, c2); px(d, GOLD, (16, 5)); l(d, c2, 11, 9, 10, 27); l(d, c2, 20, 9, 21, 27)
hose("hose", (62, 62, 74), DARK); hose("weissehose", W, S)
@bild("i-badehose")
def _(d):
    p(d, TEAL, (6, 9), (25, 9), (27, 23), (17, 23), (16, 16), (15, 16), (14, 23), (4, 23)); r(d, 6, 9, 25, 10, W); r(d, 15, 11, 16, 13, W)
    for x, y in [(8, 14), (21, 14), (10, 19), (22, 19)]: r(d, x, y, x + 2, y + 1, PINK); px(d, PINK, (x + 2, y - 1)); px(d, W, (x, y + 2))
@bild("i-strohhut")
def _(d): e(d, 1, 15, 30, 25, SAND); e(d, 8, 5, 23, 21, SAND); r(d, 8, 14, 23, 17, RED); l(d, (206, 172, 96), 4, 21, 27, 21); px(d, (206, 172, 96), (11, 9), (15, 8), (19, 10), (13, 12), (18, 12))
@bild("i-kappe")
def _(d): e(d, 4, 7, 23, 25, RED); r(d, 4, 17, 23, 25, (0, 0, 0, 0)); r(d, 4, 15, 23, 18, RED); r(d, 18, 17, 29, 19, (190, 76, 58)); r(d, 10, 11, 16, 14, W); px(d, TEAL, (12, 12), (14, 13)); r(d, 13, 6, 14, 7, GOLD)
@bild("i-sombrero")
def _(d): e(d, 0, 16, 31, 27, GOLD); e(d, 9, 4, 22, 22, GOLD); r(d, 9, 15, 22, 18, RED); [px(d, TEAL, (x, 23), (x + 1, 23)) for x in range(4, 28, 4)]; [px(d, RED, (x + 2, 24)) for x in range(4, 26, 4)]
@bild("i-fischerhut")
def _(d): p(d, (150, 170, 120), (8, 17), (10, 7), (21, 7), (23, 17)); p(d, (122, 142, 96), (7, 17), (24, 17), (29, 23), (2, 23)); r(d, 8, 15, 23, 16, BROWN); px(d, RED, (20, 11), (21, 10)); px(d, GOLD, (20, 12))
@bild("i-saunahut")
def _(d): p(d, (196, 190, 176), (5, 24), (8, 13), (14, 5), (17, 5), (23, 13), (26, 24)); r(d, 4, 22, 27, 25, (160, 152, 138)); r(d, 15, 3, 16, 4, (160, 152, 138)); p(d, TEAL, (15, 13), (12, 18), (19, 18), (16, 13))
def brille(name, rahmen, glas):
    @bild(f"i-{name}")
    def _(d): r(d, 3, 12, 14, 20, rahmen); r(d, 17, 12, 28, 20, rahmen); r(d, 4, 13, 13, 19, glas); r(d, 18, 13, 27, 19, glas); r(d, 14, 13, 17, 14, rahmen); r(d, 1, 12, 3, 13, rahmen); r(d, 28, 12, 30, 13, rahmen); l(d, W, 6, 17, 9, 14); l(d, W, 20, 17, 23, 14)
brille("sonnenbrille", GOLD, DARK); brille("designerbrille", W, (90, 60, 110))
@bild("i-taucherbrille")
def _(d): r(d, 1, 14, 30, 16, DARK); r(d, 4, 10, 24, 21, TEAL); r(d, 6, 12, 22, 18, (159, 208, 234)); r(d, 12, 18, 16, 21, TEAL); r(d, 27, 4, 29, 26, ORANGE); r(d, 22, 25, 28, 27, ORANGE); r(d, 27, 4, 29, 6, RED); l(d, W, 8, 16, 11, 13)
@bild("i-flipflops")
def _(d):
    for x in (4, 18): e(d, x, 4, x + 9, 15, TEAL); r(d, x + 1, 10, x + 8, 22, TEAL); e(d, x + 1, 17, x + 8, 28, TEAL); l(d, PINK, x + 4, 9, x + 1, 16, w=2); l(d, PINK, x + 5, 9, x + 8, 16, w=2)
@bild("i-schuhe")
def _(d):
    for y in (4, 17): r(d, 5, y, 13, y + 7, BROWN); p(d, BROWN, (12, y + 2), (22, y + 4), (27, y + 7), (27, y + 9), (5, y + 9)); r(d, 5, y + 9, 27, y + 10, DARK); px(d, SAND, (14, y + 4), (16, y + 5), (18, y + 5)); r(d, 7, y, 11, y + 1, DARK)
@bild("i-schirm")
def _(d): d.pieslice((3, 3, 28, 28), 180, 360, fill=RED); d.pieslice((10, 3, 21, 28), 180, 360, fill=W); r(d, 15, 15, 16, 27, BROWN); r(d, 12, 27, 16, 28, BROWN); r(d, 12, 25, 13, 27, BROWN); px(d, GOLD, (15, 2), (16, 2))
@bild("i-schwimmring")
def _(d):
    e(d, 2, 13, 25, 29, PINK); d.ellipse((8, 17, 19, 25), fill=(0, 0, 0, 0)); [r(d, x, y, x + 2, y + 2, W) for x, y in ((3, 18), (12, 27), (12, 14))]
    r(d, 23, 7, 25, 19, PINK); r(d, 22, 4, 27, 8, PINK); r(d, 27, 6, 29, 8, W); px(d, DARK, (29, 8)); px(d, INK, (25, 5))
@bild("i-strandball")
def _(d): e(d, 4, 4, 27, 27, W); d.pieslice((4, 4, 27, 27), 200, 260, fill=ORANGE); d.pieslice((4, 4, 27, 27), 320, 380, fill=BLUE); d.pieslice((4, 4, 27, 27), 80, 140, fill=RED); e(d, 14, 14, 17, 17, GOLD)


# ---------- Dinge ----------
def tube(name, c, deckel, muster):
    @bild(f"d-{name}")
    def _(d): r(d, 10, 9, 21, 28, c); r(d, 12, 4, 19, 8, deckel); r(d, 10, 9, 11, 28, tuple(max(0, v - 34) for v in c)); muster(d)
def _m(d): r(d, 12, 14, 20, 21, GOLD); r(d, 14, 16, 18, 19, W); px(d, GOLD, (16, 11), (16, 24), (13, 12), (19, 12))
tube("sonnencreme", W, ORANGE, _m)
def _m(d): e(d, 12, 13, 20, 21, GOLD); r(d, 13, 24, 19, 24, SAND)
tube("sonnenoel", (170, 96, 40), DARK, _m)
def _m(d): e(d, 12, 13, 20, 21, (150, 210, 120)); e(d, 14, 15, 18, 19, (210, 240, 180)); px(d, GREEN, (15, 16), (17, 18))
tube("aftersun", (200, 232, 236), TEAL, _m)
@bild("d-ohrstoepsel")
def _(d):
    for x, y in ((5, 10), (17, 15)): r(d, x, y, x + 8, y + 7, ORANGE); r(d, x + 7, y - 1, x + 10, y + 8, (210, 120, 50)); r(d, x, y + 1, x + 1, y + 6, GOLD)
@bild("d-kartenhuelle")
def _(d): l(d, TEAL, 10, 14, 13, 2, w=2); l(d, TEAL, 21, 14, 18, 2, w=2); r(d, 13, 1, 18, 2, TEAL); r(d, 7, 13, 24, 28, (200, 226, 236)); r(d, 9, 16, 22, 26, W); r(d, 9, 18, 22, 20, DARK); r(d, 14, 14, 17, 14, DARK)
@bild("d-magnet")
def _(d): e(d, 5, 13, 20, 25, PINK); r(d, 17, 5, 19, 18, PINK); r(d, 17, 4, 23, 8, PINK); r(d, 24, 6, 26, 7, W); px(d, DARK, (26, 7)); px(d, INK, (21, 5)); r(d, 12, 25, 12, 29, PINK); r(d, 7, 14, 9, 24, W); r(d, 8, 18, 8, 23, RED); px(d, RED, (8, 16))
@bild("d-schneekugel")
def _(d): e(d, 4, 2, 27, 24, (176, 216, 240)); r(d, 8, 21, 23, 23, W); r(d, 15, 11, 16, 21, BROWN); r(d, 11, 10, 20, 11, GREEN); px(d, GREEN, (10, 12), (21, 12), (12, 9), (19, 9)); px(d, W, (8, 8), (12, 5), (20, 6), (23, 12), (7, 14), (18, 14), (12, 16)); r(d, 6, 24, 25, 28, RED); r(d, 10, 26, 21, 26, GOLD)
@bild("d-esel")
def _(d): e(d, 5, 12, 22, 25, (150, 146, 142)); r(d, 7, 22, 10, 29, (150, 146, 142)); r(d, 17, 22, 20, 29, (150, 146, 142)); r(d, 7, 28, 10, 29, DARK); r(d, 17, 28, 20, 29, DARK); e(d, 16, 6, 27, 17, (150, 146, 142)); r(d, 24, 12, 29, 16, S); r(d, 17, 1, 19, 8, (150, 146, 142)); r(d, 22, 1, 24, 8, (150, 146, 142)); px(d, PINK, (18, 4), (23, 4)); r(d, 20, 9, 23, 9, DARK); px(d, INK, (22, 10), (28, 14)); l(d, DARK, 5, 14, 3, 21)
@bild("d-postkarte")
def _(d): r(d, 2, 7, 29, 25, W); r(d, 3, 8, 28, 24, (130, 200, 236)); e(d, 7, 14, 24, 23, BLUE); px(d, W, (11, 18), (16, 16), (19, 20)); r(d, 22, 9, 26, 12, GOLD); r(d, 3, 22, 28, 24, SAND); r(d, 6, 10, 6, 15, BROWN); r(d, 4, 9, 8, 10, GREEN)
@bild("d-linsen")
def _(d): p(d, BROWN, (6, 8), (9, 6), (22, 6), (25, 8), (25, 27), (6, 27)); r(d, 9, 12, 22, 18, GOLD); [e(d, x, y, x + 3, y + 3, c) for x, y, c in ((9, 3, RED), (14, 2, GREEN), (19, 3, BLUE), (10, 21, ORANGE), (18, 22, TEAL), (26, 24, RED))]; r(d, 11, 14, 20, 14, DARK); r(d, 11, 16, 17, 16, DARK)
@bild("d-wasserpistole")
def _(d): r(d, 4, 10, 24, 16, (110, 210, 90)); r(d, 25, 12, 28, 14, ORANGE); p(d, (110, 210, 90), (6, 16), (13, 16), (10, 27), (4, 27)); r(d, 8, 5, 17, 10, (159, 208, 234)); r(d, 13, 17, 15, 20, ORANGE); r(d, 11, 4, 14, 5, ORANGE); px(d, BLUE, (30, 13), (31, 16), (30, 19)); l(d, W, 7, 12, 20, 12)
@bild("d-seife")
def _(d): r(d, 4, 12, 27, 23, W); r(d, 4, 21, 27, 23, S); r(d, 10, 12, 21, 23, TEAL); r(d, 12, 15, 19, 19, W); r(d, 14, 17, 17, 17, TEAL); e(d, 22, 4, 26, 8, (200, 230, 244)); e(d, 27, 8, 29, 10, (200, 230, 244))
@bild("d-eiswuerfel")
def _(d): p(d, RED, (6, 14), (25, 14), (22, 29), (9, 29)); r(d, 8, 20, 23, 22, W); [(r(d, x, y, x + 6, y + 6, (190, 226, 244)), l(d, W, x + 1, y + 1, x + 4, y + 1)) for x, y in ((7, 8), (14, 5), (19, 9))]
@bild("d-gutschein")
def _(d): r(d, 2, 9, 29, 23, GOLD); r(d, 4, 11, 27, 21, (252, 236, 180)); [px(d, (0, 0, 0, 0), (2, y), (29, y)) for y in range(10, 23, 2)]; r(d, 21, 9, 21, 23, (206, 160, 50)); r(d, 7, 14, 18, 14, DARK); r(d, 7, 17, 15, 17, DARK); p(d, RED, (24, 13), (26, 16), (24, 19), (22, 16))
@bild("d-altekarte")
def _(d): r(d, 3, 8, 28, 24, (206, 200, 188)); r(d, 3, 11, 28, 14, DARK); r(d, 6, 18, 16, 19, SS); e(d, 21, 17, 27, 23, (160, 130, 70)); l(d, RED, 6, 26, 25, 6, w=2)


# ---------- Handtuch-Tiere ----------
@bild("t-schwan")
def _(d): e(d, 4, 16, 26, 28, W); p(d, W, (3, 12), (12, 18), (6, 23)); p(d, S, (6, 24), (25, 24), (20, 28), (9, 28)); l(d, W, 22, 20, 25, 14, 23, 9, 20, 6, w=3); r(d, 16, 4, 21, 7, W); r(d, 14, 6, 16, 7, ORANGE); px(d, INK, (18, 5)); l(d, S, 9, 19, 17, 22); l(d, BLUE, 7, 21, 14, 25)
@bild("t-elefant")
def _(d): e(d, 8, 10, 27, 26, W); r(d, 11, 23, 14, 29, W); r(d, 21, 23, 24, 29, W); e(d, 3, 5, 17, 19, W); e(d, 12, 5, 21, 18, S); l(d, W, 5, 15, 3, 21, 5, 25, 8, 25, w=3); augen(d, 6, 10, 4); l(d, SS, 14, 8, 18, 15); r(d, 11, 28, 14, 29, S); r(d, 21, 28, 24, 29, S); l(d, BLUE, 21, 13, 25, 16)
@bild("t-hund")
def _(d): r(d, 7, 17, 27, 23, W); r(d, 8, 23, 10, 26, W); r(d, 24, 23, 26, 26, W); e(d, 2, 9, 13, 20, W); r(d, 0, 15, 5, 18, W); r(d, 0, 15, 0, 16, INK); p(d, S, (9, 9), (13, 11), (14, 20), (10, 19)); px(d, INK, (5, 13)); l(d, W, 27, 18, 30, 12, w=2); r(d, 7, 22, 27, 23, S); l(d, BLUE, 17, 17, 17, 23); l(d, BLUE, 19, 17, 19, 23)
@bild("t-hase")
def _(d): e(d, 8, 17, 23, 29, W); e(d, 9, 9, 22, 21, W); r(d, 10, 1, 13, 12, W); r(d, 18, 1, 21, 12, W); r(d, 11, 3, 12, 10, PINK); r(d, 19, 3, 20, 10, PINK); augen(d, 13, 14, 5); r(d, 15, 16, 16, 17, PINK); e(d, 9, 26, 14, 29, S); e(d, 17, 26, 22, 29, S); l(d, S, 10, 21, 21, 21)
@bild("t-krebs")
def _(d):
    e(d, 7, 13, 24, 25, W); r(d, 9, 22, 22, 24, S); r(d, 11, 8, 12, 14, W); r(d, 19, 8, 20, 14, W); px(d, INK, (11, 8), (20, 8), (12, 8), (19, 8))
    for s in (0, 1):
        f = (lambda x: 31 - x) if s else (lambda x: x)
        l(d, W, f(8), 17, f(3), 13, w=2); d.pieslice((min(f(0), f(8)), 3, max(f(0), f(8)), 12), 330 if not s else 240, 660 if not s else 570, fill=W); [l(d, W, f(8), y, f(4), y + 3, w=2) for y in (21, 24)]
    l(d, (150, 60, 50), 13, 20, 18, 20); r(d, 10, 16, 21, 16, BLUE)
@bild("t-schildkroete")
def _(d): e(d, 5, 9, 25, 27, (160, 206, 170)); r(d, 4, 21, 26, 27, (0, 0, 0, 0)); r(d, 4, 20, 26, 22, W); r(d, 6, 22, 10, 26, W); r(d, 20, 22, 24, 26, W); e(d, 23, 12, 31, 20, W); px(d, INK, (28, 15)); [l(d, W, *q) for q in ((11, 11, 9, 19), (19, 11, 21, 19), (7, 16, 23, 16))]; l(d, S, 4, 22, 26, 22); r(d, 2, 20, 4, 21, W)
@bild("t-schnecke")
def _(d): e(d, 8, 5, 26, 23, W); d.ellipse((11, 8, 23, 20), outline=BLUE); d.ellipse((14, 11, 20, 17), outline=SS); r(d, 3, 22, 28, 26, W); r(d, 3, 25, 28, 26, S); e(d, 1, 15, 9, 25, W); l(d, W, 3, 16, 1, 9); l(d, W, 7, 16, 8, 9); px(d, BLUE, (1, 8), (8, 8)); px(d, INK, (3, 19), (6, 19))
@bild("t-schlange")
def _(d): l(d, W, 3, 25, 9, 20, 15, 25, 21, 20, 26, 23, w=4); l(d, S, 3, 27, 9, 22, 15, 27, 21, 22); l(d, W, 26, 22, 27, 13, w=4); e(d, 20, 8, 30, 15, W); px(d, INK, (23, 10), (26, 10)); l(d, RED, 20, 13, 17, 14); [px(d, BLUE, q) for q in ((6, 22), (12, 23), (18, 23))]
@bild("t-hai")
def _(d): p(d, W, (12, 20), (18, 4), (21, 4), (22, 20)); p(d, S, (18, 20), (20, 6), (22, 20)); e(d, 2, 17, 29, 29, W); p(d, W, (26, 21), (31, 13), (31, 25)); px(d, INK, (6, 21)); p(d, (150, 60, 50), (3, 25), (12, 25), (10, 27), (5, 27)); [px(d, W, (x, 25)) for x in (5, 7, 9, 11)]; l(d, S, 14, 28, 26, 26); l(d, BLUE, 14, 22, 15, 25); l(d, BLUE, 16, 22, 17, 25)
@bild("t-affe")
def _(d): l(d, BROWN, 4, 3, 27, 3, w=2); l(d, W, 9, 4, 10, 14, w=3); l(d, W, 22, 4, 21, 14, w=3); e(d, 10, 9, 21, 19, W); e(d, 7, 11, 11, 16, S); e(d, 20, 11, 24, 16, S); r(d, 12, 13, 19, 17, SKIN); augen(d, 13, 13, 5); l(d, (150, 60, 50), 14, 16, 17, 16); e(d, 11, 18, 20, 26, W); l(d, W, 12, 24, 9, 29, w=3); l(d, W, 19, 24, 22, 29, w=3); r(d, 13, 20, 18, 23, GOLD)
@bild("t-herz")
def _(d):
    for f in (lambda x: x, lambda x: 31 - x):
        d.ellipse((min(f(1), f(13)), 17, max(f(1), f(13)), 27), fill=W); l(d, W, f(10), 19, f(6), 13, f(6), 9, f(9), 6, f(12), 7, f(14), 10, w=2); px(d, INK, (f(11), 7)); r(d, min(f(14), f(15)), 10, max(f(14), f(15)), 11, ORANGE); l(d, S, f(3), 24, f(11), 25)
    [r(d, x, y, x + 1, y, RED) for x, y in ((3, 29), (9, 28), (15, 27), (21, 29), (27, 28), (15, 3), (13, 30))]
@bild("t-pfau")
def _(d):
    for a, c in ((180, W), (205, (190, 226, 230)), (230, W), (255, (190, 226, 230)), (280, W), (305, (190, 226, 230)), (330, W)): d.pieslice((1, 1, 30, 32), a, a + 30, fill=c)
    [e(d, x, y, x + 2, y + 2, TEAL) for x, y in ((3, 12), (6, 6), (11, 3), (18, 3), (23, 6), (26, 12))]; [px(d, BLUE, (x, y)) for x, y in ((4, 13), (7, 7), (12, 4), (19, 4), (24, 7), (27, 13))]
    e(d, 11, 17, 20, 29, BLUE); r(d, 14, 10, 17, 20, BLUE); e(d, 13, 8, 18, 13, BLUE); px(d, W, (14, 10), (17, 10)); r(d, 15, 12, 16, 13, GOLD); px(d, GOLD, (14, 6), (16, 5), (18, 6))
@bild("t-krake")
def _(d):
    e(d, 8, 3, 23, 18, W); [l(d, W, x0, 15, x1, 22, x2, y2, w=2) for x0, x1, x2, y2 in ((10, 4, 2, 17), (11, 7, 4, 28), (13, 11, 11, 29), (15, 15, 15, 29), (17, 17, 19, 29), (18, 21, 21, 29), (20, 25, 27, 28), (21, 27, 29, 17))]
    augen(d, 12, 11, 7); l(d, (150, 60, 50), 14, 14, 17, 14); l(d, S, 11, 6, 13, 5); [r(d, x, y, x + 1, y + 2, c) for x, y, c in ((1, 14, TEAL), (29, 14, PINK), (3, 27, GOLD), (27, 27, BLUE))]
@bild("t-dino")
def _(d): e(d, 8, 13, 22, 27, W); r(d, 11, 24, 14, 30, W); r(d, 17, 24, 20, 30, W); p(d, W, (8, 19), (1, 28), (11, 26)); r(d, 16, 7, 20, 18, W); r(d, 15, 2, 28, 9, W); r(d, 20, 9, 27, 11, S); [px(d, INK, (x, 9)) for x in (21, 23, 25, 27)]; px(d, INK, (19, 5), (27, 4)); r(d, 21, 15, 25, 16, TEAL); r(d, 21, 18, 24, 19, TEAL); [r(d, x, y, x + 1, y + 1, BLUE) for x, y in ((14, 5), (13, 10), (9, 14), (6, 18))]
@bild("t-fledermaus")
def _(d): l(d, BROWN, 2, 2, 29, 2, w=2); r(d, 13, 3, 14, 6, S); r(d, 17, 3, 18, 6, S); p(d, S, (13, 7), (2, 11), (4, 22), (8, 18), (11, 22), (13, 18)); p(d, S, (18, 7), (29, 11), (27, 22), (23, 18), (20, 22), (18, 18)); e(d, 11, 6, 20, 21, W); e(d, 10, 17, 21, 26, W); p(d, W, (11, 23), (10, 29), (14, 25)); p(d, W, (20, 23), (21, 29), (17, 25)); l(d, INK, 12, 22, 14, 22); l(d, INK, 17, 22, 19, 22); px(d, INK, (15, 20), (16, 20))
@bild("t-ente")
def _(d): e(d, 3, 14, 26, 28, (250, 232, 150)); p(d, (250, 232, 150), (4, 20), (1, 12), (11, 16)); e(d, 14, 4, 26, 16, (250, 232, 150)); r(d, 25, 10, 30, 12, ORANGE); px(d, INK, (21, 8), (22, 8)); e(d, 9, 18, 18, 25, (226, 200, 110)); l(d, BLUE, 1, 28, 29, 28, w=2); px(d, BLUE, (5, 4), (9, 7), (28, 3), (4, 9))
@bild("t-schwein")
def _(d): e(d, 5, 9, 25, 26, (250, 200, 206)); e(d, 18, 11, 29, 22, (250, 200, 206)); r(d, 26, 15, 30, 19, PINK); px(d, INK, (28, 16), (28, 18), (23, 14)); p(d, PINK, (18, 11), (20, 6), (23, 11)); r(d, 9, 24, 12, 29, (250, 200, 206)); r(d, 19, 24, 22, 29, (250, 200, 206)); r(d, 11, 10, 17, 10, INK); e(d, 12, 2, 16, 6, GOLD); l(d, PINK, 5, 15, 2, 12)
@bild("t-cool")
def _(d): ALLE["t-schwan"](d); r(d, 14, 3, 22, 4, GOLD); r(d, 15, 4, 17, 6, DARK); r(d, 19, 4, 21, 6, DARK)
@bild("t-brite")
def _(d): e(d, 8, 13, 23, 28, (236, 120, 100)); e(d, 10, 3, 21, 15, (236, 120, 100)); r(d, 9, 21, 22, 25, W); r(d, 10, 23, 21, 23, BLUE); augen(d, 13, 8, 5); l(d, W, 13, 11, 18, 11); r(d, 9, 26, 13, 29, (236, 120, 100)); r(d, 18, 26, 22, 29, (236, 120, 100)); l(d, (236, 120, 100), 22, 17, 26, 15, w=3); r(d, 25, 8, 28, 15, GOLD); r(d, 25, 8, 28, 9, W); r(d, 10, 2, 21, 4, W)
@bild("t-rolle")
def _(d): r(d, 5, 12, 24, 23, W); e(d, 19, 12, 29, 23, S); d.ellipse((21, 14, 27, 21), outline=SS); px(d, SS, (24, 17), (24, 18)); r(d, 5, 21, 21, 23, S); l(d, BLUE, 9, 12, 9, 23); l(d, INK, 12, 16, 14, 17); l(d, INK, 19, 16, 17, 17); l(d, INK, 14, 20, 17, 20); r(d, 2, 25, 12, 30, (252, 236, 180)); r(d, 4, 27, 10, 27, DARK)


# ---------- Was im Zimmer herumliegt ----------
@bild("z-dnd")
def _(d): r(d, 9, 2, 22, 29, RED); d.ellipse((12, 4, 19, 11), fill=(0, 0, 0, 0)); r(d, 9, 5, 12, 7, (0, 0, 0, 0)); r(d, 11, 15, 20, 16, W); r(d, 11, 19, 20, 20, W); r(d, 11, 23, 17, 24, W)
@bild("z-haufen")
def _(d): e(d, 3, 15, 28, 28, BLUE); p(d, RED, (6, 18), (14, 10), (20, 18), (12, 22)); p(d, W, (16, 14), (26, 12), (27, 20), (18, 21)); r(d, 9, 23, 17, 25, GOLD); l(d, DARK, 20, 24, 25, 26, w=2); l(d, S, 18, 16, 24, 15)
@bild("z-tuete")
def _(d): p(d, PINK, (6, 11), (25, 11), (27, 28), (4, 28)); d.arc((11, 4, 20, 16), 180, 360, fill=DARK); r(d, 9, 17, 22, 21, W); r(d, 11, 19, 20, 19, PINK); r(d, 24, 24, 30, 28, GOLD); r(d, 18, 8, 23, 11, TEAL)
@bild("z-koffer")
def _(d): r(d, 3, 15, 28, 27, BROWN); r(d, 4, 4, 27, 13, (166, 116, 70)); r(d, 6, 6, 25, 12, SAND); r(d, 5, 16, 26, 19, W); r(d, 7, 14, 13, 18, RED); r(d, 15, 13, 21, 18, TEAL); r(d, 22, 15, 26, 20, BLUE); r(d, 14, 22, 17, 24, GOLD); l(d, RED, 26, 20, 30, 26, w=2)
@bild("z-geld")
def _(d): [(e(d, x, y, x + 9, y + 8, ORANGE), e(d, x + 2, y + 2, x + 7, y + 6, GOLD), r(d, x + 4, y + 2, x + 5, y + 6, W)) for x, y in ((4, 17), (15, 19), (10, 9))]
@bild("z-taler")
def _(d): e(d, 8, 9, 23, 24, GOLD); e(d, 10, 11, 21, 22, (206, 160, 50)); p(d, GOLD, (15, 13), (18, 16), (15, 20), (12, 16)); l(d, W, 11, 13, 13, 11)


def main():
    for name, fn in ALLE.items():
        bau(fn).save(OUT / f"{name}.png", optimize=True)
    print(len(ALLE), "Bilder")
    if "--blatt" in sys.argv:  # Kontaktbogen zum Ansehen (nicht ins Repo)
        n = 12; blatt = Image.new("RGBA", (n * 104, -(-len(ALLE) // n) * 118), (244, 232, 200, 255)); t = ImageDraw.Draw(blatt)
        for i, name in enumerate(ALLE):
            x, y = i % n * 104, i // n * 118
            blatt.alpha_composite(Image.open(OUT / f"{name}.png").resize((96, 96), Image.NEAREST), (x + 4, y + 2)); t.text((x + 4, y + 102), name, fill=(0, 0, 0))
        blatt.save(sys.argv[sys.argv.index("--blatt") + 1])


if __name__ == "__main__":
    main()
