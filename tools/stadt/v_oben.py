"""Viertel „oben“ der Stadtkarte: Carrer Major, Kathedralplatz, Kathedrale, Burg, Baluard de Santa Tecla und de Sant Bernat.
Felder x 181–362 / y 43–121. Karte der Viertel: python tools/stadt/viertel.py datei.png · Anleitung mit allen Bausteinen: tools/stadt/NOTES.md

Diese Datei gehört dem Viertel-Agenten. Das Gerüst (render.py) hat das Viertel schon nach Regeln bebaut; hier steht, was davon abweicht und was
dazukommt. Alles ist freiwillig: Was fehlt, gilt als leer. KOORDINATEN SIND FELDER DER KARTE (Kommazahlen erlaubt, x.5 = Feldmitte, 32 Pixel je
Feld); Längen und Größen der Bausteine bleiben Pixel. Nur im eigenen Viertel zeichnen (DINGE außerhalb entfallen mit einer Meldung).

Ansehen:   python tools/stadt/bake.py viertel oben datei.png [zoom]        das ganze Viertel (Vorgabe zoom 0.5, außerhalb abgedunkelt)
           python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan]     Ausschnitt in Feldern; „plan“ blendet Gitter, Orte, Plätze, Hausnummern ein
Nachsehen: python tools/stadt/bake.py haeuser oben      Häuser: Kennung, Felder, Fläche, was die Regeln gewählt haben
           python tools/stadt/bake.py plaetze oben      Parzellen, Liegeplätze und alle Stellen des Plans im Viertel
           python tools/stadt/bake.py wer X Y             was an einem Feld liegt (Viertel, Bodenklasse, begehbar, Haus, Ort)
           python tools/stadt/bake.py bausteine [modul]   alle Bausteinnamen (gruen, hafen, mauern, boden, haeuser)

STIL = dict(                       Vorgaben des Viertels und Ausnahmen je Gebäude
    geschosse=(2, 4),              Spanne der Geschosse (je Haus gewürfelt)
    stile=("weiss", "kalk", …),    Putz: weiss, kalk, ocker, sand, lachs, himmel, stein, blausockel oder dict(stil="ocker", laden=[…], alter=0.8)
    dach=None,                     Dach für alle: None (nach Stil gewürfelt), "flach", "terrasse", "ziegel", "grau"
    reihe=240, breite=(80, 144),   Grundrisse ab so vielen m² werden in eine Häuserzeile geteilt (0 = nie); Hausbreite darin in Pixeln
    boden={"gasse": "gasse_steil"},                       Belag je Bodenklasse im ganzen Viertel (Namen: k_boden.FUELLER)
    flaechen=[(x0, y0, x1, y1, "platz_rot"), (x0, y0, x1, y1, "promenade_karo", "promenade")],   Belag in einem Rechteck, wahlweise nur für eine Klasse
    bewuchs={"hof": ("beet", 0.35), "hang": "macchia", "gruen": "palmen", "fels": None},   Bewuchs je Naturklasse (Art oder (Art, Dichte); None = keiner)
    haus={173542977: dict(geschosse=3, stil="ocker", dach="ziegel", front="tapas", sockel=8, dachzeug=["antenne"], seed=4),
          "322870524-1": dict(reihe=dict(breite=(64, 96), fronten=["eis", None, "mode"], geschosse=(2, 3))),     Häuserzeile aus einem Grundriss
          1549870924: dict(bau="faehrterminal"),       besonderer Bau im Rechteck um den Grundriss: kathedrale, burg, bischofspalast, kirche,
                                                       markthalle, faehrterminal, rathaus, hotel; kiste=(x0, y0, x1, y1) setzt das Rechteck selbst
          374849949: dict(bau="weg")},                 gar nicht zeichnen (dann zeichnet ZEICHNE das Gebäude)
    mauer={47854892: dict(art="festung", scharten=96, zinnen=False, bewuchs=0.5, hoch=1.0)},   je Mauer (OSM-Nummer aus S.mauern()); weg=True
    tor={"portal-taules": dict(art="taules", hoehe=120, zugbruecke=True)},                    je Tor (plan.TORE); art: taules, nou, pforte, tunnel, kasematte
    steg={803900929: dict(art="schwimm", breite=70, finger=0, seiten="keine")},               je Steg (OSM-Nummer aus S.wege())
)
FRONTEN = {"laden-03": dict(art="keramik", farbe=(r, g, b), auslage=True, breite=96, seed=3, licht="tuerkis",
                           terrasse=dict(art="korb", schirm="weinrot", schirme="alle", podest=True, versatz=(0, 0)))}
    je Parzelle (Kennung ohne „stadt.“): Front auf der Fassade (Haus über dem Türfeld) oder Sonnensegel am Eingang (Haus daneben oder darunter).
    art: Läden souvenir, keramik, mode, schmuck, leder, hut, galerie, likör, markt, decke · Lokale fisch, paella, tapas, pizza, eis, bäckerei, saft,
    imbiss, fein, bodega · Bars cocktail, pub, live, tanz. terrasse=False lässt die Tische weg, weg=True die ganze Front (dann ZEICHNE).
DINGE = [("laterne", 240.0, 181.0, dict(typ="doppel")), ("hafen:poller", 250.5, 299.9), ("gruen:lichterkette", 231, 229.2, dict(nach=(236, 229.4), bunt=True))]
    Bausteine mit Fußpunkt in Feldern und Wahlwerten. Name mit Modul („gruen:bank“) oder ohne (gesucht wird in gruen, hafen, mauern, boden, haeuser).
    Angaben nach, ecken, punkte, linie, polygon, plaetze sind Felder; z=-1 zeichnet etwas Flaches zuerst, z=1 zuletzt. Sonst gilt: von hinten nach vorn.
BOOTE = {"kai-west:0": dict(art="super-pool", laenge=36, seed=3, rumpf="marine", dreh=-4, dx=0, dy=6), "yachtsteg-1:2": dict(weg=True)}
    je Liegeplatz „<ort>:<nummer>“ (Liste: bake.py plaetze oben); laenge in Metern, dx/dy in Pixeln, alles Weitere geht an k_hafen.boot.
def ZEICHNE(base, top, fenster):   freies Zeichnen, zuletzt. fenster: tools/stadt/render.py, Klasse Fenster.
    x, y = fenster.px(241.5, 172.0)                    Feld -> Bildpixel; fenster.P([(x, y), …]) für Listen; fenster.pm(x, y) aus Metern
    if not fenster.drin(241.5, 172.0): return          liegt die Stelle im Ausschnitt (oder bis 5 Felder daneben)? Sonst nichts tun: spart Zeit
    fenster.ding(base, top, "mauern:kanone", 162.5, 195.5, richtung=90)      ein Baustein wie in DINGE
    KH.haus(base, top, fenster.P([(230, 100), (236, 100), (236, 106), (230, 106)]), 3, "stein", seed=1)     jeder Baustein direkt (Pixel!)
    fenster.maske("oben"), fenster.begehbar, fenster.klasse, fenster.hoehe, fenster.rechteck(x0, y0, x1, y1)     Masken je Pixel (numpy)
    fenster.leuchte(241.5, 171.0, "schrift", "pink", b=30, h=8)             Licht für die Nacht, wie ein Eintrag in LICHT
    Gleicher Aufruf, gleiches Bild: nichts aus dem Ausschnitt ableiten (keine Zufallszahl ohne festen Startwert, kein „Mitte des Fensters“).
LICHT = [(240.0, 179.2), (231.5, 228.4, "schrift", dict(farbe="pink", b=30, h=8, ab="21:00", bis="03:00")),
         (231, 229.2, "kette", dict(nach=(236, 229.4), farbe="warm")), dict(x=40.5, y=378.0, art="feuer", farbe="gruen", blink=3000)]
    Lichter für die Nacht: (x, y) = Laterne · (x, y, art) · (x, y, art, dict(…)) · dict. art: laterne, fenster, schrift, kette, kerze, feuer.
    farbe: warm, kalt, gelb, rot, gruen, blau, pink, tuerkis, orange, lila, weiss oder (r, g, b). r = Radius des Scheins in Feldern, b/h = Größe
    des leuchtenden Rechtecks in Pixeln, ab/bis = Uhrzeit (Vorgabe: sobald es dunkel ist, bis zum Morgen), blink = Millisekunden.
    Laternen der Regeln, Fenster der Häuser, Schilder der Lokale und Bars und Kerzen der Terrassen leuchten von selbst.
WEG = ["poller", ("laterne", 240.0, 181.0), ("baum", 300, 280, 320, 300)]
    Regeln, die im Viertel entfallen: ganz (Name), an einer Stelle (Name, x, y: höchstens 1 Feld daneben) oder in einem Rechteck (Name, x0, y0, x1, y1).
    Namen: laterne, baum, poller, bank, stand, haendler, kanone, fahne, fernrohr, brunnen, denkmal, wachtturm, bewuchs, bewuchs-hof, bewuchs-hang,
    bewuchs-gruen, bewuchs-fels. Was eine Regel wo setzt: bake.py plaetze oben (Abschnitt „Regeln“).

Feste Regel: Wo ein Feld begehbar ist, steht nichts Festes mitten darauf. Festes gehört an die Hauswand, auf nicht begehbare Felder (Hof, Grün,
Hang), auf Feldecken (ganzzahlige Koordinaten: Masten, Stämme, Poller) oder an eine Stelle des Plans (Bank am Sitzplatz, Tisch am Sitzplatz)."""
# Was dieses Viertel vom Gerüst abweichend zeichnet (Stand 26.12.2026):
#   Kathedrale (OSM 173542977): von Hand in ihrem schrägen Grundriss (v_oben_bauten.kathedrale): Schiff entlang der Platzwand, Apsis, Turm, Anbauten,
#     Vorhalle mit Portal genau am Türfeld 221 / 98 (Tür stadt-kathedrale). Das Haus aus dem Grundriss und der Stempel des Gerüsts sind abgeschaltet.
#   Burg: Stempel KM.burg in der festen Kiste BURG (ersetzt die Grundrisse 322862385, 587538092, 587538094), dazu Kran, Bauzaun, Baumaterial im
#     festen Streifen zur Gasse. Bischofspalast: Stempel in der Kiste PALAST (ersetzt 323502210).
#   Häuser: jedes einzeln in STIL["haus"]. Höfe: Burgberg karg (Erde, Hang), GARTEN-Zonen als Gärten mit Gras, gekalkter Mauer zur Gasse (MAUERN),
#     Bäumen nach Regel. Kleinigkeiten an Hauswänden, Wäsche, Flecken am Boden: _klein() aus dem Feldraster, fester Startwert je Feld.
#   Dachterrassen-Bar (bar-06): Lounge auf den Dächern 322878698 / 1066896186, Lichterketten. Feines Lokal (lokal-15): Front von Hand.
import zlib
import numpy as np
import scene as S, k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM      # noqa: F401  (für ZEICHNE)
import render as R, viertel as V, pal_haeuser as C
import v_oben_bauten as VB


