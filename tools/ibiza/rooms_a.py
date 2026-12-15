"""Innenraeume A (nach den offiziellen 3D-Rundgaengen, siehe docs/superpowers/research/2026-12-15-ibiza-innen.md, „Dritte Runde“):
Lobby Select Palace mit Salinas-Halle und Piacere, La Sal, Sa Prunera, La Doña + Il Palazzo (gemeinsame Bar)."""
import math
import pal as P
from inroom import Room, Plan, T
import infurn as F, infurn2 as G

CREAM = (244, 238, 224); WHITE = (250, 250, 248)


def both(*items):
    def item(room, x, y, w, h):
        for it in items: it(room, x, y, w, h)
    return item


def salinas_lobby():
    """Links die Rezeption (kein Rundgang: nach Fotos), rechts die Salinas-Halle nach dem Rundgang: Honig-Parkettfeld im Steinboden,
    gruen geflieste Saeulen in 2 Reihen, Tischraster, Bar mit gruener Fliesenfront an der Stirnseite, Piacere als L-Tresen in der Ecke."""
    p = Plan(37, 26)
    p.north(0, 36, 0, "·ii·NNNNNNN·" + "·" + "·WWW·" + "SSSSSSSSSS" + "·UU·WW·")
    p.r(13, 3, 13, 25, "#").r(13, 6, 13, 13, ".")
    # ---- Rezeption (links)
    p.t(2, 4, "rrrrrrrrr").t(6, 6, "1")
    p.r(2, 10, 9, 15, ";").t(3, 10, "ssss").t(3, 15, "nnnn").t(2, 12, "c").t(9, 13, "c").t(5, 12, "f")
    p.t(1, 8, "P").t(11, 8, "P").t(1, 17, "P").t(11, 17, "k").t(3, 19, "y").t(5, 20, "e").t(9, 20, "z").t(10, 22, "a").t(1, 22, "v").t(6, 18, "o")
    # ---- Salinas: Steinzone mit Bar, dann Parkettfeld
    p.r(14, 3, 35, 9, ".").r(15, 10, 33, 21, ",").r(14, 22, 35, 23, ".").r(34, 10, 35, 21, ".").r(14, 10, 14, 21, ".")
    p.t(19, 5, "bbbbbbbbbb").t(23, 7, "2").t(17, 8, "O").t(30, 8, "O")
    for x in (19, 24, 29):
        p.t(x, 10, "C").t(x, 21, "C")
    p.t(18, 12, "hhh").t(22, 12, "hhh").t(26, 12, "hhh")
    p.lattice(17, 15, 28, 19, 3, 2, "t", on=",").t(31, 13, "t").t(31, 16, "t").t(31, 19, "t")
    p.v(30, 11, "v").t(30, 12, "Q").v(30, 14, "vv").t(30, 17, "Q")
    p.v(35, 11, "wwww").v(35, 16, "wwww").t(33, 12, "m").t(33, 14, "g").t(33, 17, "m").t(33, 19, "g")
    p.t(19, 23, "qqqqqq").t(27, 23, "ww").t(21, 22, "3")
    p.t(15, 20, "ppp").v(15, 21, "pp").t(16, 22, "4")
    p.t(31, 4, "x1x".replace("x", "g").replace("1", "m")).t(31, 6, "gmg").t(34, 5, "Q").t(15, 4, "Q").t(17, 5, "m").t(16, 6, "g")
    p.r(13, 24, 36, 25, "#")
    p.exit(6)
    return Room("Lobby Select Palace · Salinas", str(p), floor="stone", wall="cream",
        floors={";": "bluecarpet", ",": "honey"},
        walls={"i": dict(deco=G.door(kind="lift"), split=1), "N": dict(deco=G.picture("panel"), split=2), "E": dict(deco=G.door((214, 190, 150), "arch")),
               "D": dict(deco=G.door((250, 250, 250), "glass"), split=2), "S": dict(deco=G.shelf("bottles", (176, 126, 78), lit=True), style="slatwood"),
               "U": dict(deco=G.shelf("glass", (176, 126, 78), lit=True), style="slatwood"), "W": dict(deco=G.window("garden", curtain=(236, 226, 200)), split=2)},
        legend={"r": dict(item=F.counter("travertine", (250, 244, 230), ["monitor", "papers", "bell", "monitor", "flowers", "monitor"], staff=3)),
                "s": dict(item=F.sofa(CREAM, (70, 120, 190), "s")), "n": dict(item=F.sofa(CREAM, (250, 250, 250), "n")), "c": dict(item=F.armchair(CREAM)),
                "f": dict(item=F.table("round", WHITE, seats=0, guests=0, sets=False, deco="flower")), "P": dict(item=F.plant("palm", (60, 130, 150))),
                "k": dict(item=F.kiosk("brochure")), "y": dict(item=F.trolley()), "e": dict(item=F.who("bell")), "z": dict(item=F.cases(3)), "a": dict(item=F.kiosk("atm")),
                "v": dict(item=F.sofa(WHITE, (30, 60, 110), "e", 0.3)), "o": dict(item=F.lamp("disc"), walk=True),
                "b": dict(item=F.counter("green", (60, 56, 54), ["coffee", "bottles", "glasses", "bottles", "taps", "glasses", "bust"], stools="s", stoolc=WHITE, staff=3, sit=0.55, hgt=15)),
                "O": dict(item=F.lamp("tier"), walk=True), "C": dict(item=F.column((30, 92, 78), "slat")),
                "h": dict(item=F.table("square", WHITE, chairc=WHITE, guests=0.5, sets=False)),
                "t": dict(item=F.table("square", WHITE, chairc=(246, 240, 228), guests=0.55)),
                "Q": dict(item=F.plant("ficus", (60, 130, 150))), "w": dict(item=F.sofa(WHITE, (30, 60, 110), "w", 0.3)),
                "m": dict(item=F.table("round", WHITE, seats=0, guests=0, sets=False)), "g": dict(item=F.armchair(WHITE, 0.4)),
                "q": dict(item=F.sofa((64, 176, 170), (250, 250, 250), "n", 0.4)),
                "p": dict(item=F.counter("white", (250, 250, 250), ["cake", "coffee", "cake", "bust"], staff=1, hgt=13))},
        labels={"1": "Rezeption", "2": "Salinas Lobby Bar", "3": "Salinas", "4": "Piacere Coffee Corner"})


