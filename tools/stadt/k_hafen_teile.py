"""Kleinteile an Deck für tools/stadt/k_hafen.py: Liegen, Polster, Sofas, Tische, Whirlpool, Landeplatz, Beiboot, Winden, Fender.
Alle zeichnen in eine Schicht (k_hafen_kern.Schicht) in Schiffskoordinaten; ri = Ausrichtung in Vierteldrehungen (0: nach +u)."""
import math
import numpy as np
import k_hafen_kern as K
from k_hafen_kern import N, P, H, dunkel, hell, misch


def _r(ri, a, b):
    return ((a, b), (-b, a), (-a, -b), (b, -a))[ri % 4]


def rp(ri, pts, u, v):
    return [(u + _r(ri, a, b)[0], v + _r(ri, a, b)[1]) for a, b in pts]


def rbox(s, ri, u, v, a0, b0, a1, b1, **k):
    s.poly(rp(ri, [(a0, b0), (a1, b0), (a1, b1), (a0, b1)], u, v), **k)


def liege(s, u, v, ri=0, col=None, tuch=None, gestell=H.TK2):
    """Sonnenliege 2,0 x 0,7 m, Kopfteil in Richtung ri."""
    col = col or H.POLSTER[0]
    rbox(s, ri, u, v, -16, -5.5, 16, 5.5, fill=gestell, outline=dunkel(gestell, 0.55))
    rbox(s, ri, u, v, -14, -4, 14, 4, fill=col)
    rbox(s, ri, u, v, 7, -4, 14, 4, fill=hell(col, 16))
    s.linie(rp(ri, [(7, -4), (7, 4)], u, v), dunkel(col, 0.8))
    if tuch:
        rbox(s, ri, u, v, -12, -4, 3, 4, fill=tuch)
        s.linie(rp(ri, [(-8, -4), (-8, 4)], u, v), dunkel(tuch, 0.78))


def polster(s, u0, v0, u1, v1, col, naht=13, kissen=0):
    """Liegewiese: Polsterfläche mit Nähten; kissen: Anzahl Kissen an der Kante u1."""
    s.rund(u0, v0, u1, v1, 3, fill=col, outline=dunkel(col, 0.6))
    nc = dunkel(col, 0.87)
    k = u0 + naht
    while k < u1 - 3: s.linie([(k, v0 + 2), (k, v1 - 2)], nc); k += naht
    k = v0 + naht
    while k < v1 - 3: s.linie([(u0 + 2, k), (u1 - 2, k)], nc); k += naht
    for i in range(kissen):
        vv = v0 + (v1 - v0) * (i + 0.5) / kissen
        s.rund(u1 - 9, vv - 5, u1 - 2, vv + 5, 2, fill=hell(col, 22), outline=dunkel(col, 0.7))


def sofa(s, u0, v0, u1, v1, offen=0, col=None, d=7):
    """Sitzgruppe in U-Form; offen: die Seite ohne Polster (0: +u, 1: +v, 2: -u, 3: -v)."""
    col = col or H.POLSTER[1]
    seiten = {2: (u0, v0, u0 + d, v1), 0: (u1 - d, v0, u1, v1), 3: (u0, v0, u1, v0 + d), 1: (u0, v1 - d, u1, v1)}
    for k, q in seiten.items():
        if k != offen: s.box(*q, fill=col, outline=dunkel(col, 0.58))
    for k, q in seiten.items():
        if k != offen: s.box(q[0] + 1, q[1] + 1, q[2] - 1, q[3] - 1, fill=col)
    lehne = hell(col, 18)
    for k, q in seiten.items():
        if k == offen: continue
        if k == 2: s.box(q[0] + 1, q[1] + 1, q[0] + 3, q[3] - 1, fill=lehne)
        if k == 0: s.box(q[2] - 3, q[1] + 1, q[2] - 1, q[3] - 1, fill=lehne)
        if k == 3: s.box(q[0] + 1, q[1] + 1, q[2] - 1, q[1] + 3, fill=lehne)
        if k == 1: s.box(q[0] + 1, q[3] - 3, q[2] - 1, q[3] - 1, fill=lehne)


