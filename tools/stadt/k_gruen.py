"""Zeichen-Bausteine „Grün, Stadtmöbel, Terrassen, Stände, Fahrzeuge“ für die Stadtkarte (Ibiza-Stadt).

Schnittstelle
=============
Einheiten: Pixel. 32 Pixel je Feld, 16 Pixel je Meter (Stadt: 2,0 m je Feld). Alle Bilder RGBA, base und top gleich groß.
Ebenen: base = unter den Figuren (Fuß, Stamm, Möbel, Schatten), top = über den Figuren (Kronen, Schirme, Lampenköpfe, Tuchdächer, alles Gespannte).
Bodenpunkt (x, y) = Fuß des Dings (bei Tischen die Tischmitte, bei Ständen, Decken und Podest die Mitte der Vorderkante, bei Fahrzeugen die Mitte).
Hohes ragt nach oben aus seinem Feld (Schrägsicht wie auf der Hotelkarte), Licht von links oben, Schatten nach rechts unten.
seed: gleicher Aufruf, gleiches Bild; anderer seed, andere Variante (Form, Farbe, Ware). Über den Bildrand Ragendes wird sauber beschnitten,
ein Ding sieht in zwei Fenstern gleich aus (es wird einmal auf ein eigenes Blatt gezeichnet und eingesetzt).
Menschenleer, ohne Schrift und Marken: Schilder tragen Zeichen (Fisch, Krug, Eis, Glas, Brot).

Öffentliche Funktionen
  ding(base, top, x, y, art, seed=0, **wahl)          ein Baustein. art = Name aus der Tabelle unten oder Katalogname „name.variante“.
        Beispiel: ding(base, top, 640, 480, "laterne", 7, typ="doppel")    ding(base, top, 640, 480, "tisch.korb", 3)
        Allgemeine Wahl: schatten=True (sofort auf base) | False (keiner, z. B. für die Ebene obj) | numpy-Feld (h, w) zum Sammeln, danach schattiere(base, feld).
        Gespanntes (bougainvillea, kettenpfosten, wimpelkette, lichterkette, waescheleine): nach=(x2, y2) in absoluten Pixeln.
        sonnensegel: ecken=[(x, y), …] absolute Pixel. podest: w, h in Pixeln.
  <name>(base, top, x, y, seed=0, **wahl)              jeder Baustein auch als eigene Funktion: palme(…), bank(…, typ="stein"), linienbus(…, richtung=180)
  KATALOG = {'name': fn, 'name.variante': fn, …}       alle Bausteine mit ihren Varianten, fn(base, top, x, y, seed=0, **wahl); ARTEN = Angaben je Baustein
  terrasse(base, top, plaetze, art, seed=0, schirme=True, schirm=None, versatz=(0, 0), podest=False, kuebel=False, stuehle=None)
        plaetze = [(x, y), …] Pixel, je Platz eine Tischgruppe (Mitte = Platz; liegt der Platz auf einem Feld, das frei bleiben soll: versatz=(16, 0)).
        art = holz, korb, metall, plastik, decke, steh, fass, lounge. Gibt die Liste des Gesetzten zurück (art, x, y, R).
        Beispiel: terrasse(base, top, [(100, 300), (160, 300), (100, 356)], "decke", 4, schirm="weinrot", podest=True)
  stand(base, top, x, y, art, seed=0, breite=60, dach=True)    Marktstand; art = schmuck, leder, bilder, hut, raeucher, batik, obst, blumen, los
        Beispiel: stand(base, top, 320, 600, "batik", 12)
  Flächenfüller (Maske = numpy bool in Bildgröße; ursprung = Weltpixel der linken oberen Bildecke, damit Fenster nahtlos aneinanderpassen):
  bewuchs(base, top, maske, art, seed=0, ursprung=(0, 0), hoehe=None, dichte=1.0)    art = hang, macchia, fels, garten, pinien, oliven, palmen, beet, efeu
        hoehe = Höhenkarte in Bildgröße (beliebige Einheit): im oberen Drittel keine Bäume. Beispiel: bewuchs(base, top, klasse == HANG, "hang", 3, (px0, py0), hoehe)
  streue(base, top, maske, arten, seed=0, abstand=40, ursprung=(0, 0), hoehe=None, rand=0)   eigene Mischung: arten = [("agave", 2), ("pinie", 1, {"R": 34}, (0, 40)), …]
  efeu(base, top, maske, seed=0, ursprung=(0, 0), dichte=0.75, ebene="base", bluete=None)     Efeu auf einer Wandfläche, zum Maskenrand hin lückig
        Fußpunkte außerhalb des Bildes werden nicht gesetzt: Fenster mit rund 130 Pixeln Rand backen und beschneiden (wie tools/ibiza/props.in_window).
  schattiere(base, maske), schatten_neu(base)          gesammelte Schatten einmal auflegen; Merkzettel der schon beschatteten Pixel löschen
  blatt(name, seed, **wahl)                            (base, top, schatten) eines Bausteins als kleine Bilder mit Versatz zum Bodenpunkt (zum Messen)
  python tools/stadt/k_gruen.py demo datei.png [zoom] [Gruppe oder Baustein]     Musterbogen     ·     szene datei.png [zoom]     ·     liste

Bausteine: Name, Ebene des Hauptteils, Grundfläche in Feldern (0×0 = hängt oder lehnt, belegt kein Feld), fest = nicht begehbar / frei = bleibt begehbar, Wahl

  Bäume und Pflanzen
    palme              top  1×1 fest  Dattelpalme, Krone R  [Katalog: R = 30, 40, 52]
    zwergpalme         base 1×1 fest  Zwergpalme, Büschel am Hang
    pinie              top  1×1 fest  Schirmpinie  [Katalog: R = 34, 46]
    olive              top  1×1 fest  Olivenbaum, knorriger Stamm  [Katalog: R = 22, 30]
    feige              top  1×1 fest  Feigenbaum, breit und niedrig
    zypresse           top  1×1 fest  Zypresse, schmale Säule  [Katalog: hoehe = 64, 88]
    platane            top  1×1 fest  Platane der Promenade; scheibe: rost, erde, bank, ohne  [Katalog: scheibe = rost, erde, bank]
    bougainvillea      base 0×0 frei  Bougainvillea über einer Mauerkrone von (x, y) nach `nach`; haengt Pixel herab; stamm = Mauerhöhe bis zum Boden  [Katalog: farbe = magenta, orange, weiss, rot, lila]
    oleander           base 1×1 fest  Oleander, blühender Strauch  [Katalog: farbe = rosa, weiss, rot]
    strauch            base 1×1 fest  Strauch der Macchia  [Katalog: typ = lentisk, rosmarin, ginster, zistrose, thymian]
    gras               base 1×1 frei  Büschel trockenes Gras
    agave              base 1×1 fest  Agave; bluete=True mit hohem Blütenstand  [Katalog: bluete = False, True]
    kaktus             base 1×1 fest  Feigenkaktus (feige) oder Säulenkaktus (saeule)  [Katalog: typ = feige, saeule]
    topf               base 1×1 fest  Topfpflanze; groesse k, m, g, xl; topf ton, kalk, blau, stein, gelb; pflanze geranie, lavendel, buchs, zitrone, orange, palme, kaktus, agave, farn, olive, oleander, boug, kraeuter, leer  [Katalog: pflanze = geranie, lavendel, buchs, zitrone, orange, palme, kaktus, agave, farn, olive, oleander, boug, kraeuter, leer; groesse = k, g, xl; topf = kalk, blau, stein, gelb]
    topfgruppe         base 2×1 fest  Töpfe vor einer Tür: n Stück, gemischt  [Katalog: n = 3, 5, 7]
    blumenkuebel       base 2×1 fest  Pflanzkasten, laenge Pixel, richtung 0 (quer) oder 90 (längs); material stein, holz, kalk, rost, ton, zink; pflanze blumen, hecke, lavendel, gras, geranie, bambus  [Katalog: pflanze = blumen, hecke, lavendel, gras, geranie, bambus; material = holz, kalk, rost, zink; richtung = 90]
    rankgitter         base 2×0 frei  Rankgitter aus Holz vor einer Wand, breite × hoehe Pixel; pflanze jasmin, boug, wein, efeu, rose  [Katalog: pflanze = jasmin, boug, wein, efeu, rose]

  Stadtmöbel
    laterne            top  1×1 fest  Laterne; typ mast, doppel, wand (an der Fassade, seite −1/1), modern, kugel; hoehe Pixel  [Katalog: typ = mast, doppel, wand, modern, kugel]
    bank               base 1×1 fest  Bank; typ holz, stein, eisen; richtung 0 = Lehne oben, 90 = Lehne links, 180 = Lehne unten, 270 = Lehne rechts  [Katalog: typ = holz, stein, eisen; richtung = 90, 180, 270]
    brunnen            base 2×2 fest  Brunnen; typ rund, achteck (R Pixel), wand (an der Mauer), trink (Trinkbrunnen aus Gusseisen)  [Katalog: typ = rund, achteck, wand, trink]
    muelleimer         base 1×1 fest  Mülleimer; typ pfosten, korb, trenn (drei Farben)  [Katalog: typ = pfosten, korb, trenn]
    container          base 1×1 fest  Müllcontainer auf Rollen; typ gruen, gelb, blau, grau, braun, iglu (Glas); offen=True mit Säcken  [Katalog: typ = gruen, gelb, blau, grau, braun, iglu; offen = True]
    poller             base 1×1 fest  Poller; typ eisen, stein, kugel, klapp (rot-weiß)  [Katalog: typ = eisen, stein, kugel, klapp]
    kettenpfosten      base 0×0 fest  Pfosten mit Kette von (x, y) nach `nach`, Pfosten alle abstand Pixel  [Katalog: typ = eisen, stein]
    wegweiser          top  1×1 fest  Wegweiser mit Pfeiltafeln (Zeichen statt Schrift); n Tafeln  [Katalog: n = 2, 4]
    stadtplan          top  1×1 fest  Stadtplan-Tafel auf zwei Beinen
    briefkasten        base 1×1 fest  Briefkasten, gelbe Säule
    telefonzelle       top  1×1 fest  Öffentliches Telefon unter einer Haube
    fahrradstaender    base 2×1 fest  Anlehnbügel in einer Reihe nach rechts, n Bügel, raeder = so viele Räder lehnen daran  [Katalog: raeder = 0, 3]
    uhr                top  1×1 fest  Standuhr auf gusseisernem Mast
    fahne              top  1×1 fest  Fahne; typ mast (hoehe Pixel) oder wand (schräge Stange an der Fassade); farben spanien, streifen, blauweiss, weiss, europa, tuerkis, rot  [Katalog: farben = spanien, streifen, blauweiss, weiss, europa, tuerkis, rot; typ = wand]
    wimpelkette        top  0×0 frei  Wimpelkette von (x, y) nach `nach` über die Gasse, sack = Durchhang
    lichterkette       top  0×0 frei  Lichterkette von (x, y) nach `nach`; bunt=True farbige Birnen (das Leuchten macht das Spiel)  [Katalog: bunt = True]
    waescheleine       top  0×0 frei  Wäscheleine von (x, y) nach `nach` zwischen zwei Häusern, mit Wäsche
    sonnensegel        top  0×0 frei  Sonnensegel über der Gasse, ecken = 3 oder 4 Punkte (absolute Pixel); farbe weiss, creme, terrakotta, blau, gelb, gruen  [Katalog: farbe = weiss, creme, terrakotta, blau, gelb, gruen]

  Terrassen der Lokale
    tisch              base 1×1 fest  Tischgruppe eines Lokals; typ holz, korb, metall, plastik, decke, steh, fass, lounge; stuehle 0, 2 oder 4 (sonst nach Zufall); Bodenpunkt = Tischmitte  [Katalog: typ = holz, korb, metall, plastik, decke, steh, fass, lounge; stuehle = 2]
    sonnenschirm       top  1×1 fest  Sonnenschirm, Radius R; typ weiss, natur, grau, rot, tuerkis, gelb, blau, orange, gruen, creme, weinrot; form rund oder eckig; streifen=True; offen=False zugeklappt  [Katalog: typ = weiss, natur, grau, rot, tuerkis, gelb, blau, orange, gruen, creme, weinrot; form = eckig; streifen = True; offen = False]
    heizpilz           top  1×1 fest  Heizpilz
    windlicht          base 0×0 fest  Windlicht am Boden; typ einzel oder gruppe  [Katalog: typ = einzel, gruppe]
    kellnerstation     base 1×1 fest  Kellnerstation: Anrichte mit Tellern, Besteck, Karten, Kasse
    menuetafel         base 1×1 fest  Menütafel; typ aufsteller (Kreidetafel), pult (Speisekarte auf Ständer), staffelei; zeichen fisch, krug, eis, glas, brot  [Katalog: typ = aufsteller, pult, staffelei; zeichen = fisch, krug, eis, glas, brot]
    pflanzkuebel       base 2×1 fest  Pflanzkasten als Abgrenzung der Terrasse (wie blumenkuebel, Vorgabe Hecke im Holzkasten)  [Katalog: richtung = 90; pflanze = lavendel, bambus]
    podest             base 4×3 frei  Holzpodest w × h Pixel, Bodenpunkt = Mitte der Vorderkante; bleibt begehbar  [Katalog: holz = hell, grau]

  Marktstände und Straßenkunst
    stand              base 2×1 fest  Marktstand; typ schmuck, leder, bilder, hut, raeucher, batik, obst, blumen, los; breite Pixel; dach=False ohne Tuchdach; Bodenpunkt = Mitte der Vorderkante  [Katalog: typ = schmuck, leder, bilder, hut, raeucher, batik, obst, blumen, los; dach = False]
    staffelei          base 2×1 fest  Staffelei des Karikaturisten mit zwei Hockern und Musterblättern
    haendlerdecke      base 2×1 fest  Decke eines fliegenden Händlers mit Ware; typ taschen, brillen, uhren, tuecher, figuren, schuhe, faecher; Bodenpunkt = Mitte der Vorderkante  [Katalog: typ = taschen, brillen, uhren, tuecher, figuren, schuhe, faecher]
    musikerkiste       base 2×1 fest  Platz des Straßenmusikers: offener Koffer mit Münzen, Verstärker, Hocker; typ gitarre, hut, geige  [Katalog: typ = gitarre, hut, geige]
    statuensockel      base 1×1 fest  Sockel der lebenden Statue mit Münzbüchse; typ silber, gold, weiss, bronze  [Katalog: typ = silber, gold, weiss, bronze]
    postkartenstaender base 1×1 fest  Postkartenständer, drehbar, drei Etagen

  Fahrzeuge
    auto               base 3×2 fest  Auto, geparkt; richtung in Grad; farbe (RGB) oder nach Zufall  [Katalog: richtung = 90, 180, 270]
    taxi               base 3×2 fest  Taxi: weiß mit Farbband und Dachzeichen  [Katalog: richtung = 90, 180, 270]
    polizei            base 3×2 fest  Polizeiwagen: weiß-blau mit Lichtbalken  [Katalog: richtung = 90, 180, 270]
    lieferwagen        base 4×2 fest  Lieferwagen mit Kastenaufbau; offen=True Hecktüren auf, Kisten dahinter  [Katalog: richtung = 90, 180, 270; offen = True]
    muellwagen         base 5×3 fest  Müllwagen mit Presse und Schüttung am Heck  [Katalog: richtung = 90, 180, 270]
    linienbus          base 6×2 fest  Linienbus, 12 m; farbe = Streifenfarbe (RGB)  [Katalog: richtung = 90, 180, 270]
    roller             base 1×1 fest  Motorroller (typ roller) oder Moped (typ moped), geparkt; helm=True Helm auf der Sitzbank  [Katalog: typ = roller, moped; richtung = 90, 180, 270]
    rollerreihe        base 3×1 fest  n Roller und Mopeds nebeneinander nach rechts, abstand Pixel; richtung der Fahrzeuge (90 = Front nach unten)  [Katalog: n = 4, 9; richtung = 270]
    fahrrad            base 1×1 fest  Fahrrad von der Seite, abgestellt; typ stadt, korb, renn, kind; richtung 0 (Lenker rechts) oder 180  [Katalog: typ = stadt, korb, renn, kind; richtung = 180]
    handkarren         base 1×1 fest  Handkarren mit zwei Rädern, Deichsel bei richtung; typ kisten, saecke, melonen, faesser, leer  [Katalog: typ = kisten, saecke, melonen, faesser, leer; richtung = 90]
    kinderwagen        base 1×1 fest  Kinderwagen (typ wagen) oder Buggy (typ buggy), von oben  [Katalog: typ = wagen, buggy; richtung = 90]

Dateien: k_gruen_kern.py (Blatt, Einsetzen, Schatten), k_gruen_pflanzen.py, k_gruen_moebel.py, k_gruen_terrasse.py, k_gruen_markt.py, k_gruen_fahrzeuge.py, pal_gruen.py.
Aus tools/ibiza/ eingebunden: sprites.py (palm, crown, bush, parasol, outline, rot_poly, CARS), noise.py, pal.py.
"""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

