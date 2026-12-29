"""Dschungelabenteuer der Parkkarte: Felslandschaft und Wegbeläge (gehört zu v_dschungel.py, Maler „dschungel“).
Die 161 Kulissenbauten mit der gemessenen Dachart „stein“ sind in der Vorlage Felsblöcke. Hier wird aus jedem ein Felsmassiv an derselben Stelle: ein
kantiges Vieleck mit Steilwand nach Süden, oft mit einer zweiten Stufe, dazwischen dunkle Klüfte. Alles ist ein Füller für k_boden, gezeichnet wird also
im Schritt „boden“; Bäume, Häuser und Schienen liegen darüber. Alles hängt nur an Weltpixeln.

    SAMEN()                  [(x, y, art, nr)] in Weltpixeln: Kerne der Felsen (Haus „stein“), der übrigen Häuser und der Lücken im Wald
    fels(i)                  Bild eines Felsens (Farben, Maske, Höhe) mit seiner Lage, gemerkt
    landschaft(x0, y0, w, h) Farben und Höhen der Felsen im Ausschnitt (Weltpixel)
    schlucht_px(x0, y0, w, h) bool: Graben unter den Schienen (Inka-Bahn unter 14 m Höhe, Familienbahn ganz), dort steht kein Fels
    f_fels, f_lehm, f_platten Füller für k_boden: Felsland, Lehmweg mit Trittsteinen, Tempelplatten"""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import karte as K, flaechen as F, haeuser as HS, k_bahn as KA, k_boden as KB
from k_grund import _l

N, TP = KB.N, 32
FELS = np.array(_l("CDC3AC", "AFA48D", "938873", "786E5E", "5F574D", "47413C", "322E2D", "221F20"), np.uint8)
WAND = np.array(_l("B0A287", "8F826C", "726858", "594F45", "433B35", "2F2A28", "1F1C1D"), np.uint8)
MOOS = np.array(_l("A3B65E", "829A48", "647E3B", "4A6431", "354A28"), np.uint8)
ERDE = np.array(_l("A98458", "8C6A46", "705338", "56402D", "403026", "2E2421", "221C1C"), np.uint8)
LEHM = np.array(_l("F0D09A", "E3BB7E", "D3A667", "BC8E53", "9E7443", "7C5A36", "5C4329"), np.uint8)
STEIN = np.array(_l("DCD2B8", "C4B99C", "A99E84", "8B816B", "6A6152", "4B443B"), np.uint8)
INK = (24, 20, 22)


def _z(*a): return float(N.hash2(np.int64(a[0]), np.int64(a[1] if len(a) > 1 else 0), 9000 + (a[2] if len(a) > 2 else 0)))


# ---------------------------------------------------------------- Lage der Felsen
@functools.lru_cache(None)
def _frei_feld():
    """H x W bool: Hof und Grün des Bereichs"""
    return np.isin(F.feldklasse(), (F.HOF, F.GRUEN)) & (F.bereich_feld() == F.BEREICHE.index("dschungel"))


@functools.lru_cache(None)
def SAMEN():
    out = []; frei = _frei_feld(); b = HS.besitz()
    for h in HS.laden():
        x, y = h["mitte"]
        if h["zone"] == "dschungel" or (222 < x < 458 and 45 < y < 242): out.append((x * TP, y * TP, "fels" if h["zone"] == "dschungel" and h["dach"] == "stein" else "haus", h["nr"]))
    netz = [(x, y) for x, y, *_ in out]
    for gy in range(44, 244, 6):
        for gx in range(220, 460, 6):
            x, y = gx + _z(gx, gy, 1) * 5, gy + _z(gx, gy, 2) * 5; ix, iy = int(x), int(y)
            if not frei[iy, ix] or b[iy, ix] < 0: continue
            if all(math.hypot(x * TP - p, y * TP - q) > 5.4 * TP for p, q in netz): netz.append((x * TP, y * TP)); out.append((x * TP, y * TP, "wald", 1000 + len(out)))
    return out


def _schneide(P, nx, ny, d):
    """Vieleck auf die Halbebene nx x + ny y <= d zuschneiden"""
    out = []
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; va, vb = nx * a[0] + ny * a[1] - d, nx * b[0] + ny * b[1] - d
        if va <= 0: out.append(a)
        if (va <= 0) != (vb <= 0): t = va / (va - vb); out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