def _h(g, stil, dach=None, **mehr):
    """ein Haus: Geschosse, Putz, Dach"""
    return dict(geschosse=g, stil=stil, **({"dach": dach} if dach else {}), **mehr)


def _z(*a):
    return zlib.crc32(repr(a).encode())


BURG = (231.0, 64.5, 992, 592)        # Kiste der Burg: linke obere Ecke (Feld), Breite und Tiefe in Pixeln (31 × 18,5 Felder, alles fest)
PALAST = (240.0, 87.6, 448, 262)      # Kiste des Bischofspalasts (14 × 8,2 Felder, alles fest)
# Zonen (Felder x0, y0, x1, y1), in denen die Regeln unten nichts setzen: dort steht ein Wahrzeichen
ZONEN = ((229, 58, 263, 84), (239, 85, 255, 97), (206, 76, 232, 104))
GARTEN = ((262, 99, 303, 119), (206, 100, 262, 121), (296, 100, 345, 121), (336, 84, 362, 121), (292, 56, 345, 84))       # Gärten hinter Mauern: Gras statt Hofpflaster
BURGBERG = (223, 44, 292, 86)

STIL = dict(
    geschosse=(2, 3), stile=("weiss", "weiss", "kalk", "sand", "stein"), reihe=300, breite=(96, 160),
    flaechen=[(BURGBERG + ("erde", "hof")), (BURGBERG + ("erde", "gebaeude")), (285, 50, 306, 82, "gras", "gruen")] + [g + ("gras", "hof") for g in GARTEN]
             ,
    bewuchs={"hof": None, "gruen": ("garten", 1.3), "hang": "macchia"},                                                # Höfe bepflanzt ZEICHNE je Zone
    haus={
        # ---- Kathedrale, Burg, Bischofspalast: von Hand (ZEICHNE)
        173542977: dict(bau="weg"), 322862385: dict(bau="weg"), 587538092: dict(bau="weg"), 587538094: dict(bau="weg"), 323502210: dict(bau="weg"),
        # ---- Burgbezirk: Nebengebäude aus Sandstein
        322862387: _h(2, "stein", "ziegel", reihe=False, dachzeug=["kamin"]), 322862989: _h(3, "stein", "flach", dachzeug=["dachluke", "geruempel"]),
        322862990: _h(3, "stein", "ziegel", reihe=False, dachzeug=["kamin", "kamin"]), 322862386: _h(3, "stein", "grau", reihe=False, dachzeug=["aufbau", "dachluke", "antenne"]),
        325195574: _h(2, "sand", "ziegel", reihe=False),
        # ---- Kathedralplatz
        173542979: _h(2, "stein", "ziegel", reihe=False, dachzeug=["kamin"]),                                         # Museum (alte Universität)
        322863136: _h(2, "sand", "ziegel"), 1311803407: _h(2, "weiss", "terrasse", dachzeug=["pergola", "toepfe", "liegestuhl", "waesche"]),
        # ---- Carrer Major: Herrenhäuser, viel Sandstein
        323504024: _h(3, "stein", "terrasse", dachzeug=["pergola", "toepfe", "tisch"]),                               # Can Bardaixi / Can Clara
        1067336068: _h(3, "sand", "ziegel"), 1067336067: _h(2, "weiss", "flach", dachzeug=["waesche", "wassertank"]),
        323504026: dict(reihe=dict(breite=(112, 160), geschosse=(3, 3), stile=("stein", "weiss", "sand"), dach="ziegel")),
        1066896176: _h(2, "weiss", "flach", dachzeug=["toepfe", "antenne"]), 1066896175: _h(3, "stein", "ziegel", dachzeug=["kamin"]),   # Haus des feinen Lokals
        1066896179: _h(3, "weiss", "terrasse", dachzeug=["liegestuhl", "toepfe", "waesche"]),
        322880296: _h(3, "weiss", "ziegel"), 322880297: _h(2, "sand", "terrasse", dachzeug=["tisch", "toepfe", "beet"]),
        387564931: _h(3, "stein", "ziegel", reihe=False, dachzeug=["kamin", "kamin"]),                                # Can Llaudis
        323501808: _h(2, "stein", "ziegel"), 323768282: _h(3, "kalk", "flach", dachzeug=["wassertank", "antenne", "waesche"]),
        387564932: _h(2, "kalk", "flach", dachzeug=["toepfe"]), 1066918752: _h(3, "weiss", "ziegel"),
        322863138: _h(4, "stein", "flach", dachzeug=["aufbau", "antenne"]),                                           # La Torre del Canónigo: der höchste Kasten der Gasse
        1311803409: _h(3, "kalk", "terrasse", dachzeug=["liegestuhl", "schirmtisch", "toepfe"]), 1311803408: _h(3, "weiss", "flach", dachzeug=["solar", "waesche"]),
        # ---- oberhalb des Carrer Major
        1066896181: dict(reihe=dict(breite=(96, 144), geschosse=(2, 3), stile=("kalk", "weiss", "stein"))),
        323503245: dict(reihe=dict(breite=(96, 144), geschosse=(2, 3), stile=("weiss", "kalk", "weiss"))),
        1311803406: _h(2, "sand", "flach", dachzeug=["toepfe"]), 1067336069: _h(3, "kalk", "flach", dachzeug=["wassertank", "antenne"]),
        323503244: _h(2, "weiss", "terrasse", dachzeug=["tisch", "toepfe"]), 323501291: _h(2, "sand", "flach", dachzeug=["waesche"]),
        # ---- Westhang (Sant Cristòfol, Carrer de la Conquista)
        374110227: dict(reihe=dict(breite=(112, 160), geschosse=(2, 3), stile=("weiss", "sand", "weiss", "kalk"))),
        323501290: _h(2, "weiss", "ziegel"), 1066896187: _h(2, "kalk", "flach", dachzeug=["toepfe", "antenne"]),
        323501288: _h(3, "kalk", "ziegel", reihe=False, dachzeug=["kamin"]),                                         # Kloster Sant Cristòfol
        1066918744: _h(3, "weiss", "flach", dachzeug=["solar", "waesche", "klima"]), 1066918742: _h(3, "weiss", "flach", dachzeug=["wassertank"]),
        1066918743: _h(3, "kalk", "terrasse", dachzeug=["pergola", "liegestuhl", "toepfe"]), 322877563: _h(3, "weiss", "terrasse", dachzeug=["schirmtisch", "liegestuhl", "beet", "toepfe"]),
        1066896185: _h(3, "weiss", "flach", dachzeug=["waesche", "antenne"]), 1066896184: _h(2, "sand", "flach", dachzeug=["toepfe"]),
        1066896186: _h(2, "stein", "terrasse", dachzeug=False), 1066896183: _h(2, "kalk", "flach", dachzeug=["gasflaschen"]),
        322878698: _h(3, "weiss", "terrasse", dachzeug=["pergola", "schirmtisch", "tisch", "schirmtisch", "beet", "toepfe"]),      # die Dachterrassen-Bar
        1066863848: _h(3, "kalk", "flach", dachzeug=["solar", "antenne"]), 1066863849: _h(2, "weiss", "ziegel"),
        322877602: _h(3, "weiss", "terrasse", dachzeug=["liegestuhl", "waesche", "toepfe"]), 322878488: _h(3, "sand", "flach", dachzeug=["wassertank", "klima"]),
        1066863844: _h(2, "sand", "flach", dachzeug=["toepfe"]), 322877850: _h(2, "weiss", "flach", dachzeug=["waesche"]),
        322877849: _h(2, "weiss", "flach", dachzeug=["antenne", "toepfe"]), 322877847: _h(2, "kalk", "flach", dachzeug=["wassertank"]),
        323770557: _h(2, "stein", "ziegel"), 323500041: _h(3, "kalk", "ziegel"), 323496846: _h(2, "sand", "ziegel"),      # Casa Puget
    },
)
FRONTEN = {"lokal-15": dict(weg=True),                                   # die Fassade läuft dort schräg: Front von Hand auf ein Stück Sandsteinwand (ZEICHNE)
           "bar-06": dict(farbe=C.TUERKIS, licht="tuerkis")}

