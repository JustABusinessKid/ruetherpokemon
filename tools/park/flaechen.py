"""Park-Welt „Imaginelane“: was an jedem Pixel der Karte liegt. Aus dem Feldraster (ein Zeichen je 1,28 m) werden hier glatte Flächen: Straßen, Wege
und Stege als Vielecke mit geraden Kanten (Kante = Ausgleichsgerade durch die Feldränder), Wasser, Rasen und Grün mit weichem Rand.
Alles hängt nur an Weltpixeln: gleicher Aufruf, gleiches Ergebnis, egal wie der Ausschnitt liegt.

    import flaechen as F
    F.WASSER, F.PFLASTER, F.ASPHALT, F.STEG, F.RASEN, F.GRUEN, F.HOF        Klassen (F.NAMEN[nr] = Name)
    F.feldklasse()                 H x W int8, Klasse je Feld (Türen und Start = Pflaster, Baumasse = Hof, unter benannten Gebäuden wie das nächste Feld daneben, Kartenrand wie sein Nachbar)
    F.begehbar()                   H x W bool je Feld (Spielregel: alles außer # T W)
    F.klassen_px(x0, y0, w, h)     Klasse je Weltpixel (int8)
    F.sperre_px(x0, y0, w, h)      bool je Weltpixel: Wege, Straßen, Stege, Rasen, Wasser (dort steht kein Haus)
    F.BEREICHE, F.bereich_feld()   maschinen, hafen, dschungel, polar, rand; Nummer je Feld. F.bereich_px(…) je Weltpixel. F.bereich_von(x, y) -> Name (Felder)
    F.polygon_px(punkte, x0, y0, w, h)   Vieleck in Feldern -> bool je Weltpixel
    F.fahrlinien()                 Mittellinien der Straßen in Feldern: {"ring": [(x, y), …] geschlossen, "land": […]}

    python tools/park/flaechen.py       Selbstprüfung: Begehbare Felder zeigen in ihrer Mitte begehbaren Boden, feste nicht"""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import karte as K

TP, W, H = 32, K.W, K.H
NAMEN = ("wasser", "pflaster", "asphalt", "steg", "rasen", "gruen", "hof")
WASSER, PFLASTER, ASPHALT, STEG, RASEN, GRUEN, HOF = range(7)
ROH = 90                                                                         # nur für vielecke(): alles Begehbare des Rasters ohne Türfelder, mit den Löchern der Gebäude
ZEICHEN = {"W": WASSER, ".": PFLASTER, "D": PFLASTER, "P": PFLASTER, "_": ASPHALT, "=": STEG, ",": RASEN, "T": GRUEN, "#": HOF}
BEREICHE = ("maschinen", "hafen", "dschungel", "polar", "rand")


@functools.lru_cache(None)
def feldklasse():
    a = np.array([[ZEICHEN[c] for c in r] for r in K.spielraster()], np.int8)
    a[0], a[-1] = a[1], a[-2]; a[:, 0], a[:, -1] = a[:, 1], a[:, -2]
    m = benannt() & (a == HOF); iy, ix = ndi.distance_transform_edt(m, return_distances=False, return_indices=True); a[m] = a[iy[m], ix[m]]     # der Boden läuft unter benannten Gebäuden durch, sonst zeigte sich ihr Umriss als Loch im Pflaster
    return a


@functools.lru_cache(None)
def benannt():
    """H x W bool: Feld liegt im Umriss eines benannten Gebäudes, das kein Tor ist"""
    import haeuser as HS
    b = HS.benannt_feld(); return np.isin(b, [i + 1 for i, k in enumerate(HS.BENANNT) if not k.startswith("tor")])


@functools.lru_cache(None)
def begehbar():
    return np.array([[c not in "#TW" for c in r] for r in K.spielraster()], bool)


@functools.lru_cache(None)
def bereich_feld():
    nr = {n: i for i, n in enumerate(BEREICHE)}
    return np.array([[nr.get(z, 4) for z in r] for r in K.zonenfeld()], np.int8)


def bereich_von(x, y): return BEREICHE[int(bereich_feld()[min(H - 1, max(0, int(y))), min(W - 1, max(0, int(x)))])]


