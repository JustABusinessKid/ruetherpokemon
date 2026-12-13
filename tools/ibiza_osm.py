"""Ibiza-Vorschau v2: Kachelkarte des Resorts aus echten OpenStreetMap-Grundrissen (© OpenStreetMap-Mitwirkende, ODbL).
Quelle: docs/superpowers/research/ibiza-osm.json (Ausschnitt, mit --refresh neu aus Overpass). Ergebnis: js/quest/ibiza.js.
1 Kachel = RES Meter. Zeichen (Thema 'resort', js/quest/draw.js): # Gebaeude, w Pool, W Meer/Salinen, : Sand, , Rasen,
. Pflaster/Fussweg, _ Asphalt (Strassen, Parkplaetze), + Sportplatz, = Holzdeck, ~ Liege (begehbar), T Palme, H Gebuesch.
Ortsnamen: Lage aus dem offiziellen Resortplan 2026, per Passpunkten (Pools, Kreisel) auf die OSM-Koordinaten umgerechnet.
Aufruf: python -X utf8 tools/ibiza_osm.py [--refresh]"""
import json, math, pathlib, sys, urllib.parse, urllib.request
from PIL import Image, ImageDraw
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import ibiza_inside as inside

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "docs/superpowers/research/ibiza-osm.json"
S, W, N, E = 38.87505, 1.39770, 38.88020, 1.40520
RES = 2.5
MLAT, MLON = 111_320.0, 111_320.0 * math.cos(math.radians(38.878))
WT, HT = round((E - W) * MLON / RES), round((N - S) * MLAT / RES)


def refresh():
    q = f"[out:json][timeout:60];(way({S},{W},{N},{E});node({S},{W},{N},{E})[amenity];);out geom tags;"
    for url in ("https://overpass.private.coffee/api/interpreter", "https://overpass-api.de/api/interpreter"):
        try:
            data = urllib.request.urlopen(url, urllib.parse.urlencode({"data": q}).encode(), timeout=120).read()
            d = json.loads(data)
            keep = [e for e in d["elements"] if e.get("tags")]
            SRC.write_text(json.dumps({"attribution": "© OpenStreetMap contributors, ODbL", "elements": keep}, ensure_ascii=False), encoding="utf-8")
            return
        except Exception as ex:  # naechster Server
            print("Overpass", url, ex)
    sys.exit("kein Overpass erreichbar")


def tile(lat, lon):
    return ((lon - W) * MLON / RES, (N - lat) * MLAT / RES)


