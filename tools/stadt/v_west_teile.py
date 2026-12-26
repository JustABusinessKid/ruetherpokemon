"""Eigene Bausteine des Viertels „west“ (v_west.py): was die Module k_*.py nicht haben. Alles von Hand, ohne Schrift und Marken.
Koordinaten sind Bildpixel; jedes Teil wird auf ein eigenes kleines Blatt gezeichnet und eingesetzt (gleicher Aufruf, gleiches Bild, sauber beschnitten).

  kiosk(base, top, x, y, seed=0, farbe="gruen")      Zeitungskiosk aus Gusseisen, 2 x 2 Felder fest; (x, y) = Mitte der Vorderkante
  wartehaus(base, top, x, y, laenge=128, breite=40)  Wartehäuschen längs (von oben nach unten): Glasdach in top, Rückwand links; (x, y) = linke obere Ecke
  schild(base, top, x, y, art="bus")                 Schild am Mast (Fuß x, y): bus, taxi, parken, fuss
  saeule(base, top, x, y, seed=0)                    Plakatsäule, 1 Feld fest; (x, y) = Fuß
  zebra(base, a, b, breite=44)                       Zebrastreifen quer über die Fahrbahn von a nach b (Pixel), flach
  strich(base, pts, farbe, dick=2, luecke=0)         Linie auf dem Asphalt (gelb, weiß), wahlweise gestrichelt, flach
  vordach(base, top, x, y, breite=120, seed=0, neigung=0)   Theatereingang mit Vordach, Glühbirnen, Plakatkästen und Maskenzeichen; (x, y) = Mitte der Bodenlinie
                                                     der Fassade; neigung = Steigung der Fassadenlinie (dy je dx), das Teil wird mitgeschert
  napf(base, x, y, seed=0)                           Katzenschälchen an der Hauswand, flach
  beet(base, x, y, w, h, seed=0)                     flaches Blumenbeet mit Steinrand (w x h Pixel, linke obere Ecke)
"""
import math
from PIL import Image, ImageDraw

INK = (30, 42, 34)
SCH = (24, 38, 46)
STOFFE = [(224, 99, 76), (63, 142, 245), (242, 201, 76), (63, 193, 176), (242, 153, 74), (242, 143, 176), (255, 255, 255), (155, 107, 223), (46, 122, 90), (237, 227, 204)]
GRUEN = ((78, 150, 112), (46, 112, 84), (30, 84, 62), (20, 58, 44))
ROT = ((212, 102, 76), (169, 67, 47), (116, 44, 31))
EISEN = ((120, 128, 136), (84, 92, 100), (52, 58, 66))
GLAS = ((208, 232, 240), (150, 196, 214), (104, 150, 172))
HOLZ = ((201, 154, 98), (168, 121, 74), (107, 71, 40))
STEIN = ((240, 232, 212), (222, 210, 184), (196, 182, 152), (160, 146, 118))


def _h(*a):
    v = 2166136261
    for q in a:
        for c in str(q).encode(): v = ((v ^ c) * 16777619) & 0xFFFFFFFF
    return v


def _setze(ziel, blatt, x, y):
    w, h = blatt.size; W, H = ziel.size; x, y = int(x), int(y)
    ax, ay = max(0, -x), max(0, -y); bx, by = min(w, W - x), min(h, H - y)
    if ax >= bx or ay >= by: return
    ziel.alpha_composite(blatt.crop((ax, ay, bx, by)), (x + ax, y + ay))


