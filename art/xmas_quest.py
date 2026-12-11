"""v18 Weihnachten: alle Quest-Grafiken des Weihnachtsupdates als PIL-Pixelart von Hand (Muster moshe.py / v13.py,
Farben, Kontur und Helfer von dort): 11 Figuren und 27 Objekte (64x64, transparent, 1-px Flaschengruen-Kontur),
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


def muetze(im):
    """x-muetze 96x64: rote Weihnachtsmuetze, weisser Rand unten flach (liegt auf der Stirnkante eines 64-px-Portraets),
    Zipfel faellt nach rechts, Bommel. Anker: Rand x 16-79 (Mitte x 48), Unterkante der Kontur y 62; darunter nichts."""
    p = pp(im)
    p.poly([(19, 51), (22, 36), (30, 22), (41, 12), (53, 7), (65, 9), (75, 17), (82, 28), (85, 38),
            (78, 37), (73, 28), (66, 23), (69, 34), (74, 44), (77, 51)], RED, OL)
    p.poly([(66, 23), (73, 28), (78, 37), (72, 36), (69, 34)], RED_D)        # Schatten unter dem Zipfel
    p.line([(60, 18), (66, 23)], RED_D); p.line([(66, 23), (69, 34), (74, 44)], RED_D)
    p.line([(71, 40), (75, 49)], RED_D, 2)
    p.line([(25, 36), (32, 24), (42, 15)], RED_L, 2); p.line([(46, 12), (53, 10)], RED_L)                 # Glanz links
    for a, b in (((36, 30), (33, 44)), ((50, 24), (49, 40)), ((60, 30), (62, 44))):
        p.line([a, b], RED_D)                                                # Falten
    p.d.rounded_rectangle((16, 48, 79, 61), radius=5, fill=BEARD, outline=OL)                             # Fellrand
    for x in range(18, 76, 8):
        p.ell((x, 46, x + 9, 54), BEARD)
    p.line([(18, 47), (76, 47)], OL)
    for x in range(18, 76, 8):
        p.arc((x, 45, x + 9, 54), 190, 350, OL)
    for x in range(22, 76, 9):
        p.line([(x, 55), (x + 3, 57)], BEARD_D)
    p.line([(20, 60), (75, 60)], BEARD_D)
    p.ell((78, 34, 92, 48), BEARD, OL); p.arc((80, 36, 90, 46), 20, 140, BEARD_D)                         # Bommel
    p.rect((82, 38, 83, 39), WHITE)


def tanne(im):
    """Geschlagener Baum, liegend im Netz: wie ein umgelegter Tannenbaum aus Etagen, Spitze rechts, Zweigspitzen
    stechen oben und unten durchs Netz, links das Stammende mit heller Schnittflaeche und Jahresringen."""
    p = pp(im)
    p.rect((6, 28, 18, 36), WOOD, OL); p.line([(8, 30), (17, 30)], WOOD_L)
    p.ell((2, 26, 9, 38), WOOD_L, OL); p.ell((4, 29, 7, 35), None, WOOD); p.rect((5, 32, 6, 32), WOOD_D)
    for x0, hh, x1 in ((15, 15, 40), (25, 13, 48), (35, 10, 55), (45, 7, 61)):   # Etagen, zur Spitze hin kleiner
        p.poly([(x0, 32 - hh), (x1, 32), (x0, 32 + hh)], FIR, OL)
        p.poly([(x0 + 1, 33), (x1 - 2, 33), (x0 + 1, 32 + hh - 2)], FIR_D)
        p.line([(x0 + 2, 32 - hh + 4), (x1 - 6, 30)], FIR_L)
    px = im.load()
    for y in range(64):                                                      # Netz: helle Rauten nur auf dem Gruen
        for x in range(15, 64):
            if px[x, y] in (FIR, FIR_D, FIR_L) and ((x + y) % 8 == 0 or (x - y) % 8 == 0):
                px[x, y] = CREAM_D if px[x, y] == FIR_D else CREAM
    for x in (20, 30, 40):                                                   # Kordel ums Netz
        p.line([(x, 34 - (58 - x) // 3), (x, 30 + (58 - x) // 3)], ROPE)


def tanne_steht(im):
    """Stehende Nordmanntanne zum Verkauf: vier volle Etagen mit gezackter Unterkante, ohne Schmuck und ohne Stern,
    Stamm im Holzstaender (Seitenansicht: Brett mit zwei Kloetzen), leeres Preisschildchen an einem Zweig."""
    p = pp(im)
    p.rect((29, 49, 35, 56), WOOD, OL); p.line([(31, 50), (31, 55)], WOOD_L)
    p.rect((17, 55, 47, 58), WOOD_L, OL); p.rect((19, 58, 24, 60), WOOD_D, OL); p.rect((40, 58, 45, 60), WOOD_D, OL)
    for top, bot, hw in ((26, 51, 25), (16, 40, 20), (8, 29, 15), (3, 18, 9)):
        a, b = hw // 3, hw * 2 // 3
        p.poly([(32, top), (32 + hw, bot), (32 + b, bot - 3), (32 + a, bot), (32, bot - 3), (32 - a, bot), (32 - b, bot - 3),
                (32 - hw, bot)], FIR, OL)
        p.poly([(33, top + 4), (32 + hw - 4, bot - 2), (32 + b, bot - 5), (32 + a, bot - 2), (33, bot - 5)], FIR_D)
        p.line([(31, top + 4), (32 - hw + 5, bot - 3)], FIR_L); p.line([(29, top + 8), (32 - b + 2, bot - 5)], FIR_L)
    p.line([(44, 33), (45, 37)], ROPE); p.poly([(42, 37), (49, 37), (49, 45), (42, 45)], CREAM, OL); p.rect((44, 39, 44, 39), ROPE)


def tanne_deko(im):
    """Geschmueckter Baum: drei Etagen, Kugeln in Rot, Gold, Tuerkis, Girlande, Stern (fuenf Zacken)."""
    p = pp(im)
    p.rect((28, 52, 36, 59), WOOD, OL); p.line([(30, 53), (30, 58)], WOOD_L)
    for pts in ([(32, 28), (57, 53), (7, 53)], [(32, 17), (51, 39), (13, 39)], [(32, 8), (45, 25), (19, 25)]):
        p.poly(pts, FIR, OL)
        (ax, ay), (bx, by), _ = pts
        p.poly([(ax, ay + 4), (bx - 5, by - 1), (ax + 2, by - 1)], FIR_D)
        p.line([(ax - 2, ay + 5), (pts[2][0] + 6, by - 2)], FIR_L)
    for a, b in (((17, 34), (47, 36)), ((11, 47), (53, 49)), ((23, 21), (41, 22))):                       # Girlande
        for i in range(0, 9):
            t = i / 8; x = round(a[0] + (b[0] - a[0]) * t); y = round(a[1] + (b[1] - a[1]) * t + 8 * t * (1 - t))
            p.rect((x, y, x, y), GOLD_L)
    for (x, y), c, cl in (((24, 30), RED, RED_L), ((38, 30), GOLD, GOLD_L), ((30, 43), TEAL_D, TEAL), ((44, 44), RED, RED_L),
                          ((17, 45), GOLD, GOLD_L), ((30, 17), TEAL_D, TEAL), ((37, 20), RED, RED_L)):
        p.ell((x, y, x + 5, y + 5), c, OL); p.rect((x + 1, y + 1, x + 2, y + 2), cl)
    p.poly([(32, 2), (34, 6), (38, 6), (35, 9), (36, 13), (32, 11), (28, 13), (29, 9), (26, 6), (30, 6)], GOLD, OL)
    p.rect((31, 6, 32, 8), GOLD_L)


def saw(im):
    """Fuchsschwanz: breites Blatt mit Zaehnen, Holzgriff mit Durchgriff."""
    p = pp(im)
    for i in range(10):                                                      # Zaehne an der Unterkante
        x = 5 + i * 4; y = 39 + i * 0.45
        p.poly([(x, round(y)), (x + 2, round(y) + 4), (x + 4, round(y))], STEEL_L, OL)
    p.poly([(3, 32), (45, 17), (45, 44), (3, 39)], STEEL, OL)
    p.line([(6, 32), (43, 19)], STEEL_L, 2); p.line([(6, 37), (43, 41)], STEEL_D)
    p.poly([(42, 12), (56, 9), (61, 24), (59, 47), (50, 50), (42, 47)], WOOD_L, OL)
    p.poly([(55, 11), (60, 24), (58, 46), (54, 47), (56, 24)], WOOD)
    p.ell((46, 20, 54, 38), (0, 0, 0, 0), OL)                                 # Durchgriff
    for x, y in ((44, 16), (44, 43), (50, 45)):
        p.rect((x, y, x + 1, y + 1), GOLD)


def oven(im):
    """Backofen frontal: Kochfeld, Blende mit Knebeln, Tuer mit dunklem, leerem Fenster (Inhalt zeichnet die Ansicht)."""
    p = pp(im)
    p.rect((9, 57, 14, 60), INK, OL); p.rect((49, 57, 54, 60), INK, OL)
    p.rect((7, 6, 56, 57), BEIGE_L, OL); p.rect((51, 7, 55, 56), BEIGE)
    p.rect((5, 3, 58, 7), INK, OL); p.line([(8, 4), (30, 4)], GREY)
    p.rect((8, 8, 55, 18), SUIT, OL)                                          # Blende
    for x in (12, 21, 39, 48):
        p.ell((x, 10, x + 5, 15), CREAM, OL); p.line([(x + 2, 11), (x + 3, 12)], INK)
    p.rect((29, 11, 34, 14), AMBER, OL)
    p.rect((11, 21, 52, 53), STEEL, OL); p.line([(12, 52), (51, 52)], STEEL_D)                             # Tuer
    p.rect((13, 22, 50, 25), STEEL_L, OL)                                    # Griff
    p.rect((15, 29, 48, 49), DARKWIN, OL)                                    # Fenster: dunkel und leer
    p.line([(17, 35), (21, 31)], (60, 68, 92, 255)); p.line([(17, 39), (25, 31)], (60, 68, 92, 255))


def soap(im):
    """Stueck Seife in Tuerkis mit Praegung, Schaumblasen."""
    p = pp(im)
    p.d.rounded_rectangle((8, 30, 54, 56), radius=9, fill=TEAL_D, outline=OL)
    p.d.rounded_rectangle((8, 24, 54, 49), radius=9, fill=TEAL, outline=OL)
    p.d.rounded_rectangle((16, 30, 46, 43), radius=5, outline=TEAL_D)
    p.line([(13, 28), (30, 27)], WHITE, 2); p.rect((12, 31, 13, 34), WHITE)
    for b in ((40, 6, 53, 19), (27, 3, 36, 12), (50, 20, 59, 29), (5, 12, 14, 21), (15, 6, 21, 12), (33, 15, 39, 21)):
        p.ell(b, (226, 246, 252, 255), GLASS); p.rect((b[0] + 2, b[1] + 2, b[0] + 3, b[1] + 3), WHITE)
        p.arc(b, 20, 100, GLASS_D)


def lostrommel(im):
    """Lostrommel: rote Trommel mit Goldreifen und Gitterfenster voller Lose, Kurbel, Holzgestell."""
    p = pp(im)
    for a, b in (((16, 30), (9, 57)), ((44, 30), (51, 57))):                  # Gestell
        p.line([a, b], OL, 5); p.line([a, b], WOOD, 3)
    p.rect((5, 56, 55, 59), WOOD, OL); p.line([(7, 57), (53, 57)], WOOD_L)
    p.line([(48, 30), (57, 30), (57, 19)], OL, 4); p.line([(48, 30), (57, 30), (57, 19)], STEEL, 2)        # Kurbel
    p.rect((54, 13, 60, 20), INK, OL)
    p.ell((4, 12, 18, 48), RED_D, OL); p.ell((42, 12, 56, 48), RED, OL)
    p.rect((11, 12, 49, 48), RED); p.line([(11, 12), (49, 12)], OL); p.line([(11, 48), (49, 48)], OL)
    p.line([(12, 14), (48, 14)], RED_L)
    p.rect((16, 19, 44, 41), CREAM_D, OL)                                    # Fenster mit Losen
    rnd = random.Random(9)
    for _ in range(16):
        x, y = rnd.randint(17, 39), rnd.randint(20, 37)
        p.rect((x, y, x + 4, y + 3), rnd.choice((CREAM, WHITE, GOLD_L, RED_L, TEAL)), ROPE)
    for x in (22, 28, 34, 40):
        p.line([(x, 19), (x, 41)], STEEL_D)
    p.rect((11, 12, 14, 48), GOLD, OL); p.rect((46, 12, 49, 48), GOLD, OL)   # Reifen
    p.ell((45, 26, 53, 34), GOLD, OL); p.rect((48, 29, 50, 31), GOLD_D)


BTC = ("..#.#....", "######...", ".##..###.", ".##...##.", ".##...##.", ".##..##..", ".#####...", ".##..###.", ".##...##.",
       ".##...##.", ".##..###.", "######...", "..#.#....")


def btc_sign(im):
    """Aufsteller mit dem Bitcoin-Zeichen (einziger gewollter Text des Satzes)."""
    p = pp(im)
    p.poly([(12, 48), (16, 48), (13, 60), (9, 60)], WOOD, OL); p.poly([(47, 48), (51, 48), (54, 60), (50, 60)], WOOD, OL)
    p.rect((8, 3, 55, 50), WOOD, OL); p.line([(10, 5), (53, 5)], WOOD_L)
    p.rect((12, 7, 51, 46), CREAM, OL); p.line([(13, 45), (50, 45)], CREAM_D)
    p.ell((17, 9, 46, 38), ORANGE, OL); p.arc((19, 11, 44, 36), 190, 280, GOLD_L); p.arc((19, 11, 44, 36), 10, 100, ORANGE_D)
    for j, row in enumerate(BTC):
        for i, c in enumerate(row):
            if c == "#":
                p.rect((27 + i, 17 + j, 27 + i, 17 + j), WHITE)
    p.rect((20, 41, 43, 42), GREY_L)


def heizluefter(im):
    """Heizluefter: Blechgehaeuse, Gitter mit rot gluehenden Staeben, Griff, Drehknopf, Hitzewellen."""
    p = pp(im)
    p.rect((23, 5, 41, 14), INK, OL); p.rect((27, 8, 37, 14), (0, 0, 0, 0)); p.rect((26, 8, 38, 8), OL)   # Griff
    p.line([(26, 8), (26, 13)], OL); p.line([(38, 8), (38, 13)], OL)
    p.rect((12, 54, 19, 58), INK, OL); p.rect((45, 54, 52, 58), INK, OL)
    p.d.rounded_rectangle((9, 13, 55, 55), radius=4, fill=STEEL, outline=OL)
    p.line([(11, 17), (11, 51)], STEEL_L); p.rect((50, 16, 53, 52), STEEL_D)
    p.ell((41, 15, 48, 22), CREAM, OL); p.line([(44, 16), (44, 18)], INK); p.rect((14, 17, 16, 19), RED_L, OL)
    p.rect((13, 24, 49, 51), (70, 16, 20, 255), OL)                           # Glutraum
    for y in (27, 32, 37, 42, 47):
        p.rect((15, y, 47, y + 2), RED); p.line([(16, y + 1), (46, y + 1)], (255, 190, 70, 255)); p.line([(24, y + 1), (38, y + 1)], GOLD_L)
    for x in (22, 31, 40):
        p.line([(x, 25), (x, 50)], INK)
    for x0, m in ((5, 1), (58, -1)):                                         # Hitzewellen
        p.line([(x0, 22), (x0 - 2 * m, 27), (x0, 32), (x0 - 2 * m, 37), (x0, 42)], ORANGE)


def box3(p, top, lf, rf, c_top, c_l, c_r):
    """Karton in Dreiviertelsicht: Deckel, linke und rechte Seite."""
    p.poly(lf, c_l, OL); p.poly(rf, c_r, OL); p.poly(top, c_top, OL)


def kiste(im):
    """Umzugskarton, zu: hoher brauner Karton, Deckelklappen mit Klebestreifen, Grifflöcher."""
    p = pp(im)
    box3(p, [(6, 19), (30, 8), (58, 17), (34, 29)], [(6, 19), (34, 29), (34, 59), (6, 47)], [(34, 29), (58, 17), (58, 45), (34, 59)],
         TAN_L, TAN, TAN_D)
    p.line([(18, 14), (46, 23)], TAN_D)                                      # Klappenfuge
    p.poly([(16, 13), (20, 12), (48, 21), (48, 25), (44, 24)], CREAM_D)      # Klebestreifen
    p.poly([(44, 24), (48, 22), (48, 31), (44, 33)], CREAM_D)
    p.poly([(13, 30), (25, 34), (25, 38), (13, 34)], ROPE, OL)               # Griffloecher
    p.poly([(41, 36), (52, 31), (52, 35), (41, 40)], ROPE, OL)
    p.line([(8, 22), (8, 46)], TAN_L); p.line([(8, 44), (32, 55)], TAN_D); p.line([(36, 56), (56, 44)], ROPE)


def paket(im):
    """Versandkarton: flach, heller Karton, breites Klebeband ueber Deckel und Seiten, leeres weisses Etikett."""
    p = pp(im)
    PK, PK_D, PK_L = (226, 186, 124, 255), (184, 140, 84, 255), (244, 214, 160, 255)
    box3(p, [(4, 26), (28, 14), (60, 22), (36, 36)], [(4, 26), (36, 36), (36, 56), (4, 44)], [(36, 36), (60, 22), (60, 40), (36, 56)],
         PK_L, PK, PK_D)
    p.poly([(14, 20), (20, 17), (52, 27), (46, 31)], GLASS); p.poly([(46, 31), (52, 27), (52, 45), (46, 49)], GLASS_D)   # Klebeband
    p.poly([(14, 20), (16, 19), (16, 30), (14, 29)], GLASS_D)
    p.line([(15, 20), (47, 30)], WHITE)
    p.poly([(9, 33), (27, 39), (27, 50), (9, 43)], WHITE, OL)                # leeres Etikett
    p.line([(6, 42), (34, 53)], PK_D)
    for x, y in ((31, 41), (31, 45)):
        p.rect((x, y, x + 1, y + 1), PK_D)


def kabel(im):
    """Aufgerolltes Verlaengerungskabel in Orange, mit Klettband gebunden, weisser Stecker mit zwei Stiften."""
    p = pp(im)
    p.line([(40, 34), (50, 30), (54, 22), (51, 15)], OL, 6); p.line([(40, 34), (50, 30), (54, 22), (51, 15)], ORANGE, 4)
    p.rect((46, 2, 47, 7), STEEL); p.rect((53, 2, 54, 7), STEEL)             # Stifte
    p.d.rounded_rectangle((43, 7, 57, 18), radius=3, fill=WHITE, outline=OL); p.line([(45, 15), (55, 15)], GREY_L)
    p.ell((4, 22, 46, 58), ORANGE, OL)
    for b in ((8, 25, 42, 55), (12, 28, 38, 52)):
        p.ell(b, None, ORANGE_D)
    p.arc((6, 24, 44, 56), 190, 260, GOLD_L); p.arc((10, 27, 40, 53), 190, 250, GOLD_L)
    p.ell((17, 33, 33, 47), (0, 0, 0, 0), OL)
    p.rect((21, 46, 29, 59), INK, OL); p.line([(23, 48), (23, 57)], GREY)    # Klettband


def tv(im):
    """Flachbildfernseher frontal, aus: dunkler Schirm mit Spiegelung, Standby-Laempchen, Fuss."""
    p = pp(im)
    p.rect((27, 46, 36, 53), STEEL_D, OL); p.d.rounded_rectangle((15, 52, 48, 57), radius=2, fill=INK, outline=OL)
    p.line([(18, 54), (45, 54)], GREY)
    p.d.rounded_rectangle((3, 8, 60, 47), radius=2, fill=INK, outline=OL)
    p.rect((6, 11, 57, 42), DARKWIN, (60, 62, 76, 255))
    p.poly([(12, 12), (22, 12), (9, 32), (7, 32), (7, 20)], (48, 56, 84, 255)); p.poly([(27, 12), (31, 12), (13, 41), (9, 41)], (40, 46, 70, 255))
    p.rect((30, 44, 33, 45), RED_L); p.rect((52, 44, 55, 45), GREY)


def schuessel(im):
    """Teigschuessel von schraeg oben: Keramik mit tuerkisem Streifen, heller Teig, Holzloeffel."""
    p = pp(im)
    p.d.chord((6, 4, 57, 58), 0, 180, fill=CREAM, outline=OL)
    p.arc((8, 6, 55, 53), 10, 170, TEAL, 3); p.arc((7, 5, 56, 57), 100, 170, CREAM_D)
    p.rect((23, 56, 40, 59), CREAM_D, OL)
    p.ell((4, 21, 59, 41), CREAM, OL); p.ell((8, 24, 55, 38), (246, 224, 150, 255), TAN_D)                # Teig
    p.arc((16, 26, 46, 36), 200, 340, (224, 190, 110, 255)); p.arc((24, 28, 40, 35), 20, 160, (224, 190, 110, 255))
    p.rect((14, 29, 16, 30), WHITE)
    p.line([(36, 31), (56, 6)], OL, 6); p.line([(36, 31), (56, 6)], WOOD_L, 4); p.line([(39, 30), (56, 9)], WOOD)   # Ruehrloeffel
    p.ell((30, 27, 42, 36), (246, 224, 150, 255)); p.arc((30, 27, 42, 36), 180, 20, TAN_D)


def brenner(im):
    """PC-Tower in Beige mit offenem Laufwerk, Rohling auf der Schublade, Diskettenschacht, Knopf, Laempchen."""
    p = pp(im)
    p.poly([(46, 5), (55, 9), (55, 56), (46, 59)], BEIGE_D, OL)
    for y in (16, 21, 26):
        p.line([(49, y), (53, y + 1)], (140, 128, 104, 255))
    p.rect((14, 5, 46, 59), BEIGE, OL); p.line([(16, 7), (16, 57)], BEIGE_L)
    p.rect((17, 9, 43, 15), SUIT_D, OL)                                       # Schacht offen
    p.poly([(15, 16), (45, 16), (50, 30), (10, 30)], (86, 88, 104, 255), OL)  # Schublade
    p.ell((14, 16, 46, 29), SILVER_L, OL); p.arc((16, 17, 44, 28), 200, 300, TEAL); p.arc((16, 17, 44, 28), 20, 110, PURPLE_L)
    p.arc((18, 18, 42, 27), 300, 20, GOLD_L); p.ell((27, 21, 33, 24), (86, 88, 104, 255), OL)
    p.rect((17, 35, 43, 39), BEIGE_L, OL); p.line([(21, 37), (37, 37)], INK); p.rect((39, 36, 41, 38), BEIGE_D)
    p.ell((18, 43, 25, 50), STEEL, OL); p.rect((30, 46, 31, 47), GREEN); p.rect((35, 46, 36, 47), AMBER)
    for y in (53, 55):
        p.line([(18, y), (42, y)], BEIGE_D)


def postfach(im):
    """Postfach an der Wand: Stahlkasten mit Schlitz, Brief schaut heraus, leeres Namensschild, Schloss."""
    p = pp(im)
    p.rect((11, 12, 52, 57), STEEL, OL); p.rect((47, 13, 51, 56), STEEL_D); p.line([(13, 14), (13, 55)], STEEL_L)
    p.poly([(8, 13), (55, 13), (51, 5), (12, 5)], STEEL_D, OL); p.line([(13, 7), (50, 7)], STEEL)
    p.rect((16, 17, 47, 23), INK, OL)                                        # Schlitz
    p.poly([(20, 20), (43, 20), (42, 31), (21, 31)], WHITE, OL); p.line([(21, 21), (31, 27), (42, 21)], GREY_L)   # Brief
    p.rect((38, 22, 40, 24), RED)
    p.rect((16, 35, 47, 54), None, STEEL_D)                                  # Tuer
    p.rect((20, 38, 43, 43), CREAM, OL)                                      # Namensschild leer
    p.ell((29, 46, 35, 52), GOLD, OL); p.rect((32, 48, 32, 50), INK)


def tuerschild(im):
    """Messing-Tuerschild, leer: abgeschraegter Rand, vier Schrauben, Glanzstreifen. Keine Schrift."""
    p = pp(im)
    p.d.rounded_rectangle((4, 17, 59, 47), radius=3, fill=GOLD, outline=OL)
    p.rect((7, 20, 56, 44), GOLD_L, GOLD_D); p.rect((8, 21, 55, 43), (250, 214, 96, 255))
    p.line([(8, 43), (55, 43)], GOLD_D); p.line([(55, 21), (55, 43)], GOLD_D)
    p.poly([(16, 21), (24, 21), (14, 43), (8, 43), (8, 37)], GOLD_L); p.poly([(30, 21), (33, 21), (23, 43), (20, 43)], GOLD_L)
    for x, y in ((9, 22), (51, 22), (9, 39), (51, 39)):
        p.ell((x, y, x + 3, y + 3), STEEL_L, GOLD_D); p.line([(x + 1, y + 2), (x + 2, y + 1)], STEEL_D)
    for x, y in ((6, 10), (57, 12), (30, 52), (50, 54), (12, 53)):
        p.rect((x, y, x, y), GOLD_L)


def router(im):
    """Router: flaches helles Gehaeuse, drei Antennen, Laempchenreihe, Funkwellen."""
    p = pp(im)
    for a, b in (((13, 38), (8, 12)), ((31, 38), (31, 14)), ((50, 38), (55, 12))):
        p.line([a, b], OL, 5); p.line([a, b], INK, 3); p.line([(a[0] - 1, a[1] - 4), (b[0] - 1, b[1] + 2)], GREY)
    p.rect((9, 56, 14, 59), INK, OL); p.rect((49, 56, 54, 59), INK, OL)
    p.d.rounded_rectangle((4, 37, 59, 57), radius=3, fill=BEIGE_L, outline=OL)
    p.line([(7, 39), (56, 39)], WHITE); p.rect((5, 48, 58, 56), SUIT, OL)
    for x, c in ((9, GREEN_L), (15, GREEN_L), (21, GREEN_L), (27, TEAL), (33, AMBER), (45, GREY), (51, RED_L)):
        p.rect((x, 51, x + 2, 53), c)
    for x in range(36, 54, 4):
        p.line([(x, 42), (x + 2, 42)], BEIGE_D); p.line([(x, 45), (x + 2, 45)], BEIGE_D)
    for b in ((22, 4, 40, 22), (17, 2, 45, 28)):
        p.arc(b, 215, 325, TEAL, 2)


def zettel(im):
    """Wunschzettel: leicht schiefes Blatt, rot-weisse Zierkante, Stern, Zeilen als Striche mit Punkten davor."""
    p = pp(im)
    p.poly([(12, 4), (50, 6), (52, 50), (44, 59), (10, 57)], CREAM, OL)
    p.poly([(52, 50), (44, 59), (44, 51)], CREAM_D, OL)                      # Eselsohr
    for i, x in enumerate(range(14, 48, 4)):
        p.rect((x, 7 + i // 5, x + 3, 9 + i // 5), RED if i % 2 == 0 else WHITE)
    p.poly([(31, 13), (33, 17), (37, 17), (34, 19), (35, 23), (31, 21), (27, 23), (28, 19), (25, 17), (29, 17)], GOLD, GOLD_D)
    for i, (y, x1) in enumerate(((28, 44), (33, 38), (38, 46), (43, 36), (48, 41))):
        p.rect((15, y, 16, y + 1), RED if i % 2 == 0 else FIR)
        p.line([(20, y + 1), (x1, y + 1)], GREY)
    p.line([(26, 54), (29, 52), (31, 55), (34, 52), (37, 54)], NAVY_L)       # Kringel als Unterschrift


def dose(im):
    """Bierdose ohne Marke: Gold mit flaschengruener Banderole, Deckel mit Lasche."""
    p = pp(im)
    p.ell((19, 49, 44, 59), GOLD_D, OL)
    p.rect((20, 11, 43, 54), GOLD); p.line([(19, 11), (19, 54)], OL); p.line([(44, 11), (44, 54)], OL)
    p.rect((38, 12, 43, 54), GOLD_D); p.rect((22, 13, 24, 53), GOLD_L)
    p.rect((20, 25, 43, 41), FIR); p.rect((38, 25, 43, 41), FIR_D); p.rect((22, 25, 24, 41), FIR_L)
    p.line([(20, 24), (43, 24)], CREAM); p.line([(20, 42), (43, 42)], CREAM)
    p.line([(20, 47), (43, 47)], GOLD_D)
    p.ell((19, 5, 44, 16), STEEL_L, OL); p.ell((22, 7, 41, 14), STEEL, STEEL_D)
    p.ell((28, 8, 35, 12), STEEL_L, STEEL_D); p.rect((31, 10, 32, 10), INK)


def controller(im):
    """Gamepad ohne Logo: dunkelgrau, Steuerscheibe, vier bunte Knoepfe, zwei Sticks."""
    p = pp(im)
    PAD, PAD_D, PAD_L = (76, 80, 102, 255), (50, 52, 70, 255), (116, 120, 144, 255)
    p.rect((10, 15, 23, 22), PAD_D, OL); p.rect((40, 15, 53, 22), PAD_D, OL)                               # Schultertasten
    p.ell((3, 19, 29, 54), PAD, OL); p.ell((34, 19, 60, 54), PAD, OL)
    p.rect((16, 19, 47, 41), PAD); p.line([(16, 19), (47, 19)], OL); p.line([(23, 42), (40, 42)], OL)
    p.line([(12, 22), (50, 22)], PAD_L); p.arc((5, 21, 27, 52), 150, 250, PAD_L)
    p.arc((36, 21, 58, 52), 300, 60, PAD_D); p.arc((5, 21, 27, 52), 60, 130, PAD_D)
    p.ell((10, 24, 22, 36), PAD_D, OL)                                       # Steuerscheibe mit vier Punkten
    for x, y in ((15, 26), (15, 33), (12, 29), (19, 29)):
        p.rect((x, y, x + 1, y + 1), GREY_L)
    for (x, y), c in (((46, 23), GOLD), (((46, 33)), TEAL), ((41, 28), GREEN), ((51, 28), RED_L)):
        p.ell((x, y, x + 4, y + 4), c, OL)
    for x in (22, 34):
        p.ell((x, 34, x + 7, 41), INK, OL); p.rect((x + 2, 36, x + 3, 37), GREY)
    p.rect((28, 26, 30, 27), GREY_L); p.rect((33, 26, 35, 27), GREY_L)


def kamera(im):
    """Videokamera auf Stativ: Objektiv links, Sucher, Klappdisplay, rotes Aufnahme-Laempchen."""
    p = pp(im)
    CAM, CAM_D, CAM_L = (76, 80, 102, 255), (50, 52, 70, 255), (116, 120, 144, 255)
    for b in ((16, 59), (32, 60), (48, 59)):                                 # Stativ
        p.line([(32, 38), b], OL, 4); p.line([(32, 38), b], STEEL_D, 2)
    p.rect((27, 33, 37, 39), STEEL, OL)
    p.rect((33, 5, 49, 13), INK, OL); p.rect((49, 7, 52, 11), CAM_L, OL)     # Sucher
    p.rect((17, 12, 47, 34), CAM, OL); p.line([(19, 14), (45, 14)], CAM_L); p.rect((18, 30, 46, 33), CAM_D)
    p.rect((46, 15, 57, 32), CAM_D, OL); p.rect((48, 17, 55, 28), GLASS_D); p.line([(49, 18), (52, 18)], GLASS)   # Display
    p.rect((9, 15, 18, 31), INK, OL); p.ell((3, 14, 12, 32), INK, OL); p.ell((5, 17, 10, 29), GLASS, GLASS_D)   # Objektiv
    p.rect((6, 19, 7, 22), WHITE)
    p.ell((21, 17, 27, 23), RED, OL); p.rect((23, 19, 24, 20), RED_L)        # Aufnahme-Laempchen
    for x, y in ((19, 15), (29, 15), (24, 25)):
        p.rect((x, y, x, y), RED_L)
    p.rect((31, 19, 42, 21), CAM_D); p.rect((31, 24, 38, 26), CAM_D)


def gluehwein(im):
    """Dampfender Becher: Steingut in Creme mit rotem Band, dunkelroter Wein, Orangenscheibe."""
    p = pp(im)
    p.ell((40, 29, 57, 49), CREAM, OL); p.ell((44, 33, 53, 45), (0, 0, 0, 0), OL)                          # Henkel
    p.poly([(14, 25), (46, 25), (43, 57), (17, 57)], CREAM, OL)
    p.poly([(40, 26), (45, 26), (42, 56), (38, 56)], CREAM_D); p.line([(17, 28), (19, 54)], WHITE)
    p.poly([(15, 35), (45, 35), (44, 44), (16, 44)], RED); p.line([(16, 36), (44, 36)], RED_L); p.line([(16, 43), (44, 43)], RED_D)
    for x in range(19, 43, 6):
        p.rect((x, 39, x + 1, 40), GOLD_L)
    p.ell((13, 19, 47, 31), CREAM, OL); p.ell((16, 21, 44, 29), WINE, OL); p.arc((18, 22, 42, 28), 190, 260, WINE_L)
    p.d.chord((30, 17, 42, 27), 180, 360, fill=ORANGE, outline=OL); p.line([(33, 21), (39, 21)], GOLD_L)   # Orangenscheibe
    for x0 in (20, 29, 38):                                                  # Dampf
        pts = [(x0, 15), (x0 - 2, 12), (x0 + 1, 9), (x0 - 1, 6), (x0 + 1, 3)]
        p.line(pts, SNOW, 2)


def auto(im):
    """Kombi von hinten, leicht von oben: Heckklappe offen nach oben, Geschenke im Kofferraum, leeres Kennzeichen."""
    p = pp(im)
    CAR, CAR_D, CAR_L = BLUE, NAVY_L, (96, 136, 220, 255)
    p.rect((8, 51, 18, 59), INK, OL); p.rect((45, 51, 55, 59), INK, OL)      # Raeder
    p.line([(14, 16), (12, 26)], OL, 3); p.line([(49, 16), (51, 26)], OL, 3)  # Gasfedern
    p.rect((11, 3, 52, 17), CAR, OL); p.rect((14, 6, 49, 13), GLASS_D, OL); p.line([(16, 8), (28, 8)], GLASS)   # Heckklappe oben
    p.line([(13, 15), (50, 15)], CAR_D)
    p.poly([(12, 24), (51, 24), (56, 31), (56, 50), (7, 50), (7, 31)], CAR, OL)
    p.line([(13, 26), (50, 26)], CAR_L)
    p.rect((13, 28, 50, 42), DARKWIN, OL)                                    # Kofferraum
    p.rect((16, 33, 26, 42), RED, OL); p.rect((20, 33, 22, 42), GOLD); p.rect((28, 36, 36, 42), GREEN, OL); p.rect((31, 36, 33, 42), WHITE)
    p.rect((38, 31, 47, 42), GOLD, OL); p.rect((42, 31, 43, 42), RED); p.line([(39, 36), (46, 36)], RED)
    p.rect((8, 31, 12, 41), RED, OL); p.rect((51, 31, 55, 41), RED, OL); p.rect((9, 32, 11, 34), AMBER); p.rect((52, 32, 54, 34), AMBER)
    p.rect((5, 45, 58, 52), STEEL, OL); p.line([(7, 46), (56, 46)], STEEL_L)
    p.rect((24, 46, 39, 51), CREAM, OL)                                      # Kennzeichen leer


def schlauch(im):
    """Gartenschlauch an der Wandhalterung: gruene Rolle, Stahlhalter, Messingspritze mit Tropfen."""
    p = pp(im)
    p.rect((21, 3, 43, 11), STEEL, OL); p.rect((23, 6, 24, 7), STEEL_D); p.rect((40, 6, 41, 7), STEEL_D)
    p.line([(42, 46), (53, 47), (55, 53)], OL, 6); p.line([(42, 46), (53, 47), (55, 53)], GREEN, 4)
    p.rect((52, 52, 58, 58), GOLD, OL); p.rect((54, 58, 56, 59), GOLD_D); p.rect((55, 61, 55, 61), TEAL)
    p.ell((6, 9, 52, 55), GREEN, OL)
    for b in ((10, 13, 48, 51), (15, 18, 43, 46)):
        p.ell(b, None, GREEN_D)
    p.arc((8, 11, 50, 53), 180, 270, GREEN_L); p.arc((13, 16, 45, 48), 180, 260, GREEN_L); p.arc((18, 21, 40, 43), 180, 250, GREEN_L)
    p.ell((20, 23, 38, 41), STEEL, OL); p.ell((25, 28, 33, 36), STEEL_D, OL)
    p.rect((28, 10, 36, 25), STEEL_D, OL); p.line([(30, 11), (30, 24)], STEEL_L)


def key(im):
    """Schluessel in Gold: runde Reide mit Loch, Schaft, Bart mit zwei Zaehnen."""
    p = pp(im)
    p.rect((26, 28, 59, 35), GOLD, OL); p.line([(28, 30), (57, 30)], GOLD_L); p.line([(28, 34), (57, 34)], GOLD_D)
    p.rect((44, 35, 49, 45), GOLD, OL); p.rect((53, 35, 58, 42), GOLD, OL); p.rect((45, 35, 48, 36), GOLD); p.rect((54, 35, 57, 36), GOLD)
    p.ell((3, 18, 29, 45), GOLD, OL); p.arc((5, 20, 27, 43), 180, 280, GOLD_L, 2); p.arc((5, 20, 27, 43), 0, 100, GOLD_D, 2)
    p.ell((10, 25, 21, 38), (0, 0, 0, 0), OL)
    for x, y in ((34, 20), (8, 12), (52, 50), (24, 52)):
        p.rect((x, y, x, y), GOLD_L)


OBJECTS = {"q-gift": gift, "q-tanne": tanne, "q-tanne-steht": tanne_steht, "q-tanne-deko": tanne_deko, "q-saw": saw, "q-oven": oven, "q-soap": soap,
           "q-lostrommel": lostrommel, "q-btc-sign": btc_sign, "q-heizluefter": heizluefter, "q-kiste": kiste, "q-kabel": kabel,
           "q-tv": tv, "q-schuessel": schuessel, "q-brenner": brenner, "q-postfach": postfach, "q-tuerschild": tuerschild,
           "q-router": router, "q-zettel": zettel, "q-dose": dose, "q-controller": controller, "q-kamera": kamera,
           "q-paket": paket, "q-gluehwein": gluehwein, "q-auto": auto, "q-schlauch": schlauch, "q-key": key}
HAT = {"x-muetze": muetze}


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


def star5(p, cx, cy, col=GOLD, edge=OL):
    """Fuenfzackiger Stern, ~15 px."""
    p.poly([(cx, cy - 8), (cx + 2, cy - 2), (cx + 8, cy - 2), (cx + 3, cy + 2), (cx + 5, cy + 8), (cx, cy + 4),
            (cx - 5, cy + 8), (cx - 3, cy + 2), (cx - 8, cy - 2), (cx - 2, cy - 2)], col, edge)


def bg_haus():
    """Wohnzimmer bei Hildegard: Sofa, geschmueckter Baum, Fenster mit Schnee, Stehlampe, Teppich. Mitte: Fenster und Baum."""
    im = canvas(320, 180); p = pp(im); rnd = random.Random(24)
    WALL, WALL_D, FLOOR = (238, 214, 170, 255), (228, 200, 152, 255), (180, 128, 76, 255)
    p.rect((0, 0, 319, 112), WALL)
    for x in range(6, 320, 16):                                              # Streifentapete
        p.rect((x, 8, x + 3, 108), WALL_D)
    p.rect((0, 0, 319, 7), WOOD_D); p.line([(0, 8), (319, 8)], OL)
    dither(im, (184, 12, 264, 100), (255, 238, 184, 255)); dither(im, (200, 24, 248, 84), (255, 246, 210, 255), odd=1)   # Lampenschein
    p.rect((0, 113, 319, 179), FLOOR)                                        # Dielen
    for i, y in enumerate(range(113, 180, 16)):
        p.line([(0, y), (319, y)], WOOD)
        for x in range(i % 2 * 30, 320, 60):
            p.line([(x, y), (x, y + 15)], WOOD)
    p.rect((-1, 107, 320, 113), WOOD_D, OL)
    p.ell((56, 138, 292, 178), RED, OL); p.ell((66, 142, 282, 174), None, CREAM); p.ell((84, 147, 264, 169), RED_D)   # Teppich
    p.ell((112, 151, 236, 165), None, GOLD)
    for i in range(0, 24):
        x = 70 + i * 9
        p.rect((x, 157, x + 3, 159), GOLD if i % 2 else CREAM)
    x0, y0, x1, y1 = 92, 22, 150, 86                                          # Fenster: Schnee draussen
    p.rect((x0 - 4, y0 - 4, x1 + 4, y1 + 4), CREAM, OL)
    grad(p, y0, y1, (18, 28, 70), (64, 82, 144), x0, x1, 6)
    p.poly([(x0, y1), (x0, 68), (106, 56), (122, 68), (122, y1)], (44, 50, 96, 255)); p.line([(x0, 68), (106, 56), (122, 68)], SNOW, 2)
    p.rect((102, 72, 108, 79), AMBER)
    p.poly([(126, y1), (138, 46), (150, y1)], FIR_D); p.line([(132, 66), (138, 48)], SNOW, 2); p.line([(129, 78), (134, 68)], SNOW)
    flakes(p, rnd, 60, (x0, y0, x1, y1))
    for sx in range(x0, x1 - 6, 7):
        p.ell((sx, y1 - 6, sx + 9, y1 + 2), SNOW)
    p.rect((x0, y0, x1, y1), None, OL); p.rect((120, y0, 122, y1), CREAM, OL)
    p.rect((x0 - 8, y1 + 4, x1 + 8, y1 + 8), CREAM_D, OL)
    p.rect((76, 11, 166, 13), WOOD_D, OL); p.ell((73, 9, 78, 15), GOLD, OL); p.ell((164, 9, 169, 15), GOLD, OL)   # Gardinenstange
    for pts, fold in (([(80, 14), (98, 14), (95, 58), (89, 94), (80, 94)], (84, 90)), ([(144, 14), (162, 14), (162, 94), (153, 94), (147, 58)], (152, 158))):
        p.poly(pts, RED, OL)
        for fx in fold:
            p.line([(fx, 18), (fx, 90)], RED_D)
    p.rect((86, 60, 96, 62), GOLD); p.rect((146, 60, 156, 62), GOLD)
    lightchain(p, (78, 14), (164, 14), 7, 1)
    p.rect((22, 26, 58, 54), WOOD, OL); p.rect((25, 29, 55, 51), GLASS); p.d.chord((22, 40, 50, 62), 180, 360, fill=FIR)        # Bilder: Landschaft, Sonne
    p.rect((25, 46, 55, 51), FIR); p.rect((22, 26, 58, 54), None, OL); p.rect((25, 29, 55, 51), None, WOOD_D); p.ell((44, 32, 50, 38), GOLD_L)
    p.rect((266, 30, 302, 58), GOLD_D, OL); p.rect((269, 33, 299, 55), CREAM); p.ell((277, 37, 291, 51), ORANGE); p.rect((269, 46, 299, 55), TEAL_D)
    p.rect((269, 33, 299, 55), None, WOOD_D)
    p.d.rounded_rectangle((6, 72, 94, 120), radius=8, fill=FIR, outline=OL)   # Sofa
    p.line([(14, 76), (86, 76)], FIR_L); p.line([(50, 78), (50, 104)], FIR_D)
    p.rect((14, 104, 86, 122), FIR_L, OL); p.line([(50, 105), (50, 121)], FIR); p.line([(16, 106), (84, 106)], (120, 190, 120, 255))
    p.rect((12, 122, 88, 132), FIR_D, OL)
    p.d.rounded_rectangle((0, 90, 16, 133), radius=5, fill=FIR, outline=OL); p.d.rounded_rectangle((84, 90, 100, 133), radius=5, fill=FIR, outline=OL)
    p.line([(3, 93), (12, 93)], FIR_L); p.line([(87, 93), (96, 93)], FIR_L)
    p.rect((4, 133, 9, 137), WOOD_D, OL); p.rect((91, 133, 96, 137), WOOD_D, OL)
    p.poly([(20, 86), (37, 84), (39, 104), (22, 105)], RED, OL); p.rect((27, 92, 31, 96), GOLD_L)             # Kissen
    p.poly([(62, 85), (79, 87), (77, 105), (60, 104)], GOLD, OL); p.line([(64, 92), (76, 93)], GOLD_D); p.line([(64, 98), (75, 99)], GOLD_D)
    p.poly([(159, 128), (185, 128), (182, 142), (162, 142)], RED_D, OL); p.line([(161, 131), (183, 131)], GOLD)   # Baum im Topf
    p.rect((169, 120, 175, 128), WOOD, OL)
    fir(p, 172, 124, 24, 74, True, rnd, snow=False)
    for (x, y), c, cl in (((166, 44), RED, RED_L), ((176, 58), GOLD, GOLD_L), ((160, 68), TEAL_D, TEAL), ((182, 78), RED, RED_L),
                          ((166, 86), GOLD, GOLD_L), ((150, 98), RED, RED_L), ((176, 102), TEAL_D, TEAL), ((192, 104), GOLD, GOLD_L),
                          ((158, 112), GOLD, GOLD_L), ((184, 114), RED, RED_L), ((142, 116), TEAL_D, TEAL), ((198, 116), RED, RED_L)):
        p.ell((x, y, x + 5, y + 5), c, OL); p.rect((x + 1, y + 1, x + 2, y + 2), cl)
    star5(p, 172, 18); p.rect((171, 14, 173, 18), GOLD_L)
    p.line([(226, 46), (226, 136)], OL, 4); p.line([(226, 46), (226, 136)], GOLD_D, 2)                        # Stehlampe
    p.ell((214, 133, 238, 141), GOLD_D, OL)
    p.poly([(215, 20), (237, 20), (244, 46), (208, 46)], (255, 228, 140, 255), OL); p.line([(210, 43), (242, 43)], AMBER, 2)
    p.line([(218, 23), (214, 40)], WHITE)
    p.d.rounded_rectangle((254, 76, 314, 124), radius=8, fill=BURG, outline=OL)                              # Sessel
    p.line([(262, 80), (306, 80)], (160, 56, 70, 255))
    p.rect((262, 106, 306, 122), (160, 56, 70, 255), OL); p.rect((260, 122, 308, 133), (92, 22, 34, 255), OL)
    p.d.rounded_rectangle((248, 94, 264, 134), radius=5, fill=BURG, outline=OL); p.d.rounded_rectangle((304, 94, 320, 134), radius=5, fill=BURG, outline=OL)
    p.rect((252, 134, 257, 138), WOOD_D, OL); p.rect((311, 134, 316, 138), WOOD_D, OL)
    p.poly([(272, 88), (296, 88), (298, 106), (270, 106)], CREAM, OL)                                        # Haekelkissen
    for x in range(274, 296, 4):
        for y in range(91, 105, 4):
            p.rect((x, y, x, y), CREAM_D)
    return im


def bg_bank():
    """Grossraumbuero bei der Betriebsfeier: Fensterband mit Skyline, Wimpelgirlanden, Buffet, kleine Karaoke-Buehne.
    Neutrale Farben, kein Logo, kein Firmenblau."""
    im = canvas(320, 180); p = pp(im); rnd = random.Random(15)
    p.rect((0, 0, 319, 116), (228, 222, 208, 255))
    p.rect((0, 0, 319, 15), (244, 242, 234, 255)); p.line([(0, 15), (319, 15)], GREY)
    for x in range(0, 320, 40):
        p.line([(x, 0), (x, 15)], GREY_L)
    for x in (44, 124, 204, 284):
        p.rect((x, 4, x + 30, 10), (255, 250, 214, 255), GREY_L)
    wx0, wy0, wx1, wy1 = 16, 26, 303, 92                                     # Fensterband: Skyline bei Nacht
    grad(p, wy0, wy1, (14, 20, 54), (70, 62, 112), wx0, wx1, 7)
    p.ell((284, 44, 296, 56), (250, 240, 200, 255))
    x = wx0
    while x < wx1:
        w = rnd.randint(9, 22); h = rnd.randint(16, 56); col = rnd.choice(((30, 34, 70, 255), (40, 44, 86, 255), (24, 26, 56, 255)))
        p.rect((x, wy1 - h, min(x + w, wx1), wy1), col)
        for yy in range(wy1 - h + 3, wy1 - 2, 4):
            for xx in range(x + 2, min(x + w, wx1) - 1, 3):
                if rnd.random() < 0.4:
                    p.rect((xx, yy, xx, yy + 1), rnd.choice((AMBER, GOLD_L, GOLD_L, GLASS)))
        x += w + 1
    flakes(p, rnd, 50, (wx0, wy0, wx1, wy1))
    p.rect((wx0 - 4, wy0 - 4, wx1 + 4, wy0), STEEL_D, OL); p.rect((wx0 - 6, wy1, wx1 + 6, wy1 + 4), STEEL, OL)
    for x in (wx0 - 2, 87, 160, 233, wx1 + 2):
        p.rect((x - 2, wy0 - 3, x + 2, wy1), STEEL_D, OL)
    for x in (30, 100, 174, 246):                                            # Heizkoerper
        p.rect((x, 100, x + 44, 112), WHITE, GREY)
        for xx in range(x + 4, x + 42, 5):
            p.line([(xx, 101), (xx, 111)], GREY_L)
    p.rect((0, 117, 319, 179), (152, 136, 122, 255)); dither(im, (0, 117, 319, 179), (142, 126, 112, 255), ell=False)   # Teppich
    p.rect((-1, 113, 320, 117), GREY, OL)
    for a, b in (((-4, 17), (160, 19)), ((160, 19), (323, 17))):             # Wimpelgirlanden
        pts = [(round(a[0] + (b[0] - a[0]) * i / 40), round(a[1] + (b[1] - a[1]) * i / 40 + 56 * (i / 40) * (1 - i / 40))) for i in range(41)]
        p.line(pts, OL)
        for i in range(1, 40, 3):
            x, y = pts[i]
            p.poly([(x - 4, y + 1), (x + 4, y + 1), (x, y + 10)], (RED, GOLD, FIR, TEAL)[(i // 3) % 4], OL)
    lightchain(p, (14, 23), (305, 23), 5, 2, 7)
    for x, y, c in ((84, 40, RED), (92, 34, GOLD), (230, 38, TEAL_D), (238, 32, RED), (6, 60, GOLD), (310, 58, FIR)):   # Luftballons
        p.line([(x + 5, y + 14), (x + 6, y + 34)], GREY); p.ell((x, y, x + 11, y + 14), c, OL); p.rect((x + 2, y + 2, x + 3, y + 4), WHITE)
    p.line([(176, 0), (176, 24)], INK); p.ell((167, 22, 185, 40), STEEL, OL)  # Discokugel
    for i in range(169, 185, 4):
        p.line([(i, 25), (i, 38)], STEEL_D)
    for y in (27, 31, 35):
        p.line([(169, y), (183, y)], STEEL_D)
    p.rect((171, 25, 173, 27), WHITE); p.rect((178, 32, 179, 33), WHITE)
    for _ in range(26):
        x, y = rnd.randint(110, 250), rnd.randint(46, 112)
        p.rect((x, y, x + 1, y + 1), rnd.choice((GOLD_L, TEAL, RED_L, WHITE)))
    p.rect((8, 152, 12, 168), STEEL_D, OL); p.rect((108, 152, 112, 168), STEEL_D, OL)                       # Buffet
    p.poly([(8, 110), (112, 110), (118, 122), (2, 122)], WHITE, OL); p.rect((2, 122, 118, 153), SNOW, OL)
    for x in range(12, 118, 13):
        p.line([(x, 124), (x, 151)], SNOW_D)
    p.rect((3, 146, 117, 148), RED)
    for x in (56, 63, 70):                                                   # Flaschen
        p.rect((x, 92, x + 4, 110), FIR_D, OL); p.rect((x + 1, 84, x + 3, 92), FIR_D, OL); p.rect((x + 1, 83, x + 3, 85), GOLD); p.rect((x + 1, 98, x + 3, 103), CREAM)
    p.d.chord((12, 88, 44, 118), 0, 180, fill=GLASS, outline=OL); p.ell((12, 98, 44, 108), GLASS, OL); p.ell((15, 100, 41, 106), WINE_L)   # Bowle
    p.rect((20, 102, 22, 103), ORANGE); p.rect((30, 103, 32, 104), ORANGE); p.line([(36, 102), (44, 90)], STEEL_L, 2)
    p.ell((46, 110, 78, 120), STEEL_L, OL)                                   # Haeppchen-Platte
    for i, x in enumerate(range(50, 74, 5)):
        p.rect((x, 112 + i % 2 * 2, x + 3, 114 + i % 2 * 2), (RED, GOLD, FIR, CREAM_D, RED)[i], OL)
    p.rect((93, 90, 94, 114), STEEL_D); p.ell((82, 108, 106, 118), WHITE, OL); p.ell((86, 95, 102, 102), WHITE, OL)   # Etagere
    for x, y, c in ((86, 110, NUG), (92, 111, RED), (98, 110, NUG), (89, 96, PURPLE), (95, 96, NUG)):
        p.rect((x, y, x + 3, y + 2), c)
    p.rect((108, 104, 112, 110), CREAM, OL); p.rect((106, 100, 110, 106), CREAM, OL)
    p.rect((122, 150, 134, 160), RED_D, OL); p.rect((126, 144, 130, 150), WOOD, OL)                         # Buero-Baeumchen
    fir(p, 128, 146, 96, 30, True, rnd, snow=False); p.rect((127, 91, 129, 93), GOLD_L)
    p.poly([(146, 122), (250, 122), (256, 132), (140, 132)], WOOD_L, OL)     # Buehne
    for x in range(160, 250, 18):
        p.line([(x, 123), (x - 2, 131)], WOOD)
    p.rect((140, 132, 256, 150), BURG, OL)
    for x in range(146, 256, 8):
        p.line([(x, 134), (x, 149)], (92, 22, 34, 255))
    p.line([(141, 133), (255, 133)], GOLD)
    dither(im, (158, 120, 214, 131), GOLD_L)                                 # Lichtfleck
    for x in (146, 234):                                                     # Boxen
        p.rect((x, 96, x + 16, 126), INK, OL); p.ell((x + 3, 99, x + 13, 109), SUIT, GREY); p.ell((x + 6, 102, x + 10, 106), GREY)
        p.ell((x + 4, 112, x + 12, 120), SUIT, GREY); p.rect((x + 7, 115, x + 9, 117), GREY)
    p.rect((214, 100, 217, 124), STEEL_D, OL); p.rect((206, 123, 225, 126), INK, OL)                        # Bildschirm mit Textbalken
    p.rect((194, 70, 238, 101), INK, OL); p.rect((197, 73, 235, 98), NAVY)
    p.rect((202, 78, 222, 80), TEAL); p.rect((223, 78, 230, 80), GREY); p.rect((202, 84, 228, 86), GREY_L); p.rect((202, 90, 218, 92), GREY)
    p.ell((226, 90, 230, 94), GOLD); p.line([(230, 84), (230, 92)], GOLD)
    p.ell((170, 123, 188, 128), INK, OL); p.line([(179, 124), (179, 92)], OL, 4); p.line([(179, 124), (179, 92)], STEEL_L, 2)   # Mikrofon
    p.line([(179, 92), (185, 85)], OL, 5); p.line([(179, 92), (185, 85)], INK, 3); p.ell((183, 79, 191, 87), STEEL_L, OL)
    p.rect((185, 81, 186, 82), WHITE)
    p.rect((266, 124, 320, 152), BEIGE_D, OL); p.rect((262, 118, 320, 124), BEIGE, OL)                      # Schreibtisch
    p.rect((289, 112, 294, 118), STEEL_D, OL); p.rect((274, 90, 310, 113), INK, OL); p.rect((277, 93, 307, 110), DARKWIN)
    p.line([(279, 100), (285, 94)], (60, 68, 92, 255))
    p.poly([(266, 118), (270, 106), (275, 118)], GOLD, OL); p.line([(269, 114), (272, 111)], RED)            # Partyhut
    p.d.rounded_rectangle((270, 130, 292, 154), radius=4, fill=SUIT, outline=OL); p.line([(273, 133), (289, 133)], SUIT_L)   # Buerostuhl
    p.rect((267, 154, 295, 159), SUIT_D, OL); p.rect((280, 159, 282, 168), STEEL_D, OL)
    p.line([(270, 170), (292, 170)], OL, 3); p.rect((269, 170, 272, 173), INK); p.rect((290, 170, 293, 173), INK)
    for _ in range(70):                                                      # Konfetti
        x, y = rnd.randint(0, 318), rnd.randint(156, 178)
        p.rect((x, y, x + 1, y), rnd.choice((GOLD_L, TEAL, RED_L, WHITE, GREEN_L)))
    return im


def carton(p, x, y, w, h, c=TAN, label=False):
    p.rect((x, y, x + w, y + h), c, OL); p.line([(x + 1, y + 1), (x + w - 1, y + 1)], TAN_L)
    p.rect((x + w // 2 - 1, y + 1, x + w // 2 + 1, y + h // 3), CREAM_D)
    if label and w > 11:
        p.rect((x + 2, y + h - 7, x + 7, y + h - 3), WHITE)


def moneysack(p, cx, by):
    p.ell((cx - 12, by - 24, cx + 12, by), TAN, OL); p.arc((cx - 10, by - 22, cx + 10, by - 2), 130, 230, TAN_L); p.arc((cx - 10, by - 22, cx + 10, by - 2), 310, 60, TAN_D)
    p.poly([(cx - 4, by - 23), (cx + 4, by - 23), (cx + 7, by - 30), (cx - 7, by - 30)], TAN, OL)
    p.rect((cx - 5, by - 24, cx + 5, by - 22), ROPE, OL)
    p.ell((cx - 4, by - 16, cx + 4, by - 8), GOLD, OL); p.rect((cx - 1, by - 13, cx, by - 12), GOLD_L)


def bg_lager():
    """Versandlager: Regale mit Kartons, Neonroehren, Rolltor, Palette mit Geldsaecken (Mitte), Foerderband vorn."""
    im = canvas(320, 180); p = pp(im); rnd = random.Random(6)
    PK = (226, 186, 124, 255)
    grad(p, 0, 118, (72, 80, 100), (136, 144, 160), bands=6)
    for x in range(0, 320, 32):
        p.line([(x, 0), (x, 118)], (104, 112, 132, 255))
    for x in (40, 140, 240):                                                 # Neonroehren mit Schein
        dither(im, (x - 14, 8, x + 54, 44), (140, 152, 170, 255)); dither(im, (x - 2, 10, x + 42, 26), (176, 190, 200, 255), odd=1)
        p.line([(x + 6, 0), (x + 6, 7)], INK); p.line([(x + 34, 0), (x + 34, 7)], INK)
        p.rect((x - 2, 6, x + 42, 9), STEEL_D, OL); p.rect((x, 9, x + 40, 12), (240, 255, 246, 255), STEEL)
    p.rect((120, 30, 200, 37), ORANGE, OL); p.rect((124, 37, 196, 118), (156, 162, 176, 255), OL)            # Rolltor
    for y in range(42, 118, 6):
        p.line([(125, y), (195, y)], (122, 128, 144, 255))
    grad(p, 119, 179, (172, 172, 176), (140, 140, 150), bands=4); p.line([(0, 118), (319, 118)], OL)          # Betonboden
    p.poly([(102, 119), (110, 119), (62, 179), (46, 179)], GOLD); p.poly([(210, 119), (218, 119), (274, 179), (258, 179)], GOLD)
    for x0 in (0, 222):                                                      # Regale
        for y in (46, 74, 102, 130):
            x = x0 + 5
            while x < x0 + 86:
                w, h = rnd.randint(10, 18), rnd.randint(11, 20)
                if rnd.random() < 0.88:
                    carton(p, x, y - h, w, h, rnd.choice((TAN, TAN_D, PK, TAN)), rnd.random() < 0.4)
                x += w + rnd.randint(1, 4)
            p.rect((x0, y, x0 + 97, y + 3), ORANGE, OL); p.line([(x0 + 1, y + 1), (x0 + 96, y + 1)], (250, 170, 90, 255))
        for ux in (x0, x0 + 47, x0 + 94):
            p.rect((ux, 20, ux + 3, 136), NAVY_L, OL); p.line([(ux + 1, 22), (ux + 1, 134)], (78, 100, 170, 255))
    for bx in (120, 156, 194):                                               # Palette
        p.rect((bx, 148, bx + 8, 153), WOOD_D, OL)
    p.rect((116, 144, 206, 148), WOOD_L, OL); p.rect((116, 153, 206, 156), WOOD, OL)
    for x in range(130, 200, 15):
        p.line([(x, 145), (x, 147)], WOOD)
    for cx in (132, 160, 188):                                               # Geldsaecke, gestapelt
        moneysack(p, cx, 144)
    for cx in (146, 174):
        moneysack(p, cx, 126)
        p.ell((cx - 6, 93, cx, 98), GOLD, OL); p.ell((cx - 1, 92, cx + 5, 97), GOLD, OL)   # Muenzen schauen heraus
    for x, y in ((210, 150), (216, 146), (220, 152), (206, 140), (213, 156), (224, 147)):                    # Muenzen daneben
        p.ell((x, y, x + 6, y + 3), GOLD, OL); p.rect((x + 2, y + 1, x + 3, y + 1), GOLD_L)
    for x in (28, 108, 204, 284):                                            # Foerderband
        p.rect((x, 171, x + 5, 179), STEEL_D, OL)
    p.rect((-1, 159, 320, 166), (52, 56, 70, 255), OL); p.line([(0, 161), (319, 161)], (88, 92, 108, 255))
    p.rect((-1, 166, 320, 172), STEEL, OL)
    for x in range(0, 320, 12):
        p.poly([(x + 3, 167), (x + 8, 167), (x + 5, 171), (x, 171)], GOLD)
    for x in range(5, 320, 16):
        p.ell((x, 161, x + 4, 165), STEEL_L, STEEL_D)
    carton(p, 14, 139, 24, 20, PK, True); carton(p, 60, 146, 16, 13, TAN); carton(p, 236, 141, 22, 18, TAN, True); carton(p, 282, 135, 26, 24, PK, True)
    return im


DINOS = {
    "trex": ([(0, 11), (8, 10), (16, 7), (24, 5), (28, 0), (40, 0), (44, 3), (44, 7), (38, 7), (37, 9), (43, 10), (42, 12), (33, 12),
              (33, 14), (38, 14), (38, 17), (33, 17), (31, 22), (27, 23), (28, 27), (32, 27), (32, 29), (23, 29), (22, 23), (18, 23),
              (18, 27), (21, 27), (21, 29), (13, 29), (12, 22), (6, 18)], (38, 3)),
    "stego": ([(0, 16), (6, 15), (10, 13), (12, 6), (16, 11), (19, 3), (23, 9), (27, 1), (31, 8), (35, 4), (37, 11), (41, 13), (46, 14),
               (47, 18), (42, 20), (37, 19), (36, 29), (30, 29), (30, 22), (18, 22), (18, 29), (12, 29), (11, 20), (5, 19)], (43, 16)),
    "sauro": ([(0, 19), (8, 14), (14, 10), (26, 9), (32, 12), (35, 4), (36, 0), (43, 0), (46, 3), (44, 6), (40, 6), (39, 14), (37, 20),
               (37, 29), (31, 29), (31, 22), (20, 22), (20, 29), (14, 29), (13, 20), (8, 19), (2, 22)], (41, 2)),
    "trice": ([(0, 15), (4, 11), (12, 8), (24, 8), (27, 2), (34, 0), (37, 6), (42, 1), (42, 8), (45, 9), (47, 5), (47, 14), (43, 17),
               (37, 17), (36, 29), (30, 29), (30, 22), (18, 22), (18, 29), (12, 29), (11, 20), (4, 19)], (40, 11)),
}


def nugget(im, p, name, ox, oy, rnd):
    """Dinonugget: goldbraune Panade mit Kruemeln, oben hell, unten dunkel, Auge als Punkt."""
    pts, eye = DINOS[name]
    p.poly([(ox + x + 2, oy + y + 3) for x, y in pts], (206, 210, 224, 255))  # Schatten auf dem Teller
    p.poly([(ox + x, oy + y) for x, y in pts], NUG, OL)
    px = im.load()
    for y in range(oy, oy + 31):
        for x in range(ox, ox + 49):
            if px[x, y] == NUG:
                if px[x, y - 1] == OL:
                    px[x, y] = NUG_L
                elif px[x, y + 1] == OL or px[x + 1, y] == OL:
                    px[x, y] = NUG_D
                else:
                    r = rnd.random()
                    px[x, y] = NUG_D if r < 0.10 else NUG_L if r < 0.20 else NUG
    p.rect((ox + eye[0], oy + eye[1], ox + eye[0] + 1, oy + eye[1] + 1), INK)


def twig(p, x, y, dx, dy, n=9):
    """Tannenzweig: Stiel mit Nadeln nach beiden Seiten."""
    for i in range(n):
        cx, cy = x + dx * i, y + dy * i
        for s in (1, -1):
            p.line([(cx, cy), (cx + dx * 2 - dy * 4 * s, cy + dy * 2 + dx * 4 * s)], FIR if (i + s) % 2 else FIR_L, 2)
    p.line([(x, y), (x + dx * n, y + dy * n)], WOOD_D)


def setting(p, cx, cy, r):
    """Gedeck: Teller, Gabel auf roter Serviette, Messer, Glas."""
    ry = r * 7 // 10
    p.ell((cx - r, cy - ry, cx + r, cy + ry), WHITE, OL); p.ell((cx - r + 4, cy - ry + 3, cx + r - 4, cy + ry - 3), None, GREY_L)
    p.rect((cx - r - 11, cy - ry + 4, cx - r - 2, cy + ry - 1), RED, OL); p.line([(cx - r - 9, cy - ry + 6), (cx - r - 9, cy + ry - 3)], RED_L)
    p.line([(cx - r - 6, cy - ry + 2), (cx - r - 6, cy + ry - 2)], OL, 3); p.line([(cx - r - 6, cy - ry + 3), (cx - r - 6, cy + ry - 3)], STEEL_L)
    p.rect((cx - r - 8, cy - ry + 1, cx - r - 4, cy - ry + 5), STEEL_L, OL)
    p.line([(cx + r + 6, cy - ry + 2), (cx + r + 6, cy + ry - 2)], OL, 4); p.line([(cx + r + 6, cy - ry + 3), (cx + r + 6, cy + ry - 3)], STEEL_L, 2)
    p.ell((cx + r + 2, cy - ry - 12, cx + r + 14, cy - ry - 2), GLASS, OL); p.ell((cx + r + 5, cy - ry - 10, cx + r + 11, cy - ry - 5), WINE_L)
    p.rect((cx + r + 4, cy - ry - 10, cx + r + 5, cy - ry - 9), WHITE)


def bg_esstisch():
    """Gedeckter Esstisch von schraeg oben; in der Mitte die Platte mit vier Dinonuggets (T-Rex, Stegosaurus,
    Langhals, Triceratops), Kerzen, Tannenzweige."""
    im = canvas(320, 180); p = pp(im); rnd = random.Random(2412)
    p.rect((0, 0, 319, 179), (104, 68, 40, 255))
    for y in range(4, 180, 14):
        p.line([(0, y), (319, y)], WOOD_D)
    for cx in (92, 228):                                                     # Stuhllehnen hinten
        p.d.rounded_rectangle((cx - 24, -8, cx + 24, 12), radius=4, fill=WOOD, outline=OL)
        for x in range(cx - 16, cx + 17, 8):
            p.line([(x, 0), (x, 10)], WOOD_D)
    p.poly([(26, 9), (294, 9), (319, 177), (1, 177)], CREAM, OL)             # Tischdecke
    p.poly([(34, 15), (286, 15), (309, 171), (11, 171)], None, CREAM_D)
    p.poly([(26, 9), (294, 9), (296, 14), (24, 14)], WHITE)
    for _ in range(40):
        x, y = rnd.randint(30, 290), rnd.randint(18, 168)
        p.rect((x, y, x + 1, y), GOLD)
    p.poly([(17, 54), (303, 54), (311, 132), (9, 132)], FIR, OL)             # Laeufer
    p.line([(18, 58), (302, 58)], GOLD); p.line([(11, 128), (309, 128)], GOLD)
    for x in range(24, 300, 12):
        p.rect((x, 62, x + 1, 63), FIR_L); p.rect((x + 4, 122, x + 5, 123), FIR_L)
    dither(im, (88, 48, 236, 148), FIR_D)                                    # Schatten der Platte
    p.ell((92, 40, 228, 142), WHITE, OL); p.ell((99, 45, 221, 137), None, (206, 212, 226, 255)); p.ell((101, 47, 219, 135), (250, 250, 252, 255))
    p.arc((94, 42, 226, 140), 20, 160, (206, 212, 226, 255), 2)
    nugget(im, p, "trex", 116, 55, rnd); nugget(im, p, "stego", 156, 60, rnd)   # alle vier im Handy-Ausschnitt x 119-201
    nugget(im, p, "sauro", 116, 94, rnd); nugget(im, p, "trice", 159, 98, rnd)
    p.ell((234, 100, 260, 120), WHITE, OL); p.ell((238, 103, 256, 116), RED, RED_D); p.rect((242, 105, 245, 106), RED_L)   # Ketchup
    for cx in (52, 270):                                                     # Zweige, Kugeln, Kerzen
        m = 1 if cx < 160 else -1
        twig(p, cx, 96, -2 * m, -1, 8); twig(p, cx, 96, 2 * m, 1, 8); twig(p, cx - 4 * m, 100, -2 * m, 1, 7); twig(p, cx + 2 * m, 92, 2 * m, -1, 7)
        for bx, by, c, cl in ((cx - 16 * m, 104, RED, RED_L), (cx + 12 * m, 82, GOLD, GOLD_L), (cx + 14 * m, 106, RED, RED_L)):
            p.ell((bx - 4, by - 4, bx + 4, by + 4), c, OL); p.rect((bx - 2, by - 2, bx - 1, by - 1), cl)
        dither(im, (cx - 16, 36, cx + 16, 70), GOLD_L)
        p.ell((cx - 10, 88, cx + 10, 100), GOLD, OL); p.ell((cx - 6, 90, cx + 6, 96), GOLD_D)
        p.rect((cx - 4, 62, cx + 4, 94), RED, OL); p.line([(cx - 2, 64), (cx - 2, 92)], RED_L); p.line([(cx + 3, 64), (cx + 3, 92)], RED_D)
        p.ell((cx - 4, 60, cx + 4, 65), RED_L, OL); p.line([(cx, 58), (cx, 62)], INK)
        p.poly([(cx, 44), (cx + 4, 53), (cx + 2, 58), (cx - 2, 58), (cx - 4, 53)], GOLD_L, ORANGE); p.rect((cx - 1, 53, cx, 57), ORANGE)
    setting(p, 92, 32, 18); setting(p, 222, 32, 18); setting(p, 78, 156, 26); setting(p, 236, 156, 26)
    return im


def cloud(im, p, cx, cy, r):
    """Dampfwolke: gedithertes Aussen, helle Ballen."""
    dither(im, (cx - r - 6, cy - r - 2, cx + r + 6, cy + r + 4), (236, 246, 250, 255))
    for dx, dy, k in ((-r // 2, 1, 0.7), (r // 2, 2, 0.65), (0, -r // 4, 0.8)):
        q = int(r * k)
        p.ell((cx + dx - q, cy + dy - q * 3 // 4, cx + dx + q, cy + dy + q * 3 // 4), (248, 252, 254, 255))
    p.arc((cx - r * 2 // 3, cy - r // 3, cx + r * 2 // 3, cy + r * 2 // 3), 30, 150, (210, 228, 238, 255))


def bg_bad():
    """Badezimmer: Duschkabine in der Mitte mit viel Dampf, Fliesen, Handtuch, Waschbecken, Quietscheente."""
    im = canvas(320, 180); p = pp(im); rnd = random.Random(25)
    T, T_L, GROUT = (170, 220, 218, 255), (198, 234, 232, 255), (232, 246, 246, 255)
    p.rect((0, 0, 319, 122), T)
    for _ in range(40):
        x, y = rnd.randrange(0, 320, 12), rnd.randrange(2, 122, 12)
        p.rect((x, y, x + 12, y + 12), T_L)
    for x in range(0, 320, 12):
        p.line([(x, 0), (x, 122)], GROUT)
    for y in range(2, 123, 12):
        p.line([(0, y), (319, y)], GROUT)
    p.rect((0, 62, 319, 67), TEAL_D)
    for x in range(3, 320, 12):
        p.rect((x, 64, x + 5, 65), TEAL)
    for gy, y in enumerate(range(123, 180, 10)):                             # Bodenfliesen
        for gx, x in enumerate(range(-4, 320, 14)):
            p.rect((x, y, x + 13, y + 9), CREAM if (gx + gy) % 2 else (138, 176, 190, 255))
    p.line([(0, 122), (319, 122)], OL)
    p.rect((18, 50, 86, 53), STEEL, OL); p.ell((14, 48, 20, 55), STEEL_L, OL); p.ell((84, 48, 90, 55), STEEL_L, OL)   # Handtuchstange
    p.rect((28, 52, 74, 106), RED, OL)
    for x in (38, 50, 62):
        p.line([(x, 56), (x, 104)], RED_D)
    p.rect((29, 58, 73, 61), CREAM); p.rect((29, 94, 73, 99), CREAM); p.line([(29, 101), (73, 101)], CREAM)
    for x in range(29, 74, 3):
        p.line([(x, 106), (x, 109)], RED_D)
    p.poly([(26, 124), (76, 124), (71, 156), (31, 156)], TAN, OL)            # Waeschekorb
    for y in range(129, 156, 5):
        p.line([(28, y), (74, y)], TAN_D)
    for x in range(34, 72, 7):
        p.line([(x, 125), (x, 155)], TAN_D)
    p.ell((30, 114, 72, 130), WHITE, OL); p.arc((36, 117, 66, 127), 200, 340, GREY_L)
    p.rect((240, 20, 294, 62), STEEL_L, OL); p.rect((243, 23, 291, 59), GLASS)                               # Spiegel, beschlagen
    dither(im, (243, 23, 291, 59), WHITE, ell=False); p.line([(248, 50), (262, 28)], GLASS, 2)
    p.rect((236, 74, 298, 77), STEEL, OL)                                    # Ablage mit Flaschen
    for x, c in ((242, PURPLE), (250, GOLD), (284, TEAL_D)):
        p.rect((x, 70 - 12 + 2, x + 5, 74), c, OL); p.rect((x + 1, 56, x + 4, 60), WHITE, OL)
    p.rect((264, 66, 272, 74), WHITE, OL); p.line([(266, 58), (266, 66)], RED, 2); p.line([(270, 60), (270, 66)], TEAL_D, 2)   # Zahnputzbecher
    p.poly([(258, 108), (278, 108), (275, 152), (261, 152)], SNOW, OL); p.line([(263, 110), (264, 150)], WHITE)   # Waschbecken
    p.d.chord((236, 72, 300, 116), 0, 180, fill=WHITE, outline=OL); p.rect((234, 90, 302, 96), WHITE, OL)
    p.rect((266, 80, 271, 90), STEEL, OL); p.rect((266, 78, 280, 82), STEEL, OL); p.rect((278, 82, 280, 85), STEEL_D)
    c0, c1, top = 106, 214, 12                                               # Duschkabine
    p.rect((c0 - 6, 130, c1 + 6, 141), WHITE, OL); p.line([(c0 - 4, 139), (c1 + 4, 139)], SNOW_D)
    p.rect((c0, top, c1, 130), (140, 200, 206, 255))
    for x in range(c0, c1, 12):
        p.line([(x, top), (x, 130)], (170, 220, 222, 255))
    for y in range(top + 2, 130, 12):
        p.line([(c0, y), (c1, y)], (170, 220, 222, 255))
    p.line([(c1 - 4, 24), (190, 24)], OL, 4); p.line([(c1 - 4, 24), (190, 24)], STEEL, 2)                   # Brause
    p.poly([(176, 24), (200, 24), (204, 31), (172, 31)], STEEL, OL)
    for i, x in enumerate(range(174, 204, 4)):
        for y in range(34 + i % 2 * 3, 128, 7):
            p.line([(x, y), (x, y + 3)], WHITE)
    dither(im, (c0, top, c1, 130), (220, 242, 246, 255), ell=False)          # beschlagenes Glas
    for a, b in (((116, 60), (140, 20)), ((124, 64), (150, 20)), ((172, 124), (206, 66))):
        p.line([a, b], WHITE, 2)
    for x in (c0 - 2, 158, c1 - 1):
        p.rect((x, top - 2, x + 3, 130), STEEL, OL)
    p.rect((c0 - 2, top - 3, c1 + 2, top), STEEL, OL); p.rect((153, 64, 155, 82), STEEL_L, OL)
    for cx, cy, r in ((122, 14, 16), (152, 6, 14), (184, 10, 18), (208, 8, 14), (94, 28, 13), (228, 24, 13), (80, 10, 10), (244, 8, 9),
                      (160, 44, 15), (134, 78, 11), (190, 96, 13), (104, 116, 11), (218, 112, 12), (64, 26, 8), (140, 112, 10),
                      (176, 66, 10), (20, 14, 9), (300, 12, 8)):
        cloud(im, p, cx, cy, r)
    p.d.rounded_rectangle((114, 148, 206, 166), radius=3, fill=TEAL, outline=OL)                             # Badematte
    for y in (153, 158, 162):
        p.line([(117, y), (203, y)], TEAL_D)
    p.ell((166, 158, 190, 175), GOLD, OL); p.arc((169, 161, 186, 173), 20, 160, GOLD_D); p.rect((170, 162, 173, 163), GOLD_L)   # Quietscheente
    p.poly([(166, 162), (161, 158), (168, 166)], GOLD, OL)
    p.ell((180, 147, 195, 162), GOLD, OL); p.rect((183, 150, 185, 151), GOLD_L); p.rect((188, 152, 189, 153), INK)
    p.poly([(194, 154), (201, 156), (194, 159)], ORANGE, OL)
    return im


BACKGROUNDS = {"bg-markt": bg_markt, "bg-haus": bg_haus, "bg-bank": bg_bank, "bg-lager": bg_lager, "bg-esstisch": bg_esstisch,
               "bg-bad": bg_bad}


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