# ---------------------------------------------------------------- Vielecke aus dem Raster
def _ringe(m):
    """Ränder einer Feldmaske als geschlossene Züge von Einheitskanten (Fläche rechts der Laufrichtung): [[(x, y) Ecken …], …]"""
    m = np.pad(m, 1); aus = {}
    def kante(ys, xs, a, b):
        for y, x in zip(ys.tolist(), xs.tolist()): aus.setdefault((x + a[0] - 1, y + a[1] - 1), []).append((x + b[0] - 1, y + b[1] - 1))
    kante(*np.nonzero(m & ~np.roll(m, 1, 0)), (0, 0), (1, 0)); kante(*np.nonzero(m & ~np.roll(m, -1, 1)), (1, 0), (1, 1))
    kante(*np.nonzero(m & ~np.roll(m, -1, 0)), (1, 1), (0, 1)); kante(*np.nonzero(m & ~np.roll(m, 1, 1)), (0, 1), (0, 0))
    out = []
    while aus:
        s = min(aus); ring = [s]; p, vor = s, None
        while True:
            l = aus[p]
            if len(l) == 1 or vor is None: q = l.pop()
            else:                                                                 # zwei Flecken berühren sich an der Ecke: rechts abbiegen, sie bleiben getrennt
                q = max(l, key=lambda q: vor[0] * (q[1] - p[1]) - vor[1] * (q[0] - p[0])); l.remove(q)
            if not aus[p]: del aus[p]
            vor = (q[0] - p[0], q[1] - p[1]); p = q
            if p == s and s not in aus: break
            if p == s and len(ring) > 2: break
            ring.append(p)
        out.append(ring)
    return out


def _dp(P, eps):
    """Douglas-Peucker, offene Linie -> Indizes"""
    keep = {0, len(P) - 1}; st = [(0, len(P) - 1)]
    while st:
        a, b = st.pop()
        if b - a < 2: continue
        d = P[b] - P[a]; L = math.hypot(*d); q = P[a + 1:b] - P[a]
        e = np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / L if L > 1e-9 else np.hypot(q[:, 0], q[:, 1]); j = int(e.argmax())
        if e[j] > eps: keep.add(a + 1 + j); st += [(a, a + 1 + j), (a + 1 + j, b)]
    return sorted(keep)


def _glatt(ring, eps):
    """Treppenrand -> Vieleck mit geraden Kanten: Mitten der Einheitskanten vereinfachen, je Kante eine Ausgleichsgerade, Ecken = Schnittpunkte; stumpfe Ecken werden rund"""
    E = np.array(ring, float); M = (E + np.roll(E, -1, 0)) / 2; n = len(M)
    if n < 10: return [tuple(p) for p in E]
    s = int(np.argmin(M[:, 0] + M[:, 1])); M = np.roll(M, -s, 0); f = int(np.argmax(np.hypot(*(M - M[0]).T))); Q = np.vstack([M, M[:1]])
    idx = sorted(set(_dp(Q[:f + 1], eps)) | {f + i for i in _dp(Q[f:], eps)}); ger = []
    for a, b in zip(idx, idx[1:]):
        q = Q[a:b + 1] if b - a < 4 else Q[a + 1:b]; c = q.mean(0); u = np.linalg.svd(q - c, full_matrices=False)[2][0] if len(q) > 1 else np.array([1.0, 0.0])
        ger.append((c, u, b - a))
    out = []
    for i in range(len(ger)):
        (c1, u1, n1), (c2, u2, n2) = ger[i - 1], ger[i]; p = Q[idx[i]]; det = u1[0] * u2[1] - u1[1] * u2[0]
        if abs(det) > 0.17:
            t = ((c2[0] - c1[0]) * u2[1] - (c2[1] - c1[1]) * u2[0]) / det; s_ = c1 + t * u1
            if math.dist(s_, p) < 1.4: p = s_
        out.append(p)
    for _ in range(2):                                                            # stumpfe Ecken abrunden (Becken, Plätze, geknickte Gassen), rechte Ecken bleiben
        neu = []
        for i in range(len(out)):
            a, p, b = out[i - 1], out[i], out[(i + 1) % len(out)]; v, w = p - a, b - p; lv, lw = math.hypot(*v), math.hypot(*w)
            if lv < 0.4 or lw < 0.4: neu.append(p); continue
            c = float(v @ w) / (lv * lw)
            if 0.62 < c < 0.999: neu += [p - v * min(0.25, 2.5 / lv), p + w * min(0.25, 2.5 / lw)]
            else: neu.append(p)
        out = neu
    return [tuple(p) for p in out]


