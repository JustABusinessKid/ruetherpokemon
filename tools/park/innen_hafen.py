"""Innenraeume der Hafenstadt des Parks „Imaginelane“ (Stufe 8) als Zusatzkarten des Raumbaukastens.
ALLE GRUNDRISSE SIND ERFUNDEN: Die JSON (tools/park/data/imaginelane-karte.json) nennt je Gebaeude nur Umriss, Hoehe, Tuerfeld und Zweck. Was drin steht,
folgt dem Auftrag (park-quelle/prompt-3d-gesamtpark.md, Kapitel 5) und dem Detailbuch (C4 bis C7, C16, C17, D, E).
Bauen (alle):   python tools/park/innen_hafen_bau.py bau
Bauen (eine):   python tools/ibiza/zusatz.py park raum tools/park/innen_hafen.py park-hafenkneipe
1 Feld = 1,28 m. Feld (i, j) = Aussenfeld (x0 + i, y0 + j) des rechteck der JSON; Obergeschosse und die Gondel haben denselben Ursprung.
Stellen fuer spaetere Pakete: tuer, theke, sitz, tisch, schlange [x, y, Platz(, wofuer)] (Platz 1 = vorn am Einstieg), personal [x, y, rolle], verkauf, kasse, regal, geraet, boot [x, y, art, plaetze], einstieg,
ausstieg, bootstor [x, y, wohin], abholung, aufzug [x, y, art], kuehlzelle, muellschleuse, spuele, kulissentuer, kuechentuer, klappe, einlass, buehne, aussicht, gecko (Laterne),
leuchtfeuer, sprachrohr, logbuch, schatzsuche, gratis, warten, liege. Die Plaetze der Boote stehen in boot, nicht als sitz."""
import math, pathlib, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from innen_hafen_basis import Umriss, Raum, geo, tuerbild, T
import infurn as F, infurn2 as G
import moebel_hafen as H, moebel_hafen_ausblick as A
from moebel_hafen import HOLZ0, HOLZ1, HOLZ2, HOLZ3, MESSING, ROT, BLAU, WEISS, GRUEN, TEER

PARK, GAENGE = "park", "park-gaenge"
LEUCHTTURM_TUER = [182, 209]          # die JSON nennt fuer den Leuchtturm kein Tuerfeld: erstes Stegfeld am Turmfuss (Raster der JSON: '=')


def _lampen(room, *felder, art="lantern"):
    for x, y in felder:
        if art == "lantern": H.haengelaterne(room, (x + 0.5) * T, (y + 0.5) * T)
        else: F.lampat(room, (x + 0.5) * T, (y + 0.5) * T, art)


def _leute(room, *stellen):
    for x, y, rolle in stellen: room.stelle("personal", x, y, rolle)


def schlange(room, *felder, wofuer=()):
    """Warteschlange: Stelle [x, y, Platz(, wofuer)]. Platz 1 steht vorn am Einstieg, aufeinanderfolgende Plaetze grenzen aneinander."""
    for i, (x, y) in enumerate(felder): room.stelle("schlange", x + 0.5, y + 0.5, i + 1, *wofuer)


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
    """Kinderwarteraum ueber dem Informationspunkt als Spielhafen: gemalte Wellen, Ruderboote als Regal, Kletterschiff, Bootsbank, Wal auf dem Teppich,
    Basteltisch, Staffelei, Snacks. Hier wartet ein verlorenes Kind auf seine Eltern."""
    p = Umriss("info-ha"); p.wd(5, 1, "x")
    p.wd(2, 0, "RR").wd(4, 0, "W").wd(6, 0, "F").wd(7, 0, "L")
    p.m(2, 2, "ss").mv(7, 2, "bb").m(2, 4, "t").m(2, 5, "e").m(4, 5, "k").m(6, 4, "c").m(6, 5, "n")
    r = Raum("Kinderwarteraum", str(p), floor="kinderdeck", wall="spielhafen", exit_to="park-info-ha", tuer="holz",
        walls={"R": dict(deco=H.spielhafen_wand("boote"), split=2), "W": dict(deco=H.spielhafen_wand("wellen")), "L": dict(deco=H.spielhafen_wand("leuchtturm")), "F": dict(deco=H.wandstueck("fenster"))},
        legend={"s": dict(item=H.bootsbank()), "b": dict(item=H.spielschiff()), "t": dict(item=G.kids("table")), "e": dict(item=G.kids("easel")),
                "k": dict(item=G.kids("blocks")), "c": dict(item=F.pouf((226, 110, 90), "beanbag")), "n": dict(item=H.theke("weissblau", (246, 240, 226), ["juice", "fruit"]))})
    H.walteppich(r, 4.6 * T, 3.75 * T); H.wimpelkette(r, 2.1, 2.15, 7.9, 2.0)
    r.zone("kinderwarteraum", "Information Hafen · Kinderwarteraum", "kinderwarteraum", (2, 2, 7, 5), "park", "hafen", "kinder")
    _leute(r, (4.5, 4.5, "betreuung"))
    r.stelle("warten", 3.5, 3.5).stelle("warten", 5.5, 4.5)
    r.lamp(4.5 * T, 3.5 * T, 120, 0.8)
    return r


