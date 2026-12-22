"""Ostern und Frühjahrsputz (m04-ostern), Agent A: Figuren und Gegenstände der Missionen, im Stil der q-*.png
(64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur). Baukasten aus art/kraemer.py.
Die vier Familien-Symbole (q-fam-*) sind die echten Pixel-Gesichter aus sprites/, nur verkleinert und gerahmt: nichts gemalt.
Aufruf im Projektordner: python -B art/jahr/m04-ostern/a/zeichnen.py
"""
import sys
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT / "art"))
import kraemer  # noqa: E402
from kraemer import figure, icon, r, INK, SKIN  # noqa: E402

kraemer.OUT = HERE
W, CREAM, GOLD, RED, TEAL, GREEN, BLUE = (250, 250, 245), (244, 232, 200), (242, 201, 76), (176, 59, 43), (63, 193, 176), (91, 181, 90), (63, 142, 245)
WOOD, WOOD_D, STEEL, DARK = (138, 93, 54), (90, 58, 30), (190, 196, 204), (40, 46, 54)
NIX = (0, 0, 0, 0)


def schlauch(d):  # Feuerwehr: Helm, Reflexstreifen, Strahlrohr
    r(d, 10, 2, 21, 5, GOLD); r(d, 9, 5, 22, 6, GOLD); r(d, 14, 1, 17, 2, RED)
    r(d, 9, 19, 22, 20, GOLD); r(d, 9, 22, 22, 22, STEEL)
    r(d, 24, 14, 29, 16, STEEL); r(d, 28, 13, 30, 17, RED); r(d, 23, 17, 24, 22, (30, 30, 36))


def i_ei(d):
    r(d, 11, 5, 20, 26, BLUE); r(d, 9, 9, 22, 23, BLUE); r(d, 13, 3, 18, 5, BLUE); r(d, 12, 26, 19, 27, BLUE)
    r(d, 9, 12, 22, 14, GOLD); r(d, 9, 19, 22, 20, RED); r(d, 9, 16, 22, 17, W); r(d, 12, 7, 14, 9, (160, 200, 250))


def i_nest(d):  # Versteck: Karton mit Holzwolle, ein Ei schaut heraus
    r(d, 4, 14, 27, 27, (164, 123, 72)); r(d, 4, 14, 27, 16, (201, 159, 104)); r(d, 15, 16, 16, 27, (94, 68, 38))
    r(d, 6, 11, 25, 14, GOLD); r(d, 8, 10, 10, 11, GOLD); r(d, 19, 9, 22, 11, GOLD)
    r(d, 12, 5, 18, 13, RED); r(d, 13, 4, 17, 5, RED); r(d, 12, 8, 18, 9, CREAM)


def i_osterkorb(d):
    r(d, 5, 15, 26, 26, WOOD); r(d, 7, 26, 24, 27, WOOD_D)
    for x in (8, 13, 18, 23):
        r(d, x, 15, x, 26, WOOD_D)
    r(d, 5, 19, 26, 20, WOOD_D)
    r(d, 7, 6, 8, 15, WOOD); r(d, 23, 6, 24, 15, WOOD); r(d, 8, 4, 23, 6, WOOD)
    r(d, 8, 11, 12, 15, RED); r(d, 13, 10, 17, 15, BLUE); r(d, 18, 11, 22, 15, GOLD); r(d, 11, 13, 20, 15, GREEN)


def i_vorhang(d):  # Versteck: schwerer Vorhang, unten schauen Schuhe heraus
    r(d, 4, 3, 27, 5, WOOD_D); r(d, 6, 5, 25, 25, (122, 58, 90))
    for x in (9, 13, 17, 21):
        r(d, x, 5, x, 25, (94, 40, 68))
    r(d, 6, 24, 25, 25, GOLD); r(d, 11, 26, 14, 28, DARK); r(d, 17, 26, 20, 28, DARK)