# ---------------------------------------------------------------- Dinge von Hand
DINGE = [
    # Kathedralplatz: Windrose im Pflaster, Kübel an den Ecken, Wegweiser, Stadtplan, Fernrohr und Tafel am Mirador
    ("boden:rosette", 232.0, 98.5, dict(r=44, z=-1)), ("boden:rosette_klein", 222.0, 100.6, dict(z=-1)),
    ("gruen:topf", 225.0, 97.0, dict(pflanze="orange", groesse="xl", topf="stein", seed=2)), ("gruen:topf", 228.0, 95.0, dict(pflanze="orange", groesse="xl", topf="stein", seed=5)),
    ("gruen:topf", 219.0, 100.0, dict(pflanze="zitrone", groesse="g", topf="kalk", seed=1)), ("gruen:topf", 241.0, 100.0, dict(pflanze="olive", groesse="xl", topf="stein", seed=3)),
    ("gruen:wegweiser", 233.0, 92.0, dict(seed=2)), ("gruen:stadtplan", 239.0, 97.0, dict(seed=1)),
    ("mauern:fernrohr", 239.0, 108.0, dict(seed=1)), ("mauern:infotafel", 236.0, 107.0, dict(art="pult")), ("mauern:sonnenuhr", 228.0, 101.0, dict(art="sockel")),
    ("gruen:muelleimer", 242.0, 99.0, dict(typ="pfosten")),
    # Santa Tecla: Windrose, Tafel, Kugeln, Pfosten an der Kehle, trockenes Gras in den Fugen
    ("boden:rosette", 198.0, 103.0, dict(r=40, z=-1)), ("mauern:infotafel", 192.0, 104.0, dict(art="pult")), ("mauern:kugelstapel", 196.0, 100.0, dict(n=3)),
    ("mauern:kugelstapel", 203.0, 108.0, dict(n=2)), ("mauern:sonnenuhr", 201.0, 99.0, dict(art="sockel")),
    ("gruen:gras", 199.5, 97.5), ("gruen:gras", 201.5, 100.5), ("gruen:gras", 190.5, 107.5), ("gruen:gras", 205.5, 105.5), ("gruen:gras", 199.5, 109.5), ("gruen:gras", 194.5, 102.5),
    # Sant Bernat: Windrose, Tafel, Kugeln; der Wind fegt hier, nur Gras hält sich
    ("boden:rosette", 222.0, 54.0, dict(r=36, z=-1)), ("mauern:infotafel", 221.0, 50.0, dict(art="pult")), ("mauern:kugelstapel", 226.0, 57.0, dict(n=3)),
    ("mauern:kugelstapel", 218.0, 52.0, dict(n=2)), ("gruen:gras", 224.5, 49.5), ("gruen:gras", 219.5, 56.5), ("gruen:gras", 226.5, 53.5), ("gruen:gras", 221.5, 58.5),
    # Ronda de l'Almudaina: Fernrohr und Tafel an der Aussicht, Wegweiser am Tunnel
    ("mauern:fernrohr", 247.0, 55.0, dict(seed=0)), ("mauern:infotafel", 245.0, 56.0, dict(art="tafel")), ("gruen:wegweiser", 233.0, 61.0, dict(seed=4)),
    # Baustelle an der Burg (im festen Streifen zwischen Gasse und Burg): Schuttcontainer, Kisten, Fässer, Säcke, Schubkarre
    ("gruen:container.offen", 228.5, 73.5, dict(seed=3)), ("hafen:kisten", 227.5, 76.5, dict(seed=2)), ("hafen:fass", 229.5, 71.5, dict(seed=1)), ("hafen:fass", 229.9, 72.1, dict(seed=4)),
    ("gruen:handkarren", 228.5, 79.5, dict(typ="saecke", seed=2)), ("hafen:kisten", 229.5, 67.5, dict(seed=5)), ("hafen:taurolle", 226.5, 71.5, dict(seed=1)),
    # Plaça de l'Almudaina (Treffpunkt der Burg): Tafel zur Baustelle, Katzenplatz an der Burgmauer
    ("mauern:infotafel", 225.0, 67.0, dict(art="tafel")),
    # der große Garten über dem Carrer Major: Zypressen an der Mauer, Palmen, Feigen, ein Brunnen
    ("gruen:zypresse", 288.5, 60.5, dict(hoehe=88, seed=1)), ("gruen:zypresse", 290.5, 58.5, dict(hoehe=88, seed=2)), ("gruen:zypresse", 292.5, 56.5, dict(hoehe=64, seed=3)),
    ("gruen:zypresse", 300.5, 62.5, dict(hoehe=88, seed=4)), ("gruen:zypresse", 302.5, 66.5, dict(hoehe=64, seed=5)), ("gruen:palme", 295.5, 64.5, dict(R=40, seed=2)),
    ("gruen:palme", 298.5, 72.5, dict(R=30, seed=6)), ("gruen:feige", 291.5, 68.5, dict(seed=3)), ("gruen:olive", 296.5, 58.5, dict(R=30, seed=1)), ("gruen:olive", 293.5, 74.5, dict(R=22, seed=5)),
    ("mauern:brunnen", 296.5, 68.5, dict(art="zisterne")), ("gruen:bank", 294.5, 70.5, dict(typ="stein", seed=2)), ("gruen:oleander", 299.5, 60.5, dict(farbe="rosa", seed=1)),
    ("gruen:oleander", 289.5, 64.5, dict(farbe="weiss", seed=2)), ("gruen:agave", 301.5, 76.5, dict(bluete=True, seed=1)),
    # Garten unter den Herrenhäusern (hinter der Stützmauer): Orangen, Zitronen, eine Pergola, Olivenbäume
    ("gruen:olive", 278.5, 104.5, dict(R=30, seed=2)), ("gruen:olive", 284.5, 108.5, dict(R=22, seed=4)), ("gruen:palme", 291.5, 106.5, dict(R=40, seed=3)),
    ("gruen:feige", 281.5, 112.5, dict(seed=1)), ("gruen:zypresse", 296.5, 103.5, dict(hoehe=88, seed=6)), ("gruen:zypresse", 298.5, 104.5, dict(hoehe=64, seed=7)),
    ("gruen:topf", 286.5, 104.5, dict(pflanze="zitrone", groesse="xl", seed=1)), ("gruen:topf", 288.5, 110.5, dict(pflanze="orange", groesse="xl", seed=2)),
    ("gruen:brunnen", 284.5, 113.5, dict(typ="trink")), ("gruen:bank", 293.5, 110.5, dict(typ="eisen", seed=3)), ("gruen:oleander", 279.5, 108.5, dict(farbe="rot", seed=3)),
    # Garten unter dem Mirador
    ("gruen:palme", 221.5, 108.5, dict(R=40, seed=5)), ("gruen:olive", 223.5, 105.5, dict(R=30, seed=6)), ("gruen:zypresse", 226.5, 112.5, dict(hoehe=88, seed=8)),
    ("gruen:zypresse", 222.5, 106.5, dict(hoehe=64, seed=9)),
    # Dachterrassen-Bar am Carrer de la Conquista: Lichterketten über dem Dach und über der Gasse, Kübel, Tafel am Eingang
    ("gruen:lichterkette", 311.2, 104.6, dict(nach=(318.4, 105.4), bunt=False, seed=1)), ("gruen:lichterkette", 311.4, 107.2, dict(nach=(318.2, 108.6), bunt=True, seed=2)),
    ("gruen:lichterkette", 318.4, 105.6, dict(nach=(320.6, 107.2), bunt=True, seed=3)), ("gruen:windlicht", 319.0, 108.0, dict(typ="gruppe")),
    ("gruen:lichterkette", 318.8, 100.6, dict(nach=(325.2, 100.2), bunt=True, seed=5)), ("gruen:lichterkette", 319.0, 103.4, dict(nach=(325.4, 102.6), bunt=False, seed=6)),
    ("gruen:topf", 319.0, 109.0, dict(pflanze="palme", groesse="xl", topf="kalk", seed=4)), ("gruen:menuetafel", 319.0, 107.0, dict(zeichen="glas", typ="staffelei")),
    # feines Lokal am Carrer Major: Buchskübel am Eingang, Lichterkette über der Gasse, Karte auf dem Pult
    ("gruen:topf", 285.0, 89.0, dict(pflanze="buchs", groesse="g", topf="stein", seed=1)), ("gruen:topf", 289.0, 89.0, dict(pflanze="buchs", groesse="g", topf="stein", seed=2)),
    ("gruen:lichterkette", 283.2, 88.2, dict(nach=(290.4, 90.6), bunt=False, seed=4)), ("gruen:menuetafel", 290.0, 89.0, dict(zeichen="krug", typ="pult")),
    # Carrer Major: Wimpel zur Kathedrale hin, Bougainvillea über den Gartenmauern
    ("gruen:wimpelkette", 262.2, 97.6, dict(nach=(264.4, 100.2), seed=1)), ("gruen:wimpelkette", 248.2, 98.2, dict(nach=(250.2, 101.2), seed=2)),
    ("gruen:bougainvillea", 256.2, 101.6, dict(nach=(259.8, 102.6), farbe="magenta", seed=1)), ("gruen:bougainvillea", 275.6, 100.4, dict(nach=(279.4, 101.2), farbe="lila", seed=2)),
    ("gruen:bougainvillea", 305.2, 93.6, dict(nach=(308.6, 94.8), farbe="orange", seed=3)), ("gruen:bougainvillea", 268.4, 84.2, dict(nach=(271.8, 83.4), farbe="magenta", seed=4)),
]

