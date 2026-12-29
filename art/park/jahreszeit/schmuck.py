"""Bogen „schmuck.png“ des Pakets „jahreszeit“: was in jeder Jahreszeit überall im Park steht, hängt und liegt. Aufruf: python art/park/jahreszeit/schmuck.py
Reihen (Pixel wie die Karte, Plätze stehen in js/park/jahreszeit/schmuck.js): 0 blühende Kronen, 1 bunte Kronen (je 4, 72 x 72, gemalt wie die Bäume der Karte mit
tools/park/k_wald.py); darunter je Jahreszeit eine Reihe: drei Sachen für den Fuß der Hauswände (64 x 72), fünf für die Leine (25 x 32), zwei zum Streuen (64 x 36)."""
import math, random, sys
from pathlib import Path
from PIL import Image, ImageDraw

HIER = Path(__file__).resolve().parent; sys.path.insert(0, str(HIER.parents[2] / "tools" / "park"))
import k_wald as KW

B = Image.new("RGBA", (320, 432), (0, 0, 0, 0)); INK = (24, 34, 30)
_l = KW._l
KW.ARTEN.update({f"s{i}": dict(g=60, r=(0.5, 0.8), dichte=1, form="rund", leitern=(q,)) for i, q in enumerate((
    _l("FFE9F0", "FBC3D6", "F08FB2", "D0668F", "8E3F66"), _l("FFFFFF", "FFEFF3", "F6CFDD", "D9A0B8", "9A6480"), _l("F9A6C4", "EC6F9C", "CF4C80", "A23364", "6A2146"), _l("E9F7A8", "C3E07A", "95C255", "6A9A3F", "44702E"),
    _l("FFC25A", "F39A33", "D9741F", "AC5216", "70330F"), _l("F58A4E", "DE5C30", "B83F22", "8A2A1A", "571A12"), _l("FFE27A", "F2C341", "D49A28", "A4721C", "6B4812"), _l("C98A52", "A96A3A", "84502B", "5F381E", "3D2414")))})
for i in range(8): B.alpha_composite(KW._blatt(f"s{i}", 34, i + 3), (i % 4 * 72 + 2, i // 4 * 72 + 2))


def d_(f, k=0.72): return tuple(int(c * k) for c in f[:3])
def h_(f, k=0.35): return tuple(int(c + (255 - c) * k) for c in f[:3])


class Z:  # ein Ding: gezeichnet auf w x h Pixeln, zuletzt eine dunkle Kontur und ein Schatten am Boden
    def __init__(s, w, h): s.im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im); s.w, s.h = w, h
    def r(s, x, y, b, h, f): s.d.rectangle((x, y, x + b - 1, y + h - 1), fill=f)
    def e(s, x, y, rx, ry, f): s.d.ellipse((x - rx, y - ry, x + rx, y + ry), fill=f)
    def ball(s, x, y, rx, ry, f):  # Licht von links oben, in Stufen
        for k, q in ((1, d_(f, .62)), (.88, d_(f, .82)), (.7, f), (.42, h_(f, .3)), (.18, h_(f, .65))): s.e(x - rx * (1 - k) * .55, y - ry * (1 - k) * .6, rx * k, ry * k, q)
    def p(s, pts, f): s.d.polygon(pts, fill=f)
    def l(s, pts, f, w=1): s.d.line(pts, fill=f, width=w)
    def zu(s, x, y, schatten=0, kontur=True):
        im = s.im; a = im.split()[3]; out = Image.new("RGBA", im.size, (0, 0, 0, 0))
        if schatten: ImageDraw.Draw(out).ellipse((s.w / 2 - schatten + 3, s.h - 13, s.w / 2 + schatten + 5, s.h - 1), fill=(10, 14, 20, 92))
        if kontur:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): out.paste(INK + (255,), (dx, dy), a.point(lambda v: 255 if v > 90 else 0))
        out.alpha_composite(im); B.alpha_composite(out, (x, y))


def reihe(n): return 144 + n * 72
R = random.Random(11)

# ---- Frühling ----
def tulpe(z, x, y, h, f):
    z.l([(x, y), (x, y - h)], (74, 140, 62), 2); z.p([(x - 1, y), (x - 7, y - h * .55), (x - 2, y - 3)], (92, 168, 78)); z.p([(x + 1, y), (x + 7, y - h * .6), (x + 3, y - 3)], (62, 128, 58))
    z.e(x, y - h - 3, 4, 5, f); z.p([(x - 4, y - h - 4), (x - 4, y - h - 10), (x - 1, y - h - 6), (x, y - h - 11), (x + 1, y - h - 6), (x + 4, y - h - 10), (x + 4, y - h - 4)], f); z.r(x - 3, y - h - 6, 2, 6, h_(f, .4)); z.r(x + 2, y - h - 5, 2, 6, d_(f, .8))
