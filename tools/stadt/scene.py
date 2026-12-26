"""Szenenmodell der Stadtkarte: Bodenklassen als Raster (4 Zellen je Meter) aus OSM, den Vierteln und plan.py, dazu Hoehen, Haeuser
(gestutzte Grundrisse), Mauern und das Wegenetz. Alles deterministisch; Zeichner (render.py) und Spieldaten (game.py) fragen nur ab.
Grundrisse und Wege: © OpenStreetMap-Mitwirkende, ODbL. Hoehen: MDT05 des IGN Spanien (CC BY 4.0, scne.es), als data/hoehe.png."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import frame as F, viertel as V

GP = 4                                   # Rasterzellen je Meter
GW, GH = round((F.X1 - F.X0) * GP), round((F.Y1 - F.Y0) * GP)
NAMES = "WASSER KAI PROMENADE GASSE PLATZ TREPPE RAMPE STRASSE MAUER MAUERKRONE BOLLWERK GEBAEUDE HOF GRUEN HANG FELS STEG PFAD SOCKEL".split()
WASSER, KAI, PROMENADE, GASSE, PLATZ, TREPPE, RAMPE, STRASSE, MAUER, MAUERKRONE, BOLLWERK, GEBAEUDE, HOF, GRUEN, HANG, FELS, STEG, PFAD, SOCKEL = range(19)
BEGEHBAR = (KAI, PROMENADE, GASSE, PLATZ, TREPPE, RAMPE, STRASSE, MAUERKRONE, BOLLWERK, STEG, PFAD)
FEST = (MAUER, GEBAEUDE, SOCKEL)          # SOCKEL = Grundflaeche eines Denkmals (Obelisk, Standbild, Leuchtfeuer): fest, wird als Platz gefuellt
# Name der Klasse fuer k_boden.fuelle (BOLLWERK wird wie mauerkrone gefuellt, STEG zeichnet k_hafen, PFAD = heller Trampelpfad auf hang)
FUELLE = {WASSER: "wasser", KAI: "kai", PROMENADE: "promenade", GASSE: "gasse", PLATZ: "platz", TREPPE: "treppe", RAMPE: "rampe", STRASSE: "strasse",
          MAUERKRONE: "mauerkrone", BOLLWERK: "mauerkrone", HOF: "hof", GRUEN: "gruen", HANG: "hang", FELS: "fels", STEG: "kai", PFAD: "hang", SOCKEL: "platz"}
STUFE_M = 3.0                            # Meter je Hoehenstufe
BREIT = {GASSE: 5.2, TREPPE: 5.2, RAMPE: 6.0, PROMENADE: 5.2, PFAD: 4.6, STEG: 4.4, MAUERKRONE: 5.2, PLATZ: 5.2}     # Wege: Breite in Metern (mindestens 2 Felder)
W_STR = {"tertiary": 9.0, "tertiary_link": 7.0, "residential": 6.6, "unclassified": 6.6, "living_street": 6.0, "service": 5.2}
SEEN = [(80, 380), (-200, 350), (-440, 0), (-450, -290), (-440, 250)]      # Punkte im Wasser (Hafenbecken beiderseits der Pier, Meer im Osten und oben)


def g(x, y):
    return (x - F.X0) * GP, (y - F.Y0) * GP


def _stand():
    """Pruefsumme der Quellen: aendert sich etwas an Rahmen, Vierteln, Plan, Szene, OSM oder Hoehen, wird neu gerechnet"""
    import hashlib, pathlib
    h = hashlib.sha256(); d = pathlib.Path(__file__).resolve().parent
    for f in (d / "frame.py", d / "viertel.py", d / "plan.py", d / "scene.py", d / "data/hoehe.png", F.ROOT / "docs/superpowers/research/stadt-osm.json"): h.update(f.read_bytes())
    return h.hexdigest()[:16]


def platte(fn):
    """Ergebnis (numpy) im Temp-Ordner merken, solange die Quellen gleich bleiben: spart je Aufruf rund 20 Sekunden"""
    @functools.lru_cache(None)
    def wrap():
        import pathlib, tempfile
        f = pathlib.Path(tempfile.gettempdir()) / f"stadt-{_stand()}-{fn.__name__}.npy"
        if f.exists():
            try: return np.load(f)
            except Exception: pass
        a = fn()
        try: np.save(f, a)
        except Exception: pass
        return a
    wrap.__doc__ = fn.__doc__
    return wrap


class Canvas:
    """Klassenbild im Raster, gezeichnet aus Meter-Koordinaten."""
    def __init__(self, fill=0):
        self.im = Image.new("L", (GW, GH), fill)
        self.d = ImageDraw.Draw(self.im)

    def poly(self, pts, v):
        if len(pts) > 2: self.d.polygon([g(*p) for p in pts], fill=v)

    def line(self, pts, v, width_m):
        w = max(1, round(width_m * GP))
        q = [g(*p) for p in pts]
        self.d.line(q, fill=v, width=w, joint="curve")
        r = w / 2
        for x, y in q:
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


def nodes(pred):
    return [o for o in osm() if "node" in o and pred(o["tags"])]


def mask_poly(polys):
    c = Canvas()
    for p in polys: c.poly(p, 255)
    return c.arr() > 0


def at(G, x, y):
    gx, gy = g(x, y)
    return G[int(np.clip(gy, 0, GH - 1)), int(np.clip(gx, 0, GW - 1))]


def sample(arr, X, Y, order=1):
    """Rasterfeld an Weltpixeln X, Y (Arrays) abtasten."""
    k = GP / F.PPM
    return ndi.map_coordinates(arr, [Y * k - 0.5 + k / 2, X * k - 0.5 + k / 2], order=order, mode="nearest")


# ------------------------------------------------------------ Hoehen ------------------------------------------------------------
@functools.lru_cache(None)
def hoehe_feld():
    """Meter ueber dem Meer je Feld (HT x WT), aus dem Hoehenmodell, leicht geglaettet; Wasser = 0"""
    h = np.asarray(Image.open(F.DATA / "hoehe.png")).astype(np.float32)
    assert h.shape == (F.HT, F.WT), "data/hoehe.png passt nicht zum Rahmen (python tools/stadt/vorlage/hoehe.py neu laufen lassen)"
    return ndi.gaussian_filter(h, 0.8)


@functools.lru_cache(None)
def stufe_feld():
    """Hoehenstufe je Feld: 0 = Hafen (unter 1,5 m), dann je 3 m eine Stufe (Kathedralplatz 26, Burg 27 bis 28)"""
    return np.round(hoehe_feld() / STUFE_M).astype(np.uint8)


def hoehe(x, y):
    """Meter ueber dem Meer an einer Stelle (Meter im Rahmen), linear zwischen den Feldern"""
    tx, ty = F.m2t(x, y)
    return float(ndi.map_coordinates(hoehe_feld(), [[ty - 0.5], [tx - 0.5]], order=1, mode="nearest")[0])


# ------------------------------------------------------------ Wasser, Mauern ------------------------------------------------------------
@functools.lru_cache(None)
def wasser():
    """Meer und Hafenbecken: von den Seepunkten aus geflutet, die Kuestenlinie haelt auf; Stege liegen darueber"""
    c = Canvas()
    for o in ways(lambda t: t.get("natural") == "coastline"): c.line(o["m"], 255, 0.75)
    frei = c.arr() == 0
    lab, n = ndi.label(frei)
    keep = {int(at(lab, x, y)) for x, y in SEEN} - {0}
    w = np.isin(lab, list(keep))
    return ndi.binary_dilation(w, structure=disk(2)) & ~mask_poly([o["m"] for o in ways(lambda t: "building" in t) if closed(o["m"])])


@functools.lru_cache(None)
def ring_innen():
    return mask_poly([V.ring()])


@functools.lru_cache(None)
def mauern():
    """Mauern als Linienzuege: art 'stadtmauer' (Ring, Aussenkante der Krone) | 'stuetzmauer' | 'mauer'; hoch = Meter je Punkt
    (Stadtmauer: Unterschied zwischen Krone innen und Fuss aussen aus dem Hoehenmodell plus 3 m, mindestens 6, hoechstens 25 m; geschaetzt),
    tief = Tiefe der geboeschten Wand im Grundriss (Meter, nach aussen), aussen = +1/-1 (Seite links/rechts der Laufrichtung)."""
    import plan
    out = []
    rin = ring_innen()
    for o in ways(lambda t: t.get("barrier") in ("city_wall", "wall", "retaining_wall")):
        if o["id"] in plan.DROP_MAUERN: continue
        m = o["m"]; t = o["tags"]
        art = "stadtmauer" if t.get("barrier") == "city_wall" else "stuetzmauer" if t.get("barrier") == "retaining_wall" else "mauer"
        hoch = []; seiten = 0
        for i, p in enumerate(m):
            a, b = m[max(0, i - 1)], m[min(len(m) - 1, i + 1)]
            L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L
            hl, hr = hoehe(p[0] + nx * 9, p[1] + ny * 9), hoehe(p[0] - nx * 9, p[1] - ny * 9)
            if art == "stadtmauer":
                il = bool(at(rin, p[0] + nx * 4, p[1] + ny * 4)); ir = bool(at(rin, p[0] - nx * 4, p[1] - ny * 4))
                s = -1 if il and not ir else 1 if ir and not il else (1 if hl < hr else -1)     # aussen = nicht im Ring, sonst die tiefere Seite
                hoch.append(round(min(25.0, max(6.0, abs(hl - hr) + 3.0)), 1)); seiten += s
            else:
                hoch.append(round(min(6.0, max(1.2, abs(hl - hr))), 1)); seiten += 1 if hl < hr else -1
        aus = 1 if seiten >= 0 else -1
        tief = round(min(7.0, max(2.4, 0.3 * (sum(hoch) / len(hoch)))), 1) if art == "stadtmauer" else 1.2
        out.append(dict(id=o["id"], art=art, m=m, hoch=hoch, tief=tief, aussen=aus, name=t.get("name")))
    for i, (pts, h) in enumerate(plan.EXTRA_MAUERN):
        out.append(dict(id=f"x{i}", art="stuetzmauer", m=list(pts), hoch=[h] * len(pts), tief=1.2, aussen=1, name=None))
    return out


@functools.lru_cache(None)
def mauer_maske(nur_stadtmauer=False):
    """Grundflaeche aller Mauern: Stadtmauer als Band von der Kronenlinie nach aussen (Boeschung), dazu 1 m Bruestung; die uebrigen 1,2 m breit"""
    c = Canvas()
    for w in mauern():
        m = w["m"]
        if w["art"] != "stadtmauer":
            if not nur_stadtmauer: c.line(m, 255, 1.2)
            continue
        c.line(m, 255, 2.0)
        for a, b in zip(m, m[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 0.01: continue
            nx, ny = -(b[1] - a[1]) / L * w["aussen"], (b[0] - a[0]) / L * w["aussen"]
            t = w["tief"]
            c.poly([a, b, (b[0] + nx * t, b[1] + ny * t), (a[0] + nx * t, a[1] + ny * t)], 255)
        for p in m: c.d.ellipse([g(p[0] - w["tief"] * 0.6, p[1] - w["tief"] * 0.6), g(p[0] + w["tief"] * 0.6, p[1] + w["tief"] * 0.6)], fill=255)
    return c.arr() > 0


# ------------------------------------------------------------ Wege ------------------------------------------------------------
@functools.lru_cache(None)
def wege():
    """Wegenetz: jede OSM-Linie mit highway, dazu Stege und die Wege aus plan.py. -> [dict(id, m, kl, breit, name, hw)]
    Klasse nach Art und Viertel: Fahrstrassen in west und mauer sind STRASSE, am Hafen PROMENADE, in der Altstadt GASSE; Fusswege am Hafen und im
    Westen PROMENADE (Gehsteig), Trampelpfade am Hang PFAD, Wege innen an der Stadtmauer MAUERKRONE."""
    import plan
    out = []
    wall = ndi.distance_transform_edt(~_ringlinie()) < 7 * GP
    rin = ring_innen()
    for o in ways(lambda t: "highway" in t):
        t = o["tags"]; hw = t["highway"]; m = o["m"]
        if o["id"] in plan.DROP_WEGE or hw in ("construction", "proposed", "platform", "elevator") or t.get("area") == "yes": continue
        if closed(m) and hw == "pedestrian": continue                       # Flaechen: siehe ground()
        mid = m[len(m) // 2]
        if not (F.X0 - 5 < mid[0] < F.X1 + 5 and F.Y0 - 5 < mid[1] < F.Y1 + 5) and not any(F.X0 < p[0] < F.X1 and F.Y0 < p[1] < F.Y1 for p in m): continue
        vi = V.von(*mid)
        if o["id"] in plan.WEG_KLASSE: kl = plan.WEG_KLASSE[o["id"]]
        elif hw == "steps": kl = TREPPE
        elif hw in W_STR: kl = STRASSE if vi in ("west", "mauer") else PROMENADE if vi == "hafen" else GASSE
        elif hw in ("path", "track") and vi == "mauer" and not at(rin, *mid): kl = PFAD
        elif vi in ("hafen", "west"): kl = PROMENADE
        else: kl = GASSE
        if kl in (GASSE, PFAD, PROMENADE) and at(rin, *mid) and sum(bool(at(wall, *p)) for p in m) >= 0.7 * len(m): kl = MAUERKRONE
        out.append(dict(id=o["id"], m=m, kl=kl, breit=W_STR[hw] if kl == STRASSE and hw in W_STR else BREIT.get(kl, 5.2), name=t.get("name"), hw=hw))
    for o in ways(lambda t: t.get("man_made") == "pier"):
        if not closed(o["m"]) and o["id"] not in plan.DROP_WEGE: out.append(dict(id=o["id"], m=o["m"], kl=STEG, breit=BREIT[STEG], name=None, hw="pier"))
    for i, (pts, kl, name) in enumerate(plan.EXTRA_WEGE):
        out.append(dict(id=f"x{i}", m=list(pts), kl=kl, breit=BREIT.get(kl, 5.2), name=name, hw="plan"))
    return out


def _ringlinie():
    c = Canvas(); c.line(V.ring(), 255, 0.5)
    return c.arr() > 0


# ------------------------------------------------------------ Haeuser ------------------------------------------------------------
@functools.lru_cache(None)
def haeuser_roh():
    import plan
    out = [dict(id=o["id"], m=o["m"], tags=o["tags"]) for o in ways(lambda t: "building" in t and t.get("building") != "roof") if closed(o["m"]) and o["id"] not in plan.DROP_HAEUSER]
    out += [dict(id=o["id"], m=o["m"], tags=plan.ALS_HAUS[o["id"]]) for o in osm() if "m" in o and o["id"] in plan.ALS_HAUS]
    out += [dict(id=f"x{i}", m=list(p) + [p[0]], tags=dict(t)) for i, (p, t) in enumerate(plan.EXTRA_HAEUSER)]
    return [b for b in out if any(F.X0 < p[0] < F.X1 and F.Y0 < p[1] < F.Y1 for p in b["m"])]


def _platz_polys():
    import plan
    out = [o["m"] for o in ways(lambda t: (t.get("place") == "square" or (t.get("highway") in ("pedestrian", "footway", "service") and (t.get("area") == "yes" or t.get("highway") == "pedestrian"))) and "building" not in t) if closed(o["m"]) and o["id"] not in plan.DROP_WEGE]
    return out + [list(p) for p, kl in plan.EXTRA_FLAECHEN if kl == PLATZ]


@platte
def haus_nr():
    """Nummer des Hauses je Rasterzelle (0 = keins, i + 1 = haeuser_roh()[i]), schon um Wege und Plaetze gestutzt"""
    im = Image.new("I", (GW, GH), 0); d = ImageDraw.Draw(im)
    for i, b in enumerate(haeuser_roh()): d.polygon([g(*p) for p in b["m"]], fill=i + 1)
    L = np.asarray(im).astype(np.int32).copy()
    lanes = Canvas()
    for w in wege(): lanes.line(w["m"], 255, w["breit"])                 # Haeuser weichen jedem Weg in seiner Breite (Plaetzen nicht)
    L[lanes.arr() > 0] = 0
    return L


def _umriss(mask, x0, y0):
    """Aeusserer Umriss einer Zellenmaske als Polygon in Metern (Kanten zwischen Zelle und Nicht-Zelle, verkettet, laengste Schleife)"""
    m = np.pad(mask, 1); nxt = {}
    ys, xs = np.nonzero(m)
    for y, x in zip(ys.tolist(), xs.tolist()):
        if not m[y - 1, x]: nxt.setdefault((x, y), []).append((x + 1, y))
        if not m[y, x + 1]: nxt.setdefault((x + 1, y), []).append((x + 1, y + 1))
        if not m[y + 1, x]: nxt.setdefault((x + 1, y + 1), []).append((x, y + 1))
        if not m[y, x - 1]: nxt.setdefault((x, y + 1), []).append((x, y))
    best = []
    while nxt:
        s = next(iter(nxt)); loop = [s]; cur = s
        while True:
            lst = nxt.get(cur)
            if not lst: break
            n = lst.pop();
            if not lst: del nxt[cur]
            if n == s: break
            loop.append(n); cur = n
        if len(loop) > len(best): best = loop
    return [((x - 1 + x0) / GP + F.X0, (y - 1 + y0) / GP + F.Y0) for x, y in best]


def _dp(pts, tol):
    """Douglas-Peucker auf einem geschlossenen Zug"""
    if len(pts) < 5: return pts
    def rec(a, b):
        if b <= a + 1: return []
        ax, ay = pts[a]; bx, by = pts[b % len(pts)]; L = math.hypot(bx - ax, by - ay) or 1e-9
        k, dm = -1, tol
        for i in range(a + 1, b):
            d = abs((pts[i][0] - ax) * (by - ay) - (pts[i][1] - ay) * (bx - ax)) / L
            if d > dm: k, dm = i, d
        return rec(a, k) + [k] + rec(k, b) if k >= 0 else []
    far = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
    idx = [0] + rec(0, far) + [far] + rec(far, len(pts))
    return [pts[i] for i in idx]


@functools.lru_cache(None)
def haeuser():
    """Haeuser mit gestutztem Grundriss. -> [dict(id (OSM-Nummer, bei geteilten Haeusern 'nr-1' …), osm, m (Polygon in Metern, geschlossen),
    flaeche (m2), mitte, viertel, hoehe (Meter ueber dem Meer an der Mitte), stufe, art (OSM building), name, gestutzt (Anteil, der Wegen wich))]"""
    L = haus_nr(); roh = haeuser_roh(); out = []
    obj = ndi.find_objects(L)
    for i, b in enumerate(roh):
        sl = obj[i] if i < len(obj) else None
        if sl is None: continue
        mk = L[sl] == i + 1
        ganz = abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(b["m"], b["m"][1:]))) / 2
        lab, n = ndi.label(mk)
        teile = [(int((lab == k).sum()), k) for k in range(1, n + 1)]
        teile = [t for t in sorted(teile, reverse=True) if t[0] >= 10 * GP * GP]         # Reste unter 10 m2 entfallen
        for j, (cells, k) in enumerate(teile):
            um = _dp(_umriss(lab == k, sl[1].start, sl[0].start), 0.35)
            if len(um) < 3: continue
            ys, xs = np.nonzero(lab == k)
            mx, my = (xs.mean() + sl[1].start + 0.5) / GP + F.X0, (ys.mean() + sl[0].start + 0.5) / GP + F.Y0
            h = hoehe(mx, my)
            out.append(dict(id=b["id"] if j == 0 else f"{b['id']}-{j}", osm=b["id"], m=[(round(x, 2), round(y, 2)) for x, y in um] + [(round(um[0][0], 2), round(um[0][1], 2))],
                            flaeche=round(cells / GP / GP, 1), mitte=(round(mx, 1), round(my, 1)), viertel=V.von(mx, my), hoehe=round(h, 1), stufe=int(round(h / STUFE_M)),
                            art=b["tags"].get("building"), name=b["tags"].get("name"), gestutzt=round(max(0.0, 1 - sum(c for c, _ in teile) / GP / GP / max(ganz, 1)), 2)))
    return out


@functools.lru_cache(None)
def building_mask():
    """Zellen, auf denen ein Haus steht (nach dem Stutzen, ohne Reste unter 10 m2)"""
    c = Canvas()
    for b in haeuser(): c.poly(b["m"], 255)
    return (c.arr() > 0) & (haus_nr() > 0)


# ------------------------------------------------------------ Boden ------------------------------------------------------------
@platte
def ground():
    """Bodenklasse je Rasterzelle."""
    import plan
    vi = V.raster()
    G = np.full((GH, GW), HANG, np.uint8)
    G[np.isin(vi, (V.MARINA, V.PENYA, V.WEST, V.TOR, V.OBEN))] = HOF
    G[vi == V.HAFEN] = PROMENADE
    c = Canvas(255)
    T = lambda **kw: (lambda t: all(t.get(k) == v for k, v in kw.items()))
    for o in ways(lambda t: t.get("natural") in ("wood", "tree_row") or t.get("leisure") in ("park", "garden") or t.get("landuse") in ("grass", "meadow", "village_green", "flowerbed")):
        if closed(o["m"]): c.poly(o["m"], GRUEN)
    for o in ways(T(natural="bare_rock")): c.poly(o["m"], FELS)
    for o in ways(T(natural="beach")): c.poly(o["m"], FELS)
    for o in ways(T(natural="cliff")): c.line(o["m"], FELS, 3.0)
    R = c.arr(); G[R != 255] = R[R != 255]
    # Bollwerke: begehbare Flaeche oben auf der Mauer
    c = Canvas(255)
    for name, (pts, _) in V.BOLLWERK.items(): c.poly(pts, BOLLWERK)
    R = c.arr(); G[(R != 255)] = BOLLWERK
    # Wasser, Kai, Molen
    W = wasser()
    c = Canvas(255)
    for o in ways(lambda t: t.get("man_made") in ("pier", "breakwater", "quay", "groyne")):
        if closed(o["m"]) and o["id"] not in plan.DROP_FLAECHEN: c.poly(o["m"], KAI)
    R = c.arr()
    G[W] = WASSER
    G[R != 255] = KAI
    hafen = vi == V.HAFEN
    nah = ndi.distance_transform_edt(G != WASSER) / GP          # Abstand zum Wasser (Meter), auf dem Land
    G[(G == PROMENADE) & hafen & (nah < 7)] = KAI
    G[np.isin(vi, (V.PENYA, V.MAUER, V.MARINA)) & (G != WASSER) & (nah < 6) & np.isin(G, (HOF, HANG))] = FELS      # Felsufer ausserhalb des Hafens
    # Plaetze und Flaechen
    c = Canvas(255)
    for pts in _platz_polys(): c.poly(pts, PLATZ)
    for pts, kl in plan.EXTRA_FLAECHEN:
        if kl != SOCKEL: c.poly(pts, kl)
    R = c.arr(); keep = (R != 255) & (G != WASSER); G[keep] = R[keep]
    # Wege: erst Strassen, dann Gehsteig daneben, dann Gassen, Treppen, Rampen
    c = Canvas(255)
    for w in wege():
        if w["kl"] == STRASSE: c.line(w["m"], STRASSE, w["breit"])
    R = c.arr(); st = (R == STRASSE) & (G != WASSER)
    geh = (ndi.distance_transform_edt(~st) < 2.6 * GP) & np.isin(G, (HOF, HANG, GRUEN)) & np.isin(vi, (V.WEST, V.HAFEN, V.MARINA, V.MAUER))
    G[geh] = PROMENADE; G[st] = STRASSE
    c = Canvas(255)
    for kl in (PFAD, PROMENADE, GASSE, MAUERKRONE, STEG, TREPPE, RAMPE):
        for w in wege():
            if w["kl"] == kl: c.line(w["m"], kl, w["breit"])
    R = c.arr()
    keep = (R != 255) & ((G != WASSER) | (R == STEG))
    keep &= ~((G == STRASSE) & np.isin(R, (PROMENADE, PFAD)))            # Gehsteig-Linien ueberdecken die Fahrbahn nicht
    keep &= ~(np.isin(G, (PLATZ, KAI, BOLLWERK)) & np.isin(R, (GASSE, PROMENADE, PFAD, MAUERKRONE)))   # ueber Plaetze, Kai und Bollwerke laufen Wege unsichtbar
    G[keep] = R[keep]
    # Gassen reichen von Hauswand zu Hauswand: Hof, der naeher als 3 m an einem Weg liegt, bekommt dessen Belag (neben Asphalt Gehsteig)
    haus = building_mask()
    weg = np.isin(G, (GASSE, PROMENADE, PLATZ, TREPPE, RAMPE, STRASSE, KAI, MAUERKRONE))
    dist, (iy, ix) = ndi.distance_transform_edt(~weg, return_indices=True)
    rand = (G == HOF) & (dist < 3.0 * GP) & ~haus
    nb = G[iy, ix]
    G[rand] = np.where(nb == STRASSE, PROMENADE, np.where(np.isin(nb, (TREPPE, RAMPE)), GASSE, nb))[rand]
    c = Canvas(255)
    for pts, kl in plan.EXTRA_FLAECHEN:
        if kl == SOCKEL: c.poly(pts, kl)
    R = c.arr(); G[R != 255] = SOCKEL
    # Haeuser (gestutzt) und Mauern; Tore oeffnen die Mauer
    G[haus & (G != WASSER)] = GEBAEUDE
    mm = mauer_maske()
    tor = Canvas()
    for t in plan.TORE: tor.line(t["weg"], 255, t.get("breit", 4.6))
    torm = tor.arr() > 0
    sm = mauer_maske(True)
    mitte = Canvas()
    for w in wege(): mitte.line(w["m"], 255, 3.2)
    frei = np.isin(G, (TREPPE, RAMPE)) | (mitte.arr() > 0) | torm       # Stuetzmauern oeffnen sich, wo ein Weg sie kreuzt (Treppen, Rampen, 3,2 m um die Wegmitte)
    G[mm & ~sm & ~frei & (G != WASSER)] = MAUER
    G[sm & ~torm] = MAUER                                               # die Stadtmauer nur an den Toren
    c = Canvas(255)
    for t in plan.TORE: c.line(t["weg"], t.get("kl", GASSE), t.get("breit", 4.6))
    R = c.arr(); G[R != 255] = R[R != 255]
    return G


@functools.lru_cache(None)
def feldklasse_roh():
    """Bodenklasse je Feld aus dem Raster: fest, wenn Haus und Mauer zusammen ueber 45 % decken; Wasser ab 50 %; sonst die haeufigste Klasse"""
    G = ground(); k = round(F.RES * GP)
    fr = np.stack([(G == i).reshape(F.HT, k, F.WT, k).mean(axis=(1, 3)) for i in range(len(NAMES))])
    out = fr.argmax(axis=0).astype(np.uint8)
    fest = fr[GEBAEUDE] + fr[MAUER] + fr[SOCKEL]
    rest = fr.copy(); rest[[GEBAEUDE, MAUER, SOCKEL, WASSER]] = 0
    geh = rest[list(BEGEHBAR)].sum(axis=0)
    out = rest.argmax(axis=0).astype(np.uint8)
    out[geh >= 0.5 * rest.sum(axis=0)] = np.array(BEGEHBAR, np.uint8)[rest[list(BEGEHBAR)].argmax(axis=0)][geh >= 0.5 * rest.sum(axis=0)]
    out[fr[WASSER] > 0.5] = WASSER
    out[fest > 0.45] = np.where(fr[SOCKEL] > 0.2, SOCKEL, np.where(fr[MAUER] > fr[GEBAEUDE], MAUER, GEBAEUDE))[fest > 0.45]
    return out
