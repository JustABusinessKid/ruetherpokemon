"""Innenraeume der Hafenstadt des Parks „Imaginelane“ (Stufe 8) als Zusatzkarten des Raumbaukastens.
ALLE GRUNDRISSE SIND ERFUNDEN: Die JSON (tools/park/data/imaginelane-karte.json) nennt je Gebaeude nur Umriss, Hoehe, Tuerfeld und Zweck. Was drin steht,
folgt dem Auftrag (park-quelle/prompt-3d-gesamtpark.md, Kapitel 5) und dem Detailbuch (C4 bis C7, C16, C17, D, E).
Bauen (alle):   python tools/park/innen_hafen_bau.py bau
Bauen (eine):   python tools/ibiza/zusatz.py raum tools/park/innen_hafen.py park-hafenkneipe
1 Feld = 1,28 m. Feld (i, j) = Aussenfeld (x0 + i, y0 + j) des rechteck der JSON; Obergeschosse und die Gondel haben denselben Ursprung.
Stellen fuer spaetere Pakete: tuer, theke, sitz, tisch, schlange, personal [x, y, rolle], verkauf, kasse, regal, geraet, boot [x, y, art, plaetze], einstieg,
ausstieg, abholung, aufzug, kuehlzelle, muellschleuse, spuele, kulissentuer, kuechentuer, klappe, einlass, buehne, aussicht, gecko (Laterne),
leuchtfeuer, sprachrohr, logbuch, schatzsuche, gratis, warten, liege. Die Plaetze der Boote stehen in boot, nicht als sitz."""
import math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from innen_hafen_basis import Umriss, Raum, geo, tuerbild, T
import infurn as F, infurn2 as G
import moebel_hafen as H
from moebel_hafen import HOLZ0, HOLZ1, HOLZ2, HOLZ3, MESSING, ROT, BLAU, WEISS, GRUEN, TEER

PARK, GAENGE = "park", "park-gaenge"
LEUCHTTURM_TUER = [182, 209]          # die JSON nennt fuer den Leuchtturm kein Tuerfeld: erstes Stegfeld am Turmfuss (Raster der JSON: '=')


def _lampen(room, *felder, art="lantern"):
    for x, y in felder:
        if art == "lantern": H.haengelaterne(room, (x + 0.5) * T, (y + 0.5) * T)
        else: F.lampat(room, (x + 0.5) * T, (y + 0.5) * T, art)


def _leute(room, *stellen):
    for x, y, rolle in stellen: room.stelle("personal", x, y, rolle)


def _schlange(room, *felder):
    for x, y in felder: room.stelle("schlange", x + 0.5, y + 0.5)


# ============================================================ Information Hafen ============================================================
def info_ha():
    """Informationspunkt (zwei Mitarbeiter an der Theke, kostenlos Pflaster, Sonnencreme, Ladekabel, Regenponchos), Start der Schatzsuche (Karte an der
    Wand) und Erste-Hilfe-Raum hinter dem Vorhang, durch den auch das Personal hinter die Theke kommt. Der Kinderwarteraum liegt im Obergeschoss (park-info-ha-og1): Im Erdgeschoss sind nur 22 Felder frei."""
    p = Umriss("info-ha"); p.ausgang()
    p.mauer(4, 2, 4, 2).mauer(4, 4, 4, 4).m(4, 3, "v").m(4, 5, "v")
    p.wd(2, 0, "MU").wd(5, 0, "o").wd(5, 1, "O").wd(6, 0, "SS")
    p.m(2, 2, "w").mv(2, 4, "LL").m(5, 4, "TT")
    r = Raum("Information Hafen", str(p), floor="planken", wall="hafenholz", floors={"v": "delft"},
        walls={"M": dict(deco=H.wandstueck("medizin")), "U": dict(deco=H.wandstueck("instrumente")), "S": dict(deco=H.wandstueck("schatzkarte"), split=2),
               "o": dict(deco=tuerbild("holz", (96, 124, 132))), "O": dict(enter="park-info-ha-og1", name="Treppe · Kinderwarteraum")},
        legend={"v": dict(item=H.durchgang("vorhang"), walk=True, floor="delft"), "w": dict(item=G.roomitem("sink"), floor="delft"), "L": dict(item=H.trage(), floor="delft"),
                "T": dict(item=H.theke("hafen", (214, 186, 140), ["pflaster", "papers"], rueck=True))})
    r.kind[3][2] = r.kind[2][3] = r.kind[3][3] = r.kind[4][3] = r.kind[5][3] = "delft"       # Erste-Hilfe-Raum gefliest
    r.zone("info", "Information Hafen · Theke", "information", (5, 3, 7, 5), "park", "hafen", "info")
    r.zone("schatzsuche", "Information Hafen · Start der Schatzsuche", "information", (6, 0, 7, 2), "park", "hafen", "schatzsuche")
    r.zone("erste-hilfe", "Information Hafen · Erste-Hilfe-Raum", "erste-hilfe", (2, 0, 3, 5), "park", "hafen", "medizin")
    _leute(r, (5.5, 5.5, "info"), (6.5, 5.5, "info"), (3.5, 4.5, "sanitaeter"))
    r.stelle("schatzsuche", 6.5, 2.5)
    for x, y, was in ((5.5, 3.5, "pflaster"), (5.5, 2.5, "sonnencreme"), (6.5, 3.5, "ladekabel"), (7.5, 3.5, "regenponcho")): r.stelle("gratis", x, y, was)
    _lampen(r, (6, 3), (3, 3))
    return r


def info_ha_og1():
    """Kinderwarteraum ueber dem Informationspunkt: Spielzeug, Basteltisch, Sitzsack, Snacks. Hier wartet ein verlorenes Kind auf seine Eltern."""
    p = Umriss("info-ha"); p.wd(5, 1, "x")
    p.wd(2, 0, "RR").wd(6, 0, "FF")
    p.m(2, 2, "ss").m(7, 2, "b").m(2, 4, "t").m(2, 5, "e").m(4, 5, "k").m(6, 4, "c").m(6, 5, "n").m(7, 3, "q")
    r = Raum("Kinderwarteraum", str(p), floor="mats", wall="kids", exit_to="park-info-ha", tuer="holz",
        walls={"R": dict(deco=G.shelf("toys", HOLZ1), split=2), "F": dict(deco=H.wandstueck("fenster"), split=2)},
        legend={"s": dict(item=F.sofa((236, 200, 110), (96, 170, 226), "s", guests=0)), "b": dict(item=G.kids("ballpit")), "t": dict(item=G.kids("table")), "e": dict(item=G.kids("easel")),
                "k": dict(item=G.kids("blocks")), "c": dict(item=F.pouf((226, 110, 90), "beanbag")), "n": dict(item=H.theke("weissblau", (246, 240, 226), ["juice", "fruit"])),
                "q": dict(item=F.pouf((96, 190, 150), "beanbag"))})
    r.zone("kinderwarteraum", "Information Hafen · Kinderwarteraum", "kinderwarteraum", (2, 2, 7, 5), "park", "hafen", "kinder")
    _leute(r, (4.5, 4.5, "betreuung"))
    r.stelle("warten", 3.5, 3.5).stelle("warten", 5.5, 4.5)
    _lampen(r, (4, 3), art="cloud")
    return r


