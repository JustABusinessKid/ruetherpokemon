"""Innenraeume B: Zentropia, Xtra Time, First, Wine (nach den 3D-Rundgaengen); Kongress (offizieller Plan); Portofino, Savina, Shop, Kinderclub,
Strandclubs (kein Rundgang: nach Fotos)."""
import pal as P
from inroom import Room, Plan, T
import infurn as F, infurn2 as G


def kongress():
    """Massstaeblich nach dem Tagungsplan: 47,5 x 14,6 m, Saele von West nach Ost 19,0 / 4,8 / 4,8 / 4,5 / 14,4 m; davor Foyer und Oval-Terrasse."""
    p = Plan(44, 28)
    p.north(0, 43, 0)
    for x in (16, 21, 26, 31): p.r(x, 0, x, 14, "#")
    p.t(4, 1, "SSSSSSSSS").t(18, 1, "VV").t(23, 1, "VV").t(28, 1, "VV").t(34, 1, "SSSSSSS").t(1, 1, "K").t(15, 1, "K")
    # Es Vedrà: Podium, Stuhlreihen mit Mittelgang
    p.t(2, 4, "L").t(13, 4, "f")
    p.r(2, 6, 7, 11, "s").r(9, 6, 14, 11, "s").t(8, 12, "1")
    # drei kleine Saele in U-Form
    for i, x in enumerate((17, 22, 27)):
        p.t(x, 5, "uuuu").v(x, 6, "uuuu").v(x + 3, 6, "uuuu").t(x + 1, 3, "f" if i != 1 else "·").t(x + 1, 11, "234"[i])
    # Formentera: runde Tische
    p.lattice(33, 5, 41, 11, 3, 3, "r").t(42, 4, "f").t(36, 12, "5")
    # Trennwand zum Foyer mit Tueren
    p.wall(0, 13, 43, 14, gaps=[(8, 13), (8, 14), (9, 13), (9, 14), (19, 13), (19, 14), (24, 13), (24, 14), (29, 13), (29, 14), (37, 13), (37, 14), (38, 13), (38, 14)])
    p.t(3, 13, "AA").t(11, 13, "DD").t(33, 13, "AA").t(40, 13, "DD")
    # Foyer
    p.r(1, 15, 42, 18, ",")
    p.t(3, 15, "qqqqq").t(3, 16, "··6").t(12, 17, "R").t(15, 16, "H").t(22, 16, "H").t(27, 17, "R").t(31, 15, "ccccccc").t(40, 17, "P").t(1, 17, "P").t(18, 18, "o").t(26, 18, "o").t(34, 18, "o").t(10, 18, "o")
    # Glasfront (die Oval-Terrasse davor liegt auf der Aussenkarte)
    p.cut(20, "g")
    p.exit(22)
    room = Room("Kongresszentrum", str(p), floor="oak", wall="orange",
        floors={",": "sandcarpet", ":": "paving", "^": "grass"},
        walls={"S": dict(deco=G.picture("screen")), "V": dict(deco=G.picture("tv")), "K": dict(deco=G.door((26, 26, 30), "curtain")), "A": dict(deco=G.picture("abstract")),
               "E": dict(deco=G.door((190, 150, 100), "wood")), "D": dict(deco=G.picture("plan")), "g": dict(style="glass"), "e": dict(style="hedge")},
        legend={"L": dict(item=G.stand("lectern")), "f": dict(item=G.stand("flip")), "s": dict(item=G.seats((226, 210, 180)), walk=True),       # v31: zwischen den Stuhlreihen kann man gehen
                "u": dict(item=F.table("square", (236, 224, 200), chairc=(226, 150, 96), guests=0.5, sets=False)),
                "r": dict(item=F.table("round", cloth=(255, 255, 255), chairc=(226, 210, 180), guests=0.5, deco="number")),
                "q": dict(item=F.counter("white", (250, 250, 250), ["papers", "monitor", "flowers"], staff=2)), "R": dict(item=G.stand("rollup")),
                "H": dict(item=G.stand("hightable")), "c": dict(item=F.counter("wood", (250, 250, 250), ["coffee", "cake", "juice", "fruit", "glasses"], staff=1)),
                "P": dict(item=F.plant("palm")), "o": dict(item=F.lamp("disc"), walk=True), "h": dict(item=G.stand("hightable")),
                "y": dict(item=G.tree("olive", 30), floor="paving"), "w": dict(item=G.parasol("white", 24), floor="paving")},
        labels={"1": "Es Vedrà · 278 m²", "2": "Sa Conillera", "3": "Tagomago", "4": "S'Espalmador", "5": "Formentera · 210 m²", "6": "Anmeldung", "7": "Oval-Terrasse"})
    room.zone('es-vedra', 'Saal Es Vedrà', 'saal', (1, 3, 15, 12), 'buehne', 'stuhlreihen', 'leinwand')
    room.zone('sa-conillera', 'Saal Sa Conillera', 'saal', (17, 3, 20, 12), 'u-form')
    room.zone('tagomago', 'Saal Tagomago', 'saal', (22, 3, 25, 12), 'u-form')
    room.zone('s-espalmador', "Saal S'Espalmador", 'saal', (27, 3, 30, 12), 'u-form')
    room.zone('formentera', 'Saal Formentera', 'saal', (32, 3, 42, 12), 'runde-tische', 'leinwand')
    room.zone('foyer', 'Kongress · Foyer', 'halle', (1, 13, 42, 18), 'anmeldung', 'kaffee')
    room.spot("buehne", 8.5 * T, 4.5 * T, "podium")
    return room


