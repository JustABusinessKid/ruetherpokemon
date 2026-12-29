"""Park-Bausteine „Verkehr und Platz“: Autos und Busse im Maßstab der Parkkarte (25 Pixel je Meter: ein Stellplatz misst 62 x 125 Pixel), Stellplätze,
Fahrbahnmarkierung, Hubschrauberlandeplatz, Solardach, Ladesäule, Schranke, Notausgang im Zaun. Pixelkunst, Licht von links oben, keine Schrift, keine Marken.

    auto(base, top, x, y, seed=0, richtung=270, farbe=None, art=None)     (x, y) = Mitte; richtung 0 rechts, 90 unten, 180 links, 270 oben; art klein, limousine, kombi, van
    bus(base, top, x, y, seed=0, richtung=0, farbe=…)                     Linienbus, 12 m
    stellplatz(base, top, x, y, seed=0, art="frei")                       Markierung eines Stellplatzes (Mitte): frei, laden (grüne Fläche mit Blitz), rolli, insel (Grün mit Baum), sperr
    mittellinie(base, punkte, strich=75, luecke=110, breit=5, maske=None) gestrichelte Mittellinie entlang eines Linienzugs in Bildpixeln
    helipad(base, top, x, y, seed=0, R=256)                               Landeplatz mit H und Randfeuern
    solardach(base, top, x, y, seed=0, w=380, h=170)                      Carport mit Solarplatten (top), (x, y) = linke obere Ecke
    ladesaeule, schranke, notausgang(base, top, x, y, seed=0)             kleine Dinge, (x, y) = Fuß
    KATALOG = {name: funktion}"""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw

_H = pathlib.Path(__file__).resolve().parent
if str(_H.parent / "stadt") not in sys.path: sys.path.append(str(_H.parent / "stadt"))
import k_boden as KB, k_wald as KW        # noqa: E402

N = KB.N
INK, REIFEN = (26, 28, 34), (34, 36, 42)
LACK = [(244, 246, 246), (244, 246, 246), (198, 204, 210), (198, 204, 210), (112, 120, 130), (40, 44, 54), (40, 44, 54), (44, 88, 168), (44, 88, 168), (178, 46, 42), (236, 192, 48), (44, 112, 78)]
WEISS = (232, 232, 224)
GLAS = [(168, 200, 216), (62, 82, 104), (38, 52, 70)]
MASSE = {"klein": (92, 42), "limousine": (112, 45), "kombi": (116, 46), "van": (120, 50)}      # Länge, Breite der Autos in Pixeln


def _d(c, f): return tuple(int(v * f) for v in c)
def _h(c, a): return tuple(min(255, int(v + (255 - v) * a)) for v in c)


