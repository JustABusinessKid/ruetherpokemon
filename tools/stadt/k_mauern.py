"""Zeichen-Bausteine „Festung und Wahrzeichen“ für die Stadtkarte (Ibiza-Stadt, Dalt Vila).

Reine Zeichenfunktionen auf PIL-Bildern, ohne Wissen über die Lage der Stadt. Aufruf zur Kontrolle aus dem Projektordner:
  python tools/stadt/k_mauern.py demo  datei.png     Musterbogen: alle Bausteine und Varianten, beschriftet
  python tools/stadt/k_mauern.py szene datei.png     ein Stück Stadt nur aus diesen Bausteinen (56 × 42 Felder)
Einbinden:  import sys; sys.path.append('tools/stadt'); import k_mauern as KM     (oder: import tools.stadt.k_mauern as KM)

=== Schnittstelle ===
Einheiten: Pixel. 32 je Feld, 16 je Meter in der Fläche. Höhen in der Ansicht gestaucht wie die Fassaden der Hotelkarte: HM = 5,5 Pixel
je Höhenmeter (eine 20 m hohe Mauer: hoehe = 110). base und top sind zwei RGBA-Bilder gleicher Größe (base unter, top über den Figuren).
Alles schneidet am Bildrand sauber ab und ist je Aufruf fest (gleicher Aufruf, gleiches Bild; auch in jedem Fenster, wenn die Koordinaten
nur um ganze Pixel verschoben sind). Licht von links oben, Schlagschatten nach rechts unten auf base. Blick: Front zeigt zum unteren Rand.

MAUERN (Linienzüge, k_mauern_wand.py)
  mauer(base, top, linie, hoehe, seite='rechts', seed=0, *, art='festung', boeschung=None, bruestung=None, scharten=0, zinnen=False,
        gang=0, bewuchs=0.5, kordon=None, fuss=True)
      linie = [(x, y), …] Außenkante der Mauerkrone; die Wandfläche fällt von dort `hoehe` Pixel senkrecht nach unten ins Bild.
      hoehe = Zahl oder eine je Punkt (Mauer am Hang). seite = Seite der Laufrichtung, auf der es hinuntergeht ('rechts': Linie von links
      nach rechts, Wand zeigt nach unten). Wo die Wand vom Betrachter weg zeigt, erscheint nur die Brüstung von innen.
      art: 'festung' (geböschter Sandstein, Kordongesims, Quader, Eckverstärkung), 'stuetz' (Bruchstein mit Decksteinen), 'kalk' (gekalkt,
      Putz platzt ab), 'alt' (grauer Bruchstein). scharten = Abstand der Kanonenscharten (0 = keine, üblich 96). zinnen = Zinnenkranz.
      gang = Breite des gepflasterten Wehrgangs hinter der Brüstung (0 = keiner; begehbar). bewuchs 0…1 Kapernbüsche in der Wand.
      Fest: Wandfläche und Brüstung (11 Pixel). Begehbar: der Wehrgang.  Beliebig lange Linien (wird in Stücken gezeichnet und gemerkt).
      Bsp.: mauer(base, top, [(0, 300), (640, 300), (800, 220)], [150, 150, 110], 'rechts', seed=4, gang=64, scharten=96)
  bollwerk(base, top, punkte, hoehe, seite='rechts', seed=0, *, scharten=96, tuerme='auto', art='festung', bewuchs=0.5)
      Vieleck der Kronen-Außenkante (offen: beide Enden schließen an die Kurtine an). Plattform aus Sandsteinplatten (begehbar), Mauer
      ringsum mit Scharten, Wachttürmchen an der schärfsten Spitze (tuerme: 'auto', Liste von Punktnummern, None).
      Bsp.: bollwerk(base, top, [(960, 620), (900, 704), (1160, 890), (1420, 704), (1360, 620)], 170, seed=2)
      Strecken, die im Bild genau senkrecht laufen, zeigen nur einen schmalen Streifen Wand (Blick von vorn oben).
  wehrgang(base, top, linie, breite, seite='rechts', seed=0, *, art='festung', scharten=0)     nur Brüstung und Pflaster (begehbar)
  stuetzmauer(base, top, linie, hoehe, seite='rechts', seed=0, *, art='stuetz', bewuchs=0.8)   art: 'stuetz', 'kalk', 'alt'
  rampe(base, top, x0, y0, x1, y1, breite, hoehe, seed=0, *, art='stuetz', bruestung=6)
      gepflasterte Rampe vom Fuß (x0, y0) hinauf nach (x1, y1); Stützmauern wachsen von 0 auf hoehe. Begehbar zwischen den Brüstungen.
  wachtturm(base, top, x, y, seed=0)            Garita an einer Mauerspitze; (x, y) = Ecke der Kronen-Außenkante. 1 Feld, fest, Kuppel auf top.
  mauerrest(base, top, x, y, laenge, seed=0)    Rest einer alten Mauer; (x, y) = linker Fuß, laenge Pixel breit, 1 Feld tief, fest.
FLÄCHENFÜLLER (Maske = numpy bool in Bildgröße; ursprung = Weltpixel der linken oberen Bildecke, damit Kacheln aneinanderpassen)
  wehrpflaster(base, maske, seed=0, hoehe=None, ursprung=(0, 0))    Sandsteinplatten der Mauerkrone, begehbar
  boeschung(base, maske, seed=0, hoehe=None, ursprung=(0, 0))       trockene Böschung vor der Mauer; hoehe (Feld) zeichnet Höhenlinien
  graben(base, maske, seed=0, hoehe=None, ursprung=(0, 0))          trockener Graben, dunkler Rand ringsum
TORE (k_mauern_tor.py; sitzen auf einer Mauer, die von links nach rechts läuft und nach unten zeigt)
  tor(base, top, x, y, hoehe, art='taules', seed=0, *, bruestung=11, zu=False) -> (x0, y0, x1, y1) des Durchgangs oder None
      (x, y) = Mitte an der Außenkante der Mauerkrone, Schwelle bei y + hoehe. art (Breite Torbau / Öffnung in Pixeln):
      'taules' 224/64 Portal de ses Taules mit Wappen, Inschrift und zwei Statuen in Nischen · 'nou' 144/56 Portal Nou, Rundbogen ·
      'pforte' 56/24 Holztür, immer zu · 'tunnel' 72/36 rohes Mundloch · 'kasematte' 104/64 Ziegelbogen mit Gitter.
      Offene Tore: Durchgang so breit wie die Öffnung, unter der Mauer bis hinter die Brüstung; die Mauer darüber liegt auf top (Tunnel).
      hoehe mindestens 90 (taules: ab 150 mit großem Wappen).  Bsp.: tor(base, top, 420, 620, 170, 'taules', seed=1)
  zugbruecke(base, top, x, y, breite=64, laenge=96, seed=0, ketten=True)    (x, y) = Mitte der Torschwelle; begehbar, Ketten auf top
DINGE (k_mauern_dinge.py; (x, y) = Fuß bzw. Mitte, alle fest)
  kanone(base, top, x, y, richtung=90, art='bronze', seed=0)     richtung in Grad (0 rechts, 90 unten); art 'bronze' | 'eisen'; 2 × 1 Felder
  kugelstapel(base, top, x, y, n=3, seed=0)                      n = 2…4 Kugeln Kantenlänge
  fahnenmast(base, top, x, y, fahne='streifen', hoehe=78, seed=0)   fahne 'streifen' | 'rot' | 'blauweiss' | 'weiss' | None; Mast auf top
  infotafel(base, top, x, y, art='pult', seed=0)                 'pult' | 'tafel'
  fernrohr(base, top, x, y, seed=0)                              Münzfernrohr (seed 0 blau, 1 rot)
  brunnen(base, top, x, y, art='rund', seed=0)                   'rund' 3 × 2 Felder | 'wand' 1 Feld | 'zisterne' 1 Feld; (x, y) = Mitte unten
  sonnenuhr(base, top, x, y, art='sockel', seed=0)               'sockel' | 'wand' (Tafel für eine Hauswand)
  standbild(base, top, x, y, art='torso', seed=0)                römische Marmorstatue auf Sockel, 'torso' | 'kopf'
  obelisk(base, top, x, y, seed=0)       Korsaren-Denkmal am Hafen; (x, y) = linke obere Ecke der Grundfläche 3 × 3 Felder
  denkmal(base, top, x, y, seed=0)       Denkmal an der Vara de Rey; (x, y) = linke obere Ecke der Grundfläche 5 × 4 Felder
WAHRZEICHEN (k_mauern_bauten.py; Kiste (x, y, w, h) = Grundfläche, fest; was nach oben über die Kiste ragt, liegt auf top)
  kathedrale(base, top, x, y, w=704, h=416, seed=0) -> {'tuer': (x, y)}     22 × 13 Felder; untere 20 % = Vorplatz (nur die Stufen gezeichnet)
  burg(base, top, x, y, w=640, h=512, seed=0)                               20 × 16 Felder, mit Baugerüst und Baustelle im Hof
  bischofspalast(base, top, x, y, w=384, h=256, seed=0) -> {'tuer': (x, y)} 12 × 8 Felder, ummauerter Hof links vorn
HILFEN
  fest(groesse, baustein, *args, **kw) -> numpy bool     wo ein Baustein base deckt (ohne Schatten), als Hilfe für das Kollisionsraster
  KATALOG = {'name': funktion}                           alle Bausteine, Varianten als eigene Einträge ('tor_nou', 'mauer_kalk' …)
  HM, FELD, PPM                                          5.5, 32, 16

Erfunden (nicht nach Maß der echten Bauten): Wappen (frei, viergeteilt), Inschriften (nur Striche), Aufteilung der Kathedrale und der Burg,
das Baugerüst samt Baustelle, die Fahnen, das Fernrohr, Zisterne und Wandbrunnen. Nachempfunden: Sandstein mit Kordon und Böschung,
Garitas, das Portal de ses Taules mit den zwei kopflosen Statuen und der Zugbrücke, Obelisk am Hafen, Denkmal mit General.

Für `bau` und die Viertel:
- Die Wand deckt unter der Kronenlinie `hoehe` Pixel Boden zu: Diese Felder sind fest (fest(...) liefert die Maske). Der Wehrgang und die
  Plattform des Bollwerks bleiben begehbar, ebenso der Durchgang offener Tore (Rechteck von tor()), Zugbrücke und Rampe.
- Reihenfolge: erst Böden, dann Graben/Böschung, Kurtinen, Bollwerke, Tore (über die Mauer), Zugbrücke, Rampe, zuletzt Dinge.
- Flächenfüller und Mauern passen über Kachelgrenzen, wenn `ursprung` bzw. die Koordinaten nur um ganze Pixel verschoben sind
  (geprüft: vier verschobene Fenster gegen das ganze Bild, kein Pixel Unterschied). Masken gelten am Bildrand als fortgesetzt.
- Tore sind immer von vorn gezeichnet; in schrägen oder abgewandten Mauerstücken gibt es keins. Über einem offenen Tor liegt die Mauer
  samt Brüstung auf top: Wer oben auf dem Wehrgang über das Tor läuft, ist auf der Breite der Öffnung verdeckt.
- Wahrzeichen in anderer Größe: w und h frei wählbar (Musterbogen zeigt je eine kleinere Fassung); Höhen bleiben fest.
Offen: nichts davon ist im Spiel oder auf der echten Stadtgeometrie geprüft, nur auf Musterbogen und Szene. Pillow warnt bei
tools/ibiza/sprites.py (fromarray mit mode); das betrifft die Hotel-Werkzeuge, nicht diese Dateien.
"""
import functools, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw

