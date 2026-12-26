"""Fahrzeuge für k_gruen.py, von oben, 16 Pixel je Meter: Linienbus, Taxi, Polizei, Auto, Lieferwagen, Müllwagen, Roller und Mopeds (auch in Reihe),
Fahrräder (von der Seite, angelehnt), Handkarren, Kinderwagen. richtung in Grad: 0 = Front nach rechts, 90 = nach unten, 180 = links, 270 = oben.
Keine Schrift, keine Marken; leer und geparkt (fahrende Fahrzeuge und Fahrer stellt das Spiel)."""
import math
import numpy as np
import k_gruen_kern as K
from k_gruen_kern import N, P, SP, G, INK, baustein

GR = "Fahrzeuge"
RICHT = (90, 180, 270)


def _wagen(z, ang, L, W, col, dach0, dach1, glas=True, nase=6):
    """Karosserie, Dach von dach0 bis dach1 (lokal, Front bei +x), Scheiben, Lichter, Spiegel. Gibt die Zeichenhilfe R zurück."""
    x, y = z.x, z.y; d = z.b
    R = lambda pts, **k: d.polygon(K.rot(pts, ang, x, y), **k)
    Ln = lambda pts, **k: d.line(K.rot(pts, ang, x, y), **k)
    z.s.polygon(K.rot([(-L, -W), (L, -W), (L, W), (-L, W)], ang, x + 5, y + 5), fill=255)
    dk, lt = K.dunkel(col, 0.74), K.hell(col, 22)
    for sx, sy in ((L - 12, 1), (L - 12, -1), (-L + 12, 1), (-L + 12, -1)): R([(sx - 5, sy * (W - 1)), (sx + 5, sy * (W - 1)), (sx + 5, sy * (W + 1)), (sx - 5, sy * (W + 1))], fill=G.REIFEN)
    R([(-L + 3, -W), (L - nase, -W), (L, -W + 4), (L, W - 4), (L - nase, W), (-L + 3, W), (-L, W - 3), (-L, -W + 3)], fill=col, outline=INK)
    for sy in (-1, 1): Ln([(-L + 4, sy * (W - 1)), (L - nase, sy * (W - 1))], fill=dk)
    R([(dach0, -W + 3), (dach1, -W + 3), (dach1, W - 3), (dach0, W - 3)], fill=lt, outline=dk)
    if glas:
        R([(dach1, -W + 3), (dach1 + 8, -W + 4.5), (dach1 + 8, W - 4.5), (dach1, W - 3)], fill=P.GL2)                 # Frontscheibe
        R([(dach0, -W + 3), (dach0 - 6, -W + 4.5), (dach0 - 6, W - 4.5), (dach0, W - 3)], fill=P.GL2)                 # Heckscheibe
        Ln([(dach1 + 2, -W + 5), (dach1 + 6, -W + 7)], fill=P.GL1); Ln([(dach1 + 2, 1), (dach1 + 5, 3)], fill=P.GL1)
        for sy in (-1, 1): Ln([(dach0 + 2, sy * (W - 2)), (dach1 - 2, sy * (W - 2))], fill=P.GL2); R([(dach1 + 2, sy * W), (dach1 + 5, sy * W), (dach1 + 4, sy * (W + 2.5)), (dach1 + 2, sy * (W + 2.5))], fill=dk)
    for sy in (-1, 1):
        Ln([(L - 1, sy * (W - 5)), (L - 1, sy * (W - 2))], fill=(255, 244, 180), width=2); Ln([(-L + 1, sy * (W - 5)), (-L + 1, sy * (W - 2))], fill=P.RED, width=2)
    Ln([((dach0 + dach1) / 2 - 2, -W + 4), ((dach0 + dach1) / 2 - 2, -W + 6)], fill=K.hell(col, 50))
    return R, Ln