def spa():
    """Zentropia, massgetreu nach der vergroesserten Draufsicht des Rundgangs YnXr3tVjmTP im Raster 0,75 m je Feld (Liege = 2 m als Mass):
    Empfang 7,5 x 5 m mit Eingang von Sueden, Glastisch-Sitzgruppe links, rundem Holztisch und Regal rechts, kleinem Tresen; dahinter
    hinter Glas die schmale Beckenhalle ueber die ganze Breite (17 x 2,4 m), oestlich des Empfangs der Ruheraum mit drei S-Liegen und das
    Tauchbecken, davor der Flur mit Bank zum Ostflur; dort oben Whirlpool-Raum und zwei Behandlungsraeume. Spinning-Raum: kein Rundgang."""
    p = Plan(35, 27, " ")
    # ---- Ostflur, Behandlungsraeume, Whirlpool
    p.r(13, 0, 27, 26, "#").r(24, 3, 25, 25, ".")
    p.r(14, 3, 17, 5, ".").r(19, 3, 22, 5, ".").r(14, 6, 23, 6, ".").t(14, 1, "·I··").t(19, 1, "·I··")
    for x in (14, 19): p.v(x + 1, 3, "MM").t(x + 3, 3, "q").t(x, 5, "d" if x == 14 else "k")
    p.t(16, 6, "7").r(19, 9, 22, 12, ";").r(20, 10, 21, 11, "U").t(23, 10, ".").t(19, 12, "k").t(22, 9, "4")
    # ---- Beckenhalle
    p.r(0, 11, 23, 17, "#").r(1, 14, 22, 16, ";").t(1, 12, "·WWWW·WWWW·WWWW···").r(19, 11, 22, 13, "#")
    p.r(2, 14, 20, 15, "w").t(4, 16, "o").t(9, 16, "o").t(13, 16, "o").t(16, 16, "LL").t(19, 16, "LL").t(11, 16, "2").t(23, 15, ".")
    # ---- Empfang, Ruheraum, Tauchbecken, Flur
    p.r(0, 17, 23, 26, "#").r(24, 17, 25, 25, ".").r(1, 18, 10, 24, ".").r(12, 18, 18, 20, ".").r(20, 18, 22, 20, ";").r(12, 22, 23, 23, ".")
    p.r(1, 17, 22, 17, "G").t(8, 17, "NN").t(5, 17, "..").t(15, 17, ".").r(12, 21, 22, 21, "G").t(13, 21, ".").t(21, 21, ".").t(11, 22, ".").t(11, 23, ".")
    p.v(4, 19, "tt").t(7, 18, "k").t(9, 20, "T").t(7, 22, "rr").t(2, 24, "a").t(8, 24, "a").t(9, 18, "C").t(3, 22, "1")
    p.t(12, 18, "q").t(14, 18, "LL").t(16, 19, "LL").t(14, 20, "LL").t(17, 18, "3").r(20, 19, 22, 20, "c").t(20, 18, "R")
    p.t(13, 23, "k").t(16, 23, "BB").t(19, 23, "k").t(22, 22, "h")
    # ---- Spinning-Raum
    p.r(26, 15, 34, 25, "#").r(27, 18, 33, 24, "=").t(27, 16, "·WWW·W·").t(26, 21, "=")
    p.t(28, 19, "iiii").t(28, 22, "iiii").t(33, 19, "z").t(33, 24, "E").t(30, 24, "8")
    # ---- v31 Umkleide, Sauna, Dampfbad am Ostflur. Belegt ist nur, dass es sie gibt (Hotelseite: „Sauna & Turkish bath“); im Rundgang
    # sind sie nicht zu sehen, Lage und Einrichtung sind ausgedacht (in den freien Block noerdlich des Spinning-Raums gesetzt).
    p.r(26, 0, 34, 14, "#").r(28, 3, 33, 6, ".").r(26, 5, 27, 5, ".").t(28, 1, "PPPP")
    p.r(28, 7, 30, 8, "V").r(32, 7, 33, 8, "Y").v(29, 7, "..").v(32, 7, "..").r(28, 9, 30, 13, "+").r(32, 9, 33, 13, "~")
    p.t(30, 5, "BB").t(33, 3, "H").t(33, 5, "H").t(29, 3, "5").r(28, 12, 30, 13, "j").t(28, 9, "J").t(30, 10, "6").v(33, 10, "yyy").t(32, 11, "9")
    p.g[25][5] = "x"
    room = Room("Zentropia Spa · Gym", str(p), floor="stone", wall="white",
        floors={"_": "paving", "=": "darkwood", ";": "travertine", "+": "wood", "~": "bath"},
        walls={"N": dict(deco=G.shelf("products", (240, 236, 228), lit=True)), "A": dict(deco=G.picture("abstract")), "Q": dict(deco=G.picture("clock")),
               "W": dict(deco=G.window("garden", shaft=True)), "I": dict(deco=G.door(kind="niche"), split=1), "X": dict(style="stonewall"), "G": dict(style="glass"), "e": dict(style="hedge"),
               "P": dict(deco=G.lockers((176, 150, 110)), split=2), "V": dict(style="sauna"), "Y": dict(style="tile")},
        legend={"r": dict(item=F.counter("weave", (250, 248, 240), ["towels", "monitor", "towels", "flowers"], staff=2, role="spa")),
                "k": dict(item=F.plant("cactus")), "K": dict(item=G.tree("palm", 28), floor="paving"), "C": dict(item=F.column((150, 150, 150), "stone")),
                "t": dict(item=F.table("square", (206, 226, 232), chairc=(40, 40, 46), style="rattan", guests=0.4, sets=False)), "T": dict(item=F.table("round", (176, 126, 78), chairc=(40, 40, 46), style="rattan", guests=0.4, sets=False)),
                "a": dict(item=F.armchair((120, 190, 200), 0.2)), "B": dict(item=G.bench((196, 150, 100))), "g": dict(item=F.who("robe")), "d": dict(item=F.who("spa")), "h": dict(item=F.who("robe", 2)),
                "w": dict(item=G.water((90, 206, 214), (232, 216, 184), people=0.06), floor="travertine"), "c": dict(item=G.water((150, 226, 240), (232, 216, 184), "cold"), floor="travertine"),
                "R": dict(item=G.rail(), floor="travertine"), "o": dict(item=F.lamp("cloud"), walk=True),
                "L": dict(item=G.slounger(0.5), split=2), "S": dict(item=G.shower(), floor="paving"),
                "O": dict(item=G.water((110, 216, 236), (150, 146, 138), people=0.05), floor="paving"), "b": dict(item=G.piece("blade"), floor="paving", split=1),
                "u": dict(item=G.parasol("grey", 26), floor="paving"), "D": dict(item=G.daybed(), floor="paving"),
                "M": dict(item=G.massage()), "q": dict(item=F.counter("dark", (104, 64, 40), ["towels", "flowers", "bottles"], hgt=12)), "U": dict(item=G.water((240, 250, 252), (250, 250, 250), "cold")),
                "i": dict(item=G.gym("spin"), floor="darkwood"), "z": dict(item=F.who("anim"), floor="darkwood"), "E": dict(item=F.kiosk("water"), floor="darkwood"),
                "H": dict(item=G.shower(), floor="bath"), "j": dict(item=G.sauna("bench"), floor="wood"), "J": dict(item=G.sauna("stove"), floor="wood"),
                "y": dict(item=G.bench((226, 236, 240)), floor="bath")},
        labels={"1": "Empfang Zentropia", "2": "Beckenhalle", "3": "Ruheraum · Tauchbecken", "4": "Whirlpool", "7": "Behandlungsräume", "8": "Spinning",
                "5": "Umkleide · Duschen", "6": "Sauna", "9": "Dampfbad"})
    room.zone('empfang', 'Zentropia · Empfang', 'rezeption', (1, 18, 10, 24), 'empfang', 'handtuecher')
    room.zone('beckenhalle', 'Zentropia · Beckenhalle', 'pool', (1, 14, 22, 16), 'becken', 'liegen')
    room.zone('ruheraum', 'Zentropia · Ruheraum', 'ruhe', (12, 18, 18, 20), 'liegen')
    room.zone('tauchbecken', 'Zentropia · Tauchbecken', 'pool', (19, 18, 22, 20), 'eisbad')
    room.zone('flur', 'Zentropia · Flur', 'halle', (11, 21, 25, 24), 'bank')
    room.zone('ostflur', 'Zentropia · Ostflur', 'halle', (23, 3, 27, 20), 'gang')
    room.zone('whirlpool', 'Zentropia · Whirlpool', 'pool', (19, 9, 22, 12), 'jacuzzi')
    room.zone('behandlung-1', 'Zentropia · Behandlungsraum 1', 'behandlung', (14, 3, 17, 5), 'massage')
    room.zone('behandlung-2', 'Zentropia · Behandlungsraum 2', 'behandlung', (19, 3, 22, 5), 'massage')
    room.zone('spinning', 'Spinning-Terrasse', 'fitness', (27, 18, 33, 24), 'spinning')
    room.zone('umkleide', 'Zentropia · Umkleide und Duschen', 'umkleide', (28, 3, 33, 6), 'spinde', 'duschen')
    room.zone('sauna', 'Zentropia · Sauna', 'sauna', (28, 9, 30, 13), 'sauna')
    room.zone('dampfbad', 'Zentropia · Dampfbad', 'sauna', (32, 9, 33, 13), 'dampfbad')
    return room


