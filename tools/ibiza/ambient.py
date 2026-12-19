"""Bewegtes Treiben: Daten fuer js/quest/ibiza-life.js. Alles in Weltpixeln (ganzzahlig), deterministisch.
movers: [{k: Art, p: [[x, y], ...] Linienzug, n: Anzahl, v: Pixel je Sekunde, loop: 0/1}], shore: Uferlinie, gulls: Anzahl."""
import math
import numpy as np
from scipy import ndimage as ndi
import frame as F, scene as S, noise as N, features


def _px(pts):
    return [[int(round(v)) for v in F.m2px(x, y)] for x, y in pts]


def _len(m):
    return sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(m, m[1:]))


def _clip(m, mar=4):
    """nur der laengste zusammenhaengende Teil im Rahmen"""
    best, cur = [], []
    for p in m:
        if F.X0 + mar < p[0] < F.X1 - mar and F.Y0 + mar < p[1] < F.Y1 - mar: cur.append(p)
        else:
            if len(cur) > len(best): best = cur
            cur = []
    return cur if len(cur) > len(best) else best


_BLOCK = []


def _blocked():
    if not _BLOCK:
        _BLOCK.append(ndi.binary_dilation(S.building_mask() | np.isin(S.ground(), S.WATER) | S.mask_poly([p["m"] for p in S.pools()]), iterations=S.GP))
    return _BLOCK[0]


def _free(m):
    """Linienzug alle 1 m abtasten und dort trennen, wo er durch ein Gebaeude, einen Pool oder Wasser fuehrt (mit 1 m Rand)."""
    if len(m) < 2: return []
    block = _blocked()
    pts = []
    for (x0, y0), (x1, y1) in zip(m, m[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0)))
        pts += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
    pts.append(m[-1])
    out, cur = [], []
    for q in pts:
        if S.at(block, *q):
            if len(cur) > 1: out.append(cur)
            cur = []
        else: cur.append(q)
    if len(cur) > 1: out.append(cur)
    return [c[::3] + ([c[-1]] if (len(c) - 1) % 3 else []) for c in out]


