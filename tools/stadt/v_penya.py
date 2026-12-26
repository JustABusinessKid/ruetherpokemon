"""Viertel „penya“ der Stadtkarte: Sa Penya: die Gassen unter dem Baluard de Santa Llúcia bis zur Felsspitze.
Felder x 45–220 / y 177–268. Karte der Viertel: python tools/stadt/viertel.py datei.png · Anleitung mit allen Bausteinen: tools/stadt/NOTES.md

Stand 26.12.2026, von Hand ausgearbeitet (Runde „v-penya“). Was hier steht, über das Gerüst hinaus:
  HAUS      jedes der 279 Häuser mit Geschossen, Putz, Dach und Alter des Putzes, nach Lage geordnet: „alt“ (unter der Mauer: niedrig, bröckelnd),
            „mitte“ (Gassen am Hang), „mare“ (Carrer de la Mare de Déu: bunt, Bars im Hauseingang mit Rollladen), „enmig“, „spitze“ (Fischerhäuser am
            Fels, blauer Sockel), „carrio“, „drass“ (um die Plaça de sa Drassaneta), „sw“ (zum Hafen hin höher). Eigener Putz: gelb, rosa, minze (EIGEN).
            Casa Broner (328797114) als weißer Kubus mit Tafel, das Haus über dem Club (328606487) aus rohem Sandstein.
  FRONTEN   die acht Parzellen; bar-04 ist abgeschaltet, dort zeichnet ZEICHNE die Kellertür des Clubs (Tür stadt-club 187 / 243).
  DINGE     Bausteine der k_*-Module: Töpfe, Mopeds, Räder vor den Türen, Bäume in den Höfen und auf Feldecken, Fischerhof, Mauerreste, Aussicht.
  KLEIN     Kleinkram aus v_penya_dinge.py (Stühle, Gasflaschen, Dosen mit Geranien, Katzenschälchen, Putzschäden, Graffiti, Risse, Moos, Deckel …),
            gezeichnet in ZEICHNE von hinten nach vorn. Festes steht am Fuß einer Fassade, auf festem Feld oder auf einer Feldecke; Flaches liegt im Pflaster.
  LEINEN    Wäsche, Kabel, Wimpel über den Gassen (nur top) · KETTEN: Lichterketten, die nachts leuchten (LICHT) · CLUB, FELSBAR, BOLZ: feste Stellen.
  Die Listen DINGE, KLEIN, LEINEN sind aus den Fassaden berechnete Entwürfe (Tür, Unterkante, Haus gegenüber), danach von Hand ergänzt und bereinigt.
  Wer ein Haus in HAUS ändert (Geschosse, Putz), verschiebt dessen Tür: Was davor steht, danach im Bild prüfen.
Erfunden: Bolzplatz unter der Mauer, Wäscheplatz daneben, Anker und Fischerhof an der Felsspitze, Tresen und Lichterketten der Bar am Fels, Heiligenbild in
  der Carrer de la Mare de Déu, Fernrohr und Bank an der Spitze, die Bars in den Hauseingängen, alle Farben und Geschosszahlen der Häuser, Bäume auf den Feldecken.
Nach Vorlage: Lage von Casa Broner (OSM), Gassen, Treppen, Plaça de sa Drassaneta, weiße und gelbe Häuser, Wimpel und Wäsche über den Gassen.
Offen: boden:riss, moos, fleck, laub, kanaldeckel, gitter hängen am Fensterausschnitt (Naht) und werden hier nicht benutzt (eigene flache Dinge);
  die Treppen des Gerüsts (Klasse treppe) zeigen an der Costa de sa Drassaneta selbst eine Naht (Richtung je Fenster), das liegt nicht in dieser Datei.

Diese Datei gehört dem Viertel-Agenten. Das Gerüst (render.py) hat das Viertel schon nach Regeln bebaut; hier steht, was davon abweicht und was
dazukommt. Alles ist freiwillig: Was fehlt, gilt als leer. KOORDINATEN SIND FELDER DER KARTE (Kommazahlen erlaubt, x.5 = Feldmitte, 32 Pixel je
Feld); Längen und Größen der Bausteine bleiben Pixel. Nur im eigenen Viertel zeichnen (DINGE außerhalb entfallen mit einer Meldung).

Ansehen:   python tools/stadt/bake.py viertel penya datei.png [zoom]        das ganze Viertel (Vorgabe zoom 0.5, außerhalb abgedunkelt)
           python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan]     Ausschnitt in Feldern; „plan“ blendet Gitter, Orte, Plätze, Hausnummern ein
Nachsehen: python tools/stadt/bake.py haeuser penya      Häuser: Kennung, Felder, Fläche, was die Regeln gewählt haben
           python tools/stadt/bake.py plaetze penya      Parzellen, Liegeplätze und alle Stellen des Plans im Viertel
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
    je Liegeplatz „<ort>:<nummer>“ (Liste: bake.py plaetze penya); laenge in Metern, dx/dy in Pixeln, alles Weitere geht an k_hafen.boot.
def ZEICHNE(base, top, fenster):   freies Zeichnen, zuletzt. fenster: tools/stadt/render.py, Klasse Fenster.
    x, y = fenster.px(241.5, 172.0)                    Feld -> Bildpixel; fenster.P([(x, y), …]) für Listen; fenster.pm(x, y) aus Metern
    if not fenster.drin(241.5, 172.0): return          liegt die Stelle im Ausschnitt (oder bis 5 Felder daneben)? Sonst nichts tun: spart Zeit
    fenster.ding(base, top, "mauern:kanone", 162.5, 195.5, richtung=90)      ein Baustein wie in DINGE
    KH.haus(base, top, fenster.P([(230, 100), (236, 100), (236, 106), (230, 106)]), 3, "stein", seed=1)     jeder Baustein direkt (Pixel!)
    fenster.maske("penya"), fenster.begehbar, fenster.klasse, fenster.hoehe, fenster.rechteck(x0, y0, x1, y1)     Masken je Pixel (numpy)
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
    bewuchs-gruen, bewuchs-fels. Was eine Regel wo setzt: bake.py plaetze penya (Abschnitt „Regeln“).

Feste Regel: Wo ein Feld begehbar ist, steht nichts Festes mitten darauf. Festes gehört an die Hauswand, auf nicht begehbare Felder (Hof, Grün,
Hang), auf Feldecken (ganzzahlige Koordinaten: Masten, Stämme, Poller) oder an eine Stelle des Plans (Bank am Sitzplatz, Tisch am Sitzplatz)."""
import scene as S, k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM      # noqa: F401  (für ZEICHNE)
import pal_haeuser as C
import v_penya_dinge as PD

# ---------------------------------------------------------------- Putz, den es nur hier gibt (Fünferreihe wie in pal_haeuser)
_hex = C.h
GELB = tuple(_hex(c) for c in ("FBE9A6", "F4D97C", "E0BD5E", "BE9A47", "8F7232"))       # das Gelb der Carrer de la Mare de Déu
ROSA = tuple(_hex(c) for c in ("F9DCD2", "F0C4B6", "DDA999", "BC8A7B", "8E6558"))       # ausgeblichenes Altrosa
MINZE = tuple(_hex(c) for c in ("E6F2E4", "D0E4D0", "B4CDB6", "94AE98", "6C8571"))      # blasses Grün
EIGEN = {"gelb": dict(stil="ocker", putz=GELB, laden=[C.GRUEN, C.BLAU, C.DUNKELHOLZ], tuer=[C.GRUEN, C.DUNKELHOLZ, C.BLAU]),
         "rosa": dict(stil="lachs", putz=ROSA, laden=[C.GRUEN, C.WEISS, C.TUERKIS], tuer=[C.DUNKELHOLZ, C.GRUEN]),
         "minze": dict(stil="himmel", putz=MINZE, laden=[C.GRUEN, C.WEISS, C.DUNKELHOLZ], tuer=[C.GRUEN, C.DUNKELHOLZ])}


def _h(geschosse, stil, dach=None, alter=None, **mehr):
    """Eine Zeile der Haustabelle: Geschosse, Putz (Name aus KH.STILE oder EIGEN), Dach, Alter des Putzes 0 … 1, dazu front=, dachzeug=, sockel=, seed="""
    s = dict(EIGEN.get(stil, dict(stil=stil)))
    if alter is not None: s["alter"] = alter
    return dict(geschosse=geschosse, stil=s, dach=dach, **mehr)


