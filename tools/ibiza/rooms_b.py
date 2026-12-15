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
    # Glasfront zur Terrasse
    p.wall(0, 19, 43, 20, gaps=[(12, 19), (12, 20), (13, 19), (13, 20), (30, 19), (30, 20), (31, 19), (31, 20)], ch="g")
    # Oval-Terrasse
    p.r(1, 21, 42, 26, ":")
    for k, n in enumerate((7, 4, 2, 1)):
        p.r(1, 26 - k if k else 26, n, 26 - k, "^").r(42 - n + 1, 26 - k, 42, 26 - k, "^")
        p.r(1, 21 + k, max(1, n - 3), 21 + k, "^").r(42 - max(1, n - 3) + 1, 21 + k, 42, 21 + k, "^")
    p.lattice(8, 23, 36, 25, 5, 2, "h", stagger=True, on=":").t(6, 22, "y").t(37, 22, "y").t(21, 22, "7").t(16, 25, "w").t(27, 25, "w")
    p.r(0, 21, 0, 27, "e").r(43, 21, 43, 27, "e").r(0, 27, 43, 27, "e")
    p.exit(22)
    return Room("Kongresszentrum", str(p), floor="oak", wall="orange",
        floors={",": "sandcarpet", ":": "paving", "^": "grass"},
        walls={"S": dict(deco=G.picture("screen")), "V": dict(deco=G.picture("tv")), "K": dict(deco=G.door((26, 26, 30), "curtain")), "A": dict(deco=G.picture("abstract")),
               "E": dict(deco=G.door((190, 150, 100), "wood")), "D": dict(deco=G.picture("plan")), "g": dict(style="glass"), "e": dict(style="hedge")},
        legend={"L": dict(item=G.stand("lectern")), "f": dict(item=G.stand("flip")), "s": dict(item=G.seats((226, 210, 180))),
                "u": dict(item=F.table("square", (236, 224, 200), chairc=(226, 150, 96), guests=0.5, sets=False)),
                "r": dict(item=F.table("round", cloth=(255, 255, 255), chairc=(226, 210, 180), guests=0.5, deco="number")),
                "q": dict(item=F.counter("white", (250, 250, 250), ["papers", "monitor", "flowers"], staff=2)), "R": dict(item=G.stand("rollup")),
                "H": dict(item=G.stand("hightable")), "c": dict(item=F.counter("wood", (250, 250, 250), ["coffee", "cake", "juice", "fruit", "glasses"], staff=1)),
                "P": dict(item=F.plant("palm")), "o": dict(item=F.lamp("disc"), walk=True), "h": dict(item=G.stand("hightable")),
                "y": dict(item=G.tree("olive", 30), floor="paving"), "w": dict(item=G.parasol("white", 24), floor="paving")},
        labels={"1": "Es Vedrà · 278 m²", "2": "Sa Conillera", "3": "Tagomago", "4": "S'Espalmador", "5": "Formentera · 210 m²", "6": "Anmeldung", "7": "Oval-Terrasse"})


