"""Viertel „mauer“ der Stadtkarte: der Mauerring selbst, die Bollwerke Sant Joan, Sant Pere, Sant Jaume, Sant Jordi, Portal Nou, die Hänge außen (Es Soto, Parc Reina Sofia), das Meer links und oben.
Felder x 0–434 / y 0–234. Karte der Viertel: python tools/stadt/viertel.py datei.png · Anleitung mit allen Bausteinen: tools/stadt/NOTES.md

Diese Datei gehört dem Viertel-Agenten. Das Gerüst (render.py) hat das Viertel schon nach Regeln bebaut; hier steht, was davon abweicht und was
dazukommt. Alles ist freiwillig: Was fehlt, gilt als leer. KOORDINATEN SIND FELDER DER KARTE (Kommazahlen erlaubt, x.5 = Feldmitte, 32 Pixel je
Feld); Längen und Größen der Bausteine bleiben Pixel. Nur im eigenen Viertel zeichnen (DINGE außerhalb entfallen mit einer Meldung).

Ansehen:   python tools/stadt/bake.py viertel mauer datei.png [zoom]        das ganze Viertel (Vorgabe zoom 0.5, außerhalb abgedunkelt)
           python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan]     Ausschnitt in Feldern; „plan“ blendet Gitter, Orte, Plätze, Hausnummern ein
Nachsehen: python tools/stadt/bake.py haeuser mauer      Häuser: Kennung, Felder, Fläche, was die Regeln gewählt haben
           python tools/stadt/bake.py plaetze mauer      Parzellen, Liegeplätze und alle Stellen des Plans im Viertel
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
    je Liegeplatz „<ort>:<nummer>“ (Liste: bake.py plaetze mauer); laenge in Metern, dx/dy in Pixeln, alles Weitere geht an k_hafen.boot.
def ZEICHNE(base, top, fenster):   freies Zeichnen, zuletzt. fenster: tools/stadt/render.py, Klasse Fenster.
    x, y = fenster.px(241.5, 172.0)                    Feld -> Bildpixel; fenster.P([(x, y), …]) für Listen; fenster.pm(x, y) aus Metern
    if not fenster.drin(241.5, 172.0): return          liegt die Stelle im Ausschnitt (oder bis 5 Felder daneben)? Sonst nichts tun: spart Zeit
    fenster.ding(base, top, "mauern:kanone", 162.5, 195.5, richtung=90)      ein Baustein wie in DINGE
    KH.haus(base, top, fenster.P([(230, 100), (236, 100), (236, 106), (230, 106)]), 3, "stein", seed=1)     jeder Baustein direkt (Pixel!)
    fenster.maske("mauer"), fenster.begehbar, fenster.klasse, fenster.hoehe, fenster.rechteck(x0, y0, x1, y1)     Masken je Pixel (numpy)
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
    bewuchs-gruen, bewuchs-fels. Was eine Regel wo setzt: bake.py plaetze mauer (Abschnitt „Regeln“).

Feste Regel: Wo ein Feld begehbar ist, steht nichts Festes mitten darauf. Festes gehört an die Hauswand, auf nicht begehbare Felder (Hof, Grün,
Hang), auf Feldecken (ganzzahlige Koordinaten: Masten, Stämme, Poller) oder an eine Stelle des Plans (Bank am Sitzplatz, Tisch am Sitzplatz)."""
# Was dieses Viertel von Hand bekommt (Stand 26.12.2026; Bausteine dafür in v_mauer_wand.py):
#   Ring       Wo die Wand vom Betrachter weg zeigt (Süden, Westen, Osten), malt W.rueckseite die Mauer in der Aufsicht: Brüstung nach außen
#              verbreitert, Scharten alle 96 Pixel, Kordon, geböschte Wand mit Quaderlagen, Wasserfahnen und Moos, Schattenfuge am Fuß. Die sichtbaren
#              Wände (Norden) zeichnet das Gerüst; hier kommen nur Scharten (STIL), Flutlicht am Fuß und ein baumfreies Vorfeld dazu.
#   Tore       Über Portal Nou und den drei Tunneln läuft die Mauer in top weiter (W.tore): Wer durchgeht, verschwindet darunter.
#   Bollwerke  Plattenband hinter jeder Brüstung (W.bankett), Mastlaternen an Feldecken (W.laternen), Fahnen, Windrosen, Grasbüschel;
#              Sant Jaume: Kugelstapel neben den Geschützen und das Treppenhaus des Museums über dem Türfeld 335 / 50 (W.kasematte).
#   Hänge      Bewuchs in Zonen statt nach Regel: Gürtel aus Agaven und Kakteen am Mauerfuß, trockener Graben vor der Westfront, Pinienhaine
#              (nach Luftbild und Rauschen), karge Macchia, Felsnasen, Parks mit Pinien, Oliven, Zypressen. Trampelpfade als heller Schotter.
#   Park       Parc Reina Sofia vor dem Portal Nou: grauer Platz, rotes Feld, runde Bühne mit blauer Scheibe (Luftbild), Platanen in Baumscheiben.
#   Meer       Felsen und Schaum vor der Küste (W.kueste), Boote vor Anker, Fähre, Bojen.
#   Neustadt   Geschosse, Putz und Dach für die Häuser am rechten Rand; der lange Bau über dem Park ist ein Haus mit Ziegeldach (Luftbild).
# Erfunden: Treppenhaus des Museums (Lage folgt der Tür des Plans, in echt liegt der Eingang in den Kasematten), Banner und Tafel daran, Windrosen,
#   Fahnen, Laternen und Flutlicht (Lage), Lichterketten und Baumring im Park, alle Boote und Bojen, Felsen im Wasser und im Hang (Rauschen).
# Nahtfest: geprüft mit bake.naht an 16 Stellen des Viertels. KB.streue("moos") hier nicht verwenden (rechnet in Fensterpixeln).
import numpy as np
import scene as S, k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM      # noqa: F401  (für ZEICHNE)
import v_mauer_wand as W

