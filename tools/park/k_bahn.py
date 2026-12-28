"""Park-Bausteine „Bahnen“: Schienen, Stützen und Einfahrten der Strecken aus den Mittellinien der JSON, von oben. Die Schiene liegt genau auf der
Mittellinie (kein Versatz für die Höhe): Die Züge fahren später zur Laufzeit auf denselben Punkten. Wie hoch eine Strecke ist, zeigt ihr Schatten.

    zeichne(base, top, bahn, x0, y0, verdeckt, stuetzen)      Teile der Strecke im Ausschnitt; x0, y0 = Weltpixel der Bildecke
        unter HOCH Metern liegt die Schiene in base, darüber in top (die Figuren gehen darunter durch); unter 0 m liegt sie in einem Schacht
        verdeckt(x, y, hoehe) in Feldern -> bool: dort steckt sie in einem Gebäude (unsichtbar); am Übergang sitzt eine Einfahrt
        stuetzen: [(x, y, winkel, hoehe), …] in Feldern (render rechnet sie einmal für die ganze Karte, nie auf Wegen, in Gebäuden oder im Wasser)
    schattenmaske(bahn, x0, y0, w, h, verdeckt)               Schlagschatten am Boden (bool), render legt alle Strecken zusammen einmal auf
    punkte(bahn)                                              geglättete Mittellinie [(x, y, Höhe, Winkel, Weg)] in Weltpixeln, alle SCHRITT Pixel
    FARBEN[id] = dict(schiene=…, rohr=…, stuetze=…, art="schiene" | "seil")      Farbe je Strecke (die Maler dürfen sie in STIL["bahn"] ändern)"""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw

_H = pathlib.Path(__file__).resolve().parent
if str(_H.parent / "stadt") not in sys.path: sys.path.append(str(_H.parent / "stadt"))
import karte as K                          # noqa: E402
from k_grund import _l                     # noqa: E402

TP, SCHRITT, HOCH = 32, 8, 3.0
SPUR, INK = 17, (28, 24, 26)               # halbe Spurweite in Pixeln (1,4 m)
FARBEN = {
    "bahn-dive": dict(schiene=_l("8A9094", "5C6266", "3A3E42", "24272A"), rohr=_l("6A7074", "474C50", "2E3235", "1C1F21"), stuetze=_l("C06A48", "9A4A30", "6E3222", "4A2016")),
    "bahn-mlc": dict(schiene=_l("F0B48C", "D08A5C", "A65E3A", "7A4228"), rohr=_l("DC9A6E", "B87048", "8E4E30", "663620"), stuetze=_l("8C9296", "666C70", "484D50", "2E3235")),
    "bahn-inka": dict(schiene=_l("D0705A", "A84838", "7E3026", "561E18"), rohr=_l("B05A46", "8A3A2C", "662820", "461A14"), stuetze=_l("B8B09A", "968E78", "726A58", "4E483C")),
    "bahn-familie": dict(schiene=_l("FFDC8C", "F0B450", "CC8C2C", "96641C"), rohr=_l("F0C060", "D49A38", "A87424", "785018"), stuetze=_l("D8D2C0", "B4AE9C", "8C8676", "625E52")),
    "bahn-schweber": dict(schiene=_l("A8D8C4", "7CB49E", "5E8C7D", "3E6258"), rohr=_l("90C4B0", "6AA08C", "4E7C6C", "345248"), stuetze=_l("C8B890", "A4946C", "7C6E4E", "544A34"), art="seil"),
}


@functools.lru_cache(None)
def punkte(kennung):
    P = next(np.array(b["linie"], float) for b in K.bahnen() if b["id"] == kennung); n = len(P); out = []
    for i in range(n):                                                            # Catmull-Rom über die geschlossene Mittellinie
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]; m = max(1, int(round(math.dist(b[:2], c[:2]) * TP / SCHRITT)))
        for t in np.arange(m) / m: out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q = np.array(out); Q[:, :2] *= TP; v = np.roll(Q[:, :2], -1, 0) - np.roll(Q[:, :2], 1, 0); w = np.arctan2(v[:, 1], v[:, 0]); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Q[:, :2], axis=0).T))])
    return np.column_stack([Q, w, s])


@functools.lru_cache(None)
def _sicht(kennung, verdeckt):
    return np.array([not verdeckt(x / TP, y / TP, h) for x, y, h, *_ in punkte(kennung)], bool)


def _r(v): return math.floor(v + .5)


def _quad(p, q, a, b, x0, y0):
    """Streifen zwischen den Querlagen a und b von Punkt p nach q, ganze Bildpixel"""
    f = lambda e, v: (_r(e[0] - math.sin(e[3]) * v) - x0, _r(e[1] + math.cos(e[3]) * v) - y0)
    return [f(p, a), f(q, a), f(q, b), f(p, b)]


def _im_bild(P, x0, y0, w, h, rand=80): return np.nonzero((P[:, 0] > x0 - rand) & (P[:, 0] < x0 + w + rand) & (P[:, 1] > y0 - rand) & (P[:, 1] < y0 + h + rand))[0]


def schattenmaske(kennung, x0, y0, w, h, verdeckt):
    P = punkte(kennung); S = _sicht(kennung, verdeckt); im = Image.new("1", (w, h), 0); d = ImageDraw.Draw(im); n = len(P); seil = FARBEN[kennung].get("art") == "seil"
    for i in _im_bild(P, x0, y0, w, h, 420):
        if not S[i] or P[i][2] < .5: continue
        p, q = P[i], P[(i + 1) % n]; v = p[2] * 5.5; b = 5 if seil else SPUR + 3
        d.polygon([(x + _r(v), y + _r(v / 2)) for x, y in _quad(p, q, -b, b, x0, y0)], fill=1)
    return np.asarray(im)


