"""v18 Weihnachten: alle Quest-Grafiken des Weihnachtsupdates als PIL-Pixelart von Hand (Muster moshe.py / v13.py,
Farben, Kontur und Helfer von dort): 11 Figuren und 26 Objekte (64x64, transparent, 1-px Flaschengruen-Kontur),
die Muetze x-muetze (96x64) und 6 Kulissen (Raster 320x180, NEAREST x4 -> 1280x720). Kein Bildmodell.
Nirgends Text (ausser dem gewollten Bitcoin-Zeichen auf q-btc-sign), keine Logos, keine religioesen Symbole.
Aufruf: python -B art/xmas_quest.py            (baut alles neu, danach Selbsttest ueber alle Dateien)
        python -B art/xmas_quest.py q-gift ...  (baut nur die genannten, Selbsttest trotzdem ueber alle)"""
import random
import sys
from PIL import Image, ImageDraw
from moshe import (P, OL, OUT, canvas, outlined, save, SKIN, SKIN_D, BEARD, BEARD_D, SUIT, SUIT_L, SUIT_D, SILVER,
                   SILVER_L, SILVER_D, WHITE, BLUE, GOLD, GOLD_D, GOLD_L, NAVY, NAVY_L, NAVY_D, CREAM, CREAM_D, INK,
                   GREY, GREY_L, RED, RED_L, RED_D, TIE_L, TEAL, GREEN, AMBER, EYE, MOUTH, BURG, TAN, TAN_D, TAN_L, ROPE,
                   TRUNK)

SNOW, SNOW_D, SNOW_DD = (240, 246, 252, 255), (198, 214, 240, 255), (150, 172, 214, 255)
FIR, FIR_D, FIR_L = (34, 120, 66, 255), (18, 84, 52, 255), (88, 168, 92, 255)
WOOD, WOOD_D, WOOD_L = TRUNK, (88, 58, 32, 255), (172, 128, 74, 255)
NOSE, BLUSH, TONGUE = (226, 70, 60, 255), (240, 150, 136, 255), (236, 120, 130, 255)
HIVIS, HIVIS_D = (222, 236, 56, 255), (164, 184, 32, 255)
WINE, WINE_L = (140, 24, 48, 255), (196, 52, 76, 255)
ORANGE, ORANGE_D = (238, 130, 40, 255), (184, 88, 24, 255)
PURPLE, PURPLE_D, PURPLE_L = (150, 100, 180, 255), (106, 66, 136, 255), (196, 156, 220, 255)
PERM, PERM_D = (208, 200, 226, 255), (160, 150, 190, 255)
GLASS, GLASS_D, DARKWIN = (150, 200, 230, 255), (70, 110, 160, 255), (26, 30, 44, 255)
TEAL_D, GREEN_D, GREEN_L = (30, 150, 140, 255), (34, 124, 62, 255), (130, 226, 146, 255)
HAIR, HAIR_D = (70, 46, 30, 255), (40, 28, 22, 255)
UNI, UNI_D, UNI_L = (44, 54, 92, 255), (28, 34, 62, 255), (78, 90, 134, 255)
SUITG, SUITG_D, SUITG_L = (128, 130, 144, 255), (90, 92, 108, 255), (164, 166, 180, 255)
KITTEL, KITTEL_D = (140, 200, 222, 255), (92, 150, 180, 255)
BEIGE, BEIGE_D, BEIGE_L = (222, 212, 186, 255), (176, 164, 136, 255), (240, 234, 214, 255)
NUG, NUG_D, NUG_L = (214, 150, 62, 255), (160, 100, 36, 255), (244, 196, 104, 255)
STEEL, STEEL_D, STEEL_L = (156, 164, 178, 255), (104, 112, 130, 255), (212, 218, 228, 255)


def pp(im, k=1, ox=0, oy=0):
    return P(ImageDraw.Draw(im), k, ox, oy)


# ---------------------------------------------------------------- Figuren-Baukasten (64 px direkt, Masse wie q-berater)
def legs(p, col, shoe, xs=(24, 34), top=44):
    for x0 in xs:
        p.rect((x0, top, x0 + 5, 55), col, OL)
    p.rect((xs[0] - 2, 54, xs[0] + 6, 57), shoe, OL); p.rect((xs[1] - 1, 54, xs[1] + 7, 57), shoe, OL)


def torso(p, col, w=0, bottom=46, top=25):
    p.poly([(18 - w, top + 4), (26, top), (38, top), (46 + w, top + 4), (47 + w, bottom), (17 - w, bottom)], col, OL)


def arm(p, pts, col, w=5, hand=SKIN):
    """Aermel als dicke Linie mit Kontur, Hand als Kreis am Ende."""
    p.line(pts, OL, w + 2); p.line(pts, col, w)
    if hand:
        x, y = pts[-1]
        p.ell((x - 3, y - 3, x + 3, y + 3), hand, OL)


def head(p, skin=SKIN, eyes=True):
    p.ell((24, 8, 40, 26), skin, OL)
    if eyes:
        for x0 in (27, 35):
            p.rect((x0, 15, x0 + 2, 17), WHITE); p.rect((x0 + 1, 16, x0 + 1, 17), EYE)


def smile(p, y=21):
    p.line([(29, y), (35, y)], MOUTH); p.rect((28, y - 1, 28, y - 1), MOUTH); p.rect((36, y - 1, 36, y - 1), MOUTH)


def grin(p, y=20):
    p.rect((28, y, 36, y + 2), WHITE, OL); p.line([(29, y + 1), (35, y + 1)], GREY_L)