# ============================================================ Eiskiosk am Leuchtturm ============================================================
def eiskiosk():
    """Getraenke und Eis. Die Flaschen liegen in einem geschlossenen Edelstahlkorb im Kanalwasser, das durch den Kiosk laeuft, hinter Glas (sichtbar,
    hygienisch getrennt von der Eistheke). Kueche auf zwei Feldern: Spuele, dahinter Kuehlzelle und Warenaufzug in der Wand, Muellschleuse in der Westwand."""
    p = Umriss("eiskiosk"); p.ausgang()
    p.wd(2, 1, "KA").wd(4, 0, "F").wd(1, 4, "M")
    p.m(2, 3, "sE").m(3, 4, "G").m(2, 5, "WW").m(4, 5, "bb")
    r = Raum("Eiskiosk am Leuchtturm", str(p), floor="delft", wall="weissholz",
        walls={"K": dict(deco=H.kuechenwand("kuehlzelle")), "A": dict(deco=tuerbild("aufzug")), "F": dict(deco=H.kuechenwand("abholung")), "M": dict(deco=H.kuechenwand("muell"))},
        legend={"s": dict(item=G.kitchen("sink")), "E": dict(item=H.eistruhe()), "G": dict(item=H.durchgang("klappe", (226, 236, 242)), walk=True, floor="delft"),
                "W": dict(item=H.kanalkuehler(), floor="hafenwasser"), "b": dict(item=G.bench(HOLZ0), floor="delft")})
    r.zone("ausgabe", "Eiskiosk · Ausgabe", "kiosk", (3, 3, 6, 4), "park", "hafen", "eis", "getraenke")
    r.zone("kueche", "Eiskiosk · Küche", "kueche", (2, 1, 2, 4), "park", "hafen", "nur-personal")
    r.zone("kanalkuehlung", "Eiskiosk · Kühlung im Kanalwasser", "kiosk", (2, 5, 3, 5), "park", "hafen", "kanalwasser")
    r.zone("abholfenster", "Eiskiosk · Abholfenster", "abholung", (4, 0, 4, 2), "park", "hafen", "vorbestellung")
    r.zone("sitzplatz", "Eiskiosk · Bank", "kiosk", (4, 5, 5, 5), "park", "hafen")
    _leute(r, (2.5, 4.5, "eis"))
    r.stelle("abholung", 4.5, 2.5).stelle("aufzug", 2.6, 3.9, "warenaufzug").stelle("kuehlzelle", 2.4, 3.9).stelle("muellschleuse", 2.3, 4.5).stelle("spuele", 2.5, 3.9)
    r.stelle("verkauf", 4.5, 3.5).stelle("verkauf", 4.5, 4.5)
    _lampen(r, (5, 3), art="globe"); H.kaikante(r)
    return r


# ============================================================ Station Sturmbucht ============================================================
def rafting():
    """Bootshaus der Sturmbucht: Rundboot fuer sechs am Steg, Tor zum Kanal in der Westwand, Bedienpult, Messlatte 120 cm, zwei Trockner am Ausgang."""
    p = Umriss("rafting-station"); p.ausgang()
    p.wd(2, 0, "RH").wd(1, 7, "n").wd(5, 2, "i").wd(6, 4, "l")
    p.m(4, 1, "~").mv(4, 2, "~~").m(2, 2, "BB").m(2, 3, "BB").m(2, 4, "===").m(5, 4, "o")
    p.m(4, 8, "TT").m(1, 9, "m").m(2, 9, "bb")
    r = Raum("Station Sturmbucht", str(p), floor="planken", wall="bootshaus", floors={"~": "hafenwasser", "=": "steg"},
        walls={"R": dict(deco=H.wandstueck("ring")), "H": dict(deco=H.wandstueck("haken")), "n": dict(deco=H.wandstueck("netz")), "i": dict(deco=H.wandstueck("instrumente")),
               "l": dict(deco=H.wandstueck("laterne"))},
        legend={"B": dict(item=H.rundboot(), floor="hafenwasser"), "o": dict(item=H.theke("teer", (120, 124, 132), ["monitor"], rueck=True)), "T": dict(item=H.trockner()),
                "m": dict(item=H.messlatte(120)), "b": dict(item=G.bench(HOLZ0))})
    H.bootstor(r, [(1, 2), (1, 3)]); H.kaikante(r)
    r.zone("einstieg", "Station Sturmbucht · Einstieg", "station", (2, 1, 5, 5), "park", "hafen", "bahn-sturmbucht", "einstieg")
    r.zone("wartebereich", "Station Sturmbucht · Wartebereich", "wartebereich", (1, 6, 4, 9), "park", "hafen", "bahn-sturmbucht")
    r.zone("trockner", "Station Sturmbucht · Trockner am Ausgang", "station", (4, 8, 6, 8), "park", "hafen", "trockner")
    _leute(r, (5.5, 5.5, "bedienung"), (3.5, 5.4, "einweisung"))
    _schlange(r, (4, 5), (4, 6), (4, 7), (3, 7), (3, 6), (2, 6), (2, 7), (2, 8), (3, 8))
    r.stelle("einstieg", 3.5, 4.5, "sturmbucht").stelle("ausstieg", 2.5, 4.5, "sturmbucht")
    _lampen(r, (3, 6), (5, 7))
    return r


