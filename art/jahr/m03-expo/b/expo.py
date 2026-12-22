"""Rabino Expo (März 2027), Grafik von Agent B: alles von Hand als Pillow-Pixelart, kein Bildmodell, keine Fotos.
Die Gurus sind ausgedacht (keine echten Influencer). Moshe selbst nutzt sein vorhandenes Bild art/boss-moshe.png.
- boss-lambo / boss-dropshipping / boss-bot: Brustbilder 64x64 Kunst-Pixel, x4 = 256 px, dunkelgrüne Kontur
- bg-stand-*.png, bg-rush.png: Messehalle 320x180, x4 = 1280x720, je Stand ein anderes Mittelstück
- skin-coach.png: Headset und Namensschild als Overlay 64x64, das Gesichtsfeld bleibt frei
- icon-*.png, deko-plakat.png, koffer.png: 32x32 Kunst-Pixel, x2 = 64 px; fx-paket.png: 48x48, x4 = 192 px
Kein Text in den Bildern. Aufruf im Projektordner: python -B art/jahr/m03-expo/b/expo.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
CREAM, CREAM_D, WHITE = (244, 232, 200, 255), (214, 198, 160, 255), (250, 248, 240, 255)
BRICK, BRICK_D, GREEN, GREEN_L = (176, 59, 43, 255), (128, 38, 28, 255), (47, 107, 79, 255), (91, 181, 90, 255)
AMBER, GOLD, GOLD_D, TEAL = (242, 153, 74, 255), (242, 201, 76, 255), (176, 128, 24, 255), (63, 193, 176, 255)
NIGHT, NIGHT_L, STEEL, STEEL_D, STEEL_L = (27, 36, 64, 255), (48, 58, 96, 255), (150, 156, 170, 255), (96, 102, 120, 255), (206, 212, 224, 255)
BLACK, GREY = (30, 30, 38, 255), (120, 122, 132, 255)
CARD, CARD_D, TAPE = (206, 164, 98, 255), (152, 112, 60, 255), (232, 200, 140, 255)
PURPLE, PURPLE_D, ORANGE, ORANGE_D = (126, 84, 180, 255), (88, 54, 136, 255), (240, 120, 30, 255), (184, 80, 14, 255)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def outlined(im):
    """Dunkelgrüne Kontur um alles Deckende."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    return out


