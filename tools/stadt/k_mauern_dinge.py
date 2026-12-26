"""Kanonen, Kugelstapel, Fahnenmast, Infotafel, Fernrohr, Brunnen, Sonnenuhr, Obelisk, Denkmal, Standbild (gehört zu k_mauern.py)."""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw

_H = str(pathlib.Path(__file__).resolve().parent)
if _H not in sys.path: sys.path.append(_H)
import k_mauern_kern as K
import k_mauern_tor as T

N, P, F, INK = K.N, K.P, K.F, K.INK
rot = K.SP.rot_poly


@functools.lru_cache(maxsize=128)
def _kanone(grad, art, seed):
    ang = math.radians(grad)
    st = K.Stueck(-36, -38, 44, 38)
    im = Image.new("RGBA", (st.w, st.h)); d = ImageDraw.Draw(im)
    cx, cy = -st.ox, -st.oy
    Rp = lambda pts, **k: d.polygon(rot(pts, ang, cx, cy), **k)
    Rl = lambda pts, **k: d.line(rot(pts, ang, cx, cy), **k)
    # Lafette: zwei Wangen, Achsen, vier Rollräder
    for sy in (-1, 1):
        for sx in (-9, 9): Rp([(sx - 4, sy * 8), (sx + 4, sy * 8), (sx + 4, sy * 12), (sx - 4, sy * 12)], fill=P.W3, outline=INK)
    Rp([(-16, -9), (12, -9), (12, 9), (-16, 9)], fill=P.W2, outline=INK)
    Rp([(-16, -9), (12, -9), (12, -5), (-16, -5)], fill=P.W1); Rp([(-16, 5), (12, 5), (12, 9), (-16, 9)], fill=P.W1)
    Rl([(-16, -5), (12, -5)], fill=P.W3); Rl([(-16, 5), (12, 5)], fill=P.W3)
    for sx in (-12, -2, 8): Rl([(sx, -8), (sx, -6)], fill=F.EI3); Rl([(sx, 6), (sx, 8)], fill=F.EI3)
    Rp([(-19, -6), (-16, -6), (-16, 6), (-19, 6)], fill=P.W2, outline=INK)                     # Richtkeil hinten
    lauf = Image.new("RGBA", (st.w, st.h)); dl = ImageDraw.Draw(lauf)
    c0, c1, c2, c3 = (F.BR0, F.BR1, F.BR2, F.BR3) if art == "bronze" else (F.EI0, F.EI1, F.EI2, F.EI3)
    oy = cy - 3                                                                              # der Lauf liegt erhöht
    Lp = lambda pts, **k: dl.polygon(rot(pts, ang, cx, oy), **k)
    Ll = lambda pts, **k: dl.line(rot(pts, ang, cx, oy), **k)
    Lp([(-14, -5.5), (28, -3.6), (28, 3.6), (-14, 5.5)], fill=c1 if art == "bronze" else c2)
    Ll([(-13, -3), (27, -1.8)], fill=c0, width=1)                                            # Glanzlicht
    Ll([(-13, 4), (27, 2.6)], fill=c3 if art == "bronze" else F.EI3, width=1)
    for sx, w in ((-10, 6.5), (2, 5.5), (14, 4.8)):                                          # Verstärkungsringe
        Lp([(sx - 1, -w), (sx + 1, -w), (sx + 1, w), (sx - 1, w)], fill=c2 if art == "bronze" else c1)
    Lp([(27, -5), (31, -5), (31, 5), (27, 5)], fill=c1 if art == "bronze" else c2, outline=c3)   # Mündungswulst
    Lp([(29.5, -1.6), (31, -1.6), (31, 1.6), (29.5, 1.6)], fill=INK)
    Lp([(-17, -3), (-14, -5), (-14, 5), (-17, 3)], fill=c2 if art == "bronze" else F.EI3)
    q = rot([(-19, 0)], ang, cx, oy)[0]; dl.ellipse([q[0] - 2, q[1] - 2, q[0] + 2, q[1] + 2], fill=c1, outline=c3)   # Traube
    for sy in (-1, 1): Lp([(-1, sy * 5), (3, sy * 5), (3, sy * 8), (-1, sy * 8)], fill=c2, outline=c3)              # Schildzapfen
    if art == "bronze":
        rng = N.rnd(seed + 5)
        for _ in range(5):
            q = rot([(rng.uniform(-10, 24), rng.uniform(-2, 3))], ang, cx, oy)[0]
            dl.rectangle([q[0], q[1], q[0] + 1, q[1] + 1], fill=F.GS1)
    else:
        rng = N.rnd(seed + 6)
        for _ in range(4):
            q = rot([(rng.uniform(-10, 24), rng.uniform(-2, 3))], ang, cx, oy)[0]
            dl.point(q, fill=P.RT3)
    im = K.umriss(im); lauf = K.umriss(lauf)
    im.alpha_composite(lauf)
    st.b = im
    st.wirf(7)
    return st


