"""Park-Welt „Imaginelane“: Spielkarte „park“ und ihr Ortsverzeichnis aus der JSON, ohne Bilder.

    python tools/park/spiel.py                 rechnet die Notgassen (data/notgassen.json), schreibt js/park/karten/park.gen.js und
                                               js/park/orte/park.gen.js über tools/ibiza/zusatz.py, trägt beide ein und füllt die Tabellen in docs/park/karte.md
    python tools/park/spiel.py bild <png> [x0 y0 x1 y1 zoom]     Probebild: Raster, Notgassen gelb, Türen rot, Stellen

Feldzeichen: Die JSON und der Rahmen meinen dasselbe mit # (fest, versperrt die Sicht), W (Wasser), T (fest: Hecke, Zaun, Gehölz), „,“ (Rasen, Schnee),
_ (Asphalt), = (Steg, Brücke) und . (Pflaster). Übersetzt werden nur D (jede Tür bekommt ihr eigenes Zeichen der Legende) und P (Start 2 x 2 Felder).
Abweichungen vom Raster der JSON: die Notgassen (notgassen(), jedes Feld steht in data/notgassen.json) und die 27 Kulissentüren zu den Servicegängen
(gaenge_plan.TUEREN, je ein festes Feld am Rand eines Bauwerks; enter: „park-gaenge:<x>,<y>“, das Feld des Zugangs) und Festes auf begehbaren Feldern (T: Autos, Busse, Drehkreuze,
Stände, Karussell …; data/festes.json, tools/park/festes.py).
Türen: Solange es js/park/karten/park-<kennung>.gen.js nicht gibt, steht die Tür als Kulisse da (Türschild mit Namen, n: 0, kein enter);
sobald die Datei da ist, schreibt derselbe Aufruf enter: „park-<kennung>“ (die 18 Toiletten alle „park-wc“). Dazu die Tür des Leuchtturms und sechs getarnte
Zugänge zu Unterkünften auf begehbaren Feldern (anschluss.py)."""
import functools, heapq, importlib.util, json, math, pathlib, re, sys
from collections import Counter, deque
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import karte as K, gaenge_plan, anschluss

W, H = K.W, K.H
GEH = set(".,:_=+P")                                   # begehbar im Rahmen (tools/ibiza/zusatz.py BEGEHBAR, js/ibiza/figuren.js FREI); dazu jedes Zeichen der Legende
TUERZEICHEN = [chr(0x25A0 + i) for i in range(96)]     # ■ □ ▢ …: 96 Zeichen ohne Bedeutung im Rahmen, ohne Groß und Klein, je eine UTF-16-Einheit
NACHBARN = ((1, 0), (-1, 0), (0, 1), (0, -1))

# ---------- Notgassen ----------
GASSE = 3                        # Felder breit: 3 x 1,28 m = 3,84 m (der Auftrag verlangt 3 m, zwei Felder wären 2,56 m)
KOSTEN = {"T": 1.0, "#": 1.25, "W": 3.0}   # „kürzeste Gasse, bevorzugt durch T“: gemessen die Längen der kürzesten Führung (572 m zusammen), bei gleicher Länge durch Hecke statt Baumasse
LICHTE_HOEHE = 5.0               # m: Wo eine Schiene tiefer als so über dem Boden läuft, kreuzt keine Notgasse (Auftrag: 5 m über Wegen)
SCHIENE_ABSTAND = 2.0            # Felder neben der Mittellinie (Lichtraum 2,5 m)
# Zwei Ausgänge liegen an der Außenwand des Hafenhotels, jeder Weg hinein quert es. Diese Gassen, und nur sie, führen zwischen zwei Häusern der Hotelzeile hindurch, die von Notausgang 3
# danach auf einem Steg über das Becken der Hafenrundfahrt. Keine andere Gasse berührt einen benannten Ort oder Wasser.
DURCH = {3: ("hafenhotel", "hafenrundfahrt"), 4: ("hafenhotel",)}
FREI_ARTEN = ("zone", "platz", "parken")              # alles andere mit Namen ist „benannt“: Dort läuft keine Gasse durch


def flut(starts, ok):
    seen = set(starts); q = deque(starts)
    while q:
        x, y = q.popleft()
        for dx, dy in NACHBARN:
            p = (x + dx, y + dy)
            if p not in seen and 0 <= p[0] < W and 0 <= p[1] < H and ok(*p): seen.add(p); q.append(p)
    return seen


def maske(punkte):
    m = np.zeros((H, W), bool)
    for x, y in punkte: m[y, x] = True
    return m


def um(m, r=1):
    """Maske um r Felder erweitern (Quadrat)"""
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            a = np.zeros_like(m)
            a[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = m[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]
            out |= a
    return out


@functools.lru_cache(None)
def benannt():
    """Feld -> Kennung des benannten Orts (Gebäude, Anlage, Wasser), in dessen Umriss seine Mitte liegt"""
    b = {}
    for k, o in K.orte().items():
        if o["art"] in FREI_ARTEN: continue
        for p in K.felder(o["umriss"]): b.setdefault(p, k)
    return b


@functools.lru_cache(None)
def gelaende():
    """Was die Notgassen wissen müssen, je Feld als Maske: innen = Pflaster und Stege im Park (hinter dem Stahltor), draussen = begehbar vor dem Zaun,
    nie = hier läuft keine Gasse (Wasser, benannte Gebäude und Anlagen, Türen, tiefe Schienen, Kartenrand)"""
    R = K.raster(); Z = K.zonenfeld(); tor = K.orte()["tor"]["rect"]
    z = np.array([[c for c in r] for r in R])
    im_tor = lambda x, y: tor[0] <= x <= tor[2] and tor[1] <= y <= tor[3]
    vorplatz = flut([tuple(K.START)], lambda x, y: R[y][x] in ".DP" and not im_tor(x, y))       # Pflaster vor dem Stahltor: außerhalb des Parks
    zone = np.array([[v is not None for v in r] for r in Z])
    pflaster = (z == ".") | (z == "=")
    innen = pflaster & zone & ~maske(vorplatz)
    draussen = (z == ",") | (z == "_") | maske(vorplatz) | (pflaster & ~innen)
    fest = (z == "T") | (z == "#")
    nie = (z == "W") | (z == "D") | (maske(benannt()) & fest)
    tief = np.zeros((H, W), bool)                        # Schienen im Freien, tiefer als die lichte Höhe
    for b in K.bahnen():
        if b["in_halle"]: continue
        L = b["linie"]
        for p, q in zip(L, L[1:] + L[:1]):
            if min(p[2], q[2]) >= LICHTE_HOEHE: continue
            n = max(1, int(math.hypot(q[0] - p[0], q[1] - p[1]) / 0.25))
            for i in range(n + 1):
                x, y = p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n; r = SCHIENE_ABSTAND
                for b_ in range(max(0, int(y - r)), min(H, int(y + r) + 1)):
                    for a in range(max(0, int(x - r)), min(W, int(x + r) + 1)):
                        if math.hypot(a + 0.5 - x, b_ + 0.5 - y) <= r: tief[b_, a] = True
    nie |= tief & fest
    nie[0] = nie[-1] = True; nie[:, 0] = nie[:, -1] = True
    kosten = np.where(z == "T", KOSTEN["T"], np.where(z == "#", KOSTEN["#"], 0.0))
    return dict(z=z, innen=innen, draussen=draussen, nie=nie, kosten=kosten, fest=fest, tief=tief, park=um(zone))


def summe3(m):
    """Summe über 3 x 3 Felder um jedes Feld (Kosten eines Blocks)"""
    out = np.zeros(m.shape, m.dtype)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): out[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] += m[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]
    return out


