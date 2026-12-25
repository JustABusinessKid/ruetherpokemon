"""Innenraeume D (v31, fuer die lebendige Welt): Fitnessraum, Personalbereich hinter La Sal und Lobby, Dach der Lobby.
Fuer keinen dieser Raeume gibt es einen Rundgang. Was belegt ist und was ausgedacht, steht je Raum im Docstring und in NOTES.md (v31)."""
import pal as P
from inroom import Room, Plan, T
import infurn as F, infurn2 as G

STEEL = (200, 204, 210)


def gym():
    """Fitnessraum (Hotelplan Nr. 10 „Gimnasio“, Gebaeude OSM 367057349 suedwestlich des Zentropia). Belegt: Lage und Umriss (Riegel
    15,6 x 4,5 m, Anbau 6 x 4,6 m nach Norden; OSM und Orthofoto), „Fully equipped gym“ mit Cardio und Kraft (Hotelseite). 1 Feld = 0,75 m.
    Nicht belegt (kein Rundgang, kein Foto von innen): welche Geraete wo stehen. Die Spinning-Raeder stehen laut Rundgang auf der
    ueberdachten Terrasse; die ist seit v25 Teil der Zentropia-Karte und bleibt dort."""
    p = Plan(23, 18, " ")
    p.r(12, 0, 19, 10, "#").r(13, 3, 18, 10, ".").t(13, 1, "MMMMMM")        # Anbau: Freihanteln vor der Spiegelwand
    p.r(0, 8, 11, 17, "#").r(20, 8, 22, 17, "#").r(12, 11, 19, 17, "#").r(1, 11, 21, 16, ".")
    p.t(1, 9, "·WW·WW·WW·V").t(20, 9, "A")
    # Cardio an der Fensterwand: Laufbaender, Crosstrainer, Raeder
    p.r(2, 11, 5, 12, "t").r(7, 11, 8, 12, "c").r(10, 11, 11, 12, "b")
    # Kraft: Hantelbaenke, Hantelregal an der Ostwand
    for x in (15, 17, 19): p.r(x, 13, x, 14, "p")
    p.t(20, 11, "rr").t(21, 16, "E")
    # Matten und Baelle, Handtuchtheke am Eingang
    p.t(2, 15, "mm").t(5, 15, "mm").t(8, 15, "o").t(1, 16, "o").t(14, 16, "qq")
    # Anbau
    p.t(13, 3, "RRRR").t(18, 3, "o").r(14, 5, 14, 6, "p").r(17, 5, 17, 6, "p").t(13, 8, "mm")
    p.t(4, 14, "1").t(17, 11, "2").t(16, 8, "3")
    p.exit(11)
    room = Room("Fitnessraum", str(p), floor="rubber", wall="white",
        walls={"M": dict(deco=G.picture("mirror", (200, 204, 210)), split=2), "W": dict(deco=G.window("garden", shaft=True), split=2),
               "V": dict(deco=G.picture("tv")), "A": dict(deco=G.picture("clock"))},
        legend={"t": dict(item=G.gym("tread")), "c": dict(item=G.gym("xtrain")), "b": dict(item=G.gym("bike")), "p": dict(item=G.gym("press")),
                "r": dict(item=G.gym("rack")), "R": dict(item=G.gym("rack")), "m": dict(item=G.gym("mat")), "o": dict(item=G.gym("ball")),
                "E": dict(item=F.kiosk("water")), "q": dict(item=F.counter("weave", (250, 248, 240), ["towels", "bottles"], hgt=12))},
        labels={"1": "Cardio", "2": "Kraft", "3": "Freihanteln"})
    room.zone("cardio", "Fitnessraum · Cardio", "fitness", (1, 11, 12, 16), "laufband")
    room.zone("kraft", "Fitnessraum · Kraft", "fitness", (13, 11, 21, 16), "hanteln")
    room.zone("freihanteln", "Fitnessraum · Freihanteln", "fitness", (13, 3, 18, 10), "hanteln", "spiegel")
    return room