def spa():
    """Zentropia nach dem Rundgang: Eingang im Westen (geschnitzte Tuer, Glasvorraum) in den fast quadratischen Empfang, rechts die
    schmale Beckenhalle (langes Becken an der Rueckwand, Wolkenleuchten, S-Liegen, Tauchbecken am Ende), Querflur zu 3 Behandlungsraeumen;
    draussen frei geformtes Becken mit Schwallklingen, S-Liegen, grauen Schirmen, weissem Duschkubus und Bali-Bett; Spinning unter der Pergola."""
    p = Plan(34, 28)
    p.north(0, 33, 0, "·NNN·A··" + "·" + "WWWW·WWWW·WWWW·" + "·" + "·IIII··")
    # ---- Empfang
    p.r(9, 0, 9, 11, "#").r(9, 6, 9, 7, ".")
    p.t(3, 4, "rrrr").t(8, 4, "k").t(7, 6, "C").t(3, 8, "t").t(6, 9, "g").t(4, 6, "1").t(1, 9, "k")
    # ---- Beckenhalle
    p.r(25, 0, 25, 11, "#").r(25, 7, 25, 8, ".")
    p.r(10, 3, 20, 5, "w").r(22, 3, 24, 4, "c").t(21, 5, "R").t(22, 5, "RRR")
    for x in (11, 14, 17, 20): p.t(x, 6, "o")
    for x in (10, 13, 16, 19): p.t(x, 8, "LL")
    p.t(15, 7, "2").t(23, 6, "3").t(24, 9, "k")
    # ---- Aussenbereich (rechts)
    p.r(26, 3, 32, 25, "_")
    p.t(27, 5, "S").t(31, 5, "S").t(29, 4, "4")
    p.r(27, 9, 31, 13, "O").t(28, 8, "bbb").t(28, 11, "5")
    p.t(26, 16, "LL").t(26, 18, "LL").t(30, 16, "LL").t(30, 18, "LL").t(29, 17, "u").t(28, 19, "u")
    p.r(29, 21, 31, 22, "D").t(26, 22, "k").t(32, 24, "k").t(26, 25, "K").t(32, 14, "K")
    # ---- Flur und Behandlungsraeume
    p.wall(0, 10, 25, 11, gaps=[(4, 10), (4, 11), (5, 10), (5, 11)], deco="··········AA····Q")
    p.r(21, 12, 21, 21, "#").r(21, 12, 21, 13, "G").t(21, 12, ".")
    p.wall(0, 14, 21, 15, gaps=[(3, 14), (3, 15), (10, 14), (10, 15), (17, 14), (17, 15)], ch="X")
    p.r(7, 14, 7, 21, "#").r(14, 14, 14, 21, "#")
    for x in (1, 8, 15):
        p.r(x + 3, 17, x + 3, 18, "M").t(x, 19, "qq").t(x + 5, 16, "d" if x == 8 else "k")
    p.t(18, 19, "·").t(19, 18, "UU").t(2, 12, "h").t(12, 12, "6").t(3, 17, "7")
    # ---- Spinning-Terrasse unter der Pergola
    p.r(0, 20, 21, 21, "#").r(1, 22, 20, 25, "=").r(21, 22, 21, 27, "#").r(21, 23, 21, 24, "=")
    p.t(3, 23, "iiiiii").t(11, 23, "iiiiii").t(10, 25, "z").t(18, 25, "E").t(9, 22, "8")
    p.r(0, 26, 33, 27, "e").r(0, 22, 0, 25, "e").r(33, 3, 33, 25, "e")
    p.exit(0, 7)
    room = Room("Zentropia Spa · Gym", str(p), floor="stone", wall="white",
        floors={"_": "paving", "=": "darkwood", ";": "travertine"},
        walls={"N": dict(deco=G.shelf("products", (240, 236, 228), lit=True)), "A": dict(deco=G.picture("abstract")), "Q": dict(deco=G.picture("clock")),
               "W": dict(deco=G.window("garden", shaft=True)), "I": dict(deco=G.door(kind="niche"), split=1), "X": dict(style="stonewall"), "G": dict(style="glass"), "e": dict(style="hedge")},
        legend={"r": dict(item=F.counter("weave", (250, 248, 240), ["towels", "monitor", "towels", "flowers"], staff=2, role="spa")),
                "k": dict(item=F.plant("cactus")), "K": dict(item=G.tree("palm", 28), floor="paving"), "C": dict(item=F.column((150, 150, 150), "stone")),
                "t": dict(item=F.table("round", (176, 126, 78), chairc=(40, 40, 46), style="rattan", guests=0.4)), "g": dict(item=F.who("robe")), "d": dict(item=F.who("spa")), "h": dict(item=F.who("robe", 2)),
                "w": dict(item=G.water((90, 206, 214), (232, 216, 184), people=0.06), floor="travertine"), "c": dict(item=G.water((150, 226, 240), (232, 216, 184), "cold"), floor="travertine"),
                "R": dict(item=G.rail(), floor="travertine"), "o": dict(item=F.lamp("cloud"), walk=True),
                "L": dict(item=G.slounger(0.5), split=2), "S": dict(item=G.shower(), floor="paving"),
                "O": dict(item=G.water((110, 216, 236), (150, 146, 138), people=0.05), floor="paving"), "b": dict(item=G.piece("blade"), floor="paving", split=1),
                "u": dict(item=G.parasol("grey", 26), floor="paving"), "D": dict(item=G.daybed(), floor="paving"),
                "M": dict(item=G.massage()), "q": dict(item=F.counter("dark", (104, 64, 40), ["towels", "flowers", "bottles"], hgt=12)), "U": dict(item=G.water((240, 250, 252), (250, 250, 250), "cold")),
                "i": dict(item=G.gym("spin"), floor="darkwood"), "z": dict(item=F.who("anim"), floor="darkwood"), "E": dict(item=F.kiosk("water"), floor="darkwood")},
        labels={"1": "Empfang Zentropia", "2": "Beckenhalle", "3": "Tauchbecken", "4": "Duschen", "5": "Außenbecken", "6": "Behandlungsräume", "7": "Massage", "8": "Spinning"})
    F.beams(room, (22.4, 23.6, 24.8), 1, 21, (70, 44, 30))
    return room


