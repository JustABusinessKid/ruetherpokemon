"""Hagener Summer Splash (m07-splash), Agent B: alle Grafiken der Welt-Hälfte, von Hand als Pillow-Pixelart.
Aufruf im Projektordner: python -B art/jahr/m07-splash/b/splash.py   (einzelne Bilder: Namen dahinter)
Stil wie art/kraemer.py und art/README.md: Kunst-Pixel, dunkelgrüne 1-px-Kontur, flache Farben, kein Text, keine Logos.
Boss 64er-Raster x4 (256), Requisiten 48er-Raster x4 (192), Icons 32er-Raster x2 (64), Kulisse 320x180 x4 (1280x720).
"""
import random
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
CREAM, PAPER2 = (244, 232, 200), (222, 206, 168)
RED, RED_D = (184, 65, 47), (130, 42, 31)
GOLD, GOLD_D, GOLD_L = (242, 201, 76), (190, 140, 40), (255, 232, 150)
TEAL, TEAL_D, TEAL_L = (63, 193, 176), (38, 140, 150), (170, 236, 226)
BLUE, BLUE_D, BLUE_L = (58, 132, 214), (34, 84, 156), (150, 204, 250)
STEEL, STEEL_D, STEEL_L = (124, 142, 160), (84, 100, 120), (176, 192, 206)
BRASS, BRASS_D, BRASS_L = (214, 160, 62), (160, 108, 40), (246, 208, 116)
WHITE, BLACK = (255, 255, 255), (22, 26, 32)
ORANGE, ORANGE_D = (242, 140, 50), (196, 96, 30)