# Jedes Haus des Viertels: Geschosse, Putz, Dach, Alter. Geordnet nach Lage (Zone, dann von oben nach unten, von links nach rechts);
# hinter der Zeile: Feld der Mitte, Fläche, Breite × Tiefe des Grundrisses in Pixeln (die Front braucht 34 + 22 je Obergeschoss).
HAUS = {
    # ---- alt
    1066702896: _h(2, "kalk", "flach", 0.95),       # 174/210  22 m²  92×104
    1066702895: _h(1, "blausockel", "grau", 0.8),   # 176/209  15 m²  80×88
    1066702894: _h(1, "blausockel", "flach", 0.78), # 178/209  36 m²  148×136
    328373824: _h(1, "blausockel", "flach", 0.95),  # 180/208  58 m²  176×152
    374951602: _h(1, "kalk", "flach", 0.95),        # 183/207  43 m²  128×160
    328373818: _h(2, "kalk", "flach", 0.92),        # 186/206  38 m²  128×100
    328373819: _h(2, "kalk", "terrasse", 0.92),     # 188/209  42 m²  208×128
    328373826: _h(2, "kalk", "flach", 0.74),        # 172/212  66 m²  164×228
    1066702897: _h(2, "weiss", "flach", 0.71),      # 175/213  29 m²  108×124
    328373822: _h(1, "kalk", "flach", 0.86),        # 180/212  140 m²  304×208
    374951598: _h(1, "kalk", "grau", 0.9),          # 185/211  33 m²  120×136
    328372979: _h(2, "kalk", "flach", 0.74),        # 187/216  13 m²  108×124
    328372981: _h(1, "weiss", "flach", 0.93),       # 188/218  19 m²  100×72
    328372982: _h(1, "weiss", "flach", 0.76),       # 189/216  19 m²  92×80
    1066702910: _h(1, "kalk", "flach", 0.91),       # 157/222  14 m²  56×80
    1066702908: _h(1, "kalk", "flach", 0.94),       # 159/221  21 m²  72×92
    325423279: _h(2, "sand", "flach", 0.96),        # 161/222  19 m²  72×88
    325423280: _h(1, "kalk", "grau", 0.96),         # 163/222  19 m²  72×84
    325423276: _h(1, "kalk", "flach", 0.89),        # 165/222  26 m²  104×80
    374951600: _h(1, "kalk", "flach", 0.96),        # 175/219  12 m²  88×68
    1066702899: _h(1, "weiss", "flach", 0.92),      # 177/218  31 m²  124×104
    1066707028: _h(1, "weiss", "flach", 0.93),      # 185/219  18 m²  100×84
    328372980: _h(1, "kalk", "flach", 0.73),        # 187/220  30 m²  120×104
    # ---- carrio
    328373262: _h(2, "ocker", "terrasse", 0.55),    # 194/182  25 m²  132×104
    328373263: _h(2, "kalk", "terrasse", 0.43),     # 194/184  38 m²  136×132
    327999332: _h(2, "weiss", "flach", 0.71),       # 201/185  35 m²  116×112
    327999331: _h(1, "kalk", "ziegel", 0.44),       # 205/184  61 m²  180×112
    328373265: _h(1, "blausockel", "terrasse", 0.36),# 193/188  18 m²  88×84
    328373264: _h(1, "kalk", "terrasse", 0.49),     # 196/187  33 m²  128×116
    328373266: _h(2, "blausockel", "flach", 0.72),  # 196/189  31 m²  144×96
    327999330: _h(1, "kalk", "flach", 0.35),        # 202/187  42 m²  160×112
    327999329: _h(2, "weiss", "flach", 0.75),       # 203/190  29 m²  112×112
    1066702893: _h(1, "kalk", "flach", 0.67),       # 194/190  16 m²  68×96
    328373269: _h(1, "weiss", "terrasse", 0.56),    # 194/193  28 m²  104×104
    328373267: _h(2, "kalk", "terrasse", 0.48),     # 197/191  38 m²  164×104
    328373268: _h(2, "blausockel", "flach", 0.42),  # 198/192  31 m²  160×88
    327999328: _h(1, "weiss", "flach", 0.77),       # 206/193  65 m²  156×200
    1066722218: _h(2, "kalk", "flach", 0.8),        # 208/191  25 m²  108×96
    1066722217: _h(2, "kalk", "flach", 0.48),       # 209/193  25 m²  108×92
    328373355: _h(2, "blausockel", "flach", 0.47),  # 191/198  31 m²  100×116
    328373353: _h(1, "kalk", "terrasse", 0.68),     # 192/194  39 m²  100×152
    328220345: _h(3, "kalk", "flach", 0.53),        # 198/197  65 m²  224×148
    327999327: _h(2, "weiss", "flach", 0.75),       # 209/196  49 m²  172×116
    327999326: _h(1, "weiss", "flach", 0.37),       # 210/198  37 m²  204×88
    328373357: _h(2, "blausockel", "flach", 0.79),  # 192/200  36 m²  120×104
    328220343: _h(2, "kalk", "flach", 0.52),        # 200/201  43 m²  212×100
    328220344: _h(2, "blausockel", "flach", 0.51),  # 201/199  39 m²  148×104
    1066722219: _h(1, "weiss", "flach", 0.62),      # 211/199  30 m²  180×76
    327637597: _h(2, "blausockel", "flach", 0.36),  # 221/202  37 m²  136×92
    328373816: _h(1, "ocker", "flach", 0.44),       # 192/202  14 m²  124×36
    1066726033: _h(2, "weiss", "flach", 0.49),      # 200/203  50 m²  196×116
    328220342: _h(2, "kalk", "flach", 0.77),        # 200/205  42 m²  168×104
    327998350: _h(2, "ocker", "flach", 0.77),       # 204/204  18 m²  72×96
    327998349: _h(1, "weiss", "flach", 0.37),       # 209/204  26 m²  140×76
    327998348: _h(1, "kalk", "flach", 0.62),        # 210/206  38 m²  124×96
    327637596: _h(3, "kalk", "flach", 0.67),        # 219/204  101 m²  236×160
    # ---- drass
    328373817: _h(2, "weiss", "flach", 0.38),       # 189/206  29 m²  100×88
    1066726032: _h(1, "blausockel", "terrasse", 0.44),# 200/207  19 m²  80×84
    328220341: _h(2, "weiss", "flach", 0.4),        # 202/207  29 m²  108×112
    1066722220: _h(1, "kalk", "flach", 0.55),       # 206/209  11 m²  84×48
    327998347: _h(2, "ocker", "flach", 0.48),       # 210/208  40 m²  140×88
    327637593: _h(2, "ocker", "terrasse", 0.66),    # 220/210  78 m²  208×100
    327637594: _h(2, "ocker", "flach", 0.58),       # 220/207  72 m²  216×88
    328373032: _h(1, "weiss", "flach", 0.5),        # 190/214  12 m²  72×68
    327998352: _h(3, "lachs", "terrasse", 0.32),    # 206/213  49 m²  120×128
    327998351: _h(1, "kalk", "flach", 0.53),        # 206/211  25 m²  104×68
    327998346: _h(1, "weiss", "terrasse", 0.38),    # 210/210  43 m²  152×84
    327998345: _h(3, "kalk", "ziegel", 0.44),       # 210/214  75 m²  184×156
    327637592: _h(2, "weiss", "flach", 0.51),       # 220/213  115 m²  212×148
    327998696: _h(2, "blausockel", "flach", 0.57),  # 195/216  56 m²  156×124
    327998695: _h(3, "ocker", "flach", 0.56),       # 199/217  45 m²  120×120
    327998353: _h(3, "weiss", "flach", 0.54),       # 206/217  47 m²  128×132
    327998342: _h(3, "ocker", "flach", 0.58),       # 210/218  71 m²  176×148
    327998343: _h(2, "weiss", "flach", 0.5),        # 213/215  41 m²  112×108
    1066722221: _h(1, "weiss", "flach", 0.6),       # 213/218  16 m²  72×68
    327637591: _h(3, "weiss", "terrasse", 0.56),    # 220/218  99 m²  224×124
    327998699: _h(3, "weiss", "ziegel", 0.34),      # 193/220  60 m²  124×204
    327998698: _h(3, "weiss", "terrasse", 0.64),    # 195/221  57 m²  124×196
    327998697: _h(2, "kalk", "flach", 0.33),        # 198/221  37 m²  104×160
    327998694: _h(2, "ocker", "flach", 0.34),       # 199/221  23 m²  72×140
    327998354: _h(3, "weiss", "terrasse", 0.4),     # 206/221  86 m²  200×176
    327998341: _h(1, "ocker", "flach", 0.31),       # 210/221  19 m²  104×72
    327637590: _h(2, "lachs", "flach", 0.36),       # 220/221  82 m²  208×108
    374951601: _h(3, "kalk", "terrasse", 0.56),     # 204/226  70 m²  148×244
    327296872: _h(2, "kalk", "flach", 0.62),        # 220/225  128 m²  192×184
    328606315: _h(3, "ocker", "ziegel", 0.47, dachzeug=["kamin", "antenne"]),# 192/230  108 m²  288×176  · das große Haus an der Plaça de sa Drassaneta
    374853708: _h(2, "weiss", "terrasse", 0.52),    # 197/227  19 m²  112×128
    328606314: _h(3, "kalk", "terrasse", 0.36),     # 201/229  34 m²  112×156
    327637588: _h(2, "lachs", "flach", 0.4),        # 209/228  188 m²  268×324
    328606317: _h(2, "blausockel", "flach", 0.49),  # 190/232  30 m²  128×108
    328606312: _h(3, "ocker", "terrasse", 0.64),    # 203/232  33 m²  144×136
    327296871: _h(3, "weiss", "terrasse", 0.57),    # 211/234  51 m²  152×156
    1066726035: _h(3, "lachs", "flach", 0.44),      # 214/230  32 m²  80×160
    327296870: _h(3, "kalk", "terrasse", 0.32),     # 220/231  93 m²  180×164
    327637626: _h(2, "kalk", "terrasse", 0.3),      # 199/237  36 m²  120×156
    327637625: _h(3, "blausockel", "flach", 0.56),  # 201/236  41 m²  164×188
    1066726034: _h(2, "lachs", "flach", 0.5),       # 219/234  48 m²  184×92
    327637707: _h(2, "ocker", "terrasse", 0.39, front="pub"),# 192/241  41 m²  92×176  · Bar im Hauseingang
    327637705: _h(3, "kalk", "ziegel", 0.39),       # 194/240  86 m²  168×208
    327637627: _h(2, "weiss", "flach", 0.66),       # 198/240  72 m²  200×224
    327637624: _h(3, "weiss", "flach", 0.59),       # 204/238  50 m²  212×132
    327067490: _h(1, "kalk", "flach", 0.61),        # 206/242  18 m²  92×76
    327067483: _h(2, "kalk", "flach", 0.34),        # 210/241  38 m²  156×96
    327067480: _h(1, "kalk", "flach", 0.52),        # 211/239  14 m²  116×52
    326894210: _h(2, "weiss", "flach", 0.67),       # 214/240  42 m²  108×108
    326894208: _h(1, "weiss", "flach", 0.42),       # 217/239  13 m²  80×48
    326894211: _h(1, "weiss", "flach", 0.38),       # 217/240  20 m²  88×68
    327637708: _h(2, "gelb", "flach", 0.5),         # 189/242  38 m²  112×96  · neben dem Club
    327067493: _h(2, "weiss", "terrasse", 0.52),    # 204/244  34 m²  120×108
    327067491: _h(2, "weiss", "terrasse", 0.35),    # 207/245  66 m²  124×184
    327067485: _h(3, "weiss", "terrasse", 0.49),    # 211/244  79 m²  140×184
    327067478: _h(2, "lachs", "flach", 0.33),       # 216/245  59 m²  196×92
    327067482: _h(2, "weiss", "flach", 0.53),       # 216/243  57 m²  196×92
    327067469: _h(3, "kalk", "flach", 0.69),        # 192/248  47 m²  92×132
    327067470: _h(2, "weiss", "flach", 0.36),       # 194/248  44 m²  84×140
    327067472: _h(3, "weiss", "terrasse", 0.39),    # 197/248  48 m²  120×136
    327067476: _h(2, "weiss", "flach", 0.56),       # 200/247  27 m²  84×128
    327067488: _h(2, "weiss", "terrasse", 0.44),    # 202/247  26 m²  80×124
    327067495: _h(3, "kalk", "flach", 0.48),        # 204/247  44 m²  120×128
    # ---- enmig
    326894203: _h(2, "weiss", "flach", 0.29),       # 124/247  48 m²  104×168
    326894205: _h(2, "kalk", "terrasse", 0.48),     # 128/248  103 m²  188×184
    326894206: _h(3, "ocker", "flach", 0.47),       # 132/248  78 m²  144×184
    326894315: _h(3, "ocker", "terrasse", 0.4),     # 136/249  93 m²  164×176
    326894316: _h(2, "sand", "terrasse", 0.33),     # 139/249  34 m²  72×172
    326894317: _h(2, "kalk", "terrasse", 0.22),     # 142/249  87 m²  144×172
    1066718204: _h(2, "sand", "terrasse", 0.25),    # 145/248  23 m²  64×100
    326894319: _h(2, "ocker", "flach", 0.42),       # 147/248  20 m²  56×96
    326894320: _h(3, "ocker", "terrasse", 0.21),    # 149/249  71 m²  124×156
    326894322: _h(2, "kalk", "flach", 0.25),        # 156/248  130 m²  244×148
    326894323: _h(2, "weiss", "terrasse", 0.54),    # 162/248  72 m²  136×144
    327067448: _h(2, "weiss", "flach", 0.24),       # 165/248  38 m²  72×148
    327067450: _h(3, "lachs", "flach", 0.33),       # 167/248  36 m²  68×144
    327067452: _h(2, "weiss", "flach", 0.49),       # 170/248  61 m²  116×148
    327067454: _h(2, "sand", "flach", 0.32),        # 173/248  62 m²  120×152
    327067457: _h(3, "blausockel", "flach", 0.42),  # 177/248  47 m²  84×160
    327067458: _h(2, "sand", "terrasse", 0.44),     # 179/249  55 m²  160×160
    327067460: _h(2, "kalk", "flach", 0.2),         # 183/248  76 m²  152×136
    327067467: _h(2, "weiss", "terrasse", 0.43),    # 186/248  40 m²  80×128
    327067463: _h(3, "blausockel", "flach", 0.44),  # 189/248  44 m²  88×132
    326894318: _h(1, "blausockel", "flach", 0.52),  # 146/250  28 m²  120×68
    1066796732: _h(1, "sand", "terrasse", 0.3),     # 160/254  36 m²  152×80
    # ---- mare
    328795726: _h(1, "weiss", "flach", 0.64),       # 133/238  18 m²  108×80
    328606486: _h(2, "gelb", "flach", 0.49),        # 184/237  83 m²  176×152
    328985025: _h(2, "minze", "flach", 0.44),       # 123/238  84 m²  136×284
    328985034: _h(2, "gelb", "flach", 0.36, front="live"),# 127/241  57 m²  140×132  · Bar im Hauseingang
    328985035: _h(2, "weiss", "flach", 0.57),       # 131/242  24 m²  104×92
    328795724: _h(3, "himmel", "grau", 0.55),       # 136/240  64 m²  132×184
    1066863837: _h(3, "minze", "flach", 0.59),      # 139/241  54 m²  108×172
    1066863836: _h(3, "kalk", "flach", 0.55, front="cocktail"),# 141/241  49 m²  100×164  · Bar im Hauseingang
    328795723: _h(3, "gelb", "flach", 0.35),        # 144/241  43 m²  88×160
    328795721: _h(2, "kalk", "flach", 0.34, front="pub"),# 147/242  72 m²  136×152  · Bar im Hauseingang, bei Tag Rollladen
    328795719: _h(2, "weiss", "terrasse", 0.6),     # 150/242  47 m²  92×144
    328795716: _h(3, "himmel", "terrasse", 0.63),   # 155/242  93 m²  192×136
    1066863835: _h(2, "gelb", "terrasse", 0.57),    # 159/242  28 m²  60×120
    1066863834: _h(2, "kalk", "flach", 0.49),       # 162/242  75 m²  164×128  · Lederladen (laden-16)
    328795715: _h(2, "gelb", "flach", 0.39),        # 167/241  63 m²  136×128
    1066718203: _h(1, "weiss", "flach", 0.39),      # 176/239  21 m²  80×72
    328606631: _h(2, "rosa", "flach", 0.56, front="cocktail"),# 177/242  49 m²  124×108  · Bar im Hauseingang
    1066718202: _h(1, "minze", "flach", 0.51),      # 178/239  13 m²  48×68
    328606488: _h(3, "blausockel", "flach", 0.57),  # 183/242  48 m²  104×132
    328606487: _h(2, "stein", "flach", 0.7, dachzeug=["klima", "kamin", "geruempel"]),# 186/241  49 m²  96×152  · das Haus über dem Keller-Club: roher Sandstein
    1066726042: _h(2, "rosa", "terrasse", 0.64),    # 189/239  35 m²  116×112
    # ---- mitte
    328373989: _h(1, "weiss", "grau", 0.76),        # 133/226  26 m²  140×68
    325423538: _h(1, "weiss", "flach", 0.73),       # 143/222  22 m²  104×68
    325423540: _h(1, "blausockel", "flach", 0.8),   # 146/223  29 m²  136×72
    325423542: _h(2, "blausockel", "terrasse", 0.86),# 150/223  25 m²  88×104
    325423541: _h(1, "kalk", "flach", 0.62),        # 154/222  81 m²  208×148
    1066702911: _h(1, "kalk", "grau", 0.88),        # 156/224  28 m²  116×72
    325423277: _h(1, "kalk", "flach", 0.62),        # 160/224  34 m²  128×84
    325423275: _h(2, "kalk", "flach", 0.88),        # 163/224  38 m²  128×96
    325423274: _h(2, "blausockel", "terrasse", 0.65),# 166/225  36 m²  112×136
    1066702907: _h(2, "sand", "flach", 0.76),       # 168/225  40 m²  104×140
    1066702906: _h(2, "kalk", "grau", 0.64),        # 170/225  31 m²  80×136
    1066702905: _h(1, "gelb", "flach", 0.6),        # 173/223  32 m²  104×104
    374951599: _h(1, "weiss", "flach", 0.79),       # 175/225  40 m²  84×184
    374951597: _h(1, "weiss", "flach", 0.58),       # 179/225  19 m²  96×60
    1066702900: _h(1, "weiss", "flach", 0.88),      # 179/223  17 m²  96×56
    325423269: _h(2, "weiss", "terrasse", 0.76),    # 181/226  27 m²  76×120
    1066702904: _h(1, "gelb", "flach", 0.82),       # 182/223  26 m²  124×68
    1066702903: _h(1, "blausockel", "flach", 0.86), # 185/224  16 m²  68×76
    1066702902: _h(1, "blausockel", "flach", 0.54), # 187/225  38 m²  144×124
    328795746: _h(2, "weiss", "flach", 0.56),       # 127/229  12 m²  44×88
    328795741: _h(2, "weiss", "flach", 0.64),       # 131/230  26 m²  88×92
    328795740: _h(2, "kalk", "flach", 0.55),        # 132/228  30 m²  140×100
    328220882: _h(1, "blausockel", "terrasse", 0.7),# 135/228  18 m²  56×116
    328220881: _h(2, "blausockel", "flach", 0.73),  # 140/227  31 m²  128×88
    328220880: _h(1, "blausockel", "flach", 0.89),  # 143/228  18 m²  76×80
    328220879: _h(1, "kalk", "flach", 0.82),        # 143/230  28 m²  108×80
    1066722213: _h(1, "weiss", "flach", 0.86),      # 145/228  15 m²  64×84
    328220530: _h(1, "kalk", "terrasse", 0.64),     # 148/228  37 m²  132×84
    328220528: _h(2, "blausockel", "grau", 0.68),   # 151/230  67 m²  164×132
    328220526: _h(1, "kalk", "flach", 0.75),        # 155/229  15 m²  64×68
    328220524: _h(1, "weiss", "grau", 0.65),        # 157/229  16 m²  68×64
    328220523: _h(2, "sand", "terrasse", 0.77),     # 159/230  34 m²  88×108
    325423273: _h(2, "weiss", "flach", 0.87),       # 172/226  25 m²  88×88
    325423271: _h(1, "weiss", "flach", 0.87),       # 178/227  38 m²  136×76
    325423268: _h(2, "sand", "flach", 0.6),         # 183/226  28 m²  72×116
    1066702901: _h(2, "kalk", "flach", 0.84),       # 185/226  24 m²  80×96
    328797114: _h(2, "weiss", "flach", 0.03, dachzeug=["pergola", "liegestuhl", "toepfe"]),# 125/230  110 m²  172×256  · Casa Broner (Museum, OSM-Knoten 3774731211): das weiße Haus des Architekten über dem Fels, frisch gekalkt
    328795744: _h(1, "blausockel", "flach", 0.74),  # 127/232  11 m²  40×96
    1066722216: _h(1, "blausockel", "flach", 0.54), # 131/232  17 m²  68×84
    1066722215: _h(1, "kalk", "flach", 0.56),       # 133/234  11 m²  72×48
    328795736: _h(1, "kalk", "flach", 0.9),         # 134/231  35 m²  104×128
    328795738: _h(2, "kalk", "flach", 0.75),        # 135/233  23 m²  68×116
    328795735: _h(2, "kalk", "grau", 0.7),          # 137/234  23 m²  76×104
    328220531: _h(1, "kalk", "flach", 0.78),        # 147/230  25 m²  92×76
    328220525: _h(1, "kalk", "flach", 0.89),        # 155/231  24 m²  128×56
    328220522: _h(2, "weiss", "flach", 0.64),       # 161/230  28 m²  80×100
    328220521: _h(1, "weiss", "flach", 0.89),       # 164/230  35 m²  116×88
    328220519: _h(1, "gelb", "flach", 0.81),        # 167/230  23 m²  96×72
    374948119: _h(2, "kalk", "flach", 0.68),        # 174/234  30 m²  80×108
    328606775: _h(1, "kalk", "terrasse", 0.66),     # 177/232  32 m²  116×84
    1066726043: _h(1, "gelb", "flach", 0.62),       # 180/232  27 m²  80×88
    328606774: _h(1, "gelb", "terrasse", 0.89),     # 182/232  27 m²  84×88
    328606319: _h(2, "weiss", "grau", 0.59),        # 185/232  34 m²  100×96
    328977916: _h(1, "weiss", "terrasse", 0.84),    # 125/236  58 m²  144×156
    1066718206: _h(2, "sand", "flach", 0.6),        # 126/234  13 m²  48×92
    328795733: _h(2, "sand", "flach", 0.6),         # 139/234  25 m²  84×100
    328795732: _h(2, "weiss", "flach", 0.87),       # 141/235  28 m²  92×104
    328795730: _h(1, "kalk", "flach", 0.62),        # 144/235  36 m²  120×108
    328795729: _h(2, "kalk", "flach", 0.88),        # 147/235  40 m²  112×96
    328795727: _h(1, "weiss", "flach", 0.57),       # 151/236  39 m²  108×100
    328606865: _h(2, "blausockel", "flach", 0.54),  # 153/236  31 m²  84×104
    328606863: _h(2, "kalk", "grau", 0.69),         # 156/236  43 m²  108×104
    328606864: _h(2, "weiss", "flach", 0.59),       # 159/236  34 m²  84×104
    328606862: _h(2, "sand", "flach", 0.52),        # 162/236  32 m²  84×100
    1066722214: _h(1, "blausockel", "flach", 0.59), # 165/236  36 m²  100×96
    328606780: _h(2, "blausockel", "flach", 0.67),  # 168/235  31 m²  88×96
    328606779: _h(1, "gelb", "flach", 0.68),        # 170/235  23 m²  60×96
    328606777: _h(1, "kalk", "flach", 0.88),        # 177/234  31 m²  112×76
    1066726044: _h(1, "kalk", "flach", 0.64),       # 180/234  26 m²  92×92
    328606484: _h(1, "kalk", "flach", 0.79),        # 184/234  44 m²  160×80
    # ---- spitze
    1066718208: _h(1, "himmel", "flach", 0.68),     # 110/234  16 m²  88×60
    328984926: _h(1, "kalk", "terrasse", 0.86),     # 114/234  44 m²  148×100
    328984927: _h(1, "weiss", "flach", 0.87),       # 118/233  67 m²  132×224
    328977919: _h(2, "kalk", "terrasse", 0.61),     # 121/234  35 m²  80×152
    328984469: _h(1, "kalk", "flach", 0.77),        # 96/237  21 m²  128×76
    328984470: _h(2, "weiss", "flach", 0.76),       # 102/236  86 m²  288×112
    328984867: _h(1, "blausockel", "flach", 0.53),  # 108/237  14 m²  144×44
    328984871: _h(2, "weiss", "flach", 0.83),       # 108/235  26 m²  84×96
    328984925: _h(2, "kalk", "flach", 0.76),        # 116/236  22 m²  80×88
    1066792523: _h(1, "kalk", "flach", 0.75),       # 97/241  30 m²  196×88
    328984468: _h(1, "blausockel", "flach", 0.8),   # 103/241  36 m²  164×88
    328984869: _h(1, "blausockel", "flach", 0.66),  # 112/238  20 m²  60×92
    1066718207: _h(2, "weiss", "flach", 0.9),       # 114/239  30 m²  88×100
    328984870: _h(2, "kalk", "flach", 0.87),        # 116/239  26 m²  96×96
    328797112: _h(2, "blausockel", "terrasse", 0.6, dachzeug=["tisch", "toepfe", "liegestuhl"]),# 88/245  42 m²  156×128  · Bar am Fels: Dachterrasse
    328984465: _h(1, "blausockel", "terrasse", 0.87),# 94/244  49 m²  144×152
    328984466: _h(2, "blausockel", "flach", 0.55),  # 98/243  46 m²  200×136
    374948118: _h(2, "kalk", "terrasse", 0.72),     # 108/245  55 m²  104×176
    326894194: _h(1, "himmel", "flach", 0.68),      # 111/245  65 m²  112×164
    326894197: _h(2, "weiss", "flach", 0.51),       # 114/245  71 m²  124×164
    326894198: _h(1, "kalk", "flach", 0.89),        # 118/246  68 m²  120×172
    1066718205: _h(1, "weiss", "flach", 0.79),      # 105/246  53 m²  116×168
    326894200: _h(2, "weiss", "flach", 0.87),       # 121/246  59 m²  112×176
    # ---- sw
    326265801: _h(2, "weiss", "grau", 0.21),        # 206/254  37 m²  92×116
    1066792519: _h(2, "kalk", "terrasse", 0.42),    # 209/253  37 m²  92×124
    1066792518: _h(3, "weiss", "flach", 0.31),      # 211/253  40 m²  92×124
    326265803: _h(3, "lachs", "terrasse", 0.27),    # 214/254  53 m²  92×172
    326265805: _h(2, "weiss", "flach", 0.17),       # 217/253  60 m²  100×180
    326265641: _h(3, "weiss", "terrasse", 0.33),    # 195/255  69 m²  156×128
    326265643: _h(3, "sand", "terrasse", 0.37),     # 199/255  59 m²  120×144
    326265656: _h(2, "weiss", "flach", 0.19),       # 202/258  55 m²  160×108
    326265654: _h(3, "weiss", "terrasse", 0.32),    # 203/254  55 m²  116×136
    326265800: _h(2, "kalk", "flach", 0.19),        # 207/256  51 m²  176×88
    326265808: _h(2, "weiss", "flach", 0.24),       # 214/258  30 m²  88×96
    326265806: _h(2, "weiss", "flach", 0.36),       # 217/258  31 m²  88×96
    326265638: _h(2, "weiss", "grau", 0.4),         # 195/260  114 m²  176×180
    326265651: _h(2, "weiss", "ziegel", 0.22),      # 203/261  63 m²  164×104
    326265799: _h(1, "sand", "terrasse", 0.16),     # 208/259  48 m²  176×80
    326265653: _h(1, "sand", "ziegel", 0.24),       # 208/261  54 m²  180×80
    326265810: _h(2, "weiss", "terrasse", 0.4),     # 216/261  70 m²  180×112
    326265636: _h(2, "kalk", "terrasse", 0.38),     # 195/265  107 m²  192×152
    326265645: _h(3, "weiss", "terrasse", 0.43),    # 203/265  102 m²  168×168
    326265646: _h(2, "weiss", "flach", 0.23),       # 207/266  34 m²  96×96
    1066792521: _h(1, "weiss", "flach", 0.17),      # 208/263  47 m²  176×80
    1066792522: _h(2, "weiss", "flach", 0.34),      # 209/266  28 m²  84×96
    1066792520: _h(3, "sand", "flach", 0.29),       # 215/265  54 m²  96×168
    326265811: _h(2, "sand", "terrasse", 0.23),     # 217/265  55 m²  100×160
}