_H = str(pathlib.Path(__file__).resolve().parent)
if _H not in sys.path: sys.path.append(_H)
import k_mauern_kern as K
from k_mauern_kern import HM, FELD, PPM
from k_mauern_wand import mauer, bollwerk, wehrgang, stuetzmauer, rampe, wachtturm, mauerrest, wehrpflaster, boeschung, graben
from k_mauern_tor import tor, zugbruecke
from k_mauern_dinge import kanone, kugelstapel, fahnenmast, infotafel, fernrohr, brunnen, sonnenuhr, standbild, obelisk, denkmal
from k_mauern_bauten import kathedrale, burg, bischofspalast

_p = functools.partial
KATALOG = {
    "mauer": mauer, "mauer_stuetz": _p(mauer, art="stuetz"), "mauer_kalk": _p(mauer, art="kalk"), "mauer_alt": _p(mauer, art="alt"),
    "mauer_zinnen": _p(mauer, art="alt", zinnen=True), "bollwerk": bollwerk, "wehrgang": wehrgang, "stuetzmauer": stuetzmauer,
    "rampe": rampe, "wachtturm": wachtturm, "mauerrest": mauerrest,
    "wehrpflaster": wehrpflaster, "boeschung": boeschung, "graben": graben,
    "tor": tor, "tor_taules": _p(tor, art="taules"), "tor_nou": _p(tor, art="nou"), "tor_pforte": _p(tor, art="pforte"),
    "tor_tunnel": _p(tor, art="tunnel"), "tor_kasematte": _p(tor, art="kasematte"), "zugbruecke": zugbruecke,
    "kanone": kanone, "kanone_bronze": _p(kanone, art="bronze"), "kanone_eisen": _p(kanone, art="eisen"), "kugelstapel": kugelstapel,
    "fahnenmast": fahnenmast, "infotafel": infotafel, "infotafel_pult": _p(infotafel, art="pult"), "infotafel_tafel": _p(infotafel, art="tafel"),
    "fernrohr": fernrohr, "brunnen": brunnen, "brunnen_rund": _p(brunnen, art="rund"), "brunnen_wand": _p(brunnen, art="wand"),
    "brunnen_zisterne": _p(brunnen, art="zisterne"), "sonnenuhr": sonnenuhr, "sonnenuhr_sockel": _p(sonnenuhr, art="sockel"),
    "sonnenuhr_wand": _p(sonnenuhr, art="wand"), "standbild": standbild, "obelisk": obelisk, "denkmal": denkmal,
    "kathedrale": kathedrale, "burg": burg, "bischofspalast": bischofspalast,
}


