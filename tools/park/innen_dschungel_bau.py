"""Grundlagen der Innenraeume des Parks, Gruppe Dschungelabenteuer (Stufe 8). Geometrie kommt aus tools/park/data/imaginelane-karte.json:
Feld (i, j) eines Erdgeschosses ist das Aussenfeld (x0 + i, y0 + j) des rechteck der JSON, 1 Feld = 1,28 m. Der Umriss (umriss_meter) wird in
Felder gerastert (Feldmitte im Umriss); die aeusserste Reihe im Umriss ist Wand (Wandstaerke geht nach innen), alles ausserhalb ist Wand.

Bau(kennung)      Lage, Maske, Tuerfeld aussen, Treppen der Servicegaenge im Umriss, Mittellinien der Bahnen in lokalen Feldern
Grund(bau)        Zeichenraster wie inroom.Plan, vorbelegt mit Wand und Boden des Umrisses
ParkRoom          inroom.Room mit Ausgang an beliebiger Wand (inroom kennt nur Sued-, West- und Ostrand der Karte)
raum(...)         ParkRoom aus einem Grund: Ausgang am Tuerfeld der JSON, Treppe zum Servicegang, Startfelder
Die Datei aendert nichts unter tools/ibiza/, sie importiert nur."""
import json, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "ibiza"))
from inroom import Room, Plan, T      # noqa: E402

FELD = 1.28
GAENGE = "park-gaenge"               # Karte der Servicegaenge (baut ein anderes Paket)
AUSSEN = "park"                      # Aussenkarte des Parks (baut ein anderes Paket)
_J = None


def karte():
    global _J
    if _J is None: _J = json.loads((HIER / "data/imaginelane-karte.json").read_text(encoding="utf-8"))
    return _J


def _drin(px, py, poly):
    c = False; n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: c = not c
    return c


class Bau:
    """Ein Gebaeude der JSON in lokalen Feldern (Ursprung = linke obere Ecke des rechteck)"""
    def __init__(s, kennung):
        J = karte(); o = J["aussen"]["orte"][kennung]
        s.kennung, s.name, s.info = kennung, o["name"], o.get("info", "")
        s.x0, s.y0, x1, y1 = o["rechteck"]; s.w, s.h = x1 - s.x0 + 1, y1 - s.y0 + 1
        s.rechteck = list(o["rechteck"])
        s.umriss = [(a / FELD - s.x0, b / FELD - s.y0) for a, b in o["umriss_meter"]]
        # Feldmitte im Umriss; die winzige Verschiebung entscheidet Mitten genau auf der Kante wie das Raster der JSON (Pyramide: Zeile 0 ist aussen)
        s.drin = [[_drin(i + 0.5 - 1e-6, j + 0.5 - 1e-6, s.umriss) for i in range(s.w)] for j in range(s.h)]
        s.tuer_aussen = list(J["aussen"]["gebaeude_eingang"][kennung])
        s.tuer = (s.tuer_aussen[0] - s.x0, s.tuer_aussen[1] - s.y0)
        s.treppen = []
        for t in J["innen"]["servicegaenge"]["tueren"]:
            i, j = t["feld"][0] - s.x0, t["feld"][1] - s.y0
            if 0 <= i < s.w and 0 <= j < s.h and s.drin[j][i]: s.treppen.append((i, j, t["name"], t["zeichen"]))

    def innen(s, i, j):
        return 0 <= i < s.w and 0 <= j < s.h and s.drin[j][i]

    def wand(s, i, j):
        """aeusserste Reihe im Umriss"""
        return s.innen(i, j) and not all(s.innen(i + a, j + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))

    def boden(s, i, j):
        return s.innen(i, j) and not s.wand(i, j)

    def bahn(s, bid, rand=3):
        """Mittellinie einer Bahn der JSON in lokalen Feldern [(x, y, Hoehe in m)], nur was im Rechteck (plus rand) liegt, in Fahrtrichtung"""
        b = next(b for b in karte()["bahnen"] if b["id"] == bid)
        pts = [(mx / FELD - s.x0, my / FELD - s.y0, mz) for mx, my, mz in b["mittellinie"]]
        ok = [(-rand <= x <= s.w + rand and -rand <= y <= s.h + rand) for x, y, z in pts]
        if all(ok) or not any(ok): return [p for p, k in zip(pts, ok) if k]
        i = next(i for i in range(len(pts)) if ok[i] and not ok[i - 1])      # erster Punkt nach einer Luecke: die Linie ist ein Ring
        out = []
        for k in range(len(pts)):
            if not ok[(i + k) % len(pts)]: break
            out.append(pts[(i + k) % len(pts)])
        return out


