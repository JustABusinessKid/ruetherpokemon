"""Viertel „tor“ der Stadtkarte: Plaça de la Constitució mit Mercat Vell, Sa Peixateria, Rampe, Portal de ses Taules, Pati d’Armes, Plaça de Vila, Sa Carrossa, Plaça del Sol, Sant Domingo, Rathausplatz, Santa Llúcia, Es Revellí.
Felder x 144–371 / y 96–227. Karte der Viertel: python tools/stadt/viertel.py datei.png · Anleitung mit allen Bausteinen: tools/stadt/NOTES.md

Diese Datei gehört dem Viertel-Agenten. Das Gerüst (render.py) hat das Viertel schon nach Regeln bebaut; hier steht, was davon abweicht und was
dazukommt. Alles ist freiwillig: Was fehlt, gilt als leer. KOORDINATEN SIND FELDER DER KARTE (Kommazahlen erlaubt, x.5 = Feldmitte, 32 Pixel je
Feld); Längen und Größen der Bausteine bleiben Pixel. Nur im eigenen Viertel zeichnen (DINGE außerhalb entfallen mit einer Meldung).

Ansehen:   python tools/stadt/bake.py viertel tor datei.png [zoom]        das ganze Viertel (Vorgabe zoom 0.5, außerhalb abgedunkelt)
           python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan]     Ausschnitt in Feldern; „plan“ blendet Gitter, Orte, Plätze, Hausnummern ein
Nachsehen: python tools/stadt/bake.py haeuser tor      Häuser: Kennung, Felder, Fläche, was die Regeln gewählt haben
           python tools/stadt/bake.py plaetze tor      Parzellen, Liegeplätze und alle Stellen des Plans im Viertel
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
    je Liegeplatz „<ort>:<nummer>“ (Liste: bake.py plaetze tor); laenge in Metern, dx/dy in Pixeln, alles Weitere geht an k_hafen.boot.
def ZEICHNE(base, top, fenster):   freies Zeichnen, zuletzt. fenster: tools/stadt/render.py, Klasse Fenster.
    x, y = fenster.px(241.5, 172.0)                    Feld -> Bildpixel; fenster.P([(x, y), …]) für Listen; fenster.pm(x, y) aus Metern
    if not fenster.drin(241.5, 172.0): return          liegt die Stelle im Ausschnitt (oder bis 5 Felder daneben)? Sonst nichts tun: spart Zeit
    fenster.ding(base, top, "mauern:kanone", 162.5, 195.5, richtung=90)      ein Baustein wie in DINGE
    KH.haus(base, top, fenster.P([(230, 100), (236, 100), (236, 106), (230, 106)]), 3, "stein", seed=1)     jeder Baustein direkt (Pixel!)
    fenster.maske("tor"), fenster.begehbar, fenster.klasse, fenster.hoehe, fenster.rechteck(x0, y0, x1, y1)     Masken je Pixel (numpy)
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
    bewuchs-gruen, bewuchs-fels. Was eine Regel wo setzt: bake.py plaetze tor (Abschnitt „Regeln“).

Stand 26.12.2026 (Viertel-Agent v-tor), von oben nach unten in dieser Datei:
  STIL     Wahrzeichen von Hand (HAND): Mercat Vell auf seinen festen Feldern, Sa Peixateria mit Zeltdach, Ajuntament (drei Flügel um den Kreuzgang),
           Es Polvorí, Kulissen-Fronten an Plaça de Vila, Markt, Sa Carrossa, Plaça del Sol; alle übrigen Häuser nach Gegend (_gegend).
  FRONTEN  die neun Parzellen des Plans. Farben sind Dreierreihen aus pal_haeuser (C.GRUEN), kein RGB-Tripel (das Sonnensegel bricht sonst ab).
  DINGE    Stände am Mercat Vell und an der Peixateria (Standplätze des Plans), Platzmöbel, Bäume und Masten auf Feldecken, Lichterketten.
  LICHT    Ketten, Lampen in Halle und Bogengang, Wappen, Kirche, Kulissen-Schilder.
  ZEICHNE  Sant Domingo (_kirche, schräger Grundriss aus OSM), Bogengang im Pati d'Armes (_arkade), Wappenstein am Portal (_wappen), Grabfigur auf
           der Plaça d'Espanya (_grabfigur), Grate und Laterne der Peixateria, Kleinigkeiten des ganzen Viertels nach festen Regeln (_streu).
  Flaches aus k_boden mit Rauschen (Riss, Fleck, Moos, Kanaldeckel) immer über _flach setzen, nie über DINGE: sonst Naht zwischen Backblöcken.

Feste Regel: Wo ein Feld begehbar ist, steht nichts Festes mitten darauf. Festes gehört an die Hauswand, auf nicht begehbare Felder (Hof, Grün,
Hang), auf Feldecken (ganzzahlige Koordinaten: Masten, Stämme, Poller) oder an eine Stelle des Plans (Bank am Sitzplatz, Tisch am Sitzplatz)."""
import functools, math, zlib
import numpy as np
from PIL import Image, ImageDraw
import frame as F, scene as S, k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM      # noqa: F401  (für ZEICHNE)
import pal_haeuser as C, k_haeuser_dach as HD, k_haeuser_teile as HT
from k_haeuser_ibiza import N

TP = 32


def _z(*a):
    return zlib.crc32(repr(a).encode())


