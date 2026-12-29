"""Innenräume des Parks „Imaginelane“, Gruppe versteckte Unterkünfte (Stufe 8; Auftrag Kapitel 8, Detailbuch F3 und F4):
fünf Signature-Unterkünfte, sechs Höhlenkapseln, zwei Reserveräume. ALLE GRUNDRISSE SIND ERFUNDEN: Die Karten-JSON nennt je Unterkunft nur
einen Punkt (unterkuenfte[].meter), die beiden Dokumente nennen Eindruck, Einrichtung und Zugang. Die Lage der beiden Reserveräume ist erfunden.

Bauen:   python tools/park/innen_unterkunft.py            (alle 13; prüft vorher LAGE gegen das Raster der JSON)
         python tools/park/innen_unterkunft.py park-u-eishoehle
         python tools/ibiza/zusatz.py park raum tools/park/innen_unterkunft.py park-u-eishoehle       (dasselbe für eine Karte)
Danach:  node --test test/park/innen-unterkunft.test.mjs

Jede Karte hat zwei Türen: x = der versteckte Zugang (enter „back“, welt.tuer zeigt auf das Feld des Zugangs) und die Tür „Fluchtweg ·
Servicegang“ (enter „park-gaenge“). Ein Feld = 1,28 m wie im ganzen Park. Die Karten sind nicht deckungsgleich mit der Außenkarte und nicht
eingenordet: oben im Bild ist die Schauseite des Raums."""
import json, pathlib, sys
HIER = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HIER), str(HIER.parent / "ibiza")]
from inroom import T
import infurn as F, infurn2 as G
import moebel_unterkunft as M, moebel_unterkunft2 as U
from moebel_unterkunft import Raum, MESSING, GUSS, SAND, SAND2, GOLD, GLUT

# Kennung: (Name, Art, Welt, Preis in Euro, Lage als Außenfeld, Zugang (Karte, x, y), Feld des Gangnetzes für den Fluchtweg, Zugang in Worten)
# Lage = unterkuenfte[].meter / 1,28, abgerundet. Fluchtweg = nächstes begehbares Feld in innen.servicegaenge.raster zur Lage, das an eine Gangwand
# grenzt (eine Tür braucht eine Wand; bei Gleichstand das nördlichere, dann das westlichere): Nur die Untergrundgrotte liegt mitten im Gang (206/325),
# ihre Tür sitzt ein Feld nördlich. Ein Feld trägt nur eine Tür: Wollen zwei Unterkünfte dasselbe, bekommt es die nähere, die andere das nächste freie
# (Dschungelversteck: 349/160 statt 350/160).
# Zugänge auf park-pyramide und park-polarhalle stehen in Feldern des Gebäudes (Außenfeld minus linke obere Ecke des rechteck der JSON).
LAGE = {
    "park-u-maschinenkammer": ("Maschinenkammer", "signature", "maschinen", 1000, (145, 315), ("park-gaenge", 161, 314), (156, 306), "Wartungstür"),
    "park-u-dschungelversteck": ("Dschungelversteck", "signature", "dschungel", 2000, (383, 117), ("park", 388, 117), (349, 160), "Leiter"),
    "park-u-unterwasserkapsel": ("Unterwasserkapsel", "signature", "hafen", 3000, (167, 210), ("park", 165, 226), (155, 217), "Lagertür"),
    "park-u-wasserfall": ("Hinter dem Wasserfall", "signature", "dschungel", 4000, (257, 141), ("park", 260, 127), (273, 164), "Felsentür"),
    "park-u-herz-der-pyramide": ("Das Herz der Pyramide", "signature", "dschungel", 5000, (354, 145), ("park-pyramide", 28, 14), (350, 160), "Regal"),
    "park-u-untergrundgrotte": ("Untergrundgrotte", "hoehle", "maschinen", 800, (206, 325), ("park", 213, 328), (206, 324), "Werkzeugschrank"),
    "park-u-kanalgrotte": ("Kanalgrotte", "hoehle", "hafen", 1200, (210, 112), ("park-gaenge", 210, 144), (202, 138), "Luke"),
    "park-u-wurzelhoehle": ("Wurzelhöhle", "hoehle", "dschungel", 1000, (292, 145), ("park", 299, 148), (300, 146), "Wurzelgang"),
    "park-u-wasserfallgrotte": ("Wasserfallgrotte", "hoehle", "dschungel", 1500, (266, 147), ("park", 271, 150), (275, 163), "Felsspalt"),
    "park-u-grabkammer": ("Grabkammer", "hoehle", "dschungel", 2500, (339, 164), ("park-pyramide", 10, 46), (342, 167), "Steinwand"),
    "park-u-eishoehle": ("Eishöhle", "hoehle", "polar", 2000, (441, 337), ("park-polarhalle", 81, 80), (437, 357), "Luke"),
    "park-u-reserve-1": ("Reserveraum 1", "reserve", "hafen", 0, (203, 160), ("park-gaenge", 208, 154), (207, 159), "Bautür"),
    "park-u-reserve-2": ("Reserveraum 2", "reserve", "polar", 0, (373, 233), ("park-gaenge", 379, 230), (375, 235), "Bautür"),
}
GEBAEUDE = {"park-pyramide": "pyramide", "park-polarhalle": "polarhalle"}        # Karte -> Kennung in aussen.orte der JSON
LEIT = {"maschinen": GLUT, "hafen": (60, 110, 170), "dschungel": (60, 150, 80), "polar": (120, 200, 236)}      # Farbleitstreifen der Gänge je Welt (Farben erfunden)
FLUCHT = dict(enter="park-gaenge", name="Fluchtweg · Servicegang")
SICHER = {"N": dict(deco=M.notruf()), "L": dict(deco=M.notlicht()), "F": dict(deco=M.frischluft())}
STELLEN = {"N": ("notruf",), "L": ("notlicht",), "F": ("frischluft",)}


