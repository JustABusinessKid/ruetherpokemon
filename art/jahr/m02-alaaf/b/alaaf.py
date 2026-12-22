"""Alaaf & Ahoi (Februar 2027), Agent B: alle Grafiken der Welt-Hälfte, von Hand als Pixelart mit Pillow.
Aufruf im Projektordner: python -B art/jahr/m02-alaaf/b/alaaf.py   (einzelne Bilder: Namen dahinter)
Kostüme sind Overlays (64x64, Gesichtsfeld durchsichtig) über dem echten Gesicht. Die Bosse des Dreigestirns tragen das echte
Pixel-Gesicht aus sprites/<id>.png als Kopf auf einem gezeichneten Kostüm; Fotos selbst liegen nie im Repo.
"""
import random
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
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
def skin_christian():  # Börsenbulle: Hörner, Nasenring, grüner Kurspfeil
    im, d = neu(32)
    for s in (0, 1):  # Hörner links und rechts, nach außen und oben gebogen
        x = lambda v: v if s == 0 else 31 - v
        for (a, b, y0, y1) in ((6, 9, 5, 7), (3, 7, 3, 5), (1, 4, 1, 3), (0, 2, 0, 1)):
            r(d, min(x(a), x(b)), y0, max(x(a), x(b)), y1, CREME)
        r(d, min(x(7), x(9)), 6, max(x(7), x(9)), 7, HOLZ_L)
    r(d, 10, 4, 21, 6, HOLZ); r(d, 12, 3, 19, 3, HOLZ_D)  # Fellschopf
    r(d, 13, 26, 18, 26, GOLD); r(d, 12, 27, 13, 30, GOLD); r(d, 18, 27, 19, 30, GOLD); r(d, 13, 31, 18, 31, GOLD_D)  # Nasenring
    r(d, 27, 20, 29, 27, GRUEN); r(d, 26, 21, 30, 22, GRUEN); r(d, 28, 19, 28, 19, GRUEN)  # Pfeil nach oben: plus 70 Prozent
    fertig(im, "skin-jeck-christian")


def skin_hildegard():  # Funkenmariechen: Dreispitz mit Feder, weiße Zöpfe, rote Uniform mit Goldknöpfen
    im, d = neu(32)
    r(d, 4, 4, 27, 7, NACHT); r(d, 8, 2, 23, 4, NACHT); r(d, 2, 6, 6, 8, NACHT); r(d, 25, 6, 29, 8, NACHT)
    r(d, 4, 7, 27, 7, WEISS); r(d, 2, 8, 6, 8, WEISS); r(d, 25, 8, 29, 8, WEISS)
    r(d, 20, 0, 22, 3, ROT); r(d, 22, 0, 24, 1, WEISS)  # Federbusch rot-weiß
    r(d, 14, 3, 17, 5, GOLD)
    for x in (1, 28):  # Zöpfe
        r(d, x, 10, x + 2, 21, WEISS); r(d, x, 13, x + 2, 13, GRAU); r(d, x, 17, x + 2, 17, GRAU); r(d, x, 22, x + 2, 23, ROT)
    r(d, 3, 27, 28, 31, ROT); r(d, 14, 27, 17, 31, WEISS)
    for y in (28, 30):
        punkte(d, [(12, y), (19, y)], GOLD)
    r(d, 3, 27, 6, 28, GOLD); r(d, 25, 27, 28, 28, GOLD)
    fertig(im, "skin-jeck-hildegard")