# ================================================================ STIL: Häuser je Gegend, Wahrzeichen von Hand
# Von Hand (Kennung aus `bake.py haeuser tor`); alles Übrige bekommt Geschosse, Putz und Dach nach seiner Gegend (_gegend).
HAND = {
    374849949: dict(bau="markthalle", kiste=(240, 209, 245, 221), reihe=False, geschosse=1, stil="stein", dach="ziegel", dachzeug=False, sockel=0),
    # Mercat Vell: die Halle genau auf den festen Feldern; darunter zeichnet das Gerüst weiter das Haus aus dem schrägen Grundriss, dessen Ränder
    # links unten und rechts oben hervorsehen: deshalb ebenfalls Sandstein mit Ziegeldach und ohne Dachzeug
    322870524: dict(reihe=False, geschosse=1, stil="stein", dach="ziegel", dachzeug=False, sockel=0),      # Sa Peixateria, achteckig; Laterne in ZEICHNE
    322866354: dict(bau="weg"),                                                                 # Sant Domingo: von Hand (ZEICHNE), schräg wie in echt
    322869371: dict(reihe=False, geschosse=3, stil="weiss", dach="ziegel", dachzeug=False, sockel=0),      # Ajuntament im alten Dominikanerkloster
    374968805: dict(reihe=False, geschosse=2, stil="weiss", dach="ziegel", dachzeug=False, sockel=0),      # Klosterflügel zur Seemauer
    322869524: dict(reihe=False, geschosse=2, stil="stein", dach="terrasse", sockel=0),                    # Flügel zur Plaça d'Espanya
    309664564: dict(geschosse=1, stil="stein", dach="ziegel", dachzeug=False, sockel=0),                   # Es Polvorí (Pulvermagazin) auf Santa Llúcia
    378142739: dict(geschosse=1, stil="kalk", dach="ziegel", dachzeug=False, sockel=0),                    # Wachhaus daneben
    322864318: dict(geschosse=3, stil="stein", dach="ziegel"),                                             # Can Botino
    323497920: dict(geschosse=2, stil="weiss", dach="ziegel", dachzeug=False),                             # Església de l'Hospitalet
    309426287: dict(geschosse=2, stil="kalk", dach="flach"),                                               # Museum am Baluard de Sant Joan
    324546214: dict(geschosse=3, stil="ocker", dach="terrasse"),                                           # La Ventana
    1066713585: dict(geschosse=2, stil="lachs", dach="ziegel"),                                            # Casa Palomas
    1317649426: dict(geschosse=3, stil="weiss", dach="terrasse"),                                          # Can Renata
    # Plaça de Vila, obere Zeile: Galerien, Keramik, Mode, ein Lokal (Kulisse; die Parzellen des Plans stehen in FRONTEN)
    1066918776: dict(geschosse=2, stil="weiss", dach="terrasse", front="keramik"),
    1066918775: dict(geschosse=3, stil="sand", dach="flach", front="mode"),
    1066918774: dict(geschosse=3, stil="weiss", dach="terrasse"),
    943878870: dict(reihe=False, geschosse=3, stil="weiss", dach="terrasse", front=dict(art="paella", breite=112)),
    943878869: dict(geschosse=3, stil="ocker", dach="flach", front="schmuck"),
    943878868: dict(geschosse=2, stil="stein", dach="ziegel", front="galerie"),
    943878867: dict(geschosse=3, stil="weiss", dach="terrasse"),
    1317630650: dict(geschosse=2, stil="ocker", dach="ziegel"),                                            # das feine Lokal an der Plaça de Vila
    # Plaça de la Constitució: die Zeile über dem Markt
    1066921185: dict(geschosse=3, stil="ocker", dach="ziegel", front="eis"),
    1066921184: dict(geschosse=3, stil="lachs", dach="ziegel", front="tapas"),
    # Sa Carrossa: Lokale in der Häuserzeile gegenüber dem Garten
    1066924064: dict(geschosse=2, stil="ocker", dach="ziegel", front="pizza"),
    1066924066: dict(geschosse=3, stil="weiss", dach="terrasse", front="tapas"),
    324546216: dict(geschosse=2, stil="blausockel", dach="ziegel", front="fisch"),
    # Plaça del Sol
    1066709702: dict(geschosse=3, stil="weiss", dach="terrasse", front="souvenir"),
    1066709701: dict(geschosse=2, stil="sand", dach="terrasse"),
    1066709700: dict(geschosse=2, stil="stein", dach="ziegel"),
}


def _gegend(cx, cy):
    """Spanne der Geschosse, Putze, jedes wievielte Haus ein Ziegeldach bekommt"""
    if cy >= 198: return (3, 4), ("ocker", "weiss", "lachs", "sand", "weiss", "himmel"), 3          # um den Markt: hoch und bunt wie La Marina
    if cy >= 176: return (2, 3), ("kalk", "weiss", "ocker", "sand"), 4                              # Zeile an der Rampe
    if cx >= 336: return (2, 3), ("weiss", "weiss", "kalk", "blausockel", "sand"), 6                # Plaça del Sol, Portal Nou
    if 252 <= cx <= 300 and cy >= 154: return (2, 3), ("weiss", "weiss", "weiss", "sand", "kalk", "ocker"), 5      # Plaça de Vila
    if cy < 134: return (2, 3), ("weiss", "stein", "kalk", "sand", "weiss", "stein"), 3             # oben: Herrenhäuser, mehr Sandstein und Ziegel
    if cx < 232 and cy >= 140: return (2, 3), ("weiss", "kalk", "ocker", "weiss", "lachs"), 4       # Sa Carrossa
    return (2, 3), ("weiss", "weiss", "kalk", "ocker", "kalk", "sand"), 5


def _haeuser():
    out = {}
    for h in S.haeuser():
        if h["viertel"] != "tor" or h["osm"] in HAND or h["id"] in HAND: continue
        cx, cy = F.m2t(*h["mitte"]); z = _z(h["id"], "tor"); g, st, zg = _gegend(cx, cy)
        if h["flaeche"] >= 240 and not h["name"]: out[h["id"]] = dict(reihe=dict(geschosse=g, stile=st))
        else:
            n = g[0] + z % (g[1] - g[0] + 1)
            out[h["id"]] = dict(geschosse=min(n, 2) if h["flaeche"] < 40 else n, stil=st[(z >> 8) % len(st)], **({"dach": "ziegel"} if (z >> 16) % zg == 0 else {}))
    out.update(HAND)
    return out


STIL = dict(
    geschosse=(2, 3), stile=("weiss", "weiss", "kalk", "ocker", "sand"),
    bewuchs={"hof": ("garten", 0.55), "gruen": ("garten", 1.2)},
    mauer={373882337: dict(weg=True)},                               # Mauer über dem Pati d'Armes: dort steht der Bogengang (ZEICHNE)
    haus=_haeuser(),
)

# ================================================================ FRONTEN: die neun Parzellen des Plans
FRONTEN = {
    "laden-12": dict(art="markt", farbe=C.GRUEN, auslage=False),                                   # Marktladen in der Halle
    "laden-13": dict(art="keramik", farbe=C.BLAU),
    "laden-17": dict(art="galerie", breite=96, licht="warm"),
    "lokal-06": dict(art="bäckerei", terrasse=dict(art="metall", schirm="creme")),
    "lokal-07": dict(art="fein", licht="warm", terrasse=dict(art="decke", schirm="creme", schirme="alle")),
    "lokal-08": dict(art="tapas", farbe=C.WEINROT, licht="orange", terrasse=dict(art="fass", schirme=False)),      # Sonnensegel statt Schirmen (DINGE)
    "lokal-09": dict(art="bodega", licht="gelb", terrasse=dict(art="fass", schirm="natur")),
    "bar-07": dict(art="cocktail", licht="pink", terrasse=dict(art="lounge", schirm="tuerkis")),
    "bar-10": dict(art="bodega", licht="lila"),
}

