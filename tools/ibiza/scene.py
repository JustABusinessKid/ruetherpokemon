"""Szenenmodell der Ibiza-Welt: Bodenklassen als Raster (4 px/m) aus OSM und den Luftbild-Masken (data/), dazu Felder fuer
Meerestiefe und Uferabstand. Alles deterministisch; der Renderer (ground.py, bake.py) fragt nur ab."""
import functools, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import frame as F

GP = 4                                   # Rasterzellen je Meter
GW, GH = round((F.X1 - F.X0) * GP), round((F.Y1 - F.Y0) * GP)
SOIL, LAWN, PAVE, TERRA, ASPH, DIRT, SAND, DUNE, EARTH, SEA, POND, SALT, DECK, FOREST, FARM, BED, SCRUB, PINE = range(18)
NAMES = "SOIL LAWN PAVE TERRA ASPH DIRT SAND DUNE EARTH SEA POND SALT DECK FOREST FARM BED SCRUB PINE".split()
WATER = (SEA, POND, SALT)


def g(x, y):
    return (x - F.X0) * GP, (y - F.Y0) * GP


class Canvas:
    """Klassenbild im 4-px/m-Raster, gezeichnet aus Meter-Koordinaten."""
    def __init__(self, fill=0):
        self.im = Image.new("L", (GW, GH), fill)
        self.d = ImageDraw.Draw(self.im)

    def poly(self, pts, v):
        self.d.polygon([g(*p) for p in pts], fill=v)

    def line(self, pts, v, width_m):
        w = max(1, round(width_m * GP))
        q = [g(*p) for p in pts]
        self.d.line(q, fill=v, width=w, joint="curve")
        r = w / 2
        for x, y in (q[0], q[-1]):
            self.d.ellipse([x - r, y - r, x + r, y + r], fill=v)

    def arr(self):
        return np.asarray(self.im).copy()


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def closed(m):
    return len(m) > 3 and m[0] == m[-1]


@functools.lru_cache(None)
def osm():
    return F.osm()


def ways(pred):
    return [o for o in osm() if "m" in o and pred(o["tags"])]


@functools.lru_cache(None)
def coast():
    """Uferlinie als Polylinie, von links nach rechts (x aufsteigend)."""
    c = ways(lambda t: t.get("natural") == "coastline")[0]["m"]
    return c if c[0][0] < c[-1][0] else c[::-1]


def mask_poly(polys):
    c = Canvas()
    for p in polys:
        c.poly(p, 255)
    return c.arr() > 0


@functools.lru_cache(None)
def hotel_mask():
    return mask_poly([o["m"] for o in ways(lambda t: t.get("tourism") == "hotel") if closed(o["m"])])


@functools.lru_cache(None)
def building_mask():
    return mask_poly([b["m"] for b in buildings()])


@functools.lru_cache(None)
def buildings():
    import features
    out = [dict(id=o["id"], m=o["m"], tags=o["tags"]) for o in ways(lambda t: "building" in t) if closed(o["m"]) and o["id"] not in features.DROP_BUILDINGS]
    out += [dict(id=f"x{i}", m=list(p) + [p[0]], tags={"building": "yes"}) for i, p in enumerate(features.EXTRA_BUILDINGS)]
    return out


@functools.lru_cache(None)
def pools():
    import features
    out = [dict(id=o["id"], m=o["m"]) for o in ways(lambda t: t.get("leisure") == "swimming_pool") if closed(o["m"]) and o["id"] not in features.DROP_POOLS]
    out += [dict(id=f"p{i}", m=list(p) + [p[0]]) for i, p in enumerate(features.EXTRA_POOLS)]
    return out


