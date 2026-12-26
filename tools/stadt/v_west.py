"""Viertel „west“ der Stadtkarte: Passeig de Vara de Rey, Plaça del Parc, Straßenblöcke, Westkai mit Bushaltestelle, Taxistand.
Felder x 315–434 / y 145–389. Karte der Viertel: python tools/stadt/viertel.py datei.png · Anleitung mit allen Bausteinen: tools/stadt/NOTES.md

Diese Datei gehört dem Viertel-Agenten. Das Gerüst (render.py) hat das Viertel schon nach Regeln bebaut; hier steht, was davon abweicht und was
dazukommt. Alles ist freiwillig: Was fehlt, gilt als leer. KOORDINATEN SIND FELDER DER KARTE (Kommazahlen erlaubt, x.5 = Feldmitte, 32 Pixel je
Feld); Längen und Größen der Bausteine bleiben Pixel. Nur im eigenen Viertel zeichnen (DINGE außerhalb entfallen mit einer Meldung).

Ansehen:   python tools/stadt/bake.py viertel west datei.png [zoom]        das ganze Viertel (Vorgabe zoom 0.5, außerhalb abgedunkelt)
           python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan]     Ausschnitt in Feldern; „plan“ blendet Gitter, Orte, Plätze, Hausnummern ein
Nachsehen: python tools/stadt/bake.py haeuser west      Häuser: Kennung, Felder, Fläche, was die Regeln gewählt haben
           python tools/stadt/bake.py plaetze west      Parzellen, Liegeplätze und alle Stellen des Plans im Viertel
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
    je Liegeplatz „<ort>:<nummer>“ (Liste: bake.py plaetze west); laenge in Metern, dx/dy in Pixeln, alles Weitere geht an k_hafen.boot.
def ZEICHNE(base, top, fenster):   freies Zeichnen, zuletzt. fenster: tools/stadt/render.py, Klasse Fenster.
    x, y = fenster.px(241.5, 172.0)                    Feld -> Bildpixel; fenster.P([(x, y), …]) für Listen; fenster.pm(x, y) aus Metern
    if not fenster.drin(241.5, 172.0): return          liegt die Stelle im Ausschnitt (oder bis 5 Felder daneben)? Sonst nichts tun: spart Zeit
    fenster.ding(base, top, "mauern:kanone", 162.5, 195.5, richtung=90)      ein Baustein wie in DINGE
    KH.haus(base, top, fenster.P([(230, 100), (236, 100), (236, 106), (230, 106)]), 3, "stein", seed=1)     jeder Baustein direkt (Pixel!)
    fenster.maske("west"), fenster.begehbar, fenster.klasse, fenster.hoehe, fenster.rechteck(x0, y0, x1, y1)     Masken je Pixel (numpy)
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
    bewuchs-gruen, bewuchs-fels. Was eine Regel wo setzt: bake.py plaetze west (Abschnitt „Regeln“).

Feste Regel: Wo ein Feld begehbar ist, steht nichts Festes mitten darauf. Festes gehört an die Hauswand, auf nicht begehbare Felder (Hof, Grün,
Hang), auf Feldecken (ganzzahlige Koordinaten: Masten, Stämme, Poller) oder an eine Stelle des Plans (Bank am Sitzplatz, Tisch am Sitzplatz)."""
import math
import numpy as np
import scene as S, k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM      # noqa: F401  (für ZEICHNE)
import pal_haeuser as C, viertel as V, frame as F, render as R
import v_west_teile as T

# ================================================================ Feldraster: was ist wo fest
KL, GEH, VF = R.daten()["kl"], R.daten()["geh"], V.feld()


def _h(*a):
    v = 2166136261
    for q in a:
        for c in str(q).encode(): v = ((v ^ c) * 16777619) & 0xFFFFFFFF
    return v


def _hof(x, y):
    """festes Hof-Feld des Viertels (Pflanzstreifen, Innenhof, Vorgarten)"""
    return 0 <= y < F.HT and 0 <= x < F.WT and KL[y, x] == S.HOF and not GEH[y, x] and VF[y, x] == V.WEST


def _streifen(lo, hi, y0=155, y1=248):
    """Pflanzstreifen der Vara de Rey: laufen schräg (x + y = fest). -> [(y, [x, …])] je Zeile"""
    out = []
    for y in range(y0, y1):
        xs = [x for x in range(lo - y, hi - y + 1) if 335 <= x <= 424 and _hof(x, y)]
        if xs: out.append((y, xs))
    return out


S1, S2, S3 = _streifen(565, 574), _streifen(576, 586), _streifen(587, 597)      # Baumreihe Altstadtseite · Baumreihe Mitte · Terrassenstreifen vor den Häusern


