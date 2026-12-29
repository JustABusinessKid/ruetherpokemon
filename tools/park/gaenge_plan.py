"""Servicegänge unter dem Park (Karte „park-gaenge“): Lage und Aufteilung, ohne Bild. Quelle ist innen.servicegaenge der JSON (über karte.py) und das
Gangnetz des Auftrags (daten.json, gaenge). Alles in Feldern der Karte: deckungsgleich mit „park“, Versatz 0/0.

    import gaenge_plan as P
    P.G                 karte.gaenge(): Raster, 27 Türen, 20 Räume der JSON
    P.RAEUME            Kennung -> dict(name, kind, tags, rect [x0, y0, x1, y1], boden, wand, welt)
    P.STRAENGE          Stränge zwischen Kreuzungen und Enden: dict(pts, von, bis, laenge)
    P.TORE              Tore der Brandabschnitte: dict(id, at, dir, strang)
    P.TUEREN            27 Türen: dict(zeichen, art 'd' | 'L', feld, name, kennung, welt, oben, park [x, y] = Feld der Gegentür auf „park“)
    P.leitungen()       Fernwärme, Wasserkreislauf, Stromring, Datenring als Linien
    P.abschnitte()      Gangabschnitte je Strang und Welt, mit Stücken für das Ortsverzeichnis
    P.brandabschnitte() (Nummer je Feld, Liste)"""
import functools, math, pathlib, sys
from collections import Counter, deque
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import karte as K

KID = "park-gaenge"
W, H = K.W, K.H
G = K.gaenge()
R = G["raster"]
BREITE = 4 / K.FELD_M                       # 4 m lichte Breite = 3,125 Felder
HALB = BREITE / 2
RINNE = 0.2                                 # Entwässerungsrinne je Seite, im Bild Teil des Bodens (Figuren stehen auf Feldmitten bis 1,75 Felder neben der Mitte)
WELTEN = ("maschinen", "hafen", "dschungel", "polar", "betrieb")
WELTNAME = {k: K.orte()[k]["name"] for k in WELTEN}
FARBE = {"maschinen": (206, 104, 48), "hafen": (52, 116, 184), "dschungel": (62, 156, 84), "polar": (112, 176, 214), "betrieb": (226, 182, 54)}      # Farbleitstreifen
SEG = [[K.feld(a), K.feld(b)] for a, b in K.D["gaenge"]]
KNOTENPUNKTE = sorted({tuple(p) for s in SEG for p in s})
DICHT = ((1, 0), (-1, 0), (0, 1), (0, -1))


def abstand(px, py, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0.0, min(1.0, ((px - a[0]) * dx + (py - a[1]) * dy) / ((dx * dx + dy * dy) or 1)))
    return math.hypot(px - a[0] - t * dx, py - a[1] - t * dy)


def gangabstand(x, y):
    return min(abstand(x, y, a, b) for a, b in SEG)


@functools.lru_cache(None)
def welt(x, y):
    """Welt, unter der ein Punkt liegt (Umrisse der Bereiche; knapp daneben zählt der nächste)"""
    z = K.zone_von(x, y)
    if z: return z
    for r in range(1, 40):
        for dx, dy in ((r, 0), (-r, 0), (0, r), (0, -r), (r, r), (-r, r), (r, -r), (-r, -r)):
            z = K.zone_von(x + dx, y + dy)
            if z: return z
    return "betrieb"


