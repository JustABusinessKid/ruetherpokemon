"""Sommerfest auf der Schanze, Agent A: Gegenstände, die Mücke, das Fähigkeits-Icon und die drei Kulissen der Juni-Missionen.
Von Hand als Pillow-Pixelart im Stil der q-*.png (art/kraemer.py): 32er-Raster, dunkelgrüne Kontur, x2 = 64x64.
Kulissen 320x180, x4 = 1280x720. Aufruf im Projektordner: python art/jahr/m06-sommerfest/a/zeichnen.py
Keine Fotos, kein Text, keine Marken.
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
PAPER, GOLD, AMBER, RED, TEAL = (244, 232, 200), (242, 201, 76), (224, 165, 43), (176, 59, 43), (63, 193, 176)
WOOD, WOOD_D, GREY, GREY_D, BLACK, WHITE = (176, 130, 80), (125, 85, 48), (154, 163, 171), (95, 103, 111), (34, 38, 43), (247, 245, 239)
BLUE, BLUE_D, GREEN, GREEN_D, BROWN = (63, 142, 245), (40, 90, 170), (91, 181, 90), (47, 107, 79), (107, 68, 35)


def new():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def finish(im, name):
    """Kontur um alles Deckende, dann x2."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    edge = a.filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), edge)
    out.alpha_composite(im)
    out.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def e(d, x0, y0, x1, y1, c):
    d.ellipse((x0, y0, x1, y1), fill=c)


def flame(d, x, y):  # kleine Flamme, Fuß bei (x, y)
    r(d, x - 1, y - 3, x + 1, y, AMBER); r(d, x, y - 5, x, y - 3, AMBER); r(d, x, y - 2, x, y, GOLD)


def grill():  # Kugelgrill: schwarzer Kessel auf drei Beinen, Deckelgriff, Rost mit Würstchen
    im, d = new()
    r(d, 9, 20, 10, 28, GREY_D); r(d, 21, 20, 22, 28, GREY_D); r(d, 15, 21, 16, 27, GREY_D)
    r(d, 7, 28, 11, 29, BLACK); r(d, 20, 28, 24, 29, BLACK)
    e(d, 5, 9, 26, 23, BLACK); r(d, 5, 14, 26, 15, GREY)
    e(d, 8, 6, 23, 15, (52, 58, 64)); r(d, 14, 3, 17, 5, RED); r(d, 15, 5, 16, 6, GREY_D)
    r(d, 9, 9, 12, 9, GREY); r(d, 7, 17, 10, 17, (70, 76, 82))
    finish(im, "q-grill")


def kohle():  # Sack Grillkohle: brauner Papiersack, oben umgeschlagen, schwarze Brocken schauen heraus
    im, d = new()
    r(d, 8, 9, 23, 28, WOOD); r(d, 8, 9, 10, 28, WOOD_D); r(d, 9, 26, 23, 28, WOOD_D)
    r(d, 9, 6, 22, 9, PAPER); r(d, 11, 4, 14, 7, BLACK); r(d, 15, 3, 18, 7, (52, 58, 64)); r(d, 18, 5, 21, 7, BLACK)
    r(d, 12, 14, 19, 21, BLACK); flame(d, 15, 20)
    finish(im, "q-kohle")


def ventil():  # Luftkammer: blauer Wulst vom Beckenrand mit weißem Ventilstöpsel
    im, d = new()
    e(d, 3, 10, 28, 26, BLUE); e(d, 6, 12, 25, 21, (120, 180, 250)); r(d, 3, 19, 28, 22, BLUE_D)
    r(d, 13, 6, 18, 12, WHITE); r(d, 14, 4, 17, 6, GREY); r(d, 13, 11, 18, 12, GREY)
    r(d, 7, 14, 10, 15, WHITE)
    finish(im, "q-ventil")