@functools.lru_cache(None)
def vieleck(i):
    """Grundriss des Felsens i: Voronoi-Zelle seines Kerns, jede Kante ein Stück nach innen und leicht verdreht (daher die keilförmigen Klüfte)"""
    S = SAMEN(); x, y, art, nr = S[i]; R = (7.6 if art == "fels" else 5.2) * TP; n = 7 + i % 3; w0 = _z(i, 3) * 6.28
    P = [(x + R * (.8 + .25 * _z(i, k, 4)) * math.cos(w0 + 2 * math.pi * k / n), y + R * (.8 + .25 * _z(i, k, 4)) * math.sin(w0 + 2 * math.pi * k / n)) for k in range(n)]
    for j, (u, v, art2, _) in enumerate(S):
        L = math.hypot(u - x, v - y)
        if j == i or L > 2.4 * R or L < 1: continue
        w = math.atan2(v - y, u - x) + (_z(min(i, j), max(i, j), 5) - .5) * .30; a = min(i, j); b = max(i, j); inset = 1 + 11 * _z(i, j, 6) ** 1.6 + (3 if art2 == "haus" else 0)
        nx, ny = math.cos(w), math.sin(w); mx, my = (x + u) / 2, (y + v) / 2; P = _schneide(P, nx, ny, nx * mx + ny * my - inset)
        if len(P) < 3: return []
    if _z(i, 7) < .45 and len(P) >= 5:                                            # eine Ecke abgebrochen
        k = int(_z(i, 8) * len(P)); a, p, b = P[k - 1], P[k], P[(k + 1) % len(P)]; t = .25 + .3 * _z(i, 9); P = P[:k] + [(p[0] + (a[0] - p[0]) * t, p[1] + (a[1] - p[1]) * t), (p[0] + (b[0] - p[0]) * (.6 - t / 2), p[1] + (b[1] - p[1]) * (.6 - t / 2))] + P[k + 1:]
    return P


# ---------------------------------------------------------------- Schlucht unter den Schienen
@functools.lru_cache(None)
def _graben():
    """[(x, y, x2, y2, halbe Breite)] in Weltpixeln"""
    out = []
    for b, grenze, breit in (("bahn-inka", 14.0, 50), ("bahn-familie", 99.0, 44)):
        P = KA.punkte(b)[::3]
        for p, q in zip(P, np.roll(P, -1, 0)):
            if p[2] < grenze: out.append((float(p[0]), float(p[1]), float(q[0]), float(q[1]), breit * (1 if p[2] < grenze - 3 else (grenze - p[2]) / 3)))
    return out


def schlucht_px(x0, y0, w, h):
    im = Image.new("1", (w, h), 0); d = ImageDraw.Draw(im)
    for ax, ay, bx, by, r in _graben():
        if max(ax, bx) + r < x0 or min(ax, bx) - r > x0 + w or max(ay, by) + r < y0 or min(ay, by) - r > y0 + h or r < 6: continue
        L = math.hypot(bx - ax, by - ay) or 1; nx, ny = -(by - ay) / L * r, (bx - ax) / L * r; f = lambda x, y: (math.floor(x - x0 + .5), math.floor(y - y0 + .5))
        d.polygon([f(ax + nx, ay + ny), f(bx + nx, by + ny), f(bx - nx, by - ny), f(ax - nx, ay - ny)], fill=1); d.ellipse([*f(ax - r, ay - r), *f(ax + r, ay + r)], fill=1)
    return np.asarray(im).copy()


# ---------------------------------------------------------------- ein Fels
def _laeufe(m):
    """je Pixel: Zeilen bis zur Unterkante seines senkrechten Laufs"""
    h = m.shape[0]; z = np.arange(h)[:, None]; unter = np.minimum.accumulate(np.where(m, h, z)[::-1], axis=0)[::-1]; return np.where(m, unter - z, 0)


def _maske(P, x0, y0, w, h):
    im = Image.new("1", (w, h), 0); ImageDraw.Draw(im).polygon([(math.floor(x - x0 + .5), math.floor(y - y0 + .5)) for x, y in P], fill=1); return np.asarray(im).copy()


