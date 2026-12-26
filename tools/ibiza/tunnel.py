"""Versorgungstunnel unter dem Resort: Zusatzkarte „tunnel“ der Ibiza-Welt. ALLES AUSGEDACHT, im echten Haus gibt es dafuer keine Vorlage.
Ausfuehren: python tools/ibiza/tunnel.py            (backt art/ibiza/in-tunnel/, schreibt js/quest/karten/tunnel.gen.js und js/ibiza/orte/tunnel.gen.js)
            python tools/ibiza/tunnel.py bild <datei.png> [x0 y0 w h]   (nur ein Pruefbild, Ausschnitt in Feldern)
            python tools/ibiza/tunnel.py daten          (nur Karte und Orte neu schreiben, Bilder bleiben: fuer Stellen, Bereiche, Merkmale)
Lage: Die Karte liegt unter der Hotelkarte. Feld unten = (Feld oben - (33, 20)) * 0,7; oben(x, y) rechnet zurueck. Jeder Ausgang liegt unter dem Ort,
an dem er oben herauskommt (Tabelle AUSGAENGE, in js/ibiza/tunnel/ steht dieselbe Liste mit den Stellen oben).
Gebaut mit dem Raumbaukasten (inroom.py): eigene Boeden und Wandstile, eigene Moebel und Wanddeko unten in dieser Datei. Jeder Abschnitt hat seinen
Farbstreifen an der Wand (rot Hauptgang, gelb Versorgung, gruen Waesche, blau Wasser, orange Technik; der alte Teil ist Ziegel, der Fels nackt)."""
import sys, os, pathlib, math
HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))
import numpy as np
from PIL import Image, ImageDraw
import noise as N, pal as P, inroom, infurn as F, infurn2 as G, zusatz, orte as O, sprites as SPR
from inroom import Room, T, dark, lite

INK = P.INK
W, H = 136, 114
MASS, OX, OY = 0.7, 33, 20
oben = lambda x, y: (round(x / MASS + OX, 1), round(y / MASS + OY, 1))
ROT, GELB, GRUEN, BLAU, ORANGE = (190, 62, 52), (226, 186, 60), (72, 160, 104), (58, 120, 190), (232, 134, 52)

# ---------- eigene Boeden und Wandstile (inroom.py bleibt, wie es ist) ----------
EIGEN = {"beton": ((176, 176, 170), (164, 164, 158), (138, 138, 134)), "betonalt": ((140, 142, 134), (126, 128, 122), (98, 100, 96)),
         "riffel": ((116, 122, 130), (98, 104, 112), (70, 74, 82)), "lino": ((128, 168, 146), (112, 154, 132), (84, 122, 104)),
         "pflaster": ((150, 132, 112), (134, 116, 98), (98, 84, 70)), "fels": ((122, 112, 100), (106, 97, 87), (80, 73, 66)),
         "nass": ((104, 118, 120), (90, 104, 108), (66, 80, 86)), "sandholz": (P.W0, P.W1, P.W2), "gelbfliese": ((244, 240, 222), (232, 226, 204), (176, 170, 150)), "tuempel": ((96, 150, 150), (52, 96, 104), (34, 66, 76))}
inroom.FLOORS.update(EIGEN); inroom.SCENERY.add("tuempel")
BETON = (186, 184, 176)
inroom.WALLS.update({
    "t-rot": (BETON, ROT, (112, 110, 104), "panel"), "t-gelb": (BETON, GELB, (112, 110, 104), "panel"), "t-gruen": (BETON, GRUEN, (112, 110, 104), "panel"),
    "t-blau": ((214, 228, 232), BLAU, (96, 110, 124), "tile"), "t-orange": ((170, 172, 174), ORANGE, (96, 98, 102), "panel"),
    "t-alt": ((146, 82, 64), None, (82, 46, 38), "brick"), "t-fels": ((96, 88, 80), None, (62, 57, 52), "stone"),
    "t-kalt": ((228, 238, 242), None, (150, 176, 188), "tile"), "t-bunker": ((132, 148, 120), (98, 114, 92), (60, 72, 58), None),
    "t-keller": ((206, 190, 160), None, (140, 124, 98), "stone"), "t-schwarz": ((44, 44, 52), None, (24, 24, 30), "slat")})
_alt = inroom._floor


