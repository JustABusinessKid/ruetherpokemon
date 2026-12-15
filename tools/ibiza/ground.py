"""Boden eines Fensters der Ibiza-Welt malen (Weltpixel px0, py0, Breite, Hoehe) -> RGB-Array. Nur Palettenfarben, keine Mischtoene."""
import numpy as np
from scipy import ndimage as ndi
import frame as F, scene as S, noise as N, pal as P

ORGANIC = {S.SOIL, S.LAWN, S.DIRT, S.SAND, S.DUNE, S.EARTH, S.FOREST, S.FARM, S.SEA, S.POND, S.SALT, S.BED, S.SCRUB, S.PINE}


def classes(px0, py0, w, h):
    """Bodenklasse je Weltpixel, weich aus dem 4-px/m-Raster hochgezogen (organische Raender leicht verrauscht)."""
    G = S.ground()
    k = S.GP / F.PPM
    m = 6
    gx0, gy0 = int(np.floor(px0 * k)) - m, int(np.floor(py0 * k)) - m
    gx1, gy1 = int(np.ceil((px0 + w) * k)) + m, int(np.ceil((py0 + h) * k)) + m
    ix = np.clip(np.arange(gx0, gx1), 0, S.GW - 1); iy = np.clip(np.arange(gy0, gy1), 0, S.GH - 1)
    sub = G[np.ix_(iy, ix)]
    X, Y = np.meshgrid(np.arange(px0, px0 + w), np.arange(py0, py0 + h))
    cx, cy = (X + 0.5) * k - 0.5 - gx0, (Y + 0.5) * k - 0.5 - gy0
    jit = (N.fbm(X, Y, 26, 91) - 0.5) * 0.5
    best = np.full((h, w), -9.0, np.float32); out = np.zeros((h, w), np.uint8)
    for c in np.unique(sub):
        mk = ndi.gaussian_filter((sub == c).astype(np.float32), 0.9)
        s = ndi.map_coordinates(mk, [cy, cx], order=1, mode="nearest")
        if c in ORGANIC: s = s + jit * (1 if c % 2 else -1) * 0.5
        upd = s > best
        best[upd] = s[upd]; out[upd] = c
    return out, X, Y


def _put(rgb, mask, col):
    rgb[mask] = col