def skin_viktor():  # Wunderbaum: Duftbaum-Umriss um den ganzen Rahmen, Faden oben, Stamm unten
    im, d = neu(32)
    r(d, 15, 0, 16, 2, WEISS); r(d, 13, 0, 18, 0, WEISS)  # Faden
    r(d, 13, 2, 18, 4, GRUEN); r(d, 10, 4, 21, 6, GRUEN)
    for i, y in enumerate((6, 12, 18)):  # drei Zacken je Seite
        r(d, 0 + (2 - i), y, 5, y + 5, GRUEN); r(d, 26, y, 31 - (2 - i), y + 5, GRUEN)
        r(d, 3, y + 5, 5, y + 6, GRUEN_D); r(d, 26, y + 5, 28, y + 6, GRUEN_D)
    r(d, 0, 24, 31, 27, GRUEN); r(d, 0, 27, 31, 27, GRUEN_D)
    r(d, 13, 28, 18, 31, HOLZ)
    r(d, 7, 25, 24, 26, WEISS)  # Etikett „Neuwagen“
    punkte(d, [(9, 25), (12, 26), (15, 25), (18, 26), (21, 25)], GRUEN_D)
    fertig(im, "skin-jeck-viktor")


def skin_micha():  # Pirat: Dreispitz mit gebrannter Scheibe statt Totenkopf (Raubkopie), Ohrring, rotes Tuch
    im, d = neu(32)
    r(d, 3, 4, 28, 8, SCHWARZ); r(d, 7, 1, 24, 4, SCHWARZ); r(d, 1, 6, 4, 9, SCHWARZ); r(d, 27, 6, 30, 9, SCHWARZ)
    r(d, 3, 8, 28, 8, GOLD)
    r(d, 13, 2, 18, 7, GRAU); r(d, 14, 1, 17, 1, GRAU); r(d, 15, 4, 16, 5, SCHWARZ); r(d, 13, 2, 14, 3, WEISS); r(d, 17, 6, 18, 7, TEAL)  # Scheibe
    r(d, 10, 6, 12, 7, WEISS); r(d, 19, 6, 21, 7, WEISS)  # gekreuzte Knochen angedeutet
    r(d, 27, 10, 31, 12, ROT); r(d, 29, 13, 31, 17, ROT); r(d, 28, 13, 28, 14, ROT_D)  # Tuch
    r(d, 1, 18, 3, 18, GOLD); r(d, 0, 19, 0, 21, GOLD); r(d, 4, 19, 4, 21, GOLD); r(d, 1, 22, 3, 22, GOLD_D)  # Ohrring
    fertig(im, "skin-jeck-micha")


def skin_ramona():  # Prinzessin: Krone, Zepter mit Kreditkarte („Unlimited Credits“), rosa Kragen
    im, d = neu(32)
    r(d, 7, 4, 24, 7, GOLD); r(d, 7, 7, 24, 7, GOLD_D)
    for x in (7, 11, 15, 20, 24):
        r(d, x - (1 if x in (15,) else 0), 1, x + (1 if x == 15 else 0), 4, GOLD)
    punkte(d, [(9, 5), (22, 5)], TEAL); r(d, 15, 5, 16, 6, PINK)
    r(d, 28, 12, 29, 31, GOLD); r(d, 28, 12, 28, 31, GOLD_D)  # Zepterstab
    r(d, 24, 5, 31, 11, TEAL); r(d, 24, 7, 31, 8, NACHT); r(d, 25, 10, 27, 10, GOLD)  # Karte mit Magnetstreifen und Chip
    r(d, 4, 28, 25, 31, PINK); r(d, 12, 28, 17, 29, WEISS); punkte(d, [(7, 29), (22, 29), (10, 30), (19, 30)], GOLD)
    fertig(im, "skin-jeck-ramona")


def skin_jeck():  # allgemein: Narrenkappe mit Schellen
    im, d = neu(32)
    r(d, 6, 5, 15, 8, ROT); r(d, 16, 5, 25, 8, GELB); r(d, 6, 8, 25, 8, WEISS)
    r(d, 4, 2, 8, 5, ROT); r(d, 2, 0, 5, 2, ROT); r(d, 23, 2, 27, 5, GELB); r(d, 26, 0, 29, 2, GELB); r(d, 14, 1, 17, 5, BLAU)
    punkte(d, [(2, 3), (3, 3), (28, 3), (29, 3), (15, 0), (16, 0)], GOLD)
    r(d, 13, 18, 18, 22, ROT); r(d, 14, 17, 17, 23, ROT); punkte(d, [(14, 18)], WEISS)  # Pappnase
    fertig(im, "skin-jeck")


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
def kopf(im, wer, x=16, y=10, n=32):
    """Echtes Pixel-Gesicht als Kopf: sprites/<wer>.png auf n Kunst-Pixel, mit dunklem Rand."""
    face = Image.open(ROOT / "sprites" / f"{wer}.png").convert("RGBA").resize((n, n), Image.NEAREST)
    ImageDraw.Draw(im).rectangle((x - 1, y - 1, x + n, y + n), fill=INK)
    im.alpha_composite(face, (x, y))


