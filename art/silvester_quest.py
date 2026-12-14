"""v19 Silvester und Neujahr: Quest-Grafiken als PIL-Pixelart von Hand, Fortsetzung von xmas_quest.py (Helfer, Farben,
Figuren-Baukasten, Bauen und Selbsttest von dort): 2 Figuren, 16 Objekte, das Faehigkeits-Icon ab-boeller (alle 64x64,
transparent, 1-px Flaschengruen-Kontur), der Partyhut x-partyhut (96x64) und 3 Kulissen (Raster 320x180, NEAREST x4).
Kein Bildmodell. Kein Text (ausser dem erlaubten Bitcoin-Zeichen auf q-rakete), keine Logos, keine Kreuze, keine Marken.
Aufruf: python -B art/silvester_quest.py               (baut alles neu, danach Selbsttest ueber alle Dateien)
        python -B art/silvester_quest.py q-rakete ...  (baut nur die genannten, Selbsttest trotzdem ueber alle)"""
import math
import random
import sys
from PIL import ImageDraw
import xmas_quest as X
from xmas_quest import *   # noqa: F401,F403  Farben, P/pp, legs/torso/arm/head, grad/dither/flakes/lightchain, BTC

M, M_L, M_D = (196, 200, 208, 255), (234, 236, 242, 255), (140, 146, 160, 255)       # Kraftgeraete wie in bg-kieser
SLOT, PAD, PAD_D = (36, 60, 54, 255), (236, 178, 98, 255), (190, 104, 58, 255)
BLOND, BLOND_D = (238, 204, 104, 255), (190, 150, 60, 255)
BRICK, BRICK_D, BRICK_L = (186, 74, 52, 255), (132, 46, 36, 255), (222, 112, 86, 255)
FADE, FADE_D, FADE_L = (204, 152, 142, 255), (158, 110, 106, 255), (226, 190, 176, 255)
ASPH = (40, 44, 62, 255)


# ---------------------------------------------------------------- Figuren
def ordnungsamt(im):
    """Ordnungsamt: dunkelblaue Jacke mit Reflexstreifen, Kappe ohne Wappen, blonder Zopf, Klemmbrett und Stift, streng."""
    p = pp(im)
    legs(p, UNI_D, INK)
    p.ell((39, 11, 47, 24), BLOND, OL); p.line([(43, 14), (44, 21)], BLOND_D)                             # Zopf
    torso(p, UNI, 1, 47)
    p.line([(19, 31), (19, 45)], UNI_L); p.line([(32, 28), (32, 46)], UNI_D)
    p.rect((18, 39, 46, 41), SILVER_L); p.line([(18, 42), (46, 42)], GREY)                                # Reflexstreifen
    p.rect((18, 31, 46, 32), SILVER_L)
    p.poly([(27, 25), (32, 30), (37, 25)], UNI_D, OL)
    arm(p, [(46, 31), (50, 37), (42, 39)], UNI, 5); p.rect((48, 34, 51, 35), SILVER_L)                    # Hand mit Stift
    p.poly([(20, 33), (37, 34), (36, 49), (19, 48)], WOOD_L, OL)                                          # Klemmbrett
    p.rect((22, 36, 34, 46), WHITE); p.rect((25, 32, 31, 35), STEEL, OL)
    for y, x1 in ((38, 32), (40, 30), (42, 32), (44, 28)):
        p.line([(24, y), (x1, y)], GREY)
    p.line([(40, 38), (36, 43)], GOLD, 2); p.rect((35, 44, 35, 44), INK)
    arm(p, [(18, 31), (15, 38), (19, 45)], UNI, 5); p.rect((14, 35, 17, 36), SILVER_L)
    head(p)
    p.line([(26, 13), (30, 14)], HAIR_D); p.line([(38, 13), (34, 14)], HAIR_D)                            # strenger Blick
    p.line([(29, 22), (35, 22)], MOUTH)
    p.rect((24, 13, 25, 18), BLOND); p.rect((39, 13, 40, 18), BLOND)
    p.poly([(23, 12), (25, 5), (39, 5), (41, 12)], UNI_D, OL); p.line([(27, 7), (37, 7)], UNI_L)          # Kappe, kein Abzeichen
    p.poly([(22, 11), (42, 11), (44, 14), (22, 14)], UNI, OL)


def kunde(im):
    """Kunde in der Boeller-Schlange: orange Daunenjacke, Bommelmuetze, Einkaufstuete, schaut genervt auf die Uhr."""
    p = pp(im)
    legs(p, NAVY_L, WOOD_D, (23, 35), 46)
    for a, b in (((45, 52), (48, 50)), ((46, 56), (50, 56))):
        p.line([a, b], GREY_L)                                               # tippt mit dem Fuss
    p.arc((7, 30, 17, 44), 180, 360, OL, 2)                                  # Tuetengriffe
    arm(p, [(18, 31), (13, 35), (12, 39)], ORANGE, 5)
    p.poly([(4, 40), (20, 40), (22, 57), (3, 57)], CREAM, OL); p.line([(6, 43), (5, 55)], WHITE); p.line([(18, 43), (19, 55)], CREAM_D)
    p.rect((4, 47, 21, 50), RED)
    p.poly([(8, 40), (10, 33), (13, 34), (12, 40)], TAN, OL); p.rect((14, 36, 17, 40), FIR, OL)           # Baguette, Lauch
    torso(p, ORANGE, 3, 48)
    for y in (32, 37, 42):
        p.line([(16, y), (48, y)], ORANGE_D)                                 # Steppnaehte
    p.line([(17, 30), (16, 46)], (252, 176, 96, 255)); p.line([(32, 27), (32, 47)], STEEL_D)
    p.rect((25, 23, 39, 27), ORANGE, OL)
    arm(p, [(47, 31), (52, 37), (43, 38)], ORANGE, 5)                        # Arm vor der Brust, Uhr
    p.rect((46, 35, 49, 40), INK, OL); p.rect((47, 37, 48, 38), GLASS)
    head(p, eyes=False)
    for x0 in (27, 35):
        p.rect((x0, 15, x0 + 2, 17), WHITE); p.rect((x0 + 2, 16, x0 + 2, 17), EYE)                        # Blick zur Uhr
    p.line([(26, 12), (30, 14)], HAIR_D, 2); p.line([(38, 12), (34, 14)], HAIR_D, 2)
    p.rect((25, 18, 26, 19), BLUSH); p.rect((38, 18, 39, 19), BLUSH)
    p.rect((28, 20, 36, 22), WHITE, OL); p.rect((30, 21, 30, 21), GREY); p.rect((32, 21, 32, 21), GREY); p.rect((34, 21, 34, 21), GREY)
    p.d.chord((23, 5, 41, 21), 180, 360, fill=FIR, outline=OL)               # Bommelmuetze
    p.rect((22, 10, 42, 13), FIR_L, OL); p.ell((29, 2, 35, 7), CREAM, OL)
    for a, b in (((45, 9), (48, 6)), ((47, 13), (51, 12)), ((43, 6), (44, 3))):
        p.line([a, b], RED_L)                                                # genervt


FIGURES = {"q-ordnungsamt": ordnungsamt, "q-kunde": kunde}


