"""Innenraeume des Parks Imaginelane, Gruppe Dschungelabenteuer (Stufe 8). ALLE GRUNDRISSE ERFUNDEN: Die Karten-JSON nennt nur Umriss, Tuerfeld,
Treppen der Servicegaenge und Mittellinien der Bahnen; die Aufteilung innen folgt dem Detailbuch (C8 bis C11, D, E, G) und ist ausgedacht.
Jede Karte ist deckungsgleich mit der Aussenkarte: Feld (i, j) = Aussenfeld (x0 + i, y0 + j) des rechteck der JSON, 1 Feld = 1,28 m.

Bauen:             python tools/park/innen_dschungel.py [karte ...]   (ruft zusatz.raum fuer jede oder die genannten Karten; nicht zusatz.py park raum:
                   nur dieser Weg nimmt den verborgenen Tueren das Schild)
Danach:            node --test test/park/innen-dschungel.test.mjs test/ibiza-welt/zusatzkarten.test.mjs

Karten: park-pyramide und park-pyramide-ug (innen_dschungel_pyramide.py), park-inka-station, park-familien-station, park-schweber-station,
park-dschungelcamp, park-expeditionscafe, park-info-ds, park-medizin-2. Der Ausgang jeder Karte liegt am Tuerfeld der JSON (enter 'back',
welt.tuer = Feld auf der Karte park); Treppen der Servicegaenge fuehren nach park-gaenge. Beide Karten baut ein anderes Paket."""
import math, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER)); sys.path.insert(0, str(HIER.parent / "ibiza"))
from inroom import T                                   # noqa: E402
import infurn as F, infurn2 as G                       # noqa: E402
import innen_dschungel_bau as B                        # noqa: E402
import innen_dschungel_pyramide as PY                  # noqa: E402
import moebel_dschungel as M, moebel_dschungel2 as M2  # noqa: E402

# Karte -> (Kennung der JSON, Art des Orts, Merkmale)
KARTEN = {"park-pyramide": ("pyramide", "pyramide", ["bahn", "restaurant", "shop", "wildwasser"]), "park-inka-station": ("inka-station", "station", ["bahn", "achterbahn"]), "park-familien-station": ("familien-station", "station", ["bahn", "achterbahn", "familie"]),
          "park-schweber-station": ("schweber-station", "station", ["bahn", "gondel"]), "park-dschungelcamp": ("dschungelcamp", "restaurant", ["buffet", "grill"]),
          "park-expeditionscafe": ("expeditionscafe", "cafe", ["fruehstueck", "snacks"]), "park-info-ds": ("info-ds", "info", ["service", "kinder", "erste-hilfe"]),
          "park-medizin-2": ("medizin-2", "medizin", ["service", "medizin"])}
WELT = {kid: B.welt(B.Bau(k)) for kid, (k, art, tags) in KARTEN.items()}
WELT["park-pyramide-ug"] = dict(name="Tempelbar", massstab=B.FELD, tuer=dict(karte="park-pyramide", at=[17, 36]))     # hinter der Scheintuer der Vorhalle
ART = {kid: (art, ["park", "dschungel"] + tags) for kid, (k, art, tags) in KARTEN.items()}
ART["park-pyramide-ug"] = ("bar", ["park", "dschungel", "cocktails", "versteckt", "abends"])


def _schlange(r, pts):
    for i, (x, y) in enumerate(pts): B.stelle(r, "schlange", x + 0.5, y + 0.5, i + 1)