# ============================================================ Kontorhaus · Anleger Hafenrundfahrt ============================================================
def kontorhaus():
    """Kontor der Reederei (Schalter mit Messinggitter, Stehpult, Tresor, Kontorbuecher, Fahrplan), Wartebank, Anleger unter Dach: Steg am Wasserbecken,
    ein Boot mit 16 Plaetzen (vier Baenke zu vier), Tor zum Hafenbecken in der Suedspitze."""
    p = Umriss("kontorhaus"); p.ausgang()
    p.wd(5, 0, "RRR").wd(8, 1, "KK").wd(10, 2, "I").wd(11, 3, "FF").wd(13, 4, "l").wd(4, 2, "B").wd(3, 3, "w").wd(2, 5, "w").wd(1, 6, "g")
    p.m(5, 3, "Ccc").m(8, 3, "us").m(10, 5, "kk").m(13, 6, "o").m(3, 5, "y").m(4, 4, "y")
    p.m(2, 7, "bbb").m(10, 7, "bb").m(7, 8, "rrrrr").m(6, 8, "a")
    p.m(7, 9, "=====").m(7, 10, "OOOO~").m(7, 11, "OOOO").m(8, 12, "~~").m(9, 13, "~")
    p.m(8, 6, "1").m(4, 8, "2").m(4, 9, "3")
    r = Raum("Kontorhaus · Anleger Hafenrundfahrt", str(p), start=(5, 9), floor="planken", wall="kontor", floors={"~": "hafenwasser", "=": "steg"},
        walls={"R": dict(deco=H.wandstueck("regal")), "K": dict(deco=H.wandstueck("seekarte")), "I": dict(deco=H.wandstueck("instrumente")), "F": dict(deco=H.wandstueck("fahrplan")),
               "l": dict(deco=H.wandstueck("laterne")), "B": dict(deco=H.wandstueck("schiffsbild")), "w": dict(deco=H.wandstueck("fenster")), "g": dict(deco=H.wandstueck("ring"))},
        legend={"c": dict(item=H.theke("kontorgruen", (206, 172, 120), ["buch", "glocke"], personal=2, rolle="kasse", gitter=True)), "C": dict(item=H.durchgang("klappe", (206, 172, 120)), walk=True), "u": dict(item=H.pult("steh")), "s": dict(item=H.pult("tresor")),
                "k": dict(item=H.pult("kartentisch")), "o": dict(item=H.staender("globus")), "y": dict(item=H.kisten("koffer")), "b": dict(item=G.bench(HOLZ1)),
                "r": dict(item=H.gelaender("seil")), "a": dict(item=H.pult("steh")), "O": dict(item=H.boot(16, "w", (44, 84, 96), "hafenrundfahrt"), floor="hafenwasser")},
        labels={"1": "Kontor", "2": "Wartebereich", "3": "Anleger"})
    H.bootstor(r, [(9, 14)]); H.kaikante(r)
    r.zone("kontor", "Kontorhaus · Kontor der Reederei", "kontor", (3, 0, 13, 6), "park", "hafen", "tickets")
    r.zone("wartebereich", "Kontorhaus · Wartebereich", "wartebereich", (1, 7, 12, 8), "park", "hafen", "bahn-hafenrundfahrt")
    r.zone("anleger", "Kontorhaus · Anleger Hafenrundfahrt", "anleger", (5, 9, 11, 14), "park", "hafen", "bahn-hafenrundfahrt", "einstieg")
    _leute(r, (6.5, 7.75, "abfertigung"), (11.5, 9.5, "bootsfuehrer"))
    _schlange(r, (6, 7), (7, 7), (8, 7), (9, 7), (5, 8), (4, 8), (3, 8), (2, 8), (1, 8))
    r.stelle("einstieg", 8.5, 9.5, "hafenrundfahrt").stelle("ausstieg", 10.5, 9.5, "hafenrundfahrt")
    _lampen(r, (6, 5), (9, 6), (4, 7), (9, 9), art="lantern")
    return r


# ============================================================ Die Schiffskammer ============================================================
def schiffskammer():
    """Nautischer Shop: Rumpfspanten als Regale an der Nordwand (Modellschiffe, Muetzen, Seekarten), grosses Modellschiff als Schaustueck, Kartentisch,
    Muetzenstaender, Globus, Fernrohr, Kasse mitten im Raum."""
    p = Umriss("schiffskammer"); p.ausgang()
    p.wd(2, 0, "ww·w").wd(6, 1, "KKsBB")
    p.m(2, 2, "RRRR").m(6, 3, "SSSSS")
    p.m(2, 5, "m").m(4, 5, "MM").m(8, 5, "tt").m(10, 6, "g").m(6, 7, "kk").m(5, 9, "c").m(10, 8, "v").m(4, 9, "f").m(7, 9, "v").m(9, 9, "m")
    p.m(6, 4, "1")
    r = Raum("Die Schiffskammer", str(p), floor="planken", wall="hafenholz",
        walls={"w": dict(deco=H.wandstueck("fenster")), "K": dict(deco=H.wandstueck("seekarte"), split=2), "s": dict(deco=H.wandstueck("steuerrad")), "B": dict(deco=H.wandstueck("schiffsbild"), split=2)},
        legend={"R": dict(item=H.spantenregal(["schiffchen", "schiffchen", "kompass"])), "S": dict(item=H.spantenregal(["muetzen", "rollen", "muetzen", "rollen"])),
                "m": dict(item=H.staender("muetzen")), "M": dict(item=H.modellschiff(True, True)), "t": dict(item=H.pult("kartentisch")), "g": dict(item=H.staender("globus")),
                "k": dict(item=H.theke("schiff", (214, 186, 140), ["register", "tueten"], personal=1, rolle="kasse")), "c": dict(item=H.staender("karten")),
                "v": dict(item=H.modellschiff(True)), "f": dict(item=H.staender("fernrohr"))},
        labels={"1": "Die Schiffskammer"})
    r.zone("regale", "Die Schiffskammer · Spantenregale", "shop", (2, 0, 10, 4), "park", "hafen", "modellschiffe", "muetzen", "seekarten")
    r.zone("kasse", "Die Schiffskammer · Kasse", "shop", (5, 6, 8, 8), "park", "hafen", "kasse")
    r.zone("schaustuecke", "Die Schiffskammer · Schaustücke", "shop", (2, 5, 10, 9), "park", "hafen", "modellschiffe")
    _leute(r, (4.5, 4.5, "beratung"), (9.5, 4.5, "beratung"))
    for x in (2.5, 3.5, 4.5, 5.5): r.stelle("verkauf", x, 3.5, "modellschiffe")
    for x, was in ((6.5, "muetzen"), (7.5, "seekarten"), (8.5, "muetzen"), (9.5, "seekarten")): r.stelle("verkauf", x, 4.5, was)
    r.stelle("abholung", 7.5, 8.5, "einkauf-ins-hotel")
    _lampen(r, (3, 4), (7, 5), (4, 7), (8, 8), art="lantern")
    return r


