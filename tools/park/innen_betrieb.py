"""Innenräume des Parks „Imaginelane“, Gruppe Betriebshof, Toiletten, Flughafen-Lounge (STAND.md Stufe 8, 9 und 12).
Karten: park-zentrale (mit -og1 und -og2 = Dach), park-kantine, park-werkstatt, park-sanitaet, park-lager, park-energie, park-wc, park-lounge.
Bauen:  python tools/park/innen_betrieb_bau.py            (alle; einzeln: python tools/ibiza/zusatz.py park raum tools/park/innen_betrieb.py park-kantine)
Danach: node --test test/park/innen-betrieb.test.mjs test/ibiza-welt/zusatzkarten.test.mjs

BELEGT (tools/park/data/imaginelane-karte.json): Lage und Umriss jedes Gebäudes (rechteck, Raster), das Türfeld außen, die Treppen der
Servicegänge. Feld (i, j) eines Erdgeschosses ist das Außenfeld (x0 + i, y0 + j) des rechteck; ein Feld = 1,28 m.
ERFUNDEN: jeder Grundriss innerhalb des Umrisses (die JSON sagt selbst: „Nicht enthalten: Raumpläne der Gebäude“), die ganze Toilettenanlage,
die ganze Flughafen-Lounge. Was Auftrag und Detailbuch an Räumen und Ausstattung nennen, steht je Raum im Docstring; Übergabe: docs/park/innen-betrieb.md."""
import json, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER)); sys.path.insert(0, str(HIER.parent / "ibiza"))
from inroom import Room, Plan, T
import infurn as F, infurn2 as G
import moebel_betrieb as M, moebel_betrieb2 as W

KARTE = json.loads((HIER / "data/imaginelane-karte.json").read_text(encoding="utf-8"))
AUSSEN = KARTE["aussen"]
FELD = 1.28
WC = [k for k in AUSSEN["orte"] if k.startswith("wc-")]          # die 18 Toilettenanlagen der JSON
START = list(AUSSEN["startfeld"])
TAGS = ["park", "betriebshof", "personal"]


def haus(kenn):
    """Geometrie eines Gebäudes aus der JSON: Größe des rechteck, gerasterter Umriss (die Felder '#' und 'D' des Außenrasters im rechteck),
    Türfeld und Treppen der Servicegänge, beides auch umgerechnet auf das rechteck."""
    o = AUSSEN["orte"][kenn]; x0, y0, x1, y1 = o["rechteck"]; w, h = x1 - x0 + 1, y1 - y0 + 1
    R = AUSSEN["raster"]
    innen = [[R[y0 + j][x0 + i] in "#D" for i in range(w)] for j in range(h)]
    tx, ty = AUSSEN["gebaeude_eingang"][kenn]
    treppen = [(t["feld"][0] - x0, t["feld"][1] - y0, t["name"]) for t in KARTE["innen"]["servicegaenge"]["tueren"]
               if x0 <= t["feld"][0] <= x1 and y0 <= t["feld"][1] <= y1 and innen[t["feld"][1] - y0][t["feld"][0] - x0]]
    return dict(kenn=kenn, name=o["name"], x0=x0, y0=y0, w=w, h=h, innen=innen, tuer=(tx - x0, ty - y0), aussen=[tx, ty], treppen=treppen)