# ====================== Information Dschungel · Kinderwarteraum ======================
def info_ds():
    """Informationspunkt (zwei Mitarbeiter am Tresen, Kostenloses an der Wand, Kinderwagenparkplatz), Kinderwarteraum mit Spielzeug und Snacks,
    Erste-Hilfe-Raum hinter dem Tresen. 56 Bodenfelder im gedrehten Umriss (13 x 10 m)."""
    bau = B.Bau("info-ds"); g = B.Grund(bau)
    g.bild(["·····kk·······",
            "····w··c······",
            "···m·pi·S·····",
            "··t·K#b···D···",
            "···n:#·····+··",
            "··e::#·1······",
            "··o:2:·TT·····",
            "···y:#q···VV··",
            "····z#%;XY#···",
            "······G3;;····",
            "·······;LL····",
            "········R·····",
            "··············"], wand="kwcmSDt+%XY")
    r = B.raum(g, "Information Dschungel", M.portal(), floor="sandstein", wall="sandstein",
        floors={":": "mats", ";": "bath"},
        walls={"k": dict(deco=M.karte_wand()), "w": dict(deco=G.window("garden", shaft=True)), "c": dict(deco=G.picture("clock")), "m": dict(deco=G.picture("mural")),
               "S": dict(deco=M.spender()), "D": dict(deco=M.wandgeraet("defi")), "t": dict(deco=G.shelf("toys", M.HOLZ)), "+": dict(deco=G.sconce()),
               "%": dict(style="klinik"), "X": dict(deco=M.wandgeraet("verband"), style="klinik", rows=1), "Y": dict(deco=M.wandgeraet("monitor"), style="klinik", rows=1)},
        legend={"p": dict(item=M.pflanze("monstera")), "i": dict(item=F.kiosk("info")), "b": dict(item=F.kiosk("brochure")), "q": dict(item=F.kiosk("water")),
                "T": dict(item=F.counter("bamboo", (236, 228, 210), ["monitor", "papers", "bell"], hgt=13)), "V": dict(item=M.kinderwagen()),
                "K": dict(item=G.kids("blocks"), floor="mats"), "e": dict(item=G.kids("easel"), floor="mats"), "o": dict(item=F.pouf((240, 150, 60), "beanbag"), floor="mats"),
                "y": dict(item=G.kids("kitchen"), floor="mats"), "z": dict(item=G.kids("table"), floor="mats"), "n": dict(item=M.snacktisch(), floor="mats"),
                "G": dict(item=M.med("schrank"), floor="bath"), "L": dict(item=M.med("liege"), floor="bath"), "R": dict(item=M.med("wagen"), floor="bath")},
        labels={"1": "Information", "2": "Kinderwarteraum", "3": "Erste Hilfe"})
    r.zone("information", "Information Dschungel · Tresen", "info", (6, 2, 11, 7), "information", "service")
    r.zone("kinderwarteraum", "Information Dschungel · Kinderwarteraum", "kinderwarteraum", (2, 3, 4, 8), "kinder", "spielzeug", "snacks")
    r.zone("erste-hilfe", "Information Dschungel · Erste-Hilfe-Raum", "erste-hilfe", (6, 9, 9, 11), "medizin")
    r.spots.pop("tresen")                            # die zwei Mitarbeiter sitzen suedlich des Tresens, Gaeste stehen auf der Eingangsseite
    for x in (7.5, 8.5): B.stelle(r, "personal", x, 7.4, "info"); B.stelle(r, "theke", x, 5.5)
    B.stelle(r, "personal", 3.5, 5.5, "kinderbetreuung"); B.stelle(r, "personal", 7.5, 9.5, "ersthelfer")
    for i, was in enumerate(("pflaster", "sonnencreme", "ladekabel", "regenponcho")): B.stelle(r, "ausgabe", 8.5, 4.5, was)
    _schlange(r, [(8, 5), (9, 5), (9, 4)])
    return r


# ====================== Medizinische Station 2 ======================
def medizin_2():
    """Voll ausgestattete medizinische Station: Anmeldung mit Warteplaetzen, Bereitschaft der zwei Sanitaeter (Spinde, Rollstuhl, Schrank),
    Behandlungsraum (Liege, Fahrtrage, Ueberwachung, Sauerstoff, Defibrillator, Verbandwagen), Ruheraum mit zwei Betten. 75 Bodenfelder."""
    bau = B.Bau("medizin-2"); g = B.Grund(bau)
    g.bild(["··········M·····",
            "········u··O····",
            "·······v·#S·····",
            "·····p··b#·wD···",
            "···kk···b#·E·c··",
            "·····q···#2·t···",
            "···G·T·1····LL··",
            "··r······#R·YY··",
            "··%%hh%·WWW%%···",
            "···a··3···f·····",
            "·····B··Bt······",
            "·····B··B·······",
            "·····m··········",
            "················",
            "················"], wand="Muvp kcOD%hW".replace(" ", ""))
    r = B.raum(g, "Medizinische Station 2", M.portal(), floor="bath", wall="klinik",
        walls={"M": dict(deco=M.wandgeraet("monitor")), "u": dict(deco=G.window("garden", shaft=True)), "O": dict(deco=M.wandgeraet("sauerstoff")), "v": dict(deco=M.wandgeraet("verband")),
               "p": dict(deco=G.picture("plan")), "D": dict(deco=M.wandgeraet("defi")), "k": dict(deco=G.lockers((150, 206, 190)), split=2), "c": dict(deco=G.picture("clock")),
               "%": dict(style="klinik"), "h": dict(deco=G.shelf("towels", (236, 236, 232)), rows=1), "W": dict(deco=M.dschungelbild(), rows=1)},
        legend={"S": dict(item=M.med("schrank")), "b": dict(item=G.bench((150, 206, 190))), "w": dict(item=G.roomitem("sink")), "E": dict(item=M.med("ekg")),
                "q": dict(item=F.kiosk("water")), "t": dict(item=M.med("tropf")), "G": dict(item=M.med("schrank")), "T": dict(item=F.counter("white", (236, 240, 240), ["monitor", "papers"], hgt=13)),
                "L": dict(item=M.med("liege")), "r": dict(item=M.med("rollstuhl")), "R": dict(item=M.med("wagen")), "Y": dict(item=M.med("trage")),
                "a": dict(item=F.armchair((150, 206, 190), guests=0)), "B": dict(item=M.med("bett")), "f": dict(item=M.pflanze("farn")), "m": dict(item=M.pflanze("monstera"))},
        labels={"1": "Anmeldung", "2": "Behandlung", "3": "Ruheraum"})
    r.zone("anmeldung", "Medizinische Station 2 · Anmeldung", "anmeldung", (5, 3, 8, 7), "medizin", "warten")
    r.zone("bereitschaft", "Medizinische Station 2 · Bereitschaft der Sanitäter", "bereitschaft", (2, 5, 4, 7), "medizin", "personal")
    r.zone("behandlung", "Medizinische Station 2 · Behandlungsraum", "behandlung", (10, 2, 13, 7), "medizin")
    r.zone("ruheraum", "Medizinische Station 2 · Ruheraum", "ruheraum", (3, 9, 10, 12), "medizin", "still")
    for x, y in ((4.5, 6.5), (4.5, 7.5)): B.stelle(r, "personal", x, y, "sanitaeter")
    B.stelle(r, "personal", 11.5, 6.5, "behandlung")
    r.spots.pop("tresen"); B.stelle(r, "theke", 6.5, 6.5)            # Anmeldung: Gaeste kommen vom Eingang (Osten), die Sanitaeter sitzen im Westen
    _schlange(r, [(6, 6), (6, 7), (7, 7)])
    return r