def luefter():  # PS3-Lüfter: runder grauer Rahmen, schwarze Schaufeln, Kabel mit Stecker
    im, d = new()
    e(d, 4, 4, 25, 25, GREY); e(d, 6, 6, 23, 23, BLACK)
    for k in range(6):
        a = k * math.pi / 3
        x, y = 14.5 + math.cos(a) * 5, 14.5 + math.sin(a) * 5
        r(d, int(x) - 1, int(y) - 1, int(x) + 1, int(y) + 1, GREY_D)
    e(d, 12, 12, 17, 17, GREY); r(d, 14, 14, 15, 15, RED)
    r(d, 22, 22, 27, 23, BLACK); r(d, 26, 23, 27, 28, BLACK); r(d, 24, 27, 29, 29, PAPER)
    finish(im, "q-luefter")


def glocke():  # Essensglocke: Messingglocke an einem Holzgalgen
    im, d = new()
    r(d, 7, 4, 9, 28, WOOD_D); r(d, 7, 4, 22, 6, WOOD); r(d, 5, 27, 12, 29, WOOD_D)
    r(d, 18, 6, 19, 9, GREY_D)
    r(d, 15, 9, 22, 11, GOLD); r(d, 14, 11, 23, 17, GOLD); r(d, 13, 17, 24, 19, AMBER); r(d, 15, 10, 16, 16, PAPER)
    r(d, 18, 19, 19, 22, GREY_D); r(d, 17, 22, 20, 23, GREY)
    finish(im, "q-glocke")


def muecke():  # Mücke von oben: dunkler Leib, lange Beine, helle Flügel, Stechrüssel, rote Augen
    im, d = new()
    r(d, 6, 6, 12, 12, (210, 230, 240)); r(d, 19, 6, 25, 12, (210, 230, 240)); r(d, 7, 7, 10, 9, WHITE); r(d, 21, 7, 24, 9, WHITE)
    r(d, 14, 8, 17, 20, (70, 56, 48)); r(d, 14, 12, 17, 13, AMBER); r(d, 14, 16, 17, 17, AMBER)
    r(d, 13, 4, 18, 8, (52, 42, 36)); r(d, 13, 5, 14, 6, RED); r(d, 17, 5, 18, 6, RED)
    r(d, 15, 1, 16, 4, (52, 42, 36))
    for y, dx in ((11, 6), (15, 7), (19, 6)):
        r(d, 14 - dx, y, 13, y, (52, 42, 36)); r(d, 18, y, 17 + dx, y, (52, 42, 36))
        r(d, 14 - dx, y, 14 - dx, y + 3, (52, 42, 36)); r(d, 17 + dx, y, 17 + dx, y + 3, (52, 42, 36))
    finish(im, "q-muecke")


def fisch_form(d, x, y, c, c2):  # liegender Fisch, Kopf links, 12 breit
    r(d, x + 2, y, x + 8, y + 3, c); r(d, x, y + 1, x + 2, y + 2, c); r(d, x + 9, y + 1, x + 9, y + 2, c)
    r(d, x + 10, y - 1, x + 11, y + 4, c2); r(d, x + 1, y + 1, x + 1, y + 1, BLACK); r(d, x + 4, y + 3, x + 7, y + 3, c2)


def fischplatte():  # große ovale Platte mit drei Fischen, Zitrone und Petersilie
    im, d = new()
    e(d, 2, 8, 29, 26, GREY); e(d, 3, 8, 28, 24, WHITE)
    fisch_form(d, 7, 11, (150, 170, 190), (95, 115, 140)); fisch_form(d, 12, 16, (230, 170, 110), (190, 120, 70)); fisch_form(d, 6, 19, (150, 170, 190), (95, 115, 140))
    r(d, 21, 11, 24, 13, GOLD); r(d, 22, 12, 23, 12, PAPER); r(d, 23, 19, 25, 21, GREEN); r(d, 5, 15, 6, 16, GREEN)
    finish(im, "q-fischplatte")


def fisch():  # eine Portion: Fisch auf einem Pappteller
    im, d = new()
    e(d, 5, 11, 26, 25, PAPER); e(d, 7, 12, 24, 23, WHITE)
    fisch_form(d, 10, 16, (150, 170, 190), (95, 115, 140)); r(d, 20, 14, 22, 15, GOLD)
    finish(im, "q-fisch")


