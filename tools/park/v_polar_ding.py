"""Polarwelt, Teil „Dinge“ (gehört zu v_polar.py): Möbel, Geräte und Schmuck des Holzdorfs im Schnee. Jedes Ding wird einmal auf ein kleines Blatt gezeichnet
(base, top, Schatten) und mit dem Fuß auf (x, y) gesetzt: gleicher Aufruf, gleiches Bild. Keine Schrift, keine Marken, menschenleer.

    setze(base, top, name, x, y, seed=0, **wahl)      Bildpixel       DINGE = {name: (Funktion, links, oben, rechts, unten)}
    kette(base, top, a, b, sack, seed)                Lichterkette von a nach b (top)        rauch(top, x, y, seed)     Rauchfahne (top)"""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import k_boden as KB, k_wald as KW, v_polar_eis as E
from k_grund import _l

N, INK, SCHNEE, EIS, WARM = KB.N, (30, 30, 40), E.SCHNEE, E.EIS, E.WARM
H1, H2, H3, H4 = (188, 142, 92), (152, 108, 66), (118, 80, 48), (84, 56, 36)      # Holz hell … dunkel
ROT, ROT2, EISEN, EISEN1, EISEN2 = (196, 62, 48), (148, 42, 36), (74, 82, 94), (120, 130, 142), (46, 52, 62)
WEISS = (255, 255, 255)
DINGE = {}


def ding(name, l, o, r, u):
    def f(fn): DINGE[name] = (fn, l, o, r, u); return fn
    return f


class B:
    """Blatt: b zeichnet nach base, t nach top, s = Schatten; Koordinaten ab dem Fuß (0, 0)"""
    def __init__(s, l, o, r, u):
        s.l, s.o = l, o; s.base, s.top, s.sh = (Image.new("RGBA", (l + r, o + u), (0, 0, 0, 0)) for _ in range(3)); s.d = {k: ImageDraw.Draw(im) for k, im in (("b", s.base), ("t", s.top), ("s", s.sh))}
    def _p(s, p): return [(int(round(x)) + s.l, int(round(y)) + s.o) for x, y in p]
    def poly(s, p, f, e="b", rand=INK): s.d[e].polygon(s._p(p), fill=f, outline=rand)
    def linie(s, p, f, w=1, e="b"): s.d[e].line(s._p(p), fill=f, width=w)
    def recht(s, x0, y0, x1, y1, f, e="b", rand=INK): s.d[e].rectangle([*s._p([(x0, y0)])[0], *s._p([(x1, y1)])[0]], fill=f, outline=rand)
    def oval(s, x0, y0, x1, y1, f, e="b", rand=INK): s.d[e].ellipse([*s._p([(x0, y0)])[0], *s._p([(x1, y1)])[0]], fill=f, outline=rand)
    def punkt(s, x, y, f, e="b"): s.d[e].point(s._p([(x, y)]), fill=f)
    def schatten(s, p): s.d["s"].polygon(s._p(p), fill=(0, 0, 0, 255))
    def schattenoval(s, x0, y0, x1, y1): s.d["s"].ellipse([*s._p([(x0, y0)])[0], *s._p([(x1, y1)])[0]], fill=(0, 0, 0, 255))


@functools.lru_cache(3000)
def _blatt(name, seed, wahl):
    fn, l, o, r, u = DINGE[name]; b = B(l, o, r, u); fn(b, N.rnd(seed * 7919 + len(name) * 131 + 11), **dict(wahl)); return b


def setze(base, top, name, x, y, seed=0, ebene=None, **wahl):
    b = _blatt(name, int(seed), tuple(sorted(wahl.items()))); x, y = int(round(x)) - b.l, int(round(y)) - b.o; m = np.asarray(b.sh)[..., 3] > 0
    if m.any(): E.dunkel(base, m, x, y)
    KW._rand(top if ebene == "top" else base, b.base, x, y); KW._rand(top, b.top, x, y)


def _haube(b, x0, x1, y, dick, e="b", s=1):
    """Schneehaube auf einer waagerechten Kante"""
    n = max(2, int((x1 - x0) / 7)); oben = [(x0 + (x1 - x0) * i / n, y - dick * (.6 + .4 * float(N.hash2(np.array([i + s]), np.array([s]), 7)[0])) * (1 if 0 < i < n else .5)) for i in range(n + 1)]
    unten = [(x1 - (x1 - x0) * i / n, y + 1 + (2 if (i + s) % 3 == 0 else 0)) for i in range(n + 1)]; b.poly(oben + unten, WEISS, e, SCHNEE[4]); b.linie([(x0 + 2, y), (x1 - 2, y)], SCHNEE[2], 1, e)


def _flamme(b, x, y, g, rng, e="b"):
    for f, k in ((WARM[3], 1.0), ((250, 140, 50), .78), (WARM[2], .56), (WARM[0], .3)):
        p = [(x - g * .62 * k, y)]
        for i in range(5): p.append((x + g * k * (-.5 + .25 * i), y - g * k * (1.5 if i % 2 == 0 else .85) * (.75 + .5 * rng.random())))
        b.poly(p + [(x + g * .62 * k, y), (x, y + g * .28 * k)], f, e, None)


@ding("feuerschale", 34, 52, 40, 24)
def _feuerschale(b, rng):
    b.schattenoval(-14, -6, 28, 14)
    for w in range(0, 360, 30): x, y = 17 * math.cos(math.radians(w)), 9 * math.sin(math.radians(w)) + 4; b.oval(x - 4, y - 3, x + 4, y + 3, ((168, 172, 178), (142, 148, 156), (190, 192, 194))[int(w / 30) % 3])
    for x in (-9, 0, 9): b.linie([(x, -3), (x * 1.3, 5)], EISEN2, 3)
    b.poly([(-16, -12), (16, -12), (9, 0), (-9, 0)], EISEN); b.oval(-16, -18, 16, -6, EISEN2); b.oval(-13, -16, 13, -8, (120, 50, 30), rand=None); b.linie([(-15, -11), (-8, -1)], EISEN1)
    for x in (-6, 2, 7): b.linie([(x - 4, -10), (x + 4, -15)], H4, 3)
    _flamme(b, 0, -10, 15, rng)
    for _ in range(4): b.punkt(-10 + 20 * rng.random(), -34 - 12 * rng.random(), WARM[2])


@ding("grossfeuer", 60, 84, 66, 40)
def _grossfeuer(b, rng):
    b.schattenoval(-26, -10, 48, 24)
    for w in range(0, 360, 24): x, y = 30 * math.cos(math.radians(w)), 16 * math.sin(math.radians(w)) + 5; b.oval(x - 6, y - 5, x + 6, y + 4, ((168, 172, 178), (142, 148, 156), (196, 198, 200))[int(w / 24) % 3]); b.linie([(x - 3, y - 4), (x + 2, y - 4)], WEISS)
    b.poly([(-27, -18), (27, -18), (15, 4), (-15, 4)], EISEN); b.oval(-27, -28, 27, -9, EISEN2); b.oval(-23, -26, 23, -12, (130, 52, 30), rand=None); b.linie([(-25, -16), (-14, 2)], EISEN1, 2); b.linie([(-20, -8), (20, -8)], (100, 110, 122))
    for x in (-14, -4, 6, 14): b.linie([(x - 7, -15), (x + 7, -23)], H4, 5); b.linie([(x - 6, -16), (x + 6, -24)], H2, 1)
    _flamme(b, 0, -17, 26, rng)
    for _ in range(8): b.punkt(-18 + 36 * rng.random(), -54 - 24 * rng.random(), WARM[1])