def shop(name="Boutique · Gift Shop", wi=False):
    p = Plan(20, 15)
    p.north(0, 19, 0, "SSSSSS·FF·SSSSSS·MM")
    p.t(2, 4, "aaaa").t(2, 7, "bbbb").t(2, 10, "cccc").t(8, 4, "aaaa" if not wi else "cccc").t(8, 7, "dddd")
    p.t(14, 4, "h").t(16, 4, "m").t(14, 7, "s").t(17, 7, "s").t(15, 9, "k").t(17, 10, "k").t(7, 10, "1")
    p.t(13, 12, "rrrr").t(1, 12, "P").t(18, 3, "m").t(10, 9, "g").t(5, 6, "g").t(16, 6, "2")
    if not wi: p.t(0, 8, "L")                       # Tuer zur Lobby (Shop liegt an deren Rueckwand links)
    p.exit(9)
    room = Room(name, str(p), floor="stone" if not wi else "wood", wall="cream" if not wi else "white",
        walls={"S": dict(deco=G.shelf("goods", (236, 228, 210))), "F": dict(deco=G.fridge("drinks")), "M": dict(deco=G.door((64, 176, 170), "curtain")), "L": dict(enter="lobby-palace", name="Lobby")},
        legend={"a": dict(item=G.gondola("goods")), "b": dict(item=G.gondola("sun")), "c": dict(item=G.gondola("snacks")), "d": dict(item=G.gondola("toys")),
                "h": dict(item=G.clothes("round")), "m": dict(item=G.clothes("mannequin")), "s": dict(item=G.clothes("spinner")), "k": dict(item=G.clothes("basket")),
                "r": dict(item=F.counter("white", (250, 246, 236), ["register", "papers", "flowers"], staff=1)), "P": dict(item=F.plant("palm")), "g": dict(item=F.who("guest"))},
        labels={"1": name.split(" · ")[0], "2": "Strandmode · Hüte"})
    room.zone('kasse', 'Shop · Kasse', 'kasse', (12, 11, 17, 13), 'kasse')
    room.zone('regale', 'Shop · Regale', 'shop', (1, 3, 12, 10), 'regale', 'snacks', 'sonnencreme')
    room.zone('mode', 'Shop · Strandmode und Hüte', 'shop', (13, 3, 18, 10), 'mode', 'huete')
    return room