def katze():  # Nachbars Katze: sitzt, orange getigert, leckt sich das Maul
    im, d = new()
    c, cd = (230, 150, 70), (190, 110, 50)
    r(d, 10, 14, 21, 27, c); r(d, 8, 26, 23, 28, c); r(d, 22, 20, 25, 22, c); r(d, 24, 16, 26, 21, c); r(d, 24, 16, 26, 17, cd)
    r(d, 9, 6, 20, 15, c); r(d, 9, 3, 11, 6, c); r(d, 18, 3, 20, 6, c); r(d, 10, 4, 10, 5, (240, 190, 190)); r(d, 19, 4, 19, 5, (240, 190, 190))
    r(d, 11, 9, 12, 10, GREEN_D); r(d, 17, 9, 18, 10, GREEN_D); r(d, 14, 11, 15, 12, (240, 150, 150)); r(d, 13, 13, 16, 13, RED)
    r(d, 13, 6, 13, 7, cd); r(d, 16, 6, 16, 7, cd); r(d, 12, 18, 13, 18, cd); r(d, 17, 20, 19, 20, cd); r(d, 12, 22, 14, 22, cd)
    r(d, 13, 15, 18, 22, PAPER)
    finish(im, "q-katze")


def kompost():  # Komposthaufen: Lattenkiste mit braunem Haufen, Apfelrest und Grünzeug
    im, d = new()
    e(d, 6, 6, 25, 20, BROWN); r(d, 10, 8, 13, 10, GREEN); r(d, 17, 9, 19, 11, RED); r(d, 15, 6, 17, 7, GREEN_D); r(d, 20, 12, 22, 13, GOLD)
    for y in (16, 20, 24):
        r(d, 4, y, 27, y + 2, WOOD); r(d, 4, y + 2, 27, y + 2, WOOD_D)
    r(d, 4, 14, 6, 28, WOOD_D); r(d, 25, 14, 27, 28, WOOD_D)
    finish(im, "q-kompost")


def tonne():  # Biotonne: braun mit Deckel und Rädern
    im, d = new()
    c, cd = (120, 84, 50), (86, 58, 32)
    r(d, 9, 9, 22, 26, c); r(d, 9, 9, 11, 26, cd); r(d, 7, 6, 24, 9, cd); r(d, 13, 4, 18, 6, cd)
    r(d, 8, 26, 12, 29, BLACK); r(d, 19, 26, 23, 29, BLACK); r(d, 13, 14, 19, 19, GREEN); r(d, 15, 15, 17, 18, PAPER)
    finish(im, "q-tonne")


def truhe():  # Kühltruhe: weiß, Deckel einen Spalt offen, Eis und kalter Dunst
    im, d = new()
    r(d, 4, 13, 27, 27, WHITE); r(d, 4, 24, 27, 27, GREY); r(d, 4, 13, 6, 27, (220, 222, 224))
    r(d, 4, 8, 27, 11, WHITE); r(d, 4, 11, 27, 12, BLACK); r(d, 12, 9, 19, 10, GREY)
    r(d, 22, 17, 24, 18, TEAL); r(d, 8, 4, 9, 6, (190, 225, 245)); r(d, 14, 3, 15, 6, (190, 225, 245)); r(d, 21, 4, 22, 6, (190, 225, 245))
    finish(im, "q-truhe")


def kuehlbox():  # Kühlbox der Rubberts: blau mit weißem Deckel und Tragegriff
    im, d = new()
    r(d, 6, 13, 25, 26, BLUE); r(d, 6, 23, 25, 26, BLUE_D); r(d, 5, 9, 26, 13, WHITE); r(d, 5, 12, 26, 13, GREY)
    r(d, 10, 5, 21, 6, GREY_D); r(d, 10, 6, 11, 9, GREY_D); r(d, 20, 6, 21, 9, GREY_D); r(d, 13, 17, 18, 20, WHITE)
    finish(im, "q-kuehlbox")