def fest(groesse, baustein, *args, **kw):
    """Wo ein Baustein base deckt (ohne Schatten): numpy bool in Bildgröße. Bei offenen Toren zählt der Durchgang mit (ihn gibt tor() zurück)."""
    b = Image.new("RGBA", groesse); t = Image.new("RGBA", groesse)
    alt = K.SCHATTEN; K.SCHATTEN = False
    try: baustein(b, t, *args, **kw)
    finally: K.SCHATTEN = alt
    return np.asarray(b)[..., 3] > 0


def _blatt(w, h):
    return Image.new("RGBA", (w, h), (0, 0, 0, 255)), Image.new("RGBA", (w, h))


def demo(datei):
    """Musterbogen mit allen Bausteinen und Varianten."""
    W, H = 2560, 3130
    base, top = _blatt(W, H)
    ganz = np.zeros((H, W), bool); m = ganz.copy(); m[:1500] = True
    boeschung(base, m, 1)
    m = ganz.copy(); m[1500:] = True
    wehrpflaster(base, m, 1)
    T = []                                                    # Beschriftungen
    t = lambda x, y, s: T.append((x, y, s))
    # ---- Mauern
    mauer(base, top, [(40, 150), (600, 150)], 150, "rechts", 1, gang=64, scharten=96); t(40, 40, "mauer art='festung', gang=64, scharten=96, hoehe=150")
    mauer(base, top, [(680, 250), (900, 250), (1000, 190), (1000, 70), (760, 60), (680, 120), (680, 250)], [120, 120, 100, 80, 80, 100, 120], "rechts", 2, gang=30)
    t(680, 20, "mauer geschlossen, Höhe je Punkt: Front, Seite, Rückseite")
    stuetzmauer(base, top, [(1120, 110), (1400, 110), (1460, 170)], 44, "rechts", 3); t(1120, 70, "stuetzmauer art='stuetz'")
    stuetzmauer(base, top, [(1120, 240), (1460, 240)], 36, "rechts", 4, art="kalk"); t(1120, 205, "stuetzmauer art='kalk'")
    stuetzmauer(base, top, [(1120, 350), (1460, 350)], 50, "rechts", 5, art="alt"); t(1120, 315, "stuetzmauer art='alt'")
    mauer(base, top, [(1540, 130), (1900, 130)], 70, "rechts", 6, art="alt", zinnen=True, gang=24); t(1540, 70, "mauer art='alt', zinnen=True, gang=24")
    mauer(base, top, [(1540, 330), (1900, 330)], [10, 90], "rechts", 7, bewuchs=1.0); t(1540, 270, "mauer hoehe=[10, 90], bewuchs=1")
    wehrgang(base, top, [(1980, 110), (2300, 110), (2380, 190)], 40, "rechts", 8, scharten=96); t(1980, 60, "wehrgang breite=40, scharten=96")
    mauerrest(base, top, 1990, 330, 150, 3); mauerrest(base, top, 2200, 330, 80, 5); t(1980, 270, "mauerrest laenge=150 / 80")
    m = ganz.copy(); m[400:470, 1980:2180] = True; graben(base, m, 2); t(1980, 380, "graben (Maske)")
    t(2200, 380, "boeschung (Maske, Grund hier)")
    # ---- Bollwerk mit Geschütz
    bol = [(60, 640), (20, 730), (300, 930), (620, 730), (580, 640)]
    mauer(base, top, [(0, 640), (60, 640)], 150, "rechts", 1, gang=64); mauer(base, top, [(580, 640), (700, 640)], 150, "rechts", 1, gang=64)
    bollwerk(base, top, bol, 150, "rechts", 2); t(40, 560, "bollwerk (Plattform, Scharten, wachtturm an der Spitze) mit kanone, kugelstapel, fahnenmast, fernrohr, infotafel")
    kanone(base, top, 150, 770, 120, "bronze", 0); kanone(base, top, 235, 830, 120, "eisen", 1); kanone(base, top, 440, 800, 62, "bronze", 2)
    kugelstapel(base, top, 190, 760, 3); kugelstapel(base, top, 420, 760, 4); fahnenmast(base, top, 320, 720, "streifen")
    fernrohr(base, top, 500, 730, 0); infotafel(base, top, 380, 700, "pult")
    wachtturm(base, top, 800, 700, 0); t(760, 720, "wachtturm")
    rampe(base, top, 900, 1040, 900, 760, 64, 50, 7); t(860, 1060, "rampe (gerade)")
    rampe(base, top, 1000, 1000, 1300, 880, 64, 60, 8); t(1080, 1020, "rampe (schräg), hoehe=60")
    # ---- Tore
    mauer(base, top, [(1400, 640), (2560, 640)], 150, "rechts", 1, gang=64)
    for k, (x, a) in enumerate(((1540, "taules"), (1780, "nou"), (1930, "pforte"), (2040, "tunnel"), (2170, "kasematte"))):
        tor(base, top, x, 640, 150, a, k + 1); t(x - 40, 800, f"tor '{a}'")
    tor(base, top, 2400, 640, 150, "nou", 6, zu=True); t(2340, 800, "tor 'nou', zu=True")
    m = ganz.copy(); m[820:900, 1400:1700] = True; graben(base, m, 3)
    zugbruecke(base, top, 1540, 790, 64, 110, 1); t(1600, 880, "zugbruecke über graben")
    mauer(base, top, [(1400, 1100), (2560, 1100)], 90, "rechts", 2, gang=40)
    for k, (x, a) in enumerate(((1540, "taules"), (1780, "nou"), (1930, "pforte"), (2040, "tunnel"), (2170, "kasematte"))):
        tor(base, top, x, 1100, 90, a, k + 11)
    t(1420, 1010, "dieselben Tore in einer niedrigen Mauer (hoehe=90)")
    m = ganz.copy(); m[1260:1440, 60:520] = True; wehrpflaster(base, m, 5); t(60, 1235, "wehrpflaster (Maske)")
    # ---- Dinge
    y = 1640
    for k, g in enumerate((0, 45, 90, 135, 180, 225, 270, 315)):
        kanone(base, top, 80 + k * 100, y, g, "bronze" if k % 2 == 0 else "eisen", k)
    t(40, y - 80, "kanone richtung=0…315, 'bronze' / 'eisen'")
    for n in (2, 3, 4): kugelstapel(base, top, 880 + n * 50, y + 10, n)
    t(940, y - 80, "kugelstapel n=2, 3, 4")
    for k, f in enumerate(("streifen", "rot", "blauweiss", "weiss", None)): fahnenmast(base, top, 1220 + k * 60, y + 20, f, 78, k)
    t(1200, y - 100, "fahnenmast 'streifen', 'rot', 'blauweiss', 'weiss', None")
    infotafel(base, top, 1580, y + 20, "pult"); infotafel(base, top, 1640, y + 20, "tafel"); t(1550, y - 60, "infotafel 'pult', 'tafel'")
    fernrohr(base, top, 1760, y + 20, 0); fernrohr(base, top, 1810, y + 20, 1); t(1730, y - 60, "fernrohr")
    brunnen(base, top, 1960, y + 30, "rund"); brunnen(base, top, 2080, y + 30, "wand"); brunnen(base, top, 2150, y + 30, "zisterne"); t(1900, y - 100, "brunnen 'rund', 'wand', 'zisterne'")
    sonnenuhr(base, top, 2250, y + 30, "sockel"); sonnenuhr(base, top, 2310, y + 30, "wand"); t(2220, y - 60, "sonnenuhr")
    standbild(base, top, 2400, y + 30, "torso"); standbild(base, top, 2450, y + 30, "kopf"); t(2380, y - 60, "standbild")
    obelisk(base, top, 80, 1900); t(60, 2010, "obelisk (3 × 3 Felder)")
    denkmal(base, top, 300, 1880); t(300, 2020, "denkmal (5 × 4 Felder)")
    # ---- Wahrzeichen
    bischofspalast(base, top, 620, 1800); t(620, 2070, "bischofspalast (12 × 8 Felder)")
    kathedrale(base, top, 1120, 1790); t(1120, 2220, "kathedrale (22 × 13 Felder)")
    burg(base, top, 1880, 1900); t(1880, 2430, "burg (20 × 16 Felder)")
    kathedrale(base, top, 60, 2560, 576, 352, 1); t(60, 2930, "kathedrale w=576, h=352 (18 × 11 Felder)")
    burg(base, top, 760, 2600, 480, 400, 1); t(760, 3020, "burg w=480, h=400 (15 × 12,5 Felder)")
    bischofspalast(base, top, 1340, 2700, 448, 256, 1); t(1340, 2975, "bischofspalast w=448 (14 × 8 Felder)")
    im = Image.alpha_composite(base, top).convert("RGB")
    d = ImageDraw.Draw(im)
    K.text(d, -99, -99, "")                                    # lädt die Schrift
    for x, y, s in T:
        w = d.textlength(s, font=K._FONT)
        d.rectangle([x - 3, y - 2, x + w + 3, y + 15], fill=(244, 232, 200))
        K.text(d, x, y, s)
    im.save(datei)
    return im