STIL = dict(
    geschosse=(1, 3), stile=("kalk", "kalk", "weiss", "blausockel"),
    boden={"treppe": "treppengasse"},                                        # die Treppen von Sa Penya sind gepflasterte Stufengassen
    flaechen=[(152, 214, 164, 218, "erde", "gasse"),                         # Bolzplatz unter der Mauer (erfunden): gestampfte Erde
              (123, 222, 131, 229, "treppe", "treppe"), (94, 236, 100, 242, "treppe", "treppe")],     # zwei Treppen, die quer laufen: glatte Stufen statt Stufengasse
    bewuchs={"hof": ("garten", 0.6), "fels": "fels", "hang": "macchia", "gruen": "garten"},
    haus=HAUS,
)
FRONTEN = {
    "laden-14": dict(art="mode", farbe=C.TUERKIS, breite=96, seed=14),
    "laden-15": dict(art="schmuck", farbe=C.WEINROT, breite=96, seed=15),
    "laden-16": dict(art="leder", farbe=C.DUNKELHOLZ, breite=112, seed=16),
    "lokal-14": dict(art="fisch", farbe=C.BLAU, breite=104, seed=5, licht="warm", terrasse=dict(art="holz", schirm="natur", schirme="alle")),
    "bar-03": dict(art="live", farbe=C.ORANGE, licht="orange", seed=3),
    "bar-04": dict(weg=True),                                                # der Club: Kellertür von Hand (ZEICHNE)
    "bar-05": dict(art="cocktail", farbe=C.TUERKIS, licht="tuerkis", seed=5),
    "bar-11": dict(art="cocktail", farbe=C.SAND[:3], licht="gelb", seed=11),
}
# ---------------------------------------------------------------- Bausteine an festen Stellen (Felder; x.5 = Feldmitte, ganze Zahl = Feldecke)
DINGE = [
    # ---- vor den Türen: Töpfe, Mopeds, Räder (stehen am Fuß der Fassade)

    # ---- alt
    # ---- mitte
    ("gruen:topf", 188.31, 226.33, {'pflanze': 'geranie', 'groesse': 'k', 'topf': 'ton', 'seed': 24}),
    ("gruen:roller", 145.03, 229.36, {'typ': 'roller', 'richtung': 180, 'seed': 71}),
    ("gruen:roller", 155.16, 229.98, {'typ': 'moped', 'richtung': 0, 'seed': 76}),
    ("gruen:roller", 142.84, 231.2, {'typ': 'moped', 'richtung': 0, 'seed': 48}),
    ("gruen:roller", 146.59, 237.08, {'typ': 'moped', 'richtung': 0, 'seed': 74}),
    ("gruen:topf", 154.22, 237.36, {'pflanze': 'zitrone', 'groesse': 'xl', 'topf': 'blau', 'seed': 75}),
    ("gruen:roller", 164.91, 237.17, {'typ': 'roller', 'richtung': 180, 'seed': 5}),
    # ---- mare
    ("gruen:topfgruppe", 132.09, 238.53, {'n': 3, 'seed': 82}),
    ("gruen:topf", 138.28, 243.36, {'pflanze': 'agave', 'groesse': 'xl', 'topf': 'blau', 'seed': 15}),
    ("gruen:fahrrad", 167.75, 243.22, {'typ': 'stadt', 'richtung': 0, 'seed': 70}),
    ("gruen:topfgruppe", 183.59, 243.67, {'n': 3, 'seed': 24}),
    # ---- enmig
    ("gruen:fahrrad", 135.56, 251.27, {'typ': 'stadt', 'richtung': 0, 'seed': 92}),
    ("gruen:topf", 183.94, 250.19, {'pflanze': 'oleander', 'groesse': 'g', 'topf': 'kalk', 'seed': 34}),
    ("gruen:topfgruppe", 139.09, 251.59, {'n': 3, 'seed': 31}),
    ("gruen:roller", 162.81, 250.78, {'typ': 'roller', 'richtung': 180, 'seed': 71}),
    ("gruen:topf", 186.41, 250.25, {'pflanze': 'farn', 'groesse': 'k', 'topf': 'ton', 'seed': 36}),
    # ---- spitze
    # ---- carrio
    # ---- drass
    ("gruen:roller", 208.34, 233.73, {'typ': 'moped', 'richtung': 0, 'seed': 14}),
    ("gruen:topfgruppe", 213.09, 232.26, {'n': 3, 'seed': 82}),
    ("gruen:topf", 220.06, 235.74, {'pflanze': 'oleander', 'groesse': 'g', 'topf': 'kalk', 'seed': 2}),
    ("gruen:topf", 201.09, 240.88, {'pflanze': 'geranie', 'groesse': 'k', 'topf': 'ton', 'seed': 88}),
    ("gruen:topf", 203.72, 239.77, {'pflanze': 'olive', 'groesse': 'g', 'topf': 'kalk', 'seed': 78}),
    ("gruen:roller", 197.97, 249.9, {'typ': 'roller', 'richtung': 180, 'seed': 15}),
    ("gruen:fahrrad", 200.78, 249.22, {'typ': 'stadt', 'richtung': 0, 'seed': 22}),
    ("gruen:roller", 204.84, 248.44, {'typ': 'moped', 'richtung': 0, 'seed': 84}),
    # ---- sw
    ("gruen:fahrrad", 201.59, 267.37, {'typ': 'kind', 'richtung': 180, 'seed': 67}),
    # ---- Töpfe an den Rändern der Treppengassen (an der Wand)
    ("gruen:topf", 126.14, 226.75, dict(pflanze="geranie", groesse="k", topf="blau", seed=42)),
    ("gruen:topf", 127.14, 227.75, dict(pflanze="kraeuter", groesse="k", topf="ton", seed=75)),
    ("gruen:topf", 174.86, 240.75, dict(pflanze="boug", groesse="g", topf="kalk", seed=1)),
    # ---- unter der Mauer: Rest der alten Mauer im Gestrüpp, Laternen am Bolzplatz
    ("mauern:mauerrest", 166.0, 214.95, dict(laenge=150, seed=3)), ("gruen:agave", 168.5, 212.7, dict(bluete=True, seed=2)), ("gruen:kaktus", 170.4, 213.7, dict(typ="feige", seed=5)),
    ("gruen:feige", 167.5, 216.2, dict(seed=4)), ("gruen:strauch", 169.5, 211.8, dict(typ="ginster", seed=1)),
    ("gruen:laterne", 152.0, 218.0, dict(typ="mast", seed=3)), ("gruen:laterne", 164.0, 214.0, dict(typ="mast", seed=8)), ("gruen:laterne", 182.0, 203.0, dict(typ="mast", seed=5)),
    # ---- Fischerhof an der Felsspitze (Hof, nicht begehbar): Netze, Reusen, Kisten, Anker, ein Feigenbaum
    ("hafen:netzberg", 115.5, 229.7, dict(seed=2)), ("hafen:reusen", 116.5, 230.8, dict(seed=4)), ("hafen:fischkisten", 120.5, 228.7, dict(seed=1)), ("hafen:anker", 121.5, 227.5, dict(seed=0)),
    ("hafen:fass", 121.6, 229.8, dict(seed=3)), ("gruen:feige", 114.5, 230.7, dict(seed=7)), ("gruen:kaktus", 113.6, 231.6, dict(typ="feige", seed=2)), ("gruen:feige", 112.5, 236.0, dict(seed=1)),
    ("mauern:mauerrest", 100.0, 233.95, dict(laenge=96, seed=7)),
    # ---- der Fels zum Wasser: Agaven, Kakteen (alles auf Fels)
    ("gruen:agave", 103.5, 233.6, dict(bluete=True, seed=4)), ("gruen:kaktus", 97.5, 234.7, dict(typ="feige", seed=1)), ("gruen:agave", 94.5, 235.6, dict(seed=6)), ("gruen:zwergpalme", 90.5, 236.6, dict(seed=2)),
    ("gruen:kaktus", 88.5, 237.6, dict(typ="saeule", seed=3)), ("gruen:agave", 85.5, 238.6, dict(seed=9)), ("gruen:agave", 120.5, 222.6, dict(seed=3)), ("gruen:kaktus", 118.5, 224.6, dict(typ="feige", seed=8)),
    ("gruen:agave", 82.5, 240.6, dict(bluete=True, seed=1)), ("gruen:kaktus", 80.5, 241.6, dict(typ="feige", seed=4)),
    # ---- Höfe: Bäume, die über die Dächer schauen; Müllcontainer in den Hofecken
    ("gruen:feige", 204.5, 230.3, dict(seed=3)), ("gruen:olive", 210.5, 223.6, dict(seed=2)), ("gruen:feige", 206.0, 187.6, dict(seed=5)), ("gruen:palme", 205.5, 189.3, dict(R=30, seed=4)),
    ("gruen:olive", 197.5, 213.7, dict(seed=6)), ("gruen:palme", 205.5, 224.7, dict(R=30, seed=9)), ("gruen:oleander", 203.5, 182.0, dict(farbe="rosa", seed=2)),
    ("gruen:container", 176.5, 225.3, dict(typ="gruen", seed=1)), ("gruen:container", 145.5, 229.3, dict(typ="gelb", seed=2)), ("gruen:container", 140.5, 228.7, dict(typ="grau", offen=True, seed=3)),
    # ---- Casa Broner: Tafel des Museums an der Hausecke zur Gasse; oben am Fels ein Rest der alten Mauer und eine Bank (beides auf festem Grund)
    ("mauern:infotafel", 127.2, 230.9, dict(art="tafel", seed=1)), ("mauern:mauerrest", 128.6, 218.95, dict(laenge=96, seed=5)), ("gruen:bank", 126.6, 218.85, dict(typ="stein", seed=2)),
    # ---- Aussicht an der Felsspitze (Blick auf Hafen und Meer): Münzfernrohr und Steinbank auf dem Fels neben der Promenade
    ("mauern:fernrohr", 88.5, 238.7, dict(seed=1)), ("gruen:bank", 86.6, 239.75, dict(typ="stein", seed=4)),
    # ---- Bäume auf Feldecken in den weiten Stücken (Stamm auf der Ecke, Krone in top): oben am Fels, unter der Mauer, vor den Gassen der Mitte
    ("gruen:olive", 130.0, 220.0, dict(seed=3)), ("gruen:pinie", 138.0, 220.0, dict(R=34, seed=5)), ("gruen:olive", 146.0, 218.0, dict(seed=8)),
    ("gruen:pinie", 178.0, 204.0, dict(R=34, seed=2)), ("gruen:olive", 186.0, 201.0, dict(seed=6)), ("gruen:olive", 171.0, 219.0, dict(seed=4)),
    ("gruen:olive", 198.0, 181.0, dict(seed=17)), ("gruen:feige", 190.0, 182.0, dict(seed=82)), ("gruen:pinie", 211.0, 188.0, dict(R=34, seed=63)),
    ("gruen:olive", 190.0, 190.0, dict(seed=17)), ("gruen:feige", 202.0, 194.0, dict(seed=74)), ("gruen:olive", 214.0, 201.0, dict(seed=84)),
    ("gruen:olive", 193.0, 205.0, dict(seed=0)), ("gruen:feige", 214.0, 209.0, dict(seed=46)), ("gruen:olive", 201.0, 211.0, dict(seed=0)),
    ("gruen:olive", 182.0, 218.0, dict(seed=96)), ("gruen:feige", 216.0, 226.0, dict(seed=18)), ("gruen:feige", 140.0, 231.0, dict(seed=42)),
    ("gruen:olive", 171.0, 232.0, dict(seed=91)), ("gruen:olive", 129.0, 235.0, dict(seed=43)), ("gruen:olive", 214.0, 236.0, dict(seed=1)),
    ("gruen:olive", 120.0, 238.0, dict(seed=68)), ("gruen:olive", 109.0, 239.0, dict(seed=91)), ("gruen:olive", 171.0, 241.0, dict(seed=4)),
    ("gruen:olive", 217.0, 249.0, dict(seed=8)), ("gruen:olive", 205.0, 250.0, dict(seed=73)), 
    ("gruen:feige", 220.0, 257.0, dict(seed=30)),
    # ---- Plaça de sa Drassaneta: Windrose im Pflaster
    ("boden:rosette_klein", 193.0, 234.5, dict(seed=1, z=-1)),
    ("gruen:topf", 189.0, 234.0, dict(pflanze="olive", groesse="xl", topf="kalk", seed=3)), ("gruen:topf", 196.0, 237.0, dict(pflanze="oleander", groesse="xl", topf="ton", seed=5)),
    # ---- Sonnensegel über der Carrer de la Mare de Déu vor den Bars
    ("gruen:sonnensegel", 147.8, 244.8, dict(ecken=[(146.2, 243.3), (149.6, 243.4), (149.4, 246.4), (146.4, 246.3)], farbe="terrakotta", seed=1)),
    ("gruen:sonnensegel", 177.0, 244.4, dict(ecken=[(175.6, 242.9), (178.6, 243.0), (178.4, 246.0), (175.8, 245.9)], farbe="creme", seed=2)),
]

