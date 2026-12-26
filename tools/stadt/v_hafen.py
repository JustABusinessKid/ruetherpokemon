"""Viertel „hafen“ der Stadtkarte: Hafenbecken, Kai West und Ost, Stege, Pier Es Martell mit Fährterminal, Obelisk, Anleger, Fischerkai, Mole mit Leuchtfeuer, vorderste Häuserzeile.
Felder x 0–352 / y 235–389. Anleitung mit allen Bausteinen: tools/stadt/NOTES.md · eigene Bausteine: tools/stadt/v_hafen_teile.py

Ansehen:   python tools/stadt/bake.py viertel hafen datei.png [zoom]   ·   python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan]
Nachsehen: python tools/stadt/bake.py haeuser hafen   ·   plaetze hafen   ·   wer X Y   ·   bausteine [modul]

Von Hand (Vorlage: Luftbild PNOA in der Zwischenablage, Kenntnis der Stadt):
- Straßenband der Avinguda de les Andanes quer durch die Promenade (dunkler Belag mit Randsteinen und acht Überwegen, flach und begehbar; zwischen
  x 220 und 243,5 unter y 287 geführt, darüber liegt `marina`), beiderseits Palmen (Ostkai) und Platanen (Westkai), Wellenpflaster zwischen Band und
  Kai, graues Plattenfeld mit Baumraster auf der Pier, Rosette unter dem Obelisken, Fahnen am Pierfuß.
- Boote: 23 an den Liegeplätzen des Plans (BOOTE, jede anders, am Kai ausgerichtet), 65 von Hand (BOOTE_HAND): dritte Yacht am Ostkai, je sechs Heck
  voraus an den Flanken der Pier, Fähre mit Heckrampe am Pierkopf, Ausflugsboot, Lotse, Polizei, zweite Reihe an den Yachtstegen 1 und 2, Steg 3 quer
  belegt, fünf llaüts in der Kerbe am Fischerkai, Ankerlieger, alte Fähre auf Reede. Namensschilder (Zeichenreihen) am Heck der großen Yachten.
- Party-Yacht am Kopf von Steg 2 (Tür stadt-yacht): Tanzfläche, Pult, Boxen, Ballons, Wimpel, Lichterketten, Schwimmtiere, roter Teppich, Gangway.
- Mole: Wellenbrecher aus Blöcken an der Seeseite, Möwenfelsen davor, höheres Leuchtfeuer, Netze; Wasser: Bojen, Leitern, Ringe, Ölfilm, Tankponton.
- Fährterminal: helles Lamellendach statt Kiesdach (umgefärbt). Fischerkai: Fischkisten an den beiden Verkaufsstellen, Netze, Kran auf der Mauer, Slip.
- Häuser: alle 61 mit gewählten Geschossen, Putz, Dach, Dachzeug; Kulissenläden in der Zeile zum Wasser; die sieben Parzellen mit Front und Terrasse.
Regeln des Gerüsts (Laternen, Poller, Bänke, Decken der Händler, Obelisk) bleiben; nur das Leuchtfeuer ist ersetzt (höher).
Eigene Bausteine `boden:hafen_flaeche` und `boden:hafen_klein` werden beim Laden in k_boden.KATALOG eingetragen (nur so liegen sie als DINGE mit z < 0
unter Laternen und Bäumen). Töpfe, Roller und Räder rückt `_wand` an die Hauswand des Feldrasters; wo keine Wand ist, entfallen sie.
Geprüft: bake.py naht und 28 eigene Stellen (keine Naht), jeder benutzte Baustein fensterfest, nichts Festes mitten auf begehbaren Feldern.

KOORDINATEN SIND FELDER DER KARTE (x.5 = Feldmitte, 32 Pixel je Feld); Längen der Bausteine bleiben Pixel, Bootslängen in BOOTE und BOOTE_HAND sind Meter."""
import math
import scene as S, k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM      # noqa: F401  (für ZEICHNE)
import v_hafen_teile as T

KB.KATALOG.setdefault("hafen_flaeche", T.flaeche)      # eigene flache Bausteine für DINGE (z < 0: liegen unter Laternen, Bäumen, Bänken)
KB.KATALOG.setdefault("hafen_klein", T.klein)


# ---------------------------------------------------------------- Linien des Hafens (aus dem Feldraster abgelesen)
def y_ost(x):   return 282.5 + (x - 157) * 0.2105        # Wasserkante am Ostkai (x 106–221)
def y_west(x):  return 298.0 - (x - 265) * 0.174         # Wasserkante am Westkai (x 246–333)
def x_pl(y):    return 222.0 - (y - 300) * 0.22          # linke (östliche) Kante der Pier Es Martell (y 296–352)
def x_pr(y):    return 247.0 - (y - 302) * 0.208         # rechte (westliche) Kante der Pier (y 302–356)
def x_s1(y):    return 322.05 + (y - 303.4) * 0.19       # Achse Yachtsteg 1
def x_s2(y):    return 299.05 + (y - 308.05) * 0.185     # Achse Yachtsteg 2
def x_s3(y):    return 72.15 - (y - 314.55) * 0.579      # Achse Yachtsteg 3 (innen an der Mole)


def band_y(x):
    """Mitte des Straßenbands (3 Felder breit) bei x"""
    if x <= 195: return y_ost(x) - 11.0
    if x >= 262: return y_west(x) - 8.5
    pts = ((195, y_ost(195) - 11.0), (220, 288.5), (244, 288.5), (250, 290.3), (262, y_west(262) - 8.5))     # x 220–243,5: oberhalb von y 287 liegt `marina`
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        if ax <= x <= bx: return ay + (by - ay) * (x - ax) / (bx - ax)


BAND = (124.0, 315.0)
UEBERWEGE = (132.0, 162.0, 178.5, 207.0, 235.0, 257.0, 287.0, 305.0)       # vor den Lokalen, am Obelisken, am Anleger


def _band():
    out = []; x = BAND[0]
    while x < BAND[1]:
        xb = min(BAND[1], x + 6.0); ya, yb = band_y(x), band_y(xb)
        o = [(x, ya - 1.5), (xb, yb - 1.5)]; u = [(x, ya + 1.5), (xb, yb + 1.5)]
        kopf = [(x, ya + 1.5)] if x == BAND[0] else []                       # am Anfang des Bands ein Randstein quer
        out.append(("boden:hafen_flaeche", (x + xb) / 2, (ya + yb) / 2, dict(polygon=o + u[::-1], linie=kopf + o, punkte=u, klasse="strasse", feld=((x + xb) / 2, (ya + yb) / 2), z=-2)))
        x = xb
    for x in UEBERWEGE:
        ya, yb = band_y(x), band_y(x + 2)
        out.append(("boden:hafen_flaeche", x + 1, (ya + yb) / 2, dict(polygon=[(x, ya - 1.4), (x + 2, yb - 1.4), (x + 2, yb + 1.4), (x, ya + 1.4)], klasse="strasse", zebra=True, feld=(x + 1, (ya + yb) / 2), z=-1.5)))
    return out


def _wellen():
    """Wellenpflaster zwischen Straßenband und Kai: Rechtecke, deren Oberkante unter dem Band verschwindet"""
    out = []
    for x in range(124, 316, 6):
        y = band_y(x + 3)
        out.append((x, round(y), min(316, x + 6), 302, "promenade_welle", "promenade"))
    out.append((316, 282, 334, 302, "promenade_welle", "promenade"))
    return out


