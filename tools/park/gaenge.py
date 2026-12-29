"""Servicegänge unter dem Park: Zusatzkarte „park-gaenge“, deckungsgleich unter der Karte „park“ (560 x 560 Felder, Versatz 0/0).

    python tools/park/gaenge.py                     alles: Bilder backen, Karte, Orte, data/leitungen.json, Tabellen in docs/park/gaenge.md
    python tools/park/gaenge.py daten               ohne Bilder (die gebackenen bleiben): für Stellen, Orte, Türziele
    python tools/park/gaenge.py bild <png> [x y w h [zoom]]    Prüfbild eines Ausschnitts in Feldern der Karte (ohne Angabe: Übersicht)

Danach immer auch: python tools/park/spiel.py (die 27 Kulissentüren auf „park“ kommen von dort, aus gaenge_plan.TUEREN).
Türen: Jede der 27 Treppen und Lifte führt auf genau ein Feld (Türziel „<karte>:<x>,<y>“, js/ibiza/figuren.js tuerZiel): Steht sie in einem Gebäude mit Innenraum, auf ihr Feld
in diesem Raum (anschluss.treppen), sonst an ihre Kulissentür auf „park“ (legend[…].feld, für alle 27). Dazu 17 getarnte Türen zu den Unterkünften (anschluss.verstecke)."""
import json, math, pathlib, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
HIER = pathlib.Path(__file__).resolve().parent
for p in (HIER, HIER.parent / "ibiza"): sys.path.insert(0, str(p))
import zusatz, karte as K, gaenge_plan as P, gaenge_bild as BI, gaenge_raeume as GR, anschluss as A
from gaenge_bild import T, OX, OY, B, H

zusatz.park()             # eigene Verzeichnisse der Park-Welt (docs/park/karten-umzug.md)
ABLAGE = zusatz.ABLAGE
KID = P.KID
NAME = "Servicegänge"


def aufbau(pruefbild=False):
    u = BI.Unten(); lage = GR.einrichten(u); weg = GR.abgeschnitten(u)
    if weg: u.fehler.append(f"abgeschnittene Felder: {weg}")
    if u.fehler: print("\n".join(u.fehler)); assert pruefbild, "Einrichtung nicht in Ordnung"
    return u, lage


# ---------- Bild ----------
def male(u, nur=None):
    """Ebenen des Ausschnitts: (base RGB, top RGBA). nur = (x0, y0, x1, y1) in Pixeln des Ausschnitts: Böden und Licht nur dort (Prüfbild)"""
    base = Image.new("RGBA", (B, H), (0, 0, 0, 255)); S = 1024; fenster = [(x, y) for y in range(0, H, S) for x in range(0, B, S) if not nur or (x < nur[2] and x + S > nur[0] and y < nur[3] and y + S > nur[1])]
    with ThreadPoolExecutor(4) as pool:                # numpy rechnet ohne GIL: vier Fenster gleichzeitig
        for (x, y), f in zip(fenster, pool.map(lambda q: BI.boden(u, q[0] + OX * T, q[1] + OY * T, min(S, B - q[0]), min(S, H - q[1])), fenster)): base.paste(Image.fromarray(f), (x, y))
    u.im = base; d = ImageDraw.Draw(base)
    for fn, a, b, w, kw in u.wandtafeln: fn(u, d, base, a, b, w, BI.FACE, **kw)
    for _, _, fn in sorted(u.items, key=lambda e: e[:2]): fn(d, base)
    for x, y in fenster: BI.licht(u, base, x, y, min(S, B - x), min(S, H - y))
    top = Image.new("RGBA", (B, H), (0, 0, 0, 0)); dt = ImageDraw.Draw(top)
    for fn in u.tops: fn(dt, top)
    return base, top