# ============================================================ Eiskiosk am Leuchtturm ============================================================
def eiskiosk():
    """Getraenke und Eis. Kueche im Westen (Kuehlzelle, Warenaufzug, Spuelnische, Muellschleuse), davor die Theke: Abholfenster, Eistruhe, Klappe. Die Flaschen
    liegen im Gastraum in geschlossenen Edelstahlkoerben im Kanalwasser hinter Glas: sichtbar und von Eis und Kueche getrennt."""
    p = Umriss("eiskiosk"); p.ausgang()
    p.wd(2, 1, "K").wd(3, 1, "l").wd(4, 0, "f").wd(6, 2, "R").wd(1, 4, "A").wd(1, 5, "M").wd(2, 6, "S")
    p.m(3, 3, "B").m(3, 4, "E").m(3, 5, "G").m(5, 4, "WW").m(5, 5, "b")
    r = Raum("Eiskiosk am Leuchtturm", str(p), floor="delft", wall="weissholz",
        walls={"K": dict(deco=H.kuechenwand("kuehlzelle")), "A": dict(deco=tuerbild("aufzug")), "M": dict(deco=H.kuechenwand("muell")), "S": dict(deco=H.kuechenwand("spuelnische")),
               "l": dict(deco=H.wandstueck("eistafel")), "f": dict(deco=H.wandstueck("fenster")), "R": dict(deco=H.wandstueck("ring"))},
        legend={"B": dict(item=H.ausgabefenster(), floor="delft"), "E": dict(item=H.eistruhe()), "G": dict(item=H.durchgang("klappe", (226, 236, 242)), walk=True, floor="delft"),
                "W": dict(item=H.kanalkuehler(), floor="hafenwasser"), "b": dict(item=G.bench(HOLZ0), floor="delft")})
    r.zone("ausgabe", "Eiskiosk · Ausgabe", "kiosk", (3, 2, 5, 5), "park", "hafen", "eis", "getraenke")
    r.zone("kueche", "Eiskiosk · Küche", "kueche", (2, 1, 2, 5), "park", "hafen", "nur-personal")
    r.zone("kanalkuehlung", "Eiskiosk · Kühlung im Kanalwasser", "kiosk", (5, 4, 6, 4), "park", "hafen", "kanalwasser")
    r.zone("abholfenster", "Eiskiosk · Abholfenster", "abholung", (3, 2, 4, 3), "park", "hafen", "vorbestellung")
    r.zone("sitzplatz", "Eiskiosk · Bank", "kiosk", (4, 5, 5, 5), "park", "hafen")
    _leute(r, (2.5, 4.3, "eis"))
    r.stelle("abholung", 4.5, 3.5).stelle("kuehlzelle", 2.5, 3.5).stelle("aufzug", 2.3, 4.6, "warenaufzug").stelle("muellschleuse", 2.25, 5.4).stelle("spuele", 2.6, 5.7)
    r.stelle("verkauf", 4.5, 4.5, "eis").stelle("verkauf", 5.5, 3.5, "getraenke")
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
    schlange(r, (4, 5), (4, 6), (4, 7), (3, 7), (3, 6), (2, 6), (2, 7), (2, 8), (3, 8))
    r.stelle("einstieg", 3.5, 4.5, "sturmbucht").stelle("ausstieg", 2.5, 4.5, "sturmbucht")
    _lampen(r, (3, 6), (5, 7))
    return r


