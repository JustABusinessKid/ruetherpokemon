"""Moebel, Boeden und Wandschmuck der Polarforschungsstation (Hotel der Polarlichterwelt, Park „Imaginelane“), Teil 1: Farben, Boeden,
Wandstil, Wandschmuck, Tueren und Schleusen, Decke. Aufbau wie tools/ibiza/infurn.py (dort nur gelesen und importiert):
Moebel: fn(room, x, y, w, h) mit dem Feld-Rechteck des Stuecks. Wanddeko: fn(room, d, im, px, py, pw, ph) auf der Wandflaeche.
Welt: Metallwaende, Messgeraete, Rohrleitungen, Schleusen; warm durch Holz, Felle aus Kunstfaser, dicke Decken und gelbes Licht.
Keine Schrift, keine Marken, keine Menschen. Die Moebel selbst stehen in moebel_polarhotel2.py."""
import math
import numpy as np
from PIL import Image, ImageDraw
import inroom, noise as N, pal as P
from inroom import T, dark, lite
from infurn import INK

# ---------- Farben der Polarlichterwelt ----------
STAHL, STAHL2, STAHL3, STAHL4 = (184, 194, 204), (140, 152, 166), (88, 98, 112), (52, 60, 72)
ORANGE, ORANGE2 = (234, 116, 46), (176, 78, 30)          # Expeditionsorange (Parkas, Warnstreifen, Fernwaerme)
GELB = (244, 200, 66)
BIRKE, BIRKE2, BIRKE3 = (226, 196, 150), (198, 164, 116), (150, 116, 76)
FELL, FELL2 = (246, 240, 226), (214, 202, 180)
NACHT = (14, 24, 52)
AURORA = [(96, 238, 170), (70, 204, 224), (156, 118, 240)]      # Gruen, Blau, Violett (Auftrag: LED-Polarlicht in Gruen, Blau, Violett)
MESSING, MESSING2 = (206, 170, 96), (150, 116, 56)
GLUT = (255, 150, 60)
EIS, EIS2 = (226, 242, 250), (168, 206, 230)
ROT = (206, 62, 52)

# ---------- Boeden (zusaetzliche Bodenarten des Raumbaukastens) ----------
inroom.FLOORS.update({
    "polarblech": ((132, 142, 154), (116, 126, 138), (88, 98, 110)),         # Riffelblech der Gaenge
    "polargitter": ((104, 112, 122), (84, 92, 102), (56, 62, 72)),           # Gitterrost in Schleuse und Technik
    "polarfilz": ((156, 104, 80), (148, 96, 74), (126, 80, 62)),              # warmer Filz in den Kabinen
    "polarfilzblau": ((78, 108, 136), (70, 100, 128), (56, 84, 110)),          # Filz der Premiumkabinen
    "polarfilzgruen": ((90, 128, 112), (82, 120, 104), (66, 100, 88)),         # Filz auf Deck 2
    "polarholz": ((232, 206, 164), (220, 192, 148), (184, 152, 110)),        # helle Birkendielen (Aufenthaltsraum, Empfang)
    "polargummi": ((112, 120, 132), (100, 108, 120), (78, 86, 98)),                # Noppengummi (Personal, Treppenhalle)
})
_alt_floor = inroom._floor