def kanone(base, top, x, y, richtung=90, art="bronze", seed=0):
    """Kanone auf Holzlafette. (x, y) = Mitte; richtung in Grad (0 = Mündung nach rechts, 90 = nach unten). 2 × 1 Felder, fest. art: 'bronze' oder 'eisen'."""
    _kanone(int(round(richtung)) % 360, art, int(seed) % 4).auf(base, top, x, y)


@functools.lru_cache(maxsize=16)
def _kugelstapel(n):
    st = K.Stueck(-n * 3 - 6, -n * 6 - 6, n * 3 + 12, 8)
    d = st.db()
    d.rectangle([-n * 3 - 2 - st.ox, -1 - st.oy, n * 3 + 2 - st.ox, 2 - st.oy], fill=P.W2, outline=INK)      # Holzrahmen
    for k in range(n):
        m = n - k
        for j in range(m):
            for i in range(m):
                x = (i - (m - 1) / 2) * 6 + (j - (m - 1) / 2) * 1.5 - st.ox; y = -3 - k * 4 - (m - 1 - j) * 3 - st.oy
                d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=F.EI2, outline=F.EI3)
                d.point((x - 1, y - 1), fill=F.EI0); d.point((x, y - 2), fill=F.EI1)
    st.wirf(5)
    return st


def kugelstapel(base, top, x, y, n=3, seed=0):
    """Pyramide aus Kanonenkugeln, n Kugeln Kantenlänge (2…4). (x, y) = Mitte der Unterkante; unter 1 Feld, fest."""
    _kugelstapel(max(2, min(4, int(n)))).auf(base, top, x, y)