def rumpf(d, farbe, dunkel, y=43):
    r(d, 12, y, 51, 63, farbe); r(d, 6, y + 3, 12, 63, farbe); r(d, 51, y + 3, 57, 63, farbe)
    r(d, 12, 60, 51, 63, dunkel); r(d, 31, y, 32, 63, dunkel)


def boss_bauer():  # Christian als Bauer: Hut mit Pfauenfedern, Dreschflegel, Stadtschlüssel am Gürtel
    im, d = neu(64)
    rumpf(d, WEISS, GRAU)
    r(d, 12, 43, 51, 46, ROT); r(d, 26, 47, 37, 63, ROT); r(d, 6, 56, 57, 58, HOLZ_D); r(d, 29, 55, 34, 59, GOLD)  # rot-weißes Wams, Gürtel
    r(d, 3, 58, 9, 63, HAUT); r(d, 54, 58, 60, 63, HAUT)
    r(d, 56, 14, 58, 60, HOLZ); r(d, 56, 14, 58, 15, HOLZ_D)  # Dreschflegel: Stiel, Kette, Schlagholz
    punkte(d, [(57, 12), (56, 10), (57, 8)], GRAU_D); r(d, 52, 2, 56, 9, HOLZ_L); r(d, 52, 2, 56, 3, HOLZ_D)
    kopf(im, "christian")
    r(d, 10, 6, 53, 10, HOLZ_D); r(d, 18, 1, 45, 6, HOLZ); r(d, 18, 5, 45, 6, ROT)  # Bauernhut mit breiter Krempe
    for i, x in enumerate((20, 24, 28)):  # Pfauenfedern
        r(d, x, 0, x + 1, 4, GRUEN); r(d, x - 1, 0, x + 2, 1, TEAL); punkte(d, [(x, 0), (x + 1, 0)], BLAU_D)
    fertig(im, "boss-bauer", 4)


def boss_jungfrau():  # Viktor als Jungfrau: Krone, blonde Zöpfe, Kleid, Spiegel. Er steht wie immer mit dem Rücken zu uns.
    im, d = neu(64)
    rumpf(d, WEISS, GRAU)
    r(d, 12, 43, 51, 47, GOLD); r(d, 20, 48, 43, 63, CREME); punkte(d, [(24, 52), (38, 55), (30, 58), (27, 50), (36, 60)], GOLD)
    r(d, 3, 58, 9, 63, HAUT); r(d, 54, 58, 60, 63, HAUT)
    r(d, 2, 40, 9, 50, GOLD); r(d, 3, 41, 8, 49, TEAL); punkte(d, [(4, 42), (5, 43)], WEISS); r(d, 5, 51, 6, 58, GOLD_D)  # Spiegel
    kopf(im, "viktor")
    for x in (10, 49):  # Zöpfe
        r(d, x, 12, x + 4, 46, BLOND)
        for y in (17, 23, 29, 35, 41):
            r(d, x, y, x + 4, y, STROH_D)
        r(d, x, 44, x + 4, 46, ROT)
    r(d, 14, 6, 49, 10, BLOND)
    r(d, 20, 3, 43, 7, GOLD); r(d, 20, 7, 43, 7, GOLD_D)
    for x in (20, 26, 31, 37, 42):
        r(d, x, 0, x + 1, 3, GOLD)
    punkte(d, [(23, 5), (40, 5)], ROT); r(d, 31, 4, 32, 5, TEAL)
    fertig(im, "boss-jungfrau", 4)