def _neu(w, h):
    im = Image.new("RGBA", (int(w), int(h)), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def _schatten(base, pts, x, y, a=62):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; x0, y0 = min(xs), min(ys)
    im, d = _neu(max(xs) - x0 + 1, max(ys) - y0 + 1)
    d.polygon([(px - x0, py - y0) for px, py in pts], fill=SCH + (a,))
    _setze(base, im, x + x0, y + y0)


def kiosk(base, top, x, y, seed=0, farbe="gruen"):
    """Zeitungskiosk: achteckiger Eisenbau mit gestreifter Markise, Zeitschriften in der Auslage, Postkarten an den Seiten"""
    G = GRUEN if farbe == "gruen" else ((120, 150, 190), (62, 104, 160), (40, 72, 120), (26, 48, 84))
    W, H = 80, 96; ox, oy = x - W // 2, y - 90
    _schatten(base, [(60, 62), (78, 72), (78, 92), (22, 92), (14, 88), (62, 88)], ox, oy)
    b, d = _neu(W, H)
    d.polygon([(14, 46), (66, 46), (68, 50), (68, 86), (64, 90), (16, 90), (12, 86), (12, 50)], fill=G[1], outline=INK)
    for k in range(20, 64, 8): d.line([(k, 47), (k, 89)], fill=G[2])
    d.line([(13, 50), (13, 86)], fill=G[0]); d.line([(15, 47), (65, 47)], fill=G[0])
    d.rectangle([19, 52, 61, 74], fill=(52, 40, 34), outline=INK)                       # Auslage
    for r in range(3):
        for k in range(6):
            c = STOFFE[_h(seed, r, k) % len(STOFFE)]; px, py = 21 + k * 7, 54 + r * 7
            d.rectangle([px, py, px + 5, py + 5], fill=c); d.line([(px, py), (px + 5, py)], fill=(255, 255, 255)); d.point((px + 2, py + 3), fill=INK)
    d.rectangle([17, 74, 63, 77], fill=HOLZ[0], outline=INK)                             # Tresen
    for k in (22, 34, 46):                                                               # Zeitungsstapel
        d.rectangle([k, 80, k + 9, 87], fill=(244, 240, 228), outline=(150, 146, 134)); d.line([(k + 2, 83), (k + 7, 83)], fill=(120, 120, 120)); d.line([(k + 2, 85), (k + 6, 85)], fill=(160, 160, 160))
    for sx in (5, 69):                                                                   # Postkartenständer an den Seiten
        d.rectangle([sx, 58, sx + 6, 88], fill=EISEN[1], outline=INK)
        for k in range(5):
            d.rectangle([sx + 1, 60 + k * 5, sx + 5, 63 + k * 5], fill=STOFFE[_h(seed, sx, k) % len(STOFFE)])
    _setze(base, b, ox, oy)
    t, d = _neu(W, H)
    d.polygon([(18, 22), (62, 22), (72, 40), (8, 40)], fill=G[1], outline=INK)           # Dach
    for k in (26, 34, 40, 46, 54): d.line([(k, 23), (40 + (k - 40) * 1.6, 39)], fill=G[2])
    d.line([(19, 23), (61, 23)], fill=G[0])
    d.polygon([(32, 14), (48, 14), (50, 22), (30, 22)], fill=G[2], outline=INK); d.ellipse([37, 7, 43, 13], fill=(242, 210, 122), outline=INK)
    for k in range(10):                                                                  # Markise, rot-weiß
        c = ROT[0] if k % 2 == 0 else (250, 246, 236)
        d.polygon([(8 + k * 6.4, 40), (8 + (k + 1) * 6.4, 40), (4 + (k + 1) * 7.2, 50), (4 + k * 7.2, 50)], fill=c)
        d.pieslice([4 + k * 7.2, 46, 4 + (k + 1) * 7.2, 54], 0, 180, fill=c)
    d.line([(8, 40), (72, 40)], fill=INK); d.line([(8, 40), (4, 50)], fill=INK); d.line([(72, 40), (76, 50)], fill=INK)
    _setze(top, t, ox, oy)


def wartehaus(base, top, x, y, laenge=128, breite=40):
    """Wartehäuschen längs: Glasrückwand links, vier Pfosten, durchscheinendes Glasdach (top)"""
    _schatten(base, [(8, 10), (breite + 12, 10), (breite + 12, laenge + 8), (8, laenge + 8)], x, y, 40)
    b, d = _neu(breite + 8, laenge + 8)
    d.rectangle([0, 0, 4, laenge], fill=GLAS[1], outline=EISEN[2])
    for k in range(0, laenge, 32): d.line([(0, k), (4, k)], fill=EISEN[2]); d.line([(1, k + 6), (3, k + 18)], fill=GLAS[0])
    for px, py in ((0, 0), (breite - 3, 0), (0, laenge - 3), (breite - 3, laenge - 3), (breite - 3, laenge // 2)):
        d.rectangle([px, py, px + 3, py + 3], fill=EISEN[1], outline=EISEN[2])
    _setze(base, b, x, y)
    t, d = _neu(breite + 12, laenge + 14)
    d.rectangle([0, 0, breite + 8, laenge + 6], fill=GLAS[1] + (120,), outline=EISEN[2] + (255,), width=2)
    for k in range(32, laenge, 32): d.line([(1, k), (breite + 7, k)], fill=EISEN[1] + (255,))
    for k in range(-laenge, breite, 22): d.line([(max(2, k), max(2, -k) if k < 0 else 2), (min(breite + 6, k + laenge), min(laenge + 4, laenge + 4) if k + laenge < breite + 6 else breite + 6 - k)], fill=(255, 255, 255, 70))
    d.rectangle([0, laenge + 6, breite + 8, laenge + 9], fill=EISEN[2] + (255,))
    d.line([(2, 2), (breite + 6, 2)], fill=GLAS[0] + (200,))
    _setze(top, t, x - 4, y - 10)


def schild(base, top, x, y, art="bus"):
    """Schild am Mast: Fuß (x, y), Tafel 44 Pixel darüber in top"""
    _schatten(base, [(0, -1), (10, 3), (10, 5), (0, 2)], x, y, 50)
    b, d = _neu(6, 46)
    d.rectangle([2, 0, 3, 44], fill=EISEN[1]); d.line([(2, 0), (2, 44)], fill=EISEN[0]); d.rectangle([1, 43, 4, 45], fill=EISEN[2])
    _setze(base, b, x - 3, y - 45)
    t, d = _neu(20, 20)
    if art == "bus":
        d.rectangle([1, 1, 18, 18], fill=(40, 96, 170), outline=(255, 255, 255)); d.rectangle([0, 0, 19, 19], outline=INK)
        d.rectangle([5, 6, 14, 12], fill=(255, 255, 255)); d.rectangle([6, 7, 9, 9], fill=(40, 96, 170)); d.rectangle([11, 7, 13, 9], fill=(40, 96, 170))
        d.rectangle([6, 13, 7, 14], fill=(255, 255, 255)); d.rectangle([12, 13, 13, 14], fill=(255, 255, 255))
    elif art == "taxi":
        d.rectangle([1, 1, 18, 18], fill=(246, 204, 60), outline=INK); d.rectangle([0, 0, 19, 19], outline=INK)
        d.polygon([(4, 12), (5, 8), (8, 8), (9, 6), (12, 6), (13, 8), (15, 8), (16, 12)], fill=INK); d.rectangle([5, 12, 7, 14], fill=INK); d.rectangle([12, 12, 14, 14], fill=INK)
        d.rectangle([9, 3, 11, 5], fill=INK)
    elif art == "parken":
        d.rectangle([1, 1, 18, 18], fill=(40, 96, 170), outline=(255, 255, 255)); d.rectangle([0, 0, 19, 19], outline=INK)
        d.rectangle([7, 5, 8, 14], fill=(255, 255, 255)); d.rectangle([9, 5, 12, 6], fill=(255, 255, 255)); d.rectangle([12, 6, 13, 9], fill=(255, 255, 255)); d.rectangle([9, 9, 12, 10], fill=(255, 255, 255))
    else:                                                                                # Fußgängerzone: runde blaue Scheibe mit Figur
        d.ellipse([1, 1, 18, 18], fill=(40, 96, 170), outline=INK)
        d.ellipse([8, 4, 10, 6], fill=(255, 255, 255)); d.line([(9, 7), (9, 12)], fill=(255, 255, 255), width=2); d.line([(9, 12), (7, 15)], fill=(255, 255, 255)); d.line([(10, 12), (12, 15)], fill=(255, 255, 255))
    _setze(top, t, x - 10, y - 62)
    _setze(top, b.crop((0, 0, 6, 20)), x - 3, y - 45)


def saeule(base, top, x, y, seed=0):
    """Plakatsäule mit grüner Haube, Plakate als Farbflächen"""
    _schatten(base, [(4, -4), (22, 4), (22, 8), (0, 2)], x, y)
    b, d = _neu(24, 50)
    d.rectangle([4, 10, 19, 46], fill=STEIN[1], outline=INK); d.line([(5, 11), (5, 45)], fill=STEIN[0]); d.rectangle([16, 11, 18, 45], fill=STEIN[2])
    for k in range(3):
        c = STOFFE[_h(seed, k) % len(STOFFE)]; c2 = STOFFE[_h(seed, k, 2) % len(STOFFE)]
        d.rectangle([6, 13 + k * 11, 12, 21 + k * 11], fill=c); d.rectangle([13, 13 + k * 11, 17, 21 + k * 11], fill=c2)
        d.line([(7, 15 + k * 11), (11, 15 + k * 11)], fill=(255, 255, 255)); d.line([(7, 18 + k * 11), (10, 18 + k * 11)], fill=INK)
    d.rectangle([3, 45, 20, 48], fill=STEIN[3], outline=INK)
    _setze(base, b, x - 12, y - 48)
    t, d = _neu(24, 16)
    d.polygon([(2, 12), (21, 12), (17, 5), (6, 5)], fill=GRUEN[1], outline=INK); d.line([(7, 6), (16, 6)], fill=GRUEN[0]); d.ellipse([10, 1, 13, 4], fill=GRUEN[2], outline=INK)
    _setze(top, t, x - 12, y - 50)


def zebra(base, a, b, breite=44, n=None):
    """Zebrastreifen von a nach b (quer über die Fahrbahn), Balken längs zur Fahrt"""
    (ax, ay), (bx, by) = a, b; L = math.hypot(bx - ax, by - ay)
    if L < 8: return
    ux, uy = (bx - ax) / L, (by - ay) / L; vx, vy = -uy, ux
    n = n or max(3, int(L // 14)); st = L / n
    x0 = int(min(ax, bx) - breite); y0 = int(min(ay, by) - breite)
    im, d = _neu(abs(bx - ax) + 2 * breite + 2, abs(by - ay) + 2 * breite + 2)
    for i in range(n):
        s0, s1 = i * st + st * 0.22, i * st + st * 0.78
        pts = [(ax + ux * s + vx * q - x0, ay + uy * s + vy * q - y0) for s, q in ((s0, -breite / 2), (s1, -breite / 2), (s1, breite / 2), (s0, breite / 2))]
        d.polygon(pts, fill=(232, 230, 220, 235))
    _setze(base, im, x0, y0)


def strich(base, pts, farbe=(240, 200, 60), dick=2, luecke=0, a=230):
    """Linie auf dem Asphalt durch pts (Pixel); luecke > 0 strichelt (Strich und Lücke je `luecke` Pixel)"""
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; x0, y0 = int(min(xs)) - 4, int(min(ys)) - 4
    im, d = _neu(max(xs) - x0 + 6, max(ys) - y0 + 6)
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        L = math.hypot(bx - ax, by - ay)
        if L < 1: continue
        if not luecke: d.line([(ax - x0, ay - y0), (bx - x0, by - y0)], fill=tuple(farbe) + (a,), width=dick); continue
        s = 0.0
        while s < L:
            e = min(L, s + luecke)
            d.line([(ax + (bx - ax) * s / L - x0, ay + (by - ay) * s / L - y0), (ax + (bx - ax) * e / L - x0, ay + (by - ay) * e / L - y0)], fill=tuple(farbe) + (a,), width=dick)
            s += 2 * luecke
    _setze(base, im, x0, y0)


def _scher(im, k):
    """Blatt senkrecht scheren (y' = y + k * (x - Mitte)), ohne Weichzeichner -> (Blatt, Rand oben)"""
    if not k: return im, 0
    w, h = im.size; e = int(abs(k) * w / 2) + 1
    gross = Image.new("RGBA", (w, h + 2 * e), (0, 0, 0, 0)); gross.paste(im, (0, e))
    return gross.transform(gross.size, Image.AFFINE, (1, 0, 0, -k, 1, k * w / 2), Image.NEAREST), e


def napf(base, x, y, seed=0):
    b, d = _neu(9, 6)
    d.ellipse([0, 0, 8, 5], fill=((120, 160, 200), (214, 120, 96), (196, 200, 204))[seed % 3], outline=INK); d.ellipse([2, 1, 6, 3], fill=((240, 236, 220), (150, 100, 60))[seed % 2])
    _setze(base, b, x - 4, y - 5)


def vordach(base, top, x, y, breite=120, seed=0, neigung=0):
    """Theatereingang: Flügeltür mit Rundbogen, zwei Plakatkästen, Maskenzeichen; darüber ein Vordach mit Glühbirnen (top)"""
    w = breite; ox, oy = x - w // 2, y - 44
    b, d = _neu(w, 46)
    d.rectangle([w // 2 - 15, 12, w // 2 + 15, 44], fill=(96, 40, 48), outline=INK); d.pieslice([w // 2 - 15, 0, w // 2 + 15, 26], 180, 360, fill=(96, 40, 48), outline=INK)
    d.line([(w // 2, 4), (w // 2, 44)], fill=INK); d.rectangle([w // 2 - 11, 18, w // 2 - 4, 30], fill=GLAS[2]); d.rectangle([w // 2 + 4, 18, w // 2 + 11, 30], fill=GLAS[2])
    d.point((w // 2 - 3, 32), fill=(242, 210, 122)); d.point((w // 2 + 3, 32), fill=(242, 210, 122))
    for k, sx in enumerate((w // 2 - 46, w // 2 + 26)):                                  # Plakatkästen
        d.rectangle([sx, 14, sx + 20, 40], fill=(60, 48, 40), outline=(242, 210, 122))
        c = STOFFE[_h(seed, k) % len(STOFFE)]; d.rectangle([sx + 3, 17, sx + 17, 37], fill=c)
        d.ellipse([sx + 7, 20, sx + 13, 26], fill=(250, 232, 200)); d.line([(sx + 5, 31), (sx + 15, 31)], fill=INK); d.line([(sx + 6, 34), (sx + 13, 34)], fill=(255, 255, 255))
    b, e = _scher(b, neigung); _setze(base, b, ox, oy - e)
    t, d = _neu(w + 12, 34)
    d.polygon([(6, 8), (w + 6, 8), (w + 11, 24), (0, 24)], fill=(124, 46, 62), outline=INK)
    d.line([(8, 10), (w + 4, 10)], fill=(168, 74, 88)); d.rectangle([0, 24, w + 11, 29], fill=(86, 29, 42), outline=INK)
    for k in range(4, w + 8, 8): d.rectangle([k, 26, k + 1, 27], fill=(255, 236, 150))
    cx = (w + 12) // 2                                                                   # zwei Masken
    d.ellipse([cx - 13, 11, cx - 3, 22], fill=(250, 236, 200), outline=INK); d.arc([cx - 11, 14, cx - 5, 20], 20, 160, fill=INK); d.point((cx - 10, 15), fill=INK); d.point((cx - 6, 15), fill=INK)
    d.ellipse([cx + 3, 11, cx + 13, 22], fill=(242, 210, 122), outline=INK); d.arc([cx + 5, 17, cx + 11, 23], 200, 340, fill=INK); d.point((cx + 6, 15), fill=INK); d.point((cx + 10, 15), fill=INK)
    t, e = _scher(t, neigung); _setze(top, t, ox - 6, oy - 26 - e)


def beet(base, x, y, w, h, seed=0):
    """Flaches Blumenbeet mit hellem Steinrand: Erde, Blattbüschel, Blüten"""
    w, h = int(w), int(h)
    b, d = _neu(w, h)
    d.rectangle([0, 0, w - 1, h - 1], fill=STEIN[1], outline=STEIN[3]); d.rectangle([2, 2, w - 3, h - 3], fill=(120, 88, 60), outline=STEIN[2])
    n = max(4, w * h // 70)
    for k in range(n):
        px = 4 + _h(seed, k, "x") % max(1, w - 9); py = 4 + _h(seed, k, "y") % max(1, h - 9)
        d.ellipse([px - 3, py - 2, px + 3, py + 3], fill=((87, 172, 71), (58, 139, 60), (127, 203, 90))[_h(seed, k) % 3])
        if k % 2 == 0:
            c = ((240, 88, 74), (245, 140, 168), (255, 255, 255), (242, 201, 76), (176, 120, 255))[_h(seed, k, "c") % 5]
            d.point((px, py), fill=c); d.point((px + 1, py - 1), fill=c); d.point((px - 1, py + 1), fill=c)
    _setze(base, b, x, y)