# ---------------------------------------------------------------- Kleinigkeiten nach festen Regeln aus dem Feldraster (fester Startwert je Feld)
SCHALEN, KISTEN, MAUERN = [], [(288.2, 87.9, 1), (318.4, 106.95, 2)], []
# Flecken am Boden (x, y, Art, Startwert): auf den Bollwerken von Hand, in den Gassen nach Regel (eigener Baustein, weil boden:riss, moos, laub,
# fleck ihr Muster aus den Bildkoordinaten nehmen und an Blockgrenzen eine Naht gäben)
BODEN = [(200.0, 96.5, "nass", 1), (195.3, 108.2, "riss", 2), (203.4, 102.3, "riss", 3), (192.5, 104.5, "moos", 4), (199.0, 110.4, "moos", 5), (205.5, 99.5, "riss", 6),
         (224.2, 51.3, "riss", 7), (220.4, 54.6, "nass", 8), (227.2, 58.6, "moos", 9), (218.5, 49.5, "moos", 10), (223.5, 57.5, "riss", 11)]


WEGE = (S.GASSE, S.PLATZ, S.STRASSE, S.PROMENADE)


def _klein():
    D = R.daten(); geh, kl = D["geh"], D["kl"]; vf = V.feld() == V.NAMEN.index("oben")
    zone = lambda x, y: any(a <= x < c and b <= y < d for a, b, c, d in ZONEN)
    tuer = {(p["tx"], p["ty"]) for p in D["parz"].values()} | {tuple(v) for v in D["doors"].values()}
    out = []
    pflanzen = ("geranie", "geranie", "lavendel", "farn", "kaktus", "kraeuter", "boug", "agave", "buchs", "oleander")
    for y in range(43, 122):
        for x in range(181, 363):
            if not vf[y, x]: continue
            z = _z(x, y, "k") % 1000
            wand = geh[y, x] and not geh[y - 1, x] and kl[y - 1, x] == S.GEBAEUDE and kl[y, x] in WEGE and not zone(x, y - 1)
            nah_tuer = any(abs(x - tx) <= 2 and abs(y - ty) <= 1 for tx, ty in tuer)
            if wand and not nah_tuer:                                              # an der Hauswand über der Gasse
                if z < 190: out.append(("gruen:topf", x + (0.24 if z % 2 else 0.76), y + 0.1, dict(pflanze=pflanzen[z % 10], groesse="k" if z % 3 else "g", topf=("ton", "kalk", "blau", "ton")[z % 4], seed=z)))
                elif z < 290: out.append(("gruen:topfgruppe", x + 0.5, y + 0.13, dict(n=3 if z % 2 else 5, seed=z)))
                elif z < 340: SCHALEN.append((x + 0.3, y + 0.16, z))
                elif z < 360: out.append(("gruen:rankgitter", x + 0.5, y + 0.03, dict(pflanze=("boug", "jasmin", "wein", "rose")[z % 4], seed=z)))
                elif z < 500 and geh[y, x + 1] and geh[y, x - 1] and geh[y + 1, x - 1:x + 2].all(): out.append(("gruen:roller", x + 0.5, y + 0.2, dict(typ="moped" if z % 2 else "roller", richtung=0, seed=z)))
                elif z < 540: out.append(("gruen:fahrrad", x + 0.5, y + 0.16, dict(seed=z)))
            if geh[y, x] and kl[y, x] in WEGE + (S.TREPPE,):                      # am Boden: Deckel, Risse, Moos, Laub, feuchte Flecken
                b = _z(x, y, "b") % 1000
                if b < 8: BODEN.append((x + 0.5, y + 0.5, "deckel", b))
                elif b < 34: BODEN.append((x + 0.5, y + 0.5, "riss", b))
                elif b < 70: BODEN.append((x + 0.3 + (b % 5) * 0.1, y + 0.5, "moos", b))
                elif b < 96: BODEN.append((x + 0.5, y + 0.3 + (b % 5) * 0.1, "laub", b))
                elif b < 108: BODEN.append((x + 0.5, y + 0.5, "nass", b))
            if geh[y, x] and kl[y, x] in WEGE and not zone(x, y):               # Wäsche über engen Gassen: links und rechts ein Haus, höchstens drei Felder breit
                l = x - 1; r = x
                while r < x + 4 and geh[y, r]: r += 1
                if not geh[y, l] and kl[y, l] == S.GEBAEUDE and r < x + 4 and kl[y, r] == S.GEBAEUDE and _z(x, y, "w") % 100 < 16 and not zone(l, y) and not zone(r, y):
                    out.append(("gruen:waescheleine", x - 0.1, y + 0.25, dict(nach=(r + 0.1, y + 0.4), seed=z)))
            if kl[y, x] == S.HOF and not geh[y, x] and not zone(x, y) and not (BURGBERG[0] <= x < BURGBERG[2] and BURGBERG[1] <= y < BURGBERG[3]):
                if geh[y + 1, x] or geh[y, x - 1] or geh[y, x + 1] or geh[y - 1, x]:   # Gartenmauer zur Gasse: unten die Ansicht, sonst die Krone von oben
                    MAUERN.append((x, y, bool(geh[y + 1, x]), bool(geh[y, x - 1]), bool(geh[y, x + 1]), bool(geh[y - 1, x]), _z(x, y, "m") % 1000))
                frei = not geh[y - 1:y + 2, x - 1:x + 2].any() and (kl[y - 1:y + 2, x - 1:x + 2] == S.HOF).all()                   # mitten im Garten: Bäume
                g = _z(x, y, "g") % 1000
                if frei and g < 60: out.append((("gruen:olive", "gruen:feige", "gruen:zypresse", "gruen:palme", "gruen:pinie", "gruen:oleander")[g % 6], x + 0.5, y + 0.5, dict(seed=g)))
    return out


