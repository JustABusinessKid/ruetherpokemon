"""Moebel, Boeden und Wandschmuck fuer das Reich der Maschinen (Freizeitpark Imaginelane), Teil 1: Fabrik. Nach dem Muster von tools/ibiza/infurn.py:
Moebel: fn(room, x, y, w, h) mit dem Feld-Rechteck des Stuecks; Wandschmuck: fn(room, d, im, px, py, pw, ph) auf der Wandflaeche.
Farben des Auftrags: Backstein #7A3B2E, Gusseisen #2B2D2F, Messing #B5894A, Kupfer #A65E3A, Patina #5E8C7D, Glut #FF5A1F.
Beim Import kommen eigene Bodenarten und Wandstile in die Tabellen des Raumbaukastens (inroom.FLOORS, inroom.WALLS); tools/ibiza/* bleibt, wie es ist."""
import math
import numpy as np
from PIL import Image
import inroom, noise as N, pal as P, infurn as F
from inroom import T, dark, lite

INK = P.INK
BACKSTEIN, GUSS, MESSING, KUPFER, PATINA, GLUT = (122, 59, 46), (43, 45, 47), (181, 137, 74), (166, 94, 58), (94, 140, 125), (255, 90, 31)
STAHL, HOLZ, RUSS, GELB, HEISS = (150, 156, 164), (96, 62, 40), (28, 26, 26), (255, 200, 60), (255, 222, 130)
EISEN = (70, 72, 76)            # Gusseisen, so hell, dass man Nieten und Kanten sieht
box = F.box

# ====================== Boeden ======================
BODEN = {
    "guss": ((92, 94, 98), (78, 80, 84), (56, 58, 61)),            # Gussplatten mit Nieten
    "klinker": ((150, 134, 118), (130, 114, 100), (92, 78, 68)),   # graubraune Klinkerplatten im Wuerfelverband (immer zwei quer, zwei laengs)
    "pflaster": ((108, 102, 98), (94, 88, 84), (68, 64, 62)),      # Kopfstein der Giesshalle
    "riffel": ((136, 140, 144), (118, 122, 126), (86, 90, 94)),    # Riffelblech
    "gitter": ((116, 118, 122), (40, 40, 42), (24, 24, 26)),       # Gitterrost ueber dunklem Grund
    "glutgitter": ((54, 52, 54), (222, 92, 32), (150, 48, 22)),    # Gitterrost ueber der Giessgrube
    "glut": ((255, 200, 84), (255, 122, 38), (204, 58, 22)),       # fluessiges Eisen
    "schotter": ((98, 94, 90), (78, 74, 72), (54, 52, 52)),        # Gleisbett
    "grube": ((46, 46, 48), (34, 34, 36), (22, 22, 24)),           # Gleisgrube, Tunnelboden
    "dielen": ((118, 84, 58), (102, 70, 50), (70, 48, 34)),        # geoelte Fabrikdielen
    "linol": ((182, 198, 188), (166, 184, 174), (130, 150, 140)),  # Linoleum in Patina (Sanitaet)
}
inroom.FLOORS.update(BODEN)
_alt = inroom._floor