_H = str(pathlib.Path(__file__).resolve().parent)
if _H not in sys.path: sys.path.append(_H)
import k_gruen_kern as K                                          # noqa: E402
from k_gruen_kern import N, P, G, schattiere, schatten_neu, blatt  # noqa: E402,F401
import k_gruen_pflanzen                                           # noqa: E402
from k_gruen_pflanzen import efeu                                 # noqa: E402,F401
for _m in ("k_gruen_moebel", "k_gruen_terrasse", "k_gruen_markt", "k_gruen_fahrzeuge"):
    if (pathlib.Path(_H) / (_m + ".py")).exists(): __import__(_m)

ARTEN = K.ARTEN


def ding(base, top, x, y, art, seed=0, **wahl):
    """Ein Baustein mit Bodenpunkt (x, y). art = Name aus ARTEN oder Katalogname mit Variante („tisch.holz“).
    wahl: Wahlwerte des Bausteins; dazu nach=(x2, y2) für alles Gespannte, ecken=[(x, y), …] für Segel und Podest (absolute Pixel),
    schatten=True (sofort) | False | numpy-Feld (sammeln, später schattiere())."""
    if art not in ARTEN and art in KATALOG: return KATALOG[art](base, top, x, y, seed, **wahl)
    if "nach" in wahl:
        nx, ny = wahl.pop("nach"); wahl["zu"] = (int(round(nx - x)), int(round(ny - y)))
    if "ecken" in wahl: wahl["ecken"] = tuple((int(round(px - x)), int(round(py - y))) for px, py in wahl["ecken"])
    K.setze(base, top, x, y, art, seed, **wahl)


