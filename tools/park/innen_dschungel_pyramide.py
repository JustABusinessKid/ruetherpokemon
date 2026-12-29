"""Die Pyramide (63 x 63 m, Erdgeschoss 50 x 50 Felder) und die Katakomben darunter. GRUNDRISS ERFUNDEN; fest stehen Umriss, Tuerfeld und Treppe
der JSON sowie Lage und Mass von Tempelsaal, Tempelwaechter, Grabkammern und Tempelbar (PARK.innen, Auftrag Kapitel 7: Mitte und Meter).

Erdgeschoss, Norden oben:   Tempelsaal (NW) | Kueche | Der Tempelwaechter (NO), davor die Galerie quer durchs Haus
                            Grabkammern ueber die ganze Breite: oben Szene 1 bis 4 nach Osten, unten 5 bis 7 und der Bahnsteig nach Westen
                            Vorhalle (SW, Eingang am Tuerfeld) | Personalraum mit Treppe | Grabkanal mit Bootslift (SO), Wasser vom See im Sueden
Wege: Westgang und Ostgang verbinden Vorhalle, Galerie und Ausstieg; der Ausstieg der Wildwasserbahn fuehrt am Fotodruck und am Shop vorbei."""
from inroom import T
import infurn as F, infurn2 as G
import innen_dschungel_bau as B
import moebel_dschungel as M, moebel_dschungel2 as M2, moebel_dschungel3 as M3

LEINWAND, NACHT = (240, 234, 218), (44, 84, 150)


class Bild:
    """Plan aus mehreren Zeichenbildern, jedes mit eigener Legende: teil() legt ein Bild ab (x, y); '·' laesst das Feld, wie es ist, '#' Wand,
    '.' Boden. Jedes andere Zeichen bekommt im ganzen Plan ein eigenes, so darf 'F' in jedem Teil etwas anderes sein."""
    def __init__(s, g):
        s.g, s.legend, s.walls, s.floors, s.n = g, {}, {}, {}, 0

    def _neu(s, ziel, e):
        if ziel is s.walls and e.get("enter"): c = "ABCDEFGIJKLMNO"[sum(1 for w in s.walls.values() if w.get("enter"))]      # Tueren stehen im Feldraster: lesbare Zeichen
        else: c = chr(0xE000 + s.n); s.n += 1
        ziel[c] = e
        return c

    def teil(s, x, y, zeilen, legend=None, walls=None, floors=None):
        m = {}
        for ziel, d in ((s.legend, legend), (s.walls, walls), (s.floors, floors)):
            for c, e in (d or {}).items(): assert c not in m, f"Zeichen {c} doppelt"; m[c] = s._neu(ziel, e)
        b = len(zeilen[0])
        for j, z in enumerate(zeilen):
            assert len(z) == b, f"Teil {x},{y}: Zeile {j} hat {len(z)} statt {b} Zeichen"
            for i, c in enumerate(z):
                if c != "·": s.g.g[y + j][x + i] = c if c in "#." else m[c]
        return s

    def boden(s, x0, y0, x1, y1, kind, nur="."):
        """freie Bodenfelder im Rechteck auf eine Bodenart setzen"""
        c = s._neu(s.floors, kind)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if s.g.g[y][x] in nur: s.g.g[y][x] = c
        return s


def rund(pts, r=0.45):
    """Ecken eines Linienzugs abschraegen"""
    out = [pts[0]]
    for (ax, ay), (bx, by), (cx, cy) in zip(pts, pts[1:], pts[2:]):
        for (px, py), k in (((ax, ay), 1), ((bx, by), 0), ((cx, cy), 1)):
            if not k: continue
            d = max(1e-6, ((px - bx) ** 2 + (py - by) ** 2) ** 0.5); out.append((bx + (px - bx) / d * r, by + (py - by) / d * r))
    return out + [pts[-1]]


FAHRT = [(10.5, 30.5), (6.5, 30.5), (6.5, 25.5), (43.5, 25.5), (43.5, 30.5), (10.5, 30.5)]                  # Leitschiene der Grabkammern (Ring)
KANAL = [(31, 46.5), (31, 42), (45, 42), (45, 37), (26, 37)]                                                 # Boote: vom See, Ausstieg, Einstieg, dunkler Kanal, Schacht (dort senkrecht)


