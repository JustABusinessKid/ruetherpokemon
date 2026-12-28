"""Betriebshof des Bereichs „rand“: Verwaltung mit Drohnenstation, Mitarbeiterkantine mit Dachterrasse, Zentralwerkstatt, Sanität und Parkfeuerwehr, Anlieferung mit Rampe, Energiezentrale mit
Trafohof und Wäscherei, Photovoltaik, Landeplatz, Serviceeingang Ost mit Pförtner, Schranke und Pollern, Wagenbucht im Heckenstreifen.
Jedes Haus ist ein Blatt (Bild mit Rand M, linke obere Ecke des Grundrisses bei M/M), einmal gezeichnet und eingesetzt. Fassade H Pixel hoch am unteren Rand des Grundrisses, darüber das Dach."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import k_bau as KU, k_platz as KP
import v_rand_dinge as D, v_rand_umland as U
from k_grund import _l

TP, M, INK, h1 = 32, 80, D.INK, U.h1
WEISS, KIES, BLAU, BITUMEN = _l("FFFFFF", "F2F1EC", "E0DED6", "BDBAB0", "8E8B82"), _l("F6F3EA", "EBE7DC", "DDD8CB", "C4BFB1", "979284"), _l("B4C6CD", "95AAB4", "788E98", "5A6E78", "3B4C55"), _l("8E9498", "7B8186", "6A7075", "555B60", "3E4347")
ROT, GELB = (190, 44, 38), (240, 190, 44)
# Grundrisse in Feldern: Umriss der JSON, unten bis an das erste begehbare Feld
BOX = {"zentrale": (357.03, 355.23, 377.97, 367.0), "kantine": (378.44, 355.23, 400.78, 367.0), "werkstatt": (404.22, 353.6, 425.0, 367.0), "sanitaet": (429.0, 353.6, 447.97, 364.0), "lager": (357.03, 376.25, 383.0, 387.66), "energie": (385.0, 376.25, 407.73, 387.66)}
HOCH = {"zentrale": 122, "kantine": 50, "werkstatt": 70, "sanitaet": 56, "lager": 66, "energie": 66}


def masse(k): x0, y0, x1, y1 = (int(round(v * TP)) for v in BOX[k]); return x1 - x0, y1 - y0, HOCH[k]


# ---------------------------------------------------------------- Dach und Dachsachen
def dachhaut(im, x0, y0, x1, y1, L, art, s):
    """Kies, Bitumenbahnen oder Stehfalzblech mit Flecken; Attika mit heller Kante"""
    a = np.array(im); Y, X = np.mgrid[y0:y1, x0:x1]; h = D.N.hash2(X // 2, Y // 2, s); w = D.N.fbm(X, Y, 120, s + 1, 2); i = 1 + (w < .40) + (h < .10) - (h > .93)
    if art == "blech": u = X - x0; i[u % 18 == 0] += 2; i[u % 18 == 1] -= 1; i[(Y - y0) % 92 == 91] += 1
    elif art == "bahn": v = Y - y0; i[v % 44 == 0] += 1; i[v % 44 == 1] -= 1; i[((X - x0 + (v // 44 % 2) * 90) % 180 == 0)] += 1
    else: i[D.N.hash2(X, Y, s + 2) < .03] = 3
    i[(w > .70) & ((X + Y) % 2 == 0)] += 1; a[y0:y1, x0:x1, :3] = np.array(L, np.uint8)[np.clip(i, 0, 4)]; a[y0:y1, x0:x1, 3] = 255; im.paste(Image.fromarray(a)); d = ImageDraw.Draw(im)
    d.rectangle([x0, y0, x1 - 1, y1 - 1], outline=INK); d.rectangle([x0 + 1, y0 + 1, x1 - 2, y1 - 2], outline=L[0], width=4); d.rectangle([x0 + 5, y0 + 5, x1 - 6, y1 - 6], outline=L[4]); d.line([(x0 + 6, y0 + 6), (x1 - 7, y0 + 6)], fill=L[3], width=4); d.line([(x0 + 6, y0 + 6), (x0 + 6, y1 - 7)], fill=L[3], width=4)
    for x in range(x0 + 60, x1 - 30, 190): d.ellipse([x - 4, y1 - 16, x + 4, y1 - 10], fill=L[4], outline=INK)                                               # Dachabläufe
    return d


def dkasten(d, x0, y0, x1, y1, h, f, schatten=True):
    """Kasten auf dem Dach mit Schatten nach rechts unten"""
    if schatten: d.polygon([(x0 + 4, y1), (x1, y1), (x1, y0 - h + 6), (x1 + h // 2 + 3, y0 + 4), (x1 + h // 2 + 3, y1 + h // 3 + 2), (x0 + h // 2 + 4, y1 + h // 3 + 2)], fill=(96, 98, 104))
    D.quader(d, x0, y0, x1, y1, h, f, D.dunkel(f, .72))


def solar(d, x, y, nx, ny, mb=40, mh=30):
    """Photovoltaik: Reihen schräg gestellter Module mit Ständern und Schatten"""
    for r in range(ny):
        o = y + r * (mh + 9); d.rectangle([x + 5, o + mh - 1, x + nx * (mb + 1) + 5, o + mh + 5], fill=(92, 94, 100))
        for i in range(nx):
            a = x + i * (mb + 1); f = (34, 60, 124) if (i * 5 + r * 3) % 7 else (46, 78, 146); d.rectangle([a, o, a + mb, o + mh], fill=f, outline=(18, 32, 72)); [d.line([(a + q, o + 1), (a + q, o + mh - 1)], fill=(58, 90, 158)) for q in range(8, mb, 8)]; [d.line([(a + 1, o + q), (a + mb - 1, o + q)], fill=(58, 90, 158)) for q in range(10, mh, 10)]; d.line([(a + 1, o + 1), (a + mb - 1, o + 1)], fill=(150, 180, 226))
            if (i + r) % 4 == 0: d.line([(a + 6, o + mh - 5), (a + 22, o + 5)], fill=(140, 176, 230), width=3)
        d.line([(x, o + mh), (x + nx * (mb + 1) - 1, o + mh)], fill=(206, 212, 216), width=2)


def klima(d, x, y, n=2):
    w = 26 * n + 8; dkasten(d, x, y - 24, x + w, y, 12, (214, 218, 220))
    for i in range(n): c = x + 17 + i * 26; d.ellipse([c - 10, y - 34, c + 10, y - 16], fill=(58, 64, 72), outline=(130, 136, 142)); d.line([(c - 8, y - 25), (c + 8, y - 25)], fill=(150, 156, 162), width=2); d.line([(c, y - 33), (c, y - 17)], fill=(150, 156, 162), width=2); d.ellipse([c - 3, y - 28, c + 3, y - 22], fill=(206, 210, 212))
    [d.line([(q, y - 9), (q, y - 2)], fill=(110, 116, 122)) for q in range(x + 4, x + w - 2, 4)]


def lichtband(d, x, y, w, h, warm=True):
    d.rectangle([x + 5, y + h, x + w + 7, y + h + 6], fill=(96, 98, 104)); d.rectangle([x, y, x + w, y + h], fill=(236, 238, 238), outline=INK); G = KU.GLUT if warm else D.GLAS
    for a in range(x + 3, x + w - 12, 22): d.rectangle([a, y + 3, a + 19, y + h - 3], fill=G[1], outline=(150, 154, 156)); d.line([(a + 4, y + h - 7), (a + 13, y + 6)], fill=(255, 252, 236) if warm else D.GLAS[0], width=2); d.rectangle([a + 1, y + h - 8, a + 18, y + h - 4], fill=G[2])


def rohr(d, p, f=(190, 196, 200), b=9):
    for (ax, ay), (bx, by) in zip(p, p[1:]): d.line([(ax + 4, ay + 6), (bx + 4, by + 6)], fill=(96, 98, 104), width=b)
    d.line(p, fill=INK, width=b + 2, joint="curve"); d.line(p, fill=f, width=b, joint="curve"); d.line([(x - (2 if i else 0), y - 2) for i, (x, y) in enumerate(p)], fill=D.hell(f, .5), width=2)
    for (ax, ay), (bx, by) in zip(p, p[1:]):
        n = int(math.dist((ax, ay), (bx, by)) // 54)
        for i in range(1, n + 1): x, y = ax + (bx - ax) * i // (n + 1), ay + (by - ay) * i // (n + 1); w = abs(bx - ax) > abs(by - ay); d.rectangle([x - 2, y - b // 2 - 2, x + 2, y + b // 2 + 2] if w else [x - b // 2 - 2, y - 2, x + b // 2 + 2, y + 2], fill=D.dunkel(f, .7), outline=INK)


def haube(d, x, y, r=11, h=20, f=(204, 210, 214)):
    d.polygon([(x - r + 4, y), (x + r, y), (x + r + h // 2, y + h // 4 + 3), (x - r + h // 2 + 4, y + h // 4 + 3)], fill=(96, 98, 104)); d.rectangle([x - r, y - h, x + r, y], fill=D.dunkel(f, .84), outline=INK); d.line([(x - r + 3, y - h), (x - r + 3, y - 2)], fill=D.hell(f, .5), width=2); d.line([(x + r - 2, y - h), (x + r - 2, y - 2)], fill=D.dunkel(f, .6), width=2); d.ellipse([x - r - 3, y - h - r + 1, x + r + 3, y - h + r - 3], fill=f, outline=INK); d.ellipse([x - r + 2, y - h - r + 5, x + r - 2, y - h + r - 7], fill=(44, 48, 54))


def leiter(d, x, y0, y1): d.line([(x - 5, y0), (x - 5, y1)], fill=INK, width=2); d.line([(x + 5, y0), (x + 5, y1)], fill=INK, width=2); [d.line([(x - 4, q), (x + 4, q)], fill=(206, 210, 212), width=2) for q in range(y0 + 3, y1, 7)]


def steg(d, x0, y, x1): d.rectangle([x0, y, x1, y + 12], fill=(150, 154, 156), outline=(84, 88, 92)); [d.line([(q, y + 1), (q, y + 11)], fill=(108, 112, 116)) for q in range(x0 + 4, x1, 5)]


# ---------------------------------------------------------------- Fassaden
def wand(im, x0, x1, y1, H, L, s, fuge=48):
    """Paneelwand mit Fugen, Sockel, Regenspuren"""
    d = ImageDraw.Draw(im); y0 = y1 - H; d.rectangle([x0, y0, x1, y1], fill=L[1], outline=INK); a = np.array(im); Y, X = np.mgrid[y0:y1, x0:x1]; g = D.N.hash2(X, (Y - y0) // 9, s); m = g < .035; a[y0:y1, x0:x1][m, :3] = L[2]; m = (D.N.hash2(X // 2, 3, s + 1) < .08) & ((Y - y0) < 10 + D.N.hash2(X // 2, 5, s) * H * .6); a[y0:y1, x0:x1][m, :3] = L[2]; im.paste(Image.fromarray(a)); d = ImageDraw.Draw(im)
    for x in range(x0 + fuge, x1 - 8, fuge): d.line([(x, y0), (x, y1)], fill=L[3]); d.line([(x + 1, y0), (x + 1, y1)], fill=L[0])
    d.rectangle([x0, y0, x1, y0 + 5], fill=L[2], outline=INK); d.line([(x0 + 1, y0 + 1), (x1 - 1, y0 + 1)], fill=L[0]); d.rectangle([x0, y1 - 6, x1, y1], fill=D.dunkel(L[3], .8), outline=INK); d.line([(x1 - 2, y0), (x1 - 2, y1)], fill=L[3], width=3); return d


def fensterband(d, x0, x1, y, h, s, teil=24, warm=.3, laden=True):
    """Fensterreihe: einzelne Scheiben, manche hell, manche mit Rollo, Sims darunter"""
    out = []; d.rectangle([x0 - 2, y - 2, x1 + 2, y + h + 2], fill=(70, 80, 90), outline=INK)
    for i, x in enumerate(range(x0, x1 - teil + 4, teil)):
        z = h1(i, s, 501); an = z < warm; e = min(x1, x + teil - 3); d.rectangle([x, y, e, y + h], fill=KU.GLUT[1] if an else D.GLAS[2])
        if an: d.rectangle([x, y + h - 5, e, y + h], fill=KU.GLUT[2]); d.rectangle([x + 4, y + h - 8, x + 9, y + h], fill=(120, 84, 60)); out.append((x + teil // 2, y + h // 2))
        else: d.rectangle([x, y, e, y + 3], fill=D.GLAS[3]); d.line([(x + 3, y + h - 2), (x + 3 + h // 2, y + 3)], fill=D.GLAS[0], width=2)
        if laden and z > .80: d.rectangle([x, y, e, y + h // 2], fill=(222, 220, 210)); [d.line([(x, q), (e, q)], fill=(176, 172, 162)) for q in range(y + 2, y + h // 2, 3)]
    d.line([(x0 - 3, y + h + 3), (x1 + 3, y + h + 3)], fill=(246, 246, 242), width=2); return out


def rolltor(d, x, y1, w, h, f, offen=False):
    d.rectangle([x - 4, y1 - h - 6, x + w + 4, y1], fill=(70, 76, 82), outline=INK); d.rectangle([x - 4, y1 - h - 6, x + w + 4, y1 - h], fill=(206, 210, 212), outline=INK)
    if offen: d.rectangle([x, y1 - h, x + w, y1], fill=(34, 36, 42)); d.rectangle([x, y1 - h, x + w, y1 - h + 7], fill=D.dunkel(f, .8)); return
    d.rectangle([x, y1 - h, x + w, y1], fill=f, outline=INK); [(d.line([(x + 1, q), (x + w - 1, q)], fill=D.dunkel(f, .74)), d.line([(x + 1, q + 1), (x + w - 1, q + 1)], fill=D.hell(f, .25))) for q in range(y1 - h + 7, y1 - 2, 7)]
    for q in range(x + 7, x + w - 12, 20): d.rectangle([q, y1 - h + 15, q + 13, y1 - h + 23], fill=D.GLAS[2], outline=INK); d.line([(q + 2, y1 - h + 21), (q + 7, y1 - h + 17)], fill=D.GLAS[0])
    warn(d, x, y1 - 5, x + w, 4)


def warn(d, x0, y, x1, h=5):
    d.rectangle([x0, y, x1, y + h], fill=GELB); [d.polygon([(q, y + h), (min(x1, q + 6), y + h), (min(x1, q + 6 + h), y), (min(x1, q + h), y)], fill=INK) for q in range(x0, x1 - 4, 13)]


def tuer(d, x, y1, f=(60, 84, 100)):
    d.rectangle([x - 13, y1 - 33, x + 13, y1], fill=(226, 230, 232), outline=INK); d.rectangle([x - 10, y1 - 30, x + 10, y1], fill=f, outline=INK); d.rectangle([x - 8, y1 - 27, x - 1, y1 - 8], fill=KU.GLUT[1]); d.rectangle([x + 1, y1 - 27, x + 8, y1 - 8], fill=KU.GLUT[1]); d.line([(x - 6, y1 - 12), (x - 3, y1 - 24)], fill=(255, 252, 236)); d.point((x - 2, y1 - 7), fill=(250, 250, 250)); d.point((x + 2, y1 - 7), fill=(250, 250, 250))


def tafel(d, x, y, z, f, g=.72, w=17): d.rounded_rectangle([x - w, y - 11, x + w, y + 11], 3, fill=f, outline=INK); d.rounded_rectangle([x - w + 2, y - 9, x + w - 2, y + 9], 2, outline=D.hell(f, .6)); D.zeichen(d, x, y, z, (250, 250, 244), g, f)


# ---------------------------------------------------------------- die sechs Häuser: -> (Bild, [Fenster], [(x, y, Farbe, Radius) Lichter]), Maße ab der Ecke des Grundrisses
def _leer(k): w, h, H = masse(k); im, d = D.neu(w + 2 * M, h + 2 * M); return im, w, h, H, M, M, M + w, M + h


@functools.lru_cache(None)
def b_zentrale():
    im, w, h, H, x0, y0, x1, y1 = _leer("zentrale"); r = y1 - H; d = dachhaut(im, x0, y0, x1, r + 1, KIES, "kies", 3); fen = []; li = []
    solar(d, x0 + 34, y0 + 28, 7, 4); steg(d, x0 + 30, r - 34, x1 - 190); klima(d, x0 + 350, y0 + 66, 2); klima(d, x0 + 350, y0 + 122, 2); dkasten(d, x0 + 352, y0 + 166, x0 + 410, y0 + 208, 24, (232, 230, 222)); d.rectangle([x0 + 372, y0 + 186, x0 + 390, y0 + 207], fill=(96, 120, 134), outline=INK)
    for i, py in enumerate((y0 + 24, y0 + 128)): drohnenplatz(d, x1 - 118, py, i); li.append((x1 - 70, py + 48, "blau", 1.2))
    mast = x0 + 438; d.line([(mast + 4, y0 + 120), (mast + 40, y0 + 138)], fill=(96, 98, 104), width=3); d.rectangle([mast - 10, y0 + 112, mast + 10, y0 + 122], fill=(150, 154, 158), outline=INK); d.line([(mast, y0 - 34), (mast, y0 + 116)], fill=INK, width=5); d.line([(mast, y0 - 34), (mast, y0 + 116)], fill=(222, 226, 228), width=3)
    for q, z in ((y0 - 20, 13), (y0 + 2, 18), (y0 + 26, 13)): d.line([(mast - z, q), (mast + z, q)], fill=INK, width=3); [d.rectangle([mast + e * z - 2, q - 7, mast + e * z + 2, q + 7], fill=(236, 238, 240), outline=INK) for e in (-1, 1)]
    d.ellipse([mast + 8, y0 + 44, mast + 36, y0 + 72], fill=(236, 238, 240), outline=INK); d.ellipse([mast + 13, y0 + 48, mast + 30, y0 + 66], fill=(200, 206, 210)); d.line([(mast + 22, y0 + 58), (mast + 32, y0 + 48)], fill=INK, width=2); d.ellipse([mast - 4, y0 - 42, mast + 4, y0 - 34], fill=(226, 50, 42), outline=INK); li.append((mast, y0 - 38, "rot", .8)); leiter(d, x0 + 330, r - 60, r - 8)
    d = wand(im, x0, x1, y1, H, WEISS, 11, 56)
    for g in range(3): fen += fensterband(d, x0 + 12, x1 - (12 if g else 96), y1 - H + 13 + g * 29, 15, 20 + g, 28, .34)
    d.rectangle([x1 - 90, y1 - H + 9, x1 - 6, y1 - H + 33], fill=(196, 188, 170), outline=INK); d.rectangle([x1 - 84, y1 - H + 11, x1 - 12, y1 - H + 25], fill=KU.GLUT[1], outline=INK); [d.line([(q, y1 - H + 22), (q, y1 - H + 34)], fill=INK) for q in range(x1 - 90, x1 - 5, 6)]; d.line([(x1 - 91, y1 - H + 22), (x1 - 5, y1 - H + 22)], fill=(240, 240, 236), width=2); [D.setz(im, D.krone(a, 9, q), x1 - 80 + q * 24, y1 - H + 24, 12, 12) for q, a in enumerate(("satt", "oliv", "frisch", "satt"))]; fen.append((x1 - 48, y1 - H + 18))      # Balkon der Direktion
    d = ImageDraw.Draw(im); d.rectangle([x0 + 32, y1 - 31, x1 - 12, y1 - 7], fill=(60, 72, 84), outline=INK)
    for i, q in enumerate(range(x0 + 36, x1 - 40, 36)): z = i % 4; d.rectangle([q, y1 - 29, q + 32, y1 - 8], fill=KU.GLUT[1] if z in (0, 1) else D.GLAS[1], outline=(170, 178, 184)); d.line([(q + 5, y1 - 11), (q + 17, y1 - 27)], fill=(255, 252, 240) if z in (0, 1) else D.GLAS[0], width=2); fen.append((q + 16, y1 - 18)) if z == 0 else None
    d.polygon([(x0 + 2, y1 - 38), (x0 + 72, y1 - 38), (x0 + 80, y1 - 28), (x0 - 4, y1 - 28)], fill=(214, 218, 220), outline=INK); d.rectangle([x0 - 4, y1 - 29, x0 + 80, y1 - 25], fill=(70, 84, 96), outline=INK); d.rectangle([x0 + 74, y1 - 25, x0 + 78, y1], fill=(206, 212, 216), outline=INK); tuer(d, x0 + 15, y1); tafel(d, x0 + 52, y1 - 47, "zahnrad", (70, 84, 96)); li.append((x0 + 16, y1 + 8, "warm", 2.4)); return im, fen, li


def drohnenplatz(d, x, y, i):
    """Startfeld mit Ladering, darauf eine Drohne"""
    d.rectangle([x + 6, y + 6, x + 104, y + 104], fill=(96, 98, 104)); d.rectangle([x, y, x + 96, y + 96], fill=(74, 82, 92), outline=INK); d.rectangle([x + 3, y + 3, x + 93, y + 93], outline=(236, 238, 232), width=2); d.polygon([(x + 48 + int(math.cos(math.pi * (q + .5) / 4) * 42), y + 48 + int(math.sin(math.pi * (q + .5) / 4) * 42)) for q in range(8)], outline=GELB, fill=(62, 70, 80)); d.ellipse([x + 26, y + 26, x + 70, y + 70], outline=(90, 190, 230), width=3)
    for a in (0, 1):
        for b in (0, 1): d.ellipse([x + 5 + a * 82, y + 5 + b * 82, x + 9 + a * 82, y + 9 + b * 82], fill=(120, 230, 150))
    cx, cy = x + 48, y + 46; g = (236, 238, 240) if i == 0 else (230, 130, 50); d.line([(cx - 22, cy - 14), (cx + 26, cy + 30)], fill=(40, 46, 54), width=1)
    for a, b in ((-20, -18), (20, -18), (-20, 18), (20, 18)): d.line([(cx, cy), (cx + a, cy + b)], fill=INK, width=5); d.line([(cx, cy), (cx + a, cy + b)], fill=(150, 156, 162), width=3); d.ellipse([cx + a - 12, cy + b - 12, cx + a + 12, cy + b + 12], outline=(200, 208, 214), width=2); d.line([(cx + a - 9, cy + b - 4), (cx + a + 9, cy + b + 4)], fill=(210, 216, 220), width=2); d.ellipse([cx + a - 3, cy + b - 3, cx + a + 3, cy + b + 3], fill=INK)
    d.rounded_rectangle([cx - 9, cy - 12, cx + 9, cy + 12], 4, fill=g, outline=INK); d.rectangle([cx - 5, cy + 5, cx + 5, cy + 10], fill=(40, 60, 84)); d.point((cx, cy - 8), fill=(230, 50, 40))
    dkasten(d, x - 22, y + 60, x - 4, y + 88, 14, (240, 194, 60)); D.zeichen(d, x - 13, y + 80, "laden", (40, 40, 44), .55)


@functools.lru_cache(None)
def b_kantine():
    im, w, h, H, x0, y0, x1, y1 = _leer("kantine"); r = y1 - H; d = dachhaut(im, x0, y0, x1, r + 1, KIES, "kies", 5); fen = []; li = []
    solar(d, x0 + 40, y0 + 28, 6, 4); [lichtband(d, x0 + 46 + i * 88, r - 92, 74, 40) for i in range(3)]; li += [(x0 + 83 + i * 88, r - 72, "warm", 1.6) for i in range(3)]; rohr(d, [(x0 + 318, y0 + 40), (x0 + 318, y0 + 130), (x0 + 350, y0 + 130), (x0 + 350, r - 60)]); haube(d, x0 + 318, y0 + 44, 14, 24); haube(d, x0 + 350, r - 46, 12, 22, (198, 123, 82)); klima(d, x0 + 296, r - 14, 1)
    a, b, c, e = x0 + 400, y0 + 26, x1 - 22, r - 22                               # Dachterrasse: Dielen, Pergola, Tische unter Schirmen, Kübel
    d.rectangle([a + 5, b + 6, c + 6, e + 6], fill=(96, 98, 104)); d.rectangle([a, b, c, e], fill=D.HOLZ[1], outline=INK); [d.line([(a + 1, q), (c - 1, q)], fill=D.HOLZ[2 + (q // 9) % 2]) for q in range(b + 9, e, 9)]; [d.line([(q, b + 1 + (q // 7 % 5) * 9), (q, b + 10 + (q // 7 % 5) * 9)], fill=D.HOLZ[3]) for q in range(a + 30, c, 44)]
    for i in range(8):
        px, py = a + 44 + (i % 4) * 68, b + 74 + (i // 4) * 104
        if px > c - 20 or py > e - 14: continue
        [(d.ellipse([px + u - 7, py + v - 6, px + u + 7, py + v + 6], fill=(206, 98, 60), outline=INK)) for u, v in ((-20, 0), (20, 0), (0, -17), (0, 17))]; d.ellipse([px - 14, py - 11, px + 14, py + 11], fill=(240, 236, 224), outline=INK); d.ellipse([px - 5, py - 4, px + 1, py + 1], fill=(250, 250, 250), outline=(150, 150, 150)); d.rectangle([px + 4, py - 2, px + 8, py + 4], fill=(90, 150, 90))
        if i % 2 == 0: schirm(d, px + 6, py - 12, 27, ((206, 72, 54), (60, 130, 150), (236, 190, 70), (90, 140, 84))[i // 2 % 4])
    for q in range(a, c - 20, 34): d.rectangle([q + 2, b + 2, q + 32, b + 16], fill=D.HOLZ[3], outline=INK); D.setz(im, D.krone(("satt", "tief", "frisch", "oliv")[q // 34 % 4], 11, q % 5), q + 17, b + 6, 14, 14)
    d = ImageDraw.Draw(im); d.rectangle([a, e - 5, c, e], fill=(190, 198, 204), outline=INK); [d.line([(q, e - 16), (q, e - 2)], fill=(90, 98, 106)) for q in range(a, c, 16)]; d.line([(a, e - 16), (c, e - 16)], fill=(226, 232, 236), width=2)
    d = wand(im, x0, x1, y1, H, WEISS, 13, 60); d.rectangle([x0 + 14, y1 - 38, x1 - 40, y1 - 9], fill=(60, 72, 84), outline=INK)
    for i, q in enumerate(range(x0 + 18, x1 - 82, 42)):
        d.rectangle([q, y1 - 36, q + 38, y1 - 10], fill=KU.GLUT[1], outline=(150, 158, 164)); d.rectangle([q + 2, y1 - 18, q + 36, y1 - 11], fill=KU.GLUT[2]); fen.append((q + 19, y1 - 24)) if i % 2 == 0 else None
        if i % 3 == 0: d.rectangle([q + 8, y1 - 22, q + 30, y1 - 19], fill=(150, 96, 60)); d.rectangle([q + 12, y1 - 28, q + 16, y1 - 23], fill=(236, 240, 240)); d.rectangle([q + 21, y1 - 27, q + 26, y1 - 23], fill=(206, 72, 54))
        elif i % 3 == 1: d.line([(q + 19, y1 - 36), (q + 19, y1 - 29)], fill=INK); d.polygon([(q + 12, y1 - 24), (q + 26, y1 - 24), (q + 22, y1 - 30), (q + 16, y1 - 30)], fill=(206, 98, 60), outline=INK)
        else: d.line([(q + 5, y1 - 13), (q + 18, y1 - 33)], fill=(255, 252, 236), width=3)
    tuer(d, x0 + int(400.5 * TP) - int(round(BOX["kantine"][0] * TP)), y1); tafel(d, x1 - 26, y1 - 41, "familie", (90, 130, 84), .6, 14); li.append((x1 - 12, y1 + 8, "warm", 2.2)); return im, fen, li


def schirm(d, x, y, r, f):
    d.polygon([(x + 5 + int(math.cos(math.tau * i / 10) * r), y + 7 + int(math.sin(math.tau * i / 10) * r * .92)) for i in range(10)], fill=(92, 72, 54))
    for i in range(10): d.polygon([(x, y - 5), (x + int(math.cos(math.tau * i / 10) * r), y + int(math.sin(math.tau * i / 10) * r * .92)), (x + int(math.cos(math.tau * (i + 1) / 10) * r), y + int(math.sin(math.tau * (i + 1) / 10) * r * .92))], fill=(f if i % 2 else (248, 244, 232)) if i > 4 else D.dunkel(f if i % 2 else (248, 244, 232), .84), outline=D.dunkel(f, .5))
    d.ellipse([x - 3, y - 8, x + 3, y - 2], fill=(250, 246, 236), outline=INK)


@functools.lru_cache(None)
def b_werkstatt():
    im, w, h, H, x0, y0, x1, y1 = _leer("werkstatt"); r = y1 - H; d = dachhaut(im, x0, y0, x1, r + 1, BLAU, "blech", 7); fen = []; li = []
    solar(d, x0 + 84, y0 + 74, 12, 5); [lichtband(d, x0 + 50 + i * 146, y0 + 24, 112, 26, False) for i in range(4)]; [haube(d, x0 + 60 + i * 180, r - 22, 13, 20) for i in range(4)]; rohr(d, [(x0 + 40, y0 + 80), (x0 + 40, r - 70), (x0 + 40, r - 24)], (212, 160, 70)); steg(d, x0 + 90, r - 62, x1 - 90); haube(d, x1 - 40, y0 + 120, 16, 34, (170, 176, 182)); haube(d, x1 - 40, y0 + 180, 16, 34, (170, 176, 182)); klima(d, x1 - 66, r - 60, 1)
    d = wand(im, x0, x1, y1, H, BLAU, 17, 52); b = 116
    for i in range(4):
        q = x0 + 18 + i * 146; f = (226, 150, 52) if i != 1 else (90, 96, 104); rolltor(d, q, y1, b, 52, f, i == 1); tafel(d, q + b // 2, y1 - H + 5, ("zahnrad", "zahnrad", "wagen", "laden")[i], (56, 76, 92), .5, 13)
        if i == 1:                                                                # offenes Tor: Zug der Achterbahn auf dem Prüfgleis, Lampe, Schweißglanz
            d.rectangle([q, y1 - 45, q + b, y1 - 36], fill=(58, 60, 66)); [d.rectangle([q + 14 + j * 40, y1 - 43, q + 34 + j * 40, y1 - 39], fill=(255, 244, 200)) for j in range(3)]; d.line([(q + 4, y1 - 8), (q + b - 4, y1 - 8)], fill=(150, 156, 160), width=3)
            for j in range(3): a = q + 12 + j * 33; d.rounded_rectangle([a, y1 - 28, a + 29, y1 - 11], 5, fill=(200, 60, 44), outline=INK); d.line([(a + 3, y1 - 26), (a + 25, y1 - 26)], fill=(250, 170, 150)); d.rectangle([a + 5, y1 - 33, a + 11, y1 - 24], fill=(50, 54, 62)); d.rectangle([a + 16, y1 - 33, a + 22, y1 - 24], fill=(50, 54, 62)); d.ellipse([a + 3, y1 - 13, a + 10, y1 - 6], fill=INK); d.ellipse([a + 19, y1 - 13, a + 26, y1 - 6], fill=INK)
            [d.line([(q + 8, y1 - 14), (q + 8 + u, y1 - 14 + v)], fill=(180, 226, 255), width=2) for u, v in ((-6, -8), (0, -11), (7, -7), (-7, 1), (6, 3))]; li.append((q + 8, y1 - 14, "blau", 1.6)); fen += [(q + 24, y1 - 41), (q + 64, y1 - 41), (q + 104, y1 - 41)]
        else: fen.append((q + b // 2, y1 - 33))
    tuer(d, int(424.5 * TP) - int(round(BOX["werkstatt"][0] * TP)) + x0, y1); li.append((x1 - 14, y1 + 8, "warm", 2.2)); d = ImageDraw.Draw(im)
    d.rectangle([x0 + 138, y1 - 30, x0 + 160, y1 + 8], fill=(66, 72, 78), outline=INK); [d.ellipse([x0 + 141 + (j % 2) * 9, y1 - 27 + j // 2 * 11, x0 + 149 + (j % 2) * 9, y1 - 19 + j // 2 * 11], fill=(230, 180, 60), outline=INK) for j in range(6)]                       # Regal mit Laufrollen
    KU._ring(d, x0 + 294, y1 - 8, 17, D.KUPFER, 12); [d.rounded_rectangle([x0 + 432 + j * 9, y1 - 26, x0 + 439 + j * 9, y1 + 7], 3, fill=((60, 120, 170), (176, 60, 50))[j % 2], outline=INK) for j in range(2)]; return im, fen, li


@functools.lru_cache(None)
def b_sanitaet():
    im, w, h, H, x0, y0, x1, y1 = _leer("sanitaet"); r = y1 - H; fen = []; li = []; d = ImageDraw.Draw(im); m = (y0 + r) // 2; Y, X = np.mgrid[y0:r + 1, x0:x1]; a = np.array(im); L = np.array(KU.D["rotziegel"], np.uint8); oben = Y < m; v = np.where(oben, m - Y, Y - m); re = v // 8; u = X + (re % 2) * 6; i = np.where(oben, 1, 2) + (D.N.hash2(u // 12, re, 3) < .16) - (D.N.hash2(u // 12, re, 4) < .14); i[v % 8 == 7] += 1; i[(u % 12 == 0) & (v % 8 > 1)] += 1; a[y0:r + 1, x0:x1, :3] = L[np.clip(i, 0, 4)]; a[y0:r + 1, x0:x1, 3] = 255; im.paste(Image.fromarray(a)); d = ImageDraw.Draw(im)
    d.rectangle([x0, y0, x1 - 1, r], outline=INK); d.rectangle([x0, m - 3, x1 - 1, m + 3], fill=(250, 226, 190), outline=(120, 60, 40)); [d.line([(q, m - 3), (q, m + 3)], fill=(190, 140, 110)) for q in range(x0 + 14, x1, 14)]; d.rectangle([x0, y0, x0 + 6, r], fill=KU.D["rotziegel"][3], outline=INK); d.rectangle([x1 - 7, y0, x1 - 1, r], fill=KU.D["rotziegel"][3], outline=INK)
    solar(d, x0 + 170, m + 16, 6, 2, 40, 28); [lichtband(d, x0 + q, m - 62, 46, 32) for q in (170, 260, 350)]; haube(d, x1 - 60, m - 26, 10, 18, KU.D["rotziegel"][1]); haube(d, x1 - 110, m + 60, 10, 18, KU.D["rotziegel"][1])
    q, z = D.neu(74, 74); z.ellipse([0, 0, 73, 73], fill=(246, 246, 242), outline=INK); z.ellipse([4, 4, 69, 69], fill=(34, 140, 84)); D.zeichen(z, 37, 37, "kreuz", (246, 250, 246), 2.1); D.setz(im, q, x1 - 90, m + 34, 37, 37); li.append((x1 - 90, m + 34, "gruen", 1.6)); d = ImageDraw.Draw(im)
    tx, ty = x0 + 26, m + 44; d.polygon([(tx + 70, ty - 30), (tx + 128, ty), (tx + 128, ty + 30), (tx + 20, ty + 30)], fill=(110, 48, 32)); D.quader(d, tx, ty - 64, tx + 70, ty, 122, (226, 222, 212), (238, 234, 224)); [d.line([(tx + 1, ty - q), (tx + 69, ty - q)], fill=(214, 208, 194)) for q in range(10, 122, 14)]; [d.rectangle([tx + 26, ty - 112 + j * 34, tx + 44, ty - 92 + j * 34], fill=D.GLAS[2], outline=INK) for j in range(3)]; d.rectangle([tx + 8, ty - 178, tx + 62, ty - 130], fill=(206, 202, 192), outline=INK); d.rectangle([tx, ty - 126, tx + 70, ty - 118], fill=ROT, outline=INK)                                     # Schlauchturm mit Sirene
    d.ellipse([tx + 22, ty - 166, tx + 48, ty - 146], fill=(214, 60, 48), outline=INK); d.ellipse([tx + 28, ty - 172, tx + 42, ty - 160], fill=(240, 120, 90), outline=INK); li.append((tx + 35, ty - 166, "rot", 1.0))
    d = wand(im, x0, x1, y1, H, WEISS, 19, 64); d.rectangle([x0 + 1, y1 - H + 6, x1 - 1, y1 - H + 11], fill=ROT)
    for i in range(3):
        q = x0 + 16 + i * 122; b = 104; rolltor(d, q, y1, b, 38, (206, 50, 42), i == 1)
        if i == 1:                                                                # Löschfahrzeug steht im offenen Tor
            c = q + b // 2; d.rectangle([c - 36, y1 - 32, c + 36, y1 - 5], fill=(206, 40, 34), outline=INK); d.rectangle([c - 31, y1 - 29, c + 31, y1 - 17], fill=D.GLAS[2], outline=INK); d.line([(c - 24, y1 - 19), (c - 14, y1 - 28)], fill=D.GLAS[0], width=2); d.line([(c, y1 - 29), (c, y1 - 17)], fill=INK); d.rectangle([c - 34, y1 - 14, c + 34, y1 - 10], fill=(246, 244, 236)); d.rectangle([c - 16, y1 - 9, c + 16, y1 - 6], fill=(40, 44, 50))
            [d.rectangle([c + e - 5, y1 - 10, c + e + 5, y1 - 5], fill=(255, 248, 206), outline=INK) for e in (-27, 27)]; [d.rectangle([c + e - 7, y1 - 36, c + e + 7, y1 - 31], fill=(70, 130, 250), outline=INK) for e in (-22, 22)]; [d.rectangle([c + e - 6, y1 - 5, c + e + 6, y1], fill=(28, 30, 34)) for e in (-26, 26)]; li += [(c - 22, y1 - 34, "blau", 1.2), (c + 22, y1 - 34, "blau", 1.2)]
    fen += fensterband(d, x0 + 392, x1 - 48, y1 - 38, 17, 41, 26, .5); tuer(d, int(447.5 * TP) - int(round(BOX["sanitaet"][0] * TP)) + x0, y1, (34, 120, 76)); tafel(d, x1 - 44, y1 - 30, "kreuz", (34, 140, 84), .7, 13); li.append((x1 - 16, y1 + 8, "warm", 2.2))
    for q in (x0 + 128, x0 + 250): d.rectangle([q - 5, y1 - 26, q + 5, y1 - 9], fill=ROT, outline=INK); d.ellipse([q - 4, y1 - 23, q + 4, y1 - 15], fill=(236, 226, 200), outline=INK)
    return im, fen, li


@functools.lru_cache(None)
def b_lager():
    im, w, h, H, x0, y0, x1, y1 = _leer("lager"); fen = []; li = []; k = x1 - 158; r = y1 - H; d = dachhaut(im, x0, y0, k, r + 1, KIES, "bahn", 9)      # rechts bleibt der Hof der Rampe offen
    solar(d, x0 + 40, y0 + 32, 8, 5); [klima(d, x0 + 410, y0 + 60 + i * 52, 3) for i in range(3)]; rohr(d, [(x0 + 396, y0 + 40), (x0 + 396, y0 + 190), (x0 + 560, y0 + 190), (x0 + 560, y0 + 40)], (120, 160, 190)); [lichtband(d, x0 + 440 + i * 100, r - 74, 78, 30) for i in range(2)]; dkasten(d, x0 + 590, y0 + 90, x0 + 650, y0 + 150, 26, (226, 222, 212)); d.rectangle([x0 + 606, y0 + 126, x0 + 632, y0 + 149], fill=(110, 124, 134), outline=INK); steg(d, x0 + 40, r - 30, x0 + 420)
    d = wand(im, x0, k, y1, H, WEISS, 23, 54)
    for i in range(5):                                                            # Verladetore mit schwarzen Torabdichtungen, Puffern und Ampeln
        q = x0 + 66 + i * 124; d.rectangle([q - 14, y1 - 60, q + 78, y1 - 6], fill=(40, 42, 48), outline=INK); d.polygon([(q - 14, y1 - 60), (q + 78, y1 - 60), (q + 68, y1 - 50), (q - 4, y1 - 50)], fill=(64, 68, 74)); rolltor(d, q, y1 - 8, 64, 38, (120, 142, 156) if i != 2 else (90, 96, 104), i == 2); warn(d, q - 12, y1 - 7, q + 76, 5)
        [d.rectangle([q + e, y1 - 10, q + e + 9, y1 + 2], fill=(28, 30, 34), outline=INK) for e in (-10, 65)]; d.rectangle([q + 86, y1 - 52, q + 94, y1 - 34], fill=(40, 44, 50), outline=INK); d.ellipse([q + 87, y1 - 50, q + 93, y1 - 44], fill=(90, 34, 30) if i % 2 else (236, 60, 48)); d.ellipse([q + 87, y1 - 42, q + 93, y1 - 36], fill=(70, 220, 120) if i % 2 else (30, 70, 44)); fen.append((q + 32, y1 - 26)); li.append((q + 32, y1 + 10, "kalt", 1.6))
        if i == 2: [d.rectangle([q + 6 + j * 19, y1 - 27, q + 22 + j * 19, y1 - 9], fill=(196, 160, 104), outline=INK) for j in range(3)]; [d.line([(q + 6 + j * 19, y1 - 18), (q + 22 + j * 19, y1 - 18)], fill=(140, 104, 62)) for j in range(3)]; d.rectangle([q, y1 - 10, q + 64, y1 - 8], fill=D.HOLZ[2])
    # Rampe zum Zentrallager: Betonmauern, Gefälle, Sattelzug rückwärts am Tor, unten das Rolltor in die Tiefe
    X = np.array(im); Y, Q = np.mgrid[y0:y1, k:x1]; g = D.N.hash2(Q // 2, Y // 2, 77); t = (y1 - Y) / (y1 - y0); c = np.clip((168 - 84 * t)[..., None] + (g[..., None] - .5) * 12, 0, 255); X[y0:y1, k:x1, :3] = (c * np.array([.98, 1.0, 1.0])).astype(np.uint8); X[y0:y1, k:x1, 3] = 255; im.paste(Image.fromarray(X)); d = ImageDraw.Draw(im)
    [d.line([(k + 14, q), (x1 - 14, q)], fill=(84, 86, 90)) for q in range(y0 + 60, y1 - 8, 12)]; d.rectangle([k, y0, k + 12, y1], fill=(206, 204, 196), outline=INK); d.rectangle([x1 - 12, y0, x1, y1], fill=(206, 204, 196), outline=INK); d.rectangle([k, y0, x1, y0 + 12], fill=(206, 204, 196), outline=INK); d.polygon([(k + 13, y0 + 13), (k + 42, y0 + 13), (k + 26, y1), (k + 13, y1)], fill=(74, 78, 86)); rolltor(d, k + 34, y0 + 62, 90, 46, (120, 142, 156)); D.zeichen(d, k + 79, y0 + 24, "pfeil", (250, 250, 244), .5, (70, 76, 82))
    [(d.rectangle([a, q, a + 11, q + 9], fill=GELB), d.rectangle([a, q + 9, a + 11, q + 18], fill=INK)) for a in (k + 1, x1 - 12) for q in range(y1 - 74, y1 - 14, 18)]; s = D.wagen("lkw-blau", 90).crop((0, 72, 76, 340)); D.setz(im, D.schattig(s, 110), k + 86, y0 + 72, 38, 0); D.setz(im, s, k + 79, y0 + 66, 38, 0); li += [(k + 79, y0 + 40, "orange", 2.0), (k + 79, y1 - 20, "warm", 2.0)]
    return im, fen, li


@functools.lru_cache(None)
def b_energie():
    im, w, h, H, x0, y0, x1, y1 = _leer("energie"); fen = []; li = []; k = x0 + 172; r = y1 - H; d = dachhaut(im, k, y0, x1, r + 1, BLAU, "blech", 13)         # links der offene Trafohof
    solar(d, k + 26, y0 + 32, 8, 4); [haube(d, x1 - 150 + i * 46, y0 + 96, 17, 58, (214, 220, 224)) for i in range(2)]; [d.rectangle([x1 - 168 + i * 46, y0 + 60, x1 - 132 + i * 46, y0 + 66], fill=ROT, outline=INK) for i in range(2)]
    for i in range(2):                                                            # Rückkühler der Notstromaggregate
        a, b = x1 - 176 + i * 78, y0 + 172; dkasten(d, a, b - 44, a + 66, b + 12, 16, (196, 204, 208)); d.ellipse([a + 8, b - 54, a + 58, b - 8], fill=(46, 52, 60), outline=INK); [d.line([(a + 33, b - 31), (a + 33 + int(math.cos(math.tau * j / 6) * 22), b - 31 + int(math.sin(math.tau * j / 6) * 20))], fill=(170, 178, 184), width=5) for j in range(6)]; d.ellipse([a + 27, b - 37, a + 39, b - 25], fill=(214, 220, 222), outline=INK)
    for i, f in enumerate(((70, 130, 190), (200, 70, 56), (90, 160, 96))): rohr(d, [(k + 20, r - 58 + i * 15), (x1 - 40 - i * 14, r - 58 + i * 15), (x1 - 40 - i * 14, y0 + 206)], f, 7)
    [haube(d, k + 390 + i * 30, r - 72, 9, 18, (198, 123, 82)) for i in range(2)]
    d = wand(im, k, x1, y1, H, BLAU, 29, 56); [(d.rectangle([q, y1 - 52, q + 64, y1 - 12], fill=(66, 78, 88), outline=INK), [d.line([(q + 2, y), (q + 62, y)], fill=(130, 146, 156), width=2) for y in range(y1 - 48, y1 - 13, 6)]) for q in (k + 18, k + 96)]; tafel(d, k + 89, y1 - 57, "laden", (220, 150, 40), .5, 13); rolltor(d, k + 184, y1, 74, 44, (232, 176, 56))
    for i in range(6):                                                            # Wäscherei: runde Trommelfenster, Kostüme auf der Stange
        q = k + 290 + i * 40; d.ellipse([q - 16, y1 - 46, q + 16, y1 - 14], fill=(226, 230, 232), outline=INK); d.ellipse([q - 11, y1 - 41, q + 11, y1 - 19], fill=D.GLAS[2], outline=INK); f = ((206, 72, 54), (240, 200, 80), (90, 150, 110), (150, 110, 170), (240, 240, 236), (60, 110, 170))[i]; d.pieslice([q - 10, y1 - 40, q + 10, y1 - 20], 20 + i * 24, 190 + i * 24, fill=f); d.arc([q - 9, y1 - 39, q + 9, y1 - 21], 200, 270, fill=(246, 252, 252), width=2); fen.append((q, y1 - 30))
    d.rectangle([x1 - 14 - 26, y1 - 40, x1 - 12, y1 - 12], fill=KU.GLUT[1], outline=INK); [d.polygon([(x1 - 37 + j * 6, y1 - 34), (x1 - 33 + j * 6, y1 - 34), (x1 - 32 + j * 6, y1 - 16), (x1 - 38 + j * 6, y1 - 16)], fill=((206, 72, 54), (70, 120, 160), (230, 180, 70), (100, 140, 90))[j]) for j in range(4)]; d.line([(x1 - 39, y1 - 35), (x1 - 13, y1 - 35)], fill=INK, width=2)
    # Trafohof: Schotter, zwei Transformatoren mit Kühlrippen und Isolatoren, Gitterzaun
    X = np.array(im); Y, Q = np.mgrid[y0:y1, x0:k]; i = (D.N.hash2(Q // 3, Y // 3, 41) * 4.6).astype(int); X[y0:y1, x0:k, :3] = np.array(_l("C9C5BA", "B3AFA3", "9E9A8F", "858277", "706D63"), np.uint8)[np.clip(i, 0, 4)]; X[y0:y1, x0:k, 3] = 255; im.paste(Image.fromarray(X)); d = ImageDraw.Draw(im); d.rectangle([x0, y0, k, y1 - 1], outline=INK)
    for j, b in enumerate((y0 + 128, y0 + 274)):
        a = x0 + 34; d.rectangle([a - 14, b - 74, a + 112, b + 14], fill=(176, 174, 166), outline=INK); dkasten(d, a, b - 40, a + 84, b, 36, (104, 134, 122)); [d.rectangle([a + 86 + e * 7, b - 62, a + 90 + e * 7, b - 4], fill=(76, 104, 94), outline=INK) for e in range(3)]; [d.line([(q, b - 34), (q, b - 3)], fill=(58, 80, 72), width=2) for q in range(a + 6, a + 82, 8)]
        for e in range(3): q = a + 16 + e * 26; [d.ellipse([q - 7 + (z % 2), b - 62 - z * 6, q + 7 - (z % 2), b - 54 - z * 6], fill=(150, 78, 54) if z % 2 else (186, 104, 74), outline=INK) for z in range(5)]; d.ellipse([q - 3, b - 94, q + 3, b - 88], fill=(222, 226, 228), outline=INK)
        d.line([(a + 16, b - 91), (a + 16, y0 + 8 if j == 0 else b - 130)], fill=INK, width=2); d.line([(a + 42, b - 91), (a + 42, y0 + 8 if j == 0 else b - 130)], fill=INK, width=2); d.line([(a + 68, b - 91), (a + 68, y0 + 8 if j == 0 else b - 130)], fill=INK, width=2); tafel(d, a + 42, b - 17, "laden", (226, 170, 40), .55, 11); li.append((a + 42, b + 10, "gelb", 1.2))
    for q in range(x0, k - 20, 43): D.zaunfeld(d, (q, y1 - 2), (min(k, q + 43), y1 - 2)); D.pfosten(d, q + 1, y1 - 2)
    D.pfosten(d, k - 2, y1 - 2); tafel(d, x0 + 86, y1 - 20, "laden", (220, 60, 44), .6, 12); return im, fen, li


HAUS = {"zentrale": b_zentrale, "kantine": b_kantine, "werkstatt": b_werkstatt, "sanitaet": b_sanitaet, "lager": b_lager, "energie": b_energie}


def _setz_haus(k):
    def f(base, top, fe, o):
        im, fen, li = HAUS[k](); w, h, H = masse(k); x, y = fe.px(*BOX[k][:2]); a, b = int(H * .62), int(H * .34)
        D.schatten(base, [(x + w - 2, y + 2), (x + w + a, y + b + 2), (x + w + a, y + h + b), (x + a, y + h + b), (x + 2, y + h - 2), (x + w - 2, y + h - 2)], 92); D.setz(base, im, x, y, M, M); X, Y = fe.x0 + x - M, fe.y0 + y - M
        for u, v in fen: fe.leuchte((X + u) / TP, (Y + v) / TP, "fenster")
        for u, v, c, r in li: fe.leuchte((X + u) / TP, (Y + v) / TP, "laterne", c, r)
    return f


GEBAEUDE = {k: _setz_haus(k) for k in HAUS}


# ---------------------------------------------------------------- Hof
def hof(base, top, fe):
    if not fe.sieht(346, 346, 466, 396): return
    markierung(base, fe); wagenbucht(base, top, fe); pfoertner(base, top, fe); moebel(base, top, fe)


def spur(base, fe, P, a=38):
    """Reifenspuren: zwei weiche dunkle Bögen"""
    for v in (-20, 20):
        for (ax, ay), (bx, by) in zip(fe.P(P), fe.P(P)[1:]):
            L = math.dist((ax, ay), (bx, by)); nx, ny = int(-(by - ay) / L * v), int((bx - ax) / L * v); ex, ey = int(-(by - ay) / L * 5), int((bx - ax) / L * 5); q = [(ax + nx - ex, ay + ny - ey), (bx + nx - ex, by + ny - ey), (bx + nx + ex, by + ny + ey), (ax + nx + ex, ay + ny + ey)]; x0, y0 = min(p[0] for p in q), min(p[1] for p in q)
            im, d = D.neu(max(p[0] for p in q) - x0 + 1, max(p[1] for p in q) - y0 + 1); d.polygon([(p[0] - x0, p[1] - y0) for p in q], fill=(52, 54, 60, a)); D.setz(base, im, x0, y0)


def markierung(base, fe):
    g = (226, 180, 52); w = (238, 238, 230)
    spur(base, fe, [(452, 366.4), (440, 366.2), (424, 371.2), (392, 371.6), (366, 371.2)]); spur(base, fe, [(380.4, 388.8), (383.6, 389.2), (398, 389), (410, 386), (413, 377), (420, 370.4)], 30); spur(base, fe, [(355, 371), (352.4, 376), (352.6, 384), (356, 388.8)], 26)
    U.linie(base, fe, [(357.2, 368.7), (425.4, 368.7)], 4, g, (22, 14)); U.linie(base, fe, [(357.2, 374.7), (408.4, 374.7), (408.4, 388.4)], 4, g, (22, 14)); U.linie(base, fe, [(355.6, 353.2), (355.6, 388.4)], 4, g, (22, 14))      # Fußweg an den Häusern
    for i in range(12): x = 429.6 + i * .96; U.linie(base, fe, [(x, 366.9), (x + .9, 364.4)], 6, (214, 62, 48))
    U.linie(base, fe, [(429.2, 364.3), (429.2, 367.1), (441.4, 367.1), (441.4, 364.3)], 6, (214, 62, 48)); U.linie(base, fe, [(405, 367.4), (405, 368.4), (423, 368.4), (423, 367.4)], 5, g)                                    # Feuerwehr freihalten
    for x in (362, 378, 394, 412): U.pfeil(base, fe, x, 370.4, "gerade", 180, .9); U.pfeil(base, fe, x + 6, 373.0, "gerade", 0, .9)
    U.linie(base, fe, [(359, 371.7), (410, 371.7)], 4, w, (46, 40)); U.pfeil(base, fe, 380.2, 389.0, "gerade", 270, .6)
    if fe.drin(430.6, 376.8, 12): d = ImageDraw.Draw(base); x, y = fe.px(430.5, 376.0); d.ellipse([x - 292, y - 292, x + 292, y + 292], outline=GELB, width=6); d.ellipse([x - 284, y - 284, x + 284, y + 284], outline=(206, 206, 200), width=2)
    for i, (x, y) in enumerate(((360, 370), (372, 373.4), (388, 369.6), (402, 372.8), (415, 372), (443, 371), (447, 379), (415, 382), (355, 380), (353, 358), (402.6, 361))): fe.ding(base, base, ("boden:kanaldeckel_rund", "boden:gitter_h", "boden:fleck_oel")[i % 3], x, y) if fe.drin(x, y) else None


def wagenbucht(base, top, fe):
    """Stellflächen im Heckenstreifen südlich des Hofs (feste Felder): Müllpresse, Wertstoffe, Streifenwagen, Lieferwagen, Stapler, Dieseltank"""
    if not fe.sieht(355, 388, 411, 396): return
    for x in (373.2, 375.4, 377.6, 379.8, 382.4, 385.0, 387.6): U.linie(base, fe, [(x, 390.2), (x, 393.7)], 4)
    L = [(359.8, 392.4, presse), (364.4, 392.7, lambda *a: rollcontainer(*a, (62, 116, 170))), (366.7, 392.7, lambda *a: rollcontainer(*a, (226, 184, 60))), (369.0, 392.7, lambda *a: rollcontainer(*a, (84, 140, 84))), (371.3, 392.7, lambda *a: rollcontainer(*a, (130, 96, 70))), (400.6, 392.9, tank), (406.6, 392.9, silo)]
    for x, y, fn in L:
        if fe.drin(x, y, 7): fn(base, *fe.px(x, y))
    for x, y, a, r in ((374.3, 391.9, "streife", 270), (376.5, 391.9, "streife", 270), (381.1, 391.8, "kasten", 90), (383.7, 391.8, "kasten-gruen", 270), (386.3, 391.8, "kasten-grau", 270), (391.4, 391.0, "stapler", 0), (391.6, 392.9, "stapler", 180)):
        if fe.drin(x, y, 7): D.fahrzeug(base, top, *fe.px(x, y), a, r)
    for i in range(4):
        if fe.drin(394.8, 392, 6): paletten(base, *fe.px(394.6 + (i % 2) * 1.5, 391.9 + (i // 2) * 1.5), i)
    for x in (357, 372, 389, 398, 409): fe.ding(base, top, "gruen:laterne", float(x), 394.4, typ="modern"); fe.leuchte(x, 392.3, "laterne", "kalt", 3.6)


def presse(base, x, y):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 84, y + 6), (x + 86, y + 6), (x + 104, y + 18), (x - 62, y + 18)], 90); D.quader(d, x - 84, y - 48, x + 40, y + 6, 26, (74, 128, 84), (54, 98, 64)); [d.line([(q, y - 72), (q, y + 4)], fill=(50, 90, 60), width=2) for q in range(x - 68, x + 36, 18)]; D.quader(d, x + 42, y - 44, x + 86, y + 6, 34, (120, 128, 136), (84, 92, 100)); d.rectangle([x + 48, y - 70, x + 80, y - 40], fill=(40, 44, 50), outline=INK); warn(d, x + 44, y - 32, x + 84, 5); d.rectangle([x + 50, y - 18, x + 60, y - 6], fill=(236, 190, 50), outline=INK); d.ellipse([x + 66, y - 16, x + 74, y - 8], fill=(214, 50, 42), outline=INK)


def rollcontainer(base, x, y, f):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 28, y + 4), (x + 28, y + 4), (x + 44, y + 13), (x - 12, y + 13)], 90); D.quader(d, x - 28, y - 30, x + 28, y + 3, 26, D.hell(f, .1), D.dunkel(f, .78)); d.line([(x - 27, y - 40), (x + 27, y - 40)], fill=D.dunkel(f, .6), width=3); [d.rectangle([x + q - 6, y - 36, x + q + 6, y - 32], fill=INK) for q in (-14, 14)]; [d.line([(q, y - 20), (q, y + 1)], fill=D.dunkel(f, .62)) for q in range(x - 20, x + 24, 10)]; [d.ellipse([x + q - 4, y + 1, x + q + 4, y + 8], fill=INK) for q in (-22, 22)]


def tank(base, x, y):
    """Dieseltank der Notstromaggregate, 72 Stunden Reserve"""
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 84, y + 4), (x + 78, y + 4), (x + 102, y + 18), (x - 58, y + 18)], 90); [d.rectangle([x + q - 8, y - 12, x + q + 8, y + 5], fill=(120, 124, 128), outline=INK) for q in (-56, 50)]; d.rounded_rectangle([x - 84, y - 62, x + 78, y - 2], 26, fill=(222, 226, 228), outline=INK); d.rounded_rectangle([x - 78, y - 58, x + 72, y - 42], 9, fill=(250, 250, 250)); d.rectangle([x - 62, y - 14, x + 56, y - 7], fill=(170, 176, 180)); [d.line([(x + q, y - 61), (x + q, y - 3)], fill=(150, 156, 160), width=2) for q in (-40, 0, 38)]; d.ellipse([x - 12, y - 58, x + 8, y - 44], fill=(110, 116, 122), outline=INK); tafel(d, x - 20, y - 26, "laden", (226, 150, 40), .5, 11); d.line([(x + 78, y - 30), (x + 90, y - 30), (x + 90, y + 4)], fill=INK, width=6); d.line([(x + 78, y - 30), (x + 90, y - 30), (x + 90, y + 4)], fill=(200, 70, 56), width=4)


def silo(base, x, y):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 26, y + 4), (x + 26, y + 4), (x + 78, y + 28), (x + 26, y + 28)], 90); [d.line([(x + q, y + 4), (x + q, y - 26)], fill=(110, 116, 122), width=5) for q in (-22, 22)]; d.polygon([(x - 28, y - 34), (x + 28, y - 34), (x + 7, y - 6), (x - 7, y - 6)], fill=(170, 178, 184), outline=INK); d.rectangle([x - 28, y - 98, x + 28, y - 34], fill=(226, 230, 232), outline=INK); d.line([(x - 20, y - 96), (x - 20, y - 36)], fill=(252, 252, 252), width=6); d.rectangle([x + 14, y - 97, x + 27, y - 35], fill=(178, 186, 192)); d.ellipse([x - 28, y - 110, x + 28, y - 86], fill=(240, 242, 242), outline=INK); D.zeichen(d, x - 2, y - 62, "flocke", (80, 130, 176), 1.0); leiter(d, x + 34, y - 100, y)


def paletten(base, x, y, i, w=20):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - w, y + 3), (x + w, y + 3), (x + w + 12, y + 11), (x - w + 12, y + 11)], 86); n = 2 + i % 3; t = 18 if w > 15 else 11
    for j in range(n): D.quader(d, x - w, y - t - 4 - j * 6, x + w, y + 3 - j * 6, 5, D.HOLZ[0], D.HOLZ[2])
    [d.line([(x - w + 1, y - t - 6 - (n - 1) * 6 + q), (x + w - 1, y - t - 6 - (n - 1) * 6 + q)], fill=D.HOLZ[2]) for q in range(4, t + 2, 5)]; k = w - 4
    if i % 2: D.quader(d, x - k, y - t - n * 6, x + k, y - 2 - n * 6, 18, (206, 170, 112), (170, 132, 80)); d.line([(x, y - t - 18 - n * 6), (x, y - 3 - n * 6)], fill=(236, 226, 196), width=3)


def pfoertner(base, top, fe):
    """Serviceeingang Ost: Pförtnerhaus im Heckenstreifen, Schranken, versenkbare Poller, Leser, Ampel"""
    if not fe.sieht(448, 354, 464, 372): return
    x0, y0 = fe.px(454.1, 359.3); x1, y1 = fe.px(458.0, 362.8); D.schatten(base, [(x1, y0), (x1 + 20, y0 + 10), (x1 + 20, y1 + 10), (x0 + 20, y1 + 10), (x0, y1)], 90); im, _ = D.neu(x1 - x0 + 40, y1 - y0 + 60); a, b, c, e = 20, 40, 20 + x1 - x0, 40 + y1 - y0; d = dachhaut(im, a, b - 8, c, e - 38, KIES, "kies", 31); klima(d, a + 12, b + 34, 1); solar(d, a + 58, b + 6, 1, 1, 44, 28); d = wand(im, a, c, e, 40, WEISS, 33, 200); d.rectangle([a + 6, e - 32, c - 34, e - 12], fill=(60, 72, 84), outline=INK); [(d.rectangle([q, e - 30, q + 22, e - 14], fill=KU.GLUT[1]), d.line([(q + 4, e - 16), (q + 12, e - 28)], fill=(255, 252, 236), width=2)) for q in range(a + 9, c - 56, 25)]; d.rectangle([c - 28, e - 31, c - 8, e], fill=(70, 96, 112), outline=INK); d.rectangle([c - 25, e - 28, c - 11, e - 14], fill=D.GLAS[1]); D.setz(base, im, x0, y0, 20, 40); fe.leuchte(455.6, 362.1, "fenster"); fe.leuchte(456, 363.4, "laterne", "warm", 2.4)
    import v_rand_parken as V
    U.linie(base, fe, [(456.0, 364.3), (456.0, 368.6)], 9); U.linie(base, fe, [(452.6, 366.5), (455.6, 366.5)], 4, strich=(24, 16)); U.pfeil(base, fe, 454.0, 365.3, "gerade", 180, .8); U.pfeil(base, fe, 454.0, 367.7, "gerade", 0, .8); V.schlagbaum(base, top, *fe.px(457, 364), 74, 1); V.schlagbaum(base, top, *fe.px(457, 369), 60, -1)
    for y in (365, 366, 367, 368): U.versenkpoller(base, *fe.px(459, y)); fe.leuchte(459, y - .7, "laterne", "rot", .6)
    U.saeule(base, *fe.px(458, 364)); D.schild(base, top, *fe.px(461, 363), "koffer", (70, 84, 96), 66); D.schild(base, top, *fe.px(453, 369), "koffer", (206, 44, 38), 60, "dreieck")


def moebel(base, top, fe):
    G = lambda name, x, y, **o: fe.ding(base, top, name, x, y, **o) if fe.drin(x, y, 5) else None
    for x, y in ((439, 385), (440, 368), (422, 385)):                              # Feuerlöscher und Leuchten am Landeplatz
        if fe.drin(x, y): U.kiste(base, *fe.px(x, y), (206, 50, 42), None)
    if fe.drin(445, 372, 8): windsack(base, top, *fe.px(445, 372)); fe.leuchte(445, 368, "laterne", "rot", 1.0)
    for i, (x, y) in enumerate(((356, 354), (402, 354), (403, 354), (427, 354), (356, 376), (384, 389), (409, 388), (410, 388), (352, 372))): paletten(base, *fe.px(x, y), i, 13) if fe.drin(x, y) and i % 3 else (kegel(base, *fe.px(x, y)) if fe.drin(x, y) else None)
    for x, y in ((428, 367), (442, 367), (356, 369), (402, 369), (411, 376)): hydrant(base, *fe.px(x, y)) if fe.drin(x, y) else None
    for x in (380.2, 384.6, 389.4, 394.2): G("gruen:topf.buchs", x, 367.34)
    for x in (361.4, 366.2, 371.0, 375.6): G("gruen:blumenkuebel.lavendel", x, 367.36)
    for x, y in ((449, 354), (449, 360), (412, 380), (417, 388), (443, 386)): fass(base, *fe.px(x, y), x) if fe.drin(x, y) else None


def kegel(base, x, y): d = ImageDraw.Draw(base); D.schatten(base, [(x - 6, y), (x + 7, y), (x + 18, y + 6), (x + 6, y + 6)], 80); d.rectangle([x - 9, y - 3, x + 9, y + 3], fill=(40, 42, 48), outline=INK); d.polygon([(x - 6, y - 2), (x + 6, y - 2), (x + 2, y - 24), (x - 2, y - 24)], fill=(236, 104, 42), outline=INK); d.polygon([(x - 4, y - 9), (x + 4, y - 9), (x + 3, y - 15), (x - 3, y - 15)], fill=(250, 248, 240))


def hydrant(base, x, y): d = ImageDraw.Draw(base); D.schatten(base, [(x - 5, y), (x + 6, y), (x + 18, y + 7), (x + 7, y + 7)], 80); d.rectangle([x - 7, y - 3, x + 7, y + 3], fill=ROT, outline=INK); d.rectangle([x - 5, y - 22, x + 5, y - 2], fill=(214, 60, 50), outline=INK); d.line([(x - 3, y - 21), (x - 3, y - 4)], fill=(246, 150, 130)); d.ellipse([x - 6, y - 28, x + 6, y - 18], fill=(230, 84, 70), outline=INK); d.rectangle([x - 9, y - 16, x + 9, y - 11], fill=(230, 226, 214), outline=INK)


def fass(base, x, y, i):
    f = ((60, 110, 160), (206, 60, 48), (226, 176, 56), (90, 130, 90))[i % 4]; d = ImageDraw.Draw(base); D.schatten(base, [(x - 10, y + 2), (x + 11, y + 2), (x + 24, y + 9), (x + 2, y + 9)], 84); d.rectangle([x - 10, y - 22, x + 10, y], fill=f, outline=INK); d.line([(x - 7, y - 20), (x - 7, y - 1)], fill=D.hell(f, .5), width=3); [d.line([(x - 10, y - q), (x + 10, y - q)], fill=D.dunkel(f, .6)) for q in (7, 14)]; d.ellipse([x - 10, y - 28, x + 10, y - 16], fill=D.hell(f, .2), outline=INK); d.ellipse([x + 1, y - 24, x + 5, y - 20], fill=INK)


def windsack(base, top, x, y):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 2, y), (x + 3, y), (x + 66, y + 32), (x + 61, y + 32)], 80); d.rectangle([x - 8, y - 5, x + 8, y + 5], fill=(200, 200, 194), outline=INK); im, d = D.neu(110, 140); d.rectangle([10, 14, 14, 136], fill=(240, 240, 236), outline=INK); [d.rectangle([11, q, 13, q + 12], fill=(214, 52, 44)) for q in range(24, 130, 26)]
    for i in range(5): a, b = 14 + i * 17, 14 + (i + 1) * 17; u, v = 13 - i * 1.6, 13 - (i + 1) * 1.6; d.polygon([(a, int(22 + i * 2 - u)), (b, int(24 + i * 2 - v)), (b, int(24 + i * 2 + v)), (a, int(22 + i * 2 + u))], fill=(236, 104, 42) if i % 2 == 0 else (250, 248, 240), outline=INK)
    D.setz(top, im, x, y, 12, 134)
