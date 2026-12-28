"""Figuren und Gegenstände der Krämer-Mission „Die neue Küche“ (js/quest/kraemer/kueche.js), im Stil von art/kraemer.py.
Aufruf im Projektordner: python art/kraemer_kueche.py
Keine echten Personen: Küchenmonteur und Nachbar mit Hund sind erfunden und gezeichnet.
"""
from kraemer import figure, icon, r, SKIN

BLAU, BLAU_D, BLAU_H = (52, 96, 168), (38, 72, 132), (84, 132, 204)
HOLZ, HOLZ_D, HOLZ_H = (176, 130, 80), (138, 93, 54), (214, 186, 140)
WEISS, GRAU, GRAU_D, DUNKEL = (244, 244, 240), (206, 212, 220), (150, 158, 168), (60, 64, 72)
ROT, GOLD, GLAS = (176, 59, 43), (242, 201, 76), (120, 196, 230)


def latz(d):       # Latzhose mit Trägern, Brötchen in der Hand
    r(d, 12, 16, 19, 21, BLAU_H); r(d, 11, 15, 12, 17, BLAU_D); r(d, 19, 15, 20, 17, BLAU_D); r(d, 14, 18, 17, 19, BLAU_D)
    r(d, 24, 18, 28, 21, (224, 165, 43)); r(d, 24, 19, 28, 19, (250, 250, 245)); r(d, 25, 20, 27, 20, (176, 100, 43))


def hund(d):       # kleiner Hund an der Leine
    r(d, 24, 23, 25, 23, (30, 30, 36)); r(d, 25, 22, 26, 22, (30, 30, 36))
    r(d, 24, 25, 29, 27, (150, 100, 60)); r(d, 27, 22, 30, 25, (150, 100, 60)); r(d, 27, 21, 27, 22, (100, 66, 40)); r(d, 30, 23, 31, 24, (100, 66, 40))
    r(d, 29, 23, 29, 23, (30, 30, 36)); r(d, 24, 28, 24, 29, (100, 66, 40)); r(d, 28, 28, 28, 29, (100, 66, 40)); r(d, 23, 24, 23, 25, (150, 100, 60))
    r(d, 13, 15, 18, 16, ROT)  # Schal


def i_palette(d):
    r(d, 3, 24, 28, 25, HOLZ); r(d, 3, 27, 28, 28, HOLZ_D); r(d, 4, 26, 6, 26, HOLZ_D); r(d, 14, 26, 17, 26, HOLZ_D); r(d, 25, 26, 27, 26, HOLZ_D)
    r(d, 5, 13, 15, 23, HOLZ_H); r(d, 16, 10, 26, 23, HOLZ); r(d, 9, 13, 10, 23, (250, 250, 245)); r(d, 20, 10, 21, 23, (250, 250, 245)); r(d, 16, 16, 26, 16, HOLZ_D)
    r(d, 6, 8, 17, 12, BLAU); r(d, 8, 5, 9, 8, BLAU_D); r(d, 14, 5, 15, 8, BLAU_D); r(d, 10, 9, 13, 10, BLAU_H)


def i_korpus(d):
    r(d, 6, 5, 25, 26, WEISS); r(d, 8, 7, 23, 24, (196, 190, 178)); r(d, 8, 15, 23, 16, WEISS); r(d, 15, 7, 16, 24, WEISS)
    r(d, 7, 27, 9, 28, DUNKEL); r(d, 22, 27, 24, 28, DUNKEL); r(d, 21, 9, 22, 10, GOLD)


def i_kochinsel(d):
    r(d, 3, 14, 28, 26, WEISS); r(d, 2, 10, 29, 13, DUNKEL); r(d, 2, 10, 29, 10, (110, 116, 128))
    r(d, 11, 14, 11, 26, GRAU); r(d, 20, 14, 20, 26, GRAU); r(d, 6, 17, 8, 17, GRAU_D); r(d, 14, 17, 17, 17, GRAU_D); r(d, 23, 17, 25, 17, GRAU_D)
    r(d, 9, 7, 16, 9, (20, 20, 26)); r(d, 10, 8, 12, 8, ROT); r(d, 14, 8, 15, 8, ROT); r(d, 4, 27, 27, 27, DUNKEL)


