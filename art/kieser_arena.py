"""v21 Kieser-Arena (Boss Stefan): Grafiken als PIL-Pixelart von Hand, Helfer und Kontur aus moshe.py.
- boss-stefan.png: Stefans Gesicht ist boss-bernd.png (dieselbe Figur wie in der Bescherung), 1:1 kopiert
- bg-kieser-arena.png: bg-kieser.png plus Mosel-Erinnerung (Campingkocher mit Kaffeekanne, zwei Campingstuehle), Raster 320x180, x4
- fx-coffee / fx-rechner / fx-schild / fx-tisch: Requisiten 48x48, x4 = 192 px, transparent, 1-px Flaschengruen-Kontur
Kein Text in den Bildern (STREIK steht als HTML auf dem Schild, battle-ui.js). Kein Bildmodell.
Aufruf: python -B art/kieser_arena.py"""
import shutil
from PIL import Image, ImageDraw
from moshe import P, OL, OUT, canvas, outlined, save, WHITE, CREAM, CREAM_D, GREY, GREY_L, INK, RED, RED_D, GOLD, GOLD_L, TAN, TAN_D, TAN_L

STEEL, STEEL_D, STEEL_L = (156, 164, 178, 255), (104, 112, 130, 255), (212, 218, 228, 255)
MUG, MUG_D = (244, 242, 236, 255), (196, 192, 184, 255)
COFFEE, COFFEE_L = (112, 66, 38, 255), (164, 112, 64, 255)
BUTTER, BUTTER_D = (250, 222, 110, 255), (214, 178, 60, 255)
STEAM = (236, 240, 246, 255)
CALC, CALC_D, CALC_L = (60, 66, 84, 255), (36, 40, 54, 255), (92, 100, 124, 255)
LCD, LCD_D = (170, 200, 140, 255), (110, 140, 90, 255)
CARD, CARD_D = (214, 176, 116, 255), (168, 128, 72, 255)
WOOD, WOOD_D, WOOD_L = (150, 104, 62, 255), (104, 70, 40, 255), (190, 144, 96, 255)
CANVAS_G, CANVAS_GD = (64, 132, 92, 255), (40, 96, 64, 255)
FLAME, FLAME_L = (60, 130, 230, 255), (150, 200, 255, 255)


def pp(im, k=1, ox=0, oy=0):
    return P(ImageDraw.Draw(im), k, ox, oy)


def coffee(im):
    """Bulletproof Coffee: weisse Tasse, Kaffee mit schmelzendem Butterstueck, drei Dampffahnen."""
    p = pp(im)
    for x in (16, 23, 30):
        p.line([(x, 12), (x + 2, 8), (x, 4), (x + 2, 1)], STEAM, 2)
    p.arc((30, 22, 42, 36), 270, 90, OL, 4); p.arc((30, 22, 42, 36), 270, 90, MUG, 2)      # Henkel
    p.rect((8, 16, 34, 42), MUG, OL); p.rect((10, 18, 12, 40), WHITE); p.rect((30, 18, 33, 41), MUG_D)
    p.ell((9, 14, 33, 20), COFFEE, OL); p.line([(13, 16), (20, 16)], COFFEE_L)
    p.rect((17, 13, 25, 17), BUTTER, OL); p.line([(18, 14), (23, 14)], (255, 244, 180, 255)); p.rect((24, 16, 25, 17), BUTTER_D)
    p.rect((6, 42, 36, 45), STEEL_L, OL)                                                    # Untersetzer


def rechner(im):
    """Taschenrechner, schief, mit leerer Anzeige und Tasten; eine rote Taste."""
    p = pp(im)
    p.poly([(10, 6), (36, 2), (42, 42), (16, 46)], CALC, OL)
    p.poly([(13, 9), (34, 6), (36, 16), (15, 19)], LCD, OL); p.line([(16, 16), (34, 13)], LCD_D)
    for r in range(4):
        for c in range(4):
            x, y = 16 + c * 5 + r * 1, 21 + r * 5 - c * 1
            col = RED if (r, c) == (3, 3) else CALC_L
            p.rect((x, y, x + 3, y + 2), col, OL)


def schild(im):
    """Streik-Schild: Pappe auf einer Holzlatte, leer (der Text kommt als HTML)."""
    p = pp(im)
    p.rect((22, 26, 25, 47), WOOD, OL); p.line([(23, 27), (23, 46)], WOOD_L)
    p.poly([(3, 4), (45, 2), (46, 30), (4, 32)], CARD, OL)
    p.line([(5, 6), (43, 4)], (236, 204, 150, 255)); p.line([(6, 30), (44, 28)], CARD_D)
    p.rect((21, 28, 26, 30), TAN_D, OL)                                                     # Klebeband