# ---------- Räume ----------
# Kennung (Vertrag: docs/park/rahmen-entwurf.md, „Feste Kennungen“) -> (Anfang des Namens in der JSON, Art, Merkmale, Boden, Wand)
_R = {
    "sicherheitszentrale": ("Sicherheitszentrale", "zentrale", ["wache", "leitstand", "notstrom"], "zentrale", "z-zentrale"),
    "buero": ("Büro des Eigentümers", "buero", ["eigentuemer", "leitstand"], "parkett", "z-buero"),
    "serverraum": ("Serverraum", "technik", ["daten"], "doppelboden", "z-server"),
    "bereitschaft-1": ("Bereitschaftsraum 1", "bereitschaft", ["wache", "kart"], "gummi", "z-bereit"),
    "bereitschaft-2": ("Bereitschaftsraum 2", "bereitschaft", ["wache", "kart"], "gummi", "z-bereit"),
    "bereitschaft-3": ("Bereitschaftsraum 3", "bereitschaft", ["wache", "kart"], "gummi", "z-bereit"),
    "zentrallager": ("Zentrallager", "lager", ["ware", "rampe", "kuehl", "tiefkuehl", "trocken", "getraenke"], "lager", "z-lager"),
    "teillager-maschinen": ("Teillager Maschinen", "lager", ["ware"], "lager", "z-maschinen"),
    "teillager-hafen": ("Teillager Hafen", "lager", ["ware"], "lager", "z-hafen"),
    "teillager-dschungel": ("Teillager Dschungel", "lager", ["ware"], "lager", "z-dschungel"),
    "teillager-polar": ("Teillager Polar", "lager", ["ware"], "lager", "z-polar"),
    "kaeltezentrale": ("Kältezentrale", "technik", ["kaelte"], "riffel", "z-kaelte"),
    "wasser": ("Wasseraufbereitung", "technik", ["wasser", "labor"], "fliese", "z-wasser"),
    "umkleiden": ("Umkleiden", "umkleide", ["kostueme", "duschen", "pause"], "lino", "z-umkleide"),
    "kart-depot": ("Kart-Depot", "depot", ["kart", "strom"], "depot", "z-depot"),
    "bahnwerkstatt": ("Achterbahnwerkstatt", "werkstatt", ["achterbahn"], "werkstatt", "z-werkstatt"),
    "ruhe-maschinen": ("Beruhigungsraum Maschinen", "ruheraum", ["ruhe"], "teppich", "z-ruhe-maschinen"),
    "ruhe-hafen": ("Beruhigungsraum Hafen", "ruheraum", ["ruhe"], "teppich", "z-ruhe-hafen"),
    "ruhe-dschungel": ("Beruhigungsraum Dschungel", "ruheraum", ["ruhe"], "teppich", "z-ruhe-dschungel"),
    "ruhe-polar": ("Beruhigungsraum Polar", "ruheraum", ["ruhe"], "teppich", "z-ruhe-polar"),
}


def _raeume():
    out = {}
    for k, (anfang, kind, tags, boden, wand) in _R.items():
        o = next(o for n, o in G["orte"].items() if n.startswith(anfang)); f = [p for p in K.felder(o["umriss"]) if R[p[1]][p[0]] == "."]
        zeile, spalte = Counter(p[1] for p in f), Counter(p[0] for p in f)
        xs = [x for x, n in spalte.items() if n >= 0.5 * max(spalte.values())]; ys = [y for y, n in zeile.items() if n >= 0.5 * max(zeile.values())]
        r = [min(xs), min(ys), max(xs), max(ys)]                # freie Felder der JSON im Umriss, ohne angeschnittene Randzeilen
        mx, my = (r[0] + r[2] + 1) / 2, (r[1] + r[3] + 1) / 2
        out[k] = dict(name=o["name"], kurz=o["name"].split(" · ")[0], kind=kind, tags=tags, rect=r, umriss=o["umriss"], boden=boden, wand=wand, welt=k.split("-")[-1] if k.split("-")[-1] in WELTEN else welt(mx, my))
    assert len(out) == len(G["orte"]) == 20
    return out


RAEUME = _raeume()
in_raum = lambda x, y: next((k for k, r in RAEUME.items() if r["rect"][0] <= x <= r["rect"][2] and r["rect"][1] <= y <= r["rect"][3]), None)

# ---------- Türen ----------
TUERZEICHEN = [chr(0x25A0 + i) for i in range(27)]


UEBERDACHT = (K.orte()["tor"]["rect"], (427, 250, 433, 261), (221, 311, 222, 318))        # Stahltor (Türme liegen in der Ebene top), Verbindungsgang des Polarhotels, Rohrbrücke am Dampfkessel: Dort wäre die Tür nicht zu sehen


def _schiene_darueber(x, y):
    """Läuft eine Bahn im Freien höher als 3 m über das Feld oder dicht daneben? Ihre Schienen liegen in der Ebene top und verdeckten die Tür"""
    return any(h >= 3 and abs(a - x - 0.5) < 2.2 and -2.6 < b - y - 0.5 < 1.8 for l in _FREI for a, b, h in l)


