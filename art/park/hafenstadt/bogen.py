# Hafenstadt: alle bewegten Bilder als ein Bogen (bogen.png) und ihr Verzeichnis (js/park/hafenstadt/bogen.gen.js: name → [x, y, b, h]), dazu die Figuren sturmwind.png, kater.png, robbe.png (64 x 64).
# 32 Punkte je Feld wie die Karte, dunkle Kontur, ohne Weichzeichnung. Aufruf aus dem Wurzelordner: python art/park/hafenstadt/bogen.py
import math, json, random
from PIL import Image, ImageDraw
INK = (40, 40, 47, 255); O = {}
HOLZ = [(94, 60, 36), (134, 88, 50), (170, 116, 68), (201, 149, 92)]
def neu(name, w, h):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); O[name] = im; return im, ImageDraw.Draw(im)
def rand(im, farbe=INK):  # Kontur um alles Gemalte
    a = im.getchannel('A').load(); w, h = im.size; q = im.copy(); p = q.load()
    for y in range(h):
        for x in range(w):
            if a[x, y] == 0 and any(0 <= x + i < w and 0 <= y + j < h and a[x + i, y + j] > 120 for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): p[x, y] = farbe
    im.paste(q)
def rumpf(w, h, bug=0.34, heck=0.1, n=40):  # Bootsform von oben, Bug rechts
    o = []
    for i in range(n + 1):
        x = i / n; b = 1.0
        if x > 1 - bug: b = math.sqrt(max(0, 1 - ((x - 1 + bug) / bug) ** 2.2))
        if x < heck: b = 0.72 + 0.28 * math.sin(x / heck * math.pi / 2)
        o.append((x, b))
    return lambda dx, dy: [(dx + x * (w - 2 * dx), h / 2 - b * (h / 2 - dy)) for x, b in o] + [(dx + x * (w - 2 * dx), h / 2 + b * (h / 2 - dy)) for x, b in reversed(o)]