def shop(name="Boutique · Gift Shop", wi=False):
    p = Plan(20, 15)
    p.north(0, 19, 0, "SSSSSS·FF·SSSSSS·MM")
    p.t(2, 4, "aaaa").t(2, 7, "bbbb").t(2, 10, "cccc").t(8, 4, "aaaa" if not wi else "cccc").t(8, 7, "dddd")
    p.t(14, 4, "h").t(16, 4, "m").t(14, 7, "s").t(17, 7, "s").t(15, 9, "k").t(17, 10, "k").t(7, 10, "1")
    p.t(13, 12, "rrrr").t(1, 12, "P").t(18, 3, "m").t(10, 9, "g").t(5, 6, "g").t(16, 6, "2")
    p.exit(9)
    return Room(name, str(p), floor="stone" if not wi else "wood", wall="cream" if not wi else "white",
        walls={"S": dict(deco=G.shelf("goods", (236, 228, 210))), "F": dict(deco=G.fridge("drinks")), "M": dict(deco=G.door((64, 176, 170), "curtain"))},
        legend={"a": dict(item=G.gondola("goods")), "b": dict(item=G.gondola("sun")), "c": dict(item=G.gondola("snacks")), "d": dict(item=G.gondola("toys")),
                "h": dict(item=G.clothes("round")), "m": dict(item=G.clothes("mannequin")), "s": dict(item=G.clothes("spinner")), "k": dict(item=G.clothes("basket")),
                "r": dict(item=F.counter("white", (250, 246, 236), ["register", "papers", "flowers"], staff=1)), "P": dict(item=F.plant("palm")), "g": dict(item=F.who("guest"))},
        labels={"1": name.split(" · ")[0], "2": "Strandmode · Hüte"})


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
    return Room("Baby · Mini · Junior Club", str(p), floor="wood", wall="kids",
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


def beachclub(name, style):
    """Strandclub: Kueche und Bar unter Dach, Holzdeck offen zum Strand, Betten im Sand, Meer vorn. style: nassau | tanit | beachouse"""
    W = 40
    p = Plan(W, 28)
    p.north(0, W - 1, 0)
    p.t(2, 1, "KKKKK").t(9, 1, "E").t(12, 1, "SSSSSSSS").t(22, 1, "AA").t(26, 1, "WWWW").t(32, 1, "WWWW")
    p.r(1, 3, W - 2, 12, "=")
    p.t(12, 4, "bbbbbbbb").r(14, 8, 21, 10, "I") if style != "beachouse" else p.t(12, 4, "bbbbbbbb")
    p.t(3, 4, "dd").t(2, 7, "s").t(2, 9, "ss").t(5, 8, "f").t(2, 11, "ss")
    p.lattice(25, 5, 37, 11, 4, 3, "t", on="=").t(8, 6, "o").t(24, 8, "o").t(32, 8, "o").t(10, 11, "1").t(30, 12, "2")
    if style == "beachouse": p.lattice(12, 7, 21, 11, 3, 2, "t", on="=").t(7, 10, "y")
    # Deckkante, Sand mit Betten, Meer
    p.r(1, 13, W - 2, 21, ":").r(0, 13, 0, 26, "e").r(W - 1, 13, W - 1, 26, "e")
    for x in range(3, W - 5, 5):
        p.r(x, 15, x + 1, 16, "D")
        if x % 2: p.r(x, 19, x + 1, 20, "D")
        else: p.t(x, 19, "u").r(x + 1, 19, x + 1, 20, "L")
    for x in (1, 11, 21, 31, W - 2): p.t(x, 13, "T")
    p.t(8, 14, "Y").t(28, 14, "Y").t(18, 18, "g").t(24, 21, "g").t(9, 21, "3")
    p.r(1, 22, W - 2, 26, "~").r(0, 22, 0, 26, "~").r(W - 1, 22, W - 1, 26, "~")
    p.r(0, 27, W - 1, 27, "#")
    p.exit(0, 18)                                   # man kommt vom Strand her, seitlich
    col = {"nassau": ((252, 250, 244), (120, 190, 200)), "tanit": ((252, 250, 244), (226, 120, 90)), "beachouse": ((236, 220, 190), (150, 170, 120))}[style]
    return Room(name, str(p), floor="deck", wall={"nassau": "white", "tanit": "bamboo", "beachouse": "slat"}[style],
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
                "Y": dict(item=G.tree("palm", 34), floor="sand"), "g": dict(item=F.who("guest"), floor="sand")},
        labels={"1": name, "2": "Restaurant", "3": "Strandbetten"})


