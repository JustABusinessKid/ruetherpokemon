"""Vorbau an Türen, die im Bild sonst keiner findet: auf Nord- und Schmalseiten, hinter Rohren, an schrägen Fassaden. Gezeichnet zuletzt, vor Schienen und Rohrbrücken (render._eingaenge).

    vorbau(base, top, x, y, vor, welt, bild, farbe=None)     x, y = linke obere Ecke des Türfelds in Bildpixeln, vor = (ax, ay) wohin man hinausgeht

Teile: Läufer mit Winkeln zur Tür hin und Lichtschein auf dem Boden davor, im Türfeld eine erleuchtete Doppeltür (base), darüber Rahmen, Vordach und Tafel mit Bildzeichen (top), zwei Lampen.
Führt die Tür nach Norden, sieht man den Vorbau von hinten: Dach, Tafel und Lampen, davor (oben im Bild) Läufer und Lichtschein."""
import functools
from PIL import Image, ImageDraw
import k_wald as KW, k_haeuser_teile as T

INK, GLUT = (30, 28, 34), ((255, 246, 196), (255, 220, 120), (244, 170, 70))
WELT = {                                                                          # Rahmen (hell, dunkel), Türblatt, Dach (Art, zwei Farben), Läufer (Fläche, Rand), Tafel
    "maschinen": (((104, 112, 124), (62, 68, 80)), (126, 52, 38), ("markise", (164, 48, 38), (246, 236, 214)), ((140, 58, 48), (222, 180, 92)), (120, 36, 28)),
    "hafen": (((244, 240, 228), (176, 168, 150)), (36, 82, 124), ("markise", (36, 70, 104), (246, 246, 240)), ((44, 86, 130), (240, 230, 196)), (36, 70, 104)),
    "dschungel": (((206, 164, 96), (128, 88, 46)), (104, 66, 36), ("stroh", (214, 178, 96), (156, 112, 52)), ((150, 62, 42), (240, 208, 130)), (112, 70, 36)),
    "polar": (((150, 108, 66), (92, 62, 40)), (160, 52, 44), ("schnee", (255, 255, 255), (206, 222, 236)), ((160, 52, 44), (236, 190, 104)), (44, 86, 130)),
    "rand": (((196, 202, 206), (112, 120, 128)), (52, 74, 96), ("markise", (164, 48, 38), (246, 236, 214)), ((78, 86, 96), (236, 196, 72)), (36, 82, 124))}
WC, INFO, ARZT = ("hf_wc", (44, 86, 130)), ("info", (30, 104, 84)), ("kreuz", (34, 132, 76))
# Türen mit Vorbau: Kennung -> (Bildzeichen, Tafelfarbe). Alle Türen auf Nord- und Schmalseiten, dazu die in schrägen Fassaden, die man dort nicht erkennt (dann ohne eigenes Portal in der Fassade)
TUEREN = {"giesshalle": ("flamme", None), "turbinenhalle": ("zahnrad", None), "schmugglergrotte": ("hf_laterne", None), "pyramide": ("sonne", (150, 60, 40)), "polarhalle": ("flocke", None), "polarhotel": ("bett", (150, 46, 40)),
          "lager": ("koffer", None), "energie": ("zahnrad", None), "kassen": ("karte", None), "medizin-1": ARZT, "familien-station": ("familie", None), "mechanikerladen": ("hammer", None), "schornstein-lounge": ("tasse", (92, 58, 34)),
          "dampfkessel": ("brot", None), "kesselhaus": ("burger", None), "markthalle": ("fisch", None), "hafenkneipe": ("krug", (128, 62, 34)), "schiffskammer": ("hf_kompass", None), "kontorhaus": ("schiff", None), "rafting-station": ("schiff", None), "eiskiosk": ("eis", (206, 96, 128)),
          "dschungelcamp": ("besteck", None), "schweber-station": ("gondel", (30, 104, 104)), "polarimbiss": ("besteck", (176, 116, 40)), "arktisstation": ("hemd", (150, 46, 40)), "forschungsstation": ("fisch", (60, 48, 42)),
          "warte-dive": ("flamme", None), "warte-mlc": ("zahnrad", None), "premium-lounge": ("krone", (44, 36, 40)), "medizin-2": ARZT, **{k: INFO for k in ("info-ha", "info-ds", "info-po")},
          **{"wc-" + k: WC for k in ("ma", "ma2", "ma4", "ma5", "ma6", "ha", "ha2", "ha3", "ha5", "ds", "ds2", "ds3", "ds4", "po")}}


