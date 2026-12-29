"""Hafenhotel (Imaginelane, Hafenstadt): Geometrie und Raumaufteilung aller Geschosse, noch ohne Bilder.

Quelle der Lage ist tools/park/data/imaginelane-karte.json: aussen.orte.hafenhotel (rechteck, umriss_meter), aussen.gebaeude_eingang.hafenhotel
und die Treppe „Hafenhotel“ aus innen.servicegaenge.tueren. Die Datei enthält keine Raumpläne: Alles innerhalb des Umrisses ist ERFUNDEN
(docs/park/innen-hafenhotel.md). Feld (i, j) jeder Karte ist das Außenfeld (x0 + i, y0 + j), ein Feld = 1,28 m.

Das Haus ist ein 222 m langes, schräg stehendes und geknicktes Band von rund 17 m Tiefe. Schräge Wände gibt es auf einem Feldraster nicht:
Der Umriss wird gerastert, die Wandstärke geht nach innen, und jede Wand, die dem Band folgt, ist eine Treppenlinie. Zimmer hängen darum an
der Außenwand (jede Feldreihe gleich tief), der Flur läuft dazwischen mit.

  Nordflügel   (Spalten 54 bis 92): Flur von West nach Ost, Zimmer nach Norden (Hofseite) und Süden (Hansaplatz)
  Knick        (Spalten 36 bis 53, Zeilen 22 bis 46): Treppenhalle mit Aufzügen und Haupttreppe, Etagenservice mit Lastenaufzug
  Mittelflügel (Zeilen 47 bis 89): Flur von Nord nach Süd, Zimmer nach Osten (Kanal) und Westen (Hofseite)
  Taille       (Zeilen 87 bis 120): das Band ist dort nur 4 bis 8 Felder tief
  Südflügel    (Zeilen 121 bis 147): Zimmer und Suiten zum Hafenbecken

Erdgeschoss: An der Hofseite läuft hinter Kulissentüren der Personalgang von der Treppenhalle bis in die Küche der Hotelbar (Gepäckraum und
Kontor gehören dazu), an der Kanalseite der Wandelgang der Gäste von der Lobby zur Bar. Die Terrasse liegt am Hafenende unter den Suiten.

Selbstprüfung: python tools/park/innen_hafenhotel_plan.py   (druckt jedes Geschoss als Zeichenraster und zählt die Zimmer)"""
import collections, json, math, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
KARTE = ROOT / "tools/park/data/imaginelane-karte.json"
KENNUNG = "hafenhotel"
FELD = 1.28                      # Meter je Feld
FELD_M2 = FELD * FELD            # 1,64 m²
SOLL = {"standard": 24, "familie": 34, "suite": 55}          # m² laut Detailbuch F1
ANZAHL = {"standard": 105, "familie": 30, "suite": 15}       # Auftrag Kapitel 8
GESCHOSSE = ("", "-og1", "-og2", "-og3", "-og4", "-og5")     # 19 m Höhe: Erdgeschoss 4 m, fünf Obergeschosse je 3 m (erfunden)


def kennung(stock):
    return f"park-{KENNUNG}{GESCHOSSE[stock]}"


def stockname(stock):
    return "Erdgeschoss" if stock == 0 else f"{stock}. Stock"


class Geo:
    """Umriss der JSON als Feldraster: M = im Umriss, C = darf Boden werden (alle vier Nachbarn im Umriss: die Außenwand ist ein Feld stark)."""
    def __init__(s):
        d = json.loads(KARTE.read_text(encoding="utf-8"))
        A = d["aussen"]; o = A["orte"][KENNUNG]
        s.x0, s.y0, x1, y1 = o["rechteck"]
        s.W, s.H = x1 - s.x0 + 1, y1 - s.y0 + 1
        s.umriss, s.hoehe, s.flaeche = o["umriss_meter"], o["hoehe_m"], o["flaeche_m2"]
        s.raster = A["raster"]
        s.tuer_aussen = list(A["gebaeude_eingang"][KENNUNG])
        s.tuer = (s.tuer_aussen[0] - s.x0, s.tuer_aussen[1] - s.y0)
        s.M = [[s._drin((s.x0 + i + 0.5) * FELD, (s.y0 + j + 0.5) * FELD) for i in range(s.W)] for j in range(s.H)]
        m = lambda x, y: 0 <= x < s.W and 0 <= y < s.H and s.M[y][x]
        s.C = [[m(x, y) and m(x - 1, y) and m(x + 1, y) and m(x, y - 1) and m(x, y + 1) for x in range(s.W)] for y in range(s.H)]
        s.gang = []              # Treppen der Servicegänge, deren Außenfeld im Umriss liegt: (x, y, Name) in Feldern der Karte
        for t in d["innen"]["servicegaenge"]["tueren"]:
            if not t["fuehrt_nach"].startswith("out:"): continue
            ax, ay = (int(v) for v in t["fuehrt_nach"][4:].split(","))
            if m(ax - s.x0, ay - s.y0): s.gang.append((ax - s.x0, ay - s.y0, t["name"]))

    def _drin(s, px, py):
        c = False; P = s.umriss
        for i in range(len(P)):
            (ax, ay), (bx, by) = P[i], P[(i + 1) % len(P)]
            if (ay > py) != (by > py) and px < (bx - ax) * (py - ay) / (by - ay) + ax: c = not c
        return c


GEO = None
def geo():
    global GEO
    if GEO is None: GEO = Geo()
    return GEO