RING = 47854892
STIL = dict(
    geschosse=(2, 4), stile=("weiss", "sand", "kalk", "ocker", "weiss", "lachs"),
    mauer={RING: dict(scharten=96, bewuchs=0.9), 607136381: dict(scharten=96, bewuchs=0.9), 1057717422: dict(bewuchs=1.0), 173543030: dict(bewuchs=0.8)},
    bewuchs={"hang": None, "gruen": None, "fels": None},          # der Bewuchs des Viertels kommt aus ZEICHNE (Zonen)
    boden={"pfad": "geroell"},                                    # Trampelpfade von Es Soto: heller Schotter, damit man sie am Hang findet
    flaechen=[(354, 78, 396, 118, "platz_grau", "platz"), (364, 90, 386, 106, "platz_rot", "platz")],      # Parc Reina Sofia: Festplatz vor dem Portal Nou
    haus={
        359847238: dict(geschosse=1, stil="kalk", dach="flach", dachzeug=["antenne"], seed=5),                      # Finca am Hang von Es Soto
        1287431837: dict(geschosse=1, stil="sand", dach="ziegel", dachzeug=False),                                   # Wärterhaus am Fuß von Sant Pere
        324010855: dict(geschosse=3, stil="ocker", dach="ziegel", seed=2),                                           # Jugendzentrum
        323323035: dict(geschosse=2, stil="lachs", dach="ziegel", seed=4), 323323036: dict(geschosse=3, stil="weiss", dach="terrasse"),
        322863248: dict(reihe=False, geschosse=2, stil="sand", dach="ziegel", dachzeug=False, seed=3),                # der lange Bau über dem Park (Luftbild: ein Haus, Ziegeldach)
        322852666: dict(reihe=dict(breite=(96, 160), geschosse=(3, 4), stile=("ocker", "weiss", "lachs", "sand"))),
        322852669: dict(reihe=dict(breite=(96, 144), geschosse=(3, 4), stile=("weiss", "sand", "himmel"))),
        203144016: dict(reihe=dict(breite=(96, 160), geschosse=(3, 5), stile=("sand", "ocker", "weiss", "lachs"))),
        322852668: dict(geschosse=3, stil="weiss", dach="terrasse"), 324009367: dict(reihe=dict(breite=(80, 128), geschosse=(3, 4), stile=("weiss", "ocker"))),
        323322246: dict(reihe=dict(breite=(96, 144), geschosse=(2, 4), stile=("weiss", "kalk", "sand", "lachs"))),
        324021213: dict(reihe=dict(breite=(96, 144), geschosse=(2, 3), stile=("weiss", "ocker", "sand"))),
        323770949: dict(reihe=dict(breite=(96, 144), geschosse=(3, 4), stile=("sand", "weiss", "lachs"))),
        324010950: dict(reihe=dict(breite=(96, 128), geschosse=(2, 3), stile=("weiss", "kalk"))),
        324017192: dict(geschosse=1, stil="weiss", dach="ziegel"), 324021214: dict(geschosse=2, stil="ocker", dach="ziegel"),
        324016983: dict(geschosse=2, stil="sand", dach="terrasse"), 324078053: dict(geschosse=2, stil="weiss", dach="ziegel"),
        323323146: dict(geschosse=2, stil="kalk", dach="flach"), 323323038: dict(geschosse=2, stil="weiss", dach="terrasse"),
        323323037: dict(geschosse=1, stil="blausockel", dach="flach"), 323322893: dict(geschosse=2, stil="sand", dach="ziegel"),
        323322894: dict(geschosse=2, stil="weiss", dach="flach"), 324078655: dict(geschosse=2, stil="lachs", dach="ziegel"),
    },
)
FRONTEN = {}
# Boote vor Anker in der Bucht unter der Ostmauer, Bojen der Badezone, Dinge auf den Bollwerken (alle an Feldecken oder an der Brüstung)
DINGE = [
    ("hafen:segel", 96.0, 150.0, dict(lage="links", dreh=-14, seed=3)), ("hafen:segel-ketsch", 62.0, 96.0, dict(lage="oben", dreh=20, seed=5)),
    ("hafen:katamaran", 112.0, 60.0, dict(lage="rechts", dreh=-8, seed=2)), ("hafen:llaut", 124.0, 176.0, dict(lage="unten", dreh=24, seed=7)),
    ("hafen:motor", 40.0, 190.0, dict(lage="rechts", dreh=10, seed=4)), ("hafen:segel-holz", 78.0, 206.0, dict(lage="links", dreh=6, seed=9)),
    ("hafen:super-sport", 30.0, 40.0, dict(lage="unten", dreh=-30, seed=6)), ("hafen:motor-offen", 118.0, 122.0, dict(lage="oben", dreh=-20, seed=8)),
    ("hafen:llaut", 104.0, 18.0, dict(lage="rechts", dreh=12, seed=11)), ("hafen:schlauch", 131.0, 143.0, dict(lage="links", dreh=30, seed=2)),
    ("hafen:faehre-schnell", 58.0, 162.0, dict(lage="unten", dreh=-28, seed=1)), ("hafen:super-klassik", 84.0, 44.0, dict(lage="links", dreh=8, seed=3)),
    ("hafen:segel", 20.0, 78.0, dict(lage="oben", dreh=-10, seed=12)), ("hafen:katamaran", 30.0, 150.0, dict(lage="links", dreh=14, seed=5)),
    ("hafen:segel-ketsch", 100.0, 216.0, dict(lage="rechts", dreh=-6, seed=8)), ("hafen:motor", 136.0, 82.0, dict(lage="oben", dreh=12, seed=9)),
    ("hafen:llaut", 14.0, 206.0, dict(lage="rechts", dreh=-12, seed=3)), ("hafen:segel-holz", 70.0, 128.0, dict(lage="unten", dreh=16, seed=4)),
    ("hafen:polizei", 38.0, 226.0, dict(lage="rechts", dreh=6, seed=1)), ("hafen:schlauch", 128.0, 30.0, dict(lage="oben", dreh=-24, seed=6)),
    ("hafen:boje-gelb", 120.0, 100.0), ("hafen:boje-gelb", 124.0, 132.0), ("hafen:boje-gelb", 128.0, 160.0), ("hafen:boje-gelb", 112.0, 204.0),
    ("hafen:boje-fest", 92.5, 151.0), ("hafen:boje-fest", 60.5, 98.0), ("hafen:boje-rot", 20.0, 120.0), ("hafen:boje-gruen", 24.0, 222.0),
    # Parc Reina Sofia: Lichterketten zwischen den Platanen (die runde Bühne zeichnet ZEICHNE)
    ("gruen:lichterkette", 367.0, 106.6, dict(nach=(375.0, 106.2), bunt=True)), ("gruen:lichterkette", 375.0, 106.2, dict(nach=(383.0, 106.6), bunt=True)),
    # Portal Nou: Wegweiser und Laterne am äußeren Mundloch (Feldecken am Rand des Wegs)
    ("gruen:wegweiser", 374.0, 117.0, dict(n=2, seed=3)), ("gruen:laterne", 370.0, 117.0, dict(typ="mast", seed=5)),
    # Windrosen in der Mitte der Bollwerke (flach)
    ("boden:rosette", 271.5, 35.5, dict(r=44, z=-1)), ("boden:rosette", 336.0, 60.5, dict(r=40, z=-1)), ("boden:rosette", 376.5, 127.5, dict(r=40, z=-1)),
    ("boden:rosette", 280.5, 196.5, dict(r=40, z=-1)),                                      # bau: Sant Joan
]
# Auf den Bollwerken, nach dem Plattenband gezeichnet (ZEICHNE), alle an Feldecken: Kugelstapel neben den Geschützen von Sant Jaume, Fahnen
BOLLWERK = [
    ("mauern:kugelstapel", 343.0, 59.0, dict(n=3)), ("mauern:kugelstapel", 340.0, 56.0, dict(n=4)), ("mauern:kugelstapel", 337.0, 54.0, dict(n=3)),
    ("mauern:kugelstapel", 332.0, 53.0, dict(n=2)), ("mauern:fahnenmast", 345.0, 60.0, dict(fahne="streifen")),
    ("mauern:fahnenmast", 272.0, 27.0, dict(fahne="streifen", seed=2)), ("mauern:fahnenmast", 392.0, 138.0, dict(fahne="rot", seed=3)),
    ("mauern:fahnenmast", 286.0, 201.0, dict(fahne="streifen", seed=4)),
    # bau: Sant Joan war bis auf Laternen, Fahne und Fernrohr leer; Kugelstapel, Tafel und Sonnenuhr an Feldecken hinter der Brüstung
    ("mauern:kugelstapel", 266.0, 196.0, dict(n=3)), ("mauern:kugelstapel", 273.0, 198.0, dict(n=4)), ("mauern:kugelstapel", 281.0, 200.0, dict(n=3)),
    ("mauern:kugelstapel", 296.0, 193.0, dict(n=2)), ("mauern:infotafel", 288.0, 199.0, dict(art="pult")), ("mauern:sonnenuhr", 277.0, 195.0, {}),
]
BOOTE = {}
LICHT = [(370.0, 117.0 - 58 / 32), (367.0, 106.6, "kette", dict(nach=(375.0, 106.2), farbe="warm")), (375.0, 106.2, "kette", dict(nach=(383.0, 106.6), farbe="warm"))]
WEG = []