# Kleinkram aus v_penya_dinge.py: (Name, x, y, seed) oder (Name, x, y, seed, dict(…)). (x, y) = Fuß an der Hauswand bzw. Mitte bei Flachem.
KLEIN = [

    # ---- alt
    ("putz", 187.56, 210.48, 25), ("dosen", 184.62, 213.06, 60), ("putz", 176.69, 213.15, 20), ("graffiti", 184.56, 212.1, 39), ("stuhl", 176.0, 214.27, 45),
    ("zaehler", 175.25, 219.62, 60), ("karton", 186.41, 220.77, 60),
    # ---- mitte
    ("zaehler", 143.56, 223.4, 40), ("dosen", 145.38, 223.69, 61), ("stuhl", 153.0, 224.79, 83), ("kaefig", 151.81, 224.57, 28),
    ("zaehler", 159.97, 225.33, 44), ("staender", 162.53, 225.63, 36), ("besen", 165.38, 226.53, 16), ("putz", 166.62, 226.05, 10),
    ("karton", 167.91, 226.9, 57), ("kaefig", 186.69, 226.82, 56), ("kaefig", 173.22, 227.48, 67), ("stuhl", 178.72, 227.84, 74),
    ("kaefig", 176.91, 227.84, 88), ("butan", 180.97, 227.94, 76), ("graffiti", 181.5, 227.88, 66), ("karton", 184.72, 227.53, 36),
    ("zaehler", 152.38, 231.38, 73), ("kiste", 156.09, 229.81, 21), ("kaefig", 161.12, 231.38, 29), ("putz", 163.66, 231.38, 78),
    ("kaefig", 131.59, 233.57, 23), ("putz", 135.41, 234.99, 8), ("putz", 132.78, 234.43, 90), ("butan", 136.03, 235.17, 50), ("dosen", 138.41, 235.61, 60),
    ("putz", 139.5, 235.73, 92), ("dosen", 139.88, 235.85, 4), ("eimer", 144.16, 236.57, 66), ("putz", 143.0, 236.3, 79), ("kiste", 167.28, 236.88, 22),
    ("putz", 167.72, 236.8, 18), ("dosen", 169.41, 236.81, 33), ("dosen", 175.16, 235.28, 23), ("zaehler", 174.25, 235.15, 41),
    ("kaefig", 176.75, 235.29, 85), ("putz", 147.75, 236.92, 71), ("eimer", 149.91, 237.1, 29), ("putz", 153.34, 237.19, 47), ("butan", 159.0, 237.26, 86),
    ("putz", 161.78, 237.06, 61), ("putz", 164.19, 236.95, 29),
    # ---- mare
    ("kaefig", 134.69, 240.14, 43), ("dosen", 130.16, 242.77, 39), ("putz", 131.19, 242.79, 33), ("putz", 139.88, 243.38, 24), ("dosen", 150.06, 244.01, 64),
    ("putz", 165.66, 243.19, 92),
    # ---- enmig
    ("zaehler", 129.66, 249.16, 17), ("kiste", 131.44, 250.76, 43), ("kaefig", 139.69, 249.93, 19), ("dosen", 158.5, 250.56, 34),
    ("zaehler", 156.53, 250.5, 12),
    # ---- spitze
    ("stuhl", 117.12, 235.0, 51), ("schale", 117.59, 235.09, 51), ("netz", 119.91, 236.21, 13), ("putz", 121.25, 236.23, 34), ("stuhl", 107.62, 236.33, 22),
    ("bojen", 102.78, 237.37, 40), ("kiste", 111.22, 239.97, 29), ("dosen", 105.56, 241.13, 90), ("putz", 92.59, 244.79, 57), ("putz", 99.66, 243.26, 58),
    ("bojen", 106.44, 248.11, 2), ("kaefig", 107.91, 247.66, 77), ("putz", 111.47, 247.33, 10), ("karton", 117.16, 248.01, 57), ("putz", 119.12, 248.33, 78),
    ("dosen", 121.06, 248.86, 68), ("bojen", 122.25, 249.0, 55),
    # ---- carrio
    ("putz", 193.09, 194.01, 36), ("karton", 199.12, 193.0, 46), ("schale", 198.66, 193.09, 46), ("kaefig", 197.25, 193.52, 9),
    ("eimer", 211.91, 198.08, 87), ("putz", 208.34, 198.88, 37), ("eimer", 209.81, 199.93, 19), ("putz", 208.72, 200.08, 71), ("karton", 191.41, 201.79, 79),
    ("kaefig", 192.53, 201.61, 60), ("eimer", 197.78, 204.81, 65), ("stuhl", 203.97, 206.06, 68), ("schale", 203.5, 206.16, 68),
    # ---- drass
    ("stuhl", 200.53, 208.65, 44), ("putz", 206.5, 215.28, 49), ("stuhl", 193.12, 223.57, 16), ("stuhl", 197.03, 222.82, 84), ("schale", 197.5, 222.91, 84),
    ("kiste", 199.34, 222.99, 69), ("putz", 199.94, 221.53, 75), ("kiste", 203.28, 229.66, 67), ("zaehler", 206.19, 232.19, 44),
    ("kaefig", 200.84, 230.49, 31), ("zaehler", 213.97, 232.38, 35), ("dosen", 190.66, 233.25, 83), ("kaefig", 188.94, 232.6, 92),
    ("kiste", 211.03, 236.1, 36), ("kaefig", 198.16, 242.25, 46), ("kiste", 210.91, 246.94, 4), ("dosen", 205.97, 248.01, 55), ("putz", 206.88, 247.74, 58),
    ("kaefig", 217.81, 246.26, 2), ("butan", 201.84, 248.91, 35), ("eimer", 191.94, 250.19, 33),
    # ---- sw
    # ---- flach in den Gassen (auf Feldecken mitten im Pflaster, begehbar): Risse, Moos, Pfützen, Kanaldeckel, Abflussgitter, Blüten
    ("deckel", 199.06, 178.0, 35, dict(art="rund")), ("deckel", 208.94, 179.03, 15, dict(art="eckig")), ("blueten", 190.94, 180.03, 61),
    ("deckel", 201.88, 180.09, 26, dict(art="rund")), ("moos", 205.03, 179.94, 18, dict(r=13)), ("deckel", 196.0, 180.91, 70, dict(art="rund")),
    ("riss", 198.94, 180.94, 76, dict(laenge=38, winkel=1.25)), ("moos", 207.88, 181.97, 19, dict(r=10)),
    ("riss", 210.91, 183.06, 52, dict(laenge=53, winkel=-0.2)), ("moos", 189.94, 185.03, 46, dict(r=12)), ("pfuetze", 198.03, 186.12, 15, dict(r=13)),
    ("moos", 211.03, 185.97, 48, dict(r=15)), ("pfuetze", 189.0, 189.09, 41, dict(r=13)), ("riss", 210.0, 189.06, 65, dict(laenge=26, winkel=0.85)),
    ("moos", 201.06, 189.94, 32, dict(r=7)), ("riss", 190.0, 191.94, 23, dict(laenge=30, winkel=1.15)),
    ("riss", 211.03, 191.97, 39, dict(laenge=33, winkel=-1.1)), ("riss", 198.12, 194.0, 77, dict(laenge=46, winkel=-0.25)),
    ("pfuetze", 202.0, 193.94, 74, dict(r=8)), ("riss", 189.12, 194.88, 38, dict(laenge=52, winkel=1.45)),
    ("riss", 194.03, 196.91, 78, dict(laenge=26, winkel=-1.25)), ("riss", 188.0, 198.91, 11, dict(laenge=49, winkel=0.9)),
    ("deckel", 205.09, 199.03, 92, dict(art="rund")), ("riss", 218.91, 199.12, 41, dict(laenge=37, winkel=0.9)), ("blueten", 193.94, 199.94, 15),
    ("riss", 213.91, 200.88, 84, dict(laenge=48, winkel=1.05)), ("riss", 183.09, 202.06, 35, dict(laenge=35, winkel=-0.6)),
    ("pfuetze", 186.91, 203.12, 54, dict(r=9)), ("moos", 195.91, 203.0, 18, dict(r=9)), ("moos", 190.12, 204.03, 15, dict(r=15)),
    ("deckel", 206.09, 204.88, 21, dict(art="gitter")), ("moos", 174.06, 206.09, 67, dict(r=11)), ("moos", 193.97, 206.09, 10, dict(r=9)),
    ("moos", 214.12, 205.91, 19, dict(r=10)), ("riss", 197.12, 206.91, 43, dict(laenge=32, winkel=0.05)), ("moos", 204.06, 208.0, 78, dict(r=15)),
    ("moos", 169.88, 209.06, 19, dict(r=15)), ("pfuetze", 192.06, 208.88, 3, dict(r=7)), ("pfuetze", 214.91, 209.06, 77, dict(r=11)),
    ("deckel", 166.88, 211.12, 51, dict(art="rund")), ("riss", 197.91, 210.94, 59, dict(laenge=25, winkel=0.4)), ("pfuetze", 202.12, 210.91, 91, dict(r=10)),
    ("blueten", 159.0, 212.03, 78), ("deckel", 161.88, 212.06, 11, dict(art="eckig")), ("riss", 189.12, 211.91, 92, dict(laenge=26, winkel=1.15)),
    ("moos", 194.03, 213.06, 89, dict(r=10)), ("deckel", 215.97, 213.03, 54, dict(art="eckig")), ("deckel", 201.03, 214.0, 82, dict(art="eckig")),
    ("deckel", 151.94, 215.06, 73, dict(art="eckig")), ("deckel", 156.09, 215.09, 28, dict(art="klein")),
    ("riss", 159.91, 215.0, 75, dict(laenge=51, winkel=-0.6)), ("deckel", 162.94, 215.0, 87, dict(art="rund")), ("moos", 186.94, 215.06, 54, dict(r=9)),
    ("deckel", 177.09, 215.88, 87, dict(art="eckig")), ("moos", 183.0, 215.97, 41, dict(r=13)), ("deckel", 192.06, 215.88, 33, dict(art="eckig")),
    ("riss", 216.06, 215.94, 26, dict(laenge=33, winkel=1.1)), ("moos", 173.0, 216.94, 46, dict(r=14)), ("deckel", 179.97, 217.12, 71, dict(art="eckig")),
    ("moos", 203.91, 216.88, 77, dict(r=7)), ("pfuetze", 145.12, 217.97, 81, dict(r=13)), ("deckel", 150.09, 217.97, 60, dict(art="gitter")),
    ("riss", 158.97, 218.03, 91, dict(laenge=42, winkel=0.95)), ("moos", 162.06, 217.97, 75, dict(r=15)), ("moos", 167.94, 217.91, 74, dict(r=13)),
    ("riss", 153.06, 218.91, 41, dict(laenge=35, winkel=0.5)), ("riss", 156.09, 218.97, 1, dict(laenge=35, winkel=-0.1)),
    ("moos", 164.94, 219.03, 52, dict(r=10)), ("moos", 215.06, 218.97, 59, dict(r=15)), ("pfuetze", 131.91, 220.0, 18, dict(r=12)),
    ("moos", 135.0, 219.88, 16, dict(r=15)), ("pfuetze", 170.94, 219.97, 39, dict(r=11)), ("pfuetze", 145.09, 221.0, 71, dict(r=13)),
    ("moos", 148.88, 221.03, 0, dict(r=12)), ("deckel", 168.12, 220.88, 18, dict(art="klein")), ("pfuetze", 176.06, 220.91, 53, dict(r=10)),
    ("moos", 180.03, 221.0, 1, dict(r=7)), ("moos", 182.94, 221.09, 51, dict(r=7)), ("riss", 189.88, 221.0, 83, dict(laenge=50, winkel=-0.35)),
    ("blueten", 201.88, 220.97, 37), ("riss", 127.94, 221.97, 43, dict(laenge=42, winkel=-1.35)), ("blueten", 139.03, 221.91, 0),
    ("pfuetze", 186.06, 222.12, 16, dict(r=8)), ("pfuetze", 215.06, 221.97, 54, dict(r=7)), ("riss", 131.91, 223.0, 73, dict(laenge=50, winkel=1.25)),
    ("deckel", 136.0, 223.03, 64, dict(art="gitter")), ("pfuetze", 189.91, 223.91, 89, dict(r=10)), ("deckel", 202.03, 223.91, 91, dict(art="rund")),
    ("riss", 124.06, 224.88, 39, dict(laenge=47, winkel=-1.5)), ("blueten", 140.97, 225.03, 66), ("moos", 144.12, 225.06, 44, dict(r=10)),
    ("moos", 150.12, 225.12, 33, dict(r=13)), ("moos", 199.06, 225.0, 77, dict(r=15)), ("moos", 128.94, 226.06, 48, dict(r=7)),
    ("riss", 136.94, 226.09, 87, dict(laenge=31, winkel=-0.5)), ("riss", 147.0, 226.12, 69, dict(laenge=31, winkel=0.7)),
    ("moos", 154.06, 226.09, 40, dict(r=8)), ("deckel", 157.91, 226.12, 69, dict(art="gitter")), ("riss", 194.09, 226.06, 73, dict(laenge=43, winkel=-1.4)),
    ("deckel", 216.97, 225.97, 89, dict(art="klein")), ("moos", 190.03, 227.09, 59, dict(r=15)), ("blueten", 162.97, 228.03, 37),
    ("pfuetze", 167.91, 228.06, 49, dict(r=11)), ("pfuetze", 187.0, 228.0, 51, dict(r=7)), ("riss", 129.06, 229.09, 35, dict(laenge=53, winkel=-0.4)),
    ("deckel", 175.94, 229.06, 19, dict(art="gitter")), ("riss", 179.03, 229.12, 81, dict(laenge=52, winkel=-0.85)), ("moos", 183.94, 229.0, 7, dict(r=10)),
    ("moos", 196.88, 229.12, 10, dict(r=13)), ("riss", 217.12, 228.88, 66, dict(laenge=34, winkel=-0.65)), ("pfuetze", 135.94, 230.0, 83, dict(r=8)),
    ("moos", 140.03, 230.12, 81, dict(r=9)), ("moos", 171.0, 230.06, 55, dict(r=10)), ("moos", 128.09, 232.12, 85, dict(r=7)),
    ("moos", 144.0, 232.0, 60, dict(r=15)), ("deckel", 151.09, 232.0, 26, dict(art="gitter")), ("deckel", 154.12, 231.88, 33, dict(art="klein")),
    ("blueten", 157.88, 231.94, 76), ("moos", 161.88, 231.94, 94, dict(r=10)), ("pfuetze", 165.06, 231.94, 37, dict(r=11)),
    ("riss", 168.03, 231.94, 0, dict(laenge=42, winkel=-0.75)), ("riss", 187.03, 231.97, 92, dict(laenge=29, winkel=-1.2)),
    ("pfuetze", 195.0, 231.91, 0, dict(r=9)), ("moos", 147.03, 233.03, 17, dict(r=9)), ("riss", 172.09, 233.09, 44, dict(laenge=50, winkel=-0.35)),
    ("moos", 214.12, 233.06, 42, dict(r=11)), ("moos", 192.0, 233.91, 52, dict(r=11)), ("deckel", 198.03, 233.91, 93, dict(art="klein")),
    ("deckel", 206.97, 233.91, 4, dict(art="rund")), ("pfuetze", 194.94, 234.88, 74, dict(r=12)), ("moos", 128.94, 236.03, 56, dict(r=10)),
    ("moos", 132.94, 236.0, 52, dict(r=11)), ("moos", 136.0, 236.0, 93, dict(r=11)), ("deckel", 174.03, 235.94, 32, dict(art="gitter")),
    ("riss", 176.91, 236.06, 88, dict(laenge=45, winkel=0.3)), ("riss", 180.0, 235.97, 95, dict(laenge=53, winkel=1.4)),
    ("riss", 116.94, 236.94, 42, dict(laenge=28, winkel=0.75)), ("moos", 139.88, 237.03, 87, dict(r=7)),
    ("riss", 189.91, 236.97, 55, dict(laenge=28, winkel=0.85)), ("deckel", 211.12, 237.03, 62, dict(art="klein")),
    ("deckel", 215.88, 237.03, 95, dict(art="eckig")), ("blueten", 109.97, 238.0, 73), ("moos", 120.09, 237.97, 68, dict(r=10)),
    ("moos", 144.03, 238.03, 44, dict(r=7)), ("moos", 153.0, 238.0, 25, dict(r=11)), ("moos", 156.03, 238.12, 69, dict(r=11)),
    ("deckel", 163.94, 237.97, 6, dict(art="gitter")), ("deckel", 167.94, 238.06, 19, dict(art="eckig")), ("deckel", 219.94, 238.06, 22, dict(art="klein")),
    ("pfuetze", 98.94, 238.88, 66, dict(r=7)), ("moos", 102.97, 239.03, 96, dict(r=8)), ("deckel", 106.12, 238.97, 25, dict(art="rund")),
    ("blueten", 130.88, 238.97, 48), ("blueten", 147.06, 238.97, 79), ("pfuetze", 149.91, 238.97, 27, dict(r=13)),
    ("riss", 161.03, 239.12, 20, dict(laenge=35, winkel=-1.1)), ("blueten", 171.06, 238.97, 60), ("moos", 179.91, 239.0, 41, dict(r=12)),
    ("deckel", 91.88, 240.06, 34, dict(art="rund")), ("riss", 95.0, 239.94, 8, dict(laenge=40, winkel=-0.05)),
    ("deckel", 206.91, 239.88, 12, dict(art="klein")), ("blueten", 110.12, 241.12, 58), ("deckel", 113.09, 240.94, 67, dict(art="eckig")),
    ("riss", 115.91, 240.94, 74, dict(laenge=24, winkel=1.15)), ("blueten", 120.09, 241.0, 48), ("deckel", 204.0, 240.91, 52, dict(art="klein")),
    ("deckel", 87.03, 241.97, 81, dict(art="rund")), ("pfuetze", 105.94, 242.03, 10, dict(r=8)), ("riss", 170.06, 242.03, 70, dict(laenge=34, winkel=-1.25)),
    ("blueten", 201.12, 242.0, 56), ("riss", 220.0, 241.94, 27, dict(laenge=32, winkel=1.15)), ("riss", 84.06, 243.0, 52, dict(laenge=39, winkel=-1.2)),
    ("deckel", 89.88, 243.12, 23, dict(art="klein")), ("riss", 123.09, 243.09, 61, dict(laenge=29, winkel=0.0)), ("pfuetze", 133.91, 243.0, 55, dict(r=13)),
    ("moos", 103.0, 244.12, 37, dict(r=13)), ("moos", 128.0, 243.91, 38, dict(r=12)), ("moos", 131.06, 244.09, 74, dict(r=14)),
    ("moos", 174.88, 243.91, 40, dict(r=9)), ("riss", 180.91, 244.06, 44, dict(laenge=48, winkel=-0.45)), ("moos", 195.06, 243.91, 69, dict(r=13)),
    ("riss", 98.97, 245.0, 82, dict(laenge=28, winkel=1.25)), ("riss", 136.94, 245.09, 45, dict(laenge=31, winkel=-0.4)),
    ("riss", 141.09, 244.94, 41, dict(laenge=49, winkel=-1.4)), ("riss", 148.09, 245.06, 48, dict(laenge=52, winkel=-1.15)),
    ("deckel", 156.03, 245.03, 68, dict(art="rund")), ("moos", 158.97, 245.06, 15, dict(r=9)), ("riss", 162.09, 245.03, 78, dict(laenge=36, winkel=0.75)),
    ("riss", 165.88, 245.0, 39, dict(laenge=25, winkel=0.8)), ("moos", 169.03, 245.09, 43, dict(r=13)), ("moos", 172.03, 245.0, 77, dict(r=16)),
    ("riss", 178.09, 244.94, 73, dict(laenge=30, winkel=1.35)), ("moos", 185.88, 245.06, 43, dict(r=10)),
    ("riss", 188.94, 244.91, 76, dict(laenge=26, winkel=1.05)), ("riss", 192.06, 245.0, 17, dict(laenge=49, winkel=1.3)),
    ("moos", 197.91, 245.06, 88, dict(r=8)), ("moos", 220.0, 244.94, 21, dict(r=7)), ("deckel", 145.0, 245.91, 61, dict(art="gitter")),
    ("moos", 151.03, 246.0, 14, dict(r=7)), ("moos", 218.91, 247.97, 23, dict(r=16)), ("deckel", 204.91, 249.12, 20, dict(art="gitter")),
    ("deckel", 208.94, 248.91, 50, dict(art="eckig")), ("riss", 214.09, 248.97, 87, dict(laenge=53, winkel=-0.2)),
    ("deckel", 175.0, 250.0, 46, dict(art="klein")), ("pfuetze", 125.12, 251.03, 84, dict(r=11)), ("deckel", 160.88, 251.06, 95, dict(art="klein")),
    ("deckel", 164.94, 250.91, 20, dict(art="eckig")), ("pfuetze", 184.09, 250.88, 18, dict(r=13)), ("deckel", 187.03, 250.94, 43, dict(art="rund")),
    ("riss", 197.09, 250.88, 25, dict(laenge=38, winkel=-0.25)), ("riss", 200.03, 251.03, 30, dict(laenge=40, winkel=0.95)),
    ("riss", 127.94, 251.88, 16, dict(laenge=29, winkel=-0.4)), ("deckel", 131.0, 252.03, 63, dict(art="klein")),
    ("riss", 134.06, 252.0, 28, dict(laenge=49, winkel=1.2)), ("moos", 150.91, 251.88, 31, dict(r=8)), ("moos", 153.88, 252.03, 10, dict(r=13)),
    ("riss", 158.06, 252.0, 73, dict(laenge=35, winkel=0.0)), ("riss", 170.09, 252.09, 28, dict(laenge=30, winkel=-0.35)),
    ("pfuetze", 180.03, 251.97, 66, dict(r=9)), ("riss", 190.91, 252.03, 64, dict(laenge=49, winkel=0.3)), ("moos", 193.88, 252.0, 15, dict(r=9)),
    ("riss", 220.0, 252.03, 37, dict(laenge=24, winkel=-0.15)), ("moos", 139.0, 252.94, 75, dict(r=12)),
    ("riss", 142.09, 252.88, 16, dict(laenge=45, winkel=-1.2)), ("moos", 146.06, 253.06, 28, dict(r=13)), ("moos", 174.12, 252.97, 9, dict(r=12)),
    ("deckel", 176.94, 252.88, 67, dict(art="rund")), ("deckel", 190.03, 255.09, 26, dict(art="eckig")),
    ("riss", 218.88, 254.88, 85, dict(laenge=37, winkel=-1.0)), ("moos", 212.06, 256.0, 71, dict(r=9)), ("moos", 198.09, 257.94, 95, dict(r=9)),
    ("moos", 219.88, 258.06, 46, dict(r=12)), ("riss", 210.97, 260.12, 38, dict(laenge=37, winkel=0.3)), ("deckel", 198.97, 261.09, 22, dict(art="klein")),
    ("deckel", 190.12, 262.03, 6, dict(art="rund")), ("moos", 212.03, 262.88, 58, dict(r=15)), ("deckel", 220.12, 262.91, 18, dict(art="klein")),
    ("blueten", 198.91, 264.03, 82), ("moos", 219.97, 266.0, 81, dict(r=9)), ("pfuetze", 190.12, 267.88, 55, dict(r=7)),
    ("moos", 193.94, 268.03, 37, dict(r=11)), ("moos", 197.03, 267.88, 63, dict(r=12)), ("moos", 200.09, 267.97, 46, dict(r=15)),
    ("moos", 202.94, 267.97, 53, dict(r=11)), ("moos", 205.97, 267.97, 8, dict(r=8)), ("moos", 211.03, 268.12, 21, dict(r=13)),
    ("moos", 214.94, 267.94, 28, dict(r=12)),
    # ---- von Hand
    ("schrein", 152.81, 243.53, 1),                                                              # Heiligenbild in der Carrer de la Mare de Déu (erfunden)
    ("schale", 189.4, 236.4, 3), ("zeitung", 190.2, 236.6, 1), ("schale", 197.3, 232.5, 5),   # Katzen-Ecken an der Plaça de sa Drassaneta (stadtkatze)
    ("hopse", 150.0, 232.85, 1), ("hopse", 176.0, 237.85, 2), ("hopse", 204.0, 207.85, 3), ("hopse", 140.0, 253.85, 4), ("hopse", 120.0, 238.85, 5),
    ("kreide", 136.1, 231.0, 1), ("kreide", 163.1, 238.0, 2), ("kreide", 171.1, 218.0, 3), ("kreide", 194.1, 245.0, 4), ("kreide", 212.1, 249.0, 5), ("kreide", 204.1, 217.0, 6),
    ("kreide", 109.1, 239.0, 7), ("kreide", 156.1, 245.0, 8), ("ball", 161.1, 217.0, 1), ("ball", 130.1, 238.0, 2),
    ("stange", 161.0, 212.0, 1), ("stange", 166.0, 211.0, 2), ("stange", 158.0, 213.0, 3),    # Wäscheplatz unter der Mauer: Pfosten auf Feldecken
    ("stange", 86.0, 240.0, 4), ("stange", 84.0, 242.0, 5),                                   # Bar am Fels: Pfosten der Lichterketten (auf Fels)
    ("plakate", 185.2, 243.55, 3), ("graffiti", 183.6, 243.5, 2, dict(art="auge")),           # am Club
]