class Streifen:
    """Ein Stück des Bandes, in dem Zimmer an beiden Außenwänden hängen. a = Feld entlang des Flurs, t = Feld quer dazu.
    quer=False: a ist die Zeile, t die Spalte (Mittel- und Südflügel); quer=True: a ist die Spalte, t die Zeile (Nordflügel).
    lo[a] und hi[a] sind das erste und letzte Bodenfeld quer; benachbarte Reihen weichen höchstens ein Feld voneinander ab
    (so schließen Treppenwände dicht), was dafür außen übersteht, bleibt Mauer."""
    def __init__(s, bau, quer, a0, a1, grenze=None):
        s.bau, s.quer, s.a0, s.a1 = bau, quer, a0, a1
        C = bau.C; n = bau.H if quer else bau.W
        s.lo, s.hi = {}, {}
        for a in range(a0, a1 + 1):
            best = None; t = 0
            while t < n:
                if s._c(a, t) and (grenze is None or grenze(a, t)):
                    u = t
                    while u + 1 < n and s._c(a, u + 1) and (grenze is None or grenze(a, u + 1)): u += 1
                    if best is None or u - t > best[1] - best[0]: best = (t, u)
                    t = u + 1
                else: t += 1
            if best: s.lo[a], s.hi[a] = best
        s.reihen = sorted(s.lo)
        for _ in range(8):                      # glätten: Sprünge über ein Feld nach innen abtragen
            for a in s.reihen:
                for b in (a - 1, a + 1):
                    if b in s.lo:
                        s.lo[a] = max(s.lo[a], s.lo[b] - 1); s.hi[a] = min(s.hi[a], s.hi[b] + 1)

    def _c(s, a, t):
        x, y = s.xy(a, t)
        return 0 <= x < s.bau.W and 0 <= y < s.bau.H and s.bau.C[y][x]

    def xy(s, a, t):
        return (a, t) if s.quer else (t, a)

    def tiefe(s, a):
        return s.hi[a] - s.lo[a] + 1