# ====================== Expeditionscafé ======================
def expeditionscafe():
    """Forscherlager: Theke unter einer Zeltplane (Fruehstueck ab 7 Uhr, Snacks), dahinter die Kueche mit Warenaufzug, Kuehlzelle, Spuele und
    Muellschleuse, links daneben das Abholfenster. Gastraum mit zwei Tafeln, einem runden Tisch und einer Bank. 67 Bodenfelder (15 x 11 m)."""
    bau = B.Bau("expeditionscafe"); g = B.Grund(bau)
    g.bild(["·········A·····",
            "·······KM·R····",
            "·····WW··:·····",
            "·······hs::····",
            "·kkfau:::::R···",
            "···##TTTTTd#c··",
            "·pb···1····F···",
            "············g··",
            "···ttt····r····",
            "······2········",
            "·····t·········",
            "·····t·········",
            "···············",
            "···············"], wand="AKMRWkfac")
    r = B.raum(g, "Expeditionscafé", M.portal(), floor="deck", wall="zeltwand",
        floors={":": "kitchen"},
        walls={"A": dict(deco=M.warenaufzug(), style="white"), "K": dict(deco=M.kuehlzelle(), style="white"), "M": dict(deco=M.muellschleuse(), style="white"),
               "R": dict(deco=G.shelf("goods", M.HOLZ)), "W": dict(deco=G.window("garden", shaft=False), style="white"), "k": dict(deco=M.karte_wand()), "f": dict(deco=M.fackel(0.8)),
               "a": dict(deco=M.abholfenster()), "c": dict(deco=G.picture("clock"))},
        legend={"h": dict(item=G.kitchen("stove"), floor="kitchen"), "s": dict(item=G.kitchen("steel"), floor="kitchen"), "u": dict(item=M.spuelstrasse(), floor="kitchen"),
                "T": dict(item=F.counter("bamboo", (236, 228, 210), ["coffee", "bread", "register", "coffee", "bottles"], staff=2, role="theke", hgt=13), floor="kitchen"),
                "d": dict(item=M.kulissengang("holz"), walk=True, floor="kitchen"), "b": dict(item=G.bench(M.HOLZ)), "F": dict(item=M.lager("funk")), "g": dict(item=M.lager("globus")),
                "p": dict(item=M.pflanze("banane")), "t": dict(item=F.table("square", M.HOLZ, chairc=(120, 130, 90), guests=0, sets=True)),
                "r": dict(item=F.table("round", M.HOLZ, chairc=(120, 130, 90), guests=0, seats=4, deco="candle"))},
        labels={"1": "Theke", "2": "Forscherlager"})
    M.plane(r, 5, 5, 9, 5, vorn=True)
    for x, y in ((4.5, 8.2), (10.5, 8.0), (5.5, 10.2)): F.lampat(r, x * T, y * T, "lantern")
    r.zone("kueche", "Expeditionscafé · Küche", "kueche", (5, 2, 10, 4), "kueche", "personal")
    r.zone("theke", "Expeditionscafé · Theke", "theke", (3, 5, 11, 6), "ausgabe")
    r.zone("gastraum", "Expeditionscafé · Forscherlager", "gastraum", (1, 7, 12, 11), "sitzen")
    B.stelle(r, "aufzug", 9.5, 2.5, "waren"); B.stelle(r, "kuehlzelle", 7.5, 3.9); B.stelle(r, "muell", 8.5, 3.9, "schleuse"); B.stelle(r, "abholung", 4.5, 6.5)
    _schlange(r, [(7, 6), (7, 7), (8, 7), (8, 8)])
    return r