def personal():
    """Personalbereich des Haupthauses: Kueche hinter La Sal, Spuelkueche, Anlieferung, Personalgang, Waescherei, Personalraum,
    Gepaeckraum mit Fundbuero, Treppenhaus aufs Dach. AUSGEDACHT: Gaeste sehen diese Raeume nie, es gibt weder Rundgang noch Plan.
    Belegt sind nur die Anschluesse: die Schwingtueren zur Kueche in der Rueckwand von La Sal (Rundgang Ei97nWBwGtF), der Lieferhof
    noerdlich des Hauses mit Zufahrt vom Parkplatz (Orthofoto), das Dachhaus an der Nordostseite (Orthofoto), Gepaeckaufbewahrung und
    Rezeption rund um die Uhr (Datenblatt). Alles dazwischen ist uebliche Hotel-Logistik, klein gehalten. 1 Feld = 1,25 m."""
    p = Plan(68, 24)                                    # rechts des Treppenhauses (ab Spalte 44) nur die obere Haelfte
    p.r(44, 16, 67, 23, " ")
    p.north(0, 67, 0).t(1, 1, "SSSSSS").t(22, 1, "HHHHH").t(28, 1, "LLLLLL").t(39, 1, "DD").t(45, 1, "YYY").t(49, 1, "LLL").t(61, 1, "Q·Q·SS")
    for x in (8, 14, 27, 36, 43, 53, 60): p.r(x, 0, x, 10, "#")
    p.wall(0, 9, 67, 10, gaps=[(4, 9), (4, 10), (11, 9), (11, 10), (20, 9), (20, 10), (21, 9), (21, 10), (31, 9), (31, 10), (39, 9), (39, 10), (47, 9), (47, 10), (56, 9), (56, 10), (63, 9), (63, 10)])
    p.wall(0, 14, 67, 15, gaps=[(10, 14), (10, 15), (11, 14), (11, 15), (27, 14), (27, 15), (37, 14), (37, 15), (38, 14), (38, 15)])
    for x in (23, 32, 43): p.r(x, 14, x, 23, "#")
    # Gepaeckraum · Fundbuero
    p.t(2, 6, "fff").t(1, 3, "g").t(3, 3, "g").t(5, 3, "g").t(7, 4, "c").t(7, 6, "c").t(6, 8, "y").t(2, 4, "1")
    # Lager
    p.t(9, 4, "aa").t(12, 4, "aa").t(9, 6, "aa").t(12, 6, "aa").t(13, 8, "k").t(10, 8, "2")
    # Waescherei
    p.t(15, 3, "WWWWWW").t(22, 5, "mmm").t(16, 6, "l").t(18, 7, "l").t(25, 3, "l").t(26, 7, "l").t(23, 8, "TTT").t(19, 5, "3")
    # Personalraum
    p.t(29, 5, "bbb").t(33, 6, "t").t(35, 3, "E").t(34, 3, "F").t(30, 7, "4")
    # Treppenhaus aufs Dach
    p.r(37, 3, 42, 5, "^").t(39, 2, "dd").t(42, 8, "K").t(38, 7, "5")
    # Personalgang, Tuer zur Lobby (Rezeption)
    p.v(0, 11, "ww").t(6, 11, "K").t(17, 11, "l").t(25, 13, "k").t(34, 13, "B").t(3, 12, "6").t(22, 12, "7")
    # Security-Buero, Vernehmungszimmer, Direktion mit Tresor (v34, AUSGEDACHT wie der ganze Bereich: fuer Fahndung, Verhoer und Coup)
    p.t(45, 4, "nnnnn").t(45, 7, "bbb").t(52, 4, "E").t(51, 7, "t").t(49, 8, "A")
    p.t(56, 6, "t").t(54, 8, "V").t(54, 3, "F").t(59, 3, "j").t(58, 8, "B")
    p.t(63, 5, "nnn").t(67 - 1, 3, "i").t(61, 3, "j").t(61, 7, "o").t(66, 8, "j").t(64, 7, "M").t(65, 12, "K").t(50, 12, "B")
    # Kueche hinter La Sal
    p.t(2, 16, "hhhhhhh").t(13, 16, "FFFFFFFF").t(4, 19, "sssss").t(13, 19, "sssss").t(1, 18, "u").t(20, 21, "OO").t(20, 22, "OO").t(16, 22, "C").t(7, 21, "8")
    # Spuelkueche
    p.t(24, 16, "uuu").t(25, 19, "sss").t(31, 20, "B").t(29, 22, "B").t(30, 16, "K").t(27, 21, "9")
    # Anlieferung mit Tor zum Lieferhof
    p.t(33, 16, "kk").t(33, 17, "k").t(40, 16, "BBB").t(42, 21, "k").t(33, 22, "y").v(43, 18, "vv").t(36, 20, "0")
    p.exit(11)
    room = Room("Personalbereich · Küche La Sal", str(p), floor="grey", wall="white", exit_to="la-sal",
        floors={"^": "stairs"},
        walls={"S": dict(deco=G.shelf("goods", (176, 150, 110)), split=2), "H": dict(deco=G.shelf("towels", (236, 236, 232))), "L": dict(deco=G.lockers(), split=2),
               "Q": dict(deco=G.picture("sea")), "Y": dict(deco=G.picture("screen")), "D": dict(deco=G.door((150, 154, 162), "wood"), split=2), "d": dict(enter="dach-lobby", name="Treppe aufs Dach"),
               "w": dict(enter="lobby-palace", name="Lobby"), "v": dict(enter="out", at=(-132, -180), name="Lieferhof")},
        legend={"f": dict(item=F.counter("wood", (236, 228, 210), ["papers", "monitor", "papers"], hgt=13)), "g": dict(item=G.roomitem("luggage")),
                "c": dict(item=F.cases(3)), "y": dict(item=F.trolley()), "a": dict(item=G.gondola("snacks", (176, 150, 110))), "k": dict(item=G.roomitem("crates")),
                "W": dict(item=G.roomitem("washer")), "m": dict(item=G.roomitem("mangle")), "l": dict(item=G.roomitem("linen")),
                "T": dict(item=F.counter("white", (250, 250, 248), ["towels", "towels", "towels"], hgt=12)),
                "b": dict(item=G.bench((150, 154, 162))), "t": dict(item=F.table("square", (226, 226, 220), chairc=(90, 94, 102), guests=0, sets=False)),
                "E": dict(item=F.kiosk("water")), "K": dict(item=G.roomitem("hkcart")), "B": dict(item=G.roomitem("bin")),
                "h": dict(item=G.kitchen("stove")), "F": dict(item=G.kitchen("fridge")), "s": dict(item=G.kitchen("steel")), "u": dict(item=G.kitchen("sink")),
                "O": dict(item=F.oven()), "C": dict(item=G.cart("bread")), "n": dict(item=F.counter("wood", (226, 226, 220), ["monitor", "papers", "monitor"], hgt=13)),
                "i": dict(item=G.roomitem("safe")), "j": dict(item=F.plant("palm")), "o": dict(item=F.armchair((120, 40, 50), guests=0))},
        labels={"1": "Gepäckraum · Fundbüro", "2": "Lager", "3": "Wäscherei", "4": "Personalraum", "5": "Treppe aufs Dach", "6": "Personalgang", "7": "Nur für Personal",
                "8": "Küche La Sal", "9": "Spülküche", "0": "Anlieferung", "A": "Security-Büro", "V": "Vernehmung", "M": "Direktion"})
    G.hood(room, 2, 16, 8, 16, (176, 182, 190))
    for zid, name, rect, tags in (
            ("fundbuero", "Gepäckraum · Fundbüro", (1, 3, 7, 8), ("fundbuero", "gepaeck")), ("lager", "Lager", (9, 3, 13, 8), ("vorrat",)),
            ("waescherei", "Wäscherei", (15, 3, 26, 8), ("waesche",)), ("personalraum", "Personalraum", (28, 3, 35, 8), ("pause", "spinde")),
            ("treppenhaus", "Treppe aufs Dach", (37, 3, 42, 8), ("treppe",)), ("gang", "Personalgang", (1, 11, 42, 13), ("gang",)),
            ("kueche", "Küche La Sal", (1, 16, 22, 22), ("kueche",)), ("spuelkueche", "Spülküche", (24, 16, 31, 22), ("kueche",)),
            ("anlieferung", "Anlieferung", (33, 16, 42, 22), ("anlieferung", "muell")), ("security", "Security-Büro", (44, 3, 52, 8), ("wache",)),
            ("vernehmung", "Vernehmungszimmer", (54, 3, 59, 8), ("wache",)), ("direktion", "Direktion", (61, 3, 66, 8), ("direktion", "tresor"))):
        room.zone(zid, name, "personal", rect, "verboten", *tags)
    # Plaetze des Personals (ohne gemalte Figuren: die Welt besetzt sie) und der Katze, die an der Anlieferung auf Reste wartet
    for x, y, rolle in ((3.5, 5.6, "fundbuero"), (5.5, 18.4, "koch"), (14.5, 18.4, "koch"), (10.5, 17.5, "kuechenchef"), (26.5, 17.5, "spueler"), (17.5, 4.6, "waescherei"),
                        (24.5, 7.4, "waescherei"), (32.5, 5.5, "pause"),
                        (47.5, 5.6, "wache"), (50.5, 6.4, "wache"), (57.6, 4.6, "verhoer"), (64.5, 4.4, "direktor")):
        room.spot("personal", x * T, y * T, rolle)
    room.spot("katze", 41.5 * T, 19.5 * T); room.spot("katze", 39.5 * T, 17.5 * T)
    return room


