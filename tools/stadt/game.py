"""Spieldaten der Stadtkarte: Feldraster (Kollision), Tueren, Schilder -> js/quest/karten/stadt.gen.js; Orte -> js/ibiza/orte/stadt.gen.js
(orte.py). Aufruf: python tools/stadt/game.py   (schreibt beide Dateien; `bake` bleibt leer, bis export.py Bilder gebacken hat)
Feldzeichen wie auf der Hotelkarte: # fest (Haus, Mauer), W Wasser, T nicht begehbar (Hof, Gruen, Hang, Fels), . Pflaster, _ Asphalt,
= Steg, : Trampelpfad, Buchstaben = Tueren (Legende mit enter), P = Ankunft."""
import functools, json, math, pathlib, sys
from collections import deque
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, scene as S, viertel as V, plan

WALK = set(".,:_=")
CH = {S.STRASSE: "_", S.STEG: "=", S.PFAD: ":"}


def _fett(kl, pts, klasse, schutz, wand=None):
    """Weg mindestens 2 Felder breit ins Feldraster stempeln: entlang der Linie 2x2-Bloecke. Von den vier Bloecken um das Feld der Linie
    zaehlt der mit den wenigsten gesperrten Feldern (Stadtmauer, Mauer daneben, Wasser, Sockel), dann der naechste zur Linie; bei
    schraegem Versatz kommt der Zwischenblock dazu. Eine Mauer oeffnet sich nur dort, wo die Linie selbst durch ihr Feld laeuft."""
    last = None

    def zu(x, y, cx, cy):
        if not (1 <= x < F.WT - 1 and 1 <= y < F.HT - 1): return True
        if schutz is not None and schutz[y, x]: return True
        if wand is not None and wand[y, x] and not wand[cy, cx]: return True      # Mauer neben dem Weg bleibt; laeuft die Linie selbst durch ein Mauerfeld, oeffnet sich der Durchgang 2 Felder breit
        c = kl[y, x]
        return c == S.SOCKEL or (c == S.WASSER and klasse != S.STEG)

    def stamp(bx, by, cx, cy):
        for dy in (0, 1):
            for dx in (0, 1):
                x, y = bx + dx, by + dy
                if zu(x, y, cx, cy): continue
                if kl[y, x] in S.BEGEHBAR and klasse not in (S.TREPPE, S.RAMPE): continue
                kl[y, x] = klasse
    for a, b in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5))
        for i in range(n + 1):
            tx, ty = F.m2t(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
            cx, cy = int(math.floor(tx)), int(math.floor(ty))
            best = None
            for bx in (cx - 1, cx):
                for by in (cy - 1, cy):
                    sc = sum(zu(bx + dx, by + dy, cx, cy) for dx in (0, 1) for dy in (0, 1)) * 10 + abs(bx + 1 - tx) + abs(by + 1 - ty) - (0.3 if last == (bx, by) else 0)
                    if best is None or sc < best[0]: best = (sc, bx, by)
            bx, by = best[1], best[2]
            if last and bx != last[0] and by != last[1]: stamp(bx, last[1], cx, cy)
            if last != (bx, by): stamp(bx, by, cx, cy)
            last = (bx, by)


def _reach(ok, sx, sy):
    seen = np.zeros(ok.shape, bool); seen[sy, sx] = True; q = deque([(sx, sy)])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = x + dx, y + dy
            if 0 <= a < ok.shape[1] and 0 <= b < ok.shape[0] and ok[b, a] and not seen[b, a]:
                seen[b, a] = True; q.append((a, b))
    return seen


# Fahrzeuge aus tools/stadt/v_west.py (Linienbus am Busbahnhof, drei Taxis, zwoelf geparkte Autos, Lieferwagen) stehen auf der Fahrbahn: Felder, die sie zu
# mindestens 30 % decken, sind nicht begehbar ("T"). Aendert v_west.FAHRZEUGE, diese Liste nachziehen (Footprint aus Lage, Richtung und Mass des Bausteins).
FEST_DAZU = [(360, 285), (360, 286), (360, 287), (362, 290), (362, 291), (362, 292), (364, 296), (364, 297), (364, 298), (364, 306), (364, 307), (364, 308), (366, 302), (366, 303),
             (366, 304), (369, 315), (369, 316), (369, 317), (369, 318), (370, 315), (370, 316), (370, 317), (370, 318), (370, 319), (370, 320), (377, 333), (377, 334), (377, 335),
             (377, 338), (377, 339), (377, 340), (377, 345), (377, 346), (377, 347), (378, 352), (378, 353), (378, 354), (378, 361), (378, 362), (378, 363), (378, 367), (378, 368),
             (378, 369), (379, 376), (379, 377), (379, 378), (379, 383), (379, 384), (379, 385), (387, 270), (387, 271), (388, 270), (391, 269), (391, 270), (392, 269), (392, 270),
             (395, 268), (395, 269), (396, 268), (396, 269)]
# Abnahme 26.12.2026: Denkmaeler, die groesser gezeichnet sind als ihr fester Sockel; Figuren liefen hindurch. Grabfigur am Rathausplatz (liegt auf der Kante zweier Felder,
# kein Sockel im Plan), umzaeuntes Beet um das Denkmal an der Vara de Rey (5 x 4 Felder um den Sockel 374-376 / 200-201), untere Stufen des Obelisken.
FEST_DAZU += [(157, 115), (158, 115), (235, 296), (236, 296)] + [(x, y) for x in range(373, 378) for y in range(199, 203)]
# Korrektur 26.12.2026: Der Sockel des Obelisken ist mit seinen Stufen gezeichnet (oberer Block 234-237 / 294-295, breite Stufe 233-238 / 296); die Baenke
# daneben (233/295, 238/295, 236/297) bleiben frei.
FEST_DAZU += [(x, y) for x in range(234, 238) for y in (294, 295)] + [(x, 296) for x in range(233, 239)]
# Fahrbahn, die ein Viertel als Pflaster zeichnet (v_west.STIL flaechen mit Klasse "strasse": Fussgaengerzone an der Placa del Parc, Insel am Bushalt, Platz vor dem
# Eiscafe): Feldzeichen "." statt "_", sonst stehen Tische und Wartende laut Karte auf Asphalt. Rechtecke wie dort (x0, y0, x1, y1), bei Aenderung nachziehen.
PFLASTER = [(340, 179, 352, 200), (368, 314, 378, 328), (390, 191, 402, 201)]
# Rumpf der Party-Yacht am Kopf von Steg 2, in Feldern unter dem Tuerfeld (dx, dy): gezeichnet 4 Felder breit und 21 lang, der Bug laeuft ab Zeile 16 spitz zu
RUMPF = [(a, b) for b in range(1, 16) for a in (-1, 0, 1, 2)] + [(a, b) for b in range(16, 20) for a in (0, 1)]
KEIN_AUFWEITEN = [(0, 290, 75, 389)]        # Felder x0, y0, x1, y1: an der Mole bleibt die Mauer in der Mitte ganz (der Streifen zur See ist nur schraeg 2 Felder breit)


def _aufweiten(kl, geh, schutz, start, meld):
    """Engstellen aufweiten. Flaechen, die ein 2x2-Block vom Start aus nicht erreicht, haengen nur ueber einen 1 Feld breiten Durchlass am Netz
    (Mauer neben dem Weg, Hausecke, schraeger Versatz). Jede solche Flaeche ab 6 Feldern bekommt den billigsten 2 Felder breiten Anschluss:
    Felder von Hof, Gruen, Hang, Fels und Stuetzmauer kosten 1, Hausfelder 2; Stadtmauer, Wasser, Sockel und der Rand bleiben immer fest.
    Hoechstens 6 Punkte je Anschluss, sonst bleibt die Engstelle (und steht in der Meldung)."""
    import heapq
    H, W = geh.shape
    fest = schutz | (kl == S.WASSER) | (kl == S.SOCKEL)
    fest[0] = fest[-1] = True; fest[:, 0] = fest[:, -1] = True
    for x0, y0, x1, y1 in KEIN_AUFWEITEN: fest[y0:y1 + 1, x0:x1 + 1] = True
    n = 0
    for _ in range(120):
        blk = geh[:-1, :-1] & geh[1:, :-1] & geh[:-1, 1:] & geh[1:, 1:]
        bs = _reach(blk, *start)
        fett = np.zeros_like(geh); fett[:-1, :-1] |= bs; fett[1:, :-1] |= bs; fett[:-1, 1:] |= bs; fett[1:, 1:] |= bs
        duenn = geh & ~fett
        comp = np.zeros((H, W), np.int32); gross = {}                      # Flaechen der duennen Felder
        for y, x in zip(*np.nonzero(duenn)):
            if comp[y, x]: continue
            c = len(gross) + 1; comp[y, x] = c; q = deque([(x, y)]); k = 0
            while q:
                a, b = q.popleft(); k += 1
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if duenn[b + dy, a + dx] and not comp[b + dy, a + dx]: comp[b + dy, a + dx] = c; q.append((a + dx, b + dy))
            gross[c] = k
        ziel = blk & ~bs
        if not ziel.any(): break
        pr = np.where(geh, 0, np.where(fest, 99, np.where(kl == S.GEBAEUDE, 2, 1))).astype(np.int32)
        bp = pr[:-1, :-1] + pr[1:, :-1] + pr[:-1, 1:] + pr[1:, 1:]
        dist = np.full(bp.shape, 99, np.int32); vor = {}
        heap = []
        for y, x in zip(*np.nonzero(bs)):
            if not (bs[y, x - 1] and bs[y, x + 1] and bs[y - 1, x] and bs[y + 1, x]): dist[y, x] = 0; heap.append((0, x, y))      # nur der Saum
            else: dist[y, x] = 0
        heapq.heapify(heap); fertig = set(); neu = False
        while heap:
            d, x, y = heapq.heappop(heap)
            if d > dist[y, x]: continue
            if ziel[y, x]:
                c = comp[y, x] or comp[y + 1, x] or comp[y, x + 1] or comp[y + 1, x + 1]
                if c in fertig or gross.get(c, 0) < 6: continue
                fertig.add(c); a, b = x, y; kla = int(kl[y, x]); um = []
                while (a, b) in vor:
                    for dy in (0, 1):
                        for dx in (0, 1):
                            if not geh[b + dy, a + dx]: um.append((a + dx, b + dy, int(kl[b + dy, a + dx]))); kl[b + dy, a + dx] = kla if kla in S.BEGEHBAR else S.GASSE; geh[b + dy, a + dx] = True
                    a, b = vor[(a, b)]
                if um: neu = True; n += len(um); meld.append(f"Engstelle bei {x}/{y} aufgeweitet ({gross[c]} Felder dahinter): " + ", ".join(f"{a}/{b} {S.NAMES[k]}" for a, b, k in um))
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = x + dx, y + dy
                if not (0 < a < W - 2 and 0 < b < H - 2): continue
                nd = d + int(bp[b, a])
                if nd <= 6 and nd < dist[b, a]: dist[b, a] = nd; vor[(a, b)] = (x, y); heapq.heappush(heap, (nd, a, b))
        if not neu: break
    return n


def _breiter(kl, geh, meld):
    """1 Feld breite Stuecke verbreitern: Jedes begehbare Feld, das in keinem begehbaren 2x2-Block liegt, bekommt den billigsten Block dazu
    (Hof, Gruen, Hang, Fels je 1, Haus 1,2; hoechstens 2 Felder je Block). Stadtmauer, Stuetzmauern, Wasser, Sockel und der Rand bleiben fest:
    Ein Stueck zwischen zwei Mauern bleibt 1 Feld breit."""
    H, W = geh.shape
    fest = (kl == S.MAUER) | (kl == S.WASSER) | (kl == S.SOCKEL)
    fest[0] = fest[-1] = True; fest[:, 0] = fest[:, -1] = True
    for x0, y0, x1, y1 in KEIN_AUFWEITEN: fest[y0:y1 + 1, x0:x1 + 1] = True
    n = 0
    for _ in range(6):
        blk = geh[:-1, :-1] & geh[1:, :-1] & geh[:-1, 1:] & geh[1:, 1:]
        im = np.zeros_like(geh); im[:-1, :-1] |= blk; im[1:, :-1] |= blk; im[:-1, 1:] |= blk; im[1:, 1:] |= blk
        k = 0
        for y, x in zip(*np.nonzero(geh & ~im)):
            best = None
            for bx in (x - 1, x):
                for by in (y - 1, y):
                    fs = [(bx + dx, by + dy) for dy in (0, 1) for dx in (0, 1)]
                    if any(fest[b, a] for a, b in fs): continue
                    c = sum(0 if geh[b, a] else 1.2 if kl[b, a] == S.GEBAEUDE else 1 for a, b in fs)
                    if c <= 2.4 and (best is None or c < best[0]): best = (c, fs)
            if best and best[0] > 0:
                for a, b in best[1]:
                    if not geh[b, a]: kl[b, a] = kl[y, x]; geh[b, a] = True; k += 1
        n += k
        if not k: break
    if n: meld.append(f"1 Feld breite Stücke verbreitert: {n} Felder (Hof, Grün, Hang, Hausrand)")
    return n


@functools.lru_cache(None)
def raster():
    """-> dict(kl: Bodenklasse je Feld (nach dem Stempeln der Wege), rows: Feldzeichen, start, seen: zu Fuss erreichbar, fett: mit drei
    Figuren nebeneinander erreichbar (Felder, die ein 2x2-Block vom Start aus ueberstreichen kann))"""
    kl = S.feldklasse_roh().copy(); k = round(F.RES * S.GP)
    tor = S.Canvas()
    for t in plan.TORE: tor.line(t["weg"], 255, t.get("breit", 4.6))
    sm = S.mauer_maske(True) & ~(tor.arr() > 0)
    schutz = sm.reshape(F.HT, k, F.WT, k).mean(axis=(1, 3)) > 0.3          # Stadtmauer: kein Weg stempelt sie auf, nur die Tore
    for x, y in plan.MAUER_OFFEN: schutz[y, x] = False; kl[y, x] = S.BOLLWERK
    kl[schutz] = S.MAUER
    wand = np.zeros((F.HT, F.WT), bool)                                    # Stuetzmauern und Mauern: jedes Feld, durch das die Linie laeuft, ist fest
    for w in S.mauern():
        if w["art"] == "stadtmauer": continue
        for a, b in zip(w["m"], w["m"][1:]):
            n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25))
            for i in range(n + 1):
                tx, ty = F.m2t(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
                if 0 <= int(tx) < F.WT and 0 <= int(ty) < F.HT: wand[int(ty), int(tx)] = True
    kl[wand & (kl != S.WASSER) & (kl != S.GEBAEUDE)] = S.MAUER
    for w in S.wege(): _fett(kl, w["m"], w["kl"], schutz, wand)
    for t in plan.TORE: _fett(kl, t["weg"], t.get("kl", S.GASSE), None, wand)
    geh = np.isin(kl, S.BEGEHBAR)
    geh[0] = geh[-1] = False; geh[:, 0] = geh[:, -1] = False
    for x, y in FEST_DAZU: geh[y, x] = False
    tx, ty = (int(v) for v in F.m2t(*plan.START))
    best = None
    for y in range(ty - 8, ty + 9):
        for x in range(tx - 8, tx + 9):
            if geh[y:y + 2, x:x + 2].all():
                d = (x - tx) ** 2 + (y - ty) ** 2
                if best is None or d < best[0]: best = (d, x, y)
    assert best, "kein freier 2x2-Block am Start"
    sx, sy = best[1], best[2]
    seen = _reach(geh, sx, sy)
    insel = geh & ~seen
    kl[insel] = S.HOF                                   # begehbare Inseln ohne Anschluss sind Hof
    geh &= seen
    meld = []
    weit = 0
    for _ in range(3):
        k = _breiter(kl, geh, meld) + _aufweiten(kl, geh, schutz, (sx, sy), meld)
        weit += k
        if not k: break
    blk = geh[:-1, :-1] & geh[1:, :-1] & geh[:-1, 1:] & geh[1:, 1:]
    bs = _reach(blk, sx, sy)
    fett = np.zeros_like(geh); fett[:-1, :-1] |= bs; fett[1:, :-1] |= bs; fett[:-1, 1:] |= bs; fett[1:, 1:] |= bs
    rows = []
    for y in range(F.HT):
        row = []
        for x in range(F.WT):
            c = int(kl[y, x])
            row.append("W" if c == S.WASSER else "#" if c in S.FEST else ("." if c == S.STRASSE and any(a <= x < d and b <= y < e for a, b, d, e in PFLASTER) else CH.get(c, ".")) if geh[y, x] else "T")
        rows.append(row)
    for y in range(F.HT): rows[y][0] = rows[y][-1] = "#"
    rows[0] = ["#"] * F.WT; rows[-1] = ["#"] * F.WT
    return dict(kl=kl, rows=rows, start=(sx, sy), seen=geh, fett=fett, inseln=int(insel.sum()), aufgeweitet=weit, meldungen=meld)


@functools.lru_cache(None)
def karte():
    """Feldraster mit Tueren und Start, Legende, Schilder, Orte"""
    import orte
    R = raster(); rows = [list(r) for r in R["rows"]]
    K = orte.build(rows, R)
    legend = {}; doors = {}
    for ch, t in zip("abcdefghjlmnopqrstuvyz", plan.TUEREN):
        x, y = K["tueren"][t["enter"]]
        rows[y][x] = ch
        legend[ch] = {"art": "q-tuerschild", "name": t["name"], "ms": 300, "n": 1e9, "cd": 600, "enter": t["enter"], "quiet": True}
        doors[t["enter"]] = [x, y]
        if t["enter"] == "stadt-yacht":                      # fester Rumpf unter der Gangway: Ein Tipp auf die Yacht fuehrt so zur Tuer
            for a, b in RUMPF:                               # (Aussenkarte: Die Tuer muss an ein '#' ihres Gebaeudes grenzen). Das Boot selbst zeichnet v_hafen am Liegeplatz „kopf“.
                if rows[y + b][x + a] == "W": rows[y + b][x + a] = "#"          # der ganze gezeichnete Rumpf: Schwimmer und Treibgut bleiben draussen
    sx, sy = R["start"]
    for b in (sy, sy + 1):                                   # Start: 2 x 2 Felder, dort setzt die Ansicht die Gruppe ab
        for a in (sx, sx + 1): rows[b][a] = "P"
    labels = [[round(F.m2t(*o["mitte"])[0], 1), round(F.m2t(*o["mitte"])[1], 1), o["schild"]] for o in plan.ORTE if o.get("schild")]
    return dict(rows=rows, legend=legend, labels=labels, doors=doors, start=[sx, sy], orte=K["orte"], meldungen=K["meldungen"], raster=R)


def rle(zeile):
    out = []; i = 0
    while i < len(zeile):
        j = i
        while j < len(zeile) and zeile[j] == zeile[i]: j += 1
        out.append(f"{zeile[i]}{j - i}"); i = j
    return "".join(out)


PLAN_ART = {"laden": "haus", "markt": "haus", "markthalle": "haus", "lokal": "essen", "stadtbar": "bar", "kirche": "haus", "burg": "haus", "bollwerk": "haus", "tor": "haus",
            "waffenhof": "haus", "faehre": "haus"}                      # Art auf dem Plan der Stadt (Farbe); alles andere ist "weg"
RAUM_NAME = {"stadt-kathedrale": "Kathedrale", "stadt-museum": "Museum im Bollwerk", "stadt-yacht": "Yacht", "stadt-club": "Club", "stadt-laden": "Souvenirladen", "stadt-lokal": "Restaurant"}


@functools.lru_cache(None)
def _zusatz():
    """tools/ibiza/zusatz.py laden, ohne dass dessen Ordner die gleichnamigen Module von hier (frame, scene, orte) verdeckt"""
    import importlib.util
    spec = importlib.util.spec_from_file_location("zusatz", F.ROOT / "tools/ibiza/zusatz.py"); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    hier = str(pathlib.Path(__file__).resolve().parent)
    sys.path[:] = [hier] + [q for q in sys.path if q not in (hier, str(mod.HIER))]
    return mod


def torfelder(t):
    """Felder, die ein Tor verschliessen: 5 x 5 um den Knoten, an dem der Weg die Stadtmauer kreuzt (pruef.py und der Test sperren damit Tore)"""
    tx, ty = (int(v) for v in F.m2t(*t["knoten"]))
    return [tx - 2, ty - 2, tx + 2, ty + 2]


def mission(bake=None):
    """Missionsobjekt im Format des Rahmens (tools/ibiza/zusatz.py). Dazu, nur fuer Pakete und Zeichner: doors (Tuerfeld je Ziel), tore (Durchgaenge der
    Stadtmauer: Kennung, Name, zu = Rechteck in Feldern, das das Tor verschliesst), viertel und stufen je Feld (lauflaengenkodiert)."""
    zusatz = _zusatz()
    K = karte(); vf = V.feld(); st = S.stufe_feld()
    plan_orte = [["stadt." + o["id"], o["name"], PLAN_ART.get(o["kind"], "weg")] for o in plan.ORTE] + [[t["enter"], RAUM_NAME[t["enter"]], "haus"] for t in plan.TUEREN]
    return zusatz.mission(
        "stadt", "Ibiza-Stadt", K["rows"], legend={ch: {"name": D["name"], "enter": D["enter"]} for ch, D in K["legend"].items()}, bake=bake, labels=K["labels"], gate=K["start"],
        welt=dict(frei=True, massstab=F.RES, name="Ibiza-Stadt", hin="Mit dem Bus vom Kreisel, dem Boot vom Strand oder dem Taxi von der Vorfahrt.",
                  zurueck="Zurück ins Hotel geht es mit dem Bus vom Hafen, dem Boot vom Anleger oder einem Taxi.", plan=plan_orte),
        unitScale=1.2, doors=K["doors"],
        tore=[{"id": t["id"], "name": t["name"], "zu": torfelder(t)} for t in plan.TORE],
        # Viertel je Feld, zeilenweise lauflaengenkodiert: Zeichen + Anzahl (h12m30 …); Hoehenstufe je Feld ebenso mit Buchstaben a = 0, b = 1 … (je 3 m)
        viertel={"zeichen": dict(zip(V.ZEICHEN, V.NAMEN)), "rle": [rle("".join(V.ZEICHEN[i] for i in vf[y])) for y in range(F.HT)]},
        stufen={"meter": S.STUFE_M, "rle": [rle("".join(chr(97 + min(25, int(v))) if v < 26 else chr(65 + int(v) - 26) for v in st[y])) for y in range(F.HT)]})


def write(bake=None):
    """Karte und Orte ueber den Rahmen schreiben und eintragen (zusatz.schreibe). bake: Angaben zu gebackenen Bildern (export.py); ohne Bilder steht
    kein bake in der Karte (test/ibiza-welt/zusatzkarten.test.mjs verlangt zu jedem bake das Bild), die Ansicht malt dann aus Feldern."""
    import orte
    K = karte()
    _zusatz().schreibe("stadt", mission(bake), K["orte"])
    orte.bericht(K)
    R = K["raster"]
    for t in R["meldungen"]: print("  +", t)
    print(f"aufgeweitet: {R['aufgeweitet']} Felder")
    print(f"{F.WT} x {F.HT} Felder, begehbar {int(R['seen'].sum())}, zu dritt nebeneinander {int(R['fett'].sum())}, Inseln entfernt {R['inseln']}, Start {K['start']}, Türen {len(K['legend'])}")


def bild_da():
    """Angaben zu den Bildern, die schon unter art/ibiza/in-stadt/ liegen (Rohkarte aus `bake.py all` oder die fertige Karte), sonst None"""
    import hashlib, re
    d = F.ROOT / "art/ibiza/in-stadt"; fs = sorted(d.glob("base-*.webp")) if d.exists() else []
    if not fs: return None
    h = hashlib.sha256()
    for f in sorted(d.glob("*.webp")): h.update(f.name.encode()); h.update(str(f.stat().st_size).encode())
    top = {}
    for f in d.glob("top-*.webp"):
        L, x, y = (int(v) for v in re.match(r"top-(\d+)-(\d+)-(\d+)", f.name).groups()); top.setdefault(L, []).append(y * 100 + x)
    return dict(dir="art/ibiza/in-stadt", chunk=512, levels=1 + max(int(f.name.split("-")[1]) for f in fs), v=h.hexdigest()[:8], top={L: sorted(v) for L, v in sorted(top.items())})


if __name__ == "__main__":
    # ohne Angabe: Spieldaten mit bake fuer die Bilder unter art/ibiza/in-stadt/ (die fertige Karte von `bau`; so steht es im Repo) · „ohne“: ohne bake (die Ansicht malt dann aus Feldern)
    write(None if sys.argv[1:] == ["ohne"] else bild_da())
