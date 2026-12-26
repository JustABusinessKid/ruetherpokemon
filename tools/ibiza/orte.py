"""Ortsverzeichnis der Ibiza-Welt -> js/ibiza/orte.gen.js. Wird bei jedem Schreiben der Spieldaten (game.write) miterzeugt, einzeln:
`python tools/ibiza/orte.py`. Quelle sind dieselben Daten wie fuer Karte und Kollision, das Verzeichnis kann also nicht von ihr abweichen:
aussen die Objektliste (props.all_props), die Becken, Sportplaetze und Parkbuchten (OSM, features.py) und das Feldraster mit den Tueren
(game.build); innen die Raumplaene (rooms.build): Moebel melden ihre Stellen beim Aufbau selbst (Room.spot in infurn*.py), Teilbereiche
stehen als Room.zone am Plan (rooms_*.py).

ORTE = { id: { name, map: 'out' | Innenraum-id, rect: [x0, y0, x1, y1] (Felder, einschliesslich), kind, tags, teil?, spots } }
- Innen: Ort mit der id des Raums = der ganze Raum; Teilbereiche heissen '<raum>.<bereich>' und tragen teil = '<raum>'.
- Jede Stelle steht bei genau einem Ort: beim kleinsten Bereich, in dessen Rechteck sie liegt.
- Stellen sind [x, y, …] in Feldern der jeweiligen Karte (Kommazahl, Feld = Math.floor). Jede Stelle liegt auf einem zu Fuss erreichbaren
  Feld oder grenzt an eines (auch schraeg): Moebel selbst sind nicht begehbar, der Platz davor schon.
Arten: sitz [x, y(, reihe)] · tisch · theke (Hocker bzw. Stehplatz vor einer Theke) · personal [x, y, rolle] · buffet [x, y, was] · kasse ·
liege [x, y, reihe] (1 = erste Reihe am Becken bzw. am Meer, 0 = einzeln) · tagesbett · bett · belegt (Plaetze aus sitz/theke/liege/
tagesbett/parkplatz/handtuch, auf denen im Bild schon jemand ist bzw. ein Auto steht) · tuer [x, y, ziel] ('out:x,y' = Feld draussen) ·
zimmertuer [x, y, nummer, offen 0|1] · geraet [x, y, was] · regal [x, y, was] · bildschirm [x, y, was, breite, hoehe, vx, vy] (Mitte an der Wand, Groesse in Feldern, davor das naechste erreichbare Feld) · becken [x, y, was] · einstieg ·
dusche · wc · minibar · safe · balkon · aufzug · spind · durchreiche · kuechentuer · buehne [x, y, was] · schirm · handtuch · parkplatz ·
halt · bus · boot [x, y, was] · feld [x, y, sportart] · bahn [x, y, nr] · treff · verkauf · katze · gecko · moewe · muelleimer · turm · aussicht."""
import collections, json, math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, features, noise as N

OUT = F.ROOT / "js/ibiza/orte.gen.js"
WALK = set(".,:_=PZ")
DEBUG = "-v" in sys.argv       # jede verworfene Stelle einzeln nennen


def t(x, y):
    """Meter -> Felder der Aussenkarte (Kommazahl)"""
    return (x - F.X0) / F.RES, (y - F.Y0) / F.RES


def reach(rows, start):
    seen = {tuple(start)}; todo = [tuple(start)]
    while todo:
        x, y = todo.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = x + dx, y + dy
            if (a, b) not in seen and 0 <= b < len(rows) and 0 <= a < len(rows[b]) and rows[b][a] in WALK:
                seen.add((a, b)); todo.append((a, b))
    return seen


