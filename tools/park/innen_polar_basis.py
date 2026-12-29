"""Grundlage der Innenraeume „Polarlichterwelt“ (Freizeitpark Imaginelane, Stufe 8): Geometrie aus der Karten-JSON, ein Plan aus dem Umriss und ein
Raum, dessen Ausgang in jeder Wand liegen darf und der bei Nacht gebacken werden kann. Liest tools/ibiza/* nur (Raumbaukasten inroom.py).

Vertrag (docs/park/innen-polar.md):
- Feld (i, j) der Karte = Aussenfeld (x0 + i, y0 + j) des rechteck der JSON, 1 Feld = 1,28 m. Obergeschosse haben denselben Ursprung.
- Der Raum fuellt den Umriss: umriss_meter in Felder gerastert (ein Feld gehoert dazu, wenn mindestens seine Haelfte im Vieleck liegt; so rastert
  auch die JSON ihre Gebaeude). Der Rand davon ist Wand (Wandstaerke nach innen), alles ausserhalb ist gesperrt.
- Ausgang 'x': das Tuerfeld der JSON. Treppen und Lifte der Servicegaenge stehen auf ihrem umgerechneten Feld."""
import json, math, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "ibiza"))
import numpy as np                          # noqa: E402
from PIL import Image, ImageDraw            # noqa: E402
import inroom                               # noqa: E402
from inroom import Room, Plan, T            # noqa: E402

M = 1.28                                    # Meter je Feld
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


def deckung(i, j, poly, n=6):
    """Anteil des Feldes (i, j), der im Vieleck liegt (n x n Proben)"""
    return sum(_drin(i + (a + 0.5) / n, j + (b + 0.5) / n, poly) for a in range(n) for b in range(n)) / (n * n)


class Geo:
    """Lage eines Gebaeudes der JSON in eigenen Feldern: x0, y0 (Ursprung aussen), w, h, maske (Felder im Umriss), tuer (Tuerfeld, eigene Felder),
    aussen (dasselbe in Feldern der Aussenkarte), treppen [(i, j, name, zeichen)] der Servicegaenge im Rechteck, ort (Eintrag der JSON)."""
    def __init__(s, kennung):
        A = karte()["aussen"]; o = A["orte"][kennung]
        s.kennung, s.ort = kennung, o
        s.x0, s.y0, x1, y1 = o["rechteck"]
        s.w, s.h = x1 - s.x0 + 1, y1 - s.y0 + 1
        s.poly = [(a / M - s.x0, b / M - s.y0) for a, b in o["umriss_meter"]]
        s.maske = {(i, j) for j in range(s.h) for i in range(s.w) if deckung(i, j, s.poly) >= 0.5}
        s.aussen = list(A["gebaeude_eingang"][kennung])
        s.tuer = (s.aussen[0] - s.x0, s.aussen[1] - s.y0)
        s.maske.add(s.tuer)
        s.treppen = [(t["feld"][0] - s.x0, t["feld"][1] - s.y0, t["name"], t["zeichen"]) for t in karte()["innen"]["servicegaenge"]["tueren"]
                     if 0 <= t["feld"][0] - s.x0 < s.w and 0 <= t["feld"][1] - s.y0 < s.h]

    def feld(s, mx, my):
        """Meter der Karte -> eigene Felder (Kommazahl)"""
        return mx / M - s.x0, my / M - s.y0

    def kasten(s, mx, my, b, t):
        """Rechteck aus Mitte und Massen in Metern -> eigene Felder (x0, y0, x1, y1), einschliesslich"""
        ax, ay = s.feld(mx - b / 2, my - t / 2); bx, by = s.feld(mx + b / 2, my + t / 2)
        return round(ax), round(ay), round(bx) - 1, round(by) - 1

    def bahn(s, bid):
        """Mittellinie einer Bahn in eigenen Feldern: [(x, y, hoehe_m)], geschlossen gemeint (letzter Punkt schliesst an den ersten an)"""
        b = next(b for b in karte()["bahnen"] if b["id"] == bid)
        return [(x / M - s.x0, y / M - s.y0, hh) for x, y, hh in b["mittellinie"]]


