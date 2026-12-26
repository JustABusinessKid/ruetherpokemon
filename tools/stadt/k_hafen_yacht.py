"""Superyachten, Segelyachten, Motorboote, Katamaran, Schlauchboote für tools/stadt/k_hafen.py. Jede Funktion baut ein Mal (Zeichenbrett)."""
import math, zlib
import numpy as np
import k_hafen_kern as K
import k_hafen_teile as T
from k_hafen_kern import N, P, H, Mal, dunkel, hell, misch, rumpf, halb

WEISS = (H.GC0, H.GC1, H.GC2, H.GC3); MARINE = (H.NV0, H.NV1, H.NV2, H.NV3); ANTHRAZIT = (H.AN0, H.AN1, H.AN2, H.AN3)
CREME = (H.CR0, H.CR1, H.CR2, dunkel(H.CR2, 0.8)); GRUEN = (H.BG0, H.BG1, H.BG2, dunkel(H.BG2, 0.7)); SILBER = (H.SI0, H.SI1, H.SI2, dunkel(H.SI2, 0.75))
ROT = (hell(H.SRT, 30), H.SRT, H.SRT2, dunkel(H.SRT2, 0.7)); HOLZ = (P.W0, P.W1, P.W2, P.W3)
RUMPF = dict(weiss=WEISS, marine=MARINE, anthrazit=ANTHRAZIT, creme=CREME, gruen=GRUEN, silber=SILBER, rot=ROT, holz=HOLZ)
FLAGGEN = [((198, 40, 40), (244, 200, 40), (198, 40, 40)), (P.WH0, (198, 40, 40)), ((40, 60, 140), P.WH0, (198, 40, 40)), ((198, 40, 40), P.WH0), ((40, 120, 70), P.WH0, (198, 40, 40)), ((30, 30, 34), (198, 40, 40), (244, 200, 40))]


def _rng(art, seed):
    return N.rnd(int(seed) * 7919 + zlib.crc32(art.encode()) % 9973)


def _wahl(rng, liste):
    return liste[int(rng.integers(0, len(liste)))]


def rumpf_deck(m, L, B, prof, farb, bord, inset=5, teak=(H.TK1, H.TK2, H.TK3), seed=0, schanz=True, abstand=4):
    """Rumpf mit Lichtkante, Schanzkleid und Plankendeck; gibt die Schicht zurück (Umriss macht der Aufrufer nach den Decksdetails)."""
    r = m.neu(wurf=bord)
    r.poly(rumpf(L, B, prof), fill=farb[1])
    r.licht(farb[0], farb[2], b=max(2, int(inset * 0.45)))
    if schanz and farb is not WEISS: r.poly(rumpf(L, B, prof, inset=max(2, inset - 2)), fill=H.GC1)
    r.planken(rumpf(L, B, prof, inset=inset), teak[0], teak[1], abstand=abstand, seed=seed, outline=teak[2])
    return r


def haus_pts(u0, u1, w, nase=0.3, wf=0.5, fase=4, n=7):
    """Aufbau von oben: hinten gerade mit Fase, vorn zur Nase verjüngt. w = halbe Breite, wf = Breite an der Nase (Anteil)."""
    Ln = (u1 - u0) * nase; un = u1 - Ln
    st = [(u0, max(0, w - fase)), (u0 + fase, w), (un, w)]
    for i in range(1, n + 1):
        t = i / n; st.append((un + Ln * t, w * (1 - (1 - wf) * t ** 2.2)))
    return st + [(u, -v) for u, v in reversed(st)]


def aufbau(m, u0, u1, w, nase=0.3, wf=0.5, glas=14, wurf=4, dach=H.GC1, deck=None, seed=0, seitenfenster=True, ebene="base"):
    """Ein Geschoss des Aufbaus: Dach, Frontscheibe als Band um die Nase, optional offenes Teakdeck achtern (deck = (ua, ub))."""
    h = m.neu(wurf, ebene)
    h.poly(haus_pts(u0, u1, w, nase, wf), fill=dach)
    h.licht(hell(dach, 14), dunkel(dach, 0.8), 2)
    if deck:
        h.planken([(deck[0] + 3, -w + 3), (deck[1], -w + 3), (deck[1], w - 3), (deck[0] + 3, w - 3)], H.TK1, H.TK2, seed=seed + 3, outline=H.TK3)
    if glas:
        Ln = (u1 - u0) * nase; ug = u1 - Ln - glas * 0.4
        h.poly(haus_pts(ug, u1 - 2, w - 2, min(1.0, Ln / max(1, u1 - 2 - ug)), wf, fase=0), fill=H.GLA2)
        h.licht_farbe(H.GLA2, H.GLA1, H.GLA3, 2)
        nv = max(2, int(w / 11))
        for k in range(-nv, nv + 1):
            vk = k / (nv + 0.5) * (w - 3)
            h.linie([(ug + 1, vk * 0.9), (u1 - 2, vk * wf * 0.95)], H.GLA3)
        for k in range(-nv, nv):                                                                  # Glanzstreifen
            vk = (k + 0.35) / (nv + 0.5) * (w - 3)
            h.linie([(u1 - 2 - glas * 0.75, vk * 0.86), (u1 - 2 - glas * 0.35, vk * 0.8)], H.GLA0)
        uc = u1 - 2 - glas
        h.poly(haus_pts(ug - 2, uc, w - 5, min(1.0, Ln / max(1, uc - ug + 2)), wf, fase=0), fill=dach, outline=dunkel(dach, 0.78))
        if seitenfenster and ug - u0 > 30:
            ua = (deck[1] + 6) if deck else u0 + 8
            for sg in (-1, 1):
                k = ua
                while k < ug - 14:
                    h.linie([(k, sg * (w - 2)), (k + 10, sg * (w - 2))], H.GLA2); k += 14
    h.umriss(H.ST3)
    return h


