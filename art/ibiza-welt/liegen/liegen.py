"""Grafik des Pakets „liegen“ der Ibiza-Welt: Handtücher je Zustand, Schmuggelware, Vorratslager, Dinge des Personals.
64x64, Kunst-Pixel 2, dunkelgrüne Kontur wie art/kraemer.py. Aufruf im Projektordner: python -B art/ibiza-welt/liegen/liegen.py
"""
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parents[1]))
import kraemer  # noqa: E402

kraemer.OUT = HIER
from kraemer import INK, finish, new, r  # noqa: E402

TEAL, TEAL_D, CREME, WEISS = (63, 193, 176, 255), (42, 150, 138, 255), (244, 232, 200, 255), (255, 255, 255, 255)
ROT, ROT_D, GOLD, GOLD_D = (224, 99, 76, 255), (176, 59, 43, 255), (242, 201, 76, 255), (201, 162, 74, 255)
HOLZ, HOLZ_D, BLAU, BLAU_D = (201, 159, 104, 255), (138, 93, 54, 255), (159, 208, 234, 255), (63, 142, 245, 255)
BROT, BROT_D, ROSA, GRAU, GRAU_D, GRUEN = (224, 168, 96, 255), (184, 124, 60, 255), (242, 143, 176, 255), (214, 216, 210, 255), (150, 158, 152, 255), (60, 160, 80, 255)


# ---------- Handtücher auf der Liege, von oben ----------
def tuch(d, c, c2, streifen=WEISS, x=8, y=3, w=16, h=26):
    r(d, x, y, x + w - 1, y + h - 1, c)
    r(d, x, y + 3, x + w - 1, y + 4, streifen)
    r(d, x, y + h - 5, x + w - 1, y + h - 4, streifen)
    r(d, x + w - 2, y, x + w - 1, y + h - 1, c2)
    for i in range(x, x + w, 2):  # Fransen
        r(d, i, y + h, i, y + h, streifen)


def bild_tuch_meins():
    im, d = new()
    tuch(d, TEAL, TEAL_D)
    r(d, 12, 13, 19, 18, CREME); r(d, 14, 14, 17, 14, INK); r(d, 14, 16, 16, 16, INK)  # Zettel mit Zimmernummer, als Striche
    finish(im, "tuch-meins")


def bild_tuch_flausch():
    im, d = new()
    tuch(d, WEISS, GRAU, GOLD)
    for x, y in ((10, 9), (14, 11), (18, 9), (10, 20), (14, 18), (18, 20)):  # Flausch
        r(d, x, y, x + 1, y, GRAU)
    r(d, 14, 14, 17, 16, GOLD); r(d, 13, 15, 18, 15, GOLD); r(d, 15, 13, 16, 17, GOLD)  # Stern: persönlich hingelegt
    finish(im, "tuch-flausch")


def bild_tuch_nass():
    im, d = new()
    tuch(d, TEAL_D, (30, 118, 110, 255), (170, 214, 206, 255))
    for x, y in ((5, 24), (25, 26), (6, 12), (26, 9)):
        r(d, x, y, x, y + 1, BLAU)
    r(d, 11, 10, 13, 11, BLAU); r(d, 17, 17, 20, 18, BLAU); r(d, 11, 21, 12, 21, BLAU)
    finish(im, "tuch-nass")


def bild_tuch_frist():
    im, d = new()
    tuch(d, TEAL, TEAL_D)
    r(d, 11, 10, 20, 21, CREME); r(d, 11, 10, 20, 12, ROT)  # Zettel der Hausordnung mit Uhr
    r(d, 14, 14, 17, 14, INK); r(d, 13, 15, 13, 18, INK); r(d, 18, 15, 18, 18, INK); r(d, 14, 19, 17, 19, INK)
    r(d, 15, 15, 15, 17, INK); r(d, 16, 17, 16, 17, INK)
    finish(im, "tuch-frist")


def bild_tuch_spieler():
    im, d = new()
    tuch(d, ROT, ROT_D, CREME)
    r(d, 13, 12, 18, 18, GOLD); r(d, 14, 13, 14, 14, INK); r(d, 17, 13, 17, 14, INK); r(d, 14, 16, 17, 16, INK)  # Grinsen
    finish(im, "tuch-spieler")


def bild_tuch_frei():
    im, d = new()
    r(d, 7, 6, 24, 25, CREME); r(d, 9, 8, 22, 23, (232, 214, 170, 255))  # leere Auflage
    for y in (11, 15, 19):
        r(d, 7, y, 24, y, GOLD_D)
    r(d, 11, 12, 14, 18, GRUEN); r(d, 12, 19, 20, 20, GRUEN); r(d, 15, 17, 17, 19, GRUEN); r(d, 18, 13, 20, 17, GRUEN); r(d, 20, 9, 22, 14, GRUEN)  # Haken
    finish(im, "tuch-frei")