class Bau:
    """Feldraster eines Geschosses: ' ' außerhalb, '#' Wand, sonst Bodenzeichen (BODEN in innen_hafenhotel.py) oder Türzeichen."""
    def __init__(s, stock):
        G = geo()
        s.stock, s.W, s.H, s.M, s.C = stock, G.W, G.H, G.M, G.C
        s.g = [["#" if G.M[y][x] else " " for x in range(s.W)] for y in range(s.H)]
        s.zimmer = []                 # dict(nr, art, zellen, tuer, eingang, seite, fluegel)
        s.raeume = collections.OrderedDict()   # Kennung -> dict(name, zellen, …) für alles, was kein Gästezimmer ist
        s.flur = set()                # Flurfelder (für Läufer, Laternen, Möbel)
        s.tueren = collections.OrderedDict()   # Zeichen -> dict(x, y, enter, name)

    def boden(s, x, y, ch="."):
        assert s.C[y][x], f"Feld {x},{y} liegt in der Außenwand oder außerhalb des Umrisses"
        s.g[y][x] = ch

    def feld(s, x, y):
        return s.g[y][x] if 0 <= x < s.W and 0 <= y < s.H else " "

    def frei(s, x, y):
        return s.feld(x, y) not in " #" and (x, y) not in {(t["x"], t["y"]) for t in s.tueren.values()}

    def flaeche(s, x0, y0, x1, y1, ch=".", nur=None):
        """Alle erlaubten Felder des Rechtecks zu Boden machen -> Menge der Felder"""
        out = set()
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if 0 <= x < s.W and 0 <= y < s.H and s.C[y][x] and (nur is None or nur(x, y)): s.g[y][x] = ch; out.add((x, y))
        return out

    def mauer(s, x0, y0, x1, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if s.M[y][x]: s.g[y][x] = "#"

    def tuer(s, ch, x, y, enter, name, **mehr):
        assert ch not in s.tueren and s.M[y][x], f"Tür {ch} bei {x},{y}"
        s.g[y][x] = "#"; s.tueren[ch] = dict(x=x, y=y, enter=enter, name=name, **mehr)

    def text(s):
        rows = [r[:] for r in s.g]
        for ch, t in s.tueren.items(): rows[t["y"]][t["x"]] = ch
        return ["".join(r) for r in rows]


def belege(st, seite, folge, a_von, a_bis, tief_hi=5, tief_lo_max=5, flur=2, fluegel="", rueckwaerts=False):
    """Eine Seite eines Streifens mit Räumen belegen, von a_von nach a_bis (rueckwaerts: von a_bis nach a_von). folge: Liste aus
    (art, reihen) oder (art, reihen, name); art 'standard' | 'familie' | 'suite' = Gästezimmer (reihen = None: so viele Reihen, wie die
    Sollfläche bei dieser Tiefe braucht), 'wand' = Mauerblock, 'frei' = gehört zum Flur, alles andere ein benannter Raum.
    Vor und nach jedem Raum steht eine Reihe Wand (zwei Räume teilen sie). seite 'hi': Tiefe tief_hi; 'lo': was die Banddicke hergibt.
    -> (Räume als dict(art, zellen, tuer, eingang, a0, a1, tief, seite, fluegel, name), belegt {a: None | (was, tiefe)} für flur())"""
    bau = st.bau; out = []; belegt = {}
    d = -1 if rueckwaerts else 1
    a = a_bis if rueckwaerts else a_von
    drin = lambda q: a_von <= q <= a_bis and q in st.lo
    platz = lambda q: tief_hi if seite == "hi" else min(tief_lo_max, st.tiefe(q) - tief_hi - 2 - flur)
    for eintrag in folge:
        art, reihen = eintrag[0], eintrag[1]
        if art in ("wand", "frei"):
            for _ in range(reihen):
                if drin(a): belegt[a] = None if art == "frei" else ("wand", max(0, min(platz(a), eintrag[2] if len(eintrag) > 2 else 99)))
                a += d
            continue
        if reihen is None:
            ziel = SOLL[art] / FELD_M2; reihen = 0
            for n in range(2, 14):
                rs = [a + d * (i + 1) for i in range(n)]
                if not all(drin(q) for q in rs): break
                t = min(platz(q) for q in rs)
                if t >= 3 and n * t >= ziel * 0.93: reihen = n; break
            if not reihen: raise SystemExit(f"{fluegel} {seite}: {art} passt bei Reihe {a} nicht")
        rs = [a + d * (i + 1) for i in range(reihen)]
        assert all(drin(q) for q in rs), f"{fluegel} {seite}: {art} bei Reihe {a} ragt über das Ende"
        t = min(platz(q) for q in rs)
        assert t >= 2, f"{fluegel} {seite}: {art} bei Reihe {a}: Band zu dünn"
        if drin(a) and belegt.get(a, ("wand", 0)) is not None: belegt[a] = ("wand", max(belegt.get(a, ("wand", 0))[1], min(t, platz(a))))
        zellen = set()
        for q in rs:
            belegt[q] = ("raum", t)
            for k in range(t):
                x, y = st.xy(q, st.hi[q] - k if seite == "hi" else st.lo[q] + k); bau.boden(x, y); zellen.add((x, y))
        a = rs[-1] + d
        if drin(a): belegt[a] = ("wand", min(t, max(0, platz(a))))
        am = sorted(rs)[len(rs) // 2]
        tw = st.hi[am] - t if seite == "hi" else st.lo[am] + t
        wahl = []                                    # alle möglichen Türen: (Türfeld, Feld im Raum, Feld im Flur); die Einrichtung nimmt die beste
        for q in sorted(rs):
            k = st.hi[q] - t if seite == "hi" else st.lo[q] + t; v = 1 if seite == "hi" else -1
            wahl.append((st.xy(q, k), st.xy(q, k + v), st.xy(q, k - v)))
        out.append(dict(tueren=wahl, art=art, zellen=zellen, tuer=st.xy(am, tw), eingang=st.xy(am, tw + (1 if seite == "hi" else -1)), a0=min(rs), a1=max(rs), tief=t,
                        seite=seite, fluegel=fluegel, quer=st.quer, name=eintrag[2] if len(eintrag) > 2 else None))
    return out, belegt


def flur(st, a_von, a_bis, hi, lo, tief_hi=5):
    """Flur zwischen den beiden Seiten: alle Felder zwischen den Trennwänden. hi/lo = belegt-Tabellen aus belege()."""
    bau = st.bau; out = set()
    for a in range(a_von, a_bis + 1):
        if a not in st.lo: continue
        bh, bl = hi.get(a, ("wand", tief_hi)), lo.get(a, None)
        t1 = st.hi[a] - (bh[1] + 1 if bh else 0)
        t0 = st.lo[a] + (bl[1] + 1 if bl else 0)
        for t in range(t0, t1 + 1):
            x, y = st.xy(a, t); bau.boden(x, y, ","); out.add((x, y))
    bau.flur |= out
    return out


def zusammenhang(rows, start):
    seen = {start}; todo = [start]
    while todo:
        x, y = todo.pop()
        for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if (a, b) not in seen and 0 <= b < len(rows) and 0 <= a < len(rows[b]) and rows[b][a] not in " #H":
                seen.add((a, b)); todo.append((a, b))
    return seen


# ---------- feste Stellen aller Geschosse (Schächte und Treppen stehen übereinander) ----------
AUFZUG = [(45, 26), (46, 26), (47, 26), (48, 26), (49, 26)]      # fünf Türen der Gästeaufzüge, eine je anderes Geschoss
TREPPE_AUF, TREPPE_AB = (42, 38), (44, 38)                       # Haupttreppe: hinauf und hinunter, in der Südwand der Treppenhalle; hinunter ist zugleich der Ausgang x der Obergeschosse
KULISSE = (47, 32)                                               # Tür zwischen Treppenhalle und Etagenservice (im Erdgeschoss: Kulissentür)
LASTENAUFZUG = [(51, 30), (52, 30)]                              # Türen des Lastenaufzugs im Etagenservice (Wandschmuck, keine Kartentür)
KULISSE_WEST = (35, 41)                                          # Kulissentür gegenüber: Hier geht der Personalgang des Erdgeschosses weiter
FLUCHT_NORD, FLUCHT_SUED, FLUCHT_HAFEN = (94, 13), (7, 102), (9, 148)      # alle in Außenwänden
FLUCHT_HOF = (12, 77)                                            # Außentreppe zum Hof: verkürzt in den Obergeschossen den Rettungsweg aus der Flurmitte
FLUCHT_SUITE = (4, 126)                                          # im 5. Stock liegt am Hafenende die Eigentümersuite: Außentreppe am Flur vor ihrer Tür
PRIVATAUFZUG = (2, 145)                                          # Eigentümeraufzug: Erdgeschoss <-> 5. Stock
PRIVATEINGANG = (1, 144)                                         # Westwand der Privatdiele im Erdgeschoss
AUSGANG, AUSGANG2 = (36, 62), (36, 63)                           # zweiflügliger Haupteingang in der Ostwand der Lobby: die Stelle, die dem Türfeld der JSON (50, 68) am nächsten liegt
STEG = ((36, 63), (42, 63), (42, 68), (50, 68))                  # gemalter Weg von dort über den Kanal und durch die Häuserzeile bis zum Türfeld der JSON


def kern(bau):
    """Knick des Hauses: Treppenhalle mit Aufzügen und Haupttreppe, daneben der Etagenservice über der Treppe zum Servicegang."""
    halle = bau.flaeche(41, 27, 53, 28, "+") | bau.flaeche(50, 26, 53, 26, "+") | bau.flaeche(36, 29, 46, 37, "+") | bau.flaeche(35, 38, 41, 40, "+")
    service = bau.flaeche(48, 31, 53, 34, "_") | bau.flaeche(48, 30, 50, 30, "_")
    x, y = KULISSE; bau.g[y][x] = "k"                             # begehbares Feld in der Wand, gemalt als Tür
    bau.raeume["halle"] = dict(name="Treppenhalle", art="halle", zellen=halle, tags=["treppe", "aufzug"])
    bau.raeume["etagenservice"] = dict(name="Etagenservice", art="personal", zellen=service, tags=["verboten", "waescheschacht", "lastenaufzug"], tuer=KULISSE)
    bau.g[32][54] = "_"                                           # Tür vom Etagenservice ins Wäschelager bzw. in die Wäschekammer
    return halle, service


def treppenhaus_sued(bau):
    """Fluchttreppe in der Taille: zwei Felder breit an der Hofseite, der Gang läuft an der Kanalseite vorbei."""
    bau.mauer(8, 99, 10, 104)
    z = bau.flaeche(8, 100, 9, 103, "^")
    bau.g[102][10] = "^"; z.add((10, 102))                        # Durchgang vom Gang
    bau.raeume["treppe-sued"] = dict(name="Fluchttreppe Süd", art="treppe", zellen=z, tags=["rettungsweg"])


def raum(bau, key, r, art, name, tags=(), boden="."):
    for x, y in r["zellen"]: bau.g[y][x] = boden
    x, y = r["tuer"]; bau.g[y][x] = "t"
    bau.raeume[key] = dict(name=name, art=art, zellen=r["zellen"], tags=list(tags), tuer=r["tuer"], eingang=r["eingang"], quer=r["quer"], seite=r["seite"])


def randgang(bau, lo, a0, a1, dazu=()):
    """Personalgang an der Hofseite: in jeder Zeile das erste Bodenfeld (wo die Außenwand springt, zwei), dahinter eine Reihe Mauer. -> Felder"""
    z = {(x, a) for a in range(a0, a1 + 1) for x in range(lo[a], lo.get(a - 1, lo[a]) + 1)} | set(dazu)
    for x, y in z:
        for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if c not in z: bau.mauer(*c, *c)
    for x, y in z: bau.boden(x, y, "_")
    return z


def erdgeschoss():
    """Erdgeschoss: Personaltrakt im Nordflügel, Treppenhalle, Lobby als Kontor der Reederei im Mittelflügel, Wandelgang und Personalgang in der
    Taille, Hotelbar mit Küche, drei Séparées und Terrasse am Hafen im Südflügel."""
    bau = Bau(0)
    kern(bau); R = bau.raeume
    # ---- Nordflügel: Personaltrakt (hinter der Kulissentür und dem Etagenservice)
    U = Streifen(bau, True, 54, 96, grenze=lambda a, t: t <= 36)
    sued = [("waeschelager", 6, "Wäschelager"), ("personalraum", 6, "Personalraum"), ("umkleide", 5, "Umkleide"), ("hausdame", 4, "Büro der Hausdame"),
            ("lager", 5, "Lager"), ("fundbuero", 4, "Fundbüro")]
    nord = [("direktion", 6, "Hoteldirektion"), ("schreibstube", 6, "Schreibstube"), ("haustechnik", 5, "Haustechnik · Fernwärme"), ("nachtportier", 4, "Zimmer des Nachtportiers"),
            ("hausmeister", 5, "Werkstatt des Hausmeisters"), ("trockenraum", 2, "Trockenraum"), ("wand", 2)]
    zs, bs = belege(U, "hi", sued, 54, 90, fluegel="nord")
    zn, bn = belege(U, "lo", nord, 54, 90, fluegel="nord")
    gang = flur(U, 54, 90, bs, bn)
    for x, y in gang: bau.g[y][x] = "_"
    for r in zn + zs: raum(bau, r["art"], r, "personal", r["name"], ("verboten",), "_")
    R["personalflur"] = dict(name="Personalflur", art="personal", zellen=gang, tags=["verboten", "gang"])
    R["treppe-nord"] = dict(name="Fluchttreppe Nord", art="treppe", zellen=bau.flaeche(91, 0, 98, 20, "^"), tags=["rettungsweg"])
    bau.g[28][54] = "_"; bau.g[27][54] = "#"; bau.g[26][54] = "#"            # Personalflur beginnt hinter einer Tür an der Treppenhalle
    R["personalflur"]["tuer"] = (54, 28)
    # ---- Mittelflügel: Lobby
    Mi = Streifen(bau, False, 41, 120)
    ost = [("wc-damen", 3, "Toiletten Damen"), ("wc-herren", 3, "Toiletten Herren")]
    west = [("frei", 12), ("gepaeckraum", 7, "Gepäckraum"), ("kontor", 9, "Kontor · Büro der Rezeption")]
    zo, bo = belege(Mi, "hi", ost, 41, 86, fluegel="mitte")
    zw, bw = belege(Mi, "lo", west, 41, 72, fluegel="mitte")
    for a in range(50, 121): bo[a] = None
    for x, y in flur(Mi, 41, 112, bo, bw) | bau.flaeche(10, 113, 11, 114) | bau.flaeche(11, 115, 13, 120): bau.g[y][x] = "+"
    raum(bau, "wc-damen", zo[0], "wc", "Toiletten Damen", ("wc",), ";"); raum(bau, "wc-herren", zo[1], "wc", "Toiletten Herren", ("wc",), ";")
    raum(bau, "gepaeckraum", zw[0], "gepaeck", "Gepäckraum", ("gepaeck",), "_"); raum(bau, "kontor", zw[1], "personal", "Kontor · Büro der Rezeption", ("verboten", "rezeption"), ".")
    # ---- Personalgang an der Hofseite: Treppenhalle (Kulissentür) - Gepäckraum - Kontor - Fluchttreppe Süd - Küche
    treppenhaus_sued(bau); lo = Mi.lo
    g1 = randgang(bau, lo, 42, 52, [(34, 42), (35, 42)]); bau.mauer(36, 41, 36, 41)
    g2 = randgang(bau, lo, 72, 98); g3 = randgang(bau, {**lo, **{a: 6 for a in range(113, 120)}}, 105, 119)
    for x, y, ch in (KULISSE_WEST + ("k",), (28, 53, "_"), (24, 61, "_"), (17, 71, "_"), (19, 71, "t"), (9, 99, "_"), (8, 104, "_"), (6, 120, ":")): bau.g[y][x] = ch      # seine Türen; (19, 71) führt vom Kontor hinter den Tresen
    bau.mauer(12, 86, 17, 86); bau.g[86][14] = bau.g[86][15] = "+"            # Glaswand der Lobby mit zweiflügliger Tür zum Wandelgang
    gast = lambda a, b: {(x, y) for y in range(a, b + 1) for x in range(bau.W) if bau.g[y][x] == "+"}
    R["kontorhalle"] = dict(name="Kontor der Reederei", art="lobby", zellen=gast(41, 52), tags=["lobby", "kontor"])
    R["lobby"] = dict(name="Lobby", art="lobby", zellen=gast(53, 72), tags=["lobby", "eingang"])
    R["rezeption"] = dict(name="Rezeption", art="rezeption", zellen=gast(73, 85), tags=["rezeption", "lobby"])
    R["wandelgang"] = dict(name="Wandelgang am Kanal", art="flur", zellen=gast(87, 120), tags=["flur", "galerie", "kanalblick"])
    gaeste = gast(41, 120); n = 0                                    # Abschnitte des Personalgangs: so lang, dass ihr Rechteck kein Gästefeld enthält
    for z in (g1, g2, g3):
        rest = sorted(z, key=lambda c: c[1])
        while rest:
            for b in range(rest[-1][1], rest[0][1] - 1, -1):
                teil = {c for c in rest if c[1] <= b}; xs = [c[0] for c in teil]
                if not any(min(xs) <= x <= max(xs) and rest[0][1] <= y <= b for x, y in gaeste): break
            n += 1; R[f"personalgang-{n}"] = dict(name="Personalgang", art="personal", zellen=teil, tags=["verboten", "gang"]); rest = [c for c in rest if c not in teil]
    # ---- Südflügel: Küche und Hotelbar. Von Hand gesetzt (das Band steht hier fast gerade)
    mauer, tuer = bau.mauer, lambda ch, *cs: [bau.g[y].__setitem__(x, ch) for x, y in cs]
    R["muellschleuse"] = dict(name="Müllschleuse", art="personal", zellen=bau.flaeche(8, 114, 8, 115, ":") | bau.flaeche(9, 115, 9, 115, ":"), tags=["verboten", "kueche", "muell"], tuer=(7, 115))
    R["spuelkueche"] = dict(name="Spülküche", art="personal", zellen=bau.flaeche(8, 117, 9, 119, ":"), tags=["verboten", "kueche"], tuer=(7, 118))
    kueche = bau.flaeche(5, 121, 10, 127, ":")
    mauer(8, 121, 8, 123); mauer(9, 123, 10, 123)
    kuehl = {(9, 121), (10, 121), (9, 122), (10, 122)}
    R["kuehlzelle"] = dict(name="Kühlzelle", art="personal", zellen=kuehl, tags=["verboten", "kueche", "kalt"], tuer=(9, 123))
    R["kueche"] = dict(name="Küche der Hotelbar", art="kueche", zellen={c for c in kueche if bau.g[c[1]][c[0]] == ":"} - kuehl, tags=["verboten", "kueche"], tuer=(8, 128))
    tuer(":", (7, 115), (7, 118), (9, 123), (8, 128), (11, 125))            # Türen der Küche und das Abholfenster (11, 125)
    R["abholfenster"] = dict(name="Abholfenster der Hotelbar", art="ausgabe", zellen=bau.flaeche(12, 121, 16, 127, "+") | bau.flaeche(14, 128, 16, 128, "+"), tags=["abholung", "vorbestellung"])
    R["hotelbar"] = dict(name="Hotelbar", art="bar", zellen=bau.flaeche(8, 129, 15, 141, "b"), tags=["bar", "panorama", "abendshow"])
    for i, (z, t) in enumerate((((4, 130, 6, 132), (7, 132)), ((4, 134, 6, 136), (7, 135)), ((3, 138, 6, 141), (7, 139)))):
        R[f"separee-{i + 1}"] = dict(name=f"Séparée {i + 1}", art="separee", zellen=bau.flaeche(*z, "s"), tags=["einladung", "bar"], tuer=t); tuer("s", t)
    R["privatdiele"] = dict(name="Privatdiele · Eigentümeraufzug", art="privat", zellen=bau.flaeche(2, 143, 5, 146, "p"), tags=["privat", "eigentuemer", "aufzug"], tuer=(3, 142))
    tuer("k", (3, 142))                                             # Kulissentür im dritten Séparée: der Weg der Eigentümer von der Bar zu ihrem Aufzug
    R["terrasse"] = dict(name="Terrasse zum Hafen", art="terrasse", zellen=bau.flaeche(7, 143, 14, 147, "="), tags=["terrasse", "hafenblick"])
    tuer("b", (10, 142), (11, 142))                                 # zweiflüglige Glastür von der Bar auf die Terrasse
    return bau


def eigentuemersuite(bau, nr):
    """Eigentümersuite im 5. Stock am Hafenende: Diele, Bad, Schlafraum, Wohnraum, Büro mit Blick auf den Hafen, eigener Aufzug.
    Besonders groß und von Hand aufgeteilt (die Rüthers wohnen hier)."""
    bau.flaeche(2, 130, 16, 147)
    for q in ((7, 130, 7, 134), (10, 130, 10, 134), (2, 135, 16, 135), (2, 142, 16, 142), (6, 143, 6, 147)): bau.mauer(*q)
    for x, y in ((7, 132), (10, 132), (8, 135), (9, 135), (4, 142), (11, 142), (8, 129)): bau.g[y][x] = "."
    teile = {"bad": ("Bad", (4, 130, 6, 134)), "diele": ("Diele", (8, 130, 9, 134)), "schlafraum": ("Schlafraum", (11, 130, 16, 134)), "wohnraum": ("Wohnraum", (2, 136, 16, 141)),
             "aufzug": ("Eigentümeraufzug", (2, 143, 5, 147)), "buero": ("Büro mit Hafenblick", (7, 143, 16, 147))}
    alle = set()
    for key, (name, (x0, y0, x1, y1)) in teile.items():
        z = {(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if bau.g[y][x] == "."}
        bau.raeume["suite-" + key] = dict(name="Eigentümersuite · " + name, art="wohnung", zellen=z, tags=["privat", "eigentuemer", key])
        alle |= z
    alle |= {(7, 132), (10, 132), (8, 135), (9, 135), (4, 142), (11, 142)}
    return dict(art="suite", zellen=alle, tuer=(8, 129), eingang=(8, 130), a0=130, a1=147, tief=12, seite="hi", fluegel="sued", quer=True, name=None, eigen=True, nr=nr)


def obergeschoss(stock):
    """1. bis 5. Stock: Zimmer an beiden Außenwänden, Flur dazwischen. Je Geschoss 3 Suiten, 6 Familienzimmer und 19 bis 22 Standardzimmer;
    im 5. Stock ist eine der drei Suiten die Eigentümersuite."""
    bau = Bau(stock)
    kern(bau)
    Z = []; R = bau.raeume
    # ---- Nordflügel
    U = Streifen(bau, True, 54, 96, grenze=lambda a, t: t <= 36)
    sued = [("waeschekammer", 3, "Wäschekammer")] + [("standard", None)] * 7 + ([("standard", None)] if stock in (1, 2, 5) else [("ausguck", 3, "Ausguck")])
    nord = [("familie", None), ("standard", None), ("standard", None), ("familie", None), ("familie", None), ("standard", None), ("putzkammer", 2, "Putzkammer Nord"), ("wand", 2)]
    zs, bs = belege(U, "hi", sued, 54, 90, fluegel="nord")
    zn, bn = belege(U, "lo", nord, 54, 90, fluegel="nord")
    R["flur-nord"] = dict(name="Flur Nord", art="flur", zellen=flur(U, 54, 90, bs, bn), tags=["flur"])
    Z += zn + zs
    R["treppe-nord"] = dict(name="Fluchttreppe Nord", art="treppe", zellen=bau.flaeche(91, 0, 98, 20, "+"), tags=["rettungsweg"])
    # ---- Mittelflügel mit Taille
    Mi = Streifen(bau, False, 41, 120)
    if stock < 5: ost = [("salon", 7, "Etagensalon")] + [("standard", None)] * 8 + [("nische", 3, "Nische am Kanal")]
    else: ost = [("salon", 7, "Etagensalon")] + [("standard", None)] * 3 + [("suite", None)] + [("standard", None)] * 4
    west = [("frei", 12), ("familie", None), ("familie", None), ("familie", None), ("standard", None)]
    zo, bo = belege(Mi, "hi", ost, 41, 86, fluegel="mitte")
    zw, bw = belege(Mi, "lo", west, 41, 72, fluegel="mitte")
    for a in range(87, 121): bo[a] = None
    f = flur(Mi, 41, 120, bo, bw)
    R["diele"] = dict(name="Etagendiele", art="flur", zellen={c for c in f if c[1] <= 52}, tags=["flur", "diele"])
    R["flur-mitte"] = dict(name="Flur Mitte", art="flur", zellen={c for c in f if 53 <= c[1] <= 86}, tags=["flur"])
    R["galerie"] = dict(name="Kanalgalerie", art="flur", zellen={c for c in f if c[1] >= 87}, tags=["flur", "galerie", "hafenblick"])
    treppenhaus_sued(bau)
    R["galerie"]["zellen"] = {c for c in R["galerie"]["zellen"] if bau.g[c[1]][c[0]] == ","}
    Z += zw + zo
    # ---- Südflügel
    L = Streifen(bau, False, 121, 146)
    if stock < 5:
        zo, bo = belege(L, "hi", [("suite", None)] * 3, 121, 146, fluegel="sued")
        zw, bw = belege(L, "lo", [("frei", 6), ("standard", None), ("standard", None), ("wand", 8)], 121, 146, fluegel="sued")
        bo[146] = None
        f = flur(L, 121, 146, bo, bw) | bau.flaeche(6, 147, 13, 147, ",")
        Z += zw + zo
        # Eckzimmer am Hafen neben dem Schacht des Eigentümeraufzugs (2, 144 bis 146), der hier ohne Halt durchläuft
        zellen = bau.flaeche(2, 140, 5, 143, "b") | bau.flaeche(3, 144, 4, 146, "b"); bau.g[142][6] = "t"
        R["hafenstube"] = dict(name="Hafenstube", art="lounge", zellen=zellen, tags=["sitzecke", "hafenblick"], tuer=(6, 142), eingang=(5, 142))
    else:
        zo, bo = belege(L, "hi", [("suite", None)], 121, 129, fluegel="sued")
        f = flur(L, 121, 128, bo, {})
        Z += zo
    bau.flur |= f
    R["flur-sued"] = dict(name="Flur Süd", art="flur", zellen=f, tags=["flur", "hafenblick"])
    # ---- Gästezimmer und Sonderräume trennen, Zimmernummern vergeben: Geschoss mal 100 plus laufende Nummer, von der Nordspitze zum Hafenende
    lage = lambda z: ({"nord": 0, "mitte": 1, "sued": 2}[z["fluegel"]], -z["a0"] if z["fluegel"] == "nord" else z["a0"], z["seite"])
    gast = sorted((z for z in Z if z["art"] in SOLL), key=lage)
    for i, z in enumerate(gast):
        z["nr"] = stock * 100 + i + 1
        x, y = z["tuer"]; bau.g[y][x] = "t"
    if stock == 5: gast.append(eigentuemersuite(bau, stock * 100 + len(gast) + 1))
    bau.zimmer = gast
    SONDER = {"waeschekammer": ("personal", ("verboten", "waesche"), "_"), "putzkammer": ("personal", ("verboten", "putzen"), "_"), "ausguck": ("lounge", ("aussicht", "sitzecke"), "+"), "salon": ("lounge", ("salon",), "b"),
              "nische": ("lounge", ("sitzecke", "hafenblick"), "+")}
    for z in Z:
        if z["art"] not in SOLL:
            art, tags, boden = SONDER[z["art"]]
            raum(bau, z["art"], z, art, z["name"], tags, boden)
    return bau


def draussen_nah(x, y):
    """Außenfeld (Karte park), an dem ein Notausgang ins Freie kommt: das nächste begehbare Feld des Rasters"""
    G_ = geo()
    return min(((a, b) for b in range(max(0, G_.y0 + y - 24), G_.y0 + y + 25) for a in range(max(0, G_.x0 + x - 24), G_.x0 + x + 25)
                if G_.raster[b][a] in ".,=_PD" and not (0 <= a - G_.x0 < G_.W and 0 <= b - G_.y0 < G_.H and G_.M[b - G_.y0][a - G_.x0])), key=lambda c: (math.hypot(c[0] - G_.x0 - x, c[1] - G_.y0 - y), c))


def tueren(bau):
    """Türen zwischen den Karten. Der Rahmen setzt eine Ankunft an die erste Tür der Zielkarte, die zurücknennt: Darum stehen Treppen vor Aufzügen
    und der Eigentümeraufzug zuletzt (Reihenfolge hier = Reihenfolge der Legende, x steht immer vorn).
    enter 'back' (= welt.tuer, das Türfeld der Parkkarte) trägt nur der Haupteingang: Jede weitere Tür 'back' wäre im Türnetz (figuren.js, baueNetz)
    ein Eingang vom Türfeld her, und wer den Park verlässt und das Haus betritt, käme an ihr an (app.js). Q, der zweite Flügel des Haupteingangs, nennt
    dasselbe Türfeld. Notausgänge und der Privateingang führen auf das nächste Feld draußen und tragen ohneWeg: Sie gehen auf, sind aber für niemanden ein Weg."""
    st = bau.stock; hoch = lambda n: f"Aufzug · {stockname(n)}"
    raus = lambda ch, feld, name: bau.tuer(ch, *feld, "park:%d,%d" % draussen_nah(*feld), name, ohneWeg=True)
    if st == 0: bau.tuer("Q", *AUSGANG2, "park:%d,%d" % tuple(geo().tuer_aussen), "Haupteingang")
    if st < 5: bau.tuer("U", *TREPPE_AUF, kennung(st + 1), f"Treppe hinauf · {stockname(st + 1)}")
    for ch, n, (x, y) in zip("ABCEI", [n for n in range(6) if n != st], AUFZUG): bau.tuer(ch, x, y, kennung(n), hoch(n))
    if st == 0:
        gx, gy, name = geo().gang[0]
        bau.tuer("G", gx, gy, "park-gaenge", name)
        raus("F", FLUCHT_HAFEN, "Notausgang · Terrasse")
        raus("V", PRIVATEINGANG, "Privateingang der Eigentümer")
    else:
        raus("F", FLUCHT_HAFEN if st < 5 else FLUCHT_SUITE, "Notausgang · Fluchttreppe am Hafen")
        raus("K", FLUCHT_HOF, "Notausgang · Außentreppe zum Hof")
    raus("M", FLUCHT_SUED, "Notausgang · Fluchttreppe Süd")
    raus("N", FLUCHT_NORD, "Notausgang · Fluchttreppe Nord")
    if st in (0, 5): bau.tuer("O", *PRIVATAUFZUG, kennung(5 - st), "Eigentümeraufzug · " + ("Eigentümersuite" if st == 0 else "Privatdiele"), ohneWeg=True)
    x, y = TREPPE_AB if st else AUSGANG
    bau.g[y][x] = "x"
    for r in bau.raeume.values(): r["zellen"] = {c for c in r["zellen"] if c not in {(t["x"], t["y"]) for t in bau.tueren.values()}}
    for z in bau.zimmer: z["zellen"] = {c for c in z["zellen"] if c not in {(t["x"], t["y"]) for t in bau.tueren.values()}}
    return bau


def geschoss(stock):
    return tueren(erdgeschoss() if stock == 0 else obergeschoss(stock))


def bereich(zellen, eigene, fremde, boden, gewicht=1.2):
    """Rechteck eines Raums fürs Ortsverzeichnis: Die Räume sind schief, Rechtecke überlappen darum. Gesucht ist das Rechteck in der Hülle, das
    möglichst alle eigenen Stellen und Felder enthält und möglichst wenig fremde. zellen/fremde/boden: Feldmengen, eigene: Stellen (Kommazahlen).
    gewicht: Abzug je fremdem Bodenfeld (hoch bei verbotenen Räumen: Wer in der Lobby steht, steht nicht im Kontor)."""
    xs, ys = [c[0] for c in zellen], [c[1] for c in zellen]; best = None
    pts = [(int(a), int(b)) for a, b in eigene]
    for x0 in range(min(xs), max(xs) + 1):
        for x1 in range(x0, max(xs) + 1):
            for y0 in range(min(ys), max(ys) + 1):
                for y1 in range(y0, max(ys) + 1):
                    drin = lambda c: x0 <= c[0] <= x1 and y0 <= c[1] <= y1
                    sc = sum(map(drin, zellen)) + 6 * sum(map(drin, pts)) - 9 * sum(map(drin, fremde)) - gewicht * sum(1 for c in boden if drin(c))
                    if best is None or sc > best[0]: best = (sc, (x0, y0, x1, y1))
    return best[1]


OFFEN = {frozenset(p) for p in (("kontorhalle", "halle"), ("kontorhalle", "lobby"), ("lobby", "rezeption"), ("wandelgang", "abholfenster"), ("abholfenster", "hotelbar"), ("diele", "halle"), ("diele", "flur-mitte"),
                                ("flur-mitte", "galerie"), ("galerie", "flur-sued"), ("wandelgang", "treppe-sued"), ("galerie", "treppe-sued"), ("personalflur", "treppe-nord"), ("flur-nord", "treppe-nord"), ("halle", "flur-nord"))}


def naehte(bau):
    """Zwei Räume, die ohne Wand und Tür aneinanderstoßen, obwohl sie nicht zueinander offen sind (OFFEN) -> [(Raum, Raum, Feld, Feld)]. Möbel zählen nicht als Wand."""
    zu = {}; tueren = {r.get("tuer") for r in bau.raeume.values()}; gang = lambda k: k.startswith("personalgang")
    for key, r in bau.raeume.items():
        for c in r["zellen"]:
            if bau.frei(*c) and c not in tueren: zu.setdefault(c, key)
    for z in bau.zimmer:
        for c in z["zellen"] if not z.get("eigen") else (): zu.setdefault(c, f"zimmer-{z['nr']}")
    return [(a, zu[d], c, d) for c, a in zu.items() for d in ((c[0] + 1, c[1]), (c[0], c[1] + 1)) if d in zu and zu[d] != a and frozenset((a, zu[d])) not in OFFEN and not (gang(a) and gang(zu[d]))]


def bloecke(bau):
    """Felder im Umriss, die weder an Boden oder eine Tür noch an die Außenmauer grenzen: Mauerwerk ohne Raum"""
    boden = lambda x, y: bau.feld(x, y) not in " #" or (x, y) in {(t["x"], t["y"]) for t in bau.tueren.values()}
    return [(x, y) for y in range(bau.H) for x in range(bau.W) if bau.C[y][x] and not boden(x, y) and not any(boden(x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1))]


def bild(bau):
    rows = bau.text()
    for z in bau.zimmer:
        for x, y in z["zellen"]:
            r = list(rows[y]); r[x] = {"standard": "s", "familie": "f", "suite": "S"}[z["art"]]; rows[y] = "".join(r)
    return rows


if __name__ == "__main__":
    import sys
    gesamt = collections.Counter()
    for stock in range(6):
        b = geschoss(stock)
        n = collections.Counter(z["art"] for z in b.zimmer); gesamt += n
        print(stockname(stock), dict(n), "Flächen (Felder):", {a: sorted(collections.Counter(len(z["zellen"]) for z in b.zimmer if z["art"] == a).items()) for a in n}, "Räume:", ", ".join(b.raeume))
        if str(stock) in sys.argv[1:]:
            rows = bild(b)
            print("    " + "".join(str(i // 10 % 10) for i in range(b.W))); print("    " + "".join(str(i % 10) for i in range(b.W)))
            for j, r in enumerate(rows): print(f"{j:3d} {r}")
        rows = b.text(); frei = {(x, y) for y, r in enumerate(rows) for x, c in enumerate(r) if c not in " #"}
        assert zusammenhang(rows, next(iter(b.raeume["halle"]["zellen"]))) == frei, f"{stockname(stock)}: nicht alles hängt zusammen"
        assert not naehte(b), f"{stockname(stock)}: Wand fehlt {naehte(b)}"
        print("   Mauerwerk ohne Raum:", bloecke(b))
    print("zusammen", dict(gesamt), "Soll", ANZAHL)
    assert dict(gesamt) == ANZAHL, "Zimmerzahl stimmt nicht mit dem Auftrag"
