"""Zeichen-Bausteine „Böden und Wasser“ der Stadtkarte (Ibiza-Stadt): reine Zeichenfunktionen auf PIL-Bildern,
ohne Wissen über die Lage der Stadt. Pixelkunst ohne Weichzeichner, feste Palette (tools/ibiza/pal.py, tools/stadt/pal_boden.py),
Licht von links oben, Schatten fallen nach rechts unten (wie auf der Hotelkarte). Gleicher Aufruf, gleiches Bild.

SCHNITTSTELLE
=============
Einheiten: Pixel. 32 Pixel je Feld (FELD), 16 Pixel je Meter (PPM). Alle Böden liegen auf `base` (unter den Figuren);
`top` wird von keinem dieser Bausteine bemalt, steht aber in jeder Signatur, damit alle k_*-Bausteine gleich aufgerufen werden.
Alles hier bleibt begehbar, außer Wasser (wasser, meer, flachwasser) und der Kaiwand, die `kaikante` ins Wasser zeichnet.
Ränder: Jede Funktion schneidet am Bildrand ab; nichts außerhalb des Bildes wird vorausgesetzt.

A) Flächenfüller (Maske = numpy bool in Bildgröße; `base` PIL-Bild RGBA oder numpy-Feld [h, w, 4])
   fuelle(base, maske, klasse, seed=0, hoehe=None, ox=0, oy=0, **opt)
       klasse: eine aus KLASSEN (die 13 des Plans: wasser, kai, promenade, gasse, platz, treppe, rampe, strasse, mauerkrone,
       hof, gruen, hang, fels) oder eine der Zusatzarten in FUELLER (meer, flachwasser, gasse_steil, treppengasse, festung,
       bollwerk, erde, gras, macchia, geroell, boeschung, promenade_welle, promenade_karo, platz_grau, platz_rot).
       hoehe: Höhenkarte in Metern je Pixel (numpy float, Bildgröße). Daraus: Steigrichtung von treppe, rampe, treppengasse,
       gasse_steil und boeschung je zusammenhängender Fläche, Geländekanten in hang und fels.
       ox, oy: Weltpixel der linken oberen Bildecke. Muster hängen an Weltpixeln, Bildstücke schließen so nahtlos an.
       opt: auf='oben'|'unten'|'links'|'rechts' (Steigrichtung festlegen statt aus hoehe), tritt=8 (Stufentiefe px),
            stufe=0.17 (Stufenhöhe m), material='stein'|'sand', rinne=True (Mittelrinne gerader Gassen, 26–88 px breit),
            tiefe=Feld (px bis zum Ufer, für Wasser über Fenstergrenzen), land=Maske (was Schatten aufs Wasser wirft),
            kaischatten=22 (px), rand=Feld (px bis zur nächsten fremden Klasse; spart das Abstandsfeld je Aufruf).
       Das Hafenbecken (wasser) ist am Kai gleich tief und wird nach außen dunkler; das helle Band und der Schaum am Naturufer
       und die Kaiwand kommen aus uebergaenge. meer und flachwasser malen ihre Brandung selbst.
       Beispiel: fuelle(base, klassen == 3, 'gasse', seed=7, hoehe=H, ox=px0, oy=py0)
   boden(base, klassen, namen, seed=0, hoehe=None, ox=0, oy=0, schatten=True, tiefe=None)
       Alles auf einmal: jede Klasse füllen, Übergänge, Geländeschatten. klassen = Zahlenfeld (h, w), namen = {zahl: 'klasse'};
       Zahlen ohne Namen (Gebäude, Mauern) bleiben unberührt, gelten aber als Land (werfen Schatten aufs Wasser).
       tiefe: px bis zum Ufer je Pixel. Ohne Angabe aus dem Fenster selbst berechnet; ein Fenster ganz ohne Ufer gilt als tief.
       Wer die Karte in Stücken backt, gibt tiefe aus dem ganzen Plan mit (Abstandsfeld des Wassers, auf Pixel gezogen),
       sonst springt die Wassertiefe an den Stückgrenzen.
       Nahtlos in Stücken: Fenster mit 64 px (2 Felder) Rand rechnen und den Rand abschneiden (geprüft in `pruef`).
       Rechenzeit: rund 2 s Rechnerzeit je Megapixel, wenn jede Klasse vorkommt (60 × 45 Felder: etwa 5 s).
       Beispiel: boden(base, K, {0: 'wasser', 1: 'kai', 2: 'gasse'}, seed=1, hoehe=H, ox=px0, oy=py0)
   uebergaenge(base, klassen, namen, seed=0, ox=0, oy=0)
       Kanten zwischen allen Klassen: Kaikante mit Deckstein und Kaiwand (Wasser unterhalb), Felsufer mit Schaum,
       Bordstein und Rinnstein an jeder Straße, Randreihen an Platz und Promenade, Grasnarbe, Erdsaum, Felskante.
   hoehenschatten(base, hoehe, maske=None, ab=1.2, pro_meter=8.8, laenge=48)
       Schlagschatten an Geländestufen (Abfall mindestens `ab` Meter), Länge `pro_meter` Pixel je Meter Abfall.
   hochziehen(raster, namen, f=32, ox=0, oy=0, seed=0) -> Zahlenfeld in Pixeln
       Grobes Klassenraster (eine Zahl je Feld) auf Pixel ziehen: Ränder zwischen Naturklassen und am Naturufer werden weich
       und leicht verrauscht (wie ground.classes), alles Gebaute bleibt gerade. Für nahtlose Stücke mit 2 Feldern Rand rechnen.
   streue(base, maske, art, dichte=0.3, seed=0, ox=0, oy=0)
       Kleinkram über eine Fläche streuen: art = moos (nur nah am Rand der Maske, also am Fuß der Wände), laub, bluete,
       nadeln, fleck, riss.  Beispiel: streue(base, klassen == 3, 'moos', 0.5, seed=3)
   schatte(base, maske)   Fläche im Schatten abdunkeln (derselbe Schattenton wie tools/ibiza/render.shade).

B) Bausteine: funktion(base, top, x, y, …, seed=0) zeichnet an Pixelposition (x, y).
   Flächige Bausteine: (x, y) = linke obere Ecke, Größe w × h in Pixeln (Grundfläche w/32 × h/32 Felder). Alle begehbar.
     flaeche(base, top, x, y, w, h, klasse, seed=0, **opt)      Rechteck mit einer Bodenklasse füllen
     treppe(base, top, x, y, w=64, h=96, auf='oben', tritt=8, stufe=0.17, material='stein', wange=True, schacht=False, seed=0)
         Treppenlauf; auf = Seite, zu der es hinaufgeht. schacht=True: zwischen Stützwänden, der Wandschatten wächst mit der Tiefe.
     wendung(base, top, x, y, w=96, h=96, erst='oben', dann='rechts', breite=40, …)   Viertelwendung mit Podest in der Ecke
     kehre(base, top, x, y, w=96, h=112, erst='oben', …)                             zwei Läufe nebeneinander, Podest am Ende
     podest(base, top, x, y, w=40, h=40, material='stein', seed=0)
     rampe(base, top, x, y, w=64, h=128, auf='oben', material='stein', seed=0)       Gefälle-Schraffur: Pflaster im Winkel, Spitze bergauf
     treppengasse(base, top, x, y, w=96, h=192, auf='oben', tritt=24, seed=0)        Stufen aus Kopfstein über die ganze Breite
     zebra(base, top, x, y, w=64, h=96, fahrt='h', seed=0)        Überweg; fahrt = Fahrtrichtung der Straße (h waagerecht)
     band(base, top, x, y, w=192, h=8, art='ocker'|'grau'|'rot', seed=0)   Schmuckband aus Stein für Plätze
   Linien: (x, y) = Anfang (links bzw. oben), laenge in Pixeln, lage 'h' oder 'v'.
     kaikante(base, top, x, y, laenge=128, seite='unten', seed=0)     Deckstein und Kaiwand; seite = wo das Wasser liegt.
         Die Wand (10 px) steht im Wasser und ist nicht begehbar, der Deckstein (6 px) schon.
     bordstein(base, top, x, y, laenge=128, seite='unten', seed=0)    Bordstein mit Rinnstein; seite = wo die Fahrbahn liegt
     rinnstein(base, top, x, y, laenge=128, lage='h', seed=0)         flache Rinne aus Stein (Gassenmitte, Platzrand)
     markierung(base, top, x, y, laenge=128, lage='h', art='mitte'|'rand'|'halt'|'gelb', seed=0)
   Punktförmige Bausteine: (x, y) = Mitte. Alle flach und begehbar.
     poller_sockel(base, top, x, y, seed=0)            Steinsockel mit Eisenplatte, 14 × 14 px (der Poller selbst kommt von k_hafen)
     kanaldeckel(base, top, x, y, art='rund'|'eckig'|'klein', seed=0)
     gitter(base, top, x, y, lage='h', seed=0)         Abflussgitter 18 × 8 px
     rosette(base, top, x, y, r=40, seed=0)            Pflasterkreis mit Windrose für die Platzmitte
     fleck(base, top, x, y, r=10, art='oel'|'nass'|'rost'|'hell', seed=0)
     riss(base, top, x, y, laenge=40, winkel=0.6, seed=0)
     moos(base, top, x, y, r=12, seed=0)               wächst zuerst in den Fugen (den dunkleren Pixeln)
     laub(base, top, x, y, r=14, art='laub'|'bluete'|'nadeln', seed=0)

C) KATALOG = {'name': funktion}: alle Bausteine mit Varianten, aufrufbar als KATALOG['treppe_oben'](base, top, x, y);
   Größen lassen sich überschreiben (w=…, h=…). MASS[name] = (Breite, Höhe, Anker 'lo' oder 'm', Untergrund im Musterbogen).

Aufruf:  python tools/stadt/k_boden.py demo datei.png     Musterbogen aller Füller, Bausteine und Übergänge
         python tools/stadt/k_boden.py szene datei.png    ein Stück Stadt (40 × 30 Felder) nur aus diesen Bausteinen
         python tools/stadt/k_boden.py pruef              Selbstprüfung: wiederholbar, nahtlos in Stücken, jeder Baustein am Bildrand
"""
import contextlib, functools, importlib.util, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

_HIER = pathlib.Path(__file__).resolve().parent


def _lade(name, pfad):
    """Modul aus fester Datei laden (tools/ibiza/pal.py und ein tools/stadt/pal.py hießen sonst beide `pal`)."""
    spec = importlib.util.spec_from_file_location(name, pfad)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


N = _lade("ibiza_noise", _HIER.parent / "ibiza" / "noise.py")
P = _lade("ibiza_pal", _HIER.parent / "ibiza" / "pal.py")
B = _lade("stadt_pal_boden", _HIER / "pal_boden.py")



def _hash2(X, Y, seed=0):
    """Wie noise.hash2 (dieselben Werte), aber in 32-Bit-Rechnung: rund dreimal so schnell. Gilt nur für diese Kopie des Moduls."""
    with np.errstate(over="ignore"):                                          # Überlauf ist gewollt (Rechnung modulo 2^32)
        n = np.asarray(X).astype(np.uint32) * np.uint32(374761393) + np.asarray(Y).astype(np.uint32) * np.uint32(668265263) + np.uint32((int(seed) * 1442695041) & 0xFFFFFFFF)
        n = (n ^ (n >> np.uint32(13))) * np.uint32(1274126177)
    n = n ^ (n >> np.uint32(16))
    return (n & np.uint32(0xFFFFFF)) / 16777216.0


_hash_alt, N.hash2 = N.hash2, _hash2
FELD, PPM = 32, 16
URSPRUNG = [0, 0]          # Weltpixel der linken oberen Bildecke. render.zeichne setzt es je Fenster: Kleinkram (Deckel, Fleck, Riss, Moos, Laub, Podest,
                           # Treppe, Rampe) würfelt damit nach Weltpixeln und sieht in jedem Fenster gleich aus (sonst Nähte zwischen den Backblöcken)
KLASSEN = ("wasser", "kai", "promenade", "gasse", "platz", "treppe", "rampe", "strasse", "mauerkrone", "hof", "gruen", "hang", "fels")
NASS = {"wasser", "meer", "flachwasser"}
NATUR = {"gruen", "hang", "fels", "erde", "gras", "macchia", "geroell", "boeschung"}
RICHT = {"oben": 0, "rechts": 1, "unten": 2, "links": 3}
GEGEN = {"oben": "unten", "unten": "oben", "links": "rechts", "rechts": "links"}
ASPHALT = [P.A0, P.A1, P.A2, P.A3, (46, 49, 54)]
RASEN = [P.G0, P.G1, P.G2, P.G3, P.G4]


# ---------------------------------------------------------------- Helfer
class _Feld:
    """PIL-Bild als numpy-Feld bearbeiten; schreibt beim Verlassen zurück. Ein numpy-Feld wird direkt bearbeitet."""
    def __init__(s, bild): s.bild = bild
    def __enter__(s):
        s.a = s.bild if isinstance(s.bild, np.ndarray) else np.array(s.bild)
        return s.a
    def __exit__(s, *e):
        if s.a is not s.bild: s.bild.paste(Image.fromarray(s.a))


