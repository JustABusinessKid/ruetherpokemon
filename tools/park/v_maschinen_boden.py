"""Reich der Maschinen: Böden. Zwei Füller, die nur dieser Bereich benutzt (k_boden kennt ihre Namen schon, hier bekommen sie die Zeichnung):
  russ            alles Begehbare: Gassenpflaster mit Rinnstein, Kesselplatz und Verteilerplatz in Kreisen verlegt, Klinkerring, Lorengleise, Sandhof der Mini-Fabrik
  backsteinplatz  Hinterhöfe und Grün: dunkles Klinkerpflaster, Kohlenstaub, Schotter unter den Schienen, der Schacht des Sturzes
Alles hängt nur an Weltpixeln. Abstände zum Rand (k.rand) nur bis 40 Pixel benutzen, weiter reicht das Fenster nicht."""
import math
import numpy as np
from PIL import Image, ImageDraw
import karte as K, k_grund, k_bahn as KA
from k_maschinen_bau import N, _l, EISEN, STAHL, KOHLE, ZIEGEL, KLINK, MESSING

TP = 32
STEIN = _l("BFA383", "A88D70", "8E755C", "715C49", "4B3C31")
HOF = _l("5E5552", "4A4342", "3A3536", "2B2829", "1B191B")
SAND = _l("F0D49A", "E2C184", "CFA96C", "B08A52", "86663C")
SCHOTTER = _l("8E7F70", "74675B", "5C5148", "443C36", "2C2623")
KESSEL, DREH = (254.3, 307.6), (265.5, 363.5)                                     # Mitte von Kesselplatz und Verteilerplatz (Felder)
RING = (14.6, 12.9)                                                               # Halbachsen des Klinkerrings
SCHACHT = (175.5, 333.5, 183.5, 362.6)                                            # Schacht des Sturzes (aus dem Raster gelesen)
GLEISE = [                                                                        # Lorengleise in Feldern: Gießhalle – Schlackengasse – Kesselplatz, Dampfgasse – Drehscheibe – Turbinenhalle und Mechanikerladen
    [(171.2, 287.4), (180.5, 285.6), (184.6, 287.4), (188.2, 297.5), (191.5, 301.0), (205.0, 306.2), (218.5, 317.0), (222.5, 317.4), (234.5, 311.6), (241.0, 311.8)],
    [(253.5, 321.2), (263.2, 322.6), (273.6, 341.0), (273.2, 345.5), (269.2, 357.6)], [(269.7, 363.5), (296.0, 363.9)], [(261.3, 363.5), (242.0, 363.5)], [(265.6, 367.8), (277.6, 380.0), (279.0, 389.0)]]


KINDER = [(196.0, 338.2), (207.6, 337.0), (212.6, 346.6), (210.6, 359.0), (204.0, 365.0), (201.4, 360.6), (196.6, 353.2), (190.6, 349.6), (193.0, 339.4), (196.0, 338.2)]
KRAN = (244.0, 255.0, 368.6, 382.6)                                               # Schienen des Portalkrans auf dem Verteilerplatz: x links, x rechts, y von, y bis


def _maske(X, Y, malen):
    """PIL-Maske über dem Rechteck der Pixel X, Y (Weltpixel, 1-D): malen(d, ox, oy) -> Wert je Pixel (uint8)"""
    ox, oy = int(X.min()), int(Y.min()); im = Image.new("L", (int(X.max()) - ox + 1, int(Y.max()) - oy + 1), 0); malen(ImageDraw.Draw(im), ox, oy); return np.asarray(im)[Y - oy, X - ox]


def _strecke(P, abstand=6):
    """Linienzug in Feldern -> abgerundete Punkte in Weltpixeln mit Richtung [(x, y, w)]"""
    P = [np.array(p, float) * TP for p in P]; Q = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):                                          # Ecken als Bögen
        r = min(70, np.linalg.norm(b - a) / 2, np.linalg.norm(c - b) / 2); p, q = b + (a - b) / np.linalg.norm(a - b) * r, b + (c - b) / np.linalg.norm(c - b) * r; Q += [(1 - t) ** 2 * p + 2 * t * (1 - t) * b + t * t * q for t in np.linspace(0, 1, 9)]
    Q.append(P[-1]); out = []
    for a, b in zip(Q, Q[1:]):
        L = np.linalg.norm(b - a); w = math.atan2(b[1] - a[1], b[0] - a[0]); out += [(*(a + (b - a) * t), w) for t in np.arange(0, 1, abstand / max(L, 1e-6))]
    return out + [(*Q[-1], out[-1][2])]


_r = lambda v: math.floor(v + .5)
KREIS, ROTGLEIS = _strecke(KINDER), (206, 84, 58)
STRECKEN = [_strecke(g) for g in GLEISE]