# ---------------------------------------------------------------- Figuren
def nikolaus(im):
    """Darsteller: roter Mantel mit weissem Besatz, weisser Bart, Sack ueber der Schulter, Gloeckchen. Schlichte Muetze."""
    p = pp(im)
    p.ell((5, 20, 27, 47), TAN, OL)                                          # Sack ueber der linken Schulter
    p.line([(9, 30), (11, 42)], TAN_L); p.line([(22, 28), (23, 42)], TAN_D)
    p.poly([(20, 21), (27, 19), (29, 24), (23, 26)], TAN_D, OL)              # Sackhals
    p.rect((23, 51, 30, 57), INK, OL); p.rect((33, 51, 40, 57), INK, OL)     # Stiefel
    torso(p, RED, 2, 51)
    p.line([(18, 31), (18, 49)], RED_L); p.line([(46, 31), (46, 49)], RED_D, 2)
    p.rect((30, 26, 33, 50), BEARD); p.rect((15, 48, 49, 52), BEARD, OL)     # Besatz Mitte und Saum
    p.line([(17, 51), (47, 51)], BEARD_D)
    p.rect((16, 39, 48, 42), INK, OL); p.rect((29, 38, 35, 43), GOLD, OL); p.rect((31, 40, 33, 41), INK)   # Guertel
    arm(p, [(19, 32), (16, 27), (22, 24)], RED, 5); p.rect((20, 26, 24, 28), BEARD)                       # haelt den Sack
    arm(p, [(46, 31), (51, 37)], RED, 5); p.line([(47, 36), (50, 39)], BEARD, 2)                          # Hand mit Glocke
    p.rect((51, 40, 52, 42), GOLD_D); p.poly([(49, 43), (54, 43), (57, 50), (46, 50)], GOLD, OL)
    p.line([(50, 45), (49, 48)], GOLD_L); p.rect((51, 51, 52, 52), GOLD_D)
    p.arc((54, 38, 61, 46), 300, 50, TEAL); p.arc((42, 44, 48, 52), 120, 220, TEAL)                       # klingelt
    head(p)
    p.rect((26, 18, 27, 19), BLUSH); p.rect((37, 18, 38, 19), BLUSH)
    p.poly([(23, 17), (24, 28), (28, 35), (32, 38), (36, 35), (40, 28), (41, 17), (39, 21), (25, 21)], BEARD, OL)   # Vollbart
    for a, b in (((28, 25), (29, 33)), ((32, 25), (32, 36)), ((36, 25), (35, 33))):
        p.line([a, b], BEARD_D)
    p.ell((26, 19, 38, 23), BEARD); p.line([(27, 23), (37, 23)], BEARD_D)    # Schnauzbart
    p.rect((31, 18, 33, 20), NOSE); p.line([(31, 24), (33, 24)], MOUTH)
    p.line([(26, 13), (30, 13)], BEARD); p.line([(34, 13), (38, 13)], BEARD)                              # weisse Brauen
    p.poly([(23, 9), (27, 3), (37, 2), (44, 7), (48, 14), (43, 13), (41, 9)], RED, OL)                    # schlichte rote Muetze
    p.line([(27, 5), (35, 4)], RED_L)
    p.rect((22, 8, 42, 12), BEARD, OL); p.line([(24, 11), (40, 11)], BEARD_D)
    p.ell((43, 12, 49, 18), BEARD, OL)                                       # Bommel


def trinker(im):
    """Gluehwein-Trinker: torkelt breitbeinig, rote Nase, Becher hoch, schiefe Bommelmuetze, Ringelschal."""
    p = pp(im)
    p.poly([(21, 44), (27, 44), (25, 55), (19, 55)], SUIT, OL); p.poly([(33, 44), (39, 44), (44, 55), (38, 55)], SUIT, OL)   # Beine
    p.rect((16, 54, 26, 57), WOOD_D, OL); p.rect((37, 54, 47, 57), WOOD_D, OL)
    arm(p, [(19, 31), (12, 36), (9, 42)], NAVY_L, 5)                         # linker Arm rudert
    torso(p, NAVY_L, 1, 46)
    for y in (33, 38, 43):
        p.line([(19, y), (45, y)], NAVY)                                     # Steppjacke
    p.line([(19, 31), (19, 44)], (78, 100, 170, 255))
    p.rect((22, 24, 42, 29), RED, OL); p.poly([(35, 28), (41, 28), (43, 41), (37, 41)], RED, OL)          # Ringelschal
    for x in (25, 31, 37):
        p.rect((x, 25, x + 1, 28), CREAM)
    for y in (31, 35, 39):
        p.line([(37, y), (41, y)], CREAM)
    arm(p, [(46, 31), (52, 27), (53, 20)], NAVY_L, 5)                        # rechter Arm hebt den Becher
    p.rect((48, 8, 57, 17), CREAM, OL); p.rect((49, 12, 56, 14), RED); p.ell((56, 10, 61, 16), None, OL)   # Becher
    p.rect((49, 7, 56, 8), WINE); p.rect((46, 4, 47, 6), WINE); p.rect((51, 3, 52, 4), WINE)              # schwappt
    head(p, (244, 190, 160, 255), eyes=False)
    p.line([(27, 16), (29, 16)], EYE); p.rect((35, 15, 37, 17), WHITE); p.rect((35, 17, 36, 17), EYE)     # ein Auge zu, eins auf halb
    p.line([(34, 13), (38, 14)], HAIR)
    p.rect((25, 18, 27, 20), BLUSH); p.rect((37, 19, 39, 20), BLUSH)
    p.ell((29, 16, 35, 22), NOSE, RED_D); p.rect((31, 17, 32, 18), RED_L)    # rote Nase
    p.poly([(28, 22), (36, 22), (34, 25), (30, 25)], MOUTH, OL); p.rect((31, 24, 33, 24), TONGUE)
    p.poly([(22, 12), (25, 5), (35, 2), (42, 5), (43, 8)], TEAL_D, OL)       # schiefe Muetze
    p.line([(27, 6), (34, 4)], TEAL)
    p.poly([(21, 10), (42, 5), (44, 9), (22, 14)], CREAM, OL)
    p.ell((40, 2, 47, 8), CREAM, OL)
    for b in ((10, 14, 14, 18), (5, 8, 10, 13), (12, 5, 15, 8)):             # Hicks-Blasen
        p.ell(b, GLASS, GLASS_D)


def security(im):
    """Security: breites Kreuz, Warnweste mit Reflexstreifen, dunkle Kappe, Sonnenbrille, Funkgeraet an der Schulter."""
    p = pp(im)
    legs(p, SUIT_D, INK, (22, 35))
    arm(p, [(17, 31), (14, 37), (15, 43)], SUIT_D, 5)
    torso(p, SUIT_D, 3, 46)
    p.poly([(19, 28), (27, 25), (37, 25), (45, 28), (46, 46), (18, 46)], HIVIS, OL)                       # Warnweste
    p.poly([(28, 25), (36, 25), (32, 33)], SUIT_D, OL)
    p.line([(32, 33), (32, 45)], HIVIS_D)
    p.rect((19, 38, 45, 40), SILVER_L); p.line([(19, 41), (45, 41)], HIVIS_D)
    p.rect((23, 28, 24, 45), SILVER_L); p.rect((40, 28, 41, 45), SILVER_L)
    arm(p, [(48, 31), (51, 38), (47, 30)], SUIT_D, 4)                        # Arm angewinkelt, Funkgeraet
    p.rect((43, 17, 49, 28), INK, OL); p.rect((45, 19, 47, 21), GREY); p.rect((45, 24, 45, 24), RED_L)
    p.rect((47, 7, 48, 16), INK); p.ell((44, 26, 50, 32), SKIN, OL)
    for b in ((51, 12, 55, 18), (53, 9, 59, 21)):
        p.arc(b, 300, 60, TEAL)
    head(p, eyes=False)
    p.rect((26, 14, 31, 17), INK); p.rect((33, 14, 38, 17), INK); p.line([(26, 14), (38, 14)], INK)       # Sonnenbrille
    p.rect((27, 15, 28, 15), GREY); p.rect((34, 15, 35, 15), GREY)
    p.line([(29, 22), (35, 22)], MOUTH); p.line([(27, 24), (37, 24)], SKIN_D)
    p.poly([(24, 12), (25, 6), (39, 6), (40, 12)], INK, OL); p.poly([(23, 11), (43, 11), (44, 13), (23, 13)], SUIT, OL)   # Kappe
    p.line([(27, 8), (37, 8)], GREY)