def szene(datei=None, W=1792, H=1344):
    """Ein Stück Dalt Vila nur aus diesen Bausteinen: oben die Hochfläche mit Kathedrale, Bischofspalast und Burg, davor Kurtine und Bollwerk,
    Portal de ses Taules mit Zugbrücke über den Graben und Rampe, unten ein Platz mit Obelisk, Denkmal und Brunnen."""
    base, top = _blatt(W, H)
    yk, Hm = 620, 170                                         # Kronenlinie und Mauerhöhe
    ganz = np.zeros((H, W), bool)
    m = ganz.copy(); m[:yk] = True; wehrpflaster(base, m, 1)
    m = ganz.copy(); m[yk:1170] = True; boeschung(base, m, 1)
    Y, X = np.mgrid[1170:H, 0:W]
    K.setze(base, Image.fromarray(K.kopfstein_rgb(X, Y, 4)).convert("RGBA"), 0, 1170)
    m = ganz.copy(); m[yk + Hm + 4:yk + Hm + 92, 0:900] = True; graben(base, m, 2)
    # ---- Hochfläche
    kathedrale(base, top, 60, 110, 640, 380, 0)
    bischofspalast(base, top, 760, 250, 352, 236, 0)
    burg(base, top, 1180, 30, 560, 450, 0)
    brunnen(base, top, 800, 580, "zisterne"); sonnenuhr(base, top, 1130, 560, "sockel")
    for x in (724, 1140): K.krone(top, x, 180 if x < 1000 else 200, x, 26, "pine")
    for x, y in ((40, 560), (1150, 520)): standbild(base, top, x, y, "torso" if x < 100 else "kopf")
    # ---- Kurtine, Bollwerk, Tore
    mauer(base, top, [(0, yk), (960, yk)], Hm, "rechts", 1, gang=80, scharten=0)
    mauer(base, top, [(1360, yk), (W, yk)], Hm, "rechts", 3, gang=80, scharten=96)
    bol = [(960, yk), (900, yk + 84), (1160, yk + 270), (1420, yk + 84), (1360, yk)]
    bollwerk(base, top, bol, Hm, "rechts", 2)
    tor(base, top, 420, yk, Hm, "taules", 1)
    tor(base, top, 150, yk, Hm, "tunnel", 2); tor(base, top, 740, yk, Hm, "pforte", 3); tor(base, top, 1600, yk, Hm, "kasematte", 4)
    zugbruecke(base, top, 420, yk + Hm, 64, 100, 1)
    rampe(base, top, 420, 1180, 420, yk + Hm + 104, 64, 46, 5)
    # ---- auf dem Bollwerk
    kanone(base, top, 1010, yk + 110, 135, "bronze", 0); kanone(base, top, 1090, yk + 166, 125, "eisen", 1)
    kanone(base, top, 1240, yk + 160, 58, "bronze", 2); kanone(base, top, 1320, yk + 105, 50, "eisen", 3)
    kugelstapel(base, top, 1050, yk + 96, 3); kugelstapel(base, top, 1290, yk + 86, 4)
    fahnenmast(base, top, 1160, yk + 60, "streifen"); fernrohr(base, top, 1200, yk + 205, 0); fernrohr(base, top, 1125, yk + 205, 1)
    infotafel(base, top, 1160, yk + 130, "pult"); infotafel(base, top, 1010, yk - 30, "tafel")
    fahnenmast(base, top, 560, yk - 20, "blauweiss", 78, 2); fahnenmast(base, top, 280, yk - 20, "rot", 78, 3)
    # ---- unten: Platz, Stützmauern, Denkmäler
    stuetzmauer(base, top, [(0, 1130), (380, 1130)], 44, "rechts", 6); stuetzmauer(base, top, [(460, 1130), (860, 1130)], 44, "rechts", 7)
    stuetzmauer(base, top, [(1500, 1120), (W, 1120)], 52, "rechts", 8, art="kalk")
    mauerrest(base, top, 1010, 1150, 200, 4); mauerrest(base, top, 1270, 1140, 90, 6)
    obelisk(base, top, 120, 1215); denkmal(base, top, 1180, 1200); brunnen(base, top, 700, 1300, "rund"); brunnen(base, top, 1560, 1250, "wand")
    for k, (x, y, r, kind) in enumerate(((120, 1010, 30, "pine"), (660, 1000, 24, "olive"), (880, 1060, 28, "pine"), (1480, 1010, 26, "olive"), (1700, 960, 32, "pine"), (1620, 1040, 20, "olive"))):
        ImageDraw.Draw(base).ellipse([x - 3, y - 2, x + 3, y + 3], fill=K.P.TRUNK1, outline=K.INK); K.krone(top, x, y - r // 2, k, r, kind)
    im = Image.alpha_composite(base, top).convert("RGB")
    if datei: im.save(datei)
    return base, top


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == "demo": demo(a[1]); print(a[1])
    elif len(a) == 2 and a[0] == "szene": szene(a[1]); print(a[1])
    else: print(__doc__.split("=== Schnittstelle ===")[0])