def raum(kid, plan, stellen=None, walls=None, legend=None, **kw):
    """Raum einer Unterkunft: Name, Zugang und Fluchtweg aus LAGE, Sicherheitstechnik (N Notruf, L Notlicht, F Frischluft, * Brandmelder) überall gleich."""
    name, art, welt, preis, lage, zu, gang, schild = LAGE[kid]
    assert len({len(z) for z in plan}) == 1, f"{kid}: Planzeilen ungleich lang: {[len(z) for z in plan]}"
    return Raum(name, plan, ziel=zu, gang=gang, schild=schild, stellen={**STELLEN, **(stellen or {})}, walls={**SICHER, **(walls or {})},
                legend={"*": dict(item=M.melder(), walk=True), **(legend or {})}, **kw)


def bereiche(r, kid, *zonen):
    name = LAGE[kid][0]
    for zid, titel, rect, *tags in zonen: r.zone(zid, f"{name} · {titel}", zid, rect, *tags)
    return r


# ====================== Signature-Unterkünfte ======================
def maschinenkammer():
    """Ingenieursbunker unter der Station des Sturzes der Maschine: Backstein über Gusseisen, schwere Rohre, Kupferwanne, Kesselofen, Zeichentisch.
    Das Bullauge zeigt auf die Schienen: Morgens um sieben donnert die Leerfahrt vorbei. Zugang: Wartungstür aus dem Servicegang."""
    kid = "park-u-maschinenkammer"
    r = raum(kid, [
        "###################",
        "#AM##BRVOOGRR####E#",
        "#################e#",
        "#wWW#.bb.@ZZ..KK#l#",
        "#:1:#.bb......KK#l#",
        "#c:::...rrrr.*..ll#",
        "#NLF#...rrrr..St#l#",
        "#####...........#l#",
        "#...............###",
        "#k........DDDD..uq#",
        "#....zzz..DDDD...q#",
        "###x###############"],
        krone="backstein", zugang_art="wartung", floor="u-stahl", wall="u-backstein", light=0.9, floors={":": "slate", "_": "u-beton"},
        stellen={"O": ("aussicht", "schienen")},
        walls={"A": dict(deco=G.shelf("towels", (96, 66, 42))), "M": dict(deco=G.picture("mirror", MESSING)), "R": dict(deco=U.rohre()), "V": dict(deco=U.rohre(ventil=True)),
               "G": dict(deco=U.rohre(uhr=True)), "O": dict(deco=U.bullauge(), split=2), "B": dict(deco=U.blaupause()), "E": dict(deco=M.fluchttuer("stahl")), "e": FLUCHT},
        legend={"b": dict(item=U.bett("messing")), "Z": dict(item=U.zeichentisch()), "K": dict(item=U.ofen()), "S": dict(item=F.armchair((104, 56, 40), guests=0, face="s")), "l": dict(item=U.leitstreifen(LEIT["maschinen"]), walk=True, floor="u-beton"), "t": dict(item=F.table("round", (190, 124, 84), chairc=GUSS, guests=0, seats=0, sets=False, deco="candle")),
                "r": dict(item=F.rug((122, 40, 40), (214, 178, 96), "border"), walk=True), "@": dict(item=M.stelle("morgen", "leerfahrt-am-bullauge"), walk=True),
                "W": dict(item=U.wanne("kupfer"), floor="slate"), "w": dict(item=U.waschtisch("kupfer"), floor="slate"), "c": dict(item=G.roomitem("toilet"), floor="slate"),
                "k": dict(item=U.kiste("werkzeug")), "q": dict(item=U.spind()), "z": dict(item=U.werkbank()), "D": dict(item=U.dampfpumpe()), "u": dict(item=U.fass())},
        labels={"1": "Bad"})
    U.rohrdecke(r, [(5, 7.75), (16, 7.75)]); U.rohrdecke(r, [(12.5, 3), (12.5, 7.75)], MESSING, 5)
    return bereiche(r, kid, ("schlafplatz", "Schlafplatz am Bullauge", (5, 3, 15, 7), "bullauge"), ("bad", "Bad mit Kupferwanne", (1, 3, 4, 5)),
                    ("zugang", "Wartungsschleuse", (1, 8, 17, 10)), ("fluchtweg", "Fluchtweg zum Servicegang", (16, 3, 17, 7)))