# Gespanntes über den Gassen (nur top, darunter bleibt alles begehbar): (art, x0, y0, x1, y1, seed); art: waesche, kabel, lichter, wimpel
LEINEN = [

    # ---- alt
    ("waesche", 185.16, 207.74, 187.97, 208.81, 16), ("waesche", 175.75, 210.6, 178.03, 213.62, 46), ("waesche", 183.78, 209.97, 186.59, 210.53, 27),
    ("waesche", 174.09, 211.32, 176.22, 212.86, 85), ("waesche", 173.75, 218.38, 175.66, 218.03, 4), ("waesche", 174.31, 218.56, 179.09, 222.38, 84),
    ("waesche", 187.41, 219.81, 183.53, 223.38, 84),
    # ---- mitte
    ("kabel", 143.22, 222.44, 143.38, 226.5, 93), ("waesche", 145.0, 222.77, 146.66, 222.98, 39), ("kabel", 146.25, 222.81, 146.69, 227.0, 92),
    ("waesche", 159.53, 224.5, 154.66, 228.31, 9), ("waesche", 164.25, 224.99, 167.03, 222.88, 15), ("waesche", 181.88, 226.56, 183.41, 226.56, 90),
    ("waesche", 149.0, 230.09, 151.66, 230.09, 44), ("waesche", 143.81, 230.31, 139.81, 233.88, 9), ("waesche", 153.91, 230.69, 156.28, 230.69, 15),
    ("kabel", 164.38, 230.62, 164.12, 234.19, 75), ("kabel", 132.97, 233.75, 133.06, 237.44, 24), ("waesche", 138.94, 234.22, 133.88, 238.28, 24),
    ("kabel", 167.75, 235.56, 167.78, 239.62, 25), ("kabel", 177.66, 234.5, 177.91, 237.94, 93), ("waesche", 146.06, 235.48, 148.34, 235.65, 38),
    ("kabel", 147.09, 235.62, 146.66, 239.69, 21), ("waesche", 150.41, 236.25, 154.25, 239.69, 62), ("waesche", 155.06, 235.94, 157.22, 235.94, 56),
    ("kabel", 159.16, 235.94, 159.75, 240.0, 76), ("waesche", 161.0, 235.85, 162.78, 235.76, 88), ("kabel", 162.06, 235.78, 162.31, 239.84, 18),
    ("kabel", 164.25, 236.12, 164.62, 239.56, 38),
    # ---- mare
    ("wimpel", 135.88, 241.78, 130.88, 246.34, 6), ("kabel", 130.84, 241.41, 130.41, 245.34, 25), ("kabel", 139.0, 241.94, 138.59, 246.38, 61),
    ("wimpel", 154.78, 242.28, 149.66, 246.47, 26), ("waesche", 158.59, 242.25, 153.91, 246.44, 17),
    # ---- enmig
    ("waesche", 123.75, 247.97, 118.5, 252.41, 26), ("waesche", 164.28, 249.1, 165.66, 249.02, 36), ("waesche", 176.0, 249.38, 177.66, 249.38, 87),
    ("waesche", 180.62, 248.55, 183.47, 248.7, 18), ("kabel", 138.69, 250.19, 138.59, 254.12, 64), ("kabel", 141.44, 250.28, 141.0, 254.34, 89),
    ("waesche", 160.03, 248.62, 162.22, 249.1, 62), ("waesche", 186.03, 248.88, 179.47, 254.56, 4), ("waesche", 145.84, 250.78, 150.31, 254.22, 26),
    # ---- spitze
    ("waesche", 120.03, 234.85, 121.66, 234.0, 79), ("waesche", 98.12, 236.61, 100.91, 236.24, 7), ("kabel", 114.0, 238.81, 113.91, 242.88, 59),
    ("waesche", 116.78, 239.06, 121.56, 243.12, 39), ("waesche", 92.16, 242.99, 93.84, 245.34, 43), ("kabel", 94.09, 245.44, 94.28, 249.5, 3),
    ("waesche", 109.88, 246.58, 111.59, 246.65, 6), ("waesche", 112.97, 246.22, 114.59, 246.33, 50), ("waesche", 116.72, 247.11, 119.47, 246.71, 58),
    # ---- carrio
    ("waesche", 192.97, 192.83, 195.03, 193.34, 38), ("waesche", 195.78, 192.49, 198.16, 191.93, 43), ("waesche", 207.22, 197.62, 209.66, 197.78, 42),
    ("waesche", 210.53, 199.03, 206.22, 202.72, 79),
    # ---- drass
    ("waesche", 201.0, 207.28, 203.53, 204.82, 25), ("waesche", 198.69, 207.53, 200.41, 207.82, 62), ("waesche", 191.38, 221.33, 193.72, 220.91, 74),
    ("kabel", 195.09, 222.62, 194.75, 228.69, 86), ("waesche", 205.62, 230.6, 208.09, 232.08, 1), ("waesche", 210.28, 234.62, 205.22, 238.94, 58),
    ("kabel", 198.19, 239.75, 197.88, 245.44, 12), ("waesche", 192.38, 239.1, 194.97, 240.66, 61), ("waesche", 194.44, 249.0, 189.19, 253.44, 37),
    ("waesche", 197.06, 248.25, 201.91, 252.81, 30), ("waesche", 198.94, 246.52, 200.78, 247.72, 20), ("kabel", 199.5, 247.94, 199.16, 252.75, 69),
    ("kabel", 201.47, 247.5, 201.88, 252.44, 7),
    # ---- sw
    ("waesche", 213.81, 266.18, 215.91, 266.08, 53), ("kabel", 207.09, 266.22, 206.53, 271.78, 19), ("waesche", 208.53, 266.02, 210.41, 265.92, 20),
    ("waesche", 209.34, 266.06, 203.03, 272.12, 9),
    # ---- quer über die Gassen, die bergauf laufen, von Hauswand zu Hauswand
    ("wimpel", 196.85, 184.6, 199.15, 184.4, 25), ("waesche", 198.85, 189.6, 202.15, 189.4, 22), ("kabel", 199.85, 191.3, 204.15, 191.4, 17),
    ("wimpel", 209.85, 191.5, 214.15, 191.5, 55), ("waesche", 192.85, 197.2, 195.15, 197.4, 13), ("kabel", 201.85, 197.6, 206.15, 197.3, 36),
    ("waesche", 193.85, 201.5, 198.15, 201.5, 36), ("kabel", 211.85, 204.4, 216.15, 204.5, 85), ("waesche", 211.85, 207.2, 216.15, 207.4, 16),
    ("waesche", 213.85, 213.5, 217.15, 213.4, 74), ("wimpel", 189.85, 214.3, 193.15, 214.5, 78), ("kabel", 199.85, 215.2, 204.15, 215.5, 24),
    ("waesche", 188.85, 217.5, 192.15, 217.3, 82), ("waesche", 200.85, 218.5, 204.15, 218.6, 27), ("waesche", 213.85, 218.4, 217.15, 218.5, 4),
    ("waesche", 174.85, 223.5, 177.15, 223.5, 40), ("waesche", 197.85, 225.2, 202.15, 225.4, 84), ("waesche", 125.85, 226.6, 130.15, 226.6, 69),
    ("kabel", 135.85, 227.2, 138.15, 227.2, 75), ("kabel", 214.85, 228.2, 218.15, 228.2, 7), ("kabel", 143.85, 230.2, 146.15, 230.3, 54),
    ("waesche", 204.85, 232.5, 207.15, 232.6, 58), ("wimpel", 117.85, 238.4, 122.15, 238.2, 42), ("waesche", 178.85, 238.4, 182.15, 238.5, 37),
    ("kabel", 178.85, 242.3, 181.15, 242.6, 58), ("waesche", 193.85, 242.2, 196.15, 242.2, 4), ("waesche", 159.85, 250.5, 162.15, 250.3, 45),
    ("waesche", 217.85, 253.2, 222.15, 253.3, 77), ("wimpel", 196.85, 257.4, 200.15, 257.5, 0), ("waesche", 217.85, 258.2, 222.15, 258.4, 69),
    ("waesche", 196.85, 260.2, 200.15, 260.4, 93), ("wimpel", 218.85, 261.2, 222.15, 261.4, 39),
    # ---- von Hand: Wäscheplatz unter der Mauer
    ("waesche", 158.0, 211.9, 161.0, 210.9, 1), ("waesche", 161.0, 210.9, 166.0, 209.9, 2),
]
# Lichterketten: gespannt wie LEINEN und nachts hell (LICHT bekommt je Kette einen Eintrag): (x0, y0, x1, y1, farbe)
KETTEN = [
    (191.6, 233.2, 197.0, 230.3, "warm"), (197.0, 230.3, 194.6, 237.0, "warm"), (191.6, 233.2, 190.3, 237.6, "warm"),                  # Plaça de sa Drassaneta
    (86.0, 238.9, 89.0, 243.1, "gelb"), (84.0, 240.9, 87.0, 243.1, "gelb"), (86.0, 238.9, 84.0, 240.9, "gelb"),                         # Bar am Fels
    (142.0, 243.0, 145.0, 246.2, "warm"), (150.5, 243.4, 153.5, 246.3, "orange"), (158.0, 243.0, 155.0, 246.2, "warm"),                 # Carrer de la Mare de Déu
    (176.0, 242.8, 180.0, 246.0, "pink"), (183.0, 243.0, 186.0, 246.1, "lila"), (190.0, 243.2, 192.5, 246.0, "pink"),
    (125.0, 243.6, 129.5, 245.2, "orange"), (157.0, 226.4, 161.5, 228.2, "tuerkis"),                                                  # bar-03, bar-05
]
CLUB = (187.5, 243.625)             # Mitte der Schwelle des Keller-Clubs (Tür stadt-club 187 / 243), Bodenlinie der Fassade
FELSBAR = (87.0, 243.6)             # Tresen der Bar am Fels (bar-11): linkes Ende der Vorderkante, auf dem Dachrand des Hauses darunter
BOLZ = (152, 214, 164, 218)         # Bolzplatz unter der Mauer (erfunden), siehe STIL flaechen