# ============================================================ Kontorhaus · Anleger Hafenrundfahrt ============================================================
def kontorhaus():
    """Kontor der Reederei (Schalter mit Messinggitter, Stehpult, Tresor, Kontorbuecher, Fahrplan), Wartebaenke und der Anleger unter Dach: Bootsgasse mit einem
    Boot fuer 16 (vier Baenke zu vier), rechts steigt man ein, links aus. Die Gasse ist so breit wie das Boot und geht durch die offene Suedwand unter dem Kai
    hindurch zum Hafenbecken: In der JSON liegen zwischen Haus und Wasser Felder der Promenade."""
    p = Umriss("kontorhaus"); p.ausgang()
    p.wd(5, 0, "RRR").wd(8, 1, "KK").wd(10, 2, "I").wd(11, 3, "FF").wd(13, 4, "l").wd(4, 2, "B").wd(3, 3, "w").wd(2, 5, "w").wd(1, 6, "g")
    p.m(5, 3, "Ccc").m(8, 3, "us").m(10, 5, "kk").m(13, 6, "o").m(3, 5, "y").m(4, 4, "y")
    p.m(2, 7, "bbb").m(3, 9, "bb").m(8, 7, "rrrr").m(11, 9, "a").m(10, 11, "t")
    for y in range(8, 12): p.m(8, y, "OO").m(7, y, "=")
    p.mv(10, 8, "===").m(8, 12, "~~").m(9, 13, "~")
    p.m(7, 5, "1").m(5, 8, "2").m(11, 10, "3")
    r = Raum("Kontorhaus · Anleger Hafenrundfahrt", str(p), start=(5, 9), floor="planken", wall="kontor", floors={"~": "hafenwasser", "=": "steg"},
        walls={"R": dict(deco=H.wandstueck("regal")), "K": dict(deco=H.wandstueck("seekarte")), "I": dict(deco=H.wandstueck("instrumente")), "F": dict(deco=H.wandstueck("fahrplan")),
               "l": dict(deco=H.wandstueck("laterne")), "B": dict(deco=H.wandstueck("schiffsbild")), "w": dict(deco=H.wandstueck("fenster")), "g": dict(deco=H.wandstueck("ring"))},
        legend={"c": dict(item=H.theke("kontorgruen", (206, 172, 120), ["buch", "glocke"], personal=2, rolle="kasse", gitter=True)), "C": dict(item=H.durchgang("klappe", (206, 172, 120)), walk=True), "u": dict(item=H.pult("steh")), "s": dict(item=H.pult("tresor")),
                "k": dict(item=H.pult("kartentisch")), "o": dict(item=H.staender("globus")), "y": dict(item=H.kisten("koffer")), "b": dict(item=G.bench(HOLZ1)), "t": dict(item=H.tauwerk("rolle"), floor="steg"),
                "r": dict(item=H.gelaender("seil")), "a": dict(item=H.pult("steh")), "O": dict(item=H.boot(16, "s", (44, 84, 96), "hafenrundfahrt", rand=6), floor="hafenwasser")},
        labels={"1": "Kontor", "2": "Wartebereich", "3": "Anleger"})
    kai = {(x, y) for y in range(12, 16) for x in range(4, 15) if r.kind[y][x] == "void"} | {(9, 14)}
    A.umgebung(r, "kontorhaus", zellen=kai, nur=kai, verlauf=(9, 13.5, 3.6)); H.kaidurchfahrt(r, 8, 9, 13); H.kaikante(r)
    r.zone("kontor", "Kontorhaus · Kontor der Reederei", "kontor", (3, 0, 13, 5), "park", "hafen", "tickets")
    r.zone("wartebereich", "Kontorhaus · Wartebereich", "wartebereich", (1, 6, 12, 9), "park", "hafen", "bahn-hafenrundfahrt")
    r.zone("anleger", "Kontorhaus · Anleger Hafenrundfahrt", "anleger", (7, 8, 11, 13), "park", "hafen", "bahn-hafenrundfahrt", "einstieg")
    _leute(r, (11.5, 10.5, "abfertigung"), (7.5, 11.5, "bootsfuehrer"))
    schlange(r, (10, 8), (11, 8), (12, 8), (12, 7), (12, 6), (11, 6), (10, 6), (9, 6), (8, 6), (7, 6))
    r.stelle("einstieg", 10.5, 9.5, "hafenrundfahrt").stelle("ausstieg", 7.5, 9.5, "hafenrundfahrt").stelle("bootstor", 8.5, 12.5, "hafenbecken")
    _lampen(r, (6, 5), (9, 5), (4, 7), (12, 7), art="lantern")
    return r


# ============================================================ Die Schiffskammer ============================================================
def schiffskammer():
    """Nautischer Shop: zwei Rumpfspanten als Regale, wandhoch an der Nordwand (Modellschiffe; Muetzen und Seekarten), daneben frei die grosse Seekarte ueber dem
    Kartentisch, Modellschiffe im Glaskasten, Muetzenstaender, Steuerrad, Globus, Fernrohr, Kasse mitten im Raum."""
    p = Umriss("schiffskammer"); p.ausgang()
    p.wd(2, 0, "w").wd(9, 1, "KK")
    p.m(3, 2, "RRR").m(6, 3, "SSS").m(9, 3, "tt").m(2, 2, "y")
    p.m(2, 5, "m").m(4, 5, "MM").m(8, 5, "s").m(10, 6, "g").m(6, 7, "kk").m(5, 9, "c").m(10, 8, "v").m(4, 9, "f").m(7, 9, "v").m(9, 9, "m")
    p.m(7, 5, "1")
    r = Raum("Die Schiffskammer", str(p), floor="planken", wall="hafenholz",
        walls={"w": dict(deco=H.wandstueck("fenster")), "K": dict(deco=H.wandstueck("seekarte"), split=2)},
        legend={"R": dict(item=H.spantenregal(["schiffchen", "schiffchen", "kompass"])), "S": dict(item=H.spantenregal(["muetzen", "rollen"])), "y": dict(item=H.kisten("koffer")),
                "m": dict(item=H.staender("muetzen")), "M": dict(item=H.modellschiff(True, True)), "t": dict(item=H.pult("kartentisch")), "g": dict(item=H.staender("globus")), "s": dict(item=H.staender("steuerrad")),
                "k": dict(item=H.theke("schiff", (214, 186, 140), ["register", "tueten"], personal=1, rolle="kasse")), "c": dict(item=H.staender("karten")),
                "v": dict(item=H.modellschiff(True)), "f": dict(item=H.staender("fernrohr"))},
        labels={"1": "Die Schiffskammer"})
    r.zone("regale", "Die Schiffskammer · Spantenregale", "shop", (2, 0, 10, 4), "park", "hafen", "modellschiffe", "muetzen", "seekarten")
    r.zone("kasse", "Die Schiffskammer · Kasse", "shop", (5, 6, 8, 8), "park", "hafen", "kasse")
    r.zone("schaustuecke", "Die Schiffskammer · Schaustücke", "shop", (2, 5, 10, 9), "park", "hafen", "modellschiffe")
    _leute(r, (4.5, 4.5, "beratung"), (10.5, 4.5, "beratung"))
    for x in (3.5, 4.5, 5.5): r.stelle("verkauf", x, 3.5, "modellschiffe")
    for x, was in ((6.5, "muetzen"), (7.5, "seekarten"), (8.5, "muetzen"), (9.5, "seekarten")): r.stelle("verkauf", x, 4.5, was)
    r.stelle("abholung", 7.5, 8.5, "einkauf-ins-hotel")
    _lampen(r, (3, 4), (7, 6), (4, 7), (8, 8), art="lantern")
    return r