def la_sal():
    """La Sal (lange Halle): Kochstationen an der Rueckwand vor blaugrauen Fliesen, Buffetinseln mit Marmorplatten und goldbraunen Fronten,
    Holzlamellen-Saeulen mit Kugelleuchten, Tische mit terrakotta- und tuerkisfarbenen Stuehlen; hinter der Glasfront das Holzdeck unter der
    Pergola, davor Rasen und der Salzsee. Keine Draufsicht im Rundgang freigegeben: Aufteilung nach den Standbildern."""
    p = Plan(42, 30)
    p.north(0, 41, 0, "·BBBBBBBBBBBBBBBBBBBBBBBB·EE·EE·AA··WWWW··")
    p.t(1, 2, "·BBBBBBBBBBBBBBBBBBBBBBBB")
    p.t(3, 4, "GGGGG").t(9, 4, "hhhhhh").t(16, 4, "ZZZZ").t(21, 4, "uuuuu").t(12, 6, "1")
    p.t(4, 8, "aaaaaa").t(12, 8, "dddddd").t(20, 8, "bbbbb").t(26, 8, "c").t(29, 8, "jjjjj").t(15, 10, "2")
    for x in (10, 18, 26, 34):
        p.t(x, 6, "C").t(x, 12, "C").t(x, 17, "C")
    p.lattice(2, 11, 39, 18, 3, 3, "t").lattice(5, 14, 39, 18, 6, 3, "T", on="t")
    for x, y in ((1, 5), (39, 5), (36, 9), (2, 9), (22, 13), (14, 16), (30, 16)):
        if p.g[y][x] == ".": p.t(x, y, "P")
    p.t(20, 15, "3")
    p.wall(0, 20, 41, 21, gaps=[(8, 20), (8, 21), (9, 20), (9, 21), (20, 20), (20, 21), (21, 20), (21, 21), (32, 20), (32, 21), (33, 20), (33, 21)], ch="g")
    p.r(1, 22, 40, 25, "=").lattice(3, 23, 38, 25, 4, 2, "w", on="=").t(20, 22, "4")
    p.r(0, 26, 41, 26, "^").r(0, 27, 41, 28, "~").r(0, 22, 0, 26, "e").r(41, 22, 41, 26, "e").r(0, 29, 41, 29, "#")
    p.exit(0, 16)
    room = Room("La Sal", str(p), floor="honey", wall="white",
        floors={"=": "darkwood", "^": "grass", "~": "salt"},
        walls={"B": dict(style="bluetile"), "E": dict(deco=G.door((176, 126, 78), "swing"), split=1, style="slatwood"), "A": dict(deco=G.picture("board", (176, 126, 78))),
               "W": dict(deco=G.window("garden", curtain=(150, 152, 156))), "g": dict(style="glass"), "e": dict(style="hedge")},
        legend={"G": dict(item=F.grill("grill")), "Z": dict(item=F.grill("pizza")),
                "h": dict(item=F.counter("gold", (250, 250, 248), ["chafing", "chafing", "food", "chafing", "plates"], guard=True, staff=1, role="chef")),
                "u": dict(item=F.counter("gold", (250, 250, 248), ["food", "chafing", "salad", "plates"], guard=True, staff=1, role="chef")),
                "a": dict(item=F.counter("gold", (250, 250, 248), ["salad", "salad", "food", "salad", "plates"], guard=True)),
                "d": dict(item=F.counter("gold", (250, 250, 248), ["fruit", "cake", "fruit", "cake", "plates"], guard=True)),
                "b": dict(item=F.counter("gold", (250, 250, 248), ["bread", "food", "bread", "plates"], guard=True)), "c": dict(item=G.cart("bread")),
                "j": dict(item=F.counter("gold", (250, 250, 248), ["juice", "coffee", "glasses", "juice"])),
                "C": dict(item=F.column((206, 160, 104), "slat")),
                "t": dict(item=F.table("square", (232, 204, 156), chairc=(196, 110, 80), guests=0.6)), "T": dict(item=F.table("square", (232, 204, 156), chairc=(86, 150, 160), guests=0.6)),
                "P": dict(item=F.plant("palm", (60, 130, 170))),
                "w": dict(item=F.table("square", (232, 204, 156), chairc=(150, 154, 160), style="rattan", guests=0.6), floor="darkwood")},
        labels={"1": "Show-Cooking · Grill · Pizza · Pasta", "2": "Buffet", "3": "La Sal", "4": "Terrasse · Blick auf die Salinen"})
    G.hood(room, 3, 4, 7, 4); G.hood(room, 16, 4, 19, 4)
    for x in (10, 18, 26, 34):
        for y in (6, 12, 17):
            for dx, dy in ((-0.2, 0.3), (1.2, 0.3)): F.lampat(room, (x + dx) * T, (y + dy) * T, "globe")
    F.beams(room, (22.3, 23.6, 24.9), 1, 41, (70, 44, 30))
    return room