def dachzeug(h, u0, u1, w, rng, solar=False):
    """Kleinkram auf einem weißen Dach: Luken, Lüfter, Rettungsinseln, Solarfelder."""
    n = max(1, int((u1 - u0) / 46))
    for i in range(n):
        u = u0 + (i + 0.5) * (u1 - u0) / n + rng.uniform(-5, 5); v = rng.uniform(-w * 0.5, w * 0.5)
        k = rng.random()
        if solar and k < 0.5:
            h.box(u - 9, v - 6, u + 9, v + 6, fill=P.SOL1, outline=P.SOL2); h.linie([(u - 9, v), (u + 9, v)], P.SOL0); h.linie([(u, v - 6), (u, v + 6)], P.SOL0)
        elif k < 0.45: T.luke(h, u, v, 4, 4)
        elif k < 0.75:
            h.box(u - 5, v - 4, u + 5, v + 4, fill=H.ST0, outline=H.ST2)
            for q in (-2, 0, 2): h.linie([(u - 3, v + q), (u + 3, v + q)], H.ST2)
        else:
            h.rund(u - 6, v - 3, u + 6, v + 3, 2, fill=H.GC0, outline=H.ST2); h.linie([(u - 2, v - 3), (u - 2, v + 3)], H.ST1); h.linie([(u + 2, v - 3), (u + 2, v + 3)], H.ST1)


def radarmast(m, u, w, gross=1.0, bogen=True, wurf=3):
    """Geräteträger über dem obersten Deck (top): Bogen, Radarbalken, Kuppeln, Antennen."""
    t = m.neu(wurf, "top")
    if bogen:
        t.poly([(u - 5, -w), (u + 5, -w + 3), (u + 5, w - 3), (u - 5, w)], fill=H.GC1, outline=H.ST3)
        t.linie([(u - 3, -w + 3), (u - 3, w - 3)], H.GC0)
    r1 = 5 * gross
    for sv in (-w * 0.62, w * 0.62):
        t.kreis(u, sv, r1, fill=H.GC1, outline=H.ST3); t.kreis(u - 1, sv - 1, r1 * 0.5, fill=H.GC0)
    x, y = m.p(u, 0)
    hz = int(12 * gross)
    t.d.rectangle([x - 2, y - hz, x + 1, y], fill=H.GC2, outline=H.ST3)
    t.d.line([(x - 8 * gross, y - hz), (x + 8 * gross, y - hz)], fill=H.ST3, width=2)          # Radarbalken
    t.d.line([(x - 7 * gross, y - hz - 1), (x + 7 * gross, y - hz - 1)], fill=H.GC0, width=1)
    for dx, dz in ((-4, 9), (4, 12), (0, 16)):
        t.d.line([(x + dx, y - hz), (x + dx, y - hz - dz)], fill=H.ST2, width=1)
    t.d.point((x, y - hz - 16), fill=H.SRT)
    m.schattenlinie(u, 0, hz + 8, 2)
    return t


def fenderreihe(m, L, B, prof, t0, t1, n, col=None, quer=True):
    f = m.neu(1)
    for i in range(n):
        t = t0 + (t1 - t0) * (i + 0.5) / n
        hb = halb(L, B, prof, t)
        for sg in (-1, 1): T.fender(f, (t - 0.5) * L, sg * (hb + 3), quer=False if not quer else True, col=col)
    return f


# ------------------------------------------------------------------ Superyachten
SUPER = {
    "super-klassik": dict(b=0.205, rumpf=[WEISS, WEISS, CREME], prof=dict(heck=0.9, voll=0.1, ab=0.56, spitz=2.0), ta=0.20, tf=0.72, bug="beiboot", achtern="tisch", sonne="whirl", stock=3),
    "super-heli": dict(b=0.2, rumpf=[MARINE, ANTHRAZIT, MARINE], prof=dict(heck=0.92, voll=0.08, ab=0.52, spitz=2.0), ta=0.19, tf=0.66, bug="heli", achtern="tisch", sonne="liegen", stock=3),
    "super-pool": dict(b=0.21, rumpf=[WEISS, SILBER, WEISS], prof=dict(heck=0.94, voll=0.06, ab=0.58, spitz=2.2), ta=0.27, tf=0.74, bug="polster", achtern="pool", sonne="whirl", stock=3),
    "super-sport": dict(b=0.185, rumpf=[ANTHRAZIT, SILBER, MARINE, WEISS], prof=dict(heck=0.88, voll=0.1, ab=0.44, spitz=1.7), ta=0.2, tf=0.68, bug="polster", achtern="polster", sonne=None, stock=2),
    "super-explorer": dict(b=0.215, rumpf=[GRUEN, MARINE, ANTHRAZIT], prof=dict(heck=0.95, voll=0.05, ab=0.62, spitz=2.5), ta=0.50, tf=0.86, bug="winde", achtern="heli", sonne=None, stock=3),
}


