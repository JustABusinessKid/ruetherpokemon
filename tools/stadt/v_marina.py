"""Viertel „marina“ der Stadtkarte: La Marina zwischen Hafenzeile und Mauer mit Hippiemarkt; zweiter Teil: Plaça de sa Riba an der Ostspitze.
Felder x 80–327 / y 170–286. Karte der Viertel: python tools/stadt/viertel.py datei.png · Anleitung mit allen Bausteinen: tools/stadt/NOTES.md

Diese Datei gehört dem Viertel-Agenten. Das Gerüst (render.py) hat das Viertel schon nach Regeln bebaut; hier steht, was davon abweicht und was
dazukommt. Alles ist freiwillig: Was fehlt, gilt als leer. KOORDINATEN SIND FELDER DER KARTE (Kommazahlen erlaubt, x.5 = Feldmitte, 32 Pixel je
Feld); Längen und Größen der Bausteine bleiben Pixel. Nur im eigenen Viertel zeichnen (DINGE außerhalb entfallen mit einer Meldung).

Ansehen:   python tools/stadt/bake.py viertel marina datei.png [zoom]        das ganze Viertel (Vorgabe zoom 0.5, außerhalb abgedunkelt)
           python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan]     Ausschnitt in Feldern; „plan“ blendet Gitter, Orte, Plätze, Hausnummern ein
Nachsehen: python tools/stadt/bake.py haeuser marina      Häuser: Kennung, Felder, Fläche, was die Regeln gewählt haben
           python tools/stadt/bake.py plaetze marina      Parzellen, Liegeplätze und alle Stellen des Plans im Viertel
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
    je Liegeplatz „<ort>:<nummer>“ (Liste: bake.py plaetze marina); laenge in Metern, dx/dy in Pixeln, alles Weitere geht an k_hafen.boot.
def ZEICHNE(base, top, fenster):   freies Zeichnen, zuletzt. fenster: tools/stadt/render.py, Klasse Fenster.
    x, y = fenster.px(241.5, 172.0)                    Feld -> Bildpixel; fenster.P([(x, y), …]) für Listen; fenster.pm(x, y) aus Metern
    if not fenster.drin(241.5, 172.0): return          liegt die Stelle im Ausschnitt (oder bis 5 Felder daneben)? Sonst nichts tun: spart Zeit
    fenster.ding(base, top, "mauern:kanone", 162.5, 195.5, richtung=90)      ein Baustein wie in DINGE
    KH.haus(base, top, fenster.P([(230, 100), (236, 100), (236, 106), (230, 106)]), 3, "stein", seed=1)     jeder Baustein direkt (Pixel!)
    fenster.maske("marina"), fenster.begehbar, fenster.klasse, fenster.hoehe, fenster.rechteck(x0, y0, x1, y1)     Masken je Pixel (numpy)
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
    bewuchs-gruen, bewuchs-fels. Was eine Regel wo setzt: bake.py plaetze marina (Abschnitt „Regeln“).

Feste Regel: Wo ein Feld begehbar ist, steht nichts Festes mitten darauf. Festes gehört an die Hauswand, auf nicht begehbare Felder (Hof, Grün,
Hang), auf Feldecken (ganzzahlige Koordinaten: Masten, Stämme, Poller) oder an eine Stelle des Plans (Bank am Sitzplatz, Tisch am Sitzplatz)."""
import numpy as np
from PIL import Image, ImageDraw

