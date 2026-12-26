"""Stege, Liegeplatz-Zubehör und Hafenmöbel für tools/stadt/k_hafen.py. Jede Funktion baut ein Mal (Zeichenbrett), Ankerpunkt = (0, 0)."""
import math
import numpy as np
import k_hafen_kern as K
import k_hafen_teile as T
from k_hafen_kern import N, P, H, Mal, dunkel, hell, misch
from k_hafen_yacht import _rng, _wahl

BLAU = (60, 130, 220)


def _kurve(p0, p1, sag=0.1, n=14, wackel=0.0, rng=None):
    """Punkte einer durchhängenden Linie von p0 nach p1 (Durchhang als Anteil der Länge, quer zur Linie nach unten im Bild)."""
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    if ny < 0: nx, ny = -nx, -ny
    out = []
    for i in range(n + 1):
        t = i / n; q = math.sin(math.pi * t) * sag * L + (rng.uniform(-wackel, wackel) if rng is not None and 0 < i < n else 0)
        out.append((p0[0] + dx * t + nx * q, p0[1] + dy * t + ny * q))
    return out


# ------------------------------------------------------------------ Stege
STEGFARBEN = {"schwimm": (H.TG0, H.TG1, H.TG2, H.BE1, 3), "holz": (P.W1, P.W2, P.W3, P.W2, 5), "beton": (H.BE1, H.BE2, H.BE3, H.KS1, 7)}


def steg(L, ang, art, seed, opt):
    rng = _rng(art, seed)
    c0, c1, c2, rand, wurf = STEGFARBEN[art]
    Bw = opt.get("breite") or {"schwimm": 40, "holz": 48, "beton": 80}[art]
    fl = opt.get("fingerlaenge", 128 if art == "schwimm" else 0); fa = opt.get("finger", 176 if art == "schwimm" else 0)
    seiten = {"beide": (-1, 1), "links": (-1,), "rechts": (1,), "keine": ()}[opt.get("seiten", "beide")]
    if not fa or not fl: seiten = (); fl = 0
    kopf = opt.get("kopf", False)
    m = Mal(L + (Bw if kopf else 0), Bw + 2 * fl + 16, ang, rand=18, hoch=12, start=True)
    hB = Bw / 2
    s = m.neu(wurf)
    us = []
    if seiten:
        k = fa * 0.5
        while k < L - 12: us.append(k); k += fa
    for ui in us:                                                                                  # Finger
        for sg in seiten:
            a, b = sorted((sg * (hB - 1), sg * (hB + fl)))
            s.planken([(ui - 7, a), (ui + 7, a), (ui + 7, b), (ui - 7, b)], c0, c1, abstand=4, quer=False, seed=seed + int(ui), outline=c2)
            for q in (-1, 1):
                s.poly([(ui + q * 7, sg * hB), (ui + q * 19, sg * hB), (ui + q * 7, sg * (hB + 13))], fill=rand, outline=c2)
            for f in (0.35, 0.8):
                for q in (-1, 1): T.klampe(s, ui + q * 5, sg * (hB + fl * f), ri=1)
    box = [(0, -hB), (L, -hB), (L, hB), (0, hB)]
    if art == "beton":
        def fn(U, V, X, Y):
            a = np.zeros((len(X), 4), np.uint8); a[:] = (*c0, 255)
            n = N.fbm(X, Y, 34, 51 + seed); a[n > 0.6] = (*H.BE0, 255); a[n < 0.36] = (*c1, 255)
            a[N.hash2(X, Y, 53 + seed) < 0.02] = (*c2, 255)
            a[(U.astype(np.int64) % 96 == 0)] = (*c1, 255)
            kante = np.abs(V) > hB - 6
            a[kante] = (*H.KS1, 255); a[kante & (U.astype(np.int64) % 16 == 0)] = (*H.KS2, 255); a[np.abs(np.abs(V) - (hB - 6)) < 0.7] = (*H.KS2, 255)
            a[np.abs(V) > hB - 1.5] = (*H.KS0, 255)
            return a
        s.muster(box, fn)
        if kopf:
            s.kreis(L, 0, hB * 1.25, fill=c0, outline=c2); s.kreis(L, 0, hB * 1.25 - 5, outline=H.KS2); s.kreis(L, 0, hB * 1.25 - 1, outline=H.KS1); s.kreis(L, 0, hB * 1.25 - 3, outline=H.KS1)
        k = 40
        while k < L - 10:                                                                          # Scheuerleisten
            for sg in (-1, 1): s.box(k - 2, sg * hB, k + 2, sg * (hB + 2), fill=H.GU0)
            k += 80
    else:
        s.planken(box, c0, c1, abstand=4 if art == "schwimm" else 5, quer=True, seed=seed, outline=None)
        for sg in (-1, 1):
            a, b = sorted((sg * hB, sg * (hB - 3)))
            s.box(0, a, L, b, fill=rand); s.linie([(0, sg * (hB - 3)), (L, sg * (hB - 3))], c2)
            if art == "holz": s.linie([(0, sg * (hB - 1)), (L, sg * (hB - 1))], P.W0)
        if art == "schwimm":
            k = 192
            while k < L - 20: s.linie([(k, -hB), (k, hB)], H.ST3); s.linie([(k + 1, -hB + 3), (k + 1, hB - 3)], H.ST0); k += 192
            s.box(0, -hB + 5, 30, hB - 5, fill=H.ST0, outline=H.ST3)                                 # Zugangsrampe
            for q in range(3, 30, 3): s.linie([(q, -hB + 6), (q, hB - 6)], H.ST1)
            for sg in (-1, 1): s.linie([(0, sg * (hB - 5)), (30, sg * (hB - 5))], H.ST2, 2)
        if kopf: s.planken([(L - 2, -hB - 26), (L + Bw * 0.8, -hB - 26), (L + Bw * 0.8, hB + 26), (L - 2, hB + 26)], c0, c1, abstand=4, quer=False, seed=seed + 2, outline=c2)
    k = 70
    while k < L - 8:
        if not any(abs(k - ui) < 26 for ui in us):
            for sg in (-1, 1): T.klampe(s, k, sg * (hB - (9 if art == "beton" else 5)))
        k += 88
    s.umriss(P.INK)
    # Pfähle, Poller, Säulen
    pf = m.neu(wurf + 3)
    if art == "schwimm":
        for ui in us:
            for sg in seiten:
                pf.kreis(ui, sg * (hB + fl + 5), 4.5, fill=H.EI1, outline=P.INK); pf.kreis(ui - 1, sg * (hB + fl + 5) - 1, 2, fill=H.GC1)
                pf.box(ui - 3, sg * (hB + fl) - 1, ui + 3, sg * (hB + fl) + 1, fill=H.ST2)
        k = 96
        while k < L:
            sg = 1 if int(k / 96) % 2 else -1
            if not any(abs(k - ui) < 24 for ui in us) or not seiten:
                pf.kreis(k, sg * (hB + 5), 5, fill=H.EI1, outline=P.INK); pf.kreis(k - 1, sg * (hB + 5) - 1, 2.5, fill=H.GC1); pf.box(k - 3, sg * hB - 1, k + 3, sg * hB + 1, fill=H.ST2)
            k += 192
        pf.kreis(L + 5, 0, 5, fill=H.EI1, outline=P.INK); pf.kreis(L + 4, -1, 2.5, fill=H.GC1)
    elif art == "holz":
        k = 10
        while k < L:
            for sg in (-1, 1):
                pf.kreis(k, sg * (hB + 1), 4, fill=P.W2, outline=P.W3); pf.kreis(k - 1, sg * (hB + 1) - 1, 1.5, fill=P.W0)
                if rng.random() < 0.18: T.reifen(pf, k + 14, sg * (hB + 3), 3.5)
            k += 48
    else:
        k = 64
        while k < L - 10:
            for sg in (-1, 1):
                pf.kreis(k, sg * (hB - 10), 5, fill=H.EI1, outline=P.INK); pf.kreis(k - 1, sg * (hB - 10) - 1, 2, fill=H.EI0)
            k += 128
    if art == "schwimm":                                                                           # Versorgungssäulen an jedem zweiten Finger
        z = m.neu(2)
        for i, ui in enumerate(us):
            if i % 2: continue
            x, y = m.p(ui + 22, 0)
            z.d.rectangle([x - 2, y - 9, x + 2, y], fill=H.GC1, outline=H.ST3); z.d.rectangle([x - 2, y - 11, x + 2, y - 9], fill=BLAU, outline=H.NV2); z.d.point((x, y - 5), fill=H.NV0)
        x, y = m.p(L - 12, 0)
        z.d.ellipse([x - 5, y - 5, x + 5, y + 5], outline=H.SOR, width=3); z.d.point((x - 4, y), fill=P.WH0); z.d.point((x + 4, y), fill=P.WH0)
    return m