DINGE += _klein()
BOOTE = {}
LICHT = [
    # Kathedrale: Laternen am Portal, die Turmuhr, Strahler am Turmfuß und an der Apsis
    (220.45, 98.2, "laterne", dict(farbe="warm", r=2.2)), (222.55, 98.2, "laterne", dict(farbe="warm", r=2.2)),
    (212.4, 93.9, "fenster", dict(farbe="weiss", b=16, h=16)), (212.4, 96.9, "laterne", dict(farbe="warm", r=3.4)), (214.8, 102.9, "laterne", dict(farbe="warm", r=3.0)),
    (226.0, 95.3, "laterne", dict(farbe="warm", r=3.0)),
    (223.9, 95.7, "fenster", dict(farbe="gelb", b=10, h=24)), (225.6, 94.35, "fenster", dict(farbe="orange", b=10, h=24)), (227.36, 92.96, "fenster", dict(farbe="gelb", b=10, h=24)),
    (229.1, 91.6, "fenster", dict(farbe="orange", b=10, h=24)),                                                          # bunte Fenster der Platzwand
    # Bischofspalast: Laternen am Portal
    (242.9, 92.2, "laterne", dict(farbe="warm", r=2.0)), (244.5, 92.2, "laterne", dict(farbe="warm", r=2.0)),
    # Burg: Baustrahler im Hof, orange Warnleuchten am Bauzaun, rotes Licht an der Kranspitze
    (247.0, 76.0, "laterne", dict(farbe="kalt", r=4.2)), (256.0, 72.0, "laterne", dict(farbe="kalt", r=3.6)),
    dict(x=225.4, y=68.2, art="feuer", farbe="orange", r=1.2, blink=1400), dict(x=222.4, y=74.0, art="feuer", farbe="orange", r=1.2, blink=1700),
    dict(x=225.6, y=79.3, art="feuer", farbe="orange", r=1.2, blink=1500), dict(x=239.4, y=58.9, art="feuer", farbe="rot", r=1.6, blink=2200),
    # Dachterrassen-Bar: Lichterketten und Leuchtschrift
    (311.2, 104.6, "kette", dict(nach=(318.4, 105.4), farbe="warm", ab="20:00", bis="03:00")), (311.4, 107.2, "kette", dict(nach=(318.2, 108.6), farbe="pink", ab="20:00", bis="03:00")),
    (318.4, 105.6, "kette", dict(nach=(320.6, 107.2), farbe="tuerkis", ab="20:00", bis="03:00")), (314.8, 104.2, "schrift", dict(farbe="tuerkis", b=34, h=9, ab="20:00", bis="03:00")),
    (319.0, 107.8, "kerze", dict(r=1.2)), (318.8, 100.6, "kette", dict(nach=(325.2, 100.2), farbe="pink", ab="20:00", bis="03:00")),
    (319.0, 103.4, "kette", dict(nach=(325.4, 102.6), farbe="warm", ab="20:00", bis="03:00")), (321.0, 101.6, "kerze", dict(r=1.2)), (323.4, 102.0, "kerze", dict(r=1.2)),
    # feines Lokal: Lichterkette über der Gasse
    (283.2, 88.2, "kette", dict(nach=(290.4, 90.6), farbe="warm")), (290.0, 88.6, "kerze", dict(r=1.0)), (286.5, 86.9, "schrift", dict(farbe="warm", b=26, h=7, r=2.2)),
    # Aussichten: je eine warme Leuchte an der Brüstung
    (238.0, 107.2, "laterne", dict(farbe="warm", r=2.4)), (190.0, 103.2, "laterne", dict(farbe="warm", r=2.4)), (220.0, 49.2, "laterne", dict(farbe="warm", r=2.4)),
    (246.5, 54.6, "laterne", dict(farbe="warm", r=2.4)),
]
WEG = []