def _suche(starts, ziel, sperre, kosten):
    """Kürzester Weg eines 3 x 3 Blocks (Mittelfelder, vier Richtungen) von einem der Startfelder zu einem Zielfeld. sperre und kosten gelten je Block.
    -> (Kosten, [Mittelfelder]) oder (None, [])"""
    dist = {s: 0.0 for s in starts}; vor = {}; heap = [(0.0, s) for s in starts]
    heapq.heapify(heap)
    while heap:
        d, p = heapq.heappop(heap)
        if d > dist[p]: continue
        if ziel[p[1], p[0]]:
            weg = [p]
            while p in vor: p = vor[p]; weg.append(p)
            return d, weg[::-1]
        for dx, dy in NACHBARN:
            q = (p[0] + dx, p[1] + dy)
            if sperre[q[1], q[0]]: continue
            nd = d + kosten[q[1], q[0]] / GASSE + 0.05
            if nd < dist.get(q, 1e18): dist[q] = nd; vor[q] = p; heapq.heappush(heap, (nd, q))
    return None, []


def _stempel(weg):
    return {(x + dx, y + dy) for x, y in weg for dx in (-1, 0, 1) for dy in (-1, 0, 1)}


def _durch(G, nr):
    """G mit den Ausnahmen aus DURCH: feste Felder der genannten Orte und, wo ein Wasser dabei ist, das Wasser gelten als baubar"""
    if nr not in DURCH: return G
    wasser = G["z"] == "W"; auf = maske([p for p, k in benannt().items() if k in DURCH[nr]]) & G["fest"] | (wasser if "hafenrundfahrt" in DURCH[nr] else False); nie = G["nie"] & ~(auf & ~G["tief"])
    nie[0] = nie[-1] = True; nie[:, 0] = nie[:, -1] = True
    return {**G, "nie": nie, "kosten": G["kosten"] + np.where(wasser, KOSTEN["W"], 0.0)}


def _eine(G, ausgang, belegt):
    """Notgasse eines Ausgangs: innen bis zum nächsten Weg im Park, außen durch den Zaunstreifen bis vor den Zaun. belegt = Felder anderer Gassen (mit Saum).
    innen leer = im Park führt kein erlaubter Weg zum Ausgang (er liegt an der Außenwand eines benannten Gebäudes): Dann gibt es nur den Durchlass."""
    fx, fy = int(ausgang[0]), int(ausgang[1])
    nah = np.zeros((H, W), bool); nah[max(0, fy - 2):fy + 3, max(0, fx - 2):fx + 3] = True     # die Ausgänge liegen auf dem Umriss ihres Bereichs: am Durchlass zählt der Zaunstreifen mit
    # innen: nur im Park (Bereiche mit einem Feld Saum), ein Feld Abstand zu allem, was vor dem Zaun begehbar ist (sonst stünde der Zaun offen)
    si = um(G["nie"] | um(G["draussen"]) | belegt | (~G["park"] & ~nah))
    sa = um(G["nie"] | G["innen"] | belegt)
    bk = summe3(G["kosten"])
    start = lambda s: next(((x, y) for _, x, y in sorted((abs(dx) + abs(dy), fx + dx, fy + dy) for dx in range(-2, 3) for dy in range(-2, 3)) if 0 < x < W - 1 and 0 < y < H - 1 and not s[y, x]), None)
    tor = start(si)                                       # Mittelfeld des Durchlasses: das Feld des Ausgangs, sonst das nächste, um das 3 x 3 Felder frei von Gesperrtem sind
    d, innen = _suche([tor], G["innen"] & ~si, si, bk) if tor else (None, [])
    if not innen: tor = start(sa)
    if not tor: return None
    sa[tor[1], tor[0]] = False
    d2, aussen = _suche([tor], G["draussen"] & ~sa, sa, bk)
    return dict(tor=tor, innen=innen, aussen=aussen, kosten=d if innen else 1e9)


def _zielname(x, y):
    """Wie heißt, worauf die Gasse mündet: der Platz, sonst der Weg, dessen Linie dort entlangläuft, sonst der Bereich"""
    for k, o in K.orte().items():
        if (o["art"] == "platz" or k == "mini-fabrik") and K.in_polygon(o["umriss"], x + 0.5, y + 0.5): return "Fabrikhof" if k == "mini-fabrik" else o["name"]
    vp = verteilerplatz()
    if min(p[0] for p in vp) <= x <= max(p[0] for p in vp) and min(p[1] for p in vp) <= y <= max(p[1] for p in vp): return "Verteilerplatz"
    d = lambda w: min(_abstand(x + 0.5, y + 0.5, a, b) for a, b in zip(w["linie"], w["linie"][1:]))
    w = min(K.wege(), key=d)
    return w["name"] if d(w) <= w["breite"] / 2 + 2 else K.orte()[K.zonenfeld()[y][x]]["name"]


def _abstand(px, py, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0.0, min(1.0, ((px - a[0]) * dx + (py - a[1]) * dy) / ((dx * dx + dy * dy) or 1)))
    return math.hypot(px - a[0] - t * dx, py - a[1] - t * dy)


def _schienen(weg):
    """Schienen im Freien, die über der Gasse liegen (höchstens 3,5 Felder neben einem Mittelfeld): Höhe am nächsten Punkt"""
    out = []
    for b in K.bahnen():
        if b["in_halle"]: continue
        d, h = min((math.hypot(q[0] - x - 0.5, q[1] - y - 0.5), q[2]) for q in b["linie"] for x, y in weg)
        if d <= SCHIENE_ABSTAND + 1.5: out.append(dict(bahn=b["name"], hoehe_m=round(h, 1)))
    return out