def superyacht(L, ang, art, seed, opt):
    rng = _rng(art, seed); c = SUPER[art]
    B = opt.get("breite") or round(L * (c["b"] - (L - 480) / 640 * 0.03))
    farb = RUMPF.get(opt.get("rumpf")) or _wahl(rng, c["rumpf"]); pc = _wahl(rng, H.POLSTER); pc2 = _wahl(rng, H.POLSTER[:4])
    prof = lambda t: K.prof_motor(t, **c["prof"])
    m = Mal(L, B, ang, rand=34, hoch=34)
    U = lambda t: (t - 0.5) * L
    hb = lambda t, i=5: halb(L, B, prof, t, i)
    bord = int(np.clip(L / 75, 6, 13)); tp, ta, tf = 0.055, c["ta"], c["tf"]
    ins = 5 if farb is WEISS else max(7, round(B * 0.05))
    hb = lambda t, i=ins: halb(L, B, prof, t, i)
    r = rumpf_deck(m, L, B, prof, farb, bord, inset=ins, seed=seed)
    # Vordeck hell, mit Teakgang
    vd = rumpf(L, B, prof, inset=ins + 1, t0=tf - 0.02, t1=1.0)
    if art != "super-explorer": r.poly(vd, fill=H.GC1, outline=H.GC3)
    else: r.poly(vd, fill=H.ST0, outline=H.ST2)
    # Badeplattform mit Stufe, Treppen, Name
    r.linie([(U(tp), -hb(tp)), (U(tp), hb(tp))], H.TK3)
    r.linie([(U(tp) + 1, -hb(tp)), (U(tp) + 1, hb(tp))], H.TK0)
    for sg in (-1, 1):
        r.box(U(tp) - 1, sg * hb(tp) - sg * 3, U(tp) + 9, sg * hb(tp) - sg * (3 + B * 0.11), fill=H.GC1, outline=H.GC3)
        for k in (2, 5): r.linie([(U(tp) + k, sg * hb(tp) - sg * 4), (U(tp) + k, sg * hb(tp) - sg * (2 + B * 0.11))], H.GC3)
    T.heckzeichen(r, -L / 2 + 3, -hb(0) * 0.5, hb(0) * 0.5, seed)
    r.linie([(U(0.0) + 6, hb(0.01) * 0.75), (U(0.0) - 5, hb(0.01) * 0.75)], H.ST0, 2)             # Badeleiter
    # Bug: Winden, Ketten, Luke, Klampen
    ub = U(1.0)
    for sg in (-1, 1): T.winde(r, ub - L * 0.075, sg * B * 0.05, kette=(L * 0.04, -sg * B * 0.035))
    T.luke(r, ub - L * 0.11, 0, 5, 5)
    for t in (0.03, 0.12, 0.3, 0.5, 0.68, 0.8, 0.9):
        for sg in (-1, 1): T.klampe(r, U(t), sg * (hb(t) - 2))
    T.reling(r, L, B, prof, ins - 1.5, 0.06, 0.985, schritt=12)
    r.umriss(P.INK)
    if opt.get("fender", True):
        fenderreihe(m, L, B, prof, 0.1, 0.62, int(np.clip(L / 150, 3, 7)), col=_wahl(rng, [H.GC1, H.NV1, H.AN1]))
    # ---- Hauptdeck: Möbel achtern und vorn
    d = m.neu(2)
    wa = hb(ta * 0.6) - 6
    ach = c["achtern"]
    if ach == "tisch":
        T.sofa(d, U(tp) + 14, -wa + 4, U(tp) + 14 + L * 0.035, wa - 4, offen=0, col=pc)
        T.tisch(d, U((tp + ta) / 2) + L * 0.02, 0, L * 0.03, wa * 0.42, seed=seed, stuehle=6 if L < 800 else 8)
    elif ach == "pool":
        T.becken(d, U(tp) + 16, -wa * 0.6, U(tp) + 16 + L * 0.085, wa * 0.6, seed)
        n = max(2, int((U(ta) - U(tp) - 30 - L * 0.085) / 15))
        for i in range(n):
            for sg in (-1, 1): T.liege(d, U(tp) + 26 + L * 0.085 + i * 15, sg * wa * 0.5, ri=1 if sg < 0 else 3, col=pc, tuch=_wahl(rng, [None, P.TEAL, H.SOR, P.WH0]))
    elif ach == "polster":
        T.polster(d, U(tp) + 12, -wa + 3, U(tp) + 12 + L * 0.06, wa - 3, pc, kissen=4)
        T.sofa(d, U(tp) + 20 + L * 0.06, -wa + 3, U(ta) - 6, wa - 3, offen=2, col=pc2)
        T.tisch(d, (U(tp) + 20 + L * 0.06 + U(ta) - 6) / 2 - 3, 0, 7, wa * 0.3, seed=seed)
    elif ach == "heli":
        T.landeplatz(d, U(0.17), 0, hb(0.17) - 7, grund=H.AN1 if farb is not ANTHRAZIT else H.BG1)
        T.rib(d, U(0.32), -hb(0.3) * 0.42, min(110, B * 0.62), min(44, B * 0.26), ri=0, seed=seed)
        T.jetski(d, U(0.29), hb(0.3) * 0.6, ri=0, col=_wahl(rng, [H.SRT, H.SGE, H.NV0])); T.jetski(d, U(0.345), hb(0.3) * 0.6, ri=0, col=_wahl(rng, [H.SOR, P.WH0]))
        T.rib(d, U(0.335), hb(0.33) * 0.02, min(84, B * 0.5), min(34, B * 0.2), ri=2, seed=seed + 9)
        for q, vv in ((0.385, -0.62), (0.40, -0.62), (0.385, -0.38)):
            d.box(U(q) - 6, hb(q) * vv - 6, U(q) + 6, hb(q) * vv + 6, fill=_wahl(rng, [H.SOR, H.NV0, H.ST1, H.SGE]), outline=H.EI2); d.linie([(U(q) - 6, hb(q) * vv), (U(q) + 6, hb(q) * vv)], H.EI1)
        for q in (0.23, 0.26):                                                                    # Decksmarkierung
            d.linie([(U(q), -hb(q) + 4), (U(q), hb(q) - 4)], H.TK0)
        uk = U(0.42)                                                                              # Kran
        d.kreis(uk, hb(0.42) * 0.55, 7, fill=H.SGE, outline=H.EI2)
        d.linie([(uk, hb(0.42) * 0.55), (uk - L * 0.07, -hb(0.4) * 0.1)], H.EI2, 5); d.linie([(uk, hb(0.42) * 0.55), (uk - L * 0.07, -hb(0.4) * 0.1)], H.SGE, 3)
        d.fleck(uk - L * 0.07, -hb(0.4) * 0.1, H.EI2, 2)
        for q in (0.44, 0.47):
            d.box(U(q) - 5, -hb(q) * 0.7, U(q) + 5, -hb(q) * 0.3, fill=H.ST1, outline=H.ST3)
    bug = c["bug"]; um = U(tf + (1 - tf) * 0.36); wb = hb(tf + (1 - tf) * 0.36) - 5
    if bug == "heli":
        T.landeplatz(d, um, 0, wb - 1)
    elif bug == "beiboot":
        T.rib(d, um, 0, min(L * 0.11, 100), min(wb * 0.95, 40), ri=0, seed=seed + 1)
        d.kreis(um - L * 0.06, wb * 0.55, 4, fill=H.GC1, outline=H.ST3)                           # Davit
        d.linie([(um - L * 0.06, wb * 0.55), (um, wb * 0.1)], H.ST3, 3); d.linie([(um - L * 0.06, wb * 0.55), (um, wb * 0.1)], H.GC0, 1)
    elif bug == "polster":
        T.polster(d, U(tf) + 8, -wb * 0.72, U(tf) + 8 + L * 0.07, wb * 0.72, pc, kissen=3)
        T.sofa(d, U(tf) + 14 + L * 0.07, -wb * 0.5, U(tf) + 14 + L * 0.115, wb * 0.5, offen=2, col=pc2)
    elif bug == "winde":
        for sg in (-1, 1): d.box(U(tf) + 8, sg * wb * 0.3 - 5, U(tf) + 26, sg * wb * 0.3 + 5, fill=H.ST1, outline=H.ST3)
        T.luke(d, U(tf) + 40, 0, 7, 7, glas=False)
    # ---- Aufbau
    gang = max(9, B * 0.085); w1 = hb(0.5) - gang
    off1 = (U(ta), U(ta) + L * (0.10 if art != "super-sport" else 0.05))
    if art == "super-sport":
        h1 = aufbau(m, U(ta), U(tf), w1, nase=0.5, wf=0.34, glas=L * 0.09, wurf=4, deck=off1, seed=seed, dach=_wahl(rng, [H.GC1, H.SI0]))
        d1 = m.neu(2)
        T.polster(d1, off1[0] + 5, -w1 + 6, off1[1] - 3, w1 - 6, pc)
        h2 = aufbau(m, U(0.30), U(0.5), w1 - 7, nase=0.4, wf=0.6, glas=0, wurf=3, dach=H.GLA2)
        h2.linie([(U(0.32), -w1 * 0.5), (U(0.44), -w1 * 0.5)], H.GLA1); h2.linie([(U(0.4), -w1 * 0.3), (U(0.46), -w1 * 0.3)], H.GLA0)
        radarmast(m, U(0.27), w1 - 6, gross=0.9)
        dachzeug(h1, U(0.52), U(0.58), w1 * 0.5, rng)
    else:
        h1 = aufbau(m, U(ta), U(tf), w1, nase=0.2, wf=0.52, glas=max(10, L * 0.022), wurf=4, deck=off1, seed=seed)
        d1 = m.neu(2)
        if rng.random() < 0.5:
            T.tisch(d1, (off1[0] + off1[1]) / 2 + 2, 0, L * 0.022, w1 * 0.4, seed=seed + 2, stuehle=6)
        else:
            T.sofa(d1, off1[0] + 6, -w1 + 6, off1[1] - 4, w1 - 6, offen=0, col=pc2); T.tisch(d1, (off1[0] + off1[1]) / 2 + 4, 0, 6, w1 * 0.3, seed=seed + 2)
        t2a = ta + 0.115; t2b = tf - 0.09
        w2 = w1 - max(7, B * 0.06)
        u2a, u2b = U(t2a), U(t2b)
        son = c["sonne"]
        h2 = aufbau(m, u2a, u2b, w2, nase=0.24, wf=0.5, glas=max(10, L * 0.024), wurf=4, deck=(u2a, u2b - (u2b - u2a) * 0.3) if son else (u2a, u2a + (u2b - u2a) * 0.22), seed=seed + 5)
        d2 = m.neu(2)
        if son:
            ue = u2b - (u2b - u2a) * 0.3
            if son == "whirl":
                T.whirlpool(d2, ue - w2 * 0.75, 0, min(w2 * 0.62, 26), seed)
                n = int(np.clip((ue - w2 * 1.6 - u2a - 12) / 15, 1, 5))
                for i in range(n):
                    for sg in (-1, 1): T.liege(d2, u2a + 14 + i * 15, sg * w2 * 0.48, ri=1 if sg < 0 else 3, col=pc, tuch=_wahl(rng, [None, None, P.TEAL, H.SOR]))
            else:
                T.polster(d2, ue - 8 - w2 * 0.9, -w2 + 6, ue - 8, w2 - 6, pc, kissen=3)
                n = int(np.clip((ue - w2 * 0.9 - u2a - 26) / 15, 1, 6))
                for i in range(n):
                    for sg in (-1, 1): T.liege(d2, u2a + 14 + i * 15, sg * w2 * 0.48, ri=1 if sg < 0 else 3, col=pc2, tuch=_wahl(rng, [None, P.BLUE, H.SGE]))
            # Sonnendach (top) über der Mitte
            um2 = (u2a + ue) / 2
            ht = m.neu(3, "top")
            ht.rund(um2 - L * 0.028, -w2 + 2, um2 + L * 0.028, w2 - 2, 4, fill=H.GC1, outline=H.ST3)
            ht.rund(um2 - L * 0.028 + 4, -w2 + 6, um2 + L * 0.028 - 4, w2 - 6, 3, fill=H.GLA2, outline=H.GLA3)
            ht.linie([(um2 - L * 0.02, -w2 + 9), (um2 + L * 0.012, -w2 + 9)], H.GLA1); ht.linie([(um2, -w2 + 6), (um2, w2 - 6)], H.GC1, 2)
            radarmast(m, um2 + L * 0.028 + 7, w2 - 5, gross=1.0 if L < 800 else 1.3)
        else:
            T.sofa(d2, u2a + 6, -w2 + 5, u2a + (u2b - u2a) * 0.2, w2 - 5, offen=0, col=pc)
            dachzeug(h2, u2a + (u2b - u2a) * 0.3, u2b - (u2b - u2a) * 0.35, w2 * 0.6, rng, solar=True)
            radarmast(m, (u2a + u2b) / 2, w2 - 4, gross=1.3)
        dachzeug(h1, U(tf) - (U(tf) - u2b) * 0.9, U(tf) - L * 0.045, w1 * 0.4, rng)
    # Flagge am Heck (top)
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 5, hb(0) * 0.55, _wahl(rng, FLAGGEN), lang=13, hoch=18)
    return m


