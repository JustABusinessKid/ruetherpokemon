"""Lichterkrieg mit den Rubberts (m12), Agent B: alle Bilder der Welt, gezeichnet mit Pillow im Stil des Art-Kits
(harte Pixel, dunkelgrüne Kontur, keine Glättung). Aufruf im Projektordner: python art/jahr/m12-lichterkrieg/b/zeichnen.py
Vater Rubbert in Lichterkette ist das gemeinsame Boss-Bild (art/boss-vater-rubbert.png) mit einer Lichterkette darüber,
Stefan mit Schild die gemeinsame Quest-Figur (art/q-bernd.png) mit Protestschild. Nirgends lesbarer Text, keine Fotos.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
INK = (22, 58, 44, 255)
GOLD, AMBER, TEAL, RED, CREAM = (242, 201, 76), (224, 165, 43), (63, 193, 176), (176, 59, 43), (244, 232, 200)
WHITE, NIGHT, SNOW, SNOW_D = (255, 255, 255), (12, 16, 30), (226, 234, 242), (178, 196, 214)
KABEL = (30, 92, 62)
BUNT = [(232, 72, 60), GOLD, TEAL, (96, 150, 240), (240, 130, 200)]
WARM = [(255, 233, 168), GOLD]


def kontur(im):
    """1 px dunkelgrüne Kontur um alles Deckende."""
    a = im.split()[3].point(lambda v: 255 if v > 200 else 0)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    return out


class Bild:
    """Leinwand in Kunst-Pixeln; fertig() zieht die Kontur und vergrößert ohne Glättung."""

    def __init__(self, n=32):
        self.im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def r(self, x0, y0, x1, y1, c):
        self.d.rectangle((x0, y0, x1, y1), fill=c)
        return self

    def p(self, pts, c):
        for x, y in pts:
            self.d.point((x, y), fill=c)
        return self

    def fertig(self, name, groesse=64, mit_kontur=True):
        im = kontur(self.im) if mit_kontur else self.im
        im = im.resize((groesse, groesse), Image.NEAREST)
        im.save(OUT / f"{name}.png")
        print("ok", name)
        return im


def strecke(a, b):
    """Punkte einer Linie von a nach b (ganze Pixel)."""
    (x0, y0), (x1, y1) = a, b
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    return [(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) for i in range(n + 1)]


def kette(d, punkte, farben, jede=4, versatz=0, an=lambda i: True, dunkel=(70, 84, 70)):
    """Kabel entlang der Punkte, alle `jede` Pixel eine Birne (2x2); an(i) entscheidet, ob Birne i leuchtet."""
    weg = []
    for a, b in zip(punkte, punkte[1:]):
        weg += strecke(a, b)[:-1]
    weg.append(punkte[-1])
    for x, y in weg:
        d.point((x, y), fill=KABEL)
    for n, i in enumerate(range(versatz, len(weg), jede)):
        x, y = weg[i]
        d.rectangle((x, y, x + 1, y + 1), fill=farben[n % len(farben)] if an(n) else dunkel)


# ---------- Boss: Vater Rubbert in Lichterkette ----------
def boss(name, wut=False):
    im = Image.open(ROOT / "art" / "boss-vater-rubbert.png").convert("RGBA").resize((64, 64), Image.NEAREST)
    if wut:  # roter Kopf: Hauttöne nach Rot schieben (nur im Gesichtsfeld)
        px = im.load()
        for y in range(18, 42):
            for x in range(12, 50):
                r, g, b, a = px[x, y]
                if a and r > 190 and 120 < g < 200 and b < 170:
                    px[x, y] = (min(255, r + 20), max(0, g - 45), max(0, b - 45), a)
    d = ImageDraw.Draw(im)
    an = (lambda i: True) if wut else (lambda i: i % 3 != 2)
    kette(d, [(11, 13), (20, 15), (32, 16), (44, 15), (53, 13)], BUNT, 4, 1, an)             # um den Hut
    kette(d, [(9, 47), (18, 50), (30, 55), (42, 59), (50, 62)], BUNT, 4, 0, an)              # quer über die Brust
    kette(d, [(50, 46), (40, 49), (28, 52), (16, 57), (9, 61)], BUNT, 4, 2, an)              # und zurück
    kette(d, [(18, 42), (24, 45), (32, 46), (40, 45), (46, 42)], BUNT, 4, 1, an)             # um den Hals
    if wut:  # Noten: die Kette blinkt im Takt
        noten = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
        n = ImageDraw.Draw(noten)
        for x, y, c in ((2, 22, TEAL), (57, 30, GOLD), (4, 36, (240, 130, 200))):
            n.rectangle((x, y + 5, x + 2, y + 7), fill=c)
            n.rectangle((x + 2, y, x + 2, y + 6), fill=c)
            n.rectangle((x + 3, y, x + 4, y + 1), fill=c)
        im.alpha_composite(kontur(noten))
    im.resize((256, 256), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


# ---------- Kulisse der Arena „Vorgarten Rubbert“ ----------
def kulisse():
    """320x180 (x4 = 1280x720): Nacht, links Hildegards Haus in Warmweiß, in der Mitte und rechts das Nachbarhaus der
    Rubberts mit allem, was blinkt. Tür mit Kranz im Handy-Ausschnitt (mittlere 82 Kunst-Pixel)."""
    w, h = 320, 180
    im = Image.new("RGB", (w, h), NIGHT)
    d = ImageDraw.Draw(im)
    for i, c in enumerate(((16, 22, 44), (22, 30, 58), (30, 40, 74))):
        d.rectangle((0, 40 + i * 14, w, 54 + i * 14), fill=c)
    seed = 12
    for _ in range(90):  # Sterne und Schneeflocken
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        x, y = seed % w, (seed >> 9) % 120
        d.point((x, y), fill=WHITE if seed % 3 else (190, 204, 230))
    # Hildegards Haus (links, angeschnitten): cremefarbene Wand, rotes Dach, eine warmweiße Kette
    d.polygon([(0, 52), (58, 52), (74, 78), (0, 78)], fill=(150, 52, 40))
    d.rectangle((0, 50, 58, 53), fill=SNOW)
    d.rectangle((0, 78, 66, 132), fill=(214, 200, 168))
    for x, y in ((10, 88), (38, 88)):
        d.rectangle((x, y, x + 15, y + 17), fill=(60, 44, 30))
        d.rectangle((x + 1, y + 1, x + 14, y + 16), fill=(250, 214, 120))
        d.rectangle((x + 7, y + 1, x + 8, y + 16), fill=(60, 44, 30))
    kette(d, [(0, 80), (22, 82), (44, 80), (66, 82)], WARM, 5)
    # Haus der Rubberts: blaugraue Wand, dunkles Dach mit Schnee
    d.polygon([(84, 44), (306, 44), (320, 70), (320, 76), (72, 76)], fill=(44, 52, 76))
    d.rectangle((84, 42, 306, 46), fill=SNOW)
    d.rectangle((120, 30, 132, 44), fill=(96, 60, 50))  # Schornstein
    d.rectangle((118, 28, 134, 31), fill=SNOW)
    d.rectangle((80, 76, 320, 134), fill=(112, 142, 168))
    for y in range(84, 134, 8):
        d.rectangle((80, y, 320, y), fill=(98, 126, 152))
    for x in (92, 200, 262):  # Fenster, hell erleuchtet, mit Kette drumherum
        d.rectangle((x, 86, x + 27, 112), fill=(40, 46, 66))
        d.rectangle((x + 2, 88, x + 25, 110), fill=(255, 226, 130))
        d.rectangle((x + 13, 88, x + 14, 110), fill=(40, 46, 66))
        d.rectangle((x + 2, 98, x + 25, 99), fill=(40, 46, 66))
        kette(d, [(x - 2, 84), (x + 28, 84), (x + 28, 114), (x - 2, 114), (x - 2, 84)], BUNT, 4)
    # Tür in der Mitte mit Kranz und Stufen
    d.rectangle((146, 88, 174, 134), fill=(40, 46, 66))
    d.rectangle((148, 90, 172, 134), fill=(120, 44, 40))
    d.ellipse((153, 96, 167, 110), fill=(36, 110, 66))
    d.ellipse((157, 100, 163, 106), fill=(120, 44, 40))
    d.rectangle((158, 108, 162, 110), fill=(232, 72, 60))
    d.rectangle((169, 112, 170, 114), fill=GOLD)
    kette(d, [(143, 134), (143, 85), (177, 85), (177, 134)], BUNT, 4, 2)
    d.rectangle((140, 134, 180, 137), fill=(150, 150, 160))
    # Dachkante: zwei Reihen, die untere hängt in Bögen (Eiszapfen-Kette)
    kette(d, [(74, 77), (320, 77)], BUNT, 4)
    for x in range(78, 320, 12):
        kette(d, [(x, 78), (x + 3, 83), (x + 6, 84), (x + 9, 83), (x + 12, 78)], WARM, 3, 1)
    kette(d, [(86, 44), (304, 44)], BUNT, 5, 2)
    # Stern auf dem Dach
    for dx, dy in ((0, -9), (-2, -5), (2, -5), (-7, -4), (7, -4), (-4, 0), (4, 0), (-6, 5), (6, 5), (0, 2)):
        d.rectangle((230 + dx - 1, 26 + dy - 1, 230 + dx + 1, 26 + dy + 1), fill=GOLD)
    d.rectangle((228, 22, 232, 30), fill=(255, 240, 170))
    d.rectangle((229, 32, 231, 42), fill=(90, 90, 100))
    # Boden: Schnee, geräumter Weg zur Tür, Zaun
    d.rectangle((0, 132, w, h), fill=SNOW)
    d.polygon([(146, 137), (174, 137), (196, 180), (124, 180)], fill=(150, 150, 160))
    for y, c in ((140, SNOW_D), (156, SNOW_D), (170, (200, 214, 228))):
        for x in range((y * 7) % 23, w, 46):
            if not 118 < x < 196:
                d.rectangle((x, y, x + 12, y), fill=c)
    for x in range(0, w, 14):  # Lattenzaun vorn, mit Kette
        if 110 < x < 200:
            continue
        d.rectangle((x + 2, 158, x + 7, 176), fill=(170, 130, 86))
        d.rectangle((x + 3, 156, x + 6, 158), fill=(170, 130, 86))
        d.rectangle((x + 2, 157, x + 7, 157), fill=SNOW)
    for a, b in ((0, 108), (204, 320)):
        d.rectangle((a, 164, b, 165), fill=(140, 104, 66))
        kette(d, [(a, 162), (b, 162)], BUNT, 5)
    # Aufblas-Rentier rechts im Schnee (braun, rote Nase, Gebläse)
    d.rectangle((262, 132, 290, 148), fill=(150, 98, 60))
    d.rectangle((264, 148, 268, 158), fill=(150, 98, 60))
    d.rectangle((284, 148, 288, 158), fill=(150, 98, 60))
    d.rectangle((284, 120, 298, 134), fill=(166, 112, 70))
    d.rectangle((296, 127, 300, 131), fill=(232, 72, 60))
    d.rectangle((288, 124, 289, 125), fill=NIGHT)
    for x in (284, 294):
        d.rectangle((x, 110, x + 1, 120), fill=(214, 190, 140))
        d.rectangle((x - 3, 112, x + 4, 113), fill=(214, 190, 140))
    d.rectangle((262, 136, 290, 137), fill=(232, 72, 60))
    d.rectangle((252, 152, 260, 158), fill=(70, 76, 90))
    # Leuchtender Schneemann links im Vorgarten, Kabeltrommel und Mehrfachsteckdose neben der Tür
    d.ellipse((92, 138, 110, 156), fill=WHITE)
    d.ellipse((95, 126, 107, 140), fill=WHITE)
    d.rectangle((99, 131, 100, 132), fill=NIGHT)
    d.rectangle((103, 131, 104, 132), fill=NIGHT)
    d.rectangle((101, 134, 105, 135), fill=AMBER)
    d.rectangle((96, 123, 106, 126), fill=(40, 46, 66))
    d.ellipse((184, 140, 198, 154), fill=(224, 120, 40))
    d.ellipse((188, 144, 194, 150), fill=(60, 60, 70))
    d.rectangle((200, 150, 214, 153), fill=CREAM)
    for x in (202, 206, 210):
        d.rectangle((x, 151, x + 1, 152), fill=NIGHT)
    kette(d, [(191, 154), (196, 158), (206, 156), (207, 153)], [KABEL], 99)
    im.resize((w * 4, h * 4), Image.NEAREST).save(OUT / "bg-vorgarten.png")
    print("ok bg-vorgarten")


# ---------- Attacken (128x128 aus 32 Kunst-Pixeln) ----------
def fx():
    b = Bild(32)  # Blinkmodus: greller Blitzstern
    for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
        for s in (-1, 1):
            for i in range(3, 14 if dx * dy == 0 else 10):
                b.r(15 + dx * i * s, 15 + dy * i * s, 16 + dx * i * s, 16 + dy * i * s, GOLD if i > 6 else (255, 240, 170))
    b.r(11, 11, 20, 20, (255, 240, 170)).r(13, 13, 18, 18, WHITE)
    for (x, y), c in zip(((4, 6), (26, 5), (5, 25), (25, 26)), BUNT):
        b.r(x, y, x + 1, y + 1, c)
    b.fertig("fx-blink", 128)

    b = Bild(32)  # Aufblas-Rentier
    braun, hell = (158, 104, 62), (190, 136, 88)
    b.r(6, 14, 22, 23, braun).r(8, 15, 20, 17, hell)
    b.r(7, 23, 10, 29, braun).r(18, 23, 21, 29, braun).r(6, 29, 11, 30, (60, 44, 30)).r(17, 29, 22, 30, (60, 44, 30))
    b.r(19, 6, 27, 15, braun).r(21, 7, 25, 9, hell)
    b.r(27, 10, 29, 13, (232, 72, 60)).r(22, 9, 23, 10, NIGHT)
    for x in (20, 25):
        b.r(x, 1, x, 6, (214, 190, 140)).r(x - 2, 2, x + 2, 2, (214, 190, 140)).r(x - 1, 4, x + 1, 4, (214, 190, 140))
    b.r(6, 18, 22, 19, (232, 72, 60)).r(13, 18, 15, 19, GOLD)
    b.r(3, 15, 5, 17, braun).r(2, 21, 5, 23, (90, 96, 110))  # Schwanz, Ventil
    b.fertig("fx-rentier", 128)

    b = Bild(32)  # Stromschlag
    blitz = [(18, 1), (10, 14), (15, 14), (9, 30), (23, 12), (17, 12), (22, 1)]
    b.d.polygon(blitz, fill=GOLD)
    b.d.line([(18, 3), (13, 13), (17, 13), (13, 25)], fill=(255, 244, 190))
    for x, y in ((4, 8), (26, 20), (5, 22), (27, 6)):
        b.r(x, y, x + 1, y, TEAL).r(x, y, x, y + 1, TEAL)
    b.fertig("fx-blitz", 128)

    b = Bild(32)  # Küstenbengel-Gutschein: Karte mit Fisch und Schleife, kein Text
    b.r(3, 8, 28, 24, CREAM).r(3, 8, 28, 9, (224, 208, 170))
    b.r(7, 14, 15, 18, TEAL).r(5, 15, 6, 17, TEAL).p([(16, 15), (16, 17), (17, 14), (17, 18)], TEAL).r(8, 15, 8, 15, NIGHT)
    b.r(19, 13, 25, 13, (150, 140, 120)).r(19, 16, 25, 16, (150, 140, 120)).r(19, 19, 23, 19, (150, 140, 120))
    b.r(21, 8, 23, 24, RED).r(18, 5, 21, 8, RED).r(23, 5, 26, 8, RED).r(21, 6, 23, 8, (220, 90, 70))
    b.fertig("fx-gutschein", 128)

    b = Bild(32)  # Sicherung raus: Sicherungskasten, ein Schalter unten, Funke
    b.r(4, 3, 27, 28, (120, 128, 140)).r(6, 5, 25, 26, (70, 78, 92))
    for i, x in enumerate((8, 12, 16, 20)):
        unten = i == 2
        b.r(x, 8, x + 2, 20, (40, 46, 58)).r(x, 15 if unten else 9, x + 2, 19 if unten else 13, RED if unten else CREAM)
    b.r(8, 22, 22, 24, (40, 46, 58)).r(9, 23, 10, 23, RED)
    for x, y in ((18, 4), (20, 2), (22, 5), (15, 2)):
        b.r(x, y, x, y, GOLD)
    b.r(17, 21, 18, 22, GOLD)
    b.fertig("fx-sicherung", 128)

    b = Bild(32)  # Synchron zur Musik: Noten mit Birnen
    for x, y, c in ((5, 10, TEAL), (17, 5, GOLD)):
        b.r(x, y + 12, x + 4, y + 16, c).r(x + 4, y, x + 5, y + 14, c).r(x + 6, y, x + 10, y + 3, c)
    for (x, y), c in zip(((2, 4), (27, 22), (13, 26), (26, 3)), BUNT):
        b.r(x, y, x + 2, y + 2, c)
    b.fertig("fx-note", 128)

    b = Bild(32)  # Kabelsalat: Kabeltrommel mit loser Lichterkette
    b.d.ellipse((4, 6, 24, 26), fill=(224, 120, 40))
    b.d.ellipse((8, 10, 20, 22), fill=(60, 60, 70))
    b.d.ellipse((12, 14, 16, 18), fill=(224, 120, 40))
    b.r(12, 26, 16, 29, (90, 96, 110))
    kette(b.d, [(22, 20), (26, 24), (24, 28), (29, 30)], BUNT, 3)
    kette(b.d, [(22, 10), (27, 7), (25, 3), (30, 2)], BUNT, 3, 1)
    b.fertig("fx-kabel", 128)


# ---------- Varianten: Overlay über dem echten Gesicht (das Gesichtsfeld bleibt frei) ----------
def skins():
    for name, schieb in (("a", 0), ("b", 1)):  # zwei Bilder = Blinken (CSS wechselt im Takt)
        b = Bild(32)
        farben = BUNT[schieb:] + BUNT[:schieb]
        an = lambda i, s=schieb: (i + s) % 2 == 0
        kette(b.d, [(0, 2), (5, 5), (10, 6), (15, 3), (20, 6), (25, 5), (30, 2)], farben, 3, 0, an)    # Girlande über dem Kopf
        kette(b.d, [(1, 4), (2, 12), (1, 20), (2, 29)], farben, 4, 1, an)                               # links herunter
        kette(b.d, [(29, 4), (28, 12), (29, 20), (28, 29)], farben, 4, 2, an)                            # rechts herunter
        kette(b.d, [(2, 29), (9, 30), (15, 29), (22, 30), (28, 29)], farben, 3, 1, an)                   # unten entlang
        b.fertig(f"skin-lichterkette-{name}", 64)
    b = Bild(32)  # Rüther des Jahres: goldene Krone oben, Medaille unten rechts
    b.r(9, 3, 22, 7, GOLD).r(9, 6, 22, 7, AMBER)
    for x in (9, 15, 21):
        b.r(x, 0, x + 1, 3, GOLD)
    b.r(12, 2, 12, 3, GOLD).r(19, 2, 19, 3, GOLD)
    b.r(10, 5, 11, 5, RED).r(15, 5, 16, 5, TEAL).r(20, 5, 21, 5, RED)
    b.r(23, 19, 25, 24, RED).r(27, 19, 29, 24, (96, 150, 240))
    b.d.ellipse((22, 23, 30, 31), fill=GOLD)
    b.r(25, 25, 27, 29, (255, 240, 170)).r(24, 26, 28, 28, (255, 240, 170))
    b.fertig("skin-jahr2027", 64)


# ---------- Deko des Lichterduells ----------
def deko():
    b = Bild(32)  # Lichterkette, aufgerollt
    kette(b.d, [(4, 8), (16, 4), (27, 9), (26, 20), (16, 26), (6, 21), (5, 12), (14, 9), (21, 13), (19, 19), (12, 18)], BUNT, 3)
    b.r(11, 17, 13, 20, (60, 60, 70))
    b.fertig("deko-kette", 64)
    b = Bild(32)  # Leucht-Rentier aus Draht
    g = GOLD
    b.r(6, 15, 20, 16, g).r(6, 15, 7, 27, g).r(19, 15, 20, 27, g).r(11, 16, 12, 27, g).r(15, 16, 16, 27, g)
    b.r(20, 8, 21, 16, g).r(20, 8, 27, 9, g).r(26, 8, 27, 12, g).r(22, 12, 27, 13, g)
    b.r(21, 2, 21, 8, g).r(25, 2, 25, 8, g).r(19, 4, 23, 4, g).r(23, 5, 27, 5, g)
    b.r(27, 10, 29, 12, (232, 72, 60)).r(3, 14, 6, 15, g)
    for (x, y), c in zip(((8, 20), (13, 22), (17, 19), (23, 10)), BUNT):
        b.r(x, y, x + 1, y + 1, c)
    b.fertig("deko-rentier", 64)
    b = Bild(32)  # Stern
    b.d.polygon([(16, 2), (20, 11), (30, 12), (22, 18), (25, 28), (16, 22), (7, 28), (10, 18), (2, 12), (12, 11)], fill=GOLD)
    b.d.polygon([(16, 7), (18, 13), (24, 14), (19, 17), (21, 23), (16, 19), (11, 23), (13, 17), (8, 14), (14, 13)], fill=(255, 240, 170))
    b.fertig("deko-stern", 64)
    b = Bild(32)  # Steuerbescheid von Stefan: Blatt mit Zeilen und rotem Stempel
    b.r(6, 3, 25, 28, CREAM).r(20, 3, 25, 8, (224, 208, 170))
    for y in (8, 11, 14, 17):
        b.r(9, y, 17 if y == 8 else 22, y, (120, 110, 96))
    b.d.ellipse((14, 18, 23, 27), fill=RED)
    b.d.ellipse((16, 20, 21, 25), fill=CREAM)
    b.r(17, 22, 20, 23, RED)
    b.fertig("icon-bescheid", 64)


def haus(wer, lv):
    """64x64, Stufe 0 (dunkel) bis 5 (alles blinkt). wer: 'h' = Hildegards Haus, 'r' = Nachbarhaus der Rubberts."""
    b = Bild(64)
    d = b.d
    wand, wand_d, dach, tuer = ((236, 222, 188), (214, 198, 160), (168, 56, 42), (46, 110, 70)) if wer == "h" else ((132, 162, 188), (112, 142, 168), (52, 60, 86), (150, 52, 46))
    farben = WARM if wer == "h" else BUNT
    hell = (255, 226, 130) if lv else (34, 40, 58)
    d.polygon([(32, 12), (58, 32), (6, 32)], fill=dach)                      # Giebeldach
    d.line([(32, 11), (59, 32)], fill=SNOW, width=2)
    d.line([(32, 11), (5, 32)], fill=SNOW, width=2)
    d.rectangle((10, 32, 54, 58), fill=wand)
    for y in (40, 48, 56):
        d.rectangle((10, y, 54, y), fill=wand_d)
    d.rectangle((42, 14, 47, 24), fill=(120, 74, 60))                         # Schornstein
    d.rectangle((41, 12, 48, 14), fill=SNOW)
    d.rectangle((27, 42, 37, 58), fill=tuer)
    d.rectangle((35, 50, 35, 51), fill=GOLD)
    for x in (13, 41):
        d.rectangle((x, 37, x + 10, 47), fill=(40, 46, 66))
        d.rectangle((x + 1, 38, x + 9, 46), fill=hell)
        d.rectangle((x + 5, 38, x + 5, 46), fill=(40, 46, 66))
    d.ellipse((28, 20, 36, 28), fill=(40, 46, 66))                            # Giebelfenster
    d.ellipse((29, 21, 35, 27), fill=hell)
    d.rectangle((4, 58, 60, 61), fill=SNOW)
    if lv >= 1:  # eine Kette an der Dachkante
        kette(d, [(10, 33), (54, 33)], farben, 4)
    if lv >= 2:  # Ketten um Fenster und Tür
        for x in (13, 41):
            kette(d, [(x - 1, 36), (x + 11, 36), (x + 11, 48), (x - 1, 48), (x - 1, 36)], farben, 3, 1)
        kette(d, [(26, 58), (26, 41), (38, 41), (38, 58)], farben, 3)
    if lv >= 3:  # Leucht-Rentier auf dem Dach
        d.rectangle((14, 20, 21, 21), fill=GOLD)
        d.rectangle((14, 20, 14, 25), fill=GOLD)
        d.rectangle((20, 20, 20, 25), fill=GOLD)
        d.rectangle((21, 16, 21, 21), fill=GOLD)
        d.rectangle((21, 16, 24, 17), fill=GOLD)
        d.rectangle((22, 13, 22, 16), fill=GOLD)
        d.rectangle((24, 18, 25, 19), fill=(232, 72, 60))
    if lv >= 4:  # Stern auf dem First, Kette am Dach entlang
        for dx, dy in ((0, -4), (-1, -2), (1, -2), (-3, -1), (3, -1), (-2, 1), (2, 1), (0, 0), (-3, 3), (3, 3)):
            d.rectangle((32 + dx, 7 + dy, 33 + dx, 8 + dy), fill=GOLD)
        kette(d, [(32, 13), (56, 31)], farben, 4, 1)
        kette(d, [(31, 13), (7, 31)], farben, 4, 2)
    if lv >= 5:  # Vorgarten voll, Strahlen in den Himmel
        kette(d, [(2, 60), (62, 60)], farben, 3)
        for x, y in ((3, 6), (8, 2), (57, 4), (61, 10), (2, 18), (60, 20), (20, 3), (46, 2)):
            d.rectangle((x, y, x, y), fill=farben[(x + y) % len(farben)])
        d.rectangle((4, 50, 7, 57), fill=WHITE)
        d.rectangle((56, 51, 59, 57), fill=GOLD)
    b.fertig(f"haus-{wer}-{lv}", 64)


def stefan():
    """Stefan (gemeinsame Quest-Figur) mit Protestschild: rote Tafel mit hellen Balken statt Schrift."""
    fig = Image.open(ROOT / "art" / "q-bernd.png").convert("RGBA")
    schild = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(schild)
    d.rectangle((51, 14, 52, 60), fill=(150, 110, 70))
    d.rectangle((38, 1, 62, 17), fill=RED)
    d.rectangle((39, 2, 61, 16), fill=(200, 70, 52))
    for y, a, e in ((4, 41, 59), (8, 43, 57), (12, 41, 59)):
        d.rectangle((a, y, e, y + 1), fill=CREAM)
    out = kontur(schild)
    verschoben = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    verschoben.alpha_composite(fig, (-6, 0))
    out.alpha_composite(verschoben)
    out.save(OUT / "deko-stefan.png")
    print("ok deko-stefan")


if __name__ == "__main__":
    boss("boss-vater-lichterkette")
    boss("boss-vater-lichterkette-wut", wut=True)
    kulisse()
    fx()
    skins()
    deko()
    for wer in "hr":
        for lv in range(6):
            haus(wer, lv)
    stefan()
