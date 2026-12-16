"""Von Hand gesetzte Merkmale der Ibiza-Welt (Meter im Rahmen, siehe frame.py): Zonen, Zusatzflaechen, Gebaeude, Orte.
Koordinaten aus dem Luftbild abgelesen (nur als Vorlage), Namen aus der Recherche (docs/superpowers/research/)."""
import scene as S

# OSM-Gebaeude, die ersetzt oder nicht gezeichnet werden
DROP_BUILDINGS = set()
DROP_WAYS = set()
ROAD_WIDTH = {}
# zusaetzliche Gebaeude (Polygon ohne Schlusspunkt)
EXTRA_BUILDINGS = [
    [(18, -172), (34, -180), (42, -164), (26, -156)],        # Spa, Trakt 2
    [(-24, -176), (-12, -182), (-6, -170), (-18, -164)],     # Il Palazzo
    [(30, -150), (44, -156), (50, -144), (36, -138)],        # Junior Club
]
EXTRA_POOLS = [
    [(-31, -190), (-23, -194), (-19, -184), (-27, -180)],    # Aussenbecken am Spa
]
# grobe Zonen (Polygon, Klasse), nach den OSM-Zonen gezeichnet
ZONES = []
# Terrakotta-Deck um den Pool von White Island
WI_DECK = [(86, 24), (146, 24), (146, 110), (128, 116), (100, 116), (86, 110)]
# zusaetzliche Bodenflaechen: ("poly"|"line", Punkte, Klasse, Breite)
EXTRA_GROUND = []

# Gebaeude nach OSM-Nummer: style (palace, wi, white, tile, sand, wood), floors, saw (Richtung der Saegezahn-Balkone in Grad), name
BUILD = {
    360822374: dict(style="palace", floors=3, name="1000"),
    360822368: dict(style="palace", floors=4, saw=45, name="2000"),
    360822370: dict(style="palace", floors=4, saw=45, name="3000"),
    217428803: dict(style="palace", floors=4, saw=45, name="4000"),
    367058532: dict(style="palace", floors=3, saw=60, name="5000"),
    217428805: dict(style="white", floors=2, name="kongress"),
    222520313: dict(style="wood", floors=1, name="portofino"),
    117455824: dict(style="wi", floors=4, name="wi-haupt"),
    290484151: dict(style="wi", floors=4, name="9000"),
    290484152: dict(style="wi", floors=4, name="6000"),
    213801532: dict(style="tile", floors=1, name="nassau"),
    214634180: dict(style="tile", floors=1, name="tanit"),
    228434551: dict(style="white", floors=1, name="beachouse"),
    213811011: dict(style="tile", floors=3, name="nachbar", mat=False),
    214634179: dict(style="white", floors=1), 214634183: dict(style="white", floors=1), 214634184: dict(style="white", floors=1),
    367057347: dict(style="tile", floors=1, name="spa"),              # rotes Ziegeldach mit kleinem Becken = Zentropia (Hotelplan Nr. 9)
    367057360: dict(style="white", floors=1, name="dona-palazzo"),   # Hotelplan Nr. 14 + 15, ein Gebäude, ein Eingang
    367057348: dict(style="white", floors=1), 367057349: dict(style="white", floors=1, name="gym"), 367057353: dict(style="white", floors=1),
    367057482: dict(style="white", floors=1, name="kids"),
    367057362: dict(style="white", floors=1), 367057363: dict(style="white", floors=1),
    367058333: dict(style="white", floors=1),
    810280976: dict(style="wood", floors=1), 810280977: dict(style="white", floors=1), 810280978: dict(style="white", floors=1),
}
# Sportplaetze nach OSM-Nummer
PITCH = {367057339: "fussball", 367057340: "multi", 367057343: "tennis", 367057344: "tennis"}

# zusaetzliche Sportplaetze: (Art, Rechteck-Ecken)
EXTRA_PITCH = []

