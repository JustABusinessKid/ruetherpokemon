"""Kleinkram für Sa Penya (Viertel „penya“), den die Bausteine k_*.py nicht haben: was vor den Türen steht, an den Wänden hängt, am Boden liegt.
Gleiche Regeln wie k_gruen: Pixel, Bodenpunkt (x, y) = Fuß des Dings an der Hauswand, Licht von links oben, feste Palette, 1 Pixel Umriss.
Jedes Ding wird einmal auf ein Blatt gezeichnet und eingesetzt (gleicher Aufruf, gleiches Bild, auch über Fenstergrenzen).

  setze(base, top, x, y, name, seed=0, **wahl)        ein Ding einsetzen; Namen: NAMEN
  club(base, top, x, y, breite=64)                    Kellertür des Clubs: (x, y) = Mitte der Schwelle auf der Bodenlinie der Fassade
  felsbar(base, top, x, y, breite=120)                Tresen der Bar am Fels: (x, y) = linkes Ende der Vorderkante
  python tools/stadt/v_penya_dinge.py demo datei.png  Musterbogen (4-fach)

An der Wand, fest (stehen am Fuß der Fassade, nie auf der Mitte eines begehbaren Felds):
  stuhl (farbe holz, blau, gruen, weiss) · butan (n 1, 2) · eimer · kiste (n 1…3, art holz, plastik) · karton · dosen (n 3…6) · besen · netz ·
  staender (Wäscheständer) · sack · leiter · domino (Tischchen mit zwei Hockern) · bojen · stange (Pfosten für Leinen, auf die Feldecke)
An der Wand, hängt (belegt kein Feld): kaefig · zaehler · plakate · graffiti (art tag, herz, fisch, sonne, auge) · putz (abgeplatzter Putz) · schrein
Am Boden, flach (begehbar): schale (Katzenschälchen) · hopse (Himmel und Hölle aus Kreide) · kreide (art sonne, fisch, herz, blume) · ball · tor (Tor aus Kreide
  mit zwei Jacken, breite Pixel) · zeitung · riss (laenge, winkel) · moos (r) · pfuetze (r) · deckel (art rund, eckig, klein, gitter) · blueten (r)
Die flachen Dinge ersetzen hier boden:riss, moos, fleck, laub, kanaldeckel und gitter: Die hängen am Fensterausschnitt und geben Nähte zwischen den Blöcken."""
import functools, math, sys, zlib
import pathlib
from PIL import Image

_HIER = str(pathlib.Path(__file__).resolve().parent)
if _HIER not in sys.path: sys.path.append(_HIER)
import k_gruen_kern as K, pal_gruen as G, pal_haeuser as C          # noqa: E402

INK = K.INK
KREIDE = (244, 242, 228)
PLASTIK = [(206, 62, 52), (48, 128, 84), (236, 190, 56), (52, 104, 180)]
FN = {}


def ding(name, rand=44):
    def deco(fn):
        FN[name] = (fn, rand); return fn
    return deco


@functools.lru_cache(maxsize=4000)
def _blatt(name, seed, wahl):
    fn, rand = FN[name]; z = K.Z(rand)
    fn(z, K.N.rnd(zlib.crc32(name.encode()) % 100003 + seed * 7919), **dict(wahl))
    return z.fertig()


def setze(base, top, x, y, name, seed=0, **wahl):
    b, t, s = _blatt(name, int(seed), tuple(sorted(wahl.items())))
    x, y = int(round(x)), int(round(y))
    if s is not None: K._schatten(base, s, x, y, True)
    if b is not None: K.einsetzen(base, b[0], x + b[1], y + b[2])
    if t is not None: K.einsetzen(top, t[0], x + t[1], y + t[2])


def _w(rng, liste): return liste[int(rng.integers(0, len(liste)))]


# ---------------------------------------------------------------- vor der Tür
@ding("stuhl")
def stuhl(z, rng, farbe=None):
    x, y = z.x, z.y; d = z.b
    c = {"holz": C.HOLZ, "blau": C.BLAU, "gruen": C.GRUEN, "weiss": G.PLAST0 and (G.PLAST0, G.PLAST1, G.PLAST2)}.get(farbe) or _w(rng, [C.HOLZ, C.HOLZ, C.BLAU, C.GRUEN, (G.PLAST0, G.PLAST1, G.PLAST2)])
    z.s.polygon([(x - 4, y), (x + 5, y), (x + 11, y + 3), (x + 2, y + 3)], fill=255)
    d.line([(x - 5, y - 19), (x - 5, y)], fill=INK); d.line([(x + 5, y - 19), (x + 5, y)], fill=INK)
    d.line([(x - 4, y - 18), (x - 4, y - 1)], fill=c[2]); d.line([(x + 4, y - 18), (x + 4, y - 1)], fill=c[2])
    for yy in (y - 18, y - 14):
        d.rectangle([x - 4, yy, x + 4, yy + 2], fill=c[0], outline=c[2])
    d.rectangle([x - 6, y - 10, x + 6, y - 6], fill=c[1], outline=INK); d.line([(x - 5, y - 9), (x + 5, y - 9)], fill=c[0])
    if rng.random() < 0.3: d.rectangle([x - 3, y - 12, x + 2, y - 10], fill=_w(rng, C.STOFFE), outline=INK)        # Kissen


@ding("butan")
def butan(z, rng, n=1):
    x, y = z.x, z.y; d = z.b
    for i in range(int(n)):
        bx = x + i * 9 - (int(n) - 1) * 4
        z.s.ellipse([bx - 2, y - 2, bx + 9, y + 2], fill=255)
        d.rectangle([bx - 3, y - 11, bx + 3, y], fill=(238, 132, 40), outline=INK); d.line([(bx - 2, y - 10), (bx - 2, y - 1)], fill=(252, 178, 96))
        d.line([(bx + 2, y - 9), (bx + 2, y - 1)], fill=(190, 96, 28)); d.line([(bx - 2, y - 5), (bx + 2, y - 5)], fill=(190, 96, 28))
        d.rectangle([bx - 2, y - 14, bx + 2, y - 11], fill=G.EISEN1, outline=INK); d.point((bx, y - 13), fill=G.EISEN0)