# ---------------------------------------------------------------- Vorgaben und Häuser
def _h(g, stil, dach=None, front=None, **mehr):
    return dict(geschosse=g, stil=stil, **({"dach": dach} if dach else {}), **({"front": front} if front else {}), **mehr)


STIL = dict(
    geschosse=(3, 4), stile=("weiss", "weiss", "weiss", "ocker", "sand", "lachs"),
    flaechen=_wellen() + [(207, 300, 246, 360, "platz_grau", "promenade"),            # Pier Es Martell: graues Plattenfeld
                          (58, 262, 80, 276, "platz", "promenade")],                    # Rund am Fuß der Mole
    haus={
        # --- Westkai, Ecke zur Plaça d'Antoni Riquer (von links)
        1066880044: _h(3, "weiss", "terrasse", "souvenir", dachzeug=["pergola", "toepfe"]),
        1066880043: _h(4, "ocker", "flach", dachzeug=["waesche", "antenne"]),
        1066880042: _h(3, "weiss", "ziegel", "eis"),
        325053548: _h(4, "lachs", "terrasse", "mode", dachzeug=["liegestuhl", "schirmtisch"]),
        322821460: _h(3, "weiss", "flach", "bodega", dachzeug=["wassertank", "klima", "antenne"]),
        1066880041: _h(4, "himmel", "flach", "keramik"), 1066880040: _h(4, "weiss", "terrasse", dachzeug=["waesche", "toepfe"]),
        1066880039: _h(3, "ocker", "ziegel"), 322821458: _h(3, "weiss", "ziegel", dachzeug=["kamin"]),
        # --- große Zeile am Westkai (Passeig Marítim): hoch, weiß, mit Läden
        1066880034: _h(4, "weiss", "flach", "likör", dachzeug=["antenne", "klima"]),
        1066880033: _h(4, "ocker", "terrasse", "schmuck", dachzeug=["pergola", "toepfe"]),
        1066880031: _h(5, "weiss", "terrasse", dachzeug=["liegestuhl", "becken", "toepfe"]),
        1066880030: _h(3, "sand", "ziegel"),
        1066880029: _h(5, "weiss", "flach", "mode", dachzeug=["solar", "wassertank", "antenne"]),
        1066880028: _h(4, "ocker", "terrasse", "leder", dachzeug=["schirmtisch", "toepfe"]),
        322821367: _h(4, "weiss", "flach", "eis", dachzeug=["klima", "schuessel"]),
        322821366: _h(4, "lachs", "ziegel"),
        322821365: _h(3, "weiss", "terrasse", "galerie", dachzeug=["pergola", "liegestuhl"]),
        322821364: _h(4, "weiss", "flach", "souvenir", dachzeug=["waesche", "antenne", "wassertank"]),
        322821341: dict(reihe=dict(geschosse=(3, 4), stile=("weiss", "ocker", "weiss", "sand"), breite=(88, 128))),
        1066880035: _h(4, "lachs", "ziegel"), 1066880036: _h(3, "himmel", "flach"), 1066880037: _h(3, "weiss", "terrasse"),
        # --- Sa Penya zum Wasser (Ostkai), von links
        326265340: _h(3, "weiss", "terrasse", "bäckerei", dachzeug=["toepfe", "waesche"]),
        326265341: _h(3, "ocker", "flach"), 326265342: _h(3, "weiss", "ziegel"), 326265343: _h(3, "lachs", "flach"),
        326265344: _h(3, "weiss", "flach", "souvenir", dachzeug=["antenne", "wassertank"]),
        326265345: _h(3, "sand", "terrasse", dachzeug=["toepfe"]), 326265346: _h(4, "weiss", "flach"),
        326265347: _h(4, "ocker", "ziegel", "saft"),
        326265348: _h(3, "weiss", "terrasse", "galerie", dachzeug=["pergola", "liegestuhl", "toepfe"]),
        326265349: _h(3, "himmel", "flach"), 326265350: _h(4, "weiss", "flach", dachzeug=["klima", "antenne"]),
        326265352: _h(3, "kalk", "flach"), 326265351: _h(4, "ocker", "terrasse", "mode", dachzeug=["waesche", "toepfe"]),
        326265359: _h(3, "weiss", "ziegel", "keramik"), 326265360: _h(3, "weiss", "flach"),
        326265353: _h(3, "lachs", "flach", "eis"), 326265354: _h(3, "weiss", "terrasse", dachzeug=["schirmtisch", "toepfe"]),
        326265361: _h(3, "kalk", "flach"), 326265355: _h(3, "weiss", "flach", dachzeug=["wassertank", "antenne"]),
        326265362: _h(4, "ocker", "ziegel"), 326265358: _h(3, "weiss", "flach"), 1066796731: _h(2, "kalk", "flach"),
        326265357: _h(4, "weiss", "terrasse", dachzeug=["liegestuhl", "toepfe"]), 326265356: _h(4, "sand", "flach", "imbiss"),
        # --- schräge Zeile vor dem Ostkai
        326270508: _h(3, "weiss", "terrasse", "tapas", dachzeug=["pergola", "toepfe"]), 326270506: _h(4, "ocker", "flach"),
        326270504: _h(3, "weiss", "flach", "souvenir"), 326270502: _h(3, "weiss", "ziegel", "hut"),
        326270501: _h(4, "lachs", "flach", dachzeug=["waesche", "antenne"]), 326270499: _h(3, "weiss", "terrasse", "likör"),
        326270497: _h(4, "sand", "flach", "markt", dachzeug=["wassertank", "klima"]),
        # --- Sa Riba, Fischerkai
        328797106: _h(2, "kalk", "flach"), 328797105: _h(3, "weiss", "flach"), 328797103: _h(2, "blausockel", "flach"),
        328797102: _h(2, "weiss", "ziegel"), 326894184: _h(2, "weiss", "ziegel", "fisch", dachzeug=["kamin", "geruempel"]),
        186478317: _h(1, "kalk", "flach", dachzeug=False), 977030443: _h(1, "blausockel", "flach", "imbiss", dachzeug=["schirmtisch"]),
    },
)

FRONTEN = {      # farbe ist eine Dreierreihe aus pal_haeuser (hell, Ton, dunkel), kein einzelnes (r, g, b)
    "lokal-01": dict(art="fisch", farbe=KH.C.BLAU, licht="tuerkis", terrasse=dict(art="holz", schirm="weiss", podest=True)),
    "lokal-02": dict(art="paella", farbe=KH.C.WEINROT, licht="orange", terrasse=dict(art="decke", schirm="weinrot")),
    "lokal-03": dict(art="tapas", farbe=KH.C.GRUEN, licht="warm", terrasse=dict(art="korb", schirm="creme", podest=True)),
    "lokal-04": dict(art="pizza", farbe=KH.C.ROT, licht="rot", terrasse=dict(art="metall", schirm="rot")),
    "bar-01": dict(art="cocktail", licht="pink", terrasse=dict(art="lounge", schirm="natur")),
    "bar-02": dict(art="pub", farbe=KH.C.GRUEN, licht="gruen", terrasse=dict(art="steh", schirm="gruen")),
    "laden-18": dict(art="hut", farbe=KH.C.ORANGE, auslage=True),
}