def main():
    if "--refresh" in sys.argv or not SRC.exists():
        refresh()
    els = json.loads(SRC.read_text(encoding="utf-8"))["elements"]
    ways = [e for e in els if e["type"] == "way" and "geometry" in e]
    K = 4  # Unterabtastung: Klassen erst fein zeichnen, dann je Kachel die haeufigste
    cls = Image.new("L", (WT * K, HT * K), 0)
    d = ImageDraw.Draw(cls)
    P = lambda g: [(x * K, y * K) for x, y in (tile(p["lat"], p["lon"]) for p in g)]
    closed = lambda g: len(g) > 3 and g[0] == g[-1]
    ORDER = []  # (Rang, Klasse, Form, Geometrie, Breite in m)
    for e in ways:
        t, g = e["tags"], e["geometry"]
        if t.get("tourism") == "hotel" or t.get("leisure") == "nature_reserve":
            if closed(g) and t.get("tourism") == "hotel": ORDER.append((1, 1, "poly", g, 0))
        if t.get("natural") == "beach" or t.get("leisure") == "beach_resort": ORDER.append((2, 2, "poly", g, 0))
        if t.get("natural") == "water" or t.get("landuse") == "salt_pond": ORDER.append((3, 4, "poly", g, 0))
        if t.get("natural") in ("scrub", "wood"): ORDER.append((1, 11, "poly", g, 0))
        if t.get("amenity") in ("parking",) and closed(g): ORDER.append((4, 5, "poly", g, 0))
        hw = t.get("highway")
        if hw in ("tertiary", "residential", "service", "track"): ORDER.append((5, 5, "line", g, {"tertiary": 8, "residential": 6, "service": 4, "track": 3}[hw]))
        if hw in ("footway", "path", "corridor"): ORDER.append((6, 6, "line", g, 2.5))
        if t.get("leisure") == "pitch" and closed(g): ORDER.append((7, 7, "poly", g, 0))
        if t.get("surface") == "wood" and closed(g): ORDER.append((7, 10, "poly", g, 0))
        if t.get("leisure") == "swimming_pool" and closed(g): ORDER.append((8, 8, "poly", g, 0))
        if "building" in t and closed(g): ORDER.append((9, 9, "poly", g, 0))
    for _, c, kind, g, wd in sorted(ORDER, key=lambda o: o[0]):
        pts = P(g)
        if kind == "poly": d.polygon(pts, fill=c)
        else: d.line(pts, fill=c, width=max(1, round(wd / RES * K)), joint="curve")
    # Meer: OSM-Kuestenlinie laeuft hier von Sued nach Nord, Land links, also Meer rechts davon: Polygon bis weit nach Osten schliessen
    for e in ways:
        if e["tags"].get("natural") == "coastline":
            g = e["geometry"]
            d.polygon(P(g) + P([{"lat": g[-1]["lat"], "lon": E + 0.01}, {"lat": g[0]["lat"], "lon": E + 0.01}]), fill=3)
    for _, c, kind, g, wd in sorted(ORDER, key=lambda o: o[0]):  # Stege, Strandbars usw. bleiben ueber dem Wasser
        if c in (9, 10) and kind == "poly": d.polygon(P(g), fill=c)
    px = cls.load()
    # je Kachel die haeufigste Klasse
    grid = [[0] * WT for _ in range(HT)]
    for ty in range(HT):
        for tx in range(WT):
            cnt = {}
            for yy in range(ty * K, ty * K + K):
                for xx in range(tx * K, tx * K + K):
                    c = px[xx, yy]; cnt[c] = cnt.get(c, 0) + 1
            # duenne Wege gewinnen, sobald sie die Kachel zu einem Viertel treffen
            c = max(cnt, key=cnt.get)
            for thin in (6, 5):
                if cnt.get(thin, 0) * 4 >= K * K and c not in (8, 9): c = thin
            grid[ty][tx] = c
    CH = {0: ",", 1: ",", 2: ":", 3: "W", 4: "W", 5: "_", 6: ".", 7: "+", 8: "w", 9: "#", 10: "=", 11: ","}
    rows = [[CH[grid[y][x]] for x in range(WT)] for y in range(HT)]
    h = lambda x, y, k=0: ((x * 73856093) ^ (y * 19349663) ^ (k * 83492791)) % 1000 / 1000
    inb = lambda x, y: 0 < x < WT - 1 and 0 < y < HT - 1
    def near(x, y, r, chars):
        return any(inb(x + dx, y + dy) and rows[y + dy][x + dx] in chars for dx in range(-r, r + 1) for dy in range(-r, r + 1) if dx * dx + dy * dy <= r * r)
    # Pooldecks: 1 Kachel Pflaster um jeden Pool, Liegen in Reihen im Ring 2–4 Kacheln (nicht auf Wegen, nicht vor Tueren)
    for y in range(1, HT - 1):
        for x in range(1, WT - 1):
            if rows[y][x] in ",." and near(x, y, 1, "w"): rows[y][x] = "."
    for y in range(1, HT - 1):
        for x in range(1, WT - 1):
            if rows[y][x] == "," and near(x, y, 4, "w") and not near(x, y, 1, "w#._") and x % 2 == 0 and y % 3 != 2: rows[y][x] = "~"
    # Strand: Liegenreihen 6–20 m vom Wasser, alle 3 Kacheln eine Reihe, Paare mit Luecke
    for y in range(1, HT - 1):
        for x in range(1, WT - 1):
            if rows[y][x] == ":" and near(x, y, 8, "W") and not near(x, y, 2, "W") and y % 3 == 0 and x % 4 in (0, 1): rows[y][x] = "~"
    # Palmen im Rasen der Resorts, Gebuesch draussen; nie direkt an Wegen und Gebaeuden
    for y in range(1, HT - 1):
        for x in range(1, WT - 1):
            c0 = grid[y][x]
            if rows[y][x] != ",": continue
            if c0 == 1 and h(x, y) < 0.06 and not near(x, y, 1, "._#~w"): rows[y][x] = "T"
            elif c0 in (0, 11) and h(x, y, 1) < (0.35 if c0 == 11 else 0.12) and not near(x, y, 1, "._#"): rows[y][x] = "H"
    for y in range(HT):
        rows[y][0] = rows[y][-1] = "#"
    rows[0] = rows[-1] = ["#"] * WT
    # Passpunkte Plan 2026 (Pixel) -> Kacheln: Pools B, D, E, F, C und der Kreisel (Bushaltestelle)
    ctrl = [((290, 485), (38.87627, 1.40080)), ((470, 490), (38.87684, 1.40152)), ((467, 552), (38.87662, 1.40185)),
            ((547, 191), (38.87817, 1.40029)), ((828, 385), (38.87858, 1.40270)), ((620, 272), (38.87804, 1.40139))]
    A = [[px_[0], px_[1], 1] for px_, _ in ctrl]
    def lsq(col):
        # Normalgleichungen 3x3 fuer x' = a*x + b*y + c
        import itertools
        M = [[sum(A[k][i] * A[k][j] for k in range(len(A))) for j in range(3)] for i in range(3)]
        v = [sum(A[k][i] * col[k] for k in range(len(A))) for i in range(3)]
        # Gauss
        for i in range(3):
            p = M[i][i]
            for j in range(i + 1, 3):
                f = M[j][i] / p
                M[j] = [M[j][k] - f * M[i][k] for k in range(3)]; v[j] -= f * v[i]
        out = [0, 0, 0]
        for i in (2, 1, 0):
            out[i] = (v[i] - sum(M[i][k] * out[k] for k in range(i + 1, 3))) / M[i][i]
        return out
    tx_ = [tile(lat, lon)[0] for _, (lat, lon) in ctrl]
    ty_ = [tile(lat, lon)[1] for _, (lat, lon) in ctrl]
    ax, ay = lsq(tx_), lsq(ty_)
    err = max(math.hypot(ax[0] * p[0] + ax[1] * p[1] + ax[2] - a, ay[0] * p[0] + ay[1] * p[1] + ay[2] - b) for (p, _), a, b in zip(ctrl, tx_, ty_))
    T = lambda x, y: (round(ax[0] * x + ax[1] * y + ax[2], 1), round(ay[0] * x + ay[1] * y + ay[2], 1))
    LABELS = [
        (262, 245, "Rezeption Palace · Salinas · Piacere"), (233, 300, "La Sal"), (352, 305, "Shop"), (326, 358, "Xtra Time"),
        (250, 420, "Flügel 2000"), (290, 485, "Pool Palace"), (335, 543, "Bossa"), (400, 505, "Flügel 3000"), (470, 490, "Ovalada"),
        (467, 552, "Kinderpool"), (505, 578, "Shake It!"), (545, 505, "Flügel 4000"), (420, 650, "Flügel 5000"), (510, 625, "Portofino"),
        (460, 300, "The Stage"), (412, 290, "La Gavina"), (485, 359, "Kongresszentrum"), (605, 445, "Brücke"),
        (430, 125, "Zentropia Spa · Gym"), (478, 105, "La Doña"), (478, 140, "Il Palazzo"), (545, 160, "Baby · Mini · Junior Club"),
        (547, 191, "Wasserpark"), (577, 205, "Toni Go's Shack"), (300, 70, "Fußball"), (345, 70, "Multisport"), (385, 60, "Tennis"),
        (620, 272, "Kreisel · Bus"), (790, 250, "Rezeption White Island"), (810, 277, "Savina"), (780, 300, "Sa Prunera"),
        (782, 322, "Sa Figuera"), (768, 340, "First, Wine"), (873, 270, "Flügel 8000 · Shop"), (712, 337, "Flügel 7000"),
        (920, 375, "Flügel 9000"), (768, 452, "Flügel 6000"), (828, 385, "Pool White Island"), (855, 452, "Olivera"),
        (960, 295, "Minigolf"), (672, 532, "Tennis"),
    ]
    labels = [[*T(x, y), t] for x, y, t in LABELS]
    # Tueren: je Gebaeude mit Innenkarte eine Tuer auf dem begehbaren Feld neben der Wand, das dem Ortsnamen am naechsten liegt
    DOOR = {"Rezeption Palace · Salinas · Piacere": "lobby-palace", "La Sal": "la-sal", "Shop": "shop", "Xtra Time": "xtra-time",
            "Kongresszentrum": "kongress", "Zentropia Spa · Gym": "spa", "La Doña": "la-dona", "Il Palazzo": "il-palazzo",
            "Rezeption White Island": "savina", "Sa Prunera": "sa-prunera", "First, Wine": "first-wine", "Portofino": "portofino",
            "Flügel 2000": "wing", "Flügel 3000": "wing", "Flügel 4000": "wing", "Flügel 5000": "wing", "Flügel 6000": "wing",
            "Flügel 7000": "wing", "Flügel 8000 · Shop": "wing", "Flügel 9000": "wing"}
    CHARS = iter("abcdefghjlmnopqrstuvyz0123456789")
    legend = {}
    for lx, ly, t in labels:
        if t not in DOOR: continue
        best = None
        for y in range(1, HT - 1):
            for x in range(1, WT - 1):
                if rows[y][x] not in ",._:=+" or not any(rows[y + b][x + a] == "#" for a, b in ((0, -1), (0, 1), (-1, 0), (1, 0))): continue
                dd = (x - lx) ** 2 + (y - ly) ** 2
                if dd < 14 ** 2 and (best is None or dd < best[0]): best = (dd, x, y)
        if not best: print("keine Tuer fuer", t); continue
        ch = next(CHARS)
        rows[best[2]][best[1]] = ch
        legend[ch] = {"art": "q-tuerschild", "name": f"Eingang {t}", "ms": 300, "n": 1e9, "cd": 600, "enter": DOOR[t], "quiet": True}
    # Start: Fussmatte am Kreisel vor der Palace-Einfahrt; Ziel Z am Strand
    sx, sy = (round(v) for v in tile(38.87800, 1.40128))
    def free(x, y): return inb(x, y) and rows[y][x] in ",._:+="
    for r in range(0, 12):
        cand = [(sx + dx, sy + dy) for dx in range(-r, r + 1) for dy in range(-r, r + 1) if all(free(sx + dx + a, sy + dy + b) for a in (0, 1) for b in (0, 1))]
        if cand: sx, sy = cand[0]; break
    for a in (0, 1):
        for b in (0, 1): rows[sy + b][sx + a] = "P"
    zx, zy = (round(v) for v in tile(38.87835, 1.40360))
    for r in range(0, 20):
        cand = [(zx + dx, zy + dy) for dx in range(-r, r + 1) for dy in range(-r, r + 1) if inb(zx + dx, zy + dy) and rows[zy + dy][zx + dx] == ":"]
        if cand: zx, zy = cand[0]; break
    rows[zy][zx] = "Z"
    mission = {
        "id": "ibiza-preview", "name": "Playa Rüther (Vorschau)", "place": "Ibiza, Playa d'en Bossa", "theme": "resort",
        "timeMs": None, "nofight": True, "mirror": False, "objective": {"type": "reach", "label": "Erkunden"},
        "intro": f"Vorschau fürs August-Update: das ganze Resort nach echten Grundrissen (OpenStreetMap), {RES:g} m je Feld. Gebäude sind noch nicht begehbar.",
        "hint": "Tippen = hinlaufen, zwei Finger oder +/− = zoomen, Karte = Übersicht.",
        "texts": {"success": "Fertig erkundet.", "fail": "Vorschau beendet."},
        "labels": labels, "legend": legend,
        "layouts": [{"id": "resort", "name": "Resort (OSM)", "gate": [sx, sy], "map": ["".join(r) for r in rows],
                     "variants": [{"id": "leer", "name": "Leer", "desc": "Ohne Gäste", "enemies": []}]}],
    }
    js = ("// Erzeugt von tools/ibiza_osm.py aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL). Nicht von Hand ändern.\n"
          "// Debug „Ibiza erkunden“: freie Vorschau der Open-World-Karte fürs August-Update, ohne Gegner, ohne Belohnung.\n"
          f"export default {json.dumps(mission, ensure_ascii=False)};\n"
          f"// Innenkarten (tools/ibiza_inside.py), Schlüssel = enter der Türen\nexport const INTERIORS = {json.dumps(inside.build(), ensure_ascii=False)};\n")
    (ROOT / "js/quest/ibiza.js").write_text(js, encoding="utf-8")
    prev = Image.new("RGB", (WT, HT))
    COL = {",": (120, 170, 90), ":": (236, 214, 160), "W": (40, 110, 170), "w": (70, 200, 230), "#": (230, 225, 215), "_": (90, 90, 96),
           ".": (200, 195, 185), "+": (190, 110, 80), "=": (160, 110, 60), "~": (250, 250, 250), "T": (40, 120, 50), "H": (70, 110, 60), "P": (255, 200, 0), "Z": (255, 0, 0)}
    for y in range(HT):
        for x in range(WT): prev.putpixel((x, y), COL.get(rows[y][x], (255, 0, 255)))
    prev.resize((WT * 3, HT * 3), Image.NEAREST).save(ROOT / "docs/superpowers/research/ibiza-karten/09-kachelkarte-osm.png")
    print(f"{WT} x {HT} Kacheln, Passpunkt-Fehler max {err:.1f} Kacheln, Start {sx},{sy}, Ziel {zx},{zy}")


if __name__ == "__main__":
    main()