def tisch(s, u, v, ru, rv, col=H.TK1, seed=0, stuehle=0, stuhl=H.GC2):
    rng = N.rnd(seed + 17)
    for i in range(stuehle):
        a = i * math.tau / stuehle + 0.4
        cu, cv = u + math.cos(a) * (ru + 6), v + math.sin(a) * (rv + 6)
        s.box(cu - 3.5, cv - 3.5, cu + 3.5, cv + 3.5, fill=stuhl, outline=dunkel(stuhl, 0.55))
        s.box(cu - 2, cv - 2, cu + 1, cv + 1, fill=hell(stuhl, 20))
    s.oval(u, v, ru, rv, fill=col, outline=dunkel(col, 0.5))
    s.oval(u - 1, v - 1, max(1, ru - 3), max(1, rv - 3), fill=hell(col, 12))
    for _ in range(int(rng.integers(2, 5))):
        s.fleck(u + rng.uniform(-ru * 0.6, ru * 0.6), v + rng.uniform(-rv * 0.6, rv * 0.6), [P.WH0, H.SGE, P.TEAL, H.SRT, H.BG0][int(rng.integers(0, 5))], 1)


def whirlpool(s, u, v, r, seed=0):
    s.kreis(u, v, r, fill=H.GC1, outline=H.ST2)
    s.kreis(u, v, r - 3, fill=P.O3, outline=P.O4)
    s.kreis(u - 1, v - 1, r - 5, fill=P.O2)
    rng = N.rnd(seed + 5)
    for _ in range(int(r * 1.6)):
        a = rng.uniform(0, math.tau); q = rng.uniform(0, r - 5)
        s.punkt(u + math.cos(a) * q, v + math.sin(a) * q, P.O0)
    s.box(u - 2, v + r - 3, u + 2, v + r + 1, fill=H.ST0, outline=H.ST2)     # Einstieg


def becken(s, u0, v0, u1, v1, seed=0):
    """Rechteckiges Becken an Deck (Glaswände), mit Lichtnetz."""
    s.rund(u0, v0, u1, v1, 3, fill=H.GC1, outline=H.ST2)
    s.rund(u0 + 3, v0 + 3, u1 - 3, v1 - 3, 2, fill=P.O3, outline=P.O4)

    def fn(U, V, X, Y):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*P.O2, 255)
        w = N.value(X, Y, 7, 41 + seed)
        a[np.abs(w - 0.5) < 0.045] = (*P.O1, 255)
        a[N.hash2(X, Y, 43 + seed) < 0.02] = (*P.O0, 255)
        return a
    s.muster([(u0 + 5, v0 + 5), (u1 - 5, v0 + 5), (u1 - 5, v1 - 5), (u0 + 5, v1 - 5)], fn)
    s.linie([(u0 + 3, v0 + 6), (u0 + 3, v0 + 12)], H.ST0, 2)


def landeplatz(s, u, v, r, grund=H.AN1):
    """Hubschrauber-Landeplatz: Scheibe, gelber Ring, weißes H (Längsachse des Schiffs), Randlichter."""
    s.kreis(u, v, r, fill=grund, outline=dunkel(grund, 0.6))
    s.kreis(u, v, r - 4, outline=H.SGE); s.kreis(u, v, r - 5, outline=H.SGE)
    a = r * 0.36; b = r * 0.26
    for sv in (-b, b): s.linie([(u - a, v + sv), (u + a, v + sv)], P.WH0, 3)
    s.linie([(u, v - b), (u, v + b)], P.WH0, 3)
    for i in range(8):
        w = i * math.tau / 8 + 0.39
        s.fleck(u + math.cos(w) * (r - 1.5), v + math.sin(w) * (r - 1.5), H.SGN if i % 2 else H.SGE, 1)


