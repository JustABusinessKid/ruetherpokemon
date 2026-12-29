"""Hafenstadt, Dinge am Wegrand und über den Gassen. Eingetragen in k_bau.KATALOG, in DINGE also "bau:hf_<name>"; Aufruf fn(base, top, x, y, seed=0, **wahl), (x, y) = Fußpunkt.
Fest, für Wand, Hof oder Feldecke: faesser, kisten, saecke, anker, tau, netzgestell, pumpe, holz, karren, stockfisch, spritze (Wasserkanone), galion, schild (zeichen=…), moewen
Nur für Höfe: schuppen, bock (Boot auf Böcken), waesche, beet
Mast: mast (Fuß auf einer Feldecke, Spiere mit Rahen und Wanten in top; punkte = Stellen, zu denen Leinen laufen)
Über Gassen (nur top): spann(base, top, p, q, art, seed): flaggen, wimpel, waesche, laternen, netz, takel"""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import k_bau as KU, k_wald as KW, k_gruen as KG
import k_haeuser_teile as T

N, C, INK, _l = KU.N, KU.C, KU.INK, KU._l
HOLZ = _l("D9A872", "BE8A55", "9A6C40", "704B2C", "4A301D"); TEER = _l("7B6A58", "5C4D40", "453A31", "302822", "1F1A17"); EISEN = _l("8C9298", "62686E", "44494F", "2E3237", "1C1F23"); TAU = _l("EADFC0", "CDBE98", "A08F68", "6E6044")
SCH = (20, 20, 26, 96); GLUT = KU.GLUT
FLAGGEN = ((224, 70, 54), (250, 246, 232), (48, 96, 156), (244, 200, 70), (40, 44, 54), (58, 140, 110))