# ============================================================ Hafenkneipe ============================================================
def hafenkneipe():
    """Rustikale Kneipe: Theke mit Zapfhaehnen und Hockern (Barbereich), Faesser in der Wand, Kamin, Fasstische und Tafeln, Shanty-Ecke: Klavier, dahinter der Spieler mit Blick in den Raum.
    Kueche hinter der Theke: Herd, Spuelkueche, Kuehlzelle, Warenaufzug, Muellschleuse; Abholfenster neben der Theke."""
    p = Umriss("hafenkneipe"); p.ausgang()
    p.wd(5, 2, "M").wd(6, 0, "AK").wd(8, 1, "pp").wd(10, 2, "ff").wd(12, 3, "aa").wd(4, 4, "k").wd(3, 6, "n").wd(2, 8, "s")
    p.m(6, 3, "h").m(8, 3, "uu").m(6, 5, "tttttt").m(5, 5, "d")
    p.m(5, 8, "LL").m(8, 8, "LL").m(4, 11, "LL").m(7, 11, "LL").m(12, 7, "F").m(3, 9, "F").m(6, 13, "F").m(10, 11, "F")
    p.m(9, 13, "P").m(2, 11, "z").m(4, 6, "z").m(2, 10, "z").m(13, 6, "z")
    p.m(9, 7, "1").m(8, 4, "2")
    r = Raum("Hafenkneipe", str(p), seite="e", floor="planken", wall="teerholz", light=0.9,
        walls={"M": dict(deco=H.kuechenwand("muell")), "A": dict(deco=tuerbild("aufzug")), "K": dict(deco=H.kuechenwand("kuehlzelle")), "p": dict(deco=H.kuechenwand("spuele"), split=2),
               "f": dict(deco=H.wandstueck("fasswand"), split=2), "a": dict(deco=H.kuechenwand("abholung"), split=2), "k": dict(deco=H.wandstueck("kamin")),
               "n": dict(deco=H.wandstueck("netz")), "s": dict(deco=H.wandstueck("steuerrad"))},
        legend={"h": dict(item=G.kitchen("stove"), floor="kitchen"), "u": dict(item=G.kitchen("sink"), floor="kitchen"),
                "t": dict(item=H.theke("teer", (176, 128, 84), ["taps", "kruege", "taps", "glasses", "kruege", "taps"], hocker="s", personal=2, rolle="wirt")),
                "d": dict(item=H.durchgang("schwing"), walk=True, floor="kitchen"),
                "L": dict(item=F.table("square", HOLZ0, chairc=HOLZ2, guests=0, sets=False, deco="candle")), "F": dict(item=H.fasstisch(3)),
                "P": dict(item=H.klavier()), "z": dict(item=H.fass("steh"))},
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
    r.stelle("buehne", 8.5, 14.4, "shanty")
    _lampen(r, (6, 9), (9, 9), (5, 12), (8, 12), (11, 6), (8, 6), art="lantern")
    return r


# ============================================================ Markthalle am Kai ============================================================
def markthalle():
    """Offene Markthalle: Bogenstellungen statt Mauern zum Kai und nach Osten, offenes Tor, Bogenfenster ueber den Staenden, Glasdach auf Eisenbindern. Fuenf kleine Staende
    fuer maritimes Street-Food (Fischbroetchen, Raeucherfisch, Fischsuppe und Krabben, Backfisch, Getraenke vom Fass), Stehtische aus Faessern, Abholtheke. Hinter der Kulissentuer die gemeinsame Kueche: Spuelkueche, Kuehlzelle, Warenaufzug, Muellschleuse und die Treppe
    mit Lastenaufzug zum Servicegang (Feld der JSON „Markthalle“)."""
    p = Umriss("markthalle"); p.ausgang()
    tx, ty, tname = p.geo["treppen"][0]
    p.mauer(3, 9, 11, 9)
    p.m(5, 2, "aaa").m(8, 3, "bbb").m(11, 4, "ccc").m(7, 6, "dd").m(11, 7, "ee")
    p.m(3, 8, "G").m(6, 8, "N").m(8, 8, "AA").m(5, 4, "F").m(10, 5, "N")
    p.wd(5, 0, "VVV").wd(8, 1, "XXX").wd(11, 2, "VVV").wd(4, 4, "O")
    p.wd(3, 9, "M").wd(4, 9, "K").wd(5, 9, "pp").wd(7, 9, "L").wd(tx, ty, "T").wd(9, 9, "D")
    p.g[9][11] = "."; p.m(11, 9, "q")
    p.m(5, 10, "uu").m(3, 11, "B").m(8, 11, "ss").m(10, 11, "h").m(9, 12, "w").m(8, 12, "y")
    p.m(6, 5, "1").m(7, 11, "2")
    r = Raum("Markthalle am Kai", str(p), start=(4, 6), floor="kopfstein", wall="markt", floors={},
        walls={"V": dict(deco=H.bogentor("dach")), "X": dict(deco=H.bogentor("dach")), "O": dict(deco=H.bogentor("hafen")),
               "M": dict(deco=H.kuechenwand("muell")), "p": dict(deco=H.kuechenwand("spuele"), split=2), "K": dict(deco=H.kuechenwand("kuehlzelle")), "L": dict(deco=tuerbild("aufzug")),
               "T": dict(enter=GAENGE, name=tname, deco=tuerbild("treppe")), "D": dict(deco=H.kuechenwand("durchreiche"))},
        legend={"a": dict(item=H.marktstand(["broetchen", "broetchen", "garnelen"], (ROT, WEISS), rolle="stand-fischbroetchen")),
                "b": dict(item=H.marktstand(["raeucher", "fisch", "raeucher"], (BLAU, WEISS), rolle="stand-raeucherfisch")),
                "c": dict(item=H.marktstand(["kessel", "garnelen", "kessel"], (GRUEN, WEISS), rolle="stand-fischsuppe")),
                "d": dict(item=H.marktstand(["fisch", "broetchen"], ((226, 170, 60), WEISS), rolle="stand-backfisch")),
                "e": dict(item=H.marktstand(["kruege", "juice"], (TEER, (214, 196, 150)), rolle="stand-getraenke")),
                "F": dict(item=H.fasstisch(3)), "N": dict(item=H.fasstisch(3, seiten="wen")), "G": dict(item=H.fasstisch(1, seiten="e")), "A": dict(item=H.theke("markt", (214, 186, 140), ["tueten", "glocke"])),
                "q": dict(item=H.durchgang("kulisse"), walk=True, floor="kitchen"),
                "u": dict(item=G.kitchen("sink"), floor="kitchen"), "B": dict(item=H.rollwagen("muell"), floor="kitchen"), "s": dict(item=G.kitchen("steel"), floor="kitchen"),
                "h": dict(item=G.kitchen("stove"), floor="kitchen"), "w": dict(item=H.rollwagen("ware"), floor="kitchen"), "y": dict(item=G.roomitem("crates"), floor="kitchen")},
        labels={"1": "Markthalle am Kai", "2": "Küche"})
    for y, x0, x1 in ((10, 3, 11), (11, 3, 10), (12, 6, 9)):
        for x in range(x0, x1 + 1): r.kind[y][x] = "kitchen"
    offen = [(4, 2), (4, 3), (3, 5), (3, 7), (2, 8), (14, 4), (13, 5), (13, 6), (13, 7), (12, 8)]
    A.umgebung(r, "markthalle", zellen=offen + [p.aus]); H.bogenfront(r, offen, tor=p.aus); H.glasdach(r, 4, 3, 13, 8, binder=((5.0, 5, 13), (7.7, 4, 13)))
    r.zone("staende", "Markthalle am Kai · Stände", "markt", (4, 2, 13, 7), "park", "hafen", "street-food")
    r.zone("stehtische", "Markthalle am Kai · Stehtische", "markt", (3, 8, 7, 8), "park", "hafen")
    r.zone("abholung", "Markthalle am Kai · Abholtheke", "abholung", (8, 7, 9, 8), "park", "hafen", "vorbestellung")
    r.zone("kueche", "Markthalle am Kai · Küche", "kueche", (3, 9, 11, 12), "park", "hafen", "nur-personal", "servicegang")
    r.zone("spuelkueche", "Markthalle am Kai · Spülküche", "kueche", (5, 9, 6, 11), "park", "hafen", "nur-personal")
    _leute(r, (9.5, 10.5, "abholung"), (10.5, 10.5, "koch"), (5.5, 11.5, "spueler"))
    r.stelle("abholung", 9.5, 7.5).stelle("aufzug", 7.5, 10.5, "warenaufzug").stelle("kuehlzelle", 4.5, 10.5).stelle("muellschleuse", 3.5, 10.5).stelle("spuele", 6.5, 11.5)
    for x, y, was in ((6.5, 3.5, "fischbroetchen"), (9.5, 4.5, "raeucherfisch"), (12.5, 5.5, "fischsuppe"), (7.5, 7.5, "backfisch"), (11.5, 8.5, "getraenke")): r.stelle("verkauf", x, y, was)
    for feld, was in (((7, 3), "fischbroetchen"), ((8, 4), "raeucherfisch"), ((12, 6), "fischsuppe"), ((8, 7), "backfisch")): schlange(r, feld, wofuer=(was,))      # je Stand eine eigene Schlange
    _lampen(r, (6, 5), (9, 7), (5, 7), art="lantern")
    return r


# ============================================================ Kapitaenskajuete ============================================================
def kapitaenskajuete():
    """Gehobenes Seafood: Austernbar mit Hockern (Austern, Hummer, Garnelen auf Eis), Hummerbecken, gedeckte Tische mit Kerzen, einer davon vor der Polsterbank.
    Kueche hinter der Bar: Herd, Spuelkueche, Kuehlzelle, Warenaufzug, Speisenaufzug zum Dach, Muellschleuse; Abholtheke am Westende der Bar.
    Hinter der Kordel der eigene Messingaufzug zum Dachrestaurant (park-kapitaenskajuete-og1, nur auf Einladung)."""
    p = Umriss("kapitaenskajuete"); p.ausgang()
    p.wd(1, 2, "bb").wd(3, 2, "l").wd(3, 3, "L").wd(4, 1, "pDKM").wd(8, 0, "fEA")
    p.m(4, 3, "u").m(8, 2, "h").m(4, 4, "a").m(5, 4, "oooo").m(9, 4, "d").m(1, 4, "HH").m(3, 5, "e")
    p.m(3, 7, "t").m(6, 7, "t").m(4, 10, "z").m(3, 11, "BBB").m(9, 7, "y").m(2, 5, "j").m(6, 10, "s")
    p.m(7, 8, "1")
    r = Raum("Kapitänskajüte", str(p), floor="kajuete", wall="kajuetwand", light=0.92,
        walls={"b": dict(deco=H.wandstueck("bullauge")), "l": dict(deco=tuerbild("privat")), "L": dict(enter="park-kapitaenskajuete-og1", name="Aufzug · Dachrestaurant"),
               "p": dict(deco=H.kuechenwand("spuele")), "K": dict(deco=H.kuechenwand("kuehlzelle")), "M": dict(deco=H.kuechenwand("muell")), "D": dict(deco=H.kuechenwand("durchreiche")),
               "f": dict(deco=H.wandstueck("fenster")), "E": dict(deco=H.kuechenwand("speisenaufzug")), "A": dict(deco=tuerbild("aufzug"))},
        legend={"u": dict(item=G.kitchen("sink"), floor="kitchen"), "h": dict(item=G.kitchen("stove"), floor="kitchen"),
                "a": dict(item=H.theke("schiff", (236, 228, 210), ["tueten"])),
                "o": dict(item=H.theke("schiff", (236, 228, 210), ["austern", "hummer", "garnelen", "austern"], hocker="s", hockerf=(120, 40, 44), personal=2, rolle="austernbar", glas=True)),
                "d": dict(item=H.durchgang("schwing"), walk=True, floor="kitchen"), "H": dict(item=H.hummerbecken()), "e": dict(item=H.durchgang("kordel"), walk=True),
                "t": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=(120, 40, 44), guests=0, seats=4, deco="candle")),
                "y": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=(120, 40, 44), guests=0, seats=2, deco="candle")),
                "z": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=(120, 40, 44), guests=0, seats=-2, deco="candle")), "B": dict(item=G.bench((120, 40, 44))), "j": dict(item=H.staender("globus")), "s": dict(item=H.staender("steuerrad"))},
        labels={"1": "Kapitänskajüte"})
    for y, x0, x1 in ((2, 8, 10), (3, 4, 10)):
        for x in range(x0, x1 + 1): r.kind[y][x] = "kitchen"
    G.hood(r, 8, 2, 8, 2, (150, 110, 60))
    r.zone("gastraum", "Kapitänskajüte · Gastraum", "restaurant", (2, 5, 9, 11), "park", "hafen", "seafood", "abends")
    r.zone("austernbar", "Kapitänskajüte · Austernbar", "bar", (5, 4, 8, 5), "park", "hafen", "austern", "hummer")
    r.zone("hummerbecken", "Kapitänskajüte · Hummerbecken", "restaurant", (1, 2, 2, 4), "park", "hafen", "hummer")
    r.zone("kueche", "Kapitänskajüte · Küche", "kueche", (4, 0, 10, 3), "park", "hafen", "nur-personal")
    r.zone("spuelkueche", "Kapitänskajüte · Spülküche", "kueche", (4, 1, 4, 3), "park", "hafen", "nur-personal")
    r.zone("abholfenster", "Kapitänskajüte · Abholtheke", "abholung", (4, 4, 4, 5), "park", "hafen", "vorbestellung")
    r.zone("aufzug", "Kapitänskajüte · Aufzug zum Dachrestaurant", "aufzug", (3, 2, 3, 5), "park", "hafen", "nur-auf-einladung")
    _leute(r, (8.5, 3.5, "koch"), (5.5, 3.5, "spueler"), (5.5, 8.5, "kellner"), (3.5, 6.2, "empfang"))
    r.stelle("abholung", 4.5, 5.5).stelle("aufzug", 10.5, 2.9, "warenaufzug").stelle("aufzug", 9.5, 2.6, "speisenaufzug").stelle("kuehlzelle", 6.5, 3.4).stelle("muellschleuse", 7.5, 3.4).stelle("spuele", 5.2, 3.5)
    _lampen(r, (4.5, 6.5), (7.5, 6.5), (4, 9), (7, 9), art="chandelier")
    return r