@functools.lru_cache(None)
def ground():
    """Bodenklasse je Rasterzelle."""
    import features
    veg = np.asarray(Image.open(F.DATA / "veg.png"))
    tone = np.asarray(Image.open(F.DATA / "tone.png"))
    c = Canvas(EARTH)
    T = lambda **kw: (lambda t: all(t.get(k) == v for k, v in kw.items()))
    for o in ways(T(landuse="farmland")):
        if closed(o["m"]): c.poly(o["m"], FARM)
    for o in ways(T(natural="wood")):
        c.poly(o["m"], FOREST)
    for o in ways(T(natural="beach")):
        c.poly(o["m"], SAND)
    for o in ways(lambda t: t.get("natural") == "scrub"):
        if abs(sum(p[1] for p in o["m"]) / len(o["m"])) < 400 and o["id"] != 390195528: c.poly(o["m"], DUNE)
    for o in ways(T(tourism="hotel")):
        if closed(o["m"]): c.poly(o["m"], SOIL)
    for p, v in features.ZONES:
        c.poly(p, v)
    G = c.arr()
    hotel = hotel_mask()
    # Luftbild: helles Pflaster und Terrakotta im Resort, helle Sandflecken im Buschland
    light, warm = tone == 1, tone == 2
    G[(G == SOIL) & light] = PAVE
    wi = mask_poly([o["m"] for o in ways(T(tourism="hotel")) if "White Island" in o["tags"].get("name", "")])
    wideck = wi & mask_poly([features.WI_DECK])
    G[(G == EARTH) & (light | warm)] = DIRT
    G[(G == DUNE) & light] = SAND
    G[(G == FOREST) & light] = DIRT
    def smooth(mk, close, open_):
        mk = ndi.binary_closing(mk, structure=disk(close)) if close else mk
        return ndi.binary_opening(mk, structure=disk(open_)) if open_ else mk
    pv = smooth(G == PAVE, 4, 2)
    G[(G == PAVE) & ~pv] = SOIL
    G[pv & (G == SOIL)] = PAVE
    can = veg == 2
    lawn = (veg == 1) & np.isin(G, (SOIL, PAVE, EARTH, DIRT, DUNE, FOREST, FARM))
    # Gehoelz im Resort: neben Rasen wird es Rasen (Baeume stehen darauf), sonst Pflanzbeet
    near = ndi.binary_dilation(lawn, structure=disk(12))
    lawn = lawn | (can & hotel & near)
    lawn = smooth(lawn, 5, 3) & np.isin(G, (SOIL, PAVE, EARTH, DIRT, DUNE, FOREST, FARM, LAWN))
    G[lawn] = LAWN
    G[wideck & np.isin(G, (SOIL, PAVE))] = TERRA
    bed = smooth(can & hotel & ~lawn, 3, 2) & np.isin(G, (SOIL, PAVE))
    G[bed] = BED
    wild = smooth(can & ~hotel, 2, 2)
    G[wild & (G == FOREST)] = PINE
    G[wild & np.isin(G, (EARTH, DUNE, DIRT, FARM, SAND))] = SCRUB
    # Wasser
    c = Canvas()
    for o in ways(lambda t: t.get("natural") == "water"):
        c.poly(o["m"], SALT if o["id"] == 367059040 else POND)
    co = coast()
    c.poly(co + [(co[-1][0] + 50, 2000), (co[0][0] - 50, 2000)], SEA)
    Wm = c.arr()
    G[Wm > 0] = Wm[Wm > 0]
    # Wege und Strassen
    c = Canvas(255)
    W_ROAD = {"tertiary": 8, "residential": 6.5, "service": 5, "track": 3.2}
    for o in ways(lambda t: t.get("amenity") == "parking" and t.get("surface") != "unpaved"):
        if closed(o["m"]): c.poly(o["m"], ASPH)
    for o in ways(lambda t: t.get("amenity") == "parking" and t.get("surface") == "unpaved"):
        c.poly(o["m"], DIRT)
    for o in ways(lambda t: t.get("highway") in ("footway", "path", "corridor")):
        t = o["tags"]
        mid = o["m"][len(o["m"]) // 2]
        inside = hotel[int(np.clip(g(*mid)[1], 0, GH - 1)), int(np.clip(g(*mid)[0], 0, GW - 1))]
        v = DECK if t.get("surface") == "wood" else PAVE if (inside or t.get("surface") == "asphalt") else None
        if o["id"] in features.DROP_WAYS: continue
        if v is None:
            c.line(o["m"], DIRT, 2.0)
        else:
            c.line(o["m"], v, 2.6 if v == PAVE else 2.2)
            if closed(o["m"]) and o["tags"].get("highway") == "footway": c.poly(o["m"], v)
    for o in ways(lambda t: t.get("highway") in W_ROAD):
        t = o["tags"]; hw = t["highway"]
        if o["id"] in features.DROP_WAYS: continue
        soft = hw == "track" or t.get("surface") in ("compacted", "sand", "ground", "unpaved")
        c.line(o["m"], DIRT if soft else ASPH, features.ROAD_WIDTH.get(o["id"], W_ROAD[hw]))
        if closed(o["m"]) and hw == "service" and t.get("service") == "parking_aisle": c.poly(o["m"], ASPH)
    for kind, pts, v, wd in features.EXTRA_GROUND:
        if kind == "poly": c.poly(pts, v)
        else: c.line(pts, v, wd)
    R = c.arr()
    keep = (R != 255) & ~np.isin(G, WATER)
    G[keep] = R[keep]
    # Gehweg: 2 m Pflaster neben Asphalt, wo sonst nur Erde waere
    side = ndi.binary_dilation(G == ASPH, structure=disk(8)) & np.isin(G, (EARTH, SOIL, FARM))
    G[side] = PAVE
    c = Canvas(255)
    for kind, pts, v, wd in features.LATE_GROUND:
        if kind == "poly": c.poly(pts, v)
        elif kind == "circle": c.d.ellipse([g(pts[0] - pts[2], pts[1] - pts[2]), g(pts[0] + pts[2], pts[1] + pts[2])], fill=v)
        else: c.line(pts, v, wd)
    R = c.arr()
    G[R != 255] = R[R != 255]
    return G


@functools.lru_cache(None)
def sea_dist():
    """Abstand zur Uferlinie in Metern (im Meer positiv), 4-px/m-Raster."""
    sea = ground() == SEA
    return ndi.distance_transform_edt(sea) / GP


@functools.lru_cache(None)
def shore_dist():
    """Abstand vom Land zum Meer in Metern (fuer nassen Sand)."""
    sea = ground() == SEA
    return ndi.distance_transform_edt(~sea) / GP


@functools.lru_cache(None)
def pond_edge():
    w = np.isin(ground(), (POND, SALT))
    return ndi.distance_transform_edt(w) / GP


@functools.lru_cache(None)
def roofmat():
    return np.asarray(Image.open(F.DATA / "roof.png"))


@functools.lru_cache(None)
def veg():
    return np.asarray(Image.open(F.DATA / "veg.png"))


@functools.lru_cache(None)
def trees_raw():
    return json.loads((F.DATA / "trees.json").read_text(encoding="utf-8"))


def at(G, x, y):
    gx, gy = g(x, y)
    return G[int(np.clip(gy, 0, GH - 1)), int(np.clip(gx, 0, GW - 1))]


def sample(arr, X, Y, order=1):
    """Rasterfeld an Weltpixeln X, Y (Arrays) abtasten."""
    k = GP / F.PPM
    return ndi.map_coordinates(arr, [Y * k - 0.5 + k / 2, X * k - 0.5 + k / 2], order=order, mode="nearest")