# ---------- Rund um die Liege ----------
def bild_schild():
    im, d = new()
    r(d, 14, 19, 17, 29, HOLZ_D)
    r(d, 4, 6, 27, 18, HOLZ); r(d, 5, 7, 26, 17, CREME)
    r(d, 8, 9, 23, 10, ROT_D); r(d, 8, 12, 20, 12, INK); r(d, 8, 15, 23, 15, INK)
    finish(im, "schild")


def bild_wagen():
    im, d = new()
    r(d, 4, 8, 27, 24, HOLZ); r(d, 4, 16, 27, 16, HOLZ_D); r(d, 4, 23, 27, 24, HOLZ_D)
    for x, c in ((6, TEAL), (12, WEISS), (18, TEAL)):  # gerollte und gestapelte Handtücher
        for y in (4, 10, 18):
            r(d, x, y, x + 5, y + 3, c); r(d, x + 1, y + 1, x + 2, y + 1, CREME if c != WEISS else GRAU)
    r(d, 25, 3, 26, 8, HOLZ_D)
    r(d, 6, 26, 9, 29, INK); r(d, 22, 26, 25, 29, INK); r(d, 7, 27, 8, 28, GRAU); r(d, 23, 27, 24, 28, GRAU)
    finish(im, "wagen")


def bild_bettkarte():
    im, d = new()
    r(d, 4, 8, 27, 24, TEAL); r(d, 4, 8, 27, 11, TEAL_D)
    r(d, 7, 18, 24, 20, WEISS); r(d, 7, 15, 11, 18, CREME); r(d, 7, 21, 8, 22, INK); r(d, 23, 21, 24, 22, INK)  # Bett
    r(d, 7, 13, 24, 13, GOLD); r(d, 20, 9, 25, 10, GOLD)
    finish(im, "bettkarte")


# ---------- Schmuggelware ----------
def broetchen(d, x, y, dunkel=False):
    c, c2 = ((190, 128, 66, 255), (146, 92, 44, 255)) if dunkel else (BROT, BROT_D)
    r(d, x + 1, y, x + 8, y + 6, c); r(d, x, y + 2, x + 9, y + 5, c); r(d, x + 1, y + 6, x + 8, y + 6, c2)
    r(d, x + 3, y + 2, x + 6, y + 2, CREME); r(d, x + 2, y + 3, x + 3, y + 3, CREME)


def bild_broetchen():
    im, d = new()
    r(d, 7, 10, 24, 21, BROT); r(d, 5, 13, 26, 20, BROT); r(d, 7, 20, 24, 22, BROT_D); r(d, 24, 14, 26, 19, BROT_D)
    r(d, 10, 14, 20, 15, CREME); r(d, 9, 15, 12, 16, CREME); r(d, 10, 11, 14, 11, (240, 200, 140, 255))
    finish(im, "broetchen")


def bild_butter():
    im, d = new()
    r(d, 7, 12, 24, 21, GOLD); r(d, 7, 19, 24, 21, GOLD_D); r(d, 9, 14, 15, 15, WEISS)
    r(d, 4, 14, 6, 19, GOLD_D); r(d, 25, 14, 27, 19, GOLD_D); r(d, 5, 16, 6, 17, GOLD); r(d, 25, 16, 26, 17, GOLD)
    finish(im, "butter")


def bild_aufschnitt():
    im, d = new()
    r(d, 4, 17, 27, 25, WEISS); r(d, 6, 25, 25, 27, GRAU)  # Serviette
    for x, c, c2 in ((5, ROSA, (222, 110, 146, 255)), (11, ROT, ROT_D), (17, (250, 220, 120, 255), GOLD_D)):
        r(d, x + 1, 8, x + 8, 19, c); r(d, x, 10, x + 9, 17, c); r(d, x + 3, 12, x + 4, 13, c2); r(d, x + 6, 15, x + 6, 15, c2)
    finish(im, "aufschnitt")


def bild_obst():
    im, d = new()
    r(d, 7, 6, 9, 9, HOLZ_D)
    r(d, 7, 9, 12, 16, GOLD); r(d, 9, 14, 17, 21, GOLD); r(d, 14, 18, 25, 24, GOLD); r(d, 24, 19, 27, 21, GOLD); r(d, 27, 18, 28, 20, HOLZ_D)
    r(d, 7, 15, 9, 18, GOLD_D); r(d, 10, 20, 14, 23, GOLD_D); r(d, 15, 24, 23, 25, GOLD_D)
    finish(im, "obst")