@functools.lru_cache(maxsize=16)
def _fahnenmast(fahne, hoehe, seed):
    st = K.Stueck(-10, -hoehe - 8, 40, 8)
    d = st.db(); dt = st.dt(); L = lambda x, y: (x - st.ox, y - st.oy)
    d.polygon([L(-7, 3), L(-5, -4), L(5, -4), L(7, 3)], fill=F.SS2, outline=INK); d.line([L(-4, -3), L(4, -3)], fill=F.SS0)
    d.line([L(2, 4), L(26, 16)], fill=(*P.SHADOW, 0))
    dt.rectangle([*L(-1, -hoehe), *L(1, -4)], fill=P.WH2, outline=None); dt.line([L(-1, -hoehe), L(-1, -4)], fill=P.WH0); dt.line([L(1, -hoehe), L(1, -4)], fill=P.WH3)
    dt.ellipse([*L(-2, -hoehe - 4), *L(2, -hoehe)], fill=P.GOLD, outline=INK)
    dt.line([L(2, -hoehe + 4), L(4, -30), L(2, -12)], fill=F.EI1)                                         # Leine
    if fahne:
        fw, fh = 30, 18
        fa = Image.new("RGBA", (st.w, st.h)); df = ImageDraw.Draw(fa)
        for i in range(fw):
            wy = math.sin(i / fw * math.tau * 1.1 + seed) * 2.2 * (i / fw) + i * 0.08
            for j in range(fh):
                if fahne == "streifen": c = F.WR if (j * 9 // fh) % 2 else P.YELLOW
                elif fahne == "blauweiss": c = F.WB if j < fh / 2 else P.WH1
                else: c = F.WR if fahne == "rot" else P.WH1
                if math.cos(i / fw * math.tau * 1.1 + seed) < -0.3: c = K.dunkel(c, 0.86)
                df.point(L(2 + i, -hoehe + 3 + j + wy), fill=(*c, 255))
        fa = K.umriss(fa, (60, 50, 44))
        st.t.alpha_composite(fa)
    st.s[4 - st.oy:6 - st.oy, 2 - st.ox:30 - st.ox] = True
    return st


def fahnenmast(base, top, x, y, fahne="streifen", hoehe=78, seed=0):
    """Fahnenmast mit Steinsockel. (x, y) = Fuß; 1 Feld fest, Mast und Fahne liegen auf top. fahne: 'streifen', 'rot', 'blauweiss', 'weiss' oder None."""
    _fahnenmast(fahne, int(hoehe), int(seed) % 6).auf(base, top, x, y)


@functools.lru_cache(maxsize=16)
def _infotafel(art, seed):
    st = K.Stueck(-18, -30, 22, 8)
    d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    if art == "pult":
        for x in (-9, 9): d.rectangle([*L(x - 1, -9), *L(x + 1, 2)], fill=F.EI2, outline=INK)
        d.polygon([L(-14, -8), L(14, -8), L(12, -20), L(-12, -20)], fill=F.EI1, outline=INK)
        d.polygon([L(-12, -10), L(12, -10), L(10, -18), L(-10, -18)], fill=P.PAPER)
        d.line([L(-9, -12), L(-3, -15), L(2, -12), L(8, -16)], fill=P.BLUEBAY)                           # Lageplan
        d.rectangle([*L(-1, -14), *L(0, -13)], fill=P.RED)
        for k in range(3): d.line([L(3, -17 + k * 2), L(8 - k, -17 + k * 2)], fill=P.WH3)
        d.line([L(-14, -7), L(14, -7)], fill=F.EI3)
    else:
        for x in (-11, 11): d.rectangle([*L(x - 1, -26), *L(x + 1, 2)], fill=P.W2, outline=INK)
        d.rectangle([*L(-14, -27), *L(14, -8)], fill=P.W1, outline=INK); d.rectangle([*L(-12, -25), *L(12, -10)], fill=P.PAPER)
        d.rectangle([*L(-10, -23), *L(0, -15)], fill=F.SS1, outline=F.SS4)                               # Bild der Mauer
        d.polygon([L(-10, -15), L(-7, -20), L(-3, -18), L(0, -21), L(0, -15)], fill=F.SS3)
        for k in range(5): d.line([L(2, -23 + k * 3), L(10 - (k % 2) * 3, -23 + k * 3)], fill=P.WH3)
        d.line([L(-10, -12), L(8, -12)], fill=P.WH3)
        d.rectangle([*L(-15, -29), *L(15, -27)], fill=P.RT2, outline=INK)                                # Dächlein
    st.wirf(6)
    return st


def infotafel(base, top, x, y, art="pult", seed=0):
    """Infotafel: 'pult' (schräges Lesepult mit Lageplan) oder 'tafel' (Holztafel mit Dächlein). (x, y) = Fuß; 1 Feld, fest."""
    _infotafel(art, int(seed) % 2).auf(base, top, x, y)


@functools.lru_cache(maxsize=4)
def _fernrohr(seed):
    st = K.Stueck(-12, -30, 18, 8)
    d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    d.ellipse([*L(-5, -2), *L(5, 3)], fill=F.EI2, outline=INK)
    d.rectangle([*L(-2, -16), *L(1, 0)], fill=F.EI1, outline=INK); d.line([L(-1, -15), L(-1, -1)], fill=F.EI0)
    d.rectangle([*L(-3, -12), *L(2, -7)], fill=F.EI2, outline=INK); d.point(L(0, -10), fill=P.GOLD)       # Münzkasten
    c = (52, 92, 160) if seed % 2 == 0 else (178, 44, 40)
    d.polygon([L(-8, -18), L(7, -22), L(8, -16), L(-7, -13)], fill=c, outline=INK)                       # Kopf mit zwei Rohren
    d.line([L(-6, -17), L(6, -20)], fill=K.hell(c, 50))
    d.rectangle([*L(6, -23), *L(9, -15)], fill=F.EI3, outline=INK); d.point(L(8, -20), fill=P.GL0)
    d.rectangle([*L(-10, -18), *L(-8, -14)], fill=F.EI3)
    st.wirf(6)
    return st


def fernrohr(base, top, x, y, seed=0):
    """Münzfernrohr auf Säule (Blick nach rechts). (x, y) = Fuß; 1 Feld, fest."""
    _fernrohr(int(seed) % 2).auf(base, top, x, y)


@functools.lru_cache(maxsize=16)
def _brunnen(art, seed):
    if art == "rund":
        st = K.Stueck(-52, -84, 60, 26)
        d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
        E = lambda x0, y0, x1, y1, **k: d.ellipse([*L(x0, y0), *L(x1, y1)], **k)
        E(-48, -62, 48, 6, fill=F.BO2, outline=F.BO4)                                                   # Stufe
        E(-44, -60, 44, 2, fill=F.BO1)
        E(-38, -48, 38, 4, fill=F.SS3, outline=INK)                                                     # Beckenwand von vorn
        for k in range(-36, 37, 9):
            yy = -22 + math.sqrt(max(0, 1 - (k / 38) ** 2)) * 26
            d.line([L(k, yy - 7), L(k, yy - 1)], fill=F.SS4)
        E(-38, -56, 38, -4, fill=F.SS1, outline=INK)                                                    # Rand von oben
        E(-32, -52, 32, -9, fill=P.O3, outline=F.SS4)                                                   # Wasser
        E(-28, -50, 20, -16, fill=P.O2)
        for k, (x, y) in enumerate(((-18, -40), (6, -44), (14, -24), (-8, -20), (-22, -28), (20, -36))):
            d.line([L(x, y), L(x + 6, y)], fill=P.O0 if k % 2 else P.O1)
        E(-12, -36, 12, -22, fill=P.O4)                                                                 # Schatten der Säule im Wasser
        d.polygon([L(-5, -28), L(5, -28), L(4, -58), L(-4, -58)], fill=F.SS2, outline=INK)               # Säule
        d.line([L(-3, -30), L(-3, -57)], fill=F.SS0); d.line([L(3, -30), L(3, -57)], fill=F.SS4)
        E(-15, -66, 15, -54, fill=F.SS1, outline=INK); E(-11, -64, 11, -57, fill=P.O2, outline=F.SS4)   # obere Schale
        d.polygon([L(-2, -61), L(2, -61), L(1, -74), L(-1, -74)], fill=F.SS2, outline=INK)
        E(-3, -79, 3, -73, fill=F.BR1, outline=INK)
        for sx in (-1, 1):                                                                             # Wasserstrahlen
            for k in range(7): d.point(L(sx * (12 + k * 0.6), -58 + k * 4), fill=P.O0 if k % 2 else P.O1)
            d.line([L(sx * 16 - 2, -30), L(sx * 16 + 2, -30)], fill=P.O0)
        st.wirf(8)
    elif art == "wand":
        st = K.Stueck(-18, -40, 24, 12)
        d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
        d.rectangle([*L(-12, -34), *L(12, 0)], fill=F.SS2, outline=INK)
        d.pieslice([*L(-12, -42 + 2), *L(12, -24)], 180, 360, fill=F.SS1, outline=INK)
        d.rectangle([*L(-11, -31), *L(-8, -1)], fill=F.SS1); d.rectangle([*L(8, -31), *L(11, -1)], fill=F.SS3)
        d.ellipse([*L(-3, -27), *L(3, -21)], fill=F.BR1, outline=F.BR3); d.point(L(-1, -25), fill=F.BR0)   # Löwenkopf
        d.line([L(0, -21), L(0, -9)], fill=P.O1); d.line([L(1, -19), L(1, -10)], fill=P.O0)
        d.polygon([L(-14, -8), L(14, -8), L(11, 4), L(-11, 4)], fill=F.SS3, outline=INK)                 # Trog
        d.polygon([L(-12, -8), L(12, -8), L(11, -4), L(-11, -4)], fill=P.O3); d.line([L(-8, -6), L(2, -6)], fill=P.O0)
        d.line([L(-10, 0), L(10, 0)], fill=F.SS4)
        d.line([L(8, 4), L(10, 9)], fill=F.MOOS1)
        st.wirf(6)
    else:                                                                                              # Zisterne mit Eisenbügel
        st = K.Stueck(-22, -46, 28, 14)
        d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
        d.ellipse([*L(-17, -14), *L(17, 8)], fill=F.SS3, outline=INK)                                   # Brunnenring von vorn
        d.rectangle([*L(-17, -12), *L(17, -3)], fill=F.SS3); d.line([L(-17, -12), L(-17, -3)], fill=INK); d.line([L(17, -12), L(17, -3)], fill=INK)
        for x in (-10, -2, 7): d.line([L(x, -4), L(x, 5)], fill=F.SS4)
        d.line([L(-15, 0), L(15, 0)], fill=F.SS4)
        d.ellipse([*L(-17, -23), *L(17, -1)], fill=F.SS1, outline=INK)                                  # Rand
        d.ellipse([*L(-11, -19), *L(11, -5)], fill=F.TU2, outline=F.SS5)
        d.pieslice([*L(-11, -19), *L(11, -5)], 90, 270, fill=P.W1, outline=P.W3)                         # halber Holzdeckel
        d.line([L(-6, -17), L(-6, -7)], fill=P.W2)
        d.arc([*L(-15, -44), *L(15, -4)], 180, 360, fill=F.EI2, width=2)                                # Eisenbügel
        d.ellipse([*L(-3, -44), *L(3, -38)], fill=F.EI1, outline=INK)                                   # Rolle
        d.line([L(1, -38), L(4, -24)], fill=P.STRAW2)
        d.polygon([L(1, -24), L(8, -24), L(7, -17), L(2, -17)], fill=P.W1, outline=INK); d.line([L(1, -21), L(8, -21)], fill=F.EI2)   # Eimer
        st.wirf(7)
    return st


def brunnen(base, top, x, y, art="rund", seed=0):
    """Brunnen. 'rund': Becken mit Säule und Schale, 3 × 2 Felder; 'wand': Wandbrunnen mit Löwenkopf, 1 Feld; 'zisterne': Brunnenring mit
    Eisenbügel und Eimer, 1 Feld. (x, y) = Mitte der Unterkante; fest (der Rand des runden taugt als Sitzplatz)."""
    _brunnen(art, int(seed) % 2).auf(base, top, x, y)


@functools.lru_cache(maxsize=8)
def _sonnenuhr(art):
    st = K.Stueck(-18, -36, 24, 10)
    d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    if art == "sockel":
        d.polygon([L(-9, 3), L(-7, -3), L(7, -3), L(9, 3)], fill=F.SS3, outline=INK)
        d.rectangle([*L(-5, -16), *L(5, -3)], fill=F.SS2, outline=INK); d.line([L(-4, -15), L(-4, -4)], fill=F.SS0); d.line([L(4, -15), L(4, -4)], fill=F.SS4)
        d.ellipse([*L(-13, -26), *L(13, -12)], fill=F.MA1, outline=INK)
        d.ellipse([*L(-10, -24), *L(10, -14)], fill=F.MA0, outline=F.MA2)
        for k in range(9):
            a = math.pi + k * math.pi / 8
            d.point(L(math.cos(a) * 8, -19 + math.sin(a) * 4), fill=F.MA3)
        d.polygon([L(0, -19), L(0, -27), L(5, -19)], fill=F.BR1, outline=F.BR3)                           # Zeiger
        d.line([L(1, -19), L(8, -16)], fill=F.MA3)                                                       # sein Schatten
        st.wirf(6)
    else:
        d.rectangle([*L(-13, -30), *L(13, -4)], fill=F.KA1, outline=INK)
        d.rectangle([*L(-11, -28), *L(11, -6)], outline=P.RT2)
        for k in range(9):
            a = math.pi * 0.08 + k * math.pi * 0.84 / 8
            d.line([L(math.cos(a) * 4, -26 + math.sin(a) * 4), L(math.cos(a) * 10, -26 + math.sin(a) * 17)], fill=F.KA5)
            d.point(L(math.cos(a) * 10, -26 + math.sin(a) * 18), fill=P.RT3)
        d.ellipse([*L(-2, -28), *L(2, -24)], fill=P.YELLOW, outline=P.RT2)
        d.line([L(0, -26), L(5, -12)], fill=F.EI3); d.line([L(1, -26), L(8, -14)], fill=F.KA4)
    return st


def sonnenuhr(base, top, x, y, art="sockel", seed=0):
    """Sonnenuhr: 'sockel' (Steinsäule mit Marmorscheibe, 1 Feld, fest) oder 'wand' (bemalte Tafel für eine Hauswand, (x, y) = Mitte unten)."""
    _sonnenuhr(art).auf(base, top, x, y)


@functools.lru_cache(maxsize=8)
def _standbild(art, seed):
    st = K.Stueck(-14, -52, 20, 8)
    d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    d.polygon([L(-10, 3), L(-8, -3), L(8, -3), L(10, 3)], fill=F.SS3, outline=INK)
    d.rectangle([*L(-7, -16), *L(7, -3)], fill=F.SS2, outline=INK); d.rectangle([*L(-6, -15), *L(-4, -4)], fill=F.SS1)
    d.rectangle([*L(-3, -12), *L(3, -7)], fill=F.BR2, outline=F.BR3)
    d.rectangle([*L(-9, -19), *L(9, -16)], fill=F.SS1, outline=INK)
    T.statue(d, -st.ox, -20 - st.oy, 26, kopf=(art == "kopf"))
    st.wirf(8)
    return st


def standbild(base, top, x, y, art="torso", seed=0):
    """Römische Marmorstatue auf Sockel ('torso' ohne Kopf wie am Portal, 'kopf' mit). (x, y) = Fuß; 1 Feld, fest."""
    _standbild(art, 0).auf(base, top, x, y)


def _stufen(d, L, cx, y1, stufen):
    """Sockelstufen von vorn oben: je Stufe Trittfläche (hell) und Stirn (dunkler). stufen = [(halbe Breite, Tiefe der Trittfläche, Stirnhöhe)], y1 = Unterkante."""
    y = y1
    for hb, tf, sh in stufen:
        d.rectangle([*L(cx - hb, y - sh - tf), *L(cx + hb, y)], fill=F.BO1, outline=INK)
        d.rectangle([*L(cx - hb, y - sh), *L(cx + hb, y)], fill=F.SS3, outline=INK)
        for x in range(int(cx - hb) + 8, int(cx + hb), 14): d.line([L(x, y - sh + 1), L(x, y - 1)], fill=F.SS4)
        d.line([L(cx - hb + 1, y - sh - tf + 1), L(cx + hb - 1, y - sh - tf + 1)], fill=F.BO0)
        y -= sh + tf * 0.5
    return y


@functools.lru_cache(maxsize=4)
def _obelisk(seed):
    st = K.Stueck(-4, -150, 140, 104)
    d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    cx = 48
    y = _stufen(d, L, cx, 94, [(46, 16, 5), (36, 14, 5), (27, 12, 6)])
    for sx in (-1, 1):                                                                                 # Eckpoller mit Kette
        for yy in (92, 62):
            d.rectangle([*L(cx + sx * 44 - 2, yy - 9), *L(cx + sx * 44 + 2, yy)], fill=F.EI2, outline=INK); d.point(L(cx + sx * 44 - 1, yy - 8), fill=F.EI0)
        for k in range(11): d.point(L(cx + sx * 44, 64 + k * 2 + (1 if k % 2 else 0)), fill=F.EI3)
    yb = y - 2
    d.rectangle([*L(cx - 19, yb - 36), *L(cx + 19, yb)], fill=F.SS1, outline=INK)                          # Sockelblock
    d.rectangle([*L(cx + 8, yb - 35), *L(cx + 18, yb - 1)], fill=F.SS3); d.rectangle([*L(cx - 18, yb - 35), *L(cx - 15, yb - 1)], fill=F.SS0)
    d.rectangle([*L(cx - 11, yb - 28), *L(cx + 5, yb - 8)], fill=F.BR2, outline=F.BR3)                    # Bronzetafel mit Zeilen
    for k in range(5): d.line([L(cx - 8, yb - 25 + k * 4), L(cx + 2 - (k % 2) * 3, yb - 25 + k * 4)], fill=F.GS1 if k else F.BR0)
    d.rectangle([*L(cx - 22, yb - 40), *L(cx + 22, yb - 36)], fill=F.SS0, outline=INK)                    # Gesims
    d.line([L(cx - 21, yb - 36), L(cx + 21, yb - 36)], fill=F.SS4)
    ys = yb - 40; hs = 92
    d.polygon([L(cx - 10, ys), L(cx, ys), L(cx, ys - hs - 9), L(cx - 5, ys - hs)], fill=F.SS1, outline=INK)   # Schaft: links Licht
    d.polygon([L(cx, ys), L(cx + 10, ys), L(cx + 5, ys - hs), L(cx, ys - hs - 9)], fill=F.SS3, outline=INK)   # rechts Schatten
    for k in range(1, 9):
        yy = ys - k * hs / 9; w = 10 - 5 * k / 9
        d.line([L(cx - w + 1, yy), L(cx - 1, yy)], fill=F.SS2); d.line([L(cx + 1, yy), L(cx + w - 1, yy)], fill=F.SS4)
    d.line([L(cx - 7, ys - 3), L(cx - 4, ys - hs + 2)], fill=F.SS0)
    d.ellipse([*L(cx - 7, ys - 22), *L(cx + 7, ys - 6)], outline=F.BR2)                                  # Lorbeerkranz aus Bronze
    d.arc([*L(cx - 7, ys - 22), *L(cx + 7, ys - 6)], 200, 340, fill=F.GS1)
    d.line([L(cx, ys - 18), L(cx, ys - 9)], fill=F.BR1); d.line([L(cx - 3, ys - 11), L(cx + 3, ys - 11)], fill=F.BR1)   # Anker
    sh = Image.new("L", (st.w, st.h), 0)
    ImageDraw.Draw(sh).polygon([L(cx + 10, ys + 30), L(cx + 84, ys + 62), L(cx + 78, ys + 70), L(cx + 4, ys + 44)], fill=1)
    st.s = (np.asarray(sh) > 0) | K.wurf(np.asarray(st.b)[..., 3] > 0, 8)
    st.s &= ~(np.asarray(st.b)[..., 3] > 0)
    st.oben_ab(0)
    return st


def obelisk(base, top, x, y, seed=0):
    """Obelisk am Hafen (Denkmal der Korsaren): drei Stufen, Sockel mit Bronzetafel, Schaft mit Kranz und Anker, Poller mit Ketten.
    (x, y) = linke obere Ecke der Grundfläche 3 × 3 Felder (fest); der Schaft ragt auf top darüber hinaus."""
    _obelisk(0).auf(base, top, x, y)


@functools.lru_cache(maxsize=4)
def _denkmal(seed):
    st = K.Stueck(-6, -120, 220, 140)
    d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    cx = 80
    # Beet mit Eisengitter rundum
    d.rectangle([*L(2, 14), *L(158, 126)], fill=(122, 96, 62), outline=INK)
    rng = N.rnd(seed + 3)
    for _ in range(170):
        x, y = rng.uniform(7, 153), rng.uniform(20, 120)
        if abs(x - cx) < 58 and 34 < y < 118: continue
        K.busch(st.b, x - st.ox, y - st.oy, int(rng.integers(0, 9)), int(rng.integers(3, 6)), (P.RED, P.PINK, P.PAPER, None)[int(rng.integers(0, 4))])
    d = st.db()
    y = _stufen(d, L, cx, 118, [(58, 14, 5), (48, 12, 5), (39, 10, 6)])
    yb = y - 2
    d.rectangle([*L(cx - 30, yb - 30), *L(cx + 30, yb)], fill=F.MA1, outline=INK)                         # breiter Unterbau
    d.rectangle([*L(cx + 18, yb - 29), *L(cx + 29, yb - 1)], fill=F.MA2); d.rectangle([*L(cx - 29, yb - 29), *L(cx - 26, yb - 1)], fill=F.MA0)
    d.rectangle([*L(cx - 12, yb - 22), *L(cx + 12, yb - 6)], fill=F.BR2, outline=F.BR3)                   # Relieftafel
    for k in range(4): d.line([L(cx - 9, yb - 19 + k * 4), L(cx + 9 - (k % 2) * 4, yb - 19 + k * 4)], fill=F.GS1 if k else F.BR0)
    for sx in (-1, 1):                                                                                 # Bronzefiguren zu beiden Seiten
        x0 = cx + sx * 24
        d.polygon([L(x0 - 6, yb - 30), L(x0 - 5, yb - 44), L(x0 - 2, yb - 50), L(x0 + 3, yb - 50), L(x0 + 6, yb - 42), L(x0 + 7, yb - 30)], fill=F.GS1, outline=F.GS2)
        d.ellipse([*L(x0 - 3, yb - 56), *L(x0 + 3, yb - 50)], fill=F.GS0, outline=F.GS2)
        d.line([L(x0 + sx * 4, yb - 46), L(x0 + sx * 10, yb - 54)], fill=F.GS2, width=2)                  # erhobener Arm
        d.line([L(x0 - 3, yb - 44), L(x0 - 2, yb - 32)], fill=F.GS0)
        d.point([L(x0 + sx * 11, yb - 56), L(x0 + sx * 12, yb - 57), L(x0 + sx * 10, yb - 57)], fill=F.BR0)   # Kranz
    d.rectangle([*L(cx - 34, yb - 34), *L(cx + 34, yb - 30)], fill=F.MA0, outline=INK)
    yp = yb - 34
    d.polygon([L(cx - 14, yp), L(cx + 14, yp), L(cx + 11, yp - 46), L(cx - 11, yp - 46)], fill=F.MA1, outline=INK)   # hoher Pfeiler
    d.polygon([L(cx + 5, yp - 1), L(cx + 13, yp - 1), L(cx + 10, yp - 45), L(cx + 4, yp - 45)], fill=F.MA2)
    d.line([L(cx - 11, yp - 2), L(cx - 9, yp - 44)], fill=F.MA0)
    d.ellipse([*L(cx - 6, yp - 34), *L(cx + 6, yp - 20)], fill=F.BR2, outline=F.BR3); d.point(L(cx - 1, yp - 29), fill=F.BR0)   # Medaillon
    d.rectangle([*L(cx - 15, yp - 50), *L(cx + 15, yp - 46)], fill=F.MA0, outline=INK)
    ys = yp - 50                                                                                       # General mit erhobenem Säbel
    d.polygon([L(cx - 6, ys), L(cx - 5, ys - 14), L(cx - 6, ys - 24), L(cx + 6, ys - 24), L(cx + 5, ys - 14), L(cx + 6, ys)], fill=F.GS1, outline=F.GS2)
    d.line([L(cx, ys - 1), L(cx, ys - 12)], fill=F.GS2); d.line([L(cx - 4, ys - 22), L(cx - 3, ys - 4)], fill=F.GS0)
    d.ellipse([*L(cx - 3, ys - 31), *L(cx + 3, ys - 24)], fill=F.GS0, outline=F.GS2)
    d.rectangle([*L(cx - 4, ys - 33), *L(cx + 4, ys - 31)], fill=F.GS2)                                  # Mütze
    d.line([L(cx + 5, ys - 22), L(cx + 11, ys - 30)], fill=F.GS2, width=2)
    d.line([L(cx + 11, ys - 31), L(cx + 14, ys - 47)], fill=F.GS2, width=2); d.line([L(cx + 11, ys - 32), L(cx + 13, ys - 44)], fill=F.GS0)
    d.line([L(cx - 6, ys - 20), L(cx - 9, ys - 10)], fill=F.GS2, width=2)
    for x in range(2, 159, 6):                                                                         # Gitter vorn und hinten, Pfosten
        d.line([L(x, 120), L(x, 127)], fill=F.EI3); d.line([L(x, 9), L(x, 15)], fill=F.EI2)
    d.line([L(2, 121), L(158, 121)], fill=F.EI2); d.line([L(2, 10), L(158, 10)], fill=F.EI2)
    for y in range(14, 126, 6): d.point([L(2, y), L(158, y)], fill=F.EI3)
    for x, yy in ((2, 127), (158, 127), (2, 15), (158, 15)): d.rectangle([*L(x - 2, yy - 10), *L(x + 2, yy)], fill=F.EI2, outline=INK)
    sh = Image.new("L", (st.w, st.h), 0)
    ImageDraw.Draw(sh).polygon([L(cx + 30, yb - 4), L(cx + 118, yb + 34), L(cx + 108, yb + 46), L(cx + 30, yb + 10)], fill=1)
    st.s = ((np.asarray(sh) > 0) | K.wurf(np.asarray(st.b)[..., 3] > 0, 6)) & ~(np.asarray(st.b)[..., 3] > 0)
    st.oben_ab(0)
    return st


def denkmal(base, top, x, y, seed=0):
    """Denkmal an der Vara de Rey: Blumenbeet mit Eisengitter, Stufen, Unterbau mit Bronzefiguren, Pfeiler und General mit Säbel.
    (x, y) = linke obere Ecke der Grundfläche 5 × 4 Felder (fest); Pfeiler und Figur ragen auf top darüber hinaus."""
    _denkmal(int(seed) % 3).auf(base, top, x, y)