def sa_prunera():
    """Sa Prunera nach der Draufsicht: helle Halle mit weissen Rundsaeulen und Deckenscheiben, in der Mitte die quadratische Show-Cooking-Insel
    mit den orangen Bluetenleuchten, weitere Inseln links und rechts, Zeichnungs-Tapete, rechts am Eingang das goldene Weinregal."""
    p = Plan(44, 24)
    p.north(0, 43, 0, "·MMMMMMMMMM··KKKKK·E··WWWW·WWWW·WWWW·YYYYYY·")
    p.r(35, 15, 43, 23, "#").r(35, 3, 35, 8, "#").r(36, 3, 42, 14, ".").r(35, 9, 35, 14, ".")
    # Show-Cooking-Insel in der Mitte
    p.t(16, 8, "hhhhh").t(16, 12, "aaaaa").v(16, 9, "ddd").v(20, 9, "bbb").t(17, 10, "GGG").t(18, 13, "1")
    p.v(9, 6, "ffff").v(26, 10, "eeee").t(12, 4, "jjjjj").t(13, 6, "2")
    for x, y in ((6, 6), (13, 9), (23, 6), (30, 6), (6, 13), (13, 15), (23, 15), (30, 13), (6, 19), (30, 19)): p.t(x, y, "C")
    p.lattice(2, 5, 33, 20, 3, 3, "t")
    for x in range(4, 34, 6):
        for y in (7, 14, 19):
            if p.g[y][x] == ".": p.t(x, y, "o")
    p.t(37, 5, "TT").t(41, 4, "L").t(38, 8, "3").t(36, 13, "P").t(42, 13, "P").t(39, 11, "g")
    p.t(2, 21, "P").t(33, 21, "P").t(17, 16, "g").t(24, 8, "g")
    p.exit(20)
    room = Room("Sa Prunera", str(p), floor="greymarble", wall="white",
        walls={"M": dict(style="sketch"), "K": dict(deco=G.passthru()), "E": dict(deco=G.door((230, 230, 226), "swing")), "W": dict(deco=G.window("pool", shaft=True)),
               "Y": dict(deco=G.shelf("wine", (214, 184, 96), lit=False))},
        legend={"h": dict(item=F.counter("white", (40, 40, 46), ["chafing", "chafing", "food", "plates"], guard=True, lampk="flower", lamps=2)),
                "a": dict(item=F.counter("white", (40, 40, 46), ["salad", "food", "salad", "plates"], guard=True)),
                "d": dict(item=F.counter("white", (40, 40, 46), ["fruit", "cake"], guard=False)), "b": dict(item=F.counter("white", (40, 40, 46), ["bread", "food"], guard=False)),
                "G": dict(item=F.grill("grill")), "f": dict(item=F.counter("white", (40, 40, 46), ["salad", "fruit", "salad"], guard=False)),
                "e": dict(item=F.counter("white", (40, 40, 46), ["cake", "fruit", "cake"], guard=False)),
                "j": dict(item=F.counter("white", (40, 40, 46), ["juice", "coffee", "glasses", "bread"])),
                "C": dict(item=F.column((252, 252, 250))), "t": dict(item=F.table("square", (60, 56, 54), chairc=(244, 238, 226), guests=0.6)),
                "o": dict(item=F.lamp("orange"), walk=True), "T": dict(item=F.counter("wood", (206, 160, 96), ["papers", "bottles", "papers"], hgt=12)),
                "L": dict(item=F.kiosk("info")), "P": dict(item=F.plant("palm")), "g": dict(item=F.who("guest", 2))},
        labels={"1": "Show-Cooking", "2": "Buffet", "3": "Weinempfehlung"})
    G.hood(room, 17, 10, 19, 10, (176, 182, 190))
    for i in range(30):          # weisse Akustikscheiben unter der Decke
        cx, cy = (2 + (i * 7) % 32) * T, (5 + (i * 5) % 16) * T
        room.top(lambda d, im, cx=cx, cy=cy, i=i: d.ellipse([cx - 22 - (i % 3) * 6, cy - 44 - (i % 3) * 3, cx + 22 + (i % 3) * 6, cy - 18 + (i % 3) * 3], fill=(255, 255, 255, 60), outline=(255, 255, 255, 140)))
    return room


