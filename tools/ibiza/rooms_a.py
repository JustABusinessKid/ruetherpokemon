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
    """Lobby nach Sebis Skizze vom 15.12.2026 (er kennt das Haus): Eingang unten in die Halle, Anmeldung in der Mitte (links und rechts
    geht es daran vorbei), dahinter ein Sitzbereich, an der Rueckwand links der Shop und der Durchgang auf die andere Seite, der Eingang
    La Sal hinten in der rechten Wand. Links durch die Glastuer
    die Salinas-Halle mit der Bar; diese nach der Draufsicht des Rundgangs UCAuJm9KWxE (1 Feld = 1,25 m): Steingang von der Glastuer zur
    Fensterfront, suedlich davon die Bar mit vorspringendem Mittelteil, noerdlich das Parkettfeld im Saeulenraster 5 x 5 Felder mit
    Tischraster und Sofainseln, an der Nordwand Buehne mit tuerkisem Vorhang und die Tuer zum Xtra Time. Halle selbst: kein Rundgang."""
    q = Plan(23, 28)                                   # ---- Salinas-Halle (wird unten um D Zeilen versetzt eingesetzt)
    q.north(0, 22, 0, "·WW·WW·WW·" + "·····" + "XX" + "····")
    q.t(16, 2, "jj").r(11, 2, 15, 3, "K")
    q.r(19, 3, 21, 3, "#").r(20, 4, 21, 4, "#").t(21, 5, "#")
    q.r(22, 12, 22, 17, "G").r(22, 18, 22, 20, ".")
    q.r(2, 6, 18, 17, ",")
    for x, y in ((5, 6), (10, 6), (16, 6), (5, 11), (10, 11), (16, 11), (5, 16), (10, 16), (16, 16), (5, 21), (16, 21), (19, 21)): q.t(x, y, "C")
    for x in (6, 9, 12, 14, 17): q.t(x, 8, "t")
    for x in (6, 9, 12, 14): q.t(x, 10, "t")
    for x in (9, 12, 14): q.t(x, 12, "t")
    q.t(17, 11, "t")
    q.v(5, 12, "QQQQ").v(6, 12, "EEEE").t(7, 13, "m")
    q.t(8, 15, "AA").t(11, 15, "AA").t(14, 15, "AA").t(17, 15, "AA").t(8, 16, "ZZ").t(11, 16, "ZZ").t(14, 16, "ZZ").t(17, 16, "ZZ")
    for x in (9, 11, 15, 17): q.t(x, 14, "m").t(x, 17, "m")
    q.v(5, 3, "UU").v(8, 3, "VV").t(6, 4, "m").t(18, 3, "s").t(18, 4, "m").t(3, 5, "m").t(4, 4, "g")
    q.v(21, 10, "wwww").t(20, 10, "m").t(20, 12, "m").t(20, 7, "m").t(19, 7, "g").t(21, 7, "g").t(20, 15, "m").t(21, 14, "g").t(21, 16, "g")
    q.t(1, 19, "m").t(2, 19, "g").t(3, 21, "m").t(1, 21, "g").t(3, 22, "g")
    q.t(1, 24, "#").r(1, 25, 2, 25, "#").r(1, 26, 4, 26, "#")
    q.t(7, 22, "bbb").t(10, 21, "bbbb").t(14, 22, "bb").v(16, 22, "dddd").v(7, 23, "qqq").t(8, 25, "BBBBBBBB")
    q.t(12, 23, "2").t(11, 9, "3").t(18, 24, "4").t(16, 4, "7").t(13, 4, "8")
    D = 8
    p = Plan(36, 28 + D, " ")
    for y, row in enumerate(q.g):
        for x, c in enumerate(row): p.g[y + D][x] = c
    # ---- Halle: Rueckwand mit Shop, Durchgang, La Sal
    p.r(22, 0, 35, 35, "#").r(22, 12 + D, 22, 17 + D, "G").r(22, 18 + D, 22, 20 + D, ".").r(23, 3, 34, 34, ".")
    p.t(23, 1, "·HHOO·DD····").t(26, 2, "hh").t(29, 2, "uu").v(35, 5, "ll")      # La Sal: hinten, aber in der rechten Wand
    p.t(25, 4, "5").t(29, 4, "9").t(33, 4, "6")
    p.v(0, 19, "YY")                                  # v30: Aussentuer der Salinas-Halle (Sebis Tuer „Salinas Lobby Bar“, Feld 83/77)
    # ---- Sitzbereich hinter der Anmeldung
    p.r(26, 8, 31, 13, ";").t(27, 8, "sss").t(27, 13, "nnn").t(26, 10, "c").t(31, 11, "c").t(28, 10, "f").t(29, 11, "f")
    p.v(34, 8, "ww").v(34, 11, "ww").t(33, 10, "m").v(23, 8, "EE").v(23, 12, "EE").t(24, 10, "m").t(23, 5, "P").t(34, 3, "P").t(34, 14, "P").t(28, 15, "o")
    # ---- Anmeldung vor ihrer Rueckwand, links und rechts daran vorbei geht es nach hinten
    p.r(26, 17, 32, 19, "#").t(26, 18, "ii·NNNN").t(26, 21, "rrrrrr").t(29, 23, "1")
    # ---- Eingangsbereich
    p.t(24, 30, "sss").t(25, 31, "f").t(24, 32, "nnn").t(23, 34, "a").t(34, 24, "k").t(33, 31, "y").t(32, 30, "e").t(34, 33, "z").t(34, 28, "P").t(23, 23, "P").t(29, 27, "o")
    p.v(35, 20, "pp")                                 # v31: Tuer „Nur fuer Personal“ rechts der Anmeldung (ausgedacht) -> Personalgang, Fundbuero
    p.exit(29)
    room = Room("Lobby Select Palace · Salinas", str(p), floor="stone", wall="cream",
        floors={";": "bluecarpet", ",": "honey"},
        walls={"i": dict(deco=G.door(kind="lift"), split=1), "N": dict(deco=G.picture("panel"), split=2),
               "W": dict(deco=G.window("garden", curtain=(236, 226, 200)), split=2), "K": dict(style="teal"), "G": dict(style="glass"),
               "L": dict(deco=G.door((176, 126, 78), "swing"), split=2), "l": dict(enter="la-sal", name="Eingang La Sal"),
               "X": dict(deco=G.door((236, 240, 240), "glass"), split=2), "j": dict(enter="xtra-time", name="Eingang Xtra Time"),
               "H": dict(deco=G.shelf("goods", (236, 228, 210)), split=2), "O": dict(deco=G.door((236, 240, 240), "glass"), split=2),
               "h": dict(enter="shop", name="Shop"), "D": dict(deco=G.door((236, 240, 240), "glass"), split=2),
               "u": dict(enter="out", at=(-129, -116), name="Durchgang"), "p": dict(enter="personal", name="Nur für Personal"),
               "Y": dict(enter="out", at=(-91.25, -91.25), name="Terrasse")},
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
        labels={"1": "Rezeption", "2": "Salinas Lobby Bar", "3": "Salinas", "4": "Piacere Coffee Corner", "5": "Shop", "6": "La Sal",
                "7": "Xtra Time", "8": "Bühne", "9": "Durchgang"})
    room.zone("rezeption", "Rezeption Palace", "rezeption", (23, 16, 34, 25), "rezeption", "fundbuero", "check-in")
    room.zone("sitzgruppe", "Lobby · Sitzgruppe hinter der Rezeption", "lounge", (23, 7, 34, 15), "sitzgruppe")
    room.zone("rueckwand", "Lobby · Shop-Eingang, Durchgang, Tür La Sal", "halle", (23, 3, 35, 6), "shop-eingang")
    room.zone("eingang", "Lobby · Eingangshalle", "halle", (23, 26, 34, 34), "eingang", "geldautomat", "gepaeck")
    room.zone("salinas", "Salinas-Halle", "bar", (1, 13, 21, 27), "tische", "sofas")
    room.zone("buehne", "Salinas · Bühne", "buehne", (9, 9, 19, 12), "buehne", "live-musik")
    room.zone("lounge", "Salinas · Lounge am Fenster", "lounge", (1, 11, 8, 12), "sofas")
    room.zone("bar", "Salinas Lobby Bar", "bar", (1, 28, 14, 34), "bar", "theke")
    room.zone("piacere", "Piacere · Kaffee-Ecke", "bar", (15, 28, 21, 34), "kaffee", "kuchen")
    room.spot("buehne", 13.5 * T, 12.5 * T, "podium")
    return room