_FREI = [[p for p in b["linie"]] for b in K.bahnen() if not b["in_halle"]]


def _tuer_oben():
    """Gegentür auf „park“ je Zugang: Das Feld über dem Zugang liegt meist mitten in einem Gebäude. Genommen wird das nächste feste Feld (Hauswand, Fels, Hecke), das an ein
    begehbares Feld derselben Welt grenzt, mindestens 5 Felder neben jeder Besuchertür und 7 Felder neben der nächsten Kulissentür (figuren.js paart im Umkreis von 4),
    nie unter einer Schiene, dem Stahltor oder dem Verbindungsgang des Polarhotels (dort läge sie im Bild unter der Ebene top)."""
    S = K.spielraster(); geh = set(".,_="); besucher = [t["feld"] for t in K.tueren()]; fertig = []
    netz = {tuple(K.START)}; q = deque(netz)
    while q:
        x, y = q.popleft()
        for dx, dy in DICHT:
            p = (x + dx, y + dy)
            if p not in netz and 0 <= p[0] < W and 0 <= p[1] < H and S[p[1]][p[0]] in ".,_=P": netz.add(p); q.append(p)
    out = []
    for t in G["tueren"]:
        x0, y0 = t["oben"]; z = welt(x0 + 0.5, y0 + 0.5); best = None
        for streng in (True, False):            # erst eine Tür mitten in einer Wand (genau eine offene Seite) in derselben Welt, sonst auch Hausecke oder Nachbarwelt
            for y in range(max(2, y0 - 45), min(H - 2, y0 + 46)):
                for x in range(max(2, x0 - 45), min(W - 2, x0 + 46)):
                    d = math.hypot(x - x0, y - y0)
                    if S[y][x] not in "#T" or (best and d >= best[0]): continue
                    n = [(x + a, y + b) for a, b in DICHT if (x + a, y + b) in netz and S[y + b][x + a] in geh]
                    if not n or (streng and (len(n) != 1 or welt(n[0][0] + 0.5, n[0][1] + 0.5) != z)): continue
                    if not any(S[y + b][x + a] == "#" for a, b in DICHT): continue                      # ein Haus muss daran grenzen (docs/ibiza-welt.md, theme ibiza)
                    if any(r[0] - 1 <= x <= r[2] + 1 and r[1] - 1 <= y <= r[3] + 1 for r in UEBERDACHT) or _schiene_darueber(x, y): continue
                    if min(math.hypot(x - a, y - b) for a, b in besucher) < 5 or any(math.hypot(x - a, y - b) < 7 for a, b in fertig): continue
                    best = (d, x, y, n[0])
            if best: break
        assert best, t
        fertig.append(best[1:3]); out.append(dict(park=[best[1], best[2]], davor=list(best[3]), abstand=best[0]))
    return out


def _tueren():
    out = []
    for ch, t, o in zip(TUERZEICHEN, G["tueren"], _tuer_oben()):
        x, y = t["feld"]; art = t["zeichen"]; w = welt(x + 0.5, y + 0.5)
        out.append(dict(zeichen=ch, art=art, feld=[x, y], name=t["name"], kennung=f"lift-{w}" if art == "L" else f"zugang-{K.kennung(t['name'])}", welt=w, oben=t["oben"], weg_m=t["weg_ab_zentrale_m"], **o))
    assert len({t["kennung"] for t in out}) == 27
    return out


TUEREN = _tueren()