def rib(s, u, v, L, B, ri=0, farbe=None, seed=0, motor=True, konsole=True):
    """Schlauchboot von oben: Wulst, Boden, Sitzbank, Steuerstand, Außenborder. Bug in Richtung ri."""
    rng = N.rnd(seed + 29)
    c = farbe or [H.AN0, H.SOR, H.GU0, H.GC2, H.NV0, H.SRT][int(rng.integers(0, 6))]
    hL, hB = L / 2, B / 2; t = max(3.0, B * 0.22)
    auss = [(-hL, -hB + 1), (hL * 0.35, -hB), (hL * 0.8, -hB * 0.55), (hL, 0), (hL * 0.8, hB * 0.55), (hL * 0.35, hB), (-hL, hB - 1)]
    s.poly(rp(ri, auss, u, v), fill=c, outline=P.INK)
    s.linie(rp(ri, [(-hL + 1, -hB + 2), (hL * 0.35, -hB + 1.5), (hL * 0.78, -hB * 0.5)], u, v), hell(c, 40))
    s.linie(rp(ri, [(-hL + 1, hB - 2), (hL * 0.35, hB - 1.5), (hL * 0.78, hB * 0.5)], u, v), dunkel(c, 0.7))
    inn = [(-hL + 1, -hB + t), (hL * 0.3, -hB + t), (hL * 0.68, 0), (hL * 0.3, hB - t), (-hL + 1, hB - t)]
    boden = [H.ST0, H.TG0, H.GC2][int(rng.integers(0, 3))]
    s.poly(rp(ri, inn, u, v), fill=boden, outline=dunkel(c, 0.55))
    for k in range(3):                                                           # Wulstnähte
        a = -hL + (k + 1) * L * 0.22
        s.linie(rp(ri, [(a, -hB + 1), (a, -hB + t - 1)], u, v), dunkel(c, 0.72)); s.linie(rp(ri, [(a, hB - 1), (a, hB - t + 1)], u, v), dunkel(c, 0.72))
    if L >= 44:
        s.poly(rp(ri, [(-hL * 0.55, -hB + t + 1), (-hL * 0.3, -hB + t + 1), (-hL * 0.3, hB - t - 1), (-hL * 0.55, hB - t - 1)], u, v), fill=[H.GC1, H.NV0, H.AN1][int(rng.integers(0, 3))], outline=H.AN2)
    else:
        s.linie(rp(ri, [(-hL * 0.2, -hB + t), (-hL * 0.2, hB - t)], u, v), H.TK2, 2)   # Ruderbank
    if konsole and L >= 56:
        s.poly(rp(ri, [(-2, -4), (7, -4), (9, 0), (7, 4), (-2, 4)], u, v), fill=H.GC1, outline=H.ST3)
        s.poly(rp(ri, [(5, -4), (7, -4), (9, 0), (7, 4), (5, 4)], u, v), fill=H.GLA2)
        s.fleck(*rp(ri, [(1, 0)], u, v)[0], H.AN2, 1)
    if motor:
        s.poly(rp(ri, [(-hL - 5, -3), (-hL, -3), (-hL, 3), (-hL - 5, 3)], u, v), fill=H.EI1, outline=P.INK)
        s.fleck(*rp(ri, [(-hL - 2.5, 0)], u, v)[0], H.ST0, 0)
        s.fleck(*rp(ri, [(-hL + 4, hB - t - 3)], u, v)[0], H.SRT, 1)             # Tank
    s.fleck(*rp(ri, [(hL - 2, 0)], u, v)[0], H.ST0, 0)                           # Bugöse