def _kai():
    """Streifen am Westkai (y ab 282): -> (rand, mitte) je [(y, [x, …])]: Böschung am Wasser, Grünstreifen zwischen Promenade und Fahrbahn"""
    rand, mitte = [], []; nass = lambda x, y: 0 <= y < F.HT and KL[y, x] == S.WASSER
    for y in range(282, F.HT):
        sx = next((x for x in range(340, F.WT) if KL[y, x] == S.STRASSE and VF[y, x] == V.WEST), None)
        if sx is None: continue
        lauf = []
        for x in range(330, sx):
            if _hof(x, y):
                if lauf and lauf[-1][-1] == x - 1: lauf[-1].append(x)
                else: lauf.append([x])
        for xs in lauf:
            am_wasser = any(nass(x, yy) for x in range(xs[0] - 1, xs[-1] + 2) for yy in (y - 1, y, y + 1))
            (rand if am_wasser else mitte).append((y, xs))
    return rand, mitte


KAI_RAND, KAI_MITTE = _kai()


def _kisten(st):
    """Zeilen eines Streifens zu möglichst wenigen Rechtecken (x0, y0, x1, y1) fassen, die kein fremdes Hof-Feld enthalten (jedes Rechteck in STIL['flaechen'] kostet Zeit)"""
    eigen = {(x, y) for y, xs in st for x in xs}; out = []; i = 0
    while i < len(st):
        j = i; x0, x1 = st[i][1][0], st[i][1][-1]
        while j + 1 < len(st) and st[j + 1][0] == st[j][0] + 1:
            a, b = min(x0, st[j + 1][1][0]), max(x1, st[j + 1][1][-1])
            if any(_hof(x, y) and (x, y) not in eigen for y in range(st[i][0], st[j + 1][0] + 1) for x in range(a, b + 1)): break
            j += 1; x0, x1 = a, b
        out.append((x0, st[i][0], x1 + 1, st[j][0] + 1)); i = j + 1
    return out


STREIFEN = np.zeros((F.HT, F.WT), bool)                    # alles, was ZEICHNE und DINGE selbst bepflanzen (dort kein Hof-Bewuchs)
for _st in (S1, S2, S3, KAI_RAND, KAI_MITTE):
    for _y, _xs in _st: STREIFEN[_y, _xs] = True

# ================================================================ Häuser: Bürgerhäuser mit Balkonen, höher und städtischer als die Altstadt
def B(stil, markise=None, **mehr):
    """Bürgerhaus: Balkon an jeder Achse, wahlweise mit Markisen"""
    return dict(stil=stil, balkone="alle", **({"markisen": markise} if markise else {}), **mehr)


