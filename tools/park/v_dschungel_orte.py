"""Dschungelabenteuer der Parkkarte: die benannten Häuser (gehört zu v_dschungel.py, Maler „dschungel“). GEBAEUDE je Kennung: Angaben für k_bau oder eigene Funktion
(base, top, fe, ort); EXTRAS = [(Kiste in Feldern, Funktion (base, top, fe))] zeichnet nach den Dingen, was auf und an den Häusern noch fehlt."""
import math
import numpy as np
from PIL import Image, ImageDraw
import karte as K, k_wald as KW, k_boden as KB, k_bau as KU, k_hafen as KF
import v_dschungel_fels as DF, v_dschungel_gruen as DG, v_dschungel_bauten as DB, v_dschungel_pyramide as DP, v_dschungel_dinge as DD

N, TP, INK = KB.N, 32, (30, 24, 22)
S, H, G, M, B = DD.S, DD.H, DD.G, DD.M, DD.B


def _in(ort, s, t):
    """Stelle im Viereck des Orts: s, t = 0 … 1 (West nach Ost, Nord nach Süd), egal wie die Ecken der JSON laufen"""
    P = sorted(ort["umriss"][:4], key=lambda p: p[1]); a, b = sorted(P[:2]), sorted(P[2:]); return tuple((a[0][i] * (1 - s) + a[1][i] * s) * (1 - t) + (b[0][i] * (1 - s) + b[1][i] * s) * t for i in (0, 1))


def _stueck(ort, s0, t0, s1, t1): return [_in(ort, s0, t0), _in(ort, s1, t0), _in(ort, s1, t1), _in(ort, s0, t1)]