@ding("laterne", 26, 82, 40, 14)
def _laterne(b, rng, seite=1):
    b.schatten([(0, -2), (2, 2), (34, 12), (34, 9)]); b.oval(-6, -4, 6, 4, SCHNEE[1], rand=SCHNEE[4]); b.recht(-2, -8, 2, 0, H3)
    b.recht(-2, -70, 2, -6, H2, "t"); b.linie([(-1, -69), (-1, -7)], H1, 1, "t"); s = seite; b.linie([(0, -62), (15 * s, -62)], H3, 4, "t"); b.linie([(0, -50), (10 * s, -61)], H4, 2, "t"); b.linie([(15 * s, -62), (15 * s, -56)], INK, 1, "t")
    x = 15 * s; b.poly([(x - 6, -53), (x, -58), (x + 6, -53)], EISEN2, "t"); b.recht(x - 5, -53, x + 5, -40, WARM[1], "t"); b.recht(x - 2, -51, x + 2, -42, WARM[0], "t", None); b.linie([(x, -53), (x, -40)], EISEN2, 1, "t"); b.recht(x - 6, -40, x + 6, -38, EISEN2, "t")
    b.poly([(-5, -69), (0, -75), (5, -69)], WEISS, "t", SCHNEE[4]); b.linie([(x - 5, -56), (x + 4, -56)], WEISS, 2, "t"); b.linie([(4 * s, -64), (13 * s, -64)], WEISS, 2, "t")


@ding("eislaterne", 14, 24, 18, 8)
def _eislaterne(b, rng):
    b.schattenoval(-4, -4, 14, 6); b.poly([(-8, 2), (-7, -13), (7, -13), (8, 2), (0, 5)], EIS[2], rand=EIS[5]); b.poly([(-4, 0), (-4, -10), (4, -10), (4, 0)], WARM[1], rand=None); b.recht(-1, -8, 1, -2, WARM[0], rand=None); b.linie([(-6, -11), (-6, 0)], WEISS); b.oval(-7, -16, 7, -10, EIS[1], rand=EIS[4]); b.oval(-3, -15, 3, -12, WARM[0], rand=None)


@ding("holzstapel", 46, 42, 50, 10)
def _holzstapel(b, rng, breit=56, reihen=3):
    w = breit // 2; b.schatten([(w, -22), (w + 10, -14), (w + 10, 6), (-w + 6, 6), (-w, 2)]); b.recht(-w, -reihen * 8 - 2, w, 2, H4)
    for r in range(reihen):
        for i in range(int(breit / 8.5)):
            x = -w + 5 + i * 8.5 + (r % 2) * 3; y = -4 - r * 8; q = 3.5 + rng.random()
            if x + q > w: continue
            b.oval(x - q, y - q, x + q, y + q, (214, 172, 118) if rng.random() < .7 else (190, 146, 96), rand=H4); b.punkt(x, y, H3); b.punkt(x - 1, y - 1, (236, 204, 156))
    for x in (-w, w): b.recht(x - 2, -reihen * 8 - 7, x + 1, 3, H3)
    _haube(b, -w - 2, w + 2, -reihen * 8 - 2, 7, s=int(rng.integers(0, 9)))


@ding("schlitten", 34, 26, 38, 14)
def _schlitten(b, rng, last=True):
    b.schatten([(-24, 4), (28, 4), (32, 12), (-18, 12)])
    for y in (6, -6): b.linie([(-26, y - 6), (-22, y), (24, y), (29, y - 4)], H4, 3); b.linie([(-22, y - 1), (24, y - 1)], H1, 1)
    for x in range(-18, 24, 7): b.recht(x, -9, x + 4, 5, H2, rand=H4)
    if last: b.recht(-14, -18, 4, 0, (72, 104, 140)); b.recht(-14, -18, 4, -13, (108, 142, 176)); b.linie([(-9, -18), (-9, 0)], H1, 2); b.oval(6, -15, 20, 0, (196, 152, 96)); b.linie([(8, -8), (18, -8)], H3); b.linie([(-13, -19), (2, -19)], WEISS, 2)
    b.linie([(-26, 0), (-33, 4)], (170, 60, 50), 1)


@ding("ski", 22, 54, 26, 8)
def _ski(b, rng, paare=2):
    F = [(200, 60, 50), (50, 110, 170), (236, 184, 60), (60, 140, 100)]; o = int(rng.integers(0, 4))
    b.schatten([(-12, -2), (14, -2), (18, 5), (-8, 5)]); b.recht(-16, -24, 16, -21, H3); b.recht(-16, -6, 16, -3, H3)
    for i in range(paare):
        for j in (0, 5):
            x = -13 + i * 14 + j; f = F[(o + i) % 4]; b.linie([(x, 1), (x + 1, -40)], f, 3); b.linie([(x + 1, -40), (x + 1, -46)], f, 2); b.linie([(x - 1, 0), (x, -39)], tuple(min(255, c + 50) for c in f)); b.recht(x - 1, -22, x + 2, -17, INK, rand=None)
    b.linie([(-17, 2), (-15, -34)], EISEN1); b.linie([(15, 2), (14, -34)], EISEN1); b.oval(-19, -3, -14, 0, EISEN2); b.oval(13, -3, 18, 0, EISEN2)


@ding("fass", 16, 30, 24, 10)
def _fass(b, rng, farbe=None):
    f = [(140, 92, 54), (140, 92, 54), (60, 96, 132), (190, 70, 48)][int(rng.integers(0, 4))]; b.schattenoval(-4, -8, 20, 7); b.recht(-9, -20, 9, 0, f); b.oval(-9, -4, 9, 5, f); b.recht(-8, -5, 8, 0, f, rand=None); b.linie([(-7, -19), (-7, 2)], tuple(min(255, c + 45) for c in f), 2); b.linie([(7, -19), (7, 2)], tuple(int(c * .7) for c in f), 2)
    for y in (-15, -4): b.linie([(-9, y), (9, y)], EISEN2)
    b.oval(-9, -26, 9, -15, WEISS, rand=SCHNEE[4]); b.oval(-5, -24, 5, -19, SCHNEE[1], rand=None)


@ding("kisten", 32, 44, 38, 10)
def _kisten(b, rng):
    b.schatten([(20, -24), (31, -16), (31, 6), (-10, 6), (-18, 2)])
    for x, y, w, h, f in ((-20, 0, 21, 17, H2), (2, 0, 19, 15, H1), (-15, -17, 18, 14, (92, 120, 96))):
        b.recht(x, y - h, x + w, y, f); b.recht(x + 1, y - h - 5, x + w + 1, y - h, tuple(min(255, c + 28) for c in f)); b.linie([(x + 2, y - 2), (x + w - 2, y - h + 2)], tuple(int(c * .72) for c in f), 2); b.recht(x + 2, y - h + 2, x + w - 2, y - 2, None, rand=tuple(int(c * .72) for c in f))
    _haube(b, 3, 22, -20, 5, s=2); _haube(b, -15, 4, -36, 6, s=4)


@ding("schneemann", 22, 56, 30, 10)
def _schneemann(b, rng):
    b.schattenoval(-8, -8, 26, 8); b.oval(-14, -20, 14, 5, WEISS, rand=SCHNEE[4]); b.oval(-10, -35, 10, -15, WEISS, rand=SCHNEE[4]); b.oval(-7, -47, 7, -32, WEISS, rand=SCHNEE[4])
    for x0, y0, x1, y1 in ((2, -14, 12, 3), (1, -30, 8, -17)): b.oval(x0, y0, x1, y1, SCHNEE[2], rand=None)
    f = [(196, 58, 48), (46, 104, 160), (220, 160, 50)][int(rng.integers(0, 3))]; b.recht(-8, -35, 8, -31, f); b.recht(3, -33, 7, -22, f); b.recht(-8, -48, 8, -46, INK); b.recht(-5, -55, 5, -47, INK); b.linie([(-5, -49), (5, -49)], f)
    b.punkt(-3, -41, INK); b.punkt(3, -41, INK); b.linie([(0, -39), (5, -37)], (236, 130, 40), 2)
    for y in (-28, -24, -10): b.punkt(0, y, INK); b.punkt(1, y, INK)
    b.linie([(-9, -28), (-19, -36)], H4, 2); b.linie([(9, -28), (18, -33)], H4, 2)


