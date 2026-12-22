"""Weinlese an der Mosel (m09-mosel), Seite B: alle Grafiken von Hand mit Pillow, kein Bildmodell.
- boss-platzwart.png        Brustbild 256x256 (64 Kunst-Pixel x4), dieselbe Figur wie art/q-platzwart.png (grüner Overall, Schiebermütze)
- bg-campingplatz.png       art/bg-mosel.png (der Platz aus „Nie wieder duschen“) mit erstem Herbstlaub im Weinberg und Stefans Campingkocher
- fx-*.png                  Requisiten der fünf Attacken, 192x192 (48 Kunst-Pixel x4)
- skin-camping.png          Overlay der Camping-Variante (Anglerhut oben, Badelatschen unten), Gesichtsfeld durchsichtig
- icon-*.png, deko-*.png    Stop-Symbol, Kartendeko, 64x64 (32 Kunst-Pixel x2)
- karte-00.png … karte-29.png  die 30 Postkarten-Motive, 192x128 (96x64 Kunst-Pixel x2). Wo ein Gesicht hingehört, ist das Bild
                            durchsichtig: Das echte Pixel-Gesicht (sprites/<rüther>.png) liegt im Spiel dahinter. Die Lage der Löcher
                            schreibt dieses Skript nach js/jahr/m09-mosel/b/karten-geo.js (nicht von Hand ändern).
Aufruf im Projektordner: python -B art/jahr/m09-mosel/b/mosel_b.py   (Kontaktbogen zum Ansehen: … mosel_b.py <Zielordner>)
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
INK = (22, 58, 44, 255)
SKIN, SKIN_D, BLUSH = (242, 200, 160, 255), (214, 160, 120, 255), (236, 150, 130, 255)
WHITE, CREAM, PAPER = (250, 250, 245, 255), (244, 232, 200, 255), (232, 215, 168, 255)
RED, RED_D, GOLD, GOLD_D, TEAL = (176, 59, 43, 255), (130, 40, 30, 255), (242, 201, 76, 255), (224, 165, 43, 255), (63, 193, 176, 255)
GREEN, GREEN_D, GREEN_L = (47, 107, 79, 255), (31, 74, 54, 255), (91, 181, 90, 255)
GRASS, GRASS_D, GRASS_L = (104, 170, 84, 255), (72, 136, 70, 255), (140, 196, 104, 255)
WATER, WATER_D, WATER_L = (64, 150, 176, 255), (44, 112, 148, 255), (124, 196, 210, 255)
VINE, VINE_D, VINE_Y, VINE_O = (78, 138, 62, 255), (52, 104, 50, 255), (226, 184, 62, 255), (214, 120, 50, 255)
SOIL, SOIL_D = (156, 104, 66, 255), (112, 72, 44, 255)
WOOD, WOOD_D, WOOD_L = (138, 93, 54, 255), (90, 58, 30, 255), (176, 130, 80, 255)
STEEL, STEEL_D, STEEL_L = (160, 168, 180, 255), (104, 112, 130, 255), (214, 220, 228, 255)
GRAPE, GRAPE_L, WINE = (104, 50, 120, 255), (150, 90, 170, 255), (120, 30, 50, 255)
NIGHT, BLUE, PINK, LILA = (27, 43, 75, 255), (63, 142, 245, 255), (240, 150, 190, 255), (162, 79, 224, 255)
CARAVAN, CARAVAN_D = (240, 230, 204, 255), (200, 186, 150, 255)
HAT, HAT_D = (214, 196, 150, 255), (170, 150, 110, 255)
CLEAR = (0, 0, 0, 0)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def canvas(w, h=None):
    im = Image.new("RGBA", (w, h or w), CLEAR)
    return im, ImageDraw.Draw(im)


def outlined(im):
    a = im.split()[3].point(lambda v: 255 if v else 0)
    out = Image.new("RGBA", im.size, CLEAR)
    out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    return out


def save(im, name, k, outline=True):
    im = outlined(im) if outline else im
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


# ====================== Boss: Der Platzwart ======================
def boss():
    im, d = canvas(64)
    ov, ov_d, cap, cap_d, mo = (58, 128, 84, 255), (40, 96, 62, 255), (96, 110, 100, 255), (70, 82, 74, 255), (150, 150, 146, 255)
    # Overall mit Trägern, kariertes Hemd darunter
    r(d, 8, 46, 55, 63, (200, 90, 70, 255)); r(d, 12, 42, 51, 46, (200, 90, 70, 255))
    for x in range(10, 56, 6):
        r(d, x, 44, x, 63, (150, 60, 50, 255))
    r(d, 18, 50, 45, 63, ov); r(d, 20, 44, 24, 51, ov); r(d, 39, 44, 43, 51, ov); r(d, 18, 60, 45, 63, ov_d)
    r(d, 21, 50, 23, 52, GOLD); r(d, 40, 50, 42, 52, GOLD)                     # Knöpfe der Träger
    r(d, 27, 54, 36, 61, ov_d); r(d, 28, 55, 35, 56, WHITE)                    # Brusttasche mit Zettelblock
    r(d, 26, 38, 37, 46, SKIN_D)
    # Kopf
    r(d, 18, 14, 45, 40, SKIN); r(d, 16, 18, 47, 34, SKIN); r(d, 22, 40, 41, 42, SKIN)
    r(d, 14, 24, 16, 30, SKIN_D); r(d, 47, 24, 49, 30, SKIN_D)
    r(d, 23, 25, 26, 27, WHITE); r(d, 37, 25, 40, 27, WHITE); r(d, 25, 25, 26, 27, INK); r(d, 37, 25, 38, 27, INK)
    r(d, 21, 21, 27, 22, INK); r(d, 22, 23, 28, 23, INK); r(d, 36, 21, 42, 22, INK); r(d, 35, 23, 41, 23, INK)   # strenge Brauen
    r(d, 30, 27, 33, 32, SKIN_D); r(d, 19, 30, 22, 32, BLUSH); r(d, 41, 30, 44, 32, BLUSH)
    r(d, 22, 33, 41, 35, mo); r(d, 20, 35, 24, 37, mo); r(d, 39, 35, 43, 37, mo)                               # Schnauzbart
    r(d, 28, 37, 35, 37, (120, 50, 40, 255))
    # Schiebermütze
    r(d, 16, 8, 47, 16, cap); r(d, 20, 5, 43, 8, cap); r(d, 12, 15, 40, 18, cap_d); r(d, 16, 13, 47, 14, cap_d)
    # Trillerpfeife an der Schnur, Schlüsselbund, Wasserschlauch über der Schulter
    r(d, 24, 43, 24, 49, INK); r(d, 39, 43, 39, 47, INK); r(d, 29, 47, 34, 50, GOLD); r(d, 35, 48, 37, 49, GOLD); r(d, 30, 48, 31, 48, INK)
    for i, (x, y) in enumerate([(50, 40), (53, 42), (55, 45), (56, 49), (56, 53), (56, 57), (56, 61)]):
        r(d, x, y, x + 3, y + 3, (63, 160, 90, 255) if i % 2 else (40, 120, 70, 255))
    r(d, 46, 37, 51, 41, STEEL); r(d, 44, 38, 45, 40, GOLD)                                                      # Spritzdüse
    save(im, "boss-platzwart", 4)


# ====================== Requisiten der Attacken (48 Kunst-Pixel) ======================
def fx_zettel(d):   # Platzordnung: Zettel mit Paragrafen-Zeilen und rotem Stempel
    d.polygon([(8, 5), (38, 3), (41, 43), (11, 45)], fill=WHITE)
    for y in (11, 16, 21, 26, 31):
        d.line([(14, y), (35, y - 1)], fill=STEEL_D)
    r(d, 13, 6, 24, 8, INK); r(d, 26, 33, 36, 40, RED); r(d, 28, 35, 34, 38, WHITE); r(d, 30, 36, 32, 37, RED)
    r(d, 20, 1, 27, 5, GOLD)                                                                                    # Reißzwecke


def fx_wasser(d):   # Wasser wieder an!: Schwall aus der Spritzdüse
    r(d, 2, 20, 12, 27, STEEL); r(d, 0, 22, 2, 25, (40, 120, 70, 255)); r(d, 12, 18, 15, 29, GOLD_D)
    d.polygon([(15, 20), (44, 4), (46, 44), (15, 27)], fill=WATER)
    d.polygon([(15, 22), (40, 12), (42, 34), (15, 25)], fill=WATER_L)
    for x, y in [(30, 8), (38, 20), (34, 38), (44, 30), (26, 30), (42, 10)]:
        r(d, x, y, x + 2, y + 2, WHITE)
    for x, y in [(45, 2), (47, 22), (44, 45)]:
        r(d, x - 1, y - 1, x + 1, y + 1, WATER_L)


def fx_ruhe(d):     # Ruhezeit: Schild am Pfosten mit Mond und durchgestrichener Trompete
    r(d, 22, 28, 25, 47, WOOD); r(d, 6, 4, 41, 30, NIGHT); r(d, 8, 6, 39, 28, (40, 60, 100, 255))
    d.ellipse((11, 9, 25, 23), fill=GOLD); d.ellipse((15, 8, 27, 20), fill=(40, 60, 100, 255))                  # Mondsichel
    r(d, 29, 10, 33, 11, WHITE); r(d, 31, 12, 32, 12, WHITE); r(d, 29, 13, 33, 14, WHITE)                        # Z
    r(d, 33, 17, 36, 18, WHITE); r(d, 34, 19, 35, 19, WHITE); r(d, 33, 20, 36, 21, WHITE)                        # z
    r(d, 6, 4, 41, 5, RED); r(d, 6, 29, 41, 30, RED)


def fx_gebuehr(d):  # Stellplatzgebühr: Quittungsblock mit Münze
    d.polygon([(6, 8), (34, 4), (38, 40), (10, 44)], fill=WHITE)
    r(d, 7, 6, 33, 9, GREEN)
    for y in (15, 20, 25):
        d.line([(12, y), (30, y - 2)], fill=STEEL_D)
    d.line([(12, 33), (22, 32)], fill=INK); r(d, 25, 29, 32, 31, RED)
    d.ellipse((28, 24, 46, 42), fill=GOLD); d.ellipse((31, 27, 43, 39), fill=GOLD_D); r(d, 36, 29, 38, 37, GOLD); r(d, 34, 31, 40, 32, GOLD); r(d, 34, 35, 40, 36, GOLD)


def fx_wein(d):     # Weinprobe: volles Glas Federweißer mit Traube
    d.polygon([(10, 4), (36, 4), (33, 22), (27, 27), (19, 27), (13, 22)], fill=STEEL_L)
    d.polygon([(12, 10), (34, 10), (32, 21), (27, 25), (19, 25), (14, 21)], fill=(236, 224, 150, 255))
    r(d, 14, 10, 32, 11, WHITE); r(d, 17, 14, 18, 15, WHITE); r(d, 26, 17, 27, 18, WHITE); r(d, 21, 19, 22, 20, WHITE)
    r(d, 22, 27, 24, 40, STEEL_L); r(d, 14, 41, 32, 43, STEEL_L)
    for x, y in [(36, 26), (40, 26), (34, 30), (38, 30), (42, 30), (36, 34), (40, 34), (38, 38)]:
        r(d, x, y, x + 3, y + 3, GRAPE); r(d, x, y, x + 1, y + 1, GRAPE_L)
    r(d, 39, 21, 40, 25, WOOD_D); r(d, 41, 20, 45, 22, GREEN_L)


# ====================== Variante, Symbole, Kartendeko (32 Kunst-Pixel) ======================
def skin_camping(d):   # Anglerhut oben, Badelatschen unten; die Mitte bleibt frei fürs Gesicht
    r(d, 7, 0, 24, 5, HAT); r(d, 2, 5, 29, 7, HAT); r(d, 7, 4, 24, 4, HAT_D); r(d, 2, 7, 29, 7, HAT_D)
    r(d, 20, 1, 22, 3, RED); r(d, 20, 1, 22, 1, WHITE); r(d, 23, 2, 25, 2, STEEL_D)                             # Blinker am Hut
    for x in (2, 25):   # zwei Latschen von oben: Sohle, Zehensteg, Riemen als V
        r(d, x, 25, x + 4, 30, TEAL); r(d, x + 1, 24, x + 3, 31, TEAL); r(d, x + 1, 29, x + 3, 30, (44, 150, 138, 255))
        r(d, x + 2, 25, x + 2, 25, GOLD); r(d, x + 1, 26, x + 1, 26, GOLD); r(d, x + 3, 26, x + 3, 26, GOLD); r(d, x, 27, x, 27, GOLD); r(d, x + 4, 27, x + 4, 27, GOLD)


def icon_weinstand(d):
    for i, x in enumerate(range(3, 29, 4)):
        r(d, x, 4, x + 3, 9, RED if i % 2 else WHITE)                                                           # Markise
    r(d, 3, 10, 28, 10, RED_D); r(d, 4, 11, 5, 27, WOOD_D); r(d, 26, 11, 27, 27, WOOD_D)
    r(d, 3, 19, 28, 27, WOOD); r(d, 3, 19, 28, 20, WOOD_L); r(d, 6, 23, 25, 23, WOOD_D)
    for x, c in [(8, WINE), (13, (236, 224, 150, 255)), (18, WINE), (23, GREEN)]:
        r(d, x, 13, x + 1, 18, c); r(d, x, 12, x + 1, 12, GOLD)                                                 # Flaschen
    r(d, 14, 24, 17, 26, GRAPE)


def deko_zelt(d):
    d.polygon([(3, 26), (16, 5), (29, 26)], fill=RED); d.polygon([(16, 5), (22, 26), (29, 26)], fill=RED_D)
    d.polygon([(12, 26), (16, 14), (20, 26)], fill=(60, 30, 30, 255)); r(d, 15, 3, 16, 6, WOOD_D)
    r(d, 1, 27, 30, 28, GRASS_D)


def deko_wohnwagen(d):
    r(d, 3, 8, 26, 22, CARAVAN); r(d, 5, 6, 24, 8, CARAVAN); r(d, 3, 17, 26, 18, RED); r(d, 3, 21, 26, 22, CARAVAN_D)
    r(d, 6, 10, 12, 15, WATER_L); r(d, 6, 10, 12, 10, WHITE); r(d, 16, 10, 20, 20, CARAVAN_D); r(d, 19, 15, 19, 16, INK)
    r(d, 27, 20, 30, 21, STEEL_D); r(d, 8, 22, 13, 27, INK); r(d, 10, 24, 11, 25, STEEL_L); r(d, 1, 28, 30, 28, GRASS_D)


def deko_laub(d):      # erstes Herbstlaub: drei Blätter
    for (x, y, c, c2) in [(4, 8, VINE_Y, GOLD_D), (16, 4, VINE_O, RED), (12, 18, (200, 80, 50, 255), RED_D)]:
        d.polygon([(x + 5, y), (x + 10, y + 5), (x + 7, y + 10), (x + 2, y + 9), (x, y + 4)], fill=c)
        d.line([(x + 2, y + 8), (x + 8, y + 2)], fill=c2); r(d, x, y + 10, x + 1, y + 11, WOOD_D)


def deko_muecken(d):   # Mückenschwarm: verstreute Punkte mit Flügelchen
    for i, (x, y) in enumerate([(5, 6), (12, 3), (20, 8), (26, 5), (8, 14), (16, 13), (24, 16), (4, 22), (13, 24), (21, 23), (27, 27), (17, 19)]):
        r(d, x, y, x + 1, y + 1, (40, 44, 40, 255)); r(d, x - 1 if i % 2 else x + 2, y - 1, x - 1 if i % 2 else x + 2, y - 1, STEEL_L)


def deko_kocher(d):    # Stefans Campingkocher: Gaskartusche, blaue Flamme, Kanne Bulletproof Coffee, Butterstück
    r(d, 9, 20, 22, 27, BLUE); r(d, 9, 20, 22, 21, (120, 180, 250, 255)); r(d, 11, 23, 20, 24, WHITE)
    r(d, 7, 17, 24, 19, STEEL_D); r(d, 12, 15, 13, 16, (120, 190, 250, 255)); r(d, 15, 14, 16, 16, (120, 190, 250, 255)); r(d, 18, 15, 19, 16, (120, 190, 250, 255))
    r(d, 10, 6, 21, 14, STEEL); r(d, 10, 6, 21, 7, STEEL_L); r(d, 22, 8, 25, 9, STEEL); r(d, 24, 9, 25, 12, STEEL); r(d, 7, 8, 9, 10, STEEL)
    r(d, 13, 4, 18, 5, GOLD); r(d, 12, 1, 12, 3, STEEL_L); r(d, 16, 0, 16, 2, STEEL_L); r(d, 19, 1, 19, 3, STEEL_L)
    r(d, 4, 28, 27, 28, GRASS_D)


def icon_blanko(d):    # Blanko-Postkarte
    r(d, 3, 7, 28, 24, WHITE); r(d, 3, 23, 28, 24, PAPER); r(d, 21, 9, 26, 14, RED); r(d, 22, 10, 25, 13, CREAM)
    for y in (12, 15, 18):
        r(d, 6, y, 17, y, STEEL_D)
    r(d, 19, 17, 26, 17, STEEL_D); r(d, 19, 20, 26, 20, STEEL_D)


# ====================== Kulisse der Arena ======================
def kulisse():
    im = Image.open(ROOT / "art" / "bg-mosel.png").convert("RGB")
    px = im.load()
    # erstes Herbstlaub: im Weinberg (oben links) färbt sich ein Teil der Reben, in 8er-Blöcken, fest verteilt
    for by in range(0, 300, 8):
        for bx in range(0, 860, 8):
            h = (bx * 73856093 ^ by * 19349663) % 100
            if h >= 26:
                continue
            for y in range(by, by + 8):
                for x in range(bx, bx + 8):
                    R, G, B = px[x, y]
                    if G > R + 14 and G > B + 20:                                # Rebengrün, nicht Erde, nicht Himmel
                        px[x, y] = (min(255, G + 70), int(G * 0.92), int(B * 0.5)) if h < 16 else (min(255, G + 60), int(G * 0.62), int(B * 0.45))
    d = ImageDraw.Draw(im)
    k = 4

    def R4(x0, y0, x1, y1, c, ox=800, oy=540):
        d.rectangle((ox + x0 * k, oy + y0 * k, ox + x1 * k + k - 1, oy + y1 * k + k - 1), fill=c[:3])
    # Stefans Ecke am Weg: zwei Campingstühle, Kocher mit Kanne
    for ox in (0, 22):
        R4(ox, 6, ox + 9, 7, INK); R4(ox + 1, 0, ox + 8, 6, GREEN); R4(ox + 1, 0, ox + 8, 0, GREEN_L); R4(ox, 8, ox + 9, 9, GREEN_D)
        R4(ox, 10, ox, 14, STEEL_D); R4(ox + 9, 10, ox + 9, 14, STEEL_D)
    R4(12, 9, 19, 13, BLUE); R4(11, 7, 20, 8, STEEL_D); R4(13, 2, 18, 6, STEEL); R4(13, 2, 18, 2, STEEL_L); R4(19, 3, 20, 4, STEEL)
    R4(14, 5, 15, 6, (120, 190, 250, 255)); R4(15, 0, 15, 1, STEEL_L); R4(17, -1, 17, 0, STEEL_L)
    im.save(OUT / "bg-campingplatz.png", optimize=True)
    print("ok bg-campingplatz")


# ====================== Postkarten: 96x64 Kunst-Pixel ======================
SKY = {
    "tag": [(120, 196, 230), (150, 210, 236), (186, 226, 240)], "abend": [(232, 120, 84), (244, 160, 96), (250, 200, 130)],
    "nacht": [(16, 22, 48), (27, 43, 75), (40, 60, 100)], "regen": [(112, 122, 136), (134, 144, 156), (156, 164, 174)],
    "morgen": [(246, 176, 170), (250, 208, 170), (252, 232, 190)], "episch": [(84, 44, 130), (162, 79, 224), (240, 150, 150)],
}
GEO = []      # je Karte: [(gesicht, x, y, w)] in Kunst-Pixeln


class Karte:
    def __init__(self, n, mode="tag"):
        self.n, self.mode = n, mode
        self.im, self.d = canvas(96, 64)
        self.faces = []
        self.dark = 0.5 if mode == "nacht" else 0.82 if mode in ("regen", "episch") else 1

    def c(self, col):   # Farbe der Szene bei Nacht und Regen dunkler; Requisiten vorn nehmen sie auch
        return tuple(int(v * self.dark) for v in col[:3]) + (255,)

    def r(self, x0, y0, x1, y1, col):
        r(self.d, x0, y0, x1, y1, self.c(col))

    def poly(self, pts, col):
        self.d.polygon(pts, fill=self.c(col))

    def himmel(self, bis):
        b = SKY[self.mode]
        for i, col in enumerate(b):
            r(self.d, 0, bis * i // 3, 95, bis, col + (255,))
        if self.mode == "nacht":
            for x, y in [(6, 3), (20, 7), (33, 2), (47, 9), (60, 4), (74, 8), (88, 3), (14, 12), (82, 13)]:
                if y < bis - 2:
                    r(self.d, x, y, x, y, (250, 244, 200, 255))

    # ----- Schauplätze -----
    def ufer(self):        # Weinberg hinten, Mosel, Wiese vorn
        self.himmel(14)
        self.poly([(0, 8), (26, 5), (58, 11), (95, 15), (95, 26), (0, 26)], VINE)
        for i in range(-20, 96, 5):
            self.d.line([(i, 26), (i + 14, 6)], fill=self.c(VINE_D))
        for x, y in [(8, 14), (22, 10), (37, 17), (50, 13), (63, 19), (78, 17), (15, 21), (44, 22), (88, 21)]:
            self.r(x, y, x + 1, y + 1, VINE_Y if (x + y) % 3 else VINE_O)
        self.poly([(0, 4), (26, 2), (58, 9), (95, 13), (95, 0), (0, 0)], SKY[self.mode][0] + (255,)) if False else None
        self.r(0, 26, 95, 27, SOIL)
        self.r(0, 28, 95, 40, WATER)
        for x, y in [(6, 30), (30, 32), (52, 30), (76, 33), (18, 36), (44, 37), (66, 37), (88, 30)]:
            self.r(x, y, x + 5, y, WATER_L)
        self.r(0, 39, 95, 40, WATER_D)
        self.wiese_ab(41)

    def wiese(self):       # Stellplatz: Hecke hinten, Wiese
        self.himmel(20)
        self.poly([(0, 14), (30, 9), (64, 13), (95, 10), (95, 22), (0, 22)], VINE)
        for i in range(-20, 96, 6):
            self.d.line([(i, 22), (i + 10, 9)], fill=self.c(VINE_D))
        for x in range(0, 96, 8):
            self.r(x, 19, x + 7, 24, GREEN); self.r(x + 1, 18, x + 5, 19, GREEN); self.r(x, 23, x + 7, 24, GREEN_D)
        self.wiese_ab(25)

    def wiese_ab(self, y):
        self.r(0, y, 95, 63, GRASS)
        for i in range(40):
            x, yy = (i * 37) % 94, y + 2 + (i * 23) % max(1, 60 - y)
            self.r(x, yy, x + 1, yy, GRASS_D if i % 3 else GRASS_L)

    def berg(self):        # mitten im Weinberg: Rebzeilen
        self.himmel(12)
        self.r(0, 12, 95, 63, SOIL)
        for row, y in enumerate(range(14, 64, 12)):
            self.r(0, y + 8, 95, y + 9, SOIL_D)
            for x in range(-4 + row * 3, 96, 12):
                self.r(x, y, x + 8, y + 7, VINE); self.r(x + 1, y - 1, x + 7, y, VINE); self.r(x, y + 6, x + 8, y + 7, VINE_D)
                self.r(x + 2, y + 1, x + 3, y + 2, VINE_Y if (x + row) % 2 else VINE_O)
                self.r(x + 5, y + 4, x + 6, y + 6, GRAPE); self.r(x + 5, y + 4, x + 5, y + 4, GRAPE_L)
                self.r(x + 4, y + 8, x + 4, y + 10, WOOD_D)

    def wasser(self):      # auf der Mosel: fernes Ufer, viel Fluss
        self.himmel(14)
        self.poly([(0, 12), (30, 8), (62, 12), (95, 9), (95, 20), (0, 20)], VINE)
        for i in range(-20, 96, 6):
            self.d.line([(i, 20), (i + 10, 8)], fill=self.c(VINE_D))
        self.r(0, 19, 95, 20, SOIL)
        self.r(0, 21, 95, 63, WATER)
        for i in range(26):
            x, y = (i * 41) % 90, 23 + (i * 17) % 40
            self.r(x, y, x + 5, y, WATER_L if i % 3 else WATER_D)

    # ----- Figur: Loch fürs echte Gesicht mit gemaltem Körper -----
    def kopf(self, wer, x, y, w=16):
        r(self.d, x - 1, y - 1, x + w, y + w, INK)
        r(self.d, x, y, x + w - 1, y + w - 1, CLEAR)
        self.faces.append((wer, x, y, w))

    def figur(self, wer, x, y, w=16, hemd=BLUE, hose=(60, 66, 90, 255), sitzt=False, arm=None):
        t = y + w
        self.r(x - 2, t, x + w + 1, t + (9 if sitzt else 13), hemd); self.r(x - 5, t + 1, x - 3, t + 9, hemd); self.r(x + w + 2, t + 1, x + w + 4, t + 9, hemd)
        self.r(x - 5, t + 10, x - 3, t + 11, SKIN); self.r(x + w + 2, t + 10, x + w + 4, t + 11, SKIN)
        if arm == "hoch":   # rechter Arm zeigt nach oben
            self.r(x + w + 2, t - 8, x + w + 4, t + 2, hemd); self.r(x + w + 2, t - 10, x + w + 4, t - 9, SKIN); self.r(x + w + 2, t + 3, x + w + 4, t + 11, CLEAR) if False else None
        if sitzt:
            self.r(x - 2, t + 10, x + w + 6, t + 13, hose); self.r(x + w + 3, t + 13, x + w + 6, t + 19, hose); self.r(x + w + 3, t + 20, x + w + 8, t + 21, INK)
        else:
            self.r(x, t + 14, x + 5, t + 21, hose); self.r(x + w - 6, t + 14, x + w - 1, t + 21, hose)
            self.r(x - 1, t + 22, x + 5, t + 23, INK); self.r(x + w - 6, t + 22, x + w, t + 23, INK)
        self.kopf(wer, x, y, w)

    # ----- Requisiten -----
    def hut(self, x, y, w=16):       # Anglerhut über dem oberen Rand des Gesichts
        self.r(x + 1, y - 5, x + w - 2, y + 1, HAT); self.r(x - 4, y + 1, x + w + 3, y + 3, HAT); self.r(x + 1, y, x + w - 2, y, HAT_D)
        self.r(x + w - 5, y - 4, x + w - 4, y - 2, RED)

    def latschen(self, x, y):
        for o in (0, 9):
            self.r(x + o, y, x + o + 6, y + 2, TEAL); self.r(x + o + 2, y - 1, x + o + 3, y + 1, GOLD)

    def angel(self, x, y, zu_x, zu_y):
        self.d.line([(x, y), (x + 16, y - 20)], fill=self.c(WOOD_D), width=1)
        self.d.line([(x + 16, y - 20), (zu_x, zu_y)], fill=self.c(WHITE))
        self.r(zu_x - 1, zu_y, zu_x + 1, zu_y + 2, RED); self.r(zu_x - 1, zu_y, zu_x + 1, zu_y, WHITE)

    def zelt(self, x, y, col=RED, col_d=RED_D, s=1):
        self.poly([(x, y), (x + 11 * s, y - 16 * s), (x + 22 * s, y)], col); self.poly([(x + 11 * s, y - 16 * s), (x + 16 * s, y), (x + 22 * s, y)], col_d)
        self.poly([(x + 8 * s, y), (x + 11 * s, y - 8 * s), (x + 14 * s, y)], (50, 30, 30, 255))

    def wohnwagen(self, x, y, w=34):
        self.r(x, y - 16, x + w, y - 2, CARAVAN); self.r(x + 2, y - 18, x + w - 2, y - 16, CARAVAN); self.r(x, y - 7, x + w, y - 6, RED); self.r(x, y - 3, x + w, y - 2, CARAVAN_D)
        self.r(x + 3, y - 14, x + 11, y - 9, WATER_L); self.r(x + 3, y - 14, x + 11, y - 14, WHITE); self.r(x + w - 11, y - 14, x + w - 5, y - 4, CARAVAN_D); self.r(x + w - 6, y - 9, x + w - 6, y - 8, INK)
        self.r(x + w + 1, y - 4, x + w + 5, y - 3, STEEL_D); self.r(x + 8, y - 3, x + 14, y + 3, INK); self.r(x + 10, y - 1, x + 12, y + 1, STEEL_L)

    def stuhl(self, x, y, col=GREEN):
        self.r(x, y - 12, x + 1, y, STEEL_D); self.r(x + 11, y - 5, x + 12, y, STEEL_D); self.r(x + 1, y - 12, x + 3, y - 4, col); self.r(x + 1, y - 5, x + 12, y - 4, col)

    def glas(self, x, y, col=WINE, gross=False):
        k = 2 if gross else 1
        self.r(x, y, x + 4 * k, y + 4 * k, STEEL_L); self.r(x + 1, y + 1 * k, x + 4 * k - 1, y + 4 * k - 1, col); self.r(x + 2 * k, y + 4 * k + 1, x + 2 * k, y + 7 * k, STEEL_L); self.r(x + k, y + 7 * k + 1, x + 3 * k, y + 7 * k + 1, STEEL_L)

    def dose(self, x, y):
        self.r(x, y, x + 3, y + 6, GOLD); self.r(x, y, x + 3, y, STEEL_L); self.r(x, y + 3, x + 3, y + 4, RED)

    def fass(self, x, y):
        self.r(x, y, x + 13, y + 15, WOOD); self.r(x + 1, y - 1, x + 12, y + 16, WOOD); self.r(x, y + 3, x + 13, y + 4, STEEL_D); self.r(x, y + 11, x + 13, y + 12, STEEL_D); self.r(x + 5, y + 6, x + 8, y + 8, GOLD_D)

    def stand(self, x, y, w=40):     # Weinstand mit Markise
        for i, xx in enumerate(range(x, x + w, 5)):
            self.r(xx, y - 30, xx + 4, y - 24, RED if i % 2 else WHITE)
        self.r(x, y - 23, x + w - 1, y - 23, RED_D); self.r(x + 1, y - 22, x + 2, y, WOOD_D); self.r(x + w - 3, y - 22, x + w - 2, y, WOOD_D)
        self.r(x, y - 10, x + w - 1, y, WOOD); self.r(x, y - 10, x + w - 1, y - 9, WOOD_L); self.r(x + 3, y - 5, x + w - 4, y - 5, WOOD_D)

    def flaschen(self, x, y, n=4):
        for i in range(n):
            c = [WINE, (236, 224, 150, 255), GREEN, WINE][i % 4]
            self.r(x + i * 5, y - 6, x + i * 5 + 2, y, c); self.r(x + i * 5 + 1, y - 8, x + i * 5 + 1, y - 7, c); self.r(x + i * 5, y - 3, x + i * 5 + 2, y - 2, WHITE)

    def trauben(self, x, y):
        for dx, dy in [(0, 0), (3, 0), (6, 0), (1, 3), (4, 3), (2, 6)]:
            self.r(x + dx, y + dy, x + dx + 2, y + dy + 2, GRAPE); self.r(x + dx, y + dy, x + dx, y + dy, GRAPE_L)
        self.r(x + 4, y - 2, x + 4, y - 1, WOOD_D); self.r(x + 5, y - 3, x + 7, y - 2, GREEN_L)

    def welle(self, x0, x1, y):      # Wasser vor dem Gesicht
        self.r(x0, y, x1, y + 8, WATER); self.r(x0, y, x1, y, WATER_L)
        for x in range(x0 + 1, x1 - 3, 7):
            self.r(x, y + 3 + (x % 3), x + 3, y + 3 + (x % 3), WATER_L)

    def sonne(self, x, y, rad=7, col=GOLD):
        self.d.ellipse((x - rad, y - rad, x + rad, y + rad), fill=col)

    def rakete(self, x, y, col):
        for dx, dy in [(0, -6), (4, -4), (6, 0), (4, 4), (0, 6), (-4, 4), (-6, 0), (-4, -4)]:
            r(self.d, x + dx, y + dy, x + dx + 1, y + dy + 1, col); r(self.d, x + dx // 2, y + dy // 2, x + dx // 2, y + dy // 2, WHITE)
        r(self.d, x, y, x + 1, y + 1, WHITE)

    def regen(self):
        for i in range(60):
            x, y = (i * 29) % 96, (i * 47) % 60
            self.d.line([(x, y), (x - 2, y + 4)], fill=(196, 214, 228, 255))

    def schild(self, x, y, col=WHITE, zeichen=None):
        self.r(x + 4, y + 9, x + 5, y + 18, WOOD_D); self.r(x, y, x + 9, y + 8, col); self.r(x, y, x + 9, y, INK)
        if zeichen == "pfeil-l":
            self.r(x + 2, y + 4, x + 7, y + 4, RED); self.r(x + 2, y + 3, x + 3, y + 5, RED); self.r(x + 1, y + 4, x + 1, y + 4, RED)
        if zeichen == "tropfen":
            self.r(x + 4, y + 2, x + 5, y + 3, WATER); self.r(x + 3, y + 4, x + 6, y + 6, WATER)
        if zeichen == "verbot":
            self.d.line([(x + 1, y + 1), (x + 8, y + 7)], fill=RED); self.d.line([(x + 1, y + 7), (x + 8, y + 1)], fill=RED)

    def kocher(self, x, y):
        self.r(x, y - 6, x + 9, y, BLUE); self.r(x - 1, y - 8, x + 10, y - 7, STEEL_D); self.r(x + 1, y - 15, x + 8, y - 9, STEEL); self.r(x + 1, y - 15, x + 8, y - 15, STEEL_L)
        self.r(x + 9, y - 13, x + 11, y - 12, STEEL); self.r(x + 3, y - 17, x + 6, y - 16, GOLD); self.r(x + 3, y - 20, x + 3, y - 19, STEEL_L); self.r(x + 6, y - 21, x + 6, y - 19, STEEL_L)

    def kanu(self, x, y, w=44):
        self.poly([(x, y), (x + w, y), (x + w - 6, y + 7), (x + 6, y + 7)], RED); self.r(x + 2, y, x + w - 2, y + 1, RED_D); self.r(x + 5, y + 6, x + w - 5, y + 7, RED_D)

    def fertig(self):
        im = self.im.resize((192, 128), Image.NEAREST)
        im.save(OUT / f"karte-{self.n:02d}.png")
        GEO.append(self.faces)
        return im


def karten():
    out = []

    def K(mode="tag"):
        return Karte(len(out), mode)

    # --- Seite 1: Anreise ---
    k = K(); k.wiese()                                              # 0 Hildegard weist ein
    k.poly([(8, 34), (44, 26), (47, 40), (11, 48)], CARAVAN); k.poly([(8, 41), (45, 33), (46, 36), (9, 44)], RED); k.poly([(12, 36), (22, 34), (23, 39), (13, 41)], WATER_L)
    k.r(16, 47, 22, 53, INK); k.r(18, 49, 20, 51, STEEL_L); k.poly([(48, 56), (58, 52), (66, 58)], BLUE); k.r(50, 57, 64, 58, (40, 100, 190, 255))   # schiefer Wohnwagen, plattes Zelt
    k.figur("hildegard", 70, 16, hemd=PINK, arm="hoch"); k.schild(58, 26, WHITE, "pfeil-l")
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 1 Christian baut das Vorzelt auf
    k.wohnwagen(4, 46, 40); k.poly([(44, 30), (70, 38), (62, 52), (44, 46)], (240, 200, 90, 255)); k.d.line([(70, 38), (72, 58)], fill=STEEL_D); k.d.line([(56, 34), (50, 60)], fill=STEEL_D)
    k.figur("christian", 72, 18, hemd=WHITE); k.dose(66, 44)
    out.append(k.fertig())

    k = K(); k.ufer()                                               # 2 Christian angelt
    k.stuhl(20, 62); k.figur("christian", 22, 22, hemd=WHITE, sitzt=True); k.hut(22, 22); k.angel(42, 48, 72, 34); k.latschen(44, 60); k.dose(12, 56)
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 3 Micha am Stromkasten
    k.r(10, 30, 28, 54, STEEL); k.r(10, 30, 28, 32, STEEL_L); k.r(12, 54, 14, 60, STEEL_D); k.r(24, 54, 26, 60, STEEL_D)
    k.poly([(20, 35), (15, 43), (19, 43), (16, 50), (24, 41), (20, 41), (23, 35)], GOLD)
    for i, y in enumerate((38, 44, 50)):
        k.d.line([(28, y), (50 + i * 4, 58)], fill=INK)
    k.figur("micha", 56, 18, hemd=(60, 68, 82, 255)); k.r(44, 52, 54, 58, (30, 30, 36, 255)); k.r(46, 54, 47, 55, BLUE)
    out.append(k.fertig())

    k = K("regen"); k.ufer()                                        # 4 Drei Tage Regen
    k.poly([(18, 62), (48, 18), (78, 62)], BLUE); k.poly([(48, 18), (62, 62), (78, 62)], (40, 100, 190, 255)); k.poly([(34, 62), (48, 34), (62, 62)], (30, 30, 50, 255))
    k.kopf("ramona", 40, 42); k.r(4, 58, 14, 59, WATER_L); k.r(80, 56, 92, 57, WATER_L); k.regen()
    out.append(k.fertig())

    k = K("abend"); k.ufer()                                        # 5 Seltener Stellplatz am Wasser
    k.sonne(78, 8, 6); k.stuhl(36, 62, BLUE); k.figur("hildegard", 38, 22, hemd=PINK, sitzt=True); k.r(14, 30, 15, 60, WOOD_D); k.poly([(16, 30), (30, 34), (16, 38)], BLUE)
    k.r(66, 50, 72, 56, (120, 60, 40, 255)); k.r(67, 47, 71, 49, (120, 60, 40, 255))                               # Handtasche
    out.append(k.fertig())

    # --- Seite 2: Platzleben ---
    k = K(); k.wasser()                                             # 6 Viktor im Fluss
    k.kopf("viktor", 38, 26, 20); k.welle(30, 66, 40); k.r(70, 34, 76, 37, PINK); k.r(71, 33, 75, 33, WHITE); k.schild(6, 4, WHITE, "tropfen")
    out.append(k.fertig())

    k = K("morgen"); k.wiese()                                      # 7 Stefan beim Frühsport
    k.sonne(16, 20, 8); k.wiese_ab(25); k.figur("stefan", 40, 20, hemd=RED, arm="hoch"); k.r(30, 10, 66, 11, STEEL_D)
    for x in (26, 62):
        k.r(x, 6, x + 5, 15, INK); k.r(x + 1, 7, x + 4, 14, STEEL_D)
    k.r(35, 37, 37, 46, RED); k.r(35, 12, 37, 37, RED); k.r(35, 12, 37, 13, SKIN); k.r(58, 12, 60, 13, SKIN)
    k.poly([(70, 62), (82, 46), (94, 62)], GREEN); k.r(4, 56, 22, 60, (200, 90, 70, 255)); k.r(4, 56, 8, 60, CREAM)   # Schlafsack
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 8 Hildegard in Badelatschen
    k.wohnwagen(52, 46, 38); k.figur("hildegard", 20, 14, hemd=PINK); k.hut(20, 14)
    for o in (0, 14):
        k.r(14 + o, 56, 26 + o, 61, TEAL); k.r(18 + o, 54, 20 + o, 59, GOLD)
    k.r(42, 40, 49, 48, (120, 60, 40, 255))
    out.append(k.fertig())

    k = K("abend"); k.wiese()                                       # 9 Christian am Grill
    k.r(18, 40, 38, 44, INK); k.poly([(18, 44), (38, 44), (33, 52), (23, 52)], (50, 50, 56, 255)); k.r(22, 52, 23, 61, STEEL_D); k.r(33, 52, 34, 61, STEEL_D)
    for x in (20, 26, 32):
        k.r(x, 37, x + 4, 39, (200, 110, 70, 255))
    for x, y in [(22, 30), (28, 26), (33, 31), (25, 21)]:
        r(k.d, x, y, x + 3, y + 2, (220, 220, 214, 255))
    k.figur("christian", 52, 18, hemd=WHITE); k.dose(46, 44); k.zelt(72, 62, GOLD, GOLD_D)
    out.append(k.fertig())

    k = K("morgen"); k.wiese()                                      # 10 Stefans Campingkocher
    k.zelt(2, 60, GREEN, GREEN_D, 2); k.figur("stefan", 60, 20, hemd=RED, sitzt=True); k.kocher(42, 60)
    k.r(54, 48, 58, 52, WHITE); k.r(55, 47, 57, 47, GOLD)
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 11 Viktor meidet das Waschhaus
    k.r(2, 24, 36, 54, CREAM); k.r(0, 21, 38, 24, GREEN_D); k.r(8, 34, 18, 54, (60, 70, 80, 255)); k.r(24, 30, 32, 36, WATER_L); k.schild(40, 34, WHITE, "tropfen")
    k.figur("viktor", 72, 22, hemd=(90, 100, 90, 255))
    for x in (52, 58, 64):
        k.r(x, 58, x + 2, 59, GRASS_D)
    out.append(k.fertig())

    # --- Seite 3: Weinberg ---
    k = K(); k.berg()                                               # 12 Micha im Weinberg
    k.figur("micha", 40, 14, hemd=(60, 68, 82, 255)); k.r(62, 44, 74, 56, STEEL); k.r(62, 44, 74, 45, STEEL_L); k.trauben(63, 38); k.trauben(68, 40); k.trauben(28, 40)
    out.append(k.fertig())

    k = K("abend"); k.berg()                                        # 13 Christian mit Weinglas
    k.figur("christian", 28, 14, hemd=WHITE); k.glas(52, 26, (236, 224, 150, 255), True); k.fass(70, 42); k.r(84, 48, 88, 50, GOLD_D)
    out.append(k.fertig())

    k = K(); k.himmel(20); k.wiese_ab(52)                           # 14 Ramona am Kiosk
    k.r(4, 10, 66, 54, WOOD); k.r(4, 10, 66, 12, WOOD_L); k.r(8, 18, 62, 40, (60, 40, 30, 255))
    for i, x in enumerate(range(2, 68, 6)):
        k.r(x, 4, x + 5, 10, TEAL if i % 2 else WHITE)
    for y in (26, 34):
        k.r(10, y, 60, y, WOOD_L)
    k.r(12, 22, 15, 25, RED); k.r(54, 30, 57, 33, GOLD)                                                             # fast leer gekauft
    k.figur("ramona", 72, 14, hemd=PINK)
    for x in (62, 90):
        k.r(x, 44, x + 5, 54, WHITE); k.r(x + 1, 41, x + 4, 43, STEEL_D); k.r(x + 1, 47, x + 4, 49, RED)
    out.append(k.fertig())

    k = K("morgen"); k.ufer()                                       # 15 Micha mit Anglerhut (angelt eine PS3)
    k.figur("micha", 18, 22, hemd=(60, 68, 82, 255)); k.hut(18, 22); k.angel(38, 48, 70, 20)
    k.r(62, 22, 80, 28, (30, 30, 36, 255)); k.r(62, 22, 80, 22, STEEL_D); k.r(64, 25, 66, 26, BLUE); k.r(60, 29, 82, 29, WATER_L)
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 16 Hildegard zählt mit
    k.figur("hildegard", 22, 14, hemd=PINK); k.stand(6, 60, 50); k.flaschen(10, 50, 3)
    k.r(62, 18, 90, 44, (40, 60, 50, 255)); k.r(62, 18, 90, 19, WOOD); k.r(62, 43, 90, 44, WOOD)
    for row in range(3):
        for i in range(4):
            r(k.d, 66 + i * 4, 23 + row * 7, 66 + i * 4, 27 + row * 7, WHITE)
        k.d.line([(64, 27 + row * 7), (80, 23 + row * 7)], fill=WHITE)
    out.append(k.fertig())

    k = K("abend"); k.wiese()                                       # 17 Weinstand am Abend
    k.figur("christian", 22, 20, 14, hemd=WHITE); k.figur("micha", 56, 20, 14, hemd=(60, 68, 82, 255)); k.stand(10, 62, 76); k.flaschen(40, 52, 3)
    for i, x in enumerate(range(12, 86, 7)):
        r(k.d, x, 40 + (i % 2), x + 1, 41 + (i % 2), [GOLD, RED, TEAL][i % 3])
    out.append(k.fertig())

    # --- Seite 4: Auf dem Wasser ---
    k = K(); k.wasser()                                             # 18 Kanutour
    k.figur("ramona", 40, 16, hemd=PINK, sitzt=True); k.kanu(22, 42, 52); k.d.line([(66, 22), (84, 50)], fill=WOOD_D, width=2); k.r(82, 48, 87, 54, WOOD)
    k.r(8, 50, 16, 50, WHITE); k.r(4, 54, 12, 54, WHITE)
    out.append(k.fertig())

    k = K("abend"); k.ufer()                                        # 19 Viktor angelt
    k.sonne(20, 9, 6); k.figur("viktor", 60, 22, hemd=(90, 100, 90, 255)); k.hut(60, 22); k.angel(58, 50, 30, 34) if False else None
    k.d.line([(58, 50), (40, 26)], fill=WOOD_D); k.d.line([(40, 26), (30, 34)], fill=WHITE); k.r(29, 34, 31, 36, RED)
    k.zelt(4, 62, GREEN, GREEN_D)
    out.append(k.fertig())

    k = K(); k.ufer()                                               # 20 Ramona mit Anglerhut
    k.stuhl(40, 62, PINK); k.figur("ramona", 42, 22, hemd=PINK, sitzt=True); k.hut(42, 22); k.angel(62, 48, 86, 36)
    k.r(22, 50, 32, 60, (110, 70, 40, 255)); k.r(24, 53, 30, 55, GOLD)
    for x, c in [(18, RED), (15, BLUE), (20, GOLD), (12, GREEN_L)]:
        k.r(x, 61, x + 1, 62, c)
    out.append(k.fertig())

    k = K("abend"); k.wasser()                                      # 21 Ramona und die M&Ms am Steg
    k.r(0, 44, 60, 47, WOOD); k.r(0, 44, 60, 44, WOOD_L)
    for x in (6, 26, 46):
        k.r(x, 48, x + 2, 60, WOOD_D)
    k.figur("ramona", 22, 6, hemd=PINK); k.r(44, 34, 54, 43, (110, 70, 40, 255)); k.r(46, 37, 52, 39, GOLD)
    for x, y, c in [(66, 46, RED), (72, 50, BLUE), (80, 44, GOLD), (86, 52, GREEN_L)]:
        k.r(x, y, x + 1, y + 1, c)
    k.sonne(80, 10, 6)
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 22 Eine Woche Mosel (Wäscheleine)
    k.wohnwagen(2, 52, 30); k.r(90, 14, 92, 56, WOOD_D); k.d.line([(30, 30), (90, 24)], fill=INK)
    for i, (x, c) in enumerate([(36, WHITE), (46, RED), (56, TEAL), (66, GOLD), (76, WHITE)]):
        k.r(x, 30 - i, x + 6, 39 - i, c)
    k.figur("christian", 36, 44 - 26 + 22, 12, hemd=WHITE) if False else None
    k.kopf("christian", 40, 44, 14); k.kopf("hildegard", 62, 44, 14); k.r(38, 59, 56, 63, WHITE); k.r(60, 59, 78, 63, PINK)
    out.append(k.fertig())

    k = K("episch"); k.wasser()                                     # 23 Epischer Sonnenuntergang
    k.sonne(48, 16, 12, (250, 200, 120, 255)); k.r(0, 19, 95, 20, SOIL); k.r(0, 21, 95, 63, (70, 60, 130, 255))
    for i in range(10):
        r(k.d, 40 - i * 2, 24 + i * 4, 56 + i * 2, 24 + i * 4, (250, 190, 130, 255))
    k.r(0, 52, 34, 63, (40, 70, 50, 255)); k.figur("viktor", 8, 20, hemd=(90, 100, 90, 255))
    out.append(k.fertig())

    # --- Seite 5: Mosel in Flammen ---
    k = K("nacht"); k.ufer()                                        # 24 Mosel in Flammen
    k.rakete(18, 10, GOLD); k.rakete(46, 6, RED); k.rakete(72, 12, TEAL); k.rakete(88, 5, PINK); k.rakete(34, 18, LILA)
    for x, c in [(18, GOLD), (46, RED), (72, TEAL)]:
        r(k.d, x - 2, 31, x + 3, 31, c); r(k.d, x - 1, 35, x + 2, 35, c)
    k.wohnwagen(52, 58, 36); k.figur("hildegard", 8, 26, 14, hemd=PINK); k.figur("christian", 30, 26, 14, hemd=WHITE)
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 25 Familienfoto am Wohnwagen
    k.wohnwagen(4, 40, 64)
    for i, wer in enumerate(["christian", "hildegard", "micha", "ramona"]):
        k.r(4 + i * 17, 54, 19 + i * 17, 63, [WHITE, PINK, (60, 68, 82, 255), PINK][i]); k.kopf(wer, 5 + i * 17, 40, 14)
    k.r(79, 54, 94, 63, (90, 100, 90, 255)); k.kopf("viktor", 80, 40, 14)                                           # Viktor steht etwas abseits
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 26 Der Platzwart
    k.r(4, 40, 60, 43, WHITE)
    for x in range(4, 60, 12):
        k.r(x, 40, x + 5, 43, RED)
    k.r(2, 36, 6, 60, STEEL_D); k.figur("platzwart", 62, 16, hemd=(58, 128, 84, 255), hose=(40, 96, 62, 255)); k.schild(34, 14, WHITE, "verbot")
    k.r(56, 40, 58, 41, GOLD)
    out.append(k.fertig())

    k = K(); k.wiese()                                              # 27 Dauercamper-Parzelle
    k.wohnwagen(30, 44, 40); k.r(26, 20, 74, 23, (240, 200, 90, 255)); k.r(27, 24, 28, 44, STEEL_D); k.r(72, 24, 73, 44, STEEL_D)
    k.d.ellipse((60, 10, 70, 20), fill=STEEL_L); k.r(64, 14, 66, 16, STEEL_D)                                       # Satellitenschüssel
    for x in range(0, 96, 6):
        k.r(x, 54, x + 4, 60, WHITE); k.r(x + 1, 52, x + 3, 53, WHITE)                                              # Jägerzaun
    k.r(0, 56, 95, 57, CREAM)
    k.r(12, 40, 17, 48, BLUE); k.r(12, 36, 17, 39, SKIN); k.poly([(11, 36), (14, 29), (18, 36)], RED); k.r(13, 49, 16, 50, INK)   # Gartenzwerg
    k.r(84, 18, 85, 50, STEEL_D); k.r(86, 18, 94, 20, INK); k.r(86, 21, 94, 23, RED); k.r(86, 24, 94, 26, GOLD)
    k.kopf("micha", 34, 26, 12); k.kopf("ramona", 52, 26, 12)
    out.append(k.fertig())

    k = K("abend"); k.wiese()                                       # 28 Zwei Wochen Mosel
    k.zelt(2, 50, RED, RED_D); k.zelt(20, 54, BLUE, (40, 100, 190, 255)); k.zelt(38, 50, GOLD, GOLD_D)
    k.zelt(72, 62, GREEN, GREEN_D); k.figur("viktor", 58, 22, 12, hemd=(90, 100, 90, 255)); k.sonne(84, 8, 5)
    out.append(k.fertig())

    k = K("nacht"); k.wasser()                                      # 29 Legendärer Mondschein
    k.d.ellipse((60, 2, 78, 20), fill=GOLD); k.d.ellipse((63, 5, 70, 12), fill=(250, 226, 130, 255))
    for i in range(9):
        r(k.d, 64 - i, 24 + i * 4, 74 + i, 24 + i * 4, GOLD_D if i % 2 else GOLD)
    for x, y in [(10, 6), (30, 10), (46, 4), (88, 12)]:
        r(k.d, x, y, x + 1, y + 1, GOLD)
    r(k.d, 0, 50, 40, 63, (30, 60, 44, 255)); k.figur("christian", 10, 18, hemd=WHITE); k.dose(34, 44)
    out.append(k.fertig())

    assert len(out) == 30, len(out)
    js = ROOT / "js" / "jahr" / "m09-mosel" / "b" / "karten-geo.js"
    js.parent.mkdir(parents=True, exist_ok=True)
    zeile = lambda fs: "[" + ", ".join(f"['{w}', {x * 100 / 96:.2f}, {y * 100 / 64:.2f}, {s * 100 / 96:.2f}]" for (w, x, y, s) in fs) + "]"
    js.write_text("// Erzeugt von art/jahr/m09-mosel/b/mosel_b.py, nicht von Hand ändern. Je Postkarte die Löcher für die echten Gesichter:\n"
                  "// [wer, links %, oben %, Breite %] (Breite und Höhe in Prozent der Kartenbreite, das Loch ist quadratisch).\n"
                  "export const GEO = [\n" + "".join(f"  {zeile(fs)},\n" for fs in GEO) + "];\n", encoding="utf-8", newline="\n")
    print("ok karten-geo.js")
    return out


def bogen(ziel, cards):
    """Kontaktbogen zum Ansehen (wird nicht committet): Karten mit den echten Gesichtern dahinter, darunter alles andere."""
    def gesicht(wer):
        p = ROOT / "sprites" / f"{wer}.png"
        if not p.exists():
            p = ROOT / "art" / "boss-stefan.png" if wer == "stefan" else OUT / "boss-platzwart.png"
        return Image.open(p).convert("RGBA")
    sheet = Image.new("RGBA", (6 * 200 + 8, 5 * 136 + 8), (40, 40, 48, 255))
    for i, (im, fs) in enumerate(zip(cards, GEO)):
        back = Image.new("RGBA", im.size, CREAM)
        for (wer, x, y, w) in fs:
            back.alpha_composite(gesicht(wer).resize((w * 2, w * 2), Image.NEAREST), (x * 2, y * 2))
        back.alpha_composite(im)
        sheet.alpha_composite(back, (8 + (i % 6) * 200, 8 + (i // 6) * 136))
    sheet.save(Path(ziel) / "bogen-karten.png")
    rest = ["boss-platzwart", "fx-zettel", "fx-wasser", "fx-ruhe", "fx-gebuehr", "fx-wein", "skin-camping", "icon-weinstand", "icon-blanko", "deko-zelt", "deko-wohnwagen", "deko-laub", "deko-muecken", "deko-kocher"]
    s2 = Image.new("RGBA", (len(rest) * 200, 460), (104, 170, 84, 255))
    for i, n in enumerate(rest):
        im = Image.open(OUT / f"{n}.png").convert("RGBA")
        im = im.resize((192, 192), Image.NEAREST)
        s2.alpha_composite(im, (i * 200 + 4, 4))
    # die Variante über echten Gesichtern, wie css/jahr.css sie legt (Bild 124 % des Rahmens)
    skin = Image.open(OUT / "skin-camping.png").convert("RGBA").resize((238, 238), Image.NEAREST)
    for i, wer in enumerate(["christian", "hildegard", "micha", "viktor", "ramona"]):
        f = gesicht(wer).resize((192, 192), Image.NEAREST)
        s2.alpha_composite(f, (i * 250 + 30, 240)); s2.alpha_composite(skin, (i * 250 + 30 - 23, 240 - 23))
    s2.save(Path(ziel) / "bogen-rest.png")
    Image.open(OUT / "bg-campingplatz.png").save(Path(ziel) / "bogen-bg.png")


if __name__ == "__main__":
    boss()
    for name, f in [("fx-zettel", fx_zettel), ("fx-wasser", fx_wasser), ("fx-ruhe", fx_ruhe), ("fx-gebuehr", fx_gebuehr), ("fx-wein", fx_wein)]:
        im, d = canvas(48); f(d); save(im, name, 4)
    for name, f in [("skin-camping", skin_camping), ("icon-weinstand", icon_weinstand), ("icon-blanko", icon_blanko), ("deko-zelt", deko_zelt), ("deko-wohnwagen", deko_wohnwagen),
                    ("deko-laub", deko_laub), ("deko-kocher", deko_kocher)]:
        im, d = canvas(32); f(d); save(im, name, 2)
    im, d = canvas(32); deko_muecken(d); save(im, "deko-muecken", 2, outline=False)
    kulisse()
    cards = karten()
    if len(sys.argv) > 1:
        bogen(sys.argv[1], cards)