def _floor(rgb, m, kind, X, Y):
    if kind not in ("polarblech", "polargitter", "polarfilz", "polarfilzblau", "polarfilzgruen", "polarholz", "polargummi"): return _alt_floor(rgb, m, kind, X, Y)
    c0, c1, c2 = inroom.FLOORS[kind]
    if kind == "polarblech":            # Platten 64 x 64 mit Traenenmuster, Schrauben an den Ecken
        rgb[m] = c1
        rgb[m & (((X + Y) % 8 == 1) & ((X - Y) % 8 < 3))] = c0
        rgb[m & (((X - Y) % 8 == 5) & ((X + Y) % 8 < 3))] = c2
        rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2
        rgb[m & ((X % 64 == 1) | (Y % 64 == 1))] = c0
        rgb[m & ((X % 64 > 3) & (X % 64 < 7) & (Y % 64 > 3) & (Y % 64 < 7))] = dark(c2, 0.8)
    elif kind == "polargitter":         # Gitterrost: dunkle Maschen
        rgb[m] = c1
        rgb[m & ((X % 6 < 3) & (Y % 6 < 3))] = c2
        rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = c0
    elif kind in ("polarfilz", "polarfilzblau", "polarfilzgruen"):    # dichter Filz, alle 32 ein Stich
        rgb[m] = c1
        rgb[m & (N.hash2(X // 2, Y // 2, 541) > 0.72)] = c0
        rgb[m & (N.hash2(X // 2, Y // 2, 542) > 0.95)] = c2
        rgb[m & ((X % 32 == 16) & (Y % 8 < 3))] = c2
    elif kind == "polarholz":           # Birkendielen, laengs, mit Aesten
        rgb[m] = c1
        rgb[m & (N.hash2((X + (Y // 10) * 41) // 64, Y // 10, 543) > 0.5)] = c0
        rgb[m & (Y % 10 == 0)] = c2
        rgb[m & ((X + (Y // 10) * 41) % 64 == 0)] = c2
        rgb[m & (N.hash2(X // 3, Y // 3, 544) > 0.9975)] = c2
    else:                               # Noppengummi
        rgb[m] = c1
        rgb[m & ((X % 8 > 2) & (X % 8 < 6) & (Y % 8 > 2) & (Y % 8 < 6))] = c0
        rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2


inroom._floor = _floor
# Wandstil: lackiertes Stahlblech in Feldern, unten ein dunkleres Band
inroom.WALLS.update({"polarstahl": (STAHL, STAHL2, STAHL3, "panel")})


def nieten(room):
    """Nietenreihen und Blechstoesse auf jeder sichtbaren Wandflaeche: laeuft vor allem anderen Wandschmuck (wird vorn in room.wallart eingereiht)"""
    def deco(room, d, im, px, py, pw, ph):
        for q in (px + 3, px + 13, px + 19, px + 29): d.point((q, py + 3), fill=STAHL3); d.point((q, py + 4), fill=lite(STAHL, 20))
        d.line([(px, py + 7), (px + pw - 1, py + 7)], fill=dark(STAHL, 0.92))
    vor = [(deco, x, y, 1, 1, {"rows": 1}) for y in range(room.h) for x in range(room.w)
           if room.facerow(x, y) and room.facerow(x, y - 1) == 0 and room.wstyle[y][x] == "polarstahl" and room.g[y][x] == "#"]
    room.wallart[:0] = vor
    return room


# ---------- Polarlicht ----------
def polarlicht(w, h, seed=0, eis=True):
    """Standbild eines Polarlichts (im Spiel als animiert gedacht): Nachthimmel, drei Vorhaenge in Gruen, Blau, Violett, Sterne, unten Eis"""
    w, h = max(2, int(w)), max(2, int(h))
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = X / (w - 1), Y / (h - 1)
    rgb = np.zeros((h, w, 3), np.float32); rgb[:] = NACHT
    rgb += v[..., None] * np.array([6, 16, 26], np.float32)
    r = N.rnd(seed * 7919 + 13)
    for k in range(3):
        ph = r.random() * 6.28; amp = 0.07 + 0.07 * r.random(); y0 = 0.30 + 0.17 * k + 0.06 * r.random(); fr = 2.5 + 3.5 * r.random()
        mid = y0 + amp * np.sin(u * fr + ph) + 0.03 * np.sin(u * fr * 2.7 + ph * 1.7)
        dist = v - mid
        band = np.where(dist >= 0, np.exp(-(dist / 0.045) ** 2), np.exp(-(dist / 0.26) ** 2))      # scharfe Unterkante, lange Strahlen nach oben
        band = np.round(band * (0.78 + 0.22 * np.sin(X * 1.9 + k * 2)) * 4) / 4                    # Strahlen, in vier Stufen wie gepixelt
        rgb += band[..., None] * np.array(AURORA[(k + seed) % 3], np.float32) * (0.85 - 0.18 * k)
    st = (N.hash2(X.astype(np.int64), Y.astype(np.int64), seed + 91) > 0.975) & (v < 0.6)
    rgb[st] = np.maximum(rgb[st], 226)
    if eis:
        kante = 0.86 + 0.05 * np.sin(u * 9 + seed) + 0.03 * np.sin(u * 23 + seed * 3)
        rgb[v > kante] = EIS2; rgb[v > kante + 0.06] = EIS
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), "RGB").convert("RGBA")


def _kleb(im, bild, x, y, maske=None):
    """Bild auf im kleben, an den Raendern beschnitten"""
    x, y = int(x), int(y)
    a, b = max(0, -x), max(0, -y); c, e = min(bild.width, im.width - x), min(bild.height, im.height - y)
    if c <= a or e <= b: return
    im.paste(bild.crop((a, b, c, e)), (x + a, y + b), (maske or bild).crop((a, b, c, e)))


def schein(room, px, py, w, h, farbe=AURORA[0], staerke=46):
    """Farbiger Lichtfleck auf dem Boden (unter allen Moebeln): Polarlicht faellt durchs Bullauge, Glut vor dem Ofen"""
    def draw(d, im):
        ww, hh = int(w), int(h)
        Y, X = np.mgrid[0:hh, 0:ww].astype(np.float32)
        f = np.clip(1 - np.hypot((X - ww / 2) / (ww / 2), (Y - hh / 2) / (hh / 2)), 0, 1)
        a = (np.round(f * 3) / 3 * staerke).astype(np.uint8)
        fleck = Image.fromarray(np.dstack([np.full((hh, ww, 3), farbe, np.uint8), a]), "RGBA")
        teil = im.crop((int(px - ww / 2), int(py - hh / 2), int(px - ww / 2) + ww, int(py - hh / 2) + hh)).convert("RGBA")
        im.paste(Image.alpha_composite(teil, fleck), (int(px - ww / 2), int(py - hh / 2)))
    room.add(-5000 + len(room.items), draw)


# ====================== Wanddeko: fn(room, d, im, px, py, pw, ph) ======================
def bullauge(seed=0, licht=True):
    """Bullauge mit Polarlicht statt eines Fensters: Stahlring mit Messinglippe und acht Nieten"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; r = min(21, min(pw, ph) / 2 - (5 if ph > T else 3)); n = py + (ph / 2 - 5 if ph > T else ph / 2 - 1)
        d.ellipse([m - r - 4, n - r - 4, m + r + 4, n + r + 4], fill=STAHL3, outline=INK)
        d.ellipse([m - r - 1, n - r - 1, m + r + 1, n + r + 1], fill=MESSING, outline=MESSING2)
        s = int(r * 2 - 2)
        himmel = polarlicht(s, s, seed + int(px) * 3 + int(py), eis=ph > T)
        maske = Image.new("L", (s, s), 0)
        ImageDraw.Draw(maske).ellipse([0, 0, s - 1, s - 1], fill=255)
        _kleb(im, himmel, m - s / 2, n - s / 2, maske)
        d.arc([m - r + 2, n - r + 2, m + r - 2, n + r - 2], 200, 250, fill=(236, 246, 255))
        for k in range(8):
            t = k * math.tau / 8 + 0.39
            d.point((m + math.cos(t) * (r + 2.5), n + math.sin(t) * (r + 2.5)), fill=lite(STAHL, 30))
        if licht: schein(room, m, py + ph + 22, pw + 30, 46, AURORA[(seed + int(px)) % 3], 40)
        ost = room.plan[int(py + ph) // T][int(px + pw) // T] == "#"           # wie bei der Koje: Boden liegt links, die Stelle rueckt ein Haar dorthin
        room.spot("bullauge", m - (0.6 if ost else 0), py + ph + T / 2)
    return deco


def polarschirm(seed=0):
    """Breites Panoramafenster aus Bildschirmen: Polarlicht ueber dem Eis (Aufenthaltsraum, Observatorium)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 6, px + pw - 4, py + ph - (18 if ph > T else 7)
        d.rounded_rectangle([a - 3, b - 3, c + 3, e + 3], 6, fill=STAHL3, outline=INK)
        _kleb(im, polarlicht(c - a, e - b, seed + int(px)), a, b)
        q = a + 32
        while q < c - 8: d.line([(q, b), (q, e - 1)], fill=STAHL3, width=2); q += 32
        d.rectangle([a - 1, e, c + 1, e + 2], fill=STAHL2, outline=INK)
        for q in (a - 1, c + 1): d.point((q, b - 1), fill=lite(STAHL, 30)); d.point((q, e + 1), fill=lite(STAHL, 30))
        schein(room, (a + c) / 2, py + ph + 26, pw + 20, 56, AURORA[seed % 3], 44)
    return deco


def messwand(art=0):
    """Tafel mit Messgeraeten: Zeigerinstrumente, Schreiber, Kontrollleuchten, Kippschalter. art 0..3 mischt die Bestueckung"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + (7 if ph > T else 3), px + pw - 3, py + ph - (20 if ph > T else 7)
        d.rectangle([a, b, c, e], fill=STAHL4, outline=INK); d.line([(a + 1, b + 1), (c - 1, b + 1)], fill=STAHL3)
        k = art + int(px // T)
        q = a + 3; n = 0
        while q + 9 <= c - 2:
            v = (k + n) % 4
            if v in (0, 2):         # Zeigerinstrument
                d.ellipse([q, b + 3, q + 9, b + 12], fill=(246, 244, 232), outline=MESSING2)
                t = 3.6 + ((k * 5 + n * 3) % 7) * 0.4
                d.line([(q + 4.5, b + 7.5), (q + 4.5 + math.cos(t) * 3.5, b + 7.5 + math.sin(t) * 3.5)], fill=ROT)
            elif v == 1:            # gruener Schirm mit Kurve
                d.rectangle([q, b + 3, q + 9, b + 12], fill=(16, 40, 30), outline=INK)
                d.line([(q + 1, b + 9), (q + 3, b + 6), (q + 5, b + 10), (q + 8, b + 5)], fill=AURORA[0])
            else:                   # Leuchten
                for j, col in enumerate((AURORA[0], GELB, ROT)): d.rectangle([q + 1 + j * 3, b + 4, q + 2 + j * 3, b + 5], fill=col)
                for j in range(3): d.line([(q + 1 + j * 3, b + 8), (q + 1 + j * 3, b + 11)], fill=STAHL)
            q += 12; n += 1
        if e - b > 22:              # zweite Reihe: Schreiber mit Papierstreifen und Schalterleiste
            d.rectangle([a + 3, b + 16, c - 3, e - 7], fill=(244, 238, 220), outline=INK)
            pts = [(a + 4 + i * 3, b + 19 + ((i * 7 + k * 3) % 5) + (e - b - 30) / 2) for i in range(int((c - a - 8) / 3))]
            if len(pts) > 1: d.line(pts, fill=(60, 90, 160))
            for q in range(int(a) + 5, int(c) - 4, 6): d.rectangle([q, e - 5, q + 2, e - 2], fill=STAHL, outline=INK)
    return deco


def rohre(ventil=True, farben=(ORANGE, (96, 150, 200))):
    """Rohrleitungen laengs der Wand: oben das orange Rohr der Fernwaerme, darunter Wasser; Flansche, Schellen, ein Handrad"""
    def deco(room, d, im, px, py, pw, ph):
        hoch = ph > T
        for j, col in enumerate(farben):
            v = py + (11 if hoch else 6) + j * (13 if hoch else 9)
            d.rectangle([px, v, px + pw - 1, v + (6 if hoch else 4)], fill=col, outline=INK)
            d.line([(px, v + 1), (px + pw - 1, v + 1)], fill=lite(col, 46))
            for q in range(int(px) + 8, int(px + pw) - 4, 32): d.rectangle([q - 2, v - 2, q + 2, v + (8 if hoch else 6)], fill=STAHL3, outline=INK)
        for q in range(int(px) + 24, int(px + pw) - 6, 32): d.rectangle([q, py + 4, q + 1, py + (30 if hoch else 20)], fill=STAHL4)
        if ventil and pw >= T:
            m = px + pw / 2 + 6; v = py + (14 if hoch else 8)
            d.ellipse([m - 6, v - 6, m + 6, v + 6], outline=ROT, width=2); d.line([(m - 5, v), (m + 5, v)], fill=ROT); d.line([(m, v - 5), (m, v + 5)], fill=ROT)
            d.ellipse([m - 1, v - 1, m + 1, v + 1], fill=STAHL4)
    return deco


def karte(art="arktis", rahmen=BIRKE3):
    """Wandkarte: arktis (Polkarte mit Eiskappe und Route), hoehen (Hoehenlinien eines Gletschers), sterne (Sternkarte), funk (Weltkarte mit Funkstrecken)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + (7 if ph > T else 3), px + pw - 4, py + ph - (19 if ph > T else 7)
        mx, my = (a + c) / 2, (b + e) / 2; r = min(c - a, e - b) / 2 - 3
        if art == "sterne":
            d.rectangle([a, b, c, e], fill=(20, 30, 70), outline=rahmen, width=2)
            for i in range(int((c - a) * (e - b) / 60)):
                qx, qy = a + 3 + N.hash2(i, int(px), 5) * (c - a - 6), b + 3 + N.hash2(i, int(px), 6) * (e - b - 6)
                d.point((qx, qy), fill=(250, 250, 230) if i % 3 else GELB)
            pts = [(a + 5 + N.hash2(i, int(px), 7) * (c - a - 10), b + 5 + N.hash2(i, int(px), 8) * (e - b - 10)) for i in range(5)]
            d.line(pts, fill=(120, 150, 220)); d.ellipse([mx - r, my - r, mx + r, my + r], outline=(70, 90, 150))
        elif art == "hoehen":
            d.rectangle([a, b, c, e], fill=(240, 236, 220), outline=rahmen, width=2)
            for k in range(1, 5): d.ellipse([mx - ((c - a) / 2 - 5) * k / 4, my - r * k / 4.4, mx + ((c - a) / 2 - 5) * k / 4 - (k % 2) * 4, my + r * k / 4.4], outline=(120, 150, 180))
            d.line([(a + 4, e - 5), (mx - 3, my + 2), (c - 6, b + 6)], fill=ROT); d.ellipse([mx - 5, my, mx - 1, my + 4], fill=ROT)
        elif art == "funk":
            d.rectangle([a, b, c, e], fill=(196, 220, 232), outline=rahmen, width=2)
            for i, (fx, fy, fw, fh) in enumerate(((0.12, 0.25, 0.2, 0.35), (0.42, 0.2, 0.16, 0.5), (0.66, 0.3, 0.24, 0.3), (0.3, 0.7, 0.1, 0.14))):
                d.ellipse([a + (c - a) * fx, b + (e - b) * fy, a + (c - a) * (fx + fw), b + (e - b) * (fy + fh)], fill=(170, 190, 150), outline=(120, 140, 110))
            for i in range(4):
                qx, qy = a + (c - a) * (0.2 + 0.2 * i), b + (e - b) * (0.35 + 0.1 * (i % 2))
                d.line([(mx, b + 4), (qx, qy)], fill=ROT); d.rectangle([qx - 1, qy - 1, qx + 1, qy + 1], fill=ROT)
        else:
            d.rectangle([a, b, c, e], fill=(170, 200, 222), outline=rahmen, width=2)
            d.ellipse([mx - r, my - r, mx + r, my + r], fill=(196, 222, 238), outline=(110, 140, 170))
            d.ellipse([mx - r * 0.55, my - r * 0.5, mx + r * 0.5, my + r * 0.45], fill=(250, 252, 255), outline=(150, 180, 206))
            d.polygon([(mx - r * 0.9, my + r * 0.2), (mx - r * 0.5, my + r * 0.7), (mx - r * 0.75, my + r * 0.6)], fill=(176, 190, 150))
            d.polygon([(mx + r * 0.5, my - r * 0.75), (mx + r * 0.85, my - r * 0.3), (mx + r * 0.6, my - r * 0.35)], fill=(176, 190, 150))
            d.line([(mx - r, my), (mx + r, my)], fill=(140, 170, 196)); d.line([(mx, my - r), (mx, my + r)], fill=(140, 170, 196))
            for i in range(5): d.point((mx - r * 0.7 + i * r * 0.3, my + r * 0.5 - i * r * 0.22), fill=ROT)
            d.rectangle([mx + r * 0.42, my - r * 0.44, mx + r * 0.52, my - r * 0.34], fill=ROT)
            if c - a > 2 * r + 24:      # Legende und Nebenkarte neben dem Polkreis
                d.rectangle([a + 4, b + 4, mx - r - 5, b + 12], fill=(240, 236, 220), outline=(150, 150, 150))
                for v in range(int(b) + 16, int(e) - 4, 4): d.line([(a + 4, v), (mx - r - 6 - (v % 7), v)], fill=(110, 130, 150))
                d.rectangle([mx + r + 5, b + 4, c - 4, e - 4], fill=(226, 238, 246), outline=(150, 150, 150)); d.line([(mx + r + 7, e - 8), (c - 6, b + 8)], fill=ROT)
    return deco


def uhren():
    """Reihe von Uhren fuer die Zeitzonen der Stationen"""
    def deco(room, d, im, px, py, pw, ph):
        n = max(1, int(pw / 22)); v = py + (ph / 2 - 6 if ph > T else ph / 2 - 2)
        for i in range(n):
            m = px + (i + 0.5) * pw / n
            d.ellipse([m - 8, v - 8, m + 8, v + 8], fill=(250, 250, 244), outline=INK); d.ellipse([m - 8, v - 8, m + 8, v + 8], outline=STAHL3)
            t = (i * 2.1 + px * 0.01) % 6.28
            d.line([(m, v), (m + math.cos(t) * 5, v + math.sin(t) * 5)], fill=INK); d.line([(m, v), (m + math.cos(t * 3) * 3, v + math.sin(t * 3) * 3)], fill=ROT)
            if ph > T: d.rectangle([m - 6, v + 11, m + 6, v + 14], fill=MESSING, outline=MESSING2)
    return deco


def schluesselbrett():
    """Brett mit den Schluesseln der Kabinen: Haken in Reihen, Anhaenger in den Farben der Decks"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + (8 if ph > T else 3), px + pw - 4, py + ph - (20 if ph > T else 7)
        d.rectangle([a, b, c, e], fill=BIRKE2, outline=INK)
        for j, v in enumerate(range(int(b) + 4, int(e) - 5, 9)):
            for i, q in enumerate(range(int(a) + 4, int(c) - 3, 5)):
                d.point((q, v), fill=MESSING2)
                if (i * 3 + j * 5) % 7: d.rectangle([q - 1, v + 1, q + 1, v + 5], fill=(ORANGE, AURORA[1], AURORA[2])[j % 3])
    return deco


def haken(farben=(ORANGE, ROT, (60, 90, 150))):
    """Hakenleiste mit Parkas: Kapuze mit hellem Kunstfell"""
    def deco(room, d, im, px, py, pw, ph):
        v = py + (10 if ph > T else 4); lang = 30 if ph > T else 17
        d.rectangle([px + 2, v, px + pw - 3, v + 2], fill=BIRKE3, outline=INK)
        for i, q in enumerate(range(int(px) + 5, int(px + pw) - 14, 13)):
            if (i + int(px // T)) % 4 == 3: d.rectangle([q + 4, v + 2, q + 5, v + 5], fill=STAHL4); continue      # ein Haken bleibt leer
            col = farben[(i + int(px // T)) % len(farben)]
            d.rounded_rectangle([q, v + 4, q + 11, v + 4 + lang], 3, fill=col, outline=INK)
            d.pieslice([q, v, q + 11, v + 12], 180, 360, fill=FELL, outline=FELL2)
            d.line([(q + 5.5, v + 9), (q + 5.5, v + 3 + lang)], fill=dark(col, 0.7)); d.rectangle([q + 1, v + lang - 2, q + 10, v + lang], fill=GELB)
    return deco


def lautsprecher(was="funk"):
    """Funklautsprecher: rundes Gitter im Blechkasten, darunter eine Kontrollleuchte. Meldet die Stelle fuer den Klang"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; v = py + (ph / 2 - 6 if ph > T else ph / 2 - 2)
        d.rectangle([m - 10, v - 10, m + 10, v + 10], fill=STAHL3, outline=INK); d.ellipse([m - 7, v - 7, m + 7, v + 7], fill=STAHL4, outline=INK)
        for k in (-4, -1, 2, 5): d.line([(m - 5, v + k - 1), (m + 5, v + k - 1)], fill=STAHL2)
        d.rectangle([m - 1, v + 12, m + 1, v + 13], fill=AURORA[0])
        d.line([(m + 10, v - 10), (m + 13, v - 16)], fill=INK)
        room.spot("klang", m, py + ph + T / 2, was)
    return deco


def treppentor(auf=True, dienst=False):
    """Oeffnung ins Treppenhaus ueber zwei Wandreihen: dunkler Durchgang mit Stufen, darueber eine Tafel mit Pfeil (auf: nach oben). dienst: Gittertuer des Personals"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 16, px + pw - 3, py + ph
        d.rectangle([a - 3, b - 3, c + 3, e], fill=STAHL3, outline=INK)
        d.rectangle([a, b, c, e], fill=(30, 34, 44))
        n = 6
        for i in range(n):          # Stufen: nach oben heller werdend, nach unten im Dunkel verschwindend
            v0 = e - (i + 1) * (e - b) / n; f = (0.45 + 0.09 * i) if auf else (0.8 - 0.11 * i)
            ein = i * 1.2
            d.rectangle([a + ein, v0, c - ein, v0 + (e - b) / n - 1], fill=tuple(int(q * f) for q in (176, 182, 190)))
            d.line([(a + ein, v0), (c - ein, v0)], fill=tuple(int(q * min(1, f + 0.25)) for q in (200, 206, 214)))
        d.line([(a + 1, b + 4), (a + 1, e - 2)], fill=GELB); d.line([(c - 1, b + 4), (c - 1, e - 2)], fill=GELB)      # Handlaeufe
        m = (a + c) / 2
        d.rectangle([m - 9, py + 3, m + 9, py + 12], fill=(40, 120, 84) if not dienst else STAHL4, outline=INK)
        if auf: d.polygon([(m, py + 5), (m + 4, py + 10), (m - 4, py + 10)], fill=(250, 250, 250))
        else: d.polygon([(m, py + 10), (m + 4, py + 5), (m - 4, py + 5)], fill=(250, 250, 250))
        if dienst:
            for q in range(int(a) + 2, int(c), 5): d.line([(q, b), (q, b + 12)], fill=STAHL2)
            d.rectangle([a, b + 12, c, b + 13], fill=STAHL2); d.rectangle([m - 9, py + 3, m - 7, py + 12], fill=GELB)
    return deco


def lastenaufzug():
    """Zweifluegelige Stahltuer des Lastenaufzugs mit Warnstreifen"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 12, px + pw - 3, py + ph - 3
        d.rectangle([a - 2, b - 3, c + 2, e], fill=STAHL4, outline=INK); d.rectangle([a, b, c, e], fill=STAHL2, outline=INK)
        d.line([((a + c) / 2, b), ((a + c) / 2, e)], fill=INK)
        for v in range(int(b) + 6, int(e) - 2, 8): d.line([(a + 2, v), (c - 2, v)], fill=dark(STAHL2, 0.86))
        q = a
        while q < c - 4: d.polygon([(q, e - 6), (q + 4, e - 6), (q + 8, e), (q + 4, e)], fill=GELB); q += 8
        d.rectangle([(a + c) / 2 - 6, py + 3, (a + c) / 2 + 6, py + 8], fill=(26, 26, 30)); d.point(((a + c) / 2 - 2, py + 5), fill=ORANGE); d.point(((a + c) / 2 + 2, py + 5), fill=ORANGE)
        room.spot("aufzug", (a + c) / 2, py + ph + T / 2, "last")
    return deco


def thermometer(x0=0, x1=1):
    """Grosses Thermometer im temperierten Gang: je weiter vom Feld x0 (warm, 21 Grad) zum Feld x1 (kuehl, 13 Grad wie in der Halle), desto tiefer
    steht die Saeule und desto blauer wird sie"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; b, e = py + (6 if ph > T else 3), py + ph - (16 if ph > T else 6)
        f = min(1, max(0, (px / T - x0) / max(1, x1 - x0))); col = tuple(int(ORANGE[i] * (1 - f) + (70, 150, 230)[i] * f) for i in range(3))
        d.rectangle([m - 9, b - 2, m + 9, e + 2], fill=(244, 240, 228), outline=INK)
        d.rectangle([m - 2, b + 2, m + 2, e - 5], fill=(226, 230, 236), outline=STAHL3)
        top = b + 3 + (e - b - 12) * (0.15 + 0.6 * f)
        d.rectangle([m - 1, top, m + 1, e - 5], fill=col); d.ellipse([m - 4, e - 8, m + 4, e], fill=col, outline=INK)
        for v in range(int(b) + 4, int(e) - 8, 4): d.line([(m + 4, v), (m + 7, v)], fill=STAHL3)
        d.rectangle([m - 8, top - 1, m - 5, top + 1], fill=ROT)
    return deco


def feuerloescher():
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; e = py + ph - (16 if ph > T else 5)
        d.rectangle([m - 7, e - 30 if ph > T else e - 21, m + 7, e - 20 if ph > T else e - 16], fill=ROT, outline=INK)
        d.rectangle([m - 2, e - 28 if ph > T else e - 20, m + 2, e - 23 if ph > T else e - 17], fill=(250, 250, 250))
        d.rounded_rectangle([m - 4, e - 15, m + 4, e], 2, fill=ROT, outline=INK); d.rectangle([m - 2, e - 18, m + 2, e - 15], fill=STAHL4); d.line([(m + 2, e - 17), (m + 6, e - 12)], fill=INK)
    return deco


def lueftung():
    """Lueftungsgitter mit flatternden Baendern (die Station atmet)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c = px + 5, py + (8 if ph > T else 4), px + pw - 5
        d.rectangle([a, b, c, b + 12], fill=STAHL4, outline=INK)
        for v in range(int(b) + 2, int(b) + 12, 3): d.line([(a + 2, v), (c - 2, v)], fill=STAHL2)
        for i, q in enumerate(range(int(a) + 4, int(c) - 2, 6)): d.line([(q, b + 12), (q + (i % 3) - 1, b + 18 + (i % 2) * 3)], fill=(ORANGE, GELB, ROT)[i % 3])
        room.spot("klang", (a + c) / 2, py + ph + T / 2, "lueftung")
    return deco


def kulisse():
    """Wandverkleidung, hinter der nichts zu sein scheint: Blech mit Sicken und Rohrstueck (Rueckseite einer getarnten Tuer)"""
    def deco(room, d, im, px, py, pw, ph):
        d.rectangle([px + 2, py + 5, px + pw - 3, py + ph - 4], fill=STAHL2, outline=STAHL3)
        for v in range(int(py) + 10, int(py + ph) - 6, 6): d.line([(px + 5, v), (px + pw - 6, v)], fill=STAHL3)
    return deco


# ====================== Schleusen und Tueren ======================
def schott(art="tuer", farbe=STAHL3, lampe=AURORA[0], links=False):
    """Durchgang durch eine zwei Reihen hohe Wand als offene Schleuse (Legendenstueck auf den freien Feldern, walk=True):
    Schwelle aus Riffelblech, Pfosten, aufgeklapptes Tuerblatt mit Handrad; der Sturz mit Warnstreifen und Leuchte liegt auf der Deck-Ebene.
    art: tuer (Kabine, ein Feld breit), tor (breiter Durchgang), kulisse (getarnt: das Blatt sieht aus wie die Wand). links: Das Blatt steht
    links vom Durchgang (dort, wo rechts ein Messgeraet oder ein Bild an der Wand haengt)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            d.rectangle([a, b, c - 1, e - 1], fill=(96, 104, 116)); d.rectangle([a, b, c - 1, b + 2], fill=STAHL4); d.rectangle([a, e - 3, c - 1, e - 1], fill=STAHL4)
            for v in range(int(b) + 6, int(e) - 4, 5):
                for q in range(int(a) + 4 + (v % 2) * 3, int(c) - 3, 6): d.point((q, v), fill=STAHL)
            d.rectangle([a, b - 6, a + 3, e - 1], fill=farbe, outline=INK); d.rectangle([c - 4, b - 6, c - 1, e - 1], fill=farbe, outline=INK)
            if art == "tuer":           # Tuerblatt steht offen an der Wand neben dem Durchgang
                q = a - 6 if links else c             # sechs Pixel: der Ring des Bullauges beginnt im siebten
                d.rectangle([q, b + 6, q + 6, e - 2], fill=STAHL2, outline=INK); d.ellipse([q + 1, (b + e) / 2 - 4, q + 5, (b + e) / 2 + 2], outline=STAHL4)
                d.rectangle([q + 2, b + 10, q + 4, b + 14], fill=(250, 250, 244), outline=STAHL4)      # Nummernschild ohne Schrift
        room.add(-4000 + len(room.items), draw)

        def top(d, im):
            if art == "kulisse":        # von der Gastseite: die Wandkrone laeuft durch, nur zwei Schrauben und eine Fuge verraten die Tuer
                d.rectangle([a, b - 1, c - 1, b + T - 1], fill=inroom.CAP + (255,))
                d.rectangle([a, b, c - 1, b + 1], fill=inroom.CAPL + (255,))
                d.rectangle([a + 3, b + 5, c - 4, b + T - 4], outline=(84, 76, 68, 255))
                for q in (a + 6, c - 8): d.rectangle([q, b + 9, q + 1, b + 10], fill=STAHL2 + (255,))
                d.rectangle([a + 12, b + 15, a + 19, b + 20], fill=ORANGE2 + (255,), outline=(84, 76, 68, 255))
                return
            d.rectangle([a - 2, b - 12, c + 1, b - 2], fill=farbe + (255,), outline=INK + (255,))
            q = a
            while q < c - 3: d.polygon([(q, b - 3), (q + 4, b - 3), (q + 8, b - 11), (q + 4, b - 11)], fill=GELB + (255,)); q += 8
            d.rectangle([a - 2, b - 12, c + 1, b - 2], outline=INK + (255,))
            d.ellipse([(a + c) / 2 - 3, b - 17, (a + c) / 2 + 3, b - 11], fill=lampe + (255,), outline=INK + (255,))
        room.top(top)
    return item


def schott_quer(farbe=STAHL3):
    """Schleuse in einer Laengswand (Durchgang nach Osten oder Westen, ein Feld breit, beliebig hoch): Schwelle, Rahmen oben und unten"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            d.rectangle([a, b, c - 1, e - 1], fill=(96, 104, 116)); d.rectangle([a, b, a + 2, e - 1], fill=STAHL4); d.rectangle([c - 3, b, c - 1, e - 1], fill=STAHL4)
            for v in range(int(b) + 4, int(e) - 3, 5):
                for q in range(int(a) + 5 + (v % 2) * 3, int(c) - 4, 6): d.point((q, v), fill=STAHL)
            d.rectangle([a - 1, e - 4, c, e - 1], fill=farbe, outline=INK)
            q = a
            while q < c - 3: d.rectangle([q, e - 3, q + 3, e - 2], fill=GELB); q += 8
        room.add(-4000 + len(room.items), draw)

        def top(d, im):
            d.rectangle([a - 1, b - 14, c, b - 2], fill=farbe + (255,), outline=INK + (255,))
            q = a
            while q < c - 3: d.polygon([(q, b - 3), (q + 4, b - 3), (q + 8, b - 13), (q + 4, b - 13)], fill=GELB + (255,)); q += 8
            d.rectangle([a - 1, b - 14, c, b - 2], outline=INK + (255,))
        room.top(top)
    return item


def aussentuer(room, x, y, seite, notausgang=False):
    """Tuer in einer Aussenwand, von oben gesehen (Wandkrone): Stahlrahmen, zwei Blaetter, Schwelle mit Warnstreifen. seite: w | e | s.
    Uebermalt den Holzsteg des Baukastens. notausgang: gruene Leuchte und gruener Rahmen."""
    a, b = x * T, y * T
    rahmen = (40, 150, 90) if notausgang else STAHL3

    def draw(d, im):
        if seite == "s":
            d.rectangle([a - 8, b - 4, a + T + 7, b + T - 1], fill=inroom.CAP)
            d.rectangle([a - 5, b - 3, a + T + 4, b + T - 1], fill=rahmen, outline=INK)
            d.rectangle([a, b, a + T - 1, b + T - 1], fill=STAHL2, outline=INK); d.line([(a + T / 2, b), (a + T / 2, b + T - 1)], fill=INK)
            for q in (a + 5, a + T / 2 + 5): d.ellipse([q, b + 8, q + 6, b + 14], fill=(30, 60, 90), outline=STAHL4); d.arc([q, b + 8, q + 6, b + 14], 200, 300, fill=AURORA[1])
            q = a
            while q < a + T - 3: d.polygon([(q, b + T - 1), (q + 4, b + T - 1), (q + 8, b + T - 7), (q + 4, b + T - 7)], fill=GELB); q += 8
        else:
            d.rectangle([a, b - 9, a + T - 1, b + T + 6], fill=inroom.CAP)
            d.rectangle([a, b - 5, a + T - 1, b + T + 4], fill=rahmen, outline=INK)
            d.rectangle([a, b, a + T - 1, b + T - 1], fill=(96, 104, 116))
            for v in range(int(b) + 4, int(b) + T - 2, 5):
                for q in range(int(a) + 4 + (v % 2) * 3, int(a) + T - 3, 6): d.point((q, v), fill=STAHL)
            q = b
            aus = a + 2 if seite == "w" else a + T - 9
            d.rectangle([aus, b, aus + 6, b + T - 1], fill=STAHL2, outline=INK); d.line([(aus, b + T / 2), (aus + 6, b + T / 2)], fill=INK)
            while q < b + T - 3: d.rectangle([aus + 2, q + 1, aus + 4, q + 4], fill=GELB); q += 8
    room.add(-4500 + len(room.items), draw)

    def top(d, im):
        m, n = (a + T / 2, b - 9) if seite == "s" else (a + T / 2, b - 10)
        d.rectangle([m - 8, n - 4, m + 8, n + 4], fill=((40, 150, 90) if notausgang else STAHL4) + (255,), outline=INK + (255,))
        d.rectangle([m - 5, n - 1, m + 5, n + 1], fill=((250, 250, 250) if notausgang else ORANGE) + (255,))
    room.top(top)
    if notausgang: room.lamp(a + T / 2 + (T if seite == "w" else -T if seite == "e" else 0), b + T / 2 - (T if seite == "s" else 0), 44, 0.5)


def treppenstufen(room, x0, y0, x1, y1, auf=True):
    """Gelaender und Pfeile auf einem Treppenlauf (Boden „stairs“): gelbe Handlaeufe an den Seiten, Pfeil auf der untersten Stufe"""
    a, b, c, e = x0 * T, y0 * T, (x1 + 1) * T, (y1 + 1) * T

    def draw(d, im):
        if not auf: d.rectangle([a, b, c - 1, e - 1], fill=None, outline=None)
        d.rectangle([a, b, a + 2, e - 1], fill=GELB, outline=MESSING2); d.rectangle([c - 3, b, c - 1, e - 1], fill=GELB, outline=MESSING2)
        m = (a + c) / 2
        if auf: d.polygon([(m, e - 16), (m + 6, e - 7), (m - 6, e - 7)], fill=(40, 120, 84), outline=INK)
        else: d.polygon([(m, e - 7), (m + 6, e - 16), (m - 6, e - 16)], fill=(40, 120, 84), outline=INK)
    room.add(-4200 + len(room.items), draw)
    if not auf:      # der Lauf nach unten liegt im Schatten
        def schatten(d, im):
            teil = im.crop((a + 3, b, c - 3, e)).convert("RGBA")
            im.paste(Image.alpha_composite(teil, Image.new("RGBA", teil.size, (10, 16, 30, 70))), (a + 3, b))
        room.add(-4300 + len(room.items), schatten)


# ====================== Decke (Deck-Ebene, durchscheinend) ======================
def deckenrohre(room, y, x0, x1, farbe=ORANGE, versatz=2):
    """Rohr unter der Decke eines Gangs, laengs von Feld x0 bis x1, im Bild versatz Pixel unter der Oberkante der Zeile y: halb durchsichtig, mit Schellen"""
    a, c, v = x0 * T, (x1 + 1) * T, y * T + versatz

    def top(d, im):
        d.rectangle([a, v, c, v + 5], fill=farbe + (150,), outline=dark(farbe, 0.6) + (190,))
        d.line([(a, v + 1), (c, v + 1)], fill=lite(farbe, 50) + (170,))
        for q in range(int(a) + 16, int(c), 64): d.rectangle([q - 2, v - 2, q + 2, v + 7], fill=STAHL4 + (220,))
    room.top(top)


def schottrahmen(room, x, y0, y1):
    """Brandschott quer im Gang (Deck-Ebene): schmaler Stahlrahmen mit Warnstreifen ueber die Zeilen y0 bis y1 an der Feldgrenze links von x"""
    a, b, e = x * T, y0 * T, (y1 + 1) * T

    def draw(d, im):
        d.rectangle([a - 3, b, a + 2, e - 1], fill=STAHL4, outline=INK)
        for v in range(int(b) + 2, int(e) - 3, 8): d.rectangle([a - 2, v, a + 1, v + 3], fill=GELB)
    room.add(-4100 + len(room.items), draw)

    def top(d, im):
        d.rectangle([a - 4, b - 30, a + 3, b - 18], fill=STAHL3 + (255,), outline=INK + (255,)); d.ellipse([a - 3, b - 28, a + 2, b - 23], fill=AURORA[0] + (255,))
    room.top(top)


def glasdecke(room, x0, y0, x1, y1, seed=0):
    """Polarlicht-Glasdecke ueber einer Premiumkabine (Deck-Ebene): Sprossen aus Stahl, dazwischen schwach das Polarlicht"""
    a, b, c, e = x0 * T + 2, y0 * T - 22, (x1 + 1) * T - 2, (y1 + 1) * T - 26

    def top(d, im):
        w, h = int(c - a), int(e - b)
        licht = np.asarray(polarlicht(w, h, seed, eis=False)).astype(np.float32)
        staerke = np.clip((licht[..., :3].max(axis=2) - 70) / 185, 0, 1)
        alpha = (np.round(staerke * 3) / 3 * 70 + 8).astype(np.uint8)
        bild = Image.fromarray(np.dstack([licht[..., :3].astype(np.uint8), alpha]), "RGBA")
        teil = im.crop((int(a), int(b), int(a) + w, int(b) + h))
        im.paste(Image.alpha_composite(teil, bild), (int(a), int(b)))
        for q in range(int(a), int(c) + 1, max(16, int((c - a) / max(1, round((c - a) / 62))))): d.line([(q, b), (q, e)], fill=STAHL + (120,))
        d.line([(a, (b + e) / 2), (c, (b + e) / 2)], fill=STAHL + (120,))
        d.rectangle([a, b, c, e], outline=STAHL3 + (255,), width=2)
        d.line([(a + 6, b + 10), (a + 22, b + 4)], fill=(255, 255, 255, 150)); d.line([(a + 12, b + 14), (a + 30, b + 7)], fill=(255, 255, 255, 110))
    room.top(top)