@contextlib.contextmanager
def _fenster(bild, x, y, w, h):
    """Ausschnitt (am Bildrand abgeschnitten) als Feld a mit Pixelkoordinaten X, Y; schreibt beim Verlassen zurück."""
    x, y, w, h = int(x), int(y), int(w), int(h)
    x0, y0, x1, y1 = max(0, x), max(0, y), min(bild.size[0], x + w), min(bild.size[1], y + h)
    if x1 <= x0 or y1 <= y0:
        yield None, None, None
        return
    a = np.array(bild.crop((x0, y0, x1, y1)))
    Y, X = np.mgrid[y0:y1, x0:x1]
    yield a, X, Y
    bild.paste(Image.fromarray(a), (x0, y0))


def _put(a, m, c):
    a[m, :3] = c
    if a.shape[2] == 4: a[m, 3] = 255


def _leiter(leiter, i):
    r = np.asarray(leiter, np.uint8)
    return r[np.clip(i, 0, len(r) - 1)]


def _ton(a, m, farbe, anteil):
    """Vorhandene Farben in m zu `farbe` hin tönen (Schatten, Nässe, Flecken)."""
    a[m, :3] = (a[m, :3].astype(np.float32) * (1 - anteil) + np.array(farbe, np.float32) * anteil).astype(np.uint8)


def _schieb(m, dx, dy):
    """Maske um (dx, dy) verschieben; was hereinrückt, ist False."""
    out = np.zeros_like(m); h, w = m.shape
    if abs(dx) >= w or abs(dy) >= h: return out
    out[max(0, dy):min(h, h + dy), max(0, dx):min(w, w + dx)] = m[max(0, -dy):min(h, h - dy), max(0, -dx):min(w, w - dx)]
    return out


def _nah(m, r):
    """Pixel außerhalb von m mit Abstand <= r."""
    return (ndi.distance_transform_edt(~m) <= r) & ~m


def _richtung(m, hoehe):
    """Wohin es auf der Fläche m bergauf geht (aus der Höhenkarte in und um die Fläche)."""
    ring = ndi.binary_dilation(m, iterations=3)
    ys, xs = np.nonzero(ring)
    hv = hoehe[ys, xs].astype(np.float64); hv -= hv.mean()
    dx, dy = xs - xs.mean(), ys - ys.mean()
    gx = (hv * dx).sum() / max(1e-9, (dx * dx).sum()); gy = (hv * dy).sum() / max(1e-9, (dy * dy).sum())
    if abs(gx) < 1e-9 and abs(gy) < 1e-9: return 0
    return (1 if gx > 0 else 3) if abs(gx) > abs(gy) else (2 if gy > 0 else 0)


