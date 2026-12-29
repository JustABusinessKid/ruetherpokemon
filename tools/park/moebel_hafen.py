"""Moebel, Boeden, Waende und Wanddeko der Hafenstadt (Park „Imaginelane“), nach dem Muster von tools/ibiza/infurn.py:
Moebel: fn(room, x, y, w, h) mit dem Feld-Rechteck des Stuecks · Wanddeko: fn(room, d, im, px, py, pw, ph) auf der Wandflaeche.
Welt: nordeuropaeischer Hafen des 19. Jahrhunderts: Holz, Backstein, Messing, Laternen, Netze, Taue. Keine Schrift, keine Marken, keine Menschen.
Boeden und Wandstile kommen zur Laufzeit zu inroom.FLOORS / inroom.WALLS dazu (tools/ibiza/* bleibt, wie es ist)."""
import math
import numpy as np
from PIL import Image, ImageDraw
import noise as N, pal as P
import inroom
from inroom import T, dark, lite
import infurn as F, infurn2 as G

INK = P.INK
HOLZ0, HOLZ1, HOLZ2, HOLZ3 = (184, 136, 88), (148, 102, 64), (108, 72, 46), (66, 44, 28)
TEER = (70, 52, 40)
MESSING, MESSING2, MESSING0 = (214, 178, 96), (150, 116, 50), (246, 222, 150)
KUPFER = (166, 94, 58)
TAU, TAU2 = (222, 204, 160), (160, 138, 96)
EISEN, EISEN0 = (58, 60, 66), (120, 124, 132)
ROT, BLAU, WEISS, GRUEN = (168, 50, 44), (40, 72, 112), (240, 236, 224), (46, 96, 80)
GLUT = (255, 196, 96)

# ====================== Boeden ======================
inroom.FLOORS.update({
    "planken": ((150, 106, 68), (132, 92, 58), (84, 56, 36)), "steg": ((176, 150, 116), (158, 132, 100), (104, 84, 62)),
    "kopfstein": ((158, 152, 142), (138, 132, 124), (86, 82, 78)), "fels": ((150, 138, 122), (132, 120, 106), (92, 82, 74)),
    "kanal": ((58, 118, 122), (26, 62, 76), (16, 42, 56)), "hafenwasser": ((120, 190, 190), (60, 134, 146), (38, 100, 118)),
    "riffel": ((150, 154, 160), (128, 132, 140), (92, 96, 104)), "rost": ((168, 172, 178), (118, 122, 130), (74, 78, 86)),
    "kajuete": ((150, 84, 56), (128, 68, 46), (80, 40, 28)), "sandfels": ((214, 190, 140), (196, 170, 122), (150, 126, 88)),
    "delft": ((240, 240, 232), (206, 218, 230), (110, 140, 176)),
})
inroom.SCENERY.update({"kanal", "hafenwasser"})