FELL = [((238, 232, 222), (206, 198, 186)), ((176, 150, 120), (138, 112, 86)), ((150, 156, 166), (116, 122, 134))]


@ding("bank", 34, 28, 38, 12)
def _bank(b, rng, laenge=44, lehne=True):
    w = laenge // 2; b.schatten([(-w + 4, 2), (w + 2, 2), (w + 9, 9), (-w + 12, 9)])
    if lehne: b.recht(-w, -19, w, -15, H2); b.recht(-w, -13, w, -10, H3); [b.recht(x - 1, -20, x + 2, -4, H4) for x in (-w + 3, w - 4)]
    b.recht(-w, -8, w, -2, H1); b.linie([(-w + 1, -5), (w - 1, -5)], H2); b.recht(-w, -2, w, 0, H3)
    for x in (-w + 3, w - 5): b.recht(x, 0, x + 3, 4, H4)
    f, g = FELL[int(rng.integers(0, 3))]; x = -w + 6 + int(rng.integers(0, 8)); b.poly([(x, -9), (x + 17, -9), (x + 18, -3), (x + 16, 1), (x + 12, -1), (x + 8, 2), (x + 3, 0), (x - 1, 1)], f, rand=g); [b.linie([(x + 2 + i * 4, -7), (x + 3 + i * 4, -3)], g) for i in range(4)]


@ding("tisch", 36, 34, 40, 24)
def _tisch(b, rng):
    b.schattenoval(-20, -8, 30, 20)
    for i, (x, y) in enumerate(((-22, 0), (22, 1), (0, 15), (1, -15))):
        if i == 3 and rng.random() < .4: continue
        f, g = FELL[int(rng.integers(0, 3))]; b.oval(x - 8, y - 2, x + 8, y + 7, H3); b.oval(x - 8, y - 6, x + 8, y + 3, H1); b.oval(x - 7, y - 6, x + 7, y + 2, f, rand=g); b.linie([(x - 3, y - 3), (x + 2, y - 4)], g)
        if i == 3: _tischplatte(b, rng); return _tassen(b, rng)
        if i == 2: _tischplatte(b, rng); b.oval(x - 8, y - 6, x + 8, y + 3, H1); b.oval(x - 7, y - 6, x + 7, y + 2, f, rand=g)
    _tassen(b, rng)


def _tischplatte(b, rng): b.recht(-3, -4, 3, 8, H4); b.oval(-16, -13, 16, 6, H3); b.oval(-16, -16, 16, 3, H1); b.oval(-12, -13, 12, 0, None, rand=H2); b.oval(-6, -10, 6, -3, None, rand=H2)


def _tassen(b, rng):
    for x, y in ((-8, -7), (7, -9), (3, -2)): b.oval(x - 2, y - 2, x + 2, y + 1, (190, 60, 50) if rng.random() < .5 else (240, 240, 236)); b.punkt(x, y - 1, (110, 66, 40)); b.linie([(x, y - 4), (x + 1, y - 7)], (250, 250, 252, 170))
    b.recht(-2, -12, 1, -7, WARM[1], rand=EISEN2)


@ding("stand", 62, 96, 66, 16)
def _stand(b, rng, ware="wolle"):
    b.schatten([(-40, -4), (40, -4), (54, 10), (-26, 12)]); w = 38
    b.recht(-w, -28, w, 2, H2)
    for x in range(-w + 7, w, 8): b.linie([(x, -27), (x, 1)], H3)
    b.recht(-w - 2, -32, w + 2, -27, H1); b.recht(-w, -60, w, -32, (58, 42, 34))
    F = [(196, 62, 52), (240, 236, 226), (54, 104, 156), (232, 178, 70), (70, 140, 104), (150, 90, 150)]
    for i in range(9):
        x = -w + 5 + i * 8.2; f = F[int(rng.integers(0, 6))]
        if ware == "wolle": b.poly([(x - 1, -56), (x + 5, -56), (x + 7, -49), (x + 5, -44), (x - 1, -44), (x - 3, -49)], f); b.linie([(x, -51), (x + 4, -51)], F[1 if f != F[1] else 0]); b.oval(x - 2, -38, x + 5, -32, F[int(rng.integers(0, 6))])
        else: b.recht(x - 2, -46, x + 4, -33, (222, 160, 90) if i % 2 else (180, 70, 50)); b.oval(x - 2, -54, x + 4, -47, WARM[1])
    for x in (-w, w): b.recht(x - 2, -64, x + 1, 2, H3)
    b.poly([(-w - 9, -56), (w + 9, -56), (w + 4, -84), (-w - 4, -84)], WEISS, "t", SCHNEE[5]); b.poly([(-w - 9, -56), (w + 9, -56), (w + 7, -67), (-w - 7, -67)], SCHNEE[1], "t", None); b.linie([(-w - 4, -84), (w + 4, -84)], WEISS, 2, "t"); b.linie([(-w - 9, -56), (w + 9, -56)], H3, 4, "t")
    for i in range(12): x = -w - 6 + i * 8; b.oval(x - 1, -54, x + 2, -51, WARM[1] if i % 2 else WARM[0], "t", None); b.linie([(x + 4, -54), (x + 4, -54 + 2 + int(4 * rng.random()))], EIS[1], 1, "t")