# ============================================================ Hafenkneipe ============================================================
def hafenkneipe():
    """Rustikale Kneipe: Theke mit Zapfhaehnen und Hockern (Barbereich), Faesser in der Wand, Kamin, Fasstische und Tafeln, Shanty-Ecke mit Klavier.
    Kueche hinter der Theke: Herd, Spuelkueche, Kuehlzelle, Warenaufzug, Muellschleuse; Abholfenster neben der Theke."""
    p = Umriss("hafenkneipe"); p.ausgang()
    p.wd(5, 2, "M").wd(6, 0, "AK").wd(8, 1, "pp").wd(10, 2, "ff").wd(12, 3, "aa").wd(4, 4, "k").wd(3, 6, "n").wd(2, 8, "s")
    p.m(6, 3, "h").m(8, 3, "uu").m(6, 5, "tttttt").m(5, 5, "d")
    p.m(4, 8, "LL").m(7, 8, "LL").m(4, 11, "LL").m(7, 11, "LL").m(12, 7, "F").m(3, 9, "F").m(6, 13, "F").m(10, 11, "F")
    p.m(8, 14, "PP").m(3, 8, "z").m(4, 6, "z").m(2, 10, "z").m(13, 6, "z")
    p.m(9, 7, "1").m(8, 4, "2")
    r = Raum("Hafenkneipe", str(p), seite="e", floor="planken", wall="teerholz", light=0.9,
        walls={"M": dict(deco=H.kuechenwand("muell")), "A": dict(deco=tuerbild("aufzug")), "K": dict(deco=H.kuechenwand("kuehlzelle")), "p": dict(deco=H.kuechenwand("spuele"), split=2),
               "f": dict(deco=H.wandstueck("fasswand"), split=2), "a": dict(deco=H.kuechenwand("abholung"), split=2), "k": dict(deco=H.wandstueck("kamin")),
               "n": dict(deco=H.wandstueck("netz")), "s": dict(deco=H.wandstueck("steuerrad"))},
        legend={"h": dict(item=G.kitchen("stove"), floor="kitchen"), "u": dict(item=G.kitchen("sink"), floor="kitchen"),
                "t": dict(item=H.theke("teer", (176, 128, 84), ["taps", "kruege", "taps", "glasses", "kruege", "taps"], hocker="s", personal=2, rolle="wirt")),
                "d": dict(item=H.durchgang("schwing"), walk=True, floor="kitchen"),
                "L": dict(item=F.table("square", HOLZ0, chairc=HOLZ2, guests=0, sets=False, deco="candle")), "F": dict(item=H.fasstisch(3)),
                "P": dict(item=G.stand("piano")), "z": dict(item=H.fass("steh"))},
        labels={"1": "Hafenkneipe", "2": "Küche"})
    for y, x0, x1 in ((2, 6, 7), (3, 6, 9), (4, 5, 11)):
        for x in range(x0, x1 + 1): r.kind[y][x] = "kitchen"
    G.hood(r, 6, 3, 6, 3, (96, 66, 46))
    r.zone("bar", "Hafenkneipe · Theke", "bar", (6, 5, 11, 6), "park", "hafen", "bier-vom-fass")
    r.zone("gastraum", "Hafenkneipe · Gastraum", "kneipe", (2, 6, 13, 14), "park", "hafen", "seemannskost")
    r.zone("kueche", "Hafenkneipe · Küche", "kueche", (5, 0, 11, 4), "park", "hafen", "nur-personal")
    r.zone("spuelkueche", "Hafenkneipe · Spülküche", "kueche", (8, 1, 9, 3), "park", "hafen", "nur-personal")
    r.zone("abholfenster", "Hafenkneipe · Abholfenster", "abholung", (12, 3, 13, 5), "park", "hafen", "vorbestellung")
    r.zone("shanty", "Hafenkneipe · Shanty-Ecke", "buehne", (6, 13, 9, 14), "park", "hafen", "musik")
    _leute(r, (6.5, 4.4, "koch"), (9.5, 4.4, "spueler"), (9.5, 9.5, "kellner"), (5.5, 6.5, "kellner"))
    r.stelle("abholung", 12.5, 5.5).stelle("aufzug", 6.5, 2.5, "warenaufzug").stelle("kuehlzelle", 7.5, 2.5).stelle("muellschleuse", 5.5, 4.5).stelle("spuele", 8.5, 4.4)
    r.stelle("buehne", 8.5, 13.5, "shanty")
    _lampen(r, (5, 9), (8, 9), (5, 12), (8, 12), (11, 6), (8, 6), art="lantern")
    return r