def paint(px0, py0, w, h):
    """-> (rgb uint8 [h,w,3], cls uint8 [h,w])"""
    M = 2
    cls, X, Y = classes(px0 - M, py0 - M, w + 2 * M, h + 2 * M)
    H, W = cls.shape
    rgb = np.zeros((H, W, 3), np.uint8)
    h1 = N.hash2(X, Y, 1); h2 = N.hash2(X, Y, 2)
    v1 = N.fbm(X, Y, 40, 11); v2 = N.value(X, Y, 14, 12); v3 = N.fbm(X, Y, 120, 13)

    # ---- Rasen
    m = cls == S.LAWN
    if m.any():
        _put(rgb, m, P.G2)
        _put(rgb, m & (v3 > 0.60), P.G1)
        blade = N.hash2(X, Y // 2, 3) < 0.06
        _put(rgb, m & blade, P.G3)
        _put(rgb, m & (N.hash2(X, Y // 2, 4) < 0.035), P.G0)
        fl = N.hash2(X // 2, Y // 2, 5)
        _put(rgb, m & (fl > 0.9965) & (v3 > 0.45), P.PAPER)
        _put(rgb, m & (fl < 0.0018) & (v3 > 0.5), P.YELLOW)
    # ---- Pflaster: Platten 10 px, reihenweise versetzt
    m = cls == S.PAVE
    if m.any():
        row = Y // 10; xo = X + (row % 2) * 5
        col = xo // 10
        tint = N.hash2(col, row, 21)
        _put(rgb, m, P.P1)
        _put(rgb, m & (tint > 0.72), P.P0)
        _put(rgb, m & (tint < 0.14), P.P2)
        _put(rgb, m & ((Y % 10 == 0) | (xo % 10 == 0)), P.P2)
        _put(rgb, m & (h1 < 0.012), P.P3)
    # ---- Naturboden im Resort (Kies, Erde)
    m = cls == S.SOIL
    if m.any():
        _put(rgb, m, P.S1)
        _put(rgb, m & (v3 > 0.64), P.S0)
        _put(rgb, m & (h1 < 0.035), P.S2)
        _put(rgb, m & (h2 < 0.006), P.S3)
        _put(rgb, m & (h2 > 0.99), P.P0)
    # ---- Terrakotta: Fliesen 8 px
    m = cls == S.TERRA
    if m.any():
        tint = N.hash2(X // 8, Y // 8, 31)
        _put(rgb, m, P.T1)
        _put(rgb, m & (tint > 0.7), P.T0)
        _put(rgb, m & (tint < 0.12), P.T2)
        _put(rgb, m & ((Y % 8 == 0) | (X % 8 == 0)), P.T2)
    # ---- Asphalt
    m = cls == S.ASPH
    if m.any():
        _put(rgb, m, P.A1)
        _put(rgb, m & (h1 < 0.06), P.A2)
        _put(rgb, m & (h2 < 0.01), P.A3)
        _put(rgb, m & (h2 > 0.992), P.A0)
    # ---- Erdpiste
    m = cls == S.DIRT
    if m.any():
        _put(rgb, m, P.D1)
        _put(rgb, m & (v3 > 0.6), P.D0)
        _put(rgb, m & (h1 < 0.035), P.D2)
        _put(rgb, m & (h2 < 0.008), P.D3)
    # ---- Strand: Rippel, nasser Saum
    m = cls == S.SAND
    if m.any():
        sd = S.sample(S.shore_dist(), X, Y)
        rip = ((Y + (v2 * 14).astype(np.int64)) % 13 == 0) & (N.hash2(X // 5, Y, 41) < 0.55)
        _put(rgb, m, P.Y1)
        _put(rgb, m & (v3 > 0.6), P.Y0)
        _put(rgb, m & rip, P.Y2)
        _put(rgb, m & (h1 < 0.02), P.Y3)
        _put(rgb, m & (h2 > 0.994), P.Y0)
        wet = sd + (v2 - 0.5) * 2.2
        _put(rgb, m & (wet < 5.5), P.Y2)
        _put(rgb, m & (wet < 5.5) & (h1 < 0.08), P.Y3)
        _put(rgb, m & (wet < 2.6), P.Y3)
        _put(rgb, m & (wet < 2.6) & (h1 < 0.12), P.Y4)
    # ---- Duene
    m = cls == S.DUNE
    if m.any():
        _put(rgb, m, P.N1)
        _put(rgb, m & (v3 > 0.6), P.Y2)
        _put(rgb, m & (h1 < 0.03), P.N3)
        tuft = N.hash2(X // 3, Y // 4, 51) < 0.03
        _put(rgb, m & tuft & (v3 > 0.4), P.OL1)
    # ---- Buschland
    m = cls == S.EARTH
    if m.any():
        _put(rgb, m, P.E1)
        _put(rgb, m & (v3 > 0.62), P.N2)
        _put(rgb, m & (h1 < 0.04), P.E2)
        _put(rgb, m & (h2 < 0.01), P.E3)
        tuft = N.hash2(X // 3, Y // 3, 52) < 0.05
        _put(rgb, m & tuft, P.OL2)
    # ---- Waldboden
    m = cls == S.FOREST
    if m.any():
        _put(rgb, m, P.F1)
        _put(rgb, m & (v3 > 0.62), P.E1)
        _put(rgb, m & (h1 < 0.05), P.F2)
        _put(rgb, m & (h2 < 0.012), P.F3)
    # ---- Pflanzbeet: dunkle Erde mit Bodendeckern
    m = cls == S.BED
    if m.any():
        d1, d2, ox, oy, idv = N.cells(X, Y, 11, 301)
        _put(rgb, m, (122, 96, 62))
        _put(rgb, m & (h1 < 0.08), (98, 76, 48))
        leaf = (d1 < 4.2) & (idv < 0.62)
        _put(rgb, m & leaf, P.V2)
        _put(rgb, m & leaf & (ox + oy < -1.5), P.V1)
        _put(rgb, m & leaf & (ox + oy > 2.5), P.V3)
        _put(rgb, m & (d1 < 1.5) & (idv > 0.9), P.PINK)
        _put(rgb, m & (d1 < 1.5) & (idv > 0.82) & (idv <= 0.9), P.PAPER)
    # ---- Macchia und Pinienwald: Kronenteppich aus runden Buckeln, Licht von links oben
    for c_, size, cols in ((S.SCRUB, 15, (P.V1, P.V2, P.V3, P.V4, P.OL1, P.OL2)), (S.PINE, 40, (P.PN0, P.PN1, P.PN2, P.PN3, P.PN0, P.PN1))):
        m = cls == c_
        if not m.any(): continue
        d1, d2, ox, oy, idv = N.cells(X, Y, size, 310 + c_)
        e1, e2, qx, qy, idw = N.cells(X, Y, max(6, size // 3), 320 + c_)
        hi, mid, lo, deep, ahi, amid = cols
        Rr = size * (0.50 + 0.16 * idv)
        inside = d1 < Rr
        alt = idv > 0.70
        _put(rgb, m, deep)                                   # Zwischenraeume: tiefer Schatten
        _put(rgb, m & inside, mid)
        _put(rgb, m & inside & alt, amid)
        lit = (ox + oy) < -Rr * 0.30
        _put(rgb, m & inside & lit, hi)
        _put(rgb, m & inside & lit & alt, ahi)
        _put(rgb, m & inside & ((ox + oy) > Rr * 0.45), lo)
        # Blattbueschel in klein
        _put(rgb, m & inside & (e1 < size / 7) & ((qx + qy) < 0) & ~lit, hi if not None else mid)
        _put(rgb, m & inside & (e1 < size / 7) & ((qx + qy) > 1.5), lo)
        _put(rgb, m & inside & (d1 > Rr - 1.3), deep)
    m = cls == S.FARM
    if m.any():
        _put(rgb, m, P.E1)
        _put(rgb, m & ((Y + X // 3) % 9 < 2), P.E2)
        _put(rgb, m & (h1 < 0.03), P.E3)
    # ---- Holzdeck: Bohlen quer 6 px
    m = cls == S.DECK
    if m.any():
        _put(rgb, m, P.W1)
        _put(rgb, m & (N.hash2(X // 40 + (Y // 6) * 7, Y // 6, 61) > 0.6), P.W0)
        _put(rgb, m & (Y % 6 == 0), P.W2)
        _put(rgb, m & ((X + (Y // 6) * 13) % 40 == 0), P.W2)
    # ---- Meer: Tiefenbaender nach Uferabstand, Seegraswiesen
    m = cls == S.SEA
    if m.any():
        d = S.sample(S.sea_dist(), X, Y) + (v1 - 0.5) * 7 + (v2 - 0.5) * 1.5
        _put(rgb, m, P.M5)
        _put(rgb, m & (d < 62), P.M4)
        _put(rgb, m & (d < 40), P.M3)
        _put(rgb, m & (d < 20), P.M2)
        _put(rgb, m & (d < 7), P.M1)
        _put(rgb, m & (d < 1.6), P.M0)
        # gerasterte Uebergaenge
        chk = (X + Y) % 2 == 0
        for lim, colr in ((62, P.M4), (40, P.M3), (20, P.M2), (7, P.M1)):
            _put(rgb, m & (d >= lim) & (d < lim + 2.2) & chk, colr)
        pos = (N.fbm(X, Y, 150, 71) > 0.57) & (d > 30)
        _put(rgb, m & pos, P.MP)
        _put(rgb, m & pos & (N.fbm(X, Y, 150, 71) < 0.585) & chk, P.M4)
        gl = (N.hash2(X // 7, Y // 3, 72) < 0.022) & (Y % 3 == 0) & (d > 3)
        _put(rgb, m & gl & ~pos, P.M1)
        _put(rgb, m & gl & ~pos & (d < 20), P.M0)
    # ---- Salzsee (gruen) und Salzpfanne (weiss)
    m = cls == S.POND
    if m.any():
        e = S.sample(S.pond_edge(), X, Y) + (v2 - 0.5) * 1.5
        _put(rgb, m, P.L2)
        big = N.fbm(X, Y, 420, 85, 2)
        _put(rgb, m & (big > 0.58), P.L1)
        _put(rgb, m & (big < 0.40), P.L3)
        _put(rgb, m & (np.abs(big - 0.58) < 0.006) & ((X + Y) % 2 == 0), P.L2)
        st = (N.hash2(X // 9, Y // 2, 81) < 0.03) & (Y % 2 == 0)
        _put(rgb, m & st, P.L1)
        _put(rgb, m & (e < 2.4), P.L1)
        _put(rgb, m & (e < 1.1), P.Z1)
        _put(rgb, m & (e < 1.1) & (h1 < 0.3), P.Z0)
    m = cls == S.SALT
    if m.any():
        e = S.sample(S.pond_edge(), X, Y)
        # Risse: Zellraender eines verzerrten Gitters
        qx = X + (N.value(X, Y, 18, 83) * 22).astype(np.int64); qy = Y + (N.value(X, Y, 18, 84) * 22).astype(np.int64)
        crack = (qx % 26 == 0) | (qy % 22 == 0)
        _put(rgb, m, P.Z1)
        _put(rgb, m & (v1 > 0.55), P.Z0)
        _put(rgb, m & (v3 < 0.38), P.Z3)
        _put(rgb, m & (v3 < 0.30), P.L1)
        _put(rgb, m & crack, P.Z2)
        _put(rgb, m & (e < 1.5), P.Z2)

    # ---- Kanten zwischen Klassen
    def edge(a, b):
        """Pixel der Klasse a, die an Klasse(n) b grenzen."""
        mb = np.isin(cls, b)
        nb = np.zeros_like(mb)
        nb[1:, :] |= mb[:-1, :]; nb[:-1, :] |= mb[1:, :]; nb[:, 1:] |= mb[:, :-1]; nb[:, :-1] |= mb[:, 1:]
        return (cls == a) & nb
    hard = (S.PAVE, S.TERRA, S.ASPH, S.DECK)
    soft = (S.SOIL, S.DIRT, S.SAND, S.DUNE, S.EARTH, S.FOREST, S.FARM)
    for c_ in (S.SCRUB, S.PINE):
        _put(rgb, edge(c_, hard + soft + (S.LAWN,)), P.V4 if c_ == S.SCRUB else P.PN3)
    _put(rgb, edge(S.BED, hard + soft + (S.LAWN,)), (72, 56, 36))
    _put(rgb, edge(S.LAWN, hard + soft), P.G4)
    _put(rgb, edge(S.PAVE, soft + (S.LAWN,)), P.P3)
    _put(rgb, edge(S.TERRA, soft + (S.LAWN, S.PAVE)), P.T3)
    _put(rgb, edge(S.DECK, soft + (S.LAWN, S.PAVE, S.SEA, S.SAND)), P.W3)
    # Asphalt: heller Bordstein nach aussen, dunkle Kante innen
    ea = edge(S.ASPH, soft + (S.LAWN, S.PAVE, S.TERRA))
    _put(rgb, ea, P.A3)
    for c in soft + (S.LAWN, S.PAVE):
        _put(rgb, edge(c, (S.ASPH,)), P.WH2)
    _put(rgb, edge(S.SOIL, (S.SAND, S.DUNE, S.EARTH)), P.S3)
    return rgb[M:-M, M:-M], cls[M:-M, M:-M]