# ================================================================ DINGE
_MARKT = [("obst", 3), ("blumen", 8), ("obst", 11), ("obst", 20), ("blumen", 5), ("obst", 14), ("obst", 2), ("blumen", 17)]
DINGE = [
    # ---- Mercat Vell: Obst, Gemüse und Blumen an den acht Standplätzen des Plans; Kisten und Karren auf den festen Restfeldern des Grundrisses (239/218–220, 245/210–211)
    ("hafen:kisten", 239.5, 219.7, dict(seed=3)), ("hafen:kisten", 239.5, 220.95, dict(seed=9)), ("gruen:handkarren", 245.5, 211.4, dict(typ="melonen", seed=2)),
    *[("gruen:stand", (238.25, 246.75)[i // 4], (211, 214, 217, 220)[i % 4] + 0.35, dict(typ=t, seed=s)) for i, (t, s) in enumerate(_MARKT)],
    # ---- Plaça de la Constitució
    ("gruen:platane", 236.0, 213.0, dict(R=36, scheibe="rost", seed=1)), ("gruen:platane", 236.0, 219.0, dict(R=38, scheibe="rost", seed=4)),
    ("gruen:platane", 249.0, 213.0, dict(R=38, scheibe="rost", seed=6)), ("gruen:platane", 249.0, 217.0, dict(R=36, scheibe="rost", seed=2)),
    ("gruen:laterne", 236.0, 216.0, dict(typ="mast", seed=3)), ("gruen:laterne", 249.0, 221.0, dict(typ="mast", seed=8)),
    ("gruen:wegweiser", 238.0, 206.0, dict(n=4, seed=1)), ("gruen:stadtplan", 244.0, 205.0), ("gruen:uhr", 246.0, 206.0),
    ("gruen:poller", 239.0, 206.0, dict(typ="stein")), ("gruen:poller", 241.0, 206.0, dict(typ="stein")),
    ("gruen:muelleimer", 233.0, 212.0, dict(typ="trenn")), ("gruen:briefkasten", 253.0, 205.0),
    ("gruen:roller", 233.25, 219.4, dict(typ="moped", richtung=90, seed=3)), ("gruen:roller", 233.25, 220.3, dict(typ="roller", richtung=90, helm=True, seed=5)),
    ("gruen:fahrradstaender", 243.0, 226.8, dict(n=4, raeder=3)),
    ("gruen:lichterkette", 245.0, 210.0, dict(nach=(253.0, 209.8))), ("gruen:lichterkette", 240.0, 210.0, dict(nach=(233.0, 209.2))),
    ("gruen:lichterkette", 245.0, 219.6, dict(nach=(252.0, 219.2))), ("gruen:lichterkette", 240.0, 220.0, dict(nach=(232.0, 219.6))),
    ("boden:rosette", 242.5, 224.4, dict(r=40, z=-1)), ("boden:gitter_h", 248.5, 208.5, dict(z=-1)),
    ("mauern:infotafel", 239.0, 181.0, dict(art="tafel")),
    # ---- Pati d'Armes
    ("boden:rosette", 246.5, 166.6, dict(r=34, z=-1)),
    ("gruen:topf", 240.0, 169.0, dict(groesse="xl", pflanze="palme", topf="stein", seed=2)), ("gruen:topf", 242.0, 169.0, dict(groesse="xl", pflanze="palme", topf="stein", seed=5)),
    ("gruen:topf", 245.0, 168.95, dict(groesse="g", pflanze="oleander", seed=1)), ("gruen:topf", 248.0, 168.95, dict(groesse="g", pflanze="boug", seed=4)),
    ("gruen:topf", 251.0, 168.95, dict(groesse="g", pflanze="zitrone", seed=7)),
    # ---- Plaça de Vila: Lichterketten quer über den Platz, Staffelei der Galerie, Segel über den Fässern, Kübel an der Treppe
    ("gruen:lichterkette", 257.0, 163.2, dict(nach=(258.5, 169.0))), ("gruen:lichterkette", 262.0, 164.2, dict(nach=(263.0, 170.0), bunt=True)),
    ("gruen:lichterkette", 268.5, 164.3, dict(nach=(269.5, 171.0))), ("gruen:lichterkette", 274.0, 166.1, dict(nach=(275.0, 172.0), bunt=True)),
    ("gruen:lichterkette", 281.0, 166.1, dict(nach=(280.6, 173.0))), ("gruen:lichterkette", 284.5, 166.1, dict(nach=(288.5, 172.0))),
    ("gruen:staffelei", 266.0, 164.85, dict(seed=3)),
    ("gruen:sonnensegel", 289.5, 168.0, dict(ecken=[(287.6, 166.2), (292.6, 166.1), (292.4, 168.1), (287.4, 168.2)], farbe="creme")),
    ("gruen:topf", 286.0, 166.0, dict(groesse="xl", pflanze="olive", topf="stein", seed=3)), ("gruen:topf", 288.0, 166.0, dict(groesse="xl", pflanze="zitrone", topf="stein", seed=6)),
    ("gruen:topf", 274.0, 169.0, dict(groesse="xl", pflanze="buchs", topf="kalk", seed=1)), ("gruen:topf", 283.0, 169.0, dict(groesse="xl", pflanze="buchs", topf="kalk", seed=2)),
    ("gruen:topf", 274.0, 172.0, dict(groesse="xl", pflanze="oleander", topf="kalk", seed=3)),
    ("gruen:olive", 259.0, 167.0, dict(R=22, seed=2)), ("gruen:olive", 265.0, 169.0, dict(R=22, seed=7)),
    ("boden:gitter_h", 281.5, 168.5, dict(z=-1)),
    # ---- Sa Carrossa
    ("gruen:lichterkette", 210.5, 166.3, dict(nach=(216.6, 166.1), bunt=True)), ("gruen:windlicht", 212.0, 168.0, dict(typ="gruppe")),
    ("gruen:pinie", 190.0, 168.0, dict(R=34, seed=2)), ("gruen:olive", 197.0, 168.0, dict(R=30, seed=4)), ("gruen:pinie", 204.0, 168.0, dict(R=34, seed=6)), ("gruen:olive", 221.0, 168.0, dict(R=30, seed=8)),
    # ---- Plaça del Sol
    ("gruen:pinie", 346.0, 145.0, dict(R=34, seed=3)), ("gruen:olive", 356.0, 141.0, dict(R=22, seed=5)),
    ("gruen:heizpilz", 351.0, 139.0), ("gruen:heizpilz", 354.0, 139.0),
    ("gruen:lichterkette", 350.0, 136.3, dict(nach=(353.0, 136.3), bunt=True)),
    ("mauern:infotafel", 356.0, 143.0, dict(art="pult")), ("mauern:fernrohr", 358.0, 142.0, dict(seed=1)),
    ("boden:rosette_klein", 351.0, 142.5, dict(z=-1)),
    # ---- Plaça d'Espanya (Rathausplatz): Fahnen vor dem Ajuntament, Palmen, Mirador
    ("gruen:fahne", 163.0, 119.0, dict(farben="spanien", seed=1)), ("gruen:fahne", 165.0, 120.0, dict(farben="streifen", seed=2)), ("gruen:fahne", 166.0, 121.0, dict(farben="europa", seed=3)),
    ("gruen:palme", 170.0, 117.0, dict(R=40, seed=2)), ("gruen:palme", 175.0, 122.0, dict(R=40, seed=7)), ("gruen:palme", 157.0, 119.0, dict(R=40, seed=4)), ("gruen:palme", 180.0, 127.0, dict(R=30, seed=9)),
    ("mauern:fernrohr", 159.0, 113.0, dict(seed=0)), ("mauern:infotafel", 161.0, 112.0, dict(art="pult")),
    ("mauern:brunnen", 164.5, 134.6, dict(art="zisterne")), ("gruen:zypresse", 162.6, 133.2, dict(hoehe=64, seed=1)), ("gruen:zypresse", 166.2, 131.8, dict(hoehe=64, seed=3)),
    ("gruen:topf", 163.5, 136.6, dict(groesse="g", pflanze="zitrone", seed=2)), ("gruen:topf", 165.6, 136.2, dict(groesse="g", pflanze="orange", seed=5)),
    ("gruen:zypresse", 170.5, 113.6, dict(hoehe=88, seed=4)), ("gruen:zypresse", 173.4, 113.0, dict(hoehe=64, seed=6)),
    # ---- Baluard de Santa Llúcia: Kugeln neben den vier Kanonen des Plans, Windrose, Tafel, Sonnenuhr, Zisterne, Fahne
    ("mauern:kugelstapel", 181.0, 185.0, dict(n=3)), ("mauern:kugelstapel", 181.0, 188.0, dict(n=3, seed=1)), ("mauern:kugelstapel", 181.0, 191.0, dict(n=4, seed=2)),
    ("mauern:infotafel", 180.0, 194.0, dict(art="pult")), ("boden:rosette", 162.5, 196.6, dict(r=48, z=-1)),
    ("mauern:fahnenmast", 176.0, 181.0, dict(fahne="streifen")), ("mauern:kugelstapel", 165.0, 194.0, dict(n=4, seed=3)),
    ("mauern:sonnenuhr", 172.0, 196.0, dict(art="sockel")), ("mauern:brunnen", 158.0, 187.0, dict(art="zisterne")),
    # ---- Sa Peixateria: Fisch an den beiden Standplätzen, Keramik vor dem Laden
    ("hafen:fischkisten", 213.0, 191.3, dict(seed=1)), ("hafen:waage", 213.7, 190.7), ("hafen:fischkisten", 227.0, 191.3, dict(seed=4)), ("hafen:eismaschine", 226.2, 190.7),
    ("gruen:topf", 234.3, 195.8, dict(pflanze="leer", topf="blau", groesse="g", seed=1)), ("gruen:topf", 234.65, 196.75, dict(pflanze="leer", topf="gelb", groesse="xl", seed=2)),
    ("gruen:topf", 234.2, 196.95, dict(pflanze="leer", topf="kalk", groesse="k", seed=3)),
]

FLACH = [("boden:kanaldeckel_rund", 236.5, 222.5, {}), ("boden:kanaldeckel_rund", 265.5, 167.5, {})]      # Flaches mit Rauschen: über _flach (ZEICHNE), nicht über DINGE
BOOTE = {}
WEG = [("laterne", 238.0, 215.0), ("laterne", 248.0, 220.0)]          # stünden mitten in den Marktständen; dafür zwei eigene (DINGE)

# ================================================================ LICHT (Laternen der Regeln, Fenster, Schilder der Parzellen, Kerzen leuchten von selbst)
LICHT = [
    *[(e[1], e[2], "kette", dict(nach=e[3]["nach"], farbe="warm" if not e[3].get("bunt") else "orange")) for e in DINGE if e[0] == "gruen:lichterkette"],
    (236.0, 214.2), (249.0, 219.2),                                                                       # die beiden eigenen Mastlaternen am Markt
    *[(x, 220.25, "laterne", dict(farbe="warm", r=1.8)) for x in (241.0, 242.5, 244.0)],                 # Lampen unter den Säulen des Mercat Vell
    *[(x, 164.45, "laterne", dict(farbe="warm", r=1.6)) for x in (240.6, 244.85, 249.1, 253.35)],        # Laternen in den Bögen des Pati d'Armes
    (241.0, 172.6, "laterne", dict(farbe="warm", r=3.4)),                                               # Scheinwerfer auf das Wappen am Portal
    (239.25, 175.0, "laterne", dict(farbe="kalt", r=1.4)), (242.75, 175.0, "laterne", dict(farbe="kalt", r=1.4)),      # die beiden Statuen
    (171.6, 148.4, "laterne", dict(farbe="warm", r=2.2)), (172.9, 147.2, "laterne", dict(farbe="warm", r=2.2)),        # Portal von Sant Domingo
    (163.5, 146.8, "laterne", dict(farbe="orange", r=3.0)),                                             # die große Kuppel, angestrahlt
    (158.0, 115.2, "laterne", dict(farbe="kalt", r=1.6)),                                               # Grabfigur auf der Plaça d'Espanya
    (164.6, 190.6, "laterne", dict(farbe="warm", r=2.4)),                                               # Tür des Pulvermagazins
    (219.6, 190.2, "laterne", dict(farbe="warm", r=2.6)),                                               # Laterne auf der Peixateria
    (267.5, 163.2, "schrift", dict(farbe="warm", b=30, h=7)),                                           # Galerie
    (275.0, 165.2, "schrift", dict(farbe="orange", b=34, h=7)), (283.6, 165.2, "schrift", dict(farbe="warm", b=26, h=7)),      # Kulissen-Lokal und Galerie an der Plaça de Vila
    (248.4, 203.3, "schrift", dict(farbe="tuerkis", b=26, h=7)), (254.4, 203.3, "schrift", dict(farbe="orange", b=26, h=7)),   # Eis und Tapas über dem Markt
    (352.5, 135.9, "schrift", dict(farbe="pink", b=34, h=8, ab="21:00", bis="03:00")),                  # Cocktailbar an der Plaça del Sol
    (176.5, 163.1, "schrift", dict(farbe="lila", b=28, h=7, ab="21:00", bis="03:00")),                  # Weinbar an Sa Carrossa
]

# ================================================================ ZEICHNE: was die Regeln nicht kennen
from scipy import ndimage as ndi      # noqa: E402

KIRCHE = [(159.1, 137.2), (159.5, 137.2), (163.1, 139.4), (173.4, 147.1), (167.5, 155.2), (166.5, 154.8), (161.8, 161.0), (156.0, 157.0), (156.0, 156.4), (157.0, 154.6),
          (157.05, 153.9), (157.0, 151.9), (155.0, 150.1), (153.6, 147.6), (153.8, 147.0), (154.8, 145.1), (156.05, 145.1), (156.05, 143.6), (156.3, 143.0)]
# Grundriss aus OSM (Felder); zwei Ecken zurückgenommen, weil der Plan die Felder 155/144 und 156/153 begehbar gemacht hat
PEIX = [(218.0, 184.8), (223.2, 185.8), (226.0, 189.2), (225.6, 194.1), (222.0, 196.9), (218.5, 198.0), (216.5, 196.5), (214.0, 193.0), (212.6, 189.0), (215.9, 185.2)]     # Ecken der Peixateria
KX, KY, KWAND = 153, 136, 84          # Ecke des Blatts (Felder), Wandhöhe in Pixeln


def _setz(bild, a, fe, fx, fy, fest=False):
    """Blatt a (H x W x 4) mit der linken oberen Ecke am Feldpunkt (fx, fy) einsetzen; fest=True lässt begehbare Felder frei"""
    x, y = fe.px(fx, fy); h, w = a.shape[:2]
    if x >= fe.w or y >= fe.h or x + w <= 0 or y + h <= 0: return
    if fest:
        ax, ay, bx, by = max(0, -x), max(0, -y), min(w, fe.w - x), min(h, fe.h - y)
        a = a.copy(); a[ay:by, ax:bx][fe.begehbar[y + ay:y + by, x + ax:x + bx]] = 0
    im = Image.fromarray(a, "RGBA"); bild.paste(im, (x, y), im)


def _flach(base, fe, name, fx, fy, R=44, **o):
    """Flaches aus k_boden (Riss, Fleck, Moos, Deckel) nahtfest setzen: Diese Bausteine würfeln mit Bildkoordinaten, also sähe dasselbe Ding in zwei
    Backblöcken verschieden aus. Hier bekommt jedes sein eigenes kleines Blatt mit festem Ursprung."""
    import render as R_
    x, y = fe.px(fx, fy)
    if x + R < 0 or y + R < 0 or x - R >= fe.w or y - R >= fe.h: return
    sub = base.crop((x - R, y - R, x + R, y + R)); R_.baustein(name)(sub, None, R, R, **o); base.paste(sub, (x - R, y - R))


def _poly(pts, w, h):
    im = Image.new("L", (w, h), 0); ImageDraw.Draw(im).polygon([(float(x), float(y)) for x, y in pts], fill=1)
    return np.asarray(im).astype(bool)


@functools.lru_cache(None)
def _kirche():
    """Sant Domingo auf dem schrägen Grundriss: gekalkte Wände, Ziegeldach über dem Schiff, je vier Ziegelkuppeln über den Kapellen, die große
    Kuppel über dem Chor, Glockengiebel über dem Portal (dort liegt die Tür des Plans)."""
    W, H, HW = 21 * TP, 26 * TP, KWAND
    pm = _poly([((x - KX) * TP, (y - KY) * TP) for x, y in KIRCHE], W, H)
    tief = np.zeros((H + 1, W), np.int32)                                 # Pixel bis zur Unterkante des Grundrisses, je Spalte
    for y in range(H - 1, -1, -1): tief[y] = (tief[y + 1] + 1) * pm[y]
    tief = tief[:H]; roof = pm & (tief > HW)
    a = np.zeros((H, W, 4), np.uint8); a[pm, 3] = 255
    rng = N.rnd(7); st = C.STILE["weiss"]
    HD.dachflaeche(a, roof, "flach", st, rng)
    m1 = np.array([(167.6 - KX) * TP, (154.0 - KY) * TP - HW]); m2 = np.array([(156.8 - KX) * TP, (142.4 - KY) * TP])
    L = float(np.hypot(*(m2 - m1))); u = (m2 - m1) / L; n = np.array([-u[1], u[0]])
    band = lambda b, t0, t1: _poly([m1 + u * L * t0 + n * b, m1 + u * L * t1 + n * b, m1 + u * L * t1 - n * b, m1 + u * L * t0 - n * b], W, H)
    schiff = band(2.5 * TP, -0.3, 0.74) & roof
    HD.dachflaeche(a, schiff, "ziegel", st, rng)
    a[schiff & ~ndi.binary_erosion(schiff, iterations=2), :3] = C.KALK[0]; a[schiff & ~ndi.binary_erosion(schiff), :3] = C.KALK[4]

    joch = np.zeros((H, W), bool)                                         # Brüstungen zwischen den Kapellen
    for s in (-1, 1):
        for t in (-0.01, 0.21, 0.43, 0.65, 0.87):
            q = m1 + u * L * t
            joch |= _poly([q + n * s * 2.5 * TP, q + n * s * 8 * TP, q + n * s * 8 * TP + u * 3, q + n * s * 2.5 * TP + u * 3], W, H)
    joch &= roof & ~schiff
    a[joch, :3] = C.KALK[0]; a[np.roll(joch, 2, axis=0) & roof & ~schiff & ~joch, :3] = C.DACH_KALK[3]

    def kuppel(p, r):
        cx, cy = int(round(p[0])), int(round(p[1])); q = r + 6
        if cy - q < 0 or cx - q < 0 or not roof[cy - r:cy + r + 1, cx - r:cx + r + 1].all(): return
        box = np.zeros((H, W), bool); box[cy - q:cy + q + 1, cx - q:cx + q + 1] = True; box &= roof
        a[box, :3] = C.KALK[1]; rand = box & ~ndi.binary_erosion(box); a[rand, :3] = C.KALK[3]; a[rand & np.roll(box, 1, axis=0) & np.roll(box, 1, axis=1), :3] = C.KALK[4]
        HD.kuppel(a, cx, cy, r, seed=cx + cy)
    for s in (-1, 1):
        for t in (0.1, 0.32, 0.54, 0.76): kuppel(m1 + u * L * t + n * s * (4.3 if s > 0 else 3.9) * TP, 18)
    kuppel(m1 + u * L * 0.81, 28)
    # Wände: ein gerader Streifen, spaltenweise an die schräge Unterkante gehängt
    xb = int((161.8 - KX) * TP)
    fas = Image.new("RGBA", (W, HW), C.KALK[1] + (255,)); d = ImageDraw.Draw(fas)
    d.rectangle([xb, 0, W - 1, HW - 1], fill=C.KALK[2])
    fa = np.asarray(fas).copy(); Y, X = np.mgrid[0:HW, 0:W]
    fa[(N.hash2(X, Y, 5) < 0.02), :3] = C.KALK[3]; fa[(N.fbm(X, Y * 3, 40, 9, octaves=2) > 0.66) & (Y > HW - 30), :3] = C.ALTWEISS[2]      # Flecken, feuchter Fuß
    fas = Image.fromarray(fa); d = ImageDraw.Draw(fas)
    d.rectangle([0, HW - 9, W - 1, HW - 1], fill=C.STEIN[2]); d.line([(0, HW - 9), (W - 1, HW - 9)], fill=C.STEIN[0]); d.line([(0, HW - 1), (W - 1, HW - 1)], fill=C.STEIN[4])
    d.line([(0, 0), (W - 1, 0)], fill=C.KALK[4]); d.line([(0, 1), (W - 1, 1)], fill=C.KALK[0]); d.line([(0, 4), (W - 1, 4)], fill=C.KALK[3])
    for fx in (154.9, 157.6, 159.3, 160.9, 163.4, 165.0, 168.3, 169.8):                      # hohe schmale Fenster mit Steinrahmen
        x = int((fx - KX) * TP)
        d.rectangle([x - 4, 22, x + 4, 42], fill=C.STEIN[1], outline=C.STEIN[3]); d.pieslice([x - 4, 17, x + 4, 27], 180, 360, fill=C.STEIN[1], outline=C.STEIN[3])
        d.rectangle([x - 2, 23, x + 2, 40], fill=C.GLAS[3]); d.line([(x - 2, 31), (x + 2, 31)], fill=C.STEIN[3]); d.point((x - 1, 25), fill=C.GLAS[1])
    x = int((171.9 - KX) * TP)                                                                # Portal an der Tür des Plans
    d.rectangle([x - 12, HW - 46, x + 12, HW - 2], fill=C.STEIN[1], outline=C.STEIN[3]); d.rectangle([x - 14, HW - 49, x + 14, HW - 46], fill=C.STEIN[0], outline=C.STEIN[3])
    d.line([(x - 10, HW - 44), (x - 10, HW - 3)], fill=C.STEIN[0]); d.line([(x + 10, HW - 44), (x + 10, HW - 3)], fill=C.STEIN[2])
    HT.tuer(d, x - 7, HW - 28, 14, 27, C.DUNKELHOLZ, dict(st, rahmen=C.STEIN), rng, "bogen")
    d.rectangle([x - 3, HW - 60, x + 3, HW - 52], fill=C.STEIN[1], outline=C.STEIN[3]); HT.zeichen(d, x - 2, HW - 60, "kreuz", C.STEIN[4])
    HT.wandlampe(d, x - 19, HW - 34); HT.wandlampe(d, x + 16, HW - 34)
    fa = np.asarray(fas); unten = H - 1 - np.argmax(pm[::-1], axis=0)
    wand = pm & ~roof; ys, xs = np.nonzero(wand); a[ys, xs] = fa[HW - tief[ys, xs], xs]
    a[wand & np.roll(roof, 1, axis=0), :3] = C.KALK[4]
    a[pm & ~ndi.binary_erosion(pm), :3] = C.INK
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    cx = int((170.3 - KX) * TP); yb = int(unten[cx]) - HW + 4                                 # Glockengiebel
    d.polygon([(cx - 21, yb), (cx - 21, yb - 20), (cx - 13, yb - 20), (cx - 13, yb - 29), (cx - 5, yb - 29), (cx - 5, yb - 36), (cx + 5, yb - 36), (cx + 5, yb - 29), (cx + 13, yb - 29),
               (cx + 13, yb - 20), (cx + 21, yb - 20), (cx + 21, yb)], fill=C.KALK[1], outline=C.INK)
    d.line([(cx - 20, yb - 19), (cx - 20, yb - 1)], fill=C.KALK[0]); d.line([(cx + 20, yb - 19), (cx + 20, yb - 1)], fill=C.KALK[3])
    for bx in (cx - 10, cx + 10):
        d.pieslice([bx - 5, yb - 19, bx + 5, yb - 9], 180, 360, fill=C.INNEN[2]); d.rectangle([bx - 5, yb - 14, bx + 5, yb - 3], fill=C.INNEN[2])
        d.rectangle([bx - 2, yb - 12, bx + 2, yb - 7], fill=C.MESSING[1], outline=C.MESSING[2]); d.point((bx, yb - 5), fill=C.MESSING[2])
    d.rectangle([cx - 2, yb - 28, cx + 2, yb - 23], fill=C.INNEN[2]); d.point((cx, yb - 25), fill=C.MESSING[0])
    d.line([(cx, yb - 44), (cx, yb - 37)], fill=C.EISEN); d.line([(cx - 3, yb - 41), (cx + 3, yb - 41)], fill=C.EISEN)
    return np.asarray(im)


@functools.lru_cache(None)
def _arkade(n=16, bay=34, hh=32):
    """Bogengang des Pati d'Armes von vorn: Sandsteinpfeiler, Rundbögen, dunkles Inneres. -> (Front, Dachstreifen)"""
    W = n * bay; Q = C.STEIN; rng = N.rnd(41)
    im = Image.new("RGBA", (W, hh), Q[1] + (255,)); d = ImageDraw.Draw(im)
    for x in range(0, W, 17):                                                                 # Quaderfugen
        for y in (6, 13): d.line([(x + (y % 2) * 8, y), (x + (y % 2) * 8 + 9, y)], fill=Q[2])
    for i in range(n):
        x = i * bay
        d.pieslice([x + 5, 4, x + bay - 5, bay - 6], 180, 360, fill=C.INNEN[1]); d.rectangle([x + 5, 16, x + bay - 5, hh - 1], fill=C.INNEN[1])
        d.arc([x + 4, 3, x + bay - 4, bay - 5], 180, 360, fill=Q[3]); d.arc([x + 3, 2, x + bay - 3, bay - 4], 180, 360, fill=Q[0])
        d.rectangle([x + 5, 16, x + 8, hh - 1], fill=C.INNEN[2]); d.rectangle([x + 5, hh - 5, x + bay - 5, hh - 1], fill=C.BRUCH[4]); d.line([(x + 9, hh - 5), (x + bay - 6, hh - 5)], fill=C.BRUCH[3])
        if i % 4 == 2: d.line([(x + bay // 2, 5), (x + bay // 2, 10)], fill=C.EISEN); d.rectangle([x + bay // 2 - 2, 10, x + bay // 2 + 2, 14], fill=C.MESSING[0], outline=C.EISEN)      # Laterne im Bogen
        elif i % 4 == 0 and rng.random() < 0.7: HT.topf(d, x + bay // 2 + int(rng.integers(-6, 7)), hh - 2, rng, gross=True)
    for i in range(n + 1):                                                                    # Pfeiler
        x = i * bay
        d.rectangle([x - 5, 14, x + 4, hh - 1], fill=Q[1]); d.line([(x - 5, 14), (x - 5, hh - 1)], fill=Q[0]); d.line([(x + 4, 14), (x + 4, hh - 1)], fill=Q[3])
        d.rectangle([x - 6, 14, x + 5, 16], fill=Q[0], outline=Q[3]); d.rectangle([x - 6, hh - 4, x + 5, hh - 1], fill=Q[2], outline=Q[4])
    d.line([(0, 0), (W - 1, 0)], fill=Q[0]); d.line([(0, 1), (W - 1, 1)], fill=Q[3]); d.line([(0, hh - 1), (W - 1, hh - 1)], fill=C.INK)
    d.line([(0, 0), (0, hh - 1)], fill=C.INK); d.line([(W - 1, 0), (W - 1, hh - 1)], fill=C.INK)
    dach = np.zeros((16, W, 4), np.uint8); dach[..., 3] = 255
    HD.dachflaeche(dach, np.ones((16, W), bool), "ziegel", C.STILE["stein"], N.rnd(3))
    dach[0, :, :3] = C.INK; dach[-1, :, :3] = C.ZIEGEL[3]; dach[:, 0, :3] = C.INK; dach[:, -1, :3] = C.INK
    return np.asarray(im), dach


@functools.lru_cache(None)
def _grabfigur():
    """Liegende Steinfigur auf ihrem Sockel (Plaça d'Espanya), von oben; schmal, weil sie auf der Kante zwischen zwei Feldern liegt"""
    im = Image.new("RGBA", (22, 50), (0, 0, 0, 0)); d = ImageDraw.Draw(im); Q = C.STEIN; K = C.KALK
    d.rectangle([2, 3, 19, 48], fill=Q[2], outline=C.INK); d.rectangle([3, 4, 18, 41], fill=Q[1]); d.line([(3, 4), (18, 4)], fill=Q[0]); d.line([(3, 42), (18, 42)], fill=Q[3])
    for y in (44, 46): d.line([(5, y), (16, y)], fill=Q[3])
    d.rectangle([6, 6, 15, 13], fill=K[2], outline=Q[3]); d.ellipse([8, 7, 13, 12], fill=K[1], outline=Q[4])            # Kissen, Kopf
    d.rectangle([7, 13, 14, 36], fill=K[2], outline=Q[4]); d.line([(8, 14), (8, 35)], fill=K[0])                        # Gestalt im Mantel
    d.line([(11, 17), (11, 34)], fill=Q[4]); d.line([(9, 20), (13, 20)], fill=Q[4])                                     # Schwert
    d.rectangle([8, 35, 13, 39], fill=K[3], outline=Q[4])
    return np.asarray(im)


@functools.lru_cache(None)
def _laterne(r=17):
    """Dachlaterne der Peixateria: achteckiger Tambour mit kleiner Ziegelkuppel"""
    g = 2 * r + 16; a = np.zeros((g, g, 4), np.uint8); c = g // 2
    im = Image.fromarray(a); d = ImageDraw.Draw(im); q = r + 6
    d.regular_polygon((c, c, q), 8, rotation=22.5, fill=C.STEIN[1], outline=C.INK)
    a = np.asarray(im).copy(); HD.kuppel(a, c, c, r - 3, seed=5)
    return a


@functools.lru_cache(None)
def _wappen():
    """Wappenstein über dem Bogen des Portal de ses Taules: Krone, viergeteilter Schild in Rot und Gold, Rollwerk (frei nachempfunden)"""
    im = Image.new("RGBA", (30, 34), (0, 0, 0, 0)); d = ImageDraw.Draw(im); Q = C.STEIN; G = C.MESSING; R_ = C.ROT
    d.polygon([(2, 9), (27, 9), (29, 14), (27, 27), (20, 33), (9, 33), (2, 27), (0, 14)], fill=Q[0], outline=Q[4])        # Kartusche
    d.line([(3, 11), (26, 11)], fill=Q[2]); d.arc([0, 22, 8, 30], 90, 270, fill=Q[3]); d.arc([21, 22, 29, 30], 270, 90, fill=Q[3])
    d.polygon([(7, 13), (22, 13), (22, 24), (15, 30), (14, 30), (7, 24)], fill=G[0], outline=C.INK)                       # Schild
    d.rectangle([8, 14, 14, 20], fill=R_[1]); d.rectangle([15, 21, 21, 24], fill=R_[1]); d.polygon([(15, 25), (21, 25), (15, 29)], fill=R_[1])
    for x in (16, 18, 20): d.line([(x, 14), (x, 20)], fill=R_[1])                                                         # Pfähle
    d.rectangle([10, 16, 12, 19], fill=G[0]); d.point((11, 15), fill=G[0]); d.rectangle([9, 22, 12, 23], fill=R_[2])       # Turm, Löwe (zwei Striche)
    d.line([(14, 14), (14, 29)], fill=C.INK); d.line([(8, 21), (21, 21)], fill=C.INK)
    d.polygon([(8, 9), (8, 3), (11, 6), (14, 1), (15, 1), (18, 6), (21, 3), (21, 9)], fill=G[1], outline=G[2])            # Krone
    d.line([(9, 8), (20, 8)], fill=G[0]); d.point((11, 5), fill=R_[0]); d.point((18, 5), fill=R_[0]); d.point((14, 3), fill=C.BLAU[0])
    return np.asarray(im)


def _napf(base, x, y, seed):
    """Katzenschälchen an der Hauswand: Wasser und Futter"""
    d = ImageDraw.Draw(base); f = ((70, 110, 160), (150, 196, 226)) if seed % 2 else ((150, 150, 156), (206, 222, 232))
    d.ellipse([x - 7, y - 3, x - 1, y + 1], fill=f[0], outline=C.INK); d.ellipse([x - 5, y - 2, x - 3, y], fill=f[1])
    d.ellipse([x + 1, y - 2, x + 7, y + 2], fill=(186, 96, 70), outline=C.INK); d.ellipse([x + 3, y - 1, x + 5, y + 1], fill=(126, 88, 56))


PFLANZEN = ("geranie", "geranie", "lavendel", "buchs", "zitrone", "kaktus", "agave", "farn", "oleander", "boug", "kraeuter", "olive", "palme", "orange")
TOEPFE = ("ton", "ton", "kalk", "blau", "stein", "gelb")


@functools.lru_cache(None)
def _streu():
    """Kleinigkeiten des ganzen Viertels, einmal gerechnet und nur aus festen Feldkoordinaten: an jeder Hauswand, die zur Gasse zeigt (Töpfe, Kübel,
    Rankgitter, Mopeds, Räder, Kisten, Katzenschälchen, Windlichter), Leinen quer über enge Gassen, Flaches auf dem Pflaster (Risse, Flecken, Moos,
    Deckel). Felder mit Stellen des Plans, mit Dingen der Regeln und mit DINGE bleiben frei. Nur Schmales, das an der Wand lehnt (höchstens ein
    Drittel Feld tief): keine Kisten, keine Tonnen. -> (wand, leinen, flach)"""
    import render as R, viertel as V
    D = R.daten(); geh = D["geh"]; kl = D["kl"]; mein = V.feld() == V.NAMEN.index("tor")
    belegt = set()
    for o in D["orte"].values():
        for pts in o["spots"].values():
            for p in pts: belegt.add((int(p[0]), int(p[1])))
    for e in R.regeln(): belegt.add((int(e[2]), int(e[3]))); belegt.add((int(e[2] - 0.01), int(e[3] - 0.01)))
    for e in DINGE:
        if not e[0].startswith("boden:"): belegt.add((int(e[1]), int(e[2]))); belegt.add((int(e[1] - 0.01), int(e[2] - 0.01)))
    wand, leinen, flach = [], [], []
    hoch, breit = geh.shape
    for ty, tx in zip(*(v.tolist() for v in np.nonzero(mein & geh))):
        if not (2 <= ty < hoch - 6 and 2 <= tx < breit - 4): continue
        k_ = int(kl[ty, tx]); gasse = k_ in (S.GASSE, S.PLATZ)
        z = _z(tx, ty, "streu"); f = (z >> 9) % 240; s = (z >> 12) % 9973
        if k_ == S.BOLLWERK and (tx, ty) not in belegt:                 # die weiten Plattformen: trockenes Gras in den Fugen, Risse, helle Flecken
            if f < 16: flach.append(("gruen:gras", tx + 0.2 + (s % 7) / 10, ty + 0.3 + (s % 5) / 8, dict(seed=s % 97)))
            elif f < 20: flach.append(("boden:riss", tx + 0.5, ty + 0.5, dict(laenge=20 + s % 36, winkel=(s % 628) / 100, seed=s % 97)))
            elif f < 22: flach.append(("boden:fleck_hell", tx + 0.5, ty + 0.5, dict(r=6 + s % 6, seed=s % 97)))
        if not (gasse or k_ == S.TREPPE): continue
        if gasse and (tx, ty) not in belegt:
            if f < 3: flach.append(("boden:riss", tx + 0.5, ty + 0.5, dict(laenge=18 + s % 30, winkel=(s % 628) / 100, seed=s % 97)))
            elif f < 5: flach.append((("boden:fleck_nass", "boden:fleck_hell", "boden:fleck_rost")[s % 3], tx + 0.5, ty + 0.5, dict(r=5 + s % 5, seed=s % 97)))
            elif f < 9 and k_ == S.GASSE: flach.append(("boden:moos", tx + 0.2 + (s % 7) / 10, ty + 0.2 + (s % 5) / 8, dict(r=8 + s % 8, seed=s % 97)))
            elif f == 9: flach.append((("boden:kanaldeckel_rund", "boden:kanaldeckel_eckig", "boden:kanaldeckel_klein")[s % 3], tx + 0.5, ty + 0.5, dict(seed=s % 97)))
            elif f == 10: flach.append(("boden:gitter_h", tx + 0.5, ty + 0.8, dict(seed=s % 97)))
        if geh[ty - 1, tx] or kl[ty - 1, tx] != S.GEBAEUDE: continue
        yf = R._fassade(tx, ty, 0, -1)[1] / TP
        if abs(yf - ty) > 0.75: continue                                # die Hauskante liegt nicht an diesem Feld
        if (z >> 20) % 5 == 0 and tx % 2 == 0:                          # Leine von dieser Fassade zum Dachrand gegenüber
            for w in (2, 3, 4):
                if not geh[ty + w, tx] and kl[ty + w, tx] == S.GEBAEUDE and geh[ty:ty + w, tx].all():
                    leinen.append((tx + 0.3, yf - 1.15, tx + 0.3 + ((z >> 27) % 3 - 1) * 1.4, ty + w + 0.12, ("waesche", "waesche", "waesche", "lichter", "wimpel", "kabel")[(z >> 23) % 6], s % 97)); break
        if any((tx + i, ty + j) in belegt for i in (-1, 0, 1) for j in (-1, 0)): continue
        k = z % 100; x = tx + 0.5; o = dict(seed=s % 97)
        if k < 13: wand.append(("gruen:topf", x + (s % 5 - 2) * 0.12, yf + 0.05, dict(o, groesse=("k", "m", "g", "g", "xl")[s % 5], pflanze=PFLANZEN[(s >> 3) % len(PFLANZEN)], topf=TOEPFE[(s >> 7) % len(TOEPFE)])))
        elif k < 19: wand.append(("gruen:topfgruppe", x, yf + 0.08, dict(o, n=3 + s % 3)))
        elif k < 22 and gasse: wand.append(("gruen:roller", x, yf + 0.3, dict(o, typ=("roller", "moped")[s % 2], richtung=(0, 180)[(s >> 1) % 2], helm=s % 3 == 0)))
        elif k < 25 and gasse: wand.append(("gruen:fahrrad", x, yf + 0.25, dict(o, richtung=(0, 180)[s % 2])))
        elif k < 29: wand.append(("gruen:blumenkuebel", x, yf + 0.14, dict(o, laenge=40, pflanze=("geranie", "lavendel", "blumen", "hecke")[s % 4], material=("stein", "kalk", "holz", "ton")[(s >> 2) % 4])))
        elif k < 32: wand.append(("gruen:rankgitter", x, yf, dict(o, breite=28, hoehe=40, pflanze=("jasmin", "boug", "wein", "rose", "efeu")[s % 5])))
        elif k < 34: wand.append(("gruen:topf", x - 0.22, yf + 0.05, dict(o, groesse="g", pflanze=("boug", "oleander", "zitrone")[s % 3], topf="kalk")))
        elif k < 37: wand.append(("napf", x + 0.2, yf + 0.12, o))
        elif k < 39: wand.append(("gruen:windlicht", x - 0.2, yf + 0.12, dict(o, typ=("einzel", "gruppe")[s % 2])))
    wand.sort(key=lambda e: (e[2], e[1]))
    return wand, leinen, flach


def ZEICHNE(base, top, fenster):
    fe = fenster
    wand, leinen, flach = _streu()
    for name, x, y, o in flach + FLACH:
        if not fe.drin(x, y, 2): continue
        if name.startswith("boden:"): _flach(base, fe, name, x, y, **o)
        else: fe.ding(base, top, name, x, y, **o)
    if fe.drin(163.5, 149.0, 18):                                       # Sant Domingo
        sh = np.zeros((fe.h, fe.w), bool); KH.schatten_maske(sh, fe.P(KIRCHE), KWAND); KH.schatten_anwenden(base, sh)
        _setz(base, _kirche(), fe, KX, KY)
    if fe.drin(246.5, 164.5, 14):                                       # Bogengang im Pati d'Armes: Front auf der festen Mauerzeile, Dach über den Figuren
        front, dach = _arkade()
        _setz(base, front, fe, 238.0, 164.0, fest=True); _setz(top, dach, fe, 238.0, 164.0 - 14 / TP)
    if fe.drin(241.0, 173.5, 4): _setz(top, _wappen(), fe, 241.02 - 15 / TP, 173.5 - 19 / TP)        # über dem Durchgang: liegt wie die Mauer dort über den Figuren
    if fe.drin(158.0, 115.5, 4): _setz(base, _grabfigur(), fe, 158.0 - 11 / TP, 115.5 - 25 / TP)
    if fe.drin(219.5, 190.3, 10):                                       # Sa Peixateria: Grate vom Dachrand zur Laterne (Zeltdach über dem Achteck), dann die Laterne
        d = ImageDraw.Draw(base); cx, cy = fe.px(219.55, 190.3)
        for x, y in PEIX:
            px, py = fe.px(x, y); py -= 34 if y > 191.5 else 0
            d.line([(px, py + 2), (cx, cy + 2)], fill=C.ZIEGEL[3]); d.line([(px, py), (cx, cy)], fill=C.ZIEGEL[0], width=2)
        a = _laterne(); _setz(base, a, fe, 219.55 - a.shape[1] / 2 / TP, 190.3 - a.shape[0] / 2 / TP)
    for name, x, y, o in wand:
        if not fe.drin(x, y, 3): continue
        if name == "napf": _napf(base, *fe.px(x, y), o["seed"])
        else: fe.ding(base, top, name, x, y, **o)
    for x0, y0, x1, y1, art, seed in leinen:
        if not fe.drin(x0, y0, 6): continue
        KH.leine(base, top, *fe.px(x0, y0), *fe.px(x1, y1), art, seed)
        if art == "lichter": fe.leuchte(x0, y0, "kette", "warm", nach=(x1, y1))