@baustein("auto", r=56, text="Auto, geparkt; richtung in Grad; farbe (RGB) oder nach Zufall", gruppe=GR, boden="asphalt", feld=(3, 2), var={"richtung": RICHT})
def auto(z, rng, richtung=0, farbe=None):
    col = farbe or SP.CARS[int(rng.integers(0, len(SP.CARS)))]
    R, Ln = _wagen(z, K.grad(richtung), 34, 14, col, -18, 8)
    Ln([(20, -10), (30, -9)], fill=K.dunkel(col, 0.86)); Ln([(20, 10), (30, 9)], fill=K.dunkel(col, 0.86)); Ln([(-4, -14), (-4, -11)], fill=K.dunkel(col, 0.6)); Ln([(-4, 14), (-4, 11)], fill=K.dunkel(col, 0.6))


@baustein("taxi", r=56, text="Taxi: weiß mit Farbband und Dachzeichen", gruppe=GR, boden="asphalt", feld=(3, 2), var={"richtung": RICHT})
def taxi(z, rng, richtung=0):
    R, Ln = _wagen(z, K.grad(richtung), 34, 14, (244, 244, 238), -18, 8)
    for sy in (-1, 1): Ln([(-14, sy * 13), (12, sy * 13)], fill=(214, 60, 52), width=2)
    R([(-6, -4), (-1, -4), (-1, 4), (-6, 4)], fill=(250, 214, 70), outline=INK); Ln([(-4, -2), (-4, 2)], fill=(60, 180, 90))


@baustein("polizei", r=56, text="Polizeiwagen: weiß-blau mit Lichtbalken", gruppe=GR, boden="asphalt", feld=(3, 2), var={"richtung": RICHT})
def polizei(z, rng, richtung=0):
    R, Ln = _wagen(z, K.grad(richtung), 34, 14, (244, 244, 240), -18, 8)
    R([(20, -11), (30, -10), (30, 10), (20, 11)], fill=G.POL0); R([(-32, -11), (-26, -12), (-26, 12), (-32, 11)], fill=G.POL0)
    for sy in (-1, 1):
        for k in range(-16, 14, 6): R([(k, sy * 12), (k + 3, sy * 12), (k + 3, sy * 13.5), (k, sy * 13.5)], fill=G.POL0)
    R([(-7, -9), (-2, -9), (-2, 9), (-7, 9)], fill=G.STAHL1, outline=INK); R([(-6, -8), (-3, -8), (-3, -3), (-6, -3)], fill=G.BLINK_B); R([(-6, 3), (-3, 3), (-3, 8), (-6, 8)], fill=G.BLINK_B)


@baustein("lieferwagen", r=70, text="Lieferwagen mit Kastenaufbau; offen=True Hecktüren auf, Kisten dahinter", gruppe=GR, boden="asphalt", feld=(4, 2), var={"richtung": RICHT, "offen": (True,)})
def lieferwagen(z, rng, richtung=0, farbe=None, offen=False):
    col = farbe or ((244, 244, 240), (244, 244, 240), (230, 196, 70), (190, 60, 50), (70, 110, 170), (200, 204, 208))[int(rng.integers(0, 6))]
    ang = K.grad(richtung); R, Ln = _wagen(z, ang, 44, 16, col, 12, 24, nase=5)
    R([(-43, -15), (12, -15), (12, 15), (-43, 15)], fill=K.hell(col, 14), outline=K.dunkel(col, 0.6))
    for k in range(-36, 10, 9): Ln([(k, -14), (k, 14)], fill=K.dunkel(col, 0.86))
    Ln([(-42, -14), (11, -14)], fill=K.hell(col, 40))
    if offen:
        for sy in (-1, 1): R([(-44, sy * 15), (-56, sy * 19), (-56, sy * 21), (-44, sy * 17)], fill=K.dunkel(col, 0.8), outline=INK)
        R([(-43, -13), (-38, -13), (-38, 13), (-43, 13)], fill=(40, 40, 46))
        for k, (bx, by) in enumerate(((-54, -6), (-52, 5), (-62, 0))):
            c = (P.W1, (226, 200, 150), P.W0)[k]; R([(bx - 5, by - 5), (bx + 5, by - 5), (bx + 5, by + 5), (bx - 5, by + 5)], fill=c, outline=INK); Ln([(bx - 4, by), (bx + 4, by)], fill=K.dunkel(c, 0.76))