# ============================================================ Markthalle am Kai ============================================================
def markthalle():
    """Offene Markthalle: fuenf kleine Staende fuer maritimes Street-Food (Fischbroetchen, Raeucherfisch, Fischsuppe und Krabben, Backfisch, Getraenke vom Fass),
    Stehtische aus Faessern, Abholtheke. Hinter der Kulissentuer die gemeinsame Kueche: Spuelkueche, Kuehlzelle, Warenaufzug, Muellschleuse und die Treppe
    mit Lastenaufzug zum Servicegang (Feld der JSON „Markthalle“)."""
    p = Umriss("markthalle"); p.ausgang()
    tx, ty, tname = p.geo["treppen"][0]
    p.mauer(3, 9, 11, 9)
    p.m(5, 2, "aaa").m(8, 3, "bbb").m(11, 4, "ccc").m(7, 6, "dd").m(11, 7, "ee")
    p.m(4, 8, "F").m(6, 8, "F").m(3, 8, "t").m(8, 8, "AA").m(5, 4, "F").m(10, 6, "F")
    p.wd(3, 9, "M").wd(4, 9, "K").wd(5, 9, "pp").wd(7, 9, "L").wd(tx, ty, "T").wd(9, 9, "D")
    p.g[9][11] = "."; p.m(11, 9, "q")
    p.m(5, 10, "uu").m(3, 11, "B").m(8, 11, "ss").m(10, 11, "h").m(9, 12, "w").m(8, 12, "y")
    p.m(6, 5, "1").m(7, 11, "2")
    r = Raum("Markthalle am Kai", str(p), start=(4, 6), floor="kopfstein", wall="markt", floors={},
        walls={"M": dict(deco=H.kuechenwand("muell")), "p": dict(deco=H.kuechenwand("spuele"), split=2), "K": dict(deco=H.kuechenwand("kuehlzelle")), "L": dict(deco=tuerbild("aufzug")),
               "T": dict(enter=GAENGE, name=tname, deco=tuerbild("treppe")), "D": dict(deco=H.kuechenwand("durchreiche"))},
        legend={"a": dict(item=H.marktstand(["broetchen", "broetchen", "garnelen"], (ROT, WEISS), rolle="stand-fischbroetchen")),
                "b": dict(item=H.marktstand(["raeucher", "fisch", "raeucher"], (BLAU, WEISS), rolle="stand-raeucherfisch")),
                "c": dict(item=H.marktstand(["kessel", "garnelen", "kessel"], (GRUEN, WEISS), rolle="stand-fischsuppe")),
                "d": dict(item=H.marktstand(["fisch", "broetchen"], ((226, 170, 60), WEISS), rolle="stand-backfisch")),
                "e": dict(item=H.marktstand(["kruege", "juice"], (TEER, (214, 196, 150)), rolle="stand-getraenke")),
                "F": dict(item=H.fasstisch(3)), "t": dict(item=H.tauwerk("rolle")), "A": dict(item=H.theke("markt", (214, 186, 140), ["tueten", "glocke"])),
                "q": dict(item=H.durchgang("kulisse"), walk=True, floor="kitchen"),
                "u": dict(item=G.kitchen("sink"), floor="kitchen"), "B": dict(item=H.rollwagen("muell"), floor="kitchen"), "s": dict(item=G.kitchen("steel"), floor="kitchen"),
                "h": dict(item=G.kitchen("stove"), floor="kitchen"), "w": dict(item=H.rollwagen("ware"), floor="kitchen"), "y": dict(item=G.roomitem("crates"), floor="kitchen")},
        labels={"1": "Markthalle am Kai", "2": "Küche"})
    for y, x0, x1 in ((10, 3, 11), (11, 3, 10), (12, 6, 9)):
        for x in range(x0, x1 + 1): r.kind[y][x] = "kitchen"
    r.zone("staende", "Markthalle am Kai · Stände", "markt", (4, 2, 13, 7), "park", "hafen", "street-food")
    r.zone("stehtische", "Markthalle am Kai · Stehtische", "markt", (3, 8, 7, 8), "park", "hafen")
    r.zone("abholung", "Markthalle am Kai · Abholtheke", "abholung", (8, 7, 9, 8), "park", "hafen", "vorbestellung")
    r.zone("kueche", "Markthalle am Kai · Küche", "kueche", (3, 9, 11, 12), "park", "hafen", "nur-personal", "servicegang")
    r.zone("spuelkueche", "Markthalle am Kai · Spülküche", "kueche", (5, 9, 6, 11), "park", "hafen", "nur-personal")
    _leute(r, (9.5, 10.5, "abholung"), (10.5, 10.5, "koch"), (5.5, 11.5, "spueler"))
    r.stelle("abholung", 9.5, 7.5).stelle("aufzug", 7.5, 10.5, "warenaufzug").stelle("kuehlzelle", 4.5, 10.5).stelle("muellschleuse", 3.5, 10.5).stelle("spuele", 6.5, 11.5)
    for x, y, was in ((6.5, 3.5, "fischbroetchen"), (9.5, 4.5, "raeucherfisch"), (12.5, 5.5, "fischsuppe"), (7.5, 7.5, "backfisch"), (11.5, 8.5, "getraenke")): r.stelle("verkauf", x, y, was)
    _schlange(r, (5, 3), (8, 4), (11, 5), (8, 7))
    _lampen(r, (6, 5), (9, 7), (5, 7), art="lantern")
    return r


# ============================================================ Kapitaenskajuete ============================================================
def kapitaenskajuete():
    """Gehobenes Seafood: Austernbar mit Hockern (Austern, Hummer, Garnelen auf Eis), Hummerbecken, gedeckte Tische mit Kerzen, Eckbank.
    Kueche hinter der Bar: Herd, Spuelkueche, Kuehlzelle, Warenaufzug, Muellschleuse; Abholtheke am Westende der Bar.
    Hinter der Kordel der eigene Messingaufzug zum Dachrestaurant (park-kapitaenskajuete-og1, nur auf Einladung)."""
    p = Umriss("kapitaenskajuete"); p.ausgang()
    p.wd(1, 2, "bb").wd(3, 2, "l").wd(3, 3, "L").wd(4, 1, "pKMD").wd(8, 0, "f·A")
    p.m(4, 3, "u").m(8, 2, "hh").m(4, 4, "a").m(5, 4, "oooo").m(9, 4, "d").m(1, 4, "HH").m(3, 5, "e")
    p.m(3, 7, "t").m(6, 7, "t").m(4, 9, "t").m(6, 10, "z").m(3, 11, "EEE").m(9, 7, "y").m(2, 5, "j")
    p.m(7, 8, "1")
    r = Raum("Kapitänskajüte", str(p), floor="kajuete", wall="kajuetwand", light=0.92,
        walls={"b": dict(deco=H.wandstueck("bullauge")), "l": dict(deco=tuerbild("privat")), "L": dict(enter="park-kapitaenskajuete-og1", name="Aufzug · Dachrestaurant"),
               "p": dict(deco=H.kuechenwand("spuele")), "K": dict(deco=H.kuechenwand("kuehlzelle")), "M": dict(deco=H.kuechenwand("muell")), "D": dict(deco=H.kuechenwand("durchreiche")),
               "f": dict(deco=H.wandstueck("fenster")), "A": dict(deco=tuerbild("aufzug"))},
        legend={"u": dict(item=G.kitchen("sink"), floor="kitchen"), "h": dict(item=G.kitchen("stove"), floor="kitchen"),
                "a": dict(item=H.theke("schiff", (236, 228, 210), ["tueten"])),
                "o": dict(item=H.theke("schiff", (236, 228, 210), ["austern", "hummer", "garnelen", "austern"], hocker="s", hockerf=(120, 40, 44), personal=2, rolle="austernbar", glas=True)),
                "d": dict(item=H.durchgang("schwing"), walk=True, floor="kitchen"), "H": dict(item=H.hummerbecken()), "e": dict(item=H.durchgang("kordel"), walk=True),
                "t": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=(120, 40, 44), guests=0, seats=4, deco="candle")),
                "z": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=(120, 40, 44), guests=0, seats=-2, deco="candle")),
                "y": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=(120, 40, 44), guests=0, seats=2, deco="candle")),
                "E": dict(item=G.bench((120, 40, 44))), "j": dict(item=H.staender("globus"))},
        labels={"1": "Kapitänskajüte"})
    for y, x0, x1 in ((2, 8, 10), (3, 4, 10)):
        for x in range(x0, x1 + 1): r.kind[y][x] = "kitchen"
    G.hood(r, 8, 2, 9, 2, (150, 110, 60))
    r.zone("gastraum", "Kapitänskajüte · Gastraum", "restaurant", (2, 5, 9, 11), "park", "hafen", "seafood", "abends")
    r.zone("austernbar", "Kapitänskajüte · Austernbar", "bar", (5, 4, 8, 5), "park", "hafen", "austern", "hummer")
    r.zone("hummerbecken", "Kapitänskajüte · Hummerbecken", "restaurant", (1, 2, 2, 4), "park", "hafen", "hummer")
    r.zone("kueche", "Kapitänskajüte · Küche", "kueche", (4, 0, 10, 3), "park", "hafen", "nur-personal")
    r.zone("spuelkueche", "Kapitänskajüte · Spülküche", "kueche", (4, 1, 4, 3), "park", "hafen", "nur-personal")
    r.zone("abholfenster", "Kapitänskajüte · Abholtheke", "abholung", (4, 4, 4, 5), "park", "hafen", "vorbestellung")
    r.zone("aufzug", "Kapitänskajüte · Aufzug zum Dachrestaurant", "aufzug", (3, 2, 3, 5), "park", "hafen", "nur-auf-einladung")
    _leute(r, (9.5, 3.5, "koch"), (5.5, 3.5, "spueler"), (5.5, 8.5, "kellner"), (3.5, 6.2, "empfang"))
    r.stelle("abholung", 4.5, 5.5).stelle("aufzug", 10.5, 2.9, "warenaufzug").stelle("kuehlzelle", 5.5, 3.4).stelle("muellschleuse", 6.5, 3.4).stelle("spuele", 4.7, 3.5)
    _lampen(r, (4, 6), (7, 6), (5, 9), (8, 9), art="chandelier")
    return r