def kids():
    """Baby Club (1–3), Mini Club und Junior Club mit Kino und Konsolen-Lounge; draussen Spielterrasse."""
    p = Plan(40, 24)
    p.north(0, 39, 0)
    for x in (12, 26): p.r(x, 0, x, 15, "#")
    p.r(12, 9, 12, 10, ".").r(26, 9, 26, 10, ".")
    # Baby Club
    p.r(1, 3, 11, 14, ";").t(2, 1, "TTTT").t(8, 1, "W").t(9, 1, "W")
    p.t(2, 4, "cc").t(5, 4, "cc").r(8, 5, 10, 7, "b").t(2, 8, "kk").t(2, 11, "ll").t(6, 11, "o").t(9, 12, "a").t(5, 8, "1").t(6, 13, "n")
    # Mini Club
    p.t(14, 1, "TTTTT").t(21, 1, "WW").t(23, 1, "D")
    p.r(13, 3, 25, 14, ":")
    p.r(14, 5, 15, 6, "t").r(18, 5, 19, 6, "t").r(22, 5, 23, 6, "t").r(14, 10, 16, 12, "b").r(19, 10, 20, 12, "s").t(23, 10, "e").t(24, 12, "e").t(22, 13, "M").t(18, 8, "2").t(21, 8, "a").t(16, 8, "n").t(24, 8, "n")
    # Junior Club: Kino und Konsolen
    p.r(27, 3, 38, 14, ",").t(28, 1, "SSSSS").t(35, 1, "VV")
    p.t(28, 5, "q·q·q").t(29, 7, "q·q·q").t(28, 9, "3").t(35, 4, "gg").t(35, 7, "gg").t(34, 10, "ffff").t(34, 12, "u").t(36, 12, "u").t(28, 12, "ff").t(31, 11, "j").t(32, 13, "j")
    # Vorraum mit Empfang und Maskottchen
    p.wall(0, 15, 39, 16, gaps=[(6, 15), (6, 16), (19, 15), (19, 16), (32, 15), (32, 16)]).t(9, 15, "PP").t(14, 15, "HHH").t(23, 15, "PP").t(35, 15, "H")
    p.t(15, 18, "rrrr").t(22, 19, "X").t(2, 18, "ff").t(2, 20, "u").t(4, 20, "u").t(36, 18, "Z").t(30, 19, "a").t(10, 20, "n").t(26, 21, "n").t(12, 19, "4")
    p.exit(20)
    room = Room("Baby · Mini · Junior Club", str(p), floor="wood", wall="kids",
        floors={";": "mats", ":": "mats", ",": "slate"},
        walls={"T": dict(deco=G.shelf("toys", (250, 250, 250))), "W": dict(deco=G.window("garden")), "D": dict(deco=G.picture("board", (250, 200, 60))),
               "S": dict(deco=G.picture("screen")), "V": dict(deco=G.picture("tv")), "P": dict(deco=G.picture("abstract")), "H": dict(deco=G.picture("photo"), split=1)},
        legend={"c": dict(item=G.kids("crib")), "b": dict(item=G.kids("ballpit")), "k": dict(item=G.kids("kitchen")), "l": dict(item=G.kids("blocks")),
                "o": dict(item=F.pouf((250, 150, 60), "beanbag")), "a": dict(item=F.who("anim")), "n": dict(item=F.who("guest", kid=True)), "t": dict(item=G.kids("table")),
                "s": dict(item=G.kids("slide")), "e": dict(item=G.kids("easel")), "M": dict(item=G.kids("mascot")),
                "q": dict(item=F.pouf((250, 150, 60), "beanbag")), "g": dict(item=G.kids("console")), "f": dict(item=F.sofa((60, 62, 70), (250, 150, 60), face="n")),
                "u": dict(item=F.pouf((250, 150, 60), "beanbag")), "j": dict(item=F.who("guest", kid=True)),
                "r": dict(item=F.counter("teal", (250, 250, 250), ["papers", "monitor", "flowers"], staff=1, role="anim")), "X": dict(item=G.kids("mascot")), "Z": dict(item=F.kiosk("water"))},
        labels={"1": "Baby Club · 1 bis 3", "2": "Mini Club", "3": "Junior Club · Kino", "4": "Anmeldung"})
    room.zone('baby-club', 'Baby Club', 'kinderclub', (1, 3, 11, 14), 'kinder', 'baby')
    room.zone('mini-club', 'Mini Club', 'kinderclub', (13, 3, 25, 14), 'kinder', 'basteln', 'rutsche')
    room.zone('junior-club', 'Junior Club · Kino und Konsolen', 'kinderclub', (27, 3, 38, 14), 'jugend', 'kino', 'konsole')
    room.zone('anmeldung', 'Kinderclub · Anmeldung', 'rezeption', (1, 15, 38, 22), 'anmeldung', 'maskottchen')
    return room


def beachclub(name, style):
    """Nassau Tanit und Beachouse. Umriss nach den Daechern im Orthofoto (1 Feld = 1,25 m); Ausstattung ohne Quelle (kein Rundgang, kein Plan).
    tanit: Halle unter dem Solardach 25 x 10 m, davor die ueberdachte Terrasse 25 x 6 m, Zugang vom Strand ueber den Sandweg in der Mitte.
    beachouse: weisses Zeltdach, Halle 30 x 10 m, dahinter mittig der Kuechen- und Bartrakt 14 x 9 m, Zugang ueber den Holzsteg."""
    if style == "tanit":
        p = Plan(22, 17)
        p.north(0, 21, 0, "·SSSSSSS·E·KKKKK·AA·")
        p.t(2, 4, "bbbbbbb").t(18, 4, "dd").v(1, 6, "sss").t(2, 7, "f").t(2, 9, "f")
        p.lattice(5, 7, 19, 9, 3, 2, "t").t(11, 5, "1").t(10, 10, "2")
        for x in (1, 5, 9, 12, 16, 20): p.t(x, 11, "C")
        p.lattice(2, 13, 20, 15, 3, 2, "t").t(4, 12, "o").t(17, 12, "o").t(15, 14, "3")
        p.r(9, 13, 11, 15, ".").exit(10)
    else:
        p = Plan(26, 19, " ")
        p.r(6, 0, 18, 8, "#").r(7, 3, 17, 8, ".").t(7, 1, "·SSSSS·E·KK").t(8, 4, "bbbbbbb").t(16, 4, "dd")
        p.r(0, 6, 25, 18, "#").r(1, 9, 24, 17, ".").r(7, 6, 17, 8, ".").t(1, 7, "·WW·").t(20, 7, "·WW·")
        p.lattice(2, 10, 17, 16, 3, 3, "t").v(24, 10, "sss").t(23, 11, "f").t(21, 14, "y").t(23, 14, "y").t(21, 16, "y").t(23, 16, "y")
        p.t(12, 7, "1").t(9, 12, "2").t(22, 13, "3").t(5, 12, "o").t(15, 12, "o")
        p.r(10, 15, 12, 17, ".").exit(11)
    col = {"nassau": ((252, 250, 244), (120, 190, 200)), "tanit": ((252, 250, 244), (226, 120, 90)), "beachouse": ((236, 220, 190), (150, 170, 120))}[style]
    room = Room(name, str(p), floor="deck", wall={"nassau": "white", "tanit": "bamboo", "beachouse": "slat"}[style],
        floors={"=": "deck", ":": "sand", "~": "sea"},
        walls={"K": dict(deco=G.passthru()), "E": dict(deco=G.door((190, 150, 100), "swing")), "S": dict(deco=G.shelf("bottles", (150, 110, 70), lit=True)), "A": dict(deco=G.picture("abstract")),
               "W": dict(deco=G.window("garden", shaft=False)), "e": dict(style="bamboo")},
        legend={"b": dict(item=F.counter("bamboo" if style != "nassau" else "white", (250, 246, 236), ["taps", "bottles", "glasses", "ice", "fruit"], stools="s", stoolc=(190, 150, 100), staff=3, sit=0.6)),
                "I": dict(item=F.island("wood" if style != "nassau" else "white", (250, 246, 236), stoolc=(190, 150, 100), staff=2)), "d": dict(item=G.dj()),
                "s": dict(item=F.sofa(col[0], col[1], face="e", guests=0.5)), "f": dict(item=F.table("round", (190, 150, 100), seats=0, guests=0, deco="candle", sets=False)),
                "t": dict(item=F.table("round" if style != "beachouse" else "square", (190, 150, 100) if style != "nassau" else None, cloth=(255, 255, 255) if style == "nassau" else None,
                                       chairc=(206, 170, 110), style="rattan", guests=0.7, deco="candle")),
                "o": dict(item=F.lamp("rattan" if style != "nassau" else "globe"), walk=True), "y": dict(item=G.gym("mat"), floor="deck"),
                "D": dict(item=G.daybed(col[0], (190, 150, 100), canopy=style != "beachouse"), floor="sand"), "L": dict(item=G.lounger(0.6, robe=False, frame=(190, 150, 100)), floor="sand"),
                "u": dict(item=G.parasol("straw" if style == "beachouse" else "white", 22), floor="sand"), "T": dict(item=G.torch(), floor="sand"),
                "Y": dict(item=G.tree("palm", 34), floor="sand"), "g": dict(item=F.who("guest"), floor="sand"), "C": dict(item=F.column((236, 228, 210)))},
        labels={"1": name, "2": "Restaurant", "3": "Terrasse" if style == "tanit" else "Yoga"})
    if style == "tanit":
        room.zone('bar', 'Nassau Tanit · Bar', 'bar', (1, 3, 20, 6), 'bar', 'dj')
        room.zone('restaurant', 'Nassau Tanit · Restaurant', 'restaurant', (1, 7, 20, 10), 'tische')
        room.zone('terrasse', 'Nassau Tanit · überdachte Terrasse', 'terrasse', (1, 11, 20, 15), 'tische', 'meerblick')
    else:
        room.zone('bar', 'Beachouse · Bar', 'bar', (7, 3, 17, 8), 'bar', 'dj')
        room.zone('restaurant', 'Beachouse · Restaurant', 'restaurant', (1, 9, 19, 17), 'tische')
        room.zone('yoga', 'Beachouse · Yoga-Deck', 'fitness', (20, 9, 24, 17), 'yoga', 'lounge')
    return room


