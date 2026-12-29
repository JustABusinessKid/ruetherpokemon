"""Was hängt an den Servicegängen und an den versteckten Zugängen? Gelesen aus den fertigen Innenkarten (js/park/karten/*.gen.js) und aus LAGE in innen_unterkunft.py:
Jede Tür steht so nur im Skript ihres Raums, gaenge.py, spiel.py und innen_polar_halle.py lesen ihr Gegenstück hier ab.

    python tools/park/anschluss.py             Tabelle: Treppen in Räumen, versteckte Türen je Karte

Reihenfolge nach einer Änderung an einem Raum: erst der Raum, dann gaenge.py daten, dann spiel.py."""
import ast, functools, json, pathlib, sys
import karte as K, gaenge_plan as P

KARTEN = K.ROOT / "js/park/karten"
LEUCHTTURM = ("park-leuchtturm", "Leuchtturm der Winde", (182, 209))      # Attraktion mit Innenraum, die in der JSON keine Tür hat: das Ende des Stegs (welt.tuer der Innenkarte)


@functools.lru_cache(None)
def lage():
    """LAGE aus innen_unterkunft.py: {karte: (Name, Art, Welt, Preis, Lage, Zugang (Karte, x, y), Feld im Gang, Zugang in Worten)}. Gelesen statt eingebunden: Das Skript zöge den ganzen Raumbaukasten nach"""
    t = (K.HIER / "innen_unterkunft.py").read_text(encoding="utf-8"); i = t.index("\nLAGE = {") + 8
    return ast.literal_eval(t[i:t.index("\n}\n", i) + 2])


@functools.lru_cache(None)
def innen(kid):
    t = (KARTEN / f"{kid}.gen.js").read_text(encoding="utf-8"); return json.loads(t[t.index("export default ") + 15:t.rindex(";")])


def tueren(kid):
    """[(x, y, Legendeneintrag)] einer Innenkarte; eine zwei Felder breite Tür zählt mit ihrem ersten Feld (wie figuren.js pos)"""
    m = innen(kid); rows = m["layouts"][0]["map"]; out = []
    for c, D in m["legend"].items():
        y = next(i for i, r in enumerate(rows) if c in r); out.append((rows[y].index(c), y, D))
    return out


@functools.lru_cache(None)
def treppen():
    """Zugang der Servicegänge, dessen Treppe in einem Gebäude mit Innenraum steht -> (Karte, x, y). Die Tür im Raum heißt wie der Zugang in der JSON, auch mit Vorsatz („Treppe und Lastenaufzug · Gießhalle“)"""
    alle = [(f.name[:-7], x, y, D["name"]) for f in sorted(KARTEN.glob("park-*.gen.js")) if f.name[:-7] != P.KID and f.name[:-7] not in lage()
            for x, y, D in tueren(f.name[:-7]) if D.get("enter", "").split(":")[0] == P.KID]
    out = {}
    for kid, x, y, name in alle:
        t = [t for t in P.TUEREN if name == t["name"] or name.endswith(f"· {t['name']}")]
        assert len(t) == 1 and t[0]["kennung"] not in out, f"{kid}: Treppe „{name}“ passt zu {len(t)} Zugängen"
        out[t[0]["kennung"]] = (kid, x, y)
    return out


# Zugang -> Bild (verstecke.py), das sein Versteck zeigt, und wo es steht, vom Türfeld aus: Stehendes auf dem festen Feld daneben, damit niemand hindurchläuft; nur die Bodenluken liegen
# auf dem Türfeld selbst. Regal und Steinwand der Pyramide sind auf der Karte gemalt, die Luke der Halle steht in innen_polar.py. Dazu Stellen des gemalten Bilds, die dieselbe Tür meinen: [x0, y0, x1, y1] in Feldern
BILD = {"park-u-maschinenkammer": ("wartung", -1, 0), "park-u-unterwasserkapsel": ("lager", 0, 0), "park-u-wasserfall": ("felsentuer", -1, 0), "park-u-untergrundgrotte": ("werkzeugschrank", 0, -1), "park-u-kanalgrotte": ("bootsluke", 0, 0),
        "park-u-wasserfallgrotte": ("felsspalt", 1, 0), "park-u-reserve-1": ("bau", 1, 0), "park-u-reserve-2": ("bau", 0, -1),
        "park-u-wurzelhoehle": ("wurzelgang", -1, 0, [291.7, 145.2, 293, 147]),                                       # die Öffnung im Stamm des Kunstbaums (v_dschungel_dinge.wurzelbaum)
        "park-u-dschungelversteck": ("ruine", -1, 0, [381.3, 115, 385.3, 119.3], [384, 119.3, 385.3, 121.1])}         # das Baumhaus und seine Leiter (v_dschungel_dinge.baumhaus)


def bild(x, y, art, dx, dy, *mehr):
    """Felder der Legende für ein Bild: bild = [Name, Feld], tipp = Rechtecke, in denen ein Tipp die Tür meint (dazu immer ihr eigenes Feld): das Bild mit seiner Höhe und mehr"""
    return {"bild": [art, x + dx, y + dy], "tipp": [[x + dx, y + dy - (0 if (dx, dy) == (0, 0) else 0.7), x + dx + 1, y + dy + 1], *mehr]}


@functools.lru_cache(None)
def _gang(): return json.loads((K.HIER / "data/imaginelane-karte.json").read_text(encoding="utf-8"))["innen"]["servicegaenge"]["raster"]


def verstecke(karte):
    """Versteckte Türen einer Karte: [(x, y, Legendeneintrag)]. getarnt: kein Schild, kein Gebäude; es zählt nur der Tipp auf ihr Feld oder ihr Bild (js/quest/view.js)"""
    out = []
    for kid, (name, _, _, _, _, (zk, zx, zy), (fx, fy), wort) in lage().items():
        if zk == karte: out.append((zx, zy, {"name": wort, "enter": kid, "getarnt": True, **(bild(zx, zy, *BILD[kid]) if kid in BILD else {})}))
        if karte == P.KID:
            x, y = next((x, y) for x, y, D in tueren(kid) if D["enter"].split(":")[0] == P.KID)
            wand = next((dx, dy) for dx, dy in ((0, -1), (-1, 0), (1, 0)) if _gang()[fy + dy][fx + dx] == "#")       # die Tür steht in der Gangwand daneben
            out.append((fx, fy, {"name": f"Fluchttür · {name}", "enter": f"{kid}:{x},{y}", "getarnt": True, **bild(fx, fy, "flucht", *wand)}))
    return out


if __name__ == "__main__":
    for t in P.TUEREN: print(f"{t['name']:40} {t['feld'][0]}/{t['feld'][1]} ->", "%s:%d,%d" % treppen().get(t["kennung"], ("park", *t["park"])))
    for k in ("park", P.KID, "park-pyramide", "park-polarhalle"):
        for x, y, D in verstecke(k): print(f"{k:16} {x}/{y} {D['name']} -> {D['enter']}")