def xtra_time():
    """Xtra Time nach der Draufsicht: links Lounge mit tuerkisen Ohrensesseln, Leinwand und 3 TVs; Mitte Holztische in 3 Reihen; oben die
    bordeauxroten Polsterbank-Nischen vor der Bruestung mit Ball-Vitrinen, dahinter Stehtische; rechts Bar an der Ziegelwand mit Leuchtlogo,
    daneben Podest mit Glasgelaender und Essenstheke; Nebenraum mit Billard und Kicker; draussen Terrasse unter dem Sonnensegel."""
    p = Plan(30, 22)
    p.north(0, 29, 0, "TTT" + "·LLL·" + "JJ·JJ·JJ·" + "OSSSS" + "·" + "·KKKK·")
    p.r(22, 10, 22, 21, "#").r(22, 3, 22, 9, "R").t(22, 6, ">").t(22, 7, ">")
    # Stehtische, Bruestung mit Vitrinen, Polsternischen
    p.t(6, 3, "h").t(9, 3, "h").t(12, 3, "h").t(15, 3, "h")
    p.t(5, 4, "v").t(8, 4, "v").t(11, 4, "v").t(14, 4, "v")
    p.t(5, 5, "BB").t(8, 5, "BB").t(11, 5, "BB").t(14, 5, "BB").t(5, 6, "m").t(8, 6, "m").t(11, 6, "m").t(14, 6, "m")
    # Lounge links
    p.t(1, 4, "c").t(3, 4, "c").t(2, 5, "n").t(1, 7, "c").t(3, 7, "c").t(2, 8, "n").t(1, 10, "kkk").t(2, 12, "1")
    # Tische in 3 Reihen
    p.lattice(6, 8, 19, 12, 3, 2, "t").t(12, 9, "2")
    # Bar rechts
    p.t(17, 4, "bbbbb").t(19, 6, "3").t(17, 3, "·")
    # Podest mit Essenstheke
    p.r(23, 3, 28, 9, "=").t(24, 4, "ffff").t(25, 6, "4").t(24, 8, "h").t(27, 8, "h")
    # Nebenraum: Billard, Kicker
    p.wall(22, 10, 29, 11, gaps=[(25, 10), (25, 11)], deco="·YYY·YY")
    p.r(23, 12, 28, 20, ";").r(24, 14, 26, 15, "P").r(24, 18, 25, 18, "F").t(27, 13, "l").t(27, 17, "g").t(25, 16, "5")
    # Aussenwand und Terrasse
    p.wall(0, 14, 22, 15, gaps=[(10, 14), (10, 15), (11, 14), (11, 15)], deco="··WWW·········UU·WWW·")
    p.r(1, 16, 21, 20, "_").lattice(3, 17, 8, 19, 3, 2, "y", on="_").lattice(14, 17, 20, 19, 3, 2, "y", on="_").t(4, 20, "6")
    p.exit(11)
    room = Room("Xtra Time", str(p), floor="multiwood", wall="wood",
        floors={"=": "platform", ";": "wood", "_": "paving"},
        walls={"T": dict(deco=G.picture("tv"), split=1, style="stonetile"), "L": dict(deco=G.picture("screen"), style="brick"), "J": dict(deco=G.picture("jersey"), split=1),
               "O": dict(deco=G.picture("logo"), style="brick"), "S": dict(deco=G.shelf("bottles", (92, 62, 40), lit=True), style="brick"), "K": dict(deco=G.passthru()),
               "Y": dict(deco=G.shelf("books", (236, 228, 210)), style="white"), "W": dict(deco=G.window("garden")), "U": dict(deco=G.passthru())},
        legend={"h": dict(item=F.table("round", (150, 104, 62), chairc=(60, 56, 54), style="high", guests=0.4, seats=2, sets=False)),
                "v": dict(item=G.piece("showcase")), "B": dict(item=F.sofa((120, 36, 48), (150, 60, 70), "s", 0.5)),
                "m": dict(item=F.table("square", (150, 104, 62), chairc=(120, 36, 48), guests=0.5, seats=2)),
                "c": dict(item=F.armchair((60, 150, 150), 0.5)), "n": dict(item=F.table("round", (150, 104, 62), seats=0, guests=0, sets=False)),
                "k": dict(item=G.bench((120, 84, 56))),
                "t": dict(item=F.table("square", (176, 126, 78), chairc=(120, 36, 48), guests=0.65, deco=None)),
                "b": dict(item=F.counter("led", (176, 126, 78), ["taps", "glasses", "bottles", "nachos", "glasses"], stools="s", stoolc=(50, 90, 160), staff=2, sit=0.6, hgt=15)),
                "R": dict(item=G.rail(), floor="platform"), ">": dict(floor="platform", walk=True),
                "f": dict(item=F.counter("wood", (60, 56, 54), ["hotdog", "nachos", "food", "plates"], guard=True, staff=1, role="chef"), floor="platform"),
                "P": dict(item=F.pooltable()), "F": dict(item=F.foosball()), "l": dict(item=F.lamp("cone"), walk=True), "g": dict(item=F.who("guest", 2)),
                "y": dict(item=F.table("square", (40, 40, 46), chairc=(240, 196, 70), style="wire", guests=0.5), floor="paving")},
        labels={"1": "Lounge · Leinwand", "2": "Xtra Time", "3": "Bar", "4": "Snacks", "5": "Billard · Kicker", "6": "Terrasse"})
    F.beams(room, (4.5, 7.5, 10.5, 13.2), 1, 22, (232, 120, 40))
    for x in (4, 10, 16):
        for y in (7.5, 11.5): F.lampat(room, (x + 0.5) * T, y * T, "dome")
    G.tentroof(room, 2, 16, 9, 19); G.tentroof(room, 13, 16, 20, 19)
    return room


