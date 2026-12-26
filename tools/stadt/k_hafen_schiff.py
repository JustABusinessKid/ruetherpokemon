"""Arbeitsboote und große Schiffe für tools/stadt/k_hafen.py: llaüt, Fähren, Ausflugsboot, Polizei, Lotse, Bug eines Kreuzfahrtschiffs."""
import math
import numpy as np
import k_hafen_kern as K
import k_hafen_teile as T
import k_hafen_yacht as Y
from k_hafen_kern import N, P, H, Mal, dunkel, hell, misch, rumpf, halb
from k_hafen_yacht import _rng, _wahl, aufbau, dachzeug, radarmast, rumpf_deck, WEISS

STAHLGRUEN = ((98, 150, 116), (72, 124, 94), (52, 98, 74))
STAHLROT = ((176, 92, 70), (150, 70, 54), (118, 52, 40))


def llaut(L, ang, art, seed, opt):
    """Fischerboot der Insel: weißer Holzrumpf, bunter Zierstreifen, Lateinerrute mit aufgetuchtem Segel, Netze und Kisten."""
    rng = _rng(art, seed)
    B = opt.get("breite") or round(L * 0.37)
    zier = opt.get("farbe") or _wahl(rng, H.BUNT)
    prof = K.prof_llaut
    m = Mal(L, B, ang, rand=20, hoch=44)
    U = lambda t: (t - 0.5) * L
    hb = lambda t, i=4.5: halb(L, B, prof, t, i)
    r = m.neu(3)
    r.poly(rumpf(L, B, prof), fill=H.GC1); r.licht(H.GC0, H.GC2, 2)
    r.poly(rumpf(L, B, prof, inset=2), fill=zier)
    deckf = _wahl(rng, [(H.TG0, H.TG1, H.TG2), (H.CR1, H.CR2, dunkel(H.CR2, 0.8)), (misch(zier, P.WH0, 0.72), misch(zier, P.WH0, 0.5), dunkel(zier, 0.7)), (H.TK0, H.TK1, H.TK3)])
    r.planken(rumpf(L, B, prof, inset=4.5), deckf[0], deckf[1], abstand=3, seed=seed, outline=deckf[2])
    for t in (0.0, 1.0):                                                                           # Stevenköpfe
        r.fleck(U(t) + (3 if t == 0 else -3), 0, P.W2, 1)
    for t in (0.2, 0.56):                                                                          # Duchten
        r.box(U(t) - 2, -hb(t), U(t) + 2, hb(t), fill=P.W1, outline=P.W3)
    r.box(U(0.33), -hb(0.33) * 0.42, U(0.46), hb(0.33) * 0.42, fill=P.W0, outline=P.W3)            # Motorkasten
    r.linie([(U(0.33), 0), (U(0.46), 0)], P.W2); r.fleck(U(0.44), hb(0.33) * 0.25, H.EI1, 1)
    r.linie([(U(0.0) + 3, 0), (U(0.16), 3)], P.W3, 2)                                              # Pinne
    kab = opt.get("kabine", L >= 110 and rng.random() < 0.6)
    r.umriss(P.INK)
    f = m.neu(1)
    for t in (0.3, 0.68):
        for sg in (-1, 1):
            if rng.random() < 0.75: T.reifen(f, U(t), sg * (halb(L, B, prof, t) + 3), 3.5)
    d = m.neu(2)
    if kab:
        d.rund(U(0.6), -hb(0.65) * 0.7, U(0.8), hb(0.65) * 0.7, 2, fill=H.GC1); d.licht(H.GC0, H.GC3, 2)
        d.rund(U(0.62), -hb(0.65) * 0.7 + 2, U(0.78), hb(0.65) * 0.7 - 2, 2, fill=zier, outline=dunkel(zier, 0.6))
        d.box(U(0.78), -hb(0.65) * 0.5, U(0.8) - 1, hb(0.65) * 0.5, fill=H.GLA2)
        d.linie([(U(0.64), -hb(0.65) * 0.3), (U(0.74), -hb(0.65) * 0.3)], hell(zier, 40))
        d.umriss(P.INK)
        d = m.neu(2)
    T.netzhaufen(d, U(0.12 if not kab else 0.1) + L * 0.04, rng.uniform(-2, 2), max(6, hb(0.15) * 0.7), seed=seed)
    n = int(rng.integers(1, 4))
    for i in range(n):
        T.kiste(d, U(0.5 if kab else 0.66) + rng.uniform(-3, 3), (i - (n - 1) / 2) * 11, 6, 4.5, col=_wahl(rng, [H.NV0, H.GC2, H.SOR, H.BG0]), inhalt=_wahl(rng, ["eis", "fisch", "leer"]))
    if not kab: d.kreis(U(0.84), 0, 4, outline=H.TAU2); d.kreis(U(0.84), 0, 2, outline=H.TAU1)      # Tau am Bug
    # Mast und Rute mit aufgetuchtem Segel (top)
    t = m.neu(0, "top")
    fx, fy = m.p(U(0.6), 0)
    hz = min(40, L * 0.28)
    t.d.line([(fx, fy), (fx + 2, fy - hz)], fill=P.W3, width=3); t.d.line([(fx, fy), (fx + 2, fy - hz)], fill=P.W1, width=1)
    a = m.p(U(0.08), -2, 9); b = m.p(U(0.97), 2, hz * 0.85)
    t.d.line([a, b], fill=P.W3, width=5); t.d.line([a, b], fill=H.CR0, width=3)
    t.d.line([(a[0], a[1] - 1), (b[0], b[1] - 1)], fill=P.WH0, width=1)
    for i in range(1, 7):
        q = (a[0] + (b[0] - a[0]) * i / 7, a[1] + (b[1] - a[1]) * i / 7)
        t.d.line([(q[0], q[1] - 2), (q[0], q[1] + 2)], fill=zier)
    m.schattenlinie(U(0.6), 0, hz * 0.4, 2)
    s0 = m.p(U(0.08), -2); s1 = m.p(U(0.97), 2)
    m.gd.line([(s0[0] + 4, s0[1] + 5), (s1[0] + 5, s1[1] + 6)], fill=1, width=3)
    return m