# ---------------------------------------------------------------- Boote an den Liegeplätzen des Plans (Längen in Metern)
_D12, _DW, _DS = 12.0, -10.0, -10.6          # Drehung: Ostkai, Westkai, Yachtstege 1 und 2
BOOTE = {
    "anleger:0": dict(art="ausflug", laenge=12, dreh=_DW, farbe=(44, 150, 170), seed=3),
    "kai-west:0": dict(art="motor", laenge=15, rumpf="marine", seed=3, dreh=_DW),
    "kai-west:1": dict(art="segel-holz", laenge=16, seed=5, dreh=_DW),
    "kai-west:2": dict(art="katamaran", laenge=14, seed=2, dreh=_DW),
    "kai-west:3": dict(art="segel-ketsch", laenge=18, rumpf="rot", seed=4, dreh=_DW),
    "kai-ost:0": dict(art="super-heli", laenge=46, rumpf="anthrazit", seed=4, dreh=_D12),
    "kai-ost:1": dict(art="super-klassik", laenge=60, rumpf="weiss", seed=2, dreh=_D12),
    "yachtsteg-1:0": dict(art="katamaran", laenge=14, seed=1, dreh=_DS), "yachtsteg-1:1": dict(art="motor-offen", laenge=10, rumpf="rot", seed=6, dreh=_DS),
    "yachtsteg-1:2": dict(art="motor", laenge=16, rumpf="marine", seed=2, dreh=_DS), "yachtsteg-1:3": dict(art="segel", laenge=16, rumpf="weiss", seed=9, dreh=_DS),
    "yachtsteg-1:4": dict(art="motor", laenge=18, rumpf="creme", seed=4, dreh=_DS), "yachtsteg-1:5": dict(art="motor", laenge=17, rumpf="anthrazit", seed=7, dreh=_DS),
    "yachtsteg-1:6": dict(art="segel-ketsch", laenge=18, rumpf="weiss", seed=1, dreh=_DS), "yachtsteg-1:7": dict(art="katamaran", laenge=16, seed=3, dreh=_DS),
    "yachtsteg-2:0": dict(art="segel-holz", laenge=16, seed=1, dreh=_DS), "yachtsteg-2:1": dict(art="motor", laenge=16, rumpf="rot", seed=1, dreh=_DS),
    "yachtsteg-2:2": dict(art="segel-ketsch", laenge=18, rumpf="marine", seed=5, dreh=_DS), "yachtsteg-2:3": dict(art="motor", laenge=18, rumpf="weiss", seed=8, dreh=_DS),
    "yachtsteg-2:4": dict(art="motor", laenge=18, rumpf="silber", seed=5, dreh=_DS), "yachtsteg-2:5": dict(art="segel", laenge=18, rumpf="creme", seed=4, dreh=_DS),
    "yachtsteg-2:6": dict(art="super-pool", laenge=42, rumpf="weiss", seed=5),                # Party-Yacht: gerade, deckt die festen Felder 302–305 / 337–340
    "yachtsteg-3:0": dict(weg=True), "yachtsteg-3:1": dict(weg=True), "yachtsteg-3:2": dict(weg=True),      # von Hand quer zum schrägen Steg (BOOTE_HAND)
    "fischerkai:2": dict(art="llaut", laenge=9, farbe=(46, 150, 106), seed=7, dreh=20),
}
PARTY = (303.8, 336.5, 42)             # Heck der Party-Yacht (Felder), Länge in Metern

# Boote von Hand: (x, y, Meter, lage, dreh, art, anker, seed, mehr). name=True setzt ein Namensschild ans Heck, licht=False lässt die Nachtlichter weg.
BOOTE_HAND = [
    # Ostkai: dritter Liegeplatz (im Plan vorhanden, vom Gerüst nicht erreicht)
    (133.0, y_ost(133) + 3.0, 44, "rechts", _D12, "super-pool", "mitte", 3, dict(rumpf="creme", name=True)),
    # Pier Es Martell, linke Flanke: Heck am Kai
    (x_pl(304.0) - 0.3, 304.0, 32, "links", 12.4, "super-sport", "heck", 1, dict(rumpf="weiss", name=True)),
    (x_pl(311.5) - 0.3, 311.5, 30, "links", 12.4, "super-klassik", "heck", 3, dict(rumpf="creme", name=True)),
    (x_pl(318.5) - 0.3, 318.5, 20, "links", 12.4, "motor", "heck", 6, dict(rumpf="marine")),
    (x_pl(325.5) - 0.3, 325.5, 36, "links", 12.4, "super-pool", "heck", 2, dict(rumpf="marine", name=True)),
    (x_pl(333.0) - 0.3, 333.0, 34, "links", 12.4, "super-sport", "heck", 4, dict(rumpf="anthrazit", name=True)),
    (x_pl(340.0) - 0.3, 340.0, 26, "links", 12.4, "segel-ketsch", "heck", 2, dict(rumpf="weiss")),
    (x_pl(347.5) - 1.7, 347.5, 20, "oben", 12.4, "ausflug", "mitte", 2, dict(farbe=(210, 60, 50), licht=False)),
    # Pier, rechte Flanke
    (x_pr(309.0) + 0.3, 309.0, 30, "rechts", 12.0, "super-klassik", "heck", 5, dict(rumpf="weiss", name=True)),
    (x_pr(316.5) + 0.3, 316.5, 18, "rechts", 12.0, "motor", "heck", 3, dict(rumpf="creme")),
    (x_pr(323.0) + 0.3, 323.0, 30, "rechts", 12.0, "super-sport", "heck", 6, dict(rumpf="silber", name=True)),
    (x_pr(330.0) + 0.3, 330.0, 18, "rechts", 12.0, "katamaran", "heck", 5, {}),
    (x_pr(338.0) + 0.3, 338.0, 40, "rechts", 12.0, "super-heli", "heck", 7, dict(rumpf="marine", name=True)),
    (x_pr(347.5) + 1.5, 347.5, 13, "oben", 12.0, "lotse", "mitte", 1, dict(licht=False)),
    # Fähre mit Heckrampe am Pierkopf
    (229.0, 358.5, 46, "unten", 12.0, "faehre-schnell", "heck", 2, dict(rampe=True, licht="faehre")),
    # Yachtsteg 3 innen an der Mole: quer zum Steg, Bug ins Becken; dahinter kleine Segler
    (x_s3(309.0) + 1.15, 309.65, 20, "rechts", 30.0, "motor", "heck", 4, dict(rumpf="weiss")),
    (x_s3(317.5) + 1.15, 318.15, 24, "rechts", 30.0, "segel-ketsch", "heck", 6, dict(rumpf="marine")),
    (x_s3(326.5) + 1.15, 327.15, 30, "rechts", 30.0, "super-klassik", "heck", 8, dict(rumpf="weiss", name=True)),
    (x_s3(335.0) + 1.15, 335.65, 18, "rechts", 30.0, "motor", "heck", 9, dict(rumpf="anthrazit")),
    (x_s3(342.5) + 1.15, 343.15, 16, "rechts", 30.0, "katamaran", "heck", 4, {}),
    (x_s3(328.0) - 1.15, 327.35, 10, "links", 30.0, "segel", "heck", 12, dict(licht=False)),
    (x_s3(334.0) - 1.15, 333.35, 9, "links", 30.0, "motor-offen", "heck", 3, dict(licht=False)),
    (x_s3(340.0) - 1.15, 339.35, 11, "links", 30.0, "segel-holz", "heck", 2, dict(licht=False)),
    # Fischerkai: llaüts in der Kerbe, Heck an der schrägen Kante
    (93.2, 282.6, 9, "rechts", 32.0, "llaut", "heck", 1, dict(farbe=(47, 111, 184), licht=False)),
    (91.3, 285.5, 10, "rechts", 32.0, "llaut", "heck", 4, dict(farbe=(216, 53, 42), licht=False)),
    (89.3, 288.4, 8, "rechts", 32.0, "llaut", "heck", 9, dict(farbe=(232, 168, 44), licht=False)),
    (88.2, 291.3, 10, "rechts", 32.0, "llaut", "heck", 5, dict(farbe=(31, 154, 168), kabine=True, licht=False)),
    (99.7, 279.3, 8, "links", -24.0, "llaut", "heck", 11, dict(farbe=(138, 79, 176), licht=False)),
    (110.0, 275.0, 7, "rechts", _D12, "motor-offen", "mitte", 2, dict(licht=False)),
    # Ankerlieger und Beiboote im Becken
    (128.0, 312.0, 16, "links", 24.0, "segel", "mitte", 3, dict(rumpf="weiss", licht=False)),
    (152.0, 331.0, 18, "rechts", -18.0, "segel-holz", "mitte", 7, dict(licht=False)),
    (178.0, 318.0, 16, "oben", 14.0, "katamaran", "mitte", 6, dict(licht=False)),
    (150.0, 357.0, 56, "links", 8.0, "super-explorer", "mitte", 5, dict(rumpf="gruen", name=True)),
    (100.0, 336.0, 22, "unten", -34.0, "segel-ketsch", "mitte", 9, dict(rumpf="rot", licht=False)),
    (146.0, 285.9, 5, "rechts", 40.0, "schlauch", "mitte", 2, dict(licht=False)), (178.6, 292.6, 5, "links", 10.0, "schlauch", "mitte", 5, dict(licht=False)),
    (166.0, 351.0, 6, "rechts", -30.0, "schlauch", "mitte", 3, dict(licht=False)), (309.5, 343.0, 5, "unten", 20.0, "schlauch", "mitte", 7, dict(licht=False)),
    (330.3, 289.4, 14, "unten", _DW, "polizei", "heck", 1, dict(licht=False)),
    # auf Reede und vor der Mole
    (98.0, 377.0, 56, "rechts", -14.0, "faehre-alt", "mitte", 3, dict(licht="faehre")),
    (270.0, 366.0, 22, "links", -16.0, "segel-ketsch", "mitte", 4, dict(rumpf="weiss", licht=False)),
    (322.0, 357.0, 18, "oben", 22.0, "motor", "mitte", 11, dict(rumpf="marine", licht=False)),
    (256.0, 380.5, 16, "rechts", 12.0, "katamaran", "mitte", 9, dict(licht=False)),
    (18.0, 297.0, 12, "unten", 28.0, "segel", "mitte", 14, dict(rumpf="marine", licht=False)),
    (6.5, 352.0, 9, "oben", 20.0, "llaut", "mitte", 6, dict(farbe=(46, 150, 106), licht=False)),
    (52.0, 381.0, 8, "links", 16.0, "motor-offen", "mitte", 8, dict(licht=False)),
]