GUERTEL = [("agave", 3), ("agave", 0.35, {"bluete": True}), ("kaktus", 2.2, {"typ": "feige"}), ("kaktus", 0.8, {"typ": "saeule"}), ("gras", 3.5), ("zwergpalme", 1),
           ("strauch", 1.4, {"typ": "thymian"}), ("strauch", 0.8, {"typ": "lentisk"})]
GARTEN = [("oleander", 2), ("strauch", 2, {"typ": "rosmarin"}), ("agave", 1.2), ("zwergpalme", 1.5), ("gras", 2), ("strauch", 1, {"typ": "zistrose"})]
KARG = [("gras", 5), ("strauch", 2, {"typ": "thymian"}), ("strauch", 1.5, {"typ": "rosmarin"}), ("strauch", 1.2, {"typ": "ginster"}), ("strauch", 1, {"typ": "zistrose"}),
        ("strauch", 1.2, {"typ": "lentisk"}), ("agave", 0.7), ("kaktus", 0.5, {"typ": "feige"}), ("zwergpalme", 0.8), ("olive", 0.25, {"R": 22})]
PINIEN = [("pinie", 4, {"R": 46}), ("pinie", 3, {"R": 34}), ("strauch", 2, {"typ": "lentisk"}), ("gras", 2), ("strauch", 1, {"typ": "ginster"}), ("olive", 0.6, {"R": 30})]
PARK = [("pinie", 2.5, {"R": 46}), ("olive", 2, {"R": 30}), ("zypresse", 1.2), ("palme", 1, {"R": 40}), ("oleander", 2.5), ("strauch", 1.5, {"typ": "rosmarin"}), ("feige", 0.6)]