# ================================================================ La Marina: was hier von Hand gesetzt ist
# Häuser      v_marina_haus.py: alle 158 Häuser mit Geschossen, Putz, Dach, Front, Farbe der Läden (Zonen kern, markt, mauer, poblenou, riba).
#             64 Häuser tragen eine Ladenfront nach dem Thema ihrer Gasse (Carrer de sa Creu: Mode, Leder, Hüte; unter der Mauer: Bodega, Bäckerei …).
# Kirche      v_marina_kirche.py: Església de Sant Elm mit Ziegeldach, First, Giebelfront mit Portal (unten, zum Carrer de Mar) und Glockenturm.
# Parzellen   FRONTEN (14 Parzellen des Plans), WARE und SCHILDER für die Läden mit seitlichem Eingang, _souvenirladen für die Tür stadt-laden.
# Hippiemarkt MARKT: Stände an den Standplätzen des Plans mit Teppich davor, Lichterketten von Stand zu Stand, Rosette am Treffpunkt.
# Sa Riba     Stände unter den Platanen, Lichterketten, Fischernetze, Denkmal für die Leute des Meeres (_denkmal) auf dem festen Streifen am Platzrand.
# Gassen      v_marina_dinge.py: Wäsche, Lichterketten, Wimpel, Sonnensegel über den Gassen (top), Töpfe, Bänke, Räder, Mopeds, Rankgitter, Kästen am Fuß
#             der Hauswände, Bäume in den Höfen, Kanaldeckel und Flecken am Boden, Ware neben den Fronten, Leuchtschilder und Ketten für die Nacht.
# Erfunden    Die Baumreihe mit Laternen und Trinkbrunnen am Carrer de Josep Verdera (im Plan sehr breit). Welches Haus welchen Laden hat, Farben und Geschosse der einzelnen Häuser, Lage von Portal und Turm der Kirche, das Denkmal (nachempfunden),
#             der Wandbrunnen an der Plaça de sa Font (der echte Brunnen steht frei), alle Schilder (nur Zeichen, keine Namen).
# Festes steht nur auf festen Feldern, am Fuß einer Hauswand oder an einer Stelle des Plans (Stand); alles über den Gassen liegt in top.
import scene as S, k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM      # noqa: F401  (für ZEICHNE)
import pal_haeuser as C, k_haeuser_teile as T
import v_marina_haus as VH, v_marina_dinge as VD, v_marina_kirche as KIRCHE

# ---------------------------------------------------------------- Häuser: Tabelle in v_marina_haus.py (jedes Haus eine Zeile)
_LADEN = dict(gruen=C.GRUEN, blau=C.BLAU, holz=C.HOLZ, dunkelholz=C.DUNKELHOLZ, tuerkis=C.TUERKIS, weiss=C.WEISS)


def _haus(n, putz, dach, front, laden, zeug):
    e = dict(geschosse=n, stil=dict(stil=putz, laden=[_LADEN[laden]]), dach=dach, reihe=False)
    if front: e["front"] = front
    if zeug is not None: e["dachzeug"] = zeug
    return e


STIL = dict(
    geschosse=(2, 4), stile=("weiss", "weiss", "kalk", "ocker", "sand"),
    bewuchs={"hof": ("garten", 0.9)},                                          # Innenhöfe: Zitronen, Feigen, Töpfe statt kahler Beete
    haus={k: _haus(*v) for k, v in VH.HAEUSER.items()},
)
# der lange Block am Carrer de Riambau bleibt eine Zeile aus drei Häusern mit Bäckerei und Modeladen
STIL["haus"][323686487] = dict(reihe=dict(breite=(80, 128), fronten=["bäckerei", None, "mode"], geschosse=(3, 4), stile=("sand", "weiss", "ocker")), dach="grau")