def dach_lobby():
    """Dach des Haupthauses ueber Lobby und La Sal, nach dem Orthofoto (PNOA) im Raster 1,25 m, um 90 Grad gedreht (Norden der Karte =
    Suedwestkante des Dachs): Kiesdach 37 x 35 m, weisser Wartungsstreifen mit der Reihe der Klimageraete an der Suedwestkante, rund 25
    Luefterhauben (Lage aus dem Orthofoto abgelesen), Lichthof 10 x 18 m mitten im Dach, weisse Schuessel, im Suedosten tiefer das Glas-
    und Solardach ueber der Halle, an der Nordostkante das Dachhaus. Belegt: Umriss und Aufbauten. AUSGEDACHT: dass man durch das
    Dachhaus hinaufkommt (Treppe im Personalbereich) und dass man hier herumlaufen darf."""
    p = Plan(38, 31, " ")
    p.r(8, 0, 37, 30, "e").r(9, 1, 36, 29, ":").r(9, 1, 36, 3, "=")          # Attika, Kies, weisser Wartungsstreifen
    p.r(0, 0, 8, 15, "e").r(1, 1, 7, 14, "g")                                # tiefer: Glas- und Solardach ueber der Halle
    p.r(14, 16, 28, 24, "e").r(15, 17, 27, 23, "T")                          # Lichthof
    for x in range(10, 36, 3): p.t(x, 1, "a")
    # Luefterhauben: im gedrehten Orthofoto (Raster 2,5 m, Zelle u/v) abgelesen, Feld = ((18,5 - v) * 2 + 9, (u - 10,5) * 2 + 1)
    vents = [(35, 9), (33, 12), (33, 15), (34, 16), (30, 9), (31, 12), (29, 14), (35, 22), (35, 24), (35, 28), (32, 19), (32, 27), (31, 26), (25, 13),
             (24, 10), (21, 10), (22, 13), (18, 11), (17, 14), (15, 11), (12, 12), (21, 27), (19, 27), (12, 26), (11, 28), (10, 21), (27, 27), (27, 28)]
    for x, y in vents:
        if p.g[y][x] == ":": p.t(x, y, "v")
    p.t(12, 7, "d").r(0, 16, 7, 30, " ").r(12, 30, 23, 30, "#").t(14, 28, "1").t(22, 6, "2").t(11, 16, "3").t(31, 21, "4")
    p.r(15, 28, 17, 29, ":").exit(17)
    room = Room("Dach der Lobby", str(p), floor="gravel", wall="white", exit_to="personal",
        floors={":": "gravel", "=": "roofwhite", "g": "glassroof", "T": "tiefe"},
        walls={"e": dict(style="lowwall")},
        legend={"a": dict(item=G.roof("ac"), floor="roofwhite"), "v": dict(item=G.roof("vent"), floor="gravel"), "d": dict(item=G.roof("dish"), floor="gravel")},
        labels={"1": "Dachhaus · Treppe", "2": "Klimageräte", "3": "Glasdach der Halle", "4": "Lichthof"})
    room.zone("klimageraete", "Dach · Klimageräte", "dach", (9, 1, 36, 3), "verboten", "technik")
    room.zone("lichthof", "Dach · am Lichthof", "dach", (13, 15, 29, 25), "verboten", "aussicht")
    room.zone("glasdach", "Dach · Blick aufs Glasdach der Halle", "dach", (9, 4, 12, 16), "verboten", "aussicht")
    for x, y in ((9.5, 9.5), (36.5, 12.5), (20.5, 15.6), (33.5, 29.4), (9.5, 22.5)): room.spot("moewe", x * T, y * T)      # auf der Attika
    for x, y in ((13.5, 2.5), (25.5, 2.5), (34.5, 2.5)): room.spot("gecko", x * T, y * T)                                  # an den warmen Klimageraeten
    for x, y in ((9.5, 6.5), (13.5, 20.5), (29.5, 20.5), (36.5, 20.5)): room.spot("aussicht", x * T, y * T)
    return room


def build():
    return {"gym": gym, "personal": personal, "dach-lobby": dach_lobby}