def backen(u):
    base, top = male(u); G = K.W * T
    def fenster(x0, y0, w, h):
        a, b = x0 - OX * T, y0 - OY * T; Y, X = np.mgrid[y0:y0 + h, x0:x0 + w]; aus = Image.fromarray(BI.grund(X, Y, x0, y0, w, h)); oben = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        q = (max(0, a), max(0, b), min(B, a + w), min(H, b + h))
        if q[2] > q[0] and q[3] > q[1]: aus.paste(base.crop(q).convert("RGB"), (q[0] - a, q[1] - b)); oben.paste(top.crop(q), (q[0] - a, q[1] - b))
        return aus, oben
    echt = Image.Image.save                           # WebP-Stufe 4 statt 6: gemessen 0,08 statt 6,1 s je Bildstück bei gleicher Größe (19,6 gegen 19,8 kB); zusatz.py gehört dem Rahmen
    Image.Image.save = lambda im, ziel, *a, **k: echt(im, ziel, *a, **{**k, "method": 4})
    try: return zusatz.backe(KID, fenster, groesse=(G, G))
    finally: Image.Image.save = echt


# ---------- Daten ----------
def orte(u, lage):
    """Ortsverzeichnis: Karte, 20 Räume, 23 Zugänge, 4 Lifte, Kreuzungen, Gangabschnitte mit Stücken, Brandabschnitte, Leitungstrassen"""
    out = {KID: dict(name=NAME, rect=[0, 0, K.W - 1, K.H - 1], kind="servicegaenge", tags=["park", "unten", "backstage"], spots={})}; o = lambda k: f"{KID}.{k}"
    geh = lambda x, y: 0 <= x < K.W and 0 <= y < K.H and (u.g[y][x] in ".P" or u.g[y][x] in P.TUERZEICHEN); verworfen = []
    def gut(art, p):                                  # jede Stelle liegt an einem begehbaren Feld, höchstens ein Feld daneben (Prüfung des Rahmens)
        x, y = (p[5], p[6]) if art == "bildschirm" else p[:2]
        return any(geh(int(x) + a, int(y) + b) for a in (-1, 0, 1) for b in (-1, 0, 1))
    def ziehe(p):                                     # Mitte eines großen Möbels ans nächste begehbare Feld (höchstens drei Felder), wie orte.py
        c = [(math.hypot(a + 0.5 - p[0], b + 0.5 - p[1]), a + 0.5, b + 0.5) for b in range(int(p[1]) - 3, int(p[1]) + 4) for a in range(int(p[0]) - 3, int(p[0]) + 4) if geh(a, b)]
        return [*min(c)[1:], *p[2:]] if c else p
    def stellen(k):
        S = {}
        for art, l in u.stellen.get(k, {}).items():
            for p in l:
                if art in ("geraet", "personal", "regal") and not gut(art, p): p = ziehe(p)
                if gut(art, p): S.setdefault("theke" if art == "tresen" else art, []).append(p[:2] if art == "tresen" else p)
                elif not k.startswith("gang@"): verworfen.append((k, art, p))      # was hinten in einer Haltebucht steht, erreicht niemand: nur Bild
        return S
    for k, r in P.RAEUME.items(): out[o(k)] = dict(name=r["name"], rect=r["rect"], kind=r["kind"], tags=["park", "unten", r["welt"], *r["tags"]], teil=KID, spots=stellen(k))
    for t in P.TUEREN:
        x, y = t["feld"]; lift = t["art"] == "L"; m = 2 if lift else 1
        out[o(t["kennung"])] = dict(name=t["name"] if lift else f"Zugang {t['name']}", rect=[x - m, y - m, x + m, y + m], kind="fahrzeuglift" if lift else "zugang", tags=["park", "unten", t["welt"], "aufzug", *(["kart"] if lift else ["treppe"])], teil=KID, spots=stellen(t["kennung"]))
    for p, k in P.KNOTEN.items():
        if k["name"].startswith("Kreuzung"): x, y = int(p[0]), int(p[1]); out[o(K.kennung(k["name"]))] = dict(name=k["name"], rect=[x - 1, y - 1, x + 1, y + 1], kind="kreuzung", tags=["park", "unten", k["welt"]], teil=KID, spots=dict(treff=[[x + 0.5, y + 0.5]]))
    A = P.abschnitte(); lose = {}
    for k in u.stellen:                               # Buchten und Spiegel gehören dem nächsten Gangabschnitt
        if k and k.startswith("gang@"):
            x, y = (float(v) for v in k[5:].split(",")); a = min(A, key=lambda a: min(math.dist((x, y), q) for q in a["linie"]))
            for art, l in stellen(k).items(): lose.setdefault(a["kennung"], {}).setdefault(art, []).extend(l)
    for a in A:
        S = lose.get(a["kennung"], {}); m = a["linie"][len(a["linie"]) // 2]; S["treff"] = [[round(m[0], 2), round(m[1], 2)]]; l = a["linie"]
        S["tor"] = [[*t["at"], t["id"]] for t in P.TORE if min(math.dist(t["at"], q) for q in l) < 0.2]; q = [r for r in a["stuecke"]]
        rect = [min(r[0] for r in q), min(r[1] for r in q), max(r[2] for r in q), max(r[3] for r in q)]
        out[o(a["kennung"])] = dict(name=a["name"], rect=rect, kind="gang", tags=["park", "unten", a["welt"], "gang"], teil=KID, spots={k: v for k, v in S.items() if v})
        for i, r in enumerate(a["stuecke"], 1): out[o(f"{a['kennung']}-{i}")] = dict(name=a["name"], rect=r, kind="gangstueck", tags=["park", "unten", a["welt"], "gang"], teil=o(a["kennung"]), spots={})
    nr, BA = P.brandabschnitte(); tor = {t["id"]: t["at"] for t in P.TORE}
    for b in BA:
        xs, ys = [p[0] for p in b["felder"]], [p[1] for p in b["felder"]]
        out[o(f"brandabschnitt-{b['nr']:02d}")] = dict(name=f"Brandabschnitt {b['nr']}", rect=[min(xs), min(ys), max(xs), max(ys)], kind="brandabschnitt", tags=["park", "unten", "rettung"], teil=KID, spots=dict(tor=[[*tor[t], t] for t in b["tore"]]))
    for l in P.leitungen():
        pts = [p for z in l["linien"] for p in z]; pts = [p for i, p in enumerate(pts) if p not in pts[:i]]; q = [min(((a, b) for b in range(int(p[1]) - 2, int(p[1]) + 3) for a in range(int(p[0]) - 2, int(p[0]) + 3) if geh(a, b)), key=lambda c: math.hypot(c[0] + 0.5 - p[0], c[1] + 0.5 - p[1])) for p in pts]
        out[o(f"leitung-{l['kennung']}")] = dict(name=l["name"], rect=[int(min(p[0] for p in pts)), int(min(p[1] for p in pts)), int(max(p[0] for p in pts)), int(max(p[1] for p in pts))], kind="leitung", tags=["park", "unten", "netz"], teil=KID, spots=dict(trasse=[[a + 0.5, b + 0.5] for a, b in q]))
    assert not verworfen, f"Stellen ohne begehbares Feld: {verworfen}"
    return out


def rle(zeile):
    out = []; i = 0
    while i < len(zeile):
        j = i
        while j < len(zeile) and zeile[j] == zeile[i]: j += 1
        out.append(f"{zeile[i]}{j - i}"); i = j
    return "".join(out)


def netze(u):
    """Leitungsnetze, Gangnetz und Tore als Linien in Feldern: tools/park/data/leitungen.json (und dieselben Angaben im Missionsobjekt: netz). Für Plan-Ebenen und Röntgenblick"""
    r2 = lambda l: [[round(float(x), 2), round(float(y), 2)] for x, y in l]; TR = BI.trassen(u)
    N = dict(lies_mich=["Netze unter dem Park in Feldern (1 Feld = 1,28 m), deckungsgleich mit „park“ und „park-gaenge“. Geschrieben von tools/park/gaenge.py, nicht von Hand.",
                        "leitungen[].linien = Verlauf nach dem Auftrag (Gangmitte); trasse = dieselben Linien, wie sie im Bild unter der Decke hängen (versetzt, damit sich nichts deckt)."],
             feld_m=K.FELD_M, leitungen=[dict(kennung=l["kennung"], name=l["name"], text=l["text"], farbe=l["farbe"], laenge_m=round(sum(math.dist(a, b) for z in l["linien"] for a, b in zip(z, z[1:])) * K.FELD_M, 1), linien=[r2(z) for z in l["linien"]], trasse=[r2(z) for z in TR[l["kennung"]]]) for l in P.leitungen()],
             gaenge=[dict(welt=a["welt"], farbe="#%02x%02x%02x" % P.FARBE[a["welt"]], name=a["name"], linie=r2(l)) for a in P.abschnitte() for l in [[a["linie"][0], *[q for q in a["linie"][1:-1] if any(math.dist(q, k) < 0.13 for k in P.KNOTENPUNKTE)], a["linie"][-1]]]],
             tore=[dict(id=t["id"], at=t["at"], dir=[round(v, 3) for v in t["dir"]]) for t in P.TORE])
    (HIER / "data/leitungen.json").write_text(json.dumps(N, ensure_ascii=False, separators=(",", ":")).replace('},{"', '},\n{"').replace('],"', '],\n"') + "\n", encoding="utf-8", newline="\n")
    return N


def schreibe(bilder=True):
    u, lage = aufbau()
    if bilder: bake = backen(u)
    else:
        alt = (K.ROOT / f"{ABLAGE['karten']}/{KID}.gen.js").read_text(encoding="utf-8"); bake = json.loads(alt[alt.index("export default ") + 15:alt.rindex(";")])["bake"]
    legend = {t["zeichen"]: {**zusatz._tuer(t["name"] if t["art"] == "L" else f"Hinauf: {t['name']}", "%s:%d,%d" % A.treppen().get(t["kennung"], ("park", *t["park"])), False), "feld": t["park"], **({"hub": GR.HUBZEIT} if t["art"] == "L" else {})} for t in P.TUEREN}
    rows = [list(z) for z in u.g]
    for i, (x, y, D) in enumerate(A.verstecke(KID)):
        assert rows[y][x] == ".", f"{D['name']}: Feld {x}/{y} ist {rows[y][x]!r}"
        rows[y][x] = c = chr(ord(P.TUERZEICHEN[-1]) + 1 + i); legend[c] = D
    O = orte(u, lage); N = netze(u); nr, BA = P.brandabschnitte(); zeichen = [chr(65 + i) for i in range(len(BA))]
    plan = [[f"{KID}.{k}", r["kurz"], "haus"] for k, r in P.RAEUME.items()] + [[f"{KID}.{t['kennung']}", O[f"{KID}.{t['kennung']}"]["name"], "weg"] for t in P.TUEREN]
    m = zusatz.mission(KID, NAME, rows, legend=legend, bake=bake, gate=u.tor, theme="ibizain", labels=[[(r["rect"][0] + r["rect"][2] + 1) / 2, r["rect"][3] + 1.7, r["kurz"]] for r in P.RAEUME.values()],      # Schriftzug im Erdreich unter dem Raum, nicht über den Möbeln
                       welt=dict(massstab=K.FELD_M, name=NAME, plan=plan),
                       netz=dict(leitungen=[{k: l[k] for k in ("kennung", "name", "farbe", "linien")} for l in N["leitungen"]], gaenge=N["gaenge"], tore=N["tore"]),
                       # Brandabschnitt je Feld, zeilenweise lauflängenkodiert wie zonen der Karte „park“: Buchstabe + Anzahl, - = Erdreich
                       brandabschnitte={"zeichen": {c: b["nr"] for c, b in zip(zeichen, BA)}, "rle": [rle("".join(zeichen[nr[(x, y)] - 1] if (x, y) in nr else "-" for x in range(K.W))) for y in range(K.H)]})
    zusatz.schreibe(KID, m, O); return u, lage, O


# ---------- Übergabe: Tabellen in docs/park/gaenge.md ----------
DOKU = K.ROOT / "docs/park/gaenge.md"
MARKE = ("<!-- tabellen:anfang (schreibt tools/park/gaenge.py, nicht von Hand ändern) -->", "<!-- tabellen:ende -->")


def doku(u, lage, O):
    if not DOKU.exists(): return
    s = lambda k: ", ".join(f"{a} {len(l)}" for a, l in O[f"{KID}.{k}"]["spots"].items()) or "–"; q = lambda r: f"{r[0]}/{r[1]} bis {r[2]}/{r[3]}"; z = []
    H_ = lambda r: sum(u.g[y][x] in "HW" for y in range(r[1], r[3] + 1) for x in range(r[0], r[2] + 1))
    z += ["### Räume (20)", "", "| Kennung | Name | Art | Rechteck | feste Felder (Möbel) | Stellen |", "|---|---|---|---|---|---|"] + [f"| `{KID}.{k}` | {r['name']} | {r['kind']} | {q(r['rect'])} | {H_(r['rect'])} | {s(k)} |" for k, r in P.RAEUME.items()]
    z += ["", "### Zugänge (23) und Fahrzeuglifte (4)", "", "| Zeichen | Kennung | Name | Welt | Feld unten | Kulissentür auf `park` | Feld davor | Abstand der Kulissentür vom Feld genau darüber | Weg ab Zentrale (JSON) |", "|---|---|---|---|---|---|---|---|---|"]
    z += [f"| {t['zeichen']} | `{KID}.{t['kennung']}` | {t['name']} | {t['welt']} | {t['feld'][0]}/{t['feld'][1]} | {t['park'][0]}/{t['park'][1]} | {t['davor'][0]}/{t['davor'][1]} | {t['abstand'] * K.FELD_M:.1f} m | {t['weg_m']} m |" for t in P.TUEREN]
    z += ["", "### Tore der Brandabschnitte", "", "| Tor | Feld | zwischen | Abschnitte |", "|---|---|---|---|"]; BA = P.brandabschnitte()[1]
    z += [f"| `{t['id']}` | {t['at'][0]}/{t['at'][1]} | {' und '.join(dict.fromkeys(t['welt']))} | {', '.join(str(b['nr']) for b in BA if t['id'] in b['tore'])} |" for t in P.TORE]
    z += ["", "### Brandabschnitte", "", "| Nr. | Felder | Tore | Zugänge und Lifte darin |", "|---|---|---|---|"]
    z += [f"| {b['nr']} | {len(b['felder'])} | {', '.join(b['tore'])} | {', '.join(t['name'] for t in P.TUEREN if tuple(t['feld']) in set(b['felder'])) or '**keiner**, Flucht durch die Tore'} |" for b in BA]
    z += ["", "### Gangabschnitte", "", "| Kennung | Name | Welt | Länge | Stücke |", "|---|---|---|---|---|"] + [f"| `{KID}.{a['kennung']}` | {a['name']} | {a['welt']} | {a['laenge_m']} m | {len(a['stuecke'])} |" for a in P.abschnitte()]
    t = DOKU.read_text(encoding="utf-8"); a, b = t.index(MARKE[0]) + len(MARKE[0]), t.index(MARKE[1]); DOKU.write_text(t[:a] + "\n\n" + "\n".join(z) + "\n\n" + t[b:], encoding="utf-8", newline="\n")


if __name__ == "__main__":
    a = sys.argv[1:]; t0 = time.time()
    if a[:1] == ["bild"]:
        u, _ = aufbau(True); zoom = float(a[6]) if len(a) > 6 else 1.0
        if len(a) >= 6: x, y, w, h = (float(v) for v in a[2:6]); q = [int(v) for v in ((x - OX) * T, (y - OY) * T, (x + w - OX) * T, (y + h - OY) * T)]
        else: q = [0, 0, B, H]; zoom = 0.2
        base, top = male(u, q); im = Image.alpha_composite(base.crop(q), top.crop(q)).convert("RGB")
        if zoom != 1: im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.LANCZOS if zoom < 1 else Image.NEAREST)
        im.save(a[1]); print(a[1], im.size, f"{time.time() - t0:.0f} s")
    else:
        u, lage, O = schreibe(bilder=a[:1] != ["daten"])
        doku(u, lage, O)
        print(f"{time.time() - t0:.0f} s; Treppen in Räumen: {len(A.treppen())} von {len(P.TUEREN)}, getarnte Türen: {len(A.verstecke(KID))}")
