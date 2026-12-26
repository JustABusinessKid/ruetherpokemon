"""Einzelteile für tools/stadt/k_haeuser.py: Zeichen für Schilder, Dachsachen, Fenster, Türen, Balkone, Auslagen.
Alles Pixelkunst ohne Kantenglättung auf PIL-Zeichnern; 16 Pixel je Meter. Nichts hier weiß, wo die Stadt liegt."""
import math
import numpy as np
from PIL import Image, ImageDraw
from k_haeuser_ibiza import N, P, SP
import pal_haeuser as C

INK = C.INK


def neu(w, h):
    im = Image.new('RGBA', (max(1, int(w)), max(1, int(h))), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def dunkel(c, f=0.78):
    return tuple(int(v * f) for v in c[:3])


def hell(c, a=24):
    return tuple(min(255, v + a) for v in c[:3])


def wahl(rng, liste):
    return liste[int(rng.integers(0, len(liste)))]


# ------------------------------------------------------------------ Zeichen für Schilder (statt Schrift)
ZEICHEN = {
    'fisch': '..####..#/.######.#/#o#######/.######.#/..####..#',
    'krug': '.#####../.#ooo###/.#ooo#.#/.#ooo#.#/.#ooo###/.#ooo#../.#####..',
    'glas': '#######/.#ooo#./..#o#../...#.../...#.../...#.../.#####.',
    'note': '...#####/...#...#/...#...#/...#...#/.###.###/####.###/.##...#.',
    'kugel': '..###../.#o#o#./#o#o#o#/##o#o##/#o#o#o#/.#o#o#./..###..',
    'eis': '..ooo../.ooooo./.ooooo./.#####./..###../..###../...#...',
    'brot': '..#####../.#o#o#o#./#########/#########/.#######.',
    'orange': '....oo./..###../.#####./.#####./.#####./..###..',
    'burger': '..#####../.#######./.ooooooo./.#######./.ooooooo./.#######./..#####..',
    'besteck': '#.#.#..##/#.#.#..##/#####..##/..#....##/..#....#./..#....#./..#....#.',
    'flasche': '..#../..#../.###./.###./.#o#./.#o#./.###.',
    'fass': '.#####./#o###o#/#######/#o###o#/.#####.',
    'pizza': '#########/.#o###o#./.#######./..#o###../..#####../...#o#.../...###.../....#....',
    'pfanne': '.#######..../#ooooooo####/#ooooooo#.../.#######....',
    'tapas': '....#.../...ooo../...ooo../....#.../#######./.#####..',
    'hemd': '.##...##./#########/#.#####.#/..#####../..#####../..#####../..#####..',
    'ring': '...o.../..ooo../...#.../..###../.#...#./.#...#./..###..',
    'tasche': '..###../.#...#./#######/#######/###o###/#######/#######',
    'hut': '...###.../..#####../..#####../..ooooo../#########/.#######.',
    'rahmen': '#######/#ooooo#/#o#ooo#/#ooo#o#/#o###o#/#######',
    'korb': '..#####../.#.....#./#########/#o#o#o#o#/.#o#o#o#./..#####..',
    'vase': '..###../...#.../..###../.#o#o#./.#####./.#o#o#./..###..',
    'sonne': '#..#..#/.#.#.#./..###../###o###/..###../.#.#.#./#..#..#',
    'schiff': '....#..../....##.../....###../....#..../#########/.#######./..#####..',
    'stern': '...#.../...#.../#######/.#####./..###../.##.##./#.....#',
    'bett': '#...#/#...#/#####/#...#/#...#',
    'kreuz': '..#../..#../#####/..#../..#../..#../..#..',
    'uhr': '.###./#.#.#/#.##o/#...#/.###.',
}


def zeichen_mass(name):
    z = ZEICHEN.get(name, ZEICHEN['stern']).split('/')
    return max(len(r) for r in z), len(z)


def zeichen(d, x, y, name, farbe, akzent=None):
    """Zeichen mit der linken oberen Ecke bei (x, y)."""
    for j, r in enumerate(ZEICHEN.get(name, ZEICHEN['stern']).split('/')):
        for i, ch in enumerate(r):
            if ch == '#': d.point((x + i, y + j), fill=farbe)
            elif ch == 'o': d.point((x + i, y + j), fill=akzent or farbe)


def kritzel(d, x0, x1, y, farbe, rng):
    """Erfundene Schrift: kurze Striche auf einer Zeile."""
    x = x0
    while x < x1 - 1:
        n = int(rng.integers(1, 4))
        d.line([(x, y), (min(x1 - 1, x + n - 1), y)], fill=farbe)
        x += n + 1


# ------------------------------------------------------------------ Dachsachen: fn(im, d, x, y, rng), Kasten (w, h) ab linker oberer Ecke
def d_klima(im, d, x, y, rng):
    d.rectangle([x, y, x + 15, y + 10], fill=P.WH3, outline=INK)
    d.rectangle([x + 1, y + 1, x + 14, y + 7], fill=P.WH2)
    for i in (4, 7, 10): d.line([(x + i, y + 2), (x + i, y + 6)], fill=P.RD2)
    d.line([(x + 1, y + 8), (x + 14, y + 8)], fill=P.RD3)


def d_tank(im, d, x, y, rng):
    c = wahl(rng, [(178, 186, 192), (96, 130, 168), (70, 74, 82), (214, 206, 190)])
    d.ellipse([x, y, x + 14, y + 14], fill=c, outline=INK)
    d.ellipse([x + 2, y + 2, x + 9, y + 9], fill=hell(c, 26))
    d.ellipse([x + 5, y + 5, x + 9, y + 9], fill=dunkel(c, .82), outline=dunkel(c, .6))
    d.line([(x + 15, y + 8), (x + 19, y + 8)], fill=(120, 124, 130))


def d_antenne(im, d, x, y, rng):
    bx, by = x + 6, y + 21
    d.line([(bx, by), (bx, y + 1)], fill=(84, 88, 94))
    for i, w in enumerate((5, 4, 4, 3, 2)):
        d.line([(bx - w, y + 2 + i * 3), (bx + w, y + 2 + i * 3)], fill=(84, 88, 94))
    d.rectangle([bx - 1, by - 1, bx + 1, by], fill=(60, 64, 70))


def d_schuessel(im, d, x, y, rng):
    d.line([(x + 5, y + 9), (x + 5, y + 12)], fill=(70, 74, 80))
    d.ellipse([x, y + 1, x + 10, y + 10], fill=(232, 234, 236), outline=(96, 100, 108))
    d.ellipse([x + 2, y + 4, x + 8, y + 9], fill=(204, 208, 212))
    d.line([(x + 5, y + 6), (x + 9, y + 2)], fill=(70, 74, 80)); d.point((x + 10, y + 1), fill=INK)


def d_solar(im, d, x, y, rng):          # Warmwasser: Speicher oben, Kollektor darunter
    d.rectangle([x, y, x + 21, y + 4], fill=(214, 218, 222), outline=(96, 100, 108))
    d.line([(x + 2, y + 1), (x + 19, y + 1)], fill=P.WH0)
    d.rectangle([x + 1, y + 6, x + 20, y + 18], fill=P.SOL1, outline=INK)
    for i in (7, 14): d.line([(x + i, y + 7), (x + i, y + 17)], fill=P.SOL2)
    d.line([(x + 3, y + 9), (x + 5, y + 7)], fill=P.SOL0); d.line([(x + 9, y + 10), (x + 12, y + 7)], fill=P.SOL0)


def d_pv(im, d, x, y, rng):             # Solarstrom: 3 x 2 Platten
    d.rectangle([x, y, x + 31, y + 17], fill=P.SOL2, outline=INK)
    for j in range(2):
        for i in range(3):
            a, b = x + 1 + i * 10, y + 1 + j * 8
            d.rectangle([a, b, a + 9, b + 7], fill=P.SOL1); d.rectangle([a, b, a + 4, b + 2], fill=P.SOL0)
            d.line([(a + 9, b), (a + 9, b + 7)], fill=P.SOL2)
    d.line([(x + 1, y + 8), (x + 30, y + 8)], fill=P.SOL2)


def d_luke(im, d, x, y, rng):
    d.rectangle([x, y, x + 11, y + 11], fill=P.WH0, outline=INK)
    d.rectangle([x + 2, y + 2, x + 9, y + 9], fill=C.GLAS[1], outline=C.GLAS[2])
    d.line([(x + 3, y + 6), (x + 6, y + 3)], fill=C.GLAS[0]); d.line([(x + 6, y + 8), (x + 8, y + 6)], fill=C.GLAS[0])


def d_kamin(im, d, x, y, rng):
    d.rectangle([x, y + 2, x + 7, y + 10], fill=P.WH1, outline=INK)
    d.rectangle([x + 1, y + 3, x + 3, y + 9], fill=P.WH0)
    d.rectangle([x - 1, y, x + 8, y + 2], fill=C.ZIEGEL[1], outline=C.ZIEGEL[3])
    d.line([(x + 2, y + 5), (x + 5, y + 5)], fill=(60, 56, 52))


def d_aufbau(im, d, x, y, rng):         # Treppenhaus zum Dach: kleiner Kubus mit Tür
    t = wahl(rng, [C.BLAU, C.GRUEN, C.HOLZ, C.TUERKIS])
    d.rectangle([x, y, x + 27, y + 29], fill=C.KALK[1], outline=INK)
    d.rectangle([x + 1, y + 1, x + 26, y + 15], fill=C.DACH_KALK[0])
    d.rectangle([x + 1, y + 1, x + 26, y + 2], fill=C.KALK[0]); d.line([(x + 1, y + 16), (x + 26, y + 16)], fill=C.KALK[4])
    d.rectangle([x + 1, y + 17, x + 26, y + 28], fill=C.KALK[2])
    d.rectangle([x + 9, y + 18, x + 16, y + 28], fill=t[1], outline=t[2]); d.line([(x + 10, y + 19), (x + 10, y + 27)], fill=t[0]); d.point((x + 15, y + 23), fill=C.MESSING[0])
    d.rectangle([x + 20, y + 20, x + 23, y + 23], fill=C.GLAS[2], outline=C.KALK[4])


def d_waesche(im, d, x, y, rng):        # Leine zwischen zwei Stangen
    w = 39
    d.line([(x, y + 1), (x + w, y + 1)], fill=(120, 124, 130))
    for px in (x, x + w): d.rectangle([px - 1, y, px, y + 11], fill=(92, 96, 102))
    i = x + 3
    while i < x + w - 5:
        b = int(rng.integers(3, 7)); l = int(rng.integers(5, 10)); c = wahl(rng, C.STOFFE)
        d.rectangle([i, y + 2, i + b - 1, y + 1 + l], fill=c); d.line([(i + b - 1, y + 3), (i + b - 1, y + 1 + l)], fill=dunkel(c, .82))
        d.point((i, y + 1), fill=INK)
        i += b + int(rng.integers(1, 3))


def topf(d, x, y, rng, gross=False, blume=None):
    """Tontopf mit Pflanze, Fuß mittig bei (x, y)."""
    r = 3 if gross else 2
    d.rectangle([x - r, y - 3, x + r, y], fill=C.TOPF[1], outline=C.TOPF[2]); d.line([(x - r, y - 3), (x + r, y - 3)], fill=C.TOPF[0])
    g = wahl(rng, [C.BLATT[1], C.BLATT[2]])
    d.ellipse([x - r - 2, y - 9 - r, x + r + 2, y - 3], fill=g, outline=C.BLATT[3])
    d.point((x - 1, y - 7 - r), fill=C.BLATT[0]); d.point((x - 2, y - 6), fill=C.BLATT[0])
    f = blume if blume is not None else wahl(rng, [C.GERANIE[0], C.GERANIE[1], None, C.BOUG[1], P.YELLOW])
    if f:
        for _ in range(3 + r): d.point((x + int(rng.integers(-r - 1, r + 2)), y - 4 - int(rng.integers(0, 4 + r))), fill=f)


def d_toepfe(im, d, x, y, rng):
    for i in range(3): topf(d, x + 3 + i * 6 + int(rng.integers(0, 2)), y + 12 - (i % 2) * 2, rng, gross=(i == 1))


def d_liege(im, d, x, y, rng):
    SP.bed(d, x + 5, y + 13, math.pi / 2, int(rng.integers(0, 999)), towel=wahl(rng, C.STOFFE[:6]) if rng.random() < .7 else None)


def d_tisch(im, d, x, y, rng):
    SP.table(d, x + 13, y + 13, int(rng.integers(0, 999)), r=5, chairs=int(rng.integers(2, 5)), cloth=wahl(rng, [None, None, P.WH0, C.STOFFE[1], C.STOFFE[0]]))


def d_schirmtisch(im, d, x, y, rng):
    SP.table(d, x + 17, y + 19, int(rng.integers(0, 999)), r=5, chairs=4)
    s, cx, cy = SP.parasol(int(rng.integers(0, 3)), 13, wahl(rng, ['white', 'straw', 'color1', 'color4', 'color0']))
    im.alpha_composite(s, (max(0, x + 17 - cx), max(0, y + 16 - cy)))


def d_pergola(im, d, x, y, rng):        # Holzlatten über einer Sitzecke
    SP.table(d, x + 22, y + 17, int(rng.integers(0, 999)), r=5, chairs=3)
    topf(d, x + 39, y + 28, rng, gross=True)
    for px, py in ((x + 1, y + 1), (x + 42, y + 1), (x + 1, y + 28), (x + 42, y + 28)): d.rectangle([px - 1, py - 1, px + 1, py + 1], fill=P.W3)
    for j in range(0, 30, 3): d.line([(x, y + j), (x + 43, y + j)], fill=P.W1 if j % 6 else P.W0)
    d.rectangle([x, y, x + 43, y + 29], outline=P.W3)
    d.line([(x + 14, y), (x + 14, y + 29)], fill=P.W2); d.line([(x + 29, y), (x + 29, y + 29)], fill=P.W2)
    if rng.random() < .5:               # Wein oder Bougainvillea über eine Ecke
        ranke(d, x + 2, y + 2, 16, 10, rng, C.BOUG if rng.random() < .6 else None)


def d_butan(im, d, x, y, rng):          # Gasflaschen
    for i in range(int(rng.integers(1, 4))):
        d.ellipse([x + i * 7, y, x + i * 7 + 6, y + 6], fill=P.ORANGE, outline=dunkel(P.ORANGE, .6)); d.rectangle([x + i * 7 + 2, y + 2, x + i * 7 + 4, y + 4], fill=(90, 90, 96))


def d_beet(im, d, x, y, rng):           # langer Pflanzkasten
    d.rectangle([x, y + 3, x + 29, y + 9], fill=C.TOPF[1], outline=C.TOPF[2])
    for i in range(0, 28, 4):
        d.ellipse([x + i, y, x + i + 6, y + 7], fill=wahl(rng, [C.BLATT[1], C.BLATT[2]]), outline=C.BLATT[3])
        if rng.random() < .6: d.point((x + i + 2, y + 2), fill=wahl(rng, [C.GERANIE[0], C.GERANIE[1], P.YELLOW, C.BOUG[1]]))


def d_geruempel(im, d, x, y, rng):
    d.rectangle([x, y + 3, x + 8, y + 10], fill=P.W1, outline=P.W3); d.line([(x + 1, y + 6), (x + 7, y + 6)], fill=P.W2)
    d.rectangle([x + 10, y, x + 17, y + 6], fill=wahl(rng, [P.BLUE, (96, 150, 90), P.RED]), outline=INK)
    d.ellipse([x + 9, y + 8, x + 15, y + 13], fill=(60, 64, 72), outline=INK)


def d_becken(im, d, x, y, rng):          # kleines Tauchbecken
    d.rectangle([x, y, x + 39, y + 23], fill=P.OC, outline=INK)
    d.rectangle([x + 3, y + 3, x + 36, y + 20], fill=P.O2, outline=P.O4)
    d.rectangle([x + 4, y + 4, x + 35, y + 6], fill=P.O3)
    for a, b in ((8, 9), (20, 13), (27, 8), (13, 16)): d.line([(x + a, y + b), (x + a + 4, y + b)], fill=P.O0)
    d.rectangle([x + 31, y + 1, x + 34, y + 5], fill=(190, 194, 200), outline=(120, 124, 130))


# Name: (Breite, Höhe, Funktion, Schattenlänge, Gewicht, nur Terrasse)
DACHZEUG = {
    'waesche': (41, 13, d_waesche, 2, 5, False), 'toepfe': (19, 14, d_toepfe, 2, 5, False), 'liegestuhl': (11, 27, d_liege, 1, 3, True),
    'wassertank': (20, 16, d_tank, 4, 4, False), 'antenne': (13, 23, d_antenne, 0, 4, False), 'schuessel': (12, 13, d_schuessel, 2, 4, False),
    'klima': (16, 11, d_klima, 3, 5, False), 'solar': (22, 19, d_solar, 3, 3, False), 'solarstrom': (32, 18, d_pv, 2, 1, False),
    'dachluke': (12, 12, d_luke, 2, 3, False), 'pergola': (44, 30, d_pergola, 3, 2, True), 'aufbau': (28, 30, d_aufbau, 6, 3, False),
    'kamin': (10, 11, d_kamin, 4, 4, False), 'tisch': (27, 27, d_tisch, 1, 3, True), 'schirmtisch': (34, 36, d_schirmtisch, 3, 2, True),
    'gasflaschen': (21, 7, d_butan, 2, 2, False), 'becken': (40, 24, d_becken, 0, 0, True), 'beet': (30, 10, d_beet, 2, 2, True), 'geruempel': (18, 14, d_geruempel, 2, 2, False),
}


# ------------------------------------------------------------------ Pflanzen an der Wand
def ranke(d, x, y, w, h, rng, farben=None, dichte=1.0):
    """Blütenwolke (Bougainvillea) oder Weinlaub in den Kasten (x, y, w, h)."""
    f = farben
    n = max(3, int(w * h / 14 * dichte))
    for _ in range(n):
        a, b = x + rng.random() * w, y + rng.random() * h
        if ((a - x - w / 2) / (w / 2 + .1)) ** 2 + ((b - y - h / 2) / (h / 2 + .1)) ** 2 > 1.05: continue
        r = int(rng.integers(1, 3))
        if f is None or rng.random() < .28:
            d.ellipse([a - r, b - r, a + r, b + r], fill=wahl(rng, [C.BLATT[1], C.BLATT[2], C.BLATT[2], C.BLATT[3]]))
        else:
            d.ellipse([a - r, b - r, a + r, b + r], fill=wahl(rng, [f[1], f[1], f[2], f[0]]))
            d.point((a - 1, b - 1), fill=f[0]); d.point((a + 1, b + 1), fill=f[3])


def kletterer(d, x, y0, y1, breite, rng, farben, seite=1):
    """Bougainvillea: Stamm bei x von unten (y1) nach oben (y0), oben eine Wolke zur Seite `seite` (1 rechts, -1 links)."""
    yy = y1
    px = x
    while yy > y0 + 4:
        nx = px + int(rng.integers(-1, 2))
        d.line([(px, yy), (nx, yy - 3)], fill=C.DUNKELHOLZ[1]); px = nx; yy -= 3
        if rng.random() < .5: ranke(d, px - 3, yy - 2, 7, 6, rng, farben, .8)
    a = x if seite > 0 else x - breite
    ranke(d, a - 2, y0 - 3, breite + 4, 12, rng, farben, 1.3)
    ranke(d, a + (breite // 3 if seite > 0 else 0), y0 + 5, breite * 2 // 3, 8, rng, farben, 1.0)


# ------------------------------------------------------------------ Fassadenteile
def fenster(d, x, y, w, h, st, lad, rng, zustand='auf', gitter=False, sims=True, kasten=False):
    """Fenster mit Läden. (x, y) linke obere Ecke der Öffnung w x h; offene Läden stehen je 4 px daneben."""
    rah = st['rahmen']
    d.rectangle([x - 1, y - 1, x + w, y + h], fill=rah[1], outline=rah[2])
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=C.GLAS[2])
    d.rectangle([x, y, x + w - 1, y + 1], fill=C.GLAS[3])                    # Schatten des Sturzes
    if rng.random() < .55:                                                    # Gardine
        d.rectangle([x, y + 2, x + w - 1, y + 2 + int(h * rng.uniform(.3, .6))], fill=(214, 220, 222))
    d.line([(x + 1, y + h - 3), (x + 3, y + h - 5)], fill=C.GLAS[1])
    d.line([(x + w // 2, y), (x + w // 2, y + h - 1)], fill=rah[1])
    if h > 10: d.line([(x, y + h // 2), (x + w - 1, y + h // 2)], fill=rah[1])
    if zustand == 'zu':
        d.rectangle([x, y, x + w - 1, y + h - 1], fill=lad[1])
        for j in range(1, h, 2): d.line([(x, y + j), (x + w - 1, y + j)], fill=lad[2])
        d.line([(x + w // 2, y), (x + w // 2, y + h - 1)], fill=dunkel(lad[2], .8)); d.line([(x, y), (x, y + h - 1)], fill=lad[0])
    elif zustand == 'rollo':                                                  # grüne Rollmatte, halb herunter
        l = int(h * rng.uniform(.45, .8))
        d.rectangle([x, y, x + w - 1, y + l], fill=lad[1])
        for j in range(0, l, 2): d.line([(x, y + j), (x + w - 1, y + j)], fill=lad[0])
        d.line([(x, y + l), (x + w - 1, y + l)], fill=lad[2])
    if zustand in ('auf', 'halb'):
        for sx in ((x - 5, x - 2), (x + w + 1, x + w + 4)):
            if zustand == 'halb' and sx[0] > x: continue
            d.rectangle([sx[0], y - 1, sx[1], y + h], fill=lad[1], outline=lad[2])
            for j in range(1, h, 2): d.line([(sx[0] + 1, y + j), (sx[1] - 1, y + j)], fill=lad[0])
        if zustand == 'halb':
            d.rectangle([x + w // 2, y, x + w - 1, y + h - 1], fill=lad[1])
            for j in range(1, h, 2): d.line([(x + w // 2, y + j), (x + w - 1, y + j)], fill=lad[2])
    if gitter:
        for i in range(x, x + w, 2): d.line([(i, y), (i, y + h - 1)], fill=C.EISEN)
        d.line([(x - 1, y + h // 3), (x + w, y + h // 3)], fill=C.EISEN); d.line([(x - 1, y + h - 2), (x + w, y + h - 2)], fill=C.EISEN)
    if sims:
        d.line([(x - 2, y + h + 1), (x + w + 1, y + h + 1)], fill=st['putz'][0]); d.line([(x - 2, y + h + 2), (x + w + 1, y + h + 2)], fill=st['putz'][3])
    if kasten:                                                                # Blumenkasten
        d.rectangle([x - 1, y + h - 1, x + w, y + h + 1], fill=C.TOPF[1], outline=C.TOPF[2])
        for i in range(x - 1, x + w + 1, 2):
            d.point((i, y + h - 2), fill=C.BLATT[1]); d.point((i + 1, y + h - 3), fill=wahl(rng, [C.GERANIE[0], C.GERANIE[1], C.BLATT[2], C.GERANIE[0]]))


def balkon(d, x, y, w, st, rng, blumen=True, tuch=True):
    """Balkon: Platte mit Oberkante y von x bis x+w-1, Eisengitter 8 px darüber, Geranien am Gitter."""
    p = st['putz']
    d.rectangle([x, y, x + w - 1, y + 2], fill=p[0], outline=None)
    d.line([(x, y + 2), (x + w - 1, y + 2)], fill=p[3]); d.line([(x + 1, y + 3), (x + w - 2, y + 3)], fill=p[4])
    d.point((x, y + 3), fill=p[3]); d.point((x + w - 1, y + 3), fill=p[3])
    d.line([(x + 2, y + 4), (x + w - 2, y + 4)], fill=p[2])                   # Schlagschatten auf der Wand
    for i in range(x, x + w, 2): d.line([(i, y - 7), (i, y - 1)], fill=C.EISEN)
    d.line([(x, y - 8), (x + w - 1, y - 8)], fill=C.EISEN); d.line([(x, y - 1), (x + w - 1, y - 1)], fill=C.EISEN)
    d.line([(x, y - 5), (x + w - 1, y - 5)], fill=(70, 74, 80))
    if tuch and rng.random() < .3:                                            # Handtuch über dem Gitter
        c = wahl(rng, C.STOFFE); a = x + int(rng.integers(2, max(3, w - 8)))
        d.rectangle([a, y - 8, a + 5, y - 2], fill=c); d.line([(a, y - 5), (a + 5, y - 5)], fill=dunkel(c, .8))
    if blumen:
        for a in range(x + 2, x + w - 3, 7):
            if rng.random() < .65:
                f = wahl(rng, [C.GERANIE[0], C.GERANIE[0], C.GERANIE[1], C.BOUG[1]])
                d.rectangle([a, y - 4, a + 3, y - 2], fill=C.TOPF[1])
                d.rectangle([a - 1, y - 7, a + 4, y - 5], fill=C.BLATT[2]); d.point((a, y - 8), fill=C.BLATT[1]); d.point((a + 3, y - 8), fill=C.BLATT[2])
                for q in ((a - 1, y - 7), (a + 2, y - 8), (a + 4, y - 6), (a + 1, y - 6)): d.point(q, fill=f)
                if rng.random() < .4: d.line([(a + 1, y - 1), (a + 1, y + 1 + int(rng.integers(0, 3)))], fill=C.BLATT[2])


def tuer(d, x, y, w, h, farbe, st, rng, art='blatt'):
    """Haustür: (x, y) linke obere Ecke des Blatts, w x h; Unterkante = Boden. art: blatt, doppel, bogen, offen, perlen, tor"""
    rah = st['rahmen']
    if art == 'bogen':
        d.pieslice([x - 1, y - w // 2 - 1, x + w, y + w // 2 + 1], 180, 360, fill=rah[1], outline=rah[2])
        d.pieslice([x, y - w // 2, x + w - 1, y + w // 2], 180, 360, fill=farbe[1])
        d.line([(x + w // 2, y - w // 2), (x + w // 2, y)], fill=farbe[2])
    d.rectangle([x - 1, y - 1, x + w, y + h - 1], fill=rah[1], outline=rah[2])
    if art in ('offen', 'perlen'):
        d.rectangle([x, y, x + w - 1, y + h - 1], fill=C.INNEN[2])
        d.rectangle([x, y + h - 5, x + w - 1, y + h - 1], fill=C.INNEN[1])
        if art == 'perlen':                                                   # Perlenvorhang: Schnüre in wiederkehrenden Farben
            f = [(226, 204, 140), (240, 232, 210), (226, 204, 140), (150, 190, 200), (226, 204, 140), (222, 130, 100)]
            for i in range(x, x + w):
                c = f[(i - x) % len(f)]
                d.line([(i, y), (i, y + h - 2 - (i % 3))], fill=c)
                for j in range(y + 2 + (i * 2) % 5, y + h - 2, 5): d.point((i, j), fill=dunkel(c, .72))
        return
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=farbe[1])
    d.line([(x, y), (x, y + h - 1)], fill=farbe[0]); d.line([(x + w - 1, y), (x + w - 1, y + h - 1)], fill=farbe[2])
    if art in ('doppel', 'bogen', 'tor'):
        d.line([(x + w // 2, y), (x + w // 2, y + h - 1)], fill=farbe[2])
        for a in (x + 2, x + w // 2 + 2):
            b = a + w // 2 - 4
            if b - a >= 1:
                d.rectangle([a, y + 2, b, y + h // 2 - 2], outline=farbe[2]); d.rectangle([a, y + h // 2 + 1, b, y + h - 3], outline=farbe[2])
        d.point((x + w // 2 - 1, y + h // 2), fill=C.MESSING[0]); d.point((x + w // 2 + 1, y + h // 2), fill=C.MESSING[0])
        if art == 'tor':
            for j in range(y + 3, y + h - 2, 5):
                d.point((x + 1, j), fill=C.EISEN); d.point((x + w - 2, j), fill=C.EISEN)
    else:
        if h >= 20:                                                           # Oberlicht mit Gitter
            d.rectangle([x + 1, y + 1, x + w - 2, y + 4], fill=C.GLAS[2]); d.line([(x + w // 2, y + 1), (x + w // 2, y + 4)], fill=C.EISEN)
            o = 6
        else: o = 1
        d.rectangle([x + 2, y + o + 1, x + w - 3, y + o + (h - o) // 2 - 1], outline=farbe[2])
        d.rectangle([x + 2, y + o + (h - o) // 2 + 1, x + w - 3, y + h - 3], outline=farbe[2])
        d.point((x + w - 3, y + o + (h - o) // 2), fill=C.MESSING[0])
    d.line([(x - 2, y + h - 1), (x + w + 1, y + h - 1)], fill=st['putz'][3])   # Schwelle


def fallrohr(d, x, y0, y1, farbe=(150, 120, 96)):
    d.line([(x, y0), (x, y1)], fill=farbe); d.line([(x + 1, y0), (x + 1, y1)], fill=dunkel(farbe, .7))
    for j in range(y0 + 6, y1 - 2, 14): d.line([(x - 1, j), (x + 2, j)], fill=dunkel(farbe, .55))
    d.line([(x + 1, y1), (x + 3, y1)], fill=dunkel(farbe, .7))


def hausnummer(d, x, y, rng):
    f = wahl(rng, [C.BLAU[1], (250, 248, 240), C.GRUEN[1]])
    d.rectangle([x, y, x + 5, y + 4], fill=f, outline=dunkel(f, .6))
    z = (255, 255, 255) if f != (250, 248, 240) else C.BLAU[2]
    d.line([(x + 1, y + 1), (x + 1, y + 3)], fill=z); d.point((x + 3, y + 1), fill=z); d.point((x + 4, y + 2), fill=z); d.point((x + 3, y + 3), fill=z)


def wandlampe(d, x, y):
    d.line([(x, y), (x + 3, y)], fill=C.EISEN); d.line([(x + 3, y), (x + 3, y + 1)], fill=C.EISEN)
    d.rectangle([x + 2, y + 2, x + 4, y + 5], fill=(250, 232, 160), outline=C.EISEN); d.point((x + 3, y + 6), fill=C.EISEN)


def klima_wand(d, x, y):
    d.rectangle([x, y, x + 9, y + 6], fill=(232, 232, 228), outline=(110, 114, 120))
    d.ellipse([x + 2, y + 1, x + 6, y + 5], fill=(150, 154, 160), outline=(110, 114, 120)); d.point((x + 4, y + 3), fill=(232, 232, 228))
    d.line([(x + 8, y + 7), (x + 8, y + 12)], fill=(176, 170, 156))                                  # Tropfspur


def kabel(d, x0, y0, x1, y1, durchhang=3, farbe=(58, 60, 66)):
    n = max(2, int(abs(x1 - x0) / 3))
    pts = [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + durchhang * math.sin(math.pi * i / n)) for i in range(n + 1)]
    d.line(pts, fill=farbe)
    return pts


def markise(d, x, y, w, h, farbe, streifen=None, zacken=True):
    """Markise von vorn: Kasten (x, y, w, h), darunter 2 px Volant. farbe und streifen sind Dreierreihen."""
    for i in range(w):
        c = farbe if streifen is None or (i // 4) % 2 == 0 else streifen
        d.line([(x + i, y), (x + i, y + h - 1)], fill=c[1])
        d.point((x + i, y), fill=c[0]); d.point((x + i, y + 1), fill=c[0])
        d.point((x + i, y + h - 1), fill=c[2])
        if zacken:
            d.point((x + i, y + h), fill=c[1])
            if i % 4 != 3: d.point((x + i, y + h + 1), fill=c[1] if i % 4 != 1 else c[2])
            if i % 4 == 1: d.point((x + i, y + h + 2), fill=c[2])
    d.line([(x, y), (x, y + h)], fill=dunkel(farbe[2], .8)); d.line([(x + w - 1, y), (x + w - 1, y + h)], fill=dunkel(farbe[2], .8))
    d.line([(x, y - 1), (x + w - 1, y - 1)], fill=dunkel(farbe[2], .7))


def ausleger(d, x, y, name, grund, seite=1):
    """Hängeschild an einem Eisenarm: Aufhängung an der Wand bei (x, y), Tafel 13 x 13 zur Seite."""
    a = x if seite > 0 else x - 14
    d.line([(x, y), (x + seite * 14, y)], fill=C.EISEN); d.line([(x, y + 4), (x + seite * 5, y)], fill=C.EISEN)
    d.rectangle([a + 1, y + 2, a + 13, y + 14], fill=grund[1], outline=grund[2])
    d.line([(a + 2, y + 3), (a + 12, y + 3)], fill=grund[0])
    zw, zh = zeichen_mass(name)
    zeichen(d, a + 7 - zw // 2, y + 9 - zh // 2, name, (255, 250, 236) if sum(grund[1]) < 420 else INK, C.GELB[1])
    d.point((a + 3, y + 1), fill=C.EISEN); d.point((a + 11, y + 1), fill=C.EISEN)


# ------------------------------------------------------------------ Auslagen vor der Tür: fn(d, x, y, rng), Fuß mittig bei (x, y); Breite in AUSLAGEN
def a_kleider(d, x, y, rng):
    d.line([(x - 10, y - 19), (x + 10, y - 19)], fill=(150, 154, 160))
    for px in (x - 10, x + 10):
        d.line([(px, y - 19), (px, y)], fill=(110, 114, 120)); d.line([(px - 2, y), (px + 2, y)], fill=(70, 74, 80))
    for i in range(-8, 8, 4):
        c = wahl(rng, C.STOFFE); l = int(rng.integers(9, 15))
        d.point((x + i + 1, y - 18), fill=INK)
        d.rectangle([x + i, y - 17, x + i + 2, y - 17 + l], fill=c); d.line([(x + i + 2, y - 16), (x + i + 2, y - 17 + l)], fill=dunkel(c, .8))
        if rng.random() < .4: d.line([(x + i, y - 13), (x + i + 2, y - 13)], fill=hell(c, 40))


def a_koerbe(d, x, y, rng):
    for i, (ox, oy, r) in enumerate(((-5, 0, 5), (5, 0, 4), (0, -6, 4))):
        s = C.STROH
        d.ellipse([x + ox - r, y + oy - r - 2, x + ox + r, y + oy], fill=s[1], outline=s[3])
        d.ellipse([x + ox - r + 1, y + oy - r - 2, x + ox + r - 1, y + oy - r + 1], fill=s[3] if i < 2 else s[2])
        for j in range(-r + 2, r - 1, 2): d.point((x + ox + j, y + oy - 2), fill=s[2])
        d.point((x + ox - r + 2, y + oy - 3), fill=s[0])


def a_postkarten(d, x, y, rng):
    d.line([(x, y - 23), (x, y)], fill=(110, 114, 120)); d.line([(x - 3, y), (x + 3, y)], fill=(70, 74, 80)); d.point((x, y - 24), fill=INK)
    for j in range(4):
        for i in (-4, 1):
            c = wahl(rng, [P.BLUE, P.TEAL, P.ORANGE, P.YELLOW, P.RED, (250, 246, 236), P.M3])
            d.rectangle([x + i, y - 22 + j * 5, x + i + 3, y - 19 + j * 5], fill=c, outline=(250, 246, 236))


def a_keramik(d, x, y, rng):
    for ox in (-7, 0, 7):
        k = int(rng.integers(0, 3))
        if k == 0:
            d.ellipse([x + ox - 3, y - 7, x + ox + 3, y], fill=(250, 248, 240), outline=C.BLAU[2]); d.ellipse([x + ox - 1, y - 5, x + ox + 1, y - 2], fill=C.BLAU[1])
        elif k == 1:
            d.rectangle([x + ox - 2, y - 9, x + ox + 2, y], fill=C.TOPF[1], outline=C.TOPF[2]); d.line([(x + ox - 2, y - 6), (x + ox + 2, y - 6)], fill=C.BLAU[1]); d.rectangle([x + ox - 1, y - 11, x + ox + 1, y - 9], fill=C.TOPF[0])
        else:
            d.ellipse([x + ox - 3, y - 5, x + ox + 3, y], fill=C.TUERKIS[1], outline=C.TUERKIS[2]); d.line([(x + ox - 2, y - 4), (x + ox + 2, y - 4)], fill=C.GELB[1])


def a_huete(d, x, y, rng):
    d.line([(x, y - 22), (x, y)], fill=P.W2); d.line([(x - 3, y), (x + 3, y)], fill=P.W3)
    for j in range(4):
        ox = (-4, 4, -3, 3)[j]; yy = y - 20 + j * 5; s = C.STROH if rng.random() < .7 else (P.WH0, P.WH1, P.WH3, P.WH3)
        d.ellipse([x + ox - 5, yy - 1, x + ox + 5, yy + 2], fill=s[1], outline=s[3]); d.rectangle([x + ox - 2, yy - 3, x + ox + 2, yy], fill=s[0], outline=s[3])
        d.line([(x + ox - 2, yy), (x + ox + 2, yy)], fill=wahl(rng, [P.RED, C.BLAU[1], INK, C.BOUG[1]]))


def a_taschen(d, x, y, rng):
    d.line([(x - 9, y - 19), (x + 9, y - 19)], fill=P.W2)
    for px in (x - 9, x + 9): d.line([(px, y - 19), (px, y)], fill=P.W3)
    for j, yy in enumerate((y - 17, y - 8)):
        for i in range(-7, 6, 5):
            c = wahl(rng, [C.HOLZ[1], C.DUNKELHOLZ[1], (60, 50, 44), C.HOLZ[0], C.ROT[1]])
            d.arc([x + i, yy - 2, x + i + 3, yy + 2], 180, 360, fill=dunkel(c, .7))
            d.rectangle([x + i - 1, yy + 1, x + i + 3, yy + 6], fill=c, outline=dunkel(c, .6)); d.point((x + i + 1, yy + 3), fill=C.MESSING[0])


def a_bilder(d, x, y, rng):
    d.line([(x - 5, y), (x - 1, y - 18)], fill=P.W2); d.line([(x + 5, y), (x + 1, y - 18)], fill=P.W2); d.line([(x - 5, y - 4), (x + 5, y - 4)], fill=P.W3)
    d.rectangle([x - 6, y - 17, x + 6, y - 5], fill=(250, 246, 236), outline=P.W3)
    d.rectangle([x - 5, y - 16, x + 5, y - 11], fill=wahl(rng, [P.M2, P.BLUE, P.ORANGE, P.PINK])); d.rectangle([x - 5, y - 10, x + 5, y - 6], fill=wahl(rng, [P.M4, P.Y2, P.V2, P.T1]))
    d.ellipse([x + 1, y - 15, x + 4, y - 12], fill=P.YELLOW)


def a_flaschen(d, x, y, rng):
    d.rectangle([x - 8, y - 7, x + 8, y], fill=P.W1, outline=P.W3); d.line([(x - 7, y - 3), (x + 7, y - 3)], fill=P.W2)
    for i in range(-6, 7, 3):
        c = wahl(rng, [(46, 96, 62), (92, 56, 30), (40, 60, 44), (150, 40, 50), C.GELB[1]])
        d.rectangle([x + i, y - 12, x + i + 1, y - 7], fill=c); d.point((x + i, y - 13), fill=C.MESSING[0])


def a_fass(d, x, y, rng):
    d.rectangle([x - 5, y - 13, x + 5, y], fill=C.HOLZ[1], outline=C.DUNKELHOLZ[2])
    d.rectangle([x - 6, y - 10, x + 6, y - 3], fill=C.HOLZ[1], outline=C.DUNKELHOLZ[2])
    d.line([(x - 3, y - 12), (x - 3, y - 1)], fill=C.HOLZ[0]); d.line([(x + 3, y - 12), (x + 3, y - 1)], fill=C.HOLZ[2])
    for j in (y - 11, y - 2, y - 7): d.line([(x - 5, j), (x + 5, j)], fill=(70, 66, 62))
    d.ellipse([x - 5, y - 16, x + 5, y - 11], fill=C.HOLZ[0], outline=C.DUNKELHOLZ[2])


def a_obst(d, x, y, rng):
    for k, ox in enumerate((-8, 8)):
        d.polygon([(x + ox - 7, y - 9), (x + ox + 7, y - 9), (x + ox + 7, y), (x + ox - 7, y)], fill=P.W1, outline=P.W3)
        f = wahl(rng, [(P.ORANGE, P.YELLOW), (P.RED, (150, 190, 70)), ((120, 180, 70), P.YELLOW), (P.RED, P.ORANGE)])
        for j in range(3):
            for i in range(-5, 6, 3):
                d.rectangle([x + ox + i, y - 8 + j * 3, x + ox + i + 1, y - 7 + j * 3], fill=f[(i + j) % 2])
    d.line([(x - 15, y), (x + 15, y)], fill=P.W3)


def a_tafel(d, x, y, rng):
    d.polygon([(x - 5, y), (x - 4, y - 15), (x + 4, y - 15), (x + 5, y)], fill=P.W2, outline=P.W3)
    d.rectangle([x - 3, y - 14, x + 3, y - 3], fill=(44, 62, 54))
    for j in range(y - 13, y - 4, 2): kritzel(d, x - 2, x + 3, j, wahl(rng, [(236, 236, 226), (236, 236, 226), P.YELLOW, P.PINK]), rng)


def a_karte(d, x, y, rng):
    d.line([(x, y - 14), (x, y)], fill=C.EISEN); d.line([(x - 3, y), (x + 3, y)], fill=C.EISEN)
    d.rectangle([x - 4, y - 19, x + 4, y - 9], fill=(250, 246, 236), outline=C.DUNKELHOLZ[1])
    for j in range(y - 17, y - 10, 2): kritzel(d, x - 2, x + 3, j, (110, 100, 90), rng)


def a_kuebel(d, x, y, rng):
    d.rectangle([x - 4, y - 6, x + 4, y], fill=C.TOPF[1], outline=C.TOPF[2]); d.line([(x - 4, y - 6), (x + 4, y - 6)], fill=C.TOPF[0])
    d.ellipse([x - 6, y - 18, x + 6, y - 6], fill=C.BLATT[2], outline=C.BLATT[3])
    d.ellipse([x - 4, y - 17, x + 1, y - 11], fill=C.BLATT[1]); d.point((x - 2, y - 15), fill=C.BLATT[0])
    if rng.random() < .5:
        for _ in range(5): d.point((x + int(rng.integers(-4, 5)), y - 8 - int(rng.integers(0, 9))), fill=wahl(rng, [C.GERANIE[0], C.BOUG[1], (255, 255, 255)]))


def a_seil(d, x, y, rng):
    for px in (x - 10, x + 10):
        d.rectangle([px - 1, y - 11, px, y], fill=C.MESSING[1]); d.point((px - 1, y - 12), fill=C.MESSING[0]); d.line([(px - 2, y), (px + 1, y)], fill=C.MESSING[2])
    kabel(d, x - 9, y - 9, x + 9, y - 9, 4, C.WEINROT[1])


def a_stapel(d, x, y, rng):             # gestapelte Stühle
    c = wahl(rng, [(232, 232, 228), C.HOLZ[1], (70, 74, 80)])
    for j in range(4): d.rectangle([x - 4, y - 5 - j * 3, x + 3, y - 3 - j * 3], fill=c, outline=dunkel(c, .6))
    d.line([(x - 4, y - 2), (x - 4, y)], fill=dunkel(c, .6)); d.line([(x + 3, y - 2), (x + 3, y)], fill=dunkel(c, .6))
    d.rectangle([x + 2, y - 20, x + 3, y - 14], fill=c, outline=dunkel(c, .6))


def a_vitrine(d, x, y, rng):
    d.rectangle([x - 7, y - 7, x + 7, y], fill=C.DUNKELHOLZ[1], outline=C.DUNKELHOLZ[2])
    d.rectangle([x - 7, y - 16, x + 7, y - 7], fill=C.GLAS[0], outline=C.MESSING[2])
    for _ in range(7): d.point((x + int(rng.integers(-5, 6)), y - 9 - int(rng.integers(0, 6))), fill=wahl(rng, [C.MESSING[0], C.MESSING[1], C.TUERKIS[1], (255, 255, 255)]))
    d.line([(x - 5, y - 14), (x - 2, y - 14)], fill=(255, 255, 255))


def a_eistuete(d, x, y, rng):
    d.line([(x - 2, y), (x + 2, y)], fill=C.EISEN)
    d.polygon([(x - 4, y - 11), (x + 4, y - 11), (x, y - 1)], fill=C.STROH[1], outline=C.STROH[3])
    for ox, oy, c in ((-3, -14, C.ROSA[1]), (3, -14, C.MINZE[1]), (0, -18, (250, 240, 214))):
        d.ellipse([x + ox - 3, y + oy - 3, x + ox + 3, y + oy + 3], fill=c, outline=dunkel(c, .7)); d.point((x + ox - 1, y + oy - 1), fill=(255, 255, 255))


def a_kisten(d, x, y, rng):
    for j in range(int(rng.integers(1, 4))):
        c = wahl(rng, [P.BLUE, P.RED, (96, 150, 90), P.YELLOW, C.HOLZ[1]])
        d.rectangle([x - 6 + (j % 2), y - 5 - j * 5, x + 5 + (j % 2), y - j * 5], fill=c, outline=dunkel(c, .55)); d.line([(x - 4, y - 3 - j * 5), (x + 3, y - 3 - j * 5)], fill=dunkel(c, .75))


def a_decken(d, x, y, rng):             # Stapel gefalteter Tücher auf einem Tisch
    d.rectangle([x - 9, y - 6, x + 9, y - 5], fill=P.W1, outline=P.W3)
    for px in (x - 8, x + 8): d.line([(px, y - 5), (px, y)], fill=P.W3)
    for i in (-7, -1, 5):
        for j in range(int(rng.integers(2, 5))):
            c = wahl(rng, C.STOFFE); d.rectangle([x + i, y - 8 - j * 2, x + i + 4, y - 7 - j * 2], fill=c); d.point((x + i + 4, y - 7 - j * 2), fill=dunkel(c, .75))


def a_tischchen(d, x, y, rng):          # Stehtisch mit zwei Hockern (von der Seite)
    d.rectangle([x - 5, y - 13, x + 5, y - 12], fill=P.W0, outline=P.W3); d.line([(x, y - 11), (x, y)], fill=C.EISEN); d.line([(x - 3, y), (x + 3, y)], fill=C.EISEN)
    for px in (x - 10, x + 10):
        d.rectangle([px - 2, y - 8, px + 2, y - 7], fill=P.W1, outline=P.W3); d.line([(px, y - 6), (px, y)], fill=C.EISEN)


AUSLAGEN = {
    'kleider': (24, a_kleider), 'koerbe': (20, a_koerbe), 'postkarten': (10, a_postkarten), 'keramik': (22, a_keramik), 'huete': (14, a_huete),
    'taschen': (22, a_taschen), 'bilder': (14, a_bilder), 'flaschen': (18, a_flaschen), 'fass': (14, a_fass), 'obst': (32, a_obst),
    'tafel': (12, a_tafel), 'karte': (10, a_karte), 'kuebel': (14, a_kuebel), 'seil': (24, a_seil), 'stapel': (10, a_stapel),
    'vitrine': (16, a_vitrine), 'eistuete': (10, a_eistuete), 'kisten': (14, a_kisten), 'decken': (20, a_decken), 'tischchen': (26, a_tischchen),
}