def canvas(w, h=None):
    im = Image.new("RGBA", (w, h or w), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def outlined(im):
    """1-px-Kontur in Flaschengrün um alles Deckende."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    edge = a.filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), edge)
    out.alpha_composite(im)
    return out


def save(im, name, k=1):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def drop(d, x, y, c=TEAL, hl=TEAL_L):
    """Tropfen, 3 breit, 5 hoch, Spitze oben."""
    d.point((x + 1, y), fill=c)
    d.rectangle((x, y + 1, x + 2, y + 3), fill=c)
    d.point((x + 1, y + 4), fill=c)
    d.point((x, y + 2), fill=hl)


# ---------- Boss: Der Wasserzähler ----------
def boss_zaehler():
    im, d = canvas(64)
    # Pfütze
    d.ellipse((12, 54, 51, 61), fill=TEAL_D)
    d.ellipse((16, 55, 47, 59), fill=TEAL)
    d.rectangle((22, 56, 30, 56), fill=TEAL_L)
    # Rohr quer mit Überwurfmuttern
    d.rectangle((2, 39, 61, 48), fill=STEEL)
    d.rectangle((2, 39, 61, 40), fill=STEEL_L)
    d.rectangle((2, 47, 61, 48), fill=STEEL_D)
    for x in (8, 51):
        d.rectangle((x, 36, x + 4, 51), fill=BRASS)
        d.rectangle((x, 36, x + 4, 37), fill=BRASS_L)
        d.rectangle((x, 50, x + 4, 51), fill=BRASS_D)
    d.rectangle((2, 41, 3, 46), fill=BLACK)
    d.rectangle((60, 41, 61, 46), fill=BLACK)
    # Arme: Rohrbögen. Links hält er die Rechnung, rechts das rote Handrad
    d.rectangle((6, 26, 15, 29), fill=STEEL)
    d.rectangle((6, 18, 9, 29), fill=STEEL)
    d.rectangle((6, 18, 6, 29), fill=STEEL_L)
    d.rectangle((48, 26, 57, 29), fill=STEEL)
    d.rectangle((54, 20, 57, 29), fill=STEEL)
    d.rectangle((57, 20, 57, 29), fill=STEEL_D)
    d.rectangle((2, 5, 12, 18), fill=CREAM)          # Rechnung
    d.polygon([(10, 5), (12, 5), (12, 7)], fill=PAPER2)
    for y in (8, 10, 12):
        d.rectangle((4, y, 10, y), fill=STEEL_D)
    d.rectangle((4, 15, 10, 16), fill=RED)
    d.ellipse((50, 10, 61, 21), fill=RED)             # Handrad
    d.ellipse((53, 13, 58, 18), fill=RED_D)
    d.rectangle((55, 10, 56, 21), fill=RED_D)
    d.rectangle((50, 15, 61, 16), fill=RED_D)
    d.rectangle((55, 15, 56, 16), fill=BRASS_L)
    # Klappdeckel, aufgeklappt hinter dem Gehäuse
    d.chord((17, 2, 46, 28), 180, 360, fill=BLUE)
    d.chord((20, 5, 43, 25), 180, 360, fill=BLUE_D)
    d.rectangle((29, 3, 34, 4), fill=BLUE_L)
    # Gehäuse
    d.ellipse((13, 13, 50, 54), fill=BRASS_D)
    d.ellipse((13, 11, 50, 50), fill=BRASS)
    d.arc((14, 12, 49, 49), 200, 300, fill=BRASS_L, width=1)
    d.ellipse((16, 14, 47, 47), fill=BLACK)
    d.ellipse((17, 15, 46, 46), fill=CREAM)
    for x, y in ((31, 16), (32, 16), (18, 30), (45, 30), (22, 20), (41, 20), (22, 41), (41, 41)):   # Skalenstriche
        d.point((x, y), fill=BLACK)
    # Augen und wütende Brauen
    d.rectangle((23, 22, 27, 27), fill=WHITE)
    d.rectangle((36, 22, 40, 27), fill=WHITE)
    d.rectangle((25, 24, 27, 27), fill=BLACK)
    d.rectangle((36, 24, 38, 27), fill=BLACK)
    d.line((21, 18, 28, 21), fill=RED, width=2)
    d.line((42, 18, 35, 21), fill=RED, width=2)
    # Flügelrad als Nase (rotes Sternrad)
    d.rectangle((31, 28, 32, 31), fill=RED)
    d.rectangle((30, 29, 33, 30), fill=RED)
    # Zählwerk als Mund: fünf Rollen, die letzte rot
    d.rectangle((20, 33, 43, 41), fill=BLACK)
    for i, x in enumerate((21, 26, 30, 34, 39)):
        w = 3 if i in (1, 2, 3) else 4
        d.rectangle((x, 34, x + w - 1, 40), fill=RED if i == 4 else WHITE)
        d.rectangle((x + 1, 35 + (i * 2) % 4, x + w - 2, 36 + (i * 2) % 4), fill=WHITE if i == 4 else BLACK)
    # Glas-Glanz
    d.line((20, 26, 24, 18), fill=WHITE)
    # Wasser spritzt aus den Verschraubungen
    for x, y in ((5, 52), (56, 53), (9, 55), (53, 56)):
        drop(d, x, y)
    for x, y in ((14, 34), (49, 33), (17, 31), (46, 31)):
        d.point((x, y), fill=TEAL_L)
    save(outlined(im), "boss-zaehler", 4)


# ---------- Requisiten der Attacken (48er-Raster) ----------
def fx_tropfen():
    im, d = canvas(48)
    d.polygon([(26, 6), (38, 26), (36, 36), (26, 41), (16, 36), (14, 26)], fill=TEAL)
    d.polygon([(26, 14), (33, 27), (32, 34), (26, 37)], fill=TEAL_D)
    d.rectangle((19, 25, 21, 31), fill=TEAL_L)
    d.rectangle((20, 22, 21, 24), fill=WHITE)
    drop(d, 6, 10)
    drop(d, 40, 8)
    drop(d, 8, 34)
    for y in (16, 22, 28):                               # Zug nach hinten
        d.rectangle((2, y + 14, 9, y + 14), fill=GOLD)
    save(outlined(im), "fx-tropfen", 4)


def fx_rechnung():
    im, d = canvas(48)
    d.polygon([(8, 4), (34, 4), (40, 10), (40, 44), (8, 44)], fill=CREAM)
    d.polygon([(34, 4), (40, 10), (34, 10)], fill=PAPER2)
    d.rectangle((12, 9, 22, 12), fill=BLUE)              # Kopf: Wasserwerk, nur ein blauer Balken mit Tropfen
    drop(d, 26, 7, BLUE, BLUE_L)
    for y in (17, 21, 25, 29):
        d.rectangle((12, y, 30, y), fill=STEEL_D)
        d.rectangle((33, y, 36, y), fill=STEEL_D)
    d.rectangle((12, 33, 36, 33), fill=BLACK)
    d.rectangle((24, 36, 36, 40), fill=RED)              # Betrag, rot
    d.rectangle((26, 38, 34, 38), fill=CREAM)
    d.ellipse((10, 34, 20, 43), outline=RED)             # Stempel
    d.line((12, 41, 18, 36), fill=RED)
    for x, y in ((3, 12), (2, 24), (4, 36)):             # Flugstriche
        d.rectangle((x, y, x + 3, y), fill=GOLD)
    save(outlined(im), "fx-rechnung", 4)


def fx_rohr():
    im, d = canvas(48)
    # zwei Rohrstücke, in der Mitte geborsten
    d.rectangle((2, 26, 18, 37), fill=STEEL)
    d.rectangle((2, 26, 18, 27), fill=STEEL_L)
    d.rectangle((2, 36, 18, 37), fill=STEEL_D)
    d.rectangle((30, 26, 45, 37), fill=STEEL)
    d.rectangle((30, 26, 45, 27), fill=STEEL_L)
    d.rectangle((30, 36, 45, 37), fill=STEEL_D)
    d.rectangle((6, 23, 9, 40), fill=BRASS)
    d.rectangle((38, 23, 41, 40), fill=BRASS)
    d.polygon([(18, 26), (22, 29), (19, 32), (22, 35), (18, 37)], fill=STEEL_D)
    d.polygon([(30, 26), (26, 29), (29, 32), (26, 35), (30, 37)], fill=STEEL_D)
    # Fontäne aus dem Bruch
    d.polygon([(21, 30), (27, 30), (34, 4), (24, 10), (14, 3)], fill=TEAL)
    d.polygon([(23, 28), (25, 28), (27, 10), (24, 14), (20, 9)], fill=TEAL_L)
    d.rectangle((23, 18, 24, 26), fill=WHITE)
    for x, y in ((8, 6), (38, 8), (4, 14), (42, 16), (30, 2), (16, 12)):
        drop(d, x, y)
    d.ellipse((14, 40, 34, 45), fill=TEAL_D)
    d.rectangle((19, 42, 27, 42), fill=TEAL_L)
    save(outlined(im), "fx-rohr", 4)


def fx_kalk():
    im, d = canvas(48)
    K1, K2, K3 = (236, 236, 226), (200, 204, 196), (160, 168, 162)
    d.polygon([(10, 30), (14, 16), (24, 9), (36, 13), (41, 26), (36, 38), (22, 41), (12, 38)], fill=K1)
    d.polygon([(24, 22), (36, 18), (41, 26), (36, 38), (22, 41), (26, 32)], fill=K2)
    d.polygon([(30, 30), (37, 28), (36, 38), (26, 40)], fill=K3)
    for x, y in ((16, 20), (21, 15), (30, 16), (18, 30), (14, 34)):    # Kristalle
        d.rectangle((x, y, x + 1, y + 1), fill=WHITE)
    for x, y in ((19, 25), (28, 24), (22, 35), (33, 22)):               # Poren
        d.point((x, y), fill=K3)
    for x, y, s in ((4, 10, 2), (42, 8, 3), (6, 40, 2), (40, 41, 2), (2, 24, 1), (43, 32, 1)):   # Brösel
        d.rectangle((x, y, x + s, y + s), fill=K1)
    d.rectangle((8, 44, 38, 44), fill=K2)                # Kalkrand am Boden
    save(outlined(im), "fx-kalk", 4)


# ---------- Variante „Splash“: Taucherbrille auf der Stirn, Schnorchel, Schwimmflügel. Das Gesichtsfeld bleibt frei ----------
def skin_splash():
    im, d = canvas(64)
    # Schwimmflügel links und rechts unten (außerhalb des Rahmens, der Rahmen liegt bei rund 6..58)
    for x0 in (0, 51):
        d.rectangle((x0 + 1, 42, x0 + 11, 60), fill=ORANGE)
        d.rectangle((x0, 44, x0 + 12, 58), fill=ORANGE)
        d.rectangle((x0 + 1, 50, x0 + 11, 51), fill=ORANGE_D)
        d.rectangle((x0 + 2, 44, x0 + 4, 47), fill=GOLD_L)
        d.rectangle((x0 + 5, 54, x0 + 7, 56), fill=WHITE)              # Ventil
    # Taucherbrille, auf die Stirn geschoben: Band und zwei Gläser am oberen Rand
    d.rectangle((6, 6, 57, 8), fill=BLACK)
    d.rectangle((16, 2, 47, 13), fill=BLUE_D)
    d.rectangle((18, 4, 30, 11), fill=TEAL_L)
    d.rectangle((33, 4, 45, 11), fill=TEAL_L)
    d.rectangle((19, 5, 22, 6), fill=WHITE)
    d.rectangle((34, 5, 37, 6), fill=WHITE)
    d.rectangle((31, 4, 32, 11), fill=BLUE_D)
    # Schnorchel rechts: Rohr nach oben mit rotem Mundstück-Ring
    d.rectangle((58, 2, 61, 30), fill=GOLD)
    d.rectangle((58, 2, 58, 30), fill=GOLD_L)
    d.rectangle((57, 0, 62, 3), fill=RED)
    d.rectangle((54, 28, 61, 31), fill=GOLD)
    d.rectangle((52, 27, 54, 32), fill=BLACK)
    save(outlined(im), "skin-splash", 1)


# ---------- Icons (32er-Raster x2) ----------
def icon_planschbecken():
    im, d = canvas(32)
    d.ellipse((2, 8, 29, 29), fill=BLUE_D)
    d.ellipse((2, 5, 29, 25), fill=BLUE)
    for x in (4, 11, 18, 25):                            # weiße Streifen im Ring
        d.rectangle((x, 20, x + 2, 26), fill=WHITE)
    d.ellipse((4, 7, 27, 21), fill=TEAL_D)
    d.ellipse((5, 8, 26, 20), fill=TEAL)
    d.rectangle((8, 11, 13, 11), fill=TEAL_L)
    d.rectangle((17, 17, 22, 17), fill=TEAL_L)
    # Quietscheente
    d.rectangle((15, 11, 20, 14), fill=GOLD)
    d.rectangle((18, 8, 21, 11), fill=GOLD)
    d.point((20, 9), fill=BLACK)
    d.rectangle((22, 10, 23, 10), fill=ORANGE)
    save(outlined(im), "icon-planschbecken", 2)


def icon_bombe():
    im, d = canvas(32)
    d.ellipse((6, 8, 25, 29), fill=BLUE)
    d.ellipse((12, 14, 25, 29), fill=BLUE_D)
    d.ellipse((6, 8, 24, 27), fill=BLUE)
    d.rectangle((10, 13, 12, 17), fill=BLUE_L)
    d.rectangle((11, 11, 13, 12), fill=WHITE)
    d.polygon([(14, 8), (17, 8), (18, 5), (13, 5)], fill=BLUE_D)       # Knoten
    d.rectangle((14, 3, 17, 4), fill=BLUE)
    drop(d, 26, 6)
    drop(d, 2, 20)
    drop(d, 27, 22)
    save(outlined(im), "icon-bombe", 2)


def icon_schirm():
    im, d = canvas(32)
    d.chord((2, 3, 29, 31), 180, 360, fill=RED)
    for a, b in ((2, 8), (15, 21)):                                    # Bahnen in Creme
        d.pieslice((2, 3, 29, 31), 180 + a * 6, 180 + b * 6, fill=CREAM)
    d.rectangle((2, 17, 29, 17), fill=RED_D)
    for x in (2, 9, 16, 23):                                           # Bogenkante
        d.chord((x, 14, x + 6, 20), 0, 180, fill=(0, 0, 0, 0))
    d.rectangle((15, 2, 16, 4), fill=BLACK)
    d.rectangle((15, 17, 16, 27), fill=(120, 80, 50))
    d.rectangle((11, 28, 16, 29), fill=(120, 80, 50))
    d.rectangle((11, 26, 12, 28), fill=(120, 80, 50))
    drop(d, 5, 22)
    drop(d, 24, 23)
    save(outlined(im), "icon-schirm", 2)


# ---------- Deko ----------
def deco_fontaene():
    """Drei Bilder nebeneinander (je 16x16 Kunst-Pixel, x2): Wasserstrahl über einem Marker, steigt und fällt."""
    strip = Image.new("RGBA", (48, 16), (0, 0, 0, 0))
    for i, h in enumerate((5, 9, 12)):
        im, d = canvas(16)
        top = 14 - h
        d.rectangle((7, top, 8, 14), fill=TEAL)
        d.rectangle((7, top, 7, 14), fill=TEAL_L)
        d.rectangle((5, top + 1, 6, top + 3), fill=TEAL)
        d.rectangle((9, top + 1, 10, top + 3), fill=TEAL)
        d.point((4, top + 4), fill=TEAL_L)
        d.point((11, top + 4), fill=TEAL_L)
        if i:
            d.point((3, top + 6), fill=TEAL)
            d.point((12, top + 6), fill=TEAL)
        if i == 2:
            d.point((2, top + 9), fill=TEAL_L)
            d.point((13, top + 9), fill=TEAL_L)
        strip.alpha_composite(outlined(im), (i * 16, 0))
    save(strip, "deco-fontaene", 2)


def deco_kanone():
    """Wasserkanone für die Haunebu: Tank, Schwenkarm, Düse nach rechts oben, Strahl."""
    im, d = canvas(32)
    d.rectangle((4, 18, 17, 28), fill=TEAL_D)            # Tank
    d.rectangle((4, 18, 17, 20), fill=TEAL)
    d.rectangle((6, 22, 8, 26), fill=TEAL_L)
    d.rectangle((9, 14, 12, 18), fill=STEEL)             # Sockel
    d.polygon([(8, 13), (13, 17), (24, 8), (20, 4)], fill=RED)          # Rohr
    d.polygon([(10, 13), (12, 15), (22, 7), (20, 6)], fill=RED_D)
    d.rectangle((20, 3, 25, 8), fill=BRASS)              # Düse
    d.rectangle((23, 3, 25, 5), fill=BRASS_L)
    for x, y in ((27, 3), (29, 1), (28, 6)):
        d.point((x, y), fill=TEAL_L)
    drop(d, 27, 9)
    d.rectangle((2, 28, 19, 29), fill=STEEL_D)           # Halterung
    save(outlined(im), "deco-kanone", 2)


def deco_spritzer():
    """Wasser über den Bildschirm: Tropfen und Schlieren, hochkant (48x80 Kunst-Pixel, x4). Ohne Kontur, halb durchsichtig."""
    rnd = random.Random(7)
    im, d = canvas(48, 80)
    for _ in range(26):
        x, y, s = rnd.randrange(1, 44), rnd.randrange(1, 70), rnd.choice((2, 2, 3, 4, 5))
        c = rnd.choice(((63, 193, 176, 200), (150, 204, 250, 190), (58, 132, 214, 170)))
        d.rectangle((x, y, x + s, y + s + 1), fill=c)
        d.rectangle((x + 1, y - 1, x + s - 1, y - 1), fill=c)
        d.rectangle((x + s // 2, y + s + 2, x + s // 2, y + s + 2 + rnd.randrange(2, 9)), fill=c)   # Schliere nach unten
        d.point((x + 1, y + 1), fill=(255, 255, 255, 230))
    save(im, "deco-spritzer", 4)


def nass():
    """Zwei Bilder nebeneinander (je 32x32 Kunst-Pixel, x2): Tropfen laufen über einen Rahmen. Das Gesicht darunter bleibt sichtbar."""
    strip = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    for i in range(2):
        im, d = canvas(32)
        for x, y in ((4, 3), (13, 9), (22, 1), (27, 14), (8, 19), (18, 22)):
            drop(d, x, (y + i * 5) % 26)
        d.rectangle((0, 0, 31, 0), fill=TEAL_L)
        strip.alpha_composite(outlined(im), (i * 32, 0))
    save(strip, "nass", 2)


# ---------- Kulisse: Hausanschlussraum im Keller der Hüttenbergstraße (320x180, x4). Das Hauptmotiv liegt in der Mitte ----------
def bg_hausanschluss():
    im = Image.new("RGB", (320, 180), (226, 214, 190))
    d = ImageDraw.Draw(im)
    WALL, WALL_D, DAMP = (226, 214, 190), (204, 190, 164), (150, 158, 140)
    FLOOR, FLOOR_D, FLOOR_L = (124, 128, 130), (98, 102, 106), (146, 150, 152)
    # gekalkte Ziegelwand
    for y in range(0, 116, 8):
        d.rectangle((0, y, 319, y), fill=WALL_D)
        for x in range((y // 8 % 2) * 10, 320, 20):
            d.rectangle((x, y, x, y + 7), fill=WALL_D)
    d.rectangle((0, 100, 319, 115), fill=DAMP)           # feuchter Sockel
    for x in range(0, 320, 14):
        d.rectangle((x, 97 + (x * 7) % 4, x + 5, 100), fill=DAMP)
    # Betonboden mit Fugen und Abfluss
    d.rectangle((0, 116, 319, 179), fill=FLOOR)
    d.rectangle((0, 116, 319, 117), fill=FLOOR_D)
    for y in (132, 152):
        d.rectangle((0, y, 319, y), fill=FLOOR_D)
    for x in range(-40, 360, 64):
        d.line((x + 60, 116, x, 179), fill=FLOOR_D)
    # Kellerfenster oben in der Mitte: draußen Sonne, Rasen und die blaue Plane der Rutsche
    d.rectangle((132, 10, 188, 44), fill=(70, 60, 50))
    d.rectangle((135, 13, 185, 41), fill=(140, 206, 246))
    d.rectangle((135, 30, 185, 41), fill=(104, 176, 84))
    d.polygon([(135, 41), (150, 30), (176, 30), (185, 41)], fill=BLUE)
    d.line((150, 30, 138, 41), fill=BLUE_L)
    d.rectangle((174, 15, 181, 22), fill=GOLD)           # Sonne
    d.rectangle((159, 13, 160, 41), fill=(70, 60, 50))
    d.rectangle((135, 26, 185, 26), fill=(70, 60, 50))
    d.rectangle((130, 44, 190, 47), fill=WALL_D)         # Fensterbank
    # Hauptleitung quer über die Wand
    d.rectangle((0, 76, 319, 85), fill=STEEL)
    d.rectangle((0, 76, 319, 77), fill=STEEL_L)
    d.rectangle((0, 84, 319, 85), fill=STEEL_D)
    for x in range(20, 320, 56):                         # Rohrschellen
        d.rectangle((x, 73, x + 3, 88), fill=STEEL_D)
    # Hauseinführung: dickes Rohr aus dem Boden
    d.rectangle((38, 84, 51, 128), fill=STEEL)
    d.rectangle((38, 84, 40, 128), fill=STEEL_L)
    d.rectangle((49, 84, 51, 128), fill=STEEL_D)
    d.rectangle((34, 122, 55, 129), fill=BRASS_D)
    d.rectangle((34, 122, 55, 123), fill=BRASS)
    # Absperrhähne mit roten Handrädern, Manometer
    for x in (118, 196):
        d.rectangle((x, 72, x + 9, 89), fill=BRASS)
        d.rectangle((x, 72, x + 9, 73), fill=BRASS_L)
        d.rectangle((x + 3, 62, x + 6, 72), fill=STEEL_D)
        d.ellipse((x - 3, 54, x + 12, 66), fill=RED)
        d.ellipse((x + 1, 57, x + 8, 63), fill=RED_D)
        d.rectangle((x + 4, 54, x + 5, 66), fill=RED_D)
    d.rectangle((224, 66, 227, 76), fill=STEEL_D)
    d.ellipse((216, 50, 235, 69), fill=BLACK)
    d.ellipse((218, 52, 233, 67), fill=CREAM)
    d.line((225, 60, 231, 55), fill=RED, width=1)
    d.rectangle((225, 59, 226, 60), fill=BLACK)
    # Gartenschlauch: vom Hahn hoch zum Fenster hinaus
    d.rectangle((154, 85, 159, 92), fill=BRASS)
    pts = [(157, 92), (157, 104), (146, 104), (146, 58), (166, 58), (166, 44)]
    d.line(pts, fill=GOLD_D, width=5)
    d.line(pts, fill=GOLD, width=3)
    for x, y in ((157, 98), (146, 80), (156, 58)):
        d.point((x, y), fill=GOLD_L)
    # Zählerplatz: Wandplatte hinter dem Boss
    d.rectangle((142, 66, 178, 74), fill=WALL_D)
    # Hausanschlusskasten links
    d.rectangle((66, 28, 102, 70), fill=(150, 156, 160))
    d.rectangle((66, 28, 102, 30), fill=(184, 190, 194))
    d.rectangle((66, 68, 102, 70), fill=(110, 116, 122))
    d.rectangle((70, 34, 98, 64), fill=(132, 138, 144))
    d.polygon([(84, 40), (92, 54), (76, 54)], fill=GOLD)
    d.rectangle((83, 45, 84, 50), fill=BLACK)
    d.rectangle((96, 46, 98, 52), fill=BLACK)
    d.rectangle((82, 70, 86, 76), fill=(70, 74, 80))
    # nackte Glühbirne
    d.rectangle((108, 0, 108, 14), fill=BLACK)
    d.rectangle((106, 14, 110, 17), fill=STEEL_D)
    d.ellipse((104, 17, 112, 26), fill=GOLD_L)
    # Regal rechts: Dosenbier-Kisten, Eimer mit Wasserbomben, Schwimmring
    for y in (38, 66, 94):
        d.rectangle((244, y, 314, y + 3), fill=(132, 92, 56))
    d.rectangle((244, 30, 247, 116), fill=(104, 70, 42))
    d.rectangle((311, 30, 314, 116), fill=(104, 70, 42))
    for x in (250, 272):
        d.rectangle((x, 80, x + 18, 93), fill=RED)
        d.rectangle((x, 80, x + 18, 82), fill=RED_D)
        for cx in range(x + 2, x + 17, 5):
            d.rectangle((cx, 76, cx + 2, 80), fill=GOLD)
    d.rectangle((292, 82, 308, 93), fill=BLUE_D)         # Eimer
    for cx, c in ((293, RED), (298, TEAL), (303, GOLD), (296, BLUE_L)):
        d.ellipse((cx, 76, cx + 5, 83), fill=c)
    d.ellipse((252, 46, 274, 66), fill=ORANGE)           # Schwimmring
    d.ellipse((259, 52, 267, 60), fill=(226, 214, 190))
    d.rectangle((252, 55, 274, 56), fill=WHITE)
    d.rectangle((282, 52, 304, 65), fill=(60, 110, 70))  # Kiste
    d.rectangle((282, 52, 304, 54), fill=(84, 140, 92))
    # Putzeimer und Wischmopp links
    d.polygon([(14, 126), (34, 126), (31, 146), (17, 146)], fill=BLUE)
    d.rectangle((14, 126, 34, 128), fill=BLUE_L)
    d.arc((13, 114, 35, 134), 180, 360, fill=STEEL_D)
    d.line((24, 60, 8, 150), fill=(132, 92, 56), width=2)
    d.rectangle((2, 148, 14, 154), fill=PAPER2)
    # Wasser: Tropfen an den Verschraubungen, Pfützen auf dem Boden
    for x, y in ((122, 92), (200, 93), (44, 132), (160, 110), (228, 80)):
        d.rectangle((x, y, x + 1, y + 2), fill=TEAL)
    for x0, y0, x1, y1 in ((96, 138, 224, 156), (30, 160, 92, 172), (232, 124, 296, 134), (250, 160, 310, 174)):
        d.ellipse((x0, y0, x1, y1), fill=TEAL_D)
        d.ellipse((x0 + 3, y0 + 1, x1 - 3, y1 - 2), fill=TEAL)
        d.rectangle((x0 + 12, y0 + 3, x0 + 26, y0 + 3), fill=TEAL_L)
    d.rectangle((150, 164, 170, 172), fill=FLOOR_D)      # Bodenablauf
    for x in range(152, 170, 4):
        d.rectangle((x, 165, x + 1, 171), fill=BLACK)
    for x in range(0, 320, 9):                           # Boden-Körnung
        d.point((x, 120 + (x * 13) % 56), fill=FLOOR_L)
    im.resize((1280, 720), Image.NEAREST).save(OUT / "bg-hausanschluss.png")
    print("ok bg-hausanschluss")


ALLE = {
    "boss-zaehler": boss_zaehler, "fx-tropfen": fx_tropfen, "fx-rechnung": fx_rechnung, "fx-rohr": fx_rohr, "fx-kalk": fx_kalk,
    "skin-splash": skin_splash, "icon-planschbecken": icon_planschbecken, "icon-bombe": icon_bombe, "icon-schirm": icon_schirm,
    "deco-fontaene": deco_fontaene, "deco-kanone": deco_kanone, "deco-spritzer": deco_spritzer, "nass": nass, "bg-hausanschluss": bg_hausanschluss,
}
GROESSE = {"boss-zaehler": (256, 256), "fx-tropfen": (192, 192), "fx-rechnung": (192, 192), "fx-rohr": (192, 192), "fx-kalk": (192, 192),
           "skin-splash": (64, 64), "icon-planschbecken": (64, 64), "icon-bombe": (64, 64), "icon-schirm": (64, 64),
           "deco-fontaene": (96, 32), "deco-kanone": (64, 64), "deco-spritzer": (192, 320), "nass": (128, 64), "bg-hausanschluss": (1280, 720)}

if __name__ == "__main__":
    for name in sys.argv[1:] or ALLE:
        ALLE[name]()
    for name, size in GROESSE.items():                   # Selbsttest: Größe, Modus, nichts angeschnitten (Rand frei bei Figuren und Icons)
        im = Image.open(OUT / f"{name}.png")
        assert im.size == size, (name, im.size)
        if name.startswith(("boss-", "fx-", "icon-")):
            a = im.convert("RGBA").split()[3]
            w, h = im.size
            assert not any(a.getpixel((x, y)) for x in range(w) for y in (0, h - 1)) and not any(a.getpixel((x, y)) for y in range(h) for x in (0, w - 1)), f"{name}: am Rand angeschnitten"
    print("Selbsttest ok")