def _stege():
    """zweite Reihe an den Yachtstegen 1 und 2: kleinere Boote zwischen den Liegeplätzen des Plans"""
    out = []
    arts = (("motor-offen", 9, "weiss"), ("segel", 11, "marine"), ("motor", 12, "creme"), ("segel-holz", 12, None), ("motor-offen", 10, "silber"), ("segel", 13, "rot"),
            ("motor", 13, "weiss"), ("schlauch", 6, None), ("katamaran", 11, None), ("motor", 11, "anthrazit"), ("segel", 10, "creme"), ("motor-offen", 8, "marine"))
    k = 0
    for fx, ys_l, ys_r in ((x_s2, (304.3, 311.7, 319.2, 326.6), (300.6, 304.3, 311.7, 319.2, 326.6)), (x_s1, (296.2, 307.2, 314.2, 321.4, 328.6), (296.0, 299.8, 307.0, 314.2, 320.9))):
        for y in ys_l:
            a, L, r = arts[k % len(arts)]; k += 1
            out.append((fx(y) - 1.5, y, L, "links", _DS, a, "heck", 20 + k, dict(licht=False, **({"rumpf": r} if r else {}))))
        for y in ys_r:
            a, L, r = arts[(k * 5 + 1) % len(arts)]; k += 1
            out.append((fx(y) + 1.4, y, L, "rechts", _DS, a, "heck", 40 + k, dict(licht=False, **({"rumpf": r} if r else {}))))
    return out


BOOTE_HAND += _stege()

# Namensschilder der Yachten aus BOOTE: (Heck x, Heck y, lage, Startwert)
NAMEN_PLAN = [(179.75, 290.2, "rechts", 11), (147.35, 284.15, "rechts", 12), (PARTY[0], PARTY[1], "unten", 13)]
_RI = {"rechts": (1, 0), "links": (-1, 0), "unten": (0, 1), "oben": (0, -1)}


def _heck(b):
    """Heck (Felder) eines Boots aus BOOTE_HAND"""
    x, y, m, lage, dreh, art, anker = b[:7]
    if anker == "heck": return x, y
    g = math.radians({"rechts": 0, "unten": 90, "links": 180, "oben": 270}[lage] + dreh)
    return x - math.cos(g) * m / 4, y - math.sin(g) * m / 4          # m Meter = m/2 Felder; halbe Länge = m/4


# ---------------------------------------------------------------- Dinge
def _wand(x, y):
    """Zeile des begehbaren Felds direkt unter der Hauswand bei (x, y ± 2): dorthin gehört, was an der Wand lehnt. None, wenn dort keine Wand ist."""
    import render as R
    D = R.daten(); geh = D["geh"]; kl = D["kl"]; c = int(x)
    for r in sorted(range(int(y) - 2, int(y) + 3), key=lambda r: abs(r + 0.5 - y)):
        if geh[r, c] and not geh[r - 1, c] and kl[r - 1, c] == S.GEBAEUDE: return float(r)
    return None



def _kai_ost(x, dy=0.0): return (x, y_ost(x) + dy)
def _kai_west(x, dy=0.0): return (x, y_west(x) + dy)