ALT = ("ocker", B("lachs", C.WEISS), "weiss", B("sand", C.GRUEN), B("weiss", C.BLAU), "sand", B("ocker", C.WEINROT), "lachs", B("himmel", C.WEISS))       # um Vara de Rey und Plaça del Parc
NEU = (B("weiss", C.ORANGE), "sand", B("himmel", C.BLAU), "weiss", B("sand", C.GRUEN), B("lachs", C.WEISS), B("weiss", C.TUERKIS), "ocker")              # Wohnblöcke der Neustadt
LADEN_ALT = ("mode", None, "bäckerei", "schmuck", None, "souvenir", "tapas", None, "galerie", "leder", "eis", None, "likör", "keramik", None, "hut")
LADEN_NEU = (None, "bäckerei", None, "mode", "imbiss", None, None, "pizza", "saft", None, "leder", None, "pub", None, "markt", None)
TECHNIK = ["klima", "klima", "antenne", "schuessel", "solar", "wassertank", "dachluke", "aufbau", "waesche"]
HAUS = {
    # --- Wahrzeichen
    943878850: dict(reihe=False, geschosse=4, stil=B("ocker", C.WEISS, laden=[C.WEISS], tuer=[C.DUNKELHOLZ], alter=0.05, quader=True), dach="terrasse", front=dict(art="fein", breite=150), dachzeug=["pergola", "schirmtisch", "liegestuhl", "toepfe", "beet", "kamin"]),      # Grand Hotel am Kopf der Promenade: ocker mit weißen Markisen
    323506060: dict(geschosse=3, stil=dict(stil="sand", quader=True, laden=[C.WEINROT], tuer=[C.WEINROT], alter=0.25), dach="ziegel", dachzeug=["kamin", "dachluke"]),                                                       # altes Theater: Sandstein, Ziegeldach, Vordach in ZEICHNE
    323685842: dict(geschosse=4, stil=B("weiss", C.GRUEN, alter=0.1), dach="terrasse", front=dict(art="tapas", breite=110), dachzeug=["schirmtisch", "liegestuhl", "toepfe", "pergola"]),                                   # Hostal am Platz: weiß, grüne Markisen, Dachterrasse
    290661348: dict(geschosse=5, stil=B("weiss", C.GRAU, laden=[C.GRAU], alter=0.02), dach="terrasse", dachzeug=["becken", "pergola", "liegestuhl", "liegestuhl", "schirmtisch", "beet", "toepfe"], front=dict(art="cocktail", breite=130)),   # neues Stadthotel mit Becken auf dem Dach
    # --- Plaça del Parc: rundum Lokale
    323769157: dict(reihe=dict(fronten=["cocktail", "tapas", "pizza", "bodega"], geschosse=(3, 4), stile=(B("lachs", C.WEISS), "weiss", B("ocker", C.GRUEN), B("weiss", C.BLAU)), breite=(112, 150))),
    323769158: dict(reihe=dict(fronten=["saft", "galerie", "mode"], geschosse=(3, 3), stile=("weiss", B("ocker", C.WEINROT), "sand"), dach="terrasse")),
    323685939: dict(geschosse=3, stil=B("lachs", C.GRUEN), dach="terrasse", dachzeug=["schirmtisch", "toepfe", "waesche", "liegestuhl"]),
    323685940: dict(geschosse=3, stil="ocker", dach="flach"),
    943878871: dict(geschosse=4, stil=B("weiss", C.BLAU), dach="terrasse", dachzeug=["pergola", "toepfe", "waesche", "antenne"]),
    323685941: dict(geschosse=3, stil=B("sand", C.WEINROT), dach="terrasse", front="eis"),
    943878872: dict(geschosse=4, stil="lachs", dach="terrasse", front="mode"),
    323685942: dict(geschosse=3, stil=B("weiss", C.GRUEN), dach="flach", front="bäckerei"),
    # --- Kopf der Promenade oben (zur Mauer hin)
    323685674: dict(geschosse=3, stil=B("himmel", C.WEISS), dach="ziegel"),
    323685673: dict(geschosse=4, stil=B("sand", C.GRUEN), dach="flach", front="souvenir"),
    323685672: dict(geschosse=4, stil="ocker", dach="terrasse"),
    323685671: dict(geschosse=4, stil=B("weiss", C.WEINROT), dach="flach"),
    323685670: dict(geschosse=3, stil="lachs", dach="flach"),
    323685669: dict(geschosse=5, stil=B("ocker", C.WEISS), dach="grau"),
    # --- Häuserfront hinter dem Terrassenstreifen: unten Café an Café
    943878859: dict(reihe=dict(fronten=["tapas", "eis", "mode", "pizza"], geschosse=(4, 5), stile=(B("ocker", C.GRUEN), B("weiss", C.BLAU), "lachs", B("sand", C.WEISS)))),
    943878860: dict(reihe=dict(fronten=["bodega", "bäckerei"], geschosse=(3, 4), stile=(B("lachs", C.WEISS), "weiss"))),
    943859214: dict(reihe=dict(fronten=["fein", "schmuck"], geschosse=(4, 4), stile=(B("weiss", C.GRUEN), B("ocker", C.WEINROT)))),
    943859215: dict(reihe=dict(fronten=["pizza", "likör"], geschosse=(4, 5), stile=("sand", B("himmel", C.BLAU)))),
    943859216: dict(geschosse=5, stil=B("lachs", C.WEISS), dach="terrasse", front="tapas"),
    943859218: dict(geschosse=3, stil=B("weiss", C.BLAU), dach="flach", front="saft"),
    943859219: dict(reihe=dict(fronten=["paella", "galerie"], geschosse=(4, 4), stile=(B("ocker", C.GRUEN), "weiss"))),
    943878848: dict(reihe=dict(fronten=["tapas", "mode", "eis", "leder"], geschosse=(4, 5), stile=(B("sand", C.WEINROT), B("weiss", C.GRUEN), "ocker", B("lachs", C.WEISS)))),
    943878849: dict(reihe=dict(fronten=["bäckerei", "fein", "souvenir", "cocktail"], geschosse=(4, 5), stile=(B("weiss", C.BLAU), "lachs", B("ocker", C.WEISS), B("himmel", C.WEISS)))),
    # --- Altstadtseite der unteren Promenade (Weg zum Hafen)
    323686061: dict(geschosse=3, stil=B("ocker", C.GRUEN), dach="ziegel", front="keramik"),
    323686062: dict(geschosse=4, stil=B("lachs", C.WEISS), dach="terrasse", front="hut"),
    943878873: dict(geschosse=4, stil="weiss", dach="flach", front="schmuck"),
    323686063: dict(reihe=dict(fronten=["leder", "bodega", "souvenir"], geschosse=(3, 4), stile=(B("sand", C.BLAU), "weiss", B("ocker", C.WEINROT)))),
}


