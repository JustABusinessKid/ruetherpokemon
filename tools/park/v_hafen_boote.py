"""Hafenstadt, Boote des 19. Jahrhunderts, auf dem Zeichenbrett von tools/stadt/k_hafen_kern.py. Nach `import v_hafen_boote` kennt k_hafen.boot die Arten
    hf_kahn     Ruderboot, geklinkert (2 bis 4 Felder); ladung = leer | netz | faesser | kisten | plane | reusen
    hf_schute   flacher Lastkahn der Kanäle (4 bis 6 Felder) mit Fracht und Stakstange
    hf_rund     Boot der Hafenrundfahrt (6 bis 7 Felder): acht Bänke, Baldachin, Laterne am Bug
    hf_brigg    Zweimaster (11 bis 16 Felder): Deck, Luken, Beiboot, Rahen mit Segeln, Wanten und Stage in top
    hf_kutter   Fischkutter mit Gaffelsegel (5 bis 7 Felder)
Aufruf: KF.boot(base, top, x, y, laenge_px, "rechts", "hf_brigg", seed, dreh=Grad)"""
import math
import k_hafen as KF, k_hafen_kern as K, k_hafen_teile as T
from k_hafen_kern import Mal, N, P, H, rumpf, halb

EICHE, TEER, ROT = ((206, 160, 104), (176, 128, 78), (140, 98, 58), (98, 66, 40)), ((112, 90, 70), (84, 66, 52), (62, 48, 38), (42, 33, 27)), ((190, 84, 60), (156, 60, 44), (116, 42, 32), (78, 28, 22))
SEGEL, TAU = ((252, 246, 228), (238, 228, 202), (212, 198, 166), (170, 154, 122)), (74, 60, 44)
FARBE = ((58, 104, 138), (168, 62, 46), (64, 118, 88), (206, 158, 62), (92, 74, 58), (232, 224, 204))


def _rng(art, seed): return N.rnd(sum(map(ord, art)) * 131 + seed * 977)


def _prof(t):                                                                     # rund am Heck, spitz am Bug
    if t < .30: return .56 + .44 * math.sin(math.pi / 2 * t / .30)
    return max(0.0, 1 - ((t - .30) / .70) ** 2.3)


def _schute(t): return min(1.0, .62 + t * 4.2) if t < .09 else min(1.0, .55 + (1 - t) * 4.6)


def _schale(m, L, B, prof, holz, zier, seed, wurf=3):
    r = m.neu(wurf); r.poly(rumpf(L, B, prof), fill=holz[2]); r.licht(holz[1], holz[3], 2); r.poly(rumpf(L, B, prof, inset=2), fill=zier); r.poly(rumpf(L, B, prof, inset=3.5), fill=holz[3]); r.planken(rumpf(L, B, prof, inset=5), holz[1], holz[2], abstand=4, seed=seed); return r


