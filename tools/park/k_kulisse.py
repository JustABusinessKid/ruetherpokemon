"""Park-Bausteine „Kulissentür“: die 27 getarnten Türen in die Servicegänge (gaenge_plan.TUEREN). Gebaut aus dem Stoff der Welt, zu erkennen an der Fuge ringsum,
am Lichtspalt, am Kartenleser mit grünem Punkt und an der Gummimatte davor. render._kulissen setzt sie zuletzt, damit nichts sie verdeckt außer Dingen in `top`.

tuer(base, top, x, y, welt="maschinen", seite="s", breit=False)     (x, y) = linke obere Ecke des Türfelds in Bildpixeln
    seite   wo der Boden davor liegt: s, o, w = stehende Tafel (Fuß an der Unterkante des Felds); n = Abgang von oben gesehen, Klappe halb offen (die Türseite des Hauses ist nicht zu sehen)
    breit   zwei Flügel (Fahrzeuglift)"""
import functools, zlib
from PIL import Image, ImageDraw
import k_wald as KW
from k_grund import _l

INK = (26, 23, 26)
STOFF = {                                                                          # Licht … Fuge, Rahmen
    "maschinen": (_l("B0674E", "97503C", "7E4031", "5C2C23", "3E1C17"), (196, 152, 84)), "hafen": (_l("B9D0D8", "93B0BC", "74919E", "56707D", "3C515C"), (232, 214, 170)),
    "dschungel": (_l("DCCB9E", "C7B486", "AC996E", "867653", "5B503A"), (122, 142, 74)), "polar": (_l("FFFFFF", "E3F1FA", "BFDDEF", "92BEDC", "6797BC"), (160, 108, 64)),
    "betrieb": (_l("F2F0EA", "DEDBD2", "C3BFB4", "9D998E", "6E6B63"), (226, 182, 54))}