@functools.lru_cache(None)
def vielecke(klasse):
    """[(Vorzeichen, [(x, y) ganze Weltpixel, …], Kiste)], große zuerst: 1 füllen, 0 Loch"""
    m = feldklasse() == klasse
    if klasse == ROH: m = begehbar().copy(); m[tuple(zip(*[(t["feld"][1], t["feld"][0]) for t in K.tueren()]))] = False
    if klasse in (PFLASTER, ASPHALT):
        m = m | ((feldklasse() == STEG) & ndi.binary_dilation(m)) if klasse == PFLASTER else m
    out = []
    for r in _ringe(m):
        a = sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(r, r[1:] + r[:1])) / 2; g = _glatt(r, 1.0 if klasse == ASPHALT else 0.62); px = [(int(round(x * TP)), int(round(y * TP))) for x, y in g]
        xs, ys = [p[0] for p in px], [p[1] for p in px]; out.append((abs(a), 1 if a > 0 else 0, px, (min(xs), min(ys), max(xs), max(ys))))
    return [(s, p, k) for _, s, p, k in sorted(out, key=lambda e: -e[0])]


def _fuelle(liste, x0, y0, w, h):
    im = Image.new("1", (w, h), 0); d = ImageDraw.Draw(im); da = False
    for s, p, k in liste:
        if k[2] < x0 or k[0] > x0 + w or k[3] < y0 or k[1] > y0 + h: continue
        d.polygon([(x - x0, y - y0) for x, y in p], fill=s); da = True
    return np.asarray(im).copy() if da else np.zeros((h, w), bool)


def polygon_px(punkte, x0, y0, w, h):
    im = Image.new("1", (w, h), 0); ImageDraw.Draw(im).polygon([(int(round(x * TP)) - x0, int(round(y * TP)) - y0) for x, y, *_ in punkte], fill=1); return np.asarray(im).copy()


# ---------------------------------------------------------------- weiche Flächen
def hoch(a, x0, y0, w, h, f=TP):
    """Feldwerte (ganze Karte, float) linear auf Weltpixel ziehen (f Pixel je Feld); hängt nur an der Lage des Pixels, nicht am Ausschnitt"""
    T = (np.arange(f) + 0.5) / f - 0.5                                            # Gewichte je Pixel im Feld, fest
    def achse(p0, n, grenze):
        p = np.arange(p0, p0 + n); q = np.floor_divide(p, f); t = T[p - q * f]; i = np.where(t < 0, q - 1, q); g = np.where(t < 0, t + 1, t).astype(np.float32)
        return np.clip(i, 0, grenze - 1), np.clip(i + 1, 0, grenze - 1), g
    ya, yb, gy = achse(y0, h, H); xa, xb, gx = achse(x0, w, W); y1, x1 = ya.min(), xa.min(); q = a[y1:yb.max() + 1, x1:xb.max() + 1].astype(np.float32); ya, yb, xa, xb = ya - y1, yb - y1, xa - x1, xb - x1
    z = q[:, xa] * (1 - gx) + q[:, xb] * gx
    return z[ya] * (1 - gy)[:, None] + z[yb] * gy[:, None]


@functools.lru_cache(None)
def _weich(klasse):
    return ndi.gaussian_filter((feldklasse() == klasse).astype(np.float32), 0.8 if klasse in (WASSER, HOF) else 1.0)