def i_mms(d):  # Beutel Schokolinsen (ohne Schrift, ohne Marke)
    r(d, 7, 6, 24, 26, (106, 68, 35)); r(d, 7, 6, 24, 8, (80, 50, 26)); r(d, 7, 24, 24, 26, (80, 50, 26))
    r(d, 10, 10, 21, 15, CREAM)
    for x, y, c in ((10, 18, RED), (14, 19, GOLD), (18, 18, BLUE), (12, 21, GREEN), (17, 21, (224, 140, 43)), (21, 20, RED)):
        r(d, x, y, x + 1, y + 1, c)
    r(d, 3, 24, 5, 26, BLUE); r(d, 26, 23, 28, 25, GOLD); r(d, 4, 28, 6, 29, RED)


def i_sperrmuell(d):  # Sperrmüllhaufen an der Straße
    r(d, 3, 18, 28, 27, (120, 110, 100)); r(d, 5, 12, 16, 18, WOOD); r(d, 6, 13, 15, 14, WOOD_D)
    r(d, 17, 9, 26, 18, (207, 200, 182)); r(d, 19, 11, 24, 15, (47, 64, 82)); r(d, 9, 6, 11, 12, WOOD_D); r(d, 4, 20, 10, 25, DARK); r(d, 13, 21, 20, 22, STEEL)
    r(d, 22, 21, 27, 26, (164, 123, 72)); r(d, 24, 21, 25, 26, (94, 68, 38))


def i_ps3turm(d):
    for k in range(5):
        y = 4 + k * 5
        r(d, 6, y, 25, y + 3, (27, 30, 36) if k % 2 else (44, 48, 56)); r(d, 6, y + 3, 25, y + 3, STEEL); r(d, 22, y + 1, 23, y + 1, BLUE if k != 2 else RED)
    r(d, 4, 28, 27, 29, (90, 98, 108))


def i_credits(d):  # Kundenkarte
    r(d, 4, 9, 27, 23, (162, 79, 224)); r(d, 4, 12, 27, 14, DARK); r(d, 7, 17, 16, 18, GOLD); r(d, 7, 20, 12, 20, W); r(d, 21, 17, 24, 20, GOLD)


def i_fenster(d):
    r(d, 5, 3, 26, 27, WOOD); r(d, 7, 5, 24, 25, (160, 200, 230)); r(d, 15, 5, 16, 25, WOOD); r(d, 7, 14, 24, 15, WOOD)
    r(d, 9, 7, 11, 9, W); r(d, 18, 17, 20, 19, W); r(d, 13, 15, 14, 17, STEEL)
    r(d, 3, 27, 28, 28, WOOD_D)


def i_gasmaske(d):
    r(d, 8, 6, 23, 20, (70, 82, 60)); r(d, 10, 4, 21, 6, (70, 82, 60)); r(d, 10, 9, 14, 13, (160, 200, 230)); r(d, 17, 9, 21, 13, (160, 200, 230))
    r(d, 12, 17, 19, 26, DARK); r(d, 13, 21, 18, 24, STEEL); r(d, 5, 9, 7, 14, DARK); r(d, 24, 9, 26, 14, DARK)


def i_socken(d):  # Sockenstapel mit Mief
    r(d, 5, 17, 26, 27, (169, 173, 124)); r(d, 8, 13, 22, 17, (142, 148, 96)); r(d, 7, 20, 13, 22, W); r(d, 17, 23, 24, 25, (106, 90, 58)); r(d, 12, 15, 18, 16, W)
    for x, y in ((9, 4), (15, 2), (21, 5)):
        r(d, x, y, x, y + 3, GREEN); r(d, x + 1, y + 3, x + 1, y + 5, GREEN); r(d, x, y + 5, x, y + 7, GREEN)


def i_deo(d):
    r(d, 11, 9, 20, 27, TEAL); r(d, 12, 5, 19, 9, W); r(d, 14, 3, 17, 5, STEEL); r(d, 11, 14, 20, 19, W); r(d, 13, 16, 18, 17, BLUE)
    r(d, 9, 8, 22, 9, (220, 230, 240)); r(d, 9, 9, 9, 27, (220, 230, 240)); r(d, 22, 9, 22, 27, (220, 230, 240))


def i_wedel(d):
    r(d, 14, 16, 17, 28, WOOD); r(d, 9, 3, 22, 14, GOLD); r(d, 7, 6, 24, 11, GOLD)
    for x in (10, 14, 18):
        r(d, x, 4, x + 1, 13, (224, 165, 43))
    r(d, 13, 14, 18, 16, RED)