def dschungelversteck():
    """Baumhaus im Kronendach, in den Trägern des Dschungel-Schwebers: Hütte aus Bambus mit Glasfront zur Pyramide, Bett unter dem Moskitonetz,
    Deck mit Hängematte und Holzzuber. Zugang: Leiter aus einer Ruine durch die Bodenluke. Fluchtweg: Tür im Stahlpylon, Treppe hinunter."""
    kid = "park-u-dschungelversteck"
    r = raum(kid, [
        "~~~~~############~~~~~",
        "~Y~~~#MA#GGGGGGG#~~Y~~",
        "~~~~~############~~~~~",
        "~~~Y~#cw#.bb..@S#~~~~Y",
        "~~~~~#::#.bb...n#~Y~~~",
        "~Y~~~#:::..*.rr.#~~~~~",
        "~~~~~#NLF#..#####~~~Y~",
        "~~ggg#####..##TETgg~~~",
        "~~g===========TeT=g~~~",
        "Y~g=HH===WW=======g~Y~",
        "~~g======WW==o====g~~~",
        "~~gj====j=======f=g~~~",
        "~~ggg==gggggggggggg~~Y",
        "~Y~~~~x~~~Y~~~~Y~~~~~~"],
        krone="holz", zugang_art="luke", floor="oak", wall="u-bambus", floors={"~": "u-kronen", "=": "u-steg", ":": "u-steg"},
        stellen={"G": ("aussicht", "pyramide")},
        walls={"M": dict(deco=G.picture("mirror", (150, 110, 70))), "A": dict(deco=G.shelf("towels", (150, 110, 70))), "G": dict(deco=U.glasfront("pyramide")),
               "T": dict(style="u-traeger"), "E": dict(deco=M.fluchttuer("stahl"), style="u-traeger"), "e": dict(style="u-traeger", **FLUCHT)},
        legend={"b": dict(item=U.bett("himmel")), "S": dict(item=F.armchair((60, 150, 140), guests=0, face="n")), "n": dict(item=U.kiste("holz")),
                "r": dict(item=F.rug((226, 150, 76), (250, 246, 236), "stripe"), walk=True), "@": dict(item=M.stelle("morgen", "sonnenaufgang-ueber-der-pyramide"), walk=True),
                "c": dict(item=G.roomitem("toilet"), floor="u-steg"), "w": dict(item=U.waschtisch("holz"), floor="u-steg"),
                "g": dict(item=U.gelaender(), floor="u-kronen"), "Y": dict(item=U.wipfel(30), floor="u-kronen"), "f": dict(item=U.fernrohr(), floor="u-steg"), "H": dict(item=U.haengematte(), floor="u-steg"), "W": dict(item=U.wanne("holz"), floor="u-steg"),
                "j": dict(item=F.plant("palm", pot=SAND2), floor="u-steg"), "o": dict(item=F.table("round", (206, 166, 112), chairc=(60, 150, 140), style="rattan", guests=0, seats=2, deco="flower"), floor="u-steg")})
    U.traeger(r, (0, 0.5), (22, 0.5)); U.traeger(r, (16.6, 6.3), (22, 2.2), 14); U.gondel(r, (0, 0.5), (22, 0.5), 0.86)
    return bereiche(r, kid, ("schlafplatz", "Schlafplatz an der Glasfront", (9, 3, 15, 5), "glasfront"), ("bad", "Waschkammer", (6, 3, 8, 5)),
                    ("deck", "Deck im Kronendach", (3, 8, 17, 11), "haengematte", "zuber"), ("zugang", "Leiter in die Ruine", (5, 11, 6, 12)),
                    ("fluchtweg", "Tür im Pylon des Schwebers", (14, 9, 16, 9)))


def unterwasserkapsel():
    """Unter dem Hafenbecken: Schiffsplanken, Messing, Kamin; Glasfront und Glaswand ins Wasser, Glasdecke über dem Bett, über das die Boote gleiten,
    zwei Sessel an der Ostwand aus Glas, Steuerrad. Zugang: Treppe hinter einer Tür, die oben am Kai wie ein Lagerraum aussieht; Fässer und Tau
    am Fuß der Treppe setzen das fort. Fluchtweg: Schott in der Westwand."""
    kid = "park-u-unterwasserkapsel"
    r = raum(kid, [
        "################uuu#",
        "#KKJNLFJUUUUUUU#uuu#",
        "################uuu#",
        "#..........bb..|uuu#",
        "#..........bb.@|uuu#",
        "#StS....*......|uuu#",
        "f......rrrr....|uuu#",
        "#MAZ#..rrrr.k..|uuu#",
        "#####........C.|uuu#",
        "#wWW#...a==h.t.|uuu#",
        "#c:::..ao==..C.|uuu#",
        "##########x#########"],
        krone="holz", zugang_art="lager", floor="u-holz", wall="u-planke", light=0.92, glas="u-wasser", floors={":": "slate", "=": "stairs"},
        stellen={"U": ("aussicht", "hafenbecken")},
        walls={"K": dict(deco=U.kamin(), split=2), "J": dict(deco=U.schiffslaterne()), "Z": dict(deco=U.seekarte()), "U": dict(deco=U.glasfront("unterwasser")), "|": dict(style="u-glas"),
               "M": dict(deco=G.picture("mirror", MESSING)), "A": dict(deco=G.shelf("towels", (120, 84, 52))), "f": dict(deco=M.fluchttuer_seite("schott"), **FLUCHT)},
        legend={"b": dict(item=U.bett("koje")), "S": dict(item=F.armchair((44, 76, 116), guests=0, face="n")), "C": dict(item=F.armchair((44, 76, 116), guests=0, face="e")), "t": dict(item=F.table("round", (150, 108, 68), guests=0, seats=0, sets=False, deco="candle")),
                "r": dict(item=F.rug((44, 76, 116), (236, 222, 184), "border"), walk=True), "@": dict(item=M.stelle("morgen", "boote-ueber-dem-bett"), walk=True),
                "k": dict(item=U.kiste("see")), "a": dict(item=U.fass()), "o": dict(item=U.tau()), "h": dict(item=U.steuerrad(), floor="u-holz"), "u": dict(item=U.unterwasser(), floor="u-wasser"),
                "W": dict(item=U.wanne("kupfer"), floor="slate"), "w": dict(item=U.waschtisch("holz"), floor="slate"), "c": dict(item=G.roomitem("toilet"), floor="slate")})
    U.glasdecke(r, 8, 3, 14, 6, "wasser")
    r.spot("feuer", 2 * T, 3.5 * T, "kamin")
    for y in range(4, 11): r.spot("aussicht", 14.5 * T, (y + 0.5) * T, "hafenbecken")          # die zweite Glaswand
    return bereiche(r, kid, ("schlafplatz", "Bett unter der Glasdecke", (8, 3, 14, 6), "glasdecke"), ("kamin", "Kaminecke", (1, 3, 6, 5), "kamin"),
                    ("bad", "Bad mit Kupferwanne", (1, 9, 4, 10)), ("ausguck", "Sessel an der Glaswand", (12, 7, 14, 10), "glaswand"), ("zugang", "Treppe zur Lagertür", (5, 8, 11, 10)), ("fluchtweg", "Schott zum Servicegang", (1, 6, 3, 6)))