def jetski(s, u, v, ri=0, col=None):
    col = col or H.SRT
    s.poly(rp(ri, [(-22, -7), (10, -8), (24, 0), (10, 8), (-22, 7)], u, v), fill=col, outline=P.INK)
    s.poly(rp(ri, [(-18, -4), (4, -4), (4, 4), (-18, 4)], u, v), fill=H.AN2, outline=H.EI2)
    s.linie(rp(ri, [(8, -6), (8, 6)], u, v), H.EI1, 2)
    s.poly(rp(ri, [(11, -4), (20, 0), (11, 4)], u, v), fill=hell(col, 40))


def winde(s, u, v, ri=0, kette=None):
    """Ankerwinde: Trommel, Kettenstopper; kette = (du, dv) bis zur Klüse."""
    if kette:
        e = rp(ri, [kette], u, v)[0]
        s.linie([(u, v), e], H.EI1); s.fleck(e[0], e[1], H.EI2, 1)
    rbox(s, ri, u, v, -4, -5, 4, 5, fill=H.ST1, outline=H.ST3)
    rbox(s, ri, u, v, -2, -5, 2, -3, fill=H.EI1); rbox(s, ri, u, v, -2, 3, 2, 5, fill=H.EI1)
    s.fleck(u, v, H.ST0, 0)


def luke(s, u, v, a=5, b=5, glas=True):
    s.box(u - a, v - b, u + a, v + b, fill=H.GLA2 if glas else H.GC2, outline=H.ST2)
    if glas: s.linie([(u - a + 2, v - b + 2), (u - a + 2, v + b - 3)], H.GLA0)


def klampe(s, u, v, ri=0):
    rbox(s, ri, u, v, -3, -1, 3, 1, fill=H.ST1, outline=H.ST3)


def reling(s, L, B, prof, inset, t0, t1, schritt=11, col=H.ST0):
    """Relingstützen als Punktreihe entlang der Deckskante."""
    n = max(2, int((t1 - t0) * L / schritt))
    for i in range(n + 1):
        t = t0 + (t1 - t0) * i / n
        hb = K.halb(L, B, prof, t, inset)
        if hb < 2: continue
        for sg in (-1, 1): s.punkt((t - 0.5) * L, sg * hb, col)


def fender(s, u, v, quer=True, col=None):
    """Fender außen am Rumpf (0,25 x 0,7 m)."""
    col = col or H.GC1
    a, b = (2.5, 5.5) if quer else (5.5, 2.5)
    s.rund(u - a, v - b, u + a, v + b, 1.5, fill=col, outline=H.AN2)
    if quer: s.linie([(u - a + 1, v - b + 1), (u - a + 1, v + b - 1)], hell(col, 30)); s.fleck(u, v - b, H.NV1, 0); s.fleck(u, v + b, H.NV1, 0)
    else: s.linie([(u - a + 1, v - b + 1), (u + a - 1, v - b + 1)], hell(col, 30)); s.fleck(u - a, v, H.NV1, 0); s.fleck(u + a, v, H.NV1, 0)


def reifen(s, u, v, r=4):
    """Alter Autoreifen als Fender (Fischer, Lotse, Kaimauer)."""
    s.kreis(u, v, r, fill=H.GU0, outline=H.GU1); s.kreis(u, v, max(1, r - 2.5), fill=H.GU1)
    s.punkt(u - r * 0.6, v - r * 0.6, H.EI0)