def i_arbeitsplatte(d):
    r(d, 2, 12, 29, 17, (72, 76, 86)); r(d, 2, 12, 29, 13, (110, 116, 128)); r(d, 2, 18, 29, 19, HOLZ_D)
    r(d, 6, 15, 7, 15, (150, 158, 168)); r(d, 15, 14, 17, 14, (150, 158, 168)); r(d, 23, 16, 24, 16, (150, 158, 168))
    r(d, 4, 20, 6, 24, HOLZ); r(d, 25, 20, 27, 24, HOLZ)  # liegt auf zwei Böcken


def i_kuehlschrank(d):
    r(d, 8, 3, 23, 28, GRAU); r(d, 8, 11, 23, 11, GRAU_D); r(d, 20, 5, 21, 9, (90, 98, 108)); r(d, 20, 13, 21, 19, (90, 98, 108)); r(d, 8, 3, 23, 3, WEISS)
    r(d, 10, 14, 17, 23, (250, 250, 245)); r(d, 11, 16, 16, 16, GRAU_D); r(d, 11, 18, 16, 18, GRAU_D); r(d, 11, 21, 14, 21, (63, 142, 245)); r(d, 13, 13, 14, 14, ROT)


def i_waschmaschine(d):
    r(d, 6, 5, 25, 27, WEISS); r(d, 6, 5, 25, 9, GRAU); r(d, 21, 6, 23, 8, (63, 142, 245)); r(d, 8, 6, 14, 7, DUNKEL)
    r(d, 10, 13, 21, 22, GRAU_D); r(d, 11, 12, 20, 23, GRAU_D); r(d, 12, 14, 19, 21, GLAS); r(d, 13, 18, 18, 21, (63, 142, 245)); r(d, 7, 28, 9, 28, DUNKEL); r(d, 22, 28, 24, 28, DUNKEL)


def i_prospekt(d):
    r(d, 7, 4, 24, 27, (250, 250, 245)); r(d, 9, 6, 22, 15, DUNKEL); r(d, 11, 10, 20, 13, WEISS); r(d, 11, 9, 20, 9, (110, 116, 128))
    r(d, 9, 18, 19, 22, ROT); r(d, 11, 20, 17, 20, (250, 250, 245)); r(d, 9, 24, 22, 25, GOLD)


def i_altekueche(d):
    r(d, 3, 9, 28, 27, HOLZ_D); r(d, 3, 7, 28, 9, (214, 206, 190)); r(d, 5, 12, 14, 25, HOLZ); r(d, 17, 12, 26, 25, HOLZ)
    r(d, 7, 14, 12, 23, HOLZ_D); r(d, 19, 14, 24, 23, HOLZ_D); r(d, 8, 15, 11, 22, HOLZ); r(d, 20, 15, 23, 22, HOLZ)
    r(d, 13, 18, 13, 19, GOLD); r(d, 18, 18, 18, 19, GOLD); r(d, 22, 3, 27, 6, (226, 230, 236)); r(d, 24, 4, 25, 4, GRAU_D)  # Laken drüber


def i_lieferwagen(d):
    r(d, 2, 8, 21, 23, WEISS); r(d, 21, 13, 29, 23, WEISS); r(d, 22, 14, 27, 17, GLAS); r(d, 2, 16, 21, 18, BLAU); r(d, 5, 11, 13, 13, BLAU_D)
    r(d, 2, 23, 29, 24, GRAU_D); r(d, 5, 23, 9, 27, (30, 30, 36)); r(d, 21, 23, 25, 27, (30, 30, 36)); r(d, 6, 24, 8, 26, GRAU); r(d, 22, 24, 24, 26, GRAU); r(d, 28, 19, 29, 20, GOLD)


if __name__ == "__main__":
    figure("q-kuechenmonteur", BLAU, BLAU_D, (30, 60, 120), legs=BLAU, shoes=(60, 44, 30), hair_style="cap", extra=latz, collar=(226, 230, 236))
    figure("q-hundenachbar", (70, 98, 76), (50, 74, 56), (150, 150, 156), legs=(70, 74, 86), shoes=(60, 44, 30), hair_style="short", glasses=True, extra=hund)
    for n, f in [("palette", i_palette), ("korpus", i_korpus), ("kochinsel", i_kochinsel), ("arbeitsplatte", i_arbeitsplatte), ("kuehlschrank", i_kuehlschrank),
                 ("waschmaschine", i_waschmaschine), ("prospekt", i_prospekt), ("altekueche", i_altekueche), ("lieferwagen", i_lieferwagen)]:
        icon(f"q-{n}", f)