def pyramide():
    """Erdgeschoss: Tempelsaal mit 180 Plaetzen, Kueche, Shop, Themenfahrt mit sieben Szenen, Grabkanal mit Bootslift, Vorhalle, Personalraum"""
    bau = B.Bau("pyramide"); g = B.Grund(bau); p = Bild(g)
    for x0, y0, x1, y1 in ((21, 2, 21, 18), (27, 2, 27, 18), (2, 17, 48, 18), (4, 21, 46, 22), (4, 21, 4, 35), (46, 21, 46, 35), (4, 27, 46, 28), (4, 34, 46, 35),
                           (14, 23, 14, 26), (24, 23, 24, 26), (34, 23, 34, 26), (15, 29, 15, 33), (23, 31, 28, 35), (23, 29, 23, 29), (36, 29, 36, 33),
                           (19, 36, 19, 45), (23, 36, 23, 45), (19, 36, 23, 39), (2, 44, 23, 45)): g.r(x0, y0, x1, y1, "#")
    for x, y in ((14, 25), (24, 25), (34, 25), (6, 27), (6, 28), (43, 27), (43, 28), (15, 30), (36, 30)): g.t(x, y, ".")                          # Tore der Fahrt

    # ---- Tempelsaal (NW): Mosaikachse vom Portal ueber das Nilbecken zum Tajineherd unter der Sonnenscheibe
    p.teil(2, 0, ["hhhhfnnSSSSSnnfhhhh",
                  "###################",
                  "a.................p",
                  ".t.u.t.CKKKC.t.u.t.",
                  "...................",
                  ".u.t.u.C.o.C.u.t.u.",
                  ".........o.........",
                  ".t.u.t.u.o.u.t.u.t.",
                  "...................",
                  ".ggggggg...GGGGGGG.",
                  "...................",
                  ".u.t.u.t...t.u.t.u.",
                  "...................",
                  ".t.u.t.......t.u.t.",
                  ".......C...C.......",
                  ".u.t.EEE...LLL.w.u.",
                  "a.................a"],
        walls={"h": dict(deco=M.hieroglyphen(kartusche=True), split=4), "f": dict(deco=M.fackel()), "n": dict(deco=M.nische("kanope"), split=2), "S": dict(deco=M.sonnenscheibe())},
        legend={"a": dict(item=M.gefaess("amphoren")), "p": dict(item=M.pflanze("banane")), "C": dict(item=M.saeule("lotus")), "K": dict(item=M3.tajineherd()), "o": dict(item=M3.wasserbecken()),
                "t": dict(item=F.table("round", cloth=LEINWAND, chairc=NACHT, guests=0, deco="candle")), "u": dict(item=F.table("round", cloth=(190, 74, 58), chairc=(196, 150, 70), guests=0, deco="candle")),
                "g": dict(item=F.table("square", (96, 60, 40), chairc=NACHT, guests=0, sets=True)), "G": dict(item=F.table("square", (96, 60, 40), chairc=(196, 150, 70), guests=0, sets=True)),
                "E": dict(item=F.counter("stone", (240, 226, 186), ["papers", "bell", "monitor"], staff=1, role="empfang", hgt=14)), "L": dict(item=M3.garderobe()), "w": dict(item=G.cart("bread"))})
    # ---- Kueche: hinten Annahme und Spuelkueche, vorn Herde und Pass, Durchreiche zum Saal, Abholfenster zur Galerie
    p.teil(22, 0, ["AMKRR",
                   "%%%%%",
                   ".....",
                   ".....",
                   "uuu.n",
                   ".....",
                   "SS%.%",
                   "%%%.%",
                   "hhh.I",
                   ".....",
                   ".ss.e",
                   ".....",
                   ".ss.e",
                   ".....",
                   ".ss.k",
                   ".....",
                   "k...."],
        walls={"A": dict(deco=M.warenaufzug(), style="white"), "M": dict(deco=M.muellschleuse(), style="white"), "K": dict(deco=M.kuehlzelle(), style="white"),
               "R": dict(deco=G.shelf("goods", M.HOLZ), style="white"), "S": dict(deco=G.shelf("products", (190, 196, 204)), style="white"), "%": dict(style="white")},
        legend={"u": dict(item=M.spuelstrasse()), "n": dict(item=G.roomitem("bin")), "h": dict(item=G.kitchen("stove")), "I": dict(item=G.kitchen("fridge")), "s": dict(item=G.kitchen("steel")),
                "e": dict(item=G.kitchen("steel")), "k": dict(item=M.gefaess("koerbe"))})
    p.teil(21, 11, ["D", "D", "#", "d"], legend={"D": dict(item=M.durchreiche(M.SAND2)), "d": dict(item=M.kulissengang("stein"), walk=True)})
    p.boden(22, 2, 26, 16, "kitchen")
    # ---- Der Tempelwaechter (NO): Grabungslager als Laden; im Mauerblock steckt die Treppe zur Suite, davor die Regalwand
    p.teil(28, 0, ["bbbbfRRRRfkkkfWWWWfnn",
                   "#####################",
                   ".....................",
                   "a.QQQ..OOO..v..H.H..a",
                   ".....................",
                   "..UUU..NNN..w..C.C...",
                   ".....................",
                   ".m.......SS.......M.m",
                   ".....................",
                   "......V..X..Y...ggg..",
                   "####............ggg..",
                   "####...IIJ...JII.....",
                   "#rrr.................",
                   "T###...............h.",
                   "......KKKK....o.F..hh",
                   ".....................",
                   "..ll...P.........P..a"],
        walls={"b": dict(deco=G.shelf("books", M.HOLZ)), "r": dict(deco=G.shelf("books", M.HOLZ), split=1), "f": dict(deco=M.fackel(0.8)), "R": dict(deco=M3.warenwand()), "W": dict(deco=M3.warenwand(("huete", "seile", "laternen", "skarabaeen"))),
               "k": dict(deco=M.karte_wand()), "n": dict(deco=M.nische("figur"), split=1), "T": dict(deco=M3.regaltuer("books"), enter="park-u-herz-der-pyramide", name="Regal", getarnt=True, rows=1)},
        legend={"a": dict(item=M.gefaess("amphoren")), "Q": dict(item=M3.verkaufsregal("huete", "seile")), "O": dict(item=M3.verkaufsregal("mumien", "skarabaeen")), "U": dict(item=M3.verkaufsregal("laternen", "kompasse")),
                "N": dict(item=M3.verkaufsregal("masken", "rollen")), "I": dict(item=M3.verkaufsregal("rollen", "mumien")), "J": dict(item=M3.verkaufsregal("kompasse", "seile")),
                "v": dict(item=M3.vitrine("maske")), "w": dict(item=M3.vitrine("skarabaeus")), "V": dict(item=M3.vitrine("amphore")), "X": dict(item=M3.vitrine("kelch")), "Y": dict(item=M3.vitrine("papyrus")),
                "H": dict(item=G.clothes("basket")), "C": dict(item=G.clothes("round")), "m": dict(item=G.clothes("mannequin")), "M": dict(item=G.clothes("spinner")), "S": dict(item=M.statue("sphinx")),
                "K": dict(item=F.counter("bamboo", (236, 228, 210), ["register", "papers", "register", "bell"], staff=2, role="verkauf", hgt=14)), "g": dict(item=M3.grabungskiste()), "h": dict(item=M.lager("kisten")),
                "o": dict(item=M.lager("globus")), "F": dict(item=M.lager("fernrohr")), "l": dict(item=F.armchair((150, 104, 62), guests=0), split=1), "P": dict(item=M.pflanze("farn"))})
    # ---- Galerie: Reliefs, Portale zu Tempelsaal und Shop, Abholfenster der Kueche; Westgang und Ostgang
    p.teil(2, 17, ["hhhhfppp...pppfhhhh##aa#fhhhhnnhhhhfnn...nnfhhh"],
        walls={"h": dict(deco=M.hieroglyphen(), split=4), "f": dict(deco=M.fackel()), "p": dict(deco=M.relief("figuren"), split=3), "a": dict(deco=M.abholfenster()), "n": dict(deco=M.nische("amphore"), split=2)})
    g.r(10, 18, 12, 18, "."); g.r(40, 18, 42, 18, ".")
    STEH = {"F": dict(item=M.feuerschale()), "J": dict(item=M.statue("anubis")), "W": dict(item=M.statue("waechter")), "a": dict(item=M.gefaess("amphoren")), "b": dict(item=G.bench(M.HOLZ)),
            "k": dict(item=M.gefaess("kanopen")), "P": dict(item=M3.papyrus())}
    UFER = {k: dict(v, floor="grabstein") for k, v in STEH.items()}                                          # am Wasser: Moebel erben sonst das Wasser als Boden
    p.teil(2, 19, ["....F..J...J...F..........bbb...a....W...W....."], STEH)
    p.teil(2, 23, ["J.", "..", "..", "F.", "..", "..", "W.", "..", "..", "F.", ".."], STEH)
    p.teil(47, 23, [".a", "..", "..", ".F", "..", "..", ".J", "..", "..", ".F", ".."], STEH)

    # ---- Grabkammern: Leitschiene im Ring, oben Szene 1 bis 4, unten 5 bis 7 und der Bahnsteig
    WAND = {"f": dict(deco=M.fackel()), "h": dict(deco=M.hieroglyphen((92, 64, 40)), split=4), "p": dict(deco=M.relief("figuren"), split=4), "K": dict(deco=M.hieroglyphen((92, 64, 40), kartusche=True), split=4),
            "n": dict(deco=M.nische("figur"), split=2), "S": dict(deco=M.sonnenscheibe()), "%": {}}
    p.teil(5, 21, ["fhhhfhhhf%ppppfpppp%KKKKfKKKK%nnfKKKKfnnf"], walls=WAND)
    p.teil(5, 27, ["%·hhhfhhhf%SSSSSSS%hhhh%hhhfhhh%hhhfh%·%f"], walls=WAND)
    p.teil(5, 23, ["J..W..J.W",                       # 1 Fackelgang mit Hieroglyphen
                   ".........",
                   ".........",
                   "a.k..F.k."], STEH)
    p.teil(15, 23, ["GG.m.B.s.",                      # 2 Kammer der Handwerker
                    ".z...t.q.",
                    ".........",
                    "RR..B.c.."],
        {"G": dict(item=M2.werkstueck("geruest")), "m": dict(item=M2.figur("maler")), "B": dict(item=M2.werkstueck("block")), "s": dict(item=M2.figur("schreiber")), "z": dict(item=M2.figur("steinmetz")),
         "t": dict(item=M2.figur("traeger")), "q": dict(item=M2.werkstueck("farben")), "R": dict(item=M2.werkstueck("rampe")), "c": dict(item=M2.werkstueck("farben"))})
    p.teil(25, 23, ["C.JVVV.rC",                      # 3 Halle der Waage
                    "...VVV...",
                    ".........",
                    "F.p...s.F"],
        {"C": dict(item=M.saeule("lotus")), "J": dict(item=M.statue("anubis")), "V": dict(item=M2.waage()), "r": dict(item=M2.figur("richter")), "p": dict(item=M2.figur("priester")), "s": dict(item=M2.figur("schreiber")),
         "F": dict(item=M.feuerschale())})
    p.teil(35, 23, ["ggtW.XX.Wtg",                    # 4 Schatzkammer
                    "...........",
                    "...........",
                    "gt.k.gg..kg"],
        {"g": dict(item=M.gefaess("gold")), "t": dict(item=M.gefaess("truhe")), "W": dict(item=M.statue("waechter")), "X": dict(item=M.sarkophag(gold=True)), "k": dict(item=M.gefaess("kanopen"))})
    p.teil(37, 29, ["J.......F",                      # 5 Der Waechter erwacht
                    ".........",
                    "...GG....",
                    "s..GG..s.",
                    "a..GG...k"], {**STEH, "G": dict(item=M2.waechter_gross()), "s": dict(item=M.saeule("ruine"))})
    p.teil(29, 29, ["..B....",                        # 6 Flucht durch rieselnden Sand
                    ".......",
                    "B..a..B",
                    "KK.....",
                    "a....B."], {"B": dict(item=M.saeule("ruine")), "K": dict(item=M.statue("kopf")), "a": dict(item=M.gefaess("amphoren"))})
    p.teil(16, 29, [".......",                        # 7 Sonnenaufgang am Nil
                    ".......",
                    "PP...PP",
                    "LLLLLLL",
                    "LLLLLLL"], {"P": dict(item=M3.papyrus()), "L": dict(item=M3.lotus(), floor="kanal")})
    p.teil(5, 29, ["..........",                      # Bahnsteig: Einstieg von Sueden
                   "...GGG....",
                   "..ssssss.Q",
                   ".....l....",
                   "F....l...a"], {**{k: v for k, v in STEH.items() if k in "Fa"}, "G": dict(item=M2.grabwagen(seite="s", links=True)), "s": dict(item=M2.schranke(), walk=True), "Q": dict(item=M2.bedienpult()), "l": dict(item=M.absperrung())})
    p.boden(24, 32, 27, 35, "kanal", nur="#")                                                                # Schacht des Bootslifts, nach Sueden offen
    for b_ in ((5, 23, 33, 26), (5, 27, 15, 35)): p.boden(*b_, "grabstein")
    p.boden(34, 23, 45, 26, "goldsand"); p.boden(23, 29, 36, 33, "goldsand"); p.boden(16, 29, 22, 33, "goldsand"); p.boden(37, 27, 45, 33, "grabstein")

    # ---- Vorhalle (SW): Saeulenreihe, zwei Tore zu den Grabkammern, drei Scheintueren, eine davon ist keine
    p.teil(4, 34, ["%hh..fTf..Tf%%f%"], walls={**WAND, "T": dict(deco=M.scheintuer())})
    g.r(7, 35, 8, 35, "."); g.r(12, 35, 13, 35, ".")
    p.teil(17, 35, ["T"], walls={"T": dict(deco=M.scheintuer(), enter="park-pyramide-ug", name="Scheintür", rows=1)})
    p.teil(2, 36, ["....W..W.........",
                   "....l..l.........",
                   "....l..l.........",
                   "..C...C...C...C..",
                   "...............SS",
                   ".................",
                   "..C...C...C...C..",
                   "a..bbb..F.......k"], {**STEH, "l": dict(item=M.absperrung()), "C": dict(item=M.saeule("lotus")), "S": dict(item=M.statue("sphinx"))})
    # ---- Personalraum mit der Treppe zum Servicegang, hinter einer Reliefplatte
    p.teil(20, 38, ["L·L"], walls={"L": dict(deco=G.lockers((150, 120, 80)))})
    p.teil(20, 40, ["...", ".t.", "...", "bb."], {"t": dict(item=F.table("square", M.HOLZ, chairc=(150, 90, 60), guests=0, seats=-2)), "b": dict(item=G.bench(M.HOLZ))})
    p.teil(19, 42, ["d"], {"d": dict(item=M.kulissengang("stein"), walk=True)}); p.boden(20, 40, 22, 43, "lehm")
    # ---- Gang zum Grabkanal: zweiter Eingang, Steinwand vor der Grabkammer
    p.teil(1, 46, ["E"], walls={"E": dict(deco=M.portal(), enter="back", name="Eingang Grabkanal")})
    p.teil(2, 44, ["hhhhfppp#ppp..fhhhhnn#"], walls={**WAND, "h": dict(deco=M.hieroglyphen(), split=4), "p": dict(deco=M.relief("figuren"), split=3)})
    g.r(14, 45, 15, 45, ".")
    p.teil(10, 45, ["S"], walls={"S": dict(deco=M3.steinwand(), enter="park-u-grabkammer", name="Steinwand", getarnt=True, rows=1)})
    p.teil(2, 47, ["......F......a......F."], STEH)

    # ---- Grabkanal (SO): das Wasser kommt vom See durch die Suedmauer; Ausstieg am Suedufer, Einstieg von der Insel, dunkler Kanal nach Westen, Schacht
    p.teil(28, 34, ["%hhhhfnnhhhhfnnhhh%"], walls={**WAND, "n": dict(deco=M.nische("kanope"), split=2)})
    for b_ in ((24, 36, 45, 37), (44, 36, 45, 42), (30, 41, 45, 42), (30, 41, 31, 47)): p.boden(*b_, "kanal", nur=".")
    p.teil(30, 48, ["ww"], walls={"w": dict(deco=M3.schleusentor())})
    BOOT = {"B": dict(item=M2.boot(stelle="ausstieg", seite="s"), floor="kanal"), "b": dict(item=M2.boot(), floor="kanal"), "u": dict(item=M2.boot(stelle=None, links=True), floor="kanal")}      # unten faehrt man nach Osten, oben zurueck nach Westen
    p.teil(25, 32, ["uu", "uu", "uu"], BOOT); p.teil(34, 36, ["uuu", "uuu"], BOOT); p.teil(33, 41, ["BBB··bbb", "BBB··bbb"], BOOT)
    p.teil(24, 38, ["F..C..J..C..J..C..QQ",
                    "....................",
                    "...aaaaaaaa..ssssss."], {**{k: v for k, v in UFER.items() if k in "FJ"}, "C": dict(item=M.saeule("lotus")), "Q": dict(item=M2.bedienpult()), "a": dict(item=M.absperrung()), "s": dict(item=M2.schranke(), walk=True)})
    p.teil(24, 41, ["P.....",
                    "k.....",
                    ".aaa..",
                    ".....C",
                    "..aaa.",
                    "......",
                    "P...F."], {**{k: v for k, v in UFER.items() if k in "PFk"}, "C": dict(item=M.saeule("lotus")), "a": dict(item=M.absperrung())})
    p.teil(46, 36, ["F..", "...", "k..", "...", "J..", "...", "..."], UFER)
    p.teil(32, 43, [".sss......C...C..",
                    "................F",
                    "..DDD....TTTT....",
                    ".................",
                    "P...bbb..SS.P..k."], {**{k: v for k, v in UFER.items() if k in "PbkF"}, "C": dict(item=M.saeule("lotus")), "S": dict(item=M.statue("sphinx")), "s": dict(item=M2.schranke(), walk=True), "D": dict(item=M3.trockner(), split=1), "T": dict(item=M2.fototheke())})
    for b_ in ((10, 2, 12, 18), (40, 17, 42, 18), (2, 40, 18, 41)): p.boden(*b_, "mosaik")
    p.boden(24, 38, 43, 47, "grabstein"); p.boden(32, 43, 48, 47, "grabstein"); p.boden(46, 36, 48, 42, "grabstein"); p.boden(2, 46, 23, 47, "grabstein")

    r = B.raum(g, "Die Pyramide", M.portal(), treppe=M.kulissentuer("lift"), floor="sandstein", wall="sandstein", light=0.9, floors=p.floors, legend=p.legend, walls=p.walls)
    for y in range(21, 34): r.wstyle[y][5:46] = ["grab"] * 41                                                # alle Mauern der Grabkammern in einem Stein, beide Wandreihen
    # Technik und Licht, die nicht am Feldraster haengen
    M2.schiene(r, rund(FAHRT), "spur"); M3.kippboden()(r, 37, 29, 9, 5); M2.bootslift(r, 24, 32, 27, 35)
    for i, (x, y) in enumerate(((30.6, 30.2), (33.6, 32.4), (35.0, 29.8), (26.0, 30.0))): M2.sandfall(r, x, y, 2, i)
    G.hood(r, 22, 8, 24, 8, (176, 182, 190))
    for x, y in ((4, 6.5), (8, 6.5), (14, 6.5), (18, 6.5), (4, 12.5), (8, 12.5), (14, 12.5), (18, 12.5)): F.lampat(r, (x + 0.5) * T, y * T, "chandelier")
    for x, y in ((33, 7.5), (39, 7.5), (45, 7.5), (35, 13), (42, 13)): F.lampat(r, (x + 0.5) * T, y * T, "lantern")
    for x, y in ((8, 41), (14, 41)): F.lampat(r, (x + 0.5) * T, y * T, "chandelier")
    M3.uferkante(r)
    for x0, x1, y in ((10, 12, 17), (40, 42, 17), (7, 8, 34), (12, 13, 34), (14, 15, 44)): M3.pylon(r, x0, x1, y)
    for x, y, w, h, c1, c2 in ((36, 6, 4, 3, NACHT, M.GOLD), (30, 15, 3, 2, (150, 60, 44), M.GOLD),): F.rug(c1, c2)(r, x, y, w, h)
    M.plane(r, 43, 2, 47, 5); M.plane(r, 34, 14, 37, 14, vorn=True)
    for x, y, text in ((11.5, 16.6, "Tempelsaal"), (41.5, 16.6, "Der Tempelwächter"), (24.0, 16.6, "Abholung"), (8.0, 36.4, "Grabkammern"), (13.0, 36.4, "Ausgang Grabkammern"), (21.5, 46.4, "Wildwasserbahn"), (39.0, 40.4, "Einstieg"),
                       (34.5, 43.4, "Ausstieg"), (43.0, 44.4, "Fotodruck"), (8.5, 15.0, "Empfang")): r.labels.append([x, y, text])
    zonen(r)
    return r


