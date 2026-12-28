"""Bausteine des Bereichs „rand“: Bäume mit eigener Krone, Zaun, Fahrzeuge, Einlass, Wartedächer, Schilder mit Zeichen. Nur v_rand*.py benutzt sie.
Schnittstelle wie k_*: fn(base, top, x, y, …) in ganzen Bildpixeln, (x, y) = Fuß. Fahrzeuge im Maßstab der Karte (25 Pixel je Meter), Möbel im Maßstab der Figuren (16).
Alles wird einmal auf ein eigenes Blatt gezeichnet und eingesetzt: gleicher Aufruf, gleiches Bild, keine Naht."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import k_wald as KW, k_bau as KU
from k_grund import _l

N = KW.N
INK, SCHATTEN = (30, 26, 28), (22, 26, 46)
STAHL, KUPFER, MESSING, PATINA = _l("AEB5B9", "82898E", "5C6368", "3C4246", "24282B"), KU.KUPFER, KU.MESSING, KU.D["patina"]
ZIEGEL, STEIN, HOLZ = KU.T["backstein"], KU.T["kalk"], KU.T["block"]
GLAS = _l("E4F4F6", "A9D2DC", "6FA3B4", "47727F", "2C4A56")


def dunkel(c, f): return tuple(int(v * f) for v in c[:3])
def hell(c, a): return tuple(min(255, int(v + (255 - v) * a)) for v in c[:3])


def neu(w, h):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)


def setz(bild, im, x, y, ax=0, ay=0): KW._rand(bild, im, int(x) - ax, int(y) - ay)


def schatten(base, punkte, a=88):
    """Schlagschatten als Vieleck (Bildpixel): dunkler Schleier, harte Kante"""
    x0, y0 = min(p[0] for p in punkte), min(p[1] for p in punkte); w, h = max(p[0] for p in punkte) - x0 + 1, max(p[1] for p in punkte) - y0 + 1
    if x0 > base.width or y0 > base.height or x0 + w < 0 or y0 + h < 0: return
    im, d = neu(w, h); d.polygon([(p[0] - x0, p[1] - y0) for p in punkte], fill=SCHATTEN + (a,)); setz(base, im, x0, y0)


def schattig(im, a=88):
    """Schattenblatt zu einem Bild: dieselbe Form, ganz dunkel und durchscheinend"""
    m = np.asarray(im)[..., 3] > 0; q = np.zeros(m.shape + (4,), np.uint8); q[m] = SCHATTEN + (a,); return Image.fromarray(q)


def rand(im, farbe=INK):
    """1 Pixel dunkle Kante innen am Umriss"""
    a = np.array(im); m = a[..., 3] > 0; a[m & ~ndi.binary_erosion(m), :3] = farbe; return Image.fromarray(a)


def quader(d, x0, y0, x1, y1, h, dach, wand, kante=INK):
    """Kasten von schräg oben: Grundriss x0…x1, y0…y1, h Pixel hoch; Dach hell, Wand nach Süden"""
    d.rectangle([x0, y1 - h, x1, y1], fill=wand, outline=kante); d.rectangle([x0, y0 - h, x1, y1 - h], fill=dach, outline=kante); d.line([(x0 + 1, y0 - h + 1), (x1 - 1, y0 - h + 1)], fill=hell(dach, .4))


# ---------------------------------------------------------------- Bäume
LAUB = dict(frisch=_l("9ADB74", "6CC458", "48A247", "2F7E3A", "1C5629"), satt=_l("76C462", "50A34E", "378541", "256735", "164829"), oliv=_l("CBD676", "ABBB56", "8A9F42", "697C31", "485820"),
            tief=_l("579F5C", "3C8449", "2A6A3C", "1D5030", "123724"), tanne=_l("5A967A", "3C775F", "285B49", "1A4437", "102F28"), rost=_l("E0B060", "C48E44", "A06E34", "785028", "50361C"))
DICHT = (("satt", 5), ("frisch", 5), ("tief", 5), ("oliv", 4), ("tanne", 5))


@functools.lru_cache(None)
def krone(art, R, v):
    """Krone von oben: Laub aus runden Ballen, Licht von links oben; Nadelbaum als Stern mit Astkränzen"""
    n = 2 * R + 6; Y, X = np.mgrid[0:n, 0:n].astype(np.float32); X -= n / 2 - .5; Y -= n / 2 - .5; rng = N.rnd(v * 131 + R * 7 + len(art)); L = np.array(LAUB[art], np.uint8); gx, gy = np.mgrid[0:n, 0:n]; rau = N.hash2(gx // 2, gy // 2, v * 17 + 5) - .5
    if art == "tanne":
        w = np.arctan2(Y, X) + rng.random() * 6.28; q = np.hypot(X, Y) / R; z = 13 + int(rng.integers(0, 4)); f = np.abs(np.cos(w * z / 2)); f2 = np.abs(np.cos(w * (z + 6) / 2 + 1)); ring = q * 3.6; m = (q < .70 + .30 * f) | ((q < .86) & (f2 > .8)); t = (X + Y) / (1.41 * R)
        st = np.rint(1.0 + 1.9 * (ring % 1.0) + 1.5 * t + rau * 1.6 + .9 * (np.where(np.floor(ring) % 2 == 0, f, f2) < .45)); st[q < .10] = 0
    else:
        H = np.full((n, n), -99.0, np.float32); k = 7 + int(rng.integers(0, 3)); lappen = [(0.0, 0.0, .62, .34)] + [(math.cos(6.283 * (j + rng.random() * .5) / k) * (.46 + rng.random() * .12), math.sin(6.283 * (j + rng.random() * .5) / k) * (.46 + rng.random() * .12), .36 + rng.random() * .11, 0.0) for j in range(k)]
        lappen += [(-.16 + rng.random() * .2, -.20 + rng.random() * .2, .30, .42), (.12 * rng.random(), -.05, .26, .46)]
        for a, b, r, z in lappen: d2 = (X - a * R) ** 2 + (Y - b * R) ** 2; ku = d2 < (r * R) ** 2; H[ku] = np.maximum(H[ku], z * R + np.sqrt((r * R) ** 2 - d2[ku]))
        m = H > -90; H[~m] = 0; gy_, gx_ = np.gradient(H); li = np.clip((gx_ + gy_) * .62, -1.6, 2.2); st = np.rint(1.85 - li * 1.15 + (X + Y) / (1.41 * R) * 1.15 + rau * 1.25 - (H > .82 * R) * .5)
    st = np.clip(st, 0, 4).astype(int); a = np.zeros((n, n, 4), np.uint8); a[..., :3] = L[st]; a[m, 3] = 255; e = m & ~ndi.binary_erosion(m); a[e, :3] = dunkel(tuple(L[4]), .72); return Image.fromarray(a)


@functools.lru_cache(None)
def _kronenschatten(art, R, v): return schattig(krone(art, R, v), 96)


def baum(base, top, x, y, art="satt", R=44, v=0, oben=True, stamm=True):
    """Fuß bei (x, y). oben: Krone in top (dann mit Stamm in base), sonst alles in base"""
    x, y = int(x), int(y); k = krone(art, R, v); hub = R // 3 if stamm else 0; c = R + 3; dx, dy = int(R * .30), int(R * .24) + hub // 2
    if x + R + 40 < 0 or y + R + 40 < 0 or x - R - 10 > base.width or y - R - hub - 10 > base.height: return
    s = _kronenschatten(art, R, v); setz(base, s, x + dx, y + dy, c, c)
    if oben:                                                                      # der Schatten fällt auch auf die Kronen darunter, nicht ins Leere
        X, Y = x + dx - c, y + dy - c; x0, y0, x1, y1 = max(0, X), max(0, Y), min(top.width, X + s.width), min(top.height, Y + s.height)
        if x1 > x0 and y1 > y0:
            q = np.array(top.crop((x0, y0, x1, y1))); m = (q[..., 3] > 0) & (np.asarray(s)[y0 - Y:y1 - Y, x0 - X:x1 - X, 3] > 0)
            if m.any(): q[m, :3] = (q[m, :3] * (1 - 96 / 255) + np.array(SCHATTEN) * (96 / 255)).astype(np.uint8); top.paste(Image.fromarray(q), (x0, y0))
        if stamm: d = ImageDraw.Draw(base); d.ellipse([x - 7, y - 5, x + 7, y + 5], fill=HOLZ[4]); d.rectangle([x - 4, y - 12, x + 4, y + 1], fill=HOLZ[3]); d.line([(x - 4, y - 12), (x - 4, y)], fill=HOLZ[1])
    setz(top if oben else base, k, x, y - hub, c, c)


# ---------------------------------------------------------------- Zaun 2,80 m
def zaunfeld(d, a, b, hoch=34):
    """ein Feld Stabgitterzaun von Pfosten a nach Pfosten b (Bildpixel): Sockel, Stäbe, Sensorkabel, Übersteigschutz"""
    (ax, ay), (bx, by) = a, b; n = max(1, int(max(abs(bx - ax), abs(by - ay)) // 5))
    for i in range(1, n):
        x, y = ax + (bx - ax) * i // n, ay + (by - ay) * i // n; d.line([(x, y - hoch + 4), (x, y - 2)], fill=(96, 122, 112))
    for h, f in ((3, (190, 188, 178)), (2, (138, 136, 128)), (12, (78, 104, 94)), (22, (78, 104, 94)), (hoch - 4, (170, 194, 182)), (hoch - 9, (240, 140, 50))): d.line([(ax, ay - h), (bx, by - h)], fill=f, width=2 if h < 4 else 1)
    d.line([(ax, ay - hoch - 2), (bx, by - hoch - 2)], fill=(222, 230, 226))


def pfosten(d, x, y, hoch=34, kopf=None):
    d.rectangle([x - 2, y - hoch - 3, x + 2, y + 1], fill=(88, 116, 106), outline=INK); d.line([(x - 1, y - hoch - 2), (x - 1, y)], fill=(190, 212, 202))
    if kopf: d.rectangle([x - 5, y - hoch - 12, x + 5, y - hoch - 4], fill=(226, 230, 230), outline=INK); d.rectangle([x + 1, y - hoch - 10, x + 4, y - hoch - 6], fill=(30, 40, 54)); d.point((x - 3, y - hoch - 6), fill=kopf)


# ---------------------------------------------------------------- Fahrzeuge (nach rechts gezeichnet, dann gedreht)
def _dreh(im, richtung): return {0: im, 90: im.transpose(Image.ROTATE_270), 180: im.transpose(Image.ROTATE_180), 270: im.transpose(Image.ROTATE_90)}[richtung]


def _wagen(L, B, farbe, kabine, ecke=7):
    """Rumpf mit Rädern und Kabine (Länge kabine) vorn rechts -> Bild, Stift, Kasten"""
    im, d = neu(L + 10, B + 12); x0, y0, x1, y1 = 5, 6, 4 + L, 5 + B
    for q in (x0 + int(L * .14), x0 + int(L * .24), x1 - int(kabine * .55)):
        d.rectangle([q, y0 - 3, q + 20, y1 + 3], fill=(34, 36, 42), outline=(18, 18, 22))
    d.rounded_rectangle([x0, y0, x1, y1], ecke, fill=farbe, outline=INK); d.line([(x0 + 5, y0 + 2), (x1 - 8, y0 + 2)], fill=hell(farbe, .5), width=2); d.line([(x0 + 5, y1 - 2), (x1 - 8, y1 - 2)], fill=dunkel(farbe, .68), width=3)
    k = x1 - kabine; d.polygon([(x1 - 11, y0 + 4), (x1 - 3, y0 + 9), (x1 - 3, y1 - 9), (x1 - 11, y1 - 4)], fill=GLAS[3], outline=INK); d.line([(x1 - 9, y0 + 9), (x1 - 5, y0 + 20)], fill=GLAS[0], width=2); d.line([(k, y0 + 1), (k, y1 - 1)], fill=dunkel(farbe, .55), width=2)
    for y in (y0 - 5, y1 + 1): d.rectangle([x1 - 20, y, x1 - 15, y + 5], fill=dunkel(farbe, .8), outline=INK)
    for y in (y0 + 3, y1 - 9): d.rectangle([x1 - 2, y, x1, y + 6], fill=(255, 248, 214)); d.rectangle([x0, y, x0 + 2, y + 6], fill=(206, 40, 36))
    return im, d, (x0, y0, x1, y1, k)


@functools.lru_cache(None)
def wagen(art, richtung=0):
    if art == "loeschzug":
        im, d, (a, b, c, e, k) = _wagen(214, 64, (200, 36, 32), 52); d.rectangle([a + 6, b + 6, k - 6, e - 6], fill=(214, 60, 50), outline=(120, 20, 20)); d.rectangle([a + 6, e - 16, k - 6, e - 12], fill=(246, 244, 236)); d.rectangle([a + 6, b + 10, k - 6, b + 13], fill=(246, 210, 60))
        d.rectangle([a + 14, b + 20, k + 26, b + 38], fill=(186, 192, 198), outline=INK)
        for q in range(a + 18, k + 24, 9): d.line([(q, b + 21), (q, b + 37)], fill=(92, 98, 106), width=2)
        d.line([(a + 14, b + 22), (k + 26, b + 22)], fill=(236, 240, 242)); d.ellipse([a + 18, b + 40, a + 34, b + 47], fill=(222, 200, 150), outline=INK); d.rectangle([a + 60, b + 41, a + 96, b + 47], fill=(90, 96, 104), outline=INK)
        for y in (b + 7, e - 17): d.rectangle([c - 34, y, c - 24, y + 10], fill=(60, 120, 240), outline=INK); d.line([(c - 32, y + 2), (c - 27, y + 2)], fill=(190, 220, 255))
    elif art == "rettung":
        im, d, (a, b, c, e, k) = _wagen(152, 58, (248, 248, 244), 42); d.rectangle([a + 4, b + 5, k - 2, b + 11], fill=(240, 96, 40)); d.rectangle([a + 4, e - 11, k - 2, e - 5], fill=(240, 96, 40))
        for q in range(a + 6, k - 6, 16): d.rectangle([q, b + 5, q + 7, b + 11], fill=(238, 232, 60)); d.rectangle([q, e - 11, q + 7, e - 5], fill=(238, 232, 60))
        m = (a + k) // 2; o = (b + e) // 2; d.rectangle([m - 16, o - 5, m + 16, o + 5], fill=(30, 140, 84)); d.rectangle([m - 5, o - 16, m + 5, o + 16], fill=(30, 140, 84)); d.rectangle([a + 8, o - 8, a + 22, o + 8], fill=(206, 212, 214), outline=(140, 146, 150))
        for y in (b + 8, e - 17): d.rectangle([k + 4, y, k + 13, y + 9], fill=(60, 120, 240), outline=INK)
        d.rectangle([a + 3, b + 14, a + 7, b + 22], fill=(60, 120, 240)); d.rectangle([a + 3, e - 22, a + 7, e - 14], fill=(60, 120, 240))
    elif art.startswith("lkw"):
        f = {"lkw": (236, 238, 238), "lkw-blau": (60, 104, 160), "lkw-gruen": (70, 128, 92), "lkw-rot": (176, 66, 54)}[art]; im, d, (a, b, c, e, k) = _wagen(330, 64, (222, 226, 226), 56); d.rectangle([a, b - 1, k - 14, e + 1], fill=f, outline=INK); d.rectangle([k - 13, b + 6, k + 2, e - 6], fill=(70, 76, 82), outline=INK)
        d.line([(a + 2, b + 2), (k - 16, b + 2)], fill=hell(f, .5), width=2); d.rectangle([a + 2, e - 4, k - 16, e - 1], fill=dunkel(f, .66))
        for q in range(a + 14, k - 20, 22): d.line([(q, b + 5), (q, e - 6)], fill=dunkel(f, .86)); d.line([(q + 1, b + 5), (q + 1, e - 6)], fill=hell(f, .25))
        d.rectangle([k - 34, b + 14, k - 18, e - 14], fill=(200, 206, 208), outline=INK); d.line([(k - 30, b + 18), (k - 30, e - 18)], fill=(120, 126, 130)); d.line([(k - 25, b + 18), (k - 25, e - 18)], fill=(120, 126, 130)); d.rectangle([k + 12, b + 12, k + 34, e - 12], fill=(236, 240, 240), outline=(150, 156, 160))
    elif art.startswith("bus"):
        f = {"bus": (40, 104, 184), "bus-blau": (40, 104, 184), "bus-tuerkis": (30, 148, 150)}[art]; im, d, (a, b, c, e, k) = _wagen(300, 66, f, 40, 9); d.rectangle([a + 10, b + 10, c - 20, e - 10], fill=hell(f, .14), outline=dunkel(f, .8))
        for q in range(a + 26, c - 60, 82): d.rectangle([q, b + 18, q + 40, e - 18], fill=(222, 228, 230), outline=INK); [d.line([(q + v, b + 22), (q + v, e - 22)], fill=(150, 158, 164)) for v in range(5, 40, 5)]
        d.rectangle([c - 62, b + 22, c - 40, e - 22], fill=GLAS[2], outline=INK); d.line([(c - 58, e - 28), (c - 46, b + 26)], fill=GLAS[0], width=2); d.line([(a + 12, b + 13), (c - 24, b + 13)], fill=hell(f, .55)); d.rectangle([c - 10, b + 14, c - 5, e - 14], fill=(24, 28, 34)); d.rectangle([c - 9, b + 22, c - 6, e - 22], fill=(250, 170, 40))
    elif art.startswith("kasten"):
        f = {"kasten": (240, 242, 242), "kasten-gruen": (62, 120, 92), "kasten-grau": (120, 128, 136)}[art]; im, d, (a, b, c, e, k) = _wagen(140, 52, f, 40); d.rectangle([a + 6, b + 6, k - 4, e - 6], fill=hell(f, .1), outline=dunkel(f, .78))
        for q in range(a + 18, k - 6, 20): d.line([(q, b + 8), (q, e - 8)], fill=dunkel(f, .86))
        d.rectangle([a + 12, b + 12, k - 14, b + 18], fill=(176, 146, 100), outline=INK); d.line([(a + 12, e - 14), (k - 14, e - 14)], fill=(150, 156, 160), width=3)
    elif art == "streife":                                                        # Elektro-Patrouillenwagen
        im, d, (a, b, c, e, k) = _wagen(82, 38, (244, 246, 246), 30, 8); d.rectangle([a + 5, b + 5, k + 8, e - 5], fill=(36, 60, 118), outline=INK); [d.line([(q, b + 6), (q, e - 6)], fill=(70, 100, 166)) for q in range(a + 12, k + 8, 8)]; d.line([(a + 6, (b + e) // 2), (k + 7, (b + e) // 2)], fill=(70, 100, 166)); d.rectangle([k + 10, b + 12, k + 14, e - 12], fill=(250, 170, 40), outline=INK)
    elif art == "stapler":
        im, d = neu(96, 52); d.rectangle([52, 14, 92, 18], fill=(90, 96, 102), outline=INK); d.rectangle([52, 32, 92, 36], fill=(90, 96, 102), outline=INK); d.rectangle([6, 8, 14, 44], fill=(34, 36, 42)); d.rectangle([38, 6, 50, 46], fill=(34, 36, 42)); d.rounded_rectangle([3, 11, 52, 41], 6, fill=(240, 176, 36), outline=INK); d.rectangle([17, 14, 42, 38], fill=(52, 58, 64), outline=INK); d.rectangle([21, 17, 38, 35], fill=(96, 104, 110)); d.rectangle([49, 9, 54, 43], fill=(60, 64, 70), outline=INK)
        for q in (24, 30, 36): d.line([(q, 15), (q, 37)], fill=(30, 34, 38))
    else: raise KeyError(art)
    return _dreh(im, richtung)


@functools.lru_cache(None)
def _wagenschatten(art, richtung): return schattig(wagen(art, richtung), 96)


def fahrzeug(base, top, x, y, art, richtung=0):
    im = wagen(art, richtung); c = (im.width // 2, im.height // 2); setz(base, _wagenschatten(art, richtung), x + 9, y + 7, *c); setz(base, im, x, y, *c)


@functools.lru_cache(None)
def _radbild(R, met, z):
    im, d = neu(2 * R + 14, 2 * R + 14); KU._ring(d, R + 6, R + 6, R, list(met), z); return im


def rad(bild, x, y, R, met, z): setz(bild, _radbild(int(R), tuple(met), z), x, y, int(R) + 6, int(R) + 6)


# ---------------------------------------------------------------- Zeichen (statt Schrift)
def zeichen(d, x, y, art, f=(250, 248, 238), g=1.0, h=None):
    """kleine Bildzeichen, Mitte (x, y), rund 24 Pixel groß (g = Maßstab). h = Farbe der Löcher"""
    p = lambda *l: [(x + int(round(a * g)), y + int(round(b * g))) for a, b in l]; r = lambda a, b, c, e, **k: d.rectangle(p((a, b), (c, e)), **k); o = lambda a, b, c, e, **k: d.ellipse(p((a, b), (c, e)), **k); h = h or (40, 40, 44); w = max(1, int(round(2 * g)))
    if art == "karte": d.polygon(p((-12, -6), (12, -6), (12, -2), (10, 0), (12, 2), (12, 6), (-12, 6), (-12, 2), (-10, 0), (-12, -2)), fill=f); [r(4, v, 5, v + 1, fill=h) for v in (-4, -1, 2)]; r(-8, -3, 0, -2, fill=h); r(-8, 1, -2, 2, fill=h)
    elif art == "bett": r(-12, -7, -10, 7, fill=f); r(-12, 1, 12, 4, fill=f); r(10, 1, 12, 7, fill=f); r(-3, -4, 11, 0, fill=f); o(-9, -5, -4, 0, fill=f)
    elif art == "krone": d.polygon(p((-11, 7), (-12, -5), (-6, 0), (0, -9), (6, 0), (12, -5), (11, 7)), fill=f); r(-11, 4, 11, 5, fill=h); [o(a - 1, b - 2, a + 1, b, fill=f) for a, b in ((-12, -5), (0, -9), (12, -5))]
    elif art == "kreuz": r(-4, -11, 4, 11, fill=f); r(-11, -4, 11, 4, fill=f)
    elif art == "info": o(-4, -11, 3, -5, fill=f); r(-3, -2, 3, 11, fill=f); r(-6, -2, -2, 0, fill=f); r(-7, 9, 6, 11, fill=f)
    elif art == "zahnrad": [d.polygon(p(*[(math.cos(w_ + q) * R_, math.sin(w_ + q) * R_) for q, R_ in ((-.22, 8), (-.14, 12), (.14, 12), (.22, 8))]), fill=f) for w_ in [math.pi * i / 4 for i in range(8)]]; o(-9, -9, 9, 9, fill=f); o(-3, -3, 3, 3, fill=h)
    elif art == "anker": r(-1, -8, 1, 9, fill=f); o(-4, -13, 4, -6, outline=f, width=w); r(-6, -4, 6, -2, fill=f); d.arc(p((-10, -8), (10, 10)), 20, 160, fill=f, width=max(2, int(3 * g))); d.polygon(p((-12, 2), (-6, 3), (-11, 8)), fill=f); d.polygon(p((12, 2), (6, 3), (11, 8)), fill=f)
    elif art == "blatt": d.polygon(p((-10, 10), (-9, -2), (-3, -9), (11, -11), (9, 2), (3, 8), (-6, 8)), fill=f); d.line(p((-11, 11), (6, -6)), fill=h, width=w); d.line(p((-3, 3), (-4, -4)), fill=h, width=w); d.line(p((1, -1), (6, 1)), fill=h, width=w)
    elif art == "flocke":
        for i in range(3): c, s = math.cos(math.pi * i / 3 + .52) * 12, math.sin(math.pi * i / 3 + .52) * 12; d.line(p((-c, -s), (c, s)), fill=f, width=w); [d.line(p((c * v * .55, s * v * .55), (c * v * .85 - s * u * .3, s * v * .85 + c * u * .3)), fill=f, width=w) for v in (-1, 1) for u in (-1, 1)]
    elif art == "sammeln":
        for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): d.line(p((a * 13, b * 13), (a * 7, b * 7)), fill=f, width=max(2, int(3 * g))); d.polygon(p((a * 5, b * 5), (a * 10, b * 5), (a * 5, b * 10)), fill=f)
        for a in (-4, 0, 4): o(a - 1, -5 + abs(a) // 4, a + 1, -2 + abs(a) // 4, fill=f); r(a - 1, -1, a + 1, 4, fill=f)
    elif art == "laden": d.polygon(p((3, -12), (-7, 2), (-1, 2), (-4, 12), (7, -3), (1, -3)), fill=f)
    elif art == "p": r(-7, -11, -3, 11, fill=f); d.rectangle(p((-7, -11), (3, -8)), fill=f); d.rectangle(p((-7, -1), (3, 2)), fill=f); d.pieslice(p((-3, -11), (9, 2)), -90, 90, fill=f); d.pieslice(p((-1, -8), (5, -1)), -90, 90, fill=h); r(-3, -8, 1, -1, fill=h)
    elif art == "h": r(-8, -10, -4, 10, fill=f); r(4, -10, 8, 10, fill=f); r(-8, -2, 8, 2, fill=f)
    elif art == "bus": d.rounded_rectangle(p((-11, -9), (11, 7)), 2, fill=f); r(-9, -7, 9, -1, fill=h); r(-1, -7, 0, -1, fill=f); o(-8, 4, -3, 10, fill=f); o(3, 4, 8, 10, fill=f)
    elif art == "rad": o(-12, 0, -2, 10, outline=f, width=w); o(2, 0, 12, 10, outline=f, width=w); d.line(p((-7, 5), (-3, -4), (5, -4), (7, 5)), fill=f, width=w); d.line(p((-3, -4), (0, 5), (5, -4)), fill=f, width=w); d.line(p((5, -4), (4, -8), (8, -8)), fill=f, width=w)
    elif art == "pfeil": d.polygon(p((-3, 12), (-3, -2), (-8, -2), (0, -13), (8, -2), (3, -2), (3, 12)), fill=f)
    elif art == "rolli": o(-9, -3, 7, 13, outline=f, width=max(2, int(3 * g))); o(-4, -14, 1, -9, fill=f); d.line(p((-2, -8), (-2, 2), (7, 2), (11, 10)), fill=f, width=max(2, int(3 * g)))
    elif art == "familie": [(o(a - 3, b - 5, a + 3, b, fill=f), r(a - 3, b + 1, a + 3, b + 9, fill=f)) for a, b in ((-7, -4), (7, -4), (0, 2))]
    elif art == "koffer": d.rounded_rectangle(p((-11, -5), (11, 9)), 2, fill=f); d.arc(p((-5, -11), (5, -1)), 180, 360, fill=f, width=w); r(-11, 1, 11, 2, fill=h)
    elif art == "wagen": d.polygon(p((-11, -4), (8, -4), (5, 5), (-8, 5)), fill=f); o(-8, 5, -3, 10, fill=f); o(1, 5, 6, 10, fill=f); d.line(p((8, -4), (13, -10)), fill=f, width=w)
    else: raise KeyError(art)


def schild(base, top, x, y, art, farbe=(36, 92, 156), hoch=62, form="tafel", g=.8):
    """Schild auf einem Pfosten: Fuß in base, Tafel in top"""
    d = ImageDraw.Draw(base); schatten(base, [(x, y), (x + 4, y + 1), (x + hoch // 2 + 8, y + hoch // 4 + 3), (x + hoch // 2, y + hoch // 4)], 70); d.ellipse([x - 5, y - 3, x + 5, y + 3], fill=STAHL[2], outline=INK); d.rectangle([x - 2, y - 22, x + 2, y], fill=STAHL[1], outline=INK)
    im, d = neu(56, hoch + 24); u = hoch + 22; d.rectangle([26, 18, 30, u - 22], fill=STAHL[1], outline=INK); d.line([(27, 20), (27, u - 23)], fill=STAHL[0])
    if form == "rund": d.ellipse([12, 2, 44, 34], fill=(250, 210, 50), outline=INK); d.ellipse([15, 5, 41, 31], outline=farbe, width=3); zeichen(d, 28, 18, art, farbe, g * .8, (250, 210, 50))
    elif form == "dreieck": d.polygon([(28, 32), (10, 4), (46, 4)], fill=(206, 44, 38), outline=INK); d.polygon([(28, 25), (17, 8), (39, 8)], fill=(250, 250, 246))
    elif form == "raute": d.polygon([(28, 0), (45, 17), (28, 34), (11, 17)], fill=(250, 250, 246), outline=INK); d.polygon([(28, 5), (40, 17), (28, 29), (16, 17)], fill=(250, 200, 40))
    else: d.rounded_rectangle([11, 1, 45, 35], 3, fill=farbe, outline=INK); d.rounded_rectangle([13, 3, 43, 33], 2, outline=(244, 246, 246)); zeichen(d, 28, 18, art, (250, 250, 246), g, farbe)
    setz(top, im, x, y, 28, u)


def mast(base, top, x, y, hoch=150, koepfe=2):
    """hoher Lichtmast des Parkplatzes: Sockel in base, Mast und Leuchten in top"""
    d = ImageDraw.Draw(base); schatten(base, [(x, y - 2), (x + hoch // 2, y + hoch // 4 - 2), (x + hoch // 2, y + hoch // 4 + 1), (x, y + 2)], 70); d.rectangle([x - 9, y - 9, x + 9, y + 8], fill=(150, 150, 146), outline=INK); d.rectangle([x - 9, y - 12, x + 9, y - 2], fill=(188, 188, 182), outline=INK); d.rectangle([x - 9, y + 4, x + 9, y + 8], fill=(240, 196, 40)); [d.rectangle([x - 9 + i, y + 4, x - 6 + i, y + 8], fill=INK) for i in range(0, 18, 7)]
    im, d = neu(80, hoch + 16); d.rectangle([38, 12, 42, hoch + 6], fill=STAHL[1], outline=INK); d.line([(39, 14), (39, hoch + 5)], fill=STAHL[0]); d.rectangle([14, 8, 66, 11], fill=STAHL[2], outline=INK)
    for q in ((8, 28), (52, 72))[:koepfe]: d.rounded_rectangle([q[0], 5, q[1], 15], 3, fill=(226, 230, 232), outline=INK); d.rectangle([q[0] + 3, 11, q[1] - 3, 13], fill=(255, 244, 190))
    d.rectangle([33, 30, 40, 36], fill=(236, 238, 238), outline=INK); d.point((35, 33), fill=(220, 40, 40)); setz(top, im, x, y, 40, hoch + 12)
