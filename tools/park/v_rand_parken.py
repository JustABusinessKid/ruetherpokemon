"""Parkplätze des Bereichs „rand“: 3.500 Stellplätze (2,5 x 5 m) des Besucherparkplatzes aus dem Ortsverzeichnis, die drei kleinen Plätze, Autos, Bauminseln, 200 Ladepunkte
(40 davon Schnelllader) unter Solardächern, Fahrgassen, Fußweg, Masten mit Zeichen. Koordinaten in Feldern; ein Stellplatz misst 1,953 x 3,906 Felder (62 x 125 Pixel)."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import karte as K, flaechen as F, k_platz as KP
import v_rand_dinge as D, v_rand_umland as U

TP, B, L = 32, 1.953, 3.906
h1 = U.h1
LACK = [(246, 247, 246)] * 6 + [(200, 206, 212)] * 5 + [(114, 122, 132)] * 4 + [(42, 46, 56)] * 6 + [(44, 88, 168)] * 5 + [(178, 46, 42)] * 3 + [(236, 192, 48)] * 2 + [(44, 112, 78)] * 2 + [(214, 200, 172), (112, 176, 204), (122, 36, 52), (226, 122, 44), (40, 150, 150), (122, 92, 66), (150, 120, 176)]
BLOECKE = ((32.7, 150.9, "zahnrad"), (159.7, 275.9, "anker"), (285.7, 398.9, "blatt"), (408.8, 527.8, "flocke"))     # vier Felder, je Welt ein Zeichen
FARBE = {"zahnrad": (176, 92, 52), "anker": (36, 92, 140), "blatt": (56, 128, 66), "flocke": (70, 142, 176)}
DACH_Y = 446.5                                                                    # Mitte der Doppelreihe mit den Ladepunkten


@functools.lru_cache(None)
def plaetze():
    """[(x, y, art, auto)]: art frei, laden, schnell, rolli, familie, baum, busch, mast, rad, weg; auto = Startwert oder None. Jede zählbare Stelle des Ortsverzeichnisses bleibt ein Stellplatz, nur Lücken werden Inseln"""
    import render as R
    roh = R.stellplaetze(); gross = [e for e in roh if e[1] > 430]; klein = [e for e in roh if e[1] <= 430]; echt = [(x, y) for x, y, art, a in gross if art not in ("insel", "sperr")]; assert len(echt) == 3500
    laden = sorted((p for p in echt if 442 < p[1] < 451), key=lambda p: abs(p[0] - 280))[:200]; rang = {p: i for i, p in enumerate(laden)}; rolli = set(sorted((p for p in echt if p[1] < 440), key=lambda p: abs(p[0] - 280))[:36]); fam = set(sorted((p for p in echt if p[1] < 440), key=lambda p: abs(p[0] - 280))[36:84]); out = []
    for x, y, art, a in gross:
        ix, iy = int(x * 100), int(y * 100); z = h1(ix, iy, 301); auto = int(h1(ix, iy, 302) * 99991) if h1(ix, iy, 303) < .82 else None
        dach = 442 < y < 451 and any(a_ - 1.2 < x < b_ + 1.2 for a_, b_ in daecher())
        if art in ("insel", "sperr"): out.append((x, y, ("busch" if z < .5 else "weg") if dach else "baum" if z < .40 else "busch" if z < .62 else "mast" if z < .68 else "rad" if z < .74 else "weg", None))
        else: k = "schnell" if rang.get((x, y), 999) < 40 else "laden" if (x, y) in rang else "rolli" if (x, y) in rolli else "familie" if (x, y) in fam else "frei"; out.append((x, y, k, auto))
    for x, y, art, a in klein:
        ix, iy = int(x * 100), int(y * 100); z = h1(ix, iy, 304); k = ("baum" if z < .7 else "busch") if art in ("insel", "sperr") else "laden" if (ix + iy) % 9 == 0 else "frei"; out.append((x, y, k, int(z * 99991) if k in ("frei", "laden") and h1(ix, iy, 305) < .70 else None))
    return out


def daecher():
    """Solardächer über der Doppelreihe: [(x0, x1)] in Feldern, je sechs Stellplätze"""
    return [(x0 + i * 13.67 + .4, x0 + i * 13.67 + 11.9) for x0, x1, _ in BLOECKE[1:3] for i in range(8)]


def parken(base, top, fe):
    if not (fe.sieht(26, 428, 534, 554) or fe.sieht(47, 131, 83, 181) or fe.sieht(482, 213, 518, 256) or fe.sieht(482, 325, 518, 386)): return
    if fe.sieht(26, 428, 534, 554): boden(base, top, fe)
    da = [e for e in plaetze() if fe.drin(e[0], e[1], 4)]
    for x, y, art, a in da: platz(base, fe, x, y, art)
    for x, y, art, a in da:
        if a is not None: auto(base, top, fe, x, y, a, art)
    for x, y, art, a in sorted(da, key=lambda e: e[1]):
        if art in INSEL: insel(base, top, fe, x, y, art)
        if art in ("laden", "schnell"): saeule(base, fe, x, y, art)
    for x0, x1 in daecher():
        if fe.sieht(x0, DACH_Y - 6, x1, DACH_Y + 5): solardach(base, top, *fe.px(x0, DACH_Y - 3.1), 368, 184)
    if fe.sieht(26, 428, 534, 554): moebel(base, top, fe)
    for k, (x, y, r) in {"hotelparkplatz": (81.0, 155.9, 0), "polarparkplatz": (483.0, 234.5, 180), "personalparkplatz": (483.0, 355.6, 180)}.items(): einfahrt(base, top, fe, k, x, y, r)


def platz(base, fe, x, y, art):
    bx, by = fe.px(x, y); a, b, o, u = bx - 31, bx + 31, by - 62, by + 62; U_ = (fe.x0, fe.y0)
    if art in INSEL: return
    if art in ("laden", "schnell", "rolli", "familie"):
        f = {"laden": (66, 138, 96), "schnell": (38, 122, 128), "rolli": (52, 96, 160), "familie": (170, 104, 72)}[art]; unten = _unten(y, _k(x)); KP._abrieb(base, (a + 3, u - 46 if unten else o + 2, b - 2, u - 2 if unten else o + 46), f, 5, *U_, .86)
        d = ImageDraw.Draw(base); D.zeichen(d, bx, u - 24 if unten else o + 24, {"laden": "laden", "schnell": "laden", "rolli": "rolli", "familie": "familie"}[art], (238, 240, 232), 1.3 if art != "familie" else 1.4, f)
        if art == "schnell": D.zeichen(d, bx + 17, u - 24 if unten else o + 24, "laden", (238, 240, 232), .8, f)
    for q in (a, b): KP._abrieb(base, (q - 2, o, q + 2, u), KP.WEISS, 7, *U_, .93)
    v = o if _unten(y, _k(x)) else u; KP._abrieb(base, (a, v - 2, b, v + 2), KP.WEISS, 7, *U_, .9)
    f = h1(int(x * 10), int(y * 10), 311)
    if f < .22: d = ImageDraw.Draw(base); r = 5 + int(f * 30); q = by + int(h1(int(x * 10), int(y * 10), 312) * 50) - 25; d.ellipse([bx - r, q - r // 2, bx + r, q + r // 2], fill=(82, 86, 94)); d.ellipse([bx - r // 2, q - r // 3, bx + r // 3, q + 1], fill=(68, 72, 80))                     # Ölfleck


@functools.lru_cache(None)
def _reihen(x=280):
    """Reihen (y) des Parkplatzes, zu dem die Stelle gehört: x = 280 der große, sonst die Mitte des kleinen"""
    return sorted({round(e[1], 2) for e in plaetze() if (e[1] > 430) == (x == 280) and (x == 280 or abs(e[0] - x) < 20 and (x == 65 or (e[1] < 300) == (x == 500)))})


@functools.lru_cache(None)
def _unten(y, x=280):
    """Liegt die Fahrgasse unterhalb der Reihe? Doppelreihen stoßen mit dem Rücken aneinander, die erste Reihe mit der Rückwand"""
    r = _lot(x * 100 if x < 100 else x, y); y = round(y, 2); return any(abs(q + L - y) < .1 for q in r) or y == r[0]


def _k(x): return int(x) // 100                                                   # grob genug, um die kleinen Plätze zu unterscheiden
def _lot(x, y): return _reihen(280 if y > 430 else 65 if x < 100 else 500 if y < 300 else 501)


ZUBEHOER = ("box", "traeger", None, None, None, None, None, None, None, "sonne", None, None)


def auto(base, top, fe, x, y, s, art):
    f = LACK[s % len(LACK)]; bx, by = fe.px(x + (s % 7 - 3) * .014, y + (s % 11 - 5) * .024); r = 270 if s % 3 else 90; ka = ("klein", "limousine", "kombi", "kombi", "limousine", "van", "klein")[s // 7 % 7]; KP.auto(base, top, bx, by, seed=s, richtung=r, farbe=f, art=ka)
    z = ZUBEHOER[s // 11 % len(ZUBEHOER)]; d = ImageDraw.Draw(base); v = 1 if r == 270 else -1
    if z == "box" and ka in ("kombi", "van"): c = ((46, 50, 58), (214, 218, 220), (150, 156, 162))[s % 3]; m = by + 10 * v; d.rounded_rectangle([bx - 13, m - 26, bx + 13, m + 24], 7, fill=c, outline=D.INK); d.line([(bx - 9, m - 20), (bx - 9, m + 16)], fill=D.hell(c, .4), width=2); d.line([(bx, m - 22), (bx, m + 20)], fill=D.dunkel(c, .7))
    elif z == "traeger" and ka == "kombi": m = by + 10 * v; [d.line([(bx - 17, m + q), (bx + 17, m + q)], fill=(60, 64, 70), width=3) for q in (-14, 14)]
    elif z == "sonne" and ka != "van": d.rectangle([bx - 11, by + 2 * v - 8, bx + 11, by + 2 * v + 8], fill=(40, 52, 70), outline=D.dunkel(f, .6)); d.line([(bx - 7, by + 2 * v + 5), (bx + 1, by + 2 * v - 5)], fill=(130, 160, 184), width=2)


INSEL = ("baum", "busch", "mast", "rad", "weg")


@functools.lru_cache(None)
def _inselbild(art, v):
    im, d = D.neu(62, 126)
    if art == "weg":
        for r in range(9):
            for c in range(3): q = h1(r * 3 + c, v, 321); d.rectangle([3 + c * 19, r * 14, 21 + c * 19, r * 14 + 13], fill=D.hell((176, 170, 158), q * .25 - .02 if q > .1 else 0), outline=(134, 128, 118))
        for y in (0, 118): d.rectangle([3, y, 59, y + 6], fill=(214, 208, 194)); [d.ellipse([8 + i * 9, y + 1, 12 + i * 9, y + 4], fill=(176, 170, 156)) for i in range(6)]
        return im
    d.rounded_rectangle([3, 3, 58, 122], 11, fill=(222, 214, 198), outline=(88, 86, 82)); d.rounded_rectangle([7, 7, 54, 118], 8, fill=(104, 170, 72) if art != "rad" else (168, 162, 152), outline=(134, 126, 112))
    X = np.array(im); Y_, X_ = np.mgrid[0:126, 0:62]; g = D.N.hash2(X_ // 2, Y_ // 2, v + 5); m = (X_ > 8) & (X_ < 53) & (Y_ > 8) & (Y_ < 117)
    if art != "rad": X[m & (g < .18), :3] = (86, 148, 60); X[m & (g > .90), :3] = (136, 196, 92)
    else: X[m & (g < .15), :3] = (150, 144, 134)
    im = Image.fromarray(X); d = ImageDraw.Draw(im)
    if art == "baum": d.ellipse([18, 48, 44, 72], fill=(116, 88, 58), outline=(82, 60, 40)); [d.point((20 + (i * 7) % 22, 52 + (i * 5) % 16), fill=(150, 116, 78)) for i in range(16)]
    if art == "mast": [d.ellipse([12 + (i * 17) % 34, 14 + (i * 23) % 96, 16 + (i * 17) % 34, 18 + (i * 23) % 96], fill=((240, 214, 70), (246, 246, 240), (214, 104, 150))[(i + v) % 3]) for i in range(12) if not 44 < 14 + (i * 23) % 96 < 78]
    return im


def insel(base, top, fe, x, y, art):
    bx, by = fe.px(x, y); v = int(h1(int(x * 10), int(y * 10), 331) * 6); D.setz(base, _inselbild(art, v % 3), bx, by, 31, 63)
    if art == "baum": D.baum(base, top, bx, by - 2, ("satt", "frisch", "satt", "tief", "frisch", "oliv")[v], 39 + v * 3, v)
    elif art == "busch": [D.baum(base, top, bx + (-5, 6, -3)[i], by + q, ("satt", "oliv", "tief")[(v + i) % 3], 15 + (v + i) % 3 * 3, v + i, oben=False, stamm=False) for i, q in enumerate((-38, 0, 36))]
    elif art == "mast": D.mast(base, top, bx, by + 6); fe.leuchte(x, y - 4.6, "laterne", "kalt", 6.0)
    elif art == "rad": fe.ding(base, top, "gruen:fahrradstaender", x - .55, y - .4, n=3, raeder=v % 4); fe.ding(base, top, "gruen:fahrradstaender", x - .55, y + 1.3, n=3, raeder=(v + 2) % 4)


def saeule(base, fe, x, y, art):
    bx, by = fe.px(x + .98, DACH_Y if y > 430 else y + (-1.7 if _unten(y, _k(x)) else 1.9)); d = ImageDraw.Draw(base); c = (60, 180, 110) if art == "laden" else (40, 170, 190); g = 6 if art == "laden" else 9
    d.rectangle([bx - g, by - 24, bx + g, by + 4], fill=(238, 242, 242), outline=D.INK); d.rectangle([bx - g + 2, by - 21, bx + g - 2, by - 14], fill=c); d.rectangle([bx - g, by + 1, bx + g, by + 4], fill=(90, 96, 102)); d.line([(bx + g, by - 12), (bx + g + 6, by - 2), (bx + g + 1, by + 6)], fill=(24, 26, 30), width=2)


@functools.lru_cache(None)
def _dachbild(w, h):
    """Solardach: zwei flache Pultdächer, Glasmodule, Rinne in der Mitte; nur top"""
    im, d = D.neu(w + 1, h + 14); d.rectangle([0, 0, w, h], fill=(198, 206, 212), outline=D.INK); d.rectangle([0, h, w, h + 9], fill=(120, 128, 136), outline=D.INK); d.line([(1, h + 1), (w - 1, h + 1)], fill=(226, 232, 234))
    n = (w - 8) // 45; o = (w - n * 45) // 2; m = h // 2
    for r, (y0, y1) in enumerate(((5, m - 6), (m + 6, h - 5))):
        hh = (y1 - y0) // 2
        for i in range(n):
            for j in range(2):
                a, b = o + i * 45, y0 + j * hh; f = (34, 58, 114) if (i * 7 + j * 3 + r) % 5 else (42, 70, 130); d.rectangle([a, b, a + 42, b + hh - 3], fill=f, outline=(20, 34, 70)); [d.line([(q, b + 1), (q, b + hh - 4)], fill=(56, 84, 146)) for q in range(a + 7, a + 42, 7)]; [d.line([(a + 1, q), (a + 41, q)], fill=(56, 84, 146)) for q in range(b + 9, b + hh - 4, 10)]
                if (i + j + r) % 3 == 0: d.line([(a + 6, b + hh - 8), (a + 24, b + 4)], fill=(134, 170, 222), width=3); d.line([(a + 15, b + hh - 8), (a + 33, b + 4)], fill=(92, 128, 190))
    d.rectangle([1, m - 5, w - 1, m + 5], fill=(150, 158, 166), outline=(92, 98, 106)); d.line([(2, m - 2), (w - 2, m - 2)], fill=(214, 220, 224)); [d.rectangle([q, m - 4, q + 8, m + 4], fill=(236, 240, 240), outline=(92, 98, 106)) for q in range(60, w - 20, 130)]
    [d.rectangle([q, h + 2, q + 5, h + 12], fill=(92, 98, 106), outline=D.INK) for q in (10, w // 2, w - 16)]; return im


def solardach(base, top, x, y, w, h):
    D.schatten(base, [(x + 26, y + 46), (x + w + 26, y + 46), (x + w + 26, y + h + 46), (x + 26, y + h + 46)], 84); D.setz(top, _dachbild(w, h), x, y)


def boden(base, top, fe):
    """Fahrgassen: Pfeile, Querungen, Zeichen der vier Felder, Fußweg in der Mitte"""
    r = _reihen(); gassen = [(439.9, 441)] + [((a + b) / 2, 0) for a, b in zip(r, r[1:]) if b - a > 6]; gassen = [g for g, _ in gassen[1:]]
    for i, y in enumerate(gassen):
        for j, (x0, x1, z) in enumerate(BLOECKE):
            ri = 0 if i % 2 else 180
            for x in (x0 + 6, x0 + 41, x1 - 41, x1 - 6): U.pfeil(base, fe, x, y, "gerade", ri, 1.1)
            for x in (x0 + 23.5, (x0 + x1) / 2, x1 - 23.5): U.linie(base, fe, [(x - 6, y), (x + 6, y)], 4, strich=(38, 44))
        for k in range(6): U.flaeche(base, fe, [[(277.3 + k * .95, y - 1.9), (277.8 + k * .95, y - 1.9), (277.8 + k * .95, y + 1.9), (277.3 + k * .95, y + 1.9)]])                                                                   # Zebrastreifen des Fußwegs
    for x in (276.75, 283.25): U.linie(base, fe, [(x, 435.2), (x, 550.6)], 5, (240, 200, 60), (30, 16))                                   # Fußweg zum Vorplatz
    for a, b in zip(gassen, gassen[1:]):
        if fe.drin(280, (a + b) / 2, 4): D.zeichen(ImageDraw.Draw(base), *fe.px(280, (a + b) / 2), "familie", (226, 226, 216), 2.6); U.pfeil(base, fe, 278.2, (a + b) / 2, "gerade", 270, .9)
    for x in (155.4, 403.9, 30.0, 530.4):
        for y in range(436, 552, 24):
            U.pfeil(base, fe, x - .9 if x > 100 and x < 500 else x, y + 6, "gerade", 90, 1.0)
            if 100 < x < 500: U.pfeil(base, fe, x + 1.2, y + 12, "gerade", 270, 1.0)
        if 100 < x < 500: U.linie(base, fe, [(x + .1, 434), (x + .1, 551)], 4, strich=(60, 90))
    for x0, x1, z in BLOECKE:                                                     # großes Zeichen je Feld in der ersten Gasse
        for x in (x0 + 14, x1 - 14):
            for y in (gassen[0], gassen[4], gassen[8]):
                if fe.drin(x, y, 4): bx, by = fe.px(x, y); q, d = D.neu(100, 100); d.ellipse([1, 1, 98, 98], fill=FARBE[z]); d.ellipse([6, 6, 93, 93], outline=(238, 236, 226), width=4); D.zeichen(d, 50, 50, z, (238, 236, 226), 2.5, FARBE[z]); D.setz(base, _abgefahren(q, int(x)), bx, by, 50, 50)


def _abgefahren(im, s):
    a = np.array(im); Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; a[(D.N.hash2(X // 2, Y // 2, s) < .10), 3] = 0; return Image.fromarray(a)


def moebel(base, top, fe):
    for x0, x1, z in BLOECKE:                                                     # Fahnenmasten mit dem Zeichen der Welt an den Ecken der Felder
        for x in (round(x0 + 31), round(x1 - 31)):
            for y in ((442.0, 492.0, 542.0) if z in ("zahnrad", "flocke") else (466.0, 504.0, 542.0)):
                q = min((e for e in plaetze() if e[2] in ("busch", "weg") and e[1] > 430), key=lambda e: (e[0] - x) ** 2 + (e[1] - y) ** 2)
                if fe.drin(q[0], q[1], 8): banner(base, top, *fe.px(q[0], q[1]), z)
    for x in (276, 284):
        for y in range(440, 550, 12):
            if fe.drin(x, y): fe.ding(base, top, "gruen:laterne", float(x), float(y), typ="modern", seed=y); fe.leuchte(x, y - 2, "laterne", "warm", 3.2)
    for i, (x, y) in enumerate(((275, 433), (286, 433), (275, 465), (285, 465))):  # Kassenautomaten unter kleinem Dach, daneben Bollerwagen
        if fe.drin(x, y): automat(base, top, *fe.px(x, y)); D.schild(base, top, *fe.px(x + (-2 if x < 280 else 2), y), "p", hoch=70)
    for x, y in ((271, 433), (290, 433)):
        if fe.drin(x, y): [bollerwagen(base, *fe.px(x + i, y), i) for i in range(3)]


def banner(base, top, x, y, z):
    f = FARBE[z]; d = ImageDraw.Draw(base); D.schatten(base, [(x - 2, y), (x + 3, y), (x + 74, y + 36), (x + 69, y + 36)], 70); d.ellipse([x - 8, y - 5, x + 8, y + 5], fill=(160, 160, 154), outline=D.INK)
    im, d = D.neu(60, 160); d.rectangle([12, 8, 16, 156], fill=D.STAHL[1], outline=D.INK); d.ellipse([10, 2, 18, 10], fill=D.MESSING[1], outline=D.INK); d.polygon([(17, 14), (54, 16), (52, 60), (55, 98), (36, 92), (17, 100)], fill=f, outline=D.INK); d.line([(19, 17), (52, 19)], fill=D.hell(f, .5), width=2); d.line([(44, 20), (42, 92)], fill=D.dunkel(f, .82), width=3); D.zeichen(d, 34, 52, z, (246, 244, 232), 1.2, f); D.setz(top, im, x, y, 14, 154)


def automat(base, top, x, y):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 14, y + 2), (x + 14, y + 2), (x + 30, y + 10), (x + 2, y + 10)], 80); d.rectangle([x - 12, y - 40, x + 12, y + 2], fill=(236, 194, 52), outline=D.INK); d.rectangle([x - 9, y - 36, x + 9, y - 22], fill=(34, 60, 84), outline=D.INK); d.line([(x - 6, y - 25), (x, y - 33)], fill=(140, 200, 226), width=2); d.rectangle([x - 8, y - 18, x - 1, y - 12], fill=(60, 64, 70)); d.rectangle([x + 2, y - 18, x + 8, y - 16], fill=(60, 190, 110)); d.rectangle([x - 8, y - 8, x + 8, y - 4], fill=(120, 96, 26))
    d = ImageDraw.Draw(top); d.polygon([(x - 20, y - 42), (x - 16, y - 58), (x + 16, y - 58), (x + 20, y - 42)], fill=(92, 104, 114), outline=D.INK); d.line([(x - 15, y - 56), (x + 15, y - 56)], fill=(170, 182, 190), width=2)


def bollerwagen(base, x, y, i):
    f = ((196, 60, 48), (52, 112, 168), (230, 176, 52))[i % 3]; d = ImageDraw.Draw(base); D.schatten(base, [(x - 11, y + 3), (x + 12, y + 3), (x + 20, y + 9), (x - 3, y + 9)], 80); d.line([(x, y - 14), (x, y - 28), (x - 4, y - 28), (x + 4, y - 28)], fill=(60, 64, 70), width=2); d.rounded_rectangle([x - 11, y - 16, x + 11, y + 2], 3, fill=f, outline=D.INK); d.rectangle([x - 8, y - 13, x + 8, y - 4], fill=D.dunkel(f, .62)); [d.ellipse([x + q - 3, y - 1, x + q + 3, y + 5], fill=(34, 36, 42)) for q in (-9, 9)]


def einfahrt(base, top, fe, k, x, y, richtung):
    """Schranke mit Kennzeichenleser an der Einfahrt der kleinen Plätze, dazu Hecke, Zeichen, Lampen"""
    x0, y0, x1, y1 = K.orte()[k]["rect"]
    if not fe.sieht(x0 - 4, y0 - 3, x1 + 6, y1 + 3): return
    f, z = {"hotelparkplatz": ((36, 70, 104), "anker"), "polarparkplatz": ((60, 118, 156), "flocke"), "personalparkplatz": ((70, 84, 96), "koffer")}[k]; v = 1 if richtung == 0 else -1; X, Y = round(x + v * 2), round(y)
    if fe.drin(X, Y, 8):
        U.linie(base, fe, [(X - v * 1.0, Y - 2.3), (X - v * 1.0, Y + 2.3)], 8); U.linie(base, fe, [(X - v * 1.6, Y), (X + v * 5, Y)], 4, strich=(24, 20)); d = ImageDraw.Draw(base); d.rounded_rectangle([*fe.px(X - 1.2, Y - .34), *fe.px(X + 1.2, Y + .34)], 8, fill=(214, 208, 194), outline=(96, 94, 90))
        schlagbaum(base, top, *fe.px(X, Y), 78, -1); schlagbaum(base, top, *fe.px(X, Y), 78, 1); U.saeule(base, *fe.px(X - v, Y)); D.schild(base, top, *fe.px(X + v * 2, Y - 3), z, f, 70); fe.leuchte(X, Y - 1, "laterne", "rot", .8); U.pfeil(base, fe, X + v * 4, Y - 1.2, "gerade", 180 if v > 0 else 0, .8); U.pfeil(base, fe, X + v * 4, Y + 1.2, "gerade", 0 if v > 0 else 180, .8)
    for i, px in enumerate((x0 + 1.0, (x0 + x1 + 1) / 2 // 1, float(x1))):
        for py in (y0 + 1.0, float(y1)):
            if fe.drin(px, py): D.mast(base, top, *fe.px(px, py), hoch=120, koepfe=2 if i == 1 else 1); fe.leuchte(px, py - 3.6, "laterne", "kalt", 5.0)
    for py in np.arange(y0 + 12.0, y1 - 6, 12):
        for px in (x0 + 1.0, float(x1)):
            if fe.drin(px, py) and abs(py - y) > 4: fe.ding(base, top, "gruen:muelleimer", px, float(round(py)), typ="korb")


def schlagbaum(base, top, x, y, laenge=78, seite=1):
    """Schranke, deren Baum in Nord-Süd-Richtung über die Fahrspur reicht (top): seite −1 nach oben, 1 nach unten"""
    d = ImageDraw.Draw(base); d.rectangle([x - 9, y - 30, x + 9, y + 4], fill=(236, 194, 52), outline=D.INK); d.rectangle([x - 9, y - 34, x + 9, y - 24], fill=(250, 220, 104), outline=D.INK); d.rectangle([x - 5, y - 20, x + 5, y - 12], fill=(60, 66, 76)); d = ImageDraw.Draw(top); a = y - 26; b = a + seite * laenge
    for i in range(0, laenge, 14): p, q = sorted((a + seite * i, a + seite * min(laenge, i + 14))); d.rectangle([x - 3, p, x + 3, q], fill=(214, 52, 46) if i // 14 % 2 else (248, 248, 242))
    p, q = sorted((a, b)); d.rectangle([x - 4, p, x + 4, q], outline=D.INK)
