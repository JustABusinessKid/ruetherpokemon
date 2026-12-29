"""Bilder des Pakets sicherheit (Park-Welt): Fahrzeuge von oben (Bug nach rechts, js/park/sicherheit/bild.js dreht sie), Requisiten von vorn, zwei Kinder.
Löschzug und Rettungswagen kommen aus dem Maler der Karte (tools/park/v_rand_dinge.py), damit sie aussehen wie die geparkten. Alles andere ist von Hand
gezeichnet, kein Bildmodell, keine Vorlage, keine Marken. Aufruf aus dem Stammordner: python -B art/park/sicherheit/male.py"""
import math, sys
from pathlib import Path
from PIL import Image, ImageDraw
HIER = Path(__file__).resolve().parent; WURZEL = HIER.parents[2]
sys.path[:0] = [str(WURZEL / "tools/park"), str(WURZEL / "tools/ibiza")]
import v_rand_dinge as D  # noqa: E402
INK, W, S, S2 = D.INK, (248, 248, 244), (196, 202, 208), (122, 130, 138)
ROT, GELB, BLAU, ORANGE, GRUEN, DUNKEL = (206, 48, 40), (244, 204, 60), (60, 120, 240), (240, 122, 40), (40, 146, 92), (40, 44, 52)


def neu(w, h): im = Image.new("RGBA", (w, h)); return im, ImageDraw.Draw(im)
def ab(im, name): im = im.crop(im.getbbox()); im.save(HIER / f"{name}.png", optimize=True); print(name, im.size)


def polizei():
    im, d, (a, b, c, e, k) = D._wagen(124, 52, (236, 240, 244), 36, 9)
    d.rectangle([a + 4, b + 6, k + 2, b + 13], fill=(40, 84, 176)); d.rectangle([a + 4, e - 13, k + 2, e - 6], fill=(40, 84, 176))
    d.rounded_rectangle([a + 22, b + 9, k - 2, e - 9], 5, fill=(226, 232, 238), outline=INK); d.rectangle([a + 14, b + 10, a + 21, e - 10], fill=D.GLAS[3], outline=INK)
    for y in (b + 11, e - 20): d.rectangle([k - 18, y, k - 9, y + 9], fill=BLAU, outline=INK)
    return im


