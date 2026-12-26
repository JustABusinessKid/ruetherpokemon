"""Eigene Bausteine des Viertels „hafen“ (tools/stadt/v_hafen.py): was die k_*-Module nicht haben. Reine Zeichenfunktionen in Bildpixeln.
Gleicher Aufruf, gleiches Bild: Alles Gestreute hängt an Weltpixeln (ox, oy = Weltpixel der linken oberen Bildecke) und festen Startwerten.
  flaeche        Vieleck mit einem Belag füllen, mit Randsteinen (flach, begehbar): das Straßenband der Avinguda de les Andanes
  klein          Fleck (nass, oel, rost), Riss, Kanaldeckel am Boden: wie k_boden.fleck, riss, kanaldeckel, aber in jedem Fenster gleich
                 (die Bausteine aus k_boden würfeln nach Bildpixeln und sehen in zwei Fenstern verschieden aus)
  steinwurf      Wellenbrecher: Blöcke im Wasser entlang einer Maske (fest, im Wasser)
  namensschild   erfundener Name am Heck einer Yacht als Zeichenreihe (keine lesbare Schrift)
  oelfilm        schillernder Fleck auf dem Wasser
  moewenfels     Felsbuckel im Wasser mit Möwen
  moewe          eine sitzende Möwe (5 x 4 Pixel)
  party          Schmuck der Party-Yacht: Tanzfläche, Pult, Boxen, Ballons, Schwimmtiere
  schwimmtier    aufblasbares Tier im Wasser
  unterwasser    Lichtkegel der Unterwasserstrahler am Heck (bei Tag ein heller Schein im Wasser)
Selbstprüfung: python tools/stadt/v_hafen_teile.py   (zeichnet jeden Baustein zweimal und vergleicht)"""
import math, pathlib, sys, zlib
import numpy as np
from PIL import Image, ImageDraw

_HIER = pathlib.Path(__file__).resolve().parent
if str(_HIER) not in sys.path: sys.path.append(str(_HIER))
import k_boden as KB, pal_hafen as H                       # noqa: E402

TP = 32
INK = (30, 42, 34)
STEIN = [(206, 198, 180), (186, 177, 158), (160, 151, 133), (128, 120, 104), (98, 92, 80)]      # Kalkblöcke des Wellenbrechers, hell bis nass
ROST = [(196, 168, 128), (170, 140, 102)]
BUNT = [(236, 72, 124), (72, 196, 220), (250, 206, 70), (140, 104, 222), (96, 208, 120), (244, 130, 54)]


def _h(*a):
    return zlib.crc32(repr(a).encode())


def _r(*a):
    return (_h(*a) % 100000) / 100000.0


def _ton(c, f):
    return tuple(max(0, min(255, int(v * f))) for v in c[:3])