def _kontur(m, pts):
    return pts + [(u, -v) for u, v in reversed(pts)]


def faehre_schnell(L, ang, art, seed, opt):
    """Schnellfähre (Katamaran): drei Bugspitzen, breites Dach mit Farbbändern, Abgasrohre, offenes Achterdeck mit Bänken, Heckrampe."""
    rng = _rng(art, seed)
    B = opt.get("breite") or round(L * 0.27); hB = B / 2
    fa = opt.get("farbe") or _wahl(rng, [(H.SRT, H.SOR), (H.NV0, P.TEAL), (H.SOR, H.SGE), (H.BG0, H.SGE)])
    m = Mal(L + 30, B, ang, rand=34, hoch=30)
    U = lambda t: (t - 0.5) * L
    r = m.neu(11)
    kont = _kontur(m, [(-L / 2, hB * 0.95), (-L / 2 + L * 0.02, hB), (U(0.72), hB), (U(0.8), hB * 0.93), (U(0.87), hB * 0.72), (U(0.80), hB * 0.52), (U(0.86), hB * 0.38), (U(0.95), hB * 0.16), (U(1.0), 0)])
    r.poly(kont, fill=H.GC1); r.licht(H.GC0, H.GC3, 3)
    for sg in (-1, 1):                                                                             # Farbe an den Seitenrümpfen
        r.poly([(U(0.62), sg * (hB - 3)), (U(0.74), sg * (hB - 3)), (U(0.845), sg * hB * 0.74), (U(0.80), sg * hB * 0.58), (U(0.7), sg * hB * 0.7)], fill=fa[0])
        r.poly([(U(0.56), sg * (hB - 3)), (U(0.6), sg * (hB - 3)), (U(0.68), sg * hB * 0.7), (U(0.64), sg * hB * 0.7)], fill=fa[1])
    # Achterdeck: grüner Stahl, Bänke, Rampe
    r.poly([(-L / 2 + 4, -hB + 6), (U(0.13), -hB + 6), (U(0.13), hB - 6), (-L / 2 + 4, hB - 6)], fill=STAHLGRUEN[1], outline=STAHLGRUEN[2])
    for k in range(4):
        for sg in (-1, 1):
            uu = U(0.045) + k * L * 0.02
            r.box(uu, sg * hB * 0.38, uu + 4, sg * (hB - 12), fill=P.W1, outline=P.W3); r.linie([(uu + 1, sg * hB * 0.4), (uu + 1, sg * (hB - 13))], P.W0)
    r.box(-L / 2 - (L * 0.035 if opt.get("rampe") else 0), -hB * 0.3, -L / 2 + L * 0.035, hB * 0.3, fill=H.ST1, outline=H.ST3)
    k = -L / 2 - (L * 0.035 if opt.get("rampe") else 0) + 3
    while k < -L / 2 + L * 0.035 - 2: r.linie([(k, -hB * 0.3 + 2), (k, hB * 0.3 - 2)], H.ST2); k += 5
    for sg in (-1, 1): r.linie([(-L / 2 - (L * 0.035 if opt.get("rampe") else 0), sg * hB * 0.3), (-L / 2 + L * 0.035, sg * hB * 0.3)], H.SGE, 2)
    for sg in (-1, 1):
        T.winde(r, -L / 2 + 12, sg * hB * 0.62); T.klampe(r, -L / 2 + 8, sg * (hB - 9))
        for t in (0.9, 0.97): T.klampe(r, U(t) - 6, sg * 3)
    r.umriss(P.INK)
    # Fahrgastdeck
    w1 = hB - 7
    h1 = m.neu(6)
    hp = _kontur(m, [(U(0.13), w1 - 5), (U(0.13) + 5, w1), (U(0.70), w1), (U(0.78), w1 * 0.86), (U(0.83), w1 * 0.55), (U(0.85), 0)])
    h1.poly(hp, fill=H.GC1); h1.licht(H.GC0, H.GC3, 2)
    gl = _kontur(m, [(U(0.69), w1 - 2), (U(0.775), w1 * 0.86 - 2), (U(0.822), w1 * 0.55), (U(0.842), 0)])
    h1.poly(gl, fill=H.GLA2); h1.licht_farbe(H.GLA2, H.GLA1, H.GLA3, 2)
    h1.poly(_kontur(m, [(U(0.685), w1 - 6), (U(0.75), w1 * 0.8), (U(0.795), w1 * 0.5), (U(0.81), 0)]), fill=H.GC1, outline=H.GC3)
    for k in range(-5, 6): h1.linie([(U(0.80), k * w1 * 0.1), (U(0.842) - abs(k) * L * 0.006, k * w1 * 0.17)], H.GLA3)
    for q in range(18, 68, 6): h1.linie([(U(q / 100), -w1 + 4), (U(q / 100), w1 - 4)], H.GC2)          # Dachfugen
    h1.linie([(U(0.15), 0), (U(0.6), 0)], H.GC2)
    # Farbbänder schräg über das Dach
    for off, c, br in ((0.30, fa[0], 0.05), (0.37, fa[1], 0.022)):
        h1.poly([(U(off), -w1 + 3), (U(off + br), -w1 + 3), (U(off + br + 0.12), w1 - 3), (U(off + 0.12), w1 - 3)], fill=c)
    for sg in (-1, 1):                                                                             # Fensterband und Rettungsinseln
        k = U(0.17)
        while k < U(0.66): h1.linie([(k, sg * (w1 - 2)), (k + 12, sg * (w1 - 2))], H.GLA2); k += 16
        for i in range(max(3, int(L / 110))):
            uu = U(0.2) + i * L * 0.05
            h1.rund(uu, sg * (w1 - 13), uu + 13, sg * (w1 - 7), 2, fill=H.GC0, outline=H.ST2); h1.linie([(uu + 6, sg * (w1 - 13)), (uu + 6, sg * (w1 - 7))], H.SOR)
    dachzeug(h1, U(0.2), U(0.3), w1 * 0.5, rng); dachzeug(h1, U(0.48), U(0.6), w1 * 0.6, rng, solar=True)
    for sg in (-1, 1):                                                                             # Abgasrohre mit Ruß
        h1.rund(U(0.16), sg * w1 * 0.5 - 8, U(0.16) + 20, sg * w1 * 0.5 + 8, 3, fill=H.AN1, outline=H.AN3)
        h1.rund(U(0.16) + 4, sg * w1 * 0.5 - 4, U(0.16) + 14, sg * w1 * 0.5 + 4, 2, fill=H.EI2)
    h1.umriss(H.ST3)
    h2 = aufbau(m, U(0.6), U(0.77), w1 * 0.5, nase=0.5, wf=0.6, glas=L * 0.018, wurf=4, seed=seed, seitenfenster=False)
    radarmast(m, U(0.615), w1 * 0.42, gross=1.5)
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 6, hB * 0.8, _wahl(rng, Y.FLAGGEN), lang=14, hoch=20)
    return m


