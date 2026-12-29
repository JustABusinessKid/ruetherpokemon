"""Boeden, Waende, Tueren, Wanddeko und Moebel der Polarlichterwelt (Freizeitpark Imaginelane), nach dem Muster von tools/ibiza/infurn.py.
Der Baukasten des Resorts kennt nur Hotelmoebel; hier steht, was eine Forschungsstation im Eis braucht: Metallwaende, Blockhauswaende, Eis und Schnee,
Messgeraete, Funk, Karten und Logbuecher, Felle aus Kunstfaser, Oefen, Kisten, dazu die Pflichtstuecke jeder Kueche (Warenaufzug, Spuelkueche,
Kuehlzelle, Muellschleuse) und das Abholfenster. tools/ibiza/* wird nur gelesen: Bodenarten und Wandstile haengen sich zur Laufzeit ein.
Moebel: fn(room, x, y, w, h); Wanddeko: fn(room, d, im, px, py, pw, ph). Farben sind „im Licht“ gemeint; die Halle dunkelt beim Backen ab."""
import math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "ibiza"))
import numpy as np
from PIL import Image, ImageDraw
import inroom, noise as N, pal as P
from inroom import T, dark, lite
from infurn import box, rng_of

INK = P.INK
STAHL, STAHL2, STAHL3 = (138, 150, 164), (104, 116, 132), (62, 72, 86)
HOLZ, HOLZ2, HOLZ3 = (184, 132, 82), (146, 100, 60), (96, 62, 36)
EIS0, EIS1, EIS2, EIS3 = (214, 238, 248), (170, 212, 234), (120, 172, 206), (70, 118, 160)
SCHNEE0, SCHNEE1, SCHNEE2 = (240, 246, 250), (216, 228, 240), (178, 196, 216)
FELL, FELL2 = (238, 232, 220), (196, 186, 170)
ORANGE, ROT, GELB = (226, 116, 52), (196, 62, 52), (240, 200, 70)
GRUEN, VIOLETT, CYAN = (96, 236, 150), (170, 110, 240), (110, 226, 240)
WARM = (255, 206, 140)