def _stoff(d, welt, x0, y0, x1, y1, s):
    """Fläche im Stoff der Welt: Ziegel, Planken, Quader mit Moos, Eis über Bohlen, Blech"""
    f, r = STOFF[welt]; h = lambda *a: zlib.crc32(repr((s, *a)).encode()); d.rectangle([x0, y0, x1, y1], fill=f[1])
    if welt in ("maschinen", "dschungel"):
        bw, bh = (8, 5) if welt == "maschinen" else (13, 10)
        for j, y in enumerate(range(y0, y1 + 1, bh)):
            for i, x in enumerate(range(x0 - (j % 2) * bw // 2, x1 + 1, bw)):
                a, b = max(x0, x), min(x1, x + bw - 2)
                if a <= b: d.rectangle([a, y, b, min(y1, y + bh - 2)], fill=f[h(i, j) % 3])
            d.line([(x0, min(y1, y + bh - 1)), (x1, min(y1, y + bh - 1))], fill=f[4 if welt == "maschinen" else 3])
        if welt == "dschungel": [d.point((x0 + h("m", k) % (x1 - x0), y0 + h("n", k) % (y1 - y0)), fill=((98, 128, 62), (74, 104, 50))[k % 2]) for k in range(70)]
    elif welt == "hafen":
        for i, x in enumerate(range(x0, x1 + 1, 5)): d.rectangle([x, y0, min(x1, x + 3), y1], fill=f[h(i) % 3]); d.line([(min(x1, x + 4), y0), (min(x1, x + 4), y1)], fill=f[4])
    elif welt == "polar":
        for j, y in enumerate(range(y0, y1 + 1, 6)): d.rectangle([x0, y, x1, min(y1, y + 4)], fill=_l("B98352", "A06C40", "845633")[h(j) % 3]); d.line([(x0, min(y1, y + 5)), (x1, min(y1, y + 5))], fill=(68, 42, 25))
        for x in range(x0, x1 + 1): d.line([(x, y0), (x, y0 + 3 + h("e", x // 3) % 7)], fill=f[(x // 3) % 3])
    else:
        for y in range(y0 + 4, y1 - 3, 4): d.line([(x0 + 3, y), (x1 - 3, y)], fill=f[2])


@functools.lru_cache(None)
def _blatt(welt, seite, breit):
    im = Image.new("RGBA", (112, 112), (0, 0, 0, 0)); d = ImageDraw.Draw(im); f, r = STOFF[welt]; w = 21 if breit else 12; cx, s = 56, welt + seite     # Türfeld liegt bei 40 … 71
    dx, dy = {"s": (0, 1), "n": (0, -1), "o": (1, 0), "w": (-1, 0)}[seite]; mx, my = cx + dx * 25, 56 + dy * 25; a, b = (w, 7) if dy else (7, 12)
    d.rectangle([mx - a, my - b, mx + a, my + b], fill=(58, 56, 58, 255), outline=INK)                                                         # Gummimatte mit Rillen
    for q in range(-a + 3, a - 1, 4): d.line([(mx + q, my - b + 2), (mx + q, my + b - 2)], fill=(92, 90, 92))
    if seite == "n":                                                                                                                           # Abgang: Stufen nach unten, Klappe im Stoff der Welt halb darüber
        d.rectangle([cx - w - 2, 39, cx + w + 2, 71], fill=r, outline=INK); d.rectangle([cx - w, 41, cx + w, 69], fill=(20, 18, 22))
        for i in range(4): y = 41 + i * 4; g = 118 - i * 26; d.rectangle([cx - w + 1, y, cx + w - 1, y + 2], fill=(g, g - 4, g - 8))
        _stoff(d, welt, cx - w, 57, cx + w, 69, s); d.line([(cx - w, 56), (cx + w, 56)], fill=(255, 214, 130)); d.rectangle([cx - w, 57, cx + w, 69], outline=INK); d.rectangle([cx - 4, 62, cx + 4, 64], fill=INK)
        lx, ly = cx + w - 1, 44
    else:
        o, u = 71 - 42, 71
        d.polygon([(cx + w + 2, o + 8), (cx + w + 12, o + 18), (cx + w + 12, u + 5), (cx - w + 8, u + 5), (cx - w, u)], fill=(16, 18, 26, 92))                              # Schatten nach rechts unten
        d.rectangle([cx - w - 3, o - 3, cx + w + 3, u], fill=r, outline=INK); d.rectangle([cx - w - 1, o - 1, cx + w + 1, u], fill=INK); _stoff(d, welt, cx - w + 1, o + 1, cx + w - 1, u - 1, s)
        d.line([(cx - w, o), (cx - w, u - 1)], fill=(255, 214, 130)); d.line([(cx - w + 1, o + 1), (cx + w - 1, o + 1)], fill=f[0])                                         # Lichtspalt an der Öffnungsseite
        if breit: d.line([(cx, o), (cx, u)], fill=INK); d.line([(cx + 1, o), (cx + 1, u)], fill=(255, 214, 130)); d.rectangle([cx - 5, u - 18, cx - 3, u - 13], fill=INK); d.rectangle([cx + 4, u - 18, cx + 6, u - 13], fill=INK)
        else: d.rectangle([cx - w + 3, u - 20, cx - w + 5, u - 15], fill=INK); d.point((cx - w + 3, u - 20), fill=(230, 226, 214))
        lx, ly = cx + w - 4, u - 21
    d.rectangle([lx - 2, ly - 3, lx + 2, ly + 4], fill=(40, 42, 46), outline=INK); d.rectangle([lx - 1, ly - 2, lx + 1, ly - 1], fill=(96, 240, 130)); return im     # Kartenleser


def tuer(base, top, x, y, seed=0, welt="maschinen", seite="s", breit=False):
    KW._rand(base, _blatt(welt, seite, bool(breit)), x - 40, y - 40)


KATALOG = {"tuer": tuer}
