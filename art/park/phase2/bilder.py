"""Alle Bilder des Pakets „phase2“. Aufruf: python art/park/phase2/bilder.py. Große Stücke in eigener Auflösung, verdoppelt (ein Feld = 32 Punkte); Figuren aus kunst.py."""
import math, random, sys
from pathlib import Path
from PIL import Image, ImageDraw

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parents[1] / "ibiza-welt" / "entdecken"))
import kunst
from kunst import ding, figur, l, r, e, p, px, ROT, ORANGE, GOLD, GRUEN, BLAU, HG, WS, SW, HOLZ, HOLZ_D, CREME

kunst.OUT = HIER
TINTE, STAHL, STAHL_H, GELB, GELB_D = (24, 30, 34, 255), (92, 102, 112, 255), (142, 154, 164, 255), (240, 184, 48, 255), (186, 132, 28, 255)
STEIN = [(66, 70, 76), (86, 90, 96), (108, 110, 114), (134, 134, 134), (164, 162, 156)]


def gross(name, w, h, fn):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); fn(im, ImageDraw.Draw(im)); im.resize((w * 2, h * 2), 0).save(HIER / f"{name}.png")


def fels(im, x0, y0, x1, y1, seed, spitz=0.35, loch=None):
    """Ein Felsblock: Umriss aus Zacken, Licht von links oben, Schichten waagrecht, Tinte am Rand"""
    z, mx, w, h = random.Random(seed), (x0 + x1) / 2, x1 - x0, y1 - y0
    oben = []; a = 0.0
    for x in range(w + 1):
        t = abs(x / w * 2 - 1); a = a * 0.75 + z.uniform(-1, 1) * h * 0.05
        oben.append(y0 + h * (spitz * t ** 1.4 + (0.65 * max(0, t - 0.82) / 0.18)) + a + h * 0.06)
    an = lambda x, y: x0 <= x <= x1 and oben[x - x0] <= y <= y1 - abs((x - mx) / w) * 3
    kluft = [(z.uniform(x0, x1), z.uniform(-0.5, 0.5)) for _ in range(max(3, w // 14))]
    for x in range(x0, x1 + 1):
        for y in range(max(0, int(y0) - 6), y1 + 1):
            if not an(x, y): continue
            if loch and ((x - loch[0]) / loch[2]) ** 2 + ((y - loch[1]) / loch[3]) ** 2 < 1:
                d2 = ((x - loch[0]) / loch[2]) ** 2 + ((y - loch[1]) / loch[3]) ** 2; im.putpixel((x, y), (14, 16, 20, 255) if d2 < 0.8 else (40, 42, 48, 255)); continue
            v = 2.4 - (x - mx) / w * 2.0 - (y - y0) / h * 1.2 + (0.7 if y - oben[x - x0] < 3 else 0) + 0.5 * math.sin((y + x * 0.25) / 3.1 + seed) + z.uniform(-0.45, 0.45)
            for k, s in kluft:
                if abs(x - k - s * (y - y0)) < 0.9: v -= 1.6
            rand = not (an(x - 1, y) and an(x + 1, y) and an(x, y - 1) and (y + 1 > y1 or an(x, y + 1)))
            im.putpixel((x, y), TINTE if rand else (*STEIN[max(0, min(4, round(v)))], 255))


def moos(im, seed, n=40):
    z = random.Random(seed); W, H = im.size
    for _ in range(n):
        x, y = z.randrange(2, W - 6), z.randrange(2, H - 3)
        if im.getpixel((x, y))[:3] in STEIN[2:]:
            for q in range(z.randint(2, 5)):
                if im.getpixel((x + q, y))[3] and im.getpixel((x + q, y)) != TINTE: im.putpixel((x + q, y), z.choice([(78, 116, 62, 255), (98, 138, 72, 255)]))


def wand(im, d):  # Probefels mit Rinne für das Wasser und Spalt dahinter; Wasser malt die Bildschicht
    fels(im, 2, 8, 124, 86, 5, 0.3); fels(im, 0, 44, 34, 89, 8, 0.4); fels(im, 96, 40, 127, 89, 11, 0.4); moos(im, 3, 60)
    for y in range(18, 86):
        for x in range(50, 80):
            if im.getpixel((x, y))[3]: im.putpixel((x, y), (30, 34, 40, 255) if 53 < x < 77 else (52, 56, 62, 255))


def hoehle(im, d):  # aufgeschnittenes Zimmer: Fels ringsum, Bett, Lampe
    fels(im, 1, 4, 94, 66, 21, 0.25); d.ellipse((14, 18, 81, 74), fill=(38, 34, 36, 255)); d.ellipse((18, 22, 77, 74), fill=(96, 74, 58, 255)); d.rectangle((14, 62, 81, 69), fill=(0, 0, 0, 0)); d.rectangle((18, 56, 77, 62), fill=(120, 92, 68, 255))
    d.rectangle((30, 40, 62, 57), fill=TINTE); d.rectangle((31, 41, 61, 55), fill=(236, 232, 222, 255)); d.rectangle((40, 41, 61, 55), fill=(86, 120, 150, 255)); d.rectangle((40, 41, 43, 55), fill=(120, 156, 186, 255)); d.rectangle((32, 43, 38, 53), fill=(255, 255, 250, 255))
    d.rectangle((67, 34, 69, 56), fill=TINTE); d.ellipse((62, 28, 74, 37), fill=(255, 214, 120, 255)); moos(im, 9, 24)


def schlot(im, d):
    fels(im, 1, 6, 78, 62, 31, 0.3, loch=(39, 38, 20, 13)); moos(im, 4, 20)
    for q in (0, 1): d.rectangle((14 + q * 48, 30, 17 + q * 48, 60), fill=TINTE); d.rectangle((15 + q * 48, 31, 16 + q * 48, 59), fill=STAHL_H)


def spalt(im, d):  # Felsspalt für die Familienbahn: zwei Blöcke, dazwischen die Schiene (die malt die Schicht)
    fels(im, 1, 4, 116, 40, 41, 0.2); moos(im, 6, 40)


def container(im, d):
    d.rectangle((0, 8, 95, 54), fill=TINTE); d.rectangle((1, 9, 94, 53), fill=(62, 104, 142, 255)); d.rectangle((1, 1, 94, 10), fill=TINTE); d.rectangle((2, 2, 93, 9), fill=(118, 160, 196, 255))
    for x in range(4, 93, 5): d.line((x, 12, x, 52), fill=(50, 88, 122, 255))
    d.rectangle((10, 20, 30, 53), fill=TINTE); d.rectangle((12, 22, 28, 53), fill=(206, 212, 218, 255)); d.rectangle((25, 38, 26, 40), fill=TINTE)
    d.rectangle((44, 20, 82, 38), fill=TINTE); d.rectangle((46, 22, 80, 36), fill=(255, 226, 150, 255)); d.line((63, 22, 63, 36), fill=TINTE); d.rectangle((50, 30, 58, 36), fill=(60, 74, 60, 255)); d.rectangle((44, 42, 82, 49), fill=(240, 184, 48, 255))
    for x in range(46, 80, 6): d.rectangle((x, 44, x + 3, 47), fill=TINTE)


def bagger(im, d):
    d.rounded_rectangle((4, 34, 52, 47), 6, fill=TINTE); d.rounded_rectangle((6, 36, 50, 45), 4, fill=(70, 72, 76, 255))
    for x in range(10, 50, 8): d.ellipse((x - 2, 38, x + 3, 43), fill=(130, 134, 138, 255))
    d.rectangle((2, 16, 40, 34), fill=TINTE); d.rectangle((3, 17, 39, 33), fill=GELB); d.rectangle((3, 28, 39, 33), fill=GELB_D); d.rectangle((26, 4, 48, 32), fill=TINTE); d.rectangle((28, 6, 46, 20), fill=(150, 200, 214, 255)); d.rectangle((28, 21, 46, 31), fill=GELB); d.rectangle((6, 11, 9, 17), fill=TINTE); d.line((30, 8, 36, 18), fill=(220, 240, 244, 255))


def arm(im, d):  # Drehpunkt links unten (4, 38)
    d.line((5, 38, 30, 10), fill=TINTE, width=8); d.line((5, 38, 30, 10), fill=GELB, width=5); d.line((30, 10, 48, 32), fill=TINTE, width=7); d.line((30, 10, 48, 32), fill=GELB_D, width=4); d.ellipse((26, 6, 34, 14), fill=TINTE)
    d.polygon([(42, 30), (56, 30), (55, 42), (40, 40)], fill=TINTE); d.polygon([(44, 32), (54, 32), (53, 40), (42, 38)], fill=STAHL_H)


def turm(im, d):  # Aussichtsgerüst mit Treppe
    for x in (6, 22, 40): d.rectangle((x - 1, 14, x + 2, 109), fill=TINTE); d.rectangle((x, 14, x + 1, 109), fill=STAHL_H)
    for i, y in enumerate(range(30, 110, 20)):
        d.rectangle((3, y, 45, y + 3), fill=TINTE); d.rectangle((4, y + 1, 44, y + 2), fill=(170, 122, 74, 255)); a, b = (8, 40) if i % 2 else (40, 8); d.line((a, y, b, y - 17), fill=TINTE, width=4); d.line((a, y, b, y - 17), fill=GELB, width=2)
    d.rectangle((0, 10, 47, 14), fill=TINTE); d.rectangle((1, 11, 46, 13), fill=(170, 122, 74, 255))
    for x in range(1, 47, 9): d.rectangle((x, 0, x + 1, 10), fill=TINTE)
    d.rectangle((0, 0, 47, 2), fill=ROT + (255,)); d.rectangle((0, 5, 47, 6), fill=WS + (255,))


def kran(im, d):
    for y in range(20, 126, 8): d.line((20, y, 28, y + 8), fill=GELB, width=1); d.line((28, y, 20, y + 8), fill=GELB_D, width=1)
    for x in (19, 28): d.rectangle((x, 12, x + 1, 127), fill=TINTE); d.rectangle((x, 14, x, 126), fill=GELB)
    d.rectangle((0, 10, 95, 11), fill=TINTE); d.rectangle((0, 16, 95, 17), fill=TINTE); d.rectangle((0, 12, 95, 15), fill=GELB_D)
    for x in range(2, 94, 6): d.line((x, 15, x + 3, 12), fill=GELB); d.line((x + 3, 12, x + 6, 15), fill=GELB)
    d.polygon([(24, 0), (20, 11), (29, 11)], fill=TINTE); d.line((24, 1, 90, 11), fill=TINTE); d.line((24, 1, 2, 11), fill=TINTE); d.rectangle((0, 17, 9, 25), fill=(120, 124, 128, 255)); d.rectangle((29, 17, 38, 27), fill=TINTE); d.rectangle((31, 19, 36, 24), fill=(150, 200, 214, 255)); d.rectangle((14, 122, 34, 127), fill=(130, 130, 126, 255))


def insel(im, d):  # Tisch auf Steininsel
    d.ellipse((2, 14, 61, 43), fill=TINTE); d.ellipse((4, 14, 59, 41), fill=(108, 110, 114, 255)); d.ellipse((8, 15, 52, 36), fill=(134, 134, 134, 255)); d.ellipse((20, 8, 46, 24), fill=TINTE); d.ellipse((22, 9, 44, 21), fill=(170, 122, 74, 255)); d.ellipse((25, 10, 38, 16), fill=(196, 150, 98, 255)); d.rectangle((32, 5, 34, 13), fill=WS + (255,)); d.rectangle((32, 2, 34, 4), fill=ORANGE + (255,))
    for x, y in ((12, 20), (50, 20), (32, 30)): d.rectangle((x - 4, y, x + 4, y + 5), fill=TINTE); d.rectangle((x - 3, y, x + 3, y + 3), fill=(120, 82, 48, 255))


def modell(im, d):  # Modelltisch
    d.rectangle((2, 22, 45, 28), fill=TINTE); d.rectangle((5, 28, 8, 39), fill=TINTE); d.rectangle((39, 28, 42, 39), fill=TINTE); d.rectangle((3, 14, 44, 26), fill=TINTE); d.rectangle((4, 15, 43, 25), fill=(122, 158, 86, 255)); d.rectangle((4, 24, 43, 26), fill=(170, 122, 74, 255))
    d.polygon([(8, 22), (18, 2), (28, 22)], fill=TINTE); d.polygon([(10, 22), (18, 4), (26, 22)], fill=(134, 134, 134, 255)); d.polygon([(18, 4), (26, 22), (19, 22)], fill=(92, 94, 98, 255)); d.line((18, 10, 17, 22), fill=(120, 200, 230, 255), width=2); d.line([(26, 20), (31, 9), (36, 20), (41, 14)], fill=ROT + (255,)); d.rectangle((30, 20, 34, 23), fill=(236, 232, 222, 255))


def lore(im, d):
    d.rectangle((1, 6, 30, 18), fill=TINTE); d.rectangle((2, 7, 29, 17), fill=(150, 84, 52, 255)); d.rectangle((2, 7, 29, 9), fill=(190, 116, 76, 255)); d.ellipse((3, 15, 11, 23), fill=TINTE); d.ellipse((20, 15, 28, 23), fill=TINTE); d.ellipse((5, 17, 9, 21), fill=STAHL_H); d.ellipse((22, 17, 26, 21), fill=STAHL_H)


def kies(im, d):
    z = random.Random(2)
    for y in range(4, 30):
        b = int((y - 2) * 1.05)
        for x in range(32 - b, 32 + b):
            if 0 <= x < 64: im.putpixel((x, y), TINTE if x in (32 - b, 32 + b - 1) or y == 29 else z.choice([(150, 142, 128, 255), (126, 118, 106, 255), (172, 164, 148, 255), (108, 100, 90, 255)]) if x < 36 else z.choice([(126, 118, 106, 255), (108, 100, 90, 255), (94, 88, 80, 255)]))


def rohre(im, d):
    for i, (x, y) in enumerate(((2, 18), (18, 18), (34, 18), (10, 6), (26, 6))):
        d.ellipse((x, y, x + 15, y + 13), fill=TINTE); d.ellipse((x + 1, y + 1, x + 14, y + 12), fill=(176, 124, 84, 255)); d.ellipse((x + 4, y + 4, x + 11, y + 10), fill=(34, 26, 22, 255))


def palette(im, d):
    d.rectangle((1, 20, 42, 27), fill=TINTE); d.rectangle((2, 21, 41, 23), fill=(170, 122, 74, 255))
    for x in (4, 20, 36): d.rectangle((x, 24, x + 4, 26), fill=(120, 82, 48, 255))
    for i in range(3):
        for j in range(4 - i % 2): d.rectangle((4 + j * 9 + (i % 2) * 5, 14 - i * 6 + 1, 12 + j * 9 + (i % 2) * 5, 20 - i * 6), fill=TINTE); d.rectangle((5 + j * 9 + (i % 2) * 5, 15 - i * 6 + 1, 11 + j * 9 + (i % 2) * 5, 19 - i * 6), fill=(196, 190, 178, 255))


def kegel(im, d):
    d.rectangle((1, 18, 14, 21), fill=TINTE); d.polygon([(7, 1), (8, 1), (13, 18), (2, 18)], fill=TINTE); d.polygon([(7, 3), (8, 3), (11, 17), (4, 17)], fill=(236, 110, 50, 255)); d.rectangle((5, 9, 10, 11), fill=(244, 239, 228, 255))


for i, b in enumerate((256, 211, 166)):  # Etagen des Probebergs aus Spritzbeton
    gross(f"etage-{i}", b, 40, lambda im, d, b=b, i=i: (fels(im, 1, 5, b - 2, 39, 61 + i, 0.12), moos(im, i, 40)))
gross("kies", 64, 32, kies); gross("rohre", 52, 34, rohre); gross("palette", 44, 29, palette); gross("kegel", 16, 23, kegel)
for n, w, h, fn in (("wand", 128, 90, wand), ("hoehle", 96, 70, hoehle), ("schlot", 80, 64, schlot), ("spalt", 118, 42, spalt), ("container", 96, 56, container), ("bagger", 56, 48, bagger), ("arm", 60, 48, arm), ("turm", 48, 110, turm), ("kran", 96, 128, kran), ("insel", 64, 46, insel), ("modell", 48, 40, modell), ("lore", 32, 24, lore)): gross(n, w, h, fn)
for i, (w, h, s) in enumerate(((52, 40, 51), (36, 28, 52), (24, 18, 53))): gross(f"fels-{i}", w, h, lambda im, d, w=w, h=h, s=s: (fels(im, 1, 4, w - 2, h - 1, s, 0.35), moos(im, s, 14)))
helm = lambda c: lambda d: (r(d, 9, 4, 22, 8, c), r(d, 7, 8, 24, 9, c), r(d, 14, 3, 17, 7, kunst.dunkler(c, 1.1)))
figur("bau-a", ORANGE, (70, 48, 36), hose=(60, 66, 76), bart=(70, 48, 36), extra=helm(GOLD)); figur("bau-b", ORANGE, (30, 28, 28), hose=(60, 66, 76), haut=(172, 118, 80), extra=helm(GOLD)); figur("bau-c", ORANGE, (206, 170, 96), hose=(60, 66, 76), extra=helm(WS))
ding("d-helm", lambda d: (e(d, 5, 7, 26, 30, GOLD), r(d, 0, 20, 31, 31, (0, 0, 0, 0)), r(d, 2, 19, 29, 22, GOLD), r(d, 14, 7, 17, 19, kunst.dunkler(GOLD, 1.1)), r(d, 11, 14, 20, 17, WS)))
ding("d-einladung", lambda d: (r(d, 3, 8, 28, 25, CREME), l(d, [(3, 8), (16, 18), (28, 8)], HOLZ), e(d, 13, 15, 18, 20, BLAU), px(d, WS, (15, 17))))
ding("tafel", lambda d: (r(d, 7, 20, 9, 31, HOLZ_D), r(d, 22, 20, 24, 31, HOLZ_D), r(d, 3, 4, 28, 21, HOLZ), r(d, 5, 6, 26, 19, (208, 226, 236)), p(d, [(7, 18), (13, 8), (18, 18)], (110, 112, 116)), p(d, [(15, 18), (20, 11), (25, 18)], (140, 140, 140)), l(d, [(13, 11), (13, 18)], BLAU)))