def _band(d, S, ox, oy, a, b, wert, welt):
    """Streifen zwischen den Querlagen a und b entlang der Punkte S"""
    x0, y0, x1, y1 = welt
    for (x, y, w), (u, v, z) in zip(S, S[1:]):
        if not (x0 - 80 < x < x1 + 80 and y0 - 80 < y < y1 + 80): continue
        f = lambda px, py, pw, q: (_r(px - math.sin(pw) * q) - ox, _r(py + math.cos(pw) * q) - oy); d.polygon([f(x, y, w, a), f(u, v, z, a), f(u, v, z, b), f(x, y, w, b)], fill=wert)


def _pflaster(u, v, lang, hoch, s):
    """Reihenverband: Steine lang x hoch Pixel, u entlang, v quer -> (Stein-Zufall, Fuge?)"""
    r = np.floor(v / hoch).astype(np.int64); u = np.floor(u).astype(np.int64) + (r % 2) * (lang // 2) + (N.hash2(r, 0, s) * lang * .3).astype(np.int64); q = np.floor_divide(u, lang)
    return N.hash2(q, r, s + 1), (np.floor(v).astype(np.int64) % hoch == 0) | (np.mod(u, lang) == 0), (np.floor(v).astype(np.int64) % hoch == 1) | (np.mod(u, lang) == 1)


def _russ(X, Y, s, k):
    c = np.zeros((len(X), 3), np.uint8); fx, fy = X / TP, Y / TP; welt = (X.min(), Y.min(), X.max(), Y.max()); fl = N.fbm(X, Y, 74, s + 11); fein = N.hash2(X // 2, Y // 2, s + 12); rand = np.minimum(k.rand, 40)
    # Kreise: Kesselplatz und Verteilerplatz sind um ihre Mitte verlegt, sonst Reihen
    ek = np.hypot((fx - KESSEL[0]) / RING[0], (fy - KESSEL[1]) / RING[1]); ed = np.hypot(fx - DREH[0], fy - DREH[1]) / 11.5
    platz = K_ORTE["kesselplatz"](X, Y); vp = ed < 1; rund = platz | vp
    zufall, fuge, kante = _pflaster(X, Y, 20, 10, s + 21)
    if rund.any():
        mx, my = np.where(platz, KESSEL[0], DREH[0]) * TP, np.where(platz, KESSEL[1], DREH[1]) * TP; r = np.hypot(X - mx, (Y - my) * np.where(platz, RING[0] / RING[1], 1.0)); w = np.arctan2(Y - my, X - mx) + np.pi
        reihe = np.maximum(1, np.floor(r / 12)); n = np.maximum(6, np.round(reihe * 12 * 2 * np.pi / 22)); u = w / (2 * np.pi) * n + (reihe % 2) * .5; q = N.hash2(np.floor(u % n).astype(np.int64), reihe.astype(np.int64), s + 31)
        zufall, fuge, kante = np.where(rund, q, zufall), np.where(rund, (r % 12 < 1) | ((u % 1) * 22 < 1), fuge), np.where(rund, ((r % 12 >= 1) & (r % 12 < 2)) | (((u % 1) * 22 >= 1) & ((u % 1) * 22 < 2)), kante)
    i = 1 + (zufall > .60) + (zufall > .93) - (zufall < .15) + (fl + (zufall - .5) * .16 < .33) - (fl + (zufall - .5) * .16 > .68) + (rand < 14) - (platz & (ek < 1)) * (zufall < .8); i = np.where(kante & ~fuge, i - 1, i); i[fein < .03] += 1; i = np.clip(i, 0, 3); i[fuge] = np.where(rund, 3, 4)[fuge]; c[:] = np.array(STEIN, np.uint8)[i]
    # Klinkerring des Kesselplatzes, Speichen und Rand des Verteilerplatzes
    ring = platz & (np.abs(ek - 1) < .036); spe = vp & (ed > .5) & (np.abs(((np.arctan2(fy - DREH[1], fx - DREH[0]) / (np.pi / 4)) + .5) % 1 - .5) * ed * 11.5 * TP * np.pi / 4 < 9); ring |= spe | ((np.abs(ed - .97) < .03)) | (platz & (np.abs(ek - .62) < .016))
    if ring.any(): z, f, ka = _pflaster(X, Y, 16, 8, s + 41); j = np.clip(1 + (z > .6) - (z < .2) + (fl < .36), 0, 3); j[f] = 4; c[ring] = np.array(KLINK, np.uint8)[j][ring]
    # Rinnstein an den Hauswänden: eine Läuferreihe, davor die Rinne
    rs = (rand >= 7) & (rand < 11); c[rs] = np.array(STEIN[3]); c[rs & (rand >= 10)] = np.array(STEIN[4]); c[(rand < 7) & (N.fbm(X, Y, 20, s + 13) > .56) & (fein < .5)] = np.array(HOF[2])
    # Kohlenstaub und Ruß
    ko = N.fbm(X, Y, 44, s + 14) + (zufall - .5) * .14; c[ko > .70] = (c[ko > .70] * .9).astype(np.uint8); c[ko > .77] = (c[ko > .77] * .86).astype(np.uint8); mo = fuge & (rand < 16) & (N.fbm(X, Y, 30, s + 15) > .6); c[mo] = (92, 98, 58)
    hof = K_ORTE["mini-fabrik"](X, Y)
    if hof.any():
        c[hof] = _sand(X[hof], Y[hof], s); q = _maske(X, Y, lambda d, ox, oy: [_band(d, KREIS[i:i + 2], ox, oy, -13, 13, 1, welt) for i in range(0, len(KREIS) - 1, 3)] + [_band(d, KREIS, ox, oy, v - 3, v + 3, 2, welt) for v in (-7, 7)] + [_band(d, KREIS, ox, oy, v - 1, v + 2, 3, welt) for v in (-7, 7)])
        c[hof & (q == 1)] = (112, 78, 48); c[hof & (q == 2)] = np.array(KOHLE[2]); c[hof & (q == 3)] = np.array(ROTGLEIS)
    g = _maske(X, Y, lambda d, ox, oy: [(_band(d, S, ox, oy, -17, 17, 1, welt), [_band(d, S, ox, oy, v - 4, v + 4, 2, welt) for v in (-12, 12)], [_band(d, S, ox, oy, v - 2, v + 1, 3, welt) for v in (-12, 12)]) for S in STRECKEN]) if X.size else None
    if (KRAN[1] + 1) * TP > welt[0] and (KRAN[0] - 1) * TP < welt[2] and (KRAN[3] + 1) * TP > welt[1] and (KRAN[2] - 1) * TP < welt[3]:
        for q in KRAN[:2]: m = (np.abs(fx - q) < .34) & (fy > KRAN[2]) & (fy < KRAN[3]); c[m] = np.array(KOHLE[1]); c[m & (np.abs(X - q * TP) < 5)] = np.array(STAHL[1]); c[m & (np.abs(X - q * TP + 2) < 1.5)] = np.array(STAHL[0]); c[m & (Y % 26 < 4) & (np.abs(X - q * TP) >= 5)] = np.array(STAHL[3])
    a = g == 1; z = _pflaster(X, Y, 12, 8, s + 51); c[a] = np.array(STEIN, np.uint8)[np.clip(2 + (z[0] > .6), 0, 4)][a]; c[a & z[1]] = np.array(STEIN[4]); c[g == 2] = np.array(KOHLE[2]); c[g == 3] = np.array(STAHL[1]); c[(g == 3) & (fein < .2)] = np.array(STAHL[2])
    return c


def _sand(X, Y, s):
    v = N.fbm(X, Y, 88, s + 61); h = N.hash2(X, Y, s + 62); chk = (X + Y) % 2 == 0; i = 1 + ((v < .42) | ((v < .44) & chk)) - ((v > .60) | ((v > .58) & chk)); i[N.hash2(X // 2, Y // 2, s + 63) < .05] += 1; i[h > .985] = 0; c = np.array(SAND, np.uint8)[np.clip(i, 0, 4)]
    q = (N.value(X, Y, 60, s + 64) * 20 + Y).astype(np.int64); c[(q % 17 == 0) & (N.hash2(X // 22, q // 17, s + 65) < .3)] = SAND[2]                                     # Harkspuren
    sp = (N.hash2(X // 5, Y // 5, s + 66) < .012); c[sp] = np.array(HOLZSPAN); return c


HOLZSPAN = (176, 128, 78)


def _hof(X, Y, s, k):
    zufall, fuge, kante = _pflaster(X, Y, 16, 8, s + 71); fl = N.fbm(X, Y, 60, s + 72); fein = N.hash2(X // 2, Y // 2, s + 73); rand = np.minimum(k.rand, 40); welt = (X.min(), Y.min(), X.max(), Y.max())
    i = 1 + (zufall > .5) + (zufall > .82) - (zufall < .12) + (fl > .62) - (fl < .30); i = np.where(kante & ~fuge, i - 1, i); i = np.clip(i, 0, 3); i[fuge] = 4; c = np.array(HOF, np.uint8)[i]
    zi = (zufall > .93) & ~fuge; c[zi] = np.array(ZIEGEL[3])                                                                                                                 # einzelne Backsteine
    un = (N.fbm(X, Y, 34, s + 74) > .63) & (fein < .6); c[un] = np.array(_l("5C6B40", "46552F", "354324"), np.uint8)[(N.hash2(X // 2, Y // 2, s + 75) * 3).astype(np.int64)][un]                 # Moos und Unkraut
    ko = (N.fbm(X, Y, 42, s + 76) > .68); c[ko] = np.array(KOHLE, np.uint8)[(1 + N.hash2(X // 3, Y // 3, s + 77) * 3).astype(np.int64)][ko]                                   # Kohlenstaub
    pf = N.fbm(X, Y, 52, s + 78); w = pf > .725; c[w] = (58, 66, 76); c[w & (pf > .745)] = (74, 86, 98); c[w & (pf > .745) & ((X - Y) % 37 < 3)] = (122, 138, 150)              # Pfützen
    m = _maske(X, Y, lambda d, ox, oy: [_band(d, S, ox, oy, -a, a, w_, welt) for a, w_ in ((58, 1), (50, 2)) for S in TRASSE])
    _schacht(X, Y, s, c) if ((X > SCHACHT[0] * TP) & (X < SCHACHT[2] * TP) & (Y > SCHACHT[1] * TP) & (Y < SCHACHT[3] * TP)).any() else None
    m[(X > SCHACHT[0] * TP) & (X < SCHACHT[2] * TP) & (Y > SCHACHT[1] * TP) & (Y < SCHACHT[3] * TP)] = 0
    j = np.clip((N.hash2(X // 3, Y // 3, s + 79) * 4).astype(np.int64) + (fl < .34), 0, 4); t = (m == 2) | ((m == 1) & (fein < .5)); c[t] = np.array(SCHOTTER, np.uint8)[j][t]
    return c


def _schacht(X, Y, s, c):
    """Schacht des Sturzes, 5 m tief: oben sieht man die Nordwand, seitlich die Kanten der Wände, unten wird es schwarz"""
    x0, y0, x1, y1 = (v * TP for v in SCHACHT); m = (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1); u, v = (X - x0)[m], (Y - y0)[m]; W, H = x1 - x0, y1 - y0; q = np.minimum(u, W - 1 - u); col = np.zeros((len(u), 3), np.float32); col[:] = (13, 11, 13)
    z, f, k = _pflaster(u.astype(np.int64), v.astype(np.int64), 16, 8, s + 91); w = np.array(ZIEGEL, np.float32)[np.where(f, 4, np.clip(2 + (z > .6) - (z < .2), 0, 4))]; n = v < 150; t = np.clip(1 - v / 150, 0, 1) ** 1.2; col[n] = (w * t[:, None] * .8 + np.array((13, 11, 13)) * (1 - t[:, None]))[n]
    se = q < 26; zz, ff, _ = _pflaster(v.astype(np.int64), u.astype(np.int64), 16, 8, s + 92); w2 = np.array(ZIEGEL, np.float32)[np.where(ff, 4, np.clip(2 + (zz > .6) + (u > W / 2), 0, 4))]; t2 = np.clip(1 - q / 26, 0, 1) * np.where(u > W / 2, .8, .5); col[se] = np.maximum(col, w2 * t2[:, None])[se]
    ri = (v % 58 < 5) & (q < 34); col[ri] = np.maximum(col, np.array(EISEN[2], np.float32) * np.clip(1.1 - q / 40, 0, 1)[:, None])[ri]; gl = np.hypot((u - W / 2) / 90, (v - H * .52) / 200); g = gl < 1; col[g] += (np.array((92, 34, 10)) * (np.floor((1 - gl) * 5) / 5)[:, None])[g] * .55                     # Glut in der Tiefe
    c[m] = np.clip(col, 0, 255).astype(np.uint8)


def _trasse():
    """Punkte beider Bahnen im Freien, unter 7 m: dort liegt Schotter auf dem Hof"""
    out = []
    for b in ("bahn-dive", "bahn-mlc"):
        P = KA.punkte(b); teil = []
        for x, y, h, w, _ in P[::2]:
            if h < 7: teil.append((x, y, w))
            elif teil: out.append(teil); teil = []
        if teil: out.append(teil)
    return out


def _ort(kennung):
    u = K.orte()[kennung]["umriss"]
    def f(X, Y): return _maske(X, Y, lambda d, ox, oy: d.polygon([(int(round(x * TP)) - ox, int(round(y * TP)) - oy) for x, y in u], fill=1)) > 0
    return f


K_ORTE = {k: _ort(k) for k in ("kesselplatz", "mini-fabrik")}
TRASSE = _trasse()
k_grund.neu("russ", _russ); k_grund.neu("backsteinplatz", _hof)