def boss_prinz():  # Moshe als Prinz: weiß-rotes Ornat, Kette mit Preisschild (Titel gekauft), Pritsche, Fasanenfedern am Hut
    im, d = neu(64)
    rumpf(d, WEISS, GRAU)
    r(d, 6, 46, 12, 63, ROT); r(d, 51, 46, 57, 63, ROT); r(d, 12, 43, 51, 45, GOLD)  # Umhang und Kragen
    for x in range(18, 46, 4):
        punkte(d, [(x, 49), (x + 1, 50)], GOLD)
    r(d, 22, 52, 41, 53, GOLD); r(d, 29, 54, 34, 59, GOLD); r(d, 30, 55, 33, 58, GOLD_D)  # Prinzenkette mit Orden
    r(d, 36, 56, 44, 61, CREME); r(d, 37, 58, 42, 58, INK); r(d, 37, 60, 40, 60, ROT); punkte(d, [(36, 56)], INK)  # Preisschild
    r(d, 3, 58, 9, 63, HAUT); r(d, 54, 58, 60, 63, HAUT)
    r(d, 4, 30, 6, 60, HOLZ); r(d, 1, 22, 9, 32, ROT); r(d, 1, 24, 9, 25, WEISS); r(d, 1, 28, 9, 29, WEISS)  # Pritsche
    face = Image.open(ROOT / "sprites" / "moshe.png").convert("RGBA").resize((40, 40), Image.NEAREST)
    im.alpha_composite(face, (12, 4))
    for i, x in enumerate((40, 43, 46)):  # Fasanenfedern am Hut
        r(d, x, 0 + i, x + 1, 8, HOLZ_L); punkte(d, [(x, 2 + i), (x + 1, 4 + i), (x, 6 + i)], HOLZ_D)
    fertig(im, "boss-prinz", 4)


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
def koelsch(d, x, y, h=14):  # Kölschstange
    r(d, x, y + 3, x + 5, y + h, GOLD); r(d, x, y + 3, x, y + h, WEISS); r(d, x + 5, y + 3, x + 5, y + h, GOLD_D)
    r(d, x - 1, y, x + 6, y + 3, WEISS); r(d, x + 1, y - 1, x + 4, y, WEISS)
    punkte(d, [(x + 2, y + 6), (x + 3, y + 9), (x + 2, y + 11)], CREME)


def icon_koelsch():  # Kölsch-Bude: drei Stangen im Kranz
    im, d = neu(32)
    r(d, 3, 24, 28, 27, HOLZ); r(d, 3, 27, 28, 27, HOLZ_D); r(d, 14, 6, 17, 24, HOLZ_D); r(d, 12, 4, 19, 6, HOLZ)
    koelsch(d, 4, 9); koelsch(d, 22, 9); koelsch(d, 13, 12, 11)
    fertig(im, "icon-koelsch")


def icon_fischbude():  # Fischbude: Fischbrötchen
    im, d = neu(32)
    r(d, 4, 9, 27, 14, HOLZ_L); r(d, 6, 7, 25, 9, HOLZ_L); r(d, 8, 6, 22, 7, HOLZ)
    r(d, 2, 15, 29, 18, GRAU); r(d, 26, 14, 31, 19, GRAU); punkte(d, [(5, 16)], SCHWARZ); r(d, 28, 13, 31, 14, GRAU_D); r(d, 28, 19, 31, 20, GRAU_D)
    r(d, 3, 14, 28, 15, GRUEN); r(d, 8, 18, 14, 19, WEISS); r(d, 17, 18, 22, 19, ROT)
    r(d, 4, 19, 27, 24, HOLZ_L); r(d, 6, 24, 25, 25, HOLZ)
    fertig(im, "icon-fischbude")


def kamelle_bild(im=None):
    im, d = neu(32) if im is None else (im, ImageDraw.Draw(im))
    r(d, 9, 10, 22, 21, ROT); r(d, 9, 10, 22, 11, PINK); r(d, 13, 10, 15, 21, WEISS); r(d, 18, 10, 20, 21, WEISS)
    for s in (0, 1):  # gedrehte Papierenden
        x = lambda v: v if s == 0 else 31 - v
        for (a, b, y0, y1) in ((6, 8, 13, 18), (3, 5, 11, 20), (1, 2, 9, 22)):
            r(d, min(x(a), x(b)), y0, max(x(a), x(b)), y1, GELB)
        r(d, min(x(6), x(8)), 15, max(x(6), x(8)), 16, GELB_D)
    return im