z = Z(64, 72)
for i, f in enumerate(((226, 62, 74), (255, 206, 74), (240, 120, 170), (255, 250, 240), (226, 62, 74), (240, 120, 170), (255, 206, 74))): tulpe(z, 8 + i * 8, 54, 16 + (i * 5) % 9, f)
z.r(3, 52, 58, 15, (146, 100, 62)); z.r(3, 52, 58, 3, (186, 136, 88)); z.r(3, 59, 58, 1, (104, 70, 44)); z.r(3, 65, 58, 2, (104, 70, 44))
for x in (3, 31, 57): z.r(x, 52, 4, 15, (120, 80, 50))
z.zu(0, reihe(0), 30)
z = Z(64, 72); z.im.alpha_composite(KW._blatt("s0", 22, 5), (10, 0)); z.r(30, 38, 4, 14, (110, 78, 52)); z.r(30, 38, 2, 14, (142, 104, 70)); z.p([(18, 48), (46, 48), (42, 68), (22, 68)], (198, 104, 66)); z.r(16, 46, 32, 6, (222, 130, 88)); z.p([(38, 52), (45, 52), (42, 68), (36, 68)], (160, 78, 50)); z.zu(64, reihe(0), 18)
z = Z(64, 72); z.e(32, 62, 28, 8, (120, 164, 62))
for i in range(46): x = 5 + R.random() * 54; z.l([(x, 66 - R.random() * 5), (x + R.randint(-4, 4), 52 + R.random() * 5)], R.choice(((150, 196, 78), (96, 146, 54), (186, 210, 110))))
for x, y, rx, ry, f, g in ((19, 48, 11, 15, (90, 178, 214), (255, 246, 214)), (43, 50, 10, 13, (244, 130, 160), (255, 236, 130)), (31, 56, 8, 10, (255, 212, 84), (226, 92, 92))):
    z.ball(x, y, rx, ry, f)
    for q in (-.35, .2): z.l([(x - rx * .8, y + ry * q), (x - rx * .4, y + ry * q - 3), (x, y + ry * q), (x + rx * .4, y + ry * q - 3), (x + rx * .8, y + ry * q)], g, 2)
for i in range(16): x = 4 + R.random() * 56; z.l([(x, 68), (x + R.randint(-3, 3), 59 + R.random() * 4)], R.choice(((150, 196, 78), (110, 160, 60))))
z.zu(128, reihe(0), 28)
for i, f in enumerate(((255, 170, 196), (255, 246, 226), (178, 220, 150), (255, 220, 120), (184, 212, 244))):  # Wimpel
    z = Z(25, 32); z.p([(3, 2), (21, 2), (12, 23)], f); z.p([(12, 2), (21, 2), (12, 23)], d_(f, .88)); z.r(3, 2, 19, 3, h_(f, .5)); z.e(12, 9, 3, 3, (255, 255, 255) if i != 1 else (244, 130, 160)); z.zu(192 + i * 25, reihe(0))

# ---- Sommer ----
def sonnenblume(z, x, y, h):
    z.l([(x, y), (x, y - h)], (70, 128, 52), 3); z.e(x - 6, y - h * .45, 6, 3, (92, 160, 68)); z.e(x + 6, y - h * .6, 6, 3, (70, 134, 54))
    for k in range(12): a = k / 12 * 6.283; z.e(x + math.cos(a) * 8, y - h + math.sin(a) * 8, 3.4, 3.4, (255, 204, 40) if k % 2 else (250, 176, 26))
    z.e(x, y - h, 6, 6, (92, 56, 30)); z.e(x - 1, y - h - 1, 3, 3, (128, 82, 44))