def tisch(im):
    """Leerer Pruefungstisch: Tisch mit Pruefungsbogen und Stift, leerer Stuhl dahinter."""
    p = pp(im)
    p.rect((30, 8, 43, 24), STEEL, OL); p.rect((32, 10, 41, 22), STEEL_L)                  # Stuhllehne
    p.rect((33, 30, 35, 46), STEEL_D, OL); p.rect((40, 30, 42, 46), STEEL_D, OL)
    p.rect((4, 24, 44, 29), WOOD, OL); p.line([(5, 25), (43, 25)], WOOD_L)                 # Tischplatte
    p.rect((7, 30, 9, 46), WOOD_D, OL); p.rect((39, 30, 41, 46), WOOD_D, OL)
    p.poly([(12, 19), (28, 18), (30, 24), (10, 25)], WHITE, OL)                             # Bogen
    for y in (20, 22):
        p.line([(14, y), (26, y - 1)], GREY_L)
    p.line([(26, 21), (33, 17)], GOLD, 2); p.rect((33, 16, 34, 17), INK)


def stuhl(p, x, y, flip=False):
    """Campingstuhl (Faltstuhl) im 320er-Raster, gruener Stoff, Alu-Beine."""
    s = -1 if flip else 1
    X = lambda dx: x + s * dx
    p.line([(X(0), y + 30), (X(18), y + 4)], STEEL_D, 2); p.line([(X(18), y + 30), (X(0), y + 4)], STEEL, 2)
    pts = [(X(-1), y - 14), (X(19), y - 14), (X(19), y + 6), (X(-1), y + 6)]
    p.poly(pts, CANVAS_G, OL); p.line([(X(1), y - 11), (X(17), y - 11)], (96, 168, 120, 255))
    p.poly([(X(-2), y + 6), (X(20), y + 6), (X(22), y + 12), (X(-4), y + 12)], CANVAS_GD, OL)
    p.rect((min(X(-4), X(22)), y + 12, max(X(-4), X(22)), y + 13), STEEL_D)


def kocher(p, x, y):
    """Campingkocher mit Gaskartusche, blauer Flamme und Espressokanne, daneben ein Kaffeebecher mit Butter."""
    p.rect((x, y + 8, x + 22, y + 22), STEEL, OL); p.line([(x + 2, y + 10), (x + 20, y + 10)], STEEL_L)
    p.rect((x + 26, y + 6, x + 34, y + 22), RED, OL); p.line([(x + 28, y + 8), (x + 28, y + 20)], (236, 110, 96, 255))
    p.line([(x + 22, y + 14), (x + 26, y + 14)], INK)
    for dx in (5, 10, 15):
        p.line([(x + dx, y + 7), (x + dx, y + 4)], FLAME); p.rect((x + dx, y + 5, x + dx, y + 5), FLAME_L)
    p.poly([(x + 4, y + 3), (x + 18, y + 3), (x + 16, y - 10), (x + 6, y - 10)], STEEL_L, OL)    # Kanne
    p.poly([(x + 6, y - 10), (x + 16, y - 10), (x + 14, y - 16), (x + 8, y - 16)], STEEL, OL)
    p.line([(x + 18, y - 6), (x + 22, y - 4), (x + 18, y)], INK)
    for i in range(3):
        p.line([(x + 8 + i * 3, y - 18), (x + 9 + i * 3, y - 22), (x + 8 + i * 3, y - 26)], STEAM)
    p.rect((x + 40, y + 12, x + 48, y + 22), MUG, OL); p.rect((x + 42, y + 11, x + 46, y + 12), BUTTER)


def build():
    shutil.copyfile(OUT / "boss-bernd.png", OUT / "boss-stefan.png"); print("boss-stefan.png (Kopie von boss-bernd.png)")
    for name, fn in (("fx-coffee.png", coffee), ("fx-rechner.png", rechner), ("fx-schild.png", schild), ("fx-tisch.png", tisch)):
        im = canvas(48, 48); fn(im); outlined(im); save(im, name, scale=4)
    bg = Image.open(OUT / "bg-kieser.png").convert("RGBA").resize((320, 180), Image.NEAREST)
    p = pp(bg)
    # Handy-Hochformat zeigt nur die Mitte (etwa x 90..230): Stuehle und Kocher stehen unten in diesem Ausschnitt
    stuhl(p, 96, 146); stuhl(p, 226, 146, flip=True)
    p.rect((150, 170, 206, 173), (120, 84, 50, 255))                                         # Schatten
    kocher(p, 152, 150)
    save(bg, "bg-kieser-arena.png", scale=4, rgb=True)


if __name__ == "__main__":
    build()
