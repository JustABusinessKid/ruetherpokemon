"""Versteckte Unterkünfte des Parks „Imaginelane“ (Stufe 8), Teil 1: Böden, Wände, Mauerkronen, Türen, Sicherheitstechnik und die Raumklasse.
Aufbau wie tools/ibiza/infurn.py: Möbel fn(room, x, y, w, h), Wanddeko fn(room, d, im, px, py, pw, ph). Der Baukasten des Resorts
(tools/ibiza/) wird nur gelesen und eingehängt: neue Böden stehen in inroom.FLOORS und laufen über _boden (vor inroom._floor), neue
Wandstile stehen in inroom.WALLS; Flächen und Kronen malt _textur als erste Wanddeko jedes Raums (Raum.__init__).
Farben der Welten aus dem Auftrag: Backstein #7A3B2E, Gusseisen #2B2D2F, Messing #B5894A, Kupfer #A65E3A, Patina #5E8C7D, Glut #FF5A1F."""
import math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "ibiza"))
import numpy as np
from PIL import Image, ImageDraw
import inroom as IR, infurn as F, noise as N, pal as P
from inroom import T, dark, lite

INK = P.INK
BACKSTEIN, GUSS, MESSING, KUPFER, PATINA, GLUT = (122, 59, 46), (43, 45, 47), (181, 137, 74), (166, 94, 58), (94, 140, 125), (255, 90, 31)
SAND, SAND2, SAND3, GOLD = (222, 190, 132), (196, 158, 100), (150, 116, 70), (226, 184, 84)
EIS, EIS2, EIS3 = (226, 242, 250), (176, 214, 236), (120, 170, 210)
STAHL, STAHL2 = (150, 158, 166), (92, 100, 110)
GRUEN, SIGNAL = (30, 150, 90), (214, 48, 40)

# ====================== Böden ======================
BODEN = {
    "u-stahl": ((98, 102, 106), (78, 81, 85), (50, 52, 55)),            # genietete Gusseisenplatten
    "u-fels": ((132, 126, 120), (112, 106, 102), (76, 72, 72)),         # gewachsener Fels
    "u-basalt": ((104, 100, 104), (86, 82, 86), (56, 54, 58)),          # dunkler Fels unter der Fabrikstadt
    "u-grotte": ((124, 130, 118), (102, 110, 98), (68, 76, 66)),        # feuchter Fels mit Algenschimmer (Wasserfallgrotte)
    "u-sandstein": ((230, 200, 144), (216, 184, 126), (170, 136, 86)),  # Sandsteinplatten
    "u-erde": ((146, 108, 72), (126, 92, 60), (86, 60, 40)),            # gestampfte Erde mit Wurzeladern
    "u-moos": ((126, 172, 86), (98, 148, 72), (64, 110, 56)),
    "u-eis": ((218, 236, 248), (184, 214, 236), (122, 170, 210)),
    "u-beton": ((178, 178, 174), (164, 164, 160), (130, 130, 128)),     # Rohbeton der Servicegänge
    "u-kai": ((176, 170, 158), (154, 148, 138), (106, 102, 96)),        # Quader der Kaimauer
    "u-holz": ((152, 108, 68), (134, 94, 58), (92, 62, 38)),            # dunkle Schiffsplanken
    "u-steg": ((200, 160, 108), (180, 142, 94), (128, 98, 62)),         # helle Bohlen des Baumhauses
    "u-wasser": ((70, 160, 178), (32, 108, 140), (16, 68, 104)),        # Blick ins Hafenbecken
    "u-kanal": ((60, 110, 104), (36, 74, 76), (20, 48, 54)),            # stehendes Kanalwasser
    "u-kronen": (P.V1, P.V2, P.V4),                                     # Kronendach von oben
    "u-schacht": ((60, 66, 84), (36, 40, 54), (18, 20, 30)),            # Schacht der Wildwasserbahn
    "u-becken": ((178, 236, 230), (112, 204, 204), (62, 152, 164)),     # Becken am Fuß der Wasserwand
}
SZENE = {"u-wasser", "u-kanal", "u-kronen", "u-schacht", "u-becken"}   # nicht begehbar
IR.FLOORS.update(BODEN)
IR.SCENERY |= SZENE
_floor_alt = IR._floor


