"""Von Hand gesetzte Merkmale der Ibiza-Welt (Meter im Rahmen, siehe frame.py): Zonen, Zusatzflaechen, Gebaeude, Orte.
Koordinaten aus dem Luftbild abgelesen (nur als Vorlage), Namen aus der Recherche (docs/superpowers/research/)."""
import scene as S

# OSM-Gebaeude, die ersetzt oder nicht gezeichnet werden
DROP_BUILDINGS = set()
DROP_WAYS = set()
DROP_POOLS = {290510991, 290510990,          # im Orthofoto (PNOA) kein zweites Becken suedlich des Pools White Island: dort stehen Liegen
              367057358}                     # Kinderpool: der OSM-Umriss ist eckig, in echt zwei runde Buchten (unten als EXTRA_POOLS)
import math as _m0


def _lobes(circles, n=40):
    """Umriss zusammenhaengender Kreise (x, y, r) als Polygon: Randpunkte, die in keinem anderen Kreis liegen, um die Mitte sortiert."""
    pts = []
    for i, (cx, cy, r) in enumerate(circles):
        for k in range(n):
            a = 2 * _m0.pi * k / n; x, y = cx + r * _m0.cos(a), cy + r * _m0.sin(a)
            if all(j == i or _m0.hypot(x - ox, y - oy) >= orr for j, (ox, oy, orr) in enumerate(circles)): pts.append((round(x, 2), round(y, 2)))
    wx = sum(c[0] * c[2] for c in circles) / sum(c[2] for c in circles); wy = sum(c[1] * c[2] for c in circles) / sum(c[2] for c in circles)
    return sorted(pts, key=lambda q: _m0.atan2(q[1] - wy, q[0] - wx))