@ding("iglu", 58, 60, 74, 20)
def _iglu(b, rng, R=40):
    b.schattenoval(-R + 14, -R // 2, R + 26, 16); b.d["b"].pieslice([*b._p([(-R, -R - 4)])[0], *b._p([(R, R * .8)])[0]], 180, 360, fill=SCHNEE[1], outline=SCHNEE[5]); b.d["b"].pieslice([*b._p([(-R, -R * .42 + 3)])[0], *b._p([(R, R * .42)])[0]], 0, 180, fill=SCHNEE[1], outline=SCHNEE[5])
    b.d["b"].chord([*b._p([(-R + 2, -R - 2)])[0], *b._p([(R - 12, 4)])[0]], 150, 320, fill=WEISS)
    for j, y in enumerate((-30, -21, -12, -3)):
        q = R * math.sqrt(max(0, 1 - ((y + 2) / (R + 2)) ** 2)) - 2; b.linie([(-q, y), (q, y)], SCHNEE[3])
        for i in range(-4, 5):
            x = i * 11 + (j % 2) * 5
            if abs(x) < q - 2: b.linie([(x, y), (x, y + 9)], SCHNEE[3])
    b.poly([(-14, 13), (-14, -4), (-9, -13), (9, -13), (14, -4), (14, 13)], SCHNEE[2], rand=SCHNEE[5]); b.poly([(-9, 13), (-9, -2), (-5, -8), (5, -8), (9, -2), (9, 13)], (24, 40, 62)); b.poly([(-6, 13), (-6, 3), (0, -2), (6, 3), (6, 13)], WARM[2], rand=None)


@ding("zelt", 60, 54, 76, 24)
def _zelt(b, rng, farbe=0):
    f = [(236, 122, 48), (214, 66, 48), (240, 190, 58)][farbe % 3]; g, g2, h = tuple(int(c * .80) for c in f), tuple(int(c * .60) for c in f), tuple(min(255, c + 36) for c in f); R = 38; b.schatten([(0, -30), (R + 26, -4), (R + 20, 14), (-R + 10, 14)])
    kuppel = lambda r, h_, y0: [(r * math.cos(math.pi * i / 14), y0 - h_ * math.sin(math.pi * i / 14)) for i in range(15)]
    b.poly([(-R, 6), *reversed(kuppel(R, 44, 6)), (R, 6), (R - 7, 14), (0, 17), (-R + 7, 14)], f); b.poly([(6, -38), *[p for p in reversed(kuppel(R, 44, 6)) if p[0] > 6], (R, 6), (R - 7, 14), (14, 16)], g, rand=None); b.poly([(-R + 2, 6), *[p for p in reversed(kuppel(R - 2, 42, 6)) if p[0] < -14], (-20, 14), (-R + 7, 13)], h, rand=None)
    b.linie([(-22, 15), (-14, -16), (0, -38), (16, -14), (24, 14)], INK); b.linie(list(reversed(kuppel(R, 44, 6))), INK); b.linie([(-R, 6), (-R + 7, 14), (0, 17), (R - 7, 14), (R, 6)], INK)
    b.poly([(-11, 16), (-8, -3), (0, -11), (8, -3), (11, 16)], g2); b.poly([(-11, 16), (-8, -3), (0, -11), (-2, 4), (-4, 16)], h); b.linie([(0, -11), (-3, 15)], INK); b.poly([(-16, -33), (-6, -39), (6, -39), (14, -34), (8, -31), (2, -33), (-6, -30)], WEISS, rand=SCHNEE[4])
    for x, y in ((-R - 13, 13), (R + 13, 13), (-R - 8, -12), (R + 9, -12)): b.linie([(x * .72, -8), (x, y)], (150, 160, 176)); b.recht(x - 1, y - 2, x + 1, y + 1, INK, rand=None)


@ding("mast", 34, 128, 40, 14)
def _mast(b, rng, farbe=0):
    b.schatten([(0, -2), (2, 2), (38, 13), (38, 9)]); b.oval(-9, -5, 9, 6, SCHNEE[1], rand=SCHNEE[4]); b.recht(-3, -116, 3, 0, H2, "t"); b.linie([(-2, -115), (-2, -1)], H1, 1, "t"); f = [(196, 62, 48), (56, 106, 158), (66, 140, 110)][farbe % 3]
    for y in range(-104, -4, 22): b.recht(-3, y, 3, y + 5, f, "t")
    b.poly([(4, -104), (22, -104), (22, -70), (13, -62), (4, -70)], f, "t"); b.linie([(3, -105), (24, -105)], H3, 3, "t"); b.poly([(13, -98), (15, -90), (20, -87), (15, -84), (13, -76), (11, -84), (6, -87), (11, -90)], (250, 244, 226), "t", None); b.poly([(-6, -115), (0, -124), (6, -115)], WEISS, "t", SCHNEE[4]); b.recht(-6, -112, 6, -108, WARM[1], "t")


@ding("pfahl", 12, 56, 26, 10)
def _pfahl(b, rng): b.schatten([(0, -2), (2, 2), (22, 9), (22, 7)]); b.oval(-5, -3, 5, 4, SCHNEE[1], rand=SCHNEE[4]); b.recht(-2, -46, 2, 0, H3, "t"); b.linie([(-1, -45), (-1, -2)], H1, 1, "t"); b.poly([(-4, -45), (0, -51), (4, -45)], WEISS, "t", SCHNEE[4]); b.recht(-2, -40, 2, -38, ROT, "t", None)


@ding("leuchterkranz", 70, 60, 70, 60)
def _leuchterkranz(b, rng):
    """hängt über der Platzmitte (top): Eisenring mit Lampen und Eiszapfen"""
    e = "t"; [b.linie([(0, -34), (52 * math.cos(w), 24 * math.sin(w))], EISEN2, 1, e) for w in (.3, 1.3, 2.4, 3.5, 4.6, 5.6)]
    for r, f, w in ((52, INK, 9), (52, EISEN, 7), (52, EISEN1, 2)): b.d[e].ellipse([*b._p([(-r, -r * .46)])[0], *b._p([(r, r * .46)])[0]], outline=f, width=w)
    for i in range(14):
        w = 2 * math.pi * i / 14; x, y = 50 * math.cos(w), 23 * math.sin(w); b.poly([(x - 2, y + 3), (x + 2, y + 3), (x, y + 9 + i % 3 * 4)], EIS[1], e, EIS[4]); b.recht(x - 3, y - 9, x + 3, y, WARM[1], e, EISEN2); b.recht(x - 1, y - 7, x + 1, y - 3, WARM[0], e, None)
    b.poly([(0, -52), (4, -38), (14, -34), (4, -30), (0, -16), (-4, -30), (-14, -34), (-4, -38)], EIS[1], e, EIS[5]); b.poly([(0, -50), (0, -34), (-12, -34), (-3, -37)], WEISS, e, None)


@ding("motorschlitten", 40, 34, 48, 16)
def _motorschlitten(b, rng, farbe=0):
    f = [(208, 52, 44), (44, 106, 170), (236, 176, 44)][farbe % 3]; b.schatten([(-30, 2), (30, 2), (40, 12), (-20, 13)])
    for y in (7, -3): b.linie([(8, y), (30, y), (35, y - 5)], EISEN2, 3)
    b.recht(-30, -8, 6, 6, EISEN2); [b.linie([(x, -7), (x, 5)], EISEN1) for x in range(-28, 6, 4)]; b.poly([(-28, -16), (-2, -18), (4, -10), (2, -2), (-28, -2)], (52, 52, 60)); b.linie([(-26, -14), (-3, -16)], (100, 104, 114), 2)
    b.poly([(-4, -12), (8, -20), (24, -14), (31, -5), (26, 3), (-2, 3)], f); b.poly([(8, -19), (22, -14), (14, -11), (4, -13)], tuple(min(255, c + 40) for c in f), rand=None); b.poly([(4, -18), (10, -29), (15, -27), (12, -17)], (170, 210, 226)); b.linie([(-4, -21), (6, -22)], INK, 2); b.oval(24, -9, 29, -4, WARM[0]); b.recht(-34, -15, -27, -4, tuple(int(c * .75) for c in f)); b.linie([(-26, -17), (-8, -19)], WEISS, 2)


@ding("wegweiser", 30, 74, 36, 10)
def _wegweiser(b, rng):
    b.schatten([(0, -2), (2, 2), (30, 10), (30, 7)]); b.oval(-6, -4, 6, 4, SCHNEE[1], rand=SCHNEE[4]); b.recht(-2, -66, 2, 0, H3, "t")
    for i, (y, s, f) in enumerate(((-60, 1, (196, 62, 48)), (-48, -1, (56, 106, 158)), (-36, 1, (226, 170, 60)))):
        b.poly([(-10 * s, y), (17 * s, y), (24 * s, y + 5), (17 * s, y + 10), (-10 * s, y + 10)], f, "t"); b.linie([(-8 * s, y + 1), (16 * s, y + 1)], tuple(min(255, c + 45) for c in f), 1, "t"); b.linie([(-9 * s, y - 1), (17 * s, y - 1)], WEISS, 2, "t")
        if i == 0: b.poly([(2, y + 8), (6, y + 2), (10, y + 8)], WEISS, "t", None)                                       # Berg
        elif i == 1: b.oval(-6, y + 3, -1, y + 8, WEISS, "t", None); b.linie([(-12, y + 5), (-7, y + 5)], WEISS, 1, "t")   # Tasse
        else: b.poly([(1, y + 8), (5, y + 1), (9, y + 8)], (46, 110, 80), "t", None)
    b.poly([(-5, -65), (0, -72), (5, -65)], WEISS, "t", SCHNEE[4])


@ding("gestell", 40, 52, 46, 10)
def _gestell(b, rng, ware="fisch"):
    b.schatten([(-26, 0), (26, 0), (36, 9), (-14, 9)])
    for x in (-28, 28): b.linie([(x - 6, 2), (x, -38)], H3, 3); b.linie([(x + 6, 2), (x, -38)], H4, 3)
    b.linie([(-32, -36), (32, -36)], H2, 3); b.linie([(-28, -20), (28, -20)], H3, 2)
    for i in range(7):
        x = -23 + i * 7.6; y = -34 if i % 2 == 0 else -19
        if ware == "fisch": b.poly([(x, y), (x + 4, y + 6), (x + 3, y + 13), (x, y + 17), (x - 3, y + 13), (x - 3, y + 6)], ((190, 160, 130), (170, 176, 186), (206, 140, 110))[i % 3])
        elif i % 2 == 0: f, g = FELL[i // 2 % 3]; b.poly([(x - 6, y), (x + 9, y), (x + 8, y + 20), (x + 2, y + 25), (x - 5, y + 19)], f, rand=g)
    _haube(b, -31, 31, -38, 4, s=3)


@ding("eisfigur", 34, 70, 44, 14)
def _eisfigur(b, rng, art="baer"):
    b.schattenoval(-12, -10, 40, 10); b.poly([(-20, 6), (-20, -8), (20, -8), (20, 6)], EIS[3], rand=EIS[6]); b.poly([(-20, -8), (-14, -14), (24, -14), (20, -8)], EIS[1], rand=EIS[5]); b.linie([(-17, -6), (-17, 4)], EIS[0], 2)
    if art == "baer":
        b.poly([(-10, -12), (-13, -34), (-8, -50), (-6, -60), (2, -63), (9, -58), (12, -53), (7, -48), (12, -34), (14, -12)], EIS[2], rand=EIS[6]); b.poly([(-8, -14), (-10, -34), (-5, -50), (-2, -34), (-3, -14)], EIS[0], rand=None); b.poly([(7, -40), (18, -46), (19, -41), (9, -32)], EIS[1], rand=EIS[5]); b.oval(-6, -64, -2, -59, EIS[1], rand=EIS[5]); b.punkt(6, -57, EIS[7]); b.punkt(11, -54, EIS[7]); b.linie([(8, -32), (10, -14)], EIS[4], 2)
    elif art == "eule":
        b.oval(-11, -48, 12, -12, EIS[2], rand=EIS[6]); b.oval(-9, -58, 10, -38, EIS[1], rand=EIS[5]); b.oval(-7, -53, -1, -46, WEISS, rand=EIS[5]); b.oval(2, -53, 8, -46, WEISS, rand=EIS[5]); b.punkt(-4, -50, EIS[7]); b.punkt(5, -50, EIS[7]); b.poly([(0, -47), (2, -47), (1, -43)], EIS[5], rand=None); [b.linie([(-7, y), (8, y)], EIS[4]) for y in (-34, -28, -22)]; b.linie([(-8, -40), (-8, -20)], EIS[0], 2)
    else:                                                                         # Kristall
        for x, h, w in ((-9, 30, 6), (10, 26, 6), (0, 48, 9)): b.poly([(x - w, -12), (x - w, -h), (x, -h - 11), (x + w, -h), (x + w, -12)], EIS[2], rand=EIS[6]); b.poly([(x - w + 1, -13), (x - w + 1, -h), (x, -h - 9), (x, -13)], EIS[0], rand=None)


@ding("serac", 44, 100, 60, 18)
def _serac(b, rng, h=62):
    """Eisnadeln an der Gletscherspalte: drei bis vier Zacken mit heller und dunkler Seite"""
    b.schatten([(0, -10), (26, -4), (52, 10), (20, 14), (-18, 10)]); Z = [(-17, .62, 11), (15, .74, 12), (-2, 1.0, 14), (22, .42, 8)]
    for x, k, w in Z[:3 + int(rng.random() < .6)]:
        k *= .85 + .3 * rng.random(); o = -h * k; s = (rng.random() - .5) * 10; f = 4 + abs(x) * .1; b.poly([(x - w, f), (x - w * .8, o * .55), (x + s, o), (x + w * .75, o * .5), (x + w, f), (x + 2, f + 6)], EIS[2], rand=EIS[6]); b.poly([(x - w + 1, f - 1), (x - w * .8 + 1, o * .55), (x + s, o + 2), (x + 1, o * .4), (x + 1, f + 4)], EIS[0], rand=None); b.poly([(x + w * .35, o * .3), (x + w * .72, o * .48), (x + w - 1, f - 1), (x + w * .4, f + 3)], EIS[4], rand=None); b.linie([(x + 1, o * .4), (x + s, o + 2)], WEISS); b.linie([(x - w * .5, f), (x - w * .4, o * .4)], EIS[2])
    b.poly([(-32, 6), (-22, 1), (-8, 7), (8, 3), (22, 7), (36, 4), (30, 12), (0, 14), (-24, 12)], WEISS, rand=SCHNEE[3])


@ding("wetterstation", 30, 92, 50, 12)
def _wetterstation(b, rng):
    b.schatten([(0, -2), (2, 2), (44, 11), (44, 8)]); [b.linie([(0, -40), (x, 2)], EISEN, 2) for x in (-13, 13, 0)]; b.recht(-9, -52, 9, -36, WEISS); [b.linie([(-7, y), (7, y)], SCHNEE[4]) for y in range(-49, -37, 3)]; b.linie([(0, -52), (0, -86)], EISEN, 2); b.linie([(-10, -76), (10, -76)], EISEN); b.oval(-13, -79, -8, -74, ROT); b.oval(8, -79, 13, -74, ROT); b.poly([(0, -84), (11, -88), (11, -81)], ROT); b.recht(10, -34, 22, -24, (40, 66, 124)); b.linie([(16, -24), (12, -8)], EISEN, 2); b.linie([(-9, -54), (9, -54)], WEISS, 3)


@ding("flagge", 16, 44, 24, 6)
def _flagge(b, rng, farbe=0): f = [(206, 58, 48), (240, 160, 40)][farbe % 2]; b.schatten([(0, 0), (1, 2), (16, 6), (16, 4)]); b.linie([(0, 0), (0, -34)], (150, 116, 74), 2); b.poly([(1, -34), (14, -30), (1, -24)], f); b.oval(-4, -2, 4, 3, WEISS, rand=SCHNEE[3])


@ding("eiskiste", 28, 34, 34, 10)
def _eiskiste(b, rng):
    b.schatten([(16, -16), (26, -8), (26, 6), (-8, 6)]); b.recht(-18, -16, 16, 2, H2); b.recht(-18, -21, 17, -15, H1); [b.linie([(-17, y), (15, y)], H3) for y in (-10, -4)]
    for x, y in ((-14, -20), (-5, -22), (4, -20), (-9, -27), (0, -28)): b.poly([(x, y), (x + 9, y - 1), (x + 10, y + 7), (x + 1, y + 8)], EIS[1 + (x % 2)], rand=EIS[4])


@ding("eisloch", 40, 44, 44, 20)
def _eisloch(b, rng):
    """Angelloch im Eis mit Hocker, Rute und Eimer"""
    b.schattenoval(8, -4, 32, 8); b.oval(-20, -9, 12, 9, SCHNEE[1], rand=SCHNEE[4]); b.oval(-15, -6, 7, 6, EIS[7], rand=EIS[5]); b.oval(-11, -4, 1, 1, EIS[6], rand=None); b.recht(14, -8, 26, -5, H1); [b.linie([(x, -5), (x, 3)], H3, 2) for x in (16, 24)]; b.linie([(18, -9), (-4, -28)], H3, 2); b.linie([(-4, -28), (-4, 0)], (120, 140, 160)); b.recht(29, -6, 36, 3, (70, 120, 170)); b.linie([(29, -6), (32, -12), (36, -6)], EISEN1); b.linie([(30, -6), (35, -6)], WEISS)


@ding("schaufel", 14, 40, 20, 8)
def _schaufel(b, rng): b.oval(-12, -3, 14, 6, WEISS, rand=SCHNEE[3]); b.linie([(0, 0), (6, -34)], H2, 3); b.linie([(2, -35), (10, -34)], H3, 3); b.poly([(-7, 2), (-5, -8), (5, -7), (5, 3)], (190, 64, 50))


@ding("hundehuette", 26, 36, 34, 10)
def _hundehuette(b, rng):
    f = [(150, 50, 42), (70, 104, 132), (178, 130, 80)][int(rng.integers(0, 3))]; b.schatten([(14, -18), (26, -8), (26, 6), (-6, 6)]); b.recht(-14, -14, 14, 2, f); [b.linie([(-13, y), (13, y)], tuple(int(c * .8) for c in f)) for y in (-10, -5, 0)]; b.poly([(-18, -13), (-14, -28), (14, -28), (18, -13)], WEISS, rand=SCHNEE[5]); b.linie([(-18, -12), (18, -12)], H3, 2); b.d["b"].chord([*b._p([(-6, -10)])[0], *b._p([(6, 12)])[0]], 180, 360, fill=(30, 24, 24), outline=H4); b.oval(12, 0, 20, 5, (120, 130, 142))


@ding("schild", 22, 40, 24, 24)
def _schild(b, rng, bild="tasse", farbe=(60, 96, 132)):
    """Aushängeschild an der Wand (top), Mitte (0, 0): Zeichen statt Schrift"""
    e = "t"; b.linie([(-14, -17), (14, -17)], EISEN2, 3, e); [b.linie([(x, -16), (x, -10)], EISEN2, 1, e) for x in (-9, 9)]; b.d[e].rounded_rectangle([*b._p([(-15, -11)])[0], *b._p([(15, 13)])[0]], 4, fill=farbe, outline=INK); b.d[e].rounded_rectangle([*b._p([(-13, -9)])[0], *b._p([(13, 11)])[0]], 3, fill=None, outline=(236, 214, 160)); b.linie([(-13, -18), (13, -18)], WEISS, 3, e); w = (250, 244, 226)
    if bild == "tasse": b.recht(-7, -3, 3, 6, w, e, None); b.oval(2, -2, 8, 4, None, e, w); [b.linie([(x, -5), (x + 1, -8)], w, 1, e) for x in (-5, -2, 1)]
    elif bild == "topf": b.poly([(-9, -1), (9, -1), (6, 7), (-6, 7)], w, e, None); b.linie([(-9, -3), (9, -3)], w, 1, e); [b.linie([(x, -5), (x + 1, -8)], w, 1, e) for x in (-4, 0, 4)]
    elif bild == "jacke": b.poly([(-4, -7), (4, -7), (10, -2), (8, 3), (5, 0), (5, 8), (-5, 8), (-5, 0), (-8, 3), (-10, -2)], w, e, None); b.linie([(0, -6), (0, 8)], farbe, 1, e)
    elif bild == "fisch": b.oval(-9, -4, 5, 5, w, e, None); b.poly([(4, 0), (10, -5), (10, 6)], w, e, None); b.punkt(-6, 0, farbe, e)
    elif bild == "rose": b.poly([(0, -8), (2, -1), (9, 1), (2, 3), (0, 10), (-2, 3), (-9, 1), (-2, -1)], w, e, None)
    elif bild == "wc":
        for x, k in ((-6, 0), (6, 1)): b.oval(x - 2, -8, x + 2, -4, w, e, None); b.poly([(x - 1, -3), (x + 1, -3), (x + 4, 4), (x - 4, 4)] if k else [(x - 3, -3), (x + 3, -3), (x + 2, 3), (x - 2, 3)], w, e, None); b.linie([(x - 1, 4), (x - 1, 9)], w, 1, e); b.linie([(x + 1, 4), (x + 1, 9)], w, 1, e)
        b.linie([(0, -7), (0, 9)], w, 1, e)
    elif bild == "bett": b.recht(-9, 0, 9, 5, w, e, None); b.recht(-9, -5, -7, 8, w, e, None); b.recht(7, 0, 9, 8, w, e, None); b.oval(-6, -4, 0, 0, w, e, None)


@ding("windfang", 40, 60, 44, 34)
def _windfang(b, rng, farbe="rot", breit=46, tief=32):
    """Windfang vor einer Tür (top, man geht darunter durch), Mitte (0, 0): Schneedach mit First, Pfosten, Laterne; am Boden (base) Matte und warmer Schein"""
    w, h, f = breit // 2, tief // 2, dict(rot=ROT, blau=(62, 104, 146), gruen=(74, 128, 98), ocker=(206, 154, 72), natur=H2)[farbe]; b.recht(-14, h - 12, 14, h + 8, (150, 54, 46)); b.recht(-11, h - 9, 11, h + 5, None, rand=(226, 176, 96))
    for x in (-w + 2, w - 3): b.recht(x - 1, -h + 6, x + 2, h + 10, H3, "t")
    b.poly([(-w - 4, -h - 6), (0, -h - 14), (0, h + 2), (-w - 4, h + 6)], WEISS, "t", SCHNEE[5]); b.poly([(0, -h - 14), (w + 4, -h - 6), (w + 4, h + 6), (0, h + 2)], SCHNEE[2], "t", SCHNEE[5]); b.linie([(-w + 4, -h), (-w + 4, h + 2)], SCHNEE[2], 1, "t"); b.linie([(-w + 13, -h - 4), (-w + 13, h)], SCHNEE[2], 1, "t"); b.linie([(w - 8, -h - 2), (w - 8, h + 2)], SCHNEE[3], 1, "t")
    b.poly([(-w - 5, h + 6), (0, h + 2), (w + 5, h + 6), (w + 5, h + 10), (0, h + 6), (-w - 5, h + 10)], f, "t"); [b.linie([(x, h + 9), (x, h + 11 + int(5 * rng.random()))], EIS[1], 1, "t") for x in range(-w, w + 1, 4)]; b.recht(-4, h + 6, 4, h + 15, WARM[1], "t", EISEN2); b.recht(-2, h + 8, 1, h + 12, WARM[0], "t", None)


@ding("aggregat", 44, 60, 52, 14)
def _aggregat(b, rng):
    """Kälteaggregat der Halle: Kasten mit zwei Lüftern, bereifte Rohre"""
    b.schatten([(34, -40), (50, -26), (50, 10), (-24, 10), (-32, 2)]); b.recht(-34, -30, 34, 3, (150, 162, 174)); b.recht(-34, -46, 34, -30, (204, 212, 220)); [b.linie([(x, -28), (x, 1)], (120, 132, 146)) for x in range(-28, 34, 7)]; b.recht(-34, -8, 34, -3, (236, 240, 242)); [b.poly([(x, -3), (x + 5, -8), (x + 9, -8), (x + 4, -3)], (56, 112, 164), rand=None) for x in range(-33, 28, 11)]
    for x in (-17, 17): b.oval(x - 13, -46, x + 13, -30, (52, 62, 76)); [b.linie([(x, -38), (x + 12 * math.cos(w), -38 + 7 * math.sin(w))], (224, 232, 238), 2) for w in (.3, 1.35, 2.4, 3.45, 4.5, 5.5)]; b.oval(x - 3, -40, x + 3, -36, ROT)
    for y in (-20, -13): b.linie([(34, y), (43, y), (43, 8)], (230, 240, 248), 4); b.linie([(34, y - 2), (43, y - 2)], WEISS)
    b.recht(-31, -25, -22, -14, (240, 192, 60)); b.poly([(-27, -24), (-30, -19), (-27, -19), (-28, -15), (-23, -21), (-26, -21)], INK, rand=None); [b.linie([(x, 3), (x, 4 + int(7 * rng.random()))], EIS[1]) for x in range(-32, 34, 3)]


def _quer(a, b_): L = math.dist(a, b_) or 1; return L, (b_[0] - a[0]) / L, (b_[1] - a[1]) / L


def eisbogen(base, top, a, b_, hoch=132, dick=38, seed=2):
    """Eistor über dem Weg (ganz in top): zwei Pfeiler bei a und b, dazwischen ein Bogen aus Bruchflächen mit Eiszapfen und einem Nordlicht-Kristall"""
    x0, y0 = int(min(a[0], b_[0])) - 60, int(min(a[1], b_[1])) - hoch - 60; w, h = int(abs(b_[0] - a[0])) + 120, int(abs(b_[1] - a[1])) + hoch + 90; im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); n = 13; rng = N.rnd(seed + 41); innen, aussen = [], []
    for i in range(n + 1):
        t = i / n; w_ = math.pi * t; x, y = a[0] + (b_[0] - a[0]) * t - x0, a[1] + (b_[1] - a[1]) * t - y0; o = hoch * math.sin(w_) ** .42 * (.93 + .14 * rng.random()); q = dick * (.72 + .62 * rng.random()) * (1.45 - .6 * math.sin(w_)); aussen.append((round(x - math.cos(w_) * q * .9), round(y - o - q * .75 * math.sin(w_)))); innen.append((round(x + math.cos(w_) * 12), round(y - o * .80 + 8 * math.sin(w_) + 5 * rng.random())))
    for i in range(n):
        p, q, r_, s = aussen[i], aussen[i + 1], innen[i + 1], innen[i]; l = 0 if i < n * .35 else 1 if i < n * .6 else 2; m = (round((p[0] + q[0] + r_[0] + s[0]) / 4 + 6 * (rng.random() - .5)), round((p[1] + q[1] + r_[1] + s[1]) / 4))
        for tri, k in (((p, q, m), 0), ((q, r_, m), 1 + l), ((r_, s, m), 2 + l), ((s, p, m), l)): d.polygon(tri, fill=(WEISS, EIS[1], EIS[2], EIS[3], EIS[4])[min(4, k)])
        d.line([m, p], fill=WEISS); d.line([m, r_], fill=EIS[3])
        for j in range(4): x, y = r_[0] + (s[0] - r_[0]) * j / 4, r_[1] + (s[1] - r_[1]) * j / 4; z = 5 + int(16 * rng.random() ** 2); d.polygon([(x - 2, y - 1), (x + 2, y - 1), (x, y + z)], fill=EIS[1], outline=EIS[4])
    d.line(aussen, fill=EIS[7], width=2); d.line(innen, fill=EIS[7], width=1); sn = [(x, y - 3 - int(3 * rng.random())) for x, y in aussen[2:-2]]; d.line(sn, fill=WEISS, width=5)
    for e, k in ((aussen[0], innen[0]), (aussen[-1], innen[-1])): lo, hi = min(e[0], k[0]) - 8, max(e[0], k[0]) + 8; y = max(e[1], k[1]); d.polygon([(lo, y - 4), (lo + 8, y - 12), (hi - 6, y - 10), (hi, y - 3), (hi - 5, y + 9), (lo + 4, y + 8)], fill=WEISS, outline=SCHNEE[4])
    x, y = aussen[n // 2]; x = (x + aussen[n // 2 + 1][0]) // 2; y += 2; d.polygon([(x - 15, y + 6), (x - 8, y - 24), (x, y - 40), (x + 9, y - 22), (x + 15, y + 6)], fill=(96, 226, 190), outline=(24, 60, 90)); d.polygon([(x - 13, y + 5), (x - 7, y - 23), (x, y - 38), (x - 1, y + 5)], fill=(196, 255, 230)); d.polygon([(x + 5, y + 5), (x + 7, y - 22), (x + 13, y + 5)], fill=(112, 120, 226)); KW._rand(top, im, x0, y0)
    sh = Image.new("1", base.size, 0); ImageDraw.Draw(sh).line([(a[0] + 34, a[1] + 14), (b_[0] + 34, b_[1] + 14)], fill=1, width=dick); m = np.asarray(sh)
    if m.any(): E.dunkel(base, m, 0, 0)


def kuehltor(base, top, a, b_, hoch=62, tief=70):
    """Kühlhaustor, Seite der Polarwelt: gedämmte Schleuse über dem Weg (top), zwei Rahmen mit Dach dazwischen, Warnstreifen, Leuchten, Eiszapfen und durchsichtige Streifen. a, b = Pfosten auf der Polarseite; sie reicht `tief` Pixel den Weg hinunter"""
    L, ex, ey = _quer(a, b_); nx, ny = -ey, ex; pts = [(p[0] + nx * q, p[1] + ny * q) for p in (a, b_) for q in (0, tief)]; x0, y0 = int(min(p[0] for p in pts)) - 40, int(min(p[1] for p in pts)) - hoch - 60; w, h = int(max(p[0] for p in pts)) + 50 - x0, int(max(p[1] for p in pts)) + 40 - y0; im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); rng = N.rnd(77)
    P = lambda u, v, z=0: (round(a[0] + ex * u + nx * v - x0), round(a[1] + ey * u + ny * v - z - y0)); G, g2, g3 = (238, 243, 246), (206, 216, 224), (166, 180, 194); W = int(L)
    def pfosten(u, v): d.polygon([P(u - 8, v), P(u + 8, v), P(u + 8, v, hoch + 20), P(u - 8, v, hoch + 20)], fill=g2, outline=INK); d.polygon([P(u - 7, v, 2), P(u - 2, v, 2), P(u - 2, v, hoch + 18), P(u - 7, v, hoch + 18)], fill=WEISS); [d.polygon([P(u - 8, v, z), P(u + 8, v, z + 6), P(u + 8, v, z + 14), P(u - 8, v, z + 8)], fill=(240, 188, 52)) for z in range(4, 38, 16)]
    for u in (-8, L + 8): pfosten(u, 0)
    o = hoch + 24; d.polygon([P(-18, -6, o), P(L + 18, -6, o), P(L + 18, tief + 6, o), P(-18, tief + 6, o)], fill=WEISS, outline=INK)
    for u in range(0, W, 34): d.line([P(u, -4, o), P(u, tief + 4, o)], fill=SCHNEE[3]); d.line([P(u + 1, -4, o), P(u + 1, tief + 4, o)], fill=WEISS)
    d.polygon([P(-16, tief * .55, o), P(L + 16, tief * .55, o), P(L + 16, tief + 4, o), P(-16, tief + 4, o)], fill=SCHNEE[2]); [d.line([P(u, tief * .55, o), P(u, tief + 4, o)], fill=SCHNEE[4]) for u in range(0, W, 34)]; d.line([P(-16, tief * .55, o), P(L + 16, tief * .55, o)], fill=WEISS, width=3)
    for u in (W * .28, W * .68): x, y = P(u, tief * .32, o); d.ellipse([x - 17, y - 11, x + 17, y + 11], fill=(120, 134, 150), outline=INK); d.ellipse([x - 13, y - 8, x + 13, y + 8], fill=(40, 50, 66)); [d.line([(x, y), (x + 12 * math.cos(q), y + 7 * math.sin(q))], fill=(220, 228, 234), width=3) for q in (.4, 1.45, 2.5, 3.55, 4.6, 5.65)]; d.ellipse([x - 3, y - 2, x + 3, y + 2], fill=ROT)
    v = tief
    for u in range(4, W - 4, 13): d.polygon([P(u, v, hoch), P(u + 12, v, hoch), P(u + 12, v, hoch - 34), P(u, v, hoch - 34)], fill=(168, 216, 242, 128)); d.line([P(u + 1, v, hoch), P(u + 1, v, hoch - 33)], fill=(240, 250, 255, 220), width=2); d.line([P(u, v, hoch - 34), P(u + 12, v, hoch - 34)], fill=(96, 148, 190, 220))
    for u in (-8, L + 8): pfosten(u, v)
    d.polygon([P(-18, v + 4, hoch - 4), P(L + 18, v + 4, hoch - 4), P(L + 18, v + 4, o), P(-18, v + 4, o)], fill=G, outline=INK); d.polygon([P(-16, v + 4, hoch - 2), P(L + 16, v + 4, hoch - 2), P(L + 16, v + 4, hoch + 5), P(-16, v + 4, hoch + 5)], fill=(44, 96, 150)); [d.polygon([P(u, v + 4, hoch - 2), P(u + 8, v + 4, hoch - 2), P(u + 13, v + 4, hoch + 5), P(u + 5, v + 4, hoch + 5)], fill=WEISS) for u in range(-12, W + 4, 18)]
    for u in range(12, W, 40): x, y = P(u, v + 4, hoch + 14); d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(110, 214, 255), outline=INK); d.ellipse([x - 3, y - 3, x, y], fill=WEISS)
    d.line([P(-18, v + 4, o + 1), P(L + 18, v + 4, o + 1)], fill=WEISS, width=6)
    for u in range(-14, W + 14, 5): x, y = P(u, v + 4, hoch - 4); d.line([(x, y), (x, y + 3 + int(16 * rng.random() ** 2))], fill=EIS[1], width=2 if u % 2 else 1)
    KW._rand(top, im, x0, y0); q = np.zeros((base.height, base.width), np.uint8); s = Image.fromarray(q); ImageDraw.Draw(s).polygon([(a[0] + ex * u + nx * v_ + 26, a[1] + ey * u + ny * v_ + 13) for u, v_ in ((0, 0), (L, 0), (L, tief), (0, tief))], fill=1); m = np.asarray(s) > 0
    if m.any(): E.dunkel(base, m, 0, 0)


