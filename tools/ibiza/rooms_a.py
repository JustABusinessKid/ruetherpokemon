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
    """Salinas-Halle nach der Draufsicht des Rundgangs UCAuJm9KWxE (1 Feld = 1,25 m, Osten rechts wie auf der Aussenkarte): Steingang von der
    Glastuer im Osten zur Terrassentuer im Westen, die Bar suedlich davon (vom Eingang aus links) mit vorspringendem Mittelteil, noerdlich das
    Parkettfeld im Saeulenraster 5 x 5 Felder mit Tischraster und Sofainseln, an der Nordwand Buehne mit tuerkisem Vorhang und die Tuer zum
    Xtra Time, hinten rechts (Nordwest) der Eingang La Sal. Empfangshalle oestlich der Glastuer: kein Rundgang, nach Fotos."""
    p = Plan(36, 28)
    p.r(23, 0, 35, 8, " ")
    p.north(0, 22, 0, "·LL·WW·WW·" + "·····" + "XX" + "····")
    p.t(2, 2, "ll").t(16, 2, "jj").r(11, 2, 15, 3, "K")
    p.r(19, 3, 21, 3, "#").r(20, 4, 21, 4, "#").t(21, 5, "#")
    p.north(22, 35, 9, "·" + "·NNNNNNN·ii·")
    p.r(22, 0, 22, 26, "#").r(22, 12, 22, 17, "G").r(22, 18, 22, 20, ".")
    p.r(2, 6, 18, 17, ",")
    # ---- Saeulenraster
    for x, y in ((5, 6), (10, 6), (16, 6), (5, 11), (10, 11), (16, 11), (5, 16), (10, 16), (16, 16), (5, 21), (16, 21), (19, 21)): p.t(x, y, "C")
    # ---- Parkett: Tischraster, Pflanzwand mit Sofa, zwei Sofainseln
    for x in (6, 9, 12, 14, 17): p.t(x, 8, "t")
    for x in (6, 9, 12, 14): p.t(x, 10, "t")
    for x in (9, 12, 14): p.t(x, 12, "t")
    p.t(17, 11, "t")
    p.v(5, 12, "QQQQ").v(6, 12, "EEEE").t(7, 13, "m")
    p.t(8, 15, "AA").t(11, 15, "AA").t(14, 15, "AA").t(17, 15, "AA").t(8, 16, "ZZ").t(11, 16, "ZZ").t(14, 16, "ZZ").t(17, 16, "ZZ")
    for x in (9, 11, 15, 17): p.t(x, 14, "m").t(x, 17, "m")
    # ---- Steinstreifen: Nord (Streifensofas, Sessel am Fenster), Ost (langes Sofa, Sessel), Suedwest (Sessel an der Terrassentuer)
    p.v(5, 3, "UU").v(8, 3, "VV").t(6, 4, "m").t(18, 3, "s").t(18, 4, "m").t(3, 5, "m").t(4, 4, "g")
    p.v(21, 10, "wwww").t(20, 10, "m").t(20, 12, "m").t(20, 7, "m").t(19, 7, "g").t(21, 7, "g").t(20, 15, "m").t(21, 14, "g").t(21, 16, "g")
    p.t(1, 19, "m").t(2, 19, "g").t(3, 21, "m").t(1, 21, "g").t(3, 22, "g")
    p.t(1, 24, "#").r(1, 25, 2, 25, "#").r(1, 26, 4, 26, "#")
    # ---- Bar: Tresen mit Hockern nach Norden und Osten, hinten Arbeitstresen
    p.t(7, 22, "bbb").t(10, 21, "bbbb").t(14, 22, "bb").v(16, 22, "dddd").v(7, 23, "qqq").t(8, 25, "BBBBBBBB")
    # ---- Empfang (oestlich der Glastuer)
    p.t(24, 13, "rrrrrrr").t(27, 15, "1")
    p.r(25, 22, 30, 25, ";").t(26, 22, "sss").t(26, 25, "nnn").t(25, 23, "c").t(30, 24, "c").t(28, 23, "f")
    p.t(23, 12, "P").t(34, 12, "P").t(34, 26, "P").t(23, 26, "a").t(33, 14, "k").t(33, 23, "y").t(32, 22, "e").t(33, 25, "z").t(28, 18, "o")
    p.t(12, 23, "2").t(11, 9, "3").t(18, 24, "4").t(2, 8, "5").t(3, 4, "6").t(16, 4, "7").t(13, 4, "8")
    p.t(0, 9, "T")
    p.exit(35, 19)
    return Room("Lobby Select Palace · Salinas", str(p), floor="stone", wall="cream",
        floors={";": "bluecarpet", ",": "honey"},
        walls={"i": dict(deco=G.door(kind="lift"), split=1), "N": dict(deco=G.picture("panel"), split=2),
               "W": dict(deco=G.window("garden", curtain=(236, 226, 200)), split=2), "K": dict(style="teal"), "G": dict(style="glass"),
               "L": dict(deco=G.door((176, 126, 78), "swing"), split=2), "l": dict(enter="la-sal", name="Eingang La Sal"),
               "X": dict(deco=G.door((236, 240, 240), "glass"), split=2), "j": dict(enter="xtra-time", name="Eingang Xtra Time"),
               "T": dict(enter="out", at=(-166, -142), name="Terrasse")},
        legend={"r": dict(item=F.counter("travertine", (250, 244, 230), ["monitor", "papers", "bell", "monitor", "flowers", "monitor"], staff=3)),
                "s": dict(item=F.sofa(CREAM, (70, 120, 190), "s")), "n": dict(item=F.sofa(CREAM, (250, 250, 250), "n")), "c": dict(item=F.armchair(CREAM)),
                "f": dict(item=F.table("round", WHITE, seats=0, guests=0, sets=False, deco="flower")), "P": dict(item=F.plant("palm", (60, 130, 150))),
                "k": dict(item=F.kiosk("brochure")), "y": dict(item=F.trolley()), "e": dict(item=F.who("bell")), "z": dict(item=F.cases(3)), "a": dict(item=F.kiosk("atm")),
                "o": dict(item=F.lamp("disc"), walk=True),
                "b": dict(item=F.counter("green", (60, 56, 54), ["glasses", "bottles", "taps", "glasses"], stools="n", stoolc=WHITE, staff=1, sit=0.55, hgt=15)),
                "d": dict(item=F.counter("green", (60, 56, 54), ["coffee", "cake", "coffee", "glasses"], stools="e", stoolc=WHITE, sit=0.5, hgt=15)),
                "q": dict(item=F.counter("green", (60, 56, 54), ["glasses", "bottles"], hgt=15)),
                "B": dict(item=F.counter("wood", (60, 56, 54), ["bottles", "coffee", "bottles", "glasses", "bottles", "bust", "bottles"], hgt=12)),
                "C": dict(item=F.column((30, 92, 78), "slat")),
                "t": dict(item=F.table("square", WHITE, chairc=(246, 240, 228), guests=0.55)),
                "Q": dict(item=F.plant("ficus", (250, 250, 250))),
                "E": dict(item=F.sofa(WHITE, (30, 60, 110), "e", 0.3)), "w": dict(item=F.sofa(WHITE, (30, 60, 110), "w", 0.3)),
                "A": dict(item=F.sofa(WHITE, (30, 60, 110), "n", 0.3)), "Z": dict(item=F.sofa(WHITE, (30, 60, 110), "s", 0.3)),
                "U": dict(item=F.sofa((226, 230, 236), (90, 104, 130), "e", 0.2)), "V": dict(item=F.sofa((226, 230, 236), (90, 104, 130), "w", 0.2)),
                "m": dict(item=F.table("round", WHITE, seats=0, guests=0, sets=False)), "g": dict(item=F.armchair(WHITE, 0.4))},
        labels={"1": "Rezeption", "2": "Salinas Lobby Bar", "3": "Salinas", "4": "Piacere Coffee Corner", "5": "Terrasse", "6": "La Sal",
                "7": "Xtra Time", "8": "Bühne"})