def _stuetze(d, x, y, w, hoehe, F, seil):
    c = F["stuetze"]; nx, ny = -math.sin(w), math.cos(w)
    if seil:
        d.ellipse([x - 13, y - 9, x + 13, y + 11], fill=(150, 146, 134), outline=INK); d.ellipse([x - 8, y - 8, x + 8, y + 6], fill=c[2], outline=INK); d.ellipse([x - 5, y - 6, x + 3, y + 2], fill=c[0])
        return
    e = SPUR + 14 + min(16, hoehe * .8)
    for s in (-1, 1):
        fx, fy = x + nx * e * s, y + ny * e * s; d.line([(fx, fy), (x + nx * SPUR * s * .6, y + ny * SPUR * s * .6)], fill=INK, width=10); d.line([(fx, fy), (x + nx * SPUR * s * .6, y + ny * SPUR * s * .6)], fill=c[1 if s * ny - s * nx < 0 else 2], width=7)
        d.ellipse([fx - 9, fy - 6, fx + 13, fy + 10], fill=(40, 40, 44)); d.ellipse([fx - 10, fy - 9, fx + 10, fy + 8], fill=(178, 174, 162), outline=INK); d.ellipse([fx - 5, fy - 6, fx + 5, fy + 3], fill=c[1], outline=c[3])


def zeichne(base, top, kennung, x0, y0, verdeckt, stuetzen=(), farben=None):
    P = punkte(kennung); S = _sicht(kennung, verdeckt); F = {**FARBEN[kennung], **(farben or {})}; n = len(P); w, h = base.size; seil = F.get("art") == "seil"
    idx = _im_bild(P, x0, y0, w, h); db, dt = ImageDraw.Draw(base), ImageDraw.Draw(top)
    if not len(idx): return
    for x, y, wi, ho in stuetzen:
        a, b = _r(x * TP) - x0, _r(y * TP) - y0
        if -80 < a < w + 80 and -80 < b < h + 80: _stuetze(db, a, b, wi, ho, F, seil)
    for i in idx:                                                                 # Schacht unter der Erde
        if S[i] and P[i][2] < .6: db.polygon(_quad(P[i], P[(i + 1) % n], -34, 34, x0, y0), fill=(86, 80, 74))
    for i in idx:
        if S[i] and P[i][2] < .6: db.polygon(_quad(P[i], P[(i + 1) % n], -30, 30, x0, y0), fill=(34, 30, 32) if P[i][2] < 0 else (58, 52, 50))
    for i in sorted(idx, key=lambda i: (round(P[i][2], 1), i)):                   # hohe Schienen über niedrigen
        if not S[i]: continue
        p, q = P[i], P[(i + 1) % n]; d = dt if p[2] >= HOCH else db; s = F["schiene"]; r = F["rohr"]; licht = math.cos(p[3]) - math.sin(p[3]) * -1; hell, dunkel = (0, 2) if licht > 0 else (2, 0)      # welche Schiene das Licht hat
        if seil:
            for v in (-9, 9): d.polygon(_quad(p, q, v - 3, v + 3, x0, y0), fill=INK); d.polygon(_quad(p, q, v - 2, v + 2, x0, y0), fill=s[1]); d.polygon(_quad(p, q, v - 1, v, x0, y0), fill=s[0])
            continue
        t = int(p[4] // 26) != int(P[(i + 1) % n][4] // 26)
        if t:
            z = (p[0] + 5 * math.cos(p[3]), p[1] + 5 * math.sin(p[3]), p[2], p[3], 0); d.polygon(_quad(p, z, -SPUR, SPUR, x0, y0), fill=r[3]); d.polygon(_quad((p[0] + math.cos(p[3]), p[1] + math.sin(p[3]), 0, p[3], 0), z, -SPUR, SPUR, x0, y0), fill=r[1])
        d.polygon(_quad(p, q, -6, 6, x0, y0), fill=r[3]); d.polygon(_quad(p, q, -5, 5, x0, y0), fill=r[2]); d.polygon(_quad(p, q, -3, 1, x0, y0) if hell == 0 else _quad(p, q, -1, 3, x0, y0), fill=r[0])
        for v, ton in ((-SPUR, hell), (SPUR, dunkel)):
            d.polygon(_quad(p, q, v - 5, v + 5, x0, y0), fill=INK); d.polygon(_quad(p, q, v - 4, v + 4, x0, y0), fill=s[2]); d.polygon(_quad(p, q, v - 4, v + 1, x0, y0) if hell == 0 else _quad(p, q, v - 1, v + 4, x0, y0), fill=s[1]); d.polygon(_quad(p, q, v - 3, v - 1, x0, y0) if hell == 0 else _quad(p, q, v + 1, v + 3, x0, y0), fill=s[0])
    for i in idx:                                                                 # Einfahrten: dunkle Öffnung quer zur Strecke, wo sie im Gebäude verschwindet
        j = (i + 1) % n
        if S[i] == S[j]: continue
        p = P[i]; d = dt if p[2] >= HOCH else db; s = 1 if S[i] else -1; e = (p[0] + 12 * s * math.cos(p[3]), p[1] + 12 * s * math.sin(p[3]), 0, p[3], 0); f = (p[0] - 7 * s * math.cos(p[3]), p[1] - 7 * s * math.sin(p[3]), 0, p[3], 0)
        d.polygon(_quad(f, e, -38, 38, x0, y0), fill=F["stuetze"][2], outline=INK); d.polygon(_quad(p, e, -29, 29, x0, y0), fill=(20, 18, 20)); d.polygon(_quad(f, p, -36, -30, x0, y0), fill=F["stuetze"][0]); d.polygon(_quad(f, p, 30, 36, x0, y0), fill=F["stuetze"][0])