# ---------------------------------------------------------------- Objekte
def rakete(im):
    """Grosse Silvesterrakete am Holzstab: goldener Koerper mit Bitcoin-Zeichen, rote Spitze, Lunte."""
    p = pp(im)
    p.rect((39, 18, 42, 60), WOOD_L, OL); p.line([(40, 20), (40, 58)], WOOD)
    p.line([(29, 47), (27, 52), (31, 56), (28, 60)], ROPE)                   # Lunte
    p.poly([(23, 44), (35, 44), (37, 49), (21, 49)], INK, OL)
    p.rect((18, 17, 38, 45), GOLD, OL); p.rect((33, 18, 37, 44), GOLD_D); p.line([(20, 19), (20, 43)], GOLD_L)
    p.rect((19, 18, 37, 21), RED); p.rect((19, 41, 37, 44), RED); p.rect((33, 18, 37, 21), RED_D); p.rect((33, 41, 37, 44), RED_D)
    for j, row in enumerate(BTC):
        for i, c in enumerate(row):
            if c == "#":
                p.rect((23 + i, 25 + j, 23 + i, 25 + j), RED_D)
    p.poly([(16, 17), (28, 2), (40, 17)], RED, OL); p.line([(21, 14), (27, 6)], RED_L); p.poly([(30, 6), (38, 16), (33, 16)], RED_D)
    p.rect((37, 25, 43, 27), STEEL, OL); p.rect((37, 36, 43, 38), STEEL, OL)
    for x, y in ((10, 10), (50, 8), (8, 30), (52, 34), (12, 50)):
        p.rect((x, y, x, y), GOLD_L)