def _fn(name, **fest):
    def f(base, top, x, y, seed=0, **wahl):
        return ding(base, top, x, y, name, seed, **{**fest, **wahl})
    f.__name__ = name; f.__doc__ = ARTEN[name]["text"]
    return f


KATALOG = {}
for _n, _a in ARTEN.items():
    KATALOG[_n] = _fn(_n)
    for _k, _werte in _a["var"].items():
        for _w in _werte: KATALOG[f"{_n}.{_k if _w is True else 'ohne-' + _k if _w is False else _w}"] = _fn(_n, **{_k: _w})
globals().update({n: KATALOG[n] for n in ARTEN if n not in ("stand",)})


def stand(base, top, x, y, art="schmuck", seed=0, **wahl):
    """Marktstand der Art art (schmuck, leder, bilder, hut, raeucher, batik, obst, blumen, los), Bodenpunkt = Mitte der Vorderkante.
    wahl: breite (Pixel), dach=False, tuch=(r, g, b)."""
    ding(base, top, x, y, "stand", seed, typ=art, **wahl)


def terrasse(base, top, plaetze, art="holz", seed=0, schirme=True, schirm=None, versatz=(0, 0), podest=False, kuebel=False, stuehle=None, schatten=True):
    """Terrasse eines Lokals: an jedem Platz (Pixel, Mitte der Tischgruppe) ein Tisch der Art art mit Stühlen, hinten zuerst.
    schirme: True = Schirm über etwa jedem zweiten Tisch, False = keine, 'alle'; schirm = Art des Schirms (sonst je Terrasse eine Farbe).
    podest: Holzdeck unter allem; kuebel: Pflanzkästen an der Unterkante und den Seiten (stellen Felder zu!).
    Gibt die Liste des Gesetzten zurück: dicts mit art, x, y (und R beim Schirm), z. B. für Kollision oder Schirme im Spiel."""
    if "tisch" not in ARTEN: raise RuntimeError("k_gruen_terrasse fehlt")
    ps = sorted(((float(px) + versatz[0], float(py) + versatz[1]) for px, py in plaetze), key=lambda p: (p[1], p[0]))
    if not ps: return []
    rng = N.rnd(seed * 31 + 7); out = []
    x0, y0, x1, y1 = min(p[0] for p in ps), min(p[1] for p in ps), max(p[0] for p in ps), max(p[1] for p in ps)
    if podest:
        ding(base, top, (x0 + x1) / 2, y1 + 28, "podest", seed, w=int(x1 - x0 + 56), h=int(y1 - y0 + 56), schatten=schatten)
        out.append(dict(art="podest", x=(x0 + x1) / 2, y=y1 + 28, w=int(x1 - x0 + 56), h=int(y1 - y0 + 56)))
    sart = schirm or ("weiss", "weiss", "natur", "creme", "tuerkis", "gelb", "blau", "gruen", "weinrot")[int(rng.integers(0, 9))]
    for i, (px, py) in enumerate(ps):
        ding(base, top, px, py, "tisch", seed * 100 + i, typ=art, schatten=schatten, **({"stuehle": stuehle} if stuehle is not None else {}))
        out.append(dict(art="tisch", x=px, y=py))
    if schirme and art not in ("steh", "fass"):
        for i, (px, py) in enumerate(ps):
            if schirme == "alle" or rng.random() < 0.7:
                R = 26 if art == "lounge" else 23
                ding(base, top, px, py - 2, "sonnenschirm", seed * 100 + i, typ=sart, R=R, schatten=schatten)
                out.append(dict(art="sonnenschirm", x=px, y=py - 2, R=R, farbe=sart))
    if kuebel:
        gruen = ("hecke", "lavendel", "blumen", "gras")[int(rng.integers(0, 4))]; mat = ("holz", "kalk", "stein", "zink")[int(rng.integers(0, 4))]
        n = max(1, int((x1 - x0 + 40) / 52))
        for i in range(n):
            if n > 2 and i == n // 2: continue                  # Durchgang in der Mitte
            kx = x0 - 20 + (x1 - x0 + 40) * (i + 0.5) / n
            ding(base, top, kx, y1 + 44, "blumenkuebel", seed + i, laenge=44, material=mat, pflanze=gruen, schatten=schatten)
            out.append(dict(art="blumenkuebel", x=kx, y=y1 + 44))
    return out