def budenmann(im):
    """Budenbesitzer: rund, gruener Pulli, cremefarbene Schuerze, Schnauzbart, Wollmuetze, Kelle erhoben."""
    p = pp(im)
    legs(p, WOOD_D, INK, (23, 35), 46)
    arm(p, [(17, 31), (12, 37), (18, 41)], FIR, 5)                           # Hand in die Huefte
    torso(p, FIR, 3, 48)
    p.line([(17, 31), (16, 46)], FIR_L)
    p.rect((26, 28, 38, 35), CREAM, OL); p.poly([(20, 34), (44, 34), (46, 51), (18, 51)], CREAM, OL)      # Schuerze
    p.line([(26, 28), (24, 25)], CREAM_D); p.line([(38, 28), (40, 25)], CREAM_D)
    p.rect((27, 40, 37, 46), None, CREAM_D); p.rect((40, 37, 42, 39), WINE_L); p.rect((23, 45, 24, 46), WINE_L)   # Tasche, Flecken
    arm(p, [(47, 31), (52, 28), (53, 22)], FIR, 5)                           # Kelle hoch
    p.line([(53, 20), (55, 9)], OL, 4); p.line([(53, 20), (55, 9)], STEEL_L, 2)
    p.ell((49, 2, 60, 11), STEEL, OL); p.ell((51, 4, 58, 8), WINE, OL); p.rect((53, 5, 54, 5), WINE_L)
    p.rect((50, 13, 50, 14), WINE); p.rect((48, 17, 48, 18), WINE)           # tropft
    head(p)
    p.rect((25, 18, 26, 19), BLUSH); p.rect((38, 18, 39, 19), BLUSH)
    p.line([(26, 13), (30, 13)], HAIR, 2); p.line([(34, 13), (38, 13)], HAIR, 2)
    p.rect((31, 18, 33, 20), SKIN_D)
    p.poly([(25, 21), (31, 20), (33, 20), (39, 21), (38, 24), (33, 22), (31, 22), (26, 24)], HAIR, OL)    # Schnauzbart
    p.line([(30, 24), (34, 24)], MOUTH)
    p.d.chord((23, 5, 41, 21), 180, 360, fill=BURG, outline=OL)                                        # Wollmuetze
    p.rect((22, 10, 42, 13), CREAM, OL); p.ell((29, 2, 35, 7), CREAM, OL)
    for x in (25, 29, 33, 37):
        p.line([(x, 11), (x, 12)], CREAM_D)
    p.line([(27, 7), (30, 6)], RED_L)


def tante(im):
    """Tante: Dauerwelle, Goldbrille, lila Kleid mit Punkten, Handtasche am Arm, Kaffeetasse mit Untertasse."""
    p = pp(im)
    p.rect((26, 50, 29, 55), SKIN_D, OL); p.rect((35, 50, 38, 55), SKIN_D, OL)
    p.rect((24, 55, 30, 58), BURG, OL); p.rect((34, 55, 40, 58), BURG, OL)
    p.poly([(19, 30), (26, 25), (38, 25), (45, 30), (49, 51), (15, 51)], PURPLE, OL)                      # Kleid
    for x, y in ((22, 34), (28, 38), (36, 36), (42, 40), (20, 44), (30, 46), (38, 45), (25, 41), (44, 47), (34, 41)):
        p.rect((x, y, x + 1, y + 1), PURPLE_L)
    p.line([(46, 33), (47, 50)], PURPLE_D)
    p.poly([(27, 25), (37, 25), (35, 30), (32, 28), (29, 30)], WHITE, OL); p.rect((31, 30, 33, 32), GOLD, OL)   # Kragen, Brosche
    p.arc((7, 30, 19, 44), 180, 360, OL, 2)                                  # Henkel
    arm(p, [(20, 31), (15, 36), (13, 37)], PURPLE, 5)
    p.poly([(5, 39), (21, 39), (23, 53), (3, 53)], RED, OL); p.line([(6, 42), (20, 42)], RED_D)           # Handtasche
    p.rect((11, 40, 15, 43), GOLD, OL); p.line([(6, 45), (5, 51)], RED_L)
    arm(p, [(45, 31), (48, 36), (47, 41)], PURPLE, 5)
    p.ell((41, 37, 58, 42), WHITE, OL)                                       # Untertasse, Tasse
    p.rect((45, 30, 53, 38), WHITE, OL); p.line([(46, 31), (52, 31)], WOOD_D); p.ell((52, 31, 58, 37), None, OL)
    p.line([(47, 27), (48, 25), (47, 23)], SNOW); p.line([(51, 27), (52, 25), (51, 22)], SNOW)
    for b in ((19, 9, 28, 19), (21, 3, 31, 12), (28, 2, 37, 10), (34, 3, 44, 12), (37, 9, 46, 19), (20, 15, 26, 23), (39, 15, 45, 23)):
        p.ell(b, PERM, OL)                                                   # Dauerwelle
    p.rect((24, 8, 41, 18), PERM)
    p.ell((24, 9, 40, 27), SKIN, OL)
    for b in ((25, 7, 31, 13), (30, 6, 36, 12), (35, 7, 41, 13)):
        p.ell(b, PERM, PERM_D)
    for x, y in ((23, 6), (30, 4), (38, 6), (42, 12), (21, 13)):
        p.arc((x, y, x + 4, y + 4), 180, 30, PERM_D)
    for x0 in (26, 34):                                                      # Goldbrille
        p.rect((x0, 15, x0 + 4, 19), WHITE, GOLD_D); p.rect((x0 + 2, 17, x0 + 2, 18), EYE)
    p.line([(31, 16), (33, 16)], GOLD_D)
    p.rect((25, 21, 26, 21), BLUSH); p.rect((38, 21, 39, 21), BLUSH)
    p.rect((30, 22, 34, 23), RED); p.rect((31, 22, 33, 22), RED_L)           # Lippenstift
    p.rect((23, 20, 23, 21), TEAL); p.rect((41, 20, 41, 21), TEAL)