# ------------------------------------------------------------------ Segelyachten
KIPP = 0.17


def rigg(m, um, hz, L, B, prof, pers, baum_bis, rng, genua=True, zb=11, dick=1.0):
    """Mast mit Salingen, Wanten, Stagen, Rollgenua und Baum mit Persenning (alles top, Schrägsicht nach oben)."""
    t = m.neu(0, "top")
    fx, fy = m.p(um, 0); mt = (fx + hz * KIPP, fy - hz)                       # leicht nach rechts geneigt: so deckt der Mast bei Bug oben/unten den Baum nicht zu
    bug = m.p(L / 2 - 3, 0); heck = m.p(-L / 2 + 3, 0)
    hbm = halb(L, B, prof, um / L + 0.5) - 3
    seil = (*H.ST2, 150)
    for sg in (-1, 1):
        ch = m.p(um - 2, sg * hbm)
        for anteil, zh in ((0.5, 0.42), (0.3, 0.7)):
            sp = (fx + hz * zh * KIPP + (ch[0] - fx) * anteil, fy - hz * zh + (ch[1] - fy) * anteil)
            t.d.line([ch, sp, (fx + hz * 0.94 * KIPP, fy - hz * 0.94)], fill=seil)
            t.d.line([(fx + hz * zh * KIPP, fy - hz * zh), sp], fill=H.ST1, width=max(1, int(dick)))
    t.d.line([mt, heck], fill=seil)
    fs = (fx + hz * 0.95 * KIPP, fy - hz * 0.95)
    t.d.line([fs, bug], fill=seil)
    if genua:
        g0 = (bug[0] + (fs[0] - bug[0]) * 0.06, bug[1] + (fs[1] - bug[1]) * 0.06); g1 = (bug[0] + (fs[0] - bug[0]) * 0.9, bug[1] + (fs[1] - bug[1]) * 0.9)
        t.d.line([g0, g1], fill=dunkel(pers, 0.8), width=int(3 * dick) + 1); t.d.line([g0, g1], fill=H.CR0, width=max(1, int(2 * dick)))
    wd = max(2, int(round(3 * dick)))
    t.d.line([(fx, fy), mt], fill=H.ST3, width=wd + 2); t.d.line([(fx, fy), mt], fill=H.ST0, width=wd)
    t.d.line([(fx - wd // 2, fy - 2), (mt[0] - wd // 2, mt[1] + 2)], fill=H.GC0, width=1)
    t.d.line([(mt[0] - 3, mt[1]), (mt[0] + 3, mt[1])], fill=H.ST3); t.d.point((mt[0], mt[1] - 1), fill=H.SRT)
    qx = fx + hz * 0.55 * KIPP
    t.d.rectangle([qx - 4, fy - hz * 0.55 - 2, qx - 1, fy - hz * 0.55 + 2], fill=H.GC1, outline=H.ST3)     # Radar am Mast
    b0 = m.p(um - 3, 0, zb); b1 = m.p(baum_bis, 0, zb)
    wb = int(round(5 * dick))
    t.d.line([b0, b1], fill=dunkel(pers, 0.5), width=wb + 2); t.d.line([b0, b1], fill=pers, width=wb)
    t.d.line([(b0[0] - 1, b0[1] - 1), (b1[0] - 1, b1[1] - 1)], fill=hell(pers, 34), width=1)
    n = max(2, int(abs(um - baum_bis) / 14))
    for i in range(1, n):
        q = (b0[0] + (b1[0] - b0[0]) * i / n, b0[1] + (b1[1] - b0[1]) * i / n)
        t.d.point(q, fill=dunkel(pers, 0.6)); t.d.point((q[0], q[1] + 1), fill=dunkel(pers, 0.6))
    m.schattenlinie(um, 0, hz * 0.28, 2)
    s0 = m.p(um - 3, 0); s1 = m.p(baum_bis, 0)
    m.gd.line([(s0[0] + 4, s0[1] + 4), (s1[0] + 4, s1[1] + 4)], fill=1, width=wb)
    return t


def segelyacht(L, ang, art, seed, opt):
    rng = _rng(art, seed)
    zwei = art == "segel-ketsch"; holz = art == "segel-holz"
    B = opt.get("breite") or round(L * (0.30 if L < 220 else 0.26 if L < 320 else 0.23) * (0.9 if holz else 1))
    farb = RUMPF.get(opt.get("rumpf")) or (_wahl(rng, [HOLZ, MARINE, GRUEN, WEISS]) if holz else _wahl(rng, [WEISS, WEISS, WEISS, MARINE, CREME, ROT, ANTHRAZIT, SILBER]))
    pers = opt.get("persenning") or _wahl(rng, H.PERS)
    prof = (lambda t: K.prof_segel(t, heck=0.42, mitte=0.45, spitz=1.6)) if holz else (lambda t: K.prof_segel(t, heck=_hk, mitte=0.4, spitz=1.75))
    _hk = rng.uniform(0.6, 0.86)
    hz = L * (0.40 if zwei else 0.44)
    m = Mal(L, B, ang, rand=22 + int(hz * KIPP), hoch=int(hz) + 12)
    U = lambda t: (t - 0.5) * L
    teak = holz or rng.random() < 0.45
    ins = 3.5 if L < 260 else 4.5
    hb = lambda t, i=ins: halb(L, B, prof, t, i)
    r = rumpf_deck(m, L, B, prof, farb, bord=int(np.clip(L / 50, 3, 6)), inset=ins, teak=(H.TK1, H.TK2, H.TK3) if teak else (H.GC1, H.GC2, H.GC3), seed=seed, abstand=3, schanz=False)
    # Plicht
    c0, c1 = U(0.07), U(0.33); wc = hb(0.2) * 0.72
    r.planken([(c0, -wc), (c1, -wc), (c1, wc), (c0, wc)], H.TK1, H.TK2, abstand=3, quer=True, seed=seed + 1, outline=H.TK3)
    r.box(c0 + 3, -wc * 0.42, c1 - 2, wc * 0.42, fill=H.TG1, outline=H.TG2)
    if L >= 150:
        r.kreis(c0 + (c1 - c0) * 0.28, 0, max(4, B * 0.11), outline=H.ST2); r.kreis(c0 + (c1 - c0) * 0.28, 0, max(3, B * 0.11 - 1), outline=H.ST0)
        r.fleck(c0 + (c1 - c0) * 0.28 + 3, 0, H.GC1, 2)
    else:
        r.linie([(c0 - 2, 0), (c0 + (c1 - c0) * 0.5, 2)], H.TK3, 2)                                 # Pinne
    for q in (0.5, 0.92):
        for sg in (-1, 1): r.kreis(c0 + (c1 - c0) * q, sg * (wc + 3), 2, fill=H.ST0, outline=H.ST3)     # Winschen
    r.fleck(c0 + 3, wc * 0.75, H.SOR, 2)                                                           # Rettungskragen
    # Bug: Ankerrolle, Bugkorb, Luke
    r.linie([(U(1.0) - 12, 0), (U(1.0) - 3, 0)], H.ST2, 2); r.fleck(U(1.0) - 13, 0, H.EI1, 1)
    T.luke(r, U(0.82), 0, 4, 4)
    T.reling(r, L, B, prof, ins - 1.5, 0.02, 0.97, schritt=13)
    for t in (0.04, 0.5, 0.9):
        for sg in (-1, 1): T.klampe(r, U(t), sg * (hb(t) - 1.5))
    T.heckzeichen(r, -L / 2 + 2, -hb(0) * 0.6, hb(0) * 0.6, seed, col=H.MS1 if farb is not WEISS else H.NV0)
    r.linie([(-L / 2 + 4, hb(0) * 0.5), (-L / 2 - 4, hb(0) * 0.5)], H.ST0, 2)
    r.umriss(P.INK)
    if opt.get("fender", True): fenderreihe(m, L, B, prof, 0.2, 0.7, 2 if L < 200 else 3, col=_wahl(rng, [H.GC1, H.GC1, H.NV1]))
    # Kajütaufbau
    wk = hb(0.5) * 0.66
    h = m.neu(2)
    kp = haus_pts(U(0.345), U(0.72), wk, nase=0.5, wf=0.28, fase=2)
    h.poly(kp, fill=H.GC1 if not holz else H.TK1); h.licht(H.GC0 if not holz else H.TK0, H.GC3 if not holz else H.TK3, 2)
    for sg in (-1, 1):
        k = U(0.37)
        while k < U(0.56): h.linie([(k, sg * (wk - 2.5)), (k + 7, sg * (wk - 2.5))], H.GLA2); k += 10
        h.linie([(U(0.37), sg * (wk - 5)), (U(0.6), sg * (wk - 5))], H.TK2)                         # Handlauf
    T.luke(h, U(0.50), 0, 4, 4); T.luke(h, U(0.63), 0, 3, 3)
    if rng.random() < 0.4: h.box(U(0.385), -wk * 0.5, U(0.45), wk * 0.5, fill=P.SOL1, outline=P.SOL2); h.linie([(U(0.4175), -wk * 0.5), (U(0.4175), wk * 0.5)], P.SOL0)
    h.umriss(H.ST3 if not holz else P.W3)
    sp = m.neu(2)                                                                                  # Sprayhood
    sp.poly([(U(0.345) - 7, -wk - 1), (U(0.345) + 4, -wk - 1), (U(0.345) + 4, wk + 1), (U(0.345) - 7, wk + 1)], fill=pers, outline=dunkel(pers, 0.5))
    sp.box(U(0.345) + 1, -wk + 2, U(0.345) + 3, wk - 2, fill=H.GLA0); sp.linie([(U(0.345) - 6, -wk + 1), (U(0.345) - 6, wk - 1)], hell(pers, 30))
    um = U(0.6)
    if zwei:
        rigg(m, U(0.17), hz * 0.62, L, B, prof, pers, U(0.02), rng, genua=False, dick=0.8)
    rigg(m, um, hz, L, B, prof, pers, U(0.30) if not zwei else U(0.33), rng, dick=1.0 if L < 300 else 1.4)
    if rng.random() < 0.3 and not zwei:                                                            # Bimini über der Plicht (top)
        bi = m.neu(3, "top"); bi.rund(c0 + 2, -wc - 2, c0 + (c1 - c0) * 0.62, wc + 2, 3, fill=pers, outline=dunkel(pers, 0.5))
        bi.linie([(c0 + 4, -wc), (c0 + (c1 - c0) * 0.6, -wc)], hell(pers, 30)); bi.linie([(c0 + (c1 - c0) * 0.3, -wc - 1), (c0 + (c1 - c0) * 0.3, wc + 1)], dunkel(pers, 0.75))
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 3, hb(0) * 0.7, _wahl(rng, FLAGGEN), lang=9, hoch=13)
    return m


# ------------------------------------------------------------------ Motorboote
def aussenborder(s, u, v, gross=1.0, col=H.EI1):
    a = 7 * gross; b = 3.5 * gross
    s.rund(u - a, v - b, u + 1, v + b, 1.5, fill=col, outline=P.INK)
    s.linie([(u - a + 1, v - b + 1), (u - 1, v - b + 1)], hell(col, 50)); s.fleck(u - a + 2, v, H.ST0, 0)


def motorboot(L, ang, art, seed, opt):
    rng = _rng(art, seed)
    offen = art == "motor-offen"
    B = opt.get("breite") or round(L * (0.34 if offen else 0.31))
    farb = RUMPF.get(opt.get("rumpf")) or _wahl(rng, [WEISS, WEISS, MARINE, ROT, SILBER, CREME, ANTHRAZIT] if offen else [WEISS, WEISS, WEISS, MARINE, CREME])
    pc = _wahl(rng, H.POLSTER); pers = _wahl(rng, H.PERS)
    prof = lambda t: K.prof_motor(t, heck=0.9, voll=0.1, ab=0.46 if offen else 0.5, spitz=1.8)
    m = Mal(L, B, ang, rand=20, hoch=16)
    U = lambda t: (t - 0.5) * L
    ins = 3.5
    hb = lambda t, i=ins: halb(L, B, prof, t, i)
    if offen:
        r = rumpf_deck(m, L, B, prof, farb, bord=3, inset=ins, teak=(H.GC1, H.GC2, H.GC3), seed=seed, schanz=False, abstand=5)
        r.poly(rumpf(L, B, prof, inset=ins + 3, t0=0.06, t1=0.9), fill=H.ST0, outline=H.ST2)      # Plicht
        ws = U(0.58)
        r.poly([(ws, -hb(0.58) + 2), (ws + 7, -hb(0.62) + 6), (ws + 7, hb(0.62) - 6), (ws, hb(0.58) - 2)], fill=H.GLA2, outline=H.GLA3)
        r.linie([(ws + 2, -hb(0.6) * 0.5), (ws + 5, -hb(0.6) * 0.45)], H.GLA0)
        for sg in (-1, 1): r.rund(ws - 14, sg * hb(0.5) * 0.48 - 5, ws - 4, sg * hb(0.5) * 0.48 + 5, 2, fill=pc, outline=dunkel(pc, 0.6))
        r.kreis(ws - 3, hb(0.5) * 0.48, 2, outline=H.EI1)
        r.rund(U(0.08), -hb(0.1) + 4, U(0.08) + L * 0.11, hb(0.1) - 4, 2, fill=pc, outline=dunkel(pc, 0.6))       # Heckbank
        if L >= 100: T.polster(r, U(0.66), -hb(0.72) + 3, U(0.84), hb(0.72) - 3, pc, naht=9)
        T.klampe(r, U(0.93), 0, ri=1)
        r.umriss(P.INK)
        n = 1 if L < 110 else 2
        mo = m.neu(2)
        for i in range(n): aussenborder(mo, -L / 2, (i - (n - 1) / 2) * 9, gross=1.0 if L < 130 else 1.25, col=_wahl(rng, [H.EI1, H.GC2, H.AN2]))
        if L >= 110 and rng.random() < 0.5:                                                         # T-Dach (top)
            tt = m.neu(3, "top"); tt.rund(ws - 20, -hb(0.5) * 0.7, ws + 4, hb(0.5) * 0.7, 3, fill=pers, outline=dunkel(pers, 0.5)); tt.linie([(ws - 18, -hb(0.5) * 0.7 + 2), (ws + 2, -hb(0.5) * 0.7 + 2)], hell(pers, 30))
    else:
        r = rumpf_deck(m, L, B, prof, farb, bord=int(np.clip(L / 45, 3, 6)), inset=ins, seed=seed, abstand=3, schanz=farb is not WEISS)
        r.poly(rumpf(L, B, prof, inset=ins + 1, t0=0.6, t1=1.0), fill=H.GC1, outline=H.GC3)
        tp = 0.06
        r.linie([(U(tp), -hb(tp)), (U(tp), hb(tp))], H.TK3)
        T.sofa(r, U(tp) + 3, -hb(0.1) + 3, U(0.3) - 2, hb(0.1) - 3, offen=0, col=pc, d=6)
        T.tisch(r, U(0.2), 0, 5, hb(0.15) * 0.3, seed=seed)
        T.polster(r, U(0.74), -hb(0.8) + 2, U(0.9), hb(0.8) - 2, pc, naht=9)
        T.winde(r, U(0.955), 0, kette=(L * 0.03, 0))
        T.reling(r, L, B, prof, ins - 1, 0.5, 0.98, schritt=10)
        T.heckzeichen(r, -L / 2 + 2, -hb(0) * 0.5, hb(0) * 0.5, seed, col=H.NV0 if farb is WEISS else H.MS1)
        r.umriss(P.INK)
        if opt.get("fender", True): fenderreihe(m, L, B, prof, 0.15, 0.6, 2, col=_wahl(rng, [H.GC1, H.NV1]))
        w1 = hb(0.45) - max(4, B * 0.07)
        h1 = aufbau(m, U(0.3), U(0.74), w1, nase=0.42, wf=0.42, glas=max(8, L * 0.05), wurf=3, deck=(U(0.3), U(0.5)) if L >= 176 else None, seed=seed, seitenfenster=False)
        if L >= 176:                                                                               # Flybridge
            d1 = m.neu(1)
            T.sofa(d1, U(0.31), -w1 + 4, U(0.4), w1 - 4, offen=0, col=pc, d=5)
            for sg in (-1, 1): d1.rund(U(0.44), sg * w1 * 0.45 - 4, U(0.44) + 9, sg * w1 * 0.45 + 4, 2, fill=pc, outline=dunkel(pc, 0.6))
            d1.box(U(0.5) - 3, -w1 + 3, U(0.5), w1 - 3, fill=H.GLA2, outline=H.GLA3)
            if rng.random() < 0.6:
                bi = m.neu(3, "top"); bi.rund(U(0.32), -w1 + 1, U(0.47), w1 - 1, 3, fill=pers, outline=dunkel(pers, 0.5)); bi.linie([(U(0.33), -w1 + 3), (U(0.46), -w1 + 3)], hell(pers, 30))
            radarmast(m, U(0.305), w1 - 3, gross=0.6)
        else:
            dachzeug(h1, U(0.34), U(0.5), w1 * 0.5, rng)
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 3, hb(0.02) * 0.75, _wahl(rng, FLAGGEN), lang=8, hoch=11)
    return m


# ------------------------------------------------------------------ Katamaran
def katamaran(L, ang, art, seed, opt):
    rng = _rng(art, seed)
    B = opt.get("breite") or round(L * 0.52); bh = B * 0.27                                        # Breite eines Rumpfes
    pers = _wahl(rng, H.PERS); pc = _wahl(rng, H.POLSTER)
    hz = L * 0.46
    m = Mal(L, B, ang, rand=22 + int(hz * KIPP), hoch=int(hz) + 12)
    U = lambda t: (t - 0.5) * L
    prof = lambda t: K.prof_segel(t, heck=0.8, mitte=0.35, spitz=1.6)
    vh = B / 2 - bh / 2
    r = m.neu(4)
    for sg in (-1, 1):
        r.poly([(u, sg * vh + v) for u, v in rumpf(L, bh, prof)], fill=H.GC1)
    r.box(U(0.1), -vh, U(0.64), vh, fill=H.GC1)                                                    # Brückendeck
    r.licht(H.GC0, H.GC2, 2)
    for sg in (-1, 1):
        r.poly([(u, sg * vh + v) for u, v in rumpf(L, bh, prof, inset=3)], fill=H.GC1, outline=H.GC3)
        for k in (3, 7, 11): r.linie([(-L / 2 + k, sg * vh - bh * 0.3), (-L / 2 + k, sg * vh + bh * 0.3)], H.TK2)     # Heckstufen
        T.luke(r, U(0.72), sg * vh, 3, 3); T.luke(r, U(0.84), sg * vh, 2, 2)
        r.fleck(U(0.975), sg * vh, H.ST1, 1)
    # Trampolin: Netz, durch das Wasser scheint
    def netz(Uu, V, X, Y):
        a = np.zeros((len(X), 4), np.uint8); a[:] = (255, 255, 255, 30)
        a[((X + Y) % 5 == 0) | ((X - Y) % 5 == 0)] = (244, 246, 248, 225)
        return a
    r.muster([(U(0.64), -vh + bh * 0.42), (U(0.93), -vh + bh * 0.3), (U(0.93), vh - bh * 0.3), (U(0.64), vh - bh * 0.42)], netz)
    r.linie([(U(0.64), 0), (U(0.96), 0)], H.ST1, 3); r.linie([(U(0.64), -1), (U(0.96), -1)], H.GC0, 1)
    r.linie([(U(0.93), -vh), (U(0.93), vh)], H.ST2, 3); r.linie([(U(0.93) - 1, -vh), (U(0.93) - 1, vh)], H.ST0, 1)
    # Plicht
    r.planken([(U(0.1), -vh + 4), (U(0.3), -vh + 4), (U(0.3), vh - 4), (U(0.1), vh - 4)], H.TK1, H.TK2, abstand=3, seed=seed, outline=H.TK3)
    T.sofa(r, U(0.11), -vh + 7, U(0.24), vh - 7, offen=0, col=pc, d=6); T.tisch(r, U(0.2), 0, 6, vh * 0.3, seed=seed)
    r.umriss(P.INK)
    h = aufbau(m, U(0.3), U(0.66), vh + bh * 0.1, nase=0.5, wf=0.5, glas=L * 0.06, wurf=3, seed=seed, seitenfenster=False)
    T.luke(h, U(0.4), 0, 4, 4)
    h.box(U(0.33), -vh * 0.7, U(0.37), -vh * 0.2, fill=P.SOL1, outline=P.SOL2); h.box(U(0.33), vh * 0.2, U(0.37), vh * 0.7, fill=P.SOL1, outline=P.SOL2)
    ht = m.neu(3, "top")                                                                           # festes Dach über der Plicht
    ht.rund(U(0.13), -vh + 2, U(0.32), vh - 2, 4, fill=H.GC1, outline=H.ST3)
    for sg in (-1, 1): ht.box(U(0.17), sg * vh * 0.45 - 6, U(0.28), sg * vh * 0.45 + 6, fill=P.SOL1, outline=P.SOL2); ht.linie([(U(0.225), sg * vh * 0.45 - 6), (U(0.225), sg * vh * 0.45 + 6)], P.SOL0)
    kprof = lambda t: 1.0
    rigg(m, U(0.56), hz, L, B * 0.96, kprof, pers, U(0.2), rng, dick=1.2, zb=16)
    fl = m.neu(0, "top"); T.flagge(fl, -L / 2 + 3, vh, _wahl(rng, FLAGGEN), lang=9, hoch=13)
    return m


def schlauchboot(L, ang, art, seed, opt):
    B = opt.get("breite") or round(L * 0.44)
    m = Mal(L + 12, B, ang, rand=12, hoch=4)
    s = m.neu(2)
    T.rib(s, 0, 0, L, B, ri=0, farbe=opt.get("farbe"), seed=seed)
    return m
