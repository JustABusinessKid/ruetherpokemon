"""Blackout (m11), Agent B: alle Bilder der Welt, gezeichnet mit Pillow im Stil des Art-Kits (harte Pixel, dunkelgrüne Kontur).
Aufruf im Projektordner: python art/jahr/m11-blackout/b/zeichnen.py
Der Boss „Christians Mining-Farm“ trägt Christians echtes Pixel-Gesicht (sprites/christian.png) auf dem Monitor; alles andere ist Requisite.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
INK = (22, 58, 44, 255)
STEEL, STEEL_D, STEEL_L = (58, 66, 84), (36, 42, 58), (96, 108, 130)
GOLD, AMBER, TEAL, RED, CREAM = (242, 201, 76), (224, 165, 43), (63, 193, 176), (176, 59, 43), (244, 232, 200)
FLAME, WHITE, NIGHT = (255, 233, 168), (255, 255, 255), (12, 16, 30)


class Bild:
    """Kleine Leinwand in Kunst-Pixeln; fertig() zieht die Kontur und vergrößert ohne Glättung."""

    def __init__(self, n=32):
        self.n = n
        self.im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def r(self, x0, y0, x1, y1, c):
        self.d.rectangle((x0, y0, x1, y1), fill=c)
        return self

    def p(self, pts, c):
        for x, y in pts:
            self.d.point((x, y), fill=c)
        return self

    def fertig(self, name, groesse=64, kontur=True, ohne=None):
        im = self.im
        if kontur:
            a = im.split()[3].point(lambda v: 255 if v > 200 else 0)  # durchscheinender Schein bekommt keine Kontur
            edge = a.filter(ImageFilter.MaxFilter(3))
            out = Image.new("RGBA", im.size, (0, 0, 0, 0))
            out.paste(INK, (0, 0), edge)
            out.alpha_composite(im)
            im = out
        im = im.resize((groesse, groesse), Image.NEAREST)
        if ohne:
            ohne(im)
        im.save(OUT / f"{name}.png")
        print("ok", name)
        return im


def luefter(b, x, y, heiss=False):
    """GPU-Lüfter 7x7 mit Nabe."""
    ring, blatt, nabe = ((120, 40, 30), (240, 120, 40), FLAME) if heiss else (STEEL_D, STEEL_L, TEAL)
    b.r(x, y, x + 6, y + 6, ring)
    b.r(x + 1, y + 1, x + 5, y + 5, blatt)
    b.r(x + 1, y + 3, x + 5, y + 3, ring).r(x + 3, y + 1, x + 3, y + 5, ring)
    b.r(x + 3, y + 3, x + 3, y + 3, nabe)


def farm(name, wut=False):
    """Rig-Wand 64x64 (x4 = 256): drei Etagen Grafikkarten, in der Mitte der Monitor mit Christians echtem Gesicht."""
    b = Bild(64)
    rahmen, rahmen_l = ((70, 30, 28), (150, 60, 40)) if wut else (STEEL_D, STEEL)
    b.r(4, 8, 59, 59, rahmen).r(6, 10, 57, 57, (20, 24, 36))
    for y in (10, 26, 42):  # Regalböden
        b.r(6, y + 14, 57, y + 15, rahmen_l)
    for y in (12, 28, 44):  # Grafikkarten mit Lüftern links und rechts vom Monitor
        for x in (7, 49):
            b.r(x, y, x + 8, y + 10, (30, 36, 52))
            luefter(b, x + 1, y + 1, wut)
            b.r(x + 1, y + 9, x + 2, y + 9, RED if wut else TEAL).r(x + 4, y + 9, x + 5, y + 9, GOLD)
    for x in (17, 25, 33, 41):  # unterste Etage: vier Karten unter dem Monitor
        b.r(x, 44, x + 6, 54, (30, 36, 52))
        luefter(b, x, 45, wut)
        b.r(x + 1, 53, x + 2, 53, RED if wut else TEAL)
    # Monitor: Gehäuse 30x30, innen 24x24 für das Gesicht (wird nach dem Vergrößern eingesetzt)
    b.r(16, 11, 47, 42, (150, 50, 36) if wut else STEEL_L).r(17, 12, 46, 41, STEEL_D).r(19, 14, 44, 39, (8, 10, 18))
    b.r(30, 43, 33, 43, STEEL_L)
    # Kabel, Füße, Abwärme
    for x in (10, 22, 40, 52):
        b.r(x, 58, x + 1, 61, (200, 60, 40) if x % 4 else GOLD)
    b.r(5, 60, 12, 62, rahmen).r(51, 60, 58, 62, rahmen)
    if wut:  # Flammen auf dem Gehäuse, rote Warnleuchte
        for x, h in ((8, 4), (14, 6), (22, 3), (36, 5), (44, 7), (52, 4)):
            b.r(x, 8 - h, x + 3, 7, (240, 120, 40)).r(x + 1, 9 - h, x + 2, 7, GOLD)
        b.r(29, 2, 34, 6, RED).r(30, 3, 33, 4, FLAME)
    else:  # Abwärme-Wellen
        for x in (12, 30, 48):
            b.p([(x, 5), (x + 1, 4), (x + 2, 5), (x + 3, 4)], STEEL_L).p([(x, 2), (x + 1, 1), (x + 2, 2), (x + 3, 1)], STEEL)

    def gesicht(im):
        kopf = Image.open(ROOT / "sprites" / "christian.png").convert("RGBA").resize((96, 96), Image.NEAREST)
        im.alpha_composite(kopf, (80, 60))
        d = ImageDraw.Draw(im)
        for y in range(60, 156, 8):  # Zeilen des Röhrenbilds, dünn, das Gesicht bleibt erkennbar
            d.rectangle((80, y, 175, y), fill=(20, 30, 40, 70))
        if wut:
            d.rectangle((80, 148, 175, 155), fill=(176, 59, 43, 255))

    b.fertig(name, 256, ohne=gesicht)


def kulisse():
    """Arena „Umspannwerk Hagen“ bei Stromausfall: 320x180 (x4 = 1280x720), Nachthimmel, Masten, Trafos, Zaun."""
    w, h = 320, 180
    im = Image.new("RGB", (w, h), NIGHT)
    d = ImageDraw.Draw(im)
    for i, c in enumerate(((16, 22, 42), (22, 30, 56), (30, 40, 70))):  # Himmel in harten Bändern
        d.rectangle((0, 70 + i * 16, w, 86 + i * 16), fill=c)
    seed = 7
    for _ in range(70):  # Sterne
        seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
        x, y = seed % w, (seed >> 9) % 92
        d.point((x, y), fill=(200, 210, 230) if seed % 5 else GOLD)
    d.ellipse((252, 14, 276, 38), fill=(226, 224, 200))
    d.ellipse((246, 10, 268, 32), fill=NIGHT)  # Mondsichel
    for i in range(0, w, 40):  # dunkle Stadt ohne ein einziges Licht
        hh = 14 + (i * 7) % 22
        d.rectangle((i, 118 - hh, i + 30, 118), fill=(10, 13, 24))
        for wx in range(i + 4, i + 26, 8):
            for wy in range(118 - hh + 4, 114, 8):
                d.rectangle((wx, wy, wx + 3, wy + 3), fill=(18, 22, 38))
    d.rectangle((92, 100, 95, 103), fill=GOLD)  # ein Fenster mit Kerze
    d.rectangle((0, 118, w, h), fill=(24, 28, 36))  # Boden
    for x in range(0, w, 16):
        d.rectangle((x, 150, x + 7, 151), fill=(40, 46, 58))

    def mast(x, top, base=132):
        c = (52, 60, 78)
        d.line((x - 10, base, x - 3, top), fill=c)
        d.line((x + 10, base, x + 3, top), fill=c)
        for y in range(top, base, 10):
            b = 3 + (y - top) * 7 // (base - top)
            d.line((x - b, y, x + b, y + 10), fill=c)
            d.line((x + b, y, x - b, y + 10), fill=c)
        for y, a in ((top + 4, 22), (top + 18, 16)):
            d.rectangle((x - a, y, x + a, y + 1), fill=c)
            for ax in (x - a, x + a - 1):
                d.rectangle((ax, y + 2, ax + 1, y + 6), fill=(150, 170, 180))

    mast(40, 22)
    mast(286, 30)
    for y, sag in ((27, 10), (41, 8)):  # Leitungen hängen durch
        for x in range(40, 286, 2):
            t = (x - 40) / 246
            d.point((x, y + int(sag * 4 * t * (1 - t)) + int(8 * t)), fill=(70, 80, 100))

    def trafo(x, y, bw=44, bh=34):
        d.rectangle((x, y, x + bw, y + bh), fill=(44, 60, 64))
        d.rectangle((x, y, x + bw, y + 3), fill=(70, 92, 96))
        for rx in range(x + 4, x + bw - 2, 6):  # Kühlrippen
            d.rectangle((rx, y + 8, rx + 2, y + bh - 4), fill=(30, 42, 46))
        for ix in (x + 6, x + bw // 2 - 1, x + bw - 9):  # Isolatoren
            for k in range(4):
                d.rectangle((ix - (k % 2), y - 4 - k * 3, ix + 3 + (k % 2), y - 2 - k * 3), fill=(170, 120, 90))
            d.rectangle((ix + 1, y - 20, ix + 2, y - 15), fill=(150, 170, 180))
        d.rectangle((x - 2, y + bh, x + bw + 2, y + bh + 3), fill=(60, 60, 66))

    trafo(88, 96)
    trafo(188, 96)
    d.rectangle((150, 104, 170, 130), fill=(36, 44, 60))  # Schaltschrank mit Hauptschalter
    d.rectangle((152, 106, 168, 112), fill=(20, 24, 36))
    d.rectangle((158, 116, 161, 124), fill=RED)
    d.rectangle((157, 114, 162, 116), fill=(120, 30, 24))
    d.rectangle((153, 107, 154, 108), fill=(90, 20, 20))  # Warnlampe, aus
    for x in range(0, w, 6):  # Zaun vorn
        d.rectangle((x, 138, x, 168), fill=(64, 72, 88))
    for y in (140, 154, 166):
        d.rectangle((0, y, w, y), fill=(64, 72, 88))
    for x in (24, 132, 236):  # Warnschilder mit Blitz
        d.rectangle((x, 142, x + 13, 155), fill=AMBER)
        d.rectangle((x, 142, x + 13, 142), fill=(20, 20, 20))
        d.rectangle((x, 155, x + 13, 155), fill=(20, 20, 20))
        d.line((x + 8, 144, x + 5, 149), fill=(20, 20, 20))
        d.line((x + 5, 149, x + 8, 149), fill=(20, 20, 20))
        d.line((x + 8, 149, x + 5, 153), fill=(20, 20, 20))
    d.rectangle((0, 168, w, h), fill=(16, 20, 28))
    im.resize((1280, 720), Image.NEAREST).save(OUT / "bg-umspannwerk.png")
    print("ok bg-umspannwerk")


def schein(b, x0, y0, x1, y1, a=70):
    b.r(x0, y0, x1, y1, (242, 201, 76, a))


def kerze():
    b = Bild()
    schein(b, 9, 2, 22, 15)
    schein(b, 11, 0, 20, 17, 60)
    b.r(15, 5, 16, 9, GOLD).r(14, 7, 17, 10, AMBER).r(15, 8, 16, 10, FLAME).r(15, 3, 15, 4, GOLD)
    b.r(15, 11, 16, 12, (60, 40, 30))
    b.r(12, 13, 19, 24, CREAM).r(12, 13, 13, 24, (220, 205, 170)).r(17, 14, 18, 17, WHITE)
    b.r(11, 13, 12, 15, CREAM).r(19, 15, 20, 18, CREAM)  # Wachsnasen
    b.r(8, 25, 23, 27, AMBER).r(10, 28, 21, 29, (150, 100, 30)).r(22, 22, 26, 23, AMBER).r(25, 22, 26, 26, AMBER)
    b.fertig("icon-kerze")


def stirnlampe():
    """Overlay über dem echten Gesicht: Band und Lampe am oberen Rand, Lichtstrahlen nach außen. Die Mitte bleibt frei."""
    b = Bild()
    for i, (x0, x1) in enumerate(((0, 31), (2, 29), (5, 26))):  # Lampenschein: drei harte Stufen, nur oben
        schein(b, x0, 0, x1, 2 - i if i < 2 else 1, 50)
    for pts in (((10, 2), (8, 1), (6, 0)), ((21, 2), (23, 1), (25, 0)), ((12, 0), (19, 0))):
        b.p(pts, GOLD)
    b.r(3, 4, 28, 6, (200, 60, 40)).r(3, 4, 28, 4, (230, 100, 70)).r(3, 6, 4, 9, (200, 60, 40)).r(27, 6, 28, 9, (200, 60, 40))  # Band
    b.r(12, 1, 19, 8, STEEL).r(13, 2, 18, 7, FLAME).r(14, 3, 17, 6, WHITE).r(12, 1, 19, 1, STEEL_L)  # Lampe
    b.fertig("skin-stirnlampe")


def grubenlampe_helm():
    """Overlay: Bergmannshelm mit Grubenlampe, sitzt über dem Kopf (css: --skin-inset hebt ihn an). Unten ist alles frei."""
    b = Bild()
    schein(b, 8, 0, 23, 3, 60)
    b.r(6, 6, 25, 12, (232, 190, 60)).r(8, 4, 23, 6, (232, 190, 60)).r(10, 3, 21, 4, (232, 190, 60))  # Helmschale
    b.r(6, 11, 25, 12, (180, 140, 40)).r(4, 13, 27, 14, (180, 140, 40)).r(8, 5, 12, 6, (250, 225, 130))  # Krempe, Glanz
    b.r(13, 5, 18, 11, STEEL_D).r(14, 6, 17, 10, FLAME).r(15, 7, 16, 9, WHITE)  # Lampe vorn
    b.p([(11, 2), (20, 2), (15, 0), (16, 0)], GOLD)
    b.fertig("skin-grubenlampe")


def fenster():
    b = Bild()
    b.r(3, 4, 28, 29, (110, 52, 40))  # Ziegelwand
    for y in range(4, 30, 4):
        b.r(3, y, 28, y, (80, 36, 28))
        for x in range(5 + (y % 8), 28, 8):
            b.r(x, y, x, y + 3, (80, 36, 28))
    b.r(7, 7, 24, 25, CREAM).r(8, 8, 23, 24, (14, 18, 34))  # Rahmen, dunkle Scheibe
    b.r(15, 8, 16, 24, CREAM).r(8, 15, 23, 16, CREAM)
    b.r(9, 17, 14, 24, (40, 34, 30)).r(10, 18, 13, 24, (90, 70, 30))  # Kerzenschein hinter der Scheibe unten links
    b.r(11, 21, 12, 24, CREAM).r(11, 18, 12, 20, GOLD).r(11, 19, 12, 20, FLAME)
    b.r(6, 26, 25, 27, (220, 205, 170))  # Fensterbank
    b.fertig("deko-fenster")


def aggregat():
    b = Bild()
    b.r(4, 10, 27, 12, STEEL_L).r(4, 10, 5, 26, STEEL_L).r(26, 10, 27, 26, STEEL_L)  # Rohrrahmen
    b.r(7, 13, 24, 24, RED).r(7, 13, 24, 14, (214, 90, 70)).r(7, 23, 24, 24, (130, 40, 30))
    b.r(9, 16, 14, 21, STEEL_D).r(10, 17, 13, 20, STEEL).r(11, 18, 12, 19, TEAL)  # Lüftergitter
    b.r(16, 16, 22, 17, GOLD).r(16, 19, 18, 20, CREAM).r(20, 19, 22, 20, (30, 30, 30))  # Schild, Steckdose
    b.r(10, 7, 15, 9, (40, 40, 44)).r(11, 5, 14, 6, (40, 40, 44))  # Tank
    b.r(22, 8, 23, 12, STEEL_D).r(22, 6, 25, 7, STEEL_D)  # Auspuff
    b.r(26, 3, 28, 4, (150, 150, 150, 220)).r(28, 1, 30, 2, (150, 150, 150, 220))  # Abgaswölkchen
    b.r(5, 26, 8, 28, (30, 30, 30)).r(23, 26, 26, 28, (30, 30, 30)).r(3, 29, 28, 29, (30, 30, 30, 120))
    b.p([(1, 22), (2, 23), (1, 24), (2, 25), (1, 26)], GOLD)  # Kabel
    b.fertig("deko-aggregat")


def fx_hash():
    b = Bild()
    schein(b, 4, 4, 27, 27, 60)
    for x in (10, 19):
        b.r(x, 5, x + 2, 26, TEAL)
    for y in (10, 19):
        b.r(5, y, 26, y + 2, TEAL)
    for x in (10, 19):
        for y in (10, 19):
            b.r(x, y, x + 2, y + 2, WHITE)
    b.fertig("fx-hash", 128)


def fx_kurzschluss():
    b = Bild()
    schein(b, 6, 2, 25, 29, 50)
    for i, (x, y) in enumerate(((18, 2), (15, 6), (12, 10), (14, 14), (11, 18), (13, 22), (9, 28))):
        b.r(x, y, x + 5 - (i // 3), y + 4, GOLD)
    for x, y in ((19, 3), (16, 7), (13, 11), (15, 15), (12, 19), (14, 23)):
        b.r(x, y, x + 1, y + 2, WHITE)
    b.p([(4, 8), (26, 12), (5, 24), (27, 22), (23, 4), (3, 16)], TEAL)
    b.fertig("fx-kurzschluss", 128)


def powerbank():
    b = Bild()
    b.r(7, 5, 24, 27, (150, 156, 168)).r(7, 5, 24, 6, (200, 204, 214)).r(7, 26, 24, 27, (100, 106, 120))
    b.r(10, 9, 21, 16, (20, 24, 36)).r(11, 10, 20, 15, (40, 20, 20)).r(11, 13, 12, 14, RED)  # Anzeige: ein roter Rest
    for x in (10, 13, 16, 19):  # vier Lämpchen, alle aus
        b.r(x, 20, x + 1, 21, (70, 74, 86))
    b.r(14, 3, 17, 4, STEEL_D).r(13, 28, 18, 29, GOLD)
    b.fertig("icon-powerbank")


def taschenlampe():
    b = Bild()
    schein(b, 18, 3, 30, 20, 60)
    schein(b, 21, 6, 30, 17, 70)
    b.r(4, 16, 15, 22, STEEL).r(4, 16, 15, 17, STEEL_L).r(7, 18, 9, 19, RED)  # Griff mit Schalter
    b.r(15, 13, 19, 25, STEEL_D).r(19, 11, 21, 27, STEEL_L).r(20, 13, 21, 25, FLAME)  # Kopf, Glas
    b.r(2, 17, 3, 21, STEEL_D)
    b.fertig("icon-taschenlampe")


def handy():
    b = Bild()
    schein(b, 11, 0, 20, 8, 70)
    b.r(9, 6, 22, 29, (30, 34, 46)).r(10, 7, 21, 28, (60, 66, 84)).r(11, 9, 20, 24, (14, 18, 34))
    b.r(14, 4, 17, 6, FLAME).r(15, 2, 16, 3, GOLD)  # LED oben
    b.r(13, 12, 18, 13, TEAL).r(13, 15, 16, 16, CREAM).r(15, 26, 16, 27, (30, 34, 46))
    b.fertig("icon-handy")


def grubenlampe():
    b = Bild()
    schein(b, 8, 9, 23, 22, 60)
    b.r(14, 2, 17, 3, STEEL_L).r(12, 4, 19, 4, STEEL_L).r(12, 4, 12, 7, STEEL_L).r(19, 4, 19, 7, STEEL_L)  # Bügel, Haken
    b.r(11, 8, 20, 10, (180, 140, 40)).r(12, 11, 19, 20, (60, 70, 80, 255)).r(13, 12, 18, 19, (30, 34, 46))
    b.r(15, 14, 16, 19, GOLD).r(15, 16, 16, 19, FLAME).r(14, 17, 17, 19, AMBER)  # Flamme hinter dem Gitter
    b.r(12, 13, 19, 13, STEEL_L).r(12, 17, 19, 17, STEEL_L)
    b.r(10, 21, 21, 27, (180, 140, 40)).r(10, 21, 21, 22, (232, 190, 60)).r(9, 28, 22, 29, (120, 90, 30))
    b.fertig("icon-grubenlampe")


def grafikkarte():
    b = Bild()
    b.r(3, 9, 28, 22, (30, 36, 52)).r(3, 9, 28, 10, STEEL).r(3, 23, 20, 24, GOLD)  # Platine mit Kontaktleiste
    for x in (5, 17):
        luefter(b, x, 12)
        b.r(x - 1, 11, x + 7, 11, STEEL_D)
    b.r(13, 13, 15, 18, (90, 70, 40)).r(26, 6, 28, 24, STEEL_L).r(4, 20, 5, 21, RED)  # verschmorte Stelle, Slotblech
    b.p([(13, 7), (14, 6), (15, 7), (14, 4), (15, 3)], (150, 150, 150, 220))  # raucht noch
    b.fertig("icon-grafikkarte")


def wunderbaum():
    b = Bild()
    b.r(15, 1, 16, 5, (200, 204, 214))  # Faden
    for y, half in ((6, 1), (8, 2), (10, 4), (12, 3), (14, 5), (16, 4), (18, 7), (20, 6), (22, 9)):
        b.r(16 - half, y, 15 + half, y + 1, (70, 150, 60))
    b.r(14, 24, 17, 27, (70, 150, 60)).r(13, 9, 14, 10, (120, 190, 90)).r(11, 15, 12, 16, (120, 190, 90))
    b.r(20, 20, 26, 29, (200, 204, 214, 150)).r(21, 21, 25, 28, (230, 232, 240, 110))  # aufgerissene Folie
    b.fertig("icon-wunderbaum")


if __name__ == "__main__":
    grafikkarte()
    wunderbaum()
    farm("boss-miningfarm")
    farm("boss-miningfarm-wut", wut=True)
    kulisse()
    kerze()
    stirnlampe()
    grubenlampe_helm()
    fenster()
    aggregat()
    fx_hash()
    fx_kurzschluss()
    powerbank()
    taschenlampe()
    handy()
    grubenlampe()