def bild_kuchen():
    im, d = new()
    r(d, 3, 24, 28, 26, GRAU); r(d, 6, 27, 25, 27, GRAU_D)
    r(d, 5, 14, 26, 23, (150, 92, 56, 255)); r(d, 5, 18, 26, 19, CREME)
    r(d, 5, 11, 26, 14, ROSA); r(d, 7, 15, 9, 16, ROSA); r(d, 14, 15, 15, 17, ROSA); r(d, 21, 15, 23, 16, ROSA)
    for x in (8, 15, 22):
        r(d, x, 8, x + 2, 10, ROT); r(d, x + 1, 6, x + 1, 7, GRUEN)
    finish(im, "kuchen")


def bild_thermoskanne():
    im, d = new()
    r(d, 11, 8, 20, 28, ROT); r(d, 18, 8, 20, 28, ROT_D); r(d, 11, 13, 20, 15, CREME); r(d, 11, 23, 20, 24, CREME)
    r(d, 12, 3, 19, 7, GRAU); r(d, 12, 6, 19, 7, GRAU_D)
    r(d, 22, 12, 24, 13, INK); r(d, 24, 14, 25, 21, INK); r(d, 22, 22, 24, 23, INK)
    finish(im, "thermoskanne")


def bild_tuete():
    im, d = new()
    r(d, 7, 9, 24, 28, (232, 216, 176, 255)); r(d, 22, 9, 24, 28, HOLZ); r(d, 7, 9, 24, 10, HOLZ)
    broetchen(d, 7, 4); broetchen(d, 15, 3, True)
    r(d, 7, 9, 24, 10, HOLZ); r(d, 11, 16, 13, 18, GOLD_D); r(d, 17, 21, 18, 22, GOLD_D)  # Fettflecken
    finish(im, "tuete")


def bild_beutel():
    im, d = new()
    r(d, 10, 3, 11, 11, HOLZ); r(d, 20, 3, 21, 11, HOLZ); r(d, 11, 2, 20, 3, HOLZ)
    r(d, 6, 11, 25, 28, CREME); r(d, 23, 11, 25, 28, (220, 200, 160, 255))
    r(d, 12, 16, 19, 23, WEISS); r(d, 14, 17, 17, 22, GRUEN); r(d, 13, 18, 18, 21, GRUEN)  # grünes Blatt statt Logo
    r(d, 15, 18, 16, 22, (40, 120, 60, 255))
    finish(im, "beutel")


def bild_handtasche():
    im, d = new()
    r(d, 10, 5, 12, 12, HOLZ_D); r(d, 19, 5, 21, 12, HOLZ_D); r(d, 11, 4, 20, 5, HOLZ_D)
    r(d, 4, 12, 27, 27, (138, 93, 54, 255)); r(d, 4, 12, 27, 15, (108, 70, 40, 255)); r(d, 4, 26, 27, 27, (108, 70, 40, 255))
    r(d, 14, 14, 17, 18, GOLD); r(d, 15, 16, 16, 16, HOLZ_D)
    broetchen(d, 20, 8)
    finish(im, "handtasche")


# ---------- Das Lager: derselbe Schrank, viermal voller ----------
def lager(n):
    im, d = new()
    r(d, 3, 3, 28, 28, HOLZ); r(d, 5, 5, 26, 26, (96, 62, 36, 255)); r(d, 5, 12, 26, 12, HOLZ); r(d, 5, 19, 26, 19, HOLZ)
    r(d, 4, 29, 6, 29, HOLZ_D); r(d, 25, 29, 27, 29, HOLZ_D)
    if n == 0:
        r(d, 15, 6, 15, 7, GRAU); r(d, 12, 8, 19, 8, GRAU); r(d, 11, 9, 20, 9, GRAU)  # ein Bügel
    plan = {1: [(16, 20, 0), (6, 20, 1)], 2: [(6, 20, 0), (16, 20, 1), (6, 13, 1), (16, 13, 0)],
            3: [(6, 20, 0), (16, 20, 1), (6, 13, 1), (16, 13, 0), (6, 6, 0), (16, 6, 1), (11, 17, 1), (11, 10, 0), (1, 23, 0), (21, 24, 1), (11, 0, 0)]}
    for x, y, b in plan.get(n, []):
        broetchen(d, x, y, bool(b))
    if n == 2:
        r(d, 13, 8, 16, 11, GOLD); r(d, 18, 7, 21, 11, ROSA)
    r(d, 22, 1, 27, 5, WEISS) if n else None  # Hildegards Zettel
    if n:
        r(d, 23, 2, 26, 2, INK); r(d, 23, 4, 25, 4, INK)
    finish(im, f"lager-{n}")


