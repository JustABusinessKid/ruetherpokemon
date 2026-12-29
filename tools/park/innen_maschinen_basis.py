"""Grundlage der Innenraeume „Reich der Maschinen und Eingang“ (Freizeitpark Imaginelane, Stufe 8): Geometrie aus der Karten-JSON und ein Raum,
dessen Ausgang in jeder Wand liegen darf. Liest tools/ibiza/* nur (Raumbaukasten inroom.py), schreibt dort nichts.

Vertrag der Parkraeume (docs/park/innen-maschinen.md):
- Feld (i, j) der Karte = Aussenfeld (x0 + i, y0 + j) des rechteck der JSON; 1 Feld = 1,28 m.
- Der Raum fuellt den Umriss: umriss_meter in Felder gerastert (Feld gehoert dazu, wenn seine Mitte im Vieleck liegt), der aeussere Ring davon ist
  Wand (Wandstaerke nach innen), nach Norden zwei Reihen (damit die Wandflaeche zu sehen ist), alles ausserhalb ist leer und gesperrt.
- Ausgang: das Wandfeld mit begehbarem Nachbarn, das dem Tuerfeld der JSON am naechsten liegt.
- Treppen der Servicegaenge (innen.servicegaenge.tueren) stehen auf ihrem umgerechneten Feld."""
import json, math, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "ibiza"))
from inroom import Room, Plan, T          # noqa: E402

M = 1.28                                   # Meter je Feld
_J = None


def karte():
    global _J
    if _J is None: _J = json.loads((HIER / "data" / "imaginelane-karte.json").read_text(encoding="utf-8"))
    return _J


def _drin(px, py, poly):
    c = False; n = len(poly)
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: c = not c
    return c


class Geo:
    """Lage eines Gebaeudes der JSON in eigenen Feldern: w, h, maske (Felder im Umriss), tuer (Tuerfeld aussen, eigene Felder), aussen (dasselbe in
    Feldern der Aussenkarte), treppen [(i, j, name)] der Servicegaenge im Umriss, ort (Eintrag der JSON)."""
    def __init__(s, kennung):
        A = karte()["aussen"]; o = A["orte"][kennung]
        s.kennung, s.ort = kennung, o
        s.x0, s.y0, x1, y1 = o["rechteck"]
        s.w, s.h = x1 - s.x0 + 1, y1 - s.y0 + 1
        poly = [(a / M - s.x0, b / M - s.y0) for a, b in o["umriss_meter"]]
        s.maske = {(i, j) for j in range(s.h) for i in range(s.w) if _drin(i + 0.5, j + 0.5, poly)}
        s.aussen = list(A["gebaeude_eingang"][kennung])
        s.tuer = (s.aussen[0] - s.x0, s.aussen[1] - s.y0)
        s.treppen = [(t["feld"][0] - s.x0, t["feld"][1] - s.y0, t["name"]) for t in karte()["innen"]["servicegaenge"]["tueren"]
                     if (t["feld"][0] - s.x0, t["feld"][1] - s.y0) in s.maske]

    def bahn(s, bid):
        """Mittellinie einer Bahn in eigenen Feldern: [(x, y, hoehe_m, nr)] fuer die Punkte im oder am Rechteck"""
        b = next(b for b in karte()["bahnen"] if b["id"] == bid)
        return [(x / M - s.x0, y / M - s.y0, hh, n) for n, (x, y, hh) in enumerate(b["mittellinie"]) if -2 <= x / M - s.x0 <= s.w + 2 and -2 <= y / M - s.y0 <= s.h + 2]


