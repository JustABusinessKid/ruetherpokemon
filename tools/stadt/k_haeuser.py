"""Zeichen-Bausteine „Häuser, Dächer, Fronten“ für die Stadtkarte (Ibiza-Stadt). Reine Zeichenfunktionen auf PIL-Bildern,
ohne Wissen über die Lage der Stadt. Stil der Hotelkarte (tools/ibiza/): Draufsicht mit sichtbarer Front, Dach von oben,
Fassade zum unteren Bildrand, Licht von links oben, Pixelkunst ohne Weichzeichner, feste Palette (pal_haeuser.py).

Schnittstelle
=============
Einheiten: Pixel. 32 Pixel je Feld, 16 Pixel je Meter. `base` und `top` sind zwei RGBA-Bilder gleicher Größe: `base` liegt unter
den Figuren, `top` darüber (Markisen, Hängeschilder, Leinen, Sonnensegel). Alle Koordinaten sind Bildpixel; was über den Bildrand
ragt, wird abgeschnitten. Gleicher Aufruf, gleiches Bild: Ein Haus hängt nur von Grundriss (relativ zu seiner Ecke), Angaben und
`seed` ab, nicht vom Fensterausschnitt (ganzzahlig verschieben ändert nichts).
Ein Haus bleibt ganz in seinem Grundriss: oben das Dach, unten die Front (Erdgeschoss 30 px, Obergeschoss 22 px, Attika 4 px;
ist der Grundriss zu flach, werden Geschosse gestaucht oder gestrichen). Der Grundriss ist fest (nicht begehbar). Nur Auslage,
Markise und Hängeschild einer Front ragen bis 22 px (0,7 Feld) unter die Unterkante auf die Gasse: Das Feld davor bleibt begehbar,
die Auslage steht in `base`, die Markise in `top`.

haeuser(base, top, liste, schatten=True) -> [angaben, …]
    Viele Häuser auf einmal: der Weg für `bau`. Schlagschatten aller Häuser werden einmal gemeinsam auf den Boden gelegt (nichts
    wird doppelt dunkel), höhere Häuser werfen Schatten auf niedrigere Nachbardächer. Jeder Eintrag ist ein dict mit den
    Angaben von haus(): polygon, geschosse, stil, seed, front, dach, sockel, verdeckt, dachzeug, boden.
    Beispiel: haeuser(base, top, [dict(polygon=[(64, 64), (160, 64), (160, 224), (64, 224)], geschosse=3, stil='ocker', seed=7, front='keramik')])
haus(base, top, polygon, geschosse=2, stil='weiss', seed=0, front=None, dach=None, sockel=0, verdeckt=0, dachzeug=True, boden=0, schatten=True) -> angaben
    Ein Stadthaus aus beliebigem Grundriss. polygon: Liste von (x, y). geschosse 1 bis 5. stil: Name aus STILE (weiss, kalk, ocker,
    sand, lachs, himmel, stein, blausockel) oder dict(stil='ocker', laden=[C.BLAU], tuer=[…], alter=0.8, putz=…) für Ausnahmen.
    front: None (Wohnhaus mit Tür), Art als Text oder dict(art='fisch', farbe=C.BLAU, auslage=False, breite=96); Arten siehe FRONTEN.
    dach: None (nach Stil gewürfelt), 'flach' (gekalkt), 'terrasse' (Tonplatten, Möbel), 'ziegel', 'grau' (Kies, Technik).
    sockel: Pixel Bruchsteinsockel unter dem Erdgeschoss mit Außentreppe zur Tür (Haus am Hang). verdeckt: so viele Pixel der Front
    sind unten von einem Haus davor verdeckt (gestaffelte Häuser; macht hanghaus() von selbst). dachzeug: True, False oder Liste von
    Namen aus DACHZEUG. boden: Pixel, die das Haus über der Karte steht (nur für die Schattenlänge).
    angaben: dict(box=(x0, y0, x1, y1), hoehe=Pixel, fenster=[(x, y)…], tueren=[(x, y)…], schilder=[(x, y)…], licht=[(x, y)…]) in
    Bildpixeln, gedacht für Nachtlicht (Fenster, Leuchtkasten der Bars) und Türplätze.
    Beispiel: haus(base, top, [(320, 96), (420, 80), (440, 230), (330, 240)], 4, 'weiss', seed=3, front='mode')
reihe(base, top, polygon, seed=0, geschosse=(2, 4), stile=(…), fronten=None, breite=(64, 112), dach=None, richtung='auto', steigung=0, sockel=0, schatten=True) -> [angaben, …]
    Häuserzeile ohne Lücke aus einem Block: Der Grundriss wird in Häuser von `breite` Pixeln geteilt, Nachbarn teilen die Wand,
    Höhe und Farbe wechseln von Haus zu Haus. richtung 'quer' teilt nebeneinander (Fronten nach unten), 'tief' hintereinander
    (nur das vorderste zeigt die ganze Front, die hinteren ragen darüber hinaus), 'auto' nach der Form. fronten: None, eine Art
    für alle oder eine Liste (None = Wohnhaus) der Reihe nach. steigung: Pixel, die jedes hintere Haus höher steht ('tief').
    reihe_liste(polygon, …) mit denselben Angaben liefert nur die Einträge, um sie mit anderen in einem haeuser()-Aufruf zu setzen.
    Beispiel: reihe(base, top, [(0, 300), (640, 300), (640, 470), (0, 470)], seed=5, fronten=['souvenir', None, 'eis', 'tapas'])
hanghaus(base, top, polygon, geschosse=2, stil='weiss', seed=0, stufen=2, steigung=36, sockel=10, front=None, schatten=True) -> [angaben, …]
    Gestaffeltes Haus am Hang (unten im Bild ist bergab): `stufen` Kuben hintereinander, jeder `steigung` Pixel höher (36 zeigt
    vom hinteren Kubus genau ein Geschoss über dem Dach des vorderen), vorn Bruchsteinsockel mit Außentreppe. Beispiel: hanghaus(base, top, [(0, 0), (128, 0), (128, 256), (0, 256)], 2, 'kalk', seed=1, stufen=3)
front(base, top, x, y, breite, art, seed=0, hoehe=30, farbe=None, auslage=True, wand=None) -> angaben
    Nur das Erdgeschoss als Laden, Lokal oder Bar auf eine vorhandene Wand: (x, y) ist das linke Ende auf der Bodenlinie, die Front
    reicht `hoehe` Pixel hinauf und bis 22 px hinunter (Auslage in base, Markise in top). wand: Stil, mit dem die Fläche vorher
    verputzt wird (sonst bleibt stehen, was dort ist). Grundfläche: keine eigene; das Feld davor bleibt begehbar.
    Läden: souvenir, keramik, mode, schmuck, leder, hut, galerie, likör, markt, decke. Lokale: fisch, paella, tapas, pizza, eis,
    bäckerei, saft, imbiss, fein, bodega. Bars (bei Tag: Rollladen unten, Leuchtkasten aus): cocktail, pub, live, tanz (dach und
    strand zeichnen wie cocktail). Beispiel: front(base, top, 96, 480, 96, 'paella', seed=2)
leine(base, top, x0, y0, x1, y1, art='kabel', seed=0)
    Etwas Gespanntes zwischen zwei Punkten, nur in top: kabel (Stromkabel), waesche, lichter (Lichterkette, bei Tag aus), wimpel.
    Geht auch quer über die Gasse (steil im Bild): Wäsche und Wimpel hängen dann seitlich. Darunter bleibt alles begehbar.
    Beispiel: leine(base, top, 100, 200, 260, 210, 'waesche', seed=4)
sonnensegel(base, top, punkte, farbe=None, seed=0)
    Tuch über der Gasse zwischen drei oder vier Punkten, nur in top; darunter bleibt alles begehbar.
    Beispiel: sonnensegel(base, top, [(100, 100), (200, 96), (204, 160), (98, 150)], seed=1)
Besondere Bauten: (x, y) ist die linke obere Ecke des Grundrisses, breite x tiefe Pixel, alles fest, Schatten wie bei haus():
markthalle(base, top, x, y, breite=320, tiefe=160, seed=0)       Mercat Vell: Säulenreihe, Ziegeldach, Stände. 10 x 5 Felder.
faehrterminal(base, top, x, y, breite=384, tiefe=160, seed=0)    Glasfront, Vordach (top), Schalter. 12 x 5 Felder.
hotel(base, top, x, y, breite=224, tiefe=176, geschosse=4, seed=0)  kleines Hotel mit Balkonen, Eingang, Dachterrasse mit Becken. 7 x 5,5 Felder.
kirche(base, top, x, y, breite=224, tiefe=384, seed=0)           Sant Domingo: weißes Schiff, Ziegelkuppeln, Glockengiebel. 7 x 12 Felder.
rathaus(base, top, x, y, breite=352, tiefe=144, seed=0)          Arkaden, Balkon mit Fahnen, Uhr. 11 x 4,5 Felder.
    Beispiel: kirche(base, top, 640, 96)
Hilfen: hoehe_px(geschosse, sockel=0) Fronthöhe in Pixeln · schatten_maske(sh, polygon, hoehe) und schatten_anwenden(base, sh)
für eigene Schlagschatten (sh: numpy bool in Bildgröße) · STILE, FRONTEN, DACHZEUG, AUSLAGEN, ZEICHEN als Listen der Namen.
KATALOG = { name: funktion }: alle Bausteine; Varianten in VARIANTEN[name].
Aufruf: python tools/stadt/k_haeuser.py demo datei.png   (Musterbogen) · szene datei.png   (ein Stück Stadt, 40 x 30 Felder)
"""
import math
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