def wasserfall():
    """Raum im Fels hinter der Wasserwand: Sie ist die vierte Wand, fällt direkt hinter der Glasfront und wird am Fuß grün und golden angestrahlt.
    Steinbadewanne auf Sandsteinplatten am Glas, Feuerschale mit zwei Sesseln zum Wasser, Bett auf einem Holzdeck, Tropfsteine, Moos und Farn.
    Zugang: Felsentür am Steg des Tempelpfads, dahinter ein schmaler Gang im Fels. Fluchtweg: Tür in der Ostwand."""
    kid = "park-u-wasserfall"
    r = raum(kid, [
        "##################",
        "#NLWWWWWWWWWWWWFT#",
        "##################",
        "#::BBBi.@......j,#",
        "#,:BBB:....*.....#",
        "#::::...y...nbbn=#",
        "#ss....SqS..=bb==e",
        "#jz.........=k==o#",
        "##MA##.....zo#####",
        "######....########",
        "#w:::...i#########",
        "#c::#..,##########",
        "#####..j##########",
        "######x###########"],
        krone="fels", zugang_art="felsentuer", floor="u-fels", wall="u-fels", light=0.9, floors={":": "u-sandstein", "=": "u-holz"},
        stellen={"W": ("aussicht", "wasserwand")},
        walls={"W": dict(deco=U.wasserwand()), "T": dict(deco=U.fackel()), "M": dict(deco=G.picture("mirror", SAND2)), "A": dict(deco=G.shelf("towels", (96, 66, 42))),
               "e": dict(deco=M.fluchttuer_seite("stahl"), **FLUCHT)},
        legend={",": dict(item=U.moos(), walk=True), "B": dict(item=U.wanne("stein"), floor="u-sandstein"), "i": dict(item=G.torch()), "b": dict(item=U.bett("smaragd"), floor="u-holz"), "s": dict(item=G.bench((150, 144, 138)), floor="u-sandstein"),
                "j": dict(item=U.farn(True)), "z": dict(item=U.tropfstein()), "o": dict(item=U.fels()), "y": dict(item=U.feuerschale()), "S": dict(item=F.armchair((30, 110, 84), guests=0, face="n")),
                "q": dict(item=F.table("round", SAND, guests=0, seats=0, sets=False, deco="candle")), "n": dict(item=G.roomitem("night"), floor="u-holz"), "k": dict(item=U.kiste("see"), floor="u-holz"),
                "@": dict(item=M.stelle("morgen", "bad-an-der-wasserwand"), walk=True),
                "w": dict(item=U.waschtisch("stein"), floor="u-sandstein"), "c": dict(item=G.roomitem("toilet"), floor="u-sandstein")})
    F.rug((30, 110, 84), GOLD, "border")(r, 6, 6, 5, 2)
    return bereiche(r, kid, ("schlafplatz", "Bett auf dem Holzdeck", (12, 4, 16, 7)), ("wanne", "Steinbadewanne an der Wasserwand", (1, 3, 6, 5), "wasserwand"), ("feuer", "Feuerschale vor dem Wasser", (7, 3, 11, 6), "feuerschale", "wasserwand"),
                    ("bad", "Waschnische", (1, 10, 4, 11)), ("zugang", "Gang im Fels", (5, 9, 9, 12)), ("fluchtweg", "Tür zum Servicegang", (15, 6, 16, 6)))


def herz_der_pyramide():
    """Suite auf halber Höhe der Pyramide: Schlafgemach zwischen Lotussäulen, Salon an der Glaswand zum Schacht der Wildwasserbahn (ein Boot steht
    auf dem Bootslift), Bad mit Steinwanne, Anrichte des Butlers mit Speiseaufzug. Zugang: Geheimgang hinter dem Regal im Shop „Der
    Tempelwächter“. Fluchtweg: die Diensttür des Butlers zum Servicegang."""
    kid = "park-u-herz-der-pyramide"
    r = raum(kid, [
        "####################uuu#",
        "#AMA##THHHHHHT#HHHT#uuu#",
        "####################uuu#",
        "#BBBw#.p.bb.p...S.@|uuu#",
        "#BBB:#...bb.....t..|uuu#",
        "#:::::.....rrr..S..|uuu#",
        "#::::#..k*.rrrdd...|OOO#",
        "#c:j:#.p....p.dd...|OOO#",
        "######.............|uuu#",
        "#TNLF#..##QQQ#V##.#Y####",
        "######..#########.######",
        "#s.....o#.aa.C.hh....._e",
        "#.......#............._#",
        "####x###################"],
        krone="sandstein", zugang_art="regal", floor="u-sandstein", wall="u-sandstein", light=0.93, glas="u-schacht", floors={":": "travertine", "u": "u-schacht", "_": "u-beton"},
        walls={"A": dict(deco=G.shelf("towels", SAND2)), "M": dict(deco=G.picture("mirror", GOLD)), "T": dict(deco=U.fackel()), "H": dict(deco=U.hiero()),
               "|": dict(style="u-glas"), "Q": dict(deco=G.shelf("bottles", (96, 66, 42))), "V": dict(deco=G.shelf("wine", (96, 66, 42))), "Y": dict(deco=U.speiseaufzug()), "e": dict(deco=M.fluchttuer_seite("stahl"), **FLUCHT)},
        legend={"B": dict(item=U.wanne("stein"), floor="travertine"), "w": dict(item=U.waschtisch("sand"), floor="travertine"), "c": dict(item=G.roomitem("toilet"), floor="travertine"),
                "j": dict(item=F.plant("palm", pot=SAND2), floor="travertine"), "p": dict(item=U.saeule("lotus")), "b": dict(item=U.bett("stein")), "k": dict(item=U.kiste("schatz")),
                "S": dict(item=F.armchair((44, 92, 132), guests=0, face="e")), "t": dict(item=F.table("round", SAND, guests=0, seats=0, sets=False, deco="flower")),
                "C": dict(item=G.cart("bread")), "h": dict(item=G.bench((150, 104, 62))), "r": dict(item=F.rug((150, 60, 44), GOLD, "border"), walk=True),
                "d": dict(item=F.table("square", (240, 232, 214), chairc=(44, 92, 132), guests=0, seats=4, deco="candle")), "@": dict(item=M.stelle("morgen", "fruehstueck-vom-butler"), walk=True),
                "O": dict(item=U.liftboot(), floor="u-schacht"), "s": dict(item=U.statue()), "o": dict(item=F.plant("palm", pot=SAND2)), "a": dict(item=U.anrichte())})
    r.spot("personal", 12.5 * T, 11.5 * T, "butler")
    for y in (4, 5, 6, 7): r.spot("aussicht", 18.5 * T, (y + 0.5) * T, "schacht")
    return bereiche(r, kid, ("schlafplatz", "Schlafgemach", (6, 3, 12, 8), "saeulen"), ("salon", "Salon an der Glaswand zum Schacht", (13, 3, 18, 8), "glaswand", "esstisch"),
                    ("bad", "Bad mit Steinwanne", (1, 3, 5, 7)), ("zugang", "Geheimgang", (1, 9, 7, 12)), ("butler", "Anrichte des Butlers", (9, 11, 21, 12), "personal"),
                    ("fluchtweg", "Diensttür zum Servicegang", (22, 11, 22, 12)))