def _haeuser():
    """Alle übrigen Häuser nach Lage: Altbau um die Promenade (3–4 Geschosse, Ziegel und Dachterrassen), Wohnblöcke der Neustadt (4–5, Kiesdach mit Technik)"""
    for h in S.haeuser():
        if h["viertel"] != "west" or h["id"] in HAUS or h["osm"] in HAUS: continue
        fx, fy = F.m2t(*h["mitte"]); z = _h(h["id"]); neu = fy >= 262 or (fx >= 404 and fy >= 232) or fx >= 424
        stile, laden = (NEU, LADEN_NEU) if neu else (ALT, LADEN_ALT)
        dach = ("grau", "grau", "flach", "terrasse", "grau", "flach")[z % 6] if neu else ("flach", "terrasse", "flach", "ziegel", "terrasse", "flach", None, "flach")[z % 8]
        gesch = (4, 5) if neu else (3, 4)
        if h["flaeche"] >= 240 and not h["name"]:
            k = z % len(stile); n = z % len(laden)
            HAUS[h["id"]] = dict(reihe=dict(stile=tuple(stile[(k + i * 3) % len(stile)] for i in range(5)), geschosse=gesch, fronten=[laden[(n + i * 5) % len(laden)] for i in range(8)],
                                            breite=(112, 184) if neu else (96, 150), **({"dach": dach} if dach else {})))
        else:
            HAUS[h["id"]] = dict(geschosse=gesch[0] + (z >> 4) % 2 + (1 if neu and h["flaeche"] > 200 and (z >> 6) % 3 == 0 else 0), stil=stile[z % len(stile)], front=laden[(z >> 8) % len(laden)],
                                 **({"dach": dach} if dach else {}), **({"dachzeug": [TECHNIK[(z + i * 7) % len(TECHNIK)] for i in range(4)]} if neu else {}))
        HAUS[h["id"]]["geschosse"] = min(5, HAUS[h["id"]].get("geschosse", 4)) if "reihe" not in HAUS[h["id"]] else None
        if HAUS[h["id"]]["geschosse"] is None: del HAUS[h["id"]]["geschosse"]


_haeuser()

STIL = dict(
    geschosse=(3, 5), stile=ALT, breite=(104, 176),
    boden={"hof": "gras"},                                          # Pflanzstreifen, Innenhöfe und Vorgärten sind grün
    bewuchs={"hof": None},                                          # bepflanzt wird in ZEICHNE (Höfe) und über DINGE (Streifen)
    flaechen=[(340, 179, 352, 200, "platz", "strasse"),             # die Gasse am Rand der Plaça del Parc ist Fußgängerzone: Platzbelag
              (368, 314, 378, 328, "platz_grau", "strasse"),        # Busbahnhof am Hafen: Pflasterfläche quer über die Fahrbahn
              (390, 191, 402, 201, "promenade", "strasse")]       # vor dem Eiscafé endet die Fahrbahn: die Tische stehen auf Pflaster
             + [k + ("platz_rot", "hof") for k in _kisten(S3)]      # Terrassenstreifen: Platzbelag statt Rasen
             + [k + ("geroell", "hof") for k in _kisten(KAI_RAND)], # Böschung am Wasser: Geröll
    haus=HAUS,
)
FRONTEN = {
    "lokal-12": dict(art="paella", licht="orange", terrasse=dict(art="decke", schirm="creme", schirme="alle")),
    "lokal-13": dict(art="eis", licht="tuerkis", terrasse=dict(art="metall", schirm="tuerkis", schirme="alle")),
    "bar-08": dict(art="pub", licht="gruen", terrasse=dict(art="fass", schirm="gruen")),
    "lokal-11": dict(art="imbiss", licht="orange"),
}
WEG = [("baum", 335, 155, 424, 248), "bewuchs-hof"]                 # die Bäume der Promenade stehen in Reihe (unten), nicht nach OSM verstreut
DINGE = []
LICHT = []
BOOTE = {}
D = DINGE.append


def _laterne(x, y, typ="kugel", **opt):
    D(("gruen:laterne", x, y, dict(typ=typ, seed=_h(x, y) % 97, **opt)))
    LICHT.append((x, y - {"kugel": 44, "mast": 58, "doppel": 62, "modern": 66, "wand": 30}[typ] / 32, "laterne", dict(r=3.0)))


# ---------------------------------------------------------------- Passeig de Vara de Rey: zwei Baumreihen, dazwischen der breite Weg mit dem Denkmal
THEATER = (337.0, 205.35)                                           # Mitte der Fassade des alten Theaters (die Fassade steigt nach rechts: 0,63 je Feld)
KIOSK = (348.0, 222.95)                                             # Zeitungskiosk auf dem breiten Streifen unten (Felder 347–348 / 221–222)
SAEULEN = [(371.5, 209.9), (399.5, 172.9), (350.5, 219.9)]          # Plakatsäulen auf den Streifen