def dona_palazzo():
    """La Doña und Il Palazzo teilen Eingang und Bar (Steinportal mit geschnitzter Tuer, Barraum mit Fischgraet-Boden und tuerkiser
    Schuppenfront). Links La Doña: der Raum mit Kuhfell-Tapete und Holzpfosten, dahinter die orangen Raeume mit Ziegelboden und Kamin,
    davor die Terrasse mit Bougainvillea. Rechts Il Palazzo: L-foermiger Hauptraum mit Damasttapete, Anrichte, zwei Nebenraeume."""
    p = Plan(50, 30, " ")
    # ---- La Doña: oranges Zimmer hinten (D), oranger Raum mit Kamin (C), Kuhfell-Raum (A)
    p.r(9, 0, 17, 8, "#").r(10, 3, 16, 6, ":").t(10, 1, "OOOOOOO").t(10, 2, "OOOOOOO").t(11, 1, "W").t(14, 1, "A")
    p.t(11, 4, "t").t(15, 4, "t").t(13, 6, "1")
    p.r(2, 7, 17, 15, "#").r(3, 10, 16, 13, ":").t(3, 8, "OOOOOOOOOOOOOO").t(3, 9, "OOOOOOOOOOOOOO").t(4, 8, "WW").t(8, 8, "FF").t(13, 8, "·").t(15, 8, "A")
    p.t(13, 7, ":").t(13, 8, ":").t(13, 9, ":")
    p.lattice(4, 11, 15, 13, 3, 2, "t", on=":").t(9, 10, "2")
    p.r(4, 14, 19, 23, "#").r(5, 17, 18, 21, ",").t(5, 15, "HHHHHHHHHHHHHH").t(5, 16, "HHHHHHHHHHHHHH").t(15, 15, "Q")
    p.t(8, 14, ":").t(8, 15, ":").t(8, 16, ":")
    for x in (7, 9, 11, 13, 15): p.t(x, 19, "p")
    p.t(6, 18, "d").t(10, 18, "d").t(14, 18, "d").t(6, 21, "d").t(10, 21, "D").t(15, 21, "d").t(17, 17, "l").t(12, 17, "3")
    # ---- gemeinsame Bar
    p.r(19, 12, 28, 23, "#").r(20, 15, 27, 20, "c").t(20, 13, "SSLLLLLLRR"[:8]).t(20, 13, "II").t(26, 13, "JJ").t(22, 13, "LLLL")
    p.t(21, 16, "bbbbbb").t(23, 18, "4").t(20, 20, "kk").t(27, 20, "P")
    p.r(19, 18, 19, 19, "c").r(28, 18, 28, 19, "c")
    # Portal zum Vorplatz
    p.r(19, 21, 28, 22, "X").t(23, 21, "cc").t(23, 22, "cc").t(21, 21, "V").t(26, 21, "U")
    p.r(20, 23, 27, 28, ";").r(19, 23, 19, 29, "e").r(28, 23, 28, 29, "e").t(20, 23, "y").t(27, 23, "y").t(20, 27, "z").t(27, 27, "z").t(21, 25, "5")
    # ---- Terrasse La Doña (links unten)
    p.r(4, 22, 18, 23, "R").t(8, 22, "W").t(13, 22, "W")
    p.r(1, 24, 18, 28, "+").r(0, 23, 0, 29, "e").r(0, 29, 19, 29, "e").t(18, 25, ";").t(19, 25, ";")
    p.lattice(3, 25, 16, 27, 4, 2, "m", on="+").t(1, 24, "K").t(5, 24, "B").t(10, 24, "K").t(14, 24, "B").t(17, 28, "K").t(1, 28, "B").t(9, 26, "6")
    # ---- Il Palazzo
    p.r(28, 12, 37, 23, "#").r(29, 15, 36, 20, ".").t(29, 13, "MMMMMMMM").t(29, 14, "MMMMMMMM").t(30, 13, "G").t(33, 13, "N").t(35, 13, "G")
    p.r(36, 14, 49, 29, "#").r(37, 17, 48, 27, ".").r(36, 17, 36, 20, ".")
    p.t(37, 15, "MMMMMMMMMMMM").t(37, 16, "MMMMMMMMMMMM").t(39, 15, "TTTT").t(45, 15, "G")
    p.t(39, 18, "qqqq").t(41, 20, "7")
    p.t(30, 16, "u").t(33, 16, "u").t(31, 19, "u").t(34, 19, "u")
    p.t(38, 21, "u").t(42, 22, "Z").t(46, 20, "u").t(38, 25, "u").t(42, 26, "u").t(46, 24, "u").t(44, 19, "o").t(40, 23, "o").t(47, 27, "Y")
    # Nebenraeume oben rechts
    p.r(41, 0, 49, 14, "#").r(42, 3, 48, 6, ".").r(42, 10, 48, 13, ".").t(42, 1, "MMMMMMM").t(42, 2, "MMMMMMM").t(43, 1, "G").t(46, 1, "G")
    p.t(42, 8, "MMMMMMM").t(42, 9, "MMMMMMM").t(45, 7, ".").t(45, 8, ".").t(45, 9, ".").t(43, 8, "E")
    p.t(45, 14, ".").t(45, 15, ".").t(45, 16, ".")
    p.t(43, 4, "u").t(47, 5, "u").t(43, 11, "u").t(47, 12, "u").t(45, 12, "8")
    p.r(28, 18, 28, 19, "c")
    p.exit(24)
    orange = (232, 96, 150)
    room = Room("La Doña · Il Palazzo", str(p), floor="wood", wall="damask",
        floors={":": "brickfloor", ",": "greywood", "c": "chevron", ";": "paving", "+": "terra"},
        walls={"O": dict(style="yellowblue"), "W": dict(deco=G.window("garden", curtain=(96, 70, 76))), "A": dict(deco=G.picture("abstract", (60, 40, 30))), "F": dict(deco=G.picture("fireplace")),
               "H": dict(style="cowhide"), "Q": dict(deco=G.shelf("glass", (96, 62, 40)), style="cowhide"),
               "I": dict(deco=G.sign(col=(52, 54, 60), ink=(250, 250, 250)), style="slate"), "J": dict(deco=G.sign(col=(52, 54, 60), ink=(250, 250, 250)), style="slate"),
               "L": dict(deco=G.shelf("bottles", (176, 126, 78), lit=True), style="slatwood"), "S": dict(style="slatwood"),
               "X": dict(style="stonetile"), "V": dict(deco=G.picture("banner", (60, 40, 30)), style="stonetile"), "U": dict(deco=G.picture("banner", (60, 40, 30)), style="stonetile"),
               "R": dict(style="redochre"), "e": dict(style="hedge"),
               "M": dict(style="damask"), "G": dict(deco=G.window("garden", curtain=(150, 110, 130))), "N": dict(deco=G.picture("mirror", (200, 204, 210))),
               "T": dict(deco=G.passthru()), "E": dict(deco=G.picture("abstract", (214, 184, 96)))},
        legend={"t": dict(item=F.table("square", (70, 48, 34), chairc=(150, 84, 50), guests=0.6, runner=orange), floor="brickfloor"),
                "p": dict(item=F.column((120, 84, 56), "slat"), floor="greywood"),
                "d": dict(item=F.table("square", (70, 48, 34), chairc=(206, 170, 110), style="high", guests=0.6, runner=orange)),
                "D": dict(item=F.table("square", (70, 48, 34), chairc=(206, 170, 110), style="high", guests=0.7, runner=orange)), "l": dict(item=F.lamp("lantern"), walk=True),
                "b": dict(item=F.counter("scale", (60, 56, 54), ["bottles", "glasses", "ice", "fruit", "bottles"], staff=2, hgt=15)),
                "k": dict(item=G.bench((40, 40, 46))), "P": dict(item=F.plant("ficus")),
                "y": dict(item=F.plant("flowers", (214, 204, 184)), floor="paving"), "z": dict(item=F.table("round", (250, 250, 250), chairc=WHITE, style="wire", guests=0.4, seats=2), floor="paving"),
                "m": dict(item=F.table("square", (64, 186, 190), chairc=(240, 196, 70), guests=0.6), floor="terra"),
                "K": dict(item=F.plant("cactus", (196, 110, 80)), floor="terra"), "B": dict(item=F.plant("flowers", (196, 110, 80)), floor="terra"),
                "u": dict(item=F.table("round", cloth=(255, 255, 255), chairc=(110, 140, 160), guests=0.6, deco="candle")),
                "Z": dict(item=F.table("round", cloth=(255, 255, 255), chairc=(110, 140, 160), guests=0.7, deco="flower")),
                "q": dict(item=F.counter("stone", (250, 250, 246), ["bread", "glasses", "cake", "fruit"], guard=True, staff=1, hgt=14)),
                "o": dict(item=F.lamp("black5"), walk=True), "Y": dict(item=F.plant("ficus"))},
        labels={"1": "La Doña · oranges Zimmer", "2": "La Doña · Kaminraum", "3": "La Doña", "4": "Bar", "5": "Eingang", "6": "Terrasse La Doña", "7": "Il Palazzo", "8": "Il Palazzo · Nebenraum"})
    F.beams(room, (17.5, 19.5, 21.5), 5, 19, (240, 236, 228))
    F.beams(room, (24.6, 26, 27.4), 1, 19, (70, 44, 30))
    return room


def build():
    return {"lobby-palace": salinas_lobby, "la-sal": la_sal, "sa-prunera": sa_prunera, "dona-palazzo": dona_palazzo}