def _lane(m, side):
    """Fahrspur zu einem OSM-Strassenzug: alle 2 m auf die Mitte des gemalten Asphalts gezogen (der Zug liegt stellenweise daneben),
    dann seitlich versetzt (side = +1/-1), mit Abstand zu geparkten Autos. Ergibt eine geglaettete Punktfolge in Metern."""
    import props
    G = S.ground(); cars = np.array([F_px2m(o["x"], o["y"]) for o in props.all_props()[0] if o["k"] in ("car", "bus")] or [(1e9, 1e9)])
    pts = []
    for (x0, y0), (x1, y1) in zip(m, m[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 2))
        pts += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
    pts.append(m[-1]); P = np.array(pts, float)
    T = np.gradient(P, axis=0); T /= np.maximum(np.hypot(T[:, 0], T[:, 1]), 1e-6)[:, None]; Nn = np.stack([-T[:, 1], T[:, 0]], 1)
    ts = np.arange(-9, 9.01, 0.25); off = np.zeros(len(P)); half = np.full(len(P), 3.0)
    for i, (q, n) in enumerate(zip(P, Nn)):
        a = np.array([S.at(G, q[0] + n[0] * t, q[1] + n[1] * t) == S.ASPH for t in ts])
        if not a.any(): continue
        j = int(np.argmin(np.where(a, np.abs(ts), 99))); lo = hi = j          # naechster Asphalt, dann dessen ganzer Streifen
        while lo > 0 and a[lo - 1]: lo -= 1
        while hi < len(ts) - 1 and a[hi + 1]: hi += 1
        off[i] = (ts[lo] + ts[hi]) / 2; half[i] = (ts[hi] - ts[lo]) / 2
    sm = lambda v, k=9: np.convolve(np.pad(v, k // 2, mode="edge"), np.ones(k) / k, mode="valid")
    off = sm(off); lane = side * np.minimum(1.7, np.maximum(0.0, sm(half) - 1.3))
    C = P + Nn * off[:, None]
    for i, (q, t, n) in enumerate(zip(C, T, Nn)):                             # Parkreihen: 3,3 m Abstand von der Wagenmitte
        d = cars - q; along = d @ t; lat = d @ n
        for c in lat[(np.abs(along) < 3.2) & (np.abs(lat - lane[i]) < 3.3)]:
            lane[i] = c - 3.3 if c > lane[i] else c + 3.3
    out = C + Nn * sm(lane)[:, None]
    return [tuple(v) for v in out[::2]]


def F_px2m(x, y):
    return x / F.PPM + F.X0, y / F.PPM + F.Y0


def build(rows):
    G = S.ground(); hotel = S.hotel_mask()
    movers = []
    # Spaziergaenger auf den Fusswegen der Resorts
    for o in S.ways(lambda t: t.get("highway") in ("footway", "path")):
        for m in _free(_clip(o["m"])):                # v27: an Gebaeuden und Wasser getrennt, niemand laeuft durch Waende
            L = _len(m) if len(m) > 1 else 0
            if L < 30: continue
            mid = m[len(m) // 2]
            gx, gy = (int(v) for v in S.g(*mid))
            inside = hotel[gy, gx]
            n = max(1, int(L / (38 if inside else 70)))
            movers.append(dict(k="walk", p=_px(m), n=min(n, 7), v=13, loop=0))
    # Strandspaziergang entlang der Wasserkante
    co = [p for p in S.coast() if F.X0 + 6 < p[0] < F.X1 - 6]
    movers.append(dict(k="walk", p=_px([(x, y - 2.6) for x, y in co]), n=14, v=11, loop=0))
    movers.append(dict(k="walk", p=_px([(x, y - 6.5) for x, y in co]), n=8, v=14, loop=0))
    # Jogger auf der Strasse am Naturpark, Taxi und Bus auf der Zufahrt
    for o in S.ways(lambda t: t.get("highway") == "residential" and "Ciutat de Palma" in t.get("name", "")):
        m = _clip(o["m"])
        if _len(m) > 60:
            movers.append(dict(k="car", p=_px(_lane(m, 1)), n=1, v=70, loop=0))
            movers.append(dict(k="taxi", p=_px(_lane(m, -1)[::-1]), n=1, v=85, loop=0))
    # Schwimmer: Bahnen in den Pools
    pm = S.mask_poly([p["m"] for p in S.pools()])
    for pl in S.pools():
        if features.POOLS.get(pl["id"], {}).get("swim") is False: continue      # v30: Zierbecken ohne Schwimmer
        m = pl["m"]
        xs = [p[0] for p in m]; ys = [p[1] for p in m]
        area = abs(sum(m[i][0] * m[i + 1][1] - m[i + 1][0] * m[i][1] for i in range(len(m) - 1))) / 2
        want = max(1, int(area / 70)); got = 0; k = 0
        while got < want and k < 400:
            k += 1
            h = lambda j: float(N.hash2(np.int64(k), np.int64(j), int(abs(xs[0]) * 10) % 997))
            a = (min(xs) + h(1) * (max(xs) - min(xs)), min(ys) + h(2) * (max(ys) - min(ys)))
            ang = h(3) * math.tau; L = 4 + h(4) * 9
            b = (a[0] + math.cos(ang) * L, a[1] + math.sin(ang) * L)
            ok = True
            for i in range(9):
                x, y = a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8
                gx, gy = (int(v) for v in S.g(x, y))
                if not (0 <= gx < S.GW and 0 <= gy < S.GH) or not pm[gy, gx] or not pm[max(0, gy - 4):gy + 5, max(0, gx - 4):gx + 5].all(): ok = False; break
            if ok:
                movers.append(dict(k="swim", p=_px([a, b]), n=1, v=5 + int(h(5) * 5), loop=0)); got += 1
    # Schwimmer im Meer, nah am Ufer
    for i, (x, y) in enumerate(co[::3]):
        h = float(N.hash2(np.int64(i), np.int64(7), 5))
        if h < 0.6:
            d0 = 3 + h * 14
            movers.append(dict(k="swim", p=_px([(x, y + d0), (x + 6 + h * 10, y + d0 + (h - 0.3) * 6)]), n=1, v=4, loop=0))
    # Boote weit draussen: Segler und Jetski
    y = F.Y1 - 12
    movers.append(dict(k="sail", p=_px([(F.X0 + 10, y), (F.X1 - 10, y - 6)]), n=1, v=9, loop=0))
    movers.append(dict(k="jet", p=_px([(-40 + math.cos(t / 12 * math.tau) * 70, 236 + math.sin(t / 12 * math.tau) * 14) for t in range(13)]), n=1, v=95, loop=1))
    shore = _px(co)
    return dict(movers=movers, shore=shore, gulls=6, w=F.WP, h=F.HP)