@functools.lru_cache(400)
def _autobild(farbe, art, richtung):
    """Auto von oben, Front nach oben gezeichnet, dann gedreht -> RGBA, Mitte = Bildmitte"""
    L, B = MASSE[art]; w, h = B + 12, L + 8; im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 6, 4, 6 + B - 1, 4 + L - 1; c = farbe; mx = w // 2
    for y in (y0 + 14, y1 - 30):
        d.rectangle([x0 - 2, y, x0 + 3, y + 16], fill=REIFEN); d.rectangle([x1 - 3, y, x1 + 2, y + 16], fill=REIFEN)
    d.rounded_rectangle([x0, y0, x1, y1], 10, fill=c, outline=INK); d.line([(x0 + 2, y0 + 12), (x0 + 2, y1 - 10)], fill=_h(c, .45), width=2); d.line([(x1 - 2, y0 + 12), (x1 - 2, y1 - 10)], fill=_d(c, .72), width=2)
    dach0, dach1 = y0 + int(L * {"klein": .38, "limousine": .40, "kombi": .36, "van": .26}[art]), y0 + int(L * {"klein": .84, "limousine": .72, "kombi": .86, "van": .90}[art])
    d.polygon([(x0 + 5, dach0 - 12), (x1 - 5, dach0 - 12), (x1 - 8, dach0 + 2), (x0 + 8, dach0 + 2)], fill=GLAS[1], outline=INK); d.line([(x0 + 10, dach0 - 9), (x0 + 16, dach0 - 1)], fill=GLAS[0], width=2)                      # Frontscheibe
    d.polygon([(x0 + 8, dach1 - 2), (x1 - 8, dach1 - 2), (x1 - 6, dach1 + 8), (x0 + 6, dach1 + 8)], fill=GLAS[1], outline=INK)
    for a, b in ((x0 + 3, x0 + 7), (x1 - 7, x1 - 3)): d.rectangle([a, dach0 + 3, b, dach1 - 3], fill=GLAS[2]); d.line([(a, (dach0 + dach1) // 2), (b, (dach0 + dach1) // 2)], fill=c, width=2)
    d.rectangle([x0 + 8, dach0 + 2, x1 - 8, dach1 - 2], fill=_h(c, .16)); d.line([(x0 + 9, dach0 + 4), (x0 + 9, dach1 - 5)], fill=_h(c, .55)); d.line([(x1 - 9, dach0 + 4), (x1 - 9, dach1 - 5)], fill=_d(c, .8))
    if art in ("kombi", "van"): d.line([(x0 + 12, dach0 + 6), (x0 + 12, dach1 - 6)], fill=_d(c, .6)); d.line([(x1 - 12, dach0 + 6), (x1 - 12, dach1 - 6)], fill=_d(c, .6))
    d.line([(x0 + 10, y0 + 8), (x0 + 12, dach0 - 14)], fill=_d(c, .84)); d.line([(x1 - 10, y0 + 8), (x1 - 12, dach0 - 14)], fill=_d(c, .84))
    for a in (x0 + 3, x1 - 11): d.rectangle([a, y0 + 1, a + 8, y0 + 4], fill=(255, 248, 210)); d.rectangle([a, y1 - 3, a + 8, y1 - 1], fill=(206, 40, 36))
    d.rectangle([mx - 7, y1 - 3, mx + 7, y1 - 1], fill=(238, 240, 240)); d.polygon([(x0 - 4, dach0 - 6), (x0, dach0 - 10), (x0, dach0 - 3)], fill=c, outline=INK); d.polygon([(x1 + 4, dach0 - 6), (x1, dach0 - 10), (x1, dach0 - 3)], fill=c, outline=INK)
    return im.transpose({0: Image.ROTATE_270, 90: Image.ROTATE_180, 180: Image.ROTATE_90}[richtung]) if richtung != 270 else im


def _setz(base, im, x, y, schatten=(6, 5)):
    w, h = im.size; a, b = int(x) - w // 2, int(y) - h // 2
    m = np.zeros((base.height, base.width), bool); al = np.asarray(im)[..., 3] > 0; X, Y = a + schatten[0], b + schatten[1]
    x0, y0, x1, y1 = max(0, X), max(0, Y), min(base.width, X + w), min(base.height, Y + h)
    if x1 > x0 and y1 > y0:                                                       # Schatten nur im kleinen Ausschnitt rechnen
        q = np.array(base.crop((x0, y0, x1, y1))); s = al[y0 - Y:y1 - Y, x0 - X:x1 - X]; q[s, :3] = (q[s, :3] * .66 + np.array(KB.P.SHADOW) * .34).astype(np.uint8); base.paste(Image.fromarray(q), (x0, y0))
    KW._rand(base, im, a, b)


def auto(base, top, x, y, seed=0, richtung=270, farbe=None, art=None):
    f = farbe or LACK[int(N.hash2(seed, 3, 71) * len(LACK))]; a = art or ("klein", "limousine", "kombi", "kombi", "limousine", "van")[int(N.hash2(seed, 5, 72) * 6)]
    _setz(base, _autobild(tuple(f), a, int(richtung) % 360), x, y)


@functools.lru_cache(40)
def _busbild(farbe, richtung):
    L, B = 300, 66; im = Image.new("RGBA", (L + 8, B + 12), (0, 0, 0, 0)); d = ImageDraw.Draw(im); x0, y0, x1, y1 = 4, 6, 4 + L - 1, 6 + B - 1; c = farbe
    for x in (x0 + 44, x1 - 70): d.rectangle([x, y0 - 2, x + 26, y1 + 2], fill=REIFEN)
    d.rounded_rectangle([x0, y0, x1, y1], 8, fill=c, outline=INK); d.rectangle([x0 + 4, y0 + 3, x1 - 14, y0 + 6], fill=_h(c, .4)); d.rectangle([x0 + 4, y1 - 7, x1 - 14, y1 - 3], fill=_d(c, .72))
    d.rectangle([x1 - 12, y0 + 5, x1 - 4, y1 - 5], fill=GLAS[1], outline=INK); d.line([(x1 - 10, y0 + 10), (x1 - 6, y0 + 20)], fill=GLAS[0], width=2)
    for x in range(x0 + 14, x1 - 40, 74): d.rectangle([x, y0 + 14, x + 52, y1 - 14], fill=_h(c, .16), outline=_d(c, .8)); d.line([(x + 2, y0 + 16), (x + 50, y0 + 16)], fill=_h(c, .5))
    d.rectangle([x0 + 40, y0 + 20, x0 + 74, y1 - 20], fill=(226, 230, 232), outline=INK)
    for q in range(x0 + 46, x0 + 72, 6): d.line([(q, y0 + 24), (q, y1 - 24)], fill=(150, 156, 162))
    for y in (y0 + 4, y1 - 12): d.rectangle([x1 - 2, y, x1, y + 8], fill=(255, 248, 210)); d.rectangle([x0, y, x0 + 2, y + 8], fill=(206, 40, 36))
    return im.rotate(-richtung, expand=True) if richtung else im


def bus(base, top, x, y, seed=0, richtung=0, farbe=(40, 104, 184)): _setz(base, _busbild(tuple(farbe), int(richtung) % 360), x, y, (10, 8))


def _abrieb(base, box, farbe, seed, x0w, y0w, anteil=.9):
    """Farbe auf dem Asphalt, etwas abgefahren (Zufall nach Weltpixeln)"""
    a, b, c, e = max(0, box[0]), max(0, box[1]), min(base.width, box[2]), min(base.height, box[3])
    if c <= a or e <= b: return
    q = np.array(base.crop((a, b, c, e))); Y, X = np.mgrid[b:e, a:c]; m = N.hash2((X + x0w) // 2, (Y + y0w) // 2, seed) < anteil; q[m, :3] = farbe; base.paste(Image.fromarray(q), (a, b))


def stellplatz(base, top, x, y, seed=0, art="frei", lang=125, breit=62):
    x, y = int(x), int(y); U = KB.URSPRUNG; a, b, o, u = x - breit // 2, x + breit // 2, y - lang // 2, y + lang // 2
    if art == "laden": _abrieb(base, (a + 3, o + 3, b - 2, u - 2), (74, 142, 96), 5, *U, .80)
    if art == "insel":
        with KB._fenster(base, a + 4, o + 4, breit - 8, lang - 8) as (q, X, Y):
            if q is not None: KB._male(q, np.ones(X.shape, bool), X + U[0], Y + U[1], "gruen", 3)            # Muster nach Weltpixeln (KB.flaeche rechnet in Bildpixeln und gäbe Nähte)
        d = ImageDraw.Draw(base); d.rectangle([a + 2, o + 2, b - 2, u - 2], outline=(150, 146, 134)); d.rectangle([a + 3, o + 3, b - 3, u - 3], outline=(214, 210, 198), width=2)
        KW.baum(base, top, x, y + 6, seed % 50 + 1, "linde", 36 + seed % 9); return
    for q in (a, b): _abrieb(base, (q - 2, o, q + 2, u), WEISS, 7, *U, .92)
    if art == "sperr":
        for k in range(0, lang + breit, 22):
            for t in range(0, breit, 2):
                yy = o + k - t
                if o <= yy < u: _abrieb(base, (a + t, yy, a + t + 2, yy + 5), WEISS, 8, *U, .85)
    if art == "laden": d = ImageDraw.Draw(base); d.polygon([(x + 5, y - 20), (x - 10, y + 4), (x - 1, y + 4), (x - 6, y + 22), (x + 11, y - 4), (x + 2, y - 4)], fill=WEISS)
    if art == "rolli": d = ImageDraw.Draw(base); d.rectangle([x - 20, y - 20, x + 20, y + 20], fill=(46, 96, 170)); d.ellipse([x - 10, y - 4, x + 8, y + 14], outline=WEISS, width=3); d.line([(x - 2, y - 14), (x - 2, y + 2), (x + 8, y + 2), (x + 12, y + 12)], fill=WEISS, width=3); d.ellipse([x - 5, y - 18, x + 1, y - 12], fill=WEISS)


def mittellinie(base, punkte, strich=75, luecke=110, breit=5, maske=None, farbe=WEISS, versatz=0.0):
    """punkte in Bildpixeln (ganze Weltpixel minus Ursprung). maske: bool in Bildgröße, nur dort wird gemalt. -> Länge"""
    im = Image.new("1", base.size, 0); d = ImageDraw.Draw(im); s = versatz; per = strich + luecke
    for (ax, ay), (bx, by) in zip(punkte, punkte[1:]):
        L = math.hypot(bx - ax, by - ay)
        if L < 1: continue
        ux, uy = (bx - ax) / L, (by - ay) / L; k = math.floor(s / per); r = breit / 2
        while k * per < s + L:
            a, b = max(0.0, k * per - s), min(L, k * per + strich - s); k += 1
            if b <= a: continue
            p = [(ax + ux * t - uy * v, ay + uy * t + ux * v) for t, v in ((a, -r), (b, -r), (b, r), (a, r))]
            if max(q[0] for q in p) < 0 or max(q[1] for q in p) < 0 or min(q[0] for q in p) > base.width or min(q[1] for q in p) > base.height: continue
            d.polygon([(math.floor(x + .5), math.floor(y + .5)) for x, y in p], fill=1)
        s += L
    m = np.asarray(im)
    if maske is not None: m = m & maske
    if m.any():
        a = np.array(base); ys, xs = np.nonzero(m); g = N.hash2((xs + KB.URSPRUNG[0]) // 2, (ys + KB.URSPRUNG[1]) // 2, 9) < .93; a[ys[g], xs[g], :3] = farbe; base.paste(Image.fromarray(a))
    return s


def helipad(base, top, x, y, seed=0, R=256):
    d = ImageDraw.Draw(base); x, y = int(x), int(y)
    if x + R <= 0 or y + R <= 0 or x - R >= base.width or y - R >= base.height: return
    d.ellipse([x - R, y - R, x + R, y + R], fill=(74, 80, 90), outline=INK)
    q = np.array(base.crop((max(0, x - R), max(0, y - R), min(base.width, x + R), min(base.height, y + R))))
    if q.size:
        Y, X = np.mgrid[max(0, y - R):max(0, y - R) + q.shape[0], max(0, x - R):max(0, x - R) + q.shape[1]]; m = ((X - x) ** 2 + (Y - y) ** 2 < (R - 3) ** 2); h = N.hash2(X + KB.URSPRUNG[0], Y + KB.URSPRUNG[1], 21); q[m & (h < .12), :3] = (66, 72, 82); q[m & (h > .93), :3] = (88, 94, 104)
        q[m & (((X + KB.URSPRUNG[0]) % 128 == 0) | ((Y + KB.URSPRUNG[1]) % 128 == 0)), :3] = (58, 62, 72); base.paste(Image.fromarray(q), (max(0, x - R), max(0, y - R)))
    d = ImageDraw.Draw(base); d.ellipse([x - R + 14, y - R + 14, x + R - 14, y + R - 14], outline=WEISS, width=12); r = int(R * .30)
    for a in (-1, 1): d.rectangle([x + a * r - 14, y - int(r * 1.35), x + a * r + 14, y + int(r * 1.35)], fill=WEISS)
    d.rectangle([x - r, y - 13, x + r, y + 13], fill=WEISS)
    for i in range(16):
        w = math.pi * i / 8; a, b = x + (R - 5) * math.cos(w), y + (R - 5) * math.sin(w); d.ellipse([a - 4, b - 4, a + 4, b + 4], fill=(120, 230, 150), outline=INK)


def solardach(base, top, x, y, seed=0, w=380, h=170):
    m = np.zeros((base.height, base.width), bool); m[max(0, y + 16):max(0, y + h + 16), max(0, x + 22):max(0, x + w + 22)] = True; KB.schatte(base, m); d = ImageDraw.Draw(top)
    d.rectangle([x, y, x + w, y + h], fill=(206, 212, 218), outline=INK); d.rectangle([x, y + h, x + w, y + h + 7], fill=(140, 148, 156), outline=INK)
    for i in range((w - 10) // 46):
        for j in range((h - 10) // 40):
            a, b = x + 6 + i * 46, y + 6 + j * 40; d.rectangle([a, b, a + 42, b + 36], fill=(36, 60, 118), outline=(24, 38, 78))
            for q in range(a + 7, a + 42, 7): d.line([(q, b + 1), (q, b + 35)], fill=(58, 86, 150))
            d.line([(a + 1, b + 18), (a + 41, b + 18)], fill=(58, 86, 150)); d.line([(a + 4, b + 14), (a + 14, b + 4)], fill=(128, 164, 220))


def ladesaeule(base, top, x, y, seed=0):
    d = ImageDraw.Draw(base); x, y = int(x), int(y); d.rectangle([x - 2, y - 3, x + 14, y + 6], fill=(40, 46, 54)); d.rectangle([x - 6, y - 26, x + 6, y], fill=(236, 240, 240), outline=INK); d.rectangle([x - 4, y - 23, x + 4, y - 16], fill=(60, 180, 110)); d.line([(x + 6, y - 14), (x + 11, y - 8), (x + 7, y - 2)], fill=INK, width=2)


def schranke(base, top, x, y, seed=0, laenge=150):
    d = ImageDraw.Draw(base); x, y = int(x), int(y); d.rectangle([x - 8, y - 30, x + 8, y], fill=(230, 196, 60), outline=INK); d.rectangle([x - 5, y - 27, x + 5, y - 19], fill=(60, 66, 76)); d = ImageDraw.Draw(top)
    for i in range(0, laenge, 18): d.rectangle([x + 8 + i, y - 27, x + 8 + min(laenge, i + 18), y - 21], fill=(214, 52, 46) if (i // 18) % 2 else (246, 246, 240), outline=None)
    d.line([(x + 8, y - 28), (x + 8 + laenge, y - 28)], fill=INK); d.line([(x + 8, y - 20), (x + 8 + laenge, y - 20)], fill=INK)


def notausgang(base, top, x, y, seed=0):
    """Tor im Zaun mit grünem Zeichen: (x, y) = Mitte am Boden; der Durchgang bleibt frei (Pfosten links und rechts, Schild in top)"""
    x, y = int(x), int(y); d = ImageDraw.Draw(base)
    for q in (-48, 48): d.rectangle([x + q - 5, y - 44, x + q + 5, y + 4], fill=(120, 128, 134), outline=INK); d.line([(x + q - 3, y - 42), (x + q - 3, y + 2)], fill=(196, 204, 208))
    d = ImageDraw.Draw(top); d.rectangle([x - 52, y - 58, x + 52, y - 50], fill=(150, 158, 164), outline=INK); d.rectangle([x - 26, y - 70, x + 26, y - 44], fill=(28, 138, 78), outline=INK); d.rectangle([x - 24, y - 68, x + 24, y - 46], outline=(226, 246, 232))
    d.ellipse([x - 10, y - 66, x - 5, y - 61], fill=(240, 250, 244)); d.line([(x - 8, y - 60), (x - 4, y - 54), (x - 10, y - 49)], fill=(240, 250, 244), width=2); d.line([(x - 4, y - 54), (x + 1, y - 50)], fill=(240, 250, 244), width=2); d.polygon([(x + 8, y - 62), (x + 18, y - 57), (x + 8, y - 52)], fill=(240, 250, 244))


KATALOG = {"auto": auto, "bus": bus, "stellplatz": stellplatz, "helipad": helipad, "solardach": solardach, "ladesaeule": ladesaeule, "schranke": schranke, "notausgang": notausgang,
           **{f"stellplatz.{a}": functools.partial(stellplatz, art=a) for a in ("laden", "rolli", "insel", "sperr")}}
