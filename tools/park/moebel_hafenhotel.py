"""Möbel, Böden und Wandschmuck des Hafenhotels (Imaginelane, Hafenstadt des 19. Jahrhunderts): dunkles Holz, Messing, Laternen, Taue, Netze.
Aufbau wie tools/ibiza/infurn.py: Möbel sind fn(room, x, y, w, h) über einem Feldrechteck, Wandschmuck ist fn(room, d, im, px, py, pw, ph)
auf einem Wandfeld. Was der Baukasten des Resorts schon hat und zum Hafen passt (Sessel, Sofa, runde Tische, Küchenzeile, Wäschewagen,
Gepäckwagen), wird von dort genommen. Alles hier ist erfunden (docs/park/innen-hafenhotel.md).

Neue Böden und Wandstile hängen sich beim Import in die Tabellen von inroom.py ein (Namen mit „hh-“), tools/ibiza/ bleibt unberührt.
Musterblatt: python tools/park/moebel_hafenhotel.py <ziel.png>"""
import math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "ibiza"))
import numpy as np
from PIL import Image, ImageDraw
import inroom, noise as N, pal as P
from inroom import T, Room, dark, lite
import infurn as F, infurn2 as G
from infurn import INK, BOTTLE, box

HOLZ, HOLZ_D, HOLZ_H = (128, 88, 56), (88, 58, 38), (172, 126, 84)
MESSING, MESSING_D, MESSING_H = (206, 164, 84), (150, 110, 48), (246, 216, 142)
MARINE, MARINE_D = (40, 62, 104), (26, 42, 74)
CREME, LEINEN, TAU = (240, 230, 206), (226, 214, 190), (204, 180, 132)
ROT, GRUEN, EISEN, LEDER = (150, 46, 44), (46, 96, 78), (58, 60, 66), (112, 62, 40)
WEISS, GLAS, GLUT = (250, 248, 240), (176, 214, 226), (255, 176, 80)
KUPFER, PATINA = (166, 94, 58), (94, 140, 125)

# ====================== Böden und Wandstile ======================
inroom.FLOORS.update({
    "hh-kontor": ((224, 208, 174), (150, 70, 54), (84, 66, 54)),          # Tonfliesen über Eck, hell und ochsenblutrot
    "hh-deck": ((198, 162, 114), (182, 146, 100), (66, 48, 34)),         # Schiffsdeck: schmale Planken, dunkel verfugt
    "hh-laeufer": ((52, 76, 120), (40, 60, 100), (206, 164, 84)),        # marineblauer Läufer mit Messingfaden
    "hh-kajuete": ((170, 122, 78), (154, 108, 66), (108, 72, 44)),       # Dielen der Zimmer
    "hh-stein": ((184, 178, 166), (168, 162, 152), (128, 122, 114)),     # Steinplatten im Personaltrakt
    "hh-salon": ((122, 44, 46), (104, 36, 40), (206, 164, 84)),          # roter Teppich der Salons und der Bar
})
inroom.WALLS.update({
    "hh-hafen": ((238, 226, 198), (124, 84, 54), (74, 50, 34), "panel"),          # heller Putz über dunkler Vertäfelung
    "hh-kajuete": ((178, 124, 78), None, (98, 64, 40), "slat"),                   # Holzwand der Zimmer
    "hh-backstein": ((150, 80, 62), None, (92, 48, 38), "brick"),                 # Personaltrakt
    "hh-kachel": ((232, 240, 238), None, (150, 178, 182), "tile"),                # Küche und Bäder
    "hh-salon": ((58, 92, 84), (124, 84, 54), (74, 50, 34), "damask"),            # grüne Tapete mit Goldmuster über Vertäfelung
    "hh-reling": ((150, 106, 68), None, (86, 58, 38), None),                      # Geländer der Terrasse
})
inroom.OUTDOOR = tuple(inroom.OUTDOOR) + ("hh-reling",)
_boden_resort = inroom._floor