# ---------------------------------------------------------------- Parzellen des Plans
FRONTEN = {
    "laden-01": dict(art="souvenir", farbe=C.GELB, breite=96, seed=4),                       # Carrer de Josep Verdera, Front auf der Fassade
    "laden-02": dict(art="mode", farbe=C.TUERKIS, breite=104, seed=8),
    "laden-05": dict(art="leder", farbe=C.DUNKELHOLZ, breite=96, seed=3),                    # Carrer de sa Creu
    "lokal-05": dict(art="eis", breite=88, seed=6, licht="pink"),                            # Plaça de sa Tertúlia
    "lokal-10": dict(art="saft", breite=88, seed=2, licht="orange"),                         # Carrer des Paraires
    # Eingang an der Seite oder Rückseite des Hauses: Sonnensegel vom Gerüst, die Ware davor zeichnet ZEICHNE (WARE)
    "laden-03": dict(art="keramik", farbe=C.BLAU, auslage=False), "laden-04": dict(art="schmuck", farbe=C.ORANGE, auslage=False),
    "laden-06": dict(art="hut", farbe=C.GELB, auslage=False), "laden-07": dict(art="mode", farbe=C.WEISS, auslage=False),
    "laden-08": dict(art="souvenir", farbe=C.GELB), "laden-09": dict(art="galerie", farbe=C.SAND[:3], auslage=False),
    "laden-10": dict(art="likör", farbe=C.GRUEN, auslage=False),
    "laden-11": dict(weg=True),                                                              # der große Souvenirladen: Markise, Schild und Ware von Hand (_souvenirladen)
    "bar-09": dict(art="live", farbe=C.NACHT, licht="lila"),
}

# Ware vor den Läden mit seitlichem Eingang: (x, y, Auslage aus k_haeuser_teile.AUSLAGEN, seed, Ebene); Fuß mittig. An der Hauswand neben den
# Verkaufsplätzen; liegt das Haus unter dem Eingang, steht die Ware an der Unterkante des Felds in top (Figuren stehen dahinter).
WARE = [
    (265.08, 229.85, "keramik", 3, "b"), (265.08, 230.85, "keramik", 7, "b"), (265.08, 231.85, "kuebel", 2, "b"),                # laden-03 Keramik
    (260.5, 246.85, "vitrine", 1, "b"), (260.2, 247.85, "vitrine", 5, "b"), (259.95, 248.75, "kuebel", 4, "b"),                # laden-04 Schmuck
    (296.4, 263.0, "huete", 2, "t"), (298.5, 263.0, "huete", 6, "t"), (299.5, 263.0, "koerbe", 3, "t"),                      # laden-06 Hüte
    (279.08, 236.8, "huete", 4, "b"), (279.08, 238.85, "kleider", 1, "b"), (279.08, 239.85, "kleider", 9, "b"),                 # laden-07 Mode
    (272.5, 217.0, "koerbe", 5, "t"), (273.5, 217.0, "postkarten", 2, "t"), (274.4, 217.0, "kleider", 6, "t"),              # laden-08 Souvenir
    (302.92, 238.85, "kuebel", 3, "b"), (302.92, 239.85, "bilder", 1, "b"), (302.92, 240.85, "bilder", 8, "b"),              # laden-09 Galerie
    (309.08, 241.85, "flaschen", 2, "b"), (309.08, 242.85, "flaschen", 5, "b"), (309.08, 243.85, "fass", 1, "b"),            # laden-10 Likör
    (277.92, 262.85, "stapel", 2, "b"), (277.92, 263.85, "kisten", 4, "b"),                                                  # bar-09 Live-Bar: Stühle, Kisten
]
# Hängeschilder an der Wand neben dem Eingang: (x, y, Zeichen, Grundfarbe, Seite), in top
SCHILDER = [(265.05, 227.9, "vase", C.BLAU, 1), (259.95, 248.9, "ring", C.WEINROT, -1), (297.9, 263.1, "hut", C.GRUEN, 1), (279.05, 236.9, "hemd", C.TUERKIS, 1),
            (276.1, 217.05, "sonne", C.GELB, 1), (302.95, 236.9, "rahmen", C.HOLZ, -1), (309.05, 239.9, "flasche", C.GRUEN, 1), (277.95, 260.9, "note", C.NACHT, -1)]