def zonen(r):
    # Namen beginnen mit „Die Pyramide · “; ein ! vorn heisst: Betrieb mit eigenem Namen, steht fuer sich
    z = lambda zid, name, kind, rect, *tags: r.zone(zid, "Die Pyramide · " + name if name[0] != "!" else name[1:], kind, rect, *tags)
    z("vorhalle", "Vorhalle", "eingang", (2, 36, 18, 43)); z("westgang", "Westgang", "gang", (2, 21, 3, 35)); z("ostgang", "Ostgang", "gang", (47, 21, 48, 35)); z("galerie", "Galerie", "gang", (2, 17, 48, 20))
    z("tempelsaal", "!Tempelsaal", "restaurant", (2, 2, 20, 16), "a-la-carte", "reservierung", "dresscode", "abends")
    z("empfang", "!Tempelsaal · Empfang und Garderobe", "empfang", (7, 15, 15, 16), "reservierung", "dresscode")
    z("abholung", "!Tempelsaal · Abholfenster", "abholung", (22, 17, 26, 20), "vorbestellung")
    z("kueche", "!Tempelsaal · Küche", "kueche", (22, 8, 26, 16), "kueche", "personal"); z("spuelkueche", "!Tempelsaal · Spülküche und Annahme", "kueche", (22, 2, 26, 7), "kueche", "personal")
    z("tempelwaechter", "!Der Tempelwächter", "shop", (28, 2, 48, 16), "souvenir", "abenteuer"); z("regalwand", "!Der Tempelwächter · Regalwand", "leseecke", (28, 13, 31, 16), "geheimgang")
    z("grabkammern", "!Grabkammern · Bahnsteig", "einstieg", (5, 29, 14, 35), "bahn", "dark-ride")
    for zid, name, rect in (("fackelgang", "Fackelgang", (5, 23, 13, 28)), ("handwerker", "Kammer der Handwerker", (14, 23, 23, 26)), ("waage", "Halle der Waage", (24, 23, 33, 26)), ("schatzkammer", "Schatzkammer", (34, 23, 45, 28)),
                            ("waechter", "Der Wächter erwacht", (36, 29, 45, 33)), ("sandflucht", "Flucht durch rieselnden Sand", (23, 29, 35, 33)), ("sonnenaufgang", "Sonnenaufgang", (15, 29, 22, 33))):
        z(zid, "!Grabkammern · " + name, "szene", rect, "bahn", "dark-ride")
    z("grabkanal", "!Wildwasserbahn · Grabkanal", "wartebereich", (24, 38, 29, 47), "bahn", "warten"); z("grabkanal-gang", "!Wildwasserbahn · Zugang", "wartebereich", (2, 44, 23, 47), "bahn", "warten")
    z("grabkanal-einstieg", "!Wildwasserbahn · Einstieg", "einstieg", (30, 36, 43, 42), "bahn"); z("bootslift", "!Wildwasserbahn · Bootslift", "technik", (24, 32, 27, 37), "bahn", "schacht")
    z("grabkanal-ausstieg", "!Wildwasserbahn · Ausstieg", "ausstieg", (32, 41, 48, 47), "bahn"); z("fotodruck", "!Wildwasserbahn · Fotodruck", "verkauf", (40, 45, 45, 47), "foto")
    z("personal", "Personalraum", "personal", (19, 38, 22, 43), "personal")
    S = lambda art, x, y, *m: B.stelle(r, art, x, y, *m)
    S("aufzug", 22.5, 2.5, "waren"); S("muell", 23.5, 2.5, "schleuse"); S("kuehlzelle", 24.5, 2.5); S("abholung", 24.0, 19.5)
    for x, y, rolle in ((23.5, 9.5, "koch"), (22.5, 11.5, "pass"), (25.5, 13.5, "koch"), (23.5, 5.5, "spueler"), (24.5, 15.5, "abholung"), (12.5, 16.5, "sommelier"), (8.5, 6.5, "kellner"), (15.5, 8.5, "kellner"), (4.5, 14.5, "kellner"), (18.5, 10.5, "kellner"),
                        (39.5, 8.5, "verkauf"), (9.5, 32.5, "einweisung"), (11.5, 31.8, "abfertigung"), (37.5, 40.5, "einweisung"), (41.5, 40.5, "abfertigung"), (36.5, 44.5, "ausstieg"), (21.5, 42.5, "pause")): S("personal", x, y, rolle)
    for i in range(5): S("ausstieg", 12.5, 32.5 + i * 0.7, i + 1)
    S("schacht", 26.0, 37.2, "bootslift"); S("verkauf", 43.0, 46.5, "foto")
    warten = [(7, 33), (7, 34), (7, 35), (7, 36), (7, 37), (7, 38), (7, 39), (8, 40), (9, 40), (10, 40), (11, 40), (12, 40)]
    for i, (x, y) in enumerate(warten): S("schlange", x + 0.5, y + 0.5, i + 1, "grabkammern")
    kanal = [(36, 39), (35, 39), (34, 39), (33, 39), (32, 39), (31, 39), (30, 39), (29, 39), (28, 39), (27, 39), (26, 40), (26, 41), (27, 42), (26, 42), (25, 42), (24, 43), (24, 44), (25, 44), (26, 44), (27, 44), (28, 44), (29, 45), (28, 46), (27, 46), (26, 46), (25, 46), (24, 46), (23, 46), (22, 46), (21, 46), (20, 46)]
    for i, (x, y) in enumerate(kanal): S("schlange", x + 0.5, y + 0.5, i + 1, "wildwasserbahn")
    for i, (x, y) in enumerate(((24, 19), (25, 19), (26, 19))): S("schlange", x + 0.5, y + 0.5, i + 1, "abholung")
    for i, (x, y) in enumerate(((35, 15), (36, 15), (37, 15))): S("schlange", x + 0.5, y + 0.5, i + 1, "kasse")
    for name, linie in (("grabkammern", rund(FAHRT)), ("wildwasserbahn", KANAL)):
        for i, (x, y) in enumerate(linie): S("strecke", x, min(y, r.h - 0.1), i, 0, name)


