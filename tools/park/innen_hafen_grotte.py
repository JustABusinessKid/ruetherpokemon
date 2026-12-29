"""Die Schmugglergrotte (Hafenstadt, Park „Imaginelane“): Boots-Dark-Ride im Felsmassiv als Zusatzkarte park-schmugglergrotte.
GRUNDRISS ERFUNDEN (die JSON nennt nur Umriss, Tuerfeld und die Treppe zum Servicegang). Die sieben Szenen stammen aus dem Detailbuch C6.

Aufbau: Eingang in der Nordwand, Wartekeller mit Schlange, Bahnsteig (Einstieg links, Ausstieg rechts) am Kanal. Der Kanal ist ein Rundkurs
aus Wasserfeldern, drei Felder breit; die Boote fahren auf seinen Mittelfeldern gegen den Uhrzeigersinn: nach Westen aus der Station, an der
Westwand nach Sueden, unten nach Osten, schraeg nach Nordosten in die grosse Hoehle, dort um den Hoehlensee und zurueck in die Station.
In der Mitte liegt die Insel: Wartungssteg (Gitterrost) am inneren Ufer, Wartungsbucht mit Ersatzboot, Technikraum mit der Treppe zum Servicegang
(Feld der JSON). Hinueber fuehrt eine Bruecke am Ostende des Bahnsteigs, hinter einer Tuer, die nach Kulisse aussieht.
fahrlinie() liefert die Fahrlinie als Liste von Feldern (docs/park/innen-hafen.md fuehrt sie auf)."""
import pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from innen_hafen_basis import Umriss, Raum, tuerbild, belag, T
import infurn as F, infurn2 as G
import moebel_hafen as H, moebel_hafen_grotte as K
from moebel_hafen import HOLZ0, HOLZ1, HOLZ2, ROT, WEISS, BLAU, TEER

EINSTIEG, AUSSTIEG = (19, 23), (28, 23)          # Mittelfeld des Kanals, an dem das Boot zum Ein- bzw. Aussteigen haelt
BRUECKE = [(33, 22), (33, 23), (33, 24)]          # Fussgaengerbruecke: begehbar, das Boot faehrt darunter durch
SEE = (38, 7, 44, 18)                             # Hoehlensee zwischen den beiden Armen des Kanals
SZENEN = [  # (nr, kennung, Name, Rechteck, Halt der Fahrlinie = Mittelfeld, an dem die Szene spielt)
    (1, "nachtabfahrt", "Nachtabfahrt vom Steg", (7, 25, 20, 30), (13, 26)),
    (2, "felsspalt", "Der versteckte Felsspalt", (3, 31, 20, 35), (13, 32)),
    (3, "lager", "Lager der Schmuggler", (2, 36, 23, 45), (16, 40)),
    (4, "kartenspiel", "Das Kartenspiel", (24, 34, 33, 45), (26, 40)),
    (5, "zoll", "Der Zoll dringt ein", (30, 23, 49, 41), (38, 30)),
    (6, "showdown", "Showdown in der großen Höhle", (35, 1, 52, 22), (46, 12)),
    (7, "schatz", "Ausfahrt am versteckten Schatz", (32, 8, 37, 20), (36, 14)),
]


def fahrlinie():
    """Mittelfelder des Kanals in Fahrtrichtung, erstes Feld = Einstieg; nach dem letzten Feld folgt wieder das erste (Rundkurs)."""
    pts = [(33, 23)]
    def zu(x1, y1):
        x, y = pts[-1]
        while (x, y) != (x1, y1):
            x += (x1 > x) - (x1 < x); y += (y1 > y) - (y1 < y); pts.append((x, y))
    zu(13, 23); zu(13, 40); zu(28, 40)
    x, y = 28, 40
    while (x, y) != (46, 22):                      # schraeg nach Nordosten: abwechselnd ein Feld nach Osten und eines nach Norden
        x += 1; pts.append((x, y)); y -= 1; pts.append((x, y))
    zu(46, 5); zu(36, 5); zu(36, 23); zu(34, 23)
    i = pts.index(EINSTIEG)
    return pts[i:] + pts[:i]


