"""Park-Welt „Imaginelane“: lädt die verbindliche Geometrie (tools/park/data/imaginelane-karte.json) und die Tabellen des Auftrags
(tools/park/daten.json) genau einmal und gibt sie in Feldern der Karte her. Jedes Werkzeug unter tools/park/ holt seine Lage von hier,
kein Wert wird abgetippt.

    import karte as K                      # sys.path: tools/park
    K.W, K.H, K.FELD_M, K.START            560, 560, 1.28 (Meter je Feld, aus Kartenbreite / Feldzahl), [280, 420]
    K.raster()                             560 Zeilen der JSON, unverändert (Zeichen: K.J["zeichen_aussen"])
    K.spielraster()                        dasselbe mit den Notgassen aus data/notgassen.json (Grundlage des Bilds)
    K.festes()                             [(x, y, Grund)]: was auf begehbaren Feldern fest gezeichnet ist; auf der Spielkarte T
    K.tueren()                             61 × {feld [x, y], name, kennung}; Innenkarte: K.raumkarte(kennung) = "park-<kennung>", die 18 Toiletten alle "park-wc"
    K.hinaus()                             Kennung -> (dx, dy): wohin man aus der Tür tritt
    K.orte()                               89 × kennung -> {name, art, bereich, zone, rect, umriss (Felder), flaeche, hoehe, info, stellen}
    K.zonen()                              fünf Bereiche: kennung -> Umriss in Feldern; K.zone_von(x, y) -> kennung | None; K.zonenfeld()[y][x]
    K.felder(umriss)                       Felder, deren Mitte im Umriss liegt; K.in_polygon(umriss, x, y)
    K.bahnen()                             7 × {id, name, laenge_m, hoehe_m, in_halle, linie [[x, y, Höhe in m], …] in Feldern}
    K.infra()                              sektortore, notausgaenge, sammelplaetze, serviceeingaenge, defibrillatoren, tourniquetspender, leitungen (Felder)
    K.unterkuenfte()                       11 × {name, kennung, art, preis_eur, at [x, y]}
    K.wege(), K.staende(), K.bauten()      aus daten.json, Lage in Feldern; K.D = alle Tabellen roh (Meter)
    K.gaenge()                             Ebene der Servicegänge (raster, tueren, orte in Feldern, startfeld)
    K.feld(p)                              Meter -> Felder (Kommazahl): Feld = Meter / 1,28

Koordinaten: x nach Osten, y nach Süden, Feld (0, 0) oben links, oben ist Norden. Feldmitte = ganze Zahl + 0,5."""
import functools, json, math, pathlib, re

HIER = pathlib.Path(__file__).resolve().parent
ROOT = HIER.parent.parent
DATEN = HIER / "data"
NOTGASSEN = DATEN / "notgassen.json"

J = json.loads((DATEN / "imaginelane-karte.json").read_text(encoding="utf-8"))
D = json.loads((HIER / "daten.json").read_text(encoding="utf-8"))
A = J["aussen"]
W, H = A["breite"], A["hoehe"]
FELD_M = D["karte"]["breite"] / W                    # 716,8 m / 560 Felder = 1,28 m
START = list(A["startfeld"])
BEGEHBAR = set(J["begehbare_zeichen"])                 # Zeichen der JSON, nicht des Spiels
KARTE = "park"
ZONEN = ("maschinen", "hafen", "dschungel", "polar", "betrieb")     # Kennungen der fünf Bereiche in der JSON (art "zone")

feld = lambda p: [round(p[0] / FELD_M, 2), round(p[1] / FELD_M, 2), *p[2:]]
raumkarte = lambda kennung: f"{KARTE}-wc" if kennung.startswith("wc-") else f"{KARTE}-{kennung}"      # die 18 Toiletten teilen sich einen Innenraum


def kennung(name):
    """Kennung aus einem Namen: klein, Umlaute ausgeschrieben, Bindestriche"""
    s = name.lower()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss"), ("é", "e")): s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def raster():
    return A["raster"]