def kapitaenskajuete_og1():
    """Dachrestaurant unter Sternen, nur auf Einladung: Deck unter freiem Himmel, Reling rundum, Tische fuer zwei mit Kerzen, Sektbar, Fernrohr, Laternen.
    Hinauf nur mit dem eigenen Messingaufzug (Aufzugshaus in der Nordwestecke), das Essen kommt mit dem Speisenaufzug daneben."""
    p = Umriss("kapitaenskajuete"); p.wd(3, 3, "x")
    p.wd(1, 2, "bb").wd(1, 3, "hh").wd(3, 2, "h").wd(1, 1, "hhh").wd(4, 1, "lFFl").wd(8, 0, "nnl")
    p.m(1, 4, "S").m(5, 3, "BBB").m(9, 2, "f").m(3, 7, "t").m(5, 6, "t").m(8, 6, "t").m(4, 9, "t").m(7, 9, "t").m(3, 11, "kk").m(10, 2, "q").m(9, 10, "q").m(2, 6, "g").m(9, 8, "g")
    p.m(6, 8, "1")
    r = Raum("Dachrestaurant unter Sternen", str(p), floor="deck", wall="reling", exit_to="park-kapitaenskajuete", tuer="privat",
        walls={"h": dict(style="kajuetwand"), "b": dict(style="kajuetwand", deco=H.wandstueck("bullauge"), rows=2), "l": dict(deco=H.wandstueck("laterne")), "F": dict(deco=H.wandstueck("flaggen")),
               "n": dict(deco=H.wandstueck("netz"))},
        legend={"S": dict(item=H.theke("schiff", (236, 228, 210), ["plates"])), "B": dict(item=H.theke("schiff", (236, 228, 210), ["glasses", "ice", "bottles"], personal=1, rolle="sommelier")),
                "f": dict(item=H.staender("fernrohr")), "t": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=(40, 60, 90), guests=0, seats=-2, deco="candle")),
                "k": dict(item=G.bench((40, 60, 90))), "q": dict(item=F.plant("ficus", (60, 70, 90))), "g": dict(item=H.laterne(True))},
        labels={"1": "Dachrestaurant unter Sternen"})
    H.dachrand(r)
    H.kompassrose(r, 6.5 * T, 8.0 * T, 46)
    H.lichterkette(r, 2.2, 4.6, 9.8, 5.6); H.lichterkette(r, 2.2, 8.6, 9.8, 5.8); H.lichterkette(r, 3.2, 10.8, 9.8, 9.6, 10)
    r.zone("dachrestaurant", "Kapitänskajüte · Dachrestaurant unter Sternen", "restaurant", (1, 4, 9, 11), "park", "hafen", "nur-auf-einladung", "sterne", "aussicht")
    r.zone("sektbar", "Kapitänskajüte · Sektbar auf dem Dach", "bar", (5, 2, 10, 4), "park", "hafen", "nur-auf-einladung")
    r.zone("aufzug", "Kapitänskajüte · Aufzugshaus", "aufzug", (1, 1, 3, 5), "park", "hafen", "nur-auf-einladung")
    _leute(r, (4.5, 5.5, "kellner"), (2.5, 4.5, "empfang"))
    r.stelle("aufzug", 1.5, 5.4, "speisenaufzug").stelle("aussicht", 9.5, 4.5, "hafenbecken").stelle("aussicht", 3.5, 10.5, "leuchtturm").stelle("aussicht", 9.5, 9.5, "kanal")
    return r


# ============================================================ Leuchtturm der Winde ============================================================
LT_MITTE = (7.0 * T, 6.6 * T)         # Mitte des Turms in Pixeln (Umriss der JSON, auf ganze Felder gerastert)


