"""Festes, das die Zeichner auf Felder stellen, die in der JSON begehbar sind: Autos, Busse, Pfeiler und Drehkreuze am Einlass, Verkaufsstände, Feuerschalen, die Türme und das Karussell
im Fabrikhof, das Dach der Stahltor-Türme. Sebi will nicht über Autos laufen, also ist auf der Spielkarte fest (Zeichen T), was als fester Körper gezeichnet ist.

    python tools/park/festes.py        schreibt data/festes.json und prüft es; danach python tools/park/spiel.py

Jeder Zeichner nennt seine Felder selbst (fest() in v_rand_parken, v_rand_vorplatz, v_maschinen_orte; FEUER in v_polar; K.standplatz()), gezeichnet und gesperrt wird aus denselben Zahlen.
Diese Felder stehen nur auf der Spielkarte (spiel.spielkarte()), nicht in K.spielraster(): Boden, Bewuchs und Laternen richten sich weiter nach dem Raster der JSON."""
import json
from collections import Counter, deque
import karte as K, flaechen as F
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


def schreibe():
    """data/festes.json: je Grund die Felder als Läufe [Zeile y, erste Spalte, letzte Spalte]. -> felder()"""
    f = felder(); l = {}
    for (x, y), was in sorted(f.items(), key=lambda e: (e[1], e[0][1], e[0][0])):
        q = l.setdefault(was, [])
        if q and q[-1][0] == y and q[-1][2] == x - 1: q[-1][2] = x
        else: q.append([y, x, x])
    lies = ["Festes auf Feldern, die in der JSON begehbar sind: auf der Spielkarte T. Geschrieben von tools/park/festes.py, nicht von Hand.", "felder: Grund -> Läufe [Zeile y, erste Spalte x, letzte Spalte x]. tasche = dahinter abgeschnitten."]
    text = json.dumps(dict(lies_mich=lies, zahl=dict(Counter(f.values())), felder=l), ensure_ascii=False, separators=(",", ":")).replace(']],"', ']],\n"').replace('"felder":{', '"felder":{\n')
    (K.DATEN / "festes.json").write_text(text + "\n", encoding="utf-8", newline="\n"); K.festes.cache_clear(); return f


if __name__ == "__main__":
    import render                                                                 # noqa: F401  lädt die Bausteine in der richtigen Reihenfolge
    f = schreibe(); eng = pruefe(f); assert sorted(K.festes()) == sorted((x, y, n) for (x, y), n in f.items())
    print("Felder, die ein Paar nebeneinander nicht mehr erreicht:", dict(Counter("Parkplatz" if y > 430 or x < 100 or x > 480 else F.bereich_von(x, y) for x, y in eng)), [p for p in eng if p[1] < 430 and 100 < p[0] < 480])