_HIER = str(Path(__file__).resolve().parent)
if _HIER not in sys.path: sys.path.append(_HIER)
from k_haeuser_ibiza import N, P, SP          # noqa: E402
import pal_haeuser as C                      # noqa: E402
import k_haeuser_teile as T                  # noqa: E402
import k_haeuser_dach as D                   # noqa: E402
import k_haeuser_front as F                  # noqa: E402
from k_haeuser_front import AT, EG, OG, VOR, OBEN, setze   # noqa: E402

FELD = 32
RL, RO, RR, RU = 4, 4, 4, VOR + 2            # Rand des Hausbilds um den Grundriss
INK = C.INK
STILE = list(C.STILE)
FRONTEN = [k for k in F.ARTEN if k != 'hotel']
DACHZEUG = list(T.DACHZEUG)
AUSLAGEN = list(T.AUSLAGEN)
ZEICHEN = list(T.ZEICHEN)
_SPEICHER = {}


def _stil(stil):
    if isinstance(stil, dict):
        s = dict(C.STILE.get(stil.get('stil', 'weiss'), C.STILE['weiss'])); s.update({k: v for k, v in stil.items() if k != 'stil'}); return s
    return C.STILE.get(stil, C.STILE['weiss'])


def hoehe_px(geschosse, sockel=0):
    """Höhe der Front in Pixeln für so viele Geschosse (ungestaucht)."""
    return AT + (max(1, int(geschosse)) - 1) * OG + EG + int(sockel)


def _masse(n, sockel, grenze):
    """Geschosse und Geschosshöhen so wählen, dass die Front in die Tiefe des Grundrisses passt."""
    n = max(1, min(6, int(n)))
    while True:
        for eg in (EG, 24):
            if AT + sockel + eg + (n - 1) * OG <= grenze: return n, eg, OG, sockel
        if n > 1:
            og = int((grenze - AT - sockel - 24) // (n - 1))
            if og >= 16: return n, 24, og, sockel
            n -= 1
        elif sockel: sockel = 0
        else: return 1, int(max(12, min(24, grenze - AT))), OG, 0


def _laeufe(mask):
    """Je Pixel der Abstand zur Unterkante (db) und zur Oberkante (dt) seines senkrechten Laufs."""
    h = mask.shape[0]; z = np.arange(h)[:, None]
    unter = np.minimum.accumulate(np.where(mask, h, z)[::-1], axis=0)[::-1]      # nächste freie Zeile darunter
    ueber = np.maximum.accumulate(np.where(mask, -1, z), axis=0)                 # nächste freie Zeile darüber
    db = np.where(mask, unter - z, 0); dt = np.where(mask, z - ueber, 0)
    return db, dt


def _kanten(pts, mask):
    """Kanten des Grundrisses, die nach unten zeigen: (x0, Unterkante je Spalte, Steigung)."""
    n = len(pts); h, w = mask.shape
    fl = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    sgn = 1 if fl > 0 else -1
    out = []
    for i in range(n):
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % n]
        L = math.hypot(bx - ax, by - ay)
        if L < 1 or -(bx - ax) / L * sgn < 0.08: continue
        if ax > bx: ax, ay, bx, by = bx, by, ax, ay
        x0, x1 = int(math.ceil(ax)), min(w - 1, int(math.floor(bx)))
        if x1 - x0 < 1: continue
        xs = np.arange(x0, x1 + 1)
        yb = np.round(ay + (by - ay) * (xs - ax) / max(1e-6, bx - ax)).astype(int)
        for k, x in enumerate(xs):                                    # an die gerasterte Maske anlegen
            y = min(h - 2, max(1, int(yb[k]))); t = 0
            while t < 4 and y > 1 and not mask[y, x]: y -= 1; t += 1
            t = 0
            while t < 3 and y < h - 2 and mask[y + 1, x]: y += 1; t += 1
            yb[k] = y
        out.append((x0, yb, (by - ay) / max(1e-6, bx - ax)))
    return out


def _lege(ziel, streifen, x0, yb, hvis, db=None, fid=None, nr=0):
    """Geraden Fassadenstreifen spaltenweise an die Unterkante yb legen (schräge Kanten scheren ihn)."""
    wf = len(yb); rows = min(streifen.shape[0], hvis) if db is not None else streifen.shape[0]
    J = np.arange(rows)[:, None]
    Yz = yb[None, :] - hvis + 1 + J; Xz = np.broadcast_to(x0 + np.arange(wf)[None, :], Yz.shape); J = np.broadcast_to(J, Yz.shape)
    ok = (Yz >= 0) & (Yz < ziel.shape[0]) & (Xz >= 0) & (Xz < ziel.shape[1]) & (streifen[:rows, :wf, 3] > 0)
    if db is not None:
        ok &= db[np.clip(Yz, 0, ziel.shape[0] - 1), np.clip(Xz, 0, ziel.shape[1] - 1)] == hvis - J
        fid[Yz[ok], Xz[ok]] = nr
    ziel[Yz[ok], Xz[ok]] = streifen[:rows, :wf][ok]