BEWUCHS = {   # Vorgaben für bewuchs(): Abstand der Pflanzen in Pixeln und (Baustein, Gewicht, Wahl, (Höhe von, bis))
    "hang": (40, [("strauch", 5), ("gras", 4), ("agave", 2), ("kaktus", 1.5), ("zwergpalme", 1.2), ("pinie", 0.5, {"R": 34}), ("olive", 0.4, {"R": 22})]),
    "macchia": (26, [("strauch", 7), ("gras", 3), ("zwergpalme", 1), ("pinie", 0.3, {"R": 34}), ("agave", 0.5)]),
    "fels": (58, [("gras", 4), ("strauch", 2), ("agave", 1.5), ("kaktus", 1.5)]),
    "garten": (54, [("palme", 2, {"R": 30}), ("oleander", 3), ("feige", 1), ("strauch", 2, {"typ": "rosmarin"}), ("topf", 2, {"groesse": "g"}), ("olive", 1, {"R": 22})]),
    "pinien": (72, [("pinie", 5), ("strauch", 2), ("gras", 2)]),
    "oliven": (64, [("olive", 5), ("gras", 3), ("strauch", 1)]),
    "palmen": (70, [("palme", 5), ("oleander", 1.5), ("zwergpalme", 1)]),
    "beet": (22, [("oleander", 2), ("strauch", 2, {"typ": "rosmarin"}), ("strauch", 2, {"typ": "ginster"}), ("agave", 1, {"R": 12}), ("gras", 1)]),
}