def la_sal():
    """La Sal im Raster 0,8 m je Feld. Der Rundgang Ei97nWBwGtF gibt keine Draufsicht frei; Grundlage ist sein Dollhouse-Standbild, mit
    der bekannten Kameralage auf die Bodenebene entzerrt (vorlage/rectify.py, Oeffnungswinkel 30 Grad; die Kamerastandpunkte der Standbilder
    liegen damit genau in den Gaengen). Halle 35,5 x 18 m: Kochstationen an der Rueckwand, dazwischen die Nische zu den Kuechentueren, im
    Westteil zwei parallele Buffetinseln (je 2,5 x 6 m, quer zur Halle), Saeulenraster 5,5 x 5,9 m, Tische westlich, suedlich und oestlich,
    Glasfront zur Terrasse im Sueden, Zugang von der Lobby im Nordwesten."""
    p = Plan(47, 31, " ")
    p.r(0, 4, 46, 30, "#").r(1, 7, 45, 29, ".").t(1, 5, "·······BBBBBBB" + "·······" + "BBBBBBBBBBBBBBBBBBBBBBB·").t(8, 6, "BBBBBBB").t(22, 6, "BBBBBBBBBBBBBBBBBBBBBBB")
    p.r(14, 0, 22, 6, "#").r(15, 3, 21, 6, ".").t(17, 1, "EE").t(19, 4, "c")               # Nische zu den Kuechentueren
    p.t(17, 2, "KK")                                                                      # v31: die Schwingtueren fuehren in den Personalbereich
    p.r(1, 0, 7, 6, "#").r(2, 3, 6, 6, ".").t(3, 1, "DD").t(3, 2, "yy").t(5, 4, "4")          # Zugang von der Lobby
    # Kochstationen
    p.t(8, 8, "hhhhh").t(23, 8, "uuuu").t(29, 8, "ZZZ").t(33, 8, "uu").t(36, 8, "GGG").t(39, 8, "hhhh").t(26, 10, "1")
    # zwei Buffetinseln quer zur Halle
    for x, a, b in ((10, "a", "d"), (17, "b", "k")):
        p.v(x, 12, a * 6).v(x + 2, 12, b * 6).t(x, 11, "eee").t(x, 18, "eee")
    p.t(14, 15, "2")
    cols = [(x, y) for x in (8, 14, 21, 28, 35, 42) for y in (10, 18, 25)]
    for x, y in cols: p.t(x, y, "C")
    # Tische: Westen, Sueden, Osten
    p.lattice(3, 10, 5, 19, 3, 3, "t").lattice(2, 22, 44, 28, 3, 3, "t").lattice(24, 12, 44, 18, 3, 3, "t")
    p.lattice(5, 22, 44, 28, 6, 3, "T", on="t").lattice(27, 12, 44, 18, 6, 3, "T", on="t")
    for x, y in ((2, 8), (6, 20), (13, 21), (22, 13), (30, 20), (40, 20), (45, 9), (45, 28), (1, 28)):
        if p.g[y][x] == ".": p.t(x, y, "P")
    p.v(45, 13, "jjj").t(30, 21, "3")
    p.r(1, 30, 45, 30, "g").r(22, 24, 25, 29, ".").exit(24)      # Weg vom Terrassenausgang in die Halle frei
    room = Room("La Sal", str(p), floor="honey", wall="white",
        walls={"B": dict(style="bluetile"), "E": dict(deco=G.door((176, 126, 78), "swing"), split=1, style="slatwood"), "g": dict(style="glass"),
               "D": dict(deco=G.door((236, 240, 240), "glass"), split=2), "y": dict(enter="lobby-palace", name="Lobby"),
               "K": dict(enter="personal", name="Küche · nur für Personal", style="slatwood")},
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
    G.hood(room, 29, 8, 31, 8); G.hood(room, 36, 8, 38, 8)
    for x, y in cols:
        for dx, dy in ((-0.2, 0.3), (1.2, 0.3)): F.lampat(room, (x + dx) * T, (y + dy) * T, "globe")
    room.zone("zugang", "La Sal · Zugang von der Lobby", "halle", (2, 3, 6, 6), "eingang")
    room.zone("kuechennische", "La Sal · Nische vor der Küche", "halle", (15, 3, 21, 6), "kuechenzugang")
    room.zone("kochstationen", "La Sal · Kochstationen", "buffet", (7, 7, 45, 9), "show-cooking", "grill", "pizza", "pasta")
    room.zone("buffet", "La Sal · Buffetinseln", "buffet", (9, 10, 20, 19), "buffet", "obst", "salat", "kuchen")
    room.zone("getraenke", "La Sal · Getränkestation", "buffet", (43, 12, 45, 16), "saft", "kaffee")
    room.zone("tische-west", "La Sal · Tische im Westen", "restaurant", (1, 10, 8, 20), "tische")
    room.zone("tische-ost", "La Sal · Tische im Osten", "restaurant", (21, 10, 42, 20), "tische")
    room.zone("tische-fenster", "La Sal · Tische an der Glasfront", "restaurant", (1, 21, 45, 29), "tische", "terrassenblick")
    return room


def sa_prunera():
    """Sa Prunera nach der Draufsicht des Rundgangs jJUf4GctX3D im Raster 0,8 m je Feld (Massstab aus den Kamerapositionen: die Standpunkte
    spannen 29 x 20 m). Der Scan ist lueckenhaft (Waende und Randbereiche fehlen), sicher sind: Halle ca. 34 x 15 m, in der Mitte die
    quadratische Show-Cooking-Insel 5 x 5 m mit den orangen Bluetenleuchten, links davon zwei schmale Buffetinseln, rechts eine, Zugang
    unten in der Mitte ueber einen kurzen Gang, Fluegel unten links und rechts. Tische: Lage nur dort belegt, wo der Scan Stuehle zeigt."""
    p = Plan(47, 31, " ")
    p.r(1, 0, 45, 23, "#").r(2, 3, 44, 22, ".").t(2, 1, "·MMMMMMMMMM··KKKKK·E··WWWW·WWWW·WWWW·YYYYYY·")
    p.r(1, 23, 12, 27, "#").r(2, 23, 11, 26, ".").r(21, 23, 26, 30, "#").r(22, 23, 25, 29, ".").r(27, 23, 45, 29, "#").r(28, 23, 44, 28, ".")
    # Show-Cooking-Insel in der Mitte, Buffetinseln
    p.t(20, 12, "hhhhhhh").t(20, 17, "aaaaaaa").v(20, 13, "dddd").v(26, 13, "bbbb").t(22, 14, "GGG").t(23, 19, "1")
    p.v(14, 9, "fffff").v(17, 14, "eeee").v(31, 16, "jjjj").t(15, 11, "2")
    for x, y in ((10, 10), (29, 10), (37, 12), (10, 19), (36, 20), (6, 6), (40, 6)): p.t(x, y, "C")
    # Tische: Nordzone, links, rechts, Fluegel
    p.lattice(4, 5, 42, 7, 3, 2, "t").lattice(4, 15, 12, 21, 3, 3, "t").lattice(34, 9, 43, 18, 3, 3, "t")
    p.lattice(29, 24, 43, 27, 3, 3, "t").lattice(3, 24, 10, 25, 3, 2, "t").t(13, 16, "t").t(16, 20, "t").t(28, 13, "t").t(28, 20, "t")
    for x in range(6, 44, 7):
        for y in (9, 20):
            if p.g[y][x] == ".": p.t(x, y, "o")
    p.t(42, 20, "L").t(40, 22, "3").t(2, 21, "P").t(44, 22, "P").t(22, 23, "g").t(18, 10, "g")
    p.r(23, 27, 24, 29, ".").exit(24)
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
    G.hood(room, 22, 14, 24, 14, (176, 182, 190))
    for i in range(36):          # weisse Akustikscheiben unter der Decke
        cx, cy = (3 + (i * 7) % 41) * T, (5 + (i * 5) % 17) * T
        room.top(lambda d, im, cx=cx, cy=cy, i=i: d.ellipse([cx - 22 - (i % 3) * 6, cy - 44 - (i % 3) * 3, cx + 22 + (i % 3) * 6, cy - 18 + (i % 3) * 3], fill=(255, 255, 255, 60), outline=(255, 255, 255, 140)))
    room.zone("showcooking", "Sa Prunera · Show-Cooking-Insel", "buffet", (19, 11, 27, 18), "show-cooking", "grill")
    room.zone("buffet", "Sa Prunera · Buffetinseln", "buffet", (13, 8, 18, 18), "buffet", "salat", "kuchen")
    room.zone("getraenke", "Sa Prunera · Getränkestation", "buffet", (30, 15, 32, 20), "saft", "kaffee")
    room.zone("tische-nord", "Sa Prunera · Tische an der Rückwand", "restaurant", (2, 3, 44, 8), "tische")
    room.zone("tische-ost", "Sa Prunera · Tische am Fenster", "restaurant", (33, 9, 44, 22), "tische", "weinregal")
    room.zone("tische-west", "Sa Prunera · Tische im Westen", "restaurant", (2, 9, 12, 22), "tische")
    room.zone("fluegel-ost", "Sa Prunera · Seitenflügel Ost", "restaurant", (28, 23, 44, 28), "tische")
    room.zone("fluegel-west", "Sa Prunera · Seitenflügel West", "restaurant", (2, 23, 11, 26), "tische")
    room.zone("zugang", "Sa Prunera · Zugang", "halle", (22, 23, 25, 29), "eingang")
    return room


def dona_palazzo():
    """La Doña und Il Palazzo, massgetreu nach den Draufsichten der Rundgaenge BWuRK61Xb3w und EbUJ4DxKZZy im Raster 0,75 m je Feld (die
    Raeume sind klein: ein Tisch mit Stuehlen braucht 3 Felder). Beide teilen Eingang und Bar (Fischgraet-Boden, tuerkise Schuppenfront).
    Links La Doña: Raum A mit Sitznischen hinter Trennwaenden, darueber der grosse Ziegelboden-Raum B mit der Anrichte-Insel, ganz oben der
    schmale Raum C. Rechts Il Palazzo: Raum an der Bar, der grosse Raum mit rundem Tisch, Flur an der Kueche vorbei zu zwei Nebenraeumen."""
    p = Plan(69, 47, " ")
    def room(x0, y0, x1, y1, fl=".", face=None):
        p.r(x0 - 1, y0 - 3, x1 + 1, y1 + 1, "#").r(x0, y0, x1, y1, fl)
        if face: p.r(x0, y0 - 2, x1, y0 - 1, face)
    # ---- La Doña C (oben), B (Mitte), A (unten), Bar
    room(8, 3, 15, 13, ":", "O"); room(1, 17, 16, 27, ":", "O"); room(9, 31, 22, 38, ",", "H"); room(24, 31, 35, 38, "c", "S")
    p.r(12, 14, 13, 16, ":").r(13, 28, 14, 30, ":").r(23, 34, 23, 36, "c").t(10, 1, "W").t(14, 1, "A").t(3, 15, "WW").t(8, 15, "FF")
    p.v(9, 5, "tt").v(9, 9, "tt").t(9, 12, "t").t(14, 4, "t").t(14, 8, "t").t(14, 11, "t").t(11, 7, "1")
    p.t(2, 18, "t").t(5, 17, "t").t(8, 17, "t").v(5, 22, "tt").v(9, 22, "tt").t(1, 22, "t").t(3, 26, "t").t(9, 27, "t").t(7, 20, "2")
    p.t(12, 19, "qqq").t(12, 25, "qqq").r(12, 20, 14, 24, "#").v(16, 21, "kkkk")
    p.v(13, 31, "###").v(16, 31, "###").t(10, 32, "d").t(12, 32, "d").t(18, 32, "d").t(20, 32, "d").t(22, 32, "d")
    p.v(11, 36, "dd").t(19, 37, "d").t(21, 37, "d").t(16, 35, "3").t(15, 37, "p").t(17, 34, "l")
    # Bar: Rueckwand mit Flaschen, Tresen nach Sueden, links die Wand mit dem Schriftzug und der Bank
    p.t(28, 29, "LLLLLLL").t(25, 29, "II").v(27, 31, "eee").t(27, 34, "bbbbbbbb").v(24, 32, "kk").t(31, 36, "4").t(35, 38, "P")
    p.g[39][29] = "x"
    # ---- Il Palazzo: Raum an der Bar, grosser Raum, Kueche, Flur, zwei Nebenraeume
    room(37, 31, 47, 37, ".", "M"); room(45, 31, 56, 45, ".", "M"); p.r(44, 31, 47, 37, ".").r(36, 34, 36, 36, "c")      # v31: Spalte 44 war zugemauert, Il Palazzo dahinter unerreichbar
    p.r(48, 26, 53, 30, "#").t(48, 29, "TTTT")
    room(54, 22, 56, 30, ".", None); p.r(54, 28, 56, 31, ".")      # v31: bis Zeile 31, sonst trennt die eigene Mauer den Flur vom grossen Raum
    room(58, 19, 67, 27, ".", "M"); room(58, 31, 67, 38, ".", "M"); p.t(57, 23, ".").t(57, 24, ".").t(57, 35, ".").t(57, 36, ".")
    p.t(39, 29, "G").t(43, 29, "N").t(60, 17, "G").t(64, 17, "G").t(60, 29, "E").t(65, 29, "G")
    for x in (38, 40, 42, 44): p.t(x, 32, "u")
    p.t(45, 34, "u").t(42, 35, "u").t(38, 37, "u").t(42, 37, "u").t(41, 34, "7")
    p.t(49, 34, "RRR").t(54, 36, "RR").t(52, 40, "Z").v(46, 39, "RR").t(56, 41, "u").t(46, 44, "u").t(51, 44, "u").t(54, 44, "u").t(50, 38, "o").t(49, 42, "8")
    p.t(59, 21, "u").t(63, 21, "u").t(66, 24, "u").t(59, 26, "u").t(63, 26, "u").t(62, 23, "9")
    p.v(58, 32, "ss").t(60, 32, "u").t(63, 32, "u").t(66, 32, "u").t(59, 37, "u").t(63, 37, "u").t(66, 36, "u").t(47, 45, "Y")
    orange = (232, 96, 150)
    room_ = Room("La Doña · Il Palazzo", str(p), floor="wood", wall="damask",
        floors={":": "brickfloor", ",": "greywood", "c": "chevron"},
        walls={"O": dict(style="yellowblue"), "W": dict(deco=G.window("garden", curtain=(96, 70, 76))), "A": dict(deco=G.picture("abstract", (60, 40, 30))), "F": dict(deco=G.picture("fireplace")),
               "H": dict(style="cowhide"), "I": dict(deco=G.sign(col=(52, 54, 60), ink=(250, 250, 250)), style="slate"),
               "L": dict(deco=G.shelf("bottles", (176, 126, 78), lit=True), style="slatwood"), "S": dict(style="slatwood"),
               "M": dict(style="damask"), "G": dict(deco=G.window("garden", curtain=(150, 110, 130))), "N": dict(deco=G.picture("mirror", (200, 204, 210))),
               "T": dict(deco=G.passthru()), "E": dict(deco=G.picture("abstract", (214, 184, 96)))},
        legend={"t": dict(item=F.table("square", (70, 48, 34), chairc=(150, 84, 50), guests=0.6, runner=orange), floor="brickfloor"),
                "p": dict(item=F.column((120, 84, 56), "slat"), floor="greywood"),
                "d": dict(item=F.table("square", (70, 48, 34), chairc=(206, 170, 110), style="high", guests=0.6, runner=orange), floor="greywood"),
                "l": dict(item=F.lamp("lantern"), walk=True),
                "b": dict(item=F.counter("scale", (60, 56, 54), ["bottles", "glasses", "ice", "fruit", "bottles", "glasses"], stools="s", stoolc=(60, 56, 54), staff=2, hgt=15), floor="chevron"),
                "e": dict(item=F.counter("scale", (60, 56, 54), ["glasses", "bottles"], hgt=15), floor="chevron"),
                "k": dict(item=G.bench((40, 40, 46))), "P": dict(item=F.plant("ficus"), floor="chevron"),
                "q": dict(item=F.counter("wood", (40, 40, 46), ["plates", "glasses", "bread"], hgt=13), floor="brickfloor"),
                "u": dict(item=F.table("round", cloth=(255, 255, 255), chairc=(110, 140, 160), guests=0.6, deco="candle")),
                "R": dict(item=F.table("square", cloth=(255, 255, 255), chairc=(110, 140, 160), guests=0.6, deco="candle")),
                "Z": dict(item=F.table("round", cloth=(255, 255, 255), chairc=(110, 140, 160), guests=0.7, deco="flower")),
                "s": dict(item=F.counter("stone", (250, 250, 246), ["bread", "glasses", "cake"], hgt=13)),
                "o": dict(item=F.lamp("black5"), walk=True), "Y": dict(item=F.plant("ficus"))},
        labels={"1": "La Doña · Raum C", "2": "La Doña · Ziegelraum", "3": "La Doña", "4": "Bar", "7": "Il Palazzo", "8": "Il Palazzo · großer Raum", "9": "Il Palazzo · Nebenraum"})
    for zid, name, kind, rect, tags in (
            ("la-dona-c", "La Doña · Raum C", "restaurant", (8, 3, 15, 16), ("tische", "mexikanisch")), ("la-dona-b", "La Doña · Ziegelraum", "restaurant", (1, 17, 16, 30), ("tische", "mexikanisch", "kamin")),
            ("la-dona-a", "La Doña · Raum an der Bar", "restaurant", (9, 31, 23, 38), ("tische", "mexikanisch")), ("bar", "Bar von La Doña und Il Palazzo", "bar", (24, 31, 36, 38), ("bar", "eingang")),
            ("il-palazzo-bar", "Il Palazzo · Raum an der Bar", "restaurant", (37, 31, 44, 37), ("tische", "italienisch")),
            ("il-palazzo-saal", "Il Palazzo · großer Raum", "restaurant", (45, 31, 56, 45), ("tische", "italienisch")),
            ("il-palazzo-flur", "Il Palazzo · Flur an der Küche", "halle", (54, 22, 57, 30), ("kuechenzugang",)),
            ("il-palazzo-nord", "Il Palazzo · Nebenraum Nord", "restaurant", (58, 19, 67, 27), ("tische", "italienisch")),
            ("il-palazzo-ost", "Il Palazzo · Nebenraum Ost", "restaurant", (57, 31, 67, 38), ("tische", "italienisch", "anrichte"))):
        room_.zone(zid, name, kind, rect, *tags)
    return room_


def build():
    return {"lobby-palace": salinas_lobby, "la-sal": la_sal, "sa-prunera": sa_prunera, "dona-palazzo": dona_palazzo}