def _dachwahl(st, rng):
    namen = list(st['dach']); g = np.array([st['dach'][k] for k in namen], float)
    return namen[int(rng.choice(len(namen), p=g / g.sum()))]


def _bau(poly, n, st, seed, front, dach, sockel, verdeckt, zeug):
    """Hausbild aus einem Grundriss relativ zu seiner linken oberen Ecke. Liefert dict(spr, top, mask, roof, H, info)."""
    rng = N.rnd(seed * 7919 + 13)
    w = int(math.ceil(max(p[0] for p in poly))) + 1 + RL + RR; h = int(math.ceil(max(p[1] for p in poly))) + 1 + RO + RU
    pts = [(x + RL, y + RO) for x, y in poly]
    mi = Image.new('L', (w, h), 0); ImageDraw.Draw(mi).polygon(pts, fill=1, outline=1)
    mask = np.asarray(mi).astype(bool); mask[-1] = False
    db, dt = _laeufe(mask)
    kanten = _kanten(pts, mask)
    brauchbar = [i for i, k in enumerate(kanten) if abs(k[2]) <= .7] or list(range(len(kanten)))
    haupt = max(brauchbar, key=lambda i: len(kanten[i][1])) if kanten else -1
    # Tiefe des Grundrisses hinter der flachsten Front: Davon darf die Front höchstens 70 % nehmen
    tf = [float(np.median(dt[k[1], k[0] + np.arange(len(k[1]))])) for i, k in enumerate(kanten) if i in brauchbar and len(k[1]) >= 24]
    sp = mask.sum(axis=0); tiefe = min(tf) if tf else (float(np.median(sp[sp > 0])) if mask.any() else 0.0)
    grenze = tiefe - max(12.0, tiefe * 0.3)
    if verdeckt > 0:
        n = max(1, int(n)); eg, og = EG, OG
        H = AT + (n - 1) * og + eg + sockel; hvis = int(max(3, min(H - verdeckt, grenze)))
    else:
        n, eg, og, sockel = _masse(n, sockel, grenze)
        H = AT + (n - 1) * og + eg + sockel; hvis = H
    wall = mask & (db <= hvis); roof = mask & ~wall
    p = st['putz']
    a = np.zeros((h, w, 4), np.uint8)
    a[mask, 3] = 255; a[wall, :3] = p[2]
    art = dach or _dachwahl(st, rng)
    D.dachflaeche(a, roof, art, st, rng)
    davor = np.zeros((h, w, 4), np.uint8); ueber = np.zeros((h, w, 4), np.uint8)
    info = dict(fenster=[], tueren=[], schilder=[], licht=[])
    fid = np.zeros((h, w), np.int16)
    for i, (x0, yb, sl) in enumerate(kanten):
        wf = len(yb); seite = 1 if sl < -0.2 else -1 if sl > 0.2 else 0
        r2 = N.rnd(seed * 31 + i * 977 + 5)
        if wf < 14 or abs(sl) > 1.6 or eg < 20:                       # bau: gestauchtes Erdgeschoss (sehr flacher Grundriss aus OSM) bekommt nur Putz, Fenster und Tuer haetten keinen Platz
            _lege(a, F.putzwand(wf, H, st, {-1: 0, 0: 1, 1: 2}[seite], r2, sockel), x0, yb, hvis, db, fid, i + 1)
            continue
        ist = i == haupt
        wand, dv, ue, ang = F.fassade(wf, eg, og, n, st, r2, front=front if ist and eg >= 24 and hvis == H else None, seite=seite, sockel=sockel, haupt=ist, tuer_da=ist and hvis == H)
        _lege(a, np.asarray(wand), x0, yb, hvis, db, fid, i + 1)
        if hvis == H:
            _lege(davor, np.asarray(dv), x0, yb, H); _lege(ueber, np.asarray(ue), x0, yb, H)
        for name in info:
            for fx, fy in ang[name]:
                fx = int(min(wf - 1, max(0, fx)))
                if fy >= H - hvis: info[name].append((x0 + fx - RL, int(yb[fx]) - H + 1 + fy - RO))
    im = Image.fromarray(a)
    if zeug is not False and zeug != (): im = D.dachzeug(im, roof, art, rng, liste=zeug if isinstance(zeug, (list, tuple)) else None)
    a = np.asarray(im).copy()
    a[wall & np.roll(roof, 1, axis=0), :3] = p[4]                              # Traufe
    nachbar = np.roll(fid, 1, axis=1)
    a[wall & (fid > 0) & (nachbar > 0) & (fid != nachbar), :3] = p[3]         # Hausecke zwischen zwei Wänden
    a[mask & ~ndi.binary_erosion(mask), :3] = INK
    m = davor[..., 3] > 0; a[m] = davor[m]
    ys, xs = np.nonzero(mask)
    return dict(spr=Image.fromarray(a), top=Image.fromarray(ueber) if ueber[..., 3].any() else None, mask=mask, roof=roof, H=H, info=info, ys=ys, xs=xs, sch={})


def _hausbild(e):
    """Eintrag (dict wie bei haus) -> (bild, linke obere Bildecke x, y, boden); Bilder werden gemerkt."""
    poly = e['polygon']
    x0 = math.floor(min(p[0] for p in poly)); y0 = math.floor(min(p[1] for p in poly))
    rel = tuple((round(px - x0, 2), round(py - y0, 2)) for px, py in poly)
    zeug = e.get('dachzeug', True); zeug = tuple(zeug) if isinstance(zeug, (list, tuple)) else zeug
    key = (rel, e.get('geschosse', 2), repr(e.get('stil', 'weiss')), e.get('seed', 0), repr(e.get('front')), e.get('dach'), e.get('sockel', 0), e.get('verdeckt', 0), zeug)
    if key not in _SPEICHER:
        if len(_SPEICHER) > 800: _SPEICHER.clear()
        _SPEICHER[key] = _bau(rel, e.get('geschosse', 2), _stil(e.get('stil', 'weiss')), int(e.get('seed', 0)), e.get('front'), e.get('dach'), int(e.get('sockel', 0)), int(e.get('verdeckt', 0)), zeug)
    return _SPEICHER[key], x0 - RL, y0 - RO, int(e.get('boden', 0))