def strauss_bild():
    im, d = neu(32)
    r(d, 14, 16, 17, 30, GRUEN_D); r(d, 11, 18, 13, 22, GRUEN); r(d, 18, 20, 21, 24, GRUEN)
    r(d, 12, 24, 19, 27, ROT); r(d, 10, 25, 21, 26, ROT); r(d, 14, 24, 17, 27, WEISS)  # Schleife
    for (x, y, c) in ((9, 5, ROT), (17, 3, GELB), (13, 10, PINK), (20, 10, LILA), (5, 11, WEISS)):
        r(d, x, y, x + 5, y + 5, c); r(d, x + 1, y - 1, x + 4, y + 6, c); r(d, x + 2, y + 2, x + 3, y + 3, GOLD)
    return im


def icons():
    fertig(kamelle_bild(), "icon-kamelle")
    fertig(kamelle_bild(), "kamelle", 8)
    fertig(strauss_bild(), "icon-struessjer")
    fertig(strauss_bild(), "struessjer", 8)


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


def fx_duftbaum():  # Wunderbaum am Faden
    im, d = neu(48)
    r(d, 23, 0, 24, 8, WEISS)
    for (x0, x1, y0, y1) in ((20, 27, 8, 13), (16, 31, 13, 20), (12, 35, 20, 28), (8, 39, 28, 37)):
        r(d, x0, y0, x1, y1, GRUEN); r(d, x0, y1 - 1, x1, y1, GRUEN_D)
    r(d, 20, 37, 27, 45, HOLZ); r(d, 16, 23, 31, 26, WEISS); punkte(d, [(18, 24), (22, 25), (26, 24), (29, 25)], GRUEN_D)
    for (x, y) in ((6, 14), (38, 12), (42, 22), (4, 24)):  # Duftschwaden
        r(d, x, y, x + 3, y + 2, (150, 220, 90, 255))
    fertig(im, "fx-duftbaum", 4)


def nubbel():  # Strohpuppe, die an der Bude hängt und an allem schuld ist
    im, d = neu(32)
    r(d, 15, 0, 16, 5, HOLZ_D)
    r(d, 12, 5, 19, 11, STROH); r(d, 11, 3, 20, 5, HOLZ_D); r(d, 13, 2, 18, 3, HOLZ_D)  # Kopf mit Hut
    punkte(d, [(14, 8), (17, 8)], INK); r(d, 14, 10, 17, 10, ROT)
    r(d, 10, 12, 21, 22, BLAU); r(d, 5, 13, 10, 16, BLAU); r(d, 21, 13, 26, 16, BLAU); r(d, 15, 12, 16, 22, BLAU_D)
    r(d, 3, 13, 5, 16, STROH); r(d, 26, 13, 28, 16, STROH)
    r(d, 11, 23, 14, 29, HOLZ); r(d, 17, 23, 20, 29, HOLZ); r(d, 10, 29, 14, 31, STROH); r(d, 17, 29, 21, 31, STROH)
    punkte(d, [(12, 4), (19, 12), (9, 22), (22, 21)], STROH_D)
    fertig(im, "nubbel")


def strandkorb():
    im, d = neu(32)
    r(d, 4, 6, 27, 27, HOLZ_L); r(d, 4, 6, 27, 8, HOLZ); r(d, 4, 6, 6, 27, HOLZ); r(d, 25, 6, 27, 27, HOLZ)
    for x in range(7, 25, 4):  # blau-weiß gestreifte Polster
        r(d, x, 9, x + 1, 20, BLAU); r(d, x + 2, 9, x + 3, 20, WEISS)
    r(d, 7, 21, 24, 24, BLAU_D); r(d, 4, 25, 27, 27, HOLZ_D); r(d, 5, 28, 8, 30, HOLZ_D); r(d, 23, 28, 26, 30, HOLZ_D)
    r(d, 2, 3, 29, 6, WEISS); r(d, 2, 5, 29, 6, BLAU)  # Markise
    fertig(im, "strandkorb")