# ---------- Netz: Knoten, Stränge ----------
def _netz():
    grad = Counter(tuple(p) for s in SEG for p in s); nach = {}
    for a, b in SEG:
        nach.setdefault(tuple(a), []).append(tuple(b)); nach.setdefault(tuple(b), []).append(tuple(a))
    zug = {}
    for t in TUEREN:
        p = min(grad, key=lambda p: math.hypot(p[0] - t["feld"][0] - 0.5, p[1] - t["feld"][1] - 0.5))
        if math.hypot(p[0] - t["feld"][0] - 0.5, p[1] - t["feld"][1] - 0.5) < 1.6 and t["art"] == "d": zug[p] = t["name"]
    knoten = {}; n = Counter()
    for p in sorted(grad, key=lambda p: (p[1], p[0])):
        if grad[p] == 2: continue
        w = welt(*p)
        if p in zug: name = zug[p]
        else: n[w] += 1; name = f"Kreuzung {w[0].upper()}{n[w]}"
        knoten[p] = dict(at=list(p), grad=grad[p], name=name, welt=w, arme=nach[p])
    straenge = []; gesehen = set()
    for p in knoten:
        for q in nach[p]:
            if (p, q) in gesehen: continue
            pts = [p, q]; gesehen.add((p, q))
            while pts[-1] not in knoten:
                a, b = pts[-2], pts[-1]; pts.append(next(c for c in nach[b] if c != a))
            gesehen.add((pts[-1], pts[-2]))
            straenge.append(dict(pts=[list(v) for v in pts], von=knoten[pts[0]]["name"], bis=knoten[pts[-1]]["name"], laenge=sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))))
    return knoten, straenge, zug


KNOTEN, STRAENGE, ZUG = _netz()