@ding("eimer")
def eimer(z, rng):
    x, y = z.x, z.y; d = z.b
    c = _w(rng, [(G.BLAU0, G.BLAU1, G.BLAU2), ((230, 96, 84), (200, 60, 52), (140, 40, 36)), (G.STAHL1, G.STAHL2, G.STAHL3)])
    z.s.ellipse([x - 3, y - 2, x + 9, y + 2], fill=255)
    d.line([(x + 8, y - 1), (x + 11, y - 25)], fill=C.HOLZ[2]); d.line([(x + 9, y - 1), (x + 12, y - 25)], fill=C.HOLZ[0])            # Stiel des Mopps an der Wand
    d.ellipse([x + 4, y - 4, x + 12, y + 1], fill=(226, 222, 206), outline=INK); d.line([(x + 6, y - 2), (x + 10, y - 2)], fill=(190, 186, 170))
    d.polygon([(x - 5, y - 8), (x + 4, y - 8), (x + 3, y), (x - 4, y)], fill=c[1], outline=INK); d.line([(x - 3, y - 7), (x - 3, y - 1)], fill=c[0])
    d.line([(x - 4, y - 8), (x + 3, y - 8)], fill=c[2]); d.arc([x - 5, y - 13, x + 4, y - 5], 180, 360, fill=G.EISEN2)