def kollege(im):
    """Kollege auf der Betriebsfeier: blauer Anzug, schiefe Krawatte, Partyhuetchen, Sektglas hoch, lacht."""
    p = pp(im)
    legs(p, NAVY_L, INK)
    arm(p, [(18, 31), (15, 37), (18, 42)], NAVY_L, 5)
    torso(p, NAVY_L)
    p.line([(20, 31), (20, 45)], (78, 100, 170, 255))
    p.poly([(26, 25), (31, 25), (29, 37), (25, 33)], NAVY, OL); p.poly([(33, 25), (38, 25), (39, 33), (35, 37)], NAVY, OL)
    p.poly([(30, 25), (34, 25), (32, 33)], WHITE)
    p.poly([(31, 28), (34, 29), (37, 39), (34, 42), (31, 38)], RED, OL); p.line([(33, 31), (35, 38)], RED_L)   # Krawatte haengt schief
    arm(p, [(46, 31), (52, 28), (53, 23)], NAVY_L, 5)
    p.poly([(49, 5), (58, 5), (56, 15), (51, 15)], GOLD_L, OL); p.rect((50, 6, 57, 7), WHITE)             # Sektglas
    p.rect((53, 16, 54, 19), GLASS, OL); p.rect((53, 9, 53, 9), WHITE); p.rect((55, 12, 55, 12), WHITE)
    for x, y in ((52, 2), (56, 3), (60, 8)):
        p.rect((x, y, x, y), GOLD_L)
    head(p)
    p.poly([(24, 15), (25, 9), (32, 7), (40, 9), (40, 15), (37, 11), (30, 11)], HAIR, OL)
    p.rect((25, 19, 26, 20), BLUSH); p.rect((38, 19, 39, 20), BLUSH)
    p.poly([(28, 20), (36, 20), (35, 24), (29, 24)], MOUTH, OL); p.line([(29, 21), (35, 21)], WHITE); p.rect((31, 23, 33, 23), TONGUE)
    p.poly([(26, 10), (35, 2), (37, 9)], GOLD, OL)                           # Partyhuetchen
    p.line([(29, 9), (33, 5)], TEAL, 2); p.line([(33, 9), (35, 6)], RED)
    p.ell((33, 2, 38, 6), RED, OL)
    p.line([(26, 11), (24, 20)], GREY_L)


def chef(im):
    """Abteilungsleiter: grauer Anzug mit Bauch, Krawatte, Halbglatze, Brille, Redekarten in der Hand, Zeigefinger hoch."""
    p = pp(im)
    legs(p, SUITG_D, INK, (23, 35), 46)
    arm(p, [(17, 31), (12, 30), (10, 24)], SUITG, 5)                         # Zeigefinger
    p.rect((9, 15, 11, 21), SKIN, OL)
    torso(p, SUITG, 3, 48)
    p.line([(18, 32), (17, 46)], SUITG_L); p.line([(47, 32), (48, 46)], SUITG_D, 2)
    p.poly([(26, 25), (31, 25), (28, 40), (24, 34)], SUITG_D, OL); p.poly([(33, 25), (38, 25), (40, 34), (36, 40)], SUITG_D, OL)
    p.poly([(30, 25), (34, 25), (32, 34)], WHITE)
    p.poly([(31, 28), (33, 28), (35, 42), (32, 45), (29, 42)], BURG, OL); p.line([(32, 30), (32, 42)], TIE_L)
    p.rect((30, 46, 34, 47), GOLD_D)
    arm(p, [(47, 31), (50, 37), (46, 40)], SUITG, 5)
    for i, dx in enumerate((6, 3, 0)):                                       # Redekarten, aufgefaechert
        p.poly([(38 + dx, 27 - i), (47 + dx, 29 - i), (45 + dx, 40), (36 + dx, 38)], (CREAM_D, CREAM, WHITE)[i], OL)
    p.line([(39, 31), (44, 32)], GREY); p.line([(39, 34), (43, 35)], GREY)
    p.ell((41, 37, 47, 43), SKIN, OL)
    head(p, eyes=False)
    p.ell((21, 12, 27, 21), GREY_L, OL); p.ell((37, 12, 43, 21), GREY_L, OL)                              # Haarkranz
    p.ell((24, 8, 40, 26), SKIN, OL); p.line([(28, 10), (33, 9)], WHITE)     # Glatze glaenzt
    p.line([(25, 13), (30, 15)], HAIR_D, 2); p.line([(39, 13), (34, 15)], HAIR_D, 2)                      # strenge Brauen
    for x0 in (26, 34):
        p.rect((x0, 15, x0 + 4, 19), WHITE, INK); p.rect((x0 + 2, 17, x0 + 2, 18), EYE)
    p.line([(31, 16), (33, 16)], INK)
    p.line([(29, 23), (35, 23)], MOUTH); p.rect((28, 24, 28, 24), MOUTH); p.rect((36, 24, 36, 24), MOUTH)   # Mundwinkel nach unten
    p.arc((26, 20, 38, 27), 30, 150, SKIN_D)


def wachmann(im):
    """Wachmann: dunkle Uniform ohne Abzeichen, Schirmmuetze, Schnauzbart, Taschenlampe mit Lichtkegel."""
    p0 = pp(im); p = pp(im, 1, 5, 0)
    p0.poly([(15, 37), (2, 29), (2, 51), (15, 43)], GOLD_L)                  # Lichtkegel
    p0.poly([(15, 38), (5, 34), (5, 46), (15, 42)], WHITE)
    legs(p, UNI, INK, (23, 35))
    torso(p, UNI, 2, 46)
    p.line([(19, 31), (19, 45)], UNI_L); p.line([(32, 26), (32, 39)], UNI_D)
    p.poly([(27, 25), (32, 29), (37, 25)], UNI_D, OL)
    for x0 in (22, 36):
        p.rect((x0, 31, x0 + 5, 35), None, UNI_D); p.rect((x0 + 2, 33, x0 + 3, 33), UNI_L)                # Brusttaschen
    p.rect((16, 40, 48, 43), INK, OL); p.rect((30, 40, 34, 43), SILVER, OL)  # Koppel
    arm(p, [(47, 31), (50, 37), (48, 42)], UNI, 5)
    arm(p, [(17, 31), (15, 36), (16, 40)], UNI, 5)
    p0.rect((13, 37, 22, 43), INK, OL); p0.rect((13, 36, 15, 44), STEEL, OL); p0.rect((18, 39, 20, 39), GREY)   # Taschenlampe
    p.ell((14, 39, 20, 45), SKIN, OL)
    head(p)
    p.line([(26, 13), (30, 14)], HAIR_D); p.line([(38, 13), (34, 14)], HAIR_D)
    p.poly([(26, 20), (38, 20), (39, 23), (34, 22), (30, 22), (25, 23)], GREY_L, OL)                      # Schnauzbart
    p.line([(30, 24), (34, 24)], MOUTH)
    p.poly([(22, 10), (24, 3), (40, 3), (42, 10)], UNI, OL); p.line([(26, 5), (38, 5)], UNI_L)            # Schirmmuetze, kein Abzeichen
    p.rect((22, 9, 42, 11), INK, OL); p.poly([(24, 12), (40, 12), (38, 14), (26, 14)], INK, OL)
    p.line([(27, 13), (33, 13)], GREY)


