"""Moebel, Boeden und Wanddeko der Welt Dschungelabenteuer (Park Imaginelane), Teil 1: Sandstein, Hieroglyphen, Fackeln, Pflanzen, Tueren,
Tempel- und Lagerstuecke, Kueche, Medizin. Aufbau wie tools/ibiza/infurn.py: Moebel fn(room, x, y, w, h), Wanddeko fn(room, d, im, px, py, pw, ph).
Neue Bodenarten und Wandstile werden beim Import in die Tabellen von inroom eingetragen (FLOORS, WALLS, SCENERY); gemalt werden die Boeden hier
(_boden), inroom._floor ruft fuer alles andere weiter die eigene Malroutine. tools/ibiza/* bleibt unveraendert.
Keine Schrift, keine Marken; Figuren in den Szenen der Themenfahrt sind mechanische Figuren aus Stein und Gold, keine Menschen."""
import math
import numpy as np
from PIL import Image, ImageDraw
import inroom
import noise as N, pal as P
from inroom import T, dark, lite
import infurn as F, infurn2 as G

INK = P.INK
SAND0, SAND1, SAND2, SAND3 = (240, 220, 178), (222, 198, 152), (190, 162, 116), (142, 116, 80)
GRAB0, GRAB1, GRAB2 = (150, 124, 94), (128, 104, 78), (92, 72, 54)
FELS0, FELS1, FELS2 = (140, 134, 120), (118, 112, 100), (84, 80, 72)
OCKER, ROT, LAPIS, TUERKIS = (198, 142, 62), (170, 78, 50), (44, 84, 150), (64, 160, 150)
GOLD, GOLD2, KOHLE = (232, 190, 86), (170, 126, 46), (40, 34, 30)
MOOS, BLATT0, BLATT1, BLATT2 = (104, 140, 84), (110, 176, 90), (70, 140, 76), (40, 96, 60)
BAMBUS, HOLZ, DHOLZ, LEINEN = (206, 170, 100), (150, 104, 62), (96, 66, 44), (226, 214, 180)
FLAMME = ((255, 120, 40), (255, 196, 70), (255, 244, 200))
STAHL = (190, 196, 204)

# ====================== Boeden ======================
BODEN = {
    "sandstein": (SAND0, SAND1, SAND2), "grabstein": (GRAB0, GRAB1, GRAB2), "mosaik": (SAND0, LAPIS, GOLD), "lehm": ((190, 152, 110), (176, 138, 98), (140, 106, 74)),
    "moos": (FELS0, FELS1, FELS2), "bambus": ((222, 190, 124), (206, 172, 106), (160, 126, 70)), "matte": ((214, 190, 134), (196, 170, 114), (150, 124, 78)),
    "gitter": ((150, 156, 164), (60, 62, 68), (28, 28, 32)), "graben": ((58, 52, 48), (44, 40, 38), (30, 28, 28)),
    "kanal": ((96, 170, 150), (52, 118, 112), (30, 82, 86)), "rinne-h": (FELS0, FELS1, FELS2), "rinne-v": (FELS0, FELS1, FELS2),
    "fels": ((132, 124, 108), (112, 104, 92), (80, 74, 66)), "laub": (BLATT0, BLATT1, BLATT2), "goldsand": ((244, 214, 130), (232, 196, 104), (196, 156, 70)),
}
inroom.FLOORS.update(BODEN)
inroom.SCENERY.update({"kanal", "laub"})
inroom.WALLS.update({
    "sandstein": ((232, 208, 162), None, (164, 134, 92), "stone"), "grab": ((160, 132, 98), None, (100, 80, 58), "stone"),
    "felswand": ((134, 128, 114), None, (84, 80, 72), "stone"), "lehmwand": ((208, 162, 114), (188, 140, 94), (130, 92, 60), None),
    "zeltwand": ((224, 212, 178), (206, 192, 156), (150, 136, 100), "panel"), "klinik": ((244, 248, 246), (206, 228, 222), (150, 180, 172), None),
})


