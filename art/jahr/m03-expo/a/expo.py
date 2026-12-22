"""Rabino Expo (März 2027), Agent A: Figuren, Gegenstände und Kulissen der acht Missionen, gezeichnet (kein Bildmodell, keine Fotos).
Figuren und Gegenstände 64x64 im Stil der q-*.png (Baukasten aus art/kraemer.py: Pixel in 2er-Schritten, dunkelgrüne Kontur),
Kulissen 320x180, NEAREST x4 = 1280x720. Die Gurus sind ausgedacht, keine echten Personen; nirgends Text, Logos oder Marken.
Moshe mit Koffer nimmt die vorhandene, würdevolle Figur art/q-moshe.png und stellt nur den Koffer daneben.
Aufruf im Projektordner: python -B art/jahr/m03-expo/a/expo.py
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent
ART = OUT.parents[2]
sys.path.insert(0, str(ART))
import kraemer  # noqa: E402  (Baukasten: figure, icon, r)
from kraemer import figure, icon, r, INK, SKIN  # noqa: E402

kraemer.OUT = OUT  # der Baukasten speichert in diesen Ordner

WHITE, CREAM, TEAL, BRICK, GOLD, AMBER = (250, 250, 245), (244, 232, 200), (63, 193, 176), (176, 59, 43), (242, 201, 76), (224, 165, 43)
GREY, GREY_D, DARK, BLUE, GREEN, PINK = (190, 196, 204), (120, 128, 138), (40, 46, 54), (63, 142, 245), (91, 181, 90), (236, 130, 170)
NONE = (0, 0, 0, 0)


# ---------- Figuren ----------
def schluessel(d):     # Lambo-Guru: Autoschlüssel hoch, Sonnenbrille, Goldkette
    r(d, 12, 8, 14, 9, INK); r(d, 17, 8, 19, 9, INK); r(d, 15, 8, 16, 8, INK)
    r(d, 13, 16, 18, 16, GOLD); r(d, 15, 17, 16, 17, GOLD)
    r(d, 25, 9, 26, 15, SKIN); r(d, 24, 6, 27, 8, DARK); r(d, 25, 4, 26, 5, GOLD)


def paket_arm(d):      # Dropshipping-Guru: Paket unterm Arm, Headset
    r(d, 3, 16, 8, 22, (201, 159, 104)); r(d, 3, 18, 8, 19, (164, 123, 72)); r(d, 5, 16, 6, 22, CREAM)
    r(d, 10, 4, 21, 4, DARK); r(d, 9, 5, 10, 10, DARK); r(d, 9, 11, 12, 12, DARK)


def laptop(d):         # Trading-Bot-Guru: Laptop mit grüner Kurve, Kapuze
    r(d, 10, 3, 21, 4, (60, 68, 82)); r(d, 9, 4, 10, 13, (60, 68, 82)); r(d, 21, 4, 22, 13, (60, 68, 82))
    r(d, 11, 18, 20, 23, DARK); r(d, 12, 19, 19, 22, (20, 30, 26)); r(d, 12, 22, 13, 22, GREEN); r(d, 14, 21, 15, 21, GREEN); r(d, 16, 20, 17, 20, GREEN); r(d, 18, 19, 19, 19, GREEN)


def stift(d):          # Teilnehmer: Namensschild, Stift und Klemmbrett
    r(d, 17, 17, 20, 19, WHITE); r(d, 18, 18, 19, 18, BRICK)
    r(d, 3, 15, 8, 23, (176, 130, 80)); r(d, 4, 17, 7, 22, WHITE); r(d, 24, 12, 24, 16, BLUE)


def scanner(d):        # Lagerist: Warnweste mit Streifen, Handscanner
    r(d, 9, 18, 22, 19, WHITE); r(d, 9, 21, 22, 21, WHITE)
    r(d, 24, 14, 27, 17, DARK); r(d, 25, 18, 26, 21, DARK); r(d, 27, 15, 28, 15, BRICK)


def klappe(d):         # Crew: Kopfhörer und Regieklappe
    r(d, 10, 4, 21, 4, DARK); r(d, 9, 5, 10, 9, DARK); r(d, 21, 5, 22, 9, DARK)
    r(d, 23, 14, 29, 20, DARK); r(d, 23, 14, 29, 15, WHITE); r(d, 24, 14, 25, 15, DARK); r(d, 27, 14, 28, 15, DARK); r(d, 24, 17, 28, 17, GREY)


def handy_starr(d):    # Signalgruppen-Mitglied: starrt aufs Handy, grüner Schein
    r(d, 13, 18, 18, 22, DARK); r(d, 14, 19, 17, 21, (140, 230, 160)); r(d, 12, 13, 19, 13, (140, 230, 160))


# ---------- Gegenstände ----------
def i_lambo(d):        # gemieteter Sportwagen von der Seite, flach und gelb, Mietzettel an der Scheibe
    r(d, 2, 17, 29, 22, GOLD); r(d, 5, 14, 24, 17, GOLD); r(d, 9, 11, 20, 14, GOLD)
    r(d, 10, 12, 19, 15, DARK); r(d, 14, 12, 14, 15, GOLD); r(d, 11, 12, 12, 13, (140, 210, 240))
    r(d, 2, 21, 29, 22, AMBER); r(d, 27, 18, 29, 19, WHITE); r(d, 2, 18, 3, 19, BRICK)
    r(d, 5, 21, 10, 26, DARK); r(d, 7, 23, 8, 24, GREY); r(d, 21, 21, 26, 26, DARK); r(d, 23, 23, 24, 24, GREY)
    r(d, 16, 13, 18, 15, WHITE); r(d, 17, 14, 17, 14, BRICK)


def i_vertrag(d):      # Leasingvertrag: Blatt mit Zeilen, Unterschrift und rotem Siegel
    r(d, 7, 4, 24, 28, WHITE); r(d, 21, 4, 24, 7, GREY)
    for y in (8, 11, 14, 17):
        r(d, 9, y, 20, y, GREY_D)
    r(d, 9, 22, 15, 22, BLUE); r(d, 10, 21, 11, 21, BLUE); r(d, 13, 23, 14, 23, BLUE)
    r(d, 18, 20, 22, 25, BRICK); r(d, 19, 21, 21, 23, (222, 120, 90))


def i_etikett(d):      # Rolle mit Etiketten, eines hängt heraus
    r(d, 6, 8, 19, 23, WHITE); r(d, 9, 11, 16, 20, GREY); r(d, 11, 13, 14, 18, DARK)
    r(d, 19, 17, 27, 23, WHITE); r(d, 21, 19, 25, 19, DARK); r(d, 21, 21, 24, 21, BRICK); r(d, 6, 22, 19, 23, GREY)


def i_palette(d):      # Palette mit Konsolen-Kartons, das Etikett klebt schief
    r(d, 3, 25, 28, 27, (138, 93, 54)); r(d, 5, 28, 7, 29, (90, 58, 30)); r(d, 14, 28, 17, 29, (90, 58, 30)); r(d, 24, 28, 26, 29, (90, 58, 30))
    for x in (4, 16):
        r(d, x, 15, x + 11, 24, DARK); r(d, x + 2, 18, x + 9, 20, GREY_D); r(d, x + 8, 22, x + 9, 22, BLUE)
    r(d, 9, 5, 22, 14, DARK); r(d, 11, 8, 20, 10, GREY_D); r(d, 19, 12, 20, 12, BLUE)
    r(d, 12, 6, 17, 7, WHITE); r(d, 18, 16, 23, 18, WHITE)


def i_drucker(d):      # Etikettendrucker
    r(d, 6, 12, 25, 25, GREY); r(d, 6, 12, 25, 14, GREY_D); r(d, 9, 8, 22, 12, DARK); r(d, 11, 4, 20, 9, WHITE); r(d, 13, 6, 18, 6, DARK)
    r(d, 20, 18, 22, 20, GREEN); r(d, 9, 18, 16, 22, DARK)


def i_fach(d):         # leeres Regalfach mit Stellplatz-Markierung
    r(d, 4, 5, 27, 27, (74, 96, 118)); r(d, 6, 7, 25, 25, (29, 42, 56)); r(d, 4, 15, 27, 16, (74, 96, 118))
    r(d, 9, 19, 22, 23, GOLD); r(d, 11, 20, 20, 22, (29, 42, 56)); r(d, 10, 9, 15, 13, (201, 159, 104)); r(d, 12, 9, 13, 13, CREAM)


def i_paketberg(d):    # Berg aus Retouren
    T, TD = (201, 159, 104), (164, 123, 72)
    r(d, 3, 19, 13, 27, T); r(d, 14, 17, 27, 27, T); r(d, 8, 10, 20, 18, T); r(d, 13, 4, 21, 10, T)
    for x0, y0, x1, y1 in ((3, 19, 13, 27), (14, 17, 27, 27), (8, 10, 20, 18), (13, 4, 21, 10)):
        r(d, x0, y1 - 1, x1, y1, TD); r(d, (x0 + x1) // 2, y0, (x0 + x1) // 2 + 1, y1, CREAM)
    r(d, 16, 20, 19, 22, WHITE); r(d, 10, 12, 12, 14, WHITE)


def i_server(d):       # Server-Schrank mit Lämpchen und heraushängendem Kabel
    r(d, 7, 3, 24, 28, DARK); r(d, 9, 5, 22, 26, (24, 30, 38))
    for y in (6, 10, 14, 18, 22):
        r(d, 10, y, 21, y + 2, (52, 60, 72)); r(d, 11, y + 1, 11, y + 1, GREEN); r(d, 13, y + 1, 13, y + 1, GREEN if y != 14 else BRICK); r(d, 19, y + 1, 20, y + 1, TEAL)
    r(d, 24, 16, 27, 17, GOLD); r(d, 26, 18, 27, 25, GOLD); r(d, 25, 25, 28, 27, GREY)


def i_chat(d):         # Tablet auf Ständer: Gruppenchat mit vielen Sprechblasen
    r(d, 6, 4, 25, 21, DARK); r(d, 8, 6, 23, 19, (20, 30, 26))
    r(d, 9, 7, 16, 9, GREEN); r(d, 14, 11, 22, 13, WHITE); r(d, 9, 15, 15, 17, GREEN); r(d, 18, 16, 22, 17, BRICK)
    r(d, 14, 22, 17, 25, GREY_D); r(d, 9, 26, 22, 27, DARK)


def i_stuetze(d):      # schräge Holzstütze mit Sandsack
    for i in range(10):
        r(d, 8 + i, 24 - 2 * i, 10 + i, 25 - 2 * i, (176, 130, 80))
    r(d, 17, 4, 22, 7, (138, 93, 54)); r(d, 4, 24, 14, 28, (150, 140, 110)); r(d, 6, 25, 12, 25, (190, 180, 150)); r(d, 8, 22, 10, 23, (90, 58, 30))


def i_koffer(d):       # Moshes Koffer: prall, ein Schein schaut heraus
    r(d, 4, 11, 27, 26, (120, 70, 40)); r(d, 4, 11, 27, 13, (150, 96, 56)); r(d, 12, 6, 19, 10, DARK); r(d, 14, 8, 17, 10, NONE)
    r(d, 8, 11, 9, 26, (80, 46, 26)); r(d, 22, 11, 23, 26, (80, 46, 26)); r(d, 14, 16, 17, 19, GOLD)
    r(d, 24, 8, 29, 11, GREEN); r(d, 26, 9, 27, 10, (200, 240, 200))


def i_beamer(d):       # Beamer am Regiepult mit Lichtkegel
    r(d, 4, 14, 21, 24, GREY); r(d, 4, 14, 21, 16, GREY_D); r(d, 15, 17, 20, 22, DARK); r(d, 17, 19, 18, 20, (140, 210, 240))
    r(d, 6, 19, 8, 20, GREEN); r(d, 6, 25, 8, 27, DARK); r(d, 17, 25, 19, 27, DARK)
    r(d, 22, 16, 24, 23, (255, 238, 160)); r(d, 25, 13, 28, 26, (255, 238, 160))


def i_stick(d):        # USB-Stick
    r(d, 8, 12, 20, 21, BRICK); r(d, 8, 12, 20, 13, (222, 120, 90)); r(d, 21, 14, 26, 19, GREY); r(d, 23, 15, 24, 16, DARK); r(d, 23, 18, 24, 18, DARK); r(d, 10, 16, 12, 18, GOLD)


def i_garderobe(d):    # Kleiderständer mit Mänteln
    r(d, 4, 5, 27, 6, GREY_D); r(d, 5, 6, 6, 27, GREY_D); r(d, 25, 6, 26, 27, GREY_D); r(d, 3, 27, 8, 28, DARK); r(d, 23, 27, 28, 28, DARK)
    r(d, 8, 7, 12, 21, DARK); r(d, 14, 7, 18, 23, (120, 70, 40)); r(d, 20, 7, 23, 19, PINK); r(d, 15, 9, 17, 9, GOLD)


def i_rampe(d):        # Bühnenkante: Holzkante mit zwei Rampenlichtern
    r(d, 0, 12, 31, 23, (138, 93, 54)); r(d, 0, 12, 31, 13, (176, 130, 80)); r(d, 0, 22, 31, 23, (90, 58, 30))
    for x in (5, 20):
        r(d, x, 7, x + 6, 12, DARK); r(d, x + 1, 8, x + 5, 10, (255, 238, 160)); r(d, x + 2, 4, x + 4, 6, (255, 238, 160))


def i_box(d):          # Rückgabe-Box des Autoverleihs
    r(d, 7, 6, 24, 27, BLUE); r(d, 7, 6, 24, 8, (40, 100, 190)); r(d, 10, 12, 21, 14, DARK); r(d, 12, 18, 19, 23, WHITE); r(d, 14, 20, 17, 21, GOLD)


def i_knopf(d):        # roter Knopf auf Säule (Durchsage, Gong, Klappe)
    r(d, 10, 16, 21, 27, GREY_D); r(d, 9, 14, 22, 16, GREY); r(d, 11, 8, 20, 14, BRICK); r(d, 12, 9, 15, 10, (222, 120, 90))


def i_schild(d):       # Aufsteller mit Zeilen (Preisliste, Kleingedrucktes)
    r(d, 7, 3, 24, 22, CREAM); r(d, 7, 3, 24, 6, BRICK)
    for y in (9, 12, 15, 18):
        r(d, 9, y, 22 if y != 18 else 15, y, GREY_D)
    r(d, 9, 23, 10, 28, (138, 93, 54)); r(d, 21, 23, 22, 28, (138, 93, 54))


# ---------- Kulissen (320x180, x4) ----------
def bg(name, paint):
    im = Image.new("RGB", (320, 180), (16, 22, 31))
    paint(ImageDraw.Draw(im))
    im.resize((1280, 720), Image.NEAREST).save(OUT / f"{name}.png", optimize=True)
    print("ok", name)


def halle(d, buehne):
    # Messehalle: Dachträger, Leuchtbänder, Teppich
    r(d, 0, 0, 319, 70, (38, 47, 58)); r(d, 0, 70, 319, 179, (95, 113, 134))
    for x in range(0, 320, 40):
        r(d, x, 0, x + 3, 70, (26, 32, 40)); r(d, x + 8, 8, x + 30, 10, (255, 238, 160))
    r(d, 0, 68, 319, 71, (26, 32, 40))
    for x in range(0, 320, 16):
        r(d, x, 72 + (x // 16 % 2) * 54, x + 15, 125 + (x // 16 % 2) * 54, (88, 106, 126))
    if buehne:
        # Bühne mit Leinwand und vier Pulten
        r(d, 60, 96, 259, 130, (138, 93, 54)); r(d, 60, 126, 259, 130, (90, 58, 30)); r(d, 100, 28, 219, 92, (22, 26, 34)); r(d, 104, 32, 215, 88, (223, 233, 241))
        r(d, 112, 76, 140, 84, (91, 181, 90)); r(d, 144, 64, 172, 84, (91, 181, 90)); r(d, 176, 44, 206, 84, (91, 181, 90)); r(d, 110, 85, 210, 85, (40, 46, 54))
        for i, c in enumerate(((242, 201, 76), (201, 159, 104), (63, 193, 176), (176, 59, 43))):
            x = 76 + i * 48
            r(d, x, 84, x + 20, 104, (40, 46, 54)); r(d, x + 2, 86, x + 18, 92, c)
        for x in range(20, 300, 18):
            r(d, x, 150, x + 12, 158, (40, 46, 54)); r(d, x + 2, 142, x + 10, 150, (60, 68, 82))
    else:
        # Messestände mit Aufstellern, in der Mitte ein gelber Sportwagen auf dem Podest
        for x, c in ((16, (176, 59, 43)), (232, (63, 193, 176))):
            r(d, x, 44, x + 72, 108, (244, 242, 236)); r(d, x, 44, x + 72, 52, c); r(d, x + 8, 60, x + 30, 100, c); r(d, x + 12, 66, x + 26, 68, (250, 250, 245)); r(d, x + 12, 72, x + 22, 74, (250, 250, 245))
            r(d, x + 40, 84, x + 64, 108, (220, 200, 164))
        r(d, 104, 118, 215, 128, (138, 93, 54)); r(d, 112, 104, 207, 116, (242, 201, 76)); r(d, 128, 92, 190, 104, (242, 201, 76)); r(d, 134, 95, 184, 103, (40, 46, 54)); r(d, 158, 95, 160, 103, (242, 201, 76))
        r(d, 120, 112, 136, 124, (40, 46, 54)); r(d, 182, 112, 198, 124, (40, 46, 54)); r(d, 126, 117, 130, 120, (190, 196, 204)); r(d, 188, 117, 192, 120, (190, 196, 204))
        for x in (92, 222):
            r(d, x, 96, x + 1, 128, (242, 201, 76))
        r(d, 92, 100, 104, 101, (176, 59, 43)); r(d, 215, 100, 223, 101, (176, 59, 43))


def flughafen(d):
    # Abendhimmel, Terminal aus Glas, Flugzeug am Gate, Rollfeld; der Vordergrund bleibt frei für den rennenden Moshe (CSS)
    for y in range(0, 100):
        d.line((0, y, 319, y), fill=(27 + y // 2, 43 + y // 2, 75 + y // 3))
    r(d, 0, 100, 319, 179, (61, 66, 74)); r(d, 0, 100, 319, 103, (44, 48, 55))
    for x in range(8, 320, 44):
        r(d, x, 140, x + 22, 143, (242, 201, 76))
    r(d, 0, 52, 150, 100, (61, 72, 86)); r(d, 0, 52, 150, 56, (38, 47, 58))
    for x in range(6, 146, 18):
        r(d, x, 62, x + 12, 92, (127, 163, 189)); r(d, x, 62, x + 12, 66, (207, 230, 243))
    r(d, 60, 80, 84, 100, (38, 47, 58)); r(d, 64, 84, 80, 100, (255, 238, 160))
    # Flugzeug
    r(d, 176, 64, 300, 82, (244, 242, 236)); r(d, 296, 60, 312, 74, (244, 242, 236)); r(d, 300, 44, 312, 62, (176, 59, 43)); r(d, 164, 68, 178, 80, (244, 242, 236))
    r(d, 176, 80, 300, 82, (190, 196, 204)); r(d, 216, 80, 262, 90, (190, 196, 204))
    for x in range(186, 290, 10):
        r(d, x, 68, x + 4, 72, (63, 142, 245))
    r(d, 168, 70, 174, 74, (63, 142, 245)); r(d, 196, 84, 200, 100, (40, 46, 54)); r(d, 276, 84, 280, 100, (40, 46, 54))
    # Treppe und Sterne
    r(d, 150, 84, 178, 100, (120, 128, 138)); r(d, 150, 84, 178, 86, (190, 196, 204))
    for x, y in ((30, 12), (88, 26), (140, 8), (200, 20), (250, 10), (290, 30)):
        r(d, x, y, x + 1, y + 1, (244, 232, 200))


def moshe_koffer():
    """96x64: die vorhandene Figur art/q-moshe.png, davor der Koffer in der Hand, hinter ihm drei verlorene Scheine."""
    im = Image.new("RGBA", (96, 64), NONE)
    im.alpha_composite(Image.open(ART / "q-moshe.png").convert("RGBA"), (30, 0))
    d = ImageDraw.Draw(im)
    for x0, y0, x1, y1, c in ((70, 34, 93, 55, (22, 58, 44)), (72, 36, 91, 53, (120, 70, 40)), (72, 36, 91, 39, (150, 96, 56)), (76, 28, 87, 35, (22, 58, 44)), (78, 30, 85, 35, NONE), (80, 42, 83, 45, (242, 201, 76)),
                              (4, 16, 15, 23, (22, 58, 44)), (6, 18, 13, 21, (91, 181, 90)), (14, 36, 25, 43, (22, 58, 44)), (16, 38, 23, 41, (91, 181, 90)), (0, 48, 11, 55, (22, 58, 44)), (2, 50, 9, 53, (91, 181, 90))):
        d.rectangle((x0, y0, x1, y1), fill=c)
    im.save(OUT / "moshe-koffer.png")
    print("ok moshe-koffer")


if __name__ == "__main__":
    SUIT, SUIT_D = (244, 242, 236), (214, 208, 196)
    figure("q-lambo-guru", SUIT, SUIT_D, (40, 30, 26), legs=SUIT, shoes=(120, 70, 40), hair_style="side", extra=schluessel, collar=(30, 30, 36))
    figure("q-drop-guru", (63, 193, 176), (40, 150, 136), (200, 120, 50), legs=(60, 66, 80), shoes=WHITE, hair_style="short", extra=paket_arm)
    figure("q-bot-guru", (60, 68, 82), (40, 46, 58), (30, 30, 36), legs=(40, 46, 58), shoes=WHITE, hair_style="bald", glasses=True, extra=laptop, smile=False)
    figure("q-teilnehmer", (120, 150, 190), (92, 120, 160), (120, 70, 40), legs=(90, 98, 108), hair_style="short", extra=stift, collar=WHITE)
    figure("q-lagerist", AMBER, (190, 130, 30), (60, 40, 30), legs=(50, 56, 76), hair_style="cap", extra=scanner)
    figure("q-crew", (30, 32, 38), (20, 22, 26), (150, 110, 60), legs=(50, 56, 76), hair_style="short", extra=klappe)
    figure("q-trader", (90, 60, 130), (64, 40, 100), (60, 40, 30), legs=(40, 46, 58), shoes=WHITE, hair_style="cap", extra=handy_starr, smile=False)
    for n, f in [("lambo", i_lambo), ("vertrag", i_vertrag), ("etikett", i_etikett), ("palette", i_palette), ("drucker", i_drucker), ("fach", i_fach), ("paketberg", i_paketberg),
                 ("server", i_server), ("chat", i_chat), ("stuetze", i_stuetze), ("koffer", i_koffer), ("beamer", i_beamer), ("stick", i_stick), ("garderobe", i_garderobe),
                 ("rampe", i_rampe), ("box", i_box), ("knopf", i_knopf), ("schild", i_schild)]:
        icon(f"q-{n}", f)
    bg("bg-expo", lambda d: halle(d, False))
    bg("bg-finale", lambda d: halle(d, True))
    bg("bg-flughafen", flughafen)
    moshe_koffer()