@ding("kiste")
def kiste(z, rng, n=None, art=None):
    x, y = z.x, z.y; d = z.b
    n = int(n or rng.integers(1, 4)); art = art or _w(rng, ["holz", "holz", "plastik"])
    z.s.polygon([(x - 6, y), (x + 7, y), (x + 7 + n * 4, y + 3), (x - 2, y + 3)], fill=255)
    for i in range(n):
        yy = y - i * 7; xx = x + int(rng.integers(-1, 2))
        if art == "plastik":
            c = _w(rng, PLASTIK)
            d.rectangle([xx - 7, yy - 7, xx + 7, yy], fill=c, outline=INK); d.line([(xx - 6, yy - 6), (xx + 6, yy - 6)], fill=K.hell(c, 40))
            for k in range(-5, 6, 3): d.line([(xx + k, yy - 4), (xx + k, yy - 2)], fill=K.dunkel(c, .6))
        else:
            d.rectangle([xx - 7, yy - 7, xx + 7, yy], fill=C.HOLZ[1], outline=INK)
            d.line([(xx - 6, yy - 4), (xx + 6, yy - 4)], fill=C.HOLZ[2]); d.line([(xx - 6, yy - 6), (xx + 6, yy - 6)], fill=C.HOLZ[0])
            d.line([(xx - 2, yy - 6), (xx - 2, yy - 1)], fill=C.HOLZ[2]); d.line([(xx + 3, yy - 6), (xx + 3, yy - 1)], fill=C.HOLZ[2])
    ty = y - n * 7                                                                                # oben: Orangen, Grünzeug, Flaschen oder leer
    was = int(rng.integers(0, 4))
    if was < 3:
        cs = [[(244, 150, 40), (250, 190, 90)], [(96, 168, 72), (150, 204, 100)], [(60, 110, 70), (200, 220, 200)]][was]
        for k in range(-5, 6, 3): d.rectangle([x + k - 1, ty - 2, x + k, ty - 1], fill=cs[(k // 3) % 2])


@ding("karton")
def karton(z, rng):
    x, y = z.x, z.y; d = z.b; c = (198, 158, 108)
    z.s.polygon([(x - 6, y), (x + 8, y), (x + 12, y + 3), (x - 2, y + 3)], fill=255)
    d.rectangle([x - 7, y - 9, x + 7, y], fill=c, outline=INK); d.line([(x - 6, y - 8), (x - 6, y - 1)], fill=K.hell(c, 26)); d.line([(x, y - 8), (x, y - 1)], fill=K.dunkel(c, .82))
    d.polygon([(x - 7, y - 9), (x - 11, y - 12), (x - 4, y - 12)], fill=K.hell(c, 14), outline=INK); d.polygon([(x + 7, y - 9), (x + 11, y - 12), (x + 4, y - 12)], fill=K.dunkel(c, .88), outline=INK)
    s = _w(rng, C.STOFFE); d.rectangle([x - 5, y - 11, x + 5, y - 9], fill=s, outline=K.dunkel(s, .7))


@ding("dosen")
def dosen(z, rng, n=None):
    x, y = z.x, z.y; d = z.b; n = int(n or rng.integers(3, 7))
    far = [(236, 194, 62), (62, 122, 74), (204, 62, 52), (60, 112, 184), (238, 236, 226), (214, 140, 96)]
    z.s.polygon([(x - n * 3, y), (x + n * 3, y), (x + n * 3 + 4, y + 2), (x - n * 3 + 4, y + 2)], fill=255)
    for i in range(n):
        bx = x - n * 3 + i * 6 + 3; c = _w(rng, far); hh = int(rng.integers(5, 8))
        d.rectangle([bx - 2, y - hh, bx + 2, y], fill=c, outline=INK); d.point((bx - 1, y - hh + 1), fill=K.hell(c, 40))
        g = _w(rng, [C.BLATT[1], C.BLATT[2], C.BLATT[0]])
        d.rectangle([bx - 2, y - hh - 4, bx + 2, y - hh - 1], fill=g); d.point((bx - 3, y - hh - 2), fill=C.BLATT[3]); d.point((bx + 3, y - hh - 3), fill=g)
        if rng.random() < 0.7: d.point((bx + int(rng.integers(-1, 2)), y - hh - 4), fill=_w(rng, [C.GERANIE[0], C.GERANIE[1], C.BOUG[0], (250, 220, 90), (255, 255, 255)]))


@ding("besen")
def besen(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.ellipse([x - 2, y - 1, x + 7, y + 2], fill=255)
    d.line([(x + 1, y - 4), (x + 4, y - 26)], fill=C.HOLZ[2]); d.line([(x + 2, y - 4), (x + 5, y - 26)], fill=C.HOLZ[0])
    d.polygon([(x - 3, y), (x + 4, y), (x + 3, y - 5), (x - 1, y - 5)], fill=G.HALM1, outline=INK); d.line([(x - 1, y - 1), (x, y - 4)], fill=G.HALM2); d.line([(x + 2, y - 1), (x + 2, y - 4)], fill=G.HALM0)


@ding("netz")
def netz(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.ellipse([x - 10, y - 3, x + 16, y + 3], fill=255)
    d.ellipse([x - 12, y - 9, x + 12, y], fill=(58, 104, 112), outline=INK); d.ellipse([x - 8, y - 12, x + 6, y - 3], fill=(74, 126, 132), outline=INK)
    for k in range(-9, 10, 4):
        d.line([(x + k, y - 8), (x + k + 3, y - 1)], fill=(110, 160, 160)); d.line([(x + k + 3, y - 8), (x + k, y - 1)], fill=(40, 78, 88))
    for i in range(5):
        fx, fy = x - 9 + i * 5 + int(rng.integers(-1, 2)), y - 2 - int(rng.integers(0, 8)); c = _w(rng, [(240, 130, 50), (244, 240, 226), (220, 70, 56)])
        d.ellipse([fx - 1, fy - 1, fx + 1, fy + 1], fill=c, outline=INK)
    d.arc([x + 8, y - 6, x + 18, y + 1], 0, 360, fill=G.HALM2); d.arc([x + 10, y - 5, x + 16, y], 0, 360, fill=G.HALM0)                       # Tauring


@ding("staender")
def staender(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.polygon([(x - 10, y), (x + 10, y), (x + 16, y + 4), (x - 4, y + 4)], fill=255)
    d.line([(x - 9, y), (x + 5, y - 13)], fill=G.STAHL3); d.line([(x + 9, y), (x - 5, y - 13)], fill=G.STAHL3)
    d.line([(x - 11, y - 13), (x + 11, y - 13)], fill=G.STAHL0); d.line([(x - 11, y - 12), (x + 11, y - 12)], fill=G.STAHL2)
    xx = x - 10
    while xx < x + 8:
        b = int(rng.integers(2, 6)); l = int(rng.integers(5, 10)); c = _w(rng, C.STOFFE)
        d.rectangle([xx, y - 12, xx + b, y - 12 + l], fill=c, outline=K.dunkel(c, .7)); xx += b + 2


@ding("sack")
def sack(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.ellipse([x - 5, y - 2, x + 12, y + 2], fill=255)
    for dx, c in ((-3, (52, 70, 110)), (4, (44, 46, 54))):
        d.ellipse([x + dx - 5, y - 8, x + dx + 5, y], fill=c, outline=INK); d.line([(x + dx - 2, y - 6), (x + dx - 3, y - 3)], fill=K.hell(c, 46))
        d.polygon([(x + dx - 1, y - 8), (x + dx + 1, y - 8), (x + dx + 2, y - 11), (x + dx - 2, y - 11)], fill=c, outline=INK)


@ding("leiter", 60)
def leiter(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.polygon([(x - 4, y), (x + 14, y), (x + 18, y + 3), (x, y + 3)], fill=255)
    for dx in (-4, 4):
        d.line([(x + dx, y), (x + dx + 2, y - 40)], fill=INK); d.line([(x + dx + 1, y), (x + dx + 3, y - 40)], fill=C.HOLZ[0])
    for k in range(4, 40, 6): d.line([(x - 3 + k // 20, y - k), (x + 5 + k // 20, y - k)], fill=C.HOLZ[2])
    d.rectangle([x + 9, y - 7, x + 15, y], fill=(244, 242, 236), outline=INK); d.line([(x + 10, y - 6), (x + 14, y - 6)], fill=(255, 255, 255)); d.arc([x + 9, y - 11, x + 15, y - 4], 180, 360, fill=G.EISEN2)
    d.line([(x + 16, y - 2), (x + 21, y - 9)], fill=C.HOLZ[1]); d.rectangle([x + 20, y - 12, x + 23, y - 9], fill=(250, 250, 246), outline=INK)   # Quast
    for i in range(3): d.point((x + 8 + i * 4 + int(rng.integers(0, 2)), y + 1), fill=(255, 255, 255))                                         # Kalkspritzer


@ding("domino")
def domino(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.polygon([(x - 13, y), (x + 13, y), (x + 18, y + 4), (x - 8, y + 4)], fill=255)
    for dx in (-12, 12):
        d.rectangle([x + dx - 3, y - 7, x + dx + 3, y - 5], fill=C.HOLZ[1], outline=INK); d.line([(x + dx - 2, y - 4), (x + dx - 2, y)], fill=C.HOLZ[2]); d.line([(x + dx + 2, y - 4), (x + dx + 2, y)], fill=C.HOLZ[2])
    d.line([(x - 4, y - 8), (x - 5, y)], fill=G.EISEN2); d.line([(x + 4, y - 8), (x + 5, y)], fill=G.EISEN2)
    d.polygon([(x - 7, y - 14), (x + 7, y - 14), (x + 8, y - 8), (x - 8, y - 8)], fill=(96, 150, 110), outline=INK); d.line([(x - 6, y - 13), (x + 6, y - 13)], fill=(130, 180, 140))
    for i in range(6):
        px, py = x - 5 + int(rng.integers(0, 10)), y - 12 + int(rng.integers(0, 3))
        d.rectangle([px, py, px + 1, py], fill=(250, 248, 240)); d.point((px + int(rng.integers(0, 2)), py), fill=(40, 40, 44))
    d.rectangle([x + 4, y - 13, x + 5, y - 11], fill=(200, 220, 230)); d.point((x + 4, y - 11), fill=(214, 170, 80))                              # Glas


@ding("stange", 60)
def stange(z, rng, hoehe=38):
    """Pfosten für Wäscheleinen: steht auf einer Feldecke"""
    x, y = z.x, z.y; d = z.b; hh = int(hoehe)
    z.s.polygon([(x - 1, y), (x + 2, y), (x + 16, y + 7), (x + 13, y + 7)], fill=255)
    d.ellipse([x - 3, y - 2, x + 3, y + 2], fill=G.STEIN3, outline=INK)
    d.rectangle([x - 1, y - hh, x + 1, y], fill=C.HOLZ[1], outline=INK); d.line([(x - 1 + 1, y - hh + 1), (x, y - 1)], fill=C.HOLZ[0])
    z.t.rectangle([x - 1, y - hh, x + 1, y - hh + 12], fill=C.HOLZ[1], outline=INK); z.t.line([(x - 4, y - hh + 2), (x + 4, y - hh + 2)], fill=C.HOLZ[2])


@ding("bojen")
def bojen(z, rng):
    x, y = z.x, z.y; d = z.b
    d.line([(x - 8, y - 27), (x + 8, y - 27)], fill=G.HALM2)
    for i, dx in enumerate((-6, 0, 6)):
        c = _w(rng, [(240, 130, 50), (244, 240, 226), (220, 70, 56), (60, 120, 190)]); l = 4 + int(rng.integers(0, 5))
        d.line([(x + dx, y - 27), (x + dx, y - 27 + l)], fill=G.HALM2)
        d.ellipse([x + dx - 2, y - 27 + l, x + dx + 2, y - 21 + l], fill=c, outline=INK); d.point((x + dx - 1, y - 26 + l), fill=K.hell(c, 40)); d.line([(x + dx - 1, y - 24 + l), (x + dx + 1, y - 24 + l)], fill=K.dunkel(c, .7))


# ---------------------------------------------------------------- an der Wand
@ding("kaefig")
def kaefig(z, rng):
    x, y = z.x, z.y; d = z.b
    d.line([(x - 6, y - 31), (x, y - 31)], fill=G.EISEN3); d.line([(x, y - 31), (x, y - 28)], fill=G.EISEN3)
    d.rectangle([x - 4, y - 26, x + 4, y - 17], fill=(248, 240, 206), outline=G.EISEN2); d.arc([x - 4, y - 30, x + 4, y - 22], 180, 360, fill=G.EISEN2)
    for k in (-2, 0, 2): d.line([(x + k, y - 27), (x + k, y - 18)], fill=G.MESSING1)
    d.rectangle([x - 1, y - 22, x, y - 20], fill=_w(rng, [(250, 210, 60), (120, 200, 120), (250, 250, 250)])); d.point((x + 1, y - 22), fill=(230, 120, 40))
    d.line([(x - 5, y - 16), (x + 5, y - 16)], fill=G.EISEN3)


@ding("zaehler", 60)
def zaehler(z, rng):
    x, y = z.x, z.y; d = z.b
    d.line([(x, y - 24), (x, y - 46)], fill=G.EISEN3); d.line([(x + 2, y - 24), (x + 2, y - 40)], fill=G.EISEN2); d.line([(x + 2, y - 40), (x + 12, y - 42)], fill=G.EISEN2)
    d.rectangle([x - 4, y - 25, x + 5, y - 14], fill=G.STAHL1, outline=INK); d.line([(x - 3, y - 24), (x + 4, y - 24)], fill=G.STAHL0)
    d.rectangle([x - 2, y - 22, x + 3, y - 19], fill=(60, 70, 80)); d.point((x - 1, y - 21), fill=(180, 220, 200)); d.point((x + 3, y - 16), fill=G.EISEN3)
    d.line([(x + 1, y - 14), (x + 1, y - 6)], fill=G.EISEN3)


@ding("plakate")
def plakate(z, rng, n=3):
    x, y = z.x, z.y; d = z.b
    for i in range(int(n)):
        px = x - int(n) * 5 + i * 10; py = y - 30 + int(rng.integers(-1, 3)); c = _w(rng, [(232, 70, 120), (250, 200, 50), (60, 170, 200), (240, 236, 220), (120, 80, 180), (240, 120, 50)])
        d.rectangle([px, py, px + 8, py + 12], fill=c, outline=K.dunkel(c, .6))
        d.ellipse([px + 2, py + 2, px + 6, py + 6], fill=_w(rng, [(255, 255, 255), (30, 30, 40), (250, 220, 80)])); d.line([(px + 2, py + 9), (px + 6, py + 9)], fill=K.dunkel(c, .5)); d.line([(px + 2, py + 11), (px + 5, py + 11)], fill=K.dunkel(c, .5))
        if rng.random() < 0.5: d.polygon([(px + 8, py), (px + 8, py + 4), (px + 5, py)], fill=C.ALTWEISS[2])                                  # abgerissene Ecke


@ding("graffiti")
def graffiti(z, rng, art=None):
    x, y = z.x, z.y; d = z.b; art = art or _w(rng, ["tag", "herz", "fisch", "sonne", "auge"])
    c = _w(rng, [(226, 62, 120), (52, 150, 214), (246, 186, 40), (70, 180, 120), (120, 80, 190), (40, 44, 56)]); c2 = K.dunkel(c, .6); cy = y - 17
    if art == "tag":
        pts = [(x - 10, cy + 4)]
        for i in range(1, 8): pts.append((x - 10 + i * 3, cy + (-5 if i % 2 else 4) + int(rng.integers(-1, 2))))
        d.line(pts, fill=c2, width=3); d.line(pts, fill=c, width=1); d.line([(x - 10, cy + 7), (x + 11, cy + 6)], fill=c)
        d.line([(x + 3, cy + 6), (x + 3, cy + 10)], fill=c)                                                                                   # Farbnase
    elif art == "herz":
        d.polygon([(x, cy + 6), (x - 7, cy - 1), (x - 6, cy - 5), (x - 3, cy - 6), (x, cy - 3), (x + 3, cy - 6), (x + 6, cy - 5), (x + 7, cy - 1)], fill=c, outline=c2); d.point((x - 4, cy - 3), fill=K.hell(c, 60))
    elif art == "fisch":
        d.ellipse([x - 9, cy - 4, x + 5, cy + 4], fill=c, outline=c2); d.polygon([(x + 4, cy), (x + 10, cy - 5), (x + 10, cy + 5)], fill=c, outline=c2); d.point((x - 6, cy - 1), fill=(255, 255, 255))
        d.arc([x - 4, cy - 3, x + 2, cy + 3], 270, 90, fill=c2)
    elif art == "sonne":
        for a in range(0, 360, 45): d.line([(x + 5 * math.cos(math.radians(a)), cy + 5 * math.sin(math.radians(a))), (x + 9 * math.cos(math.radians(a)), cy + 9 * math.sin(math.radians(a)))], fill=c)
        d.ellipse([x - 4, cy - 4, x + 4, cy + 4], fill=(248, 206, 60), outline=c2)
    else:
        d.polygon([(x - 10, cy), (x - 4, cy - 5), (x + 4, cy - 5), (x + 10, cy), (x + 4, cy + 5), (x - 4, cy + 5)], fill=(248, 246, 236), outline=c2); d.ellipse([x - 3, cy - 3, x + 3, cy + 3], fill=c, outline=c2); d.point((x, cy), fill=(20, 20, 30))


@ding("putz")
def putz(z, rng, r=None):
    x, y = z.x, z.y; d = z.b; r = int(r or rng.integers(5, 10)); cy = y - 10 - r
    pts = []
    for i in range(9):
        a = i / 9 * 2 * math.pi; rr = r * float(rng.uniform(0.55, 1.1))
        pts.append((x + rr * 1.3 * math.cos(a), cy + rr * math.sin(a)))
    st = C.BRUCH
    d.polygon(pts, fill=st[1]); im = z.base
    for yy in range(cy - r, cy + r + 1, 4):                                              # Bruchstein unter dem Putz
        for xx in range(x - int(r * 1.4), x + int(r * 1.4), 6):
            px, py = xx + (3 if (yy // 4) % 2 else 0), yy
            if 0 <= px < im.width and 0 <= py < im.height and im.getpixel((px, py))[:3] == st[1]:
                d.point((px, py), fill=st[3])
                if px + 1 < im.width and im.getpixel((px + 1, py))[:3] == st[1]: d.point((px + 1, py), fill=st[2])
    d.line(pts[5:] + pts[:1], fill=C.ALTWEISS[3]); d.line(pts[0:5], fill=C.ALTWEISS[0])           # Putzkante: oben Schatten, unten Licht


@ding("schrein")
def schrein(z, rng):
    x, y = z.x, z.y; d = z.b
    d.polygon([(x - 8, y - 33), (x, y - 39), (x + 8, y - 33)], fill=C.ZIEGEL[1], outline=INK)
    d.rectangle([x - 6, y - 33, x + 6, y - 18], fill=(250, 250, 250), outline=INK); d.rectangle([x - 4, y - 31, x + 4, y - 20], fill=C.BLAU[0], outline=C.BLAU[2])
    d.ellipse([x - 2, y - 30, x + 2, y - 26], fill=(250, 236, 180)); d.polygon([(x - 3, y - 21), (x, y - 27), (x + 3, y - 21)], fill=(244, 246, 250)); d.point((x, y - 28), fill=(214, 170, 130))
    d.rectangle([x - 7, y - 18, x + 7, y - 16], fill=C.STEIN[1], outline=INK)
    for dx, c in ((-5, C.GERANIE[0]), (-2, (255, 255, 255)), (4, C.BOUG[0])): d.point((x + dx, y - 19), fill=c); d.point((x + dx, y - 18), fill=C.BLATT[2])
    d.rectangle([x + 1, y - 20, x + 1, y - 19], fill=(200, 40, 40)); d.point((x + 1, y - 21), fill=(255, 226, 120))                              # Kerze


# ---------------------------------------------------------------- flach am Boden
@ding("schale")
def schale(z, rng):
    x, y = z.x, z.y; d = z.b
    if rng.random() < 0.6: d.polygon([(x - 11, y - 3), (x + 10, y - 4), (x + 11, y + 2), (x - 10, y + 2)], fill=G.PAPIER1, outline=G.PAPIER2)   # Zeitung darunter
    d.ellipse([x - 8, y - 4, x - 1, y], fill=G.STAHL1, outline=INK); d.ellipse([x - 6, y - 3, x - 3, y - 1], fill=(150, 104, 64)); d.point((x - 5, y - 3), fill=(196, 150, 96))
    c = _w(rng, [G.BLAU1, (204, 62, 52), (236, 190, 56)])
    d.ellipse([x + 1, y - 4, x + 8, y], fill=c, outline=INK); d.ellipse([x + 3, y - 3, x + 6, y - 1], fill=(196, 228, 242)); d.point((x + 4, y - 3), fill=(255, 255, 255))


@ding("hopse", 60)
def hopse(z, rng):
    x, y = z.x, z.y; d = z.b
    far = [(246, 196, 208), (196, 224, 246), (250, 236, 170), (204, 236, 200)]
    def feld(cx, cy):
        d.rectangle([cx - 4, cy - 4, cx + 4, cy + 4], fill=_w(rng, far) + (120,), outline=KREIDE + (220,))
    yy = y - 5
    for reihe in (1, 1, 2, 1, 2, 1):
        if reihe == 1: feld(x, yy)
        else: feld(x - 5, yy); feld(x + 5, yy)
        yy -= 9
    d.arc([x - 7, yy - 4, x + 7, yy + 10], 180, 360, fill=KREIDE + (220,))
    d.rectangle([x + 9, y - 2, x + 10, y - 1], fill=(120, 110, 100))                                    # der Stein zum Werfen


@ding("kreide")
def kreide(z, rng, art=None):
    x, y = z.x, z.y; d = z.b; art = art or _w(rng, ["sonne", "fisch", "herz", "blume"]); c = _w(rng, [(246, 196, 208), (196, 224, 246), (250, 236, 170), KREIDE]) + (230,)
    if art == "sonne":
        d.ellipse([x - 5, y - 5, x + 5, y + 5], outline=c)
        for a in range(0, 360, 40): d.line([(x + 7 * math.cos(math.radians(a)), y + 7 * math.sin(math.radians(a))), (x + 10 * math.cos(math.radians(a)), y + 10 * math.sin(math.radians(a)))], fill=c)
    elif art == "fisch":
        d.arc([x - 9, y - 5, x + 5, y + 5], 0, 360, fill=c); d.line([(x + 5, y), (x + 10, y - 5)], fill=c); d.line([(x + 5, y), (x + 10, y + 5)], fill=c); d.line([(x + 10, y - 5), (x + 10, y + 5)], fill=c); d.point((x - 5, y - 1), fill=c)
    elif art == "herz":
        d.line([(x, y + 6), (x - 7, y - 1), (x - 6, y - 5), (x - 3, y - 6), (x, y - 3), (x + 3, y - 6), (x + 6, y - 5), (x + 7, y - 1), (x, y + 6)], fill=c)
    else:
        for a in range(0, 360, 60): d.ellipse([x + 5 * math.cos(math.radians(a)) - 2, y + 5 * math.sin(math.radians(a)) - 2, x + 5 * math.cos(math.radians(a)) + 2, y + 5 * math.sin(math.radians(a)) + 2], outline=c)
        d.point((x, y), fill=c); d.line([(x, y + 7), (x - 2, y + 14)], fill=c)


@ding("ball")
def ball(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.ellipse([x - 1, y - 1, x + 6, y + 2], fill=255)
    d.ellipse([x - 3, y - 6, x + 3, y], fill=(250, 250, 246), outline=INK); d.point((x - 1, y - 4), fill=(40, 40, 46)); d.point((x + 1, y - 2), fill=(40, 40, 46)); d.point((x + 1, y - 5), fill=(120, 120, 126))


@ding("tor", 80)
def tor(z, rng, breite=64):
    x, y = z.x, z.y; d = z.b; b = int(breite) // 2; c = KREIDE + (210,)
    d.line([(x - b, y), (x + b, y)], fill=c)
    for dx in (-b, b):                                                                               # Jacke oder Ranzen als Pfosten
        s = _w(rng, C.STOFFE)
        d.ellipse([x + dx - 4, y - 3, x + dx + 4, y + 2], fill=s, outline=INK); d.line([(x + dx - 2, y - 1), (x + dx + 2, y - 1)], fill=K.dunkel(s, .7))


@ding("zeitung")
def zeitung(z, rng):
    x, y = z.x, z.y; d = z.b
    d.polygon([(x - 6, y - 3), (x + 5, y - 4), (x + 6, y + 2), (x - 5, y + 3)], fill=G.PAPIER1, outline=G.PAPIER2)
    for k in (-2, 0, 2): d.line([(x - 3, y + k - 1), (x + 3, y + k - 1)], fill=(150, 146, 136))


@ding("riss", 70)
def riss(z, rng, laenge=40, winkel=0.6):
    """Riss im Pflaster (flach): gezackte dunkle Linie"""
    x, y = z.x, z.y; d = z.b; n = max(3, int(laenge) // 7); pts = []
    for i in range(n + 1):
        t = i / n - 0.5; q = float(rng.uniform(-2.5, 2.5))
        pts.append((x + t * laenge * math.cos(winkel) - q * math.sin(winkel), y + t * laenge * math.sin(winkel) + q * math.cos(winkel)))
    d.line(pts, fill=(74, 64, 52, 190)); d.line([(a + 1, b + 1) for a, b in pts[n // 3:n // 3 + 3]], fill=(74, 64, 52, 120))
    k = pts[n // 2]; d.line([k, (k[0] + 6 * math.sin(winkel), k[1] - 6 * math.cos(winkel))], fill=(74, 64, 52, 150))


@ding("moos")
def moos(z, rng, r=12):
    """Moos und Gras in den Fugen (flach)"""
    x, y = z.x, z.y; d = z.b
    for _ in range(int(r) * 2):
        a = float(rng.uniform(0, 6.283)); rr = float(rng.uniform(0, r)); px, py = x + rr * math.cos(a), y + rr * 0.7 * math.sin(a)
        c = _w(rng, [C.BLATT[2], C.BLATT[3], G.MAC1, G.MAC2]) + (210,)
        d.point((px, py), fill=c)
        if rng.random() < 0.5: d.point((px + 1, py), fill=c)
        if rng.random() < 0.25: d.line([(px, py), (px + int(rng.integers(-1, 2)), py - 2)], fill=C.BLATT[1] + (220,))


@ding("pfuetze")
def pfuetze(z, rng, r=10):
    """Nasser Fleck vom Putzeimer (flach)"""
    x, y = z.x, z.y; d = z.b; pts = []
    for i in range(10):
        a = i / 10 * 6.283; rr = r * float(rng.uniform(0.65, 1.1)); pts.append((x + rr * 1.3 * math.cos(a), y + rr * 0.6 * math.sin(a)))
    d.polygon(pts, fill=(52, 62, 72, 70)); d.line(pts[5:9], fill=(214, 228, 238, 110)); d.point((x - 2, y - 1), fill=(230, 240, 246, 150))


@ding("deckel")
def deckel(z, rng, art="rund"):
    """Kanaldeckel aus Gusseisen (flach)"""
    x, y = z.x, z.y; d = z.b
    if art == "klein":
        d.ellipse([x - 4, y - 3, x + 4, y + 3], fill=G.EISEN2, outline=INK); d.line([(x - 2, y), (x + 2, y)], fill=G.EISEN0)
    elif art == "gitter":
        d.rectangle([x - 9, y - 4, x + 9, y + 4], fill=G.EISEN3, outline=INK)
        for k in range(-7, 8, 2): d.line([(x + k, y - 3), (x + k, y + 3)], fill=G.EISEN1)
    elif art == "eckig":
        d.rectangle([x - 8, y - 6, x + 8, y + 6], fill=G.EISEN2, outline=INK)
        for k in range(-6, 7, 3): d.line([(x + k, y - 4), (x + k, y + 4)], fill=G.EISEN1)
        d.line([(x - 7, y - 5), (x + 7, y - 5)], fill=G.EISEN0)
    else:
        d.ellipse([x - 8, y - 6, x + 8, y + 6], fill=G.EISEN2, outline=INK); d.ellipse([x - 5, y - 4, x + 5, y + 4], outline=G.EISEN1)
        d.line([(x - 4, y), (x + 4, y)], fill=G.EISEN1); d.line([(x, y - 3), (x, y + 3)], fill=G.EISEN1); d.arc([x - 7, y - 5, x + 7, y + 5], 180, 290, fill=G.EISEN0)


@ding("blueten")
def blueten(z, rng, r=12):
    """Abgefallene Blüten der Bougainvillea (flach)"""
    x, y = z.x, z.y; d = z.b
    for _ in range(int(r) + 4):
        a = float(rng.uniform(0, 6.283)); rr = float(rng.uniform(0, r))
        d.point((x + rr * math.cos(a), y + rr * 0.7 * math.sin(a)), fill=_w(rng, [C.BOUG[0], C.BOUG[1], C.BOUG[1], (255, 236, 246)]))


NAMEN = sorted(FN)


# ---------------------------------------------------------------- die Kellertür des Clubs
def club(base, top, x, y, breite=64):
    """Eingang zum Keller-Club: in die Wand gebrochener Rundbogen, Stufen hinunter ins Dunkel, eisenbeschlagener Türflügel offen an der Wand,
    Leuchtkasten mit Kugel darüber (bei Tag aus), Plakate links, roter Läufer vor der Schwelle (flach). (x, y) = Mitte der Schwelle, Bodenlinie."""
    z = K.Z((70, 70, 70, 40)); d = z.b; cx, cy = z.x, z.y; b = breite // 2
    st = C.STEIN
    # Gewände aus Sandstein mit Rundbogen
    d.rectangle([cx - b, cy - 36, cx + b, cy], fill=st[1], outline=INK)
    d.pieslice([cx - b, cy - 52, cx + b, cy - 20], 180, 360, fill=st[1], outline=INK); d.rectangle([cx - b + 1, cy - 36, cx + b - 1, cy - 30], fill=st[1])
    for k in range(-b + 6, b - 3, 8): d.line([(cx + k, cy - 50 + abs(k) // 3), (cx + k, cy - 44 + abs(k) // 3)], fill=st[3])           # Keilsteine
    d.line([(cx - b + 1, cy - 24), (cx - b + 5, cy - 24)], fill=st[3]); d.line([(cx + b - 5, cy - 12), (cx + b - 1, cy - 12)], fill=st[3]); d.line([(cx - b + 1, cy - 1), (cx - b + 1, cy - 35)], fill=st[0])
    # Öffnung: dunkel, Stufen hinunter, unten ein Schimmer
    d.rectangle([cx - b + 7, cy - 30, cx + b - 7, cy], fill=(26, 20, 28)); d.pieslice([cx - b + 7, cy - 44, cx + b - 7, cy - 16], 180, 360, fill=(26, 20, 28))
    for i in range(5):
        yy = cy - 2 - i * 5; ein = i * 2; c = (150 - i * 22, 132 - i * 20, 110 - i * 16)
        d.rectangle([cx - b + 8 + ein, yy - 2, cx + b - 8 - ein, yy], fill=c); d.line([(cx - b + 8 + ein, yy + 1), (cx + b - 8 - ein, yy + 1)], fill=K.dunkel(c, .6))
    d.rectangle([cx - 5, cy - 31, cx + 5, cy - 28], fill=(120, 40, 110)); d.rectangle([cx - 3, cy - 30, cx + 3, cy - 29], fill=(214, 80, 170))                       # Licht von unten
    # Türflügel, nach links offen an der Wand
    d.rectangle([cx - b - 22, cy - 38, cx - b - 2, cy], fill=C.DUNKELHOLZ[1], outline=INK)
    for k in (cx - b - 16, cx - b - 9): d.line([(k, cy - 37), (k, cy - 1)], fill=C.DUNKELHOLZ[2])
    for yy in (cy - 31, cy - 19, cy - 7):
        d.line([(cx - b - 21, yy), (cx - b - 3, yy)], fill=C.EISEN)
        for k in range(cx - b - 19, cx - b - 3, 5): d.point((k, yy - 1), fill=G.EISEN0)
    d.ellipse([cx - b - 20, cy - 24, cx - b - 16, cy - 20], outline=G.MESSING1)                                                                                         # Türring
    # Plakate rechts, Kabel, Lüftung
    z.x, z.y = cx + b + 20, cy; plakate(z, K.N.rnd(7), n=3); z.x, z.y = cx, cy
    d.rectangle([cx + b + 4, cy - 12, cx + b + 14, cy - 5], fill=G.STAHL2, outline=INK)
    for k in range(cx + b + 6, cx + b + 14, 2): d.line([(k, cy - 11), (k, cy - 6)], fill=G.EISEN2)
    # roter Läufer (flach) und zwei Messingpfosten mit Kordel an der Wand
    d.polygon([(cx - 12, cy + 1), (cx + 12, cy + 1), (cx + 14, cy + 22), (cx - 14, cy + 22)], fill=C.WEINROT[1], outline=C.WEINROT[2]); d.line([(cx - 11, cy + 3), (cx - 12, cy + 20)], fill=C.MESSING[1]); d.line([(cx + 11, cy + 3), (cx + 12, cy + 20)], fill=C.MESSING[1])
    for dx in (-b - 2, b + 2):
        d.line([(cx + dx, cy - 12), (cx + dx, cy + 2)], fill=C.MESSING[1]); d.line([(cx + dx + 1, cy - 12), (cx + dx + 1, cy + 2)], fill=C.MESSING[2]); d.ellipse([cx + dx - 2, cy - 15, cx + dx + 3, cy - 11], fill=C.MESSING[0], outline=INK)
        d.ellipse([cx + dx - 3, cy, cx + dx + 4, cy + 3], fill=C.MESSING[2], outline=INK)
    # Leuchtkasten über dem Bogen (top: man geht darunter durch): dunkel bei Tag, Kugel als Zeichen
    t = z.t
    t.rectangle([cx - 22, cy - 68, cx + 22, cy - 54], fill=C.NACHT[1], outline=INK); t.rectangle([cx - 20, cy - 66, cx + 20, cy - 56], outline=(200, 80, 160))
    t.ellipse([cx - 5, cy - 66, cx + 5, cy - 56], fill=(180, 186, 200), outline=INK)
    for k in range(-3, 4, 3): t.line([(cx + k, cy - 65), (cx + k, cy - 57)], fill=(110, 116, 130))
    t.line([(cx - 4, cy - 61), (cx + 4, cy - 61)], fill=(110, 116, 130)); t.point((cx - 2, cy - 64), fill=(255, 255, 255))
    for dx in (-14, 14): t.polygon([(cx + dx, cy - 64), (cx + dx + 2, cy - 61), (cx + dx, cy - 58), (cx + dx - 2, cy - 61)], fill=(236, 110, 190))
    t.line([(cx - 16, cy - 54), (cx - 16, cy - 50)], fill=G.EISEN3); t.line([(cx + 16, cy - 54), (cx + 16, cy - 50)], fill=G.EISEN3)
    bb, tt, ss = z.fertig()
    if bb: K.einsetzen(base, bb[0], x + bb[1], y + bb[2])
    if tt: K.einsetzen(top, tt[0], x + tt[1], y + tt[2])


def felsbar(base, top, x, y, breite=120):
    """Tresen der Bar am Fels: Holztheke mit Flaschen und Gläsern, dahinter Regal, darüber ein Dach aus Palmwedeln (top). (x, y) = linkes Ende der
    Vorderkante der Theke; die Theke ist 14 Pixel tief und steht auf festem Grund."""
    z = K.Z((30, 60, breite + 40, 30)); d = z.b; cx, cy = z.x, z.y; b = int(breite)
    z.s.polygon([(cx, cy), (cx + b, cy), (cx + b + 8, cy + 6), (cx + 8, cy + 6)], fill=255)
    d.rectangle([cx, cy - 30, cx + b, cy - 14], fill=C.DUNKELHOLZ[2], outline=INK)                                             # Rückwand mit Regal
    for yy in (cy - 25, cy - 19): d.line([(cx + 2, yy), (cx + b - 2, yy)], fill=C.HOLZ[1])
    rng = K.N.rnd(87)
    for k in range(cx + 4, cx + b - 3, 4):
        c = _w(rng, [(60, 120, 80), (200, 160, 60), (170, 60, 50), (220, 226, 230), (60, 100, 160), (230, 130, 50)]); yy = _w(rng, [cy - 25, cy - 19])
        d.line([(k, yy - 4), (k, yy - 1)], fill=c); d.point((k, yy - 5), fill=K.hell(c, 50))
    d.rectangle([cx, cy - 14, cx + b, cy - 9], fill=C.HOLZ[0], outline=INK); d.line([(cx + 1, cy - 13), (cx + b - 1, cy - 13)], fill=K.hell(C.HOLZ[0], 24))     # Thekenplatte
    d.rectangle([cx, cy - 9, cx + b, cy], fill=C.HOLZ[1], outline=INK)
    for k in range(cx + 6, cx + b, 9): d.line([(k, cy - 8), (k, cy - 1)], fill=C.HOLZ[2])
    for k in range(cx + 8, cx + b - 6, 13):                                                                                    # Gläser, Schale mit Zitronen
        d.rectangle([k, cy - 17, k + 2, cy - 14], fill=(206, 230, 240), outline=(120, 150, 170)); d.point((k + 1, cy - 16), fill=_w(rng, [(240, 160, 60), (230, 80, 100), (150, 210, 120)]))
    d.ellipse([cx + b - 20, cy - 18, cx + b - 10, cy - 13], fill=(240, 236, 226), outline=INK); d.point((cx + b - 17, cy - 17), fill=G.ZITRONE); d.point((cx + b - 14, cy - 17), fill=(150, 200, 90)); d.point((cx + b - 15, cy - 16), fill=G.ZITRONE)
    t = z.t                                                                                                                     # Palmdach auf vier Pfosten
    for k in (cx + 2, cx + b - 2): d.line([(k, cy - 44), (k, cy - 30)], fill=C.HOLZ[2])
    t.polygon([(cx - 8, cy - 36), (cx + b + 8, cy - 36), (cx + b + 2, cy - 52), (cx - 2, cy - 52)], fill=G.HALM1, outline=INK)
    for k in range(cx - 6, cx + b + 8, 5):
        t.line([(k, cy - 37), (k + 2, cy - 51)], fill=G.HALM2); t.line([(k + 2, cy - 37), (k + 3, cy - 46)], fill=G.HALM0)
    for k in range(cx - 8, cx + b + 8, 4): t.line([(k, cy - 36), (k + int(rng.integers(-1, 2)), cy - 32 + int(rng.integers(0, 3)))], fill=G.HALM2)
    bb, tt, ss = z.fertig()
    if ss: K._schatten(base, ss, x, y, True)
    if bb: K.einsetzen(base, bb[0], x + bb[1], y + bb[2])
    if tt: K.einsetzen(top, tt[0], x + tt[1], y + tt[2])


def demo(datei, zoom=4):
    """Musterbogen: jedes Ding in drei Varianten auf Putz, dazu Clubtür und Felsbar"""
    n = len(NAMEN); W, H = 720, 96 * ((n + 5) // 6) + 150
    base = Image.new("RGBA", (W, H), C.ALTWEISS[1] + (255,)); top = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    from PIL import ImageDraw
    d = ImageDraw.Draw(base)
    for i, name in enumerate(NAMEN):
        x0, y0 = (i % 6) * 120, (i // 6) * 96
        d.rectangle([x0, y0 + 64, x0 + 119, y0 + 95], fill=(170, 156, 134)); d.text((x0 + 3, y0 + 2), name, fill=(60, 60, 60))
        for k in range(3): setze(base, top, x0 + 22 + k * 38, y0 + 66, name, seed=k)
    y0 = 96 * ((n + 5) // 6)
    d.rectangle([0, y0 + 100, W, H], fill=(170, 156, 134))
    club(base, top, 120, y0 + 100); felsbar(base, top, 300, y0 + 110)
    base.alpha_composite(top)
    base.resize((W * zoom, H * zoom), Image.NEAREST).save(datei)


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "demo": demo(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 4)
    else: print(__doc__)