@baustein("muellwagen", r=84, text="Müllwagen mit Presse und Schüttung am Heck", gruppe=GR, boden="asphalt", feld=(5, 3), var={"richtung": RICHT})
def muellwagen(z, rng, richtung=0):
    ang = K.grad(richtung); R, Ln = _wagen(z, ang, 60, 19, (244, 244, 240), 36, 44, nase=4)
    R([(-46, -18), (32, -18), (32, 18), (-46, 18)], fill=G.MUELL1, outline=INK)
    for k in range(-38, 30, 10): Ln([(k, -17), (k, 17)], fill=G.MUELL2)
    Ln([(-45, -17), (31, -17)], fill=G.MUELL0); Ln([(-45, 16), (31, 16)], fill=G.MUELL2); R([(-20, -8), (10, -8), (10, 8), (-20, 8)], outline=G.MUELL2)
    R([(-60, -17), (-46, -19), (-46, 19), (-60, 17)], fill=G.MUELL2, outline=INK); R([(-58, -12), (-50, -13), (-50, 13), (-58, 12)], fill=(30, 34, 36)); Ln([(-55, -11), (-55, 11)], fill=G.STAHL3)
    for sy in (-1, 1):
        R([(38, sy * 10), (42, sy * 10), (42, sy * 13), (38, sy * 13)], fill=G.BLINK_O, outline=INK); R([(-62, sy * 15), (-59, sy * 15), (-59, sy * 18), (-62, sy * 18)], fill=G.STAHL1, outline=INK)
    Ln([(33, -17), (33, 17)], fill=G.EISEN3, width=2)


@baustein("linienbus", r=120, text="Linienbus, 12 m; farbe = Streifenfarbe (RGB)", gruppe=GR, boden="asphalt", feld=(6, 2), var={"richtung": RICHT})
def linienbus(z, rng, richtung=0, farbe=None):
    ang = K.grad(richtung); x, y = z.x, z.y; d = z.b; L, W = 96, 20; st = farbe or G.BUS1; col = (246, 246, 242)
    R = lambda pts, **k: d.polygon(K.rot(pts, ang, x, y), **k); Ln = lambda pts, **k: d.line(K.rot(pts, ang, x, y), **k)
    z.s.polygon(K.rot([(-L, -W), (L, -W), (L, W), (-L, W)], ang, x + 6, y + 6), fill=255)
    for sx in (L - 24, -L + 30, -L + 44):
        for sy in (-1, 1): R([(sx - 7, sy * (W - 1)), (sx + 7, sy * (W - 1)), (sx + 7, sy * (W + 1)), (sx - 7, sy * (W + 1))], fill=G.REIFEN)
    R([(-L + 2, -W), (L - 4, -W), (L, -W + 4), (L, W - 4), (L - 4, W), (-L + 2, W), (-L, W - 2), (-L, -W + 2)], fill=col, outline=INK)
    for sy in (-1, 1):
        R([(-L + 2, sy * (W - 1)), (L - 6, sy * (W - 1)), (L - 6, sy * (W - 4)), (-L + 2, sy * (W - 4))], fill=st)
        Ln([(-L + 3, sy * (W - 4.5)), (L - 7, sy * (W - 4.5))], fill=K.hell(st, 50))
    for k in (-60, -10, 40): R([(k, W - 4), (k + 14, W - 4), (k + 14, W - 1), (k, W - 1)], fill=K.dunkel(st, 0.6))        # Türen rechts
    R([(L - 12, -W + 3), (L - 3, -W + 5), (L - 3, W - 5), (L - 12, W - 3)], fill=P.GL2); Ln([(L - 10, -W + 6), (L - 5, -W + 9)], fill=P.GL1); Ln([(L - 10, 0), (L - 6, 3)], fill=P.GL1)
    R([(L - 16, -W + 5), (L - 13, -W + 5), (L - 13, W - 5), (L - 16, W - 5)], fill=(30, 30, 34)); Ln([(L - 14.5, -8), (L - 14.5, 8)], fill=G.BLINK_O)       # Zielanzeige
    R([(-L + 3, -W + 5), (-L + 8, -W + 5), (-L + 8, W - 5), (-L + 3, W - 5)], fill=P.GL2)
    R([(-L + 12, -W + 6), (L - 20, -W + 6), (L - 20, W - 6), (-L + 12, W - 6)], fill=K.hell(col, 6), outline=(190, 192, 190))
    for k in (-56, 16):                                 # Klimageräte
        R([(k, -9), (k + 30, -9), (k + 30, 9), (k, 9)], fill=(214, 218, 220), outline=(130, 136, 142))
        for j in range(4, 28, 4): Ln([(k + j, -7), (k + j, 7)], fill=(170, 176, 182))
        Ln([(k + 1, -8), (k + 29, -8)], fill=(240, 242, 244))
    for k in (-18, 52): R([(k, -6), (k + 12, -6), (k + 12, 6), (k, 6)], fill=(226, 228, 226), outline=(150, 154, 156)); Ln([(k + 2, -4), (k + 10, -4)], fill=(250, 250, 250))
    for sy in (-1, 1):
        R([(L - 8, sy * W), (L - 4, sy * W), (L - 3, sy * (W + 4)), (L - 7, sy * (W + 4))], fill=(40, 40, 46), outline=INK)
        Ln([(L - 1, sy * (W - 7)), (L - 1, sy * (W - 3))], fill=(255, 244, 180), width=2); Ln([(-L + 1, sy * (W - 7)), (-L + 1, sy * (W - 3))], fill=P.RED, width=2)


