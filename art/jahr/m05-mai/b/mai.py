"""Mai 2027 (m05-mai), Agent B: alle Grafiken der Welt, von Hand als Pixelart mit Pillow, keine Fotos, kein Bildmodell.
Stil wie art/kraemer.py und art/rubberts.py: Kunst-Pixel, dunkelgrüne Kontur, keine Kantenglättung.
Aufruf im Projektordner: python -B art/jahr/m05-mai/b/mai.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
SKIN, SKIN_D, BLUSH = (242, 200, 160), (214, 160, 120), (236, 150, 130)
WHITE, CREAM, PAPER2 = (244, 240, 228), (244, 232, 200), (232, 215, 168)
TEAL, BRICK, GOLD, AMBER = (63, 193, 176), (176, 59, 43), (242, 201, 76), (224, 165, 43)
GREY, GREY_D, STEEL = (150, 156, 160), (104, 110, 116), (196, 202, 206)
WOOD, WOOD_D, STRAW, STRAW_D = (150, 100, 58), (110, 70, 40), (232, 200, 110), (196, 158, 74)
BLUE, BLUE_D, GREEN, GREEN_D = (70, 110, 170), (48, 78, 128), (72, 150, 90), (47, 107, 79)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def new(w=64, h=64):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def finish(im, name, scale=1, outline=True):
    if outline:  # 1 Kunst-Pixel dunkelgrüne Kontur um alles Gemalte
        a = im.split()[3].point(lambda v: 255 if v else 0)
        out = Image.new("RGBA", im.size, (0, 0, 0, 0))
        out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
        out.alpha_composite(im)
        im = out
    if scale != 1:
        im = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    im.save(OUT / f"{name}.png")
    print("ok", name, im.size)


# ---------- Boss: Die Sachbearbeiterin (Brustbild 64x64, x4), ausgedacht ----------
def sachbearbeiterin(name, wut=False):
    im, d = new()
    blouse, blouse_d, hair, hair_d = (126, 160, 190), (92, 124, 156), (176, 168, 156), (140, 132, 122)
    r(d, 8, 46, 55, 63, blouse); r(d, 12, 42, 51, 46, blouse); r(d, 8, 60, 55, 63, blouse_d)   # Schultern
    r(d, 26, 38, 37, 46, SKIN_D)                                                              # Hals
    r(d, 28, 44, 35, 50, WHITE); r(d, 30, 50, 33, 52, WHITE)                                   # Kragen
    r(d, 31, 46, 32, 58, BRICK)                                                               # Schlüsselband
    r(d, 27, 56, 36, 62, WHITE); r(d, 29, 58, 34, 58, GREY_D); r(d, 29, 60, 32, 60, GREY_D)     # Dienstausweis
    r(d, 18, 12, 45, 40, SKIN); r(d, 16, 16, 47, 34, SKIN); r(d, 22, 40, 41, 42, SKIN)           # Kopf
    r(d, 14, 22, 16, 28, SKIN_D); r(d, 47, 22, 49, 28, SKIN_D)                                  # Ohren
    r(d, 16, 8, 47, 16, hair); r(d, 14, 12, 18, 24, hair); r(d, 45, 12, 49, 24, hair)            # Helmfrisur
    r(d, 26, 2, 37, 8, hair); r(d, 28, 0, 35, 2, hair); r(d, 26, 6, 37, 7, hair_d)               # Dutt
    r(d, 20, 14, 43, 15, hair_d)
    r(d, 23, 23, 26, 26, WHITE); r(d, 37, 23, 40, 26, WHITE); r(d, 25, 24, 26, 26, INK); r(d, 37, 24, 38, 26, INK)  # Augen
    if wut:
        r(d, 21, 19, 23, 20, INK); r(d, 24, 20, 27, 21, INK); r(d, 40, 19, 42, 20, INK); r(d, 36, 20, 39, 21, INK)  # zornige Brauen
        r(d, 18, 28, 22, 31, BRICK); r(d, 41, 28, 45, 31, BRICK)
    else:
        r(d, 22, 20, 27, 20, INK); r(d, 36, 20, 41, 20, INK)
        r(d, 19, 29, 22, 31, BLUSH); r(d, 41, 29, 44, 31, BLUSH)
    # Brille mit Kette
    for x0 in (21, 35):
        r(d, x0, 21, x0 + 7, 21, BRICK); r(d, x0, 28, x0 + 7, 28, BRICK); r(d, x0, 21, x0, 28, BRICK); r(d, x0 + 7, 21, x0 + 7, 28, BRICK)
    r(d, 29, 23, 34, 23, BRICK)
    r(d, 17, 28, 18, 36, GOLD); r(d, 45, 28, 46, 36, GOLD)
    r(d, 30, 26, 33, 31, SKIN_D)                                                              # Nase
    if wut:
        r(d, 26, 35, 37, 37, INK); r(d, 28, 36, 35, 36, WHITE)                                 # Zähne zusammen
    else:
        r(d, 27, 36, 36, 36, BRICK); r(d, 26, 35, 27, 35, BRICK); r(d, 36, 37, 37, 37, BRICK)     # schmaler Mund
    if wut:   # Stempel in der Faust
        r(d, 44, 40, 55, 46, WOOD); r(d, 46, 36, 53, 40, WOOD_D); r(d, 42, 46, 57, 49, BRICK); r(d, 42, 50, 57, 50, (120, 30, 24))
        r(d, 46, 46, 53, 52, SKIN)
    else:     # Kaffeetasse
        r(d, 44, 44, 53, 54, WHITE); r(d, 54, 46, 56, 51, WHITE); r(d, 54, 48, 54, 49, blouse); r(d, 45, 45, 52, 46, (90, 56, 36))
        r(d, 46, 49, 51, 51, BRICK); r(d, 47, 40, 47, 42, STEEL); r(d, 50, 39, 50, 42, STEEL)
    finish(im, name, 4)


# ---------- Kulisse der Arena: Wartebereich im Jobcenter (320x180, x4) ----------
def bg_jobcenter():
    im, d = new(320, 180)
    wall, wall_d, floor, floor_d = (226, 222, 200), (202, 198, 176), (150, 160, 150), (128, 138, 130)
    r(d, 0, 0, 319, 119, wall); r(d, 0, 112, 319, 119, wall_d); r(d, 0, 120, 319, 179, floor)
    for x in range(0, 320, 40):   # Linoleum-Fugen
        r(d, x, 120, x, 179, floor_d)
    for y in (140, 160):
        r(d, 0, y, 319, y, floor_d)
    for x in range(20, 320, 80):  # Neonröhren
        r(d, x, 4, x + 44, 7, WHITE); r(d, x, 8, x + 44, 8, wall_d)
    # Nummernanzeige
    r(d, 126, 16, 194, 46, INK[:3]); r(d, 129, 19, 191, 43, (30, 30, 34))
    digits = {"8": ["111", "101", "111", "101", "111"], "4": ["101", "101", "111", "001", "001"], "7": ["111", "001", "001", "001", "001"]}
    for i, ch in enumerate("847"):
        for yy, row in enumerate(digits[ch]):
            for xx, bit in enumerate(row):
                if bit == "1":
                    r(d, 138 + i * 18 + xx * 4, 22 + yy * 4, 141 + i * 18 + xx * 4, 25 + yy * 4, BRICK)
    # Uhr: 8 Uhr
    r(d, 228, 14, 252, 38, WHITE); r(d, 228, 14, 252, 15, INK[:3]); r(d, 228, 37, 252, 38, INK[:3]); r(d, 228, 14, 229, 38, INK[:3]); r(d, 251, 14, 252, 38, INK[:3])
    r(d, 240, 18, 240, 26, INK[:3]); r(d, 238, 27, 239, 28, INK[:3]); r(d, 236, 29, 237, 30, INK[:3]); r(d, 234, 31, 235, 32, INK[:3])   # großer Zeiger auf 12, kleiner auf 8
    # Plakat „Ihr Termin: 8:00“ als Streifen ohne lesbare Schrift
    r(d, 22, 22, 78, 70, CREAM); r(d, 22, 22, 78, 30, TEAL); r(d, 28, 36, 72, 38, GREY_D); r(d, 28, 44, 64, 46, GREY_D); r(d, 28, 52, 70, 54, GREY_D); r(d, 28, 60, 50, 62, BRICK)
    # Schalter mit Glasscheibe
    r(d, 196, 60, 319, 130, (120, 140, 150)); r(d, 200, 64, 319, 104, (170, 206, 214)); r(d, 200, 64, 319, 66, WHITE); r(d, 196, 104, 319, 110, WOOD); r(d, 196, 110, 319, 130, WOOD_D)
    r(d, 250, 96, 278, 104, (60, 70, 76))   # Durchreiche
    r(d, 210, 84, 232, 104, PAPER2); r(d, 212, 80, 230, 84, CREAM)   # Aktenstapel
    r(d, 286, 86, 306, 104, PAPER2); r(d, 288, 78, 304, 86, CREAM); r(d, 290, 72, 302, 78, PAPER2)
    # Stuhlreihe
    for x in range(14, 170, 38):
        r(d, x, 92, x + 28, 112, BLUE); r(d, x, 112, x + 28, 118, BLUE_D); r(d, x + 2, 118, x + 4, 132, GREY_D); r(d, x + 24, 118, x + 26, 132, GREY_D)
    r(d, 10, 116, 172, 118, GREY_D)
    # Nummernspender
    r(d, 176, 96, 190, 132, BRICK); r(d, 178, 100, 188, 108, WHITE); r(d, 180, 110, 186, 118, CREAM); r(d, 172, 132, 194, 136, GREY_D)
    # Gummibaum
    r(d, 96, 124, 116, 142, (176, 96, 60)); r(d, 94, 122, 118, 126, (150, 80, 50)); r(d, 104, 92, 107, 124, WOOD_D)
    for x, y in ((92, 86), (108, 78), (100, 68), (112, 94), (88, 100)):
        r(d, x, y, x + 12, y + 10, GREEN); r(d, x + 2, y + 8, x + 10, y + 10, GREEN_D)
    # Kontur der großen Flächen
    r(d, 0, 119, 195, 120, INK[:3]); r(d, 195, 60, 196, 130, INK[:3]); r(d, 196, 130, 319, 131, INK[:3])
    finish(im, "bg-jobcenter", 4, outline=False)
    Image.open(OUT / "bg-jobcenter.png").convert("RGB").save(OUT / "bg-jobcenter.png")


# ---------- Attacken (48x48, x4) ----------
def fx(name, paint):
    im, d = new(48, 48)
    paint(d)
    finish(im, name, 4)


def fx_brief(d):       # Vermittlungsvorschlag: Brief mit Fenster
    r(d, 6, 14, 41, 35, CREAM); r(d, 6, 14, 41, 15, PAPER2); r(d, 6, 34, 41, 35, PAPER2)
    r(d, 10, 22, 26, 30, WHITE); r(d, 12, 24, 22, 24, GREY_D); r(d, 12, 27, 20, 27, GREY_D)
    r(d, 32, 17, 38, 23, BRICK); r(d, 34, 19, 36, 21, CREAM)


def fx_termin(d):      # Termin um 8 Uhr: Abreißkalender
    r(d, 8, 8, 39, 41, WHITE); r(d, 8, 8, 39, 15, BRICK); r(d, 14, 5, 16, 11, GREY_D); r(d, 31, 5, 33, 11, GREY_D)
    r(d, 19, 20, 28, 21, INK[:3]); r(d, 19, 27, 28, 28, INK[:3]); r(d, 19, 34, 28, 35, INK[:3]); r(d, 19, 20, 20, 35, INK[:3]); r(d, 27, 20, 28, 35, INK[:3])  # 8
    r(d, 33, 24, 34, 25, INK[:3]); r(d, 33, 31, 34, 32, INK[:3])


def fx_kuerzung(d):    # Leistungskürzung: Schere schneidet die Münze
    r(d, 20, 6, 39, 25, GOLD); r(d, 22, 4, 37, 27, GOLD); r(d, 24, 8, 35, 23, AMBER); r(d, 28, 10, 31, 21, GOLD)
    r(d, 4, 28, 30, 30, STEEL); r(d, 4, 22, 30, 24, STEEL); r(d, 28, 24, 31, 28, GREY_D)
    r(d, 30, 30, 38, 38, BRICK); r(d, 32, 32, 36, 36, (0, 0, 0, 0)); r(d, 34, 34, 42, 42, BRICK); r(d, 36, 36, 40, 40, (0, 0, 0, 0))


def fx_kaffee(d):      # Bitte ziehen Sie eine Nummer: sie trinkt Kaffee
    r(d, 10, 18, 31, 40, WHITE); r(d, 32, 22, 37, 34, WHITE); r(d, 32, 25, 34, 31, (0, 0, 0, 0)); r(d, 12, 20, 29, 22, (90, 56, 36))
    r(d, 14, 28, 27, 33, BRICK); r(d, 15, 8, 16, 14, STEEL); r(d, 21, 5, 22, 13, STEEL); r(d, 26, 8, 27, 14, STEEL)
    r(d, 34, 36, 43, 43, CREAM); r(d, 36, 38, 41, 38, BRICK); r(d, 36, 41, 40, 41, GREY_D)   # Wartemarke


def fx_mappe(d):       # Maßnahme: Bewerbungsmappe
    r(d, 8, 6, 39, 41, BLUE); r(d, 8, 6, 12, 41, BLUE_D); r(d, 16, 10, 35, 26, WHITE); r(d, 22, 12, 29, 19, SKIN); r(d, 21, 20, 30, 24, GREY_D)
    r(d, 16, 30, 35, 31, CREAM); r(d, 16, 34, 30, 35, CREAM); r(d, 34, 4, 37, 12, STEEL)


def fx_stempel(d):     # Sanktion: Stempel
    r(d, 18, 4, 29, 16, WOOD_D); r(d, 14, 16, 33, 24, WOOD); r(d, 8, 24, 39, 31, BRICK); r(d, 8, 32, 39, 33, (120, 30, 24))
    r(d, 6, 38, 41, 43, (214, 96, 80)); r(d, 10, 40, 37, 41, BRICK)


# ---------- Variante „Vatertag“: Strohhut oben, Bauchladen unten, das Gesicht bleibt frei (64x64) ----------
def skin_vatertag():
    im, d = new()
    r(d, 18, 2, 45, 12, STRAW); r(d, 22, 0, 41, 2, STRAW); r(d, 6, 12, 57, 16, STRAW); r(d, 10, 16, 53, 17, STRAW_D)   # Strohhut
    r(d, 18, 9, 45, 11, BRICK)
    for x in range(20, 44, 4):
        r(d, x, 3, x, 7, STRAW_D)
    for x in range(8, 56, 6):
        r(d, x, 13, x + 1, 14, STRAW_D)
    r(d, 3, 30, 5, 50, WOOD_D); r(d, 58, 30, 60, 50, WOOD_D)                 # Tragegurte
    r(d, 2, 50, 61, 61, WOOD); r(d, 2, 58, 61, 61, WOOD_D); r(d, 4, 52, 59, 56, CREAM)   # Bauchladen
    for i, x in enumerate(range(7, 55, 8)):   # Dosen und Fläschchen im Bauchladen
        c = (GOLD, BRICK, TEAL)[i % 3]
        r(d, x, 46, x + 4, 55, c); r(d, x, 46, x + 4, 47, STEEL); r(d, x + 1, 50, x + 3, 51, WHITE)
    finish(im, "skin-vatertag")


# ---------- Deko und Stops (64x64) ----------
def icon_bierzelt():
    im, d = new()
    for i in range(0, 13):   # Zeltdach, rot-weiß gestreift
        r(d, 31 - i * 2, 8 + i, 32 + i * 2, 8 + i, BRICK if (i // 2) % 2 == 0 else WHITE)
    r(d, 6, 21, 57, 26, BRICK)
    for x in range(6, 58, 8):
        r(d, x, 26, x + 3, 28, WHITE); r(d, x + 4, 26, x + 7, 28, BRICK)
    for i, x in enumerate(range(8, 56, 8)):
        r(d, x, 29, x + 7, 54, WHITE if i % 2 else CREAM)
    r(d, 24, 34, 39, 54, WOOD_D)                                            # Eingang
    r(d, 30, 2, 33, 8, WOOD_D); r(d, 34, 2, 40, 5, GOLD)                     # Wimpel
    r(d, 42, 38, 53, 54, GOLD); r(d, 42, 34, 53, 38, WHITE); r(d, 54, 41, 57, 50, STEEL); r(d, 54, 44, 55, 47, (0, 0, 0, 0))   # Maßkrug
    r(d, 6, 55, 57, 57, GREEN_D)
    finish(im, "icon-bierzelt")


def deko_maibaum():
    im, d = new()
    r(d, 30, 14, 33, 61, WHITE)                                             # Stamm, weiß-blau wäre Bayern: hier Birke
    for y in range(18, 60, 7):
        r(d, 30, y, 31, y + 1, GREY_D); r(d, 33, y + 3, 33, y + 4, GREY_D)
    r(d, 24, 2, 39, 13, GREEN); r(d, 20, 6, 43, 11, GREEN); r(d, 28, 0, 35, 2, GREEN); r(d, 24, 10, 39, 13, GREEN_D)   # Birkengrün
    r(d, 18, 20, 45, 22, GREEN_D); r(d, 18, 20, 19, 26, GREEN_D); r(d, 44, 20, 45, 26, GREEN_D)                       # Kranz
    for i, (x, c) in enumerate(((20, BRICK), (25, GOLD), (36, TEAL), (41, BRICK))):                                   # Bänder
        r(d, x, 23, x + 1, 36 + (i % 2) * 5, c)
    r(d, 22, 4, 23, 16, BRICK); r(d, 40, 4, 41, 18, GOLD); r(d, 26, 12, 27, 20, WHITE)
    r(d, 24, 60, 39, 62, GREEN_D)
    finish(im, "deko-maibaum")


def deko_bollerwagen():   # leer gemalt: Christian und Micha setzt die Oberfläche mit ihren echten Gesichtern hinein
    im, d = new()
    r(d, 8, 30, 51, 46, WOOD); r(d, 8, 30, 51, 32, WOOD_D); r(d, 8, 44, 51, 46, WOOD_D)
    for x in range(14, 50, 8):
        r(d, x, 32, x, 44, WOOD_D)
    r(d, 12, 46, 47, 48, GREY_D)
    for x in (10, 38):       # Räder
        r(d, x + 2, 46, x + 9, 57, GREY_D); r(d, x, 48, x + 11, 55, GREY_D); r(d, x + 3, 49, x + 8, 54, STEEL); r(d, x + 5, 51, x + 6, 52, INK[:3])
    r(d, 51, 36, 58, 37, GREY_D); r(d, 57, 24, 58, 37, GREY_D); r(d, 54, 22, 61, 24, BRICK)   # Deichsel mit Griff
    finish(im, "deko-bollerwagen")


def dose():   # eine Dose für die Ladefläche im Tour-Screen (16x16, x2)
    im, d = new(16, 16)
    r(d, 4, 2, 11, 13, GOLD); r(d, 4, 2, 11, 3, STEEL); r(d, 4, 12, 11, 13, STEEL); r(d, 5, 6, 10, 8, BRICK); r(d, 7, 1, 8, 1, GREY_D)
    finish(im, "icon-dose", 2)


if __name__ == "__main__":
    sachbearbeiterin("boss-sachbearbeiterin")
    sachbearbeiterin("boss-sachbearbeiterin-wut", wut=True)
    bg_jobcenter()
    for n, p in (("fx-brief", fx_brief), ("fx-termin", fx_termin), ("fx-kuerzung", fx_kuerzung), ("fx-kaffee", fx_kaffee), ("fx-mappe", fx_mappe), ("fx-stempel", fx_stempel)):
        fx(n, p)
    skin_vatertag()
    icon_bierzelt()
    deko_maibaum()
    deko_bollerwagen()
    dose()