def _baeume():
    out = []
    for i, x in enumerate(range(131, 220, 8)):                    # Palmen am Ostkai, Wasserseite des Bands
        if any(abs(x - q) < 2.0 for q in (127, 155, 219)) or 166 < x < 178: continue
        out.append(("gruen:palme", float(x), float(round(band_y(x) + 2.6)), dict(R=(40, 34, 40, 46)[i % 4], seed=30 + i)))
    for i, x in enumerate(range(249, 314, 7)):                    # Platanen am Westkai
        if any(abs(x - q) < 2.0 for q in (271, 289, 256.5, 260.5)): continue
        out.append(("gruen:platane", float(x), float(round(band_y(x) + 2.6)), dict(scheibe=("rost", "erde")[i % 2], seed=50 + i)))
    for i, x in enumerate((135, 143, 151, 159, 167, 175, 199, 215)):       # Landseite des Bands: zweite Reihe, versetzt
        out.append(("gruen:palme", float(x), float(round(band_y(x) - 2.6)), dict(R=(34, 40, 46, 40)[i % 4], seed=70 + i)))
    for i, x in enumerate((266, 273, 280, 294, 301, 308)):
        out.append(("gruen:platane", float(x), float(round(band_y(x) - 2.6)), dict(scheibe=("erde", "rost")[i % 2], seed=80 + i)))
    for x in (226, 231, 236, 240):                                # Baumraster auf der Pier (Luftbild)
        for y in (304, 308, 312):
            out.append(("gruen:olive", float(x), float(y), dict(R=22, seed=x + y)))
    out += [("gruen:olive", 222.0, 326.0, dict(R=22, seed=4)), ("gruen:olive", 221.0, 332.0, dict(R=22, seed=5)), ("gruen:olive", 219.0, 340.0, dict(R=22, seed=6)),
            ("gruen:palme", 69.0, 267.0, dict(R=46, seed=3)), ("gruen:palme", 75.0, 265.0, dict(R=40, seed=8)), ("gruen:palme", 64.0, 272.0, dict(R=34, seed=1))]
    return out


def _kai_zeug():
    """Leitern, Rettungsringe, Stromsäulen, Ringe, Flecken entlang der Kaikanten"""
    out = []
    for x in (118.0, 145.5, 178.0, 204.5): out.append(("hafen:leiter", x, y_ost(x) + 0.05, dict(lage="unten", dreh=_D12)))
    for x in (262.5, 291.0, 314.0): out.append(("hafen:leiter", x, y_west(x) + 0.05, dict(lage="unten", dreh=_DW)))
    for y in (300.5, 322.0, 344.0): out.append(("hafen:leiter", x_pl(y) - 0.05, y, dict(lage="links", dreh=12.4)))
    for y in (306.0, 328.0, 349.0): out.append(("hafen:leiter", x_pr(y) + 0.05, y, dict(lage="rechts", dreh=12.0)))
    for x, y in ((140, 277), (175, 284), (208, 291), (280, 293), (300, 290), (220, 315), (242, 322), (52, 318), (40, 338), (27, 360), (75, 293)):
        out.append(("hafen:rettungsring", float(x), float(y)))
    for x, y, kab in ((123, 275, (14, 60)), (148, 280, (10, 70)), (181, 287, (8, 62)), (222, 303, (-46, 20)), (220, 310, (-44, 36)), (218, 325, (-44, 20)), (217, 332, (-44, 26)),
                      (245, 309, (44, 8)), (242, 323, (44, 8)), (239, 338, (46, 8)), (231, 357, (-30, 40))):
        out.append(("hafen:stromsaeule", float(x), float(y), dict(kabel=kab, seed=x)))
    for i, x in enumerate((112, 127, 143, 158, 174, 189, 205, 218)): out.append(("hafen:ring", x + 0.5, y_ost(x + 0.5) - 0.25, dict(lage="unten", seed=i)))
    for i, x in enumerate((255, 268, 283, 297, 309, 321)): out.append(("hafen:ring", x + 0.5, y_west(x + 0.5) - 0.25, dict(lage="unten", seed=i)))
    flecken = ((115.5, 274.6, "nass"), (131.2, 278.0, "rost"), (151.5, 281.9, "oel"), (168.4, 285.6, "nass"), (186.5, 289.3, "rost"), (199.5, 292.2, "nass"), (214.5, 295.0, "oel"),
               (259.5, 298.2, "nass"), (274.5, 295.6, "rost"), (294.5, 292.2, "nass"), (316.5, 288.3, "oel"), (221.5, 318.5, "rost"), (241.5, 330.5, "nass"), (225.5, 354.5, "oel"),
               (72.5, 280.5, "nass"), (70.5, 277.0, "nass"), (76.5, 290.5, "rost"), (48.5, 322.5, "nass"), (33.5, 348.5, "rost"), (86.5, 287.5, "oel"))
    for i, (x, y, art) in enumerate(flecken): out.append(("boden:hafen_klein", x, y, dict(art=art, seed=i, z=-1)))
    for i, (x, y) in enumerate(((137.5, 270.5), (158.5, 276.5), (196.5, 284.5), (224.5, 289.5), (249.5, 293.5), (276.5, 290.5), (302.5, 286.5), (230.5, 306.5), (237.5, 316.5), (70.5, 270.5), (140.5, 262.5), (300.5, 277.5))):
        out.append(("boden:hafen_klein", x, y, dict(art="deckel_" + ("rund", "eckig", "klein")[i % 3], seed=i, z=-1)))
    for i, (x, y) in enumerate(((120.5, 273.2), (163.5, 283.2), (211.5, 293.0), (266.5, 296.2), (305.5, 289.4), (219.5, 329.5), (243.5, 312.5), (46.5, 326.5), (72.5, 286.5), (126.5, 262.2))):
        out.append(("boden:hafen_klein", x, y, dict(art="riss", seed=i, z=-1)))
    return out


def _yacht_zeug():
    """Gangway, Teppich, Schuhkorb an den großen Yachten"""
    out = []
    for hx, s in ((123.6, 1), (148.4, 2), (180.8, 3)):                        # Ostkai, längs: Gangway vom Heck schräg zum Kai
        out.append(("hafen:gangway", hx + 1.6, y_ost(hx + 1.6) + 1.15, dict(lage="oben", dreh=_D12, laenge=44, seed=s)))
        out.append(("hafen:teppich", hx + 1.6, y_ost(hx + 1.6) - 0.3, dict(lage="oben", dreh=_D12, laenge=56, z=-1, seed=s)))
        out.append(("hafen:schuhkorb", float(round(hx + 3)), float(round(y_ost(hx + 3) - 1.5)), dict(seed=s)))
    for y, s in ((304.0, 4), (311.5, 5), (325.5, 6), (333.0, 7)):             # Pier links
        out.append(("hafen:gangway", x_pl(y) - 0.25, y + 0.05, dict(lage="rechts", dreh=12.4, laenge=40, seed=s)))
        out.append(("hafen:teppich", x_pl(y) + 0.9, y + 0.25, dict(lage="rechts", dreh=12.4, laenge=48, z=-1, seed=s)))
    for y, s in ((309.0, 8), (323.0, 9), (338.0, 10)):                        # Pier rechts
        out.append(("hafen:gangway", x_pr(y) + 0.25, y + 0.05, dict(lage="links", dreh=12.0, laenge=40, seed=s)))
        out.append(("hafen:teppich", x_pr(y) - 0.9, y - 0.2, dict(lage="links", dreh=12.0, laenge=48, z=-1, seed=s)))
    # Party-Yacht: Gangway zum Stegkopf, roter Teppich auf dem Steg
    out.append(("hafen:teppich", x_s2(333.4), 333.4, dict(lage="oben", dreh=_DS, laenge=110, breite=30, z=-1)))
    # Anleger: Planke zum Boot vom Strand
    out.append(("hafen:planke", 257.5, y_west(257.5) + 0.55, dict(lage="oben", dreh=_DW, laenge=40)))
    return out