@functools.lru_cache(None)
def notgassen():
    """Je Notausgang die kürzeste Gasse von 3 Feldern Breite durch feste Felder: innen zum nächsten Weg im Park, außen durch den Zaunstreifen. Nie durch
    Wasser, nie durch ein benanntes Gebäude oder eine benannte Anlage, nie unter einer Schiene tiefer als 5 m, jede Gasse für sich (ein Feld Abstand zur nächsten).
    Reihenfolge: die kürzeste zuerst. -> Inhalt von data/notgassen.json"""
    G = gelaende(); R = K.raster(); I = K.infra()
    leer = np.zeros((H, W), bool)
    roh = {i: _eine(G, p, leer) for i, p in enumerate(I["notausgaenge"], 1)}
    belegt = leer.copy(); fertig = {}
    for i in sorted(roh, key=lambda i: (i in DURCH, roh[i] is None, roh[i] and roh[i]["kosten"])):      # die Ausnahmen zuletzt, sie weichen den anderen aus
        g = _eine(_durch(G, i), I["notausgaenge"][i - 1], belegt)
        fertig[i] = g
        if g: belegt |= um(maske(_stempel(g["innen"]) | _stempel(g["aussen"])))
    out = []; B = benannt()
    for i, p in enumerate(I["notausgaenge"], 1):
        g = fertig[i]; meter = K.J["infrastruktur"]["notausgaenge"][i - 1]
        e = dict(nr=i, ausgang=p, ausgang_meter=meter, zone=K.zone_von(*p))
        assert g and g["innen"], f"Notausgang {i}: kein Weg hinein"
        felder = sorted(((x, y, R[y][x]) for x, y in _stempel(g["innen"]) | _stempel(g["aussen"]) if R[y][x] in "T#W"), key=lambda f: (f[1], f[0]))
        assert not any(_durch(G, i)["nie"][y, x] for x, y, _ in felder), f"Notgasse {i} trifft ein gesperrtes Feld"
        e.update(tor=list(g["tor"]), laenge_aussen_m=round(len(g["aussen"]) * K.FELD_M, 1), vorher=dict(Counter(c for _, _, c in felder)))
        if i in DURCH: e["durch"] = dict(Counter(B.get((x, y), "Wasser") for x, y, c in felder if (x, y) in B or c == "W"))
        ziel = g["innen"][-1]
        e.update(ziel=list(ziel), ziel_weg=_zielname(*ziel), laenge_m=round(len(g["innen"]) * K.FELD_M, 1),
                 luftlinie_m=round(math.hypot(ziel[0] - g["tor"][0], ziel[1] - g["tor"][1]) * K.FELD_M, 1), unter_schienen=_schienen(g["innen"] + g["aussen"]))
        out.append({**e, "mitte": [list(c) for c in g["innen"]], "mitte_aussen": [list(c) for c in g["aussen"]], "felder": [list(f) for f in felder]})
    return dict(lies_mich=["Notgassen der Karte „park“: die einzige Abweichung vom Raster der JSON. Geschrieben von tools/park/spiel.py, nicht von Hand.",
                           "felder = [x, y, Zeichen der JSON]: Diese Felder sind auf der Spielkarte Pflaster (.), Wasser wird Steg (=). durch = Felder in benannten Orten, nur bei den beiden Ausgängen am Hafenhotel. mitte = Mittelfelder der Gasse vom Durchlass im Zaun (tor) bis zum Weg (ziel),",
                           "mitte_aussen = vom Durchlass durch den Zaunstreifen bis vor den Zaun. Breite 3 Felder (3,84 m). Regeln und Kosten: tools/park/spiel.py, notgassen()."],
                breite_felder=GASSE, feld_m=K.FELD_M, kosten=KOSTEN, lichte_hoehe_m=LICHTE_HOEHE, gassen=out)


def schreibe_notgassen():
    N = notgassen()
    text = json.dumps(N, ensure_ascii=False, separators=(",", ":"))
    text = text.replace('"gassen":[', '"gassen":[\n').replace('},{"nr"', '},\n{"nr"').replace('"lies_mich":[', '"lies_mich":[\n ').replace('","', '",\n "', 2)
    K.NOTGASSEN.write_text(text + "\n", encoding="utf-8", newline="\n")
    K.notgassen.cache_clear(); K.spielraster.cache_clear(); K.hinaus.cache_clear()
    return N


# ---------- Spielkarte ----------
def spielkarte():
    """Feldraster des Spiels: Raster der JSON mit Notgassen, je Tür ein Zeichen der Legende, Start 2 x 2 Felder. -> dict(rows, legend, doors, labels)"""
    rows = [list(r) for r in K.spielraster()]
    for x, y, was in K.festes(): assert rows[y][x] in GEH, f"Festes {was}: Feld {x}/{y} ist {rows[y][x]!r} (python tools/park/festes.py neu laufen lassen)"; rows[y][x] = "T"
    legend, doors = {}, {}
    for ch, t in zip(TUERZEICHEN, K.tueren()):
        x, y = t["feld"]; ziel = K.raumkarte(t["kennung"])
        assert rows[y][x] == "D"
        rows[y][x] = ch; doors[f"{K.KARTE}-{t['kennung']}"] = [x, y]
        # Innenraum gebaut: Tür mit enter. Sonst Kulisse (n: 0, js/quest/tippen.js): Schild mit Namen, nicht antippbar, nichts dahinter
        legend[ch] = {"name": t["name"], "enter": ziel} if (K.ROOT / f"js/park/karten/{ziel}.gen.js").exists() else {"art": "q-tuerschild", "name": t["name"], "n": 0, "quiet": True}
    unten = (K.ROOT / f"js/park/karten/{gaenge_plan.KID}.gen.js").exists(); gang = {}
    for ch, t in zip(TUERZEICHEN[len(legend):], gaenge_plan.TUEREN):       # Kulissentüren hinunter in die Servicegänge: im Bild nichts als Fassade, nur ein Tipp genau aufs Feld soll sie meinen (getarnt)
        x, y = t["park"]; name = f"Kulissentür {t['name']}"
        assert rows[y][x] in "#T", f"{name}: Feld {x}/{y} ist {rows[y][x]!r}"
        rows[y][x] = ch; gang[t["kennung"]] = [x, y]
        legend[ch] = {"art": "q-tuerschild", "name": name, "ms": 300, "n": 1e9, "cd": 600, "enter": f"{gaenge_plan.KID}:{t['feld'][0]},{t['feld'][1]}", "quiet": True, "getarnt": True} if unten else {"art": "q-tuerschild", "name": name, "n": 0, "quiet": True, "getarnt": True}
    kid, name, at = anschluss.LEUCHTTURM
    for ch, (x, y, D) in zip(TUERZEICHEN[len(legend):], [(*at, {"name": name, "enter": kid}), *anschluss.verstecke(K.KARTE)]):      # auf begehbarem Boden: das Feld bleibt begehbar
        assert rows[y][x] in GEH, f"{D['name']}: Feld {x}/{y} ist {rows[y][x]!r}"
        rows[y][x] = ch; legend[ch] = D
    sx, sy = K.START
    for y in (sy, sy + 1):
        for x in (sx, sx + 1):
            assert rows[y][x] in ".P", f"Startfeld {x}/{y} ist {rows[y][x]!r}"
            rows[y][x] = "P"
    rows = ["".join(r) for r in rows]
    assert not any("D" in r for r in rows) and len(legend) == len(K.tueren()) + len(gang) + 7 == 95
    return dict(rows=rows, legend=legend, doors=doors, gangtueren=gang, labels=[[b["feld"][0], b["feld"][1], b["text"]] for b in K.A["beschriftungen"]])