def schere():
    im, d = neu(32)
    for i in range(14):  # zwei gekreuzte Klingen
        r(d, 6 + i, 4 + i, 7 + i, 5 + i, GRAU); r(d, 25 - i, 4 + i, 26 - i, 5 + i, GRAU)
    punkte(d, [(15, 14), (16, 14), (15, 15), (16, 15)], GRAU_D)
    for x in (4, 19):  # Griffe
        r(d, x, 19, x + 8, 27, ROT); r(d, x + 2, 21, x + 6, 25, (0, 0, 0, 0))
    fertig(im, "schere")


def moewe_flug():  # zwei Bilder nebeneinander (Flügel oben, Flügel unten) für die Möwen über der Karte
    im, d = neu(32, 12)
    for o, oben in ((0, True), (16, False)):
        r(d, o + 6, 5, o + 9, 7, WEISS); r(d, o + 10, 5, o + 11, 6, GELB)
        if oben:
            r(d, o + 2, 2, o + 5, 4, GRAU); r(d, o + 0, 0, o + 2, 2, GRAU); r(d, o + 9, 2, o + 12, 4, GRAU); r(d, o + 12, 0, o + 14, 2, GRAU)
        else:
            r(d, o + 2, 6, o + 5, 8, GRAU); r(d, o + 0, 8, o + 2, 10, GRAU); r(d, o + 9, 7, o + 12, 8, GRAU); r(d, o + 12, 8, o + 14, 10, GRAU)
    fertig(im, "moewe-flug")


def konfetti():  # Kachel 48x48 mit Konfetti und kurzen Luftschlangen-Stücken, durchsichtig
    im, d = neu(48)
    farben = (ROT, GELB, TEAL, BLAU, PINK, GRUEN, WEISS, LILA)
    rnd = random.Random(11)
    for i in range(40):
        x, y, c = rnd.randrange(46), rnd.randrange(46), rnd.choice(farben)
        if i % 6 == 0:
            r(d, x, y, x + 2, y, c); r(d, x + 2, y + 1, x + 3, y + 1, c)
        else:
            r(d, x, y, x + 1, y + (i % 2), c)
    fertig(im, "konfetti", 2, rand=False)


def luftschlange():  # Girlande für Schilder und Marker, 32x8
    im, d = neu(32, 8)
    for i, c in enumerate((ROT, GELB, TEAL, PINK, BLAU, GELB, ROT, TEAL)):
        y = 1 + (i % 2) * 2
        r(d, i * 4, y, i * 4 + 3, y + 1, c); r(d, i * 4 + 3, y + 2, i * 4 + 3, y + 3 + (i % 3), c)
    fertig(im, "luftschlange", 2, rand=False)


def kranz():  # Kölschkranz von oben: runder Träger mit sechs Kölsch und Griff, statt des Bierdeckel-Glücksrads (60x60, wie die Leinwand)
    im, d = neu(60)
    d.ellipse((0, 0, 59, 59), fill=INK); d.ellipse((2, 2, 57, 57), fill=HOLZ); d.ellipse((5, 5, 54, 54), fill=HOLZ_L)
    d.ellipse((23, 23, 36, 36), fill=HOLZ_D); d.ellipse((26, 26, 33, 33), fill=GOLD)
    import math
    for i in range(6):
        a = math.radians(i * 60 + 30 - 90)
        cx, cy = 29.5 + 21 * math.cos(a), 29.5 + 21 * math.sin(a)
        d.ellipse((cx - 5, cy - 5, cx + 5, cy + 5), fill=INK); d.ellipse((cx - 4, cy - 4, cx + 4, cy + 4), fill=WEISS); d.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=GOLD)
        d.point((cx - 1, cy - 2), fill=WEISS)
    for i in range(6):
        a = math.radians(i * 60 - 90)
        d.line((29.5 + 8 * math.cos(a), 29.5 + 8 * math.sin(a), 29.5 + 27 * math.cos(a), 29.5 + 27 * math.sin(a)), fill=HOLZ)
    fertig(im, "kranz", 4, rand=False)