@functools.lru_cache(None)
def notgassen():
    """Inhalt von data/notgassen.json (schreibt tools/park/spiel.py): {"gassen": [{nr, ausgang, felder: [[x, y, vorher], …], …}]}; ohne Datei leer"""
    return json.loads(NOTGASSEN.read_text(encoding="utf-8")) if NOTGASSEN.exists() else {"gassen": []}


@functools.lru_cache(None)
def festes():
    """[(x, y, Grund)] aus data/festes.json (schreibt tools/park/festes.py): begehbare Felder der JSON, auf denen ein fester Körper gezeichnet ist"""
    J_ = json.loads((DATEN / "festes.json").read_text(encoding="utf-8")); return [(x, y, was) for was, l in J_["felder"].items() for y, a, b in l for x in range(a, b + 1)]


@functools.lru_cache(None)
def spielraster():
    """Raster der JSON mit den Notgassen (jedes geänderte Feld steht in data/notgassen.json und wird hier zu Pflaster, Wasser zu Steg)"""
    rows = [list(r) for r in raster()]
    for g in notgassen()["gassen"]:
        for x, y, vorher in g["felder"]:
            assert rows[y][x] == vorher, f"Notgasse {g['nr']}: Feld {x}/{y} ist {rows[y][x]!r}, erwartet {vorher!r} (JSON geändert? python tools/park/spiel.py neu laufen lassen)"
            rows[y][x] = "=" if vorher == "W" else "."
    return ["".join(r) for r in rows]


@functools.lru_cache(None)
def hinaus():
    """Kennung -> (dx, dy): wohin man aus jeder der 61 Türen tritt. Eine Regel für Bild und Spiel: Dorthin liegt der Läufer des Vorbaus (render.vorbauten), dort stehen Schlange und Treffpunkt (spiel.orte).
    Nach Norden nur, wo es keinen anderen Weg gibt (den Vorbau sähe man von hinten, und wer davor steht, stünde unter seinem Dach); sonst vom Haus weg, sonst dorthin, wo am meisten Weg liegt"""
    R = spielraster(); frei = lambda x, y: 0 <= x < W and 0 <= y < H and R[y][x] not in "#TWD"
    return {t["kennung"]: max((q >= 0, not frei(x - p, y - q), sum(frei(x + p * n, y + q * n) for n in range(1, 7)), p, q) for p, q in ((0, 1), (1, 0), (-1, 0), (0, -1)) if frei(x + p, y + q))[3:] for t in tueren() for x, y in [t["feld"]]}


def tuerfrei(a, b, d=.8):
    """Hängt die Strecke a-b (Felder) nirgends näher als d an einer Tür, der Tafel darüber oder dem Läufer davor (k_eingang)? Leinen, Lampenketten und Rohrbrücken fragen hier, sonst bliebe der Eingang unlesbar"""
    ex, ey = b[0] - a[0], b[1] - a[1]; q = ex * ex + ey * ey or 1
    def nah(x, y): t = min(1, max(0, ((x - a[0]) * ex + (y - a[1]) * ey) / q)); return math.hypot(x - a[0] - t * ex, y - a[1] - t * ey) < d
    return not any(nah(x + .5 + u, y + .5 + v) for t in tueren() for x, y in [t["feld"]] for dx, dy in [hinaus()[t["kennung"]]] for u, v in ((0, -.3), (0, -1.6), (dx * 1.2, dy * 1.2), (dx * 1.9, dy * 1.9)))


def tueren():
    return [dict(feld=list(t["feld"]), name=t["name"], kennung=t["fuehrt_nach"]) for t in A["tueren"]]


@functools.lru_cache(None)
def zonen():
    return {k: [feld(p) for p in A["orte"][k]["umriss_meter"]] for k in ZONEN}


def in_polygon(poly, x, y):
    drin = False
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0): drin = not drin
    return drin