# ---------------------------------------------------------------- Station Die Rache der Inka
def _maske(b=176, h=150):
    """steinernes Riesengesicht, der offene Mund ist der Eingang"""
    im = Image.new("RGBA", (b, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); m = b // 2
    for i in range(9):                                                            # Federkranz aus Stein
        w = math.pi * (1.0 + i / 8); x, y = m + 78 * math.cos(w), 66 + 58 * math.sin(w); d.polygon([(m + 40 * math.cos(w - .16), 66 + 34 * math.sin(w - .16)), (x - 8 * math.sin(w), y + 8 * math.cos(w)), (x + 5 * math.cos(w), y + 5 * math.sin(w)), (x + 8 * math.sin(w), y - 8 * math.cos(w)), (m + 40 * math.cos(w + .16), 66 + 34 * math.sin(w + .16))], fill=((196, 84, 56), (64, 134, 140), (232, 178, 66))[i % 3], outline=INK); d.line([(m + 44 * math.cos(w), 66 + 38 * math.sin(w)), (x, y)], fill=(250, 236, 200))
    d.polygon([(m - 62, h - 1), (m - 58, 52), (m - 40, 34), (m + 40, 34), (m + 58, 52), (m + 62, h - 1)], fill=G[2], outline=INK); d.polygon([(m - 60, h - 2), (m - 56, 53), (m - 40, 36), (m - 24, 36), (m - 42, 60), (m - 46, h - 2)], fill=G[0]); d.polygon([(m + 60, h - 2), (m + 56, 53), (m + 42, 40), (m + 46, 70), (m + 50, h - 2)], fill=G[4])
    d.rectangle([m - 46, 38, m + 46, 50], fill=G[1], outline=INK); [d.ellipse([x - 4, 40, x + 4, 48], fill=(64, 134, 140) if i % 2 else (196, 84, 56), outline=INK) for i, x in enumerate(range(m - 38, m + 42, 15))]
    for s in (-1, 1):
        x = m + s * 26; d.polygon([(x - 17, 66), (x, 58), (x + 17, 66), (x, 76)], fill=(34, 24, 20), outline=INK); d.ellipse([x - 7, 60, x + 7, 74], fill=(255, 190, 70)); d.ellipse([x - 3, 63, x + 3, 71], fill=(255, 246, 200)); d.line([(x - 20 * s, 58), (x + 16 * s, 53)], fill=G[5], width=4); d.ellipse([m + s * 58 - 9, 78, m + s * 58 + 9, 104], fill=(232, 178, 66), outline=INK); d.ellipse([m + s * 58 - 4, 85, m + s * 58 + 4, 97], fill=G[4], outline=INK)
    d.polygon([(m - 7, 64), (m + 7, 64), (m + 14, 90), (m - 14, 90)], fill=G[1], outline=INK); d.line([(m - 5, 66), (m - 11, 88)], fill=G[0], width=2); d.polygon([(m - 34, h - 1), (m - 30, 98), (m + 30, 98), (m + 34, h - 1)], fill=(24, 16, 15), outline=INK)
    for x in range(m - 27, m + 24, 11): d.polygon([(x, 98), (x + 5, 108), (x + 10, 98)], fill=(250, 240, 212), outline=INK)
    d.polygon([(m - 14, h - 1), (m - 10, 122), (m + 10, 122), (m + 14, h - 1)], fill=(150, 74, 26)); d.polygon([(m - 8, h - 1), (m - 5, 132), (m + 5, 132), (m + 8, h - 1)], fill=(246, 166, 64)); DD.moos(im, 3, .75); return im


def inka(base, top, fe, ort):
    """überwuchertes Heiligtum: Palmdach auf Quaderwänden, vier Stufentürme an den Ecken, in der Mitte das Steingesicht"""
    f = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; ru = dict(stil="pk_ruine", dach="pk_ruine", form="flach", zeug=[])
    fe.bau(base, top, [dict(polygon=ort["umriss"], stil="pk_ruine", dach="pk_stroh", form="sattel", hoehe=78, winkel=0, seed=12, zeug=[("pk_busch", -.9, -.8), ("pk_farn", -.55, .3), ("pk_palme", .62, -.7), ("pk_farn", .3, -.4), ("pk_busch", .88, .5), ("pk_bluete", -.25, -.8), ("pk_farn", .72, .2), ("pk_farn", -.75, .75)])], sperre=False)
    fe.bau(base, top, [dict(polygon=f(308.0, 87.7, 312.6, 91.9), hoehe=60, seed=30, **ru), dict(polygon=f(334.9, 87.7, 339.5, 91.9), hoehe=60, seed=33, **ru), dict(polygon=f(318.6, 86.4, 328.4, 91.9), hoehe=84, seed=21, **ru)], sperre=False)
    x, y = fe.px(323.5, 91.9); im = _maske(); KW._rand(base, im, x - im.width // 2, y - im.height)
    for q in (314.4, 317.0, 330.2, 332.8): DD.KATALOG["fackel" if q in (317.0, 330.2) else "stele"](base, top, *fe.px(q, 91.6), int(q)); fe.leuchte(q, 90.4, "feuer", "orange", 2.4)
    for q, g in ((322.7, 0), (324.3, 1)): fe.leuchte(q, 89.4, "laterne", "gelb", 1.4)


# ---------------------------------------------------------------- Station Familienachterbahn
def familie(base, top, fe, ort):
    """Forscherbahnhof zwischen Ruinen: Palmdach, Bohlenwand, an beiden Enden Säulenreihen"""
    fe.bau(base, top, [dict(polygon=ort["umriss"], stil="pk_huette", dach="pk_stroh", form="sattel", hoehe=48, winkel=0, seed=18, zeug=[("pk_farn", -.7, -.5), ("pk_busch", .8, -.7), ("pk_palme", .3, .4), ("pk_farn", -.2, -.3)])], sperre=False)
    x, y = fe.px(419.2, 184.6); im = Image.new("RGBA", (120, 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.rectangle([12, 14, 108, 48], fill=H[2], outline=INK); d.rectangle([12, 14, 108, 18], fill=H[0]); d.rectangle([12, 44, 108, 48], fill=H[4])          # Zuglaterne und Bildzeichen im Giebelschild
    d.rectangle([24, 22, 62, 40], fill=(208, 74, 50), outline=INK); d.rectangle([28, 25, 38, 32], fill=(255, 214, 116), outline=INK); d.rectangle([44, 25, 54, 32], fill=(255, 214, 116), outline=INK); d.rectangle([64, 28, 90, 40], fill=(232, 178, 66), outline=INK); d.rectangle([80, 20, 86, 28], fill=INK); [d.ellipse([q - 5, 37, q + 5, 47], fill=(60, 60, 66), outline=INK) for q in (32, 54, 72, 86)]; d.ellipse([88, 14, 98, 22], fill=(236, 236, 230)); d.ellipse([95, 9, 107, 19], fill=(236, 236, 230)); KW._rand(base, im, x - 60, y - 20)
    for q in (407.0, 431.4): [DD.KATALOG["saeule"](base, top, *fe.px(q, y_), i * 5 + int(q)) for i, y_ in enumerate((186.6, 188.8))]


# ---------------------------------------------------------------- Dschungelcamp
def camp(base, top, fe, ort):
    """offene Hütte: großes Schindeldach auf Pfosten, davor die Terrasse aus Bohlen mit Grillstation, Tresen und Tischen"""
    U = [fe.px(*p) for p in _stueck(ort, 0, 0, 1, 1)]; im = Image.new("1", (fe.w, fe.h), 0); ImageDraw.Draw(im).polygon(U, fill=1); m = np.asarray(im)
    if m.any():
        ys, xs = np.nonzero(m); X, Y = xs + fe.x0, ys + fe.y0; w = math.radians(11.0); u, v = X * math.cos(w) + Y * math.sin(w), -X * math.sin(w) + Y * math.cos(w); r = np.floor(v / 11).astype(np.int64); q = np.floor(v - r * 11).astype(np.int64); st = np.floor((u + N.hash2(r, r * 0, 5) * 120) / 88).astype(np.int64); t = 1.6 + N.hash2(st, r, 6) * 1.6 + (q == 0) * 2.4 - (q == 1) * .8 + (N.hash2((X // 7), Y, 7) < .1) * .7
        a = np.array(base); a[ys, xs, :3] = DB.PLANKE[np.clip(np.rint(t), 0, 6).astype(np.int64)]; base.paste(Image.fromarray(a)); ImageDraw.Draw(base).polygon(U, outline=INK)
    fe.bau(base, top, [dict(polygon=_stueck(ort, .10, 0, 1, .74), stil="pk_offen", dach="pk_planke", form="sattel", hoehe=62, winkel=11, seed=24, zeug=[("schornstein", -.62, -.4), ("oberlicht", .1, .5), ("oberlicht", .35, .5), ("pk_farn", .8, -.6), ("pk_busch", -.9, .7)])], sperre=False)
    P = lambda s, t: fe.px(*_in(ort, s, t)); K_ = DD.KATALOG
    for n, s, t, o in (("grill", .13, .90, {}), ("feuerstelle", .055, .50, {}), ("fass", .05, .30, dict(seed=1)), ("kisten", .05, .72, dict(seed=2)), ("buffet", .42, .86, dict(seed=1)), ("tisch", .60, .93, dict(seed=1)), ("tisch", .74, .87, dict(seed=2)), ("tisch", .88, .94, dict(seed=3)), ("tisch", .30, .97, dict(seed=4)), ("laterne", .985, .80, {}), ("laterne", .015, .985, {}), ("laterne", .985, .985, {}), ("laterne", .50, .99, {})): K_[n](base, top, *P(s, t), **o)
    E = [_in(ort, s, t) for s, t in ((0, .16), (0, 1), (.5, 1), (1, 1), (1, .76))]
    for a, b in zip(E, E[1:]): DD.male_zaun(base, fe, a, b, 18)
    for a, b in (((.02, .985), (.5, .99)), ((.5, .99), (.985, .985))): p, q = _in(ort, *a), _in(ort, *b); fe.leuchte(p[0], p[1] - 1.7, "kette", "warm", 2.4, nach=(q[0], q[1] - 1.7)); _kette(top, fe.px(p[0], p[1] - 1.7), fe.px(q[0], q[1] - 1.7))
    fe.leuchte(*_in(ort, .10, .87), "feuer", "orange", 3.0); fe.leuchte(*_in(ort, .055, .49), "feuer", "orange", 3.0); [fe.leuchte(*_in(ort, s, .82), "laterne", "warm", 3.0) for s in (.35, .6, .85)]


def _kette(top, a, b):
    d = ImageDraw.Draw(top); n = 14; P = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n + 14 * math.sin(math.pi * i / n)) for i in range(n + 1)]; d.line(P, fill=INK)
    for i, (x, y) in enumerate(P[1:-1]): d.ellipse([x - 3, y, x + 3, y + 7], fill=((255, 206, 104), (238, 104, 72), (112, 196, 180))[i % 3], outline=INK)


# ---------------------------------------------------------------- Kleines an den übrigen Häusern
def _tafel(base, fe, x, y, z, r=13):
    d = ImageDraw.Draw(base); a, b = fe.px(x, y); DB.schildchen(d, a, b, z, r)


def cafe(base, top, fe):
    """Forscherlager am Expeditionscafé: Zelte im Hof dahinter, Funkmast, Kartentisch, Markise vor der Front"""
    for n, x, y, o in (("funkmast", 270.9, 127.0, {}),): DD.KATALOG[n](base, top, *fe.px(x, y), **o)
    d = ImageDraw.Draw(top); A, Z = np.array(fe.px(279.4, 131.4)), np.array(fe.px(283.0, 129.5)); n = 7
    for i in range(n):
        p, q = A + (Z - A) * i / n, A + (Z - A) * (i + 1) / n; d.polygon([tuple(p), tuple(q), tuple(q + (9, 24)), tuple(p + (9, 24))], fill=(196, 84, 56) if i % 2 else (250, 236, 200), outline=(96, 48, 30))


def schweber(base, top, fe):
    """Rollenbock über dem Dach, darüber laufen die Seile; auf der Westseite des Dachs ein Tuch mit einer Gondel, die Tür darunter liegt in der schmalen Westwand"""
    cx, cy = fe.px(308.6, 149.4); w = math.radians(-19); d = ImageDraw.Draw(base); f = lambda P: [(cx + a * math.cos(w) - b * math.sin(w), cy + a * math.sin(w) + b * math.cos(w)) for a, b in P]
    d.polygon(f([(-37, -43), (43, -43), (43, 49), (-37, 49)]), fill=(70, 44, 24)); d.polygon(f([(-40, -46), (40, -46), (40, 46), (-40, 46)]), fill=(246, 236, 208), outline=INK); d.polygon(f([(-35, -41), (35, -41), (35, 41), (-35, 41)]), fill=(58, 128, 126)); [d.line(f([(-35, -30 + q), (35, -22 + q)]), fill=(214, 238, 226), width=2) for q in (0, 6)]; d.line(f([(0, -24), (0, -6)]), fill=(250, 244, 220), width=4)
    d.polygon(f([(-20, -6), (20, -6), (24, 4), (20, 30), (-20, 30), (-24, 4)]), fill=(236, 184, 66), outline=INK); d.polygon(f([(-15, 1), (-3, 1), (-3, 13), (-17, 13)]), fill=(214, 240, 242), outline=INK); d.polygon(f([(3, 1), (15, 1), (17, 13), (3, 13)]), fill=(214, 240, 242), outline=INK); d.line(f([(-22, 19), (22, 19)]), fill=(196, 84, 56), width=4)
    x, y = fe.px(315.55, 149.6); d = ImageDraw.Draw(top); DD.schatt(base, [(x - 10, y + 40), (x + 74, y + 40)], 10)
    for s in (-1, 1): d.line([(x + s * 40, y + 34), (x + s * 24, y - 6)], fill=INK, width=11); d.line([(x + s * 40, y + 34), (x + s * 24, y - 6)], fill=B[1], width=7)
    d.rectangle([x - 34, y - 12, x + 34, y - 2], fill=H[2], outline=INK); d.line([(x - 33, y - 11), (x + 33, y - 11)], fill=H[0])
    for s in (-9, 9): d.ellipse([x + s - 8, y - 20, x + s + 8, y - 4], fill=(232, 178, 66), outline=INK); d.ellipse([x + s - 3, y - 15, x + s + 3, y - 9], fill=INK)


def medizin(base, top, fe):
    """grünes Kreuz als Stoffbahn auf dem Dach, damit man die Station aus der Bahn sieht"""
    x, y = fe.px(383.4, 194.6); w = math.radians(-35); d = ImageDraw.Draw(base); f = lambda P: [(x + a * math.cos(w) - b * math.sin(w), y + a * math.sin(w) + b * math.cos(w)) for a, b in P]
    d.polygon(f([(-48, -34), (48, -34), (48, 34), (-48, 34)]), fill=(246, 240, 224), outline=INK); d.polygon(f([(-44, -30), (44, -30), (44, 30), (-44, 30)]), fill=(38, 140, 82)); d.polygon(f([(-8, -22), (8, -22), (8, 22), (-8, 22)]), fill=(255, 255, 255)); d.polygon(f([(-24, -7), (24, -7), (24, 7), (-24, 7)]), fill=(255, 255, 255)); [d.line(f([(q, -34), (q, 34)]), fill=(196, 206, 190)) for q in (-24, 24)]


def _haus(stil, dach="pk_planke", hoehe=48, z=None, zeug=(), seed=5, **mehr): return dict(stil=dict(stil=stil, **({"zeichen": z} if z else {})), dach=dach, form="sattel", hoehe=hoehe, schild=(150, 90, 40), zeug=list(zeug), seed=seed, **mehr)


GEBAEUDE = {
    "pyramide": DP.pyramide, "inka-station": inka, "familien-station": familie, "dschungelcamp": camp, "tor-dschungel": DD.wurzeltunnel, "tor-schlucht": DD.schluchttunnel,
    "expeditionscafe": _haus("pk_huette", hoehe=54, z="kaffee", zeug=[("oberlicht", -.4, .5), ("oberlicht", .2, .5), ("schornstein", .7, -.4), ("pk_farn", -.8, -.6), ("pk_busch", .1, -.8)], seed=11),
    "schweber-station": _haus("pk_huette", hoehe=58, z="gondel", zeug=[("pk_farn", -.7, .6), ("pk_busch", -.75, -.6)], seed=14),
    "info-ds": _haus("pk_lehmhaus", hoehe=52, z="info", zeug=[("oberlicht", .3, .5), ("pk_farn", -.7, .5), ("pk_bluete", .75, -.5)], seed=17),
    "medizin-2": _haus("pk_lehmhaus", hoehe=52, z="kreuz", zeug=[("oberlicht", -.6, .5), ("mast", .8, -.5)], seed=19),
    **{k: _haus("pk_lehmhaus" if i % 2 else "pk_huette", hoehe=44, z="wc", zeug=[("oberlicht", .45, .45), ("pk_farn", -.6, -.4 + .2 * i)], seed=23 + i * 6) for i, k in enumerate(("wc-ds", "wc-ds2", "wc-ds3", "wc-ds4", "wc-ds5"))},
}
EXTRAS = [((266, 118, 288, 138), cafe), ((308, 140, 324, 158), schweber), ((372, 186, 394, 206), medizin)]
# ---------------------------------------------------------------- Szenen abseits der Wege: (Ding, x, y, Angaben, freier Halbmesser)
SZENEN = [("zelt", 272.6, 104.9, dict(seed=1), 2.2), ("feuerstelle", 276.2, 105.2, dict(seed=1), 1.0), ("teppich", 279.2, 104.4, dict(seed=1), 1.7), ("kisten", 274.6, 102.2, dict(seed=5), 1.2), ("zelt", 278.0, 101.6, dict(seed=2), 2.2),          # Forscherlager am Tempelpfad
          ("idol", 294.4, 107.9, dict(seed=1), 1.4), ("truhe", 258.4, 131.4, dict(seed=1), 1.0), ("saeule", 256.6, 131.0, dict(seed=3), .7), ("frosch", 266.6, 140.0, dict(seed=1), .9), ("wurzel", 266.9, 142.6, dict(seed=2), 1.2),
          ("grabung", 296.6, 179.4, dict(seed=1), 3.2), ("kisten", 300.0, 176.4, dict(seed=2), 1.0), ("kopf", 300.4, 172.9, dict(seed=1), 1.2), ("haengematte", 271.4, 160.2, dict(seed=1), 2.0),
          ("schild", 304.7, 143.8, dict(zeichen="gondel+bahn", seite="l"), .7), ("trommeln", 316.6, 164.0, dict(seed=1), 1.1), ("stele", 318.6, 163.4, dict(seed=2), .7), ("schlange", 322.6, 166.4, dict(seed=1), 1.5), ("saeule", 327.4, 175.0, dict(seed=4), .8), ("saeule.um", 329.6, 176.6, dict(seed=1), 1.6),
          ("zelt", 386.9, 156.6, dict(seed=1), 2.1), ("karren", 387.0, 143.6, dict(seed=4), 1.4), ("katze", 385.6, 149.8, dict(seed=1), .8), ("kopf", 372.6, 91.6, dict(seed=2), 1.3), ("saeule", 402.4, 130.6, dict(seed=2), .8), ("saeule.um", 404.6, 125.6, dict(seed=2), 1.6), ("saeule", 407.0, 126.8, dict(seed=5), .8),
          ("grabung", 414.6, 170.4, dict(seed=2), 3.2), ("zelt", 421.4, 168.6, dict(seed=2), 2.2), ("funkmast", 425.0, 168.4, {}, .9), ("feuerstelle", 419.0, 166.6, dict(seed=2), .9), ("saeule", 434.6, 164.6, dict(seed=1), .8), ("saeule", 437.0, 164.7, dict(seed=4), .8), ("saeule.um", 440.0, 165.4, dict(seed=3), 1.5),
          ("idol", 281.2, 215.6, dict(seed=2), 1.4), ("kopf", 287.6, 184.4, dict(seed=3), 1.3), ("haengematte", 395.4, 194.8, dict(seed=2), 2.0), ("trommeln", 410.4, 201.0, dict(seed=2), 1.1), ("stele", 412.4, 196.8, dict(seed=1), .8), ("schakal", 339.0, 187.8, {}, .8), ("amphoren", 355.8, 194.0, dict(seed=1), .9)]
BOEGEN = [(266.4, 116.5, 6.8, 12, 3), (294.5, 122.6, 8.0, 42, 5), (326.3, 169.0, 8.6, 53, 9)]        # Torbögen über dem Weg: Mitte, Länge, Winkel, Startwert
FREI = [(292.3, 146.4, 3.0), (383.3, 117.6, 2.6)] + [(x, y - .3, r) for _, x, y, _, r in SZENEN]


def szenen(base, top, fe):
    for n, x, y, o, r in sorted(SZENEN, key=lambda e: e[2]):
        if fe.drin(x, y, 5): DD.KATALOG[n](base, top, *fe.px(x, y), **o)
        if n in ("feuerstelle", "idol") and fe.drin(x, y, 2): fe.leuchte(x, y - .8, "feuer", "orange" if n == "feuerstelle" else "gelb", 2.8)
        if n == "zelt" and fe.drin(x, y, 2): fe.leuchte(x - .8, y - .5, "laterne", "warm", 2.4)
    for x, y, l, w, s in BOEGEN: DD.torbogen(base, top, fe, x, y, l, w, s)
    for n, x, y, o in DD.randdinge():
        if n == "fackel" and fe.drin(x, y, 2): fe.leuchte(x, y - 1.2, "feuer", "orange", 2.8)