def _fischerkai():
    return [
        ("hafen:fischkisten", 71.0, 278.2, dict(seed=1)), ("hafen:fischkisten", 69.0, 281.2, dict(seed=4)),      # die beiden Verkaufsstellen des Plans
        ("hafen:waage", 73.0, 280.0, dict(seed=1)), ("hafen:fass", 74.0, 278.0, dict(seed=2)), ("hafen:fass", 68.0, 279.0, dict(seed=3)),
        ("hafen:netz", 76.0, 284.2, dict(laenge=104, breite=64, lage="unten", dreh=-28, z=-1)),
        ("hafen:netz", 80.5, 289.0, dict(laenge=90, breite=56, lage="unten", dreh=-30, farbe=((200, 87, 74), (147, 58, 50)), z=-1, seed=2)),
        ("hafen:netz", 73.5, 291.0, dict(laenge=80, breite=50, lage="rechts", dreh=10, z=-1, seed=5)),
        ("hafen:taurolle", 83.0, 287.0, dict(seed=1)), ("hafen:taurolle", 86.0, 282.0, dict(seed=2)), ("hafen:taurolle", 79.0, 294.0, dict(seed=3)),
        ("hafen:fass", 88.0, 279.0, dict(seed=5)), ("hafen:poller-stein", 85.0, 289.0, dict(tau=True)), ("hafen:poller-stein", 88.0, 284.0, dict(tau=True)),
        ("hafen:kran", 66.5, 278.5, dict(laenge=110, farbe=(47, 111, 184))),                                      # auf der Mauer am Aufgang zur Mole
        ("hafen:slip", 92.6, 276.3, dict(lage="unten", dreh=-20, laenge=150, breite=74)),
        ("boden:rosette", 71.0, 269.0, dict(r=56, z=-1)),
        ("gruen:lichterkette", 78.9, 272.6, dict(nach=(72.0, 276.9))), ("gruen:menuetafel", 80.6, 274.3, dict(typ="aufsteller", zeichen="fisch")),
        ("gruen:muelleimer", 66.0, 274.0, dict(typ="korb")), ("gruen:wegweiser", 84.0, 276.0, dict(n=2)),
        ("hafen:netz", 84.4, 279.4, dict(laenge=84, breite=52, lage="unten", dreh=-32, z=-1, seed=7)),
        ("hafen:taurolle", 77.0, 286.0, dict(seed=4)), ("hafen:fass", 81.0, 284.0, dict(seed=6)), ("gruen:handkarren", 76.0, 281.0, dict(typ="kisten", seed=2)),
        ("gruen:olive", 79.0, 279.0, dict(R=30, seed=2)), ("gruen:palme", 86.0, 272.0, dict(R=40, seed=5)), ("gruen:palme", 76.0, 268.0, dict(R=34, seed=6)),
        ("hafen:netz", 46.6, 326.4, dict(laenge=64, breite=40, lage="unten", dreh=31, z=-1, seed=3)),                      # Netze zum Trocknen auf der Mole
        ("hafen:netz", 35.2, 345.2, dict(laenge=60, breite=38, lage="unten", dreh=31, farbe=((200, 87, 74), (147, 58, 50)), z=-1, seed=4)),
        ("hafen:taurolle", 45.0, 330.0, dict(seed=7)), ("hafen:fass", 34.0, 349.0, dict(seed=8)), ("hafen:taurolle", 24.0, 364.0, dict(seed=9)),
    ]


def _promenade():
    """Kleinigkeiten an den Hauswänden und auf den Feldecken"""
    out = [
        ("boden:rosette", 236.0, 295.0, dict(r=92, z=-1)),                                                        # Rund um den Obelisken
        ("boden:rosette_klein", 232.5, 302.0, dict(z=-1)),
        ("gruen:fahne", 229.0, 300.0, dict(farben="spanien", seed=1)), ("gruen:fahne", 231.0, 300.0, dict(farben="europa", seed=2)), ("gruen:fahne", 233.0, 300.0, dict(farben="blauweiss", seed=3)),
        ("gruen:stadtplan", 229.0, 291.0), ("gruen:wegweiser", 243.0, 299.0, dict(n=4)), ("gruen:uhr", 259.0, 293.0), ("gruen:stadtplan", 259.0, 295.0),
        ("gruen:fahne", 262.0, 296.0, dict(farben="tuerkis", seed=4)), ("gruen:telefonzelle", 244.0, 292.0), ("gruen:briefkasten", 230.0, 321.0),
        ("gruen:wegweiser", 232.0, 354.0, dict(n=2)),
        ("gruen:fahne", 20.0, 372.0, dict(farben="spanien", seed=7)),
    ]
    eimer = ((128, 268), (156, 275), (186, 284), (214, 290), (234, 291), (252, 296), (272, 292), (290, 290), (313, 288), (223, 316), (234, 316), (53, 314), (43, 332), (31, 353), (120, 269), (200, 278), (274, 277), (300, 275))
    for i, (x, y) in enumerate(eimer): out.append(("gruen:muelleimer", float(x), float(y), dict(typ=("pfosten", "korb", "trenn")[i % 3], seed=i)))
    # Töpfe an den Hauswänden (an die Wand gerückt)
    wand = ((126.2, 257.25), (130.4, 257.25), (138.4, 257.75), (141.8, 258.3), (148.6, 258.75), (153.5, 259.85), (156.5, 259.85), (159.6, 260.85), (166.6, 262.45), (170.6, 263.15), (173.5, 263.35),
            (182.6, 264.75), (185.5, 265.65), (192.4, 275.05), (196.5, 275.5), (201.6, 276.9), (207.4, 277.6), (211.5, 278.25), (216.6, 279.45),
            (279.4, 273.45), (283.5, 273.6), (292.5, 273.8), (296.4, 273.95), (300.6, 274.1), (303.5, 274.15), (307.5, 274.1), (311.4, 274.0), (245.4, 286.45), (249.5, 286.3), (253.4, 285.8), (259.5, 284.35), (263.5, 284.35))
    for i, (x, y) in enumerate(wand):
        r = _wand(x, y)
        if r is None: continue
        if i % 4 == 3: out.append(("gruen:topfgruppe", x, r + 0.24, dict(n=3, seed=i)))
        else: out.append(("gruen:topf", x, r + 0.22, dict(pflanze=("geranie", "boug", "oleander", "zitrone", "lavendel", "palme", "agave")[i % 7], groesse=("k", "g", "k", "xl")[i % 4], topf=("ton", "kalk", "blau", "ton")[i % 4], seed=i)))
    # Mopeds und Roller an der Wand
    for name, x, y, opt in (("gruen:roller", 294.5, 274.4, dict(typ="moped", richtung=90, helm=True, seed=1)), ("gruen:roller", 295.5, 274.4, dict(typ="roller", richtung=90, seed=2)),
                            ("gruen:roller", 308.5, 274.4, dict(typ="roller", richtung=90, seed=3)), ("gruen:roller", 198.6, 276.2, dict(typ="roller", richtung=90, helm=True, seed=5)),
                            ("gruen:roller", 250.5, 286.5, dict(typ="moped", richtung=90, seed=6)), ("gruen:fahrrad", 212.5, 278.9, dict(typ="stadt", seed=2)),
                            ("gruen:fahrrad", 280.5, 273.75, dict(typ="korb", seed=3)), ("gruen:fahrrad", 139.5, 258.0, dict(typ="renn", seed=4)),
                            ("gruen:roller", 154.5, 260.0, dict(typ="moped", richtung=90, seed=4)), ("gruen:fahrrad", 169.5, 263.0, dict(typ="stadt", seed=7))):
        r = _wand(x, y)
        if r is not None: out.append((name, x, r + 0.42, opt))
    out += [("gruen:postkartenstaender", 143.5, 258.75, dict(seed=3))]              # an der Auslage von laden-18 (Stelle „verkauf“)
    # Lichterketten über den Terrassen (leuchten nachts: LICHT)
    for a, b, bunt in KETTEN: out.append(("gruen:lichterkette", a[0], a[1], dict(nach=b, bunt=bunt)))
    out += [("gruen:wimpelkette", 254.0, 293.4, dict(nach=(261.0, 292.6))), ("gruen:wimpelkette", 78.9, 270.2, dict(nach=(69.0, 264.6)))]
    return out