def first_wine():
    """First, Wine nach der Draufsicht: Terrasse zwischen den weissen Zimmertrakten unter 4 Pyramidenzelten, Theke mit rot-weissem
    Ziegelmuster an der Stirnseite, darunter 17 Tische in 4 Reihen (gelb karierte Decken), Bogen-Rankgitter, Bougainvillea unten rechts,
    Zugang unten links."""
    p = Plan(17, 22)
    p.north(0, 16, 0, "···············")
    p.t(5, 4, "bbbbbb").t(12, 4, "s").t(2, 4, "s").t(7, 6, "1")
    cols = (2, 6, 10, 14)
    for j, y in enumerate((8, 11, 14, 17)):
        for i, x in enumerate(cols):
            p.t(x, y, "t" if (i + j) % 2 else "T")
    p.t(12, 19, "t")
    p.t(4, 9, "g").v(4, 12, "g").t(8, 9, "g").t(12, 12, "g").t(8, 15, "g")
    p.t(1, 6, "k").t(15, 6, "k").t(14, 19, "V").t(15, 19, "V").t(15, 20, "V").t(14, 20, "V").t(1, 13, "k").t(15, 10, "k")
    p.exit(4)
    room = Room("First, Wine", str(p), floor="paving", wall="wing",
        legend={"b": dict(item=F.counter("brickmosaic", (250, 250, 248), ["bottles", "glasses", "bottles", "bread"], staff=2, hgt=15)),
                "s": dict(item=G.piece("stele")), "g": dict(item=G.trellis()), "k": dict(item=F.plant("ficus", (176, 126, 78))),
                "V": dict(item=F.plant("flowers", (176, 126, 78))),
                "t": dict(item=F.table("square", cloth=(250, 236, 150), check=(226, 180, 60), chairc=(250, 250, 250), style="wire", guests=0.6)),
                "T": dict(item=F.table("square", cloth=(250, 236, 150), check=(226, 180, 60), chairc=(236, 190, 80), style="rattan", guests=0.6))},
        labels={"1": "First, Wine"})
    G.tentroof(room, 1, 3, 15, 5)
    for x0, y0 in ((1, 7), (9, 7), (1, 13), (9, 13)): G.tentroof(room, x0, y0, x0 + 6, y0 + 5)
    return room