# ------------------------------------------------------------------ Dinge
def poller(art, seed, opt, ang):
    m = Mal(24, 20, 0, rand=8, hoch=6); s = m.neu(3)
    if art == "poller-doppel":
        s.rund(-11, -4, 11, 5, 2, fill=H.EI2, outline=P.INK)
        for q in (-6, 6): s.kreis(q, -1, 4.5, fill=H.EI1, outline=P.INK); s.kreis(q - 1, -2, 2, fill=H.EI0)
        s.box(-6, -2, 6, 0, fill=H.EI1); s.linie([(-5, -2), (5, -2)], H.EI0)
    elif art == "poller-stein":
        s.kreis(0, 1, 7, fill=H.KS2, outline=H.BE3); s.kreis(0, -1, 6, fill=H.KS1, outline=H.BE3); s.kreis(-1, -2, 3.5, fill=H.KS0)
        s.kreis(0, -1, 6, outline=dunkel(H.KS2, 0.8)); s.punkt(2, 2, H.RO1); s.punkt(3, 1, H.RO0)
    else:
        s.kreis(0, 2, 6.5, fill=H.EI2, outline=P.INK); s.kreis(0, -1, 5.5, fill=H.EI1, outline=P.INK); s.kreis(-1, -2, 2.5, fill=H.EI0); s.punkt(-2, -3, H.ST0)
        if opt.get("farbe"): s.kreis(0, -1, 5.5, fill=opt["farbe"], outline=P.INK); s.kreis(-1, -2, 2.5, fill=hell(opt["farbe"], 40))
    if opt.get("tau"):
        s.kreis(0, 2, 7, outline=H.TAU1); s.kreis(0, 2, 8, outline=H.TAU2)
    return m


def ring(art, seed, opt, ang):
    m = Mal(20, 14, ang, rand=6); s = m.neu(1)
    s.box(-3, -3, 3, 3, fill=H.ST2, outline=H.EI2); s.punkt(0, 0, H.ST0)
    s.kreis(5, 0, 4.5, outline=H.EI2); s.kreis(5, 0, 3.5, outline=H.EI0)
    s.punkt(6, 3, H.RO1)
    return m


def leiter(art, seed, opt, ang):
    """Leiter in der Kaimauer: Ankerpunkt an der Kaikante, läuft in Richtung lage ins Wasser."""
    m = Mal(40, 14, ang, rand=6, start=True); s = m.neu(0)
    for sg in (-1, 1):
        s.linie([(-7, sg * 4), (-2, sg * 4)], H.SGE, 2)
        s.linie([(-2, sg * 4), (9, sg * 4)], H.ST0, 2); s.linie([(9, sg * 4), (24, sg * 4)], (*H.ST0, 110), 2)
    for u in (1, 5): s.linie([(u, -4), (u, 4)], H.ST1)
    for u in (10, 15, 20): s.linie([(u, -4), (u, 4)], (*H.ST1, 110))
    return m


def rettungsring(art, seed, opt, ang):
    m = Mal(18, 14, 0, rand=8, hoch=24); s = m.neu(3)
    x, y = m.p(0, 0)
    s.d.rectangle([x - 1, y - 10, x + 1, y], fill=H.ST2, outline=H.ST3)
    s.d.rectangle([x - 8, y - 23, x + 8, y - 7], fill=P.WH0, outline=P.INK); s.d.rectangle([x - 8, y - 23, x + 8, y - 21], fill=H.SRT)
    s.d.ellipse([x - 6, y - 20, x + 6, y - 8], outline=H.SOR, width=3)
    for q in ((x - 5, y - 14), (x + 5, y - 14), (x, y - 19), (x, y - 9)): s.d.rectangle([q[0] - 1, q[1] - 1, q[0] + 1, q[1] + 1], fill=P.WH0)
    return m


def stromsaeule(art, seed, opt, ang):
    kab = opt.get("kabel")
    R = int(max(abs(kab[0]), abs(kab[1]))) * 2 + 20 if kab else 16
    m = Mal(R, R, 0, rand=10, hoch=18)
    x, y = m.p(0, 0)
    if kab:
        rng = N.rnd(seed + 3); c = m.neu(0)
        c.d.line(_kurve((x + 2, y), (x + kab[0], y + kab[1]), 0.12, 12, 1.2, rng), fill=opt.get("kabelfarbe", H.SGE), width=1)
        if opt.get("schlauch", True): c.d.line(_kurve((x - 2, y), (x + kab[0] - 4, y + kab[1]), 0.2, 12, 1.5, rng), fill=(70, 150, 200), width=1)
    s = m.neu(3)
    s.d.rectangle([x - 4, y - 2, x + 4, y + 2], fill=H.BE2, outline=H.BE3)
    s.d.rectangle([x - 3, y - 13, x + 3, y], fill=H.GC1, outline=H.ST3)
    s.d.rectangle([x - 3, y - 16, x + 3, y - 13], fill=BLAU, outline=H.NV2); s.d.point((x, y - 15), fill=(220, 240, 255))
    s.d.point((x - 1, y - 9), fill=H.NV1); s.d.point((x + 1, y - 9), fill=H.NV1); s.d.point((x, y - 5), fill=H.ST2); s.d.line([(x - 2, y - 11), (x - 2, y - 2)], fill=H.GC0)
    return m