def _roller(z, ang, col, typ, rng, helm=None, koffer=False):
    x, y = z.x, z.y; d = z.b
    R = lambda pts, **k: d.polygon(K.rot(pts, ang, x, y), **k); Ln = lambda pts, **k: d.line(K.rot(pts, ang, x, y), **k)
    z.s.polygon(K.rot([(-12, -3), (12, -3), (12, 4), (-12, 4)], ang, x + 3, y + 3), fill=255)
    R([(-14, -2), (-9, -2), (-9, 2), (-14, 2)], fill=G.REIFEN); R([(9, -2), (14, -2), (14, 2), (9, 2)], fill=G.REIFEN)
    if typ == "moped":
        Ln([(-10, 0), (10, 0)], fill=G.EISEN2, width=3); R([(-3, -4), (5, -4), (7, 0), (5, 4), (-3, 4)], fill=col, outline=INK)                 # Tank
        Ln([(-1, -2), (3, -2)], fill=K.hell(col, 60))
        R([(-12, -3), (-3, -3), (-3, 3), (-12, 3)], fill=(44, 44, 50), outline=INK); Ln([(-10, -1.5), (-5, -1.5)], fill=(104, 104, 114))
        R([(-15, -3.5), (-11, -3.5), (-11, 3.5), (-15, 3.5)], fill=col, outline=INK)
    else:
        R([(-13, -3.5), (-10, -5), (-2, -5), (0, -4), (0, 4), (-2, 5), (-10, 5), (-13, 3.5)], fill=col, outline=INK)                                # Heck
        R([(-11, -2.5), (-2, -2.5), (-2, 2.5), (-11, 2.5)], fill=(44, 44, 50)); Ln([(-9, -1.5), (-4, -1.5)], fill=(104, 104, 114))                   # Sitzbank
        R([(0, -3.5), (5, -3.5), (5, 3.5), (0, 3.5)], fill=K.dunkel(col, 0.62), outline=INK)                                                         # Trittbrett
        R([(5, -5.5), (8, -5), (10, -2), (10, 2), (8, 5), (5, 5.5)], fill=col, outline=INK); Ln([(6, -4), (8, -3)], fill=K.hell(col, 60))            # Beinschild
        R([(10, -2), (12.5, -2), (12.5, 2), (10, 2)], fill=col)                                                                                      # Schutzblech
    Ln([(7, -6), (7, 6)], fill=(40, 40, 46), width=2)
    hx, hy = K.rot([(10, 0)], ang, x, y)[0]; d.point((hx, hy), fill=(255, 244, 180))
    R([(-15, -1), (-14, -1), (-14, 1), (-15, 1)], fill=P.RED)
    if koffer: R([(-16, -4), (-10, -4), (-10, 4), (-16, 4)], fill=(36, 36, 42), outline=INK); Ln([(-15, -2), (-11, -2)], fill=(90, 90, 100))
    if helm:
        hx, hy = K.rot([(-6, 0)], ang, x, y)[0]; d.ellipse([hx - 3, hy - 3, hx + 3, hy + 3], fill=helm, outline=INK); d.point((hx - 1, hy - 1), fill=K.hell(helm, 70))