def portofino():
    """Portofino (kein Rundgang; nach Fotos): lang gestreckter, zur Seeseite offener Pavillon unter dunklen Holzlamellen, Theke mit
    Fliesenrueckwand an der Landseite, graues Sofa mit langen Holztischen, Haengekorbsessel, Korbleuchten, Reihe schwarzer Tische an weissen
    Stuetzen; hinter den Schiebetueren das dunkle Holzdeck mit Schirmen, davor Duenen und Meer."""
    p = Plan(34, 24)
    p.north(0, 33, 0, "·AAAAAAAAAA·E·WWWW·WWWW·WWWW·WWWW·")
    p.t(2, 4, "bbbbbbbb").t(5, 6, "1")
    p.t(13, 4, "ssss").t(13, 6, "LLLL").t(13, 8, "LLLL").t(12, 5, "c").t(18, 5, "c")
    p.t(8, 9, "H").t(22, 9, "H").t(15, 10, "o").t(26, 10, "o").t(5, 10, "o")
    for x in (21, 24, 27, 30): p.t(x, 5, "C").t(x + 1, 5, "t").t(x + 1, 8, "t")
    p.lattice(4, 9, 12, 11, 3, 2, "t").t(18, 11, "t").t(30, 11, "t").t(16, 7, "2")
    p.wall(0, 13, 33, 14, gaps=[(x, y) for x in (5, 6, 16, 17, 27, 28) for y in (13, 14)], ch="g")
    p.r(1, 15, 32, 18, "=").lattice(3, 16, 31, 18, 4, 2, "w", on="=").lattice(5, 17, 31, 17, 8, 1, "u", on="=").t(15, 15, "3")
    p.r(1, 19, 32, 20, "~").r(0, 21, 33, 22, "S").r(0, 15, 0, 18, "e").r(33, 15, 33, 18, "e")
    p.exit(0, 10)
    room = Room("Portofino", str(p), floor="bw", wall="white",
        floors={"=": "darkwood", "~": "sand", "S": "sea"},
        walls={"A": dict(style="azulejo"), "E": dict(deco=G.door((230, 230, 226), "swing")), "W": dict(deco=G.window("garden", curtain=(236, 226, 200))), "g": dict(style="glass"), "e": dict(style="lowwall")},
        legend={"b": dict(item=F.counter("white", (250, 250, 248), ["food", "salad", "bread", "fruit", "plates"], guard=True, staff=2, role="chef")),
                "s": dict(item=F.sofa((150, 152, 156), (236, 226, 200), "s", 0.4)), "L": dict(item=F.table("square", (176, 126, 78), chairc=(250, 250, 250), style="rattan", guests=0.5), split=4),
                "c": dict(item=F.armchair((250, 250, 250), 0.4)), "H": dict(item=G.piece("hangchair")), "o": dict(item=F.lamp("rattan"), walk=True),
                "C": dict(item=F.column((250, 250, 248))), "t": dict(item=F.table("square", (40, 40, 46), chairc=(60, 56, 54), guests=0.6)),
                "w": dict(item=F.table("square", (176, 126, 78), chairc=(60, 56, 54), guests=0.6), floor="darkwood"), "u": dict(item=G.parasol("white", 26), floor="darkwood")},
        labels={"1": "Theke", "2": "Portofino", "3": "Terrasse am Strand"})
    F.beams(room, (4.5, 6.5, 8.5, 10.5, 12.3), 1, 33, (70, 44, 30))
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
    return room


def build():
    return {"kongress": lambda: kongress(), "spa": lambda: spa(), "xtra-time": lambda: xtra_time(), "first-wine": lambda: first_wine(), "portofino": lambda: portofino(), "savina": lambda: savina(), "shop": lambda: shop(), "shop-wi": lambda: shop("Shop White Island", True), "kids": lambda: kids(),
            "nassau": lambda: beachclub("Nassau Beach Club", "nassau"), "nassau-tanit": lambda: beachclub("Nassau Tanit", "tanit"), "beachouse": lambda: beachclub("Beachouse", "beachouse")}