def _boden(rgb, m, kind, X, Y):
    c0, c1, c2 = BODEN[kind]
    h1 = N.hash2(X, Y, 811)
    if kind in ("sandstein", "grabstein"):
        row = Y // 32; xo = X + (row % 2) * 24
        rgb[m] = c1
        v = N.hash2(xo // 48, row, 812)
        rgb[m & (v > 0.62)] = c0
        rgb[m & (v < 0.14)] = dark(c1, 0.94)
        rgb[m & ((Y % 32 == 0) | (xo % 48 == 0))] = c2
        rgb[m & ((Y % 32 == 1) | (xo % 48 == 1))] = lite(c0, 8)
        rgb[m & (h1 < 0.018)] = c2
    elif kind == "mosaik":
        # jedes Zeichen liegt ganz in seinem Feld (Schachbrett aus Raute und Stein): kein Rand schneidet das Muster an
        dia = np.abs(X % 32 - 16) + np.abs(Y % 32 - 16); raute = (X // 32 + Y // 32) % 2 == 0
        rgb[m] = SAND1; rgb[m & ~raute] = SAND0
        rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = SAND2
        rgb[m & raute & (dia < 12)] = c1; rgb[m & raute & (dia < 12) & (dia > 9)] = c2; rgb[m & raute & (dia < 4)] = c2
        rgb[m & ~raute & (dia < 4)] = TUERKIS
    elif kind == "lehm":
        v = N.fbm(X, Y, 54, 816, 3)
        rgb[m] = c1; rgb[m & (v > 0.58)] = c0; rgb[m & (v < 0.38)] = dark(c1, 0.92)
        rgb[m & (h1 < 0.02)] = c2; rgb[m & (h1 > 0.992)] = lite(c0, 20)
    elif kind in ("moos", "rinne-h", "rinne-v", "fels"):
        d1, d2, ox, oy, idv = N.cells(X, Y, 30, 817)
        rgb[m] = c1; rgb[m & (idv > 0.6)] = c0; rgb[m & (idv < 0.2)] = dark(c1, 0.92)
        fuge = (d2 - d1) < 2.2
        rgb[m & fuge] = c2
        if kind != "fels":
            gruen = N.fbm(X, Y, 60, 818, 2)
            rgb[m & fuge & (gruen > 0.42)] = MOOS
            rgb[m & (gruen > 0.66)] = MOOS; rgb[m & (gruen > 0.72)] = dark(MOOS, 0.84)
            rgb[m & (gruen > 0.66) & (h1 < 0.08)] = BLATT0
        else:
            rgb[m & (h1 < 0.03)] = c2
        if kind in ("rinne-h", "rinne-v"):
            q = (Y if kind == "rinne-h" else X) % 32; l = (X if kind == "rinne-h" else Y)
            rgb[m & (q >= 10) & (q <= 21)] = FELS2
            w = m & (q >= 12) & (q <= 19)
            rgb[w] = (64, 150, 168); rgb[w & (((l + q * 3) % 14) < 4)] = (120, 196, 206); rgb[w & (q == 12)] = (40, 104, 124)
    elif kind == "bambus":
        rgb[m] = c1
        rgb[m & (N.hash2(X // 8, (Y + (X // 8) * 13) // 44, 819) > 0.55)] = c0
        rgb[m & (X % 8 == 0)] = c2
        rgb[m & ((Y + (X // 8) * 13) % 44 < 2)] = c2
    elif kind == "matte":
        rgb[m] = c1
        rgb[m & (((X // 4) + (Y // 4)) % 2 == 0)] = c0
        rgb[m & ((X % 4 == 0) & ((Y // 4) % 2 == 0)) | m & ((Y % 4 == 0) & ((X // 4) % 2 == 1))] = c2
        rgb[m & ((X % 64 < 2) | (Y % 64 < 2))] = dark(c2, 0.85)
    elif kind == "gitter":
        rgb[m] = c2
        rgb[m & ((X + Y) % 6 == 0)] = c1; rgb[m & ((X - Y) % 6 == 0)] = c1
        rgb[m & ((X % 32 < 2) | (Y % 32 < 2))] = c0
        rgb[m & ((X % 32 == 2) | (Y % 32 == 2))] = dark(c0, 0.7)
    elif kind == "graben":
        rgb[m] = c1; rgb[m & (h1 < 0.1)] = c0; rgb[m & (h1 > 0.93)] = c2
    elif kind == "kanal":
        v = N.fbm(X, Y, 40, 820, 2); v2 = N.fbm(X + 200, Y, 36, 821, 2)
        rgb[m] = c1; rgb[m & (v > 0.58)] = c2
        rgb[m & ((np.abs(v - 0.5) < 0.012) | (np.abs(v2 - 0.5) < 0.01))] = c0
        rgb[m & (N.hash2(X // 5, Y // 2, 822) < 0.012) & (Y % 2 == 0)] = lite(c0, 40)
    elif kind == "laub":                      # Blick ins Kronendach bzw. dichtes Unterholz (nicht begehbar)
        d1, d2, ox, oy, idv = N.cells(X, Y, 13, 823)
        rgb[m] = c1; rgb[m & ((ox + oy) < -2)] = c0; rgb[m & ((ox + oy) > 3)] = c2; rgb[m & (d2 - d1 < 1.3)] = dark(c2, 0.8)
        rgb[m & (N.fbm(X, Y, 90, 824, 2) > 0.62)] = dark(c2, 0.9)
    elif kind == "goldsand":
        rgb[m] = c1; rgb[m & (N.fbm(X, Y, 50, 825, 2) > 0.58)] = c0; rgb[m & (h1 < 0.04)] = c2; rgb[m & (h1 > 0.985)] = (255, 250, 220)


if not getattr(inroom, "_boden_dschungel", False):
    _vorher = inroom._floor

    def _floor(rgb, m, kind, X, Y):
        if kind in BODEN: _boden(rgb, m, kind, X, Y)
        else: _vorher(rgb, m, kind, X, Y)
    inroom._floor = _floor
    inroom._boden_dschungel = True


def laubbild(w, h, ox=0, oy=0):
    """Laubflaeche als Bild (fuer Wandfelder ausserhalb offener Bauten)"""
    Y, X = np.mgrid[oy:oy + h, ox:ox + w]
    rgb = np.zeros((h, w, 3), np.uint8)
    _boden(rgb, np.ones((h, w), bool), "laub", X, Y)
    return Image.fromarray(rgb, "RGB")


# ====================== Kleinteile ======================
def flamme(d, x, y, k=1.0):
    """Flamme mit Fuss bei (x, y)"""
    d.polygon([(x - 5 * k, y), (x - 3 * k, y - 8 * k), (x, y - 15 * k), (x + 4 * k, y - 7 * k), (x + 5 * k, y)], fill=FLAMME[0])
    d.polygon([(x - 3 * k, y), (x, y - 10 * k), (x + 3 * k, y)], fill=FLAMME[1])
    d.polygon([(x - 1, y), (x, y - 5 * k), (x + 1, y)], fill=FLAMME[2])


def glyphe(d, x, y, k, col):
    """ein Zeichen in 7 x 9 Pixeln"""
    k %= 12
    if k == 0: d.ellipse([x, y + 2, x + 6, y + 6], outline=col); d.point((x + 3, y + 4), fill=col)                      # Auge
    elif k == 1: d.ellipse([x + 1, y, x + 5, y + 4], outline=col); d.line([(x + 3, y + 4), (x + 3, y + 8)], fill=col); d.line([(x, y + 5), (x + 6, y + 5)], fill=col)   # Lebensschleife
    elif k == 2: d.polygon([(x, y + 3), (x + 4, y), (x + 4, y + 8), (x + 2, y + 8)], fill=col); d.line([(x + 4, y + 2), (x + 6, y + 3)], fill=col)                     # Vogel
    elif k == 3: d.line([(x, y + 3), (x + 2, y + 1), (x + 4, y + 3), (x + 6, y + 1)], fill=col); d.line([(x, y + 6), (x + 2, y + 4), (x + 4, y + 6), (x + 6, y + 4)], fill=col)   # Wasser
    elif k == 4: d.ellipse([x + 1, y + 1, x + 5, y + 5], fill=col); d.line([(x, y + 8), (x + 6, y + 8)], fill=col)      # Sonne ueber dem Horizont
    elif k == 5: d.line([(x + 3, y), (x + 3, y + 8)], fill=col); d.line([(x + 3, y + 2), (x + 6, y)], fill=col); d.line([(x + 3, y + 5), (x, y + 3)], fill=col)        # Schilf
    elif k == 6: d.line([(x, y + 1), (x + 5, y + 1), (x + 5, y + 4), (x + 1, y + 4), (x + 1, y + 7), (x + 6, y + 7)], fill=col)                                          # Schlange
    elif k == 7: d.rectangle([x + 1, y + 1, x + 5, y + 7], outline=col); d.point((x + 3, y + 4), fill=col)              # Haus
    elif k == 8: d.polygon([(x + 3, y), (x + 6, y + 8), (x, y + 8)], outline=col)                                       # Berg
    elif k == 9: d.line([(x, y + 8), (x + 3, y), (x + 6, y + 8)], fill=col); d.line([(x + 1, y + 5), (x + 5, y + 5)], fill=col)
    elif k == 10: d.arc([x, y, x + 6, y + 8], 90, 270, fill=col); d.line([(x + 3, y), (x + 3, y + 8)], fill=col)        # Bogen
    else: d.rectangle([x + 2, y, x + 4, y + 8], fill=col); d.line([(x, y + 2), (x + 6, y + 2)], fill=col)                # Pfeiler


def blatt(d, x, y, r, ang, col, col2=None):
    """spitzes Blatt vom Fusspunkt (x, y) in Richtung ang"""
    ex, ey = x + math.cos(ang) * r, y + math.sin(ang) * r
    nx, ny = -math.sin(ang) * r * 0.28, math.cos(ang) * r * 0.28
    mx, my = (x + ex) / 2, (y + ey) / 2
    d.polygon([(x, y), (mx + nx, my + ny), (ex, ey), (mx - nx, my - ny)], fill=col, outline=col2 or dark(col, 0.62))
    d.line([(x, y), (ex, ey)], fill=col2 or dark(col, 0.62))


# ====================== Wanddeko ======================
def hieroglyphen(farbe=(124, 88, 52), band=LAPIS, kartusche=False):
    """Schriftbaender aus Bildzeichen ueber die ganze Wandflaeche, oben und unten ein farbiges Band"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 2, px + pw - 3
        b, e = py + 6, py + ph - 8
        if band:
            for v, col in ((b, band), (b + 3, GOLD), (e - 3, ROT)): d.rectangle([a, v, c, v + 1], fill=col)
            b += 7; e -= 6
        n = 0
        for v in range(int(b), int(e) - 8, 11):
            for u in range(int(a) + 2, int(c) - 6, 9):
                k = int(N.hash2(u, v, 831) * 12)
                col = farbe if N.hash2(u, v, 832) > 0.22 else (LAPIS if (u + v) % 2 else ROT)
                glyphe(d, u, v, k, col); n += 1
        if kartusche and pw >= 2 * T:
            m = px + pw / 2
            d.rounded_rectangle([m - 9, b + 1, m + 9, e - 1], 8, fill=(244, 226, 180), outline=GOLD2, width=2)
            for i, v in enumerate(range(int(b) + 5, int(e) - 10, 10)): glyphe(d, m - 3, v, i * 5 + int(px) % 7, LAPIS)
    return deco


def relief(art="figuren"):
    """Flachrelief: figuren (Prozession im Profil, mechanische Bildsprache der Graeber), inka (Stufenmaeander mit Sonnenmaske), ranken"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, b, e = px + 2, px + pw - 3, py + 7, py + ph - 8
        if art == "figuren":
            d.rectangle([a, b, c, b + 1], fill=LAPIS); d.rectangle([a, e - 1, c, e], fill=ROT)
            n = max(1, int((c - a) / 21))
            for i in range(n):
                m = a + (i + 0.5) * (c - a) / n; f = e - 3
                rock = (236, 230, 214) if i % 2 else OCKER
                d.polygon([(m - 5, f), (m + 5, f), (m + 3, f - 14), (m - 3, f - 14)], fill=rock, outline=(96, 66, 40))            # Schurz
                d.rectangle([m - 3, f - 24, m + 3, f - 14], fill=ROT, outline=(96, 66, 40))                                       # Rumpf
                d.line([(m + 3, f - 22), (m + 9, f - 18 - (i % 3) * 3)], fill=ROT, width=2); d.line([(m - 3, f - 22), (m - 8, f - 16)], fill=ROT, width=2)
                d.ellipse([m - 3, f - 32, m + 4, f - 24], fill=ROT, outline=(96, 66, 40)); d.rectangle([m - 4, f - 33, m + 2, f - 29], fill=KOHLE)
                d.point((m + 2, f - 28), fill=(250, 250, 240))
                if i % 3 == 1: d.ellipse([m + 7, f - 26 - (i % 3) * 3, m + 13, f - 20 - (i % 3) * 3], fill=GOLD, outline=GOLD2)      # Gabe
                if i % 3 == 2: d.line([(m + 10, f - 34), (m + 10, f - 2)], fill=GOLD2, width=2)                                    # Stab
            for u in range(int(a) + 3, int(c) - 6, 9): glyphe(d, u, b + 4, int(N.hash2(u, int(py), 833) * 12), (124, 88, 52))
        elif art == "inka":
            col = dark(inroom.WALLS["felswand"][0], 0.72); hell = lite(inroom.WALLS["felswand"][0], 26)
            if ph <= T:                                                 # einreihige Wand: ein Maeander, kleine Sonne
                b = py + 3; n = py + ph / 2 + 2
                for u in range(int(a), int(c) - 10, 16): d.line([(u, b + 6), (u, b), (u + 12, b), (u + 12, b + 4), (u + 5, b + 4), (u + 5, b + 6)], fill=col, width=2)
                m = px + pw / 2
                for k in range(10):
                    t = k * math.tau / 10; d.line([(m + math.cos(t) * 7, n + 3 + math.sin(t) * 6), (m + math.cos(t) * 11, n + 3 + math.sin(t) * 10)], fill=GOLD2, width=2)
                d.ellipse([m - 7, n - 4, m + 7, n + 10], fill=GOLD, outline=INK); d.point((m - 3, n + 1), fill=KOHLE); d.point((m + 3, n + 1), fill=KOHLE); d.line([(m - 3, n + 6), (m + 3, n + 6)], fill=KOHLE)
                return
            for u in range(int(a), int(c) - 10, 16):                    # Stufenmaeander oben und unten
                for v, s in ((b, 1), (e - 9, -1)):
                    pts = [(u, v + 8), (u, v), (u + 12, v), (u + 12, v + 5), (u + 5, v + 5), (u + 5, v + 8)] if s > 0 else [(u, v), (u, v + 8), (u + 12, v + 8), (u + 12, v + 3), (u + 5, v + 3), (u + 5, v)]
                    d.line(pts, fill=col, width=2)
            m = px + pw / 2; n = (b + e) / 2 + 1
            if pw >= 2 * T and ph > T:
                for k in range(12):
                    t = k * math.tau / 12; d.line([(m + math.cos(t) * 12, n + math.sin(t) * 11), (m + math.cos(t) * 19, n + math.sin(t) * 17)], fill=GOLD2, width=3)
                d.ellipse([m - 12, n - 11, m + 12, n + 11], fill=GOLD, outline=INK)
                d.rectangle([m - 7, n - 4, m - 3, n - 1], fill=KOHLE); d.rectangle([m + 3, n - 4, m + 7, n - 1], fill=KOHLE)
                d.rectangle([m - 5, n + 4, m + 5, n + 7], fill=KOHLE); d.line([(m - 5, n + 5), (m + 5, n + 5)], fill=(250, 244, 220))
                d.line([(m, n - 2), (m, n + 2)], fill=GOLD2, width=2)
            else:
                d.rectangle([m - 7, n - 8, m + 7, n + 8], outline=col, width=2); d.rectangle([m - 3, n - 4, m + 3, n + 4], fill=col); d.point((m, n), fill=hell)
        else:                                                           # Ranken: haengendes Gruen vor der Wand
            for u in range(int(a) + 2, int(c), 7):
                L = int((ph - 14) * (0.35 + 0.6 * N.hash2(u, int(py), 834)))
                for v in range(0, L, 5):
                    w = math.sin((u + v) * 0.35) * 2.5
                    blatt(d, u + w, py + 3 + v, 6, 1.2 + (v % 10) * 0.25, BLATT1 if (u + v) % 3 else BLATT0, BLATT2)
                d.line([(u, py + 2), (u + math.sin((u + L) * 0.35) * 2.5, py + 3 + L)], fill=BLATT2)
    return deco


def ranken(art="ranken"):
    return relief(art)


def fackel(licht=1.0):
    """Wandfackel im Eisenhalter; leuchtet den Boden davor aus"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; n = py + ph * (0.52 if ph > T else 0.62)
        d.polygon([(m - 3, n), (m + 3, n), (m + 1, n + 13), (m - 1, n + 13)], fill=DHOLZ, outline=INK)
        d.rectangle([m - 5, n - 2, m + 5, n + 1], fill=(60, 56, 54), outline=INK)
        d.arc([m - 7, n + 3, m + 7, n + 15], 0, 180, fill=(60, 56, 54), width=2)
        d.ellipse([m - 13, n - 24, m + 13, n + 2], outline=(255, 214, 130))
        flamme(d, m, n - 2, 1.1)
        room.lamp(m, py + ph + 10, 74, licht)
    return deco


def nische(was="amphore"):
    """Wandnische mit einem Stueck darin: amphore, kanope, figur, flaschen, leer"""
    def deco(room, d, im, px, py, pw, ph):
        n = max(1, int(pw / T))
        for i in range(n):
            a, c = px + i * pw / n + 5, px + (i + 1) * pw / n - 5
            b, e = py + (12 if ph > T else 4), py + ph - 9
            d.rectangle([a, b + 6, c, e], fill=(70, 54, 42), outline=INK); d.pieslice([a, b - 2, c, b + 14], 180, 360, fill=(70, 54, 42), outline=INK)
            d.rectangle([a + 1, e - 3, c - 1, e], fill=(120, 96, 70))
            m = (a + c) / 2
            if was == "amphore":
                col = [OCKER, ROT, (206, 170, 120)][i % 3]
                d.ellipse([m - 5, e - 18, m + 5, e - 4], fill=col, outline=INK); d.rectangle([m - 2, e - 24, m + 2, e - 17], fill=col, outline=INK); d.line([(m - 5, e - 12), (m + 5, e - 12)], fill=KOHLE)
            elif was == "kanope":
                d.rounded_rectangle([m - 4, e - 16, m + 4, e - 4], 2, fill=(236, 226, 200), outline=INK); d.ellipse([m - 4, e - 23, m + 4, e - 15], fill=[GOLD, LAPIS, TUERKIS, ROT][i % 4], outline=INK)
            elif was == "figur":
                d.polygon([(m - 4, e - 4), (m + 4, e - 4), (m + 3, e - 18), (m - 3, e - 18)], fill=GOLD, outline=GOLD2); d.ellipse([m - 3, e - 25, m + 3, e - 18], fill=GOLD, outline=GOLD2)
                d.rectangle([m - 4, e - 26, m + 4, e - 23], fill=LAPIS)
            elif was == "flaschen":
                for k, u in enumerate((m - 6, m - 1, m + 4)): d.rectangle([u, e - 14 - (k % 2) * 3, u + 3, e - 4], fill=F.BOTTLE[(i * 3 + k) % 8], outline=INK)
            if ph > T: d.point((m, b + 2), fill=(255, 214, 130))
    return deco


def karte_wand():
    """Expeditionskarte: Pergament mit Fluss, Route und Kreuz"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 8, px + pw - 4, py + ph - (20 if ph > T else 8)
        d.rectangle([a, b, c, e], fill=(238, 222, 180), outline=DHOLZ, width=2)
        d.line([(a + 5, e - 6), (a + (c - a) * 0.3, b + (e - b) * 0.55), (a + (c - a) * 0.55, e - 10), (c - 6, b + 7)], fill=(90, 150, 190), width=2)
        for i in range(6): d.point((a + 8 + i * (c - a - 16) / 5, b + 6 + ((i * 5) % 9)), fill=ROT)
        d.line([(c - 12, b + 5), (c - 6, b + 11)], fill=ROT, width=2); d.line([(c - 6, b + 5), (c - 12, b + 11)], fill=ROT, width=2)
        d.polygon([(a + 6, b + 12), (a + 10, b + 5), (a + 14, b + 12)], fill=BLATT1); d.polygon([(a + 12, b + 14), (a + 17, b + 6), (a + 22, b + 14)], fill=BLATT2)
        for u in (a + 2, c - 2): d.ellipse([u - 2, b - 2, u + 2, b + 2], fill=GOLD2)
    return deco


def sonnenscheibe():
    """Sonnenaufgang: grosse goldene Scheibe mit Strahlen, die Wand glueht"""
    def deco(room, d, im, px, py, pw, ph):
        m, n = px + pw / 2, py + ph - 10
        for i in range(9):
            t = math.pi + (i + 0.5) * math.pi / 9
            d.polygon([(m + math.cos(t - 0.07) * 20, n + math.sin(t - 0.07) * 20), (m + math.cos(t) * min(pw / 2 - 4, 60), n + math.sin(t) * (ph - 16)), (m + math.cos(t + 0.07) * 20, n + math.sin(t + 0.07) * 20)], fill=(255, 214, 120))
        d.pieslice([m - 22, n - 22, m + 22, n + 22], 180, 360, fill=(255, 190, 70), outline=GOLD2)
        d.pieslice([m - 14, n - 14, m + 14, n + 14], 180, 360, fill=(255, 236, 170))
        d.rectangle([px + 2, n, px + pw - 3, n + 2], fill=(255, 150, 70))
        room.lamp(m, py + ph + 30, 150, 1.4)
    return deco


def scheintuer():
    """Scheintuer: ineinander gestaffelte Rahmen mit Zeichenband (so sieht auch der versteckte Abgang in die Katakomben aus)"""
    def deco(room, d, im, px, py, pw, ph):
        hoch = ph <= T and room.facerow(int(px // T), int(py // T) - 1) == 2
        a, c, e = px + 2, px + pw - 3, py + ph - 5
        b = py - T + 8 if hoch else py + (8 if ph > T else 2)
        for i, col in enumerate((SAND3, SAND2, SAND1, (120, 96, 70), (74, 58, 46))):
            d.rectangle([a + i * 3, b + i * 4, c - i * 3, e], fill=col, outline=INK if i in (0, 4) else None)
        d.rectangle([a, b, c, b + 3], fill=LAPIS, outline=INK)
        for u in range(int(a) + 3, int(c) - 6, 8): glyphe(d, u, b + 5, int(N.hash2(u, int(py), 835) * 12), (96, 66, 40))
    return deco


def _oeffnung(room, px, py):
    """Feld und Lage einer Tuer"""
    import innen_dschungel_bau as B
    x, y = int(px // T), int(py // T)
    return x, y, B.seite_von(room, x, y)


def portal(licht=(255, 246, 214)):
    """Ausgang ins Freie: Sandsteinportal mit Tageslicht, passt sich der Wandseite an"""
    def deco(room, d, im, px, py, pw, ph):
        x, y, seite = _oeffnung(room, px, py)
        a, b = x * T, y * T
        gruen = (150, 200, 120)
        if seite == "n":                         # Tuer in einer Nordwand: man sieht sie von vorn
            hoch = room.facerow(x, y - 1) == 2
            o = b - (22 if hoch else 0)
            d.rectangle([a - 3, o + 1, a + T + 2, b + T - 1], fill=SAND3, outline=INK)
            d.rectangle([a + 2, o + 6, a + T - 3, b + T - 1], fill=licht); d.rectangle([a + 2, o + 6, a + T - 3, o + 16], fill=(190, 226, 244))
            d.rectangle([a + 2, b + T - 12, a + T - 3, b + T - 1], fill=gruen)
            d.rectangle([a - 5, o - 4, a + T + 4, o + 2], fill=SAND1, outline=INK)
            for u in range(a - 2, a + T, 8): glyphe(d, u, o - 4, u // 8, SAND3)
            room.lamp(a + T / 2, b + T + 14, 60, 0.9)
        elif seite == "s":                       # Tuer in einer Suedwand: Schwelle in der Mauerkrone
            d.rectangle([a - 5, b - 2, a + T + 4, b + T], fill=SAND3, outline=INK)
            d.rectangle([a, b + 2, a + T - 1, b + T], fill=licht); d.rectangle([a + 4, b + 10, a + T - 5, b + T], fill=gruen)
            d.rectangle([a - 3, b - 12, a + T + 2, b - 3], fill=SAND1, outline=INK)
            for u in range(a, a + T - 4, 8): glyphe(d, u, b - 12, u // 8, SAND3)
            room.lamp(a + T / 2, b - 10, 60, 0.9)
        else:                                     # West- oder Ostwand: Schwelle quer durch die Mauer, Pfosten oben und unten, aussen das Tageslicht
            d.rectangle([a, b - 2, a + T - 1, b + T + 1], fill=SAND2, outline=INK)
            for v in range(b + 2, b + T - 1, 6): d.line([(a + 1, v), (a + T - 2, v)], fill=SAND3)
            k = a if seite == "w" else a + T - 13
            d.rectangle([k, b - 1, k + 12, b + T], fill=licht); d.rectangle([k + (0 if seite == "w" else 8), b - 1, k + (4 if seite == "w" else 12), b + T], fill=gruen)
            d.rectangle([a - 1, b - 11, a + T, b - 3], fill=SAND0, outline=INK); d.rectangle([a - 1, b + T + 1, a + T, b + T + 7], fill=SAND0, outline=INK)
            for u in range(a + 3, a + T - 6, 9): glyphe(d, u, b - 11, u // 9, SAND3)
            room.lamp(a + (T + 12 if seite == "w" else -12), b + T / 2, 60, 0.9)
    return deco


def kulissentuer(art="stein"):
    """Tuer, die nach Kulisse aussieht (Zugang des Personals, Treppe zum Servicegang): stein = Reliefplatte, holz = Lattentuer einer Baracke,
    bambus = Bambusmatte, kiste = Kistenstapel, lift = Stahltuer. Ein Messingknauf und ein schmaler Lichtspalt verraten sie."""
    def deco(room, d, im, px, py, pw, ph):
        x, y, seite = _oeffnung(room, px, py)
        a, b = x * T, y * T
        col = {"stein": SAND2, "holz": HOLZ, "bambus": BAMBUS, "kiste": (176, 136, 86), "lift": STAHL, "fels": FELS1}[art]

        def platte(a0, b0, c0, e0):
            d.rectangle([a0, b0, c0, e0], fill=col, outline=INK)
            if art in ("stein", "fels"):
                d.rectangle([a0 + 3, b0 + 3, c0 - 3, e0 - 3], outline=dark(col, 0.78))
                for i, u in enumerate(range(int(a0) + 6, int(c0) - 9, 8)): glyphe(d, u, b0 + 6, i * 5 + x, dark(col, 0.7))
            elif art in ("holz", "kiste"):
                for u in range(int(a0) + 5, int(c0), 6): d.line([(u, b0 + 1), (u, e0 - 1)], fill=dark(col, 0.72))
                d.line([(a0 + 1, b0 + 4), (c0 - 1, e0 - 4)], fill=dark(col, 0.6), width=2)
            elif art == "bambus":
                for u in range(int(a0) + 3, int(c0), 4): d.line([(u, b0 + 1), (u, e0 - 1)], fill=dark(col, 0.74))
                for v in (b0 + 5, e0 - 6): d.line([(a0 + 1, v), (c0 - 1, v)], fill=DHOLZ, width=2)
            else:
                d.line([((a0 + c0) / 2, b0 + 1), ((a0 + c0) / 2, e0 - 1)], fill=INK); d.rectangle([a0 + 2, b0 + 2, c0 - 2, b0 + 4], fill=lite(col, 30))
            d.line([(c0 - 1, b0 + 2), (c0 - 1, e0 - 2)], fill=(255, 226, 150))                      # Lichtspalt
            d.ellipse([c0 - 8, (b0 + e0) / 2 - 2, c0 - 4, (b0 + e0) / 2 + 2], fill=GOLD, outline=GOLD2)
        if seite == "n":
            hoch = room.facerow(x, y - 1) == 2
            platte(a + 2, b - (20 if hoch else -2), a + T - 3, b + T - 2)
        elif seite == "s":
            platte(a + 1, b + 3, a + T - 2, b + T - 1); d.rectangle([a - 2, b - 3, a + T + 1, b + 3], fill=dark(col, 0.8), outline=INK)
        else:
            d.rectangle([a, b - 1, a + T - 1, b + T], fill=dark(col, 0.86), outline=INK)
            k = a + 2 if seite == "w" else a + T - 10
            d.rectangle([k, b + 1, k + 7, b + T - 2], fill=col, outline=INK); d.ellipse([k + 2, b + T / 2 - 2, k + 6, b + T / 2 + 2], fill=GOLD, outline=GOLD2)
            d.line([(k + (8 if seite == "w" else -1), b + 2), (k + (8 if seite == "w" else -1), b + T - 3)], fill=(255, 226, 150))
    return deco


def treppenloch(licht=True):
    """Durchgang zu einer Treppe: dunkle Oeffnung mit Stufen (Abgang in die Katakomben, Aufgang)"""
    def deco(room, d, im, px, py, pw, ph):
        x, y, seite = _oeffnung(room, px, py)
        a, b = x * T, y * T
        if seite == "n":
            hoch = room.facerow(x, y - 1) == 2
            o = b - (20 if hoch else 0)
            d.rectangle([a - 2, o, a + T + 1, b + T - 1], fill=SAND3, outline=INK); d.rectangle([a + 3, o + 5, a + T - 4, b + T - 1], fill=(30, 24, 22))
            for i, v in enumerate(range(b + T - 4, o + 8, -6)): d.rectangle([a + 3 + i * 2, v, a + T - 4 - i * 2, v + 2], fill=dark(SAND2, 0.9 - i * 0.1))
            if licht: d.ellipse([a + T / 2 - 3, o + 8, a + T / 2 + 3, o + 14], fill=FLAMME[1])
        elif seite == "s":
            d.rectangle([a - 3, b - 2, a + T + 2, b + T], fill=SAND3, outline=INK); d.rectangle([a + 2, b + 2, a + T - 3, b + T], fill=(30, 24, 22))
            for i, v in enumerate(range(b + 4, b + T - 2, 6)): d.rectangle([a + 2, v, a + T - 3, v + 2], fill=dark(SAND2, 0.9 - i * 0.12))
        else:
            d.rectangle([a, b - 2, a + T - 1, b + T + 1], fill=(30, 24, 22), outline=INK)
            for i, u in enumerate(range(a + 3, a + T - 3, 6)): d.rectangle([u, b, u + 2, b + T - 1], fill=dark(SAND2, (0.9 - i * 0.12) if seite == "e" else (0.4 + i * 0.12)))
            d.rectangle([a - 1, b - 9, a + T, b - 3], fill=SAND1, outline=INK); d.rectangle([a - 1, b + T + 1, a + T, b + T + 6], fill=SAND1, outline=INK)
    return deco


def abholfenster():
    """Abholfenster fuer Vorbestellungen: Oeffnung in der Wand mit Brett, Nummernhaken und warmem Licht"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 3, px + pw - 4; b, e = py + (10 if ph > T else 3), py + ph - 10
        d.rectangle([a, b, c, e], fill=(64, 52, 44), outline=INK)
        d.rectangle([a + 2, b + 2, c - 2, e - 4], fill=(255, 226, 160)); d.rectangle([a + 2, b + 2, c - 2, b + 6], fill=(206, 150, 80))
        for i, u in enumerate(range(int(a) + 6, int(c) - 8, 11)):
            d.rectangle([u, e - 14, u + 7, e - 5], fill=(226, 214, 180), outline=DHOLZ); d.rectangle([u + 2, e - 17, u + 5, e - 14], fill=[ROT, LAPIS, BLATT1][i % 3])
        d.rectangle([a - 2, e - 3, c + 2, e + 1], fill=HOLZ, outline=INK)
        for i, u in enumerate(range(int(a) + 5, int(c) - 3, 8)): d.rectangle([u, b - 5, u + 4, b - 1], fill=GOLD, outline=GOLD2)
        room.lamp((a + c) / 2, py + ph + 8, 50, 0.7)
    return deco


def warenaufzug():
    """Warenaufzug aus dem Teillager (G.door, kind lift). Eigener Name: orte.py leitet aus G.door selbst schon eine Stelle „aufzug“ ab, die Raeume setzen
    sie mit dem Zusatz „waren“"""
    lift = G.door((150, 154, 162), "lift")

    def deco(*a): lift(*a)
    return deco


def dschungelbild():
    """Wandbild einer Station: Blattwerk, Papagei und Tempelspitze in einem Rahmen (einreihig)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 3, px + pw - 4, py + ph - 8
        d.rectangle([a, b, c, e], fill=(250, 240, 206), outline=HOLZ, width=2)
        m = a + (c - a) * 0.62
        d.polygon([(m - 13, e - 2), (m, b + 4), (m + 13, e - 2)], fill=SAND2, outline=SAND3); d.line([(m, b + 4), (m + 3, e - 2)], fill=SAND3)
        for i, u in enumerate(range(int(a) + 4, int(c) - 2, 7)):
            if abs(u - m) < 12 and i % 2: continue
            blatt(d, u, e - 2, 8 + (i * 5) % 8, -math.pi / 2 + ((i * 3) % 5 - 2) * 0.28, (BLATT0, BLATT1, BLATT2)[i % 3], BLATT2)
        u = a + 15; d.ellipse([u - 4, b + 5, u + 3, b + 14], fill=ROT, outline=INK); d.ellipse([u - 3, b + 2, u + 3, b + 8], fill=ROT, outline=INK); d.polygon([(u + 3, b + 4), (u + 6, b + 6), (u + 3, b + 7)], fill=GOLD)
        d.line([(u - 3, b + 13), (u - 7, b + 17)], fill=LAPIS, width=2)
    return deco


def kuehlzelle():
    """Tuer der Kuehlzelle: gedaemmte Stahltuer mit Hebel und Temperaturanzeige"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 2, px + pw - 3; b, e = py + (6 if ph > T else 2), py + ph - 5
        d.rectangle([a, b, c, e], fill=(214, 220, 226), outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 2], fill=(232, 236, 240), outline=(150, 156, 164))
        d.rectangle([c - 9, (b + e) / 2 - 7, c - 6, (b + e) / 2 + 7], fill=(90, 94, 102), outline=INK)
        d.rectangle([a + 5, b + 6, a + 15, b + 11], fill=(20, 30, 40), outline=INK); d.rectangle([a + 7, b + 8, a + 12, b + 9], fill=(110, 220, 250))
        for u in (a + 4, c - 14): d.rectangle([u, e - 7, u + 9, e - 5], fill=(150, 200, 230))
    return deco


def muellschleuse():
    """Muellschleuse zum Servicegang: Stahlklappe mit Warnstreifen, daneben nichts als Wand"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 3, px + pw - 4; b, e = py + (16 if ph > T else 4), py + ph - 6
        d.rectangle([a, b, c, e], fill=(120, 126, 134), outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 3], fill=(160, 166, 174), outline=(90, 94, 102))
        for u in range(int(a) + 1, int(c) - 4, 8): d.polygon([(u, e - 1), (u + 4, e - 1), (u + 8, e - 5), (u + 4, e - 5)], fill=(240, 196, 60))
        d.rectangle([(a + c) / 2 - 6, b + 6, (a + c) / 2 + 6, b + 9], fill=(60, 62, 70), outline=INK)
        d.ellipse([c - 8, b + 4, c - 4, b + 8], fill=(90, 200, 110), outline=INK)
    return deco


def spender():
    """Kostenloses am Informationspunkt: vier Faecher an der Wand (Pflaster, Sonnencreme, Ladekabel, Regenponcho)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 3, px + pw - 4; b, e = py + (10 if ph > T else 3), py + ph - 8
        d.rectangle([a, b, c, e], fill=LEINEN, outline=DHOLZ, width=2)
        sp, ze = (4, 1) if pw >= 56 else (2, 2)
        kw, kh = (c - a - 4) / sp, (e - b - 4) / ze
        for i in range(4):
            u, v = a + 2 + (i % sp) * kw, b + 2 + (i // sp) * kh
            col = [(236, 200, 160), (250, 180, 60), (60, 64, 72), (240, 220, 80)][i]
            d.rectangle([u + 1, v + 1, u + kw - 1, v + kh - 1], fill=(250, 248, 240), outline=(150, 136, 100))
            m, n = u + kw / 2, v + kh / 2
            if i == 0: d.rounded_rectangle([m - 4, n - 2, m + 4, n + 2], 1, fill=col, outline=(180, 140, 100)); d.rectangle([m - 1, n - 2, m + 1, n + 2], fill=(250, 240, 220))
            elif i == 1: d.rounded_rectangle([m - 2, n - 4, m + 2, n + 5], 1, fill=col, outline=INK); d.rectangle([m - 1, n - 6, m + 1, n - 4], fill=(250, 250, 250), outline=INK)
            elif i == 2: d.arc([m - 4, n - 4, m + 4, n + 4], 0, 300, fill=col, width=2)
            else: d.polygon([(m - 5, n + 4), (m, n - 5), (m + 5, n + 4)], fill=col, outline=INK)
    return deco


def wandgeraet(art="defi"):
    """Geraet an der Wand: defi (gruener Kasten), verband (roter Kasten mit Kreuz), monitor (Ueberwachung), sauerstoff (Flaschen im Halter)"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; n = py + ph * 0.42
        if art == "defi":
            d.rectangle([m - 9, n - 9, m + 9, n + 9], fill=(40, 150, 90), outline=INK); d.rectangle([m - 6, n - 6, m + 6, n + 6], fill=(250, 250, 250))
            d.polygon([(m - 1, n - 5), (m + 3, n - 5), (m, n - 1), (m + 3, n - 1), (m - 3, n + 5), (m - 1, n + 1), (m - 4, n + 1)], fill=(40, 150, 90))
        elif art == "verband":
            d.rectangle([m - 9, n - 8, m + 9, n + 8], fill=(250, 250, 250), outline=INK); d.rectangle([m - 2, n - 6, m + 2, n + 6], fill=(214, 50, 50)); d.rectangle([m - 6, n - 2, m + 6, n + 2], fill=(214, 50, 50))
        elif art == "monitor":
            d.rectangle([m - 12, n - 9, m + 12, n + 8], fill=(26, 30, 38), outline=INK)
            d.line([(m - 9, n), (m - 5, n), (m - 3, n - 6), (m, n + 5), (m + 2, n), (m + 9, n)], fill=(110, 230, 140)); d.line([(m - 9, n + 5), (m + 9, n + 5)], fill=(120, 190, 240))
        else:
            for u in (m - 7, m + 1):
                d.rounded_rectangle([u, n - 10, u + 6, n + 12], 3, fill=(96, 160, 200), outline=INK); d.rectangle([u + 2, n - 14, u + 4, n - 10], fill=(90, 94, 102))
            d.rectangle([m - 9, n, m + 9, n + 2], fill=(90, 94, 102))
    return deco


def umgebung():
    """Wandfelder ausserhalb eines offenen Baus: dichtes Laub statt dunkler Mauer"""
    def deco(room, d, im, px, py, pw, ph):
        im.paste(laubbild(int(pw), int(ph), int(px), int(py)), (int(px), int(py)))
    return deco


def offene_seiten(room, zellen, dach=True):
    """Offener Bau: Die Wandfelder zellen werden Aussicht ins Laub mit Bambusgelaender an jeder Seite, die an Boden grenzt. Nordseiten zeigen Gelaender und
    Pfosten von vorn (die Wandreihe darueber bleibt als Blende unter dem Dach), die anderen von oben; dach = Traufe aus Palmstroh am Aussenrand."""
    zellen = sorted(set(zellen), key=lambda p: (p[1], p[0]))
    bod = lambda x, y: 0 <= x < room.w and 0 <= y < room.h and room.kind[y][x] not in ("wall", "void")
    aus = lambda x, y: dach and not bod(x, y) and (x, y) not in zellen                # die Traufe haengt nur, wo dahinter der Bau zu Ende ist
    rohr, knoten, stroh = BAMBUS, dark(BAMBUS, 0.68), (222, 190, 116)

    def halme(d, u0, v0, u1, v1, quer):
        d.rectangle([u0, v0, u1, v1], fill=stroh)
        if quer:
            for u in range(int(u0), int(u1) + 1, 3): d.line([(u, v0), (u, v1 + (u * 7) % 4)], fill=dark(stroh, 0.72 + 0.1 * ((u // 3) % 3)))
        else:
            for v in range(int(v0), int(v1) + 1, 3): d.line([(u0, v), (u1, v)], fill=dark(stroh, 0.72 + 0.1 * ((v // 3) % 3)))

    def draw(d, im):
        for x, y in zellen: im.paste(laubbild(T, T, x * T, y * T), (x * T, y * T))
        for x, y in zellen:
            a, b, c, e = x * T, y * T, x * T + T - 1, y * T + T - 1
            if bod(x, y + 1):                                                         # von vorn: Pfosten bis unter die Traufe, zwei Rohre, Staebe
                for v in (e - 19, e - 8): d.rectangle([a, v, c, v + 4], fill=rohr, outline=knoten)
                for u in range(a + 6, c, 8): d.line([(u, e - 14), (u, e - 9)], fill=rohr, width=2)
                hoch = b - T + 6 if dach else e - 24
                if x % 2 == 0 or not bod(x - 1, y + 1): d.rectangle([a - 3, hoch, a + 3, e], fill=HOLZ, outline=INK)
                if not bod(x + 1, y + 1): d.rectangle([c - 3, hoch, c + 3, e], fill=HOLZ, outline=INK)
                if dach:
                    halme(d, a, b - T, c, b - T + 11, True)
                    d.line([(a, b - T + 11), (c, b - T + 11)], fill=dark(stroh, 0.6))
            for da, s in ((bod(x - 1, y), 1), (bod(x + 1, y), -1)):
                if not da: continue
                u = a if s > 0 else c - 6
                d.rectangle([u, b, u + 6, e], fill=rohr, outline=knoten); d.line([(u + 2, b), (u + 2, e)], fill=lite(rohr, 24))
                for v in (b + 9, b + 24): d.line([(u, v), (u + 6, v)], fill=knoten)
                if y % 2 == 0: d.rectangle([u - 1, b - 4, u + 7, b + 4], fill=HOLZ, outline=INK)
                if aus(x + s, y): halme(d, *((c - 9, b, c, e) if s > 0 else (a, b, a + 9, e)), False)
            if bod(x, y - 1):
                d.rectangle([a, b, c, b + 6], fill=rohr, outline=knoten); d.line([(a, b + 2), (c, b + 2)], fill=lite(rohr, 24))
                for u in (a + 9, a + 24): d.line([(u, b), (u, b + 6)], fill=knoten)
                if x % 2 == 0: d.rectangle([a - 4, b - 1, a + 4, b + 7], fill=HOLZ, outline=INK)
                if aus(x, y + 1): halme(d, a, e - 9, c, e, True)
        fn, ex, ey = room.tuer; fn(room, d, im, ex * T, ey * T, T, T)                  # Sturz und Pfosten des Ausgangs ragen in die Nachbarfelder
    room.add(-1150, draw)


# ====================== Tempelstuecke ======================
def saeule(art="lotus"):
    """Saeule: lotus (bemalt, Kelchkapitell), ruine (abgebrochen, bewachsen), inka (kantiger Pfeiler mit Maske). room.saeulen merkt sich, welche Felder
    der Schaft verdeckt (sein Feld und das noerdliche): dort darf kein Sitzplatz liegen (frei_sitzen)"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.__dict__.setdefault("saeulen", []).append((x, y))

        def draw(d, im):
            room.shadow(a + 6, b + 12, a + 26, b + 30)
            if art == "lotus":
                d.rectangle([a + 7, b - 22, a + 25, b + 29], fill=SAND0, outline=INK)
                d.rectangle([a + 9, b - 20, a + 12, b + 27], fill=lite(SAND0, 12)); d.rectangle([a + 21, b - 20, a + 24, b + 27], fill=SAND2)
                for v, col in ((b - 8, LAPIS), (b - 4, GOLD), (b, ROT), (b + 18, LAPIS), (b + 22, GOLD)): d.rectangle([a + 8, v, a + 24, v + 2], fill=col)
                for i, v in enumerate(range(b + 5, b + 16, 10)): glyphe(d, a + 13, v, x * 3 + y + i, (124, 88, 52))
                d.polygon([(a + 7, b - 22), (a + 25, b - 22), (a + 30, b - 32), (a + 2, b - 32)], fill=TUERKIS, outline=INK)
                for u in range(a + 6, a + 28, 5): d.line([(u, b - 31), (u + (u - a - 16) * 0.3, b - 23)], fill=GOLD)
                d.rectangle([a + 4, b + 27, a + 28, b + 31], fill=SAND2, outline=INK)
            elif art == "ruine":
                hh = 8 + (x * 7 + y * 3) % 16
                d.polygon([(a + 7, b + 29), (a + 7, b + 4 - hh), (a + 13, b - 2 - hh), (a + 18, b + 3 - hh), (a + 25, b - hh), (a + 25, b + 29)], fill=SAND1, outline=INK)
                for v in range(b + 8 - hh, b + 28, 8): d.line([(a + 8, v), (a + 24, v)], fill=SAND3)
                d.rectangle([a + 21, b + 4 - hh, a + 24, b + 27], fill=SAND2)
                for k in range(4): blatt(d, a + 8 + k * 5, b + 28 - k * 6, 7, -1.9 + k * 0.5, BLATT1, BLATT2)
                d.rectangle([a + 4, b + 27, a + 28, b + 31], fill=SAND2, outline=INK)
            else:
                d.rectangle([a + 5, b - 18, a + 27, b + 30], fill=FELS0, outline=INK)
                for v in range(b - 12, b + 28, 10): d.line([(a + 6, v), (a + 26, v)], fill=FELS2)
                d.rectangle([a + 10, b - 8, a + 22, b + 6], fill=FELS1, outline=FELS2); d.rectangle([a + 12, b - 5, a + 14, b - 2], fill=KOHLE); d.rectangle([a + 18, b - 5, a + 20, b - 2], fill=KOHLE); d.rectangle([a + 13, b + 1, a + 19, b + 3], fill=KOHLE)
                blatt(d, a + 6, b + 26, 9, -1.2, BLATT1, BLATT2); blatt(d, a + 25, b + 20, 8, -2.0, BLATT0, BLATT2)
        room.add((y + h) * T - 1, draw)
    return item


def statue(art="waechter"):
    """Standbild: waechter (schreitende Figur mit Stab, 1 Feld), anubis (sitzender Schakal), sphinx (2 x 1), obelisk, idol (Inka), kopf (umgestuerzt)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("statue", m, (b + e) / 2, art)

        def draw(d, im):
            if art == "waechter":
                room.shadow(m - 11, e - 10, m + 11, e - 2)
                d.rectangle([m - 12, e - 9, m + 12, e - 2], fill=SAND2, outline=INK)
                d.rectangle([m - 6, e - 24, m - 1, e - 9], fill=KOHLE, outline=INK); d.rectangle([m + 1, e - 24, m + 6, e - 9], fill=KOHLE, outline=INK)
                d.polygon([(m - 8, e - 26), (m + 8, e - 26), (m + 6, e - 16), (m - 6, e - 16)], fill=GOLD, outline=GOLD2)
                d.rectangle([m - 7, e - 40, m + 7, e - 26], fill=KOHLE, outline=INK); d.rectangle([m - 7, e - 40, m + 7, e - 37], fill=GOLD)
                d.rectangle([m - 11, e - 39, m - 8, e - 24], fill=KOHLE, outline=INK); d.rectangle([m + 8, e - 39, m + 11, e - 28], fill=KOHLE, outline=INK)
                d.ellipse([m - 5, e - 50, m + 5, e - 40], fill=KOHLE, outline=INK)
                d.polygon([(m - 7, e - 41), (m - 6, e - 51), (m + 6, e - 51), (m + 7, e - 41), (m + 4, e - 44), (m - 4, e - 44)], fill=GOLD, outline=GOLD2)
                for v in range(e - 50, e - 42, 2): d.line([(m - 6, v), (m - 4, v)], fill=LAPIS); d.line([(m + 4, v), (m + 6, v)], fill=LAPIS)
                d.point((m - 2, e - 46), fill=(250, 250, 240)); d.point((m + 2, e - 46), fill=(250, 250, 240))
                d.line([(m + 12, e - 52), (m + 12, e - 9)], fill=GOLD2, width=2); d.ellipse([m + 10, e - 56, m + 14, e - 51], fill=GOLD, outline=GOLD2)
            elif art == "anubis":
                room.shadow(m - 12, e - 10, m + 12, e - 2)
                d.rectangle([m - 13, e - 10, m + 13, e - 2], fill=SAND2, outline=INK); d.rectangle([m - 12, e - 12, m + 12, e - 9], fill=GOLD, outline=GOLD2)
                d.polygon([(m - 9, e - 12), (m + 9, e - 12), (m + 6, e - 28), (m - 3, e - 30)], fill=KOHLE, outline=INK)
                d.polygon([(m - 2, e - 28), (m + 6, e - 28), (m + 11, e - 36), (m + 4, e - 40), (m - 2, e - 36)], fill=KOHLE, outline=INK)
                d.polygon([(m - 1, e - 38), (m, e - 48), (m + 3, e - 39)], fill=KOHLE, outline=INK); d.polygon([(m + 3, e - 39), (m + 5, e - 48), (m + 7, e - 38)], fill=KOHLE, outline=INK)
                d.rectangle([m - 3, e - 30, m + 6, e - 27], fill=GOLD); d.point((m + 6, e - 36), fill=GOLD)
            elif art == "sphinx":
                room.shadow(a + 2, e - 12, c - 2, e - 2)
                d.rectangle([a + 2, e - 9, c - 2, e - 2], fill=SAND2, outline=INK)
                d.rounded_rectangle([a + 14, e - 24, c - 4, e - 9], 6, fill=SAND1, outline=INK)                       # Leib
                d.rectangle([a + 5, e - 15, a + 24, e - 9], fill=SAND1, outline=INK)                                  # Pranken
                d.polygon([(a + 8, e - 15), (a + 6, e - 36), (a + 26, e - 36), (a + 24, e - 15)], fill=GOLD, outline=GOLD2)   # Kopftuch
                for v in range(e - 34, e - 16, 3): d.line([(a + 8, v), (a + 11, v)], fill=LAPIS); d.line([(a + 21, v), (a + 24, v)], fill=LAPIS)
                d.ellipse([a + 10, e - 34, a + 22, e - 18], fill=SAND0, outline=INK); d.point((a + 14, e - 27), fill=INK); d.point((a + 18, e - 27), fill=INK); d.line([(a + 14, e - 22), (a + 18, e - 22)], fill=SAND3)
                d.arc([c - 14, e - 30, c - 2, e - 12], 270, 90, fill=SAND3, width=2)
            elif art == "obelisk":
                room.shadow(m - 9, e - 10, m + 9, e - 2)
                d.rectangle([m - 10, e - 9, m + 10, e - 2], fill=SAND2, outline=INK)
                d.polygon([(m - 6, e - 9), (m + 6, e - 9), (m + 4, e - 52), (m - 4, e - 52)], fill=SAND0, outline=INK); d.polygon([(m - 4, e - 52), (m + 4, e - 52), (m, e - 60)], fill=GOLD, outline=GOLD2)
                d.polygon([(m + 2, e - 10), (m + 6, e - 9), (m + 4, e - 52), (m + 2, e - 52)], fill=SAND2)
                for i, v in enumerate(range(e - 48, e - 14, 10)): glyphe(d, m - 3, v, i * 4 + x, (124, 88, 52))
            elif art == "idol":
                room.shadow(m - 11, e - 10, m + 11, e - 2)
                d.rectangle([m - 11, e - 34, m + 11, e - 2], fill=FELS0, outline=INK)
                d.rectangle([m - 13, e - 46, m + 13, e - 34], fill=FELS1, outline=INK)
                d.rectangle([m - 8, e - 43, m - 3, e - 39], fill=KOHLE); d.rectangle([m + 3, e - 43, m + 8, e - 39], fill=KOHLE); d.point((m - 5, e - 41), fill=GOLD); d.point((m + 5, e - 41), fill=GOLD)
                d.rectangle([m - 6, e - 30, m + 6, e - 26], fill=KOHLE)
                for u in range(int(m) - 5, int(m) + 6, 3): d.line([(u, e - 30), (u, e - 27)], fill=(236, 230, 214))
                d.rectangle([m - 9, e - 22, m + 9, e - 20], fill=FELS2); d.rectangle([m - 4, e - 18, m + 4, e - 8], outline=FELS2)
                blatt(d, m - 11, e - 6, 9, -1.1, BLATT1, BLATT2); blatt(d, m + 10, e - 12, 8, -2.2, BLATT0, BLATT2)
            else:
                room.shadow(a + 3, e - 14, c - 3, e - 2, 1)
                d.rounded_rectangle([a + 3, e - 24, c - 3, e - 3], 9, fill=SAND1, outline=INK)
                d.polygon([(a + 3, e - 14), (a + 12, e - 26), (c - 10, e - 26), (c - 3, e - 14)], fill=SAND2, outline=INK)
                d.line([(a + 10, e - 14), (a + 16, e - 14)], fill=INK, width=2); d.line([(c - 16, e - 12), (c - 10, e - 12)], fill=INK, width=2); d.line([(m - 3, e - 7), (m + 4, e - 8)], fill=SAND3, width=2)
                for k in range(3): blatt(d, a + 6 + k * 9, e - 3, 8, -1.3 - k * 0.3, BLATT1, BLATT2)
        room.add(e - 2, draw)
    return item


def sarkophag(offen=False, gold=False):
    """Steinsarg (quer 2 x 1 oder laengs 1 x 2); offen = Deckel verschoben, gold = Goldsarg der Schatzkammer"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 2
        room.spot("sarkophag", (a + c) / 2, (b + e) / 2)
        col = GOLD if gold else SAND1

        def draw(d, im):
            room.shadow(a, b + 4, c, e)
            F.box(d, a, b + 12, c, e, 12, col, dark(col, 0.74))
            quer = w >= h
            if quer:
                d.rounded_rectangle([a + 3 + (8 if offen else 0), b + 1, c - 3 + (8 if offen else 0), e - 15], 6, fill=lite(col, 14), outline=INK)
                d.ellipse([a + 7, b + 3, a + 19, e - 17], fill=GOLD, outline=GOLD2)
                for u in range(int(a) + 23, int(c) - 6, 5): d.line([(u, b + 3), (u, e - 17)], fill=LAPIS if (u // 5) % 2 else ROT)
                if offen: d.rectangle([a + 1, b + 1, a + 9, e - 15], fill=KOHLE)
            else:
                d.rounded_rectangle([a + 3, b + 1 + (8 if offen else 0), c - 3, e - 15 + (0 if offen else 0)], 6, fill=lite(col, 14), outline=INK)
                d.ellipse([a + 6, b + 3, c - 6, b + 15], fill=GOLD, outline=GOLD2)
                for v in range(int(b) + 19, int(e) - 18, 5): d.line([(a + 5, v), (c - 5, v)], fill=LAPIS if (v // 5) % 2 else ROT)
            for i, u in enumerate(range(int(a) + 5, int(c) - 7, 9)): glyphe(d, u, e - 11, i * 3 + x + y, dark(col, 0.56))
        room.add(e, draw)
    return item


def gefaess(art="amphoren"):
    """Gefaesse auf dem Boden: amphoren, kanopen (vier Kruege), truhe, gold (Haufen mit Kelchen), koerbe"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, {"amphoren": "amphoren", "kanopen": "kanopen", "truhe": "truhe", "gold": "goldschatz", "koerbe": "koerbe"}[art])

        def draw(d, im):
            if art == "amphoren":
                for i in range(max(2, w * 2)):
                    u = a + 9 + i * (c - a - 18) / max(1, w * 2 - 1); v = e - 4 - (i % 2) * 5; col = [OCKER, ROT, (206, 170, 120), (150, 104, 70)][(i + x + y) % 4]
                    room.shadow(u - 6, v - 6, u + 6, v, 1)
                    d.ellipse([u - 6, v - 16, u + 6, v], fill=col, outline=INK); d.rectangle([u - 2, v - 23, u + 2, v - 15], fill=col, outline=INK)
                    d.line([(u - 6, v - 9), (u + 6, v - 9)], fill=KOHLE); d.arc([u - 8, v - 20, u - 1, v - 12], 90, 270, fill=INK); d.arc([u + 1, v - 20, u + 8, v - 12], 270, 90, fill=INK)
            elif art == "kanopen":
                for i in range(4):
                    u = a + 5 + i * (c - a - 10) / 4 + 3; v = e - 4 - (i % 2) * 4
                    room.shadow(u - 3, v - 4, u + 5, v, 1)
                    d.rounded_rectangle([u - 3, v - 13, u + 4, v], 2, fill=(236, 226, 200), outline=INK); d.ellipse([u - 3, v - 20, u + 4, v - 12], fill=[GOLD, LAPIS, TUERKIS, ROT][i], outline=INK)
            elif art == "truhe":
                room.shadow(a + 3, b + 10, c - 3, e - 2)
                F.box(d, a + 3, b + 18, c - 3, e - 3, 10, HOLZ, DHOLZ)
                d.pieslice([a + 3, b - 2, c - 3, b + 20], 180, 360, fill=DHOLZ, outline=INK)
                for u in (a + 8, c - 10): d.rectangle([u, b + 2, u + 2, e - 3], fill=GOLD2)
                for k in range(6): d.ellipse([a + 7 + k * (c - a - 18) / 5, b + 6 - (k % 2) * 3, a + 12 + k * (c - a - 18) / 5, b + 11 - (k % 2) * 3], fill=GOLD, outline=GOLD2)
                d.rectangle([(a + c) / 2 - 2, e - 12, (a + c) / 2 + 2, e - 8], fill=GOLD, outline=GOLD2)
            elif art == "gold":
                room.shadow(a + 2, e - 12, c - 2, e - 2, 1)
                d.polygon([(a + 2, e - 3), (a + (c - a) * 0.25, e - 16), ((a + c) / 2, e - 24), (a + (c - a) * 0.8, e - 14), (c - 2, e - 3)], fill=GOLD, outline=GOLD2)
                r = F.rng_of(x, y, 5)
                for k in range(int((c - a) * 0.5)):
                    u = a + 5 + r.random() * (c - a - 10); v = e - 4 - r.random() * 16 * (1 - abs((u - (a + c) / 2) / ((c - a) / 2)))
                    d.ellipse([u - 2, v - 2, u + 2, v + 1], fill=[(255, 226, 120), GOLD, (255, 244, 190)][k % 3], outline=GOLD2)
                d.polygon([((a + c) / 2 - 4, e - 24), ((a + c) / 2 + 4, e - 24), ((a + c) / 2 + 2, e - 30), ((a + c) / 2 + 5, e - 36), ((a + c) / 2 - 5, e - 36), ((a + c) / 2 - 2, e - 30)], fill=(255, 226, 120), outline=GOLD2)
                d.ellipse([a + 8, e - 14, a + 13, e - 9], fill=TUERKIS, outline=INK); d.ellipse([c - 14, e - 11, c - 9, e - 6], fill=ROT, outline=INK)
                room.lamp((a + c) / 2, e - 8, 46, 0.7)
            else:
                for i in range(max(1, w)):
                    u = a + 16 + i * T; v = e - 4
                    room.shadow(u - 10, v - 6, u + 10, v, 1)
                    d.ellipse([u - 11, v - 14, u + 11, v], fill=BAMBUS, outline=INK); d.ellipse([u - 9, v - 16, u + 9, v - 6], fill=dark(BAMBUS, 0.8), outline=INK)
                    for k in range(4): d.ellipse([u - 7 + k * 4, v - 15 - (k % 2) * 2, u - 2 + k * 4, v - 10 - (k % 2) * 2], fill=[(230, 150, 50), (200, 60, 50), (240, 210, 80), (130, 180, 70)][(k + i + x) % 4], outline=INK)
        room.add(e - 2, draw)
    return item


def feuerschale(gross=False):
    """Feuerschale auf einem Steinfuss; leuchtet"""
    def item(room, x, y, w, h):
        m, e = (x + w / 2) * T, (y + h) * T - 4
        room.spot("feuer", m, e - 8)

        def draw(d, im):
            k = 1.4 if gross else 1
            room.shadow(m - 9 * k, e - 8, m + 9 * k, e, 1)
            d.polygon([(m - 4, e), (m + 4, e), (m + 2, e - 14), (m - 2, e - 14)], fill=FELS1, outline=INK); d.rectangle([m - 7, e - 3, m + 7, e], fill=FELS2, outline=INK)
            d.pieslice([m - 11 * k, e - 26, m + 11 * k, e - 8], 0, 180, fill=(70, 60, 54), outline=INK); d.line([(m - 11 * k, e - 17), (m + 11 * k, e - 17)], fill=GOLD2, width=2)
            for u in (-5, 0, 5): flamme(d, m + u * k, e - 17, (1.2 if u == 0 else 0.8) * k)
        room.add(e, draw); room.lamp(m, e - 6, 96 if gross else 76, 1.0)
    return item


def pflanze(art="farn"):
    """Urwaldpflanze ohne Topf: farn, monstera (grosse Blaetter), bananenstaude (hoch), bluete, bambus"""
    def item(room, x, y, w, h):
        m, e = (x + w / 2) * T, (y + h) * T - 4

        def draw(d, im):
            room.shadow(m - 10, e - 6, m + 10, e + 1, 1)
            d.ellipse([m - 9, e - 5, m + 9, e + 1], fill=(104, 78, 54), outline=(70, 52, 38))
            if art == "farn":
                for k in range(9):
                    t = -math.pi * (0.08 + k * 0.105); L = 15 + (k * 7 + x) % 6
                    for q in range(3, L, 3): d.line([(m + math.cos(t) * q - math.sin(t) * 3, e - 3 + math.sin(t) * q - 3), (m + math.cos(t) * q, e - 3 + math.sin(t) * q), (m + math.cos(t) * q + math.sin(t) * 3, e - 3 + math.sin(t) * q + 1)], fill=BLATT1 if k % 2 else BLATT0)
                    d.line([(m, e - 3), (m + math.cos(t) * L, e - 3 + math.sin(t) * L)], fill=BLATT2)
            elif art == "monstera":
                for k in range(6):
                    t = -math.pi * (0.1 + k * 0.16); L = 13 + (k * 5 + y) % 5
                    ux, uy = m + math.cos(t) * L, e - 4 + math.sin(t) * L * 1.1
                    d.line([(m, e - 3), (ux, uy)], fill=BLATT2, width=2)
                    d.ellipse([ux - 8, uy - 7, ux + 8, uy + 6], fill=BLATT1 if k % 2 else BLATT0, outline=BLATT2)
                    d.line([(ux - 6, uy), (ux + 6, uy)], fill=BLATT2); d.polygon([(ux + 2, uy + 6), (ux + 8, uy + 1), (ux + 8, uy + 6)], fill=None, outline=BLATT2)
            elif art == "banane":
                d.rectangle([m - 2, e - 34, m + 2, e - 3], fill=(120, 150, 80), outline=BLATT2)
                for k in range(7):
                    t = -math.pi * (0.02 + k * 0.16); blatt(d, m, e - 32, 22, t, BLATT0 if k % 2 else BLATT1, BLATT2)
                d.ellipse([m + 2, e - 30, m + 8, e - 22], fill=(240, 210, 80), outline=(170, 140, 40))
            elif art == "bluete":
                for k in range(7): blatt(d, m, e - 3, 14, -math.pi * (0.1 + k * 0.133), BLATT1 if k % 2 else BLATT0, BLATT2)
                for dx, dy, col in ((-6, -18, (236, 80, 120)), (5, -21, (250, 150, 60)), (0, -26, (236, 80, 120))):
                    d.ellipse([m + dx - 4, e + dy - 4, m + dx + 4, e + dy + 4], fill=col, outline=dark(col, 0.6)); d.point((m + dx, e + dy), fill=(255, 230, 120))
            else:
                for dx in (-6, -1, 5):
                    d.line([(m + dx, e - 2), (m + dx * 1.3, e - 44)], fill=(130, 176, 84), width=3)
                    for v in range(8, 44, 9): d.line([(m + dx * (1 + v / 150) - 1, e - v), (m + dx * (1 + v / 150) + 2, e - v)], fill=BLATT2)
                for dx, dy in ((-10, -40), (2, -46), (9, -36), (-4, -30), (8, -24), (-9, -22)): blatt(d, m + dx, e + dy, 10, -0.5 + (dx % 5) * 0.4, BLATT0, BLATT2)
        room.add(e + 1, draw)
    return item


def trommel(gross=False):
    """Zeremonientrommel auf Holzbock (Station der Inka): geschnitzter Kessel, Fell, Schlaegel"""
    def item(room, x, y, w, h):
        m, e = (x + w / 2) * T, (y + h) * T - 3
        r = 13 if gross else 10
        room.spot("geraet", m, e - 10, "trommel")

        def draw(d, im):
            room.shadow(m - r, e - 8, m + r, e, 1)
            d.rectangle([m - r, e - 20, m + r, e - 2], fill=(150, 70, 50), outline=INK)
            d.ellipse([m - r, e - 8, m + r, e + 2], fill=(150, 70, 50), outline=INK)
            for k in range(-r + 3, r, 5): d.line([(m + k, e - 18), (m + k + 2, e - 3)], fill=GOLD2)
            d.rectangle([m - r, e - 13, m + r, e - 11], fill=GOLD)
            d.ellipse([m - r, e - 27, m + r, e - 13], fill=(236, 220, 186), outline=INK); d.ellipse([m - r + 4, e - 24, m + r - 4, e - 16], outline=(206, 186, 150))
            d.line([(m + 3, e - 22), (m + r + 5, e - 31)], fill=DHOLZ, width=2); d.ellipse([m + 1, e - 24, m + 5, e - 20], fill=(250, 244, 230), outline=INK)
        room.add(e, draw)
    return item


def absperrung(col=DHOLZ, seil=(170, 60, 50)):
    """Absperrung der Warteschlange: Pfosten mit Seil (laengs oder quer, je nach Form des Stuecks)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            if w >= h:
                v = b + 22
                for u in range(a + 4, c - 2, 28):
                    d.rectangle([u - 2, v - 16, u + 2, v], fill=col, outline=INK); d.ellipse([u - 3, v - 19, u + 3, v - 14], fill=GOLD, outline=GOLD2)
                    if u + 28 < c: d.arc([u, v - 20, u + 28, v - 6], 20, 160, fill=seil, width=2)
            else:
                u = a + 16
                for v in range(b + 8, e, 28):
                    if v + 28 < e + 6: d.line([(u, v - 12), (u, v + 16)], fill=seil, width=2)
                    d.rectangle([u - 2, v - 16, u + 2, v], fill=col, outline=INK); d.ellipse([u - 3, v - 19, u + 3, v - 14], fill=GOLD, outline=GOLD2)
        room.add(b + 23 if w >= h else e - 4, draw)
    return item


def lager(art="kisten"):
    """Ausruestung einer Expedition: kisten (Holzkisten, gestapelt), faesser, saecke, funk (Funkgeraet auf Kiste), globus, fernrohr (auf Dreibein)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("geraet", m, (b + e) / 2, {"kisten": "expeditionskisten", "faesser": "faesser", "saecke": "saecke", "funk": "funkgeraet", "globus": "globus", "fernrohr": "fernrohr"}[art])

        def draw(d, im):
            def kiste(u, v, s, col):
                d.rectangle([u, v - s, u + s, v], fill=col, outline=INK); d.rectangle([u + 2, v - s + 2, u + s - 2, v - 2], outline=dark(col, 0.7))
                d.line([(u + 2, v - s + 2), (u + s - 2, v - 2)], fill=dark(col, 0.7))
            if art == "kisten":
                room.shadow(a + 2, e - 14, c - 2, e - 1)
                for i in range(w):
                    u = a + i * T
                    kiste(u + 2, e - 2, 15, (176, 136, 86)); kiste(u + 15, e - 3, 14, (160, 120, 74))
                    if (i + x + y) % 2 == 0: kiste(u + 8, e - 16, 14, (190, 150, 96)); d.rectangle([u + 12, e - 26, u + 18, e - 23], fill=ROT)
            elif art == "faesser":
                for i in range(max(1, w)):
                    u = a + 16 + i * T
                    room.shadow(u - 10, e - 9, u + 10, e - 1, 1)
                    d.rectangle([u - 9, e - 26, u + 9, e - 4], fill=(136, 96, 60), outline=INK); d.ellipse([u - 9, e - 31, u + 9, e - 21], fill=(160, 116, 74), outline=INK)
                    for v in (e - 18, e - 8): d.line([(u - 9, v), (u + 9, v)], fill=(60, 62, 70), width=2)
            elif art == "saecke":
                for i in range(max(2, w * 2)):
                    u = a + 9 + i * 13; v = e - 3 - (i % 2) * 6
                    if u > c - 6: break
                    room.shadow(u - 7, v - 6, u + 7, v, 1)
                    d.rounded_rectangle([u - 7, v - 15, u + 7, v], 5, fill=(206, 186, 140), outline=INK); d.line([(u - 4, v - 15), (u + 4, v - 15)], fill=DHOLZ, width=2); d.line([(u - 3, v - 8), (u + 3, v - 8)], fill=(170, 150, 108))
            elif art == "funk":
                room.shadow(a + 3, e - 12, c - 3, e - 1)
                kiste(a + 4, e - 2, 22, (160, 120, 74))
                d.rectangle([a + 5, e - 38, a + 25, e - 24], fill=(84, 96, 78), outline=INK); d.ellipse([a + 8, e - 35, a + 14, e - 29], fill=(30, 34, 30), outline=INK)
                for k in range(3): d.ellipse([a + 17 + (k % 2) * 4, e - 36 + k * 4, a + 19 + (k % 2) * 4, e - 34 + k * 4], fill=GOLD)
                d.line([(a + 24, e - 38), (a + 29, e - 54)], fill=INK); d.point((a + 22, e - 27), fill=(110, 230, 140))
            elif art == "globus":
                room.shadow(m - 8, e - 8, m + 8, e - 1, 1)
                d.rectangle([m - 2, e - 12, m + 2, e - 2], fill=DHOLZ, outline=INK); d.ellipse([m - 8, e - 5, m + 8, e], fill=DHOLZ, outline=INK)
                d.ellipse([m - 10, e - 32, m + 10, e - 12], fill=(90, 150, 190), outline=INK); d.polygon([(m - 6, e - 26), (m - 1, e - 29), (m + 2, e - 22), (m - 3, e - 18)], fill=(150, 180, 110)); d.polygon([(m + 3, e - 28), (m + 8, e - 24), (m + 5, e - 17)], fill=(206, 190, 130))
                d.arc([m - 12, e - 34, m + 12, e - 10], 300, 120, fill=GOLD2, width=2)
            else:
                room.shadow(m - 10, e - 6, m + 10, e, 1)
                for u in (-9, 0, 9): d.line([(m, e - 22), (m + u, e - 1)], fill=DHOLZ, width=2)
                d.polygon([(m - 12, e - 30), (m + 10, e - 22), (m + 9, e - 18), (m - 13, e - 25)], fill=GOLD, outline=GOLD2); d.ellipse([m - 15, e - 32, m - 10, e - 24], fill=(120, 190, 220), outline=INK)
        room.add(e - 1, draw)
    return item


def plane(room, x0, y0, x1, y1, col=LEINEN, vorn=False):
    """Zeltplane ueber einem Feldrechteck, fuer den Blick von oben aufgerollt: vier Stangen mit Spannseilen und das Tuch als undurchsichtiger Streifen
    mit Zacken am Nordrand; Ware und Theke darunter bleiben frei. vorn = der Streifen haengt an der Suedkante (als Tuch vor einer Theke)"""
    a, c, b, e = x0 * T + 2, (x1 + 1) * T - 2, y0 * T, (y1 + 1) * T
    v = e - 15 if vorn else b - 6

    def draw(d, im):
        for u in (a, c): d.line([(u, b - 4), (u, e - 26)], fill=(214, 196, 150))
        d.rectangle([a - 3, v, c + 3, v + 10], fill=col, outline=INK); d.line([(a - 2, v + 1), (c + 2, v + 1)], fill=lite(col, 20))
        n = max(1, round((c - a + 6) / 12)); k = (c - a + 6) / n
        for i in range(n):
            u = a - 3 + i * k
            if i % 2: d.rectangle([u, v + 2, u + k, v + 9], fill=dark(col, 0.86))
            d.polygon([(u, v + 10), (u + k, v + 10), (u + k / 2, v + 16)], fill=dark(col, 0.86) if i % 2 else col, outline=INK)
        for u in (a, c):
            for f in (b + 12, e): d.rectangle([u - 2, f - 30, u + 2, f], fill=DHOLZ, outline=INK); d.ellipse([u - 2, f - 33, u + 2, f - 29], fill=GOLD, outline=GOLD2)
    room.add(e + 1 if vorn else b + 13, draw)


def blaetterdach(room, x0, y0, x1, y1, dichte=0.5, seed=1):
    """ueberhaengendes Gruen auf der Deck-Ebene (verdeckt Figuren): einzelne Wedel ueber dem Feldrechteck"""
    r = N.rnd(seed * 977 + x0 * 31 + y0)
    n = int((x1 - x0 + 1) * (y1 - y0 + 1) * dichte)
    pts = [(x0 * T + r.random() * (x1 - x0 + 1) * T, y0 * T + r.random() * (y1 - y0 + 1) * T, r.random() * math.tau, 14 + r.random() * 12) for _ in range(n)]

    def top(d, im):
        for u, v, t, L in pts:
            for k in range(5):
                tt = t + (k - 2) * 0.5
                ex, ey = u + math.cos(tt) * L, v + math.sin(tt) * L * 0.8
                nx, ny = -math.sin(tt) * L * 0.2, math.cos(tt) * L * 0.2
                col = (BLATT0, BLATT1, BLATT2)[(k + int(u)) % 3]
                d.polygon([(u, v), ((u + ex) / 2 + nx, (v + ey) / 2 + ny), (ex, ey), ((u + ex) / 2 - nx, (v + ey) / 2 - ny)], fill=col + (235,), outline=dark(BLATT2, 0.8) + (255,))
    room.top(top)


# ====================== Kueche, Buffet, Gastraum ======================
def buffet(art="spiesse"):
    """Station eines Buffets (Tresenstueck mit Stellen davor): spiesse (Spiesse ueber Glut), curry (Toepfe ueber Flammen), fruechte (ganze Fruechte),
    fladen (Brot und Dips), suppe (Kessel). Personal steht dahinter (Nordseite)."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        for i in range(w): room.spot("tresen", (x + i + 0.5) * T, (y + 0.5) * T, art, True, art in ("spiesse", "curry"))
        if art in ("spiesse", "curry"): room.spot("personal", (a + c) / 2, b + 4, "koch")

        def draw(d, im):
            room.shadow(a, b, c, e)
            top = {"spiesse": (70, 64, 62), "curry": (90, 84, 80), "fruechte": BAMBUS, "fladen": HOLZ, "suppe": (90, 84, 80)}[art]
            F.box(d, a, b + 14, c, e, 14, top, FELS1 if art in ("spiesse", "curry", "suppe") else dark(BAMBUS, 0.8))
            F._front(d, a, e, c, 14, "stone" if art in ("spiesse", "curry", "suppe") else "bamboo")
            for i in range(w):
                q = a + i * T
                if art == "spiesse":
                    d.rectangle([q + 3, b + 3, q + 28, b + 14], fill=(36, 30, 28), outline=INK)
                    for k in range(6): d.point((q + 6 + k * 4, b + 11 + (k % 2)), fill=FLAMME[k % 2])
                    for k in range(4):
                        u = q + 6 + k * 6
                        d.line([(u, b), (u, b + 15)], fill=(206, 200, 190))
                        for j, v in enumerate(range(int(b) + 3, int(b) + 13, 3)): d.rectangle([u - 2, v, u + 2, v + 2], fill=[(160, 84, 50), (220, 80, 60), (120, 170, 80), (236, 200, 90)][(j + k + i) % 4])
                    if (i + x) % 2 == 0: flamme(d, q + 24, b + 6, 0.6)
                elif art == "curry":
                    for k in range(2):
                        u = q + 9 + k * 14
                        d.ellipse([u - 7, b + 2, u + 7, b + 13], fill=(60, 56, 54), outline=INK); d.ellipse([u - 5, b + 3, u + 5, b + 10], fill=[(226, 150, 40), (190, 70, 40), (120, 150, 60), (236, 200, 90)][(i * 2 + k + x) % 4])
                        d.line([(u + 3, b + 4), (u + 9, b - 4)], fill=(206, 200, 190), width=2)
                elif art == "fruechte":
                    d.ellipse([q + 2, b + 1, q + 14, b + 13], fill=(96, 150, 70), outline=INK); d.line([(q + 4, b + 7), (q + 12, b + 7)], fill=(60, 110, 50))                         # Melone
                    d.ellipse([q + 16, b + 3, q + 25, b + 14], fill=(226, 170, 50), outline=INK)                                                                                # Ananas
                    for k in range(3): d.line([(q + 20, b + 3), (q + 17 + k * 3, b - 5)], fill=BLATT1, width=2)
                    d.arc([q + 6, b - 4, q + 20, b + 8], 200, 340, fill=(240, 210, 70), width=3)                                                                                # Bananen
                    d.ellipse([q + 24, b + 6, q + 31, b + 13], fill=(120, 84, 56), outline=INK)                                                                                 # Kokosnuss
                    d.ellipse([q + 10, b + 8, q + 16, b + 14], fill=[(220, 60, 50), (240, 140, 40)][(i + x) % 2], outline=INK)
                elif art == "fladen":
                    d.ellipse([q + 2, b + 2, q + 16, b + 12], fill=(230, 196, 140), outline=(160, 120, 70)); d.ellipse([q + 4, b + 1, q + 18, b + 10], fill=(238, 208, 150), outline=(160, 120, 70))
                    for k, col in enumerate(((226, 200, 150), (150, 90, 60), (120, 160, 80))): d.ellipse([q + 19, b + 1 + k * 5, q + 28, b + 6 + k * 5], fill=(236, 230, 214), outline=INK); d.ellipse([q + 21, b + 2 + k * 5, q + 26, b + 5 + k * 5], fill=col)
                else:
                    d.ellipse([q + 5, b + 1, q + 27, b + 14], fill=(50, 46, 44), outline=INK); d.ellipse([q + 8, b + 3, q + 24, b + 11], fill=(190, 110, 50)); d.line([(q + 20, b + 5), (q + 29, b - 5)], fill=(206, 200, 190), width=2)
        room.add(e, draw)
        if art in ("spiesse", "curry", "suppe"): room.lamp((a + c) / 2, b + 8, 56, 0.7)
    return item


def tellerstapel():
    """Tellerstation am Anfang eines Buffets"""
    return F.counter("bamboo", BAMBUS, ["plates", "plates"], hgt=12)


def spuelstrasse():
    """Spuelkueche: Becken mit Brause, Korbstapel, Abtropfflaeche (Edelstahl)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "spuele")

        def draw(d, im):
            room.shadow(a, b, c, e)
            F.box(d, a, b + 14, c, e, 14, (200, 204, 210), (150, 156, 164)); F._front(d, a, e, c, 14, "steel")
            for i in range(w):
                q = a + i * T + 3
                if i % 2 == 0:
                    d.rectangle([q, b + 3, q + 24, b + 13], fill=(110, 150, 170), outline=INK); d.arc([q + 8, b - 9, q + 18, b + 5], 180, 360, fill=(210, 214, 220), width=2); d.line([(q + 18, b - 2), (q + 18, b + 4)], fill=(210, 214, 220), width=2)
                    for k in range(3): d.ellipse([q + 3 + k * 6, b + 6, q + 9 + k * 6, b + 11], fill=(252, 252, 252), outline=(160, 160, 160))
                else:
                    for k in range(3): d.rectangle([q + 1, b + 9 - k * 5, q + 23, b + 13 - k * 5], fill=(96, 150, 200), outline=INK)
                    for u in range(int(q) + 4, int(q) + 22, 4): d.line([(u, b - 2), (u, b + 2)], fill=(252, 252, 252))
        room.add(e, draw)
    return item


# ====================== Medizin, Service ======================
def med(art="liege"):
    """Medizinische Station: liege (Behandlungsliege, 2 x 1), bett (Ruhebett mit Vorhangschiene, 1 x 2), wagen (Verbandwagen), tropf (Infusionsstaender),
    rollstuhl, trage (Fahrtrage, 2 x 1), schrank (Medikamentenschrank, verschlossen), ekg (Geraeteturm), waage"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        if art in ("liege", "bett", "trage"): room.spot("bett", a + 16 if w > h else m, (b + e) / 2, {"liege": "behandlung", "bett": "ruhe", "trage": "trage"}[art])
        else: room.spot("geraet", m, (b + e) / 2, {"wagen": "verbandwagen", "tropf": "infusion", "rollstuhl": "rollstuhl", "schrank": "medikamentenschrank", "ekg": "ueberwachung", "waage": "waage"}[art])
        weiss, gruen = (250, 250, 248), (150, 206, 190)

        def draw(d, im):
            if art in ("liege", "trage"):
                room.shadow(a + 3, b + 12, c - 3, e - 2)
                for u in (a + 7, c - 9): d.line([(u, b + 16), (u, e - 3)], fill=(120, 126, 134), width=2)
                if art == "trage":
                    for u in (a + 7, c - 9): d.ellipse([u - 3, e - 7, u + 3, e - 1], fill=KOHLE, outline=INK)
                d.rounded_rectangle([a + 3, b + 6, c - 3, e - 10], 4, fill=gruen if art == "liege" else (236, 120, 60), outline=INK)
                d.rounded_rectangle([a + 5, b + 8, a + 19, e - 12], 3, fill=weiss, outline=(170, 170, 170))
                d.line([(a + 22, b + 8), (c - 6, b + 8)], fill=lite(gruen, 30) if art == "liege" else (250, 170, 110))
                if art == "liege": d.rectangle([a + 21, b + 9, c - 5, e - 13], fill=(236, 246, 244), outline=(170, 200, 196))        # Papierauflage
                else:
                    for u in (a + 28, c - 18): d.rectangle([u, b + 6, u + 3, e - 10], fill=KOHLE)
            elif art == "bett":
                room.shadow(a + 3, b + 6, c - 3, e - 2)
                d.rectangle([a + 3, b + 2, c - 3, b + 10], fill=(150, 156, 164), outline=INK)
                d.rounded_rectangle([a + 4, b + 8, c - 4, e - 3], 3, fill=weiss, outline=INK)
                d.rounded_rectangle([a + 7, b + 10, c - 7, b + 20], 3, fill=(236, 240, 244), outline=(170, 170, 170))
                d.rectangle([a + 4, b + 30, c - 4, e - 3], fill=gruen, outline=INK); d.line([(a + 5, b + 33), (c - 5, b + 33)], fill=lite(gruen, 30))
                d.rectangle([a + 3, e - 5, c - 3, e - 1], fill=(150, 156, 164), outline=INK)
            elif art == "wagen":
                room.shadow(a + 5, e - 10, c - 5, e - 1)
                d.rectangle([a + 6, e - 26, c - 6, e - 5], fill=weiss, outline=INK)
                for v in (e - 20, e - 13): d.line([(a + 7, v), (c - 7, v)], fill=(170, 176, 184)); d.rectangle([m - 3, v + 2, m + 3, v + 3], fill=(120, 126, 134))
                d.rectangle([a + 6, e - 30, c - 6, e - 26], fill=(214, 50, 50), outline=INK)
                d.rectangle([a + 9, e - 36, a + 15, e - 30], fill=(250, 250, 250), outline=INK); d.rectangle([c - 16, e - 35, c - 10, e - 30], fill=(170, 210, 230), outline=INK)
                for u in (a + 8, c - 8): d.ellipse([u - 2, e - 5, u + 2, e - 1], fill=KOHLE)
            elif art == "tropf":
                room.shadow(m - 7, e - 5, m + 7, e, 1)
                d.line([(m, e - 2), (m, e - 46)], fill=(170, 176, 184), width=2); d.line([(m - 7, e - 2), (m + 7, e - 2)], fill=(120, 126, 134), width=2)
                d.line([(m - 6, e - 46), (m + 6, e - 46)], fill=(170, 176, 184), width=2)
                d.rounded_rectangle([m - 8, e - 44, m - 2, e - 32], 2, fill=(206, 232, 244), outline=INK); d.line([(m - 5, e - 32), (m - 5, e - 16)], fill=(150, 200, 230))
            elif art == "rollstuhl":
                room.shadow(m - 10, e - 8, m + 10, e, 1)
                d.ellipse([m - 12, e - 18, m + 2, e - 2], outline=INK, width=2); d.ellipse([m + 4, e - 8, m + 10, e - 2], outline=INK, width=2)
                d.rectangle([m - 7, e - 22, m + 7, e - 14], fill=(60, 90, 150), outline=INK); d.rectangle([m - 8, e - 34, m - 4, e - 14], fill=(60, 90, 150), outline=INK)
                d.line([(m - 8, e - 34), (m - 13, e - 36)], fill=INK, width=2); d.line([(m + 7, e - 14), (m + 10, e - 6)], fill=(120, 126, 134), width=2)
            elif art == "schrank":
                room.shadow(a + 3, e - 10, c - 3, e - 1)
                d.rectangle([a + 3, b - 20, c - 3, e - 2], fill=weiss, outline=INK)
                for i in range(max(1, w)):
                    u = a + 4 + i * T
                    d.rectangle([u + 1, b - 17, u + 22, b + 4], fill=(206, 232, 244), outline=(150, 170, 180))
                    for k in range(4): d.rectangle([u + 3 + k * 5, b - 6, u + 6 + k * 5, b + 3], fill=[(250, 250, 250), (236, 200, 90), (150, 200, 230), (240, 150, 150)][(k + i) % 4], outline=(150, 150, 150))
                    for k in range(4): d.rectangle([u + 3 + k * 5, b - 15, u + 6 + k * 5, b - 9], fill=[(170, 120, 70), (250, 250, 250), (120, 180, 140), (236, 200, 90)][(k + i) % 4], outline=(150, 150, 150))
                    d.rectangle([u + 1, b + 8, u + 22, e - 5], fill=(236, 240, 240), outline=(170, 170, 170)); d.ellipse([u + 10, b + 14, u + 14, b + 18], fill=(214, 50, 50), outline=INK)
            elif art == "ekg":
                room.shadow(m - 9, e - 8, m + 9, e - 1)
                d.rectangle([m - 2, e - 26, m + 2, e - 3], fill=(170, 176, 184), outline=INK); d.rectangle([m - 9, e - 5, m + 9, e - 1], fill=(120, 126, 134), outline=INK)
                d.rectangle([m - 11, e - 44, m + 11, e - 26], fill=(40, 44, 52), outline=INK)
                d.line([(m - 8, e - 35), (m - 4, e - 35), (m - 2, e - 41), (m + 1, e - 30), (m + 3, e - 35), (m + 8, e - 35)], fill=(110, 230, 140))
                d.rectangle([m - 8, e - 24, m + 8, e - 16], fill=(214, 218, 224), outline=INK); d.ellipse([m - 6, e - 22, m - 2, e - 18], fill=(214, 50, 50)); d.ellipse([m + 2, e - 22, m + 6, e - 18], fill=(90, 200, 110))
            else:
                room.shadow(m - 9, e - 6, m + 9, e, 1)
                d.rectangle([m - 10, e - 5, m + 10, e - 1], fill=(214, 218, 224), outline=INK); d.rectangle([m - 1, e - 34, m + 1, e - 5], fill=(170, 176, 184)); d.rectangle([m - 6, e - 40, m + 6, e - 33], fill=weiss, outline=INK)
        room.add(e - 1, draw)
    return item


def snacktisch():
    """Niedriger Tisch im Kinderwarteraum: Obstschale, Keksglas, Saftbecher (kostenlos)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 3, (y + h) * T - 3
        room.spot("ausgabe", (a + c) / 2, (b + e) / 2, "snacks")

        def draw(d, im):
            room.shadow(a, b, c, e); F.box(d, a, b + 7, c, e, 7, (250, 240, 214), (240, 170, 80))
            d.pieslice([a + 1, b - 3, a + 15, b + 11], 0, 180, fill=TUERKIS, outline=INK)
            for u, v, col in ((a + 4, b + 1, (220, 60, 50)), (a + 8, b - 1, (250, 200, 70)), (a + 12, b + 1, (120, 190, 80))): d.ellipse([u - 3, v - 3, u + 3, v + 3], fill=col, outline=INK)
            d.arc([a + 4, b - 8, a + 13, b + 1], 200, 330, fill=(250, 214, 80), width=2)
            d.rectangle([c - 9, b - 6, c - 2, b + 5], fill=(214, 236, 244), outline=INK); d.rectangle([c - 9, b - 8, c - 2, b - 6], fill=ROT, outline=INK)
            for u, v in ((c - 7, b + 3), (c - 4, b + 3), (c - 6, b), (c - 4, b - 2)): d.ellipse([u - 1, v - 1, u + 1, v + 1], fill=(190, 130, 70))
            for i, u in enumerate((a + 5, a + 11, a + 17)): d.rectangle([u - 2, b + 9, u + 2, b + 14], fill=[(250, 150, 60), (236, 90, 110), (250, 150, 60)][i], outline=INK)
        room.add(e, draw)
    return item


def kinderwagen():
    """Kinderwagenparkplatz: zwei Wagen je Feld"""
    def item(room, x, y, w, h):
        a, e = x * T, (y + h) * T - 3
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "kinderwagen")

        def draw(d, im):
            for i in range(w):
                u = a + i * T + 16; col = [(60, 110, 170), (200, 80, 80), (90, 160, 110)][(i + x + y) % 3]
                room.shadow(u - 10, e - 6, u + 10, e, 1)
                d.pieslice([u - 11, e - 26, u + 9, e - 6], 180, 360, fill=col, outline=INK); d.rectangle([u - 11, e - 16, u + 9, e - 9], fill=dark(col, 0.8), outline=INK)
                d.line([(u + 9, e - 14), (u + 14, e - 26)], fill=INK, width=2)
                for q in (u - 7, u + 5): d.ellipse([q - 3, e - 7, q + 3, e - 1], outline=INK, width=2)
        room.add(e, draw)
    return item


def wasserspeier():
    """Steinkopf in der Wand, aus dessen Maul Wasser in die Rinne darunter faellt"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; n = py + ph * 0.45
        d.rectangle([m - 9, n - 10, m + 9, n + 8], fill=FELS0, outline=INK); d.rectangle([m - 11, n - 13, m + 11, n - 9], fill=FELS1, outline=INK)
        d.rectangle([m - 6, n - 6, m - 2, n - 3], fill=KOHLE); d.rectangle([m + 2, n - 6, m + 6, n - 3], fill=KOHLE)
        d.rectangle([m - 5, n + 1, m + 5, n + 6], fill=KOHLE)
        d.rectangle([m - 3, n + 3, m + 3, py + ph - 1], fill=(64, 150, 168)); d.line([(m - 1, n + 4), (m - 1, py + ph - 2)], fill=(150, 214, 222))
        blatt(d, m - 10, n + 6, 8, 2.2, BLATT1, BLATT2); blatt(d, m + 9, n - 10, 7, -0.6, BLATT0, BLATT2)
    return deco


def durchreiche(front=HOLZ):
    """Durchreiche bzw. Abholfenster von oben: Brett quer durch die Wand, darauf Tueten mit Nummernmarken (Moebel auf einem Feld der Wandlinie)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            d.rectangle([a, b, c - 1, e - 1], fill=(64, 52, 44), outline=INK)
            d.rectangle([a - 3, b + 4, c + 2, e - 5], fill=front, outline=INK); d.line([(a - 2, b + 6), (c + 1, b + 6)], fill=lite(front, 30))
            for i, v in enumerate(range(int(b) + 8, int(e) - 12, 11)):
                u = a + 8 + (i % 2) * 8
                d.polygon([(u, v + 9), (u + 1, v), (u + 9, v), (u + 10, v + 9)], fill=(226, 206, 160), outline=DHOLZ); d.rectangle([u + 3, v - 3, u + 7, v], fill=[ROT, LAPIS, BLATT1][i % 3])
            d.ellipse([c - 9, e - 13, c - 3, e - 7], fill=GOLD, outline=GOLD2)
        room.add(e, draw); room.lamp((a + c) / 2, (b + e) / 2, 44, 0.6)
    return item


def kulissengang(art="stein"):
    """Durchgang des Personals in einer Innenwand, der nach Kulisse aussieht (begehbar: walk=True): in einer Laengswand ein angelehntes Tuerblatt,
    in einer Querwand eine Platte von vorn. Arten wie kulissentuer."""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        col = {"stein": SAND2, "holz": HOLZ, "bambus": BAMBUS, "kiste": (176, 136, 86), "fels": FELS1, "grab": GRAB1}[art]
        wand = lambda i, j: 0 <= i < room.w and 0 <= j < room.h and room.kind[j][i] == "wall"
        laengs = wand(x, y - 1) and wand(x, y + 1)             # Wand laeuft von Nord nach Sued
        room.spot("kulissentuer", a + 16, b + 16)

        def draw(d, im):
            if laengs:
                d.rectangle([a + 10, b, a + 21, b + T - 1], fill=dark(col, 0.82), outline=INK)
                d.rectangle([a + 12, b + 2, a + 16, b + T - 3], fill=col, outline=INK); d.ellipse([a + 12, b + 13, a + 16, b + 17], fill=GOLD, outline=GOLD2)
                d.line([(a + 20, b + 2), (a + 20, b + T - 3)], fill=(255, 226, 150))
            else:
                d.rectangle([a + 1, b - 6, a + T - 2, b + T - 1], fill=col, outline=INK); d.rectangle([a + 4, b - 3, a + T - 5, b + T - 4], outline=dark(col, 0.74))
                for i, u in enumerate(range(a + 7, a + T - 10, 8)): glyphe(d, u, b + 2, i * 5 + x + y, dark(col, 0.68))
                d.ellipse([a + T - 9, b + 12, a + T - 5, b + 16], fill=GOLD, outline=GOLD2); d.line([(a + T - 3, b - 4), (a + T - 3, b + T - 3)], fill=(255, 226, 150))
        room.add(b - 900 if laengs else b + T, draw)
    return item