def kart():
    im, d, (a, b, c, e, k) = D._wagen(74, 36, (226, 90, 60), 22, 7)
    for q in (a + 10, a + 30): d.rounded_rectangle([q, b + 5, q + 13, e - 5], 3, fill=(60, 64, 72), outline=INK); d.line([(q + 2, b + 8), (q + 2, e - 8)], fill=(108, 114, 126), width=2)
    d.rounded_rectangle([a + 4, b + 2, k + 4, e - 2], 5, outline=(236, 238, 240), width=3); d.rectangle([k - 1, (b + e) // 2 - 5, k + 6, (b + e) // 2 + 4], fill=GELB, outline=INK)
    return im


def heli():
    im, d = neu(270, 130); m = 65
    d.polygon([(8, m - 5), (120, m - 13), (120, m + 13), (8, m + 5)], fill=(236, 186, 40), outline=INK); d.rectangle([4, m - 24, 18, m + 24], fill=(214, 62, 48), outline=INK); d.rectangle([20, m - 15, 30, m - 9], fill=S, outline=INK)
    for y in (m - 40, m + 34): d.rounded_rectangle([112, y, 226, y + 6], 3, fill=S2, outline=INK)
    for x in (140, 200): d.rectangle([x, m - 36, x + 4, m + 36], fill=S2)
    d.ellipse([92, m - 31, 246, m + 31], fill=(248, 206, 60), outline=INK, width=2); d.pieslice([172, m - 28, 243, m + 28], -78, 78, fill=(62, 92, 122), outline=INK)
    d.line([(207, m - 27), (207, m + 27)], fill=INK, width=2); d.line([(207, m), (242, m)], fill=INK, width=2); d.line([(222, m - 19), (233, m - 9)], fill=(178, 212, 232), width=3)
    d.rectangle([104, m - 27, 196, m - 21], fill=(214, 62, 48)); d.rectangle([104, m + 21, 196, m + 27], fill=(214, 62, 48))
    d.rectangle([124, m - 5, 152, m + 5], fill=W); d.rectangle([133, m - 14, 143, m + 14], fill=W); d.rectangle([126, m - 3, 150, m + 3], fill=ROT); d.rectangle([135, m - 12, 141, m + 12], fill=ROT)
    d.ellipse([160, m - 11, 182, m + 11], fill=S2, outline=INK); d.ellipse([166, m - 5, 176, m + 5], fill=DUNKEL)
    return im


def rotor():
    im, d = neu(300, 300)
    for w in range(0, 360, 72):
        x, y = math.cos(math.radians(w)), math.sin(math.radians(w)); d.line([(150, 150), (150 + 144 * x, 150 + 144 * y)], fill=(48, 52, 60), width=7); d.line([(150 + 126 * x, 150 + 126 * y), (150 + 142 * x, 150 + 142 * y)], fill=GELB, width=5)
    d.ellipse([140, 140, 160, 160], fill=S, outline=INK); return im


def drohne():
    im, d = neu(64, 52); m, n = 32, 26
    for x, y in ((-20, -14), (20, -14), (-20, 14), (20, 14)): d.line([(m, n), (m + x, n + y)], fill=DUNKEL, width=5); d.ellipse([m + x - 10, n + y - 8, m + x + 10, n + y + 8], fill=(214, 222, 230), outline=S2); d.ellipse([m + x - 2, n + y - 2, m + x + 2, n + y + 2], fill=INK)
    d.rounded_rectangle([m - 11, n - 9, m + 11, n + 9], 5, fill=W, outline=INK); d.ellipse([m - 4, n + 1, m + 4, n + 9], fill=(30, 40, 60), outline=INK); d.point([(m - 1, n + 4), (m, n + 4)], fill=(150, 220, 255)); d.rectangle([m - 8, n - 6, m - 5, n - 4], fill=(90, 230, 140)); d.rectangle([m + 5, n - 6, m + 8, n - 4], fill=ROT)
    return im


def trage(voll):
    im, d = neu(84, 40); d.rounded_rectangle([4, 6, 80, 34], 4, fill=ORANGE, outline=INK, width=2); d.rounded_rectangle([8, 9, 76, 31], 3, fill=W, outline=S2)
    for x in (10, 74): d.rectangle([x - 4, 2, x + 2, 6], fill=INK); d.rectangle([x - 4, 34, x + 2, 38], fill=INK)
    if voll:
        d.ellipse([60, 13, 75, 28], fill=(232, 184, 148), outline=INK); d.pieslice([64, 12, 77, 29], -90, 90, fill=(92, 64, 44)); d.rounded_rectangle([12, 10, 58, 30], 5, fill=(214, 178, 74), outline=INK); d.line([(16, 14), (54, 14)], fill=(250, 226, 140), width=2)
        for x in (26, 44): d.rectangle([x, 8, x + 4, 32], fill=DUNKEL)
    return im


# ---------- Requisiten von vorn (Fuß unten Mitte) ----------
def absperrung():
    im, d = neu(76, 48)
    for x in (8, 62): d.polygon([(x, 46), (x + 6, 46), (x + 4, 8), (x + 2, 8)], fill=S2, outline=INK)
    for y in (12, 28):
        d.rectangle([2, y, 73, y + 10], fill=W, outline=INK)
        for q in range(4, 72, 16): d.polygon([(q, y + 9), (q + 8, y + 1), (q + 15, y + 1), (q + 7, y + 9)], fill=ROT)
        d.rectangle([2, y, 73, y + 10], outline=INK)
    for x in (10, 64): d.ellipse([x - 5, 0, x + 5, 10], fill=GELB, outline=INK)
    return im


def umleitung(text="pfeil"):
    im, d = neu(64, 72); d.rectangle([29, 34, 34, 68], fill=S2, outline=INK); d.polygon([(18, 71), (46, 71), (36, 64), (28, 64)], fill=DUNKEL, outline=INK)
    d.rounded_rectangle([1, 2, 62, 38], 4, fill=GELB, outline=INK, width=2)
    if text == "pfeil": d.polygon([(10, 16), (34, 16), (34, 8), (54, 20), (34, 32), (34, 24), (10, 24)], fill=INK)
    else:
        for y, x1 in ((9, 54), (16, 48), (23, 52), (30, 36)): d.line([(10, y), (x1, y)], fill=INK, width=3)
    return im


def sichtschutz():
    im, d = neu(132, 62)
    for i in range(4): x = 2 + i * 32; d.polygon([(x, 8 + (i % 2) * 5), (x + 32, 8 + (1 - i % 2) * 5), (x + 32, 52 + (1 - i % 2) * 5), (x, 52 + (i % 2) * 5)], fill=((226, 236, 240), (204, 218, 226))[i % 2], outline=INK); d.line([(x + 4, 14 + (i % 2) * 4), (x + 28, 14 + (1 - i % 2) * 4)], fill=GRUEN, width=4)
    for x in (4, 66, 128): d.line([(x, 54), (x, 60)], fill=INK, width=3)
    return im


def treppe():
    """fahrbare Evakuierungstreppe mit Steg: rechts das Podest an der Bahn, links die Stufen"""
    im, d = neu(150, 132)
    d.rectangle([92, 22, 146, 32], fill=S, outline=INK)
    for x in (96, 142): d.rectangle([x - 2, 32, x + 2, 124], fill=S2, outline=INK)
    d.line([(96, 36), (142, 120)], fill=S2, width=3); d.line([(142, 36), (96, 120)], fill=S2, width=3)
    for i in range(9): x, y = 84 - i * 10, 32 + i * 11; d.rectangle([x, y, x + 14, y + 4], fill=GELB if i % 2 == 0 else S, outline=INK)
    d.line([(96, 34), (6, 128)], fill=INK, width=3); d.line([(96, 2), (8, 96)], fill=ORANGE, width=4); d.line([(96, 2), (146, 2)], fill=ORANGE, width=4)
    for x, y in ((8, 96), (36, 66), (66, 34), (96, 2), (121, 2), (146, 2)): d.line([(x, y), (x, y + 24)], fill=ORANGE, width=3)
    for x in (100, 138): d.ellipse([x - 6, 118, x + 6, 130], fill=INK); d.ellipse([x - 2, 122, x + 2, 126], fill=S)
    return im


def pumpe():
    im, d = neu(74, 50); d.rounded_rectangle([6, 14, 52, 42], 4, fill=ROT, outline=INK, width=2); d.rectangle([12, 20, 34, 34], fill=DUNKEL, outline=INK)
    for x in range(14, 34, 4): d.line([(x, 21), (x, 33)], fill=S2)
    d.ellipse([44, 18, 68, 42], fill=S, outline=INK, width=2); d.ellipse([51, 25, 61, 35], fill=S2, outline=INK); d.rectangle([40, 6, 46, 16], fill=S2, outline=INK); d.rectangle([14, 8, 32, 13], fill=S2, outline=INK)
    for x in (14, 46): d.ellipse([x - 5, 38, x + 5, 48], fill=INK)
    return im


def luefter():
    im, d = neu(56, 60); d.ellipse([3, 2, 53, 52], fill=GELB, outline=INK, width=2); d.ellipse([9, 8, 47, 46], fill=DUNKEL)
    for w in range(0, 360, 60): x, y = math.cos(math.radians(w)), math.sin(math.radians(w)); d.line([(28, 27), (28 + 17 * x, 27 + 17 * y)], fill=S, width=6)
    d.ellipse([23, 22, 33, 32], fill=GELB, outline=INK); d.rectangle([12, 51, 44, 57], fill=S2, outline=INK); return im


def kisten(was):
    im, d = neu(76, 56)
    for x, y in ((4, 28), (38, 28), (20, 4)):
        f = {"wasser": (70, 140, 200), "ware": (120, 134, 142), "decken": (178, 132, 82)}[was]; d.rectangle([x, y, x + 32, y + 24], fill=f, outline=INK, width=2); d.line([(x + 3, y + 3), (x + 28, y + 3)], fill=D.hell(f, .45), width=2)
        if was == "wasser": [(d.rectangle([q, y - 3, q + 5, y + 8], fill=(206, 234, 248), outline=INK), d.rectangle([q + 1, y - 5, q + 4, y - 3], fill=W)) for q in (x + 4, x + 13, x + 22)]
        elif was == "ware": d.line([(x + 6, y + 7), (x + 26, y + 20)], fill=ROT, width=4); d.line([(x + 26, y + 7), (x + 6, y + 20)], fill=ROT, width=4)
        else: [d.rounded_rectangle([x + 3, y - 4 + q, x + 29, y + 3 + q], 3, fill=((206, 84, 66), (236, 214, 160), (84, 122, 160))[q // 6], outline=INK) for q in (0, 6, 12)]
    return im


def strahler():
    im, d = neu(44, 74); d.line([(22, 24), (22, 60)], fill=S2, width=4); [d.line([(22, 54), (x, 72)], fill=S2, width=3) for x in (6, 22, 38)]
    for x in (2, 23): d.rectangle([x, 6, x + 18, 24], fill=DUNKEL, outline=INK); d.rectangle([x + 3, 9, x + 15, 21], fill=(255, 246, 200))
    return im


def werkzeug():
    im, d = neu(44, 32); d.rectangle([3, 12, 41, 30], fill=ROT, outline=INK, width=2); d.rectangle([3, 18, 41, 20], fill=INK); d.rectangle([19, 16, 25, 23], fill=GELB, outline=INK); d.arc([12, 2, 32, 22], 180, 360, fill=INK, width=3); return im


def rohr():
    """neues Rohrstück mit Flansch, liegt bereit"""
    im, d = neu(100, 34); d.rounded_rectangle([8, 8, 92, 28], 3, fill=(76, 140, 200), outline=INK, width=2); d.line([(12, 12), (88, 12)], fill=(176, 212, 240), width=3)
    for x in (4, 84): d.rectangle([x, 3, x + 11, 32], fill=S, outline=INK, width=2); [d.rectangle([x + 4, y, x + 7, y + 3], fill=DUNKEL) for y in (7, 15, 24)]
    return im


def pavillon():
    """offenes Zelt am Sammelplatz mit Tisch"""
    im, d = neu(150, 124)
    for x in (12, 134): d.rectangle([x, 40, x + 4, 120], fill=S, outline=INK)
    d.rectangle([30, 84, 120, 96], fill=(196, 150, 100), outline=INK, width=2); d.rectangle([36, 96, 40, 118], fill=INK); d.rectangle([110, 96, 114, 118], fill=INK); d.rectangle([44, 72, 60, 84], fill=W, outline=INK); d.rectangle([84, 66, 104, 84], fill=GRUEN, outline=INK); d.rectangle([92, 70, 96, 80], fill=W); d.rectangle([89, 73, 99, 77], fill=W)
    d.polygon([(75, 2), (146, 40), (4, 40)], fill=GRUEN, outline=INK); d.polygon([(75, 2), (98, 40), (52, 40)], fill=W, outline=INK); d.rectangle([4, 40, 146, 52], fill=GRUEN, outline=INK)
    for x in range(6, 140, 24): d.rectangle([x, 41, x + 11, 51], fill=W)
    return im


def kind(jacke, hose, haar, zopf, was=None):
    """Kind für art/ (64 x 64, Füße unten): eine Handbreit kleiner als die Erwachsenen der Welt"""
    im, d = neu(64, 64); H = (240, 200, 168)
    for x in (24, 34): d.rectangle([x, 48, x + 6, 58], fill=hose, outline=INK); d.rectangle([x - 1, 57, x + 7, 62], fill=(84, 60, 48), outline=INK)
    d.rounded_rectangle([19, 32, 45, 51], 5, fill=jacke, outline=INK, width=2); d.line([(32, 34), (32, 49)], fill=INK); d.rectangle([15, 34, 20, 47], fill=jacke, outline=INK); d.rectangle([44, 34, 49, 47], fill=jacke, outline=INK)
    d.rectangle([15, 46, 20, 50], fill=H, outline=INK); d.rectangle([44, 46, 49, 50], fill=H, outline=INK)
    d.rounded_rectangle([19, 12, 45, 34], 8, fill=H, outline=INK, width=2); d.rectangle([25, 22, 28, 26], fill=INK); d.rectangle([36, 22, 39, 26], fill=INK); d.line([(29, 30), (35, 30)], fill=(170, 90, 76), width=2)
    d.rounded_rectangle([18, 8, 46, 19], 7, fill=haar, outline=INK, width=2); d.rectangle([20, 14, 44, 18], fill=haar)
    if zopf:
        for x in (12, 45): d.ellipse([x, 17, x + 8, 32], fill=haar, outline=INK)
    else: d.rectangle([16, 32, 48, 36], fill=(206, 60, 50), outline=INK)
    if was: d.rectangle([40, 34, 60, 50], fill=W, outline=INK); d.ellipse([44, 37, 50, 43], fill=GELB); d.line([(46, 47), (56, 40)], fill=ROT, width=2); d.line([(52, 47), (57, 45)], fill=GRUEN, width=2)
    im.save(HIER / f"{('kind', 'kind-zwei')[not zopf]}{'-bild' if was else ''}.png", optimize=True)


for n, f in {"feuerwehr": lambda: D.wagen("loeschzug"), "notarzt": lambda: D.wagen("rettung"), "streife": lambda: D.wagen("streife"), "polizei": polizei, "kart": kart, "heli": heli, "rotor": rotor, "drohne": drohne, "trage": lambda: trage(False), "trage-voll": lambda: trage(True),
             "absperrung": absperrung, "umleitung": umleitung, "aushang": lambda: umleitung("text"), "sichtschutz": sichtschutz, "treppe": treppe, "pumpe": pumpe, "luefter": luefter, "wasserkisten": lambda: kisten("wasser"), "ware": lambda: kisten("ware"), "decken": lambda: kisten("decken"),
             "strahler": strahler, "werkzeug": werkzeug, "rohr": rohr, "pavillon": pavillon}.items(): ab(f(), n)
kind((232, 92, 96), (70, 96, 150), (150, 96, 50), True); kind((232, 92, 96), (70, 96, 150), (150, 96, 50), True, "bild"); kind((74, 140, 196), (90, 84, 78), (70, 52, 40), False)


def funk():
    """Handfunkgerät für den Kopf des Gesprächs"""
    im, d = neu(64, 64); d.rectangle([38, 2, 43, 22], fill=DUNKEL, outline=INK); d.rounded_rectangle([18, 16, 47, 62], 5, fill=(58, 66, 78), outline=INK, width=2); d.rectangle([23, 21, 42, 31], fill=(150, 214, 176), outline=INK); d.line([(26, 25), (36, 25)], fill=(40, 92, 70), width=2)
    for y in (36, 41, 46): d.line([(25, y), (40, y)], fill=INK, width=2)
    d.rectangle([14, 30, 18, 44], fill=ORANGE, outline=INK); d.ellipse([24, 51, 30, 57], fill=GRUEN, outline=INK); d.ellipse([34, 51, 40, 57], fill=ROT, outline=INK); im.save(HIER / "funk.png", optimize=True)


funk()