def faehre_alt(L, ang, art, seed, opt):
    """Alte Autofähre: Stahldeck mit Rost, Schornstein, Rettungsboote in Davits, Brücke mit Nocken, Bänke auf dem Sonnendeck, Heckrampe."""
    rng = _rng(art, seed)
    B = opt.get("breite") or round(L * 0.175); hB = B / 2
    fa = opt.get("farbe") or _wahl(rng, [(H.SGE, H.SRT), (H.CR1, H.NV1), (P.WH0, H.SRT), (H.SOR, H.EI2)])
    stahl = _wahl(rng, [STAHLGRUEN, STAHLROT, STAHLGRUEN])
    prof = lambda t: K.prof_motor(t, heck=0.86, voll=0.1, ab=0.66, spitz=2.1)
    m = Mal(L + 40, B + 30, ang, rand=36, hoch=40)
    U = lambda t: (t - 0.5) * L
    hb = lambda t, i=6: halb(L, B, prof, t, i)
    r = m.neu(13)
    r.poly(rumpf(L, B, prof), fill=H.GC1); r.licht(H.GC0, H.GC3, 3)
    dk = rumpf(L, B, prof, inset=6)

    def rost(Uu, V, X, Yy):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*stahl[1], 255)
        n = N.fbm(X, Yy, 26, 90 + seed)
        a[n > 0.6] = (*stahl[0], 255)
        a[(n < 0.33)] = (*stahl[2], 255)
        a[(N.fbm(X, Yy, 9, 93 + seed) > 0.7) & (N.hash2(X, Yy, 5) < 0.6)] = (*H.RO1, 255)
        a[(X + Yy) % 23 == 0] = (*stahl[2], 255)
        return a
    r.muster(dk, rost)
    r.poly(dk, outline=stahl[2])
    rn = N.rnd(seed + 3)                                                                           # Rostfahnen am Rumpf
    for _ in range(int(L / 40)):
        t = rn.uniform(0.02, 0.9); sg = 1 if rn.random() < 0.5 else -1
        r.linie([(U(t), sg * (halb(L, B, prof, t) - 1)), (U(t) + rn.uniform(-2, 2), sg * (halb(L, B, prof, t) - 5))], _wahl(rn, [H.RO0, H.RO1]))
    # Back: Winden, Poller, Luke, Wellenbrecher
    for sg in (-1, 1):
        T.winde(r, U(0.9), sg * B * 0.1, kette=(L * 0.05, -sg * B * 0.05))
        r.box(U(0.84) - 7, sg * hb(0.84) * 0.5 - 5, U(0.84) + 7, sg * hb(0.84) * 0.5 + 5, fill=H.EI0, outline=H.EI2); r.linie([(U(0.84) - 7, sg * hb(0.84) * 0.5), (U(0.84) + 7, sg * hb(0.84) * 0.5)], H.ST1)
        for t in (0.81, 0.93): r.box(U(t) - 2, sg * (hb(t) - 6) - 2, U(t) + 2, sg * (hb(t) - 6) + 2, fill=H.EI2)
    T.luke(r, U(0.87), 0, 6, 6, glas=False)
    r.linie([(U(0.80), -hb(0.8)), (U(0.815), 0), (U(0.80), hb(0.8))], H.GC1, 3); r.linie([(U(0.80) - 2, -hb(0.8)), (U(0.815) - 2, 0), (U(0.80) - 2, hb(0.8))], H.GC3, 1)
    # Heck: Rampe und Winden
    ra = L * 0.05 if opt.get("rampe") else 0
    r.box(-L / 2 - ra, -hB * 0.42, -L / 2 + L * 0.06, hB * 0.42, fill=H.ST1, outline=H.ST3)
    k = -L / 2 - ra + 3
    while k < -L / 2 + L * 0.06 - 2: r.linie([(k, -hB * 0.42 + 2), (k, hB * 0.42 - 2)], H.ST2); k += 5
    for sg in (-1, 1):
        r.linie([(-L / 2 - ra, sg * hB * 0.42), (-L / 2 + L * 0.06, sg * hB * 0.42)], H.SGE, 2)
        T.winde(r, U(0.085), sg * hb(0.08) * 0.75); T.klampe(r, U(0.03), sg * (hb(0.03) - 3))
    r.umriss(P.INK)
    # Aufbau: Sonnendeck
    w1 = hb(0.5) - 5; u0, u1 = U(0.13), U(0.78)
    h1 = m.neu(7)
    h1.poly(Y.haus_pts(u0, u1, w1, nase=0.1, wf=0.7, fase=3), fill=H.GC1); h1.licht(H.GC0, H.GC3, 2)
    h1.poly(Y.haus_pts(u0 + 4, u1 - L * 0.07, w1 - 4, nase=0.02, wf=0.9, fase=2), fill=H.ST0, outline=H.ST2)
    for sg in (-1, 1):                                                                             # Fensterreihe
        k = u0 + 8
        while k < u1 - L * 0.08: h1.linie([(k, sg * (w1 - 2)), (k + 5, sg * (w1 - 2))], H.GLA2); k += 9
    nb = int((U(0.55) - U(0.34)) / 9)                                                              # Bankreihen
    sitz = _wahl(rng, [H.SOR, H.NV0, P.TEAL])
    for i in range(nb):
        uu = U(0.36) + i * 9
        for sg in (-1, 1):
            h1.box(uu, sg * 6, uu + 4, sg * (w1 - 16), fill=sitz, outline=dunkel(sitz, 0.6)); h1.linie([(uu + 1, sg * 7), (uu + 1, sg * (w1 - 17))], hell(sitz, 40))
    ruß = [(U(0.14), -w1 * 0.4), (U(0.2), -w1 * 0.3), (U(0.2), w1 * 0.3), (U(0.14), w1 * 0.4)]

    def russ(Uu, V, X, Yy):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*H.ST0, 255)
        a[N.fbm(X, Yy, 12, 7 + seed) > 0.45] = (*H.ST1, 255); a[N.fbm(X, Yy, 8, 9 + seed) > 0.62] = (*H.ST2, 255)
        return a
    h1.muster(ruß, russ)
    h1.umriss(H.ST3)
    # Rettungsboote in Davits (hängen über die Bordwand)
    lb = m.neu(5)
    nl = max(2, int(L / 260))
    for i in range(nl):
        uu = U(0.22) + i * (U(0.6) - U(0.22)) / max(1, nl - 1) if nl > 1 else U(0.4)
        for sg in (-1, 1):
            vv = sg * (w1 + 3)
            lb.poly([(uu - 22, vv - 6), (uu + 14, vv - 6), (uu + 23, vv), (uu + 14, vv + 6), (uu - 22, vv + 6)], fill=H.SOR, outline=H.SOR2)
            lb.poly([(uu - 17, vv - 3), (uu + 12, vv - 3), (uu + 12, vv + 3), (uu - 17, vv + 3)], fill=P.WH0, outline=H.GC3)
            lb.linie([(uu - 2, vv - 3), (uu - 2, vv + 3)], H.SOR)
            for q in (-16, 12): lb.linie([(uu + q, vv), (uu + q, sg * (w1 - 6))], H.ST3, 2)
    # Schornstein
    us = U(0.27)
    sc = m.neu(9)
    sc.oval(us, 0, L * 0.036, w1 * 0.42, fill=fa[0]); sc.licht(hell(fa[0], 30), dunkel(fa[0], 0.7), 3)
    sc.oval(us, 0, L * 0.036 - 5, w1 * 0.42 - 5, fill=fa[1], outline=dunkel(fa[1], 0.6))
    sc.oval(us, 0, L * 0.036 - 9, w1 * 0.42 - 9, fill=H.EI2, outline=P.INK)
    sc.oval(us - 2, -2, max(2, L * 0.036 - 15), max(2, w1 * 0.42 - 15), fill=(16, 16, 18))
    sc.umriss(P.INK)
    # Brücke mit Nocken
    ub0, ub1 = U(0.66), U(0.75)
    h2 = m.neu(6)
    h2.poly([(ub0, -hB - 8), (ub1 - 6, -hB - 8), (ub1, -hB * 0.7), (ub1 + 5, 0), (ub1, hB * 0.7), (ub1 - 6, hB + 8), (ub0, hB + 8)], fill=H.GC1); h2.licht(H.GC0, H.GC3, 2)
    h2.poly([(ub1 - 13, -hB * 0.86), (ub1 - 5, -hB * 0.7), (ub1, 0), (ub1 - 5, hB * 0.7), (ub1 - 13, hB * 0.86)], fill=H.GLA2); h2.licht_farbe(H.GLA2, H.GLA1, H.GLA3, 2)
    h2.poly([(ub1 - 22, -hB * 0.84), (ub1 - 12, -hB * 0.7), (ub1 - 8, 0), (ub1 - 12, hB * 0.7), (ub1 - 22, hB * 0.84)], fill=H.GC1)
    for k in range(-4, 5): h2.linie([(ub1 - 11, k * hB * 0.17), (ub1 - 2, k * hB * 0.17)], H.GLA3)
    for sg in (-1, 1): h2.fleck(ub0 + 6, sg * (hB + 4), H.SGN if sg > 0 else H.SRT, 1)             # Positionslichter
    for sg in (-1, 1):
        h2.linie([(ub0 + 3, sg * hB * 0.45), (ub1 - 24, sg * hB * 0.45)], H.GC2); h2.kreis(ub0 + 12, sg * hB * 0.72, 4, fill=H.GC0, outline=H.ST2)
    T.luke(h2, ub0 + 14, 0, 4, 4, glas=False); h2.box(ub0 + 22, -hB * 0.25, ub0 + 30, hB * 0.25, fill=H.ST0, outline=H.ST2)
    h2.umriss(H.ST3)
    radarmast(m, ub0 + 8, hB * 0.5, gross=1.7, bogen=False)
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 8, 0, _wahl(rng, Y.FLAGGEN), lang=15, hoch=22)
    return m


