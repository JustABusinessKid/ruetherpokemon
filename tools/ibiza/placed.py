"""Regelbasiert gesetzte Objekte der Ibiza-Welt: Mauern und Hecken an Grundstuecksgrenzen, Laternen, Liegenfelder, Terrassen, Strandleben,
parkende Autos, Bojen, Flamingos, Menschen. build() -> Liste von Objekten in Weltpixeln (wie props.all_props sie erwartet)."""
import math
import numpy as np
from scipy import ndimage as ndi
import frame as F, scene as S, noise as N, pal as P, sprites as SP, features


def _h(x, y, k=0):
    return float(N.hash2(np.int64(round(x * 10)), np.int64(round(y * 10)), k))


def _cls(G, x, y):
    gx, gy = S.g(x, y)
    if not (0 <= gx < S.GW and 0 <= gy < S.GH): return None
    return G[int(gy), int(gx)]


def _obj(k, x, y, **kw):
    px, py = F.m2px(x, y)
    return dict(k=k, x=px, y=py, **kw)


def _inframe(x, y, m=2):
    return F.X0 + m < x < F.X1 - m and F.Y0 + m < y < F.Y1 - m


def walls(G):
    """Hecke/Mauer/Zaun entlang der Hotelgrenzen, offen wo Wege und Strassen kreuzen."""
    out = []
    PASS = (S.ASPH, S.PAVE, S.DECK, S.DIRT, S.TERRA)
    for o in S.ways(lambda t: t.get("tourism") == "hotel"):
        m = o["m"]
        if not S.closed(m): continue
        for a, b in zip(m, m[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            n = max(1, int(L / 5))
            run = []
            for i in range(n + 1):
                x, y = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n
                c = _cls(G, x, y)
                near = [_cls(G, x + dx, y + dy) for dx, dy in ((1.6, 0), (-1.6, 0), (0, 1.6), (0, -1.6))]
                ok = c is not None and _inframe(x, y) and c not in PASS and not any(v in PASS for v in near) and c not in S.WATER and c not in (S.SCRUB, S.PINE)
                if ok: run.append((x, y, c))
                if (not ok or i == n) and len(run) >= 2:
                    kind = "fence" if run[len(run) // 2][2] in (S.SAND, S.DUNE) else "hedge"
                    pts = [(q[0], q[1]) for q in run]
                    mx, my = pts[len(pts) // 2]
                    out.append(_obj("wall", mx, my, pts=pts, ox=mx, oy=my, kind=kind))
                if not ok: run = []
    for o in S.ways(lambda t: t.get("leisure") == "pitch"):
        m = o["m"]
        for a, b in zip(m, m[1:]):
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            out.append(_obj("wall", mx, my, pts=[a, b], ox=mx, oy=my, kind="mesh"))
    for kind, pts in features.WALLS:
        for i in range(0, len(pts) - 1):
            seg = pts[i:i + 2]
            mx, my = (seg[0][0] + seg[1][0]) / 2, (seg[0][1] + seg[1][1]) / 2
            out.append(_obj("wall", mx, my, pts=seg, ox=mx, oy=my, kind=kind))
    return out


def lamps(G, hotel):
    out = []
    for o in S.ways(lambda t: t.get("highway") in ("tertiary", "residential", "service") and t.get("service") != "parking_aisle"):
        m = o["m"]; acc = 9.0
        for a, b in zip(m, m[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 0.5: continue
            ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            while acc < L:
                for off in (5.2,):
                    x, y = a[0] + ux * acc - uy * off, a[1] + uy * acc + ux * off
                    c = _cls(G, x, y)
                    if c is not None and _inframe(x, y, 4) and c not in (S.ASPH,) + S.WATER and not S.building_mask()[int(S.g(x, y)[1]), int(S.g(x, y)[0])]:
                        out.append(_obj("lamp", x, y))
                acc += 27.0
            acc -= L
    for o in S.ways(lambda t: t.get("highway") in ("footway", "path")):
        m = o["m"]; acc = 4.0; k = 0
        for a, b in zip(m, m[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 0.5: continue
            ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            while acc < L:
                s = 1 if k % 2 else -1; k += 1
                x, y = a[0] + ux * acc - uy * 2.0 * s, a[1] + uy * acc + ux * 2.0 * s
                c = _cls(G, x, y)
                gx, gy = (int(v) for v in S.g(x, y)) if c is not None else (0, 0)
                if c in (S.LAWN, S.SOIL, S.BED) and hotel[gy, gx] and not S.building_mask()[gy, gx]:
                    out.append(_obj("bollard", x, y))
                acc += 11.0
            acc -= L
    return out


def fields(G, bmask):
    """Liegen- und Bettenfelder (features.BEDFIELDS) und Terrassen (features.TERRACES) als Raster mit leichter Unordnung."""
    out = []
    for f in features.BEDFIELDS:
        x0, y0, x1, y1 = f["rect"]; a = math.radians(f.get("ang", 0)); sx, sy = f.get("sx", 2.6), f.get("sy", 3.2)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        nx, ny = int((x1 - x0) / sx), int((y1 - y0) / sy)
        ca, sa = math.cos(a), math.sin(a)
        for j in range(ny + 1):
            for i in range(nx + 1):
                lx, ly = -(x1 - x0) / 2 + i * sx, -(y1 - y0) / 2 + j * sy
                if f.get("aisle") and abs(lx) < f["aisle"]: continue
                x, y = cx + lx * ca - ly * sa, cy + lx * sa + ly * ca
                h = _h(x, y, 21)
                if h < f.get("gap", 0.08): continue
                c = _cls(G, x, y)
                if c is None or c in S.WATER or c in (S.SCRUB, S.PINE, S.ASPH) or c in f.get("avoid", ()) or bmask[int(S.g(x, y)[1]), int(S.g(x, y)[0])]: continue
                jx, jy = (_h(x, y, 22) - 0.5) * f.get("jit", 0.3), (_h(x, y, 23) - 0.5) * f.get("jit", 0.3)
                ang = a + math.radians(f.get("face", -90)) + (_h(x, y, 24) - 0.5) * f.get("turn", 0.12)
                kind = f.get("kind", "bed")
                if kind == "bed":
                    out.append(_obj("bed", x + jx, y + jy, ang=ang, seed=int(h * 1e6), occ=_h(x, y, 25) < f.get("occ", 0.5), towel=_h(x, y, 26) < 0.6, style=f.get("style", "taupe"), fy=round(y0 + j * sy, 1)))     # fy: Reihe im Feld (orte.py)
                else:
                    out.append(_obj(kind, x + jx, y + jy, ang=ang, **f.get("args", {})))
                pe = f.get("parasol_every", 2)
                if f.get("parasol") and i % pe == 0 and (j % f.get("parasol_rows", 1) == 0) and _h(x, y, 27) < f.get("parasol_p", 0.9):
                    out.append(_obj("parasol", x + sx * 0.5 * ca + 0.9 * sa * 0, y + sx * 0.5 * sa - 0.6, R=f.get("pr", 15), var=int(h * 3), kind=f["parasol"]))
    for f in features.TERRACES:
        x0, y0, x1, y1 = f["rect"]; a = math.radians(f.get("ang", 0)); sx, sy = f.get("sx", 3.0), f.get("sy", 3.0)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        ca, sa = math.cos(a), math.sin(a)
        for j in range(int((y1 - y0) / sy) + 1):
            for i in range(int((x1 - x0) / sx) + 1):
                lx, ly = -(x1 - x0) / 2 + i * sx + (sx / 2 if (j % 2 and f.get("stagger")) else 0), -(y1 - y0) / 2 + j * sy
                x, y = cx + lx * ca - ly * sa, cy + lx * sa + ly * ca
                h = _h(x, y, 31)
                if h < f.get("gap", 0.06): continue
                c = _cls(G, x, y)
                if c is None or c in S.WATER or bmask[int(S.g(x, y)[1]), int(S.g(x, y)[0])]: continue
                out.append(_obj("table", x, y, seed=int(h * 1e6), **f.get("table", {})))
                if _h(x, y, 33) < f.get("people", 0.5):
                    out.append(_obj("person", x + (_h(x, y, 34) - 0.5) * 1.4, y + 0.75, seed=int(h * 7e5)))
                if f.get("parasol") and _h(x, y, 32) < f.get("parasol_p", 1.0):
                    out.append(_obj("parasol", x, y + 0.9, R=f.get("pr", 17), var=int(h * 3), kind=f["parasol"]))
    return out


def air_parasols(G, bmask):
    """Weisse Schirme dort, wo sie im Orthofoto stehen (data/parasols.json aus dem Scratchpad-Werkzeug par.py): an den Pools und auf den
    Wiesen. Die Schirmfelder der Strandclubs sind dicht gepackt und kommen als gezaehlte Reihen aus features.BEDFIELDS."""
    import json
    f = F.DATA / "parasols.json"
    if not f.exists(): return []
    out = []
    skip = [b["rect"] for b in features.BEDFIELDS] + [(160, 118, 206, 158), (76, 120, 114, 152), (-40, 114, 0, 140),
                                                      (-160, -212, -96, -160)]     # v31 Lieferhof: die weissen Flecken dort sind Tanks und Dachaufbauten, keine Schirme
    pm = S.mask_poly([p["m"] for p in S.pools()]); pd = ndi.distance_transform_edt(~pm) / S.GP
    for x, y, r in json.loads(f.read_text(encoding="utf-8")):
        if not _inframe(x, y, 3) or any(a - 2 < x < c + 2 and b - 2 < y < d + 2 for a, b, c, d in skip): continue
        cl = _cls(G, x, y); gx, gy = (int(v) for v in S.g(x, y))
        if cl not in (S.PAVE, S.TERRA, S.SOIL, S.LAWN, S.SAND, S.DECK, S.DUNE) or bmask[gy, gx] or pm[gy, gx]: continue
        out.append(_obj("parasol", x, y, R=int(min(17, max(12, r * 12.8))), var=int(_h(x, y, 61) * 3), kind="white"))
        if pd[gy, gx] > 11:              # abseits der Pool-Reihen: zwei Liegen unter dem Schirm
            for s in (-0.6, 0.6): out.append(_obj("bed", x + s, y + 0.9, ang=-math.pi / 2 + (_h(x, y, 62) - 0.5) * 0.3, seed=int(_h(x + s, y, 63) * 1e6), occ=_h(x + s, y, 64) < 0.5, towel=_h(x + s, y, 65) < 0.6, style="taupe"))
    return out


def beach(G, bmask):
    """Handtuecher, Leute, bunte Schirme am Strand; dichter am Wasser."""
    out = []
    sd = S.shore_dist()
    co = S.coast()
    blocked = [f["rect"] for f in features.BEDFIELDS]
    xs = np.arange(F.X0 + 4, F.X1 - 4, 2.3)
    for x in xs:
        # Ufer-y an dieser Stelle
        ys = [a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) for a, b in zip(co, co[1:]) if min(a[0], b[0]) <= x <= max(a[0], b[0]) and a[0] != b[0]]
        if not ys: continue
        y0 = min(ys)
        for row, (dist, pr) in enumerate(((3.2, 0.10), (5.8, 0.22), (8.6, 0.24), (11.8, 0.18), (15.5, 0.12), (20, 0.07), (26, 0.04))):
            xx = x + (_h(x, row, 41) - 0.5) * 1.6; yy = y0 - dist + (_h(x, row, 42) - 0.5) * 1.6
            if _cls(G, xx, yy) != S.SAND: continue
            if any(r[0] - 1.5 < xx < r[2] + 1.5 and r[1] - 1.5 < yy < r[3] + 1.5 for r in blocked): continue
            h = _h(xx, yy, 43)
            if h > pr * features.BEACH_DENSITY: continue
            t = _h(xx, yy, 44)
            skin = P.SKIN[int(_h(xx, yy, 45) * 6) % 6]; cloth = SP.SWIM[int(_h(xx, yy, 46) * 10) % 10]; hair = P.HAIR[int(_h(xx, yy, 47) * 6) % 6]
            ang = math.pi / 2 + (_h(xx, yy, 48) - 0.5) * 0.9 + (math.pi if _h(xx, yy, 49) < 0.25 else 0)
            col = SP.TOWELS[int(_h(xx, yy, 50) * 8) % 8]
            if row == 0:
                out.append(_obj("person", xx, yy, seed=int(h * 1e7)))
            elif t < 0.55:
                out.append(_obj("towel", xx, yy, ang=ang, col=col, occ=True, skin=skin, cloth=cloth, hair=hair, bag=[None, P.ORANGE, None, P.BLUE][int(t * 40) % 4]))
            elif t < 0.75:
                out.append(_obj("towel", xx, yy, ang=ang, col=col, occ=False, bag=P.TEAL))
                out.append(_obj("person", xx + 1.2, yy - 0.4, seed=int(h * 1e7)))
            elif t < 0.9:
                out.append(_obj("towel", xx - 0.9, yy + 0.5, ang=ang, col=col, occ=True, skin=skin, cloth=cloth, hair=hair))
                out.append(_obj("parasol", xx, yy + 0.3, R=13, var=int(t * 30), kind=f"color{int(_h(xx, yy, 51) * 5)}"))
            else:
                out.append(_obj("person", xx, yy, seed=int(h * 1e7)))
                out.append(_obj("person", xx + 0.8, yy + 0.3, seed=int(h * 3e7)))
    return out


def carrows():
    out = []
    for f in features.CARROWS:
        (x0, y0), (x1, y1) = f["line"]
        L = math.hypot(x1 - x0, y1 - y0); n = int(L / f.get("step", 2.7))
        ang = math.atan2(y1 - y0, x1 - x0) + math.radians(f.get("turn", 90))
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / max(1, n), y0 + (y1 - y0) * i / max(1, n)
            h = _h(x, y, 61)
            if h > f.get("fill", 0.75) or not _inframe(x, y, 3) or _cls(S.ground(), x, y) not in (S.DIRT, S.ASPH, S.PAVE, S.SOIL, S.EARTH): continue
            out.append(_obj("car", x, y, ang=ang + (math.pi if _h(x, y, 62) < 0.4 else 0) + (_h(x, y, 63) - 0.5) * 0.08, seed=int(h * 1e6), kind="van" if _h(x, y, 64) < 0.07 else "car"))
    return out


def sea(G):
    out = []
    for o in S.ways(lambda t: t.get("leisure") == "swimming_area"):
        m = o["m"]; acc = 0.0
        for a, b in zip(m, m[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 0.5: continue
            while acc < L:
                x, y = a[0] + (b[0] - a[0]) * acc / L, a[1] + (b[1] - a[1]) * acc / L
                if _inframe(x, y, 3) and _cls(G, x, y) == S.SEA and S.sea_dist()[int(S.g(x, y)[1]), int(S.g(x, y)[0])] > 12:
                    out.append(_obj("buoy", x, y, col=P.YELLOW if int(acc / 9) % 4 else P.RED))
                acc += 9.0
            acc -= L
    return out


def flamingos(G):
    out = []
    pe = S.pond_edge()
    for gy in range(0, S.GH, 14):
        for gx in range(0, S.GW, 14):
            if G[gy, gx] != S.POND or not (2.5 < pe[gy, gx] < 22): continue
            x, y = F.X0 + gx / S.GP, F.Y0 + gy / S.GP
            grp = N.value(np.float64(gx), np.float64(gy), 90, 71)
            if grp < 0.60 or _h(x, y, 72) > 0.55: continue
            out.append(_obj("flamingo", x + (_h(x, y, 73) - 0.5) * 2, y + (_h(x, y, 74) - 0.5) * 2, flip=_h(x, y, 75) < 0.5))
    return out


def people(G, hotel, bmask):
    """Stehende Gaeste auf Pflaster und Decks (ruhende Kulisse; die Laufenden zeichnet das Spiel)."""
    out = []
    pm = S.mask_poly([p["m"] for p in S.pools()])
    zier = S.mask_poly([p["m"] for p in S.pools() if features.POOLS.get(p["id"], {}).get("swim") is False] or [[(0, 0), (0, 0), (0, 0)]])   # v30: Zierbecken ohne Schwimmer
    near_pool = ndi.distance_transform_edt(~pm) / S.GP
    for gy in range(6, S.GH - 6, 9):
        for gx in range(6, S.GW - 6, 9):
            c = G[gy, gx]
            x, y = F.X0 + gx / S.GP, F.Y0 + gy / S.GP
            if pm[gy, gx]:
                if _h(x, y, 88) < 0.16 and near_pool[gy, gx] == 0 and not zier[gy, gx]: out.append(_obj("swimmer", x + (_h(x, y, 82) - 0.5) * 2, y + (_h(x, y, 83) - 0.5) * 2, seed=int(_h(x, y, 84) * 1e7), ring=_h(x, y, 89) < 0.22))
                continue
            if c not in (S.PAVE, S.TERRA, S.DECK) or bmask[gy, gx]: continue
            pr = 0.02 + (0.05 if near_pool[gy, gx] < 9 else 0) + (0.01 if hotel[gy, gx] else 0)
            if _h(x, y, 81) > pr: continue
            x += (_h(x, y, 82) - 0.5) * 1.6; y += (_h(x, y, 83) - 0.5) * 1.6
            out.append(_obj("person", x, y, seed=int(_h(x, y, 84) * 1e7), hat=[None, None, P.STRAW0, None, P.WH0][int(_h(x, y, 85) * 5)]))
            if _h(x, y, 86) < 0.35:
                out.append(_obj("person", x + 0.7, y + 0.2, seed=int(_h(x, y, 87) * 1e7)))
    return out


def decor(G, hotel, bmask):
    """Baenke, Muelleimer und Pflanzkuebel entlang der Wege im Resort."""
    out = []
    for o in S.ways(lambda t: t.get("highway") in ("footway", "path")):
        m = o["m"]; acc = 14.0; k = 0
        for a, b in zip(m, m[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 0.5: continue
            ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            while acc < L:
                s = 1 if k % 2 else -1; k += 1
                x, y = a[0] + ux * acc - uy * 2.6 * s, a[1] + uy * acc + ux * 2.6 * s
                c = _cls(G, x, y)
                if c in (S.LAWN, S.SOIL, S.PAVE, S.TERRA) and hotel[int(S.g(x, y)[1]), int(S.g(x, y)[0])] and not bmask[int(S.g(x, y)[1]), int(S.g(x, y)[0])]:
                    t = k % 3
                    if t == 0:
                        out.append(_obj("bench", x, y, ang=math.atan2(uy, ux)))
                        if _h(x, y, 91) < 0.5: out.append(_obj("bin", x + ux * 1.4, y + uy * 1.4))
                    elif t == 1: out.append(_obj("pot", x, y, var=k % 8, R=9, flower=[P.PINK, None, P.RED, P.PAPER][k % 4]))
                    else: out.append(_obj("bush", x, y, R=11, var=k % 8, flower=[None, P.PINK, P.PURPLE][k % 3]))
                acc += 19.0
            acc -= L
    for x, y, name, room in features.PLACES:
        if room:
            for dx in (-2.2, 2.2): out.append(_obj("pot", x + dx, y + 1.0, var=int(abs(x)) % 8, R=10, flower=None))
    def ok(o):
        x, y = o["x"] / F.PPM + F.X0, o["y"] / F.PPM + F.Y0
        c = _cls(G, x, y)
        return c is not None and c not in S.WATER and not bmask[int(S.g(x, y)[1]), int(S.g(x, y)[0])]
    return [o for o in out if ok(o)]


def build(G, hotel, bmask):
    return decor(G, hotel, bmask) + walls(G) + lamps(G, hotel) + fields(G, bmask) + air_parasols(G, bmask) + beach(G, bmask) + carrows() + sea(G) + flamingos(G) + people(G, hotel, bmask)