def fackel(name, lit):  # Gartenfackel aus Bambus; brennend (in der Hand, im Ziel) oder noch aus (Halter)
    im, d = new()
    r(d, 15, 15, 16, 30, WOOD); r(d, 15, 19, 16, 19, WOOD_D); r(d, 15, 25, 16, 25, WOOD_D)
    r(d, 12, 11, 19, 16, (200, 180, 90)); r(d, 12, 15, 19, 16, WOOD_D); r(d, 14, 9, 17, 11, BLACK)
    if lit:
        r(d, 13, 4, 18, 10, AMBER); r(d, 14, 2, 17, 5, AMBER); r(d, 15, 6, 16, 10, GOLD); r(d, 12, 7, 12, 9, RED); r(d, 19, 6, 19, 8, RED)
    else:
        r(d, 11, 28, 20, 30, GREEN_D)
    finish(im, name)


def bein():  # Pavillon-Bein: weißes Gestänge mit Dachecke, Abspannseil und Hering
    im, d = new()
    r(d, 13, 6, 15, 28, WHITE); r(d, 13, 6, 13, 28, GREY); r(d, 5, 3, 24, 7, PAPER); r(d, 5, 6, 24, 7, RED); r(d, 5, 3, 24, 3, WHITE)
    for k in range(9):
        r(d, 16 + k, 10 + k * 2, 16 + k, 11 + k * 2, GOLD)
    r(d, 24, 26, 26, 29, GREY_D); r(d, 23, 26, 27, 26, GREY_D); r(d, 11, 28, 17, 29, GREY_D)
    finish(im, "q-bein")


def kette():  # Lichterkette: Kabel in zwei Bögen mit bunten Birnen
    im, d = new()
    for x in range(3, 29):
        y = 8 + abs((x % 13) - 6) // 2
        r(d, x, y, x, y, BLACK)
        y2 = 19 + abs(((x + 5) % 13) - 6) // 2
        r(d, x, y2, x, y2, BLACK)
    cols = [GOLD, RED, TEAL, BLUE, GREEN]
    for k, x in enumerate(range(4, 28, 5)):
        r(d, x, 11, x + 2, 15, cols[k % 5]); r(d, x, 11, x, 12, WHITE)
        r(d, x + 1, 22, x + 3, 26, cols[(k + 2) % 5]); r(d, x + 1, 22, x + 1, 23, WHITE)
    finish(im, "q-kette")


def mms():  # Schüssel M&Ms: weiße Schale, bunte Linsen bis über den Rand
    im, d = new()
    e(d, 4, 12, 27, 28, WHITE); r(d, 4, 12, 27, 18, (0, 0, 0, 0)); r(d, 4, 18, 27, 19, GREY); r(d, 8, 26, 23, 28, GREY)
    cols = [RED, GOLD, GREEN, BLUE, AMBER, BROWN]
    pts = [(6, 15), (10, 13), (14, 12), (18, 13), (22, 15), (8, 16), (12, 15), (16, 15), (20, 16), (11, 11), (17, 10), (24, 16), (14, 9)]
    for k, (x, y) in enumerate(pts):
        r(d, x, y, x + 2, y + 2, cols[k % 6])
    finish(im, "q-mms")


def boee():  # Windböe: zwei Wirbellinien mit fliegenden Blättern
    im, d = new()
    c = (200, 220, 232)
    r(d, 3, 9, 20, 10, c); r(d, 20, 6, 23, 9, c); r(d, 17, 5, 20, 6, c)
    r(d, 8, 16, 26, 17, c); r(d, 26, 13, 28, 16, c); r(d, 23, 12, 26, 13, c)
    r(d, 4, 23, 16, 24, c); r(d, 16, 21, 18, 23, c)
    r(d, 24, 21, 26, 23, GREEN); r(d, 6, 4, 8, 5, AMBER); r(d, 11, 27, 13, 28, GREEN_D)
    finish(im, "q-boee")