# ====================== Bodenarten ======================
def _planken(c0, c1, c2, lang=52, seed=741):
    def f(rgb, m, X, Y):
        u = X + (Y // 8) * 31
        rgb[m] = c1
        rgb[m & (N.hash2(u // lang, Y // 8, seed) > 0.5)] = c0
        rgb[m & (N.hash2(u // lang, Y // 8, seed + 1) > 0.9)] = dark(c1, 0.92)
        rgb[m & ((Y % 8 == 0) | (u % lang == 0))] = c2
        rgb[m & (N.hash2(X, Y, seed + 2) < 0.01)] = c2
    return f


def _eis(rgb, m, X, Y):
    v = N.fbm(X, Y, 96, 701, 3)
    rgb[m] = EIS1
    rgb[m & (v > 0.57)] = lite(EIS1, 16); rgb[m & (v < 0.42)] = dark(EIS1, 0.9); rgb[m & (v < 0.3)] = EIS2
    d1, d2, ox, oy, idv = N.cells(X, Y, 64, 702)
    riss = (d2 - d1 < 1.3) & (idv > 0.35)
    rgb[m & riss] = EIS3; rgb[m & np.roll(riss, 1, axis=1) & ~riss] = EIS0
    rgb[m & (N.hash2(X, Y, 703) < 0.004)] = (250, 254, 255)
    rgb[m & (((X - Y) % 97 < 2) & (N.hash2(X // 97, Y // 97, 704) < 0.3))] = lite(EIS1, 26)       # Schlittschuhspuren des Lichts


def _schnee(rgb, m, X, Y):
    v = N.fbm(X, Y, 70, 711, 3)
    rgb[m] = SCHNEE1
    rgb[m & (v > 0.55)] = SCHNEE0; rgb[m & (v < 0.38)] = SCHNEE2
    rgb[m & (N.hash2(X, Y, 712) < 0.012)] = (255, 255, 255)
    rgb[m & (N.hash2(X // 2, Y // 2, 713) < 0.01)] = SCHNEE2


def _firn(rgb, m, X, Y):
    v = N.fbm(X, Y, 40, 721, 2)
    rgb[m] = (188, 204, 222)
    rgb[m & (v > 0.56)] = (204, 218, 232); rgb[m & (v < 0.4)] = (164, 182, 204)
    d1, d2, ox, oy, idv = N.cells(X, Y, 22, 722)
    rgb[m & (d1 < 3.2) & (idv < 0.3) & (np.abs(ox) < 2)] = (140, 160, 186)          # Tritte
    rgb[m & (N.hash2(X, Y, 723) < 0.008)] = (236, 244, 250)


def _packeis(rgb, m, X, Y):
    d1, d2, ox, oy, idv = N.cells(X, Y, 84, 731)
    v = N.fbm(X, Y, 50, 732, 2)
    rgb[m] = SCHNEE1
    rgb[m & (v > 0.55)] = SCHNEE0; rgb[m & (idv < 0.3)] = EIS0
    kante = d2 - d1
    rgb[m & (kante < 9)] = EIS2; rgb[m & (kante < 5.5)] = (22, 50, 84); rgb[m & (kante < 5.5) & (N.hash2(X // 3, Y, 733) < 0.1)] = (60, 110, 160)


def _eisglatt(rgb, m, X, Y):
    rgb[m] = (188, 228, 240)
    rgb[m & (((X + Y) % 46) < 5)] = (214, 242, 250); rgb[m & (((X + Y) % 46) == 5)] = (160, 206, 226)
    rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = (150, 198, 222)
    rgb[m & (N.hash2(X, Y, 741) < 0.006)] = (255, 255, 255)


def _gitter(rgb, m, X, Y):
    rgb[m] = (64, 72, 84)
    rgb[m & ((X % 8 == 0) | (Y % 8 == 0))] = (104, 114, 128)
    rgb[m & ((X % 8 == 1) & (Y % 8 == 1))] = (40, 46, 56)
    rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = (132, 142, 156)


def _stahl(rgb, m, X, Y):
    rgb[m] = (128, 138, 150)
    rgb[m & (((X // 4 + Y // 4) % 2 == 0) & ((X + Y) % 4 == 0))] = (150, 160, 172)       # Riffelblech
    rgb[m & (N.hash2(X // 32, Y // 32, 751) > 0.7)] = (120, 130, 142)
    rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = (88, 98, 112)
    rgb[m & ((X % 32 == 3) | (X % 32 == 29)) & ((Y % 32 == 3) | (Y % 32 == 29))] = (190, 198, 208)


def _gummi(rgb, m, X, Y):
    rgb[m] = (52, 78, 112)
    rgb[m & (N.hash2(X, Y, 761) < 0.1)] = (70, 100, 138); rgb[m & (N.hash2(X, Y, 762) < 0.03)] = (150, 190, 220)
    rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = (36, 56, 84)


def _fahrweg(rgb, m, X, Y):
    rgb[m] = (40, 44, 58)
    rgb[m & (N.hash2(X, Y, 771) < 0.08)] = (54, 60, 76)
    rgb[m & (N.hash2(X // 2, Y // 2, 772) < 0.01)] = (90, 110, 150)


def _spalte(rgb, m, X, Y):
    v = N.fbm(X, Y, 30, 781, 2)
    rgb[m] = (10, 22, 44)
    rgb[m & (v > 0.6)] = (14, 30, 58)
    for k, c in ((3, (150, 210, 240)), (7, (84, 150, 200)), (12, (40, 86, 140)), (18, (22, 50, 92))):
        innen = m & np.roll(m, k, axis=0) & np.roll(m, -k, axis=0) & np.roll(m, k, axis=1) & np.roll(m, -k, axis=1)
        rgb[m & ~innen & (np.all(rgb == (10, 22, 44), axis=-1) | np.all(rgb == (14, 30, 58), axis=-1))] = c
    rgb[m & (N.hash2(X // 2, Y // 5, 782) < 0.02)] = (110, 220, 240)                    # Lichtadern in der Tiefe


def _glasboden(rgb, m, X, Y):
    v = N.fbm(X, Y, 26, 791, 2)
    rgb[m] = (40, 70, 96)
    rgb[m & (v > 0.52)] = (60, 150, 130); rgb[m & (v > 0.64)] = (120, 96, 190)
    rgb[m & (((X + Y) % 23) < 2)] = (150, 210, 230)
    rgb[m & ((X % 32 < 2) | (Y % 32 < 2))] = (176, 190, 204)


BODEN = {"eis": _eis, "schnee": _schnee, "firn": _firn, "packeis": _packeis, "eisglatt": _eisglatt, "gitter": _gitter, "stahl": _stahl, "gummi": _gummi,
         "fahrweg": _fahrweg, "spalte": _spalte, "glasboden": _glasboden,
         "bohle": _planken((206, 160, 108), (190, 144, 94), (146, 104, 64)), "dunkelbohle": _planken((126, 92, 62), (110, 78, 52), (78, 54, 36), 44, 745),
         "hellbohle": _planken((226, 200, 160), (212, 184, 142), (176, 146, 106), 60, 747)}
_alt_floor = inroom._floor
# Boeden ohne gerade Kanten: Eis, Schnee, Firn, Packeis und Spalten gehen ausgefranst ineinander ueber (nur im Bild, gesperrt wird weiter feldweise)
NATUR = ("eis", "schnee", "firn", "packeis", "spalte")
VERZOGEN = None                                          # (H, W) Nummer in NATUR + 1, 0 = andere Bodenart; setzt verziehe() vor dem Zeichnen


def verziehe(kind):
    """kind = Bodenarten je Feld (oder None = aus): Naturboeden an ihren Grenzen mit Rauschen bis zu einem halben Feld verschieben"""
    global VERZOGEN
    VERZOGEN = None
    if kind is None: return
    num = np.array([[NATUR.index(k) + 1 if k in NATUR else 0 for k in z] for z in kind], np.int8)
    if len(np.unique(num)) < 3: return
    H, W = num.shape[0] * T, num.shape[1] * T
    k = 2; yy, xx = np.mgrid[0:H // k, 0:W // k]
    gross = lambda a: np.repeat(np.repeat(a, k, axis=0), k, axis=1)
    nx, ny = (gross((np.clip((N.fbm(xx * k, yy * k, 40, sd, 3) - 0.5) * 2.6, -1, 1) * 15).astype(np.int32)) for sd in (787, 788))
    Y, X = np.mgrid[0:H, 0:W]
    ziel = num[np.clip((Y + ny) // T, 0, num.shape[0] - 1), np.clip((X + nx) // T, 0, num.shape[1] - 1)]
    alt = num[Y // T, X // T]
    VERZOGEN = np.where((alt > 0) & (ziel > 0), ziel, alt)


def _floor(rgb, m, kind, X, Y):
    """Bodenart malen, aber nur im Ausschnitt um ihre Felder (grosse Karten: die Muster rechnen sonst jedes Mal ueber das ganze Bild)"""
    if VERZOGEN is not None and kind in NATUR: m = VERZOGEN == NATUR.index(kind) + 1
    ys, xs = np.flatnonzero(m.any(axis=1)), np.flatnonzero(m.any(axis=0))
    if not len(ys): return
    R = 24                                               # Rand, weil einige Muster die Maske verschieben (Kanten, Risse)
    sl = (slice(max(0, ys[0] - R), ys[-1] + 1 + R), slice(max(0, xs[0] - R), xs[-1] + 1 + R))
    (BODEN[kind] if kind in BODEN else lambda a, b, c, d: _alt_floor(a, b, kind, c, d))(rgb[sl], m[sl], X[sl], Y[sl])


inroom._floor = _floor
for _k in BODEN: inroom.FLOORS.setdefault(_k, ((0, 0, 0),) * 3)       # der Baukasten kennt die Namen; gemalt wird hier


# ====================== Wandstile ======================
# Der Baukasten malt unbekannte Muster einfarbig; wandbild (als erstes Wandstueck jedes Raums) legt Muster und eigene Mauerkronen darueber.
def _w_metall(arr, face, cap, X, Y, v):
    arr[face] = STAHL
    arr[face & (v >= 40)] = STAHL2
    arr[face & ((X % 32 == 0) | (v == 40))] = STAHL3
    arr[face & ((X % 32 == 4) | (X % 32 == 28)) & ((v % 16 == 6))] = (206, 214, 224)       # Nieten
    arr[face & (v < 5)] = dark(STAHL, 0.8); arr[face & (v >= 58)] = STAHL3
    arr[face & (v > 6) & (v < 9) & (X % 32 > 6) & (X % 32 < 26)] = lite(STAHL, 22)
    arr[cap] = (58, 66, 80); arr[cap & ((X % 32 == 0) | (Y % 32 == 0))] = (44, 50, 62)


def _w_blockhaus(arr, face, cap, X, Y, v):
    arr[face] = HOLZ
    arr[face & (v % 11 < 2)] = HOLZ3; arr[face & (v % 11 == 2)] = lite(HOLZ, 26); arr[face & (v % 11 > 7)] = HOLZ2
    arr[face & (N.hash2(X // 7, v // 11, 801) > 0.93) & (v % 11 > 2)] = HOLZ2
    arr[face & (v < 4)] = dark(HOLZ, 0.7); arr[face & (v >= 59)] = HOLZ3
    arr[cap] = (84, 58, 38); arr[cap & (Y % 11 == 0)] = (60, 40, 26); arr[cap & (N.hash2(X // 9, Y // 11, 802) > 0.8)] = (98, 68, 44)


def _w_eisfels(arr, face, cap, X, Y, v):
    s = N.fbm(X, Y * 0 + 5, 9, 811, 2)
    arr[face] = EIS1
    arr[face & (s > 0.56)] = EIS0; arr[face & (s < 0.4)] = EIS2
    arr[face & (v > 44)] = EIS2; arr[face & (v > 54) & (s < 0.5)] = EIS3
    arr[face & (v < 4)] = (236, 248, 252)
    arr[face & (N.hash2(X // 2, v // 7, 812) < 0.05)] = (236, 248, 252)
    f = N.fbm(X, Y, 60, 813, 3)
    arr[cap] = (196, 222, 238); arr[cap & (f > 0.55)] = (224, 240, 248); arr[cap & (f < 0.4)] = (164, 200, 224)
    d1, d2, ox, oy, idv = N.cells(X, Y, 44, 814)
    arr[cap & (d2 - d1 < 1.4)] = EIS2
    arr[cap & (N.hash2(X, Y, 815) < 0.01)] = (255, 255, 255)


def _w_schneeblock(arr, face, cap, X, Y, v):
    arr[face] = SCHNEE1
    arr[face & ((v % 12 == 0) | (((X + (v // 12) * 13) % 26) == 0))] = SCHNEE2
    arr[face & (v % 12 == 1)] = SCHNEE0; arr[face & (v >= 58)] = SCHNEE2
    arr[cap] = SCHNEE0; arr[cap & ((Y % 12 == 0) | (((X + (Y // 12) * 13) % 26) == 0))] = SCHNEE2


def _w_kulisse(arr, face, cap, X, Y, v):
    arr[face] = (24, 30, 62)
    arr[face & (v > 40)] = (30, 42, 80)
    arr[face & (N.hash2(X, v, 821) < 0.012) & (v < 44)] = (236, 240, 255)
    s = N.fbm(X, Y * 0 + 3, 40, 822, 2)
    arr[face & (np.abs(v - 16 - s * 22) < 3)] = (70, 200, 140); arr[face & (np.abs(v - 24 - s * 22) < 2)] = (120, 90, 200)
    arr[face & (v >= 58)] = (14, 18, 36)
    arr[cap] = (20, 22, 34); arr[cap & ((X % 32 == 0) | (Y % 32 == 0))] = (30, 34, 50)


def _w_container(arr, face, cap, X, Y, v):
    arr[face] = ORANGE
    arr[face & (X % 8 < 2)] = dark(ORANGE, 0.72); arr[face & (X % 8 == 2)] = lite(ORANGE, 30)
    arr[face & (v < 4)] = dark(ORANGE, 0.6); arr[face & (v >= 58)] = dark(ORANGE, 0.5)
    arr[cap] = dark(ORANGE, 0.62); arr[cap & (X % 8 < 2)] = dark(ORANGE, 0.5)


WAND = {"metall": _w_metall, "blockhaus": _w_blockhaus, "eisfels": _w_eisfels, "schneeblock": _w_schneeblock, "kulisse": _w_kulisse, "container": _w_container}
for _k, _c in (("metall", (STAHL, None, STAHL3)), ("blockhaus", (HOLZ, None, HOLZ3)), ("eisfels", (EIS1, None, EIS2)), ("schneeblock", (SCHNEE1, None, SCHNEE2)),
               ("kulisse", ((24, 30, 62), None, (14, 18, 36))), ("container", (ORANGE, None, dark(ORANGE, 0.5)))):
    inroom.WALLS.setdefault(_k, (*_c, "eigen"))
KRONE_HELL = {"metall": (96, 106, 122), "blockhaus": (120, 84, 54), "eisfels": (240, 250, 254), "schneeblock": (255, 255, 255), "kulisse": (44, 50, 72), "container": lite(ORANGE, 10)}


def wandbild(room, d, im, px, py, pw, ph):
    """Muster und Mauerkronen der eigenen Wandstile (ein Durchgang fuers ganze Bild)"""
    namen = sorted(WAND)
    code = np.array([[namen.index(s) + 1 if (k == "wall" and s in WAND) else 0 for s, k in zip(rs, rk)] for rs, rk in zip(room.wstyle, room.kind)], np.int16)
    if not code.any(): return
    fr = np.array([[room.facerow(x, y) for x in range(room.w)] for y in range(room.h)], np.int8)
    wall = np.array([[k == "wall" for k in rk] for rk in room.kind])
    arr = np.asarray(im).copy(); rgb = arr[..., :3]
    H, W = rgb.shape[:2]
    Y, X = np.mgrid[0:H, 0:W]
    big = lambda a: np.repeat(np.repeat(a, T, axis=0), T, axis=1)
    C, FR, WL = big(code), big(fr), big(wall)
    v = (Y % T) + np.where(FR == 1, T, 0)
    one = (FR == 1) & ~(np.roll(FR, T, axis=0) == 2)
    v = np.where(one, (Y % T) * 2, v)
    for i, name in enumerate(namen):
        m = C == i + 1
        if not m.any(): continue
        cap = m & (FR == 0)
        WAND[name](rgb, m & (FR > 0), cap, X, Y, v)
        for ax, sh, kante in ((0, 2, Y % T < 2), (0, -2, Y % T > 29), (1, 2, X % T < 2), (1, -2, X % T > 29)):      # Kronenkanten hell zur offenen Seite
            rgb[cap & ~np.roll(WL, sh, axis=ax) & kante] = KRONE_HELL[name]
    im.paste(Image.fromarray(arr, "RGBA"))


# ====================== Tueren ======================
def tuer(art="holz"):
    """Tuerbild fuer jede Wand: seite 's' = Tuer in einer Nordwand (Flaeche sichtbar), 'n' = in einer Suedwand, 'e'/'w' = in einer Seitenwand (von oben).
    art: holz · schott (Stahltuer mit Bullauge) · kulisse (sieht aus wie die Wand, nur Fuge und Griff) · treppe · lift · spalte (Gletscherspalte) ·
    gang (beheizter Gang, warmes Licht) · geschoss (Treppe ins andere Geschoss) · eis (Tuer aus Eis)."""
    FARBE = {"holz": (150, 104, 62), "schott": (176, 186, 198), "kulisse": None, "treppe": (90, 98, 112), "lift": (150, 156, 166), "spalte": (150, 226, 250),
             "gang": (255, 214, 150), "geschoss": (120, 100, 80), "eis": (190, 230, 244)}

    def deco(room, d, im, px, py, pw, ph, seite="s"):
        col = FARBE[art]
        if art == "kulisse":
            x, y = px // T, py // T
            col = inroom.WALLS[room.wstyle[y][x]][0]
        if seite == "s":
            a, b, c, e = px + 4, py + 3, px + T - 5, py + T - 1
            if art == "spalte":
                d.polygon([(a + 2, e), (a + 6, b + 8), (a + 11, b), (a + 16, b + 6), (c - 2, e)], fill=(214, 244, 255), outline=EIS3)
                d.polygon([(a + 8, e), (a + 11, b + 9), (a + 15, e)], fill=(255, 255, 255))
                room.glow(px + 16, py + T + 10, 70, (170, 230, 255), 1.0); return
            d.rectangle([a - 2, b - 2, c + 2, e], fill=dark(col, 0.6), outline=INK)
            d.rectangle([a, b, c, e], fill=col, outline=INK)
            if art == "holz":
                for q in range(a + 5, c, 6): d.line([(q, b + 1), (q, e - 1)], fill=dark(col, 0.78))
                d.rectangle([a + 6, b + 4, c - 6, b + 11], fill=(250, 214, 140), outline=INK); d.ellipse([c - 6, b + 15, c - 3, b + 18], fill=(214, 184, 96), outline=INK)
            elif art == "schott":
                d.ellipse([a + 6, b + 3, c - 6, b + 13], fill=(60, 200, 150), outline=INK); d.ellipse([a + 8, b + 5, c - 9, b + 9], fill=(150, 110, 230))
                d.ellipse([a + 8, b + 16, c - 8, b + 24], outline=STAHL3, width=2); d.point(((a + c) // 2, b + 20), fill=INK)
                for q in (a + 2, c - 2): d.point((q, b + 2), fill=(230, 236, 242)); d.point((q, e - 3), fill=(230, 236, 242))
            elif art == "kulisse":
                d.line([(c - 5, b + 14), (c - 5, b + 18)], fill=dark(col, 0.5), width=2)
            elif art == "treppe":
                for k in range(5): d.rectangle([a + 2, b + 3 + k * 5, c - 2, b + 5 + k * 5], fill=(226, 196, 70) if k % 2 == 0 else (40, 44, 52))
            elif art == "lift":
                d.line([((a + c) // 2, b), ((a + c) // 2, e)], fill=INK)
                for q in range(a + 3, c, 4): d.line([(q, b + 8), (q, e - 2)], fill=dark(col, 0.72))
                d.rectangle([a, b, c, b + 5], fill=(226, 196, 70), outline=INK)
                for q in range(a + 2, c, 8): d.polygon([(q, b + 5), (q + 4, b), (q + 6, b), (q + 2, b + 5)], fill=(40, 44, 52))
            elif art == "gang":
                d.rectangle([a + 2, b + 2, c - 2, e], fill=(255, 236, 190)); d.line([((a + c) // 2, b + 2), ((a + c) // 2, e)], fill=(214, 170, 110))
                room.glow(px + 16, py + T + 12, 80, WARM, 1.0)
            elif art == "geschoss":
                for k in range(6): d.line([(a + 2, e - 2 - k * 4), (c - 2 - k * 2, e - 2 - k * 4)], fill=lite(col, 60 - k * 6), width=2)
            elif art == "eis":
                d.line([((a + c) // 2, b), ((a + c) // 2, e)], fill=EIS3); d.line([(a + 3, b + 4), (a + 8, b + 14)], fill=(255, 255, 255))
        else:
            # von oben: Schwelle quer durch das Wandfeld, Tuerblatt als Strich, davor eine Matte
            if seite == "n": sw = [px + 3, py, px + T - 4, py + 12]; bl = [px + 3, py + 9, px + T - 4, py + 12]
            elif seite == "e": sw = [px + T - 13, py + 3, px + T - 1, py + T - 4]; bl = [px + T - 13, py + 3, px + T - 10, py + T - 4]
            else: sw = [px, py + 3, px + 12, py + T - 4]; bl = [px + 9, py + 3, px + 12, py + T - 4]
            if art == "kulisse":
                d.rectangle(sw, outline=dark(col, 0.55)); return
            if art == "spalte":
                d.rectangle(sw, fill=(214, 244, 255), outline=EIS3); room.glow(px + 16, py + 16, 70, (170, 230, 255), 1.0); return
            d.rectangle(sw, fill=(54, 58, 66) if art in ("lift", "treppe", "schott") else dark(col, 0.5), outline=INK)
            d.rectangle(bl, fill=col, outline=INK)
            if art in ("lift", "treppe"):
                horiz = seite == "n"
                for k in range(4):
                    if horiz: d.rectangle([sw[0] + 2 + k * 6, sw[1] + 2, sw[0] + 4 + k * 6, sw[1] + 6], fill=(226, 196, 70))
                    else: d.rectangle([min(sw[0], sw[2] - 8) + 2, sw[1] + 2 + k * 6, min(sw[0], sw[2] - 8) + 6, sw[1] + 4 + k * 6], fill=(226, 196, 70))
            if art == "gang": room.glow(px + 16, py + 16, 80, WARM, 1.0)
    return deco


# ====================== Wanddeko ======================
def _bild(px, py, pw, ph, oben=5, unten=7):
    return px + 3, py + oben, px + pw - 3, py + ph - unten


def instrumente(art="mess"):
    """Geraetewand: Zeigerinstrumente, Schalter, gruener Schirm (mess), Funkanlage (funk), Wetterschreiber (wetter)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = _bild(px, py, pw, ph)
        d.rectangle([a, b, c, e], fill=(70, 80, 94), outline=INK); d.rectangle([a + 1, b + 1, c - 1, b + 2], fill=(110, 122, 138))
        q = a + 3; i = 0
        while q < c - 10:
            k = (i + px // T) % 4
            if k == 0 or art == "wetter":       # Zeiger
                d.ellipse([q, b + 3, q + 10, b + 13], fill=(240, 240, 228), outline=INK); d.line([(q + 5, b + 8), (q + 5 + [3, -3, 2, 0][i % 4], b + 5 + i % 3)], fill=ROT)
            elif k == 1:                         # Schirm
                d.rectangle([q, b + 3, q + 11, b + 12], fill=(16, 40, 30), outline=INK)
                d.line([(q + 1, b + 8), (q + 3, b + 5), (q + 5, b + 10), (q + 7, b + 6), (q + 10, b + 8)], fill=GRUEN)
            elif k == 2:                         # Schalterreihe
                for j in range(3): d.rectangle([q + j * 4, b + 4, q + 2 + j * 4, b + 9], fill=(206, 212, 220), outline=INK); d.point((q + 1 + j * 4, b + 11), fill=[GRUEN, ROT, GELB][j])
            else:                                # Lautsprecher / Band
                d.rectangle([q, b + 3, q + 10, b + 12], fill=(40, 44, 52), outline=INK)
                for j in range(3): d.line([(q + 2, b + 5 + j * 3), (q + 8, b + 5 + j * 3)], fill=(110, 120, 134))
            q += 13; i += 1
        if e - b > 22:
            for q in range(a + 4, c - 4, 6): d.point((q, e - 4), fill=[GRUEN, GELB, ROT, CYAN][(q // 6) % 4])
            d.line([(a + 3, e - 8), (c - 3, e - 8)], fill=(110, 122, 138))
        if art == "funk":
            d.line([(c - 4, b), (c - 4, b - 6)], fill=(200, 206, 214)); d.point((c - 4, b - 7), fill=ROT)
        room.glow((a + c) / 2, py + ph + 8, 44, (130, 240, 170), 0.35)
    return deco


def bullauge(n=None):
    """Bullaugen mit Polarlicht statt Fenstern"""
    def deco(room, d, im, px, py, pw, ph):
        k = n or max(1, pw // T)
        for i in range(k):
            m = px + (i + 0.5) * pw / k; r = 10 if ph <= T else 13; v = py + (ph - (8 if ph <= T else 22)) / 2 + 1
            d.ellipse([m - r - 2, v - r - 2, m + r + 2, v + r + 2], fill=(176, 150, 96), outline=INK)
            d.ellipse([m - r, v - r, m + r, v + r], fill=(14, 22, 52), outline=INK)
            d.arc([m - r + 2, v - r + 3, m + r - 2, v + r + 5], 200, 330, fill=GRUEN, width=2); d.arc([m - r + 3, v - r + 7, m + r - 1, v + r + 8], 210, 320, fill=VIOLETT, width=1)
            for a_, b_ in ((-4, -5), (3, -6), (6, 2), (-6, 3)): d.point((m + a_, v + b_), fill=(255, 255, 255))
            for an in (45, 135, 225, 315): d.point((m + math.cos(math.radians(an)) * (r + 1), v + math.sin(math.radians(an)) * (r + 1)), fill=(250, 226, 150))
            room.glow(m, py + ph + 10, 46, (120, 240, 180), 0.5)
    return deco


def polarfenster():
    """Breite Glasfront mit Blick ins Polarlicht (Lounge): Nachthimmel, gruene und violette Baender, Schneekante"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 3, px + pw - 2, py + ph - (6 if ph <= T else 18)
        d.rectangle([a - 1, b - 1, c + 1, e + 1], fill=(60, 68, 82), outline=INK)
        d.rectangle([a, b, c, e], fill=(12, 18, 46))
        hh = e - b
        for q in range(int(a), int(c)):
            s = math.sin(q * 0.07) * 3 + math.sin(q * 0.021 + 1) * 4
            d.line([(q, b + hh * 0.22 + s), (q, b + hh * 0.5 + s)], fill=(60, 214, 150)); d.point((q, b + hh * 0.2 + s), fill=(190, 255, 220))
            d.line([(q, b + hh * 0.5 + s), (q, b + hh * 0.62 + s * 0.6)], fill=(110, 90, 200))
            if (q * 7) % 13 == 0: d.point((q, b + 1 + (q * 5) % max(2, int(hh * 0.2))), fill=(255, 255, 255))
        d.polygon([(a, e), (a, e - hh * 0.2), (a + (c - a) * 0.3, e - hh * 0.3), (a + (c - a) * 0.55, e - hh * 0.16), (c, e - hh * 0.28), (c, e)], fill=(196, 216, 236))
        q = a + 30
        while q < c - 4: d.line([(q, b), (q, e)], fill=(60, 68, 82), width=2); q += 32
        room.glow((a + c) / 2, py + ph + 14, max(60, (c - a) * 0.7), (120, 240, 190), 0.55)
    return deco


def wandkarte(art="karte"):
    """Expeditionskarte (Kuestenlinie, Route mit Faehnchen), Schautafel (tafel), Polarlichtfotos (fotos), Dienstplan (plan)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = _bild(px, py, pw, ph, 4, 8)
        if art == "fotos":
            q = a
            while q < c - 12:
                d.rectangle([q, b, q + 13, e - 2], fill=(250, 250, 250), outline=INK); d.rectangle([q + 2, b + 2, q + 11, e - 6], fill=(12, 20, 48))
                kk = int(N.hash2(q, py, 5) * 3)
                d.arc([q + 2, b + 3 + kk, q + 12, e - 4], 190, 340, fill=[GRUEN, VIOLETT, CYAN][kk], width=2); d.point((q + 4, b + 4), fill=(255, 255, 255))
                q += 16
            return
        d.rectangle([a, b, c, e], fill=(236, 226, 196) if art != "plan" else (250, 250, 246), outline=(120, 90, 60))
        if art == "karte":
            pts = [(a + 3 + i * (c - a - 6) / 7, b + 6 + math.sin(i * 1.7 + px) * 4 + (e - b - 12) * (i % 3) / 4) for i in range(8)]
            d.polygon(pts + [(c - 2, e - 2), (a + 2, e - 2)], fill=(206, 226, 236), outline=(110, 150, 180))
            d.line([(a + 6, e - 5), (a + (c - a) * 0.4, b + (e - b) * 0.55), (c - 8, b + 6)], fill=ROT)
            for qx, qy in ((a + 6, e - 5), (c - 8, b + 6)): d.rectangle([qx - 1, qy - 4, qx + 3, qy - 2], fill=ROT); d.line([(qx - 1, qy - 4), (qx - 1, qy)], fill=INK)
            for q in range(int(a) + 8, int(c) - 3, 12): d.line([(q, b + 1), (q, e - 1)], fill=(214, 204, 176))
        elif art == "tafel":
            d.rectangle([a + 2, b + 2, a + 14, b + 12], fill=(12, 20, 48)); d.arc([a + 3, b + 4, a + 13, b + 14], 190, 340, fill=GRUEN, width=2)
            for v in range(int(b) + 4, int(e) - 2, 4): d.line([(a + 18, v), (c - 3 - (v * 5) % 7, v)], fill=(90, 84, 76))
        else:
            for v in range(int(b) + 4, int(e) - 2, 5):
                d.line([(a + 3, v), (c - 3, v)], fill=(170, 176, 186))
                for q in range(int(a) + 8, int(c) - 4, 9): d.rectangle([q, v - 2, q + 4, v], fill=[CYAN, GELB, ORANGE, (200, 206, 214)][(q + v) % 4])
    return deco


def haken(art="umhang"):
    """Garderobe an der Wand: Umhaenge (Eisbar), Expeditionsjacken, Felle"""
    COL = {"umhang": [(60, 90, 150), (70, 110, 170), (50, 76, 130)], "jacke": [ORANGE, ROT, (60, 110, 170), GELB], "fell": [FELL, FELL2, (150, 130, 110)]}[art]

    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 5, px + pw - 2, py + ph - 4
        d.rectangle([a, b, c, b + 3], fill=HOLZ3, outline=INK)
        q = a + 3; i = 0
        while q < c - 9:
            col = COL[(i + px // T) % len(COL)]
            d.polygon([(q + 5, b + 3), (q + 10, b + 8), (q + 11, e), (q - 1, e), (q, b + 8)], fill=col, outline=INK)
            d.line([(q + 5, b + 6), (q + 5, e - 1)], fill=dark(col, 0.7))
            if art == "umhang": d.polygon([(q + 2, b + 6), (q + 5, b + 3), (q + 8, b + 6), (q + 5, b + 9)], fill=FELL, outline=FELL2)
            if art == "jacke": d.rectangle([q + 1, b + 12, q + 9, b + 13], fill=(240, 240, 230))
            q += 12; i += 1
    return deco


def kuehlzelle():
    """Tuer der Kuehlzelle: dick gedaemmt, Hebelgriff, Thermometer"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 3, px + pw - 3, py + ph - 2
        d.rectangle([a - 1, b - 1, c + 1, e], fill=(150, 160, 172), outline=INK); d.rectangle([a + 2, b + 2, c - 2, e - 1], fill=(232, 238, 244), outline=(150, 160, 172))
        d.rectangle([c - 8, (b + e) / 2 - 5, c - 5, (b + e) / 2 + 5], fill=(60, 66, 76), outline=INK)
        d.rectangle([a + 5, b + 5, a + 14, b + 10], fill=(16, 30, 44), outline=INK); d.line([(a + 7, b + 8), (a + 12, b + 8)], fill=CYAN)
        for q in range(int(a) + 4, int(c) - 3, 5): d.point((q, e - 3), fill=(190, 226, 244))
    return deco


def muellschleuse():
    """Muellschleuse zum Servicegang: Stahlklappe mit Warnstreifen und Fusshebel"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 6, px + pw - 4, py + ph - 3
        d.rectangle([a - 1, b - 1, c + 1, e], fill=(60, 66, 76), outline=INK); d.rectangle([a + 1, b + 1, c - 1, e - 6], fill=(150, 158, 170), outline=INK)
        d.line([(a + 4, (b + e) / 2 - 3), (c - 4, (b + e) / 2 - 3)], fill=(60, 66, 76), width=2)
        for q in range(int(a), int(c) - 3, 8): d.polygon([(q, e), (q + 4, e - 5), (q + 8, e - 5), (q + 4, e)], fill=GELB)
        d.rectangle([a - 1, e - 5, c + 1, e], outline=INK)
    return deco


def abholfenster():
    """Abholfenster fuer Vorbestellungen: Schiebefenster mit Ablage, Nummernanzeige darueber"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 4, px + pw - 2, py + ph - 5
        d.rectangle([a, b + 6, c, e], fill=(90, 70, 50), outline=INK); d.rectangle([a + 2, b + 8, c - 2, e - 4], fill=(190, 226, 238), outline=INK)
        d.line([((a + c) / 2, b + 8), ((a + c) / 2, e - 4)], fill=(250, 250, 250)); d.rectangle([a - 1, e - 4, c + 1, e], fill=(214, 190, 150), outline=INK)
        d.rectangle([(a + c) / 2 - 8, b - 1, (a + c) / 2 + 8, b + 5], fill=(18, 20, 26), outline=INK)
        for k in range(3): d.rectangle([(a + c) / 2 - 6 + k * 5, b + 1, (a + c) / 2 - 3 + k * 5, b + 3], fill=(120, 240, 150))
        d.rounded_rectangle([a + 4, e - 9, a + 11, e - 5], 1, fill=(196, 150, 96), outline=INK)
    return deco


def medschrank(art="schrank"):
    """Erste Hilfe an der Wand: Schrank (weisses Kreuz auf Gruen) oder Defibrillator im Kasten"""
    def deco(room, d, im, px, py, pw, ph):
        m, v = px + pw / 2, py + ph / 2 - 2
        if art == "defi":
            d.rectangle([m - 8, v - 9, m + 8, v + 9], fill=(60, 160, 100), outline=INK); d.rectangle([m - 5, v - 6, m + 5, v + 5], fill=(240, 244, 240), outline=INK)
            d.polygon([(m, v + 3), (m - 4, v - 2), (m - 2, v - 4), (m, v - 2), (m + 2, v - 4), (m + 4, v - 2)], fill=ROT); d.line([(m - 1, v - 1), (m + 1, v + 1)], fill=GELB)
        else:
            d.rectangle([m - 11, v - 10, m + 11, v + 10], fill=(244, 246, 244), outline=INK); d.line([(m, v - 10), (m, v + 10)], fill=(170, 176, 180))
            d.rectangle([m - 9, v - 8, m - 2, v + 1], fill=(60, 160, 100)); d.rectangle([m - 6, v - 7, m - 5, v], fill=(255, 255, 255)); d.rectangle([m - 8, v - 4, m - 3, v - 3], fill=(255, 255, 255))
    return deco


def lampe_wand(farbe=WARM):
    def deco(room, d, im, px, py, pw, ph):
        m, v = px + pw / 2, py + ph * 0.35
        d.rectangle([m - 3, v - 4, m + 3, v + 3], fill=(40, 44, 52), outline=INK); d.rectangle([m - 2, v - 3, m + 2, v + 2], fill=farbe)
        room.lamp(m, py + ph + 8, 50, 0.7)
    return deco


# ====================== Moebel ======================
def ofen():
    """Kanonenofen mit Rohr und Glut: der warme Fleck jeder Station"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 28
        room.spot("geraet", a, y * T + 16, "ofen")

        def draw(d, im):
            room.shadow(a - 9, b - 8, a + 9, b, 1)
            d.rectangle([a - 2, b - 40, a + 2, b - 20], fill=(50, 54, 62), outline=INK)
            d.rounded_rectangle([a - 9, b - 24, a + 9, b], 3, fill=(46, 48, 56), outline=INK); d.rectangle([a - 10, b - 26, a + 10, b - 22], fill=(70, 74, 84), outline=INK)
            d.rectangle([a - 5, b - 15, a + 5, b - 6], fill=(255, 150, 50), outline=INK); d.rectangle([a - 3, b - 12, a + 3, b - 8], fill=(255, 226, 120))
            for q in (a - 7, a + 7): d.line([(q, b), (q, b + 2)], fill=INK)
        room.add(b, draw); room.lamp(a, b - 6, 86, 1.0)
    return item


def kiste(art="holz", n=3):
    """Expeditionskisten: holz, metall (Alukisten), orange (Notfallkisten), fass (Faesser)"""
    COL = {"holz": [(176, 130, 80), (150, 108, 64)], "metall": [(170, 180, 192), (140, 150, 164)], "orange": [ORANGE, (206, 96, 44)], "fass": [(60, 110, 170), ROT, (70, 80, 94)]}[art]

    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "faesser" if art == "fass" else "kisten")

        def draw(d, im):
            room.shadow(a + 3, b + 12, c - 3, e - 2)
            r = rng_of(x, y, 31)
            for i in range(w * h):
                qx, qy = a + (i % w) * T, b + (i // w) * T
                if art == "fass":
                    for k in range(2):
                        col = COL[(x + y + i + k) % 3]; ux = qx + 3 + k * 13; uy = qy + 6 + k * 3
                        d.rectangle([ux, uy, ux + 12, uy + 20], fill=col, outline=INK); d.ellipse([ux, uy - 4, ux + 12, uy + 4], fill=lite(col, 30), outline=INK)
                        d.line([(ux, uy + 8), (ux + 12, uy + 8)], fill=dark(col, 0.6)); d.line([(ux, uy + 14), (ux + 12, uy + 14)], fill=dark(col, 0.6))
                    continue
                for k in range(min(n, 3)):
                    col = COL[(i + k) % 2]; ux = qx + 2 + (k % 2) * 9 + int(r.integers(0, 3)); uy = qy + 12 - k * 8
                    ww = 19 if k < 2 else 14
                    d.rectangle([ux, uy, ux + ww, uy + 15], fill=dark(col, 0.82), outline=INK); d.rectangle([ux, uy - 5, ux + ww, uy + 2], fill=col, outline=INK)
                    if art == "holz": d.line([(ux + 3, uy + 3), (ux + 3, uy + 14)], fill=dark(col, 0.6)); d.line([(ux + ww - 3, uy + 3), (ux + ww - 3, uy + 14)], fill=dark(col, 0.6))
                    elif art == "orange": d.rectangle([ux + 5, uy + 5, ux + ww - 5, uy + 10], fill=(250, 250, 244)); d.line([(ux + ww / 2, uy + 6), (ux + ww / 2, uy + 9)], fill=ROT)
                    else: d.point((ux + 2, uy + 4), fill=(240, 244, 250)); d.point((ux + ww - 2, uy + 4), fill=(240, 244, 250)); d.line([(ux + 6, uy + 8), (ux + ww - 6, uy + 8)], fill=(90, 98, 112))
        room.add(e - 2, draw)
    return item


def messgeraet(art="schrank"):
    """Messgeraete am Boden: schrank (Geraeteschrank mit Schirmen), mast (Wettermast mit Windrad), seismo (Schreiber auf Sockel), theodolit (Stativ)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("geraet", m, (b + e) / 2, {"schrank": "messgeraet", "mast": "wettermast", "seismo": "seismograf", "theodolit": "theodolit"}[art])

        def draw(d, im):
            if art == "schrank":
                room.shadow(a + 3, b + 10, c - 3, e - 2)
                d.rectangle([a + 3, b - 18, c - 3, e - 2], fill=(84, 94, 108), outline=INK); d.rectangle([a + 3, b - 18, c - 3, b - 14], fill=(120, 130, 144), outline=INK)
                for i in range(w):
                    q = a + i * T + 6
                    d.rectangle([q, b - 11, q + 19, b + 2], fill=(14, 36, 28), outline=INK)
                    d.line([(q + 2, b - 4), (q + 6, b - 8), (q + 10, b - 2), (q + 14, b - 7), (q + 18, b - 4)], fill=GRUEN)
                    for k in range(4): d.ellipse([q + k * 5, b + 6, q + 3 + k * 5, b + 9], fill=[GRUEN, GELB, ROT, CYAN][(k + i) % 4], outline=INK)
                    d.rectangle([q, b + 13, q + 19, b + 22], fill=(60, 68, 80), outline=INK); d.line([(q + 3, b + 17), (q + 16, b + 17)], fill=(150, 160, 172))
            elif art == "mast":
                room.shadow(m - 6, e - 9, m + 6, e - 3, 1)
                d.polygon([(m - 7, e - 3), (m + 7, e - 3), (m + 1, e - 12), (m - 1, e - 12)], fill=(90, 98, 112), outline=INK)
                d.line([(m, e - 12), (m, b - 22)], fill=(200, 206, 214), width=2)
                for an in (20, 140, 260):
                    qx, qy = m + math.cos(math.radians(an)) * 9, b - 22 + math.sin(math.radians(an)) * 5
                    d.line([(m, b - 22), (qx, qy)], fill=(200, 206, 214)); d.ellipse([qx - 3, qy - 3, qx + 3, qy + 3], fill=(240, 240, 240), outline=INK)
                d.polygon([(m, b - 10), (m + 10, b - 13), (m + 10, b - 7)], fill=ORANGE, outline=INK); d.rectangle([m - 5, b, m + 5, b + 8], fill=(240, 244, 248), outline=INK)
                d.point((m, b - 26), fill=ROT)
            elif art == "seismo":
                room.shadow(a + 4, b + 12, c - 4, e - 3)
                box(d, a + 4, b + 16, c - 4, e - 3, 12, (190, 150, 100), (150, 110, 70))
                d.rounded_rectangle([a + 7, b + 4, c - 7, b + 14], 4, fill=(244, 240, 226), outline=INK)
                d.line([(a + 9, b + 9), (a + 13, b + 6), (a + 16, b + 12), (a + 19, b + 7), (c - 9, b + 9)], fill=ROT); d.line([(m, b + 2), (m, b + 9)], fill=INK)
            else:
                room.shadow(m - 8, e - 8, m + 8, e - 2, 1)
                for q in (-8, 0, 8): d.line([(m, b + 6), (m + q, e - 3)], fill=(150, 110, 70), width=2)
                d.rectangle([m - 5, b - 2, m + 5, b + 6], fill=GELB, outline=INK); d.rectangle([m + 5, b, m + 10, b + 4], fill=(40, 44, 52), outline=INK); d.ellipse([m + 9, b, m + 12, b + 4], fill=CYAN)
        room.add(e - 2, draw)
        if art == "schrank": room.glow(m, e + 6, 50, (130, 240, 170), 0.4)
    return item


def funktisch():
    """Funkstation: Tisch mit Funkgeraet, Kopfhoerer, Morsetaste, Antenne"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "funkgeraet")

        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            box(d, a, b + 14, c, e, 12, (176, 130, 80), (140, 98, 60))
            d.rectangle([a + 3, b - 8, a + 25, b + 9], fill=(70, 84, 70), outline=INK); d.ellipse([a + 5, b - 5, a + 13, b + 3], fill=(240, 240, 226), outline=INK); d.line([(a + 9, b - 1), (a + 11, b - 4)], fill=ROT)
            for k in range(3): d.ellipse([a + 15 + k * 3, b - 5, a + 17 + k * 3, b - 3], fill=[GRUEN, GELB, ROT][k]); d.rectangle([a + 15, b, a + 23, b + 5], fill=(30, 36, 30))
            d.line([(a + 22, b - 8), (a + 26, b - 30)], fill=(200, 206, 214)); d.point((a + 26, b - 31), fill=ROT)
            if w > 1:
                d.arc([a + 32, b - 2, a + 46, b + 12], 180, 360, fill=INK, width=2); d.rectangle([a + 31, b + 4, a + 35, b + 10], fill=(40, 44, 52)); d.rectangle([a + 43, b + 4, a + 47, b + 10], fill=(40, 44, 52))
                d.rectangle([c - 12, b + 5, c - 4, b + 9], fill=(214, 184, 96), outline=INK)
        room.add(e, draw); room.glow((a + c) / 2, e + 8, 46, (255, 226, 150), 0.4)
    return item


def kartentisch(art="karte"):
    """Tisch der Station: karte (ausgerollte Karte, Zirkel, Lampe) oder logbuch (aufgeschlagene Buecher, Tintenfass)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 3, (x + w) * T - 2, (y + h) * T - 3
        room.spot("tisch", (a + c) / 2, (b + e) / 2); room.spot("geraet", (a + c) / 2, (b + e) / 2, "seekarte" if art == "karte" else "logbuch")

        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            box(d, a, b + 12, c, e, 10, (190, 146, 96), (146, 104, 64))
            if art == "karte":
                d.rectangle([a + 4, b + 1, c - 4, e - 13], fill=(236, 226, 196), outline=(150, 120, 80))
                d.line([(a + 7, e - 16), (a + (c - a) * 0.5, b + 5), (c - 8, b + 8)], fill=(110, 150, 180)); d.line([(a + 8, b + 4), (c - 8, e - 17)], fill=ROT)
                d.ellipse([c - 13, b + 2, c - 6, b + 9], outline=(60, 60, 66)); d.line([(c - 10, b + 3), (c - 9, b + 8)], fill=ROT)
            else:
                for i in range(max(1, w)):
                    q = a + 5 + i * T
                    d.rectangle([q, b + 2, q + 18, e - 14], fill=(250, 248, 236), outline=(120, 90, 60)); d.line([(q + 9, b + 2), (q + 9, e - 14)], fill=(120, 90, 60))
                    for v in range(int(b) + 5, int(e) - 15, 3): d.line([(q + 2, v), (q + 7, v)], fill=(110, 110, 120)); d.line([(q + 11, v), (q + 16, v)], fill=(110, 110, 120))
                d.rectangle([c - 8, b + 3, c - 4, b + 8], fill=(30, 30, 50), outline=INK)
        room.add(e, draw); room.lamp((a + c) / 2, b + 4, 56, 0.7)
    return item


def fellbank(col=HOLZ, fell=True):
    """Holzbank mit Fellen aus Kunstfaser (jedes Feld ein Platz)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 7, (x + w) * T - 2, (y + h) * T - 7
        for j in range(h):
            for i in range(w): room.spot("sitz", (x + i + 0.5) * T, (y + j + 0.5) * T)

        def draw(d, im):
            room.shadow(a, b, c, e + 4); box(d, a, b + 6, c, e + 4, 6, col, dark(col, 0.7))
            for q in range(int(a) + 6, int(c), 9): d.line([(q, b + 1), (q, e - 3)], fill=dark(col, 0.85))
            if fell:
                for j in range(h):
                    for i in range(w):
                        if (x + i + y + j) % 3 == 2: continue
                        q, v = a + i * T + 3, b - 1 + j * T
                        d.rounded_rectangle([q, v, q + 21, v + 12], 5, fill=FELL, outline=FELL2); d.line([(q + 4, v + 3), (q + 9, v + 4)], fill=(255, 255, 255)); d.line([(q + 11, v + 8), (q + 16, v + 7)], fill=FELL2)
        room.add(e + 4, draw)
    return item


def hocker(col=HOLZ2, fell=True):
    """Hocker mit Fell (ein Platz)"""
    def item(room, x, y, w, h):
        for i in range(w):
            cx, cy = (x + i) * T + 16, y * T + 18
            room.spot("sitz", cx, cy)

            def draw(d, im, cx=cx, cy=cy):
                room.shadow(cx - 8, cy - 4, cx + 8, cy + 7, 1)
                d.ellipse([cx - 8, cy - 1, cx + 8, cy + 8], fill=dark(col, 0.7), outline=INK); d.ellipse([cx - 8, cy - 7, cx + 8, cy + 3], fill=FELL if fell else col, outline=INK)
                if fell: d.line([(cx - 4, cy - 3), (cx + 1, cy - 4)], fill=(255, 255, 255))
            room.add(cy + 8, draw)
    return item


def felle(art="rund"):
    """Fellteppich auf dem Boden (begehbar: walk=True setzen)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 4, (x + w) * T - 3, (y + h) * T - 4

        def draw(d, im):
            d.rounded_rectangle([a, b, c, e], 10, fill=FELL, outline=FELL2)
            r = rng_of(x, y, 41)
            for i in range(int((c - a) * (e - b) / 60)):
                qx, qy = a + 4 + r.random() * (c - a - 8), b + 4 + r.random() * (e - b - 8)
                d.line([(qx, qy), (qx + 3, qy + 1)], fill=(255, 255, 255) if i % 2 else FELL2)
        room.add(b - 1000, draw)
    return item


def laterne(farbe=WARM, r=110, k=1.0, art="sturm"):
    """Licht am Boden: sturm (Sturmlaterne auf Pfahl), strahler (Scheinwerfer im Eis), stab (Leuchtstab), feuer (Feuerschale, nur als Lichtbild: LED)"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 26

        def draw(d, im):
            if art == "sturm":
                room.shadow(a - 5, b - 4, a + 5, b + 1, 1)
                d.line([(a, b), (a, b - 20)], fill=(70, 60, 50), width=2); d.rectangle([a - 5, b - 32, a + 5, b - 20], fill=(40, 44, 52), outline=INK)
                d.rectangle([a - 3, b - 30, a + 3, b - 22], fill=farbe); d.rectangle([a - 2, b - 28, a + 2, b - 24], fill=(255, 250, 220)); d.arc([a - 4, b - 38, a + 4, b - 30], 180, 360, fill=INK)
            elif art == "strahler":
                d.ellipse([a - 7, b - 12, a + 7, b - 2], fill=(50, 56, 66), outline=INK); d.ellipse([a - 4, b - 10, a + 4, b - 5], fill=farbe); d.ellipse([a - 2, b - 9, a + 1, b - 7], fill=(255, 255, 255))
            elif art == "stab":
                d.rectangle([a - 2, b - 26, a + 2, b - 2], fill=farbe, outline=dark(farbe, 0.6)); d.line([(a, b - 24), (a, b - 4)], fill=(255, 255, 255)); d.rectangle([a - 4, b - 3, a + 4, b], fill=(60, 66, 76), outline=INK)
            else:
                room.shadow(a - 10, b - 6, a + 10, b + 1, 1)
                d.polygon([(a - 11, b - 12), (a + 11, b - 12), (a + 7, b - 2), (a - 7, b - 2)], fill=(50, 52, 60), outline=INK)
                for k_ in range(4): d.polygon([(a - 8 + k_ * 5, b - 12), (a - 6 + k_ * 5, b - 22 - (k_ % 2) * 5), (a - 3 + k_ * 5, b - 12)], fill=[P.ORANGE, P.YELLOW][k_ % 2])
        room.add(b, draw); room.glow(a, b - 6, r, farbe, k)
    return item


def gelaender(art="seil", col=(60, 66, 78)):
    """Absperrung der Warteschlange: Pfosten mit Seil (seil) oder Stahlrohr (rohr), laeuft waagrecht oder senkrecht je nach Form des Stuecks"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            seil = (196, 60, 52) if art == "seil" else (176, 186, 198)
            if w >= h:
                v = b + 18
                d.line([(a + 2, v - 7), (c - 2, v - 7)], fill=seil, width=2)
                if art == "rohr": d.line([(a + 2, v - 1), (c - 2, v - 1)], fill=seil)
                for q in range(int(a) + 3, int(c), 26): d.rectangle([q - 2, v - 10, q + 2, v + 2], fill=col, outline=INK); d.ellipse([q - 3, v - 13, q + 3, v - 8], fill=(214, 184, 96) if art == "seil" else seil, outline=INK)
                d.rectangle([c - 5, v - 10, c - 1, v + 2], fill=col, outline=INK)
            else:
                u = a + 16
                d.line([(u, b + 2), (u, e - 4)], fill=seil, width=2)
                for q in range(int(b) + 4, int(e), 26): d.rectangle([u - 2, q - 4, u + 2, q + 6], fill=col, outline=INK); d.ellipse([u - 3, q - 7, u + 3, q - 2], fill=(214, 184, 96) if art == "seil" else seil, outline=INK)
        room.add(e - 12 if w >= h else e, draw)
    return item


def heizer():
    """Heizstrahler unter der Decke (Deck-Ebene), waermt die Wartenden: roter Schein am Boden. Feld bleibt begehbar (walk=True)."""
    def item(room, x, y, w, h):
        a, b, c = x * T + 3, y * T - 14, (x + w) * T - 3
        room.top(lambda d, im: (d.rectangle([a, b, c, b + 7], fill=(70, 74, 84, 255), outline=INK + (255,)), d.rectangle([a + 2, b + 2, c - 2, b + 5], fill=(255, 120, 60, 255)), d.line([(a + 3, b + 3), (c - 3, b + 3)], fill=(255, 220, 150, 255))))
        room.glow((a + c) / 2, y * T + 26, 76 + 14 * w, (255, 150, 90), 0.75)
        room.spot("waerme", (a + c) / 2, y * T + 20)
    return item


def trage():
    """Behandlungsliege im Erste-Hilfe-Raum"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 5, (x + w) * T - 2, (y + h) * T - 4
        room.spot("liege", (a + c) / 2, (b + e) / 2, 0)

        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            box(d, a, b + 10, c, e, 9, (236, 240, 244), (150, 158, 170))
            d.rounded_rectangle([a + 2, b - 1, a + 14, e - 12], 3, fill=(250, 250, 250), outline=(180, 186, 194)); d.rectangle([c - 16, b, c - 3, e - 11], fill=(96, 170, 130), outline=(60, 120, 90))
        room.add(e, draw)
    return item


def spielteppich():
    """Spielecke: Teppich mit Bauklotz-Iglu, Pinguin-Plueschtieren und Schlitten (Feld begehbar: walk=True)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "spielecke")

        def draw(d, im):
            d.rounded_rectangle([a, b, c, e], 6, fill=(70, 120, 170), outline=(40, 76, 120))
            for i in range(int((c - a) / 16)):
                for j in range(int((e - b) / 16)):
                    if (i + j) % 2: d.polygon([(a + 8 + i * 16, b + 3 + j * 16), (a + 13 + i * 16, b + 8 + j * 16), (a + 8 + i * 16, b + 13 + j * 16), (a + 3 + i * 16, b + 8 + j * 16)], outline=(150, 200, 236))
            m, v = a + 12, b + 14
            d.pieslice([m - 9, v - 9, m + 9, v + 9], 180, 360, fill=(240, 246, 250), outline=INK); d.rectangle([m - 3, v - 4, m + 3, v], fill=(40, 60, 90))
            for k in range(3): d.line([(m - 8 + k * 6, v - 6 + abs(k - 1) * 2), (m - 5 + k * 6, v - 6 + abs(k - 1) * 2)], fill=(170, 196, 216))
            if c - a > 40:
                q, u = c - 16, e - 12
                d.ellipse([q - 5, u - 8, q + 5, u + 6], fill=(30, 34, 44), outline=INK); d.ellipse([q - 3, u - 4, q + 3, u + 5], fill=(250, 250, 250)); d.polygon([(q - 1, u - 5), (q + 3, u - 4), (q - 1, u - 3)], fill=ORANGE)
                for k, cc in enumerate((ROT, GELB, (96, 196, 130))): d.rectangle([a + 26 + k * 9, e - 12 - (k % 2) * 6, a + 33 + k * 9, e - 5 - (k % 2) * 6], fill=cc, outline=INK)
        room.add(b - 900, draw)
    return item


def parkas(art="staender"):
    """Warme Kleidung im Shop: staender (runder Staender mit Parkas), stapel (Pullover und Muetzen auf dem Tisch), puppe (Schaufensterpuppe im Parka), stiefel"""
    COL = [ORANGE, ROT, (60, 110, 170), (70, 130, 110), GELB, (120, 80, 150), (236, 232, 220)]

    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, v = (a + c) / 2, (b + e) / 2 + 4
        room.spot("regal", m, (b + e) / 2, {"staender": "parkas", "stapel": "strick", "puppe": "schaufensterpuppe", "stiefel": "stiefel"}[art])

        def draw(d, im):
            if art == "staender":
                room.shadow(m - 13, v - 8, m + 13, v + 10, 1)
                for i in range(12):
                    t = i * math.tau / 12; qx, qy = m + math.cos(t) * 11, v + math.sin(t) * 8; col = COL[(i + x) % 7]
                    d.polygon([(m, v - 17), (qx - 4, qy - 2), (qx + 4, qy + 3)], fill=col, outline=dark(col, 0.6))
                    if math.sin(t) > 0.2: d.line([(qx - 3, qy - 2), (qx + 3, qy + 1)], fill=FELL)
                d.ellipse([m - 3, v - 20, m + 3, v - 14], fill=(200, 204, 210), outline=INK)
            elif art == "stapel":
                room.shadow(a + 2, b + 10, c - 2, e - 2)
                box(d, a + 2, b + 16, c - 2, e - 2, 12, (190, 146, 96), (146, 104, 64))
                for i in range(max(1, int((c - a - 6) / 13))):
                    q = a + 5 + i * 13; col = COL[(i + x + y) % 7]
                    for k in range(3): d.rounded_rectangle([q, b + 6 - k * 3, q + 10, b + 11 - k * 3], 2, fill=col if k < 2 else COL[(i + x + y + 3) % 7], outline=INK)
                    if i % 2: d.ellipse([q + 2, b - 8, q + 8, b - 3], fill=FELL, outline=FELL2)
            elif art == "puppe":
                room.shadow(m - 6, v + 2, m + 6, v + 10, 1)
                d.rectangle([m - 1, v - 2, m + 1, v + 9], fill=(90, 94, 102)); d.ellipse([m - 6, v + 6, m + 6, v + 11], fill=(90, 94, 102), outline=INK)
                col = COL[(x + y) % 5]
                d.polygon([(m - 8, v - 19), (m + 8, v - 19), (m + 9, v + 1), (m - 9, v + 1)], fill=col, outline=INK); d.line([(m, v - 18), (m, v)], fill=dark(col, 0.6))
                d.ellipse([m - 5, v - 29, m + 5, v - 19], fill=(236, 226, 210), outline=INK); d.arc([m - 7, v - 32, m + 7, v - 18], 150, 390, fill=FELL, width=3)
            else:
                room.shadow(a + 3, b + 14, c - 3, e - 2)
                box(d, a + 3, b + 18, c - 3, e - 2, 8, (190, 146, 96), (146, 104, 64))
                for i in range(max(1, int((c - a - 8) / 11))):
                    q = a + 6 + i * 11; col = [(90, 70, 50), (50, 54, 62), (150, 104, 62)][(i + x) % 3]
                    d.rectangle([q, b + 1, q + 5, b + 12], fill=col, outline=INK); d.rectangle([q, b + 9, q + 9, b + 13], fill=col, outline=INK); d.rectangle([q, b + 1, q + 5, b + 3], fill=FELL)
        room.add(e - 2, draw)
    return item


def souvenirregal(art="souvenir"):
    """Regal mitten im Laden: souvenir (Schneekugeln, Plueschtiere, Tassen), kiste (Ware in offenen Expeditionskisten)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 2
        room.spot("regal", (a + c) / 2, (b + e) / 2, "souvenirs")

        def draw(d, im):
            room.shadow(a, b, c, e)
            holz = (176, 130, 80) if art == "kiste" else (206, 186, 150)
            box(d, a, b + 16, c, e, 16, holz, dark(holz, 0.78))
            if art == "kiste":
                for q in range(int(a) + 4, int(c) - 3, 10): d.line([(q, e - 14), (q, e - 2)], fill=dark(holz, 0.6))
            q = a + 3; i = 0
            while q < c - 7:
                k = (i + x * 3 + y) % 4
                if k == 0: d.ellipse([q, b - 10, q + 8, b - 2], fill=(196, 230, 246), outline=INK); d.rectangle([q + 1, b - 3, q + 7, b], fill=(60, 66, 80), outline=INK); d.point((q + 4, b - 6), fill=(255, 255, 255))
                elif k == 1: d.ellipse([q, b - 11, q + 8, b], fill=(250, 250, 250), outline=INK); d.ellipse([q + 1, b - 14, q + 3, b - 11], fill=(250, 250, 250), outline=INK); d.ellipse([q + 5, b - 14, q + 7, b - 11], fill=(250, 250, 250), outline=INK); d.point((q + 3, b - 7), fill=INK); d.point((q + 6, b - 7), fill=INK)
                elif k == 2: d.rectangle([q + 1, b - 8, q + 7, b], fill=[CYAN, VIOLETT, GRUEN][i % 3], outline=INK); d.arc([q + 5, b - 7, q + 10, b - 2], 270, 90, fill=INK)
                else: d.rectangle([q, b - 12, q + 8, b], fill=(12, 20, 48), outline=INK); d.arc([q + 1, b - 10, q + 8, b - 1], 190, 340, fill=GRUEN, width=2)
                d.rectangle([q, e - 13, q + 7, e - 4], fill=[ORANGE, (60, 110, 170), FELL, ROT][(i + y) % 4], outline=INK)
                q += 11; i += 1
        room.add(e, draw)
    return item


def schlitten():
    """Expeditionsschlitten mit verzurrter Ladung"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "schlitten")

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            d.line([(a, e - 2), (c - 4, e - 2)], fill=(120, 84, 54), width=3); d.arc([c - 12, e - 12, c, e], 270, 90, fill=(120, 84, 54), width=3)
            d.rectangle([a + 3, b + 8, c - 8, e - 6], fill=(176, 130, 80), outline=INK)
            for i, cc in enumerate((ORANGE, (70, 110, 150), (176, 186, 198))):
                q = a + 5 + i * (c - a - 18) / 3
                d.rounded_rectangle([q, b - 2 + (i % 2) * 3, q + (c - a - 18) / 3 - 1, b + 12], 3, fill=cc, outline=INK)
            d.line([(a + 4, b + 2), (c - 9, b + 6)], fill=(60, 50, 40)); d.line([(a + 4, b + 8), (c - 9, b + 1)], fill=(60, 50, 40))
        room.add(e, draw)
    return item


def flagge(col=ORANGE):
    """Markierfahne im Eis (kleiner Fuss, Feld bleibt gesperrt)"""
    def item(room, x, y, w, h):
        a, b = x * T + 14, y * T + 28
        room.add(b, lambda d, im: (room.shadow(a - 3, b - 3, a + 4, b + 1, 1), d.line([(a, b), (a, b - 30)], fill=(200, 206, 214), width=2),
                                   d.polygon([(a + 1, b - 30), (a + 14, b - 26), (a + 1, b - 21)], fill=col, outline=INK)))
    return item


# ====================== Kueche, Abholung, Personal ======================
def kessel(n=2):
    """Suppenkessel auf dem Herd: grosse Toepfe, Kelle, Dampf"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "suppenkessel")

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 14, c, e, 14, (200, 204, 210), (150, 156, 164))
            for q in range(int(a) + 4, int(c) - 4, 6): d.line([(q, e - 10), (q, e - 3)], fill=(120, 126, 136))
            k = max(1, w * h)
            for i in range(k):
                qx, qy = a + 16 + (i % w) * T, b + 4 + (i // w) * T
                col = [(176, 110, 70), (90, 98, 112), (196, 150, 90)][(x + y + i) % 3]
                d.ellipse([qx - 11, qy - 9, qx + 11, qy + 7], fill=col, outline=INK); d.ellipse([qx - 8, qy - 7, qx + 8, qy + 3], fill=[(196, 96, 50), (226, 190, 110), (120, 150, 80)][(x + i) % 3])
                d.line([(qx + 4, qy - 5), (qx + 13, qy - 14)], fill=(200, 206, 214), width=2)
                for s_ in (-4, 2): d.arc([qx + s_ - 3, qy - 22, qx + s_ + 3, qy - 10], 90, 270, fill=(236, 240, 244))
        room.add(e, draw); room.lamp((a + c) / 2, b + 6, 50, 0.6)
    return item


def kulissentuer(stil="blockhaus", was="personal"):
    """Tuer im Durchgang, die nach Kulisse aussieht: Blatt in der Farbe der Wand, nur Fuge und Griff. Das Feld bleibt begehbar (walk=True)."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("kulissentuer", (a + c) / 2, (b + e) / 2, was)
        col = inroom.WALLS[stil][0]

        def draw(d, im):
            quer = any(room.kind[y][q] == "wall" for q in (x - 1, x + w) if 0 <= q < room.w)       # Wand links/rechts: Blatt liegt quer im Durchgang
            if quer:
                d.rectangle([a, b + 2, c - 1, b + 12], fill=col, outline=dark(col, 0.5))
                for q in range(int(a) + 4, int(c), 7): d.line([(q, b + 3), (q, b + 11)], fill=dark(col, 0.8))
                d.rectangle([c - 8, b + 6, c - 5, b + 9], fill=dark(col, 0.45))
            else:
                d.rectangle([a + 10, b, a + 20, e - 1], fill=col, outline=dark(col, 0.5))
                for q in range(int(b) + 4, int(e), 7): d.line([(a + 11, q), (a + 19, q)], fill=dark(col, 0.8))
                d.rectangle([a + 13, e - 8, a + 16, e - 5], fill=dark(col, 0.45))
        room.add(b - 800, draw)
    return item


def durchgang(art="schott", quer=None):
    """Offene Tuer im Durchgang zwischen zwei Raumteilen (begehbar, walk=True): Schwelle und aufgeschlagenes Blatt; kuehl = Kuehlzelle mit Streifenvorhang.
    quer: True = man geht nach Norden/Sueden durch, False = nach Westen/Osten, None = so, wie die Waende daneben stehen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        col = {"schott": (176, 186, 198), "holz": (150, 104, 62), "glas": (190, 226, 238), "eis": (196, 232, 246), "kuehl": (232, 238, 244)}[art]

        def draw(d, im):
            q_ = any(room.kind[y][q] == "wall" for q in (x - 1, x + w) if 0 <= q < room.w) if quer is None else quer
            if art == "kuehl":
                if q_:
                    d.rectangle([a, b + 8, c - 1, b + 22], fill=(110, 124, 140), outline=INK); d.rectangle([a, b, a + 6, b + 27], fill=col, outline=INK); d.rectangle([a + 2, b + 18, a + 4, b + 23], fill=(60, 66, 76))
                    for u in range(int(a) + 8, int(c) - 3, 5): d.rectangle([u, b + 9, u + 3, b + 21], fill=EIS1)
                else:
                    d.rectangle([a + 9, b, a + 22, e - 1], fill=(110, 124, 140), outline=INK); d.rectangle([a + 3, b, a + 29, b + 6], fill=col, outline=INK); d.rectangle([a + 23, b + 2, a + 27, b + 4], fill=(60, 66, 76))
                    for v in range(int(b) + 8, int(e) - 3, 5): d.rectangle([a + 10, v, a + 21, v + 3], fill=EIS1)
                return
            if q_:
                d.rectangle([a, b + 12, c - 1, b + 18], fill=dark(col, 0.55)); d.rectangle([a, b + 2, a + 4, b + 26], fill=col, outline=INK)
            else:
                d.rectangle([a + 12, b, a + 18, e - 1], fill=dark(col, 0.55)); d.rectangle([a + 4, b, a + 26, b + 4], fill=col, outline=INK)
        room.add(b - 800, draw)
    return item


def abholfenster_oben():
    """Abholfenster in einer Sued- oder Seitenwand, von oben gesehen: Glasschlitz quer durch die Mauer, Ablage nach draussen, Nummernleuchte"""
    def deco(room, d, im, px, py, pw, ph):
        x, y = px // T, py // T
        fl = lambda a, b: 0 <= a < room.w and 0 <= b < room.h and room.kind[b][a] not in ("wall", "void")
        if fl(x, y - 1) or fl(x, y + 1):
            d.rectangle([px + 3, py + 6, px + T - 4, py + T - 7], fill=(190, 226, 238), outline=INK); d.line([(px + 16, py + 6), (px + 16, py + T - 7)], fill=(250, 250, 250))
            v = py + T - 6 if fl(x, y - 1) else py
            d.rectangle([px + 1, v, px + T - 2, v + 5], fill=(214, 190, 150), outline=INK); d.rectangle([px + 12, v + 1, px + 20, v + 4], fill=(120, 240, 150))
        else:
            d.rectangle([px + 6, py + 3, px + T - 7, py + T - 4], fill=(190, 226, 238), outline=INK); d.line([(px + 6, py + 16), (px + T - 7, py + 16)], fill=(250, 250, 250))
            u = px + T - 6 if fl(x - 1, y) else px
            d.rectangle([u, py + 1, u + 5, py + T - 2], fill=(214, 190, 150), outline=INK); d.rectangle([u + 1, py + 12, u + 4, py + 20], fill=(120, 240, 150))
    return deco


def tafel_karte():
    """Tageskarte als Kreidetafel (ohne lesbare Schrift)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 4, px + pw - 3, py + ph - 7
        d.rectangle([a, b, c, e], fill=(36, 44, 40), outline=HOLZ3, width=2)
        for i in range(max(1, int((e - b - 6) / 4))):
            v = b + 4 + i * 4
            d.line([(a + 4, v), (a + 4 + (c - a - 16) * (0.45 + 0.4 * N.hash2(i, px, 5)), v)], fill=(236, 236, 226)); d.point((c - 6, v), fill=GELB)
    return deco


def theke(front="wood", top=(214, 178, 128), items=("register",), gast="s", rolle="theke", personal=1, hgt=13, selbst=False):
    """Tresen als Feldstueck, waagrecht oder senkrecht. gast = Seite der Gaeste ('n', 's', 'e', 'w'): dort entstehen je Feld die Stellen theke, kasse
    (Kasse steht drauf) oder buffet (selbst=True: Essen zum Selbstholen), gegenueber die Stellen personal. So liegen sie auch bei senkrechten Tresen richtig."""
    import infurn as F

    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        its = [items] if isinstance(items, str) else list(items)
        cells = [(x + i, y + j) for j in range(h) for i in range(w)]
        dx, dy = {"s": (0, 1), "n": (0, -1), "e": (1, 0), "w": (-1, 0)}[gast]
        for k, (qx, qy) in enumerate(cells):
            it = its[k * len(its) // len(cells)]
            art = "kasse" if it == "register" else "buffet" if (selbst and it in F.BUFFET) else "theke"
            room.spot(art, (qx + dx + 0.5) * T, (qy + dy + 0.5) * T, *((it,) if art == "buffet" else ()))
        for i in range(personal):
            qx, qy = cells[(2 * i + 1) * len(cells) // (2 * personal)]
            room.spot("personal", (qx - dx + 0.5) * T, (qy - dy + 0.5) * T, rolle)

        def draw(d, im):
            r = rng_of(x, y, 7)
            room.shadow(a, b, c, e)
            F.box(d, a, b + hgt, c, e, hgt, top, F.FRONT[front]); F._front(d, a, e, c, hgt, front)
            if w >= h: F._tops(d, r, a + 2, b + 2, c - 2, e - hgt, its)
            else:
                for j in range(h): F._tops(d, r, a + 2, b + 2 + j * T, c - 2, b + j * T + 18, its[j * len(its) // h])
        room.add(e, draw)
    return item