def _floor(rgb, m, kind, X, Y):
    if kind not in EIGEN: return _alt(rgb, m, kind, X, Y)
    c0, c1, c2 = EIGEN[kind]; h1 = N.hash2(X, Y, 601)
    rgb[m] = c1
    if kind in ("beton", "betonalt"):
        rgb[m & (N.fbm(X, Y, 90, 602, 2) > 0.58)] = c0
        rgb[m & (h1 < 0.03)] = c2
        rgb[m & ((X % 96 == 0) | (Y % 96 == 0))] = c2                                             # Dehnfugen
        rgb[m & (np.abs(N.fbm(X, Y, 60, 603, 2) - 0.5) < 0.003) & (N.fbm(X, Y, 200, 611, 2) > 0.52)] = dark(c2, 0.86)                  # Risse
        if kind == "betonalt": rgb[m & (N.fbm(X, Y, 40, 604, 2) > 0.66)] = (100, 116, 94)         # feuchte Flecken
    elif kind == "riffel":
        rgb[m & (((X + Y) % 8 < 2) ^ ((X - Y) % 8 < 2))] = c0
        rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2
        rgb[m & ((X % 64 == 4) & (Y % 64 == 4))] = lite(c0, 40)
    elif kind == "lino":
        rgb[m & (h1 < 0.14)] = c0; rgb[m & (h1 > 0.94)] = c2; rgb[m & (X % 128 == 0)] = c2
    elif kind == "pflaster":
        d1, d2, ox, oy, idv = N.cells(X, Y, 13, 605)
        rgb[m & (idv > 0.6)] = c0; rgb[m & (idv < 0.12)] = dark(c1, 0.86); rgb[m & (d2 - d1 < 1.5)] = c2
    elif kind == "fels":
        v = N.fbm(X, Y, 70, 606, 3)
        rgb[m & (v > 0.56)] = c0; rgb[m & (v < 0.42)] = c2
        rgb[m & (np.abs(N.fbm(X, Y, 50, 607, 2) - 0.5) < 0.006)] = dark(c2, 0.7)
        rgb[m & (h1 < 0.012)] = lite(c0, 26)
    elif kind == "nass":
        v = N.fbm(X, Y, 46, 608, 2)
        rgb[m & (v > 0.54)] = c2; rgb[m & (np.abs(v - 0.54) < 0.008)] = lite(c0, 30); rgb[m & (v < 0.36)] = c0
        rgb[m & ((X % 96 == 0) | (Y % 96 == 0))] = dark(c2, 0.9)
    elif kind == "sandholz":
        _alt(rgb, m, "deck", X, Y)
        v = N.fbm(X, Y, 60, 609, 2)
        rgb[m & (v > 0.6)] = P.Y1; rgb[m & (v > 0.68)] = P.Y0; rgb[m & (v > 0.6) & (h1 < 0.05)] = P.Y3
    elif kind == "tuempel":
        v = N.fbm(X, Y, 30, 610, 2)
        rgb[m & (v > 0.56)] = c2; rgb[m & (np.abs(v - 0.5) < 0.012)] = c0
    elif kind == "gelbfliese":
        rgb[m & (((X // 16) + (Y // 16)) % 2 == 0)] = c0; rgb[m & ((X % 16 == 0) | (Y % 16 == 0))] = c2
        rgb[m & (X % 96 > 40) & (X % 96 < 46)] = GELB                                             # Laufstreifen


inroom._floor = _floor

# ---------- Wanddeko: fn(room, d, im, px, py, pw, ph) ----------
def rohre(farben=((176, 60, 50), (70, 120, 180), (170, 172, 176)), rad=192):
    def deco(room, d, im, px, py, pw, ph):
        for i, c in enumerate(farben):
            y = py + 7 + i * 9
            d.rectangle([px, y, px + pw - 1, y + 5], fill=c); d.line([(px, y + 1), (px + pw - 1, y + 1)], fill=lite(c, 44)); d.line([(px, y + 5), (px + pw - 1, y + 5)], fill=dark(c, 0.6))
            for q in range(px + 12 + i * 7, px + pw - 4, 64): d.rectangle([q, y - 1, q + 3, y + 6], fill=dark(c, 0.7), outline=INK)
        for q in range(px + 44, px + pw - 20, rad):
            d.line([(q, py + 8), (q, py + 2)], fill=INK); d.ellipse([q - 5, py - 3, q + 5, py + 5], outline=(210, 50, 40), width=2); d.point((q, py + 1), fill=INK)
    return deco


def pfeil(d, cx, cy, wohin, col=INK):
    p = [(-6, -1), (0, -1), (0, -4), (6, 0), (0, 4), (0, 1), (-6, 1)]
    r = {"r": lambda x, y: (x, y), "l": lambda x, y: (-x, y), "o": lambda x, y: (y, -x), "u": lambda x, y: (y, x)}[wohin]
    d.polygon([(cx + r(x, y)[0], cy + r(x, y)[1]) for x, y in p], fill=col)


def schild(farbe, wohin="r", farbe2=None):
    def deco(room, d, im, px, py, pw, ph):
        a, b = px + 3, py + (34 if ph > T else 8)
        d.rectangle([a, b, a + 25, b + 15], fill=(246, 246, 238), outline=INK); d.rectangle([a + 1, b + 1, a + 7, b + 14], fill=farbe)
        if farbe2: d.rectangle([a + 1, b + 8, a + 7, b + 14], fill=farbe2)
        pfeil(d, a + 17, b + 8, wohin)
    return deco


def schalter():
    def deco(room, d, im, px, py, pw, ph):
        a, b = px + 11, py + ph - 30
        d.line([(a + 5, py + 2), (a + 5, b)], fill=(120, 122, 126), width=2)
        d.rectangle([a, b, a + 10, b + 13], fill=(232, 232, 226), outline=INK); d.rectangle([a + 3, b + 2, a + 7, b + 8], fill=(252, 252, 248), outline=(120, 120, 120)); d.point((a + 5, b + 11), fill=(255, 140, 40))
    return deco


def tuer(col=(150, 154, 162), art="stahl"):
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px + 4, px + pw - 5, py + ph - 1; b = e - 48 if ph > T else py + 2
        d.rectangle([a - 2, b - 2, c + 2, e], fill=dark(col, 0.6), outline=INK); d.rectangle([a, b, c, e], fill=col); d.line([(a + 1, b + 1), (a + 1, e)], fill=lite(col, 30))
        if art == "warn":
            for q in range(a, c - 4, 10): d.polygon([(q, b + 6), (q + 5, b + 6), (q + 9, b), (q + 4, b)], fill=(240, 200, 60))
        elif art == "kuehl":
            d.rectangle([a + 4, b + 6, c - 4, b + 18], fill=(210, 236, 246), outline=(120, 150, 170)); d.rectangle([c - 8, b + 22, c - 4, e - 12], fill=(60, 62, 68))
            for q in range(a + 6, c - 5, 5): d.point((q, b + 8 + q % 7), fill=(255, 255, 255))
        elif art == "aufzug":
            d.line([((a + c) // 2, b), ((a + c) // 2, e)], fill=INK); d.rectangle([a + 4, b + 8, (a + c) // 2 - 3, b + 20], fill=(40, 44, 52)); d.rectangle([c + 4, e - 28, c + 8, e - 20], fill=(240, 200, 60), outline=INK)
        elif art == "bunker":
            d.ellipse([(a + c) // 2 - 9, (b + e) // 2 - 9, (a + c) // 2 + 9, (b + e) // 2 + 9], outline=(60, 62, 68), width=3); d.line([((a + c) // 2 - 9, (b + e) // 2), ((a + c) // 2 + 9, (b + e) // 2)], fill=(60, 62, 68), width=2)
            for q in (a + 3, c - 3):
                for v in range(b + 4, e - 2, 9): d.point((q, v), fill=INK)
        elif art == "gitter":
            for q in range(a + 3, c, 5): d.line([(q, b + 2), (q, e - 2)], fill=(70, 60, 50), width=2)
            d.rectangle([a, b, c, e], outline=(70, 60, 50)); d.line([(a, (b + e) // 2), (c, (b + e) // 2)], fill=(70, 60, 50), width=2)
        if art in ("stahl", "warn"): d.rectangle([c - 7, (b + e) // 2, c - 3, (b + e) // 2 + 5], fill=(50, 52, 58))
    return deco


def leiter(licht=False, luke=False):
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 8, px + pw - 9
        d.rectangle([a - 4, py + 1, c + 4, py + 13], fill=(18, 18, 22), outline=INK)
        if licht:
            for q in range(a - 1, c + 3, 5): d.line([(q, py + 3), (q, py + 11)], fill=(255, 236, 170))
        if luke: d.rectangle([a - 4, py + 1, c + 4, py + 5], fill=(120, 96, 60), outline=INK); d.rectangle([(a + c) // 2 - 2, py + 5, (a + c) // 2 + 2, py + 8], fill=(200, 204, 210))
        for x in (a, c): d.line([(x, py + 5), (x, py + ph - 2)], fill=(196, 160, 50), width=2)
        for y in range(py + 10, py + ph - 2, 7): d.line([(a, y), (c, y)], fill=(226, 190, 80), width=2)
    return deco


def poolfenster():
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 5, py + 7, px + pw - 6, py + ph - 15
        d.rectangle([a - 4, b - 4, c + 4, e + 4], fill=(124, 128, 136), outline=INK)
        for y in range(b, e + 1):
            k = (y - b) / max(1, e - b); d.line([(a, y), (c, y)], fill=(int(126 - 76 * k), int(222 - 96 * k), int(244 - 64 * k)))
        r = N.rnd(4277)
        for i in range(pw // 12):
            x = a + 4 + int(r.random() * (c - a - 14)); y = b + 3 + int(r.random() * (e - b - 14)); d.line([(x, y), (x + 7, y + 3), (x + 12, y + 1)], fill=(204, 246, 252))
        for i, q in enumerate(range(a + 26, c - 20, 58)):                       # Beine von oben, Badehose am Rand
            s = P.SKIN[(i * 2) % 4]
            d.rectangle([q, b, q + 3, b + 13 + i % 2 * 3], fill=s); d.rectangle([q + 7, b, q + 10, b + 10 + (i + 1) % 2 * 4], fill=s)
        d.ellipse([c - 30, e - 8, c - 18, e - 3], outline=(230, 70, 60), width=2)                     # Tauchring am Grund
        d.rectangle([a + 14, e - 5, a + 24, e - 2], fill=(244, 206, 70), outline=(170, 140, 40))      # eine Badelatsche
        for q in range(a + 46, c - 10, 48): d.line([(q, b), (q, e)], fill=(124, 128, 136), width=3)
        for q in range(a - 2, c + 3, 12): d.point((q, b - 2), fill=INK); d.point((q, e + 2), fill=INK)
    return deco


def kasten(art="sicherung"):
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 5, py + ph - 42, px + pw - 6, py + ph - 12
        if art == "sicherung":
            d.rectangle([a, b, c, e], fill=(196, 200, 206), outline=INK); d.polygon([(a + 6, b + 16), (a + 11, b + 6), (a + 16, b + 16)], fill=(244, 206, 60), outline=INK); d.line([(a + 11, b + 9), (a + 11, b + 13)], fill=INK)
            d.rectangle([c - 5, b + 12, c - 3, b + 18], fill=(60, 62, 68)); d.line([(a + 3, e - 5), (c - 3, e - 5)], fill=(150, 154, 160))
        elif art == "schrank":
            for i, q in enumerate(range(px + 2, px + pw - 21, 22)):
                d.rectangle([q, py + 6, q + 20, py + ph - 8], fill=(156, 162, 170), outline=INK); d.line([(q + 1, py + 7), (q + 1, py + ph - 9)], fill=(190, 196, 204))
                for j, cc in enumerate(((90, 210, 120), (240, 200, 60), (230, 70, 60))): d.rectangle([q + 4 + j * 5, py + 11, q + 6 + j * 5, py + 13], fill=cc if (i + j) % 3 else (70, 72, 78))
                d.rectangle([q + 4, py + 18, q + 16, py + 27], fill=(30, 40, 36), outline=INK); d.line([(q + 6, py + 24), (q + 9, py + 21), (q + 12, py + 23), (q + 15, py + 20)], fill=(120, 230, 150))
                d.rectangle([q + 15, py + 34, q + 17, py + 42], fill=(60, 62, 68))
        elif art == "plan":
            d.rectangle([a - 2, b - 8, c + 2, e], fill=(250, 248, 236), outline=INK)
            for cc, pts in ((ROT, [(a + 2, b + 2), (c - 2, b + 2)]), (ROT, [(a + 16, b + 2), (a + 16, e - 6)]), (GELB, [(a + 5, b - 5), (a + 5, b + 2)]), (GRUEN, [(a + 11, b + 2), (a + 11, e - 9)]),
                            (ORANGE, [(c - 8, b - 5), (c - 8, b + 2)]), (BLAU, [(a + 2, e - 6), (a + 16, e - 6)]), ((120, 90, 70), [(a + 16, e - 6), (c - 2, e - 6), (c - 2, e - 2)])):
                d.line(pts, fill=cc, width=2)
            d.ellipse([a + 14, b, a + 18, b + 4], fill=INK)
        elif art == "tafel":
            d.rectangle([a - 2, b - 6, c + 2, e - 2], fill=(176, 136, 90), outline=INK)
            for i, (x, y) in enumerate(((a + 1, b - 3), (a + 12, b), (a + 4, b + 10), (c - 12, b - 4), (c - 10, b + 9))): d.rectangle([x, y, x + 8, y + 10], fill=[(250, 250, 244), (250, 236, 160), (220, 236, 250)][i % 3], outline=(150, 150, 140)); d.point((x + 4, y + 1), fill=(220, 60, 50))
        elif art == "tresor":
            d.rectangle([px + 2, py + 4, px + pw - 3, py + ph - 8], fill=(98, 104, 112), outline=INK); d.rectangle([px + 5, py + 7, px + pw - 6, py + ph - 11], outline=(70, 74, 82))
            for q in range(px + 8, px + pw - 6, 10):
                for v in (py + 10, py + ph - 14): d.point((q, v), fill=(190, 194, 200))
            d.line([(px + 12, py + 22), (px + pw - 14, py + 22 + 6)], fill=(60, 64, 70))
        elif art == "werkzeug":
            d.rectangle([px + 2, py + 6, px + pw - 3, py + ph - 20], fill=(206, 176, 126), outline=INK)
            for i, q in enumerate(range(px + 7, px + pw - 10, 9)):
                cc = [(190, 60, 50), (60, 62, 68), (230, 180, 50), (70, 110, 170)][i % 4]; hh = 10 + (i * 5) % 9
                d.line([(q, py + 10), (q, py + 10 + hh)], fill=cc, width=2); d.rectangle([q - 2, py + 9, q + 2, py + 12], fill=(170, 174, 180))
        elif art == "gitter":
            d.rectangle([a, b + 4, c, e - 6], fill=(60, 62, 68), outline=INK)
            for q in range(b + 7, e - 7, 4): d.line([(a + 2, q), (c - 2, q)], fill=(150, 154, 160))
        elif art == "zapf":                                                    # Verteiler der Fassleitung: Kupferrohre, Haehne, Manometer
            for i, q in enumerate(range(px + 6, px + pw - 6, 12)):
                d.line([(q, py + 2), (q, py + ph - 16)], fill=(196, 120, 70), width=3); d.rectangle([q - 3, py + ph - 26, q + 3, py + ph - 20], fill=[(230, 70, 60), (70, 120, 190), (240, 200, 60), (90, 180, 110)][i % 4], outline=INK)
            d.ellipse([px + pw - 22, py + 8, px + pw - 8, py + 22], fill=(250, 250, 246), outline=INK); d.line([(px + pw - 15, py + 15), (px + pw - 11, py + 11)], fill=(220, 50, 40))
        elif art == "uhr":
            d.ellipse([a + 2, b - 2, a + 20, b + 16], fill=(250, 250, 246), outline=INK); d.line([(a + 11, b + 7), (a + 11, b + 1)], fill=INK); d.line([(a + 11, b + 7), (a + 15, b + 9)], fill=INK)
    return deco


# ---------- Moebel: fn(room, x, y, w, h) ----------
def band():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 5, y * T, (x + w) * T - 5, (y + h) * T
        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            d.rectangle([a, b, c, e - 1], fill=(84, 88, 96), outline=INK); d.rectangle([a + 3, b + 1, c - 3, e - 2], fill=(44, 46, 52))
            for q in range(b + 6, e - 6, 12): d.line([(a + 6, q + 4), ((a + c) // 2, q), (c - 6, q + 4)], fill=(78, 82, 92))
            for i, q in enumerate(range(b + 26, e - 26, 100)):
                cc = [(250, 250, 250), (236, 240, 246), (246, 240, 226)][i % 3]
                d.ellipse([a + 3, q, c - 3, q + 22], fill=cc, outline=(150, 150, 150)); d.arc([a + 7, q + 4, c - 7, q + 14], 200, 340, fill=(190, 190, 190)); d.rectangle([(a + c) // 2 - 2, q - 3, (a + c) // 2 + 2, q + 1], fill=cc, outline=(150, 150, 150))
            for q in range(b + 4, e - 4, 32):
                d.rectangle([a - 3, q, a, q + 6], fill=(170, 174, 182), outline=INK); d.rectangle([c, q, c + 3, q + 6], fill=(170, 174, 182), outline=INK)
        room.add(e, draw)
    return item


def faesser(n=None):
    def item(room, x, y, w, h):
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "fass")
        def draw(d, im):
            for j in range(h):
                for i in range(w):
                    a, b = (x + i) * T + 3, (y + j) * T + 2
                    room.shadow(a, b + 10, a + 26, b + 28, 1)
                    d.rectangle([a, b + 7, a + 26, b + 22], fill=(150, 156, 164)); d.ellipse([a, b + 15, a + 26, b + 29], fill=(150, 156, 164), outline=INK); d.line([(a, b + 7), (a, b + 22)], fill=INK); d.line([(a + 26, b + 7), (a + 26, b + 22)], fill=INK)
                    d.line([(a + 1, b + 17), (a + 25, b + 17)], fill=[(220, 60, 50), (60, 110, 190), (240, 200, 60)][(x + i + y + j) % 3], width=2)
                    d.ellipse([a, b, a + 26, b + 14], fill=(210, 214, 220), outline=INK); d.ellipse([a + 4, b + 2, a + 22, b + 12], outline=(170, 174, 182)); d.ellipse([a + 10, b + 5, a + 16, b + 9], fill=(80, 84, 92))
        room.add((y + h) * T, draw)
    return item


def presse():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "muellpresse")
        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            F.box(d, a, b + 12, c, e, 28, (76, 150, 98), (54, 112, 74))
            d.rectangle([a + 6, e - 24, a + 44, e - 5], fill=(26, 30, 34), outline=INK); d.rectangle([a + 9, e - 13, a + 41, e - 6], fill=(60, 64, 60))
            for q in range(a + 2, c - 10, 12): d.polygon([(q, e - 1), (q + 6, e - 1), (q + 11, e - 5), (q + 5, e - 5)], fill=(244, 206, 60))
            d.rectangle([c - 30, b - 24, c - 10, b - 12], fill=(204, 208, 214), outline=INK); d.line([(c - 20, b - 12), (c - 20, b + 2)], fill=(204, 208, 214), width=4)
            d.ellipse([c - 18, e - 20, c - 9, e - 11], fill=(226, 60, 50), outline=INK); d.rectangle([c - 34, e - 20, c - 24, e - 12], fill=(30, 40, 36), outline=INK); d.point((c - 29, e - 16), fill=(120, 230, 150))
        room.add(e, draw)
    return item


def kessel(col=(178, 72, 52), name="kessel"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T, (x + w) * T - 3, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, name)
        def draw(d, im):
            mx = (a + c) // 2
            room.shadow(a, b + 14, c, e)
            d.rectangle([mx - 4, b - 34, mx + 4, b - 14], fill=(176, 178, 182), outline=INK)
            d.rounded_rectangle([a, b - 18, c, e], 12, fill=col, outline=INK); d.line([(a + 5, b - 10), (a + 5, e - 10)], fill=lite(col, 40), width=3)
            for q in (b - 4, e - 22): d.line([(a + 1, q), (c - 1, q)], fill=dark(col, 0.65), width=2)
            d.ellipse([mx - 8, b + 4, mx + 8, b + 20], fill=(250, 250, 246), outline=INK); d.line([(mx, b + 12), (mx + 5, b + 8)], fill=(220, 50, 40))
            d.rectangle([mx - 9, e - 16, mx + 9, e - 6], fill=(40, 30, 26), outline=INK); d.rectangle([mx - 6, e - 13, mx + 6, e - 8], fill=(255, 170, 60)); d.rectangle([mx - 3, e - 12, mx + 2, e - 9], fill=(255, 236, 150))
        room.add(e, draw)
    return item


def pumpe(col=(70, 120, 190)):
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "pumpe")
        def draw(d, im):
            room.shadow(a, b + 10, c, e)
            d.rectangle([a, e - 6, c, e], fill=(90, 94, 102), outline=INK)
            d.rounded_rectangle([a + 2, b + 2, a + 34, e - 6], 6, fill=col, outline=INK)
            for q in range(a + 7, a + 32, 5): d.line([(q, b + 4), (q, e - 8)], fill=dark(col, 0.75))
            d.ellipse([a + 30, b - 2, c - 4, e - 4], fill=(170, 174, 182), outline=INK); d.ellipse([a + 38, b + 6, c - 12, e - 12], fill=(120, 124, 132), outline=INK)
            d.rectangle([c - 14, b - 22, c - 6, b + 4], fill=(60, 150, 200), outline=INK); d.rectangle([c - 16, b - 6, c - 4, b - 2], fill=(40, 110, 160), outline=INK)
        room.add(e, draw)
    return item


def filtertank():
    def item(room, x, y, w, h):
        a, b = x * T + 3, y * T + 2
        def draw(d, im):
            room.shadow(a, b + 10, a + 26, b + 28, 1)
            d.rectangle([a, b + 4, a + 26, b + 22], fill=(96, 150, 200)); d.ellipse([a, b + 15, a + 26, b + 29], fill=(96, 150, 200), outline=INK); d.line([(a, b + 5), (a, b + 22)], fill=INK); d.line([(a + 26, b + 5), (a + 26, b + 22)], fill=INK)
            d.ellipse([a, b - 3, a + 26, b + 11], fill=(140, 186, 226), outline=INK); d.ellipse([a + 9, b, a + 17, b + 6], fill=(250, 250, 246), outline=INK); d.line([(a + 13, b + 3), (a + 15, b + 1)], fill=(220, 50, 40))
        room.add((y + h) * T, draw)
    return item


def podest():
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T - 1, (y + h) * T - 1
        room.spot("podest", (a + c) / 2, (b + e) / 2)
        def draw(d, im):
            d.rectangle([a - 4, b - 4, c + 4, e + 4], fill=(30, 30, 34), outline=INK)
            for q in range(a - 4, c + 4, 12):
                for v in (b - 4, e + 1): d.polygon([(q, v + 3), (q + 6, v + 3), (q + 10, v), (q + 4, v)], fill=(244, 206, 60))
            for v in range(b - 2, e + 2, 12):
                for q in (a - 4, c + 1): d.polygon([(q, v + 6), (q + 3, v + 6), (q + 3, v), (q, v)], fill=(244, 206, 60))
            d.rectangle([a, b, c, e], fill=(150, 108, 72), outline=INK)
            for q in range(b + 8, e, 8): d.line([(a + 1, q), (c - 1, q)], fill=(120, 84, 54))
            d.line([(a + 6, b + 6), (c - 6, e - 6)], fill=(96, 66, 42)); d.line([(c - 6, b + 6), (a + 6, e - 6)], fill=(96, 66, 42))
            d.rectangle([(a + c) // 2 - 5, (b + e) // 2 - 5, (a + c) // 2 + 5, (b + e) // 2 + 5], outline=(250, 250, 240))
        room.add(-1, draw)
    return item


def werkbank():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 8, (x + w) * T - 2, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "werkbank")
        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            F.box(d, a, b + 10, c, e, 14, (206, 170, 116), (150, 116, 76))
            d.rectangle([a + 6, b - 10, a + 20, b - 2], fill=(70, 110, 170), outline=INK); d.rectangle([a + 10, b - 14, a + 16, b - 10], fill=(160, 164, 172), outline=INK)       # Schraubstock
            d.line([(a + 30, b - 4), (a + 46, b - 8)], fill=(190, 60, 50), width=2); d.rectangle([c - 22, b - 9, c - 8, b - 2], fill=(240, 200, 60), outline=INK); d.ellipse([c - 36, b - 8, c - 28, b], outline=(120, 124, 132), width=2)
            for q in range(a + 6, c - 4, 18): d.rectangle([q, e - 9, q + 12, e - 3], fill=(120, 90, 60), outline=INK)
        room.add(e, draw)
    return item


def feldbett():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 3
        room.spot("liege", (a + c) / 2, (b + e) / 2, 0)
        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            for off in (0, -13):                                                # zwei Etagen
                d.rectangle([a, b + 6 + off, c, e - 4 + off], fill=(110, 122, 92), outline=INK); d.rectangle([a + 2, b + 8 + off, a + 12, e - 6 + off], fill=(226, 222, 206), outline=(150, 146, 130))
                d.line([(a + 14, b + 10 + off), (c - 2, b + 10 + off)], fill=(86, 98, 72))
            for q in (a, c - 2): d.rectangle([q, b - 12, q + 2, e], fill=(70, 74, 70))
        room.add(e, draw)
    return item


def weinfass():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T - 6, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2 + 6, "weinfass")
        def draw(d, im):
            room.shadow(a, b + 18, c, e)
            d.ellipse([a, b, c, e], fill=(150, 104, 62), outline=INK); d.ellipse([a + 5, b + 5, c - 5, e - 5], fill=(176, 126, 78), outline=(110, 74, 44))
            for q in range(a + 12, c - 8, 9): d.line([(q, b + 8), (q, e - 8)], fill=(140, 96, 58))
            d.ellipse([a + 2, b + 2, c - 2, e - 2], outline=(70, 60, 54), width=2)
            mx = (a + c) // 2; d.rectangle([mx - 2, e - 16, mx + 2, e - 8], fill=(200, 170, 70), outline=INK); d.rectangle([a + 4, e - 3, a + 12, e], fill=(90, 64, 40)); d.rectangle([c - 12, e - 3, c - 4, e], fill=(90, 64, 40))
        room.add(e, draw)
    return item


def kiste(art="holz"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 6, (x + w) * T - 3, (y + h) * T - 3
        if art != "golf": room.spot("geraet", (a + c) / 2, (b + e) / 2, {"holz": "kiste", "case": "flightcase", "stuehle": "stuhlstapel", "asche": "aschenbecher", "rad": "fahrrad", "aggregat": "aggregat", "konserven": "konserven", "fund": "fundkiste"}[art])
        def draw(d, im):
            if art in ("holz", "konserven", "fund"):
                room.shadow(a, b + 8, c, e)
                F.box(d, a, b + 10, c, e, 12, (196, 160, 108), (150, 116, 74))
                for q in range(a + 8, c - 2, 10): d.line([(q, e - 11), (q, e - 1)], fill=(120, 90, 56))
                if art == "konserven":
                    for i, q in enumerate(range(a + 3, c - 7, 8)): d.rectangle([q, b - 8, q + 6, b + 2], fill=[(170, 174, 180), (150, 110, 70), (120, 130, 100)][i % 3], outline=INK)
                elif art == "fund":
                    for i, q in enumerate(range(a + 3, c - 8, 9)): d.ellipse([q, b - 7 + i % 2 * 3, q + 8, b + 1 + i % 2 * 3], fill=[P.RED, P.YELLOW, P.BLUE, P.PINK, P.TEAL][i % 5], outline=INK)
                else: d.line([(a + 3, b + 1), (c - 3, b - 6)], fill=(120, 90, 56)); d.line([(a + 3, b - 6), (c - 3, b + 1)], fill=(120, 90, 56))
            elif art == "case":
                room.shadow(a, b + 6, c, e); F.box(d, a, b + 10, c, e, 16, (40, 42, 48), (26, 26, 32))
                for q in (a, c - 4):
                    for v in (b - 6, e - 4): d.rectangle([q, v, q + 4, v + 4], fill=(190, 194, 200))
                d.rectangle([(a + c) // 2 - 4, e - 11, (a + c) // 2 + 4, e - 8], fill=(190, 194, 200))
            elif art == "stuehle":
                room.shadow(a + 3, b + 10, c - 3, e)
                for i in range(6): d.rectangle([a + 5, e - 8 - i * 5, c - 5, e - 4 - i * 5], fill=(190, 60, 50) if i % 2 else (160, 44, 40), outline=INK)
                d.rectangle([a + 5, e - 46, c - 5, e - 34], fill=(190, 60, 50), outline=INK)
                for q in (a + 5, c - 7): d.line([(q, e - 4), (q, e)], fill=(170, 174, 180), width=2)
            elif art == "asche":
                room.shadow(a + 6, b + 10, c - 6, e, 1); d.rectangle([a + 9, b + 2, c - 9, e - 2], fill=(120, 124, 132), outline=INK); d.ellipse([a + 6, b - 3, c - 6, b + 6], fill=(60, 62, 68), outline=INK)
                for q in (a + 10, a + 14, c - 12): d.line([(q, b - 1), (q + 3, b + 2)], fill=(250, 244, 226))
            elif art == "rad":
                for q in (a + 2, c - 20): d.ellipse([q, b + 2, q + 18, b + 20], outline=INK, width=2)
                d.line([(a + 11, b + 11), (a + 24, b - 2), (c - 16, b - 2), (c - 11, b + 11), (a + 26, b + 11), (a + 24, b - 2)], fill=(60, 150, 110), width=2); d.line([(c - 16, b - 2), (c - 18, b - 8), (c - 12, b - 9)], fill=INK, width=2); d.rectangle([a + 20, b - 5, a + 28, b - 3], fill=INK)
                d.rectangle([a + 14, b - 14, a + 30, b - 5], fill=(170, 130, 80), outline=INK)
            elif art == "aggregat":
                room.shadow(a, b + 6, c, e); F.box(d, a, b + 12, c, e, 26, (88, 132, 96), (64, 100, 72))
                for q in range(a + 6, c - 30, 5): d.line([(q, e - 22), (q, e - 6)], fill=(40, 60, 46))
                d.rectangle([c - 26, e - 22, c - 6, e - 8], fill=(30, 40, 36), outline=INK); d.point((c - 20, e - 16), fill=(230, 70, 60)); d.point((c - 14, e - 16), fill=(120, 230, 150))
                d.rectangle([a + 8, b - 34, a + 16, b - 14], fill=(120, 124, 132), outline=INK)
            elif art == "golf":
                r = N.rnd(x * 91 + y)
                for i in range(7 * w * h): qx, qy = a + int(r.random() * (c - a - 4)), b + int(r.random() * (e - b - 4)); d.ellipse([qx, qy, qx + 4, qy + 4], fill=(252, 252, 248), outline=(150, 150, 150))
        room.add(-1 if art == "golf" else e, draw)
    return item


def fleck(art="pfuetze"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 8, (x + w) * T - 3, (y + h) * T - 5
        def draw(d, im):
            if art == "pfuetze":
                d.ellipse([a, b, c, e], fill=(84, 104, 112)); d.arc([a + 3, b + 2, c - 3, e - 2], 200, 290, fill=(170, 200, 210)); d.ellipse([a + (c - a) // 3, b + 3, a + (c - a) // 3 + 6, b + 6], outline=(150, 184, 196))
            elif art == "netz":
                for k in range(0, 91, 30): d.line([(a - 3, b - 8), (a - 3 + 20 * math.cos(math.radians(k)), b - 8 + 20 * math.sin(math.radians(k)))], fill=(226, 226, 220))
                for rr in (7, 13, 19): d.arc([a - 3 - rr, b - 8 - rr, a - 3 + rr, b - 8 + rr], 0, 90, fill=(226, 226, 220))
            elif art == "sand":
                d.ellipse([a - 2, b - 4, c + 2, e + 2], fill=P.Y1); d.ellipse([a + 4, b - 2, c - 6, e - 4], fill=P.Y0)
            elif art == "linie":                                               # gelbe Laufrichtung auf dem Boden
                pfeil(d, (a + c) // 2, (b + e) // 2, "r" if w > h else "u", (226, 186, 60))
        room.add(-1, draw)
    return item


# ---------- Grundriss ----------
g = [["#"] * W for _ in range(H)]
SEC = [[None] * W for _ in range(H)]
FL, STIL = {}, {}
_pool = iter("abcdefghijklmnopqrstuvwyzABCDEFGHIJKLMNOQRSTUVWYZ")


def sec(boden, wand):
    c = next(_pool); FL[c] = boden; STIL[c] = wand
    return c


def carve(x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): g[y][x] = ch; SEC[y][x] = ch


HAUPT, KUECHE, KALT, MUELL, RAUCH = sec("beton", "t-rot"), sec("gelbfliese", "t-gelb"), sec("bath", "t-kalt"), sec("asphalt", "t-gelb"), sec("greycarpet", "t-rot")
WAESCHE, FASS, LAGER, TECH, KABEL = sec("lino", "t-gruen"), sec("betonalt", "t-gelb"), sec("terra", "t-gelb"), sec("riffel", "t-orange"), sec("slate", "t-orange")
WASSER, SUED, FLUT, ALT, STRAND = sec("bath", "t-blau"), sec("betonalt", "t-blau"), sec("nass", "t-blau"), sec("pflaster", "t-alt"), sec("sandholz", "t-keller")
FELS, MEER, TREPPE, WERK, BUEHNE = sec("fels", "t-fels"), sec("sea", "t-fels"), sec("stairs", "t-rot"), sec("rubber", "t-orange"), sec("darkwood", "t-schwarz")
KONGRESS, BUNKER, WEIN, FUND, TENNIS, SPA, TUEMPEL = sec("greycarpet", "t-rot"), sec("slate", "t-bunker"), sec("brickfloor", "t-keller"), sec("multiwood", "t-keller"), sec("brickfloor", "t-alt"), sec("teal", "teal"), sec("tuempel", "t-fels")

ZONEN = []      # (id, name, art, rect, tags)
def zone(zid, name, rect, *tags, art="tunnel"): ZONEN.append((zid, name, art, rect, tags))

# Norden
carve(33, 4, 43, 8, RAUCH); zone("raucherecke", "Raucherecke unter dem Parkplatz", (33, 4, 43, 8), "pause", "licht-rot")
carve(37, 9, 39, 25, HAUPT); zone("nordgang", "Nordgang", (37, 9, 39, 25), "gang", "licht-rot")
carve(18, 8, 20, 25, KUECHE); carve(21, 16, 22, 17, KUECHE); zone("kuechengang", "Küchengang", (18, 8, 22, 25), "gang", "licht-gelb")
carve(8, 7, 15, 11, KALT); carve(16, 9, 17, 9, KALT); carve(8, 15, 15, 19, KALT); carve(16, 17, 17, 17, KALT)
zone("kuehlraum", "Kühlraum", (8, 7, 17, 11), "kalt", "licht-gelb"); zone("tiefkuehlraum", "Tiefkühlraum", (8, 15, 17, 19), "kalt", "licht-gelb")
carve(23, 8, 31, 12, MUELL); carve(21, 10, 22, 10, MUELL); zone("muellpresse", "Müllpresse", (21, 8, 31, 12), "muell", "licht-gelb")
carve(26, 17, 34, 22, WAESCHE); carve(30, 23, 31, 25, WAESCHE); zone("waeschekeller", "Wäschekeller", (26, 17, 34, 25), "waesche", "licht-gruen")
# Hauptgang und Treppe
carve(12, 26, 70, 29, HAUPT); zone("hauptgang", "Hauptgang", (12, 26, 70, 29), "gang", "licht-rot")
zone("schacht-lobby", "Hauptgang · Schacht unter der Lobby", (33, 26, 35, 27), "schacht", "licht-rot")
zone("tresorwand", "Hauptgang · hinter der Tresorwand", (43, 26, 46, 27), "tresor", "licht-rot")
carve(20, 31, 26, 33, HAUPT); carve(20, 34, 26, 35, TREPPE); carve(22, 30, 24, 30, HAUPT); g[36][23] = "x"; zone("treppe", "Kellertreppe zum Personalgang", (20, 30, 26, 35), "treppe", "licht-rot")
# Westen: Fassgang, Getraenkelager, Waesche
carve(14, 30, 15, 46, FASS); zone("fassgang", "Fassgang", (14, 30, 15, 46), "gang", "licht-gelb")
carve(17, 43, 27, 49, LAGER); carve(16, 45, 16, 46, LAGER); zone("getraenkelager", "Getränkelager", (16, 43, 27, 49), "lager", "fass", "licht-gelb")
carve(20, 50, 21, 65, FASS); carve(6, 66, 35, 68, FASS); zone("bierleitung", "Gang der Bierleitung", (6, 50, 35, 68), "gang", "licht-gelb")
carve(30, 30, 33, 58, WAESCHE); zone("waeschegang", "Wäschegang", (30, 30, 33, 58), "gang", "waesche", "licht-gruen")
carve(27, 59, 34, 63, WAESCHE); carve(31, 64, 32, 65, WAESCHE); zone("waescheschacht", "Wäscheschacht unter Flügel 3000", (27, 59, 34, 65), "waesche", "licht-gruen")
carve(4, 58, 14, 63, WASSER); carve(8, 64, 9, 65, WASSER); zone("pumpenraum", "Pumpenraum unter dem Pool Palace", (4, 58, 14, 65), "pumpe", "licht-blau")
carve(8, 70, 11, 72, FASS); carve(9, 69, 10, 69, FASS); zone("poolbar-luke", "Unter der Poolbar", (8, 69, 11, 72), "luke", "licht-gelb")
# Mitte: Suedgang, Buehne, Kongress
carve(36, 30, 39, 65, HAUPT); zone("suedgang", "Südgang", (36, 30, 39, 65), "gang", "licht-rot")
carve(36, 66, 58, 68, HAUPT); zone("querung", "Querung Süd", (36, 66, 58, 68), "gang", "licht-rot")
carve(43, 33, 53, 40, BUEHNE); carve(40, 36, 42, 37, BUEHNE); zone("buehne", "Unterbühne", (40, 33, 53, 40), "buehne", "licht-orange")
carve(43, 51, 51, 56, KONGRESS); carve(40, 53, 42, 54, KONGRESS); zone("kongress", "Stuhllager unter dem Kongresszentrum", (40, 51, 51, 56), "lager", "licht-rot")
# Osten oben: Technik
carve(60, 7, 62, 25, TECH); zone("technikgang", "Technikgang", (60, 7, 62, 25), "gang", "licht-orange")
carve(50, 10, 57, 17, TECH); carve(58, 13, 59, 14, TECH); zone("heizraum", "Heizraum", (50, 10, 59, 17), "heizung", "licht-orange")
carve(65, 10, 74, 16, WERK); carve(63, 13, 64, 14, WERK); zone("werkstatt", "Werkstatt der Haustechnik", (63, 10, 74, 16), "werkstatt", "licht-orange")
carve(63, 20, 66, 22, SPA); zone("spa-treppe", "Treppe zum Spa", (63, 20, 66, 22), "treppe", "licht-orange")
carve(68, 30, 69, 65, KABEL); zone("kabelgang", "Kabelgang", (68, 30, 69, 65), "gang", "licht-orange")
# Sueden: Schleife mit dem gefluteten Stueck, Weinkeller, Strandgang
carve(14, 69, 16, 82, SUED); carve(14, 80, 23, 82, SUED); carve(37, 80, 46, 82, SUED); carve(44, 69, 46, 82, SUED); zone("suedschleife", "Alte Schleife", (14, 69, 46, 82), "gang", "licht-blau")
carve(24, 78, 36, 83, FLUT); zone("flut", "Gefluteter Abschnitt unter dem Kinderpool", (24, 78, 36, 83), "wasser", "licht-blau")
carve(20, 83, 21, 88, SUED); carve(16, 89, 27, 94, WEIN); zone("weinkeller", "Vergessener Weinkeller", (16, 83, 27, 94), "wein", "licht-alt")
carve(55, 69, 57, 99, STRAND); zone("strandgang", "Strandgang", (55, 69, 57, 99), "gang", "licht-alt")
carve(60, 88, 64, 92, TENNIS); carve(58, 90, 59, 90, TENNIS); zone("tennis-schacht", "Schieberschacht unter dem Tennisplatz", (58, 88, 64, 92), "schacht", "licht-alt")
carve(51, 100, 61, 105, STRAND); zone("strandkeller", "Keller der Strandbar", (51, 100, 61, 105), "lager", "licht-alt")
# Osten: alter Gang, Luftschutzraum, Fundkammer, Fels, Grotte
carve(59, 66, 104, 68, ALT); zone("altgang", "Alter Gang", (59, 66, 104, 68), "gang", "licht-alt")
carve(72, 57, 84, 61, BUNKER); carve(78, 62, 79, 65, BUNKER); zone("luftschutz", "Alter Luftschutzraum", (72, 57, 84, 65), "bunker", "licht-alt")
carve(88, 72, 97, 77, FUND); carve(92, 69, 93, 71, FUND); zone("fundkammer", "Fundkammer", (88, 69, 97, 77), "fund", "licht-alt")
carve(105, 66, 108, 68, FELS); carve(109, 67, 118, 68, FELS); carve(117, 69, 118, 100, FELS); carve(117, 101, 126, 102, FELS); zone("felsgang", "Gang im Fels", (105, 66, 126, 102), "fels", "licht-alt")
carve(113, 84, 116, 88, FELS); carve(113, 85, 114, 87, TUEMPEL); zone("tropfnische", "Tropfnische", (113, 84, 116, 88), "fels", "licht-alt")
carve(124, 99, 131, 108, FELS); carve(129, 102, 133, 110, MEER); carve(126, 107, 133, 110, MEER); zone("grotte", "Ende im Fels · zur Grotte", (124, 99, 133, 110), "fels", "grotte", "licht-alt")
r_ = N.rnd(4242)
for y in range(66, 104):                           # der Fels ist nicht gerade: da und dort ein Feld breiter
    for x in range(104, 128):
        if g[y][x] == "#" and r_.random() < 0.3 and any(0 <= x + a < W and SEC[y + b][x + a] == FELS for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) and not any(SEC[y + b][x + a] not in (None, FELS) for a in (-1, 0, 1) for b in (-1, 0, 1)):
            g[y][x] = FELS
for y in range(H):
    for x in range(W):
        if g[y][x] == FELS: SEC[y][x] = FELS
# Mauern nur um die Gaenge, alles andere ist Erdreich
for y in range(H):
    for x in range(W):
        if g[y][x] == "#" and not any(0 <= x + a < W and 0 <= y + b < H and SEC[y + b][x + a] for a in (-1, 0, 1) for b in (-1, 0, 1, 2, 3)): g[y][x] = " "

# Ausgaenge: Kennung -> (Ort unten, Feld der Stelle unten). Oben = oben(x, y); js/ibiza/tunnel/ausgaenge.js nennt die Stelle oben.
AUSGAENGE = {"personal": ("treppe", 23.5, 35.5), "kueche": ("kuechengang", 22.5, 16.5), "waescherei": ("waeschekeller", 28.5, 17.5), "buehne": ("buehne", 48.5, 37.5), "poolbar": ("poolbar-luke", 9.5, 71.5),
             "spa": ("spa-treppe", 65.5, 20.5), "kongress": ("kongress", 47.5, 51.5), "fluegel": ("waescheschacht", 28.5, 59.5), "parkplatz": ("raucherecke", 38.5, 4.5), "strandbar": ("strandkeller", 59.5, 100.5),
             "tennis": ("tennis-schacht", 62.5, 88.5), "grotte": ("grotte", 128.5, 105.5), "lobby": ("schacht-lobby", 34.5, 26.5)}


def baue():
    SPR.PEOPLE = False
    room = Room("Versorgungstunnel", "\n".join("".join(r) for r in g), floor="beton", wall="t-rot", floors=FL, light=1.0)
    R = room
    for y in range(H):                                 # Wandstil = Farbe des Abschnitts darunter
        for x in range(W):
            if R.kind[y][x] == "wall":
                s = next((SEC[y + b][x] for b in (1, 2, 3) if y + b < H and SEC[y + b][x]), None)
                if s: R.wstyle[y][x] = STIL[s]
    R.wstyle[36][23] = "t-rot"

    def deko(fn, x, yb, w=1):                          # yb = oberste Bodenzeile vor der Nordwand; lange Laeufe setzen an Durchgaengen aus
        ok = lambda a: R.kind[yb - 1][a] == "wall" and R.kind[yb][a] not in ("wall", "void")
        if w == 1 and not ok(x): print(f"  Deko bei {x},{yb}: keine Nordwand, ausgelassen"); return
        a = x
        while a < x + w:
            if not ok(a): a += 1; continue
            b = a
            while b + 1 < x + w and ok(b + 1): b += 1
            R.wallart.append((fn, a, yb - 2 if R.facerow(a, yb - 2) == 2 else yb - 1, b - a + 1, 1, {}))
            a = b + 1

    def stell(fn, x, y, w=1, h=1, walk=False):
        for b in range(y, y + h):
            for a in range(x, x + w):
                if R.g[b][a] not in ".H": print(f"  Moebel bei {a},{b}: kein freier Boden ({R.g[b][a]}), ausgelassen"); return
                if not walk: R.g[b][a] = "H"
        fn(R, x, y, w, h)

    LAMPEN = []
    def lampen(x0, y0, x1, y1, dx=6, dy=6):
        for y in range(y0, y1 + 1, dy):
            for x in range(x0, x1 + 1, dx): LAMPEN.append((x * T + 16, y * T + 16))

    # --- Rohre und Kabel an den Nordwaenden der Gaenge (zuerst, alles andere haengt davor)
    deko(rohre(), 12, 26, 59)
    deko(rohre(((196, 120, 70), (196, 120, 70), (170, 172, 176)), 256), 6, 66, 30)                                   # Kupfer: die Bierleitung
    deko(rohre(), 36, 66, 23); deko(rohre(((120, 96, 84), (96, 100, 104)), 9999), 59, 66, 46)
    deko(rohre(((232, 134, 52), (170, 172, 176), (170, 172, 176)), 128), 50, 10, 8); deko(rohre(((70, 120, 180), (70, 160, 200), (170, 172, 176)), 96), 4, 58, 2); deko(rohre(((70, 120, 180), (70, 160, 200), (170, 172, 176)), 96), 12, 58, 3)
    deko(rohre(((196, 120, 70), (196, 120, 70)), 9999), 17, 43, 4)
    # --- Raucherecke unter dem Gully
    deko(leiter(licht=True), 38, 4); deko(kasten("tafel"), 34, 4); deko(kasten("uhr"), 36, 4); deko(G.lockers((150, 96, 60)), 40, 4, 3)
    stell(F.sofa((150, 110, 84), (190, 96, 60), "s", 0), 34, 5, 3, 1); stell(F.table("square", (206, 206, 200), chairc=(240, 240, 236), guests=0, sets=False), 41, 6); stell(kiste("asche"), 37, 7); stell(F.kiosk("water"), 43, 5)
    stell(G.bench((150, 154, 162)), 33, 7, 2, 1)
    R.spot("personal", 36.5 * T, 6.5 * T, "raucher"); R.spot("personal", 40.5 * T, 7.5 * T, "raucher"); R.spot("personal", 39.5 * T, 5.5 * T, "raucher"); R.spot("personal", 35.5 * T, 6.5 * T, "raucher"); R.spot("personal", 42.5 * T, 7.5 * T, "raucher")
    # --- Nordgang
    deko(schild(ROT, "u"), 37, 9) if R.kind[8][37] == "wall" else None
    stell(kiste("rad"), 37, 14, 1, 1); stell(G.roomitem("bin"), 39, 20); lampen(38, 11, 38, 24, 1, 6)
    # --- Kuechengang, Kuehlraeume, Muellpresse
    deko(tuer((226, 230, 234), "aufzug"), 21, 16, 2); deko(schild(GELB, "u"), 19, 8); deko(schalter(), 20, 8)
    deko(tuer((214, 226, 232), "kuehl"), 9, 7); deko(G.shelf("goods", (176, 182, 190)), 11, 7, 4); deko(tuer((214, 226, 232), "kuehl"), 9, 15); deko(G.shelf("products", (176, 182, 190)), 11, 15, 4)
    stell(G.roomitem("crates"), 8, 10, 2, 1); stell(G.kitchen("steel"), 12, 9, 3, 1); stell(G.cart("bread"), 14, 11); stell(G.roomitem("crates"), 8, 18, 1, 1); stell(G.kitchen("fridge"), 13, 17, 2, 1); stell(G.roomitem("crates"), 11, 19, 2, 1)
    stell(G.roomitem("crates"), 20, 12); stell(G.cart("bread"), 18, 20); stell(fleck("pfuetze"), 19, 23, 1, 1, True); lampen(19, 9, 19, 24, 1, 5)
    deko(kasten("sicherung"), 24, 8); deko(tuer((120, 150, 110), "warn"), 29, 8, 2); deko(kasten("gitter"), 26, 8)
    stell(presse(), 24, 9, 3, 2); stell(G.roomitem("bin"), 29, 12); stell(G.roomitem("bin"), 30, 12); stell(G.roomitem("bin"), 31, 10); stell(kiste("holz"), 28, 9); lampen(27, 11, 27, 11)
    R.spot("personal", 28.5 * T, 11.5 * T, "muell")
    # --- Waeschekeller (Band hinauf in die Waescherei) und Waeschegang
    deko(tuer((226, 230, 234), "aufzug"), 27, 17, 2); deko(G.shelf("towels", (236, 236, 232)), 30, 17, 3); deko(schalter(), 33, 17); deko(schild(GRUEN, "u"), 34, 17)
    stell(G.roomitem("washer"), 26, 20, 2, 1); stell(G.roomitem("linen"), 33, 21); stell(G.roomitem("linen"), 34, 19); stell(G.roomitem("mangle"), 26, 22, 3, 1); lampen(30, 19, 30, 19)
    R.spot("personal", 29.5 * T, 20.5 * T, "waesche"); R.spot("personal", 32.5 * T, 19.5 * T, "waesche")
    stell(band(), 30, 31, 1, 27); stell(G.roomitem("linen"), 33, 40); stell(G.roomitem("linen"), 33, 52); stell(G.roomitem("hkcart"), 33, 46); lampen(32, 32, 32, 57, 1, 6)
    deko(leiter(luke=True), 28, 59); deko(schild(GRUEN, "o"), 29, 59); deko(schalter(), 34, 59); deko(G.shelf("towels", (236, 236, 232)), 27, 59)
    stell(G.roomitem("linen"), 27, 61); stell(G.roomitem("linen"), 28, 62); stell(G.roomitem("linen"), 34, 62); stell(kiste("holz"), 34, 60); lampen(31, 61, 31, 61)
    R.spot("personal", 30.5 * T, 61.5 * T, "waesche")
    # --- Hauptgang: Schilder, Schalter, Schacht, Tresorwand
    for x, f, wo in ((14, GELB, "u"), (24, ROT, "u"), (29, GRUEN, "o"), (36, ROT, "u"), (41, ROT, "o"), (17, GELB, "o"), (58, ORANGE, "o"), (66, ORANGE, "u")): deko(schild(f, wo), x, 26)
    deko(schalter(), 26, 26); deko(schalter(), 52, 26); deko(leiter(), 34, 26); deko(kasten("tresor"), 43, 26, 3); deko(kasten("sicherung"), 48, 26); deko(tuer((120, 110, 100), "stahl"), 12, 26); deko(kasten("gitter"), 55, 26)
    stell(G.roomitem("hkcart"), 16, 26); stell(G.cart("bread"), 27, 29); stell(G.roomitem("crates"), 45, 29); stell(kiste("rad"), 53, 29); stell(G.roomitem("bin"), 64, 26); stell(fleck("pfuetze"), 49, 28, 2, 1, True)
    for x in range(15, 68, 7): stell(fleck("linie"), x, 28, 2, 1, True)
    lampen(15, 27, 68, 27, 6, 1)
    deko(G.lockers((150, 154, 162)), 20, 31, 2) if R.kind[30][20] == "wall" else None
    stell(G.roomitem("crates"), 26, 32); stell(G.bench((150, 154, 162)), 20, 33, 2, 1); lampen(23, 32, 23, 32)
    # --- Fassgang, Getraenkelager, Bierleitung, Pumpenraum, Poolbar-Luke
    stell(fleck("pfuetze"), 14, 35, 1, 1, True); stell(fleck("pfuetze"), 15, 42, 1, 1, True); stell(G.roomitem("crates"), 15, 38); lampen(14, 32, 14, 45, 1, 7)
    deko(kasten("zapf"), 21, 43, 3); deko(G.shelf("bottles", (92, 62, 40)), 24, 43, 4); deko(schalter(), 19, 43)
    stell(faesser(), 17, 47, 3, 2); stell(faesser(), 22, 44, 2, 1); stell(faesser(), 25, 47, 3, 1); stell(G.roomitem("crates"), 26, 44, 2, 1); stell(G.roomitem("crates"), 23, 49, 2, 1); stell(F.trolley(), 21, 46); lampen(22, 46, 22, 46)
    R.spot("personal", 24.5 * T, 46.5 * T, "lager"); R.spot("ventil", 22.5 * T, 44.9 * T)
    stell(fleck("pfuetze"), 20, 56, 1, 1, True); stell(faesser(), 21, 60, 1, 1); lampen(21, 52, 21, 64, 1, 6); lampen(8, 67, 34, 67, 7, 1)
    stell(fleck("pfuetze"), 12, 68, 2, 1, True); stell(fleck("pfuetze"), 27, 66, 2, 1, True); stell(G.roomitem("crates"), 24, 68); deko(schild(BLAU, "l", GELB), 13, 66); deko(schild(GRUEN, "o"), 29, 66); deko(schild(GELB, "o"), 22, 66) if R.kind[65][22] == "wall" else None
    deko(poolfenster(), 6, 58, 6); deko(schalter(), 13, 58); deko(kasten("schrank"), 4, 58, 2) if False else None
    stell(pumpe(), 5, 61, 2, 1); stell(pumpe(), 5, 63, 2, 1); stell(filtertank(), 12, 62); stell(filtertank(), 13, 62); stell(filtertank(), 14, 60); stell(fleck("pfuetze"), 9, 61, 2, 1, True); lampen(9, 60, 9, 60)
    R.spot("fenster", 9 * T, 58.6 * T); R.spot("personal", 8.5 * T, 62.5 * T, "technik")
    deko(leiter(luke=True), 9, 70) if R.kind[69][9] == "wall" else deko(leiter(luke=True), 8, 70)
    stell(faesser(), 11, 72); stell(G.roomitem("crates"), 11, 70)
    # --- Suedgang, Unterbuehne, Kongress
    for y, f in ((36, ORANGE), (53, ROT)): stell(fleck("linie"), 37, y - 3, 1, 2, True)
    stell(G.roomitem("crates"), 36, 44); stell(kiste("rad"), 39, 58); stell(G.roomitem("bin"), 36, 62); stell(fleck("pfuetze"), 38, 48, 1, 1, True); lampen(37, 32, 37, 64, 1, 6); lampen(40, 67, 57, 67, 6, 1)
    deko(kasten("schrank"), 43, 33, 3); deko(G.shelf("goods", (40, 40, 46)), 47, 33, 3); deko(schalter(), 51, 33); deko(G.picture("clock"), 52, 33)
    stell(podest(), 47, 36, 3, 2, True); stell(kiste("case"), 43, 39); stell(kiste("case"), 45, 40); stell(kiste("case"), 52, 35); stell(kiste("case"), 53, 39, 1, 1); stell(G.dj(), 51, 39, 2, 1) if False else None
    stell(kiste("stuehle"), 53, 34); lampen(48, 39, 48, 39)
    R.spot("hebel", 46.5 * T, 35.5 * T)
    deko(tuer((150, 96, 60), "stahl"), 47, 51); deko(schalter(), 49, 51); deko(G.picture("screen"), 44, 51, 2)
    for x, y in ((43, 52), (44, 52), (45, 52), (43, 56), (44, 56), (51, 54), (51, 55), (51, 56)): stell(kiste("stuehle"), x, y)
    stell(G.stand("lectern"), 49, 56); lampen(47, 54, 47, 54)
    deko(schild(ORANGE, "r"), 39, 30) if False else None
    # --- Technik: Heizraum, Werkstatt, Spa-Treppe, Kabelgang
    deko(kasten("schrank"), 52, 10, 3); deko(schalter(), 56, 10)
    stell(kessel(), 50, 12, 2, 2); stell(kessel((60, 120, 160), "boiler"), 50, 15, 2, 2); stell(kessel((178, 72, 52)), 53, 12, 2, 2); stell(pumpe((232, 134, 52)), 54, 16, 2, 1); stell(kiste("aggregat"), 55, 12, 3, 1) if False else None; lampen(55, 14, 55, 14)
    R.spot("personal", 55.5 * T, 14.5 * T, "technik"); R.spot("zettel", 52.5 * T, 13.5 * T)
    deko(kasten("werkzeug"), 65, 10, 3); deko(kasten("plan"), 69, 10); deko(G.shelf("goods", (120, 96, 70)), 71, 10, 3); deko(schalter(), 68, 10)
    stell(werkbank(), 65, 11, 3, 1); stell(kiste("aggregat"), 71, 15, 3, 1); stell(G.roomitem("crates"), 73, 12); stell(kiste("holz"), 74, 13); stell(F.table("square", (206, 206, 200), chairc=(90, 94, 102), guests=0, sets=False), 69, 15); stell(kiste("rad"), 65, 16); lampen(69, 13, 69, 13)
    R.spot("personal", 67.5 * T, 12.5 * T, "technik"); R.spot("plan", 69.5 * T, 10.6 * T); R.spot("regal", 72 * T, 10.6 * T)
    deko(tuer((96, 172, 168), "stahl"), 65, 20); deko(schild(ORANGE, "l"), 63, 20)
    stell(kiste("holz"), 66, 22); lampen(61, 9, 61, 24, 1, 5); deko(schild(ORANGE, "u"), 61, 7)
    stell(fleck("netz"), 68, 31, 1, 1, True); stell(G.roomitem("crates"), 69, 48); lampen(68, 34, 68, 62, 1, 9)
    # --- Alte Schleife, Flut, Weinkeller
    stell(fleck("pfuetze"), 15, 74, 1, 1, True); stell(fleck("netz"), 14, 70, 1, 1, True); stell(fleck("pfuetze"), 40, 81, 2, 1, True); stell(fleck("netz"), 44, 70, 1, 1, True); stell(kiste("holz"), 46, 76); stell(G.roomitem("bin"), 16, 79)
    deko(schild(BLAU, "r"), 18, 80); deko(schild(BLAU, "l"), 42, 80); deko(schalter(), 20, 80); deko(schalter(), 40, 80); deko(rohre(((70, 120, 180), (96, 100, 104)), 9999), 24, 78, 13)
    stell(pumpe((60, 150, 120)), 22, 82, 2, 1); R.spot("lenzpumpe", 23 * T, 81.5 * T); R.spot("pegel", 30.5 * T, 80.5 * T)
    deko(G.shelf("wine", (70, 46, 30)), 16, 89, 5); deko(G.shelf("wine", (70, 46, 30)), 23, 89, 5)
    stell(weinfass(), 16, 92, 2, 2); stell(weinfass(), 18, 92, 2, 2); stell(weinfass(), 25, 92, 2, 2); stell(F.table("round", (150, 104, 62), chairc=(110, 74, 44), guests=0, sets=False), 22, 92); stell(kiste("holz"), 27, 90); stell(fleck("netz"), 16, 90, 1, 1, True); stell(fleck("netz"), 24, 91, 1, 1, True)
    R.spot("flasche", 19.5 * T, 89.6 * T); R.spot("sitz", 22.5 * T, 93.5 * T)
    # --- Strandgang, Tennis-Schacht, Strandkeller
    for y in (74, 82, 91, 96): stell(fleck("sand"), 55 + y % 3, y, 1, 1, True)
    stell(kiste("holz"), 57, 78); stell(G.roomitem("crates"), 55, 86); stell(fleck("netz"), 55, 70, 1, 1, True)
    deko(leiter(licht=True), 62, 88); deko(rohre(((60, 150, 110), (60, 150, 110)), 64), 60, 88, 2); deko(rohre(((60, 150, 110), (60, 150, 110)), 64), 63, 88, 2)
    stell(pumpe((60, 150, 110)), 60, 91, 2, 1); stell(fleck("pfuetze"), 63, 91, 2, 1, True); R.spot("schieber", 61 * T, 90.5 * T)
    deko(G.shelf("bottles", (120, 96, 70)), 51, 100, 3); deko(leiter(luke=True), 59, 100); deko(tuer((170, 130, 80), "stahl"), 60, 100)
    stell(faesser(), 51, 104, 2, 2); stell(G.roomitem("crates"), 54, 105, 2, 1); stell(kiste("holz"), 61, 104); stell(kiste("holz"), 58, 105); stell(fleck("sand"), 57, 103, 2, 1, True); stell(fleck("sand"), 53, 101, 1, 1, True); stell(G.fridge("drinks"), 54, 100, 2, 1) if False else None
    R.spot("schmuggel", 60.5 * T, 104.4 * T)
    # --- Alter Gang, Luftschutzraum, Fundkammer
    for x in (63, 74, 87, 99): stell(fleck("netz"), x, 66, 1, 1, True)
    stell(kiste("holz"), 71, 68); stell(fleck("pfuetze"), 83, 67, 2, 1, True); stell(kiste("holz"), 96, 66); stell(G.roomitem("bin"), 102, 68)
    deko(schild((120, 90, 70), "r"), 61, 66); deko(tuer((120, 70, 56), "gitter"), 65, 66); deko(kasten("tafel"), 86, 66); deko(tuer((104, 92, 80), "bunker"), 100, 66); deko(kasten("gitter"), 71, 66); deko(schild((120, 90, 70), "l"), 95, 66); deko(tuer((120, 70, 56), "gitter"), 82, 66)
    deko(tuer((110, 124, 100), "bunker"), 73, 57); deko(kasten("tafel"), 75, 57); deko(G.shelf("goods", (96, 104, 84)), 77, 57, 4); deko(kasten("gitter"), 82, 57); deko(kasten("uhr"), 83, 57)
    for x in (72, 75, 81): stell(feldbett(), x, 60, 2, 1)
    stell(kiste("konserven"), 84, 58); stell(kiste("konserven"), 84, 59); stell(G.bench((110, 122, 92)), 77, 61, 1, 1) if False else None; stell(F.table("square", (130, 140, 112), chairc=(96, 104, 84), guests=0, sets=False), 78, 59)
    R.spot("konserve", 83.5 * T, 59.5 * T); R.spot("funk", 76 * T, 57.6 * T)
    deko(G.shelf("toys", (120, 96, 70)), 88, 72, 4); deko(G.shelf("books", (120, 96, 70)), 93, 72, 3); deko(kasten("tafel"), 96, 72)
    stell(kiste("fund"), 88, 75, 2, 1); stell(kiste("fund"), 88, 77, 2, 1); stell(G.roomitem("luggage"), 91, 77); stell(G.roomitem("luggage"), 96, 74); stell(F.cases(3), 97, 77); stell(kiste("fund"), 95, 77, 2, 1); stell(G.gondola("goods", (176, 150, 110)), 91, 74, 3, 1); stell(fleck("netz"), 97, 73, 1, 1, True)
    R.spot("fund", 90.5 * T, 76.5 * T); R.spot("fund", 94.5 * T, 76.5 * T); R.spot("fund", 95.5 * T, 73.5 * T)
    # --- Fels und Grotte
    deko(tuer((96, 84, 70), "gitter"), 105, 66) if False else None
    stell(kiste("golf"), 117, 78, 2, 2, True); stell(kiste("golf"), 117, 83, 1, 1, True); stell(fleck("pfuetze"), 117, 92, 2, 1, True); stell(fleck("pfuetze"), 110, 68, 2, 1, True); stell(kiste("holz"), 121, 101)
    R.spot("golf", 117.5 * T, 80.5 * T); R.spot("tropf", 115.5 * T, 86.5 * T); R.spot("gitter", 123.5 * T, 101.5 * T); R.spot("aussicht", 128.5 * T, 104.5 * T)
    # --- Stellen: Ausgaenge, Schalter, Verstecke
    for aid, (zid, x, y) in AUSGAENGE.items(): R.spot("ausgang", x * T, y * T, aid)
    for x, y in ((26.5, 26.5), (52.5, 26.5), (33.5, 17.5), (32.5, 59.5), (19.5, 43.5), (13.5, 58.5), (51.5, 33.5), (49.5, 51.5), (56.5, 10.5), (68.5, 10.5), (20.5, 8.5), (20.5, 80.5), (40.5, 80.5)): R.spot("schalter", x * T, y * T)
    for x, y in ((31.5, 12.5), (35.5, 22.5), (12.5, 29.5), (27.5, 45.5), (53.5, 40.5), (74.5, 16.5), (16.5, 82.5), (84.5, 61.5), (97.5, 75.5), (61.5, 103.5), (116.5, 88.5)): R.spot("versteck", x * T, y * T)
    for x, y in ((14.5, 27.5), (29.5, 28.5), (41.5, 27.5), (58.5, 28.5), (36.5, 36.5), (37.5, 66.5), (61.5, 67.5), (18.5, 81.5)): R.spot("schild", x * T, y * T)

    def decke(dt, top):                                 # ueber den Koepfen: Kabeltrassen und Leuchten
        def trasse(x0, y0, x1, y1):
            dt.rectangle([x0, y0, x1, y1], fill=(120, 124, 132, 255), outline=INK + (255,))
            if x1 - x0 > y1 - y0:
                for q in range(x0 + 4, x1 - 2, 8): dt.line([(q, y0 + 1), (q, y1 - 1)], fill=(84, 88, 96, 255))
                for i, cc in enumerate(((30, 30, 34), (200, 60, 50), (60, 110, 190))): dt.line([(x0 + 1, y0 + 2 + i * 2), (x1 - 1, y0 + 2 + i * 2)], fill=cc + (255,))
            else:
                for q in range(y0 + 4, y1 - 2, 8): dt.line([(x0 + 1, q), (x1 - 1, q)], fill=(84, 88, 96, 255))
                for i, cc in enumerate(((30, 30, 34), (200, 60, 50), (60, 110, 190))): dt.line([(x0 + 2 + i * 2, y0 + 1), (x0 + 2 + i * 2, y1 - 1)], fill=cc + (255,))
        trasse(12 * T, 30 * T - 9, 71 * T - 1, 30 * T - 2); trasse(40 * T - 9, 30 * T, 40 * T - 2, 66 * T); trasse(40 * T - 9, 9 * T, 40 * T - 2, 26 * T)
        trasse(63 * T - 9, 7 * T, 63 * T - 2, 26 * T); trasse(68 * T + 2, 30 * T, 68 * T + 9, 66 * T); trasse(70 * T - 9, 30 * T, 70 * T - 2, 66 * T); trasse(36 * T, 69 * T - 9, 59 * T - 1, 69 * T - 2)
        trasse(21 * T - 9, 8 * T, 21 * T - 2, 16 * T - 1); trasse(34 * T - 7, 30 * T, 34 * T - 2, 59 * T)
        for px, py in LAMPEN:
            dt.rectangle([px - 11, py - 4, px + 11, py + 2], fill=(150, 154, 162, 255), outline=INK + (255,)); dt.rectangle([px - 9, py - 2, px + 9, py], fill=(255, 250, 220, 255))
    R.top(decke)
    for zid, name, art, rect, tags in ZONEN: R.zone(zid, name, art, rect, *tags)
    R.lampen = LAMPEN
    start = next((x, y) for y in range(H) for x in range(W) if R.g[y][x] == "P"); da = {start}; q = [start]      # kein Moebel darf ein Feld abschneiden
    while q:
        x, y = q.pop()
        for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= a < W and 0 <= b < H and R.g[b][a] in ".P" and (a, b) not in da: da.add((a, b)); q.append((a, b))
    ab = [(x, y) for y in range(H) for x in range(W) if R.g[y][x] in ".P" and (x, y) not in da]
    assert not ab, f"abgeschnittene Felder: {ab}"
    return R


def male(R):
    base, top = R.render()
    a = np.asarray(base).astype(np.int16).copy()
    kind = np.array([[R.kind[y][x] == "void" for x in range(W)] for y in range(H)])
    void = np.kron(kind, np.ones((T, T), bool))
    Y, X = np.mgrid[0:H * T, 0:W * T]
    v = N.fbm(X, Y, 150, 911, 3); hh = N.hash2(X, Y, 912); ost = np.clip((X / T - 92 + (v - 0.5) * 40) / 16, 0, 1)[..., None]
    erde = np.array([50, 42, 34]) * (1 - ost) + np.array([56, 53, 52]) * ost
    erde = np.where((v > 0.58)[..., None], erde + 5, erde); erde = np.where((v < 0.4)[..., None], erde - 5, erde)
    erde = np.where((np.abs(((Y + v * 300) % 46) - 23) < 1.1)[..., None], erde - 9, erde)                     # Schichten im Erdreich
    erde = np.where((np.abs(((Y + v * 300 + 17) % 138) - 69) < 2.2)[..., None], erde + 7, erde)
    erde = np.where((hh < 0.01)[..., None], erde + 16, erde); erde = np.where((hh > 0.992)[..., None], erde - 14, erde)
    d1, d2, ox, oy, idv = N.cells(X, Y, 38, 913)
    stein = (d1 < 4.5) & (idv < 0.2)
    erde = np.where(stein[..., None], erde + 24, erde); erde = np.where((stein & (oy > 1.5))[..., None], erde - 16, erde)   # Steine mit Schattenkante
    a[..., :3][void] = np.clip(erde, 0, 255)[void]
    del v, hh, erde, d1, d2, ox, oy, idv, X, Y
    for px, py in R.lampen:                                                                                   # Lichtkegel unter den Leuchten
        x0, y0, x1, y1 = max(0, px - 80), max(0, py - 70), min(W * T, px + 80), min(H * T, py + 90)
        yy, xx = np.mgrid[y0:y1, x0:x1]; k = np.clip(1 - np.hypot(xx - px, (yy - py - 10) * 1.2) / 80, 0, 1)
        stufe = np.where(k > 0.55, 0.10, np.where(k > 0.2, 0.05, 0))
        f = np.where(void[y0:y1, x0:x1], 0, stufe)[..., None]
        a[y0:y1, x0:x1, :3] = np.clip(a[y0:y1, x0:x1, :3] * (1 + f) + f * np.array([40, 30, 0]), 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA"), top


def schreibe(backen=True):
    R = baue()
    if backen:
        base, top = male(R)
        if os.environ.get("TUNNEL_BILD"): Image.alpha_composite(base, top).save(os.environ["TUNNEL_BILD"])
    for y in range(H):                                 # der gemalte Ausgang ist die Tuer zur Kellertreppe: kein Durchgang der Karte, ein Punkt des Pakets
        for x in range(W):
            if R.g[y][x] == "x": R.g[y][x] = "#"
    if backen: bake = zusatz.backe("tunnel", (base, top))
    else:                                              # nur Karte und Orte neu schreiben, die gebackenen Bilder bleiben (nur wenn sich am Bild nichts geaendert hat)
        import json
        alt = (zusatz.ZIEL / "js/quest/karten/tunnel.gen.js").read_text(encoding="utf-8")
        bake = json.loads(alt[alt.index("export default ") + 15:alt.rindex(";")])["bake"]
    plan = [[f"tunnel.{z[0]}", z[1], "weg" if "gang" in z[4] else "haus"] for z in ZONEN]
    m = zusatz.mission("tunnel", "Versorgungstunnel", R.g, bake=bake, labels=[[round((z[3][0] + z[3][2] + 1) / 2, 1), z[3][1] + 0.5, z[1]] for z in ZONEN if "gang" not in z[4] and z[0] not in ("schacht-lobby", "tresorwand")], theme="ibizain",
                       welt=dict(massstab=round(2.5 / MASS, 2), name="Versorgungstunnel",
                                 hin="Hinunter geht es durch die Kellertür im Personalgang oder durch einen Deckel, den ihr schon kennt.",
                                 zurueck="Hinauf geht es nur an einem Ausgang: Treppe, Leiter oder Luke.", plan=plan))
    R.g[36][23] = "x"; alt = O.RAUM.get("tunnel"); O.RAUM["tunnel"] = ("tunnel", ["unten"])      # nicht „verboten“: Dieses Merkmal gehoert den Ecken des Pakets entdecken, hier unten passt die eigene Aufsicht auf
    try: K = O.innen("tunnel", R, {"x": {"enter": "back"}}, {"tunnel": R.name})
    finally:
        R.g[36][23] = "#"
        if alt is None: del O.RAUM["tunnel"]
    for o in K.orte.values(): o["spots"].pop("tuer", None)
    if K.lost: print(f"  tunnel: nicht eingetragen {dict(K.lost)}")
    zusatz.schreibe("tunnel", m, K.orte)
    print("Ausgaenge (unten -> Feld oben):", {a: oben(x, y) for a, (z, x, y) in AUSGAENGE.items()})


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["bild"]:
        R = baue(); base, top = male(R); im = Image.alpha_composite(base, top)
        if len(a) >= 6: x0, y0, w, h = (int(v) for v in a[2:6]); im = im.crop((x0 * T, y0 * T, (x0 + w) * T, (y0 + h) * T))
        else: im = im.reduce(4)
        im.save(a[1]); print(a[1], im.size)
    elif a[:1] == ["raster"]: print("\n".join("".join(r) for r in baue().g))
    elif a[:1] == ["daten"]: schreibe(backen=False)
    else: schreibe()
