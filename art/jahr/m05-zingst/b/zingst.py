"""Ostsee-Kur in Zingst (m05-zingst), Welt: alle Grafiken der Welt-Hälfte, von Hand als Pixelart mit Pillow.
Aufruf im Projektordner: python -B art/jahr/m05-zingst/b/zingst.py   (einzelne Bilder: Namen dahinter)
Das Kostüm ist ein Overlay (64x64, Gesichtsfeld durchsichtig) über dem echten Gesicht; Fotos liegen nie im Repo.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
ROT, ROT_D, WEISS, CREME = (200, 44, 44, 255), (150, 30, 34, 255), (250, 246, 236, 255), (244, 232, 200, 255)
GOLD, GOLD_D, AMBER = (242, 201, 76, 255), (198, 150, 40, 255), (242, 153, 74, 255)
TEAL, TEAL_D, BLAU, BLAU_D, NACHT = (63, 193, 176, 255), (40, 140, 130, 255), (60, 110, 190, 255), (36, 62, 120, 255), (27, 36, 64, 255)
GRUEN, GRUEN_D, HOLZ, HOLZ_D, HOLZ_L = (78, 154, 52, 255), (46, 104, 40, 255), (138, 93, 54, 255), (90, 58, 30, 255), (176, 130, 80, 255)
GELB, GELB_D, PINK, LILA, GRAU, GRAU_D, SCHWARZ = (248, 214, 40, 255), (214, 170, 20, 255), (232, 120, 170, 255), (150, 90, 200, 255), (190, 196, 200, 255), (120, 128, 134, 255), (34, 36, 44, 255)
HAUT, HAUT_D, STROH, STROH_D, BLOND = (242, 200, 160, 255), (214, 160, 120, 255), (226, 190, 100, 255), (184, 140, 60, 255), (240, 214, 120, 255)


def neu(w, h=None, bg=(0, 0, 0, 0)):
    im = Image.new("RGBA", (w, h or w), bg)
    return im, ImageDraw.Draw(im)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def kontur(im):
    a = im.split()[3].point(lambda v: 255 if v else 0)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), a.filter(ImageFilter.MaxFilter(3)))
    out.alpha_composite(im)
    return out


def fertig(im, name, mal=2, rand=True):
    if rand:
        im = kontur(im)
    im.resize((im.width * mal, im.height * mal), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def punkte(d, pts, c):
    for x, y in pts:
        d.point((x, y), fill=c)


# ---------------------------------------------------------------- Kostüme (Overlay 32x32 Kunst-Pixel, Mitte frei)
def skin_ostsee():  # gelber Friesennerz: Kapuze um das Gesicht, Kordeln, Knebelknöpfe
    im, d = neu(32)
    r(d, 5, 1, 26, 5, GELB); r(d, 2, 3, 6, 9, GELB); r(d, 25, 3, 29, 9, GELB); r(d, 8, 0, 23, 1, GELB)
    r(d, 1, 8, 4, 26, GELB); r(d, 27, 8, 30, 26, GELB)
    r(d, 5, 5, 26, 5, GELB_D); r(d, 4, 6, 4, 26, GELB_D); r(d, 27, 6, 27, 26, GELB_D)
    r(d, 1, 26, 30, 31, GELB); r(d, 1, 26, 30, 26, GELB_D); r(d, 15, 27, 16, 31, GELB_D)
    r(d, 11, 27, 11, 30, WEISS); r(d, 20, 27, 20, 30, WEISS); punkte(d, [(11, 31), (20, 31)], BLAU)
    r(d, 13, 28, 14, 29, NACHT); r(d, 17, 28, 18, 29, NACHT)
    punkte(d, [(7, 2), (12, 1), (20, 2), (2, 14), (29, 19)], WEISS)  # Regentropfen-Glanz
    fertig(im, "skin-ostsee")


# ---------------------------------------------------------------- Bosse (64x64 Kunst-Pixel, x4)
def boss_moewe():  # Die Möwe: groß, frech, Fischbrötchen im Schnabel
    im, d = neu(64)
    r(d, 16, 26, 46, 48, WEISS); r(d, 12, 30, 20, 46, WEISS); r(d, 20, 22, 44, 28, WEISS)  # Rumpf
    r(d, 6, 28, 30, 40, GRAU); r(d, 2, 30, 10, 36, GRAU); r(d, 0, 32, 4, 34, GRAU_D); r(d, 8, 40, 26, 42, GRAU_D); r(d, 0, 36, 6, 37, SCHWARZ)  # Flügel
    r(d, 34, 8, 52, 26, WEISS); r(d, 36, 6, 50, 8, WEISS); r(d, 30, 18, 36, 28, WEISS)  # Kopf und Hals
    r(d, 43, 12, 46, 15, SCHWARZ); punkte(d, [(44, 12)], WEISS); r(d, 40, 9, 48, 10, GRAU_D)  # böser Blick mit Braue
    r(d, 52, 16, 62, 19, GELB); r(d, 52, 20, 60, 22, GELB_D); punkte(d, [(60, 19), (61, 19)], ROT)  # Schnabel
    r(d, 54, 20, 63, 27, HOLZ_L); r(d, 54, 23, 63, 24, GRAU); r(d, 56, 22, 58, 22, GRUEN); r(d, 54, 26, 63, 27, HOLZ)  # Fischbrötchen
    r(d, 22, 48, 25, 58, AMBER); r(d, 34, 48, 37, 58, AMBER); r(d, 19, 58, 28, 60, AMBER); r(d, 31, 58, 40, 60, AMBER)  # Beine
    r(d, 16, 44, 46, 48, GRAU)
    fertig(im, "boss-moewe", 4)


# ---------------------------------------------------------------- Icons und Requisiten
def icon_fischbude():  # Fischbude: Fischbrötchen
    im, d = neu(32)
    r(d, 4, 9, 27, 14, HOLZ_L); r(d, 6, 7, 25, 9, HOLZ_L); r(d, 8, 6, 22, 7, HOLZ)
    r(d, 2, 15, 29, 18, GRAU); r(d, 26, 14, 31, 19, GRAU); punkte(d, [(5, 16)], SCHWARZ); r(d, 28, 13, 31, 14, GRAU_D); r(d, 28, 19, 31, 20, GRAU_D)
    r(d, 3, 14, 28, 15, GRUEN); r(d, 8, 18, 14, 19, WEISS); r(d, 17, 18, 22, 19, ROT)
    r(d, 4, 19, 27, 24, HOLZ_L); r(d, 6, 24, 25, 25, HOLZ)
    fertig(im, "icon-fischbude")


def fx_fischplatte():  # „Empfehlung des Hauses“: ovale Platte mit ganzem Fisch, Zitrone, Petersilie
    im, d = neu(48)
    r(d, 4, 14, 43, 35, WEISS); r(d, 8, 11, 39, 38, WEISS); r(d, 8, 16, 39, 33, GRAU); r(d, 10, 14, 37, 35, CREME)
    r(d, 13, 20, 31, 29, BLAU); r(d, 16, 18, 28, 31, BLAU); r(d, 13, 24, 31, 29, GRAU); r(d, 31, 22, 34, 27, BLAU); r(d, 34, 19, 37, 30, BLAU_D)
    r(d, 16, 22, 17, 23, WEISS); punkte(d, [(17, 23)], SCHWARZ); punkte(d, [(21, 22), (24, 22), (27, 22), (22, 25), (25, 25)], BLAU_D)
    r(d, 12, 31, 17, 34, GELB); r(d, 13, 32, 16, 33, WEISS); r(d, 30, 15, 34, 17, GRUEN); r(d, 32, 14, 35, 15, GRUEN_D)
    fertig(im, "fx-fischplatte", 4)


def fx_fischbroetchen():
    im, d = neu(48)
    r(d, 6, 12, 41, 21, HOLZ_L); r(d, 10, 9, 37, 12, HOLZ_L); r(d, 14, 8, 32, 9, HOLZ); punkte(d, [(15, 11), (22, 10), (30, 12)], CREME)
    r(d, 3, 22, 44, 26, GRAU); r(d, 40, 19, 47, 29, GRAU_D); punkte(d, [(7, 23), (8, 23)], SCHWARZ)
    r(d, 5, 21, 42, 22, GRUEN); r(d, 12, 26, 22, 27, WEISS); r(d, 26, 26, 34, 27, ROT)
    r(d, 6, 27, 41, 35, HOLZ_L); r(d, 10, 35, 37, 37, HOLZ)
    fertig(im, "fx-fischbroetchen", 4)


def strandkorb():
    im, d = neu(32)
    r(d, 4, 6, 27, 27, HOLZ_L); r(d, 4, 6, 27, 8, HOLZ); r(d, 4, 6, 6, 27, HOLZ); r(d, 25, 6, 27, 27, HOLZ)
    for x in range(7, 25, 4):  # blau-weiß gestreifte Polster
        r(d, x, 9, x + 1, 20, BLAU); r(d, x + 2, 9, x + 3, 20, WEISS)
    r(d, 7, 21, 24, 24, BLAU_D); r(d, 4, 25, 27, 27, HOLZ_D); r(d, 5, 28, 8, 30, HOLZ_D); r(d, 23, 28, 26, 30, HOLZ_D)
    r(d, 2, 3, 29, 6, WEISS); r(d, 2, 5, 29, 6, BLAU)  # Markise
    fertig(im, "strandkorb")


def moewe_flug():  # zwei Bilder nebeneinander (Flügel oben, Flügel unten) für die Möwen über der Karte
    im, d = neu(32, 12)
    for o, oben in ((0, True), (16, False)):
        r(d, o + 6, 5, o + 9, 7, WEISS); r(d, o + 10, 5, o + 11, 6, GELB)
        if oben:
            r(d, o + 2, 2, o + 5, 4, GRAU); r(d, o + 0, 0, o + 2, 2, GRAU); r(d, o + 9, 2, o + 12, 4, GRAU); r(d, o + 12, 0, o + 14, 2, GRAU)
        else:
            r(d, o + 2, 6, o + 5, 8, GRAU); r(d, o + 0, 8, o + 2, 10, GRAU); r(d, o + 9, 7, o + 12, 8, GRAU); r(d, o + 12, 8, o + 14, 10, GRAU)
    fertig(im, "moewe-flug")


# ---------------------------------------------------------------- Kulissen (320x180 Kunst-Pixel, x4 = 1280x720)
def bg_seebruecke():  # Seebrücke Zingst: grauer Himmel, Ostsee, langer Holzsteg mit Laternen, Strandkörbe, Buhnen
    im, d = neu(320, 180, (176, 196, 210, 255))
    r(d, 0, 0, 319, 40, (150, 172, 192, 255))
    for (x, y, w) in ((20, 14, 60), (120, 8, 80), (230, 20, 70), (70, 30, 50)):  # Wolken
        r(d, x, y, x + w, y + 7, (214, 224, 232, 255)); r(d, x + 8, y - 4, x + w - 10, y, (214, 224, 232, 255))
    r(d, 0, 78, 319, 132, (60, 110, 140, 255)); r(d, 0, 78, 319, 80, (120, 160, 180, 255))
    seed = 5
    for i in range(70):  # Wellenkämme
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        x, y = seed % 310, 84 + (seed >> 8) % 46
        r(d, x, y, x + 6 + (seed >> 4) % 6, y, (200, 224, 232, 255))
    r(d, 0, 132, 319, 179, (226, 208, 160, 255)); r(d, 0, 132, 319, 134, (240, 232, 210, 255))
    for i in range(120):
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        d.point((seed % 319, 136 + (seed >> 8) % 42), fill=(196, 176, 130, 255))
    # Steg: läuft von vorn Mitte perspektivisch zum Horizont
    for y in range(82, 180):
        t = (y - 82) / 98.0
        half = 6 + int(64 * t)
        r(d, 160 - half, y, 160 + half, y, HOLZ_L if (y // 3) % 2 else HOLZ)
        d.point((160 - half, y), fill=INK); d.point((160 + half, y), fill=INK)
    for y in range(86, 180, 22):  # Geländerpfosten und Laternen
        t = (y - 82) / 98.0
        half = 6 + int(64 * t)
        hgt = 6 + int(22 * t)
        for sx in (160 - half, 160 + half):
            r(d, sx - 1, y - hgt, sx + 1, y, HOLZ_D)
            r(d, sx - 2, y - hgt - 3, sx + 2, y - hgt, GOLD)
    r(d, 150, 72, 170, 82, (220, 220, 214, 255)); r(d, 148, 70, 172, 72, ROT_D); r(d, 158, 64, 162, 70, ROT_D)  # Tauchgondel-Häuschen am Ende
    for x in range(8, 120, 14):  # Buhnen
        r(d, x, 118 + x // 14, x + 2, 132, HOLZ_D)
    for (x, y) in ((22, 146), (58, 156), (250, 148), (286, 158)):  # Strandkörbe
        r(d, x, y, x + 22, y + 20, HOLZ_L); r(d, x, y, x + 22, y + 2, HOLZ); r(d, x, y, x + 1, y + 20, INK); r(d, x + 21, y, x + 22, y + 20, INK)
        for sx in range(x + 3, x + 19, 4):
            r(d, sx, y + 4, sx + 1, y + 14, BLAU); r(d, sx + 2, y + 4, sx + 3, y + 14, WEISS)
        r(d, x - 2, y - 3, x + 24, y, WEISS); r(d, x - 2, y - 1, x + 24, y, BLAU)
    for (x, y) in ((40, 50), (96, 62), (214, 44), (270, 58), (180, 30)):  # Möwen am Himmel
        r(d, x, y, x + 2, y, WEISS); r(d, x + 3, y + 1, x + 4, y + 1, WEISS); r(d, x + 5, y, x + 7, y, WEISS)
    im.convert("RGB").resize((1280, 720), Image.NEAREST).save(OUT / "bg-seebruecke.png"); print("ok bg-seebruecke")


ALLE = {
    "skin-ostsee": skin_ostsee, "boss-moewe": boss_moewe, "icon-fischbude": icon_fischbude, "fx-fischplatte": fx_fischplatte,
    "fx-fischbroetchen": fx_fischbroetchen, "strandkorb": strandkorb, "moewe-flug": moewe_flug, "bg-seebruecke": bg_seebruecke,
}

if __name__ == "__main__":
    for name in sys.argv[1:] or ALLE:
        ALLE[name]()