KETTEN = [((283.8, 273.6), (287.4, 277.3), False), ((287.4, 277.3), (291.2, 273.6), False), ((283.8, 277.4), (291.2, 277.4), False),          # lokal-01
          ((311.8, 268.7), (315.4, 272.2), False), ((315.4, 272.2), (319.2, 268.7), False),                                                   # lokal-02
          ((128.8, 257.6), (132.4, 261.3), False), ((132.4, 261.3), (136.2, 257.6), False), ((128.8, 261.4), (136.2, 261.4), False),          # lokal-03
          ((174.8, 264.6), (178.4, 268.3), False), ((178.4, 268.3), (182.2, 264.6), False),                                                   # lokal-04
          ((159.8, 261.6), (162.4, 264.3), True), ((162.4, 264.3), (165.2, 261.6), True),                                                     # bar-01
          ((321.8, 268.6), (324.4, 271.3), True), ((324.4, 271.3), (327.2, 268.6), True),                                                     # bar-02
          ((300.6, 333.2), (303.4, 330.2), True), ((303.4, 330.2), (306.4, 333.6), True)]                                                     # Stegkopf vor der Party-Yacht

BOJEN = [("gelb", 112.0, 322.0), ("gelb", 136.0, 343.0), ("gelb", 168.0, 344.0), ("gelb", 193.0, 331.0), ("gelb", 190.0, 308.0), ("gelb", 262.0, 322.0), ("gelb", 282.0, 334.0),
         ("fest", 124.2, 314.0), ("fest", 155.4, 329.6), ("fest", 177.4, 314.6), ("fest", 135.6, 359.4), ("fest", 101.4, 332.4),
         ("gruen", 50.0, 373.0), ("gruen", 80.0, 362.0), ("rot", 27.0, 385.5), ("rot", 12.0, 356.0), ("gelb", 340.0, 318.0), ("gelb", 316.0, 340.0), ("fest", 273.4, 364.4), ("fest", 320.6, 359.6), ("gelb", 292.0, 372.0), ("gelb", 228.0, 386.0)]

DINGE = (_band() + _baeume() + _kai_zeug() + _yacht_zeug() + _fischerkai() + _promenade()
         + [("hafen:boje-" + a, x, y, dict(seed=i)) for i, (a, x, y) in enumerate(BOJEN)]
         + [("hafen:gangway", PARTY[0] - 0.15, PARTY[1] + 0.7, dict(lage="oben", laenge=52, seed=3)),                # vom Heck der Party-Yacht zum Stegkopf (Tür stadt-yacht)
            ("hafen:tankstelle", 333.0, 299.0, dict(seed=1)),                                                     # Tankponton im Wasser neben Steg 1
            ("hafen:leuchtfeuer-rot", 16.0, 375.9, dict(hoehe=96)),
            ("hafen:fender-kugel", 252.6, 301.4), ("hafen:fender", 262.5, 299.6), ("hafen:fender", 224.6, 359.2), ("hafen:fender-kugel", 233.8, 360.6)])

WEG = [("denkmal", 16.0, 375.9)]       # Leuchtfeuer der Regeln: hier höher gesetzt (DINGE)

# ---------------------------------------------------------------- Licht
LICHT = [(a[0], a[1], "kette", dict(nach=b, farbe="pink" if bunt else "warm")) for a, b, bunt in KETTEN]
LICHT += [(234.6, 296.4, "laterne", dict(farbe="warm", r=3.4)), (237.4, 296.4, "laterne", dict(farbe="warm", r=3.4)),      # Strahler am Obelisken
          (228.5, 320.4, "schrift", dict(farbe="kalt", b=64, h=8)), (227.0, 333.6, "schrift", dict(farbe="kalt", b=40, h=6)),   # Fährterminal
          (257.5, 295.0, "schrift", dict(farbe="blau", b=22, h=6)),                                                          # Anleger
          (333.0, 297.6, "schrift", dict(farbe="gruen", b=30, h=7)), (333.0, 298.6, "laterne", dict(farbe="kalt", r=3.0)),      # Tankponton
          (78.9, 272.6, "kette", dict(nach=(72.0, 276.9), farbe="warm")), (80.0, 273.4, "schrift", dict(farbe="orange", b=22, h=6)),
          (71.0, 277.6, "laterne", dict(farbe="warm", r=1.8)), (66.5, 276.2, "laterne", dict(farbe="kalt", r=2.0)),
          # Party-Yacht
          (PARTY[0], PARTY[1] + 5.4, "schrift", dict(farbe="pink", b=44, h=30, blink=700, ab="20:00", bis="04:00")),
          (PARTY[0], PARTY[1] + 4.0, "laterne", dict(farbe="lila", r=4.2, blink=1100, ab="20:00", bis="04:00")),
          (PARTY[0], PARTY[1] + 9.0, "laterne", dict(farbe="tuerkis", r=3.6, blink=1500, ab="20:00", bis="04:00")),
          (PARTY[0] - 1.4, PARTY[1] + 1.4, "kette", dict(nach=(PARTY[0] + 1.4, PARTY[1] + 1.4), farbe="gelb")),
          (PARTY[0], PARTY[1] - 0.7, "laterne", dict(farbe="tuerkis", r=2.6))]
LICHT += [dict(x=x, y=y - 0.3, art="feuer", farbe={"gelb": "gelb", "fest": "weiss", "gruen": "gruen", "rot": "rot"}[a], r=1.0, blink=1800 + 370 * (i % 5))
          for i, (a, x, y) in enumerate(BOJEN) if a in ("gruen", "rot") or i % 2 == 0]
for _x in (132.0, 162.0, 178.5, 207.0, 235.0, 257.0, 287.0, 305.0): LICHT.append((_x + 1.0, band_y(_x + 1.0), "laterne", dict(farbe="gelb", r=1.6)))     # Überwege