def _sch(d, x0, y0, x1, y1, w=8): d.polygon([(x0, y1), (x1, y1), (x1 + w, y1 + w // 2), (x0 + w, y1 + w // 2)], fill=SCH); d.rectangle([x1, y0 + w // 2, x1 + w, y1 + w // 2], fill=SCH)


def _fass(d, x, y, w=14, h=18, s=0):
    H = (HOLZ, _l("C98F62", "A86F46", "845232", "5C3822", "3C2416"), TEER)[s % 3]
    d.ellipse([x - w // 2 + 3, y - 4, x + w // 2 + 8, y + 4], fill=SCH); d.rounded_rectangle([x - w // 2, y - h, x + w // 2, y + 2], 4, fill=H[1], outline=INK); d.line([(x - w // 2 + 2, y - h + 5), (x - w // 2 + 2, y - 2)], fill=H[0], width=2); d.line([(x + w // 2 - 2, y - h + 5), (x + w // 2 - 2, y - 1)], fill=H[3], width=2)
    for q in (y - h + 7, y - 4): d.line([(x - w // 2 + 1, q), (x + w // 2 - 1, q)], fill=EISEN[2]); d.line([(x - w // 2 + 1, q - 1), (x + w // 2 - 1, q - 1)], fill=EISEN[0])
    d.ellipse([x - w // 2, y - h - 4, x + w // 2, y - h + 4], fill=H[0], outline=INK); d.ellipse([x - w // 2 + 3, y - h - 2, x + w // 2 - 3, y - h + 2], fill=H[2])


def _kiste(d, x, y, w=18, h=13, t=7, s=0):
    H = (HOLZ, _l("E2C08C", "CCA56C", "A98350", "7C5D37", "503B22"), _l("B98C66", "9C7050", "7A553B", "573B28", "37251A"))[s % 3]; _sch(d, x - w // 2, y - h, x + w // 2, y, 6)
    d.rectangle([x - w // 2, y - h, x + w // 2, y], fill=H[1], outline=INK); d.polygon([(x - w // 2, y - h), (x + w // 2, y - h), (x + w // 2, y - h - t), (x - w // 2, y - h - t)], fill=H[0], outline=INK)
    for q in range(y - h + 4, y, 4): d.line([(x - w // 2 + 1, q), (x + w // 2 - 1, q)], fill=H[3])
    for q in (x - w // 2 + 2, x + w // 2 - 2): d.line([(q, y - h + 1), (q, y - 1)], fill=H[2], width=2)
    d.line([(x - w // 2 + 1, y - h - t // 2), (x + w // 2 - 1, y - h - t // 2)], fill=H[2])


def faesser(im, d, x, y, s, r):
    for dx, dy in ((-9, -9), (8, -10), (0, 0), (15, -1), (-15, 0))[:2 + s % 4]: _fass(d, x + dx, y + dy, s=s + dx % 2)
    if s % 3 == 0: d.ellipse([x + 4, y - 12, x + 20, y + 2], fill=HOLZ[1], outline=INK); d.ellipse([x + 7, y - 9, x + 17, y - 1], fill=HOLZ[3], outline=EISEN[2])


def kisten(im, d, x, y, s, r):
    for dx, dy in (((-10, -4), (10, -3), (0, -20), (0, 4)), ((0, -4), (-3, -21), (17, 0)), ((-12, 0), (8, -2), (24, 2)))[s % 3]: _kiste(d, x + dx, y + dy, 18 + (s + dx) % 5, 13, 7, s + dx)
    if s % 2: d.polygon([(x - 8, y - 11), (x + 2, y - 11), (x, y - 16), (x - 6, y - 16)], fill=((226, 96, 60), (240, 196, 88), (180, 200, 210))[s % 3], outline=INK)


def saecke(im, d, x, y, s, r):
    for dx, dy in ((-11, -2), (10, -3), (0, -12), (1, 3))[:3 + s % 2]:
        a, b = x + dx, y + dy; d.ellipse([a - 8, b - 2, a + 16, b + 5], fill=SCH); d.rounded_rectangle([a - 11, b - 13, a + 11, b + 1], 6, fill=((214, 190, 146), (196, 170, 126), (224, 204, 164))[(s + dx) % 3], outline=INK); d.line([(a - 8, b - 9), (a + 6, b - 11)], fill=(240, 224, 190)); d.line([(a - 7, b - 3), (a + 8, b - 3)], fill=(160, 132, 92)); d.polygon([(a + 9, b - 10), (a + 15, b - 13), (a + 13, b - 6)], fill=(196, 170, 126), outline=INK)


def anker(im, d, x, y, s, r):
    d.line([(x + 5, y + 3), (x + 24, y + 9)], fill=SCH, width=5); E = EISEN if s % 3 else _l("B97A54", "955A3C", "71412C", "4C2A1E", "301A14")
    for f, w in ((INK, 7), (E[1], 4)): d.line([(x - 6, y - 40), (x + 2, y - 2)], fill=f, width=w); d.arc([x - 19, y - 24, x + 21, y + 4], 12, 172, fill=f, width=w); d.line([(x - 17, y - 33), (x + 7, y - 38)], fill=f if f == INK else HOLZ[2], width=w)
    d.line([(x - 6, y - 39), (x + 1, y - 4)], fill=E[0]); d.polygon([(x - 21, y - 14), (x - 11, y - 10), (x - 19, y - 4)], fill=E[1], outline=INK); d.polygon([(x + 23, y - 12), (x + 12, y - 9), (x + 20, y - 2)], fill=E[1], outline=INK); d.ellipse([x - 11, y - 49, x - 2, y - 40], outline=INK, width=3)
    for i in range(5): d.ellipse([x + 4 + i * 5, y - 1 + (i % 2) * 2, x + 9 + i * 5, y + 3 + (i % 2) * 2], outline=E[2], width=1)


def tau(im, d, x, y, s, r):
    """aufgeschossene Taue: Spirale aus hellem Hanf, ein Ende läuft aus"""
    for dx, dy, R in ((-9, 0, 11), (11, 2, 9), (0, -9, 8))[:1 + s % 3]:
        a, b = x + dx, y + dy - 3; d.ellipse([a - R + 3, b - R * .6 + 3, a + R + 4, b + R * .6 + 4], fill=SCH); d.ellipse([a - R - 1, b - R * .62 - 1, a + R + 1, b + R * .62 + 2], fill=TAU[1], outline=INK)
        for j in range(int(R * 2.2)): w = j * .62; q = R * (1 - j / (R * 2.4)); d.line([(a + q * math.cos(w), b + q * .6 * math.sin(w)), (a + q * math.cos(w + .5), b + q * .6 * math.sin(w + .5))], fill=TAU[0] if j % 3 else TAU[2], width=2)
        d.ellipse([a - 2, b - 1, a + 2, b + 1], fill=TAU[3])
    d.line([(x + 8, y + 4), (x + 16, y + 6), (x + 21, y + 3), (x + 27, y + 5)], fill=TAU[2], width=3); d.line([(x + 8, y + 3), (x + 16, y + 5), (x + 21, y + 2), (x + 27, y + 4)], fill=TAU[0])


def _netz(d, q, f, schritt=5):
    """Vieleck q mit Netzmaschen füllen (als Schraffur in ein Maskenbild)"""
    x0, y0, x1, y1 = int(min(p[0] for p in q)), int(min(p[1] for p in q)), int(max(p[0] for p in q)), int(max(p[1] for p in q)); w, h = x1 - x0 + 2, y1 - y0 + 2; m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).polygon([(a - x0, b - y0) for a, b in q], fill=255)
    li = Image.new("RGBA", (w, h), (*f, 60)); e = ImageDraw.Draw(li)
    for i in range(-h, w + h, schritt): e.line([(i, 0), (i + h, h)], fill=(*f, 255)); e.line([(i, 0), (i - h, h)], fill=(*f, 255))
    li.putalpha(Image.fromarray((np.asarray(li)[..., 3].astype(int) * (np.asarray(m) > 0)).astype(np.uint8))); return li, x0, y0


NETZFARBE = ((158, 78, 62), (70, 124, 108), (188, 160, 108), (96, 86, 120))


def netzgestell(im, d, x, y, s, r):
    d.polygon([(x - 24, y), (x + 24, y), (x + 34, y + 6), (x - 14, y + 6)], fill=SCH); f = NETZFARBE[s % 4]
    for q in (-24, 24): d.line([(x + q, y - 38), (x + q, y)], fill=INK, width=4); d.line([(x + q, y - 38), (x + q, y)], fill=HOLZ[1], width=2)
    n, a, b = _netz(d, [(x - 23, y - 36), (x + 23, y - 36), (x + 19, y - 8), (x + 6, y - 3), (x - 8, y - 7), (x - 20, y - 4)], f); im.alpha_composite(n, (a, b)); d.line([(x - 26, y - 37), (x + 26, y - 37)], fill=INK, width=4); d.line([(x - 26, y - 38), (x + 26, y - 38)], fill=HOLZ[0], width=2)
    for i in range(6): d.ellipse([x - 22 + i * 8, y - 9 + (i % 2) * 3, x - 18 + i * 8, y - 5 + (i % 2) * 3], fill=(236, 158, 76), outline=INK)


def pumpe(im, d, x, y, s, r):
    _sch(d, x - 6, y - 26, x + 6, y, 8); d.rectangle([x - 5, y - 34, x + 5, y], fill=(58, 104, 84), outline=INK); d.line([(x - 3, y - 32), (x - 3, y - 2)], fill=(112, 160, 136)); d.polygon([(x - 7, y - 34), (x, y - 42), (x + 7, y - 34)], fill=(46, 84, 68), outline=INK); d.line([(x + 5, y - 28), (x + 16, y - 34)], fill=INK, width=3); d.line([(x - 5, y - 20), (x - 13, y - 18)], fill=INK, width=4); d.rectangle([x - 24, y - 9, x - 7, y + 3], fill=(158, 152, 138), outline=INK); d.rectangle([x - 22, y - 7, x - 9, y - 2], fill=(92, 170, 190))


def holz(im, d, x, y, s, r):
    d.polygon([(x - 22, y), (x + 22, y), (x + 30, y + 5), (x - 14, y + 5)], fill=SCH)
    for j in range(4):
        for i in range(7 - j % 2): a, b = x - 21 + i * 7 + (j % 2) * 3, y - 6 - j * 6; q = (s + i * 3 + j) % 3; d.ellipse([a - 3, b, a + 4, b + 6], fill=((220, 178, 120), (200, 154, 98), (184, 136, 84))[q], outline=(78, 52, 32)); d.point((a, b + 3), fill=(120, 82, 48))


def karren(im, d, x, y, s, r):
    d.polygon([(x - 20, y), (x + 24, y), (x + 32, y + 5), (x - 12, y + 5)], fill=SCH); d.line([(x + 14, y - 16), (x + 36, y - 8)], fill=INK, width=4); d.line([(x + 14, y - 16), (x + 36, y - 8)], fill=HOLZ[1], width=2); d.polygon([(x - 22, y - 20), (x + 18, y - 20), (x + 14, y - 8), (x - 18, y - 8)], fill=HOLZ[1], outline=INK); d.line([(x - 20, y - 14), (x + 16, y - 14)], fill=HOLZ[3])
    for q in range(4): c = ((190, 206, 214), (226, 96, 60), (226, 188, 92), (120, 160, 84))[(s + q) % 4]; d.ellipse([x - 19 + q * 9, y - 28, x - 9 + q * 9, y - 18], fill=c, outline=INK)
    d.ellipse([x - 11, y - 15, x + 7, y + 3], fill=None, outline=INK, width=3); d.ellipse([x - 10, y - 14, x + 6, y + 2], outline=HOLZ[2], width=1); [d.line([(x - 2, y - 6), (x - 2 + 7 * math.cos(w), y - 6 + 7 * math.sin(w))], fill=HOLZ[3]) for w in (0, 1.05, 2.1, 3.14, 4.2, 5.25)]


def stockfisch(im, d, x, y, s, r):
    d.polygon([(x - 24, y), (x + 24, y), (x + 32, y + 5), (x - 16, y + 5)], fill=SCH)
    for q in (-23, 23): d.line([(x + q - 5, y), (x + q, y - 34)], fill=HOLZ[3], width=3); d.line([(x + q + 5, y), (x + q, y - 34)], fill=HOLZ[2], width=3)
    for z in (-32, -20):
        d.line([(x - 27, y + z), (x + 27, y + z)], fill=INK, width=3); d.line([(x - 27, y + z - 1), (x + 27, y + z - 1)], fill=HOLZ[0])
        for i in range(7): a = x - 20 + i * 7; d.polygon([(a - 2, y + z + 1), (a + 2, y + z + 1), (a + 3, y + z + 6), (a, y + z + 11), (a - 3, y + z + 6)], fill=((224, 214, 190), (200, 204, 200))[i % 2], outline=(110, 100, 84))


def spritze(im, d, x, y, s, r):
    """Wasserkanone am Rand des Rafting-Kanals: Messingrohr auf Schiffslafette, Fass daneben"""
    f = -1 if s % 2 else 1; d.ellipse([x - 16, y - 4, x + 22, y + 7], fill=SCH); d.rectangle([x - 14, y - 9, x + 12, y], fill=HOLZ[2], outline=INK); d.line([(x - 13, y - 8), (x + 11, y - 8)], fill=HOLZ[0]); [d.ellipse([x + q - 4, y - 4, x + q + 4, y + 4], fill=HOLZ[3], outline=INK) for q in (-9, 7)]
    for c, w in ((INK, 13), (KU.MESSING[2], 10), (KU.MESSING[0], 3)): d.line([(x - 9 * f, y - 12), (x + 17 * f, y - 26)], fill=c, width=w)
    d.ellipse([x + 17 * f - 6, y - 32, x + 17 * f + 6, y - 20], fill=KU.MESSING[1], outline=INK); d.ellipse([x + 17 * f - 3, y - 29, x + 17 * f + 3, y - 23], fill=(30, 44, 56)); d.ellipse([x - 9 * f - 6, y - 18, x - 9 * f + 6, y - 6], fill=KU.MESSING[2], outline=INK); d.line([(x - 9 * f, y - 12), (x - 20 * f, y - 2)], fill=(52, 90, 116), width=3)


def galion(im, d, x, y, s, r):
    """Galionsfigur auf einem Pfahl: eine vergoldete Möwe oder ein Seepferd"""
    _sch(d, x - 4, y - 24, x + 4, y, 8); d.rectangle([x - 4, y - 20, x + 4, y], fill=HOLZ[2], outline=INK); d.polygon([(x - 6, y - 20), (x + 8, y - 20), (x + 14, y - 44), (x + 6, y - 52), (x - 2, y - 46), (x + 3, y - 38), (x - 6, y - 30)], fill=KU.MESSING[1], outline=INK); d.polygon([(x - 6, y - 30), (x - 16, y - 40), (x - 14, y - 26), (x - 5, y - 22)], fill=C.BLAU[1], outline=INK); d.line([(x + 1, y - 24), (x + 8, y - 42)], fill=KU.MESSING[0], width=2); d.point((x + 5, y - 47), fill=INK); d.polygon([(x - 2, y - 47), (x - 8, y - 45), (x - 1, y - 43)], fill=(236, 150, 60), outline=INK)


def moewen(im, d, x, y, s, r):
    for i in range(2 + s % 3): KU.ZEUG["hf_moewe"](im, d, x + (i * 17 + s * 5) % 34 - 16, y - (i * 11 + s * 3) % 18, s * 3 if i else s)


def bank_tau(im, d, x, y, s, r):
    """Bank aus einer Schiffsplanke auf zwei Pollern"""
    d.polygon([(x - 26, y), (x + 26, y), (x + 34, y + 5), (x - 18, y + 5)], fill=SCH); [d.rectangle([x + q - 4, y - 9, x + q + 4, y], fill=TEER[2], outline=INK) for q in (-19, 19)]; d.rectangle([x - 27, y - 14, x + 27, y - 8], fill=HOLZ[1], outline=INK); d.line([(x - 26, y - 13), (x + 26, y - 13)], fill=HOLZ[0]); d.rectangle([x - 27, y - 24, x + 27, y - 18], fill=HOLZ[1], outline=INK); d.line([(x - 26, y - 23), (x + 26, y - 23)], fill=HOLZ[0]); [d.line([(x + q, y - 18), (x + q, y - 14)], fill=INK, width=3) for q in (-19, 19)]


# ---------------------------------------------------------------- Höfe
def schuppen(im, d, x, y, s, r):
    w, h = 50 + s % 3 * 8, 24; W = ((166, 66, 48), (92, 118, 130), (120, 92, 66), (178, 150, 104))[s % 4]; dk = T.dunkel(W, .74); da = (_l("8C99A8", "6D7A8A", "566171", "414A58", "2B323D"), _l("BC644A", "A24F3B", "874030", "653026", "43201A"), HOLZ)[s % 3]; a, b = x - w // 2, x + w // 2
    d.polygon([(b, y - h - 20), (b + 16, y - h - 12), (b + 16, y + 8), (a + 16, y + 8), (a, y)], fill=SCH); d.rectangle([a, y - h, b, y], fill=W, outline=INK)
    for q in range(a + 5, b, 5): d.line([(q, y - h + 1), (q, y - 1)], fill=dk)
    t = a + 12 + s % 5; d.rectangle([t, y - 19, t + 13, y], fill=T.dunkel(W, .5), outline=(236, 226, 200)); d.line([(t + 1, y - 18), (t + 12, y - 1)], fill=dk); d.rectangle([b - 19, y - 18, b - 8, y - 9], fill=C.GLAS[2], outline=(236, 226, 200)); d.line([(b - 14, y - 18), (b - 14, y - 9)], fill=(236, 226, 200))
    for j in range(5): d.rectangle([a - 3, y - h - 26 + j * 6, b + 3, y - h - 20 + j * 6], fill=da[1 + (j + s) % 2], outline=da[3])
    d.rectangle([a - 3, y - h - 26, b + 3, y - h + 4], outline=INK); d.line([(a - 2, y - h - 25), (b + 2, y - h - 25)], fill=da[0])
    if s % 2: d.rectangle([a + 6, y - h - 17, a + 20, y - h - 9], fill=da[0], outline=da[3])


def bock(im, d, x, y, s, r):
    """Boot kieloben auf Böcken, frisch gestrichen"""
    f = ((58, 104, 138), (168, 62, 46), (64, 118, 88), (206, 158, 62))[s % 4]; d.polygon([(x - 34, y), (x + 34, y), (x + 44, y + 7), (x - 24, y + 7)], fill=SCH)
    for q in (-20, 20): d.line([(x + q - 6, y), (x + q, y - 12)], fill=HOLZ[3], width=3); d.line([(x + q + 6, y), (x + q, y - 12)], fill=HOLZ[2], width=3)
    d.polygon([(x - 38, y - 12), (x - 30, y - 25), (x - 8, y - 32), (x + 18, y - 30), (x + 36, y - 20), (x + 42, y - 12)], fill=f, outline=INK); d.line([(x - 31, y - 24), (x - 8, y - 31), (x + 18, y - 29), (x + 38, y - 16)], fill=T.hell(f, 44), width=2)
    for v in (4, 8, 12): d.line([(x - 36 + v // 2, y - 12 - v), (x + 40 - v, y - 12 - v)], fill=T.dunkel(f, .8))
    d.rectangle([x - 39, y - 14, x + 42, y - 11], fill=HOLZ[1], outline=INK)


def waesche(im, d, x, y, s, r):
    for q in (-30, 30): d.line([(x + q, y - 34), (x + q, y)], fill=INK, width=3); d.line([(x + q, y - 34), (x + q, y)], fill=HOLZ[1])
    rng = N.rnd(s * 13 + 5)
    for z in (-32, -14):
        T.kabel(d, x - 30, y + z, x + 30, y + z, 3, (90, 84, 74)); a = x - 26
        while a < x + 18: c = C.STOFFE[int(rng.integers(0, 10))]; w, h = int(rng.integers(7, 14)), int(rng.integers(8, 13)); d.rectangle([a + 4, y + z + 8, a + w + 4, y + z + h + 8], fill=(20, 20, 26, 50)); d.rectangle([a, y + z + 3, a + w, y + z + 3 + h], fill=c, outline=T.dunkel(c, .68)); d.line([(a + 1, y + z + 5), (a + w - 1, y + z + 5)], fill=T.hell(c, 24)); a += w + 3


def beet(im, d, x, y, s, r):
    d.rectangle([x - 26, y - 26, x + 26, y], fill=(96, 70, 48), outline=HOLZ[3]); d.rectangle([x - 26, y - 1, x + 26, y + 3], fill=HOLZ[2], outline=INK)
    for j in range(3):
        for i in range(7): a, b = x - 22 + i * 7, y - 20 + j * 8; c = ((120, 178, 74), (86, 150, 66), (146, 190, 96))[(i + j * 2 + s) % 3]; d.ellipse([a - 3, b - 3, a + 3, b + 3], fill=c, outline=(52, 96, 44)); d.point((a - 1, b - 2), fill=(200, 224, 140)); (j + s) % 3 == 0 and d.point((a, b), fill=(230, 96, 70))


def floss(im, d, x, y, s, r):
    """Rundboot der Sturmbucht, zum Flicken an Land auf Balken"""
    f = ((238, 152, 76), (96, 158, 190), (226, 196, 92))[s % 3]; d.ellipse([x - 26, y - 24, x + 40, y + 12], fill=SCH); [d.rectangle([x + q - 4, y - 14, x + q + 4, y + 8], fill=HOLZ[3], outline=INK) for q in (-14, 14)]; d.ellipse([x - 31, y - 36, x + 31, y + 4], fill=T.dunkel(f, .72), outline=INK); d.ellipse([x - 31, y - 41, x + 31, y - 2], fill=f, outline=INK); d.ellipse([x - 21, y - 34, x + 21, y - 9], fill=(74, 58, 48), outline=INK); d.arc([x - 27, y - 38, x + 27, y - 5], 170, 290, fill=T.hell(f, 40), width=3)
    [d.ellipse([x + 14 * math.cos(w) - 5, y - 22 + 8 * math.sin(w) - 4, x + 14 * math.cos(w) + 5, y - 22 + 8 * math.sin(w) + 4], fill=(52, 96, 140), outline=INK) for w in np.arange(0, 6.2, 1.047)]; d.ellipse([x - 4, y - 25, x + 4, y - 19], fill=C.MESSING[1], outline=INK)


# ---------------------------------------------------------------- Mast und Schild
def mast(base, top, x, y, seed=0, hoehe=150, punkte=(), fahne=True):
    """Spiere mit zwei Rahen, Mastkorb und Wanten; Fuß auf einer Feldecke. Nur der Köcher steht in base"""
    x, y = int(x), int(y); s = seed; d = ImageDraw.Draw(base); q = Image.new("L", base.size, 0); ImageDraw.Draw(q).line([(x, y), (x + hoehe // 3, y + hoehe // 6)], fill=255, width=5); KW.KB.schatte(base, np.asarray(q) > 0)
    d.ellipse([x - 9, y - 6, x + 9, y + 6], fill=(150, 144, 130), outline=INK); d.ellipse([x - 6, y - 4, x + 6, y + 3], fill=TEER[1], outline=INK); d = ImageDraw.Draw(top); k = y - hoehe
    d.line([(x, y), (x, k)], fill=INK, width=8); d.line([(x, y), (x, k)], fill=HOLZ[2], width=6); d.line([(x - 1, y), (x - 1, k)], fill=HOLZ[0], width=2)
    for z in range(14, int(hoehe * .4), 9): d.line([(x - 3, y - z), (x + 3, y - z)], fill=TAU[1])
    for v, b in ((.52, 34), (.80, 24)):
        yy = y - int(hoehe * v); g = (s % 5 - 2) * 2; d.line([(x - b, yy + g), (x + b, yy - g)], fill=INK, width=7); d.line([(x - b + 1, yy + g), (x + b - 1, yy - g)], fill=(240, 230, 206), width=5); [d.line([(x + t, yy - 3 - int(g * t / b)), (x + t + 1, yy + 3 - int(g * t / b))], fill=(150, 132, 100)) for t in range(-b + 5, b, 8)]
        d.line([(x - b, yy + g), (x, yy - 24)], fill=(74, 60, 44)); d.line([(x + b, yy - g), (x, yy - 24)], fill=(74, 60, 44))
    yy = y - int(hoehe * .62); d.polygon([(x - 11, yy - 9), (x + 11, yy - 9), (x + 8, yy + 3), (x - 8, yy + 3)], fill=HOLZ[1], outline=INK); d.line([(x - 10, yy - 4), (x + 10, yy - 4)], fill=HOLZ[3])
    for i in range(1, 8):                                                         # Strickleiter
        a = y - int(hoehe * .06 * i) - 6
        if a > yy + 6: d.line([(x + 6, a), (x + 13, a)], fill=TAU[2])
    d.line([(x + 6, y - 12), (x + 6, yy + 3)], fill=TAU[3]); d.line([(x + 13, y - 8), (x + 8, yy + 3)], fill=TAU[3]); d.rectangle([x - 3, k - 3, x + 3, k + 2], fill=KU.MESSING[1], outline=INK)
    if fahne: f = FLAGGEN[(s * 5 + 2) % 6]; d.polygon([(x + 2, k + 2), (x + 30, k + 6), (x + 22, k + 11), (x + 29, k + 17), (x + 2, k + 14)], fill=f, outline=INK); d.line([(x + 3, k + 8), (x + 22, k + 11)], fill=T.dunkel(f, .8))
    for i, p in enumerate(punkte): spann(base, top, (x, k + 10 + 8 * (i % 3)), p, ("flaggen", "takel", "laternen", "wimpel")[(i + s) % 4], s + i)


def schild(im, d, x, y, s, r, zeichen="hf_anker", farbe=None):
    f = farbe or (C.BLAU, C.ROT, C.GRUEN, C.DUNKELHOLZ)[s % 4]; d.line([(x + 3, y + 1), (x + 18, y + 8)], fill=SCH, width=3); d.line([(x, y - 40), (x, y)], fill=INK, width=5); d.line([(x, y - 40), (x, y)], fill=HOLZ[1], width=3); d.line([(x, y - 38), (x + 21, y - 38)], fill=INK, width=2); d.rectangle([x + 3, y - 35, x + 21, y - 18], fill=f[1], outline=INK); d.rectangle([x + 5, y - 33, x + 19, y - 20], outline=f[0]); zw, zh = T.zeichen_mass(zeichen); T.zeichen(d, x + 12 - zw // 2, y - 26 - zh // 2, zeichen, (255, 248, 226), C.GELB[1])


# ---------------------------------------------------------------- Gespanntes
def spann(base, top, p, q, art="flaggen", seed=0):
    """Leine von p nach q (Bildpixel) in top, mit Schatten am Boden"""
    (x0, y0), (x1, y1) = p, q; L = math.hypot(x1 - x0, y1 - y0)
    if L < 24 or max(x0, x1) < -60 or max(y0, y1) < -60 or min(x0, x1) > top.width + 60 or min(y0, y1) > top.height + 60: return
    if art == "waesche": KG.ding(base, top, x0, y0, "waescheleine", seed, zu=(int(x1 - x0), int(y1 - y0))); return
    if art == "wimpel": KG.ding(base, top, x0, y0, "wimpelkette", seed, zu=(int(x1 - x0), int(y1 - y0)), sack=8 + int(L // 40)); return
    d = ImageDraw.Draw(top); rng = N.rnd(seed * 31 + 3); steil = abs(y1 - y0) > 1.2 * abs(x1 - x0); sack = max(6, L / 14); f = lambda t, e=0: (x0 + (x1 - x0) * t + (sack * 2 * t * (1 - t) if steil else 0), y0 + (y1 - y0) * t + (0 if steil else sack * 4 * t * (1 - t)) + e); n = max(4, int(L / 6)); pts = [f(i / n) for i in range(n + 1)]
    if art == "netz":                                                             # durchhängendes Fischernetz mit Korkschwimmern
        b = min(46, L * .34); q_ = [f(i / 12) for i in range(13)] + [(f(i / 12)[0] + (b * math.sin(math.pi * i / 12) if steil else 0), f(i / 12)[1] + (0 if steil else 6 + b * math.sin(math.pi * i / 12))) for i in range(12, -1, -1)]; li, a, c = _netz(d, q_, NETZFARBE[seed % 4], 6); KW._rand(top, li, a, c); d = ImageDraw.Draw(top); d.line(pts, fill=TAU[1], width=2)
        for i in range(1, 12): u, v = q_[25 - i]; d.ellipse([u - 2, v - 2, u + 2, v + 2], fill=(236, 158, 76), outline=INK)
    else:
        d.line(pts, fill=(60, 52, 42), width=2 if art == "takel" else 1)
        if art == "flaggen":                                                      # Signalflaggen
            for i in range(1, n, 2):
                u, v = pts[i]; a, b = FLAGGEN[int(rng.integers(0, 6))], FLAGGEN[int(rng.integers(0, 6))]; w, h = (9, 8) if steil else (8, 10); d.rectangle([u, v, u + w, v + h], fill=a, outline=(44, 40, 38)); k = int(rng.integers(0, 4))
                if k == 0: d.rectangle([u + 1, v + h // 2, u + w - 1, v + h - 1], fill=b)
                elif k == 1: d.rectangle([u + w // 2 - 1, v + 1, u + w // 2 + 1, v + h - 1], fill=b); d.rectangle([u + 1, v + h // 2 - 1, u + w - 1, v + h // 2], fill=b)
                elif k == 2: d.rectangle([u + w // 2, v + 1, u + w - 1, v + h - 1], fill=b)
        elif art == "laternen":
            m = max(1, int(L / 46))
            for i in range(m): u, v = f((i + .5) / m); d.line([(u, v), (u, v + 5)], fill=INK); d.rectangle([u - 4, v + 6, u + 4, v + 15], fill=GLUT[1], outline=INK); d.rectangle([u - 2, v + 8, u + 1, v + 13], fill=GLUT[0]); d.polygon([(u - 6, v + 6), (u, v + 1), (u + 6, v + 6)], fill=EISEN[2], outline=INK); d.line([(u - 5, v + 16), (u + 5, v + 16)], fill=INK)
        else:                                                                     # Takelwerk: zweite Leine, Blöcke, hängendes Tau
            d.line([f(i / n, 9) for i in range(n + 1)], fill=(84, 72, 56)); [d.line([f(i / n), f(i / n, 9)], fill=(84, 72, 56)) for i in range(1, n, 2)]
            for t in (.3, .68): u, v = f(t, 10); d.ellipse([u - 4, v - 2, u + 4, v + 8], fill=HOLZ[1], outline=INK); d.line([(u, v + 8), (u, v + 24)], fill=TAU[2]); d.arc([u - 3, v + 22, u + 3, v + 28], 0, 250, fill=INK)
    for u, v in (pts[0], pts[-1]): d.rectangle([u - 2, v - 2, u + 1, v + 1], fill=EISEN[2], outline=INK)


# ---------------------------------------------------------------- Eintragen
@functools.lru_cache(900)
def _blatt(name, seed, wahl):
    im = Image.new("RGBA", (220, 160), (0, 0, 0, 0)); _FN[name](im, ImageDraw.Draw(im), 100, 110, seed, None, **dict(wahl)); return im


_FN = dict(faesser=faesser, kisten=kisten, saecke=saecke, anker=anker, tau=tau, netzgestell=netzgestell, pumpe=pumpe, holz=holz, karren=karren, stockfisch=stockfisch, spritze=spritze, galion=galion, moewen=moewen, bank=bank_tau, schuppen=schuppen, bock=bock, waesche=waesche, beet=beet, floss=floss, schild=schild)


def _ding(name):
    def fn(base, top, x, y, seed=0, ebene="base", **wahl): KW._rand(base if ebene == "base" else top, _blatt(name, int(seed), tuple(sorted(wahl.items()))), int(x) - 100, int(y) - 110)
    return fn


KU.KATALOG.update({"hf_" + n: _ding(n) for n in _FN}); KU.KATALOG["hf_mast"] = mast