class Grund(Plan):
    """Zeichenraster eines Gebaeudes: ' ' ausserhalb (im Feldraster Wand), '#' Wand, '.' Boden. Ueber Nordwaenden steht eine zweite Wandreihe
    (ausserhalb des Umrisses), damit die Wandflaeche zwei Felder hoch ist wie in allen Raeumen des Baukastens."""
    def __init__(s, bau, hoch=True):
        s.bau, s.w, s.h = bau, bau.w, bau.h
        s.g = [[" "] * s.w for _ in range(s.h)]
        for j in range(s.h):
            for i in range(s.w):
                if bau.innen(i, j): s.g[j][i] = "." if bau.boden(i, j) else "#"
        if hoch:
            for j in range(1, s.h):
                for i in range(s.w):
                    if bau.wand(i, j) and bau.boden(i, j + 1) and not bau.innen(i, j - 1): s.g[j - 1][i] = "#"

    def frei(s, x, y):
        return 0 <= x < s.w and 0 <= y < s.h and s.g[y][x] == "."

    def nord(s, x0, x1, y, deco=""):
        """Innenwand ueber zwei Zeilen (obere und untere Flaeche), deco auf der oberen ab x0"""
        s.r(x0, y, x1, y + 1, "#")
        return s.t(x0, y, deco)

    def aussen(s, ch):
        """alles ausserhalb des Umrisses (ausser der oberen Wandreihe) mit einem Wandzeichen belegen (offene Bauten: Umgebung statt Dunkel)"""
        for j in range(s.h):
            for i in range(s.w):
                if s.g[j][i] == " ": s.g[j][i] = ch
        return s

    def bild(s, zeilen, wand=""):
        """Plan als Zeichenbild ueber das Raster legen: '·' laesst das Feld, wie es ist. Zeichen aus wand (und '#') duerfen auf Wandfeldern
        stehen (Wanddeko, Tueren), alles andere nur auf Feldern, die im Umriss Boden sind. Ausserhalb des Umrisses steht nichts."""
        assert len(zeilen) == s.h, f"{s.bau.kennung}: {len(zeilen)} statt {s.h} Zeilen"
        for y, z in enumerate(zeilen):
            assert len(z) == s.w, f"{s.bau.kennung}: Zeile {y} hat {len(z)} statt {s.w} Zeichen"
            for x, c in enumerate(z):
                if c == "·": continue
                alt = s.g[y][x]
                assert alt != " ", f"{s.bau.kennung}: {c!r} bei {x},{y} liegt ausserhalb des Umrisses"
                assert alt != "#" or c == "#" or c in wand, f"{s.bau.kennung}: {c!r} bei {x},{y} steht in der Wand"
                s.g[y][x] = c
        return s

    def ausgang(s):
        """Wandfeld, das dem Tuerfeld der JSON am naechsten liegt und an Boden grenzt -> (x, y, seite); seite = Lage der Wand (n, s, w, e)"""
        tx, ty = s.bau.tuer; best = None
        for j in range(s.h):
            for i in range(s.w):
                if not s.bau.wand(i, j): continue
                for seite, (a, b) in (("s", (0, -1)), ("n", (0, 1)), ("w", (1, 0)), ("e", (-1, 0))):
                    if s.bau.boden(i + a, j + b):
                        d = (i - tx) ** 2 + (j - ty) ** 2
                        if best is None or d < best[0]: best = (d, i, j, seite)
                        break
        return best[1:]


def seite_von(room, x, y):
    """Lage einer Tuer in ihrer Wand, abgelesen am Boden daneben: 's' = Boden noerdlich (Tuer in einer Suedwand) usw."""
    fl = lambda a, b: 0 <= a < room.w and 0 <= b < room.h and room.kind[b][a] not in ("wall", "void")
    for seite, (a, b) in (("n", (0, 1)), ("s", (0, -1)), ("w", (1, 0)), ("e", (-1, 0))):
        if fl(x + a, y + b): return seite
    return "n"