# ====================== Höhlenkapseln ======================
def untergrundgrotte():
    """Dunkler Fels unter der Fabrikstadt, Ventile an der Rohrwand, Dampf in zwei schmalen Spalten. Zugang: Drehtür hinter einem Werkzeugschrank."""
    kid = "park-u-untergrundgrotte"
    r = raum(kid, [
        "#############",
        "##RVRGNLF####",
        "#############",
        "##bb..@..d###",
        "#.bb.......##",
        "#....*.rr...e",
        "#kt....rr.w##",
        "##....d...c##",
        "###......####",
        "####x########"],
        krone="basalt", zugang_art="schrank", floor="u-basalt", wall="u-basalt", light=0.86,
        walls={"R": dict(deco=U.rohre()), "V": dict(deco=U.rohre(ventil=True)), "G": dict(deco=U.rohre(uhr=True)), "e": dict(deco=M.fluchttuer_seite("stahl"), **FLUCHT)},
        legend={"b": dict(item=U.bett("fels")), "d": dict(item=U.dampf(), walk=True), "k": dict(item=U.kiste("werkzeug")), "r": dict(item=F.rug((122, 59, 46), MESSING, "stripe"), walk=True),
                "t": dict(item=F.table("round", (190, 124, 84), chairc=(70, 72, 78), guests=0, seats=2, sets=False, deco="candle")), "@": dict(item=M.stelle("morgen", "zischende-ventile"), walk=True),
                "w": dict(item=U.waschtisch("kupfer")), "c": dict(item=G.roomitem("toilet"))})
    return bereiche(r, kid, ("schlafplatz", "Schlafnische im Fels", (1, 3, 5, 5)), ("ventile", "Ventilwand", (6, 3, 9, 4), "dampf"), ("bad", "Waschnische", (9, 6, 10, 7)),
                    ("zugang", "Drehtür hinter dem Werkzeugschrank", (2, 7, 8, 8)), ("fluchtweg", "Tür zum Servicegang", (11, 5, 11, 5)))


def kanalgrotte():
    """Gewölbe aus Quadern an einem Seitenarm des Kanals: Das Wasser kommt durch einen vergitterten Bogen, am Kai liegt ein Kahn mit der Bootslaterne.
    Zugang: Luke im Boden des Teillagers Hafen. Fluchtweg: Tür in der Westwand."""
    kid = "park-u-kanalgrotte"
    r = raum(kid, [
        "##############",
        "#FLN#JQQJ#OOO#",
        "##############",
        "#w...bb..=~~~#",
        "#c...bb..=~K~#",
        "#...*..@.p~K~#",
        "e..t.....=~K~#",
        "#.k......=~~~#",
        "#....a...o~~~#",
        "####x#########"],
        krone="fels", zugang_art="luke", floor="u-kai", wall="u-quader", light=0.86, floors={"~": "u-kanal", "=": "u-holz"},
        walls={"J": dict(deco=U.schiffslaterne()), "Q": dict(deco=U.netz(), split=2), "O": dict(deco=U.kanalbogen(), split=3), "e": dict(deco=M.fluchttuer_seite("schott"), **FLUCHT)},
        legend={"b": dict(item=U.bett("koje")), "K": dict(item=U.kahn(poller=((9, 5), (9, 8))), floor="u-kanal"), "p": dict(item=U.poller(), floor="u-holz"), "o": dict(item=U.tau(), floor="u-holz"), "a": dict(item=U.fass()), "k": dict(item=U.kiste("see")),
                "t": dict(item=F.table("round", (150, 108, 68), chairc=(44, 76, 116), guests=0, seats=2, sets=False, deco="candle")), "@": dict(item=M.stelle("morgen", "wasser-am-kai"), walk=True),
                "w": dict(item=U.waschtisch("holz")), "c": dict(item=G.roomitem("toilet"))})
    return bereiche(r, kid, ("schlafplatz", "Koje im Gewölbe", (4, 3, 8, 5)), ("kai", "Kai am Kanal", (9, 3, 12, 8), "wasser", "bootslaterne"), ("bad", "Waschecke", (1, 3, 2, 4)),
                    ("zugang", "Luke aus dem Teillager", (2, 7, 6, 8)), ("fluchtweg", "Schott zum Servicegang", (1, 6, 2, 6)))