def wasserschlauch(art, seed, opt, ang):
    Lh = opt.get("laenge", 70); rng = N.rnd(seed + 9)
    col = opt.get("farbe") or _wahl(rng, [(70, 160, 90), BLAU, H.SGE, H.SOR])
    m = Mal(Lh + 10, 30, ang, rand=12, start=True); s = m.neu(1)
    pts = [(u, math.sin(u / 8.0 + seed) * 6 * min(1, u / 20)) for u in range(8, int(Lh), 3)]
    s.linie(pts, dunkel(col, 0.6), 3); s.linie(pts, col, 1)
    for r_ in (7, 5, 3): s.kreis(0, 0, r_, outline=col if r_ != 5 else dunkel(col, 0.7))
    s.kreis(0, 0, 7.6, outline=dunkel(col, 0.5)); s.fleck(0, 0, H.ST2, 1)
    e = pts[-1]; s.fleck(e[0] + 2, e[1], H.MS1, 1)
    return m


def schuhkorb(art, seed, opt, ang):
    rng = N.rnd(seed + 4)
    m = Mal(34, 22, 0, rand=8); s = m.neu(2)
    s.oval(0, 0, 11, 8, fill=P.STRAW1, outline=P.STRAW3); s.oval(0, 0, 8.5, 5.5, fill=P.STRAW3)
    for i in range(18):
        a = i * math.tau / 18; s.punkt(math.cos(a) * 9.8, math.sin(a) * 6.8, P.STRAW0 if i % 2 else P.STRAW2)
    schuhe = [P.WH0, H.NV0, P.PINK, P.W1, H.SGE, (40, 40, 46), P.TEAL]
    for _ in range(int(rng.integers(3, 6))):
        c = _wahl(rng, schuhe); u = rng.uniform(-6, 5); v = rng.uniform(-3.5, 2)
        s.box(u, v, u + 2, v + 3, fill=c); s.box(u + 3, v + rng.uniform(-1, 1), u + 5, v + 3, fill=c)
    c = _wahl(rng, schuhe)
    s.box(14, 2, 16, 6, fill=c, outline=dunkel(c, 0.5)); s.box(17, 3, 19, 7, fill=c, outline=dunkel(c, 0.5))     # ein Paar daneben
    return m


def teppich(art, seed, opt, ang):
    """Roter Teppich: Ankerpunkt am Anfang (Bootsseite), läuft in Richtung lage."""
    Lc = opt.get("laenge", 96); Bc = opt.get("breite", 26); col = opt.get("farbe") or (H.TEP0, H.TEP1, H.TEP2)
    m = Mal(Lc, Bc, ang, rand=6, start=True); s = m.neu(0)

    def fn(U, V, X, Y):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*col[1], 255)
        a[N.hash2(X, Y, 61 + seed) < 0.12] = (*col[0], 255); a[N.hash2(X, Y, 62 + seed) < 0.06] = (*col[2], 255)
        a[np.abs(np.abs(V) - (Bc / 2 - 3.5)) < 0.8] = (*H.MS1, 255)
        a[(np.abs(V) > Bc / 2 - 1.2)] = (*col[2], 255)
        a[(U < 2.5) | (U > Lc - 2.5)] = (*H.MS0, 255); a[((U < 2.5) | (U > Lc - 2.5)) & (V.astype(np.int64) % 3 == 0)] = (*H.MS2, 255)
        a[(np.abs(U - Lc * 0.4) < 0.7) & (np.abs(V) < Bc / 2 - 4)] = (*col[2], 255)                      # Falte
        return a
    s.muster([(0, -Bc / 2), (Lc, -Bc / 2), (Lc, Bc / 2), (0, Bc / 2)], fn)
    return m


def kordel(art, seed, opt, ang):
    """Absperrkordel: Ständer aus Messing mit roter Kordel; Ankerpunkt am ersten Ständer, läuft in Richtung lage."""
    Lk = opt.get("laenge", 96); n = max(1, round(Lk / 40)); col = opt.get("farbe", H.TEP1)
    m = Mal(Lk, 10, ang, rand=12, hoch=12, start=True); s = m.neu(2)
    ps = [i * Lk / n for i in range(n + 1)]
    for a, b in zip(ps, ps[1:]):
        p0 = m.p(a, 0, 7); p1 = m.p(b, 0, 7)
        pts = _kurve(p0, p1, 0.09, 8)
        s.d.line([(x, y + 1) for x, y in pts], fill=dunkel(col, 0.6), width=1); s.d.line(pts, fill=col, width=2)
    for u in ps:
        x, y = m.p(u, 0)
        s.d.ellipse([x - 3, y - 2, x + 3, y + 2], fill=H.MS2, outline=dunkel(H.MS2, 0.6))
        s.d.line([(x, y), (x, y - 8)], fill=H.MS1, width=2); s.d.point((x - 1, y - 5), fill=H.MS0)
        s.d.rectangle([x - 1, y - 10, x + 1, y - 8], fill=H.MS0, outline=H.MS2)
    return m


def gangway(art, seed, opt, ang):
    """Gangway vom Boot (Ankerpunkt) zum Kai in Richtung lage. art 'planke': schlichtes Brett der Fischer."""
    Lg = opt.get("laenge", 72); holz = art == "planke"; w = 4 if holz else 6.5
    m = Mal(Lg, 16, ang, rand=10, hoch=6, start=True); s = m.neu(3)
    if holz:
        s.planken([(0, -w), (Lg, -w), (Lg, w), (0, w)], P.W0, P.W2, abstand=4, quer=False, seed=seed, outline=P.W3)
        k = 6
        while k < Lg - 3: s.linie([(k, -w + 1), (k, w - 1)], P.W2); k += 9
    else:
        s.planken([(0, -w), (Lg, -w), (Lg, w), (0, w)], H.TG0, H.TG1, abstand=4, quer=True, seed=seed, outline=H.ST3)
        for sg in (-1, 1):
            s.linie([(1, sg * w), (Lg - 1, sg * w)], H.ST0)
            k = 3
            while k < Lg: s.fleck(k, sg * w, H.ST3, 0); k += 12
        s.box(-4, -w + 1, 1, w - 1, fill=H.ST1, outline=H.ST3)
        for sg in (-1, 1): s.fleck(Lg - 2, sg * (w - 1), H.EI2, 1)
    return m


def fender_ding(art, seed, opt, ang):
    m = Mal(16, 16, ang, rand=6); s = m.neu(2)
    if art == "fender-kugel":
        c = opt.get("farbe", H.SOR); s.kreis(0, 0, 6, fill=c, outline=P.INK); s.kreis(-1.5, -1.5, 2.5, fill=hell(c, 50)); s.fleck(0, -6, H.NV1, 1)
    else: T.fender(s, 0, 0, quer=False, col=opt.get("farbe"))
    return m


def leine_mal(dx, dy, seed, opt):
    """Festmacher: Leine vom Ankerpunkt nach (dx, dy), hängt leicht durch, am Ende ein Auge um den Poller."""
    R = 2 * int(max(abs(dx), abs(dy))) + 24
    m = Mal(R, R, 0, rand=6); s = m.neu(1)
    x, y = m.p(0, 0); col = opt.get("farbe", H.TAU1)
    pts = _kurve((x, y), (x + dx, y + dy), opt.get("durchhang", 0.07), max(6, int(math.hypot(dx, dy) / 8)))
    if opt.get("dick", 1) > 1: s.d.line(pts, fill=dunkel(col, 0.6), width=3)
    s.d.line(pts, fill=col, width=1)
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        if i % 2: s.d.point(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), fill=dunkel(col, 0.68))
    if opt.get("auge", True): s.d.ellipse([x + dx - 4, y + dy - 3, x + dx + 4, y + dy + 4], outline=col)
    return m