# ---------------------------------------------------------------- Belag in einem Vieleck
def flaeche(base, top, x, y, polygon=None, klasse="strasse", feld=None, seed=26, linie=None, punkte=None, rand=(214, 206, 188), zebra=False, **_):
    """Vieleck `polygon` mit dem Belag `klasse` (k_boden.FUELLER) füllen. (x, y) ist der Bildpunkt des Felds `feld` = (fx, fy): daraus folgt der
    Weltursprung, das Muster liegt in jedem Fenster gleich. linie, punkte: zwei Linienzüge, die als Randstein (3 Pixel hell, 1 dunkel) gezogen werden."""
    if not polygon or feld is None: return
    ox, oy = int(round(feld[0] * TP)) - x, int(round(feld[1] * TP)) - y
    w, h = base.size
    xs = [p[0] for p in polygon]; ys = [p[1] for p in polygon]
    x0, y0, x1, y1 = max(0, int(min(xs)) - 4), max(0, int(min(ys)) - 4), min(w, int(max(xs)) + 5), min(h, int(max(ys)) + 5)
    if x1 <= x0 or y1 <= y0: return
    m = Image.new("1", (x1 - x0, y1 - y0), 0); ImageDraw.Draw(m).polygon([(px - x0, py - y0) for px, py in polygon], fill=1)
    m = np.asarray(m)
    if not m.any(): return
    a = np.asarray(base.crop((x0, y0, x1, y1))).copy()
    KB.fuelle(a, m, klasse, seed, None, ox + x0, oy + y0)
    st = Image.fromarray(a); d = ImageDraw.Draw(st)
    if zebra and len(polygon) == 4:                                                  # Überweg: Balken längs der Fahrbahn, von Randstein zu Randstein gestapelt
        (ax, ay), (bx, by), (cx, cy), (ex, ey) = [(px - x0, py - y0) for px, py in polygon]      # oben links, oben rechts, unten rechts, unten links
        n = max(2, int((ey - ay) // 14))
        for k in range(n):
            t0, t1 = (k + 0.25) / n, (k + 0.75) / n
            d.polygon([(ax + 3, ay + (ey - ay) * t0), (bx - 3, by + (cy - by) * t0), (bx - 3, by + (cy - by) * t1), (ax + 3, ay + (ey - ay) * t1)], fill=(232, 230, 220))
        d.line([(ax, ay), (ex, ey)], fill=(232, 230, 220)); d.line([(bx, by), (cx, cy)], fill=(232, 230, 220))
    for zug in (linie, punkte):
        if not zug: continue
        q = [(px - x0, py - y0) for px, py in zug]
        d.line([(px, py + 2) for px, py in q], fill=_ton(rand, 0.62), width=1)
        d.line(q, fill=rand, width=3)
        d.line([(px, py - 1) for px, py in q], fill=_ton(rand, 1.08), width=1)
        L = 0.0                                                                      # Fugen der Randsteine alle 20 Pixel
        for (ax, ay), (bx, by) in zip(q, q[1:]):
            n = math.hypot(bx - ax, by - ay)
            if n < 1: continue
            t = (20 - L % 20) % 20
            while t < n:
                cx, cy = ax + (bx - ax) * t / n, ay + (by - ay) * t / n
                d.line([(cx, cy - 1), (cx, cy + 1)], fill=_ton(rand, 0.74)); t += 20
            L += n
    base.paste(st, (x0, y0))


def _rausch(dx, dy, seed):
    """Zufallswert 0…1 je Pixel aus der Lage zum Fußpunkt (nicht zum Bild): gleich in jedem Fenster"""
    n = (dx.astype(np.int64) * 73856093) ^ (dy.astype(np.int64) * 19349663) ^ (int(seed) * 83492791 + 12345)
    n = (n ^ (n >> 13)) * 1274126177
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0


def klein(base, top, x, y, art="nass", seed=0, r=None, **_):
    """Kleinkram am Boden, flach und begehbar. art: nass, oel, rost (Fleck: dunkelt den Boden gerastert ab), riss, deckel_rund, deckel_eckig, deckel_klein"""
    w, h = base.size; d = ImageDraw.Draw(base)
    if art.startswith("deckel"):
        if art == "deckel_eckig":
            d.rectangle([x - 8, y - 8, x + 8, y + 8], fill=(112, 112, 108), outline=(66, 66, 64))
            for k in range(-6, 7, 3): d.line([(x - 6, y + k), (x + 6, y + k)], fill=(86, 86, 84))
            d.rectangle([x - 2, y - 2, x + 2, y + 2], fill=(72, 72, 70))
        else:
            q = 5 if art == "deckel_klein" else 8
            d.ellipse([x - q, y - q, x + q, y + q], fill=(118, 116, 110), outline=(64, 64, 62)); d.ellipse([x - q + 2, y - q + 2, x + q - 2, y + q - 2], outline=(90, 90, 86))
            d.line([(x - q + 3, y), (x + q - 3, y)], fill=(84, 84, 80)); d.line([(x, y - q + 3), (x, y + q - 3)], fill=(84, 84, 80)); d.point((x - 2, y - 2), fill=(150, 148, 140))
        return
    if art == "riss":
        px, py = float(x), float(y); pts = [(px, py)]
        for i in range(5 + _h(seed, "n") % 4):
            px += 4 + _r(seed, i, 1) * 6; py += (_r(seed, i, 2) - 0.5) * 9; pts.append((px, py))
        d.line(pts, fill=(150, 136, 112)); d.line([pts[2], (pts[2][0] + 5, pts[2][1] + 7)], fill=(150, 136, 112))
        return
    r = r or 9 + _h(seed, "r") % 6
    x0, y0, x1, y1 = max(0, x - 2 * r), max(0, y - r), min(w, x + 2 * r + 1), min(h, y + r + 1)
    if x1 <= x0 or y1 <= y0: return
    a = np.asarray(base.crop((x0, y0, x1, y1))).copy()
    Y, X = np.mgrid[y0 - y:y1 - y, x0 - x:x1 - x]
    dd = np.hypot(X / 1.7, Y) / r + 0.22 * np.sin(X / 4.0 + seed) * np.cos(Y / 3.0 - seed)
    zufall = _rausch(X, Y, seed)
    ton, anteil = {"nass": ((120, 112, 96), 0.2), "oel": ((52, 50, 56), 0.34), "rost": ((168, 96, 52), 0.3)}[art]
    m = (dd < 1.0) & (zufall < 1.15 - dd)
    a[m, :3] = (a[m, :3].astype(np.float32) * (1 - anteil) + np.array(ton, np.float32) * anteil).astype(np.uint8)
    kern = (dd < 0.45) & (zufall < 0.7)
    a[kern, :3] = (a[kern, :3].astype(np.float32) * (1 - anteil * 0.6) + np.array(ton, np.float32) * anteil * 0.6).astype(np.uint8)
    base.paste(Image.fromarray(a), (x0, y0))


# ---------------------------------------------------------------- Wellenbrecher
def steinwurf(base, maske, ox, oy, seed=7, zelle=13, nass=None):
    """Blöcke streuen, wo `maske` (numpy bool, Bildgröße) wahr ist. nass: Maske der Wasserseite (dort dunkler und mit Schaum).
    Jeder Block gehört zu einer Weltzelle (zelle x zelle Pixel) und wird ganz gezeichnet, wenn seine Mitte in der Maske liegt."""
    h, w = maske.shape
    ys, xs = np.nonzero(maske)
    if not len(ys): return
    d = ImageDraw.Draw(base)
    gx0, gx1 = (xs.min() + ox) // zelle - 1, (xs.max() + ox) // zelle + 1
    gy0, gy1 = (ys.min() + oy) // zelle - 1, (ys.max() + oy) // zelle + 1
    for gy in range(gy0, gy1 + 1):
        for gx in range(gx0, gx1 + 1):
            if _r(gx, gy, seed) > 0.86: continue
            cx = gx * zelle + int(_r(gx, gy, seed, 1) * zelle) - ox; cy = gy * zelle + int(_r(gx, gy, seed, 2) * zelle) - oy
            if not (0 <= cx < w and 0 <= cy < h) or not maske[cy, cx]: continue
            r = 5 + int(_r(gx, gy, seed, 3) * 6); n = 5 + _h(gx, gy, seed, 4) % 3; a0 = _r(gx, gy, seed, 5) * 6.28
            pts = [(cx + math.cos(a0 + i * 6.283 / n) * r * (0.72 + 0.4 * _r(gx, gy, seed, 6, i)), cy + math.sin(a0 + i * 6.283 / n) * r * 0.78 * (0.72 + 0.4 * _r(gx, gy, seed, 7, i))) for i in range(n)]
            feucht = nass is not None and nass[cy, cx]
            c = STEIN[min(4, (1 + _h(gx, gy, seed, 8) % 3) + (1 if feucht else 0))]
            if not feucht and _r(gx, gy, seed, 9) < 0.14: c = ROST[_h(gx, gy, seed, 10) % 2]
            d.polygon([(px + 2, py + 2) for px, py in pts], fill=_ton(c, 0.5))                      # Schatten nach rechts unten
            d.polygon(pts, fill=c, outline=_ton(c, 0.62))
            d.line([pts[i] for i in range(n) if pts[i][1] <= cy] or pts[:2], fill=_ton(c, 1.16))   # Licht an der oberen Kante
            if feucht and _r(gx, gy, seed, 11) < 0.5: d.point([(cx - r, cy + 2), (cx - r + 2, cy + 3), (cx + 1, cy + r - 1)], fill=(226, 244, 240))   # Schaum


# ---------------------------------------------------------------- Yachten
_GLYPHEN = ((0b111, 0b101, 0b101, 0b111), (0b010, 0b010, 0b010, 0b010), (0b111, 0b100, 0b110, 0b111), (0b101, 0b101, 0b111, 0b001), (0b110, 0b101, 0b101, 0b110),
            (0b111, 0b010, 0b010, 0b111), (0b101, 0b111, 0b101, 0b101), (0b011, 0b100, 0b100, 0b011), (0b100, 0b100, 0b101, 0b111), (0b111, 0b001, 0b010, 0b100))


def namensschild(base, x, y, seed=0, quer=True, n=None, farbe=None):
    """Namensschild am Heck: dunkle Tafel mit Messingrand und n erfundenen Zeichen (je 3 x 4 Pixel). (x, y) = Mitte. quer=False dreht um 90 Grad."""
    n = n or 4 + _h(seed, "n") % 3
    b, hh = n * 4 + 3, 8
    im = Image.new("RGBA", (b, hh), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    grund = farbe or (H.NV2, H.AN2, H.BG2, (96, 30, 36))[_h(seed, "g") % 4]
    d.rectangle([0, 0, b - 1, hh - 1], fill=grund, outline=H.MS1)
    for i in range(n):
        g = _GLYPHEN[_h(seed, i) % len(_GLYPHEN)]
        for r, zeile in enumerate(g):
            for c in range(3):
                if zeile >> (2 - c) & 1: d.point((2 + i * 4 + c, 2 + r), fill=H.MS0)
    if not quer: im = im.rotate(90, expand=True)
    base.alpha_composite(im, (int(x - im.width / 2), int(y - im.height / 2)))


def unterwasser(base, x, y, r=26, farbe=(120, 214, 236)):
    """heller Schein im Wasser hinter dem Heck: nur Wasserpixel (blau überwiegt) werden aufgehellt, gerastert"""
    w, h = base.size
    x0, y0, x1, y1 = max(0, x - r), max(0, y - r), min(w, x + r + 1), min(h, y + r + 1)
    if x1 <= x0 or y1 <= y0: return
    a = np.asarray(base.crop((x0, y0, x1, y1))).copy()
    Y, X = np.mgrid[y0:y1, x0:x1]
    dd = np.hypot(X - x, (Y - y) * 1.25) / r
    wasser = (a[..., 2].astype(int) > a[..., 0].astype(int) + 30) & (a[..., 2] > 90)
    for grenze, anteil in ((1.0, 0.16), (0.7, 0.3), (0.4, 0.46)):
        m = wasser & (dd < grenze)
        a[m, :3] = (a[m, :3].astype(np.float32) * (1 - anteil) + np.array(farbe, np.float32) * anteil).astype(np.uint8)
    base.paste(Image.fromarray(a), (x0, y0))


def schwimmtier(base, x, y, art="flamingo"):
    """aufblasbares Tier von oben, 14 x 14 Pixel um (x, y)"""
    d = ImageDraw.Draw(base)
    d.ellipse([x - 5, y - 4, x + 9, y + 9], fill=(20, 70, 96))                                     # Schatten im Wasser
    if art == "ring":
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(250, 206, 70), outline=(168, 120, 30)); d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(36, 110, 140), outline=(168, 120, 30))
        for i in range(4): d.line([(x + (-6, 6, -6, 6)[i], y + (-2, 2, 2, -2)[i]), (x + (-4, 4, -4, 4)[i], y + (-4, 4, 4, -4)[i])], fill=(236, 72, 124))
        return
    c, c2 = ((244, 140, 176), (200, 84, 128)) if art == "flamingo" else ((248, 248, 244), (190, 196, 206))
    d.ellipse([x - 7, y - 6, x + 7, y + 7], fill=c, outline=c2); d.ellipse([x - 3, y - 2, x + 3, y + 4], fill=(36, 110, 140), outline=c2)
    d.line([(x, y - 6), (x, y - 11), (x + 3, y - 12)], fill=c, width=3); d.point((x + 4, y - 12), fill=INK if art == "flamingo" else (250, 206, 70))
    if art != "flamingo": d.line([(x - 1, y - 9), (x - 3, y - 7)], fill=(236, 72, 124)); d.line([(x + 2, y - 8), (x + 4, y - 6)], fill=(72, 196, 220))


def party(base, top, x, y, laenge, breite=110):
    """Schmuck der Party-Yacht. (x, y) = Heck (Mitte), der Bug zeigt nach unten, laenge und breite in Pixeln."""
    d = ImageDraw.Draw(base); t = ImageDraw.Draw(top)
    # Tanzfläche: bunte Platten mittschiffs hinter dem Aufbau
    fx, fy = x - 32, y + int(laenge * 0.24)
    d.rectangle([fx - 2, fy - 2, fx + 65, fy + 40], fill=(34, 30, 44), outline=H.MS2)
    for j in range(3):
        for i in range(5):
            c = BUNT[_h(i, j, "t") % 6]
            d.rectangle([fx + i * 13, fy + j * 13, fx + i * 13 + 11, fy + j * 13 + 11], fill=c); d.line([(fx + i * 13, fy + j * 13), (fx + i * 13 + 11, fy + j * 13)], fill=_ton(c, 1.3))
    # Pult mit zwei Tellern, Boxen links und rechts
    px, py = x - 13, fy - 15
    d.rectangle([px, py, px + 26, py + 9], fill=(40, 42, 50), outline=INK)
    for k in (5, 20): d.ellipse([px + k - 3, py + 1, px + k + 3, py + 7], fill=(18, 18, 22), outline=(120, 124, 132)); d.point((px + k, py + 4), fill=(236, 72, 124))
    for k, c in ((11, (96, 208, 120)), (13, (250, 206, 70)), (15, (236, 72, 124))): d.point((px + k, py + 7), fill=c)
    for bx in (x - 34, x + 26):
        d.rectangle([bx, py - 2, bx + 8, py + 12], fill=(26, 26, 30), outline=INK); d.ellipse([bx + 1, py, bx + 7, py + 5], fill=(70, 72, 80)); d.ellipse([bx + 2, py + 7, bx + 6, py + 11], fill=(70, 72, 80))
    # Stehtische und Kühler am Heck
    for k, (tx, ty) in enumerate(((x - 30, y + 30), (x + 30, y + 34), (x - 36, y + int(laenge * 0.4)), (x + 36, y + int(laenge * 0.41)))):
        d.ellipse([tx - 5, ty - 4, tx + 5, ty + 4], fill=(246, 242, 232), outline=(150, 140, 120)); d.point((tx - 1, ty), fill=BUNT[k % 6]); d.point((tx + 2, ty - 1), fill=BUNT[(k + 2) % 6])
    d.rectangle([x - 6, y + 8, x + 6, y + 16], fill=(196, 206, 214), outline=(110, 120, 130))    # Sektkühler
    for k in range(3): d.point((x - 3 + k * 3, y + 11), fill=(34, 110, 70)); d.point((x - 3 + k * 3, y + 10), fill=H.MS0)
    # Ballons an der Reling (über den Figuren)
    for k, (bx, by) in enumerate(((x - 44, y + 14), (x - 48, y + 22), (x - 42, y + 26), (x + 44, y + 12), (x + 48, y + 20), (x + 43, y + 25), (x - 40, fy + 40), (x + 42, fy + 44))):
        c = BUNT[(k * 5 + 1) % 6]
        t.line([(bx, by + 4), (bx + (2 if bx < x else -2), by + 12)], fill=(230, 230, 230, 255))
        t.ellipse([bx - 4, by - 5, bx + 4, by + 4], fill=c + (255,), outline=_ton(c, 0.6) + (255,)); t.point((bx - 2, by - 3), fill=(255, 255, 255, 255))
    # Wimpel quer über das Achterdeck
    for k in range(14):
        wx = x - 46 + k * 7; wy = y + 44 + int(3 * math.sin(k / 13 * math.pi))
        t.polygon([(wx, wy), (wx + 5, wy), (wx + 2, wy + 6)], fill=BUNT[k % 6] + (255,))
    t.line([(x - 46, y + 44), (x + 46, y + 44)], fill=(240, 240, 240, 255))
    # Lichterketten vom Heck zum Aufbau (bei Tag bunte Birnen)
    for s in (-1, 1):
        a, b = (x + s * 50, y + 6), (x + s * 14, y + int(laenge * 0.47))
        t.line([a, b], fill=(60, 60, 66, 255))
        n = int(math.hypot(b[0] - a[0], b[1] - a[1]) // 9)
        for k in range(1, n):
            qx, qy = a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n + 2
            t.rectangle([qx - 1, qy - 1, qx + 1, qy + 1], fill=BUNT[k % 6] + (255,))


# ---------------------------------------------------------------- Wasser
def oelfilm(base, x, y, r=22, seed=0):
    """schillernder Ölfilm: gerasterte Ringe in Rosa, Türkis, Gelb, Violett, nur auf Wasserpixeln; (x, y) = Mitte"""
    w, h = base.size
    x0, y0, x1, y1 = max(0, x - 2 * r), max(0, y - r), min(w, x + 2 * r + 1), min(h, y + r + 1)
    if x1 <= x0 or y1 <= y0: return
    a = np.asarray(base.crop((x0, y0, x1, y1))).copy()
    Y, X = np.mgrid[y0:y1, x0:x1]
    wx = X - x; wy = Y - y
    dd = np.hypot(wx / 1.9, wy) / r + 0.16 * np.sin((wx + seed * 7) / 9.0) * np.cos((wy - seed * 3) / 6.0)
    wasser = (a[..., 2].astype(int) > a[..., 0].astype(int) + 30) & (a[..., 2] > 90)
    farben = ((226, 150, 204), (132, 226, 226), (238, 226, 150), (168, 150, 232))
    for i, c in enumerate(farben):
        ring = wasser & (dd > 0.2 + i * 0.2) & (dd < 0.34 + i * 0.2) & ((wx + wy + i) % 2 == 0)
        a[ring, :3] = (a[ring, :3].astype(np.float32) * 0.5 + np.array(c, np.float32) * 0.5).astype(np.uint8)
    kern = wasser & (dd < 0.2) & ((wx + wy) % 3 == 0)
    a[kern, :3] = (a[kern, :3].astype(np.float32) * 0.6 + 0.4 * 236).astype(np.uint8)
    base.paste(Image.fromarray(a), (x0, y0))


def moewe(base, x, y, seed=0):
    """sitzende Möwe von schräg oben, Schnabel nach links oder rechts; (x, y) = Füße"""
    d = ImageDraw.Draw(base); s = 1 if _h(seed, "s") % 2 else -1
    d.point((x + 1, y + 1), fill=(60, 70, 70))                                                    # Schatten
    d.rectangle([x - 2, y - 2, x + 2, y], fill=(246, 246, 242)); d.line([(x - 2 * s, y - 1), (x + 1 * s, y - 1)], fill=(150, 158, 168))
    d.point((x + 2 * s, y - 3), fill=(250, 250, 248)); d.point((x + 3 * s, y - 3), fill=(244, 170, 40)); d.point((x - 3 * s, y - 1), fill=(40, 44, 48))


def moewenfels(base, x, y, r=18, seed=0, moewen=3):
    """Felsbuckel im Wasser: heller Saum, Fels mit Licht und Kot, darauf Möwen; (x, y) = Mitte"""
    d = ImageDraw.Draw(base); n = 9
    form = lambda f, dy=0: [(x + math.cos(i * 6.283 / n) * r * f * (0.78 + 0.44 * _r(seed, i)), y + dy + math.sin(i * 6.283 / n) * r * f * 0.62 * (0.78 + 0.44 * _r(seed, i, 2))) for i in range(n)]
    d.polygon(form(1.5), fill=(58, 150, 170)); d.polygon(form(1.25), fill=(112, 196, 200))       # flaches Wasser, Schaum
    d.polygon(form(1.0, 3), fill=_ton(STEIN[4], 0.8)); d.polygon(form(1.0), fill=STEIN[2], outline=STEIN[4])
    d.polygon(form(0.66, -2), fill=STEIN[1]); d.polygon(form(0.34, -3), fill=STEIN[0])
    for i in range(7):
        px, py = x + int((_r(seed, i, 3) - 0.5) * r), y - 2 + int((_r(seed, i, 4) - 0.5) * r * 0.5)
        d.point((px, py), fill=(248, 248, 244)); d.point((px, py + 1), fill=(232, 232, 226))
    for i in range(3): d.point((x - r + 2 + i * 3, y + int(r * 0.5) - i), fill=H.ALG0)
    for i in range(moewen): moewe(base, x + int((i - (moewen - 1) / 2) * r * 0.5), y - 3 - (i % 2) * 3, seed + i)


if __name__ == "__main__":
    def probe():
        b = Image.new("RGBA", (420, 300), (30, 110, 150, 255)); t = Image.new("RGBA", (420, 300), (0, 0, 0, 0))
        flaeche(b, t, 10, 10, polygon=[(10, 10), (200, 30), (200, 80), (10, 60)], feld=(3, 3), linie=[(10, 10), (200, 30)], punkte=[(10, 60), (200, 80)])
        m = np.zeros((300, 420), bool); m[100:150, 10:200] = True
        steinwurf(b, m, 640, 320, nass=np.tile(np.arange(420) < 60, (300, 1)))
        namensschild(b, 300, 40, 3); namensschild(b, 300, 70, 4, quer=False); unterwasser(b, 300, 120); oelfilm(b, 330, 180, 20, 2)
        for i, art in enumerate(("nass", "oel", "rost", "riss", "deckel_rund", "deckel_eckig", "deckel_klein")): klein(b, t, 30 + i * 28, 52, art, i)
        moewenfels(b, 80, 220, 20, 5); party(b, t, 300, 150, 300); schwimmtier(b, 380, 40); schwimmtier(b, 380, 70, "einhorn"); schwimmtier(b, 380, 100, "ring")
        return Image.alpha_composite(b, t)
    a, c = probe(), probe()
    assert (np.asarray(a) == np.asarray(c)).all(), "zwei Läufe, zwei Bilder"
    if len(sys.argv) > 1: a.resize((1260, 900), Image.NEAREST).save(sys.argv[1])
    print("ok: v_hafen_teile zeichnet zweimal gleich")