def ausflugsboot(L, ang, art, seed, opt):
    """Ausflugsboot (das Boot vom Strand): Holzdeck, Bankreihen, gestreiftes Sonnensegel über dem Achterdeck (top), kleines Steuerhaus."""
    rng = _rng(art, seed)
    B = opt.get("breite") or round(L * 0.3)
    zier = opt.get("farbe") or _wahl(rng, [H.BUNT[0], H.BUNT[4], H.BUNT[2], H.BUNT[1]])
    prof = lambda t: K.prof_motor(t, heck=0.78, voll=0.16, ab=0.5, spitz=1.6)
    m = Mal(L, B, ang, rand=24, hoch=24)
    U = lambda t: (t - 0.5) * L
    hb = lambda t, i=5: halb(L, B, prof, t, i)
    r = m.neu(5)
    r.poly(rumpf(L, B, prof), fill=H.GC1); r.licht(H.GC0, H.GC2, 2)
    r.poly(rumpf(L, B, prof, inset=2.5), fill=zier)
    r.planken(rumpf(L, B, prof, inset=5), H.TK1, H.TK2, abstand=3, seed=seed, outline=H.TK3)
    gang = max(7, B * 0.1)
    nb = int((U(0.62) - U(0.1)) / 11)
    for i in range(nb):                                                                            # Bankreihen
        uu = U(0.1) + i * 11
        t = uu / L + 0.5
        for sg in (-1, 1):
            r.box(uu, sg * gang, uu + 5, sg * (hb(t) - 3), fill=P.W1, outline=P.W3)
            r.linie([(uu + 1, sg * (gang + 1)), (uu + 1, sg * (hb(t) - 4))], P.W0)
            r.linie([(uu + 4, sg * (gang + 1)), (uu + 4, sg * (hb(t) - 4))], H.TK0)
    bg = [(U(0.8), -hb(0.8) + 2), (U(0.9), -hb(0.9) + 2), (U(0.95), 0), (U(0.9), hb(0.9) - 2), (U(0.8), hb(0.8) - 2), (U(0.8), hb(0.8) - 7), (U(0.885), hb(0.9) - 6), (U(0.925), 0), (U(0.885), -hb(0.9) + 6), (U(0.8), -hb(0.8) + 7)]
    r.poly(bg, fill=P.W1, outline=P.W3)                                                            # Bugbank
    r.kreis(U(0.86), 0, 4, outline=H.TAU2); r.kreis(U(0.86), 0, 2, outline=H.TAU1)
    r.box(U(0.035), -hb(0.04) * 0.5, U(0.08), hb(0.04) * 0.5, fill=H.ST0, outline=H.ST2)           # Einstieg am Heck
    for q in (0.045, 0.06): r.linie([(U(q), -hb(0.04) * 0.5 + 1), (U(q), hb(0.04) * 0.5 - 1)], H.ST2)
    for t in (0.14, 0.4, 0.66):
        for sg in (-1, 1):
            r.kreis(U(t), sg * (hb(t) + 1.5), 3, fill=H.SOR, outline=H.SOR2); r.punkt(U(t), sg * (hb(t) + 1.5), P.WH0)
    T.heckzeichen(r, -L / 2 + 3, -hb(0) * 0.5, hb(0) * 0.5, seed, col=P.WH0)
    r.umriss(P.INK)
    h = aufbau(m, U(0.655), U(0.79), hb(0.7) * 0.62, nase=0.4, wf=0.6, glas=7, wurf=4, seed=seed, seitenfenster=False, dach=misch(zier, P.WH0, 0.82))
    T.luke(h, U(0.69), 0, 3, 3)
    # Sonnensegel (top): Streifen quer, auf Stützen
    s = m.neu(4, "top")
    u0, u1 = U(0.09), U(0.4); w = hb(0.25) + 2
    s.box(u0, -w, u1, w, fill=P.WH0)
    k = u0; i = 0
    while k < u1:
        if i % 2 == 0: s.box(k, -w, min(u1, k + 9), w, fill=zier)
        k += 9; i += 1
    s.licht(None, None, 1)
    s.box(u0, -w, u1, w, outline=dunkel(zier, 0.55))
    for q in (u0, u1):
        for sg in (-1, 1): s.fleck(q + (1 if q == u0 else -1), sg * (w - 1), H.ST3, 1)
    s.linie([(u0 + 1, -w + 1), (u1 - 1, -w + 1)], hell(zier, 60))
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 3, hb(0) * 0.7, _wahl(rng, Y.FLAGGEN), lang=10, hoch=14)
    return m