z = Z(64, 72); sonnenblume(z, 14, 54, 26); sonnenblume(z, 49, 54, 30); sonnenblume(z, 32, 54, 40); z.p([(8, 52), (56, 52), (51, 68), (13, 68)], (70, 128, 160)); z.r(6, 49, 52, 6, (104, 168, 198)); z.r(10, 59, 44, 2, (236, 236, 224)); z.zu(0, reihe(1), 27)
z = Z(64, 72)
for x, y, h in ((15, 66, 22), (49, 66, 18), (32, 68, 32)):  # Windlichter
    z.r(x - 8, y - h, 16, h, (74, 60, 44)); z.r(x - 6, y - h + 3, 12, h - 6, (255, 214, 120)); z.r(x - 3, y - h + 7, 6, h - 10, (255, 242, 190)); z.r(x - 2, y - 9, 4, 6, (250, 250, 240)); z.p([(x, y - 17), (x + 2, y - 11), (x - 2, y - 11)], (255, 140, 40)); z.r(x - 1, y - h + 3, 1, h - 6, (74, 60, 44)); z.p([(x - 9, y - h), (x + 8, y - h), (x + 4, y - h - 5), (x - 5, y - h - 5)], (104, 86, 62)); z.r(x - 1, y - h - 8, 2, 4, (74, 60, 44))
z.zu(64, reihe(1), 24)
z = Z(64, 72); z.l([(35, 66), (35, 14)], (196, 160, 112), 3)  # Liegestuhl unter dem Schirm
z.l([(8, 66), (36, 44)], (150, 108, 66), 3); z.l([(12, 48), (36, 66)], (150, 108, 66), 3)
for i in range(6): a, b = 10 + i * 4, 48 + i * 2.2; z.p([(a, b), (a + 4, b + 2.2), (a + 4, b + 9), (a, b + 7)], (226, 74, 66) if i % 2 else (250, 246, 234))
for i in range(8): z.p([(35, 6), (5 + i * 7.5, 26 + abs(3.5 - i) * -1.2 + 3), (12.5 + i * 7.5, 26 + abs(2.5 - i) * -1.2 + 3)], (250, 200, 60) if i % 2 else (250, 246, 234))
z.e(35, 6, 2, 2, (150, 108, 66)); z.zu(128, reihe(1), 26)
for i, f in enumerate(((255, 120, 84), (255, 206, 84), (112, 198, 220), (250, 146, 190), (150, 212, 120))):  # Lampions
    z = Z(25, 32); z.r(11, 0, 2, 5, (70, 56, 42)); z.ball(12, 15, 9.5, 10, f)
    for q in (-5, 0, 5): z.l([(12 - 8 + abs(q) * .5, 15 + q), (12 + 8 - abs(q) * .5, 15 + q)], d_(f, .84))
    z.r(8, 4, 9, 2, (90, 64, 44)); z.r(8, 25, 9, 2, (90, 64, 44)); z.r(11, 27, 2, 4, (240, 190, 80)); z.zu(192 + i * 25, reihe(1))

# ---- Halloween ----
def kuerbis(z, x, y, r, gesicht=0):
    O = (240, 130, 36)
    for q in (-.62, .62, -.32, .32, 0): z.ball(x + q * r, y - r * .78, r * (.5 if q else .42), r * .8, O)
    z.r(x - 2, y - r * 1.95, 4, r * .5, (96, 124, 58)); z.r(x + 1, y - r * 2.05, 3, 3, (96, 124, 58)); G, M = (255, 226, 96), y - r * .78
    if gesicht is None: return
    for s in (-1, 1): z.p([(x + s * r * .2, M - r * .08), (x + s * r * .66, M - r * .08), (x + s * (r * .46 if gesicht else r * .3), M - r * .5)], G)
    if gesicht == 1: z.e(x, M + r * .36, r * .26, r * .24, G)
    else: z.p([(x - r * .66, M + r * .12), (x - r * .36, M + r * .26), (x - r * .2, M + r * .14), (x, M + r * .28), (x + r * .2, M + r * .14), (x + r * .36, M + r * .26), (x + r * .66, M + r * .12), (x + r * .32, M + r * .56), (x - r * .32, M + r * .56)], G)