# ---------- Ortsverzeichnis ----------
KIND = {"platz": "themenplatz"}            # sonst heißt die Art wie in der JSON; 'kind:platz' gehört schon Regeln der Ibiza-Pakete
MERKMAL = (("achterbahn", r"Coaster|Achterbahn"), ("wasserbahn", r"Rafting|Boot|Wildwasser"), ("kinder", r"Kinder"), ("turm", r"Tower"), ("station", r"^Station |Einstieg|Anleger"),
           ("erste-hilfe", r"Erste[ -]Hilfe|Medizinische|Sanität"), ("fruehstueck", r"Frühstück"), ("warten", r"^Wartebereich"))        # Merkmal, wenn Name oder Info der JSON so heißt
BEREICH = {"Vorplatz": "vorplatz", "Außerhalb": "ausserhalb"}
SCHLANGE = {"attraktion": 8, "gastro": 4, "eingang": 6, "service": 3, "wc": 2, "shop": 2, "hotel": 2}      # Felder der Schlange vor der Tür
PLAN = {"zone": "weg", "attraktion": "sport", "hotel": "haus", "eingang": "weg", "service": "haus", "shop": "haus", "gastro": "essen", "wc": "haus", "wasser": "baden", "platz": "weg", "parken": "weg"}


def _hilfen(rows):
    geh = lambda x, y: 0 <= x < W and 0 <= y < H and rows[y][x] in GEH              # begehbar ohne Türfelder (dort steht das Türschild)

    def nah(x, y, r=40, ok=geh):
        """nächstes Feld mit ok zu einem Punkt (Kommazahl), höchstens r Felder weit -> (x, y) | None"""
        fx, fy = int(x), int(y); best = None
        for ring in range(r + 2):
            if best and best[0] <= ring - 1: break
            for dy in range(-ring, ring + 1):
                for dx in range(-ring, ring + 1):
                    if max(abs(dx), abs(dy)) == ring and ok(fx + dx, fy + dy):
                        d = math.hypot(fx + dx + 0.5 - x, fy + dy + 0.5 - y)
                        if d <= r and (best is None or d < best[0]): best = (d, fx + dx, fy + dy)
        return best and best[1:]

    def reihe(x, y, dx, dy, n, tabu):
        """bis zu n freie Felder hintereinander ab (x, y): geradeaus, an einer Wand biegt die Reihe ab"""
        out = []
        while len(out) < n and geh(x, y) and (x, y) not in tabu:
            out.append((x, y)); tabu.add((x, y))
            for ex, ey in ((dx, dy), (dy, dx), (-dy, -dx)):
                if geh(x + ex, y + ey) and (x + ex, y + ey) not in tabu: dx, dy = ex, ey; x, y = x + ex, y + ey; break
            else: break
        return out

    def rand(felder, fest, um_punkt, tabu, n, abstand):
        """bis zu n freie Felder aus felder, die an ein Feld mit fest(x, y) grenzen, reihum um um_punkt verteilt, mindestens abstand Felder auseinander"""
        l = sorted((p for p in felder if geh(*p) and p not in tabu and any(fest(p[0] + dx, p[1] + dy) for dx, dy in NACHBARN)), key=lambda p: (math.atan2(p[1] + 0.5 - um_punkt[1], p[0] + 0.5 - um_punkt[0]), p))
        out = []
        for i in range(n):
            for p in l[len(l) * i // n:] if l else []:
                if all(max(abs(p[0] - q[0]), abs(p[1] - q[1])) >= abstand for q in out): out.append(p); tabu.add(p); break
        return out
    return geh, nah, reihe, rand


M = lambda p: [p[0] + 0.5, p[1] + 0.5]                 # Feld -> Stelle in seiner Mitte


def _platz(K_, felder, geh, nah, rand, tabu=None):
    """Stellen eines Platzes: Treffpunkt in der Mitte, sechs Sitze und vier Laternen am Rand"""
    tabu = set() if tabu is None else tabu
    frei = [p for p in felder if geh(*p)]
    if not frei: return {}
    cx, cy = sum(p[0] + 0.5 for p in frei) / len(frei), sum(p[1] + 0.5 for p in frei) / len(frei)
    drin = set(frei) - tabu; t = nah(cx, cy, 12, lambda x, y: all((x + a, y + b) in drin for a in (-1, 0, 1) for b in (-1, 0, 1))); S = {}       # rundum frei: hier steht die ganze Gruppe
    if t: S["treff"] = [M(t)]; tabu.add(t)
    fest = lambda x, y: not geh(x, y) and K_[y][x] not in TUERZEICHEN
    S["sitz"] = [M(p) for p in rand(frei, fest, (cx, cy), tabu, 6, 4)]
    S["gecko"] = [M(p) for p in rand(frei, fest, (cx + 0.01, cy + 0.01), tabu, 4, 6)]
    return {a: l for a, l in S.items() if l}


@functools.lru_cache(None)
def verteilerplatz():
    """Der Verteilerplatz hat in der JSON keinen Umriss. Gemessen: das Pflaster hinter dem Stahltor, auf dem ein Kreis von 11 Feldern Durchmesser Platz hat
    (breiter als jede Gasse: die breiteste misst 9,5 m = 7,4 Felder), zusammenhängend, am Tor. -> Felder"""
    G = gelaende(); tor = K.orte()["tor"]["rect"]; r = 5
    m = G["innen"].copy(); m[tor[1]:tor[3] + 1, tor[0]:tor[2] + 1] = False
    kreis = [(dx, dy) for dy in range(-r, r + 1) for dx in range(-r, r + 1) if dx * dx + dy * dy <= r * r + 0.5]
    schieb = lambda a, dx, dy: np.roll(np.roll(a, dy, 0), dx, 1)
    kern = m.copy()
    for dx, dy in kreis: kern &= schieb(m, dx, dy)
    offen = np.zeros_like(m)
    for dx, dy in kreis: offen |= schieb(kern, dx, dy)
    offen &= m
    start = min(((x, y) for y, x in zip(*np.nonzero(offen))), key=lambda p: math.hypot(p[0] - (tor[0] + tor[2]) / 2, p[1] - tor[1]))
    return sorted(flut([(int(start[0]), int(start[1]))], lambda x, y: offen[y, x]))


def orte(karte=None):
    """Ortsverzeichnis der Karte „park“: {kennung: {name, rect, kind, tags, teil, spots}} und die Einträge des Plans. Reihenfolge: Karte, Orte der JSON
    (zuerst die fünf Bereiche), Plätze ohne Umriss in der JSON, Wege mit ihren Stücken, Notausgänge, Sammelplätze, Serviceeingänge."""
    karte = karte or spielkarte(); rows = karte["rows"]; R = K.raster(); B = benannt(); I = K.infra(); N = K.notgassen()
    geh, nah, reihe, rand = _hilfen(rows); platz_da = lambda x, y: all(geh(x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1))      # rundum frei: hier steht die ganze Gruppe
    kid = lambda k: f"{K.KARTE}.{k}"
    zonen = lambda pts: list(dict.fromkeys(z for z in (K.zone_von(*p[:2]) for p in pts) if z))
    out = {K.KARTE: dict(name=K.A["name"], rect=[0, 0, W - 1, H - 1], kind="park", tags=["park", "draussen"], spots={})}
    plan = []; tuer = {t["kennung"]: t for t in K.tueren()}
    dach = {(t["feld"][0], t["feld"][1] - n) for t in K.tueren() if K.hinaus()[t["kennung"]][1] >= 0 for n in (1, 2)}      # dort hängen Vordach und Tafel der Vorbauten (k_eingang): Wer da stünde, wäre nicht zu sehen
    # 1. die 89 Orte der JSON
    for k, o in K.orte().items():
        art = o["art"]; text = f"{o['name']}\n{o['info']}"
        tags = ["park", art, o["zone"] or BEREICH[o["bereich"]]] + [m for m, muster in MERKMAL if re.search(muster, text, re.M)]
        if art == "zone": tags.append("welt")
        if "betrieb" in tags: tags.append("backstage")
        tags = list(dict.fromkeys(tags))
        S = {a: [list(p) for p in l] for a, l in o["stellen"].items()}; tabu = set(dach); t = tuer.get(k); eigen = lambda x, y, k=k: R[y][x] == "#" and B.get((x, y)) == k
        mitte = None
        if t:                                                # Tür: Stelle tuer mit dem Ziel, das sie später bekommt; davor Schlange, Theke, Sitze je nach Art
            x, y = t["feld"]; S["tuer"] = [[x + 0.5, y + 0.5, K.raumkarte(k)]]; d = K.hinaus()[k]
            n = 8 if "warten" in tags else SCHLANGE.get(art, 0)
            if n: S["schlange"] = [M(p) for p in reihe(x + d[0], y + d[1], d[0], d[1], n, tabu)]
            wand = [(x + dx, y + dy) for dy in range(-12, 13) for dx in range(-12, 13)]
            if art == "gastro" or k in ("kassen",) or "Information" in o["name"]: S["theke"] = [M(p) for p in rand(sorted(wand, key=lambda p: math.hypot(p[0] - x, p[1] - y))[:60], eigen, (x + 0.5, y + 0.5), tabu, 1, 1)]
            r = o["rect"]; ums_haus = [(a, b) for b in range(r[1] - 2, r[3] + 3) for a in range(r[0] - 2, r[2] + 3)]
            if art == "gastro":                               # an der eigenen Hauswand; steht dort überall die Schlange (Eiskiosk), eine Reihe davor
                um_haus = ((r[0] + r[2] + 1) / 2, (r[1] + r[3] + 1) / 2); zweite = lambda a, b, eigen=eigen: any(eigen(a + dx, b + dy) for dx, dy in NACHBARN)
                S["sitz"] = [M(p) for p in rand(ums_haus, eigen, um_haus, tabu, 6, 2) or rand(ums_haus, zweite, um_haus, tabu, 6, 2)]
            if art == "shop": S["verkauf"] = [M(p) for p in rand(sorted(wand, key=lambda p: math.hypot(p[0] - x, p[1] - y))[:120], eigen, (x + 0.5, y + 0.5), tabu, 2, 1)]
            mitte = nah(x + 0.5 + 2 * d[0], y + 0.5 + 2 * d[1], 6, lambda a, b: geh(a, b) and (a, b) not in tabu)
        if art == "platz" or k == "hafenbecken":
            feld_ = K.felder(o["umriss"])
            if art == "platz": S.update(_platz(rows, feld_, geh, nah, rand, tabu))
            else:                                             # Hafenbecken: vier Aussichten am Kai
                wasser = set(feld_); kai = {(x + dx, y + dy) for x, y in feld_ for dx, dy in NACHBARN}
                cx, cy = (o["rect"][0] + o["rect"][2]) / 2, (o["rect"][1] + o["rect"][3]) / 2
                S["aussicht"] = [[p[0] + 0.5, p[1] + 0.5, "hafen"] for p in rand(kai, lambda a, b: R[b][a] == "W" and (a, b) in wasser, (cx, cy), tabu, 4, 8)]
        elif art != "zone" and not mitte:                     # ohne Tür: Treffpunkt am nächsten freien Feld zur Mitte (Anlagen, Tore, Parkplätze)
            r = o["rect"]; mitte = nah((r[0] + r[2] + 1) / 2, (r[1] + r[3] + 1) / 2, 14, platz_da) or nah((r[0] + r[2] + 1) / 2, (r[1] + r[3] + 1) / 2, 14)
        if mitte and "treff" not in S: S["treff"] = [M(mitte)]
        out[kid(k)] = dict(name=o["name"], rect=o["rect"], kind=KIND.get(art, art), tags=tags, teil=K.KARTE, spots={a: l for a, l in S.items() if l})
        if art in PLAN and k != "betrieb" and "Personal" not in o["name"]:
            plan.append([kid(k), o["name"], "baden" if "wasserbahn" in tags else "bar" if art == "gastro" and re.search(r"Getränk|Bier", o["info"]) else "sport" if "warten" in tags else PLAN[art]])
    # 2. Plätze, die der Auftrag nennt und die in der JSON keinen eigenen Umriss haben: Fabrikhof (der Hof der Mini-Fabrik), Verteilerplatz (gemessen)
    mf = K.orte()["mini-fabrik"]; vp = verteilerplatz()
    for k, name, feld_, rect, mehr in (("fabrikhof", "Fabrikhof", K.felder(mf["umriss"]), mf["rect"], ["kinder"]),
                                       ("verteilerplatz", "Verteilerplatz", vp, [min(p[0] for p in vp), min(p[1] for p in vp), max(p[0] for p in vp), max(p[1] for p in vp)], ["eingang"])):
        tabu = dach | {(int(p[0]), int(p[1])) for l in out[kid("mini-fabrik")]["spots"].values() for p in l}
        out[kid(k)] = dict(name=name, rect=rect, kind="themenplatz", tags=["park", "platz", "maschinen", *mehr], teil=K.KARTE, spots=_platz(rows, feld_, geh, nah, rand, tabu))
        plan.append([kid(k), name, "weg"])
    # 3. die 27 Wege: je Weg ein Ort (Rechteck um die ganze Linie) und je Teilstück ein Bereich mit knappem Rechteck (teil = der Weg): Die Anzeige nennt den kleinsten Ort
    for w in K.wege():
        L = w["linie"]; r = w["breite"] / 2; id_ = kid("weg-" + w["kennung"]); tags = ["park", "weg", *zonen(L)]
        kiste = lambda pts: [max(0, math.floor(min(p[0] for p in pts) - r)), max(0, math.floor(min(p[1] for p in pts) - r)), min(W - 1, math.floor(max(p[0] for p in pts) + r)), min(H - 1, math.floor(max(p[1] for p in pts) + r))]
        lang = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(L, L[1:])]; halb = sum(lang) / 2; i = 0
        while halb > lang[i]: halb -= lang[i]; i += 1
        mitte = nah(L[i][0] + (L[i + 1][0] - L[i][0]) * halb / lang[i], L[i][1] + (L[i + 1][1] - L[i][1]) * halb / lang[i], 6)
        punkte = [q for q in (nah(p[0], p[1], 2) for p in L) if q]
        out[id_] = dict(name=w["name"], rect=kiste(L), kind="gasse", tags=tags, teil=K.KARTE, spots={a: l for a, l in dict(treff=[M(mitte)] if mitte else [], wegpunkt=[M(q) for q in punkte]).items() if l})
        plan.append([id_, w["name"], "weg"])
        for n, (a, b) in enumerate(zip(L, L[1:]), 1):
            out[f"{id_}-{n}"] = dict(name=w["name"], rect=kiste([a, b]), kind="gassenstueck", tags=["park", "weg", *zonen([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]])], teil=id_, spots={})
    # 4. Notausgänge mit ihrer Gasse, Sammelplätze, Serviceeingänge
    for g in N["gassen"]:
        x, y = g["ausgang"]; f = g["felder"]
        rect = [min(p[0] for p in f), min(p[1] for p in f), max(p[0] for p in f), max(p[1] for p in f)]
        S = dict(notausgang=[[x, y]], treff=[M(g["tor"])], gecko=[M(c) for c in (g["mitte"] + g["mitte_aussen"][1:])[::8]])      # Notlicht alle 8 Felder (rund 10 m)
        out[kid(f"notausgang-{g['nr']:02d}")] = dict(name=f"Notausgang {g['nr']}", rect=rect, kind="notausgang", tags=["park", "rettung", g["zone"] or "zaun"], teil=K.KARTE,
                                                   spots={a: l for a, l in S.items() if l})
        plan.append([kid(f"notausgang-{g['nr']:02d}"), f"Notausgang {g['nr']}", "weg"])
    for art, liste, halb, tags in (("sammelplatz", I["sammelplaetze"], 5, ["park", "rettung", "ausserhalb"]), ("serviceeingang", I["serviceeingaenge"], 3, ["park", "backstage", "tor"])):
        for p in liste:
            x, y = p["at"]; k = kid(K.kennung(p["name"].split(" · ")[0]))
            out[k] = dict(name=p["name"], rect=[max(0, int(x) - halb), max(0, int(y) - halb), min(W - 1, int(x) + halb), min(H - 1, int(y) + halb)], kind=art, tags=tags, teil=K.KARTE,
                          spots={"treff" if art == "sammelplatz" else "tor": [[x, y]]})
            if art == "sammelplatz": plan.append([k, p["name"], "weg"])
    # Kulissentüren der Servicegänge: je ein Ort von einem Feld (nicht im Plan, Merkmal backstage)
    for t in gaenge_plan.TUEREN:
        x, y = t["park"]; a, b = t["davor"]
        out[kid(f"kulissentuer-{t['kennung'].removeprefix('zugang-')}")] = dict(name=f"Kulissentür {t['name']}", rect=[x, y, x, y], kind="kulissentuer", tags=["park", "backstage", t["welt"], "aufzug"], teil=K.KARTE,
                                                                               spots={"tuer": [[x + 0.5, y + 0.5, f"{gaenge_plan.KID}:{t['feld'][0]},{t['feld'][1]}"]], "davor": [[a + 0.5, b + 0.5]]})
    # 5. Stellen aus der Infrastruktur: jede beim kleinsten Ort (Rechteck), in dem sie liegt. Es zählen die Orte der JSON, die Plätze und die Wege
    # (keine Wegstücke, damit `park` alle einsammelt; keine Notausgänge, ihr Rechteck umspannt die ganze Gasse)
    erste = [(k, o) for k, o in out.items() if o.get("teil") == K.KARTE and o["kind"] not in ("notausgang", "sammelplatz", "serviceeingang", "kulissentuer")]
    def wo(x, y, nur=lambda o: True):
        l = [(k, o) for k, o in erste if nur(o) and o["rect"][0] <= int(x) <= o["rect"][2] and o["rect"][1] <= int(y) <= o["rect"][3]]
        return min(l, key=lambda e: (e[1]["rect"][2] - e[1]["rect"][0] + 1) * (e[1]["rect"][3] - e[1]["rect"][1] + 1))[1] if l else out[K.KARTE]
    def setze(art, p, *mehr, **kw): wo(p[0], p[1], **kw)["spots"].setdefault(art, []).append([p[0], p[1], *mehr])
    for p in I["defibrillatoren"]: setze("defibrillator", p)
    for p in I["tourniquetspender"]: setze("tourniquet", p)
    for n, p in enumerate(K.staende(), 1): setze("stand", p, "mobil", n)
    for p in I["sektortore"]: setze("sektortor", p["at"], p["name"], nur=lambda o: o["kind"] == "eingang")
    verschoben = []
    for u in K.unterkuenfte():          # versteckt, meist im Gebäude oder unter Wasser: beim kleinsten Ort der JSON, in dessen Umriss sie liegt, sonst bei ihrem Bereich.
        x, y = u["at"]                  # Der Rahmen verlangt Stellen an begehbarem Boden: Die Stelle liegt vor der Tür des Orts, ohne Tür am nächsten begehbaren Feld; dahinter die wahre Lage
        drin = [k for k, o in K.orte().items() if o["art"] != "zone" and K.in_polygon(o["umriss"], x, y)]
        O = out[kid(min(drin, key=lambda k: K.orte()[k]["flaeche"]) if drin else K.zone_von(x, y))]
        q = O["spots"]["treff"][0][:2] if "tuer" in O["spots"] else M(nah(x, y, 60))
        O["spots"].setdefault("unterkunft", []).append([q[0], q[1], u["kennung"], x, y])
        verschoben.append((u["name"], O["name"], round(math.hypot(q[0] - x, q[1] - y) * K.FELD_M, 1)))
    return dict(orte=out, plan=plan, unterkunft_abstand_m=verschoben)