class _Ktx:
    """Was ein Füller außer X, Y wissen darf; erst bei Bedarf berechnet, je Pixel der Fläche (1-D, Reihenfolge wie a[m])."""
    def __init__(s, m, hoehe, opt): s.m, s.h2, s.opt = m, hoehe, opt

    @functools.cached_property
    def rand2(s):
        r = s.opt.get("rand")
        if r is not None: return np.asarray(r)
        return np.full(s.m.shape, 1e4, np.float32) if s.m.all() else ndi.distance_transform_edt(s.m)   # kein Rand im Bild: weit weg

    @functools.cached_property
    def rand(s):                       # px bis zum Rand der Fläche
        return s.rand2[s.m]

    @functools.cached_property
    def mitte(s):                      # Mittellinie gerader Gassen (Kamm der Randabstände)
        d = s.rand2
        return ((d >= ndi.maximum_filter(d, 3) - 0.01) & (d >= 13) & (d <= 44))

    @functools.cached_property
    def hoehe(s): return None if s.h2 is None else np.asarray(s.h2, np.float32)[s.m]

    @functools.cached_property
    def auf(s):                        # Steigrichtung je Pixel: 0 oben, 1 rechts, 2 unten, 3 links
        out = np.zeros(s.m.shape, np.int8)
        if s.opt.get("aufkarte") is not None: return np.asarray(s.opt["aufkarte"], np.int8)[s.m]     # je Pixel vorgegeben (render: für die ganze Karte einmal gerechnet, sonst Nähte)
        if s.opt.get("auf") is not None: out[:] = RICHT[s.opt["auf"]]
        elif s.h2 is not None:
            lab, n = ndi.label(s.m)
            for i, sl in enumerate(ndi.find_objects(lab), 1):
                g = tuple(slice(max(0, q.start - 4), q.stop + 4) for q in sl)
                out[g][lab[g] == i] = _richtung(lab[g] == i, s.h2[g])
        return out[s.m]

    @functools.cached_property
    def tiefe(s):                      # px bis zum Ufer
        t = s.opt.get("tiefe")
        return (s.rand2 if t is None else np.asarray(t))[s.m]

    @functools.cached_property
    def schatten(s):                   # Wasser im Schatten von Kai und Ufer (Land links oben)
        land = s.opt.get("land")
        land = ~s.m if land is None else np.asarray(land, bool)
        sch = np.zeros_like(s.m)
        for k in range(1, int(s.opt.get("kaischatten", 22)) + 1): sch |= _schieb(land, k // 2, k)
        return sch[s.m]


# ---------------------------------------------------------------- Füller: (X, Y, seed, k) -> Farben [n, 3]
def _f_kai(X, Y, s, k):
    """Große helle Platten 3 × 2 m im Läuferverband, Lichtkante, Haarrisse, abgetretene Bahnen."""
    bw, bh = 48, 32
    row = Y // bh; xo = X + (row % 2) * (bw // 2); col = xo // bw; lx, ly = xo % bw, Y % bh
    t = N.hash2(col, row, s + 21)
    i = np.ones(X.shape, np.int64); i[t > 0.60] = 0; i[t < 0.15] = 2
    v = N.fbm(X, Y, 90, s + 3); chk = (X + Y) % 2 == 0
    i[(v < 0.34) & chk] += 1
    i[(v > 0.66) & chk & (i > 0)] -= 1
    i[N.hash2(X, Y, s + 1) < 0.02] += 1
    fuge = (lx == 0) | (ly == 0)
    i[((lx == 1) | (ly == 1)) & ~fuge] = 0                                   # Lichtkante jeder Platte
    i[((lx == bw - 1) | (ly == bh - 1)) & ~fuge & (i < 2)] += 1               # Schattenkante
    riss = (N.hash2(col, row, s + 22) < 0.09) & (np.abs(lx - 9 - ly * 0.9 - 4 * N.value(X, Y, 9, s + 23)) < 0.7)
    i[riss] = 3
    i[fuge] = 3
    return _leiter(B.KAI, i)


def _f_promenade(X, Y, s, k, muster="fischgrat"):
    """Kleinpflaster im Fischgrät (oder Welle, Karo), alle 6 Felder ein graues Querband, dazwischen ein Läuferstreifen."""
    q = 8
    if muster == "fischgrat":
        u, v = X // q, Y // q; kk = (u - v) % 4
        t = N.hash2(u - (kk == 1), v - (kk == 2), s + 31)
        fuge = ((X % q == 0) & (kk != 1)) | ((Y % q == 0) & (kk != 2))
        i = np.ones(X.shape, np.int64); i[t > 0.58] = 0; i[t < 0.2] = 2
        c = _leiter(B.PROM, i)
        c[t > 0.93] = B.PROM_ROT[0]
        c[fuge] = B.PROM[3]
    elif muster == "welle":
        ph = (Y + np.round(5 * np.sin(X * math.tau / 48)).astype(np.int64)) // 12
        t = N.hash2(X // 4, Y // 4, s + 32)
        c = _leiter(B.PROM, np.where(t > 0.7, 0, 1))
        dunkel = ph % 2 == 1
        c[dunkel] = _leiter(B.GRAU, np.where(t > 0.6, 1, 2))[dunkel]
        fuge = (X % 4 == 0) | (Y % 4 == 0)
        c[fuge & ~dunkel] = B.PROM[2]; c[fuge & dunkel] = B.GRAU[3]
    else:                                                                    # karo
        a_, b_ = (X + Y) // 16, (X - Y) // 16
        t = N.hash2(a_, b_, s + 33)
        hell = (a_ + b_) % 2 == 0
        c = _leiter(B.PROM, np.where(t > 0.6, 0, 1))
        c[~hell] = _leiter(B.PROM_ROT, np.where(t > 0.6, 0, 1))[~hell]
        c[((X + Y) % 16 == 0) | ((X - Y) % 16 == 0)] = B.PROM[3]
    # Bänder: quer alle 192 px (grau, 16 px), längs alle 192 px ein Läufer (8 px)
    bx, by = X % 192, Y % 192
    quer = bx < 16; laengs = (by >= 92) & (by < 100) & ~quer
    tb = N.hash2(X // 192, Y // 16, s + 34)
    c[quer] = _leiter(B.GRAU, np.where(tb > 0.55, 0, 1))[quer]
    c[quer & ((Y % 16 == 0) | (bx == 0) | (bx == 15))] = B.GRAU[3]
    tl = N.hash2((X - 16) // 16, Y // 192, s + 35)
    c[laengs] = _leiter(B.PROM_ROT, np.where(tl > 0.5, 0, 1))[laengs]
    c[laengs & ((X % 16 == 0) | (by == 92) | (by == 99))] = B.PROM_ROT[2]
    c[(N.hash2(X, Y, s + 36) < 0.008) & ~quer] = B.PROM[3]
    return c


def _kopf(X, Y, s, gr=7, spalt=1.3, flach=False):
    """Kopfstein aus Zellen: -> (Farbstufe 0–3 je Stein mit Wölbung, Fugenmaske)."""
    d1, d2, ox, oy, idv = N.cells(X, Y, gr, s + 41)
    i = np.full(X.shape, 2, np.int64); i[idv > 0.50] = 1; i[idv > 0.86] = 0; i[idv < 0.12] = 3
    li = ox + oy; saum = (d2 - d1) < spalt + 1.6 if flach else True
    i[(li < -gr * 0.30) & saum] -= 1
    i[(li > gr * 0.36) & saum] += 1
    return np.clip(i, 0, 3), (d2 - d1) <= spalt


def _rippen(X, Y, auf, s, i, ab=20):
    """Querriegel aus langen flachen Steinen (Halt in steilen Gassen und Kanten der Treppengasse)."""
    L = np.where((auf == 0) | (auf == 2), Y, X); Q = np.where((auf == 0) | (auf == 2), X, Y)
    p = L % ab; r = L // ab
    rip = p < 4
    stoss = (Q + (N.hash2(r, auf, s + 47) * 30).astype(np.int64)) % 14 == 0
    t = N.hash2((Q + (N.hash2(r, auf, s + 47) * 30).astype(np.int64)) // 14, r, s + 48)
    i[rip] = np.where(t > 0.5, 0, 1)[rip]
    i[rip & (stoss | (p == 0))] = 4
    return rip, p


def _f_gasse(X, Y, s, k, steil=False):
    i, fuge = _kopf(X, Y, s)
    v = N.fbm(X, Y, 70, s + 43)
    i[(v < 0.36)] += 1                                                       # dunklere, feuchte Stellen
    i[(v > 0.70) & (i > 0)] -= 1                                             # blank getretene Stellen
    i[k.rand < 4] += 1                                                       # Schmutzsaum an den Wänden
    i = np.clip(i, 0, 3); i[fuge] = 4
    if steil:
        auf = k.auf
        rip, p = _rippen(X, Y, auf, s, i)
        i[(p == 4) & ((auf == 0) | (auf == 3))] = 5                          # Riegel wirft bergab einen schmalen Schatten
    elif k.opt.get("rinne", True):
        mi = k.mitte
        kern = mi[k.m]; saum = (ndi.binary_dilation(mi, iterations=2) & ~mi)[k.m]
        i[saum] = np.where(((X + Y) % 7 == 0), 4, np.where(N.hash2(X // 7, Y // 7, s + 45) > 0.5, 0, 1))[saum]
        i[kern] = 5
    c = _leiter(B.KOPF, i)
    moos = (i >= 4) & (k.rand < 11) & (N.fbm(X, Y, 34, s + 44) > 0.62)
    c[moos] = B.MOOS[2]
    c[moos & (N.hash2(X, Y, s + 46) < 0.3)] = B.MOOS[1]
    return c


def _f_hof(X, Y, s, k):
    """Bruchplatten, warm, mit Moos und Gras in den Fugen."""
    i, fuge = _kopf(X, Y, s + 5, gr=17, spalt=1.1, flach=True)
    v = N.fbm(X, Y, 60, s + 52)
    i[(v < 0.34) & ((X + Y) % 2 == 0)] += 1
    i[N.hash2(X, Y, s + 53) < 0.03] += 1
    i = np.clip(i, 0, 3); i[fuge] = 4
    c = _leiter(B.HOF, i)
    gruen = fuge & (N.fbm(X, Y, 40, s + 54) > 0.6) & (N.hash2(X, Y, s + 55) < 0.7)
    c[gruen] = B.MOOS[2]; c[gruen & (N.hash2(X, Y, s + 55) < 0.2)] = B.MOOS[0]
    return c


def _f_platz(X, Y, s, k, band=None):
    """Helle Platten 16 px im Schachbrett zweier Töne, Bänder alle 3 Felder mit dunklem Einleger an den Kreuzungen."""
    band = band or B.OCKER
    q = 16; col, row = X // q, Y // q
    t = N.hash2(col, row, s + 61)
    i = ((col + row) % 2).astype(np.int64)
    i[t > 0.9] = 2; i[(t < 0.25)] = 0
    v = N.fbm(X, Y, 80, s + 62)
    i[(v < 0.3) & ((X + Y) % 2 == 0)] += 1
    c = _leiter(B.PLATZ, i)
    c[(X % q == 0) | (Y % q == 0)] = B.PLATZ[3]
    c[((X % q == 1) | (Y % q == 1)) & ~((X % q == 0) | (Y % q == 0))] = B.PLATZ[0]
    bx, by = X % 96, Y % 96
    bq, bl = bx < 8, by < 8
    tb = N.hash2(np.where(bq, X // 96, X // 12), np.where(bq, Y // 12, Y // 96), s + 63)
    bm = bq | bl
    c[bm] = _leiter(band, np.where(tb > 0.5, 0, 1))[bm]
    c[(bq & ((Y % 12 == 0) | (bx == 0) | (bx == 7))) | (bl & ((X % 12 == 0) | (by == 0) | (by == 7)))] = band[2]
    kreuz = bq & bl
    c[kreuz] = band[3]; c[kreuz & (bx >= 2) & (bx < 6) & (by >= 2) & (by < 6)] = B.PLATZ[0]
    c[(N.hash2(X, Y, s + 64) < 0.006) & ~bm] = B.PLATZ[3]
    return c


def _platten(X, Y, s, bw=38):
    """Unregelmäßige Plattenreihen (abwechselnd 18 und 26 px hoch, Platten 14–38 px breit): -> (Plattennummer, Reihe, Fuge, Lichtkante)."""
    yy = Y % 44
    row = (Y // 44) * 2 + (yy >= 18)
    xo = X + (N.hash2(row, 3, s + 71) * 60).astype(np.int64)
    col = xo // bw; lx = xo % bw
    teil = N.hash2(col, row, s + 72)
    schnitt = (14 + (teil * 22).astype(np.int64)); geteilt = teil < 0.6
    fuge = (yy == 0) | (yy == 18) | (lx == 0) | (geteilt & (lx == schnitt))
    licht = ((yy == 1) | (yy == 19) | (lx == 1) | (geteilt & (lx == schnitt + 1))) & ~fuge
    return col * 2 + (geteilt & (lx >= schnitt)), row, fuge, licht


def _bueschel(X, Y, s, q=7, p=0.2):
    """Kleine Grasbüschel (3 px): -> (Halme, Fuß)."""
    cx, cy = X // q, Y // q
    da = N.hash2(cx, cy, s) < p
    ax = X % q - (N.hash2(cx, cy, s + 1) * (q - 3)).astype(np.int64); ay = Y % q - (N.hash2(cx, cy, s + 2) * (q - 3)).astype(np.int64)
    halm = da & (((ax == 1) & (ay >= 0) & (ay <= 2)) | ((ax == 0) & (ay == 1)) | ((ax == 2) & (ay == 0)))
    return halm, da & (ay == 2) & (ax >= 0) & (ax <= 2) & ~halm


def _f_festung(X, Y, s, k, kies=0.0):
    """Sandsteinplatten der Festung: groß, verwittert, Flechten, Gras in den Fugen; kies > 0 mischt festgetretenen Kies dazu."""
    pid, row, fuge, licht = _platten(X, Y, s)
    t = N.hash2(pid, row, s + 73)
    i = np.ones(X.shape, np.int64); i[t > 0.70] = 0; i[t < 0.16] = 2
    v = N.fbm(X, Y, 70, s + 74); h1 = N.hash2(X, Y, s + 75)
    i[(v < 0.38) & ((X + Y) % 2 == 0)] += 1
    i[(v > 0.66) & ((X + Y) % 2 == 0) & (i > 0)] -= 1
    i[h1 < 0.035] += 1
    i[licht & (i > 0)] -= 1
    i[fuge] = 4
    c = _leiter(B.SAND, i)
    c[fuge & (N.fbm(X, Y, 36, s + 76) > 0.6) & (h1 < 0.55)] = B.DUERR[3]
    c[(h1 > 0.993) & (v > 0.5)] = (214, 164, 80)                              # Flechte, ocker
    c[(h1 > 0.986) & (h1 <= 0.993) & (v < 0.5)] = B.GRAU[1]                   # Flechte, grau
    if kies:
        gn = N.fbm(X, Y, 120, s + 77) + (N.value(X, Y, 9, s + 80) - 0.5) * 0.05
        g = (gn < kies - 0.02) | ((gn < kies) & ((X + Y) % 2 == 0))
        kc = _leiter(B.ERDE, np.where(h1 < 0.10, 2, np.where(h1 > 0.9, 0, 1)))
        h2 = N.hash2(X // 2, Y // 2, s + 78)
        kc[h2 < 0.05] = B.FELS[1]; kc[h2 > 0.975] = B.FELS[3]
        halm, fuss = _bueschel(X, Y, s + 79, 9, 0.10)
        kc[halm] = B.DUERR[3]; kc[fuss] = B.ERDE[3]
        c[g] = kc[g]
    return c


def _f_strasse(X, Y, s, k):
    """Asphalt: Körnung, Flickstellen, Risse, hellere Fahrspuren."""
    h1, h2 = N.hash2(X, Y, s + 1), N.hash2(X, Y, s + 2)
    i = np.ones(X.shape, np.int64)
    i[h1 < 0.06] = 2; i[h2 < 0.012] = 3; i[h2 > 0.992] = 0
    gx, gy = X // 80, Y // 56
    px, py = X % 80, Y % 56
    f = N.hash2(gx, gy, s + 81); fw = 20 + (N.hash2(gx, gy, s + 82) * 44).astype(np.int64); fh = 12 + (N.hash2(gx, gy, s + 83) * 30).astype(np.int64)
    flick = (f < 0.16) & (px >= 6) & (px < 6 + fw) & (py >= 6) & (py < 6 + fh)
    i[flick & (i < 3)] += 1
    i[flick & ((px == 6) | (py == 6))] = 3
    d1, d2, _, _, _ = N.cells(X, Y, 84, s + 84)                                # Risse: Stücke der Zellgrenzen, immer 1–2 px
    i[(d2 - d1 < 0.9) & (N.fbm(X, Y, 60, s + 86) > 0.63)] = 4
    i[(N.fbm(X, Y, 150, s + 87) > 0.62) & ((X + Y) % 2 == 0) & (i == 1)] = 0
    return _leiter(ASPHALT, i)


def _stufen(X, Y, auf, s, tritt, steig):
    """Farbstufe je Pixel einer Treppe: 0 Kante im Licht, 1 Tritt, 2 dunklerer Tritt, 3 Fuge und Schatten, 4 Stirn, 5 tief."""
    i = np.ones(X.shape, np.int64)
    for code in range(4):
        w = auf == code
        if not w.any(): continue
        L, Q = (Y[w], X[w]) if code in (0, 2) else (X[w], Y[w])
        p, n = L % tritt, L // tritt
        off = (N.hash2(n, code, s + 91) * 40).astype(np.int64)
        t = N.hash2((Q + off) // 28, n, s + 92)
        j = np.ones(p.shape, np.int64); j[t < 0.25] = 2
        j[((Q + off) % 28 == 0)] = 3                                           # Stoßfugen der Stufensteine
        if code == 0:      # hinauf nach oben: Stirn sichtbar, im Schatten, wirft Schatten auf den Tritt darunter
            j[p == 0] = 3; j[p == tritt - steig - 1] = 0; j[p >= tritt - steig] = 4; j[p == tritt - 1] = 5
        elif code == 2:    # hinauf nach unten: Stirn verdeckt, nur die Kanten
            j[p == 0] = 0; j[p == tritt - 1] = 3
        elif code == 1:    # hinauf nach rechts: Stirn im Licht
            j[p == 0] = 0; j[p == tritt - 1] = 3
        else:              # hinauf nach links: Stirn im Schatten
            j[p == 0] = 4; j[(p >= 1) & (p <= max(1, steig - 1))] = 3; j[p == tritt - 1] = 0
        i[w] = j
    return i


def _f_treppe(X, Y, s, k):
    tritt = int(k.opt.get("tritt", 8)); steig = int(np.clip(round(k.opt.get("stufe", 0.17) * 12), 1, tritt - 3))
    i = _stufen(X, Y, k.auf, s, tritt, steig)
    blank = (k.rand > 9) & (N.fbm(X, Y, 40, s + 93) > 0.5) & ((X + Y) % 2 == 0) & ((i == 1) | (i == 2))
    i[blank] -= 1                                                            # in der Mitte blank getreten
    c = _leiter(B.SAND if k.opt.get("material") == "sand" else B.KAI, i)
    return c


def _f_treppengasse(X, Y, s, k):
    """Flache, tiefe Stufen aus Kopfstein mit Kantensteinen über die ganze Breite."""
    tritt = int(k.opt.get("tritt", 24)); auf = k.auf
    i, fuge = _kopf(X, Y, s)
    i[N.fbm(X, Y, 70, s + 43) < 0.36] += 1
    i[k.rand < 4] += 1
    i = np.clip(i, 0, 3); i[fuge] = 4
    rip, p = _rippen(X, Y, auf, s, i, tritt)
    o, r_, u, l = auf == 0, auf == 1, auf == 2, auf == 3
    i[o & (p >= tritt - 3)] = 5                                               # Stirn unter der nächsthöheren Kante
    i[o & (p == 4)] = 1; i[o & (p >= 4) & (p < 6) & (i < 4)] += 1
    i[l & (p >= tritt - 2)] = 5
    i[(u | r_) & (p == tritt - 1)] = 5
    c = _leiter(B.KOPF, i)
    c[rip & (i == 0)] = B.KAI[0]; c[rip & (i == 1)] = B.KAI[1]
    return c


def _f_rampe(X, Y, s, k):
    """Rampe: Pflasterreihen im Winkel verlegt, Spitze bergauf (Gefälle-Schraffur), jede vierte Reihe als dunkle Rippe mit Lichtkante."""
    auf = k.auf
    L = np.select([auf == 0, auf == 2, auf == 1], [Y, -Y, -X], X); Q = np.where((auf == 0) | (auf == 2), X, Y)
    per = int(k.opt.get("periode", 64)); mit = int(k.opt.get("mitte", per // 2))
    Lz = L - np.abs((Q - mit + per // 2) % per - per // 2) // 2               # Winkel: an der Spitze am weitesten bergauf
    r = Lz // 8; qo = Q + (r % 2) * 7
    t = N.hash2(qo // 14, r, s + 95)
    i = np.ones(X.shape, np.int64); i[t > 0.62] = 0; i[t < 0.2] = 2
    i[(Lz % 8 == 0) | (qo % 14 == 0)] = 3
    i[Lz % 32 == 0] = 5; i[Lz % 32 == 1] = 0
    return _leiter(B.SAND if k.opt.get("material") == "sand" else B.KOPF, i)


def _f_gruen(X, Y, s, k):
    """Gepflegter Rasen wie im Hotel, mit trockenen Stellen und Blüten."""
    v3 = N.fbm(X, Y, 120, s + 13)
    i = np.full(X.shape, 2, np.int64); i[v3 > 0.60] = 1
    i[N.hash2(X, Y // 2, s + 3) < 0.06] = 3
    i[N.hash2(X, Y // 2, s + 4) < 0.035] = 0
    c = _leiter(RASEN, i)
    trocken = N.fbm(X, Y, 50, s + 14) > 0.66
    c[trocken & ((X + Y) % 2 == 0)] = B.DUERR[2]
    fl = N.hash2(X // 2, Y // 2, s + 5)
    c[(fl > 0.9965) & (v3 > 0.45)] = P.PAPER; c[(fl < 0.0018) & (v3 > 0.5)] = P.YELLOW
    c[k.rand < 1.5] = P.G4
    return c


def _f_gras(X, Y, s, k):
    """Dürres Gras am Hang: Halme, Büschel, kahle Erde, ein paar Steine."""
    v = N.fbm(X, Y, 80, s + 101)
    i = np.ones(X.shape, np.int64); i[v > 0.6] = 0; i[v < 0.36] = 2
    halm = N.hash2(X, Y // 3, s + 102)
    i[halm < 0.10] += 1; i[halm > 0.93] -= 1
    c = _leiter(B.DUERR, i)
    kahl = N.fbm(X, Y, 44, s + 103) > 0.64
    c[kahl] = _leiter(B.ERDE, np.where(N.hash2(X, Y, s + 104) < 0.12, 2, 1))[kahl]
    hm, fs = _bueschel(X, Y, s + 106, 8, 0.22)
    c[hm] = B.DUERR[4]; c[fs] = B.DUERR[3]
    hm, fs = _bueschel(X, Y, s + 107, 11, 0.12)
    c[hm] = P.OL1; c[fs] = B.DUERR[4]
    st = N.hash2(X // 2, Y // 2, s + 105)
    c[st > 0.994] = B.FELS[1]
    return c


def _f_erde(X, Y, s, k):
    """Trockene Erde: Körnung, Steinchen, Trockenrisse."""
    v = N.fbm(X, Y, 90, s + 111); h1 = N.hash2(X, Y, s + 112)
    i = np.ones(X.shape, np.int64); i[v > 0.6] = 0; i[v < 0.34] = 2
    i[h1 < 0.05] += 1; i[h1 > 0.985] -= 1
    d1, d2, _, _, _ = N.cells(X, Y, 30, s + 113)                               # Trockenrisse: Stücke der Zellgrenzen
    i[(d2 - d1 < 0.8) & (N.fbm(X, Y, 50, s + 115) > 0.62)] = 3
    c = _leiter(B.ERDE, i)
    st = N.hash2(X // 2, Y // 2, s + 116)
    c[st > 0.985] = B.FELS[1]; c[st > 0.995] = B.FELS[3]
    return c


def _buckel(X, Y, s, size, cols, gate=None):
    """Kronenteppich aus runden Buckeln (wie SCRUB in ground.py): -> (innen, Farben)."""
    d1, d2, ox, oy, idv = N.cells(X, Y, size, s + 310)
    e1, e2, qx, qy, idw = N.cells(X, Y, max(5, size // 3), s + 320)
    hi, mid, lo, deep, ahi, amid = cols
    Rr = size * (0.50 + 0.16 * idv); innen = d1 < Rr
    if gate is not None: innen &= N.value(X - ox, Y - oy, gate[0], s + 330) > gate[1]
    alt = idv > 0.70; lit = (ox + oy) < -Rr * 0.30
    c = np.empty(X.shape + (3,), np.uint8); c[:] = mid
    c[alt] = amid; c[lit] = hi; c[lit & alt] = ahi
    c[(ox + oy) > Rr * 0.45] = lo
    c[(e1 < size / 7) & ((qx + qy) < 0) & ~lit] = hi
    c[(e1 < size / 7) & ((qx + qy) > 1.5)] = lo
    c[d1 > Rr - 1.3] = deep
    bl = (e1 < 1.3) & (idw > 0.93) & (d1 < Rr - 3)
    c[bl & (idv > 0.5)] = P.YELLOW; c[bl & (idv <= 0.5)] = B.BLUETE[0]
    return innen, c


_MACCHIA = (P.V1, P.V2, P.V3, P.V4, P.OL1, P.OL2)


def _f_macchia(X, Y, s, k):
    innen, c = _buckel(X, Y, s, 15, _MACCHIA)
    c[~innen] = P.V4
    return c


def _kanten(X, Y, s, k, schritt, c, hell, dunkel):
    """Geländekanten als dünne Linien: wo die Höhe (alle `schritt` Meter, leicht verrauscht) nach unten abfällt, eine dunkle Stufe mit
    heller Oberkante; ohne Höhenkarte aus einem welligen Gefälle nach oben."""
    z = (k.hoehe if k.hoehe is not None else -Y / 23.0 * schritt * 0.5) + (N.fbm(X, Y, 44, s + 121) - 0.5) * schritt * 1.6
    z2 = np.full(k.m.shape, np.nan, np.float32); z2[k.m] = z
    st = np.floor(z2 / schritt)
    ab = np.zeros(k.m.shape, bool); ab[:-1] = st[:-1] > st[1:]                # darunter liegt es tiefer: Stufe von vorn
    seit = np.zeros(k.m.shape, bool); seit[:, :-1] = st[:, :-1] != st[:, 1:]
    dunkel2 = _schieb(ab, 0, 1) | _schieb(ab, 0, 2) | seit
    c[ab[k.m]] = hell; c[dunkel2[k.m] & ~ab[k.m]] = dunkel


def _f_hang(X, Y, s, k):
    """Trockener Hang: Erde, Geländestufen, Macchia-Polster, Steine, Grasbüschel."""
    c = _f_erde(X, Y, s, k)
    _kanten(X, Y, s, k, 2.0, c, B.ERDE[0], B.ERDE[4])
    hm, fs = _bueschel(X, Y, s + 123, 8, 0.16)
    c[hm] = P.OL2; c[fs] = B.ERDE[3]
    hm, fs = _bueschel(X, Y, s + 125, 10, 0.10)
    c[hm] = B.DUERR[3]; c[fs] = B.ERDE[3]
    innen, bc = _buckel(X, Y, s, 15, _MACCHIA, gate=(70, 0.56))
    c[innen] = bc[innen]
    d1, d2, ox, oy, idv = N.cells(X, Y, 23, s + 124)
    stein = (d1 < 2.5 + idv * 2.5) & (idv > 0.72) & ~innen
    c[stein] = B.FELS[1]; c[stein & (ox + oy < -1)] = B.FELS[0]; c[stein & (ox + oy > 1.5)] = B.FELS[3]
    return c


def _f_fels(X, Y, s, k):
    """Fels: kantige Flächen mit Licht und Schatten, Klüfte, Schichtung, Büschel in den Spalten."""
    d1, d2, ox, oy, idv = N.cells(X, Y, 26, s + 131)
    i = np.full(X.shape, 2, np.int64); i[idv > 0.55] = 1; i[idv < 0.18] = 3
    li = ox * 0.8 + oy
    i[li < -5] -= 1; i[li > 7] += 1
    schicht = ((Y + (N.fbm(X, Y, 60, s + 132) * 30).astype(np.int64)) % 9 == 0) & (N.hash2(X // 6, Y // 3, s + 133) < 0.5)
    i[schicht] += 1
    i[N.hash2(X, Y, s + 134) < 0.03] += 1
    i = np.clip(i, 0, 4)
    kluft = (d2 - d1) < 1.2
    i[(d2 - d1 < 2.4) & ~kluft & (li < 0)] = 0                                 # Lichtkante der Blöcke
    i[kluft] = 5
    c = _leiter(B.FELS, i)
    _kanten(X, Y, s, k, 3.0, c, B.FELS[0], B.FELS[5])
    c[kluft & (N.fbm(X, Y, 44, s + 135) > 0.62)] = P.OL2
    return c


def _f_geroell(X, Y, s, k):
    """Geröll: lose Steine verschiedener Größe auf Erde."""
    c = _leiter(B.ERDE, np.where(N.hash2(X, Y, s + 141) < 0.1, 3, 2))
    for gr, anteil, sd in ((11, 0.55, 142), (6, 0.5, 143)):
        d1, d2, ox, oy, idv = N.cells(X, Y, gr, s + sd)
        st = (d1 < gr * (0.22 + 0.3 * idv)) & (idv > 1 - anteil)
        i = np.where(idv > 0.8, 1, 2); i = i + (ox + oy > gr * 0.12) - (ox + oy < -gr * 0.12)
        c[st] = _leiter(B.FELS, i)[st]
        c[(d1 >= gr * (0.22 + 0.3 * idv)) & (d1 < gr * (0.22 + 0.3 * idv) + 1) & (idv > 1 - anteil) & (ox + oy > 0)] = B.ERDE[4]
    return c


def _f_boeschung(X, Y, s, k):
    """Böschung unter den Mauern: Erde mit Rinnen in Falllinie, Büschel, am Fuß gesammelte Steine."""
    c = _f_erde(X, Y, s + 7, k)
    auf = k.auf
    L = np.where((auf == 0) | (auf == 2), Y, X); Q = np.where((auf == 0) | (auf == 2), X, Y)
    Qc = Q // 3; Lo = L + (N.hash2(Qc, 0, s + 152) * 26).astype(np.int64)
    rinne = (N.hash2(Qc, Lo // 26, s + 151) < 0.30) & (Lo % 26 < 17)
    c[rinne & (Q % 3 == 1)] = B.ERDE[3]; c[rinne & (Q % 3 == 0)] = B.ERDE[0]
    hm, fs = _bueschel(X, Y, s + 153, 8, 0.2)
    c[hm] = P.OL2; c[fs] = B.ERDE[4]
    hm, fs = _bueschel(X, Y, s + 155, 9, 0.12)
    c[hm] = B.DUERR[3]; c[fs] = B.ERDE[3]
    d1, d2, ox, oy, idv = N.cells(X, Y, 9, s + 154)
    stein = (d1 < 1.5 + idv * 2) & (idv > 0.5) & (k.rand < 7)
    c[stein] = B.FELS[1]; c[stein & (ox + oy > 0.5)] = B.FELS[3]
    c[k.rand < 1.5] = B.ERDE[4]
    return c


def _wellen(X, Y, s, i, sch, lang=1.0):
    """Ruhige Wellenzeichnung: kurze waagerechte Striche, hell und dunkel; im Schatten nur die dunklen."""
    hell = ((N.hash2(X // int(8 * lang), Y // 3, s + 73) < 0.036) & (Y % 3 == 0)) | ((N.hash2(X // int(14 * lang), Y // 5, s + 74) < 0.02) & (Y % 5 == 2))
    dunkel = (N.hash2(X // int(10 * lang), Y // 4, s + 75) < 0.03) & (Y % 4 == 1)
    i[hell & ~sch] -= 1; i[dunkel] += 1


def _tiefen(X, Y, s, d, grenzen):
    """Tiefenstufen 1…n aus dem Uferabstand, mit gerasterten Übergängen."""
    i = np.digitize(d, grenzen).astype(np.int64) + 1
    chk = (X + Y) % 2 == 0
    for j, g in enumerate(grenzen): i[(d >= g) & (d < g + 3) & chk] = j + 1
    return i


def _f_wasser(X, Y, s, k):
    """Hafenbecken: Tiefe als Verlauf vom Ufer weg, Kaischatten, ruhige Wellen."""
    d = k.tiefe + (N.fbm(X, Y, 60, s + 71) - 0.5) * 16 + (N.value(X, Y, 14, s + 72) - 0.5) * 3
    i = _tiefen(X, Y, s, d, (70, 170)) + 2                                    # am Kai ist es gleich tief; das helle Band am Naturufer malt uebergaenge
    gross = N.fbm(X, Y, 240, s + 77, 2); chk = (X + Y) % 2 == 0               # in der Beckenmitte: tiefere Rinnen als große, weiche Flecken
    i[(i == 5) & ((gross > 0.56) | ((gross > 0.54) & chk))] = 6
    sch = k.schatten
    _wellen(X, Y, s, i, sch)
    i[sch] += 2
    i[sch & (i > 7)] = 7
    c = _leiter(B.HAFEN, np.clip(i, 1, 7))
    spiegel = (N.fbm(X, Y, 130, s + 76) > 0.68) & (d > 76) & ((X + Y) % 2 == 0) & ~sch      # blasse Flecken: Himmel im stillen Wasser
    c[spiegel] = B.HAFEN[4]
    return c


def _f_flach(X, Y, s, k):
    """Flaches Wasser am Fels: hell, Steine und Seegras darunter, Schaum am Rand."""
    d = k.tiefe + (N.fbm(X, Y, 40, s + 161) - 0.5) * 10
    i = np.ones(X.shape, np.int64); i[d > 26] = 2
    i[(d > 23) & (d <= 26) & ((X + Y) % 2 == 0)] = 2
    d1, d2, ox, oy, idv = N.cells(X, Y, 21, s + 162)
    stein = (d1 < 4 + idv * 6) & (idv > 0.45)
    i[stein] += 1; i[stein & (ox + oy > 2)] += 1
    gras = (N.fbm(X, Y, 50, s + 163) > 0.66) & ~stein
    i[gras & (N.hash2(X // 2, Y // 2, s + 165) < 0.45)] += 2
    sch = np.zeros(X.shape, bool)
    _wellen(X, Y, s, i, sch)
    c = _leiter(B.HAFEN, np.clip(i, 0, 5))
    schaum = (d < 4.5) & (N.hash2(X // 2, Y, s + 164) < 0.55)
    c[d < 2.2] = B.HAFEN[0]; c[schaum] = B.MEER[0]
    return c


def _f_meer(X, Y, s, k):
    """Offenes Meer: blauer als das Becken, lange Dünung, Schaumkronen, Brandung am Ufer."""
    d = k.tiefe + (N.fbm(X, Y, 80, s + 171) - 0.5) * 26
    i = _tiefen(X, Y, s, d, (8, 26, 64, 130))
    gross = N.fbm(X, Y, 260, s + 177, 2); chk = (X + Y) % 2 == 0              # draußen: hellere Bänke und dunklere Tiefen als große Flecken
    i[(i == 5) & ((gross > 0.58) | ((gross > 0.56) & chk))] = 4
    i[(i == 5) & ((gross < 0.40) | ((gross < 0.42) & chk))] = 6
    wy = Y + (N.fbm(X, Y, 120, s + 172) * 30).astype(np.int64)
    duen = (wy % 11 == 0) & (N.hash2(X // 22, wy // 11, s + 173) < 0.42)
    i[duen] -= 1
    i[(wy % 11 == 1) & (N.hash2(X // 22, wy // 11, s + 173) < 0.2)] += 1
    c = _leiter(B.MEER, np.clip(i, 1, 6))
    krone = (wy % 22 == 0) & (N.hash2(X // 9, wy // 22, s + 174) < 0.07) & (d > 30)
    c[krone] = B.MEER[0]
    c[(d < 5) & (N.hash2(X // 2, Y, s + 175) < 0.6)] = B.MEER[0]
    c[(d >= 5) & (d < 9) & (N.hash2(X // 3, Y, s + 176) < 0.25)] = B.MEER[0]
    return c


def _mit(fn, **fest):
    return lambda X, Y, s, k: fn(X, Y, s, k, **fest)


FUELLER = {
    "wasser": _f_wasser, "kai": _f_kai, "promenade": _f_promenade, "gasse": _f_gasse, "platz": _f_platz, "treppe": _f_treppe,
    "rampe": _f_rampe, "strasse": _f_strasse, "mauerkrone": _mit(_f_festung, kies=0.34), "hof": _f_hof, "gruen": _f_gruen,
    "hang": _f_hang, "fels": _f_fels,
    "meer": _f_meer, "flachwasser": _f_flach, "gasse_steil": _mit(_f_gasse, steil=True), "treppengasse": _f_treppengasse,
    "festung": _f_festung, "bollwerk": _mit(_f_festung, kies=0.62), "erde": _f_erde, "gras": _f_gras, "macchia": _f_macchia,
    "geroell": _f_geroell, "boeschung": _f_boeschung,
    "promenade_welle": _mit(_f_promenade, muster="welle"), "promenade_karo": _mit(_f_promenade, muster="karo"),
    "platz_grau": _mit(_f_platz, band=B.GRAU[1:]), "platz_rot": _mit(_f_platz, band=[P.T0, P.T1, P.T2, P.T3]),
}
HART = set(FUELLER) - NASS - NATUR


# ---------------------------------------------------------------- Flächen
def _male(a, m, X, Y, klasse, seed=0, hoehe=None, **opt):
    """Fläche m im Feld a mit einer Bodenklasse füllen; X, Y = Weltpixel je Feldpunkt."""
    if not m.any(): return
    a[m, :3] = FUELLER[klasse](X[m], Y[m], seed, _Ktx(m, hoehe, opt))
    if a.shape[2] == 4: a[m, 3] = 255


def fuelle(base, maske, klasse, seed=0, hoehe=None, ox=0, oy=0, **opt):
    m = np.asarray(maske, bool)
    if not m.any(): return
    R = 26                                                                    # Rand für Schatten und Randabstände
    ys, xs = np.nonzero(m.any(1))[0], np.nonzero(m.any(0))[0]
    y0, y1, x0, x1 = max(0, ys[0] - R), min(m.shape[0], ys[-1] + 1 + R), max(0, xs[0] - R), min(m.shape[1], xs[-1] + 1 + R)
    cut = lambda v: v[y0:y1, x0:x1] if isinstance(v, np.ndarray) and v.shape[:2] == m.shape else v
    Y, X = np.mgrid[y0 + oy:y1 + oy, x0 + ox:x1 + ox]
    with _Feld(base) as a:
        _male(a[y0:y1, x0:x1], m[y0:y1, x0:x1], X, Y, klasse, seed, cut(hoehe), **{n: cut(v) for n, v in opt.items()})


def schatte(base, maske):
    with _Feld(base) as a: _ton(a, np.asarray(maske, bool), P.SHADOW, 0.34)


def hoehenschatten(base, hoehe, maske=None, ab=1.2, pro_meter=8.8, laenge=48):
    H = np.asarray(hoehe, np.float32); sh = np.zeros(H.shape, bool)
    for k in range(1, laenge + 1):
        dx, dy = k, k // 2
        if dx >= H.shape[1] or dy >= H.shape[0]: break
        sh[dy:, dx:] |= (H[:H.shape[0] - dy, :H.shape[1] - dx] - H[dy:, dx:]) >= max(ab, k / pro_meter)
    if maske is not None: sh &= np.asarray(maske, bool)
    schatte(base, sh)


def hochziehen(raster, namen, f=FELD, ox=0, oy=0, seed=0):
    R = np.asarray(raster); out = np.repeat(np.repeat(R, f, 0), f, 1)
    weich = [z for z, n in namen.items() if n in NATUR or n in NASS]
    if not np.isin(R, weich).any(): return out
    Y, X = np.mgrid[oy:oy + out.shape[0], ox:ox + out.shape[1]]
    jit = (N.fbm(X, Y, 26, seed + 91) - 0.5) * 0.5
    best = np.full(out.shape, -9.0, np.float32); wahl = out.copy()
    for z in weich:
        if not (R == z).any(): continue
        up = ndi.zoom(ndi.gaussian_filter((R == z).astype(np.float32), 0.6), f, order=1, mode="nearest", grid_mode=True)
        up = up + jit * (1 if z % 2 else -1)
        upd = up > best; best[upd] = up[upd]; wahl[upd] = z
    return np.where(np.isin(out, weich), wahl, out)


def _nachbar(K):
    """Je Pixel aus einem einzigen Abstandsfeld: Abstand zur nächsten fremden Klasse (px), deren Zahl, und ob die Grenze dort
    waagerecht verläuft (die fremde Klasse liegt darüber oder darunter)."""
    F = np.full(K.shape, -1, np.int32); g = np.zeros(K.shape, bool); gv = np.zeros(K.shape, bool)
    for sl, sr, senk in (((slice(None), slice(1, None)), (slice(None), slice(None, -1)), False), ((slice(1, None), slice(None)), (slice(None, -1), slice(None)), True)):
        for p_, q_ in ((sl, sr), (sr, sl)):
            d = K[p_] != K[q_]
            F[p_][d] = K[q_][d]; g[p_] |= d
            if senk: gv[p_] |= d
    if not g.any(): return np.full(K.shape, 1e9, np.float32), F, gv
    dist, (iy, ix) = ndi.distance_transform_edt(~g, return_indices=True)
    eigen = K[iy, ix] == K
    return (dist + eigen).astype(np.float32), np.where(eigen, F[iy, ix], K[iy, ix]), gv[iy, ix]


def _kaiwand(a, land, wasser, X, Y, s):
    """Kaiwand im Wasser, wo das Land direkt oberhalb liegt (10 px, von vorn gesehen), dazu die dunkle Kante an den übrigen Seiten."""
    _put(a, wasser & (_schieb(land, 1, 0) | _schieb(land, -1, 0) | _schieb(land, 0, -1)), B.KAIWAND[3])
    tief = np.zeros(wasser.shape, np.int16)
    for k_ in range(10, 0, -1): tief[wasser & _schieb(land, 0, k_)] = k_
    z = tief > 0
    if not z.any(): return
    t, x, y = tief[z], X[z], Y[z]; h1 = N.hash2(x, y, s + 201); ring = x % 128
    c = _leiter(B.KAIWAND, np.where(h1 < 0.12, 0, 1))                          # Mauerwerk, Reihen 2–7
    c[((x + np.where(t > 4, 16, 0)) % 32 == 0) | (t == 4)] = B.KAIWAND[2]
    c[t == 1] = B.KAIWAND[4]                                                   # Schatten unter dem Deckstein
    c[(ring >= 62) & (ring < 64) & ((t == 3) | (t == 5))] = B.EISEN[3]          # Festmacherring alle 4 Felder
    c[(ring >= 61) & (ring < 65) & (t == 6)] = B.EISEN[2]
    c[(ring >= 61) & (ring < 65) & (t == 7) & (h1 < 0.6)] = B.ROST[1]
    nass = t >= 8                                                             # Algensaum und Wasserlinie
    c[nass] = B.KAIWAND[3]
    c[nass & (N.hash2(x // 2, y, s + 202) < 0.55)] = B.ALGE[2]; c[(t == 8) & (N.hash2(x // 2, y, s + 202) < 0.55)] = B.ALGE[1]
    c[t == 10] = B.HAFEN[7]; c[(t == 10) & (N.hash2(x // 3, y, s + 203) < 0.4)] = B.HAFEN[1]
    a[z, :3] = c


def uebergaenge(base, klassen, namen, seed=0, ox=0, oy=0):
    K = np.asarray(klassen)
    nd, nk, waag = _nachbar(K)
    zone = nd <= 12
    if not zone.any(): return
    ys, xs = np.nonzero(zone); X, Y = xs + ox, ys + oy
    k, n, d, wg = K[zone], nk[zone], nd[zone], waag[zone]
    art = lambda v, *nm: np.isin(v, [z for z, q in namen.items() if q in nm])
    k_da, n_da = art(k, *FUELLER), art(n, *FUELLER)
    k_nass, n_nass, k_natur, n_natur, k_str, n_str = art(k, *NASS), art(n, *NASS), art(k, *NATUR), art(n, *NATUR), art(k, "strasse"), art(n, "strasse")
    k_hart, n_hart = k_da & ~k_nass & ~k_natur, n_da & ~n_nass & ~n_natur
    h1 = N.hash2(X, Y, seed + 5); h2 = N.hash2(X // 2, Y // 2, seed + 6)
    lang = np.where(wg, X, Y)                                                 # Koordinate entlang der Kante
    with _Feld(base) as a:
        c = a[zone, :3]
        def ton(m, farbe, anteil): c[m] = (c[m].astype(np.float32) * (1 - anteil) + np.array(farbe, np.float32) * anteil).astype(np.uint8)
        # Gebautes untereinander: an Platz, Promenade und Kai eine Randreihe aus Läufern, sonst eine dunkle Fuge
        for nm, L in (("platz", B.PLATZ), ("platz_grau", B.PLATZ), ("platz_rot", B.PLATZ), ("promenade", B.PROM), ("promenade_welle", B.PROM),
                      ("promenade_karo", B.PROM), ("kai", B.KAI)):
            m = art(k, nm) & n_hart & ~n_str & (d <= 5)
            if m.any():
                c[m] = L[1]; c[m & (h1 < 0.3)] = L[0]; c[m & ((lang % 14 == 0) | (d > 4))] = L[3]
        c[k_hart & ~k_str & n_hart & ~n_str & (d <= 1) & (k < n)] = B.KOPF[4]
        c[art(k, "treppe", "rampe", "treppengasse") & n_da & (d <= 1)] = B.KAI[4]   # Wangenlinie
        # Natur gegen Gebautes: Grasnarbe, Erdsaum, Felskante
        gr, erd = ("gruen", "gras", "macchia"), ("hang", "erde", "geroell", "boeschung")
        c[art(k, *gr) & n_hart & (d <= 1)] = P.G4
        c[k_hart & art(n, *gr) & (d <= 2.5) & (h2 < 0.22)] = P.G3
        c[art(k, *erd) & n_hart & (d <= 1)] = B.ERDE[4]
        m = k_hart & art(n, *erd) & (d <= 4)
        c[m & (h1 < 0.16)] = B.ERDE[1]; c[m & (h2 > 0.97)] = B.FELS[2]
        m = art(k, "fels") & n_da & ~n_nass
        c[m & (d <= 1)] = B.FELS[5]; c[m & (d > 1) & (d <= 2.5) & (h1 < 0.5)] = B.FELS[4]
        # Bordstein (3 px, hell) auf der Gehseite, Rinnstein (2 px, dunkel) auf der Fahrbahn
        m = k_da & ~k_str & ~k_nass & n_str
        c[m & (d <= 3)] = B.KAI[1]; c[m & (d > 2) & (d <= 3)] = B.KAI[0]
        c[m & (((d <= 3) & (lang % 16 == 0)) | ((d > 3) & (d <= 4)))] = B.KAI[3]
        m = k_str & n_da & ~n_nass & (d <= 2.3)
        c[m] = ASPHALT[2]; c[m & (d <= 1)] = ASPHALT[4]; c[m & (d > 1) & (N.hash2(X // 3, Y // 3, seed + 211) < 0.12)] = B.LAUB[2]
        # Kaikante: Deckstein (6 px) auf allem Gebauten am Wasser
        m = k_hart & n_nass & (d <= 6)
        if m.any():
            c[m] = B.KAI[1]; c[m & (h1 < 0.08)] = B.KAI[2]; c[m & (d <= 2)] = B.KAI[0]
            c[m & ((lang % 24 == 0) | (d > 5))] = B.KAI[3]; c[m & (d > 4) & (d <= 5) & (lang % 24 != 0)] = B.KAI[0]
        # Naturufer: nasser Saum an Land, Schaum und helles Band im Wasser
        m = k_natur & n_nass
        ton(m & (d <= 4), (40, 52, 60), 0.30); ton(m & (d <= 1.5), (40, 52, 60), 0.30)
        m = k_nass & n_natur
        if m.any():
            w_ = m & art(k, "wasser")
            if w_.any():
                dv = np.full(d.shape, 99.0); dv[w_] = d[w_] + (N.fbm(X[w_], Y[w_], 30, seed + 8) - 0.5) * 8
                chk = (X + Y) % 2 == 0
                c[(dv <= 17) | ((dv <= 20) & chk)] = B.HAFEN[2]; c[(dv <= 8) | ((dv <= 11) & chk)] = B.HAFEN[1]; c[dv <= 3.5] = B.HAFEN[0]
            c[m & (d <= 2) & (h1 < 0.75)] = B.MEER[0]
            c[m & (d > 2) & (d <= 5) & (N.hash2(X // 2, Y, seed + 7) < 0.30)] = B.MEER[0]
        a[zone, :3] = c
        nass = np.isin(K, [z for z, q in namen.items() if q in NASS])
        if nass.any():
            hart = np.isin(K, [z for z, q in namen.items() if q in HART])
            Y2, X2 = np.mgrid[oy:oy + K.shape[0], ox:ox + K.shape[1]]
            _kaiwand(a, hart, nass, X2, Y2, seed)
    return nd


def boden(base, klassen, namen, seed=0, hoehe=None, ox=0, oy=0, schatten=True, tiefe=None, aufkarte=None):
    K = np.asarray(klassen)
    nass = np.isin(K, [z for z, nm in namen.items() if nm in NASS])
    rand = _nachbar(K)[0]                                                     # ein Abstandsfeld für alle Füller
    if tiefe is None: tiefe = np.full(K.shape, 1e4, np.float32) if nass.all() else ndi.distance_transform_edt(nass)
    extra = {"tiefe": tiefe, "land": ~nass} if nass.any() else {}
    with _Feld(base) as a:
        for z, nm in namen.items():
            fuelle(a, K == z, nm, seed, hoehe, ox, oy, rand=rand, **({} if aufkarte is None else {"aufkarte": aufkarte}), **(extra if nm in NASS else {}))
        uebergaenge(a, K, namen, seed, ox, oy)
        if hoehe is not None and schatten: hoehenschatten(a, hoehe, ~nass)


# ---------------------------------------------------------------- Bausteine
def flaeche(base, top, x, y, w, h, klasse, seed=0, **opt):
    with _fenster(base, x, y, w, h) as (a, X, Y):
        if a is not None: _male(a, np.ones(X.shape, bool), X, Y, klasse, seed, **opt)


def podest(base, top, x, y, w=40, h=40, material="stein", seed=0):
    L = B.SAND if material == "sand" else B.KAI
    with _fenster(base, x, y, w, h) as (a, X, Y):
        if a is None: return
        lx, ly = X - x, Y - y
        t = N.hash2(lx // 20, ly // 20, seed + (x + URSPRUNG[0]) * 7 + (y + URSPRUNG[1]) * 13)
        a[..., :3] = _leiter(L, np.where(t > 0.6, 0, np.where(t < 0.2, 2, 1))); a[..., 3] = 255
        _put(a, (lx % 20 == 0) | (ly % 20 == 0), L[3])
        _put(a, (lx == 0) | (ly == 0) | (lx == w - 1) | (ly == h - 1), L[4])


def treppe(base, top, x, y, w=64, h=96, auf="oben", tritt=8, stufe=0.17, material="stein", wange=True, schacht=False, seed=0):
    L = B.SAND if material == "sand" else B.KAI
    with _fenster(base, x, y, w, h) as (a, X, Y):
        if a is None: return
        lx, ly = X - x, Y - y
        _male(a, np.ones(X.shape, bool), lx, ly, "treppe", seed + (x + URSPRUNG[0]) * 7 + (y + URSPRUNG[1]) * 13, auf=auf, tritt=tritt, stufe=stufe, material=material)
        senk = auf in ("oben", "unten")
        q, qn = (lx, w) if senk else (ly, h)                                   # quer zur Laufrichtung
        lauf, ln = (ly, h) if senk else (lx, w)
        if schacht:                                                            # Wandschatten wächst mit der Tiefe unter dem oberen Ende
            tiefe = (lauf if auf in ("oben", "links") else ln - 1 - lauf) / tritt * stufe
            _ton(a, (q >= 3) & (q < 3 + np.minimum(tiefe * (8.8 if senk else 4.4), qn * 0.6)), P.SHADOW, 0.34)
        if wange:
            wg = (q < 3) | (q >= qn - 3)
            _put(a, wg, L[1]); _put(a, wg & (lauf % 16 == 0), L[3])
            _put(a, (q == 0) | (q == qn - 3), L[0]); _put(a, (q == 2) | (q == qn - 1), L[4])


def wendung(base, top, x, y, w=96, h=96, erst="oben", dann="rechts", breite=40, **kw):
    senk = erst in ("oben", "unten")
    links = (dann == "rechts") if senk else (erst == "links")                  # Podest am linken Rand?
    oben = (erst == "oben") if senk else (dann == "unten")                     # Podest am oberen Rand?
    px, py = (x if links else x + w - breite), (y if oben else y + h - breite)
    treppe(base, top, px, y + breite if oben else y, breite, h - breite, auf=erst if senk else dann, **kw)
    treppe(base, top, x + breite if links else x, py, w - breite, breite, auf=dann if senk else erst, **kw)
    podest(base, top, px, py, breite, breite, kw.get("material", "stein"), kw.get("seed", 0))


def kehre(base, top, x, y, w=96, h=112, erst="oben", **kw):
    b = (w if erst in ("oben", "unten") else h) // 2
    if erst in ("oben", "unten"):
        py = y if erst == "oben" else y + h - b
        ly = y + b if erst == "oben" else y
        treppe(base, top, x, ly, b, h - b, auf=erst, **kw); treppe(base, top, x + b, ly, w - b, h - b, auf=GEGEN[erst], **kw)
        podest(base, top, x, py, w, b, kw.get("material", "stein"), kw.get("seed", 0))
    else:
        px = x if erst == "links" else x + w - b
        lx = x + b if erst == "links" else x
        treppe(base, top, lx, y, w - b, b, auf=erst, **kw); treppe(base, top, lx, y + b, w - b, h - b, auf=GEGEN[erst], **kw)
        podest(base, top, px, y, b, h, kw.get("material", "stein"), kw.get("seed", 0))


def rampe(base, top, x, y, w=64, h=128, auf="oben", material="stein", seed=0):
    L = B.SAND if material == "sand" else B.KAI
    with _fenster(base, x, y, w, h) as (a, X, Y):
        if a is None: return
        lx, ly = X - x, Y - y
        qn = w if auf in ("oben", "unten") else h
        _male(a, np.ones(X.shape, bool), lx, ly, "rampe", seed + (x + URSPRUNG[0]) * 7 + (y + URSPRUNG[1]) * 13, auf=auf, material=material, periode=qn, mitte=qn // 2)
        lauf, ln = (ly, h) if auf in ("oben", "unten") else (lx, w)
        tief = lauf if auf in ("oben", "links") else ln - 1 - lauf              # 0 am oberen Ende
        _ton(a, tief > ln // 3, P.SHADOW, 0.07); _ton(a, tief > 2 * ln // 3, P.SHADOW, 0.07)   # drei Stufen: unten dunkler
        q, qn = (lx, w) if auf in ("oben", "unten") else (ly, h)
        _put(a, (q < 3) | (q >= qn - 3), L[1]); _put(a, ((q < 3) | (q >= qn - 3)) & (lauf % 16 == 0), L[3])
        _put(a, (q == 0) | (q == qn - 3), L[0]); _put(a, (q == 2) | (q == qn - 1), L[4])


def treppengasse(base, top, x, y, w=96, h=192, auf="oben", tritt=24, seed=0):
    flaeche(base, top, x, y, w, h, "treppengasse", seed, auf=auf, tritt=tritt)


def zebra(base, top, x, y, w=64, h=96, fahrt="h", seed=0):
    with _fenster(base, x, y, w, h) as (a, X, Y):
        if a is None: return
        q = (Y - y) if fahrt == "h" else (X - x)
        ab = N.hash2(X, Y, seed + 221) < 0.10                                  # abgefahrene Farbe
        _put(a, (q % 16 >= 4) & (q % 16 < 12) & ~ab, B.WEISS)
        _put(a, (q % 16 >= 4) & (q % 16 < 12) & ~ab & (N.hash2(X // 3, Y // 3, seed + 222) < 0.12), P.WH2)


def markierung(base, top, x, y, laenge=128, lage="h", art="mitte", seed=0):
    dick = {"mitte": 2, "rand": 2, "halt": 6, "gelb": 2}[art]
    w, h = (laenge, dick) if lage == "h" else (dick, laenge)
    with _fenster(base, x, y, w, h) as (a, X, Y):
        if a is None: return
        l = (X - x) if lage == "h" else (Y - y)
        m = (l % 48 < 26) if art == "mitte" else np.ones(X.shape, bool)
        _put(a, m & (N.hash2(X, Y, seed + 223) > 0.08), B.GELB if art == "gelb" else B.WEISS)


def band(base, top, x, y, w=192, h=8, art="ocker", seed=0):
    L = {"ocker": B.OCKER, "grau": B.GRAU[1:], "rot": [P.T0, P.T1, P.T2, P.T3]}[art]
    with _fenster(base, x, y, w, h) as (a, X, Y):
        if a is None: return
        lx, ly = X - x, Y - y
        l, q, qn = (lx, ly, h) if w >= h else (ly, lx, w)
        a[..., :3] = _leiter(L, np.where(N.hash2(l // 12, q // 8, seed + x + y * 3) > 0.5, 0, 1)); a[..., 3] = 255
        _put(a, (l % 12 == 0) | (q == 0) | (q == qn - 1), L[2])


def _halb(base, x, y, laenge, seite, davor, dahinter):
    """Fenster um eine gerade Kante: -> (Feld, X, Y, Maske der Seite `seite`). davor = px auf der Seite, dahinter = px auf der anderen."""
    if seite in ("unten", "oben"):
        y0 = y - dahinter if seite == "unten" else y - davor
        f = _fenster(base, x, y0, laenge, davor + dahinter); wo = lambda X, Y: (Y >= y) if seite == "unten" else (Y < y)
    else:
        x0 = x - dahinter if seite == "rechts" else x - davor
        f = _fenster(base, x0, y, davor + dahinter, laenge); wo = lambda X, Y: (X >= x) if seite == "rechts" else (X < x)
    return f, wo


def kaikante(base, top, x, y, laenge=128, seite="unten", seed=0):
    f, wo = _halb(base, x, y, laenge, seite, 11, 7)
    with f as (a, X, Y):
        if a is not None: uebergaenge(a, wo(X, Y).astype(np.int8), {0: "gasse", 1: "wasser"}, seed, int(X[0, 0]), int(Y[0, 0]))


def bordstein(base, top, x, y, laenge=128, seite="unten", seed=0):
    f, wo = _halb(base, x, y, laenge, seite, 3, 4)
    with f as (a, X, Y):
        if a is not None: uebergaenge(a, wo(X, Y).astype(np.int8), {0: "gasse", 1: "strasse"}, seed, int(X[0, 0]), int(Y[0, 0]))


def rinnstein(base, top, x, y, laenge=128, lage="h", seed=0):
    w, h = (laenge, 5) if lage == "h" else (5, laenge)
    with _fenster(base, x, y, w, h) as (a, X, Y):
        if a is None: return
        l, q = ((X - x), (Y - y)) if lage == "h" else ((Y - y), (X - x))
        t = N.hash2(l // 10, q // 3, seed + 231)
        a[..., :3] = _leiter(B.KOPF, np.where(t > 0.5, 0, 1)); a[..., 3] = 255
        _put(a, l % 10 == 0, B.KOPF[3]); _put(a, q == 2, B.KOPF[5]); _put(a, (q == 2) & (N.hash2(l // 3, 0, seed + 232) < 0.2), B.KOPF[3])


def poller_sockel(base, top, x, y, seed=0):
    with _fenster(base, x - 7, y - 7, 16, 16) as (a, X, Y):
        if a is None: return
        dx, dy = X - (x - 7), Y - (y - 7)
        st = (dx < 14) & (dy < 14)
        _ton(a, (dx >= 2) & (dy >= 2) & ~st, P.SHADOW, 0.34)
        _put(a, st, B.KAI[2]); _put(a, st & ((dx == 0) | (dy == 0)), B.KAI[0]); _put(a, st & ((dx == 13) | (dy == 13)), B.KAI[4])
        pl = (dx >= 3) & (dx < 11) & (dy >= 3) & (dy < 11)
        _put(a, pl, B.EISEN[1]); _put(a, pl & ((dx == 3) | (dy == 3)), B.EISEN[0]); _put(a, pl & ((dx == 10) | (dy == 10)), B.EISEN[3])
        _put(a, pl & ((dx == 4) | (dx == 9)) & ((dy == 4) | (dy == 9)), B.EISEN[4])
        _put(a, pl & (dx >= 6) & (dx < 8) & (dy >= 6) & (dy < 8), B.ROST[1])


def kanaldeckel(base, top, x, y, art="rund", seed=0):
    r = {"rund": 7, "eckig": 7, "klein": 3}[art]
    with _fenster(base, x - r - 1, y - r - 1, 2 * r + 3, 2 * r + 3) as (a, X, Y):
        if a is None: return
        dx, dy = X - x, Y - y
        d = np.hypot(dx, dy) if art == "rund" else np.maximum(np.abs(dx), np.abs(dy)).astype(float)
        _put(a, d <= r + 0.6, B.KAI[3])                                        # Rahmen im Pflaster
        _put(a, d <= r - 0.4, B.EISEN[1])
        _put(a, (d <= r - 1.4) & ((dx + dy) % 3 == 0), B.EISEN[2]); _put(a, (d <= r - 1.4) & ((dx - dy) % 4 == 0), B.EISEN[0])
        _put(a, (d > r - 1.4) & (d <= r - 0.4) & (dx + dy < 0), B.EISEN[0]); _put(a, (d > r - 1.4) & (d <= r - 0.4) & (dx + dy >= 0), B.EISEN[3])
        if r > 3:
            _put(a, (np.abs(dx) <= 1) & (np.abs(dy) <= 1), B.EISEN[2]); _put(a, (np.abs(dx) == 3) & (dy == 0), B.EISEN[4])
        if N.hash2(x + URSPRUNG[0], y + URSPRUNG[1], seed + 241) < 0.4: _put(a, (d <= r - 0.4) & (N.hash2(X + URSPRUNG[0], Y + URSPRUNG[1], seed + 242) < 0.12), B.ROST[1])


def gitter(base, top, x, y, lage="h", seed=0):
    w, h = (18, 8) if lage == "h" else (8, 18)
    with _fenster(base, x - w // 2, y - h // 2, w, h) as (a, X, Y):
        if a is None: return
        lx, ly = X - (x - w // 2), Y - (y - h // 2)
        l, q, qn, ln = (lx, ly, h, w) if lage == "h" else (ly, lx, w, h)
        _put(a, np.ones(X.shape, bool), B.EISEN[2])
        innen = (l >= 1) & (l < ln - 1) & (q >= 1) & (q < qn - 1)
        _put(a, innen & (l % 2 == 1), B.EISEN[4]); _put(a, innen & (l % 2 == 0), B.EISEN[1])
        _put(a, innen & (q == qn // 2), B.EISEN[2])
        _put(a, (lx == 0) | (ly == 0), B.EISEN[0]); _put(a, (lx == w - 1) | (ly == h - 1), B.EISEN[3])


def rosette(base, top, x, y, r=40, seed=0):
    with _fenster(base, x - r, y - r, 2 * r + 1, 2 * r + 1) as (a, X, Y):
        if a is None: return
        dx, dy = X - x, Y - y
        d = np.hypot(dx, dy); w = np.arctan2(dy, dx)
        ring = (d // 8).astype(np.int64); seg = np.floor((w + math.pi) / math.tau * np.maximum(6, ring * 6)).astype(np.int64)
        t = N.hash2(ring, seg, seed + 251)
        innen = d <= r
        c = _leiter(B.PLATZ, np.where(t > 0.5, 0, 1)); c[ring % 2 == 1] = _leiter(B.OCKER, np.where(t > 0.5, 0, 1))[ring % 2 == 1]
        a[innen, :3] = c[innen]; a[innen, 3] = 255
        stern = (np.abs(np.abs(dx) - np.abs(dy)) * 3 < (r * 0.9 - d)) | (np.minimum(np.abs(dx), np.abs(dy)) * 4 < (r * 0.9 - d))
        _put(a, innen & stern & (d < r * 0.9), B.GRAU[2]); _put(a, innen & stern & (d < r * 0.9) & ((dx > 0) ^ (dy > 0) ^ (np.abs(dx) > np.abs(dy))), B.GRAU[0])
        _put(a, innen & (d % 8 < 1), B.PLATZ[3]); _put(a, innen & (d > r - 1.2), B.OCKER[3]); _put(a, d < 3, B.OCKER[2])


def fleck(base, top, x, y, r=10, art="oel", seed=0):
    farbe, anteil = {"oel": ((38, 38, 46), 0.26), "nass": (P.SHADOW, 0.15), "rost": (B.ROST[0], 0.22), "hell": ((255, 252, 240), 0.26)}[art]
    with _fenster(base, x - r - 2, y - r - 2, 2 * r + 5, 2 * r + 5) as (a, X, Y):
        if a is None: return
        d = np.hypot(X - x, (Y - y) * 1.25) / r + (N.value(X + URSPRUNG[0], Y + URSPRUNG[1], max(3, r // 2), seed + 261) - 0.5) * 0.9
        _ton(a, (d < 0.62) | ((d < 1) & ((X + Y) % 2 == 0)), farbe, anteil)                 # Kern voll, Rand gerastert
        _ton(a, (d < 0.3) & ((X + Y) % 2 == 0), farbe, anteil * 0.6)


def riss(base, top, x, y, laenge=40, winkel=0.6, seed=0):
    rng = N.rnd(seed * 7919 + (x + URSPRUNG[0]) * 31 + (y + URSPRUNG[1]) * 17)
    pts, px, py, w = [], float(x), float(y), winkel
    for i in range(int(laenge)):
        pts.append((int(round(px)), int(round(py))))
        w += rng.uniform(-0.5, 0.5); w = winkel + (w - winkel) * 0.8
        px += math.cos(w); py += math.sin(w)
        if rng.random() < 0.04 and i < laenge * 0.7:                           # kurzer Seitenast
            for j in range(1, int(rng.integers(4, 9))): pts.append((int(round(px + j * math.cos(w + 1.1))), int(round(py + j * math.sin(w + 1.1)))))
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    with _fenster(base, min(xs), min(ys), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1) as (a, X, Y):
        if a is None: return
        m = np.zeros(X.shape, bool)
        for qx, qy in pts:
            if X[0, 0] <= qx <= X[0, -1] and Y[0, 0] <= qy <= Y[-1, 0]: m[qy - Y[0, 0], qx - X[0, 0]] = True
        _ton(a, m, (30, 26, 22), 0.45)


def moos(base, top, x, y, r=12, seed=0):
    with _fenster(base, x - r, y - r, 2 * r + 1, 2 * r + 1) as (a, X, Y):
        if a is None: return
        d = np.hypot(X - x, Y - y) / r + (N.value(X + URSPRUNG[0], Y + URSPRUNG[1], 5, seed + 271) - 0.5) * 0.8
        lum = a[..., :3].astype(np.int32).sum(2)
        fuge = lum < np.median(lum) - 18                                        # Moos sitzt zuerst in den Fugen
        hh = N.hash2(X + URSPRUNG[0], Y + URSPRUNG[1], seed + 272)
        m = (d < 1) & ((fuge & (hh < 0.85)) | (hh < 0.30 * (1 - d)))
        _put(a, m, B.MOOS[2]); _put(a, m & (hh < 0.12), B.MOOS[0]); _put(a, m & (hh > 0.6) & (hh < 0.85), B.MOOS[1])


def laub(base, top, x, y, r=14, art="laub", seed=0):
    L = {"laub": B.LAUB, "bluete": B.BLUETE, "nadeln": [B.LAUB[2], B.LAUB[3], B.LAUB[1]]}[art]
    with _fenster(base, x - r, y - r, 2 * r + 2, 2 * r + 2) as (a, X, Y):
        if a is None: return
        X, Y = X + URSPRUNG[0], Y + URSPRUNG[1]; x, y = x + URSPRUNG[0], y + URSPRUNG[1]
        d = np.hypot(X - x, Y - y) / r
        hh = N.hash2(X, Y, seed + 281)
        kern = (hh < (0.035 if art == "nadeln" else 0.10) * (1.15 - d)) & (d < 1)
        zweit = (_schieb(kern, 1, 0) if art != "nadeln" else _schieb(kern, 1, 1)) & (N.hash2(X, Y, seed + 282) < 0.6)
        f = N.hash2(X, Y, seed + 283)
        for j, col in enumerate(L):
            sel = (f >= j / len(L)) & (f < (j + 1) / len(L))
            _put(a, kern & sel, col); _put(a, zweit & ~kern & _schieb(sel, 1, 0), L[min(j + 1, len(L) - 1)])


STREU = {"moos": moos, "laub": laub, "bluete": functools.partial(laub, art="bluete"), "nadeln": functools.partial(laub, art="nadeln"),
         "fleck": fleck, "riss": riss}


def streue(base, maske, art, dichte=0.3, seed=0, ox=0, oy=0):
    m = np.asarray(maske, bool)
    if not m.any(): return
    nahrand = ndi.distance_transform_edt(m) if art == "moos" else None
    bild = base if not isinstance(base, np.ndarray) else Image.fromarray(base)
    q = 48; alt = URSPRUNG[:]; URSPRUNG[:] = [ox, oy]
    for gy in range((oy // q), (oy + m.shape[0]) // q + 1):
        for gx in range((ox // q), (ox + m.shape[1]) // q + 1):
            if N.hash2(gx, gy, seed + 291) >= dichte: continue
            px = gx * q + int(N.hash2(gx, gy, seed + 292) * q) - ox; py = gy * q + int(N.hash2(gx, gy, seed + 293) * q) - oy
            if not (0 <= px < m.shape[1] and 0 <= py < m.shape[0] and m[py, px]): continue
            if nahrand is not None and nahrand[py, px] > 14: continue
            z = int(N.hash2(gx, gy, seed + 294) * 1000)
            if art == "fleck": fleck(bild, None, px, py, 4 + z % 6, ("oel", "nass", "nass", "rost", "hell")[z % 5], seed + z)
            elif art == "riss": riss(bild, None, px, py, 18 + z % 40, (z % 628) / 100, seed + z)
            elif art == "moos": moos(bild, None, px, py, 8 + z % 9, seed + z)
            else: STREU[art](bild, None, px, py, 8 + z % 10, seed=seed + z)
    URSPRUNG[:] = alt
    if bild is not base: base[...] = np.asarray(bild)


# ---------------------------------------------------------------- Katalog
def _katalog():
    """-> [(Abschnitt, Name, Funktion, feste Optionen, (Breite, Höhe), Anker, Untergrund im Musterbogen)]"""
    e = []
    def zu(abschnitt, name, fn, opt, mass, anker="lo", grund="gasse"): e.append((abschnitt, name, fn, opt, mass, anker, grund))
    for nm in FUELLER: zu("Flächen (fuelle / flaeche)", "boden_" + nm, flaeche, dict(w=192, h=128, klasse=nm), (192, 128), "lo", None)
    T = "Treppen, Rampen"
    for r in RICHT:
        wh = (64, 96) if r in ("oben", "unten") else (96, 64)
        zu(T, "treppe_" + r, treppe, dict(w=wh[0], h=wh[1], auf=r), wh)
    zu(T, "treppe_sand_oben", treppe, dict(w=64, h=96, auf="oben", material="sand"), (64, 96), "lo", "festung")
    zu(T, "treppe_hoch_oben", treppe, dict(w=64, h=96, auf="oben", tritt=10, stufe=0.3), (64, 96))
    zu(T, "treppe_schmal_oben", treppe, dict(w=32, h=96, auf="oben", wange=False), (32, 96))
    for r in RICHT:
        wh = (64, 128) if r in ("oben", "unten") else (128, 64)
        zu(T, "treppe_schacht_" + r, treppe, dict(w=wh[0], h=wh[1], auf=r, schacht=True), wh)
    for a_, b_ in (("oben", "rechts"), ("oben", "links"), ("unten", "rechts"), ("unten", "links"), ("rechts", "oben"), ("rechts", "unten"), ("links", "oben"), ("links", "unten")):
        zu(T, f"wendung_{a_}_{b_}", wendung, dict(w=96, h=96, erst=a_, dann=b_), (96, 96), "lo", "hang")
    for r in RICHT:
        wh = (96, 112) if r in ("oben", "unten") else (112, 96)
        zu(T, "kehre_" + r, kehre, dict(w=wh[0], h=wh[1], erst=r), wh, "lo", "hang")
    zu(T, "podest", podest, dict(w=64, h=64), (64, 64)); zu(T, "podest_sand", podest, dict(w=64, h=64, material="sand"), (64, 64), "lo", "festung")
    for r in RICHT:
        wh = (64, 128) if r in ("oben", "unten") else (128, 64)
        zu(T, "rampe_" + r, rampe, dict(w=wh[0], h=wh[1], auf=r), wh)
    zu(T, "rampe_sand_oben", rampe, dict(w=96, h=128, auf="oben", material="sand"), (96, 128), "lo", "festung")
    for r in RICHT:
        wh = (96, 160) if r in ("oben", "unten") else (160, 96)
        zu(T, "treppengasse_" + r, treppengasse, dict(w=wh[0], h=wh[1], auf=r), wh, "lo", "hof")
    S_ = "Straße, Kai, Platz"
    zu(S_, "zebra_h", zebra, dict(w=64, h=96, fahrt="h"), (64, 96), "lo", "strasse"); zu(S_, "zebra_v", zebra, dict(w=96, h=64, fahrt="v"), (96, 64), "lo", "strasse")
    for art in ("mitte", "rand", "halt", "gelb"): zu(S_, "markierung_" + art, markierung, dict(laenge=128, lage="h", art=art), (128, 6), "lo", "strasse")
    zu(S_, "markierung_mitte_v", markierung, dict(laenge=96, lage="v", art="mitte"), (2, 96), "lo", "strasse")
    for r in RICHT:
        wh = (128, 0) if r in ("oben", "unten") else (0, 128)
        zu(S_, "kaikante_" + r, kaikante, dict(laenge=128, seite=r), wh, "kante", ("kai", "wasser"))
        zu(S_, "bordstein_" + r, bordstein, dict(laenge=128, seite=r), wh, "kante", ("promenade", "strasse"))
    zu(S_, "rinnstein_h", rinnstein, dict(laenge=128, lage="h"), (128, 5)); zu(S_, "rinnstein_v", rinnstein, dict(laenge=96, lage="v"), (5, 96))
    for art in ("ocker", "grau", "rot"): zu(S_, "band_" + art, band, dict(w=160, h=8, art=art), (160, 8), "lo", "platz")
    zu(S_, "band_ocker_v", band, dict(w=8, h=96, art="ocker"), (8, 96), "lo", "platz")
    zu(S_, "rosette", rosette, dict(r=40), (81, 81), "m", "platz"); zu(S_, "rosette_klein", rosette, dict(r=24), (49, 49), "m", "platz")
    zu(S_, "poller_sockel", poller_sockel, {}, (16, 16), "m", "kai")
    D = "Kleinkram"
    for art, g in (("rund", "gasse"), ("eckig", "strasse"), ("klein", "platz")): zu(D, "kanaldeckel_" + art, kanaldeckel, dict(art=art), (16, 16), "m", g)
    zu(D, "gitter_h", gitter, dict(lage="h"), (18, 8), "m", "strasse"); zu(D, "gitter_v", gitter, dict(lage="v"), (8, 18), "m", "strasse")
    for art, g in (("oel", "strasse"), ("nass", "kai"), ("rost", "kai"), ("hell", "gasse")): zu(D, "fleck_" + art, fleck, dict(r=12, art=art), (28, 28), "m", g)
    zu(D, "riss", riss, dict(laenge=44), (48, 40), "m", "platz"); zu(D, "riss_asphalt", riss, dict(laenge=60, winkel=0.2), (64, 40), "m", "strasse")
    zu(D, "moos", moos, dict(r=16), (34, 34), "m", "gasse"); zu(D, "moos_hof", moos, dict(r=20), (42, 42), "m", "hof")
    for art, g in (("laub", "platz"), ("bluete", "gasse"), ("nadeln", "promenade")): zu(D, "laub_" + art if art != "laub" else "laub", laub, dict(r=16, art=art), (34, 34), "m", g)
    return e


_EINTRAEGE = _katalog()
KATALOG = {n: functools.partial(fn, **opt) for _, n, fn, opt, _, _, _ in _EINTRAEGE}
MASS = {n: (*mass, anker, grund) for _, n, _, _, mass, anker, grund in _EINTRAEGE}


# ---------------------------------------------------------------- Musterbogen und Szene
PAPIER = (236, 228, 208)


def _schrift(gr=12):
    for name in ("segoeui.ttf", "arial.ttf", "DejaVuSans.ttf"):
        try: return ImageFont.truetype(name, gr)
        except OSError: pass
    return ImageFont.load_default()


def demo(datei):
    BR, PAD, TXT = 1840, 16, 16
    kacheln, y, x, zeile_h = [], 12, 12, 0                                    # (x, y, w, h, name, abschnitt) im Fluss
    letzter = None
    for ab, n, fn, opt, (w, h), anker, grund in _EINTRAEGE:
        if anker == "lo" and grund is None: cw, ch = w, h
        elif anker == "kante": cw, ch = (w or 72), (h or 72)
        else: cw, ch = max(w + 2 * PAD, 72), h + 2 * PAD
        if ab != letzter or x + cw > BR - 12:
            x = 12; y += zeile_h + (30 if ab != letzter else 0); zeile_h = 0
        kacheln.append((x, y, cw, ch, n, ab if ab != letzter else None)); letzter = ab
        x += max(cw, 8 + 7 * len(n)) + 14; zeile_h = max(zeile_h, ch + TXT + 8)
    y_ueb = y + zeile_h + 30
    QW, QH = 56, 15                                                           # Flickenteppich in Feldern
    H = y_ueb + QH * FELD + 30
    base = Image.new("RGBA", (BR, H), (*PAPIER, 255)); top = Image.new("RGBA", (BR, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(base); f, fett = _schrift(12), _schrift(16)
    for x, y, cw, ch, n, ab in kacheln:
        fn = KATALOG[n]; w, h, anker, grund = MASS[n]
        if ab: d.text((12, y - 24), ab, fill=P.INK, font=fett)
        if anker == "kante":
            seite = n.rsplit("_", 1)[1]
            flaeche(base, top, x, y, cw, ch, grund[0], 3)
            if seite == "unten": flaeche(base, top, x, y + ch // 2, cw, ch - ch // 2, grund[1], 3); fn(base, top, x, y + ch // 2)
            elif seite == "oben": flaeche(base, top, x, y, cw, ch // 2, grund[1], 3); fn(base, top, x, y + ch // 2)
            elif seite == "rechts": flaeche(base, top, x + cw // 2, y, cw - cw // 2, ch, grund[1], 3); fn(base, top, x + cw // 2, y)
            else: flaeche(base, top, x, y, cw // 2, ch, grund[1], 3); fn(base, top, x + cw // 2, y)
        elif grund is None: fn(base, top, x, y, seed=3)
        else:
            flaeche(base, top, x, y, cw, ch, grund, 3)
            if anker == "m": fn(base, top, x + cw // 2, y + ch // 2)
            else: fn(base, top, x + (cw - w) // 2, y + (ch - h) // 2)
        d.rectangle([x - 1, y - 1, x + cw, y + ch], outline=P.INK)
        d.text((x, y + ch + 2), n, fill=P.INK, font=f)
    # Übergänge: boden() über einem Flickenteppich aller Klassen, links ohne, rechts mit Höhenkarte
    d.text((12, y_ueb - 24), "Übergänge: boden() über einem Flickenteppich aller Klassen (hochziehen, uebergaenge, hoehenschatten)", fill=P.INK, font=fett)
    namen = dict(enumerate(["wasser", "kai", "promenade", "gasse", "platz", "treppe", "rampe", "strasse", "mauerkrone", "hof", "gruen", "hang", "fels",
                            "meer", "flachwasser", "gras", "macchia", "geroell", "erde", "boeschung", "festung", "gasse_steil", "treppengasse"]))
    rng = N.rnd(11)
    kerne = [(rng.uniform(0, QW), rng.uniform(0, QH), z) for z in list(namen) * 2]
    gy, gx = np.mgrid[0:QH, 0:QW]
    R = np.argmin([np.maximum(np.abs(gx + 0.5 - kx), np.abs(gy + 0.5 - ky) * 1.3) for kx, ky, z in kerne], 0)
    R = np.array([z for kx, ky, z in kerne])[R]
    K = hochziehen(R, namen, seed=4)
    Hh = np.repeat(np.repeat(np.array([ky for kx, ky, z in kerne])[np.argmin([np.maximum(np.abs(gx + 0.5 - kx), np.abs(gy + 0.5 - ky) * 1.3) for kx, ky, z in kerne], 0)], FELD, 0), FELD, 1).astype(np.float32)
    teil = Image.new("RGBA", (QW * FELD, QH * FELD), (0, 0, 0, 255))
    boden(teil, K, namen, seed=4, hoehe=(QH - Hh) * 0.5)
    base.paste(teil, (12, y_ueb))
    for kx, ky, z in kerne:
        if R[int(ky), int(kx)] != z: continue
        tx, ty = 12 + int(kx * FELD) - 20, y_ueb + int(ky * FELD)
        bb = d.textbbox((tx, ty), namen[z], font=f)
        d.rectangle([bb[0] - 2, bb[1] - 1, bb[2] + 2, bb[3] + 1], fill=PAPIER); d.text((tx, ty), namen[z], fill=P.INK, font=f)
    Image.alpha_composite(base, top).convert("RGB").save(datei)
    print(datei, base.size, len(KATALOG), "Bausteine")


def _szene_plan(seed=1):
    """Klassen, Namen und Höhen der Szene (40 × 30 Felder): -> (K in Pixeln, namen, c = {name: zahl}, H in Metern)."""
    W, Hf = 40, 30
    nm = ["meer", "flachwasser", "fels", "hang", "macchia", "geroell", "mauerkrone", "gras", "gruen", "boeschung", "treppe", "rampe", "gasse",
          "hof", "treppengasse", "platz", "gasse_steil", "erde", "strasse", "promenade", "kai", "wasser", "festung"]
    c = {n: i for i, n in enumerate(nm)}; namen = dict(enumerate(nm))
    R = np.zeros((Hf, W), np.int16)
    def r(n, x0, y0, x1, y1): R[y0:y1 + 1, x0:x1 + 1] = c[n]
    r("meer", 0, 0, 39, 2); r("flachwasser", 0, 3, 39, 3); r("meer", 22, 3, 30, 3); r("fels", 0, 4, 39, 6); r("fels", 9, 3, 13, 3); r("flachwasser", 31, 4, 36, 4)
    r("hang", 0, 5, 8, 6); r("macchia", 29, 5, 39, 6); r("geroell", 12, 6, 17, 6); r("hang", 18, 6, 28, 6)
    r("hang", 0, 7, 39, 10); r("mauerkrone", 3, 7, 24, 10); r("festung", 3, 10, 24, 10); r("gras", 26, 7, 39, 9); r("gruen", 31, 8, 36, 10); r("macchia", 0, 7, 1, 9)
    r("boeschung", 0, 11, 39, 12); r("treppe", 10, 11, 11, 12); r("rampe", 19, 11, 21, 12)
    r("gasse", 0, 13, 39, 19)
    r("hof", 0, 14, 2, 18); r("treppengasse", 3, 13, 4, 19); r("hof", 5, 14, 9, 18); r("platz", 12, 14, 24, 19); r("gasse_steil", 25, 13, 26, 19)
    r("gruen", 27, 14, 31, 17); r("erde", 27, 18, 31, 18); r("hof", 34, 14, 39, 18)
    r("strasse", 0, 20, 39, 22); r("promenade", 0, 23, 39, 25); r("kai", 0, 26, 39, 26); r("wasser", 0, 27, 39, 29); r("kai", 28, 27, 30, 29)
    K = hochziehen(R, namen, seed=seed)
    Y, X = np.mgrid[0:Hf * FELD, 0:W * FELD]; fy = Y / FELD
    H = np.select([fy >= 20, fy >= 13, fy >= 11, fy >= 7, fy >= 3], [0.0, (20 - fy) * 0.85, 6 + (13 - fy) * 2.0, 12.0, (fy - 3) * 3.0], 0.0).astype(np.float32)
    H[(K == c["platz"])] = 2.6
    return K, namen, c, H


def szene(datei, seed=1):
    K, namen, c, H = _szene_plan(seed); W = K.shape[1] // FELD
    base = Image.new("RGBA", K.shape[::-1], (0, 0, 0, 255)); top = Image.new("RGBA", base.size, (0, 0, 0, 0))
    boden(base, K, namen, seed=seed, hoehe=H)
    F = FELD
    for i in range(0, W, 4):
        if not 27 <= i <= 31: poller_sockel(base, top, i * F + 16, 26 * F + 20, seed=i)
    for yy in (27, 28, 29): poller_sockel(base, top, 28 * F + 10, yy * F + 16); poller_sockel(base, top, 31 * F - 10, yy * F + 16)
    markierung(base, top, 0, 21 * F + 15, W * F, "h", "mitte", seed); zebra(base, top, 10 * F, 20 * F + 4, 64, 3 * F - 8, "h", seed)
    zebra(base, top, 25 * F, 20 * F + 4, 64, 3 * F - 8, "h", seed + 1)
    markierung(base, top, 9 * F + 20, 21 * F + 18, 3 * F // 2 - 4, "v", "halt", seed); markierung(base, top, 27 * F + 6, 20 * F + 4, 3 * F // 2 - 6, "v", "halt", seed)
    for gx_, gy_ in ((6, 20), (18, 23), (33, 20), (15, 20)): gitter(base, top, gx_ * F + 9, gy_ * F + (6 if gy_ == 20 else -6), "h")
    kanaldeckel(base, top, 14 * F, 21 * F + 6, "rund"); kanaldeckel(base, top, 30 * F + 8, 22 * F - 4, "eckig"); kanaldeckel(base, top, 11 * F, 16 * F, "rund")
    kanaldeckel(base, top, 22 * F, 24 * F + 10, "klein"); kanaldeckel(base, top, 33 * F, 16 * F + 8, "eckig"); gitter(base, top, 26 * F, 19 * F + 20, "h")
    rosette(base, top, 18 * F + 16, 17 * F, 44, seed)
    rinnstein(base, top, 12 * F, 14 * F - 5, 13 * F, "h", seed)
    wendung(base, top, 36 * F, 10 * F + 8, 96, 88, erst="oben", dann="links", breite=36, seed=seed)
    kehre(base, top, 0, 10 * F + 8, 80, 88, erst="oben", seed=seed)
    rampe(base, top, 14 * F, 11 * F, 64, 64, auf="oben", material="sand", seed=seed)
    for art, kl, di in (("moos", ("gasse", "gasse_steil", "treppengasse", "hof"), 0.6), ("laub", ("platz", "hof", "gasse", "promenade"), 0.22), ("bluete", ("hof", "gasse"), 0.12),
                        ("nadeln", ("promenade", "mauerkrone"), 0.15), ("fleck", ("kai", "strasse", "promenade", "platz", "gasse"), 0.25), ("riss", ("kai", "strasse", "platz", "mauerkrone"), 0.12)):
        streue(base, np.isin(K, [c[k_] for k_ in kl]), art, di, seed + len(art))
    Image.alpha_composite(base, top).convert("RGB").save(datei)
    print(datei, base.size)


def pruefe():
    """Selbstprüfung: gleiches Bild bei gleichem Aufruf, nahtloses Fensterstück, jeder Baustein auch über den Bildrand hinaus."""
    assert set(KLASSEN) <= set(FUELLER)
    q = np.arange(-3000, 3000, 7); assert (_hash2(q, q[::-1], 5) == _hash_alt(q, q[::-1], 5)).all(), "hash2 weicht von noise.hash2 ab"
    K, namen, c, H = _szene_plan()
    bild = lambda: np.zeros(K.shape + (4,), np.uint8)
    a, b = bild(), bild()
    boden(a, K, namen, 1, H); boden(b, K, namen, 1, H)
    assert (a == b).all() and (a[..., 3] == 255).all(), "nicht wiederholbar oder Lücken"
    x0, y0, x1, y1, r = 320, 224, 992, 736, 64                                # Fensterstück mit eigenem Ursprung, r = Rand
    t = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    boden(t, K[y0:y1, x0:x1], namen, 1, H[y0:y1, x0:x1], ox=x0, oy=y0)
    ab = (t[r:-r, r:-r] != a[y0 + r:y1 - r, x0 + r:x1 - r]).any(2)
    assert ab.mean() < 0.002, f"Fensterstück weicht ab: {ab.mean():.4f}"
    for n, fn in KATALOG.items():
        for xy in ((-20, -20), (230, 230)):
            zwei = []
            for _ in range(2):
                base = Image.new("RGBA", (256, 256), (*B.KAI[1], 255)); top = Image.new("RGBA", (256, 256))
                fn(base, top, *xy); zwei.append(np.asarray(base).copy())
                assert not np.asarray(top).any(), n
            assert (zwei[0] == zwei[1]).all(), n
    print("ok:", len(FUELLER), "Füller,", len(KATALOG), "Bausteine, Abweichung im Fensterstück", f"{ab.mean():.5f}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a == ["pruef"]: pruefe()
    elif len(a) == 2 and a[0] in ("demo", "szene"): {"demo": demo, "szene": szene}[a[0]](a[1])
    else: print(__doc__.split("Aufruf:")[1])