def tankstelle(art, seed, opt, ang):
    """Bootstankstelle: Platte 5 x 3 Felder, Kassenhäuschen, zwei Zapfsäulen unter einem Dach (top), Fässer, Löscher. Zapfseite unten."""
    m = Mal(176, 104, 0, rand=14, hoch=34)
    x, y = m.p(0, 0)
    b = m.neu(0)

    def platte(U, V, X, Y):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*H.BE1, 255)
        n = N.fbm(X, Y, 30, 21 + seed); a[n > 0.62] = (*H.BE0, 255); a[n < 0.33] = (*H.BE2, 255)
        a[(X % 32 == 0) | (Y % 32 == 0)] = (*H.BE2, 255)
        fl = N.fbm(X, Y, 14, 23 + seed) > 0.72; a[fl & (V > 0)] = (*H.BE3, 255)                          # Ölflecken
        unten = V > 44
        a[unten] = (*H.SGE, 255); a[unten & (((U + V).astype(np.int64) // 6) % 2 == 0)] = (*H.EI2, 255)
        return a
    b.muster([(-84, -48), (84, -48), (84, 50), (-84, 50)], platte)
    b.umriss(H.BE3)
    k = m.neu(9)                                                                                   # Kassenhäuschen
    k.box(-80, -44, -30, -8, fill=H.GC1); k.licht(H.GC0, H.GC3, 2)
    k.box(-74, -38, -58, -24, fill=P.WH0, outline=H.ST2)                                           # Schild auf dem Dach: Tropfen
    k.poly([(-66, -36), (-62, -30), (-63, -27), (-66, -26), (-69, -27), (-70, -30)], fill=BLAU)
    k.box(-50, -36, -36, -28, fill=H.ST0, outline=H.ST2)
    k.box(-80, -8, -30, 8, fill=H.GC2); k.box(-80, 5, -30, 8, fill=H.SRT)
    k.box(-75, -5, -52, 3, fill=H.GLA2, outline=H.GLA3); k.linie([(-73, -3), (-64, -3)], H.GLA0); k.box(-46, -5, -36, 8, fill=H.NV1, outline=H.NV3); k.fleck(-38, 2, H.MS1, 0)
    k.umriss(P.INK)
    z = m.neu(4)                                                                                   # Zapfsäulen
    for qx, c in ((8, H.SRT), (50, H.SGN)):
        z.d.rectangle([x + qx - 9, y + 12, x + qx + 9, y + 18], fill=H.BE2, outline=H.BE3)
        z.d.rectangle([x + qx - 6, y - 8, x + qx + 6, y + 15], fill=H.GC1, outline=P.INK)
        z.d.rectangle([x + qx - 6, y - 8, x + qx + 6, y - 4], fill=c); z.d.rectangle([x + qx - 4, y - 2, x + qx + 4, y + 3], fill=H.EI2); z.d.point((x + qx - 2, y), fill=H.SGN); z.d.point((x + qx + 1, y), fill=H.SGN)
        z.d.line(_kurve((x + qx + 6, y + 2), (x + qx + 10, y + 13), 0.5, 6), fill=H.GU1, width=1); z.d.rectangle([x + qx + 9, y + 11, x + qx + 11, y + 15], fill=H.EI1)
    z.d.line(_kurve((x + 14, y + 15), (x + 30, y + 46), 0.3, 10), fill=H.GU1, width=2)              # langer Schlauch zur Kante
    z.d.rectangle([x - 26, y - 4, x - 23, y + 4], fill=H.SRT, outline=H.SRT2); z.d.point((x - 25, y - 5), fill=H.EI2)     # Löscher
    f = m.neu(3)
    for (fx, fy), c in (((66, -30), BLAU), ((74, -22), H.SRT), ((62, -18), BLAU)):
        f.kreis(fx, fy, 6, fill=c, outline=P.INK); f.kreis(fx, fy, 4, outline=hell(c, 40)); f.punkt(fx - 2, fy - 2, P.WH0)
    f.box(58, 16, 76, 30, fill=H.SGE, outline=H.EI2); f.box(58, 16, 76, 20, fill=hell(H.SGE, 30)); f.linie([(62, 25), (72, 25)], H.EI2)     # Bindemittel-Kiste
    for qx in (-60, 76): f.kreis(qx, 40, 4, fill=H.EI1, outline=P.INK); f.punkt(qx - 1, 39, H.EI0)
    st = m.neu(0)
    for qx in (-12, 70):
        for qy in (-6, 20): st.d.line([(x + qx, y + qy), (x + qx, y + qy - 26)], fill=H.ST2, width=2)
    d = m.neu(10, "top")                                                                           # Dach über den Säulen
    d.d.rectangle([x - 18, y - 44, x + 76, y - 6], fill=H.GC1); d.licht(H.GC0, H.GC3, 2)
    d.d.rectangle([x - 18, y - 10, x + 76, y - 3], fill=H.SRT); d.d.rectangle([x - 18, y - 6, x + 76, y - 4], fill=P.WH0)
    for qx in (0, 30, 58): d.d.rectangle([x + qx - 6, y - 36, x + qx + 6, y - 22], fill=H.ST0, outline=H.ST2)
    d.umriss(P.INK)
    return m


def kran(art, seed, opt, ang):
    """Säulendrehkran: Sockel am Ankerpunkt, Ausleger (top) zeigt in Richtung lage."""
    La = opt.get("laenge", 120); col = opt.get("farbe", H.SGE); hz = 46
    m = Mal(2 * La + 40, 2 * La + 40, ang, rand=14, hoch=hz + 12)
    b = m.neu(4)
    x, y = m.p(0, 0)
    b.d.regular_polygon((x, y, 13), 8, fill=H.BE2, outline=H.BE3); b.d.regular_polygon((x, y, 9), 8, fill=H.EI1, outline=P.INK)
    for i in range(8): b.d.point((x + math.cos(i * math.tau / 8) * 11, y + math.sin(i * math.tau / 8) * 11), fill=H.EI2)
    t = m.neu(0, "top")
    t.d.rectangle([x - 4, y - hz, x + 4, y], fill=col, outline=P.INK); t.d.line([(x - 2, y - hz + 2), (x - 2, y - 2)], fill=hell(col, 50)); t.d.line([(x + 3, y - hz + 2), (x + 3, y - 2)], fill=dunkel(col, 0.7))
    a0 = m.p(-La * 0.25, 0, hz); a1 = m.p(La, 0, hz + 6)
    t.d.line([a0, a1], fill=P.INK, width=7); t.d.line([a0, a1], fill=col, width=5)
    n = int(La * 1.25 / 10)
    for i in range(n):                                                                             # Fachwerk
        q0 = (a0[0] + (a1[0] - a0[0]) * i / n, a0[1] + (a1[1] - a0[1]) * i / n); q1 = (a0[0] + (a1[0] - a0[0]) * (i + 1) / n, a0[1] + (a1[1] - a0[1]) * (i + 1) / n)
        t.d.line([(q0[0], q0[1] - 2), (q1[0], q1[1] + 2)], fill=dunkel(col, 0.6), width=1)
    t.d.line([(a0[0], a0[1] - 3), (a1[0], a1[1] - 3)], fill=hell(col, 50), width=1)
    g = m.p(-La * 0.25, 0, hz - 2); t.d.rectangle([g[0] - 7, g[1] - 6, g[0] + 7, g[1] + 6], fill=H.EI1, outline=P.INK)          # Gegengewicht
    t.d.rectangle([x - 6, y - hz - 5, x + 6, y - hz + 4], fill=H.GC1, outline=P.INK); t.d.rectangle([x - 4, y - hz - 3, x + 4, y - hz], fill=H.GLA2)   # Führerhaus
    hk = m.p(La, 0, 14)
    t.d.line([a1, hk], fill=H.EI2, width=1); t.d.rectangle([hk[0] - 2, hk[1] - 2, hk[0] + 2, hk[1] + 2], fill=H.SGE, outline=P.INK); t.d.arc([hk[0] - 3, hk[1] + 1, hk[0] + 3, hk[1] + 7], 0, 200, fill=H.EI2)
    s0 = m.p(-La * 0.25, 0); s1 = m.p(La, 0)
    m.gd.line([(s0[0] + 22, s0[1] + 14), (s1[0] + 22, s1[1] + 14)], fill=1, width=5); m.gd.line([(x, y), (x + 22, y + 14)], fill=1, width=7)
    return m


def portalkran(art, seed, opt, ang):
    """Bootslift auf vier Rädern (fährt über die Slipbahn): Ankerpunkt in der Mitte, offen in Richtung lage."""
    La = opt.get("laenge", 176); w = opt.get("breite", 112) / 2; col = opt.get("farbe", BLAU); hz = 30
    m = Mal(La, 2 * w + 24, ang, rand=20, hoch=hz + 10)
    b = m.neu(3)
    for su in (-1, 1):
        for sv in (-1, 1):
            b.rund(su * (La / 2 - 14) - 9, sv * w - 5, su * (La / 2 - 14) + 9, sv * w + 5, 2, fill=H.GU0, outline=P.INK); b.linie([(su * (La / 2 - 14) - 6, sv * w - 3), (su * (La / 2 - 14) + 6, sv * w - 3)], H.EI0)
    t = m.neu(0, "top")
    for su in (-1, 1):
        for sv in (-1, 1):
            p0 = m.p(su * (La / 2 - 14), sv * w); p1 = m.p(su * (La / 2 - 14), sv * w, hz)
            t.d.line([p0, p1], fill=P.INK, width=6); t.d.line([p0, p1], fill=dunkel(col, 0.8), width=4)
    for sv in (-1, 1):
        q0 = m.p(-La / 2, sv * w, hz); q1 = m.p(La / 2, sv * w, hz)
        t.d.line([q0, q1], fill=P.INK, width=11); t.d.line([q0, q1], fill=col, width=9); t.d.line([(q0[0] - 1, q0[1] - 3), (q1[0] - 1, q1[1] - 3)], fill=hell(col, 50), width=1)
    q0 = m.p(-La / 2 + 5, -w, hz); q1 = m.p(-La / 2 + 5, w, hz)
    t.d.line([q0, q1], fill=P.INK, width=11); t.d.line([q0, q1], fill=col, width=9)
    for su in (-0.22, 0.25):                                                                       # Gurte
        q0 = m.p(su * La, -w, hz - 3); q1 = m.p(su * La, w, hz - 3)
        pts = _kurve(q0, q1, 0.16, 8); t.d.line(pts, fill=dunkel(H.SGE, 0.6), width=4); t.d.line(pts, fill=H.SGE, width=2)
        for q in (q0, q1): t.d.rectangle([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 3], fill=H.EI1, outline=P.INK)
    c = m.p(La / 2 - 30, w, hz + 2); t.d.rectangle([c[0] - 8, c[1] - 9, c[0] + 8, c[1] + 5], fill=H.GC1, outline=P.INK); t.d.rectangle([c[0] - 6, c[1] - 7, c[0] + 6, c[1] - 1], fill=H.GLA2)
    for sv in (-1, 1):
        s0 = m.p(-La / 2, sv * w); s1 = m.p(La / 2, sv * w)
        m.gd.line([(s0[0] + 16, s0[1] + 10), (s1[0] + 16, s1[1] + 10)], fill=1, width=9)
    return m


def slip(art, seed, opt, ang):
    """Slipanlage: Betonrampe ab der Kaikante (Ankerpunkt) in Richtung lage ins Wasser; das untere Drittel liegt unter Wasser."""
    Ls = opt.get("laenge", 192); Bs = opt.get("breite", 96)
    m = Mal(Ls, Bs, ang, rand=14, start=True); s = m.neu(0)

    def fn(U, V, X, Y):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*H.BE1, 255)
        n = N.fbm(X, Y, 28, 11 + seed); a[n > 0.6] = (*H.BE0, 255); a[n < 0.36] = (*H.BE2, 255)
        a[(U.astype(np.int64) % 7 == 0)] = (*H.BE2, 255)
        tief = np.clip((U - Ls * 0.5) / (Ls * 0.5), 0, 1)
        alge = (N.fbm(X, Y, 10, 13 + seed) < 0.26 + (1 - np.abs(tief - 0.22) * 4).clip(0, 1) * 0.3) & (U > Ls * 0.46) & (U < Ls * 0.78)
        a[alge] = (*misch(H.ALG0, H.BE2, 0.35), 255); a[alge & (N.hash2(X, Y, 14) < 0.3)] = (*H.ALG0, 255)
        a[np.abs(np.abs(V) - 14) < 1.2] = (*H.EI1, 255); a[(np.abs(np.abs(V) - 14) < 1.2) & (U.astype(np.int64) % 12 < 2)] = (*H.RO1, 255)
        kante = np.abs(V) > Bs / 2 - 5
        a[kante] = (*H.KS1, 255); a[kante & (U.astype(np.int64) % 18 == 0)] = (*H.KS2, 255); a[np.abs(V) > Bs / 2 - 1.3] = (*H.BE3, 255)
        nass = (U > Ls * 0.56) & (U < Ls * 0.6 + n * 8)
        a[nass, :3] = (a[nass, :3] * 0.8).astype(np.uint8)
        a[:, 3] = (255 - np.clip((U - Ls * 0.6) / (Ls * 0.4), 0, 1) ** 0.6 * 225).astype(np.uint8)
        a[(U > Ls * 0.6) & (a[:, 3] > 150), 3] = 150
        saum = np.abs(U - (Ls * 0.6 + (n - 0.5) * 10)) < 1.0
        a[saum] = (*H.HW0, 220)
        return a
    s.muster([(0, -Bs / 2), (Ls, -Bs / 2), (Ls, Bs / 2), (0, Bs / 2)], fn)
    w = m.neu(2)
    w.box(-12, -7, 2, 7, fill=H.ST2, outline=P.INK); w.box(-9, -4, -1, 4, fill=H.TAU1, outline=H.TAU2); w.fleck(-12, 0, H.SRT, 1)
    w.linie([(2, 0), (Ls * (0.3 if opt.get("trailer") else 0.12), 0)], H.TAU2)
    if opt.get("trailer"):
        u0 = Ls * 0.3
        for sg in (-1, 1):
            w.linie([(u0, sg * 14), (u0 + 70, sg * 14)], H.ST3, 3); w.linie([(u0, sg * 14), (u0 + 70, sg * 14)], H.ST1, 1)
            w.rund(u0 + 40, sg * 19 - 3, u0 + 56, sg * 19 + 3, 1.5, fill=H.GU0, outline=P.INK)
        for q in (10, 36, 62): w.linie([(u0 + q, -14), (u0 + q, 14)], H.ST2, 2)
        w.linie([(u0, -14), (u0 - 14, 0), (u0, 14)], H.ST2, 2)
    return m


def leuchtfeuer(art, seed, opt, ang):
    """Leuchtfeuer der Hafeneinfahrt: runder Sockel 1 x 1 Feld (fest), Turm und Laterne in top. art: leuchtfeuer-gruen / leuchtfeuer-rot."""
    col = H.SGN if art.endswith("gruen") else H.SRT; hz = opt.get("hoehe", 64)
    m = Mal(40, 40, 0, rand=44, hoch=hz + 30)
    x, y = m.p(0, 0)
    b = m.neu(5)
    b.kreis(0, 0, 17, fill=H.BE1); b.licht(H.BE0, H.BE3, 3); b.kreis(0, 0, 13, fill=H.BE0, outline=H.BE2)
    for i in range(10): b.punkt(math.cos(i * math.tau / 10) * 15, math.sin(i * math.tau / 10) * 15, H.ST3)
    b.umriss(P.INK)
    t = m.neu(0, "top")
    t.d.polygon([(x - 9, y + 2), (x + 9, y + 2), (x + 6, y - hz), (x - 6, y - hz)], fill=col)
    t.d.ellipse([x - 9, y - 2, x + 9, y + 5], fill=col)
    t.d.polygon([(x + 3, y + 4), (x + 9, y + 2), (x + 6, y - hz), (x + 2, y - hz)], fill=dunkel(col, 0.72))
    t.d.line([(x - 6, y), (x - 4, y - hz + 1)], fill=hell(col, 60), width=2)
    for z0, z1 in ((hz * 0.42, hz * 0.62),):
        wl = 9 - 3 * z0 / hz
        t.d.polygon([(x - wl, y - z0), (x + wl, y - z0), (x + wl - 0.6, y - z1), (x - wl + 0.6, y - z1)], fill=P.WH0)
        t.d.polygon([(x + 2, y - z0), (x + wl, y - z0), (x + wl - 0.6, y - z1), (x + 2, y - z1)], fill=H.GC3)
    t.d.rectangle([x - 3, y - 12, x + 2, y - 1], fill=H.EI2); t.d.point((x + 1, y - 6), fill=H.MS1)     # Tür
    t.d.rectangle([x - 10, y - hz - 4, x + 10, y - hz], fill=H.EI1, outline=P.INK)                   # Umgang
    for q in range(-9, 10, 3): t.d.line([(x + q, y - hz - 9), (x + q, y - hz - 4)], fill=H.ST2)
    t.d.line([(x - 10, y - hz - 9), (x + 10, y - hz - 9)], fill=H.ST2)
    t.d.rectangle([x - 5, y - hz - 16, x + 5, y - hz - 4], fill=H.GLA0, outline=P.INK); t.d.rectangle([x - 2, y - hz - 13, x + 2, y - hz - 7], fill=(255, 244, 170)); t.d.line([(x, y - hz - 16), (x, y - hz - 4)], fill=H.GLA2)
    t.d.polygon([(x - 7, y - hz - 16), (x + 7, y - hz - 16), (x + 3, y - hz - 22), (x - 3, y - hz - 22)], fill=col, outline=P.INK)
    t.d.line([(x, y - hz - 22), (x, y - hz - 27)], fill=P.INK); t.d.point((x, y - hz - 28), fill=H.SRT)
    t.umriss(P.INK)
    m.gd.polygon([(x - 6, y + 2), (x + 8, y - 2), (x + 8 + hz * 0.7, y - 2 + hz * 0.42), (x - 2 + hz * 0.7, y + 6 + hz * 0.42)], fill=1)
    return m


def boje(art, seed, opt, ang):
    if art == "boje-kette":
        Lk = opt.get("laenge", 160)
        m = Mal(Lk, 10, ang, rand=8, start=True); s = m.neu(1)
        s.linie([(0, 0), (Lk, 0)], (*H.TAU1, 170))
        k = 0; i = 0
        while k <= Lk:
            c = H.SOR if i % 3 else P.WH0
            s.oval(k, 0, 3.5, 2.5, fill=c, outline=dunkel(c, 0.55)); s.punkt(k - 1, -1, hell(c, 50)); k += 14; i += 1
        return m
    m = Mal(24, 24, 0, rand=10, hoch=18); s = m.neu(2)
    x, y = m.p(0, 0)
    s.d.arc([x - 10, y - 2, x + 10, y + 8], 15, 165, fill=(*H.HW0, 170)); s.d.arc([x - 13, y - 1, x + 13, y + 11], 40, 140, fill=(*H.HW0, 110))
    if art == "boje-rot":                                                                          # Tonne, stumpf
        s.d.rectangle([x - 5, y - 11, x + 5, y + 1], fill=H.SRT); s.d.ellipse([x - 5, y - 2, x + 5, y + 4], fill=H.SRT2); s.d.ellipse([x - 5, y - 14, x + 5, y - 8], fill=hell(H.SRT, 40))
        s.d.rectangle([x + 2, y - 10, x + 5, y + 1], fill=H.SRT2); s.d.rectangle([x - 1, y - 20, x + 1, y - 12], fill=H.EI2); s.d.rectangle([x - 3, y - 23, x + 3, y - 19], fill=H.SRT)
    elif art == "boje-gruen":                                                                      # Tonne, spitz
        s.d.ellipse([x - 6, y - 3, x + 6, y + 4], fill=H.SGN2); s.d.polygon([(x - 6, y), (x + 6, y), (x, y - 16)], fill=H.SGN); s.d.polygon([(x + 1, y), (x + 6, y), (x, y - 16)], fill=H.SGN2)
        s.d.line([(x - 3, y - 3), (x - 1, y - 11)], fill=hell(H.SGN, 60)); s.d.polygon([(x - 3, y - 17), (x + 3, y - 17), (x, y - 22)], fill=H.SGN)
    elif art == "boje-fest":                                                                       # Festmacherboje
        s.d.ellipse([x - 7, y - 8, x + 7, y + 5], fill=P.WH0); s.d.chord([x - 7, y - 8, x + 7, y + 5], 0, 180, fill=opt.get("farbe", BLAU)); s.d.ellipse([x - 4, y - 7, x, y - 3], fill=P.WH0)
        s.d.ellipse([x - 2, y - 12, x + 2, y - 7], outline=H.ST2); s.d.line([(x - 6, y + 4), (x - 16, y + 12)], fill=(*H.TAU1, 120))
    else:                                                                                          # gelbe Kugel mit Kreuz
        s.d.ellipse([x - 6, y - 8, x + 6, y + 4], fill=H.SGE); s.d.chord([x - 6, y - 8, x + 6, y + 4], 320, 130, fill=dunkel(H.SGE, 0.78)); s.d.ellipse([x - 4, y - 7, x - 1, y - 4], fill=hell(H.SGE, 60))
        s.d.line([(x, y - 8), (x, y - 14)], fill=H.EI2); s.d.line([(x - 3, y - 18), (x + 3, y - 12)], fill=H.SGE, width=2); s.d.line([(x + 3, y - 18), (x - 3, y - 12)], fill=H.SGE, width=2)
    s.umriss(P.INK)
    return m


def anker(art, seed, opt, ang):
    """Anker als Denkmal auf einem Steinsockel (3 x 2 Felder, fest)."""
    m = Mal(100, 60, 0, rand=14, hoch=10)
    b = m.neu(5)
    b.rund(-46, -26, 46, 26, 5, fill=H.KS1); b.licht(H.KS0, H.KS2, 3)
    b.rund(-40, -21, 40, 21, 4, fill=H.KS0, outline=H.KS2)
    for q in (-20, 0, 20): b.linie([(q, -21), (q, 21)], H.KS1)
    b.linie([(-40, 0), (40, 0)], H.KS1)
    b.box(-9, 13, 11, 19, fill=H.MS1, outline=H.MS2); b.linie([(-6, 15), (2, 15)], H.MS2); b.linie([(-6, 17), (7, 17)], H.MS2)
    b.umriss(H.BE3)
    a = m.neu(4)
    a.linie([(-28, 7), (24, -9)], H.EI1, 6)
    a.linie([(-25, -6), (-17, 19)], H.EI1, 4)                                                      # Stock
    a.linie([(30, -24), (33, -12), (28, 0), (20, 8)], H.EI1, 5)                                    # Arme
    a.poly([(30, -30), (38, -22), (27, -19)], fill=H.EI1); a.poly([(14, 13), (25, 12), (20, 3)], fill=H.EI1)     # Flunken
    a.kreis(-33, 9, 5.5, outline=H.EI1); a.kreis(-33, 9, 4.5, outline=H.EI1)
    a.linie([(-27, 5), (23, -11)], H.EI0); a.linie([(31, -23), (33, -13)], H.EI0)
    a.umriss(P.INK)
    c = m.neu(1)
    for i in range(7): c.oval(-36 + i * 1.5 - (i % 2) * 2, 14 + i * 2.6, 2.5, 1.8, outline=H.EI1 if i % 2 else H.EI0)
    return m


def fischkisten(art, seed, opt, ang):
    """Stapel Fischkisten (2 x 1,5 Felder, fest): Kunststoffkisten in drei Farben, einige mit Eis und Fang."""
    rng = N.rnd(seed + 31)
    m = Mal(64, 44, 0, rand=10, hoch=10)
    farben = [H.NV0, H.NV0, H.GC2, H.SOR, H.BG0]
    s = m.neu(2)
    for i in range(3):
        for j in range(2):
            if rng.random() < 0.9: T.kiste(s, -16 + i * 15 + rng.uniform(-1, 1), -4 + j * 11, 7, 5, col=_wahl(rng, farben), inhalt=_wahl(rng, ["eis", "fisch", "leer", "eis"]))
    T.kiste(s, 26, 8, 7, 5, col=_wahl(rng, farben), inhalt="fisch", ri=1)
    for _ in range(6): s.punkt(rng.uniform(-22, 20), rng.uniform(12, 16), P.WH0)
    s2 = m.neu(3)
    for i in range(int(rng.integers(1, 3))):
        T.kiste(s2, -14 + i * 15 + rng.uniform(-2, 2), -9, 7, 5, col=_wahl(rng, farben), inhalt=_wahl(rng, ["eis", "leer"]))
    return m


def eismaschine(art, seed, opt, ang):
    """Eismaschine der Fischer (1,5 x 1 Feld, fest): Schrank mit Schneezeichen, Klappe, Pfütze, Kiste Eis daneben."""
    m = Mal(64, 40, 0, rand=10, hoch=10)
    p = m.neu(0); p.oval(6, 18, 14, 5, fill=(*H.HW0, 90)); p.oval(-8, 20, 6, 3, fill=(*H.HW0, 70))
    s = m.neu(7)
    s.box(-20, -16, 14, 0, fill=H.GC1); s.licht(H.GC0, H.GC3, 2)
    for q in (-14, -10, -6): s.linie([(q, -12), (q, -5)], H.ST1)
    s.box(2, -12, 10, -5, fill=H.ST0, outline=H.ST2)
    s.box(-20, 0, 14, 14, fill=H.GC2)
    s.box(-17, 2, -2, 12, fill=BLAU, outline=H.NV2)
    for a, b in (((-13, 7), (-6, 7)), ((-9.5, 3.5), (-9.5, 10.5)), ((-12, 4.5), (-7, 9.5)), ((-12, 9.5), (-7, 4.5))): s.linie([a, b], P.WH0)
    s.box(2, 3, 11, 12, fill=H.ST1, outline=H.ST3); s.linie([(4, 5), (9, 5)], H.ST0); s.fleck(6, 9, H.EI2, 0)
    s.umriss(P.INK)
    k = m.neu(2); T.kiste(k, 26, 8, 7, 5, col=H.NV0, inhalt="eis"); k.linie([(17, 14), (22, 17)], H.ST1, 2)
    return m


def netzberg(art, seed, opt, ang):
    """Netzberg auf dem Kai (2 x 1,5 Felder, fest): zwei Haufen, Schwimmerleine."""
    rng = N.rnd(seed + 41); r = opt.get("r", 17)
    m = Mal(r * 4, r * 3, 0, rand=10)
    s = m.neu(3)
    T.netzhaufen(s, -r * 0.4, 0, r, seed=seed)
    if opt.get("zwei", True): T.netzhaufen(s, r * 0.9, r * 0.25, r * 0.7, seed=seed + 5)
    l = m.neu(0)
    pts = [(r * 1.2 + i * 3, r * 0.7 + math.sin(i * 0.9 + seed) * 3) for i in range(8)]
    l.linie(pts, H.TAU1)
    for i, q in enumerate(pts[::2]): l.fleck(q[0], q[1], H.KORK0 if i % 2 else H.SOR, 1)
    return m


def netz(art, seed, opt, ang):
    """Netz zum Flicken ausgebreitet (bleibt begehbar): Maschen, Schwimmerleine, Bleileine."""
    Ln = opt.get("laenge", 96); Bn = opt.get("breite", 60); rng = N.rnd(seed + 43)
    c = opt.get("farbe") or _wahl(rng, [(H.NE0, H.NE1), (H.NR0, H.NR1), (H.BG0, H.BG1)])
    m = Mal(Ln, Bn, ang, rand=8); s = m.neu(0)

    def fn(U, V, X, Y):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*c[0], 34)
        a[((X + Y) % 6 == 0) | ((X - Y) % 6 == 0)] = (*c[1], 190)
        fal = N.fbm(X, Y, 16, 47 + seed); a[(fal > 0.62) & (a[:, 3] < 100)] = (*c[0], 120); a[fal < 0.3, 3] = 0
        return a
    s.muster([(-Ln / 2, -Bn / 2), (Ln / 2, -Bn / 2 + 5), (Ln / 2 - 6, Bn / 2), (-Ln / 2 + 4, Bn / 2 - 4)], fn)
    k = -Ln / 2
    while k < Ln / 2: s.fleck(k, -Bn / 2 + (k + Ln / 2) * 5 / Ln, H.KORK0, 1); k += 9
    k = -Ln / 2 + 4
    while k < Ln / 2 - 6: s.punkt(k, Bn / 2 - 4 + (k + Ln / 2) * 4 / Ln, H.EI1); k += 4
    return m


def reusen(art, seed, opt, ang):
    """Reusen gestapelt (1,5 x 1 Feld, fest), mit Leine und Markierboje."""
    rng = N.rnd(seed + 51)
    m = Mal(60, 40, 0, rand=10, hoch=10)

    def korb(s, u, v):
        s.rund(u - 10, v - 6, u + 10, v + 6, 3, fill=(150, 142, 112), outline=H.EI2)
        def fn(U, V, X, Y):
            a = np.zeros((len(X), 4), np.uint8); a[:] = (150, 142, 112, 255); a[((X + Y) % 3 == 0)] = (104, 98, 78, 255); a[((X - Y) % 3 == 0)] = (184, 176, 140, 255); return a
        s.muster([(u - 8, v - 4), (u + 8, v - 4), (u + 8, v + 4), (u - 8, v + 4)], fn)
        for q in (-4, 4): s.linie([(u + q, v - 6), (u + q, v + 6)], H.EI2)
        s.oval(u - 8, v, 2, 3, fill=H.EI2)
    s = m.neu(2)
    for q in ((-12, 2), (10, 3), (-1, 12)): korb(s, q[0] + rng.uniform(-1, 1), q[1])
    s2 = m.neu(3); korb(s2, -2, -5)
    l = m.neu(1)
    l.linie([(12, 10), (20, 14), (24, 9), (27, 13)], H.SOR)
    x, y = m.p(27, 13)
    l.d.ellipse([x - 3, y - 2, x + 3, y + 3], fill=H.SOR, outline=H.SOR2); l.d.line([(x, y), (x, y - 12)], fill=P.W3); l.d.polygon([(x + 1, y - 12), (x + 7, y - 10), (x + 1, y - 7)], fill=H.SRT)
    return m


def waage(art, seed, opt, ang):
    """Fischwaage (1 x 1 Feld, fest): Riffelblech, Säule mit runder Anzeige, Kiste mit Fang."""
    m = Mal(34, 30, 0, rand=10, hoch=22)
    s = m.neu(2)
    s.box(-12, -8, 12, 10, fill=H.ST0, outline=P.INK)
    def fn(U, V, X, Y):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*H.ST0, 255); a[((X + Y) % 4 == 0)] = (*H.ST1, 255); a[((X - Y) % 4 == 0) & (X % 2 == 0)] = (*H.GC0, 255); return a
    s.muster([(-10, -6), (10, -6), (10, 8), (-10, 8)], fn)
    if opt.get("kiste", True): T.kiste(s, -2, 1, 7, 5, col=H.NV0, inhalt="fisch")
    x, y = m.p(0, 0)
    t = m.neu(3)
    t.d.rectangle([x + 9, y - 16, x + 11, y - 6], fill=H.ST2, outline=H.ST3)
    t.d.ellipse([x + 3, y - 28, x + 17, y - 14], fill=P.WH0, outline=H.SRT, width=2); t.d.line([(x + 10, y - 21), (x + 13, y - 25)], fill=P.INK); t.d.point((x + 10, y - 21), fill=H.SRT)
    for q in ((x + 6, y - 21), (x + 14, y - 21), (x + 10, y - 25)): t.d.point(q, fill=H.ST3)
    t.umriss(P.INK)
    return m


