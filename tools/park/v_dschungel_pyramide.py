"""Dschungelabenteuer der Parkkarte: die Pyramide mit dem Sturz der Wildwasserbahn, der See davor und der Wasserfall am Tempelpfad (gehört zu v_dschungel.py).

    pyramide(base, top, fe, ort)     GEBAEUDE["pyramide"]: zwölf Stufen aus Sandsteinquadern im Umriss der JSON, Treppen im Westen, Norden und Osten, Tempelhaus an
                                     der Spitze mit der dunklen Mündung, daraus die Rutsche über die Südseite bis in den See
    see(base, top, fe)               Gischt am Fuß der Rutsche, Steinkrokodile, Seerosen, Papyrus am Ufer
    wasserfall(base, top, fe)        das letzte Stück des Bachs fällt über Felsstufen
    RUTSCHE                          (x0, x1, y0, y1) der Rutsche in Feldern"""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import karte as K, flaechen as F, k_haeuser as KH, k_wald as KW, k_boden as KB
from k_grund import _l
import v_dschungel_fels as DF, v_dschungel_gruen as DG, v_dschungel_bauten as DB

N, TP, INK = KB.N, 32, (34, 24, 18)
G = DB.GOLDSAND
WASSER = np.array(_l("FFFFFF", "D8F6FA", "9FE3EE", "5CC8DE", "2FA6C6", "1F86A8", "17678A"), np.uint8)
STUFEN = 12
RUTSCHE = (350.7, 358.0, 145.6, 174.4)