def save(im, name, scale, outline=True):
    (outlined(im) if outline else im).resize((im.width * scale, im.height * scale), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def sprite(name, size, scale, paint, outline=True):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    paint(ImageDraw.Draw(im))
    save(im, name, scale, outline)


# ---------- Bosse: Brustbilder ----------
def bust(d, skin, skin_d, shirt, shirt_d):
    r(d, 8, 46, 55, 63, shirt); r(d, 12, 42, 51, 46, shirt); r(d, 8, 60, 55, 63, shirt_d)   # Schultern
    r(d, 26, 38, 37, 46, skin_d)                                                            # Hals
    r(d, 18, 12, 45, 40, skin); r(d, 16, 16, 47, 34, skin); r(d, 22, 40, 41, 42, skin)      # Kopf
    r(d, 14, 22, 16, 28, skin_d); r(d, 47, 22, 49, 28, skin_d)                              # Ohren
    r(d, 30, 26, 33, 31, skin_d)                                                            # Nase


def eyes(d):
    r(d, 23, 23, 26, 26, WHITE); r(d, 37, 23, 40, 26, WHITE); r(d, 25, 24, 26, 26, BLACK); r(d, 37, 24, 38, 26, BLACK)
    r(d, 22, 20, 27, 21, BLACK); r(d, 36, 20, 41, 21, BLACK)


def lambo(d):
    """Der Lambo-Guru: gebräunt, Gel-Frisur, Spiegelbrille, Goldkette, hält den Autoschlüssel hoch."""
    tan, tan_d = (214, 150, 96, 255), (176, 112, 66, 255)
    bust(d, tan, tan_d, WHITE, (214, 208, 196, 255))
    r(d, 16, 6, 47, 14, BLACK); r(d, 14, 10, 18, 20, BLACK); r(d, 45, 10, 49, 20, BLACK); r(d, 20, 4, 40, 6, BLACK)   # Gel-Tolle
    r(d, 22, 7, 38, 8, (70, 70, 84, 255))
    r(d, 19, 21, 29, 27, BLACK); r(d, 34, 21, 44, 27, BLACK); r(d, 29, 22, 34, 23, BLACK); r(d, 16, 22, 19, 23, BLACK); r(d, 44, 22, 47, 23, BLACK)   # Sonnenbrille
    r(d, 21, 22, 27, 25, TEAL); r(d, 36, 22, 42, 25, TEAL); r(d, 21, 22, 23, 23, WHITE); r(d, 36, 22, 38, 23, WHITE)
    r(d, 24, 34, 39, 37, WHITE); r(d, 24, 33, 39, 33, (150, 60, 50, 255)); r(d, 24, 38, 39, 38, (150, 60, 50, 255))   # Zahnpasta-Grinsen
    for x in range(26, 38, 3):
        r(d, x, 34, x, 37, (214, 208, 196, 255))
    r(d, 27, 46, 36, 54, tan); r(d, 24, 46, 26, 56, (214, 208, 196, 255)); r(d, 37, 46, 39, 56, (214, 208, 196, 255))   # offenes Hemd
    for x, y in ((28, 48), (30, 50), (32, 51), (34, 50), (36, 48)):
        r(d, x, y, x + 1, y + 1, GOLD)                                                      # Goldkette
    r(d, 31, 53, 33, 56, GOLD); r(d, 32, 54, 32, 55, GOLD_D)
    r(d, 51, 34, 58, 44, tan); r(d, 50, 44, 57, 52, WHITE)                                  # erhobene Faust
    r(d, 53, 16, 56, 34, STEEL); r(d, 56, 20, 58, 21, STEEL); r(d, 56, 25, 58, 26, STEEL)   # Schlüssel
    r(d, 50, 8, 59, 17, ORANGE); r(d, 52, 10, 57, 15, BLACK); r(d, 54, 11, 55, 14, GOLD)    # Anhänger in Lambo-Orange


def dropshipping(d):
    """Der Dropshipping-Guru: Mütze, runde Brille, Stoppeln, Kapuzenpulli, ein Paket aus China auf der Schulter."""
    skin, skin_d = (242, 200, 160, 255), (214, 160, 120, 255)
    bust(d, skin, skin_d, PURPLE, PURPLE_D)
    eyes(d)
    r(d, 16, 6, 47, 17, GREY); r(d, 18, 4, 45, 6, GREY); r(d, 16, 15, 47, 17, (90, 92, 104, 255)); r(d, 29, 2, 34, 4, GREY)   # Mütze
    for x in (21, 35):                                                                      # runde Brille
        r(d, x, 21, x + 7, 21, BLACK); r(d, x, 28, x + 7, 28, BLACK); r(d, x - 1, 22, x - 1, 27, BLACK); r(d, x + 8, 22, x + 8, 27, BLACK)
    r(d, 29, 24, 34, 24, BLACK)
    for x in range(20, 44, 2):                                                              # Stoppeln
        r(d, x, 36 + (x // 2) % 2, x, 36 + (x // 2) % 2, (150, 120, 96, 255))
    r(d, 27, 34, 36, 34, (150, 60, 50, 255)); r(d, 35, 33, 37, 33, (150, 60, 50, 255))      # schiefes Lächeln
    r(d, 20, 42, 43, 47, PURPLE_D); r(d, 28, 46, 29, 56, WHITE); r(d, 34, 46, 35, 56, WHITE)   # Kapuze, Kordeln
    r(d, 44, 4, 62, 20, CARD); r(d, 44, 4, 62, 6, TAPE); r(d, 52, 4, 54, 20, TAPE); r(d, 44, 18, 62, 20, CARD_D)   # Paket
    r(d, 46, 10, 50, 15, WHITE); r(d, 47, 11, 47, 14, BLACK); r(d, 49, 11, 49, 14, BLACK)   # Aufkleber mit Strichcode
    r(d, 57, 9, 60, 12, BRICK)
    r(d, 50, 20, 58, 30, skin); r(d, 50, 30, 58, 46, PURPLE)                                # Arm trägt das Paket


def bot(d):
    """Der Trading-Bot-Guru: Stachelfrisur, LED-Visier mit Kerzen, Rollkragen, der Bot sitzt auf der Schulter."""
    skin, skin_d = (236, 208, 184, 255), (204, 168, 140, 255)
    bust(d, skin, skin_d, BLACK, (16, 16, 22, 255))
    for x in range(17, 46, 6):                                                              # Stacheln
        r(d, x, 8, x + 4, 14, GOLD); r(d, x + 1, 5, x + 3, 8, GOLD); r(d, x + 2, 3, x + 2, 5, GOLD)
    r(d, 16, 12, 47, 15, GOLD_D)
    r(d, 15, 20, 48, 28, BLACK); r(d, 17, 21, 46, 27, NIGHT)                                # Visier
    for x, h, c in ((19, 3, GREEN_L), (23, 5, GREEN_L), (27, 2, BRICK), (31, 4, GREEN_L), (35, 6, GREEN_L), (39, 3, BRICK), (43, 5, GREEN_L)):
        r(d, x, 27 - h, x + 1, 26, c)
    r(d, 26, 35, 37, 35, (150, 60, 50, 255))                                                # schmaler Mund
    r(d, 22, 40, 41, 46, (44, 44, 54, 255))                                                 # Rollkragen
    r(d, 4, 30, 17, 44, STEEL); r(d, 4, 30, 17, 32, STEEL_L); r(d, 4, 42, 17, 44, STEEL_D)  # Bot
    r(d, 6, 34, 9, 37, BRICK); r(d, 12, 34, 15, 37, GREEN_L); r(d, 7, 40, 14, 40, BLACK)
    r(d, 10, 24, 11, 30, STEEL_D); r(d, 9, 22, 12, 24, BRICK)                               # Antenne
    r(d, 8, 44, 13, 47, STEEL_D)


# ---------- Kulissen: Messehalle 320x180 ----------
def halle(name, farbe, farbe_d, extra):
    im = Image.new("RGBA", (320, 180), (38, 44, 70, 255))
    d = ImageDraw.Draw(im)
    for x in range(0, 320, 40):                                                             # Hallenwand
        r(d, x, 0, x + 1, 95, NIGHT)
    r(d, 0, 8, 319, 9, STEEL_D); r(d, 0, 15, 319, 16, STEEL_D)                              # Traverse
    for x in range(0, 320, 8):
        d.line((x, 9, x + 4, 15), fill=STEEL_D); d.line((x + 4, 15, x + 8, 9), fill=STEEL_D)
    for x in (40, 120, 200, 280):                                                           # Scheinwerfer mit Lichtkegel
        d.polygon([(x - 2, 20), (x + 2, 20), (x + 22, 95), (x - 22, 95)], fill=(52, 60, 92, 255))
        r(d, x - 4, 16, x + 4, 20, BLACK); r(d, x - 3, 20, x + 3, 21, GOLD)
    r(d, 0, 96, 319, 179, (140, 142, 152, 255))                                             # Teppichfliesen
    for y in range(96, 180, 12):
        r(d, 0, y, 319, y, (124, 126, 138, 255))
    for x in range(0, 320, 24):
        d.line((x, 96, x - 30 + (x - 160) // 2, 179), fill=(124, 126, 138, 255))
    d.polygon([(136, 96), (184, 96), (220, 179), (100, 179)], fill=BRICK)                   # roter Teppich
    d.line((136, 96, 100, 179), fill=BRICK_D); d.line((184, 96, 220, 179), fill=BRICK_D)
    r(d, 60, 24, 259, 96, farbe); r(d, 60, 24, 259, 36, farbe_d); r(d, 60, 94, 259, 96, farbe_d)   # Standwand
    r(d, 60, 24, 61, 96, INK); r(d, 258, 24, 259, 96, INK); r(d, 60, 24, 259, 25, INK)
    r(d, 80, 28, 150, 32, CREAM); r(d, 170, 28, 240, 32, CREAM)                             # Schriftbalken statt Text
    for x in (30, 266):                                                                     # Roll-ups
        r(d, x, 40, x + 24, 118, CREAM); r(d, x, 40, x + 24, 52, farbe); r(d, x + 4, 58, x + 20, 60, CREAM_D); r(d, x + 4, 64, x + 16, 66, CREAM_D)
        r(d, x + 4, 74, x + 20, 96, farbe_d); r(d, x - 2, 118, x + 26, 121, BLACK); r(d, x, 40, x, 118, INK); r(d, x + 24, 40, x + 24, 118, INK)
    for x in (70, 204):                                                                     # Tresen
        r(d, x, 84, x + 46, 112, WHITE); r(d, x, 84, x + 46, 88, farbe_d); r(d, x, 110, x + 46, 112, CREAM_D); r(d, x, 84, x, 112, INK); r(d, x + 46, 84, x + 46, 112, INK)
    extra(d)
    im.convert("RGB").resize((1280, 720), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def stand_lambo(d):
    """Gemieteter Lambo hinter Absperrkordel, Sonnenuntergang als Standmotiv."""
    r(d, 120, 44, 199, 84, (255, 196, 110, 255)); r(d, 120, 70, 199, 84, AMBER); d.ellipse((146, 52, 174, 80), fill=GOLD)   # Sonne
    d.polygon([(206, 122), (226, 106), (262, 104), (296, 116), (304, 124), (304, 132), (206, 132)], fill=ORANGE)       # Keil
    d.polygon([(232, 108), (258, 106), (272, 116), (228, 116)], fill=NIGHT_L)
    r(d, 206, 130, 304, 133, ORANGE_D); d.ellipse((216, 124, 232, 140), fill=BLACK); d.ellipse((276, 124, 292, 140), fill=BLACK)
    d.ellipse((221, 129, 227, 135), fill=STEEL_L); d.ellipse((281, 129, 287, 135), fill=STEEL_L); r(d, 298, 120, 303, 122, GOLD)
    for x in (196, 312):                                                                    # Absperrpfosten mit Kordel
        r(d, x, 118, x + 3, 146, GOLD); r(d, x - 2, 146, x + 5, 148, GOLD_D); r(d, x - 1, 116, x + 4, 118, GOLD)
    d.arc((199, 108, 312, 136), 0, 180, fill=BRICK, width=2)


def paket(d, x, y, w=22, h=16):
    r(d, x, y, x + w, y + h, CARD); r(d, x, y, x + w, y + 2, TAPE); r(d, x + w // 2 - 1, y, x + w // 2 + 1, y + h, TAPE); r(d, x, y + h - 2, x + w, y + h, CARD_D)
    d.rectangle((x, y, x + w, y + h), outline=INK)


def stand_drop(d):
    """Paketberge links und rechts, an der Wand ein Förderband ins Nirgendwo."""
    r(d, 96, 60, 223, 64, STEEL_D); r(d, 96, 56, 223, 60, STEEL)
    for x in (104, 140, 176, 204):
        paket(d, x, 42, 16, 14)
    for x, y in ((8, 150), (30, 150), (18, 134), (4, 132), (40, 136), (26, 118)):
        paket(d, x, y)
    for x, y in ((270, 150), (292, 150), (282, 134), (300, 132), (262, 136), (288, 116)):
        paket(d, x, y)
    r(d, 286, 120, 294, 126, WHITE); r(d, 30, 122, 38, 128, WHITE); r(d, 12, 154, 16, 158, BRICK)


def stand_bot(d):
    """Serverschränke mit grünen Lämpchen, an der Wand Monitore mit Kerzencharts."""
    for x in (88, 150, 212):
        r(d, x, 42, x + 40, 72, BLACK); r(d, x + 2, 44, x + 38, 70, NIGHT)
        h = 6
        for i in range(8):
            h = max(3, min(22, h + (5, -3, 6, -2, 4, -6, 7, 3)[(i + x) % 8]))
            r(d, x + 4 + i * 4, 68 - h, x + 6 + i * 4, 68, GREEN_L if (i + x) % 3 else BRICK)
    for x in (4, 288):
        r(d, x, 86, x + 28, 150, BLACK); r(d, x + 2, 88, x + 26, 148, (44, 48, 60, 255))
        for y in range(92, 146, 8):
            r(d, x + 4, y, x + 24, y + 4, (30, 34, 44, 255)); r(d, x + 6, y + 1, x + 7, y + 2, GREEN_L); r(d, x + 10, y + 1, x + 11, y + 2, GREEN_L if y % 16 else AMBER)
    d.line((32, 140, 70, 132), fill=BRICK, width=2); d.line((288, 140, 250, 132), fill=TEAL, width=2)   # Kabel


def stand_moshe(d):
    """Die Dubai-Villen-Kulisse: Türme, Palmen, Sonne. Hinter der Stütze links schaut die Lagerhalle hervor."""
    r(d, 96, 40, 223, 92, (255, 214, 150, 255)); r(d, 96, 76, 223, 92, (230, 190, 120, 255)); d.ellipse((186, 44, 206, 64), fill=GOLD)
    for x, top, w in ((104, 58, 10), (118, 46, 8), (130, 62, 12), (150, 42, 6), (160, 54, 12), (176, 66, 10)):
        r(d, x, top, x + w, 80, NIGHT_L); r(d, x + 2, top + 4, x + w - 2, top + 5, GOLD); r(d, x + 2, top + 10, x + w - 2, top + 11, GOLD)
    d.polygon([(150, 42), (153, 30), (156, 42)], fill=NIGHT_L)
    for x in (200, 214):
        r(d, x, 66, x + 1, 82, (124, 86, 46, 255))
        d.polygon([(x - 8, 66), (x + 1, 60), (x + 10, 66), (x + 1, 64)], fill=GREEN)
    r(d, 60, 96, 64, 124, CARD_D); r(d, 255, 96, 259, 124, CARD_D)                           # Stützen der Kulisse
    r(d, 2, 60, 26, 96, STEEL_D); r(d, 4, 64, 24, 96, (70, 74, 88, 255)); r(d, 8, 78, 20, 96, BLACK)   # Lagerhalle dahinter
    paket(d, 6, 150); paket(d, 292, 150)


def stand_rush(d):
    """Die große Bühne: vier Banner in den Farben der vier Gurus, Podest, Lautsprechertürme."""
    for i, c in enumerate((ORANGE, PURPLE, GREEN_L, NIGHT_L)):
        r(d, 70 + i * 46, 40, 70 + i * 46 + 38, 92, c); r(d, 70 + i * 46, 40, 70 + i * 46 + 38, 46, CREAM); d.rectangle((70 + i * 46, 40, 70 + i * 46 + 38, 92), outline=INK)
        d.ellipse((80 + i * 46, 54, 98 + i * 46, 72), fill=CREAM)
    r(d, 52, 112, 267, 122, (96, 60, 34, 255)); r(d, 52, 112, 267, 114, (150, 104, 62, 255)); d.rectangle((52, 112, 267, 122), outline=INK)   # Podest
    for x in (10, 296):                                                                     # Lautsprechertürme
        r(d, x, 120, x + 14, 152, BLACK); d.ellipse((x + 3, 124, x + 11, 132), fill=STEEL_D); d.ellipse((x + 2, 136, x + 12, 148), fill=STEEL_D)


# ---------- Variante „Coach“: Overlay über dem echten Gesicht ----------
def coach(d):
    """Headset (Bügel, zwei Muscheln, Mikrofon) und Messe-Namensschild. Die Mitte bleibt frei: dort ist das Gesicht."""
    r(d, 8, 2, 23, 3, BLACK); r(d, 5, 3, 8, 5, BLACK); r(d, 23, 3, 26, 5, BLACK); r(d, 3, 5, 5, 9, BLACK); r(d, 26, 5, 28, 9, BLACK)   # Bügel
    r(d, 10, 1, 21, 1, STEEL_D)
    r(d, 1, 9, 5, 17, BLACK); r(d, 2, 10, 4, 16, STEEL_D); r(d, 26, 9, 30, 17, BLACK); r(d, 27, 10, 29, 16, STEEL_D)                 # Muscheln
    r(d, 2, 17, 3, 22, BLACK); r(d, 3, 22, 5, 23, BLACK); r(d, 5, 23, 9, 24, BLACK); r(d, 9, 22, 12, 25, TEAL)                       # Mikrofon
    r(d, 21, 25, 30, 31, WHITE); r(d, 21, 25, 30, 26, GOLD); r(d, 23, 28, 28, 28, STEEL_D); r(d, 23, 30, 26, 30, STEEL_D)            # Namensschild
    r(d, 25, 22, 26, 25, BRICK)


# ---------- Icons 32x32 (x2) ----------
def i_webinar(d):   # Laptop mit Play-Knopf und rotem „Gratis“-Störer
    r(d, 5, 7, 26, 21, BLACK); r(d, 7, 9, 24, 19, NIGHT_L); d.polygon([(13, 11), (13, 17), (19, 14)], fill=WHITE)
    r(d, 2, 22, 29, 24, STEEL); r(d, 12, 22, 19, 22, STEEL_D)
    r(d, 19, 3, 30, 9, BRICK); r(d, 21, 5, 28, 5, WHITE); r(d, 21, 7, 26, 7, WHITE)


def i_premium(d):   # goldene Krone auf Samtkissen
    d.polygon([(6, 18), (6, 8), (11, 13), (16, 5), (21, 13), (26, 8), (26, 18)], fill=GOLD)
    r(d, 6, 18, 26, 21, GOLD_D); r(d, 15, 14, 17, 16, BRICK); r(d, 9, 15, 10, 16, TEAL); r(d, 22, 15, 23, 16, TEAL)
    r(d, 4, 22, 28, 27, BRICK); r(d, 4, 26, 28, 27, BRICK_D)


def i_mentoring(d):   # roter Hörer, die Schnur ist durch
    r(d, 5, 8, 26, 12, BRICK); r(d, 4, 10, 10, 18, BRICK); r(d, 21, 10, 27, 18, BRICK); r(d, 5, 16, 9, 18, BRICK_D); r(d, 22, 16, 26, 18, BRICK_D)
    for x, y in ((14, 14), (13, 17), (15, 19), (13, 21)):
        r(d, x, y, x + 1, y + 1, BLACK)
    r(d, 17, 25, 18, 26, BLACK); r(d, 19, 27, 20, 28, BLACK); r(d, 11, 24, 12, 24, GOLD); r(d, 21, 23, 22, 23, GOLD)


def i_kristall(d):   # Kristall mit Glitzer
    d.polygon([(16, 3), (23, 11), (20, 27), (12, 27), (9, 11)], fill=(150, 110, 220, 255))
    d.polygon([(16, 3), (9, 11), (16, 13)], fill=(200, 170, 250, 255)); d.polygon([(16, 13), (20, 27), (23, 11)], fill=PURPLE_D)
    r(d, 13, 14, 14, 20, WHITE)
    for x, y in ((5, 6), (26, 5), (27, 20), (4, 22)):
        r(d, x, y - 1, x, y + 1, GOLD); r(d, x - 1, y, x + 1, y, GOLD)


def i_ebook(d):   # Lesegerät mit Textzeilen, Preisschild „0“
    r(d, 7, 3, 24, 28, BLACK); r(d, 9, 5, 22, 24, CREAM); r(d, 14, 26, 17, 26, STEEL)
    for y in (8, 11, 14, 17, 20):
        r(d, 11, y, 20 - (y % 3), y, CREAM_D)
    r(d, 20, 16, 30, 23, GOLD); r(d, 24, 18, 26, 21, BLACK); r(d, 25, 19, 25, 20, GOLD)


def i_plakat(d):   # Seminar-Plakat: Kopf mit Hut vor Sonnenstrahlen, roter Störer, Schriftbalken
    r(d, 5, 2, 26, 29, CREAM); r(d, 5, 2, 26, 12, GOLD)
    r(d, 12, 6, 19, 7, BLACK); r(d, 10, 8, 21, 8, BLACK); r(d, 13, 9, 18, 13, (238, 200, 168, 255)); r(d, 13, 12, 18, 16, WHITE)
    r(d, 8, 18, 23, 19, BRICK); r(d, 8, 21, 20, 21, CREAM_D); r(d, 8, 23, 23, 23, CREAM_D); r(d, 8, 25, 17, 25, CREAM_D)
    r(d, 19, 13, 27, 18, BRICK); r(d, 21, 15, 25, 15, WHITE)


def i_koffer(d):   # brauner Koffer, oben schauen Scheine heraus
    r(d, 12, 6, 19, 8, BLACK); r(d, 12, 8, 13, 11, BLACK); r(d, 18, 8, 19, 11, BLACK)
    r(d, 7, 9, 13, 12, GREEN_L); r(d, 20, 8, 25, 12, GREEN_L); r(d, 9, 10, 10, 10, WHITE); r(d, 22, 9, 23, 9, WHITE)
    r(d, 3, 11, 28, 27, (150, 96, 54, 255)); r(d, 3, 11, 28, 13, (190, 136, 84, 255)); r(d, 3, 25, 28, 27, (110, 66, 34, 255))
    r(d, 8, 11, 9, 27, (110, 66, 34, 255)); r(d, 22, 11, 23, 27, (110, 66, 34, 255)); r(d, 14, 17, 17, 20, GOLD)


def fx_paket(d):   # Paket aus China: eingedrückte Ecke, Klebeband, Zerbrechlich-Streifen
    d.polygon([(6, 14), (40, 10), (44, 38), (10, 42)], fill=CARD)
    d.polygon([(6, 14), (40, 10), (40, 15), (7, 19)], fill=TAPE); d.polygon([(21, 12), (26, 11), (30, 40), (25, 41)], fill=TAPE)
    d.polygon([(9, 37), (43, 33), (44, 38), (10, 42)], fill=CARD_D); d.polygon([(34, 10), (40, 10), (41, 17)], fill=CARD_D)
    d.polygon([(11, 24), (19, 23), (20, 31), (12, 32)], fill=WHITE); r(d, 13, 25, 13, 30, BLACK); r(d, 15, 25, 15, 30, BLACK); r(d, 17, 25, 17, 29, BLACK)
    d.polygon([(32, 22), (40, 21), (41, 28), (33, 29)], fill=BRICK)


if __name__ == "__main__":
    for name, paint in (("boss-lambo", lambo), ("boss-dropshipping", dropshipping), ("boss-bot", bot)):
        sprite(name, 64, 4, paint)
    halle("bg-stand-lambo", ORANGE_D, (120, 52, 10, 255), stand_lambo)
    halle("bg-stand-dropshipping", PURPLE, PURPLE_D, stand_drop)
    halle("bg-stand-bot", (30, 84, 60, 255), (20, 56, 40, 255), stand_bot)
    halle("bg-stand-moshe", (24, 36, 86, 255), (14, 22, 56, 255), stand_moshe)
    halle("bg-rush", BRICK, BRICK_D, stand_rush)
    sprite("skin-coach", 32, 2, coach)
    for name, paint in (("icon-webinar", i_webinar), ("icon-premium", i_premium), ("icon-mentoring", i_mentoring), ("icon-kristall", i_kristall),
                        ("icon-ebook", i_ebook), ("deko-plakat", i_plakat), ("koffer", i_koffer)):
        sprite(name, 32, 2, paint)
    sprite("fx-paket", 48, 4, fx_paket)