def _planken(rgb, m, X, Y, c0, c1, c2, quer=False, lang=64, breit=10, seed=601):
    U, V = (Y, X) if quer else (X, Y)
    row = V // breit; xo = U + row * 23
    h = N.hash2(xo // lang, row, seed)
    rgb[m] = c1
    rgb[m & (h > 0.6)] = c0; rgb[m & (h < 0.14)] = dark(c1, 0.9)
    rgb[m & ((V % breit == 0) | (xo % lang == 0))] = c2
    rgb[m & (xo % lang == 4) & (V % breit == breit // 2)] = dark(c2, 0.7)
    rgb[m & (N.hash2(X, Y, seed + 1) < 0.012)] = c2


def _kopfstein(rgb, m, X, Y, c0, c1, c2):
    d1, d2, ox, oy, idv = N.cells(X, Y, 10, 611)
    rgb[m] = c1
    rgb[m & (idv > 0.62)] = c0; rgb[m & (idv < 0.2)] = dark(c1, 0.88)
    rgb[m & (ox + oy < -5)] = lite(c0, 12)
    rgb[m & (d2 - d1 < 1.6)] = c2


def _fels(rgb, m, X, Y, c0, c1, c2, seed=621):
    v = N.fbm(X, Y, 52, seed, 3)
    d1, d2, ox, oy, idv = N.cells(X, Y, 30, seed + 3)
    rgb[m] = c1
    rgb[m & (v > 0.56)] = c0; rgb[m & (v < 0.4)] = dark(c1, 0.86)
    rgb[m & (d2 - d1 < 1.1)] = c2
    rgb[m & (N.hash2(X, Y, seed + 5) < 0.02)] = c2


def _wasser(rgb, m, X, Y, c0, c1, c2, seed=631):
    v = N.fbm(X, Y, 46, seed, 2); v2 = N.fbm(X + 300, Y, 30, seed + 1, 2)
    rgb[m] = c1
    rgb[m & (v > 0.58)] = c2
    rgb[m & ((np.abs(v - 0.5) < 0.012) | (np.abs(v2 - 0.5) < 0.010))] = c0
    rgb[m & (N.hash2(X // 5, Y // 2, seed + 2) < 0.02) & (Y % 2 == 0)] = lite(c0, 30)


def _riffel(rgb, m, X, Y, c0, c1, c2):
    rgb[m] = c1
    rgb[m & (((X + Y) % 8 == 0) & ((X // 4 + Y // 4) % 2 == 0))] = c0
    rgb[m & (((X - Y) % 8 == 0) & ((X // 4 + Y // 4) % 2 == 1))] = c0
    rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2


def _rost(rgb, m, X, Y, c0, c1, c2):
    rgb[m] = c2
    rgb[m & ((X % 6 < 2) | (Y % 6 < 2))] = c1
    rgb[m & ((X % 32 < 2) | (Y % 32 < 2))] = c0


def _sandfels(rgb, m, X, Y, c0, c1, c2):
    v = N.fbm(X, Y, 40, 641, 2)
    rgb[m] = c1; rgb[m & (v > 0.58)] = c0; rgb[m & (N.hash2(X, Y, 642) < 0.04)] = c2
    rgb[m & (N.hash2(X, Y, 643) < 0.006)] = (250, 214, 96)


def _delft(rgb, m, X, Y, c0, c1, c2):
    u, v = X % 16, Y % 16
    rgb[m] = c0
    rgb[m & (((X // 16) + (Y // 16)) % 2 == 0)] = c1
    rgb[m & ((np.abs(u - 8) + np.abs(v - 8)) < 3) & (((X // 16) + (Y // 16)) % 2 == 1)] = c2
    rgb[m & ((u == 0) | (v == 0))] = dark(c1, 0.86)


BODEN = {"planken": _planken, "steg": lambda *a: _planken(*a, quer=True, lang=80, breit=12, seed=605), "kopfstein": _kopfstein, "fels": _fels, "kanal": _wasser,
         "hafenwasser": lambda *a: _wasser(*a, seed=651), "riffel": _riffel, "rost": _rost, "sandfels": _sandfels, "delft": _delft,
         "kajuete": lambda *a: _planken(*a, lang=96, breit=8, seed=607)}
if not getattr(inroom._floor, "_hafen", False):
    _alt = inroom._floor

    def _floor(rgb, m, kind, X, Y):
        fn = BODEN.get(kind)
        if fn: fn(rgb, m, X, Y, *inroom.FLOORS[kind])
        else: _alt(rgb, m, kind, X, Y)
    _floor._hafen = True
    inroom._floor = _floor

# ====================== Wandstile ======================
inroom.WALLS.update({
    "hafenholz": ((150, 108, 70), (118, 80, 50), (64, 42, 28), "panel"), "teerholz": ((92, 68, 50), (74, 54, 40), (44, 32, 24), "slat"),
    "backstein": ((146, 76, 60), None, (84, 42, 34), "brick"), "fels": ((98, 92, 90), None, (50, 48, 48), "stone"),
    "kajuetwand": ((126, 62, 44), (98, 46, 34), (50, 24, 18), "panel"), "weissholz": ((236, 230, 214), (120, 150, 164), (70, 96, 110), "slat"),
    "turmputz": ((238, 232, 218), (168, 56, 48), (104, 36, 32), None), "bootshaus": ((112, 140, 148), (84, 108, 118), (48, 64, 72), "panel"),
    "kontor": ((62, 92, 78), (124, 86, 56), (60, 40, 28), "panel"), "markt": ((150, 80, 62), (70, 74, 80), (40, 42, 48), "brick"),
    "reling": ((150, 106, 68), None, (84, 56, 36), "slat"),
})
inroom.OUTDOOR = tuple(inroom.OUTDOOR) + ("reling",)


def box(d, a, b, c, e, hgt, top, front=None): F.box(d, a, b, c, e, hgt, top, front)


# ====================== Lager: Faesser, Kisten, Saecke, Taue ======================
def _fass(d, m, e, k=0, zapf=False, col=HOLZ1):
    """Stehendes Fass, Fuss bei (m, e)"""
    d.rectangle([m - 10, e - 26, m + 10, e - 4], fill=col, outline=INK)
    d.ellipse([m - 10, e - 9, m + 10, e], fill=dark(col, 0.8), outline=INK)
    d.rectangle([m - 9, e - 26, m + 9, e - 5], fill=col)
    for u in (-5, 0, 5): d.line([(m + u, e - 26), (m + u, e - 3)], fill=dark(col, 0.8))
    for v in (e - 22, e - 8): d.line([(m - 10, v), (m + 10, v)], fill=EISEN, width=2)
    d.ellipse([m - 10, e - 32, m + 10, e - 21], fill=lite(col, 22), outline=INK)
    d.ellipse([m - 6, e - 30, m + 6, e - 23], outline=dark(col, 0.8))
    if zapf: d.rectangle([m - 2, e - 14, m + 2, e - 10], fill=MESSING, outline=INK); d.rectangle([m - 1, e - 10, m + 1, e - 7], fill=MESSING2)
    elif k % 3 == 0: d.ellipse([m - 2, e - 28, m + 2, e - 25], fill=dark(col, 0.6))


def _fassl(d, m, e, col=HOLZ1):
    """Liegendes Fass, Boden zum Betrachter"""
    d.ellipse([m - 13, e - 26, m + 13, e - 1], fill=dark(col, 0.82), outline=INK)
    d.ellipse([m - 11, e - 25, m + 11, e - 4], fill=col, outline=INK)
    d.ellipse([m - 7, e - 21, m + 7, e - 8], fill=lite(col, 20), outline=dark(col, 0.7))
    d.line([(m - 7, e - 14), (m + 7, e - 14)], fill=dark(col, 0.75)); d.line([(m, e - 21), (m, e - 8)], fill=dark(col, 0.75))
    d.arc([m - 13, e - 26, m + 13, e - 1], 200, 340, fill=EISEN, width=2)


def fass(art="steh", zapf=False, col=HOLZ1):
    """Faesser, eines je Feld (steh, lieg) oder gestapelt (stapel: drei liegende als Pyramide ueber zwei Feldern Breite)"""
    def item(room, x, y, w, h):
        if art == "stapel":
            a, e = x * T, (y + h) * T
            room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "faesser")
            def draw(d, im):
                n = max(2, int(w * T / 27))
                room.shadow(a + 2, e - 12, a + w * T - 2, e - 1)
                for i in range(n): _fassl(d, a + 14 + i * (w * T - 28) / max(1, n - 1), e - 1, col)
                for i in range(n - 1): _fassl(d, a + 14 + (i + 0.5) * (w * T - 28) / max(1, n - 1), e - 21, lite(col, 8))
            room.add(e - 1, draw); return
        for j in range(h):
            for i in range(w):
                m, e = (x + i) * T + 16, (y + j + 1) * T - 2
                def draw(d, im, m=m, e=e, k=x + i + (y + j) * 3):
                    room.shadow(m - 11, e - 9, m + 11, e, 1)
                    (_fassl if art == "lieg" else lambda d, m, e, c: _fass(d, m, e, k, zapf, c))(d, m, e, col if k % 2 else lite(col, 10))
                room.add(e, draw)
                room.spot("geraet", m, e - 14, "fass")
    return item


def _kiste(d, a, b, c, e, col=HOLZ0, band=True):
    d.rectangle([a, b, c, e], fill=col, outline=INK)
    d.rectangle([a + 2, b + 2, c - 2, e - 2], outline=dark(col, 0.74))
    d.line([(a + 2, b + 2), (c - 2, e - 2)], fill=dark(col, 0.8)); d.line([(a + 2, e - 2), (c - 2, b + 2)], fill=dark(col, 0.8))
    if band: d.line([(a, (b + e) // 2), (c, (b + e) // 2)], fill=dark(col, 0.6))


def kisten(art="kisten"):
    """Stapel je Feld: kisten (Holzkisten), saecke (Jutesaecke), ballen (Teeballen mit Schnur), koffer (Seekisten)"""
    def item(room, x, y, w, h):
        for j in range(h):
            for i in range(w):
                a, b, e = (x + i) * T, (y + j) * T, (y + j + 1) * T - 2
                k = x + i + (y + j) * 5
                def draw(d, im, a=a, b=b, e=e, k=k):
                    room.shadow(a + 2, e - 12, a + 30, e)
                    if art == "saecke":
                        for u, v, cc in ((4, 0, (196, 170, 120)), (15, 0, (184, 158, 110)), (9, -11, (206, 182, 132))):
                            d.rounded_rectangle([a + u, e - 14 + v, a + u + 14, e + v], 4, fill=cc, outline=INK); d.line([(a + u + 4, e - 12 + v), (a + u + 10, e - 12 + v)], fill=dark(cc, 0.7))
                            d.polygon([(a + u + 5, e - 14 + v), (a + u + 7, e - 18 + v), (a + u + 9, e - 14 + v)], fill=cc, outline=INK)
                    elif art == "ballen":
                        for v, cc in ((0, (120, 132, 96)), (-12, (136, 148, 108))):
                            d.rectangle([a + 3, e - 14 + v, a + 29, e + v], fill=cc, outline=INK)
                            for u in (10, 21): d.line([(a + u, e - 14 + v), (a + u, e + v)], fill=TAU)
                    elif art == "koffer":
                        d.rounded_rectangle([a + 3, e - 16, a + 29, e], 3, fill=(96, 62, 44), outline=INK); d.rectangle([a + 3, e - 11, a + 29, e - 9], fill=MESSING2)
                        d.rectangle([a + 14, e - 13, a + 18, e - 7], fill=MESSING, outline=INK)
                        if k % 2: d.rounded_rectangle([a + 7, e - 27, a + 25, e - 16], 2, fill=(70, 90, 80), outline=INK); d.rectangle([a + 7, e - 23, a + 25, e - 22], fill=MESSING2)
                    else:
                        _kiste(d, a + 2, e - 17, a + 17, e, HOLZ0 if k % 2 else HOLZ1); _kiste(d, a + 15, e - 14, a + 30, e, HOLZ1 if k % 2 else lite(HOLZ1, 14))
                        if k % 3 != 1: _kiste(d, a + 7, e - 30, a + 23, e - 16, lite(HOLZ0, 10))
                room.add(e, draw)
                room.spot("geraet", a + 16, b + 16, {"saecke": "saecke", "ballen": "ballen", "koffer": "seekiste"}.get(art, "kisten"))
    return item


def tauwerk(art="rolle"):
    """Taurolle, Anker oder Bojen auf dem Boden"""
    def item(room, x, y, w, h):
        m, e = x * T + 16, (y + 1) * T - 3
        def draw(d, im):
            room.shadow(m - 12, e - 10, m + 12, e, 1)
            if art == "anker":
                for col, wd in ((INK, 5), (EISEN0, 3)):
                    d.line([(m, e - 30), (m, e - 4)], fill=col, width=wd); d.arc([m - 12, e - 20, m + 12, e], 10, 170, fill=col, width=wd)
                    d.line([(m - 7, e - 25), (m + 7, e - 25)], fill=col, width=wd)
                d.polygon([(m - 14, e - 11), (m - 10, e - 19), (m - 7, e - 9)], fill=EISEN0, outline=INK); d.polygon([(m + 14, e - 11), (m + 10, e - 19), (m + 7, e - 9)], fill=EISEN0, outline=INK)
                d.ellipse([m - 4, e - 37, m + 4, e - 29], outline=INK, width=3); d.ellipse([m - 3, e - 36, m + 3, e - 30], outline=EISEN0, width=2)
            elif art == "bojen":
                for u, cc in ((-7, ROT), (6, (236, 190, 70))):
                    d.ellipse([m + u - 7, e - 16, m + u + 7, e - 1], fill=cc, outline=INK); d.rectangle([m + u - 7, e - 10, m + u + 7, e - 8], fill=WEISS)
                    d.line([(m + u, e - 16), (m + u, e - 21)], fill=TAU2, width=2)
            else:
                for r in (12, 9, 6): d.ellipse([m - r, e - r * 1.3 - 2, m + r, e - 1 - (12 - r)], fill=TAU if r != 9 else TAU2, outline=dark(TAU2, 0.7))
                d.ellipse([m - 3, e - 11, m + 3, e - 6], fill=dark(TAU2, 0.6))
        room.add(e, draw)
    return item


def laterne(hoch=True):
    """Sturmlaterne auf einem Pfahl (leuchtet)"""
    def item(room, x, y, w, h):
        m, e = x * T + 16, (y + 1) * T - 3
        def draw(d, im):
            room.shadow(m - 5, e - 4, m + 5, e, 1)
            d.rectangle([m - 2, e - (34 if hoch else 12), m + 2, e], fill=TEER, outline=INK); d.rectangle([m - 5, e - 3, m + 5, e], fill=TEER, outline=INK)
            t = e - (34 if hoch else 12)
            d.rectangle([m - 6, t - 14, m + 6, t], fill=EISEN, outline=INK); d.rectangle([m - 4, t - 12, m + 4, t - 2], fill=GLUT); d.line([(m, t - 12), (m, t - 2)], fill=EISEN)
            d.polygon([(m - 7, t - 14), (m, t - 20), (m + 7, t - 14)], fill=EISEN, outline=INK); d.point((m, t - 7), fill=(255, 250, 220))
        room.add(e, draw); room.lamp(m, e - 18, 74, 1.0)
        room.spot("gecko", m, e - 12)            # Laterne: leuchtet nachts (Stelle gecko, wie auf den Aussenkarten)
    return item


def gelaender(art="seil"):
    """Absperrung der Warteschlange als Lauf: Pfosten mit Tau (seil), Eisengelaender (eisen) oder Kette"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        col = TAU if art == "seil" else EISEN0
        def draw(d, im):
            if w >= h:
                yy = b + 20; n = max(1, w)
                for i in range(n + 1):
                    q = a + 3 + i * (c - a - 6) / n
                    d.rectangle([q - 2, yy - 14, q + 2, yy + 2], fill=TEER if art == "seil" else EISEN, outline=INK); d.ellipse([q - 3, yy - 18, q + 3, yy - 12], fill=MESSING, outline=INK)
                for i in range(n):
                    q0, q1 = a + 3 + i * (c - a - 6) / n, a + 3 + (i + 1) * (c - a - 6) / n
                    if art == "eisen": d.line([(q0, yy - 11), (q1, yy - 11)], fill=col, width=2); d.line([(q0, yy - 4), (q1, yy - 4)], fill=col, width=2)
                    else: d.arc([q0, yy - 20, q1, yy - 4], 0, 180, fill=col, width=2)
            else:
                xx = a + 16; n = max(1, h)
                for i in range(n):
                    q0, q1 = b + 4 + i * (e - b - 8) / n, b + 4 + (i + 1) * (e - b - 8) / n
                    d.line([(xx, q0), (xx, q1)], fill=col, width=2)
                for i in range(n + 1):
                    q = b + 4 + i * (e - b - 8) / n
                    d.rectangle([xx - 2, q - 10, xx + 2, q + 2], fill=TEER if art == "seil" else EISEN, outline=INK); d.ellipse([xx - 3, q - 14, xx + 3, q - 8], fill=MESSING, outline=INK)
        room.add(b + 22 if w >= h else e, draw)
    return item


# ====================== Theken ======================
EIGEN = {"hafen": HOLZ2, "teer": TEER, "schiff": (112, 54, 40), "weissblau": (236, 232, 220), "eisblau": (150, 196, 214), "kontorgruen": GRUEN, "markt": (150, 80, 62)}
F.FRONT.update(EIGEN)


def _auflage(d, r, qx, qy, it, i=0):
    """Dinge auf einer Thekenplatte, Mitte (qx, qy): Hafenware; alles andere malt infurn._tops"""
    if it == "austern":
        d.rectangle([qx - 10, qy - 5, qx + 10, qy + 5], fill=(214, 232, 240), outline=(120, 150, 170))
        for k in range(6): u, v = qx - 8 + (k % 3) * 7, qy - 3 + (k // 3) * 5; d.ellipse([u - 3, v - 2, u + 3, v + 2], fill=(150, 144, 136), outline=(84, 80, 76)); d.point((u, v), fill=(240, 236, 226))
        d.ellipse([qx + 5, qy - 5, qx + 9, qy - 1], fill=(244, 214, 80), outline=(170, 140, 40))
    elif it == "hummer":
        d.ellipse([qx - 10, qy - 5, qx + 10, qy + 6], fill=(250, 250, 246), outline=(150, 150, 150))
        d.ellipse([qx - 5, qy - 2, qx + 5, qy + 3], fill=(206, 60, 44), outline=(120, 30, 24)); d.line([(qx - 5, qy), (qx - 9, qy - 3)], fill=(206, 60, 44), width=2); d.line([(qx + 5, qy), (qx + 9, qy - 3)], fill=(206, 60, 44), width=2)
        d.ellipse([qx - 11, qy - 6, qx - 7, qy - 2], fill=(206, 60, 44)); d.ellipse([qx + 7, qy - 6, qx + 11, qy - 2], fill=(206, 60, 44))
    elif it == "fisch":
        d.rectangle([qx - 10, qy - 5, qx + 10, qy + 5], fill=(214, 232, 240), outline=(120, 150, 170))
        for k in range(3):
            v = qy - 3 + k * 3; d.ellipse([qx - 7, v - 1, qx + 4, v + 2], fill=[(150, 170, 186), (196, 150, 130), (130, 150, 140)][k], outline=(70, 84, 96)); d.polygon([(qx + 4, v), (qx + 8, v - 2), (qx + 8, v + 3)], fill=(110, 130, 146))
    elif it == "garnelen":
        d.ellipse([qx - 9, qy - 4, qx + 9, qy + 5], fill=(250, 250, 246), outline=(150, 150, 150))
        for k in range(5): d.arc([qx - 8 + k * 3, qy - 3 + (k % 2) * 2, qx - 2 + k * 3, qy + 3 + (k % 2) * 2], 180, 20, fill=(240, 130, 100), width=2)
    elif it == "broetchen":
        for k in range(3):
            u = qx - 8 + k * 8
            d.ellipse([u - 4, qy - 3, u + 4, qy + 4], fill=(226, 176, 100), outline=(150, 100, 50)); d.line([(u - 3, qy), (u + 3, qy)], fill=[(170, 190, 200), (240, 130, 100), (120, 170, 80)][k], width=2)
    elif it == "kessel":
        d.ellipse([qx - 9, qy - 6, qx + 9, qy + 6], fill=(44, 44, 50), outline=INK); d.ellipse([qx - 6, qy - 4, qx + 6, qy + 2], fill=(206, 120, 60)); d.line([(qx + 4, qy - 6), (qx + 10, qy - 11)], fill=EISEN0, width=2)
    elif it == "raeucher":
        d.line([(qx - 10, qy - 6), (qx + 10, qy - 6)], fill=EISEN, width=2)
        for k in range(4): u = qx - 8 + k * 5; d.ellipse([u - 2, qy - 5, u + 2, qy + 5], fill=(190, 140, 70), outline=(110, 74, 34))
    elif it == "eis":
        d.rectangle([qx - 11, qy - 5, qx + 11, qy + 5], fill=(206, 210, 216), outline=INK)
        for k in range(4): d.ellipse([qx - 10 + k * 5, qy - 3, qx - 5 + k * 5, qy + 3], fill=[(250, 236, 200), (240, 170, 190), (140, 96, 70), (170, 220, 170)][k], outline=(120, 120, 126))
    elif it == "waffeln":
        for k in range(3): d.polygon([(qx - 8 + k * 6, qy - 5), (qx - 2 + k * 6, qy - 5), (qx - 5 + k * 6, qy + 5)], fill=(226, 180, 110), outline=(150, 104, 50))
    elif it == "muetzen":
        for k in range(2):
            u = qx - 6 + k * 11
            d.ellipse([u - 6, qy - 1, u + 6, qy + 5], fill=[BLAU, WEISS][k], outline=INK); d.pieslice([u - 5, qy - 7, u + 5, qy + 3], 180, 360, fill=[BLAU, WEISS][k], outline=INK); d.rectangle([u - 2, qy - 3, u + 2, qy - 1], fill=MESSING)
    elif it == "schiffchen":
        d.polygon([(qx - 9, qy + 1), (qx + 9, qy + 1), (qx + 6, qy + 5), (qx - 6, qy + 5)], fill=HOLZ2, outline=INK); d.line([(qx, qy + 1), (qx, qy - 10)], fill=INK)
        d.polygon([(qx + 1, qy - 9), (qx + 7, qy), (qx + 1, qy)], fill=WEISS, outline=(150, 150, 150)); d.polygon([(qx - 1, qy - 7), (qx - 6, qy), (qx - 1, qy)], fill=WEISS, outline=(150, 150, 150))
    elif it == "rollen":
        for k in range(3): d.rounded_rectangle([qx - 10, qy - 5 + k * 4, qx + 10, qy - 2 + k * 4], 1, fill=(236, 222, 186), outline=(150, 130, 90)); d.line([(qx - 4, qy - 5 + k * 4), (qx - 4, qy - 2 + k * 4)], fill=ROT)
    elif it == "buch":
        d.rectangle([qx - 9, qy - 5, qx + 9, qy + 5], fill=(240, 232, 208), outline=INK); d.line([(qx, qy - 5), (qx, qy + 5)], fill=(120, 100, 70))
        for v in (-3, -1, 1, 3): d.line([(qx - 7, qy + v), (qx - 2, qy + v)], fill=(110, 100, 90)); d.line([(qx + 2, qy + v), (qx + 7, qy + v)], fill=(110, 100, 90))
    elif it == "glocke":
        d.pieslice([qx - 5, qy - 6, qx + 5, qy + 4], 180, 360, fill=MESSING, outline=INK); d.rectangle([qx - 6, qy - 1, qx + 6, qy + 1], fill=MESSING2, outline=INK); d.point((qx, qy - 7), fill=INK)
    elif it == "kruege":
        for k in range(3): u = qx - 8 + k * 7; d.rectangle([u - 2, qy - 4, u + 3, qy + 3], fill=(206, 196, 176), outline=INK); d.rectangle([u - 2, qy - 5, u + 3, qy - 3], fill=(250, 248, 240)); d.arc([u + 2, qy - 3, u + 6, qy + 2], 270, 90, fill=INK)
    elif it == "waage":
        d.line([(qx, qy - 9), (qx, qy + 3)], fill=MESSING2, width=2); d.line([(qx - 8, qy - 7), (qx + 8, qy - 7)], fill=MESSING, width=2)
        for u in (-8, 8): d.arc([qx + u - 4, qy - 5, qx + u + 4, qy + 1], 0, 180, fill=MESSING, width=2)
        d.rectangle([qx - 4, qy + 3, qx + 4, qy + 5], fill=MESSING2, outline=INK)
    elif it == "kompass":
        d.ellipse([qx - 7, qy - 6, qx + 7, qy + 6], fill=MESSING, outline=INK); d.ellipse([qx - 5, qy - 4, qx + 5, qy + 4], fill=(246, 240, 220)); d.line([(qx - 3, qy + 2), (qx + 3, qy - 2)], fill=ROT, width=2)
    elif it == "pflaster":
        d.rectangle([qx - 8, qy - 5, qx + 8, qy + 5], fill=(250, 250, 250), outline=INK); d.rectangle([qx - 1, qy - 3, qx + 1, qy + 3], fill=(60, 160, 90)); d.rectangle([qx - 3, qy - 1, qx + 3, qy + 1], fill=(60, 160, 90))
    elif it == "tueten":
        for k in range(3):
            u = qx - 8 + k * 8
            d.polygon([(u - 3, qy + 5), (u - 3, qy - 3), (u, qy - 6), (u + 3, qy - 3), (u + 3, qy + 5)], fill=(214, 190, 150), outline=INK); d.line([(u - 2, qy - 2), (u + 2, qy - 2)], fill=TAU2); d.rectangle([u - 1, qy + 1, u + 1, qy + 3], fill=(236, 200, 90))
    elif it == "funde":
        d.rectangle([qx - 9, qy - 4, qx + 9, qy + 5], fill=HOLZ1, outline=INK)
        for k, cc in enumerate(((236, 200, 90), ROT, (120, 190, 230))): d.ellipse([qx - 7 + k * 5, qy - 2, qx - 2 + k * 5, qy + 3], fill=cc, outline=INK)
    else:
        F._tops(d, r, qx - 10, qy - 5, qx + 10, qy + 9, it)


def theke(front="hafen", top=(206, 172, 120), auf="kruege", hocker=None, hockerf=HOLZ2, personal=0, rolle="personal", hoehe=14, buffet=False, glas=False, gitter=False, rueck=False):
    """Tresen als Feldstueck wie infurn.counter, mit Hafenware. hocker: 'n' | 's' | 'w' | 'e' (ragen ins Nachbarfeld). gitter: Messinggitter des Kontors.
    rueck: Das Personal steht suedlich davon, zu sehen ist die Rueckseite mit offenen Faechern."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        its = [auf] if isinstance(auf, str) else list(auf or [""])
        if hocker in ("n", "s"):
            for i in range(int(w * T / 26)): room.spot("theke", a + 14 + i * 26, b - 14 if hocker == "n" else e + 11)
        elif hocker in ("w", "e"):
            for i in range(int(h * T / 26)): room.spot("theke", a - 12 if hocker == "w" else c + 12, b + 12 + i * 26)
        else:
            cells = [(x + i, y + j) for j in range(h) for i in range(w)]
            for k, (qx, qy) in enumerate(cells): room.spot("tresen", (qx + 0.5) * T, (qy + 0.5) * T, its[k * len(its) // len(cells)], bool(buffet), personal > 0)
        for i in range(personal): room.spot("personal", a + (c - a) * (i + 0.5) / personal, e + 12 if hocker == "n" else b + 3, rolle)

        def draw(d, im):
            r = F.rng_of(x, y, 7)
            if hocker == "n":
                for i in range(int(w * T / 26)): sx = a + 14 + i * 26; d.ellipse([sx - 7, b - 20, sx + 7, b - 8], fill=hockerf, outline=INK); d.ellipse([sx - 4, b - 18, sx + 2, b - 13], fill=lite(hockerf, 24))
            room.shadow(a, b, c, e)
            box(d, a, b + hoehe, c, e, hoehe, top, F.FRONT[front])
            if front not in EIGEN: F._front(d, a, e, c, hoehe, front)
            else:
                d.rectangle([a, e - hoehe, c, e], fill=F.FRONT[front], outline=INK)
                for q in range(int(a) + 8, int(c), 12): d.line([(q, e - hoehe + 1), (q, e - 1)], fill=dark(F.FRONT[front], 0.78))
                d.line([(a + 1, e - hoehe + 2), (c - 1, e - hoehe + 2)], fill=MESSING2)
                if rueck:
                    for q in range(int(a) + 3, int(c) - 10, 14):
                        d.rectangle([q, e - hoehe + 4, q + 11, e - 2], fill=dark(F.FRONT[front], 0.45), outline=INK)
                        for u in range(3): d.rectangle([q + 2 + u * 3, e - 8, q + 3 + u * 3, e - 3], fill=[ROT, WEISS, (236, 200, 90)][(u + q // 14) % 3])
            n = max(1, int((c - a - 4) / 24)) * (2 if (e - hoehe - b) > 30 else 1)
            per = max(1, n // (2 if (e - hoehe - b) > 30 else 1))
            for i in range(n):
                qx = a + 2 + ((i % per) + 0.5) * (c - a - 4) / per
                qy = b + 7 + (i // per) * 16 if (e - hoehe - b) > 30 else b + 6 + (e - hoehe - b - 12) * 0.5
                _auflage(d, r, qx, qy, its[i % len(its)], i)
            if gitter:
                for q in range(int(a) + 4, int(c), 5): d.line([(q, b - 16), (q, b + 1)], fill=MESSING2)
                d.line([(a + 2, b - 16), (c - 2, b - 16)], fill=MESSING, width=2); d.line([(a + 2, b - 6), (c - 2, b - 6)], fill=MESSING)
            if hocker == "s":
                for i in range(int(w * T / 26)): sx = a + 14 + i * 26; d.ellipse([sx - 7, e + 5, sx + 7, e + 17], fill=hockerf, outline=INK); d.ellipse([sx - 4, e + 7, sx + 2, e + 12], fill=lite(hockerf, 24)); d.line([(sx, e + 17), (sx, e + 21)], fill=INK)
            if hocker in ("w", "e"):
                for i in range(int(h * T / 26)): sy = b + 12 + i * 26; sx = a - 12 if hocker == "w" else c + 12; d.ellipse([sx - 7, sy - 6, sx + 7, sy + 6], fill=hockerf, outline=INK); d.ellipse([sx - 4, sy - 4, sx + 2, sy + 1], fill=lite(hockerf, 24))
        room.add(e + (18 if hocker == "s" else 0), draw)
        if glas: room.top(lambda d, im: (d.rectangle([a + 3, b - 8, c - 3, b + 2], fill=(206, 234, 244, 140), outline=(150, 184, 200, 255)), d.line([(a + 8, b - 5), (c - 24, b - 5)], fill=(255, 255, 255, 200))))
    return item


def bodenfrei(room, x, y):
    """Freies Bodenfeld im Plan (weder Wand noch Wasser noch ein anderes Moebel): Dorthin darf ein Hocker ragen"""
    return 0 <= x < room.w and 0 <= y < room.h and (room.plan[y][x] == "." or room.plan[y][x].isdigit())


def fasstisch(sitze=3, col=HOLZ1, seiten="wesn"):
    """Fass als Stehtisch mit hoechstens `sitze` Hockern an den `seiten` (ein Feld). Die Hocker ragen in die Nachbarfelder und stehen nur dort, wo freier Boden ist."""
    def item(room, x, y, w, h):
        m, e = x * T + 16, (y + 1) * T - 3
        pl = [(u, v) for u, v, i, j in [{"w": (-19, -8, -1, 0), "e": (19, -8, 1, 0), "s": (0, 12, 0, 1), "n": (0, -35, 0, -1)}[q] for q in seiten] if bodenfrei(room, x + i, y + j)][:sitze]
        room.spot("tisch", m, e - 14)
        for u, v in pl: room.spot("sitz", m + u, e - 10 + v)

        def draw(d, im):
            for u, v in pl:
                if v < 0: d.ellipse([m + u - 6, e - 14 + v, m + u + 6, e - 4 + v], fill=HOLZ2, outline=INK); d.ellipse([m + u - 3, e - 12 + v, m + u + 2, e - 8 + v], fill=lite(HOLZ2, 24))
            room.shadow(m - 12, e - 9, m + 12, e, 1); _fass(d, m, e, 1, False, col)
            d.ellipse([m - 13, e - 36, m + 13, e - 22], fill=lite(col, 30), outline=INK)
            d.rectangle([m - 6, e - 33, m - 2, e - 27], fill=(206, 196, 176), outline=INK); d.rectangle([m + 3, e - 31, m + 6, e - 26], fill=(236, 200, 90), outline=INK)
            for u, v in pl:
                if v >= 0: d.ellipse([m + u - 6, e - 14 + v, m + u + 6, e - 4 + v], fill=HOLZ2, outline=INK); d.ellipse([m + u - 3, e - 12 + v, m + u + 2, e - 8 + v], fill=lite(HOLZ2, 24))
        room.add(e + 10, draw)
    return item


# ====================== Kueche und Betrieb ======================
def kuechenwand(art="kuehlzelle"):
    """Wandstuecke der Kueche: kuehlzelle (schwere Tuer mit Hebel), muell (Muellschleuse zum Servicegang), abholung (Abholfenster fuer Vorbestellungen),
    durchreiche (Kuechenpass), spuele (Spuelbecken unter Tellerbord), speisenaufzug (Messingklappe mit Tellern, faehrt aufs Dach),
    spuelnische (Spuelbecken in der Dicke einer Suedwand, von oben)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 2, px + pw - 3; e = py + ph - 2; b = py + (12 if ph > T else 3)
        if art == "kuehlzelle":
            d.rectangle([a, b - 2, c, e], fill=(196, 202, 210), outline=INK); d.rectangle([a + 3, b + 1, c - 3, e], fill=(226, 232, 238), outline=(110, 116, 126))
            d.rectangle([c - 9, (b + e) // 2 - 5, c - 6, (b + e) // 2 + 5], fill=EISEN0, outline=INK); d.rectangle([a + 5, b + 4, a + 13, b + 9], fill=(40, 60, 80), outline=INK); d.point((a + 8, b + 6), fill=(120, 220, 250))
            for v in (b + 14, e - 6): d.rectangle([a + 3, v, a + 6, v + 3], fill=EISEN)
        elif art == "muell":
            d.rectangle([a, b, c, e], fill=(120, 124, 132), outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 6], fill=(84, 88, 96), outline=INK)
            for q in range(int(a) + 2, int(c) - 4, 8): d.polygon([(q, e - 5), (q + 4, e - 5), (q + 8, e - 1), (q + 4, e - 1)], fill=(236, 200, 60))
            d.rectangle([(a + c) // 2 - 5, b + 6, (a + c) // 2 + 5, b + 9], fill=EISEN0, outline=INK)
        elif art == "speisenaufzug":
            b += 8; d.rectangle([a + 1, b - 4, c - 1, e - 8], fill=MESSING2, outline=INK); d.rectangle([a + 4, b - 1, c - 4, e - 12], fill=(38, 34, 34), outline=INK)
            for v in (b + 11, e - 14): d.line([(a + 5, v), (c - 5, v)], fill=MESSING)
            for q, v in ((m0, v) for v in (b + 10, e - 15) for m0 in (a + 10, c - 10)): d.ellipse([q - 5, v - 3, q + 5, v + 1], fill=WEISS, outline=(120, 120, 126)); d.pieslice([q - 4, v - 7, q + 4, v + 1], 180, 360, fill=(206, 210, 216), outline=INK)
            d.rectangle([a - 1, e - 10, c + 1, e - 5], fill=HOLZ1, outline=INK); d.ellipse([c - 3, b + 8, c + 1, b + 12], fill=GLUT, outline=INK)
        elif art == "spuelnische":
            b, e = py + 3, py + ph - 5
            d.rectangle([a, b, c, e], fill=(190, 196, 204), outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 5], fill=(96, 104, 114), outline=INK); d.rectangle([a + 5, b + 6, c - 5, e - 7], fill=(110, 170, 190))
            for k in range(3): d.ellipse([a + 6 + k * 6, b + 7, a + 12 + k * 6, b + 13], fill=(250, 250, 250), outline=(150, 150, 150))
            d.line([((a + c) // 2, e - 3), ((a + c) // 2, e - 12)], fill=(236, 240, 244), width=3); d.ellipse([c - 7, e - 4, c - 4, e - 1], fill=ROT)
        elif art == "abholung":
            d.rectangle([a - 1, b - 2, c + 1, e - 8], fill=HOLZ3, outline=INK); d.rectangle([a + 2, b + 1, c - 2, e - 11], fill=(250, 226, 160))
            d.rectangle([a - 2, e - 10, c + 2, e - 5], fill=HOLZ0, outline=INK)
            for k in range(max(1, int(pw / 14))): q = a + 6 + k * 14; d.rectangle([q, e - 17, q + 8, e - 10], fill=(214, 190, 150), outline=INK); d.line([(q + 1, e - 14), (q + 7, e - 14)], fill=TAU2)      # gepackte Tueten
            d.rectangle([a + 2, b - 9, c - 2, b - 3], fill=(36, 44, 40), outline=MESSING2)
            for k in range(int((pw - 12) / 6)): d.rectangle([a + 5 + k * 6, b - 7, a + 8 + k * 6, b - 5], fill=(236, 200, 90))
            room.lamp((a + c) / 2, e + 8, 44, 0.6)
        elif art == "durchreiche":
            d.rectangle([a, b, c, e - 8], fill=(50, 52, 58), outline=INK); d.rectangle([a - 1, e - 10, c + 1, e - 5], fill=(190, 196, 204), outline=INK)
            for q in range(int(a) + 10, int(c) - 6, 20): d.rectangle([q - 4, b + 1, q + 4, b + 5], fill=(250, 170, 70), outline=INK); d.ellipse([q - 5, e - 13, q + 5, e - 8], fill=(252, 252, 252), outline=(150, 150, 150))
        else:
            d.rectangle([a, b, c, b + 6], fill=HOLZ2, outline=INK)
            for q in range(int(a) + 4, int(c) - 4, 7): d.ellipse([q - 3, b - 5, q + 3, b + 1], fill=(250, 250, 250), outline=(150, 150, 150))
    return deco


def rollwagen(art="muell"):
    """muell: Tonnen der Muellschleuse · ware: Rollwagen aus dem Warenaufzug · eisbox · wagen: Servierwagen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, {"muell": "muelltonne", "ware": "rollwagen", "eisbox": "eisbox"}.get(art, art))
        def draw(d, im):
            room.shadow(a + 3, e - 12, c - 3, e)
            if art == "muell":
                for i in range(w):
                    q = a + i * T; cc = [(70, 96, 80), (84, 88, 96)][(x + i) % 2]
                    d.rectangle([q + 6, e - 22, q + 26, e - 3], fill=cc, outline=INK); d.rectangle([q + 4, e - 26, q + 28, e - 20], fill=dark(cc, 0.75), outline=INK)
                    for u in (q + 9, q + 23): d.ellipse([u - 3, e - 5, u + 3, e + 1], fill=INK)
            elif art == "eisbox":
                box(d, a + 3, e - 16, c - 3, e, 12, (226, 236, 242), (170, 190, 204)); d.rectangle([a + 6, e - 26, c - 6, e - 18], outline=(120, 150, 170))
            else:
                d.rectangle([a + 3, e - 10, c - 3, e - 4], fill=EISEN0, outline=INK)
                for u in (a + 7, c - 7): d.ellipse([u - 3, e - 5, u + 3, e + 1], fill=INK)
                _kiste(d, a + 5, e - 24, a + 17, e - 10, HOLZ0); _kiste(d, a + 16, e - 22, c - 5, e - 10, (120, 150, 130))
                d.line([(c - 3, e - 10), (c - 1, e - 30)], fill=EISEN0, width=2)
        room.add(e, draw)
    return item


# ====================== Seafood, Markt, Kiosk ======================
def hummerbecken():
    """Glasbecken mit lebenden Hummern (Feldstueck, 2 breit)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "hummerbecken")
        def draw(d, im):
            room.shadow(a, e - 12, c, e)
            d.rectangle([a, e - 10, c, e], fill=HOLZ3, outline=INK); d.rectangle([a, b - 10, c, e - 10], fill=(70, 150, 170), outline=INK)
            d.rectangle([a + 2, b - 8, c - 2, b - 4], fill=(150, 214, 226))
            for i in range(max(2, w * 2)):
                qx, qy = a + 10 + i * (c - a - 20) / max(1, w * 2 - 1), b + 2 + (i % 2) * 8
                d.ellipse([qx - 5, qy - 2, qx + 5, qy + 3], fill=(196, 64, 46), outline=(110, 30, 24)); d.line([(qx - 5, qy), (qx - 9, qy - 3)], fill=(196, 64, 46)); d.line([(qx + 5, qy), (qx + 9, qy - 3)], fill=(196, 64, 46))
            for q in range(int(a) + 6, int(c), 11): d.point((q, b - 2 + (q % 7)), fill=(226, 246, 250))
            d.line([(a + 3, b - 9), (a + 3, e - 12)], fill=(226, 246, 250))
        room.add(e, draw); room.lamp((a + c) / 2, e - 8, 54, 0.6)
    return item


def marktstand(ware="broetchen", tuch=(ROT, WEISS), personal=1, rolle="stand"):
    """Marktstand: Tresen mit Ware, gestreiftes Dach auf vier Pfosten (Deck-Ebene). Personal steht dahinter (Nordseite)."""
    its = [ware] if isinstance(ware, str) else list(ware)
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        for i in range(w): room.spot("tresen", (x + i + 0.5) * T, (y + h - 0.5) * T, its[i * len(its) // w], False, True)
        for i in range(personal): room.spot("personal", a + (c - a) * (i + 0.5) / personal, b + 2, rolle)
        def draw(d, im):
            r = F.rng_of(x, y, 11)
            room.shadow(a, b + 4, c, e)
            for q in (a + 2, c - 3): d.rectangle([q - 2, b - 30, q + 2, e - 2], fill=TEER, outline=INK)
            box(d, a, b + 14, c, e, 14, (214, 186, 140), HOLZ2)
            for q in range(int(a) + 8, int(c), 12): d.line([(q, e - 13), (q, e - 1)], fill=dark(HOLZ2, 0.78))
            n = max(1, int((c - a - 4) / 24))
            for i in range(n): _auflage(d, r, a + 2 + (i + 0.5) * (c - a - 4) / n, b + 7 + (5 if e - b > 44 else 0), its[i % len(its)], i)
        room.add(e, draw)
        def dach(d, im):
            t0, t1 = b - 40, b - 18
            for i, q in enumerate(range(int(a) - 4, int(c) + 4, 8)):
                d.polygon([(q, t0), (min(q + 8, c + 4), t0), (min(q + 8, c + 4), t1), (q, t1)], fill=tuch[i % 2] + (236,))
            d.line([(a - 4, t0), (c + 4, t0)], fill=INK + (255,)); d.line([(a - 4, t1), (c + 4, t1)], fill=INK + (255,))
            for i, q in enumerate(range(int(a) - 4, int(c) + 4, 8)): d.pieslice([q, t1 - 4, min(q + 8, c + 4), t1 + 4], 0, 180, fill=tuch[i % 2] + (236,), outline=INK + (255,))
        room.top(dach); room.lamp((a + c) / 2, e - 4, 60, 0.7)
    return item


def kanalkuehler():
    """Kuehlkorb im Kanalwasser (Feld ist Wasser): Flaschen in einem geschlossenen Edelstahlkorb an der Kette, hinter Glas"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "kanalkuehlung")
        def draw(d, im):
            d.rectangle([a + 1, b + 1, c - 2, e - 2], outline=(206, 210, 216), width=2)
            for i in range(w * h):
                q, v = a + (i % w) * T + 5, b + (i // w) * T + 6
                d.rounded_rectangle([q, v, q + 22, v + 19], 3, fill=(120, 170, 180), outline=(206, 210, 216))
                for k in range(4):
                    cc = [(70, 120, 70), (150, 60, 50), (226, 190, 80), (220, 230, 236)][(k + i) % 4]
                    d.ellipse([q + 2 + k * 5, v + 4, q + 6 + k * 5, v + 8], fill=cc, outline=INK); d.ellipse([q + 2 + k * 5, v + 11, q + 6 + k * 5, v + 15], fill=cc, outline=INK)
                for u in range(q + 2, q + 22, 4): d.line([(u, v + 1), (u, v + 18)], fill=(206, 210, 216))
                d.line([(q + 11, v), (q + 11, b - 6)], fill=EISEN0)
        room.add(b - 400, draw)
        room.top(lambda d, im: (d.rectangle([a + 2, b - 10, c - 3, b + 1], fill=(206, 234, 244, 130), outline=(150, 184, 200, 255)), d.line([(a + 6, b - 7), (c - 20, b - 7)], fill=(255, 255, 255, 200))))
    return item


def eistruhe():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 2, (x + w) * T - 1, (y + h) * T - 2
        for i in range(w): room.spot("tresen", (x + i + 0.5) * T, (y + 0.5) * T, "eis", False, True)
        def draw(d, im):
            r = F.rng_of(x, y, 5)
            room.shadow(a, b, c, e)
            box(d, a, b + 14, c, e, 14, (236, 240, 244), (150, 196, 214)); d.line([(a + 2, e - 4), (c - 2, e - 4)], fill=(250, 250, 250))
            for i in range(w * 2):
                q = a + 4 + i * (c - a - 8) / (w * 2)
                cc = [(250, 236, 200), (240, 170, 190), (140, 96, 70), (170, 220, 170), (250, 214, 120), (190, 210, 240)][(i + x) % 6]
                d.rounded_rectangle([q, b + 3, q + 12, b + 12], 2, fill=(206, 210, 216), outline=(120, 124, 132)); d.ellipse([q + 2, b + 4, q + 10, b + 11], fill=cc)
        room.add(e, draw)
        room.top(lambda d, im: (d.rectangle([a + 2, b - 8, c - 2, b + 3], fill=(206, 234, 244, 120), outline=(150, 184, 200, 255)), ))
    return item


# ====================== Laden ======================
def spantenregal(ware="schiffchen", hoch=60):
    """Rumpfspanten als Regal: gebogene Rippen eines Schiffsrumpfs tragen die Regalboeden (Feldstueck an der Wand, je Feld eine Spante).
    hoch = Pixel ueber dem eigenen Feld: Das Regal fuellt die Wandflaeche dahinter ganz, dort haengt nichts anderes."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        room.spot("regal", (a + c) / 2, (b + e) / 2, ware)
        def draw(d, im):
            r = F.rng_of(x, y, 13)
            room.shadow(a + 2, e - 10, c - 2, e)
            d.rectangle([a + 1, e - 8, c - 1, e], fill=HOLZ3, outline=INK)                         # Kiel
            d.rectangle([a + 2, b - hoch + 6, c - 2, e - 8], fill=(84, 58, 40), outline=INK)
            for v in range(b + 15, b - hoch + 14, -15):
                d.line([(a + 3, v), (c - 3, v)], fill=HOLZ0, width=2)
                n = max(1, int((c - a - 8) / 22))
                for i in range(n): _auflage(d, r, a + 4 + (i + 0.5) * (c - a - 8) / n, v - 6, ware if isinstance(ware, str) else ware[(i + (b - v) // 15) % len(ware)], i)
            for i in range(w + 1):                                                                 # Spanten: nach aussen gebogene Rippen
                q = a + 2 + i * (c - a - 4) / w
                t = b - hoch
                if i in (0, w): d.arc([q - 9, t, q + 9, e - 2], 90 if i == 0 else 270, 270 if i == 0 else 90, fill=HOLZ1, width=3)
                d.line([(q, t + 2), (q, e - 6)], fill=HOLZ0, width=3); d.line([(q + 2, t + 2), (q + 2, e - 6)], fill=HOLZ3)
            d.line([(a + 2, b - hoch + 4), (c - 2, b - hoch + 4)], fill=HOLZ0, width=3)
        room.add(e, draw)
    return item


def modellschiff(glas=True, gross=False):
    """Modellschiff auf einem Sockel, im Glaskasten; gross = Schaustueck ueber zwei Felder"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        m = (a + c) / 2
        room.spot("regal", m, (b + e) / 2, "modellschiff")
        def draw(d, im):
            room.shadow(a + 3, e - 9, c - 3, e)
            d.rectangle([a + 4, e - 12, c - 4, e], fill=HOLZ2, outline=INK); d.line([(a + 5, e - 10), (c - 5, e - 10)], fill=HOLZ0)
            k = 1.7 if gross else 0.8; t = e - 13
            d.polygon([(m - 12 * k, t - 6), (m + 13 * k, t - 6), (m + 9 * k, t), (m - 9 * k, t)], fill=(96, 54, 40), outline=INK); d.line([(m - 11 * k, t - 4), (m + 11 * k, t - 4)], fill=MESSING)
            for u, hh in ((-6 * k, 20), (1 * k, 26), (8 * k, 17)):
                d.line([(m + u, t - 6), (m + u, t - 6 - hh * k)], fill=INK)
                d.polygon([(m + u + 1, t - 5 - hh * k), (m + u + 6 * k, t - 8 - hh * k * 0.35), (m + u + 1, t - 8)], fill=WEISS, outline=(150, 150, 150))
            d.polygon([(m + 1 * k, t - 6 - 26 * k), (m + 6 * k, t - 4 - 26 * k), (m + 1 * k, t - 2 - 26 * k)], fill=ROT)
            if glas: d.rectangle([a + 4, t - 34 * k, c - 4, t + 1], outline=(190, 220, 232)); d.line([(a + 7, t - 4), (a + 14, t - 30 * k)], fill=(236, 246, 250))
        room.add(e, draw)
        if gross: room.lamp(m, e - 20, 60, 0.6)
    return item


def staender(art="muetzen"):
    """muetzen: Muetzenstaender · karten: Fass mit gerollten Seekarten · globus · fernrohr auf Dreibein · steuerrad auf dem Bock"""
    def item(room, x, y, w, h):
        m, e = x * T + 16, (y + 1) * T - 3
        room.spot("regal" if art in ("muetzen", "karten") else "geraet", m, e - 12, {"muetzen": "muetzen", "karten": "seekarten"}.get(art, art))
        def draw(d, im):
            room.shadow(m - 9, e - 7, m + 9, e, 1)
            if art == "muetzen":
                d.rectangle([m - 1, e - 34, m + 1, e - 2], fill=TEER); d.ellipse([m - 7, e - 5, m + 7, e], fill=TEER, outline=INK)
                for k, (u, v, cc) in enumerate(((-7, -30, BLAU), (6, -26, WEISS), (-6, -19, (60, 62, 70)), (7, -14, ROT), (-5, -9, WEISS))):
                    d.ellipse([m + u - 6, e + v, m + u + 6, e + v + 5], fill=cc, outline=INK); d.pieslice([m + u - 5, e + v - 6, m + u + 5, e + v + 4], 180, 360, fill=cc, outline=INK)
                    d.point((m + u, e + v - 3), fill=MESSING)
            elif art == "karten":
                _fass(d, m, e, 1)
                for u, hh in ((-5, 14), (0, 19), (5, 12), (-2, 10)): d.rectangle([m + u - 2, e - 30 - hh, m + u + 2, e - 27], fill=(236, 222, 186), outline=(150, 130, 90))
            elif art == "steuerrad":
                d.polygon([(m - 8, e), (m - 3, e - 22), (m + 3, e - 22), (m + 8, e)], fill=HOLZ2, outline=INK); n = e - 26
                for k in range(8): t = k * math.tau / 8 + 0.2; d.line([(m, n), (m + math.cos(t) * 16, n + math.sin(t) * 16)], fill=HOLZ0, width=3)
                d.ellipse([m - 12, n - 12, m + 12, n + 12], outline=INK, width=5); d.ellipse([m - 11, n - 11, m + 11, n + 11], outline=HOLZ1, width=3); d.ellipse([m - 4, n - 4, m + 4, n + 4], fill=MESSING, outline=INK)
            elif art == "globus":
                d.rectangle([m - 2, e - 12, m + 2, e - 2], fill=HOLZ2, outline=INK); d.ellipse([m - 7, e - 4, m + 7, e], fill=HOLZ2, outline=INK)
                d.ellipse([m - 10, e - 32, m + 10, e - 12], fill=(96, 150, 176), outline=INK); d.polygon([(m - 6, e - 28), (m - 1, e - 30), (m + 2, e - 24), (m - 3, e - 19), (m - 7, e - 22)], fill=(150, 170, 110))
                d.polygon([(m + 3, e - 20), (m + 7, e - 22), (m + 6, e - 15)], fill=(150, 170, 110)); d.arc([m - 12, e - 34, m + 12, e - 10], 300, 120, fill=MESSING, width=2)
            else:
                for u in (-8, 0, 8): d.line([(m, e - 20), (m + u, e - 1)], fill=HOLZ2, width=2)
                d.polygon([(m - 13, e - 28), (m + 9, e - 20), (m + 8, e - 15), (m - 14, e - 23)], fill=MESSING, outline=INK); d.ellipse([m + 6, e - 21, m + 12, e - 14], fill=MESSING2, outline=INK)
        room.add(e, draw)
    return item


# ====================== Kontor, Anleger, Bootshaus ======================
def pult(art="steh"):
    """steh: Stehpult mit Kontorbuch · tresor: eiserner Geldschrank · kartentisch: Tisch mit ausgebreiteter Karte und Zirkel"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        m = (a + c) / 2
        room.spot("geraet", m, (b + e) / 2, {"steh": "stehpult", "tresor": "tresor", "kartentisch": "kartentisch"}[art])
        def draw(d, im):
            room.shadow(a + 3, e - 10, c - 3, e)
            if art == "tresor":
                d.rectangle([a + 4, b - 12, c - 4, e], fill=(54, 66, 62), outline=INK); d.rectangle([a + 7, b - 9, c - 7, e - 3], outline=MESSING2)
                d.ellipse([m - 5, b + 4, m + 5, b + 14], fill=MESSING, outline=INK); d.line([(m, b + 9), (m + 4, b + 6)], fill=INK); d.rectangle([c - 10, b + 2, c - 8, b + 16], fill=MESSING2)
            elif art == "kartentisch":
                box(d, a + 2, b + 12, c - 2, e, 12, HOLZ0, HOLZ2)
                d.rectangle([a + 5, b + 1, c - 5, b + 10], fill=(236, 222, 186), outline=(150, 130, 90))
                d.line([(a + 8, b + 7), (a + 14, b + 3), (a + 22, b + 6), (c - 9, b + 3)], fill=(90, 120, 150)); d.line([(a + 10, b + 4), (a + 18, b + 8)], fill=ROT)
                d.ellipse([c - 14, b + 3, c - 8, b + 9], fill=MESSING, outline=INK); d.line([(a + 7, b + 2), (a + 10, b + 9)], fill=EISEN)
            else:
                d.rectangle([a + 6, b - 4, c - 6, e], fill=HOLZ2, outline=INK); d.polygon([(a + 4, b - 4), (c - 4, b - 4), (c - 4, b - 14), (a + 4, b - 10)], fill=HOLZ0, outline=INK)
                d.polygon([(a + 8, b - 6), (c - 8, b - 8), (c - 8, b - 13), (a + 8, b - 10)], fill=(240, 232, 208), outline=(120, 100, 70))
                d.rectangle([c - 9, b - 18, c - 6, b - 13], fill=(30, 30, 36)); d.line([(c - 8, b - 18), (c - 4, b - 26)], fill=WEISS)
        room.add(e, draw)
    return item


def boot(plaetze=16, bug="w", farbe=(150, 44, 40), name="boot", rand=2):
    """Offenes Fahrgastboot auf dem Wasser (Feldstueck laengs): Sitzbaenke quer, je Bank zwei Plaetze links und rechts des Mittelgangs.
    rand = Pixel Luft an den Laengsseiten. Stelle: boot [x, y, name, plaetze]."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + (rand if h > w else 2), y * T + 4, (x + w) * T - (rand if h > w else 2), (y + h) * T - 4
        quer = h > w
        reihen = plaetze // 4 if (min(w, h) >= 2 and plaetze >= 12) else plaetze // 2
        je = plaetze // reihen
        room.spot("boot", (a + c) / 2, (b + e) / 2 - 4, name, plaetze)          # knapp ueber der Mitte: Der Steg liegt noerdlich
        L = (e - b) if quer else (c - a); B = (c - a) if quer else (e - b)
        sitze = []
        for i in range(reihen):
            t = 22 + (i + 0.5) * (L - 40) / reihen
            for k in range(je):
                s_ = (k + 0.5) / je * (B - 12) + 6
                sitze.append((a + s_, b + t) if quer else (a + (t if bug == "w" else L - t), b + s_))

        def draw(d, im):
            hull = dark(farbe, 0.9)
            if quer:
                pts = [(a + B / 2, b - 2), (c, b + 16), (c, e - 6), (c - 6, e), (a + 6, e), (a, e - 6), (a, b + 16)] if bug in "nw" else [(a + 6, b), (c - 6, b), (c, b + 6), (c, e - 16), (a + B / 2, e + 2), (a, e - 16), (a, b + 6)]
            else:
                pts = [(a - 2, b + B / 2), (a + 16, b), (c - 6, b), (c, b + 6), (c, e - 6), (c - 6, e), (a + 16, e)] if bug == "w" else [(a + 6, b), (c - 16, b), (c + 2, b + B / 2), (c - 16, e), (a + 6, e), (a, e - 6), (a, b + 6)]
            d.polygon([(px, py + 4) for px, py in pts], fill=(20, 40, 52))                      # Schatten im Wasser
            d.polygon(pts, fill=hull, outline=INK)
            inner = [((px - (a + c) / 2) * 0.86 + (a + c) / 2, (py - (b + e) / 2) * 0.86 + (b + e) / 2) for px, py in pts]
            d.polygon(inner, fill=HOLZ0, outline=dark(HOLZ2, 0.8))
            for i in range(reihen):
                t = 22 + (i + 0.5) * (L - 40) / reihen
                if quer: d.rectangle([a + 5, b + t - 4, c - 5, b + t + 3], fill=HOLZ1, outline=INK)
                else:
                    u = a + (t if bug == "w" else L - t); d.rectangle([u - 4, b + 5, u + 3, e - 5], fill=HOLZ1, outline=INK)
            for px, py in sitze: d.rectangle([px - 3, py - 3, px + 3, py + 3], fill=lite(farbe, 40), outline=dark(farbe, 0.6))
            lx, ly = (pts[0][0], pts[0][1] + 6) if (quer and bug in "nw") else (pts[4][0], pts[4][1] - 8) if quer else (pts[0][0] + 8, pts[0][1]) if bug == "w" else (pts[2][0] - 8, pts[2][1])
            d.rectangle([lx - 3, ly - 5, lx + 3, ly + 4], fill=EISEN, outline=INK); d.rectangle([lx - 1, ly - 3, lx + 1, ly + 2], fill=GLUT)            # Laterne am Bug
            d.line([(a + 3, b + 2), (a + 3, b - 4)] if not quer else [(a + 2, b + 8), (a - 4, b + 8)], fill=TAU, width=2)
        room.add(e, draw); room.lamp(*((a + B / 2, b + 6) if quer else (a + 10 if bug == "w" else c - 10, (b + e) / 2)), 40, 0.7)
    return item


def rundboot(farbe=(206, 150, 50)):
    """Gleisfreies Rundboot der Sturmbucht mit sechs Plaetzen im Kreis (Feldstueck 2 x 2 auf dem Wasser). Stelle: boot [x, y, name, plaetze]."""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T; R = min(w, h) * T / 2 - 3
        room.spot("boot", cx, cy, "rundboot", 6)
        pl = [(cx + math.cos(k * math.tau / 6 + 0.52) * (R - 9), cy + math.sin(k * math.tau / 6 + 0.52) * (R - 9)) for k in range(6)]
        def draw(d, im):
            d.ellipse([cx - R, cy - R + 4, cx + R, cy + R + 4], fill=(24, 60, 72))
            d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(40, 44, 52), outline=INK)                    # Gummiwulst
            d.ellipse([cx - R + 4, cy - R + 4, cx + R - 4, cy + R - 4], fill=farbe, outline=INK)
            d.ellipse([cx - R + 9, cy - R + 9, cx + R - 9, cy + R - 9], fill=(84, 88, 96), outline=dark(farbe, 0.6))
            for px, py in pl: d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=(40, 60, 90), outline=INK); d.ellipse([px - 3, py - 4, px + 2, py], fill=(84, 110, 150))
            d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=EISEN0, outline=INK); d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=EISEN)      # Haltering in der Mitte
            d.arc([cx - R + 2, cy - R + 2, cx + R - 2, cy + R - 2], 200, 250, fill=(120, 124, 132), width=2)
        room.add(cy + R, draw)
    return item


def trockner():
    """Ganzkoerper-Trockner am Ausgang: offene Kabine mit Warmluft (rote Heizstaebe), Muenzeinwurf"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "trockner")
        def draw(d, im):
            for i in range(w):
                q = a + i * T
                room.shadow(q + 3, e - 10, q + 29, e)
                d.rectangle([q + 3, b - 22, q + 29, e], fill=(196, 200, 206), outline=INK); d.rectangle([q + 6, b - 18, q + 26, e - 2], fill=(60, 44, 40), outline=INK)
                for v in range(int(b) - 14, int(e) - 4, 6): d.line([(q + 8, v), (q + 24, v)], fill=(255, 120, 60))
                d.rectangle([q + 6, b - 22, q + 26, b - 18], fill=(250, 170, 70)); d.rectangle([q + 26, b - 4, q + 29, b + 4], fill=MESSING, outline=INK)
        room.add(e, draw); room.lamp((a + c) / 2, e, 46, 0.7)
    return item


# ====================== Information, Erste Hilfe, Kinder ======================
def trage():
    """Untersuchungsliege des Erste-Hilfe-Raums (Feldstueck 2 x 1 oder 1 x 2)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 4
        room.spot("liege", (a + c) / 2, (b + e) / 2, 0); room.spot("geraet", (a + c) / 2, (b + e) / 2, "trage")
        def draw(d, im):
            room.shadow(a, b + 4, c, e)
            box(d, a, b + 8, c, e, 8, (240, 244, 246), (150, 156, 164))
            if w >= h: d.rounded_rectangle([a + 3, b + 2, a + 14, e - 10], 2, fill=(206, 226, 236), outline=(150, 170, 180)); d.rectangle([c - 16, b + 1, c - 2, e - 9], fill=(196, 80, 70), outline=(120, 40, 36))
            else: d.rounded_rectangle([a + 3, b + 2, c - 3, b + 12], 2, fill=(206, 226, 236), outline=(150, 170, 180)); d.rectangle([a + 2, e - 22, c - 2, e - 9], fill=(196, 80, 70), outline=(120, 40, 36))
        room.add(e, draw)
    return item


def wandstueck(art="netz"):
    """Wanddeko der Hafenstadt:
    netz · steuerrad · bullauge · seekarte · schiffsbild · ring (Rettungsring) · ruder · fasswand (Faesser mit Zapfhahn) · fenster (Sprossenfenster zum Hafen) ·
    instrumente (Barometer, Uhr, Thermometer) · flaggen · medizin (Verbandsschrank) · schatzkarte · fahrplan · haken (Oelzeug) · laterne ·
    regal (Kontorbuecher) · rohr (Sprachrohr) · steckbrief · eistafel (gemalte Eistueten statt Schrift) · kamin"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + (10 if ph > T else 4), px + pw - 4, py + ph - (14 if ph > T else 6)
        m, n = (a + c) / 2, (b + e) / 2
        if art == "netz":
            for q in range(int(a) - 2, int(c) + 2, 6): d.line([(q, b - 4), (q + 10, e + 6)], fill=(136, 146, 124)); d.line([(q + 10, b - 4), (q, e + 6)], fill=(136, 146, 124))
            d.line([(a - 3, b - 4), (c + 3, b - 4)], fill=TAU2, width=2)
            for k, q in enumerate(range(int(a) + 4, int(c), 16)): d.ellipse([q - 4, b + 6 + (k % 2) * 12, q + 4, b + 14 + (k % 2) * 12], fill=[ROT, (236, 190, 70), (70, 130, 120)][k % 3], outline=INK)
            if pw > 40: d.polygon([(c - 14, e), (c - 10, e - 6), (c - 6, e), (c - 8, e + 5), (c - 12, e + 5)], fill=(226, 130, 90), outline=(150, 70, 40))
        elif art == "steuerrad":
            r = min(pw, ph) / 2 - 8
            for k in range(8): t = k * math.tau / 8; d.line([(m, n), (m + math.cos(t) * (r + 4), n + math.sin(t) * (r + 4))], fill=HOLZ2, width=2)
            d.ellipse([m - r, n - r, m + r, n + r], outline=HOLZ1, width=3); d.ellipse([m - 4, n - 4, m + 4, n + 4], fill=MESSING, outline=INK)
        elif art == "bullauge":
            r = min(pw, ph, 44) / 2 - 5
            d.ellipse([m - r - 3, n - r - 3, m + r + 3, n + r + 3], fill=MESSING, outline=INK); d.ellipse([m - r, n - r, m + r, n + r], fill=(120, 180, 206), outline=MESSING2)
            d.pieslice([m - r, n - r, m + r, n + r], 0, 180, fill=(60, 120, 150)); d.line([(m - r + 3, n - 2), (m - 2, n - r + 3)], fill=(236, 246, 250))
            for k in range(6): t = k * math.tau / 6; d.point((m + math.cos(t) * (r + 2), n + math.sin(t) * (r + 2)), fill=INK)
            room.lamp(m, py + ph + 10, 40, 0.5)
        elif art in ("seekarte", "schatzkarte"):
            d.rectangle([a, b - 2, c, e + 2], fill=(236, 222, 186), outline=HOLZ3); d.rectangle([a - 1, b - 4, c + 1, b - 2], fill=HOLZ2); d.rectangle([a - 1, e + 2, c + 1, e + 4], fill=HOLZ2)
            d.polygon([(a + 4, e - 3), (a + 8, b + 6), (a + (c - a) * 0.4, b + 3), (a + (c - a) * 0.5, n), (a + (c - a) * 0.3, e - 2)], fill=(206, 196, 150), outline=(120, 110, 80))
            d.polygon([(c - 5, b + 4), (c - (c - a) * 0.3, b + 5), (c - (c - a) * 0.25, e - 4), (c - 6, e - 6)], fill=(206, 196, 150), outline=(120, 110, 80))
            for q in range(int(a) + 6, int(c) - 4, 9): d.line([(q, b), (q, e)], fill=(214, 200, 160))
            if art == "schatzkarte":
                pts = [(a + 9, e - 6), (a + (c - a) * 0.35, n + 2), (m, b + 8), (c - (c - a) * 0.28, n)]
                for p0, p1 in zip(pts, pts[1:]):
                    for k in range(4): d.point((p0[0] + (p1[0] - p0[0]) * k / 4, p0[1] + (p1[1] - p0[1]) * k / 4), fill=ROT)
                x_, y_ = pts[-1]; d.line([(x_ - 3, y_ - 3), (x_ + 3, y_ + 3)], fill=ROT, width=2); d.line([(x_ - 3, y_ + 3), (x_ + 3, y_ - 3)], fill=ROT, width=2)
                room.lamp(m, py + ph + 10, 46, 0.6)
            else:
                d.ellipse([c - 16, e - 14, c - 6, e - 4], outline=(120, 100, 70)); d.line([(c - 11, e - 15), (c - 11, e - 3)], fill=(120, 100, 70)); d.line([(c - 17, e - 9), (c - 5, e - 9)], fill=(120, 100, 70))
        elif art == "schiffsbild":
            d.rectangle([a, b, c, e], fill=MESSING2, outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 3], fill=(150, 190, 206)); d.rectangle([a + 3, n + 3, c - 3, e - 3], fill=(50, 96, 120))
            d.polygon([(m - 9, n + 3), (m + 10, n + 3), (m + 7, n + 7), (m - 7, n + 7)], fill=(70, 44, 34)); d.line([(m, n + 3), (m, b + 5)], fill=INK)
            d.polygon([(m + 1, b + 6), (m + 8, n + 1), (m + 1, n + 1)], fill=WEISS); d.polygon([(m - 1, b + 8), (m - 7, n + 1), (m - 1, n + 1)], fill=WEISS)
        elif art == "ring":
            r = min(pw, ph, 40) / 2 - 5
            d.ellipse([m - r, n - r, m + r, n + r], fill=WEISS, outline=INK); d.ellipse([m - r + 6, n - r + 6, m + r - 6, n + r - 6], fill=inroom.WALLS[room.wallstyle][0], outline=INK)
            for t in (0.78, 2.36, 3.93, 5.5): d.line([(m + math.cos(t) * (r - 6), n + math.sin(t) * (r - 6)), (m + math.cos(t) * r, n + math.sin(t) * r)], fill=ROT, width=4)
        elif art == "ruder":
            for sgn in (-1, 1):
                d.line([(m - sgn * (pw / 2 - 6), e + 2), (m + sgn * (pw / 2 - 10), b)], fill=HOLZ0, width=3)
                d.ellipse([m + sgn * (pw / 2 - 10) - 4, b - 6, m + sgn * (pw / 2 - 10) + 4, b + 8], fill=HOLZ1, outline=INK)
        elif art == "fasswand":
            for k, q in enumerate(range(int(a) + 12, int(c) - 8, 26)):
                d.ellipse([q - 12, n - 12, q + 12, n + 12], fill=HOLZ2, outline=INK); d.ellipse([q - 9, n - 9, q + 9, n + 9], fill=HOLZ0, outline=dark(HOLZ2, 0.7))
                d.line([(q - 9, n), (q + 9, n)], fill=dark(HOLZ1, 0.8)); d.rectangle([q - 2, n + 3, q + 2, n + 8], fill=MESSING, outline=INK); d.rectangle([q - 1, n + 8, q + 1, n + 12], fill=MESSING2)
        elif art == "fenster":
            d.rectangle([a - 1, b - 3, c + 1, e + 3], fill=HOLZ3, outline=INK); d.rectangle([a + 2, b, c - 2, e], fill=(170, 206, 226))
            d.rectangle([a + 2, n + 2, c - 2, e], fill=(70, 130, 150)); d.rectangle([a + 2, n - 1, c - 2, n + 2], fill=(120, 100, 84))
            for k, q in enumerate(range(int(a) + 8, int(c) - 4, 15)): d.line([(q, n - 1), (q, b + 3 + (k % 2) * 4)], fill=(60, 50, 44)); d.line([(q - 4, b + 8 + (k % 2) * 4), (q + 4, b + 8 + (k % 2) * 4)], fill=(60, 50, 44))
            q = a + 2
            while q <= c - 1: d.line([(q, b), (q, e)], fill=HOLZ3, width=2); q += max(10, (c - a - 4) / max(1, round((c - a) / 13)))
            d.line([(a + 2, n - 6), (c - 2, n - 6)], fill=HOLZ3); d.rectangle([a - 2, e + 3, c + 2, e + 5], fill=HOLZ1, outline=INK)
            room.lamp(m + 6, py + ph + 14, max(46, (c - a) * 0.6), 0.6)
        elif art == "instrumente":
            for k, q in enumerate((a + (c - a) * 0.22, m, c - (c - a) * 0.22)):
                d.ellipse([q - 7, n - 9, q + 7, n + 5], fill=MESSING, outline=INK); d.ellipse([q - 5, n - 7, q + 5, n + 3], fill=(246, 240, 220))
                t = (k * 2.1 + 0.6); d.line([(q, n - 2), (q + math.cos(t) * 4, n - 2 + math.sin(t) * 4)], fill=ROT if k == 1 else INK)
        elif art == "flaggen":
            d.line([(a - 2, b), (c + 2, b + 5)], fill=TAU2)
            for k, q in enumerate(range(int(a) + 2, int(c) - 6, 11)):
                cc = [ROT, (236, 190, 70), BLAU, WEISS, (40, 130, 90)][k % 5]; v = b + 1 + (q - a) * 5 / max(1, c - a)
                d.polygon([(q, v), (q + 9, v + 1), (q + 9, v + 12), (q, v + 11)], fill=cc, outline=INK)
                if k % 2: d.rectangle([q + 3, v + 4, q + 6, v + 8], fill=WEISS if cc != WEISS else BLAU)
        elif art == "medizin":
            d.rectangle([a + 2, b, c - 2, e], fill=(246, 246, 244), outline=INK); d.line([(m, b), (m, e)], fill=(170, 170, 170))
            d.rectangle([m - 2, n - 7, m + 2, n + 7], fill=(60, 160, 90)); d.rectangle([m - 7, n - 2, m + 7, n + 2], fill=(60, 160, 90))
        elif art == "fahrplan":
            d.rectangle([a, b - 2, c, e + 2], fill=(34, 44, 40), outline=MESSING2, width=2)
            for k, v in enumerate(range(int(b) + 3, int(e) - 2, 6)):
                d.rectangle([a + 4, v, a + 10, v + 3], fill=(236, 200, 90)); d.line([(a + 14, v + 1), (a + 14 + (c - a - 24) * (0.5 + 0.4 * N.hash2(k, int(a), 5)), v + 1)], fill=(226, 226, 214)); d.rectangle([c - 9, v, c - 4, v + 3], fill=(120, 200, 150))
        elif art == "haken":
            d.line([(a, b + 2), (c, b + 2)], fill=HOLZ2, width=3)
            for k, q in enumerate(range(int(a) + 7, int(c) - 4, 13)):
                cc = [(226, 180, 50), (40, 60, 90), (226, 180, 50)][k % 3]
                d.polygon([(q - 5, b + 4), (q + 5, b + 4), (q + 7, e + 4), (q - 7, e + 4)], fill=cc, outline=INK); d.line([(q, b + 5), (q, e + 3)], fill=dark(cc, 0.7))
        elif art == "laterne":
            d.rectangle([m - 2, n - 14, m + 2, n - 10], fill=EISEN); d.rectangle([m - 6, n - 10, m + 6, n + 6], fill=EISEN, outline=INK); d.rectangle([m - 4, n - 8, m + 4, n + 4], fill=GLUT); d.line([(m, n - 8), (m, n + 4)], fill=EISEN)
            room.lamp(m, py + ph + 10, 60, 0.9)
        elif art == "regal":
            d.rectangle([a - 1, b - 2, c + 1, e + 4], fill=HOLZ3, outline=INK)
            for v in range(int(b) + 10, int(e) + 4, 12):
                d.line([(a, v), (c, v)], fill=HOLZ0, width=2); q = a + 2
                while q < c - 4:
                    hh = 6 + int(N.hash2(int(q), v, 3) * 4); cc = [(112, 44, 40), (44, 72, 60), (60, 60, 90), (150, 110, 60), (84, 60, 44)][int(N.hash2(int(q), v, 4) * 5) % 5]
                    d.rectangle([q, v - hh, q + 3, v - 1], fill=cc); d.point((q + 1, v - hh + 2), fill=MESSING); q += 5
        elif art == "rohr":
            d.line([(m, py + 2), (m, n + 2)], fill=MESSING2, width=4); d.line([(m, n + 2), (m + 6, n + 8)], fill=MESSING2, width=4)
            d.polygon([(m + 2, n + 4), (m + 14, n + 4), (m + 16, n + 16), (m + 4, n + 14)], fill=MESSING, outline=INK); d.ellipse([m + 5, n + 9, m + 15, n + 17], fill=(60, 44, 30), outline=MESSING0)
            for v in (py + 8, n - 6): d.rectangle([m - 3, v, m + 3, v + 2], fill=MESSING0)
        elif art == "kamin":
            d.rectangle([a - 2, b - 4, c + 2, py + ph - 1], fill=(112, 104, 98), outline=INK)
            for k, v in enumerate(range(int(b) + 2, int(py + ph) - 4, 7)):
                d.line([(a - 1, v), (c + 1, v)], fill=(80, 74, 70))
                for q in range(int(a) + (k % 2) * 6, int(c), 12): d.line([(q, v - 6), (q, v)], fill=(80, 74, 70))
            d.rectangle([a - 3, b - 8, c + 3, b - 3], fill=HOLZ1, outline=INK); f = py + ph - 3
            d.pieslice([m - 9, n - 4, m + 9, n + 14], 180, 360, fill=(26, 20, 18)); d.rectangle([m - 9, n + 5, m + 9, f], fill=(26, 20, 18))
            for u, hh, cc in ((-5, 9, (255, 120, 40)), (4, 11, (255, 120, 40)), (0, 14, (255, 176, 60)), (0, 7, (255, 236, 150))): d.polygon([(m + u - 4, f - 2), (m + u, f - 2 - hh), (m + u + 4, f - 2)], fill=cc)
            d.line([(m - 8, f - 1), (m + 8, f - 1)], fill=HOLZ3, width=3); d.rectangle([m - 8, b - 13, m - 5, b - 8], fill=MESSING, outline=INK); d.polygon([(m + 2, b - 8), (m + 10, b - 8), (m + 8, b - 5)], fill=HOLZ2)
            room.lamp(m, py + ph + 6, 96, 1.2)
        elif art == "eistafel":
            d.rectangle([a, b - 2, c, e + 2], fill=(36, 52, 62), outline=HOLZ1, width=2)
            for k, cc in enumerate(((250, 236, 200), (240, 170, 190), (140, 96, 70), (170, 220, 170))):
                q, v = a + 7 + (k % 2) * 11, b + 8 + (k // 2) * 17
                d.polygon([(q - 3, v), (q + 3, v), (q, v + 9)], fill=(226, 180, 110), outline=INK); d.ellipse([q - 4, v - 6, q + 4, v + 2], fill=cc, outline=INK)
            d.line([(a + 4, e - 1), (c - 4, e - 1)], fill=(236, 200, 90))
        elif art == "steckbrief":
            for k, q in enumerate(range(int(a) + 2, int(c) - 12, 18)):
                d.rectangle([q, b + (k % 2) * 3, q + 14, b + 20 + (k % 2) * 3], fill=(236, 222, 186), outline=(120, 100, 70))
                d.ellipse([q + 4, b + 3 + (k % 2) * 3, q + 10, b + 10 + (k % 2) * 3], fill=(60, 50, 44)); d.polygon([(q + 2, b + 15 + (k % 2) * 3), (q + 7, b + 10 + (k % 2) * 3), (q + 12, b + 15 + (k % 2) * 3)], fill=(60, 50, 44))
                d.line([(q + 3, b + 18 + (k % 2) * 3), (q + 11, b + 18 + (k % 2) * 3)], fill=(110, 100, 90))
    return deco


# ====================== Leuchtturm ======================
def kompassrose(room, cx, cy, r):
    """Kompassrose als Einlegearbeit im Boden (Mitte und Radius in Pixeln)"""
    def draw(d, im):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=MESSING2, width=2); d.ellipse([cx - r + 5, cy - r + 5, cx + r - 5, cy + r - 5], outline=dark(MESSING2, 0.8))
        for k in range(8):
            t = k * math.tau / 8 - math.pi / 2; L = r - 6 if k % 2 == 0 else (r - 6) * 0.55
            p0 = (cx + math.cos(t) * L, cy + math.sin(t) * L); p1 = (cx + math.cos(t + 0.5) * 6, cy + math.sin(t + 0.5) * 6); p2 = (cx + math.cos(t - 0.5) * 6, cy + math.sin(t - 0.5) * 6)
            d.polygon([p0, p1, (cx, cy)], fill=ROT if k == 0 else (70, 60, 54)); d.polygon([p0, p2, (cx, cy)], fill=MESSING0 if k % 2 == 0 else MESSING)
        d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=MESSING, outline=INK)
    room.add(-900, draw)


def ringplaetze(cx, cy, r, n, luecken=()):
    """n Plaetze auf einem Kreis (Pixel), gleichmaessig ausserhalb der luecken (Winkelbereiche in Grad) -> [(x, y, Winkel)]"""
    offen = [g for g in range(360) if not any((a <= g <= b) if a <= b else (g >= a or g <= b) for a, b in luecken)]
    winkel = [offen[int((i + 0.5) * len(offen) / n)] for i in range(n)]
    return [(cx + math.cos(math.radians(g)) * r, cy + math.sin(math.radians(g)) * r, g) for g in winkel]


def sitzring(room, cx, cy, r, n, luecken=(), farbe=(150, 44, 40)):
    """n Sitze auf einem Kreis, Blick nach aussen (Mitte und Radius in Pixeln), siehe ringplaetze. Stelle sitz je Platz."""
    plaetze = ringplaetze(cx, cy, r, n, luecken); winkel = [g for _, _, g in plaetze]
    for px, py, _ in plaetze: room.spot("sitz", px, py)
    def draw(d, im):
        for g in sorted(winkel, key=lambda g: math.sin(math.radians(g))):
            t = math.radians(g); px, py = cx + math.cos(t) * r, cy + math.sin(t) * r
            bx, by = cx + math.cos(t) * (r - 8), cy + math.sin(t) * (r - 8)                    # Lehne innen, Blick nach aussen
            d.ellipse([bx - 6, by - 6, bx + 6, by + 6], fill=dark(farbe, 0.62), outline=INK)
            d.ellipse([px - 7, py - 7, px + 7, py + 7], fill=farbe, outline=INK); d.ellipse([px - 4, py - 5, px + 1, py - 1], fill=lite(farbe, 44))
    room.add(cy, draw)


def leuchte():
    """Leuchtfeuer: grosse Linse aus Glasringen in Messingfassung auf einem Sockel (Feldstueck 2 x 2), Lichtkegel auf der Deck-Ebene"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T
        room.spot("leuchtfeuer", cx, cy + h * T / 2 + 10); room.spot("geraet", cx, cy, "leuchtfeuer")
        def draw(d, im):
            room.shadow(cx - 26, cy + 4, cx + 26, cy + 26, 1)
            d.ellipse([cx - 28, cy + 2, cx + 28, cy + 28], fill=EISEN, outline=INK); d.ellipse([cx - 24, cy - 2, cx + 24, cy + 22], fill=MESSING2, outline=INK)
            d.rectangle([cx - 22, cy - 40, cx + 22, cy + 10], fill=(214, 236, 240), outline=INK)
            for v in range(int(cy) - 38, int(cy) + 8, 6): d.arc([cx - 22, v - 4, cx + 22, v + 8], 0, 180, fill=(150, 196, 206), width=2)
            d.ellipse([cx - 9, cy - 26, cx + 9, cy - 6], fill=(255, 246, 200), outline=(250, 214, 110), width=2); d.ellipse([cx - 4, cy - 20, cx + 4, cy - 12], fill=(255, 255, 255))
            for u in (-22, -11, 0, 11, 22): d.line([(cx + u, cy - 40), (cx + u, cy + 10)], fill=MESSING, width=2)
            d.ellipse([cx - 24, cy - 48, cx + 24, cy - 34], fill=MESSING, outline=INK); d.ellipse([cx - 6, cy - 54, cx + 6, cy - 44], fill=MESSING2, outline=INK)
        room.add(cy + 28, draw); room.lamp(cx, cy, 190, 1.4); room.lamp(cx, cy - 10, 80, 1.2)
        def strahl(d, im):
            for sgn in (-1, 1):
                d.polygon([(cx + sgn * 20, cy - 22), (cx + sgn * 260, cy - 70), (cx + sgn * 260, cy + 30)], fill=(255, 244, 190, 34))
                d.polygon([(cx + sgn * 20, cy - 20), (cx + sgn * 260, cy - 40), (cx + sgn * 260, cy + 4)], fill=(255, 250, 220, 40))
        room.top(strahl)
    return item


def glaswand(room, zellen):
    """Fenster rundum: Glasband mit Sprossen und Spiegelungen ueber den Kronenfeldern der Aussenwand (zellen = Wandfelder); hindurch sieht man, was
    moebel_hafen_ausblick.vogelblick darunter gemalt hat"""
    Z = set(zellen)
    def draw(d, im):
        for (x, y) in Z:
            a, b = x * T, y * T
            if room.facerow(x, y) or room.g[y][x] != "#": continue
            d.line([(a + 3, b + T - 6), (a + T - 8, b + 4)], fill=(226, 244, 250)); d.line([(a + 12, b + T - 5), (a + T - 4, b + 9)], fill=(206, 232, 244))
            for dx, dy, seg in ((1, 0, [(a + T - 1, b), (a + T - 1, b + T - 1)]), (-1, 0, [(a, b), (a, b + T - 1)]), (0, 1, [(a, b + T - 1), (a + T - 1, b + T - 1)]), (0, -1, [(a, b), (a + T - 1, b)])):
                if (x + dx, y + dy) not in Z: d.line(seg, fill=MESSING2, width=3)
            d.rectangle([a, b, a + T - 1, b + T - 1], outline=(206, 232, 244)); d.point([(a, b), (a + T - 1, b), (a, b + T - 1), (a + T - 1, b + T - 1)], fill=MESSING)
    room.add(-800, draw)


# ====================== Ufer und Dach ======================
def kaikante(room):
    """Kante zwischen Boden und Wasser: Kaimauer mit Bohlen (im Fels nur die Stufe) an der Nordseite des Wassers, Randbalken an den anderen Seiten. Farbe nach dem Boden daneben."""
    nass = lambda x, y: 0 <= x < room.w and 0 <= y < room.h and room.kind[y][x] in ("kanal", "hafenwasser")
    def boden(x, y):
        k = room.kind[y][x] if 0 <= x < room.w and 0 <= y < room.h else "void"
        return None if k in ("void", "wall") or nass(x, y) else inroom.FLOORS[k]
    def draw(d, im):
        for y in range(room.h):
            for x in range(room.w):
                if not nass(x, y): continue
                a, b, c, e = x * T, y * T, x * T + T - 1, y * T + T - 1
                f = boden(x, y - 1)
                if f:
                    d.rectangle([a, b, c, b + 9], fill=dark(f[2], 0.72)); d.line([(a, b), (c, b)], fill=lite(f[0], 10)); d.line([(a, b + 1), (c, b + 1)], fill=dark(f[2], 0.5))
                    for q in (a + 5, a + 21) if room.kind[y - 1][x] != "fels" else (): d.rectangle([q, b + 2, q + 3, b + 13], fill=dark(f[2], 0.5)); d.point((q + 1, b + 4), fill=f[1])
                    d.line([(a, b + 10), (c, b + 10)], fill=(12, 26, 34))
                for f, q, w in ((boden(x - 1, y), a, 1), (boden(x + 1, y), c, -1)):
                    if f: d.line([(q, b), (q, e)], fill=lite(f[0], 6)); d.line([(q + w, b), (q + w, e)], fill=dark(f[2], 0.55)); d.line([(q + 2 * w, b), (q + 2 * w, e)], fill=dark(f[2], 0.55))
                f = boden(x, y + 1)
                if f: d.line([(a, e), (c, e)], fill=lite(f[0], 14)); d.line([(a, e - 1), (c, e - 1)], fill=dark(f[2], 0.6))
    room.add(-870, draw)


def dachrand(room):
    """Dachterrasse: Kronenfelder der Aussenwand als Schieferdach mit Messingreling. Was ausserhalb liegt, malt moebel_hafen_ausblick.umgebung nach der JSON."""
    kante = []
    for y in range(room.h):
        for x in range(room.w):
            if room.kind[y][x] != "wall" or room.facerow(x, y): continue
            for dx, dy in ((1, 0), (-1, 0), (0, -1)):
                if 0 <= x + dx < room.w and 0 <= y + dy < room.h and room.kind[y + dy][x + dx] not in ("wall", "void"): kante.append((x, y, dx, dy))
    def grund(d, im):
        Y, X = np.mgrid[0:room.h * T, 0:room.w * T]
        m = np.array([[room.kind[y][x] == "wall" and not room.facerow(x, y) for x in range(room.w)] for y in range(room.h)])[Y // T, X // T]
        arr = np.asarray(im).copy(); rgb = arr[..., :3]
        r = Y // 8; xo = X + (r % 2) * 6
        rgb[m] = (74, 82, 96); rgb[m & (N.hash2(xo // 12, r, 665) > 0.6)] = (86, 94, 108); rgb[m & ((Y % 8 == 0) | (xo % 12 == 0))] = (50, 56, 68)
        im.paste(Image.fromarray(arr, "RGBA"))
    room.add(-900, grund)
    def quer(d, a, b, al=()):
        d.rectangle([a, b - 13, a + T - 1, b - 11], fill=MESSING + al); d.line([(a, b - 5), (a + T - 1, b - 5)], fill=MESSING2 + al)
        for q in (a + 1, a + 16): d.rectangle([q, b - 14, q + 2, b + 1], fill=HOLZ3 + al); d.point((q + 1, b - 15), fill=MESSING0 + al)
    def seiten(d, im):
        for x, y, dx, dy in kante:
            if dx:
                q = (x + 1) * T - 3 if dx > 0 else x * T
                d.rectangle([q, y * T, q + 2, y * T + T - 1], fill=MESSING, outline=MESSING2)
                for v in (y * T + 6, y * T + 22): d.rectangle([q - 1, v - 6, q + 3, v + 2], fill=HOLZ3, outline=INK); d.point((q + 1, v - 7), fill=MESSING0)
    room.add(-880, seiten)
    def vorn(d, im):                                    # die Reling im Sueden steht vor den Leuten
        for x, y, dx, dy in kante:
            if dy: quer(d, x * T, y * T, (255,))
    room.top(vorn)


# ====================== Durchgaenge, Tore ======================
def durchgang(art="kulisse", farbe=None):
    """Begehbares Feld in einer Wandluecke (Legende: walk=True). kulisse = Tuer, die nach Kulisse aussieht (Bretterwand mit aufgemaltem Kistenstapel
    und Netz, nur die Angeln verraten sie) · schwing = Schwingtuer der Kueche · kordel = Messingstaender mit Kordel · vorhang = Segeltuch · klappe = Thekenklappe (farbe = Platte).
    Das Tuerblatt haengt auf der Deck-Ebene: Wer durchgeht, verschwindet dahinter."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot({"kulisse": "kulissentuer", "schwing": "kuechentuer", "kordel": "einlass", "klappe": "klappe"}.get(art, "vorhang"), (a + c) / 2, (b + e) / 2)
        col = farbe or {"kulisse": inroom.WALLS[room.wallstyle][0], "schwing": (176, 180, 188), "vorhang": (226, 214, 184)}.get(art, MESSING)
        if art == "klappe":
            def platte(d, im):
                d.rectangle([a, b + 2, c - 1, e - 15], fill=col, outline=INK); d.rectangle([a + 2, b + 4, c - 3, e - 17], outline=dark(col, 0.82))
                d.rectangle([a, e - 15, c - 1, e - 11], fill=dark(col, 0.6), outline=INK)                    # darunter offen: Man sieht den Boden
                for v in (b + 5, e - 21): d.rectangle([a + 1, v, a + 5, v + 3], fill=MESSING, outline=MESSING2)
            room.add(b - 700, platte); return
        room.add(b - 700, lambda d, im: d.rectangle([a, e - 5, c - 1, e - 1], fill=dark(col, 0.6)) if art != "kordel" else None)
        if art == "kordel":
            def draw(d, im):
                for q in (a + 5, c - 6): d.rectangle([q - 1, b + 6, q + 1, b + 24], fill=MESSING2); d.ellipse([q - 3, b + 2, q + 3, b + 8], fill=MESSING, outline=INK); d.ellipse([q - 4, b + 22, q + 4, b + 27], fill=MESSING2, outline=INK)
                d.arc([a + 5, b - 2, c - 6, b + 18], 0, 180, fill=(150, 30, 40), width=3)
            room.add(b + 26, draw); return

        def blatt(d, im):
            t0, t1 = b - 22, b + 9
            d.rectangle([a, t0, c - 1, t1], fill=col + (255,), outline=INK + (255,))
            if art == "kulisse":
                for q in range(int(a) + 6, int(c), 8): d.line([(q, t0 + 1), (q, t1 - 1)], fill=dark(col, 0.84) + (255,))
                d.rectangle([a + 4, t1 - 14, a + 14, t1 - 2], fill=HOLZ0 + (255,), outline=INK + (255,)); d.rectangle([a + 12, t1 - 11, a + 22, t1 - 2], fill=HOLZ1 + (255,), outline=INK + (255,))
                d.line([(a + 4, t1 - 14), (a + 14, t1 - 2)], fill=dark(HOLZ0, 0.7) + (255,))
                for q in range(int(a) + 16, int(c) - 2, 5): d.line([(q, t0 + 2), (q + 6, t0 + 14)], fill=(136, 146, 124, 255)); d.line([(q + 6, t0 + 2), (q, t0 + 14)], fill=(136, 146, 124, 255))
                for v in (t0 + 4, t1 - 5): d.rectangle([c - 4, v, c - 2, v + 3], fill=EISEN + (255,))
            elif art == "schwing":
                d.line([((a + c) // 2, t0), ((a + c) // 2, t1)], fill=INK + (255,))
                for q in ((a + c) // 2 - 9, (a + c) // 2 + 3): d.ellipse([q, t0 + 5, q + 6, t0 + 13], fill=(190, 226, 238, 255), outline=INK + (255,))
                d.rectangle([a + 1, t1 - 6, c - 2, t1 - 1], fill=(120, 124, 132, 255))
            else:
                for q in range(int(a) + 3, int(c), 5): d.line([(q, t0 + 1), (q, t1 - 1)], fill=dark(col, 0.86) + (255,))
                d.line([(a - 1, t0), (c, t0)], fill=MESSING2 + (255,), width=2)
        room.top(blatt)
    return item


def messlatte(cm=100):
    """Messlatte am Einlass (Mindestgroesse): gestreifter Pfosten mit Querholz"""
    def item(room, x, y, w, h):
        m, e = x * T + 16, (y + 1) * T - 3
        room.spot("geraet", m, e - 12, "messlatte", cm)
        def draw(d, im):
            room.shadow(m - 5, e - 4, m + 5, e, 1)
            for k in range(6): d.rectangle([m - 2, e - 6 - k * 5, m + 2, e - 1 - k * 5], fill=ROT if k % 2 else WEISS)
            d.rectangle([m - 2, e - 31, m + 2, e], outline=INK); d.rectangle([m - 10, e - 24, m + 10, e - 21], fill=MESSING, outline=INK); d.ellipse([m - 6, e - 4, m + 6, e], fill=TEER, outline=INK)
        room.add(e, draw)
    return item


def bootstor(room, zellen, wasser="hafenwasser"):
    """Tor fuers Boot in der Aussenwand: Die Wandfelder (Krone) werden als Wasser unter einem Balken gemalt"""
    Z = list(zellen); c0, c1, c2 = inroom.FLOORS[wasser]
    def draw(d, im):
        for (x, y) in Z:
            a, b = x * T, y * T
            d.rectangle([a, b, a + T - 1, b + T - 1], fill=c1)
            for v in range(b + 5, b + T - 2, 7): d.line([(a + 3 + (v % 3) * 2, v), (a + 14 + (v % 5), v)], fill=c0)
            d.rectangle([a, b, a + T - 1, b + 6], fill=TEER, outline=INK); d.rectangle([a, b + T - 5, a + T - 1, b + T - 1], fill=dark(c2, 0.7))
            for q in (a + 2, a + T - 5): d.rectangle([q, b, q + 2, b + T - 1], fill=HOLZ3)
    room.add(-850, draw)


# ====================== Licht ======================
def haengelaterne(room, px, py, r=78, k=1.0):
    """Schiffslaterne aus Messing an der Decke (Deck-Ebene) mit warmem Lichtkreis; Mitte in Pixeln"""
    def draw(d, im):
        a, b = px, py - 24
        d.line([(a, b - 12), (a, b - 6)], fill=(60, 50, 40, 255), width=2)
        d.ellipse([a - 11, b - 9, a + 11, b + 11], fill=(255, 214, 120, 70))
        d.polygon([(a - 6, b - 6), (a + 6, b - 6), (a + 8, b + 6), (a - 8, b + 6)], fill=MESSING + (255,), outline=INK + (255,))
        d.polygon([(a - 4, b - 4), (a + 4, b - 4), (a + 6, b + 4), (a - 6, b + 4)], fill=(255, 236, 170, 255))
        d.line([(a, b - 4), (a, b + 4)], fill=MESSING2 + (255,)); d.ellipse([a - 1, b - 1, a + 2, b + 2], fill=(255, 255, 240, 255))
        d.rectangle([a - 4, b - 9, a + 4, b - 6], fill=MESSING2 + (255,), outline=INK + (255,)); d.rectangle([a - 7, b + 6, a + 7, b + 8], fill=MESSING2 + (255,), outline=INK + (255,))
    room.top(draw)
    room.lamp(px, py + 6, r, k)


def lichterkette(room, x0, y0, x1, y1, n=14):
    """Lichterkette von Feld zu Feld (Kommazahl) auf der Deck-Ebene, haengt durch"""
    def draw(d, im):
        pts = []
        for i in range(n + 1):
            t = i / n; pts.append(((x0 + (x1 - x0) * t) * T, (y0 + (y1 - y0) * t) * T + math.sin(t * math.pi) * 14))
        d.line(pts, fill=(50, 44, 40, 255))
        for i, (qx, qy) in enumerate(pts[1:-1]):
            d.ellipse([qx - 5, qy - 2, qx + 5, qy + 8], fill=(255, 226, 150, 60)); d.ellipse([qx - 2, qy + 1, qx + 2, qy + 6], fill=(255, 236, 170, 255), outline=(170, 130, 60, 255))
    room.top(draw)
    for i in range(1, n, 3):
        t = i / n; room.lamp((x0 + (x1 - x0) * t) * T, (y0 + (y1 - y0) * t) * T + 20, 46, 0.5)


# ====================== Klavier, Ausgabefenster ======================
def klavier():
    """Kneipenklavier aus dunklem Holz, ein Feld breit: Rueckwand zum Gastraum (Norden), Tasten nach Sueden, dort sitzt der Spieler auf dem Hocker im Feld
    darunter. Stelle: buehne [x, y, „klavier“] auf dem Hockerfeld."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T, (x + w) * T - 2, (y + h) * T - 2; m = (a + c) / 2
        room.spot("geraet", m, (b + e) / 2, "klavier"); room.spot("buehne", m, e + 14, "klavier")
        def draw(d, im):
            room.shadow(a, e - 12, c, e)
            d.rectangle([a, b - 16, c, e], fill=(92, 58, 40), outline=INK); d.rectangle([a - 1, b - 19, c + 1, b - 14], fill=HOLZ1, outline=INK)      # Kasten und Deckel
            d.rectangle([a + 3, b - 11, c - 3, b + 6], outline=(66, 40, 28)); d.rectangle([a + 9, b - 8, c - 9, b + 2], fill=(236, 226, 200), outline=(120, 100, 70))
            for v in (b - 5, b - 2): d.line([(a + 11, v), (c - 11, v)], fill=(90, 80, 70))                                                        # Notenblatt
            for q in (a + 5, c - 5): d.line([(q - 2, b - 2), (q + 2, b - 2)], fill=MESSING); d.rectangle([q - 1, b - 8, q + 1, b - 3], fill=WEISS); d.point((q, b - 10), fill=GLUT)
            d.rectangle([a - 1, b + 9, c + 1, b + 18], fill=HOLZ1, outline=INK); d.rectangle([a + 1, b + 10, c - 1, b + 16], fill=(246, 242, 228), outline=INK)
            for k, q in enumerate(range(int(a) + 4, int(c) - 1, 3)):
                d.line([(q, b + 11), (q, b + 15)], fill=(170, 166, 154))
                if k % 7 not in (2, 6): d.rectangle([q, b + 11, q + 1, b + 13], fill=(26, 24, 26))
            for q in (m - 3, m + 2): d.rectangle([q, e - 3, q + 1, e], fill=MESSING)
        room.add(e, draw)
        def hocker(d, im):
            room.shadow(m - 7, e + 14, m + 7, e + 20, 1); d.line([(m, e + 14), (m, e + 21)], fill=INK, width=2); d.ellipse([m - 8, e + 7, m + 8, e + 18], fill=HOLZ2, outline=INK); d.ellipse([m - 6, e + 8, m + 6, e + 15], fill=ROT, outline=dark(ROT, 0.6))
        room.add(e + 1, hocker); room.lamp(m, b, 44, 0.6)
    return item


def ausgabefenster(farbe=(236, 232, 220)):
    """Abholfenster fuer Vorbestellungen in einer Thekenreihe (ein Feld): Brett mit gepackten Tueten, Pfosten und Sturz mit Leuchtziffern auf der Deck-Ebene.
    Von der Kueche (Westen) hinein, vom Gastraum (Osten) heraus."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T, (x + w) * T - 2, (y + h) * T - 2
        room.spot("tresen", (a + c) / 2, (b + e) / 2, "vorbestellung", False, True)
        def draw(d, im):
            room.shadow(a, b + 4, c, e); box(d, a, b + 12, c, e, 12, (214, 186, 140), farbe)
            for q in range(int(a) + 7, int(c), 8): d.line([(q, e - 11), (q, e - 1)], fill=dark(farbe, 0.84))
            for k, q in enumerate((a + 7, a + 15, a + 23)): d.rectangle([q - 3, b + 3 + k % 2, q + 3, b + 12 + k % 2], fill=(214, 190, 150), outline=INK); d.rectangle([q - 1, b + 6, q + 1, b + 8], fill=(236, 200, 90))
            for q in (a, c - 2): d.rectangle([q, b - 22, q + 2, b + 14], fill=HOLZ1, outline=INK)
        room.add(e, draw)
        def sturz(d, im):
            d.rectangle([a - 2, b - 32, c + 2, b - 21], fill=(36, 44, 40, 255), outline=MESSING2 + (255,))
            for k in range(4): d.rectangle([a + 3 + k * 7, b - 29, a + 7 + k * 7, b - 25], fill=(236, 200, 90, 255) if k != 2 else (120, 200, 150, 255))
            d.polygon([(a - 2, b - 20), (c + 2, b - 20), (c + 2, b - 14), (a - 2, b - 14)], fill=(150, 196, 214, 255), outline=INK + (255,))
            for q in range(int(a) + 2, int(c), 8): d.rectangle([q, b - 19, q + 3, b - 15], fill=WEISS + (255,))
        room.top(sturz); room.lamp((a + c) / 2 + 10, e, 44, 0.6)
    return item


# ====================== Offene Bauten: Kaidurchfahrt, Bogenhalle ======================
def kaidurchfahrt(room, x0, x1, y):
    """Bootsausfahrt in der Suedwand: Die Wandfelder x0..x1 in Zeile y sind offen (Wasser zwischen Steinpfeilern). Eine Zeile weiter verschwindet das Wasser unter
    dem Pflaster des Kais; ein Lichtgitter zeigt, dass es darunter weitergeht. Die Felder des Kais malt vorher moebel_hafen_ausblick.umgebung."""
    a, c, b = x0 * T, (x1 + 1) * T - 1, y * T; c0, c1, c2 = inroom.FLOORS["hafenwasser"]
    def draw(d, im):
        ausschnitt = np.asarray(im).copy(); Y, X = np.mgrid[0:im.height, 0:im.width]
        m = (X >= a) & (X <= c) & (Y >= b) & (Y < b + T + 8); BODEN["hafenwasser"](ausschnitt[..., :3], m, X, Y, c0, c1, c2)
        k = np.clip(1.0 - (Y - b) / (T + 12) * 0.8, 0.2, 1)[..., None]; ausschnitt[..., :3][m] = (ausschnitt[..., :3] * k).astype(np.uint8)[m]
        im.paste(Image.fromarray(ausschnitt, "RGBA"))
        for q0, q1 in ((a - 7, a + 2), (c - 2, c + 7)):                                       # Pfeiler
            d.rectangle([q0, b - 2, q1, b + T + 6], fill=(150, 144, 134), outline=INK)
            for v in range(b + 6, b + T + 4, 9): d.line([(q0, v), (q1, v)], fill=(96, 92, 86))
        s = b + T + 6                                                                         # Schlussstein des Gewoelbes: Kante des Kais ueber dem Wasser
        for i, q in enumerate(range(a - 7, c + 7, 11)): d.rectangle([q, s, min(q + 11, c + 7), s + 9], fill=((176, 168, 154), (160, 152, 140))[i % 2], outline=INK)
        d.rectangle([a - 7, s + 10, c + 7, s + 12], fill=(70, 66, 62))
        g = s + 18; d.rectangle([a + 14, g, c - 14, g + 12], fill=c2, outline=INK)                 # Lichtgitter ueber dem verdeckten Kanal
        for q in range(a + 18, c - 14, 5): d.line([(q, g), (q, g + 12)], fill=EISEN0)
        for q in (a - 3, c + 3): d.ellipse([q - 3, b - 8, q + 3, b - 2], fill=GLUT, outline=INK)
    room.add(-850, draw); room.lamp((a + c) / 2, b, 60, 0.7)


def bogentor(bild="hafen"):
    """Wanddeko: offener Rundbogen aus Backstein mit Blick ins Freie. hafen = Kai, Wasser, Masten · dach = Fenster ueber den Staenden mit Himmel und Giebeln"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, b, e = px + 4, px + pw - 5, py + 6, py + (ph - 1 if bild == "hafen" else 38); m = (a + c) / 2; r = min((c - a) / 2, 18 if ph > T else 12)
        bogen = Image.new("L", im.size, 0); q = ImageDraw.Draw(bogen); q.rectangle([a, b + r, c, e], fill=255); q.ellipse([a, b, c, b + 2 * r], fill=255)
        for k in range(max(5, int(pw / 6))):                                                  # Ziegelkranz
            t = math.pi + (k + 0.5) * math.pi / max(5, int(pw / 6)); qx, qy = m + math.cos(t) * ((c - a) / 2 + 3), b + r + math.sin(t) * (r + 3); d.rectangle([qx - 3, qy - 3, qx + 3, qy + 3], fill=(178, 96, 74), outline=(84, 42, 34))
        im2 = Image.new("RGBA", im.size); g = ImageDraw.Draw(im2); hor = b + (e - b) * (0.45 if bild == "hafen" else 1)
        g.rectangle([a, b, c, hor], fill=(176, 212, 230)); g.ellipse([a + 4, b + 7, a + 16, b + 12], fill=(236, 244, 246)); g.ellipse([c - 20, b + 10, c - 6, b + 14], fill=(236, 244, 246))
        for k, u in enumerate(range(int(a) - 2, int(c), 11)):                                 # Giebel am anderen Ufer
            hh = 7 + (k * 5) % 6; cc = ((158, 76, 56), (196, 170, 130), (96, 106, 120))[k % 3]; g.polygon([(u, hor), (u, hor - hh), (u + 5, hor - hh - 5), (u + 10, hor - hh), (u + 10, hor)], fill=cc, outline=dark(cc, 0.6)); g.rectangle([u + 4, hor - hh + 1, u + 6, hor - hh + 3], fill=(250, 226, 160))
        if bild == "hafen":
            g.rectangle([a, hor, c, e], fill=(70, 140, 156)); g.rectangle([a, e - (e - b) * 0.3, c, e], fill=(158, 152, 142)); g.line([(a, e - (e - b) * 0.3), (c, e - (e - b) * 0.3)], fill=(96, 92, 86), width=2)
            g.line([(m + 5, b + 5), (m + 5, hor + 5)], fill=(70, 50, 40), width=2); g.line([(m, b + 14), (m + 10, b + 14)], fill=(70, 50, 40)); g.polygon([(m - 3, hor + 4), (m + 13, hor + 4), (m + 10, hor + 9), (m, hor + 9)], fill=(110, 52, 40), outline=INK)
        im.paste(im2, (0, 0), bogen); d.line([(a, b + r), (a, e)], fill=INK); d.line([(c, b + r), (c, e)], fill=INK); d.arc([a, b, c, b + 2 * r], 180, 360, fill=INK)
        if bild != "hafen":
            for u in np.linspace(a, c, max(3, int(pw / 16)))[1:-1]: d.line([(u, b + 3), (u, e)], fill=EISEN)
            d.line([(a, e), (c, e)], fill=EISEN, width=3)
        room.lamp(m, py + ph + 16, max(50, pw * 0.7), 0.9)
    return deco


def bogenfront(room, zellen, tor=None):
    """Offene Laengsseiten der Markthalle: Die Wandfelder uebereinander sind Bogenstellungen. Das Pflaster des Kais laeuft durch (gemalt von umgebung), dazwischen Backsteinpfeiler
    mit Eisenkappe und eine Kette in Kniehoehe. tor = Feld des Ausgangs: dort keine Kette, zwei offene Torfluegel."""
    Z = set(zellen) | ({tor} if tor else set())
    def pfeiler(d, qx, qy):
        d.rectangle([qx - 6, qy - 13, qx + 6, qy + 6], fill=(146, 76, 60), outline=INK)
        for v in range(int(qy) - 9, int(qy) + 6, 5): d.line([(qx - 5, v), (qx + 5, v)], fill=(96, 48, 38))
        d.rectangle([qx - 7, qy - 17, qx + 7, qy - 12], fill=EISEN, outline=INK); d.rectangle([qx - 7, qy + 4, qx + 7, qy + 8], fill=(150, 144, 134), outline=INK)
    fest = {(x, y) for x, y in Z if (x, y - 1) not in Z} | ({tor, (tor[0], tor[1] + 1)} if tor else set())      # hier steht immer ein Pfeiler (Nordkante des Felds)
    ecken = set()
    for x, y in sorted(Z):
        if (x, y) in fest or (x * T + 16, (y - 1) * T + 2) not in ecken: ecken.add((x * T + 16, y * T + 2))
        if (x, y + 1) not in Z: ecken.add((x * T + 16, y * T + T + 2))
        a, b = x * T, y * T
        def schwelle(d, im, a=a, b=b, frei=(x, y) == tor):
            d.rectangle([a + 11, b, a + 20, b + T - 1], fill=(158, 150, 138)); d.line([(a + 11, b), (a + 11, b + T - 1)], fill=(110, 104, 96)); d.line([(a + 20, b), (a + 20, b + T - 1)], fill=(110, 104, 96))
            if frei:
                for v, s in ((b - 1, -1), (b + T, 1)): d.polygon([(a + 16, v), (a - 8, v + s * 7), (a - 8, v + s * 12), (a + 16, v + s * 5)], fill=HOLZ1, outline=INK)
                return
            d.line([(a + 16, b), (a + 13, b + 9), (a + 13, b + 22), (a + 16, b + T)], fill=EISEN, width=2)
        room.add(-840, schwelle)
    for qx, qy in sorted(ecken, key=lambda p: p[1]): room.add(qy + 8, lambda d, im, qx=qx, qy=qy: (room.shadow(qx - 6, qy, qx + 6, qy + 6), pfeiler(d, qx, qy)))


def glasdach(room, x0, y0, x1, y1, binder=()):
    """Glasdach einer Halle: Tageslicht in Scheibenfeldern auf dem Boden, Fachwerkbinder aus Eisen (binder = (y, x von, x bis)) durchscheinend auf der Deck-Ebene"""
    def licht(d, im):
        ov = Image.new("RGBA", im.size); q = ImageDraw.Draw(ov); innen = Image.new("L", im.size); g = ImageDraw.Draw(innen)
        for y in range(room.h):
            for x in range(room.w):
                if room.kind[y][x] not in ("wall", "void"): g.rectangle([x * T, y * T, x * T + T - 1, y * T + T - 1], fill=255)
        for y in range(y0, y1 + 1, 2):
            for x in range(x0, x1 + 1, 2):
                a, b = x * T + 6, y * T + 4
                for i in range(2):
                    for j in range(2): u, v = a + i * 24, b + j * 22; q.polygon([(u + 5, v), (u + 26, v), (u + 21, v + 19), (u, v + 19)], fill=(255, 250, 220, 66))
        im.alpha_composite(Image.composite(ov, Image.new("RGBA", im.size), innen))
    room.add(-860, licht)
    def eisen(d, im):
        for y, u0, u1 in binder:
            a, c, v = u0 * T, u1 * T, y * T; col = EISEN + (120,)
            for w in (v - 5, v + 5): d.rectangle([a, w - 1, c, w], fill=col)
            for i, q in enumerate(range(int(a), int(c) - 7, 16)): d.line([(q, v + 4 if i % 2 else v - 4), (q + 16, v - 4 if i % 2 else v + 4)], fill=col)
    room.top(eisen)


# ====================== Kinderwarteraum: Spielhafen ======================
inroom.FLOORS["kinderdeck"] = ((236, 226, 202), (222, 210, 184), (168, 152, 126)); BODEN["kinderdeck"] = lambda *a: _planken(*a, lang=72, breit=11, seed=609)
inroom.WALLS["spielhafen"] = ((190, 220, 232), (54, 112, 146), (34, 72, 100), None)


def spielhafen_wand(bild="wellen"):
    """Wandbild ueber die ganze Flaeche: gemalte Wellen auf dem Sockel, dazu wellen (Wolken, Moewen), leuchtturm (rot-weisser Turm, Segelboot) oder boote (zwei halbe Ruderboote als Regal mit Spielzeug)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px, px + pw - 1, py + ph - 1; w = e - 20
        for k, (v, cc) in enumerate(((w, (120, 180, 204)), (w + 6, (84, 148, 180)))):
            for q in range(int(a) - (int(a) % 16) - 16 + k * 8, int(c) + 1, 16): d.chord([max(a, q), v - 4, min(c, q + 16), v + 5], 180, 360, fill=cc) if min(c, q + 16) > max(a, q) else None
            d.rectangle([a, v, c, v + 5], fill=cc)
        if bild == "wellen":
            for q, v in ((a + 5, py + 8), (a + 14, py + 14)): d.ellipse([q, v, q + 12, v + 6], fill=(246, 250, 252))
            for q, v in ((c - 12, py + 12), (c - 20, py + 22)): d.arc([q - 5, v, q, v + 5], 200, 340, fill=(84, 96, 108)); d.arc([q, v, q + 5, v + 5], 200, 340, fill=(84, 96, 108))
        elif bild == "leuchtturm":
            m = a + 11
            for k in range(5): d.polygon([(m - 5 - k, w - 26 + k * 6), (m + 5 + k, w - 26 + k * 6), (m + 6 + k, w - 20 + k * 6), (m - 6 - k, w - 20 + k * 6)], fill=ROT if k % 2 == 0 else WEISS)
            d.rectangle([m - 4, w - 33, m + 4, w - 26], fill=GLUT, outline=INK); d.polygon([(m - 6, w - 33), (m, w - 39), (m + 6, w - 33)], fill=ROT, outline=INK)
        else:
            n = max(1, int(pw / T))
            for i in range(n):                                                                # Ruderboot hochkant, Bug nach oben, drei Boeden
                m = a + (i + 0.5) * pw / n; t = py + 5; cc = (ROT, (226, 176, 60), BLAU)[i % 3]
                d.polygon([(m, t), (m + 9, t + 9), (m + 13, t + 24), (m + 12, e - 3), (m - 12, e - 3), (m - 13, t + 24), (m - 9, t + 9)], fill=cc, outline=INK); d.polygon([(m, t + 5), (m + 6, t + 12), (m + 10, t + 25), (m + 9, e - 5), (m - 9, e - 5), (m - 10, t + 25), (m - 6, t + 12)], fill=HOLZ3)
                for k, v in enumerate((t + 21, t + 36, e - 5)):
                    d.line([(m - 10, v), (m + 10, v)], fill=HOLZ0, width=2)
                    for j, u in enumerate((-5, 3)):
                        ff = ((226, 90, 80), (240, 196, 70), (90, 170, 200), (120, 190, 110))[(i + k * 2 + j) % 4]
                        d.ellipse([m + u - 3, v - 8, m + u + 3, v - 2], fill=ff, outline=INK) if (k + j) % 2 else d.rectangle([m + u - 3, v - 8, m + u + 3, v - 2], fill=ff, outline=INK)
    return deco


def bootsbank(farbe=BLAU):
    """Sitzbank aus einem halben Beiboot mit Polstern (Feldstueck quer)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 2, (x + w) * T - 2, (y + h) * T - 3
        for i in range(w): room.spot("sitz", (x + i + 0.5) * T, (y + 0.55) * T)
        def draw(d, im):
            room.shadow(a, e - 10, c, e)
            d.polygon([(a, b + 2), (c, b + 2), (c - 3, e), (a + 3, e)], fill=farbe, outline=INK); d.rectangle([a - 1, b - 2, c + 1, b + 4], fill=HOLZ0, outline=INK); d.line([(a + 4, e - 5), (c - 4, e - 5)], fill=WEISS, width=2)
            for i in range(w): q = a + (i + 0.5) * (c - a) / w; d.rounded_rectangle([q - 12, b + 5, q + 12, b + 16], 3, fill=((236, 190, 90), (226, 110, 90))[i % 2], outline=INK)
        room.add(e, draw)
    return item


def spielschiff():
    """Kletterschiff (Feldstueck 1 x 2): Rumpf mit Reling, Steuerrad, Mast und Segel auf der Deck-Ebene. Ein Platz am Steuer."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 3, (y + h) * T - 3; m = (a + c) / 2
        room.spot("sitz", m, e - 14); room.spot("geraet", m, (b + e) / 2, "spielschiff")
        def draw(d, im):
            room.shadow(a, b + 14, c, e)
            d.polygon([(m, b - 2), (c, b + 16), (c, e - 4), (c - 3, e), (a + 3, e), (a, e - 4), (a, b + 16)], fill=ROT, outline=INK); d.polygon([(m, b + 5), (c - 4, b + 19), (c - 4, e - 12), (a + 4, e - 12), (a + 4, b + 19)], fill=(222, 196, 150), outline=dark(HOLZ2, 0.8))
            for v in range(int(b) + 22, int(e) - 12, 6): d.line([(a + 5, v), (c - 5, v)], fill=(186, 156, 110))
            d.rectangle([a + 2, e - 9, c - 2, e - 6], fill=WEISS); d.ellipse([m - 6, e - 25, m + 6, e - 13], outline=HOLZ3, width=2); d.line([(m - 6, e - 19), (m + 6, e - 19)], fill=HOLZ3); d.line([(m, e - 25), (m, e - 13)], fill=HOLZ3)
            for q in (a + 6, c - 6): d.ellipse([q - 2, b + 24, q + 2, b + 28], fill=(240, 196, 70), outline=INK)
        room.add(e, draw)
        def segel(d, im):
            d.line([(m, b - 22), (m, b + 26)], fill=HOLZ3 + (255,), width=3); d.polygon([(m + 2, b - 18), (m + 13, b + 12), (m + 2, b + 14)], fill=WEISS + (255,), outline=INK + (255,)); d.polygon([(m - 2, b - 12), (m - 12, b + 12), (m - 2, b + 14)], fill=(150, 196, 214, 255), outline=INK + (255,))
            d.polygon([(m, b - 26), (m + 9, b - 23), (m, b - 19)], fill=(240, 196, 70, 255), outline=INK + (255,))
        room.top(segel)
    return item


def walteppich(room, cx, cy, rx=50, ry=30):
    """Runder Spielteppich: blaues Meer mit Wal (Mitte und Halbachsen in Pixeln)"""
    def draw(d, im):
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(54, 112, 146), outline=(34, 72, 100), width=2); d.ellipse([cx - rx + 4, cy - ry + 4, cx + rx - 4, cy + ry - 4], outline=(150, 200, 214))
        for u, v in ((-34, -6), (26, -14), (22, 16), (-20, 18), (0, -21)): d.arc([cx + u - 6, cy + v - 3, cx + u, cy + v + 3], 180, 360, fill=(120, 180, 204)); d.arc([cx + u, cy + v - 3, cx + u + 6, cy + v + 3], 180, 360, fill=(120, 180, 204))
        d.chord([cx - 22, cy - 12, cx + 14, cy + 14], 0, 360, fill=(226, 236, 240), outline=(34, 72, 100)); d.polygon([(cx + 10, cy), (cx + 24, cy - 10), (cx + 20, cy), (cx + 26, cy + 6), (cx + 12, cy + 6)], fill=(226, 236, 240), outline=(34, 72, 100))
        d.rectangle([cx + 8, cy - 1, cx + 13, cy + 5], fill=(226, 236, 240)); d.ellipse([cx - 15, cy - 2, cx - 12, cy + 1], fill=(30, 40, 50)); d.arc([cx - 19, cy - 2, cx - 7, cy + 8], 20, 140, fill=(34, 72, 100))
        for s in (-1, 1): d.arc([cx - 6 + s * 4 - 4, cy - 24, cx - 6 + s * 4 + 4, cy - 12], 180 if s < 0 else 180, 360, fill=(150, 200, 214), width=2)
    room.add(-900, draw)


def wimpelkette(room, x0, y0, x1, y1, n=9):
    """Signalwimpel von Feld zu Feld (Kommazahl) auf der Deck-Ebene"""
    def draw(d, im):
        p = lambda t: ((x0 + (x1 - x0) * t) * T, (y0 + (y1 - y0) * t) * T + math.sin(t * math.pi) * 9)
        d.line([p(i / 24) for i in range(25)], fill=TAU2 + (255,))
        for i in range(n): qx, qy = p((i + 0.5) / n); cc = (ROT, WEISS, BLAU, (240, 196, 70), (70, 150, 130))[i % 5]; d.polygon([(qx - 5, qy), (qx + 5, qy), (qx, qy + 10)], fill=cc + (255,), outline=INK + (255,))
    room.top(draw)