@baustein("roller", r=32, text="Motorroller (typ roller) oder Moped (typ moped), geparkt; helm=True Helm auf der Sitzbank", gruppe=GR, boden="asphalt", var={"typ": ("roller", "moped"), "richtung": RICHT})
def roller(z, rng, typ="roller", richtung=0, farbe=None, helm=None):
    col = farbe or G.ROLLER[int(rng.integers(0, len(G.ROLLER)))]
    hm = (G.ROLLER[int(rng.integers(0, len(G.ROLLER)))] if (helm if helm is not None else rng.random() < 0.2) else None)
    _roller(z, K.grad(richtung + float(rng.uniform(-5, 5))), col, typ, rng, hm, rng.random() < 0.25)


@baustein("rollerreihe", r=lambda w: (30, 40, int(w.get("n", 6)) * int(w.get("abstand", 16)) + 30, 40), text="n Roller und Mopeds nebeneinander nach rechts, abstand Pixel; richtung der Fahrzeuge (90 = Front nach unten)",
          gruppe=GR, boden="asphalt", feld=(3, 1), var={"n": (4, 9), "richtung": (270,)})
def rollerreihe(z, rng, n=6, abstand=16, richtung=90, luecken=0.15):
    for i in range(n):
        if rng.random() < luecken: continue
        z.auf("roller", i * abstand, int(rng.integers(-2, 3)), rng, typ="roller" if rng.random() < 0.7 else "moped", richtung=richtung)


RAD = ((200, 50, 44), (50, 100, 180), (40, 40, 46), (236, 236, 230), (60, 150, 100), (240, 190, 50), (150, 200, 210))


@baustein("fahrrad", r=32, text="Fahrrad von der Seite, abgestellt; typ stadt, korb, renn, kind; richtung 0 (Lenker rechts) oder 180", gruppe=GR, boden="pflaster",
          var={"typ": ("stadt", "korb", "renn", "kind"), "richtung": (180,)})