def nassau():
    """Nassau Beach Club. Umriss nach dem Orthofoto (1 Feld = 1,25 m): Halle unter dem Solardach 25 x 11 m, davor das weisse Sonnensegel
    33 x 8 m als Terrasse zum Strand, im Westen der Pergola-Anbau 5 x 10 m; die Kueche liegt dahinter unter dem Ziegeldach. Ausstattung nach
    Pressefotos und Beschreibungen: blau-weisse Fliesenwand mit dem Neonschriftzug, marineblaue Polsterbank, Holztische mit beigen Stuehlen,
    Teakdeck, grosse Bar, Sushi-Bar, Lounge mit DJ, Boutique, geschnitzter Buddha am Eingang. Wo genau was steht, ist nicht belegt."""
    p = Plan(28, 19, " ")
    p.r(5, 0, 26, 11, "#").r(6, 3, 25, 11, ".").t(6, 1, "·SSSSSSSS·E·KKKKK·A·")
    p.r(0, 2, 5, 18, "#").r(1, 5, 4, 11, ".").t(1, 3, "·MM·").t(5, 8, ".").t(5, 9, ".")
    p.r(0, 12, 27, 18, "#").r(1, 12, 26, 17, ".").r(27, 11, 27, 18, "#")
    for x in (6, 10, 18, 22, 25): p.t(x, 12, "C")
    # Bar, Sushi-Bar, Polsterbank, Boutique
    p.t(7, 4, "bbbbbbbb").t(18, 4, "uuuuu").v(25, 6, "wwwww").t(24, 7, "f").t(24, 9, "f").t(24, 4, "h").t(25, 4, "m")
    p.lattice(8, 7, 22, 10, 3, 3, "t")
    # Lounge im Pergola-Anbau
    p.t(2, 5, "dd").v(1, 7, "sss").t(2, 8, "f").t(4, 7, "c").t(4, 10, "c").t(1, 11, "P")
    # Terrasse unter dem Sonnensegel
    p.lattice(3, 13, 25, 16, 3, 3, "y").t(16, 15, "B").t(1, 12, "P").t(26, 17, "P").t(26, 12, "P")
    p.t(14, 9, "1").t(10, 5, "2").t(20, 5, "3").t(3, 6, "4").t(9, 14, "5").t(23, 6, "6")
    p.r(13, 16, 14, 17, ".").exit(14)
    navy = (40, 60, 120)
    room = Room("Nassau Beach Club", str(p), floor="deck", wall="azulejo",
        walls={"S": dict(deco=G.shelf("bottles", (236, 228, 210), lit=True)), "E": dict(deco=G.door((236, 228, 210), "swing"), split=1), "K": dict(deco=G.passthru()),
               "A": dict(deco=G.picture("neon")), "M": dict(deco=G.picture("mirror", (200, 204, 210)))},
        legend={"b": dict(item=F.counter("white", (250, 246, 236), ["taps", "bottles", "glasses", "ice", "fruit", "bottles"], stools="s", stoolc=(226, 210, 180), staff=3, sit=0.6, hgt=15)),
                "u": dict(item=F.counter("white", (60, 56, 54), ["food", "plates", "food", "plates"], stools="s", stoolc=(226, 210, 180), staff=2, role="chef", sit=0.6, hgt=15)),
                "w": dict(item=F.sofa(navy, (120, 170, 220), "w", 0.5)), "s": dict(item=F.sofa((250, 250, 248), (120, 170, 220), "e", 0.4)),
                "f": dict(item=F.table("square", (190, 150, 100), seats=0, guests=0, sets=False)), "c": dict(item=F.armchair((250, 250, 248), 0.4)),
                "t": dict(item=F.table("square", (190, 150, 100), chairc=(226, 210, 180), guests=0.7)),
                "y": dict(item=F.table("round", cloth=(255, 255, 255), chairc=(226, 210, 180), style="rattan", guests=0.7, deco="candle")),
                "h": dict(item=G.clothes("round")), "m": dict(item=G.clothes("mannequin")), "d": dict(item=G.dj()), "B": dict(item=G.piece("buddha")),
                "C": dict(item=F.column((250, 250, 248))), "P": dict(item=F.plant("palm"))},
        labels={"1": "Nassau Beach Club", "2": "Bar", "3": "Sushi-Bar", "4": "Lounge · DJ", "5": "Terrasse", "6": "Boutique"})
    room.zone('bar', 'Nassau · Bar', 'bar', (6, 3, 16, 6), 'bar')
    room.zone('sushi', 'Nassau · Sushi-Bar', 'bar', (17, 3, 22, 6), 'sushi')
    room.zone('boutique', 'Nassau · Boutique', 'shop', (23, 3, 25, 5), 'mode')
    room.zone('restaurant', 'Nassau · Restaurant', 'restaurant', (6, 7, 25, 11), 'tische', 'polsterbank')
    room.zone('lounge', 'Nassau · Lounge mit DJ', 'lounge', (1, 5, 4, 11), 'dj', 'sofas')
    room.zone('terrasse', 'Nassau · Terrasse unter dem Sonnensegel', 'terrasse', (1, 12, 26, 17), 'tische', 'meerblick', 'buddha')
    return room