def _boot_licht():
    """Nachtlichter der Yachten: Salonfenster, Unterwasserstrahler am Heck, Ankerlicht"""
    out = []
    plan = [(191.0, 292.6, "rechts", 46, True), (162.0, 287.3, "rechts", 60, True), (269.0, 301.5, "unten", 15, False), (306.5, 296.0, "unten", 18, False)]
    for b in BOOTE_HAND:
        mehr = b[8]
        if mehr.get("licht") is False: continue
        hx, hy = _heck(b); dx, dy = _RI[b[3]]; L = b[2] / 2
        if mehr.get("licht") == "faehre":
            for t in (0.25, 0.4, 0.55, 0.7): out.append((hx + dx * L * t, hy + dy * L * t, "fenster", dict(farbe="kalt", b=40, h=6)))
            out.append((hx, hy - 0.4, "laterne", dict(farbe="kalt", r=3.2)))
            continue
        out.append((hx + dx * L * 0.45, hy + dy * L * 0.45, "fenster", dict(farbe="warm", b=14, h=8)))
        out.append((hx + dx * L * 0.6, hy + dy * L * 0.6, "fenster", dict(farbe="warm", b=10, h=6)))
        if b[2] >= 26: out.append((hx - dx * 0.5, hy - dy * 0.5, "laterne", dict(farbe=("blau", "tuerkis", "lila")[b[7] % 3], r=2.4)))
    for x, y, lage, m, gross in plan:
        dx, dy = _RI[lage]
        out.append((x + dx * 1.0, y + dy * 1.0, "fenster", dict(farbe="warm", b=16, h=8)))
        if gross: out += [(x - dx * (m / 4 + 0.5), y - 2.4 if lage == "rechts" else y, "laterne", dict(farbe="blau", r=2.6)), (x + dx * 4.0, y + 0.8, "fenster", dict(farbe="warm", b=12, h=6))]
    return out


LICHT += _boot_licht()


# ---------------------------------------------------------------- freies Zeichnen
def _mole_maske(fenster, np):
    """Wasser an der Seeseite der Mole und der Küste davor, bis 62 Pixel vom Land"""
    from scipy import ndimage as ndi
    wasser = fenster.klasse == S.WASSER
    Y, X = np.mgrid[0:fenster.h, 0:fenster.w]
    fx = (X + fenster.x0) / 32.0; fy = (Y + fenster.y0) / 32.0
    see = np.where(fy < 300, fx < 66, -46 * (fy - 296) - 88 * (fx - 62) > 0) & (fy > 246) & (fy < 377.5) & (fx < 70)
    m = wasser & see
    if not m.any(): return None, None
    dist = ndi.distance_transform_edt(wasser)
    return m & (dist < 62) & fenster.maske("hafen"), m & (dist > 36)


def ZEICHNE(base, top, fenster):
    import numpy as np
    # --- Wellenbrecher an der Seeseite der Mole, Möwen darauf
    if fenster.drin(40, 310, 75):
        m, nass = _mole_maske(fenster, np)
        if m is not None and m.any(): T.steinwurf(base, m, fenster.x0, fenster.y0, seed=7, nass=nass)
        for i, (x, y) in enumerate(((57.2, 296.0), (50.4, 314.2), (44.3, 324.6), (37.2, 336.4), (30.6, 347.5), (24.0, 358.4), (60.6, 268.4), (61.0, 281.0), (17.4, 369.6))):
            if fenster.drin(x, y, 1): T.moewe(base, *fenster.px(x, y), seed=i)
    for i, (x, y, r, n) in enumerate(((27.0, 316.0, 36, 4), (10.5, 340.0, 26, 3), (38.0, 290.0, 20, 2))):       # Möwenfelsen vor der Mole
        if fenster.drin(x, y, 3): T.moewenfels(base, *fenster.px(x, y), r=r, seed=20 + i, moewen=n)
    # --- Unterwasserstrahler (heller Schein hinter dem Heck der großen Yachten), vor den Booten gemalt
    for b in BOOTE_HAND:
        if b[8].get("name") and fenster.drin(b[0], b[1], 3):
            hx, hy = _heck(b); dx, dy = _RI[b[3]]
            T.unterwasser(base, *fenster.px(hx - dx * 0.9, hy - dy * 0.9), r=24)
    # --- Boote von Hand
    for x, y, m, lage, dreh, art, anker, seed, mehr in BOOTE_HAND:
        if not fenster.drin(x, y, 6 + m / 2): continue
        opt = {k: v for k, v in mehr.items() if k not in ("name", "licht")}
        KF.boot(base, top, *fenster.px(x, y), m * 16, lage, art, seed, dreh, anker, **opt)
    # --- Namensschilder am Heck
    schilder = [(*_heck(b), b[3], 100 + i) for i, b in enumerate(BOOTE_HAND) if b[8].get("name")] + NAMEN_PLAN
    for hx, hy, lage, seed in schilder:
        if not fenster.drin(hx, hy, 2): continue
        dx, dy = _RI[lage]; px, py = fenster.px(hx + dx * 0.32, hy + dy * 0.32)
        T.namensschild(base, px, py, seed, quer=dy != 0)
    # --- Party-Yacht
    if fenster.drin(PARTY[0], PARTY[1] + 10, 16):
        px, py = fenster.px(PARTY[0], PARTY[1])
        T.party(base, top, px, py, PARTY[2] * 16)
        for (x, y), art in (((300.4, 343.6), "flamingo"), ((307.6, 349.0), "einhorn"), ((299.8, 351.4), "ring"), ((308.2, 340.6), "ring"), ((300.9, 357.5), "flamingo")):
            T.schwimmtier(base, *fenster.px(x, y), art)
    # --- Fährterminal: aus dem grauen Kiesdach wird ein helles Lamellendach (nur die Dachfarben werden umgefärbt, Aufbauten und Schatten bleiben)
    if fenster.drin(227, 336, 24):
        (ax, ay), (bx, by) = fenster.px(219, 320.5), fenster.px(236, 352)
        ax, ay, bx, by = max(0, ax), max(0, ay), min(fenster.w, bx), min(fenster.h, by)
        if bx > ax and by > ay:
            from PIL import Image
            a = np.asarray(base.crop((ax, ay, bx, by))).copy(); rgb = a[..., :3]
            Y, X = np.mgrid[ay + fenster.y0:by + fenster.y0, ax + fenster.x0:bx + fenster.x0]
            lat = (X + (Y * 0.22).astype(np.int64)) % 12
            grau = KH.C.DACH_GRAU; hell = KH.C.DACH_KALK
            dach = np.zeros(rgb.shape[:2], bool); kante = np.zeros_like(dach)
            for i, c in enumerate(grau):
                t = (rgb == np.array(c, np.uint8)).all(2)
                if i < 3: dach |= t
                else: kante |= t
            rgb[dach & (lat < 6)] = hell[0]; rgb[dach & (lat >= 6)] = hell[1]; rgb[dach & ((lat == 0) | (lat == 6))] = hell[2]
            rgb[dach & (Y % 64 == 0)] = hell[3]; rgb[kante] = hell[3]
            base.paste(Image.fromarray(a), (ax, ay))
    # --- Ölfilm
    for i, (x, y, r) in enumerate(((335.4, 302.2, 24), (88.6, 294.6, 18), (233.6, 366.0, 26), (212.0, 300.4, 14), (270.6, 304.6, 12), (64.0, 322.0, 12))):
        if fenster.drin(x, y, 3): T.oelfilm(base, *fenster.px(x, y), r=r, seed=i)
