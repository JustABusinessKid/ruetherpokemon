"""Figuren und Gegenstände der Krämer-Mission „Das Wellness-Wochenende“ (js/quest/kraemer/wellness.js), im Stil von art/kraemer.py.
Aufruf im Projektordner: python art/kraemer_wellness.py
Alle Figuren sind erfunden (Personal und Gäste des Hotels), keine echte Person.
"""
from kraemer import figure, icon, r, clipboard, SKIN, SKIN_D

WHITE, WHITE_D = (250, 250, 245), (214, 206, 190)
WOOD, WOOD_D = (176, 130, 80), (138, 93, 54)
STEAM = (226, 232, 238)


def kelle(d):       # Aufgusskelle in der erhobenen Hand, Pfeife um den Hals
    r(d, 25, 9, 26, 19, WOOD_D); r(d, 23, 5, 28, 8, WOOD); r(d, 24, 6, 27, 7, (120, 196, 230)); r(d, 23, 17, 24, 19, SKIN)
    r(d, 15, 17, 16, 18, (242, 201, 76))


def handtuch(d):    # gefaltetes Handtuch über dem Arm
    r(d, 3, 17, 8, 22, WHITE); r(d, 3, 19, 8, 19, (63, 193, 176)); r(d, 3, 22, 8, 22, WHITE_D)


def mantel(d):      # Bademantel: Schalkragen, Gürtel, Handtuchrolle unter dem Arm
    r(d, 13, 15, 14, 19, WHITE_D); r(d, 17, 15, 18, 19, WHITE_D); r(d, 9, 20, 22, 21, (63, 193, 176)); r(d, 15, 21, 16, 24, (63, 193, 176))
    r(d, 24, 17, 28, 20, (224, 165, 43)); r(d, 26, 17, 26, 20, WHITE)


def i_gutschein(d):
    r(d, 4, 9, 27, 23, (242, 201, 76)); r(d, 6, 11, 25, 21, WHITE); r(d, 8, 13, 17, 14, (30, 42, 34)); r(d, 8, 17, 14, 18, (160, 168, 176))
    r(d, 20, 9, 22, 23, (176, 59, 43)); r(d, 18, 6, 20, 9, (176, 59, 43)); r(d, 22, 6, 24, 9, (176, 59, 43))


def i_stempelkarte(d):
    r(d, 5, 7, 26, 25, WHITE); r(d, 5, 7, 26, 10, (63, 193, 176)); r(d, 8, 22, 23, 22, (160, 168, 176))
    for x in (8, 14, 20):
        r(d, x, 13, x + 3, 16, (176, 59, 43)); r(d, x + 1, 14, x + 2, 15, (214, 90, 74)); r(d, x, 18, x + 3, 19, WHITE_D)


def i_massageliege(d):
    r(d, 3, 13, 28, 17, WHITE); r(d, 3, 17, 28, 18, WHITE_D); r(d, 3, 11, 8, 13, (63, 193, 176)); r(d, 5, 12, 6, 12, WHITE)
    r(d, 12, 12, 24, 13, (224, 165, 43)); r(d, 6, 19, 7, 26, WOOD_D); r(d, 24, 19, 25, 26, WOOD_D); r(d, 6, 22, 25, 22, WOOD_D)


def i_moorwanne(d):
    r(d, 4, 13, 27, 24, WHITE); r(d, 3, 12, 28, 14, WHITE_D); r(d, 6, 14, 25, 18, (90, 58, 30)); r(d, 9, 15, 12, 15, (138, 93, 54)); r(d, 18, 16, 22, 16, (138, 93, 54))
    r(d, 6, 25, 8, 27, (190, 196, 204)); r(d, 23, 25, 25, 27, (190, 196, 204)); r(d, 10, 6, 11, 10, STEAM); r(d, 15, 4, 16, 9, STEAM); r(d, 20, 7, 21, 10, STEAM)


def i_aufgusskuebel(d):
    r(d, 7, 14, 22, 26, WOOD); r(d, 7, 17, 22, 18, (90, 98, 108)); r(d, 7, 23, 22, 24, (90, 98, 108)); r(d, 11, 14, 11, 26, WOOD_D); r(d, 18, 14, 18, 26, WOOD_D)
    r(d, 8, 13, 21, 14, (120, 196, 230)); r(d, 19, 5, 20, 15, WOOD_D); r(d, 21, 3, 26, 7, WOOD); r(d, 9, 6, 10, 10, STEAM); r(d, 13, 3, 14, 9, STEAM)


def i_kurgong(d):
    r(d, 5, 4, 26, 6, WOOD_D); r(d, 5, 6, 6, 27, WOOD_D); r(d, 25, 6, 26, 27, WOOD_D); r(d, 3, 27, 8, 28, WOOD_D); r(d, 23, 27, 28, 28, WOOD_D)
    r(d, 11, 7, 11, 9, (90, 98, 108)); r(d, 20, 7, 20, 9, (90, 98, 108))
    r(d, 10, 10, 21, 21, (224, 165, 43)); r(d, 9, 12, 22, 19, (224, 165, 43)); r(d, 12, 12, 19, 19, (242, 201, 76)); r(d, 14, 14, 17, 17, (255, 232, 140))
    r(d, 27, 14, 28, 22, WOOD); r(d, 26, 11, 29, 14, (176, 59, 43))


def i_gutscheinfach(d):
    r(d, 4, 4, 27, 27, WOOD_D)
    for y in (6, 13, 20):
        for x in (6, 13, 20):
            r(d, x, y, x + 5, y + 5, (90, 58, 30))
    r(d, 7, 9, 10, 11, WHITE); r(d, 21, 8, 24, 11, WHITE); r(d, 14, 22, 17, 25, WHITE); r(d, 7, 23, 9, 25, WHITE)
    r(d, 13, 14, 18, 18, (242, 201, 76)); r(d, 15, 14, 16, 18, (176, 59, 43))


if __name__ == "__main__":
    figure("q-bademeister", (250, 250, 250), (206, 212, 220), (200, 190, 170), legs=(176, 59, 43), shoes=(63, 142, 245), hair_style="short", extra=kelle, collar=(63, 142, 245))
    figure("q-masseurin", (150, 214, 196), (110, 180, 162), (90, 50, 30), legs=(250, 250, 250), shoes=(250, 250, 250), hair_style="tail", extra=handtuch)
    figure("q-kurempfang", (47, 107, 79), (32, 80, 58), (150, 60, 40), legs=(40, 46, 54), hair_style="long", glasses=True, extra=clipboard, collar=(242, 201, 76))
    figure("q-liegengast", WHITE, WHITE_D, (200, 200, 206), legs=SKIN_D, shoes=(63, 193, 176), hair_style="bald", glasses=True, extra=mantel, smile=False)
    for n, f in [("gutschein", i_gutschein), ("stempelkarte", i_stempelkarte), ("massageliege", i_massageliege), ("moorwanne", i_moorwanne),
                 ("aufgusskuebel", i_aufgusskuebel), ("kurgong", i_kurgong), ("gutscheinfach", i_gutscheinfach)]:
        icon(f"q-{n}", f)
