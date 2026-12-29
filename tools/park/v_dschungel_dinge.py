"""Dschungelabenteuer der Parkkarte: Dinge am Weg, Tunnel, Brücke, Baumhaus (gehört zu v_dschungel.py, Maler „dschungel“).

KATALOG (Modulname im Gerüst: „dschungel“, also ("dschungel:fackel", x, y, dict(…))): fackel, laterne, saeule, saeule.um, stele, kopf, schakal, katze, amphoren, kisten, fass, trommeln,
    schild (zeichen=…, seite="l"|"r"), karren, frosch, feuerstelle, zelt, grill, buffet, tisch, truhe, grabung, idol, wurzel, haengematte, funkmast, schlange, teppich
    Aufruf (base, top, x, y, seed=0, hinten=False, **wahl), (x, y) = Fuß auf dem Boden. hinten=True: Der Weg liegt nördlich, der Aufbau kommt nach top (Figuren gehen dahinter vorbei)
randdinge()        [(name, x, y, opt)] in Feldern: was an den Wegrändern steht, immer auf festem Boden, alle fünf bis sechs Felder etwas anderes
zaeune()           [((x, y), (x2, y2))] in Feldern: Bambuszaun an Wegkanten
male_zaun, bruecke, wurzeltunnel, schluchttunnel, wurzelbaum, baumhaus, stuetzen     freies Zeichnen in Feldern über das Fenster fe"""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import karte as K, flaechen as F, haeuser as HS, k_wald as KW, k_boden as KB, k_bahn as KA, k_haeuser as KH
import v_dschungel_fels as DF, v_dschungel_gruen as DG, v_dschungel_bauten as DB, v_dschungel_pyramide as DP

N, TP, INK = KB.N, 32, (30, 24, 22)
t_ = lambda L: [tuple(int(v) for v in q) for q in L]
S, H, G, M, E = t_(DF.STEIN), t_(DB.PLANKE), t_(DB.GOLDSAND), t_(DF.MOOS), t_(DF.ERDE)
B = [(232, 204, 128), (206, 170, 90), (170, 132, 62), (126, 92, 42), (80, 56, 28), (48, 34, 20)]
SCH = (10, 8, 10, 90)
KATALOG = {}


def ding(b, h, ax, ay):
    """Zeichner fn(d, im, rnd, seed, **wahl) auf einem Blatt b x h, Fuß bei (ax, ay) -> Baustein"""
    def deko(fn):
        @functools.lru_cache(600)
        def bild(seed, wahl):
            im = Image.new("RGBA", (b, h), (0, 0, 0, 0)); fn(ImageDraw.Draw(im), im, N.rnd(seed * 37 + 5), seed, **dict(wahl)); return im
        def setze(base, top, x, y, seed=0, hinten=False, **wahl):
            if not (-b < x < base.width + b and -h < y < base.height + h): return
            im = bild(int(seed), tuple(sorted(wahl.items()))); x, y = int(x) - ax, int(y) - ay
            if hinten and ay > 26: KW._rand(top, im.crop((0, 0, b, ay - 12)), x, y); KW._rand(base, im.crop((0, ay - 12, b, h)), x, y + ay - 12)
            else: KW._rand(base, im, x, y)
        KATALOG[fn.__name__.replace("_um", ".um").strip("_")] = setze; return setze
    return deko


