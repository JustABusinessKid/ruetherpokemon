"""Objekte der Ibiza-Welt: Liste aller Objekte (einmal aufgebaut) und Zeichnen ins Fenster (Boden-Ebene und Deck-Ebene).
Objekt: dict(k=Art, x, y in Weltpixeln (Bodenpunkt), ...). Ebenen: base unter den Spielfiguren, top darueber (Kronen, Schirme)."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import frame as F, scene as S, noise as N, pal as P, sprites as SP, features

TRUNK_H = 26          # Kronenmitte liegt so viele Pixel ueber dem Stammfuss (Schraegsicht)


def _h(x, y, k=0):
    return float(N.hash2(np.int64(round(x * 10)), np.int64(round(y * 10)), k))


def _trees(G, hotel, bmask):
    out = []
    pm = S.mask_poly([p["m"] for p in S.pools()])       # v30: kein Baum und kein Busch in einem Becken
    for x, y, r in S.trees_raw():
        if not (F.X0 + 3 < x < F.X1 - 3 and F.Y0 + 3 < y < F.Y1 - 3): continue
        gx, gy = (int(v) for v in S.g(x, y))
        if bmask[gy, gx] or pm[gy, gx]: continue
        c = G[gy, gx]
        if c in (S.SCRUB, S.PINE, S.SEA, S.POND, S.SALT, S.ASPH): continue
        px, py = F.m2px(x, y)
        h = _h(x, y, 1)
        inside = hotel[gy, gx]
        if not inside and c not in (S.LAWN, S.BED, S.SOIL, S.PAVE, S.DUNE): continue
        if c == S.DUNE:
            out.append(dict(k="crown", x=px, y=py, R=int(np.clip(r * F.PPM * 1.1, 14, 34)), var=int(h * 6), kind="pine" if h < 0.5 else "olive", trunk=False))
            continue
        if r < 1.0:
            out.append(dict(k="bush", x=px, y=py, R=int(np.clip(r * F.PPM * 1.2, 8, 13)), var=int(h * 8), flower=[None, P.PINK, None, P.RED, P.PAPER, None][int(h * 6)]))
        elif h < 0.60:
            R = int(np.clip(r * F.PPM * 1.5, 26, 44))
            out.append(dict(k="palm", x=px, y=py + TRUNK_H * 0.5, R=R, var=int(_h(x, y, 2) * 8)))
        else:
            kind = "ficus" if h < 0.80 else "olive" if h < 0.92 else "pine"
            R = int(np.clip(r * F.PPM * 1.15, 18, 46))
            out.append(dict(k="crown", x=px, y=py + TRUNK_H * 0.4, R=R, var=int(_h(x, y, 2) * 6), kind=kind, trunk=True))
    return out


def _pool_rings(G, bmask):
    """Liegen in Reihen rund um die Pools, Kopf vom Becken weg, dazwischen Schirme."""
    out = []
    pm = S.mask_poly([p["m"] for p in S.pools()])
    dist = ndi.distance_transform_edt(~pm) / S.GP
    ok_cls = (S.PAVE, S.TERRA, S.SOIL, S.LAWN)
    taken = np.zeros_like(pm); ptaken = np.zeros_like(pm)
    for pl in S.pools():
        cfg = features.POOLS.get(pl["id"], {})
        if cfg.get("beds") is False: continue
        m = pl["m"][:-1]
        area = sum(m[i][0] * m[(i + 1) % len(m)][1] - m[(i + 1) % len(m)][0] * m[i][1] for i in range(len(m)))
        sgn = 1 if area > 0 else -1
        for row, dd in enumerate(cfg.get("rows", (3.4, 6.6))):
            s_acc = 0.0
            for i in range(len(m)):
                a, b = m[i], m[(i + 1) % len(m)]
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                if L < 0.5: continue
                ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
                nx, ny = uy * sgn, -ux * sgn
                s = (-s_acc) % 1.0
                while s < L:
                    k = int((s_acc + s) / 1.0 + 0.5)
                    slot = k % 4            # 0,1 Liegen, 2 Schirm/Luecke, 3 Luecke
                    x, y = a[0] + ux * s + nx * dd, a[1] + uy * s + ny * dd
                    gx, gy = (int(v) for v in S.g(x, y))
                    if 0 <= gx < S.GW and 0 <= gy < S.GH and abs(dist[gy, gx] - dd) < 0.45 and G[gy, gx] in ok_cls and not bmask[gy, gx] \
                            and _h(round(x / 9), round(y / 9), 5 + row) > cfg.get("gap", 0.14):
                        px, py = F.m2px(x, y)
                        ang = math.atan2(ny, nx)
                        if slot in (0, 1) and not taken[gy, gx]:
                            h = _h(x, y, 6)
                            out.append(dict(k="bed", x=px, y=py, ang=ang, seed=int(h * 1e6), occ=h < 0.52, towel=_h(x, y, 7) < 0.6, style=cfg.get("style", "taupe"), pool=cfg.get("name"), row=row + 1))      # pool, row: fuers Ortsverzeichnis (orte.py)
                            taken[max(0, gy - 2):gy + 3, max(0, gx - 2):gx + 3] = True
                        elif slot == 2 and _h(x, y, 8) < 0.7 and not ptaken[gy, gx] and not (F.DATA / "parasols.json").exists():   # Schirme stehen sonst nach dem Orthofoto (placed.air_parasols)
                            ptaken[max(0, gy - 9):gy + 10, max(0, gx - 9):gx + 10] = True
                            out.append(dict(k="parasol", x=px + nx * 6 - ux * 6, y=py + ny * 6 - uy * 6, R=cfg.get("pr", 17), var=int(_h(x, y, 9) * 3), kind=cfg.get("parasol", "white")))
                    s += 1.0
                s_acc += L
    return out


def _cars():
    out = []
    for o in S.ways(lambda t: t.get("amenity") == "parking_space"):
        m = o["m"][:-1] if o["m"][0] == o["m"][-1] else o["m"]
        if len(m) < 4: continue
        cx = sum(p[0] for p in m) / len(m); cy = sum(p[1] for p in m) / len(m)
        if not (F.X0 < cx < F.X1 and F.Y0 < cy < F.Y1): continue
        best = max(((math.hypot(m[(i + 1) % len(m)][0] - m[i][0], m[(i + 1) % len(m)][1] - m[i][1]), i) for i in range(len(m))))
        i = best[1]; a, b = m[i], m[(i + 1) % len(m)]
        ang = math.atan2(b[1] - a[1], b[0] - a[0])
        h = _h(cx, cy, 11)
        if h > 0.72: continue
        if _h(cx, cy, 12) < 0.5: ang += math.pi
        px, py = F.m2px(cx, cy)
        out.append(dict(k="car", x=px, y=py, ang=ang, seed=int(h * 1e6), kind="van" if _h(cx, cy, 13) < 0.08 else "car"))
    return out


@functools.lru_cache(None)
def all_props():
    G = S.ground(); hotel = S.hotel_mask(); bmask = S.building_mask()
    out = _trees(G, hotel, bmask) + _pool_rings(G, bmask) + _cars()
    for f in features.PROPS:
        x, y = F.m2px(f["x"], f["y"])
        out.append({**f, "x": x, "y": y})
    import placed
    out += placed.build(G, hotel, bmask)
    out.sort(key=lambda p: p["y"])
    xs = np.array([p["x"] for p in out]); ys = np.array([p["y"] for p in out])
    return out, xs, ys


def in_window(px0, py0, w, h, m=260):
    out, xs, ys = all_props()
    idx = np.nonzero((xs > px0 - m) & (xs < px0 + w + m) & (ys > py0 - m) & (ys < py0 + h + m))[0]
    return [out[i] for i in idx]


def shadows(sh, px0, py0):
    h, w = sh.shape
    im = Image.new("L", (w, h), 0); d = ImageDraw.Draw(im)
    for p in in_window(px0, py0, w, h, 140):
        x, y, k = p["x"] - px0, p["y"] - py0, p["k"]
        if k == "palm":
            R = p["R"]; d.ellipse([x - R * 0.2, y - R * 0.28, x + R * 1.25, y + R * 0.5], fill=1)
        elif k == "crown":
            R = p["R"]; d.ellipse([x - R * 0.55, y - R * 0.45, x + R * 1.25, y + R * 0.7], fill=1)
        elif k == "bush":
            R = p["R"]; d.ellipse([x - R * 0.6, y - R * 0.2, x + R * 1.2, y + R * 0.9], fill=1)
        elif k == "parasol" and SP.SCHIRME:
            R = p["R"]; d.ellipse([x - R * 0.5, y + 2, x + R * 1.1, y + R * 0.9 + 6], fill=1)
        elif k in ("car", "bus"):
            L, W = (30, 13) if k == "car" else (78, 18)
            d.polygon(SP.rot_poly([(-L, -W), (L, -W), (L, W), (-L, W)], p["ang"], x + 4, y + 4), fill=1)
        elif k == "bed":
            d.polygon(SP.rot_poly([(-13, -4.5), (13, -4.5), (13, 4.5), (-13, 4.5)], p["ang"], x + 2, y + 2), fill=1)
        elif k in DRAW_SHADOW:
            DRAW_SHADOW[k](d, p, x, y)
    sh |= np.asarray(im)


DRAW_BASE = {}      # Art -> fn(base, d, p, x, y)
DRAW_TOP = {}       # Art -> fn(top, d, p, x, y)
DRAW_SHADOW = {}


# Was aus Flutwasser herausragt (Ebene obj, js/quest/ibiza-weather.js): alles Hohe. Liegen, Handtuecher und Liegende gehen unter.
TALL = {"car", "bus", "palm", "crown", "bush", "table", "balibed", "barhut", "bench", "bin", "boat", "bollard", "busstop", "cart", "daybed",
        "fishslide", "flag", "golf", "lamp", "lifeguard", "mushroom", "pergola", "playtower", "pot", "sign", "stage", "tent", "totem", "volley", "wall", "skip", "crates"}


def draw(base, top, px0, py0, only=None):
    """only = Menge von Arten: nur diese zeichnen (base ist dann die durchsichtige Objekt-Ebene, top wird verworfen)."""
    w, h = base.size
    items = [p for p in in_window(px0, py0, w, h) if only is None or p["k"] in only]
    d = ImageDraw.Draw(base)
    for p in items:
        x, y, k = p["x"] - px0, p["y"] - py0, p["k"]
        if k == "bed":
            rng = N.rnd(p["seed"])
            person = None
            if p["occ"]:
                skin = P.SKIN[int(rng.integers(0, len(P.SKIN)))]
                person = (skin, SP.SWIM[int(rng.integers(0, len(SP.SWIM)))], P.HAIR[int(rng.integers(0, len(P.HAIR)))], rng.random() < 0.2)
            towel = SP.TOWELS[int(rng.integers(0, len(SP.TOWELS)))] if p["towel"] else None
            fr, mt = ((238, 236, 230), (252, 250, 244)) if p.get("style") == "white" else ((168, 150, 128), (232, 220, 196))
            SP.bed(d, x, y, p["ang"], p["seed"], frame=fr, mat=mt, person=person, towel=towel)
        elif k == "car":
            SP.car(d, x, y, p["ang"], p["seed"], p.get("kind", "car"))
        elif k == "bus":
            SP.bus(d, x, y, p["ang"], p.get("seed", 1), **{a: p[a] for a in ("col", "stripe") if a in p})
        elif k == "palm":
            # Stamm vom Fuss zur Kronenmitte
            lean = (p["var"] % 3 - 1) * 3
            for t in range(TRUNK_H + 1):
                tx = x + lean * t / TRUNK_H; ty = y - t
                d.line([(tx - 2, ty), (tx + 2, ty)], fill=P.TRUNK1 if t % 4 else P.TRUNK2)
                d.point((tx - 2, ty), fill=P.TRUNK0); d.point((tx + 3, ty), fill=P.TRUNK2)
        elif k == "crown" and p.get("trunk"):
            d.rectangle([x - 2, y - 12, x + 2, y], fill=P.TRUNK1, outline=P.TRUNK2)
        elif k == "table":
            SP.table(d, x, y, p.get("seed", 1), **{a: p[a] for a in ("r", "chairs", "top", "chair", "cloth") if a in p})
        elif k == "person":
            SP.person(d, x, y, p.get("seed", 1), **{a: p[a] for a in ("skin", "cloth", "hair", "hat") if a in p})
        elif k == "lying":
            SP.lying(d, x, y, p["ang"], p["skin"], p["cloth"], p.get("hair"))
        elif k in DRAW_BASE:
            DRAW_BASE[k](base, d, p, x, y)
    dt = ImageDraw.Draw(top)
    for p in items:
        x, y, k = p["x"] - px0, p["y"] - py0, p["k"]
        if k == "palm":
            lean = (p["var"] % 3 - 1) * 3
            spr, ax, ay = SP.palm(p["var"], p["R"])
            _paste(top, spr, int(x + lean - ax), int(y - TRUNK_H - ay))
        elif k == "crown":
            spr, ax, ay = SP.crown(p["var"], p["R"], p["kind"])
            _paste(top, spr, int(x - ax), int(y - (12 if p.get("trunk") else 0) - ay))
        elif k == "bush":
            spr, ax, ay = SP.bush(p["var"], p["R"], p.get("flower"))
            _paste(base, spr, int(x - ax), int(y - ay))
        elif k == "parasol" and SP.SCHIRME:
            spr, ax, ay = SP.parasol(p["var"], p["R"], p.get("kind", "white"))
            _paste(top, spr, int(x - ax), int(y - 8 - ay))
        elif k in DRAW_TOP:
            DRAW_TOP[k](top, dt, p, x, y)


def _paste(dst, spr, x, y):
    """RGBA-Bild mit Alpha einsetzen, auch teilweise ausserhalb."""
    w, h = dst.size
    sx0, sy0 = max(0, -x), max(0, -y)
    sx1, sy1 = min(spr.width, w - x), min(spr.height, h - y)
    if sx1 <= sx0 or sy1 <= sy0: return
    part = spr.crop((sx0, sy0, sx1, sy1))
    dst.alpha_composite(part, (x + sx0, y + sy0))


import structs  # noqa: E402  (traegt weitere Arten in DRAW_BASE / DRAW_TOP / DRAW_SHADOW ein)