def fahrrad(z, rng, typ=None, richtung=0, farbe=None):
    x, y = z.x, z.y; d = z.b; s = -1 if richtung == 180 else 1
    typ = typ or ("stadt", "korb", "renn", "stadt")[int(rng.integers(0, 4))]; col = farbe or RAD[int(rng.integers(0, len(RAD)))]
    r = 4 if typ == "kind" else 6; a = 7 if typ == "kind" else 9
    z.s.ellipse([x - a - r + 3, y - 2, x + a + r + 6, y + 3], fill=255)
    for wx in (-a, a):
        d.ellipse([x + wx - r, y - 2 * r, x + wx + r, y], outline=G.REIFEN, width=1 if typ == "renn" else 2)
        d.line([(x + wx - r + 2, y - r), (x + wx + r - 2, y - r)], fill=G.STAHL2); d.line([(x + wx, y - 2 * r + 2), (x + wx, y - 2)], fill=G.STAHL2); d.point((x + wx, y - r), fill=G.STAHL3)
    sx, sy = x - s * 2, y - r - 8; lx, ly = x + s * (a - 2), y - r - 8
    d.line([(x - s * a, y - r), (sx, sy)], fill=col, width=2); d.line([(sx, sy), (lx, ly)], fill=col, width=2); d.line([(lx, ly), (x + s * a, y - r)], fill=col, width=2)
    d.line([(sx, sy), (x, y - r)], fill=col, width=2); d.line([(x, y - r), (x - s * a, y - r)], fill=K.dunkel(col, 0.76)); d.line([(x, y - r), (lx, ly)], fill=K.dunkel(col, 0.76))
    d.rectangle([min(sx - s * 3, sx + s * 2), sy - 3, max(sx - s * 3, sx + s * 2), sy - 2], fill=(30, 30, 34)); d.line([(sx, sy - 2), (sx, sy)], fill=G.STAHL3)
    d.line([(lx, ly), (lx + s, ly - 4)], fill=G.STAHL3)
    if typ == "renn": d.arc([lx - 2, ly - 6, lx + 4, ly], 270 if s > 0 else 90, 90 if s > 0 else 270, fill=(30, 30, 34))
    else: d.line([(lx - s * 2, ly - 4), (lx + s * 3, ly - 5)], fill=(30, 30, 34), width=2)
    d.point((x, y - r), fill=G.STAHL0); d.line([(x - 1, y - r + 2), (x + 2, y - r + 2)], fill=G.EISEN3)
    if typ == "korb":
        bx = lx + s * 2; d.rectangle([min(bx, bx + s * 7), ly - 5, max(bx, bx + s * 7), ly + 1], fill=G.KORB1, outline=G.KORB3)
        for k in range(1, 7, 2): d.point((bx + s * k, ly - 2), fill=G.KORB0)
    if typ != "renn": d.line([(x - s * (a + r - 2), y - 2 * r - 1), (x - s * (a - 3), y - 2 * r - 1)], fill=G.EISEN2)           # Schutzblech


LAST = ("kisten", "saecke", "melonen", "faesser", "leer")


@baustein("handkarren", r=48, text="Handkarren mit zwei Rädern, Deichsel bei richtung; typ " + ", ".join(LAST), gruppe=GR, boden="pflaster", var={"typ": LAST, "richtung": (90,)})
def handkarren(z, rng, typ="kisten", richtung=0):
    x, y = z.x, z.y; d = z.b; ang = K.grad(richtung)
    R = lambda pts, **k: d.polygon(K.rot(pts, ang, x, y), **k); Ln = lambda pts, **k: d.line(K.rot(pts, ang, x, y), **k)
    z.s.polygon(K.rot([(-14, -9), (16, -9), (16, 9), (-14, 9)], ang, x + 4, y + 4), fill=255)
    for sy in (-1, 1):
        Ln([(12, sy * 6), (28, sy * 6)], fill=P.W2, width=2); R([(-5, sy * 10), (5, sy * 10), (5, sy * 13), (-5, sy * 13)], fill=G.REIFEN, outline=INK); Ln([(-3, sy * 11.5), (3, sy * 11.5)], fill=G.STAHL3)
    Ln([(27, -6), (27, 6)], fill=P.W3, width=2)
    R([(-14, -9), (14, -9), (14, 9), (-14, 9)], fill=P.W1, outline=INK)
    for k in range(-6, 9, 5): Ln([(-13, k), (13, k)], fill=P.W2)
    Ln([(-13, -8), (13, -8)], fill=P.W0)
    if typ == "kisten":
        for bx, by, c in ((-8, -3, (240, 140, 40)), (4, -4, (220, 50, 44)), (-2, 4, (130, 190, 70))):
            R([(bx - 5, by - 4), (bx + 5, by - 4), (bx + 5, by + 4), (bx - 5, by + 4)], fill=P.W0, outline=P.W3)
            for _ in range(8):
                px, py = K.rot([(bx + rng.uniform(-3.5, 3.5), by + rng.uniform(-2.5, 2.5))], ang, x, y)[0]; d.rectangle([px, py, px + 1, py + 1], fill=c)
    elif typ == "saecke":
        for bx, by in ((-7, -2), (3, -3), (-1, 4), (8, 3)):
            px, py = K.rot([(bx, by)], ang, x, y)[0]; d.ellipse([px - 5, py - 4, px + 5, py + 4], fill=(226, 204, 160), outline=(140, 116, 80)); d.line([(px - 2, py - 3), (px + 1, py - 4)], fill=(250, 236, 200)); d.point((px + 3, py + 1), fill=(170, 146, 106))
    elif typ == "melonen":
        for _ in range(7):
            px, py = K.rot([(rng.uniform(-10, 10), rng.uniform(-5, 5))], ang, x, y)[0]; d.ellipse([px - 4, py - 3, px + 4, py + 3], fill=(60, 130, 70), outline=(30, 80, 44)); d.arc([px - 3, py - 2, px + 3, py + 2], 190, 340, fill=(150, 200, 130))
    elif typ == "faesser":
        for bx, by in ((-7, 0), (5, -2), (5, 5)):
            px, py = K.rot([(bx, by)], ang, x, y)[0]; d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=G.FASS0, outline=INK); d.ellipse([px - 3, py - 3, px + 3, py + 3], outline=G.FASS2); d.point((px, py), fill=G.FASS3)