def sprenger():  # Rasensprenger: gelber Schlitten mit Düsenrohr, Schlauchanschluss, Wasserbögen nach beiden Seiten
    im, d = new()
    c = (120, 190, 240)
    r(d, 8, 22, 23, 25, GOLD); r(d, 8, 25, 23, 26, AMBER); r(d, 6, 24, 9, 27, GOLD); r(d, 22, 24, 25, 27, GOLD)
    r(d, 14, 16, 17, 22, GREY); r(d, 13, 14, 18, 16, GREY_D); r(d, 24, 25, 29, 26, GREEN_D)
    for k in range(6):
        r(d, 12 - k * 2, 12 - k + (k * k) // 3, 13 - k * 2, 13 - k + (k * k) // 3, c)
        r(d, 18 + k * 2, 12 - k + (k * k) // 3, 19 + k * 2, 13 - k + (k * k) // 3, c)
    r(d, 15, 9, 16, 12, c); r(d, 4, 15, 4, 16, WHITE); r(d, 27, 15, 27, 16, WHITE); r(d, 15, 6, 16, 7, WHITE)
    finish(im, "q-sprenger")


def bierwagen():  # Bierwagen: Theke mit gestreifter Markise, Zapfsäule, zwei Krüge
    im, d = new()
    for k in range(6):
        r(d, 2 + k * 5, 3, 6 + k * 5, 8, RED if k % 2 == 0 else PAPER)
    r(d, 2, 8, 29, 9, WOOD_D); r(d, 3, 9, 4, 17, GREY_D); r(d, 27, 9, 28, 17, GREY_D)
    r(d, 2, 17, 29, 27, WOOD); r(d, 2, 17, 29, 18, PAPER); r(d, 2, 25, 29, 27, WOOD_D)
    r(d, 14, 10, 17, 17, GREY); r(d, 13, 12, 13, 13, BLACK); r(d, 18, 12, 18, 13, BLACK); r(d, 15, 9, 16, 10, GOLD)
    r(d, 7, 12, 10, 17, GOLD); r(d, 7, 11, 10, 12, WHITE); r(d, 21, 12, 24, 17, GOLD); r(d, 21, 11, 24, 12, WHITE)
    r(d, 5, 28, 8, 30, BLACK); r(d, 23, 28, 26, 30, BLACK)
    finish(im, "q-bierwagen")


def fass():  # Bierfass: Holzfass liegend mit Eisenreifen und Zapfloch
    im, d = new()
    e(d, 4, 7, 27, 26, WOOD); r(d, 8, 8, 9, 25, GREY_D); r(d, 22, 8, 23, 25, GREY_D); r(d, 4, 22, 27, 24, WOOD_D)
    r(d, 13, 9, 13, 24, WOOD_D); r(d, 18, 9, 18, 24, WOOD_D); e(d, 13, 14, 18, 19, WOOD_D); r(d, 15, 16, 16, 17, BLACK)
    finish(im, "q-fass")


def djpult():  # DJ-Pult: Tisch, darauf die schwarze PS3 als Plattenspieler mit Scheibe, daneben Box mit Schallwellen
    im, d = new()
    r(d, 2, 17, 29, 20, WOOD); r(d, 4, 20, 6, 28, WOOD_D); r(d, 25, 20, 27, 28, WOOD_D)
    r(d, 4, 10, 19, 17, BLACK); r(d, 4, 15, 19, 17, (52, 58, 64)); e(d, 6, 5, 17, 14, (52, 58, 64)); e(d, 9, 8, 14, 11, GOLD); r(d, 11, 9, 12, 10, BLACK)
    r(d, 16, 6, 18, 7, GREY); r(d, 22, 7, 28, 17, BLACK); e(d, 23, 9, 27, 13, GREY); r(d, 24, 14, 26, 16, GREY_D)
    r(d, 20, 3, 21, 4, TEAL); r(d, 24, 2, 25, 3, GOLD); r(d, 28, 4, 29, 5, TEAL)
    finish(im, "q-djpult")


def pool():  # Planschbecken von schräg oben: drei blaue Ringe, Wasser, gelbe Ente
    im, d = new()
    e(d, 1, 6, 30, 28, BLUE_D); e(d, 2, 5, 29, 25, BLUE); e(d, 5, 8, 26, 21, (120, 200, 240)); e(d, 7, 10, 24, 19, (160, 220, 250))
    r(d, 4, 14, 27, 14, BLUE_D)
    r(d, 13, 12, 17, 15, GOLD); r(d, 16, 10, 18, 12, GOLD); r(d, 19, 11, 19, 11, AMBER); r(d, 17, 11, 17, 11, BLACK)
    finish(im, "q-pool")


def pad():  # Abschussplatz: Holzkiste mit fünf Raketen vom letzten Silvester, Lunte hängt heraus
    im, d = new()
    r(d, 3, 18, 28, 29, WOOD); r(d, 3, 18, 28, 19, PAPER); r(d, 3, 27, 28, 29, WOOD_D); r(d, 9, 19, 9, 29, WOOD_D); r(d, 16, 19, 16, 29, WOOD_D); r(d, 22, 19, 22, 29, WOOD_D)
    cols = [RED, GOLD, TEAL, BLUE, RED]
    for k, x in enumerate((4, 9, 14, 19, 24)):
        h = (5, 2, 4, 1, 6)[k]
        r(d, x, 6 + h, x + 3, 18, cols[k]); r(d, x, 9 + h, x + 3, 10 + h, PAPER); r(d, x + 1, 3 + h, x + 2, 5 + h, cols[(k + 1) % 5]); r(d, x + 1, 2 + h, x + 2, 2 + h, BLACK)
    r(d, 28, 22, 30, 22, BLACK); r(d, 30, 20, 30, 22, BLACK); r(d, 29, 18, 31, 19, AMBER)
    finish(im, "pad-feuerwerk")


def dunst():  # Fähigkeits-Icon „Dunstglocke“: grüne Wolke als Kuppel, darunter drei kleine Köpfe, eine Mücke dreht ab
    im, d = new()
    c, cl, cd = (155, 227, 107), (200, 240, 160), (91, 160, 70)
    e(d, 3, 6, 28, 30, c); r(d, 3, 22, 28, 30, (0, 0, 0, 0)); e(d, 2, 10, 12, 20, c); e(d, 19, 9, 29, 20, c); e(d, 9, 3, 22, 14, c)
    e(d, 8, 7, 14, 12, cl); r(d, 20, 12, 23, 13, cl); r(d, 5, 20, 26, 21, cd)
    for x in (8, 14, 20):
        r(d, x, 23, x + 3, 27, (242, 200, 160)); r(d, x, 22, x + 3, 23, BROWN)
    r(d, 27, 2, 29, 3, (52, 42, 36)); r(d, 26, 1, 27, 1, WHITE); r(d, 29, 1, 30, 1, WHITE); r(d, 24, 5, 25, 5, GREY); r(d, 22, 7, 23, 7, GREY)
    finish(im, "ab-dunst")


# ---------- Kulissen (320x180, x4) ----------
def kulisse(name, sky, sky2, grass, grass_d, wall, roof, dark, lights=False, rain=False, sun=True):
    im = Image.new("RGB", (320, 180), sky)
    d = ImageDraw.Draw(im)
    r(d, 0, 60, 319, 100, sky2)
    if sun:
        e(d, 250, 18, 282, 50, GOLD if not lights else (240, 150, 90))
    else:
        for x0, y0, w in ((20, 10, 90), (120, 4, 110), (230, 14, 80), (70, 30, 120), (200, 36, 100)):
            e(d, x0, y0, x0 + w, y0 + 26, dark)
        d.polygon([(168, 30), (158, 62), (166, 62), (156, 92), (176, 56), (167, 56), (176, 30)], fill=GOLD)  # Blitz
    # Hecke hinten, Haus (die Schanze) links, Schuppen rechts
    r(d, 0, 92, 319, 112, grass_d)
    for x in range(0, 320, 9):
        e(d, x - 4, 84, x + 10, 100, grass_d)
    r(d, 18, 52, 138, 112, wall); d.polygon([(10, 54), (78, 22), (146, 54)], fill=roof); r(d, 96, 28, 106, 44, roof)
    for x in (30, 62, 110):
        r(d, x, 66, x + 18, 86, (60, 80, 100) if not lights else GOLD); r(d, x + 8, 66, x + 9, 86, wall); r(d, x, 75, x + 18, 76, wall)
    r(d, 86, 78, 102, 112, dark)
    r(d, 250, 70, 310, 112, (150, 110, 70)); d.polygon([(244, 72), (280, 54), (316, 72)], fill=dark); r(d, 272, 86, 288, 112, dark)
    # Wiese mit Terrasse
    r(d, 0, 112, 319, 179, grass)
    for k in range(60):
        x, y = (k * 53) % 320, 116 + (k * 37) % 62
        r(d, x, y, x + 3, y, grass_d)
    r(d, 10, 112, 150, 122, (150, 110, 70))
    for x in range(10, 150, 12):
        r(d, x, 112, x, 122, (110, 78, 46))
    # Pavillon in der Mitte
    d.polygon([(150, 96), (190, 74), (230, 96)], fill=PAPER); r(d, 150, 96, 230, 100, RED)
    for x in (152, 227):
        r(d, x, 100, x + 1, 140, WHITE)
    r(d, 164, 126, 216, 130, (176, 130, 80)); r(d, 168, 130, 170, 142, (125, 85, 48)); r(d, 210, 130, 212, 142, (125, 85, 48))
    r(d, 160, 136, 220, 138, (125, 85, 48))
    # Grill links vorn, Planschbecken rechts vorn
    e(d, 54, 132, 84, 150, BLACK); r(d, 58, 150, 60, 166, (95, 103, 111)); r(d, 78, 150, 80, 166, (95, 103, 111)); r(d, 66, 126, 72, 130, RED)
    e(d, 232, 142, 304, 172, BLUE_D); e(d, 236, 142, 300, 166, BLUE); e(d, 244, 146, 292, 160, (150, 215, 245))
    # Lichterkette vom Haus zum Pavillon zum Schuppen
    cols = [GOLD, RED, TEAL, BLUE, GREEN]
    pts = [(138, 58), (164, 72), (190, 74), (220, 78), (250, 72)]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for k in range(0, 11):
            x, y = x0 + (x1 - x0) * k // 10, y0 + (y1 - y0) * k // 10 + (5 - abs(k - 5))
            r(d, x, y, x, y, BLACK)
            if k % 2 == 1:
                c = cols[(x // 7) % 5] if lights else (120, 120, 110)
                r(d, x - 1, y + 1, x + 1, y + 3, c)
    if rain:
        for k in range(150):
            x, y = (k * 71) % 320, (k * 43) % 180
            r(d, x, y, x, y + 4, (170, 195, 215))
    im.resize((1280, 720), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


if __name__ == "__main__":
    grill(); kohle(); ventil(); luefter(); glocke(); muecke(); fischplatte(); fisch(); katze(); kompost(); tonne(); truhe(); kuehlbox()
    fackel("q-fackel", True); fackel("q-halter", False); sprenger(); bein(); kette(); mms(); boee(); bierwagen(); fass(); djpult(); pool(); pad(); dunst()
    kulisse("bg-schanze", (150, 205, 240), (190, 225, 245), (134, 181, 82), (63, 122, 52), (184, 87, 61), (126, 52, 38), (70, 50, 36))
    kulisse("bg-abend", (40, 44, 86), (200, 110, 90), (79, 122, 74), (36, 73, 44), (126, 63, 51), (70, 34, 30), (40, 30, 28), lights=True)
    kulisse("bg-gewitter", (58, 66, 82), (84, 96, 112), (92, 138, 102), (39, 77, 60), (122, 74, 68), (64, 40, 40), (44, 50, 62), rain=True, sun=False)