def wurzelhoehle():
    """Im Wurzelwerk eines riesigen Kunstbaums: Erde und Holz, runde Formen, der Stamm steht mitten im Raum, Wurzeln ziehen unter der Decke entlang,
    geschlafen wird in einem geflochtenen Nest. Zugang: Gang zwischen zwei Wurzeln. Fluchtweg: Tür in der Ostwand."""
    kid = "park-u-wurzelhoehle"
    r = raum(kid, [
        "##############",
        "##RNLFR###R###",
        "##############",
        "##.....###..##",
        "#..bb.......##",
        "#..bb.@TTT...#",
        "#j...*.TTT.w.e",
        "#.,,........c#",
        "##,..t....o.##",
        "###......#####",
        "####x#########"],
        krone="erde", zugang_art="wurzel", floor="u-erde", wall="u-erde", light=0.86,
        walls={"R": dict(deco=U.wurzelwand()), "e": dict(deco=M.fluchttuer_seite("holz"), **FLUCHT)},
        legend={",": dict(item=U.moos(), walk=True), "T": dict(item=U.kunstbaum()), "b": dict(item=U.nest()), "j": dict(item=U.farn()), "t": dict(item=U.baumscheibe()), "o": dict(item=U.pilze()), "@": dict(item=M.stelle("morgen", "tau-im-wurzelwerk"), walk=True),
                "w": dict(item=U.waschtisch("wurzel")), "c": dict(item=G.roomitem("toilet"))})
    U.wurzeldecke(r, [[(8.2, 4.4), (6, 3.5), (4, 3.2), (2.2, 3.1)], [(8.9, 4.4), (10.8, 3.5), (12.6, 4.6)], [(8.9, 4.4), (10.3, 4.9), (10.8, 6.3), (10.4, 8), (11.8, 9)], [(7.8, 4.6), (6, 6), (4.2, 7.4), (1.2, 8.3)]])
    return bereiche(r, kid, ("schlafplatz", "Nest im Wurzelwerk", (1, 3, 6, 5)), ("stamm", "Am Stamm des Kunstbaums", (6, 4, 10, 7), "stamm"), ("bad", "Waschecke", (10, 6, 12, 7)),
                    ("zugang", "Wurzelgang", (3, 8, 8, 9)), ("fluchtweg", "Tür zum Servicegang", (12, 6, 12, 6)))


def wasserfallgrotte():
    """Grotte mit Moos an Boden und Fels: Hinter der Scheibe fällt das Wasser, zwei Meter entfernt. Zugang: ein schmaler, gewundener Felsspalt
    von Süden. Fluchtweg: Tür in der Westwand."""
    kid = "park-u-wasserfallgrotte"
    r = raum(kid, [
        "###############",
        "#NLFGGGGGGGT###",
        "###############",
        "#.j.,,.@..o.###",
        "#..bb..,....w##",
        "#,.bb...*...c##",
        "e.........,.###",
        "##...q..t.#####",
        "####.##########",
        "####..#########",
        "#####.#########",
        "#####..########",
        "#####..########",
        "######x########"],
        krone="fels", zugang_art="spalt", floor="u-grotte", wall="u-fels", light=0.88,
        stellen={"G": ("aussicht", "wasserfall")},
        walls={"G": dict(deco=U.glasfront("wasserfall")), "T": dict(deco=U.fackel()), "e": dict(deco=M.fluchttuer_seite("stahl"), **FLUCHT)},
        legend={",": dict(item=U.moos(), walk=True), "b": dict(item=U.bett("moos")), "j": dict(item=U.farn(True)), "o": dict(item=U.fels()), "q": dict(item=U.quelle()), "t": dict(item=U.baumscheibe()),
                "@": dict(item=M.stelle("morgen", "wasserfall-vor-der-scheibe"), walk=True), "w": dict(item=U.waschtisch("stein")), "c": dict(item=G.roomitem("toilet"))})
    return bereiche(r, kid, ("schlafplatz", "Mooslager", (1, 4, 6, 6)), ("scheibe", "An der Scheibe zum Wasserfall", (1, 3, 11, 3), "wasserfall"), ("bad", "Waschecke", (11, 4, 12, 5)),
                    ("zugang", "Felsspalt", (4, 8, 6, 12), "eng"), ("fluchtweg", "Tür zum Servicegang", (1, 6, 2, 6)))