z = Z(64, 72); kuerbis(z, 26, 62, 19); kuerbis(z, 50, 67, 11, 1); kuerbis(z, 9, 68, 8, None); z.zu(0, reihe(2), 29)
z = Z(64, 72); z.r(4, 42, 52, 25, (214, 172, 84)); z.r(4, 42, 52, 5, (240, 206, 120))  # Strohballen mit Krähe
for i in range(70): x, y = 4 + R.random() * 50, 44 + R.random() * 21; z.l([(x, y), (x + R.randint(2, 6), y + R.randint(-1, 1))], R.choice(((240, 206, 120), (178, 134, 58), (196, 152, 70))))
for x in (18, 40): z.r(x, 42, 2, 25, (120, 60, 40))
kuerbis(z, 17, 43, 12, 0); z.e(43, 33, 9, 6, (34, 34, 44)); z.p([(50, 31), (60, 27), (52, 37)], (34, 34, 44)); z.e(36, 27, 5, 5, (44, 44, 56)); z.p([(32, 27), (25, 29), (32, 30)], (236, 170, 60)); z.r(34, 25, 2, 2, (255, 230, 120)); z.r(41, 38, 1, 5, (236, 170, 60)); z.r(45, 38, 1, 5, (236, 170, 60)); z.zu(64, reihe(2), 29)
z = Z(64, 72); z.r(30, 20, 4, 48, (120, 82, 50)); z.r(8, 30, 48, 4, (120, 82, 50)); z.p([(16, 27), (48, 27), (44, 54), (20, 54)], (92, 62, 110)); z.p([(34, 27), (48, 27), (44, 54), (36, 54)], (70, 46, 88)); z.r(6, 27, 14, 9, (92, 62, 110)); z.r(44, 27, 14, 9, (70, 46, 88))  # Vogelscheuche
for x in (4, 7, 57, 60, 20, 26, 32, 38, 43): z.l([(x, 34 if x < 12 or x > 50 else 53), (x + R.randint(-3, 3), 41 if x < 12 or x > 50 else 61)], (232, 194, 100), 2)
z.r(22, 40, 8, 8, (222, 150, 60)); z.r(16, 50, 32, 3, (196, 152, 70)); z.ball(32, 18, 9, 9, (236, 204, 140)); z.r(27, 15, 3, 3, INK); z.r(34, 15, 3, 3, INK); z.l([(27, 22), (30, 24), (34, 24), (37, 22)], INK); z.p([(16, 11), (48, 11), (40, 8), (34, 0), (27, 8)], (84, 60, 44)); z.r(26, 7, 13, 2, (226, 120, 40)); z.zu(128, reihe(2), 14)
for i, f in enumerate(((242, 136, 40), (58, 48, 72), (150, 96, 190))):
    z = Z(25, 32); z.p([(3, 2), (21, 2), (12, 23)], f); z.p([(12, 2), (21, 2), (12, 23)], d_(f, .85)); z.r(3, 2, 19, 3, h_(f, .35))
    if i == 1: z.r(9, 7, 2, 3, (255, 226, 96)); z.r(14, 7, 2, 3, (255, 226, 96))
    z.zu(192 + i * 25, reihe(2))
z = Z(25, 32); kuerbis(z, 12, 26, 10, 0); z.r(11, 0, 2, 8, (70, 56, 42)); z.zu(192 + 75, reihe(2))
z = Z(25, 32); z.p([(12, 12), (8, 7), (1, 8), (4, 12), (2, 17), (7, 15), (10, 19), (12, 22), (14, 19), (17, 15), (22, 17), (20, 12), (23, 8), (16, 7)], (52, 42, 62)); z.p([(9, 8), (10, 3), (12, 7), (14, 3), (15, 8)], (52, 42, 62)); z.r(10, 9, 2, 2, (255, 120, 90)); z.r(13, 9, 2, 2, (255, 120, 90)); z.r(12, 0, 1, 5, (70, 56, 42)); z.zu(192 + 100, reihe(2), 0, False)

# ---- Winter ----
z = Z(64, 72); z.ball(32, 54, 18, 14, (236, 243, 250)); z.ball(32, 34, 13, 12, (240, 246, 252)); z.ball(32, 18, 9.5, 9, (244, 249, 254))  # Schneemann
z.l([(20, 33), (6, 23), (3, 25)], (104, 72, 46), 2); z.l([(6, 23), (5, 18)], (104, 72, 46), 2); z.l([(44, 33), (57, 26), (61, 28)], (104, 72, 46), 2); z.l([(57, 26), (59, 21)], (104, 72, 46), 2)
z.r(27, 15, 3, 3, INK); z.r(34, 15, 3, 3, INK); z.p([(32, 19), (41, 22), (32, 22)], (240, 130, 40)); z.p([(22, 24), (42, 24), (43, 29), (21, 29)], (206, 58, 54)); z.p([(38, 27), (44, 27), (45, 41), (39, 41)], (176, 42, 42)); z.r(22, 9, 20, 3, (44, 44, 54)); z.r(25, 0, 14, 10, (58, 58, 70)); z.r(25, 6, 14, 3, (206, 58, 54))
for y in (34, 40, 50, 57): z.r(31, y, 3, 3, INK)
z.zu(0, reihe(3), 20)
z = Z(64, 72); T_ = ((30, 84, 54), (44, 112, 70), (70, 146, 92))  # Tännchen im Topf
for i in range(5):
    y, b = 56 - i * 11, 23 - i * 4.3
    z.p([(32 - b, y), (32, y - 18), (32 + b, y)], T_[0]); z.p([(32 - b + 2, y - 2), (32 - 2, y - 17), (32 + b * .35, y - 2)], T_[1]); z.p([(32 - b + 4, y - 3), (32 - 5, y - 13), (32 - b * .2, y - 3)], T_[2])
    for k in range(-2, 3):
        if abs(k) * 9 < b: z.e(32 + k * 9 + (i % 2) * 3 - 1, y - 4 + abs(k) % 2, 2, 2, ((255, 220, 110), (232, 72, 62), (255, 244, 200))[(k + i) % 3])