def verbindungsgang(base, top, x, y0, y1, breit=66):
    """Temperierter Gang vom Hotel zur Halle: Röhre auf Stützen über dem Notweg (top), Bullaugen leuchten, Schnee auf dem Rücken"""
    w, h = breit, int(y1 - y0); W = breit + 60; a = np.zeros((h, W, 4), np.uint8); X, Y = np.meshgrid(np.arange(W), np.arange(h)); q = (X - 14) / w; m = (q >= 0) & (q < 1); i = np.clip(np.rint(np.abs(q - .32) * 5.2), 0, 4).astype(int); F = np.array([(236, 111, 80), (210, 82, 58), (176, 62, 45), (136, 46, 34), (90, 29, 23)], np.uint8); a[m, :3] = F[i][m]; a[m, 3] = 255
    s = m & (np.abs(q - .42) < .24 + .06 * N.value(Y, 0 * X, 26, 88)); a[s, :3] = np.array(SCHNEE, np.uint8)[np.clip(((q - .42) * 5 + 1.1), 0, 3).astype(int)][s]; r = m & (Y % 44 < 6); a[r, :3] = np.array([(236, 242, 246), (206, 216, 224), (170, 182, 194), (130, 144, 158), (96, 108, 122)], np.uint8)[i][r]; r = m & ((Y % 44 == 6) | (Y % 44 == 0)); a[r, :3] = INK; ra = m & ((X == 14) | (X == 13 + w)); a[ra, :3] = INK
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    for y in range(25, h - 8, 44): d.ellipse([14 + w - 15, y - 6, 14 + w - 5, y + 6], fill=WARM[1], outline=INK); d.ellipse([16, y - 6, 23, y + 6], fill=WARM[2], outline=INK)
    d.polygon([(4, h - 6), (12, h - 22), (30, h - 28), (50, h - 24), (70, h - 29), (86, h - 20), (96, h - 5), (90, h - 1), (8, h - 1)], fill=EIS[1], outline=EIS[5]); d.polygon([(6, h - 7), (13, h - 21), (30, h - 26), (44, h - 22), (30, h - 12)], fill=WEISS)
    KW._rand(top, im, int(x) - w // 2 - 14, int(y0)); E.dunkel(base, np.ones((h, w), bool), int(x) - w // 2 + 24, int(y0) + 12)


def kette(base, top, a, b, sack=16, seed=0, bunt=False):
    """Lichterkette von a nach b in top: Kabel, alle 11 Pixel eine warme Birne mit kleinem Hof; auf dem Boden ihr dünner Schatten"""
    L = math.dist(a, b); n = max(4, int(L / 13)); P = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n + sack * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]; x0, y0, x1, y1 = int(min(p[0] for p in P)) - 8, int(min(p[1] for p in P)) - 8, int(max(p[0] for p in P)) + 9, int(max(p[1] for p in P)) + 12
    if x1 < 0 or y1 < 0 or x0 > top.width or y0 > top.height: return
    im = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0)); d = ImageDraw.Draw(im); q = [(int(round(x - x0)), int(round(y - y0))) for x, y in P]; d.line(q, fill=(44, 46, 58, 255), width=2)
    F = [(255, 214, 120), (255, 120, 96), (120, 216, 160), (120, 180, 255)]
    for i, (x, y) in enumerate(q[1:-1]):
        f = F[(i + seed) % 4] if bunt else (F[0] if (i + seed) % 5 else (255, 184, 88)); d.ellipse([x - 5, y - 2, x + 5, y + 8], fill=(*f, 58)); d.ellipse([x - 3, y, x + 3, y + 6], fill=(*f, 120)); d.rectangle([x - 1, y + 1, x + 1, y + 5], fill=f, outline=None); d.line([(x - 2, y + 2), (x - 2, y + 4)], fill=(206, 134, 52)); d.line([(x + 2, y + 2), (x + 2, y + 4)], fill=(206, 134, 52)); d.line([(x, y + 1), (x, y + 3)], fill=(255, 253, 236)); d.point((x, y), fill=(44, 46, 58))
    KW._rand(top, im, x0, y0)