def polizeiboot(L, ang, art, seed, opt):
    """Polizeiboot: dunkler Rumpf mit blau-weißem Würfelband, graues Deck, Blaulichtbalken, Suchscheinwerfer, drei Außenborder."""
    rng = _rng(art, seed)
    B = opt.get("breite") or round(L * 0.29)
    prof = lambda t: K.prof_motor(t, heck=0.9, voll=0.08, ab=0.45, spitz=1.7)
    m = Mal(L + 16, B, ang, rand=22, hoch=22)
    U = lambda t: (t - 0.5) * L
    hb = lambda t, i=6: halb(L, B, prof, t, i)
    r = m.neu(4)
    r.poly(rumpf(L, B, prof), fill=H.NV1); r.licht(H.NV0, H.NV3, 2)
    band = rumpf(L, B, prof, inset=3, n=44)
    for i in range(0, len(band) - 1):                                                              # Würfelband
        r.linie([band[i], band[i + 1]], P.WH0 if i % 2 == 0 else (60, 130, 220), 3)
    r.poly(rumpf(L, B, prof, inset=6), fill=H.ST0, outline=H.ST2)
    def riffel(Uu, V, X, Yy):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*H.ST0, 255); a[(X + Yy) % 4 == 0] = (*H.ST1, 255); return a
    r.muster(rumpf(L, B, prof, inset=8), riffel)
    T.winde(r, U(0.9), 0, kette=(L * 0.05, 0)); T.luke(r, U(0.8), 0, 4, 4, glas=False)
    r.box(U(0.08), -hb(0.1) * 0.6, U(0.2), hb(0.1) * 0.6, fill=H.AN1, outline=H.AN3)                # Arbeitsdeck mit Kiste und Rettungsring
    r.kreis(U(0.24), -hb(0.2) * 0.6, 4, fill=H.SOR, outline=H.SOR2); r.kreis(U(0.24), -hb(0.2) * 0.6, 1.5, fill=H.ST0)
    T.reling(r, L, B, prof, 6, 0.05, 0.98, schritt=9, col=H.SGE)
    r.umriss(P.INK)
    mo = m.neu(2)
    for i in (-1, 0, 1): Y.aussenborder(mo, -L / 2, i * B * 0.2, gross=1.3, col=H.EI2)
    w1 = hb(0.5) - max(4, B * 0.07)
    h1 = aufbau(m, U(0.3), U(0.72), w1, nase=0.4, wf=0.5, glas=max(8, L * 0.05), wurf=4, seed=seed, seitenfenster=True)
    for q in (0.36, 0.42):                                                                         # Dachkennung aus der Luft: schräge Balken
        h1.poly([(U(q), -w1 + 3), (U(q) + 6, -w1 + 3), (U(q) + 14, w1 - 3), (U(q) + 8, w1 - 3)], fill=(60, 130, 220) if q < 0.4 else H.SGE)
    h1.umriss(H.ST3)
    lb = m.neu(2, "top")
    ul = U(0.5)
    lb.box(ul - 3, -w1 * 0.7, ul + 3, w1 * 0.7, fill=H.NV2, outline=P.INK)
    lb.box(ul - 2, -w1 * 0.7 + 1, ul + 2, -w1 * 0.2, fill=(70, 150, 255)); lb.box(ul - 2, w1 * 0.2, ul + 2, w1 * 0.7 - 1, fill=(70, 150, 255))
    lb.fleck(ul, -w1 * 0.45, (200, 230, 255), 1); lb.fleck(ul, w1 * 0.45, (200, 230, 255), 1)
    lb.kreis(U(0.6), 0, 3, fill=H.ST0, outline=H.ST3); lb.punkt(U(0.6), 0, (255, 250, 200))
    radarmast(m, U(0.34), w1 * 0.8, gross=0.8, bogen=True)
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 6, hb(0.02) * 0.7, Y.FLAGGEN[0], lang=9, hoch=13)
    return m