def putzkraft(im):
    """Putzkraft: hellblauer Kittel, Kopftuch, gelbe Handschuhe, Wischmopp, Eimer mit Schaum."""
    p = pp(im)
    p.poly([(4, 45), (20, 45), (18, 58), (6, 58)], TEAL, OL); p.line([(7, 48), (8, 56)], WHITE)           # Eimer
    p.line([(5, 49), (19, 49)], TEAL_D); p.arc((5, 36, 19, 52), 180, 360, STEEL_D)
    for b in ((5, 41, 10, 46), (9, 39, 15, 45), (14, 41, 19, 46)):
        p.ell(b, WHITE, GLASS)
    legs(p, SUIT, WHITE, (25, 34), 48)
    arm(p, [(18, 31), (15, 36), (15, 40)], KITTEL, 5, GOLD)
    torso(p, KITTEL, 1, 50)
    p.line([(32, 27), (32, 49)], KITTEL_D)
    for y in (31, 36, 41, 46):
        p.rect((33, y, 34, y + 1), WHITE)
    p.rect((21, 39, 27, 45), None, KITTEL_D); p.rect((38, 39, 44, 45), None, KITTEL_D)
    p.poly([(27, 25), (32, 30), (37, 25)], SKIN, OL)
    p.line([(52, 4), (52, 52)], OL, 4); p.line([(52, 4), (52, 52)], WOOD_L, 2)                            # Stiel
    arm(p, [(46, 31), (50, 33), (52, 30)], KITTEL, 5, GOLD)
    p.poly([(46, 50), (58, 50), (61, 59), (43, 59)], GREY_L, OL)                                          # Mopp
    for x in (47, 50, 53, 56):
        p.line([(x, 52), (x - 1 + (x > 52) * 2, 58)], GREY)
    p.rect((47, 48, 57, 51), BLUE, OL)
    head(p)
    p.rect((25, 18, 26, 19), BLUSH); p.rect((38, 18, 39, 19), BLUSH)
    smile(p)
    p.line([(26, 13), (30, 13)], HAIR); p.line([(34, 13), (38, 13)], HAIR)
    p.poly([(23, 14), (24, 7), (32, 4), (40, 7), (41, 14), (36, 11), (28, 11)], RED, OL)                  # Kopftuch
    for x, y in ((27, 8), (32, 6), (37, 8), (30, 9), (35, 10)):
        p.rect((x, y, x, y), WHITE)
    p.poly([(40, 10), (45, 8), (46, 13), (42, 14)], RED, OL)                 # Knoten
    p.line([(26, 12), (25, 15)], HAIR)


def berater_xmas(im):
    """Wie q-berater (Headset, gegeltes Haar, Verkaeufer-Grinsen, Tablet), aber im Weihnachtspulli mit Zickzack."""
    p = pp(im)
    for x0 in (24, 34):
        p.rect((x0, 44, x0 + 5, 55), SILVER_D, OL)
    p.rect((22, 54, 30, 57), INK, OL); p.rect((33, 54, 41, 57), INK, OL)
    p.poly([(18, 29), (26, 25), (38, 25), (46, 29), (47, 46), (17, 46)], RED, OL)                          # Pulli
    p.poly([(18, 29), (23, 30), (24, 42), (19, 43)], RED, OL); p.poly([(46, 29), (41, 30), (40, 42), (45, 43)], RED, OL)
    px = im.load()
    for x in range(18, 47):                                                  # Zickzack in Weiss, Gruen, Gold
        for y0, col in ((28, WHITE), (31, GREEN), (34, GOLD)):
            y = y0 + abs((x % 4) - 2)
            if px[x, y] == RED:
                px[x, y] = col; px[x, y + 1] = col if px[x, y + 1] == RED else px[x, y + 1]
    p.poly([(28, 25), (36, 25), (32, 28)], WHITE, OL)                        # Kragen
    p.rect((19, 40, 23, 42), GREEN); p.rect((41, 40, 45, 42), GREEN)         # Buendchen
    p.rect((18, 44, 46, 45), GREEN)
    p.rect((25, 37, 39, 47), INK, OL); p.rect((27, 39, 37, 45), (120, 200, 230, 255))                      # Tablet
    p.line([(29, 41), (35, 41)], WHITE); p.line([(29, 43), (33, 43)], WHITE)
    p.ell((21, 40, 26, 45), SKIN, OL); p.ell((38, 40, 43, 45), SKIN, OL)
    p.ell((24, 8, 40, 26), SKIN, OL)
    p.poly([(24, 14), (26, 8), (34, 6), (40, 10), (40, 14), (36, 11), (28, 12)], HAIR, OL)
    for x0 in (27, 35):
        p.rect((x0, 15, x0 + 2, 17), WHITE); p.rect((x0 + 1, 16, x0 + 1, 17), EYE)
    grin(p)
    p.arc((23, 5, 41, 23), 180, 360, GREY_L, 2)                              # Headset
    p.rect((22, 15, 25, 19), GREY_L, OL)
    p.line([(24, 19), (27, 23)], INK); p.ell((26, 22, 29, 25), INK, OL)