def wand(X, Y, Z, H, neig, s):
    """Steilwand: Z = Höhe über dem Fuß, neig = Steigung der Unterkante (links hell, rechts dunkel) -> Farben"""
    u = X + (N.value(X, Y, 23, s + 1) * 14).astype(np.int64); zelle = N.hash2(u // 19, (Z + (N.hash2(u // 19, 0, s + 2) * 30).astype(np.int64)) // 27, s + 3)
    t = 2.0 + np.clip(neig, -1, 1) * 1.1 + (zelle - .5) * 1.7 + (N.hash2(X // 2, Y // 3, s + 4) - .5) * .9 + 1.1 * (1 - Z / np.maximum(H, 1)) ** 2
    t += (u % 19 == 0) * 1.4 - (u % 19 == 1) * .7                                  # senkrechte Spalten mit Lichtkante
    band = (Z + (N.value(X, X * 0, 40, s + 5) * 12).astype(np.int64)) % 27; t += (band == 0) * 1.2 - (band == 1) * .6
    t = np.where(Z > H - 3, 5.2, t); c = WAND[np.clip(np.rint(t), 0, 6).astype(np.int64)]
    m = (Z > H * .45) & (N.fbm(X, Y * .4, 17, s + 6, 2) > .60); c[m] = MOOS[np.clip(np.rint(t[m]), 0, 4).astype(np.int64)]
    return c


def ranken(a, m, H, s, dichte=.35):
    """hängende Ranken an der Wandmaske m (Zeilen von oben): in das Farbfeld a"""
    oben = m & ~np.roll(m, 1, 0); ys, xs = np.nonzero(oben)
    for y, x in zip(ys.tolist(), xs.tolist()):
        if x % 5 or _z(x, y, s) > dichte: continue
        L = int(H * (.25 + .7 * _z(x, y, s + 1)))
        for k in range(L):
            q = x + int(round(math.sin((k + y) / 5) * 1.4))
            for dx, c in ((0, 2 + (k % 4 == 0)), (1, 3), (-1 if k % 6 < 3 else 2, 1 if k % 3 == 0 else 3)):
                if y + k < m.shape[0] and 0 <= q + dx < m.shape[1] and m[y + k, q + dx]: a[y + k, q + dx] = MOOS[c]


def _decke(a, m, X, Y, s, hell=0.0):
    """Oberseite eines Felsens: flache Bruchflächen, Risse, Moos, helle Kanten"""
    if not m.any(): return
    x, y = X[m], Y[m]; rnd = N.rnd(s * 77 + 5); cx, cy = x.mean(), y.mean(); n = int(4 + rnd.integers(0, 3)); L = []
    for k in range(n): w = 6.283 * (k + rnd.random() * .8) / n; g = .5 + rnd.random(); L.append(((x - cx) * math.cos(w) * g + (y - cy) * math.sin(w) * g + rnd.random() * 60, -(math.cos(w) + math.sin(w)) * .7 * g))
    v = np.stack([q[0] for q in L]); i = v.argmax(0); t = 2.6 - np.array([q[1] for q in L])[i] * .75 - hell; v.partition(n - 2, axis=0); kante = (v[-1] - v[-2]) < 1.6; kante2 = (v[-1] - v[-2] >= 1.6) & (v[-1] - v[-2] < 4.5)
    f = N.fbm(x, y, 60, s % 7 + 21, 3); t = t + (f - .5) * 1.6 + (N.hash2(x // 2, y // 2, 31) - .5) * .8 + (N.hash2(x, y, 32) < .05) * .8
    d1, d2, _, _, idv = N.cells(x, y, 104, 33); riss = ((d2 - d1) < 1.8) & (idv > .25) & (N.value(x, y, 40, 34) > .35); t += (idv - .5) * .9
    c = FELS[np.clip(np.rint(t), 0, 7).astype(np.int64)]; c[kante2] = FELS[np.clip(np.rint(t[kante2] - 1), 0, 7).astype(np.int64)]; c[kante | riss] = FELS[np.clip(np.rint(t[kante | riss] + 2.2), 4, 7).astype(np.int64)]
    mo = N.fbm(x, y, 74, 35, 4) + (N.hash2(x // 3, y // 3, 36) - .5) * .13; g = mo > .575; c[g] = MOOS[np.clip(np.rint(t[g] - .6 + (N.hash2(x[g] // 2, y[g] // 3, 37) - .5) * 1.5), 0, 4).astype(np.int64)]
    a[m] = c


def _brocken(a, m, x0, y0, s, n):
    """lose helle Blöcke auf der Decke"""
    rnd = N.rnd(s * 13 + 3); ys, xs = np.nonzero(ndi.binary_erosion(m, iterations=16)) if m.any() else ((), ())
    if not len(ys): return
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    for _ in range(n):
        k = int(rnd.integers(0, len(ys))); cx, cy = int(xs[k]), int(ys[k]); r = 6 + rnd.random() ** 2 * 22; w0 = rnd.random() * 6.28; e = 4 + int(rnd.integers(0, 3)); P = [(cx + r * (.75 + .35 * rnd.random()) * math.cos(w0 + 6.283 * q / e), cy + r * .8 * (.75 + .35 * rnd.random()) * math.sin(w0 + 6.283 * q / e)) for q in range(e)]
        h = int(3 + r * .35); d.polygon([(x + h + 2, y + h // 2 + 2) for x, y in P], fill=tuple(FELS[6])); d.polygon([(x, y + h) for x, y in P], fill=tuple(FELS[4]), outline=INK); d.polygon(P, fill=tuple(FELS[1]), outline=tuple(FELS[5]))
        q = int(rnd.integers(0, e)); d.polygon([P[q], P[(q + 1) % e], (cx, cy)], fill=tuple(FELS[0])); d.polygon([P[(q + 2) % e], P[(q + 3) % e], (cx, cy)], fill=tuple(FELS[2]))
    b = np.asarray(im); g = m & (b != a).any(2); a[g] = b[g]


@functools.lru_cache(700)
def fels(i):
    """-> None oder (x0, y0, Farben h x w x 3, Maske, Höhe int16). Höhe: Decke = Höhe des Felsens, Wand = Höhe über dem Fuß"""
    P = vieleck(i); S = SAMEN()[i]
    if len(P) < 3 or S[2] == "haus": return None
    x0, y0 = math.floor(min(p[0] for p in P)) - 2, math.floor(min(p[1] for p in P)) - 2; w, h = math.ceil(max(p[0] for p in P)) + 3 - x0, math.ceil(max(p[1] for p in P)) + 3 - y0
    m = _maske(P, x0, y0, w, h); R = 14; sp = F.sperre_px(x0 - R, y0 - R, w + 2 * R, h + 2 * R) | (F.bereich_px(x0 - R, y0 - R, w + 2 * R, h + 2 * R) != F.BEREICHE.index("dschungel"))
    if sp.any(): m &= ndi.distance_transform_edt(~sp)[R:-R, R:-R] > 6 + 6 * N.value(*np.meshgrid(np.arange(x0, x0 + w), np.arange(y0, y0 + h)), 24, 41)
    m &= ~schlucht_px(x0, y0, w, h)
    if m.sum() < 900: return None
    lab, n = ndi.label(m); gr = np.bincount(lab.ravel()); gr[0] = 0; m = gr[lab] > 700
    if not m.any(): return None
    Y, X = np.mgrid[y0:y0 + h, x0:x0 + w]; a = np.zeros((h, w, 3), np.uint8); Z = np.zeros((h, w), np.int16); s = i * 7 + 11; boden = 0
    H = int((22 + 26 * _z(i, 10)) if S[2] == "wald" else (30 + 46 * _z(i, 10))); m1 = m
    for stufe in range(2 if S[2] == "fels" else 1):
        db = _laeufe(m1); H = min(H, max(12, int(np.percentile(db[m1], 96) * .42))); wa = m1 & (db <= H); de = m1 & ~wa
        if not de.any(): break
        unten = np.where(m1, Y - y0 + db, 0).max(0).astype(np.float32); gl = ndi.uniform_filter1d(unten, 15); ne = np.gradient(gl)
        _decke(a, de, X, Y, s + stufe * 31, .5 * stufe); a[wa] = wand(X[wa], Y[wa], db[wa], H, np.broadcast_to(ne, (h, w))[wa] * 1.0, s + stufe * 5); ranken(a, wa, H, 50 + stufe)
        Z[de] = boden + H; Z[wa] = boden + db[wa]
        rand = m1 & ~ndi.binary_erosion(m1, border_value=0); innen = ndi.binary_erosion(m1, iterations=2, border_value=0); hl = de & ~innen & ~rand                      # Lichtkante links und oben, Tusche außen
        dx = np.roll(m1, 3, 1) & np.roll(m1, 3, 0); a[hl & ~dx] = FELS[0]; a[hl & dx] = FELS[4]
        kante = de & np.roll(wa, -1, 0); a[kante] = FELS[1]; a[de & np.roll(kante, -1, 0)] = FELS[0]; a[rand] = INK; fuss = wa & (db <= 3); a[fuss & (N.hash2(X // 3, Y // 2, 42) < .6)] = MOOS[3]
        if stufe == 0: _brocken(a, ndi.binary_erosion(de, iterations=3), x0, y0, s, 1 + i % 4)
        if de.sum() < 26000 or _z(i, 11) < .3: break
        ys, xs = np.nonzero(de); cx, cy = xs.mean() + x0 + (_z(i, 12) - .5) * 50, ys.mean() + y0 - 8 + (_z(i, 13) - .5) * 30; f = .52 + .16 * _z(i, 14); w0 = (_z(i, 15) - .5) * .5
        Q = [((p - cx) * f, (q - cy) * f) for p, q in P]; Q = [(cx + p * math.cos(w0) - q * math.sin(w0), cy + p * math.sin(w0) + q * math.cos(w0)) for p, q in Q]
        m2 = _maske(Q, x0, y0, w, h) & ndi.binary_erosion(de, iterations=12)
        if m2.sum() < 6000: break
        boden += H; sh = np.zeros((h, w), bool); H = int(18 + 26 * _z(i, 16))
        for k in range(1, H // 2 + 1): sh[k // 2:, k:] |= m2[:h - k // 2, :w - k]
        sh &= de & ~m2; a[sh] = (a[sh] * .62 + np.array([10, 10, 14])).astype(np.uint8); m1 = m2
    return x0, y0, a, m, Z


@functools.lru_cache(None)
def _kisten():
    out = []
    for i in range(len(SAMEN())):
        P = vieleck(i)
        if len(P) >= 3 and SAMEN()[i][2] != "haus": out.append((min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P), i))
    return sorted(out, key=lambda k: (k[3], k[4]))


_zuletzt = {}


def landschaft(x0, y0, w, h):
    """-> (Farben, Maske, Höhe, Schatten) der Felsen im Ausschnitt"""
    if (x0, y0, w, h) in _zuletzt: return _zuletzt[x0, y0, w, h]
    M = 64; W, H = w + M, h + M; ax, ay = x0 - M, y0 - M                          # links und oben Platz für Schatten von nebenan
    a = np.zeros((H, W, 3), np.uint8); da = np.zeros((H, W), bool); Z = np.zeros((H, W), np.int16)
    for k in _kisten():
        if k[2] < ax or k[0] > ax + W or k[3] < ay or k[1] > ay + H: continue
        f = fels(k[4])
        if f is None: continue
        fx, fy, fa, fm, fz = f; hh, ww = fm.shape; u0, v0, u1, v1 = max(0, fx - ax), max(0, fy - ay), min(W, fx - ax + ww), min(H, fy - ay + hh)
        if u1 <= u0 or v1 <= v0: continue
        q = (slice(v0 - fy + ay, v1 - fy + ay), slice(u0 - fx + ax, u1 - fx + ax)); m = fm[q]; a[v0:v1, u0:u1][m] = fa[q][m]; Z[v0:v1, u0:u1][m] = fz[q][m]; da[v0:v1, u0:u1] |= m
    sh = np.zeros((H, W), bool); Zf = np.where(da, Z, 0)
    for t in range(2, 62, 2): sh[t // 2:, t:] |= (Zf[:H - t // 2, :W - t] - Zf[t // 2:, t:]) >= 1.5 * t + 3
    _zuletzt.clear(); out = _zuletzt[x0, y0, w, h] = (a[M:, M:], da[M:, M:], Z[M:, M:], sh[M:, M:]); return out


# ---------------------------------------------------------------- Füller
def _kiesel(X, Y, g, s):
    """je Zelle g x g ein Stein, ganz in der Zelle: Versatz zur Steinmitte und Zufallswert der Zelle (viel billiger als N.cells)"""
    cx, cy = X // g, Y // g; dx = X - (cx + .28 + .44 * N.hash2(cx, cy, s)) * g; dy = Y - (cy + .28 + .44 * N.hash2(cx, cy, s + 7)) * g; return np.hypot(dx, dy), dx, dy, N.hash2(cx, cy, s + 13)


def f_fels(X, Y, s, k):
    x0, y0 = int(X.min()), int(Y.min()); w, h = int(X.max()) - x0 + 1, int(Y.max()) - y0 + 1; a, da, Z, sh = landschaft(x0, y0, w, h); xi, yi = X - x0, Y - y0
    c = a[yi, xi]; fe = da[yi, xi]; b = ~fe
    if b.any():                                                                   # Waldboden und Klüfte zwischen den Felsen: am Weg helle Erde, dahinter dunkel
        x, y, r = X[b], Y[b], k.rand[b]; v = N.fbm(x, y, 46, 61); gr = schlucht_px(x0, y0, w, h)[yi[b], xi[b]]
        t = 1.0 + np.clip((r - 6) / 13, 0, 3.4) + (v - .5) * 2.6 + (N.hash2(x // 2, y // 2, 62) - .5) * .9; t = np.where(gr, 1.6 + (v - .5) * 2 + (N.hash2(x // 2, y // 2, 62) - .5) * 1.3, t)
        q = ERDE[np.clip(np.rint(t), 0, 6).astype(np.int64)]; h1 = N.hash2(x // 3, y // 2, 63); q[h1 < .035] = MOOS[3]; q[(h1 > .035) & (h1 < .05)] = LEHM[4]; q[h1 > .985] = FELS[3]
        mo = (N.fbm(x, y, 38, 64) > .60) & ~gr; q[mo] = MOOS[np.clip(np.rint(t[mo] - .2), 1, 4).astype(np.int64)]; c[b] = q
        d1, ox, oy, idv = _kiesel(x, y, 26, 65); st = (d1 < 2 + idv * 6) & (idv > (.45 if gr.any() else .7)) & (gr | (idv > .7)); z = c[b]; z[st] = STEIN[np.where(ox + oy < -1.5, 1, np.where(ox + oy > 2, 4, 3))[st]]; c[b] = z
    fuss = np.zeros(da.shape, bool)
    for t in range(1, 6): fuss[t:] |= da[:-t] if t < da.shape[0] else False
    z = b & fuss[yi, xi]; c[z] = (c[z] * .55).astype(np.uint8)
    z = sh[yi, xi]; c[z] = (c[z].astype(np.float32) * .58 + np.array([12, 12, 18], np.float32)).astype(np.uint8)
    return c


def f_lehm(X, Y, s, k):
    """Weg: festgetretener Lehm, in der Mitte heller, am Rand dunkel und bewachsen, stellenweise flache Trittsteine"""
    r = k.rand; v = N.fbm(X, Y, 88, 71); f = N.fbm(X, Y, 19, 72, 2)
    t = 1.7 + (v - .5) * 2.0 + (f - .5) * 1.5 + np.clip((20 - r) / 11, 0, 1.7) + (N.hash2(X // 2, Y // 2, 73) - .5) * .7
    c = LEHM[np.clip(np.rint(t), 0, 6).astype(np.int64)]
    zone = N.fbm(X, Y, 210, 75, 2); w = np.nonzero((zone > .515) & (r > 14))[0]; st = np.zeros(len(X), bool)                   # Trittsteine in Gruppen
    if len(w):
        x, y = X[w], Y[w]; d1, d2, ox, oy, idv = N.cells(x, y, 40, 74); q = (idv > .18) & ((d2 - d1) > 4.5 + 5 * N.hash2((x - ox).astype(np.int64) // 9, (y - oy).astype(np.int64) // 9, 76)); rim = q & ((d2 - d1) < 11); ti = 1.3 + idv * 1.8 + (N.hash2(x // 2, y // 2, 77) - .5) * .8; z = c[w]
        z[q] = STEIN[np.clip(np.rint(ti), 0, 5).astype(np.int64)][q]; z[rim & (ox + oy < -4)] = STEIN[0]; z[rim & (ox + oy > 5)] = STEIN[4]; z[~q & (idv > .18) & (N.hash2(x // 3, y // 3, 78) < .16)] = MOOS[2]; c[w] = z; st[w] = q
    e1, px, py, ide = _kiesel(X, Y, 21, 79); ki = (e1 < 1.2 + ide * 2.6) & (ide > .72) & ~st; c[ki] = STEIN[2]; c[ki & (px + py > .8)] = LEHM[6]; c[ki & (px + py < -1.4)] = STEIN[0]                                       # Kiesel
    g = (r < 3 + 9 * N.value(X, Y, 26, 80)) & (N.hash2(X // 2, Y // 3, 81) < .62); c[g] = MOOS[np.clip((N.hash2(X, Y // 2, 82) * 4).astype(np.int64) + (r < 3), 0, 4)][g]                                                      # Gras vom Rand herein
    la = (N.hash2(X // 4, Y // 3, 83) < .006) & (N.hash2(X, Y, 84) < .8); c[la] = np.array([(98, 128, 48), (150, 120, 44), (122, 82, 40)], np.uint8)[(N.hash2(X // 4, Y // 3, 85) * 3).astype(np.int64)][la]                     # Laub
    return c


def f_platten(X, Y, s, k):
    """Tempelplatz: große Quader im Verband, Risse, Moos in den Fugen; die Mitte (Sonnenstein) malt v_dschungel"""
    r_ = Y // 44; u = X + (r_ % 2) * 37 + (N.hash2(r_, 0, 91) * 20).astype(np.int64); sp = u // 74; idv = N.hash2(sp, r_, 92); halb = idv > .62; ux = u % 74; uy = Y % 44; fuge = (ux < 2) | (uy < 2) | (halb & (np.abs(ux - 37) < 1)); li = ((ux == 2) | (uy == 2)) & ~fuge
    t = 1.2 + N.hash2(sp * 2 + (halb & (ux > 37)), r_, 93) * 1.5 + (N.fbm(X, Y, 90, 94) - .5) * 2.2 + (N.hash2(X // 2, Y // 2, 95) - .5) * .7; warm = np.array(_l("EBDDB6", "D8C79C", "C2AF85", "A8956E", "877658", "5F5342"), np.uint8)
    c = warm[np.clip(np.rint(t), 0, 4).astype(np.int64)]; c[li] = warm[np.clip(np.rint(t - 1), 0, 4).astype(np.int64)][li]; c[fuge] = warm[5]; m = fuge & (N.fbm(X, Y, 44, 96) > .5); c[m] = MOOS[3]
    d1, d2, *_ , i2 = N.cells(X, Y, 120, 97); ri = ((d2 - d1) < 1.5) & (i2 > .55); c[ri] = warm[5]; g = (k.rand < 4 + 14 * N.value(X, Y, 30, 98)) & (N.hash2(X // 2, Y // 2, 99) < .7); c[g] = MOOS[np.clip((N.hash2(X, Y, 100) * 4).astype(np.int64), 0, 3)][g]
    mo = (N.fbm(X, Y, 60, 101) > .66) & (N.hash2(X // 2, Y // 2, 102) < .5); c[mo] = MOOS[1]
    dx, dy = X - PLATZ[0] * TP, Y - PLATZ[1] * TP; R = np.hypot(dx, dy); z = R < 236
    if z.any(): c[z] = _sonnenstein(dx[z], dy[z], R[z], X[z], Y[z], c[z])
    return c


PLATZ = (315.6, 179.7)     # Mitte des Tempelplatzes


def _sonnenstein(dx, dy, R, X, Y, c):
    """Kalenderstein in der Platzmitte, flach: Strahlenkranz, zwei Ringe mit Zeichen, Sonnengesicht"""
    L = np.array(_l("F6E6B8", "E4CC94", "C8AC74", "A08654", "74603C", "4E4028"), np.uint8); ro = N.fbm(X, Y, 34, 103) - .5; ko = N.hash2(X // 2, Y // 2, 104) - .5; w = (np.arctan2(dy, dx) / 6.2832 + 1.0) % 1.0; rot, blau, gold = np.array((190, 84, 56), np.uint8), np.array((64, 128, 138), np.uint8), np.array((232, 178, 66), np.uint8)
    t = 1.2 + ro * 2.4 + ko * .5; out = L[np.clip(np.rint(t), 0, 4).astype(np.int64)]; a = R < 236; st = np.abs((w * 16) % 1 - .5) * 2; strahl = (R > 176) & (R < 176 + 58 * (1 - st)); c = c.copy(); li = strahl & (((w * 16) % 1) < .5); c[strahl] = L[np.clip(np.rint(t[strahl] + .9), 0, 5).astype(np.int64)]; c[li] = L[np.clip(np.rint(t[li] - .4), 0, 5).astype(np.int64)]; ra = (R > 176) & (np.abs(R - 176 - 58 * (1 - st)) < 2); c[ra] = L[5]
    m = R <= 178; c[m] = out[m]
    for r in (176, 142, 138, 104, 100, 62, 58): c[np.abs(R - r) < 1.6] = L[5]; c[(R < r - 1.6) & (R > r - 3.6)] = L[0]
    def zeichen(n, r0, r1, s):                                                    # Ring aus n Feldern mit einfachen Reliefs
        k = np.floor(w * n).astype(np.int64); u = (w * n) % 1; v = (R - r0) / (r1 - r0); da = (R > r0) & (R < r1); art = (N.hash2(k, k * 0 + s, 105) * 6).astype(np.int64); fu = da & ((u < .035) | (u > .965)); c[fu] = L[4]; x, y = (u - .5) * 2, (v - .5) * 2; q = np.hypot(x, y)
        g = da & (np.select([art == 0, art == 1, art == 2, art == 3, art == 4], [(q < .62) & (q > .34), (np.abs(x) < .5) & (np.abs(np.abs(y) - .34) < .16), np.abs(y - np.abs(x) * .9 + .2) < .17, (np.abs(x) + np.abs(y) < .62) & (np.abs(x) + np.abs(y) > .28), (np.abs(np.sin(x * 6)) * .5 - y * .8 < .12) & (np.abs(y) < .55) & (np.abs(x) < .7)], (q < .22) | ((q > .5) & (q < .66) & (y < 0)))); c[g] = L[4]; c[da & ~fu & (art == 0) & (q < .3)] = gold
        fe = da & ~fu & ~g & (k % 4 == s % 4); c[fe] = (c[fe] * .62 + (rot if s % 2 else blau) * .38).astype(np.uint8)
    zeichen(20, 145, 174, 1); zeichen(28, 107, 136, 2)
    for i in range(8):
        a = i * math.pi / 4; u, v = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a); p = (u > 60) & (u < 98) & (np.abs(v) < (98 - u) * (.42 if i % 2 else .7)); c[p] = np.where((v[p] < 0)[:, None], gold, (gold * .74).astype(np.uint8)); c[p & (np.abs(np.abs(v) - (98 - u) * (.42 if i % 2 else .7)) < 2)] = L[5]
    g = R < 58; c[g] = np.where((dx + dy < -14)[g][:, None], np.array((250, 208, 104), np.uint8), np.where((dx + dy > 46)[g][:, None], (gold * .78).astype(np.uint8), gold)); c[np.abs(R - 58) < 2] = L[5]; c[np.abs(R - 48) < 1.2] = L[4]
    for s in (-1, 1): e = np.hypot((dx - s * 18) / 1.5, dy + 10); c[e < 8] = L[0]; c[(e < 4.5)] = blau; c[np.abs(e - 8) < 1.2] = L[5]; c[(np.abs(dx - s * 18) < 14) & (np.abs(dy + 25 - np.abs(dx - s * 18) * -.15) < 2)] = L[5]
    c[(np.abs(dx) < 4 + (dy + 14) * .18) & (dy > -14) & (dy < 14) & (dx > 0)] = L[3]; mu = (np.abs(dx) < 19) & (np.abs(dy - 27) < 7); c[mu] = L[5]; c[mu & (np.abs(dy - 27) < 5) & (np.floor(dx / 6) % 2 == 0)] = L[0]; c[(np.abs(dx) < 6) & (dy > 30) & (dy < 46)] = rot
    ab = (N.hash2(X // 3, Y // 3, 106) < .035) | (N.fbm(X, Y, 26, 107) > .70); c[ab] = (c[ab] * .84).astype(np.uint8); d1, d2, *_ = N.cells(X, Y, 130, 108); c[(d2 - d1) < 1.4] = L[4]; mo = (N.fbm(X, Y, 30, 109) > .665) & (N.hash2(X // 2, Y // 2, 110) < .6) & (R > 60); c[mo] = MOOS[1]
    return c


KB.FUELLER["felsboden"], KB.FUELLER["lehm"], KB.FUELLER["tempelplatten"] = f_fels, f_lehm, f_platten          # dieselben Namen wie im Gerüst: render._boden zählt die Beläge, bevor es die Bereichsdateien lädt
