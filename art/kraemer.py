"""Figuren und Gegenstände der Krämer-Missionen (js/quest/kraemer-missions.js), gezeichnet im Stil der q-*.png:
64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur. Aufruf im Projektordner: python art/kraemer.py
Maita hat ein echtes Pixel-Gesicht (sprites/maita.png, tools/pixelate.py); Jörg, Jana und Finn sind gezeichnet, bis Fotos kommen.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
INK = (22, 58, 44, 255)
SKIN, SKIN_D, BLUSH = (242, 200, 160), (214, 160, 120), (236, 150, 130)
P = 2  # ein Kunst-Pixel


def new():
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def finish(im, name):
    """Kontur um alles Deckende, dann x2."""
    a = im.split()[3].point(lambda v: 255 if v else 0)
    edge = a.filter(ImageFilter.MaxFilter(3))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(INK, (0, 0), edge)
    out.alpha_composite(im)
    out.resize((64, 64), Image.NEAREST).save(OUT / f"{name}.png")
    print("ok", name)


def r(d, x0, y0, x1, y1, c):
    d.rectangle((x0, y0, x1, y1), fill=c)


def figure(name, coat, coat_d, hair, legs=(40, 50, 70), shoes=(30, 30, 36), hair_style="short", glasses=False, extra=None, collar=None, smile=True):
    im, d = new()
    # Beine, Schuhe
    r(d, 12, 24, 14, 27, legs); r(d, 17, 24, 19, 27, legs)
    r(d, 11, 28, 14, 29, shoes); r(d, 17, 28, 20, 29, shoes)
    # Körper mit Armen
    r(d, 9, 15, 22, 24, coat); r(d, 7, 16, 8, 22, coat); r(d, 23, 16, 24, 22, coat)
    r(d, 9, 23, 22, 24, coat_d); r(d, 15, 16, 16, 24, coat_d)
    r(d, 7, 23, 8, 24, SKIN); r(d, 23, 23, 24, 24, SKIN)
    if collar:
        r(d, 13, 15, 18, 16, collar)
    # Kopf
    r(d, 11, 5, 20, 14, SKIN); r(d, 10, 7, 21, 12, SKIN)
    r(d, 13, 9, 13, 10, INK); r(d, 18, 9, 18, 10, INK)
    r(d, 11, 11, 12, 11, BLUSH); r(d, 19, 11, 20, 11, BLUSH)
    if smile:
        r(d, 14, 12, 17, 12, (150, 60, 50))
    else:
        r(d, 14, 13, 17, 13, (150, 60, 50))
    if glasses:
        r(d, 12, 8, 14, 8, INK); r(d, 17, 8, 19, 8, INK); r(d, 15, 9, 16, 9, INK)
    # Haare
    if hair_style == "short":
        r(d, 11, 3, 20, 6, hair); r(d, 10, 5, 11, 8, hair); r(d, 20, 5, 21, 8, hair)
    elif hair_style == "side":
        r(d, 11, 3, 20, 5, hair); r(d, 10, 5, 12, 7, hair); r(d, 17, 5, 21, 7, hair)
    elif hair_style == "long":
        r(d, 11, 3, 20, 6, hair); r(d, 9, 5, 11, 17, hair); r(d, 20, 5, 22, 17, hair)
    elif hair_style == "tail":
        r(d, 11, 3, 20, 6, hair); r(d, 10, 5, 11, 9, hair); r(d, 20, 5, 21, 9, hair); r(d, 21, 3, 23, 5, hair); r(d, 23, 5, 24, 10, hair)
    elif hair_style == "cap":
        r(d, 10, 3, 21, 6, hair); r(d, 8, 6, 14, 7, hair)
    elif hair_style == "bald":
        r(d, 10, 7, 11, 9, hair); r(d, 20, 7, 21, 9, hair)
    if extra:
        extra(d)
    finish(im, name)


def phone_up(d):   # Handy hochgehalten (Selfie)
    r(d, 24, 11, 27, 17, (30, 30, 36)); r(d, 25, 12, 26, 15, (140, 210, 240)); r(d, 23, 17, 24, 19, SKIN)


def phone_down(d):  # Handy vor dem Bauch
    r(d, 13, 19, 18, 22, (30, 30, 36)); r(d, 14, 20, 17, 21, (140, 210, 240))


def pillbox(d):
    r(d, 24, 16, 28, 22, (250, 250, 250)); r(d, 24, 16, 28, 17, (60, 160, 90)); r(d, 25, 19, 27, 20, (176, 59, 43))
    r(d, 4, 12, 5, 16, SKIN); r(d, 4, 10, 5, 11, SKIN)  # erhobener Zeigefinger


def tray(d):
    r(d, 2, 17, 8, 18, (190, 196, 204)); r(d, 3, 14, 4, 16, (250, 250, 250)); r(d, 6, 15, 7, 16, (224, 165, 43))


def syringe(d):
    r(d, 25, 10, 26, 18, (230, 240, 250)); r(d, 25, 8, 26, 9, (150, 160, 170)); r(d, 24, 18, 27, 18, (150, 160, 170)); r(d, 25, 13, 26, 16, (120, 200, 230))


def clipboard(d):
    r(d, 23, 15, 28, 23, (176, 130, 80)); r(d, 24, 17, 27, 22, (250, 250, 245)); r(d, 25, 15, 26, 15, (150, 160, 170))


def whistle(d):
    r(d, 14, 16, 17, 17, (242, 201, 76)); r(d, 12, 7, 14, 9, (20, 20, 26)); r(d, 17, 7, 19, 9, (20, 20, 26)); r(d, 15, 8, 16, 8, (20, 20, 26))
    r(d, 25, 8, 26, 14, SKIN); r(d, 24, 6, 27, 8, (63, 193, 176))


def glass(d):
    r(d, 25, 13, 27, 16, (120, 30, 50)); r(d, 26, 17, 26, 19, (220, 230, 240)); r(d, 25, 20, 27, 20, (220, 230, 240))


def clutch(d):
    r(d, 3, 19, 8, 22, (242, 201, 76)); r(d, 5, 19, 6, 19, (250, 250, 245)); r(d, 13, 15, 18, 15, (250, 250, 245))


def icon(name, paint):
    im, d = new()
    paint(d)
    finish(im, name)


def i_kittel(d):
    r(d, 9, 6, 22, 27, (250, 250, 250)); r(d, 6, 8, 8, 18, (250, 250, 250)); r(d, 23, 8, 25, 18, (250, 250, 250))
    r(d, 15, 6, 16, 27, (200, 206, 214)); r(d, 12, 6, 19, 8, (200, 206, 214)); r(d, 18, 12, 21, 15, (220, 226, 232)); r(d, 19, 11, 19, 13, (63, 142, 245))


def i_stempel(d):
    r(d, 13, 5, 18, 9, (138, 93, 54)); r(d, 14, 10, 17, 17, (90, 58, 30)); r(d, 9, 18, 22, 22, (138, 93, 54)); r(d, 9, 23, 22, 24, (30, 42, 34)); r(d, 7, 26, 24, 27, (176, 59, 43))


def i_plan(d):
    r(d, 7, 4, 24, 28, (250, 250, 245)); r(d, 7, 4, 24, 7, (47, 107, 79))
    for y in (10, 14, 18, 22):
        r(d, 9, y, 22, y, (160, 168, 176))
    r(d, 9, 25, 14, 26, (176, 59, 43))


def i_kopierer(d):
    r(d, 5, 11, 26, 27, (214, 220, 226)); r(d, 5, 11, 26, 13, (150, 158, 168)); r(d, 8, 7, 23, 10, (190, 196, 204))
    r(d, 9, 16, 22, 18, (250, 250, 245)); r(d, 20, 21, 23, 23, (91, 181, 90)); r(d, 8, 21, 16, 24, (60, 68, 78))


def i_aushang(d):
    r(d, 5, 5, 26, 24, (138, 93, 54)); r(d, 7, 7, 24, 22, (176, 130, 80)); r(d, 9, 9, 16, 19, (250, 250, 245)); r(d, 18, 10, 22, 15, (242, 201, 76))
    r(d, 12, 8, 13, 9, (176, 59, 43)); r(d, 15, 25, 16, 28, (90, 58, 30))


def i_pc(d):
    r(d, 5, 5, 26, 20, (40, 46, 54)); r(d, 7, 7, 24, 18, (120, 196, 230)); r(d, 9, 9, 15, 10, (250, 250, 250)); r(d, 9, 12, 20, 13, (250, 250, 250)); r(d, 9, 15, 13, 16, (242, 201, 76))
    r(d, 14, 21, 17, 23, (90, 98, 108)); r(d, 9, 24, 22, 26, (60, 68, 78))


def i_mikro(d):
    r(d, 13, 4, 18, 13, (90, 98, 108)); r(d, 14, 5, 17, 8, (190, 196, 204)); r(d, 15, 14, 16, 22, (40, 46, 54)); r(d, 10, 23, 21, 25, (40, 46, 54)); r(d, 20, 6, 23, 7, (242, 201, 76)); r(d, 21, 10, 24, 11, (242, 201, 76))


def i_tablett(d):
    r(d, 4, 16, 27, 19, (190, 196, 204)); r(d, 7, 9, 9, 15, (230, 240, 250)); r(d, 7, 11, 9, 14, (120, 200, 230)); r(d, 13, 11, 17, 15, (250, 250, 245)); r(d, 20, 12, 24, 15, (236, 150, 130)); r(d, 8, 7, 8, 8, (150, 160, 170))


def i_passwort(d):
    r(d, 7, 7, 24, 24, (242, 201, 76)); r(d, 7, 7, 24, 9, (224, 165, 43)); r(d, 10, 13, 21, 14, (30, 42, 34)); r(d, 10, 17, 17, 18, (30, 42, 34)); r(d, 19, 4, 20, 8, (176, 59, 43))


def i_baendchen(d):
    r(d, 6, 11, 25, 20, (242, 201, 76)); r(d, 9, 14, 22, 17, (0, 0, 0, 0)); r(d, 6, 11, 25, 12, (255, 232, 140)); r(d, 12, 8, 19, 11, (224, 165, 43)); r(d, 14, 9, 17, 10, (250, 250, 245))


def i_schere(d):
    r(d, 14, 4, 15, 17, (200, 206, 214)); r(d, 17, 4, 18, 17, (200, 206, 214)); r(d, 15, 15, 17, 17, (90, 98, 108))
    r(d, 9, 18, 15, 24, (176, 59, 43)); r(d, 11, 20, 13, 22, (0, 0, 0, 0)); r(d, 17, 18, 23, 24, (176, 59, 43)); r(d, 19, 20, 21, 22, (0, 0, 0, 0))


def i_liege(d):
    r(d, 4, 16, 27, 20, (250, 250, 245)); r(d, 4, 9, 9, 16, (250, 250, 245)); r(d, 6, 21, 7, 26, (138, 93, 54)); r(d, 24, 21, 25, 26, (138, 93, 54))
    r(d, 12, 14, 24, 17, (63, 193, 176)); r(d, 12, 15, 24, 15, (250, 250, 245)); r(d, 18, 11, 22, 13, (242, 201, 76))


def i_stuhl(d):
    r(d, 9, 4, 22, 15, (138, 93, 54)); r(d, 11, 6, 20, 13, (176, 130, 80)); r(d, 8, 16, 23, 19, (138, 93, 54)); r(d, 9, 20, 10, 28, (90, 58, 30)); r(d, 21, 20, 22, 28, (90, 58, 30)); r(d, 9, 24, 22, 24, (90, 58, 30))


def i_gedeck(d):
    r(d, 8, 8, 23, 23, (250, 250, 245)); r(d, 11, 11, 20, 20, (226, 230, 236)); r(d, 4, 9, 5, 22, (190, 196, 204)); r(d, 26, 9, 27, 22, (190, 196, 204)); r(d, 13, 13, 18, 18, (176, 59, 43)); r(d, 14, 14, 17, 15, (214, 90, 74))


def i_tischkarte(d):
    r(d, 6, 11, 25, 22, (250, 250, 245)); r(d, 6, 22, 25, 24, (214, 206, 190)); r(d, 9, 15, 22, 16, (30, 42, 34)); r(d, 12, 18, 19, 19, (242, 201, 76))


def i_auflauf(d):
    r(d, 5, 14, 26, 24, (63, 142, 245)); r(d, 3, 16, 4, 19, (63, 142, 245)); r(d, 27, 16, 28, 19, (63, 142, 245)); r(d, 6, 11, 25, 14, (224, 165, 43)); r(d, 9, 12, 11, 13, (176, 100, 43)); r(d, 16, 11, 19, 12, (242, 201, 76)); r(d, 12, 5, 13, 8, (220, 226, 232)); r(d, 18, 4, 19, 8, (220, 226, 232))


def i_schublade(d):
    r(d, 5, 5, 26, 27, (138, 93, 54)); r(d, 7, 7, 24, 12, (176, 130, 80)); r(d, 7, 14, 24, 19, (176, 130, 80)); r(d, 7, 21, 24, 25, (176, 130, 80))
    for y in (9, 16, 22):
        r(d, 14, y, 17, y + 1, (242, 201, 76))


def i_foto(d):
    r(d, 5, 6, 26, 25, (40, 46, 54)); r(d, 7, 8, 24, 23, (120, 196, 230)); r(d, 7, 18, 24, 23, (242, 226, 182)); r(d, 18, 10, 21, 13, (242, 201, 76)); r(d, 10, 13, 12, 19, (47, 107, 79)); r(d, 8, 12, 14, 13, (91, 181, 90))


def i_kuchen(d):
    r(d, 6, 14, 25, 24, (242, 226, 182)); r(d, 6, 12, 25, 14, (250, 250, 245)); r(d, 6, 18, 25, 19, (176, 59, 43)); r(d, 14, 8, 17, 11, (176, 59, 43)); r(d, 3, 25, 28, 26, (190, 196, 204))


def i_weinschrank(d):
    r(d, 7, 3, 24, 28, (40, 46, 54)); r(d, 9, 5, 22, 26, (70, 40, 60))
    for y in (8, 13, 18, 23):
        r(d, 10, y, 13, y + 1, (47, 107, 79)); r(d, 15, y, 18, y + 1, (120, 30, 50)); r(d, 20, y, 21, y + 1, (242, 201, 76))


def i_kasten(d):
    r(d, 7, 6, 24, 26, (190, 196, 204)); r(d, 9, 8, 22, 24, (226, 230, 236))
    for x in (11, 15, 19):
        r(d, x, 10, x, 12, (242, 201, 76)); r(d, x, 16, x, 18, (242, 201, 76))
    r(d, 22, 15, 23, 17, (90, 98, 108))


def i_kaffee(d):
    r(d, 9, 12, 20, 23, (250, 250, 245)); r(d, 21, 14, 24, 19, (250, 250, 245)); r(d, 22, 15, 22, 18, (0, 0, 0, 0)); r(d, 10, 13, 19, 15, (90, 58, 30)); r(d, 6, 24, 23, 25, (214, 206, 190)); r(d, 12, 6, 13, 9, (220, 226, 232)); r(d, 16, 5, 17, 9, (220, 226, 232))


if __name__ == "__main__":
    WHITE, WHITE_D = (250, 250, 250), (206, 212, 220)
    figure("q-joerg", WHITE, WHITE_D, (120, 110, 100), legs=(60, 66, 80), hair_style="side", glasses=True, extra=pillbox, collar=(63, 142, 245))
    figure("q-jana", (236, 130, 170), (200, 96, 136), (240, 214, 130), legs=(230, 230, 236), shoes=(250, 250, 250), hair_style="long", extra=phone_up)
    figure("q-finn", (60, 68, 82), (40, 46, 58), (30, 40, 60), legs=(90, 110, 150), shoes=(250, 250, 250), hair_style="cap", extra=phone_down, smile=False)
    figure("q-pta", WHITE, WHITE_D, (120, 70, 40), legs=(60, 66, 80), hair_style="tail", extra=tray, collar=(91, 181, 90))
    figure("q-arzt", (63, 160, 170), (44, 126, 136), (70, 50, 40), legs=(63, 160, 170), shoes=(250, 250, 250), hair_style="short", glasses=True, extra=syringe)
    figure("q-helferin", (240, 170, 190), (210, 136, 158), (60, 40, 30), legs=(250, 250, 250), shoes=(250, 250, 250), hair_style="tail", extra=clipboard)
    figure("q-kellner", (40, 44, 52), (24, 28, 34), (40, 30, 26), legs=(30, 32, 38), hair_style="short", extra=tray, collar=WHITE)
    figure("q-animateur", (242, 201, 76), (224, 165, 43), (200, 120, 50), legs=(63, 142, 245), shoes=(250, 250, 250), hair_style="short", extra=whistle)
    figure("q-gast", (50, 56, 76), (34, 38, 56), (150, 150, 156), legs=(50, 56, 76), hair_style="bald", glasses=True, extra=glass, collar=WHITE)
    figure("q-gaestin", (176, 59, 43), (140, 40, 30), (90, 50, 30), legs=SKIN_D, shoes=(140, 40, 30), hair_style="long", extra=clutch)
    for n, f in [("kittel", i_kittel), ("stempel", i_stempel), ("plan", i_plan), ("kopierer", i_kopierer), ("aushang", i_aushang), ("pc", i_pc), ("mikro", i_mikro),
                 ("tablett", i_tablett), ("passwort", i_passwort), ("baendchen", i_baendchen), ("schere", i_schere), ("liege", i_liege), ("stuhl", i_stuhl),
                 ("gedeck", i_gedeck), ("tischkarte", i_tischkarte), ("auflauf", i_auflauf), ("schublade", i_schublade), ("foto", i_foto), ("kuchen", i_kuchen),
                 ("weinschrank", i_weinschrank), ("kasten", i_kasten), ("kaffee", i_kaffee)]:
        icon(f"q-{n}", f)