def flagge(s, u, v, farben, z0=0, lang=12, hoch=14):
    """Flaggenstock (senkrecht, Schrägsicht) mit Tuch in Streifen."""
    x, y = s.m.p(u, v, z0)
    s.d.line([(x, y), (x, y - hoch)], fill=H.ST2, width=1)
    n = len(farben)
    for i, c in enumerate(farben):
        s.d.rectangle([x + 1, y - hoch + i * 7 // n, x + lang, y - hoch + (i + 1) * 7 // n - 1 + (1 if i == n - 1 else 0)], fill=c)
    s.d.point((x + lang, y - hoch + 7), fill=dunkel(farben[-1], 0.7))


def heckzeichen(s, u, v0, v1, seed=0, col=H.MS1):
    """Erfundener Name am Heck als Strichzeichen (unlesbar): kurze und lange Marken in einer Reihe quer."""
    rng = N.rnd(seed + 71)
    v = v0
    while v < v1 - 1:
        w = int(rng.integers(1, 4))
        if rng.random() < 0.8: s.linie([(u, v), (u, min(v1, v + w))], col)
        v += w + 2


def netzhaufen(s, u, v, r, seed=0, col=None):
    """Netzberg: Buckel aus Netz mit Schwimmern."""
    rng = N.rnd(seed + 91)
    c0, c1, c2 = col or [(H.NE0, H.NE1, H.NE2), (H.NR0, H.NR1, dunkel(H.NR1, 0.7)), (H.TAU0, H.TAU1, H.TAU2), (H.BG0, H.BG1, H.BG2)][int(rng.integers(0, 4))]
    lumps = [(rng.uniform(-0.4, 0.4) * r, rng.uniform(-0.35, 0.35) * r, r * rng.uniform(0.45, 0.7)) for _ in range(5)]
    for a, b, q in lumps: s.oval(u + a, v + b, q, q * 0.85, fill=c1, outline=c2)
    for a, b, q in lumps: s.oval(u + a, v + b, q - 1, q * 0.85 - 1, fill=c1)
    x0, y0 = s.m.p(u, v)
    for a, b, q in lumps:                                                        # Licht links oben im Bild, Maschen als Punktraster
        x, y = s.m.p(u + a, v + b)
        s.d.ellipse([x - q * 0.75, y - q * 0.7, x + q * 0.1, y + q * 0.05], fill=c0)
    A = s._arr(); R = int(r * 1.3) + 2
    ys, xs = np.mgrid[int(y0) - R:int(y0) + R, int(x0) - R:int(x0) + R]
    ok = (ys >= 0) & (ys < A.shape[0]) & (xs >= 0) & (xs < A.shape[1])
    ys, xs = ys[ok], xs[ok]
    for cc in (c0, c1):
        hit = (A[ys, xs, 0] == cc[0]) & (A[ys, xs, 1] == cc[1]) & (A[ys, xs, 2] == cc[2]) & (((xs + ys) % 3 == 0) | ((xs - ys) % 4 == 0)) & (N.hash2(xs, ys, seed) < 0.75)
        A[ys[hit], xs[hit]] = (*(c1 if cc == c0 else c2), 255)
    s._set(A)
    for _ in range(max(3, int(r * 0.7))):
        a = rng.uniform(0, math.tau); q = rng.uniform(0, r * 0.75)
        s.fleck(u + math.cos(a) * q, v + math.sin(a) * q * 0.8, H.KORK0 if rng.random() < 0.7 else H.SOR, 1)


def kiste(s, u, v, a=7, b=5, col=None, inhalt=None, ri=0):
    """Fischkiste aus Kunststoff von oben; inhalt: 'eis', 'fisch', 'leer'."""
    col = col or H.NV0
    rbox(s, ri, u, v, -a, -b, a, b, fill=col, outline=dunkel(col, 0.5))
    inn = {"eis": (226, 240, 246), "fisch": (176, 196, 206), "leer": dunkel(col, 0.72), None: dunkel(col, 0.72)}[inhalt]
    rbox(s, ri, u, v, -a + 2, -b + 2, a - 2, b - 2, fill=inn)
    if inhalt == "eis":
        for q in ((-2, -1), (2, 1), (0, 0)): s.punkt(u + q[0], v + q[1], P.WH0)
    if inhalt == "fisch":
        for q in ((-3, -1), (1, 0), (-1, 1)):
            e = rp(ri, [q, (q[0] + 3, q[1])], u, v); s.linie(e, (120, 138, 150)); s.punkt(e[1][0], e[1][1], (236, 240, 244))
    s.linie(rp(ri, [(-a + 1, -b + 1), (a - 1, -b + 1)], u, v), hell(col, 36))