def i_pyramide(d):  # Dosenbier-Pyramide: vier Reihen
    for row, n in enumerate((1, 2, 3, 4)):
        y = 4 + row * 6
        x0 = 16 - n * 3
        for k in range(n):
            x = x0 + k * 6
            r(d, x, y, x + 4, y + 5, STEEL); r(d, x, y + 1, x + 4, y + 3, GOLD); r(d, x + 1, y, x + 3, y, (150, 158, 168))


def i_handschuh(d):
    r(d, 9, 12, 22, 24, W); r(d, 9, 5, 11, 13, W); r(d, 13, 3, 15, 13, W); r(d, 17, 4, 19, 13, W); r(d, 21, 7, 23, 14, W)
    r(d, 5, 14, 9, 17, W); r(d, 11, 24, 20, 28, (214, 206, 190)); r(d, 12, 15, 19, 21, (236, 236, 228))


def i_heizung(d):  # Bitcoin-Heizung: Miner-Kasten mit Lüfter und goldenem Rand
    r(d, 4, 5, 27, 26, DARK); r(d, 4, 5, 27, 6, GOLD); r(d, 4, 25, 27, 26, GOLD)
    r(d, 7, 9, 18, 22, (90, 98, 108)); r(d, 9, 11, 16, 20, (30, 34, 40)); r(d, 12, 11, 13, 20, STEEL); r(d, 9, 15, 16, 16, STEEL)
    r(d, 21, 9, 24, 10, GREEN); r(d, 21, 13, 24, 14, GOLD); r(d, 21, 17, 24, 18, RED); r(d, 21, 21, 24, 22, (224, 140, 43))


def i_lamelle(d):  # Lamellen unter grauem Staub
    for x in (5, 10, 15, 20, 25):
        r(d, x, 6, x + 2, 26, (224, 140, 43)); r(d, x, 6, x, 26, GOLD)
    r(d, 4, 4, 28, 6, DARK); r(d, 4, 26, 28, 28, DARK)
    r(d, 4, 2, 28, 4, (170, 170, 160)); r(d, 7, 9, 13, 10, (170, 170, 160)); r(d, 16, 15, 24, 16, (170, 170, 160)); r(d, 9, 21, 14, 22, (170, 170, 160))


def familie(name):
    """Echtes Pixel-Gesicht (sprites/<name>.png) auf 52x52, mit Kontur-Rahmen und einem Stück Tischtuch darunter."""
    face = Image.open(ROOT / "sprites" / f"{name}.png").convert("RGBA").resize((52, 52), Image.NEAREST)
    out = Image.new("RGBA", (64, 64), NIX)
    out.paste(INK, (4, 2, 60, 58))
    out.paste(CREAM + (255,), (6, 4, 58, 56))
    out.alpha_composite(face, (6, 4))
    out.paste(INK, (2, 54, 62, 64))
    out.paste(RED + (255,), (4, 56, 60, 62))
    for x in range(4, 60, 8):
        out.paste(W + (255,), (x, 56, x + 4, 62))
    out.save(HERE / f"q-fam-{name}.png")
    print("ok", f"q-fam-{name}")


if __name__ == "__main__":
    figure("q-feuerwehr", (40, 50, 80), (26, 34, 58), (60, 40, 30), legs=(40, 50, 80), shoes=(20, 20, 26), hair_style="bald", extra=schlauch, smile=False)
    for n, f in [("ei", i_ei), ("nest", i_nest), ("osterkorb", i_osterkorb), ("vorhang", i_vorhang), ("mms", i_mms), ("sperrmuell", i_sperrmuell), ("ps3turm", i_ps3turm),
                 ("credits", i_credits), ("fenster", i_fenster), ("gasmaske", i_gasmaske), ("socken", i_socken), ("deo", i_deo), ("wedel", i_wedel), ("pyramide", i_pyramide),
                 ("handschuh", i_handschuh), ("heizung", i_heizung), ("lamelle", i_lamelle)]:
        icon(f"q-{n}", f)
    for n in ("christian", "micha", "viktor", "ramona"):
        familie(n)