def lotsenboot(L, ang, art, seed, opt):
    """Lotsenboot: schwarzer Rumpf mit dicker Scheuerleiste und Reifen, graues Deck mit gelben Handläufen, orangefarbener Aufbau."""
    rng = _rng(art, seed)
    B = opt.get("breite") or round(L * 0.31)
    prof = lambda t: K.prof_motor(t, heck=0.82, voll=0.14, ab=0.5, spitz=1.9)
    m = Mal(L, B + 10, ang, rand=22, hoch=30)
    U = lambda t: (t - 0.5) * L
    hb = lambda t, i=7: halb(L, B, prof, t, i)
    r = m.neu(5)
    r.poly(rumpf(L, B, prof), fill=H.GU0); r.licht(H.EI0, H.GU1, 2)
    r.poly(rumpf(L, B, prof, inset=4), fill=H.EI1)
    def deck(Uu, V, X, Yy):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*H.ST1, 255); a[N.hash2(X, Yy, 3) < 0.12] = (*H.ST2, 255); a[N.hash2(X, Yy, 4) < 0.05] = (*H.ST0, 255); return a
    r.muster(rumpf(L, B, prof, inset=7), deck); r.poly(rumpf(L, B, prof, inset=7), outline=H.EI2)
    T.winde(r, U(0.9), 0, kette=(L * 0.05, 0))
    r.box(U(0.1), -hb(0.12) * 0.5, U(0.22), hb(0.12) * 0.5, fill=H.ST2, outline=H.EI2); r.linie([(U(0.1), 0), (U(0.22), 0)], H.EI1)
    r.kreis(U(0.27), hb(0.27) * 0.6, 4, fill=H.SOR, outline=H.SOR2); r.kreis(U(0.27), hb(0.27) * 0.6, 1.5, fill=H.ST1)
    r.umriss(P.INK)
    f = m.neu(1)
    for t in (0.12, 0.3, 0.48, 0.64, 0.78):
        for sg in (-1, 1): T.reifen(f, U(t), sg * (halb(L, B, prof, t) + 2), 3.5)
    w1 = hb(0.5) - max(5, B * 0.09)
    far = opt.get("farbe") or _wahl(rng, [H.SOR, H.SGE, H.SOR])
    h1 = aufbau(m, U(0.32), U(0.74), w1, nase=0.36, wf=0.55, glas=max(8, L * 0.045), wurf=5, seed=seed, dach=far)
    h1.rund(U(0.36), -w1 * 0.55, U(0.52), w1 * 0.55, 3, fill=H.GC1, outline=H.GC3)
    for sg in (-1, 1): h1.linie([(U(0.34), sg * (w1 - 4)), (U(0.56), sg * (w1 - 4))], H.SGE)
    h1.rund(U(0.4), -5, U(0.4) + 13, 5, 2, fill=H.GC0, outline=H.ST2); h1.linie([(U(0.4) + 6, -5), (U(0.4) + 6, 5)], H.SOR)
    h1.umriss(P.INK)
    radarmast(m, U(0.56), w1 * 0.6, gross=1.0, bogen=False)
    t = m.neu(0, "top")
    x, y = m.p(U(0.56), 0); t.d.point((x, y - 24), fill=P.WH0); t.d.point((x, y - 21), fill=H.SRT)   # weiß über rot
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 5, 0, (P.WH0, H.SRT), lang=9, hoch=13)
    return m