class Grund(Plan):
    """Plan aus dem Umriss der JSON: ' ' ausserhalb, '#' Wandring, '.' innen. Moebel setzen m/mv/mr (brechen ab, wenn das Ziel kein freier Boden ist)."""
    def __init__(s, kennung, nord=2, geo=None):
        s.geo = g = geo or Geo(kennung)
        s.w, s.h = g.w, g.h
        s.g = [[" "] * g.w for _ in range(g.h)]
        ring = {(i, j) for (i, j) in g.maske if any((i + a, j + b) not in g.maske for a in (-1, 0, 1) for b in (-1, 0, 1))}
        for (i, j) in g.maske: s.g[j][i] = "#" if (i, j) in ring else "."
        if nord == 2:                        # zweite Reihe unter jedem Wandfeld, ueber dem nichts mehr vom Raum liegt
            for (i, j) in sorted(ring):
                if (i, j - 1) not in g.maske and j + 1 < g.h and s.g[j + 1][i] == ".": s.g[j + 1][i] = "#"
        while True:                          # Zipfel (freie Felder mit hoechstens einem freien Nachbarn) sind Wand
            zipfel = [(x, y) for y in range(s.h) for x in range(s.w) if s.g[y][x] == "." and sum(s.frei(x + a, y + b) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0))) <= 1]
            if not zipfel: break
            for x, y in zipfel: s.g[y][x] = "#"

    def bild(s, text):
        """Den ganzen Plan als Zeichnung setzen (eine Zeile je Feldreihe). Geprueft wird gegen den Umriss: ausserhalb bleibt leer, der Wandring bleibt
        Wand (oder Tuer, Wandschmuck), nur das Innere ist frei belegbar."""
        rows = text.strip("\n").split("\n")
        assert len(rows) == s.h, f"{s.geo.kennung}: {len(rows)} Zeilen statt {s.h}\n{s.zeige()}"
        for y, row in enumerate(rows):
            row = row.ljust(s.w)
            assert len(row) == s.w, f"{s.geo.kennung}: Zeile {y} ist {len(row)} statt {s.w} Felder breit"
            for x, c in enumerate(row):
                alt = s.g[y][x]
                if alt == " ": assert c == " ", f"{s.geo.kennung}: {x},{y} liegt ausserhalb des Umrisses, dort steht {c!r}\n{s.zeige()}"
                elif alt == "#": assert c not in " .", f"{s.geo.kennung}: {x},{y} ist Aussenwand, dort steht {c!r}\n{s.zeige()}"
                else: assert c != " ", f"{s.geo.kennung}: {x},{y} liegt im Raum, dort steht nichts\n{s.zeige()}"
                s.g[y][x] = c
        return s

    def frei(s, x, y): return 0 <= y < s.h and 0 <= x < s.w and s.g[y][x] == "."

    def _setze(s, x, y, ch):
        if ch == "·": return
        assert s.frei(x, y), f"{s.geo.kennung}: Feld {x},{y} ist kein freier Boden ({s.g[y][x]!r}), dort soll {ch!r} hin\n{s.zeige()}"
        s.g[y][x] = ch

    def m(s, x, y, text):
        for i, c in enumerate(text): s._setze(x + i, y, c)
        return s

    def mv(s, x, y, text):
        for i, c in enumerate(text): s._setze(x, y + i, c)
        return s

    def mr(s, x0, y0, x1, y1, ch):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s._setze(x, y, ch)
        return s

    def wand(s, x0, y0, x1, y1, ch="#", luecken=()):
        """Innenwand: ersetzt nur freien Boden (der Umriss bleibt, wie er ist); luecken = Felder, die Durchgang bleiben"""
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if s.frei(x, y) and (x, y) not in luecken: s.g[y][x] = ch
        return s

    def boden(s, x0, y0, x1, y1, ch):
        """Bodenart setzen, nur auf freiem Boden"""
        return s.wand(x0, y0, x1, y1, ch)

    def tuer(s, x, y, ch):
        """Tuer in ein Wandfeld setzen (muss Wand sein und einen freien Nachbarn haben)"""
        assert s.g[y][x] == "#", f"{s.geo.kennung}: Tuer {ch!r} bei {x},{y} steht nicht in einer Wand ({s.g[y][x]!r})\n{s.zeige()}"
        s.g[y][x] = ch
        return s

    def ausgang(s, feld=None):
        """Ausgang 'x' in das Wandfeld mit freiem Nachbarn (oben, unten, links, rechts), das dem Tuerfeld der JSON am naechsten liegt"""
        tx, ty = s.geo.tuer
        if feld is None:
            block = lambda nx, ny: any(all(s.frei(nx + a + p, ny + b + q) for q in (0, 1) for p in (0, 1)) for a in (0, -1) for b in (0, -1))
            kand = [(math.hypot(x - tx, y - ty), y, x) for y in range(s.h) for x in range(s.w) if s.g[y][x] == "#"
                    and any(s.frei(x + a, y + b) and block(x + a, y + b) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)))]
            _, y, x = min(kand)
        else: x, y = feld
        s.g[y][x] = "x"; s.aus = (x, y)
        return s

    def zeige(s):
        kopf = "    " + "".join(str(i % 10) for i in range(s.w))
        return "\n".join([kopf] + [f"{j:3d} " + "".join(r) for j, r in enumerate(s.g)])