def trollkid(im):
    """Freches Kind passend zu q-kids: gruene Kapuze auf, Zunge raus, Controller fest in beiden Haenden."""
    p = pp(im)
    p.rect((25, 49, 30, 56), BLUE, OL); p.rect((34, 49, 39, 56), BLUE, OL)
    p.rect((22, 55, 31, 59), WHITE, OL); p.rect((33, 55, 42, 59), WHITE, OL); p.line([(23, 58), (30, 58)], RED); p.line([(34, 58), (41, 58)], RED)
    p.poly([(19, 37), (26, 32), (38, 32), (45, 37), (46, 51), (18, 51)], GREEN, OL)                        # Hoodie
    p.line([(20, 38), (20, 50)], GREEN_L); p.line([(44, 39), (45, 50)], GREEN_D)
    p.poly([(24, 47), (40, 47), (42, 51), (22, 51)], GREEN_D)                # Bauchtasche
    p.poly([(18, 37), (23, 36), (26, 44), (21, 47)], GREEN, OL); p.poly([(46, 37), (41, 36), (38, 44), (43, 47)], GREEN, OL)   # Aermel
    p.ell((19, 5, 45, 35), GREEN, OL); p.arc((20, 6, 44, 34), 200, 290, GREEN_L)                           # Kapuze
    p.ell((23, 10, 41, 32), GREEN_D, OL)
    p.ell((24, 12, 40, 32), SKIN, OL)
    p.poly([(25, 19), (26, 13), (33, 11), (39, 14), (39, 18), (34, 15), (30, 17)], HAIR, OL)               # Pony
    p.line([(26, 19), (30, 20)], HAIR_D); p.line([(38, 18), (34, 20)], HAIR_D)                             # freche Brauen
    for x0 in (27, 34):
        p.rect((x0, 21, x0 + 3, 24), WHITE); p.rect((x0 + 2, 22, x0 + 2, 24), EYE)
    for x, y in ((26, 26), (28, 27), (37, 26), (39, 27)):
        p.rect((x, y, x, y), SKIN_D)                                         # Sommersprossen
    p.rect((28, 26, 36, 28), WHITE, OL)                                      # breites Grinsen, Zunge raus
    p.rect((31, 28, 34, 30), (250, 110, 140, 255)); p.rect((32, 28, 32, 29), RED_L)
    p.line([(29, 33), (28, 38)], WHITE); p.line([(35, 33), (36, 38)], WHITE)                               # Kordeln
    PAD, PAD_L = (60, 62, 80, 255), (104, 108, 132, 255)
    p.poly([(22, 39), (42, 39), (45, 47), (40, 49), (37, 45), (27, 45), (24, 49), (19, 47)], PAD, OL)      # Controller
    p.line([(24, 40), (40, 40)], PAD_L)
    p.rect((25, 41, 27, 43), INK); p.rect((37, 41, 38, 42), RED_L); p.rect((39, 43, 40, 44), TEAL)
    p.rect((31, 42, 33, 42), PAD_L)
    p.ell((17, 41, 23, 47), SKIN, OL); p.ell((41, 41, 47, 47), SKIN, OL)


FIGURES = {"q-trinker": trinker, "q-security": security, "q-nikolaus": nikolaus, "q-budenmann": budenmann, "q-tante": tante,
           "q-kollege": kollege, "q-chef": chef, "q-wachmann": wachmann, "q-putzkraft": putzkraft,
           "q-berater-xmas": berater_xmas, "q-trollkid": trollkid}


# ---------------------------------------------------------------- Objekte (64 px direkt)
def gift(im):
    p = pp(im)
    p.rect((11, 30, 52, 58), RED, OL)                                        # Schachtel
    p.rect((44, 31, 51, 57), RED_D); p.line([(13, 32), (13, 56)], RED_L)
    p.rect((8, 21, 55, 31), RED, OL); p.line([(10, 23), (53, 23)], RED_L); p.line([(10, 30), (53, 30)], RED_D)   # Deckel
    p.rect((28, 22, 35, 57), GOLD); p.line([(28, 22), (28, 57)], GOLD_L); p.line([(35, 22), (35, 57)], GOLD_D)   # Band
    p.line([(9, 31), (54, 31)], OL)
    p.rect((12, 42, 51, 46), GOLD); p.line([(12, 46), (51, 46)], GOLD_D)
    p.ell((13, 7, 31, 22), GOLD, OL); p.ell((32, 7, 50, 22), GOLD, OL)       # Schleife
    p.ell((18, 11, 27, 18), GOLD_D, OL); p.ell((36, 11, 45, 18), GOLD_D, OL)
    p.poly([(27, 19), (19, 27), (24, 28)], GOLD, OL); p.poly([(36, 19), (44, 27), (39, 28)], GOLD, OL)
    p.rect((27, 12, 36, 22), GOLD, OL); p.rect((29, 14, 31, 16), GOLD_L)     # Knoten
    for x, y in ((5, 12), (58, 10), (4, 40), (59, 44)):
        p.rect((x, y, x, y), GOLD_L)


OBJECTS = {"q-gift": gift}
HAT = {}


# ---------------------------------------------------------------- Kulissen-Helfer (320x180)
def grad(p, y0, y1, c0, c1, x0=0, x1=319, bands=0):
    """Senkrechter Verlauf, auf Wunsch in Stufen (chunky)."""
    n = y1 - y0
    for y in range(y0, y1 + 1):
        t = (y - y0) / max(n, 1)
        if bands:
            t = int(t * bands) / bands
        p.line([(x0, y), (x1, y)], tuple(int(c0[i] + (c1[i] - c0[i]) * t) for i in range(3)) + (255,))


def dither(im, box, col, ell=True, odd=0):
    """Schachbrett-Dither in einer Ellipse oder Box: Lichtschein, Dampf, Schatten."""
    px = im.load(); x0, y0, x1, y1 = box
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, max((x1 - x0) / 2, 1), max((y1 - y0) / 2, 1)
    for y in range(max(y0, 0), min(y1, im.height - 1) + 1):
        for x in range(max(x0, 0), min(x1, im.width - 1) + 1):
            if (x + y) % 2 == odd and (not ell or ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1):
                px[x, y] = col


def flakes(p, rnd, n, box, col=SNOW):
    for _ in range(n):
        x, y = rnd.randint(box[0], box[2]), rnd.randint(box[1], box[3])
        p.rect((x, y, x, y), col)


def lightchain(p, a, b, sag, i0=0, step=6):
    """Lichterkette: durchhaengendes Kabel, bunte Birnchen."""
    cols = (GOLD_L, RED_L, TEAL, GREEN_L)
    pts = []
    for i in range(0, 41):
        t = i / 40
        pts.append((round(a[0] + (b[0] - a[0]) * t), round(a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t))))
    p.line(pts, OL)
    for i in range(2, 40, max(1, round(40 * step / max(abs(b[0] - a[0]), 1)))):
        x, y = pts[i]
        p.rect((x, y + 1, x + 1, y + 2), cols[(i0 + i) % 4])