def rle(zeile):
    out = []; i = 0
    while i < len(zeile):
        j = i
        while j < len(zeile) and zeile[j] == zeile[i]: j += 1
        out.append(f"{zeile[i]}{j - i}"); i = j
    return "".join(out)


def bild_da():
    """bake-Angaben der Karte, wie sie jetzt eingetragen ist, wenn die Bilder unter art/park/karte-park/ liegen, sonst None (test/ibiza-welt/zusatzkarten.test.mjs verlangt zu jedem bake das Bild)"""
    f = K.ROOT / f"js/park/karten/{K.KARTE}.gen.js"
    if not f.exists() or not (K.ROOT / f"art/park/karte-{K.KARTE}/base-0-0-0.webp").exists(): return None
    t = f.read_text(encoding="utf-8"); return json.loads(t[t.index("export default ") + 15:t.rindex(";")]).get("bake")


def schreibe(bake=None):
    """Notgassen rechnen, dann Karte und Orte über den Rahmen schreiben und eintragen (tools/ibiza/zusatz.py). bake = Ergebnis von zusatz.backe (tools/park/bake.py all); ohne Angabe bleibt,
    was eingetragen ist, solange die Bilder da sind"""
    bake = bake or bild_da()
    spec = importlib.util.spec_from_file_location("zusatz", K.ROOT / "tools/ibiza/zusatz.py"); zusatz = importlib.util.module_from_spec(spec); spec.loader.exec_module(zusatz)
    zusatz.park()             # eigene Verzeichnisse der Park-Welt (docs/park/karten-umzug.md)
    N = schreibe_notgassen(); S = spielkarte(); O = orte(S); Z = K.zonenfeld(); zz = {k: k[0] for k in K.ZONEN}
    m = zusatz.mission(K.KARTE, K.A["name"], S["rows"], legend=S["legend"], labels=S["labels"], gate=K.START, bake=bake,
                       welt=dict(frei=True, massstab=K.FELD_M, name=K.A["name"], hin="Mit der Charter-Haunebu.", zurueck="Zurück geht es mit der Charter-Haunebu.", plan=O["plan"]),
                       doors=S["doors"], gangtueren=S["gangtueren"],      # Kennung des Zugangs unten -> Feld der Kulissentür; doors: spätere Innenkarte -> Türfeld (alle 61, auch die ohne enter)
                       # Bereich je Feld, zeilenweise lauflängenkodiert wie viertel der Stadtkarte: Zeichen + Anzahl (m12h30 …), - = außerhalb der fünf Bereiche
                       zonen={"zeichen": {v: k for k, v in zz.items()}, "rle": [rle("".join(zz.get(z, "-") for z in zeile)) for zeile in Z]})
    zusatz.schreibe(K.KARTE, m, O["orte"])
    return N, S, O


