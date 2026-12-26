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

Feste Regel: Wo ein Feld begehbar ist, steht nichts Festes mitten darauf. Festes gehört an die Hauswand, auf nicht begehbare Felder (Hof, Grün,
Hang), auf Feldecken (ganzzahlige Koordinaten: Masten, Stämme, Poller) oder an eine Stelle des Plans (Bank am Sitzplatz, Tisch am Sitzplatz)."""
import scene as S, k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM      # noqa: F401  (für ZEICHNE)

STIL = {}
FRONTEN = {}
DINGE = []
BOOTE = {}
LICHT = []
WEG = []


def ZEICHNE(base, top, fenster):
    pass