def leuchtturm():
    """Turmfuss: runde Halle, in der Mitte der Schacht mit der Tuer zur Gondel und dem Sprachrohr, Warteschlange einmal um den Schacht, Bedienpult,
    Messlatte 100 cm. Hinter der Kordel die Wendeltreppe zum Lampenraum. Seekarten, Wetterinstrumente, Oelzeug und Seekisten von Kapitaen Sturmwind."""
    p = Umriss("leuchtturm")
    p.ausgang(feld=(LEUCHTTURM_TUER[0] - p.geo["x0"], LEUCHTTURM_TUER[1] - p.geo["y0"]), seite="s")
    p.mauer(5, 5, 8, 7)
    p.wd(5, 6, "R").wd(6, 6, "i").wd(7, 6, "g").wd(8, 6, "b").wd(7, 7, "G")
    p.wd(3, 0, "ffkKKkf").wd(10, 0, "w").wd(10, 1, "V").wd(2, 2, "h").wd(11, 2, "n")
    p.m(5, 4, "rrrr").mv(4, 5, "rrr").mv(9, 5, "rrr").mv(6, 8, "rr").m(8, 9, "r")
    p.m(5, 9, "o").m(4, 11, "m").m(10, 2, "e").m(3, 2, "u").m(2, 4, "z").m(2, 6, "s").m(2, 9, "t").m(11, 4, "z").m(11, 6, "l").m(11, 8, "y").m(9, 11, "j")
    p.m(4, 9, "1").m(8, 8, "2")
    r = Raum("Leuchtturm der Winde", str(p), floor="kopfstein", wall="turmputz",
        walls={"b": dict(deco=H.wandstueck("bullauge")), "i": dict(deco=H.wandstueck("instrumente")), "R": dict(deco=H.wandstueck("rohr")), "g": dict(deco=tuerbild("gondel")),
               "G": dict(enter="park-leuchtturm-gondel", name="Gondel · Einstieg"), "f": dict(deco=H.wandstueck("fenster")), "K": dict(deco=H.wandstueck("seekarte")),
               "k": dict(deco=H.wandstueck("laterne")), "w": dict(deco=tuerbild("wendel")), "V": dict(enter="park-leuchtturm-og1", name="Wendeltreppe · Lampenraum"),
               "h": dict(deco=H.wandstueck("haken")), "n": dict(deco=H.wandstueck("netz"))},
        legend={"r": dict(item=H.gelaender("seil")), "o": dict(item=H.theke("teer", (120, 124, 132), ["monitor"], rueck=True)), "m": dict(item=H.messlatte(100)),
                "e": dict(item=H.durchgang("kordel"), walk=True), "s": dict(item=H.kisten("koffer")), "y": dict(item=H.tauwerk("anker")), "t": dict(item=H.tauwerk("rolle")),
                "j": dict(item=H.tauwerk("bojen")), "l": dict(item=H.laterne(True)), "z": dict(item=H.fass("steh")), "u": dict(item=H.pult("steh"))},
        labels={"1": "Leuchtturm der Winde", "2": "Einstieg"})
    H.kompassrose(r, 7 * T, 3 * T, 30)
    r.zone("wartebereich", "Leuchtturm der Winde · Wartebereich", "wartebereich", (2, 1, 11, 11), "park", "hafen", "bahn-leuchtturm")
    r.zone("einstieg", "Leuchtturm der Winde · Einstieg in die Gondel", "station", (5, 5, 9, 9), "park", "hafen", "bahn-leuchtturm", "einstieg")
    r.zone("treppe", "Leuchtturm der Winde · Wendeltreppe zum Lampenraum", "treppe", (9, 0, 10, 2), "park", "hafen", "nur-personal")
    _leute(r, (5.5, 10.4, "bedienung"), (8.5, 10.5, "einlass"))
    _schlange(r, (5, 10), (4, 10), (3, 9), (3, 8), (3, 7), (3, 6), (3, 5), (3, 4), (4, 3), (5, 3), (6, 3), (7, 3), (8, 3), (9, 3), (10, 4), (10, 5), (10, 6), (10, 7), (10, 8), (9, 8), (8, 8))
    r.stelle("einstieg", 7.5, 8.5, "leuchtturm").stelle("sprachrohr", 5.5, 8.5)
    _lampen(r, (4, 4), (9, 3), (7, 10), (3, 7), (10, 7), art="lantern")
    return r


def leuchtturm_gondel():
    """Die drehende Gondel: runder Raum um den Turmschaft, 40 Sitze im Kreis mit Blick nach aussen, Fenster rundum, am Schaft das Sprachrohr von
    Kapitaen Sturmwind und der Hoehenmesser. Die Tuer fuehrt zurueck in den Turmfuss."""
    p = Umriss("leuchtturm"); p.wd(7, 12, "x")
    p.mauer(6, 5, 7, 7)
    p.wd(6, 6, "R").wd(7, 6, "i")
    p.wd(3, 0, "fffFFfff").wd(2, 2, "f").wd(11, 2, "f")
    cx, cy = LT_MITTE
    for (x, y) in sorted(p.boden):
        d = math.hypot((x + 0.5) * T - cx, (y + 0.5) * T - cy)
        if d > 4.25 * T and not (6 <= x <= 7 and y >= 10): p.g[y][x] = "s"
    r = Raum("Gondel des Leuchtturms", str(p), floor="kajuete", wall="turmputz", exit_to="park-leuchtturm", tuer="gondel", floors={"s": "kajuete"},
        walls={"R": dict(deco=H.wandstueck("rohr")), "i": dict(deco=H.wandstueck("instrumente")), "f": dict(deco=H.wandstueck("fenster")), "F": dict(deco=H.wandstueck("fenster"))},
        legend={"s": dict(item=None)})
    H.sitzring(r, cx, cy, 4.75 * T, 40, luecken=((74, 106),))
    H.glaswand(r, p.ring)
    H.kompassrose(r, cx, cy + 3.0 * T, 24)
    r.zone("gondel", "Leuchtturm der Winde · Gondel", "gondel", (1, 0, 12, 12), "park", "hafen", "bahn-leuchtturm", "aussicht", "plaetze-40")
    r.zone("sprachrohr", "Leuchtturm der Winde · Sprachrohr von Kapitän Sturmwind", "gondel", (6, 5, 7, 8), "park", "hafen", "kapitaen-sturmwind")
    r.stelle("sprachrohr", 6.5, 8.5).stelle("geraet", 7.5, 8.5, "hoehenmesser")
    for x, y, wohin in ((7.0, 3.4, "dschungel"), (9.8, 6.5, "polarlichterwelt"), (7.0, 9.6, "reich-der-maschinen"), (4.2, 6.5, "hafenstadt")): r.stelle("aussicht", x, y, wohin)
    _leute(r, (8.5, 8.5, "gondelfuehrer"))
    _lampen(r, (4, 5), (9, 5))
    return r