def bild_stapel():
    im, d = new()
    broetchen(d, 2, 21); broetchen(d, 11, 21, True); broetchen(d, 20, 21); broetchen(d, 6, 15, True); broetchen(d, 16, 15); broetchen(d, 11, 9)
    finish(im, "stapel")


# ---------- Personal ----------
def bild_brett():
    im, d = new()
    r(d, 2, 5, 29, 26, HOLZ_D); r(d, 4, 7, 27, 24, HOLZ)
    r(d, 5, 9, 11, 16, WEISS); r(d, 6, 11, 10, 11, GRAU_D); r(d, 6, 13, 9, 13, GRAU_D); r(d, 8, 8, 8, 9, ROT)
    r(d, 13, 8, 19, 14, GOLD); r(d, 14, 10, 18, 10, HOLZ_D); r(d, 14, 12, 17, 12, HOLZ_D); r(d, 16, 7, 16, 8, BLAU_D)
    r(d, 21, 10, 26, 18, CREME); r(d, 22, 12, 25, 12, ROT_D); r(d, 22, 14, 25, 14, INK); r(d, 22, 16, 24, 16, INK); r(d, 23, 9, 23, 10, ROT)
    r(d, 7, 18, 17, 22, ROSA); r(d, 9, 20, 15, 20, INK)
    finish(im, "brett")


def bild_kasse():
    im, d = new()
    r(d, 7, 11, 24, 23, ROSA); r(d, 5, 14, 26, 21, ROSA); r(d, 7, 22, 24, 24, (222, 110, 146, 255))
    r(d, 7, 8, 9, 11, ROSA); r(d, 18, 8, 20, 11, ROSA)
    r(d, 13, 11, 19, 11, INK); r(d, 14, 7, 18, 10, GOLD)  # Münze im Schlitz
    r(d, 5, 14, 11, 16, INK); r(d, 11, 14, 13, 14, INK); r(d, 13, 14, 16, 16, INK)  # Sonnenbrille
    r(d, 3, 17, 6, 20, (222, 110, 146, 255)); r(d, 4, 18, 4, 18, INK)
    r(d, 8, 25, 10, 27, ROSA); r(d, 20, 25, 22, 27, ROSA); r(d, 27, 14, 28, 16, ROSA)
    finish(im, "kasse")


def bild_riesentier():
    im, d = new()
    r(d, 9, 13, 26, 24, WEISS); r(d, 9, 23, 26, 24, GRAU)
    r(d, 4, 5, 15, 15, WEISS); r(d, 15, 4, 20, 14, GRAU); r(d, 16, 5, 19, 12, WEISS)  # Kopf, Ohr
    r(d, 3, 14, 6, 24, WEISS); r(d, 1, 23, 5, 25, WEISS); r(d, 6, 16, 6, 23, GRAU)  # Rüssel
    r(d, 4, 8, 8, 10, INK); r(d, 9, 8, 10, 8, INK); r(d, 11, 8, 14, 10, INK)  # Sonnenbrille
    r(d, 10, 25, 13, 29, WEISS); r(d, 21, 25, 24, 29, WEISS); r(d, 13, 25, 13, 29, GRAU); r(d, 24, 25, 24, 29, GRAU)
    r(d, 27, 15, 28, 20, GRAU); r(d, 12, 16, 22, 16, TEAL); r(d, 12, 19, 22, 19, TEAL)
    finish(im, "riesentier")


def bild_lappen():
    im, d = new()
    r(d, 6, 18, 25, 23, GRAU); r(d, 8, 16, 21, 18, WEISS); r(d, 24, 15, 28, 19, GRAU); r(d, 26, 20, 28, 24, GRAU_D); r(d, 6, 23, 25, 23, GRAU_D)
    r(d, 9, 19, 9, 19, INK); r(d, 13, 19, 13, 19, INK); r(d, 6, 21, 8, 21, INK)
    finish(im, "lappen")


def bild_dankkarte():
    im, d = new()
    r(d, 5, 6, 26, 26, CREME); r(d, 5, 6, 26, 8, TEAL); r(d, 5, 24, 26, 26, TEAL)
    r(d, 11, 11, 14, 14, ROT); r(d, 17, 11, 20, 14, ROT); r(d, 11, 14, 20, 16, ROT); r(d, 13, 17, 18, 18, ROT); r(d, 15, 19, 16, 20, ROT)
    finish(im, "dankkarte")


if __name__ == "__main__":
    for name, f in list(globals().items()):
        if name.startswith("bild_"):
            f()
    for n in range(4):
        lager(n)