def _box(cx, cy, hl, hw, ux, uy):
    """Rechteck um (cx, cy): halbe Laenge hl entlang (ux, uy), halbe Breite hw quer dazu; Ecken relativ zur Mitte (fuer sail)."""
    n = _m0.hypot(ux, uy); ux, uy = ux / n, uy / n
    return [(round(a * hl * ux - b * hw * uy, 2), round(a * hl * uy + b * hw * ux, 2)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
ROAD_WIDTH = {}
# zusaetzliche Gebaeude (Polygon ohne Schlusspunkt)
# v28: Wirtschaftshof und Kinderwelt nach dem Orthofoto (PNOA) und dem Hotelplan neu: Die frueheren Grossbauten „Spa, Trakt 2“ und
# „Junior Club“ gab es so nicht (dort stehen ein Schattennetz und ein Lagerhof); dafuer fehlten Schuppenzeile, Flachbau und Personalhaeuser.
EXTRA_BUILDINGS = [
    [(18, -171), (28, -176), (33, -165), (23, -160)],        # Anbau oestlich von La Doña / Il Palazzo
    [(-24, -176), (-12, -182), (-6, -170), (-18, -164)],     # Il Palazzo
    [(8, -186.5), (36, -172.5), (34, -168.5), (6, -182.5)],  # Schuppenzeile an der Nordmauer
    [(18.5, -153.5), (23, -151.5), (20.5, -146), (16, -148)],  # heller Flachbau neben La Doña
    [(4, -131), (12.5, -135), (16.5, -127), (8, -123)],      # kleine Haeuser westlich des Kinderclubs
    [(20, -145), (30, -149.5), (33, -143.5), (23, -139)],    # Haeuserzeile noerdlich des Kinderclubs
]
EXTRA_POOLS = [
    # v29 Aussenbecken Zentropia: EIN geschwungenes Becken (Rundgang-Panoramen des Hotels: Wasser laeuft um eine Deck-Halbinsel), im Orthofoto
    # obere Bucht, Engstelle, grosses unteres Becken. Vorher zwei getrennte Kreise (Sebi: „warum sind da 2 Aussenpools“).
    [(-27.2, -188.0), (-27.7, -189.6), (-27.2, -191.3), (-26.0, -192.3), (-24.7, -192.6), (-23.3, -192.3), (-22.2, -191.3), (-21.7, -189.6),
     (-22.2, -188.0), (-23.0, -187.0), (-23.0, -185.0), (-22.6, -183.6), (-21.9, -182.4), (-21.7, -180), (-21.7, -177), (-22.3, -175.3),
     (-23.6, -174.5), (-26, -174.3), (-28.6, -174.5), (-29.9, -175.3), (-30.4, -177), (-30.4, -180), (-30.1, -182.2), (-29, -183.1),
     (-26.5, -183.3), (-25.6, -184.6), (-25.6, -186.4), (-26.3, -187.2)],
    # Pool White Island: Schluesselloch-Form aus dem Orthofoto (runder Kopf links oben, langer Koerper, rundes Ende)
    [(107.5, 48), (112, 49.5), (114.5, 53.5), (115.2, 57), (117, 60.3), (123.5, 61), (123.5, 82), (122, 86), (118, 88.5), (113, 89), (108.5, 87),
     (106.5, 83), (106, 65), (104.5, 61.5), (101.5, 58), (101, 54), (103, 50)],
    _lobes([(26, -112.5, 6.7), (34.8, -115, 4.6)]),          # Kinderpool: grosse und kleine runde Bucht (Orthofoto, Hotelplan „E“)
    # v30 Wasserbecken zwischen Zentropia (Ziegeldach) und La Doña / Il Palazzo: im Orthofoto zwei hellblaue Flaechen, von Sebi als die
    # Becken bestaetigt (19.12.2026); dazwischen ein gepflasterter Steg. Kein Foto vom Boden: Form nur aus dem Orthofoto.
    [(-9.9, -178.3), (-6.2, -178.3), (-6.2, -179.6), (-4.0, -179.6), (-4.0, -172.2), (-9.9, -171.9)],
    [(-0.8, -177.8), (3.4, -177.8), (8.2, -176.3), (8.0, -170.8), (-0.8, -171.4)],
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
    222520313: dict(style="white", floors=1, name="portofino"),
    117455824: dict(style="wi", floors=4, name="wi-haupt"),
    290484151: dict(style="wi", floors=4, name="9000"),
    290484152: dict(style="wi", floors=4, name="6000"),
    213801532: dict(style="tile", floors=1, name="nassau"),
    214634180: dict(style="tile", floors=1, name="tanit"),
    228434551: dict(style="white", floors=1, name="beachouse"),
    213811011: dict(style="tile", floors=3, name="nachbar", mat=False),
    214634179: dict(style="white", floors=1), 214634183: dict(style="white", floors=1), 214634184: dict(style="white", floors=1),
    367057347: dict(style="tile", floors=1, name="spa"),              # rotes Ziegeldach mit kleinem Becken = Zentropia (Hotelplan Nr. 9)
    367057360: dict(style="grau", floors=1, name="dona-palazzo"),   # Hotelplan Nr. 14 + 15, ein Gebäude, ein Eingang
    # v28: im Orthofoto graue Flachdaecher mit Klimageraeten, nicht weiss
    367057348: dict(style="grau", floors=1), 367057349: dict(style="grau", floors=1, name="gym"), 367057353: dict(style="white", floors=1),   # 353 = weisses Kabinenhaus am Spa-Becken
    367057482: dict(style="grau", floors=1, name="kids"),
    367057362: dict(style="grau", floors=1), 367057363: dict(style="grau", floors=1),
    "x0": dict(style="grau", floors=1), "x1": dict(style="grau", floors=1), "x2": dict(style="grau", floors=1), "x3": dict(style="white", floors=1),
    "x4": dict(style="grau", floors=1), "x5": dict(style="grau", floors=1),
    367058333: dict(style="white", floors=1),
    810280976: dict(style="wood", floors=1), 810280977: dict(style="white", floors=1), 810280978: dict(style="white", floors=1),
}
# Sportplaetze nach OSM-Nummer
PITCH = {367057339: "fussball", 367057340: "multi", 367057343: "tennis", 367057344: "tennis"}

# zusaetzliche Sportplaetze: (Art, Rechteck-Ecken)
EXTRA_PITCH = [                    # zwei Sandplaetze westlich von White Island (im Orthofoto abgemessen, nicht in OSM)
    ("tennis", [(-13.4, 71.1), (18.9, 87.5), (12.6, 98.3), (-19.5, 81.9)]),
    ("tennis", [(-21.0, 87.2), (10.6, 103.6), (-0.2, 118.8), (-29.3, 100.2)]),
]

# Pools nach OSM-Nummer: rows = Abstaende der Liegenreihen vom Beckenrand (m), gap = Anteil Luecken, style, parasol
POOLS = {
    367058403: dict(name="palace", rows=(3.4, 6.6)),
    367058402: dict(name="ovalada", rows=(3.6, 6.8), beach=4.2, gap=0.45),
    367058404: dict(name="kinder", rows=(3.2,)),
    "p1": dict(name="wi", rows=(3.2, 6.2, 9.2), style="white"),
    290510991: dict(name="wi-klein", beds=False),
    "p0": dict(name="spa", beds=False), "p2": dict(name="wasserpark", beds=False),
    "p3": dict(name="becken-west", beds=False, swim=False), "p4": dict(name="becken-ost", beds=False, swim=False),
}

# Orte: (x, y, Name, Innenkarte oder None). Mit Innenkarte entsteht eine Tuer am naechsten begehbaren Feld an der Wand.
PLACES = [
    (-112, -138, "Rezeption Palace · Salinas · Piacere", "lobby-palace"),
    (-129, -116, "Lobby · Durchgang", "lobby-palace"),      # Innenecke am Pflaster, von Sebi im Bildschirmfoto eingezeichnet
    (-166, -172, "La Sal", "la-sal"),
    (-128, -190, "Lieferhof", None),                        # v31: Anlieferung an der Nordseite des Haupthauses (Orthofoto); Tuer siehe DOORS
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
    (-24, -158, "Gym", "gym"),                               # v31: eigener Innenraum (vorher fuehrte die Tuer ins Zentropia)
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
# Tueren auf einem bestimmten Feld der Aussenkarte, gleiches Format wie doors_user.json (das bleibt Sebis Liste aus dem Tuer-Editor).
# v31: Die automatische Regel sucht ein Feld suedlich einer Wand; der Lieferhof liegt aber noerdlich des Hauses.
DOORS = [dict(map="out", x=67, y=42, to="personal", note="Lieferhof · Anlieferung")]      # im Einschnitt zwischen den beiden Dachspitzen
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
    # Strandclubs nach dem Orthofoto: Nassau mit roten Teppichwegen zwischen den Schirmreihen, Tanit mit Sandwegen, Beachouse mit Holzsteg
    ("line", [(161, 157.2), (205, 157.2)], S.TERRA, 1.5), ("line", [(157, 164.4), (196.5, 164.4)], S.TERRA, 1.5),
    ("line", [(163.2, 157.2), (163.2, 176.6)], S.TERRA, 1.5), ("line", [(184, 156), (184, 180)], S.TERRA, 1.6),
    ("line", [(94.4, 148), (94.4, 168)], S.DIRT, 2.2), ("line", [(77, 151), (110, 151)], S.DIRT, 1.4), ("line", [(111, 153.6), (125, 153.6)], S.PAVE, 1.2),
    ("line", [(-21.5, 138), (-21.5, 155)], S.DECK, 1.6),
    ("line", [(6, 40), (-4.5, 68)], S.DECK, 3.6),                        # Holzrampe der Bruecke am Platz mit den Baumkuebeln
    # v28 Kinderwelt (Orthofoto, Hotelfoto): runde Pflasterterrasse westlich des Beckens, Kunstrasen mit Liegeinseln suedlich davon,
    # Holzdeck als Ring um das Becken
    ("circle", (0, -106, 8.2), S.PAVE, 0),
    ("poly", [(7, -100), (18, -96), (22, -98), (34, -92), (31, -84), (5, -88)], S.LAWN, 0),
    ("poly", [(10, -96), (13, -95), (12.2, -91.5), (9.2, -92.5)], S.PAVE, 0), ("poly", [(16.5, -96.5), (20.5, -95), (19.5, -91), (15.5, -92.5)], S.PAVE, 0),
    ("poly", _lobes([(26, -112.5, 9.6), (34.8, -115, 7.4)]), S.TERRA, 0),     # v29: lachsrote Terrakotta-Fliesen ums Kinderbecken (Hotelfoto), kein Holzdeck
    # v29 Il Palazzo (Aussenpanoramen des Rundgangs, Orthofoto): roter Klinkerweg durch die Wiese mit Rondell um einen Baum
    ("circle", (-25, -137, 6.3), S.TERRA, 0), ("circle", (-25, -137, 3.5), S.LAWN, 0),
    ("line", [(-46, -143.5), (-31, -139.5)], S.TERRA, 2.6), ("line", [(-20.5, -133.5), (-8, -127), (4, -123)], S.TERRA, 2.6),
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
    dict(k="fishslide", x=25.5, y=-110), dict(k="playtower", x=35.5, y=-113.5), dict(k="mushroom", x=25, y=-117.5),     # Spielgeraete im Becken, Lage aus dem Orthofoto
    dict(k="totem", x=19, y=-102, var=0), dict(k="totem", x=27, y=-100, var=2), dict(k="totem", x=41, y=-105, var=3), dict(k="totem", x=16, y=-112, var=1),
    # Spielplatz-Daecher (gelb und blau, je rund 6 x 11 m) und das gruene Schattennetz im Wirtschaftshof: rechteckig, nicht dreieckig
    dict(k="sail", x=51.6, y=-130.2, pts=_box(0, 0, 5.2, 2.8, -4, 10), col=_P.YELLOW), dict(k="sail", x=57.8, y=-127.8, pts=_box(0, 0, 5.6, 3.1, -4, 10), col=_P.BLUE),
    dict(k="sail", x=32, y=-157, pts=_box(0, 0, 9, 4.2, -6, 16), col=(84, 132, 104)),
    dict(k="bench", x=17.2, y=-110.6, ang=1.2),                                           # weisse Bank am Beckenrand
    dict(k="pergola", x=22, y=-124, w=6, h=3.5, ang=0.3, col=_P.WH1, post=_P.WH3),
    # v29 Il Palazzo: dunkelrote Holzpergolen, Steinvase auf Sockel (Lage geschaetzt), Bank am Klinkerweg
    dict(k="pergola", x=-12.5, y=-143.2, w=8.6, h=6.2, ang=0.44, col=(150, 62, 46), post=(104, 44, 34)),
    dict(k="pergola", x=-4, y=-135, w=9.4, h=6.6, ang=0.44, col=(150, 62, 46), post=(104, 44, 34)),
    dict(k="pot", x=-6.5, y=-151.5), dict(k="bench", x=-33, y=-131.5, ang=0.2),
    # v29 Zentropia aussen (Rundgang): weisses Himmelbett in der Nordostecke, Pflanzkuebel, Korbliegen stehen als BEDFIELDS
    dict(k="balibed", x=-19.5, y=-194.2, ang=0.45), dict(k="pot", x=-21.5, y=-196.4), dict(k="pot", x=-33.2, y=-184.5),
    # Minigolf
    dict(k="golf", x=198, y=44, ang=0.2, len=9, ob=1), dict(k="golf", x=209, y=49, ang=1.3, len=8, ob=2), dict(k="golf", x=199, y=55, ang=-0.3, len=10, ob=3),
    dict(k="golf", x=210, y=62, ang=0.9, len=8, ob=0), dict(k="golf", x=200, y=67, ang=0.1, len=9, ob=2), dict(k="golf", x=212, y=72, ang=1.5, len=6, ob=1),
    # Strand und Meer
    dict(k="daybed", x=-34, y=-186, ang=0.4), dict(k="daybed", x=-33, y=-181, ang=0.4), dict(k="parasol", x=-17, y=-190, R=16, var=1, kind="color1"),
    dict(k="lifeguard", x=17, y=170), dict(k="volley", x=-78, y=163, ang=0.05),
    # Strandclubs: weisse Sonnensegel vor Nassau und Tanit, Pergola am Portofino
    dict(k="sail", x=182.5, y=153, pts=[(-16.5, -3.6), (16.5, -3.6), (16.5, 3.6), (-16.5, 3.6)], col=_P.WH0),
    dict(k="pergola", x=168.5, y=146.5, w=5, h=10, ang=0, col=_P.WH1, post=_P.WH3),
    dict(k="sail", x=88.7, y=149, pts=[(-2.3, -2), (2.3, -2), (2.3, 2), (-2.3, 2)], col=_P.WH0), dict(k="sail", x=102.3, y=150, pts=[(-2.3, -2), (2.3, -2), (2.3, 2), (-2.3, 2)], col=_P.WH0),
    dict(k="pergola", x=-137.5, y=103.5, w=19, h=14, ang=0, col=_P.WH1, post=_P.WH3),
    # Platz mit den runden Baumkuebeln westlich von White Island
    dict(k="crown", x=12.1, y=53.6, R=24, var=0, kind="olive", trunk=True),
    dict(k="crown", x=21.6, y=53.8, R=24, var=1, kind="olive", trunk=True),
    dict(k="crown", x=8, y=61.4, R=24, var=2, kind="olive", trunk=True),
    dict(k="crown", x=17.5, y=61.4, R=24, var=3, kind="olive", trunk=True),
    dict(k="crown", x=3.9, y=69, R=24, var=4, kind="olive", trunk=True),
    dict(k="crown", x=13.5, y=69, R=24, var=0, kind="olive", trunk=True),
    dict(k="crown", x=9.4, y=76.8, R=24, var=1, kind="olive", trunk=True),
    dict(k="crown", x=34.6, y=58.8, R=24, var=2, kind="olive", trunk=True),
    dict(k="crown", x=29.5, y=68.5, R=24, var=3, kind="olive", trunk=True),
    dict(k="crown", x=24.5, y=78.1, R=24, var=4, kind="olive", trunk=True),
    dict(k="boat", x=70, y=252, ang=0.25, kind="yacht"), dict(k="boat", x=-160, y=258, ang=-0.2, kind="catamaran"), dict(k="boat", x=205, y=264, ang=3.0, kind="yacht"),
    dict(k="boat", x=-30, y=236, ang=0.6, kind="dinghy"), dict(k="boat", x=150, y=243, ang=-0.4, kind="jetski", wake=True), dict(k="boat", x=-230, y=246, ang=0.1, kind="jetski", col=_P.BLUE, wake=True),
    dict(k="boat", x=32, y=216, ang=0.3, kind="pedalo"), dict(k="boat", x=38, y=219, ang=-0.2, kind="pedalo", col=_P.RED), dict(k="boat", x=124, y=217, ang=1.2, kind="pedalo", col=_P.TEAL),
    dict(k="boat", x=-58, y=188, ang=0.1, kind="kayak"), dict(k="boat", x=-57, y=190, ang=0.1, kind="kayak", col=_P.YELLOW), dict(k="boat", x=-56, y=192, ang=0.1, kind="kayak", col=_P.BLUE),
    dict(k="boat", x=-110, y=222, ang=0.4, kind="kayak", col=_P.RED),
    # v31 Lieferhof noerdlich des Haupthauses (Orthofoto: Hof mit Zufahrt vom Parkplatz, Containerreihe an der Grenze zum Parkplatz,
    # Lagerflaeche im Nordwesten; was genau dort steht, ist bei 12 cm je Pixel nicht zu erkennen: Container, Paletten, Lieferwagen)
    dict(k="skip", x=-116, y=-203, ang=1.05), dict(k="skip", x=-113.6, y=-198.6, ang=1.05, col=(70, 90, 150)), dict(k="skip", x=-111.2, y=-194.2, ang=1.05, col=(190, 150, 50)),
    dict(k="skip", x=-108.8, y=-189.8, ang=1.05), dict(k="skip", x=-120.5, y=-186, ang=0.6, col=(110, 110, 116)), dict(k="skip", x=-118, y=-184.6, ang=0.6, col=(70, 90, 150)),
    dict(k="crates", x=-135, y=-196.5), dict(k="crates", x=-132.6, y=-194), dict(k="crates", x=-137.2, y=-193.4), dict(k="crates", x=-127, y=-188),
    dict(k="car", x=-121, y=-191.5, ang=0.95, seed=3, kind="van"),
    # v31 Wassersport am Strand (Hotelseite: „non-motorised water sports“; Lage ausgedacht, bei den Kajaks): zwei Tretboote auf dem Sand
    dict(k="boat", x=-51.5, y=190.5, ang=1.45, kind="pedalo"), dict(k="boat", x=-48.5, y=191.2, ang=1.6, kind="pedalo", col=_P.RED),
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
    # Reihen, Abstaende und Luecken aus dem Orthofoto (PNOA) gezaehlt: je Schirm zwei Liegen
    # Nassau: zwischen den roten Teppichwegen 3 Bloecke, oben 2 und unten 7 Reihen
    dict(rect=(152.6, 159.3, 160.7, 162.0), kind="bed", sx=1.15, sy=2.5, gap=0.02, jit=0.08, face=-90, parasol="white", parasol_every=2, pr=14, parasol_p=1.0, occ=0.6, style="white"),
    dict(rect=(165.0, 159.3, 182.3, 162.0), kind="bed", sx=1.15, sy=2.5, gap=0.02, jit=0.08, face=-90, parasol="white", parasol_every=2, pr=14, parasol_p=1.0, occ=0.6, style="white"),
    dict(rect=(185.6, 159.3, 202.9, 162.0), kind="bed", sx=1.15, sy=2.5, gap=0.02, jit=0.08, face=-90, parasol="white", parasol_every=2, pr=14, parasol_p=1.0, occ=0.6, style="white"),
    dict(rect=(152.6, 166.6, 160.7, 181.8), kind="bed", sx=1.15, sy=2.5, gap=0.02, jit=0.08, face=-90, parasol="white", parasol_every=2, pr=14, parasol_p=1.0, occ=0.6, style="white"),
    dict(rect=(165.0, 166.6, 182.3, 181.8), kind="bed", sx=1.15, sy=2.5, gap=0.02, jit=0.08, face=-90, parasol="white", parasol_every=2, pr=14, parasol_p=1.0, occ=0.6, style="white"),
    dict(rect=(185.6, 166.6, 202.9, 181.8), kind="bed", sx=1.15, sy=2.5, gap=0.02, jit=0.08, face=-90, parasol="white", parasol_every=2, pr=14, parasol_p=1.0, occ=0.6, style="white"),
    dict(rect=(79.5, 152.3, 111, 157), kind="bed", sx=1.75, sy=4.2, aisle=1.5, gap=0.02, jit=0.1, face=-90, parasol="white", parasol_every=2, pr=14, parasol_p=1.0, occ=0.6, style="white"),
    dict(rect=(75.5, 161, 111, 165.5), kind="bed", sx=1.75, sy=4.1, aisle=2.0, gap=0.04, jit=0.1, face=-90, parasol="white", parasol_every=2, pr=14, parasol_p=1.0, occ=0.6, style="white"),   # Tanit: 4 Reihen
    dict(rect=(-40, 143, -7, 169), kind="bed", sx=1.9, sy=4.4, aisle=1.2, gap=0.3, jit=1.5, turn=0.5, face=-90, parasol="straw", parasol_every=2, pr=15, occ=0.6),   # Beachouse: lose Strohschirme
    # v29 Zentropia aussen: braune Wellenliegen am Beckenrand (Rundgang), ohne Schirme
    dict(rect=(-33, -197, -21.5, -195), kind="bed", sx=1.5, sy=2.2, gap=0.1, jit=0.15, face=90, occ=0.15),
    dict(rect=(-34.6, -182.5, -32.4, -175), kind="bed", sx=2.3, sy=1.5, gap=0.1, jit=0.15, face=0, occ=0.15),
    dict(rect=(-20.4, -182.5, -19.2, -175.5), kind="bed", sx=2.2, sy=1.5, gap=0.1, jit=0.15, face=180, occ=0.15),
    dict(rect=(-242, 173, -206, 185), ang=24, kind="bed", sx=1.5, sy=4.0, gap=0.25, jit=0.3, face=-90, occ=0.5),                                                    # wenige Liegen am Palace-Strand
]
# Terrassen: rect, sx/sy, table (Argumente fuer sprites.table), parasol
TERRACES = [
    # v29 Il Palazzo: zwei Pergolen mit Tischen (weisse Stuehle, graublaue Gedecke), Lage aus dem Orthofoto, Aussehen aus dem Rundgang
    dict(rect=(-16.2, -145.7, -8.8, -140.7), sx=3.0, sy=2.6, ang=25, table=dict(chairs=4, top=(132, 150, 168), chair=_P.WH0)),
    dict(rect=(-8.2, -137.8, 0.2, -132.2), sx=3.0, sy=2.8, ang=25, table=dict(chairs=4, top=(132, 150, 168), chair=_P.WH0)),
    dict(rect=(-193, -199, -171, -151), sx=4.4, sy=4.6, parasol="white", pr=19, stagger=True, table=dict(chairs=4)),          # La Sal, Blick auf die Salinen
    dict(rect=(-146, 97, -129, 110), sx=3.2, sy=3.2, table=dict(chairs=4, top=(120, 92, 62), chair=(40, 40, 46))),             # Portofino: unter der weissen Pergola westlich des Hauses
    dict(rect=(-128, -63, -106, -58), sx=3.4, sy=3.4, table=dict(chairs=3, top=(150, 110, 70), chair=(110, 40, 50))),          # Xtra Time draussen
    dict(rect=(-58, -68, -46, -60), sx=3.2, sy=3.2, table=dict(chairs=3, top=_P.WH0, chair=(150, 150, 70)), ang=28),           # Gavina
    dict(rect=(96, 34, 108, 44), sx=3.0, sy=3.2, table=dict(chairs=4, top=_P.WH0, chair=_P.YELLOW)),                           # Sa Figuera
    dict(rect=(84, 29, 92, 48), sx=3.4, sy=3.4, table=dict(chairs=2, cloth=_P.WH0, chair=(170, 130, 80))),                     # First, Wine
    dict(rect=(86, 145, 110, 148), sx=3.2, sy=3.0, table=dict(chairs=4, top=(170, 130, 80))),                                  # Nassau Tanit
    dict(rect=(168, 151, 198, 155), sx=3.2, sy=3.0, table=dict(chairs=4, top=(170, 130, 80))),                                 # Nassau, unter dem Sonnensegel
]
# parkende Autos entlang von Linien: line ((x0, y0), (x1, y1)), turn (Grad zur Linie), step, fill
CARROWS = [
    dict(line=((54, -23.6), (256, -21.6)), turn=90, step=2.7, fill=0.85),
    # v28: Parkplatz oestlich der Kinderwelt, Reihen aus dem Orthofoto (PNOA): drei lange Baender von rechts oben nach links unten
    # (West am Baumstreifen, Mitte doppelt, Ost am Gebuesch) und drei kurze Reihen oben. Vorher liefen zwei Reihen quer dazu ueber ein Gebaeude.
    dict(line=((71, -129), (40, -74)), turn=90, step=2.9, fill=0.8),
    dict(line=((79, -114), (44, -50)), turn=90, step=2.9, fill=0.85), dict(line=((87, -114), (48, -53)), turn=90, step=2.9, fill=0.85),
    dict(line=((102, -123), (61, -48)), turn=90, step=3.4, fill=0.6),
    dict(line=((96, -148), (87, -116)), turn=90, step=2.9, fill=0.85), dict(line=((99, -143), (91, -126)), turn=90, step=2.9, fill=0.7),
    dict(line=((84, -151), (80, -139)), turn=90, step=2.9, fill=0.9),
]
WALLS = [
    ("hedge", [(-11.5, -155.5), (-19, -139.5)]),           # v29 Il Palazzo: Hecke an der Westseite der Terrasse
    ("wall", [(-19, -139.5), (-8, -134.5), (3, -129.3)]),  # v29 Il Palazzo: niedrige Natursteinmauer zur Wiese
    ("fence", [(-35.5, -198.6), (-17.5, -197.2)]),         # v29 Zentropia: Schilfzaun zu den Tennisplaetzen
    ("wall", [(-0.7, -97.6), (-3.1, -98.2), (-5.3, -99.5), (-7.0, -101.3), (-8.0, -103.5), (-8.4, -106.0), (-8.0, -108.5), (-7.0, -110.7), (-5.3, -112.5), (-3.1, -113.8), (-0.7, -114.4)]),      # v28: niedrige Mauer um die Westseite der runden Terrasse (Orthofoto)
]
BEACH_DENSITY = 1.0

# Glasdaecher (Polygon in Metern, am Boden gemessen; der Renderer hebt sie aufs Dach)
ROOF_GLASS = [
    [(-112, -150), (-98, -144), (-104, -130), (-118, -136)],     # Atrium der Lobby Palace
    [(-134, -120), (-128, -117), (-132, -108), (-138, -111)],
    [(120, 0), (136, 0), (136, 10), (120, 10)],                  # Halle White Island
]