def zone_von(x, y):
    """Bereich, in dessen Umriss der Punkt (Felder) liegt; None = Vorplatz, Parkplatz, Umland"""
    return next((k for k, u in zonen().items() if in_polygon(u, x, y)), None)


def felder(poly):
    """Felder, deren Mitte im Umriss liegt (Zeilenfüllung): [(x, y), …], auf die Karte beschnitten"""
    out = []
    for y in range(max(0, math.floor(min(p[1] for p in poly))), min(H, math.ceil(max(p[1] for p in poly)))):
        yc = y + 0.5
        xs = sorted(x0 + (yc - y0) * (x1 - x0) / (y1 - y0) for (x0, y0, *_), (x1, y1, *_) in zip(poly, poly[1:] + poly[:1]) if (y0 > yc) != (y1 > yc))
        for a, b in zip(xs[::2], xs[1::2]): out += [(x, y) for x in range(max(0, math.ceil(a - 0.5)), min(W, math.ceil(b - 0.5)))]
    return out


@functools.lru_cache(None)
def zonenfeld():
    """Bereich je Feld: H Zeilen mit W Einträgen (Kennung | None)"""
    z = [[None] * W for _ in range(H)]
    for k, u in zonen().items():
        for x, y in felder(u): z[y][x] = k
    return z


@functools.lru_cache(None)
def orte():
    zone = {A["orte"][k]["name"]: k for k in ZONEN}
    return {k: dict(name=o["name"], art=o["art"], bereich=o["bereich"], zone=zone.get(o["bereich"]), rect=list(o["rechteck"]), umriss=[feld(p) for p in o["umriss_meter"]],
                    flaeche=o["flaeche_m2"], hoehe=o.get("hoehe_m"), info=o["info"], stellen=o.get("stellen", {}))
            for k, o in A["orte"].items()}


def bahnen():
    return [dict(id=b["id"], name=b["name"], laenge_m=b["laenge_m"], hoehe_m=b["hoehe_m"], in_halle=b["in_halle"], linie=[feld(p) for p in b["mittellinie"]]) for b in J["bahnen"]]


def infra():
    I = J["infrastruktur"]
    assert I["einheit"] == "Meter"
    benannt = lambda l: [dict(name=p["n"], at=feld([p["x"], p["y"]])) for p in l]
    return dict(sektortore=benannt(I["sektortore"]), notausgaenge=[feld(p) for p in I["notausgaenge"]], sammelplaetze=benannt(I["sammelplaetze"]),
                serviceeingaenge=benannt(I["serviceeingaenge"]), defibrillatoren=[feld(p) for p in I["defibrillatoren"]], tourniquetspender=[feld(p) for p in I["tourniquetspender"]],
                leitungen=[dict(name=l["n"], farbe=l["c"], linie=[feld(p) for p in l["p"]]) for l in I["versorgungsleitungen"]])


def unterkuenfte():
    text = {u["name"]: u["text"] for u in D["unterkuenfte"]}       # die Tabelle des Auftrags nennt zwei länger („Hinter dem Wasserfall“, „Das Herz der Pyramide“)
    return [dict(name=u["name"], kennung=kennung(u["name"]), art=kennung(u["art"]), preis_eur=u["preis_eur"], at=feld(u["meter"]),
                 text=text.get(u["name"]) or next((t for n, t in text.items() if n.endswith(u["name"])), "")) for u in J["unterkuenfte"]]


def wege():
    """27 Wege des Auftrags: {name, kennung (eindeutig), breite_m, breite (Felder), linie (Felder)}"""
    n = {}
    for w in D["wege"]: n[w["name"]] = n.get(w["name"], 0) + 1
    out, i = [], {}
    for w in D["wege"]:
        k = kennung(w["name"])
        if n[w["name"]] > 1: i[k] = i.get(k, 0) + 1; k = f"{k}-{i[k]}"
        out.append(dict(name=w["name"], kennung=k, breite_m=w["breite"], breite=w["breite"] / FELD_M, linie=[feld(p) for p in w["linie"]]))
    return out