def kreuzfahrt_bug(L, ang, art, seed, opt):
    """Bug eines Kreuzfahrtschiffs, der ins Bild ragt: L = sichtbare Länge ab der Bugspitze, hinten gerade abgeschnitten (gehört an den Kartenrand)."""
    rng = _rng(art, seed)
    B = opt.get("breite") or 512; hB = B / 2
    m = Mal(L, B + 40, ang, rand=40, hoch=40)
    ub = L / 2                                                                                     # Bugspitze
    def hbd(d, i=0):                                                                               # halbe Breite im Abstand d von der Spitze
        return max(0.0, hB * (1 - (1 - min(1.0, d / (1.75 * B))) ** 2.2) - i)
    def kont(d0, d1, i=0, n=30):
        st = [(ub - (d1 + (d0 - d1) * k / n), hbd(d1 + (d0 - d1) * k / n, i)) for k in range(n + 1)]
        return st + [(u, -v) for u, v in reversed(st)]
    fa = opt.get("farbe") or _wahl(rng, [H.NV0, (60, 130, 220), H.SRT, P.TEAL])
    r = m.neu(16)
    r.poly(kont(0, L), fill=H.GC1); r.licht(H.GC0, H.GC3, 4)
    r.poly(kont(5, L, 5), fill=fa); r.poly(kont(9, L, 8), fill=H.GC1)
    # Back: Stahldeck
    dk = kont(14, min(L, B * 1.08), 12)
    def stahl(Uu, V, X, Yy):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (*STAHLGRUEN[1], 255)
        n = N.fbm(X, Yy, 40, 31 + seed); a[n > 0.6] = (*STAHLGRUEN[0], 255); a[n < 0.36] = (*STAHLGRUEN[2], 255)
        a[(X + Yy) % 29 == 0] = (*STAHLGRUEN[2], 255)
        return a
    r.muster(dk, stahl); r.poly(dk, outline=STAHLGRUEN[2])
    for sg in (-1, 1):
        ua = ub - B * 0.42
        r.box(ua - 16, sg * B * 0.1 - 12, ua + 16, sg * B * 0.1 + 12, fill=H.EI0, outline=H.EI2)   # Ankerwinden
        r.box(ua - 8, sg * B * 0.1 - 16, ua + 8, sg * B * 0.1 + 16, fill=H.ST1, outline=H.EI2); r.linie([(ua - 8, sg * B * 0.1), (ua + 8, sg * B * 0.1)], H.EI2)
        r.linie([(ua + 16, sg * B * 0.1), (ub - B * 0.2, sg * B * 0.075)], H.EI2, 3); r.linie([(ua + 16, sg * B * 0.1), (ub - B * 0.2, sg * B * 0.075)], H.EI0, 1)
        r.kreis(ub - B * 0.2, sg * B * 0.075, 6, fill=H.EI2, outline=P.INK)
        for d in (0.55, 0.75, 0.95):
            uu = ub - B * d
            if uu < -L / 2 + 20: continue
            r.box(uu - 10, sg * (hbd(B * d) - 34), uu + 10, sg * (hbd(B * d) - 22), fill=H.ST2, outline=H.EI2)    # Verholwinden
            r.linie([(uu - 10, sg * (hbd(B * d) - 28)), (uu + 10, sg * (hbd(B * d) - 28))], H.TAU1, 5)
            for q in (-18, 18): r.kreis(uu + q, sg * (hbd(B * d) - 19), 4, fill=H.EI1, outline=P.INK)
    if L > B * 0.75:
        T.landeplatz(r, ub - B * 0.7, 0, B * 0.14, grund=STAHLGRUEN[2])
    r.fleck(ub - 22, 0, H.ST0, 3); r.kreis(ub - 22, 0, 6, outline=H.ST3)
    for d in (0.3, 0.52):
        if L > B * d: T.luke(r, ub - B * d, 0, 9, 9, glas=False)
    r.umriss(P.INK)
    # Wellenbrecher
    if L > B * 1.0:
        wb = m.neu(4); d = B * 0.98
        wb.poly([(ub - d, -hbd(d, 14)), (ub - d + 26, 0), (ub - d, hbd(d, 14)), (ub - d - 7, hbd(d, 14)), (ub - d + 19, 0), (ub - d - 7, -hbd(d, 14))], fill=H.GC1, outline=H.ST3)
    # Decks dahinter, nach oben gestuft
    stufen = [(1.1, 12, True), (1.32, 30, False), (1.62, 46, False)]
    for d0, i, teak in stufen:
        if L <= B * d0 + 20: break
        h = m.neu(7)
        pts = [(-L / 2, hbd(L, i)), (ub - B * d0 - 40, hbd(B * d0 + 40, i)), (ub - B * d0 - 12, hbd(B * d0 + 40, i) * 0.82), (ub - B * d0, hbd(B * d0 + 40, i) * 0.45)]
        pts = pts + [(u, -v) for u, v in reversed(pts)]
        h.poly(pts, fill=H.GC1); h.licht(H.GC0, H.GC3, 3)
        ins = [(-L / 2, max(0, v - 9)) if k == 0 else (u - 9, max(0, v - 9)) for k, (u, v) in enumerate(pts[:4])]
        ins = ins + [(u, -v) for u, v in reversed(ins)]
        if teak: h.planken(ins, H.TK1, H.TK2, abstand=4, seed=seed, outline=H.TK3)
        else:
            h.poly(ins, fill=H.GLA2); h.licht_farbe(H.GLA2, H.GLA1, H.GLA3, 3)
            cap = [(-L / 2, max(0, v - 22)) if k == 0 else (u - 30, max(0, v - 22)) for k, (u, v) in enumerate(pts[:4])]
            cap = cap + [(u, -v) for u, v in reversed(cap)]
            h.poly(cap, fill=H.GC1, outline=H.GC3)
            ue = ub - B * d0 - 46; wa, we = hbd(L, i), hbd(B * d0 + 40, i)
            k = -L / 2 + 8
            while k < ue:                                                                          # Balkonteilung an den Seiten, Fugen im Dach
                wk = wa + (we - wa) * (k + L / 2) / max(1, ue + L / 2)
                for sg in (-1, 1): h.linie([(k, sg * (wk - 10)), (k, sg * (wk - 21))], H.GLA3)
                k += 15
            k = -L / 2 + 40
            while k < ue - 30: h.linie([(k, -wa + 26), (k, wa - 26)], H.GC2); k += 64
            dachzeug(h, -L / 2 + 16, ue - 40, wa * 0.55, rng, solar=(d0 > 1.5))
            for sg in (-1, 1):
                k = -L / 2 + 30
                while k < ue - 50:
                    h.rund(k, sg * (wa - 40) - 4, k + 16, sg * (wa - 40) + 4, 2, fill=H.GC0, outline=H.ST2); h.linie([(k + 8, sg * (wa - 40) - 4), (k + 8, sg * (wa - 40) + 4)], H.SOR); k += 46
        h.umriss(H.ST3)
        if teak:
            dd = m.neu(2)
            for sg in (-1, 1):
                k = ub - B * d0 - 70
                while k > -L / 2 + 20:
                    T.liege(dd, k, sg * (hbd(B * d0 + 40, i) - 30), ri=1 if sg < 0 else 3, col=H.POLSTER[2]); k -= 16
    # Brücke mit Nocken
    d0 = 1.9
    if L > B * d0 + 60:
        hbk = m.neu(8)
        u1 = ub - B * d0; u0 = max(-L / 2, u1 - 90)
        hbk.poly([(u0, -hB - 16), (u1 - 14, -hB - 16), (u1, -hB * 0.8), (u1 + 12, 0), (u1, hB * 0.8), (u1 - 14, hB + 16), (u0, hB + 16)], fill=H.GC1); hbk.licht(H.GC0, H.GC3, 3)
        hbk.poly([(u1 - 26, -hB - 10), (u1 - 14, -hB * 0.82), (u1 + 4, 0), (u1 - 14, hB * 0.82), (u1 - 26, hB + 10)], fill=H.GLA2); hbk.licht_farbe(H.GLA2, H.GLA1, H.GLA3, 3)
        hbk.poly([(u1 - 44, -hB - 10), (u1 - 26, -hB * 0.82), (u1 - 10, 0), (u1 - 26, hB * 0.82), (u1 - 44, hB + 10), (u0, hB + 10), (u0, -hB - 10)], fill=H.GC1)
        for k in range(-9, 10): hbk.linie([(u1 - 22, k * hB * 0.09), (u1 - 2, k * hB * 0.09)], H.GLA3)
        for sg in (-1, 1):
            hbk.fleck(u1 - 20, sg * (hB + 12), H.SGN if sg > 0 else H.SRT, 2)
            hbk.kreis((u0 + u1) / 2 - 16, sg * hB * 0.62, 9, fill=H.GC0, outline=H.ST2); hbk.kreis((u0 + u1) / 2 - 18, sg * hB * 0.62 - 2, 4, fill=P.WH0)
            hbk.linie([(u0 + 4, sg * hB * 0.3), (u1 - 46, sg * hB * 0.3)], H.GC2)
        dachzeug(hbk, u0 + 8, u1 - 50, hB * 0.25, rng)
        hbk.umriss(H.ST3)
        if u0 > -L / 2 + 30: radarmast(m, u0 + 20, hB * 0.4, gross=2.2, bogen=False)
    return m