def fnv(rows):
    """FNV-1a (32 Bit) ueber das Feldraster: der Test rechnet dasselbe aus js/quest/ibiza.js und merkt so ein veraltetes Verzeichnis"""
    h = 0x811C9DC5
    for ch in "\n".join("".join(r) for r in rows).encode("utf-8"):
        h = ((h ^ ch) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


class Karte:
    """Orte einer Karte: Rechtecke in Feldern, Stellen dem kleinsten passenden Ort zuordnen, Erreichbarkeit pruefen"""
    def __init__(s, mapid, rows, start):
        s.map, s.rows = mapid, rows
        s.seen = reach(rows, start)
        s.orte = collections.OrderedDict(); s.lost = collections.Counter()

    def ort(s, oid, name, kind, rect, tags=(), teil=None):
        x0, y0, x1, y1 = rect
        w, h = len(s.rows[0]), len(s.rows)
        rect = [max(0, int(math.floor(x0))), max(0, int(math.floor(y0))), min(w - 1, int(math.floor(x1))), min(h - 1, int(math.floor(y1)))]
        assert oid not in s.orte, f"Ort {oid} doppelt"
        assert rect[0] <= rect[2] and rect[1] <= rect[3], f"Ort {oid}: leeres Rechteck {rect}"
        s.orte[oid] = dict(name=name, map=s.map, rect=rect, kind=kind, tags=list(tags), **({"teil": teil} if teil else {}), spots=collections.OrderedDict())
        return oid

    def near(s, x, y, R=1.0):
        """erreichbare Felder, die hoechstens R Felder von der Stelle entfernt sind (Abstand zum Feldrand, auch schraeg), naechstes zuerst"""
        out = []
        for a in range(int(math.floor(x - R - 1e-6)), int(math.floor(x + R + 1e-6)) + 1):
            for b in range(int(math.floor(y - R - 1e-6)), int(math.floor(y + R + 1e-6)) + 1):
                d = max(a - x, x - a - 1, b - y, y - b - 1, 0)
                if (a, b) in s.seen and d <= R + 1e-6: out.append((d, (a + 0.5 - x) ** 2 + (b + 0.5 - y) ** 2, a, b))
        return sorted(out)

    def ok(s, x, y):
        return bool(s.near(x, y))

    def stand(s, x, y, R=3):
        """naechstes erreichbares Feld (Mitte) zu einer Stelle, die selbst nicht begehbar ist"""
        n = s.near(x, y, R)
        return n and (n[0][2] + 0.5, n[0][3] + 0.5)

    def pull(s, x, y, R=3):
        """Stelle hinter einer geschlossenen Theke: so weit zum naechsten erreichbaren Feld ziehen, dass sie an es grenzt"""
        n = s.near(x, y, R)
        if not n or n[0][0] <= 1: return (x, y) if n else None
        d, _, a, b = n[0]
        k = (d - 1) / d + 0.03; qx, qy = min(max(x, a), a + 1), min(max(y, b), b + 1)      # naechster Punkt des Feldes
        return x + (qx - x) * k, y + (qy - y) * k

    def find(s, x, y, far=6):
        best = None
        for oid, o in s.orte.items():
            x0, y0, x1, y1 = o["rect"]
            if x0 <= x < x1 + 1 and y0 <= y < y1 + 1:
                a = (x1 - x0 + 1) * (y1 - y0 + 1)
                if best is None or a < best[0]: best = (a, oid)
        if best: return best[1]
        near = None
        for oid, o in s.orte.items():
            x0, y0, x1, y1 = o["rect"]
            d = math.hypot(max(x0 - x, 0, x - x1 - 1), max(y0 - y, 0, y - y1 - 1))
            if d <= far and (near is None or d < near[0]): near = (d, oid)
        return near and near[1]

    def put(s, kind, x, y, *extra, ort=None, occ=False, vor=None):
        """Stelle in Feldern eintragen; False, wenn sie nicht erreichbar ist oder zu keinem Ort gehoert. vor = Bodenstelle davor (Bildschirm an der Wand)"""
        x, y = round(x, 2), round(y, 2)             # geprueft wird, was im Verzeichnis steht
        if not s.ok(*(vor or (x, y))):
            s.lost[kind + ":unerreichbar"] += 1
            if DEBUG: print(f"    {s.map}: {kind} {x:.2f}/{y:.2f} {extra} unerreichbar")
            return False
        oid = ort or s.find(*(vor or (x, y)))
        if not oid: s.lost[kind + ":ohne Ort"] += 1; return False
        p = [x, y]
        s.orte[oid]["spots"].setdefault(kind, []).append(p + list(extra))
        if occ: s.orte[oid]["spots"].setdefault("belegt", []).append(p)
        return True


# ============================================================ aussen ============================================================
# Orte der Aussenkarte: id -> (Name, Art, Rechteck in Metern (x0, y0, x1, y1), Merkmale). Namen wie auf dem Hotelplan, ohne Marke.
# Die drei grossen Rahmen am Ende fangen auf, was in keinem kleineren Ort liegt (Liegen auf den Wiesen, Baenke an den Wegen).
AUSSEN = collections.OrderedDict([
    # ---- Ankunft, Strassen, Parken
    ("vorfahrt-palace", ("Vorfahrt Palace", "zufahrt", (-100, -162, -60, -126), ["taxi", "ankunft"])),
    ("parkplatz-nord", ("Parkplatz Nord", "parkplatz", (-118, -234, -38, -168), [])),
    ("lieferhof", ("Lieferhof", "hof", (-152, -210, -96, -172), ["verboten", "personal", "anlieferung"])),
    ("parkplatz-kinderwelt", ("Parkplatz an der Kinderwelt", "parkplatz", (40, -153, 106, -46), [])),
    ("parkplatz-kongress", ("Parkplatz am Kongresszentrum", "parkplatz", (-22, -86, 26, -40), [])),
    ("kreisel", ("Kreisel · Bushalt", "haltestelle", (26, -58, 58, -10), ["bus"])),
    ("zufahrt-strand", ("Zufahrt zum Strand", "zufahrt", (-44, -10, 34, 104), ["parken"])),
    ("parkstreifen-strasse", ("Parkstreifen an der Straße", "parkplatz", (54, -28, 258, -17), [])),
    ("vorfahrt-white-island", ("Vorfahrt White Island", "zufahrt", (94, -17, 142, -8), ["taxi", "ankunft"])),
    ("parkplatz-ost", ("Parkplatz Ost", "parkplatz", (178, 78, 226, 122), [])),
    # ---- Palace: Pools, Bars, Terrassen
    ("la-sal-terrasse", ("Terrasse La Sal", "terrasse", (-196, -201, -160, -149), ["restaurant", "salinenblick"])),
    ("platz-lobby-west", ("Pflasterplatz an der Westseite der Lobby", "platz", (-158, -160, -128, -118), ["treffpunkt", "durchgang"])),
    ("xtra-time-terrasse", ("Terrasse Xtra Time", "terrasse", (-131, -66, -103, -55), ["bar", "sport"])),
    ("the-stage", ("The Stage · Freilichttheater", "theater", (-80, -112, -36, -70), ["buehne", "show"])),
    ("gavina", ("Gavina · Theaterbar", "bar", (-63, -70, -41, -55), ["bar", "terrasse"])),
    ("pool-palace", ("Pool Palace", "pool", (-208, -58, -134, 4), ["pool"])),
    ("bossa", ("Bossa · Poolbar", "poolbar", (-189, 0, -173, 13), ["bar", "pool"])),
    ("pool-ovalada", ("Ovalada · ovaler Pool", "pool", (-118, -6, -68, 46), ["pool"])),
    ("kinderpool-palace", ("Kinderpool", "pool", (-124, 46, -100, 64), ["pool", "kinder"])),
    ("shake-it", ("Shake It! · Poolbar", "poolbar", (-105, 66, -89, 80), ["bar", "pool"])),
    ("portofino-terrasse", ("Pergola-Terrasse Portofino", "terrasse", (-148, 95, -127, 112), ["restaurant"])),
    ("bruecke", ("Brücke", "weg", (-38, -10, 12, 38), ["bruecke"])),
    ("baumplatz", ("Platz mit den Olivenbäumen", "platz", (-2, 44, 40, 84), ["treffpunkt"])),
    ("tennis-sand", ("Tennis · Sandplätze", "sport", (-31, 70, 20, 120), ["tennis"])),
    # ---- Nordteil: Sport, Zentropia, Restaurants, Kinderwelt, Wirtschaftshof
    ("fussball", ("Fußball · Kleinfeld", "sport", (-90, -268, -47, -231), ["fussball"])),
    ("multisport", ("Multisport", "sport", (-82, -252, -38, -215), ["basketball"])),
    ("tennis-nord", ("Tennis", "sport", (-60, -242, -6, -188), ["tennis"])),
    ("zentropia-garten", ("Zentropia · Außenbecken", "spa", (-37, -200, -16, -171), ["pool", "spa", "ruhe"])),
    ("zierbecken", ("Wasserbecken am Il Palazzo", "garten", (-12, -181, 10, -168), ["wasser"])),
    ("il-palazzo-terrasse", ("Terrasse Il Palazzo", "terrasse", (-20, -148, 2, -130), ["restaurant"])),
    ("rondell", ("Rondell am Klinkerweg", "platz", (-33, -145, -17, -129), ["treffpunkt"])),
    ("wirtschaftshof", ("Wirtschaftshof", "hof", (4, -190, 40, -152), ["verboten", "personal"])),
    ("wasserpark", ("Wasserpark · Kinderbecken", "pool", (13, -126, 45, -103), ["pool", "kinder", "rutsche"])),
    ("spielplatz", ("Spielplatz", "spielplatz", (45, -139, 65, -119), ["kinder"])),
    ("kinder-terrasse", ("Runde Terrasse an der Kinderwelt", "platz", (-9, -115, 9, -97), ["treffpunkt", "kinder"])),
    ("kinder-liegewiese", ("Liegewiese an der Kinderwelt", "garten", (5, -101, 35, -83), ["kinder"])),
    ("toni-gos-shack", ("Toni Go's Shack · Kinderbar", "poolbar", (38, -104, 49, -92), ["bar", "kinder"])),
    # ---- White Island
    ("pool-white-island", ("Pool White Island", "pool", (88, 44, 146, 98), ["pool"])),
    ("sa-figuera", ("Sa Figuera · Terrasse", "terrasse", (94, 32, 110, 46), ["restaurant"])),
    ("first-wine-terrasse", ("First, Wine · Tische im Hof", "terrasse", (82, 27, 93, 50), ["restaurant"])),
    ("olivera", ("Olivera · Poolbar", "poolbar", (106, 98, 122, 113), ["bar", "pool"])),
    ("minigolf", ("Minigolf", "sport", (192, 38, 217, 77), ["minigolf"])),
    # ---- Strand
    ("strand-palace", ("Strand vor dem Palace", "strand", (-300, 150, -125, 210), ["strand"])),
    ("volleyball", ("Beachvolleyball", "sport", (-90, 155, -66, 171), ["strand", "volleyball"])),
    ("wassersport", ("Wassersport · Tretboote und Kajaks", "strand", (-68, 180, -42, 198), ["strand", "tretboot", "kajak"])),
    ("strand-beachouse", ("Strand am Beachouse", "strand", (-44, 136, -4, 172), ["strand", "strandclub"])),
    ("rettungsturm", ("Rettungsturm", "strand", (10, 162, 24, 176), ["strand"])),
    ("strand-mitte", ("Strand in der Mitte", "strand", (-125, 128, 70, 210), ["strand"])),
    ("strand-tanit", ("Strand am Nassau Tanit", "strand", (72, 142, 114, 170), ["strand", "strandclub"])),
    ("strand-nassau", ("Strand am Nassau Beach Club", "strand", (148, 142, 208, 186), ["strand", "strandclub"])),
    ("strand-ost", ("Strand im Osten", "strand", (70, 128, 260, 210), ["strand"])),
    ("salinen", ("Ses Salines · Salzsee", "natur", (-300, -285, -200, -95), ["flamingos", "aussicht"])),
    # ---- Rahmen
    ("garten-palace", ("Gärten und Wege Palace", "garten", (-245, -125, -28, 135), ["wege"])),
    ("garten-nord", ("Gärten und Wege im Norden", "garten", (-45, -210, 70, -40), ["wege"])),
    ("garten-white-island", ("Gärten und Wege White Island", "garten", (40, -10, 245, 135), ["wege"])),
])
POOL_ORT = {"palace": "pool-palace", "ovalada": "pool-ovalada", "kinder": "kinderpool-palace", "wi": "pool-white-island", "spa": "zentropia-garten",
            "wasserpark": "wasserpark"}
# Feste Plaetze der Tiere (Meter). Ausgedacht: Tiere stehen in keiner Quelle; gewaehlt sind Stellen, die es auf der Karte gibt
# (Tonnen im Lieferhof, Schuppenzeile, Terrassen mit Essen, Mauern in der Sonne; Moewen am Wasser, auf dem Turm und bei den Booten).
KATZEN = [(-127, -191), (-112, -184), (22, -172), (30, -160), (-176, -150), (-114, -57), (-14, -150), (-137, 113), (-20, 134), (93, 142), (176, 143), (60, -100)]
MOEWEN = [(17, 168), (-57, 187), (-200, 190), (-120, 192), (-20, 193), (60, 193), (130, 192), (215, 190), (-186, -28), (116, 60), (-21.5, 152), (184, 178)]
# Duschnischen im weissen Kabinenhaus am Aussenbecken des Zentropia (belegt: Rundgang, „weisser Kubus mit 4 Duschnischen“; Seite geschaetzt)
DUSCHEN = [(-30.6, -191.2), (-30.4, -189.6), (-30.2, -188.0), (-30.0, -186.4)]
VERKAUF_SCHRITT = 28.0      # Strandverkaeufer: Haltepunkte alle 28 m auf dem Sand, 9 m vor der Wasserlinie


def _components(rows):
    """Gebaeude = zusammenhaengende '#'-Felder (ohne den Kartenrand) -> Liste von Feldmengen"""
    h, w = len(rows), len(rows[0]); seen = set(); out = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if rows[y][x] != "#" or (x, y) in seen: continue
            comp = {(x, y)}; todo = [(x, y)]; seen.add((x, y))
            while todo:
                a, b = todo.pop()
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (a + dx, b + dy)
                    if 0 < q[0] < w - 1 and 0 < q[1] < h - 1 and rows[q[1]][q[0]] == "#" and q not in seen: seen.add(q); comp.add(q); todo.append(q)
            out.append(comp)
    return out


def aussen(mission, raumname):
    import props, scene as S, structs
    rows = [list(r) for r in mission["layouts"][0]["map"]]
    K = Karte("out", rows, mission["layouts"][0]["gate"])
    for oid, (name, kind, (x0, y0, x1, y1), tags) in AUSSEN.items():
        a, b = t(x0, y0); c, d = t(x1, y1)
        K.ort(oid, name, kind, (a, b, c - 0.01, d - 0.01), tags)
    px = lambda p: (p["x"] / F.TP, p["y"] / F.TP)           # Weltpixel -> Felder
    out = props.all_props()[0]
    beds = []
    for p in out:
        k = p["k"]; x, y = px(p)
        if k == "bed": beds.append(p)
        elif k in ("balibed", "daybed"): K.put("tagesbett", x, y)
        elif k == "table":
            K.put("tisch", x, y)
            a0 = N.rnd(p.get("seed", 1)).uniform(0, math.tau); n = p.get("chairs", 4); r = p.get("r", 6) + 4      # wie sprites.table
            for i in range(n): K.put("sitz", x + math.cos(a0 + i * math.tau / n) * r / F.TP, y + math.sin(a0 + i * math.tau / n) * r / F.TP)
        elif k == "bench": K.put("sitz", x, y)
        elif k == "barhut":                                  # wie structs.barhut_base: 4 Seiten mit je 5 Hockern
            s = p.get("size", 4.5) * F.PPM / 2
            for side in range(4):
                for i in range(5):
                    q = -s - 4 + (i + 0.5) * (2 * s + 8) / 5
                    sx, sy = structs.R([[(q, s + 15), (s + 15, q), (q, -s - 15), (-s - 15, q)][side]], p.get("ang", 0), p["x"], p["y"])[0]
                    K.put("theke", sx / F.TP, sy / F.TP)
            K.put("personal", x, y, "bar")
        elif k == "stage":                                   # wie structs.stage_base: Stuhlreihen im Faecher, Podium
            a = p.get("ang", 0); r0, r1 = p.get("r0", 9) * F.PPM, p.get("r1", 26) * F.PPM; span = math.radians(p.get("span", 150))
            rr = r0 + 14; row = 0
            while rr < r1:
                n = int(rr * span / 9)
                for i in range(n):
                    if i % 9 == 4: continue
                    w_ = -math.pi / 2 - span / 2 + span * (i + 0.5) / n
                    cx, cy = structs.R([(math.cos(w_) * rr, math.sin(w_) * rr)], a, p["x"], p["y"])[0]
                    K.put("sitz", cx / F.TP, cy / F.TP, row + 1, ort="the-stage")
                rr += 9; row += 1
            for q in (-0.8, 0, 0.8):
                bx, by = structs.R([(q * r0, r0 * 0.3)], a, p["x"], p["y"])[0]
                K.put("buehne", bx / F.TP, by / F.TP, "podium", ort="the-stage")
        elif k == "busstop": K.put("halt", x, y)
        elif k == "bus": K.put("bus", x, y)
        elif k == "boat": K.put("boot", x, y, {"pedalo": "tretboot", "kayak": "kajak"}.get(p.get("kind"), p.get("kind", "boot")))
        elif k == "lifeguard": K.put("turm", x, y)
        elif k == "volley": K.put("feld", x, y, "beachvolleyball")
        elif k == "golf": K.put("bahn", x, y, 1 + sum(1 for q in out if q["k"] == "golf" and q["y"] < p["y"]))
        elif k == "cart": K.put("geraet", x, y, "caddy")
        elif k in ("totem", "playtower", "fishslide", "mushroom", "skip", "crates"):
            K.put("geraet", x, y, {"totem": "wasserspiel", "playtower": "spielturm", "fishslide": "fischrutsche", "mushroom": "wasserpilz", "skip": "muellcontainer", "crates": "kisten"}[k])
        elif k == "lamp": K.put("gecko", x, y)
        elif k == "bin": K.put("muelleimer", x, y)
        elif k == "parasol": K.put("schirm", x, y)
        elif k == "towel": K.put("handtuch", x, y, occ=bool(p.get("occ")))
        elif k == "car": K.put("parkplatz", x, y, occ=True)
    # ---- Liegen: Reihe 1 = am Becken bzw. am Meer; Felder (features.BEDFIELDS) zaehlen ihre Reihen vom Meer her; einzelne = 0
    byort = collections.defaultdict(list)
    for p in beds:
        x, y = px(p)
        oid = POOL_ORT.get(p.get("pool")) or K.find(x, y)
        if oid: byort[oid].append(p)
        else: K.lost["liege:ohne Ort"] += 1
    for oid, lst in byort.items():
        fys = sorted({p["fy"] for p in lst if "fy" in p}, reverse=True)
        for p in sorted(lst, key=lambda p: (p["y"], p["x"])):
            row = p["row"] if "row" in p else fys.index(p["fy"]) + 1 if "fy" in p else 0
            K.put("liege", *px(p), row, ort=oid, occ=bool(p.get("occ")))
    # ---- leere Parkbuchten (OSM): die belegten stehen schon als Auto in der Liste
    cars = [px(p) for p in out if p["k"] == "car"]
    for o in S.ways(lambda q: q.get("amenity") == "parking_space"):
        m = o["m"][:-1] if o["m"][0] == o["m"][-1] else o["m"]
        if len(m) < 4: continue
        x, y = t(sum(q[0] for q in m) / len(m), sum(q[1] for q in m) / len(m))
        if 1 < x < F.WT - 1 and 1 < y < F.HT - 1 and not any(abs(x - a) + abs(y - b) < 0.3 for a, b in cars): K.put("parkplatz", x, y)
    # ---- Pooleinstiege: je Becken die vier aeussersten Randpunkte, davor das naechste begehbare Feld (Leitern sind nicht gezeichnet)
    for pl in S.pools():
        cfg = features.POOLS.get(pl["id"], {})
        oid = POOL_ORT.get(cfg.get("name"))
        if not oid or cfg.get("swim") is False: continue
        m = pl["m"]
        for q in (min(m, key=lambda q: q[0]), max(m, key=lambda q: q[0]), min(m, key=lambda q: q[1]), max(m, key=lambda q: q[1])):
            st = K.stand(*t(*q))
            if st: K.put("einstieg", *st, ort=oid)
    # ---- Sportplaetze (Mitte), Treffpunkte der Plaetze, Tiere, Strandverkaeufer
    for o in list(S.ways(lambda q: q.get("leisure") == "pitch")) + [dict(id=None, m=pts, art=art) for art, pts in features.EXTRA_PITCH]:
        m = o["m"]; art = o.get("art") or features.PITCH.get(o["id"])
        if art: K.put("feld", *t(sum(q[0] for q in m) / len(m), sum(q[1] for q in m) / len(m)), {"multi": "multisport"}.get(art, art))
    for oid, o in K.orte.items():          # Treffpunkt: Plaetze, Zufahrten, Wege; dazu jeder Ort, der sonst leer bliebe
        if o["kind"] in ("platz", "zufahrt", "haltestelle", "weg") or not o["spots"]:
            st = K.stand((o["rect"][0] + o["rect"][2] + 1) / 2, (o["rect"][1] + o["rect"][3] + 1) / 2, 8)
            if st: K.put("treff", *st, ort=oid)
    for kind, pts in (("katze", KATZEN), ("moewe", MOEWEN)):
        for q in pts:
            st = K.stand(*t(*q), 4)
            if st: K.put(kind, *st)
            else: K.lost[kind + ":unerreichbar"] += 1
    for q in DUSCHEN:
        if not K.put("dusche", *t(*q), ort="zentropia-garten"): K.put("dusche", *(K.stand(*t(*q)) or t(*q)), ort="zentropia-garten")
    co = S.coast(); x = F.X0 + 12
    while x < F.X1 - 8:
        ys = [a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) for a, b in zip(co, co[1:]) if min(a[0], b[0]) <= x <= max(a[0], b[0]) and a[0] != b[0]]
        if ys:
            st = K.stand(*t(x, min(ys) - 9), 2)
            if st: K.put("verkauf", *st)
        x += VERKAUF_SCHRITT
    # ---- Gebaeude mit Tuer als Orte; jede Aussentuer steht dort
    doors = [(x, y, mission["legend"][c]["enter"]) for y, r in enumerate(rows) for x, c in enumerate(r) if c in mission["legend"] and mission["legend"][c].get("enter")]
    for comp in _components(rows):
        mine = [d for d in doors if any((d[0] + a, d[1] + b) in comp for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        if not mine: continue
        raeume = list(dict.fromkeys(d[2] for d in mine))
        xs = [q[0] for q in comp]; ys = [q[1] for q in comp]
        oid = "haus-" + raeume[0]
        while oid in K.orte: oid += "-b"
        oid = K.ort(oid, "Gebäude: " + " · ".join(raumname.get(r, r) for r in raeume), "gebaeude", (min(xs), min(ys), max(xs), max(ys)), raeume)
        for x, y, room in mine: K.put("tuer", x + 0.5, y + 0.5, room, ort=oid)
    return K


# ============================================================ innen ============================================================
RAUM = {"lobby-palace": ("lobby", ["rezeption", "bar"]), "la-sal": ("restaurant", ["buffet"]), "sa-prunera": ("restaurant", ["buffet"]),
        "dona-palazzo": ("restaurant", ["a-la-carte"]), "kongress": ("kongress", []), "spa": ("spa", ["ruhe"]), "xtra-time": ("bar", ["sport", "bildschirme"]),
        "first-wine": ("restaurant", ["a-la-carte"]), "portofino": ("restaurant", ["strand"]), "savina": ("lobby", ["rezeption", "bar"]),
        "shop": ("shop", []), "shop-wi": ("shop", []), "kids": ("kinderclub", ["kinder"]), "nassau": ("strandclub", []), "nassau-tanit": ("strandclub", []),
        "beachouse": ("strandclub", []), "gym": ("fitness", ["sport"]), "personal": ("personal", ["verboten", "personal"]), "dach-lobby": ("dach", ["verboten", "aussicht"])}
WAND = {("picture", "tv"): ("bildschirm", "fernseher"), ("picture", "screen"): ("bildschirm", "leinwand"), ("picture", "dart"): ("geraet", "dart"),
        ("door", "lift"): ("aufzug",), ("door", "swing"): ("kuechentuer",), ("passthru", None): ("durchreiche",), ("lockers", None): ("spind",),
        ("fridge", "drinks"): ("regal", "kuehlregal"), ("shelf", None): ("regal",)}


def _wand(r, K, put):
    """Wanddeko mit Bedeutung (Fernseher, Aufzug, Kuechentuer, Regal …): Stelle = Bodenfeld unter dem Wandstueck"""
    for fn, x, y, w, h, kw in r.wallart:
        name = fn.__qualname__.split(".")[0]
        fv = dict(zip(fn.__code__.co_freevars, [c.cell_contents for c in fn.__closure__ or ()]))
        e = WAND.get((name, fv.get("kind"))) or WAND.get((name, None))
        if not e: continue
        yy = y
        while yy < r.h and r.g[yy][x + w // 2] not in ".P": yy += 1
        if yy >= r.h or yy - y > 5: continue      # hoechstens zwei Moebelreihen vor der Wand (Polsterbank und Tische unter den Fernsehern)
        if e[0] == "bildschirm":                 # haengt an der Wand (gemalt von infurn2.picture), angesehen wird er vom Boden davor
            hh = kw.get("rows") or (h if h > 1 else 2 if r.facerow(x, y) == 2 else 1); vor = (x + w / 2, yy + 0.5); u = K.stand(*vor)
            if u: put(e[0], x + w / 2, y + (8 + hh * 32 - (22 if hh > 1 else 8)) / 64, e[1], round(w - 8 / 32, 2), round((hh * 32 - (30 if hh > 1 else 16)) / 32, 2), *u, vor=vor)
            continue
        put(e[0], x + w / 2, yy + 0.5, *(e[1:] or ((fv["kind"],) if name == "shelf" else ())))


def innen(rid, r, legend, raumname):
    rows = r.g
    K = Karte(rid, rows, next((x, y) for y, row in enumerate(rows) for x, c in enumerate(row) if c == "P"))
    kind, tags = RAUM.get(rid, ("zimmerfluegel", ["zimmer"]) if rid.startswith("wing-") else ("raum", []))
    K.ort(rid, r.name, kind, (0, 0, r.w - 1, r.h - 1), tags)
    for zid, name, zkind, ztags, rect in r.zones: K.ort(f"{rid}.{zid}", name, zkind, rect, ztags, teil=rid)
    for kind, pts in r.spots.items():
        if kind in ("tresen", "belegt"): continue
        occ = {(p[0], p[1]) for p in r.spots.get("belegt", [])}
        for p in pts:
            R = {"personal": 3, "geraet": 2, "becken": 2, "einstieg": 2}.get(kind)      # grosse Stuecke: Mitte an den Rand zum Weg ziehen
            if R and not (kind == "geraet" and rid.startswith("wing-")): p = [*(K.pull(p[0], p[1], R) or p[:2]), *p[2:]]
            K.put(kind, *p, occ=(p[0], p[1]) in occ and kind in ("sitz", "theke", "liege", "tagesbett", "becken"))
    # Tresen ohne Hocker: Stehplaetze auf den erreichbaren Nachbarfeldern (nicht auf der Seite des Personals)
    done = set()
    for x, y, was, buf, staff in r.spots.get("tresen", []):
        fx, fy = int(x), int(y)
        for dx, dy in ((0, 1), (-1, 0), (1, 0), (0, -1)):
            q = (fx + dx, fy + dy)
            if q not in K.seen or (staff and dy == -1): continue
            art = "kasse" if was == "register" else "buffet" if buf else "theke"
            if (art, q) in done: continue
            done.add((art, q))
            K.put(art, q[0] + 0.5, q[1] + 0.5, *((was,) if art == "buffet" else ()))
    _wand(r, K, K.put)
    cells = [(r.exit[0], r.exit[1], "x")] + [(x, y, r.plan[y][x]) for x, y in r.doorcells]
    for x, y, c in cells:
        nb = next(((x + a, y + b) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if (x + a, y + b) in K.seen), None)      # Tuer gehoert zum Bereich davor
        K.put("tuer", x + 0.5, y + 0.5, legend[c]["enter"], ort=nb and K.find(nb[0] + 0.5, nb[1] + 0.5))
    return K


def build(mission, inside):
    import rooms
    R = rooms.build()
    raumname = {rid: r.name for rid, r in R.items()}
    karten = [aussen(mission, raumname)]
    for rid, r in R.items():
        # "back" = hinaus an die eigene Aussentuer: im Verzeichnis steht das Feld draussen
        legend = {c: dict(D, enter="out:%d,%d" % tuple(mission["doors"][rid])) if D["enter"] == "back" else D for c, D in inside[rid]["legend"].items()}
        karten.append(innen(rid, r, legend, raumname))
    orte = collections.OrderedDict(); stand = collections.OrderedDict()
    for K in karten:
        stand[K.map] = fnv(K.rows)
        for oid, o in K.orte.items():
            assert oid not in orte, f"Ort {oid} doppelt"
            orte[oid] = o
        if K.lost: print(f"  {K.map}: nicht eingetragen {dict(K.lost)}")
    return orte, stand


def write(mission, inside):
    orte, stand = build(mission, inside)
    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    js = ("// Erzeugt von tools/ibiza/orte.py (läuft bei jedem Schreiben von js/quest/ibiza.js mit). Nicht von Hand ändern.\n"
          "// Ortsverzeichnis der Ibiza-Welt: jeder Ort der Anlage, außen (map 'out') und innen (map = Schlüssel in INTERIORS), mit seinen Stellen.\n"
          "// rect und Stellen in Feldern der jeweiligen Karte; Arten und Regeln stehen im Kopf von tools/ibiza/orte.py und in tools/ibiza/NOTES.md.\n"
          "// Die Orte der Zusatzkarten (js/ibiza/orte/index.js, tools/ibiza/zusatz.py) hängen am Ende an.\n"
          "import { ZUSATZ_ORTE } from './orte/index.js';\n"
          "export const ORTE = {\n" + ",\n".join(f"  {dump(k)}: {dump(v)}" for k, v in orte.items()) + ",\n  ...ZUSATZ_ORTE,\n};\n"
          "// Prüfsumme je Karte (FNV-1a über das Feldraster): test/ibiza.test.mjs erkennt daran ein veraltetes Verzeichnis\n"
          f"export const ORTE_STAND = {dump(stand)};\n")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(js, encoding="utf-8", newline="\n")
    n = collections.Counter(k for o in orte.values() for k, v in o["spots"].items() for _ in v)
    print(f"Ortsverzeichnis: {len(orte)} Orte, {sum(n.values())} Stellen -> {OUT.relative_to(F.ROOT)}")
    return orte


if __name__ == "__main__":
    import game
    m, ins = game.build({}, collections.defaultdict(dict))
    orte = write(m, ins)
    n = collections.Counter(k for o in orte.values() for k, v in o["spots"].items() for _ in v)
    print(", ".join(f"{k} {v}" for k, v in sorted(n.items(), key=lambda q: -q[1])))