def la_sal():
    """La Sal nach den Standpunkten und der Dollhouse-Ansicht des Rundgangs Ei97nWBwGtF (keine Draufsicht freigegeben; 1 Feld = 1,25 m):
    Halle 27 x 14 Felder. Kochstationen entlang der ganzen Rueckwand vor blaugrauen Fliesen, die Schwingtueren zur Kueche dazwischen, in der
    Hallenachse zwei Buffetinseln hintereinander, Holzlamellen-Saeulen mit Kugelleuchten, Tische suedlich der Inseln und am Ostende, Glasfront
    zur Terrasse im Sueden, Zugang von der Lobby am Westende."""
    p = Plan(29, 18)
    p.north(0, 28, 0, "·BBBBBBBBBB" + "EE" + "BBBBBBBBBBBBBB")
    p.t(1, 2, "·BBBBBBBBBB" + "··" + "BBBBBBBBBBBBBB")
    # Kochstationen an der Rueckwand
    p.t(3, 4, "c").t(5, 4, "hhhhh").t(15, 4, "uuuuu").t(21, 4, "ZZ").t(24, 4, "GGG").t(8, 5, "1")
    # zwei Buffetinseln in der Achse
    p.t(7, 7, "aaaaaa").t(7, 9, "dddddd").t(7, 8, "e").t(12, 8, "e").t(15, 7, "bbbbb").t(15, 9, "kkkkk").t(15, 8, "e").t(19, 8, "e").t(17, 10, "2")
    for x, y in ((6, 6), (13, 6), (20, 6), (26, 6), (13, 8), (6, 11), (13, 11), (20, 11), (26, 11), (9, 15), (17, 15), (23, 15)): p.t(x, y, "C")
    # Tische: Suedband, Ostende, Westende
    p.lattice(2, 12, 26, 15, 3, 3, "t").lattice(5, 12, 26, 15, 6, 3, "T", on="t")
    p.lattice(22, 7, 26, 10, 2, 3, "t").t(24, 7, "T").t(2, 8, "t").t(4, 10, "T").t(2, 12, "t")
    for x, y in ((1, 6), (4, 7), (10, 11), (16, 12), (21, 9), (27, 13), (27, 4), (12, 14), (20, 14)):
        if p.g[y][x] == ".": p.t(x, y, "P")
    p.v(27, 7, "jjj").t(14, 13, "3")
    p.r(1, 17, 27, 17, "g").t(0, 5, "Y").t(1, 4, "4").r(12, 15, 15, 16, ".")
    p.exit(14)
    room = Room("La Sal", str(p), floor="honey", wall="white",
        walls={"B": dict(style="bluetile"), "E": dict(deco=G.door((176, 126, 78), "swing"), split=1, style="slatwood"), "g": dict(style="glass"),
               "Y": dict(enter="lobby-palace", name="Lobby")},
        legend={"G": dict(item=F.grill("grill")), "Z": dict(item=F.grill("pizza")),
                "h": dict(item=F.counter("gold", (250, 250, 248), ["chafing", "chafing", "food", "chafing", "plates"], guard=True, staff=1, role="chef")),
                "u": dict(item=F.counter("gold", (250, 250, 248), ["food", "chafing", "salad", "plates"], guard=True, staff=1, role="chef")),
                "a": dict(item=F.counter("gold", (250, 250, 248), ["fruit", "fruit", "bread", "cake", "plates"], guard=True)),
                "d": dict(item=F.counter("gold", (250, 250, 248), ["salad", "salad", "food", "salad", "plates"], guard=True)),
                "b": dict(item=F.counter("gold", (250, 250, 248), ["food", "chafing", "food", "plates"], guard=True)),
                "k": dict(item=F.counter("gold", (250, 250, 248), ["cake", "fruit", "cake", "plates"], guard=True)),
                "e": dict(item=F.counter("gold", (250, 250, 248), ["plates"])), "c": dict(item=G.cart("bread")),
                "j": dict(item=F.counter("gold", (250, 250, 248), ["juice", "coffee", "glasses"])),
                "C": dict(item=F.column((206, 160, 104), "slat")),
                "t": dict(item=F.table("square", (232, 204, 156), chairc=(196, 110, 80), guests=0.6)), "T": dict(item=F.table("square", (232, 204, 156), chairc=(86, 150, 160), guests=0.6)),
                "P": dict(item=F.plant("palm", (60, 130, 170)))},
        labels={"1": "Show-Cooking · Grill · Pizza · Pasta", "2": "Buffet", "3": "La Sal", "4": "Lobby"})
    G.hood(room, 21, 4, 22, 4); G.hood(room, 24, 4, 26, 4)
    for x, y in ((6, 6), (13, 6), (20, 6), (26, 6), (6, 11), (13, 11), (20, 11), (26, 11)):
        for dx, dy in ((-0.2, 0.3), (1.2, 0.3)): F.lampat(room, (x + dx) * T, (y + dy) * T, "globe")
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
    # Portal (Vorplatz und Terrasse La Doña liegen auf der Aussenkarte)
    p.r(19, 21, 28, 22, "X").t(23, 21, "cc").t(21, 21, "V").t(26, 21, "U")
    p.r(4, 22, 18, 23, "R")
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
    p.g[22][24] = "x"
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
        labels={"1": "La Doña · oranges Zimmer", "2": "La Doña · Kaminraum", "3": "La Doña", "4": "Bar", "7": "Il Palazzo", "8": "Il Palazzo · Nebenraum"})
    F.beams(room, (17.5, 19.5, 21.5), 5, 19, (240, 236, 228))
    return room


def build():
    return {"lobby-palace": salinas_lobby, "la-sal": la_sal, "sa-prunera": sa_prunera, "dona-palazzo": dona_palazzo}