# Pools nach OSM-Nummer: rows = Abstaende der Liegenreihen vom Beckenrand (m), gap = Anteil Luecken, style, parasol
POOLS = {
    367058403: dict(name="palace", rows=(3.4, 6.6)),
    367058402: dict(name="ovalada", rows=(3.6, 6.8), beach=4.2, gap=0.45),
    367058404: dict(name="kinder", rows=(3.2,)),
    290510990: dict(name="wi", rows=(3.2, 6.2, 9.2), style="white"),
    290510991: dict(name="wi-klein", beds=False),
    367057358: dict(name="wasserpark", beds=False),
}

# Orte: (x, y, Name, Innenkarte oder None). Mit Innenkarte entsteht eine Tuer am naechsten begehbaren Feld an der Wand.
PLACES = [
    (-112, -138, "Rezeption Palace · Salinas · Piacere", "lobby-palace"),
    (-129, -116, "Lobby · Durchgang", "lobby-palace"),      # Innenecke am Pflaster, von Sebi im Bildschirmfoto eingezeichnet
    (-166, -172, "La Sal", "la-sal"),
    (-104, -106, "Shop", "shop"),
    (-116, -72, "Xtra Time", "xtra-time"),
    (-190, -88, "Flügel 2000", "wing-2000"),
    (-149, -106, "Flügel 2000 · Eingang", "wing-2000"),            # Einschnitt im Gebaeude, von Sebi eingekreist
    (-170, -28, "Pool Palace", None),
    (-176, 10, "Bossa", None),
    (-128, 6, "Flügel 3000", "wing-3000"),
    (-93, 21, "Ovalada", None),
    (-112, 55, "Kinderpool", None),
    (-98, 74, "Shake It!", None),
    (-58, 50, "Flügel 4000", "wing-4000"),
    (-160, 82, "Flügel 5000", "wing-5000"),
    (-123, 100, "Portofino", "portofino"),
    (-76, -98, "The Stage", None),
    (-56, -84, "Gavina", None),
    (-54, -38, "Kongresszentrum", "kongress"),
    (-12, 14, "Brücke", None),
    (13, -158, "La Doña · Il Palazzo", "dona-palazzo"),
    (0, -184, "Zentropia Spa", "spa"),
    (-24, -158, "Gym", "spa"),
    (24, -131, "Baby · Mini · Junior Club", "kids"),
    (31, -113, "Wasserpark", None),
    (44, -98, "Toni Go's Shack", None),
    (-66, -253, "Fußball", None),
    (-57, -237, "Multisport", None),
    (-30, -218, "Tennis", None),
    (40, -34, "Kreisel · Bus", None),
    (118, -6, "Rezeption White Island", "savina"),
    (140, 22, "Savina", None),
    (106, 22, "Sa Prunera", "sa-prunera"),
    (100, 40, "Sa Figuera", None),
    (88, 36, "First, Wine", "first-wine"),
    (172, 30, "Flügel 8000", "wing-8000"),
    (184, 40, "Shop White Island", "shop-wi"),
    (60, 30, "Flügel 7000", "wing-7000"),
    (166, 96, "Flügel 9000", "wing-9000"),
    (64, 96, "Flügel 6000", "wing-6000"),
    (115, 69, "Pool White Island", None),
    (112, 102, "Olivera", None),
    (206, 58, "Minigolf", None),
    (0, 96, "Tennis", None),
    (-18, 150, "Beachouse", "beachouse"),
    (98, 150, "Nassau Tanit", "nassau-tanit"),
    (186, 156, "Nassau Beach Club", "nassau"),
    (-250, -190, "Ses Salines", None),
]
START = (-72, -139)      # Vorfahrt der Lobby Palace: Ankunft mit dem Taxi
GOAL = (17, 172)         # Rettungsturm am Strand

# Felder von Hand sperren oder freigeben (Rechtecke in Metern)
BLOCK_RECTS = []
OPEN_RECTS = []