def boot(name, w, h, aussen, innen, **k):
    im, d = neu(name, w, h); f = rumpf(w - 1, h - 1, **k)
    d.polygon(f(1, 1), fill=INK); d.polygon(f(2, 2), fill=aussen); d.polygon(f(5, 5), fill=INK); d.polygon(f(6, 6), fill=innen)
    p = im.load()
    for y in range(h):  # Planken
        for x in range(w):
            if p[x, y][:3] == innen and (y % 5 == 0 or (x + (y // 5) * 17) % 34 == 0): p[x, y] = tuple(max(0, c - 26) for c in innen) + (255,)
    return im, d
def kopf(d, x, y, haar, hemd):  # Mensch von schräg oben
    d.ellipse((x - 6, y - 4, x + 6, y + 6), fill=hemd, outline=INK); d.ellipse((x - 4, y - 8, x + 4, y), fill=(246, 201, 168), outline=INK); d.pieslice((x - 4, y - 8, x + 4, y), 180, 360, fill=haar, outline=INK)
def fass(d, x, y, r=7):
    d.ellipse((x - r, y - r, x + r, y + r), fill=HOLZ[1], outline=INK); d.ellipse((x - r + 3, y - r + 3, x + r - 3, y + r - 3), fill=HOLZ[2], outline=HOLZ[0]); d.line((x - r + 3, y, x + r - 3, y), fill=HOLZ[0])
def kiste(d, x, y, b=15, h=13, f=HOLZ[3]):
    d.rectangle((x, y, x + b, y + h), fill=f, outline=INK); d.line((x + 2, y + 2, x + b - 2, y + h - 2), fill=HOLZ[1]); d.rectangle((x + 2, y + 2, x + b - 2, y + h - 2), outline=HOLZ[1])
# ---------- Boote ----------
im, d = boot('ruder', 84, 32, HOLZ[1], HOLZ[2]); [d.rectangle((x, 7, x + 5, 24), fill=HOLZ[3], outline=INK) for x in (20, 40, 58)]; kopf(d, 34, 17, (60, 42, 30), (47, 111, 176))
im, d = boot('barkasse', 122, 42, (236, 232, 220), HOLZ[2])
for i, x in enumerate(range(26, 78, 7)): d.rectangle((x, 5, x + 6, 36), fill=(47, 111, 176) if i % 2 else (244, 239, 228))
d.rectangle((25, 4, 81, 37), outline=INK); d.line((26, 21, 80, 21), fill=(30, 70, 120)); kopf(d, 92, 21, (240, 240, 240), (43, 76, 126)); d.rectangle((100, 18, 104, 24), fill=(176, 59, 43), outline=INK)
im, d = boot('kahn', 152, 46, (70, 58, 50), HOLZ[1], bug=0.2)
for x, y in ((34, 15), (34, 31), (50, 15), (50, 31)): fass(d, x, y)
for x, y in ((64, 8), (64, 24), (82, 8), (82, 24)): kiste(d, x, y)
d.rectangle((102, 10, 120, 35), fill=(214, 190, 140), outline=INK); [d.line((x, 11, x, 34), fill=(176, 150, 100)) for x in (106, 111, 116)]; kopf(d, 17, 23, (90, 90, 96), (59, 122, 87))
im, d = boot('fischer', 118, 42, (59, 122, 87), HOLZ[2]); d.ellipse((20, 9, 46, 32), fill=(120, 150, 130), outline=INK)
for i in range(-3, 4): d.line((33 + i * 4 - 6, 11, 33 + i * 4 + 6, 30), fill=(190, 214, 196)); d.line((33 + i * 4 + 6, 11, 33 + i * 4 - 6, 30), fill=(70, 100, 84))
d.rectangle((52, 12, 70, 29), fill=(236, 232, 220), outline=INK); d.rectangle((66, 15, 69, 26), fill=(120, 190, 220), outline=INK); kopf(d, 84, 21, (201, 149, 92), (242, 201, 76))
im, d = boot('lichtboot', 60, 26, HOLZ[1], HOLZ[2]); d.rectangle((24, 7, 36, 18), fill=(255, 226, 140), outline=INK); d.rectangle((28, 9, 32, 16), fill=(255, 250, 220))
# ---------- Möwen ----------
W, G, S = (250, 250, 248, 255), (176, 188, 198, 255), (52, 54, 62, 255)
for name, l in (('moewe0', ((0, -3), (6, -6), (13, -2))), ('moewe1', ((0, -8), (7, -9), (13, -3))), ('moewe2', ((0, 5), (7, 1), (13, -1)))):
    im, d = neu(name, 30, 26); y0 = 14; pts = [(1 + x, y0 + y) for x, y in l]
    for q in (pts, [(29 - x, y) for x, y in pts]): d.line(q, fill=G, width=4); d.line(q, fill=W, width=2); d.point(q[0], fill=S); d.line((q[0], ((q[0][0] * 3 + q[1][0]) / 4, (q[0][1] * 3 + q[1][1]) / 4)), fill=S, width=2)
    d.ellipse((12, 9, 18, 20), fill=W); d.polygon(((13, 19), (17, 19), (15, 24)), fill=G); d.ellipse((12, 6, 18, 12), fill=W); d.rectangle((14, 3, 15, 6), fill=(242, 160, 60, 255)); rand(im, (70, 78, 90, 255))
for i in (0, 1):
    im, d = neu(f'moewesitzt{i}', 24, 22); d.ellipse((3, 8, 19, 17), fill=W); d.polygon(((1, 10), (12, 9), (4, 15)), fill=G); d.rectangle((0, 11, 4, 12), fill=S); k = -2 * i; d.ellipse((13, 3 + k + 2, 20, 10 + k + 2), fill=W); d.rectangle((20, 8 + k, 22, 9 + k), fill=(242, 160, 60, 255)); d.point((18, 7 + k), fill=S); d.line((9, 17, 9, 20), fill=(242, 160, 60, 255)); d.line((13, 17, 13, 20), fill=(242, 160, 60, 255)); rand(im, (70, 78, 90, 255))
# ---------- Kinderwagen ----------
for i, f in enumerate(((47, 111, 176), (176, 59, 43), (63, 193, 176), (120, 90, 150))):
    im, d = neu(f'wagen{i}', 34, 32); dk = tuple(int(c * 0.72) for c in f); d.polygon(((4, 13), (28, 13), (25, 21), (8, 21)), fill=f); d.pieslice((3, 2, 24, 24), 180, 270, fill=dk); d.pieslice((3, 2, 24, 24), 225, 270, fill=f); d.rectangle((9, 14, 26, 15), fill=(244, 239, 228)); d.line((27, 13, 31, 6), fill=(90, 90, 98), width=2); d.line((10, 21, 22, 26), fill=(90, 90, 98), width=2); d.line((23, 21, 10, 26), fill=(90, 90, 98), width=2)
    for x in (9, 23): d.ellipse((x - 4, 23, x + 4, 31), fill=(60, 60, 68)); d.ellipse((x - 1, 26, x + 1, 28), fill=(200, 200, 205))
    rand(im)
im, d = neu('schildwagen', 30, 46); d.rectangle((13, 24, 16, 45), fill=(120, 124, 132)); d.rectangle((1, 1, 28, 27), fill=(31, 95, 160)); d.rectangle((3, 3, 26, 25), outline=(244, 244, 240)); d.polygon(((8, 12), (20, 12), (18, 18), (10, 18)), fill=(250, 250, 248)); d.pieslice((7, 5, 17, 17), 180, 270, fill=(250, 250, 248)); d.line((20, 12, 23, 8), fill=(250, 250, 248), width=1); d.ellipse((9, 19, 12, 22), fill=(250, 250, 248)); d.ellipse((16, 19, 19, 22), fill=(250, 250, 248)); rand(im)
# ---------- Marktstände (unter den Schirmen am Ostkai) ----------
def tisch(name, tuch):
    im, d = neu(name, 62, 36); d.rectangle((3, 12, 58, 18), fill=HOLZ[3]); d.rectangle((3, 18, 58, 32), fill=tuch); [d.polygon(((x, 32), (x + 7, 32), (x + 3, 35)), fill=tuch) for x in range(3, 56, 8)]; [d.line((x, 19, x, 31), fill=tuple(int(c * 0.82) for c in tuch)) for x in range(9, 58, 8)]; return im, d
im, d = tisch('standfisch', (63, 142, 176))
for i, x in enumerate(range(6, 54, 9)): d.ellipse((x, 9 + i % 2 * 2, x + 9, 14 + i % 2 * 2), fill=(196, 208, 218)); d.polygon(((x, 11), (x - 2, 9), (x - 2, 14)), fill=(150, 166, 180)); d.point((x + 7, 11), fill=INK)
rand(im)
im, d = tisch('standtau', (170, 116, 68))
for x, r in ((12, 8), (30, 9), (48, 7)): d.ellipse((x - r, 13 - r, x + r, 11 + r * 0.6), fill=(214, 190, 140)); d.ellipse((x - r + 3, 15 - r, x + r - 3, 8 + r * 0.6), outline=(160, 130, 84)); d.ellipse((x - 2, 9, x + 2, 12), fill=(110, 84, 54))
rand(im)
im, d = tisch('standkarte', (43, 76, 126)); d.polygon(((6, 9), (26, 6), (28, 15), (8, 17)), fill=(240, 226, 186)); d.line((10, 13, 16, 10), fill=(176, 59, 43)); d.line((16, 10, 23, 12), fill=(176, 59, 43)); [d.rectangle((x, 3, x + 4, 15), fill=(240, 226, 186), outline=(150, 120, 80)) for x in (34, 41, 48)]; rand(im)
im, d = tisch('standlaterne', (122, 31, 43))
for x, f in ((10, (255, 208, 96)), (24, (255, 130, 90)), (38, (120, 220, 200)), (52, (255, 226, 140))): d.rectangle((x - 4, 3, x + 4, 14), fill=(60, 60, 68)); d.rectangle((x - 2, 5, x + 2, 12), fill=f); d.line((x - 2, 1, x + 2, 1), fill=(60, 60, 68))
rand(im)
# ---------- Wintertraum ----------
SCHNEE = (244, 249, 253)
def bude(name, dach, was):
    im, d = neu(name, 96, 92); d.rectangle((8, 34, 87, 86), fill=HOLZ[1]); [d.line((x, 34, x, 86), fill=HOLZ[0]) for x in range(16, 88, 8)]; d.rectangle((14, 40, 81, 64), fill=(255, 214, 128)); d.rectangle((14, 40, 81, 45), fill=(214, 150, 74)); d.rectangle((10, 64, 85, 70), fill=HOLZ[3]); d.rectangle((14, 72, 81, 86), fill=tuple(int(c * 0.8) for c in dach))
    d.polygon(((2, 36), (16, 10), (79, 10), (93, 36)), fill=dach); [d.line((x, 12, x + (x - 47) * 0.32, 35), fill=tuple(int(c * 0.76) for c in dach)) for x in range(20, 80, 9)]
    d.polygon(((8, 24), (16, 8), (79, 8), (87, 24), (80, 21), (70, 26), (58, 20), (46, 26), (34, 21), (22, 27)), fill=SCHNEE); d.line((16, 9, 79, 9), fill=(255, 255, 255))
    for i, x in enumerate(range(5, 92, 7)): d.ellipse((x, 35 + (i % 2) * 2, x + 3, 38 + (i % 2) * 2), fill=((255, 226, 120), (255, 120, 90), (120, 220, 160))[i % 3])
    was(d); rand(im); return im
def gluehwein(d):
    d.ellipse((22, 47, 44, 62), fill=(150, 154, 162), outline=INK); d.ellipse((24, 48, 42, 55), fill=(140, 24, 40)); [d.rectangle((x, 56, x + 6, 63), fill=(176, 59, 43), outline=INK) for x in (50, 59, 68)]
def maronen(d):
    d.rectangle((20, 53, 46, 63), fill=(60, 60, 68), outline=INK); [d.ellipse((x, 49 + x % 3, x + 5, 54 + x % 3), fill=(110, 62, 34), outline=INK) for x in range(22, 44, 5)]; [d.polygon(((x, 52), (x + 8, 52), (x + 4, 63)), fill=(244, 239, 228), outline=INK) for x in (52, 63)]
def kerzen(d):
    for i, x in enumerate((20, 30, 40, 50, 60, 70)): f = ((176, 59, 43), (242, 201, 76), (59, 122, 87))[i % 3]; d.rectangle((x, 52 - i % 2 * 3, x + 4, 63), fill=f, outline=INK); d.point((x + 2, 50 - i % 2 * 3), fill=(255, 250, 200)); d.point((x + 2, 49 - i % 2 * 3), fill=(255, 180, 60))
bude('budeglueh', (122, 31, 43), gluehwein); bude('budemarone', (59, 92, 76), maronen); bude('budekerze', (47, 78, 126), kerzen)
im, d = neu('glasdach', 132, 146)  # vier Felder breit, Pfosten zwei Felder hoch; das Glas ist halb durchsichtig, darunter stehen Leute
for y in range(4, 82):
    for x in range(4, 128):
        q = (x + y * 0.6) % 58; im.putpixel((x, y), (240, 250, 255, 150) if q < 7 or 11 < q < 14 else (176, 214, 232, 92))
for x in (4, 34, 64, 95, 125): d.rectangle((x - 2, 4, x + 2, 82), fill=HOLZ[1]); d.line((x - 1, 4, x - 1, 82), fill=HOLZ[2])
d.rectangle((2, 40, 129, 43), fill=HOLZ[1]); d.rectangle((1, 2, 130, 7), fill=HOLZ[1]); d.rectangle((1, 78, 130, 85), fill=HOLZ[1]); d.line((2, 79, 129, 79), fill=HOLZ[3])
for x in (5, 121): d.rectangle((x, 86, x + 6, 143), fill=HOLZ[1]); d.line((x + 1, 86, x + 1, 143), fill=HOLZ[3]); d.rectangle((x - 2, 139, x + 8, 144), fill=HOLZ[0]); d.polygon(((x, 86), (x + 6, 86), (x + (18 if x < 60 else -12), 86), (x + (6 if x < 60 else 0), 98)), fill=HOLZ[0])
d.polygon([(0, 10), (2, 2), (129, 2), (131, 10)] + [(x, 9 + (x // 11 % 3) * 4) for x in range(126, 4, -11)], fill=SCHNEE); [d.polygon(((x - 5, 78), (x, 75), (x + 9, 75), (x + 13, 78), (x + 4, 81)), fill=SCHNEE) for x in (12, 46, 74, 108)]
for i, x in enumerate(range(9, 126, 9)): d.ellipse((x, 87 + (i % 2) * 2, x + 3, 90 + (i % 2) * 2), fill=((255, 226, 120), (255, 120, 90), (120, 220, 160))[i % 3], outline=INK)
im, d = neu('heizpilz', 34, 70); d.rectangle((15, 16, 18, 58), fill=(150, 154, 162)); d.rectangle((9, 56, 24, 66), fill=(110, 114, 122)); d.rectangle((9, 14, 24, 21), fill=(255, 122, 50)); [d.line((x, 15, x, 20), fill=(255, 208, 120)) for x in range(10, 24, 3)]; d.polygon(((2, 14), (10, 5), (23, 5), (31, 14)), fill=(176, 182, 190)); d.polygon(((4, 11), (10, 4), (23, 4), (29, 11), (22, 9), (16, 11), (10, 9)), fill=SCHNEE); rand(im)
im, d = neu('baum', 128, 190); random.seed(3)
d.rectangle((58, 164, 69, 186), fill=HOLZ[0]); d.rectangle((44, 176, 83, 188), fill=(122, 31, 43))
for i in range(6):
    y = 20 + i * 26; b = 16 + i * 8.6; d.polygon(((64, y - 18), (64 - b, y + 22), (64 - b * 0.5, y + 18), (64, y + 26), (64 + b * 0.5, y + 18), (64 + b, y + 22)), fill=(28, 84 - i * 3, 56)); d.polygon(((64, y - 18), (64 - b, y + 22), (64 - b * 0.5, y + 14), (60, y + 4)), fill=(40, 110 - i * 3, 70))
    d.line(((64 - b, y + 21), (64 - b * 0.55, y + 15)), fill=SCHNEE, width=3); d.line(((64 + b * 0.5, y + 14), (64 + b, y + 20)), fill=SCHNEE, width=3)
for i in range(46):
    y = random.randint(24, 166); b = 8 + (y - 8) * 0.3; x = 64 + random.uniform(-b, b); d.ellipse((x - 2, y - 2, x + 2, y + 2), fill=random.choice(((255, 214, 110), (230, 70, 60), (90, 170, 230), (255, 240, 190))))
d.polygon(((64, 0), (67, 8), (75, 8), (69, 13), (71, 21), (64, 16), (57, 21), (59, 13), (53, 8), (61, 8)), fill=(255, 214, 80)); rand(im)
im, d = neu('schneemann', 34, 48); d.ellipse((4, 26, 30, 47), fill=SCHNEE); d.ellipse((8, 13, 26, 31), fill=SCHNEE); d.ellipse((10, 5, 24, 19), fill=SCHNEE); d.rectangle((9, 4, 25, 7), fill=(43, 76, 126)); d.rectangle((12, 0, 22, 4), fill=(244, 244, 240)); d.point((15, 11), fill=INK); d.point((19, 11), fill=INK); d.polygon(((17, 13), (24, 14), (17, 15)), fill=(242, 140, 50)); [d.point((17, y), fill=INK) for y in (22, 26, 34, 39)]; d.line((8, 22, 1, 16), fill=HOLZ[0]); d.line((26, 22, 33, 17), fill=HOLZ[0]); rand(im, (120, 140, 160, 255))
# ---------- Entdeckungen ----------
def ding(name, w, h, f, kontur=INK): im, d = neu(name, w, h); f(d); rand(im, kontur)
ding('flasche', 30, 14, lambda d: (d.rectangle((2, 3, 18, 10), fill=(90, 160, 110)), d.rectangle((18, 5, 24, 8), fill=(90, 160, 110)), d.rectangle((24, 5, 27, 8), fill=HOLZ[2]), d.rectangle((6, 5, 14, 8), fill=(244, 236, 206))))
ding('klopfkiste', 34, 30, lambda d: (d.rectangle((2, 4, 31, 27), fill=HOLZ[2]), [d.line((2, y, 31, y), fill=HOLZ[0]) for y in (10, 16, 22)], d.line((2, 4, 31, 27), fill=HOLZ[1], width=3), d.rectangle((2, 4, 31, 27), outline=HOLZ[1])))
ding('kisteauf', 34, 34, lambda d: (d.rectangle((2, 12, 31, 31), fill=HOLZ[2]), d.rectangle((5, 13, 28, 18), fill=(50, 36, 26)), d.polygon(((2, 12), (6, 2), (33, 4), (31, 12)), fill=HOLZ[3]), [d.line((2, y, 31, y), fill=HOLZ[0]) for y in (22, 27)]))
ding('krabbe', 26, 18, lambda d: (d.ellipse((7, 6, 18, 14), fill=(220, 84, 60)), [d.line((9 + i * 4, 13, 6 + i * 6, 17), fill=(180, 60, 44)) for i in range(3)], d.ellipse((1, 2, 7, 8), fill=(230, 104, 76)), d.ellipse((18, 2, 24, 8), fill=(230, 104, 76)), d.point((10, 5), fill=INK), d.point((15, 5), fill=INK)))
ding('glocke', 30, 44, lambda d: (d.rectangle((3, 2, 5, 42), fill=HOLZ[0]), d.rectangle((3, 2, 26, 5), fill=HOLZ[1]), d.polygon(((16, 8), (22, 8), (26, 24), (12, 24)), fill=(226, 178, 70)), d.rectangle((11, 23, 27, 25), fill=(190, 140, 50)), d.ellipse((17, 25, 21, 29), fill=(120, 84, 40)), d.line((19, 28, 19, 38), fill=(214, 190, 140))))
ding('fernrohr', 30, 42, lambda d: (d.line((15, 18, 5, 41), fill=HOLZ[0], width=2), d.line((15, 18, 25, 41), fill=HOLZ[0], width=2), d.line((15, 18, 15, 41), fill=HOLZ[1], width=2), d.polygon(((3, 17), (24, 6), (27, 12), (6, 21)), fill=(214, 164, 66)), d.polygon(((22, 5), (28, 2), (30, 11), (26, 14)), fill=(240, 200, 100))))
ding('pegel', 16, 58, lambda d: (d.rectangle((2, 1, 13, 56), fill=(244, 244, 240)), [d.rectangle((2, y, 7 if y % 8 else 13, y + 1), fill=(176, 59, 43)) for y in range(3, 56, 4)]))
ding('rattentuer', 18, 20, lambda d: (d.pieslice((1, 1, 16, 18), 180, 360, fill=(59, 122, 87)), d.rectangle((1, 9, 16, 18), fill=(59, 122, 87)), d.line((8, 3, 8, 18), fill=(36, 80, 56)), d.point((12, 11), fill=(242, 201, 76))))
ding('ratte', 22, 26, lambda d: (d.ellipse((5, 10, 17, 24), fill=(130, 122, 124)), d.ellipse((5, 4, 17, 14), fill=(150, 142, 144)), d.ellipse((2, 4, 7, 9), fill=(220, 160, 160)), d.ellipse((15, 4, 20, 9), fill=(220, 160, 160)), d.rectangle((6, 1, 16, 4), fill=(43, 76, 126)), d.point((9, 9), fill=INK), d.point((13, 9), fill=INK), d.point((11, 12), fill=(220, 100, 110)), d.line((16, 22, 21, 17), fill=(220, 160, 160))))
ding('angel', 54, 46, lambda d: (d.line((4, 42, 44, 6), fill=HOLZ[1], width=2), d.line((44, 6, 52, 44), fill=(220, 226, 230)), d.rectangle((6, 34, 14, 44), fill=(110, 114, 122)), d.ellipse((10, 32, 16, 38), fill=(176, 59, 43))))
ding('papagei', 24, 34, lambda d: (d.line((1, 28, 23, 28), fill=HOLZ[1], width=2), d.ellipse((7, 8, 18, 28), fill=(214, 60, 50)), d.polygon(((8, 14), (13, 12), (11, 27)), fill=(63, 120, 200)), d.polygon(((9, 14), (12, 13), (10, 22)), fill=(242, 201, 76)), d.ellipse((8, 2, 19, 13), fill=(226, 74, 60)), d.ellipse((13, 4, 18, 9), fill=(250, 250, 248)), d.point((15, 6), fill=INK), d.polygon(((18, 6), (22, 9), (18, 11)), fill=(60, 60, 68)), d.line((13, 28, 13, 33), fill=(214, 60, 50), width=2)))
ding('hopse', 60, 104, lambda d: ([d.rectangle((20, y, 40, y + 14), outline=(255, 250, 240, 200)) for y in (88, 56, 24)], [d.rectangle((x, y, x + 20, y + 14), outline=(255, 214, 230, 200)) for y in (72, 40) for x in (10, 30)], d.pieslice((16, 2, 44, 30), 180, 360, outline=(200, 230, 255, 200))), (0, 0, 0, 0))
ding('dingi', 74, 32, lambda d: None)
im, d = boot('dingi', 74, 30, (244, 239, 228), HOLZ[2]); [d.rectangle((x, 7, x + 5, 22), fill=HOLZ[3], outline=INK) for x in (20, 42)]
ding('netzloch', 64, 40, lambda d: ([d.line((2 + i * 6, 3, 2 + i * 6 + 10, 37), fill=(120, 150, 130)) for i in range(9)], [d.line((2 + i * 6 + 10, 3, 2 + i * 6, 37), fill=(150, 180, 156)) for i in range(9)], d.line((0, 2, 63, 2), fill=HOLZ[1], width=2), d.ellipse((24, 12, 42, 28), fill=(0, 0, 0, 0))), (0, 0, 0, 0))
ding('drachen', 32, 40, lambda d: (d.polygon(((16, 1), (30, 14), (16, 32), (2, 14)), fill=(226, 74, 60)), d.polygon(((16, 1), (30, 14), (16, 14)), fill=(242, 201, 76)), d.polygon(((16, 32), (2, 14), (16, 14)), fill=(63, 193, 176)), d.line((16, 32, 12, 39), fill=(244, 239, 228))))
ding('fassbeine', 36, 44, lambda d: (d.rectangle((11, 32, 15, 41), fill=(60, 90, 150)), d.rectangle((21, 32, 25, 41), fill=(60, 90, 150)), d.rectangle((9, 40, 16, 43), fill=(214, 60, 50)), d.rectangle((20, 40, 27, 43), fill=(214, 60, 50)), d.ellipse((5, 2, 31, 34), fill=HOLZ[2]), d.rectangle((4, 9, 32, 11), fill=(110, 114, 122)), d.rectangle((4, 24, 32, 26), fill=(110, 114, 122)), d.line((18, 3, 18, 33), fill=HOLZ[1]), d.ellipse((15, 15, 20, 19), fill=(40, 30, 24))))
ding('fass', 32, 34, lambda d: (d.ellipse((3, 1, 29, 33), fill=HOLZ[2]), d.rectangle((2, 8, 30, 10), fill=(110, 114, 122)), d.rectangle((2, 23, 30, 25), fill=(110, 114, 122)), d.line((16, 2, 16, 32), fill=HOLZ[1])))
ding('muetze', 22, 18, lambda d: (d.pieslice((2, 3, 19, 26), 180, 360, fill=(63, 193, 176)), d.rectangle((1, 12, 20, 16), fill=(244, 239, 228)), d.ellipse((8, 0, 13, 5), fill=(244, 239, 228))))
ding('buddel', 44, 24, lambda d: (d.rounded_rectangle((2, 3, 32, 20), 7, fill=(170, 214, 226)), d.rectangle((32, 8, 41, 15), fill=(170, 214, 226)), d.rectangle((40, 8, 43, 15), fill=HOLZ[2]), d.polygon(((8, 14), (27, 14), (24, 18), (11, 18)), fill=HOLZ[0]), d.line((16, 14, 16, 5), fill=INK), d.polygon(((16, 6), (24, 12), (16, 12)), fill=(250, 250, 248)), d.polygon(((15, 7), (10, 12), (15, 12)), fill=(250, 250, 248))))
ding('ring', 26, 26, lambda d: (d.ellipse((1, 1, 24, 24), fill=(250, 250, 248)), [d.pieslice((1, 1, 24, 24), a, a + 40, fill=(214, 60, 50)) for a in (0, 90, 180, 270)], d.ellipse((8, 8, 17, 17), fill=(0, 0, 0, 0))))
ding('tau', 44, 24, lambda d: ([d.ellipse((4 + i * 3, 4 + i, 28 - i * 3 + 6, 20 - i), outline=(214, 190, 140), width=2) for i in range(4)], d.line((30, 14, 43, 22), fill=(214, 190, 140), width=2)))
ding('ente', 24, 22, lambda d: (d.ellipse((3, 9, 21, 20), fill=(250, 206, 60)), d.ellipse((11, 1, 21, 12), fill=(250, 206, 60)), d.rectangle((20, 6, 23, 8), fill=(240, 130, 50)), d.point((17, 5), fill=INK), d.polygon(((5, 12), (13, 12), (8, 17)), fill=(232, 176, 40))))
ding('papierboot', 26, 18, lambda d: (d.polygon(((1, 9), (25, 9), (19, 17), (7, 17)), fill=(250, 250, 248)), d.polygon(((13, 1), (19, 9), (7, 9)), fill=(220, 228, 234))))
ding('wegweiser', 40, 56, lambda d: (d.rectangle((18, 4, 22, 55), fill=HOLZ[0]), d.polygon(((3, 6), (30, 6), (36, 11), (30, 16), (3, 16)), fill=HOLZ[3]), d.polygon(((37, 20), (10, 20), (4, 25), (10, 30), (37, 30)), fill=HOLZ[2]), d.polygon(((5, 34), (28, 34), (33, 38), (28, 43), (5, 43)), fill=HOLZ[3]), [d.line((9, y, 26, y), fill=HOLZ[0]) for y in (11, 25, 38)]))
ding('seite', 24, 28, lambda d: (d.polygon(((2, 3), (20, 1), (22, 24), (4, 26)), fill=(240, 226, 186)), [d.line((6, y, 18, y - 1), fill=(130, 100, 64)) for y in (8, 12, 16)], d.line((10, 19, 16, 23), fill=(176, 59, 43), width=2), d.line((16, 19, 10, 23), fill=(176, 59, 43), width=2), d.ellipse((10, 0, 13, 3), fill=(110, 114, 122))))
def truhe(auf):
    def f(d):
        d.rectangle((4, 24, 51, 45), fill=HOLZ[1]); [d.rectangle((x, 24, x + 4, 45), fill=(214, 164, 66)) for x in (9, 26, 43)]; d.rectangle((24, 28, 32, 36), fill=(240, 200, 100)); d.rectangle((27, 31, 29, 34), fill=INK)
        if auf: d.polygon(((4, 24), (2, 6), (53, 6), (51, 24)), fill=HOLZ[0]); d.rectangle((6, 16, 49, 24), fill=(255, 214, 80)); [d.ellipse((x, 13 + x % 4, x + 6, 19 + x % 4), fill=(255, 232, 130), outline=(190, 140, 50)) for x in range(8, 46, 6)]
        else: d.pieslice((4, 8, 51, 42), 180, 360, fill=HOLZ[2]); [d.line((x, 10, x, 24), fill=(214, 164, 66), width=3) for x in (11, 28, 45)]
    return f
ding('truhe', 56, 48, truhe(False)); ding('truheauf', 56, 48, truhe(True))
# ---------- Das Schiff über den Dächern: nur Licht, wird vergrößert gezeichnet ----------
im, d = neu('geisterschiff', 200, 150); H, M, X = (150, 230, 255, 210), (110, 196, 236, 170), (235, 252, 255, 240)
d.polygon(((14, 100), (28, 98), (34, 106), (150, 106), (168, 96), (196, 88), (176, 112), (160, 132), (44, 132), (24, 120)), fill=(80, 160, 210, 150)); d.line(((14, 100), (28, 98), (34, 106), (150, 106), (168, 96), (196, 88), (176, 112), (160, 132), (44, 132), (24, 120), (14, 100)), fill=X, width=2)
for y in (112, 119, 126): d.line((30, y, 170 - (y - 112) * 1.4, y), fill=H)
for x in range(48, 156, 16): d.rectangle((x, 114, x + 5, 118), fill=(255, 236, 170, 240))
for x, h in ((56, 20), (100, 8), (142, 24)):
    d.line((x, 106, x, h), fill=X, width=2)
    for i, (o, b, s) in enumerate(((h + 8, 15, 20), (h + 32, 21, 26), (h + 62, 26, 24 if h > 10 else 30))):
        if o + s > 104: continue
        l = [(x - b, o)] + [(x + b, o)] + [(x + b + 5 * math.sin(k / 6 * math.pi), o + s * k / 6) for k in range(7)] + [(x - b + 5 * math.sin(k / 6 * math.pi), o + s * k / 6) for k in range(6, -1, -1)]
        d.polygon(l, fill=(170, 226, 250, 150)); d.line(l + [l[0]], fill=X); d.line((x - b + 4, o + s * 0.55, x + b + 4, o + s * 0.55), fill=M)
    d.polygon(((x, h), (x - 16, h + 3), (x, h + 7)), fill=(255, 226, 140, 230))
d.polygon(((150, 100), (194, 86), (146, 40)), fill=(170, 226, 250, 120), outline=X)
# ---------- Projektionen: nur Licht, wird aufgehellt über Dächer und Mauern gezeichnet ----------
P1, P2, P3 = (120, 220, 255, 235), (60, 150, 220, 190), (235, 252, 255, 255)
im, d = neu('pwal', 150, 72); d.polygon([(8 + 104 * i / 20, 40 - 26 * math.sin(i / 20 * math.pi) ** 0.7) for i in range(21)] + [(128, 30), (146, 10), (138, 34), (147, 54), (122, 46)] + [(112 - 104 * i / 20, 42 + 22 * math.sin(i / 20 * math.pi) ** 0.8) for i in range(21)], fill=P2, outline=P3)
d.polygon([(14 + 80 * i / 12, 46 + 16 * math.sin(i / 12 * math.pi)) for i in range(13)], fill=(190, 240, 255, 220)); [d.line((22 + i * 9, 50 + 3 * math.sin(i), 26 + i * 9, 58), fill=P2) for i in range(7)]; d.ellipse((26, 34, 31, 39), fill=P3); d.polygon(((52, 54), (74, 70), (70, 52)), fill=P1, outline=P3); [d.line((48 + i, 12, 40 + i * 5, 1), fill=P3) for i in range(4)]
for n, f in (('pfisch1', (255, 170, 90, 235)), ('pfisch2', (255, 230, 110, 235)), ('pfisch3', (120, 240, 190, 235))): im, d = neu(n, 38, 22); d.ellipse((2, 3, 28, 18), fill=f, outline=P3); d.polygon(((26, 10), (36, 2), (36, 19)), fill=f, outline=P3); d.ellipse((7, 7, 10, 10), fill=(20, 40, 70, 255)); d.line((15, 5, 13, 16), fill=P3); d.line((20, 5, 18, 16), fill=P3)
im, d = neu('pqualle', 34, 50); d.pieslice((2, 1, 31, 32), 180, 360, fill=(220, 140, 255, 200), outline=P3); [d.line([(6 + i * 5 + 2 * math.sin(j * 1.1 + i), 17 + j * 4) for j in range(8)], fill=(235, 180, 255, 220)) for i in range(5)]
im, d = neu('parm', 60, 120); l = [(30 + 20 * math.sin(i / 24 * 5.2), 118 - i * 4.8) for i in range(25)]; b = [11 * (1 - i / 25) + 1.5 for i in range(25)]; d.polygon([(x - q, y) for (x, y), q in zip(l, b)] + [(x + q, y) for (x, y), q in reversed(list(zip(l, b)))], fill=(150, 90, 220, 220), outline=P3); [d.ellipse((x + q * 0.35 - 2, y - 2, x + q * 0.35 + 2, y + 2), fill=(240, 200, 255, 240)) for (x, y), q in list(zip(l, b))[1:20:2]]
im, d = neu('pkompass', 90, 90); d.ellipse((2, 2, 87, 87), outline=(255, 214, 110, 240), width=3); d.ellipse((12, 12, 77, 77), outline=(255, 214, 110, 160))
for i in range(8): a = i * math.pi / 4; r = 40 if i % 2 == 0 else 24; d.polygon(((44.5 + r * math.sin(a), 44.5 - r * math.cos(a)), (44.5 + 7 * math.sin(a + 0.8), 44.5 - 7 * math.cos(a + 0.8)), (44.5, 44.5), (44.5 + 7 * math.sin(a - 0.8), 44.5 - 7 * math.cos(a - 0.8))), fill=(255, 226, 140, 235) if i % 2 == 0 else (120, 220, 255, 220))
im, d = neu('panker', 60, 72); d.ellipse((23, 2, 37, 16), outline=P3, width=3); d.line((30, 16, 30, 66), fill=P1, width=5); d.line((14, 24, 46, 24), fill=P1, width=5); d.arc((6, 30, 54, 68), 0, 180, fill=P1, width=5); d.polygon(((2, 50), (6, 38), (15, 48)), fill=P3); d.polygon(((58, 50), (54, 38), (45, 48)), fill=P3)
im, d = neu('pflocke', 44, 44)
for i in range(6): a = i * math.pi / 3; q = lambda r, da=0: (21.5 + r * math.sin(a + da), 21.5 - r * math.cos(a + da)); d.line((q(0), q(20)), fill=P3, width=2); d.line((q(12), q(17, 0.32)), fill=P1, width=2); d.line((q(12), q(17, -0.32)), fill=P1, width=2)
im, d = neu('pherz', 40, 36); d.pieslice((2, 2, 21, 22), 180, 360, fill=(255, 150, 120, 235)); d.pieslice((18, 2, 37, 22), 180, 360, fill=(255, 150, 120, 235)); d.polygon(((2, 12), (37, 12), (20, 34)), fill=(255, 150, 120, 235))
im, d = neu('pstern', 26, 26); d.polygon([(12.5 + (12 if i % 2 == 0 else 5) * math.sin(i * math.pi / 5), 12.5 - (12 if i % 2 == 0 else 5) * math.cos(i * math.pi / 5)) for i in range(10)], fill=(255, 232, 140, 240))
# ---------- Bogen ----------
B, x, y, z, V = 512, 0, 0, 0, {}
for n, im in sorted(O.items(), key=lambda q: (-q[1].height, q[0])):
    if x + im.width > B: x, y, z = 0, y + z + 1, 0
    V[n] = [x, y, im.width, im.height]; x += im.width + 1; z = max(z, im.height)
A = Image.new('RGBA', (B, y + z), (0, 0, 0, 0))
for n, (a, b, _, _) in V.items(): A.paste(O[n], (a, b))
A.save('art/park/hafenstadt/bogen.png', optimize=True)
open('js/park/hafenstadt/bogen.gen.js', 'w', encoding='utf8', newline='\n').write('// Erzeugt von art/park/hafenstadt/bogen.py: Stellen im Bild art/park/hafenstadt/bogen.png [x, y, b, h]\nexport default ' + json.dumps(V, separators=(',', ':')) + ';\n')
# ---------- Figuren 64 x 64 (32er Raster, verdoppelt) ----------
def figur(name, f):
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0)); f(ImageDraw.Draw(im)); rand(im); im.resize((64, 64), Image.NEAREST).save(f'art/park/hafenstadt/{name}.png', optimize=True)
def sturmwind(d, winter=False):
    BL, GO, HA, BA = (36, 58, 104), (242, 201, 76), (240, 188, 150), (246, 246, 242)
    d.rectangle((11, 27, 14, 30), fill=(48, 48, 56)); d.rectangle((17, 27, 20, 30), fill=(48, 48, 56)); d.polygon(((9, 17), (22, 17), (24, 28), (7, 28)), fill=BL); d.line((15, 18, 15, 28), fill=(24, 40, 76)); [d.point((x, y), fill=GO) for y in (20, 23, 26) for x in (13, 18)]
    d.rectangle((5, 18, 8, 25), fill=BL); d.rectangle((23, 18, 26, 25), fill=BL); d.rectangle((5, 23, 8, 23), fill=GO); d.rectangle((23, 23, 26, 23), fill=GO); d.rectangle((5, 25, 7, 26), fill=HA); d.rectangle((24, 25, 26, 26), fill=HA)
    d.rectangle((10, 7, 21, 15), fill=HA); d.polygon(((9, 11), (12, 13), (19, 13), (22, 11), (22, 17), (18, 21), (13, 21), (9, 17)), fill=BA); d.rectangle((13, 13, 18, 14), fill=(214, 220, 224)); d.point((12, 10), fill=INK); d.point((19, 10), fill=INK); d.rectangle((15, 11, 16, 12), fill=(226, 150, 120)); d.rectangle((11, 8, 13, 8), fill=BA); d.rectangle((18, 8, 20, 8), fill=BA)
    d.rectangle((9, 5, 22, 7), fill=(26, 38, 66)); d.polygon(((8, 5), (11, 1), (21, 1), (24, 5)), fill=(244, 244, 240)); d.rectangle((14, 2, 17, 4), fill=GO)
    d.line((19, 15, 25, 16), fill=HOLZ[0]); d.rectangle((24, 13, 26, 16), fill=HOLZ[1])
    if winter: d.rectangle((9, 16, 22, 18), fill=(176, 59, 43)); d.rectangle((19, 18, 21, 24), fill=(176, 59, 43))
figur('sturmwind', sturmwind); figur('sturmwind-winter', lambda d: sturmwind(d, True))
def rolli(jacke, hose, haar, mutze=None, decke=None):  # Gast im Rollstuhl von der Seite, Blick nach rechts zum Wasser: Kopf, Rumpf, gebeugte Beine auf dem Fußbrett, großes Rad mit Speichen, kleines vorn
    HA, ME, RE = (246, 201, 168), (150, 158, 170), (44, 46, 54)
    def f(d):
        d.rectangle((3, 9, 7, 10), fill=RE); d.rectangle((6, 10, 7, 21), fill=ME); d.rectangle((8, 11, 15, 20), fill=jacke)  # Schiebegriff, Lehne, Rumpf
        d.rectangle((9, 1, 17, 10), fill=HA); d.rectangle((9, 1, 11, 8), fill=haar); d.rectangle((9, 1, 17, 3), fill=haar); d.rectangle((16, 5, 16, 6), fill=INK); d.rectangle((18, 6, 18, 7), fill=HA); d.point((17, 9), fill=(196, 110, 96))
        if mutze: d.rectangle((8, 1, 17, 3), fill=mutze); d.rectangle((8, 3, 18, 4), fill=tuple(min(255, c + 60) for c in mutze))
        d.rectangle((9, 18, 22, 21), fill=hose); d.rectangle((20, 20, 23, 26), fill=hose); d.rectangle((20, 26, 26, 28), fill=(70, 48, 36))  # Oberschenkel, Unterschenkel, Schuhe
        if decke: d.rectangle((13, 16, 23, 22), fill=decke); [d.line((13, y, 23, y), fill=tuple(int(c * 0.76) for c in decke)) for y in (18, 21)]
        d.rectangle((11, 12, 13, 17), fill=tuple(int(c * 0.78) for c in jacke)); d.rectangle((13, 16, 18, 17), fill=tuple(int(c * 0.78) for c in jacke)); d.rectangle((19, 16, 20, 17), fill=HA)  # Arm
        d.line((23, 22, 27, 29), fill=ME); d.rectangle((23, 29, 29, 30), fill=ME); d.ellipse((21, 27, 24, 30), fill=RE)  # Fußbrett, kleines Rad
        d.ellipse((2, 15, 17, 30), outline=RE, width=2); [d.line((9.5 - x, 22.5 - y, 9.5 + x, 22.5 + y), fill=(206, 212, 222)) for x, y in ((5, 0), (0, 5), (4, 4), (4, -4))]; d.rectangle((8, 21, 11, 24), fill=ME)
    return f
for n, a in (('rolli-1', dict(jacke=(200, 64, 47), hose=(39, 64, 95), haar=(196, 200, 208), decke=(240, 206, 110))), ('rolli-2', dict(jacke=(59, 142, 122), hose=(70, 74, 96), haar=(92, 58, 36), mutze=(47, 93, 140)))):
    figur(n, rolli(**a)); Image.open(f'art/park/hafenstadt/{n}.png').transpose(Image.FLIP_LEFT_RIGHT).save(f'art/park/hafenstadt/{n}-links.png', optimize=True)
def kater(d):
    F, G2 = (226, 146, 70), (190, 110, 46)
    d.ellipse((7, 17, 24, 29), fill=F); [d.line((x, 18, x - 1, 24), fill=G2) for x in (12, 16, 20)]; d.arc((20, 10, 30, 27), 270, 90, fill=F, width=2); d.ellipse((5, 7, 18, 19), fill=F); d.polygon(((5, 10), (6, 3), (10, 8)), fill=F); d.polygon(((13, 8), (17, 3), (18, 10)), fill=F); d.ellipse((8, 13, 15, 18), fill=(250, 240, 226)); d.point((9, 12), fill=INK); d.point((14, 12), fill=INK); d.point((11, 14), fill=(220, 100, 110)); d.rectangle((9, 28, 12, 30), fill=F); d.rectangle((19, 28, 22, 30), fill=F); d.rectangle((13, 10, 17, 13), fill=INK); d.line((6, 8, 17, 10), fill=INK)
figur('kater', kater)
def robbe(d):  # liegt längs, Kopf hoch, Schwanzflosse rechts, Marke am Hals
    F, HE, DU = (118, 130, 148), (176, 186, 200), (92, 102, 120)
    d.polygon(((4, 14), (13, 10), (19, 17), (27, 20), (29, 24), (24, 28), (8, 28), (5, 23)), fill=F); d.polygon(((26, 21), (31, 15), (31, 20), (28, 25)), fill=DU); d.polygon(((26, 24), (31, 25), (30, 29), (24, 27)), fill=DU)
    d.ellipse((2, 3, 15, 16), fill=F); d.polygon(((7, 17), (13, 17), (20, 27), (8, 27)), fill=HE); d.ellipse((1, 9, 9, 15), fill=HE); d.rectangle((2, 9, 4, 10), fill=INK); d.rectangle((7, 7, 8, 9), fill=INK); d.point((7, 7), fill=(255, 255, 255)); d.line((4, 13, 8, 13), fill=INK)
    d.line((10, 11, 14, 10), fill=(232, 236, 242)); d.line((10, 13, 14, 13), fill=(232, 236, 242)); d.polygon(((13, 21), (18, 23), (15, 29), (9, 29)), fill=DU); d.arc((3, 11, 14, 19), 20, 150, fill=(196, 60, 50), width=2); d.rectangle((8, 18, 10, 20), fill=(242, 201, 76)); [d.point(q, fill=DU) for q in ((18, 20), (21, 22), (23, 25), (20, 26))]
figur('robbe', robbe)
# ---------- Dinge für die Tasche 64 x 64 ----------
def hering(d): d.polygon(((4, 22), (9, 9), (27, 6), (30, 18), (14, 27)), fill=(226, 220, 204)); [d.line((10, 12 + i * 3, 25, 9 + i * 3), fill=(170, 166, 156)) for i in range(4)]; d.ellipse((7, 11, 25, 20), fill=(150, 178, 196)); d.polygon(((23, 15), (30, 10), (30, 21)), fill=(120, 150, 172)); d.rectangle((10, 14, 11, 15), fill=INK); d.line((14, 18, 23, 17), fill=(222, 232, 238))
def tauring(d): d.ellipse((4, 6, 27, 27), outline=(201, 168, 116), width=6); d.arc((6, 8, 25, 25), 20, 340, fill=(150, 116, 70)); d.line((22, 24, 29, 29), fill=(201, 168, 116), width=3)
def seekarte(d): d.rectangle((4, 8, 27, 24), fill=(240, 226, 186)); d.rectangle((2, 7, 5, 25), fill=(214, 192, 144)); d.rectangle((26, 7, 29, 25), fill=(214, 192, 144)); d.line(((8, 20), (12, 14), (17, 18), (22, 11)), fill=(90, 110, 140)); d.line((20, 13, 24, 9), fill=(200, 60, 40)); d.line((24, 13, 20, 9), fill=(200, 60, 40))
def handlaterne(d): d.arc((10, 1, 21, 12), 180, 360, fill=(120, 96, 50), width=2); d.rectangle((9, 8, 22, 11), fill=(201, 160, 70)); d.rectangle((10, 11, 21, 25), fill=(255, 226, 140)); d.rectangle((14, 15, 17, 23), fill=(255, 250, 220)); d.line((10, 11, 10, 25), fill=(150, 116, 50)); d.line((21, 11, 21, 25), fill=(150, 116, 50)); d.rectangle((8, 25, 23, 28), fill=(201, 160, 70))
def logbuch(d): d.rectangle((6, 4, 26, 28), fill=(122, 30, 46)); d.rectangle((8, 26, 26, 28), fill=(240, 232, 210)); d.rectangle((6, 4, 9, 28), fill=(90, 20, 34)); d.ellipse((13, 10, 22, 19), outline=(242, 201, 76), width=1); d.line((17, 8, 17, 21), fill=(242, 201, 76)); d.line((11, 14, 24, 14), fill=(242, 201, 76))
def suedwester(d): d.ellipse((3, 15, 28, 27), fill=(226, 172, 40)); d.pieslice((7, 4, 24, 28), 180, 360, fill=(246, 204, 70)); d.line((15, 5, 15, 16), fill=(214, 160, 40)); d.arc((3, 14, 28, 26), 0, 180, fill=(186, 134, 30))
def tasse(d): d.rectangle((7, 9, 21, 27), fill=(176, 40, 46)); d.arc((18, 12, 28, 23), 270, 90, fill=(176, 40, 46), width=3); d.rectangle((8, 9, 20, 11), fill=(90, 20, 34)); d.polygon(((14, 14), (18, 24), (10, 24)), fill=(240, 244, 248)); [d.arc((9 + i * 5, 1, 13 + i * 5, 8), 90, 270, fill=(230, 236, 240)) for i in range(3)]
def kerze(d): d.rectangle((11, 12, 20, 28), fill=(240, 232, 210)); d.rectangle((11, 18, 20, 20), fill=(47, 78, 140)); d.rectangle((11, 23, 20, 25), fill=(47, 78, 140)); d.line((15, 9, 15, 12), fill=INK); d.polygon(((15, 1), (19, 7), (15, 11), (12, 7)), fill=(255, 190, 80)); d.rectangle((15, 6, 15, 9), fill=(255, 244, 200))
for n, f in (('hering', hering), ('tau', tauring), ('seekarte', seekarte), ('laterne', handlaterne), ('logbuch', logbuch), ('suedwester', suedwester), ('tasse', tasse), ('kerze', kerze)): figur(n, f)
