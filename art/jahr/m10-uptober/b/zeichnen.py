"""Oktober 2027 (Uptober, Schanzenfest, Halloween), Seite B: alle Grafiken von Hand als Pillow-Pixelart, kein Bildmodell, keine Fotos.
- skin-*.png       64x64  Overlays ÜBER dem echten Gesicht (Mitte bleibt frei): rakete, festtag, hexe, vampir, frankenstein, mumie, geist
- boss-gespenst    256x256 Das Wallet-Gespenst (Raster 64, x4)
- bg-spukfestung   1280x720 art/bg-neuschwabenland.png bei Nacht mit Spuk (Raster 320x180, x4)
- fx-*.png         192x192 Requisiten der Boss-Attacken (Raster 48, x4)
- icon-*.png, deko-*.png 64x64 (Raster 32, x2); deko-fledermaus 128x64 (zwei Bilder), deko-nebel 256x128 (kachelbar)
Aufruf im Projektordner: python -B art/jahr/m10-uptober/b/zeichnen.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
ART = OUT.parents[2]
INK = (22, 58, 44, 255)
WHITE, CREAM, CREAM_D = (244, 240, 228, 255), (244, 232, 200, 255), (204, 188, 150, 255)
RED, RED_D, GOLD, GOLD_D, AMBER = (176, 59, 43, 255), (120, 36, 28, 255), (242, 201, 76, 255), (196, 150, 40, 255), (242, 153, 74, 255)
TEAL, GREEN, GREEN_D = (63, 193, 176, 255), (63, 193, 100, 255), (36, 130, 66, 255)
NIGHT, PURPLE, PURPLE_D, LILA = (27, 36, 64, 255), (92, 56, 140, 255), (58, 34, 92, 255), (155, 77, 255, 255)
BLACK, GREY, GREY_L, GREY_D = (24, 24, 30, 255), (150, 156, 160, 255), (206, 210, 214, 255), (88, 94, 104, 255)
GHOST, GHOST_D, SPOOK = (226, 242, 238, 255), (172, 204, 202, 255), (120, 240, 150, 255)
WOOD, WOOD_D, ORANGE, ORANGE_D = (150, 100, 60, 255), (104, 68, 40, 255), (232, 132, 40, 255), (178, 90, 24, 255)

FONT = {  # 3x5
    'P': ['###', '#.#', '###', '#..', '#..'], 'S': ['###', '#..', '###', '..#', '###'], '3': ['###', '..#', '###', '..#', '###'],
    'B': ['##.', '#.#', '##.', '#.#', '##.'], 'A': ['###', '#.#', '###', '#.#', '#.#'], 'C': ['###', '#..', '#..', '#..', '###'],
    'K': ['#.#', '#.#', '##.', '#.#', '#.#'], 'U': ['#.#', '#.#', '#.#', '#.#', '###'], 'L': ['#..', '#..', '#..', '#..', '###'],
    'E': ['###', '#..', '##.', '#..', '###'], '0': ['###', '#.#', '#.#', '#.#', '###'], '?': ['###', '..#', '.##', '...', '.#.'],
    '%': ['#.#', '..#', '.#.', '#..', '#.#'], ',': ['...', '...', '...', '.#.', '#..'],
}


def new(n, m=None):
    im = Image.new("RGBA", (n, m or n), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def text(d, x, y, s, c, k=1):
    for ch in s:
        for j, row in enumerate(FONT[ch]):
            for i, on in enumerate(row):
                if on == '#':
                    r(d, x + i * k, y + j * k, x + i * k + k - 1, y + j * k + k - 1, c)
        x += 4 * k


def finish(im, name, k, kontur=True):
    """Dunkelgrüne Kontur um alles Deckende, dann mal k."""
    if kontur:
        a = im.split()[3].point(lambda v: 255 if v > 40 else 0)
        edge = a.filter(ImageFilter.MaxFilter(3))
        out = Image.new("RGBA", im.size, (0, 0, 0, 0))
        out.paste(INK, (0, 0), edge)
        out.alpha_composite(im)
        im = out
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


# ---------- Varianten: Overlays über dem echten Gesicht (Raster 32, das Gesichtsfeld bleibt durchsichtig) ----------
def skin_rakete():
    im, d = new(32)
    # Rakete rechts oben
    d.polygon([(27, 0), (24, 5), (30, 5)], fill=RED)
    r(d, 25, 5, 29, 12, CREAM); r(d, 29, 5, 29, 12, CREAM_D)
    r(d, 26, 6, 28, 8, TEAL); r(d, 27, 6, 27, 6, WHITE)
    r(d, 25, 10, 29, 10, RED)
    d.polygon([(24, 9), (22, 14), (24, 13)], fill=RED); d.polygon([(30, 9), (32, 14), (30, 13)], fill=RED)
    r(d, 26, 13, 28, 15, AMBER); r(d, 26, 16, 28, 17, GOLD); r(d, 27, 18, 27, 20, GOLD)
    for x, y in [(25, 20), (29, 22), (26, 24), (30, 26), (27, 28), (29, 30)]:
        r(d, x, y, x, y, GOLD)
    # grüner Pfeil nach oben links: Uptober
    d.polygon([(4, 0), (0, 5), (8, 5)], fill=GREEN)
    r(d, 3, 5, 5, 10, GREEN); r(d, 5, 5, 5, 10, GREEN_D)
    finish(im, "skin-rakete", 2)


def skin_festtag():
    im, d = new(32)
    r(d, 0, 1, 31, 1, INK)                                   # Wimpelkette
    for i, c in enumerate([RED, GOLD, TEAL, CREAM, RED, GOLD]):
        x = 1 + i * 5
        d.polygon([(x, 2), (x + 4, 2), (x + 2, 7)], fill=c)
    # Festtagsblume rechts unten
    for dx, dy in [(-3, 0), (3, 0), (0, -3), (0, 3)]:
        r(d, 25 + dx - 1, 26 + dy - 1, 25 + dx + 1, 26 + dy + 1, RED)
    r(d, 24, 25, 26, 27, GOLD)
    r(d, 20, 29, 22, 30, GREEN); r(d, 28, 29, 30, 30, GREEN)
    finish(im, "skin-festtag", 2)


def skin_hexe():   # CSS: --skin-inset: -46% -14% 26% (Krempe liegt auf der Stirn)
    im, d = new(32)
    for y, (a, b) in {1: (19, 22), 2: (17, 21), 3: (15, 20), 4: (14, 19), 5: (13, 19), 6: (12, 19), 7: (11, 20), 8: (10, 21), 9: (9, 22), 10: (9, 22)}.items():
        r(d, a, y, b, y, PURPLE); r(d, b - 1, y, b, y, PURPLE_D)
    r(d, 9, 9, 22, 10, ORANGE); r(d, 14, 8, 17, 11, GOLD); r(d, 15, 9, 16, 10, PURPLE_D)   # Band mit Schnalle
    r(d, 1, 11, 30, 13, PURPLE); r(d, 1, 13, 30, 13, PURPLE_D)                             # Krempe
    r(d, 27, 14, 27, 18, GREY_L); r(d, 26, 19, 28, 20, BLACK); r(d, 25, 19, 25, 19, BLACK); r(d, 29, 19, 29, 19, BLACK)   # Spinne am Faden
    finish(im, "skin-hexe", 2)


def skin_vampir():
    im, d = new(32)
    cape, inner = (30, 24, 40, 255), (176, 30, 44, 255)
    d.polygon([(0, 31), (0, 13), (3, 10), (8, 21), (10, 31)], fill=cape); d.polygon([(2, 31), (2, 16), (6, 23), (8, 31)], fill=inner)
    d.polygon([(31, 31), (31, 13), (28, 10), (23, 21), (21, 31)], fill=cape); d.polygon([(29, 31), (29, 16), (25, 23), (23, 31)], fill=inner)
    for y, (a, b) in {3: (10, 21), 4: (12, 19), 5: (14, 17), 6: (15, 16)}.items():           # spitzer Haaransatz
        r(d, a, y, b, y, cape)
    # Fledermaus
    r(d, 26, 2, 27, 4, cape); r(d, 26, 1, 26, 1, cape); r(d, 27, 1, 27, 1, cape)
    d.polygon([(25, 3), (21, 1), (22, 5)], fill=cape); d.polygon([(28, 3), (32, 1), (31, 5)], fill=cape)
    finish(im, "skin-vampir", 2)


def skin_frankenstein():
    im, d = new(32)
    r(d, 3, 0, 28, 7, BLACK); r(d, 3, 7, 28, 7, GREY)                                    # die PS3 liegt als flacher Schädel obenauf
    text(d, 10, 1, "PS3", GREY_L)
    r(d, 25, 3, 26, 4, RED)
    for x in range(4, 28, 4):
        r(d, x, 8, x + 1, 8, BLACK)                                                       # Fransen
    r(d, 6, 11, 12, 11, RED_D)                                                            # Narbe mit Stichen
    for x in (7, 9, 11):
        r(d, x, 10, x, 12, BLACK)
    for x0, c in ((0, (90, 130, 220, 255)), (28, (220, 80, 100, 255))):                    # Schrauben in Controller-Farben
        r(d, x0, 15, x0 + 3, 20, GREY); r(d, x0 + 1, 14, x0 + 2, 21, GREY_L); r(d, x0 + 1, 17, x0 + 2, 18, c)
    finish(im, "skin-frankenstein", 2)


def skin_mumie():
    im, d = new(32)
    band, band_d = (238, 228, 200, 255), (200, 186, 150, 255)
    def strip(pts):
        d.polygon(pts, fill=band)
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        d.line([(min(xs), max(ys)), (max(xs), max(ys))], fill=band_d)
    strip([(2, 2), (29, 1), (29, 4), (2, 5)])
    strip([(2, 6), (14, 6), (10, 9), (2, 9)])
    strip([(22, 5), (29, 6), (29, 9), (25, 9)])
    strip([(2, 10), (5, 10), (5, 23), (2, 23)])
    strip([(26, 10), (29, 10), (29, 23), (26, 23)])
    strip([(2, 24), (29, 23), (29, 26), (2, 27)])
    strip([(4, 28), (27, 28), (27, 30), (4, 30)])
    r(d, 5, 2, 9, 3, RED); r(d, 22, 24, 27, 25, RED)                                     # Aufdruck der Einkaufstüten
    text(d, 11, 24, "%", RED_D)
    r(d, 12, 0, 13, 1, TEAL); r(d, 14, 0, 17, 0, TEAL); r(d, 18, 0, 19, 1, TEAL)         # Tragegriff
    d.polygon([(27, 27), (31, 29), (30, 31), (26, 30)], fill=band)                       # loses Ende
    finish(im, "skin-mumie", 2)


def skin_geist():
    im, d = new(32)
    for x in range(1, 31):
        tief = 31 - (1 if (x // 3) % 2 else 0) - (1 if x % 6 == 2 else 0)
        r(d, x, 26, x, tief, (236, 246, 244, 205))
    for x in range(2, 30, 2):
        r(d, x, 25, x, 25, (236, 246, 244, 130))
    for x in range(3, 29, 4):
        r(d, x, 24, x, 24, (236, 246, 244, 70))
    for x, y in [(2, 3), (28, 5), (5, 8), (27, 12)]:
        r(d, x, y, x, y, (200, 255, 220, 190)); r(d, x - 1, y, x + 1, y, (200, 255, 220, 90)); r(d, x, y - 1, x, y + 1, (200, 255, 220, 90))
    finish(im, "skin-geist", 2, kontur=False)


# ---------- Icons und Deko (Raster 32) ----------
def icon_suesses():
    im, d = new(32)
    r(d, 22, 9, 22, 18, WOOD)                                                             # Lolli
    d.ellipse((18, 2, 26, 10), fill=(236, 120, 160, 255)); d.arc((20, 4, 24, 8), 0, 300, fill=WHITE)
    for x, y, c in [(7, 12, RED), (12, 10, GOLD), (16, 13, TEAL), (10, 15, GREEN), (20, 15, ORANGE), (14, 16, (120, 80, 50, 255))]:
        d.ellipse((x, y, x + 4, y + 4), fill=c); r(d, x + 1, y + 1, x + 1, y + 1, WHITE)
    r(d, 4, 17, 27, 18, CREAM_D)
    d.polygon([(5, 19), (26, 19), (23, 27), (8, 27)], fill=CREAM); d.line([(8, 27), (23, 27)], fill=CREAM_D)
    r(d, 9, 21, 22, 22, ORANGE)
    finish(im, "icon-suesses", 2)


def icon_stand():
    im, d = new(32)
    r(d, 15, 1, 15, 5, WOOD_D); d.polygon([(16, 1), (21, 2), (16, 4)], fill=TEAL)         # Fähnchen
    for i in range(7):                                                                    # gestreifte Markise
        c = RED if i % 2 == 0 else CREAM
        r(d, 2 + i * 4, 6, 5 + i * 4, 11, c); d.polygon([(2 + i * 4, 12), (5 + i * 4, 12), (4 + i * 4, 13), (3 + i * 4, 13)], fill=c)
    r(d, 3, 13, 4, 27, WOOD_D); r(d, 27, 13, 28, 27, WOOD_D)
    r(d, 2, 20, 29, 21, (190, 144, 96, 255)); r(d, 2, 22, 29, 27, WOOD)
    r(d, 9, 15, 13, 19, GOLD); r(d, 9, 14, 13, 15, WHITE); r(d, 14, 16, 15, 18, GREY_L)   # Bier
    r(d, 18, 17, 24, 18, (176, 100, 60, 255)); r(d, 17, 19, 25, 19, CREAM)                # Bratwurst im Brötchen
    finish(im, "icon-stand", 2)


def icon_falle():
    im, d = new(32)
    d.polygon([(11, 13), (20, 13), (27, 2), (4, 2)], fill=(120, 240, 150, 150))           # Fangstrahl
    d.ellipse((12, 3, 19, 9), fill=GHOST); r(d, 12, 8, 19, 10, GHOST); r(d, 14, 5, 14, 6, NIGHT); r(d, 17, 5, 17, 6, NIGHT)
    d.polygon([(6, 14), (11, 14), (5, 7), (2, 9)], fill=GREY_D); d.polygon([(25, 14), (20, 14), (26, 7), (29, 9)], fill=GREY_D)   # Klappen
    r(d, 6, 14, 25, 26, (60, 66, 80, 255)); r(d, 6, 25, 25, 26, (40, 44, 56, 255))
    for i in range(5):
        r(d, 6 + i * 4, 14, 7 + i * 4, 16, GOLD); r(d, 8 + i * 4, 14, 9 + i * 4, 16, BLACK)
    r(d, 9, 19, 11, 21, RED); r(d, 14, 19, 22, 22, (36, 60, 48, 255)); r(d, 15, 20, 18, 21, SPOOK)
    d.line([(25, 24), (28, 24), (28, 27)], fill=BLACK); r(d, 27, 27, 31, 29, GREY)        # Fußpedal
    finish(im, "icon-falle", 2)


def icon_stempel():
    im, d = new(32)
    d.ellipse((2, 2, 29, 29), fill=GREEN); d.ellipse((5, 5, 26, 26), fill=(206, 240, 214, 255))
    d.polygon([(15, 7), (8, 15), (23, 15)], fill=GREEN_D); d.polygon([(16, 7), (9, 15), (23, 15)], fill=GREEN_D)
    r(d, 13, 15, 18, 24, GREEN_D)
    finish(im, "icon-stempel", 2)


def kuerbis(d, x, y, k=1.0):
    """Kürbis mit leuchtendem Gesicht, linke obere Ecke x, y; 22 breit, 20 hoch (k skaliert)."""
    s = lambda v: int(round(v * k))
    d.ellipse((x, y + s(5), x + s(21), y + s(20)), fill=ORANGE)
    d.ellipse((x + s(6), y + s(5), x + s(15), y + s(20)), fill=(244, 156, 60, 255))
    d.arc((x, y + s(5), x + s(21), y + s(20)), 100, 260, fill=ORANGE_D)
    r(d, x + s(9), y, x + s(12), y + s(5), GREEN_D)
    d.polygon([(x + s(5), y + s(12)), (x + s(9), y + s(12)), (x + s(7), y + s(8))], fill=GOLD)
    d.polygon([(x + s(12), y + s(12)), (x + s(16), y + s(12)), (x + s(14), y + s(8))], fill=GOLD)
    d.polygon([(x + s(5), y + s(14)), (x + s(16), y + s(14)), (x + s(14), y + s(17)), (x + s(12), y + s(15)), (x + s(10), y + s(17)), (x + s(8), y + s(15)), (x + s(7), y + s(17))], fill=GOLD)


def deko_kuerbis():
    im, d = new(32)
    kuerbis(d, 5, 7)
    finish(im, "deko-kuerbis", 2)


def fledermaus(d, ox, hoch, c=None):
    c = c or PURPLE_D
    r(d, ox + 14, 12, ox + 17, 18, c); r(d, ox + 14, 10, ox + 14, 11, c); r(d, ox + 17, 10, ox + 17, 11, c)
    r(d, ox + 15, 14, ox + 15, 14, GOLD); r(d, ox + 16, 14, ox + 16, 14, GOLD)
    if hoch:
        d.polygon([(ox + 13, 13), (ox + 3, 6), (ox + 5, 12), (ox + 8, 11), (ox + 10, 15), (ox + 13, 16)], fill=c)
        d.polygon([(ox + 18, 13), (ox + 28, 6), (ox + 26, 12), (ox + 23, 11), (ox + 21, 15), (ox + 18, 16)], fill=c)
    else:
        d.polygon([(ox + 13, 13), (ox + 4, 16), (ox + 5, 21), (ox + 8, 18), (ox + 10, 21), (ox + 13, 17)], fill=c)
        d.polygon([(ox + 18, 13), (ox + 27, 16), (ox + 26, 21), (ox + 23, 18), (ox + 21, 21), (ox + 18, 17)], fill=c)


def deko_fledermaus():   # zwei Bilder nebeneinander: Flügel oben, Flügel unten (CSS steps(2))
    im, d = new(64, 32)
    fledermaus(d, 0, True); fledermaus(d, 32, False)
    finish(im, "deko-fledermaus", 2)


def netz(d, x, y, n, c, sx=1, sy=1):
    """Spinnennetz in einer Ecke: Fäden aus (x, y), Bögen dazwischen. sx/sy = Richtung."""
    ends = [(n, 0), (n, n // 3), (n * 3 // 4, n * 3 // 4), (n // 3, n), (0, n)]
    for ex, ey in ends:
        d.line([(x, y), (x + sx * ex, y + sy * ey)], fill=c)
    for f in (0.35, 0.65, 0.95):
        pts = [(x + sx * int(ex * f), y + sy * int(ey * f)) for ex, ey in ends]
        d.line(pts, fill=c)


def deko_spinnweben():
    im, d = new(32)
    netz(d, 0, 0, 30, (232, 232, 226, 255))
    r(d, 20, 14, 20, 20, (232, 232, 226, 255)); r(d, 19, 21, 21, 22, BLACK); r(d, 18, 21, 18, 21, BLACK); r(d, 22, 21, 22, 21, BLACK)
    finish(im, "deko-spinnweben", 2)


def deko_nebel():   # kachelbar in x: Schwaden als Pixelhaufen, halb durchsichtig
    w, h = 128, 64
    im, d = new(w, h)
    for i in range(46):
        x = (i * 37 + (i * i * 11) % 23) % w
        y = 8 + (i * 29) % (h - 20)
        bw = 10 + (i * 13) % 22
        a = 34 + (i * 17) % 40
        for dx in (0, -w, w):
            r(d, x + dx, y, x + dx + bw, y + 3, (230, 238, 236, a)); r(d, x + dx + 3, y - 2, x + dx + bw - 4, y - 1, (230, 238, 236, a)); r(d, x + dx + 2, y + 4, x + dx + bw - 6, y + 5, (230, 238, 236, a - 14))
    finish(im, "deko-nebel", 2, kontur=False)


# ---------- Requisiten der Boss-Attacken (Raster 48) ----------
def fx_seed():      # Post-it mit vergessenen Wörtern
    im, d = new(48)
    zettel, zettel_d = (250, 226, 110, 255), (214, 186, 70, 255)
    r(d, 8, 8, 39, 39, zettel); d.polygon([(39, 39), (30, 39), (39, 30)], fill=zettel_d)
    r(d, 21, 5, 26, 10, RED); r(d, 22, 6, 23, 7, (236, 130, 110, 255))
    for j, zeile in enumerate([(11, 17, 20, 25), (11, 15, 18, 27), (11, 19, 22, 24)]):
        y = 15 + j * 6
        r(d, zeile[0], y, zeile[1], y + 1, INK); r(d, zeile[2], y, zeile[3], y + 1, INK)
    text(d, 29, 13, "?", RED, 2); text(d, 12, 32, "???", RED_D)
    finish(im, "fx-seed", 4)


def fx_leer():      # leeres Portemonnaie, eine Motte fliegt heraus
    im, d = new(48)
    leder, leder_d = (130, 84, 50, 255), (92, 58, 34, 255)
    r(d, 5, 18, 42, 40, leder); r(d, 5, 38, 42, 40, leder_d); r(d, 5, 18, 42, 20, leder_d)
    d.polygon([(5, 18), (42, 18), (38, 10), (9, 10)], fill=leder_d)
    r(d, 8, 21, 39, 28, (50, 32, 22, 255))
    r(d, 33, 30, 39, 35, GOLD_D); r(d, 35, 31, 37, 34, leder_d)
    netz(d, 8, 21, 8, (214, 214, 206, 255))
    r(d, 24, 3, 25, 7, GREY_D)                                                           # Motte
    d.polygon([(23, 4), (17, 1), (18, 7)], fill=GREY_L); d.polygon([(26, 4), (32, 1), (31, 7)], fill=GREY_L)
    text(d, 14, 31, "0,00", CREAM)
    finish(im, "fx-leer", 4)


def fx_spukkurs():  # Spukkurs: Kerzen fallen, ein Geist sitzt obenauf
    im, d = new(48)
    r(d, 3, 6, 44, 42, NIGHT)
    for y in (14, 22, 30, 38):
        r(d, 4, y, 43, y, (44, 56, 92, 255))
    for i, (top, hoehe) in enumerate([(10, 8), (13, 9), (17, 8), (22, 9), (27, 8), (32, 8)]):
        c = SPOOK if i % 2 == 0 else LILA
        x = 7 + i * 6
        r(d, x + 1, top - 2, x + 1, top + hoehe + 2, c); r(d, x, top, x + 3, top + hoehe, c)
    d.polygon([(36, 40), (42, 40), (39, 44)], fill=RED); r(d, 38, 34, 40, 40, RED)
    d.ellipse((5, 2, 13, 10), fill=GHOST); r(d, 5, 7, 13, 11, GHOST); r(d, 7, 5, 7, 6, NIGHT); r(d, 10, 5, 10, 6, NIGHT)
    for x in (5, 8, 11):
        r(d, x, 12, x + 1, 12, GHOST)
    finish(im, "fx-spukkurs", 4)


def fx_backup():    # Zettel mit Backup, Haken dran, Schlüssel dabei
    im, d = new(48)
    r(d, 7, 8, 38, 38, CREAM); r(d, 7, 36, 38, 38, CREAM_D); d.polygon([(38, 8), (31, 8), (38, 15)], fill=CREAM_D)
    text(d, 10, 11, "BACKUP", INK)
    for y in (20, 24, 28):
        r(d, 10, y, 24, y, GREY)
    d.line([(24, 26), (29, 32), (40, 17)], fill=GREEN, width=3)
    d.ellipse((30, 33, 39, 42), fill=GOLD); d.ellipse((33, 36, 36, 39), fill=CREAM)
    r(d, 39, 37, 46, 38, GOLD); r(d, 43, 39, 43, 41, GOLD); r(d, 45, 39, 45, 40, GOLD)
    finish(im, "fx-backup", 4)


# ---------- Boss: Das Wallet-Gespenst (Raster 64) ----------
def boss_gespenst():
    im, d = new(64)
    d.ellipse((14, 5, 49, 42), fill=GHOST)
    r(d, 14, 23, 49, 53, GHOST)
    for i in range(6):                                                                    # ausgefranster Saum
        d.ellipse((14 + i * 6, 49, 19 + i * 6, 58), fill=GHOST)
    px = im.load()                                                                        # Schatten rechts, nur wo der Körper ist
    for y in range(64):
        for x in range(43, 64):
            if px[x, y][3]:
                px[x, y] = GHOST_D
    r(d, 18, 10, 24, 12, WHITE); r(d, 17, 13, 19, 18, WHITE)                             # Glanz
    # Augen als Schlüssellöcher
    for cx in (25, 38):
        d.ellipse((cx - 3, 18, cx + 3, 24), fill=NIGHT); d.polygon([(cx - 1, 23), (cx + 1, 23), (cx + 3, 30), (cx - 3, 30)], fill=NIGHT)
        r(d, cx - 1, 20, cx - 1, 20, SPOOK)
    d.line([(26, 35), (29, 37), (32, 35), (35, 37), (38, 35)], fill=NIGHT, width=2)        # Mund
    # linker Arm mit Schlüsselbund (verlorene Private Keys)
    d.ellipse((5, 27, 16, 37), fill=GHOST)
    d.ellipse((4, 36, 12, 44), outline=GOLD, width=2)
    for x, tief in ((4, 54), (8, 58), (12, 52)):
        r(d, x, 44, x + 1, tief, GOLD); r(d, x + 2, tief - 3, x + 3, tief - 2, GOLD); r(d, x + 2, tief, x + 3, tief, GOLD_D)
    # rechter Arm hält das leere Portemonnaie kopfüber
    d.ellipse((47, 25, 58, 35), fill=GHOST_D)
    r(d, 51, 15, 62, 26, (130, 84, 50, 255)); r(d, 51, 24, 62, 26, (50, 32, 22, 255)); r(d, 51, 15, 62, 16, (92, 58, 34, 255))
    r(d, 56, 29, 57, 30, GREY_L); r(d, 54, 28, 55, 28, GREY_L); r(d, 58, 28, 59, 28, GREY_L)   # Motte
    # Michas PS3 im Bauch, Anzeige 0,00
    r(d, 21, 41, 42, 48, BLACK); r(d, 21, 41, 42, 41, GREY_D); r(d, 21, 46, 42, 46, GREY)
    r(d, 23, 43, 23, 43, RED)
    text(d, 26, 42, "0,00", SPOOK, 1)
    finish(im, "boss-gespenst", 4)


# ---------- Kulisse: Spukfestung Neuschwabenland (Raster 320x180) ----------
def bg_spukfestung():
    bg = Image.open(ART / "bg-neuschwabenland.png").convert("RGB").resize((320, 180), Image.NEAREST)
    bg = Image.merge("RGB", [ch.point(f) for ch, f in zip(bg.split(), (lambda v: int(v * 0.60 + 14), lambda v: int(v * 0.58), lambda v: int(v * 0.74 + 22)))]).convert("RGBA")
    d = ImageDraw.Draw(bg)
    # Mond hinter den Felsen, Fledermäuse davor
    d.ellipse((132, 6, 160, 34), fill=(236, 232, 190, 255)); d.ellipse((139, 12, 145, 18), fill=(212, 206, 160, 255)); d.ellipse((148, 22, 153, 27), fill=(212, 206, 160, 255))
    for x, y, hoch in ((118, 20, True), (150, 2, False), (176, 26, True), (204, 12, False), (96, 40, False)):
        sub, sd = new(32)
        fledermaus(sd, 0, hoch, (20, 14, 34, 255))
        bg.alpha_composite(sub.crop((2, 5, 30, 23)), (x, y))
    # Fenster glühen grün wie zwei Augen, die Lampen auch
    for x in (120, 150):
        r(d, x, 116, x + 12, 122, SPOOK); d.polygon([(x, 116), (x + 12, 116), (x + (12 if x == 120 else 0), 119)], fill=(16, 30, 26, 255)); r(d, x + 5, 119, x + 7, 122, (16, 30, 26, 255))
    for x, y in ((104, 136), (287, 136)):
        r(d, x, y, x + 4, y + 5, SPOOK)
    # das große Tor steht einen Spalt offen
    gl = Image.new("RGBA", bg.size, (0, 0, 0, 0)); g = ImageDraw.Draw(gl)
    g.rectangle((209, 78, 221, 149), fill=(120, 240, 150, 60)); g.rectangle((212, 78, 218, 149), fill=(120, 240, 150, 120)); g.rectangle((214, 78, 216, 149), fill=(214, 255, 226, 255))
    g.polygon([(200, 150), (230, 150), (244, 170), (186, 170)], fill=(120, 240, 150, 46))
    bg.alpha_composite(gl); d = ImageDraw.Draw(bg)
    # Spinnweben in den Ecken der Tore
    netz(d, 183, 78, 22, (214, 220, 226, 255)); netz(d, 249, 78, 22, (214, 220, 226, 255), sx=-1)
    netz(d, 42, 92, 16, (214, 220, 226, 255)); netz(d, 93, 92, 16, (214, 220, 226, 255), sx=-1)
    # Kürbisse im Schnee, im Hochformat sichtbar (x 90 bis 230)
    kuerbis(d, 124, 142, 0.6); kuerbis(d, 226, 146, 0.7); kuerbis(d, 96, 154, 0.5); kuerbis(d, 168, 156, 0.55)
    # ein verlorener Schlüssel im Schnee
    r(d, 196, 166, 203, 167, GOLD); d.ellipse((190, 163, 196, 169), outline=GOLD); r(d, 201, 168, 201, 169, GOLD); r(d, 203, 168, 203, 169, GOLD)
    # Bodennebel
    nb = Image.new("RGBA", bg.size, (0, 0, 0, 0)); n = ImageDraw.Draw(nb)
    for i in range(60):
        x = (i * 53) % 340 - 10
        y = 138 + (i * 17) % 38
        n.rectangle((x, y, x + 14 + (i * 7) % 30, y + 2), fill=(226, 236, 240, 26 + (i * 11) % 30))
    bg.alpha_composite(nb)
    bg.convert("RGB").resize((1280, 720), Image.NEAREST).save(OUT / "bg-spukfestung.png")
    print("ok bg-spukfestung")


if __name__ == "__main__":
    for f in (skin_rakete, skin_festtag, skin_hexe, skin_vampir, skin_frankenstein, skin_mumie, skin_geist, icon_suesses, icon_stand, icon_falle,
              icon_stempel, deko_kuerbis, deko_fledermaus, deko_spinnweben, deko_nebel, fx_seed, fx_leer, fx_spukkurs, fx_backup, boss_gespenst, bg_spukfestung):
        f()