class Grund(Plan):
    """Plan aus dem Umriss der JSON: ' ' ausserhalb, '#' Wandring, '.' innen. Setzen bricht ab, wenn das Ziel kein freier Boden ist."""
    def __init__(s, geo, mehr=()):
        s.geo = geo
        s.w, s.h = geo.w, geo.h
        s.wandzeichen = {"#"}                           # was als Wand gilt (Bau.wand traegt seine Zeichen ein): dorthin darf wandtext schreiben
        mk = set(geo.maske) | set(mehr)                 # mehr: Felder, die ueber den gerasterten Umriss hinaus dazugehoeren (gemeldet in der Uebergabe)
        s.g = [[" "] * s.w for _ in range(s.h)]
        ring = {(i, j) for (i, j) in mk if any((i + a, j + b) not in mk for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
        for (i, j) in mk: s.g[j][i] = "#" if (i, j) in ring else "."

    def frei(s, x, y): return 0 <= y < s.h and 0 <= x < s.w and s.g[y][x] == "."

    def _setze(s, x, y, ch, auf="."):
        if ch == "·": return
        assert 0 <= y < s.h and 0 <= x < s.w and s.g[y][x] in auf, f"{s.geo.kennung}: Feld {x},{y} ist {s.g[y][x] if 0 <= y < s.h and 0 <= x < s.w else 'ausserhalb'!r}, dort soll {ch!r} hin\n{s.zeige()}"
        s.g[y][x] = ch

    def m(s, x, y, text, auf="."):
        for i, c in enumerate(text): s._setze(x + i, y, c, auf)
        return s

    def mv(s, x, y, text, auf="."):
        for i, c in enumerate(text): s._setze(x, y + i, c, auf)
        return s

    def mr(s, x0, y0, x1, y1, ch, auf="."):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s._setze(x, y, ch, auf)
        return s

    def fuell(s, x0, y0, x1, y1, ch, auf="."):
        """wie mr, laesst aber aus, was nicht passt (Bodenart unter schon gesetzten Moebeln, Waende nur auf freiem Boden)"""
        for y in range(max(0, y0), min(s.h - 1, y1) + 1):
            for x in range(max(0, x0), min(s.w - 1, x1) + 1):
                if s.g[y][x] in auf: s.g[y][x] = ch
        return s

    def kasten(s, x0, y0, x1, y1, ch="#", auf=".", luecken=()):
        """Wandrahmen um ein Rechteck (nur auf freiem Boden); luecken = Felder, die Durchgang bleiben"""
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if (x in (x0, x1) or y in (y0, y1)) and (x, y) not in luecken and s.g[y][x] in auf: s.g[y][x] = ch
        return s

    def wandtext(s, x, y, text):
        """Zeichen in Wandfelder setzen (Wanddeko, Tueren)"""
        return s.m(x, y, text, auf=s.wandzeichen)

    def zeige(s):
        kopf = "    " + "".join(str(i % 10) for i in range(s.w))
        return "\n".join([kopf] + [f"{j:3d} " + "".join(r) for j, r in enumerate(s.g)])


def richtung(g, x, y):
    """Wohin oeffnet eine Tuer im Wandfeld (x, y): 's' = Boden suedlich davon (Tuer in einer Nordwand), 'n', 'e', 'w'; dazu das Feld davor"""
    frei = lambda a, b: 0 <= b < len(g) and 0 <= a < len(g[0]) and g[b][a] in ".P"
    for r, (a, b) in (("s", (0, 1)), ("n", (0, -1)), ("e", (1, 0)), ("w", (-1, 0))):
        if frei(x + a, y + b): return r, (x + a, y + b)
    raise AssertionError(f"Tuer bei {x},{y} hat keinen freien Nachbarn")


class Raum(Room):
    """Raum mit Ausgang in beliebiger Wand. Der Baukasten kennt den Ausgang nur in der Sued-, West- oder Ostkante der Karte; hier steht 'x' als Tuer mit
    enter in walls (so ueberspringt Room.__init__ seine eigene Behandlung und endet bei „s.exit“), Startfelder, Schild und Tuerbilder kommen von hier.
    tueren: {zeichen: dict(enter=…, name=…, bild=fn)}; bild = Wanddeko fn(room, d, im, px, py, pw, ph, seite=…), Vorgabe moebel_polar.tuer().
    nacht:  None = heller Raum; sonst (r, g, b) als Grundlicht (0..1): Das Bild wird damit abgedunkelt, Lichtinseln (glow) hellen auf."""
    def __init__(s, name, plan, tueren=None, exit_to="back", walls=None, ausgang=None, ausgang_stil=None, nacht=None, start=None, **kw):
        import moebel_polar as MP
        tueren = dict(tueren or {})
        W = dict(walls or {})
        for c, v in tueren.items(): W[c] = dict(enter=v["enter"], name=v.get("name", "Tür"), **({"style": v["style"]} if v.get("style") else {}))
        W["x"] = dict(enter=exit_to, name="Ausgang", **({"style": ausgang_stil} if ausgang_stil else {}))
        s.glows, s.nacht, s.nach, s.leuchten, s.schimmer = [], nacht, [], [], 0.0
        try: super().__init__(name, plan, walls=W, **kw)
        except AttributeError as e:                     # Room.__init__ endet bei „s.exit“, das es hier (noch) nicht gibt
            if "exit" not in str(e): raise
        ex, ey = next((x, y) for (x, y) in s.doorcells if s.plan[y][x] == "x")
        s.doorcells.remove((ex, ey)); del s.doors["x"]
        s.exit = (ex, ey)
        s.side, (nx, ny) = richtung(s.g, ex, ey)
        if start is None:
            start = next((bl[0] for bl in ([(nx + a + p, ny + b + q) for q in (0, 1) for p in (0, 1)] for a in (0, -1) for b in (0, -1))
                          if all(0 <= cy < s.h and 0 <= cx < s.w and s.g[cy][cx] == "." for cx, cy in bl)), None)
        assert start, f"{name}: am Ausgang {ex},{ey} ist kein Platz fuer das Startfeld (2 x 2 freie Felder)"
        for cx, cy in [(start[0] + p, start[1] + q) for q in (0, 1) for p in (0, 1)]:
            assert s.g[cy][cx] == ".", f"{name}: Startfeld {cx},{cy} ist nicht frei"
            s.g[cy][cx] = "P"
        s.labels.append([ex + 0.5, ey + {"s": 1.5, "n": -0.6, "e": 0.5, "w": 0.5}[s.side], "Ausgang"])
        s.light, s.exit_to = kw.get("light", 1.0), exit_to
        bilder = {c: v.get("bild") or MP.tuer() for c, v in tueren.items()}; bilder["x"] = ausgang or MP.tuer()
        for x, y, c in [(ex, ey, "x")] + [(x, y, s.plan[y][x]) for x, y in s.doorcells]:
            s.wallart.append((bilder[c], x, y, 1, 1, {"seite": richtung(s.g, x, y)[0], "rows": 1}))
        s.wallart.insert(0, (MP.wandbild, 0, 0, 1, 1, {"rows": 1}))      # eigene Wandmuster und Mauerkronen, vor aller Wanddeko

    def glow(s, px, py, r, farbe=(255, 214, 150), k=1.0):
        """Lichtinsel fuer das Nachtbild: Mitte in Pixeln, Radius, Farbe, Staerke"""
        s.glows.append((px, py, r, farbe, k))

    def leucht(s, fn, oben=False):
        """fn(d, im) malt Selbstleuchtendes (LED, Glut, Lichtadern, Polarlicht) auf eine eigene Lage, die nach dem Nachtlicht aufs Bild kommt
        und deshalb nicht mit abgedunkelt wird; oben=True: auf die Deck-Ebene"""
        s.leuchten.append((fn, oben))

    def danach(s, fn):
        """fn(base, top) -> (base, top) nach dem Zeichnen, vor dem Nachtlicht (Gleise, Schatten)"""
        s.nach.append(fn)

    def render(s):
        ex, dc, sd, lt = s.exit, s.doorcells, s.side, s.lights          # die Tuerbilder des Baukastens (Holzsteg, Hoteltuer) bleiben aus
        s.exit, s.doorcells, s.side = (-9, -9), [], "w"
        if s.nacht is not None:                                         # Lampen der Hotelmoebel werden zu warmen Lichtinseln
            for px, py, r, k in lt: s.glows.append((px, py, r * 1.5, (255, 206, 140), 0.8 * k))
            s.lights = []
        import moebel_polar as MP
        MP.verziehe(s.kind)
        try: base, top = super().render()
        finally:
            MP.verziehe(None); s.exit, s.doorcells, s.side, s.lights = ex, dc, sd, lt
        for fn in s.nach: base, top = fn(base, top)
        if s.nacht is not None: base, top = nachtlicht(s, base, top)
        if s.leuchten:
            lb = Image.new("RGBA", base.size, (0, 0, 0, 0)); lt = Image.new("RGBA", base.size, (0, 0, 0, 0))
            db, dt = ImageDraw.Draw(lb), ImageDraw.Draw(lt)
            for fn, oben in s.leuchten: fn(dt if oben else db, lt if oben else lb)
            base = Image.alpha_composite(base, lb); top = Image.alpha_composite(top, lt)
        return base, top


HELL = ("eis", "schnee", "firn", "packeis", "spalte", "eisglatt")     # helle Boeden: das Licht darauf bleibt gedaempft, damit die Halle dunkel ist


def widerschein(W, H):
    """Widerschein des Polarlichts auf dem Eis: geschwungene Baender mit scharfer Unterkante, die nach oben auslaufen; gruen, am oberen Saum violett,
    dazwischen blaue. (H, W, 3) in 0..1, grob gerechnet und weich vergroessert"""
    import noise as N
    k = 4; yy, xx = np.mgrid[0:(H + k - 1) // k, 0:(W + k - 1) // k] * k
    feld = np.zeros((*xx.shape, 3), np.float32)
    for sd, abstand, unten, oben in ((901, 760, (0.08, 1.0, 0.48), (0.55, 0.22, 0.85)), (905, 1130, (0.12, 0.55, 0.95), (0.40, 0.20, 0.80))):
        ph = (yy + xx * 0.22 + N.fbm(xx, yy, 760, sd, 3) * 1500 + np.sin(xx * 0.011 + sd) * 26) / abstand
        f = 1 - (ph - np.floor(ph))                                     # 0 an der Unterkante des Bandes, wachsend nach oben
        hell = np.clip(f / 0.03, 0, 1) * np.exp(-f * 5.5)
        hell *= np.clip((N.fbm(xx, yy, 620, sd + 1, 2) - 0.36) * 4.5, 0, 1) * (0.72 + 0.56 * N.value(xx + yy * 0.12, yy * 0.05, 34, sd + 2))
        s = np.clip(f * 3.2, 0, 1)[..., None]
        feld += hell[..., None] * (np.array(unten, np.float32) * (1 - s) + np.array(oben, np.float32) * s)
    return np.asarray(Image.fromarray((np.clip(feld, 0, 1) * 255).astype(np.uint8), "RGB").resize((W, H), Image.BICUBIC)).astype(np.float32) / 255


def nachtlicht(r, base, top):
    """Nacht im Eis: alles auf das Grundlicht abdunkeln, Lichtinseln hellen farbig auf (nur dort gerechnet, wo sie hinreichen). Licht addiert sich,
    laeuft aber gegen eine Grenze (r.grenze: auf Eis und Schnee niedriger als in den Stationen), damit nichts ausbrennt."""
    a = np.asarray(base).astype(np.float32); H, W = a.shape[:2]
    L = np.zeros((H, W, 3), np.float32)
    for px, py, rad, col, k in r.glows:
        x0, x1, y0, y1 = max(0, int(px - rad)), min(W, int(px + rad) + 1), max(0, int(py - rad)), min(H, int(py + rad) + 1)
        if x1 <= x0 or y1 <= y0: continue
        Y, X = np.mgrid[y0:y1, x0:x1]
        f = np.clip(1 - np.hypot(X - px, (Y - py) * 1.15) / rad, 0, 1)
        f = (f * f * (3 - 2 * f)) * k                                   # weicher Rand
        L[y0:y1, x0:x1] += f[..., None] * (np.array(col, np.float32) / 255)
    gross = lambda m: np.repeat(np.repeat(m, T, axis=0), T, axis=1)
    if r.schimmer:
        arten = getattr(r, "schimmer_arten", HELL)
        L += widerschein(W, H) * gross(np.array([[k in arten for k in z] for z in r.kind], np.float32))[..., None] * r.schimmer
    g_eis, g_sonst = getattr(r, "grenze", (0.55, 0.95))
    eis = lambda x, y: r.kind[y][x] in HELL or (r.kind[y][x] == "wall" and r.wstyle[y][x] in ("eisfels", "schneeblock"))
    grenze = gross(np.array([[g_eis if eis(x, y) else g_sonst for x in range(r.w)] for y in range(r.h)], np.float32))[..., None]
    L = grenze * (1 - np.exp(-L * 1.25 / grenze))
    amb = np.array(r.nacht, np.float32)
    drin = gross(np.array([[k != "void" for k in z] for z in r.kind]))
    licht = lambda rgb, staerke=1.0: np.clip(rgb * (amb + L * staerke) + L * 20 * staerke, 0, 255)
    out = a.copy()
    out[..., :3] = np.where(drin[..., None], licht(a[..., :3]), a[..., :3])
    base = Image.fromarray(out.astype(np.uint8), "RGBA")
    t = np.asarray(top).astype(np.float32).copy()
    t[..., :3] = licht(t[..., :3], 0.7)
    return base, Image.fromarray(t.astype(np.uint8), "RGBA")


class Bau:
    """Sammelt Plan, Bodenarten, Moebel, Wandstuecke und Tueren eines Raums und vergibt die Planzeichen selbst.
    B.boden(art) / B.ding(item, floor=…, walk=…, split=…) / B.wand(deco=…, style=…, split=…) / B.tuer(enter, name, bild) -> Zeichen fuer B.p.m(…)."""
    def __init__(s, kennung, geschoss="", mehr=()):
        s.geo = Geo(kennung)
        s.p = Grund(s.geo, mehr)
        s.kid = "park-" + kennung + geschoss
        s.floors, s.legend, s.walls, s.tueren = {}, {}, {}, {}
        s._n = 0x00C0                                   # ab hier vergibt neu() Zeichen (À, Á, …), weit weg von allem, was der Plan selbst bedeutet

    def neu(s):
        while True:
            c = chr(s._n); s._n += 1
            if c.isalpha() and not c.isdigit() and c not in "×÷": return c

    def boden(s, art):
        c = s.neu(); s.floors[c] = art; return c

    def ding(s, item, **kw):
        c = s.neu(); s.legend[c] = dict(item=item, **kw); return c

    def wand(s, **kw):
        c = s.neu(); s.walls[c] = dict(kw); s.p.wandzeichen.add(c); return c

    def tuer(s, enter, name, bild=None, style=None):
        c = next(k for k in "abcdefghijklmnopqrstuvwyz" if k not in s.tueren)      # Legendenzeichen der Mission: schlichte Buchstaben
        s.tueren[c] = dict(enter=enter, name=name, **({"bild": bild} if bild else {}), **({"style": style} if style else {})); return c

    def raum(s, name, **kw):
        return Raum(name, str(s.p), floors=s.floors, legend=s.legend, walls=s.walls, tueren=s.tueren, **kw)


def stellen(r, kind, zellen, *extra, dx=0.5, dy=0.5):
    """Stellen von Hand: Felder -> Room.spot (Pixel)"""
    for x, y in zellen: r.spot(kind, (x + dx) * T, (y + dy) * T, *extra)