BOOTE = {}
LICHT = (
    [(152.0, 216.2), (164.0, 212.2), (182.0, 201.2)]                                                                          # die drei Mastlaternen aus DINGE
    + [(a, b, "kette", dict(nach=(c, d), farbe=f)) for a, b, c, d, f in KETTEN]
    + [(CLUB[0], CLUB[1] - 1.9, "schrift", dict(farbe="pink", b=40, h=10, r=3.0, ab="21:00", bis="05:00")),                   # Leuchtkasten des Clubs
       (CLUB[0], CLUB[1] - 0.5, "laterne", dict(farbe="lila", r=1.6, ab="21:00", bis="05:00")),                               # Schimmer aus dem Keller
       (FELSBAR[0] + 1.0, FELSBAR[1] - 0.5, "laterne", dict(farbe="gelb", r=2.0, ab="20:00", bis="03:00")),                   # Tresen der Bar am Fels
       (152.81, 243.53 - 0.6, "kerze", dict(r=1.0))]                                                                             # Kerze am Heiligenbild
)
WEG = []


def _bolzplatz(base, fenster):
    """Kreidelinien des Bolzplatzes (flach): Rand, Mittellinie, Mittelkreis, zwei Tore aus Jacken, ein Ball"""
    from PIL import Image, ImageDraw
    x0, y0 = fenster.px(BOLZ[0], BOLZ[1]); x1, y1 = fenster.px(BOLZ[2], BOLZ[3]); w, h = x1 - x0, y1 - y0
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = (244, 240, 224, 170)
    d.rectangle([6, 6, w - 7, h - 7], outline=c); d.line([(w // 2, 6), (w // 2, h - 7)], fill=c); d.ellipse([w // 2 - 22, h // 2 - 22, w // 2 + 22, h // 2 + 22], outline=c)
    d.rectangle([6, h // 2 - 26, 30, h // 2 + 26], outline=c); d.rectangle([w - 31, h // 2 - 26, w - 7, h // 2 + 26], outline=c)
    a = Image.new("RGBA", base.size, (0, 0, 0, 0)); a.paste(im, (x0, y0)); base.alpha_composite(a)
    for gx in (x0 + 6, x1 - 7):
        for gy, s in ((y0 + h // 2 - 18, 3), (y0 + h // 2 + 18, 6)): PD.setze(base, base, gx, gy, "tor", s, breite=0)


def ZEICHNE(base, top, fenster):
    if fenster.drin((BOLZ[0] + BOLZ[2]) / 2, (BOLZ[1] + BOLZ[3]) / 2, 8): _bolzplatz(base, fenster)
    for e in sorted(KLEIN, key=lambda e: e[2]):                                # von hinten nach vorn
        if fenster.drin(e[1], e[2], 3): PD.setze(base, top, *fenster.px(e[1], e[2]), e[0], e[3], **(e[4] if len(e) > 4 else {}))
    if fenster.drin(*CLUB, 4): PD.club(base, top, *fenster.px(*CLUB), 60)
    if fenster.drin(*FELSBAR, 5): PD.felsbar(base, top, *fenster.px(*FELSBAR), 64)
    for art, ax, ay, bx, by, seed in LEINEN:
        if fenster.drin(ax, ay, 6): KH.leine(base, top, *fenster.px(ax, ay), *fenster.px(bx, by), art, seed)
    for i, (ax, ay, bx, by, _) in enumerate(KETTEN):
        if fenster.drin(ax, ay, 6): KH.leine(base, top, *fenster.px(ax, ay), *fenster.px(bx, by), "lichter", i)