def fir(p, cx, base, top, w, lights=True, rnd=None, snow=True):
    """Tannenbaum aus Etagen, Schnee auf den Kanten, bunte Lichter."""
    n = 5; h = base - top
    for i in range(n):
        y0 = top + h * i // (n + 1); y1 = top + h * (i + 2) // (n + 1); hw = w * (i + 2) // (n + 1) // 2
        p.poly([(cx, y0), (cx + hw, y1), (cx - hw, y1)], FIR, OL)
        p.poly([(cx, y0 + 3), (cx + hw - 4, y1 - 1), (cx + 2, y1 - 1)], FIR_D)
        p.line([(cx - 1, y0 + 4), (cx - hw + 5, y1 - 2)], FIR_L)
        if snow:
            p.line([(cx - hw + 2, y1 - 1), (cx - hw // 3, y1 - 1)], SNOW, 2); p.line([(cx + hw // 3, y1 - 1), (cx + hw - 3, y1 - 1)], SNOW_D, 2)
    if lights:
        for k in range(w * h // 110):
            y = rnd.randint(top + 8, base - 3); hw = max(2, int(w / 2 * (y - top) / h) - 3)
            x = cx + rnd.randint(-hw, hw)
            p.rect((x, y, x + 1, y + 1), (GOLD_L, RED_L, TEAL, GOLD, WHITE)[k % 5])


def stall(p, x0, base, w, h, col, col_d, items=0):
    """Marktbude: gestreiftes Dach mit Schnee, Lichtschein innen, Holztresen."""
    top = base - h; rh = h * 3 // 10; ch = h * 3 // 10                      # Dachhoehe, Tresenhoehe
    p.rect((x0 + 2, top + rh, x0 + w - 2, base), WOOD_D, OL)                 # Rueckwand
    grad(p, top + rh + 1, base - ch, (255, 214, 120), (236, 150, 60), x0 + 4, x0 + w - 4, 5)   # warmes Licht innen
    for sx in range(x0 + 8, x0 + w - 8, 9):                                  # Regal mit Ware
        p.rect((sx, top + rh + 8, sx + 4, top + rh + 12), (RED, FIR, CREAM, WINE)[(sx + items) % 4], OL)
    p.line([(x0 + 4, top + rh + 13), (x0 + w - 4, top + rh + 13)], WOOD_D)
    p.rect((x0 + 2, top + rh, x0 + 5, base), WOOD, OL); p.rect((x0 + w - 5, top + rh, x0 + w - 2, base), WOOD, OL)   # Pfosten
    p.rect((x0, base - ch, x0 + w, base), WOOD, OL)                          # Tresen
    for sx in range(x0 + 6, x0 + w, 8):
        p.line([(sx, base - ch + 4), (sx, base - 1)], WOOD_D)
    p.rect((x0 - 1, base - ch - 2, x0 + w + 1, base - ch + 1), WOOD_L, OL)
    for i, sx in enumerate(range(x0 + 7, x0 + w - 8, 11)):                   # Becher und Toepfe auf dem Tresen
        if (i + items) % 3 == 0:
            p.rect((sx, base - ch - 9, sx + 7, base - ch - 3), STEEL, OL); p.line([(sx + 1, base - ch - 8), (sx + 1, base - ch - 4)], STEEL_L)
        else:
            p.rect((sx, base - ch - 6, sx + 3, base - ch - 3), (CREAM, RED)[i % 2], OL)
    n = max(4, w // 9)                                                       # gestreiftes Dach
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        xa, xb = x0 + 6 + (w - 12) * t0, x0 + 6 + (w - 12) * t1
        xc, xd = x0 - 3 + (w + 6) * t0, x0 - 3 + (w + 6) * t1
        p.poly([(round(xa), top), (round(xb), top), (round(xd), top + rh), (round(xc), top + rh)], col if i % 2 == 0 else CREAM)
    p.poly([(x0 + 6, top), (x0 + w - 6, top), (x0 + w + 3, top + rh), (x0 - 3, top + rh)], None, OL)
    for i, sx in enumerate(range(x0 - 3, x0 + w + 2, 6)):                    # Volant
        p.ell((sx, top + rh - 2, sx + 6, top + rh + 5), col_d if i % 2 == 0 else CREAM_D, OL)
    p.rect((x0 - 3, top + rh - 3, x0 + w + 3, top + rh), col_d, OL)
    for sx in range(x0 + 4, x0 + w - 8, 7):                                  # Schnee auf dem Dach
        p.ell((sx, top - 5, sx + 10, top + 3), SNOW)
    p.line([(x0 + 6, top + 3), (x0 + w - 6, top + 3)], SNOW_D)
    p.line([(x0 + 5, top - 2), (x0 + 5, top + 2)], OL); p.line([(x0 + w - 5, top - 2), (x0 + w - 5, top + 2)], OL)


def bg_markt():
    """Weihnachtsmarkt Worringen am Abend. Mitte (Handy-Ausschnitt x 119-201): grosser Baum, Kirchturm ohne Kreuz."""
    im = canvas(320, 180); d = ImageDraw.Draw(im); p = P(d); rnd = random.Random(18)
    grad(p, 0, 70, (16, 22, 58), (62, 58, 116), bands=9); grad(p, 71, 118, (62, 58, 116), (226, 140, 96), bands=8)   # Abendhimmel
    flakes(p, rnd, 40, (0, 0, 319, 60), (200, 210, 240, 255))                # Sterne
    p.ell((262, 12, 282, 32), (250, 240, 200, 255)); p.ell((256, 9, 276, 29), (22, 29, 68, 255))                    # Mondsichel
    HOUSE, HOUSE_D = (44, 46, 88, 255), (30, 32, 66, 255)
    for x0, w, h in ((0, 34, 66), (30, 28, 80), (56, 40, 60), (196, 30, 62), (222, 36, 74), (254, 30, 84), (280, 40, 64)):   # Haeuserzeile
        p.rect((x0, 118 - h, x0 + w, 118), HOUSE)
        p.poly([(x0 - 2, 118 - h), (x0 + w // 2, 118 - h - 14), (x0 + w + 2, 118 - h)], HOUSE_D)
        p.line([(x0 - 2, 118 - h), (x0 + w // 2, 118 - h - 14), (x0 + w + 2, 118 - h)], SNOW_D, 2)
        for wy in range(118 - h + 5, 112, 10):
            for wx in range(x0 + 4, x0 + w - 5, 9):
                p.rect((wx, wy, wx + 3, wy + 4), AMBER if (wx + wy) % 3 else HOUSE_D)
    CH, CH_D = (70, 70, 112, 255), (48, 48, 86, 255)                         # Kirche: Schiff und Turm, Spitze nur mit Knauf
    p.rect((66, 62, 112, 118), CH); p.poly([(64, 62), (88, 44), (112, 62)], CH_D); p.line([(64, 62), (88, 44)], SNOW_D, 2)
    for wx in (72, 84, 96):
        p.rect((wx, 94, wx + 4, 108), AMBER); p.ell((wx, 91, wx + 4, 97), AMBER)
    p.rect((108, 44, 128, 118), CH); p.rect((124, 44, 128, 118), CH_D)
    p.poly([(105, 46), (118, 12), (131, 46)], CH_D); p.line([(106, 45), (118, 13)], SNOW_D, 2); p.line([(105, 46), (131, 46)], SNOW, 2)
    p.ell((116, 8, 120, 12), GOLD_D)                                         # Knauf, kein Kreuz
    p.ell((112, 52, 124, 64), CREAM, CH_D); p.rect((117, 57, 118, 58), CH_D)                                         # Zifferblatt ohne Ziffern
    p.rect((114, 72, 122, 86), AMBER); p.ell((114, 68, 122, 76), AMBER); p.line([(118, 70), (118, 86)], CH_D)
    grad(p, 118, 179, (226, 234, 250), (176, 194, 232), bands=6)             # Schnee
    dither(im, (-20, 122, 110, 150), (250, 226, 180, 255)); dither(im, (210, 122, 340, 150), (250, 226, 180, 255))   # Lichtschein vor den Buden
    dither(im, (120, 128, 200, 146), (250, 232, 190, 255), odd=1)
    for x0, y0, w in ((20, 160, 70), (150, 168, 90), (240, 156, 60), (96, 150, 40)):                                 # Schneewehen
        p.ell((x0, y0, x0 + w, y0 + 14), SNOW); p.arc((x0, y0, x0 + w, y0 + 14), 20, 160, SNOW_D)
    for i in range(9):                                                       # Fussspuren zum Baum
        x = 150 + (i % 2) * 6 + i; y = 176 - i * 5
        p.rect((x, y, x + 2, y + 1), SNOW_DD)
    stall(p, 86, 124, 48, 50, FIR, FIR_D, 1); stall(p, 186, 124, 48, 50, RED, RED_D, 2)       # hintere Buden
    dither(im, (144, 4, 176, 36), (92, 88, 140, 255))                      # Schein um die Baumspitze
    p.rect((155, 124, 165, 134), WOOD, OL); p.rect((148, 132, 172, 137), WOOD_D, OL)                                  # Stamm im Staender
    fir(p, 160, 128, 24, 66, True, rnd)
    p.poly([(160, 12), (162, 19), (169, 19), (164, 23), (166, 30), (160, 26), (154, 30), (156, 23), (151, 19), (158, 19)], GOLD, OL)   # Stern
    p.rect((159, 19, 161, 22), GOLD_L)
    lightchain(p, (160, 34), (92, 76), 10); lightchain(p, (160, 34), (228, 76), 10, 2)
    stall(p, -10, 146, 92, 80, RED, RED_D, 0); stall(p, 238, 146, 92, 80, FIR, FIR_D, 1)      # vordere Buden
    lightchain(p, (0, 60), (86, 76), 8, 1); lightchain(p, (234, 76), (319, 60), 8, 3)
    for cx in (106, 214):                                                    # Stehtische (Faesser) mit Bechern
        p.rect((cx - 9, 142, cx + 9, 162), WOOD, OL); p.line([(cx - 8, 147), (cx + 8, 147)], STEEL_D); p.line([(cx - 8, 157), (cx + 8, 157)], STEEL_D)
        p.line([(cx - 4, 143), (cx - 4, 161)], WOOD_D); p.line([(cx + 3, 143), (cx + 3, 161)], WOOD_D)
        p.ell((cx - 12, 136, cx + 12, 144), WOOD_L, OL); p.ell((cx - 11, 161, cx + 11, 166), SNOW_D)
        for mx in (cx - 7, cx + 2):
            p.rect((mx, 132, mx + 4, 138), CREAM if mx < cx else RED, OL); p.line([(mx + 1, 129), (mx + 2, 127)], SNOW)
    flakes(p, rnd, 150, (0, 0, 319, 179))                                    # Schneefall
    for _ in range(40):
        x, y = rnd.randint(0, 318), rnd.randint(0, 178); p.rect((x, y, x + 1, y + 1), SNOW)
    return im


BACKGROUNDS = {"bg-markt": bg_markt}


# ---------------------------------------------------------------- Bauen und Selbsttest
def build(names):
    for name, fn in {**FIGURES, **OBJECTS, **HAT}.items():
        if not names or name in names:
            im = canvas(96 if name in HAT else 64, 64); fn(im); save(outlined(im), name + ".png")
    for name, fn in BACKGROUNDS.items():
        if not names or name in names:
            save(fn(), name + ".png", 4, rgb=True)


def selftest():
    """Groesse, Modus, Alpha nur 0/255, Rand frei, geschlossene Flaschengruen-Aussenkontur; Kulissen im 4er-Raster."""
    bad = []
    for name in list(FIGURES) + list(OBJECTS) + list(HAT):
        im = Image.open(OUT / (name + ".png")); w, h = im.size; px = im.load()
        if im.mode != "RGBA" or im.size != ((96, 64) if name in HAT else (64, 64)):
            bad.append((name, "Groesse/Modus", im.size, im.mode)); continue
        if set(im.getchannel("A").getdata()) - {0, 255}:
            bad.append((name, "Alpha nicht nur 0/255"))
        if any(px[x, y][3] for x in range(w) for y in (0, h - 1)) or any(px[x, y][3] for y in range(h) for x in (0, w - 1)):
            bad.append((name, "am Rand angeschnitten"))
        gaps = [(x, y) for y in range(1, h - 1) for x in range(1, w - 1) if px[x, y][3] and px[x, y] != OL
                and not all(px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        if gaps:
            bad.append((name, "Kontur offen", gaps[:5]))
        if sum(1 for v in im.getchannel("A").getdata() if v) < 600:
            bad.append((name, "zu wenig Motiv"))
    for name in BACKGROUNDS:
        im = Image.open(OUT / (name + ".png"))
        if im.mode != "RGB" or im.size != (1280, 720):
            bad.append((name, "Groesse/Modus", im.size, im.mode)); continue
        if im.resize((320, 180), Image.NEAREST).resize((1280, 720), Image.NEAREST).tobytes() != im.tobytes():
            bad.append((name, "nicht im 4er-Raster"))
    n = len(FIGURES) + len(OBJECTS) + len(HAT) + len(BACKGROUNDS)
    print("Selbsttest:", "OK, %d Dateien" % n if not bad else "FEHLER")
    for b in bad:
        print("  ", *b)
    return not bad


if __name__ == "__main__":
    build(set(a.removesuffix(".png") for a in sys.argv[1:]))
    sys.exit(0 if selftest() else 1)