def kapitaenskajuete_og1():
    """Dachrestaurant unter Sternen, nur auf Einladung: Deck unter freiem Himmel, Reling rundum, Tische fuer zwei mit Kerzen, Sektbar, Fernrohr, Laternen.
    Hinauf nur mit dem eigenen Messingaufzug (Aufzugshaus in der Nordwestecke). Das Essen kommt mit dem Speisenaufzug, er steht genau ueber dem in der Kueche.
    Ringsum liegt, was die JSON dort hat: Haeuser im Westen und Norden, der Kai im Sueden, der Kanal im Osten. Sterne und Nacht kommen vom Rahmen (welt.frei)."""
    p = Umriss("kapitaenskajuete"); p.wd(3, 3, "x")
    p.wd(1, 2, "bb").wd(1, 3, "hh").wd(3, 2, "h").wd(1, 1, "hhh").wd(4, 1, "lFFl").wd(8, 0, "nEl")
    p.m(1, 4, "q").m(5, 3, "BBB").m(10, 3, "f").m(3, 7, "t").m(5, 6, "t").m(8, 6, "t").m(7, 9, "t").m(4, 10, "t").m(3, 11, "kk").m(10, 2, "S").m(9, 10, "q").m(2, 6, "g").m(9, 8, "g")
    p.m(6, 8, "1")
    r = Raum("Dachrestaurant unter Sternen", str(p), floor="deck", wall="reling", exit_to="park-kapitaenskajuete", tuer="privat",
        walls={"h": dict(style="kajuetwand"), "b": dict(style="kajuetwand", deco=H.wandstueck("bullauge"), rows=2), "l": dict(deco=H.wandstueck("laterne")), "F": dict(deco=H.wandstueck("flaggen")),
               "n": dict(deco=H.wandstueck("netz")), "E": dict(style="kajuetwand", deco=H.kuechenwand("speisenaufzug"))},
        legend={"S": dict(item=H.theke("schiff", (236, 228, 210), ["plates"])), "B": dict(item=H.theke("schiff", (236, 228, 210), ["glasses", "ice", "bottles"], personal=1, rolle="sommelier")),
                "f": dict(item=H.staender("fernrohr")), "t": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=(40, 60, 90), guests=0, seats=-2, deco="candle")),
                "k": dict(item=G.bench((40, 60, 90))), "q": dict(item=F.plant("ficus", (60, 70, 90))), "g": dict(item=H.laterne(True))},
        labels={"1": "Dachrestaurant unter Sternen"})
    A.umgebung(r, "kapitaenskajuete"); H.dachrand(r)
    H.kompassrose(r, 6.5 * T, 8.0 * T, 46)
    H.lichterkette(r, 2.2, 4.6, 9.8, 5.6); H.lichterkette(r, 2.2, 8.6, 9.8, 5.8); H.lichterkette(r, 3.2, 10.8, 9.8, 9.6, 10)
    r.zone("dachrestaurant", "Kapitänskajüte · Dachrestaurant unter Sternen", "restaurant", (1, 4, 9, 11), "park", "hafen", "nur-auf-einladung", "sterne", "aussicht")
    r.zone("sektbar", "Kapitänskajüte · Sektbar auf dem Dach", "bar", (5, 2, 10, 4), "park", "hafen", "nur-auf-einladung")
    r.zone("aufzug", "Kapitänskajüte · Aufzugshaus", "aufzug", (1, 1, 3, 5), "park", "hafen", "nur-auf-einladung")
    _leute(r, (4.5, 5.5, "kellner"), (2.5, 4.5, "empfang"))
    r.stelle("aufzug", 9.5, 2.5, "speisenaufzug").stelle("aussicht", 9.5, 4.5, "hafenbecken").stelle("aussicht", 6.5, 10.5, "leuchtturm").stelle("aussicht", 9.5, 9.5, "kanal")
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
    _leute(r, (5.5, 10.4, "bedienung"), (8.5, 10.5, "einlass"), (9.5, 2.5, "posten"))
    schlange(r, (8, 8), (9, 8), *((10, y) for y in range(8, 2, -1)), *((x, 3) for x in range(9, 2, -1)), *((3, y) for y in range(4, 11)), (4, 10))
    r.stelle("einstieg", 7.5, 8.5, "leuchtturm").stelle("sprachrohr", 5.5, 8.5)
    _lampen(r, (4, 4), (9, 3), (7, 10), (3, 7), (10, 7), art="lantern")
    return r