def streue(base, top, maske, arten, seed=0, abstand=40, ursprung=(0, 0), hoehe=None, rand=0, schatten=True):
    """Flächenfüller: verteilt Bausteine auf die Pixel der Maske (numpy bool, Bildgröße), je Rasterzelle von `abstand` Pixeln höchstens einer.
    arten: Namen oder (Name, Gewicht[, Wahl[, (Höhe von, bis)]]). ursprung = Weltpixel der linken oberen Bildecke: gleiche Welt, gleiche Pflanzen in jedem Fenster.
    hoehe: Höhenkarte (Bildgröße) für die Höhenbereiche. rand: Mindestabstand des Fußpunkts vom Maskenrand. Gibt [(art, x, y)] zurück.
    Fußpunkte außerhalb des Bildes werden nicht gezeichnet: Fenster mit etwa 130 Pixeln Rand backen und beschneiden."""
    m = np.asarray(maske, bool); H, W = m.shape
    if rand:
        from scipy import ndimage as ndi
        m = ndi.distance_transform_edt(np.pad(m, 1, mode="edge"))[1:-1, 1:-1] >= rand
    lst = [(a, 1.0, {}, None) if isinstance(a, str) else (a[0], a[1] if len(a) > 1 else 1.0, a[2] if len(a) > 2 else {}, a[3] if len(a) > 3 else None) for a in arten]
    ox, oy = int(ursprung[0]), int(ursprung[1]); out = []
    for cy in range(oy // abstand - 1, (oy + H) // abstand + 2):
        for cx in range(ox // abstand - 1, (ox + W) // abstand + 2):
            px = int((cx + 0.12 + 0.76 * N.hash2(cx, cy, seed + 1)) * abstand) - ox; py = int((cy + 0.12 + 0.76 * N.hash2(cx, cy, seed + 2)) * abstand) - oy
            if not (0 <= px < W and 0 <= py < H) or not m[py, px]: continue
            kand = [e for e in lst if e[3] is None or hoehe is None or e[3][0] <= hoehe[py, px] <= e[3][1]]
            if not kand: continue
            r = float(N.hash2(cx, cy, seed + 3)) * sum(e[1] for e in kand)
            for e in kand:
                r -= e[1]
                if r <= 0: break
            out.append((py, px, e[0], e[2], int(N.hash2(cx, cy, seed + 4) * 1e6)))
    out.sort(key=lambda o: (o[0], o[1]))
    for py, px, name, wahl, sd in out: ding(base, top, px, py, name, sd, schatten=schatten, **wahl)
    return [(o[2], o[1], o[0]) for o in out]


def bewuchs(base, top, maske, art="hang", seed=0, ursprung=(0, 0), hoehe=None, dichte=1.0, schatten=True):
    """Flächenfüller für Grün: art = hang, macchia, fels, garten, pinien, oliven, palmen, beet (siehe BEWUCHS) oder efeu.
    dichte > 1 setzt enger. Mit hoehe (Höhenkarte, beliebige Einheit) wird es nach oben karger: im oberen Drittel keine Bäume."""
    if art == "efeu": return efeu(base, top, maske, seed, ursprung, min(1.0, 0.75 * dichte))
    abstand, arten = BEWUCHS[art]
    if hoehe is not None and np.ptp(hoehe) > 0:
        grenze = float(np.min(hoehe) + np.ptp(hoehe) * 0.66)
        arten = [(a[0], a[1], a[2] if len(a) > 2 else {}, (-1e9, grenze) if a[0] in ("pinie", "olive", "palme", "feige") else None) for a in arten]
    return streue(base, top, maske, arten, seed, max(12, int(abstand / dichte)), ursprung, hoehe, 6, schatten)


# ---------- Musterbogen und Szene ----------
def _schrift(gr=11):
    for name in ("arial.ttf", "DejaVuSans.ttf"):
        try: return ImageFont.truetype(name, gr)
        except OSError: pass
    return ImageFont.load_default()


def _boden(w, h, art, seed=0, ox=0, oy=0):
    """Einfacher Untergrund nur für Musterbogen und Szene (die echten Böden baut k_boden.py)."""
    Y, X = np.mgrid[oy:oy + h, ox:ox + w]
    a = np.zeros((h, w, 3), np.uint8)
    if art in ("pflaster", "platz"):
        s = 16 if art == "pflaster" else 32
        row = Y // s; col = (X + (row % 2) * (s // 2)) // s
        hh = N.hash2(col, row, seed + 3); fb = N.fbm(X, Y, 90, seed + 1)
        a[:] = P.P1; a[hh < 0.3] = P.P0; a[hh > 0.78] = P.P2
        a[(fb > 0.62) & (hh > 0.5)] = P.P2
        fuge = (Y % s == 0) | ((X + (row % 2) * (s // 2)) % s == 0)
        a[fuge] = P.P3 if art == "pflaster" else P.P2
        a[(N.hash2(X, Y, seed + 5) < 0.012) & ~fuge] = P.P3
    elif art == "kopf":
        d1, d2, _, _, idv = N.cells(X, Y, 9, seed + 2)
        a[:] = (176, 168, 150); a[idv < 0.35] = (196, 188, 168); a[idv > 0.75] = (156, 148, 132)
        a[d2 - d1 < 1.6] = (116, 108, 96)
    elif art == "erde":
        fb = N.fbm(X, Y, 70, seed + 1)
        a[:] = P.S1; a[fb > 0.56] = P.S0; a[fb < 0.4] = P.S2; a[fb < 0.3] = P.E1
        hh = N.hash2(X, Y, seed); a[hh < 0.02] = P.S3; a[hh > 0.985] = P.Y0
    elif art == "rasen":
        fb = N.fbm(X, Y, 50, seed + 1); a[:] = P.G1; a[fb > 0.55] = P.G0; a[fb < 0.4] = P.G2
        hh = N.hash2(X, Y, seed); a[hh < 0.04] = P.G3; a[hh > 0.975] = P.G0
    elif art == "asphalt":
        a[:] = P.A1; hh = N.hash2(X, Y, seed); a[hh < 0.08] = P.A2; a[hh > 0.94] = P.A0
        a[N.fbm(X, Y, 60, seed) > 0.62] = P.A2
    elif art in ("mauer", "krone"):
        fb = N.fbm(X, Y, 40, seed + 1); a[:] = P.WH1; a[fb > 0.6] = P.WH0; a[fb < 0.36] = P.WH2
        a[N.hash2(X // 2, Y, seed) < 0.01] = P.WH3
    elif art == "wasser":
        a[:] = P.M3; a[N.fbm(X, Y * 3, 40, seed) > 0.58] = P.M2
    return Image.fromarray(a).convert("RGBA")


def _mass(name, seed, wahl):
    """Ausdehnung eines Bausteins um den Bodenpunkt: (links, oben, rechts, unten)."""
    l = o = r = u = 6
    for s in blatt(name, seed, **wahl):
        if s is None: continue
        im, dx, dy = s
        l, o, r, u = max(l, -dx), max(o, -dy), max(r, dx + im.width), max(u, dy + im.height)
    return l, o, r, u


def demo(datei, zoom=1, nur=None):
    """Musterbogen: jeder Katalogeintrag auf passendem Untergrund, beschriftet, nach Gruppen."""
    f = _schrift(11); fk = _schrift(15)
    zellen = []; gruppe = None
    for kn, fn in KATALOG.items():
        name, _, wert = kn.partition(".")
        a = ARTEN[name]
        if nur and nur not in (a["gruppe"], name): continue
        wahl = dict(a["bsp"])
        if wert:
            for k, werte in a["var"].items():
                for w in werte:
                    if str(k if w is True else "ohne-" + k if w is False else w) == wert: wahl[k] = w
        for sd in ((1, 2) if not wert else (3,)):
            l, o, r, u = _mass(name, sd, wahl)
            tw = int(f.getlength(kn)) + 8
            zellen.append((a["gruppe"], kn if sd != 2 else "", name, sd, wahl, l, o, r, u, max(l + r + 16, tw if sd != 2 else 0), a["boden"] or "pflaster"))
    BREIT = 2000; x = 8; y = 8; zeile = 0; plan = []; kopf = []
    for z in zellen:
        g, kn, name, sd, wahl, l, o, r, u, cw, bod = z
        ch = o + u + 30
        if g != gruppe:
            if x > 8: y += zeile + 6
            kopf.append((g, y)); y += 26; x = 8; zeile = 0; gruppe = g
        if x + cw > BREIT - 8: x = 8; y += zeile + 6; zeile = 0
        plan.append((x, y, cw, ch, z)); x += cw + 6; zeile = max(zeile, ch)
    Hh = y + zeile + 10
    bild = Image.new("RGBA", (BREIT, Hh), (*P.PAPER, 255)); top = Image.new("RGBA", (BREIT, Hh), (0, 0, 0, 0)); d = ImageDraw.Draw(bild)
    for g, gy in kopf: d.text((10, gy + 2), g, fill=P.INK, font=fk)
    for x, y, cw, ch, (g, kn, name, sd, wahl, l, o, r, u, _, bod) in plan:
        ax = x + (cw - l - r) // 2 + l; ay = y + 8 + o
        bild.paste(_boden(cw, ch - 14, {"krone": "mauer"}.get(bod, bod), 5, x, y), (x, y))
        if bod == "mauer": bild.paste(_boden(cw, ch - 14 - (ay - y) - 2, "pflaster", 5, x, ay + 2), (x, ay + 2)); d.line([(x, ay + 1), (x + cw - 1, ay + 1)], fill=P.WH3)
        if bod == "krone":
            hh = wahl.get("stamm", 44)
            bild.paste(_boden(cw, max(1, ay - y - 4), "kopf", 5, x, y), (x, y)); d.rectangle([x, ay - 5, x + cw - 1, ay - 1], fill=P.WH0, outline=P.WH3)
            bild.paste(_boden(cw, max(1, y + ch - 14 - ay - hh), "pflaster", 5, x, ay + hh), (x, ay + hh)); d.line([(x, ay + hh), (x + cw - 1, ay + hh)], fill=P.WH3)
        zb = bild.crop((x, y, x + cw, y + ch - 14)); zt = top.crop((x, y, x + cw, y + ch - 14))        # Zelle einzeln: nichts malt in die Nachbarn
        ding(zb, zt, ax - x, ay - y, name, sd, **wahl)
        bild.paste(zb, (x, y)); top.paste(zt, (x, y))
        d.rectangle([x, y + ch - 14, x + cw - 1, y + ch - 1], fill=P.PAPER); d.text((x + 3, y + ch - 14), kn, fill=P.INK, font=f)
    out = Image.alpha_composite(bild, top).convert("RGB")
    if zoom != 1: out = out.resize((int(out.width * zoom), int(out.height * zoom)), Image.NEAREST)
    out.save(datei); print(datei, out.size, len(plan), "Zellen,", len(KATALOG), "Katalogeinträge,", len(ARTEN), "Bausteine")


def _haus(base, x0, y0, x1, dach, front, seed, farbe=None):
    """Platzhalter-Haus nur für die Szene (die echten Häuser baut k_haeuser.py): Flachdach von oben, Fassade nach unten."""
    d = ImageDraw.Draw(base); rng = N.rnd(seed); c = farbe or P.WH0
    d.rectangle([x0, y0, x1 - 1, y0 + dach], fill=P.WH2, outline=P.WH3); d.rectangle([x0 + 6, y0 + 6, x1 - 7, y0 + dach - 6], fill=P.WH1, outline=P.WH3)
    for k in range(x0 + 70, x1 - 20, 96): d.line([(k, y0 + 7), (k, y0 + dach - 7)], fill=P.WH2)
    d.rectangle([x0, y0 + dach, x1 - 1, y0 + dach + front], fill=c, outline=P.WH3); d.line([(x0, y0 + dach + 1), (x1 - 1, y0 + dach + 1)], fill=P.WH2)
    k = x0 + 26
    while k < x1 - 40:
        if rng.random() < 0.3:
            d.rectangle([k, y0 + dach + front - 40, k + 20, y0 + dach + front], fill=G.BLAU1, outline=P.INK); d.rectangle([k + 3, y0 + dach + front - 36, k + 9, y0 + dach + front - 4], outline=G.BLAU2); d.rectangle([k + 11, y0 + dach + front - 36, k + 17, y0 + dach + front - 4], outline=G.BLAU2)
        else:
            d.rectangle([k, y0 + dach + 16, k + 18, y0 + dach + 42], fill=P.GL2, outline=P.INK); d.rectangle([k - 6, y0 + dach + 16, k - 1, y0 + dach + 42], fill=G.BLAU1, outline=G.BLAU2); d.rectangle([k + 19, y0 + dach + 16, k + 24, y0 + dach + 42], fill=G.BLAU1, outline=G.BLAU2)
        k += int(rng.integers(52, 84))


def szene(datei, zoom=1):
    """Ein Stück Stadt (40 × 30 Felder) nur aus diesen Bausteinen: zwei Lokale am Platz, Gasse, Brunnen, Markt, Promenade, Straße, Hang.
    Böden und Häuser sind einfache Platzhalter aus dieser Datei (die echten bauen k_boden.py und k_haeuser.py)."""
    W, H = 1280, 960
    base = Image.new("RGBA", (W, H)); top = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(base)
    base.paste(_boden(W, 410, "platz", 3, 0, 230), (0, 230)); base.paste(_boden(120, 232, "kopf", 3, 560, 0), (560, 0))
    base.paste(_boden(W, 80, "pflaster", 4, 0, 640), (0, 640)); base.paste(_boden(W, 140, "asphalt", 4, 0, 720), (0, 720))
    base.paste(_boden(800, 100, "pflaster", 6, 0, 860), (0, 860)); base.paste(_boden(480, 100, "erde", 6, 800, 860), (800, 860))
    d.rectangle([0, 716, W, 721], fill=P.P3, outline=P.P4); d.rectangle([0, 858, W, 862], fill=P.P3, outline=P.P4)
    for k in range(20, W, 64): d.rectangle([k, 789, k + 30, 791], fill=P.LINE)
    d.rectangle([150, 730, 152, 786], fill=P.LINEY); d.rectangle([150, 730, 420, 732], fill=P.LINEY); d.rectangle([418, 730, 420, 786], fill=P.LINEY)      # Bushalt
    for k in range(486, 560, 12): d.rectangle([k, 724, k + 6, 856], fill=P.LINE)                                                                                # Zebrastreifen
    _haus(base, 0, 0, 560, 150, 80, 11); _haus(base, 680, 0, 1280, 130, 100, 12, (246, 232, 200))
    D = []
    add = lambda x, y, art, seed=0, **w: D.append((y, x, art, seed, w))
    # Fassaden und Gasse
    add(40, 150, "bougainvillea", 1, nach=(250, 150), stamm=78, haengt=30); add(960, 130, "bougainvillea", 2, nach=(1190, 130), farbe="orange", stamm=98, haengt=34)
    add(418, 230, "rankgitter", 3, pflanze="jasmin", breite=56, hoehe=56); add(1240, 230, "rankgitter", 4, pflanze="wein", breite=44, hoehe=60)
    add(300, 178, "laterne", 1, typ="wand"); add(522, 182, "laterne", 2, typ="wand", seite=-1); add(860, 168, "laterne", 3, typ="wand"); add(1210, 170, "laterne", 4, typ="wand", seite=-1)
    add(364, 176, "fahne", 2, typ="wand", farben="streifen"); add(900, 231, "brunnen", 1, typ="wand")
    add(110, 238, "topfgruppe", 5, n=5); add(478, 240, "topfgruppe", 6, n=3); add(1020, 238, "topfgruppe", 7, n=4); add(700, 236, "topf", 3, groesse="xl", pflanze="palme", topf="blau")
    add(562, 36, "waescheleine", 1, nach=(678, 46)); add(562, 96, "waescheleine", 2, nach=(678, 88)); add(562, 150, "sonnensegel", 1, ecken=[(564, 146), (676, 140), (678, 214), (562, 222)], farbe="creme")
    add(562, 232, "lichterkette", 1, nach=(678, 236)); add(590, 60, "topf", 9, groesse="g", pflanze="zitrone"); add(660, 120, "blumenkuebel", 2, richtung=90, laenge=50, pflanze="geranie", material="ton")
    add(574, 200, "roller", 4, richtung=270); add(650, 190, "fahrrad", 3)
    # Platz: Brunnen, Bänke, Bäume, Möbel
    add(640, 470, "brunnen", 2, R=32); add(640, 420, "bank", 1); add(640, 540, "bank", 2, richtung=180); add(572, 484, "bank", 3, richtung=90); add(708, 484, "bank", 4, richtung=270)
    add(450, 470, "platane", 1, scheibe="bank"); add(830, 470, "platane", 2, scheibe="bank"); add(450, 610, "platane", 3); add(830, 610, "platane", 4)
    add(540, 430, "laterne", 5); add(740, 430, "laterne", 6); add(540, 590, "laterne", 7, typ="doppel"); add(740, 590, "laterne", 8, typ="doppel")
    add(640, 612, "uhr", 1); add(950, 566, "wegweiser", 2, n=4); add(340, 566, "stadtplan", 1); add(1000, 252, "briefkasten", 1); add(1056, 430, "telefonzelle", 1)
    add(686, 424, "muelleimer", 1); add(596, 546, "muelleimer", 2, typ="trenn"); add(384, 444, "brunnen", 3, typ="trink"); add(540, 384, "wimpelkette", 1, nach=(740, 384), sack=14)
    # Markt links, Straßenkunst rechts
    for i, t in enumerate(("schmuck", "leder", "batik", "hut")): add(52 + i * 80, 478, "stand", 20 + i, typ=t)
    for i, t in enumerate(("bilder", "raeucher", "obst", "blumen")): add(52 + i * 80, 618, "stand", 30 + i, typ=t)
    add(372, 500, "staffelei", 1); add(380, 628, "postkartenstaender", 2)
    add(952, 478, "stand", 9, typ="los"); add(1090, 470, "haendlerdecke", 1, typ="taschen"); add(1166, 478, "haendlerdecke", 2, typ="brillen"); add(1110, 590, "musikerkiste", 1)
    add(1220, 566, "statuensockel", 1, typ="gold"); add(900, 620, "handkarren", 1, typ="melonen"); add(986, 404, "kinderwagen", 2); add(1130, 424, "fahrradstaender", 1, n=5, raeder=3)
    # Promenade
    for i, px in enumerate(range(80, W, 160)): add(px, 696, "palme", i, R=38)
    for i, px in enumerate((160, 480, 800, 1120)): add(px, 690, "bank", 10 + i, richtung=180, typ="eisen")
    for i, px in enumerate((320, 640, 960)): add(px, 704, "laterne", 20 + i, typ="modern", seite=(-1, 1, -1)[i])
    add(210, 690, "muelleimer", 5, typ="korb"); add(870, 690, "muelleimer", 6); add(400, 664, "blumenkuebel", 4, pflanze="lavendel"); add(720, 664, "blumenkuebel", 5, pflanze="blumen", material="kalk")
    for i, (a, b) in enumerate(((20, 140), (430, 480), (566, 1000), (1050, 1260))): add(a, 712, "kettenpfosten", i, nach=(b, 712))
    # Straße
    add(286, 758, "linienbus", 1, richtung=180); add(716, 756, "muellwagen", 1, richtung=180); add(1110, 756, "lieferwagen", 2, richtung=180, offen=True)
    add(640, 830, "taxi", 1); add(730, 830, "taxi", 2); add(930, 830, "polizei", 1); add(1180, 830, "auto", 4); add(200, 830, "auto", 7); add(60, 756, "auto", 9, richtung=180)
    # unten: Abstellplatz und Hang
    add(50, 900, "rollerreihe", 3, n=9); add(250, 906, "fahrradstaender", 2, n=6, raeder=4)
    for i, t in enumerate(("gruen", "gelb", "blau", "iglu")): add(430 + i * 30, 906, "container", i, typ=t, offen=(i == 0))
    for i in range(3): add(580 + i * 34, 930, "fahne", i, farben=("spanien", "streifen", "europa")[i])
    for i in range(3): add(700 + i * 34, 944, "zypresse", i, hoehe=(70, 84, 64)[i])
    add(880, 930, "olive", 2); add(1010, 916, "pinie", 3, R=36); add(1150, 940, "feige", 1); add(1236, 910, "agave", 2, bluete=True); add(946, 900, "oleander", 1); add(1090, 950, "kaktus", 4, typ="saeule")
    hang = np.zeros((H, W), bool); hang[866:, 806:] = True
    D.sort(key=lambda o: (o[0], o[1]))
    streue(base, top, hang, BEWUCHS["fels"][1], 5, 34, rand=16)
    efeu(base, top, np.pad(np.ones((96, 150), bool), ((132, H - 228), (706, W - 856))), 3, dichte=0.8)
    i0 = 0
    # Terrassen kommen in die Reihenfolge nach y: vor allem, was tiefer steht
    ter = [(300, lambda: terrasse(base, top, [(px, py) for py in (290, 346) for px in (70, 130, 190, 250)], "decke", 4, schirm="weinrot", podest=True, kuebel=True)),
           (300, lambda: terrasse(base, top, [(px, py) for py in (292, 344) for px in (760, 816, 872, 928)], "korb", 5, schirm="creme")),
           (310, lambda: terrasse(base, top, [(596, 300), (644, 322), (600, 350)], "fass", 6)), (310, lambda: terrasse(base, top, [(672, 290)], "steh", 7)),
           (320, lambda: terrasse(base, top, [(1110, 306), (1190, 306), (1150, 372)], "lounge", 8, schirme=False))]
    for y0, fn in ter: fn()
    for y, x, art, seed, w in D:
        if art in ("menuetafel",): continue
        ding(base, top, x, y, art, seed, **w)
    for x, y, art, seed, w in ((306, 300, "menuetafel", 1, dict(zeichen="fisch")), (20, 396, "kellnerstation", 1, {}), (300, 356, "heizpilz", 1, {}), (724, 300, "menuetafel", 2, dict(typ="pult")),
                               (980, 330, "menuetafel", 3, dict(typ="staffelei", zeichen="eis")), (1060, 340, "windlicht", 1, dict(typ="gruppe")), (1236, 352, "heizpilz", 2, {}), (1076, 372, "sonnenschirm", 3, dict(typ="tuerkis", R=26)), (1226, 300, "sonnenschirm", 4, dict(typ="tuerkis", offen=False)), (700, 350, "menuetafel", 4, dict(zeichen="krug"))):
        ding(base, top, x, y, art, seed, **w)
    out = Image.alpha_composite(base, top).convert("RGB")
    if zoom != 1: out = out.resize((int(out.width * zoom), int(out.height * zoom)), Image.NEAREST)
    out.save(datei); print(datei, out.size, len(D), "Bausteine")
    return base, top



def liste():
    """Tabelle aller Bausteine (für den Kopfkommentar und die NOTES des Gerüsts)."""
    out = []; g = None
    for n, a in ARTEN.items():
        if a["gruppe"] != g: g = a["gruppe"]; out.append(f"\n  {g}")
        var = "; ".join(f"{k} = {', '.join(str(w) for w in ws)}" for k, ws in a["var"].items())
        out.append(f"    {n:<18} {a['ebene']:<4} {a['feld'][0]}×{a['feld'][1]} {'frei' if a['frei'] else 'fest'}  {a['text']}" + (f"  [Katalog: {var}]" if var else ""))
    return "\n".join(out)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "demo": demo(a[1] if len(a) > 1 else "k_gruen_demo.png", float(a[2]) if len(a) > 2 else 1, a[3] if len(a) > 3 else None)
    elif a and a[0] == "szene": szene(a[1] if len(a) > 1 else "k_gruen_szene.png", float(a[2]) if len(a) > 2 else 1)
    elif a and a[0] == "liste": print(liste())
    else: print(__doc__)