def punkt(pts, s):
    """Punkt und Richtung nach s Feldern auf einem Linienzug"""
    for a, b in zip(pts, pts[1:]):
        l = math.dist(a, b)
        if s <= l or b is pts[-1]: return [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l], [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
        s -= l


def _tore():
    """Tore der Brandabschnitte: an jedem Übergang zwischen zwei Welten, dazu in der Mitte jedes Strangs, der ohne Tor länger als 60 m bliebe.
    Nie näher als 4 Felder an Knoten und Türen, nie vor der Öffnung eines Raums."""
    raumfeld = [(x, y) for r in RAEUME.values() for y in range(r["rect"][1], r["rect"][3] + 1) for x in range(r["rect"][0], r["rect"][2] + 1)]
    sperr = [p for p in raumfeld if gangabstand(p[0] + 0.5, p[1] + 0.5) < 3.4]
    def frei(p):
        return all(math.dist(p, k) > 4 for k in KNOTEN) and all(math.hypot(p[0] - t["feld"][0] - 0.5, p[1] - t["feld"][1] - 0.5) > 4 for t in TUEREN) and all(math.hypot(p[0] - x - 0.5, p[1] - y - 0.5) > 3.2 for x, y in sperr)
    out = []
    for i, s in enumerate(STRAENGE):
        n = int(s["laenge"] * 4); W_ = [welt(*punkt(s["pts"], j / 4)[0]) for j in range(n + 1)]
        ziele = [j / 4 for j in range(1, n + 1) if W_[j] != W_[j - 1]]
        if not ziele and s["laenge"] * K.FELD_M > 60: ziele = [s["laenge"] / 2]
        for z in ziele:
            for d in range(0, 80):
                c = next((q for q in (z + d / 4, z - d / 4) if 0 < q < s["laenge"] and frei(punkt(s["pts"], q)[0])), None)
                if c is not None: break
            if c is None or any(t["strang"] == i and abs(t["s"] - c) < 8 for t in out): continue
            p, r = punkt(s["pts"], c); out.append(dict(id=f"tor-{len(out) + 1:02d}", at=[round(p[0], 2), round(p[1], 2)], dir=r, strang=i, s=c, welt=[W_[max(0, int(c * 4) - 8)], W_[min(n, int(c * 4) + 8)]]))
    return out


TORE = _tore()


def leitungen():
    """Vier Leitungsnetze des Auftrags; Fortsetzungen (gleiche Farbe, ohne Namen) gehören zum Netz davor. [{kennung, name, farbe, linien: [[[x, y], …], …]}]"""
    out = {}
    for l in K.infra()["leitungen"]:
        name = l["name"].split(":")[0].split(" Kan")[0].split(" mit ")[0].split(",")[0]
        e = out.setdefault(l["farbe"], dict(kennung=K.kennung(name), name=name, text=l["name"], farbe=l["farbe"], linien=[])); e["linien"].append([list(p[:2]) for p in l["linie"]])
    assert [e["kennung"] for e in out.values()] == ["fernwaerme", "wasserkreislauf", "stromring", "datenring"]
    return list(out.values())


def abschnitte():
    """Gangabschnitte: je Strang und Welt einer, dazu Stücke von höchstens 14 Feldern (die Anzeige nennt den kleinsten Ort). [{kennung, name, welt, linie, laenge_m, stuecke: [rect]}]"""
    out = []; n = Counter()
    for s in STRAENGE:
        m = int(s["laenge"] * 4); W_ = [welt(*punkt(s["pts"], j / 4)[0]) for j in range(m + 1)]; a = 0
        for j in range(1, m + 2):
            if j <= m and W_[j] == W_[a]: continue
            e = min(j, m); w = W_[a]
            if e - a >= 8 or (a == 0 and e == m):
                n[w] += 1; linie = [punkt(s["pts"], q / 4)[0] for q in range(a, e + 1)]; teile = max(1, math.ceil((e - a) / 4 / 14)); st = []
                for t in range(teile):
                    c = linie[(len(linie) - 1) * t // teile:(len(linie) - 1) * (t + 1) // teile + 1]
                    st.append([math.floor(min(p[0] for p in c) - HALB), math.floor(min(p[1] for p in c) - HALB), math.floor(max(p[0] for p in c) + HALB), math.floor(max(p[1] for p in c) + HALB)])
                out.append(dict(kennung=f"gang-{w}-{n[w]}", name=f"Gang {s['von']} – {s['bis']}", welt=w, linie=linie, laenge_m=round((e - a) / 4 * K.FELD_M, 1), stuecke=st))
            a = j
    return out


@functools.lru_cache(None)
def brandabschnitte():
    """Felder zwischen den Toren: Flut über das Raster, an den Toren geschnitten. -> ({feld: Nummer}, [{nr, felder, tore}])"""
    schnitt = {}
    for t in TORE:
        x, y = t["at"]; d = t["dir"]
        for b in range(int(y) - 5, int(y) + 6):
            for a in range(int(x) - 5, int(x) + 6):
                u, v = a + 0.5 - x, b + 0.5 - y
                if abs(u * d[0] + v * d[1]) <= 0.75 and abs(u * -d[1] + v * d[0]) <= 3.6 and R[b][a] != "#": schnitt[(a, b)] = t["id"]
    nr = {}; liste = []; sx, sy = G["startfeld"]
    alle = sorted(((x, y) for y in range(H) for x in range(W) if R[y][x] != "#"), key=lambda p: math.hypot(p[0] - sx, p[1] - sy))
    for p in alle:
        if p in nr or p in schnitt: continue
        i = len(liste) + 1; nr[p] = i; q = deque([p]); f = [p]; tore = set()
        while q:
            x, y = q.popleft()
            for dx, dy in DICHT:
                c = (x + dx, y + dy)
                if c in schnitt: tore.add(schnitt[c]); continue
                if c not in nr and R[c[1]][c[0]] != "#": nr[c] = i; q.append(c); f.append(c)
        liste.append(dict(nr=i, felder=f, tore=sorted(tore)))
    for c in schnitt:
        nr[c] = next((nr[(c[0] + a * k, c[1] + b * k)] for k in (1, 2, 3) for a, b in DICHT if (c[0] + a * k, c[1] + b * k) in nr and (c[0] + a * k, c[1] + b * k) not in schnitt), 1)
    return nr, liste


if __name__ == "__main__":
    print("Räume", {k: r["rect"] for k, r in RAEUME.items()})
    print("Kreuzungen", [(k["name"], k["at"], k["grad"]) for k in KNOTEN.values()])
    print("Stränge", len(STRAENGE), round(sum(s["laenge"] for s in STRAENGE) * K.FELD_M, 1), "m, Tore", len(TORE), [(t["id"], t["at"], t["welt"]) for t in TORE])
    print("Abschnitte", len(abschnitte()), "Stücke", sum(len(a["stuecke"]) for a in abschnitte())); print("Brandabschnitte", [(b["nr"], len(b["felder"]), b["tore"]) for b in brandabschnitte()[1]])
    for t in TUEREN: print(t["zeichen"], t["kennung"], t["feld"], "oben", t["oben"], "Kulissentür", t["park"], "davor", t["davor"], f"{t['abstand'] * K.FELD_M:.1f} m")
    print([(l["kennung"], l["name"], l["farbe"], len(l["linien"])) for l in leitungen()])