def boeller(im):
    """Buendel aus fuenf roten Boellern, Banderole, die Lunten laufen oben zu einem Zopf zusammen."""
    p = pp(im)
    for i in range(5):
        x0 = 9 + i * 9
        p.line([(x0 + 4, 21), (x0 + 4 + (32 - x0 - 4) // 2, 13), (32, 8)], ROPE)
    p.line([(32, 8), (36, 5), (40, 6)], OL, 4); p.line([(32, 8), (36, 5), (40, 6)], GREY_L, 2)
    for i in range(5):
        x0 = 9 + i * 9
        p.rect((x0, 22, x0 + 9, 57), RED, OL); p.line([(x0 + 2, 26), (x0 + 2, 55)], RED_L); p.rect((x0 + 7, 24, x0 + 8, 56), RED_D)
        p.ell((x0, 19, x0 + 9, 25), RED_D, OL); p.rect((x0 + 4, 21, x0 + 5, 22), INK)
    p.rect((7, 34, 56, 43), CREAM, OL); p.line([(8, 36), (55, 36)], GOLD); p.line([(8, 41), (55, 41)], GOLD)
    p.rect((50, 35, 55, 42), CREAM_D)


def boeller_alt(im):
    """Abgelaufene Boeller: zerknitterte, ausgeblichene Packung in einer Pfuetze, Stockflecken, schlaffe Lunte, es tropft."""
    p = pp(im)
    p.ell((4, 47, 59, 60), GLASS, GLASS_D); p.arc((10, 50, 40, 58), 190, 260, WHITE)                      # Pfuetze
    p.line([(48, 20), (53, 11), (58, 14), (59, 24)], ROPE)                   # schlaffe Lunte
    for x0, y0 in ((38, 17), (44, 19), (50, 21)):
        p.ell((x0, y0, x0 + 7, y0 + 7), (150, 96, 96, 255), OL); p.rect((x0 + 3, y0 + 3, x0 + 4, y0 + 4), INK)   # Boeller schauen heraus
    p.poly([(7, 27), (20, 23), (33, 35), (33, 53), (20, 50), (8, 47), (6, 37)], FADE, OL)                 # Schachtel, eingedrueckt
    p.poly([(33, 35), (57, 25), (56, 34), (57, 43), (33, 53)], FADE_D, OL)
    p.poly([(7, 27), (30, 17), (38, 19), (36, 26), (57, 25), (33, 35), (20, 31)], FADE_L, OL)
    p.poly([(30, 17), (38, 19), (36, 26), (28, 22)], FADE_D, OL)             # aufgerissene Klappe
    p.poly([(7, 33), (33, 41), (33, 46), (7, 38)], (226, 210, 190, 255)); p.poly([(33, 41), (57, 31), (57, 36), (33, 46)], (184, 160, 150, 255))
    for pts in ([(12, 28), (15, 36), (12, 45)], [(24, 33), (22, 42), (26, 50)], [(42, 32), (45, 40), (41, 48)], [(14, 25), (24, 28), (30, 24)]):
        p.line(pts, (158, 110, 106, 255) if pts[0][0] < 33 else (124, 84, 84, 255))                        # Knitterfalten
    p.ell((10, 40, 24, 48), FADE_D); p.ell((40, 40, 50, 47), (124, 84, 84, 255))                           # nasse Flecken
    for x, y in ((18, 30), (21, 33), (46, 30), (28, 46), (10, 34), (51, 38), (16, 24)):
        p.rect((x, y, x + 1, y + 1), (124, 150, 104, 255))                   # Stockflecken
    for x, y in ((9, 54), (30, 54), (51, 50)):
        p.poly([(x, y), (x + 2, y + 3), (x, y + 5), (x - 2, y + 3)], TEAL, TEAL_D)                        # Tropfen


def container(im):
    """Ueberseecontainer in Dreiviertelsicht: Tuerseite vorn mit Verschlussstangen und goldenem Vorhaengeschloss, Sicke seitlich."""
    p = pp(im)
    p.poly([(39, 13), (60, 19), (60, 52), (39, 57)], BRICK_D, OL)
    for x in range(42, 60, 3):
        t = (x - 39) / 21
        p.line([(x, round(13 + 6 * t) + 2), (x, round(57 - 5 * t) - 2)], BRICK if x % 2 else (104, 36, 30, 255))
    p.rect((4, 13, 39, 57), BRICK, OL); p.rect((6, 15, 37, 55), None, BRICK_D); p.line([(7, 16), (36, 16)], BRICK_L)
    p.line([(22, 15), (22, 55)], OL)
    for x in (10, 17, 27, 34):                                               # Verschlussstangen
        p.rect((x, 16, x + 1, 54), STEEL); p.rect((x - 1, 20, x + 2, 21), STEEL_D); p.rect((x - 1, 49, x + 2, 50), STEEL_D)
    p.rect((14, 36, 20, 38), STEEL_L, OL); p.rect((24, 36, 30, 38), STEEL_L, OL)
    for x, y in ((4, 13), (35, 13), (4, 53), (35, 53)):
        p.rect((x, y, x + 4, y + 4), STEEL_D, OL)
    p.arc((18, 26, 26, 38), 180, 360, OL, 3); p.arc((19, 27, 25, 37), 180, 360, STEEL_L)                  # Vorhaengeschloss
    p.rect((16, 32, 28, 43), GOLD, OL); p.line([(18, 34), (18, 41)], GOLD_L); p.rect((25, 33, 27, 42), GOLD_D)
    p.rect((21, 36, 23, 38), INK); p.rect((22, 38, 22, 40), INK)


def gabelstapler(im):
    """Gabelstapler von der Seite: gelb, Hubmast und Gabel links, Fahrerkaefig, Sitz, Rundumleuchte."""
    p = pp(im)
    Y, Y_D, Y_L = (244, 190, 50, 255), (196, 140, 28, 255), (255, 226, 120, 255)
    p.rect((2, 49, 16, 52), STEEL, OL); p.rect((9, 30, 13, 52), STEEL_D, OL)                              # Gabel
    p.rect((12, 5, 15, 51), INK, OL); p.rect((16, 5, 18, 51), STEEL_D, OL)                                # Mast
    for a, b in (((22, 11), (22, 32)), ((45, 11), (48, 32))):
        p.line([a, b], OL, 4); p.line([a, b], INK, 2)                        # Kaefig
    p.rect((19, 8, 48, 11), INK, OL); p.ell((31, 3, 37, 8), ORANGE, OL); p.rect((33, 4, 34, 5), GOLD_L)
    p.rect((33, 24, 42, 32), INK, OL); p.rect((40, 15, 43, 30), INK, OL)     # Sitz
    p.line([(25, 22), (29, 28)], OL, 3); p.line([(23, 21), (28, 21)], OL, 3)
    p.poly([(19, 32), (48, 32), (58, 37), (58, 50), (19, 50)], Y, OL)
    p.line([(21, 34), (46, 34)], Y_L); p.rect((49, 38, 57, 49), Y_D); p.rect((20, 46, 48, 49), Y_D)
    for x in (51, 54):
        p.line([(x, 40), (x, 47)], INK)
    p.ell((16, 42, 31, 57), INK, OL); p.ell((20, 46, 27, 53), GREY, OL); p.rect((23, 49, 24, 50), GREY_L)
    p.ell((42, 45, 54, 57), INK, OL); p.ell((45, 48, 51, 54), GREY, OL)


def einkaufswagen(im):
    """Einkaufswagen von der Seite: Gitterkorb, roter Griff, Klappsitz, vier Rollen (zwei sichtbar)."""
    p = pp(im)
    for a, b in (((15, 38), (20, 51)), ((46, 38), (49, 51))):
        p.line([a, b], OL, 4); p.line([a, b], STEEL, 2)
    p.rect((16, 49, 54, 52), STEEL, OL); p.line([(18, 44), (48, 44)], OL, 3); p.line([(18, 44), (48, 44)], STEEL_L)
    p.poly([(6, 15), (51, 11), (47, 39), (13, 39)], SILVER_L, OL)
    for i in range(1, 9):                                                    # Gitter
        xt, xb = 6 + i * 5, 13 + i * 34 / 9
        p.line([(round(xt), 15 - i * 4 // 9 + 1), (round(xb), 38)], STEEL_D)
    for y in (21, 27, 33):
        p.line([(8 + (y - 15) // 4, y), (50 - (y - 11) // 7, y)], STEEL_D)
    p.poly([(43, 14), (50, 13), (48, 26), (43, 26)], RED_L, OL)              # Klappsitz
    p.line([(50, 12), (59, 9)], OL, 5); p.line([(51, 12), (58, 9)], RED, 3)
    for x in (15, 46):
        p.ell((x, 51, x + 8, 59), INK, OL); p.rect((x + 3, 54, x + 5, 56), GREY_L)


def zelt_shape(p, k=1):
    """Weisses Verkaufszelt mit rot-weisser Blende (64er-Masse; die Kulisse zeichnet es mit k=2 groesser)."""
    p.rect((8, 30, 56, 57), (250, 232, 184, 255), OL)                         # innen beleuchtet
    p.rect((8, 30, 14, 57), SNOW_D); p.rect((50, 30, 56, 57), SNOW_D)
    for x0, c in ((16, RED), (25, GOLD), (36, RED), (44, TEAL_D)):           # Ware auf dem Tisch
        p.rect((x0, 36 + x0 % 3, x0 + 6, 43), c, OL)
    p.rect((12, 43, 52, 47), WOOD_L, OL); p.rect((13, 47, 51, 57), RED_D, OL)
    for x in range(18, 51, 6):
        p.line([(x, 48), (x, 56)], RED)
    p.rect((5, 28, 8, 59), STEEL, OL); p.rect((56, 28, 59, 59), STEEL, OL)   # Stangen
    p.poly([(3, 24), (32, 5), (61, 24)], WHITE, OL); p.poly([(33, 7), (59, 24), (33, 24)], SNOW_D)
    p.line([(32, 6), (32, 24)], SNOW_DD); p.line([(30, 8), (8, 23)], SNOW)
    p.rect((3, 24, 61, 31), WHITE, OL)                                       # Blende
    for x in range(4, 61, 8):
        p.rect((x, 25, min(x + 3, 60), 30), RED)
    p.ell((30, 2, 34, 6), RED, OL)


def zelt(im):
    zelt_shape(pp(im))


def tower(p, x0, y0, x1, y1):
    """Gewichtsturm wie in bg-kieser: heller runder Kasten mit dunklem Schlitz."""
    p.d.rounded_rectangle((x0, y0, x1, y1), radius=4, fill=M_L, outline=OL)
    p.d.rounded_rectangle((x0 + 2, y0 + 2, x1 - 2, y1 - 2), radius=3, outline=M)
    cx = (x0 + x1) // 2
    p.rect((cx - 1, y0 + 6, cx + 1, y1 - 7), SLOT); p.rect((cx - 1, y1 - 14, cx + 1, y1 - 13), RED_L)
    p.line([(x1 - 2, y0 + 5), (x1 - 2, y1 - 5)], M_D)


def tube(p, pts, w=3, col=M):
    p.line(pts, OL, w + 2); p.line(pts, col, w)


def beinpresse(im):
    """Beinpresse von der Seite: Gewichtsturm links, grosse geriffelte Trittplatte, liegender Sitz mit Lehne rechts."""
    p = pp(im)
    p.rect((14, 54, 60, 58), M, OL); p.line([(16, 55), (58, 55)], M_L)
    tube(p, [(34, 46), (42, 54)]); tube(p, [(46, 50), (46, 54)]); tube(p, [(56, 42), (57, 54)])
    tube(p, [(20, 32), (26, 32)])
    tower(p, 3, 6, 20, 57)
    p.poly([(23, 18), (32, 16), (38, 46), (29, 48)], SUIT, OL)               # Trittplatte
    for i in range(1, 7):
        p.line([(24 + i, 18 + i * 4), (32 + i, 16 + i * 4)], GREY)
    p.poly([(38, 46), (52, 40), (55, 45), (41, 52)], PAD, OL); p.line([(41, 50), (54, 45)], PAD_D)        # Sitz
    p.poly([(49, 41), (55, 20), (61, 22), (55, 44)], PAD, OL); p.line([(59, 24), (54, 42)], PAD_D)        # Lehne
    p.rect((44, 36, 49, 38), INK, OL)                                        # Haltegriff


def brustpresse(im):
    """Brustpresse von vorn: Gewichtsturm hinten links, aufrechter Sitz mit Lehne, zwei Pressarme mit Griffen."""
    p = pp(im)
    p.rect((26, 55, 56, 59), M, OL); p.line([(28, 56), (54, 56)], M_L)
    tower(p, 4, 5, 24, 57)
    tube(p, [(22, 10), (40, 5), (50, 10)], 3); tube(p, [(40, 46), (40, 55)], 3)
    tube(p, [(40, 30), (40, 44)], 3)
    p.d.rounded_rectangle((35, 11, 45, 35), radius=3, fill=PAD, outline=OL); p.rect((42, 14, 43, 32), PAD_D)   # Lehne
    p.line([(37, 14), (37, 32)], (250, 208, 140, 255))
    p.poly([(30, 40), (50, 40), (53, 47), (27, 47)], PAD, OL); p.rect((28, 45, 52, 46), PAD_D)            # Sitz
    tube(p, [(29, 9), (28, 30)], 3); tube(p, [(51, 11), (53, 30)], 3)        # Pressarme
    p.rect((24, 27, 32, 31), INK, OL); p.rect((49, 27, 57, 31), INK, OL)     # Griffe
    p.rect((25, 28, 27, 28), GREY); p.rect((50, 28, 52, 28), GREY)


def rueckenstrecker(im):
    """Rueckenstrecker von der Seite: schraeger Holm, grosses Hueftpolster oben, zwei Fussrollen und Trittblech unten."""
    p = pp(im)
    p.rect((3, 55, 59, 59), M, OL); p.line([(5, 56), (57, 56)], M_L)
    tube(p, [(42, 30), (52, 55)], 3); tube(p, [(12, 52), (44, 24)], 4)
    p.poly([(3, 47), (14, 42), (17, 49), (6, 54)], SUIT, OL)                 # Trittblech
    for i in range(3):
        p.line([(5 + i * 3, 48 - i), (7 + i * 3, 52 - i)], GREY)
    for x, y in ((13, 30), (22, 36)):                                        # Fussrollen
        p.ell((x, y, x + 11, y + 11), PAD, OL); p.ell((x + 3, y + 3, x + 8, y + 8), PAD_D, OL)
    tube(p, [(18, 36), (28, 42)], 2, M_D)
    p.poly([(33, 10), (55, 15), (52, 31), (30, 25)], PAD, OL)                # Hueftpolster
    p.line([(35, 13), (52, 17)], (250, 208, 140, 255)); p.poly([(31, 22), (51, 27), (51, 30), (31, 25)], PAD_D)
    p.rect((54, 20, 60, 23), INK, OL)


def hantelbank(im):
    """Hantelbank von vorn: Langhantel mit roten und grauen Scheiben auf zwei Staendern, Bank vom Fussende gesehen."""
    p = pp(im)
    for x in (16, 43):
        p.rect((x, 13, x + 4, 57), M, OL); p.line([(x + 1, 15), (x + 1, 55)], M_L); p.rect((x - 4, 55, x + 8, 59), M_D, OL)
    p.rect((2, 16, 61, 19), STEEL_L, OL)                                     # Stange
    for x0, x1 in ((5, 9), (54, 58)):
        p.rect((x0, 5, x1, 30), RED, OL); p.line([(x0 + 1, 7), (x0 + 1, 28)], RED_L)
    for x0, x1 in ((10, 13), (50, 53)):
        p.rect((x0, 9, x1, 26), M_D, OL)
    p.rect((14, 15, 15, 20), INK); p.rect((48, 15, 49, 20), INK)
    p.rect((30, 44, 34, 56), M, OL); p.rect((24, 55, 40, 59), M_D, OL)       # Bankfuss
    p.poly([(26, 33), (38, 33), (41, 38), (23, 38)], (250, 208, 140, 255), OL)                              # Polster, vom Fussende gesehen
    p.d.rounded_rectangle((22, 37, 42, 45), radius=2, fill=PAD, outline=OL); p.line([(24, 43), (40, 43)], PAD_D)


def spind(im):
    """Spind: Stahlschrank, Tuer angelehnt mit dunklem Spalt, Handtuch schaut heraus, Lueftungsschlitze, leeres Schild."""
    p = pp(im)
    p.rect((15, 57, 20, 60), INK, OL); p.rect((44, 57, 49, 60), INK, OL)
    p.rect((13, 3, 51, 57), STEEL, OL); p.rect((47, 4, 50, 56), STEEL_D)
    p.rect((17, 7, 47, 54), DARKWIN, OL)                                     # Innenraum
    p.line([(40, 14), (46, 14)], STEEL_D); p.rect((42, 15, 46, 36), RED, OL); p.line([(43, 17), (43, 34)], RED_L)   # Handtuch am Haken
    p.rect((42, 30, 46, 31), CREAM)
    p.poly([(17, 6), (39, 9), (39, 57), (17, 55)], STEEL_L, OL)              # Tuer, angelehnt
    p.line([(19, 9), (19, 53)], WHITE); p.rect((36, 10, 38, 56), STEEL)
    for y in (13, 16, 19):
        p.line([(22, y), (34, y + 1)], STEEL_D)
    p.rect((23, 24, 33, 29), CREAM, OL)                                      # Schild leer
    p.rect((33, 34, 36, 41), INK, OL); p.rect((34, 36, 34, 37), GREY)
    for y in (47, 50):
        p.line([(22, y), (34, y + 1)], STEEL_D)


def tresen(im):
    """Empfangstresen: helle Platte, Front mit gruenem Streifen, Kaffeebecher mit Deckel und Dampf, Tischklingel."""
    p = pp(im)
    p.rect((6, 30, 57, 58), CREAM, OL); p.rect((52, 31, 56, 57), CREAM_D)
    for x in (19, 32, 45):
        p.line([(x, 31), (x, 54)], CREAM_D)
    p.rect((7, 39, 56, 43), FIR); p.line([(7, 39), (56, 39)], FIR_L); p.rect((6, 54, 57, 58), WOOD_D, OL)
    p.poly([(6, 20), (57, 20), (61, 27), (2, 27)], WOOD_L, OL); p.rect((2, 27, 61, 31), WOOD, OL)         # Platte
    p.line([(9, 22), (54, 22)], (206, 164, 108, 255))
    p.rect((11, 21, 27, 23), STEEL_D, OL); p.d.chord((12, 11, 26, 31), 180, 360, fill=STEEL_L, outline=OL)   # Klingel
    p.rect((18, 8, 20, 11), INK, OL); p.arc((14, 13, 24, 29), 190, 260, WHITE)
    p.poly([(38, 9), (50, 9), (48, 25), (40, 25)], WHITE, OL); p.rect((37, 6, 51, 9), WOOD_D, OL)         # Kaffeebecher
    p.poly([(39, 13), (49, 13), (48, 19), (40, 19)], TAN); p.line([(46, 10), (45, 24)], GREY_L)
    for x0 in (41, 46):
        p.line([(x0, 4), (x0 - 1, 3), (x0 + 1, 2)], SNOW)


def bolzenschneider(im):
    """Bolzenschneider, schraeg: zwei lange Holme mit roten Griffen, kurzer Schneidkopf aus Stahl oben rechts."""
    p = pp(im)
    for a, m, b in (((42, 22), (26, 32), (5, 43)), ((46, 27), (35, 41), (23, 56))):
        p.line([a, b], OL, 8); p.line([a, b], STEEL, 6)
        p.line([m, b], RED, 6); p.line([(m[0] - 1, m[1] - 2), (b[0] + 2, b[1] - 3)], RED_L)
        p.ell((b[0] - 3, b[1] - 3, b[0] + 3, b[1] + 3), RED, OL)
    p.poly([(37, 18), (45, 8), (52, 7), (52, 13), (45, 24)], STEEL_L, OL)    # kurze, dicke Schneidbacken
    p.poly([(45, 24), (52, 15), (58, 14), (58, 21), (50, 31)], STEEL_L, OL)
    p.line([(45, 11), (50, 9)], WHITE); p.line([(52, 27), (57, 20)], STEEL_D)
    p.ell((40, 20, 46, 26), STEEL_D, OL); p.ell((45, 25, 51, 31), STEEL_D, OL)
    p.rect((42, 22, 43, 23), GOLD); p.rect((47, 27, 48, 28), GOLD)


def ab_boeller(im):
    """Faehigkeits-Icon: roter Boeller schraeg, brennende Lunte, grosser Knallstern in Gold und Orange."""
    p = pp(im)
    for r0, r1, col, edge in ((19, 10, GOLD, OL), (13, 6, ORANGE, None), (7, 3, GOLD_L, None)):
        pts = []
        for i in range(20):
            a = math.radians(i * 18 - 90); r = r0 if i % 2 == 0 else r1
            pts.append((round(42 + math.cos(a) * r), round(22 + math.sin(a) * r)))
        p.poly(pts, col, edge)
    p.ell((40, 20, 44, 24), WHITE)
    p.line([(31, 33), (36, 30), (40, 25)], OL, 4); p.line([(31, 33), (36, 30), (40, 25)], ROPE, 2)        # Lunte
    p.line([(10, 51), (30, 34)], OL, 15); p.line([(10, 51), (30, 34)], RED, 13)                            # Boeller
    p.line([(8, 47), (27, 31)], RED_L, 2); p.line([(14, 55), (34, 38)], RED_D, 3)
    for cx, cy in ((15, 47), (25, 38)):
        p.line([(cx - 4, cy - 5), (cx + 4, cy + 5)], CREAM, 2)
    p.ell((26, 29, 36, 39), RED_D, OL); p.ell((29, 32, 33, 36), INK)
    for x, y in ((57, 44), (22, 8), (60, 40), (18, 14), (52, 48)):
        p.rect((x, y, x + 1, y + 1), GOLD_L)


def hochsitz(im):
    """v21 q-hochsitz: Hochsitz der Ranger im Schnee, vier Pfosten, Leiter, Kanzel mit Dach, Schnee auf dem Dach."""
    p = pp(im)
    for x0, x1 in ((14, 20), (44, 50)):                                       # Pfosten, unten breiter
        p.poly([(x0 - 2, 57), (x0 + 2, 30), (x1 - 2, 30), (x1 + 2, 57)], WOOD_D, OL)
    p.line([(16, 46), (48, 46)], WOOD_D, 3)                                   # Querstrebe
    for y in range(36, 57, 5):                                                # Leiter
        p.line([(26, y), (38, y)], WOOD_L, 2)
    p.line([(25, 32), (25, 57)], WOOD, 2); p.line([(39, 32), (39, 57)], WOOD, 2)
    p.rect((10, 18, 54, 31), WOOD, OL)                                        # Kanzel
    for x in range(14, 52, 6):
        p.line([(x, 19), (x, 30)], WOOD_D)
    p.rect((18, 21, 46, 25), DARKWIN, OL)                                     # Sehschlitz
    p.poly([(6, 18), (32, 6), (58, 18)], WOOD_D, OL)                          # Dach
    p.poly([(9, 16), (32, 7), (55, 16), (32, 10)], SNOW)
    p.rect((5, 56, 59, 59), SNOW); p.line([(5, 56), (59, 56)], SNOW_D)


def infotafel(im):
    """v21 q-infotafel: Infotafel des Naturschutzgebiets auf zwei Pfosten, Piktogramm: durchgestrichener Boeller, ohne Text."""
    p = pp(im)
    p.rect((14, 34, 18, 57), WOOD_D, OL); p.rect((46, 34, 50, 57), WOOD_D, OL)
    p.rect((6, 8, 58, 40), GREEN_D, OL); p.rect((10, 12, 54, 36), WHITE, OL)
    p.ell((18, 12, 46, 36), RED); p.ell((21, 15, 43, 33), WHITE)                         # Verbotskreis
    p.line([(25, 29), (36, 19)], INK, 5); p.line([(36, 19), (39, 15)], GOLD, 2)          # Boeller mit Lunte
    p.line([(22, 31), (42, 16)], RED, 3)
    p.poly([(5, 8), (32, 3), (59, 8)], WOOD, OL); p.line([(8, 7), (56, 7)], SNOW, 2)
    p.rect((5, 56, 59, 59), SNOW); p.line([(5, 56), (59, 56)], SNOW_D)


OBJECTS = {"q-rakete": rakete, "q-boeller": boeller, "q-boeller-alt": boeller_alt, "q-container": container,
           "q-gabelstapler": gabelstapler, "q-einkaufswagen": einkaufswagen, "q-zelt": zelt, "q-beinpresse": beinpresse,
           "q-brustpresse": brustpresse, "q-rueckenstrecker": rueckenstrecker, "q-hantelbank": hantelbank, "q-spind": spind,
           "q-tresen": tresen, "q-bolzenschneider": bolzenschneider, "ab-boeller": ab_boeller,
           "q-hochsitz": hochsitz, "q-infotafel": infotafel}


def partyhut(im):
    """x-partyhut 96x64: spitzer Partyhut mit schraegen Streifen, Krause am Rand, Bommel, Gummiband links und rechts.
    Anker: Krause x 27-69 (Mitte x 48), Unterkante der Kontur y 62; Gummiband-Enden bei x 20 und x 76; darunter nichts."""
    p = pp(im)
    for pts in ([(30, 57), (24, 59), (21, 61)], [(66, 57), (72, 59), (75, 61)]):
        p.line(pts, CREAM)                                                   # Gummiband
    p.poly([(31, 58), (51, 9), (65, 58)], GOLD, OL)
    px = im.load()
    for y in range(9, 59):                                                   # schraege Streifen, rechts Schatten
        xr = 51 + (65 - 51) * (y - 9) / 49
        for x in range(28, 70):
            if px[x, y] == GOLD:
                c, d = ((GOLD, GOLD_D), (TEAL, TEAL_D), (RED, RED_D))[((x + 2 * y) // 9) % 3]
                px[x, y] = d if x > xr - 5 else c
    p.line([(34, 54), (49, 16)], GOLD_L)
    for x in range(28, 66, 6):                                               # Krause
        p.ell((x, 54, x + 7, 61), WHITE, OL)
    p.rect((30, 57, 66, 59), WHITE); p.line([(31, 60), (65, 60)], BEARD_D)
    p.ell((45, 2, 57, 13), GOLD_L, OL); p.arc((47, 4, 55, 11), 20, 140, GOLD_D); p.rect((48, 5, 49, 6), WHITE)   # Bommel
    for a, b in (((45, 4), (42, 2)), ((57, 5), (60, 3)), ((51, 2), (51, 2))):
        p.line([a, b], GOLD)


HAT = {"x-partyhut": partyhut}


# ---------------------------------------------------------------- Kulissen (320x180)
def cone(im, cx, y0, y1, hw, col):
    """Lichtkegel als duenn gestreute Punkte."""
    px = im.load()
    for y in range(y0, y1 + 1, 2):
        w = int(hw * (y - y0) / (y1 - y0))
        for x in range(cx - w, cx + w + 1):
            if 0 <= x < im.width and (x + y) % 4 == 0:
                px[x, y] = col


def burst(p, cx, cy, r, col):
    """Ferne Rakete: kleiner Funkenstern, aussen dunkler, Spur nach unten."""
    dim = tuple(c * 3 // 5 for c in col[:3]) + (255,)
    for a in range(0, 360, 30):
        for k in (0.45, 0.72, 1.0):
            x = round(cx + math.cos(math.radians(a)) * r * k); y = round(cy + math.sin(math.radians(a)) * r * k + k * k * 2)
            p.rect((x, y, x, y), dim if k == 1.0 else col)
    p.rect((cx, cy, cx, cy), WHITE)
    for i in range(3, 12, 3):
        p.rect((cx, cy + r + i, cx, cy + r + i), dim)


def pcar(p, col, col_d, flip=False, snow=True):
    """Parkendes Auto von der Seite, 45x20 (p bestimmt Lage und Massstab)."""
    X_ = (lambda v: 44 - v) if flip else (lambda v: v)
    body = [(0, 10), (2, 6), (10, 5), (15, 0), (30, 0), (36, 5), (42, 6), (44, 10), (44, 15), (0, 15)]
    p.poly([(X_(x), y) for x, y in body], col, OL)
    p.poly([(X_(16), 1), (X_(22), 1), (X_(22), 5), (X_(12), 5)], DARKWIN); p.poly([(X_(24), 1), (X_(29), 1), (X_(34), 5), (X_(24), 5)], DARKWIN)
    p.line([(X_(2), 11), (X_(42), 11)], col_d)
    p.rect((min(X_(0), X_(2)), 7, max(X_(0), X_(2)), 9), AMBER); p.rect((min(X_(42), X_(44)), 7, max(X_(42), X_(44)), 9), RED_D)
    for x0 in (5, 31):
        a, b = sorted((X_(x0), X_(x0 + 8)))
        p.ell((a, 11, b, 19), INK, OL); p.ell((a + 3, 14, b - 3, 16), GREY)
    if snow:
        p.line([(X_(15), 0), (X_(30), 0)], SNOW)


def gitter(p, x, y, w, h):
    """Absperrgitter: Rahmen, Staebe, zwei Fuesse."""
    p.rect((x, y, x + w, y + h), None, STEEL_L)
    for sx in range(x + 3, x + w, 3):
        p.line([(sx, y + 1), (sx, y + h - 1)], STEEL)
    p.line([(x, y + h + 1), (x + w, y + h + 1)], OL)
    for fx in (x + 2, x + w - 3):
        p.rect((fx - 2, y + h + 1, fx + 3, y + h + 2), STEEL_D)


def bg_parkplatz():
    """Supermarkt-Parkplatz in der Silvesternacht: Verkaufszelt mit Lichterkette (Mitte), Absperrgitter-Schlange ohne
    Personen, parkende Autos, Laternen mit Lichtkegeln, Schneereste, drei ferne Raketen."""
    im = canvas(320, 180); d = ImageDraw.Draw(im); p = P(d); rnd = random.Random(31)
    grad(p, 0, 92, (8, 12, 36), (36, 38, 84), bands=8)
    flakes(p, rnd, 46, (0, 0, 319, 56), (170, 180, 220, 255))
    burst(p, 62, 22, 10, GOLD_L); burst(p, 212, 14, 8, RED_L); burst(p, 278, 36, 11, TEAL)
    for x0, w, h in ((0, 30, 14), (28, 22, 20), (284, 36, 16), (262, 24, 10)):                             # ferne Haeuser
        p.rect((x0, 92 - h - 30, x0 + w, 70), (22, 26, 56, 255)); p.line([(x0, 92 - h - 30), (x0 + w, 92 - h - 30)], SNOW_DD)
        p.rect((x0 + 5, 92 - h - 24, x0 + 7, 92 - h - 21), AMBER)
    p.rect((36, 60, 284, 99), (112, 114, 134, 255), OL)                      # Supermarkt, Front beleuchtet, Blende leer
    p.rect((36, 56, 284, 62), (70, 72, 92, 255), OL); p.line([(38, 57), (282, 57)], SNOW)
    p.rect((37, 63, 283, 70), FIR_D); p.line([(37, 70), (283, 70)], OL)
    grad(p, 73, 96, (255, 232, 160), (240, 196, 110), 42, 278, 4)
    for x in range(42, 279, 2):
        if rnd.random() < 0.5:
            c = rnd.choice((RED, FIR, TEAL_D, GOLD, CREAM, WOOD)); y = rnd.choice((80, 86, 92))
            p.rect((x, y, x + 1, y + 3), c)
    for y in (84, 90, 96):
        p.line([(42, y), (278, y)], (190, 150, 90, 255))
    for x in range(42, 280, 24):
        p.rect((x - 1, 72, x, 97), STEEL_D)
    p.rect((41, 72, 279, 97), None, OL)
    grad(p, 100, 179, (52, 56, 76), (30, 32, 48), bands=6); p.line([(0, 99), (319, 99)], OL)              # Asphalt
    for x in range(8, 320, 24):                                              # Parkbuchten
        p.line([(x, 101), (x - 3, 113)], (170, 176, 196, 255))
    for x in range(-10, 330, 62):
        p.line([(x, 150), (x - 12, 179)], (190, 196, 214, 255), 2)
    for cx in (25, 297):                                                     # Laternen
        cone(im, cx, 34, 126, 42, (150, 140, 120, 255))
        dither(im, (cx - 40, 114, cx + 40, 136), (120, 110, 96, 255))
        dither(im, (cx - 22, 119, cx + 22, 131), (176, 160, 120, 255), odd=1)
        p.rect((cx - 1, 30, cx + 1, 124), STEEL_D, OL); p.rect((cx - 9, 27, cx + 9, 31), STEEL, OL)
        p.rect((cx - 7, 31, cx + 7, 33), (255, 244, 190, 255)); p.ell((cx - 4, 122, cx + 4, 127), STEEL_D, OL)
    pcar(P(d, 1, 50, 96), BLUE, NAVY_L); pcar(P(d, 1, 226, 96), RED, RED_D, True); pcar(P(d, 1, 268, 100), SILVER, SILVER_D)
    for x0, y0, w in ((-12, 160, 70), (262, 164, 80), (8, 122, 30), (284, 124, 36), (92, 168, 40)):       # Schneereste
        p.ell((x0, y0, x0 + w, y0 + 22), SNOW_D); p.ell((x0 + 3, y0, x0 + w - 6, y0 + 12), SNOW)
        p.rect((x0 + w // 3, y0 + 9, x0 + w // 3 + 2, y0 + 9), SNOW_DD); p.rect((x0 + w // 2 + 4, y0 + 6, x0 + w // 2 + 5, y0 + 6), SNOW_DD)
    dither(im, (100, 124, 220, 144), (126, 112, 88, 255))                    # Licht aus dem Zelt
    zelt_shape(P(d, 2, 96, 14))
    lightchain(p, (102, 77), (218, 77), 4, 1, 5)
    lightchain(p, (160, 22), (27, 31), 16, 0, 7); lightchain(p, (160, 22), (296, 31), 16, 2, 7)
    gitter(p, 118, 138, 66, 9); gitter(p, 200, 138, 22, 9)                   # Schlange aus Absperrgittern
    gitter(p, 96, 150, 24, 11); gitter(p, 136, 150, 92, 11)
    gitter(p, 84, 164, 104, 13); gitter(p, 206, 164, 36, 13)
    pcar(P(d, 2, -44, 132), SILVER, SILVER_D); pcar(P(d, 2, 262, 130), FIR, FIR_D, True)
    return im


def house(p, x, y, w, g, hh, wall, roofc, rnd, lit=0.5):
    """Giebelhaus bei Nacht mit Schnee auf dem Dach und einzelnen hellen Fenstern."""
    p.rect((x, y + g, x + w, y + g + hh), wall)
    p.poly([(x - 2, y + g), (x + w // 2, y), (x + w + 2, y + g)], roofc, OL)
    p.line([(x - 2, y + g - 1), (x + w // 2, y - 1), (x + w + 2, y + g - 1)], SNOW, 3)
    p.line([(x, y + g + 1), (x + w // 2, y + 3), (x + w, y + g + 1)], SNOW_DD)
    for wy in range(y + g + 4, y + g + hh - 6, 10):
        for wx in range(x + 4, x + w - 5, 9):
            p.rect((wx, wy, wx + 3, wy + 5), AMBER if rnd.random() < lit else (30, 32, 60, 255))
    if w > 26:                                                               # Schornstein mit Schneehaube
        cx = x + w * 3 // 4
        p.rect((cx, y + g // 2 - 6, cx + 4, y + g // 2 + 2), roofc, OL); p.rect((cx - 1, y + g // 2 - 8, cx + 5, y + g // 2 - 6), SNOW)


def bg_silvester():
    """Daecher von Worringen bei Nacht vom Balkon aus: oben viel dunkler freier Himmel fuer das Feuerwerk (bis y ~96 im
    Raster nur Sterne), verschneite Daecher, Kirchturm ohne Kreuz, vorn das Balkongelaender mit Schnee."""
    im = canvas(320, 180); d = ImageDraw.Draw(im); p = P(d); rnd = random.Random(1231)
    grad(p, 0, 96, (4, 6, 22), (18, 22, 58), bands=10); grad(p, 97, 132, (18, 22, 58), (46, 44, 92), bands=5)
    flakes(p, rnd, 70, (0, 0, 319, 92), (120, 130, 176, 255)); flakes(p, rnd, 14, (0, 0, 319, 80), (220, 226, 250, 255))
    FAR = (24, 28, 62, 255)
    x = -6
    while x < 320:                                                           # ferne Dachlinie
        w, h = rnd.randint(14, 30), rnd.randint(8, 18)
        p.poly([(x, 132), (x, 132 - h), (x + w // 2, 124 - h), (x + w, 132 - h), (x + w, 132)], FAR)
        p.line([(x, 132 - h), (x + w // 2, 124 - h), (x + w, 132 - h)], SNOW_DD)
        if rnd.random() < 0.6:
            p.rect((x + w // 2 - 1, 134 - h, x + w // 2, 136 - h), AMBER)
        x += w - 2
    p.rect((0, 132, 319, 179), (30, 32, 60, 255))
    CH, CH_D = (46, 50, 92, 255), (32, 34, 70, 255)                          # Kirche: Turm mit Knauf, kein Kreuz
    p.rect((190, 110, 236, 150), CH); p.poly([(188, 110), (213, 96), (238, 110)], CH_D); p.line([(188, 110), (213, 96), (238, 110)], SNOW, 2)
    p.rect((172, 84, 190, 150), CH); p.rect((186, 84, 190, 150), CH_D)
    p.poly([(169, 86), (181, 52), (193, 86)], CH_D); p.line([(170, 85), (181, 54)], SNOW, 2); p.line([(169, 86), (193, 86)], SNOW, 2)
    p.ell((179, 48, 183, 52), GOLD_D)
    p.ell((176, 90, 186, 100), CREAM, CH_D); p.rect((180, 94, 181, 95), CH_D)
    p.rect((177, 106, 184, 118), AMBER); p.ell((177, 102, 184, 110), AMBER); p.line([(180, 104), (180, 118)], CH_D)
    for wx in (198, 210, 222):
        p.rect((wx, 120, wx + 4, 134), AMBER); p.ell((wx, 117, wx + 4, 123), AMBER)
    walls = ((74, 68, 104, 255), (90, 76, 100, 255), (62, 72, 108, 255), (84, 84, 112, 255))
    roofs = ((112, 50, 60, 255), (84, 44, 62, 255), (60, 62, 90, 255))
    for i, (hx, hy, w) in enumerate(((0, 118, 34), (38, 122, 30), (72, 114, 40), (116, 124, 32), (148, 120, 26), (240, 118, 36), (280, 122, 44))):
        house(p, hx, hy, w, 12, 60, walls[i % 4], roofs[i % 3], rnd, 0.45)
    for i, (hx, hy, w) in enumerate(((-12, 134, 52), (46, 140, 44), (96, 132, 56), (158, 142, 46), (210, 136, 52), (268, 140, 60))):
        house(p, hx, hy, w, 16, 60, walls[(i + 2) % 4], roofs[(i + 1) % 3], rnd, 0.35)
    for cx, cy in ((90, 106), (136, 120), (252, 108), (20, 124)):            # Rauch aus den Schornsteinen
        dither(im, (cx, cy - 10, cx + 9, cy), (70, 72, 110, 255)); dither(im, (cx + 4, cy - 18, cx + 15, cy - 8), (54, 58, 98, 255), odd=1)
    RAIL = (20, 22, 34, 255)                                                 # Balkongelaender
    for x in range(4, 320, 13):
        p.rect((x, 160, x + 2, 179), RAIL, OL)
    p.rect((-1, 174, 320, 177), RAIL, OL); p.rect((-1, 156, 320, 161), RAIL, OL)
    for x in range(-4, 320, 9):
        p.ell((x, 150 + (x // 9) % 2, x + 12, 158), SNOW)
    p.line([(0, 157), (319, 157)], SNOW_D)
    lightchain(p, (0, 162), (160, 162), 6, 0, 8); lightchain(p, (160, 162), (319, 162), 6, 2, 8)
    p.rect((276, 132, 284, 154), FIR_D, OL); p.rect((278, 122, 282, 132), FIR_D, OL); p.rect((278, 120, 282, 125), GOLD, OL)   # Sektflasche auf dem Gelaender
    p.rect((277, 138, 283, 146), CREAM); p.line([(277, 134), (277, 152)], FIR)
    for gx in (294, 306):
        p.rect((gx - 1, 144, gx + 1, 154), GLASS); p.poly([(gx - 4, 130), (gx + 4, 130), (gx + 2, 145), (gx - 2, 145)], GOLD_L, OL)
        p.rect((gx - 3, 153, gx + 3, 154), GLASS); p.rect((gx - 2, 133, gx - 2, 136), WHITE)
    return im


def bg_blei():
    """Kuechentisch fuers Bleigiessen von schraeg oben: Wasserschuessel (Mitte), Kerze, Loeffel mit geschmolzenem Blei,
    kleine Bleifiguren, zwei Sektglaeser, Sektflasche, Luftschlangen."""
    im = canvas(320, 180); d = ImageDraw.Draw(im); p = P(d); rnd = random.Random(101)
    for gy, y in enumerate(range(0, 180, 20)):                               # Kuechenboden
        for gx, x in enumerate(range(0, 320, 20)):
            p.rect((x, y, x + 19, y + 19), (62, 68, 90, 255) if (gx + gy) % 2 else (76, 82, 106, 255))
    p.poly([(22, 6), (298, 6), (319, 178), (0, 178)], WOOD_L, OL)            # Tischplatte
    for y in (30, 58, 88, 120, 152):
        p.line([(22 - y // 8, y), (298 + y // 8, y)], WOOD)
    for _ in range(46):
        x, y = rnd.randint(30, 286), rnd.randint(12, 172); p.line([(x, y), (x + rnd.randint(4, 10), y)], (190, 146, 90, 255))
    p.poly([(22, 6), (298, 6), (299, 11), (21, 11)], (206, 164, 108, 255))
    p.poly([(92, 54), (228, 50), (236, 146), (86, 150)], CREAM, OL)          # Geschirrtuch unter der Schuessel
    for o in (4, 8):
        p.line([(92 + o, 55), (86 + o, 149)], RED); p.line([(228 - o, 51), (236 - o, 145)], RED)
    for y in range(64, 146, 10):
        p.line([(104, y), (220, y - 2)], CREAM_D)
    for x0, y0, n, c in ((24, 150, 70, TEAL), (232, 28, 60, RED_L), (238, 162, 66, GOLD), (60, 24, 48, PURPLE_L)):
        pts = [(x0 + i, round(y0 + math.sin(i / 3.2) * 5 + i * 0.08)) for i in range(0, n, 2)]             # Luftschlangen
        p.line(pts, OL, 4); p.line(pts, c, 2)
    for _ in range(60):
        x, y = rnd.randint(26, 292), rnd.randint(12, 172); p.rect((x, y, x + 1, y + 1), rnd.choice((GOLD_L, TEAL, RED_L, PURPLE_L, WHITE)))
    dither(im, (112, 70, 216, 142), CREAM_D)                                 # Schuessel mit Wasser
    p.ell((114, 58, 210, 134), WHITE, OL); p.arc((115, 59, 209, 133), 0, 360, NAVY_L); p.arc((116, 60, 208, 132), 20, 160, SNOW_D, 3)
    p.ell((122, 64, 202, 126), (66, 146, 198, 255), OL); p.ell((126, 70, 198, 124), (86, 168, 214, 255))
    for b in ((140, 80, 184, 112), (132, 74, 192, 118)):
        p.arc(b, 200, 320, (150, 208, 234, 255)); p.arc(b, 30, 130, (150, 208, 234, 255))
    p.poly([(152, 88), (160, 84), (166, 90), (174, 86), (176, 96), (170, 104), (160, 100), (154, 106), (148, 98)], STEEL_L, STEEL_D)   # frisch gegossen
    p.rect((158, 90, 160, 91), WHITE); p.line([(156, 100), (168, 100)], STEEL)
    p.rect((130, 76, 133, 77), WHITE); p.rect((184, 110, 185, 111), WHITE)
    for b in ((178, 78, 181, 81), (184, 86, 186, 88), (144, 108, 147, 111)):
        p.ell(b, None, WHITE)
    dither(im, (46, 34, 100, 84), (255, 232, 160, 255)); dither(im, (60, 44, 86, 72), (255, 244, 200, 255), odd=1)   # Kerze
    p.ell((48, 92, 98, 116), WHITE, OL); p.ell((54, 96, 92, 112), None, GREY_L)
    p.rect((64, 74, 82, 106), CREAM, OL); p.ell((64, 100, 82, 110), CREAM); p.arc((64, 100, 82, 110), 0, 180, OL)
    p.ell((64, 70, 82, 79), WHITE, OL); p.rect((66, 80, 68, 90), WHITE); p.rect((77, 80, 79, 86), WHITE); p.line([(81, 76), (81, 104)], CREAM_D)
    p.line([(73, 68), (73, 74)], INK)
    p.poly([(73, 50), (78, 61), (76, 68), (70, 68), (68, 61)], GOLD_L, ORANGE); p.rect((72, 62, 74, 67), ORANGE)
    p.line([(100, 140), (56, 164)], OL, 7); p.line([(100, 140), (78, 152)], STEEL, 3); p.line([(78, 152), (56, 164)], WOOD, 5)   # Loeffel
    p.line([(76, 152), (58, 162)], WOOD_L)
    p.ell((92, 124, 124, 146), STEEL_D, OL); p.ell((96, 127, 120, 143), INK); p.ell((99, 129, 117, 141), STEEL_L, STEEL)
    p.rect((103, 131, 107, 132), WHITE)
    p.rect((30, 110, 46, 122), NAVY, OL); p.rect((30, 110, 46, 113), RED_D); p.rect((32, 116, 44, 119), CREAM)   # Streichholzschachtel
    p.line([(38, 128), (52, 124)], WOOD_L, 2); p.rect((52, 123, 54, 125), RED)
    for (fx, fy), pts in (((244, 78), [(0, 6), (6, 4), (8, 0), (12, 5), (18, 4), (14, 10), (18, 16), (10, 14), (6, 18), (5, 12)]),   # Bleifiguren
                          ((274, 96), [(2, 0), (8, 0), (8, 9), (16, 10), (18, 15), (0, 16)]),
                          ((240, 112), [(0, 8), (5, 2), (12, 0), (18, 4), (16, 9), (22, 12), (26, 9), (25, 16), (14, 17), (4, 15)]),
                          ((278, 128), [(4, 0), (8, 4), (12, 0), (14, 8), (10, 14), (4, 14), (0, 8)])):
        p.poly([(fx + x + 2, fy + y + 2) for x, y in pts], (176, 128, 72, 255))
        p.poly([(fx + x, fy + y) for x, y in pts], STEEL_L, OL)
        p.line([(fx + pts[0][0] + 3, fy + pts[0][1] + 6), (fx + pts[-1][0] + 6, fy + pts[-1][1])], STEEL_D)
        p.rect((fx + 6, fy + 5, fx + 8, fy + 6), WHITE)
    p.ell((262, 60, 272, 68), STEEL_L, OL); p.ell((265, 62, 269, 66), WOOD_L, OL)                         # Ring
    for gx in (236, 264):                                                    # Sektglaeser
        p.ell((gx - 8, 44, gx + 8, 51), GLASS, OL); p.rect((gx - 1, 32, gx + 1, 46), GLASS, OL)
        p.poly([(gx - 7, 9), (gx + 7, 9), (gx + 4, 33), (gx - 4, 33)], GOLD_L, OL); p.ell((gx - 7, 5, gx + 7, 12), GLASS, OL)
        p.ell((gx - 5, 7, gx + 5, 11), GOLD_L); p.line([(gx - 4, 13), (gx - 3, 28)], WHITE)
        for bx, by in ((gx, 16), (gx + 2, 22), (gx - 1, 26)):
            p.rect((bx, by, bx, by), WHITE)
    p.rect((34, 30, 54, 70), FIR_D, OL); p.poly([(34, 30), (40, 18), (48, 18), (54, 30)], FIR_D, OL)      # Sektflasche
    p.rect((40, 6, 48, 20), GOLD, OL); p.line([(42, 8), (42, 18)], GOLD_L); p.rect((35, 42, 53, 58), CREAM); p.rect((35, 47, 53, 49), GOLD)
    p.line([(37, 31), (37, 68)], FIR); p.ell((34, 66, 54, 74), FIR_D); p.arc((34, 66, 54, 74), 0, 180, OL)
    return im


BACKGROUNDS = {"bg-parkplatz": bg_parkplatz, "bg-silvester": bg_silvester, "bg-blei": bg_blei}


if __name__ == "__main__":
    # ponytail: Bauen und Selbsttest kommen aus xmas_quest.py und lesen dessen Modul-Tabellen; hier werden sie auf die
    # v19-Tabellen umgehaengt, statt beides zu kopieren. Kommt eine dritte Runde dazu, die Tabellen als Parameter geben.
    X.FIGURES, X.OBJECTS, X.HAT, X.BACKGROUNDS = FIGURES, OBJECTS, HAT, BACKGROUNDS
    X.build(set(a.removesuffix(".png") for a in sys.argv[1:]))
    sys.exit(0 if X.selftest() else 1)