def _plan():
    p = Umriss("schmugglergrotte"); p.ausgang()
    linie = fahrlinie()
    def boden(x0, y0, x1, y1, ch, auf="."):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if 0 <= y < p.h and 0 <= x < p.w and p.g[y][x] in auf: p.g[y][x] = ch
    # ---- Wasser: Kanal (drei Felder breit um die Fahrlinie), Hoehlensee, Wartungsbucht
    for (x, y) in linie: boden(x - 1, y - 1, x + 1, y + 1, "~")
    boden(*SEE, "~"); boden(15, 27, 17, 28, "~")
    for (x, y) in BRUECKE: p.g[y][x] = "="
    for y in range(11, 19): p.g[y][41] = "="        # Wartungssteg in den See, Kopf am Schiff
    p.g[11][40] = p.g[11][42] = p.g[14][42] = "="      # Seitenarm zum Zollkutter
    # ---- Felswaende
    p.mauer(27, 14, 32, 14).mauer(32, 15, 32, 20).mauer(34, 21, 34, 21)                 # Wartekeller | Schatzhoehle
    p.mauer(9, 31, 11, 33).mauer(15, 31, 17, 33)                                        # Felsspalt
    p.mauer(21, 26, 31, 28).mauer(21, 33, 31, 33).mauer(21, 29, 21, 32).mauer(31, 29, 31, 32)      # Technikraum auf der Insel
    return p, linie, boden