def _boden(rgb, m, kind, X, Y):
    if not str(kind).startswith("hh-"): return _boden_resort(rgb, m, kind, X, Y)
    c0, c1, c2 = inroom.FLOORS[kind]
    if kind == "hh-kontor":
        u, v = (X + Y) // 16, (X - Y) // 16
        rgb[m] = c0; rgb[m & ((u + v) % 2 == 0)] = c1
        rgb[m & (((X + Y) % 16 == 0) | ((X - Y) % 16 == 0))] = c2
        rgb[m & (N.hash2(u, v, 611) > 0.86)] = lite(c0, 10)
    elif kind in ("hh-deck", "hh-kajuete"):
        b = 6 if kind == "hh-deck" else 8; L = 64 if kind == "hh-deck" else 52
        rgb[m] = c1; rgb[m & (N.hash2((X + (Y // b) * 37) // L, Y // b, 612) > 0.5)] = c0
        rgb[m & (Y % b == 0)] = c2; rgb[m & ((X + (Y // b) * 37) % L == 0)] = c2
        if kind == "hh-deck": rgb[m & ((X + (Y // b) * 37) % L == 3) & (Y % b == 3)] = c2     # Nagelköpfe
    elif kind in ("hh-laeufer", "hh-salon"):
        rgb[m] = c1; rgb[m & ((X // 2 + Y // 2) % 2 == 0)] = c0
        k = np.abs((X % 32) - 16) + np.abs((Y % 32) - 16)
        rgb[m & (k == 13)] = c2; rgb[m & (k < 3)] = c2
    elif kind == "hh-stein":
        rgb[m] = c1; rgb[m & (N.hash2((X + (Y // 16) * 11) // 32, Y // 16, 613) > 0.6)] = c0
        rgb[m & ((Y % 16 == 0) | ((X + (Y // 16) * 16) % 32 == 0))] = c2


inroom._floor = _boden


class Blatt:
    """Ersatz für einen Raum: nimmt ein Möbel entgegen und merkt sich nur, was es malt"""
    wallstyle, shd = "hh-hafen", None

    def __init__(s): s.malt = []
    def add(s, y, fn): s.malt.append(fn)
    def top(s, fn): s.malt.append(fn)
    def spot(s, *a, **k): pass
    lamp = shadow = spot


_masken = {}


def maske(fn, w, h):
    """Welche Pixel ein Möbel (w x h Felder) malt, ohne Schatten -> (Feld aus Wahrheitswerten, dx, dy der linken oberen Ecke gegen seine Felder). Gemessen am gemalten Bild."""
    key = (fn.__qualname__, w, h, tuple(c.cell_contents if isinstance(c.cell_contents, (str, int)) else getattr(c.cell_contents, "__qualname__", "") for c in fn.__closure__ or ()))
    if key not in _masken:
        b = Blatt(); fn(b, 3, 3, w, h); im = Image.new("RGBA", ((w + 6) * T, (h + 6) * T)); d = ImageDraw.Draw(im)
        for m in b.malt: m(d, im)
        k = im.getbbox() or (3 * T, 3 * T, 3 * T, 3 * T)
        _masken[key] = np.asarray(im)[k[1]:k[3], k[0]:k[2], 3] > 0, k[0] - 3 * T, k[1] - 3 * T
    return _masken[key]


def ueberstand(fn, w, h):
    """So viele Pixel ragt ein Möbel über sein oberstes Feld hinaus: Was dahinter steht, wird so weit verdeckt"""
    return -maske(fn, w, h)[2]


def deckung(a, b):
    """Gemeinsame Pixel zweier Masken; a, b = (Maske, x, y) in Pixeln des Bildes"""
    (A, ax, ay), (B, bx, by) = a, b
    x0, y0, x1, y1 = max(ax, bx), max(ay, by), min(ax + A.shape[1], bx + B.shape[1]), min(ay + A.shape[0], by + B.shape[0])
    return int((A[y0 - ay:y1 - ay, x0 - ax:x1 - ax] & B[y0 - by:y1 - by, x0 - bx:x1 - bx]).sum()) if x0 < x1 and y0 < y1 else 0


class Haus(Room):
    """Raum mit sehr vielen Lampen: Das Licht wird nur im Umkreis jeder Lampe gerechnet (inroom.py rechnet jede Lampe über das ganze Bild)."""
    def lamp(s, px, py, r=70, k=1.0):
        s.__dict__.setdefault("licht", []).append((px, py, r, k))

    def render(s):
        base, top = super().render()
        if getattr(s, "kanal", None):
            from moebel_hafenhotel2 import male_kanal, male_steg, male_umgebung
            base = male_kanal(male_umgebung(base, s.umgebung), s.kanal, s.boote)
            for u in s.stege: base = male_steg(base, u)
        L = s.__dict__.get("licht", [])
        if not L: return base, top
        a = np.asarray(base).astype(np.float32); H, W = a.shape[:2]
        gain = np.ones((H, W), np.float32)
        for px, py, r, k in L:
            x0, x1, y0, y1 = max(0, int(px - r)), min(W, int(px + r) + 1), max(0, int(py - r / 1.25)), min(H, int(py + r / 1.25) + 1)
            if x0 >= x1 or y0 >= y1: continue
            Y, X = np.mgrid[y0:y1, x0:x1]
            g = np.clip(1 - np.hypot(X - px, (Y - py) * 1.25) / r, 0, 1)
            gain[y0:y1, x0:x1] = np.maximum(gain[y0:y1, x0:x1], 1 + 0.16 * k * np.where(g > 0.55, 1.0, np.where(g > 0.25, 0.6, np.where(g > 0, 0.3, 0))))
        innen = np.repeat(np.repeat(np.array([[k != "void" for k in row] for row in s.kind]), T, 0), T, 1)
        m = innen & (gain > 1)
        a[..., :3][m] = np.clip(a[..., :3][m] * gain[m][:, None] + (gain[m][:, None] - 1) * np.array([12, 8, -6], np.float32), 0, 255)
        return Image.fromarray(a.astype(np.uint8)), top


def _knauf(d, x, y, r=2):
    d.ellipse([x - r, y - r, x + r, y + r], fill=MESSING, outline=MESSING_D); d.point((x - 1, y - 1), fill=MESSING_H)


# ====================== Zimmer ======================
def bett(kopf="n", decke=MARINE, streif=CREME, holz=HOLZ, stelle=None):
    """Holzbett mit Messingknäufen und gestreifter Decke; kopf = Seite des Kopfteils (n, s, w, e). Zwei Felder breit = Doppelbett.
    stelle: Lage der Stelle in Pixeln, wenn die Mitte des Bettes zu weit vom Weg liegt."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 3
        room.spot("bett", *(stelle or ((x + w / 2) * T, (y + h / 2) * T)))

        def draw(d, im):
            room.shadow(a, b + 6, c, e + 3)
            d.rectangle([a, b, c, e], fill=holz, outline=INK); d.rectangle([a, e - 4, c, e], fill=dark(holz, 0.7), outline=INK)
            m0, m1, m2, m3 = a + 3, b + 3, c - 3, e - 6
            d.rectangle([m0, m1, m2, m3], fill=WEISS, outline=(178, 174, 164))
            if kopf in "ns":
                L = m3 - m1; k0, k1 = (m1 + L * 0.36, m3) if kopf == "n" else (m1, m3 - L * 0.36)
                d.rectangle([m0, k0, m2, k1], fill=decke, outline=dark(decke, 0.6))
                for q in range(int(m0) + 5, int(m2) - 2, 7): d.line([(q, k0 + 1), (q, k1 - 1)], fill=streif)
                u = k0 if kopf == "n" else k1 - 4
                d.rectangle([m0, u, m2, u + 4], fill=WEISS, outline=(178, 174, 164))
                py = m1 + 2 if kopf == "n" else m3 - 11; n = max(1, w); bw = (m2 - m0 - 2) / n
                for i in range(n): d.rounded_rectangle([m0 + 2 + i * bw, py, m0 + bw - 1 + i * bw, py + 9], 3, fill=(255, 255, 255), outline=(168, 168, 168))
                hb = (a - 1, b - 8, c + 1, b + 2) if kopf == "n" else (a - 1, e - 2, c + 1, e + 4)
                d.rectangle(hb, fill=dark(holz, 0.84), outline=INK); d.line([(hb[0] + 3, hb[1] + 3), (hb[2] - 3, hb[1] + 3)], fill=lite(holz, 20))
                for q in (a + 2, c - 2): _knauf(d, q, hb[1], 3)
            else:
                L = m2 - m0; k0, k1 = (m0 + L * 0.36, m2) if kopf == "w" else (m0, m2 - L * 0.36)
                d.rectangle([k0, m1, k1, m3], fill=decke, outline=dark(decke, 0.6))
                for q in range(int(m1) + 4, int(m3) - 1, 7): d.line([(k0 + 1, q), (k1 - 1, q)], fill=streif)
                u = k0 if kopf == "w" else k1 - 4
                d.rectangle([u, m1, u + 4, m3], fill=WEISS, outline=(178, 174, 164))
                px = m0 + 2 if kopf == "w" else m2 - 11; n = max(1, h); bh = (m3 - m1 - 2) / n
                for i in range(n): d.rounded_rectangle([px, m1 + 2 + i * bh, px + 9, m1 + bh - 1 + i * bh], 3, fill=(255, 255, 255), outline=(168, 168, 168))
                hb = (a - 2, b - 7, a + 4, e) if kopf == "w" else (c - 4, b - 7, c + 2, e)
                d.rectangle(hb, fill=dark(holz, 0.84), outline=INK)
                _knauf(d, (hb[0] + hb[2]) / 2, hb[1], 3)
        room.add(e + 4, draw)
    return item


def koje(decke=ROT, holz=HOLZ, stelle=None):
    """Kojenbett: zwei Betten übereinander mit Leiter (1 x 2 oder 2 x 1 Felder), zwei Schlafplätze. stelle wie bei bett()."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T - 6, (x + w) * T - 2, (y + h) * T - 3
        mx, my = stelle or ((x + w / 2) * T, (y + h / 2) * T)
        room.spot("bett", mx - 5, my); room.spot("bett", mx + 5, my)

        def draw(d, im):
            room.shadow(a, b + 14, c, e + 3)
            d.rectangle([a, e - 16, c, e], fill=dark(holz, 0.62), outline=INK)                 # Front: untere Koje im Schatten
            d.rectangle([a + 3, e - 13, c - 3, e - 4], fill=(40, 30, 26), outline=INK)
            d.rectangle([a + 5, e - 8, c - 5, e - 4], fill=dark(decke, 0.7)); d.rounded_rectangle([a + 6, e - 12, a + 16, e - 7], 2, fill=(226, 224, 216))
            d.rectangle([a, b, c, e - 16], fill=holz, outline=INK)                             # obere Koje von oben
            d.rectangle([a + 3, b + 3, c - 3, e - 19], fill=WEISS, outline=(178, 174, 164))
            if h >= w:
                d.rectangle([a + 3, b + 14, c - 3, e - 19], fill=decke, outline=dark(decke, 0.6)); d.rounded_rectangle([a + 6, b + 5, c - 6, b + 13], 3, fill=(255, 255, 255), outline=(168, 168, 168))
                for q in range(int(b) + 20, int(e) - 22, 7): d.line([(a + 4, q), (c - 4, q)], fill=CREME)
            else:
                d.rectangle([a + 16, b + 3, c - 3, e - 19], fill=decke, outline=dark(decke, 0.6)); d.rounded_rectangle([a + 5, b + 6, a + 14, e - 22], 3, fill=(255, 255, 255), outline=(168, 168, 168))
                for q in range(int(a) + 22, int(c) - 4, 7): d.line([(q, b + 4), (q, e - 20)], fill=CREME)
            lx = c - 9                                                                         # Leiter vorn rechts
            d.line([(lx, e - 17), (lx, e + 2)], fill=MESSING_D, width=2); d.line([(lx + 6, e - 17), (lx + 6, e + 2)], fill=MESSING_D, width=2)
            for q in (e - 13, e - 8, e - 3): d.line([(lx, q), (lx + 6, q)], fill=MESSING)
            for q in (a + 1, c - 1): _knauf(d, q, b)
        room.add(e + 4, draw)
    return item


def schrank(holz=HOLZ):
    """Kleiderschrank aus dunklem Holz mit Messinggriffen (1 oder 2 Felder breit)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 2
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "schrank")

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            d.rectangle([a, b - 20, c, e], fill=holz, outline=INK); d.rectangle([a - 1, b - 25, c + 1, b - 19], fill=lite(holz, 22), outline=INK)
            n = 2 * w
            for i in range(n):
                q0, q1 = a + i * (c - a) / n, a + (i + 1) * (c - a) / n
                d.rectangle([q0 + 2, b - 16, q1 - 2, e - 4], outline=dark(holz, 0.72)); d.rectangle([q0 + 4, b - 13, q1 - 4, b - 2], fill=dark(holz, 0.88))
                _knauf(d, q1 - 4 if i % 2 == 0 else q0 + 4, b + 6)
            d.rectangle([a, e - 3, c, e], fill=dark(holz, 0.6), outline=INK)
        room.add(e, draw)
    return item


def seekiste(holz=HOLZ_D):
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 4, y * T + 9, (x + w) * T - 4, (y + h) * T - 3
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "seekiste")

        def draw(d, im):
            room.shadow(a, b + 4, c, e + 1)
            box(d, a, b + 9, c, e, 9, lite(holz, 26), holz)
            for q in (a + 5, c - 5): d.rectangle([q - 1, b, q + 1, e], fill=MESSING, outline=MESSING_D)
            d.rectangle([(a + c) / 2 - 2, e - 9, (a + c) / 2 + 2, e - 5], fill=MESSING, outline=INK)
            d.line([(a + 1, b + 1), (c - 1, b + 1)], fill=lite(holz, 50))
        room.add(e, draw)
    return item


def schreibtisch(lampe=GRUEN):
    """Schreibtisch mit Bankierslampe, Papier und Tintenfass, davor ein Stuhl"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 5, (x + w) * T - 2, (y + h) * T - 9
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "schreibtisch"); room.spot("sitz", (x + w / 2) * T, (y + h) * T - 5)

        def draw(d, im):
            room.shadow(a, b + 4, c, e + 2)
            box(d, a, b + 9, c, e, 9, HOLZ_H, HOLZ)
            d.rectangle([a + 4, b + 1, a + 14, b + 6], fill=(250, 248, 236), outline=(170, 166, 150)); d.line([(a + 6, b + 3), (a + 12, b + 3)], fill=(110, 110, 120))
            lx = c - 9
            d.rectangle([lx - 1, b - 3, lx + 1, b + 4], fill=MESSING_D); d.pieslice([lx - 6, b - 9, lx + 6, b + 1], 180, 360, fill=lampe, outline=INK)
            d.ellipse([c - 21, b + 2, c - 17, b + 6], fill=(30, 30, 40), outline=INK)
            m = (a + c) / 2                                                           # Stuhl
            d.rectangle([m - 6, e + 1, m + 6, e + 8], fill=LEDER, outline=INK); d.rectangle([m - 6, e + 6, m + 6, e + 9], fill=dark(LEDER, 0.7), outline=INK)
        room.add(e + 9, draw)
        room.lamp(c - 9, b + 6, 34, 0.5)
    return item


def waschtisch():
    """Waschtisch mit Marmorplatte, Schüssel, Messinghahn und Spiegel"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 6, (x + w) * T - 3, (y + h) * T - 6
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "waschbecken")

        def draw(d, im):
            box(d, a, b + 10, c, e, 10, (236, 234, 228), HOLZ)
            for i in range(w):
                q = a + i * T
                d.ellipse([q + 5, b + 1, q + 21, b + 11], fill=WEISS, outline=INK); d.ellipse([q + 8, b + 3, q + 18, b + 9], fill=(196, 222, 230))
                d.rectangle([q + 12, b - 3, q + 14, b + 3], fill=MESSING, outline=MESSING_D)
            d.rectangle([a + 2, e - 7, c - 2, e - 2], outline=dark(HOLZ, 0.7)); _knauf(d, (a + c) / 2, e - 4)
        room.add(e, draw)
    return item


def wanne():
    """Freistehende Badewanne mit Löwenfüßen und Messingarmatur (2 x 1 oder 1 x 2 Felder)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 4, (x + w) * T - 3, (y + h) * T - 5
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "wanne"); room.spot("dusche", (x + w / 2) * T, (y + h / 2) * T)

        def draw(d, im):
            room.shadow(a, b + 6, c, e + 3)
            for q in (a + 5, c - 5): d.ellipse([q - 3, e - 2, q + 3, e + 4], fill=MESSING, outline=MESSING_D)
            d.rounded_rectangle([a, b + 5, c, e + 1], 9, fill=(214, 212, 206), outline=INK)
            d.rounded_rectangle([a, b, c, e - 4], 9, fill=WEISS, outline=INK); d.rounded_rectangle([a + 4, b + 4, c - 4, e - 8], 7, fill=(176, 220, 232), outline=(120, 176, 196))
            for i in range(5): d.point((a + 9 + i * 7 % int(c - a - 14), b + 8 + (i * 5) % max(3, int(e - b - 18))), fill=(250, 254, 255))
            tx, ty = (a + 6, (b + e) / 2 - 3) if w >= h else ((a + c) / 2, b + 5)
            d.rectangle([tx - 2, ty - 5, tx + 2, ty + 1], fill=MESSING, outline=MESSING_D); d.ellipse([tx - 4, ty - 8, tx, ty - 4], fill=MESSING_H, outline=MESSING_D); d.ellipse([tx, ty - 8, tx + 4, ty - 4], fill=MESSING_H, outline=MESSING_D)
        room.add(e + 4, draw)
    return item


def dusche():
    """Duschtasse mit Messingbrause und gestreiftem Vorhang"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("dusche", a + 16, b + 16)

        def draw(d, im):
            d.rectangle([a + 2, b + 2, a + T - 2, b + T - 2], fill=(214, 228, 230), outline=(140, 170, 178))
            for k in range(4): d.line([(a + 6 + k * 6, b + 5), (a + 6 + k * 6, b + T - 5)], fill=(190, 222, 232))
            d.ellipse([a + 13, b + 20, a + 19, b + 26], fill=(150, 156, 160), outline=INK)
            d.line([(a + 16, b + 2), (a + 16, b + 7)], fill=MESSING_D, width=3); d.ellipse([a + 9, b + 6, a + 23, b + 15], fill=MESSING, outline=INK)      # Brause: bleibt im eigenen Feld
            for k in (12, 16, 20): d.point((a + k, b + 10), fill=MESSING_D)
        room.add(b + T, draw)
    return item


def ofen():
    """Gusseiserner Ofen mit Glut hinter der Klappe und Ofenrohr"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "ofen")

        def draw(d, im):
            room.shadow(a + 5, b + 14, a + 27, b + 29)
            d.rectangle([a + 13, b - 24, a + 19, b - 2], fill=EISEN, outline=INK)
            d.rectangle([a + 6, b - 4, a + 26, b + 28], fill=EISEN, outline=INK); d.rectangle([a + 4, b - 8, a + 28, b - 3], fill=lite(EISEN, 26), outline=INK)
            d.rectangle([a + 10, b + 6, a + 22, b + 18], fill=(40, 20, 14), outline=INK)
            for k in range(3): d.polygon([(a + 11 + k * 4, b + 17), (a + 13 + k * 4, b + 9 - (k % 2) * 3), (a + 15 + k * 4, b + 17)], fill=[(255, 120, 40), GLUT][k % 2])
            for q in (a + 8, a + 24): d.rectangle([q - 1, b + 28, q + 1, b + 30], fill=INK)
        room.add(b + 30, draw); room.lamp(a + 16, b + 26, 56, 0.9)
    return item


# ====================== Kontor, Lobby, Salon ======================
def fass(n=2):
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "fass")

        def draw(d, im):
            for i in range(n):
                cx, cy = (a + 11 + i * 11, b + 16 - i * 7) if n > 1 else (a + 16, b + 14)
                room.shadow(cx - 9, cy + 2, cx + 9, cy + 13, 1)
                d.rectangle([cx - 9, cy - 2, cx + 9, cy + 12], fill=HOLZ, outline=INK); d.ellipse([cx - 9, cy + 7, cx + 9, cy + 16], fill=HOLZ, outline=INK)
                for q in (cy + 2, cy + 9): d.line([(cx - 9, q), (cx + 9, q)], fill=EISEN, width=2)
                d.ellipse([cx - 9, cy - 8, cx + 9, cy + 3], fill=HOLZ_H, outline=INK); d.ellipse([cx - 6, cy - 6, cx + 6, cy + 1], outline=dark(HOLZ_H, 0.8))
        room.add(b + 30, draw)
    return item


def vitrine(kind="schiff"):
    """Glaskasten auf Holzsockel: Schiffsmodell, Sextant oder Flaschenschiff"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T, (x + w) * T - 3, (y + h) * T - 3
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, {"schiff": "schiffsmodell", "sextant": "sextant", "flasche": "buddelschiff"}[kind])

        def draw(d, im):
            room.shadow(a, b + 12, c, e)
            d.rectangle([a, e - 13, c, e], fill=HOLZ, outline=INK); d.line([(a + 2, e - 10), (c - 2, e - 10)], fill=MESSING)
            d.rectangle([a + 1, b - 12, c - 1, e - 13], fill=(206, 228, 232), outline=MESSING_D)
            m = (a + c) / 2; g = e - 16
            if kind == "schiff":
                d.polygon([(m - 11, g - 6), (m + 11, g - 6), (m + 8, g), (m - 8, g)], fill=(96, 56, 36), outline=INK)
                for q, hh in ((m - 5, 18), (m + 3, 22)):
                    d.line([(q, g - 6), (q, g - 6 - hh)], fill=INK); d.polygon([(q + 1, g - 8 - hh + 3), (q + 8, g - 12), (q + 1, g - 10)], fill=WEISS, outline=(160, 160, 160))
                d.line([(m - 11, g - 6), (m - 16, g - 12)], fill=INK)
            elif kind == "sextant":
                d.pieslice([m - 10, g - 22, m + 10, g - 2], 30, 150, fill=MESSING, outline=MESSING_D); d.line([(m, g - 20), (m + 5, g - 4)], fill=MESSING_D, width=2); d.ellipse([m - 2, g - 22, m + 2, g - 18], fill=MESSING_H, outline=MESSING_D)
            else:
                d.rounded_rectangle([m - 11, g - 12, m + 7, g - 2], 5, fill=(186, 226, 214), outline=(96, 150, 140)); d.rectangle([m + 7, g - 9, m + 12, g - 5], fill=(186, 226, 214), outline=(96, 150, 140))
                d.polygon([(m - 7, g - 5), (m + 3, g - 5), (m + 1, g - 3), (m - 5, g - 3)], fill=(96, 56, 36)); d.polygon([(m - 2, g - 11), (m + 3, g - 6), (m - 2, g - 6)], fill=WEISS)
            d.line([(a + 4, b - 8), (a + 4, e - 17)], fill=(240, 250, 250))
        room.add(e, draw)
    return item


def globus():
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "globus")

        def draw(d, im):
            room.shadow(a + 8, b + 20, a + 24, b + 29, 1)
            d.polygon([(a + 10, b + 28), (a + 22, b + 28), (a + 18, b + 20), (a + 14, b + 20)], fill=HOLZ, outline=INK)
            d.arc([a + 3, b - 8, a + 29, b + 22], 300, 120, fill=MESSING_D, width=2)
            d.ellipse([a + 5, b - 6, a + 27, b + 18], fill=(84, 138, 170), outline=INK)
            d.polygon([(a + 10, b - 1), (a + 16, b - 3), (a + 18, b + 4), (a + 13, b + 9), (a + 9, b + 5)], fill=(150, 160, 96)); d.polygon([(a + 19, b + 7), (a + 24, b + 6), (a + 23, b + 13), (a + 19, b + 12)], fill=(190, 170, 110))
            d.arc([a + 8, b - 4, a + 20, b + 8], 180, 270, fill=(190, 222, 236))
        room.add(b + 29, draw)
    return item


def kartentisch():
    """Tisch mit ausgebreiteter Seekarte, Zirkel und Messinglampe (mindestens 2 Felder breit)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 6
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "seekarte")

        def draw(d, im):
            room.shadow(a, b + 4, c, e + 2)
            box(d, a, b + 8, c, e, 8, HOLZ_H, HOLZ)
            d.rectangle([a + 4, b + 1, c - 6, e - 11], fill=(232, 222, 190), outline=(150, 136, 100))
            d.line([(a + 8, b + 4), (a + 14, e - 15), (a + 26, b + 6), (c - 12, e - 14)], fill=(70, 110, 150))
            for q in range(int(a) + 12, int(c) - 10, 12): d.line([(q, b + 2), (q, e - 12)], fill=(206, 196, 164))
            d.ellipse([c - 20, b + 2, c - 12, b + 10], outline=ROT); d.line([(c - 16, b + 1), (c - 16, b + 11)], fill=ROT)
            d.line([(a + 20, e - 13), (a + 24, b + 4)], fill=MESSING_D); d.line([(a + 28, e - 13), (a + 24, b + 4)], fill=MESSING_D)
        room.add(e, draw)
    return item


def stehpult():
    """Stehpult des Kontors mit aufgeschlagenem Hauptbuch"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "stehpult")

        def draw(d, im):
            room.shadow(a + 4, b + 14, a + 28, b + 29)
            d.rectangle([a + 5, b + 6, a + 27, b + 29], fill=HOLZ, outline=INK); d.rectangle([a + 8, b + 14, a + 24, b + 26], outline=dark(HOLZ, 0.7))
            d.polygon([(a + 3, b + 8), (a + 29, b + 8), (a + 27, b - 6), (a + 5, b - 6)], fill=HOLZ_H, outline=INK)
            d.rectangle([a + 8, b - 3, a + 24, b + 5], fill=(246, 240, 222), outline=(150, 140, 110)); d.line([(a + 16, b - 3), (a + 16, b + 5)], fill=(150, 140, 110))
            for q in (b - 1, b + 2): d.line([(a + 10, q), (a + 14, q)], fill=(90, 90, 110)); d.line([(a + 18, q), (a + 22, q)], fill=(90, 90, 110))
        room.add(b + 29, draw)
    return item


def aktenschrank(hoch=True):
    """Kontorschrank mit vielen kleinen Schubladen und Messinggriffen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 2
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "aktenschrank")

        def draw(d, im):
            t = 20 if hoch else 8
            room.shadow(a, b + 8, c, e)
            d.rectangle([a, b - t, c, e], fill=HOLZ, outline=INK); d.rectangle([a - 1, b - t - 5, c + 1, b - t + 1], fill=lite(HOLZ, 22), outline=INK)
            for v in range(int(b - t) + 4, int(e) - 6, 9):
                for q in range(int(a) + 3, int(c) - 8, 13):
                    d.rectangle([q, v, q + 10, v + 6], fill=dark(HOLZ, 0.86), outline=dark(HOLZ, 0.62)); d.rectangle([q + 3, v + 2, q + 7, v + 4], fill=MESSING)
        room.add(e, draw)
    return item


def buecherschrank():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 2
        room.spot("regal", (x + w / 2) * T, (y + h / 2) * T, "buecher")

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            d.rectangle([a, b - 22, c, e], fill=HOLZ_D, outline=INK); d.rectangle([a - 1, b - 27, c + 1, b - 21], fill=HOLZ, outline=INK)
            for v in range(int(b) - 10, int(e) - 2, 11):
                d.line([(a + 2, v), (c - 2, v)], fill=HOLZ_H, width=2); q = a + 3
                while q < c - 4:
                    cc = [(150, 60, 50), (50, 84, 130), (190, 160, 90), (60, 110, 84), (226, 220, 204), (96, 60, 96)][int(N.hash2(int(q), int(v), 31) * 6) % 6]; hh = 6 + int(N.hash2(int(q), int(v), 32) * 3)
                    d.rectangle([q, v - hh, q + 2, v - 1], fill=cc); q += 4
        room.add(e, draw)
    return item


def standuhr():
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "standuhr")

        def draw(d, im):
            room.shadow(a + 8, b + 18, a + 24, b + 29)
            d.rectangle([a + 9, b - 26, a + 23, b + 29], fill=HOLZ, outline=INK); d.rectangle([a + 7, b - 30, a + 25, b - 25], fill=lite(HOLZ, 22), outline=INK)
            d.ellipse([a + 10, b - 23, a + 22, b - 11], fill=(246, 240, 222), outline=MESSING_D); d.line([(a + 16, b - 17), (a + 16, b - 21)], fill=INK); d.line([(a + 16, b - 17), (a + 19, b - 16)], fill=INK)
            d.rectangle([a + 12, b - 7, a + 20, b + 22], fill=(60, 40, 30), outline=INK); d.line([(a + 16, b - 6), (a + 17, b + 12)], fill=MESSING); d.ellipse([a + 14, b + 10, a + 20, b + 16], fill=MESSING, outline=MESSING_D)
        room.add(b + 29, draw)
    return item


def gepaeckregal():
    """Regal mit Koffern, Hutschachteln und Reisetruhen (ein Feld tief, beliebig breit)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T, (x + w) * T - 1, (y + h) * T - 2
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "gepaeckregal")

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            d.rectangle([a, b - 18, c, e], fill=(70, 50, 36), outline=INK)
            for v in (b - 2, e - 3):
                d.line([(a + 1, v), (c - 1, v)], fill=HOLZ_H, width=2); q = a + 3; i = 0
                while q < c - 12:
                    k = int(N.hash2(int(q), int(v), 41) * 4) % 4; cc = [LEDER, (60, 84, 120), (150, 120, 70), (46, 96, 78)][int(N.hash2(int(q), int(v), 42) * 4) % 4]
                    if k == 0: d.ellipse([q, v - 11, q + 11, v - 1], fill=cc, outline=INK); d.line([(q + 1, v - 6), (q + 10, v - 6)], fill=dark(cc, 0.7)); q += 13
                    else:
                        ww = 12 + k * 2; d.rounded_rectangle([q, v - 12, q + ww, v - 1], 2, fill=cc, outline=INK); d.line([(q + 3, v - 12), (q + 3, v - 2)], fill=MESSING); d.line([(q + ww - 3, v - 12), (q + ww - 3, v - 2)], fill=MESSING); q += ww + 2
        room.add(e, draw)
    return item


def tresen(front=HOLZ, platte=(92, 62, 44), sachen=("glaeser",), hocker=None, hockerfarbe=LEDER, personal=0, rolle="bar", gitter=False, hgt=14):
    """Tresen aus dunklem Holz mit Messingstange (Feldstück, waagrecht oder senkrecht). hocker: 'n' | 's' | 'w' | 'e' = Hocker auf dieser Seite.
    sachen: Folge aus glaeser, flaschen, zapfhahn, austern, kaviar, burger, glocke, buch, schluessel, tueten, kasse. gitter: Messinggitter des Kontors."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        if hocker in ("n", "s"):
            for i in range(int(w * T / 26)): room.spot("theke", a + 14 + i * 26, b - 13 if hocker == "n" else e + 11)
        elif hocker in ("w", "e"):
            for i in range(int(h * T / 26)): room.spot("theke", a - 12 if hocker == "w" else c + 12, b + 12 + i * 26)
        for i in range(personal):
            if w >= h: room.spot("personal", a + (c - a) * (i + 0.5) / personal, b - 6 if hocker != "n" else e + 12, rolle)
            else: room.spot("personal", (a - 10) if hocker == "e" else (c + 10), b + (e - b) * (i + 0.5) / personal, rolle)

        def hock(d, sx, sy):
            d.ellipse([sx - 7, sy - 6, sx + 7, sy + 5], fill=hockerfarbe, outline=INK); d.ellipse([sx - 4, sy - 4, sx + 2, sy], fill=lite(hockerfarbe, 30)); d.line([(sx, sy + 5), (sx, sy + 9)], fill=MESSING_D, width=2)

        def draw(d, im):
            if hocker == "n":
                for i in range(int(w * T / 26)): hock(d, a + 14 + i * 26, b - 14)
            if hocker == "w":
                for i in range(int(h * T / 26)): hock(d, a - 12, b + 12 + i * 26)
            room.shadow(a, b, c, e)
            box(d, a, b + hgt, c, e, hgt, platte, front)
            for q in range(int(a) + 8, int(c), 12): d.rectangle([q - 4, e - hgt + 2, q + 4, e - 5], outline=dark(front, 0.72))
            d.line([(a + 1, e - 3), (c - 1, e - 3)], fill=MESSING, width=2)
            d.line([(a + 2, b + 2), (c - 2, b + 2)], fill=lite(platte, 40))
            n = max(1, int((c - a) / 22)) if w >= h else max(1, int((e - b - hgt) / 16))
            for i in range(n):
                qx, qy = (a + 12 + i * (c - a - 24) / max(1, n - 1) if n > 1 else (a + c) / 2, b + 6) if w >= h else ((a + c) / 2, b + 6 + i * (e - b - hgt - 12) / max(1, n - 1) if n > 1 else (b + e) / 2 - 6)
                it = sachen[i % len(sachen)]
                if it == "glaeser":
                    for k in range(3): d.rectangle([qx - 6 + k * 4, qy - 2, qx - 4 + k * 4, qy + 3], fill=(220, 240, 246), outline=(140, 170, 190))
                elif it == "flaschen":
                    for k in range(3): cc = BOTTLE[(i * 3 + k + x) % 8]; d.rectangle([qx - 6 + k * 5, qy - 6, qx - 3 + k * 5, qy + 3], fill=cc, outline=INK); d.rectangle([qx - 5 + k * 5, qy - 9, qx - 4 + k * 5, qy - 6], fill=cc)
                elif it == "zapfhahn":
                    d.rectangle([qx - 7, qy + 1, qx + 7, qy + 4], fill=MESSING, outline=MESSING_D)
                    for k in (-4, 4): d.rectangle([qx + k - 1, qy - 9, qx + k + 1, qy + 1], fill=MESSING, outline=MESSING_D); d.ellipse([qx + k - 3, qy - 12, qx + k + 3, qy - 7], fill=(30, 30, 36), outline=INK)
                elif it == "austern":
                    d.rounded_rectangle([qx - 9, qy - 3, qx + 9, qy + 5], 3, fill=(226, 240, 248), outline=(120, 150, 170))
                    for k in range(3): d.ellipse([qx - 8 + k * 6, qy - 2, qx - 3 + k * 6, qy + 3], fill=(200, 196, 184), outline=(110, 104, 96)); d.point((qx - 6 + k * 6, qy), fill=(250, 244, 226))
                    d.ellipse([qx + 4, qy + 1, qx + 8, qy + 4], fill=(250, 220, 70), outline=(170, 140, 30))
                elif it == "kaviar":
                    d.rounded_rectangle([qx - 9, qy - 3, qx + 9, qy + 5], 3, fill=(226, 240, 248), outline=(120, 150, 170))
                    for k in (-4, 4): d.ellipse([qx + k - 4, qy - 2, qx + k + 4, qy + 4], fill=(60, 110, 150), outline=INK); d.ellipse([qx + k - 2, qy - 1, qx + k + 2, qy + 2], fill=(24, 24, 30))
                elif it == "burger":
                    d.ellipse([qx - 8, qy - 3, qx + 8, qy + 5], fill=WEISS, outline=(150, 150, 150)); d.pieslice([qx - 5, qy - 6, qx + 5, qy + 4], 180, 360, fill=(214, 150, 80), outline=(140, 90, 40)); d.rectangle([qx - 5, qy - 1, qx + 5, qy], fill=(96, 150, 70)); d.rectangle([qx - 5, qy + 1, qx + 5, qy + 2], fill=(110, 60, 40))
                elif it == "glocke":
                    d.pieslice([qx - 5, qy - 5, qx + 5, qy + 5], 180, 360, fill=MESSING, outline=MESSING_D); d.rectangle([qx - 6, qy, qx + 6, qy + 2], fill=MESSING_D); d.point((qx, qy - 6), fill=INK)
                elif it == "buch":
                    d.rectangle([qx - 8, qy - 4, qx + 8, qy + 4], fill=(246, 240, 222), outline=(150, 140, 110)); d.line([(qx, qy - 4), (qx, qy + 4)], fill=(150, 140, 110)); d.line([(qx - 6, qy - 1), (qx - 2, qy - 1)], fill=(90, 90, 110)); d.line([(qx + 2, qy + 1), (qx + 6, qy + 1)], fill=(90, 90, 110))
                elif it == "schluessel":
                    for k in range(3): d.ellipse([qx - 7 + k * 5, qy - 3, qx - 4 + k * 5, qy], outline=MESSING_D); d.line([(qx - 5 + k * 5, qy), (qx - 5 + k * 5, qy + 4)], fill=MESSING_D)
                elif it == "tueten":
                    for k in range(2): d.polygon([(qx - 8 + k * 9, qy + 4), (qx - 7 + k * 9, qy - 5), (qx - 1 + k * 9, qy - 5), (qx + k * 9, qy + 4)], fill=(206, 170, 120), outline=(130, 96, 60)); d.arc([qx - 6 + k * 9, qy - 8, qx - 2 + k * 9, qy - 3], 180, 360, fill=(130, 96, 60))
                elif it == "kasse":
                    d.rectangle([qx - 7, qy - 4, qx + 7, qy + 4], fill=MESSING_D, outline=INK); d.rectangle([qx - 5, qy - 9, qx + 3, qy - 4], fill=MESSING, outline=INK); d.line([(qx + 7, qy - 2), (qx + 10, qy - 6)], fill=INK)
            if hocker == "s":
                for i in range(int(w * T / 26)): hock(d, a + 14 + i * 26, e + 11)
            if hocker == "e":
                for i in range(int(h * T / 26)): hock(d, c + 12, b + 12 + i * 26)
        room.add(e + (18 if hocker == "s" else 0), draw)
        if gitter:                    # Messinggitter über dem Tresen (Deck-Ebene): Stäbe mit Durchreiche in der Mitte
            def oben(d, im):
                d.rectangle([a + 1, b - 20, c - 1, b - 17], fill=MESSING + (255,), outline=MESSING_D + (255,))
                for q in range(int(a) + 4, int(c) - 2, 6):
                    if abs(q - (a + c) / 2) > 9 or w < 2: d.line([(q, b - 17), (q, b - 3)], fill=MESSING + (235,))
                d.rectangle([a + 1, b - 4, c - 1, b - 2], fill=MESSING_D + (255,))
            room.top(oben)
    return item


def bistro(farbe=EISEN):
    """Kleiner Tisch für zwei mit Windlicht (Terrasse, Nischen)"""
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 16
        room.spot("tisch", cx, cy); room.spot("sitz", cx - 12, cy + 2); room.spot("sitz", cx + 12, cy + 2)

        def draw(d, im):
            for dx in (-12, 12):
                d.rectangle([cx + dx - 5, cy - 4, cx + dx + 5, cy + 6], fill=HOLZ_H, outline=INK); d.rectangle([cx + dx - 5 if dx < 0 else cx + dx + 3, cy - 8, cx + dx - 3 if dx < 0 else cx + dx + 5, cy + 6], fill=farbe, outline=INK)
            room.shadow(cx - 7, cy - 4, cx + 7, cy + 8, 1)
            d.line([(cx, cy), (cx, cy + 9)], fill=farbe, width=2); d.ellipse([cx - 8, cy - 8, cx + 8, cy + 4], fill=(236, 232, 222), outline=INK)
            d.rectangle([cx - 2, cy - 7, cx + 2, cy - 1], fill=(255, 226, 150), outline=MESSING_D); d.point((cx, cy - 4), fill=(255, 120, 40))
        room.add(cy + 12, draw); room.lamp(cx, cy + 2, 30, 0.5)
    return item


def tau(farbe=ROT):
    """Absperrung aus zwei Messingpfosten und einem Tau: man geht hindurch, wenn man darf (begehbar setzen)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("kordel", (a + c) / 2, (b + e) / 2)

        def draw(d, im):
            pts = [(a + 5, b + 14), (c - 5, b + 14)] if w >= h else [(a + 16, b + 5), (a + 16, e - 5)]
            if w >= h: d.arc([a + 5, b + 6, c - 5, b + 24], 0, 180, fill=farbe, width=3)
            else: d.line(pts, fill=farbe, width=3)
            for px, py in pts:
                d.rectangle([px - 1, py - 12, px + 1, py + 6], fill=MESSING, outline=MESSING_D); d.ellipse([px - 3, py - 15, px + 3, py - 9], fill=MESSING_H, outline=MESSING_D); d.ellipse([px - 4, py + 4, px + 4, py + 9], fill=MESSING_D, outline=INK)
        room.add(e - 6, draw)
    return item


def anker():
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "anker")

        def draw(d, im):
            room.shadow(a + 6, b + 20, a + 26, b + 28, 1)
            d.line([(a + 16, b - 10), (a + 16, b + 22)], fill=EISEN, width=4); d.ellipse([a + 12, b - 16, a + 20, b - 8], outline=EISEN, width=2)
            d.line([(a + 8, b - 3), (a + 24, b - 3)], fill=EISEN, width=3); d.arc([a + 4, b + 2, a + 28, b + 26], 0, 180, fill=EISEN, width=4)
            for q in (a + 4, a + 28): d.polygon([(q - 3, b + 14), (q + 3, b + 14), (q, b + 7)], fill=EISEN)
        room.add(b + 28, draw)
    return item


def taurolle():
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 18

        def draw(d, im):
            room.shadow(cx - 11, cy - 6, cx + 11, cy + 9, 1)
            for i, r in enumerate((12, 9, 6, 3)): d.ellipse([cx - r, cy - r * 0.7 - i, cx + r, cy + r * 0.7 - i], fill=TAU if i % 2 == 0 else dark(TAU, 0.86), outline=dark(TAU, 0.62))
            d.line([(cx + 10, cy + 2), (cx + 15, cy + 9)], fill=dark(TAU, 0.7), width=2)
        room.add(cy + 10, draw)
    return item


def kofferstapel():
    """Reisetruhe mit zwei Koffern obenauf"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "koffer")

        def draw(d, im):
            room.shadow(a + 3, b + 12, a + 29, b + 29)
            box(d, a + 3, b + 18, a + 29, b + 29, 11, (112, 76, 50), LEDER)
            for q in (a + 8, a + 24): d.line([(q, b + 7), (q, b + 29)], fill=MESSING_D)
            d.rounded_rectangle([a + 6, b - 2, a + 24, b + 8], 2, fill=(60, 84, 120), outline=INK); d.rounded_rectangle([a + 10, b - 9, a + 26, b - 1], 2, fill=(46, 96, 78), outline=INK)
            d.rectangle([a + 16, b - 11, a + 20, b - 9], outline=INK)
        room.add(b + 29, draw)
    return item


# ====================== Personal, Technik, Küche ======================
def waescheschacht():
    """Einwurf des Wäscheschachts: Messingklappe in einem gemauerten Kasten, darunter der Wäschesack"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "waescheschacht")

        def draw(d, im):
            room.shadow(a + 3, b + 12, a + 29, b + 29)
            d.rectangle([a + 3, b - 20, a + 29, b + 29], fill=(206, 204, 196), outline=INK); d.rectangle([a + 2, b - 24, a + 30, b - 19], fill=(226, 224, 216), outline=INK)
            d.rectangle([a + 8, b - 12, a + 24, b + 4], fill=MESSING, outline=MESSING_D); d.rectangle([a + 10, b - 10, a + 22, b + 2], fill=(30, 28, 30)); d.rectangle([a + 13, b + 1, a + 19, b + 3], fill=MESSING_H)
            d.polygon([(a + 10, b - 10), (a + 22, b - 10), (a + 20, b - 4), (a + 12, b - 4)], fill=WEISS)
            d.ellipse([a + 8, b + 12, a + 24, b + 28], fill=WEISS, outline=(170, 170, 170)); d.arc([a + 11, b + 14, a + 21, b + 22], 200, 340, fill=(190, 190, 190))
        room.add(b + 29, draw)
    return item


def warenaufzug():
    """Warenaufzug aus dem Teillager: Edelstahlschrank mit Rolltor und Rufknopf"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "warenaufzug")

        def draw(d, im):
            room.shadow(a + 2, b + 12, a + 30, b + 30)
            d.rectangle([a + 2, b - 22, a + 30, b + 30], fill=(190, 196, 204), outline=INK); d.rectangle([a + 1, b - 26, a + 31, b - 21], fill=(214, 218, 224), outline=INK)
            d.rectangle([a + 6, b - 16, a + 26, b + 22], fill=(140, 146, 156), outline=INK)
            for v in range(int(b) - 13, int(b) + 22, 4): d.line([(a + 7, v), (a + 25, v)], fill=(110, 116, 126))
            d.polygon([(a + 13, b - 18), (a + 19, b - 18), (a + 16, b - 21)], fill=(250, 200, 60)); d.ellipse([a + 26, b - 2, a + 30, b + 2], fill=(120, 220, 160), outline=INK)
        room.add(b + 30, draw)
    return item


def waermetauscher():
    """Übergabestation der Fernwärme: zwei Kupferkessel, Rohre mit Patina, Manometer (2 Felder breit)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "waermetauscher")

        def draw(d, im):
            room.shadow(a + 3, b + 14, c - 3, e - 2)
            d.line([(a + 2, b - 14), (c - 2, b - 14)], fill=PATINA, width=4); d.line([(a + 2, b - 6), (c - 2, b - 6)], fill=KUPFER, width=4)
            for i in range(w):
                q = a + i * T
                d.rectangle([q + 5, b - 2, q + 27, e - 4], fill=KUPFER, outline=INK); d.ellipse([q + 5, b - 9, q + 27, b + 5], fill=lite(KUPFER, 30), outline=INK); d.ellipse([q + 5, e - 11, q + 27, e - 1], fill=dark(KUPFER, 0.8), outline=INK)
                d.rectangle([q + 6, b - 1, q + 9, e - 6], fill=lite(KUPFER, 50))
                d.ellipse([q + 11, b + 8, q + 21, b + 18], fill=WEISS, outline=INK); d.line([(q + 16, b + 13), (q + 19, b + 10)], fill=ROT)
                d.rectangle([q + 14, b - 16, q + 18, b - 6], fill=PATINA, outline=INK)
            d.ellipse([a + T - 4, b - 18, a + T + 4, b - 10], fill=ROT, outline=INK)
        room.add(e - 2, draw)
    return item


def schaltschrank():
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "schaltschrank")

        def draw(d, im):
            room.shadow(a + 3, b + 12, a + 29, b + 29)
            d.rectangle([a + 3, b - 20, a + 29, b + 29], fill=(96, 104, 110), outline=INK); d.rectangle([a + 6, b - 16, a + 26, b + 4], fill=(70, 78, 84), outline=INK)
            for k in range(6): d.ellipse([a + 8 + (k % 3) * 6, b - 13 + (k // 3) * 7, a + 12 + (k % 3) * 6, b - 9 + (k // 3) * 7], fill=[(120, 220, 160), (250, 200, 60), (230, 80, 70)][(k * 2 + x) % 3], outline=INK)
            d.rectangle([a + 9, b + 9, a + 23, b + 24], outline=(60, 66, 72)); d.rectangle([a + 21, b + 14, a + 23, b + 19], fill=(200, 204, 210))
        room.add(b + 29, draw)
    return item


def werkbank():
    """Werkbank mit Schraubstock, Hobel und Werkzeugwand (2 Felder breit)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 4, (x + w) * T - 1, (y + h) * T - 4
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "werkbank")

        def draw(d, im):
            room.shadow(a, b + 6, c, e + 2)
            d.rectangle([a + 2, b - 22, c - 2, b + 2], fill=(96, 70, 50), outline=INK)
            for i, q in enumerate(range(int(a) + 8, int(c) - 6, 9)):
                d.line([(q, b - 18), (q, b - 6 - (i % 3) * 3)], fill=(190, 194, 200), width=2); d.rectangle([q - 2, b - 6 - (i % 3) * 3, q + 2, b - 2], fill=[ROT, HOLZ_H, (60, 84, 120)][i % 3])
            box(d, a, b + 12, c, e, 12, HOLZ_H, HOLZ)
            d.rectangle([a + 5, b + 2, a + 15, b + 9], fill=EISEN, outline=INK); d.line([(a + 10, b + 9), (a + 10, b + 14)], fill=EISEN, width=2)
            d.rectangle([c - 20, b + 3, c - 6, b + 8], fill=(214, 170, 110), outline=INK)
        room.add(e, draw)
    return item


def abholfenster(seite="e"):
    """Abholfenster für Vorbestellungen: Durchreiche in der Wand mit Messingrahmen, Glocke und fertigen Tüten. seite = wo der Gast steht."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        gx, gy = {"e": (c + 16, (b + e) / 2), "w": (a - 16, (b + e) / 2), "n": ((a + c) / 2, b - 16), "s": ((a + c) / 2, e + 16)}[seite]
        px, py = {"e": (a - 16, (b + e) / 2), "w": (c + 16, (b + e) / 2), "n": ((a + c) / 2, e + 16), "s": ((a + c) / 2, b - 16)}[seite]
        room.spot("schalter", gx, gy, "abholung"); room.spot("personal", px, py, "ausgabe"); room.spot("schlange", gx, gy)

        def draw(d, im):
            d.rectangle([a, b + 3, c - 1, e - 3], fill=(92, 62, 44), outline=INK); d.rectangle([a + 3, b + 6, c - 4, e - 6], fill=HOLZ_H, outline=dark(HOLZ, 0.7))
            for k in range(2): d.polygon([(a + 6 + k * 11, e - 9), (a + 7 + k * 11, b + 10), (a + 14 + k * 11, b + 10), (a + 15 + k * 11, e - 9)], fill=(206, 170, 120), outline=(130, 96, 60))
            d.pieslice([a + 11, b + 5, a + 21, b + 15], 180, 360, fill=MESSING, outline=MESSING_D)
            d.rectangle([a, b, c - 1, b + 3], fill=MESSING, outline=MESSING_D); d.rectangle([a, e - 3, c - 1, e], fill=MESSING, outline=MESSING_D)
        room.add(e, draw)
        room.top(lambda d, im: (d.rectangle([a + 4, b - 12, c - 5, b - 3], fill=(40, 62, 104, 255), outline=MESSING_D + (255,)), [d.rectangle([q, b - 9, q + 3, b - 6], fill=MESSING_H + (255,)) for q in range(a + 7, c - 9, 6)]))
    return item


# ====================== Türen, Treppen, Aufzüge (Bodenfelder und Wandfelder) ======================
def tuerblatt(achse="h", farbe=HOLZ, schild=True, offen=True):
    """Zimmertür in der Trennwand: Schwelle, offen stehendes Türblatt, Messingschild. achse 'h' = man geht waagrecht hindurch (Tür in einer
    senkrechten Wand), 'v' = senkrecht. Das Feld bleibt begehbar."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            d.rectangle([a, b, c - 1, e - 1], fill=dark(farbe, 0.78))
            if achse == "h":
                for q in range(a + 4, c, 7): d.line([(q, b + 3), (q, e - 4)], fill=dark(farbe, 0.6))
                d.rectangle([a, b, c - 1, b + 3], fill=farbe, outline=INK); d.rectangle([a, e - 4, c - 1, e - 1], fill=farbe, outline=INK)
                if offen: d.rectangle([a + 3, b - 3, c - 4, b + 1], fill=lite(farbe, 26), outline=INK); _knauf(d, c - 7, b - 1)
            else:
                for q in range(b + 4, e, 7): d.line([(a + 3, q), (c - 4, q)], fill=dark(farbe, 0.6))
                d.rectangle([a, b, a + 3, e - 1], fill=farbe, outline=INK); d.rectangle([c - 4, b, c - 1, e - 1], fill=farbe, outline=INK)
                if offen: d.rectangle([a + 1, b + 2, a + 5, e - 6], fill=lite(farbe, 26), outline=INK); _knauf(d, a + 3, e - 9)
        room.add(b - 900, draw)
        if schild: room.top(lambda d, im: d.rectangle([a + 11, b - 9, a + 21, b - 3] if achse == "v" else [a + 11, b - 10, a + 21, b - 4], fill=MESSING + (255,), outline=MESSING_D + (255,)))
    return item


def kulissentuer():
    """Tür, die wie Wand aussieht: Vertäfelung mit Bücherbord läuft über das Feld, nur eine feine Fuge und ein Messingknopf verraten sie."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            d.rectangle([a, b, c - 1, e - 1], fill=inroom.CAP)
            d.rectangle([a + 3, b + 2, c - 4, e - 3], fill=(84, 60, 44), outline=(40, 30, 24))
            for v in (b + 11, b + 21):
                d.line([(a + 4, v), (c - 5, v)], fill=HOLZ_H)
                for q in range(a + 5, c - 6, 4): d.rectangle([q, v - 6, q + 2, v - 1], fill=[(150, 60, 50), (50, 84, 130), (190, 160, 90), (60, 110, 84)][(q + v) % 4])
            d.line([(a + 2, b + 1), (a + 2, e - 2)], fill=(30, 22, 18)); _knauf(d, c - 7, b + 16, 2)
        room.add(b - 900, draw)
    return item


def treppe(richtung="ab", notausgang=False):
    """Treppenlauf auf einem Türfeld in der Südwand (Wandschmuck, zwei Felder hoch malen: h = 2). richtung 'ab' = hinunter, 'auf' = hinauf."""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 1, py, px + pw - 2, py + ph - 3
        d.rectangle([a - 2, b - 2, c + 2, e + 2], fill=HOLZ_D, outline=INK)
        n = max(4, int((e - b) / 7))
        for i in range(n):
            v0 = b + i * (e - b) / n; k = i / (n - 1)
            col = tuple(int(u * (1 - 0.62 * k)) for u in (214, 196, 160)) if richtung == "ab" else tuple(int(u * (0.5 + 0.5 * k)) for u in (226, 208, 172))
            d.rectangle([a + 1, v0, c - 1, v0 + (e - b) / n - 1], fill=col); d.line([(a + 1, v0), (c - 1, v0)], fill=dark(col, 0.72))
        for q in (a, c): d.line([(q, b - 1), (q, e)], fill=MESSING, width=2)
        m = (a + c) / 2
        if richtung == "ab": d.polygon([(m - 5, b + 5), (m + 5, b + 5), (m, b + 12)], fill=WEISS, outline=INK)
        else: d.polygon([(m - 5, b + 12), (m + 5, b + 12), (m, b + 5)], fill=WEISS, outline=INK)
        if notausgang: d.rectangle([m - 9, b - 10, m + 9, b - 3], fill=(40, 150, 90), outline=INK); d.rectangle([m - 5, b - 8, m - 1, b - 5], fill=WEISS); d.polygon([(m + 2, b - 8), (m + 7, b - 6.5), (m + 2, b - 5)], fill=WEISS)
    return deco


def gitteraufzug(ziel=0):
    """Aufzugtür in der Wandfläche: Scherengitter aus Messing, darüber ein Zeiger; ziel = Zahl der Messingpunkte (Stockwerk, 0 = Erdgeschoss)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px + 3, px + pw - 3, py + ph - 3; b = py + (14 if ph > T else 4)
        d.rectangle([a - 2, b - 3, c + 2, e], fill=MESSING_D, outline=INK); d.rectangle([a, b, c, e], fill=(46, 36, 32), outline=INK)
        for q in range(int(a) + 2, int(c), 5):
            d.line([(q, b + 1), (q + 4, (b + e) / 2), (q, e - 1)], fill=MESSING); d.line([(q + 4, b + 1), (q, (b + e) / 2), (q + 4, e - 1)], fill=MESSING)
        m = (a + c) / 2
        if ziel: [d.rectangle([m - ziel * 2 + k * 4, b - 7, m - ziel * 2 + k * 4 + 2, b - 5], fill=MESSING_H) for k in range(ziel)]
        else: d.rectangle([m - 4, b - 7, m + 4, b - 5], fill=MESSING_H)
    return deco


def aufzug_seite():
    """Tür des Eigentümeraufzugs in einer Seitenwand, von oben gesehen: Messingrahmen, Kabine mit rotem Teppich"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 1, px + pw - 3, py + ph - 2
        d.rectangle([a, b, c, e], fill=MESSING_D, outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 3], fill=(122, 44, 46), outline=INK)
        d.rectangle([a + 6, b + 6, c - 6, e - 6], outline=MESSING); d.rectangle([c - 3, b + 3, c, e - 3], fill=MESSING, outline=MESSING_D)
        for q in range(int(b) + 6, int(e) - 4, 5): d.line([(c - 3, q), (c, q)], fill=MESSING_D)
        d.ellipse([a + 10, b + 10, a + 16, b + 16], fill=MESSING_H, outline=MESSING_D)
    return deco


def lastentuer():
    """Tür des Lastenaufzugs in der Wandfläche: Stahl mit Warnstreifen"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px + 1, px + pw - 1, py + ph - 3; b = py + (12 if ph > T else 3)
        d.rectangle([a, b, c, e], fill=(150, 156, 166), outline=INK); d.line([((a + c) / 2, b), ((a + c) / 2, e)], fill=INK)
        for q in range(int(a) + 2, int(c) - 4, 8): d.polygon([(q, e - 1), (q + 4, e - 1), (q + 8, e - 6), (q + 4, e - 6)], fill=(250, 200, 60))
        d.rectangle([a, b - 4, c, b], fill=(96, 104, 112), outline=INK); d.ellipse([c - 7, (b + e) / 2 - 2, c - 3, (b + e) / 2 + 2], fill=(120, 220, 160), outline=INK)
    return deco


# ====================== Wandschmuck ======================
def fenster_blick(blick="wasser", vorhang=None):
    """Sprossenfenster in der Wandfläche. blick = was vor dieser Wand wirklich liegt: 'wasser' (Kanal und Masten), 'garten' (Hecke und Bäume der
    Hofseite), 'daecher' (Kulissenhäuser) oder 'platz' (Pflaster)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 4, px + pw - 3, py + ph - (18 if ph > T else 8)
        d.rectangle([a - 1, b - 1, c + 1, e + 1], fill=HOLZ_D, outline=INK); d.rectangle([a + 1, b + 1, c - 1, e - 1], fill=(170, 200, 214))
        hz = b + (e - b) * 0.6
        if blick == "wasser":
            d.rectangle([a + 1, hz, c - 1, e - 1], fill=(84, 124, 148))
            for q in range(int(a) + 6, int(c) - 4, 11): d.line([(q, hz + 2 + (q % 3)), (q + 5, hz + 2 + (q % 3))], fill=(150, 190, 208))
            for q in range(int(a) + 9, int(c) - 5, 19): d.line([(q, b + 3), (q, hz)], fill=(60, 50, 44)); d.line([(q - 4, b + 6), (q + 4, b + 6)], fill=(60, 50, 44)); d.polygon([(q + 1, b + 7), (q + 6, hz - 2), (q + 1, hz - 2)], fill=(232, 226, 210))
        elif blick == "garten":
            for q in range(int(a) + 5, int(c) - 2, 9):
                v = hz - 5 + (q * 7) % 6; g = [(74, 118, 74), (58, 98, 64)][(q // 9) % 2]
                d.ellipse([max(a + 1, q - 7), max(b + 1, v - 6), min(c - 1, q + 7), v + 8], fill=g)
            d.rectangle([a + 1, hz + 2, c - 1, e - 1], fill=(52, 84, 56))
            for q in range(int(a) + 3, int(c) - 2, 5): d.point((q, hz + 4 + (q * 3) % max(2, int(e - hz - 5))), fill=(96, 136, 84))
        elif blick == "daecher":
            d.rectangle([a + 1, hz + 1, c - 1, e - 1], fill=(118, 66, 52))
            for q in range(int(a) + 9, int(c) - 3, 17): d.polygon([(max(a + 1, q - 9), hz + 1), (q, hz - 8), (min(c - 1, q + 9), hz + 1)], fill=(134, 76, 58), outline=(84, 46, 38)); d.rectangle([q + 3, hz - 11, q + 6, hz - 4], fill=(96, 54, 44))
            for v in range(int(hz) + 3, int(e) - 1, 4): d.line([(a + 1, v), (c - 1, v)], fill=(92, 50, 40))
        else:
            d.rectangle([a + 1, hz, c - 1, e - 1], fill=(152, 144, 130)); d.rectangle([a + 1, hz - 3, c - 1, hz], fill=(74, 110, 76))
            for q in range(int(a) + 4, int(c) - 1, 7): d.line([(q, hz + 1), (q - 2, e - 1)], fill=(120, 112, 100))
        q = a + 1
        while q < c: d.line([(q, b + 1), (q, e - 1)], fill=HOLZ_D); q += max(8, (c - a) / max(1, round((c - a) / 12)))
        d.line([(a + 1, (b + e) / 2), (c - 1, (b + e) / 2)], fill=HOLZ_D)
        d.rectangle([a - 2, e + 1, c + 2, e + 3], fill=HOLZ, outline=INK)
        if vorhang:
            for sx in (a - 2, c - 5): d.rectangle([sx, b - 2, sx + 7, e + 4], fill=vorhang, outline=dark(vorhang, 0.6)); d.line([(sx + 3, b), (sx + 3, e + 3)], fill=dark(vorhang, 0.8))
        room.lamp((a + c) / 2, py + ph + 12, 44, 0.6)
    return deco


def fenster_oben(achse="v", breit=False):
    """Fenster in einer Wand ohne sichtbare Fläche (Süd-, Ost- und Westwände), von oben: Glasstreifen im Holzrahmen quer durch die Mauerkrone.
    achse 'v' = die Wand läuft senkrecht, 'h' = waagrecht. Auf den Boden davor fällt Licht."""
    def deco(room, d, im, px, py, pw, ph):
        if achse == "v":
            m = px + pw / 2
            d.rectangle([m - 5, py + 1, m + 5, py + ph - 2], fill=HOLZ_D, outline=INK); d.rectangle([m - 3, py + 3, m + 3, py + ph - 4], fill=GLAS)
            d.line([(m - 3, py + ph / 2), (m + 3, py + ph / 2)], fill=HOLZ_D); d.line([(m - 1, py + 5), (m - 1, py + ph / 2 - 3)], fill=(236, 248, 250))
        else:
            m = py + ph / 2
            d.rectangle([px + 1, m - 5, px + pw - 2, m + 5], fill=HOLZ_D, outline=INK); d.rectangle([px + 3, m - 3, px + pw - 4, m + 3], fill=GLAS)
            d.line([(px + pw / 2, m - 3), (px + pw / 2, m + 3)], fill=HOLZ_D); d.line([(px + 5, m - 1), (px + pw / 2 - 3, m - 1)], fill=(236, 248, 250))
    return deco


def schiffsbild():
    """Ölbild eines Seglers in schwerem Goldrahmen"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 5, px + pw - 4, py + ph - (20 if ph > T else 8)
        d.rectangle([a, b, c, e], fill=MESSING, outline=INK); d.rectangle([a + 2, b + 2, c - 2, e - 2], fill=(150, 176, 186)); d.rectangle([a + 2, e - (e - b) * 0.36, c - 2, e - 2], fill=(52, 84, 104))
        m = (a + c) / 2; g = e - (e - b) * 0.36
        d.polygon([(m - 8, g - 1), (m + 8, g - 1), (m + 5, g + 3), (m - 5, g + 3)], fill=(70, 44, 30))
        d.line([(m, g - 1), (m, b + 3)], fill=(40, 30, 26)); d.polygon([(m + 1, b + 4), (m + 8, g - 3), (m + 1, g - 3)], fill=WEISS); d.polygon([(m - 1, b + 6), (m - 7, g - 3), (m - 1, g - 3)], fill=(226, 220, 204))
    return deco


def seekarte():
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 5, px + pw - 3, py + ph - (20 if ph > T else 8)
        d.rectangle([a, b, c, e], fill=HOLZ_D, outline=INK); d.rectangle([a + 2, b + 2, c - 2, e - 2], fill=(222, 232, 226))
        d.polygon([(a + 3, b + 3), (a + (c - a) * 0.45, b + 3), (a + (c - a) * 0.3, (b + e) / 2), (a + (c - a) * 0.5, e - 3), (a + 3, e - 3)], fill=(226, 208, 164), outline=(150, 130, 90))
        d.polygon([(c - 3, b + 6), (c - (c - a) * 0.25, b + 8), (c - (c - a) * 0.2, e - 6), (c - 3, e - 4)], fill=(226, 208, 164), outline=(150, 130, 90))
        for q in range(int(a) + 10, int(c) - 4, 12): d.line([(q, b + 3), (q, e - 3)], fill=(190, 206, 204))
        d.line([(a + (c - a) * 0.4, e - 6), (c - (c - a) * 0.3, b + 10)], fill=ROT)
    return deco


def schluesselbrett():
    """Schlüsselbrett der Rezeption: Fächer mit Messingschlüsseln und Briefen"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 4, px + pw - 2, py + ph - (18 if ph > T else 7)
        d.rectangle([a, b, c, e], fill=HOLZ_D, outline=INK)
        rows = max(2, int((e - b) / 9))
        for r in range(rows):
            for q in range(int(a) + 2, int(c) - 6, 8):
                v = b + 2 + r * (e - b - 3) / rows
                d.rectangle([q, v, q + 6, v + (e - b - 3) / rows - 2], fill=(60, 42, 30), outline=HOLZ)
                k = N.hash2(q, r, 51)
                if k < 0.6: d.ellipse([q + 2, v + 1, q + 4, v + 3], outline=MESSING); d.line([(q + 3, v + 3), (q + 3, v + 6)], fill=MESSING)
                elif k < 0.75: d.rectangle([q + 1, v + 2, q + 5, v + 5], fill=WEISS)
    return deco


def steuerrad():
    def deco(room, d, im, px, py, pw, ph):
        m, n = px + pw / 2, py + (ph - (14 if ph > T else 4)) / 2 + 2; r = min(pw, ph - 6) / 2 - 3
        for i in range(8):
            t = i * math.pi / 4; d.line([(m, n), (m + math.cos(t) * (r + 3), n + math.sin(t) * (r + 3))], fill=HOLZ, width=2)
        d.ellipse([m - r, n - r, m + r, n + r], outline=HOLZ_D, width=3); d.ellipse([m - 3, n - 3, m + 3, n + 3], fill=MESSING, outline=MESSING_D)
    return deco


def rettungsring():
    def deco(room, d, im, px, py, pw, ph):
        m, n = px + pw / 2, py + (ph - (14 if ph > T else 4)) / 2 + 2; r = min(pw, ph - 6) / 2 - 4
        d.ellipse([m - r, n - r, m + r, n + r], fill=WEISS, outline=INK); d.ellipse([m - r / 2, n - r / 2, m + r / 2, n + r / 2], fill=inroom.WALLS[room.wallstyle][0], outline=INK)
        for t in (0.3, 1.87, 3.44, 5.01): d.line([(m + math.cos(t) * r / 2, n + math.sin(t) * r / 2), (m + math.cos(t) * r, n + math.sin(t) * r)], fill=ROT, width=4)
    return deco


def wandlaterne():
    """Messinglaterne an der Wand"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; n = py + (ph - (14 if ph > T else 2)) * 0.42
        d.line([(m, n - 8), (m, n - 5)], fill=MESSING_D, width=2); d.rectangle([m - 4, n - 5, m + 4, n + 5], fill=(255, 226, 150), outline=MESSING_D); d.line([(m, n - 5), (m, n + 5)], fill=MESSING_D)
        d.polygon([(m - 5, n - 5), (m + 5, n - 5), (m, n - 9)], fill=MESSING, outline=MESSING_D); d.rectangle([m - 5, n + 5, m + 5, n + 7], fill=MESSING, outline=MESSING_D)
        room.lamp(m, py + ph + 10, 52, 0.8)
    return deco


def netz(x0, y0, x1, y1):
    """Fischernetz mit Glaskugeln, in eine Raumecke gehängt (Deck-Ebene, durchscheinend); Angaben in Feldern"""
    def machen(room):
        a, b, c, e = x0 * T, y0 * T - 20, x1 * T, y1 * T - 20

        def oben(d, im):
            for q in range(int(a), int(c) + 1, 9): d.line([(q, b), (q - (e - b) * 0.25, e)], fill=TAU + (150,))
            for v in range(int(b), int(e) + 1, 9): d.line([(a - (v - b) * 0.25, v), (c - (v - b) * 0.25, v)], fill=TAU + (150,))
            for i, (u, v) in enumerate(((0.2, 0.3), (0.6, 0.7), (0.85, 0.25))): d.ellipse([a + (c - a) * u - 5, b + (e - b) * v - 5, a + (c - a) * u + 5, b + (e - b) * v + 5], fill=[(96, 160, 150, 230), (200, 160, 70, 230), (90, 130, 190, 230)][i], outline=(40, 60, 60, 255))
        room.top(oben)
    return machen


def laterne(room, px, py, r=70, k=1.0):
    """Hängende Messinglaterne über einem Bodenfeld (Deck-Ebene) mit warmem Lichtkreis; Angaben in Pixeln"""
    def oben(d, im):
        a, b = px, py - 26
        d.line([(a, b - 12), (a, b - 7)], fill=MESSING_D + (255,), width=2)
        d.polygon([(a - 7, b - 6), (a + 7, b - 6), (a, b - 12)], fill=MESSING + (255,), outline=MESSING_D + (255,))
        d.rectangle([a - 6, b - 6, a + 6, b + 7], fill=(255, 222, 140, 255), outline=MESSING_D + (255,)); d.line([(a, b - 6), (a, b + 7)], fill=MESSING_D + (255,)); d.line([(a - 6, b), (a + 6, b)], fill=MESSING_D + (255,))
        d.rectangle([a - 7, b + 7, a + 7, b + 9], fill=MESSING + (255,), outline=MESSING_D + (255,)); d.ellipse([a - 2, b - 3, a + 2, b + 3], fill=(255, 250, 220, 255))
    room.top(oben); room.lamp(px, py + 6, r, k)


def blumenkasten(achse="v"):
    """Blumenkasten auf dem Geländer (Wandschmuck auf einem Geländerfeld)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = (px + 9, py + 2, px + pw - 9, py + ph - 3) if achse == "v" else (px + 2, py + 9, px + pw - 3, py + ph - 9)
        d.rectangle([a, b, c, e], fill=(96, 66, 46), outline=INK)
        for i in range(6):
            u, v = a + 3 + (i * 7) % max(4, int(c - a - 5)), b + 3 + (i * 11) % max(4, int(e - b - 5))
            d.ellipse([u - 4, v - 4, u + 4, v + 4], fill=(70, 130, 70)); d.ellipse([u - 2, v - 2, u + 2, v + 2], fill=[ROT, (240, 200, 70), WEISS, (226, 110, 140)][i % 4])
    return deco


# ====================== Musterblatt ======================
if __name__ == "__main__":
    from inroom import Plan
    p = Plan(26, 17)
    p.north(0, 25, 0)
    p.exit(12)
    r = Haus("Muster", str(p), floor="hh-kajuete", wall="hh-hafen")
    for i, k in enumerate(("hh-kontor", "hh-deck", "hh-laeufer", "hh-salon", "hh-stein")):
        for y in range(12, 15):
            for x in range(1 + i * 5, 5 + i * 5): r.kind[y][x] = k
    stell = lambda fn, x, y, w=1, h=1: fn(r, x, y, w, h)
    stell(bett("n"), 1, 3, 2, 2); stell(bett("w", ROT), 4, 3, 2, 2); stell(bett("e", GRUEN), 7, 3, 2, 2); stell(bett("s"), 10, 3, 2, 2); stell(bett("n"), 13, 3, 1, 2)
    stell(koje(), 15, 3, 1, 2); stell(koje(MARINE), 17, 4, 2, 1); stell(schrank(), 20, 3); stell(schrank(), 22, 3, 2, 1)
    stell(seekiste(), 1, 6); stell(schreibtisch(), 3, 6); stell(waschtisch(), 5, 6); stell(wanne(), 7, 6, 2, 1); stell(wanne(), 10, 6, 1, 2); stell(dusche(), 12, 6); stell(ofen(), 14, 6)
    stell(fass(2), 16, 6); stell(vitrine("schiff"), 18, 6); stell(vitrine("sextant"), 19, 6); stell(vitrine("flasche"), 20, 6); stell(globus(), 22, 6); stell(standuhr(), 24, 6)
    stell(kartentisch(), 1, 9, 2, 1); stell(stehpult(), 4, 9); stell(aktenschrank(), 6, 9); stell(buecherschrank(), 7, 9); stell(gepaeckregal(), 9, 9, 3, 1)
    stell(tresen(sachen=("zapfhahn", "austern", "kaviar", "burger", "flaschen", "glaeser"), hocker="s", personal=1), 13, 9, 6, 1)
    stell(tresen(sachen=("buch", "glocke", "schluessel"), gitter=True), 20, 9, 3, 1); stell(bistro(), 24, 9)
    stell(tau(), 1, 11, 2, 1); stell(anker(), 4, 11); stell(taurolle(), 5, 11); stell(kofferstapel(), 6, 11); stell(waescheschacht(), 8, 11); stell(warenaufzug(), 9, 11)
    stell(waermetauscher(), 11, 11, 2, 1); stell(schaltschrank(), 14, 11); stell(werkbank(), 15, 11, 2, 1); stell(abholfenster("s"), 18, 11); stell(tuerblatt("h"), 20, 11); stell(tuerblatt("v"), 21, 11); stell(kulissentuer(), 22, 11)
    stell(tresen(sachen=("glaeser", "flaschen"), hocker="e"), 24, 12, 1, 3)
    for i, fn in enumerate((fenster_blick(), fenster_blick("garten", ROT), schiffsbild(), seekarte(), schluesselbrett(), steuerrad(), rettungsring(), wandlaterne(), gitteraufzug(0), gitteraufzug(3), lastentuer())):
        r.wallart.append((fn, 1 + i * 2, 1, 2 if i < 5 else 1, 2, {}))
    for i, fn in enumerate((treppe("ab"), treppe("auf"), treppe("ab", True), aufzug_seite(), fenster_oben("v"), fenster_oben("h"), blumenkasten("v"), blumenkasten("h"))):
        r.wallart.append((fn, 2 + i * 2, 16, 1, 1, {}))
    netz(22, 12, 25, 15)(r); laterne(r, 10.5 * T, 13.5 * T)
    base, top = r.render()
    Image.alpha_composite(base, top).convert("RGB").save(sys.argv[1])
    print("Musterblatt ->", sys.argv[1])