def _allee(st, nr):
    for y, xs in st:
        m = xs[len(xs) // 2] + 0.5; k = (y + nr) % 4; q = (y + nr) // 4; s = _h(nr, y) % 997
        if nr == 1 and (220 <= y <= 223 or 228 <= y <= 230): continue   # Platz für Kiosk und Mopeds
        if any(abs(m - sx) < 1.2 and abs(y + 0.9 - sy) < 1.2 for sx, sy in SAEULEN): continue
        if k == 0:
            D(("gruen:platane", m, y + 0.62, dict(seed=s, R=44 + s % 3 * 4, scheibe="erde")))
        elif k == 2:
            a = q % 4
            if a == 0: D(("gruen:blumenkuebel", m, y + 0.8, dict(seed=s, laenge=26 + 10 * (len(xs) > 2), pflanze=("blumen", "geranie", "lavendel")[s % 3], material="stein")))
            elif a == 1: D(("gruen:bank", m, y + 0.75, dict(seed=s, typ="eisen", richtung=0 if nr == 1 else 180)))
            elif a == 2: _laterne(float(xs[len(xs) // 2]) + 0.5, y + 0.8, "kugel")
            else: D(("gruen:oleander", m, y + 0.8, dict(seed=s, farbe=("rosa", "weiss", "rot")[s % 3])))
        elif k == 1:
            D(("gruen:topf", xs[0] + 0.5, y + 0.8, dict(seed=s, groesse="g", pflanze=("buchs", "lavendel", "geranie", "agave")[s % 4], topf="stein")))
        elif k == 3:
            D(("gruen:strauch", xs[-1] + 0.5, y + 0.7, dict(seed=s, typ=("rosmarin", "thymian", "zistrose")[s % 3])))


_allee(S1, 1); _allee(S2, 2)
D(("gruen:fahrradstaender", 349.6, 220.8, dict(n=4, raeder=3, seed=5)))
D(("gruen:rollerreihe", 339.35, 229.85, dict(n=5, richtung=90, seed=8))); D(("gruen:briefkasten", 350.5, 223.8)); D(("gruen:muelleimer", 346.5, 222.8, dict(typ="trenn")))
D(("gruen:stadtplan", 369.5, 200.85)); D(("gruen:uhr", 381.5, 201.8)); D(("gruen:wegweiser", 357.5, 213.8, dict(n=4)))
D(("boden:rosette", 375.5, 201.0, dict(r=88, z=-1)))

# ---------------------------------------------------------------- Terrassenstreifen vor den Häusern: je Abschnitt ein Café mit eigenen Möbeln
CAFES = [(170, 179, "korb", "creme", "warm"), (180, 187, "metall", "tuerkis", "tuerkis"), (188, 196, "decke", "weinrot", "warm"), (200, 207, "holz", "gruen", "gelb"),
         (208, 215, "plastik", "orange", "orange"), (216, 223, "korb", "natur", "warm"), (224, 231, "lounge", "weiss", "pink"), (232, 239, "fass", "gelb", "gelb"), (240, 248, "decke", "weiss", "warm")]
TERRASSEN = []                                                      # [(art, schirm, seed, [(x, y), …])]


def _terrassen():
    for i, (y0, y1, art, schirm, farbe) in enumerate(CAFES):
        pl = []; zeilen = [(y, xs) for y, xs in S3 if y0 <= y <= y1]
        if not zeilen: continue
        for y, xs in zeilen:
            for x in xs:
                if x % 2 == 0 and y % 2 == 0: pl.append((x + 0.5, y + 0.5))
        if pl: TERRASSEN.append((art, schirm, 40 + i, pl))
        (ya, xa), (yb, xb) = zeilen[0], zeilen[-1]
        D(("gruen:pflanzkuebel", xa[0] + 0.5, ya + 0.3, dict(seed=i, pflanze=("lavendel", "bambus", "hecke")[i % 3], laenge=26)))
        if len(xa) > 1 and xa[0] % 2: D(("gruen:menuetafel", xa[0] + 0.5, ya + 0.95, dict(seed=i, typ=("aufsteller", "staffelei", "pult")[i % 3], zeichen=("krug", "glas", "fisch", "eis", "brot")[i % 5])))
        if len(pl) > 2:
            a, b = min(pl, key=lambda p: p[1]), max(pl, key=lambda p: p[1])
            D(("gruen:lichterkette", a[0] + 0.4, a[1] - 0.9, dict(nach=(b[0] - 0.4, b[1] - 0.9), bunt=i % 2 == 1, seed=i)))
            LICHT.append((a[0] + 0.4, a[1] - 0.9, "kette", dict(nach=(b[0] - 0.4, b[1] - 0.9), farbe=farbe)))
            for j, p in enumerate(pl):
                if j % 3 == 1: LICHT.append((p[0], p[1] - 0.2, "kerze", dict(r=1.2)))
        for y, xs in zeilen:                                        # Palme und Heizpilz am äußeren Rand, wo kein Tisch steht
            if y % 8 == 5 and xs[0] % 2: D(("gruen:palme", xs[0] + 0.5, y + 0.7, dict(seed=_h(y) % 97, R=30)))
            elif y % 8 == 1 and xs[-1] % 2 and len(xs) > 2: D(("gruen:heizpilz", xs[-1] + 0.5, y + 0.75, dict(seed=y)))
            elif y % 4 == 3 and xs[0] % 2 == 0: D(("gruen:topf", xs[0] + 0.5, y + 0.8, dict(seed=_h(y, 3) % 97, groesse="g", pflanze=("olive", "zitrone", "oleander", "palme")[y % 4])))


_terrassen()

# ---------------------------------------------------------------- Westkai: Böschung am Wasser, Grünstreifen mit Palmen
for _y, _xs in KAI_RAND:
    _s = _h("rand", _y)
    if _s % 3 == 0: D(("gruen:" + ("strauch", "agave", "gras", "zwergpalme", "strauch")[_s // 3 % 5], _xs[len(_xs) // 2] + 0.5, _y + 0.7, dict(seed=_s % 97)))
for _y, _xs in KAI_MITTE:
    _m = _xs[len(_xs) // 2] + 0.5; _s = _h("mitte", _y) % 997
    if _y % 4 == 0: D(("gruen:palme", _m, _y + 0.7, dict(seed=_s, R=40 if _y % 8 else 34)))
    elif _y % 16 == 2: _laterne(float(_xs[0]) + 0.5, _y + 0.8, "doppel")
    elif _y % 16 == 10: D(("gruen:bank", _m, _y + 0.75, dict(seed=_s, typ="holz", richtung=270)))
    elif _y % 4 == 2: D(("gruen:oleander", _m, _y + 0.8, dict(seed=_s, farbe=("rosa", "weiss", "rot")[_s % 3])))
    elif _y % 8 == 5 and len(_xs) > 1: D(("gruen:blumenkuebel", _m, _y + 0.8, dict(seed=_s, laenge=30, pflanze="hecke", material="stein")))

# ---------------------------------------------------------------- Plaça del Parc: Bäume an Feldecken, Lichterketten von Baum zu Baum
PARC_BAEUME = [(352.0, 178.0), (356.0, 174.0), (360.0, 170.0), (364.0, 166.0), (355.0, 185.0), (363.0, 177.0), (367.0, 173.0), (352.0, 190.0), (362.0, 190.0), (366.0, 186.0), (368.0, 180.0), (358.0, 163.0),
               (350.0, 184.0), (359.0, 178.0), (364.0, 183.0), (358.0, 188.0)]
_frei = lambda x, y: all(GEH[int(y) + b, int(x) + a] for a in (-1, 0) for b in (-1, 0))      # Feldecke mitten im Begehbaren: Stamm oder Mast stört keinen Weg
for _i, (_x, _y) in enumerate(PARC_BAEUME):
    if _frei(_x, _y): D(("gruen:platane", _x, _y, dict(seed=20 + _i, R=42 + _i % 3 * 4, scheibe="rost")))
for _x, _y in ((354.0, 182.0), (361.0, 174.0), (364.0, 187.0)):
    if _frei(_x, _y): _laterne(_x, _y, "kugel")
LICHT += [(352.3, 173.2, "schrift", dict(farbe="orange", b=22, h=5, r=2.0)), (349.5, 176.0, "schrift", dict(farbe="gelb", b=22, h=5, r=2.0)), (358.2, 168.5, "schrift", dict(farbe="warm", b=22, h=5, r=2.0))]
for _a, _b in ((0, 1), (1, 2), (2, 3), (4, 5), (5, 6), (7, 8), (8, 9), (9, 10)):
    (_ax, _ay), (_bx, _by) = PARC_BAEUME[_a], PARC_BAEUME[_b]
    D(("gruen:lichterkette", _ax, _ay - 1.3, dict(nach=(_bx, _by - 1.3), bunt=_a % 2 == 0, seed=_a))); LICHT.append((_ax, _ay - 1.3, "kette", dict(nach=(_bx, _by - 1.3), farbe="warm")))
D(("boden:rosette", 359.5, 182.9, dict(r=72, z=-1)))
for _x, _y in ((344.0, 181.0), (348.0, 199.0), (341.0, 180.0), (351.0, 199.0), (397.0, 201.0), (399.0, 201.0), (401.0, 201.0)): D(("gruen:poller", _x, _y, dict(typ="klapp")))     # Fußgängerzone: Klapppoller an beiden Enden der Gasse

# ---------------------------------------------------------------- Bushaltestelle und Taxistand
FAHRZEUGE = [                                                       # stehen auf der Fahrbahn: diese Felder sind laut Plan begehbar (Bericht: sperren)
    ("gruen:linienbus", 370.25, 317.6, dict(richtung=84, seed=3)),
    ("gruen:taxi", 396.3, 268.95, dict(richtung=167, seed=1)), ("gruen:taxi", 392.2, 269.9, dict(richtung=167, seed=2)), ("gruen:taxi", 388.1, 270.85, dict(richtung=167, seed=3)),
]


def _lauf(y, xmin):
    """erste Fahrbahn der Zeile y ab Spalte xmin -> (x links, x rechts)"""
    x = xmin
    while x < F.WT and not (KL[y, x] == S.STRASSE and VF[y, x] == V.WEST): x += 1
    a = x
    while x < F.WT and KL[y, x] == S.STRASSE: x += 1
    return (a, x - 1) if x > a else None


PARKER = True                                                       # False: keine geparkten Autos (dann sperren nur Bus und Taxis Felder der Fahrbahn)
for _y in (286, 291, 297, 303, 334, 339, 346, 353, 362, 368, 377, 384) if PARKER else ():      # geparkte Autos am rechten Bordstein der Avinguda de Santa Eulària
    _l = _lauf(_y, 350)
    if _l and _l[1] - _l[0] >= 3: FAHRZEUGE.append(("gruen:auto", _l[1] + 0.5, _y + 0.5, dict(richtung=(82, 262)[_y % 2] + _h(_y) % 5 - 2, seed=_h("auto", _y) % 97)))
if PARKER: _l = _lauf(307, 350); FAHRZEUGE.append(("gruen:lieferwagen", _l[0] + 0.55, 307.6, dict(richtung=264, offen=True, seed=2)))
DINGE += FAHRZEUGE
MITTE = [((_l[0] + _l[1] + 1) / 2, _y + 0.5) for _y in range(284, F.HT, 2) for _l in [_lauf(_y, 350)] if _l and _l[1] - _l[0] <= 5 and not 311 <= _y <= 330]     # Mittellinie der Avinguda
for _n, _x, _y, _o in FAHRZEUGE: D(("boden:fleck_oel", _x + 0.2, _y + 0.3, dict(r=9, z=-1)))
for _y in range(150, F.HT - 1):                                    # Kanaldeckel auf der Fahrbahn
    for _x in range(316, F.WT - 1):
        if KL[_y, _x] == S.STRASSE and VF[_y, _x] == V.WEST and _h("deckel", _x, _y) % 53 == 0: D(("boden:kanaldeckel_" + ("rund", "eckig", "rund")[_h(_x, _y) % 3], _x + 0.5, _y + 0.5, dict(z=-1)))

# ---------------------------------------------------------------- an den Hauswänden: Töpfe, Räder, Mopeds, Tonnen, Katzenschälchen (Fußpunkt auf dem Hausfeld, nichts steht im Weg)
NAEPFE = []


def _wand():
    tueren = [(q["tx"], q["ty"]) for q in R.daten()["parz"].values()]
    for y in range(147, F.HT - 1):
        for x in range(316, F.WT - 1):
            if not (GEH[y, x] and VF[y, x] == V.WEST and KL[y - 1, x] == S.GEBAEUDE and not GEH[y - 1, x] and any(KL[y - 1, x + d] == S.GEBAEUDE and not GEH[y - 1, x + d] and GEH[y, x + d] for d in (-1, 1))): continue     # nur wo die Front ein Stück gerade läuft
            if any(abs(x - tx) <= 1 and abs(y - ty) <= 1 for tx, ty in tueren): continue
            s = _h("wand", x, y); k = s % 13; v = s // 13
            if k == 0: D(("gruen:topfgruppe", x + 0.5, y + 0.02, dict(n=3, seed=v % 97)))
            elif k == 1: D(("gruen:topf", x + 0.3, y + 0.02, dict(groesse="g", pflanze=("geranie", "zitrone", "oleander", "farn", "palme", "boug")[v % 6], topf=("ton", "kalk", "blau")[v % 3], seed=v % 97)))
            elif k == 2: D(("gruen:fahrrad", x + 0.5, y + 0.02, dict(seed=v % 97, richtung=(0, 180)[v % 2])))
            elif k == 3 and v % 2: D(("gruen:roller", x + 0.5, y + 0.02, dict(typ=("roller", "moped")[v % 3 == 0], richtung=(0, 180)[v // 2 % 2], seed=v % 97)))
            elif k == 4 and v % 4 == 0: D(("gruen:container", x + 0.5, y + 0.02, dict(typ=("gruen", "gelb", "blau", "grau")[v // 4 % 4], seed=v % 97)))
            elif k == 5 and v % 3 == 0: D(("gruen:muelleimer", x + 0.25, y + 0.02, dict(typ="pfosten")))
            elif k == 6 and v % 3 == 0: NAEPFE.append((x + 0.7, y + 0.02, v))
            elif k == 7 and v % 11 == 0: D(("gruen:briefkasten", x + 0.3, y + 0.02))


_wand()
D(("gruen:muelleimer", 374.0, 322.0, dict(typ="pfosten"))); D(("gruen:stadtplan", 374.0, 316.0))
for _x, _y in ((369.0, 314.0), (373.0, 314.0), (372.0, 328.0), (377.0, 328.0)): D(("gruen:poller", _x, _y, dict(typ="eisen")))
LICHT += [(372.6, 322.6, "schrift", dict(farbe="kalt", b=30, h=6, r=2.4)), (372.6, 324.9, "schrift", dict(farbe="kalt", b=30, h=6, r=2.4)), (374.0, 319.2, "schrift", dict(farbe="blau", b=10, h=10, r=1.4)),
          (395.0, 270.6, "schrift", dict(farbe="gelb", b=10, h=10, r=1.6)), (KIOSK[0], KIOSK[1] - 1.2, "schrift", dict(farbe="warm", b=40, h=8, r=2.4)),
          (THEATER[0], THEATER[1] - 0.95, "schrift", dict(farbe="rot", b=96, h=5, r=3.2)), (351.6, 252.6, "schrift", dict(farbe="warm", b=60, h=8, r=3.0))]


# ================================================================ freies Zeichnen
def _hofmaske(fe):
    return (fe.klasse == S.HOF) & ~fe.begehbar & fe.maske("west") & ~R._felder(fe, STREIFEN)


def ZEICHNE(base, top, fe):
    m = _hofmaske(fe)                                               # Innenhöfe und Vorgärten: Garten mit Palmen, Oleander, Feigen, Töpfen
    if m.any(): KG.bewuchs(base, top, m, "garten", seed=77, ursprung=(fe.x0, fe.y0), dichte=1.25)
    for art, schirm, seed, pl in TERRASSEN:                         # Caféterrassen auf dem Streifen vor den Häusern
        if any(fe.drin(x, y, 3) for x, y in pl): KG.terrasse(base, top, fe.P(pl), art, seed, schirme=True, schirm=schirm)
    if fe.drin(*KIOSK, 4): T.kiosk(base, top, *fe.px(*KIOSK), seed=4)
    for i, (x, y) in enumerate(SAEULEN):
        if fe.drin(x, y, 3): T.saeule(base, top, *fe.px(x, y), seed=i)
    if fe.drin(373, 321, 12):                                       # Bushaltestelle: Wartehäuschen über den beiden Bänken, Schild, gelbe Haltelinie
        T.wartehaus(base, top, *fe.px(371.95, 322.25), laenge=122, breite=38)
        T.schild(base, top, *fe.px(374.0, 320.0), "bus")
        T.strich(base, fe.P([(369.15, 314.4), (369.3, 320.9), (371.3, 320.9), (371.15, 314.4), (369.15, 314.4)]), (240, 200, 60), 2)
        T.zebra(base, fe.px(368.2, 313.0), fe.px(373.0, 313.0), 40)
        T.zebra(base, fe.px(372.0, 329.3), fe.px(377.8, 329.3), 40)
    if fe.drin(393, 270, 12):                                       # Taxistand: Schild, gelbe Linie am Bordstein
        T.schild(base, top, *fe.px(395.0, 271.0), "taxi")
        T.strich(base, fe.P([(398.6, 267.6), (386.0, 270.55)]), (240, 200, 60), 2, luecke=6)
        T.strich(base, fe.P([(398.9, 268.9), (386.3, 271.85)]), (240, 200, 60), 2)
    for a, b in zip(MITTE, MITTE[1:]):
        if b[1] - a[1] < 3 and abs(b[0] - a[0]) < 1.6 and fe.drin(*a, 3): T.strich(base, fe.P([a, b]), (232, 230, 220), 2, luecke=11, a=200)
    if fe.drin(345, 190, 8): T.schild(base, top, *fe.px(344.0, 181.0), "fuss")
    if fe.drin(*THEATER, 6): T.vordach(base, top, *fe.px(*THEATER), breite=96, seed=3, neigung=-0.63)
    for x, y, v in NAEPFE:
        if fe.drin(x, y, 1): T.napf(base, *fe.px(x, y), seed=v)