# ---------- Übergabe: Tabellen in docs/park/karte.md ----------
DOKU = K.ROOT / "docs/park/karte.md"
MARKE = ("<!-- tabellen:anfang (schreibt tools/park/spiel.py, nicht von Hand ändern) -->", "<!-- tabellen:ende -->")


def doku(N, S, O):
    """Tabellen der Übergabe: Türen mit späterem Ziel, alle Orte mit Art, Notgassen. Stehen in docs/park/karte.md zwischen den Marken."""
    orte_ = O["orte"]; J = K.orte(); z = []
    stellen = lambda o: ", ".join(f"{a} {len(l)}" for a, l in o["spots"].items()) or "–"
    kiste = lambda o: f"{o['rect'][0]}/{o['rect'][1]} bis {o['rect'][2]}/{o['rect'][3]}"
    z += ["### Türen (61) und ihr Ziel", "", "| Feld | Tür | Ort | Ziel, sobald es den Innenraum gibt | jetzt |", "|---|---|---|---|---|"]
    for ch, t in zip(TUERZEICHEN, K.tueren()):
        z.append(f"| {t['feld'][0]}/{t['feld'][1]} | {t['name']} | `park.{t['kennung']}` | `{K.raumkarte(t['kennung'])}` | {'offen' if 'enter' in S['legend'][ch] else 'Kulisse'} |")
    z += ["", "### Kulissentüren zu den Servicegängen (27)", "", "| Feld | Tür | Feld davor | führt nach `park-gaenge` | Abstand zum Zugang darunter |", "|---|---|---|---|---|"]
    for t in gaenge_plan.TUEREN: z.append(f"| {t['park'][0]}/{t['park'][1]} | Kulissentür {t['name']} | {t['davor'][0]}/{t['davor'][1]} | `park-gaenge.{t['kennung']}` (Feld {t['feld'][0]}/{t['feld'][1]}) | {t['abstand'] * K.FELD_M:.1f} m |")
    z += ["", "### Orte der JSON (89)", "", "| Kennung | Name | Art | Merkmale | Rechteck | Stellen |", "|---|---|---|---|---|---|"]
    for k in J:
        o = orte_[f"park.{k}"]; z.append(f"| `park.{k}` | {o['name']} | {o['kind']} | {', '.join(o['tags'][1:])} | {kiste(o)} | {stellen(o)} |")
    z += ["", "### Weitere Orte (aus `daten.json`, `infrastruktur` und den Notgassen)", "", "| Kennung | Name | Art | Merkmale | Rechteck | Stellen |", "|---|---|---|---|---|---|"]
    for k, o in orte_.items():
        if k == K.KARTE or k[5:] in J or o["kind"] == "gassenstueck": continue
        n = sum(1 for q in orte_.values() if q.get("teil") == k)
        z.append(f"| `{k}`{f' und `{k}-1` bis `-{n}`' if n else ''} | {o['name']} | {o['kind']}{' (Stücke: gassenstueck)' if n else ''} | {', '.join(o['tags'][1:])} | {kiste(o)} | {stellen(o)} |")
    z += ["", "### Notgassen", "", "| Nr. | Ausgang (m) | Bereich | Gasse bis zum Weg | mündet auf | Luftlinie | Durchlass im Zaunstreifen | geänderte Felder | Schienen darüber |", "|---|---|---|---|---|---|---|---|---|"]
    for g in N["gassen"]:
        v = g["vorher"]; f = f"{len(g['felder'])} (" + ", ".join(f"{c} {v[c]}" for c in "T#W" if c in v) + ")" + (", davon " + ", ".join(f"{k} {n}" for k, n in g["durch"].items()) if "durch" in g else ""); kopf = f"| {g['nr']} | {g['ausgang_meter'][0]}/{g['ausgang_meter'][1]} | {g['zone'] or '–'} |"
        sch = ", ".join(f"{b['bahn']} {b['hoehe_m']} m" for b in g["unter_schienen"]) or "–"
        z.append(f"{kopf} {g['laenge_m']} m | {g['ziel_weg']} (Feld {g['ziel'][0]}/{g['ziel'][1]}) | {g['luftlinie_m']} m | {g['laenge_aussen_m']} m | {f} | {sch} |")
    return "\n".join(z)


