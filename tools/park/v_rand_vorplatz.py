"""Vorplatz des Bereichs „rand“, schon als Industriestadt: drei Einlassachsen (Tageskarten · Jahreskarten und Hotelgäste · VIP und Premium), jede mit Drehkreuzen, Taschenkontrolle und
eigenem Weg zum Stahltor, zwei Wartehallen aus Eisen und Glas für 800 Personen, Kassen und Gästeservice, Medizinische Station 1 mit Zufahrt, Bushalt mit drei Buchten.
Koordinaten in Feldern. Festes steht auf Feldecken und an Wänden, Dächer liegen in top."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import karte as K, flaechen as F, k_bau as KU, k_platz as KP
import v_rand_dinge as D, v_rand_umland as U

TP, INK = 32, D.INK
ACHSEN = (("karte", (261, 264, 267, 270, 273), D.KUPFER, (166, 94, 58)), ("bett", (276, 279, 280, 283), D.PATINA, (84, 146, 124)), ("krone", (286, 289, 292, 295, 298), D.MESSING, (190, 146, 70)))
# Zeichen, feste Feldspalten (außen die Pfeiler, dazwischen Tische und Drehkreuze; von Spalte zu Spalte zwei Felder Durchgang), Metall, Farbe des Wegs
HALLEN = ((261, 405, 275, 414), (285, 405, 299, 414))                             # je 14 x 9 Felder = 206 m², zusammen 412 m² für 800 Personen
ZEILE = 401                                                                       # Drehkreuze stehen auf dieser Linie
GITTER = {261: (263, 266, 269, 272), 285: (287, 290, 293, 296)}                   # Spalten der Kupferrohre je Halle, die Reihen dazwischen sind zwei Felder breit

SPERRE = (260, 299)                                                               # Feldspalten zwischen Haus und äußerem Torpfeiler: Querstangen, niemand geht am Drehkreuz vorbei


def fest():
    """[(Grund, x, y)]: Felder, auf denen am Einlass und am Bushalt etwas Festes steht (festes.py)"""
    out = []
    for _, sp, _, _ in ACHSEN: out += [("einlass", x, y) for x in sp for y in (397, 400)] + [("einlass", x, y) for x in sp[1:-1] for y in (394, 395, 401)] + [("einlass", x, y) for x in (sp[0], sp[-1]) for y in (398, 399)]      # die Torpfeiler ragen im Bild vier Felder hoch
    out += [("gitter", x, y) for l in GITTER.values() for x in l for y in (406, 407, 411, 412)] + [("gitter", x, y) for x in SPERRE for y in range(397, 401)]
    return out + [("bus", int(x) + i, y) for x in BUCHTEN for i in range(-4, 5) for y in (412, 413)] + [("wartehaus", round(x) + i, y) for x in BUCHTEN for i in range(-4, 4) for y in (406, 407)]


def zeichne(base, top, fe):
    if fe.sieht(244, 386, 318, 436): boden(base, top, fe); werk(base, top, fe); platz(base, top, fe)
    if fe.sieht(312, 404, 362, 418): bushalt(base, top, fe)


# ---------------------------------------------------------------- flach
def boden(base, top, fe):
    d = ImageDraw.Draw(base)
    for z, sp, met, f in ACHSEN:                                                  # drei farbige Wege von der Kontrolle zum Tor: Bänder aus glasiertem Klinker, durch die beiden mittleren Durchgänge
        ziel = {"karte": 277.6, "bett": 280.0, "krone": 282.4}[z]; q = [(a + b + 1) / 2 for a, b in zip(sp, sp[1:]) if b - a > 1]
        for m in q[len(q) // 2 - 1:len(q) // 2 + 1]: band(d, fe.P([(m, 404), (m, 396.4), (ziel, 392.6), (ziel, 390.7)]), f)
    mosaik(base, *fe.px(280, 409))
    for y in (411.95, 412.75):                                                    # Gleis der alten Werksbahn, eben ins Pflaster gelegt
        a, b = fe.px(247.2, y), fe.px(312.8, y); d.rectangle([a[0], a[1] - 5, b[0], a[1] + 4], fill=(92, 84, 78)); d.rectangle([a[0], a[1] - 2, b[0], a[1] + 1], fill=(170, 172, 172)); d.line([(a[0], a[1] - 2), (b[0], a[1] - 2)], fill=(222, 224, 224)); d.line([(a[0], a[1] + 2), (b[0], a[1] + 2)], fill=(48, 44, 42))
    for k in range(9): U.flaeche(base, fe, [[(276.6, 415.3 + k * .84), (283.4, 415.3 + k * .84), (283.4, 415.72 + k * .84), (276.6, 415.72 + k * .84)]], (240, 238, 228), .95)                                           # Zebrastreifen über die Furt
    for x in (249.5, 310.5): U.pfeil(base, fe, x, 417.2, "gerade", 180, 1.0); U.pfeil(base, fe, x, 420.8, "gerade", 0, 1.0)
    for y in (414.95, 423.05): a, b = fe.px(247, y), fe.px(313, y); d.rectangle([a[0], a[1] - 5, b[0], a[1] + 5], fill=D.STEIN[1], outline=D.STEIN[3]); [d.line([(x, a[1] - 5), (x, a[1] + 5)], fill=D.STEIN[3]) for x in range(a[0], b[0], 48)]
    for x0, x1 in ((248.9, 260.0), (300.0, 311.0)): a, b = fe.px(x0, 404.05), fe.px(x1, 405.9); [d.rectangle([x, y, x + 15, y + 15], fill=(196, 182, 156) if (x // 16 + fe.x0 // 16 + (y + fe.y0) // 16) % 2 else (222, 208, 180), outline=(168, 154, 130)) for x in range(a[0], b[0], 16) for y in range(a[1] + 14, b[1], 16)]
    a, b = fe.px(300.2, 391.7), fe.px(312.9, 395.4)                                                  # Zufahrt des Notarztwagens: freie Fläche mit rotem Rand
    for i in range(a[0], b[0], 28): d.polygon([(i, b[1] - 6), (i + 14, b[1] - 6), (i + 20, b[1]), (i + 6, b[1])], fill=(206, 66, 52)); d.polygon([(i, a[1]), (i + 14, a[1]), (i + 20, a[1] + 6), (i + 6, a[1] + 6)], fill=(206, 66, 52))
    q, w = D.neu(84, 84); w.rounded_rectangle([0, 0, 83, 83], 8, fill=(34, 140, 84)); w.rounded_rectangle([4, 4, 79, 79], 6, outline=(240, 246, 240), width=3); D.zeichen(w, 42, 42, "kreuz", (244, 248, 244), 2.4); D.setz(base, q, *fe.px(309.6, 393.6), 42, 42); U.pfeil(base, fe, 304.6, 393.6, "gerade", 180, .9)


def band(d, P, f, breit=26):
    """Band aus Klinkern entlang eines Linienzugs, mit Fugen quer und dunkler Kante"""
    for (ax, ay), (bx, by) in zip(P, P[1:]):
        L = math.dist((ax, ay), (bx, by)); ex, ey = (bx - ax) / L, (by - ay) / L; q = lambda t, v: (ax + int(round(ex * t - ey * v)), ay + int(round(ey * t + ex * v))); n = max(1, int(L // 11)); r = breit / 2
        for i in range(n): c = (D.hell(f, .12), f, D.dunkel(f, .9))[i * 5 % 3]; d.polygon([q(L * i / n, -r), q(L * (i + 1) / n, -r), q(L * (i + 1) / n, r), q(L * i / n, r)], fill=c, outline=D.dunkel(f, .62))
        for v in (-r, r): d.line([q(0, v), q(L, v)], fill=D.dunkel(f, .42), width=2)
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=f, outline=D.dunkel(f, .42))


def mosaik(base, x, y, R=108):
    """Platzmitte: Zahnrad aus Messing und Klinker, eben im Pflaster"""
    d = ImageDraw.Draw(base); k = D.KUPFER; m = D.MESSING; d.ellipse([x - R - 14, y - R - 14, x + R + 14, y + R + 14], fill=(92, 80, 72), outline=INK); d.ellipse([x - R - 9, y - R - 9, x + R + 9, y + R + 9], fill=(196, 180, 150))
    for i in range(20): w = math.tau * i / 20; d.polygon([(x + int(math.cos(w + a) * r), y + int(math.sin(w + a) * r)) for a, r in ((-.085, R - 16), (-.06, R + 4), (.06, R + 4), (.085, R - 16))], fill=m[1], outline=m[3])
    d.ellipse([x - R + 14, y - R + 14, x + R - 14, y + R - 14], fill=m[1], outline=m[3]); d.ellipse([x - R + 30, y - R + 30, x + R - 30, y + R - 30], fill=(112, 66, 52), outline=m[4])
    for r, f in ((R - 34, (134, 78, 60)), (R - 48, (112, 66, 52)), (R - 62, (134, 78, 60))): d.ellipse([x - r, y - r, x + r, y + r], fill=f, outline=(84, 48, 40))
    for i in range(48): w = math.tau * i / 48; d.line([(x + int(math.cos(w) * 34), y + int(math.sin(w) * 34)), (x + int(math.cos(w) * (R - 32)), y + int(math.sin(w) * (R - 32)))], fill=(84, 48, 40))
    for i in range(6): w = math.tau * i / 6; d.polygon([(x + int(math.cos(w + a) * r), y + int(math.sin(w + a) * r)) for a, r in ((-.24, 30), (-.075, R - 28), (.075, R - 28), (.24, 30))], fill=m[1], outline=m[3])
    d.ellipse([x - 34, y - 34, x + 34, y + 34], fill=k[1], outline=k[4]); d.ellipse([x - 24, y - 24, x + 24, y + 24], fill=k[2], outline=k[4]); D.zeichen(d, x, y, "pfeil", m[0], 1.5); d.arc([x - R + 17, y - R + 17, x + R - 17, y + R - 17], 180, 280, fill=m[0], width=3)


# ---------------------------------------------------------------- Körper: von hinten nach vorn
def platz(base, top, fe):
    L = []
    for z, sp, met, f in ACHSEN:
        L += [(395, taschen, (x + .5, 394.9, i)) for i, x in enumerate(sp[1:-1])] + [(398, scanner, (a + .5, 397.9, b + .5, met)) for a, b in zip(sp, sp[1:]) if b - a > 1] + [(ZEILE, drehkreuz, (x + .5, ZEILE, met, z != "krone" or x > sp[1])) for x in sp[1:-1]] + [(ZEILE, portal, (sp[0] + .5, ZEILE - .05, sp[-1] + .5, z, met, f))]
    L += [(y, querstange, (x, y)) for x in SPERRE for y in (397.9, 400.9)]
    for x0, y0, x1, y1 in HALLEN:
        L += [(y1 - .1, gitter, (x + .5, y, y + 1.8)) for x in GITTER[x0] for y in (y0 + 1.15, y0 + 6.15)] + [(y1 + .2, halle, (x0, y0, x1, y1))]
    L += [(y, absperr, (x, y)) for y in (415, 423) for x in list(range(248, 276, 3)) + list(range(285, 314, 3))]
    for y, fn, a in sorted(L, key=lambda e: e[0]):
        if fe.drin(a[0], a[1], 18): fn(base, top, fe, *a)
    G = lambda name, x, y, **o: fe.ding(base, top, name, x, y, **o) if fe.drin(x, y, 5) else None
    for x in (276, 284):                                                          # an der Bahn: Uhr, Laternen, Tonnen mit Buchs, Bänke
        for y in (392, 407, 425): laterne(base, top, fe, x, y)
        for y in (404, 414, 427): fass(base, top, fe, x, y)
    G("gruen:uhr", 276.0, 411.0); G("gruen:stadtplan", 284.0, 411.0); D.schild(base, top, *fe.px(284, 429), "info", (150, 64, 44), 66) if fe.drin(284, 429) else None
    for x in (252, 256, 265, 270, 290, 295, 304, 308): G("gruen:bank", x + 1.0, 426.0, typ="eisen"); fass(base, top, fe, x + 3, 426)
    for x in (249, 262, 273, 287, 300, 312): D.baum(base, top, *fe.px(x, 427), ("satt", "oliv", "tief")[x % 3], 42 + x % 4 * 4, x % 7) if fe.drin(x, 427) else None; baumscheibe(base, *fe.px(x, 427)) if fe.drin(x, 427) else None
    for x in (248, 313):
        for y in (392, 409, 425): laterne(base, top, fe, x, y)
    for x, y in ((249, 407), (260, 406), (300, 406), (312, 407), (260, 394), (299, 394)): fass(base, top, fe, x, y)
    for i, (x, y) in enumerate(((260, 409), (261, 410), (299, 409), (299, 410))): kisten(base, *fe.px(x, y), i) if fe.drin(x, y) else None
    for x, y in ((260, 398), (299, 398)): G("gruen:muelleimer", float(x), float(y), typ="trenn")
    for x0, x1 in ((248, 260), (300, 313)):                                       # Lampenketten vom Haus zur Wartehalle
        for y in (406.4, 409.6): G("gruen:lichterkette", float(x0), y - 1.6, nach=(float(x1), y - 1.6), sack=20); fe.leuchte(x0, y - 1.6, "kette", "warm", nach=(x1, y - 1.6)) if fe.drin(x0, y, 14) else None
    G("gruen:fahrradstaender", 303.0, 427.0, n=5, raeder=3); G("gruen:fahrradstaender", 253.0, 427.0, n=5, raeder=4); D.schild(base, top, *fe.px(251, 427), "rad", (36, 92, 156), 60) if fe.drin(251, 427) else None
    if fe.drin(317, 394, 6): D.fahrzeug(base, top, *fe.px(317.4, 393.8), "rettung", 0); D.schild(base, top, *fe.px(314, 396), "kreuz", (34, 140, 84), 66); fe.leuchte(318.4, 393.4, "laterne", "blau", 1.4)
    if fe.drin(317, 394, 6): [U.kiste(base, *fe.px(x, 391.9), f, z) for x, f, z in ((315.2, (240, 240, 236), None), (319.6, (206, 60, 44), "kreuz"))]


def werk(base, top, fe):
    """Kleinkram der Industriestadt: Ventilstöcke, glühende Dampfroste, Kanaldeckel, Rohre über den Gassen zwischen Haus und Halle"""
    for x, y in ((251, 412.2), (257, 409), (302.5, 409), (309, 412.2), (266, 392.4), (293, 392.4), (254, 392.8), (270.5, 425), (291, 424.6)):
        if fe.drin(x, y): rost(base, *fe.px(x, y)); fe.leuchte(x, y, "laterne", "orange", 1.8)
    for i, (x, y) in enumerate(((249.4, 414), (263, 403.2), (297, 403.2), (311, 407.8), (257.5, 393.6), (303, 414), (268, 403.4), (259, 425.2), (301, 425.3))): fe.ding(base, top, "boden:kanaldeckel_rund" if i % 2 else "boden:kanaldeckel_eckig", x, y) if fe.drin(x, y) else None
    for x, y in ((248, 401), (248, 396), (313, 398), (313, 403), (261, 392), (298, 392), (254, 407), (306, 408)):
        if fe.drin(x, y): ventil(base, *fe.px(x, y), x)
    for a, b in (((259.4, 400.8), (262.2, 403.0)), ((300.6, 400.8), (297.8, 403.0))):
        if fe.drin(*a, 8): KU.rohrbruecke(base, top, *fe.px(*a), nach=fe.px(*b), dicke=9)


def rost(base, x, y):
    d = ImageDraw.Draw(base); d.rectangle([x - 22, y - 12, x + 22, y + 12], fill=D.STAHL[3], outline=INK); d.rectangle([x - 18, y - 8, x + 18, y + 8], fill=KU.GLUT[3]); d.rectangle([x - 12, y - 4, x + 12, y + 5], fill=KU.GLUT[2]); [d.line([(q, y - 8), (q, y + 8)], fill=D.STAHL[4], width=3) for q in range(x - 16, x + 18, 6)]; d.line([(x - 21, y - 11), (x + 21, y - 11)], fill=D.STAHL[1])


def ventil(base, x, y, s=0):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 6, y), (x + 7, y), (x + 24, y + 9), (x + 11, y + 9)], 80); d.rectangle([x - 9, y - 4, x + 9, y + 3], fill=D.STAHL[2], outline=INK); d.rectangle([x - 5, y - 30, x + 5, y - 3], fill=D.KUPFER[2], outline=INK); d.line([(x - 3, y - 29), (x - 3, y - 4)], fill=D.KUPFER[0], width=2); d.rectangle([x - 7, y - 18, x + 7, y - 14], fill=D.KUPFER[1], outline=INK)
    f = ((190, 52, 42), (212, 162, 60))[s % 2]; d.ellipse([x - 12, y - 42, x + 12, y - 26], outline=INK, width=5); d.ellipse([x - 11, y - 41, x + 11, y - 27], outline=f, width=3); d.line([(x - 10, y - 34), (x + 10, y - 34)], fill=f, width=2); d.line([(x, y - 41), (x, y - 27)], fill=f, width=2); d.ellipse([x - 3, y - 37, x + 3, y - 31], fill=D.MESSING[1], outline=INK)


def laterne(base, top, fe, x, y): fe.ding(base, top, "gruen:laterne", float(x), float(y), typ="doppel", seed=x + y); fe.leuchte(x, y - 1.95, "laterne", "orange", 4.2)


def fass(base, top, fe, x, y):
    if not fe.drin(x, y): return
    bx, by = fe.px(x, y); d = ImageDraw.Draw(base); D.schatten(base, [(bx - 12, by), (bx + 12, by), (bx + 26, by + 8), (bx + 2, by + 8)], 80); d.rounded_rectangle([bx - 12, by - 20, bx + 12, by + 3], 4, fill=D.HOLZ[2], outline=INK); [d.line([(bx + q, by - 18), (bx + q, by + 1)], fill=D.HOLZ[3 if q % 2 else 0]) for q in (-8, -3, 2, 7)]
    for q in (-16, -4): d.rectangle([bx - 12, by + q, bx + 12, by + q + 2], fill=D.STAHL[2])
    v = (x * 7 + y * 3) % 5; D.setz(base, D.krone(("satt", "tief", "frisch", "oliv", "rost")[v], 15, v), bx, by - 25, 18, 18); [d.ellipse([bx + a - 2, by - 25 + b - 2, bx + a + 1, by - 25 + b + 1], fill=((236, 92, 74), (250, 214, 90), (250, 246, 236))[v % 3]) for a, b in ((-8, -3), (-2, -9), (6, -5), (2, 2), (-5, 6), (9, 4))]


def baumscheibe(base, x, y):
    d = ImageDraw.Draw(base); q, w = D.neu(48, 36); w.ellipse([0, 0, 47, 35], fill=(70, 62, 58), outline=INK)
    for i in range(16): a = math.tau * i / 16; w.line([(24 + math.cos(a) * 9, 18 + math.sin(a) * 6), (24 + math.cos(a) * 22, 18 + math.sin(a) * 16)], fill=(128, 116, 104), width=2)
    w.ellipse([13, 10, 34, 25], fill=(92, 72, 50)); w.rectangle([19, 6, 28, 19], fill=D.HOLZ[3], outline=INK); D.setz(base, q, x, y, 24, 18)


def absperr(base, top, fe, x, y):
    """Eisenpoller mit Messingkappe an der Furt"""
    bx, by = fe.px(x, y); d = ImageDraw.Draw(base); D.schatten(base, [(bx - 4, by), (bx + 5, by), (bx + 20, by + 8), (bx + 11, by + 8)], 80); d.rectangle([bx - 7, by - 3, bx + 7, by + 3], fill=D.STAHL[3], outline=INK); d.rectangle([bx - 5, by - 23, bx + 5, by - 2], fill=D.STAHL[3], outline=INK); d.line([(bx - 3, by - 22), (bx - 3, by - 3)], fill=D.STAHL[1]); d.rectangle([bx - 5, by - 16, bx + 5, by - 13], fill=D.KUPFER[1]); d.ellipse([bx - 6, by - 29, bx + 6, by - 19], fill=D.MESSING[1], outline=INK); d.point((bx - 2, by - 26), fill=(255, 250, 220))


def pfeiler(base, top, fe, x, y, hoch=74, kopf=True, lampe=None):
    """Backsteinpfeiler auf einer Feldecke: unten base, oben top"""
    bx, by = fe.px(x, y); d = ImageDraw.Draw(base); D.schatten(base, [(bx - 13, by), (bx + 13, by + 2), (bx + 13 + hoch // 2, by + hoch // 4), (bx - 13 + hoch // 2, by + hoch // 4 - 4)], 84); _mauer(d, bx - 13, by - 24, bx + 13, by + 4); d.rectangle([bx - 15, by - 4, bx + 15, by + 4], fill=D.STEIN[2], outline=INK)
    d = ImageDraw.Draw(top); _mauer(d, bx - 13, by - hoch, bx + 13, by - 22); d.rectangle([bx - 16, by - hoch - 7, bx + 16, by - hoch + 2], fill=D.STEIN[1], outline=INK); d.rectangle([bx - 14, by - hoch - 20, bx + 14, by - hoch - 7], fill=D.STEIN[0], outline=INK); d.rectangle([bx - 13, by - 40, bx + 13, by - 37], fill=D.MESSING[2])
    if kopf: d.ellipse([bx - 8, by - hoch - 34, bx + 8, by - hoch - 14], fill=KU.GLUT[1], outline=INK); d.ellipse([bx - 5, by - hoch - 31, bx + 1, by - hoch - 24], fill=KU.GLUT[0]); d.rectangle([bx - 5, by - hoch - 17, bx + 5, by - hoch - 13], fill=D.STAHL[3], outline=INK); fe.leuchte(x, y - (hoch + 24) / TP, "laterne", "orange", 4.0)


def _mauer(d, x0, y0, x1, y1):
    d.rectangle([x0, y0, x1, y1], fill=D.ZIEGEL[1], outline=INK)
    for r, y in enumerate(range(y0 + 1, y1, 5)):
        for c, x in enumerate(range(x0 + 1 - (r % 2) * 5, x1, 10)): f = D.ZIEGEL[(1, 0, 1, 2, 1, 1, 2)[(r * 3 + c * 5) % 7]]; d.rectangle([max(x0 + 1, x), y, min(x1 - 1, x + 8), min(y1 - 1, y + 3)], fill=f)
        d.line([(x0 + 1, y + 4), (x1 - 1, y + 4)], fill=D.ZIEGEL[3]) if y + 4 < y1 else None
    d.line([(x1 - 2, y0 + 1), (x1 - 2, y1 - 1)], fill=D.ZIEGEL[3], width=2)


def torpfeiler(base, top, fe, x0, x1, y):
    for x in (x0, x1): pfeiler(base, top, fe, x, y, 92)


def portal(base, top, fe, x0, y, x1, zeichen, met, f):
    """Einlassachse: zwei Backsteinpfeiler, genieteter Gitterträger, Medaillon mit Zeichen und kleinen Zahnrädern"""
    torpfeiler(base, top, fe, x0, x1, y); (a, by), (b, _) = fe.px(x0, y), fe.px(x1, y); o = by - 104; d = ImageDraw.Draw(base); D.schatten(base, [(a + 48, by + 8), (b + 48, by + 8), (b + 48, by + 22), (a + 48, by + 22)], 70)
    d = ImageDraw.Draw(top)
    for q, h, c in ((o, 7, met), (o + 27, 7, met)): d.rectangle([a + 13, q, b - 13, q + h], fill=c[2], outline=INK); d.line([(a + 14, q + 1), (b - 14, q + 1)], fill=c[0]); [d.point((v, q + 4), fill=c[4]) for v in range(a + 18, b - 13, 9)]
    for i, v in enumerate(range(a + 14, b - 28, 20)): d.line([(v, o + (8 if i % 2 else 26)), (v + 20, o + (26 if i % 2 else 8))], fill=met[3], width=4); d.line([(v, o + (8 if i % 2 else 26)), (v + 20, o + (26 if i % 2 else 8))], fill=met[1], width=2)
    m = (a + b) // 2
    for s in (-1, 1): D.rad(top, m + s * 60, o + 18, 21, met, 12); D.rad(top, m + s * 92, o + 12, 15, D.STAHL, 10)
    D.rad(top, m, o + 14, 44, met, 18); d = ImageDraw.Draw(top); d.ellipse([m - 32, o - 18, m + 32, o + 46], fill=(246, 236, 210), outline=INK); d.ellipse([m - 28, o - 14, m + 28, o + 42], fill=D.dunkel(f, .82), outline=met[4]); D.zeichen(d, m, o + 14, zeichen, (252, 244, 222), 1.55, D.dunkel(f, .82))
    fe.leuchte((x0 + x1) / 2, y - 90 / TP, "schrift", "gelb", 2.6, b=52, h=48)


def drehkreuz(base, top, fe, x, y, met, arme=True):
    """Drehkreuz mitten auf seiner Feldspalte: Gehäuse längs der Spur, Leser, kurze Arme"""
    bx, by = fe.px(x, y); d = ImageDraw.Draw(base); D.schatten(base, [(bx - 11, by + 30), (bx + 11, by - 30), (bx + 23, by - 24), (bx + 23, by + 36), (bx + 7, by + 36)], 80); D.quader(d, bx - 11, by - 26, bx + 11, by + 30, 20, met[1], met[2]); d.rectangle([bx - 8, by - 43, bx + 8, by + 7], fill=D.STAHL[2], outline=D.STAHL[4]); d.rectangle([bx - 4, by - 38, bx + 4, by - 26], fill=(34, 60, 84), outline=INK); d.line([(bx - 2, by - 29), (bx + 2, by - 35)], fill=(150, 210, 230))
    d.ellipse([bx - 4, by - 6, bx + 4, by + 2], fill=(70, 210, 120), outline=INK); d.rectangle([bx - 6, by + 14, bx + 6, by + 18], fill=met[0]); [d.point((bx + q, by + 26), fill=met[4]) for q in (-5, 0, 5)]
    if arme:
        for s in (-1, 1): d.line([(bx + s * 11, by - 14), (bx + s * 22, by - 9)], fill=(226, 230, 232), width=4); d.line([(bx + s * 11, by - 12), (bx + s * 22, by - 7)], fill=(110, 116, 120), width=1)
    fe.leuchte(x, y - .1, "laterne", "gruen", .6)


def scanner(base, top, fe, x, y, x1, met):
    """Rahmen der Metallkontrolle über einem Durchgang: zwei schmale Pfosten auf den festen Spalten daneben, Bogen in top"""
    for q in (x, x1):
        bx, by = fe.px(q, y); d = ImageDraw.Draw(base); D.schatten(base, [(bx - 4, by), (bx + 4, by), (bx + 32, by + 14), (bx + 24, by + 14)], 60); d.rectangle([bx - 5, by - 30, bx + 5, by + 3], fill=(206, 210, 210), outline=INK); d.line([(bx - 3, by - 28), (bx - 3, by + 1)], fill=(246, 248, 248)); d.rectangle([bx - 1, by - 26, bx + 2, by - 8], fill=(60, 66, 74))
    (a, by), (b, _) = fe.px(x, y), fe.px(x1, y); d = ImageDraw.Draw(top); [d.rectangle([q - 5, by - 58, q + 5, by - 28], fill=(206, 210, 210), outline=INK) for q in (a, b)]; d.rectangle([a - 7, by - 70, b + 7, by - 56], fill=met[1], outline=INK); d.line([(a - 5, by - 68), (b + 5, by - 68)], fill=met[0]); d.rectangle([(a + b) // 2 - 10, by - 67, (a + b) // 2 + 10, by - 59], fill=(30, 36, 44)); d.rectangle([(a + b) // 2 - 7, by - 65, (a + b) // 2 - 2, by - 61], fill=(70, 210, 120))


def taschen(base, top, fe, x, y, i):
    """Tisch der Taschenkontrolle, schmal und längs der Spur, mit Wannen und Tasche; füllt seine Feldspalte"""
    bx, by = fe.px(x, y); d = ImageDraw.Draw(base); D.schatten(base, [(bx - 14, by + 34), (bx + 14, by + 34), (bx + 27, by + 40), (bx + 27, by - 28), (bx + 14, by - 34)], 76); D.quader(d, bx - 14, by - 32, bx + 14, by + 34, 13, D.HOLZ[1], D.HOLZ[3]); [d.line([(bx - 13, q), (bx + 13, q)], fill=D.HOLZ[2]) for q in range(by - 38, by + 20, 9)]; d.rectangle([bx - 14, by + 27, bx + 14, by + 30], fill=D.STAHL[2])
    for q, c in ((-42, (120, 128, 134)), (-14, (120, 128, 134))): d.rectangle([bx - 8, by + q, bx + 8, by + q + 18], fill=c, outline=INK); d.rectangle([bx - 6, by + q + 2, bx + 6, by + q + 15], fill=(86, 94, 100))
    c = ((190, 70, 56), (62, 110, 160), (232, 180, 62), (92, 140, 90))[i % 4]; d.rounded_rectangle([bx - 6, by - 38, bx + 5, by - 28], 2, fill=c, outline=INK); d.arc([bx - 3, by - 43, bx + 3, by - 34], 180, 360, fill=INK); d.rectangle([bx - 5, by - 10, bx - 1, by - 5], fill=(40, 44, 52)); d.rectangle([bx + 1, by - 9, bx + 5, by - 3], fill=(236, 226, 190)); d.rounded_rectangle([bx - 7, by + 12, bx + 7, by + 24], 2, fill=(238, 240, 238), outline=INK); d.rectangle([bx - 5, by + 14, bx + 5, by + 18], fill=(60, 160, 200))


def gitter(base, top, fe, x, y0, y1):
    """Reihe der Wartezone: Kupferrohr auf Eisenpfosten, längs der Laufrichtung"""
    d = ImageDraw.Draw(base)
    for a, b in ((y0, y1),):
        bx, ay = fe.px(x, a); _, by = fe.px(x, b); D.schatten(base, [(bx + 5, ay), (bx + 12, ay + 4), (bx + 12, by + 5), (bx + 5, by + 1)], 70)
        for q in (ay, (ay + by) // 2, by): d.rectangle([bx - 4, q - 4, bx + 4, q + 3], fill=D.STAHL[3], outline=INK); d.rectangle([bx - 2, q - 24, bx + 2, q], fill=D.STAHL[2], outline=INK)
        for h, c in ((10, D.STAHL), (23, D.KUPFER)): d.rectangle([bx - 2, ay - h, bx + 2, by - h], fill=c[2]); d.line([(bx - 2, ay - h), (bx - 2, by - h)], fill=c[0]); d.line([(bx + 2, ay - h), (bx + 2, by - h)], fill=c[4])
        for q in (ay, by): d.ellipse([bx - 5, q - 30, bx + 5, q - 20], fill=D.MESSING[1], outline=INK); d.point((bx - 2, q - 27), fill=(255, 250, 220))


def querstange(base, top, fe, x, y):
    """zwei Kupferrohre quer über eine Feldspalte, zwischen Hauswand und Torpfeiler"""
    bx, by = fe.px(x, y); d = ImageDraw.Draw(base); D.schatten(base, [(bx + 6, by), (bx + 32, by), (bx + 40, by + 8), (bx + 14, by + 8)], 70)
    for q in (bx + 5, bx + 26): d.rectangle([q - 4, by - 4, q + 4, by + 3], fill=D.STAHL[3], outline=INK); d.rectangle([q - 2, by - 28, q + 2, by], fill=D.STAHL[2], outline=INK)
    for h, c in ((12, D.STAHL), (25, D.KUPFER)): d.rectangle([bx, by - h - 2, bx + 32, by - h + 2], fill=c[2], outline=INK); d.line([(bx + 1, by - h - 1), (bx + 31, by - h - 1)], fill=c[0])


@functools.lru_cache(None)
def _dach(w, h):
    """Glasdach der Wartehalle: Binder, Pfetten, trübe Scheiben (halb durchsichtig), Firstlüfter aus Patina, Traufe mit Bögen"""
    H = h + 46; im, d = D.neu(w + 24, H); x0, x1, y0, y1 = 12, w + 12, 16, h + 16; m = (y0 + y1) // 2; sch = 32; n = w // sch; hh = (y1 - y0) // 6
    for r in range(6):
        for i in range(n):
            a, b = x0 + i * sch, y0 + r * hh; z = U.h1(i, r, w + 401); oben = r < 3
            if z < .035: f = D.PATINA[1 + (i % 2)] + (255,)                      # Blechtafel statt Scheibe
            elif z < .05: f = D.KUPFER[2] + (255,)
            else: f = ((206, 234, 236) if oben else (150, 196, 204)) + (74 + int(z * 60),)
            d.rectangle([a, b, a + sch, b + hh], fill=f)
            if f[3] < 255:
                d.line([(a + 5, b + hh - 4), (a + 15, b + 3)], fill=(246, 252, 252, 190), width=2)
                if z > .8: d.line([(a + 14, b + hh - 4), (a + 26, b + 3)], fill=(246, 252, 252, 130), width=2)
                if .3 < z < .42: d.polygon([(a + 2, b + hh - 1), (a + 13, b + hh - 1), (a + 2, b + hh - 9)], fill=(96, 88, 70, 200))                            # Ruß in der Ecke
            else: d.line([(a + 2, b + 2), (a + sch - 2, b + 2)], fill=D.hell(f, .35)); [d.point((a + q, b + hh - 4), fill=INK) for q in (4, 16, 28)]
    for r in range(7): b = y0 + r * hh; d.line([(x0, b), (x1, b)], fill=D.STAHL[3], width=3); d.line([(x0, b - 1), (x1, b - 1)], fill=D.STAHL[1])
    for i in range(n + 1):
        a = x0 + i * sch; dick = i % 3 == 0; d.line([(a, y0), (a, y1)], fill=D.STAHL[4 if dick else 3], width=7 if dick else 2)
        if dick: d.line([(a - 2, y0), (a - 2, y1)], fill=D.STAHL[1], width=2); [d.point((a + 1, q), fill=D.MESSING[1]) for q in range(y0 + 6, y1, 11)]
    d.rectangle([x0 - 6, m - 11, x1 + 6, m + 11], fill=D.PATINA[2], outline=INK); d.rectangle([x0 - 5, m - 10, x1 + 5, m - 3], fill=D.PATINA[1]); d.line([(x0 - 4, m - 9), (x1 + 4, m - 9)], fill=D.PATINA[0], width=2); [d.rectangle([q, m + 1, q + 12, m + 6], fill=D.PATINA[4]) for q in range(x0 + 8, x1 - 10, 24)]
    d.rectangle([x0 - 4, y0 - 5, x1 + 4, y0 + 1], fill=D.KUPFER[2], outline=INK); d.line([(x0 - 3, y0 - 4), (x1 + 3, y0 - 4)], fill=D.KUPFER[0])
    d.rectangle([x0 - 6, y1 - 2, x1 + 6, y1 + 9], fill=D.STAHL[3], outline=INK); d.line([(x0 - 5, y1 - 1), (x1 + 5, y1 - 1)], fill=D.STAHL[0], width=2); [d.point((q, y1 + 4), fill=D.MESSING[1]) for q in range(x0, x1 + 1, 8)]
    for i in range(0, n, 3):                                                       # Zierbögen unter der Traufe, Zahnrad in jeder Achse
        a, b = x0 + i * sch, x0 + min(n, i + 3) * sch; d.arc([a + 4, y1 + 2, b - 4, y1 + 44], 180, 360, fill=D.STAHL[4], width=5); d.arc([a + 5, y1 + 3, b - 5, y1 + 45], 180, 360, fill=D.STAHL[1], width=1); KU._ring(d, (a + b) // 2, y1 + 4, 14, D.MESSING if i % 2 else D.KUPFER, 10)
    for q in (x0 + 70, x1 - 96): d.rectangle([q, m - 26, q + 26, m - 8], fill=D.KUPFER[2], outline=INK); d.ellipse([q + 3, m - 36, q + 23, m - 20], fill=D.KUPFER[1], outline=INK); d.ellipse([q + 8, m - 32, q + 18, m - 25], fill=(40, 30, 28))
    return im


def halle(base, top, fe, x0, y0, x1, y1):
    (a, ay), (b, by) = fe.px(x0, y0), fe.px(x1, y1); D.schatten(base, [(a + 34, ay + 16), (b + 34, ay + 16), (b + 34, by + 16), (a + 34, by + 16)], 34); hub = 62
    for i, x in enumerate(range(x0, x1 + 1, 7)):
        for y in (y0, y1):
            bx, qy = fe.px(x, y); d = ImageDraw.Draw(base); d.rectangle([bx - 9, qy - 8, bx + 9, qy + 5], fill=D.STEIN[2], outline=INK); d.rectangle([bx - 5, qy - 40, bx + 5, qy - 4], fill=D.STAHL[3], outline=INK); d.line([(bx - 3, qy - 38), (bx - 3, qy - 5)], fill=D.STAHL[1], width=2); d.rectangle([bx - 7, qy - 12, bx + 7, qy - 8], fill=D.KUPFER[1], outline=INK)
            if y == y1: d = ImageDraw.Draw(top); d.rectangle([bx - 5, qy - 62, bx + 5, qy - 38], fill=D.STAHL[3], outline=INK); d.line([(bx - 3, qy - 60), (bx - 3, qy - 38)], fill=D.STAHL[1], width=2)
    D.setz(top, _dach(b - a, by - ay - 20), a, ay - hub + 4, 12, 0)
    for i in range(1, 7): fe.leuchte(x0 + i * 2, y1 - 1.7, "laterne", "orange", 2.4)


def kisten(base, x, y, i):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 13, y + 3), (x + 13, y + 3), (x + 28, y + 11), (x, y + 11)], 80); f = D.HOLZ
    D.quader(d, x - 13, y - 14, x + 13, y + 4, 18, f[0], f[2]); [d.line([(x - 12, y - 13 + q), (x + 12, y - 13 + q)], fill=f[3]) for q in (5, 11)]; d.line([(x - 12, y + 3), (x + 12, y - 13)], fill=f[3]); [d.line([(x - 12, y - 31 + q), (x + 12, y - 31 + q)], fill=f[1]) for q in (5, 10)]
    if i % 2 == 0: D.quader(d, x - 9, y - 32, x + 8, y - 20, 13, D.KUPFER[1], D.KUPFER[3]); d.ellipse([x - 5, y - 44, x + 4, y - 36], outline=D.KUPFER[4], width=2)


# ---------------------------------------------------------------- Kassen, Medizin
def _haus(base, top, fe, o, zeug, **mehr):
    fe.bau(base, top, [dict(polygon=o["umriss"], stil={"stil": "eingang", "f": None} if mehr.pop("blind", False) else "eingang", dach="ziegel", form="sattel", hoehe=60, zeug=zeug, **mehr)], sperre=False)


def kassen(base, top, fe, o):
    """Kassen und Gästeservice: Backsteinhaus mit fünf Schaltern nach Süden, Markisen, Leuchtband mit Zeichen, Verleih an der Wand"""
    r = o["rect"]; _haus(base, top, fe, o, [("schornstein", -.8, -.5), ("schornstein", .72, -.55), ("oberlicht", -.35, .5), ("oberlicht", .05, .5), ("oberlicht", .45, .5), ("zahnrad", 0, -.45)], blind=True)
    x0, y1 = fe.px(r[0] + .05, r[3] + 0); w = [fe.px(p[0], p[1]) for p in o["umriss"]]; x0, x1, y1 = min(p[0] for p in w), max(p[0] for p in w), max(p[1] for p in w); d = ImageDraw.Draw(base); n = 5; b = (x1 - x0) / n; f = ("karte", "karte", "krone", "wagen", "info")
    d.rectangle([x0 + 4, y1 - 59, x1 - 4, y1 - 45], fill=(96, 40, 32), outline=INK); d.line([(x0 + 5, y1 - 58), (x1 - 5, y1 - 58)], fill=D.MESSING[1], width=2); d.line([(x0 + 5, y1 - 46), (x1 - 5, y1 - 46)], fill=D.MESSING[2])
    for i in range(n):
        m = x0 + int(b * (i + .5)); D.zeichen(d, m, y1 - 52, f[i], KU.GLUT[0], .5, (96, 40, 32)); d.rectangle([m - 24, y1 - 32, m + 24, y1 - 10], fill=D.HOLZ[3], outline=INK); d.rectangle([m - 21, y1 - 30, m + 21, y1 - 12], fill=KU.GLUT[1]); d.rectangle([m - 21, y1 - 30, m + 21, y1 - 25], fill=KU.GLUT[2]); d.line([(m, y1 - 30), (m, y1 - 12)], fill=D.HOLZ[3], width=2)
        d.rectangle([m - 14, y1 - 21, m - 6, y1 - 13], fill=(60, 66, 76)); d.rectangle([m + 7, y1 - 18, m + 15, y1 - 13], fill=(196, 72, 56)); d.rectangle([m - 27, y1 - 11, m + 27, y1 - 5], fill=D.STEIN[1], outline=INK); d.rectangle([m - 25, y1 - 5, m + 25, y1], fill=D.ZIEGEL[3]); fe.leuchte((m + fe.x0) / TP, (y1 - 20 + fe.y0) / TP, "fenster"); fe.leuchte((m + fe.x0) / TP, (y1 + 6 + fe.y0) / TP, "laterne", "warm", 2.0)
        t = ImageDraw.Draw(top); [t.polygon([(m - 28 + q, y1 - 40), (m - 21 + q, y1 - 40), (m - 21 + q + (q - 24) // 9, y1 - 24), (m - 28 + q + (q - 28) // 9, y1 - 24)], fill=(178, 62, 46) if q // 7 % 2 else (248, 238, 216)) for q in range(0, 56, 7)]; t.line([(m - 28, y1 - 40), (m + 28, y1 - 40)], fill=INK); t.line([(m - 31, y1 - 24), (m + 31, y1 - 24)], fill=INK)
    for i, x in enumerate((249.6, 250.5)): fe.ding(base, top, "gruen:handkarren", x + 9.0, r[3] + 1.35, typ="leer", seed=i) if fe.drin(x + 9, r[3]) else None
    rollstuhl(base, x0 + 10, y1 + 9); rollstuhl(base, x0 + 34, y1 + 9)
    for i in range(1, n):
        m = x0 + int(b * i); d.rectangle([m - 3, y1 - 24, m + 3, y1], fill=D.KUPFER[2], outline=INK); d.line([(m - 1, y1 - 23), (m - 1, y1 - 1)], fill=D.KUPFER[0])
    t = ImageDraw.Draw(top); a, b = fe.px(249.1, 395.3), fe.px(251.9, 395.3); [t.rectangle([q, a[1] - 14, min(q + 9, b[0]), a[1] + 8], fill=(178, 62, 46) if (q - a[0]) // 10 % 2 else (248, 238, 216)) for q in range(a[0], b[0], 10)]; t.rectangle([a[0], a[1] - 14, b[0], a[1] + 8], outline=INK); m = (a[0] + b[0]) // 2; t.rounded_rectangle([m - 13, a[1] - 12, m + 13, a[1] + 6], 3, fill=(96, 40, 32), outline=INK); D.zeichen(t, m, a[1] - 3, "info", (250, 240, 214), .6)      # Tresen des Gästeservice auf der Nordseite
    x, y = fe.px(260, 395); D.schild(base, top, x, y, "karte", (150, 56, 42), 70); D.schild(base, top, *fe.px(249, 395), "rolli", (36, 92, 156), 70)


def rollstuhl(base, x, y):
    d = ImageDraw.Draw(base); d.ellipse([x - 9, y - 15, x + 5, y - 1], outline=(40, 44, 50), width=2); d.rectangle([x - 6, y - 20, x + 5, y - 9], fill=(50, 92, 150), outline=INK); d.line([(x - 7, y - 26), (x - 6, y - 9)], fill=(60, 64, 70), width=2); d.line([(x + 5, y - 9), (x + 9, y - 1), (x + 12, y - 1)], fill=(60, 64, 70), width=2); d.ellipse([x + 5, y - 5, x + 10, y], fill=(40, 44, 50))


def medizin(base, top, fe, o):
    """Medizinische Station 1: Backsteinhaus mit weißem Sockelputz, grünem Zeichen, breiter Schiebetür zur Zufahrt, Trage und Sauerstoff an der Wand"""
    _haus(base, top, fe, o, [("schornstein", .8, -.55), ("oberlicht", -.6, .5), ("oberlicht", .25, .5), ("klima", .55, .55), ("luefter", -.75, -.5)], tueren=[305.5], tuer_y=max(p[1] for p in o["umriss"]) * TP, schild=(34, 140, 84))
    w = fe.P(o["umriss"]); x0, x1, y0, y1 = min(p[0] for p in w), max(p[0] for p in w), min(p[1] for p in w), max(p[1] for p in w); d = ImageDraw.Draw(base); m = (x0 + x1) // 2
    d.rectangle([x0 + 1, y1 - 7, x1 - 1, y1 - 1], fill=D.STEIN[1]); d.line([(x0 + 1, y1 - 8), (x1 - 1, y1 - 8)], fill=(34, 140, 84), width=2); q, z = D.neu(64, 64); z.ellipse([0, 0, 63, 63], fill=D.MESSING[2], outline=INK); z.ellipse([4, 4, 59, 59], fill=(34, 140, 84), outline=INK); z.ellipse([7, 7, 56, 56], outline=(240, 246, 240), width=2); D.zeichen(z, 32, 32, "kreuz", (246, 250, 246), 1.6); D.setz(base, q, m, y0 + 74, 32, 32)
    fe.leuchte((m + fe.x0) / TP, (y0 + 74 + fe.y0) / TP, "schrift", "gruen", 2.4, b=44, h=44)
    d.rectangle([x1 - 84, y1 - 34, x1 - 26, y1 - 1], fill=D.STAHL[1], outline=INK); [d.rectangle([a, y1 - 31, a + 25, y1 - 2], fill=D.GLAS[1], outline=INK) for a in (x1 - 81, x1 - 55)]; [d.line([(a + 5, y1 - 10), (a + 16, y1 - 26)], fill=(250, 252, 252), width=2) for a in (x1 - 81, x1 - 55)]; d.rectangle([x1 - 84, y1 - 40, x1 - 26, y1 - 34], fill=(34, 140, 84), outline=INK)
    trage(base, x0 + 40, y1 + 8); [flasche(base, x0 + 84 + i * 9, y1 + 5) for i in range(3)]; D.schild(base, top, *fe.px(300, 395), "kreuz", (34, 140, 84), 70)


def trage(base, x, y):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 26, y), (x + 26, y), (x + 34, y + 5), (x - 18, y + 5)], 70); d.line([(x - 18, y - 9), (x + 14, y)], fill=(150, 156, 160), width=2); d.line([(x + 18, y - 9), (x - 14, y)], fill=(150, 156, 160), width=2); d.rounded_rectangle([x - 26, y - 19, x + 26, y - 8], 3, fill=(236, 240, 240), outline=INK); d.rectangle([x - 24, y - 18, x - 12, y - 10], fill=(170, 210, 226)); d.rectangle([x - 6, y - 19, x - 2, y - 8], fill=(220, 120, 50)); d.rectangle([x + 10, y - 19, x + 14, y - 8], fill=(220, 120, 50)); [d.ellipse([x + q - 3, y - 3, x + q + 3, y + 3], fill=(40, 44, 50)) for q in (-16, 16)]


def flasche(base, x, y): d = ImageDraw.Draw(base); d.rounded_rectangle([x - 4, y - 24, x + 3, y], 3, fill=(60, 120, 170), outline=INK); d.rectangle([x - 4, y - 24, x + 3, y - 18], fill=(246, 246, 244), outline=INK); d.rectangle([x - 2, y - 28, x + 1, y - 24], fill=D.MESSING[1], outline=INK)


# ---------------------------------------------------------------- Bushalt
BUCHTEN = (323.5, 336.5, 349.5)


def bushalt(base, top, fe):
    a, b = fe.px(316, 410.65), fe.px(357, 411.0); d = ImageDraw.Draw(base); [d.rectangle([x, a[1] - 4, x + 14, a[1] + 5], fill=(238, 236, 226) if (x + fe.x0) // 16 % 2 else (214, 210, 198), outline=(176, 170, 156)) for x in range(a[0], b[0], 16)]
    for x in BUCHTEN:
        U.linie(base, fe, [(x - 6.2, 414.9), (x - 5.2, 411.4), (x + 5.2, 411.4), (x + 6.2, 414.9)], 4, (240, 200, 60))
    for i, x in enumerate(BUCHTEN):
        if not fe.drin(x, 412, 9): continue
        D.fahrzeug(base, top, *fe.px(x, 413.1), ("bus", "bus-tuerkis", "bus")[i], 180); X = round(x); wartehaus(base, top, fe, X - 4, X + 4, 409); D.schild(base, top, *fe.px(X + 5, 410), "h", (40, 128, 76), 78, "rund", 1.1); fe.ding(base, top, "gruen:bank", X - 1.0, 408.42, typ="holz"); fe.ding(base, top, "gruen:bank", X + 1.0, 408.42, typ="holz"); fe.ding(base, top, "gruen:muelleimer", float(X - 5), 410.0, typ="trenn"); automat(base, *fe.px(X + 3, 408.4))
    for x in (316, 357): fe.ding(base, top, "gruen:laterne", float(x), 409.0, typ="modern"); fe.leuchte(x, 407, "laterne", "kalt", 4.0)


def automat(base, x, y): d = ImageDraw.Draw(base); d.rectangle([x - 10, y - 34, x + 10, y + 2], fill=(44, 96, 156), outline=INK); d.rectangle([x - 7, y - 30, x + 7, y - 18], fill=(30, 46, 64)); d.line([(x - 4, y - 21), (x + 2, y - 28)], fill=(150, 200, 226)); d.rectangle([x - 7, y - 14, x, y - 10], fill=(230, 190, 60)); d.rectangle([x - 6, y - 7, x + 6, y - 3], fill=(24, 34, 46))


def wartehaus(base, top, fe, x0, x1, y):
    """Wartehäuschen: Glaswand hinten auf der Feldkante, Gründach in top"""
    (a, by), (b, _) = fe.px(x0, y - 1), fe.px(x1, y); d = ImageDraw.Draw(base); D.schatten(base, [(a + 20, by + 12), (b + 24, by + 12), (b + 24, by + 58), (a + 20, by + 58)], 66)
    for q in range(a, b, 32): d.rectangle([q, by - 34, q + 32, by], fill=D.GLAS[1], outline=D.STAHL[3]); d.line([(q + 6, by - 6), (q + 22, by - 28)], fill=D.GLAS[0], width=3)
    d.rectangle([a + 34, by - 32, a + 62, by - 4], fill=(246, 246, 240), outline=INK); d.rectangle([a + 38, by - 28, a + 58, by - 14], fill=(120, 180, 96)); d.line([(a + 38, by - 20), (a + 47, by - 25), (a + 58, by - 17)], fill=(226, 92, 52), width=2)
    im, t = D.neu(b - a + 21, 72); w = b - a + 20; t.rectangle([0, 0, w, 52], fill=(118, 160, 80), outline=INK); X = np.array(im); Y_, X_ = np.mgrid[0:72, 0:w + 1]; g = D.N.hash2(X_ // 3, Y_ // 3, x0); m = (Y_ > 4) & (Y_ < 48) & (X_ > 4) & (X_ < w - 4); X[m & (g < .25), :3] = (96, 138, 64); X[m & (g > .86), :3] = (160, 192, 104); X[m & (g > .985), :3] = (236, 160, 190); im = Image.fromarray(X); t = ImageDraw.Draw(im)
    t.rectangle([0, 0, w, 52], outline=INK); t.rectangle([1, 1, w - 1, 4], fill=(214, 220, 222)); t.rectangle([0, 50, w, 62], fill=(188, 196, 200), outline=INK); t.line([(1, 52), (w - 1, 52)], fill=(244, 246, 246)); t.rectangle([w // 2 - 60, 8, w // 2 + 60, 44], fill=(36, 60, 116), outline=(206, 212, 216)); [t.line([(q, 9), (q, 43)], fill=(66, 96, 160)) for q in range(w // 2 - 48, w // 2 + 60, 12)]; t.line([(w // 2 - 59, 26), (w // 2 + 59, 26)], fill=(66, 96, 160))
    D.setz(top, im, a - 10, by - 74); fe.leuchte((x0 + x1) / 2, y, "laterne", "kalt", 3.4)