def klassen_px(x0, y0, w, h):
    import k_boden as KB
    ys = slice(max(0, y0 // TP - 4), max(1, (y0 + h) // TP + 5)); xs = slice(max(0, x0 // TP - 4), max(1, (x0 + w) // TP + 5)); da = np.unique(feldklasse()[ys, xs]).tolist()
    # weiche Klassen in halber Auflösung (an geraden Weltpixeln), das spart drei Viertel der Rechnung
    a0, b0 = x0 // 2, y0 // 2; hw, hh = (x0 + w + 1) // 2 - a0, (y0 + h + 1) // 2 - b0
    halb = np.full((hh, hw), GRUEN, np.int8); best = np.full((hh, hw), 1e-3, np.float32)
    jit = (KB.N.fbm(*np.meshgrid(np.arange(a0, a0 + hw), np.arange(b0, b0 + hh)), 15, 91, 2).astype(np.float32) - 0.5) * 0.35 if RASEN in da else 0
    for k in (HOF, WASSER, RASEN, GRUEN):
        if k not in da: continue
        up = hoch(_weich(k), a0, b0, hw, hh, TP // 2)
        if k == RASEN: up = up + jit * (up > 0.05)
        g = up > best; best[g] = up[g]; halb[g] = k
    out = np.repeat(np.repeat(halb, 2, 0), 2, 1)[y0 - 2 * b0:y0 - 2 * b0 + h, x0 - 2 * a0:x0 - 2 * a0 + w].copy()
    for k in (ASPHALT, PFLASTER, STEG):
        if k in da or k == STEG: out[_fuelle(vielecke(k), x0, y0, w, h)] = k
    return out


def sperre_px(x0, y0, w, h): return ~np.isin(klassen_px(x0, y0, w, h), (HOF, GRUEN))


def wege_roh_px(x0, y0, w, h):
    """bool je Weltpixel: begehbar nach dem Raster mit geglätteten Kanten, auch neben und in benannten Gebäuden"""
    return _fuelle(vielecke(ROH), x0, y0, w, h)


def bereich_px(x0, y0, w, h):
    out = np.full((h, w), 4, np.int8)
    for i, n in enumerate(BEREICHE[:4]):
        m = polygon_px(K.zonen()[n], x0, y0, w, h)
        if m.any(): out[m] = i
    return out


@functools.lru_cache(None)
def fahrlinien():
    """Mittellinien von Ringstraße (Strahlen von der Parkmitte) und Landstraße, gerade Stücke"""
    m = feldklasse() == ASPHALT; cx, cy = 282.0, 232.0; P = []; vor = None
    for i in range(720):
        w = 2 * math.pi * i / 720; r = np.arange(120, 330, 0.25); xs, ys = cx + r * math.cos(w), cy + r * math.sin(w); ok = (xs > 0) & (xs < W) & (ys > 0) & (ys < H); t = np.zeros(len(r), bool); t[ok] = m[ys[ok].astype(int), xs[ok].astype(int)]
        an = np.nonzero(t)[0]
        if not len(an): continue
        a = an[0]; b = a
        while b + 1 < len(t) and t[b + 1]: b += 1
        if (r[b] - r[a]) > 11: continue                                            # Einmündung: überspringen
        P.append((cx + (r[a] + r[b]) / 2 * math.cos(w), cy + (r[a] + r[b]) / 2 * math.sin(w)))
    P = np.array(P); r = np.hypot(P[:, 0] - cx, P[:, 1] - cy); P = P[np.abs(r - ndi.median_filter(r, 25, mode="wrap")) < 0.5]            # Einmündungen verschieben die Mitte: weg damit
    f = len(P) // 2; Q = np.vstack([P, P[:1]]); idx = sorted(set(_dp(Q[:f + 1], 0.9)) | {f + i for i in _dp(Q[f:], 0.9)})
    y = [float(np.nonzero(m[405:428, x])[0].mean() + 405.5) for x in (4, W // 4, W - 5)]
    return {"ring": [(float(Q[i][0]), float(Q[i][1])) for i in idx[:-1]], "land": [(0.0, y[0]), (float(W), y[-1])]}


def pruefe():
    """Feldmitten gegen das Raster: Wo die geglätteten Kanten ein Feld falsch zeigen"""
    import k_boden                                                               # noqa: F401  (hängt tools/stadt ein)
    from collections import Counter
    fk = feldklasse(); geh = begehbar(); falsch = Counter(); st = []
    for by in range(0, H, 70):
        for bx in range(0, W, 70):
            k = klassen_px(bx * TP, by * TP, 70 * TP, 70 * TP)[TP // 2::TP, TP // 2::TP]; a = fk[by:by + 70, bx:bx + 70]; g = geh[by:by + 70, bx:bx + 70]
            gk = np.isin(k, (PFLASTER, ASPHALT, STEG, RASEN)); m = (gk != g) & ~benannt()[by:by + 70, bx:bx + 70]
            if by == 0: m[0] = False
            if bx == 0: m[:, 0] = False
            m[H - 1 - by:] = False; m[:, W - 1 - bx:] = False
            for y, x in zip(*np.nonzero(m)): falsch[NAMEN[a[y, x]] + " zeigt " + NAMEN[k[y, x]]] += 1; st.append((int(bx + x), int(by + y)))
    return falsch, st


if __name__ == "__main__":
    import k_grund                                                               # noqa: F401
    f, st = pruefe(); n = sum(f.values())
    print(f"{n} von {W * H} Feldern zeigen in ihrer Mitte den falschen Boden ({n / W / H:.2%}):", dict(f), st[:12])
    print({k: (len(vielecke(k)), sum(len(p) for _, p, _ in vielecke(k))) for k in (PFLASTER, ASPHALT, STEG)}, "Vielecke und Ecken je Klasse;", {k: len(v) for k, v in fahrlinien().items()})
    assert n < 0.004 * W * H