def schreibe_doku(N, S, O):
    if not DOKU.exists(): return
    t = DOKU.read_text(encoding="utf-8")
    if MARKE[0] not in t or MARKE[1] not in t: return
    a, b = t.index(MARKE[0]) + len(MARKE[0]), t.index(MARKE[1])
    DOKU.write_text(t[:a] + "\n\n" + doku(N, S, O) + "\n\n" + t[b:], encoding="utf-8", newline="\n")


# ---------- Probebild ----------
FARBE = {"#": (120, 70, 60), "W": (60, 130, 210), "T": (40, 95, 50), ",": (150, 200, 120), "_": (110, 110, 115), "=": (200, 150, 80), ".": (235, 222, 190), "P": (255, 0, 255)}


def bild(ziel, x0=0, y0=0, x1=W - 1, y1=H - 1, z=2, orte=None):
    from PIL import Image, ImageDraw
    rows = K.spielraster(); R = K.raster()
    im = Image.new("RGB", ((x1 - x0 + 1) * z, (y1 - y0 + 1) * z)); d = ImageDraw.Draw(im)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            c = (255, 0, 0) if R[y][x] == "D" else (250, 220, 40) if rows[y][x] != R[y][x] else FARBE[R[y][x]]
            d.rectangle([(x - x0) * z, (y - y0) * z, (x - x0 + 1) * z - 1, (y - y0 + 1) * z - 1], fill=c)
    P = lambda x, y: ((x - x0) * z, (y - y0) * z)
    for p in K.infra()["notausgaenge"]: a, b = P(*p); d.ellipse([a - 2 * z, b - 2 * z, a + 2 * z, b + 2 * z], outline=(255, 255, 255), width=2)
    if z >= 6:
        for gx in range(x0 - x0 % 10 + 10, x1 + 1, 10): d.line([P(gx, y0), P(gx, y1 + 1)], fill=(0, 0, 0)); d.text((P(gx, y0)[0] + 2, 2), str(gx), fill=(255, 255, 255))
        for gy in range(y0 - y0 % 10 + 10, y1 + 1, 10): d.line([P(x0, gy), P(x1 + 1, gy)], fill=(0, 0, 0)); d.text((2, P(x0, gy)[1] + 2), str(gy), fill=(255, 255, 255))
        ART = {"tuer": (255, 0, 0), "schlange": (120, 120, 120), "theke": (255, 140, 0), "sitz": (40, 90, 255), "treff": (0, 0, 0), "gecko": (255, 255, 120), "verkauf": (160, 60, 200), "defibrillator": (255, 60, 200),
               "tourniquet": (255, 160, 0), "stand": (140, 90, 40), "notausgang": (255, 255, 255), "sektortor": (0, 255, 255), "unterkunft": (0, 230, 230), "aussicht": (0, 200, 180), "wegpunkt": (90, 90, 90)}
        for k, o in (orte or {}).items():
            r = o["rect"]
            if o.get("teil") == K.KARTE and o["kind"] not in ("zone", "gasse"): d.rectangle([*P(r[0], r[1]), *P(r[2] + 1, r[3] + 1)], outline=(255, 200, 0))
            for art, l in o["spots"].items():
                if art == "parkplatz": continue
                for p in l: a, b = P(p[0], p[1]); d.ellipse([a - z / 3, b - z / 3, a + z / 3, b + z / 3], fill=ART.get(art, (255, 255, 255)), outline=(0, 0, 0))
    im.save(ziel)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["bild"]:
        bild(a[1], *(int(v) for v in a[2:]), orte=orte()["orte"])
    else:
        N, S, O = schreibe()
        schreibe_doku(N, S, O)
        for g in N["gassen"]:
            print(f"Notausgang {g['nr']} bei {g['ausgang']} ({g['zone']}): " + (f"{g['laenge_m']} m bis {g['ziel_weg']} {g['ziel']}, Luftlinie {g['luftlinie_m']} m, Schienen {g['unter_schienen']}, durch {g.get('durch')}")
                  + f"; Durchlass {g.get('laenge_aussen_m')} m; Felder {g.get('vorher')}")
        vp = verteilerplatz()
        print(f"geänderte Felder: {sum(len(g['felder']) for g in N['gassen'])} · Verteilerplatz gemessen: {len(vp)} Felder = {len(vp) * K.FELD_M ** 2:.0f} m² (Auftrag: {next(p['flaeche'] for p in K.D['plaetze'] if p['name'] == 'Verteilerplatz')} m²)")
        print("Arten:", dict(Counter(o["kind"] for o in O["orte"].values())))
        print("Stellen:", dict(Counter(a for o in O["orte"].values() for a, l in o["spots"].items() for _ in l)))
        print("Türen ohne Innenraum:", sum("enter" not in d for d in S["legend"].values()), "von", len(S["legend"]), "· Plan:", len(O["plan"]), "Einträge", dict(Counter(p[2] for p in O["plan"])))
        print("Unterkünfte, Abstand der Stelle zur wahren Lage (m):", O["unterkunft_abstand_m"])