def _floor(rgb, m, kind, X, Y):
    if kind not in BODEN: return _alt(rgb, m, kind, X, Y)
    c0, c1, c2 = BODEN[kind]; h1 = N.hash2(X, Y, 601)
    rgb[m] = c1
    if kind == "guss":
        rgb[m & (N.hash2(X // 32, Y // 32, 602) > 0.6)] = c0
        rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = c2
        rgb[m & ((X % 32 == 5) | (X % 32 == 27)) & ((Y % 32 == 5) | (Y % 32 == 27))] = lite(c0, 26)
        rgb[m & (h1 < 0.02)] = c2
    elif kind == "klinker":
        quer = (X // 16 + Y // 16) % 2 == 0; hb = np.where(quer, N.hash2(X // 16, Y // 8, 603), N.hash2(X // 8, Y // 16, 609))
        rgb[m & (hb > 0.6)] = c0; rgb[m & (hb < 0.14)] = (116, 100, 90)
        rgb[m & ((X % 16 == 0) | (Y % 16 == 0) | (quer & (Y % 8 == 0)) | (~quer & (X % 8 == 0)))] = c2
    elif kind == "pflaster":
        d1, d2, ox, oy, idv = N.cells(X, Y, 10, 604)
        rgb[m & (idv > 0.62)] = c0; rgb[m & (idv < 0.12)] = dark(c1, 0.9); rgb[m & (d2 - d1 < 1.3)] = c2
    elif kind == "riffel":
        rgb[m & (((X // 4 + Y // 4) % 2 == 0) & ((X + Y) % 4 < 2))] = c0
        rgb[m & (((X // 4 + Y // 4) % 2 == 1) & ((X - Y) % 4 < 2))] = c2
        rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = dark(c2, 0.8)
    elif kind in ("gitter", "glutgitter"):
        if kind == "glutgitter":
            v = N.fbm(X, Y, 26, 605, 2)
            rgb[m & (v > 0.58)] = (255, 170, 60); rgb[m & (v < 0.42)] = c2
        rgb[m & ((X % 6 == 0) | (Y % 6 == 0))] = c0
        rgb[m & ((X % 32 < 2) | (Y % 32 < 2))] = lite(c0, 30) if kind == "gitter" else (30, 30, 32)
    elif kind == "glut":
        v = N.fbm(X, Y, 30, 606, 2)
        rgb[m & (v > 0.57)] = c0; rgb[m & (v < 0.43)] = c2
        rgb[m & (np.abs(v - 0.5) < 0.01)] = (255, 240, 170); rgb[m & (h1 < 0.025)] = (110, 40, 24)
    elif kind == "schotter":
        rgb[m & (h1 < 0.24)] = c0; rgb[m & (h1 > 0.84)] = c2
    elif kind == "grube":
        rgb[m & (Y % 32 == 0)] = c2; rgb[m & (h1 < 0.05)] = c0
    elif kind == "dielen":
        rgb[m & (N.hash2((X + (Y // 8) * 37) // 56, Y // 8, 607) > 0.55)] = c0
        rgb[m & (Y % 8 == 0)] = c2; rgb[m & ((X + (Y // 8) * 37) % 56 == 0)] = c2; rgb[m & (h1 < 0.014)] = c2
    elif kind == "linol":
        rgb[m & (N.hash2(X // 2, Y // 2, 608) > 0.9)] = c0
        rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2


inroom._floor = _floor

# ====================== Waende ======================
inroom.WALLS.update({
    "backstein": (BACKSTEIN, None, (62, 30, 24), "brick"),
    "backstein-eisen": (BACKSTEIN, (58, 60, 64), (30, 31, 33), "brick"),          # Sockel aus Gussplatten
    "backstein-holz": (BACKSTEIN, (96, 62, 40), (50, 32, 22), "brick"),           # Sockel aus dunklem Holz
    "eisenblech": ((74, 76, 80), None, (36, 37, 39), "panel"),
    "patinakachel": ((176, 204, 192), PATINA, (52, 84, 74), "tile"),
    "weisskachel": ((238, 240, 234), PATINA, (52, 84, 74), "tile"),
    "tunnel": ((40, 38, 40), None, (20, 20, 22), "stone"),
    "holzpaneel": ((112, 76, 50), (88, 58, 38), (48, 30, 20), "panel"),
})
F.FRONT.update({"eisen": (58, 60, 64), "kupfer": KUPFER, "messing": MESSING, "backstein": BACKSTEIN, "dunkelholz": (84, 54, 36)})


# ====================== Hilfen ======================
def glimmen(im, cx, cy, r, col=GLUT, a=110, ry=None):
    """Glutschein: drei Stufen, auf das Bild gelegt"""
    ry = ry or r; r, ry = int(r), int(ry)
    if r < 2 or ry < 2: return
    Y, X = np.mgrid[0:2 * ry, 0:2 * r]
    dd = 1 - np.hypot((X - r) / r, (Y - ry) / ry)
    g = np.zeros((2 * ry, 2 * r, 4), np.uint8); g[..., :3] = col
    g[..., 3] = (np.where(dd > 0.62, 1.0, np.where(dd > 0.32, 0.6, np.where(dd > 0, 0.28, 0))) * a).astype(np.uint8)
    x0, y0 = int(cx) - r, int(cy) - ry; sx, sy = max(0, -x0), max(0, -y0)
    if sx >= 2 * r or sy >= 2 * ry or x0 >= im.width or y0 >= im.height: return
    im.alpha_composite(Image.fromarray(g, "RGBA"), (max(0, x0), max(0, y0)), (sx, sy))


def nieten(d, a, b, c, e, col, n=0):
    """Nietenreihe am Rand eines Blechs"""
    for q in range(int(a) + 3, int(c) - 1, 7): d.point((q, b + 2), fill=col); d.point((q, e - 2), fill=col)
    for q in range(int(b) + 3, int(e) - 1, 7): d.point((a + 2, q), fill=col); d.point((c - 2, q), fill=col)


def zahnrad(d, cx, cy, r, col, zaehne=None, nabe=None):
    n = zaehne or max(8, int(r * 1.1))
    for i in range(n):
        t = i * math.tau / n
        d.rectangle([cx + math.cos(t) * r - 1.5, cy + math.sin(t) * r - 1.5, cx + math.cos(t) * r + 1.5, cy + math.sin(t) * r + 1.5], fill=col, outline=INK)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col, outline=INK)
    d.ellipse([cx - r * 0.62, cy - r * 0.62, cx + r * 0.62, cy + r * 0.62], fill=dark(col, 0.72))
    for i in range(4 if r > 6 else 0):
        t = i * math.tau / 4 + 0.4; d.line([(cx, cy), (cx + math.cos(t) * r * 0.62, cy + math.sin(t) * r * 0.62)], fill=col, width=2)
    d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=nabe or lite(col, 40), outline=INK)


def uhr(d, cx, cy, r, rand=MESSING, zeiger=0.3):
    """Manometer oder Uhr: Messingring, weisses Blatt, Zeiger"""
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=rand, outline=INK)
    d.ellipse([cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2], fill=(244, 238, 222))
    t = math.pi * (0.75 + zeiger * 1.5)
    d.line([(cx, cy), (cx + math.cos(t) * (r - 3), cy + math.sin(t) * (r - 3))], fill=(150, 30, 24))
    d.point((cx, cy), fill=INK)


def rad(d, cx, cy, r, col=(170, 40, 34)):
    """Ventilrad"""
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=col, width=2)
    d.line([(cx - r, cy), (cx + r, cy)], fill=col); d.line([(cx, cy - r), (cx, cy + r)], fill=col)
    d.ellipse([cx - 1, cy - 1, cx + 1, cy + 1], fill=MESSING)


# ====================== Wandschmuck ======================
def bogenfenster(glut=True):
    """Fabrikfenster mit Rundbogen und Sprossen; glut = es glueht dahinter (Abend, Ofen), sonst graues Tageslicht"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 6, px + pw - 4, py + ph - (18 if ph > T else 6)
        hell, mitte = ((255, 186, 96), (236, 120, 52)) if glut else ((196, 206, 208), (150, 164, 170))
        d.rectangle([a - 2, b + 6, c + 2, e + 2], fill=dark(BACKSTEIN, 0.6), outline=INK)
        d.pieslice([a - 2, b - 4, c + 2, b + 18], 180, 360, fill=dark(BACKSTEIN, 0.6), outline=INK)
        d.rectangle([a, b + 7, c, e], fill=mitte); d.pieslice([a, b - 2, c, b + 16], 180, 360, fill=hell)
        d.rectangle([a, b + 7, c, (b + e) / 2], fill=hell)
        for q in range(int(a) + 6, int(c), 7): d.line([(q, b), (q, e)], fill=GUSS)
        for q in range(int(b) + 9, int(e), 9): d.line([(a, q), (c, q)], fill=GUSS)
        d.line([(a, e), (c, e)], fill=INK)
        if glut: room.lamp(px + pw / 2, py + ph + 14, 52, 0.7)
    return deco


def rohre(n=2, ventil=True, col=KUPFER):
    """Rohrleitungen laengs der Wand mit Flanschen, Ventilrad und Manometer"""
    def deco(room, d, im, px, py, pw, ph):
        ys = [py + 10 + i * 11 for i in range(n)] if ph > T else [py + 8 + i * 9 for i in range(min(n, 2))]
        for i, yy in enumerate(ys):
            cc = col if i % 2 == 0 else PATINA
            d.rectangle([px, yy - 3, px + pw, yy + 3], fill=cc, outline=INK); d.line([(px + 1, yy - 2), (px + pw - 1, yy - 2)], fill=lite(cc, 46))
            for q in range(int(px) + 10, int(px + pw) - 4, 30): d.rectangle([q, yy - 5, q + 3, yy + 5], fill=dark(cc, 0.7), outline=INK)
        if ventil:
            mx = px + pw / 2; yy = ys[0]
            d.rectangle([mx - 2, yy + 3, mx + 2, yy + 10], fill=MESSING, outline=INK); rad(d, mx, yy + 13, 5)
            if pw > 40: uhr(d, px + pw - 12, ys[-1] + (12 if ph > T else 9), 6, zeiger=N.hash2(int(px), int(py), 9))
    return deco


def manometer(n=3):
    """Messtafel: Manometer auf einem Holzbrett"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + (10 if ph > T else 3), px + pw - 4, py + ph - (22 if ph > T else 6)
        d.rectangle([a, b, c, e], fill=(70, 46, 30), outline=INK); nieten(d, a, b, c, e, MESSING)
        k = max(1, min(n, int((c - a) / 16)))
        for i in range(k): uhr(d, a + (i + 0.5) * (c - a) / k, (b + e) / 2, min(7, (e - b) / 2 - 2), zeiger=N.hash2(int(px) + i, int(py), 11))
    return deco


def zahnradwand():
    """Zahnradwand des Mechanikerladens: ineinandergreifende Raeder aus Messing, Kupfer und Eisen auf dunklem Brett"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 4, px + pw - 2, py + ph - (10 if ph > T else 5)
        d.rectangle([a, b, c, e], fill=(52, 40, 34), outline=INK)
        r0 = N.rnd(int(px * 7 + py * 3)); q = a + 12
        while q < c - 8:
            r = int(r0.integers(6, 13 if ph > T else 9)); cy = b + r + 3 + int(r0.integers(0, max(1, int(e - b - 2 * r - 6))))
            zahnrad(d, q, cy, r, [MESSING, KUPFER, EISEN, PATINA][int(r0.integers(0, 4))])
            q += r + int(r0.integers(7, 12))
    return deco


def schalttafel():
    """Schalttafel aus Marmor mit Messern, Lampen und Messuhren"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + (8 if ph > T else 3), px + pw - 3, py + ph - (16 if ph > T else 5)
        d.rectangle([a, b, c, e], fill=(206, 204, 196), outline=INK); d.rectangle([a, b, c, b + 3], fill=MESSING, outline=INK)
        for i, q in enumerate(range(int(a) + 9, int(c) - 6, 15)):
            uhr(d, q, b + 12, 5, zeiger=N.hash2(q, int(py), 12))
            if e - b > 30:
                d.rectangle([q - 2, b + 22, q + 2, e - 6], fill=GUSS); d.line([(q, b + 24), (q + 4, b + 20)], fill=KUPFER, width=2)
                d.point((q, e - 4), fill=[(90, 220, 110), GLUT, GELB][i % 3])
    return deco


def tafel(kind="plan"):
    """Tafel an der Wand: plan (Lageplan), speisen (Karte ohne Schrift), stempeluhr, uhr, plakat, onride (Bildwand), kreuz (Erste Hilfe)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + (10 if ph > T else 3), px + pw - 4, py + ph - (22 if ph > T else 6)
        mx, my = (a + c) / 2, (b + e) / 2
        if kind == "plan":
            d.rectangle([a, b, c, e], fill=(232, 220, 190), outline=MESSING, width=2)
            for i, cc in enumerate((BACKSTEIN, (60, 110, 150), (70, 130, 80), (190, 220, 236))):
                d.rectangle([a + 4 + (i % 2) * (c - a - 8) / 2, b + 4 + (i // 2) * (e - b - 8) / 2, a + 2 + (i % 2 + 1) * (c - a - 8) / 2, b + 2 + (i // 2 + 1) * (e - b - 8) / 2], fill=cc)
            d.ellipse([mx - 2, my - 2, mx + 2, my + 2], fill=(220, 40, 40))
        elif kind == "speisen":
            d.rectangle([a, b, c, e], fill=(34, 36, 38), outline=MESSING, width=2)
            for i, v in enumerate(range(int(b) + 5, int(e) - 3, 5)):
                d.line([(a + 4, v), (a + 4 + (c - a - 14) * (0.5 + 0.4 * N.hash2(int(px), v, 5)), v)], fill=(236, 230, 214)); d.point((c - 5, v), fill=GELB)
        elif kind == "stempeluhr":
            d.rectangle([mx - 9, b, mx + 9, e], fill=(84, 54, 36), outline=INK); uhr(d, mx, b + 9, 6)
            for i in range(3): d.rectangle([mx - 7 + i * 5, e - 12, mx - 4 + i * 5, e - 3], fill=(236, 226, 200), outline=INK)
        elif kind == "uhr":
            uhr(d, mx, my, min(11, (e - b) / 2), zeiger=0.62); d.rectangle([mx - 2, my + 11, mx + 2, my + 14], fill=MESSING)
        elif kind == "plakat":
            d.rectangle([a + 2, b, c - 2, e], fill=(226, 208, 168), outline=INK); zahnrad(d, mx, b + (e - b) * 0.4, min(7, (c - a) / 4), BACKSTEIN)
            d.line([(a + 6, e - 6), (c - 6, e - 6)], fill=INK); d.line([(a + 8, e - 3), (c - 8, e - 3)], fill=(120, 110, 96))
        elif kind == "onride":
            d.rectangle([a, b, c, e], fill=(24, 24, 28), outline=MESSING, width=2)
            k = max(1, int((c - a) / 20))
            for i in range(k):
                q = a + 3 + i * (c - a - 4) / k
                d.rectangle([q, b + 3, q + (c - a - 4) / k - 3, e - 3], fill=[(70, 60, 56), (90, 70, 50), (60, 66, 76)][i % 3]); d.line([(q + 2, e - 6), (q + (c - a - 4) / k - 5, b + 6)], fill=MESSING)
            room.lamp(mx, py + ph + 10, 40, 0.5)
        elif kind == "kreuz":
            d.rectangle([mx - 9, my - 9, mx + 9, my + 9], fill=(250, 250, 246), outline=INK)
            d.rectangle([mx - 2, my - 6, mx + 2, my + 6], fill=(40, 150, 90)); d.rectangle([mx - 6, my - 2, mx + 6, my + 2], fill=(40, 150, 90))
    return deco


def shelf(kind="teile", holz=HOLZ):
    """Wandregal (heisst wie im Baukasten, damit das Ortsverzeichnis daraus die Stelle „regal“ mit der Art macht).
    kind: teile, zahnrad, dampf, huete, akten, medizin, fund, spielzeug, snacks, ausgabe, andenken, vorrat, formen"""
    COL = {"teile": [EISEN, MESSING, KUPFER, STAHL], "zahnrad": [MESSING, KUPFER, EISEN], "dampf": [MESSING, KUPFER], "huete": [(60, 44, 36), (110, 84, 60), (40, 40, 46), BACKSTEIN],
           "akten": [(120, 84, 56), (150, 110, 70), (70, 90, 80), (60, 50, 46)], "medizin": [(250, 250, 250), (220, 60, 60), (120, 180, 220), (236, 214, 150)],
           "fund": [(220, 60, 60), (60, 110, 190), (240, 200, 70), (40, 44, 52), (120, 190, 120), (236, 150, 190)], "spielzeug": [P.RED, P.BLUE, P.YELLOW, (96, 196, 130), P.ORANGE],
           "snacks": [(236, 200, 90), (200, 80, 50), (150, 90, 60), (250, 240, 220)], "ausgabe": [(250, 250, 246), (255, 170, 50), (40, 44, 52), (250, 220, 60)],
           "andenken": [BACKSTEIN, MESSING, PATINA, (236, 226, 200), KUPFER], "vorrat": [(236, 226, 200), (190, 150, 100), (200, 80, 50), (120, 150, 90)], "formen": [EISEN, (150, 120, 90), RUSS]}[kind]

    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 5, px + pw - 2, py + ph - 6
        d.rectangle([a, b, c, e], fill=dark(holz, 0.55), outline=INK)
        rows = max(1, int((e - b) / 13))
        for r in range(rows):
            yy = b + (r + 1) * (e - b) / rows
            d.rectangle([a, yy - 2, c, yy], fill=holz, outline=INK)
            q = a + 3
            while q < c - 6:
                cc = COL[int(N.hash2(int(q), int(yy), 21) * len(COL)) % len(COL)]; hh = 6 + int(N.hash2(int(q), int(yy), 22) * 4)
                if kind in ("zahnrad",): zahnrad(d, q + 4, yy - 7, 4, cc, 8); q += 12
                elif kind == "dampf": d.rectangle([q, yy - 5, q + 8, yy - 2], fill=cc, outline=INK); d.ellipse([q + 5, yy - 10, q + 11, yy - 4], outline=cc, width=2); d.rectangle([q + 1, yy - 9, q + 3, yy - 5], fill=dark(cc, 0.7)); q += 15
                elif kind == "huete": d.ellipse([q, yy - 5, q + 11, yy - 2], fill=cc, outline=INK); d.rectangle([q + 3, yy - 9, q + 8, yy - 4], fill=cc, outline=INK); q += 14
                elif kind in ("akten", "medizin", "snacks", "vorrat"): d.rectangle([q, yy - hh - 2, q + 4, yy - 2], fill=cc, outline=INK); q += 6
                else: d.rectangle([q, yy - hh - 1, q + 6, yy - 2], fill=cc, outline=INK); q += 9
    return deco


def haken():
    """Garderobe der Arbeiter: Hakenleiste mit Jacken, Schuerzen und Muetzen, darunter Stiefel"""
    def deco(room, d, im, px, py, pw, ph):
        b = py + (12 if ph > T else 4); e = py + ph - 6
        d.rectangle([px + 2, b, px + pw - 2, b + 3], fill=HOLZ, outline=INK)
        for i, q in enumerate(range(int(px) + 6, int(px + pw) - 9, 12)):
            cc = [(96, 70, 48), (60, 62, 70), (120, 96, 70), (70, 56, 46)][int(N.hash2(q, int(py), 31) * 4) % 4]
            d.point((q + 4, b + 1), fill=MESSING)
            if i % 3 == 2: d.ellipse([q, b + 3, q + 9, b + 8], fill=(60, 46, 38), outline=INK); d.rectangle([q + 6, b + 6, q + 11, b + 8], fill=(60, 46, 38))     # Schiebermuetze
            else: d.polygon([(q, b + 4), (q + 9, b + 4), (q + 11, min(e, b + 26)), (q - 2, min(e, b + 26))], fill=cc, outline=INK); d.line([(q + 4, b + 6), (q + 4, min(e, b + 24))], fill=dark(cc, 0.7))
            if ph > T and i % 2 == 0: d.rectangle([q, e - 8, q + 4, e - 1], fill=(40, 34, 30), outline=INK); d.rectangle([q + 5, e - 8, q + 9, e - 1], fill=(40, 34, 30), outline=INK)
    return deco


def scheintuer(kind="lift"):
    """Tuer in der Wandflaeche ohne Durchgang: lift (Warenaufzug aus dem Teillager), kuehl (Kuehlzelle), muell (Muellschleuse zum Servicegang),
    rolltor (Liegendanfahrt), ofen (Ofenklappe mit Glut), kessel (Kesselfront)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 3, px + pw - 3; e = py + ph - 5; b = py + (10 if ph > T else 3); mx = (a + c) / 2
        if kind == "lift":
            d.rectangle([a - 2, b - 3, c + 2, e], fill=GUSS, outline=INK); d.rectangle([a + 1, b + 1, c - 1, e], fill=(96, 98, 104), outline=INK)
            for q in range(int(a) + 4, int(c) - 1, 5): d.line([(q, b + 2), (q + 3, (b + e) / 2), (q, e - 1)], fill=MESSING)          # Scherengitter
            d.rectangle([mx - 6, b - 8, mx + 6, b - 3], fill=MESSING, outline=INK); d.point((mx - 2, b - 6), fill=GLUT); d.point((mx + 2, b - 6), fill=INK)
        elif kind == "kuehl":
            d.rectangle([a, b, c, e], fill=(214, 220, 222), outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 3], outline=(150, 158, 164))
            d.rectangle([c - 8, (b + e) / 2 - 5, c - 5, (b + e) / 2 + 5], fill=STAHL, outline=INK); d.rectangle([a + 4, b + 5, a + 10, b + 9], fill=(120, 200, 230), outline=INK)
        elif kind == "muell":
            d.rectangle([a, b, c, e], fill=(84, 88, 92), outline=INK)
            for i, q in enumerate(range(int(a), int(c), 6)): d.polygon([(q, e), (q + 3, e), (q + 6, e - 6), (q + 3, e - 6)], fill=GELB if i % 2 == 0 else INK)
            d.rectangle([mx - 5, b + 4, mx + 5, b + 10], fill=(60, 62, 66), outline=INK); d.line([(mx - 3, b + 7), (mx + 3, b + 7)], fill=STAHL)
        elif kind == "rolltor":
            d.rectangle([a - 1, b, c + 1, e], fill=(170, 176, 180), outline=INK)
            for q in range(int(b) + 4, int(e), 4): d.line([(a, q), (c, q)], fill=(128, 134, 140))
            d.rectangle([a - 1, b - 4, c + 1, b], fill=(220, 60, 50), outline=INK)
            for q in range(int(a) + 2, int(c) - 2, 8): d.rectangle([q, b - 3, q + 3, b - 1], fill=(250, 250, 246))
        elif kind == "ofen":
            d.rectangle([a, b + 4, c, e], fill=GUSS, outline=INK); nieten(d, a, b + 4, c, e, EISEN)
            d.pieslice([a + 4, (b + e) / 2 - 8, c - 4, (b + e) / 2 + 12], 180, 360, fill=GLUT, outline=INK); d.rectangle([a + 4, (b + e) / 2 + 2, c - 4, e - 4], fill=GLUT)
            d.pieslice([a + 8, (b + e) / 2 - 3, c - 8, (b + e) / 2 + 12], 180, 360, fill=HEISS); d.rectangle([a + 8, (b + e) / 2 + 4, c - 8, e - 5], fill=HEISS)
            for q in range(int(a) + 7, int(c) - 5, 5): d.line([(q, (b + e) / 2 - 6), (q, e - 4)], fill=GUSS)
            glimmen(im, mx, e + 10, 34, a=90, ry=22); room.lamp(mx, e + 12, 60, 0.9)
        elif kind == "kessel":
            d.ellipse([a, b, c, e + 4], fill=KUPFER, outline=INK); d.ellipse([a + 4, b + 3, mx, (b + e) / 2], fill=lite(KUPFER, 40))
            for i in range(8): t = i * math.tau / 8; d.point((mx + math.cos(t) * (c - a) * 0.42, (b + e) / 2 + 2 + math.sin(t) * (e - b) * 0.46), fill=dark(KUPFER, 0.5))
            uhr(d, mx, (b + e) / 2, 5); d.rectangle([mx - 5, e - 8, mx + 5, e - 2], fill=GUSS, outline=INK); d.line([(mx - 3, e - 5), (mx + 3, e - 5)], fill=GLUT)
    return deco


def abholfenster():
    """Abholfenster fuer Vorbestellungen: Durchreiche mit Messingrahmen, Ablage mit Tueten, Nummernlampe"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + ph - (46 if ph > T else 28), px + pw - 3, py + ph - 12
        d.rectangle([a - 2, b - 2, c + 2, e + 2], fill=MESSING, outline=INK); d.rectangle([a, b, c, e], fill=(54, 50, 50), outline=INK)
        d.rectangle([a - 3, e - 1, c + 3, e + 5], fill=(150, 110, 70), outline=INK)
        for q in range(int(a) + 5, int(c) - 8, 13): d.polygon([(q, e - 1), (q + 1, e - 11), (q + 8, e - 11), (q + 9, e - 1)], fill=(214, 180, 130), outline=INK); d.line([(q + 2, e - 8), (q + 7, e - 8)], fill=BACKSTEIN)
        d.rectangle([(a + c) / 2 - 7, b - 9, (a + c) / 2 + 7, b - 3], fill=GUSS, outline=INK); d.rectangle([(a + c) / 2 - 5, b - 7, (a + c) / 2 - 1, b - 5], fill=(90, 220, 110)); d.rectangle([(a + c) / 2 + 1, b - 7, (a + c) / 2 + 5, b - 5], fill=GELB)
        room.lamp((a + c) / 2, py + ph + 8, 40, 0.6)
    return deco


def kamin():
    """Gemauerter Kamin mit Feuer und Messinghaube"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + (6 if ph > T else 2), px + pw - 2, py + ph - 3; mx = (a + c) / 2
        d.rectangle([a, b, c, e], fill=dark(BACKSTEIN, 0.8), outline=INK)
        d.polygon([(a + 3, b + 12), (mx - 6, b), (mx + 6, b), (c - 3, b + 12)], fill=KUPFER, outline=INK); d.line([(a + 6, b + 10), (mx - 4, b + 2)], fill=lite(KUPFER, 50))
        d.rectangle([a + 6, (b + e) / 2 - 2, c - 6, e], fill=RUSS, outline=INK)
        for k in range(max(2, int((c - a - 16) / 7))): d.polygon([(a + 9 + k * 7, e - 1), (a + 12 + k * 7, e - 9 - (k % 2) * 5), (a + 15 + k * 7, e - 1)], fill=[GLUT, GELB][k % 2])
        d.rectangle([a + 4, e - 2, c - 4, e + 1], fill=GUSS)
        glimmen(im, mx, e + 8, 30, a=80, ry=18); room.lamp(mx, e + 14, 64, 0.9)
    return deco


def wandlampe():
    """Gaslaterne an der Wand (warmes Licht)"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; n = py + ph * 0.4
        d.line([(m, n - 8), (m, n - 3)], fill=GUSS, width=2); d.polygon([(m - 4, n - 3), (m + 4, n - 3), (m + 3, n + 5), (m - 3, n + 5)], fill=(255, 214, 120), outline=GUSS)
        d.rectangle([m - 4, n + 5, m + 4, n + 6], fill=MESSING)
        room.lamp(m, py + ph + 8, 50, 0.7)
    return deco


# ====================== Decke: Lampen, Transmission, Kran ======================
def haengelampe(room, px, py, r=64, k=0.9):
    """Emaillierte Fabriklampe an der Kette (Deck-Ebene) mit Lichtkegel am Boden"""
    def draw(d, im):
        b = py - 30
        d.line([(px, b - 16), (px, b - 4)], fill=(30, 30, 32, 255))
        d.polygon([(px - 9, b + 2), (px - 4, b - 5), (px + 4, b - 5), (px + 9, b + 2)], fill=PATINA + (255,), outline=INK + (255,))
        d.ellipse([px - 4, b, px + 4, b + 5], fill=(255, 232, 150, 255), outline=(200, 150, 60, 255))
    room.top(draw); room.lamp(px, py, r, k)


def transmission(room, y, x0, x1, abgaenge=(), col=EISEN):
    """Transmissionswelle unter der Decke (Deck-Ebene): Welle von x0 bis x1 (Felder) in Hoehe der Zeile y, Riemenscheiben, Lederriemen zu den
    Abgaengen [(x, y_unten)] (Felder). Die Riemen laufen: gemalt mit Laufstrichen."""
    yy = y * T + 8

    def draw(d, im):
        A = lambda c: c + (255,)
        d.rectangle([x0 * T + 4, yy - 2, (x1 + 1) * T - 4, yy + 2], fill=A(col), outline=A(INK))
        for x in range(x0, x1 + 1, 3): d.rectangle([x * T + 12, yy - 9, x * T + 16, yy + 2], fill=A(GUSS))           # Haengelager
        for i, (ax, ay) in enumerate(abgaenge):
            px = ax * T + 16; qy = ay * T + 6; rr = 8 if i % 2 == 0 else 6
            d.polygon([(px - rr, yy), (px - rr + 2, yy), (px - 3, qy), (px - 5, qy)], fill=A((104, 70, 44)))
            d.polygon([(px + rr - 2, yy), (px + rr, yy), (px + 5, qy), (px + 3, qy)], fill=A((84, 56, 36)))
            for v in range(int(yy) + 6, int(qy), 9): d.line([(px - rr + (v - yy) * (rr - 4) / max(1, qy - yy), v), (px - rr + 2 + (v - yy) * (rr - 4) / max(1, qy - yy), v + 3)], fill=A((150, 110, 70)))
            d.ellipse([px - rr, yy - rr * 0.55, px + rr, yy + rr * 0.55], fill=A(MESSING if i % 2 == 0 else KUPFER), outline=A(INK)); d.ellipse([px - 2, yy - 2, px + 2, yy + 2], fill=A(GUSS))
            d.ellipse([px - 5, qy - 3, px + 5, qy + 3], fill=A(EISEN), outline=A(INK))
    room.top(draw)


def laufkran(room, y, x0, x1, haken_x, last=None):
    """Laufkran quer durch die Halle (Deck-Ebene): Traeger in Zeile y von x0 bis x1, Katze und Haken bei haken_x; last = 'pfanne' haengt eine Giesspfanne an"""
    b = y * T

    def draw(d, im):
        A = lambda c: c + (255,)
        for off in (4, 22):
            d.rectangle([x0 * T, b + off, (x1 + 1) * T, b + off + 6], fill=A(EISEN), outline=A(INK))
            for q in range(x0 * T + 6, (x1 + 1) * T - 4, 14): d.line([(q, b + off + 1), (q + 7, b + off + 5)], fill=A(GUSS))
        hx = haken_x * T + 16
        d.rectangle([hx - 12, b + 2, hx + 12, b + 30], fill=A(GELB), outline=A(INK)); d.rectangle([hx - 6, b + 10, hx + 6, b + 22], fill=A(GUSS))
        d.line([(hx, b + 30), (hx, b + 58)], fill=A(GUSS), width=2)
        if last == "pfanne":
            d.ellipse([hx - 15, b + 54, hx + 15, b + 78], fill=A(GUSS), outline=A(INK)); d.ellipse([hx - 11, b + 57, hx + 11, b + 73], fill=A((255, 150, 50))); d.ellipse([hx - 6, b + 60, hx + 6, b + 69], fill=A(HEISS))
        else: d.arc([hx - 5, b + 54, hx + 5, b + 66], 0, 220, fill=A(GUSS), width=3)
    room.top(draw)
    if last == "pfanne": room.lamp(haken_x * T + 16, b + 90, 70, 1.0)


# ====================== Fabrikmoebel ======================
def schmelzofen():
    """Schmelzofen: gemauerter Rundofen mit Eisenbaendern, offener Glut oben, Abstich nach vorn mit Rinne"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 14, (x + w) * T - 3, (y + h) * T - 8
        mx, hgt = (a + c) / 2, 26
        room.spot("geraet", mx, (y + h) * T - 2, "schmelzofen")

        def draw(d, im):
            my = (b + e) / 2
            room.shadow(a, my, c, e + 2, 1)
            d.ellipse([a, b, c, e], fill=dark(BACKSTEIN, 0.55), outline=INK)
            d.rectangle([a, my - hgt, c, my], fill=dark(BACKSTEIN, 0.82)); d.line([(a, my - hgt), (a, my)], fill=INK); d.line([(c, my - hgt), (c, my)], fill=INK)
            d.rectangle([a + 3, my - hgt, a + (c - a) * 0.3, my], fill=BACKSTEIN)
            for k in (6, 16): d.arc([a, b - k, c, e - k], 0, 180, fill=GUSS, width=3)
            d.ellipse([a, b - hgt, c, e - hgt], fill=dark(BACKSTEIN, 0.7), outline=INK)
            d.ellipse([a + 6, b - hgt + 5, c - 6, e - hgt - 5], fill=(255, 140, 44), outline=GUSS); d.ellipse([a + 12, b - hgt + 9, c - 12, e - hgt - 9], fill=HEISS)
            d.pieslice([mx - 9, e - 20, mx + 9, e + 2], 180, 360, fill=GUSS, outline=INK); d.rectangle([mx - 9, e - 9, mx + 9, e], fill=GUSS, outline=INK)
            d.pieslice([mx - 6, e - 16, mx + 6, e], 180, 360, fill=GLUT); d.rectangle([mx - 6, e - 8, mx + 6, e - 1], fill=GLUT); d.rectangle([mx - 3, e - 7, mx + 3, e + 6], fill=HEISS)
            d.rectangle([mx - 5, e, mx + 5, e + 7], outline=GUSS)
            glimmen(im, mx, my - hgt, (c - a) * 0.7, a=96, ry=(e - b) * 0.7); glimmen(im, mx, e + 6, 26, col=(255, 150, 50), a=110, ry=18)
        room.add((y + h) * T - 6, draw); room.lamp(mx, (y + h) * T + 6, 96, 1.0)
    return item


def giesspfanne():
    """Giesspfanne auf dem Pfannenwagen, gefuellt"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 4, y * T + 10, (x + w) * T - 4, (y + h) * T - 4; mx = (a + c) / 2
        room.spot("geraet", mx, e, "giesspfanne")

        def draw(d, im):
            room.shadow(a, e - 12, c, e)
            d.rectangle([a, e - 10, c, e - 3], fill=EISEN, outline=INK)
            for q in (a + 5, c - 5): d.ellipse([q - 4, e - 6, q + 4, e + 2], fill=GUSS, outline=INK)
            d.rectangle([a + 4, b + 4, c - 4, e - 10], fill=dark(EISEN, 0.8), outline=INK); d.ellipse([a + 4, e - 16, c - 4, e - 5], fill=dark(EISEN, 0.8), outline=INK)
            d.rectangle([a + 5, b + 5, c - 5, e - 11], fill=dark(EISEN, 0.8))
            d.ellipse([a + 4, b - 3, c - 4, b + 11], fill=EISEN, outline=INK); d.ellipse([a + 7, b - 1, c - 7, b + 9], fill=(255, 150, 50)); d.ellipse([a + 11, b + 1, c - 11, b + 7], fill=HEISS)
            d.rectangle([a + 1, b + 8, a + 4, b + 14], fill=MESSING, outline=INK); d.rectangle([c - 4, b + 8, c - 1, b + 14], fill=MESSING, outline=INK)
            glimmen(im, mx, b + 4, (c - a) * 0.6, a=90, ry=14)
        room.add(e, draw); room.lamp(mx, e + 4, 56, 0.9)
    return item


def kokillen():
    """Kokillen: gusseiserne Formen in einer Reihe, in einigen glueht noch der Block"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 8, (x + w) * T - 2, (y + h) * T - 4
        room.spot("geraet", (a + c) / 2, e, "kokillen")

        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            n = max(1, int((c - a) / 15))
            for i in range(n):
                q = a + i * (c - a) / n
                box(d, q + 1, b + 8, q + (c - a) / n - 1, e, 8, EISEN, GUSS)
                heiss = N.hash2(x * 5 + i, y, 41)
                cc = HEISS if heiss > 0.66 else GLUT if heiss > 0.33 else (120, 60, 44)
                d.rectangle([q + 4, b + 2, q + (c - a) / n - 4, e - 12], fill=cc, outline=INK)
                if heiss > 0.33: glimmen(im, q + (c - a) / n / 2, (b + e) / 2 - 6, 12, a=70)
        room.add(e, draw)
    return item


def giessrinne():
    """Giessrinne im Boden: schmaler Lauf mit fliessendem Eisen (laengs der laengeren Seite)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            if w >= h:
                m = (b + e) / 2; d.rectangle([a, m - 6, c, m + 6], fill=GUSS, outline=INK); d.rectangle([a, m - 3, c, m + 3], fill=GLUT); d.line([(a, m - 1), (c, m - 1)], fill=HEISS, width=2)
                for q in range(int(a) + 16, int(c), 32): glimmen(im, q, m, 20, a=64, ry=12)
            else:
                m = (a + c) / 2; d.rectangle([m - 6, b, m + 6, e], fill=GUSS, outline=INK); d.rectangle([m - 3, b, m + 3, e], fill=GLUT); d.line([(m - 1, b), (m - 1, e)], fill=HEISS, width=2)
                for q in range(int(b) + 16, int(e), 32): glimmen(im, m, q, 20, a=64, ry=12)
        room.add(b + 1, draw)
    return item


def presshammer():
    """Presshammer: zwei gusseiserne Staender, Querhaupt mit Dampfzylinder, Baer ueber dem Amboss, darauf das gluehende Werkstueck.
    Das Stueck steht mit dem Amboss in seiner untersten Feldreihe; Staender und Zylinder ragen darueber auf (Deck-Ebene)."""
    def item(room, x, y, w, h):
        a, c, e = x * T + 2, (x + w) * T - 2, (y + h) * T - 4; mx = (a + c) / 2; top = y * T - 6
        room.spot("geraet", mx, e, "presshammer")

        def draw(d, im):
            room.shadow(a, e - 18, c, e)
            box(d, a, e - 8, c, e, 8, EISEN, GUSS); nieten(d, a, e - 16, c, e - 8, lite(EISEN, 30))
            box(d, mx - 16, e - 14, mx + 16, e - 8, 12, lite(EISEN, 14), EISEN)                       # Amboss
            d.rectangle([mx - 11, e - 32, mx + 11, e - 26], fill=HEISS, outline=GLUT)                # Werkstueck
            glimmen(im, mx, e - 28, 30, a=110, ry=18)
        room.add(e, draw)

        def oben(d, im):
            A = lambda col: col + (255,)
            for q in (a, c - 12):                                                                    # Staender
                d.polygon([(q, e - 12), (q + 12, e - 12), (q + 10, top + 20), (q + 2, top + 20)], fill=A(EISEN), outline=A(INK)); d.line([(q + 4, e - 14), (q + 4, top + 22)], fill=A(lite(EISEN, 30)))
            d.rectangle([a - 2, top + 8, c + 2, top + 24], fill=A(dark(EISEN, 0.86)), outline=A(INK))   # Querhaupt
            for q in range(int(a) + 4, int(c), 9): d.point((q, top + 12), fill=A(MESSING)); d.point((q, top + 20), fill=A(MESSING))
            d.rectangle([mx - 9, top - 14, mx + 9, top + 10], fill=A(PATINA), outline=A(INK)); d.rectangle([mx - 11, top - 16, mx + 11, top - 12], fill=A(MESSING), outline=A(INK))   # Dampfzylinder
            d.rectangle([mx - 3, top + 24, mx + 3, e - 56], fill=A(STAHL), outline=A(INK))           # Kolbenstange
            d.rectangle([mx - 14, e - 58, mx + 14, e - 38], fill=A(GUSS), outline=A(INK)); d.rectangle([mx - 14, e - 42, mx + 14, e - 38], fill=A((120, 60, 40)))     # Baer, unten angeglueht
        room.top(oben); room.lamp(mx, e + 6, 80, 1.0)
    return item


def giessgrube():
    """Giessgrube: offene Grube mit fluessigem Eisen (Boden „glut“ kommt aus der Legende). Hier nur Rand und Schein: dunkle Grubenwand am
    oberen Rand, Gelaender zur begehbaren Seite, Glutschein ueber der Flaeche"""
    def item(room, x, y, w, h):
        ist = lambda a, b: 0 <= b < room.h and 0 <= a < room.w and room.kind[b][a] == "glut"

        def draw(d, im):
            for j in range(h):
                for i in range(w):
                    a, b = (x + i) * T, (y + j) * T
                    if not ist(x + i, y + j - 1):
                        d.rectangle([a, b, a + T - 1, b + 12], fill=(36, 30, 30)); d.rectangle([a, b + 12, a + T - 1, b + 15], fill=(120, 46, 26))
                        d.rectangle([a, b, a + T - 1, b + 2], fill=EISEN)
                        for q in range(a + 2, a + T, 10): d.line([(q, b - 12), (q, b)], fill=GUSS, width=2)
                        d.rectangle([a, b - 14, a + T - 1, b - 12], fill=MESSING, outline=INK); d.line([(a, b - 6), (a + T - 1, b - 6)], fill=GUSS)
                    if not ist(x + i - 1, y + j):
                        d.rectangle([a, b, a + 3, b + T - 1], fill=(36, 30, 30)); d.rectangle([a - 2, b, a, b + T - 1], fill=MESSING, outline=INK)
                    if not ist(x + i + 1, y + j): d.rectangle([a + T - 4, b, a + T - 1, b + T - 1], fill=(60, 34, 30))
            for j in range(0, h, 2):
                for i in range(0, w, 2): glimmen(im, (x + i + 1) * T, (y + j + 1) * T, 54, a=46, ry=40)
        room.add(y * T - 600, draw)
        for i in range(1, w, 3): room.lamp((x + i) * T, (y + h / 2) * T, 110, 1.0)
    return item


def kohle(kind="haufen"):
    """Kohle: haufen (offen) oder bunker (Holzverschlag mit Kohle)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, e, "kohle")

        def draw(d, im):
            room.shadow(a, b + 6, c, e, 1)
            if kind == "bunker": d.rectangle([a, b, c, e], fill=(84, 58, 40), outline=INK); [d.line([(q, b), (q, e)], fill=(60, 40, 28)) for q in range(int(a) + 6, int(c), 8)]
            d.ellipse([a + 2, b + 2, c - 2, e - 1], fill=(26, 26, 30), outline=INK)
            r0 = N.rnd(x * 31 + y * 17)
            for _ in range(int((c - a) * (e - b) / 60)):
                qx, qy = a + 6 + r0.random() * (c - a - 12), b + 5 + r0.random() * (e - b - 10)
                if ((qx - (a + c) / 2) / ((c - a) / 2 - 3)) ** 2 + ((qy - (b + e) / 2) / ((e - b) / 2 - 2)) ** 2 < 1:
                    d.rectangle([qx - 2, qy - 2, qx + 2, qy + 1], fill=(44, 44, 50)); d.point((qx - 1, qy - 2), fill=(96, 98, 108))
        room.add(e, draw)
    return item


def lager(kind="kisten"):
    """Lagergut: kisten (Holzkisten mit Eisenband), faesser, saecke, formsand (Kasten mit Sand und Modell)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, {"kisten": "kisten", "faesser": "faesser", "saecke": "saecke", "formsand": "formkasten"}[kind])

        def draw(d, im):
            for j in range(h):
                for i in range(w):
                    q, v = a + i * T, b + j * T; r0 = N.hash2(x + i, y + j, 51)
                    room.shadow(q + 4, v + 12, q + 28, v + 30)
                    if kind == "kisten":
                        box(d, q + 3, v + 12, q + 29, v + 30, 14, (150, 110, 70), (120, 84, 54)); d.line([(q + 3, v + 5), (q + 29, v + 5)], fill=GUSS); d.line([(q + 16, v - 1), (q + 16, v + 16)], fill=(104, 72, 46))
                        if r0 > 0.5: box(d, q + 8, v + 2, q + 24, v + 12, 10, (164, 124, 82), (128, 92, 60))
                    elif kind == "faesser":
                        for k, (ox, oy) in enumerate(((2, 6), (16, 12)) if r0 > 0.35 else ((9, 10),)):
                            d.rectangle([q + ox, v + oy - 6, q + ox + 13, v + oy + 14], fill=(126, 86, 54), outline=INK); d.ellipse([q + ox, v + oy + 9, q + ox + 13, v + oy + 18], fill=(126, 86, 54), outline=INK)
                            d.rectangle([q + ox + 1, v + oy - 5, q + ox + 12, v + oy + 12], fill=(126, 86, 54))
                            for u in (0, 8): d.line([(q + ox, v + oy + u), (q + ox + 13, v + oy + u)], fill=GUSS, width=2)
                            d.ellipse([q + ox, v + oy - 11, q + ox + 13, v + oy - 2], fill=(150, 106, 68), outline=INK)
                    elif kind == "saecke":
                        for k, (ox, oy) in enumerate(((3, 14), (15, 16), (9, 6))): d.rounded_rectangle([q + ox, v + oy, q + ox + 14, v + oy + 12], 4, fill=[(196, 170, 124), (182, 156, 112), (206, 182, 138)][k], outline=INK); d.line([(q + ox + 4, v + oy + 2), (q + ox + 10, v + oy + 2)], fill=(120, 96, 66))
                    else:
                        box(d, q + 2, v + 10, q + 30, v + 30, 6, (198, 170, 120), (120, 84, 54)); d.rectangle([q + 9, v + 8, q + 23, v + 20], fill=(150, 120, 84), outline=(110, 84, 56)); zahnrad(d, q + 16, v + 14, 5, (120, 92, 62), 8)
        room.add(e - 2, draw)
    return item


def werkbank():
    """Werkbank mit Schraubstock, Werkzeug und einem halbfertigen Zahnrad"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "werkbank")

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 14, c, e, 14, (140, 100, 62), (96, 62, 40)); F._front(d, a, e, c, 14, "dunkelholz")
            d.rectangle([a + 5, b + 3, a + 13, b + 11], fill=EISEN, outline=INK); d.rectangle([a + 7, b + 1, a + 11, b + 4], fill=STAHL)       # Schraubstock
            for i, q in enumerate(range(int(a) + 20, int(c) - 8, 14)):
                if i % 3 == 0: d.line([(q, b + 4), (q + 9, b + 11)], fill=STAHL, width=2); d.rectangle([q + 7, b + 9, q + 11, b + 13], fill=(84, 54, 36))
                elif i % 3 == 1: zahnrad(d, q + 5, b + 8, 5, MESSING, 8)
                else: d.rectangle([q, b + 5, q + 10, b + 8], fill=KUPFER, outline=INK); d.ellipse([q + 8, b + 3, q + 13, b + 10], outline=STAHL)
        room.add(e, draw)
    return item


def gelaender(col=GUSS, lauf=MESSING):
    """Gelaender aus Gusseisen mit Handlauf aus Messing (Feldlauf, sperrt)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            if w >= h:
                yy = b + 22
                for q in range(int(a) + 2, int(c), 10): d.line([(q, yy - 13), (q, yy)], fill=col, width=2)
                d.line([(a, yy - 6), (c, yy - 6)], fill=col); d.line([(a, yy), (c, yy)], fill=col, width=2)
                d.rectangle([a, yy - 15, c, yy - 12], fill=lauf, outline=INK)
            else:
                xx = a + 16
                d.rectangle([xx - 2, b, xx + 1, e], fill=lauf, outline=INK)
                for q in range(int(b) + 2, int(e) + 1, 10): d.rectangle([xx - 3, q - 2, xx + 2, q + 2], fill=col)
        room.add(b + 23 if w >= h else e, draw)
    return item


def saeule():
    """Gusseiserne Hallenstuetze mit Kapitell"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            room.shadow(a + 8, b + 16, a + 24, b + 30, 1)
            d.rectangle([a + 9, b + 22, a + 23, b + 30], fill=GUSS, outline=INK)
            d.rectangle([a + 12, b - 14, a + 20, b + 24], fill=EISEN, outline=INK); d.line([(a + 14, b - 12), (a + 14, b + 22)], fill=lite(EISEN, 34))
            d.rectangle([a + 9, b - 20, a + 23, b - 13], fill=GUSS, outline=INK); d.line([(a + 10, b - 17), (a + 22, b - 17)], fill=MESSING)
        room.add(b + 30, draw)
    return item


def spindreihe(col=(78, 92, 88)):
    """Freistehende Spindreihe der Arbeiter (Tueren nach Sueden), obenauf Helme und Henkelmaenner"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 4, (x + w) * T, (y + h) * T - 2
        for i in range(w): room.spot("spind", (x + i + 0.5) * T, (y + h - 0.5) * T)

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 22, c, e, 22, lite(col, 16), col)
            for q in range(int(a), int(c), 16):
                d.line([(q, e - 22), (q, e)], fill=INK); d.rectangle([q + 4, e - 19, q + 11, e - 16], fill=dark(col, 0.7)); d.point((q + 13, e - 10), fill=MESSING)
            for i, q in enumerate(range(int(a) + 6, int(c) - 8, 19)):
                if i % 2 == 0: d.ellipse([q, b - 5, q + 10, b + 3], fill=(60, 46, 38), outline=INK)                      # stehen auf der Deckflaeche (b bis b + 4)
                else: d.arc([q, b - 9, q + 7, b - 1], 180, 360, fill=INK); d.rectangle([q, b - 5, q + 7, b + 3], fill=STAHL, outline=INK)
        room.add(e, draw)
    return item


def schreibtisch():
    """Schreibtisch des Meisters: Plaene, Stempel, Lampe mit gruenem Schirm, Fernsprecher; Platz dahinter (Norden)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 4, (x + w) * T - 1, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "schreibtisch"); room.spot("personal", (a + c) / 2, b - 4, "meister")

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 13, c, e, 13, (126, 86, 54), (88, 58, 38)); F._front(d, a, e, c, 13, "dunkelholz")
            d.polygon([(a + 5, b + 3), (a + 22, b + 2), (a + 24, b + 11), (a + 6, b + 12)], fill=(206, 222, 232), outline=(120, 150, 170)); d.line([(a + 9, b + 6), (a + 20, b + 8)], fill=(90, 120, 150))
            d.rectangle([c - 12, b + 1, c - 4, b + 5], fill=(40, 120, 84), outline=INK); d.line([(c - 8, b + 5), (c - 8, b + 10)], fill=MESSING, width=2)
            if w > 1: d.rectangle([a + 30, b + 4, a + 39, b + 11], fill=GUSS, outline=INK); d.ellipse([a + 31, b + 1, a + 38, b + 6], outline=MESSING, width=2); d.rectangle([a + 44, b + 5, a + 52, b + 10], fill=(236, 226, 200), outline=INK)
        room.add(e, draw); room.lamp(c - 8, e + 2, 40, 0.6)
    return item


def planschrank():
    """Planschrank mit flachen Schubladen, obenauf Rollen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 4, (x + w) * T - 1, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "planschrank")

        def draw(d, im):
            room.shadow(a, b, c, e); box(d, a, b + 18, c, e, 18, (140, 100, 62), (104, 70, 44))
            for v in range(int(e) - 15, int(e), 5): d.line([(a + 1, v), (c - 1, v)], fill=INK); d.rectangle([(a + c) / 2 - 3, v + 1, (a + c) / 2 + 3, v + 2], fill=MESSING)
            for i, q in enumerate(range(int(a) + 4, int(c) - 8, 9)): d.rectangle([q, b - 10 + i % 2 * 3, q + 5, b + 2 + i % 2 * 3], fill=(226, 232, 236), outline=(120, 150, 170))
        room.add(e, draw)
    return item


def bedienpult():
    """Bedienstand der Bahn: Pult mit Hebeln, Leuchtknoepfen, Messuhren und Notstopp; Platz dahinter (Norden)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "bedienpult"); room.spot("personal", (a + c) / 2, b - 4, "bedienung")

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 16, c, e, 16, EISEN, GUSS); nieten(d, a, e - 16, c, e, lite(EISEN, 30))
            d.rectangle([a + 2, b - 6, c - 2, b + 1], fill=(84, 54, 36), outline=INK)
            for i, q in enumerate(range(int(a) + 6, int(c) - 4, 9)):
                if i % 4 == 0: uhr(d, q + 2, b - 2, 4, zeiger=N.hash2(q, int(b), 13))
                elif i % 4 == 1: d.line([(q + 2, b + 10), (q + 4, b + 2)], fill=STAHL, width=2); d.ellipse([q + 2, b - 1, q + 7, b + 4], fill=(170, 40, 34), outline=INK)
                elif i % 4 == 2: d.ellipse([q, b + 4, q + 5, b + 9], fill=(90, 220, 110), outline=INK)
                else: d.ellipse([q, b + 4, q + 5, b + 9], fill=GELB, outline=INK)
            d.ellipse([c - 11, b + 3, c - 3, b + 11], fill=(220, 40, 34), outline=GELB)
        room.add(e, draw); room.lamp((a + c) / 2, e + 2, 44, 0.6)
    return item


def markierung(kind="einstieg"):
    """Bodenmarke (begehbar): einstieg (gelbe Kante mit Wartefeld je Sitzreihe), feld (nur das Wartefeld), kante (gelbe Sicherheitslinie oben), pfeil, schraffur (gesperrt)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            if kind in ("einstieg", "kante"):
                d.rectangle([a, b, c, b + 3], fill=GELB)
                for q in range(int(a), int(c), 8): d.rectangle([q, b, q + 3, b + 3], fill=GUSS)
            if kind in ("einstieg", "feld"):
                for i in range(w): d.rectangle([a + i * T + 5, b + 12, a + i * T + 26, e - 3], outline=GELB); d.line([(a + i * T + 15, b + 16), (a + i * T + 15, e - 7)], fill=GELB)
            elif kind == "pfeil":                       # drei Winkel nach Sueden
                for v in (b + 5, b + 13, b + 21): d.line([(a + 8, v), ((a + c) / 2, v + 6), (c - 8, v)], fill=GELB, width=3)
            elif kind == "kante_w":
                d.rectangle([a, b, a + 3, e], fill=GELB)
                for q in range(int(b), int(e), 8): d.rectangle([a, q, a + 3, q + 3], fill=GUSS)
            elif kind == "kante_e":
                d.rectangle([c - 4, b, c - 1, e], fill=GELB)
                for q in range(int(b), int(e), 8): d.rectangle([c - 4, q, c - 1, q + 3], fill=GUSS)
            elif kind == "schraffur":
                for q in range(int(a) - int(e - b), int(c), 10): d.line([(max(a, q), b + max(0, a - q)), (min(c, q + (e - b)), b + min(e - b, c - q))], fill=GELB, width=2)
        room.add(b - 400, draw)
    return item


def turbine(patina=True):
    """Dampfturbine mit Generator (liegend, laengs der breiten Seite): Sockel, genietetes Gehaeuse, Kupplung, Generator mit Kupferwicklung,
    Zudampfrohr von oben, Messuhren; laeuft (Drehstriche an der Kupplung, Lampe brennt)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 10, (x + w) * T - 2, (y + h) * T - 4; my = (b + e) / 2
        room.spot("geraet", (a + c) / 2, e, "turbine")

        def draw(d, im):
            geh = PATINA if patina else EISEN
            room.shadow(a, my, c, e + 2)
            box(d, a, e - 4, c, e, 6, EISEN, GUSS)                                                  # Sockel
            g0, g1 = a + 6, a + (c - a) * 0.58                                                       # Turbinengehaeuse
            hh = e - b - 14
            d.rounded_rectangle([g0, b - 6, g1, e - 8], 10, fill=geh, outline=INK)
            d.rounded_rectangle([g0 + 2, b - 4, g1 - 2, b - 6 + hh * 0.45], 8, fill=lite(geh, 30))
            for q in range(int(g0) + 8, int(g1) - 4, 12): d.line([(q, b - 5), (q, e - 9)], fill=dark(geh, 0.62)); d.point((q + 1, b), fill=MESSING); d.point((q + 1, e - 14), fill=MESSING)
            d.rectangle([(g0 + g1) / 2 - 5, b - 22, (g0 + g1) / 2 + 5, b - 4], fill=KUPFER, outline=INK); d.rectangle([(g0 + g1) / 2 - 7, b - 10, (g0 + g1) / 2 + 7, b - 6], fill=dark(KUPFER, 0.7), outline=INK)
            rad(d, (g0 + g1) / 2, b - 16, 5)
            k0 = g1 + 2                                                                            # Kupplung mit Drehstrichen
            d.ellipse([k0, b, k0 + 9, e - 10], fill=STAHL, outline=INK); d.line([(k0 + 3, b + 5), (k0 + 6, b + 11)], fill=(250, 250, 250)); d.line([(k0 + 3, e - 22), (k0 + 6, e - 16)], fill=(250, 250, 250))
            n0, n1 = k0 + 11, c - 4                                                                # Generator
            d.rounded_rectangle([n0, b - 2, n1, e - 8], 6, fill=EISEN, outline=INK)
            for q in range(int(n0) + 4, int(n1) - 2, 5): d.line([(q, b + 1), (q, e - 11)], fill=KUPFER, width=2)
            d.rectangle([n0, my - 12, n1, my - 8], fill=GUSS)
            uhr(d, g0 + 9, e - 12, 5, zeiger=0.7); uhr(d, g0 + 22, e - 12, 5, zeiger=0.45)
            d.ellipse([n1 - 9, b - 9, n1 - 3, b - 3], fill=(120, 240, 140), outline=INK)
        room.add(e, draw); room.lamp(c - 8, e + 4, 44, 0.6)
    return item


# ====================== Gleis ======================
def glatt(pts, schritt=6.0):
    """Punktfolge (Pixel) glaetten (Catmull-Rom) und in gleichen Abstaenden neu setzen -> [(x, y, wert)]; wert = dritter Eintrag, linear"""
    aus = []
    P_ = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(P_) - 2):
        p0, p1, p2, p3 = P_[i - 1], P_[i], P_[i + 1], P_[i + 2]
        n = max(2, int(math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / schritt))
        for k in range(n):
            t = k / n
            f = lambda j: 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3)
            aus.append((f(0), f(1), p1[2] + (p2[2] - p1[2]) * t))
    aus.append(tuple(pts[-1]))
    return aus


def gleis(room, pts, spur=13, schiene=GUSS, traeger=None, schwelle=(84, 60, 42), oben=False, kette=False, hoehe=None, fins=False):
    """Festes Gleis entlang einer Punktfolge [(px, py, hoehe_m)] (Pixel). spur = halber Schienenabstand; traeger = Farbe des Kastentraegers in der
    Mitte (Stahlbahn) statt Schwellen auf Schotter; oben = auf die Deck-Ebene (Strecke ueber Kopf: verdeckt, wer darunter geht); kette = Liftkette;
    fins = Statorfinnen eines Launch-Abschnitts; hoehe = Funktion hoehe_m -> Schattenversatz (Pixel)"""
    L = glatt(pts)

    def seite(off):
        aus = []
        for i, (x, y, _) in enumerate(L):
            x2, y2 = L[min(i + 1, len(L) - 1)][:2]; x1, y1 = L[max(i - 1, 0)][:2]
            n = math.hypot(x2 - x1, y2 - y1) or 1
            aus.append((x - (y2 - y1) / n * off, y + (x2 - x1) / n * off))
        return aus

    def draw(d, im):
        A = (lambda col: col + (255,)) if oben else (lambda col: col)
        for i in range(0, len(L), 2):                                     # Schwellen bzw. Quertraeger
            (xa, ya), (xb, yb) = seite(-spur - 3)[i], seite(spur + 3)[i]
            d.line([(xa, ya), (xb, yb)], fill=A(schwelle if not traeger else dark(traeger, 0.7)), width=3)
        if traeger: d.line([p for p in seite(0)], fill=A(traeger), width=7); d.line([p for p in seite(-2)], fill=A(lite(traeger, 26)), width=1)
        for off in (-spur, spur):
            d.line(seite(off), fill=A((14, 14, 16)), width=6); d.line(seite(off), fill=A(schiene), width=4); d.line(seite(off - 1), fill=A(lite(schiene, 96)), width=1)
        if kette:
            m = seite(0)
            for i in range(0, len(m) - 1, 2): d.line([m[i], m[i + 1]], fill=A(MESSING), width=2)
        if fins:
            m = seite(0)
            for i in range(1, len(m) - 1, 3): d.rectangle([m[i][0] - 2, m[i][1] - 4, m[i][0] + 2, m[i][1] + 4], fill=A(KUPFER), outline=A(INK))

    def schatten(d, im):
        if room.shd is None: return
        for i in range(len(L) - 1):
            v = hoehe(L[i][2])
            room.shd.line([(L[i][0] + v, L[i][1] + v), (L[i + 1][0] + v, L[i + 1][1] + v)], fill=(18, 26, 36, 58), width=2 * spur + 6)
    if oben:
        room.top(draw)
        if hoehe: room.add(-900, schatten)
    else: room.add(-800, draw)
    return L


def stuetze(room, px, py, breit=30, col=(120, 52, 40)):
    """Stuetzenjoch unter einer hohen Strecke: zwei Fuesse links und rechts, Querriegel (Deck-Ebene), rostrot"""
    def fuss(d, im):
        for q in (px - breit, px + breit):
            room.shadow(q - 7, py - 3, q + 7, py + 6); d.rectangle([q - 7, py - 5, q + 7, py + 5], fill=GUSS, outline=INK)
            for u in (-4, 4): d.point((q + u, py - 3), fill=MESSING); d.point((q + u, py + 3), fill=MESSING)
            d.rectangle([q - 3, py - 20, q + 3, py + 1], fill=col, outline=INK)
    room.add(py + 6, fuss)

    def riegel(d, im):
        d.line([(px - breit, py - 18), (px + breit, py - 18)], fill=col + (255,), width=5); d.line([(px - breit, py - 20), (px + breit, py - 20)], fill=lite(col, 40) + (255,))
        d.line([(px - breit, py - 18), (px, py - 34)], fill=col + (255,), width=2); d.line([(px + breit, py - 18), (px, py - 34)], fill=col + (255,), width=2)
    room.top(riegel)
