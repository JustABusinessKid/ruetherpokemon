"""Festes, das die Zeichner auf Felder stellen, die in der JSON begehbar sind: Autos, Busse, Pfeiler und Drehkreuze am Einlass, Verkaufsstände, Feuerschalen, die Türme und das Karussell
im Fabrikhof, das Dach der Stahltor-Türme. Sebi will nicht über Autos laufen, also ist auf der Spielkarte fest (Zeichen T), was als fester Körper gezeichnet ist.

    python tools/park/festes.py        schreibt data/festes.json und prüft es; danach python tools/park/spiel.py

Jeder Zeichner nennt seine Felder selbst (fest() in v_rand_parken, v_rand_vorplatz, v_maschinen_orte; FEUER in v_polar; K.standplatz()), gezeichnet und gesperrt wird aus denselben Zahlen.
Wo die Lage im Bild in Pixeln gerechnet ist (Türme, Torpfeiler, Einlass, Stahltor), misst gemessen() am gezeichneten Körper nach.
Diese Felder stehen nur auf der Spielkarte (spiel.spielkarte()), nicht in K.spielraster(): Boden, Bewuchs und Laternen richten sich weiter nach dem Raster der JSON."""
import json
from collections import Counter, deque
import numpy as np
from PIL import Image
import karte as K, flaechen as F, render as R                                     # render zuerst: lädt die Bausteine in der richtigen Reihenfolge
import v_rand_parken as V, v_rand_vorplatz as P, v_maschinen_orte as M

NACHBARN = ((1, 0), (-1, 0), (0, 1), (0, -1))


def _begehbar():
    """bool je Feld: Spielkarte ohne Festes, ohne Türfelder"""
    g = F.begehbar().copy()
    for t in K.tueren(): x, y = t["feld"]; g[y, x] = False
    return g


def flut(g, start=tuple(K.START), breit=1):
    """Felder, die ein Quadrat von breit x breit Feldern vom Start aus überdeckt"""
    ok = lambda x, y: g[y:y + breit, x:x + breit].all(); q = deque([start]); da = {start}
    while q:
        x, y = q.popleft()
        for a, b in NACHBARN:
            p = (x + a, y + b)
            if p not in da and 0 <= p[0] < K.W - breit + 1 and 0 <= p[1] < K.H - breit + 1 and ok(*p): da.add(p); q.append(p)
    return {(x + a, y + b) for x, y in da for a in range(breit) for b in range(breit)}


def felder():
    """{(x, y): Grund}: nur Felder, die ohne Festes begehbar wären, dazu „tasche“ = was dahinter abgeschnitten wäre"""
    import v_polar
    g = _begehbar(); roh = V.fest() + P.fest() + M.fest() + [("feuerschale", x, y) for x, y in v_polar.FEUER] + [("stand", x, y) for X, Y in K.standplatz() for x in (X - 1, X) for y in (Y - 2, Y - 1)]
    out = {(x, y): n for n, x, y in roh if g[y, x]}
    for x, y in out: g[y, x] = False
    da = flut(g); out.update({(int(x), int(y)): "tasche" for y, x in zip(*g.nonzero()) if (x, y) not in da}); return out


def pruefe(f):
    g = _begehbar(); vorher = flut(g, breit=2); h = g.copy()
    for x, y in f: h[y, x] = False
    nachher = flut(h, breit=2); eng = sorted(p for p in vorher - nachher - set(f) if h[p[1], p[0]])
    print(len(f), "feste Felder", dict(Counter(f.values()))); return eng


def gemessen(fn, x0, y0, x1, y1, oben=True):
    """Felder im Rechteck, deren Mitte (12 x 12 Pixel) fn(base, top, fenster) mit einem deckenden Körper bemalt: gemessen am Bild auf leerem Grund, halb durchsichtige Schatten zählen nicht.
    oben=False: nur was in base steht"""
    fe = R.Fenster(x0 * 32, y0 * 32, (x1 - x0) * 32, (y1 - y0) * 32); R._boden(fe, None, False); bilder = [Image.new("RGBA", (fe.w, fe.h), (0, 0, 0, 0)) for _ in range(2)]; fn(*bilder, fe)
    a = np.max([np.asarray(b)[..., 3] for b in bilder[:1 + oben]], 0) > 200; X, Y = fe.x0 // 32, fe.y0 // 32
    return {(x, y) for y in range(y0, y1) for x in range(x0, x1) if a[(y - Y) * 32 + 10:(y - Y) * 32 + 22, (x - X) * 32 + 10:(x - X) * 32 + 22].mean() > .8}


def _torpfeiler(base, top, fe):
    for _, sp, _, _ in P.ACHSEN: P.torpfeiler(base, top, fe, sp[0] + .5, sp[-1] + .5, P.ZEILE - .05)


# Körper, deren Lage der Zeichner in Pixeln rechnet: was, Zeichner, Rechteck in Feldern, auch top. Was hier begehbar bleibt, muss im Test stehen (test/park/karte.test.mjs, UNTER)
PROBEN = (("fabrikhof", M.spielgeraete, (186, 333, 216, 371), True), ("torpfeiler", _torpfeiler, (258, 393, 302, 404), True), ("einlass", P.platz, (246, 388, 316, 404), False),
          ("stahltor", lambda base, top, fe: M._setz(base, M._tor_bild()[0], fe, 269.35, 389.0, 14, 300), (266, 379, 293, 391), True))


def unter(f):
    """{Probe: [(x, y)]}: Felder, die ein gezeichneter Körper verdeckt und auf denen man trotzdem geht"""
    g = _begehbar(); return {was: sorted(p for p in gemessen(fn, *kiste, oben) if g[p[1], p[0]] and p not in f) for was, fn, kiste, oben in PROBEN}


def schreibe():
    """data/festes.json: je Grund die Felder als Läufe [Zeile y, erste Spalte, letzte Spalte]. -> felder()"""
    f = felder(); l = {}
    for (x, y), was in sorted(f.items(), key=lambda e: (e[1], e[0][1], e[0][0])):
        q = l.setdefault(was, [])
        if q and q[-1][0] == y and q[-1][2] == x - 1: q[-1][2] = x
        else: q.append([y, x, x])
    lies = ["Festes auf Feldern, die in der JSON begehbar sind: auf der Spielkarte T. Geschrieben von tools/park/festes.py, nicht von Hand.", "felder: Grund -> Läufe [Zeile y, erste Spalte x, letzte Spalte x]. tasche = dahinter abgeschnitten.",
            "unter: Felder [x, y], die ein gezeichneter Körper im Bild verdeckt (gemessen, PROBEN) und auf denen man trotzdem geht."]
    text = json.dumps(dict(lies_mich=lies, zahl=dict(Counter(f.values())), unter=unter(f), felder=l), ensure_ascii=False, separators=(",", ":")).replace(']],"', ']],\n"').replace('"felder":{', '"felder":{\n')
    (K.DATEN / "festes.json").write_text(text + "\n", encoding="utf-8", newline="\n"); K.festes.cache_clear(); return f


if __name__ == "__main__":
    f = schreibe(); eng = pruefe(f); assert sorted(K.festes()) == sorted((x, y, n) for (x, y), n in f.items())
    print("Verdeckt und begehbar:", unter(f))
    print("Felder, die ein Paar nebeneinander nicht mehr erreicht:", dict(Counter("Parkplatz" if y > 430 or x < 100 or x > 480 else F.bereich_von(x, y) for x, y in eng)), [p for p in eng if p[1] < 430 and 100 < p[0] < 480])