def xtra_time():
    """Xtra Time nach der Draufsicht des Rundgangs mdQZrAwusDM, um 180 Grad gedreht, damit der Zugang aus der Salinas-Halle unten liegt:
    eine Halle 24 x 11 Felder. Unten der Spielraum mit Billard und Kicker als Zugang, davor das Podest mit den bordeauxroten Sitznischen
    hinter dem Gelaender, in der Mitte drei Tischreihen, an der Nordwand die lange Polsterbank unter den Fernsehern, rechts die Lounge mit den
    blauen Ohrensesseln, links die Bar vor der Ziegelwand und das Podest mit Wandtresen; Tuer zur Terrasse in der Nordwand."""
    p = Plan(26, 23, " ")
    p.r(0, 0, 25, 14, "#").r(1, 3, 24, 13, ".")
    p.t(1, 1, "····DD··" + "TT·TT·TT·TT·" + "WW·WW").t(5, 2, "dd")
    p.r(0, 0, 3, 4, " ").r(0, 5, 3, 5, "#").r(4, 0, 4, 5, "#").t(4, 3, "#").t(4, 4, "#")
    # Spielraum (Zugang von der Lobby)
    p.r(14, 14, 20, 22, "#").r(15, 14, 19, 21, ";").v(16, 15, "PPP").t(18, 19, "FF").t(18, 16, "l").t(17, 21, "5")
    # Podest mit Sitznischen, Gelaender, Stufen
    p.r(8, 10, 19, 13, "=").t(8, 9, "RRRRRRRRR").t(17, 10, ">").t(17, 11, ">")
    for x in (8, 10, 12, 14, 16): p.v(x, 10, "mm")
    p.t(18, 9, "k").t(19, 10, "k").t(18, 10, "n")
    # Tischreihen und Polsterbank
    p.t(9, 3, "BBBBBBBBBBB")
    for x in (10, 12, 13, 15, 16, 18): p.t(x, 4, "u")
    for x in (9, 14, 16, 18): p.t(x, 6, "t")
    p.t(11, 6, "TT".replace("T", "L"))
    for x in (10, 12, 14, 16): p.t(x, 8, "t")
    p.t(13, 7, "2")
    # Lounge rechts
    p.t(21, 3, "c").t(23, 3, "c").t(22, 3, "n").t(21, 6, "LL").t(21, 9, "h").t(24, 6, "c").t(24, 8, "c").t(23, 7, "n").t(24, 11, "c").t(23, 12, "n").t(22, 5, "1")
    # Bar: Ziegelwand, Tresen mit Hockern nach Westen; Kueche dahinter
    p.v(7, 5, "#####").v(6, 5, "bbbbb").r(5, 10, 7, 11, "#").t(5, 10, "OSS").t(5, 8, "3")
    # Podest links mit Wandtresen
    p.r(1, 6, 3, 12, "=").v(1, 6, "wwww").v(4, 6, "RRRR").t(3, 11, ">").t(4, 11, ">").v(4, 12, "R").t(2, 12, "4")
    p.exit(17)
    room = Room("Xtra Time", str(p), floor="multiwood", wall="wood", exit_to="lobby-palace",
        floors={"=": "platform", ";": "wood"},
        walls={"T": dict(deco=G.picture("tv"), split=1, style="stonetile"), "W": dict(deco=G.window("garden")),
               "D": dict(deco=G.door((236, 240, 240), "glass"), split=2), "d": dict(enter="back", name="Terrasse"),
               "O": dict(deco=G.picture("logo"), style="brick"), "S": dict(deco=G.shelf("bottles", (92, 62, 40), lit=True), style="brick")},
        legend={"h": dict(item=F.table("round", (150, 104, 62), chairc=(60, 56, 54), guests=0.4, sets=False)),
                "m": dict(item=F.table("square", (236, 196, 90), chairc=(120, 36, 48), guests=0.55), floor="platform"),
                "u": dict(item=F.table("square", (176, 126, 78), chairc=(120, 36, 48), guests=0.6, seats=1)),
                "B": dict(item=F.sofa((60, 62, 66), (90, 92, 96), "s", 0.5)),
                "c": dict(item=F.armchair((60, 110, 150), 0.5)), "k": dict(item=F.armchair((60, 56, 60), 0.4), floor="platform"),
                "n": dict(item=F.table("round", (176, 110, 60), seats=0, guests=0, sets=False)),
                "t": dict(item=F.table("square", (176, 126, 78), chairc=(120, 36, 48), guests=0.65)),
                "L": dict(item=F.table("square", (176, 126, 78), chairc=(120, 36, 48), guests=0.6)),
                "b": dict(item=F.counter("led", (176, 126, 78), ["taps", "glasses", "bottles", "nachos", "glasses"], stools="w", stoolc=(50, 90, 160), sit=0.6, hgt=15)),
                "w": dict(item=F.counter("wood", (60, 56, 54), ["glasses", "nachos"], stools="e", stoolc=(60, 56, 60), sit=0.4, hgt=12), floor="platform"),
                "R": dict(item=G.rail()), ">": dict(floor="platform", walk=True),
                "P": dict(item=F.pooltable()), "F": dict(item=F.foosball()), "l": dict(item=F.lamp("cone"), walk=True)},
        labels={"1": "Lounge", "2": "Xtra Time", "3": "Bar", "4": "Podest", "5": "Billard · Kicker"})
    F.beams(room, (4.5, 7.5, 10.5), 5, 25, (232, 120, 40))
    for x in (10, 15, 20):
        for y in (5.5, 8.5): F.lampat(room, (x + 0.5) * T, y * T, "dome")
    room.zone('bar', 'Xtra Time · Bar', 'bar', (5, 5, 7, 9), 'bar', 'theke')
    room.zone('podest', 'Xtra Time · Podest mit Wandtresen', 'bar', (1, 6, 4, 12), 'theke')
    room.zone('bank', 'Xtra Time · Polsterbank unter den Fernsehern', 'bar', (8, 3, 19, 5), 'bildschirme', 'fussball')
    room.zone('tische', 'Xtra Time · Tische', 'bar', (8, 6, 19, 8), 'tische')
    room.zone('nischen', 'Xtra Time · Sitznischen auf dem Podest', 'bar', (8, 9, 19, 13), 'nischen')
    room.zone('lounge', 'Xtra Time · Lounge', 'lounge', (20, 3, 24, 13), 'sessel', 'leinwand')
    room.zone('billard', 'Xtra Time · Billard und Kicker', 'spiel', (15, 14, 19, 21), 'billard', 'kicker')
    return room