def moos(im, s, ab=.58, unten=0):
    a = np.array(im); h, w = a.shape[:2]; X, Y = np.meshgrid(np.arange(w), np.arange(h)); m = (a[..., 3] == 255) & (N.fbm(X + s * 77, Y, 13, 3, 2) > ab) & (Y >= unten); a[m, :3] = np.array(M, np.uint8)[np.clip((N.hash2(X // 2, Y // 2, s) * 3 + 1).astype(int), 0, 4)][m]; im.paste(Image.fromarray(a))


@ding(40, 70, 16, 62)
def fackel(d, im, r, s):
    d.polygon([(22, 60), (38, 66), (34, 70), (10, 66)], fill=SCH); d.polygon([(6, 62), (9, 42), (23, 42), (26, 62)], fill=S[2], outline=INK); d.polygon([(8, 61), (11, 43), (15, 43), (13, 61)], fill=S[0]); d.rectangle([5, 58, 27, 64], fill=S[1], outline=INK); d.line([(10, 52), (22, 52)], fill=S[4])
    d.pieslice([3, 28, 29, 48], 0, 180, fill=(150, 98, 48), outline=INK); d.line([(5, 38), (27, 38)], fill=(226, 168, 90), width=2)
    for i, (f, b, h) in enumerate((((214, 78, 28), 10, 28), ((250, 146, 40), 7, 21), ((255, 226, 120), 4, 13))): d.polygon([(16 - b, 37), (16 - b * .8, 37 - h * .5), (16 - 2 + s % 3, 37 - h), (16 + b * .7, 37 - h * .55), (16 + b, 37)], fill=f)


@ding(48, 92, 16, 84)
def laterne(d, im, r, s):
    d.polygon([(18, 82), (46, 90), (40, 92), (12, 87)], fill=SCH); d.ellipse([8, 79, 24, 88], fill=S[3], outline=INK); d.ellipse([10, 79, 20, 84], fill=S[1])
    d.rectangle([14, 26, 18, 83], fill=B[2], outline=B[5]); d.line([(15, 27), (15, 82)], fill=B[0]); [d.line([(13, y), (19, y)], fill=B[4]) for y in range(36, 82, 11)]
    d.polygon([(4, 24), (16, 10), (28, 24)], fill=H[2], outline=INK); d.line([(6, 22), (16, 11)], fill=H[0]); [d.line([(16, 11), (q, 24)], fill=H[4]) for q in (10, 16, 22)]; d.rectangle([9, 24, 23, 40], fill=(255, 206, 104), outline=INK); d.rectangle([11, 26, 15, 38], fill=(255, 244, 196)); d.line([(16, 24), (16, 40)], fill=B[4]); d.line([(9, 32), (23, 32)], fill=B[4]); d.rectangle([7, 40, 25, 43], fill=B[3], outline=INK)


@ding(44, 96, 20, 86)
def saeule(d, im, r, s, hoch=0):
    h = hoch or 34 + s * 13 % 34; bruch = h < 60; d.polygon([(26, 84), (44, 92), (38, 96), (10, 90)], fill=SCH); d.rectangle([6, 80, 34, 88], fill=S[2], outline=INK); d.line([(7, 81), (33, 81)], fill=S[0]); y = 80 - h
    d.rectangle([10, y, 30, 80], fill=G[2], outline=INK); [d.rectangle([10 + q, y + 1, 10 + q + 2, 79], fill=G[c]) for q, c in ((2, 0), (6, 1), (12, 3), (16, 4))]; [d.line([(10, q), (30, q)], fill=G[5]) for q in range(80 - 17, int(y), -17)]
    if bruch: d.polygon([(10, y), (14, y - 7), (19, y - 2), (24, y - 9), (30, y), (30, y + 4), (10, y + 4)], fill=G[1], outline=INK)
    else: d.polygon([(4, y - 10), (36, y - 10), (30, y + 2), (10, y + 2)], fill=G[1], outline=INK); d.rectangle([3, y - 14, 37, y - 9], fill=G[0], outline=INK); [d.line([(q, y - 8), (20 + (q - 20) * .7, y + 1)], fill=(206, 92, 60) if q % 3 else (66, 128, 150)) for q in range(7, 35, 4)]
    moos(im, s, .56)


@ding(110, 50, 54, 38)
def saeule_um(d, im, r, s):
    d.polygon([(8, 40), (100, 34), (108, 42), (20, 50)], fill=SCH)
    for i in range(3 + s % 2): x, y = 6 + i * 26, 14 + (i * 5 + s) % 7; d.rectangle([x + 6, y, x + 24, y + 20], fill=G[2], outline=INK); d.rectangle([x + 6, y + 2, x + 24, y + 6], fill=G[0]); d.rectangle([x + 6, y + 14, x + 24, y + 18], fill=G[4]); d.ellipse([x, y, x + 12, y + 20], fill=G[1], outline=INK); d.ellipse([x + 3, y + 5, x + 9, y + 14], fill=G[3])
    moos(im, s, .57)


@ding(44, 82, 20, 74)
def stele(d, im, r, s):
    """bemalter Pfahl mit drei Gesichtern"""
    d.polygon([(26, 72), (44, 79), (38, 82), (10, 78)], fill=SCH); f = [(196, 74, 48), (58, 130, 132), (232, 176, 62)]
    for i in range(3):
        y, c = 54 - i * 20, f[(i + s) % 3]; d.rectangle([9, y, 31, y + 20], fill=H[2], outline=INK); d.rectangle([10, y + 1, 13, y + 19], fill=H[0]); d.rectangle([9, y, 31, y + 4], fill=c, outline=INK); d.ellipse([12, y + 6, 18, y + 12], fill=(250, 240, 210), outline=INK); d.ellipse([22, y + 6, 28, y + 12], fill=(250, 240, 210), outline=INK); d.point([(15, y + 9), (25, y + 9)], fill=INK); d.rectangle([13, y + 14, 27, y + 17], fill=INK); [d.rectangle([q, y + 14, q + 2, y + 16], fill=(250, 240, 210)) for q in (14, 18, 22, 25)]
    d.polygon([(9, 14), (0, 8), (9, 22)], fill=f[s % 3], outline=INK); d.polygon([(31, 14), (40, 8), (31, 22)], fill=f[s % 3], outline=INK); d.polygon([(10, 14), (14, 5), (18, 12), (20, 2), (23, 12), (27, 5), (30, 14)], fill=f[(s + 1) % 3], outline=INK)


@ding(74, 72, 34, 62)
def kopf(d, im, r, s):
    """halb versunkener Steinkopf"""
    d.polygon([(50, 58), (74, 64), (62, 72), (16, 70)], fill=SCH); d.polygon([(6, 62), (4, 34), (10, 14), (24, 5), (46, 5), (60, 15), (65, 36), (62, 62)], fill=S[2], outline=INK); d.polygon([(8, 60), (6, 34), (12, 16), (24, 7), (34, 7), (22, 18), (18, 40), (20, 60)], fill=S[0]); d.polygon([(50, 10), (60, 18), (63, 36), (60, 60), (50, 60), (54, 36)], fill=S[4])
    d.rectangle([7, 18, 62, 24], fill=S[3], outline=INK); [d.rectangle([q, 19, q + 4, 23], fill=G[1]) for q in range(11, 58, 9)]
    for x in (17, 40): d.polygon([(x, 31), (x + 12, 30), (x + 12, 37), (x, 38)], fill=INK); d.ellipse([x + 3, 31, x + 9, 37], fill=(252, 196, 74)); d.line([(x - 1, 29), (x + 13, 28)], fill=S[4], width=2)
    d.polygon([(30, 34), (38, 34), (41, 47), (27, 47)], fill=S[1], outline=S[4]); d.rectangle([20, 51, 49, 57], fill=S[5], outline=INK); [d.rectangle([q, 52, q + 4, 55], fill=S[0]) for q in range(22, 47, 6)]; moos(im, s, .55)


@ding(56, 76, 26, 71)
def schakal(d, im, r, s): im.alpha_composite(DP._waechter_bild(0))


@ding(48, 62, 22, 54)
def katze(d, im, r, s):
    d.polygon([(32, 52), (48, 58), (42, 62), (10, 59)], fill=SCH); d.rectangle([4, 44, 38, 56], fill=G[2], outline=INK); d.rectangle([4, 44, 38, 47], fill=G[0], outline=INK); K_ = [(70, 118, 124), (46, 88, 98), (28, 60, 72)]
    d.polygon([(12, 44), (11, 30), (15, 22), (27, 22), (31, 30), (31, 44)], fill=K_[1], outline=INK); d.polygon([(13, 43), (12, 30), (16, 23), (20, 23), (18, 43)], fill=K_[0]); d.polygon([(14, 22), (13, 9), (17, 13), (25, 13), (29, 9), (28, 22)], fill=K_[1], outline=INK); d.point([(18, 17), (24, 17)], fill=(255, 220, 90)); d.rectangle([13, 23, 29, 26], fill=(240, 186, 66), outline=(140, 88, 26)); d.arc([26, 32, 42, 46], 270, 90, fill=K_[2], width=3)


@ding(66, 48, 30, 38)
def amphoren(d, im, r, s):
    for i, (x, y, g) in enumerate(((12, 34, 1.0), (30, 40, 1.15), (47, 33, .9))[:2 + s % 2]):
        f = [((214, 124, 78), (176, 88, 54), (122, 56, 36)), ((226, 186, 126), (192, 148, 88), (136, 100, 56)), ((104, 146, 150), (70, 110, 118), (44, 76, 86))][(i + s) % 3]; b, h = 9 * g, 26 * g; d.ellipse([x - 4, y - 4, x + 20, y + 6], fill=SCH); d.polygon([(x - 4, y + 2), (x - b, y - h * .55), (x - b * .6, y - h * .85), (x + b * .6, y - h * .85), (x + b, y - h * .55), (x + 4, y + 2)], fill=f[1], outline=INK); d.polygon([(x - 3, y), (x - b + 2, y - h * .55), (x - b * .4, y - h * .8), (x - 1, y - h * .5)], fill=f[0]); d.line([(x - b + 1, y - h * .5), (x + b - 1, y - h * .5)], fill=(248, 232, 196)); d.ellipse([x - b * .6, y - h - 1, x + b * .6, y - h * .78], fill=f[0], outline=INK); d.ellipse([x - b * .35, y - h, x + b * .35, y - h * .85], fill=INK); d.arc([x - b - 3, y - h * .9, x - b * .3, y - h * .4], 90, 270, fill=f[2], width=2)


def _kiste(d, x, y, b, h, s):
    d.polygon([(x + b, y - h + 6), (x + b + 10, y + 1), (x + b + 6, y + 6), (x, y + 4)], fill=SCH); d.rectangle([x, y - h, x + b, y], fill=H[2], outline=INK); d.rectangle([x, y - h, x + b, y - h + 8], fill=H[1], outline=INK); [d.line([(x + 1, q), (x + b - 1, q)], fill=H[4]) for q in range(y - h + 13, y, 6)]; d.rectangle([x + 1, y - h + 9, x + 4, y - 1], fill=H[0]); d.rectangle([x + b - 4, y - h + 9, x + b - 1, y - 1], fill=H[3]); d.line([(x + 5, y - 2), (x + b - 5, y - h + 10)], fill=H[4], width=2)


@ding(84, 66, 38, 56)
def kisten(d, im, r, s):
    _kiste(d, 6, 54, 28, 30, s); _kiste(d, 40, 57, 24, 26, s)
    if s % 3: _kiste(d, 16, 30, 24, 22, s)
    if s % 2: d.ellipse([44, 24, 60, 38], fill=(212, 184, 126), outline=INK); d.ellipse([49, 28, 55, 34], fill=H[4]); d.arc([46, 26, 58, 36], 0, 300, fill=(150, 116, 66))
    else: d.polygon([(42, 32), (48, 22), (60, 22), (63, 32)], fill=(150, 160, 96), outline=INK); d.line([(44, 28), (62, 28)], fill=(100, 110, 60))


@ding(64, 50, 28, 42)
def fass(d, im, r, s):
    for x, y in ((14, 38), (36, 42))[:1 + s % 2]:
        d.ellipse([x - 2, y - 6, x + 24, y + 6], fill=SCH); d.polygon([(x - 9, y - 26), (x - 11, y - 12), (x - 9, y), (x + 9, y), (x + 11, y - 12), (x + 9, y - 26)], fill=H[2], outline=INK); d.rectangle([x - 8, y - 24, x - 4, y - 1], fill=H[0]); [d.line([(x - 10, q), (x + 10, q)], fill=(84, 88, 92), width=2) for q in (y - 19, y - 6)]; d.ellipse([x - 9, y - 31, x + 9, y - 21], fill=H[1], outline=INK); d.ellipse([x - 6, y - 29, x + 6, y - 23], fill=(46, 104, 122) if s % 3 else H[3])


@ding(76, 48, 34, 38)
def trommeln(d, im, r, s):
    for x, y, g, f in ((14, 34, 1.0, (188, 66, 46)), (36, 39, 1.25, (58, 122, 120)), (57, 34, .9, (226, 168, 58))): b, h = 9 * g, 20 * g; d.ellipse([x - 4, y - 6, x + b + 10, y + 6], fill=SCH); d.polygon([(x - b, y - h), (x - b * .6, y), (x + b * .6, y), (x + b, y - h)], fill=f, outline=INK); [d.line([(x + q * b, y - h + 3), (x + (q + .3) * b * .7, y - 3)], fill=(246, 230, 190)) for q in (-.8, -.4, 0, .4)]; d.ellipse([x - b, y - h - 5, x + b, y - h + 5], fill=(248, 234, 204), outline=INK); d.ellipse([x - b * .5, y - h - 3, x + b * .5, y - h + 2], fill=(226, 202, 158))


@ding(76, 84, 36, 76)
def schild(d, im, r, s, zeichen="info", seite="r"):
    d.polygon([(42, 74), (66, 81), (60, 84), (30, 80)], fill=SCH); d.rectangle([34, 22, 38, 76], fill=B[2], outline=B[5]); d.line([(35, 23), (35, 75)], fill=B[0]); [d.line([(33, y), (39, y)], fill=B[4]) for y in range(34, 74, 12)]; d.ellipse([28, 72, 44, 80], fill=S[3], outline=INK)
    zz = zeichen.split("+")
    for i, z in enumerate(zz[:2]):
        y = 24 + i * 25; q = 1 if (seite == "r") != bool(i) else -1; d.polygon([(36 - q * 22, y - 10), (36 + q * 22, y - 10), (36 + q * 33, y), (36 + q * 22, y + 10), (36 - q * 22, y + 10)], fill=H[2], outline=INK); d.line([(36 - 20, y - 8), (36 + 20, y - 8)], fill=H[0]); d.line([(36 - 20, y + 5), (36 + 20, y + 5)], fill=H[4]); DB.schildchen(d, 36 - q * 10, y, z, 8); d.polygon([(36 + q * 12, y - 4), (36 + q * 22, y), (36 + q * 12, y + 4)], fill=(250, 236, 200))


@ding(96, 64, 44, 52)
def karren(d, im, r, s):
    d.polygon([(20, 52), (86, 48), (94, 56), (24, 62)], fill=SCH); d.polygon([(10, 26), (74, 26), (68, 44), (16, 44)], fill=H[2], outline=INK); [d.line([(12 + (y - 26) // 3, y), (72 - (y - 26) // 3, y)], fill=H[4]) for y in (31, 37)]; d.line([(74, 30), (94, 24)], fill=H[3], width=4)
    for x in (24, 60): d.ellipse([x - 11, 34, x + 11, 56], fill=H[4], outline=INK); d.ellipse([x - 8, 37, x + 8, 53], fill=H[1], outline=H[5]); [d.line([(x, 45), (x + 8 * math.cos(w), 45 + 8 * math.sin(w))], fill=H[4]) for w in np.arange(0, 6.28, 1.047)]; d.ellipse([x - 2, 43, x + 2, 47], fill=INK)
    for i in range(26): x, y = 15 + r.random() * 53, 24 - r.random() * 12 * (1 - abs(i % 13 - 6) / 9); f = ((236, 170, 48), (206, 66, 48), (118, 164, 58), (240, 210, 80))[i % 4]; d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=f, outline=tuple(int(c * .55) for c in f)); d.point((x - 1, y - 2), fill=(255, 250, 220))


@ding(60, 48, 26, 38)
def frosch(d, im, r, s):
    """Steinfrosch als Luftbefeuchter: speit feinen Nebel"""
    d.ellipse([12, 28, 54, 46], fill=SCH); d.ellipse([6, 28, 44, 44], fill=S[3], outline=INK); d.ellipse([10, 30, 40, 40], fill=(66, 150, 164)); d.polygon([(12, 32), (10, 20), (18, 12), (32, 12), (39, 20), (37, 32)], fill=(96, 138, 82), outline=INK); d.polygon([(14, 30), (12, 21), (19, 14), (24, 14), (20, 30)], fill=(138, 176, 104))
    for x in (17, 32): d.ellipse([x - 4, 7, x + 4, 16], fill=(116, 156, 92), outline=INK); d.ellipse([x - 2, 9, x + 2, 13], fill=(246, 200, 70)); d.point((x, 11), fill=INK)
    d.line([(18, 23), (32, 23)], fill=INK); [d.ellipse([36 + q * 5, 16 - q * 3, 42 + q * 6, 22 - q * 2], fill=(232, 248, 250, 150 - q * 30)) for q in range(3)]


@ding(60, 56, 28, 44)
def feuerstelle(d, im, r, s):
    d.ellipse([6, 28, 52, 52], fill=E[5]); [d.ellipse([28 + 20 * math.cos(w) - 5, 39 + 10 * math.sin(w) - 4, 28 + 20 * math.cos(w) + 5, 39 + 10 * math.sin(w) + 4], fill=S[1 + int(w * 3) % 3], outline=INK) for w in np.arange(0, 6.28, .62)]; d.line([(17, 42), (39, 34)], fill=H[4], width=5); d.line([(18, 34), (38, 43)], fill=H[3], width=5)
    for f, b, h in (((214, 78, 28), 9, 26), ((250, 146, 40), 6, 18), ((255, 226, 120), 3, 10)): d.polygon([(28 - b, 40), (28 - b * .7, 40 - h * .5), (28 + s % 3 - 1, 40 - h), (28 + b * .7, 40 - h * .5), (28 + b, 40)], fill=f)


@ding(130, 106, 60, 90)
def zelt(d, im, r, s):
    T = [((222, 206, 160), (196, 176, 126), (154, 134, 90), (108, 92, 60)), ((176, 178, 130), (142, 146, 98), (106, 112, 72), (72, 78, 50))][s % 2]
    d.polygon([(100, 76), (128, 90), (112, 104), (16, 100)], fill=SCH); d.polygon([(8, 90), (34, 30), (92, 16), (112, 74), (60, 92)], fill=T[1], outline=INK); d.polygon([(34, 30), (92, 16), (112, 74), (62, 90)], fill=T[0], outline=INK); d.polygon([(8, 90), (34, 30), (62, 90)], fill=T[2], outline=INK); d.polygon([(24, 90), (34, 42), (46, 90)], fill=(38, 28, 24)); d.polygon([(24, 90), (34, 42), (30, 90)], fill=T[1], outline=INK); d.polygon([(27, 90), (34, 64), (41, 90)], fill=(188, 104, 44))
    [d.line([(34 + (92 - 34) * q, 30 - 14 * q), (62 + 50 * q, 90 - 16 * q)], fill=T[1]) for q in (.33, .66)]; d.line([(34, 30), (4, 98)], fill=(226, 214, 180)); d.line([(92, 16), (124, 82)], fill=(226, 214, 180)); d.line([(34, 30), (34, 22)], fill=H[3], width=3); d.rectangle([72, 42, 88, 54], fill=T[2], outline=T[3])


@ding(124, 78, 58, 64)
def grill(d, im, r, s):
    """gemauerte Grillstation mit Rost, Spießen und Glut"""
    d.polygon([(104, 50), (124, 58), (116, 74), (14, 74)], fill=SCH); d.rectangle([6, 34, 108, 66], fill=S[3], outline=INK); [d.rectangle([6 + i * 17 + (j % 2) * 8, 38 + j * 9, min(107, 22 + i * 17 + (j % 2) * 8), 46 + j * 9], fill=S[1 + (i + j) % 3], outline=S[5]) for j in range(3) for i in range(6 - j % 2)]
    d.rectangle([4, 22, 110, 38], fill=S[1], outline=INK); d.rectangle([12, 24, 76, 36], fill=(66, 26, 18), outline=INK); [d.rectangle([x, y, x + 2, y + 1], fill=((255, 176, 60), (240, 100, 36), (255, 226, 130))[(x + y) % 3]) for x in range(14, 74, 5) for y in range(26, 35, 4)]; [d.line([(x, 24), (x, 36)], fill=(110, 112, 116)) for x in range(16, 76, 5)]
    for i in range(6): x = 18 + i * 10; d.line([(x, 20), (x, 40)], fill=(214, 190, 140)); [d.rectangle([x - 2, y, x + 2, y + 4], fill=((150, 78, 44), (206, 66, 48), (118, 158, 58))[(i + y) % 3], outline=(70, 36, 22)) for y in (24, 29, 34)]
    d.rectangle([82, 24, 104, 36], fill=H[1], outline=INK); d.ellipse([84, 25, 94, 33], fill=(232, 180, 62), outline=INK); d.ellipse([94, 27, 103, 35], fill=(206, 66, 48), outline=INK); d.rectangle([82, 2, 102, 24], fill=S[2], outline=INK); d.rectangle([80, 0, 104, 5], fill=S[0], outline=INK); [d.line([(83, y), (101, y)], fill=S[4]) for y in (10, 16, 21)]


@ding(150, 60, 72, 46)
def buffet(d, im, r, s):
    """langer Bambustresen mit Schalen und ganzen Früchten"""
    d.polygon([(132, 34), (148, 42), (140, 56), (14, 56)], fill=SCH); d.rectangle([6, 28, 134, 48], fill=B[2], outline=INK); [d.line([(x, 29), (x, 47)], fill=B[3 + x % 2]) for x in range(8, 134, 5)]; d.rectangle([3, 14, 137, 30], fill=H[1], outline=INK); d.line([(4, 15), (136, 15)], fill=H[0]); d.line([(4, 29), (136, 29)], fill=H[4])
    for i, x in enumerate(range(12, 130, 17)):
        f = ((236, 170, 48), (206, 66, 48), (118, 164, 58), (250, 236, 200), (160, 86, 44), (240, 214, 80), (190, 90, 150))[(i + s) % 7]; d.ellipse([x - 8, 15, x + 8, 28], fill=(246, 240, 224) if i % 2 else (112, 74, 44), outline=INK); d.ellipse([x - 6, 14, x + 6, 24], fill=f, outline=tuple(int(c * .6) for c in f)); d.ellipse([x - 4, 15, x, 18], fill=tuple(min(255, c + 40) for c in f))
    d.polygon([(60, 14), (64, 2), (68, 8), (72, 0), (74, 9), (80, 3), (82, 14)], fill=M[1], outline=M[4]); d.ellipse([62, 8, 80, 26], fill=(222, 160, 54), outline=INK)


@ding(72, 64, 34, 52)
def tisch(d, im, r, s, schirm=0):
    d.ellipse([10, 30, 66, 60], fill=SCH)
    for w in np.arange(.4, 6.6, 1.57): x, y = 34 + 25 * math.cos(w), 40 + 15 * math.sin(w); d.ellipse([x - 7, y - 5, x + 7, y + 7], fill=H[4], outline=INK); d.ellipse([x - 7, y - 7, x + 7, y + 4], fill=(196, 84, 56) if s % 2 else (74, 132, 120), outline=INK)
    d.ellipse([18, 28, 50, 52], fill=H[4], outline=INK); d.ellipse([18, 25, 50, 48], fill=B[1], outline=INK); d.ellipse([21, 27, 47, 45], fill=B[0]); [d.ellipse([x - 4, y - 3, x + 4, y + 3], fill=(250, 244, 226), outline=(160, 140, 110)) for x, y in ((27, 33), (41, 33), (30, 41), (40, 40))]; d.rectangle([32, 32, 36, 38], fill=(206, 66, 48), outline=INK)


@ding(56, 44, 26, 34)
def truhe(d, im, r, s):
    d.polygon([(42, 28), (56, 34), (50, 42), (10, 42)], fill=SCH); d.rectangle([6, 20, 44, 38], fill=H[3], outline=INK); d.rectangle([6, 26, 44, 29], fill=(222, 170, 62), outline=INK); d.polygon([(6, 20), (9, 5), (41, 5), (44, 20)], fill=H[4], outline=INK); d.line([(10, 7), (40, 7)], fill=H[1]); d.ellipse([9, 13, 41, 25], fill=(240, 190, 62), outline=(140, 90, 26)); [d.rectangle([x, y, x + 2, y + 1], fill=((255, 244, 180), (220, 60, 60), (70, 170, 190))[(x * 7 + y) % 3]) for x in range(12, 40, 5) for y in range(15, 23, 3)]; d.rectangle([22, 25, 28, 32], fill=(250, 214, 110), outline=INK)


@ding(190, 130, 92, 110)
def grabung(d, im, r, s):
    """Ausgrabung: Grube mit Schnurraster, Saurierskelett, Kellen und Eimer (flach)"""
    d.polygon([(8, 26), (176, 10), (186, 104), (22, 122)], fill=E[3], outline=INK); d.polygon([(14, 36), (174, 20), (182, 102), (26, 118)], fill=G[3]); d.polygon([(14, 36), (174, 20), (176, 30), (18, 47)], fill=E[2]); rnd = r
    for _ in range(260): x, y = 24 + rnd.random() * 148, 44 + rnd.random() * 62; d.point((x, y), fill=G[int(rnd.integers(1, 6))])
    K_ = (248, 240, 214); O = (120, 92, 56); W = [(52 + t * 96, 74 - 20 * math.sin(t * 3.0) + t * 8) for t in np.linspace(0, 1, 18)]
    for i, (x, y) in enumerate(W): d.ellipse([x - 4, y - 3, x + 4, y + 4], fill=K_, outline=O)
    for i in range(4, 12): x, y = W[i]; l = 20 - abs(i - 8) * 3; d.line([(x, y), (x - 5, y + l * .6), (x - 1, y + l)], fill=K_, width=2); d.line([(x, y), (x - 6, y - l * .5), (x - 3, y - l * .8)], fill=K_, width=2)
    d.polygon([(26, 70), (34, 60), (50, 62), (56, 72), (46, 80), (30, 82)], fill=K_, outline=O); d.ellipse([38, 66, 44, 72], fill=O); d.line([(30, 78), (48, 76)], fill=O); [d.line([(q, 77), (q, 80)], fill=O) for q in range(31, 48, 3)]
    for x, y, a in ((84, 88, .9), (112, 86, .6)): d.line([(x, y - 18), (x + 6, y), (x + 14 * a, y + 14)], fill=K_, width=3); d.line([(x + 14 * a, y + 14), (x + 22 * a, y + 13)], fill=K_, width=2)
    for q in (.2, .4, .6, .8): d.line([(14 + 160 * q, 36 - 16 * q), (26 + 156 * q, 118 - 16 * q)], fill=(238, 230, 206)); d.line([(14 + 12 * q, 36 + 82 * q), (174 + 8 * q, 20 + 82 * q)], fill=(238, 230, 206))
    for x, y in ((8, 26), (176, 10), (186, 104), (22, 122)): d.rectangle([x - 2, y - 12, x + 2, y + 3], fill=H[1], outline=INK)
    d.rectangle([150, 84, 164, 98], fill=(92, 134, 156), outline=INK); d.ellipse([149, 80, 165, 88], fill=E[3], outline=INK); d.line([(140, 104), (150, 98)], fill=H[1], width=3); d.polygon([(132, 106), (140, 101), (142, 106)], fill=(190, 194, 198), outline=INK)


@ding(80, 104, 38, 92)
def idol(d, im, r, s):
    """goldene Figur in einer Felsnische"""
    d.polygon([(66, 80), (80, 92), (66, 102), (10, 98)], fill=SCH); d.polygon([(4, 94), (6, 40), (16, 14), (38, 4), (60, 14), (70, 40), (72, 94)], fill=S[2], outline=INK); d.polygon([(7, 92), (9, 40), (18, 17), (30, 9), (20, 30), (16, 92)], fill=S[0]); d.polygon([(18, 94), (18, 44), (26, 24), (38, 18), (50, 24), (58, 44), (58, 94)], fill=(28, 20, 18), outline=INK); d.ellipse([20, 30, 56, 88], fill=(96, 58, 24)); A = ((255, 236, 150), (238, 180, 62), (170, 112, 32))
    d.rectangle([24, 80, 52, 94], fill=S[1], outline=INK); d.polygon([(28, 80), (30, 58), (46, 58), (48, 80)], fill=A[1], outline=INK); d.polygon([(30, 79), (32, 59), (36, 59), (34, 79)], fill=A[0]); d.ellipse([28, 38, 48, 60], fill=A[1], outline=INK); d.ellipse([30, 40, 38, 54], fill=A[0]); [d.ellipse([x, 46, x + 5, 51], fill=(40, 150, 120), outline=INK) for x in (32, 41)]; d.rectangle([34, 54, 43, 56], fill=A[2]); d.polygon([(28, 42), (24, 30), (32, 36), (38, 26), (44, 36), (52, 30), (48, 42)], fill=A[1], outline=INK); d.line([(28, 66), (24, 74), (32, 76)], fill=A[1], width=3); d.line([(48, 66), (52, 74), (44, 76)], fill=A[2], width=3); moos(im, s, .60)


@ding(104, 50, 50, 40)
def wurzel(d, im, r, s):
    for i in range(6):
        x = 50 + (i - 2.5) * 8; e = 50 + (i - 2.5) * 34 + r.integers(-8, 8); P = [(50 + (e - 50) * t + 5 * math.sin(t * 5 + i), 14 + 26 * t ** .7) for t in np.linspace(0, 1, 10)]
        for j, (a, b) in enumerate(zip(P, P[1:])): w = max(2, int(9 * (1 - j / 10))); d.line([(a[0] + 3, a[1] + 4), (b[0] + 3, b[1] + 4)], fill=SCH, width=w); d.line([a, b], fill=E[4], width=w + 2); d.line([a, b], fill=E[2], width=w); d.line([(a[0] - 1, a[1] - 1), (b[0] - 1, b[1] - 1)], fill=E[0], width=max(1, w // 3))
    moos(im, s, .62)


@ding(130, 60, 62, 46)
def haengematte(d, im, r, s):
    for x in (10, 114): d.rectangle([x - 3, 6, x + 3, 48], fill=B[2], outline=INK); d.line([(x - 2, 7), (x - 2, 47)], fill=B[0])
    P = [(12 + 100 * t, 18 + 22 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 12)]; d.ellipse([22, 42, 104, 56], fill=SCH); d.polygon(P + [(p[0], p[1] - 9 * math.sin(math.pi * i / 11)) for i, p in list(enumerate(P))[::-1]], fill=(214, 92, 60), outline=INK); [d.line([P[i], (P[i][0], P[i][1] - 9 * math.sin(math.pi * i / 11))], fill=(250, 226, 170), width=2) for i in range(2, 11, 2)]


@ding(60, 120, 24, 110)
def funkmast(d, im, r, s):
    d.line([(24, 110), (56, 118)], fill=SCH, width=4); d.line([(12, 110), (24, 20)], fill=INK, width=4); d.line([(36, 110), (24, 20)], fill=INK, width=4); d.line([(12, 110), (24, 20)], fill=(170, 172, 168), width=2); d.line([(36, 110), (24, 20)], fill=(130, 134, 132), width=2)
    for i in range(6): y = 104 - i * 14; b = 12 * (y - 20) / 90; d.line([(24 - b, y), (24 + b, y)], fill=(150, 152, 150)); d.line([(24 - b, y), (24 + b * .84, y - 14)], fill=(110, 114, 112))
    d.line([(24, 20), (24, 4)], fill=INK, width=2); d.ellipse([28, 30, 50, 48], fill=(230, 230, 224), outline=INK); d.ellipse([33, 33, 48, 45], fill=(196, 198, 194)); d.line([(40, 39), (52, 32)], fill=INK); d.ellipse([21, 1, 27, 7], fill=(230, 74, 54), outline=INK)


@ding(96, 74, 44, 60)
def schlange(d, im, r, s):
    """steinerne Schlange, windet sich aus dem Boden"""
    P = [(10, 62), (16, 44), (30, 38), (42, 48), (54, 58), (68, 52), (72, 34), (66, 20)]; d.line([(p[0] + 7, p[1] + 5) for p in P[:-2]], fill=SCH, width=14, joint="curve")
    for w, f in ((17, INK), (15, S[3]), (9, (92, 140, 104)), (4, (142, 184, 128))): d.line(P, fill=f, width=w, joint="curve")
    for i in range(0, 7): a, b = P[i], P[i + 1]; d.line([((a[0] + b[0]) / 2 - 5, (a[1] + b[1]) / 2 - 4), ((a[0] + b[0]) / 2 + 5, (a[1] + b[1]) / 2 + 4)], fill=(224, 172, 62), width=3)
    d.polygon([(56, 22), (58, 8), (68, 3), (82, 8), (92, 16), (80, 22), (90, 26), (72, 30)], fill=(92, 140, 104), outline=INK); d.polygon([(60, 18), (62, 9), (70, 6), (76, 9), (66, 14)], fill=(150, 192, 132)); d.ellipse([70, 9, 76, 15], fill=(255, 210, 80), outline=INK); d.line([(82, 20), (94, 21)], fill=(206, 60, 48), width=2); moos(im, s, .66)


@ding(110, 62, 54, 50)
def teppich(d, im, r, s):
    """ausgebreitete Karte der Forscher mit Kompass auf einem Klapptisch"""
    d.polygon([(96, 30), (108, 40), (98, 58), (12, 58)], fill=SCH); d.rectangle([10, 34, 14, 52], fill=H[4]); d.rectangle([90, 32, 94, 50], fill=H[4]); d.polygon([(6, 18), (90, 14), (100, 34), (14, 40)], fill=H[2], outline=INK); d.polygon([(16, 19), (78, 16), (86, 32), (22, 36)], fill=(240, 226, 184), outline=H[4]); d.line([(26, 30), (38, 24), (50, 29), (64, 21), (76, 26)], fill=(196, 66, 48), width=2); d.polygon([(30, 22), (40, 20), (44, 24), (34, 26)], fill=(120, 164, 96)); d.polygon([(58, 26), (68, 26), (66, 31), (56, 31)], fill=(98, 158, 186)); d.line([(72, 20), (78, 26)], fill=(196, 40, 40), width=2); d.line([(78, 20), (72, 26)], fill=(196, 40, 40), width=2); d.ellipse([82, 16, 94, 26], fill=(222, 170, 62), outline=INK); d.ellipse([84, 18, 92, 24], fill=(250, 246, 230)); d.line([(88, 19), (89, 23)], fill=(206, 50, 40))


@ding(40, 74, 18, 66)
def notfall(d, im, r, s, art="herz"):
    """Bambuspfosten mit Kasten: Defibrillator (grün, Herz) oder Blutstiller (rot, Tropfen)"""
    d.polygon([(22, 64), (40, 70), (34, 73), (12, 69)], fill=SCH); d.rectangle([16, 30, 20, 66], fill=B[2], outline=B[5]); d.line([(17, 31), (17, 65)], fill=B[0]); f = (34, 140, 82) if art == "herz" else (196, 52, 44); d.polygon([(2, 12), (18, 2), (34, 12)], fill=H[2], outline=INK); d.line([(4, 11), (18, 3)], fill=H[0]); d.rectangle([5, 12, 31, 38], fill=f, outline=INK); d.rectangle([7, 14, 29, 36], outline=(250, 250, 244))
    if art == "herz": d.polygon([(18, 33), (9, 23), (11, 17), (16, 17), (18, 20), (20, 17), (25, 17), (27, 23)], fill=(250, 250, 244)); d.line([(19, 18), (15, 25), (20, 25), (17, 32)], fill=f, width=2)
    else: d.polygon([(18, 16), (25, 27), (23, 33), (13, 33), (11, 27)], fill=(250, 250, 244))


# ---------------------------------------------------------------- Wegränder
MISCH = dict(fackel=3, saeule=3, amphoren=2.4, kisten=2, stele=1.8, schild=1.5, frosch=1.5, fass=1.6, katze=1.1, schakal=1.0, trommeln=.8, karren=.7, kopf=1.0, schlange=.8, wurzel=1.0, truhe=.4, **{"saeule.um": 1.3})          # Anteile
BREIT = {"saeule.um": 46, "karren": 40, "kisten": 32, "kopf": 34, "wurzel": 40, "schlange": 38, "trommeln": 32, "amphoren": 28}
ZEICHEN = (("info", 335, 194), ("wc", 363, 201), ("wc", 289, 202), ("wc", 392, 130), ("wc", 265, 148), ("wc", 333, 104), ("kreuz", 381, 192), ("essen", 294, 189), ("kaffee", 277, 133), ("bahn", 323, 92), ("bahn", 420, 190), ("gondel", 306, 150))


@functools.lru_cache(None)
def randdinge():
    import render as R
    D = DG.naehe(); weg, haus, was, gr, zone = (D[k] for k in ("weg", "haus", "wasser", "graben", "zone")); m = (weg >= 14) & (weg <= 26) & (haus > 16) & (was > 26) & (gr > 24) & (zone > 34); ys, xs = np.nonzero(m); X, Y = DG.X0 + xs * 4 + 2, DG.Y0 + ys * 4 + 2; o = np.argsort(N.hash2(X, Y, 71)); out = []; belegt = [(x * TP, y * TP, 40) for r, n, x, y, _ in R.regeln() if F.bereich_von(x, y) == "dschungel"] + [(t["feld"][0] * TP + 16, t["feld"][1] * TP + 16, 60) for t in K.tueren()] + [(x * TP, y * TP, r * TP) for x, y, r in SPERR] + [(x * TP, y * TP, 26) for x, y, _ in notfaelle()]
    zahl = dict.fromkeys(MISCH, 0); letzt = {}; netz = []
    for i in o.tolist():
        x, y, j, i_ = int(X[i]), int(Y[i]), ys[i], xs[i]
        if any((x - p) ** 2 + (y - q) ** 2 < 124 ** 2 for p, q in netz): continue
        eng = min((math.hypot(x - p, y - q) - r for p, q, r in belegt), default=1e9)
        for n in sorted(MISCH, key=lambda n: (zahl[n] + DF._z(x, y, 73 + len(n)) * 1.6) / MISCH[n]):
            b = BREIT.get(n, 20); l, r_ = weg[j, max(0, i_ - b // 4)], weg[j, min(DG.QW - 1, i_ + b // 4)]
            if haus[j, i_] < b or eng < b or min(l, r_) < 7 or any((x - p) ** 2 + (y - q) ** 2 < 220 ** 2 for p, q in letzt.get(n, ())): continue          # passt nicht oder steht gleich nebenan schon einmal
            hinten = bool(weg[max(0, j - 6), i_] < 6 and weg[min(DG.QH - 1, j + 5), i_] > 8); opt = dict(seed=len(out) % 24)
            if n == "schild": q = min(ZEICHEN, key=lambda z: (z[1] * TP - x) ** 2 + (z[2] * TP - y) ** 2 if (z[1] * TP - x) ** 2 + (z[2] * TP - y) ** 2 > 260 ** 2 else 1e12); opt.update(zeichen=q[0], seite="r" if q[1] * TP > x else "l")
            if hinten: opt["hinten"] = True
            out.append((n, x / TP, y / TP, opt)); letzt.setdefault(n, []).append((x, y)); netz.append((x, y)); zahl[n] += 1; break
    return out


@functools.lru_cache(None)
def notfaelle():
    """[(x, y, art)] in Feldern: Defibrillatoren und Blutstiller der JSON, an den nächsten festen Wegrand gerückt"""
    D = DG.naehe(); m = (D["weg"] >= 14) & (D["weg"] <= 24) & (D["haus"] > 14) & (D["wasser"] > 20) & (D["graben"] > 14); ys, xs = np.nonzero(m); out = []; I = K.infra()
    for art, liste in (("herz", I["defibrillatoren"]), ("tropfen", I["tourniquetspender"])):
        for p in liste:
            if F.bereich_von(p[0], p[1]) != "dschungel": continue
            X, Y = (DG.X0 + xs * 4) / TP, (DG.Y0 + ys * 4) / TP; q = np.hypot(X - p[0], Y - p[1]); q[[any(math.hypot(a - u, b - v) < 1.3 for u, v, _ in out) for a, b in zip(X, Y)] if len(out) else np.zeros(len(X), bool)] = 1e9; i = int(q.argmin()); out.append((float(X[i]), float(Y[i]), art))
    return out


SPERR = []                 # [(x, y, r)] in Feldern: hier stellt randdinge() nichts hin


@functools.lru_cache(None)
def zaeune():
    D = DG.naehe(); at = lambda k, x, y: float(D[k][min(DG.QH - 1, max(0, int((y - DG.Y0) // 4))), min(DG.QW - 1, max(0, int((x - DG.X0) // 4)))]); out = []; ohne = [(x * TP, y * TP) for _, x, y, _ in randdinge()] + [(t["feld"][0] * TP + 16, t["feld"][1] * TP + 16) for t in K.tueren()]
    for s, P, k in F.vielecke(F.PFLASTER):
        for p, q in zip(P, P[1:] + P[:1]):
            L = math.dist(p, q)
            if L < 90 or not (DG.X0 < p[0] < DG.X0 + DG.QW * 4 and DG.Y0 < p[1] < DG.Y0 + DG.QH * 4): continue
            n = max(1, int(L // 150)); nx, ny = (q[1] - p[1]) / L, -(q[0] - p[0]) / L; mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2; v = 1 if at("weg", mx + nx * 12, my + ny * 12) > at("weg", mx - nx * 12, my - ny * 12) else -1
            for i in range(n):
                a, b = [(p[0] + (q[0] - p[0]) * t + nx * v * 9, p[1] + (q[1] - p[1]) * t + ny * v * 9) for t in ((i + .06) / n, (i + .94) / n)]; was = min(at("wasser", *a), at("wasser", *b), at("wasser", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2))
                if DF._z(int(a[0]), int(a[1]), 75) > (.95 if was < 70 else .62) or min(at("zone", *a), at("zone", *b)) < 24: continue
                T = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 7)]
                if any(at("haus", *t) < 9 or at("weg", *t) < 2 or at("graben", *t) < 8 or F.begehbar()[int(t[1] // TP), int(t[0] // TP)] for t in T) or any((t[0] - u) ** 2 + (t[1] - w) ** 2 < 46 ** 2 for t in T for u, w in ohne): continue
                out.append(((a[0] / TP, a[1] / TP), (b[0] / TP, b[1] / TP)))
    return out


def male_zaun(base, fe, a, b, hoch=20):
    """Bambuszaun mit Seilen"""
    if not (fe.drin(*a) or fe.drin(*b)): return
    (ax, ay), (bx, by) = fe.px(*a), fe.px(*b); d = ImageDraw.Draw(base); n = max(1, int(round(math.dist((ax, ay), (bx, by)) / 30))); P = [(round(ax + (bx - ax) * i / n), round(ay + (by - ay) * i / n)) for i in range(n + 1)]
    schatt(base, [(x + 7, y + 4) for x, y in P], 3); d = ImageDraw.Draw(base)
    for (x, y), (u, v) in zip(P, P[1:]):
        for z, f in ((hoch - 4, 1), (hoch // 2 - 1, 2)): d.line([(x, y - z), ((x + u) // 2, (y + v) // 2 - z + 3), (u, v - z)], fill=B[5], width=4); d.line([(x, y - z), ((x + u) // 2, (y + v) // 2 - z + 3), (u, v - z)], fill=B[f], width=2)
    for i, (x, y) in enumerate(P): d.rectangle([x - 3, y - hoch, x + 2, y + 1], fill=B[2], outline=B[5]); d.line([(x - 2, y - hoch + 1), (x - 2, y)], fill=B[0]); d.line([(x - 3, y - hoch // 2), (x + 2, y - hoch // 2)], fill=B[4]); d.rectangle([x - 4, y - hoch + 2, x + 3, y - hoch + 5], fill=(206, 184, 132), outline=B[5])


def schatt(base, P, w):
    """Schatten einer Linie, gerechnet nur im Rechteck um sie"""
    x0, y0, x1, y1 = int(max(0, min(p[0] for p in P) - w)), int(max(0, min(p[1] for p in P) - w)), int(min(base.width, max(p[0] for p in P) + w)), int(min(base.height, max(p[1] for p in P) + w))
    if x1 > x0 and y1 > y0: q = base.crop((x0, y0, x1, y1)); KB.schatte(q, _linie(q.size, [(p[0] - x0, p[1] - y0) for p in P], w)); base.paste(q, (x0, y0))


def _linie(size, P, w): im = Image.new("1", size, 0); ImageDraw.Draw(im).line(P, fill=1, width=w); return np.asarray(im)


# ---------------------------------------------------------------- Eingänge, die nicht in der Südfront sitzen
def eingaenge(base, top, fe):
    """Palmdach über der Tür, Bastmatte davor, Holztafel mit Bildzeichen am Türpfosten (statt des Vordachs aus dem Gerüst)"""
    import render as R
    geh = F.begehbar(); z = {(x, y): n for n, x, y in ZEICHEN}
    for k, x, y, s in R.tuerlage():
        if s == "o" or k == "pyramide" or F.bereich_von(x, y) != "dschungel" or not fe.drin(x, y, 3): continue
        ax, ay = {"l": (1, 0), "r": (-1, 0), "u": (0, -1)}[s]
        if not geh[y + ay, x + ax]: ax, ay = next(((p, q) for p, q in ((ax, ay), (ay, ax), (-ay, -ax), (-ax, -ay)) if geh[y + q, x + p]), (ax, ay))
        cx, cy = fe.px(x + .5 + ax * .5, y + .5 + ay * .5); d = ImageDraw.Draw(base); f = lambda t, r: (cx + ax * t - ay * r, cy + ay * t + ax * r); mx, my = f(20, 0)
        d.rectangle([mx - 15, my - 15, mx + 15, my + 15], fill=H[3], outline=INK); [d.line([(mx - 13, my + q), (mx + 13, my + q)], fill=B[1 + (q // 4) % 2], width=2) for q in range(-12, 14, 4)]; d.rectangle([mx - 8, my - 8, mx + 8, my + 8], outline=(188, 74, 48))
        schatt(base, [f(24, -26), f(24, 38)], 26); d = ImageDraw.Draw(top); d.polygon([f(-20, -34), f(-20, 34), f(18, 40), f(18, -40)], fill=H[3], outline=INK); rnd = N.rnd(x * 7 + y)
        for i in range(44): r = -37 + i * 1.72; e = 18 + int(rnd.integers(0, 8)); d.line([f(-18, r * .9), f(e, r)], fill=t_(DB.STROH)[int(rnd.integers(0, 5))], width=2)
        d.line([f(-18, -32), f(-18, 32)], fill=t_(DB.STROH)[0], width=4); d.line([f(-14, -33), f(-14, 33)], fill=H[4]); [d.line([f(-20, r), f(-15, r)], fill=H[4], width=2) for r in range(-28, 30, 14)]
        q = f(4, 50); w = f(4, -50); g = lambda p: geh[int((p[1] + fe.y0) // TP), int((p[0] + fe.x0) // TP)] if 0 <= (p[1] + fe.y0) // TP < F.H else True; q = w if g(q) and not g(w) else q
        DB.schildchen(ImageDraw.Draw(top), int(q[0]), int(q[1]) - 6, z.get((x, y), "info"), 12); fe.leuchte(x + .5 + ax, y + .5 + ay, "laterne", "warm", 2.2)


# ---------------------------------------------------------------- Bambusbrücke am Tempelpfad
def bruecke(base, top, fe):
    if not fe.sieht(258, 121, 268, 136): return
    st = fe.klasse == F.STEG; st &= fe.flaeche((256, 120, 270, 137))
    if not st.any(): return
    ys, xs = np.nonzero(st); X, Y = xs + fe.x0, ys + fe.y0; w = math.radians(66); u = X * math.cos(w) + Y * math.sin(w); q = -X * math.sin(w) + Y * math.cos(w); r = np.floor(u / 9).astype(np.int64); f = np.floor(u - r * 9).astype(np.int64); hb = N.hash2(r, r * 0, 91); a = np.array(base); L = np.array(B, np.uint8)
    t = np.select([f == 0, f < 3, f < 6], [5, 0, 1], 2) + (hb > .6) * 1 + (N.hash2(X // 2, Y // 2, 92) < .08); kn = (np.floor(q + hb * 60) % 47 < 2) & (f > 0); t = np.where(kn, 3, t); a[ys, xs, :3] = L[np.clip(t, 0, 5)]
    rand = st & ~ndi.binary_erosion(st, iterations=4); a[rand & ((np.indices(st.shape)[0] + fe.y0) % 11 < 9), :3] = B[3]; a[st & ~ndi.binary_erosion(st, iterations=1), :3] = B[5]; base.paste(Image.fromarray(a))
    for A, Z in (((260.7, 124.2), (263.4, 131.6)),):                               # Geländer nur zur Wasserseite, im Osten geht man vom Weg direkt auf die Brücke
        n = 5; P = [(A[0] + (Z[0] - A[0]) * i / n, A[1] + (Z[1] - A[1]) * i / n) for i in range(n + 1)]; Q = [fe.px(*p) for p in P]; schatt(base, [(x + 8, y + 6) for x, y in Q], 4); d = ImageDraw.Draw(base)
        for (x, y), (u, v) in zip(Q, Q[1:]):
            for z, f in ((26, 1), (15, 2)): d.line([(x, y - z), (u, v - z)], fill=B[5], width=5); d.line([(x, y - z), (u, v - z)], fill=B[f], width=3); d.line([(x - 1, y - z), (u - 1, v - z)], fill=B[0])
            d.line([(x, y - 2), (u, v - 24)], fill=B[4], width=3)
        for x, y in Q: d.rectangle([x - 4, y - 32, x + 3, y + 2], fill=B[2], outline=B[5]); d.line([(x - 2, y - 31), (x - 2, y + 1)], fill=B[0], width=2); [d.line([(x - 4, y - k), (x + 3, y - k)], fill=B[4]) for k in (8, 20)]; d.rectangle([x - 5, y - 28, x + 4, y - 24], fill=(214, 192, 140), outline=B[5])


# ---------------------------------------------------------------- Tunnel
def _ast(d, sh, P, w0, w1, seed, L=None):
    """Wurzel entlang der Punkte P, Dicke w0 bis w1"""
    L = L or E; n = len(P)
    for f, dw, v in ((5, 4, (0, 0)), (3, 1, (0, 0)), (2, -3, (-1, -1)), (0, -9, (-2, -3))):
        for i in range(n - 1):
            w = int(w0 + (w1 - w0) * i / n) + dw
            if w < 1: continue
            a, b = P[i], P[i + 1]; d.line([(a[0] + v[0], a[1] + v[1]), (b[0] + v[0], b[1] + v[1])], fill=L[f], width=w); d.ellipse([b[0] + v[0] - w / 2, b[1] + v[1] - w / 2, b[0] + v[0] + w / 2, b[1] + v[1] + w / 2], fill=L[f])
    for i in range(1, n - 1, 2): a, b = P[i], P[i + 1]; d.line([(a[0] - 3, a[1]), (b[0] - 1, b[1] + 2)], fill=L[4])
    if sh is not None: ImageDraw.Draw(sh).line([(x + 16, y + 14) for x, y in P], fill=1, width=int(w0))


def wurzeltunnel(base, top, fe, ort):
    """Wurzeln wachsen von beiden Seiten über den Weg; dazwischen bleibt es offen, man sieht, wer hindurchgeht"""
    U = [np.array(p) for p in ort["umriss"]]; m = sum(U) / 4; el = (U[1] - U[0]) / np.linalg.norm(U[1] - U[0]); eq = (U[2] - U[1]) / np.linalg.norm(U[2] - U[1]); sh = Image.new("1", base.size, 0); rnd = N.rnd(41); d = ImageDraw.Draw(top); f = lambda l, q: fe.px(*(m + el * l + eq * q)); L = []
    weg = fe.flaeche(ort["umriss"]) & fe.begehbar; KB.schatte(base, weg) if weg.any() else None
    for i in range(18):                                                           # von beiden Seiten, über der Mitte ineinander verschlungen, zur Spitze dünn
        l = -4.7 + 9.4 * (i + .5) / 18 + (rnd.random() - .5) * .6; s = 1 if i % 2 else -1; b = (rnd.random() - .5) * 5.2; e = 8.2 + 3.4 * rnd.random(); p1, p2 = rnd.random() * 6.28, rnd.random() * 6.28; P = [f(l + b * t * t + .55 * math.sin(t * 7 + p1) * t ** .5 + .22 * math.sin(t * 17 + p2), s * (-6.1 + e * t)) for t in np.linspace(0, 1, 22)]; L.append((P, 21 + rnd.random() * 15, 3, i))
        k = 9 + int(rnd.integers(0, 6)); w = (rnd.random() - .5) * 2.2; x, y = P[k]; L.append(([(x + 9 * q * math.cos(w + s * -1.2 + .2 * math.sin(q)), y + 9 * q * math.sin(w + (1.57 if s < 0 else -1.57) * -s)) for q in range(9)], 11, 2, i))
    for P, a, b, i in sorted(L, key=lambda e: e[1]): _ast(d, sh, P, a, b, i)
    for i in range(70): P = L[int(rnd.integers(0, len(L)))][0]; x, y = P[int(rnd.integers(1, len(P) - 3))]; d.rectangle([x - 4, y - 3, x + 3, y - 1], fill=M[int(rnd.integers(0, 3))]); d.rectangle([x - 2, y - 5, x + 5, y - 3], fill=M[int(rnd.integers(1, 4))])
    KB.schatte(base, np.asarray(sh) & fe.begehbar)
    for i in range(26):
        l, s = -4.9 + 9.8 * rnd.random(), 1 if rnd.random() < .5 else -1; q = s * (3.1 + 2.9 * rnd.random()); DG.pflanze(base, top, *f(l, q), ("farn", "busch", "krone", "banane", "krone.blau", "bluete")[i % 6], 14 + int(rnd.random() * (22 if abs(q) > 4.4 else 6)), i, "top", False)
    for l in (-4.4, 4.4):                                                         # Laternen an den Enden, leuchtende Pilze an den Wurzeln
        for q in (-3.5, 3.5): fe.leuchte(*(m + el * l + eq * q), "laterne", "gruen", 3.0)
    d = ImageDraw.Draw(top)
    for i in range(16): x, y = f(-4.6 + 9.2 * rnd.random(), (3.0 + .9 * rnd.random()) * (1 if i % 2 else -1)); d.rectangle([x, y, x + 1, y + 4], fill=(230, 236, 214)); d.ellipse([x - 4, y - 4, x + 5, y + 2], fill=(96, 214, 196), outline=(24, 92, 88)); d.point((x - 1, y - 2), fill=(224, 255, 246))


def schluchttunnel(base, top, fe, ort):
    """drei Bögen aus Tempelquadern über der Schlucht, dazwischen offen; Dampf kommt aus den Fugen"""
    U = [np.array(p) for p in ort["umriss"]]; m = sum(U) / 4; el = (U[1] - U[0]) / np.linalg.norm(U[1] - U[0]); eq = (U[2] - U[1]) / np.linalg.norm(U[2] - U[1]); geh = F.begehbar(); rnd = N.rnd(43)
    if abs(el[1]) < abs(eq[1]): el, eq = eq, el                                   # der Weg läuft nach Süden
    el = el * np.sign(el[1]); eq = eq * np.sign(eq[0]); weg = fe.flaeche(ort["umriss"]) & fe.begehbar; KB.schatte(base, weg) if weg.any() else None
    for i, z in enumerate((-3.5, 0.0, 3.5)):
        w = [v for v in np.arange(-6.4, 6.4, .25) for p in [m + el * z + eq * v] if geh[int(p[1]), int(p[0])]]; a, b = (min(w), max(w)) if w else (-3, 3); p = m + el * z + eq * (a + b) / 2; bogen(base, top, fe, float(p[0]), float(p[1]), b - a + 2.6, math.degrees(math.atan2(eq[1], eq[0])), 6 + i * 3)
    for i in range(20): z, s = -4.6 + 9.2 * rnd.random(), 1 if i % 2 else -1; q = s * (3.9 + 2.3 * rnd.random()); DG.pflanze(base, top, *fe.px(*(m + el * z + eq * q)), ("farn", "busch", "krone", "palme", "krone.blau", "banane")[i % 6], 13 + int(rnd.random() * (20 if abs(q) > 5 else 5)), i, "top", False)


# ---------------------------------------------------------------- große Bäume
def wurzelbaum(base, top, fe, x=292.3, y=145.6):
    """riesiger Kunstbaum über der Wurzelhöhle: Stamm mit Brettwurzeln und dunklem Eingang, weite Krone"""
    if not fe.drin(x, y, 8): return
    cx, cy = fe.px(x, y); d = ImageDraw.Draw(base); rnd = N.rnd(3); sh = Image.new("1", base.size, 0)
    for i in range(11): w = .1 + 3.1 * i / 10 if i < 9 else -.5 - i; l = 92 + rnd.random() * 50; P = [(cx + (14 + l * t) * math.cos(w) + 7 * math.sin(t * 6 + i), cy + 22 + (8 + l * .62 * t) * math.sin(w) + 4 * math.sin(t * 5)) for t in np.linspace(0, 1, 9)]; _ast(d, sh, P, 24, 5, i)
    d.polygon([(cx - 46, cy + 40), (cx - 34, cy - 60), (cx + 36, cy - 60), (cx + 48, cy + 40)], fill=E[2], outline=INK); [d.line([(cx + q, cy - 58), (cx + q * 1.25, cy + 38)], fill=E[(4, 0, 3, 1)[i % 4]], width=5) for i, q in enumerate(range(-30, 34, 9))]; d.pieslice([cx - 20, cy - 12, cx + 20, cy + 44], 180, 360, fill=(20, 14, 14), outline=INK); d.rectangle([cx - 20, cy + 15, cx + 20, cy + 40], fill=(20, 14, 14)); d.polygon([(cx - 9, cy + 40), (cx - 5, cy + 10), (cx + 5, cy + 10), (cx + 9, cy + 40)], fill=(190, 112, 42)); fe.leuchte(x, y + 1.0, "laterne", "gruen", 3.2)
    for i, (u, v, r, s, a) in enumerate(((-86, -62, 66, 1, "riese"), (78, -70, 64, 2, "riese"), (-4, -122, 72, 4, "riese"), (2, -44, 52, 5, "krone.hell"), (-128, -14, 40, 3, "krone"), (124, -20, 40, 6, "krone.blau"))): DG.pflanze(base, top, cx + u, cy + v, a, r, s, "top", i > 3)
    d = ImageDraw.Draw(top)
    for i in range(14): q = -120 + i * 18; l = 26 + rnd.random() * 44; b = cy - 30 + rnd.integers(-14, 16); [d.line([(cx + q + 2 * math.sin(k / 5), b + k), (cx + q + 2 * math.sin((k + 1) / 5), b + k + 1)], fill=M[1 + (k // 3) % 3], width=2) for k in range(int(l))]


def bogen(base, top, fe, x, y, lang, winkel, seed=3, hoch=50):
    """Tempeltor über einem Weg: zwei Pfeiler auf festem Boden (base), der Sturz darüber liegt in top, man geht darunter durch"""
    w = math.radians(winkel); c, s = math.cos(w), math.sin(w); P = [(x - c * (lang / 2 - .2), y - s * (lang / 2 - .2)), (x + c * (lang / 2 - .2), y + s * (lang / 2 - .2))]; art = dict(stil="pk_ruine", dach="pk_ruine", form="flach", zeug=[])
    fe.bau(base, top, [dict(polygon=[(p - .95, q - 1.25), (p + .95, q - 1.25), (p + .95, q + 2.05), (p - .95, q + 2.05)], hoehe=hoch, seed=seed + i, **art) for i, (p, q) in enumerate(P)], sperre=False)
    schatt(base, [fe.px(P[0][0] + .9, P[0][1] + 1.5), fe.px(P[1][0] + .9, P[1][1] + 1.5)], 44); fe.bau(top, top, [dict(mitte=(x, y - .1), lang=lang + .5, breit=2.05, winkel=winkel % 180, hoehe=20, seed=seed + 7, **art)], sperre=False)
    a, b = fe.px(x, y - .35); d = ImageDraw.Draw(top); d.ellipse([a - 17, b - 16, a + 17, b + 14], fill=G[4], outline=INK); d.ellipse([a - 14, b - 14, a + 14, b + 11], fill=(240, 186, 66), outline=(140, 88, 26)); d.ellipse([a - 9, b - 10, a + 5, b + 2], fill=(255, 226, 130))
    for p, q in P: fe.leuchte(p, q + 1.4, "feuer", "orange", 2.6)


def torbogen(base, top, fe, x, y, lang, winkel, seed=3):
    if not fe.drin(x, y, 8): return
    bogen(base, top, fe, x, y, lang, winkel, seed); w = math.radians(winkel); c, s = math.cos(w), math.sin(w)
    for i, q in enumerate((-.50, -.36, .16, .40, .52)): DG.pflanze(base, top, *fe.px(x + c * lang * q, y + s * lang * q - .5 + (i % 2) * .6), ("busch", "farn", "farn", "bluete", "palme")[(i + seed) % 5], 13 + (i * 5 + seed) % 8, i + seed, "top", False)


def baumhaus(base, top, fe, x=383.3, y=117.6):
    """Dschungelversteck: Baumhaus im Kronendach neben dem Tempelring, Leiter in der Ruine, Hängematte"""
    if not fe.drin(x, y, 8): return
    cx, cy = fe.px(x, y); DG.pflanze(base, top, cx + 6, cy + 10, "riese", 88, 3, "top"); DG.pflanze(base, top, cx - 84, cy + 46, "krone.blau", 40, 2, "top", False); d = ImageDraw.Draw(top)
    d.polygon([(cx + 58, cy - 40), (cx + 82, cy - 22), (cx + 82, cy + 62), (cx - 40, cy + 62)], fill=(10, 24, 12, 120)); d.rectangle([cx - 64, cy - 52, cx + 64, cy + 50], fill=H[2], outline=INK); [d.line([(cx - 63, q), (cx + 63, q)], fill=H[4]) for q in range(cy - 44, cy + 50, 8)]
    for q in range(cx - 62, cx + 66, 18): d.rectangle([q - 2, cy + 38, q + 2, cy + 56], fill=B[2], outline=B[5])
    d.line([(cx - 64, cy + 42), (cx + 64, cy + 42)], fill=B[1], width=3); KW._rand(top, _matte(), cx - 62, cy + 4)
    im = Image.new("RGBA", (124, 96), (0, 0, 0, 0)); e = ImageDraw.Draw(im); e.rectangle([14, 52, 108, 84], fill=B[1], outline=INK); [e.line([(q, 53), (q, 83)], fill=B[3 + q % 2]) for q in range(18, 108, 6)]; e.rectangle([24, 58, 74, 82], fill=(150, 206, 214), outline=INK); e.polygon([(26, 80), (44, 60), (52, 60), (34, 80)], fill=(224, 244, 246)); [e.line([(q, 58), (q, 82)], fill=H[4]) for q in (40, 57)]; e.rectangle([82, 60, 98, 84], fill=H[4], outline=INK); e.rectangle([85, 63, 95, 74], fill=(255, 214, 116))
    e.polygon([(4, 56), (16, 6), (106, 6), (120, 56)], fill=H[1], outline=INK); [e.line([(4 + q * 12 // 50, 56 - q), (120 - q * 14 // 50, 56 - q)], fill=H[4]) for q in range(0, 50, 9)]; [e.line([(6 + q * 12 // 50, 53 - q), (118 - q * 14 // 50, 53 - q)], fill=H[0]) for q in range(0, 46, 9)]; e.rectangle([14, 3, 108, 9], fill=(250, 234, 196), outline=INK); KW._rand(top, im, cx - 62, cy - 86)
    for u, v, r, s, a in ((-70, -56, 34, 1, "krone.hell"), (74, 6, 34, 4, "krone"), (66, -74, 30, 2, "palme"), (-76, 14, 24, 5, "banane")): DG.pflanze(base, top, cx + u, cy + v, a, r, s, "top", False)
    d = ImageDraw.Draw(top); lx, ly = cx + 30, cy + 50; [d.line([(lx + q, ly), (lx + q + 5, ly + 60)], fill=B[5], width=5) or d.line([(lx + q, ly), (lx + q + 5, ly + 60)], fill=B[1], width=3) for q in (0, 16)]; [d.line([(lx + 1 + q // 12, ly + q), (lx + 17 + q // 12, ly + q)], fill=B[0], width=2) for q in range(5, 60, 8)]
    fe.leuchte(x + .2, y - .8, "fenster"); fe.leuchte(x, y + .9, "kette", "warm", 2.0, nach=(x + 1.9, y + 1.0))


@functools.lru_cache(1)
def _matte():
    im = Image.new("RGBA", (80, 34), (0, 0, 0, 0)); d = ImageDraw.Draw(im); P = [(3 + 72 * t, 6 + 16 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 10)]; d.polygon(P + [(p[0], p[1] - 8 * math.sin(math.pi * i / 9)) for i, p in list(enumerate(P))[::-1]], fill=(214, 92, 60), outline=INK); [d.line([P[i], (P[i][0], P[i][1] - 8 * math.sin(math.pi * i / 9))], fill=(250, 226, 170), width=2) for i in range(2, 9, 2)]; return im


# ---------------------------------------------------------------- Stützen der drei Bahnen
@functools.lru_cache(None)
def _stuetzen(b):
    """wo das Gerüst keine Stütze setzt, weil dort ein Kulissenhaus vermerkt ist: Hier sind das Felsen, also dürfen Füße darauf stehen"""
    import render as R
    P = KA.punkte(b); D = DG.naehe(); seil = KA.FARBEN[b].get("art") == "seil"; da = [(x, y) for x, y, *_ in R.stuetzen(b)]; out = []; naechste = 0.0
    at = lambda k, x, y: float(D[k][min(DG.QH - 1, max(0, int((y - DG.Y0) // 4))), min(DG.QW - 1, max(0, int((x - DG.X0) // 4)))])
    for x, y, h, w, s in P:
        if s < naechste or h < 2.0 or R.verdeckt(x / TP, y / TP, h) or F.bereich_von(x / TP, y / TP) != "dschungel": continue
        e = 0 if seil else KA.SPUR + 14 + min(16, h * .8); fuss = [(x - math.sin(w) * v, y + math.cos(w) * v) for v in (-e, e)]
        if any(math.dist((x / TP, y / TP), q) < 5 for q in da) or any(min(at("weg", *f), at("haus", *f), at("wasser", *f)) < 14 for f in fuss): continue
        out.append((x / TP, y / TP, float(w), float(h))); naechste = s + (10 if seil else 6.5) * TP
    return out


def stuetzen(base, fe):
    d = ImageDraw.Draw(base)
    for b in ("bahn-inka", "bahn-familie", "bahn-schweber"):
        for x, y, w, h in _stuetzen(b):
            if fe.drin(x, y, 3): KA._stuetze(d, *fe.px(x, y), w, h, KA.FARBEN[b], KA.FARBEN[b].get("art") == "seil")


# ---------------------------------------------------------------- Laterne des Gerüsts: typ="bambus" zeichnet die eigene
import k_gruen as KG                                                              # noqa: E402
_laterne_alt = KG.KATALOG["laterne"]


def _laterne(base, top, x, y, seed=0, typ=None, **kw):
    return KATALOG["laterne"](base, top, x, y, seed % 7) if typ == "bambus" else _laterne_alt(base, top, x, y, seed=seed, **({} if typ is None else {"typ": typ}), **kw)


KG.KATALOG["laterne"] = _laterne