def leuchtturm_og1():
    """Lampenraum an der Spitze: das Leuchtfeuer (Linse in Messingfassung) in der Mitte, Glas rundum, Kapitaen Sturmwinds Stehpult mit dem Logbuch,
    Kartentisch, Fernrohr, Signalflaggen, Seekiste. Herauf fuehrt nur die Wendeltreppe aus dem Turmfuss."""
    p = Umriss("leuchtturm"); p.wd(10, 1, "x")
    p.wd(3, 0, "fffLLff").wd(2, 2, "i").wd(11, 2, "f")
    p.m(6, 6, "QQ").m(6, 7, "QQ").m(3, 2, "u").m(2, 6, "t").m(3, 10, "s").m(11, 8, "y").m(9, 10, "o").m(4, 2, "kk").m(8, 2, "c").m(2, 9, "l").m(11, 5, "z")
    p.m(6, 9, "1")
    r = Raum("Lampenraum des Leuchtturms", str(p), floor="riffel", wall="turmputz", exit_to="park-leuchtturm", tuer="wendel",
        walls={"f": dict(deco=H.wandstueck("fenster")), "L": dict(deco=H.wandstueck("flaggen")), "i": dict(deco=H.wandstueck("instrumente"))},
        legend={"Q": dict(item=H.leuchte()), "u": dict(item=H.pult("steh")), "t": dict(item=H.staender("fernrohr")), "s": dict(item=H.kisten("koffer")), "y": dict(item=H.tauwerk("rolle")),
                "o": dict(item=H.staender("globus")), "k": dict(item=H.pult("kartentisch")), "c": dict(item=H.staender("karten")), "l": dict(item=H.laterne(True)), "z": dict(item=H.fass("steh"))},
        labels={"1": "Lampenraum"})
    H.kompassrose(r, 7 * T, 7 * T, 78)
    H.glaswand(r, p.ring)
    r.zone("leuchtfeuer", "Leuchtturm der Winde · Leuchtfeuer", "lampenraum", (5, 5, 8, 8), "park", "hafen", "leuchtfeuer", "nur-personal")
    r.zone("ausguck", "Leuchtturm der Winde · Ausguck", "lampenraum", (1, 0, 12, 12), "park", "hafen", "aussicht", "kapitaen-sturmwind", "nur-personal")
    _leute(r, (3.5, 3.5, "kapitaen-sturmwind"))
    for x, y, wohin in ((7.0, 2.5, "dschungel"), (10.6, 6.5, "polarlichterwelt"), (7.0, 10.6, "reich-der-maschinen"), (2.6, 7.5, "hafenstadt")): r.stelle("aussicht", x, y, wohin)
    r.stelle("logbuch", 3.5, 3.5)
    return r


# ============================================================ Verzeichnis ============================================================
def build():
    import innen_hafen_grotte as GR
    return {"park-info-ha": info_ha, "park-info-ha-og1": info_ha_og1, "park-eiskiosk": eiskiosk, "park-rafting-station": rafting, "park-kontorhaus": kontorhaus,
            "park-schiffskammer": schiffskammer, "park-hafenkneipe": hafenkneipe, "park-markthalle": markthalle,
            "park-kapitaenskajuete": kapitaenskajuete, "park-kapitaenskajuete-og1": kapitaenskajuete_og1,
            "park-leuchtturm": leuchtturm, "park-leuchtturm-gondel": leuchtturm_gondel, "park-leuchtturm-og1": leuchtturm_og1,
            "park-schmugglergrotte": GR.schmugglergrotte}


def _tuer(kennung, feld=None):
    return dict(karte=PARK, at=list(feld or geo(kennung)["tuer_aussen"]))


M = 1.28
WELT = {
    "park-info-ha": dict(name="Information Hafen", massstab=M, tuer=_tuer("info-ha")),
    "park-info-ha-og1": dict(name="Information Hafen", massstab=M, tuer=_tuer("info-ha")),
    "park-eiskiosk": dict(name="Eiskiosk am Leuchtturm", massstab=M, tuer=_tuer("eiskiosk")),
    "park-rafting-station": dict(name="Station Sturmbucht", massstab=M, tuer=_tuer("rafting-station")),
    "park-kontorhaus": dict(name="Kontorhaus", massstab=M, tuer=_tuer("kontorhaus")),
    "park-schiffskammer": dict(name="Die Schiffskammer", massstab=M, tuer=_tuer("schiffskammer")),
    "park-hafenkneipe": dict(name="Hafenkneipe", massstab=M, tuer=_tuer("hafenkneipe")),
    "park-markthalle": dict(name="Markthalle am Kai", massstab=M, tuer=_tuer("markthalle")),
    "park-kapitaenskajuete": dict(name="Kapitänskajüte", massstab=M, tuer=_tuer("kapitaenskajuete")),
    "park-kapitaenskajuete-og1": dict(name="Kapitänskajüte", massstab=M, frei=True, tuer=_tuer("kapitaenskajuete")),
    "park-leuchtturm": dict(name="Leuchtturm der Winde", massstab=M, tuer=_tuer("leuchtturm", LEUCHTTURM_TUER)),
    "park-leuchtturm-gondel": dict(name="Leuchtturm der Winde", massstab=M, tuer=_tuer("leuchtturm", LEUCHTTURM_TUER)),
    "park-leuchtturm-og1": dict(name="Leuchtturm der Winde", massstab=M, tuer=_tuer("leuchtturm", LEUCHTTURM_TUER)),
    "park-schmugglergrotte": dict(name="Die Schmugglergrotte", massstab=M, tuer=_tuer("schmugglergrotte")),
}
ART = {
    "park-info-ha": ("information", ["park", "hafen", "info", "erste-hilfe", "schatzsuche"]),
    "park-info-ha-og1": ("kinderwarteraum", ["park", "hafen", "kinder"]),
    "park-eiskiosk": ("kiosk", ["park", "hafen", "gastro", "eis"]),
    "park-rafting-station": ("station", ["park", "hafen", "bahn-sturmbucht"]),
    "park-kontorhaus": ("station", ["park", "hafen", "bahn-hafenrundfahrt", "kontor"]),
    "park-schiffskammer": ("shop", ["park", "hafen", "nautik"]),
    "park-hafenkneipe": ("kneipe", ["park", "hafen", "gastro", "bar"]),
    "park-markthalle": ("markt", ["park", "hafen", "gastro", "street-food"]),
    "park-kapitaenskajuete": ("restaurant", ["park", "hafen", "gastro", "seafood"]),
    "park-kapitaenskajuete-og1": ("restaurant", ["park", "hafen", "gastro", "nur-auf-einladung", "dach"]),
    "park-leuchtturm": ("station", ["park", "hafen", "bahn-leuchtturm", "turmfuss"]),
    "park-leuchtturm-gondel": ("gondel", ["park", "hafen", "bahn-leuchtturm"]),
    "park-leuchtturm-og1": ("lampenraum", ["park", "hafen", "leuchtfeuer", "nur-personal"]),
    "park-schmugglergrotte": ("attraktion", ["park", "hafen", "bahn-schmugglergrotte", "dark-ride"]),
}