def schmugglergrotte():
    """Siehe Kopf der Datei. Stellen der Szenen: figur [x, y, rolle] (dort steht spaeter eine Figur der Kulisse), effekt [x, y, was]
    (nebel, felsspalt, lampe-aus, zolltor, fontaene, blitz, donner, glitzern), schatz, schiff; Station: schlange, einstieg, ausstieg, personal."""
    p, linie, boden = _plan()
    p.g[31][21] = "."; p.m(21, 31, "q")                                                              # Kulissentuer zum Technikraum
    p.g[21][33] = "."; p.m(33, 21, "Q")                                                              # Kulissentuer zur Bruecke
    p.wd(26, 28, "T").wd(26, 27, "U").wd(22, 27, "LL").wd(24, 27, "M").wd(27, 27, "A").wd(28, 27, "PP").wd(30, 27, "I")
    p.mauer(33, 27, 37, 28).wd(33, 27, "hDDhh")                                                      # Felswand der Szene 5: aufgebrochenes Tor, Schatten der Zoellner
    # Auf jedem Ufer bleibt ein Weg am Kanal frei (Evakuierung, Wartung der Kulissen): test/park/innen-hafen.test.mjs prueft den Zusammenhang
    # ---- Wartekeller
    p.wd(21, 13, "kk").wd(23, 13, "l").wd(25, 13, "nn").wd(16, 14, "ss").wd(18, 14, "ff").wd(20, 14, "l").wd(11, 15, "nn").wd(13, 15, "rr").wd(15, 15, "l").wd(10, 16, "b").wd(9, 17, "l")
    p.wd(27, 14, "l").wd(31, 14, "l")
    p.m(17, 17, "RRRRRRRR").m(10, 19, "R" * 13).mv(25, 16, "RRRRR").m(25, 21, "R").m(26, 21, "o")
    p.m(11, 17, "zyw").m(9, 19, "z").m(21, 15, "z").m(28, 16, "FFF").m(31, 18, "y").m(31, 19, "z").m(31, 20, "t")
    # ---- Szene 1: Nachtabfahrt
    p.m(10, 24, "i").m(8, 23, "t").m(9, 26, "a").m(7, 27, "y").m(7, 25, "NN").m(8, 28, "z").m(10, 29, "i").m(6, 29, "w").m(8, 22, "j")
    boden(15, 27, 17, 28, "e", "~"); p.m(16, 30, "t").m(15, 30, "i").m(18, 26, "z")
    # ---- Szene 2: Felsspalt
    p.m(5, 30, "X").m(5, 32, "V").m(6, 33, "X").m(18, 31, "X").m(4, 31, "V")
    # ---- Szene 3: Lager
    p.m(4, 34, "y").m(2, 37, "w").m(6, 35, "CC").m(6, 36, "CC").m(9, 35, "zz").m(4, 36, "ZZ").m(9, 36, "y").m(3, 37, "BB").m(8, 37, "z").m(10, 37, "i")
    p.m(6, 38, "yy").m(9, 39, "ww").m(6, 40, "c").m(8, 40, "ggg").m(7, 41, "zz").m(8, 42, "yy").m(12, 44, "i").m(13, 43, "ZZ").m(17, 43, "w").m(20, 43, "yy").m(22, 44, "i")
    p.m(10, 45, "zz").m(15, 45, "yy").m(19, 45, "B")
    p.m(16, 34, "z").m(16, 35, "ZZ").m(17, 36, "w").m(16, 37, "c").m(23, 35, "y").m(24, 36, "y").m(22, 36, "i")
    # ---- Szene 4: Kartenspiel
    p.m(26, 43, "KK").m(26, 44, "KK").m(28, 44, "mm").m(30, 44, "gg").m(24, 43, "V").m(24, 44, "V").m(25, 34, "ggg").m(27, 35, "y").m(31, 34, "z")
    p.wd(22, 33, "nn").wd(27, 33, "l")
    # ---- Szene 5: Der Zoll dringt ein
    p.m(36, 29, "u").m(34, 31, "y").m(39, 35, "u").m(45, 30, "u").m(37, 38, "y").m(41, 34, "z").m(35, 40, "V").m(42, 32, "ZZ").m(44, 31, "y").m(47, 28, "X").m(49, 26, "V")
    # ---- Szene 6: Showdown
    for y in (8, 9, 10): boden(38, y, 44, y, "S", "~")
    for y in (13, 14, 15): boden(43, y, 44, y, "Y", "~")
    for x, y in ((39, 16), (43, 17), (38, 13)): boden(x, y, x, y, "J", "~")                       # Klippen im See
    p.m(40, 2, "V").m(44, 3, "X").m(48, 2, "V").m(51, 4, "X").m(49, 7, "V").m(51, 9, "X").m(50, 12, "V").m(49, 16, "X").m(50, 19, "V").m(51, 6, "u").m(38, 19, "y").m(44, 20, "t").m(48, 21, "z")
    # ---- Szene 7: Ausfahrt am Schatz
    p.m(29, 12, "GGG").m(29, 13, "GGG").m(30, 11, "cc").m(32, 11, "V").m(33, 9, "X").m(34, 6, "V").m(33, 16, "X").m(34, 18, "z").m(28, 13, "V").m(32, 13, "i")
    # ---- Technikraum
    p.m(28, 30, "dd").m(30, 32, "y").m(22, 32, "v").m(30, 29, "E").m(22, 29, "OO")
    # ---- Schilder
    p.m(18, 16, "1").m(18, 21, "2").m(29, 21, "3").m(28, 18, "4").m(25, 31, "5")
    r = Raum("Die Schmugglergrotte", str(p), floor="fels", wall="fels", light=0.8,
        floors={"~": "kanal", "=": "steg"},
        walls={"T": dict(enter="park-gaenge", name=p.geo["treppen"][0][2]), "U": dict(deco=tuerbild("treppe")), "L": dict(deco=G.lockers((96, 124, 132))), "M": dict(deco=H.wandstueck("medizin")),
               "A": dict(deco=tuerbild("aufzug")), "P": dict(deco=H.wandstueck("fahrplan")), "I": dict(deco=H.wandstueck("instrumente")), "h": dict(deco=K.schatten()), "D": dict(deco=K.zolltor()),
               "k": dict(deco=H.wandstueck("steckbrief")), "l": dict(deco=H.wandstueck("laterne")), "n": dict(deco=H.wandstueck("netz")), "s": dict(deco=H.wandstueck("seekarte")),
               "f": dict(deco=H.wandstueck("fasswand")), "r": dict(deco=H.wandstueck("ruder")), "b": dict(deco=H.wandstueck("steuerrad"))},
        legend={"q": dict(item=H.durchgang("kulisse", K.FELS1), walk=True), "Q": dict(item=H.durchgang("kulisse", (146, 76, 60)), walk=True, floor="steg"),
                "R": dict(item=H.gelaender("seil")), "o": dict(item=H.theke("teer", (120, 124, 132), ["monitor"]), floor="steg"),
                "z": dict(item=H.fass("steh")), "Z": dict(item=H.fass("stapel")), "y": dict(item=H.kisten("kisten")), "w": dict(item=H.kisten("saecke")), "B": dict(item=H.kisten("ballen")),
                "c": dict(item=H.kisten("koffer")), "t": dict(item=H.tauwerk("rolle")), "a": dict(item=H.tauwerk("anker")), "j": dict(item=H.tauwerk("bojen")), "i": dict(item=H.laterne(True)),
                "F": dict(item=H.marktstand(["monitor", "papers", "tueten"], (TEER, (214, 196, 150)), rolle="fotostand"), floor="planken"),
                "e": dict(item=H.boot(8, "w", (84, 52, 36), "schmugglerboot"), floor="kanal"),
                "V": dict(item=K.felsen("brocken")), "J": dict(item=K.felsen("brocken"), floor="kanal"), "X": dict(item=K.felsen("tropfstein")), "K": dict(item=K.kartentisch()), "m": dict(item=K.kartenkiste()), "u": dict(item=K.aus()), "N": dict(item=K.schuppen()), "C": dict(item=K.kran()), "g": dict(item=K.lagerregal()),
                "S": dict(item=K.schmugglerschiff, floor="kanal"), "Y": dict(item=K.zollboot, floor="kanal"), "G": dict(item=K.schatz(), floor="sandfels"),
                "d": dict(item=H.theke("teer", (120, 124, 132), ["monitor", "papers"])), "v": dict(item=H.rollwagen("ware")), "E": dict(item=F.kiosk("water")), "O": dict(item=G.bench((120, 124, 132)))},
        labels={"1": "Wartekeller", "2": "Einstieg", "3": "Ausstieg", "4": "Ausgang · Fotostand", "5": "Nur für Personal"})
    for y in range(p.h):                                                                             # Kulissen am Ufer erben sonst das Wasser daneben als Boden
        for x in range(p.w):
            if r.kind[y][x] == "kanal" and p.g[y][x] not in "~eSYJ": r.kind[y][x] = "fels"
    # ---- Boeden: Wartekeller, Ausgang am Fotostand, Bahnsteig, Wartungssteg (Gitterrost), Technikraum, Sand der Schatzhoehle
    belag(r, 9, 15, 25, 20, "kopfstein"); belag(r, 26, 15, 31, 20, "planken"); belag(r, 8, 21, 33, 21, "steg")
    for q in ((15, 25, 42, 25), (20, 26, 20, 38), (15, 38, 27, 38), (32, 26, 32, 33), (38, 19, 44, 19), (41, 20, 41, 24), (15, 26, 19, 26), (15, 29, 19, 29)): belag(r, *q, "rost")
    belag(r, 22, 29, 30, 32, "grey"); belag(r, 28, 9, 34, 13, "sandfels")
    for y in range(12, 21):                                                                          # Wartekeller gemauert, der Rest ist Fels
        for x in range(8, 33):
            if r.kind[y][x] == "wall": r.wstyle[y][x] = "backstein"
    K.felsmassiv(r); H.kaikante(r)
    K.bruecke(r, BRUECKE)
    K.felsspalt(r, 12, 14, 32)
    K.nebel(r, 11, 23, 15, 30); K.nebel(r, 36, 6, 46, 18, 0.35, 9)
    for fx, fy in ((40.2, 13.4), (42.4, 13.2), (40.1, 16.6), (42.3, 17.3)): K.fontaene(r, fx, fy)
    K.fontaene(r, 38.6, 12.0, 1.3, stelle=False); K.fontaene(r, 45.4, 11.6, 0.8, stelle=False); K.fontaene(r, 39.0, 6.9, 0.9, stelle=False)
    # ---- Bereiche
    N = "Die Schmugglergrotte · "
    r.zone("wartebereich", N + "Wartekeller", "wartebereich", (9, 13, 25, 20), "park", "hafen", "bahn-schmugglergrotte")
    r.zone("einstieg", N + "Einstieg am Steg", "station", (8, 21, 24, 24), "park", "hafen", "bahn-schmugglergrotte", "einstieg")
    r.zone("ausstieg", N + "Ausstieg", "station", (25, 21, 33, 24), "park", "hafen", "bahn-schmugglergrotte", "ausstieg")
    r.zone("ausgang", N + "Ausgang am Fotostand", "shop", (26, 14, 31, 20), "park", "hafen", "fotostand")
    for nr, kid, name, rect, halt in SZENEN: r.zone(f"szene-{nr}", N + f"Szene {nr}: {name}", "szene", rect, "park", "hafen", "bahn-schmugglergrotte", kid, "nur-personal")
    r.zone("wartungssteg", N + "Wartungssteg neben dem Kanal", "wartungssteg", (15, 25, 37, 30), "park", "hafen", "nur-personal", "evakuierung")
    r.zone("wartungsbucht", N + "Wartungsbucht mit Ersatzboot", "wartungssteg", (15, 26, 19, 29), "park", "hafen", "nur-personal")
    r.zone("technik", N + "Technikraum · Treppe zum Servicegang", "technik", (21, 26, 31, 33), "park", "hafen", "nur-personal", "servicegang")
    r.zone("bruecke", N + "Brücke zum Wartungssteg", "wartungssteg", (33, 21, 33, 25), "park", "hafen", "nur-personal")
    # ---- Stellen
    for x, y, rolle in ((26.5, 20.5, "bedienung"), (18.5, 21.5, "einweisung"), (28.5, 20.5, "abfertigung"), (28.5, 29.5, "technik"), (24.5, 30.5, "wartung")): r.stelle("personal", x, y, rolle)
    # posten: Von hier aus sieht jemand jedes Feld der Kulisse, auf dem man stehen kann (js/park/personal.js)
    for x, y in ((17.5, 38.5), (41.5, 23.5), (15.5, 26.5), (48.5, 10.5), (34.5, 38.5), (9.5, 38.5), (33.5, 18.5), (34.5, 9.5), (43.5, 3.5)): r.stelle("personal", x, y, "posten")
    # Warteschlange von vorn (am Einstieg) nach hinten (am Eingang)
    warten = [(x, 20) for x in range(19, 25)] + [(24, 19)] + [(x, 18) for x in range(24, 14, -1)] + [(15, 17), (16, 17)] + [(x, 16) for x in range(16, 25)]
    for i, (x, y) in enumerate(warten): r.stelle("schlange", x + 0.5, y + 0.5, i + 1)
    r.stelle("einstieg", EINSTIEG[0] + 0.5, 21.5, "schmugglergrotte").stelle("ausstieg", AUSSTIEG[0] + 0.5, 21.5, "schmugglergrotte")
    for x, y, rolle in ((10.5, 23.5, "bootsmann-laterne"), (9.5, 27.5, "schmuggler-wache"), (8.5, 32.5, "ausguck"),
                        (7.5, 37.5, "schmuggler-saenger"), (8.5, 39.5, "schmuggler-saenger"), (11.5, 43.5, "schmuggler-akkordeon"), (18.5, 36.5, "schmuggler-saenger"), (28.5, 43.5, "verraeter"),
                        (34.5, 29.5, "zoellner"), (35.5, 29.5, "zoellner"), (33.5, 30.5, "zoellner-laterne"), (41.5, 31.5, "schmuggler-flieht")): r.stelle("figur", x, y, rolle)
    for x, y, was in ((11.5, 26.5, "nebel"), (11.5, 24.5, "laterne"), (49.5, 10.5, "blitz"), (49.5, 14.5, "donner"), (32.5, 12.5, "glitzern"), (36.5, 28.5, "schatten"), (35, 29.5, "zolltor")): r.stelle("effekt", x, y, was)
    for nr, kid, name, rect, halt in SZENEN: r.stelle("szene", *_ufer(r, halt), nr, kid)
    for x, y in ((22.5, 15.6), (29.5, 18.5)): H.haengelaterne(r, x * T, y * T)
    for x, y in ((12.5, 20.5), (21.5, 20.5), (28.5, 20.5), (26.5, 30.5), (20.5, 33.5), (35.5, 25.5)): H.haengelaterne(r, x * T, y * T, 70, 0.8)
    return r


def _ufer(r, feld):
    """Naechstes begehbares Feld (Mitte) zu einem Feld der Fahrlinie: Dort haengt die Stelle szene"""
    fx, fy = feld
    c = min(((x, y) for y in range(r.h) for x in range(r.w) if r.g[y][x] in ".P"), key=lambda c: (c[0] - fx) ** 2 + (c[1] - fy) ** 2)
    return c[0] + 0.5, c[1] + 0.5