@functools.lru_cache(None)
def zeichen(name):
    """Bildzeichen in heller Farbe, rund 20 x 20 Pixel: Namen aus k_haeuser_teile (doppelt groß), k_maschinen_bau (doppelt groß) und v_rand_dinge"""
    import k_maschinen_bau as MB, v_rand_dinge as D, v_hafen_haus              # noqa: F401  erst hier: sie holen render, v_hafen_haus meldet die Zeichen hf_…
    f = (252, 244, 222)
    if name in T.ZEICHEN and name not in ("kreuz", "bett", "burger", "brot"): w, h = T.zeichen_mass(name); im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); T.zeichen(ImageDraw.Draw(im), 0, 0, name, f); return im.resize((w * 2, h * 2), Image.NEAREST)
    im = Image.new("RGBA", (30, 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if name == "gondel": d.line([(3, 6), (27, 2)], fill=f, width=2); d.line([(15, 5), (15, 11)], fill=f, width=2); d.rounded_rectangle([6, 11, 24, 25], 4, fill=f); d.rectangle([9, 14, 14, 19], fill=(60, 50, 40)); d.rectangle([16, 14, 21, 19], fill=(60, 50, 40)); return im
    try: D.zeichen(d, 15, 15, name, f, .9); return im
    except KeyError: im = Image.new("RGBA", (15, 15), (0, 0, 0, 0)); MB.zeichen(ImageDraw.Draw(im), 7, 7, name); return im.resize((30, 30), Image.NEAREST)


def _boden(base, cx, cy, vor, l, rand):
    """Läufer vom Türfeld 1,6 Felder hinaus, davor ein warmer Schein"""
    ax, ay = vor; q = lambda t, r: (cx + ax * t - ay * r, cy + ay * t + ax * r); box = lambda t0, t1, r: [min(q(t0, -r)[0], q(t1, r)[0]), min(q(t0, -r)[1], q(t1, r)[1]), max(q(t0, -r)[0], q(t1, r)[0]), max(q(t0, -r)[1], q(t1, r)[1])]
    im = Image.new("RGBA", (180, 180), (0, 0, 0, 0)); d = ImageDraw.Draw(im); m = (90 + ax * 44, 90 + ay * 44)
    for r, a in ((42, 34), (31, 40), (20, 46)): d.ellipse([m[0] - r, m[1] - r * .8, m[0] + r, m[1] + r * .8], fill=(255, 214, 120, a + (42 - r) * 2))
    KW._rand(base, im, int(cx - 90), int(cy - 90)); d = ImageDraw.Draw(base); d.rectangle(box(10, 66, 13), fill=l, outline=INK); d.rectangle(box(14, 62, 10), outline=rand); e = tuple(int(c * .82) for c in l)
    for t in range(20, 60, 8): d.line([q(t, -8), q(t, 8)], fill=e)
    for t in (24, 40): d.line([q(t + 9, -7), q(t, 0), q(t + 9, 7)], fill=rand, width=2)                                              # Winkel zeigen zur Tür: hier geht es hinein


def _dach(d, art, f, g, x0, x1, o, u):
    """Vordach von vorn: Oberkante o, Traufe u"""
    if art == "markise":
        n = (x1 - x0) // 8
        for i in range(n): a, b = x0 + (x1 - x0) * i // n, x0 + (x1 - x0) * (i + 1) // n; c = f if i % 2 == 0 else g; d.rectangle([a, o, b, u - 5], fill=c); d.pieslice([a, u - 11, b, u], 0, 180, fill=c, outline=INK)
        d.line([(x0, o), (x1, o)], fill=INK, width=2); d.line([(x0, o), (x0, u - 5)], fill=INK); d.line([(x1, o), (x1, u - 5)], fill=INK); d.line([(x0 + 2, o + 2), (x1 - 2, o + 2)], fill=(255, 255, 255))
        return
    p = [(x0 - 3, u), (x0 + 6, o), (x1 - 6, o), (x1 + 3, u)]; d.polygon(p, fill=f, outline=INK)
    if art == "stroh":
        for i in range(x0 - 1, x1 + 2, 3): m = (x0 + x1) / 2; d.line([(m + (i - m) * .78, o + 2), (i, u + 1 + i * 7 % 5)], fill=(f, g, (236, 206, 130), g)[i // 3 % 4], width=2)
        d.line([(x0 + 5, o), (x1 - 5, o)], fill=INK, width=3); d.line([(x0 + 6, o), (x1 - 6, o)], fill=(236, 206, 130))
    else:
        d.polygon([(x0 + 8, o + 3), (x1 - 8, o + 3), (x1 - 4, u - 6), (x0 + 4, u - 6)], fill=g); d.polygon([(x0 + 6, o + 1), (x1 - 6, o + 1), (x1 - 8, o + 7), (x0 + 8, o + 7)], fill=f); d.rectangle([x0 - 3, u - 3, x1 + 3, u + 1], fill=(150, 46, 40), outline=INK)
        for i in range(x0, x1, 6): d.line([(i, u + 2), (i, u + 3 + i * 5 % 6)], fill=(214, 236, 248))


def _lampe(d, x, y): d.rectangle([x - 4, y - 5, x + 4, y + 5], fill=GLUT[1], outline=INK); d.rectangle([x - 1, y - 3, x + 1, y + 2], fill=GLUT[0]); d.line([(x - 5, y - 6), (x + 5, y - 6)], fill=INK, width=2)


def _tafel(d, top, cx, cy, f, bild):
    d.rounded_rectangle([cx - 17, cy - 14, cx + 17, cy + 14], 4, fill=(232, 206, 140), outline=INK); d.rounded_rectangle([cx - 15, cy - 12, cx + 15, cy + 12], 3, fill=f, outline=tuple(int(c * .6) for c in f)); im = zeichen(bild); im = im.crop(im.getbbox()); im.thumbnail((26, 21), Image.NEAREST); KW._rand(top, im, cx - im.width // 2, cy - im.height // 2)


def vorbau(base, top, x, y, vor, welt, bild, farbe=None):
    (hell, dunkel), blatt, (art, f, g), (l, rand), tafel = WELT[welt]; cx, cy = x + 16, y + 16; _boden(base, cx, cy, vor, l, rand); im = Image.new("RGBA", (100, 140), (0, 0, 0, 0)); d = ImageDraw.Draw(im); X, F = 50, 131; tafel = farbe or tafel    # F = Unterkante des Türfelds
    if vor == (0, -1):                                                            # von hinten: Pfosten mit Lampen an der Wegseite, das Dach darüber, die Tafel darauf
        for s in (-1, 1): d.rectangle([X + s * 23 - 3, F - 65, X + s * 23 + 3, F - 23], fill=hell, outline=INK); _lampe(d, X + s * 23, F - 69)
        _dach(d, art, f, g, X - 27, X + 27, F - 37, F - 5); _tafel(d, im, X, F - 25, tafel, bild); KW._rand(top, im, x - 34, y - 100); return
    d.rectangle([X - 21, F - 44, X + 21, F], fill=dunkel, outline=INK); d.rectangle([X - 19, F - 42, X - 15, F - 1], fill=hell); d.rectangle([X + 15, F - 42, X + 19, F - 1], fill=hell); d.rectangle([X - 14, F - 38, X + 14, F], fill=GLUT[2], outline=INK)
    for s in (-1, 1):                                                             # zwei Türblätter mit hellem Fenster
        a, b = sorted((X + s, X + s * 12)); d.rectangle([a, F - 30, b, F - 1], fill=blatt, outline=INK); d.rectangle([a + 2, F - 27, b - 2, F - 13], fill=GLUT[0], outline=INK); d.line([(a + 2, F - 14), (b - 2, F - 14)], fill=GLUT[2]); d.rectangle([X + s * 3 - 1, F - 11, X + s * 3, F - 7], fill=GLUT[1])
    d.rectangle([X - 24, F - 2, X + 24, F + 2], fill=hell, outline=INK); [_lampe(d, X + s * 27, F - 22) for s in (-1, 1)]
    _dach(d, art, f, g, X - 27, X + 27, F - 54, F - 34); _tafel(d, im, X, F - 67, tafel, bild)
    top.paste((0, 0, 0, 0), (x - 34, y - 100), im.getchannel("A").point(lambda v: 255 if v else 0))                                                 # Rohre und Schienen laufen hinter dem Vorbau vorbei
    KW._rand(top, im.crop((0, 0, 100, 100)), x - 34, y - 100); KW._rand(base, im.crop((0, 100, 100, 140)), x - 34, y)                                    # im Türfeld unten steht die Figur vor der Tür, darüber unter dem Dach


if __name__ == "__main__":                                                        # Bogen aller Vorbauten: python tools/park/k_eingang.py datei.png
    import sys, render                                                            # noqa: F401
    b = Image.new("RGBA", (5 * 180, 4 * 170), (150, 146, 138, 255)); o = Image.new("RGBA", b.size, (0, 0, 0, 0))
    for i, w in enumerate(WELT):
        for j, v in enumerate(((0, 1), (1, 0), (-1, 0), (0, -1))): vorbau(b, o, i * 180 + 74, j * 170 + 84, v, w, ("hammer", "krug", "gondel", "flocke", "karte")[i] if j else "hf_wc")
    Image.alpha_composite(b, o).convert("RGB").save(sys.argv[1]); print(sys.argv[1])