def first_wine():
    """First, Wine, massgetreu nach der Draufsicht des Rundgangs ng5PNN2tkG1 im Raster 0,75 m je Feld: Terrasse 12 x 16 m zwischen den
    weissen Zimmertrakten unter den Pyramidenzelten, Theke an der Stirnseite, 22 Tische (gezaehlt): vier Spalten in vier Reihen, dazu
    einzelne am Mittelgang und links unten; Holzkisten mit Pflanzen vorn, Rankgitter, Bougainvillea unten rechts, Zugang unten links."""
    p = Plan(18, 30)
    p.north(0, 17, 0, "················")
    p.t(5, 4, "bbbbbb").t(4, 6, "s").t(9, 6, "s").t(12, 6, "k").t(7, 5, "1")
    for j, y in enumerate((8, 11, 14, 17)):
        for i, x in enumerate((3, 6, 10, 14)): p.t(x, y, "t" if (i + j) % 2 else "T")
    p.t(8, 9, "t").t(2, 21, "T").t(5, 21, "t").t(2, 24, "t").t(5, 24, "T").t(12, 19, "T")
    p.v(12, 12, "g").t(6, 19, "g").t(1, 6, "k").t(16, 9, "k").t(1, 13, "k")
    p.r(8, 21, 16, 28, "e").r(1, 26, 2, 28, "e").r(6, 26, 7, 28, "e").t(8, 20, "V").t(10, 20, "V").t(13, 20, "V").t(16, 20, "V").t(7, 22, "V").t(7, 24, "V")
    p.exit(4)
    room = Room("First, Wine", str(p), floor="paving", wall="wing", walls={"e": dict(style="hedge")},
        legend={"b": dict(item=F.counter("brickmosaic", (250, 250, 248), ["bottles", "glasses", "bottles", "bread"], staff=2, hgt=15)),
                "s": dict(item=G.piece("stele")), "g": dict(item=G.trellis()), "k": dict(item=F.plant("ficus", (176, 126, 78))),
                "V": dict(item=F.plant("flowers", (176, 126, 78))),
                "t": dict(item=F.table("square", cloth=(250, 236, 150), check=(226, 180, 60), chairc=(250, 250, 250), style="wire", guests=0.6)),
                "T": dict(item=F.table("square", cloth=(250, 236, 150), check=(226, 180, 60), chairc=(236, 190, 80), style="rattan", guests=0.6))},
        labels={"1": "First, Wine"})
    for x0, y0 in ((1, 6), (9, 6), (1, 13), (9, 13)): G.tentroof(room, x0, y0, x0 + 7, y0 + 6)
    # v31: „First“ und „Wine“ als zwei Bereiche, geteilt am Mittelgang zwischen den Zelten. Der Rundgang zeigt EIN Restaurant mit einer Theke;
    # welche Seite wie heisst, ist ausgedacht (Wine = die Seite mit dem Rankgitter und den Weinregal-Stelen zur Theke hin).
    room.zone('theke', 'First, Wine · Theke', 'bar', (1, 3, 16, 6), 'theke', 'wein')
    room.zone('first', 'First', 'restaurant', (1, 7, 8, 28), 'tische', 'zugang')
    room.zone('wine', 'Wine', 'restaurant', (9, 7, 16, 20), 'tische', 'wein', 'rankgitter')
    return room