def _wurf(rec, hh):
    """Schlagschatten eines Baus auf ebenem Boden: Maske nach rechts unten gezogen (Länge halbe Höhe), Versatz (0, 0) zum Bild."""
    if hh not in rec['sch']:
        L = max(2, int(hh * 0.5)); m = rec['mask']; h, w = m.shape
        s = np.zeros((h + L // 2 + 2, w + L + 2), bool); s[:h, :w] = m
        reach, k = 0, 2
        while reach < L:
            k = min(k, L - reach) or 1
            t = np.zeros_like(s); t[k // 2:, k:] = s[:s.shape[0] - k // 2, :s.shape[1] - k]; s |= t
            reach += k; k *= 2
        rec['sch'][hh] = s
    return rec['sch'][hh]


def _oder(ziel, teil, ox, oy, wert=None):
    """teil (bool) an (ox, oy) in ziel einodern (oder wert setzen), abgeschnitten."""
    H, W = ziel.shape; h, w = teil.shape
    x0, y0, x1, y1 = max(0, ox), max(0, oy), min(W, ox + w), min(H, oy + h)
    if x1 <= x0 or y1 <= y0: return
    t = teil[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    if wert is None: ziel[y0:y1, x0:x1] |= t
    else: ziel[y0:y1, x0:x1][t] = wert


def schatten_anwenden(base, sh, ox=0, oy=0):
    """Schattenmaske (numpy bool; Bildgröße oder ein Ausschnitt ab (ox, oy)) auf base anwenden: ein fester Schattenton je Farbe,
    wie tools/ibiza/render.shade."""
    if not sh.any(): return
    ys, xs = np.nonzero(sh); x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    a = np.asarray(base.crop((x0 + ox, y0 + oy, x1 + ox, y1 + oy)).convert('RGBA')).copy()
    m = sh[y0:y1, x0:x1] & (a[..., 3] > 0)
    a[m, :3] = (a[m, :3].astype(np.float32) * 0.66 + np.array(C.SCHATTEN, np.float32) * 0.34).astype(np.uint8)
    base.paste(Image.fromarray(a), (x0 + ox, y0 + oy))


def schatten_maske(sh, polygon, hoehe):
    """Schlagschatten eines Grundrisses der Höhe `hoehe` (Pixel) in die Maske sh (numpy bool, Bildgröße) eintragen."""
    x0 = math.floor(min(p[0] for p in polygon)); y0 = math.floor(min(p[1] for p in polygon))
    w = int(math.ceil(max(p[0] for p in polygon))) - x0 + 2; h = int(math.ceil(max(p[1] for p in polygon))) - y0 + 2
    mi = Image.new('L', (w, h), 0); ImageDraw.Draw(mi).polygon([(x - x0, y - y0) for x, y in polygon], fill=1)
    _oder(sh, _wurf(dict(mask=np.asarray(mi).astype(bool), sch={}), int(hoehe)), x0, y0)


def _setze_bauten(base, top, bauten, schatten=True):
    """Bilder (rec, x, y, boden) setzen: gemeinsamer Bodenschatten, Schatten hoher Häuser auf niedrigeren Dächern, dann die Bilder."""
    BW, BH = base.size
    if schatten and bauten:                                                   # gerechnet wird nur im Rechteck um die Bauten
        gx0 = max(0, min(b[1] for b in bauten)); gy0 = max(0, min(b[2] for b in bauten))
        gx1 = min(BW, max(b[1] + b[0]['mask'].shape[1] + (b[0]['H'] + b[3]) // 2 + 4 for b in bauten)); gy1 = min(BH, max(b[2] + b[0]['mask'].shape[0] + (b[0]['H'] + b[3]) // 4 + 4 for b in bauten))
        W, H = gx1 - gx0, gy1 - gy0
        schatten = W > 0 and H > 0
    if schatten:
        belegt = np.zeros((H, W), bool); sh = np.zeros((H, W), bool)
        for rec, ox, oy, boden in bauten:
            _oder(belegt, rec['mask'], ox - gx0, oy - gy0); _oder(sh, _wurf(rec, rec['H'] + boden), ox - gx0, oy - gy0)
        schatten_anwenden(base, sh & ~belegt, gx0, gy0)
    for rec, ox, oy, boden in sorted(bauten, key=lambda b: b[2] + b[0]['mask'].shape[0]): setze(base, rec['spr'], ox, oy)
    if schatten and len(bauten) > 1:
        hk = np.zeros((H, W), np.int16); dach = np.zeros((H, W), bool)
        for rec, ox, oy, boden in bauten:
            _oder(hk, rec['mask'], ox - gx0, oy - gy0, rec['H'] + boden); _oder(dach, rec['roof'], ox - gx0, oy - gy0)
        ds = np.zeros((H, W), bool)
        unterschied = int(hk.max()) - int(hk[dach].min()) if dach.any() else 0     # nur so weit kann ein Dach das andere beschatten
        for k in range(2, unterschied // 2 + 1, 2):
            if k >= W or k // 2 >= H: break
            ds[k // 2:, k:] |= (hk[:H - k // 2, :W - k] - hk[k // 2:, k:]) >= 2 * k
        schatten_anwenden(base, ds & dach, gx0, gy0)
    for rec, ox, oy, boden in bauten:
        if rec['top'] is not None: setze(top, rec['top'], ox, oy)
    out = []
    for rec, ox, oy, boden in bauten:
        i = {k: [(x + ox + RL, y + oy + RO) for x, y in v] for k, v in rec['info'].items()}
        i['box'] = (ox + RL, oy + RO, ox + rec['mask'].shape[1] - RR, oy + rec['mask'].shape[0] - RU); i['hoehe'] = rec['H']
        out.append(i)
    return out


# ------------------------------------------------------------------ Häuser
def haeuser(base, top, liste, schatten=True):
    """Viele Häuser auf einmal (siehe Schnittstelle)."""
    return _setze_bauten(base, top, [_hausbild(e) for e in liste], schatten)


def haus(base, top, polygon, geschosse=2, stil='weiss', seed=0, front=None, dach=None, sockel=0, verdeckt=0, dachzeug=True, boden=0, schatten=True):
    """Ein Stadthaus aus beliebigem Grundriss (siehe Schnittstelle)."""
    return haeuser(base, top, [dict(polygon=polygon, geschosse=geschosse, stil=stil, seed=seed, front=front, dach=dach, sockel=sockel, verdeckt=verdeckt, dachzeug=dachzeug, boden=boden)], schatten)[0]


def _schnitt(poly, a, b, achse=0):
    """Grundriss auf den Streifen a <= Koordinate[achse] <= b zuschneiden (Sutherland-Hodgman)."""
    for grenze, innen in ((a, lambda v: v >= a), (b, lambda v: v <= b)):
        out = []
        for i in range(len(poly)):
            p, q = poly[i], poly[(i + 1) % len(poly)]
            pi, qi = innen(p[achse]), innen(q[achse])
            if pi: out.append(p)
            if pi != qi:
                t = (grenze - p[achse]) / (q[achse] - p[achse])
                out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
        poly = out
        if len(poly) < 3: return []
    return poly


def _teile(lo, hi, breite, rng):
    """Strecke lo..hi in Stücke von etwa `breite` (min, max) teilen."""
    cuts = [lo]
    while hi - cuts[-1] > breite[1]:
        cuts.append(cuts[-1] + float(rng.integers(breite[0], breite[1] + 1)))
    if hi - cuts[-1] < breite[0] * 0.6 and len(cuts) > 1: cuts.pop()
    return cuts + [hi]


def reihe_liste(polygon, seed=0, geschosse=(2, 4), stile=('weiss', 'weiss', 'ocker', 'sand', 'kalk', 'lachs'), fronten=None, breite=(64, 112), dach=None, richtung='auto', steigung=0, sockel=0):
    """Wie reihe(), liefert aber nur die Liste der Einträge für haeuser() (zum Mischen mit anderen Häusern)."""
    rng = N.rnd(seed * 613 + 7)
    xs = [p[0] for p in polygon]; ys = [p[1] for p in polygon]
    if richtung == 'auto': richtung = 'quer' if (max(xs) - min(xs)) >= 0.8 * (max(ys) - min(ys)) else 'tief'
    g0, g1 = (geschosse, geschosse) if isinstance(geschosse, int) else geschosse
    stile = [stile] if isinstance(stile, (str, dict)) else list(stile)
    out = []; ng = ns = None
    def waehle(i):
        nonlocal ng, ns
        for _ in range(3):
            g = int(rng.integers(g0, g1 + 1))
            if g != ng: break
        for _ in range(3):
            s = stile[int(rng.integers(0, len(stile)))]
            if repr(s) != repr(ns): break
        ng, ns = g, s
        fr = fronten[i % len(fronten)] if isinstance(fronten, (list, tuple)) else fronten
        return g, s, fr
    if richtung == 'quer':
        cuts = _teile(min(xs), max(xs), breite, rng)
        for i in range(len(cuts) - 1):
            teil = _schnitt(list(polygon), cuts[i], cuts[i + 1], 0)
            if len(teil) < 3: continue
            g, s, fr = waehle(i)
            out.append(dict(polygon=teil, geschosse=g, stil=s, seed=seed * 131 + i, front=fr, dach=dach, sockel=sockel))
    else:
        cuts = _teile(min(ys), max(ys), breite, rng)
        vorn = None                                                           # Höhe über der Karte des Hauses davor
        for j in range(len(cuts) - 1):                                        # von vorn (unten) nach hinten
            i = len(cuts) - 2 - j
            teil = _schnitt(list(polygon), cuts[i], cuts[i + 1], 1)
            if len(teil) < 3: continue
            g, s, fr = waehle(j)
            hh = hoehe_px(g, sockel if j == 0 else 0); boden = j * steigung
            verdeckt = 0 if vorn is None else int(min(hh - 3, max(0, vorn - boden)))
            out.append(dict(polygon=teil, geschosse=g, stil=s, seed=seed * 131 + j, front=fr if j == 0 else None, dach=dach, sockel=sockel if j == 0 else 0, verdeckt=verdeckt, boden=boden))
            vorn = hh + boden
        out.reverse()
    return out


def reihe(base, top, polygon, seed=0, geschosse=(2, 4), stile=('weiss', 'weiss', 'ocker', 'sand', 'kalk', 'lachs'), fronten=None, breite=(64, 112), dach=None, richtung='auto', steigung=0, sockel=0, schatten=True):
    """Häuserzeile ohne Lücke aus einem Block (siehe Schnittstelle)."""
    return haeuser(base, top, reihe_liste(polygon, seed, geschosse, stile, fronten, breite, dach, richtung, steigung, sockel), schatten)


def hanghaus(base, top, polygon, geschosse=2, stil='weiss', seed=0, stufen=2, steigung=36, sockel=10, front=None, schatten=True):
    """Gestaffeltes Haus am Hang (siehe Schnittstelle)."""
    ys = [p[1] for p in polygon]; t = (max(ys) - min(ys)) / max(1, stufen)
    return haeuser(base, top, reihe_liste(polygon, seed, geschosse, [stil], front, (int(t), int(t) + 1), None, 'tief', steigung, sockel), schatten)


# ------------------------------------------------------------------ Front allein, Leinen, Sonnensegel
def front(base, top, x, y, breite, art, seed=0, hoehe=EG, farbe=None, auslage=True, wand=None):
    """Erdgeschossfront auf eine vorhandene Wand (siehe Schnittstelle)."""
    rng = N.rnd(seed * 31 + 5); x, y, breite, hoehe = int(x), int(y), int(breite), int(max(24, hoehe))
    if wand is not None: setze(base, Image.fromarray(F.putzwand(breite, hoehe, _stil(wand), 1, rng)), x, y - hoehe)
    fw, fd, fu, ang = F.front_bild(breite, hoehe, art, rng, farbe, auslage)
    setze(base, fw, x, y - hoehe); setze(base, fd, x, y - hoehe - OBEN); setze(top, fu, x, y - hoehe - OBEN)
    return dict(box=(x, y - hoehe, x + breite, y), tueren=[(x + ang['tuer'], y - 1)], schilder=[(x + ang['schild'][0], y - hoehe + ang['schild'][1])], licht=[(x + a, y - hoehe + b) for a, b in ang['licht']], fenster=[], hoehe=hoehe)


def leine(base, top, x0, y0, x1, y1, art='kabel', seed=0):
    """Gespanntes zwischen zwei Punkten in top: kabel, waesche, lichter, wimpel. Quer über eine Gasse (steil im Bild) hängen
    Wäsche und Wimpel seitlich an der Leine."""
    rng = N.rnd(seed * 17 + 3); d = ImageDraw.Draw(top)
    L = math.hypot(x1 - x0, y1 - y0); steil = abs(y1 - y0) > abs(x1 - x0)
    hang = max(2, int(L / (14 if art == 'kabel' else 22)))
    def bogen(t, h):                                                         # Punkt auf der durchhängenden Leine
        z = h * math.sin(math.pi * t)
        return (x0 + (x1 - x0) * t + (z if steil else 0), y0 + (y1 - y0) * t + (0 if steil else z))
    n = max(2, int(L / 3))
    pts = [bogen(i / n, hang) for i in range(n + 1)]
    d.line(pts, fill=(58, 60, 66) if art == 'kabel' else (150, 150, 146))
    if art == 'kabel':
        d.line([bogen(i / n, hang + 3) for i in range(n + 1)], fill=(72, 74, 80))
    elif art == 'waesche':
        i = 2
        while i < n - 3:
            c = T.wahl(rng, C.STOFFE); (ax, ay) = pts[i]
            if steil:                                                        # Stück hängt quer zur Leine, mal breit, mal schmal
                b, l = int(rng.integers(5, 10)), int(rng.integers(5, 9))
                d.rectangle([ax + 1, ay, ax + b, ay + l], fill=c, outline=T.dunkel(c, .7)); d.line([(ax + 2, ay + l // 2), (ax + b - 1, ay + l // 2)], fill=T.hell(c, 26))
                d.point((ax, ay), fill=INK); i += (l + int(rng.integers(3, 7))) // 3 + 1
            else:
                b = int(rng.integers(1, 3)); l = int(rng.integers(6, 12)); (bx, by) = pts[min(n, i + b)]
                d.polygon([(ax, ay + 1), (bx, by + 1), (bx, by + l), (ax, ay + l)], fill=c); d.line([(bx, by + 2), (bx, by + l)], fill=T.dunkel(c, .8))
                d.point((ax, ay), fill=INK); d.point((bx, by), fill=INK); i += b + int(rng.integers(1, 3))
    elif art == 'lichter':
        for i, (px, py) in enumerate(pts[1:-1:2]):
            c = [(250, 240, 200), (246, 214, 150), (250, 240, 200), (236, 200, 190)][i % 4]
            d.rectangle([px - 1, py + 1, px, py + 2], fill=c); d.point((px, py + 3), fill=T.dunkel(c, .8))
    elif art == 'wimpel':
        for i in range(0, n - 1, 2):
            c = C.STOFFE[(i // 2 + seed) % 6]; (px, py), (qx, qy) = pts[i], pts[i + 2]
            sp = ((px + qx) / 2 + 6, (py + qy) / 2) if steil else ((px + qx) / 2, (py + qy) / 2 + 6)
            d.polygon([(px, py), (qx, qy), sp], fill=c, outline=T.dunkel(c, .75))
    for px, py in ((x0, y0), (x1, y1)): d.rectangle([px - 1, py - 1, px + 1, py + 1], fill=C.EISEN)


def sonnensegel(base, top, punkte, farbe=None, seed=0):
    """Sonnensegel über der Gasse (top): Tuch zwischen drei oder vier Punkten, leicht eingezogen, mit Nähten und Schattenrand."""
    rng = N.rnd(seed * 23 + 1)
    f = farbe or T.wahl(rng, [C.WEISS, C.SAND[:3], C.GELB, C.ORANGE, C.TUERKIS, C.ROSA])
    cx = sum(p[0] for p in punkte) / len(punkte); cy = sum(p[1] for p in punkte) / len(punkte)
    rand = []
    for i, p in enumerate(punkte):                                           # Kanten hängen nach innen durch
        q = punkte[(i + 1) % len(punkte)]
        for t in (0, .25, .5, .75):
            x, y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t; z = math.sin(math.pi * t) * .12
            rand.append((x + (cx - x) * z, y + (cy - y) * z))
    x0, y0 = int(min(p[0] for p in rand)) - 2, int(min(p[1] for p in rand)) - 2
    w, h = int(max(p[0] for p in rand)) - x0 + 4, int(max(p[1] for p in rand)) - y0 + 4
    im, d = T.neu(w, h); rel = [(x - x0, y - y0) for x, y in rand]
    d.polygon(rel, fill=f[1])
    a = np.asarray(im).copy(); m = a[..., 3] > 0; Y, X = np.mgrid[0:h, 0:w]
    a[m & (X + Y < (cx - x0) + (cy - y0)), :3] = f[0]                      # Lichtseite links oben
    naht = Image.new('L', (w, h), 0); dn = ImageDraw.Draw(naht)
    for p in punkte: dn.line([(p[0] - x0, p[1] - y0), (cx - x0, cy - y0)], fill=1)
    a[m & (np.asarray(naht) > 0), :3] = f[2]
    a[m & ~ndi.binary_erosion(m, iterations=2), :3] = f[2]
    a[m & ~ndi.binary_erosion(m), :3] = T.dunkel(f[2], .7)
    setze(top, Image.fromarray(a), x0, y0)
    d2 = ImageDraw.Draw(top)
    for p in punkte: d2.rectangle([p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1], fill=C.EISEN)


# ------------------------------------------------------------------ Besondere Bauten
import k_haeuser_bauten as B                 # noqa: E402

_R = (RL, RO, RR, RU)


def _besonders(base, top, name, fn, x, y, breite, tiefe, seed, schatten):
    key = (name, int(breite), int(tiefe), int(seed))
    if key not in _SPEICHER: _SPEICHER[key] = fn(int(breite), int(tiefe), int(seed), _R)
    return _setze_bauten(base, top, [(_SPEICHER[key], int(x) - RL, int(y) - RO, 0)], schatten)[0]


def markthalle(base, top, x, y, breite=320, tiefe=160, seed=0, schatten=True):
    """Markthalle mit Säulenreihe (Mercat Vell): Walmdach aus Ziegeln, dorische Säulen, Stände dazwischen. Fest, 10 x 5 Felder."""
    return _besonders(base, top, 'markthalle', B.markthalle, x, y, breite, tiefe, seed, schatten)


def faehrterminal(base, top, x, y, breite=384, tiefe=160, seed=0, schatten=True):
    """Fährterminal: Flachdach mit Glasband, Glasfront, Schalter, Vordach über dem Eingang (top). Fest, 12 x 5 Felder."""
    return _besonders(base, top, 'faehrterminal', B.faehrterminal, x, y, breite, tiefe, seed, schatten)


def kirche(base, top, x, y, breite=224, tiefe=384, seed=0, schatten=True):
    """Kirche mit Ziegelkuppeln (Sant Domingo): Schiff, Kapellenkuppeln, Hauptkuppel, Portal, Glockengiebel. Fest, 7 x 12 Felder."""
    return _besonders(base, top, 'kirche', B.kirche, x, y, breite, tiefe, seed, schatten)


def rathaus(base, top, x, y, breite=352, tiefe=144, seed=0, schatten=True):
    """Rathaus mit Arkaden: Bogengang, Balkon mit Fahnen, Uhrengiebel, Walmdach. Fest, 11 x 4,5 Felder."""
    return _besonders(base, top, 'rathaus', B.rathaus, x, y, breite, tiefe, seed, schatten)


HOTEL_STIL = dict(stil='weiss', balkone='alle', markisen=C.ORANGE, laden=[C.WEISS], alter=0.05)
HOTEL_DACH = ('becken', 'pergola', 'aufbau', 'schirmtisch', 'liegestuhl', 'liegestuhl', 'liegestuhl', 'beet', 'beet', 'klima', 'klima', 'toepfe')


def hotel(base, top, x, y, breite=224, tiefe=176, geschosse=4, seed=0, schatten=True):
    """Kleines Hotel: Balkon mit Markise an jeder Achse, Eingang mit Glastür, Dachterrasse mit Becken. Fest, 7 x 5,5 Felder."""
    return haus(base, top, [(x, y), (x + breite, y), (x + breite, y + tiefe), (x, y + tiefe)], geschosse, HOTEL_STIL, seed, dict(art='hotel', breite=min(breite - 24, 116)), 'terrasse', dachzeug=HOTEL_DACH, schatten=schatten)


KATALOG = {
    'haeuser': haeuser, 'haus': haus, 'reihe': reihe, 'reihe_liste': reihe_liste, 'hanghaus': hanghaus, 'front': front, 'leine': leine, 'sonnensegel': sonnensegel,
    'markthalle': markthalle, 'faehrterminal': faehrterminal, 'hotel': hotel, 'kirche': kirche, 'rathaus': rathaus,
    'schatten_maske': schatten_maske, 'schatten_anwenden': schatten_anwenden, 'hoehe_px': hoehe_px,
}
VARIANTEN = {
    'haus': dict(stil=STILE, geschosse=[1, 2, 3, 4, 5], dach=list(D.DACHARTEN), front=[None] + FRONTEN, dachzeug=DACHZEUG),
    'reihe': dict(richtung=['auto', 'quer', 'tief']), 'hanghaus': dict(stufen=[2, 3, 4]),
    'front': dict(art=FRONTEN + ['dach', 'strand'], auslage=AUSLAGEN, zeichen=ZEICHEN), 'leine': dict(art=['kabel', 'waesche', 'lichter', 'wimpel']),
}


# ------------------------------------------------------------------ Musterbogen und Szene
def _boden(w, h, seed=0):
    """Schlichtes Pflaster als Untergrund für Musterbogen und Szene (die echten Böden zeichnet k_boden)."""
    Y, X = np.mgrid[0:h, 0:w]
    d1, d2, ox, oy, idv = N.cells(X, Y, 9, seed)
    t = np.array([P.P1, P.P1, P.P0, P.P1, P.P2], np.uint8)[(idv * 5).astype(int) % 5]
    t[(d2 - d1) < 1.1] = P.P2
    t[N.hash2(X, Y, seed + 4) < .004] = P.P3
    return Image.fromarray(np.dstack([t, np.full((h, w), 255, np.uint8)]))


def _rechteck(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]


def _schrift(im, x, y, text, gross=False):
    d = ImageDraw.Draw(im)
    try: f = ImageFont.truetype('arial.ttf', 11)
    except OSError: f = ImageFont.load_default(); text = text.translate(str.maketrans({'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss', '·': '|'}))
    b = d.textbbox((x, y), text, font=f)
    d.rectangle([b[0] - 3, b[1] - 2, b[2] + 3, b[3] + 2], fill=P.PAPER if not gross else P.GOLD, outline=INK)
    d.text((x, y), text, fill=INK, font=f)


def demo(datei):
    """Musterbogen mit allen Bausteinen und Varianten, beschriftet."""
    W, H = 1760, 3560
    base = _boden(W, H, 3); top = Image.new('RGBA', (W, H), (0, 0, 0, 0)); L = []      # Beschriftungen zuletzt
    y = 30; L.append((20, y - 22, 'haus(): Stile (Zeilen) x Geschosse 1 bis 5', True))
    for i, st in enumerate(STILE):
        bx, by = 20 + (i // 4) * 860, y + (i % 4) * 232
        L.append((bx, by + 2, st, False))
        haeuser(base, top, [dict(polygon=_rechteck(bx + 70 + g * 150, by, 112, 196), geschosse=g + 1, stil=st, seed=i * 10 + g) for g in range(5)])
    y += 4 * 232 + 40; L.append((20, y - 22, 'Dach: flach, terrasse, ziegel, grau · Grundrisse: schief, gedreht, Winkel, Trapez, Sechseck', True))
    for i, da in enumerate(D.DACHARTEN):
        haus(base, top, _rechteck(20 + i * 200, y, 176, 190), 1, ['weiss', 'ocker', 'sand', 'weiss'][i], seed=40 + i, dach=da); L.append((20 + i * 200, y + 196, da, False))
    for i, po in enumerate(([(0, 20), (120, 0), (140, 170), (10, 190)], [(70, 0), (170, 80), (100, 190), (0, 100)], [(0, 0), (170, 0), (170, 90), (90, 90), (90, 190), (0, 190)], [(30, 0), (130, 0), (160, 190), (0, 190)], [(50, 0), (130, 0), (175, 95), (130, 190), (50, 190), (0, 95)])):
        haus(base, top, [(840 + i * 184 + px, y + py) for px, py in po], 2 + i % 3, STILE[(i * 3 + 1) % len(STILE)], seed=60 + i, front=[None, 'keramik', 'tapas', None, 'galerie'][i])
    y += 250; L.append((20, y - 22, 'Dachzeug (dachzeug=[...]): jedes Teil einzeln auf einer Terrasse', True))
    for i, nm in enumerate(DACHZEUG):
        bx, by = 20 + (i % 10) * 172, y + (i // 10) * 122
        haus(base, top, _rechteck(bx, by, 150, 96), 1, 'weiss', seed=i, dach='terrasse' if i % 2 else 'flach', dachzeug=[nm]); L.append((bx, by + 100, nm, False))
    y += 2 * 122 + 40; L.append((20, y - 22, "reihe(): quer mit Fronten · quer im schiefen Block · tief (hintereinander) · hanghaus(): 2, 3, 4 Stufen · haus(sockel=12)", True))
    reihe(base, top, _rechteck(20, y, 760, 180), seed=5, fronten=['souvenir', None, 'eis', None, 'tapas', 'cocktail', 'leder', None])
    reihe(base, top, [(820, y + 30), (1400, y), (1400, y + 190), (820, y + 200)], seed=8, geschosse=(1, 5), fronten=[None, 'mode', None, 'pizza', None])
    reihe(base, top, _rechteck(1460, y, 130, 470), seed=6, richtung='tief', stile=['weiss', 'kalk', 'ocker'])
    y2 = y + 230
    for i, n in enumerate((2, 3, 4)):
        hanghaus(base, top, _rechteck(20 + i * 190, y2, 150, 250), 2, ['kalk', 'weiss', 'kalk'][i], seed=20 + i, stufen=n); L.append((20 + i * 190, y2 + 254, 'hanghaus stufen=%d' % n, False))
    haus(base, top, _rechteck(600, y2 + 40, 170, 200), 2, 'weiss', seed=31, sockel=12); L.append((600, y2 + 254, 'haus sockel=12', False))
    reihe(base, top, _rechteck(820, y2 + 20, 580, 110), seed=12, geschosse=(1, 2), stile=['kalk', 'weiss', 'blausockel'], breite=(56, 90)); L.append((820, y2 + 134, "reihe flach: geschosse=(1, 2), breite=(56, 90)", False))
    y = y2 + 310; L.append((20, y - 22, 'front= Läden', True))
    def fronten(namen, y):
        for i, nm in enumerate(namen):
            bx = 20 + i * 172
            haus(base, top, _rechteck(bx, y, 150, 150), 2 + (i % 2), STILE[(i * 5 + 1) % 6], seed=100 + i * 7 + len(nm), front=nm, dach='terrasse' if i % 3 == 0 else None); L.append((bx, y + 176, nm, False))
    gr = lambda g: [k for k in FRONTEN if F.ARTEN[k]['g'] == g]
    fronten(gr('laden'), y); y += 230; L.append((20, y - 22, 'front= Lokale', True))
    fronten(gr('lokal'), y); y += 230; L.append((20, y - 22, 'front= Bars bei Tag (Rollladen unten, Leuchtkasten aus) · front() allein auf einer Wand · leine(): kabel, waesche, lichter, wimpel · sonnensegel()', True))
    fronten(gr('bar'), y)
    bx = 20 + 4 * 172 + 20
    haus(base, top, _rechteck(bx, y + 20, 330, 130), 2, dict(stil='kalk', alter=.9), seed=77, dach='flach')
    front(base, top, bx + 6, y + 149, 96, 'paella', seed=2, wand='kalk'); front(base, top, bx + 110, y + 149, 64, 'saft', seed=3, wand='kalk'); front(base, top, bx + 182, y + 149, 142, 'markt', seed=4, wand='kalk')
    L.append((bx, y + 176, "front(x, y, breite, art): paella 96, saft 64, markt 140", False))
    bx += 370
    reihe(base, top, _rechteck(bx, y - 30, 520, 70), seed=33, geschosse=(1, 1), breite=(80, 130))
    reihe(base, top, _rechteck(bx, y + 130, 520, 90), seed=34, geschosse=(1, 2), breite=(80, 130))
    for i, a in enumerate(('kabel', 'waesche', 'lichter', 'wimpel', 'waesche')): leine(base, top, bx + 30 + i * 80, y + 40, bx + 60 + i * 80, y + 131, a, seed=i)
    leine(base, top, bx + 10, y + 70, bx + 300, y + 76, 'lichter', 3); leine(base, top, bx + 300, y + 76, bx + 510, y + 64, 'wimpel', 4)
    sonnensegel(base, top, [(bx + 420, y + 42), (bx + 505, y + 42), (bx + 500, y + 128), (bx + 415, y + 130)], seed=2)
    y += 290; L.append((20, y - 22, 'Besondere Bauten: markthalle, faehrterminal, hotel · kirche, rathaus', True))
    markthalle(base, top, 20, y); faehrterminal(base, top, 380, y); hotel(base, top, 810, y); kirche(base, top, 1080, y); rathaus(base, top, 1340, y)
    for bx, nm in ((20, 'markthalle 320 x 160'), (380, 'faehrterminal 384 x 160'), (810, 'hotel 224 x 176'), (1080, 'kirche 224 x 384'), (1340, 'rathaus 352 x 144')): L.append((bx, y - 4, nm, False))
    markthalle(base, top, 20, y + 230, 256, 130, seed=2); rathaus(base, top, 320, y + 230, 256, 130, seed=1); kirche(base, top, 620, y + 215, 190, 190, seed=2); hotel(base, top, 850, y + 230, 180, 150, 3, seed=4)
    L.append((20, y + 216, 'andere Maße: markthalle 256 x 130, rathaus 256 x 130, kirche 190 x 190, hotel 180 x 150 mit 3 Geschossen', False))
    y += 450; L.append((20, y - 22, 'Auslagen (k_haeuser_teile.AUSLAGEN) und Zeichen der Schilder (ZEICHEN), doppelt groß', True))
    bogen = Image.new('RGBA', (860, 100), (*C.KALK[1], 255)); d = ImageDraw.Draw(bogen); rng = N.rnd(4)
    for i, (nm, (bw, fn)) in enumerate(T.AUSLAGEN.items()): fn(d, 24 + i * 42, 40, rng)
    for i, nm in enumerate(T.ZEICHEN): T.zeichen(d, 10 + i * 30, 60, nm, INK, C.ROT[1])
    base.paste(bogen.resize((1720, 200), Image.NEAREST), (20, y))
    for i, nm in enumerate(T.AUSLAGEN): L.append((24 + i * 84, y + 86 + (i % 2) * 12, nm, False))
    for i, nm in enumerate(T.ZEICHEN): L.append((20 + i * 60, y + 150 + (i % 3) * 13, nm, False))
    base.alpha_composite(top)
    for x, yy, t, g in L: _schrift(base, x, yy, t, g)
    base.save(datei)
    return base


def szene(datei):
    """Ein Stück Stadt nur aus diesen Bausteinen, 40 x 30 Felder: Hang mit gestaffelten Häusern, Platz mit Rathaus, Kirche und
    Markthalle, Ladengasse mit Leinen und Sonnensegeln, Lokalzeile mit Hotel zur Promenade."""
    W, H = 40 * FELD, 30 * FELD
    base = _boden(W, H, 9); top = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    L = []
    for i, (x, w, n, st) in enumerate(((16, 130, 3, 'kalk'), (176, 150, 2, 'weiss'), (352, 120, 3, 'kalk'), (500, 96, 2, 'weiss'))):      # Hang oben links
        L += reihe_liste(_rechteck(x, 6, w, 250), seed=50 + i, geschosse=2, stile=[st], breite=(250 // n, 250 // n + 1), richtung='tief', steigung=36, sockel=10)
    L += reihe_liste(_rechteck(16, 336, 592, 168), seed=4, fronten=['souvenir', 'keramik', None, 'mode', 'schmuck', 'hut', None, 'leder'], geschosse=(2, 4))                    # Ladengasse
    L += reihe_liste([(16, 580), (848, 580), (848, 780), (16, 760)], seed=7, geschosse=(3, 5), fronten=['fisch', 'eis', None, 'paella', 'cocktail', 'tapas', 'bäckerei', 'pub', 'pizza'])   # Lokalzeile
    L += reihe_liste([(1010, 470), (1264, 470), (1264, 560), (1010, 560)], seed=9, geschosse=(1, 2), stile=['weiss', 'blausockel'], breite=(70, 100), fronten=['galerie', None, 'likör'])
    L += [dict(polygon=[(640, 250), (700, 236), (716, 300), (654, 316)], geschosse=1, stil='weiss', seed=3)]
    L += reihe_liste([(16, 868), (700, 880), (700, 1010), (16, 1000)], seed=11, geschosse=(2, 3), dach=None)                                                                  # Dächer am unteren Rand (abgeschnitten)
    L += [dict(polygon=[(760, 880), (850, 850), (890, 950), (800, 985)], geschosse=2, stil='sand', seed=15), dict(polygon=_rechteck(930, 850, 150, 140), geschosse=2, stil='lachs', seed=16, dach='ziegel'),
          dict(polygon=[(1130, 860), (1290, 840), (1290, 1000), (1140, 1000)], geschosse=3, stil='weiss', seed=17, dach='terrasse')]                                                                      # Häuschen am Platz
    haeuser(base, top, L)
    rathaus(base, top, 640, 40); kirche(base, top, 1040, 24); markthalle(base, top, 660, 340, 320, 150); hotel(base, top, 900, 600, 224, 176)
    haus(base, top, [(1160, 610), (1262, 596), (1270, 770), (1168, 780)], 3, 'ocker', seed=21, front='saft')
    for i, (x, a) in enumerate(((60, 'waesche'), (150, 'lichter'), (236, 'wimpel'), (420, 'waesche'), (520, 'kabel'), (700, 'lichter'), (790, 'wimpel'))):
        leine(base, top, x, 503, x + 26, 582, a, seed=i)
    sonnensegel(base, top, [(292, 505), (372, 505), (368, 580), (296, 582)], seed=1); sonnensegel(base, top, [(596, 506), (668, 504), (664, 580), (600, 578)], seed=4)
    leine(base, top, 612, 420, 660, 430, 'kabel', 2); leine(base, top, 980, 440, 1040, 400, 'lichter', 5)
    base.alpha_composite(top)
    base.save(datei)
    return base


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] in ('demo', 'szene'):
        bild = (demo if sys.argv[1] == 'demo' else szene)(sys.argv[2]); print(sys.argv[2], bild.size)
    else:
        print('Aufruf: python tools/stadt/k_haeuser.py demo datei.png | szene datei.png')