def katakomben():
    """Untergeschoss: Die Treppe hinter der Scheintuer fuehrt nach Norden hinab in den Katakombengang, der sich um die Mauer in die Tempelbar windet.
    Bar 14 x 9 Felder (19 x 13 m mit Mauern) wie in PARK.innen; Ursprung und Feldraster wie im Erdgeschoss, ausserhalb ist Erdreich."""
    bau = B.Bau("pyramide"); g = B.Grund(bau); p = Bild(g)
    for z in g.g: z[:] = [" "] * g.w
    g.r(3, 29, 18, 46, "#"); g.r(4, 31, 17, 32, "."); g.r(4, 33, 5, 36, "."); g.r(4, 37, 17, 45, ".")
    WAND = {"f": dict(deco=M.fackel()), "k": dict(deco=M3.loculus("kerzen"), split=2), "r": dict(deco=M3.loculus("kruege"), split=2), "s": dict(deco=M3.loculus("schakal"), split=2), "h": dict(deco=M.hieroglyphen((92, 64, 40)), split=3),
            "b": dict(deco=G.shelf("bottles", M.DHOLZ)), "a": dict(deco=M.abholfenster()), "A": dict(deco=M.warenaufzug()), "M": dict(deco=M.muellschleuse()), "K": dict(deco=M.kuehlzelle())}
    p.teil(4, 29, ["kkrrfkkssfrrkk"], walls=WAND)
    p.teil(6, 35, ["faabbbbbbAMK"], walls=WAND)
    p.teil(4, 31, ["..............",
                   "F.....s......."], {"F": dict(item=M.gefaess("kanopen")), "s": dict(item=M.gefaess("amphoren"))})
    p.teil(4, 37, [".....l.....·uu",
                   ".....l........",
                   ".....BBBBBBBB.",
                   "c.............",
                   ".LtL..oXXo.LtL",
                   "..............",
                   ".LtL..oXXo.SSS",
                   "c....c........",
                   "F..n..n.LtL..d"],
        {"l": dict(item=M.absperrung()), "u": dict(item=M.spuelstrasse()), "B": dict(item=F.counter("gold", (70, 50, 40), ["bottles", "juice", "glasses", "bottles", "fruit"], stools="s", stoolc=M.ROT, staff=2, role="barkeeper", hgt=14, sit=0)),
         "c": dict(item=M.saeule("lotus")), "L": dict(item=F.armchair((120, 40, 50), guests=0)), "t": dict(item=F.table("round", (96, 60, 40), guests=0, seats=0, sets=False, deco="candle")),
         "o": dict(item=F.pouf(M.LAPIS)), "X": dict(item=M.sarkophag()), "S": dict(item=F.sofa((44, 84, 150), (232, 190, 86), guests=0)), "F": dict(item=M.feuerschale(True)), "d": dict(item=M.trommel(True)), "n": dict(item=M.gefaess("amphoren"))})
    r = B.ParkRoom("Tempelbar", str(g), (17, 33, "s"), (16, 31), M.treppenloch(), floor="grabstein", wall="grab", light=0.8, floors=p.floors, legend=p.legend, walls=p.walls)
    r.bau = bau
    for x, y, w, h in ((5, 41, 3, 1), (10, 41, 4, 1), (15, 41, 3, 1), (5, 43, 3, 1), (10, 43, 4, 1)): F.rug((104, 36, 40), M.GOLD)(r, x, y, w, h)
    for x, y in ((8.4, 43.6), (14.6, 45.4), (8.4, 45.6), (11.5, 39.2), (14.5, 39.2), (4.9, 35.2)): F.lampat(r, x * T, y * T, "lantern")
    r.labels.append([11.5, 38.2, "Tempelbar"]); r.labels.append([8.0, 37.4, "Abholung"])
    r.zone("katakomben", "Tempelbar · Katakombengang", "gang", (4, 31, 17, 34), "versteckt")
    r.zone("bar", "Tempelbar · Theke", "theke", (9, 37, 17, 40), "bar", "cocktails", "abends"); r.zone("abholung", "Tempelbar · Abholfenster", "abholung", (6, 37, 8, 38), "vorbestellung")
    r.zone("grabnischen", "Tempelbar · Sitzgruppen an den Steinsärgen", "gastraum", (4, 41, 17, 45), "sitzen", "bar")
    S = lambda art, x, y, *m: B.stelle(r, art, x, y, *m)
    S("aufzug", 15.5, 37.5, "waren"); S("muell", 15.5, 37.6, "schleuse"); S("kuehlzelle", 15.6, 37.5); S("abholung", 8.0, 37.6)
    for x, y, rolle in ((15.5, 38.5, "spueler"), (8.5, 40.5, "kellner"), (5.5, 34.5, "tuersteher")): S("personal", x, y, rolle)
    for i, (x, y) in enumerate(((5, 37), (5, 36), (5, 35), (5, 34), (5, 32), (6, 31))): S("schlange", x + 0.5, y + 0.5, i + 1, "einlass")
    return r