def _richtung(g, x, y):
    """Wohin oeffnet eine Tuer im Wandfeld (x, y): 's' Boden suedlich (Tuer in einer Nordwand), 'n', 'e', 'w'"""
    frei = lambda a, b: 0 <= b < len(g) and 0 <= a < len(g[0]) and g[b][a] in ".P"
    for r, (a, b) in (("s", (0, 1)), ("n", (0, -1)), ("e", (1, 0)), ("w", (-1, 0))):
        if frei(x + a, y + b): return r, (x + a, y + b)
    raise AssertionError(f"Tuer bei {x},{y} hat keinen freien Nachbarn")


class ParkRoom(Room):
    """Raum mit Ausgang in beliebiger Wand. Der Baukasten kennt den Ausgang nur in der Sued-, West- oder Ostkante der Karte; hier steht 'x' im Plan als
    Tuer mit enter (so ueberspringt Room.__init__ seine eigene Behandlung), Startfelder, Schild und Tuerbilder kommen von hier.
    Die begehbare Flaeche haengt danach immer zusammen: Freie Flecken, die vom Ausgang aus keiner erreicht (Luecken hinter Moebeln, gesperrte Gleisseiten),
    werden zu (H). Es duerfen hoechstens `zu` Felder sein, sonst bricht der Bau ab (dann fehlt ein Durchgang).
    tueren: {zeichen: dict(enter=…, name=…, bild="eisen" | "kulisse" | "treppe" | "lift" | "tor" | "durchgang")}; der Ausgang heisst 'x'."""
    def __init__(s, name, plan, tueren=None, zu=3, light=1.0, exit_to="back", walls=None, ausgang_bild="eisen", **kw):
        tueren = dict(tueren or {})
        W = dict(walls or {})
        for c, v in tueren.items():
            assert c not in W and c != "x", f"{name}: Zeichen {c!r} ist schon Wandschmuck oder Ausgang"
            W[c] = dict(enter=v["enter"], name=v.get("name", "Tür"))
        W["x"] = dict(enter=exit_to, name="Ausgang")
        try: super().__init__(name, plan, walls=W, **kw)
        except AttributeError as e:                      # Room.__init__ endet bei „s.exit“, das es hier (noch) nicht gibt
            if "exit" not in str(e): raise
        ex, ey = next((x, y) for (x, y) in s.doorcells if s.plan[y][x] == "x")
        s.doorcells.remove((ex, ey)); del s.doors["x"]
        s.exit = (ex, ey)
        s.side, _ = _richtung(s.g, ex, ey)               # Seite, auf der der Boden liegt (Sueden zuerst: dann zeigt die Wand ihre Flaeche)
        nachbarn = [(ex + a, ey + b) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if 0 <= ey + b < s.h and 0 <= ex + a < s.w and s.g[ey + b][ex + a] == "."]
        block = next((bl for nx, ny in nachbarn for bl in ([(nx + a + p, ny + b + q) for q in (0, 1) for p in (0, 1)] for a in (0, -1) for b in (0, -1))
                      if all(0 <= cy < s.h and 0 <= cx < s.w and s.g[cy][cx] == "." for cx, cy in bl)), None)
        assert block, f"{name}: am Ausgang {ex},{ey} ist kein Platz fuer das Startfeld (2 x 2 freie Felder)"
        for cx, cy in block: s.g[cy][cx] = "P"
        da = set(block); todo = list(block)
        while todo:
            x, y = todo.pop()
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n not in da and 0 <= n[1] < s.h and 0 <= n[0] < s.w and s.g[n[1]][n[0]] in ".P": da.add(n); todo.append(n)
        weg = [(x, y) for y in range(s.h) for x in range(s.w) if s.g[y][x] == "." and (x, y) not in da]
        assert len(weg) <= zu, f"{name}: {len(weg)} Felder sind vom Ausgang aus nicht erreichbar (erlaubt: {zu}): {weg}"
        for x, y in weg: s.g[y][x] = "H"
        for x, y in s.doorcells: assert any(q in da for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))), f"{name}: Tuer bei {x},{y} ist vom Ausgang aus nicht erreichbar"
        s.labels.append([ex + 0.5, ey + (1.5 if s.side == "s" else -0.6), "Ausgang"])
        for fn, x, y, w, h, kw in s.wallart: assert all(s.facerow(q, y) for q in range(x, x + w)), f"{name}: Wandschmuck {s.plan[y][x]!r} bei {x},{y} (Breite {w}) ragt ueber die Wandflaeche hinaus"
        s.light, s.exit_to = light, exit_to
        s.tuerbild = {c: v.get("bild", "eisen") for c, v in tueren.items()}; s.tuerbild["x"] = ausgang_bild
        for x, y, c, r in s.tuerfelder(): _tuer_malen(s, x, y, r, s.tuerbild[c], c == "x")

    def tuerfelder(s):
        """[(x, y, zeichen, richtung)] aller Tueren samt Ausgang"""
        return [(s.exit[0], s.exit[1], "x", s.side)] + [(x, y, s.plan[y][x], _richtung(s.g, x, y)[0]) for x, y in s.doorcells]

    def render(s):
        for px, py, *rolle in s.spots.get("personal", []):      # auf freiem Boden, oder am oberen Rand eines Tresens mit freiem Boden dahinter
            assert any(s.g[int(q)][int(px)] in ".P" for q in (py, py - 0.2)), f"{s.name}: Platz fuer Personal {rolle} bei {px},{py} liegt auf einem gesperrten Feld"
        ex, dc, sd = s.exit, s.doorcells, s.side          # die Tuerbilder des Baukastens (Holzsteg, Hoteltuer) bleiben aus
        s.exit, s.doorcells, s.side = (-9, -9), [], "w"
        try: base, top = super().render()
        finally: s.exit, s.doorcells, s.side = ex, dc, sd
        import numpy as np                                # was ueber den Umriss hinausragt (Glutschein, Schatten), wieder schwaerzen
        from PIL import Image
        leer = np.kron(np.array([[k == "void" for k in row] for row in s.kind], dtype=np.uint8), np.ones((T, T), np.uint8)).astype(bool)
        a = np.array(base); a[leer] = (42, 36, 30, 255)
        return Image.fromarray(a, "RGBA"), top