# ---------------------------------------------------------------- Hippiemarkt: Plaça d'Antoni Riquer und Plaça de sa Tertúlia
# Stände an den Standplätzen des Plans, aber mit dem, was es dort abends gibt (Schmuck, Leder, Batik, Räucherwerk, Hüte, Bilder): kein Losstand, kein Obst
MARKT = [(223, 276, "schmuck", 11), (227, 276, "batik", 5), (231, 276, "leder", 7), (235, 276, "raeucher", 3), (239, 276, "hut", 9),
         (223, 282, "bilder", 4), (227, 282, "schmuck", 21), (231, 282, "batik", 8), (235, 282, "hut", 2), (239, 282, "leder", 13),
         (246, 274, "batik", 17), (250, 275, "schmuck", 6), (254, 276, "raeucher", 12),
         (95, 255, "bilder", 5), (100, 256.5, "schmuck", 9), (105, 255, "batik", 2), (110, 256.5, "hut", 4)]                 # Plaça de sa Riba
_TEPPICH = (C.WEINROT, C.BLAU, C.ORANGE, C.TUERKIS, C.ROT, C.GRUEN)
DINGE = list(VD.DINGE)
LICHT = list(VD.LICHT)
for _i, (_x, _y, _typ, _s) in enumerate(MARKT):
    DINGE.append(("gruen:stand", _x, _y + 0.35, dict(typ=_typ, seed=_s)))
    DINGE.append(("hafen:teppich", _x - 0.85, _y + 0.82, dict(lage="rechts", laenge=54, breite=20, farbe=_TEPPICH[_i % 6], z=-1)))      # flach: Kunden stehen darauf
    LICHT.append((_x, _y - 0.75, "laterne", dict(farbe="warm", r=1.7)))                                                         # Lampe unter dem Tuchdach
