"""Figuren und Zeichen der Krämer-Mission „Der neue Wagen“ (js/quest/kraemer/wagen.js), im Stil von art/kraemer.py.
Aufruf im Projektordner: python art/kraemer_wagen.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kraemer import figure, icon, r, SKIN  # noqa: E402

WHITE, GREY, DARK, RED, RED_D, GOLD = (250, 250, 250), (200, 206, 214), (40, 46, 54), (176, 59, 43), (130, 36, 28), (242, 201, 76)


def prospekt(d):  # Hochglanzprospekt in der Hand, Krawatte
    r(d, 24, 14, 29, 22, WHITE); r(d, 25, 15, 28, 18, (63, 142, 245)); r(d, 25, 20, 28, 20, GREY)
    r(d, 15, 16, 16, 21, RED)


def wrench(d):  # Schraubenschlüssel, Öl am Latz
    r(d, 25, 9, 26, 20, GREY); r(d, 24, 7, 27, 9, GREY); r(d, 25, 7, 26, 7, (0, 0, 0, 0))
    r(d, 12, 17, 19, 20, (70, 100, 150)); r(d, 17, 21, 18, 22, DARK)


def i_wagen_tuch(d):  # der neue Wagen unter dem Tuch, rote Schleife
    r(d, 3, 15, 28, 25, WHITE); r(d, 8, 9, 23, 15, WHITE); r(d, 5, 13, 26, 15, WHITE)
    r(d, 3, 24, 28, 25, GREY); r(d, 10, 12, 10, 22, GREY); r(d, 21, 12, 21, 22, GREY); r(d, 6, 18, 6, 23, GREY); r(d, 25, 18, 25, 23, GREY)
    r(d, 6, 26, 9, 27, DARK); r(d, 22, 26, 25, 27, DARK)
    r(d, 15, 9, 16, 25, RED); r(d, 3, 19, 28, 20, RED)
    r(d, 11, 5, 14, 8, RED); r(d, 17, 5, 20, 8, RED); r(d, 15, 6, 16, 8, RED_D); r(d, 12, 6, 13, 7, RED_D); r(d, 18, 6, 19, 7, RED_D)


def i_felge(d):  # Felge mit Reifen
    r(d, 9, 4, 22, 27, DARK); r(d, 6, 7, 25, 24, DARK); r(d, 4, 10, 27, 21, DARK)
    r(d, 10, 8, 21, 23, GREY); r(d, 8, 10, 23, 21, GREY)
    r(d, 15, 8, 16, 23, (120, 128, 138)); r(d, 8, 15, 23, 16, (120, 128, 138)); r(d, 11, 11, 12, 12, (120, 128, 138)); r(d, 19, 11, 20, 12, (120, 128, 138)); r(d, 11, 19, 12, 20, (120, 128, 138)); r(d, 19, 19, 20, 20, (120, 128, 138))
    r(d, 14, 14, 17, 17, WHITE); r(d, 15, 15, 16, 16, GOLD)


def i_klemmbrett(d):  # Klemmbrett mit Besucherausweis am Band
    r(d, 5, 6, 20, 27, (138, 93, 54)); r(d, 7, 9, 18, 25, (250, 250, 245)); r(d, 10, 4, 15, 7, GREY)
    for y in (12, 15, 18, 21):
        r(d, 9, y, 16, y, (160, 168, 176))
    r(d, 22, 4, 23, 13, (63, 142, 245)); r(d, 19, 14, 27, 24, WHITE); r(d, 19, 14, 27, 16, (63, 142, 245)); r(d, 21, 18, 23, 21, SKIN); r(d, 25, 19, 26, 19, DARK); r(d, 25, 21, 26, 21, DARK)


if __name__ == "__main__":
    figure("q-autoverkaeufer", (44, 62, 100), (30, 44, 76), (70, 50, 36), legs=(44, 62, 100), hair_style="side", extra=prospekt, collar=WHITE)
    figure("q-kfzmeister", (50, 84, 140), (36, 62, 108), (60, 66, 80), legs=(50, 84, 140), shoes=(30, 30, 36), hair_style="cap", extra=wrench, smile=False)
    for n, f in [("wagen-tuch", i_wagen_tuch), ("felge", i_felge), ("klemmbrett", i_klemmbrett)]:
        icon(f"q-{n}", f)