GUSS, EISEN, MESSING, KUPFER, HOLZ, GLUT = (43, 45, 47), (70, 72, 76), (181, 137, 74), (166, 94, 58), (96, 62, 40), (255, 90, 31)
INK = (30, 42, 34)


def _tuer_malen(room, x, y, r, bild, ausgang):
    """Tuerbild eines Wandfelds. r = Seite des Bodens: 's' = Tuer in einer Nordwand (man sieht das Tuerblatt auf der Wandflaeche), sonst sieht man die
    Schwelle in der Mauerkrone. bild: eisen (Fabriktuer), holz (Ladentuer mit Glas), kulisse (sieht aus wie Kesselblech, kaum als Tuer zu erkennen),
    treppe (Treppe mit Lastenaufzug zum Servicegang), durchgang (offener Bogen), tor (Hallentor), premium (Messingrahmen, roter Laeufer)"""
    a, b = x * T, y * T
    hoch = r == "s" and y > 0 and room.kind[y - 1][x] == "wall"

    def nordwand(d, im):
        o = b - T + 10 if hoch else b + 3; u = b + T - 1; mx = a + 16
        if bild == "durchgang":
            d.rectangle([a + 3, o + 8, a + 28, u], fill=(26, 24, 24), outline=INK); d.pieslice([a + 3, o, a + 28, o + 18], 180, 360, fill=(26, 24, 24), outline=INK)
            d.rectangle([a + 7, u - 9, a + 24, u], fill=(92, 78, 60)); d.rectangle([a + 10, u - 4, a + 21, u], fill=(150, 124, 86))
            d.arc([a + 2, o - 1, a + 29, o + 19], 180, 360, fill=MESSING, width=2)
        elif bild == "treppe":
            d.rectangle([a + 1, o - 2, a + 30, u], fill=GUSS, outline=INK)
            d.rectangle([a + 3, o + 1, a + 15, u], fill=(24, 24, 26))
            for i, v in enumerate(range(int(u) - 2, int(o) + 4, -5)): d.line([(a + 4 + i, v), (a + 14, v)], fill=(120, 122, 126))
            d.rectangle([a + 17, o + 1, a + 28, u], fill=(96, 98, 104), outline=INK)
            for q in range(a + 19, a + 28, 4): d.line([(q, o + 2), (q + 2, (o + u) / 2), (q, u - 1)], fill=MESSING)
            d.rectangle([a + 9, o - 7, a + 22, o - 3], fill=(236, 200, 60), outline=INK)
        elif bild == "kulisse":
            d.rectangle([a + 2, o, a + 29, u], fill=EISEN, outline=(52, 54, 58))
            for q in range(a + 5, a + 28, 6): d.point((q, o + 3), fill=(120, 122, 126)); d.point((q, u - 3), fill=(120, 122, 126))
            for v in range(int(o) + 5, int(u) - 2, 6): d.point((a + 4, v), fill=(120, 122, 126)); d.point((a + 27, v), fill=(120, 122, 126))
            d.ellipse([mx - 6, (o + u) / 2 - 6, mx + 6, (o + u) / 2 + 6], outline=(150, 44, 36), width=2); d.line([(mx - 6, (o + u) / 2), (mx + 6, (o + u) / 2)], fill=(150, 44, 36))
            d.rectangle([a + 6, o + 6, a + 12, o + 9], fill=KUPFER)
        elif bild == "holz":
            d.rectangle([a + 2, o - 2, a + 29, u], fill=(60, 40, 28), outline=INK); d.rectangle([a + 4, o + 1, a + 27, u], fill=HOLZ, outline=INK)
            d.rectangle([a + 7, o + 4, a + 24, (o + u) / 2], fill=(255, 206, 120), outline=INK); d.line([(mx, o + 4), (mx, (o + u) / 2)], fill=INK)
            d.rectangle([a + 7, (o + u) / 2 + 4, a + 24, u - 4], outline=(60, 40, 28)); d.ellipse([a + 22, (o + u) / 2 + 1, a + 26, (o + u) / 2 + 5], fill=MESSING, outline=INK)
        else:
            d.rectangle([a + 1, o - 2, a + 30, u], fill=GUSS, outline=INK); d.rectangle([a + 3, o + 1, a + 28, u], fill=EISEN, outline=INK)
            d.line([(mx, o + 1), (mx, u)], fill=INK)
            for q in (a + 6, a + 12, a + 19, a + 25):
                for v in range(int(o) + 4, int(u) - 2, 8): d.point((q, v), fill=(130, 132, 136))
            d.rectangle([mx - 5, (o + u) / 2, mx - 3, (o + u) / 2 + 6], fill=MESSING); d.rectangle([mx + 3, (o + u) / 2, mx + 5, (o + u) / 2 + 6], fill=MESSING)
            if bild == "tor": d.rectangle([a + 1, o - 6, a + 30, o - 2], fill=(236, 200, 60), outline=INK)
        if ausgang: d.rectangle([a + 8, o - 9, a + 23, o - 3], fill=(40, 150, 90), outline=INK); d.rectangle([a + 12, o - 7, a + 19, o - 5], fill=(250, 250, 250))

    def krone(d, im):
        platte = {"holz": (150, 110, 70), "kulisse": (62, 60, 58), "treppe": (236, 200, 60), "durchgang": (150, 124, 86), "premium": (126, 40, 40)}.get(bild, (128, 132, 136))
        if r == "n":
            d.rectangle([a + 2, b - 1, a + 29, b + T - 1], fill=platte, outline=INK)
            if bild == "treppe":
                for v in range(b + 3, b + T - 2, 5): d.line([(a + 3, v), (a + 28, v)], fill=(60, 62, 66), width=2)
            elif bild != "kulisse":
                for q in range(a + 6, a + 28, 5): d.line([(q, b + 2), (q, b + T - 4)], fill=tuple(int(c * 0.8) for c in platte))
            for q in (a - 1, a + 28): d.rectangle([q, b - 3, q + 4, b + T - 1], fill=MESSING if bild == "premium" else GUSS, outline=INK)
        else:
            d.rectangle([a, b + 2, a + T - 1, b + 29], fill=platte, outline=INK)
            if bild == "treppe":
                for q in range(a + 3, a + T - 2, 5): d.line([(q, b + 3), (q, b + 28)], fill=(60, 62, 66), width=2)
            elif bild != "kulisse":
                for v in range(b + 6, b + 28, 5): d.line([(a + 2, v), (a + T - 3, v)], fill=tuple(int(c * 0.8) for c in platte))
            for v in (b - 1, b + 28): d.rectangle([a, v, a + T - 1, v + 4], fill=MESSING if bild == "premium" else GUSS, outline=INK)

    def schild(d, im):
        qx, qy = (a + 16, b + 4) if r == "n" else (a + (6 if r == "e" else 26), b + 16)
        d.rectangle([qx - 8, qy - 4, qx + 8, qy + 4], fill=(40, 150, 90, 255), outline=INK + (255,)); d.rectangle([qx - 4, qy - 1, qx + 4, qy + 1], fill=(250, 250, 250, 255))
    if r == "s": room.add(b + 2, nordwand)
    else:
        room.add(b + 1, krone)
        if ausgang: room.top(schild)
    if bild != "kulisse": room.lamp(a + 16 + {"e": 30, "w": -30}.get(r, 0), b + 16 + {"s": 34, "n": -30}.get(r, 0), 46, 0.5)