for _y in (276, 282):                                                                                                           # Lichterketten von Stand zu Stand
    for _x in (223, 227, 231, 235):
        DINGE.append(("gruen:lichterkette", _x + 0.95, _y - 0.95, dict(nach=(_x + 3.05, _y - 0.95), bunt=True, seed=_x)))
        LICHT.append((_x + 0.95, _y - 0.95, "kette", dict(nach=(_x + 3.05, _y - 0.95), farbe=("gelb", "pink", "tuerkis", "orange")[(_x // 4 + _y) % 4])))
DINGE += [
    ("gruen:wimpelkette", 225.0, 272.25, dict(nach=(236.2, 274.9), sack=14, seed=3)),
    ("gruen:lichterkette", 244.0, 270.25, dict(nach=(246.0, 273.1), bunt=True, seed=2)), ("gruen:lichterkette", 246.95, 273.05, dict(nach=(249.05, 274.05), bunt=True, seed=4)),
    ("gruen:lichterkette", 250.95, 274.05, dict(nach=(253.05, 275.05), bunt=True, seed=6)), ("gruen:lichterkette", 254.0, 272.25, dict(nach=(254.0, 275.0), seed=8)),
    ("boden:rosette", 232.5, 279.5, dict(r=40, z=-1)),                                                                          # Treffpunkt in der Mitte des Markts
    # Plaça de sa Riba: Lichterketten von Platane zu Platane, Rosette, Netze der Fischer (flach), auf dem festen Streifen am Platzrand das Denkmal mit Anker
    ("gruen:lichterkette", 97.0, 253.5, dict(nach=(100.0, 255.5), bunt=True, seed=1)), ("gruen:lichterkette", 100.0, 255.5, dict(nach=(106.0, 253.5), bunt=True, seed=2)),
    ("gruen:lichterkette", 106.0, 253.5, dict(nach=(110.0, 255.5), bunt=True, seed=3)), ("gruen:lichterkette", 110.0, 255.5, dict(nach=(116.0, 253.5), bunt=True, seed=4)),
    ("gruen:lichterkette", 116.0, 253.5, dict(nach=(115.0, 257.5), seed=5)),
    ("boden:rosette", 104.5, 251.5, dict(r=40, z=-1)), ("hafen:netz", 106.5, 259.6, dict(laenge=84, z=-1, seed=2)), ("hafen:netz", 119.5, 253.5, dict(laenge=70, z=-1, seed=5)),
    ("gruen:oleander", 95.0, 258.85, dict(farbe="rosa", seed=3)), ("gruen:agave", 99.8, 258.8, dict(seed=2)), ("hafen:anker", 90.6, 259.75, dict(seed=1)),
    ("gruen:palme", 92.3, 259.7, dict(R=30, seed=4)), ("hafen:netzberg", 88.5, 260.75, dict(seed=1)), ("hafen:reusen", 89.3, 259.8, dict(seed=2)),
    # Plaça de sa Font: Wandbrunnen im Vorgarten des Hauses (fester Streifen 274–276 / 207), Rosette auf dem Platz
    ("gruen:brunnen", 275.4, 207.35, dict(typ="wand")), ("gruen:topf", 274.4, 207.6, dict(groesse="g", pflanze="farn", topf="stein", seed=3)),
    ("gruen:topf", 276.5, 207.6, dict(groesse="g", pflanze="geranie", topf="stein", seed=5)), ("boden:rosette_klein", 284.5, 207.5, dict(z=-1)),
    # Hof neben der Kirche: Glascontainer und Tonnen (in OSM: Wertstoffsammelstelle), Olivenbaum, Bank im Schatten
    ("gruen:container", 245.6, 247.2, dict(typ="iglu")), ("gruen:container", 246.7, 247.2, dict(typ="gelb")), ("gruen:container", 247.8, 247.2, dict(typ="blau")),
    ("gruen:olive", 246.5, 249.7, dict(R=30, seed=6)), ("gruen:bank", 245.6, 251.6, dict(typ="stein", richtung=90, seed=2)), ("gruen:zypresse", 245.5, 254.7, dict(hoehe=64, seed=3)),
    # Carrer de Josep Verdera, im Plan zehn Felder breit: eine Reihe Platanen und Laternen auf den Feldecken der Mitte, Trinkbrunnen, Rinnstein (flach)
    ("gruen:platane", 228.0, 243.0, dict(scheibe="rost", seed=3)), ("gruen:platane", 236.0, 243.0, dict(scheibe="rost", seed=7)),
    ("gruen:platane", 244.0, 243.0, dict(scheibe="rost", seed=11)), ("gruen:platane", 252.0, 243.0, dict(scheibe="rost", seed=5)),
    ("gruen:laterne", 232.0, 243.0, dict(typ="mast", seed=2)), ("gruen:laterne", 240.0, 243.0, dict(typ="mast", seed=4)), ("gruen:laterne", 248.0, 243.0, dict(typ="mast", seed=6)),
    ("gruen:brunnen", 224.0, 243.0, dict(typ="trink")),
    ("boden:rinnstein_h", 228.5, 244.5, dict(z=-1)), ("boden:rinnstein_h", 236.5, 244.5, dict(z=-1)), ("boden:rinnstein_h", 244.5, 244.5, dict(z=-1)),
    # Souvenirladen: Läufer zum Eingang
    ("hafen:teppich", 256.9, 226.5, dict(lage="rechts", laenge=34, breite=22, farbe=C.WEINROT, z=-1)),
]
LICHT += [
    (244.0, 270.25, "kette", dict(nach=(246.0, 273.1), farbe="gelb")), (246.95, 273.05, "kette", dict(nach=(249.05, 274.05), farbe="pink")),
    (250.95, 274.05, "kette", dict(nach=(253.05, 275.05), farbe="tuerkis")), (254.0, 272.25, "kette", dict(nach=(254.0, 275.0), farbe="warm")),
    (97.0, 253.5, "kette", dict(nach=(100.0, 255.5), farbe="gelb")), (100.0, 255.5, "kette", dict(nach=(106.0, 253.5), farbe="pink")),
    (106.0, 253.5, "kette", dict(nach=(110.0, 255.5), farbe="tuerkis")), (110.0, 255.5, "kette", dict(nach=(116.0, 253.5), farbe="orange")),
    (116.0, 253.5, "kette", dict(nach=(115.0, 257.5), farbe="warm")),
    (232.0, 241.2), (240.0, 241.2), (248.0, 241.2),                                                    # Mastlaternen am Carrer de Josep Verdera
    (275.4, 206.6, "laterne", dict(farbe="kalt", r=1.6)),                                              # Brunnen
    (97.5, 257.6, "laterne", dict(farbe="warm", r=2.0)),                                               # Denkmal, von unten angestrahlt
    (258.9, 226.45, "schrift", dict(farbe="gelb", b=12, h=30, r=2.6)),                                 # Souvenirladen: Schild über der Markise
    (258.0, 226.0, "kette", dict(nach=(258.0, 227.05), farbe="gelb")),
    (265.3, 228.2, "schrift", dict(farbe="blau", b=12, h=12, r=1.6)), (259.7, 249.2, "schrift", dict(farbe="rot", b=12, h=12, r=1.6)),
    (298.1, 263.4, "schrift", dict(farbe="gruen", b=12, h=12, r=1.6)), (279.3, 237.2, "schrift", dict(farbe="tuerkis", b=12, h=12, r=1.6)),
    (276.3, 217.3, "schrift", dict(farbe="gelb", b=12, h=12, r=1.6)), (302.7, 237.2, "schrift", dict(farbe="warm", b=12, h=12, r=1.6)),
    (309.3, 240.2, "schrift", dict(farbe="gruen", b=12, h=12, r=1.6)),
]
BOOTE = {}
# die Stände der Regeln weichen den eigenen (gleiche Plätze, andere Ware)
# zwei Platanen der Plaça de sa Riba standen genau auf Ständen (ihre Kronen deckten sie zu)
WEG = [("stand", 219, 270, 257, 288), ("stand", 90, 250, 112, 260), ("baum", 101, 256), ("baum", 110, 256)]


# ---------------------------------------------------------------- von Hand gezeichnet
def _ware(base, top, fenster):
    """Ware vor den Läden: WARE (seitliche Eingänge) und VD.AUSLAGEN (neben den Fronten der Häuser)"""
    db, dt = ImageDraw.Draw(base), ImageDraw.Draw(top)
    for x, y, name, seed, ebene in WARE + [(*e, "b") for e in VD.AUSLAGEN]:
        if not fenster.drin(x, y, 2): continue
        px, py = fenster.px(x, y)
        T.AUSLAGEN[name][1](dt if ebene == "t" else db, px, py, np.random.default_rng(seed * 131 + 7))
    for x, y, name, grund, seite in SCHILDER:
        if fenster.drin(x, y, 2): T.ausleger(dt, *fenster.px(x, y - 0.75), name, grund, seite)


def _souvenirladen(base, top, fenster):
    """Der große Souvenirladen (laden-11, Tür stadt-laden auf Feld 259 / 226): Der Eingang liegt an der linken Wand des Hauses. Davor eine gelb-weiße
    Markise über zwei Feldern (top; Pfosten auf den Feldecken 258 / 226 und 258 / 227), darunter der offene Eingang, vorn hängt Ware."""
    if not fenster.drin(259, 226.5, 4): return
    db, dt = ImageDraw.Draw(base), ImageDraw.Draw(top)
    x0, y0 = fenster.px(259.0, 226.0); x1, y1 = fenster.px(260.0, 227.0)
    db.rectangle([x0, y0, x1 - 1, y1 - 1], fill=C.INNEN[1], outline=C.INK)                                     # offener Eingang: dunkler Laden, Regal, Fußmatte
    db.rectangle([x0 + 1, y0 + 1, x1 - 2, y0 + 9], fill=C.INNEN[0])
    for i, c in enumerate(C.STOFFE[:7]): db.rectangle([x0 + 3 + i * 4, y0 + 3, x0 + 5 + i * 4, y0 + 8], fill=c)
    db.rectangle([x0 + 20, y0 + 14, x1 - 3, y1 - 4], fill=C.INNEN[0]); db.rectangle([x0 + 22, y0 + 16, x1 - 5, y0 + 20], fill=C.STROH[1]); db.rectangle([x0 + 22, y0 + 23, x1 - 5, y0 + 26], fill=C.TUERKIS[1])
    db.rectangle([x0 + 1, y0 + 12, x0 + 12, y1 - 3], fill=C.WEINROT[1], outline=C.WEINROT[2])
    for q in ((258.0, 226.0), (258.0, 227.0)):                                                                 # Körbe am Fuß der Pfosten
        T.AUSLAGEN["koerbe"][1](db, *fenster.px(q[0] + 0.02, q[1] + 0.18), np.random.default_rng(int(q[1])))
    ax, ay = fenster.px(258.0, 225.9); bx, by = fenster.px(260.0, 227.08)
    for y in range(ay, by):                                                                                    # Markise von oben: Streifen laufen von der Wand zum Volant
        g = C.GELB if ((y - ay) // 5) % 2 == 0 else C.WEISS
        dt.line([(ax + 4, y), (bx - 1, y)], fill=g[1]); dt.line([(ax + 4, y), (ax + 12, y)], fill=g[2]); dt.line([(bx - 14, y), (bx - 1, y)], fill=g[0])
        dt.line([(ax, y), (ax + 3, y)], fill=g[2] if (y - ay) % 5 < 4 else C.INK)
    dt.rectangle([ax + 4, ay, bx - 1, by - 1], outline=C.INK); dt.line([(ax, ay), (ax + 4, ay)], fill=C.INK); dt.line([(ax, by - 1), (ax + 4, by - 1)], fill=C.INK); dt.line([(ax - 1, ay), (ax - 1, by - 1)], fill=C.INK)
    for i, y in enumerate(range(ay + 3, by - 6, 7)):                                                           # Ware am Volant: Tücher, Taschen, Hüte
        c = C.STOFFE[(i * 3 + 1) % len(C.STOFFE)]; dt.rectangle([ax - 6, y, ax - 2, y + 4], fill=c, outline=T.dunkel(c, .7))
    mx, my = (ax + bx) // 2 + 6, (ay + by) // 2                                                                # Schild auf der Markise: Sonne
    dt.rectangle([mx - 8, my - 8, mx + 8, my + 8], fill=C.GELB[1], outline=C.INK); dt.rectangle([mx - 7, my - 7, mx + 7, my - 6], fill=C.GELB[0])
    T.zeichen(dt, mx - 3, my - 3, "sonne", C.ROT[1], C.GELB[0])
    for q in ((258.0, 226.0), (258.0, 227.0)):                                                                 # Pfosten
        px, py = fenster.px(*q); dt.rectangle([px - 1, py - 3, px + 1, py + 1], fill=C.EISEN)


def _denkmal(base, top, fenster):
    """Plaça de sa Riba: Denkmal für die Leute des Meeres (Bronzefigur eines Fischers mit Netz auf Steinsockel), auf dem festen Streifen 94–100 / 258.
    Nachempfunden, nicht abgezeichnet."""
    if not fenster.drin(97.5, 258.5, 4): return
    x, y = fenster.px(97.5, 258.9); d = ImageDraw.Draw(base); dt = ImageDraw.Draw(top); S_ = C.STEIN; B = ((150, 172, 150), (96, 124, 108), (58, 82, 72))
    sh = np.zeros((base.size[1], base.size[0]), bool); KH.schatten_maske(sh, [(x - 9, y - 6), (x + 9, y - 6), (x + 9, y), (x - 9, y)], 44); KH.schatten_anwenden(base, sh)
    d.rectangle([x - 12, y - 5, x + 12, y], fill=S_[2], outline=C.INK); d.line([(x - 11, y - 4), (x + 11, y - 4)], fill=S_[0])
    d.rectangle([x - 8, y - 20, x + 8, y - 5], fill=S_[1], outline=C.INK); d.line([(x - 7, y - 19), (x - 7, y - 6)], fill=S_[0]); d.rectangle([x - 4, y - 16, x + 4, y - 11], fill=C.MESSING[1], outline=C.MESSING[2])
    for z_ in (d, dt):                                                                                         # Figur (ragt über das Feld: auch in top)
        z_.rectangle([x - 3, y - 34, x + 3, y - 21], fill=B[1], outline=B[2]); z_.line([(x - 2, y - 33), (x - 2, y - 22)], fill=B[0])
        z_.rectangle([x - 4, y - 27, x - 3, y - 21], fill=B[2]); z_.rectangle([x + 1, y - 26, x + 3, y - 21], fill=B[2])
        z_.ellipse([x - 3, y - 41, x + 3, y - 35], fill=B[1], outline=B[2]); z_.line([(x - 4, y - 40), (x + 4, y - 40)], fill=B[2]); z_.point((x - 1, y - 39), fill=B[0])
        z_.line([(x + 3, y - 32), (x + 8, y - 36)], fill=B[2]); z_.line([(x + 8, y - 44), (x + 8, y - 21)], fill=B[2])                # Ruder in der Hand
        z_.polygon([(x + 6, y - 48), (x + 10, y - 48), (x + 9, y - 43), (x + 7, y - 43)], fill=B[1], outline=B[2])
        z_.line([(x - 3, y - 31), (x - 8, y - 25)], fill=B[2])                                                                       # Netz über dem Arm
        for i in range(4): z_.line([(x - 10 + i * 2, y - 25), (x - 9 + i * 2, y - 21)], fill=B[0])


# Schälchen für die Katzen der Gassen: (x, y) an einer Hauswand, in base
SCHAELCHEN = [(262.3, 219.35), (228.6, 243.2), (290.4, 222.3), (305.2, 247.35), (246.3, 258.3), (270.6, 248.9), (99.3, 251.75)]


def _schaelchen(base, fenster):
    d = ImageDraw.Draw(base)
    for i, (fx, fy) in enumerate(SCHAELCHEN):
        if not fenster.drin(fx, fy, 1): continue
        x, y = fenster.px(fx, fy)
        for j, c in enumerate(((C.BLAU[1], (200, 224, 240)), (C.TOPF[1], (170, 120, 80)))):                    # Wasser und Futter
            d.ellipse([x + j * 7 - 3, y - 2, x + j * 7 + 2, y + 1], fill=c[0], outline=C.INK); d.line([(x + j * 7 - 1, y - 1), (x + j * 7, y - 1)], fill=c[1])
        if i % 2 == 0:                                                                                         # daneben schläft eine Katze (eingerollt, von oben)
            k = ((236, 170, 90), (190, 120, 60)) if i % 4 == 0 else ((70, 70, 78), (40, 40, 46))
            d.ellipse([x + 14, y - 5, x + 23, y + 1], fill=k[0], outline=k[1]); d.ellipse([x + 20, y - 4, x + 24, y], fill=k[0], outline=k[1]); d.point((x + 21, y - 5), fill=k[1]); d.point((x + 24, y - 5), fill=k[1])
            d.arc([x + 12, y - 3, x + 20, y + 3], 20, 170, fill=k[1])


def ZEICHNE(base, top, fenster):
    KIRCHE.zeichne(base, top, fenster)
    _souvenirladen(base, top, fenster)
    _ware(base, top, fenster)
    _denkmal(base, top, fenster)
    _schaelchen(base, fenster)