def grabkammer():
    """Kammer aus Sandstein, streng gespiegelt: Lager auf einem Sockel zwischen vier Lotussäulen, Hieroglyphenbänder, Kanopen in Nischen, zwei
    Truhen, zwei Wächter. Durch einen Lichtschacht fällt morgens ein Sonnenstrahl aufs Bett. Zugang: Steinwand, die auf Druck öffnet.
    Fluchtweg: die Scheintür in der Stirnwand."""
    kid = "park-u-grabkammer"
    r = raum(kid, [
        "###############",
        "#TNLFHHEHHCCCT#",
        "#######e#######",
        "#k...........k#",
        "#..p.......p..#",
        "#.....bbb.....#",
        "#.....bbb.....#",
        "#..p..@*...p..#",
        "#s...........s#",
        "#MA##v...v#####",
        "######...######",
        "#w::.....######",
        "#c::##...######",
        "#######x#######"],
        krone="sandstein", zugang_art="stein", floor="u-sandstein", wall="u-sandstein", light=0.86, floors={":": "travertine"},
        walls={"T": dict(deco=U.fackel()), "H": dict(deco=U.hiero()), "C": dict(deco=U.nische(), split=1), "E": dict(deco=M.fluchttuer("stein")), "e": FLUCHT,
               "M": dict(deco=G.picture("mirror", GOLD)), "A": dict(deco=G.shelf("towels", SAND2))},
        legend={"b": dict(item=U.bett("stein")), "p": dict(item=U.saeule("lotus")), "k": dict(item=U.kiste("schatz")), "s": dict(item=U.statue()), "v": dict(item=U.kruege()),
                "@": dict(item=M.stelle("morgen", "sonnenstrahl-im-lichtschacht"), walk=True), "w": dict(item=U.waschtisch("sand"), floor="travertine"), "c": dict(item=G.roomitem("toilet"), floor="travertine")})
    U.lichtstrahl(r, 7.5, 6.2)
    return bereiche(r, kid, ("schlafplatz", "Lager auf dem Sockel", (4, 4, 10, 7), "lichtschacht"), ("beigaben", "Grabbeigaben", (1, 3, 3, 4), "truhe"), ("bad", "Waschkammer", (1, 11, 4, 12)),
                    ("zugang", "Gang hinter der Steinwand", (5, 9, 9, 12)), ("fluchtweg", "Scheintür zum Servicegang", (6, 3, 8, 3)))


def eishoehle():
    """Im Fundament der Polarlichterhalle: Wände und Boden aus Eis, minus zwei Grad. Das Bett steht auf einem Eisblock und wird geheizt, darüber
    die Glasdecke mit dem Polarlicht; Messwand, Funkpult, heiße Schokolade aus der Thermoskanne. Zugang: Luke im Boden der Halle.
    Fluchtweg: Kühlraumtür in der Westwand."""
    kid = "park-u-eishoehle"
    r = raum(kid, [
        "###############",
        "###IGGNLFI#####",
        "###############",
        "###...@....####",
        "##...bb......##",
        "#....bb..mm.h.#",
        "e..f...*......#",
        "#i....ff....wc#",
        "##...k.....z###",
        "###....########",
        "####x##########"],
        krone="eis", zugang_art="eisluke", floor="u-eis", wall="u-eis", light=0.84,
        walls={"I": dict(deco=U.eiszapfen()), "G": dict(deco=U.messwand(), split=2), "e": dict(deco=M.fluchttuer_seite("kalt"), **FLUCHT)},
        legend={"b": dict(item=U.bett("eis")), "m": dict(item=U.messpult()), "h": dict(item=U.thermos()), "f": dict(item=U.fell(), walk=True), "i": dict(item=U.schneehaufen()),
                "k": dict(item=U.kiste("expedition")), "z": dict(item=U.saeule("eis")), "@": dict(item=M.stelle("morgen", "polarlicht-ueber-dem-bett"), walk=True),
                "w": dict(item=U.waschtisch("metall")), "c": dict(item=G.roomitem("toilet"))})
    U.glasdecke(r, 3, 3, 8, 6, "polarlicht")
    for x, y in ((4, 5), (6, 3), (7, 5)): r.spot("aussicht", (x + 0.5) * T, (y + 0.5) * T, "polarlicht")
    return bereiche(r, kid, ("schlafplatz", "Geheiztes Bett unter dem Polarlicht", (3, 3, 8, 6), "polarlicht", "glasdecke"), ("station", "Messplatz", (9, 4, 13, 6), "funk"),
                    ("bad", "Waschecke", (11, 7, 13, 7)), ("zugang", "Luke in die Halle", (2, 8, 6, 9)), ("fluchtweg", "Kühlraumtür zum Servicegang", (1, 6, 2, 6)))


# ====================== Reserveräume: leer, roh, nur Anschlüsse ======================
def reserve_1():
    """Rohbau im Ziegelgewölbe neben dem Gang der Hafenstadt: Wasser, Strom, Daten, Luft und Abwasser liegen verschlossen an der Stirnwand,
    am Boden ist mit Klebeband markiert, wo später ein Bett stehen kann."""
    kid = "park-u-reserve-1"
    r = raum(kid, [
        "###########",
        "#WSNLFDVA##",
        "###########",
        "#.........#",
        "#..mmmm...e",
        "#..mmmm.l.#",
        "#d...*....#",
        "###x#######"],
        krone="ziegel", zugang_art="bau", floor="u-beton", wall="u-ziegel", light=0.9,
        stellen={k: ("anschluss", v) for k, v in (("W", "wasser"), ("S", "strom"), ("D", "daten"), ("V", "luft"), ("A", "abwasser"))},
        walls={"W": dict(deco=U.anschluss("wasser")), "S": dict(deco=U.anschluss("strom")), "D": dict(deco=U.anschluss("daten")), "V": dict(deco=U.anschluss("luft")),
               "A": dict(deco=U.anschluss("abwasser")), "e": dict(deco=M.fluchttuer_seite("stahl"), **FLUCHT)},
        legend={"m": dict(item=U.markierung(), walk=True), "l": dict(item=U.baustrahler()), "d": dict(item=U.ablauf(), walk=True)})
    return bereiche(r, kid, ("rohbau", "Rohbau mit Anschlüssen", (1, 3, 9, 5), "leer"), ("zugang", "Bautür", (1, 6, 4, 6)), ("fluchtweg", "Tür zum Servicegang", (8, 4, 9, 4)))