def _hof(fenster, x0, y0, x1, y1):
    return fenster.maske("oben") & (fenster.klasse == S.HOF) & ~fenster.begehbar & fenster.rechteck(x0, y0, x1, y1)


def ZEICHNE(base, top, fenster):
    urs = (fenster.x0, fenster.y0)
    for x, y, art, s in BODEN:
        if fenster.drin(x, y, 1): VB.fleckchen(base, *fenster.px(x, y), int(round(x * 32)), int(round(y * 32)), art, s)
    # ---- Bewuchs der Höfe je Zone: Burgberg karg, Gärten üppig, sonst Töpfe und Beete im Hof
    alle = fenster.maske("oben") & (fenster.klasse == S.HOF) & ~fenster.begehbar
    if alle.any():
        berg = alle & fenster.rechteck(*BURGBERG)
        for a, b, c, d in ZONEN[:2]: berg &= ~fenster.rechteck(a, b, c, d)
        gart = np.zeros_like(alle)
        for g in GARTEN: gart |= alle & fenster.rechteck(*g)
        rest = alle & ~fenster.rechteck(*BURGBERG) & ~gart & ~fenster.rechteck(*ZONEN[2])
        if berg.any(): KG.bewuchs(base, top, berg, "hang", seed=61, ursprung=urs, dichte=0.7)
        if gart.any(): KG.bewuchs(base, top, gart, "garten", seed=62, ursprung=urs, dichte=1.25)
        if rest.any(): KG.bewuchs(base, top, rest, "garten", seed=63, ursprung=urs, dichte=0.7)
    # ---- Burg mit Kran und Bauzaun
    bx, by, bw, bh = BURG
    if fenster.drin(bx + 15.5, by + 9, 28):
        KM.burg(base, top, *fenster.px(bx, by), bw, bh, 5)
        VB.kran(base, top, *fenster.px(227.5, 69.5))
        VB.bauzaun(base, fenster.P([(226.6, 66.3), (225.4, 67.6), (225.4, 68.9), (223.5, 70.9), (222.4, 73.0), (222.4, 75.0), (224.4, 77.0), (225.5, 78.6), (225.6, 80.0), (228.5, 82.9)]), 2, tor=5)
    # ---- Bischofspalast, Kathedrale
    px, py, pw, ph = PALAST
    if fenster.drin(px + 7, py + 4, 14): KM.bischofspalast(base, top, *fenster.px(px, py), pw, ph, 2)
    VB.kathedrale(base, top, fenster)
    # ---- Gartenmauern zur Gasse, Katzenschälchen, Getränkekisten
    for x, y, unten, links, rechts, oben, s in MAUERN:
        if fenster.drin(x, y, 1): VB.gartenmauer(base, top, *fenster.px(x, y), unten, links, rechts, oben, s)
    for x, y, s in SCHALEN:
        if fenster.drin(x, y, 1): VB.schaelchen(base, *fenster.px(x, y), s)
    if fenster.drin(232.3, 87.4, 1): VB.schaelchen(base, *fenster.px(232.3, 87.4), 3)          # am Katzenplatz der Burg
    if fenster.drin(322, 102, 8):                                                              # Dachterrasse der Bar: Lounge unter Schirmen, Tresen, Kübel
        KG.terrasse(base, top, fenster.P([(320.2, 101.7), (322.2, 101.0), (324.1, 100.9), (321.3, 103.0), (323.5, 102.4)]), "lounge", 6, schirm="tuerkis")
        VB.tresen(base, *fenster.px(319.3, 100.4))
        for i, (x, y) in enumerate(((318.9, 102.6), (325.3, 101.6), (322.6, 99.9))): fenster.ding(base, top, "gruen:topf", x, y, pflanze=("palme", "boug", "oleander")[i], groesse="g", topf="kalk", seed=i)
    if fenster.drin(286.5, 87.7, 4):                                                           # feines Lokal: Front auf einem Stück Sandsteinwand am Türfeld 286 / 88
        x, y = fenster.px(285.5, 87.72)
        VB.wandstueck(base, x, y - 56, 64, 27)                                                # Obergeschoss aus Sandstein mit zwei Fenstern
        KH.front(base, top, x, y, 64, "fein", 3, farbe=C.WEINROT, wand="stein")
    for x, y, s in KISTEN:
        if fenster.drin(x, y, 1): VB.kisten(base, *fenster.px(x, y), s)