# ====================== Station Dschungel-Schweber ======================
def schweber_station():
    """Offene Plattform in den Baumkronen. Die Gondeln zu 4 laufen an der Ostkante durch (Tragschiene an der Mittellinie bahn-schweber der JSON,
    Fahrt nach Norden): erst Ausstieg (Sued), dann Einstieg (Nord), je zwei Felder offene Kante mit Schwingtoren und Trittbrett. Im Sueden liegt die
    Linie im Umriss: Dort endet das Deck an der Fahrspur, darunter ist Laub. Wartebereich mit Seilen im Nordwesten, Bedienpult in der Mitte, Umlenkrad im Norden."""
    bau = B.Bau("schweber-station"); g = B.Grund(bau)
    g.bild(["········c·····",
            "·····kkf······",
            "··rrp···U·····",
            "·····b··U·····",
            "···aaaa·······",
            "····1·········",
            "····aaa·······",
            "········Q·····",
            "··············",
            "·········2····",
            "··············",
            "····j·········",
            "····ss·K······",
            "··············",
            "··············"], wand="ckfrp")
    linie = [(x, y) for x, y, z in bau.bahn("bahn-schweber")]
    auf = lambda fy: next(x0 + (x1 - x0) * (fy - y0) / (y1 - y0) for (x0, y0), (x1, y1) in zip(linie, linie[1:]) if min(y0, y1) <= fy <= max(y0, y1))
    EIN, AUS = (5, 7), (8, 10)                       # Zeilen der offenen Kanten (von, bis ausschliesslich)
    g.v(10, 5, "ee"); g.v(11, 7, "geeg"); g.t(12, 10, "L"); g.t(12, 11, "L")
    rand = [(i, j) for j in range(4, g.h) for i in range(g.w) if bau.wand(i, j) and g.g[j][i] == "#" and (i, j) != g.ausgang()[:2]]
    g.aussen("L")
    r = B.raum(g, "Station Dschungel-Schweber", M.portal(), floor="oak", wall="bamboo",
        walls={"c": dict(deco=G.picture("clock")), "k": dict(deco=M.karte_wand(), split=2), "f": dict(deco=M.fackel(0.8)), "r": dict(deco=M.ranken(), split=2), "p": dict(deco=G.picture("plan")),
               "L": dict(deco=M.umgebung())},
        legend={"e": dict(walk=True), "g": dict(floor="oak"), "U": dict(item=umlenkrad()), "b": dict(item=M.pflanze("bambus")), "a": dict(item=M.absperrung()), "Q": dict(item=M2.bedienpult()), "j": dict(item=M.pflanze("monstera")),
                "s": dict(item=G.bench(M.BAMBUS)), "K": dict(item=M.lager("kisten"))},
        labels={"1": "Wartebereich", "2": "Ausstieg"})
    M.offene_seiten(r, rand, dach=False)
    M2.gondelkante(r, [(10.95, 5), (10.95, 7)], [(*EIN, auf(6))])
    M2.gondelkante(r, [(auf(j / 2) - 0.45, j / 2) for j in range(14, 23)], [(*AUS, auf(9))], bis=13)
    M2.schiene(r, linie, "seil", oben=True)
    for fy in (6.0, 9.0): M2.gondel(r, auf(fy), fy)
    M.blaetterdach(r, 10, 0, 13, 3, 0.5, 3); M.blaetterdach(r, 0, 10, 3, 14, 0.45, 5)
    for x, y in ((3.5, 5.6), (6.5, 9.0), (6.5, 3.6)): F.lampat(r, x * T, y * T, "lantern")
    r.zone("wartebereich", "Dschungel-Schweber · Wartebereich", "wartebereich", (2, 4, 7, 7), "warten")
    r.zone("einstieg", "Dschungel-Schweber · Einstieg", "einstieg", (8, 4, 10, 6), "bahn")
    r.zone("ausstieg", "Dschungel-Schweber · Ausstieg", "ausstieg", (8, 8, 11, 11), "bahn")
    r.zone("antrieb", "Dschungel-Schweber · Umlenkrad", "technik", (5, 2, 8, 3), "technik")
    for k in range(4):                               # vier Plaetze je Gondel in zwei Reihen, die vordere (Reihe 1) im Norden
        B.stelle(r, "einstieg", 10.3 - 0.8 * (k % 2), 5.5 + k // 2, k // 2 + 1); B.stelle(r, "ausstieg", 10.9 - 0.8 * (k % 2), 8.5 + k // 2, k // 2 + 1)
    _schlange(r, [(7, 5), (6, 5), (5, 5), (4, 5), (3, 5), (2, 5), (2, 6), (3, 7), (3, 8)])
    for i, (x, y, z) in enumerate(bau.bahn("bahn-schweber")): r.spot("strecke", max(0.1, min(bau.w - 0.1, x)) * T, max(0.1, min(bau.h - 0.1, y)) * T, i, round(z, 1)) if 0 <= x < bau.w and 0 <= y < bau.h else None
    return r


def umlenkrad():
    """Antrieb des Schwebers: grosses liegendes Seilrad im Holzgestell (1 x 2 Felder)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, n = (a + c) / 2, (b + e) / 2
        room.spot("geraet", m, n, "umlenkrad")

        def draw(d, im):
            room.shadow(a + 2, b + 8, c - 2, e - 2)
            d.rectangle([a + 2, b + 2, c - 3, e - 3], fill=M.DHOLZ, outline=M.INK)
            d.ellipse([m - 13, n - 20, m + 13, n + 6], fill=(60, 66, 62), outline=M.INK); d.ellipse([m - 9, n - 16, m + 9, n + 2], fill=(110, 124, 104), outline=M.INK)
            for k in range(6): d.line([(m, n - 7), (m + math.cos(k * math.pi / 3) * 9, n - 7 + math.sin(k * math.pi / 3) * 9)], fill=(60, 66, 62), width=2)
            d.ellipse([m - 3, n - 10, m + 3, n - 4], fill=M.GOLD, outline=M.GOLD2)
            d.rectangle([a + 5, e - 16, c - 6, e - 5], fill=(84, 96, 78), outline=M.INK); d.ellipse([a + 8, e - 14, a + 13, e - 9], fill=(214, 50, 50)); d.ellipse([c - 14, e - 14, c - 9, e - 9], fill=(90, 200, 110))
        room.add(e - 2, draw)
    return item


# ====================== Dschungelcamp ======================
def dschungelcamp():
    """Buffetrestaurant in einer offenen Huette: Grillstation, Spiesse und Currys an der Ausgabe, ganze Fruechte und Fladen auf der Insel, vier
    Tafeln. Kueche im Westen mit Warenaufzug, Kuehlzelle, Spuelkueche, Muellschleuse und der Treppe zum Servicegang; Abholfenster in der Kuechenwand."""
    bau = B.Bau("dschungelcamp"); g = B.Grund(bau)
    offen = [(i, j) for j in range(g.h) for i in range(g.w) if bau.wand(i, j) and (i, j) != g.ausgang()[:2] and (j < 4 or i > 7)]        # alles ausser der Kueche
    g.bild(["··················",
            "··················",
            "··················",
            "·····1·······j····",
            "···MKAR#········k·",
            "···::::d·PGGSSCC··",
            "···::::#··········",
            "···hhs:D·FFB···z··",
            "···:3::#···2······",
            "··::eeI#·t·t·t·b··",
            "··:::::#·t·t·t·b··",
            "··uuu::#·t·t·t····",
            "······n#·t·t·t····",
            "·············p····",
            "··················",
            "··················"], wand="MKAR")
    g.aussen("L")
    r = B.raum(g, "Dschungelcamp", M.portal(), treppe=M.kulissentuer("bambus"), floor="lehm", wall="bamboo",
        floors={":": "kitchen"},
        walls={"M": dict(deco=M.muellschleuse(), style="white", rows=1), "K": dict(deco=M.kuehlzelle(), style="white", rows=1), "A": dict(deco=M.warenaufzug(), style="white", rows=1),
               "R": dict(deco=G.shelf("goods", M.HOLZ), style="white", rows=1), "L": dict(deco=M.umgebung())},
        legend={"j": dict(item=M.pflanze("banane")), "p": dict(item=M.pflanze("monstera")), "k": dict(item=M.lager("kisten")), "z": dict(item=M.feuerschale(True)),
                "d": dict(item=M.kulissengang("bambus"), walk=True, floor="kitchen"), "D": dict(item=M.durchreiche(M.BAMBUS), floor="kitchen"),
                "P": dict(item=M.tellerstapel()), "G": dict(item=F.grill("grill")), "S": dict(item=M.buffet("spiesse")), "C": dict(item=M.buffet("curry")),
                "F": dict(item=M.buffet("fruechte")), "B": dict(item=M.buffet("fladen")),
                "h": dict(item=G.kitchen("stove"), floor="kitchen"), "s": dict(item=G.kitchen("steel"), floor="kitchen"), "e": dict(item=G.kitchen("steel"), floor="kitchen"),
                "I": dict(item=G.kitchen("fridge"), floor="kitchen"), "u": dict(item=M.spuelstrasse(), floor="kitchen"), "n": dict(item=G.roomitem("bin"), floor="kitchen"),
                "t": dict(item=F.table("square", M.HOLZ, chairc=(150, 90, 60), guests=0, sets=True)), "b": dict(item=G.bench(M.BAMBUS))},
        labels={"1": "Eingang", "2": "Buffet", "3": "Küche"})
    M.offene_seiten(r, offen)
    G.hood(r, 3, 7, 5, 7, (176, 182, 190))
    F.beams(r, (6, 10, 14), 8, 16, M.DHOLZ)
    for x, y in ((10.5, 10.4), (12.5, 10.4), (6.0, 1.2), (9.5, 2.2), (12.0, 2.2), (15.5, 3.2)): F.lampat(r, x * T, y * T, "lantern")
    r.zone("eingang", "Dschungelcamp · Eingang", "eingang", (4, 2, 8, 3))
    r.zone("grillstation", "Dschungelcamp · Grillstation", "buffet", (8, 4, 16, 6), "buffet", "grill")
    r.zone("buffet", "Dschungelcamp · Früchte und Fladen", "buffet", (8, 7, 14, 8), "buffet")
    r.zone("gastraum", "Dschungelcamp · Tafeln", "gastraum", (8, 9, 15, 13), "sitzen")
    r.zone("kueche", "Dschungelcamp · Küche", "kueche", (2, 4, 6, 9), "kueche", "personal")
    r.zone("spuelkueche", "Dschungelcamp · Spülküche", "kueche", (2, 10, 6, 12), "kueche", "personal")
    B.stelle(r, "aufzug", 5.5, 5.5, "waren"); B.stelle(r, "kuehlzelle", 4.5, 5.5); B.stelle(r, "muell", 3.5, 5.5, "schleuse"); B.stelle(r, "abholung", 8.5, 7.5)
    for x, y, rolle in ((6.5, 7.5, "abholung"), (5.5, 8.5, "koch"), (4.5, 10.5, "spueler"), (12.5, 4.5, "koch"), (14.5, 4.5, "koch")): B.stelle(r, "personal", x, y, rolle)
    _schlange(r, [(9, 6), (8, 6), (8, 5), (8, 4), (8, 3), (7, 3), (6, 3)])
    return r


# ====================== Station Familienachterbahn ======================
def familien_station():
    """Der klapprige Forscherzug steht zwischen Ruinen am Suedbahnsteig (Einstieg und Ausstieg auf einer Seite, 5 Loren = 20 Plaetze). Das Gleis liegt
    an der Mittellinie bahn-familie der JSON. Die Nordseite ist Kulisse und Technik: Bedienstand, Lager, die Treppe zum Servicegang; hinueber geht
    nur das Personal, ueber Bohlen hinter einem Gatter, das wie ein Stueck Ruine aussieht."""
    bau = B.Bau("familien-station"); g = B.Grund(bau)
    g.bild(["···qq·f·kk···LL·f·rrqq··",
            "··B·I··KK····F··A··OOj··",
            "····j·B···3·······B·····",
            "··m·········QQ·j········",
            "·ugggg··········gggggUu·",
            "···gggZZZZZZZZZZZggg····",
            "······SSSSSSSSSSS·······",
            "··m·1············bb2·I··",
            "························"], wand="qfkLru")
    r = B.raum(g, "Station Familienachterbahn", M.portal(), treppe=M.kulissentuer("holz"), floor="sandstein", wall="sandstein",
        floors={},
        walls={"q": dict(deco=M.ranken(), split=2, rows=1), "f": dict(deco=M.fackel(), rows=1), "k": dict(deco=M.karte_wand(), split=2, rows=1), "L": dict(deco=G.lockers((150, 120, 80)), split=2, rows=1),
               "r": dict(deco=M.hieroglyphen(band=None), split=2, rows=1), "u": dict(deco=M2.tunnelmaul(), rows=1)},
        legend={"B": dict(item=M.saeule("ruine"), floor="moos"), "I": dict(item=M.statue("idol"), floor="moos"), "K": dict(item=M.lager("kisten"), floor="moos"), "F": dict(item=M.lager("funk"), floor="moos"),
                "A": dict(item=M.lager("faesser"), floor="moos"), "O": dict(item=M.statue("kopf"), floor="moos"), "j": dict(item=M.pflanze("farn"), floor="moos"), "m": dict(item=M.pflanze("monstera")),
                "Q": dict(item=M2.bedienpult(), floor="moos"), "g": dict(floor="lehm"), "U": dict(item=M2.uebergang(), walk=True, floor="lehm"),
                "Z": dict(item=M2.forscherzug(5.45), floor="lehm"), "S": dict(item=M2.schranke(), walk=True), "b": dict(item=G.bench(M.HOLZ))},
        labels={"1": "Wartebereich", "2": "Ausstieg", "3": "Nur für Personal"})
    for j in (1, 2, 3):                                    # Nordseite: bemooster Boden der Ruinen
        for i in range(2, 22):
            if r.kind[j][i] == "sandstein": r.kind[j][i] = "moos"
    for i in range(6, 16):
        if r.kind[4][i] == "sandstein": r.kind[4][i] = "moos"
    linie = [(x, y) for x, y, z in bau.bahn("bahn-familie") if 1.5 <= x <= 22.5]
    M2.schiene(r, linie, "holz")
    r.zone("wartebereich", "Familienachterbahn · Wartebereich", "wartebereich", (2, 5, 5, 7), "warten")
    r.zone("einstieg", "Familienachterbahn · Bahnsteig", "einstieg", (6, 6, 16, 7), "bahn")
    r.zone("ausstieg", "Familienachterbahn · Ausstieg", "ausstieg", (17, 5, 21, 7), "bahn")
    r.zone("gleis", "Familienachterbahn · Gleis", "gleis", (2, 4, 21, 5), "bahn")
    r.zone("technik", "Familienachterbahn · Technik und Kulisse", "personal", (2, 1, 21, 3), "personal")
    M.absperrung()(r, 4, 6.35, 2, 1)                        # Seil zwischen den zwei Reihen der Schlange, Wende bei Feld 3
    for i in range(5): B.stelle(r, "ausstieg", 17.5 + i, 6.5, i + 1)       # Lore 5 steht dem Ausgang am naechsten und geht am weitesten durch
    B.stelle(r, "personal", 9.5, 6.5, "abfertigung"); B.stelle(r, "personal", 14.5, 6.5, "einweisung"); B.stelle(r, "personal", 19.5, 3.5, "aufsicht")
    _schlange(r, [(6, 7), (5, 7), (4, 7), (3, 7), (3, 6), (4, 6), (5, 6), (2, 6), (2, 5)])
    for i, (x, y, z) in enumerate(bau.bahn("bahn-familie")):
        if 0 <= x < bau.w and 0 <= y < bau.h: r.spot("strecke", x * T, y * T, i, round(z, 1))
    return r


# ====================== Station Die Rache der Inka ======================
def inka_station():
    """Ueberwuchertes Heiligtum: Reliefs mit Sonnenmasken, Wasserspeier und Rinnen, Trommeln. Der Wartebereich (Suedwesten) fuehrt ueber einen
    Gitterrost: Darunter taucht der Zug durch den Graben. Die Schiene liegt an der Mittellinie bahn-inka der JSON (Zeilen 6 und 7), der Zug haengt in
    der Station im Osten (7 Reihen zu 4 = 28 Plaetze): Einstieg von Norden, Ausstieg nach Sueden am Fotodruck vorbei. Im Block ueber dem Graben
    liegt der Personalraum mit der Treppe zum Servicegang (Feld der JSON), dorthin fuehrt eine Felsplatte, die wie Kulisse aussieht."""
    bau = B.Bau("inka-station"); g = B.Grund(bau)
    g.bild(["··qqwiiiifqqiiiifqqiiiifqqiiiifq·",
            "·································",
            "··j·v·····1·············3····QQ··",
            "····v·aaaaaa·C···C··aaaaaaaa·····",
            "····v····························",
            "··I·v" + "·" * 14 + "S" * 12 + "··",
            "·u" + "gggg" + "==" + "ggggg" + "u" + "###" + "u" + "g" + "Z" * 12 + "g" + "u",
            "·u" + "gggg" + "==" + "ggggg" + "u" + "···" + "u" + "g" + "Z" * 12 + "g" + "u",
            "··I·Y····Y···d··k#" + "pppppppppppppp·",
            "···hhhhhhhh··#nnn#" + "·TT·4·····KK·j·",
            "···z··2·y··j······" + "···C··FFFF·····",
            "··m···············" + "zbbmy·····C·WI·",
            "·································"], wand="qwifun")
    r = B.raum(g, "Station Die Rache der Inka", M.portal(), treppe=M.kulissentuer("fels"), floor="moos", wall="felswand", light=0.92,
        floors={"v": "rinne-v", "h": "rinne-h", "p": "fels"},
        walls={"q": dict(deco=M.ranken(), split=2), "w": dict(deco=M.wasserspeier()), "i": dict(deco=M.relief("inka"), split=4), "f": dict(deco=M.fackel()),
               "n": dict(deco=M.relief("inka"), rows=1), "u": dict(deco=M2.tunnelmaul())},
        legend={"j": dict(item=M.pflanze("banane")), "m": dict(item=M.pflanze("monstera")), "a": dict(item=M.absperrung()), "C": dict(item=M.saeule("inka")), "I": dict(item=M.statue("idol")),
                "Y": dict(item=M.trommel(True)), "y": dict(item=M.trommel()), "z": dict(item=M.feuerschale(True)), "Q": dict(item=M2.bedienpult()), "F": dict(item=M2.fototheke()),
                "T": dict(item=M2.taschenablage()), "K": dict(item=M.statue("kopf")), "b": dict(item=G.bench(M.HOLZ)), "W": dict(item=M.gefaess("gold")),
                "k": dict(item=M.lager("kisten")), "d": dict(item=M.kulissengang("fels"), walk=True), "S": dict(item=M2.schranke(), walk=True),
                "g": dict(floor="graben"), "=": dict(item=M2.steg("gitter"), walk=True, floor="graben"), "Z": dict(item=M2.haengezug(6.8), floor="graben")},
        labels={"1": "Wartegang", "2": "Heiligtum", "3": "Einstieg", "4": "Ausstieg"})
    M2.schiene(r, [(1.0, 6.8), (13.0, 6.8)], "haenge"); M2.schiene(r, [(18.0, 6.8), (33.0, 6.8)], "haenge")
    M.blaetterdach(r, 2, 8, 12, 11, 0.12, 7); M.blaetterdach(r, 2, 2, 5, 5, 0.2, 9)
    r.zone("heiligtum", "Die Rache der Inka · Heiligtum", "wartebereich", (2, 8, 12, 11), "warten", "trommeln")
    r.zone("bruecke", "Die Rache der Inka · Gitterrost über dem Graben", "wartebereich", (6, 6, 7, 7), "warten", "erstkontakt")
    r.zone("wartegang", "Die Rache der Inka · Wartegang", "wartebereich", (2, 2, 17, 5), "warten")
    r.zone("einstieg", "Die Rache der Inka · Einstieg", "einstieg", (18, 2, 31, 5), "bahn")
    r.zone("ausstieg", "Die Rache der Inka · Ausstieg", "ausstieg", (18, 8, 31, 11), "bahn")
    r.zone("fotodruck", "Die Rache der Inka · Fotodruck", "verkauf", (23, 9, 28, 11), "foto")
    r.zone("personal", "Die Rache der Inka · Personalraum", "personal", (14, 7, 16, 8), "personal")
    r.zone("eingang", "Die Rache der Inka · Eingang", "eingang", (13, 10, 17, 11))
    for x, y, rolle in ((22.5, 4.5, "einweisung"), (27.5, 4.5, "abfertigung"), (20.5, 8.5, "aufsicht")): B.stelle(r, "personal", x, y, rolle)
    for i in range(7): B.stelle(r, "ausstieg", 19.5 + i * 12 / 7 + 0.4, 8.3, i + 1)
    B.stelle(r, "verkauf", 25.5, 11.5, "foto")
    _schlange(r, [(18, 4), (17, 4), (16, 3), (15, 2), (14, 2), (12, 2), (10, 2), (8, 2), (6, 2), (5, 3), (5, 4), (6, 4), (7, 5), (7, 6), (6, 7), (6, 8), (7, 9), (9, 10), (11, 9), (12, 10), (14, 10)])
    for i, (x, y, z) in enumerate(bau.bahn("bahn-inka")):
        if 0 <= x < bau.w and 0 <= y < bau.h: r.spot("strecke", x * T, y * T, i, round(z, 1))
    return r


VERBORGEN = {"Regal", "Steinwand", "Scheintür"}       # Tueren, die man nicht sehen soll: Das goldene Schild wird auf nichts verkleinert (gross = Bildgroesse in Pixeln)


def build():
    return {"park-pyramide": PY.pyramide, "park-pyramide-ug": PY.katakomben, "park-inka-station": inka_station, "park-familien-station": familien_station, "park-schweber-station": schweber_station, "park-dschungelcamp": dschungelcamp,
            "park-expeditionscafe": expeditionscafe, "park-info-ds": info_ds, "park-medizin-2": medizin_2}


if __name__ == "__main__":
    import zusatz; zusatz.park()
    mod, schild = sys.modules[__name__], zusatz._tuer
    zusatz._tuer = lambda name, *a: {**schild(name, *a), **({"gross": 0.01} if name in VERBORGEN else {})}
    for kid in (sys.argv[1:] or list(build())): zusatz.raum(mod, kid)