def reserve_2():
    """Rohbau als Betonschale im Winkel neben dem Dorfplatz: Kälteleitungen der Halle, Strom, Wasser, Abwasser und Luft an zwei Wänden,
    Markierung am Boden. Sonst leer."""
    kid = "park-u-reserve-2"
    r = raum(kid, [
        "############",
        "#NLFK#######",
        "############",
        "#....#######",
        "#....#SWAV##",
        "e....#######",
        "#.........##",
        "#*..mmm..l##",
        "#d..mmm...##",
        "###x########"],
        krone="beton", zugang_art="bau", floor="u-beton", wall="u-beton", light=0.9,
        stellen={k: ("anschluss", v) for k, v in (("K", "kaelte"), ("S", "strom"), ("W", "wasser"), ("A", "abwasser"), ("V", "luft"))},
        walls={"K": dict(deco=U.anschluss("kaelte")), "S": dict(deco=U.anschluss("strom")), "W": dict(deco=U.anschluss("wasser")), "A": dict(deco=U.anschluss("abwasser")),
               "V": dict(deco=U.anschluss("luft")), "e": dict(deco=M.fluchttuer_seite("kalt"), **FLUCHT)},
        legend={"m": dict(item=U.markierung(), walk=True), "l": dict(item=U.baustrahler()), "d": dict(item=U.ablauf(), walk=True)})
    return bereiche(r, kid, ("rohbau", "Rohbau mit Anschlüssen", (1, 3, 9, 8), "leer"), ("zugang", "Bautür", (2, 7, 3, 8)), ("fluchtweg", "Tür zum Servicegang", (1, 5, 2, 5)))


BAU = {"park-u-maschinenkammer": maschinenkammer, "park-u-dschungelversteck": dschungelversteck, "park-u-unterwasserkapsel": unterwasserkapsel, "park-u-wasserfall": wasserfall,
       "park-u-herz-der-pyramide": herz_der_pyramide, "park-u-untergrundgrotte": untergrundgrotte, "park-u-kanalgrotte": kanalgrotte, "park-u-wurzelhoehle": wurzelhoehle,
       "park-u-wasserfallgrotte": wasserfallgrotte, "park-u-grabkammer": grabkammer, "park-u-eishoehle": eishoehle, "park-u-reserve-1": reserve_1, "park-u-reserve-2": reserve_2}


def build(): return dict(BAU)


ART = {k: ("unterkunft", ["park", "versteckt", v[1], v[2]]) for k, v in LAGE.items()}
WELT = {k: dict(name=v[0], massstab=1.28, tuer=dict(karte=v[5][0], at=[v[5][1], v[5][2]])) for k, v in LAGE.items()}


def pruefe_lage():
    """LAGE gegen das Raster der JSON: Lage wie unterkuenfte[].meter, Zugang begehbar (bzw. im Gebäude), Fluchtweg = nächstes begehbares Gangfeld an einer Gangwand."""
    d = json.loads((HIER / "data/imaginelane-karte.json").read_text(encoding="utf-8"))
    aussen, gang = d["aussen"]["raster"], d["innen"]["servicegaenge"]["raster"]
    punkte = {u["name"]: (int(u["meter"][0] / 1.28), int(u["meter"][1] / 1.28)) for u in d["unterkuenfte"]}
    kurz = {"Hinter dem Wasserfall": "Wasserfall", "Das Herz der Pyramide": "Herz der Pyramide"}
    wand = lambda r, x, y: "#" in (r[y][x - 1], r[y][x + 1], r[y - 1][x], r[y + 1][x])
    frei = [(x, y) for y, z in enumerate(gang) for x, c in enumerate(z) if c in ".dL" and wand(gang, x, y)]
    weit = lambda p, q: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
    naechste = {kid: sorted(frei, key=lambda p, L=v[4]: (weit(p, L), p[1], p[0]))[:len(LAGE) + 1] for kid, v in LAGE.items()}
    vergeben = {}
    for kid in sorted(LAGE, key=lambda k: weit(naechste[k][0], LAGE[k][4])):         # die nähere Unterkunft zuerst
        rest = [p for p in naechste[kid] if p not in vergeben]
        vergeben[rest[0]] = kid
    for kid, (name, art, welt, preis, lage, (karte, zx, zy), fl, schild) in LAGE.items():
        if art != "reserve": assert punkte[kurz.get(name, name)] == lage, f"{kid}: Lage {lage} steht anders in der JSON: {punkte[kurz.get(name, name)]}"
        assert vergeben.get(fl) == kid, f"{kid}: nächstes freies Gangfeld zur Lage ist {[p for p, k in vergeben.items() if k == kid]}, nicht {fl}"
        if karte == "park": assert aussen[zy][zx] in ".,_=" and wand(aussen, zx, zy), f"{kid}: Zugang {zx},{zy} ist außen kein Wegfeld an einer Wand"
        elif karte == "park-gaenge": assert gang[zy][zx] == "." and wand(gang, zx, zy) and (zx, zy) != fl, f"{kid}: Zugang {zx},{zy} ist kein Gangfeld"
        else:
            x0, y0, x1, y1 = d["aussen"]["orte"][GEBAEUDE[karte]]["rechteck"]
            assert 0 <= zx <= x1 - x0 and 0 <= zy <= y1 - y0, f"{kid}: Zugang {zx},{zy} liegt nicht im Gebäude {karte}"
    print(f"LAGE in Ordnung: {len(LAGE)} Unterkünfte, {sum(v[1] == 'signature' for v in LAGE.values())} Signature, {sum(v[1] == 'hoehle' for v in LAGE.values())} Höhlenkapseln")


if __name__ == "__main__":
    import zusatz; zusatz.park()
    pruefe_lage()
    for kid in sys.argv[1:] or list(BAU): zusatz.raum(sys.modules[__name__], kid)