@baustein("kinderwagen", r=28, text="Kinderwagen (typ wagen) oder Buggy (typ buggy), von oben", gruppe=GR, boden="pflaster", var={"typ": ("wagen", "buggy"), "richtung": (90,)})
def kinderwagen(z, rng, typ="wagen", richtung=0, farbe=None):
    x, y = z.x, z.y; d = z.b; ang = K.grad(richtung); col = farbe or ((60, 80, 130), (190, 60, 60), (70, 70, 78), (236, 200, 90), (90, 150, 130), (220, 150, 170))[int(rng.integers(0, 6))]
    R = lambda pts, **k: d.polygon(K.rot(pts, ang, x, y), **k); Ln = lambda pts, **k: d.line(K.rot(pts, ang, x, y), **k)
    z.s.polygon(K.rot([(-8, -5), (9, -5), (9, 6), (-8, 6)], ang, x + 3, y + 3), fill=255)
    for sx in (-7, 7):
        for sy in (-1, 1): R([(sx - 2, sy * 6), (sx + 2, sy * 6), (sx + 2, sy * 7.5), (sx - 2, sy * 7.5)], fill=G.REIFEN)
    Ln([(-8, -5), (-14, -5)], fill=G.STAHL3); Ln([(-8, 5), (-14, 5)], fill=G.STAHL3); Ln([(-14, -6), (-14, 6)], fill=(30, 30, 34), width=2)
    if typ == "wagen":
        R([(-9, -6), (7, -6), (10, -3), (10, 3), (7, 6), (-9, 6)], fill=col, outline=INK); R([(-7, -4), (1, -4), (1, 4), (-7, 4)], fill=(250, 246, 236))
        R([(1, -6), (7, -6), (10, -3), (10, 3), (7, 6), (1, 6)], fill=K.dunkel(col, 0.78), outline=INK); Ln([(4, -5), (4, 5)], fill=K.dunkel(col, 0.6)); Ln([(7, -5), (7, 5)], fill=K.dunkel(col, 0.6))
        Ln([(-6, -2), (-1, -2)], fill=(200, 220, 240))
    else:
        R([(-6, -5), (6, -5), (8, 0), (6, 5), (-6, 5)], fill=col, outline=INK); R([(-4, -3), (2, -3), (2, 3), (-4, 3)], fill=K.hell(col, 50)); R([(3, -5), (6, -5), (8, 0), (6, 5), (3, 5)], fill=K.dunkel(col, 0.7), outline=INK)