class ParkRoom(Room):
    """Room mit Ausgang an beliebiger Stelle: plan ohne 'x', ausgang = (x, y, seite), start = linke obere Ecke der 2 x 2 Startfelder.
    Den Ausgang malt tuer (Wanddeko, fn(room, d, im, px, py, pw, ph)); der Tuerrahmen des Baukastens entfaellt."""
    def __init__(s, name, plan, ausgang, start, tuer, **kw):
        ex, ey, seite = ausgang
        rows = [list(r) for r in plan.split("\n")]
        assert rows[ey][ex] == "#", f"{name}: Ausgang {ex},{ey} liegt nicht in einer Wand"
        s.exit = (start[0] + 1, start[1] + 2)        # Room setzt die Startfelder ueber diesem Feld (Suedtuer); der echte Ausgang folgt unten
        super().__init__(name, "\n".join("".join(r) for r in rows), **kw)
        s.labels.pop()
        s.exit, s.side = (ex, ey), seite
        s.g[ey][ex] = "x"
        s.labels.append([ex + 0.5, ey + (1.6 if seite == "n" else -0.6), "Ausgang"])
        s.wallart.append((tuer, ex, ey, 1, 1, {})); s.tuer = (tuer, ex, ey)
        for y in range(s.h - 1):                     # eine Wandflaeche ist zwei Reihen hoch und aus einem Stoff: '#' uebernimmt den Stil der anderen Reihe
            for x in range(s.w):
                if s.facerow(x, y) != 2: continue
                if s.plan[y][x] == "#": s.wstyle[y][x] = s.wstyle[y + 1][x]
                elif s.plan[y + 1][x] == "#": s.wstyle[y + 1][x] = s.wstyle[y][x]

    def render(s):
        for sx, sy, *_ in s.spots.get("sitz", []) + s.spots.get("theke", []):       # kein Sitzplatz im Schaft einer Saeule (M.saeule)
            for x, y in getattr(s, "saeulen", ()): assert not (x < sx < x + 1 and y - 1 < sy < y + 1), f"{s.name}: Sitz {sx},{sy} steckt in der Saeule {x},{y}"
        for y in range(s.h - 1):
            for x in range(s.w): assert s.facerow(x, y) != 2 or s.wstyle[y][x] == s.wstyle[y + 1][x], f"{s.name}: Wand {x},{y} wechselt den Stoff auf halber Hoehe"
        echt, s.exit = s.exit, (-9, -9)              # Rahmen und Notausgangsschild des Baukastens ausserhalb des Bilds
        try: return super().render()
        finally: s.exit = echt


def startfelder(g, ex, ey, seite, begehbar="."):
    """2 x 2 freie Felder an der Tuer; begehbar = Zeichen des Plans, auf denen man stehen kann"""
    wahl = {"s": [(ex - 1, ey - 2), (ex, ey - 2)], "n": [(ex - 1, ey + 1), (ex, ey + 1)],
            "w": [(ex + 1, ey - 1), (ex + 1, ey)], "e": [(ex - 2, ey - 1), (ex - 2, ey)]}[seite]
    ok = lambda x, y: 0 <= x < g.w and 0 <= y < g.h and (g.g[y][x] in begehbar or g.g[y][x].isdigit())
    for px, py in wahl:
        if all(ok(px + a, py + b) for a in (0, 1) for b in (0, 1)): return (px, py)
    raise AssertionError(f"{g.bau.kennung}: keine freien Startfelder am Ausgang {ex},{ey} ({seite})")


def raum(g, name, tuer, treppe=None, walls=None, start=None, **kw):
    """ParkRoom aus einem Grund. Ausgang am Tuerfeld der JSON; jede Treppe des Servicegangs im Umriss wird eine Tuer nach park-gaenge
    (Zeichen '^', Name der JSON, gemalt von treppe)."""
    ex, ey, seite = g.ausgang()
    walls = dict(walls or {})
    for i, (x, y, tname, zeichen) in enumerate(g.bau.treppen):
        ch = "^" if i == 0 else "~"
        assert g.g[y][x] == "#", f"{name}: Treppe {tname} bei {x},{y} steht nicht in einer Wand ({g.g[y][x]!r})"
        g.g[y][x] = ch
        walls[ch] = dict(enter=GAENGE, name=tname, deco=treppe, rows=1)
    import inroom
    geh = "." + "".join(c for c, e in (kw.get("legend") or {}).items() if e.get("walk")) + "".join(c for c, k in (kw.get("floors") or {}).items() if k not in inroom.SCENERY)
    r = ParkRoom(name, str(g), (ex, ey, seite), start or startfelder(g, ex, ey, seite, geh), tuer, walls=walls, **kw)
    r.bau = g.bau
    return r


def welt(bau, name=None, **mehr):
    """Eigenschaften der Karte: Tuer aussen wie in der JSON, 1,28 m je Feld"""
    return dict(name=name or bau.name, massstab=FELD, tuer=dict(karte=AUSSEN, at=list(bau.tuer_aussen)), **mehr)


def stelle(room, art, x, y, *mehr):
    """Stelle in Feldern (Kommazahl) fuers Ortsverzeichnis"""
    room.spot(art, x * T, y * T, *mehr)
