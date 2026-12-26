"""Viertel „penya“ der Stadtkarte: Sa Penya: die Gassen unter dem Baluard de Santa Llúcia bis zur Felsspitze.
Felder x 45–220 / y 177–268. Karte der Viertel: python tools/stadt/viertel.py datei.png · Anleitung mit allen Bausteinen: tools/stadt/NOTES.md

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
    328797114: _h(2, "weiss", "flach", 0.74),       # 125/230  110 m²  172×256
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
    flaechen=[(152, 214, 164, 218, "erde", "gasse")],                        # Bolzplatz unter der Mauer (erfunden): gestampfte Erde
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
    ("gruen:topf", 114.72, 247.78, {'pflanze': 'zitrone', 'groesse': 'xl', 'topf': 'blau', 'seed': 67}),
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
    # ---- flach in den Gassen (auf Feldecken mitten im Pflaster, begehbar): Risse, Moos, Deckel, Pfützen
    ("boden:fleck_nass", 195.88, 177.97, dict(r=9, seed=11, z=-1)), ("boden:laub", 190.94, 180.03, dict(r=12, art="bluete", seed=61, z=-1)),
    ("boden:riss", 201.03, 179.91, dict(laenge=29, winkel=-1.4, seed=14, z=-1)), ("boden:fleck_rost", 205.03, 179.94, dict(r=13, seed=18, z=-1)),
    ("boden:gitter_h", 208.88, 180.97, dict(seed=2, z=-1)), ("boden:moos", 197.06, 181.97, dict(r=12, seed=72, z=-1)),
    ("boden:fleck_hell", 189.94, 185.03, dict(r=12, seed=46, z=-1)), ("boden:fleck_nass", 198.03, 186.12, dict(r=13, seed=15, z=-1)),
    ("boden:moos", 211.03, 185.97, dict(r=15, seed=48, z=-1)), ("boden:fleck_nass", 189.0, 189.09, dict(r=13, seed=41, z=-1)),
    ("boden:fleck_hell", 201.06, 189.94, dict(r=7, seed=32, z=-1)), ("boden:riss", 211.03, 191.97, dict(laenge=33, winkel=-1.1, seed=39, z=-1)),
    ("boden:riss", 189.12, 193.94, dict(laenge=32, winkel=-0.35, seed=20, z=-1)),
    ("boden:riss", 198.12, 194.0, dict(laenge=46, winkel=-0.25, seed=77, z=-1)), ("boden:fleck_nass", 202.0, 193.94, dict(r=8, seed=74, z=-1)),
    ("boden:riss", 194.03, 196.91, dict(laenge=26, winkel=-1.25, seed=78, z=-1)), ("boden:riss", 188.0, 198.91, dict(laenge=49, winkel=0.9, seed=11, z=-1)),
    ("boden:kanaldeckel_rund", 205.09, 199.03, dict(seed=92, z=-1)), ("boden:riss", 218.91, 199.12, dict(laenge=37, winkel=0.9, seed=41, z=-1)),
    ("boden:riss", 213.91, 200.88, dict(laenge=48, winkel=1.05, seed=84, z=-1)), ("boden:riss", 183.09, 202.06, dict(laenge=35, winkel=-0.6, seed=35, z=-1)),
    ("boden:fleck_nass", 186.91, 203.12, dict(r=9, seed=54, z=-1)), ("boden:moos", 195.91, 203.0, dict(r=9, seed=18, z=-1)),
    ("boden:moos", 178.12, 203.88, dict(r=9, seed=18, z=-1)), ("boden:gitter_h", 192.0, 204.88, dict(seed=6, z=-1)),
    ("boden:gitter_h", 206.09, 204.88, dict(seed=21, z=-1)), ("boden:fleck_rost", 174.06, 206.09, dict(r=11, seed=67, z=-1)),
    ("boden:fleck_rost", 214.12, 205.91, dict(r=10, seed=19, z=-1)), ("boden:riss", 197.12, 206.91, dict(laenge=32, winkel=0.05, seed=43, z=-1)),
    ("boden:moos", 169.88, 209.06, dict(r=15, seed=19, z=-1)), ("boden:fleck_nass", 192.06, 208.88, dict(r=7, seed=3, z=-1)),
    ("boden:riss", 197.91, 210.94, dict(laenge=25, winkel=0.4, seed=59, z=-1)), ("boden:fleck_nass", 202.12, 210.91, dict(r=10, seed=91, z=-1)),
    ("boden:fleck_nass", 213.97, 210.91, dict(r=7, seed=27, z=-1)), ("boden:laub", 159.0, 212.03, dict(r=12, art="bluete", seed=78, z=-1)),
    ("boden:moos", 163.12, 213.12, dict(r=12, seed=87, z=-1)), ("boden:moos", 194.03, 213.06, dict(r=10, seed=89, z=-1)),
    ("boden:riss", 154.91, 214.88, dict(laenge=51, winkel=-0.7, seed=26, z=-1)), ("boden:fleck_hell", 186.94, 215.06, dict(r=9, seed=54, z=-1)),
    ("boden:kanaldeckel_eckig", 177.09, 215.88, dict(seed=87, z=-1)), ("boden:moos", 183.0, 215.97, dict(r=13, seed=41, z=-1)),
    ("boden:riss", 202.91, 215.94, dict(laenge=48, winkel=-0.65, seed=77, z=-1)), ("boden:riss", 216.06, 215.94, dict(laenge=33, winkel=1.1, seed=26, z=-1)),
    ("boden:moos", 162.91, 217.0, dict(r=9, seed=66, z=-1)), ("boden:moos", 173.0, 216.94, dict(r=14, seed=46, z=-1)),
    ("boden:riss", 191.06, 217.06, dict(laenge=36, winkel=0.75, seed=86, z=-1)), ("boden:fleck_nass", 145.12, 217.97, dict(r=13, seed=81, z=-1)),
    ("boden:gitter_h", 150.09, 217.97, dict(seed=60, z=-1)), ("boden:riss", 158.97, 218.03, dict(laenge=42, winkel=0.95, seed=91, z=-1)),
    ("boden:fleck_hell", 167.94, 217.91, dict(r=13, seed=74, z=-1)), ("boden:fleck_nass", 153.97, 219.12, dict(r=9, seed=12, z=-1)),
    ("boden:fleck_nass", 131.91, 220.0, dict(r=12, seed=18, z=-1)), ("boden:moos", 139.94, 219.94, dict(r=15, seed=30, z=-1)),
    ("boden:riss", 214.88, 219.88, dict(laenge=38, winkel=-0.25, seed=48, z=-1)), ("boden:fleck_nass", 176.06, 220.91, dict(r=10, seed=53, z=-1)),
    ("boden:fleck_hell", 182.94, 221.09, dict(r=7, seed=51, z=-1)), ("boden:riss", 189.88, 221.0, dict(laenge=50, winkel=-0.35, seed=83, z=-1)),
    ("boden:laub", 201.88, 220.97, dict(r=12, art="bluete", seed=37, z=-1)), ("boden:riss", 127.94, 221.97, dict(laenge=42, winkel=-1.35, seed=43, z=-1)),
    ("boden:fleck_nass", 136.0, 221.97, dict(r=9, seed=35, z=-1)), ("boden:fleck_hell", 170.0, 221.97, dict(r=12, seed=25, z=-1)),
    ("boden:riss", 124.06, 224.88, dict(laenge=47, winkel=-1.5, seed=39, z=-1)), ("boden:laub", 140.97, 225.03, dict(r=12, art="bluete", seed=66, z=-1)),
    ("boden:moos", 199.06, 225.0, dict(r=15, seed=77, z=-1)), ("boden:fleck_hell", 128.94, 226.06, dict(r=7, seed=48, z=-1)),
    ("boden:riss", 136.94, 226.09, dict(laenge=31, winkel=-0.5, seed=87, z=-1)), ("boden:riss", 147.0, 226.12, dict(laenge=31, winkel=0.7, seed=69, z=-1)),
    ("boden:fleck_rost", 154.06, 226.09, dict(r=8, seed=40, z=-1)), ("boden:gitter_h", 157.91, 226.12, dict(seed=69, z=-1)),
    ("boden:riss", 194.09, 226.06, dict(laenge=43, winkel=-1.4, seed=73, z=-1)), ("boden:kanaldeckel_klein", 216.97, 225.97, dict(seed=89, z=-1)),
    ("boden:moos", 190.03, 227.09, dict(r=15, seed=59, z=-1)), ("boden:laub", 162.97, 228.03, dict(r=12, art="bluete", seed=37, z=-1)),
    ("boden:fleck_nass", 167.91, 228.06, dict(r=11, seed=49, z=-1)), ("boden:riss", 185.97, 228.12, dict(laenge=48, winkel=1.15, seed=38, z=-1)),
    ("boden:fleck_nass", 172.12, 229.09, dict(r=12, seed=58, z=-1)), ("boden:gitter_h", 175.94, 229.06, dict(seed=19, z=-1)),
    ("boden:laub", 179.88, 228.94, dict(r=12, art="bluete", seed=90, z=-1)), ("boden:fleck_nass", 197.88, 228.94, dict(r=11, seed=93, z=-1)),
    ("boden:fleck_nass", 135.94, 230.0, dict(r=8, seed=83, z=-1)), ("boden:moos", 140.03, 230.12, dict(r=9, seed=81, z=-1)),
    ("boden:fleck_rost", 128.09, 232.12, dict(r=7, seed=85, z=-1)), ("boden:moos", 144.0, 232.0, dict(r=15, seed=60, z=-1)),
    ("boden:fleck_rost", 149.03, 231.97, dict(r=12, seed=35, z=-1)), ("boden:kanaldeckel_klein", 154.12, 231.88, dict(seed=33, z=-1)),
    ("boden:laub", 157.88, 231.94, dict(r=12, art="bluete", seed=76, z=-1)), ("boden:fleck_hell", 161.88, 231.94, dict(r=10, seed=94, z=-1)),
    ("boden:riss", 167.12, 232.12, dict(laenge=31, winkel=-0.4, seed=31, z=-1)), ("boden:riss", 187.03, 231.97, dict(laenge=29, winkel=-1.2, seed=92, z=-1)),
    ("boden:riss", 172.09, 233.09, dict(laenge=50, winkel=-0.35, seed=44, z=-1)),
    ("boden:riss", 196.88, 232.91, dict(laenge=46, winkel=0.45, seed=56, z=-1)), ("boden:moos", 214.12, 233.06, dict(r=11, seed=42, z=-1)),
    ("boden:moos", 192.0, 233.91, dict(r=11, seed=52, z=-1)), ("boden:kanaldeckel_rund", 206.97, 233.91, dict(seed=4, z=-1)),
    ("boden:fleck_hell", 128.94, 236.03, dict(r=10, seed=56, z=-1)), ("boden:moos", 132.94, 236.0, dict(r=11, seed=52, z=-1)),
    ("boden:riss", 176.91, 236.06, dict(laenge=45, winkel=0.3, seed=88, z=-1)), ("boden:riss", 188.0, 235.94, dict(laenge=25, winkel=0.1, seed=3, z=-1)),
    ("boden:riss", 116.94, 236.94, dict(laenge=28, winkel=0.75, seed=42, z=-1)), ("boden:laub", 121.06, 237.03, dict(r=12, art="bluete", seed=6, z=-1)),
    ("boden:fleck_rost", 139.88, 237.03, dict(r=7, seed=87, z=-1)), ("boden:kanaldeckel_klein", 211.12, 237.03, dict(seed=62, z=-1)),
    ("boden:kanaldeckel_eckig", 215.88, 237.03, dict(seed=95, z=-1)), ("boden:laub", 109.97, 238.0, dict(r=12, art="bluete", seed=73, z=-1)),
    ("boden:fleck_rost", 144.03, 238.03, dict(r=7, seed=44, z=-1)), ("boden:moos", 156.03, 238.12, dict(r=11, seed=69, z=-1)),
    ("boden:kanaldeckel_eckig", 167.94, 238.06, dict(seed=19, z=-1)), ("boden:kanaldeckel_klein", 219.94, 238.06, dict(seed=22, z=-1)),
    ("boden:fleck_nass", 98.94, 238.88, dict(r=7, seed=66, z=-1)), ("boden:fleck_hell", 102.97, 239.03, dict(r=8, seed=96, z=-1)),
    ("boden:fleck_nass", 149.91, 238.97, dict(r=13, seed=27, z=-1)), ("boden:riss", 161.03, 239.12, dict(laenge=35, winkel=-1.1, seed=20, z=-1)),
    ("boden:riss", 181.0, 238.94, dict(laenge=39, winkel=-0.3, seed=49, z=-1)), ("boden:kanaldeckel_rund", 91.88, 240.06, dict(seed=34, z=-1)),
    ("boden:kanaldeckel_klein", 206.91, 239.88, dict(seed=12, z=-1)), ("boden:moos", 88.0, 240.88, dict(r=14, seed=90, z=-1)),
    ("boden:riss", 115.91, 240.94, dict(laenge=24, winkel=1.15, seed=74, z=-1)), ("boden:laub", 120.09, 241.0, dict(r=12, art="bluete", seed=48, z=-1)),
    ("boden:riss", 108.09, 241.94, dict(laenge=40, winkel=-0.55, seed=7, z=-1)),
    ("boden:riss", 170.06, 242.03, dict(laenge=34, winkel=-1.25, seed=70, z=-1)), ("boden:kanaldeckel_eckig", 201.97, 242.03, dict(seed=39, z=-1)),
    ("boden:riss", 220.0, 241.94, dict(laenge=32, winkel=1.15, seed=27, z=-1)), ("boden:riss", 84.06, 243.0, dict(laenge=39, winkel=-1.2, seed=52, z=-1)),
    ("boden:kanaldeckel_eckig", 123.97, 242.97, dict(seed=8, z=-1)), ("boden:fleck_nass", 133.91, 243.0, dict(r=13, seed=55, z=-1)),
    ("boden:moos", 103.0, 244.12, dict(r=13, seed=37, z=-1)), ("boden:fleck_hell", 128.0, 243.91, dict(r=12, seed=38, z=-1)),
    ("boden:fleck_hell", 174.88, 243.91, dict(r=9, seed=40, z=-1)), ("boden:riss", 180.91, 244.06, dict(laenge=48, winkel=-0.45, seed=44, z=-1)),
    ("boden:moos", 195.06, 243.91, dict(r=13, seed=69, z=-1)), ("boden:riss", 98.97, 245.0, dict(laenge=28, winkel=1.25, seed=82, z=-1)),
    ("boden:riss", 141.09, 244.94, dict(laenge=49, winkel=-1.4, seed=41, z=-1)), ("boden:riss", 155.03, 244.88, dict(laenge=25, winkel=-1.5, seed=34, z=-1)),
    ("boden:fleck_hell", 158.97, 245.06, dict(r=9, seed=15, z=-1)), ("boden:riss", 165.88, 245.0, dict(laenge=25, winkel=0.8, seed=39, z=-1)),
    ("boden:fleck_hell", 185.88, 245.06, dict(r=10, seed=43, z=-1)), ("boden:moos", 191.03, 244.88, dict(r=16, seed=94, z=-1)),
    ("boden:gitter_h", 145.0, 245.91, dict(seed=61, z=-1)), ("boden:fleck_hell", 151.03, 246.0, dict(r=7, seed=14, z=-1)),
    ("boden:moos", 218.91, 247.97, dict(r=16, seed=23, z=-1)), ("boden:gitter_h", 204.91, 249.12, dict(seed=20, z=-1)),
    ("boden:kanaldeckel_eckig", 208.94, 248.91, dict(seed=50, z=-1)), ("boden:riss", 214.09, 248.97, dict(laenge=53, winkel=-0.2, seed=87, z=-1)),
    ("boden:kanaldeckel_klein", 175.0, 250.0, dict(seed=46, z=-1)), ("boden:riss", 123.88, 250.91, dict(laenge=53, winkel=-1.2, seed=67, z=-1)),
    ("boden:kanaldeckel_eckig", 164.94, 250.91, dict(seed=20, z=-1)), ("boden:kanaldeckel_rund", 187.03, 250.94, dict(seed=43, z=-1)),
    ("boden:riss", 200.03, 251.03, dict(laenge=40, winkel=0.95, seed=30, z=-1)), ("boden:riss", 127.94, 251.88, dict(laenge=29, winkel=-0.4, seed=16, z=-1)),
    ("boden:riss", 134.06, 252.0, dict(laenge=49, winkel=1.2, seed=28, z=-1)), ("boden:fleck_hell", 150.91, 251.88, dict(r=8, seed=31, z=-1)),
    ("boden:riss", 158.06, 252.0, dict(laenge=35, winkel=0.0, seed=73, z=-1)), ("boden:riss", 170.09, 252.09, dict(laenge=30, winkel=-0.35, seed=28, z=-1)),
    ("boden:fleck_nass", 180.03, 251.97, dict(r=9, seed=66, z=-1)), ("boden:fleck_hell", 193.88, 252.0, dict(r=9, seed=15, z=-1)),
    ("boden:riss", 220.0, 252.03, dict(laenge=24, winkel=-0.15, seed=37, z=-1)), ("boden:moos", 139.0, 252.94, dict(r=12, seed=75, z=-1)),
    ("boden:fleck_rost", 146.06, 253.06, dict(r=13, seed=28, z=-1)), ("boden:kanaldeckel_eckig", 190.03, 255.09, dict(seed=26, z=-1)),
    ("boden:fleck_hell", 212.06, 256.0, dict(r=9, seed=71, z=-1)), ("boden:fleck_hell", 219.88, 258.06, dict(r=12, seed=46, z=-1)),
    ("boden:riss", 210.97, 260.12, dict(laenge=37, winkel=0.3, seed=38, z=-1)), ("boden:kanaldeckel_klein", 198.97, 261.09, dict(seed=22, z=-1)),
    ("boden:kanaldeckel_rund", 190.12, 262.03, dict(seed=6, z=-1)), ("boden:kanaldeckel_klein", 220.12, 262.91, dict(seed=18, z=-1)),
    ("boden:laub", 211.97, 263.91, dict(r=12, art="bluete", seed=81, z=-1)), ("boden:fleck_nass", 220.03, 267.12, dict(r=12, seed=19, z=-1)),
    ("boden:fleck_nass", 190.12, 267.88, dict(r=7, seed=55, z=-1)), ("boden:moos", 193.94, 268.03, dict(r=11, seed=37, z=-1)),
    ("boden:moos", 200.09, 267.97, dict(r=15, seed=46, z=-1)), ("boden:fleck_rost", 205.97, 267.97, dict(r=8, seed=8, z=-1)),
    ("boden:moos", 211.03, 268.12, dict(r=13, seed=21, z=-1)), ("boden:moos", 214.94, 267.94, dict(r=12, seed=28, z=-1)),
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
    # ---- Plaça de sa Drassaneta: Windrose im Pflaster
    ("boden:rosette_klein", 193.0, 234.5, dict(seed=1, z=-1)),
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
    ("kabel", 188.03, 206.62, 188.31, 212.06, 84), ("kabel", 175.16, 213.06, 175.78, 217.38, 36), ("waesche", 174.31, 218.56, 179.09, 222.38, 84),
    ("waesche", 187.41, 219.81, 183.53, 223.38, 84),
    # ---- mitte
    ("kabel", 143.22, 222.44, 143.38, 226.5, 93), ("kabel", 146.25, 222.81, 146.69, 227.0, 92), ("kabel", 149.31, 222.84, 149.44, 227.28, 80),
    ("waesche", 159.53, 224.5, 154.66, 228.31, 9), ("kabel", 163.28, 224.31, 162.72, 229.0, 16), ("kabel", 177.81, 227.0, 178.41, 230.56, 70),
    ("waesche", 143.81, 230.31, 139.81, 233.88, 9), ("kabel", 155.75, 230.62, 156.38, 234.19, 11), ("kabel", 159.0, 230.12, 158.69, 234.19, 1),
    ("kabel", 160.97, 230.12, 160.97, 234.19, 19), ("waesche", 164.38, 230.62, 160.12, 234.19, 75), ("kabel", 167.34, 230.62, 167.03, 234.19, 27),
    ("kabel", 132.97, 233.75, 133.06, 237.44, 24), ("kabel", 136.72, 233.94, 136.91, 238.0, 44), ("waesche", 138.94, 234.22, 133.88, 238.28, 24),
    ("kabel", 144.16, 235.69, 143.62, 239.25, 32), ("kabel", 167.75, 235.56, 167.78, 239.62, 25), ("waesche", 177.66, 234.5, 181.94, 237.94, 93),
    ("waesche", 147.09, 235.62, 151.81, 239.69, 21), ("waesche", 150.41, 236.25, 154.25, 239.69, 62), ("waesche", 159.16, 235.94, 154.16, 240.0, 76),
    ("waesche", 162.06, 235.78, 166.41, 239.84, 18), ("waesche", 164.25, 236.12, 168.78, 239.56, 38),
    # ---- mare
    ("wimpel", 123.72, 240.66, 118.59, 244.97, 53), ("kabel", 135.88, 241.78, 136.28, 246.34, 6),
    # ---- enmig
    ("waesche", 123.75, 247.97, 118.5, 252.41, 26), ("kabel", 127.31, 248.62, 126.84, 252.69, 91), ("kabel", 164.88, 249.16, 165.44, 253.84, 41),
    ("waesche", 138.69, 250.19, 143.59, 254.12, 64), ("kabel", 141.44, 250.28, 141.0, 254.34, 89), ("waesche", 186.03, 248.88, 179.47, 254.56, 4),
    ("waesche", 145.84, 250.78, 150.31, 254.22, 26),
    # ---- spitze
    ("kabel", 114.0, 238.81, 113.91, 242.88, 59), ("waesche", 116.78, 239.06, 121.56, 243.12, 39), ("waesche", 94.09, 245.44, 89.28, 249.5, 3),
    # ---- carrio
    ("waesche", 210.53, 199.03, 206.22, 202.72, 79),
    # ---- drass
    ("waesche", 195.09, 222.62, 201.5, 228.69, 86), ("kabel", 200.53, 229.5, 200.94, 234.19, 5), ("waesche", 210.28, 234.62, 205.22, 238.94, 58),
    ("kabel", 198.19, 239.75, 197.88, 245.44, 12), ("kabel", 203.66, 238.19, 203.34, 242.38, 77), ("waesche", 194.44, 249.0, 189.19, 253.44, 37),
    ("waesche", 197.06, 248.25, 201.91, 252.81, 30), ("kabel", 199.5, 247.94, 199.16, 252.75, 69), ("kabel", 201.47, 247.5, 201.88, 252.44, 7),
    # ---- sw
    ("waesche", 207.09, 266.22, 213.06, 271.78, 19), ("waesche", 209.34, 266.06, 203.03, 272.12, 9),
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