z.p([(20, 58), (44, 58), (41, 69), (23, 69)], (170, 62, 52)); z.r(18, 56, 28, 5, (206, 84, 70)); z.p([(32, 0), (34, 4), (38, 4), (35, 7), (36, 11), (32, 8), (28, 11), (29, 7), (26, 4), (30, 4)], (255, 214, 90)); z.zu(64, reihe(3), 20)
z = Z(64, 72); z.l([(4, 66), (54, 66), (60, 58)], (120, 78, 46), 3); z.r(8, 57, 44, 4, (176, 120, 72)); z.r(13, 60, 3, 6, (120, 78, 46)); z.r(43, 60, 3, 6, (120, 78, 46))  # Schlitten mit Päckchen
for x, y, b, h, f, g in ((8, 36, 22, 21, (206, 58, 54), (255, 220, 120)), (30, 42, 20, 15, (62, 132, 88), (250, 246, 234)), (28, 26, 17, 16, (250, 246, 234), (206, 58, 54)), (13, 22, 13, 14, (84, 128, 190), (255, 246, 214))):
    z.r(x, y, b, h, f); z.r(x, y, b, 3, h_(f, .3)); z.r(x + b - 3, y, 3, h, d_(f, .8)); z.r(x + b // 2 - 2, y, 4, h, g); z.r(x, y + h // 2 - 1, b, 3, g); z.e(x + b // 2 - 3, y - 2, 3, 2, g); z.e(x + b // 2 + 3, y - 2, 3, 2, g)
z.zu(128, reihe(3), 28)
for i, f in enumerate(((255, 222, 120), (232, 72, 62), (255, 222, 120), (250, 246, 234), (255, 206, 90))):  # Kugeln, Stern, Schneeflocke an der Tannengirlande
    z = Z(25, 32)
    if i in (0, 1): z.r(11, 4, 3, 5, (150, 120, 60)); z.ball(12, 15, 7, 7, f)
    elif i == 3: [z.l([(12 - math.cos(a) * 9, 14 - math.sin(a) * 9), (12 + math.cos(a) * 9, 14 + math.sin(a) * 9)], (232, 242, 252), 2) for a in (0, 1.047, 2.094)]; z.e(12, 14, 3, 3, (255, 255, 255))
    else: z.p([(12 + (10 if k % 2 == 0 else 4) * math.sin(k * math.pi / 5), 14 - (10 if k % 2 == 0 else 4) * math.cos(k * math.pi / 5)) for k in range(10)], f); z.e(11, 13, 3, 3, h_(f, .6))
    z.zu(192 + i * 25, reihe(3))

# ---- Streu: Blütenblätter und Laub auf dem Pflaster ----
def streu(x, y, farben, n, gross):
    im = Image.new("RGBA", (64, 36), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i in range(n):
        a, q = R.random() * 6.283, R.random() ** .7; X, Y, f = 32 + math.cos(a) * q * 27, 18 + math.sin(a) * q * 14, R.choice(farben); b, h = R.choice(gross)
        d.rectangle((X + 1, Y + 1, X + b, Y + h), fill=(20, 24, 24, 90)); d.rectangle((X, Y, X + b - 1, Y + h - 1), fill=f); d.point((X, Y), fill=h_(f, .5))
    B.alpha_composite(im, (x, y))
for k in (0, 1):
    streu(192 + k * 64, reihe(0) + 34, ((255, 214, 228), (250, 176, 202), (255, 240, 245), (240, 140, 176)), 46, ((3, 2), (2, 3), (4, 2)))
    streu(192 + k * 64, reihe(2) + 34, ((226, 128, 40), (190, 84, 34), (240, 180, 66), (150, 86, 44), (206, 60, 38)), 42, ((5, 3), (4, 4), (3, 5), (6, 3)))
B.save(HIER / "schmuck.png", optimize=True)
