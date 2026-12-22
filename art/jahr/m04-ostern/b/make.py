"""Grafik für April 2027 „Ostern und Frühjahrsputz“, Seite B (Welt). Alles von Hand als Pillow-Pixelart, kein Bildmodell.
Aufruf im Projektordner: python -B art/jahr/m04-ostern/b/make.py   (einzelne Bilder: Namen dahinter, z. B. boss-moai bg-wohnung)
Raster wie art/moshe.py: Bosse 64er-Raster x4 = 256, Requisiten 48er x4 = 192, Kulissen 320x180 x4, Icons und Overlays 32er x2 = 64.
Die Moai tragen die echten Pixel-Gesichter (sprites/<id>.png, schon im Repo) in Stein; Fotos fasst das Skript nie an.
"""
import random
import sys
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
OL = (4, 62, 45, 255)  # flaschengrüne Kontur wie im Stil-Satz
STONE = [(52, 56, 54), (82, 86, 80), (112, 114, 104), (146, 146, 132), (180, 178, 160)]
GREEN = [(38, 92, 44), (66, 134, 52), (104, 176, 62), (156, 214, 86), (206, 240, 138)]


def canvas(w, h, fill=(0, 0, 0, 0)):
    return Image.new("RGBA", (w, h), fill)


def outlined(im):
    src = im.copy(); px, sp = im.load(), src.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            if sp[x, y][3] == 0 and any(0 <= x + dx < w and 0 <= y + dy < h and sp[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[x, y] = OL
    return im


def save(im, name, scale=1, rgb=False):
    out = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    if rgb:
        out = out.convert("RGB")
    out.save(OUT / f"{name}.png", optimize=True)
    print("ok", name, out.size)


def R(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def face(rid, w, h):
    """Echtes Pixel-Gesicht aus sprites/<id>.png, auf w x h Kunst-Pixel verkleinert (Mittelteil des Porträts)."""
    im = Image.open(ROOT / "sprites" / f"{rid}.png").convert("RGB")
    s = im.width
    im = im.crop((int(s * 0.14), int(s * 0.08), int(s * 0.86), int(s * 0.96)))
    return im.resize((w, h), Image.BOX)


def stone(im):
    """Gesicht in Stein: Graustufen, Kontrast gestreckt, auf fünf Steintöne gesetzt."""
    g = im.convert("L")
    lo, hi = g.getextrema()
    out = Image.new("RGBA", im.size)
    px, gp = out.load(), g.load()
    for y in range(im.height):
        for x in range(im.width):
            v = (gp[x, y] - lo) / max(1, hi - lo)
            px[x, y] = STONE[min(4, int(v * 5))] + (255,)
    return out


# ---------- Moai: Steinkopf mit echtem Gesicht ----------
def moai(rid, wut=False, hut=True, seed=4):
    im = canvas(64, 64); d = ImageDraw.Draw(im)
    S0, S1, S2, S3, S4 = STONE
    # Schultern und Hals
    R(d, 10, 54, 53, 63, S1); R(d, 14, 52, 49, 55, S2); R(d, 12, 58, 51, 63, S0)
    R(d, 22, 48, 41, 54, S1)
    # Kopf: hoch und kantig, lange Ohren, schweres Kinn
    R(d, 17, 12, 46, 50, S2); R(d, 19, 9, 44, 12, S2); R(d, 15, 16, 17, 44, S1); R(d, 46, 16, 48, 44, S1)
    R(d, 13, 22, 15, 40, S2); R(d, 48, 22, 50, 40, S2); R(d, 13, 36, 15, 40, S0); R(d, 48, 36, 50, 40, S0)  # Ohren
    R(d, 20, 48, 43, 51, S1); R(d, 23, 51, 40, 52, S0)
    # das echte Gesicht in Stein, darüber die schwere Braue des Moai
    f = face(rid, 26, 34)
    im.paste(stone(f), (19, 14))
    R(d, 17, 12, 46, 14, S3); R(d, 17, 15, 18, 47, S1); R(d, 45, 15, 46, 47, S1)
    if hut:  # Pukao, der rote Steinhut
        R(d, 20, 2, 43, 9, (150, 62, 44)); R(d, 22, 0, 41, 2, (176, 84, 58)); R(d, 20, 8, 43, 9, (112, 44, 34)); R(d, 24, 3, 28, 4, (204, 112, 80))
    # Flechten und Kerben
    for x, y in ((14, 26), (49, 30), (24, 53), (38, 56), (16, 60), (46, 59)):
        R(d, x, y, x + 1, y, (104, 132, 84))
    if wut:
        rnd = random.Random(seed)
        farbe = face(rid, 26, 34).convert("RGBA")
        maske = Image.new("L", (26, 34), 0); md = ImageDraw.Draw(maske)
        # der Stein platzt von der Mitte her auf: gezacktes Loch, an den Rändern bleiben Brocken
        md.polygon([(4, 3), (11, 0), (19, 2), (24, 8), (22, 17), (25, 25), (18, 33), (9, 31), (3, 26), (5, 16), (1, 9)], fill=255)
        for _ in range(26):
            x, y = rnd.randrange(26), rnd.randrange(34)
            md.rectangle((x, y, x + rnd.randrange(3), y + rnd.randrange(2)), fill=rnd.choice((0, 255, 255)))
        im.paste(farbe, (19, 14), maske)
        # Risse laufen über Braue, Hut und Schultern, Brocken fallen
        for pts in ([(31, 0), (33, 5), (30, 9), (32, 14)], [(18, 20), (14, 24), (16, 30)], [(45, 28), (49, 33), (47, 40)], [(26, 48), (22, 54), (25, 61)], [(38, 47), (42, 55), (40, 63)]):
            d.line(pts, fill=S0, width=1)
        for x, y in ((6, 44), (55, 37), (5, 28), (57, 47), (9, 51)):  # Brocken
            R(d, x, y, x + 3, y + 2, S3); R(d, x, y + 2, x + 3, y + 3, S1)
    return outlined(im)


# ---------- Der Mief: grüne Wolke mit Viktors Umriss (Rückansicht wie sein Sprite) ----------
def mief():
    im = canvas(64, 64); d = ImageDraw.Draw(im)
    G0, G1, G2, G3, G4 = GREEN
    rnd = random.Random(7)
    # Umriss aus Viktors Sprite: alles Dunkle (er steht mit dem Rücken zur Kamera)
    v = Image.open(ROOT / "sprites" / "viktor.png").convert("L").resize((46, 46), Image.BOX)
    vp = v.load()
    punkte = [(x, y) for y in range(46) for x in range(46) if vp[x, y] < 58 and 6 <= x <= 33]
    for r, c in ((5, G1), (4, G2), (3, G3)):  # Wolke: Kugeln um jeden Punkt des Umrisses, innen heller
        for x, y in punkte:
            if (x + y) % 2 == 0:
                cx, cy = 12 + x, 13 + y + rnd.randrange(-1, 2)
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=c)
    for x, y in punkte:  # sein dunkler Umriss bleibt als Kern in der Wolke
        if vp[x, y] < 40:
            im.putpixel((12 + x, 13 + y), G0 + (255,))
    # Schwaden steigen auf
    for x0, y0 in ((12, 12), (30, 9), (50, 12), (57, 28), (5, 30)):
        for i in range(5):
            R(d, x0 + (1 if i % 2 else 0), y0 - i * 2, x0 + 1 + (1 if i % 2 else 0), y0 - i * 2, G3 if i < 3 else G4)
    for x, y in ((6, 18), (57, 14), (52, 40), (9, 44)):  # Fliegen
        R(d, x, y, x + 1, y, (30, 30, 34)); R(d, x - 1, y - 1, x - 1, y - 1, (220, 230, 240)); R(d, x + 2, y - 1, x + 2, y - 1, (220, 230, 240))
    return outlined(im)


# ---------- Kulissen 320x180 ----------
def baender(d, y0, farben, h):
    for i, c in enumerate(farben):
        R(d, 0, y0 + i * h, 319, y0 + (i + 1) * h - 1, c)


def mini_moai(d, x, y, h, c=STONE[1], hell=STONE[3]):
    R(d, x, y, x + 9, y + h, c); R(d, x + 1, y - 2, x + 8, y, c); R(d, x - 2, y + h - 4, x + 11, y + h + 6, c)
    R(d, x + 1, y + 3, x + 8, y + 4, STONE[0]); R(d, x + 4, y + 5, x + 5, y + h - 8, hell); R(d, x + 2, y + h - 5, x + 7, y + h - 5, STONE[0])
    R(d, x - 1, y + 6, x - 1, y + h - 8, c); R(d, x + 10, y + 6, x + 10, y + h - 8, c)


def bg_osterinsel():
    im = canvas(320, 180, (0, 0, 0, 255)); d = ImageDraw.Draw(im)
    baender(d, 0, [(86, 170, 204), (112, 188, 212), (146, 206, 218), (186, 222, 220), (226, 234, 212), (248, 236, 196)], 14)
    for x, y, w in ((30, 18, 46), (150, 10, 60), (250, 30, 40), (96, 40, 30)):  # Wolken
        R(d, x, y, x + w, y + 5, (250, 248, 236)); R(d, x + 6, y - 4, x + w - 10, y, (250, 248, 236)); R(d, x + 4, y + 6, x + w - 4, y + 7, (214, 226, 224))
    R(d, 0, 84, 319, 104, (38, 110, 150)); R(d, 0, 84, 319, 86, (70, 150, 180))  # Pazifik
    for x in range(6, 320, 26):
        R(d, x, 92 + (x // 26) % 3 * 3, x + 9, 92 + (x // 26) % 3 * 3, (140, 200, 214))
    d.polygon([(0, 104), (0, 90), (60, 80), (130, 92), (200, 84), (270, 76), (319, 88), (319, 104)], fill=(96, 140, 70))  # Hügel
    d.polygon([(200, 84), (270, 76), (319, 88), (319, 96), (250, 90)], fill=(74, 116, 58))
    R(d, 0, 104, 319, 179, (128, 164, 76))
    for y in range(108, 180, 9):  # Gras in Streifen, nach vorn dunkler
        R(d, 0, y, 319, y + 3, (116, 152, 70) if y < 140 else (102, 138, 62))
    R(d, 24, 112, 296, 120, (120, 110, 96)); R(d, 24, 112, 296, 113, (160, 150, 130)); R(d, 20, 120, 300, 123, (84, 78, 70))  # Ahu, die Steinplattform
    for i, x in enumerate((40, 84, 132, 180, 226, 270)):  # die Köpfe schauen ins Land
        mini_moai(d, x, 74 + (i % 2) * 4, 34 - (i % 2) * 4)
    R(d, 132, 66, 141, 71, (150, 62, 44))  # einer trägt den roten Hut
    rnd = random.Random(3)
    for _ in range(60):  # Grasbüschel
        x, y = rnd.randrange(320), rnd.randrange(126, 178)
        R(d, x, y, x, y + 2, (70, 110, 50)); R(d, x + 1, y + 1, x + 1, y + 2, (150, 186, 90))
    for x, y, c in ((60, 150, (224, 90, 110)), (112, 166, (86, 170, 204)), (206, 144, (242, 201, 76)), (264, 162, (180, 110, 220)), (18, 170, (63, 193, 176))):  # Ostereier im Gras
        R(d, x, y, x + 5, y + 6, c); R(d, x + 1, y - 1, x + 4, y + 7, c); R(d, x, y + 2, x + 5, y + 3, (250, 248, 236)); R(d, x + 1, y, x + 1, y, (255, 255, 255))
    return im


def bg_wohnung():
    im = canvas(320, 180, (0, 0, 0, 255)); d = ImageDraw.Draw(im)
    R(d, 0, 0, 319, 118, (118, 122, 78))  # Tapete, vergilbt
    for x in range(0, 320, 16):
        R(d, x, 0, x + 1, 118, (104, 108, 68)); R(d, x + 8, 0, x + 8, 118, (130, 134, 88))
    R(d, 0, 118, 319, 124, (70, 56, 40)); R(d, 0, 124, 319, 179, (96, 78, 52))  # Fußleiste, Teppich
    for y in range(128, 180, 8):
        R(d, 0, y, 319, y + 1, (86, 70, 46))
    # Fenster: zu, Rollladen halb unten
    R(d, 196, 18, 292, 92, (58, 46, 34)); R(d, 200, 22, 288, 88, (150, 170, 150)); R(d, 243, 22, 245, 88, (58, 46, 34))
    for y in range(22, 62, 5):
        R(d, 200, y, 288, y + 3, (176, 168, 140)); R(d, 200, y + 4, 288, y + 4, (128, 122, 100))
    R(d, 192, 92, 296, 96, (84, 66, 46))
    # Poster: Börse mit Säulen
    R(d, 28, 20, 92, 78, (40, 44, 60)); R(d, 30, 22, 90, 76, (196, 200, 208))
    d.polygon([(34, 42), (60, 28), (86, 42)], fill=(150, 152, 160)); R(d, 34, 42, 86, 45, (120, 122, 130))
    for x in range(38, 84, 9):
        R(d, x, 46, x + 3, 70, (232, 232, 236)); R(d, x + 3, 46, x + 3, 70, (150, 152, 160))
    R(d, 32, 70, 88, 74, (120, 122, 130)); R(d, 56, 60, 62, 70, (30, 32, 38))  # davor: einer mit dem Rücken zur Kamera
    R(d, 57, 57, 61, 60, (30, 32, 38))
    # Sofa mit Flecken
    R(d, 36, 96, 176, 140, (104, 70, 60)); R(d, 30, 104, 44, 142, (86, 56, 48)); R(d, 168, 104, 182, 142, (86, 56, 48)); R(d, 44, 116, 168, 126, (128, 88, 74))
    R(d, 36, 140, 176, 144, (60, 40, 34)); R(d, 70, 102, 84, 108, (86, 100, 52)); R(d, 130, 118, 140, 122, (86, 100, 52))
    # Sockenstapel, Pizzakartons, Dosen
    for i, (x, y) in enumerate(((210, 150), (216, 144), (208, 138), (214, 132), (222, 152), (228, 146))):
        c = ((224, 224, 214), (150, 156, 164), (196, 180, 150))[i % 3]
        R(d, x, y, x + 13, y + 5, c); R(d, x + 9, y - 3, x + 13, y, c); R(d, x, y + 4, x + 13, y + 5, (110, 112, 104))
    for i in range(4):
        R(d, 252, 150 - i * 5, 300, 154 - i * 5, (196, 150, 96)); R(d, 252, 154 - i * 5, 300, 154 - i * 5, (130, 96, 60))
    R(d, 262, 132, 290, 134, (200, 60, 50))
    for x in (100, 110, 122):
        R(d, x, 150, x + 5, 160, (200, 204, 210)); R(d, x, 153, x + 5, 155, (63, 193, 176))
    # Schwaden und Fliegen
    rnd = random.Random(11)
    for _ in range(14):
        x, y = rnd.randrange(10, 310), rnd.randrange(20, 150)
        for i in range(5):
            R(d, x + (i % 2) * 2, y - i * 3, x + 3 + (i % 2) * 2, y - i * 3, (156, 214, 86) if i < 3 else (206, 240, 138))
    for _ in range(10):
        x, y = rnd.randrange(10, 310), rnd.randrange(10, 170)
        R(d, x, y, x + 1, y, (24, 24, 28)); R(d, x - 1, y - 1, x - 1, y - 1, (230, 236, 240)); R(d, x + 2, y - 1, x + 2, y - 1, (230, 236, 240))
    return im


# ---------- Requisiten der Attacken 48x48 ----------
def fx_stein():  # Steinblick: ein Steinauge mit Strahl
    im = canvas(48, 48); d = ImageDraw.Draw(im)
    S0, S1, S2, S3, S4 = STONE
    d.polygon([(8, 14), (22, 6), (38, 10), (42, 24), (36, 38), (18, 42), (6, 30)], fill=S2)
    d.polygon([(8, 14), (22, 6), (38, 10), (30, 14), (14, 18)], fill=S3); d.polygon([(36, 38), (18, 42), (6, 30), (16, 32), (34, 30)], fill=S1)
    R(d, 14, 19, 33, 29, S0); R(d, 16, 20, 31, 28, (244, 232, 200)); R(d, 21, 20, 27, 28, (242, 201, 76)); R(d, 23, 22, 25, 26, S0)
    R(d, 12, 16, 35, 18, S1)
    return outlined(im)


def fx_braten():  # Sonntagsbraten auf der Platte, dampft
    im = canvas(48, 48); d = ImageDraw.Draw(im)
    d.ellipse((4, 30, 43, 43), fill=(232, 232, 226)); d.ellipse((8, 32, 39, 40), fill=(200, 204, 204))
    d.ellipse((10, 18, 37, 38), fill=(128, 70, 40)); d.ellipse((12, 18, 35, 32), fill=(160, 92, 50)); R(d, 16, 21, 24, 22, (206, 136, 80))
    R(d, 13, 27, 34, 28, (244, 232, 200)); R(d, 20, 18, 21, 36, (244, 232, 200))  # Bratenschnur
    for x, y in ((8, 36), (36, 37), (30, 39)):  # Klöße
        d.ellipse((x, y - 3, x + 6, y + 3), fill=(244, 226, 150))
    for x in (16, 24, 32):
        for i in range(4):
            R(d, x + (i % 2), 14 - i * 3, x + 1 + (i % 2), 15 - i * 3, (244, 244, 240))
    return outlined(im)


def fx_socke():  # Sockenstapel
    im = canvas(48, 48); d = ImageDraw.Draw(im)
    for i, (x, y, c, c2) in enumerate(((8, 34, (224, 224, 214), (170, 172, 162)), (14, 26, (150, 156, 164), (104, 110, 120)), (7, 18, (196, 180, 150), (140, 126, 100)), (15, 10, (224, 224, 214), (170, 172, 162)))):
        R(d, x, y, x + 24, y + 7, c); R(d, x + 18, y - 5, x + 24, y, c); R(d, x, y + 6, x + 24, y + 7, c2); R(d, x + 18, y - 5, x + 24, y - 4, (200, 60, 50) if i % 2 else (63, 193, 176))
        R(d, x + 2, y + 2, x + 4, y + 3, (120, 136, 70))
    for x, y in ((38, 12), (4, 8), (40, 28)):
        for i in range(4):
            R(d, x + (i % 2), y - i * 2, x + 1 + (i % 2), y - i * 2, GREEN[3])
    return outlined(im)


# ---------- Varianten: Overlay über dem echten Gesicht, 32x32, Gesichtsfeld frei ----------
def skin_oster():  # Hasenohren (css: --skin-inset hebt sie über den Rahmen), untere Hälfte leer
    im = canvas(32, 32); d = ImageDraw.Draw(im)
    W, P, B = (246, 242, 232), (236, 160, 176), (206, 200, 188)
    R(d, 8, 3, 12, 15, W); R(d, 9, 1, 11, 3, W); R(d, 9, 5, 11, 13, P); R(d, 8, 14, 12, 15, B)        # linkes Ohr steht
    R(d, 19, 8, 23, 15, W); R(d, 20, 10, 22, 13, P); R(d, 19, 14, 23, 15, B); R(d, 21, 5, 28, 8, W); R(d, 23, 6, 27, 7, P)  # rechtes knickt ab
    R(d, 7, 15, 24, 16, (63, 193, 176)); R(d, 14, 14, 17, 17, (242, 201, 76))  # Haarreif mit Schleife
    return outlined(im)


def skin_putz():  # Kopftuch oben, Gummihandschuhe unten in den Ecken
    im = canvas(32, 32); d = ImageDraw.Draw(im)
    T, T2, Wp = (200, 60, 50), (150, 40, 36), (246, 242, 232)
    R(d, 4, 2, 27, 6, T); R(d, 3, 4, 28, 7, T); R(d, 3, 7, 6, 9, T); R(d, 25, 7, 28, 9, T); R(d, 4, 6, 27, 7, T2)
    for x in (7, 13, 19, 25):
        R(d, x, 3, x, 3, Wp); R(d, x - 3, 5, x - 3, 5, Wp)
    R(d, 25, 0, 29, 3, T); R(d, 28, 3, 31, 6, T); R(d, 27, 1, 28, 2, T2)  # Knoten
    Y, Y2 = (242, 201, 76), (200, 150, 40)
    for x0, sx in ((0, 1), (31, -1)):  # Handschuhe: Stulpe, Hand, Finger
        def X(a, b):
            return (x0 + sx * a, x0 + sx * b) if sx > 0 else (x0 + sx * b, x0 + sx * a)
        a, b = X(0, 7); R(d, a, 27, b, 31, Y); R(d, a, 30, b, 31, Y2)
        a, b = X(0, 7); R(d, a, 22, b, 27, Y)
        for f in (0, 3, 6):
            a, b = X(f, f + 1); R(d, a, 17, b, 22, Y)
        a, b = X(9, 10); R(d, a, 23, b, 25, Y); a, b = X(8, 8); R(d, a, 24, b, 25, Y)
    return outlined(im)


# ---------- Eiersuche: bemaltes Ei mit Fenster für das echte Gesicht, je Seltenheit eine Farbe ----------
EI = {"normal": ((246, 242, 232), (154, 160, 166)), "selten": ((214, 232, 255), (42, 127, 255)), "episch": ((236, 220, 255), (179, 107, 255)), "legendaer": ((255, 244, 200), (247, 201, 72))}


def ei(rarity):
    im = canvas(32, 32); d = ImageDraw.Draw(im)
    hell, farbe = EI[rarity]
    d.ellipse((4, 1, 27, 30), fill=hell); d.ellipse((6, 0, 25, 20), fill=hell)
    for x in range(4, 28):  # Zickzack-Bänder oben und unten
        for y0, c in ((4 + (x % 4 in (1, 2)), farbe), (26 - (x % 4 in (1, 2)), farbe)):
            if im.getpixel((x, y0))[3]:
                im.putpixel((x, y0), farbe + (255,)); im.putpixel((x, y0 + 1), farbe + (255,))
    for x, y in ((6, 14), (25, 14), (6, 20), (25, 20)):  # Punkte am Rand
        if im.getpixel((x, y))[3]:
            R(d, x, y, x, y + 1, farbe)
    fenster = Image.new("L", (32, 32), 0)
    ImageDraw.Draw(fenster).ellipse((8, 7, 23, 25), fill=255)
    im.paste((0, 0, 0, 0), (0, 0), fenster)
    rand = canvas(32, 32); ImageDraw.Draw(rand).ellipse((7, 6, 24, 26), outline=OL)  # Kontur innen am Fenster
    im.alpha_composite(rand)
    return outlined(im)


# ---------- Deko an den Markern und Stops ----------
def deko_eier():  # drei Eier in einer Reihe (über dem Arena-Schild), 32x10
    im = canvas(32, 10); d = ImageDraw.Draw(im)
    for x, c in ((3, (224, 90, 110)), (13, (242, 201, 76)), (23, (63, 193, 176))):
        R(d, x, 3, x + 5, 8, c); R(d, x + 1, 1, x + 4, 8, c); R(d, x, 5, x + 5, 5, (250, 248, 236)); R(d, x + 1, 2, x + 1, 2, (255, 255, 255))
    return outlined(im)


def deko_leine():  # Wäscheleine mit Socke, Unterhemd, Handtuch, 40x14
    im = canvas(40, 14); d = ImageDraw.Draw(im)
    R(d, 0, 2, 39, 2, (90, 70, 50))
    R(d, 3, 3, 6, 9, (224, 224, 214)); R(d, 3, 9, 9, 11, (224, 224, 214)); R(d, 3, 3, 6, 3, (200, 60, 50))
    R(d, 13, 3, 22, 12, (246, 242, 232)); R(d, 16, 3, 19, 5, (0, 0, 0, 0)); R(d, 13, 11, 22, 12, (206, 200, 188))
    R(d, 27, 3, 36, 12, (63, 193, 176)); R(d, 27, 6, 36, 7, (246, 242, 232)); R(d, 27, 11, 36, 12, (40, 150, 136))
    for x in (4, 14, 21, 28, 35):
        R(d, x, 1, x, 3, (242, 201, 76))
    return outlined(im)


def deko_eimer():  # Putzeimer mit Schaum und Lappen, 16x16
    im = canvas(16, 16); d = ImageDraw.Draw(im)
    d.polygon([(3, 7), (12, 7), (11, 14), (4, 14)], fill=(42, 127, 255)); R(d, 3, 7, 12, 8, (120, 180, 255)); R(d, 4, 13, 11, 14, (26, 90, 190))
    R(d, 4, 5, 6, 7, (255, 255, 255)); R(d, 7, 4, 10, 7, (255, 255, 255)); R(d, 10, 6, 12, 7, (236, 244, 255))
    R(d, 2, 3, 2, 8, (150, 156, 164)); R(d, 13, 3, 13, 8, (150, 156, 164)); R(d, 2, 2, 13, 2, (150, 156, 164))
    R(d, 11, 9, 14, 10, (242, 201, 76))
    return outlined(im)


def icon_sperrmuell():  # Sperrmüllhaufen: Röhrenfernseher, Stuhl, Karton, Matratze
    im = canvas(32, 32); d = ImageDraw.Draw(im)
    R(d, 2, 24, 29, 28, (196, 180, 150)); R(d, 2, 27, 29, 28, (140, 126, 100))  # Matratze
    for x in range(4, 28, 4):
        R(d, x, 24, x, 26, (63, 193, 176))
    R(d, 4, 12, 17, 23, (70, 74, 84)); R(d, 6, 14, 13, 21, (150, 190, 200)); R(d, 7, 15, 9, 16, (226, 240, 244)); R(d, 15, 15, 16, 16, (200, 60, 50)); R(d, 15, 19, 16, 20, (40, 44, 52))
    R(d, 8, 8, 8, 11, (40, 44, 52)); R(d, 12, 9, 12, 11, (40, 44, 52)); R(d, 6, 6, 8, 8, (40, 44, 52)); R(d, 12, 7, 14, 9, (40, 44, 52))  # Antenne
    R(d, 19, 15, 28, 23, (196, 150, 96)); R(d, 19, 15, 28, 16, (224, 184, 130)); R(d, 23, 15, 24, 23, (150, 110, 66))  # Karton
    R(d, 20, 4, 21, 14, (128, 88, 60)); R(d, 20, 4, 27, 5, (128, 88, 60)); R(d, 26, 4, 27, 14, (128, 88, 60)); R(d, 20, 9, 27, 10, (160, 112, 76))  # Stuhl, kopfüber
    return outlined(im)


# ---------- Trödelalbum: 24 Stücke, 6 Spalten x 4 Zeilen, jede Zelle 32x32 (Reihenfolge wie js/jahr/m04-ostern/b/troedel.js) ----------
def t_controller(d):
    R(d, 6, 12, 25, 20, (40, 44, 52)); R(d, 4, 14, 9, 25, (40, 44, 52)); R(d, 22, 14, 27, 25, (40, 44, 52))
    R(d, 8, 15, 10, 15, (150, 156, 164)); R(d, 9, 14, 9, 16, (150, 156, 164)); R(d, 21, 14, 22, 15, (200, 60, 50)); R(d, 23, 16, 24, 17, (63, 193, 176))
    R(d, 12, 19, 14, 21, (90, 96, 106)); R(d, 17, 19, 19, 21, (90, 96, 106)); R(d, 15, 8, 16, 11, (90, 96, 106)); R(d, 14, 6, 17, 7, (200, 60, 50))  # Stummel, wo das Kabel war


def t_bluray(d):
    d.ellipse((5, 5, 26, 26), fill=(190, 200, 214)); d.ellipse((8, 8, 23, 23), fill=(120, 170, 230)); d.ellipse((13, 13, 18, 18), fill=(246, 242, 232))
    R(d, 15, 15, 16, 16, (40, 44, 52)); R(d, 9, 11, 11, 13, (226, 240, 255)); R(d, 19, 20, 22, 21, (180, 110, 220))


def t_netzteil(d):
    R(d, 5, 12, 22, 24, (40, 44, 52)); R(d, 5, 12, 22, 13, (90, 96, 106)); R(d, 8, 16, 12, 20, (242, 201, 76)); R(d, 15, 16, 19, 16, (90, 96, 106)); R(d, 15, 19, 19, 19, (90, 96, 106))
    R(d, 23, 17, 27, 18, (40, 44, 52)); R(d, 27, 10, 28, 18, (40, 44, 52)); R(d, 26, 6, 29, 10, (150, 156, 164))
    for x, y in ((3, 8), (1, 12), (3, 26)):
        R(d, x, y, x + 1, y, (242, 201, 76))


def t_wallet(d):
    R(d, 4, 10, 27, 22, (24, 26, 32)); R(d, 4, 15, 27, 16, (90, 96, 106)); R(d, 6, 12, 14, 13, (150, 156, 164))
    R(d, 18, 17, 25, 21, (247, 147, 26)); R(d, 20, 18, 21, 20, (255, 255, 255)); R(d, 22, 18, 23, 20, (255, 255, 255)); R(d, 8, 23, 23, 24, (60, 64, 72))


def t_kabel(d):
    for i, c in enumerate(((40, 44, 52), (200, 60, 50), (242, 201, 76), (63, 193, 176))):
        d.arc((4 + i * 2, 6 + i * 3, 24 + i * 2, 20 + i * 3), 0, 360, fill=c); d.line([(8 + i * 5, 22), (6 + i * 6, 27)], fill=c)
    R(d, 5, 26, 8, 28, (150, 156, 164)); R(d, 22, 26, 25, 28, (150, 156, 164))


def t_schild(d):
    R(d, 4, 8, 27, 22, (242, 201, 76)); R(d, 4, 8, 27, 9, (255, 236, 150)); R(d, 7, 12, 24, 14, (200, 60, 50)); R(d, 9, 17, 22, 18, (40, 44, 52)); R(d, 15, 3, 16, 8, (150, 156, 164)); R(d, 22, 20, 27, 22, (200, 150, 40))


def t_mms(d):
    R(d, 8, 9, 23, 26, (150, 100, 60)); R(d, 7, 6, 24, 9, (200, 60, 50)); R(d, 8, 13, 23, 20, (242, 201, 76))
    for x, y, c in ((10, 15, (200, 60, 50)), (15, 16, (63, 193, 176)), (19, 14, (42, 127, 255)), (13, 18, (90, 160, 70))):
        R(d, x, y, x + 2, y + 1, c)
    R(d, 9, 22, 12, 24, (110, 132, 70)); R(d, 18, 23, 21, 24, (110, 132, 70))  # Patina


def t_karte(d):
    R(d, 4, 9, 27, 23, (63, 193, 176)); R(d, 4, 12, 27, 14, (40, 44, 52)); R(d, 7, 17, 15, 18, (246, 242, 232)); R(d, 7, 20, 12, 20, (246, 242, 232))
    d.line([(5, 22), (26, 10)], fill=(200, 60, 50), width=2)  # abgelaufen: durchgestrichen


def t_tuete(d):
    R(d, 6, 10, 21, 27, (246, 242, 232)); R(d, 6, 10, 21, 11, (206, 200, 188)); d.arc((9, 4, 18, 14), 180, 360, fill=(90, 70, 50))
    R(d, 12, 14, 25, 27, (42, 127, 255)); d.arc((15, 9, 22, 18), 180, 360, fill=(26, 90, 190)); R(d, 14, 19, 23, 21, (246, 242, 232))
    R(d, 17, 20, 26, 28, (246, 242, 232)); R(d, 19, 23, 24, 24, (42, 127, 255))


def t_gutschein(d):
    R(d, 3, 10, 28, 22, (236, 160, 176)); R(d, 3, 10, 28, 11, (255, 210, 220))
    for y in range(11, 22, 3):
        R(d, 20, y, 20, y + 1, (160, 90, 110))
    d.ellipse((7, 12, 15, 20), fill=(242, 201, 76)); R(d, 10, 14, 12, 18, (200, 150, 40)); R(d, 22, 14, 26, 15, (160, 90, 110)); R(d, 22, 18, 25, 18, (160, 90, 110))


def t_bon(d):
    pts = [(10, 2), (20, 2), (20, 8), (22, 12), (19, 17), (22, 22), (20, 29), (10, 29), (11, 22), (8, 17), (11, 12), (9, 8)]
    d.polygon(pts, fill=(246, 242, 232))
    for y in range(5, 28, 3):
        R(d, 12, y, 17 + (y % 2), y, (120, 122, 130))
    R(d, 12, 26, 18, 27, (40, 44, 52))


def t_handschuh(d):
    R(d, 9, 12, 20, 24, (236, 110, 140)); R(d, 10, 6, 12, 12, (236, 110, 140)); R(d, 14, 5, 16, 12, (236, 110, 140)); R(d, 18, 7, 20, 12, (236, 110, 140)); R(d, 21, 14, 24, 17, (236, 110, 140))
    R(d, 9, 24, 20, 27, (246, 242, 232)); R(d, 11, 15, 18, 15, (255, 190, 206))


def t_deo(d):
    R(d, 11, 10, 20, 27, (63, 193, 176)); R(d, 12, 6, 19, 10, (40, 150, 136)); R(d, 13, 3, 18, 6, (246, 242, 232)); R(d, 11, 14, 20, 18, (246, 242, 232)); R(d, 13, 15, 18, 16, (40, 44, 52))
    R(d, 9, 20, 22, 23, (242, 201, 76)); R(d, 10, 21, 21, 21, (200, 60, 50))  # Preisschild klebt noch


def t_socke(d):
    R(d, 12, 4, 19, 22, (224, 224, 214)); R(d, 12, 20, 26, 27, (224, 224, 214)); R(d, 12, 4, 19, 6, (200, 60, 50)); R(d, 22, 24, 26, 27, (170, 172, 162)); R(d, 14, 11, 16, 14, (120, 136, 70))
    for x, y in ((6, 9), (24, 8), (7, 18)):
        R(d, x, y, x + 1, y, GREEN[3]); R(d, x + 1, y - 2, x + 2, y - 2, GREEN[3])


def t_duschgel(d):
    R(d, 10, 9, 21, 27, (42, 127, 255)); R(d, 13, 5, 18, 9, (26, 90, 190)); R(d, 12, 13, 19, 19, (226, 240, 255)); R(d, 14, 15, 17, 17, (42, 127, 255))
    R(d, 8, 7, 23, 8, (242, 201, 76)); R(d, 8, 7, 9, 12, (242, 201, 76)); R(d, 22, 7, 23, 12, (242, 201, 76))  # Siegel


def t_foto(d):
    R(d, 4, 6, 27, 26, (246, 242, 232)); R(d, 6, 8, 25, 21, (150, 190, 214)); d.polygon([(9, 13), (15, 9), (21, 13)], fill=(196, 200, 208))
    for x in (10, 14, 18):
        R(d, x, 14, x + 1, 20, (232, 232, 236))
    R(d, 14, 16, 17, 21, (30, 32, 38)); R(d, 15, 14, 16, 15, (30, 32, 38))  # Rückansicht


def t_duftbaum(d):
    d.polygon([(15, 4), (22, 13), (19, 13), (24, 20), (7, 20), (12, 13), (9, 13)], fill=(110, 132, 70)); R(d, 14, 20, 17, 25, (110, 132, 70))
    R(d, 15, 1, 16, 4, (150, 156, 164)); R(d, 12, 15, 13, 16, (80, 96, 50)); R(d, 18, 17, 19, 18, (80, 96, 50))
    R(d, 9, 27, 22, 28, (150, 156, 164))


def t_putzmittel(d):
    R(d, 9, 13, 20, 27, (120, 200, 240)); R(d, 12, 9, 17, 13, (120, 200, 240)); R(d, 11, 5, 21, 8, (200, 60, 50)); R(d, 20, 8, 22, 10, (200, 60, 50)); R(d, 11, 16, 18, 22, (246, 242, 232))
    R(d, 13, 18, 16, 20, (242, 201, 76)); R(d, 23, 6, 24, 6, (226, 240, 255))


def t_pyramide(d):
    for row, n in enumerate((1, 2, 3)):
        for i in range(n):
            x, y = 13 - row * 4 + i * 8, 6 + row * 8
            R(d, x, y, x + 5, y + 6, (200, 204, 210)); R(d, x, y + 2, x + 5, y + 4, (63, 193, 176)); R(d, x + 1, y, x + 4, y, (150, 156, 164))


def t_visitenkarte(d):
    R(d, 3, 9, 28, 23, (246, 242, 232)); R(d, 3, 22, 28, 23, (206, 200, 188)); R(d, 6, 12, 10, 16, (26, 60, 140)); R(d, 13, 12, 24, 13, (40, 44, 52)); R(d, 13, 15, 21, 15, (120, 122, 130)); R(d, 6, 19, 25, 19, (242, 201, 76))


def t_zettel(d):
    R(d, 6, 5, 25, 27, (255, 244, 170)); R(d, 6, 5, 25, 7, (242, 201, 76)); d.line([(9, 22), (13, 17), (16, 19), (22, 10)], fill=(90, 160, 70), width=2); R(d, 20, 9, 23, 10, (90, 160, 70)); R(d, 22, 10, 23, 13, (90, 160, 70))


def t_staub(d):
    d.ellipse((6, 12, 20, 24), fill=(170, 164, 150)); d.ellipse((14, 9, 26, 21), fill=(150, 144, 132)); d.ellipse((10, 17, 24, 27), fill=(190, 184, 170))
    R(d, 12, 15, 13, 15, (110, 104, 96)); R(d, 19, 14, 20, 14, (110, 104, 96)); R(d, 16, 21, 17, 21, (110, 104, 96)); R(d, 22, 22, 24, 23, (247, 147, 26))


def t_handschuh_weiss(d):
    R(d, 9, 13, 21, 26, (250, 250, 246)); R(d, 10, 5, 12, 13, (250, 250, 246)); R(d, 14, 4, 16, 13, (250, 250, 246)); R(d, 18, 5, 20, 13, (250, 250, 246)); R(d, 22, 15, 25, 18, (250, 250, 246))
    R(d, 9, 24, 21, 26, (214, 214, 206)); R(d, 14, 4, 16, 5, (120, 110, 100))  # die Fingerspitze: Staub gefunden


def t_handtasche(d):
    R(d, 5, 13, 26, 26, (128, 60, 40)); R(d, 5, 13, 26, 15, (160, 84, 56)); d.arc((9, 4, 22, 20), 180, 360, fill=(90, 40, 28), width=2); R(d, 14, 16, 17, 19, (242, 201, 76)); R(d, 5, 25, 26, 26, (90, 40, 28))


TROEDEL = [t_controller, t_bluray, t_netzteil, t_wallet, t_kabel, t_schild, t_mms, t_karte, t_tuete, t_gutschein, t_bon, t_handschuh,
           t_deo, t_socke, t_duschgel, t_foto, t_duftbaum, t_putzmittel, t_pyramide, t_visitenkarte, t_zettel, t_staub, t_handschuh_weiss, t_handtasche]


def troedel():
    sheet = canvas(6 * 32, 4 * 32)
    for i, f in enumerate(TROEDEL):
        im = canvas(32, 32); f(ImageDraw.Draw(im))
        sheet.alpha_composite(outlined(im), (i % 6 * 32, i // 6 * 32))
    return sheet


BILDER = {
    "bg-osterinsel": lambda: save(bg_osterinsel(), "bg-osterinsel", 4, rgb=True),
    "bg-wohnung": lambda: save(bg_wohnung(), "bg-wohnung", 4, rgb=True),
    "fx-stein": lambda: save(fx_stein(), "fx-stein", 4),
    "fx-braten": lambda: save(fx_braten(), "fx-braten", 4),
    "fx-socke": lambda: save(fx_socke(), "fx-socke", 4),
    "skin-oster": lambda: save(skin_oster(), "skin-oster", 2),
    "skin-putz": lambda: save(skin_putz(), "skin-putz", 2),
    **{f"ei-{k}": (lambda k=k: save(ei(k), f"ei-{k}", 2)) for k in EI},
    "deko-eier": lambda: save(deko_eier(), "deko-eier", 2),
    "deko-leine": lambda: save(deko_leine(), "deko-leine", 2),
    "deko-eimer": lambda: save(deko_eimer(), "deko-eimer", 2),
    "icon-sperrmuell": lambda: save(icon_sperrmuell(), "icon-sperrmuell", 2),
    "troedel": lambda: save(troedel(), "troedel", 2),
    "boss-moai": lambda: save(moai("hildegard"), "boss-moai", 4),
    "boss-moai-wut": lambda: save(moai("hildegard", wut=True), "boss-moai-wut", 4),
    "boss-moai-christian": lambda: save(moai("christian", hut=False), "boss-moai-christian", 4),
    "boss-moai-micha": lambda: save(moai("micha", hut=False), "boss-moai-micha", 4),
    "boss-mief": lambda: save(mief(), "boss-mief", 4),
}

if __name__ == "__main__":
    for name in sys.argv[1:] or BILDER:
        BILDER[name]()