def _last(d, U, hb, ladung, t0, t1, rng, seed):
    """Fracht zwischen t0 und t1"""
    if ladung == "netz": T.netzhaufen(d, U((t0 + t1) / 2), 0, hb((t0 + t1) / 2) * .8, seed=seed)
    elif ladung == "faesser":
        u = U(t0) + 6
        while u < U(t1) - 4:
            n = max(1, int(hb(.45) * 2 // 13))
            for i in range(n): v = (i - (n - 1) / 2) * 13; d.kreis(u, v, 6, fill=(150, 102, 58), outline=P.INK); d.kreis(u, v, 4, outline=(92, 60, 34)); d.fleck(u - 1, v - 1, (206, 158, 98), 1)
            u += 13
    elif ladung in ("kisten", "reusen"):
        u = U(t0) + 7
        while u < U(t1) - 5:
            for v in (-hb(.45) * .45, hb(.45) * .45):
                c = ((196, 148, 92), (170, 122, 72), (214, 172, 116))[int(rng.integers(0, 3))]; d.box(u - 6, v - 5, u + 6, v + 5, fill=c, outline=P.INK); d.linie([(u - 5, v), (u + 5, v)], (110, 76, 44))
                if ladung == "reusen": [d.linie([(u + q, v - 4), (u + q, v + 4)], (76, 96, 82)) for q in (-3, 0, 3)]
            u += 14
    elif ladung == "plane":
        f = FARBE[int(rng.integers(0, 4))]; d.poly([(U(t0), -hb(t0) * .85), (U(t1), -hb(t1) * .85), (U(t1), hb(t1) * .85), (U(t0), hb(t0) * .85)], fill=f, outline=P.INK); n = 5
        for i in range(1, n): u = U(t0 + (t1 - t0) * i / n); d.linie([(u, -hb(.45) * .8), (u, hb(.45) * .8)], K.dunkel(f, .8))
        d.linie([(U(t0) + 2, 0), (U(t1) - 2, 0)], K.hell(f, 34), 2)


def kahn(L, ang, art, seed, opt):
    rng = _rng(art, seed); B = opt.get("breite") or round(L * .38); m = Mal(L, B, ang, rand=26); U = lambda t: (t - .5) * L; hb = lambda t: halb(L, B, _prof, t, 5); holz = (EICHE, TEER, EICHE)[seed % 3]
    r = _schale(m, L, B, _prof, holz, FARBE[int(rng.integers(0, 6))], seed)
    for t in (.24, .50, .72): r.box(U(t) - 3, -hb(t), U(t) + 3, hb(t), fill=holz[0], outline=holz[3])
    r.umriss(P.INK); d = m.neu(2); lad = opt.get("ladung") or ("leer", "netz", "faesser", "kisten", "plane", "reusen", "leer")[int(rng.integers(0, 7))]; _last(d, U, hb, lad, .28, .66, rng, seed)
    if lad in ("leer", "netz"):
        for s in (-1, 1): d.linie([(U(.20), s * hb(.3) * .55), (U(.78), s * hb(.6) * .35)], (222, 188, 132), 2); d.oval(U(.80), s * hb(.6) * .34, 5, 2.4, fill=(222, 188, 132), outline=(120, 86, 50))
    d.kreis(U(.88), 0, 3, outline=H.TAU2)
    return m


def schute(L, ang, art, seed, opt):
    rng = _rng(art, seed); B = opt.get("breite") or round(L * .30); m = Mal(L, B, ang, rand=26); U = lambda t: (t - .5) * L; hb = lambda t: halb(L, B, _schute, t, 6)
    r = _schale(m, L, B, _schute, TEER, FARBE[int(rng.integers(0, 5))], seed); r.box(U(.80), -hb(.8), U(.95), hb(.8), fill=EICHE[1], outline=EICHE[3]); r.box(U(.05), -hb(.1), U(.16), hb(.1), fill=EICHE[1], outline=EICHE[3]); r.umriss(P.INK)
    d = m.neu(3); _last(d, U, hb, opt.get("ladung") or ("faesser", "kisten", "plane", "reusen")[seed % 4], .20, .78, rng, seed); d.linie([(U(.02), -hb(.5) * .92), (U(.9), -hb(.5) * .8)], (222, 188, 132), 2); d.kreis(U(.88), 0, 4, outline=H.TAU1); d.kreis(U(.88), 0, 2, outline=H.TAU2)
    return m


def rund(L, ang, art, seed, opt):
    B = opt.get("breite") or round(L * .32); m = Mal(L, B, ang, rand=26, hoch=44); U = lambda t: (t - .5) * L; hb = lambda t: halb(L, B, _prof, t, 6); f = opt.get("farbe") or FARBE[seed % 4]
    r = _schale(m, L, B, _prof, EICHE, f, seed); [r.box(U(t) - 4, -hb(t) + 1, U(t) + 4, hb(t) - 1, fill=(188, 72, 54) if i % 2 else (206, 92, 66), outline=EICHE[3]) for i, t in enumerate((.14, .24, .34, .44, .54, .64, .73))]; r.umriss(P.INK)
    t = m.neu(0, "top"); z = 30                                                   # Baldachin auf vier Stangen
    for q in (.16, .62):
        for s in (-1, 1): t.d.line([m.p(U(q), s * hb(q)), m.p(U(q), s * hb(q), z)], fill=EICHE[3], width=2)
    n = 9
    for i in range(n): a, b = .13 + .53 * i / n, .13 + .53 * (i + 1) / n; t.poly([(U(a), -B * .42), (U(b), -B * .42), (U(b), B * .42), (U(a), B * .42)], fill=f if i % 2 else SEGEL[0], z=z)
    t.poly([(U(.13), -B * .42), (U(.66), -B * .42), (U(.66), B * .42), (U(.13), B * .42)], outline=P.INK, z=z); t.linie([(U(.13), 0), (U(.66), 0)], K.dunkel(f, .7), 1, z=z + 2)
    a, b = m.p(U(.93), 0), m.p(U(.93), 0, 26); t.d.line([a, b], fill=P.INK, width=3); t.d.rectangle([b[0] - 4, b[1] - 9, b[0] + 4, b[1]], fill=(255, 224, 130), outline=P.INK)
    return m


def _mast(t, m, u, h, rahen, B, seed, brace=.62, flagge=None):
    """Mast mit Rahen und gerefften oder gesetzten Segeln: rahen = [(Höhe, halbe Länge, Segeltiefe)]"""
    a, b = m.p(u, 0), m.p(u, 0, h); bx, by = math.sin(brace), math.cos(brace)
    for s in (-1, 1):                                                             # Wanten mit Webleinen
        for k in (-7, 0, 7): t.d.line([m.p(u + k * 1.6, s * B * .46), m.p(u, 0, h * .62)], fill=TAU)
        for i in range(1, 7): q = i / 7; t.d.line([m.p(u - 11 * (1 - q), s * B * .46 * (1 - q), h * .62 * q), m.p(u + 11 * (1 - q), s * B * .46 * (1 - q), h * .62 * q)], fill=TAU)
    t.d.line([a, b], fill=P.INK, width=7); t.d.line([a, b], fill=EICHE[1], width=5); t.d.line([(a[0] - 1, a[1]), (b[0] - 1, b[1])], fill=EICHE[0], width=1)
    for z, l, tief in rahen:
        p, q = m.p(u - bx * l, -by * l, z), m.p(u + bx * l, by * l, z)
        if tief:
            p2, q2 = m.p(u - bx * l * .92 + 6, -by * l * .92, z - tief), m.p(u + bx * l * .92 + 6, by * l * .92, z - tief); mi = ((p2[0] + q2[0]) / 2 + 4, (p2[1] + q2[1]) / 2 + 5); t.d.polygon([p, q, q2, mi, p2], fill=SEGEL[0], outline=SEGEL[3])
            for i in (1, 2, 3): e = i / 4; t.d.line([(p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e), (p2[0] + (q2[0] - p2[0]) * e, p2[1] + (q2[1] - p2[1]) * e)], fill=SEGEL[1 + (i == 3)])
            t.d.line([(p2[0], p2[1]), mi, (q2[0], q2[1])], fill=SEGEL[2], width=2)
        t.d.line([p, q], fill=P.INK, width=7); t.d.line([p, q], fill=SEGEL[1], width=5); t.d.line([(p[0], p[1] - 1), (q[0], q[1] - 1)], fill=SEGEL[0], width=2)
        for i in range(1, 8): e = i / 8; x, y = p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e; t.d.line([(x - 1, y - 2), (x + 1, y + 3)], fill=SEGEL[3])
        t.d.line([p, m.p(u, 0, min(h, z + 26))], fill=TAU); t.d.line([q, m.p(u, 0, min(h, z + 26))], fill=TAU)
    kz = m.p(u, 0, h * .64); t.d.polygon([(kz[0] - 9, kz[1] - 5), (kz[0] + 9, kz[1] - 5), (kz[0] + 7, kz[1] + 5), (kz[0] - 7, kz[1] + 5)], fill=EICHE[2], outline=P.INK)
    if flagge: t.d.polygon([b, (b[0] + 26, b[1] + 5), (b[0] + 19, b[1] + 9), (b[0] + 24, b[1] + 15), (b[0], b[1] + 12)], fill=flagge, outline=P.INK)
    m.schattenlinie(u, 0, h * .42, 6)


def brigg(L, ang, art, seed, opt):
    rng = _rng(art, seed); B = opt.get("breite") or round(L * .25); hoch = int(L * .46); m = Mal(L * 1.24, B, ang, rand=40, hoch=hoch + 30); U = lambda t: (t - .54) * L; f = opt.get("farbe") or FARBE[(seed + 1) % 4]
    prof = lambda t: .74 + .26 * math.sin(math.pi / 2 * min(1, t / .34)) if t < .52 else max(0.0, 1 - ((t - .52) / .48) ** 2.2); hb = lambda t: halb(L, B, prof, t, 9); R = lambda **k: [(u - .04 * L, v) for u, v in rumpf(L, B, prof, **k)]
    r = m.neu(7); r.poly(R(), fill=TEER[2]); r.licht(TEER[1], TEER[3], 3); r.poly(R(inset=3), fill=f); r.poly(R(inset=6), fill=TEER[3]); r.planken(R(inset=8), EICHE[1], EICHE[2], abstand=5, seed=seed)
    r.umriss(P.INK); r.linie([(U(.96), 0), (U(1.17), 0)], P.INK, 9); r.linie([(U(.96), 0), (U(1.17), 0)], EICHE[1], 6); r.linie([(U(.97), -1), (U(1.16), -1)], EICHE[0], 2)
    d = m.neu(4); d.poly([(U(.03), -hb(.05)), (U(.22), -hb(.2)), (U(.22), hb(.2)), (U(.03), hb(.05))], fill=EICHE[0], outline=P.INK)                         # Achterdeck
    for i in range(1, 5): u = U(.03 + .19 * i / 5); d.linie([(u, -hb(.1)), (u, hb(.1))], EICHE[2])
    d.box(U(.22), -hb(.2) * .32, U(.25), hb(.2) * .32, fill=EICHE[2], outline=P.INK); d.kreis(U(.17), 0, 6, fill=EICHE[2], outline=P.INK); d.kreis(U(.17), 0, 3, outline=EICHE[0])               # Niedergang, Steuerrad
    for t in (.36, .60): d.box(U(t), -hb(t) * .42, U(t + .07), hb(t) * .42, fill=EICHE[2], outline=P.INK); [d.linie([(U(t + .07 * k / 4), -hb(t) * .4), (U(t + .07 * k / 4), hb(t) * .4)], EICHE[3]) for k in (1, 2, 3)]
    d.poly([(U(.45), -hb(.5) * .30), (U(.56), -hb(.5) * .30), (U(.585), 0), (U(.56), hb(.5) * .30), (U(.45), hb(.5) * .30)], fill=EICHE[0], outline=P.INK); d.linie([(U(.46), 0), (U(.57), 0)], EICHE[3])                # Beiboot
    d.kreis(U(.80), 0, 7, fill=EICHE[2], outline=P.INK); d.kreis(U(.80), 0, 3, fill=EICHE[0])                              # Ankerspill
    for t in (.30, .42, .54, .66):
        for s in (-1, 1): d.box(U(t) - 5, s * hb(t) - 4, U(t) + 5, s * hb(t) + 4, fill=(64, 66, 70), outline=P.INK); d.linie([(U(t), s * hb(t)), (U(t), s * (hb(t) + 9))], (40, 42, 46), 4)
    for i in range(3): u, v = U(.27 + .02 * i), hb(.3) * (.62 - .3 * (i % 2)); d.kreis(u, v, 5, fill=(150, 102, 58), outline=P.INK)
    t = m.neu(0, "top"); h1, h2 = hoch, hoch * .88; gesetzt = opt.get("segel", True); lb = B * .92
    # Stage und Klüver
    k = m.p(U(1.15), 0, 4); v = m.p(U(.70), 0, h2); t.d.line([k, v], fill=TAU); t.d.polygon([k, m.p(U(.80), 0, h2 * .62), m.p(U(.80), 0, 16)], fill=SEGEL[1], outline=SEGEL[3]); t.d.line([m.p(U(1.02), 0, 12), m.p(U(.80), 0, 34)], fill=SEGEL[2])
    t.d.line([v, m.p(U(.36), 0, h1)], fill=TAU); t.d.line([m.p(U(.36), 0, h1), m.p(U(.02), 0, 10)], fill=TAU)
    brace = 1.02 if abs(m.c) > .8 else .62; _mast(t, m, U(.345), h1, [(h1 * .80, lb * .56, 0), (h1 * .54, lb * .78, h1 * .20 if gesetzt else 0), (h1 * .30, lb * .92, 0)], B, seed, brace, f)
    _mast(t, m, U(.72), h2, [(h2 * .80, lb * .52, 0), (h2 * .54, lb * .74, h2 * .20 if gesetzt else 0), (h2 * .30, lb * .88, 0)], B * .92, seed + 1, brace, K.hell(f, 40))
    a, b = m.p(U(.01), 0), m.p(U(-.02), 0, 40); t.d.line([a, b], fill=EICHE[3], width=3); t.d.polygon([b, (b[0] - 26, b[1] + 3), (b[0] - 24, b[1] + 17), (b[0], b[1] + 14)], fill=SEGEL[0], outline=P.INK); t.d.line([(b[0] - 25, b[1] + 10), (b[0], b[1] + 7)], fill=f, width=4)
    return m


def kutter(L, ang, art, seed, opt):
    rng = _rng(art, seed); B = opt.get("breite") or round(L * .34); h = int(L * .62); m = Mal(L * 1.1, B, ang, rand=26, hoch=h + 10); U = lambda t: (t - .5) * L; hb = lambda t: halb(L, B, _prof, t, 6); f = FARBE[seed % 4]
    r = _schale(m, L, B, _prof, (TEER, EICHE)[seed % 2], f, seed, 4); r.umriss(P.INK); r.linie([(U(.95), 0), (U(1.05), 0)], EICHE[1], 3); d = m.neu(3); d.rund(U(.12), -hb(.2) * .6, U(.32), hb(.2) * .6, 3, fill=SEGEL[1], outline=P.INK); d.box(U(.14), -hb(.2) * .42, U(.27), hb(.2) * .42, fill=f, outline=K.dunkel(f, .6)); d.box(U(.29), -hb(.2) * .4, U(.32), hb(.2) * .4, fill=H.GLA2)
    _last(d, U, hb, ("netz", "kisten", "reusen")[seed % 3], .38, .58, rng, seed); T.netzhaufen(d, U(.78), 0, 7, seed=seed + 3)
    t = m.neu(0, "top"); a, b = m.p(U(.64), 0), m.p(U(.64), 0, h); e, g = m.p(U(.16), 0, h * .24), m.p(U(.28), 0, h * .84); mm = m.p(U(.64), 0, h * .22); k = m.p(U(.64), 0, h * .76)
    c = (ROT, SEGEL, SEGEL)[seed % 3]; t.d.polygon([mm, e, g, k], fill=c[0], outline=c[3]); [t.d.line([(mm[0] + (e[0] - mm[0]) * q, mm[1] + (e[1] - mm[1]) * q), (k[0] + (g[0] - k[0]) * q, k[1] + (g[1] - k[1]) * q)], fill=c[1 + i % 2]) for i, q in enumerate((.25, .5, .75))]
    t.d.line([mm, e], fill=EICHE[2], width=3); t.d.line([k, g], fill=EICHE[2], width=3); t.d.line([a, b], fill=P.INK, width=5); t.d.line([a, b], fill=EICHE[1], width=3); t.d.line([b, m.p(U(1.04), 0, 3)], fill=TAU); t.d.line([b, m.p(U(.02), 0, 5)], fill=TAU)
    for s in (-1, 1): t.d.line([m.p(U(.60), s * hb(.6)), m.p(U(.64), 0, h * .8)], fill=TAU)
    t.d.polygon([b, (b[0] + 15, b[1] + 4), (b[0], b[1] + 8)], fill=f, outline=P.INK); m.schattenlinie(U(.64), 0, h * .45, 3)
    return m


for _n, _f, _l in (("hf_kahn", kahn, 96), ("hf_schute", schute, 160), ("hf_rund", rund, 208), ("hf_brigg", brigg, 448), ("hf_kutter", kutter, 190)): KF.BOOTE[_n] = (_f, _l)
