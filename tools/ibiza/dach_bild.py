"""Dachlandschaft (Karte dach): Dachhaut je Bauart und alles, was auf den Daechern steht. Gezeichnet wird in Weltpixeln (32 je Feld, 12,8 je Meter),
Schraegsicht wie die Hotelkarte: Deckel von oben, die Suedseite darunter, Licht von links oben. d = ImageDraw im Modus RGBA auf dem Grundbild,
dt = dasselbe auf der Ebene ueber den Figuren. Jede Funktion bekommt die linke obere Ecke ihres Feldes."""
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import noise as N, pal as P, sprites as SP

T = 32
INK = P.INK
SCH = (20, 30, 40, 92)
ZINK, ZINK0, ZINK2, ZINK3 = (176, 184, 188), (226, 232, 234), (140, 150, 156), (98, 108, 116)
ROST = (176, 120, 90)
GELB = (236, 196, 60)


def mix(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def dkl(c, f=0.76): return tuple(int(v * f) for v in c[:3])
def hel(c, a=24): return tuple(min(255, v + a) for v in c[:3])


def schatten(d, x0, y0, x1, y1, n=6):
    d.polygon([(x0, y1), (x1, y0), (x1 + n, y0 + n // 2), (x1 + n, y1 + n // 2), (x0 + n, y1 + n // 2)], fill=SCH)


def kasten(d, x0, y0, x1, y1, deck, seite=None, h=6, sch=6):
    """Kasten: Deckel (oben) und Suedseite (die untersten h Pixel)."""
    if sch: schatten(d, x0, y0, x1, y1, sch)
    d.rectangle([x0, y0, x1, y1], fill=seite or dkl(deck), outline=INK)
    d.rectangle([x0, y0, x1, y1 - h], fill=deck, outline=INK)
    d.line([x0 + 1, y0 + 1, x1 - 1, y0 + 1], fill=hel(deck))


def rad(d, cx, cy, r, c=(70, 78, 86)):
    d.ellipse([cx - r, cy - r * 0.8, cx + r, cy + r * 0.8], fill=c, outline=INK)
    d.line([cx - r + 2, cy, cx + r - 2, cy], fill=ZINK2); d.line([cx, cy - r * 0.8 + 2, cx, cy + r * 0.8 - 2], fill=ZINK2)
    d.point([cx, cy], fill=ZINK0)


# ---------------------------------------------------------------- Dachhaut
def dachhaut(mask, x0, y0, stil, var, th):
    """Farbbild der Dachflaeche (h, w, 3) fuer die Maske eines Gebaeudes."""
    h, w = mask.shape
    X, Y = np.meshgrid(np.arange(x0, x0 + w), np.arange(y0, y0 + h))
    U = np.round(X * math.cos(th) + Y * math.sin(th)).astype(np.int64); V = np.round(-X * math.sin(th) + Y * math.cos(th)).astype(np.int64)
    n = N.hash2(X, Y, 300 + var); n2 = N.hash2(X // 2, Y // 2, 320 + var); f = N.fbm(X, Y, 110, 310 + var); g = N.fbm(X, Y, 34, 330 + var)
    rgb = np.zeros((h, w, 3), np.uint8)
    S = lambda m, c: rgb.__setitem__(m, c)
    vm = int(np.median(V[mask])) if mask.any() else 0
    if stil == "kies":                                    # Kiesdach: Koerner, hellere Verwehungen, feuchte Flecken, Plattenweg in der Achse
        S(mask, P.RG1); S(mask & (n2 < 0.22), P.RG2); S(mask & (n2 > 0.80), P.RG0); S(mask & (n < 0.05), P.RG3); S(mask & (n > 0.965), P.WH2)
        S(mask & (f > 0.60) & (n2 > 0.45), P.RG0); S(mask & (f < 0.34) & (n2 < 0.5), P.RG2); S(mask & (g > 0.74) & (f < 0.4), mix(P.RG2, P.F2, 0.45))
        weg = mask & (np.abs(V - vm) < 13)
        S(weg, P.P2); S(weg & (n < 0.2), P.P1); S(weg & ((U % 26 == 0) | (np.abs(V - vm) == 12)), P.P4); S(weg & (U % 26 == 1), P.P0)
    elif stil == "bitumen":                               # Bitumenbahnen: Naehte, Flicken, Abrieb
        S(mask, P.RD1); S(mask & (n2 < 0.16), P.RD2); S(mask & (n > 0.93), P.RD0)
        S(mask & (V % 46 == 0), P.RD3); S(mask & (V % 46 == 1), P.RD0); S(mask & (U % 180 == 0) & (V % 92 < 46), P.RD3)
        fl = mask & (f > 0.66); S(fl, mix(P.RD1, P.RD0, 0.6)); S(fl & ~ndi.binary_erosion(fl, iterations=1), P.RD3)
        S(mask & (g > 0.78) & (f < 0.45), P.RD2)
        weg = mask & (np.abs(V - vm) < 11)
        S(weg, (118, 124, 130)); S(weg & ((U % 22 == 0) | (np.abs(V - vm) == 10)), P.RD3); S(weg & (n < 0.15), P.RD0)
    elif stil == "weiss":                                 # weisse Dachbahn: Raster, Laufspuren, Schmutzfahnen zum Ablauf
        S(mask, P.WH1); S(mask & ((U % 48 == 0) | (V % 48 == 0)), P.WH2); S(mask & (n > 0.95), P.WH0)
        S(mask & (f < 0.36), mix(P.WH1, P.P1, 0.55)); S(mask & (f < 0.27), mix(P.WH1, P.P2, 0.6)); S(mask & (g > 0.8), P.WH2); S(mask & (n < 0.012), P.WH3)
    elif stil == "blech":                                 # Stehfalzblech: Rippen, Glanz, Rostnasen
        S(mask, ZINK); S(mask & (n2 < 0.2), mix(ZINK, ZINK2, 0.5)); S(mask & (V % 11 == 0), ZINK3); S(mask & (V % 11 == 1), ZINK0)
        S(mask & (f > 0.63) & (V % 11 > 1), mix(ZINK, ZINK0, 0.5)); r = mask & (g > 0.8) & (n < 0.5); S(r, ROST); S(mask & (U % 150 == 0), ZINK2)
    elif stil == "ziegel":                                # Moench und Nonne, zwei Flaechen am First
        nord = V < vm
        S(mask & nord, P.RT0); S(mask & ~nord, P.RT1)
        S(mask & (V % 6 == 0), P.RT3); S(mask & nord & (V % 6 == 1), hel(P.RT0, 16)); S(mask & ~nord & (V % 6 == 5), P.RT2)
        S(mask & ((U + (V // 6) * 4) % 9 == 0) & (V % 6 != 0), P.RT2); S(mask & (n < 0.035), P.RT3); S(mask & (n > 0.975), hel(P.RT0, 30))
        S(mask & (g > 0.8) & (n2 < 0.5), mix(P.RT2, P.F2, 0.5))                                   # Moos
        S(mask & (np.abs(V - vm) < 3), P.RT3); S(mask & (V == vm - 1), hel(P.RT0, 22)); S(mask & (np.abs(V - vm) < 3) & (U % 12 == 0), INK)
    elif stil == "holz":
        S(mask, P.W1); S(mask & (V % 8 == 0), P.W3); S(mask & (V % 8 == 1), P.W0); S(mask & (n < 0.08), P.W2); S(mask & (U % 60 == (V // 8) * 17 % 60), P.W3)
    elif stil == "bunt":                                  # Kinderclub: bunte Bahnen
        far = [P.YELLOW, P.BLUE, P.RED, P.TEAL, P.ORANGE]
        idx = (U // 64) % len(far)
        for i, c in enumerate(far): S(mask & (idx == i), mix(c, P.WH1, 0.35))
        S(mask & (U % 64 == 0), P.WH0); S(mask & (V % 9 == 0), P.WH2); S(mask & (n < 0.05), P.WH2)
    return rgb, U, V


def rand(rgb, mask, stil, U, V):
    """Attika bzw. Traufe und Umriss."""
    e1 = ndi.binary_erosion(mask, iterations=1, border_value=0); e4 = ndi.binary_erosion(mask, iterations=4, border_value=0)
    e6 = ndi.binary_erosion(mask, iterations=6, border_value=0); e7 = ndi.binary_erosion(mask, iterations=7, border_value=0)
    if stil in ("ziegel", "holz"):
        rgb[mask & ~e4] = ZINK; rgb[e1 & ~ndi.binary_erosion(mask, iterations=2, border_value=0)] = ZINK0; rgb[ndi.binary_erosion(mask, iterations=3, border_value=0) & ~e4] = ZINK3
    else:
        rgb[mask & ~e6] = P.WH1 if stil != "weiss" else P.WH2
        rgb[e1 & ~ndi.binary_erosion(mask, iterations=3, border_value=0)] = P.WH0
        rgb[e4 & ~e6] = P.WH3
        innen = e6 & ~e7; rgb[innen] = P.RD3 if stil == "bitumen" else P.WH3
        e11 = ndi.binary_erosion(mask, iterations=11, border_value=0); bl = e11 & ~ndi.binary_erosion(mask, iterations=12, border_value=0)
        rgb[bl] = (58, 64, 70); rgb[bl & ((U + V) % 28 < 3)] = ZINK0                                           # Blitzableiter: Draht auf Haltern rund ums Dach
        sch = e6 & ~ndi.binary_erosion(np.roll(np.roll(e6, 5, 1), 3, 0) & e6, iterations=1)          # Schatten der Bruestung auf der Dachhaut (links oben)
        c = rgb[sch].astype(np.float32); rgb[sch] = (c * 0.74 + np.array((24, 38, 46), np.float32) * 0.26).astype(np.uint8)
    rgb[mask & ~e1] = INK


def solar(rgb, m, U, V):
    cell = (U % 23 > 1) & (V % 14 > 1)
    rgb[m] = ZINK3; rgb[m & cell] = P.SOL1
    rgb[m & cell & ((U % 23 < 9) & (V % 14 < 6))] = P.SOL0; rgb[m & cell & ((U % 23) == (V % 14) + 6)] = (110, 150, 200)
    rgb[m & cell & (V % 14 == 13)] = P.SOL2; rgb[m & cell & (U % 23 == 12)] = P.SOL2
    rgb[m & ~ndi.binary_erosion(m, iterations=2)] = ZINK2


def terrasse(rgb, m, U, V):
    rgb[m] = P.P1; rgb[m & ((U % 16 == 0) | (V % 16 == 0))] = P.P3; rgb[m & ((U % 32 < 16) ^ (V % 32 < 16))] = P.P0
    rgb[m & ((U % 16 == 0) | (V % 16 == 0))] = P.P3; rgb[m & ~ndi.binary_erosion(m, iterations=2)] = P.P4


def glas(rgb, m, U, V, unten=None):
    """Glasdach: Sprossen, Spiegelung; unten = Bild des Raums darunter (gleiche Form) scheint durch."""
    if unten is not None:
        c = unten[m].astype(np.float32); rgb[m] = (c * 0.62 + np.array(P.GL1, np.float32) * 0.38).astype(np.uint8)
    else: rgb[m] = P.GL1
    sp = m & ((U + V) % 37 < 5); c = rgb[sp].astype(np.float32); rgb[sp] = (c * 0.55 + np.array(P.GL0, np.float32) * 0.45).astype(np.uint8)
    rgb[m & ((U % 20 == 0) | (V % 20 == 0))] = P.WH0; rgb[m & ((U % 20 == 1) | (V % 20 == 1))] = P.WH3
    r = m & ~ndi.binary_erosion(m, iterations=3); rgb[r] = P.WH1; rgb[m & ~ndi.binary_erosion(m, iterations=1)] = INK


# ---------------------------------------------------------------- Dinge auf dem Dach (x, y = linke obere Ecke des Feldes)
def klima(d, dt, x, y, r, n=1):
    for i in range(n):
        a = x + i * T
        kasten(d, a + 4, y + 5, a + 27, y + 27, P.WH1, P.WH3, 7)
        rad(d, a + 15.5, y + 12.5, 7)
        for k in range(3): d.line([a + 7 + k * 6, y + 23, a + 11 + k * 6, y + 23], fill=P.RD3)
        if r.random() < 0.4: d.line([a + 20, y + 27, a + 20, y + 31], fill=ROST)             # Kondenswasserfahne
        d.rectangle([a + 22, y + 22, a + 25, y + 25], fill=(60, 140, 80) if r.random() < 0.3 else P.RED)


def klima2(d, dt, x, y, r):
    kasten(d, x + 3, y + 4, x + 60, y + 28, (206, 212, 214), ZINK3, 8)
    rad(d, x + 17, y + 12, 8); rad(d, x + 45, y + 12, 8)
    for k in range(8): d.line([x + 7 + k * 6, y + 23, x + 7 + k * 6, y + 26], fill=P.RD3)
    d.rectangle([x + 28, y + 6, x + 33, y + 17], fill=ZINK2, outline=INK)


def haube(d, dt, x, y, r):
    """Grosse Lueftungshaube: Lamellen ringsum, oben ein Deckel. Hier steigt man ein."""
    kasten(d, x + 5, y + 6, x + 58, y + 58, ZINK, ZINK3, 20, 9)
    for k in range(5): d.line([x + 7, y + 41 + k * 4, x + 56, y + 41 + k * 4], fill=INK)
    d.rectangle([x + 12, y + 12, x + 51, y + 32], fill=ZINK0, outline=ZINK2)
    d.line([x + 12, y + 12, x + 51, y + 32], fill=ZINK2); d.line([x + 51, y + 12, x + 12, y + 32], fill=ZINK2)
    d.rectangle([x + 26, y + 44, x + 37, y + 56], fill=(46, 54, 62), outline=INK)             # offene Klappe


def luefter(d, dt, x, y, r):
    cx, cy = x + 16, y + 17
    d.ellipse([cx - 4, cy - 1, cx + 10, cy + 8], fill=SCH)
    d.rectangle([cx - 4, cy - 2, cx + 4, cy + 6], fill=ZINK2, outline=INK); d.ellipse([cx - 7, cy - 8, cx + 7, cy + 2], fill=ZINK0, outline=INK)
    d.ellipse([cx - 3, cy - 6, cx + 3, cy - 2], fill=ZINK)


def oberlicht(d, dt, x, y, r, bild=None):
    """Oberlicht 2 x 2 Felder: Aufsatzkranz, Glas, darunter der Raum."""
    schatten(d, x + 4, y + 4, x + 59, y + 59, 5)
    d.rectangle([x + 3, y + 3, x + 60, y + 60], fill=P.WH3, outline=INK); d.rectangle([x + 3, y + 3, x + 60, y + 55], fill=P.WH0, outline=INK)
    if bild is not None: d.bild.paste(bild.resize((48, 44), Image.NEAREST), (x + 8, y + 8))
    else: d.rectangle([x + 8, y + 8, x + 55, y + 51], fill=(74, 96, 116))
    d.rectangle([x + 8, y + 8, x + 55, y + 51], outline=INK)
    for k in (1, 2): d.line([x + 8 + k * 16, y + 8, x + 8 + k * 16, y + 51], fill=P.WH1)
    d.line([x + 8, y + 30, x + 55, y + 30], fill=P.WH1)
    d.polygon([(x + 10, y + 26), (x + 24, y + 10), (x + 31, y + 10), (x + 10, y + 34)], fill=(210, 236, 246, 96))
    d.polygon([(x + 36, y + 50), (x + 53, y + 30), (x + 53, y + 38), (x + 43, y + 50)], fill=(210, 236, 246, 70))


def kuppel(d, dt, x, y, r):
    d.ellipse([x + 7, y + 9, x + 29, y + 29], fill=SCH)
    d.rectangle([x + 5, y + 7, x + 26, y + 26], fill=P.WH2, outline=INK); d.ellipse([x + 6, y + 6, x + 25, y + 23], fill=P.GL1, outline=INK)
    d.arc([x + 8, y + 8, x + 20, y + 18], 180, 280, fill=P.WH0); d.point([x + 11, y + 11], fill=P.WH0)


def antenne(d, dt, x, y, r):
    d.rectangle([x + 10, y + 20, x + 22, y + 28], fill=P.RD2, outline=INK)
    d.line([x + 16, y + 24, x + 30, y + 31], fill=SCH, width=2)
    d.line([x + 16, y + 24, x + 16, y - 6], fill=ZINK3, width=2); dt.line([x + 16, y + 8, x + 16, y - 40], fill=ZINK3, width=2); dt.line([x + 17, y + 8, x + 17, y - 40], fill=ZINK0)
    for k, b in ((-36, 9), (-30, 7), (-24, 9), (-16, 5)): dt.line([x + 16 - b, y + k, x + 16 + b, y + k], fill=ZINK2)
    dt.line([x + 16, y - 30, x + 4, y + 24], fill=(60, 70, 80, 150)); dt.line([x + 16, y - 30, x + 28, y + 24], fill=(60, 70, 80, 150))


def schuessel(d, dt, x, y, r):
    f = (-1, 1)[int(r.integers(2))]
    d.ellipse([x + 9, y + 18, x + 27, y + 28], fill=SCH)
    d.line([x + 16, y + 26, x + 16, y + 16], fill=ZINK3, width=2)
    d.ellipse([x + 5, y + 3, x + 26, y + 20], fill=P.WH1, outline=INK); d.ellipse([x + 9, y + 6, x + 22, y + 17], fill=P.WH2)
    d.line([x + 15, y + 12, x + 15 + f * 9, y + 2], fill=INK); d.rectangle([x + 14 + f * 9, y, x + 17 + f * 9, y + 3], fill=P.RD3)


def schuessel2(d, dt, x, y, r):
    d.ellipse([x + 14, y + 34, x + 58, y + 58], fill=SCH)
    d.rectangle([x + 26, y + 40, x + 37, y + 56], fill=ZINK2, outline=INK)
    d.ellipse([x + 6, y + 5, x + 56, y + 44], fill=P.WH1, outline=INK); d.ellipse([x + 12, y + 10, x + 50, y + 39], fill=P.WH2); d.ellipse([x + 22, y + 17, x + 42, y + 33], fill=P.WH1)
    d.line([x + 31, y + 25, x + 50, y + 3], fill=INK, width=2); d.line([x + 14, y + 36, x + 50, y + 3], fill=ZINK3); d.rectangle([x + 47, y, x + 53, y + 5], fill=P.RD3, outline=INK)


def tank(d, dt, x, y, r):
    c = (P.WH1, (150, 190, 214), (60, 70, 80))[int(r.integers(3))]
    d.ellipse([x + 12, y + 20, x + 62, y + 62], fill=SCH)
    d.rectangle([x + 6, y + 22, x + 55, y + 50], fill=dkl(c, 0.8)); d.ellipse([x + 6, y + 38, x + 55, y + 60], fill=dkl(c, 0.8), outline=INK)
    d.line([x + 6, y + 22, x + 6, y + 50], fill=INK); d.line([x + 55, y + 22, x + 55, y + 50], fill=INK)
    for k in (30, 38, 46): d.arc([x + 6, y + k - 11, x + 55, y + k + 11], 0, 180, fill=dkl(c, 0.62))
    d.ellipse([x + 6, y + 8, x + 55, y + 34], fill=c, outline=INK); d.ellipse([x + 24, y + 15, x + 37, y + 24], fill=dkl(c, 0.86), outline=INK)
    d.arc([x + 10, y + 11, x + 40, y + 28], 180, 260, fill=hel(c, 30))
    for k in range(4): d.line([x + 46, y + 36 + k * 6, x + 52, y + 36 + k * 6], fill=INK)
    d.line([x + 46, y + 32, x + 46, y + 60], fill=INK); d.line([x + 52, y + 30, x + 52, y + 58], fill=INK)


def dachhaus(d, dt, x, y, r):
    """Dachhaus mit Treppe, 2 x 2 Felder: Flachdach, Suedwand mit Stahltuer und Lampe."""
    schatten(d, x + 2, y + 2, x + 61, y + 61, 10)
    d.rectangle([x + 2, y + 2, x + 61, y + 61], fill=P.WH2, outline=INK)
    d.rectangle([x + 2, y + 2, x + 61, y + 34], fill=P.WH1, outline=INK); d.rectangle([x + 6, y + 6, x + 57, y + 30], fill=P.RG1, outline=P.WH3)
    for k in range(30): d.point([x + 8 + r.integers(48), y + 8 + r.integers(21)], fill=P.RG2 if k % 2 else P.RG0)
    d.rectangle([x + 23, y + 40, x + 40, y + 61], fill=(96, 110, 120), outline=INK); d.rectangle([x + 26, y + 43, x + 37, y + 50], fill=(70, 82, 92))
    d.rectangle([x + 36, y + 51, x + 38, y + 53], fill=GELB); d.rectangle([x + 28, y + 35, x + 35, y + 38], fill=GELB, outline=INK)
    d.rectangle([x + 45, y + 42, x + 55, y + 50], fill=P.WH0, outline=P.WH3); d.line([x + 46, y + 46, x + 54, y + 46], fill=P.RED)
    d.line([x + 6, y + 61, x + 6, y + 40], fill=P.WH3); d.rectangle([x + 9, y + 52, x + 16, y + 61], fill=ZINK2, outline=INK)


def liegestuhl(d, dt, x, y, r):
    a = (0, 0.25, -0.3, math.pi / 2)[int(r.integers(4))]
    d.ellipse([x + 4, y + 14, x + 30, y + 26], fill=SCH)
    SP.bed(d, x + 16, y + 16, a, 1, frame=P.W1, mat=((236, 226, 200), (226, 120, 96), (110, 160, 214))[int(r.integers(3))], towel=(None, P.YELLOW, P.TEAL, P.PINK)[int(r.integers(4))])


def waesche(d, dt, x, y, r, n=3):
    """Waescheleine ueber n Felder: zwei Pfosten, zwei Leinen, was eben so haengt."""
    x1 = x + n * T - 6
    for a in (x + 5, x1):
        d.ellipse([a - 3, y + 22, a + 5, y + 27], fill=SCH); d.rectangle([a - 2, y + 20, a + 2, y + 25], fill=P.RD2, outline=INK); dt.line([a, y + 22, a, y - 6], fill=ZINK3, width=2)
    far = [P.WH0, P.WH0, P.RED, P.BLUE, P.YELLOW, P.TEAL, (40, 40, 48), P.PINK, P.WH1]
    for k, yy in ((0, y - 4), (1, y + 4)):
        dt.line([x + 5, yy, x1, yy], fill=(70, 76, 84))
        a = x + 9 + k * 5
        while a < x1 - 8:
            b = int(r.integers(5, 13)); hh = int(r.integers(7, 15)); c = far[int(r.integers(len(far)))]
            dt.rectangle([a, yy, a + b, yy + hh], fill=c, outline=dkl(c, 0.6)); dt.point([a + 1, yy], fill=P.W2); dt.point([a + b - 1, yy], fill=P.W2)
            if hh > 11: dt.line([a + b // 2, yy + 3, a + b // 2, yy + hh - 1], fill=dkl(c, 0.82))
            a += b + int(r.integers(2, 6))
    d.rectangle([x + 12, y + 20, x + 26, y + 29], fill=(120, 170, 220), outline=INK); d.line([x + 13, y + 22, x + 25, y + 22], fill=P.WH0)         # Waeschekorb


def taubenschlag(d, dt, x, y, r):
    schatten(d, x + 6, y + 10, x + 56, y + 58, 8)
    d.rectangle([x + 6, y + 30, x + 56, y + 58], fill=P.W1, outline=INK)
    for k in range(4): d.line([x + 7, y + 36 + k * 6, x + 55, y + 36 + k * 6], fill=P.W2)
    for k in range(3): d.ellipse([x + 12 + k * 15, y + 40, x + 20 + k * 15, y + 50], fill=(36, 30, 26), outline=INK); d.line([x + 10 + k * 15, y + 52, x + 22 + k * 15, y + 52], fill=P.W0)
    d.polygon([(x + 3, y + 30), (x + 31, y + 8), (x + 59, y + 30)], fill=P.RT1, outline=INK); d.line([x + 10, y + 26, x + 31, y + 10], fill=P.RT0); d.line([x + 31, y + 8, x + 31, y + 30], fill=P.RT3)
    for a, b in ((14, 24), (40, 20), (50, 56), (22, 60), (4, 52)):
        d.ellipse([x + a, y + b, x + a + 6, y + b + 4], fill=(150, 156, 166), outline=INK); d.point([x + a + 5, y + b + 1], fill=(90, 150, 120))
    for k in range(14): d.point([x + int(r.integers(2, 62)), y + int(r.integers(44, 64))], fill=P.WH0)


KRAM = ["liege", "kiste", "stern", "puppe", "bier", "schirm", "ente", "stuhl", "buchstabe", "fass"]


def kram(d, dt, x, y, r, was=None):
    """Vergessene Dinge, jedes ein Feld."""
    was = was or KRAM[int(r.integers(len(KRAM)))]
    if was == "liege":
        SP.bed(d, x + 16, y + 17, 0.5, 2, frame=(150, 140, 130), mat=(206, 196, 176)); d.line([x + 8, y + 12, x + 24, y + 24], fill=INK)
    elif was == "kiste":
        kasten(d, x + 6, y + 9, x + 26, y + 27, P.W0, P.W2, 8, 4); d.line([x + 6, y + 14, x + 26, y + 14], fill=P.W2); d.rectangle([x + 12, y + 3, x + 22, y + 12], fill=P.W1, outline=INK)
    elif was == "stern":
        c = (x + 16, y + 15); pts = [(c[0] + math.cos(a * math.pi / 5 - 1.57) * (11 if a % 2 == 0 else 5), c[1] + math.sin(a * math.pi / 5 - 1.57) * (11 if a % 2 == 0 else 5)) for a in range(10)]
        d.polygon([(p[0] + 3, p[1] + 3) for p in pts], fill=SCH); d.polygon(pts, fill=GELB, outline=INK); d.line([x + 4, y + 28, x + 28, y + 26], fill=(40, 120, 60), width=2)
    elif was == "puppe":
        d.ellipse([x + 7, y + 18, x + 29, y + 28], fill=SCH); d.rectangle([x + 11, y + 10, x + 21, y + 26], fill=(238, 220, 200), outline=INK); d.ellipse([x + 12, y + 2, x + 20, y + 11], fill=(238, 220, 200), outline=INK)
        d.rectangle([x + 11, y + 14, x + 21, y + 20], fill=P.PINK); d.line([x + 21, y + 12, x + 27, y + 7], fill=INK, width=2)
    elif was == "bier":
        for a, b in ((4, 12), (15, 8)):
            kasten(d, x + a, y + b, x + a + 13, y + b + 15, (214, 170, 60), (150, 110, 40), 6, 3)
            for i in range(3):
                for j in range(2): d.point([x + a + 3 + i * 4, y + b + 3 + j * 4], fill=(90, 60, 30))
    elif was == "schirm":
        d.line([x + 5, y + 25, x + 27, y + 9], fill=SCH, width=5); d.line([x + 4, y + 22, x + 26, y + 6], fill=P.WH1, width=4); d.line([x + 4, y + 22, x + 26, y + 6], fill=P.WH3); d.line([x + 2, y + 24, x + 6, y + 20], fill=P.W2, width=2)
    elif was == "ente":
        d.ellipse([x + 7, y + 16, x + 29, y + 28], fill=SCH); d.ellipse([x + 5, y + 10, x + 25, y + 26], fill=GELB, outline=INK); d.ellipse([x + 17, y + 4, x + 27, y + 14], fill=GELB, outline=INK)
        d.rectangle([x + 26, y + 9, x + 30, y + 11], fill=P.ORANGE); d.point([x + 23, y + 8], fill=INK)
    elif was == "stuhl":
        d.rectangle([x + 9, y + 9, x + 23, y + 23], fill=P.WH1, outline=INK); d.rectangle([x + 9, y + 6, x + 23, y + 10], fill=P.WH0, outline=INK); d.line([x + 9, y + 23, x + 7, y + 28], fill=INK); d.line([x + 23, y + 23, x + 25, y + 28], fill=INK)
    elif was == "buchstabe":
        d.rectangle([x + 5, y + 8, x + 27, y + 26], fill=SCH); d.rectangle([x + 3, y + 6, x + 25, y + 24], fill=(70, 60, 54), outline=INK); d.rectangle([x + 8, y + 10, x + 20, y + 20], fill=P.RG1); d.line([x + 3, y + 6, x + 25, y + 6], fill=GELB)
    else:
        d.ellipse([x + 8, y + 12, x + 28, y + 30], fill=SCH); d.rectangle([x + 6, y + 10, x + 24, y + 26], fill=(60, 110, 170)); d.ellipse([x + 6, y + 20, x + 24, y + 30], fill=(60, 110, 170), outline=INK)
        d.ellipse([x + 6, y + 5, x + 24, y + 15], fill=(80, 130, 190), outline=INK); d.line([x + 6, y + 10, x + 6, y + 25], fill=INK); d.line([x + 24, y + 10, x + 24, y + 25], fill=INK)


def werkstatt(d, dt, x, y, r):
    """Manolos Reich, 3 x 2 Felder: Werkbank, Schirm, Kuehlbox, Radio, Stuhl."""
    kasten(d, x + 4, y + 6, x + 60, y + 28, P.W0, P.W2, 9, 6)
    for a, c in ((8, P.RED), (16, ZINK0), (24, GELB), (34, ZINK3), (44, P.BLUE)): d.rectangle([x + a, y + 9, x + a + 5, y + 12 + (a % 5)], fill=c, outline=INK)
    d.line([x + 30, y + 14, x + 52, y + 16], fill=ZINK0, width=2); d.ellipse([x + 50, y + 8, x + 57, y + 15], fill=(90, 96, 104), outline=INK)
    kasten(d, x + 66, y + 10, x + 90, y + 28, (70, 150, 200), (40, 100, 150), 9, 4); d.rectangle([x + 66, y + 10, x + 90, y + 13], fill=P.WH0, outline=INK)
    kasten(d, x + 68, y + 38, x + 84, y + 50, (60, 64, 70), (36, 40, 46), 5, 3); d.line([x + 82, y + 38, x + 92, y + 26], fill=ZINK0); d.ellipse([x + 71, y + 40, x + 76, y + 44], fill=ZINK2)
    SP.bed(d, x + 26, y + 46, 0.12, 3, frame=P.W1, mat=(226, 120, 96), towel=P.YELLOW)
    d.rectangle([x + 46, y + 40, x + 58, y + 52], fill=P.WH1, outline=INK); d.ellipse([x + 49, y + 43, x + 55, y + 49], fill=(110, 70, 40), outline=INK)      # Hocker mit Kaffee
    dt.ellipse([x + 4, y + 26, x + 50, y + 60], fill=(226, 120, 96, 235), outline=INK)
    for k in range(6):
        a = k * math.pi / 3; dt.line([x + 27, y + 43, x + 27 + math.cos(a) * 23, y + 43 + math.sin(a) * 17], fill=(180, 90, 70))
    dt.pieslice([x + 4, y + 26, x + 50, y + 60], 0, 60, fill=(244, 236, 214, 235)); dt.pieslice([x + 4, y + 26, x + 50, y + 60], 120, 180, fill=(244, 236, 214, 235)); dt.pieslice([x + 4, y + 26, x + 50, y + 60], 240, 300, fill=(244, 236, 214, 235))
    dt.ellipse([x + 4, y + 26, x + 50, y + 60], outline=INK); dt.ellipse([x + 25, y + 41, x + 29, y + 45], fill=P.WH0, outline=INK)


def funkmast(d, dt, x, y, r):
    """Funkantenne, 2 x 2 Felder: Betonsockel, rot-weisser Gittermast (ragt weit nach oben ins Bild), Richtfunkschuesseln, oben das rote Licht."""
    d.polygon([(x + 30, y + 50), (x + 110, y + 84), (x + 112, y + 92), (x + 34, y + 58)], fill=SCH)
    kasten(d, x + 8, y + 30, x + 56, y + 60, P.WH3, dkl(P.WH3), 8, 0)
    kasten(d, x + 42, y + 42, x + 60, y + 60, ZINK, ZINK3, 7, 3); d.rectangle([x + 46, y + 46, x + 50, y + 49], fill=(80, 200, 110)); d.rectangle([x + 52, y + 46, x + 55, y + 49], fill=P.RED)
    H = 150; unten, oben = 13, 3
    for z in (d, dt):                                                       # unten im Grundbild, alles darueber liegt ueber den Figuren
        for i in range(10):
            t0, t1 = i / 10, (i + 1) / 10
            if (z is d) != (i < 2): continue
            y0, y1 = y + 44 - H * t0, y + 44 - H * t1; b0, b1 = unten + (oben - unten) * t0, unten + (oben - unten) * t1; c = P.RED if i % 2 == 0 else P.WH0
            z.polygon([(x + 32 - b0, y0), (x + 32 + b0, y0), (x + 32 + b1, y1), (x + 32 - b1, y1)], outline=INK)
            z.line([x + 32 - b0, y0, x + 32 - b1, y1], fill=c, width=3); z.line([x + 32 + b0, y0, x + 32 + b1, y1], fill=dkl(c, 0.8), width=3)
            z.line([x + 32 - b0, y0, x + 32 + b1, y1], fill=c, width=2); z.line([x + 32 + b0, y0, x + 32 - b1, y1], fill=dkl(c, 0.8)); z.line([x + 32 - b1, y1, x + 32 + b1, y1], fill=c, width=2)
    for k, s_ in ((-70, -1), (-92, 1), (-110, -1)):                         # Richtfunk und Stabantennen
        dt.ellipse([x + 32 + s_ * 10 - 9, y + k - 9, x + 32 + s_ * 10 + 9, y + k + 9], fill=P.WH1, outline=INK); dt.ellipse([x + 32 + s_ * 10 - 4, y + k - 4, x + 32 + s_ * 10 + 4, y + k + 4], fill=P.WH3)
    for s_ in (-6, 6): dt.rectangle([x + 32 + s_ - 1, y - 132, x + 32 + s_ + 1, y - 104], fill=P.WH0, outline=INK)
    dt.line([x + 32, y - 106, x + 32, y - 128], fill=ZINK3, width=2); dt.ellipse([x + 27, y - 138, x + 37, y - 128], fill=P.RED, outline=INK); dt.point([x + 30, y - 135], fill=P.WH0)
    for a, b in ((-40, 70), (104, 62), (90, -20)): dt.line([x + 32, y - 96, x + a, y + b], fill=(40, 50, 60, 170))


def schacht(d, dt, x, y, r):
    """Schacht hinunter: Betonkragen, Gitterdeckel halb offen."""
    kasten(d, x + 3, y + 5, x + 28, y + 28, P.WH3, dkl(P.WH3), 5, 4)
    d.rectangle([x + 7, y + 8, x + 24, y + 20], fill=(18, 22, 28), outline=INK)
    for k in range(3): d.line([x + 9, y + 11 + k * 3, x + 15, y + 11 + k * 3], fill=GELB)                                                             # Sprossen im Dunkeln
    d.polygon([(x + 16, y + 8), (x + 30, y + 2), (x + 31, y + 14), (x + 24, y + 20), (x + 16, y + 20)], fill=ZINK2, outline=INK)
    for k in range(3): d.line([x + 18 + k * 4, y + 9 - k, x + 18 + k * 4, y + 19], fill=INK)


def seilturm(d, dt, x, y, r, ziel):
    """Start der Seilrutsche (2 x 2 Felder): Podest, Mast, Rolle; das Seil laeuft zum Ziel (Weltpixel) und liegt ueber allem."""
    kasten(d, x + 4, y + 22, x + 58, y + 58, P.W0, P.W2, 10, 8)
    for k in range(6): d.line([x + 6 + k * 9, y + 23, x + 6 + k * 9, y + 47], fill=P.W2)
    d.rectangle([x + 27, y + 18, x + 35, y + 34], fill=P.W2, outline=INK); dt.rectangle([x + 28, y - 26, x + 34, y + 20], fill=P.W1, outline=INK)
    dt.rectangle([x + 22, y - 30, x + 40, y - 24], fill=P.W2, outline=INK)
    for a in (8, 30, 52): d.line([x + a, y + 22, x + a, y + 10], fill=GELB, width=2)
    d.line([x + 8, y + 10, x + 52, y + 10], fill=GELB, width=2)
    x1, y1 = ziel; n = int(math.hypot(x1 - x - 31, y1 - y + 27) / 6)
    for i in range(n):                                                                                                                              # durchhaengendes Seil
        a, b = i / n, (i + 1) / n
        p = lambda t: (x + 31 + (x1 - x - 31) * t, y - 27 + (y1 - y + 27) * t + math.sin(t * math.pi) * 26)
        dt.line([p(a), p(b)], fill=(40, 46, 54), width=2)
    q = (x + 31 + (x1 - x - 31) * 0.06, y - 27 + (y1 - y + 27) * 0.06 + 5)
    dt.rectangle([q[0] - 4, q[1] - 2, q[0] + 4, q[1] + 3], fill=P.RED, outline=INK); dt.line([q[0], q[1] + 3, q[0], q[1] + 16], fill=INK); dt.line([q[0] - 6, q[1] + 16, q[0] + 6, q[1] + 16], fill=GELB, width=2)


def leuchtschrift(d, dt, x, y, r, text="REHTÜR AYALP"):
    """Die grosse Leuchtschrift von hinten: Geruest, Kabel, Trafokasten; die Buchstaben stehen spiegelverkehrt (man steht dahinter)."""
    w = len(text) * T
    d.rectangle([x + 2, y + 20, x + w - 2, y + 30], fill=(60, 66, 74), outline=INK)
    for k in range(0, w, 16): d.line([x + k + 2, y + 30, x + k + 10, y + 20], fill=ZINK3)
    for i, ch in enumerate(text):
        a = x + i * T
        d.line([a + 16, y + 26, a + 30, y + 31], fill=SCH, width=3)
        dt.line([a + 6, y + 24, a + 6, y - 44], fill=ZINK3, width=2); dt.line([a + 26, y + 24, a + 26, y - 44], fill=ZINK3, width=2)
        dt.line([a + 6, y + 22, a + 26, y - 10], fill=ZINK2); dt.line([a + 26, y - 10, a + 6, y - 42], fill=ZINK2)
        if ch == " ": continue
        gl = Image.new("RGBA", (28, 44), (0, 0, 0, 0)); g = ImageDraw.Draw(gl)
        g.rectangle([0, 0, 27, 43], fill=(52, 44, 40, 255), outline=INK)
        from PIL import ImageFont
        try: f = ImageFont.truetype("arialbd.ttf", 40)
        except Exception: f = ImageFont.load_default()
        m = Image.new("L", (28, 44), 0); ImageDraw.Draw(m).text((14, 22), ch, font=f, fill=255, anchor="mm"); m = m.transpose(Image.FLIP_LEFT_RIGHT)
        rost = Image.new("RGBA", (28, 44), (112, 86, 70, 255)); gl.paste(rost, (0, 0), m)
        kante = Image.new("RGBA", (28, 44), (*GELB, 255)); e = np.asarray(m) > 100; e = e & ~ndi.binary_erosion(e, iterations=2); gl.paste(kante, (0, 0), Image.fromarray((e * 255).astype(np.uint8)))
        for k in range(4): g.point([4 + k * 6, 40], fill=ZINK0)
        dt.bild.paste(gl, (a + 2, y - 46), gl)
        dt.line([a + 14, y - 2, a + 14 + int(r.integers(-6, 7)), y + 22], fill=(30, 30, 36))
    kasten(d, x + w + 4, y + 8, x + w + 26, y + 28, ZINK, ZINK3, 8, 4); d.polygon([(x + w + 13, y + 11), (x + w + 17, y + 11), (x + w + 14, y + 15), (x + w + 18, y + 15), (x + w + 12, y + 21)], fill=GELB)


def nest(d, dt, x, y, r):
    c = (x + 16, y + 18)
    d.ellipse([c[0] - 9, c[1] - 6, c[0] + 9, c[1] + 6], fill=(120, 96, 60), outline=(70, 54, 34))
    for k in range(12):
        a = r.random() * 6.28; d.line([c[0] + math.cos(a) * 5, c[1] + math.sin(a) * 3, c[0] + math.cos(a) * 11, c[1] + math.sin(a) * 7], fill=(150, 124, 80))
    d.ellipse([c[0] - 5, c[1] - 3, c[0] + 5, c[1] + 3], fill=(86, 68, 44))
    for a in (-3, 1): d.ellipse([c[0] + a, c[1] - 2, c[0] + a + 3, c[1] + 2], fill=(206, 214, 190), outline=(120, 130, 110))


def pfuetze(d, dt, x, y, r):
    for k in range(3):
        a, b = x + int(r.integers(2, 20)), y + int(r.integers(6, 22)); d.ellipse([a, b, a + int(r.integers(8, 16)), b + int(r.integers(4, 8))], fill=(70, 104, 124, 110))


def kleinkram(d, dt, x, y, r):
    """Was auf jedem Dach herumliegt und niemanden aufhaelt: Kippen, Federn, ein Schraubenschluessel, ein Ball, Kabelbinder."""
    for k in range(int(r.integers(2, 6))):
        a, b = x + int(r.integers(3, 28)), y + int(r.integers(3, 28)); w = r.random()
        if w < 0.3: d.line([a, b, a + 3, b + 1], fill=P.WH0); d.point([a + 3, b + 1], fill=P.ORANGE)
        elif w < 0.5: d.line([a, b, a + 4, b - 2], fill=P.WH0); d.point([a + 2, b - 1], fill=P.WH3)
        elif w < 0.65: d.ellipse([a, b, a + 5, b + 5], fill=(P.RED, P.YELLOW, P.BLUE)[int(r.integers(3))], outline=INK)
        elif w < 0.8: d.line([a, b, a + 6, b + 3], fill=ZINK3, width=2); d.point([a, b], fill=ZINK0)
        else: d.rectangle([a, b, a + 4, b + 3], fill=(40, 120, 60), outline=INK)


def gully(d, dt, x, y, r):
    a, b = x + int(r.integers(6, 20)), y + int(r.integers(6, 20))
    d.polygon([(a + 3, b + 8), (a - 2, b + 26), (a + 10, b + 26)], fill=(40, 52, 50, 60))                    # Wasserfahne zum Ablauf
    d.rectangle([a, b, a + 7, b + 7], fill=ZINK2, outline=INK); d.line([a + 2, b + 2, a + 5, b + 2], fill=INK); d.line([a + 2, b + 5, a + 5, b + 5], fill=INK)


def flicken(d, dt, x, y, r):
    a, b = x + int(r.integers(2, 10)), y + int(r.integers(2, 12)); w, h = int(r.integers(12, 20)), int(r.integers(8, 16))
    d.rectangle([a, b, a + w, b + h], fill=(60, 66, 74, 120), outline=(40, 46, 52, 200))
    for k in range(0, w, 5): d.point([a + k, b], fill=ZINK0)


# ---------------------------------------------------------------- Leitungen (kein Hindernis)
def rohr(d, pts, c=ZINK, dick=4):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d.line([x0 + 2, y0 + 3, x1 + 2, y1 + 3], fill=SCH, width=dick)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d.line([x0, y0, x1, y1], fill=INK, width=dick + 2); d.line([x0, y0, x1, y1], fill=c, width=dick)
        if y0 == y1: d.line([x0, y0 - 1, x1, y1 - 1], fill=hel(c, 40))
        else: d.line([x0 - 1, y0, x1 - 1, y1], fill=hel(c, 40))
        L = int(math.hypot(x1 - x0, y1 - y0))
        for k in range(10, L, 26):
            a, b = x0 + (x1 - x0) * k / L, y0 + (y1 - y0) * k / L
            d.rectangle([a - 3, b - 3, a + 3, b + 3], outline=INK); d.rectangle([a - 2, b + 3, a + 2, b + 5], fill=P.RD3)
    for x0, y0 in pts[1:-1]: d.ellipse([x0 - 4, y0 - 4, x0 + 4, y0 + 4], fill=dkl(c, 0.8), outline=INK)


def trasse(d, pts):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d.line([x0 + 2, y0 + 2, x1 + 2, y1 + 2], fill=SCH, width=9)
        d.line([x0, y0, x1, y1], fill=INK, width=9); d.line([x0, y0, x1, y1], fill=(88, 96, 104), width=7)
        for k, c in ((-2, (30, 30, 36)), (0, P.RED), (2, (40, 90, 170))):
            if y0 == y1: d.line([x0, y0 + k, x1, y1 + k], fill=c)
            else: d.line([x0 + k, y0, x1 + k, y1], fill=c)
        L = int(math.hypot(x1 - x0, y1 - y0))
        for k in range(8, L, 18):
            a, b = x0 + (x1 - x0) * k / L, y0 + (y1 - y0) * k / L
            if y0 == y1: d.line([a, b - 4, a, b + 4], fill=ZINK0)
            else: d.line([a - 4, b, a + 4, b], fill=ZINK0)


# ---------------------------------------------------------------- Stege, Leitern, Treppen (haengen ueber dem Abgrund)
def planke(d, dt, x0, y0, x1, y1, h, art="planke"):
    """Steg von Feldmitte zu Feldmitte (Weltpixel). h = Hoehe in Geschossen: so weit weg faellt der Schatten."""
    s = 10 + h * 12; senk = abs(x1 - x0) < abs(y1 - y0); b = 11 if art == "planke" else 13
    q = lambda dx, dy: [(x0 - (0 if not senk else b) + dx, y0 - (b if not senk else 0) + dy), (x1 + (0 if not senk else b) + dx, y1 + (b if not senk else 0) + dy)]
    box = lambda dx=0, dy=0: [min(x0, x1) - (b if senk else 14) + dx, min(y0, y1) - (14 if senk else b) + dy, max(x0, x1) + (b if senk else 14) + dx, max(y0, y1) + (14 if senk else b) + dy]
    d.rectangle(box(s, s // 2), fill=(10, 16, 24, 110))
    if art == "planke":
        d.rectangle(box(), fill=P.W1, outline=INK)
        B = box()
        for k in (-4, 3):
            if senk: d.line([(x0 + k, B[1] + 1), (x0 + k, B[3] - 1)], fill=P.W3)
            else: d.line([(B[0] + 1, y0 + k), (B[2] - 1, y0 + k)], fill=P.W3)
        L = int(B[3] - B[1] if senk else B[2] - B[0])
        for k in range(6, L, 22):
            if senk: d.line([(B[0] + 1, B[1] + k), (B[2] - 1, B[1] + k)], fill=P.W2); d.point([(B[0] + 3, B[1] + k + 2)], fill=ZINK0); d.point([(B[2] - 3, B[1] + k + 2)], fill=ZINK0)
            else: d.line([(B[0] + k, B[1] + 1), (B[0] + k, B[3] - 1)], fill=P.W2); d.point([(B[0] + k + 2, B[1] + 3)], fill=ZINK0); d.point([(B[0] + k + 2, B[3] - 3)], fill=ZINK0)
        d.line([(B[0] + 1, B[1] + 1), (B[2] - 1, B[1] + 1) if not senk else (B[0] + 1, B[3] - 1)], fill=P.W0)
    else:                                                 # Kabelsteg oder Rohrbruecke: Gitterrost, zwei Holme, darunter Rohre
        B = box()
        d.rectangle(B, fill=(96, 104, 112), outline=INK)
        L = int(B[3] - B[1] if senk else B[2] - B[0])
        for k in range(2, L, 4):
            if senk: d.line([(B[0] + 3, B[1] + k), (B[2] - 3, B[1] + k)], fill=(66, 74, 82))
            else: d.line([(B[0] + k, B[1] + 3), (B[0] + k, B[3] - 3)], fill=(66, 74, 82))
        for k in (0, 1):
            if senk: a = B[0] + 1 if k == 0 else B[2] - 2; d.line([(a, B[1]), (a, B[3])], fill=GELB if art == "steg" else ZINK0, width=2)
            else: a = B[1] + 1 if k == 0 else B[3] - 2; d.line([(B[0], a), (B[2], a)], fill=GELB if art == "steg" else ZINK0, width=2)
        if art == "rohr":
            if senk: d.line([(B[0] - 4, B[1]), (B[0] - 4, B[3])], fill=ZINK, width=4); d.line([(B[2] + 4, B[1]), (B[2] + 4, B[3])], fill=(60, 110, 170), width=3)
            else: d.line([(B[0], B[1] - 4), (B[2], B[1] - 4)], fill=ZINK, width=4); d.line([(B[0], B[3] + 4), (B[2], B[3] + 4)], fill=(60, 110, 170), width=3)
        for k in range(10, L, 30):                        # Gelaenderpfosten
            if senk: dt.line([(B[0] + 1, B[1] + k), (B[0] + 1, B[1] + k - 9)], fill=INK); dt.line([(B[2] - 1, B[1] + k), (B[2] - 1, B[1] + k - 9)], fill=INK)
            else: dt.line([(B[0] + k, B[1] + 1), (B[0] + k, B[1] - 9)], fill=INK); dt.line([(B[0] + k, B[3] - 1), (B[0] + k, B[3] - 10)], fill=INK)
        if not senk: dt.line([(B[0], B[1] - 9), (B[2], B[1] - 9)], fill=(70, 78, 86)); dt.line([(B[0], B[3] - 10), (B[2], B[3] - 10)], fill=(70, 78, 86))


def leiter(d, dt, x, y, seite, h):
    """Steigleiter an der Dachkante. x, y = Feldmitte des Randfelds (Weltpixel); seite = (dx, dy) nach draussen."""
    dx, dy = seite; n = 10 + h * 9
    if dy > 0:                                            # Suedkante: Man sieht sie die Wand hinunterlaufen
        a = x - 6; b = y + 12
        for k in (0, 12): d.line([a + k, b - 16, a + k, b + n], fill=INK, width=3); d.line([a + k, b - 16, a + k, b + n], fill=GELB)
        for k in range(-12, n, 5): d.line([a, b + k, a + 12, b + k], fill=(150, 130, 50))
        for k in range(14, n, 12): d.arc([a - 3, b + k - 4, a + 15, b + k + 6], 0, 180, fill=ZINK3)
        d.arc([a - 1, b - 24, a + 5, b - 10], 180, 360, fill=GELB); d.arc([a + 7, b - 24, a + 13, b - 10], 180, 360, fill=GELB)
    elif dy < 0:
        a = x - 6; b = y - 14
        for k in (0, 12): d.line([a + k, b - 4, a + k, b + 14], fill=INK, width=3); d.line([a + k, b - 4, a + k, b + 14], fill=GELB)
        for k in range(0, 14, 5): d.line([a, b + k, a + 12, b + k], fill=(150, 130, 50))
        d.arc([a - 1, b - 10, a + 5, b + 2], 180, 360, fill=GELB); d.arc([a + 7, b - 10, a + 13, b + 2], 180, 360, fill=GELB)
    else:
        a = x + dx * 14; b = y - 6
        for k in (0, 12): d.line([a - 12 * dx, b + k, a + 6 * dx, b + k], fill=INK, width=3); d.line([a - 12 * dx, b + k, a + 6 * dx, b + k], fill=GELB)
        for k in range(-10, 7, 5): d.line([a + k * dx, b, a + k * dx, b + 12], fill=(150, 130, 50))
        d.line([a + 6 * dx, b, a + 6 * dx, b + 12 + n // 2], fill=GELB); d.line([a + 6 * dx, b + 12, a + 6 * dx, b + 12 + n // 2], fill=INK)


def feuertreppe(d, dt, x, y, seite, h):
    """Feuertreppe aussen am Haus: Podeste und Laeufe im Zickzack, 2 Felder breit, haengt an der Kante (x, y = Feldmitte des Randfelds)."""
    dx, dy = seite; s = 10 + h * 12
    bx = x + dx * 16 + (0 if dx > 0 else -44 if dx < 0 else -22); by = y + dy * 16 + (0 if dy > 0 else -40 if dy < 0 else -20)
    w, hh = 44, 40 + (h * 10 if dy > 0 else 0)
    d.rectangle([bx + s, by + s // 2, bx + w + s, by + hh + s // 2], fill=(10, 16, 24, 110))
    d.rectangle([bx, by, bx + w, by + hh], fill=(84, 92, 100), outline=INK)
    for k in range(3, w, 4): d.line([bx + k, by + 1, bx + k, by + hh - 1], fill=(62, 70, 78))
    n = max(2, hh // 18)
    for i in range(n):
        yy = by + 3 + i * (hh - 6) / n; y2 = by + 3 + (i + 1) * (hh - 6) / n
        a, b = (bx + 5, bx + w - 5) if i % 2 == 0 else (bx + w - 5, bx + 5)
        d.line([a, yy, b, y2], fill=INK, width=7); d.line([a, yy, b, y2], fill=ZINK, width=5)
        for k in range(1, 8): t = k / 8; d.line([a + (b - a) * t, yy + (y2 - yy) * t - 3, a + (b - a) * t, yy + (y2 - yy) * t + 3], fill=ZINK3)
    d.rectangle([bx, by, bx + w, by + hh], outline=INK); d.line([bx + 1, by + 1, bx + w - 1, by + 1], fill=GELB); d.line([bx + 1, by + hh - 1, bx + w - 1, by + hh - 1], fill=GELB)
    d.rectangle([bx + w // 2 - 6, by + (hh if dy < 0 else 0) - 3, bx + w // 2 + 6, by + (hh if dy < 0 else 0) + 3], fill=(60, 160, 90), outline=INK)       # gruenes Schild