@functools.lru_cache(40)
def _rauch(seed, gross):
    im = Image.new("RGBA", (90, 90), (0, 0, 0, 0)); a = np.zeros((90, 90, 4), np.uint8); Y, X = np.mgrid[0:90, 0:90]; rng = N.rnd(seed * 31 + 5)
    for i in range(7):
        x, y, r = 12 + i * 8.5 * gross + 4 * rng.random(), 78 - i * 9 * gross - 3 * rng.random(), (4 + i * 1.7) * gross; m = (X - x) ** 2 + ((Y - y) * 1.15) ** 2 < r * r; k = (((X + Y) % 2 == 0) | (i < 4)); f = 206 + i * 3; m &= k; a[m] = (f, f + 8, f + 18, 214 - i * 20); g = m & (X + Y < x + y - r * .4); a[g, :3] = 250; g = m & (X + Y > x + y + r * .8); a[g, :3] = (176, 190, 210)
    return Image.fromarray(a)


def rauch(top, x, y, seed=0, gross=1.0): KW._rand(top, _rauch(seed % 6, gross), int(x) - 12, int(y) - 80)


if __name__ == "__main__":                                                       # Musterbogen: python tools/park/v_polar_ding.py datei.png
    import sys
    base = Image.new("RGBA", (1100, 760), (232, 240, 248, 255)); top = Image.new("RGBA", base.size, (0, 0, 0, 0))
    for i, n in enumerate(DINGE): setze(base, top, n, 80 + i % 9 * 118, 110 + i // 9 * 130, i)
    for i, w in enumerate((dict(name="eisfigur", art="eule"), dict(name="eisfigur", art="kristall"), dict(name="stand", ware="fackel"), dict(name="gestell", ware="fell"), *(dict(name="schild", bild=q) for q in ("topf", "jacke", "fisch", "rose", "wc", "bett")))): w = dict(w); setze(base, top, w.pop("name"), 60 + i * 105, 660, i, **w)
    kette(base, top, (60, 520), (420, 540)); rauch(top, 500, 540); Image.alpha_composite(base, top).convert("RGB").resize((2200, 1520), 0).save(sys.argv[1])