def wagen():  # die Haunebu als Karnevalswagen: die echte Scheibe (art/fx-haunebu.png) mit Girlanden, Wimpeln, Rädern und Kamelle
    base = Image.open(ROOT / "art" / "fx-haunebu.png").convert("RGBA")
    im, d = neu(64)
    for i, c in enumerate((ROT, GELB, TEAL, PINK, BLAU, GELB, ROT, TEAL, PINK, BLAU, ROT)):  # Wimpelkette über der Kuppel
        x = 5 + i * 5
        y = 6 + abs(5 - i)
        r(d, x, y, x + 3, y + 1, c); r(d, x + 1, y + 2, x + 2, y + 3, c)
    r(d, 4, 44, 59, 48, ROT); r(d, 4, 46, 59, 46, WEISS)  # Bordüre rot-weiß
    for x in range(6, 58, 6):
        r(d, x, 49, x + 2, 52, GELB if (x // 6) % 2 else TEAL)
    for x in (12, 44):  # Räder
        r(d, x, 54, x + 7, 61, SCHWARZ); r(d, x + 2, 56, x + 5, 59, GRAU)
    for (x, y, c) in ((2, 30, ROT), (58, 26, GELB), (1, 18, PINK), (60, 38, TEAL), (56, 12, ROT)):  # fliegende Kamelle
        r(d, x, y, x + 3, y + 1, c); punkte(d, [(x - 1, y), (x + 4, y + 1)], GELB)
    deko = kontur(im).resize((256, 256), Image.NEAREST)
    out = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    out.alpha_composite(base); out.alpha_composite(deko)
    out.save(OUT / "wagen.png"); print("ok wagen")


# ---------------------------------------------------------------- Kulissen (320x180 Kunst-Pixel, x4 = 1280x720)
def haus(d, x, w, h, wand, dach, boden=128, fenster=GELB):
    y = boden - h
    r(d, x, y, x + w, boden, wand); r(d, x, y, x + w, y + 1, INK); r(d, x, y, x, boden, INK); r(d, x + w, y, x + w, boden, INK)
    for i in range(0, w // 2 + 1):  # Treppengiebel
        r(d, x + i, y - i // 2 * 2 - 2, x + w - i, y - i // 2 * 2, dach)
    for fy in range(y + 8, boden - 22, 16):
        for fx in range(x + 6, x + w - 8, 12):
            r(d, fx, fy, fx + 6, fy + 9, INK); r(d, fx + 1, fy + 1, fx + 5, fy + 8, fenster); r(d, fx + 3, fy + 1, fx + 3, fy + 8, INK)
    r(d, x + w // 2 - 5, boden - 16, x + w // 2 + 5, boden, HOLZ_D)


def bg_altermarkt():  # Alter Markt in der Session: Giebelhäuser, Rathausturm, Bühne, Girlanden, Konfetti, Menge mit Hüten
    im, d = neu(320, 180, (60, 80, 140, 255))
    r(d, 0, 0, 319, 60, (48, 62, 120, 255)); r(d, 0, 60, 319, 128, (86, 104, 160, 255))
    r(d, 144, 16, 176, 128, (196, 176, 140, 255)); r(d, 148, 6, 172, 16, (160, 140, 110, 255)); r(d, 156, 0, 164, 6, (70, 110, 100, 255))  # Rathausturm
    for y in range(24, 120, 18):
        r(d, 152, y, 158, y + 10, NACHT); r(d, 162, y, 168, y + 10, NACHT)
    r(d, 154, 22, 166, 34, WEISS); r(d, 159, 24, 160, 29, INK); r(d, 160, 28, 163, 29, INK)  # Turmuhr
    for (x, w, h, wand, dach) in ((0, 44, 70, (214, 120, 96, 255), ROT_D), (46, 40, 84, (232, 212, 150, 255), HOLZ_D), (88, 52, 62, (150, 190, 170, 255), ROT_D),
                                  (180, 46, 76, (226, 190, 120, 255), HOLZ_D), (228, 44, 88, (206, 110, 110, 255), ROT_D), (274, 46, 66, (170, 196, 220, 255), HOLZ_D)):
        haus(d, x, w, h, wand, dach)
    r(d, 0, 128, 319, 179, (150, 140, 130, 255))
    for y in range(130, 180, 8):  # Kopfsteinpflaster
        for x in range((y // 8 % 2) * 6, 320, 12):
            r(d, x, y, x + 9, y + 5, (170, 160, 148, 255)); r(d, x, y + 5, x + 9, y + 5, (120, 112, 104, 255))
    for i in range(0, 320, 8):  # Girlanden quer über den Platz
        c = (ROT, GELB, TEAL, PINK, BLAU)[(i // 8) % 5]
        y = 40 + int(10 * abs(((i % 160) - 80) / 80.0) ** 2 * -1 + 10)
        r(d, i, y, i + 5, y + 1, WEISS); r(d, i + 1, y + 2, i + 4, y + 6, c); r(d, i + 2, y + 7, i + 3, y + 8, c)
    r(d, 96, 108, 224, 128, HOLZ_D); r(d, 96, 104, 224, 108, ROT); r(d, 96, 106, 224, 106, WEISS)  # Bühne
    r(d, 100, 70, 104, 108, HOLZ); r(d, 216, 70, 220, 108, HOLZ); r(d, 96, 64, 224, 72, ROT); r(d, 96, 68, 224, 69, WEISS)
    for x in range(102, 220, 10):
        r(d, x, 72, x + 5, 76, GELB if (x // 10) % 2 else TEAL)
    seed = 7
    for x in range(2, 318, 9):  # Menge von hinten: Köpfe mit Hüten
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        y = 150 + seed % 14
        c = (ROT, GELB, TEAL, BLAU, PINK, GRUEN, LILA)[(seed >> 5) % 7]
        r(d, x, y, x + 7, 179, (60, 50, 60, 255)); r(d, x + 1, y - 6, x + 6, y, HAUT_D); r(d, x, y - 9, x + 7, y - 6, c); r(d, x + 2, y - 12, x + 5, y - 9, c)
    for i in range(260):  # Konfetti
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        x, y = seed % 319, (seed >> 9) % 150
        r(d, x, y, x + 1, y + (i % 2), (ROT, GELB, TEAL, PINK, WEISS, BLAU)[(seed >> 18) % 6])
    im.convert("RGB").resize((1280, 720), Image.NEAREST).save(OUT / "bg-altermarkt.png"); print("ok bg-altermarkt")


def bg_seebruecke():  # Seebrücke Zingst im Februar: grauer Himmel, Ostsee, langer Holzsteg mit Laternen, Strandkörbe, Buhnen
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
    "skin-jeck-christian": skin_christian, "skin-jeck-hildegard": skin_hildegard, "skin-jeck-viktor": skin_viktor, "skin-jeck-micha": skin_micha,
    "skin-jeck-ramona": skin_ramona, "skin-jeck": skin_jeck, "skin-ostsee": skin_ostsee,
    "boss-bauer": boss_bauer, "boss-jungfrau": boss_jungfrau, "boss-prinz": boss_prinz, "boss-moewe": boss_moewe,
    "icon-koelsch": icon_koelsch, "icon-fischbude": icon_fischbude, "icons": icons, "fx-fischplatte": fx_fischplatte, "fx-fischbroetchen": fx_fischbroetchen,
    "fx-duftbaum": fx_duftbaum, "nubbel": nubbel, "strandkorb": strandkorb, "schere": schere, "moewe-flug": moewe_flug, "konfetti": konfetti,
    "luftschlange": luftschlange, "kranz": kranz, "wagen": wagen, "bg-altermarkt": bg_altermarkt, "bg-seebruecke": bg_seebruecke,
}

if __name__ == "__main__":
    for name in sys.argv[1:] or ALLE:
        ALLE[name]()