def _kronen(r, p):
    """Wandfelder des Turms, die man von oben sieht (das Glasband)"""
    return {(x, y) for x, y in p.ring if not r.facerow(x, y) and r.g[y][x] == "#"}


def leuchtturm_gondel():
    """Die drehende Gondel: runder Raum um den Turmschaft, 40 Sitze im Kreis mit Blick nach aussen, Fenster rundum mit Blick aus 65 m Hoehe ueber alle vier Welten, am Schaft das Sprachrohr von
    Kapitaen Sturmwind und der Hoehenmesser. Die Tuer fuehrt zurueck in den Turmfuss."""
    p = Umriss("leuchtturm"); p.wd(7, 12, "x")
    p.mauer(6, 5, 7, 7)
    p.wd(6, 6, "R").wd(7, 6, "i")
    p.wd(3, 0, "fffFFfff").wd(2, 2, "f").wd(11, 2, "f")
    cx, cy = LT_MITTE; ring = dict(r=4.5 * T, n=40, luecken=((74, 106),))
    unter = {(int(px // T), int(py // T)) for px, py, _ in H.ringplaetze(cx, cy, **ring)}
    for (x, y) in sorted(p.boden):
        if (x, y) in unter or (math.hypot((x + 0.5) * T - cx, (y + 0.5) * T - cy) > 4.25 * T and not (6 <= x <= 7 and y >= 10)): p.g[y][x] = "s"
    r = Raum("Gondel des Leuchtturms", str(p), floor="kajuete", wall="turmputz", exit_to="park-leuchtturm", tuer="gondel", floors={"s": "kajuete"},
        walls={"R": dict(deco=H.wandstueck("rohr")), "i": dict(deco=H.wandstueck("instrumente")), "f": dict(deco=A.panorama(links=2, breite=10)), "F": dict(deco=A.panorama(links=2, breite=10))},
        legend={"s": dict(item=None)})
    H.sitzring(r, cx, cy, **ring)
    A.vogelblick(r, _kronen(r, p), LT_MITTE); H.glaswand(r, p.ring)
    H.kompassrose(r, cx, cy + 3.0 * T, 24)
    r.zone("gondel", "Leuchtturm der Winde · Gondel", "gondel", (1, 0, 12, 12), "park", "hafen", "bahn-leuchtturm", "aussicht", "plaetze-40")
    r.zone("sprachrohr", "Leuchtturm der Winde · Sprachrohr von Kapitän Sturmwind", "gondel", (6, 5, 7, 8), "park", "hafen", "kapitaen-sturmwind")
    r.stelle("sprachrohr", 6.5, 8.5).stelle("geraet", 7.5, 8.5, "hoehenmesser")
    for x, y, wohin in ((9.6, 4.4, "dschungel"), (9.8, 7.5, "polarlichterwelt"), (7.0, 9.6, "reich-der-maschinen"), (4.2, 6.5, "hafenstadt")): r.stelle("aussicht", x, y, wohin)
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
        walls={"f": dict(deco=A.panorama(links=2, breite=10)), "L": dict(deco=H.wandstueck("flaggen")), "i": dict(deco=H.wandstueck("instrumente"))},
        legend={"Q": dict(item=H.leuchte()), "u": dict(item=H.pult("steh")), "t": dict(item=H.staender("fernrohr")), "s": dict(item=H.kisten("koffer")), "y": dict(item=H.tauwerk("rolle")),
                "o": dict(item=H.staender("globus")), "k": dict(item=H.pult("kartentisch")), "c": dict(item=H.staender("karten")), "l": dict(item=H.laterne(True)), "z": dict(item=H.fass("steh"))},
        labels={"1": "Lampenraum"})
    H.kompassrose(r, 7 * T, 7 * T, 78)
    A.vogelblick(r, _kronen(r, p), LT_MITTE); H.glaswand(r, p.ring)
    r.zone("leuchtfeuer", "Leuchtturm der Winde · Leuchtfeuer", "lampenraum", (5, 5, 8, 8), "park", "hafen", "leuchtfeuer", "nur-personal")
    r.zone("ausguck", "Leuchtturm der Winde · Ausguck", "lampenraum", (1, 0, 12, 12), "park", "hafen", "aussicht", "kapitaen-sturmwind", "nur-personal")
    _leute(r, (3.5, 3.5, "kapitaen-sturmwind"), (8.5, 3.5, "posten"))
    for x, y, wohin in ((10.5, 4.5, "dschungel"), (11.5, 7.5, "polarlichterwelt"), (7.0, 10.6, "reich-der-maschinen"), (2.6, 7.5, "hafenstadt")): r.stelle("aussicht", x, y, wohin)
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