# Bodenflaechen, die zuletzt gezeichnet werden (auch ueber Strassen): ("poly", Punkte, Klasse, 0) | ("circle", (x, y, r), Klasse, 0) | ("line", Punkte, Klasse, Breite)
LATE_GROUND = [
    ("circle", (40.5, -34.5, 7.5), S.LAWN, 0),        # Insel im Kreisel
    ("circle", (-83, -146.5, 5.5), S.LAWN, 0),        # Insel im Vorplatz Palace
    ("line", [(-35, -7), (-27, -4), (2, 27), (9, 34)], S.DECK, 2.8),     # Holzbruecke ueber die Zufahrt
    ("line", [(86, 150), (86, 177)], S.DECK, 1.6), ("line", [(170, 154), (170, 183)], S.DECK, 1.6),   # Stege der Strandclubs
    ("line", [(-25, 140), (-25, 168)], S.DECK, 1.6),
]

import math as _m
import pal as _P
# einzeln gesetzte Objekte: dict(k=..., x, y in Metern, ...). Arten siehe props.py und structs.py
PROPS = [
    # Poolbars
    dict(k="barhut", x=-181, y=6, ang=0.5, sign=True),                                    # Bossa
    dict(k="barhut", x=-97, y=73, ang=0.2, size=4.0, stool=_P.TEAL, sign=True),           # Shake It!
    dict(k="barhut", x=114, y=105, ang=0, size=4.2, roof=(74, 70, 66), counter=(60, 56, 54), stool=_P.WH0, sign=True),   # Olivera
    # Bali-Betten am Pool Palace und an der Ovalada
    dict(k="balibed", x=-199, y=-34, ang=2.6), dict(k="balibed", x=-202, y=-28, ang=2.6), dict(k="balibed", x=-205, y=-22, ang=2.6),
    dict(k="balibed", x=-147, y=-14, ang=-0.5), dict(k="balibed", x=-144, y=-8, ang=-0.5),
    dict(k="balibed", x=-74, y=14, ang=0.2), dict(k="balibed", x=-73, y=21, ang=0.2), dict(k="balibed", x=-74, y=28, ang=0.2),
    # The Stage und Gavina
    dict(k="stage", x=-46, y=-80, ang=-0.86, r0=5.5, r1=30, span=96, crowd=0.3),
    dict(k="pergola", x=-52, y=-64, w=7, h=4, ang=0.5, col=_P.WH1, post=_P.WH3),
    # Bruecke
    dict(k="bridge", x=-12, y=11, pts=[(-35, -7), (-27, -4), (2, 27), (9, 34)], ox=-12, oy=11, w=2.8),
    # Kinderwelt
    dict(k="fishslide", x=25, y=-109), dict(k="playtower", x=37, y=-119), dict(k="mushroom", x=30, y=-113),
    dict(k="totem", x=19, y=-102, var=0), dict(k="totem", x=27, y=-100, var=2), dict(k="totem", x=41, y=-105, var=3), dict(k="totem", x=16, y=-112, var=1),
    dict(k="sail", x=46, y=-140, pts=[(-7, -7), (6, -8), (0, 5)], col=_P.YELLOW), dict(k="sail", x=50, y=-134, pts=[(-4, -4), (8, -2), (2, 8)], col=_P.BLUE),
    dict(k="pergola", x=22, y=-124, w=6, h=3.5, ang=0.3, col=_P.WH1, post=_P.WH3),
    # Minigolf
    dict(k="golf", x=198, y=44, ang=0.2, len=9, ob=1), dict(k="golf", x=209, y=49, ang=1.3, len=8, ob=2), dict(k="golf", x=199, y=55, ang=-0.3, len=10, ob=3),
    dict(k="golf", x=210, y=62, ang=0.9, len=8, ob=0), dict(k="golf", x=200, y=67, ang=0.1, len=9, ob=2), dict(k="golf", x=212, y=72, ang=1.5, len=6, ob=1),
    # Strand und Meer
    dict(k="daybed", x=-34, y=-186, ang=0.4), dict(k="daybed", x=-33, y=-181, ang=0.4), dict(k="parasol", x=-17, y=-190, R=16, var=1, kind="color1"),
    dict(k="lifeguard", x=17, y=170), dict(k="volley", x=-78, y=163, ang=0.05),
    dict(k="boat", x=70, y=252, ang=0.25, kind="yacht"), dict(k="boat", x=-160, y=258, ang=-0.2, kind="catamaran"), dict(k="boat", x=205, y=264, ang=3.0, kind="yacht"),
    dict(k="boat", x=-30, y=236, ang=0.6, kind="dinghy"), dict(k="boat", x=150, y=243, ang=-0.4, kind="jetski", wake=True), dict(k="boat", x=-230, y=246, ang=0.1, kind="jetski", col=_P.BLUE, wake=True),
    dict(k="boat", x=32, y=216, ang=0.3, kind="pedalo"), dict(k="boat", x=38, y=219, ang=-0.2, kind="pedalo", col=_P.RED), dict(k="boat", x=124, y=217, ang=1.2, kind="pedalo", col=_P.TEAL),
    dict(k="boat", x=-58, y=188, ang=0.1, kind="kayak"), dict(k="boat", x=-57, y=190, ang=0.1, kind="kayak", col=_P.YELLOW), dict(k="boat", x=-56, y=192, ang=0.1, kind="kayak", col=_P.BLUE),
    dict(k="boat", x=-110, y=222, ang=0.4, kind="kayak", col=_P.RED),
    # Vorfahrten, Kreisel, Bus
    dict(k="busstop", x=33, y=-17), dict(k="bus", x=49, y=-44, ang=0.6, col=(52, 110, 190), stripe=(236, 236, 232)), dict(k="bus", x=27, y=-53, ang=-1.0),
    dict(k="pergola", x=-93, y=-141, w=11, h=7, ang=0.35, col=_P.W1), dict(k="sign", x=-72, y=-158, w=30), dict(k="cart", x=-88, y=-133, ang=0.4), dict(k="car", x=-76, y=-146, ang=2.4, seed=5, kind="taxi"),
    dict(k="flag", x=-66, y=-152, col=_P.RED, band=_P.YELLOW), dict(k="flag", x=-63, y=-149, col=_P.BLUE), dict(k="flag", x=-60, y=-146, col=_P.WH0, band=_P.RED),
    dict(k="pergola", x=118, y=-17, w=10, h=5, ang=0, col=_P.WH1, post=_P.WH3), dict(k="sign", x=100, y=-17, w=24, col=(214, 196, 160)), dict(k="cart", x=128, y=-19, ang=0.0),
    dict(k="flag", x=134, y=-19, col=_P.RED, band=_P.YELLOW), dict(k="flag", x=137, y=-19, col=_P.BLUE),
    dict(k="crown", x=40.5, y=-34, R=30, var=2, kind="olive", trunk=True), dict(k="bush", x=37, y=-31, R=10, var=1, flower=_P.PINK), dict(k="bush", x=44, y=-31, R=10, var=3, flower=_P.RED),
    dict(k="crown", x=-83, y=-146, R=26, var=4, kind="olive", trunk=True), dict(k="bush", x=-86, y=-144, R=9, var=2, flower=_P.PAPER),
    # White Island: Segel ueber Sa Figuera und First, Wine
    dict(k="sail", x=102, y=39, pts=[(-7, -6), (7, -6), (7, 6), (-7, 6)], col=_P.WH0),
    dict(k="sail", x=88, y=34, pts=[(-5, -6), (5, -6), (0, 5)], col=_P.WH0), dict(k="sail", x=88, y=44, pts=[(-5, -4), (5, -4), (0, 6)], col=_P.WH0),
]
# Liegen- und Bettenfelder: rect (x0, y0, x1, y1), ang (Grad, Drehung des Rasters), sx/sy Abstand, kind bed|daybed|balibed, parasol
BEDFIELDS = [
    dict(rect=(66, 151, 106, 176), kind="daybed", sx=3.0, sy=3.1, aisle=1.4, gap=0.04, jit=0.1, face=90),
    dict(rect=(140, 155, 200, 183), kind="daybed", sx=3.0, sy=3.1, aisle=1.4, gap=0.04, jit=0.1, face=90),
    dict(rect=(-46, 141, -4, 166), kind="daybed", sx=3.2, sy=3.2, gap=0.06, jit=0.1, face=90, args=dict(pillow=(214, 196, 160))),
    dict(rect=(-160, 168, -100, 186), kind="bed", sx=1.6, sy=5.6, gap=0.2, face=-90, parasol="white", parasol_every=2, pr=13, occ=0.6),
    dict(rect=(-200, 24, -184, 46), kind="bed", sx=3.4, sy=4.4, gap=0.5, face=-70, parasol="white", parasol_every=1, pr=15, jit=1.2, turn=1.2),
]
# Terrassen: rect, sx/sy, table (Argumente fuer sprites.table), parasol
TERRACES = [
    dict(rect=(-8, -150, 5, -143), sx=3.4, sy=3.4, table=dict(chairs=4, cloth=_P.WH0, chair=_P.WH0)),                          # Il Palazzo, Pergola-Terrasse
    dict(rect=(-193, -199, -171, -151), sx=4.4, sy=4.6, parasol="white", pr=19, stagger=True, table=dict(chairs=4)),          # La Sal, Blick auf die Salinen
    dict(rect=(-146, 114, -102, 121), sx=3.2, sy=3.2, table=dict(chairs=4, top=(120, 92, 62), chair=(40, 40, 46))),            # Portofino
    dict(rect=(-128, -63, -106, -58), sx=3.4, sy=3.4, table=dict(chairs=3, top=(150, 110, 70), chair=(110, 40, 50))),          # Xtra Time draussen
    dict(rect=(-58, -68, -46, -60), sx=3.2, sy=3.2, table=dict(chairs=3, top=_P.WH0, chair=(150, 150, 70)), ang=28),           # Gavina
    dict(rect=(96, 34, 108, 44), sx=3.0, sy=3.2, table=dict(chairs=4, top=_P.WH0, chair=_P.YELLOW)),                           # Sa Figuera
    dict(rect=(84, 29, 92, 48), sx=3.4, sy=3.4, table=dict(chairs=2, cloth=_P.WH0, chair=(170, 130, 80))),                     # First, Wine
    dict(rect=(86, 145, 110, 148), sx=3.2, sy=3.0, table=dict(chairs=4, top=(170, 130, 80))),                                  # Nassau Tanit
    dict(rect=(176, 152, 198, 154), sx=3.2, sy=3.0, table=dict(chairs=4, top=(170, 130, 80))),
]
# parkende Autos entlang von Linien: line ((x0, y0), (x1, y1)), turn (Grad zur Linie), step, fill
CARROWS = [
    dict(line=((54, -23.6), (256, -21.6)), turn=90, step=2.7, fill=0.85),
    dict(line=((43, -142), (99, -57)), turn=90, step=2.7, fill=0.8),
    dict(line=((51, -147), (100, -73)), turn=90, step=2.7, fill=0.7),
]
WALLS = []
BEACH_DENSITY = 1.0

# Glasdaecher (Polygon in Metern, am Boden gemessen; der Renderer hebt sie aufs Dach)
ROOF_GLASS = [
    [(-112, -150), (-98, -144), (-104, -130), (-118, -136)],     # Atrium der Lobby Palace
    [(-134, -120), (-128, -117), (-132, -108), (-138, -111)],
    [(120, 0), (136, 0), (136, 10), (120, 10)],                  # Halle White Island
]