def taurolle(art, seed, opt, ang):
    c = opt.get("farbe", H.TAU1)
    m = Mal(24, 24, 0, rand=6); s = m.neu(1)
    s.kreis(0, 0, 9, fill=dunkel(c, 0.6))
    for i, r_ in enumerate((8, 6, 4, 2)): s.kreis(0, 0, r_, fill=c if i % 2 == 0 else hell(c, 26), outline=dunkel(c, 0.66))
    s.linie([(8, 2), (13, 6), (12, 10)], c)
    return m


def fass(art, seed, opt, ang):
    rng = N.rnd(seed + 61); c = opt.get("farbe") or _wahl(rng, [BLAU, H.SRT, H.BG0, H.ST1, H.SGE])
    m = Mal(18, 18, 0, rand=8); s = m.neu(4)
    s.kreis(0, 0, 6.5, fill=c, outline=P.INK); s.kreis(0, 0, 4.5, outline=hell(c, 44)); s.kreis(-1, -1, 4, fill=hell(c, 14))
    s.punkt(2, -2, H.EI2); s.punkt(-2, 2, H.EI2); s.punkt(3, 3, H.RO1)
    return m


def kisten(art, seed, opt, ang):
    """Holzkisten auf einer Palette (1,5 x 1 Feld, fest)."""
    rng = N.rnd(seed + 71)
    m = Mal(50, 36, 0, rand=10, hoch=8)
    s = m.neu(1); s.planken([(-22, -14), (22, -14), (22, 14), (-22, 14)], P.W0, P.W2, abstand=6, quer=True, seed=seed, outline=P.W3)
    k = m.neu(4)
    for (u, v, a, b) in ((-10, -3, 10, 9), (11, 2, 9, 8)):
        k.box(u - a, v - b, u + a, v + b, fill=P.W1, outline=P.W3)
        for q in range(int(-b) + 3, int(b), 4): k.linie([(u - a + 1, v + q), (u + a - 1, v + q)], P.W2)
        k.linie([(u - a + 1, v - b + 1), (u + a - 1, v + b - 1)], P.W0); k.linie([(u - a + 1, v - b + 1), (u + a - 1, v - b + 1)], P.W0)
    k2 = m.neu(3); k2.box(-14, -12, 0, -1, fill=P.W0, outline=P.W3); k2.linie([(-13, -7), (-1, -7)], P.W2); k2.fleck(-7, -6, _wahl(rng, [H.SRT, BLAU, H.SGN]), 2)
    return m


DINGE = {
    "poller": poller, "poller-doppel": poller, "poller-stein": poller, "ring": ring, "leiter": leiter, "rettungsring": rettungsring,
    "stromsaeule": stromsaeule, "wasserschlauch": wasserschlauch, "schuhkorb": schuhkorb, "teppich": teppich, "kordel": kordel,
    "gangway": gangway, "planke": gangway, "fender": fender_ding, "fender-kugel": fender_ding, "tankstelle": tankstelle, "kran": kran,
    "portalkran": portalkran, "slip": slip, "leuchtfeuer-gruen": leuchtfeuer, "leuchtfeuer-rot": leuchtfeuer,
    "boje-gelb": boje, "boje-rot": boje, "boje-gruen": boje, "boje-fest": boje, "boje-kette": boje, "anker": anker,
    "fischkisten": fischkisten, "eismaschine": eismaschine, "netzberg": netzberg, "netz": netz, "reusen": reusen, "waage": waage,
    "taurolle": taurolle, "fass": fass, "kisten": kisten,
}