def staende():
    return [feld(p) for p in D["staende"]]


# Stand -> verschobener Platz: an der Polarlichterhalle ein Feld nach Westen (vor der Tür 406/258 bleiben drei Felder frei, vor der Kulissentür 400/258 zwei), am Kühlhaustor zwei nach Süden (der Bogen bleibt frei), am Tempel, im Lotsengang und in der Seitengasse der Hafenstadt an den Rand (daneben bleiben die 3,5 m Gasse des Auftrags)
STAND_WEG = {3: (403, 258), 7: (331, 295), 6: (285, 108), 10: (222, 158), 12: (215, 217)}


def standplatz():
    """Wo die 15 Verkaufsstände gezeichnet und fest sind: [(X, Y)] = Mitte der Vorderkante auf einer Feldecke. Ein Stand füllt 2 x 2 Felder, X − 1 und X, Y − 2 und Y − 1 (die Stelle der JSON liegt darin)"""
    return [STAND_WEG.get(i, (round(x), int(y) + 1)) for i, (x, y) in enumerate(staende())]


def bauten():
    """84 Bauten der Tabellen: {name, welt, at (Felder), b, t (Felder), b_m, t_m, h (m), zweck}"""
    return [dict(name=b["name"], welt=b["welt"], at=feld(b["at"]), b=b["b"] / FELD_M, t=b["t"] / FELD_M, b_m=b["b"], t_m=b["t"], h=b["h"], zweck=b["zweck"]) for b in D["bauten"]]


def gaenge():
    G = J["innen"]["servicegaenge"]
    return dict(name=G["name"], raster=G["raster"], startfeld=list(G["startfeld"]), beschriftungen=G["beschriftungen"],
                tueren=[dict(zeichen=t["zeichen"], feld=list(t["feld"]), name=t["name"], oben=[int(v) for v in t["fuehrt_nach"][4:].split(",")], weg_ab_zentrale_m=t["weg_ab_zentrale_m"]) for t in G["tueren"]],
                orte={k: dict(name=o.get("name", k), rect=list(o["rechteck"]) if "rechteck" in o else None, umriss=[feld(p) for p in o["umriss_meter"]], roh=o) for k, o in G["orte"].items()})


if __name__ == "__main__":      # Selbstprüfung: Anzahlen, wie sie der Auftrag nennt
    from collections import Counter
    R, I = raster(), infra()
    assert len(R) == H and all(len(r) == W for r in R) and abs(FELD_M - 1.28) < 1e-9
    assert R[START[1]][START[0]] == "P" and sum(r.count("D") for r in R) == len(tueren()) == 61
    assert all(R[t["feld"][1]][t["feld"][0]] == "D" for t in tueren()) and len({t["kennung"] for t in tueren()}) == 61 and all(t["kennung"] in orte() for t in tueren())
    assert len(orte()) == 89 and len(zonen()) == 5 and len(bahnen()) == 7 and len(unterkuenfte()) == 11 and all(u["text"] for u in unterkuenfte())
    assert [len(I[k]) for k in ("defibrillatoren", "tourniquetspender", "notausgaenge", "sammelplaetze", "sektortore", "serviceeingaenge")] == [18, 12, 10, 4, 6, 2]
    assert len(wege()) == len({w["kennung"] for w in wege()}) == 27 and len(staende()) == 15 and len(bauten()) == 84
    G = gaenge()
    assert len(G["raster"]) == H and len(G["tueren"]) == 27 and len(G["orte"]) == 20
    print(f"{W} x {H} Felder zu {FELD_M} m, Start {START}, Zeichen {dict(Counter(''.join(R)))}")
    print(f"Türen {len(tueren())}, Orte {len(orte())} {dict(Counter(o['art'] for o in orte().values()))}, Bahnen {len(bahnen())}, Notgassen {len(notgassen()['gassen'])}")