def portofino():
    """Portofino. Umriss nach dem Orthofoto (1 Feld = 1,25 m): Halle unter dem dunklen Dach 24 x 16 m, dahinter die Kueche, im Westen die
    weisse Pergola-Terrasse 22 x 17 m. Kein Rundgang; Ausstattung nach Fotos: Theke mit Fliesenrueckwand an der Landseite, graues Sofa mit
    langem Holztisch, Haengekorbsessel, Korbleuchten, schwarze Tische an weissen Stuetzen. Wo genau was steht, ist nicht belegt."""
    p = Plan(40, 19, " ")
    p.r(19, 0, 39, 16, "#").r(20, 3, 38, 15, ".").t(20, 1, "·AAAAAAAA·E·KKKK·A·")
    # nach dem offiziellen Foto: Theke mit Fliesenwand hinten links, graues Sofa mit langem Holztisch in der Mitte, Haengekorbsessel
    # daneben, die schwarzen Tische an den weissen Stuetzen entlang der Glasschiebetueren zur Seeseite (Sueden)
    p.t(21, 4, "bbbbbbbb").t(24, 6, "1").t(22, 8, "ssss").t(22, 10, "LLLL").t(21, 9, "c").t(26, 9, "c").t(31, 8, "ssss").t(31, 10, "LLLL")
    for x in (21, 25, 32, 36): p.t(x, 14, "C").t(x + 1, 14, "t")
    p.t(28, 9, "H").t(37, 9, "H").t(24, 12, "o").t(33, 12, "o").t(35, 5, "2").r(20, 16, 38, 16, "g")
    # Pergola-Terrasse im Westen
    p.r(0, 3, 19, 18, "e").r(1, 5, 18, 17, "=").r(19, 5, 19, 16, "#").r(19, 9, 19, 11, "=")
    p.lattice(2, 6, 17, 16, 3, 3, "w", on="=").t(9, 7, "3")
    p.g[16][29] = "x"
    room = Room("Portofino", str(p), floor="bw", wall="white",
        floors={"=": "darkwood", "~": "sand", "S": "sea"},
        walls={"A": dict(style="azulejo"), "E": dict(deco=G.door((230, 230, 226), "swing")), "K": dict(deco=G.passthru()), "g": dict(style="glass"), "e": dict(style="lowwall")},
        legend={"b": dict(item=F.counter("white", (250, 250, 248), ["food", "salad", "bread", "fruit", "plates"], guard=True, staff=2, role="chef")),
                "s": dict(item=F.sofa((150, 152, 156), (236, 226, 200), "s", 0.4)), "L": dict(item=F.table("square", (176, 126, 78), chairc=(250, 250, 250), style="rattan", guests=0.5), split=4),
                "c": dict(item=F.armchair((250, 250, 250), 0.4)), "H": dict(item=G.piece("hangchair")), "o": dict(item=F.lamp("rattan"), walk=True),
                "C": dict(item=F.column((250, 250, 248))), "t": dict(item=F.table("square", (40, 40, 46), chairc=(60, 56, 54), guests=0.6)),
                "w": dict(item=F.table("square", (176, 126, 78), chairc=(60, 56, 54), guests=0.6), floor="darkwood"), "u": dict(item=G.parasol("white", 26), floor="darkwood")},
        labels={"1": "Theke", "2": "Portofino", "3": "Pergola-Terrasse"})
    F.beams(room, (6.5, 9.5, 12.5, 15.5), 1, 18, (250, 250, 248))
    room.zone('theke', 'Portofino · Theke', 'buffet', (20, 3, 30, 6), 'theke', 'buffet')
    room.zone('halle', 'Portofino · Halle', 'restaurant', (20, 7, 38, 15), 'tische', 'sofa', 'haengesessel')
    room.zone('pergola', 'Portofino · Pergola-Terrasse', 'terrasse', (1, 5, 19, 17), 'tische', 'meerblick')
    return room


def savina():
    """Rezeption White Island mit Savina (kein Rundgang; nach Fotos): Halle mit der baumartigen Rippensaeule, tuerkise Sitze an ihrem
    Fuss, Rezeption hinten; rechts Savina: gerader Tresen mit Holzklotz-Mosaik, 5 Hocker, Holzregal und 4 TVs."""
    p = Plan(30, 20)
    p.north(0, 29, 0, "·ii·NNNNNNNN·D···" + "·UUTTTTSSSS·")
    p.t(4, 4, "rrrrrrrr").t(7, 6, "1")
    p.r(8, 9, 9, 10, "Y").t(7, 9, "c").t(10, 9, "c").t(7, 10, "c").t(10, 10, "c").t(8, 8, "pp").t(8, 11, "pp")
    p.t(2, 8, "P").t(15, 8, "P").t(2, 14, "f").t(1, 14, "p").t(3, 14, "p").t(13, 14, "f").t(12, 14, "p").t(14, 14, "p").t(1, 17, "k").t(15, 17, "a").t(4, 12, "C").t(13, 12, "C")
    p.r(17, 3, 17, 5, "#")
    p.t(19, 4, "bbbbbbbb").t(22, 6, "2")
    p.lattice(19, 9, 27, 15, 4, 3, "t").t(28, 8, "P").t(18, 16, "A").t(28, 16, "A")
    p.exit(8)
    room = Room("Rezeption White Island · Savina", str(p), floor="marble", wall="white",
        walls={"i": dict(deco=G.door(kind="lift"), split=1), "N": dict(deco=G.picture("panel"), split=2), "D": dict(deco=G.door((250, 250, 250), "glass")),
               "U": dict(deco=G.passthru()), "T": dict(deco=G.picture("tv"), split=1, style="slatwood"), "S": dict(deco=G.shelf("bottles", (176, 126, 78), lit=True), style="slatwood")},
        legend={"r": dict(item=F.counter("white", (250, 250, 248), ["monitor", "papers", "bell", "monitor", "flowers"], staff=3)),
                "Y": dict(item=F.column((226, 140, 70), "tree")), "c": dict(item=F.armchair((64, 176, 170), 0.4)), "p": dict(item=F.pouf((64, 190, 186))),
                "P": dict(item=F.plant("palm")), "f": dict(item=F.table("round", (250, 250, 250), seats=0, guests=0, sets=False, deco="flower")),
                "k": dict(item=F.kiosk("brochure")), "a": dict(item=F.kiosk("atm")), "C": dict(item=F.column((250, 250, 248))),
                "b": dict(item=F.counter("weave", (206, 200, 190), ["taps", "bottles", "glasses", "coffee", "glasses"], stools="s", stoolc=(226, 196, 150), staff=2, sit=0.6, hgt=15, lampk="disc", lamps=5)),
                "t": dict(item=F.table("round", (226, 196, 150), chairc=(64, 176, 170), guests=0.5)), "A": dict(item=F.arcade())},
        labels={"1": "Rezeption White Island", "2": "Savina · Sports Corner"})
    room.zone('rezeption', 'Rezeption White Island', 'rezeption', (1, 3, 16, 6), 'rezeption', 'check-in')
    room.zone('halle', 'Halle White Island', 'lounge', (1, 7, 16, 18), 'sitzgruppe', 'geldautomat')
    room.zone('savina', 'Savina · Lobbybar', 'bar', (18, 3, 28, 18), 'bar', 'bildschirme', 'spielautomaten')
    return room


def build():
    return {"kongress": lambda: kongress(), "spa": lambda: spa(), "xtra-time": lambda: xtra_time(), "first-wine": lambda: first_wine(), "portofino": lambda: portofino(), "savina": lambda: savina(), "shop": lambda: shop(), "shop-wi": lambda: shop("Shop White Island", True), "kids": lambda: kids(),
            "nassau": nassau, "nassau-tanit": lambda: beachclub("Nassau Tanit", "tanit"), "beachouse": lambda: beachclub("Beachouse", "beachouse")}