def _boden(rgb, m, kind, X, Y):
    if kind not in BODEN: return _floor_alt(rgb, m, kind, X, Y)
    c0, c1, c2 = BODEN[kind]; h1 = N.hash2(X, Y, 811)
    rgb[m] = c1
    if kind == "u-stahl":
        rgb[m & (N.hash2(X // 32, Y // 32, 812) > 0.6)] = c0
        rgb[m & (((X + Y) % 8 == 0) & ((X - Y) % 16 < 3))] = lite(c1, 12)
        rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = c2
        rgb[m & ((X % 32) % 24 == 4) & ((Y % 32) % 24 == 4)] = lite(c0, 34)            # Nieten in den Plattenecken
    elif kind in ("u-fels", "u-basalt", "u-grotte"):           # glatt getretener Fels: weiche Flecken, kurze Risse, je Art an anderer Stelle
        X = X + {"u-fels": 0, "u-basalt": 900, "u-grotte": 1700}[kind]
        v = N.fbm(X, Y, 54, 813, 3)
        rgb[m & (v > 0.56)] = c0; rgb[m & (v < 0.43)] = dark(c1, 0.92)
        rgb[m & (np.abs(N.fbm(X, Y, 70, 814, 2) - 0.5) < 0.006) & (N.fbm(X, Y, 30, 853, 2) > 0.54)] = c2
        rgb[m & (h1 < 0.02)] = c2; rgb[m & (h1 > 0.985)] = lite(c0, 14)
    elif kind in ("u-sandstein", "u-kai"):
        row = Y // 16; xo = X + (row % 2) * 16
        rgb[m & (N.hash2(xo // 32, row, 814) > 0.58)] = c0
        rgb[m & (N.hash2(xo // 32, row, 815) > 0.9)] = dark(c1, 0.92)
        rgb[m & ((Y % 16 == 0) | (xo % 32 == 0))] = c2
        rgb[m & (h1 < 0.02)] = c2
    elif kind == "u-erde":
        v = N.fbm(X, Y, 38, 816, 2)
        rgb[m & (v > 0.58)] = c0; rgb[m & (v < 0.4)] = dark(c1, 0.9)
        rgb[m & (np.abs(N.fbm(X, Y, 30, 817, 2) - 0.5) < 0.012) & (N.fbm(X, Y, 40, 853, 2) > 0.5)] = c2              # Wurzeladern
        rgb[m & (h1 < 0.025)] = (150, 146, 138)                                    # Steinchen
    elif kind == "u-moos":
        v = N.fbm(X, Y, 26, 818, 2)
        rgb[m & (v > 0.56)] = c0; rgb[m & (v < 0.42)] = c2
        rgb[m & (h1 < 0.05)] = lite(c0, 26); rgb[m & (N.hash2(X // 2, Y // 2, 819) < 0.012)] = (240, 232, 150)
    elif kind == "u-eis":                          # blankes Eis mit Schneeflecken, feine Risse
        v = N.fbm(X, Y, 50, 821, 3)
        rgb[m & (v > 0.56)] = c0; rgb[m & (v < 0.42)] = (160, 198, 228)
        rgb[m & (np.abs(N.fbm(X, Y, 64, 820, 2) - 0.5) < 0.006) & (N.fbm(X, Y, 30, 853, 2) > 0.52)] = c2
        rgb[m & (((X + Y * 2) % 67 < 2) & (v > 0.5))] = (255, 255, 255)
        rgb[m & (h1 < 0.012)] = (255, 255, 255)
    elif kind == "u-beton":
        rgb[m & (N.fbm(X, Y, 50, 822, 2) > 0.6)] = c0
        rgb[m & ((X % 96 == 0) | (Y % 96 == 0))] = c2
        rgb[m & (h1 < 0.02)] = c2
    elif kind in ("u-holz", "u-steg"):
        rgb[m & (N.hash2((X + (Y // 10) * 41) // 64, Y // 10, 823) > 0.5)] = c0
        rgb[m & (Y % 10 == 0)] = c2
        rgb[m & ((X + (Y // 10) * 41) % 64 == 0)] = c2
        rgb[m & ((X + (Y // 10) * 41) % 64 == 4) & (Y % 10 == 5)] = dark(c2, 0.8)       # Nägel
    elif kind in ("u-wasser", "u-kanal", "u-becken"):
        v = N.fbm(X, Y, 46, 824, 2); v2 = N.fbm(X + 300, Y, 46, 825, 2)
        rgb[m & (v > 0.58)] = c2
        rgb[m & ((np.abs(v - 0.5) < 0.014) | (np.abs(v2 - 0.5) < 0.012))] = c0
        if kind == "u-becken": rgb[m & (N.hash2(X // 2, Y // 2, 826) < 0.08)] = (250, 255, 255)   # Gischt
    elif kind == "u-kronen":                       # Kronendach: runde Kronen, Licht von links oben, dunkle Lücken
        d1, d2, ox, oy, idv = N.cells(X, Y, 34, 827)
        rgb[m] = P.V2
        rgb[m & ((ox + oy) < -7)] = P.V1; rgb[m & ((ox + oy) > 9)] = P.V3
        rgb[m & (d1 > 15) & (d2 - d1 < 5)] = P.V4
        hsh = N.hash2(X // 2, Y // 2, 828)
        rgb[m & (hsh < 0.07) & ((ox + oy) < 4)] = P.V0; rgb[m & (hsh > 0.93)] = P.V3
    elif kind == "u-schacht":
        rgb[m & (N.hash2(X // 16, Y // 8, 829) > 0.7)] = c0
        rgb[m & ((Y % 8 == 0) | ((X + (Y // 8) * 8) % 16 == 0))] = c2                    # Mauerwerk des Schachts
        rgb[m & (N.hash2(X, Y // 5, 830) < 0.02)] = (150, 200, 226)                      # Tropfen


IR._floor = _boden

# ====================== Wandstile ======================
IR.WALLS.update({
    "u-backstein": (BACKSTEIN, (58, 60, 64), (30, 32, 34), "brick"),       # Backstein über genietetem Gusseisensockel
    "u-ziegel": ((150, 86, 62), None, (92, 50, 38), "brick"),              # Gewölbeziegel der Hafenstadt
    "u-fels": ((116, 110, 106), None, (64, 60, 60), None),
    "u-basalt": ((88, 84, 88), None, (46, 44, 48), None),
    "u-sandstein": (SAND, None, SAND3, "stone"),
    "u-quader": ((156, 152, 144), None, (94, 90, 86), "stone"),            # Quadermauerwerk der Kanäle
    "u-erde": ((128, 94, 62), None, (76, 52, 34), None),
    "u-rinde": ((108, 78, 50), None, (60, 40, 26), None),
    "u-eis": ((208, 232, 246), None, (132, 180, 216), None),
    "u-planke": ((156, 110, 68), None, (92, 62, 38), None),                # Schiffswand
    "u-metall": ((164, 172, 180), None, (88, 96, 106), None),
    "u-beton": ((166, 166, 162), None, (110, 110, 108), None),
    "u-traeger": ((78, 86, 94), None, (38, 42, 46), None),                 # Stahlpylon des Schwebers
    "u-bambus": ((206, 170, 100), None, (140, 110, 60), "slat"),           # Bambuswand des Baumhauses
    "u-glas": ((132, 196, 222), None, (226, 238, 244), None),              # Glaswand von oben
})
IR.OUTDOOR = tuple(IR.OUTDOOR) + ("u-glas",)


def _natur(c0, c1, c2, seed, strata=False):
    def fn(rgb, m, X, Y, v):
        d1, d2, ox, oy, idv = N.cells(X, Y, 15, seed)
        rgb[m] = c1
        rgb[m & (idv > 0.6)] = c0; rgb[m & (idv < 0.22)] = dark(c1, 0.86)
        rgb[m & (d2 - d1 < 1.2)] = c2
        if strata: rgb[m & (np.abs(N.fbm(X, Y * 3, 40, seed + 1, 2) - 0.5) < 0.02)] = dark(c1, 0.8)
        rgb[m & (v < 5)] = dark(c1, 0.7); rgb[m & (v >= 59)] = c2
    return fn


def _erde(rgb, m, X, Y, v):
    c0, c1, c2 = (148, 110, 74), (128, 94, 62), (76, 52, 34)
    s = N.fbm(X, Y * 3, 44, 841, 2)
    rgb[m] = c1; rgb[m & (s > 0.56)] = c0; rgb[m & (s < 0.42)] = dark(c1, 0.86)
    rgb[m & (N.hash2(X // 3, Y // 3, 842) < 0.03)] = (160, 154, 144)
    w = N.fbm(X * 3, Y, 36, 843, 2)
    rgb[m & (np.abs(w - 0.5) < 0.016)] = (176, 134, 86); rgb[m & (np.abs(w - 0.46) < 0.006)] = (96, 66, 42)       # feine Wurzeln
    rgb[m & (v < 5)] = dark(c1, 0.7); rgb[m & (v >= 59)] = c2


def _rinde(rgb, m, X, Y, v):
    c0, c1, c2 = (132, 98, 64), (108, 78, 50), (60, 40, 26)
    w = N.fbm(X * 2.4, Y * 0.5, 22, 844, 2)
    rgb[m] = c1; rgb[m & (w > 0.56)] = c0; rgb[m & (w < 0.42)] = c2
    rgb[m & (N.hash2(X // 2, Y // 6, 845) < 0.05)] = c2
    rgb[m & (v >= 59)] = c2


def _eis(rgb, m, X, Y, v):
    d1, d2, ox, oy, idv = N.cells(X, Y, 18, 846)
    rgb[m] = (208, 232, 246)
    rgb[m & (idv > 0.62)] = (240, 250, 255); rgb[m & (idv < 0.28)] = (168, 208, 234)
    rgb[m & (d2 - d1 < 1.1)] = (132, 180, 216)
    rgb[m & ((X + Y // 2) % 29 < 2) & (idv > 0.3)] = (255, 255, 255)
    rgb[m & (v < 4)] = (150, 192, 222); rgb[m & (v >= 58)] = (120, 170, 210)


def _planke(rgb, m, X, Y, v):
    c0, c1, c2 = (176, 128, 82), (156, 110, 68), (92, 62, 38)
    row = v // 11
    rgb[m] = c1; rgb[m & (N.hash2((X + row * 37) // 70, row, 847) > 0.5)] = c0
    rgb[m & (v % 11 == 0)] = c2; rgb[m & ((X + row * 37) % 70 == 0)] = c2
    rgb[m & ((X + row * 37) % 70 == 5) & (v % 11 == 5)] = MESSING
    rgb[m & (v >= 58)] = dark(c2, 0.8); rgb[m & (v < 4)] = dark(c1, 0.75)


def _metall(rgb, m, X, Y, v):
    c0, c1, c2 = (184, 192, 200), (164, 172, 180), (88, 96, 106)
    rgb[m] = c1; rgb[m & (N.hash2(X // 32, v // 32, 848) > 0.6)] = c0
    rgb[m & ((X % 32 == 0) | (v == 31))] = c2
    rgb[m & (X % 32 % 26 == 3) & (v % 32 % 26 == 3)] = lite(c0, 30)
    rgb[m & (v >= 36) & (v < 40)] = (60, 120, 176)                     # blauer Stationsstreifen
    rgb[m & (v >= 52) & (N.hash2(X // 2, v // 2, 849) < 0.3)] = (236, 246, 252)       # Reif am Sockel
    rgb[m & (v < 4)] = dark(c1, 0.75); rgb[m & (v >= 60)] = c2


def _beton(rgb, m, X, Y, v):
    c1 = (166, 166, 162)
    rgb[m] = c1; rgb[m & (N.fbm(X, Y, 40, 850, 2) > 0.6)] = lite(c1, 10)
    rgb[m & (X % 64 == 0)] = dark(c1, 0.86)
    rgb[m & (X % 64 == 32) & ((v == 14) | (v == 44))] = dark(c1, 0.6)            # Ankerlöcher der Schalung
    rgb[m & (v < 4)] = dark(c1, 0.75); rgb[m & (v >= 59)] = (110, 110, 108)


def _traeger(rgb, m, X, Y, v):
    c1 = (78, 86, 94)
    rgb[m] = c1
    k = (X + v) % 32; k2 = (X - v) % 32
    rgb[m & ((k < 3) | (k2 < 3))] = lite(c1, 30)                       # Fachwerk-Diagonalen
    rgb[m & ((X % 32 < 3) | (v < 4) | (v >= 60) | ((v >= 30) & (v < 33)))] = dark(c1, 0.6)
    rgb[m & (X % 32 == 6) & (v % 8 == 4)] = lite(c1, 60)


def _backstein(rgb, m, X, Y, v):          # der Baukasten hat Backstein und Sockel schon gemalt: Nieten und Messingleiste dazu
    rgb[m & (v >= 46) & (X % 10 == 5) & (v % 8 == 2)] = (120, 124, 130)
    rgb[m & ((v == 40) | (v == 41))] = MESSING


FLAECHE = {"u-fels": _natur((136, 130, 124), (116, 110, 106), (64, 60, 60), 831, True), "u-basalt": _natur((106, 102, 106), (88, 84, 88), (46, 44, 48), 833),
           "u-erde": _erde, "u-rinde": _rinde, "u-eis": _eis, "u-planke": _planke, "u-metall": _metall, "u-beton": _beton, "u-traeger": _traeger, "u-backstein": _backstein}
# Mauerkrone je Raum: (Fläche, helle Kante, gefleckt)
KRONE = {"fels": ((66, 62, 62), (108, 102, 98), True), "basalt": ((46, 44, 48), (86, 82, 86), True), "erde": ((70, 49, 33), (120, 88, 58), True),
         "eis": ((112, 156, 196), (226, 240, 250), True), "backstein": ((72, 37, 31), (130, 72, 58), False), "ziegel": ((96, 52, 40), (152, 92, 70), False),
         "sandstein": ((140, 110, 70), (200, 166, 112), False), "holz": ((78, 54, 34), (134, 98, 62), False), "beton": ((106, 106, 104), (152, 152, 148), False)}


def _textur(room, d, im, px, py, pw, ph):
    """Erste Wanddeko jedes Raums: malt die Wandflächen der eigenen Stile und alle Mauerkronen neu (auch über die Türrahmen des Baukastens;
    die Türen malen danach zugang() und fluchttuer())."""
    a = np.asarray(im).copy(); rgb = a[..., :3]; H, W = rgb.shape[:2]
    Y, X = np.mgrid[0:H, 0:W]; tx, ty = X // T, Y // T
    wall = (np.array(room.kind, dtype=object) == "wall")[ty, tx]
    fr = np.array([[room.facerow(x, y) for x in range(room.w)] for y in range(room.h)])[ty, tx]
    st = np.array(room.wstyle, dtype=object)[ty, tx]
    v = (Y % T) + np.where(fr == 1, T, 0)
    v = np.where((fr == 1) & ~(np.roll(fr, T, axis=0) == 2), (Y % T) * 2, v)
    for name, fn in FLAECHE.items():
        m = (fr > 0) & (st == name)
        if m.any(): fn(rgb, m, X, Y, v)
    frei = np.zeros(wall.shape, bool)
    for name in IR.OUTDOOR: frei |= st == name
    cap = wall & (fr == 0) & ~frei
    c, e, fleck = KRONE[room.krone]
    rgb[cap] = c
    if fleck:
        v_ = N.fbm(X, Y, 46, 851, 3)
        rgb[cap & (v_ > 0.57)] = lite(c, 9); rgb[cap & (v_ < 0.42)] = dark(c, 0.88); rgb[cap & (N.hash2(X, Y, 852) < 0.02)] = dark(c, 0.74)
    for ax, sh, kante in ((0, 1, Y % T == 0), (0, -1, Y % T == T - 1), (1, 1, X % T == 0), (1, -1, X % T == T - 1)):
        rgb[cap & ~np.roll(wall, sh, axis=ax) & kante] = e
    im.paste(Image.fromarray(a, "RGBA"))
    for y in range(room.h):            # Glaswände von oben: schmales Band mit Sprossen, dahinter der Blick
        for x in range(room.w):
            if room.kind[y][x] != "wall" or room.wstyle[y][x] != "u-glas" or room.facerow(x, y): continue
            hinten = BODEN[room.glas][1]
            ob = lambda a_, b_: 0 <= a_ < room.w and 0 <= b_ < room.h and room.kind[b_][a_] == "wall" and room.wstyle[b_][a_] == "u-glas"
            d.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], fill=hinten)
            if ob(x, y - 1) or ob(x, y + 1) or not (ob(x - 1, y) or ob(x + 1, y)):
                d.rectangle([x * T + 12, y * T, x * T + 19, y * T + T - 1], fill=(150, 208, 232), outline=(226, 238, 244)); d.line([(x * T + 14, y * T), (x * T + 14, y * T + T - 1)], fill=(255, 255, 255))
                d.rectangle([x * T + 10, y * T, x * T + 21, y * T + 2], fill=MESSING)
            else:
                d.rectangle([x * T, y * T + 12, x * T + T - 1, y * T + 19], fill=(150, 208, 232), outline=(226, 238, 244)); d.line([(x * T, y * T + 14), (x * T + T - 1, y * T + 14)], fill=(255, 255, 255))
                d.rectangle([x * T, y * T + 10, x * T + 2, y * T + 21], fill=MESSING)


# ====================== Türen ======================
def _schild(d, m, y):
    """Rettungszeichen ohne Schrift: grünes Feld, laufende Figur, Pfeil"""
    d.rectangle([m - 11, y, m + 11, y + 9], fill=GRUEN, outline=INK)
    d.rectangle([m - 7, y + 2, m - 5, y + 3], fill=(255, 255, 255)); d.line([(m - 6, y + 4), (m - 6, y + 6)], fill=(255, 255, 255)); d.line([(m - 8, y + 7), (m - 6, y + 5), (m - 4, y + 7)], fill=(255, 255, 255))
    d.line([(m, y + 5), (m + 7, y + 5)], fill=(255, 255, 255)); d.line([(m + 5, y + 3), (m + 7, y + 5), (m + 5, y + 7)], fill=(255, 255, 255))


def fluchttuer(art="stahl"):
    """Tür zum Servicegang in einer Nordwand (zwei Reihen hoch, steht auf dem Zeichen über dem Türfeld). Immer mit Panikstange und
    beleuchtetem Rettungszeichen: von innen ohne Schlüssel. art: stahl | schott (Schiff) | stein (Scheintür) | kalt (Kühlraumtür) | holz."""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px + 3, px + pw - 3, py + ph - 4; b = py + 17; m = (a + c) / 2
        col = {"stahl": (126, 146, 134), "schott": (96, 110, 118), "stein": SAND2, "kalt": (214, 222, 228), "holz": (150, 104, 62)}[art]
        d.rectangle([a - 2, b - 3, c + 2, e], fill=dark(col, 0.55), outline=INK); d.rectangle([a, b, c, e], fill=col, outline=INK)
        if art == "schott":
            d.rounded_rectangle([a + 2, b + 2, c - 2, e - 2], 7, outline=dark(col, 0.6), width=2)
            d.ellipse([m - 6, b + 10, m + 6, b + 22], outline=MESSING, width=2); d.line([(m - 6, b + 16), (m + 6, b + 16)], fill=MESSING); d.line([(m, b + 10), (m, b + 22)], fill=MESSING)
            for q in (a + 3, c - 4):
                for v in (b + 4, e - 5): d.point((q, v), fill=lite(col, 60))
        elif art == "stein":
            for k in range(3): d.rectangle([a + 2 + k * 3, b + 2 + k * 4, c - 2 - k * 3, e], outline=SAND3)
            d.rectangle([m - 3, b + 16, m + 3, e], fill=dark(col, 0.72))
        elif art == "kalt":
            d.rectangle([a + 3, b + 3, c - 3, e - 3], outline=(150, 162, 172)); d.rectangle([c - 9, b + 12, c - 5, b + 28], fill=STAHL2, outline=INK)
            for q in range(int(a) + 2, int(c) - 1, 3): d.point((q, e - 2), fill=(250, 252, 255))
        elif art == "holz":
            for q in range(int(a) + 5, int(c), 6): d.line([(q, b + 1), (q, e - 1)], fill=dark(col, 0.75))
            d.rectangle([a + 1, b + 8, c - 1, b + 10], fill=GUSS); d.rectangle([a + 1, e - 12, c - 1, e - 10], fill=GUSS)
        else:
            d.rectangle([a + 3, b + 3, c - 3, b + 14], outline=dark(col, 0.7)); d.rectangle([a + 3, b + 20, c - 3, e - 3], outline=dark(col, 0.7))
        d.rectangle([a + 2, b + 24, c - 2, b + 27], fill=SIGNAL, outline=INK)                    # Panikstange
        _schild(d, m, py + 4)
        room.lamp(m, py + ph + 10, 44, 0.6)
    return deco


def fluchttuer_seite(art="stahl"):
    """Tür zum Servicegang in der West- oder Ostwand, von oben gesehen: Laibung mit Stahlschwelle, dahinter das Dunkel des Gangs, grüne
    Bodenmarkierung mit Pfeil, das aufgeschlagene Türblatt mit Panikstange an der Nordlaibung."""
    def deco(room, d, im, px, py, pw, ph):
        col = {"stahl": (126, 146, 134), "schott": (96, 110, 118), "kalt": (214, 222, 228), "holz": (150, 104, 62), "stein": SAND2}[art]
        links = px == 0; s = 1 if links else -1; aussen = px if links else px + T - 1          # aussen = Kante zum Gang
        d.rectangle([px, py - 5, px + T - 1, py + T + 4], fill=dark(col, 0.5), outline=INK)
        d.rectangle([px, py, px + T - 1, py + T - 1], fill=(26, 28, 32))
        innen = [aussen + s * 9, aussen + s * (T - 1)]
        d.rectangle([min(innen), py, max(innen), py + T - 1], fill=GRUEN, outline=INK)
        mx = (innen[0] + innen[1]) / 2
        d.line([(mx + s * 7, py + 16), (mx - s * 6, py + 16)], fill=(255, 255, 255), width=3); d.polygon([(mx - s * 9, py + 16), (mx - s * 2, py + 9), (mx - s * 2, py + 23)], fill=(255, 255, 255))
        d.rectangle([aussen + s * 7 - 1, py, aussen + s * 7 + 1, py + T - 1], fill=(200, 204, 210))                    # Schwelle
        d.rectangle([px + 1, py - 5, px + T - 2, py - 1], fill=col, outline=INK); d.rectangle([px + 7, py - 4, px + T - 8, py - 2], fill=SIGNAL)
        room.lamp(px + (T + 12 if links else -12), py + 16, 40, 0.6)
    return deco


def zugang(art="lager"):
    """Der versteckte Zugang von innen: malt das Ausgangsfeld in der Südwand (über den Türrahmen des Baukastens)."""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px, py, px + T - 1, py + T - 1; m = px + T / 2
        holz, holz2 = (150, 104, 62), (104, 72, 46)
        if art in ("spalt", "wurzel", "eisluke"):      # statt des Holzsturzes des Baukastens: Felsbrocken, Wurzelbogen, Stahlklappe
            col = {"spalt": (92, 88, 86), "wurzel": (120, 86, 54), "eisluke": STAHL}[art]
            if art == "eisluke": d.rectangle([a - 2, b - 14, c + 2, b - 3], fill=col, outline=INK); d.line([(a + 2, b - 9), (c - 2, b - 9)], fill=(226, 232, 238))
            else:
                for k, (q, r_) in enumerate(((a + 1, 7), (a + 11, 8), (m + 5, 7), (c - 3, 8))): d.ellipse([q - r_, b - 9 - r_ * 0.7, q + r_, b - 9 + r_ * 0.7], fill=lite(col, 10) if k % 2 else col, outline=dark(col, 0.6))
        if art in ("spalt", "wurzel"):                 # Öffnung im Gewachsenen: kein Rahmen
            d.polygon([(a + 4, e), (a + 9, b + 12), (a + 7, b + 2), (m, b - 8), (c - 6, b + 4), (c - 9, b + 14), (c - 3, e)], fill=(16, 14, 16))
            if art == "wurzel":
                for q, w_ in ((a + 2, 5), (c - 5, 4)): d.line([(q, e), (q + 3, b + 6), (m, b - 10)], fill=(120, 86, 54), width=w_)
                d.line([(a + 6, e), (a + 10, b + 8), (m + 2, b - 6)], fill=(160, 120, 78), width=2)
            else:
                d.line([(a + 9, b + 12), (a + 12, b + 22), (a + 10, e)], fill=(90, 86, 84)); d.line([(c - 9, b + 14), (c - 12, b + 24)], fill=(90, 86, 84))
            return
        if art == "luke":                              # offene Bodenluke mit Leiter
            d.rectangle([a - 4, b - 2, c + 4, e], fill=holz2, outline=INK); d.rectangle([a, b + 2, c, e], fill=(14, 20, 16))
            for q in (a + 8, c - 8): d.line([(q, b - 12), (q, e)], fill=(196, 160, 104), width=3)
            for v in range(int(b) - 6, int(e), 7): d.line([(a + 8, v), (c - 8, v)], fill=(170, 134, 84), width=2)
            return
        if art == "eisluke":
            d.rectangle([a - 4, b - 2, c + 4, e], fill=STAHL2, outline=INK); d.rectangle([a, b + 2, c, e], fill=(20, 30, 44))
            for q in (a + 8, c - 8): d.line([(q, b - 12), (q, e)], fill=STAHL, width=3)
            for v in range(int(b) - 6, int(e), 7): d.line([(a + 8, v), (c - 8, v)], fill=(200, 208, 216), width=2)
            for q in range(int(a) - 3, int(c) + 4, 3): d.point((q, b - 2 + (q % 2)), fill=(250, 252, 255))
            return
        rahmen = {"wartung": GUSS, "bau": (150, 150, 146), "stein": SAND3, "schrank": GUSS}.get(art, holz2)
        d.rectangle([a - 6, b - 2, c + 6, e + 1], fill=rahmen, outline=INK)
        if art == "wartung":                           # Stahltür mit Warnstreifen und Handrad
            d.rectangle([a, b + 2, c, e], fill=(112, 118, 124), outline=INK)
            d.rectangle([a, e - 6, c, e], fill=(240, 200, 60), outline=INK)
            for q in range(int(a) + 2, int(c) - 3, 8): d.line([(q, e - 1), (q + 4, e - 5)], fill=INK, width=2)
            d.ellipse([m - 6, b + 6, m + 6, b + 18], outline=MESSING, width=2); d.line([(m - 6, b + 12), (m + 6, b + 12)], fill=MESSING); d.line([(m, b + 6), (m, b + 18)], fill=MESSING)
        elif art == "stein":                           # Steinplatte, steht einen Spalt offen
            d.rectangle([a, b + 2, c, e], fill=SAND2, outline=INK); d.rectangle([a, b + 2, a + 3, e], fill=(20, 16, 12))
            d.ellipse([m - 7, b + 8, m + 7, b + 18], outline=SAND3, width=2); d.ellipse([m - 2, b + 11, m + 2, b + 15], fill=SAND3)
            d.line([(m - 10, b + 22), (m + 10, b + 22)], fill=SAND3); d.line([(m - 6, b + 26), (m + 6, b + 26)], fill=SAND3)
        elif art == "schrank":                         # Rückseite des drehbaren Werkzeugschranks: Lochwand mit Werkzeug, Drehzapfen
            d.rectangle([a, b + 2, c, e], fill=(84, 104, 116), outline=INK)
            for q in range(int(a) + 4, int(c), 4):
                for v in range(int(b) + 5, int(e), 4): d.point((q, v), fill=(54, 70, 80))
            d.line([(a + 6, b + 8), (a + 6, b + 24)], fill=(200, 204, 210), width=2); d.ellipse([a + 3, b + 5, a + 9, b + 11], outline=(200, 204, 210))
            d.line([(m + 2, b + 8), (m + 2, b + 24)], fill=(150, 104, 62), width=2); d.rectangle([m - 2, b + 6, m + 6, b + 10], fill=(60, 62, 70))
            d.line([(c - 6, b + 7), (c - 6, b + 20)], fill=SIGNAL, width=2)
            d.ellipse([m - 3, e - 4, m + 3, e + 2], fill=MESSING, outline=INK)
        elif art == "regal":                           # Rückseite des Regals aus dem Shop: Bretter, Krüge, Scharnier
            d.rectangle([a, b + 2, c, e], fill=(132, 92, 56), outline=INK)
            for v in (b + 12, b + 22): d.line([(a + 1, v), (c - 1, v)], fill=(84, 56, 34), width=2)
            for i, q in enumerate(range(int(a) + 4, int(c) - 4, 7)):
                d.ellipse([q, b + 5 + (i % 2) * 10, q + 5, b + 11 + (i % 2) * 10], fill=[SAND, (60, 110, 150), GOLD, (150, 70, 50)][i % 4], outline=INK)
            for v in (b + 6, e - 6): d.rectangle([c - 3, v - 2, c, v + 2], fill=MESSING)
        elif art == "bau":                             # Bautür aus Schalplatte mit Absperrband
            d.rectangle([a, b + 2, c, e], fill=(206, 176, 124), outline=INK)
            for q in range(int(a) + 3, int(c), 5): d.point((q, b + 6 + (q * 7) % 20), fill=(160, 130, 86))
            for k in range(0, 34, 6):
                d.line([(a + k, b + 4), (a + k + 3, b + 7)], fill=SIGNAL, width=2); d.line([(c - k, b + 4), (c - k - 3, b + 7)], fill=(250, 250, 250), width=1)
            d.line([(a, b + 4), (c, e - 2)], fill=SIGNAL, width=2); d.line([(c, b + 4), (a, e - 2)], fill=(250, 250, 250), width=2)
        else:                                          # „lager“: Brettertür mit Eisenbändern, wie ein Lagerraum
            d.rectangle([a, b + 2, c, e], fill=holz, outline=INK)
            for q in range(int(a) + 6, int(c), 6): d.line([(q, b + 3), (q, e - 1)], fill=holz2)
            for v in (b + 9, e - 8): d.rectangle([a + 1, v, c - 1, v + 2], fill=GUSS)
            d.rectangle([c - 8, b + 14, c - 4, b + 19], fill=MESSING, outline=INK)
        d.rectangle([a - 2, b - 14, c + 2, b - 3], fill=dark(rahmen, 0.8) if art != "lager" else (150, 104, 62), outline=INK)
    return deco


# ====================== Sicherheitstechnik (in jeder Unterkunft sichtbar) ======================
def notruf():
    """Notruf: rote Sprechstelle mit Hörer und blauem Licht"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; b = py + ph - 44 if ph > T else py + 2
        d.rectangle([m - 8, b, m + 8, b + 24], fill=SIGNAL, outline=INK); d.rectangle([m - 5, b + 3, m + 5, b + 9], fill=(250, 250, 250), outline=INK)
        d.arc([m - 4, b + 12, m + 4, b + 22], 200, 340, fill=(250, 250, 250), width=2); d.ellipse([m - 5, b + 16, m - 2, b + 20], fill=(250, 250, 250)); d.ellipse([m + 2, b + 16, m + 5, b + 20], fill=(250, 250, 250))
        d.ellipse([m - 3, b - 6, m + 3, b], fill=(70, 150, 250), outline=INK)
    return deco


def notlicht():
    """Notlicht: weiße Leuchte mit zwei Strahlern, eigener Akku (grüne Anzeige)"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; b = py + ph - 50 if ph > T else py + 1
        d.rectangle([m - 10, b + 6, m + 10, b + 16], fill=(240, 240, 236), outline=INK); d.point((m + 7, b + 13), fill=(60, 220, 120)); d.point((m + 7, b + 9), fill=SIGNAL)
        for k in (-7, 7): d.ellipse([m + k - 5, b - 2, m + k + 5, b + 8], fill=(255, 252, 226), outline=INK); d.ellipse([m + k - 2, b + 1, m + k + 2, b + 5], fill=(255, 255, 255))
        room.lamp(m, py + ph + 12, 56, 0.7)
    return deco


def frischluft():
    """Frischluft: Lüftungsgitter mit Ventilator, darunter das Bedienfeld"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; b = py + ph - 52 if ph > T else py + 1
        d.rectangle([m - 11, b, m + 11, b + 22], fill=(176, 182, 190), outline=INK); d.ellipse([m - 8, b + 3, m + 8, b + 19], fill=(60, 66, 76), outline=INK)
        for k in range(6):
            t = k * math.pi / 3; d.line([(m, b + 11), (m + math.cos(t) * 7, b + 11 + math.sin(t) * 7)], fill=(150, 156, 166))
        d.ellipse([m - 2, b + 9, m + 2, b + 13], fill=(200, 204, 210))
        if ph > T: d.rectangle([m - 5, b + 27, m + 5, b + 33], fill=(236, 236, 232), outline=INK); d.point((m - 2, b + 30), fill=(60, 220, 120)); d.point((m + 2, b + 30), fill=(70, 150, 250))
    return deco


def melder():
    """Brandmelder an der Decke über einem freien Feld (walk=True setzen): weiße Dose mit roter Anzeige"""
    def item(room, x, y, w, h):
        cx, cy = (x + 0.5) * T, (y + 0.5) * T
        room.spot("brandmelder", cx, cy)
        room.top(lambda d, im: (d.ellipse([cx - 6, cy - 22, cx + 6, cy - 12], fill=(246, 246, 242, 255), outline=INK + (255,)), d.ellipse([cx - 3, cy - 19, cx + 3, cy - 15], outline=(190, 190, 186, 255)), d.point((cx, cy - 17), fill=SIGNAL + (255,))))
    return item


def stelle(art, *mehr):
    """Legendeneintrag ohne Bild: Stelle fürs Ortsverzeichnis auf einem freien Feld (walk=True setzen)"""
    def item(room, x, y, w, h):
        for j in range(h):
            for i in range(w): room.spot(art, (x + i + 0.5) * T, (y + j + 0.5) * T, *mehr)
    return item


# ====================== Raum ======================
class Raum(IR.Room):
    """Room mit eigener Mauerkrone, gemalten Türen und Stellen aus dem Plan.
    krone    Schlüssel in KRONE
    zugang   Art der Tür im Ausgangsfeld (zugang()), schild = Wort am Zugang statt „Ausgang“
    ziel     (Karte, x, y) des versteckten Zugangs und gang = (x, y) Feld des Gangnetzes, an dem der Fluchtweg ankommt: stehen als Stellen
             zugang [x, y, karte, zx, zy] und fluchtweg [x, y, gx, gy] vor den beiden Türen
    stellen  {Planzeichen einer Wanddeko: (Art, weitere Werte …)}: Stelle auf dem Bodenfeld unter dem Wandstück
    glas     Bodenart hinter Glaswänden (Stil u-glas)"""
    def __init__(s, name, plan, krone="fels", zugang_art="lager", schild=None, ziel=None, gang=None, stellen=None, glas="u-wasser", **kw):
        super().__init__(name, "\n".join(plan) if not isinstance(plan, str) else plan, **kw)
        s.krone, s.glas = krone, glas
        s.wallart.insert(0, (_textur, 0, 0, 1, 1, {}))
        ex, ey = s.exit
        assert s.side == "s", f"{name}: Der Zugang liegt in der Südwand"
        s.wallart.append((zugang(zugang_art), ex, ey, 1, 1, {}))
        if schild: s.labels[-1][2] = schild
        if ziel: s.spot("zugang", (ex + 0.5) * T, (ey - 0.5) * T, *ziel)
        for x, y in s.doorcells:
            f = next(((x + a, y + b) for a, b in ((0, 1), (1, 0), (-1, 0), (0, -1)) if 0 <= x + a < s.w and 0 <= y + b < s.h and s.g[y + b][x + a] in ".P"), None)
            assert f, f"{name}: Tür bei {x},{y} ohne freies Feld davor"
            if gang and s.doors[s.plan[y][x]]["enter"] == "park-gaenge": s.spot("fluchtweg", (f[0] + 0.5) * T, (f[1] + 0.5) * T, *gang)
        for y in range(s.h):
            for x in range(s.w):
                e = (stellen or {}).get(s.plan[y][x])
                if not e: continue
                yy = y
                while yy < s.h and s.kind[yy][x] == "wall": yy += 1
                assert yy < s.h, f"{name}: unter der Wanddeko bei {x},{y} ist kein Boden"
                if any(s.g[b][a] in ".P" for a in (x - 1, x, x + 1) for b in (yy - 1, yy, yy + 1) if 0 <= a < s.w and 0 <= b < s.h):      # steht dort ein Möbel, zählt der Platz daneben
                    s.spot(e[0], (x + 0.5) * T, (yy + 0.5) * T, *e[1:])


def kasten(x, y, w, h):
    return x * T, y * T, (x + w) * T, (y + h) * T