@functools.lru_cache(1)
def _pyramide():
    (xa, ya), (xb, yb) = [min(p[d] for p in K.orte()["pyramide"]["umriss"]) for d in (0, 1)], [max(p[d] for p in K.orte()["pyramide"]["umriss"]) for d in (0, 1)]
    x0, y0, W, H = round(xa * TP), round(ya * TP), round((xb - xa) * TP), round((yb - ya) * TP); Y, X = np.mgrid[0:H, 0:W].astype(np.int32); u, v = (X - W / 2 + .5).astype(np.float32), (Y - H / 2 + .5).astype(np.float32); fb = lambda *k: np.concatenate([N.fbm(X[i:i + 200], Y[i:i + 200], *k).astype(np.float32) for i in range(0, H, 200)]); h = min(W, H) / 2; T = (h - 62) / STUFEN
    d = h - np.maximum(np.abs(u) * h / (W / 2), np.abs(v) * h / (H / 2)); r = np.minimum(np.floor(d / T), STUFEN); q = d - r * T; ns = np.abs(v) >= np.abs(u); sued, nord, ost, west = ns & (v > 0), ns & (v <= 0), ~ns & (u > 0), ~ns & (u <= 0)
    stirn = np.select([sued, ost, west], [27.0, 17.0, 12.0], 5.0); wand = q < stirn; lang = (np.where(ns, X, Y) + 4000 + r * 29).astype(np.int64); reihe = (q // 13.5).astype(np.int64); br = np.where(wand, 44, 58); vers = np.where(reihe % 2 == 1, 22, 0); blk = ((lang + vers) // br).astype(np.int64); fu = (lang + vers) % br
    hb = N.hash2(blk, (r * 5 + reihe + sued * 90 + ost * 170 + west * 250).astype(np.int64), 31); wet = fb(150, 32, 4); ko = N.hash2(X // 2, Y // 2, 33) - .5; fein = fb(22, 34, 2)
    licht = np.select([nord, west, sued], [.55, .95, 1.55], 2.75); t = licht + (hb - .5) * .8 + (wet - .5) * 2.4 + ko * .45 + (fein - .5) * .7
    tw = np.select([sued, ost, west], [3.35 + q / 22, 4.5, 2.0], .2) + (hb - .5) * .9 + (wet - .5) * 1.2 + ko * .5; t = np.where(wand, tw, t)
    t = np.where(~wand & (q < stirn + 2.5), licht - 1.5, t); t = np.where(~wand & (q > T - 13) & (r < STUFEN) & ost, t + 1.5, t); t = np.where(~wand & (q > T - 7) & (r < STUFEN) & sued, t + .9, t); t = np.where(~wand & (q > T - 5) & (r < STUFEN) & (nord | west), t + 1.5, t)     # Lichtkante, Schatten am Fuß der nächsten Stufe
    t = np.where((fu < 1.5) | (wand & sued & (np.abs(q - 13.5) < .8)), t + 1.3, t); t = np.where(q < 1.4, 5.2, t); t = np.where(np.abs(np.abs(u) - np.abs(v)) < 1.4, t - .8, t); lo = (hb < .035) & ~wand & (fu > 3); t = np.where(lo, t + 1.5, t)
    a = G[np.clip(np.rint(t), 0, 6).astype(np.int64)].copy(); ecke = np.abs(np.abs(u) - np.abs(v)) < 14
    mo = (fb(48, 35, 3) + np.clip((h - d) / h - .5, 0, 1) * .20 > .69) & (N.hash2(X // 2, Y // 3, 36) < .85); a[mo] = DF.MOOS[np.clip(np.rint(t[mo] - .1), 0, 4).astype(np.int64)]
    for k in (1, 4, 7, 10):                                                       # Reliefbänder auf den Südstirnen
        y = int(round(H - k * T)) - 19; ha = int(h - k * T); DB.fries(a, y, W // 2 - ha + 16, W // 2 + ha - 16, G, 300 + k)
    for k in range(2, STUFEN, 2):                                                 # Falkenflügel und Sonnen in der Mitte der Zwischenstufen
        y = int(round(H - k * T)) - 14
        for x in range(W // 2 - int(h - k * T) + 70, W // 2 + int(h - k * T) - 60, 190):
            z = a[y - 9:y + 10, x - 34:x + 35]; yy, xx = np.mgrid[-9:10, -34:35]; z[(np.abs(yy + np.abs(xx) * .18) < 3.4) & (np.abs(xx) > 8) & (np.abs(xx) < 33)] = G[4]; z[(np.abs(yy + np.abs(xx) * .18) < 1) & (np.abs(xx) > 8) & (np.abs(xx) < 33)] = G[0]; z[np.hypot(xx, yy) < 7] = G[5]; z[np.hypot(xx, yy) < 5.4] = (238, 178, 62); z[np.hypot(xx + 1.5, yy + 1.5) < 2] = (255, 232, 150)
    for s in (-1, 1):                                                             # Treppen im Westen und Osten, danach im Norden, mit Wangen
        m = (np.abs(v) < 46) & (u * s > 74); st = (np.floor(np.abs(u)) % 13).astype(np.int64); q2 = np.where(st < 4, 2.7 if s < 0 else 4.4, .5 if s < 0 else 2.6) + ko * .6 + (wet - .5) * 1.5; a[m] = G[np.clip(np.rint(q2), 0, 6).astype(np.int64)][m]; w = m & (np.abs(v) > 34); a[w] = G[np.clip(np.rint(licht - .6 + ko * .6 + (v > 0) * .8), 0, 6).astype(np.int64)][w]; a[m & ((np.abs(np.abs(v) - 34) < 1) | (np.abs(np.abs(v) - 45) < 1))] = G[5]; a[m & (v > 46 - 3) & (v < 45)] = G[4]
        sh = (v >= 46) & (v < 56) & (u * s > 74); a[sh] = (a[sh] * .72).astype(np.uint8)
    m = (np.abs(u) < 46) & (v < -74); st = (np.floor(np.abs(v)) % 13).astype(np.int64); q2 = np.where(st < 3, 2.4, .5) + ko * .6 + (wet - .5) * 1.5; a[m] = G[np.clip(np.rint(q2), 0, 6).astype(np.int64)][m]; w = m & (np.abs(u) > 34); a[w] = G[np.clip(np.rint(1.0 + ko * .6 + (u > 0) * 1.0), 0, 6).astype(np.int64)][w]; a[m & ((np.abs(np.abs(u) - 34) < 1) | (np.abs(np.abs(u) - 45) < 1))] = G[5]; sh = (u >= 46) & (u < 58) & (v < -74); a[sh] = (a[sh] * .74).astype(np.uint8)
    im = Image.fromarray(a); d_ = ImageDraw.Draw(im); g = lambda i: tuple(int(c) for c in G[i]); rnd = N.rnd(77)
    for k in range(STUFEN):                                                       # abgebrochene Ecken und Schutt
        for _ in range(3):
            ha = h - k * T; s = rnd.random(); e = int(rnd.integers(0, 4)); x, y = [(W / 2 - ha + 2 * ha * s, H / 2 - ha + 3), (W / 2 + ha - 5, H / 2 - ha + 2 * ha * s), (W / 2 - ha + 2 * ha * s, H / 2 + ha - 5), (W / 2 - ha + 5, H / 2 - ha + 2 * ha * s)][e]
            for _ in range(5): p, q_, r_ = x + rnd.integers(-22, 22), y + rnd.integers(-6, 12), 2 + int(rnd.integers(0, 6)); d_.polygon([(p + r_ + 2, q_ + 3), (p + 3, q_ + r_ + 3), (p - r_ + 3, q_ + 3)], fill=g(5)); d_.polygon([(p - r_, q_), (p, q_ - r_), (p + r_, q_), (p, q_ + r_)], fill=g(1), outline=g(5))
    # Tempelhaus an der Spitze: Dachplatte, Front mit Säulen, dunkle Mündung
    rx0, rx1 = RUTSCHE[0] * TP - x0, RUTSCHE[1] * TP - x0; ym = RUTSCHE[2] * TP - y0; cx = (rx0 + rx1) / 2; l, r2, o = rx0 - 74, rx1 + 74, ym - 214
    d_.polygon([(r2, o + 10), (r2 + 46, o + 34), (r2 + 46, ym + 30), (r2, ym + 6)], fill=g(4)); d_.rectangle([l - 8, o - 6, r2 + 8, ym - 86], fill=g(1), outline=INK)
    for i, e in enumerate((0, 12, 24)): d_.rectangle([l + e, o + 2 + e * .7, r2 - e, ym - 94 - e * .7], fill=g((0, 2, 1)[i]), outline=g(4))
    d_.ellipse([cx - 34, o + 24, cx + 34, o + 84], fill=g(3), outline=INK); d_.ellipse([cx - 29, o + 25, cx + 29, o + 78], fill=(240, 186, 66), outline=(150, 96, 30)); d_.ellipse([cx - 20, o + 32, cx + 14, o + 62], fill=(255, 222, 122)); [d_.line([(cx + 31 * math.cos(w), o + 52 + 27 * math.sin(w)), (cx + 46 * math.cos(w), o + 52 + 40 * math.sin(w))], fill=(232, 176, 60), width=4) for w in np.arange(0, 6.28, .5236)]
    d_.rectangle([l - 2, ym - 86, r2 + 2, ym + 8], fill=g(2), outline=INK); d_.rectangle([l - 8, ym - 90, r2 + 8, ym - 74], fill=g(0), outline=INK); aa = np.asarray(im).copy(); DB.fries(aa, int(ym) - 71, int(l) + 2, int(r2) - 1, G, 401); im = Image.fromarray(aa); d_ = ImageDraw.Draw(im)
    d_.rectangle([rx0 - 4, ym - 58, rx1 + 4, ym + 30], fill=(26, 18, 16), outline=INK); d_.rectangle([rx0 + 6, ym - 20, rx1 - 6, ym + 30], fill=(18, 44, 56)); d_.rectangle([rx0 - 16, ym - 60, rx1 + 16, ym - 50], fill=g(0), outline=INK)
    for x in (l + 14, l + 44, r2 - 58, r2 - 28): d_.rectangle([x, ym - 56, x + 14, ym + 4], fill=g(1), outline=INK); d_.line([(x + 2, ym - 54), (x + 2, ym + 2)], fill=g(0), width=2); d_.rectangle([x + 10, ym - 54, x + 13, ym + 2], fill=g(3)); d_.rectangle([x - 4, ym - 60, x + 18, ym - 52], fill=(214, 92, 60), outline=INK); d_.rectangle([x - 3, ym - 4, x + 17, ym + 6], fill=g(0), outline=INK)
    a = np.asarray(im).copy()
    ya_ = int(ym) + 20; ye = H; xr0, xr1 = int(rx0), int(rx1); wd = 24; m = np.zeros((H, W), bool); m[ya_:ye, xr0 - 4:xr1 + 4] = True                                                     # Rinne: Wangen aus Stein, dazwischen schnelles Wasser
    sh = np.zeros((H, W), bool); sh[ya_:ye, xr1 + 4:xr1 + 30] = True; a[sh] = (a[sh] * .58).astype(np.uint8); a[m] = _rinne(X[m] + x0, Y[m] + y0, x0 + xr0, x0 + xr1)
    a[0, :] = a[-1, :] = INK; a[:, 0] = a[:, -1] = INK
    return x0, y0, a


def _rinne(X, Y, xl, xr):
    """Farben der Rutsche je Weltpixel: Wange, Rand, Wasser"""
    s = np.minimum(X - (xl - 4), xr + 3 - X); links = X < (xl + xr) / 2; ko = N.hash2(X // 2, Y // 2, 41) - .5; blk = Y // 40 + links * 500; fall = np.clip((Y - RUTSCHE[2] * TP) / ((RUTSCHE[3] - RUTSCHE[2]) * TP), 0, 1)
    t = np.where(links, .7, 1.6) + (N.hash2(blk, 1, 42) - .5) * 1.0 + ko * .5 + (Y % 40 < 2) * 2; c = G[np.clip(np.rint(t), 0, 6).astype(np.int64)]; c[(s < 1.5)] = INK; c[(s >= 1.5) & (s < 4)] = G[0]; c[(s >= 20) & (s < 22)] = G[5]; c[(s >= 17) & (s < 20)] = G[3]
    w = s >= 22; x, y, q = X[w], Y[w], s[w] - 22; str_ = N.value(x, y * .09, 9, 43) * .6 + N.value(x + 300, y * .05, 21, 44) * .4; welle = N.value(x * .5, y, 26, 45)
    z = 4.6 - fall[w] * 1.3 - (str_ - .5) * 5.2 - (welle - .5) * 1.6; z = np.where(q < 9 + 6 * N.value(x, y, 14, 46), z - 2.4, z); st = (y - RUTSCHE[2] * TP + np.abs(x - (xl + xr) / 2) * .30 + (N.value(x, y, 60, 48) - .5) * 26) % 74; z = np.where(st < 5 + 7 * N.value(x, x * 0, 24, 47), z - 2.0, z); z = np.where((st > 52), z + .8, z); z = np.where(fall[w] > .93, z - 2.5, z)
    k = WASSER[np.clip(np.rint(z), 0, 6).astype(np.int64)]; k[(links[w]) & (q < 5)] = WASSER[5]; c[w] = k; return c


def pyramide(base, top, fe, ort):
    x0, y0, a = _pyramide(); H, W = a.shape[:2]; px, py = x0 - fe.x0, y0 - fe.y0; m = np.zeros((fe.h, fe.w), bool); d = np.zeros((fe.h, fe.w), bool)          # Schatten der Stufen auf dem Boden im Osten
    for k in range(0, 90, 6):
        q = m[max(0, py + k // 2 + 10):max(0, py + H + k // 2 - 20), max(0, px + 40):max(0, px + W + k)]; q[:] = True
    d[max(0, py):max(0, py + H), max(0, px):max(0, px + W)] = True; KH.schatten_anwenden(base, m & ~d); KW._rand(base, Image.fromarray(a).convert("RGBA"), px, py)
    for x, y, art, r, s in PFLANZEN: DG.pflanze(base, top, *fe.px(x, y), art, r, s, "base")
    f = lambda x, y: (fe.px(x, y))
    for x, y in ((330.6, 160.4), (330.6, 167.0)): _waechter(base, *f(x, y), 1)                                                      # Tempelwächter links und rechts der Tür im Westen
    for x, y in ((334.5, 170.6), (341.5, 170.6), (367.0, 170.6), (374.0, 170.6)): _waechter(base, *f(x, y), 0); fe.leuchte(x, y - 1.2, "feuer", "orange", 2.4)
    _portal_west(base, top, fe)
    for y in (149.0, 156.5, 164.0, 171.0):
        for x in (RUTSCHE[0] - .5, RUTSCHE[1] + .5): fe.leuchte(x, y, "laterne", "tuerkis", 2.4)
    fe.leuchte(354.35, 143.4, "feuer", "gelb", 5.0)
    for k in range(0, STUFEN, 2):
        e = 24.5 - k * 1.9
        for s in (-1, 1): fe.leuchte(354.35 + s * e, 147 + e, "laterne", "orange", 2.6); fe.leuchte(354.35 + s * e, 147 - e, "laterne", "orange", 2.0)


PFLANZEN = [(331.5, 125.0, "krone", 34, 1), (333.8, 128.4, "farn", 14, 2), (376.6, 124.6, "palme", 34, 3), (374.6, 127.6, "busch", 18, 1), (331.3, 144.0, "palme", 36, 2), (330.8, 151.6, "banane", 20, 4), (376.4, 165.6, "krone.blau", 32, 5), (377.0, 158.8, "palme", 30, 6), (375.0, 141.0, "farn", 14, 1), (332.2, 170.2, "banane", 24, 1),
            (338.8, 134.4, "busch", 18, 3), (369.0, 132.8, "krone.hell", 24, 4), (341.4, 162.6, "palme", 28, 5), (366.8, 160.2, "farn", 13, 3), (346.0, 128.6, "farn", 13, 4), (371.4, 151.0, "bluete", 16, 2), (337.0, 152.4, "bluete", 16, 1), (345.6, 137.8, "farn", 12, 6), (363.8, 168.0, "busch", 15, 2), (347.8, 168.4, "farn", 14, 7), (360.6, 125.0, "krone", 26, 3), (377.4, 170.4, "banane", 22, 5)]


@functools.lru_cache(4)
def _waechter_bild(seite):
    """sitzender Wächter mit Tierkopf auf Sockel, 44 x 64"""
    im = Image.new("RGBA", (56, 76), (0, 0, 0, 0)); d = ImageDraw.Draw(im); S = [tuple(int(v) for v in q) for q in G]; D = [(74, 66, 70), (48, 42, 48), (30, 26, 32)]; au = (240, 186, 66)
    d.polygon([(44, 66), (56, 71), (56, 76), (14, 76), (12, 72)], fill=(10, 8, 10, 90)); d.rectangle([8, 58, 44, 73], fill=S[2], outline=INK); d.rectangle([8, 58, 44, 62], fill=S[0], outline=INK); [d.line([(q, 65), (q, 70)], fill=S[4]) for q in range(12, 43, 5)]
    d.polygon([(14, 58), (13, 40), (18, 30), (34, 30), (39, 40), (38, 58)], fill=D[1], outline=INK); d.polygon([(16, 56), (15, 41), (20, 32), (24, 32), (22, 56)], fill=D[0]); d.rectangle([17, 52, 24, 58], fill=D[0], outline=INK); d.rectangle([28, 52, 35, 58], fill=D[2], outline=INK)
    d.polygon([(17, 36), (35, 36), (32, 43), (20, 43)], fill=au, outline=(140, 88, 26)); [d.line([(q, 37), (q, 42)], fill=(60, 110, 160)) for q in (21, 26, 31)]
    d.polygon([(18, 30), (17, 16), (20, 4), (24, 13), (28, 13), (32, 4), (35, 16), (34, 30)], fill=D[1], outline=INK); d.polygon([(22, 20), (30, 20), (28, 30), (24, 30)], fill=D[0], outline=D[2]); d.line([(20, 7), (20, 14)], fill=au); d.line([(32, 7), (32, 14)], fill=au); d.point([(22, 19), (30, 19)], fill=(255, 226, 90)); d.point([(21, 19), (31, 19)], fill=(255, 226, 90)); d.rectangle([25, 29, 27, 30], fill=INK)
    return im


def _waechter(base, x, y, seite): KW._rand(base, _waechter_bild(seite), int(x) - 26, int(y) - 72)


def _portal_west(base, top, fe):
    """Eingang im Westen (Tür 330/163): zwei Pylone, dazwischen der Gang ins Dunkel, Flachdach mit Fries. Steht ganz im Umriss, die Tür selbst bleibt frei"""
    x, y = fe.px(330.0, 163.5); d = ImageDraw.Draw(base); g = lambda i: tuple(int(c) for c in G[i])
    d.rectangle([x, y - 34, x + 60, y + 34], fill=(24, 17, 15), outline=INK); d.polygon([(x, y - 20), (x + 26, y - 17), (x + 26, y + 17), (x, y + 20)], fill=(86, 50, 30)); d.polygon([(x + 26, y - 12), (x + 48, y - 9), (x + 48, y + 9), (x + 26, y + 12)], fill=(214, 124, 46)); d.polygon([(x + 48, y - 5), (x + 58, y - 3), (x + 58, y + 3), (x + 48, y + 5)], fill=(255, 206, 110))
    d.rectangle([x + 40, y - 34, x + 58, y + 36], fill=g(4)); d.rectangle([x + 46, y - 40, x + 152, y + 40], fill=g(1), outline=INK); d.rectangle([x + 52, y - 34, x + 146, y + 34], fill=g(0), outline=g(4)); d.rectangle([x + 46, y - 40, x + 50, y + 40], fill=g(0), outline=INK)          # Dach über dem Gang
    d.polygon([(x + 99, y - 6), (x + 140, y - 24), (x + 142, y - 12), (x + 99, y + 4), (x + 57, y - 12), (x + 58, y - 24)], fill=g(3), outline=g(5)); [d.line([(x + 99 + q * 12 * k, y - 4), (x + 99 + (q * 12 + 8) * k, y - 16 - q * 2)], fill=g(1)) for q in range(1, 4) for k in (-1, 1)]; d.ellipse([x + 85, y - 14, x + 113, y + 14], fill=(238, 178, 62), outline=(140, 88, 26)); d.ellipse([x + 90, y - 11, x + 104, y + 2], fill=(255, 228, 140))
    for s in (-1, 1):
        o = y - 118 if s < 0 else y + 26; d.rectangle([x + 10, o + 8, x + 146, o + 66], fill=g(4)); d.rectangle([x + 2, o - 2, x + 138, o + 56], fill=g(1), outline=INK); d.rectangle([x + 10, o + 6, x + 130, o + 36], fill=g(0), outline=g(4)); d.rectangle([x + 2, o + 40, x + 138, o + 92 - (30 if s < 0 else 0)], fill=g(2), outline=INK); d.rectangle([x, o + 38, x + 140, o + 44], fill=g(0), outline=INK)
        [d.rectangle([x + q, o + 48, x + q + 9, o + 88 - (30 if s < 0 else 0)], fill=g(1), outline=g(4)) for q in range(10, 126, 23)]
        for q in (24, 58, 92): d.ellipse([x + q, o + 12, x + q + 20, o + 30], fill=(214, 92, 60) if q == 58 else g(2), outline=g(4))
    dt = ImageDraw.Draw(top)
    for i in range(6): dt.polygon([(x - 26 + i * 10, y - 26), (x - 16 + i * 10, y - 26), (x - 16 + i * 10, y + 26), (x - 26 + i * 10, y + 26)], fill=(206, 84, 54) if i % 2 == 0 else (250, 232, 188), outline=(90, 40, 26))           # Sonnensegel über der Tür
    dt.line([(x - 26, y - 26), (x - 26, y + 26)], fill=INK, width=2)


# ---------------------------------------------------------------- See
def _schaum(X, Y, d, s):
    """Gischt: d = 0 (dicht) … 1 (Rand) -> Farben, da"""
    q = N.fbm(X, Y, 17, s, 3); m = q > .28 + d * .5; t = np.where(q > .42 + d * .5, 0, 1) + (N.hash2(X // 2, Y // 2, s + 1) < .25); return WASSER[np.clip(t, 0, 3).astype(np.int64)], m


def see(base, top, fe):
    if not fe.sieht(336, 168, 374, 196): return
    xm, yf = (RUTSCHE[0] + RUTSCHE[1]) / 2, 171.5; x0, y0 = fe.px(338, 171); x1, y1 = fe.px(371, 192); ax, ay, bx, by = max(0, x0), max(0, y0), min(fe.w, x1), min(fe.h, y1)
    if bx > ax and by > ay:
        Y, X = np.mgrid[ay + fe.y0:by + fe.y0, ax + fe.x0:bx + fe.x0]; nass = fe.klasse[ay:by, ax:bx] == F.WASSER; a = np.array(base.crop((ax, ay, bx, by))); k = lambda fx, fy: ((X / TP - fx), (Y / TP - fy))
        dx, dy = k(xm, yf); di = np.hypot(dx * .8, np.maximum(0, dy - 2.2) * .78); unten = (dy > .22) & ~((np.abs(dx) < 3.8) & (dy < 2.9))
        blau = nass & (dy > .06) & (a[..., 2].astype(int) > a[..., 0].astype(int) + 40); a[blau, :3] = (a[blau, :3] * .58 + np.array([40, 168, 200]) * .42).astype(np.uint8)                          # helles Türkis wie in der Vorlage
        for r0, brei in ((7.6, .55), (10.2, .4), (13.0, .28)):                    # Ringwellen
            w = np.abs(np.hypot(dx * .86, dy) - r0 - N.value(X, Y, 40, 51) * .8) < brei * .28; w &= nass & (N.fbm(X, Y, 30, 52) > .44); a[w, :3] = WASSER[3]
        c, m = _schaum(X, Y, np.clip(di / 6.6 - .12, 0, 1.2), 53); m &= nass & unten & (di < 7.2); a[m, :3] = c[m]
        z = fe.flaeche((RUTSCHE[0] - .13, 171.4, RUTSCHE[1] + .13, RUTSCHE[3]))[ay:by, ax:bx]; q = _rinne(X[z], Y[z], int(RUTSCHE[0] * TP), int(RUTSCHE[1] * TP)) if z.any() else None
        if z.any(): a[z, :3] = q
        m2 = (np.abs(dx) < 3.6 + (N.value(X, Y, 15, 54) - .5) * 1.6) & (dy > 2.75 + (N.value(X, Y, 11, 55) - .5) * .5) & (dy < 3.7 + (N.value(X, Y, 13, 56) - .5) * 1.4) & nass; a[m2, :3] = WASSER[(N.hash2(X // 3, Y // 3, 57) < .2).astype(int)][m2]; base.paste(Image.fromarray(a), (ax, ay))
    for x, y, r, s in ((341.6, 184.6, 22, 1), (343.6, 187.0, 18, 2), (367.8, 184.2, 22, 3), (366.0, 187.2, 20, 4), (341.4, 179.6, 16, 5), (369.0, 178.6, 18, 6), (357.4, 190.0, 18, 7), (348.6, 189.4, 16, 8)):
        if fe.klasse[tuple(np.clip(fe.px(x, y)[::-1], 0, (fe.h - 1, fe.w - 1)))] == F.WASSER or not fe.drin(x, y, 0): DG.pflanze(base, top, *fe.px(x, y), "seerose", r, s, "base", False)
    for x, y, r, s in ((339.6, 177.0, 26, 1), (339.9, 181.8, 24, 2), (342.0, 173.4, 26, 3), (368.6, 173.6, 26, 4), (370.8, 180.6, 24, 5), (370.4, 176.4, 26, 6), (345.0, 190.4, 22, 7), (364.6, 189.6, 24, 8), (352.2, 192.4, 20, 9), (361.0, 191.8, 22, 1)): DG.pflanze(base, top, *fe.px(x, y), "schilf", r, s, "base", False)
    for x, y, s in ((345.4, 174.0, 1), (363.6, 174.0, -1)): _krokodil(base, *fe.px(x, y), s)
    fe.leuchte(xm, 175.5, "laterne", "tuerkis", 6.0); fe.leuchte(342.5, 186, "laterne", "gruen", 3.5); fe.leuchte(366.5, 186, "laterne", "gruen", 3.5)


def _krokodil(base, x, y, s):
    """Steinkrokodil am Ufer, speit Wasser zur Rutsche hin (s = 1 nach rechts)"""
    im = Image.new("RGBA", (120, 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im); S = [tuple(int(v) for v in q) for q in DF.STEIN]; q = lambda P: [(60 + (a - 60) * s, b) for a, b in P]
    d.polygon(q([(10, 38), (40, 24), (92, 28), (112, 34), (112, 44), (70, 52), (24, 50)]), fill=(12, 50, 70, 110)); d.polygon(q([(4, 26), (16, 18), (40, 14), (56, 16), (64, 22), (100, 25), (104, 30), (62, 34), (50, 40), (16, 38)]), fill=S[2], outline=INK); d.polygon(q([(16, 20), (40, 16), (56, 18), (64, 24), (30, 27)]), fill=S[0])
    for i in range(8): d.polygon(q([(12 + i * 6, 20), (15 + i * 6, 13), (18 + i * 6, 19)]), fill=S[1], outline=S[4])
    d.polygon(q([(62, 33), (100, 31), (98, 38), (60, 40)]), fill=S[3], outline=INK); [d.polygon(q([(66 + i * 5, 30), (68 + i * 5, 34), (70 + i * 5, 30)]), fill=(246, 240, 220)) for i in range(7)]; a, b = 60 + (58 - 60) * s, 19; d.ellipse([a - 3, b - 3, a + 3, b + 3], fill=(246, 196, 66), outline=INK); d.line([(a, b - 2), (a, b + 2)], fill=INK)
    im2 = np.array(im); m = (im2[..., 3] == 255) & (N.fbm(*np.meshgrid(np.arange(120), np.arange(60)), 14, 71) > .58); im2[m, :3] = DF.MOOS[1]; im = Image.fromarray(im2); d = ImageDraw.Draw(im); d.line(q([(102, 32), (112, 36), (118, 46)]), fill=(216, 246, 250), width=4); d.line(q([(102, 31), (113, 35), (119, 45)]), fill=(255, 255, 255), width=2)
    KW._rand(base, im, int(x) - 60, int(y) - 34)


# ---------------------------------------------------------------- Wasserfall am Tempelpfad
@functools.lru_cache(1)
def _fallfeld():
    """Lauf des Bachs auf seinem letzten Stück in Feldern: Mittellinie von oben nach unten"""
    return [(264.4, 134.6), (264.2, 137.4), (263.4, 139.6), (262.2, 141.6), (260.8, 143.4), (259.6, 145.2)]


def wasserfall(base, top, fe):
    """Bach des Tempelpfads: kleine Schnellen im Lauf, am Ende vier Felsstufen mit Fallwasser und ein Becken voll Gischt"""
    if not fe.sieht(252, 92, 268, 148): return
    x0, y0 = fe.px(253, 92); x1, y1 = fe.px(267, 148); ax, ay, bx, by = max(0, x0), max(0, y0), min(fe.w, x1), min(fe.h, y1)
    if bx <= ax or by <= ay: return
    Y, X = np.mgrid[ay + fe.y0:by + fe.y0, ax + fe.x0:bx + fe.x0]; nass = (fe.klasse[ay:by, ax:bx] == F.WASSER) & ~DG._haus_px(fe.x0 + ax, fe.y0 + ay, bx - ax, by - ay) & (Y / TP > 102.4); ganz = np.array(base.crop((ax, ay, bx, by))); wo = np.nonzero(nass); X, Y, a = X[wo], Y[wo], ganz[wo]; nass = np.ones(len(X), bool);          # ab hier nur die nassen Pixel, 1-D
    if not len(X): return
    P = np.array(_fallfeld()) * TP; best = np.full(X.shape, 1e9); lauf = np.zeros(X.shape); weg = 0.0
    for p, q in zip(P, P[1:]):
        v = q - p; L = float(np.hypot(*v)); t = np.clip(((X - p[0]) * v[0] + (Y - p[1]) * v[1]) / L / L, 0, 1); d = np.hypot(X - p[0] - v[0] * t, Y - p[1] - v[1] * t); m = d < best; best[m] = d[m]; lauf[m] = (weg + t * L)[m]; weg += L
    s = lauf - 34 + (N.value(X, Y, 16, 82) - .5) * 16; fall = nass & (s > 0) & (Y / TP > 134.6); T = 58; r = np.floor(s / T); q = s - r * T; quer = N.value(X + Y * .3, Y * .16, 8, 83)
    t = np.where(q < 30, 1.2 + (quer - .5) * 4 + q / 30, np.where(q < 40, .2 + (N.hash2(X // 2, Y // 2, 84) < .3) * 1.4, 4.0 + (N.fbm(X, Y, 20, 85) - .5) * 4)); a[fall, :3] = WASSER[np.clip(np.rint(t), 0, 6).astype(np.int64)][fall]
    kan = fall & (q < 3); a[kan, :3] = DF.STEIN[2]; k2 = fall & (q >= 3) & (q < 6); a[k2, :3] = WASSER[0]
    un = nass & (lauf > weg - 70); c, m = _schaum(X, Y, np.clip((weg - lauf) / 90, 0, 1), 86); m &= un; a[m, :3] = c[m]
    ob = nass & ~fall; st = (N.fbm(X * 1.0, Y * .16, 8, 87, 2) > .66) & ob; a[st, :3] = WASSER[3]                                   # Strömung
    for i, (sx, sy) in enumerate(((256.4, 104.6), (255.0, 108.2), (256.1, 111.4), (254.9, 113.8), (257.0, 116.6), (258.0, 119.4), (259.8, 121.8), (260.4, 124.4))):              # Steine im Lauf mit Kehrwasser
        dx, dy = X - sx * TP, Y - sy * TP; r = 9 + i * 5 % 7; q = np.hypot(dx, dy * 1.3) + (N.value(X, Y, 9, 90 + i) - .5) * 5; m = nass & (q < r + 5) & (q >= r); a[m, :3] = WASSER[1]; m = nass & (dy > 0) & (dy < 34) & (np.abs(np.abs(dx) - r * .8 - dy * .16) < 1.8) & (N.hash2(X // 3, Y // 5, 91) < .8); a[m, :3] = WASSER[1]; m = nass & (q < r); a[m, :3] = DF.STEIN[np.clip(np.rint(2.4 + (dx + dy) / r * 1.3), 0, 5).astype(np.int64)][m]; m &= (N.fbm(X, Y, 10, 92) > .56); a[m, :3] = DF.MOOS[1]
    ganz[wo] = a; base.paste(Image.fromarray(ganz), (ax, ay))
    for x, y, art, r_, s_ in ((257.6, 143.9, "farn", 14, 2), (262.6, 145.8, "farn", 15, 3), (265.6, 139.6, "banane", 20, 2), (258.2, 101.8, "schilf", 22, 1), (265.6, 101.4, "schilf", 22, 2), (257.0, 96.4, "schilf", 20, 3)): DG.pflanze(base, top, *fe.px(x, y), art, r_, s_, "base")
    for x, y, r_, s_ in ((259.4, 95.6, 20, 1), (264.4, 98.6, 20, 4), (260.0, 100.6, 16, 6)): DG.pflanze(base, top, *fe.px(x, y), "seerose", r_, s_, "base", False)
    d = ImageDraw.Draw(top); rnd = N.rnd(5)
    for _ in range(46): x, y = fe.px(260.0 + rnd.random() * 3.2 - 1.6, 144.4 + rnd.random() * 2.4 - 1.2); d.rectangle([x, y, x + int(rnd.integers(0, 2)), y + 1], fill=(240, 252, 255, 210))
    for x, y, f in ((262.6, 141.0, "gruen"), (260.4, 144.2, "gelb"), (264.0, 137.6, "gruen")): fe.leuchte(x, y, "laterne", f, 3.4)