def grundriss(H):
    """Plan in der Größe des rechteck: Felder außerhalb des gerasterten Umrisses sind Wand, die äußeren Felder des Umrisses auch (die Wandstärke
    geht nach innen), die Nordwand ist zwei Felder hoch (so zeigt sie ihre ganze Fläche)."""
    w, h, inn = H["w"], H["h"], H["innen"]
    p = Plan(w, h, "#")
    drin = lambda i, j: 0 <= i < w and 0 <= j < h and inn[j][i]
    for j in range(h):
        for i in range(w):
            if drin(i, j) and all(drin(i + a, j + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): p.g[j][i] = "."
    for i in range(w): p.g[1][i] = "#"
    return p


def treppe(H):
    """Feld der Treppe zum Servicegang im rechteck und ihr Name in der JSON"""
    return H["treppen"][0]


def welt(H=None, name=None, at=None, **mehr):
    return dict(name=name or H["name"], massstab=FELD, tuer=dict(karte="park", at=list(at or H["aussen"])), **mehr)


def benannt(r, name):
    """Der Pflichtausgang des Baukastens heißt nicht „Ausgang“, sondern nach dem, was er ist: Treppe nach unten (Obergeschosse), Transfer (Lounge)"""
    r.doors["x"] = dict(enter=r.exit_to, name=name)
    r.labels[-1][2] = name
    return r


def oben(r):
    """Obergeschoss: Der Ausgang ist eine Treppe nach unten. Der Baukasten malt an jeden Ausgang der Südwand eine Haustür mit Vordach; hier liegt er
    beim Malen außerhalb des Bilds, und auf seinem Feld liegt der Treppenabgang."""
    ort, malen = r.exit, r.render
    r.wallart.append((W.treppenabgang(), *ort, 1, 1, {}))

    def render():
        r.exit = (-9, -9)
        try: return malen()
        finally: r.exit = ort
    r.render = render
    return benannt(r, "Treppe nach unten")


SERVICE = dict(deco=M.kulissentuer("maschinen"))          # die Tür selbst sieht nach Kulisse aus (Auftrag Kapitel 9: „oben als Kulissentür getarnt“)
AP = lambda rolle, **kw: dict(item=M.arbeitsplatz(rolle, **kw), split=2)          # Schreibtische sind immer zwei Felder breit


# ============================================================ Verwaltung ============================================================
def zentrale():
    """Verwaltung, Erdgeschoss (JSON zentrale, 27 x 16 m, 16 m hoch). Auftrag Kapitel 10: „Parkdirektion, Personal, Buchhaltung, Marketing und IT.
    Drohnenstation auf dem Dach“, „Besprechungsraum mit Qualitäts-Dashboard“. ERFUNDEN: Aufteilung. Unten Empfang, Personalbüro, Buchhaltung und
    der Kern mit Lastenaufzug, Treppe zum Servicegang (Feld der JSON) und Treppe ins Obergeschoss; oben Direktion, Besprechung, Marketing, IT."""
    H = haus("zentrale"); p = grundriss(H)
    sx, sy, sname = treppe(H)                                        # (10, 6)
    p.wall(1, 5, 19, 6, gaps=[(5, 5), (5, 6), (15, 5), (15, 6)])
    p.r(sx - 1, 2, sx + 1, 6, "#")                                   # Kern: Aufzug, Treppe hinunter, Treppe hinauf
    p.r(7, 7, 7, 10, "#").t(7, 9, "T")                               # Empfang | Flur, Tapetentür in der Holzwand
    p.t(1, 0, "WW·RR·WW").t(12, 0, "WW·AA·WW")
    p.t(1, 5, "OOU").t(6, 5, "i").t(8, 5, "H").t(sx - 1, 5, "LGV").t(12, 5, "Nnn").t(16, 5, "pppp")
    p.t(sx, sy, "g").t(sx + 1, sy, "u").t(5, 6, "D").t(15, 6, "D")
    # Personalbüro
    p.t(1, 2, "dd").t(4, 2, "dd").t(7, 2, "dd").t(3, 4, "ee").t(7, 4, "aa").t(1, 4, "j")
    # Buchhaltung
    p.t(12, 2, "bb").t(15, 2, "bb").t(18, 2, "bb").t(12, 4, "ff").t(17, 4, "ff").t(19, 4, "s").t(14, 4, "a")
    # Empfang
    p.t(2, 8, "ccc").t(1, 7, "j").t(6, 7, "k").t(4, 10, "oo").r(1, 9, 3, 9, "~")
    # Flur und Treppenhaus
    p.r(9, 8, 17, 9, ",").t(8, 8, "z").t(12, 10, "hh").t(15, 10, "oo").t(18, 10, "y").t(19, 10, "j").t(8, 10, "j").t(10, 10, "q").t(19, 7, "E")
    p.t(3, 3, "1").t(15, 3, "2").t(3, 9, "3").t(10, 8, "4").t(15, 8, "5")
    p.g[11][1] = p.g[11][2] = "."                                    # Windfang in der Südwand: Das Türfeld der JSON ist die Südwestecke
    p.exit(*H["tuer"])
    r = Room("Verwaltung", str(p), floor="lino", wall="buero", floors={"~": "bluecarpet", ",": "greycarpet"},
        walls={"W": dict(deco=M.fenster(), split=2), "R": dict(deco=G.shelf("books", (150, 110, 70)), split=2), "A": dict(deco=G.picture("abstract"), split=2),
               "O": dict(deco=G.picture("plan"), split=2), "U": dict(deco=G.picture("clock")), "i": dict(deco=M.pinnwand("kork")), "H": dict(deco=M.kasten("hilfe")),
               "L": dict(deco=M.lastenaufzug()), "G": SERVICE, "V": dict(deco=G.door((120, 130, 142), "wood")), "N": dict(deco=M.kasten("defi")),
               "n": dict(deco=M.pinnwand("plan"), split=2), "p": dict(deco=G.lockers((150, 160, 172)), split=2),
               "g": dict(enter="park-gaenge", name=sname), "u": dict(enter="park-zentrale-og1", name="Treppe ins Obergeschoss")},
        legend={"d": AP("personal"), "e": AP("personal", face="n"), "b": AP("buchhaltung", schirme=2), "f": AP("buchhaltung", face="n"),
                "a": dict(item=M.schrank("akten")), "s": dict(item=G.roomitem("safe")), "j": dict(item=F.plant("ficus")),
                "c": dict(item=F.counter("wood", (236, 228, 210), ["monitor", "papers", "bell"], staff=1, role="empfang", hgt=13), floor="bluecarpet"), "k": dict(item=F.kiosk("brochure")),
                "o": dict(item=F.armchair((60, 104, 150), guests=0, face="n"), split=1), "z": dict(item=F.kiosk("info")), "h": dict(item=G.bench((150, 154, 162))), "y": dict(item=M.schrank("kopierer")), "q": dict(item=M.schrank("post", (150, 110, 70))),
                "E": dict(item=F.kiosk("water")), "T": dict(item=M.durchgang(achse="ew", art="kulisse"), walk=True), "D": dict(item=M.durchgang(art="tuer"), walk=True)},
        labels={"1": "Personal", "2": "Buchhaltung", "3": "Empfang", "4": "Treppenhaus", "5": "Flur"})
    r.zone("empfang", "Verwaltung · Empfang", "empfang", (1, 7, 6, 11), *TAGS, "besucher")
    r.zone("personal", "Verwaltung · Personal", "buero", (1, 2, 8, 4), *TAGS)
    r.zone("buchhaltung", "Verwaltung · Buchhaltung", "buero", (12, 2, 19, 4), *TAGS, "tresor")
    r.zone("treppenhaus", "Verwaltung · Treppenhaus", "treppe", (9, 7, 12, 8), *TAGS, "treppe", "servicegang")
    r.zone("flur", "Verwaltung · Flur", "flur", (8, 7, 19, 10), *TAGS)
    M.stelle(r, "aufzug", sx - 0.5, sy + 1.5, "lastenaufzug")
    return r


def zentrale_og1():
    """Verwaltung, Obergeschoss. Parkdirektion (drei Plätze: Detailbuch H „3 Direktion“), Besprechungsraum mit Qualitäts-Dashboard, Marketing, IT mit
    Serverschrank der Verwaltung, in der Mitte die vier Bereichsleitungen (Detailbuch H). ERFUNDEN: Aufteilung."""
    H = haus("zentrale"); p = grundriss(H)
    p.wall(1, 5, 19, 6, gaps=[(8, 5), (8, 6)])
    p.r(9, 4, 11, 6, "#")                                            # Kern: Treppe nach unten (Nordseite), Treppe aufs Dach (Südseite)
    p.r(7, 2, 7, 4, "#").t(7, 3, "T").r(12, 2, 12, 4, "#").t(12, 3, "T")
    p.r(7, 7, 7, 10, "#").t(7, 7, "T").r(13, 7, 13, 10, "#").t(13, 7, "T")
    p.t(1, 0, "QQQQQQ").t(13, 0, "WW·OO·K")
    p.t(1, 5, "AA·II·").t(9, 5, "RSH").t(12, 5, "Z").t(14, 5, "YY·MM·")
    p.t(9, 6, "r")
    # Besprechungsraum
    p.t(2, 3, "tttt").t(1, 4, "j").t(1, 3, "e")
    # Parkdirektion
    p.r(13, 3, 19, 3, "~").t(17, 2, "ccc").t(14, 4, "ff").t(17, 4, "ff").t(13, 2, "j").t(19, 4, "a")
    # Marketing
    p.t(1, 7, "mm").t(4, 7, "mm").t(1, 10, "nn").t(4, 10, "nn").t(6, 10, "y")
    # IT
    p.t(15, 7, "ii").t(18, 7, "ii").t(14, 10, "kk").t(16, 10, "kk").t(18, 10, "ss")
    # Bereichsleitungen in der Mitte
    p.t(9, 8, "ll").t(11, 8, "ll").t(9, 9, "bb").t(11, 9, "bb").t(8, 2, "E")
    p.t(4, 2, "1").t(15, 3, "2").t(3, 8, "3").t(16, 8, "4").t(8, 7, "5")
    p.exit(11, 4)
    r = Room("Verwaltung · Obergeschoss", str(p), floor="lino", wall="buero", exit_to="park-zentrale", floors={"~": "carpet"},
        walls={"Q": dict(deco=M.dashboard()), "W": dict(deco=M.fenster(), split=2), "O": dict(deco=G.picture("plan"), split=2), "K": dict(deco=G.picture("clock")),
               "A": dict(deco=G.picture("abstract"), split=2), "I": dict(deco=M.pinnwand("kork"), split=2), "R": dict(deco=G.door((120, 130, 142), "wood")), "S": dict(deco=M.schild("treppe", (40, 150, 90), "eck")),
               "H": dict(deco=M.kasten("loescher")), "Z": dict(deco=M.pinnwand("plan")), "Y": dict(deco=G.picture("screen"), split=2), "M": dict(deco=W.schaltschrank("mosaik"), split=2),
               "r": dict(enter="park-zentrale-og2", name="Treppe aufs Dach")},
        legend={"t": dict(item=F.table("rect", (226, 214, 190), chairc=(60, 64, 76), guests=0, sets=False)), "j": dict(item=F.plant("ficus")), "e": dict(item=G.stand("flip")),
                "c": dict(item=M.arbeitsplatz("parkleiter", schirme=2, top=(150, 104, 62), stuhl=(96, 40, 44), chef=True), floor="carpet"), "f": AP("direktion", face="n"),
                "a": dict(item=M.schrank("akten", (150, 110, 70))), "m": AP("marketing", schirme=2), "n": AP("marketing", face="n"),
                "y": dict(item=M.schrank("kopierer")), "i": AP("it", schirme=2), "k": AP("it", face="n"), "s": dict(item=M.schrank("server")),
                "l": AP("bereichsleitung", face="n"), "b": AP("bereichsleitung"), "E": dict(item=F.kiosk("water")),
                "T": dict(item=M.durchgang(achse="ew", art="glas"), walk=True)},
        labels={"1": "Besprechung", "2": "Parkdirektion", "3": "Marketing", "4": "IT", "5": "Bereichsleitungen"})
    r.zone("besprechung", "Verwaltung · Besprechungsraum", "besprechung", (1, 2, 6, 4), *TAGS, "dashboard")
    r.zone("direktion", "Verwaltung · Parkdirektion", "direktion", (13, 2, 19, 4), *TAGS, "direktion")
    r.zone("marketing", "Verwaltung · Marketing", "buero", (1, 7, 6, 10), *TAGS)
    r.zone("it", "Verwaltung · IT", "buero", (14, 7, 19, 10), *TAGS, "server")
    r.zone("bereichsleitung", "Verwaltung · Bereichsleitungen", "buero", (8, 7, 12, 10), *TAGS)
    r.zone("treppenhaus", "Verwaltung · Treppenhaus oben", "treppe", (8, 2, 11, 4), *TAGS, "treppe")
    M.stelle(r, "dashboard", 4.0, 2.5)
    return oben(r)


def zentrale_og2():
    """Dach der Verwaltung mit der Drohnenstation (Auftrag Kapitel 11: „Zwei Drohnen auf dem Verwaltungsdach mit Wärmebild, sie melden nur“;
    Kapitel 10: „Photovoltaik auf Betriebshof …“, „5G auf dem Gelände“). ERFUNDEN: Lage von Landeplätzen, Solarfeldern, Mast und Klimageräten."""
    H = haus("zentrale")
    p = Plan(H["w"], H["h"], " ")
    p.r(0, 12, 20, 12, " ").r(0, 0, 20, 11, "e").r(1, 1, 19, 10, ":")          # Attika um den gerasterten Umriss, Kies; die Zeile darunter liegt außerhalb: Fassade
    p.r(9, 4, 11, 6, "#")                                            # Dachhaus über dem Kern
    p.r(9, 1, 18, 3, "=").r(12, 4, 18, 6, "=").r(9, 7, 11, 8, "=")   # weiße Dachbahn: Wartungsweg und Drohnenstation
    p.t(9, 5, "SKH")
    p.r(13, 2, 14, 3, "p").r(16, 2, 17, 3, "q").t(15, 5, "w").t(18, 5, "m")
    p.r(2, 2, 4, 3, "s").r(2, 5, 4, 6, "s").r(2, 8, 4, 9, "s").r(6, 8, 7, 9, "s").r(6, 2, 7, 3, "s")
    p.t(13, 9, "aa").t(16, 9, "aa").t(19, 9, "d").t(10, 9, "v").t(6, 6, "v").t(7, 5, "v").t(12, 8, "l")
    p.exit(10, 4)
    r = Room("Verwaltung · Dach", str(p), floor="gravel", wall="beton", exit_to="park-zentrale-og1",
        floors={":": "gravel", "=": "roofwhite"},
        walls={"e": dict(style="lowwall"), "S": dict(deco=W.schaltschrank()), "K": dict(deco=W.rohre("kabel")), "H": dict(deco=M.kasten("loescher"))},
        legend={"p": dict(item=W.dach("drohne"), floor="roofwhite", nr=1), "q": dict(item=W.dach("drohne"), floor="roofwhite", nr=2), "w": dict(item=W.dach("wetter"), floor="roofwhite"),
                "m": dict(item=W.dach("mast"), floor="roofwhite"), "s": dict(item=W.dach("solar"), floor="gravel"),
                "a": dict(item=G.roof("ac"), floor="gravel"), "d": dict(item=G.roof("dish"), floor="gravel"), "v": dict(item=G.roof("vent"), floor="gravel"), "l": dict(item=W.dach("luke"), floor="gravel")})
    r.wallart += [(W.attika(), 0, 0, H["w"], H["h"], {}), (W.dachhaus(), 9, 4, 3, 1, {})]
    r.zone("drohnenstation", "Verwaltung · Dach · Drohnenstation", "dach", (12, 1, 19, 6), *TAGS, "drohne", "aussicht")
    r.zone("photovoltaik", "Verwaltung · Dach · Photovoltaik", "dach", (1, 1, 8, 10), *TAGS, "technik")
    r.zone("klimatechnik", "Verwaltung · Dach · Klimageräte", "dach", (9, 7, 19, 10), *TAGS, "technik")
    M.stelle(r, "personal", 15.5, 4.5, "drohnenpilot")
    for x, y, wohin in ((10.5, 1.5, "polarhalle"), (1.5, 4.5, "maschinen"), (19.5, 7.5, "werkstatt"), (5.5, 10.5, "betriebshof")): M.stelle(r, "aussicht", x, y, wohin)
    for x, y in ((0.5, 0.5), (20.5, 0.5), (20.5, 11.5)): M.stelle(r, "moewe", x, y)
    return oben(r)


# ============================================================ Mitarbeiterkantine ============================================================
def kantine():
    """Mitarbeiterkantine (JSON kantine, 29 x 16 m). Auftrag Kapitel 10: „kostenlos, hochwertig, 7 bis 23 Uhr“. Vertrag der Küchen (Detailbuch D):
    Warenaufzug aus dem Teillager, Spülküche, Kühlzelle, Müllschleuse in den Servicegang (die Treppe der JSON liegt in der Müllschleuse), Ausgabe,
    eigenes Abholfenster für Vorbestellungen. ERFUNDEN: Aufteilung und die Zahl der Plätze (das Detailbuch nennt für die Kantine keine)."""
    H = haus("kantine"); p = grundriss(H)
    sx, sy, sname = treppe(H)                                        # (12, 6)
    p.r(15, 2, 21, 10, "~").r(11, 2, 14, 4, "~").r(11, 10, 14, 10, "~").r(1, 2, 9, 10, ":")          # Gastraum Holz, Küche Fliesen
    p.g[11][20] = p.g[11][21] = "~"                                  # Windfang: Das Türfeld der JSON ist die Südostecke
    p.r(0, 0, 10, 1, "%")                                            # die Küche ist gefliest
    p.r(10, 5, 14, 6, "%").r(10, 7, 10, 9, "#").r(14, 7, 14, 9, "#").r(10, 9, 14, 9, "#")          # Müllschleuse
    p.r(11, 7, 13, 8, ":").t(10, 8, "D").t(10, 10, "T").t(10, 2, "q").v(10, 3, "aa")
    p.r(3, 2, 3, 4, "%").r(1, 5, 3, 5, "%").r(1, 2, 2, 4, "=").t(3, 3, "K")          # Kühlzelle
    p.t(1, 0, "cc").t(8, 0, "LL").t(12, 0, "BB").t(14, 0, "U").t(15, 0, "WW·WW·W")
    p.t(1, 5, "i").t(11, 5, "S").t(sx, sy - 1, "G").t(13, 5, "F").t(sx, sy, "g")
    # Küche: Herdzeile, Kochkessel, Arbeitsinsel, Kühlschrank
    p.t(4, 2, "hhh").t(7, 2, "k").t(5, 4, "sss").t(9, 6, "f").t(5, 7, "sss").t(7, 10, "zz")
    # Kühlzelle
    p.t(1, 2, "rr").t(1, 4, "r")
    # Spülküche
    p.t(1, 7, "uu").t(3, 7, "ww").t(1, 9, "n").t(1, 10, "b").t(5, 10, "v")
    # Müllschleuse
    p.t(11, 7, "m").t(13, 7, "m")
    # Ausgabe im Freifluss: Getränke an der Nordwand, Salat und Nachtisch als Insel
    p.t(12, 2, "ddd").t(12, 4, "ee")
    # Gastraum
    p.t(16, 3, "tttttt").t(16, 6, "tttttt").t(16, 9, "tttt").t(21, 8, "v").t(20, 8, "E")
    p.t(6, 3, "1").t(2, 8, "2").t(12, 8, "3").t(13, 3, "4").t(18, 5, "5").t(2, 3, "6")
    p.exit(*H["tuer"])
    FL = dict(style="tile")
    r = Room("Mitarbeiterkantine", str(p), floor="kitchen", wall="kantine", floors={"~": "wood", ":": "kitchen", "=": "bath"},
        walls={"%": FL, "c": dict(deco=G.shelf("goods", M.STAHL2), style="kuehl", split=2), "L": dict(deco=M.lastenaufzug(), **FL),
               "B": dict(deco=G.picture("board", (150, 110, 70))), "U": dict(deco=G.picture("clock")), "W": dict(deco=M.fenster(), split=2),
               "i": dict(deco=M.pinnwand("haken"), **FL), "S": dict(deco=M.schild("treppe", (40, 150, 90), "eck"), **FL), "G": dict(SERVICE, **FL), "F": dict(deco=M.kasten("loescher"), **FL),
               "g": dict(enter="park-gaenge", name=sname, **FL)},
        legend={"h": dict(item=G.kitchen("stove")), "k": dict(item=M.kuechenteil("kessel")), "s": dict(item=G.kitchen("steel")), "f": dict(item=G.kitchen("fridge")),
                "r": dict(item=G.roomitem("crates"), floor="bath", split=1), "z": dict(item=G.roomitem("crates"), split=1), "u": dict(item=G.kitchen("sink")), "w": dict(item=M.kuechenteil("spuelmaschine")), "n": dict(item=M.kuechenteil("regalwagen")),
                "b": dict(item=G.roomitem("bin")), "v": dict(item=M.kuechenteil("tablett")), "m": dict(item=W.lagerwagen("tonne"), farbe="braun"),
                "a": dict(item=M.tresen(("chafing", "food"), art="buffet", rolle="ausgabe"), floor="kitchen"), "q": dict(item=M.tresen(("plates",), art="abholung", rolle="abholung"), floor="kitchen"),
                "d": dict(item=F.counter("steel", M.STAHL, ["coffee", "juice", "glasses"], hgt=13), floor="wood"), "e": dict(item=F.counter("wood", (236, 228, 210), ["salad", "fruit", "cake", "bread"], guard=True, hgt=13), floor="wood"),
                "t": dict(item=M.kantinentisch(), floor="wood"), "E": dict(item=F.kiosk("water")),
                "D": dict(item=M.durchgang(achse="ew", art="kulisse"), walk=True), "T": dict(item=M.durchgang(achse="ew", art="tuer"), walk=True), "K": dict(item=M.durchgang(achse="ew", art="kuehl"), walk=True, floor="bath")},
        labels={"1": "Küche", "2": "Spülküche", "3": "Müllschleuse", "4": "Ausgabe", "5": "Gastraum", "6": "Kühlzelle"})
    G.hood(r, 4, 2, 6, 2, (176, 182, 190))
    for x, y in ((17.0, 5.9), (19.0, 5.9), (21.0, 5.9), (17.0, 8.9), (19.0, 8.9)): F.lampat(r, x * T, y * T, "dome")          # Pendelleuchten über den Gängen zwischen den Tischen
    for zid, name, kind, rect, tags in (
            ("kueche", "Kantine · Küche", "kueche", (4, 2, 9, 10), ("kueche", "warenaufzug")), ("kuehlzelle", "Kantine · Kühlzelle", "kuehlzelle", (1, 2, 3, 4), ("kueche", "kalt")),
            ("spuelkueche", "Kantine · Spülküche", "kueche", (1, 6, 5, 10), ("kueche", "spuelen")), ("muellschleuse", "Kantine · Müllschleuse", "muellschleuse", (11, 7, 13, 8), ("muell", "servicegang", "treppe")),
            ("ausgabe", "Kantine · Ausgabe", "ausgabe", (10, 3, 14, 4), ("essen",)), ("abholfenster", "Kantine · Abholfenster", "abholung", (10, 2, 11, 2), ("essen", "vorbestellung")),
            ("gastraum", "Kantine · Gastraum", "kantine", (15, 2, 21, 11), ("essen",))):
        r.zone(zid, name, kind, rect, *TAGS, *tags)
    M.stelle(r, "aufzug", 8.5, 2.5, "warenaufzug")
    for x, y, rolle in ((5.5, 3.5, "koch"), (7.5, 3.5, "koch"), (6.5, 5.5, "kuechenchef"), (6.5, 8.5, "kalte-kueche"), (2.5, 8.5, "spueler")): M.stelle(r, "personal", x, y, rolle)
    for i, (x, y) in enumerate(((11.5, 3.5), (11.5, 4.5), (12.5, 3.5), (13.5, 3.5), (14.5, 3.5), (15.5, 4.5), (15.5, 5.5), (15.5, 6.5))): M.stelle(r, "schlange", x, y, i)
    return r


# ============================================================ Zentralwerkstatt ============================================================
def werkstatt():
    """Zentralwerkstatt (JSON werkstatt, 27 x 18 m). Auftrag Kapitel 10: „Wartung der Züge, Kulissen und Technik“; Detailbuch G5: „Schreinerei,
    Malerei, Schlosserei, Animatronik [V]“. ERFUNDEN: Aufteilung, die vier Kulissenteile in Arbeit (eines je Welt), der Bahnwagen auf dem Bock."""
    H = haus("werkstatt"); p = grundriss(H)
    p.r(1, 6, 6, 7, "#").r(13, 6, 19, 7, "#")                        # zwei Wandzungen trennen Nord und Süd
    p.g[11][20] = p.g[12][20] = "."                                  # Windfang in der Ostwand: Das Türfeld der JSON ist die Südostecke
    p.t(1, 0, "HHH·PP").t(8, 0, "TTTT").t(13, 0, "MMMUOO")
    p.t(1, 6, "FF·QQ·").t(13, 6, "EEE·RR·")
    # Schreinerei
    p.t(1, 2, "aaa").t(6, 2, "b").r(4, 4, 5, 5, "k").t(1, 4, "o").t(1, 5, "l").t(2, 5, "l")
    # Schlosserei
    p.t(13, 2, "ccc").t(17, 2, "d").t(18, 2, "ss").t(13, 4, "n").t(15, 5, "ww").t(18, 4, "zz").t(13, 5, "y").t(19, 5, "v")
    # Kulissenteile in Arbeit, eines je Welt
    p.r(8, 3, 9, 4, "A").r(10, 6, 11, 7, "B").r(8, 9, 9, 10, "C").r(10, 11, 11, 12, "D")
    # Malerei
    p.t(1, 8, "fff").t(5, 8, "e").t(1, 10, "KKK").t(1, 12, "LLL").t(5, 11, "i").t(6, 12, "e")
    # Animatronik
    p.t(13, 8, "ggg").r(14, 10, 15, 11, "N").t(17, 10, "pp").t(18, 8, "r").t(13, 12, "t").t(17, 8, "y")
    p.t(3, 3, "1").t(15, 3, "2").t(3, 9, "3").t(16, 9, "4").t(10, 9, "5")
    p.exit(*H["tuer"])
    kt = lambda welt: dict(item=W.kulissenteil(welt))
    r = Room("Zentralwerkstatt", str(p), floor="beton", wall="backstein",
        walls={"H": dict(deco=W.werkzeugwand("holz")), "P": dict(deco=G.shelf("goods", M.HOLZ2), split=2), "T": dict(deco=M.rolltor()), "M": dict(deco=W.werkzeugwand("metall")),
               "O": dict(deco=W.rohre("kupfer")), "U": dict(deco=G.picture("clock")), "F": dict(deco=W.werkzeugwand("farbe")), "Q": dict(deco=G.shelf("products", M.STAHL2), split=2),
               "E": dict(deco=W.werkzeugwand("teile")), "R": dict(deco=G.picture("screen"), split=2)},
        legend={"a": dict(item=W.werkbank("holz", "schreiner")), "b": dict(item=W.maschine("bandsaege")), "k": dict(item=W.maschine("kreissaege")), "o": dict(item=W.lagerstueck("platten")), "l": dict(item=W.lagerstueck("holz")),
                "c": dict(item=W.werkbank("metall", "schlosser")), "d": dict(item=W.maschine("bohrmaschine")), "s": dict(item=W.lagerstueck("stahl")), "n": dict(item=W.maschine("amboss")),
                "w": dict(item=W.animatronik("wagen")), "v": dict(item=W.maschine("kompressor")), "z": dict(item=W.maschine("schweissplatz")), "y": dict(item=W.maschine("werkzeugwagen")),
                "A": kt("maschinen"), "B": kt("hafen"), "C": kt("dschungel"), "D": kt("polar"),
                "f": dict(item=W.werkbank("farbe", "maler")), "e": dict(item=W.lagerstueck("eimer")), "K": dict(item=W.kulissenwand("hafen")), "L": dict(item=W.kulissenwand("maschinen")),
                "i": dict(item=W.lagerstueck("leiter")), "g": dict(item=W.werkbank("elektronik", "animatronik")), "N": dict(item=W.animatronik("figur")), "p": dict(item=W.animatronik("pult")),
                "r": dict(item=G.roomitem("crates")), "t": dict(item=W.lagerstueck("trommel"))},
        labels={"1": "Schreinerei", "2": "Schlosserei", "3": "Malerei", "4": "Animatronik", "5": "Kulissenteile in Arbeit"})
    W.kran(r, 8, 7, 12, 0.3)
    for zid, name, rect, tags in (("schreinerei", "Zentralwerkstatt · Schreinerei", (1, 2, 6, 5), ("holz",)), ("schlosserei", "Zentralwerkstatt · Schlosserei", (13, 2, 19, 5), ("metall", "bahnwagen")),
                                  ("malerei", "Zentralwerkstatt · Malerei", (1, 8, 6, 12), ("farbe",)), ("animatronik", "Zentralwerkstatt · Animatronik", (13, 8, 19, 12), ("figuren",)),
                                  ("kulissen", "Zentralwerkstatt · Kulissenteile in Arbeit", (7, 2, 12, 12), ("kulissen", "rolltor"))):
        r.zone(zid, name, "werkstatt", rect, *TAGS, *tags)
    M.stelle(r, "tor", 10.0, 2.5, "rolltor")
    return r


# ============================================================ Sanität · Parkfeuerwehr ============================================================
def sanitaet():
    """Sanität und Parkfeuerwehr (JSON sanitaet, 25 x 13 m). Auftrag Kapitel 10/11: „Erste Hilfe und Löschfahrzeug“, „Eigener Notarztwagen“. Verlangt:
    Löschfahrzeug, Notarztwagen, Behandlungsraum, Bereitschaft. ERFUNDEN: Aufteilung, die Hallentore nach Süden zum Hof."""
    H = haus("sanitaet"); p = grundriss(H)
    sx, sy, sname = treppe(H)                                        # (9, 5)
    p.r(2, 2, 8, 4, "~").r(2, 6, 8, 9, ",")
    p.r(2, 5, 9, 5, "#").r(9, 2, 9, 5, "#").t(9, 9, "#").t(4, 5, "D")
    p.r(8, 6, 10, 7, "#").t(10, 5, "#").t(sx, 6, ".").t(sx, 7, "K")                 # Vorraum der Treppe zum Servicegang hinter einer Kulissentür; südlich davon der Weg zur Halle
    p.g[10][17] = p.g[10][18] = "."                                  # Windfang: Das Türfeld der JSON ist die Südostecke des Gebäudes
    p.t(2, 0, "AA·N·WW").t(10, 0, "JJJ·SS·YY").t(sx, sy - 1, "G").t(sx, sy, "g")
    p.t(2, 5, "pp").t(5, 5, "V").t(6, 5, "U").t(7, 5, "M")
    # Behandlungsraum
    p.t(2, 2, "ll").t(4, 2, "i").t(5, 2, "w").t(6, 2, "dd").t(8, 2, "o").t(2, 4, "h").t(8, 4, "k")
    # Bereitschaft
    p.v(2, 8, "bb").v(4, 8, "cc").t(5, 9, "ss").t(6, 7, "t").t(8, 9, "n").t(18, 8, "e")
    # Fahrzeughalle
    p.r(11, 3, 12, 7, "L").r(15, 4, 16, 7, "Z").t(11, 9, "TT").t(15, 9, "TT").v(14, 5, "rr").t(18, 3, "k").t(10, 9, "y").t(18, 6, "q")
    p.t(5, 3, "1").t(3, 7, "2").t(13, 2, "3")
    p.exit(*H["tuer"])
    r = Room("Sanität · Parkfeuerwehr", str(p), floor="beton", wall="buero", floors={"~": "bath", ",": "lino"},
        walls={"A": dict(deco=W.wache("arznei"), split=2), "N": dict(deco=M.kasten("defi")), "W": dict(deco=M.fenster(), split=2), "J": dict(deco=W.wache("kleidung"), style="beton"),
               "S": dict(deco=W.wache("schlauch"), style="beton"), "Y": dict(deco=W.wache("atem"), style="beton"), "G": SERVICE, "g": dict(enter="park-gaenge", name=sname),
               "p": dict(deco=G.lockers((200, 60, 50)), split=2), "V": dict(deco=G.picture("tv")), "M": dict(deco=W.wache("alarm")), "U": dict(deco=G.picture("clock"))},
        legend={"l": dict(item=W.medizin("liege")), "i": dict(item=W.medizin("tropf")), "w": dict(item=M.sanitaer("waschtisch")), "d": AP("sanitaeter"), "o": dict(item=W.medizin("sauerstoff")),
                "h": dict(item=W.medizin("hocker")), "k": dict(item=W.medizin("koffer")), "b": dict(item=G.bed("single", (200, 60, 50), (236, 236, 230))), "c": dict(item=G.bed("single", (60, 104, 170), (236, 236, 230))),
                "s": dict(item=F.sofa((96, 110, 130), (200, 60, 50), face="n", guests=0)), "t": dict(item=F.table("round", (226, 214, 190), chairc=(60, 64, 76), guests=0, sets=False)),
                "n": dict(item=F.counter("white", (236, 232, 224), ["coffee"], hgt=12)), "e": dict(item=F.kiosk("water")),
                "L": dict(item=W.fahrzeug("loeschfahrzeug")), "Z": dict(item=W.fahrzeug("notarztwagen")), "T": dict(item=W.bodentor(), walk=True), "r": dict(item=W.medizin("trage")),
                "y": dict(item=W.maschine("kompressor")), "q": dict(item=W.maschine("werkzeugwagen")), "D": dict(item=M.durchgang(art="tuer"), walk=True), "K": dict(item=M.durchgang(art="eisen"), walk=True)},
        labels={"1": "Behandlungsraum", "2": "Bereitschaft", "3": "Fahrzeughalle"})
    r.zone("behandlung", "Sanität · Behandlungsraum", "behandlung", (2, 2, 8, 4), *TAGS, "medizin")
    r.zone("bereitschaft", "Sanität · Bereitschaft", "bereitschaft", (2, 6, 8, 9), *TAGS, "pause", "spinde")
    r.zone("fahrzeughalle", "Parkfeuerwehr · Fahrzeughalle", "fahrzeughalle", (10, 2, 18, 10), *TAGS, "feuerwehr", "notarzt")
    r.zone("zugang", "Sanität · Zugang Servicegang", "treppe", (9, 6, 9, 7), *TAGS, "treppe", "servicegang")
    for x, y, rolle in ((6.5, 3.5, "sanitaeter"), (3.5, 3.5, "notarzt"), (3.5, 6.5, "feuerwehr"), (13.5, 3.5, "feuerwehr"), (17.5, 5.5, "fahrer")): M.stelle(r, "personal", x, y, rolle)
    M.stelle(r, "tor", 12.0, 9.5, "loeschfahrzeug"); M.stelle(r, "tor", 16.0, 9.5, "notarztwagen")
    return r


# ============================================================ Anlieferung ============================================================
def lager():
    """Anlieferung mit Rampe zum Zentrallager (JSON lager, 34 x 15 m). Auftrag Kapitel 10: „Lieferanteneingang mit Voranmeldung. Aufzüge zum Zentrallager
    unter dem Park“, „Abfall: Müllpresse, Wertstoffe, Speisereste“; Detailbuch G1: „Rampe, zwei Personen prüfen Menge, Temperatur und Haltbarkeit“,
    „Leergut und Müll fahren auf dem Rückweg mit“. ERFUNDEN: Aufteilung, Kühlschleuse, Pforte."""
    H = haus("lager"); p = grundriss(H)
    sx, sy, sname = treppe(H)                                        # (14, 5)
    p.r(1, 2, 11, 3, ",")                                            # Rampe aus Riffelblech
    p.r(11, 4, 17, 5, "#").t(11, 4, "AA").t(sx, sy - 1, "G").t(16, 4, "BB").t(sx, sy, "g")
    p.r(13, 6, 15, 7, "#").t(sx, 6, ".").t(sx, 7, "Y").t(15, 6, "H")          # Vorraum der Treppe zum Servicegang hinter einer Kulissentür, zwischen den Aufzügen
    p.r(6, 7, 11, 7, "%").r(6, 8, 6, 10, "%").r(11, 8, 11, 10, "%").r(7, 8, 10, 10, "=").t(8, 7, "V")          # Kühlschleuse
    p.r(18, 7, 18, 10, "#")
    p.t(1, 0, "O·TTT·TTT·").t(19, 0, "X·TTT·")
    p.t(7, 7, "c")
    # Rampe
    p.t(3, 2, "uuu").t(7, 2, "uuu").t(1, 3, "a").t(4, 3, "b").t(8, 3, "a").t(10, 3, "h").t(11, 2, "w").t(13, 2, "SSSS")
    # Warenannahme mit zwei Prüfplätzen
    p.t(2, 5, "ppp").t(7, 5, "qqq").t(1, 5, "w")
    # Pforte · Voranmeldung
    p.t(1, 7, "dd").t(4, 10, "ii").t(5, 8, "j")
    # Kühlschleuse
    p.t(7, 8, "k").t(10, 8, "k").t(9, 10, "k").t(7, 10, "w")
    # vor den Aufzügen
    p.t(12, 10, "ffz").t(12, 9, "z").v(17, 9, "ee").t(15, 10, "ss")
    # Entsorgung: Müllpresse, Wertstoffe, Leergut
    p.t(21, 2, "UUU").v(24, 2, "yy").r(22, 5, 24, 6, "M").t(19, 4, "n")          # vor dem Tor ist frei, die Ballen warten daneben
    p.t(19, 10, "o").t(20, 10, "t").t(21, 10, "v").t(22, 10, "Q").t(23, 10, "R")
    p.t(19, 8, "l").t(20, 8, "l").t(23, 8, "m").t(24, 8, "m").t(24, 10, "r")
    p.t(5, 4, "1").t(3, 6, "2").t(3, 9, "3").t(8, 9, "4").t(15, 8, "5").t(20, 5, "6").t(21, 7, "7")
    p.exit(*H["tuer"])
    KU = dict(style="kuehl")
    pal = lambda art: dict(item=W.palette(art), split=1)
    ton = lambda farbe: dict(item=W.lagerwagen("tonne"), farbe=farbe)
    r = Room("Anlieferung", str(p), floor="beton", wall="beton", floors={",": "riffel", "=": "bath"},
        walls={"%": KU, "c": dict(deco=M.schild("kalt", (60, 130, 200), "eck"), **KU), "T": dict(deco=M.rolltor()), "O": dict(deco=G.picture("clock")), "X": dict(deco=M.kasten("loescher")),
               "A": dict(deco=M.lastenaufzug()), "B": dict(deco=M.lastenaufzug()), "G": SERVICE, "H": dict(deco=M.kasten("hilfe")), "g": dict(enter="park-gaenge", name=sname)},
        legend={"u": dict(item=M.bodenmarke("schraffur"), walk=True, floor="riffel"), "U": dict(item=M.bodenmarke("schraffur"), walk=True, floor="beton"), "Y": dict(item=M.durchgang(art="eisen"), walk=True), "a": dict(item=W.palette("kartons"), split=1, floor="riffel"), "b": dict(item=W.palette("kuehl"), floor="riffel"),
                "h": dict(item=W.lagerwagen("hubwagen"), floor="riffel"), "w": dict(item=W.lagerwagen("rollwagen")),
                "p": dict(item=W.pruefplatz(1)), "q": dict(item=W.pruefplatz(2)), "d": AP("pforte"), "i": dict(item=G.bench((150, 154, 162))), "j": dict(item=F.kiosk("info")),
                "k": dict(item=W.palette("kuehl"), split=1, floor="bath"), "f": pal("folie"), "e": pal("saecke"), "s": dict(item=W.lagerwagen("stapler")), "z": pal("faesser"),
                "M": dict(item=W.muellpresse()), "y": pal("ballen"), "n": dict(item=W.lagerwagen("hubwagen")), "S": dict(item=W.schwerlastregal()),
                "o": ton("blau"), "t": ton("gruen"), "v": ton("gelb"), "Q": ton("braun"), "R": ton("grau"),
                "l": pal("kisten"), "m": pal("leer"), "r": dict(item=G.roomitem("crates")), "V": dict(item=W.streifenvorhang(), walk=True, floor="bath")},
        labels={"1": "Rampe", "2": "Warenannahme", "3": "Pforte", "4": "Kühlschleuse", "5": "Aufzüge zum Zentrallager", "6": "Müllpresse", "7": "Leergut · Wertstoffe"})
    for zid, name, kind, rect, tags in (
            ("rampe", "Anlieferung · Rampe", "rampe", (1, 2, 11, 3), ("rolltor",)), ("warenannahme", "Anlieferung · Warenannahme", "warenannahme", (1, 4, 10, 6), ("pruefung",)),
            ("pforte", "Anlieferung · Pforte · Voranmeldung", "pforte", (1, 7, 5, 10), ("ausweis",)), ("kuehlschleuse", "Anlieferung · Kühlschleuse", "kuehlzelle", (7, 8, 10, 10), ("kalt",)),
            ("aufzuege", "Anlieferung · Aufzüge zum Zentrallager", "aufzug", (11, 6, 17, 10), ("aufzug", "servicegang", "treppe")),
            ("muellpresse", "Anlieferung · Müllpresse", "entsorgung", (19, 2, 24, 6), ("muell",)), ("leergut", "Anlieferung · Leergut", "entsorgung", (19, 7, 24, 8), ("leergut",)),
            ("wertstoffe", "Anlieferung · Wertstoffe", "entsorgung", (19, 9, 24, 10), ("wertstoffe", "speisereste"))):
        r.zone(zid, name, kind, rect, *TAGS, *tags)
    M.stelle(r, "aufzug", 12.0, 6.5, "lastenaufzug-1"); M.stelle(r, "aufzug", 17.0, 6.5, "lastenaufzug-2")
    M.stelle(r, "tor", 4.5, 2.5, "rampe-1"); M.stelle(r, "tor", 8.5, 2.5, "rampe-2"); M.stelle(r, "tor", 22.5, 2.5, "entsorgung")
    for x, y, rolle in ((15.5, 8.5, "lager"), (9.5, 9.5, "lager"), (21.5, 9.5, "entsorgung")): M.stelle(r, "personal", x, y, rolle)
    return r


# ============================================================ Energiezentrale · Wäscherei ============================================================
def energie():
    """Energiezentrale und Wäscherei (JSON energie, 29 x 15 m). Detailbuch G5: „Trafos, Schaltanlage, zwei Generatoren in getrennten Räumen, Tank für
    72 Stunden“; G2: „Wäscherei in der Energiezentrale, Kontrolle, zurück ins Regal“; Auftrag Kapitel 10: „Wäscherei und Kostümfundus“.
    ERFUNDEN: Aufteilung. ABWEICHUNG: Das Türfeld der JSON ist die Nordostecke; der Baukasten kennt keine Tür in der obersten Zeile, der Ausgang liegt
    in der Ostwand zwei Felder südlich davon."""
    H = haus("energie"); p = grundriss(H)
    sx, sy, sname = treppe(H)                                        # (11, 5)
    p.r(1, 2, 10, 10, ",").r(12, 7, 21, 10, ";")                     # Technikboden, Holz im Kostümfundus
    p.r(11, 2, 11, 5, "#").r(11, 7, 11, 10, "#").t(sx, sy - 1, "G").t(sx, sy, "g")
    p.r(1, 7, 10, 7, "%").r(4, 8, 4, 10, "%").r(8, 8, 8, 10, "%").t(2, 7, "I").t(6, 7, "I").t(9, 7, "I")
    p.r(14, 5, 21, 6, "#").t(17, 5, ".").t(17, 6, "E")
    p.r(12, 5, 12, 7, "#").t(12, 6, "X")                             # Kulissentür: Von der Wäscherei aus liegen Treppe und Technik dahinter
    p.g[1][20] = p.g[1][21] = "."                                    # Windfang unter der Nordwand
    p.r(0, 0, 11, 1, "%")
    p.t(1, 0, "KKKKK").t(6, 0, "SSSSS").t(12, 0, "RR").t(14, 0, "OOOO").t(18, 0, "U")
    p.t(14, 5, "HHH").t(18, 5, "M").t(19, 5, "PP").t(1, 7, "c").t(5, 7, "c").t(10, 7, "F")
    # Trafostation, Schaltanlage, Leitpult
    p.r(1, 2, 2, 3, "t").r(4, 2, 5, 3, "v").t(1, 4, "zz").t(4, 4, "zz").t(7, 4, "ppp")
    # zwei Generatoren in getrennten Räumen, Tank
    p.r(1, 9, 3, 10, "a").r(5, 9, 7, 10, "b").r(9, 9, 10, 10, "T")
    # Wäscherei: Maschinen, Trockner, Mangel, Kontrolle, Regale
    p.t(13, 2, "wwww").t(18, 2, "dd").t(14, 4, "mmm").t(18, 4, "kk").t(20, 4, "rr").t(12, 2, "l").t(12, 4, "l").t(12, 8, "l")
    # Kostümfundus
    p.t(14, 8, "AA").t(18, 8, "BB").t(14, 10, "CC").t(18, 10, "DD").t(20, 7, "nn").t(16, 7, "q").t(21, 9, "q").t(12, 10, "r")
    p.t(3, 5, "1").t(8, 5, "2").t(2, 8, "3").t(6, 8, "4").t(10, 8, "5").t(16, 3, "6").t(19, 3, "7").t(16, 9, "8").t(11, 6, "9")
    p.exit(22, 2)
    BE = dict(style="beton")
    ko = lambda welt: dict(item=W.kostuemstange(welt), floor="oak")
    r = Room("Energiezentrale · Wäscherei", str(p), floor="bath", wall="tile", floors={",": "epoxy", ";": "oak"},
        walls={"%": BE, "K": dict(deco=W.rohre("kabel"), **BE), "S": dict(deco=W.schaltschrank(), **BE), "R": dict(deco=G.shelf("towels", M.STAHL2), split=2), "O": dict(deco=W.rohre("kupfer")), "U": dict(deco=G.picture("clock")),
               "H": dict(deco=W.wache("hut")), "M": dict(deco=G.picture("mirror")), "P": dict(deco=G.shelf("goods", M.HOLZ2), split=2), "c": dict(deco=M.schild("blitz", M.WARN, "warn"), **BE),
               "F": dict(deco=M.schild("flamme", M.WARN, "warn"), **BE), "G": dict(SERVICE, **BE), "g": dict(enter="park-gaenge", name=sname, **BE)},
        legend={"t": dict(item=W.energie("trafo", 1)), "v": dict(item=W.energie("trafo", 2)), "z": dict(item=W.energie("zaun")), "p": dict(item=W.energie("pult")),
                "a": dict(item=W.energie("generator", 1)), "b": dict(item=W.energie("generator", 2)), "T": dict(item=W.energie("tank")),
                "w": dict(item=W.waesche("maschine")), "d": dict(item=W.waesche("trockner")), "m": dict(item=G.roomitem("mangle")), "k": dict(item=W.waesche("kontrolle")), "r": dict(item=W.waesche("regal")),
                "l": dict(item=G.roomitem("linen"), split=1), "A": ko("maschinen"), "B": ko("hafen"), "C": ko("dschungel"), "D": ko("polar"), "n": dict(item=W.waesche("naehen"), floor="oak"),
                "q": dict(item=G.clothes("mannequin"), floor="oak"), "E": dict(item=M.durchgang(art="tuer"), walk=True, floor="oak"), "I": dict(item=M.durchgang(art="brand"), walk=True, floor="epoxy"),
                "X": dict(item=M.durchgang(achse="ew", art="eisen"), walk=True, floor="bath")},
        labels={"1": "Trafostation", "2": "Schaltanlage", "3": "Generator 1", "4": "Generator 2", "5": "Tank", "6": "Wäscherei", "7": "Kontrolle", "8": "Kostümfundus", "9": "Zugang Servicegang"})
    # von der Schaltanlage an der Decke entlang zu den Wänden der beiden Generatorräume
    W.trasse(r, [(6.4, 1.9, 6.4, 5.6), (3.5, 5.6, 7.5, 5.6), (3.5, 5.6, 3.5, 7.3), (7.5, 5.6, 7.5, 7.3)], [(6.4, 1.9), (3.5, 7.3), (7.5, 7.3)])
    for zid, name, kind, rect, tags in (
            ("trafostation", "Energiezentrale · Trafostation", "technik", (1, 2, 5, 4), ("strom",)), ("schaltanlage", "Energiezentrale · Schaltanlage", "technik", (6, 2, 10, 6), ("strom", "leitpult")),
            ("generator-1", "Energiezentrale · Notstromgenerator 1", "technik", (1, 8, 3, 10), ("notstrom",)), ("generator-2", "Energiezentrale · Notstromgenerator 2", "technik", (5, 8, 7, 10), ("notstrom",)),
            ("tank", "Energiezentrale · Tank für 72 Stunden", "technik", (9, 8, 10, 10), ("notstrom", "tank")), ("zugang", "Energiezentrale · Zugang Servicegang", "treppe", (11, 5, 12, 6), ("treppe", "servicegang")),
            ("waescherei", "Wäscherei", "waescherei", (12, 2, 21, 4), ("waesche",)), ("kontrolle", "Wäscherei · Kontrolle und Regale", "waescherei", (17, 3, 21, 4), ("waesche", "kontrolle")),
            ("kostuemfundus", "Kostümfundus", "fundus", (12, 7, 21, 10), ("kostueme",))):
        r.zone(zid, name, kind, rect, *TAGS, *tags)
    for x, y, rolle in ((14.5, 3.5, "waescherei"), (17.5, 4.5, "waescherei"), (16.5, 9.5, "fundus")): M.stelle(r, "personal", x, y, rolle)
    return r


# ============================================================ Toilettenanlage (eine Karte für alle 18) ============================================================
def wc():
    """Toilettenanlage: eine Karte für alle 18 Anlagen der JSON (wc-ma … wc-po), der Ausgang führt dorthin zurück, woher man kam. Auftrag: „barrierefreie
    Toiletten“, „18 Toilettenanlagen, Reinigung alle 20 Minuten“. Verlangt: barrierefrei, Wickelraum, je Welt nur durch ein Schild ohne Schrift
    unterscheidbar: Dem Eingang gegenüber hängt ein Leuchtkasten mit leerer Scheibe (Stelle „schild“), die vier Schilder dafür liegen als Bilder
    schild-<welt>.webp neben den gebackenen Stücken (schilder()). GANZ ERFUNDEN: Die 18 Umrisse der JSON sind verschieden und gedreht, diese Karte
    folgt keinem davon."""
    p = Plan(21, 12)
    p.r(0, 0, 20, 1, "#")
    for x in (6, 10, 14): p.r(x, 2, x, 4, "#")
    p.wall(1, 5, 19, 6, gaps=[(3, 5), (3, 6), (8, 5), (8, 6), (12, 5), (12, 6), (17, 5), (17, 6)])
    p.r(1, 7, 19, 10, "~")
    p.t(7, 0, "L").t(11, 0, "YY")
    p.t(1, 5, "N").t(2, 5, "D").t(4, 5, "MM").t(6, 5, "t").t(7, 5, "R").t(9, 5, "SS").t(11, 5, "B").t(13, 5, "MM").t(15, 5, "t").t(16, 5, "H").t(18, 5, "i").t(19, 5, "Q")
    p.t(3, 6, "T").t(8, 6, "T").t(12, 6, "T").t(17, 6, "T")
    # Damen
    p.t(1, 2, "ccccc")
    # barrierefrei
    p.t(7, 2, "sss").t(8, 3, "o").t(7, 4, "k")
    # Wickelraum
    p.t(11, 2, "ww").t(13, 2, "n").t(11, 4, "a").t(13, 4, "e")
    # Herren
    p.t(15, 2, "uuu").t(18, 2, "dd")
    # Vorraum
    p.t(4, 7, "bb").t(13, 7, "bb").t(6, 7, "v").t(1, 7, "e").t(15, 7, "e").t(1, 10, "hh").t(18, 10, "pp").t(17, 9, "f").t(19, 7, "j").t(16, 7, "E")
    p.t(3, 4, "1").t(8, 4, "2").t(12, 3, "3").t(16, 4, "4").t(10, 8, "5")
    p.exit(10)
    r = Room("Toiletten", str(p), floor="bath", wall="tile", floors={"~": "terrazzo"},
        walls={"L": dict(deco=M.kasten("trockner")), "Y": dict(deco=G.picture("mural")), "B": dict(deco=M.schild("baby", (240, 150, 90))),
               "N": dict(deco=M.kasten("defi")), "D": dict(deco=M.schild("damen", (190, 70, 110))), "M": dict(deco=G.picture("mirror"), split=2), "t": dict(deco=M.kasten("trockner")),
               "R": dict(deco=M.schild("rollstuhl", (40, 90, 170), "eck")), "S": dict(deco=M.schildhalter()), "H": dict(deco=M.schild("herren", (40, 90, 170))), "i": dict(deco=M.pinnwand("haken")),
               "Q": dict(deco=M.schild("putz", (110, 114, 122), "eck"))},
        legend={"c": dict(item=M.kabine(zu=(1,))), "s": dict(item=M.sanitaer("stuetz")), "o": dict(item=M.wendekreis(), walk=True), "k": dict(item=M.sanitaer("waschtisch")),
                "w": dict(item=M.sanitaer("wickeltisch")), "n": dict(item=M.sanitaer("kinderwc")), "a": dict(item=F.armchair((240, 180, 120), guests=0, face="n")), "e": dict(item=M.sanitaer("eimer")),
                "u": dict(item=M.sanitaer("urinal")), "d": dict(item=M.kabine()), "b": dict(item=M.sanitaer("waschtisch"), floor="terrazzo"), "v": dict(item=M.sanitaer("kinderbecken"), floor="terrazzo"),
                "h": dict(item=G.bench((150, 154, 162)), floor="terrazzo"), "p": dict(item=G.roomitem("hkcart"), floor="terrazzo"), "f": dict(item=M.sanitaer("aufsteller"), floor="terrazzo"),
                "j": dict(item=F.plant("ficus"), floor="terrazzo"), "E": dict(item=F.kiosk("water"), floor="terrazzo"), "T": dict(item=M.durchgang(M.KABINE, art="tuer"), walk=True)},
        labels={"1": "Damen", "2": "barrierefrei", "3": "Wickelraum", "4": "Herren", "5": "Vorraum"})
    TW = ["park", "toilette"]
    r.zone("damen", "Toiletten · Damen", "wc", (1, 2, 5, 4), *TW, "damen")
    r.zone("barrierefrei", "Toiletten · barrierefrei", "wc", (7, 2, 9, 4), *TW, "barrierefrei")
    r.zone("wickelraum", "Toiletten · Wickelraum", "wickelraum", (11, 2, 13, 4), *TW, "wickeln", "kinder")
    r.zone("herren", "Toiletten · Herren", "wc", (15, 2, 19, 4), *TW, "herren")
    r.zone("vorraum", "Toiletten · Vorraum", "vorraum", (1, 7, 19, 10), *TW, "haende")
    r.zone("putzecke", "Toiletten · Putzecke", "putzecke", (17, 9, 19, 10), *TW, "reinigung")
    M.stelle(r, "personal", 18.5, 9.5, "reinigung")
    for i, (x, y) in enumerate(((10.5, 8.5), (9.5, 8.5), (11.5, 8.5), (8.5, 8.5))): M.stelle(r, "schlange", x, y, i)
    return r


# ============================================================ Flughafen-Lounge Frankfurt ============================================================
def lounge():
    """Flughafen-Lounge Frankfurt (Auftrag Kapitel 14: „eigene Szene, 300 m², Vorschau aller Welten, Buchung, Check-in und Transfer für Hotelgäste“).
    Liegt nicht im Park und hat kein rechteck. GANZ ERFUNDEN: Grundriss (183 begehbare oder möblierte Felder = 299,8 m²), vier Nischen mit Bild und
    Modell je Welt, das große Parkmodell, die Schalter. Der Ausgang ist der Transfer: Er führt auf das Startfeld der Außenkarte park."""
    p = Plan(21, 13)
    p.r(0, 0, 20, 2, "#")
    NISCHE = ((2, "a", "A", "!"), (6, "b", "B", "@"), (12, "c", "C", "$"), (16, "d", "D", "^"))
    for x0, boden, bild, wand in NISCHE: p.r(x0, 2, x0 + 2, 2, boden).r(x0, 1, x0 + 2, 1, wand).r(x0, 0, x0 + 2, 0, bild)
    p.t(9, 1, "FFF").t(5, 1, "Z").t(15, 1, "U").t(1, 1, "L").t(19, 1, "L")
    p.r(7, 5, 13, 8, ",").r(1, 10, 5, 11, ";").r(14, 10, 18, 11, ";")
    # Erfrischungen unter dem Fenster, Parkmodell in der Mitte
    p.t(9, 3, "eee").r(8, 6, 12, 7, "P")
    # Buchung (Westen)
    p.t(2, 6, "ssss").t(1, 5, "r").t(1, 8, "t").t(6, 8, "t")
    # Check-in (Osten)
    p.t(14, 6, "kkkk").t(18, 6, "ww").t(14, 9, "yyy").t(18, 8, "z").t(19, 8, "u")
    # Sitzgruppen
    p.t(2, 11, "SSS").t(3, 10, "T").t(1, 11, "f").t(5, 11, "g").t(15, 11, "SSS").t(16, 10, "T").t(14, 11, "f").t(18, 11, "g")
    # Transfer am Ausgang
    p.t(12, 11, "W").t(7, 11, "u").t(8, 11, "u").t(6, 11, "j").t(19, 11, "j").t(19, 5, "j").t(19, 3, "j").t(1, 3, "j")
    p.t(3, 3, "6").t(7, 3, "7").t(13, 3, "8").t(17, 3, "9").t(3, 7, "1").t(15, 7, "2").t(10, 8, "4").t(10, 4, "5")
    p.exit(10)
    STIL = {"maschinen": "backstein", "hafen": "hafenholz", "dschungel": "sandstein", "polar": "metall"}
    walls = {"F": dict(deco=M.rollfeldfenster()), "Z": dict(deco=M.anzeigetafel()), "U": dict(deco=G.picture("clock")), "L": dict(deco=G.sconce())}
    legend = {"e": dict(item=F.counter("dark", (236, 228, 210), ["coffee", "glasses", "juice", "cake"], hgt=13)), "P": dict(item=M.parkmodell(), floor="bluecarpet"),
              "s": dict(item=F.counter("wood", (236, 228, 210), ["monitor", "papers", "monitor", "bell"], staff=2, role="buchung", hgt=13)), "r": dict(item=F.kiosk("brochure")), "t": dict(item=F.kiosk("info")),
              "k": dict(item=F.counter("blue", (236, 228, 210), ["monitor", "register", "monitor", "papers"], staff=2, role="check-in", hgt=13)), "w": dict(item=M.lounge("band")),
              "y": dict(item=M.lounge("absperrung")), "z": dict(item=F.cases(3)), "u": dict(item=F.trolley(), split=1), "S": dict(item=F.sofa((96, 110, 140), (236, 196, 96), face="n", guests=0), floor="sandcarpet"),
              "T": dict(item=M.lounge("couchtisch"), floor="sandcarpet"), "f": dict(item=F.armchair((150, 60, 50), guests=0, face="n"), floor="sandcarpet"),
              "g": dict(item=F.armchair((60, 124, 100), guests=0, face="n"), floor="sandcarpet"), "W": dict(item=M.lounge("wegweiser")), "j": dict(item=F.plant("palm"))}
    floors = {",": "bluecarpet", ";": "sandcarpet"}
    for (x0, boden, bild, wand), welt_, fl in zip(NISCHE, M.WELTEN, ("brickfloor", "deck", "travertine", "eisboden")):
        walls[bild] = dict(deco=M.weltbild(welt_), style=STIL[welt_]); walls[wand] = dict(style=STIL[welt_])
        legend[boden] = dict(item=M.modell(welt_), floor=fl)
    r = Room("Flughafen-Lounge Frankfurt", str(p), floor="terrazzo", wall="nussbaum", floors=floors, walls=walls, legend=legend,
        labels={"1": "Buchung", "2": "Check-in", "4": "Modell des Parks", "5": "Erfrischungen",
                "6": "Maschinen", "7": "Hafen", "8": "Dschungel", "9": "Polarlichter"}) # kurz: Die Nischen liegen vier Felder auseinander
    TL = ["park", "lounge", "flughafen"]
    r.zone("vorschau", "Lounge · Vorschau der Welten", "vorschau", (1, 2, 19, 4), *TL)
    for (x0, *_), welt_, name in zip(NISCHE, M.WELTEN, ("Reich der Maschinen", "Hafenstadt", "Dschungelabenteuer", "Polarlichterwelt")):
        r.zone("nische-" + welt_, f"Lounge · Nische {name}", "nische", (x0, 2, x0 + 2, 2), *TL, welt_)
        M.stelle(r, "ansehen", x0 + 1.5, 3.5, welt_)
    r.zone("erfrischung", "Lounge · Erfrischungen", "bar", (9, 3, 11, 4), *TL)
    r.zone("parkmodell", "Lounge · Modell des Parks", "vorschau", (7, 5, 13, 8), *TL, "modell")
    r.zone("buchung", "Lounge · Buchung", "buchung", (1, 5, 6, 8), *TL)
    r.zone("checkin", "Lounge · Check-in", "checkin", (14, 5, 19, 9), *TL, "gepaeck")
    r.zone("transfer", "Lounge · Transfer", "transfer", (6, 9, 13, 11), *TL, "shuttle")
    r.zone("sitzgruppe-west", "Lounge · Sitzgruppe West", "lounge", (1, 9, 5, 11), *TL)
    r.zone("sitzgruppe-ost", "Lounge · Sitzgruppe Ost", "lounge", (14, 10, 19, 11), *TL)
    M.stelle(r, "personal", 11.5, 10.5, "transfer")
    for i in range(4): M.stelle(r, "schlange", 14.5 + i, 8.5, i)
    M.stelle(r, "treff", 10.0, 9.5, "ankunft")
    for x, y in ((3.5, 9.6), (16.5, 9.6), (10.5, 5.2)): F.lampat(r, x * T, y * T, "globe")
    return benannt(r, "Transfer zum Park")


def build():
    return {"park-zentrale": zentrale, "park-zentrale-og1": zentrale_og1, "park-zentrale-og2": zentrale_og2, "park-kantine": kantine, "park-werkstatt": werkstatt,
            "park-sanitaet": sanitaet, "park-lager": lager, "park-energie": energie, "park-wc": wc, "park-lounge": lounge}


def schilder(ordner):
    """Die vier Weltschilder der Toiletten neben die gebackenen Stücke legen (der Ordner wird beim Backen geleert, darum danach)"""
    for w in M.WELTEN: M.weltschild(w).save(pathlib.Path(ordner) / f"schild-{w}.webp", lossless=True, quality=100, method=6)


ART = {"park-zentrale": ("verwaltung", TAGS), "park-zentrale-og1": ("verwaltung", TAGS), "park-zentrale-og2": ("dach", TAGS + ["aussicht"]),
       "park-kantine": ("kantine", TAGS + ["essen"]), "park-werkstatt": ("werkstatt", TAGS), "park-sanitaet": ("sanitaet", TAGS + ["medizin", "feuerwehr"]),
       "park-lager": ("anlieferung", TAGS + ["lager"]), "park-energie": ("energiezentrale", TAGS + ["technik", "waescherei"]), "park-wc": ("wc", ["park", "toilette"]),
       "park-lounge": ("lounge", ["park", "lounge", "flughafen"])}
# Türen der Außenkarte park, die auf die Toilettenkarte führen sollen (die Außenkarte baut ein anderes Paket): Kennung -> Türfeld
WC_TUEREN = {k: list(AUSSEN["gebaeude_eingang"][k]) for k in WC}
WELT = {"park-zentrale": welt(haus("zentrale")), "park-zentrale-og1": dict(name="Verwaltung · Obergeschoss", massstab=FELD, tuer=dict(karte="park-zentrale", at=[11, 6])),
        "park-zentrale-og2": dict(name="Verwaltung · Dach", massstab=FELD, frei=True, tuer=dict(karte="park-zentrale-og1", at=[9, 6])), "park-kantine": welt(haus("kantine")), "park-werkstatt": welt(haus("werkstatt")),
        "park-sanitaet": welt(haus("sanitaet")), "park-lager": welt(haus("lager")), "park-energie": welt(haus("energie")),
        "park-wc": welt(name="Toiletten", at=WC_TUEREN[WC[0]]), "park-lounge": welt(name="Flughafen-Lounge Frankfurt", at=START)}