def ZEICHNE(base, top, fenster):
    import render as R
    fe = fenster; ur = (fe.x0, fe.y0)
    mein = fe.maske("mauer")
    if not mein.any(): return
    Y, X = np.mgrid[fe.y0:fe.y0 + fe.h:8, fe.x0:fe.x0 + fe.w:8]
    wolke = np.repeat(np.repeat(KM.K.N.fbm(X, Y, 420, 33), 8, 0), 8, 1)[:fe.h, :fe.w]       # grobe Flecken: wo Pinien stehen, wo der Hang kahl ist
    FY = (np.arange(fe.h)[:, None] + fe.y0) / 32.0; FX = (np.arange(fe.w)[None, :] + fe.x0) / 32.0
    innen = np.repeat(np.repeat(R._zellen(fe, S.ring_innen()), 4, 0), 4, 1)
    natur = mein & ~fe.begehbar & ~innen & np.isin(fe.klasse, W.NATUR)
    front = W.front(fe)
    # ---- der Ring von oben, wo die Wand nicht zum Betrachter zeigt; Plattenband hinter jeder Brüstung
    wand, guertel = W.rueckseite(base, fe, natur & ~front)
    graben = guertel & natur & (fe.klasse == S.HANG) & fe.rechteck(338, 62, 376, 124)        # trockener Graben vor der Westfront (dort liegt der Parc Reina Sofia)
    if graben.any():
        KM.graben(base, graben, 3, fe.hoehe, ur)
        W.rueckseite(base, fe, graben)                                                       # der Schatten am Mauerfuß fällt auch in den Graben
    guertel |= W.vorfeld(fe)
    rest = natur & (fe.klasse == S.MAUER) & ~wand & ~front
    if rest.any(): KB.fuelle(base, rest, "hang", R.SEED, fe.hoehe, fe.x0, fe.y0)
    W.bankett(base, fe, mein & fe.begehbar & np.isin(fe.klasse, (S.BOLLWERK, S.MAUERKRONE)))
    bol = mein & fe.begehbar & (fe.klasse == S.BOLLWERK)
    if bol.any(): KG.streue(base, top, bol, [("gras", 1)], 21, 80, ur, rand=10)                  # Grasbüschel in den Fugen (bleiben begehbar); KB.streue("moos") rechnet in Fensterpixeln und gäbe Nähte
    # ---- Meer: Felsen und Schaum vor der Küste
    W.kueste(base, fe, mein & (fe.klasse == S.WASSER))
    # ---- Bewuchs in Zonen: Gürtel aus Agaven und Kakteen am Mauerfuß, Pinien am Südhang, karge Macchia, Park
    frei = mein & ~fe.begehbar & ~wand & ~front
    frei &= ~fe.rechteck(237.0, 172.0, 246.0, 177.4)                                         # bau: vor dem Torbau des Portal de ses Taules wächst nichts (Kakteen deckten die rechte Nische)
    g = guertel & frei & np.isin(fe.klasse, (S.HANG, S.MAUER, S.FELS))
    if g.any(): KG.streue(base, top, g, GUERTEL, 11, 28, ur, rand=5)
    gg = guertel & frei & (fe.klasse == S.GRUEN)
    if gg.any(): KG.streue(base, top, gg, GARTEN, 12, 34, ur, rand=5)
    hang = frei & ~innen & ~guertel & np.isin(fe.klasse, (S.HANG, S.MAUER))
    nase = W.felsnasen(base, fe, hang & (wolke < 0.5))                                  # Felsnasen im kahlen Hang
    hang &= ~nase
    hain = ((FX > 350) & (FX < 376) & (FY > 44) & (FY < 82)) | ((FX > 322) & (FX < 364) & (FY < 30)) | ((FX > 216) & (FX < 256) & (FY > 3) & (FY < 23))   # Pinienhaine laut Luftbild
    pin = hang & ((wolke > 0.56) | hain) & (FX > 150)
    if pin.any(): KG.streue(base, top, pin, PINIEN, 13, 58, ur, rand=8)
    karg = hang & ~pin
    if karg.any(): KG.streue(base, top, karg, KARG, 14, 34, ur, rand=5)
    park = frei & ~guertel & (fe.klasse == S.GRUEN)
    if park.any(): KG.streue(base, top, park, PARK, 15, 60, ur, rand=8)
    fels = frei & ~guertel & (fe.klasse == S.FELS)
    if fels.any(): KG.bewuchs(base, top, fels, "fels", R.SEED + 6, ur)
    m = mein & innen & ~fe.begehbar & np.isin(fe.klasse, (S.HANG, S.GRUEN, S.FELS))
    if m.any(): KG.bewuchs(base, top, m, "hang", R.SEED + 6, ur)
    # ---- Sant Jaume: Eingang zum Museum (Tür stadt-museum auf Feld 335 / 50)
    if fe.drin(336, 50, 8): W.kasematte(base, top, fe, 333.0, 338.0, 51.0, 335.0)
    # ---- Parc Reina Sofia: Platanen in Baumscheiben rings um das rote Feld; Mauer über den Toren
    W.rundbuehne(base, fe, 375.0, 98.0)
    for cx, cy in W.platzbaeume(363, 89, 387, 107):
        if fe.drin(cx, cy, 6): fe.ding(base, top, "gruen:platane", cx, cy, scheibe="rost", seed=cx * 3 + cy)
    W.tore(top, fe, mein)
    for name, x, y, opt in sorted(BOLLWERK, key=lambda e: e[2]):
        if fe.drin(x, y, 6): fe.ding(base, top, name, x, y, **opt)
    # ---- Licht: Laternen auf Bollwerken und Wehrgang, Strahler am Fuß der Mauer
    for cx, cy in W.laternen():
        if fe.drin(cx, cy, 4) and not (331 <= cx <= 340 and cy <= 53):          # nicht vor der Tür des Museums
            fe.ding(base, top, "gruen:laterne", cx, cy, typ="mast", seed=cx * 7 + cy)
            fe.leuchte(cx, cy - 58 / 32, "laterne", "warm", r=3.2)
    W.flutlicht(fe)
