"""Bausteine „Fabrikstadt“ (Reich der Maschinen), Teil 2: Dinge auf Gassen, Höfen und Plätzen. Jeder Baustein fn(base, top, x, y, seed=0, **wahl), (x, y) = Fuß in Bildpixeln.
Sie stehen als „bau:ma_…“ im Katalog von k_bau (für DINGE der Bereichsdatei).

  fest (gehört auf feste Felder, an Wände oder auf Feldecken), alles in base:
    ma_kisten, ma_faesser, ma_kohle (R), ma_lore (richtung 0 | 90, inhalt), ma_ventil, ma_rohre, ma_raeder, ma_feuerschale, ma_trommel, ma_saecke, ma_tank (metall), ma_werkbank, ma_kessel (metall, laenge),
    ma_pflanzkessel, ma_pumpe, ma_amboss, ma_poller, ma_eck (acht kleine Dinge je seed % 8, für Feldecken an der Wand), ma_schmelzofen, ma_kohlenlore (Verkaufsstand auf Grubenrädern), ma_parkplan (Tafel, art = tafel | schirm),
    ma_retter (Pfosten, art = defi | tourniquet), ma_lokomotive (Denkmal, 11 Felder lang)
  Mast in base, Kopf in top:  ma_uhr (vier Zifferblätter), ma_schild (zeichen, farbe; hängt an einem Ausleger, ganz in top)
  über den Köpfen (top), Schatten in base:  ma_rohrbruecke (nach, metall, breit), ma_lampenkette (nach), ma_foerderband (nach, ebene), ma_portalkran (nach; Füße in base)
  flach (begehbar):  ma_drehscheibe (R), ma_deckel, ma_oel, ma_wasserspiel (R), ma_radplatte (R, metall)"""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import k_bau as KU, k_wald as KW, k_gruen as KG
from k_maschinen_bau import (N, INK, ZIEGEL, KLINK, EISEN, MESSING, KUPFER, PATINA, CREME, HOLZ, KOHLE, STAHL, GLUT, GLAS, ROT, zylinder, esse, rad, zeichen, _rohr, _muffe, _handrad, _manometer, _l)

SCH = (18, 16, 22, 96)
KATALOG = {}


def _paste(bild, im, x, y): KW._rand(bild, im, int(x), int(y))


def ding(w, h, ax, ay, ebene="base"):
    """Ein Baustein, der einmal auf ein Blatt w x h gezeichnet wird (Fuß bei ax, ay) und dann eingesetzt wird: fn(im, d, x, y, s, **wahl)"""
    def deko(fn):
        @functools.lru_cache(None)
        def blatt(seed, wahl): im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); fn(im, ImageDraw.Draw(im), ax, ay, seed, **dict(wahl)); return im
        def setze(base, top, x, y, seed=0, **wahl): _paste(base if ebene == "base" else top, blatt(int(seed), tuple(sorted(wahl.items()))), int(x) - ax, int(y) - ay)
        KATALOG[fn.__name__] = setze; return setze
    return deko


def _fass(d, x, y, s=0, r=8, h=19):
    c = (HOLZ, ROT, PATINA, HOLZ, STAHL)[s % 5]; d.ellipse([x - r + 5, y - 6, x + r + 8, y + 5], fill=SCH); d.rectangle([x - r, y - h, x + r, y - 2], fill=c[2]); d.ellipse([x - r, y - 7, x + r, y + 2], fill=c[2], outline=INK); d.rectangle([x - r + 1, y - h, x + r - 1, y - 3], fill=c[2]); d.rectangle([x - r + 2, y - h, x - r + 4, y - 2], fill=c[0]); d.rectangle([x + r - 4, y - h, x + r - 1, y - 2], fill=c[3])
    for z in (-6, -h + 5): d.line([(x - r, y + z), (x + r, y + z)], fill=EISEN[3], width=2)
    d.line([(x - r, y - h), (x - r, y - 3)], fill=INK); d.line([(x + r, y - h), (x + r, y - 3)], fill=INK); d.ellipse([x - r, y - h - 5, x + r, y - h + 4], fill=c[1], outline=INK); d.ellipse([x - r + 3, y - h - 3, x + r - 3, y - h + 2], fill=c[3] if s % 3 else KOHLE[3])


def _kiste(d, x, y, b=18, h=15, offen=0):
    d.polygon([(x + b // 2, y - h), (x + b // 2 + 8, y - h + 6), (x + b // 2 + 8, y + 3), (x - b // 2 + 5, y + 3), (x - b // 2, y)], fill=SCH); d.rectangle([x - b // 2, y - h, x + b // 2, y], fill=HOLZ[2], outline=INK); d.rectangle([x - b // 2, y - h - 8, x + b // 2, y - h], fill=HOLZ[1], outline=INK); d.line([(x - b // 2 + 1, y - h - 7), (x + b // 2 - 1, y - h - 7)], fill=HOLZ[0])
    for q in range(x - b // 2 + 5, x + b // 2 - 1, 5): d.line([(q, y - h + 1), (q, y - 1)], fill=HOLZ[3]); d.line([(q, y - h - 6), (q, y - h - 1)], fill=HOLZ[2])
    d.rectangle([x - b // 2 + 1, y - h + 1, x + b // 2 - 1, y - h + 2], fill=HOLZ[0]); d.line([(x - b // 2 + 1, y - 3), (x + b // 2 - 1, y - 3)], fill=HOLZ[1])
    if offen: d.rectangle([x - b // 2 + 2, y - h - 7, x + b // 2 - 2, y - h - 1], fill=KOHLE[3]); [d.ellipse([q - 3, y - h - 8, q + 3, y - h - 2], fill=(MESSING, KUPFER)[i % 2][1], outline=INK) for i, q in enumerate(range(x - b // 2 + 6, x + b // 2 - 3, 7))]


@ding(76, 76, 34, 58)
def ma_kisten(im, d, x, y, s, n=None):
    n = n or 2 + s % 3; _kiste(d, x + 13, y - 11, 20, 15) if n > 3 else None; _kiste(d, x - 10, y, 20, 16, s % 2); _kiste(d, x + 13, y + 3, 19, 14, (s // 2) % 2)
    if n > 2: _kiste(d, x - 8, y - 23, 17, 12)


@ding(80, 70, 34, 52)
def ma_faesser(im, d, x, y, s, n=None):
    n = n or 3 + s % 2; _fass(d, x + 4, y - 11, s + 1) if n > 3 else None; _fass(d, x - 12, y - 5, s); _fass(d, x + 8, y, s + 2)
    if n > 2: d.ellipse([x + 20, y - 8, x + 41, y + 7], fill=SCH); d.rounded_rectangle([x + 17, y - 11, x + 37, y + 3], 5, fill=HOLZ[2], outline=INK); d.rectangle([x + 20, y - 9, x + 34, y - 7], fill=HOLZ[0]); d.line([(x + 22, y - 10), (x + 22, y + 2)], fill=EISEN[3], width=2); d.line([(x + 31, y - 10), (x + 31, y + 2)], fill=EISEN[3], width=2)


def _haufen(im, x, y, R, col, s, glut=0.0, flach=.62):
    """Schüttkegel aus Brocken: Farbreihe col, glut = Anteil glimmender Brocken"""
    a = np.asarray(im).copy(); h, w = a.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; dx, dy = X - x, (Y - y) / flach; r = np.hypot(dx, dy); z = np.clip(1 - r / R, 0, 1); rand = R * (.92 + .16 * N.value(X, Y, 9, s)); m = r < rand; sh = np.hypot(dx - R * .32, dy - R * .24) < rand * .98; a[sh & ~m] = SCH
    d1, d2, ox, oy, idv = N.cells(X, Y + (z * R * .5).astype(np.int64), 7, s + 1); i = 2 - ((-(dx + dy * .8) / R) > .12).astype(int) + ((dx + dy * .8) / R > .3) + (idv > .72) - (idv < .16); i[(d2 - d1) < 1.2] += 1; i[(ox + oy) < -3] -= 1; a[m, :3] = np.array(col, np.uint8)[np.clip(i, 0, 4)][m]; a[m, 3] = 255
    if glut: g = m & (idv < glut) & (d2 - d1 > 1); a[g, :3] = np.array(GLUT, np.uint8)[np.clip(i + 1, 0, 4)][g]
    im.paste(Image.fromarray(a))


@ding(240, 180, 110, 96)
def ma_kohle(im, d, x, y, s, R=30, schaufel=True):
    _haufen(im, x, y - R * .3, R, KOHLE, s); d = ImageDraw.Draw(im)
    for i in range(int(R * .5)): w, r = N.hash2(i, s, 5) * 6.28, R * (.95 + .4 * N.hash2(i, s, 6)); a, b = x + r * math.cos(w), y - R * .3 + r * .62 * math.sin(w); d.rectangle([a, b, a + 1 + i % 3, b + 1 + i % 2], fill=KOHLE[i % 3 + 1])
    if schaufel: d.line([(x + R * .3, y - R * .9), (x + R * .62, y + 1)], fill=HOLZ[0], width=3); d.line([(x + R * .3 + 1, y - R * .9), (x + R * .62 + 1, y + 1)], fill=HOLZ[3]); d.polygon([(x + R * .55, y - 3), (x + R * .8, y - 5), (x + R * .84, y + 8), (x + R * .68, y + 11), (x + R * .58, y + 6)], fill=STAHL[1], outline=INK)


@ding(90, 80, 42, 54)
def ma_lore(im, d, x, y, s, richtung=0, inhalt="kohle", gleis=True):
    c = (EISEN, ROT, KUPFER)[s % 3]
    if gleis:
        for q in range(-34, 36, 9): d.rectangle([x + q - 2, y - 8, x + q + 2, y + 6], fill=HOLZ[3], outline=HOLZ[4])
        for z in (-6, 3): d.line([(x - 38, y + z), (x + 38, y + z)], fill=STAHL[3], width=3); d.line([(x - 38, y + z - 1), (x + 38, y + z - 1)], fill=STAHL[0])
    d.polygon([(x - 16, y + 5), (x + 24, y - 12), (x + 33, y - 6), (x + 28, y + 8), (x - 10, y + 9)], fill=SCH)
    for q in (-12, 12): d.ellipse([x + q - 6, y - 7, x + q + 6, y + 5], fill=EISEN[2], outline=INK); d.ellipse([x + q - 2, y - 3, x + q + 2, y + 1], fill=STAHL[1])
    d.polygon([(x - 24, y - 22), (x + 24, y - 22), (x + 18, y - 4), (x - 18, y - 4)], fill=c[2], outline=INK); d.polygon([(x - 22, y - 21), (x - 14, y - 21), (x - 12, y - 5), (x - 17, y - 5)], fill=c[1]); d.polygon([(x - 24, y - 34), (x + 24, y - 34), (x + 24, y - 21), (x - 24, y - 21)], fill=c[1], outline=INK); d.rectangle([x - 21, y - 32, x + 21, y - 24], fill=KOHLE[3])
    for q in range(-18, 20, 9): d.point((x + q, y - 19), fill=c[0]); d.point((x + q, y - 8), fill=c[0])
    F = {"kohle": KOHLE, "erz": KUPFER, "glut": GLUT, "gold": MESSING}[inhalt]
    for i in range(22): a, b = x - 18 + int(N.hash2(i, s, 1) * 36), y - 35 + int(N.hash2(i, s, 2) * 10); r = 2 + i % 3; d.ellipse([a - r, b - r, a + r, b + r], fill=F[(i * 7) % 3 + (inhalt == "glut" and i % 4 == 0)], outline=F[4])


@ding(80, 90, 38, 72)
def ma_ventil(im, d, x, y, s, metall=None):
    c = {"kupfer": KUPFER, "messing": MESSING, "patina": PATINA}.get(metall) or (KUPFER, PATINA, KUPFER, MESSING)[s % 4]; d.ellipse([x - 24, y - 5, x + 36, y + 8], fill=SCH); d.rectangle([x - 26, y - 4, x + 26, y + 3], fill=EISEN[3], outline=INK); d.line([(x - 25, y - 3), (x + 25, y - 3)], fill=EISEN[0])
    for q, h in ((-17, 40), (0, 30), (17, 46)): _rohr(d, (x + q, y - h), (x + q, y - 3), 7, c); _muffe(d, x + q, y - 7, 7, c); d.ellipse([x + q - 6, y - h - 5, x + q + 6, y - h + 4], fill=c[1], outline=INK)
    _rohr(d, (x - 17, y - 22), (x + 17, y - 22), 7, c); _handrad(d, x, y - 33, 8); _handrad(d, x - 17, y - 14, 5, MESSING); _manometer(d, x + 17, y - 34, 6); d.line([(x + 17, y - 50), (x + 17, y - 56)], fill=c[2], width=3)


@ding(100, 60, 46, 44)
def ma_rohre(im, d, x, y, s):
    c = (KUPFER, EISEN, PATINA)[s % 3]; d.rectangle([x - 34, y - 6, x + 42, y + 6], fill=SCH)
    for r, n in ((0, 4), (1, 3), (2, 2)):
        for i in range(n):
            z = y - 2 - r * 7 - (3 - i) * 0; q = -34 + r * 3 + i * 0; yy = y - 1 - r * 8 - i * 4 + r * 2; d.rectangle([x + q, yy - 6, x + 32 - r * 3, yy], fill=c[2], outline=INK); d.line([(x + q + 1, yy - 5), (x + 31 - r * 3, yy - 5)], fill=c[0]); e = x + 32 - r * 3; d.ellipse([e - 3, yy - 7, e + 5, yy + 1], fill=c[1], outline=INK); d.ellipse([e - 1, yy - 5, e + 3, yy - 1], fill=KOHLE[4])
    for q in (-22, 18): d.line([(x + q, y + 1), (x + q, y - 26)], fill=HOLZ[3], width=3); d.line([(x + q - 1, y + 1), (x + q - 1, y - 26)], fill=HOLZ[1])


@ding(100, 80, 46, 58)
def ma_raeder(im, d, x, y, s):
    rad(d, x + 12, y - 20, 17 + s % 4, STAHL if s % 2 else MESSING, w0=s * .2); rad(d, x - 14, y - 12, 20 + s % 5, (MESSING, KUPFER, EISEN)[s % 3], w0=s * .4); rad(d, x + 16, y + 2, 11, (KUPFER, EISEN, MESSING)[s % 3], w0=.2)


@ding(60, 60, 28, 44)
def ma_feuerschale(im, d, x, y, s, R=13):
    d.ellipse([x - 12, y - 5, x + 22, y + 7], fill=SCH)
    for q in (-9, 0, 9): d.line([(x + q * .5, y - 12), (x + q, y + (3 if q == 0 else 0))], fill=INK, width=3); d.line([(x + q * .5, y - 12), (x + q, y + (3 if q == 0 else 0))], fill=EISEN[1])
    d.pieslice([x - R, y - 26, x + R, y - 6], 0, 180, fill=EISEN[2], outline=INK); d.ellipse([x - R, y - 22, x + R, y - 11], fill=EISEN[1], outline=INK); d.ellipse([x - R + 2, y - 21, x + R - 2, y - 12], fill=GLUT[4])
    for i in range(16): a, b = x + int((N.hash2(i, s, 1) - .5) * 2 * (R - 4)), y - 17 + int((N.hash2(i, s, 2) - .5) * 6); d.rectangle([a - 1, b - 1, a + 1, b + 1], fill=(GLUT[1], GLUT[2], GLUT[3], KOHLE[2])[i % 4])
    for q, h, c in ((-5, 9, 3), (4, 11, 3), (0, 15, 3), (-2, 9, 2), (3, 7, 2), (0, 6, 0)): d.polygon([(x + q - 3, y - 16), (x + q + 3, y - 16), (x + q + (s + q) % 3 - 1, y - 16 - h)], fill=GLUT[c])


@ding(70, 60, 32, 46)
def ma_trommel(im, d, x, y, s):
    d.ellipse([x - 12, y - 6, x + 28, y + 6], fill=SCH); d.ellipse([x - 6, y - 32, x + 22, y - 1], fill=HOLZ[3], outline=INK); d.rectangle([x - 6, y - 26, x + 8, y - 6], fill=(KOHLE, KUPFER)[s % 2][2])
    for q in range(-5, 9, 2): d.line([(x + q, y - 27), (x + q, y - 5)], fill=(KOHLE, KUPFER)[s % 2][1 if q % 4 else 3])
    d.ellipse([x - 20, y - 33, x + 6, y], fill=HOLZ[1], outline=INK); d.arc([x - 18, y - 31, x + 4, y - 2], 160, 280, fill=HOLZ[0], width=2)
    for w in range(0, 180, 45): a = math.radians(w); d.line([(x - 7 - 11 * math.cos(a), y - 17 - 14 * math.sin(a)), (x - 7 + 11 * math.cos(a), y - 17 + 14 * math.sin(a))], fill=HOLZ[3])
    d.ellipse([x - 11, y - 21, x - 3, y - 12], fill=EISEN[2], outline=INK)


@ding(70, 50, 32, 38)
def ma_saecke(im, d, x, y, s):
    for q, z in ((10, -12), (-10, -6), (8, 0), (-1, -17))[:3 + s % 2]: d.ellipse([x + q - 8, y + z - 8, x + q + 16, y + z + 5], fill=SCH); d.rounded_rectangle([x + q - 12, y + z - 11, x + q + 11, y + z + 2], 5, fill=CREME[2 + (q > 0)], outline=INK); d.line([(x + q - 8, y + z - 9), (x + q + 5, y + z - 9)], fill=CREME[1]); d.line([(x + q + 8, y + z - 9), (x + q + 11, y + z - 12)], fill=HOLZ[3], width=2); d.line([(x + q - 5, y + z - 5), (x + q + 1, y + z - 2)], fill=CREME[4])


@ding(100, 150, 40, 118)
def ma_tank(im, d, x, y, s, metall=None, hoch=68, r=20):
    c = {"kupfer": KUPFER, "patina": PATINA, "eisen": EISEN, "messing": MESSING}.get(metall) or (KUPFER, PATINA, EISEN)[s % 3]; d.polygon([(x, y + 6), (x + r, y - 8), (x + r + 30, y + 6), (x + r + 26, y + 20), (x + 6, y + 13)], fill=SCH); d.ellipse([x - r - 4, y - 6, x + r + 4, y + 12], fill=ZIEGEL[3], outline=INK); d.ellipse([x - r - 4, y - 10, x + r + 4, y + 8], fill=ZIEGEL[1], outline=INK); zylinder(im, x, y - hoch, y, r, r, c, False, 22, s); d = ImageDraw.Draw(im)
    d.ellipse([x - r, y - hoch - r * .75, x + r, y - hoch + r * .5], fill=c[1], outline=INK); d.arc([x - r + 4, y - hoch - r * .6, x + r - 4, y - hoch + r * .3], 180, 290, fill=c[0], width=3); _rohr(d, (x, y - hoch - 18), (x, y - hoch - 6), 7, c); d.ellipse([x - 6, y - hoch - 23, x + 6, y - hoch - 14], fill=c[1], outline=INK); _manometer(d, x - 3, y - hoch * .5, 6); _rohr(d, (x + r + 4, y - hoch * .7), (x + r + 4, y + 1), 5, MESSING); _rohr(d, (x + r - 2, y - hoch * .7), (x + r + 5, y - hoch * .7), 5, MESSING); _handrad(d, x + r + 4, y - hoch * .3, 5)
    for z in range(6, hoch, 6): d.line([(x - r + 3, y - z), (x - r + 9, y - z + 2)], fill=EISEN[4])
    d.line([(x - r + 3, y - hoch), (x - r + 3, y)], fill=EISEN[4]); d.line([(x - r + 9, y - hoch + 2), (x - r + 9, y + 3)], fill=EISEN[4])


@ding(170, 90, 74, 66)
def ma_kessel(im, d, x, y, s, metall=None, laenge=88):
    c = {"kupfer": KUPFER, "patina": PATINA, "eisen": EISEN}.get(metall) or (KUPFER, PATINA, EISEN)[s % 3]; a, e = x - laenge // 2, x + laenge // 2; d.polygon([(a + 6, y + 3), (e, y - 10), (e + 16, y), (e + 12, y + 12), (a + 16, y + 10)], fill=SCH)
    for q in (a + 12, e - 20): d.rectangle([q, y - 10, q + 9, y + 4], fill=ZIEGEL[2], outline=INK); d.line([(q + 1, y - 9), (q + 8, y - 9)], fill=ZIEGEL[0])
    d.rounded_rectangle([a, y - 38, e, y - 4], 14, fill=c[2], outline=INK); d.rounded_rectangle([a + 4, y - 35, e - 4, y - 24], 5, fill=c[1]); d.line([(a + 9, y - 32), (e - 11, y - 32)], fill=c[0], width=2); d.line([(a + 8, y - 8), (e - 8, y - 8)], fill=c[3], width=4)
    for q in range(a + 18, e - 10, 22): d.rectangle([q - 2, y - 38, q + 2, y - 4], fill=MESSING[2], outline=INK); d.line([(q - 1, y - 36), (q - 1, y - 24)], fill=MESSING[0])
    _rohr(d, (x - 8, y - 54), (x - 8, y - 37), 8, c); d.ellipse([x - 15, y - 60, x - 1, y - 50], fill=c[1], outline=INK); _handrad(d, x + 12, y - 42, 6); _manometer(d, a + 9, y - 20, 6); d.ellipse([e - 14, y - 28, e - 2, y - 14], fill=EISEN[2], outline=INK); d.ellipse([e - 11, y - 25, e - 5, y - 17], fill=GLUT[2])


@ding(90, 60, 42, 46)
def ma_werkbank(im, d, x, y, s):
    d.rectangle([x - 28, y - 6, x + 38, y + 5], fill=SCH)
    for q in (-27, 25): d.rectangle([x + q, y - 14, x + q + 4, y + 1], fill=HOLZ[3], outline=INK)
    d.rectangle([x - 32, y - 28, x + 32, y - 14], fill=HOLZ[1], outline=INK); d.rectangle([x - 32, y - 14, x + 32, y - 10], fill=HOLZ[3], outline=INK); [d.line([(x - 31, y - 28 + q), (x + 31, y - 28 + q)], fill=HOLZ[2]) for q in (5, 10)]
    d.rectangle([x - 28, y - 32, x - 17, y - 22], fill=EISEN[1], outline=INK); d.line([(x - 26, y - 27), (x - 12, y - 27)], fill=STAHL[0], width=2); rad(d, x + 2, y - 21, 7, MESSING, schattig=False); d.line([(x + 12, y - 17), (x + 22, y - 25)], fill=HOLZ[4], width=2); d.rectangle([x + 19, y - 29, x + 27, y - 24], fill=STAHL[1], outline=INK); d.line([(x - 10, y - 17), (x - 4, y - 25)], fill=STAHL[0])


@ding(100, 90, 46, 62)
def ma_pflanzkessel(im, d, x, y, s, lang=52):
    c = (EISEN, PATINA, KUPFER)[s % 3]; a, e = x - lang // 2, x + lang // 2; d.rectangle([a + 6, y - 6, e + 10, y + 5], fill=SCH); d.rounded_rectangle([a, y - 16, e, y], 5, fill=c[2], outline=INK); d.line([(a + 3, y - 13), (e - 3, y - 13)], fill=c[0])
    for q in range(a + 6, e - 3, 8): d.point((q, y - 4), fill=c[0]); d.point((q, y - 10), fill=c[4])
    for q in (a + 10, e - 12): d.rectangle([q, y - 16, q + 2, y], fill=MESSING[2])
    G = (KW.HOF[0], KW.LAUB[0], KW.HECKE[0])[s % 3]
    for i in range(16):
        q, z = a + 5 + int(N.hash2(i, s, 1) * (lang - 10)), y - 17 - int(N.hash2(i, s, 2) * 11); r = 4 + i % 4; d.ellipse([q - r, z - r, q + r, z + r], fill=G[1 + (i * 3) % 3], outline=G[4] if i < 8 else None); d.point((q - 1, z - 2), fill=G[0])
    for i in range(7 if s % 2 else 0): q, z = a + 6 + int(N.hash2(i, s, 3) * (lang - 12)), y - 18 - int(N.hash2(i, s, 4) * 12); d.rectangle([q - 1, z - 1, q + 1, z + 1], fill=(ROT[0], GLUT[1], CREME[0])[i % 3])


@ding(60, 80, 28, 62)
def ma_pumpe(im, d, x, y, s):
    d.ellipse([x - 12, y - 5, x + 24, y + 7], fill=SCH); d.ellipse([x - 13, y - 8, x + 13, y + 5], fill=STAHL[2], outline=INK); d.rectangle([x - 5, y - 40, x + 5, y - 2], fill=PATINA[2], outline=INK); d.line([(x - 3, y - 39), (x - 3, y - 4)], fill=PATINA[0]); d.ellipse([x - 7, y - 47, x + 7, y - 36], fill=PATINA[1], outline=INK); d.line([(x, y - 42), (x + 17, y - 52), (x + 20, y - 34)], fill=INK, width=4); d.line([(x, y - 42), (x + 17, y - 52), (x + 20, y - 34)], fill=EISEN[0], width=2); d.line([(x - 5, y - 26), (x - 14, y - 26), (x - 14, y - 20)], fill=MESSING[2], width=4); d.rectangle([x - 20, y - 11, x - 8, y - 1], fill=STAHL[1], outline=INK); d.ellipse([x - 20, y - 14, x - 8, y - 8], fill=GLAS[0], outline=INK)


@ding(60, 50, 28, 38)
def ma_amboss(im, d, x, y, s):
    d.ellipse([x - 12, y - 6, x + 20, y + 6], fill=SCH); d.ellipse([x - 12, y - 10, x + 12, y + 3], fill=HOLZ[3], outline=INK); d.ellipse([x - 12, y - 15, x + 12, y - 3], fill=HOLZ[1], outline=INK); d.polygon([(x - 7, y - 9), (x + 7, y - 9), (x + 4, y - 16), (x + 13, y - 21), (x + 13, y - 24), (x - 19, y - 24), (x - 5, y - 18)], fill=EISEN[2], outline=INK); d.line([(x - 16, y - 23), (x + 12, y - 23)], fill=STAHL[0]); d.line([(x - 2, y - 26), (x + 12, y - 32)], fill=HOLZ[0], width=2); d.rectangle([x - 6, y - 29, x + 1, y - 24], fill=STAHL[2], outline=INK)


@ding(30, 40, 13, 28)
def ma_poller(im, d, x, y, s):
    d.ellipse([x - 3, y - 3, x + 13, y + 4], fill=SCH); d.rectangle([x - 4, y - 16, x + 4, y], fill=EISEN[2], outline=INK); d.line([(x - 2, y - 15), (x - 2, y - 1)], fill=EISEN[0]); d.ellipse([x - 5, y - 21, x + 5, y - 13], fill=MESSING[1], outline=INK); d.point((x - 2, y - 19), fill=MESSING[0]); d.rectangle([x - 5, y - 2, x + 5, y + 1], fill=EISEN[3], outline=INK)


@ding(60, 70, 26, 52)
def ma_eck(im, d, x, y, s):
    """Kleines für eine Feldecke an der Wand (höchstens 22 Pixel breit): Fass, Kiste, Topf mit Grün, Kohleneimer, Werkzeugkiste, Milchkannen, Aufsteller, Rohrstutzen mit Handrad"""
    k, z = s % 8, s // 8
    if k == 0: _fass(d, x, y, z)
    elif k == 1: _kiste(d, x, y, 18, 13, z % 2)
    elif k == 2:
        c = (EISEN, KUPFER, ZIEGEL)[z % 3]; d.ellipse([x - 6, y - 5, x + 16, y + 4], fill=SCH); d.polygon([(x - 9, y - 13), (x + 9, y - 13), (x + 6, y), (x - 6, y)], fill=c[2], outline=INK); d.line([(x - 6, y - 12), (x - 4, y - 2)], fill=c[0]); d.rectangle([x - 10, y - 15, x + 10, y - 12], fill=c[1], outline=INK); G = (KW.HOF[0], KW.LAUB[1], KW.LAUB[2])[z % 3]
        for i in range(12): a, b = x - 8 + int(N.hash2(i, s, 1) * 16), y - 17 - int(N.hash2(i, s, 2) * 13); r = 3 + i % 3; d.ellipse([a - r, b - r, a + r, b + r], fill=G[1 + i % 3], outline=G[4] if i < 6 else None)
        for i in range(4 if z % 2 else 0): a, b = x - 7 + i * 5, y - 20 - (i * 7) % 11; d.rectangle([a, b, a + 2, b + 2], fill=(ROT[0], GLUT[1])[i % 2])
    elif k == 3:
        d.ellipse([x - 6, y - 5, x + 15, y + 4], fill=SCH); d.polygon([(x - 9, y - 15), (x + 9, y - 15), (x + 7, y), (x - 7, y)], fill=STAHL[2], outline=INK); d.line([(x - 6, y - 14), (x - 5, y - 2)], fill=STAHL[0]); d.line([(x - 8, y - 6), (x + 8, y - 6)], fill=STAHL[3]); d.ellipse([x - 9, y - 20, x + 9, y - 11], fill=KOHLE[3], outline=INK); [d.ellipse([x + q - 3, y - 20 - q % 3, x + q + 3, y - 14 - q % 3], fill=KOHLE[q % 2 + 1], outline=KOHLE[4]) for q in (-4, 1, 5)]
    elif k == 4: d.rectangle([x - 8, y - 6, x + 17, y + 4], fill=SCH); d.rectangle([x - 11, y - 11, x + 11, y], fill=ROT[2], outline=INK); d.rectangle([x - 11, y - 16, x + 11, y - 10], fill=ROT[1], outline=INK); d.rectangle([x - 2, y - 12, x + 2, y - 8], fill=MESSING[1], outline=INK); d.arc([x - 6, y - 22, x + 6, y - 11], 180, 360, fill=EISEN[1], width=2)
    elif k == 5:
        for q, h in ((-5, 18), (6, 22)): d.ellipse([x + q - 3, y - 4, x + q + 11, y + 4], fill=SCH); d.rectangle([x + q - 5, y - h + 6, x + q + 5, y], fill=STAHL[1], outline=INK); d.line([(x + q - 3, y - h + 7), (x + q - 3, y - 1)], fill=STAHL[0]); d.rectangle([x + q - 3, y - h, x + q + 3, y - h + 6], fill=STAHL[2], outline=INK); d.ellipse([x + q - 4, y - h - 3, x + q + 4, y - h + 2], fill=STAHL[0], outline=INK)
    elif k == 6: d.polygon([(x - 6, y + 2), (x + 10, y - 2), (x + 20, y + 5), (x + 4, y + 8)], fill=SCH); d.polygon([(x - 9, y - 28), (x + 9, y - 28), (x + 11, y), (x - 11, y)], fill=HOLZ[2], outline=INK); d.rectangle([x - 7, y - 25, x + 7, y - 5], fill=KOHLE[2]); zeichen(d, x, y - 15, ("tasse", "burger", "krug", "zahnrad")[z % 4])
    else: d.ellipse([x - 7, y - 4, x + 16, y + 4], fill=SCH); d.rectangle([x - 8, y - 3, x + 8, y + 1], fill=EISEN[3], outline=INK); _rohr(d, (x, y - 24), (x, y - 3), 9, (KUPFER, PATINA)[z % 2]); d.ellipse([x - 7, y - 30, x + 7, y - 20], fill=(KUPFER, PATINA)[z % 2][1], outline=INK); _handrad(d, x, y - 14, 7)


@ding(170, 190, 72, 154)
def ma_schmelzofen(im, d, x, y, s):
    d.polygon([(x, y + 10), (x + 40, y - 10), (x + 92, y + 14), (x + 70, y + 34)], fill=SCH); zylinder(im, x, y - 92, y, 27, 42, ZIEGEL, True, 23, s); d = ImageDraw.Draw(im); d.ellipse([x - 31, y - 106, x + 31, y - 80], fill=EISEN[1], outline=INK); d.ellipse([x - 25, y - 102, x + 25, y - 84], fill=GLUT[3]); d.ellipse([x - 19, y - 99, x + 17, y - 88], fill=GLUT[1]); d.ellipse([x - 10, y - 97, x + 6, y - 91], fill=GLUT[0])
    d.pieslice([x - 17, y - 32, x + 17, y + 6], 180, 360, fill=CREME[3], outline=INK); d.rectangle([x - 17, y - 13, x + 17, y + 12], fill=CREME[3], outline=INK); d.pieslice([x - 12, y - 26, x + 12, y + 2], 180, 360, fill=GLUT[3]); d.rectangle([x - 12, y - 12, x + 12, y + 12], fill=GLUT[2]); d.rectangle([x - 7, y - 6, x + 7, y + 12], fill=GLUT[0]); d.polygon([(x - 6, y + 12), (x + 6, y + 12), (x + 12, y + 28), (x - 1, y + 28)], fill=GLUT[2], outline=EISEN[3]); d.line([(x + 1, y + 14), (x + 5, y + 27)], fill=GLUT[0], width=3)
    _rohr(d, (x + 44, y - 70), (x + 44, y + 4), 9, KUPFER); _rohr(d, (x + 28, y - 70), (x + 44, y - 70), 9, KUPFER); _handrad(d, x + 44, y - 36, 7); _manometer(d, x - 22, y - 48, 7)


@ding(120, 130, 54, 92)
def ma_kohlenlore(im, d, x, y, s, breite=64):
    """Die Kohlen-Lore: Grubenwagen als Verkaufsstand (Unterteil; das Blechdach liegt in top)"""
    d.polygon([(x - 26, y + 4), (x + 32, y - 12), (x + 46, y), (x + 40, y + 11), (x - 20, y + 11)], fill=SCH)
    for q in (-22, 22): d.ellipse([x + q - 9, y - 10, x + q + 9, y + 8], fill=EISEN[2], outline=INK); d.ellipse([x + q - 5, y - 6, x + q + 5, y + 4], outline=STAHL[1]); d.ellipse([x + q - 2, y - 3, x + q + 2, y + 1], fill=MESSING[1])
    d.polygon([(x - 34, y - 30), (x + 34, y - 30), (x + 29, y - 4), (x - 29, y - 4)], fill=EISEN[2], outline=INK); d.line([(x - 31, y - 17), (x + 31, y - 17)], fill=MESSING[2], width=3); d.polygon([(x - 32, y - 28), (x - 25, y - 28), (x - 22, y - 6), (x - 27, y - 6)], fill=EISEN[0]); zeichen(d, x, y - 11, "stern")
    d.rectangle([x - 36, y - 46, x + 36, y - 29], fill=HOLZ[1], outline=INK); d.line([(x - 35, y - 45), (x + 35, y - 45)], fill=HOLZ[0])
    for i, q in enumerate((-27, -9, 9, 27)):
        d.rectangle([x + q - 7, y - 43, x + q + 7, y - 32], fill=HOLZ[3], outline=INK); F = (KOHLE, MESSING, KOHLE, ROT)[i]
        for j in range(9): a, b = x + q - 5 + (j * 5) % 11, y - 42 + (j * 4) % 9; d.rectangle([a, b, a + 2, b + 2], fill=F[1 + j % 2], outline=F[3])


def _kohlenlore(base, top, x, y, seed=0, **o):
    KATALOG["ma_kohlenlore_wagen"](base, top, x, y, seed, **o); im = Image.new("RGBA", (120, 80), (0, 0, 0, 0)); d = ImageDraw.Draw(im); a = 14
    for i in range(12): q = a + i * 8; f = (ROT[1] if i % 2 else CREME[0]); d.polygon([(q, 16), (q + 8, 16), (q + 8, 46), (q, 46)], fill=f); d.polygon([(q, 46), (q + 8, 46), (q + 4, 54)], fill=f, outline=INK); d.line([(q, 30), (q + 8, 30)], fill=(ROT[2] if i % 2 else CREME[2]))
    d.rectangle([a, 14, a + 96, 17], fill=EISEN[2], outline=INK); d.line([(a, 46), (a + 96, 46)], fill=INK); d.line([(a, 16), (a, 46)], fill=INK); d.line([(a + 96, 16), (a + 96, 46)], fill=INK); d.rectangle([a + 38, 4, a + 58, 16], fill=KOHLE[2], outline=INK); zeichen(d, a + 48, 10, "stern"); _paste(top, im, x - 62, y - 100)
    d = ImageDraw.Draw(base)


KATALOG["ma_kohlenlore_wagen"] = KATALOG["ma_kohlenlore"]; KATALOG["ma_kohlenlore"] = _kohlenlore


@ding(150, 130, 66, 112)
def ma_parkplan(im, d, x, y, s, art="tafel"):
    b = 42 if art == "tafel" else 51; d.polygon([(x - b + 8, y - 1), (x + b - 2, y - 1), (x + b + 20, y + 10), (x - b + 28, y + 10)], fill=SCH)
    for q in (6 - b, b - 6): d.rectangle([x + q - 3, y - 90, x + q + 3, y], fill=EISEN[2], outline=INK); d.line([(x + q - 1, y - 88), (x + q - 1, y - 1)], fill=EISEN[0]); d.ellipse([x + q - 5, y - 97, x + q + 5, y - 87], fill=MESSING[1], outline=INK)
    d.rectangle([x - b, y - 82, x + b, y - 22], fill=MESSING[2], outline=INK); d.rectangle([x - b + 2, y - 80, x + b - 2, y - 78], fill=MESSING[0]); d.rectangle([x - b + 5, y - 77, x + b - 5, y - 27], fill=CREME[0] if art == "tafel" else KOHLE[3], outline=INK)
    if art == "tafel":                                                            # Plan des Parks: vier Welten in ihren Farben, Wege, Becken
        for P, f in (([(-34, -54), (-4, -56), (10, -46), (8, -30), (-30, -30)], ZIEGEL[1]), ([(-30, -74), (-8, -76), (-4, -58), (-34, -56)], (112, 150, 170)), ([(-5, -75), (26, -74), (32, -60), (8, -48), (-2, -57)], (98, 152, 74)), ([(12, -46), (33, -58), (34, -34), (12, -30)], (214, 228, 238))): d.polygon([(x + a, y + b) for a, b in P], fill=f, outline=INK)
        d.line([(x - 4, y - 28), (x - 6, y - 42), (x - 22, y - 44), (x - 20, y - 62), (x - 2, y - 66), (x + 16, y - 62), (x + 20, y - 46), (x - 6, y - 42)], fill=CREME[1], width=2); d.ellipse([x - 20, y - 70, x - 12, y - 64], fill=(60, 120, 150), outline=INK); d.polygon([(x + 10, y - 60), (x + 15, y - 70), (x + 20, y - 60)], fill=MESSING[0], outline=INK); d.ellipse([x - 8, y - 45, x - 2, y - 39], fill=ROT[1], outline=INK)
    else:                                                                         # Leuchttafel: fünf Zeilen, Farbe der Welt, Name, Minuten; die echten malt js/park/bild/maschinen.js darüber
        for i, (f, l, z) in enumerate((((196, 98, 45), 30, (110, 200, 120)), ((196, 98, 45), 44, (240, 180, 70)), ((43, 111, 209), 48, (110, 200, 120)), ((43, 111, 209), 46, (230, 92, 60)), ((47, 143, 78), 22, (110, 200, 120)))): q = y - 72 + i * 9; d.rectangle([x - 43, q - 1, x - 41, q + 4], fill=f); d.rectangle([x - 37, q, x - 37 + l, q + 2], fill=KOHLE[0]); d.rectangle([x + 35, q, x + 42, q + 2], fill=z)
    d.rectangle([x - 14, y - 94, x + 14, y - 82], fill=EISEN[2], outline=INK); zeichen(d, x, y - 88, "zahnrad")


@ding(60, 80, 28, 30, "top")
def ma_schild(im, d, x, y, s, zeichen_="zahnrad", farbe=(120, 44, 30), seite=1):
    """Ausleger an der Wand mit hängendem Schild: (x, y) = Haken an der Wand"""
    q = x + 15 * seite; d.line([(x, y), (x + 26 * seite, y)], fill=INK, width=4); d.line([(x, y), (x + 26 * seite, y)], fill=EISEN[1], width=2); d.arc([min(x, x + 16 * seite), y - 13, max(x, x + 16 * seite), y + 3], 180 if seite > 0 else 270, 270 if seite > 0 else 360, fill=EISEN[2], width=2); d.line([(q - 8, y + 2), (q - 8, y + 7)], fill=INK); d.line([(q + 8, y + 2), (q + 8, y + 7)], fill=INK)
    d.rounded_rectangle([q - 13, y + 7, q + 13, y + 31], 4, fill=MESSING[2], outline=INK); d.rounded_rectangle([q - 11, y + 9, q + 11, y + 29], 3, fill=farbe, outline=MESSING[4]); zeichen(d, q, y + 19, zeichen_); d.line([(q - 10, y + 9), (q + 9, y + 9)], fill=tuple(min(255, c + 46) for c in farbe))


def ma_uhr(base, top, x, y, seed=0, hoehe=104):
    """Werksuhr auf gusseisernem Mast, Fuß auf einer Feldecke"""
    b = Image.new("RGBA", (110, 50), (0, 0, 0, 0)); d = ImageDraw.Draw(b); d.polygon([(30, 26), (36, 20), (100, 44), (94, 49)], fill=SCH); d.ellipse([14, 16, 46, 36], fill=ZIEGEL[2], outline=INK); d.ellipse([14, 11, 46, 31], fill=ZIEGEL[0], outline=INK); d.ellipse([20, 13, 40, 27], fill=EISEN[2], outline=INK); _paste(base, b, x - 30, y - 22)
    im = Image.new("RGBA", (90, hoehe + 70), (0, 0, 0, 0)); d = ImageDraw.Draw(im); cx, f = 45, hoehe + 62; o = f - hoehe
    d.rectangle([cx - 4, o, cx + 4, f], fill=EISEN[2], outline=INK); d.line([(cx - 2, o), (cx - 2, f)], fill=EISEN[0]); [d.rectangle([cx - 7, z, cx + 7, z + 5], fill=MESSING[2], outline=INK) for z in (f - 10, f - 44, o + 22)]
    for q in (-1, 1): d.arc([cx + q * 13 - 13, o + 6, cx + q * 13 + 13, o + 34], 180 if q > 0 else 270, 270 if q > 0 else 360, fill=EISEN[3], width=3); d.rectangle([cx + q * 26 - 4, o + 12, cx + q * 26 + 4, o + 23], fill=GLUT[1], outline=INK); d.polygon([(cx + q * 26 - 6, o + 12), (cx + q * 26 + 6, o + 12), (cx + q * 26, o + 5)], fill=EISEN[2], outline=INK)
    d.rectangle([cx - 21, o - 26, cx + 21, o + 8], fill=EISEN[2], outline=INK); d.ellipse([cx - 18, o - 27, cx + 18, o + 9], fill=MESSING[1], outline=INK); d.ellipse([cx - 14, o - 23, cx + 14, o + 5], fill=CREME[0], outline=MESSING[3])
    for i in range(12): w = math.pi * i / 6; d.point((cx + round(12 * math.cos(w)), o - 9 + round(12 * math.sin(w))), fill=INK)
    d.line([(cx, o - 9), (cx, o - 19)], fill=INK, width=2); d.line([(cx, o - 9), (cx + 7, o - 5)], fill=INK, width=2); d.polygon([(cx - 25, o - 26), (cx + 25, o - 26), (cx + 8, o - 42), (cx - 8, o - 42)], fill=PATINA[2], outline=INK); d.polygon([(cx - 22, o - 27), (cx - 4, o - 27), (cx - 3, o - 41), (cx - 8, o - 41)], fill=PATINA[0]); rad(d, cx, o - 47, 8, MESSING, schattig=False); _paste(top, im, x - cx, y - f)


KATALOG["ma_uhr"] = ma_uhr


@ding(60, 80, 28, 62)
def ma_retter(im, d, x, y, s, art="defi"):
    """Kasten an einem Messingpfosten: Defibrillator (grün, Herz) oder Tourniquet-Spender (rot, Kreuz)"""
    f = (34, 128, 84) if art == "defi" else (184, 44, 36); d.polygon([(x, y), (x + 20, y + 8), (x + 16, y + 11), (x - 3, y + 3)], fill=SCH); d.rectangle([x - 2, y - 30, x + 2, y], fill=MESSING[2], outline=INK); d.rectangle([x - 5, y - 2, x + 5, y + 1], fill=EISEN[3], outline=INK); d.rectangle([x - 10, y - 52, x + 10, y - 28], fill=f, outline=INK); d.rectangle([x - 8, y - 50, x + 8, y - 49], fill=tuple(c + 40 for c in f)); d.polygon([(x - 12, y - 52), (x + 12, y - 52), (x + 8, y - 58), (x - 8, y - 58)], fill=EISEN[2], outline=INK)
    if art == "defi": d.ellipse([x - 6, y - 46, x, y - 40], fill=(255, 255, 255)); d.ellipse([x, y - 46, x + 6, y - 40], fill=(255, 255, 255)); d.polygon([(x - 6, y - 42), (x + 6, y - 42), (x, y - 33)], fill=(255, 255, 255)); d.line([(x - 1, y - 45), (x + 1, y - 41), (x - 1, y - 40), (x + 1, y - 36)], fill=f)
    else: d.rectangle([x - 2, y - 46, x + 2, y - 33], fill=(255, 255, 255)); d.rectangle([x - 7, y - 42, x + 7, y - 37], fill=(255, 255, 255))


@ding(400, 190, 190, 150)
def ma_lokomotive(im, d, x, y, s):
    """kleine Dampflok auf einem Denkmalgleis, Schornstein rechts"""
    d.rectangle([x - 170, y + 4, x + 180, y + 20], fill=SCH); [d.rectangle([q, y - 6, q + 9, y + 12], fill=HOLZ[3], outline=HOLZ[4]) for q in range(x - 172, x + 170, 22)]; [(d.rectangle([x - 178, z, x + 176, z + 4], fill=STAHL[2], outline=INK), d.line([(x - 177, z + 1), (x + 175, z + 1)], fill=STAHL[0])) for z in (y - 4, y + 5)]
    d.rectangle([x - 150, y - 38, x + 146, y - 22], fill=ROT[2], outline=INK); d.line([(x - 149, y - 37), (x + 145, y - 37)], fill=ROT[0]); d.polygon([(x + 146, y - 30), (x + 172, y + 2), (x + 128, y + 2), (x + 128, y - 26)], fill=EISEN[2], outline=INK); [d.line([(x + 134 + i * 8, y - 24 + i * 6), (x + 134 + i * 9, y)], fill=EISEN[0]) for i in range(4)]
    for q, r in ((-84, 30), (-18, 30), (48, 30), (102, 17), (-132, 15)): cy = y - r - 1; d.ellipse([x + q - r, cy - r, x + q + r, cy + r], fill=EISEN[3], outline=INK); d.ellipse([x + q - r + 4, cy - r + 4, x + q + r - 4, cy + r - 4], fill=ROT[1], outline=INK); [d.line([(x + q, cy), (x + q + (r - 5) * math.cos(math.pi * i / 5 + .2), cy + (r - 5) * math.sin(math.pi * i / 5 + .2))], fill=ROT[3], width=3) for i in range(10)]; d.ellipse([x + q - 6, cy - 6, x + q + 6, cy + 6], fill=MESSING[1], outline=INK)
    d.line([(x - 84, y - 20), (x + 48, y - 20)], fill=INK, width=9); d.line([(x - 84, y - 20), (x + 48, y - 20)], fill=STAHL[0], width=5); d.line([(x + 48, y - 20), (x + 112, y - 30)], fill=INK, width=7); d.line([(x + 48, y - 20), (x + 112, y - 30)], fill=STAHL[1], width=4); d.rounded_rectangle([x + 94, y - 42, x + 134, y - 20], 4, fill=MESSING[2], outline=INK); d.line([(x + 97, y - 39), (x + 131, y - 39)], fill=MESSING[0], width=2)
    d.rounded_rectangle([x - 78, y - 94, x + 128, y - 38], 16, fill=PATINA[3], outline=INK); d.rounded_rectangle([x - 74, y - 90, x + 122, y - 70], 8, fill=PATINA[2]); d.line([(x - 66, y - 85), (x + 112, y - 85)], fill=PATINA[0], width=3); d.line([(x - 66, y - 43), (x + 112, y - 43)], fill=PATINA[4], width=5); [(d.rectangle([x + q, y - 95, x + q + 7, y - 38], fill=MESSING[2], outline=INK), d.line([(x + q + 2, y - 93), (x + q + 2, y - 41)], fill=MESSING[0])) for q in (-46, -4, 38, 80)]
    d.ellipse([x + 104, y - 94, x + 142, y - 38], fill=EISEN[2], outline=INK); d.ellipse([x + 110, y - 86, x + 136, y - 46], fill=EISEN[1], outline=INK); d.ellipse([x + 118, y - 72, x + 128, y - 60], fill=MESSING[1], outline=INK); d.rectangle([x + 128, y - 104, x + 146, y - 86], fill=MESSING[2], outline=INK); d.ellipse([x + 132, y - 101, x + 148, y - 88], fill=GLUT[0], outline=INK)
    zylinder(im, x + 92, y - 136, y - 92, 13, 9, EISEN, False, 0, 1); d = ImageDraw.Draw(im); d.ellipse([x + 76, y - 145, x + 108, y - 129], fill=MESSING[1], outline=INK); d.ellipse([x + 82, y - 142, x + 102, y - 132], fill=KOHLE[4], outline=INK); zylinder(im, x + 30, y - 116, y - 92, 14, 17, MESSING, False, 0, 1); d = ImageDraw.Draw(im); d.ellipse([x + 16, y - 124, x + 44, y - 108], fill=MESSING[1], outline=INK); zylinder(im, x - 24, y - 112, y - 92, 11, 14, KUPFER, False, 0, 1); d = ImageDraw.Draw(im); d.ellipse([x - 35, y - 118, x - 13, y - 106], fill=KUPFER[1], outline=INK)
    d.rectangle([x - 142, y - 118, x - 72, y - 38], fill=PATINA[2], outline=INK); d.rectangle([x - 139, y - 115, x - 75, y - 113], fill=PATINA[0]); d.rectangle([x - 150, y - 128, x - 64, y - 117], fill=EISEN[2], outline=INK); d.line([(x - 149, y - 126), (x - 66, y - 126)], fill=EISEN[0]); [(d.rectangle([x + q, y - 108, x + q + 20, y - 84], fill=GLUT[1], outline=INK), d.line([(x + q + 10, y - 108), (x + q + 10, y - 84)], fill=INK)) for q in (-134, -102)]; d.rectangle([x - 136, y - 76, x - 78, y - 46], outline=MESSING[1], width=2); rad(d, x - 107, y - 61, 11, MESSING, schattig=False)


def ma_portalkran(base, top, x, y, seed=0, nach=(0, 0)):
    """Portalkran: Füße auf den Feldecken (x, y) und `nach`, Träger, Katze und ein hängender Kessel in top"""
    x2, y2 = nach; h = 118; im = Image.new("RGBA", (100, 50), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.polygon([(38, 22), (58, 18), (98, 38), (86, 46)], fill=SCH); d.rectangle([32, 12, 58, 32], fill=EISEN[2], outline=INK); d.line([(33, 13), (57, 13)], fill=EISEN[0]); [d.ellipse([q - 5, 27, q + 5, 37], fill=STAHL[1], outline=INK) for q in (38, 52)]
    for a, b in ((x, y), (x2, y2)): _paste(base, im, a - 45, b - 24)
    _bodenschatten(base, [(x, y), (x2, y2)], 34, 60); L = x2 - x; o = Image.new("RGBA", (L + 80, h + 150), (0, 0, 0, 0)); d = ImageDraw.Draw(o); x0, z = 40, 70
    for q in (x0, x0 + L): [(d.line([(q + s * 5, z), (q + s * 11, z + h - 4)], fill=INK, width=9), d.line([(q + s * 5, z), (q + s * 11, z + h - 4)], fill=ROT[1 if s < 0 else 2], width=6)) for s in (-1, 1)]; [d.line([(q - 8, z + k), (q + 8, z + k + 14)], fill=ROT[3], width=3) for k in (24, 52, 80)]
    d.rectangle([x0 - 34, z - 26, x0 + L + 34, z - 6], fill=ROT[1], outline=INK); d.line([(x0 - 33, z - 24), (x0 + L + 33, z - 24)], fill=ROT[0], width=2); d.rectangle([x0 - 34, z + 2, x0 + L + 34, z + 16], fill=ROT[2], outline=INK); [(d.line([(q, z - 6), (q + 14, z + 2)], fill=INK, width=4), d.line([(q + 14, z + 2), (q + 28, z - 6)], fill=INK, width=4)) for q in range(x0 - 30, x0 + L + 8, 28)]; [d.ellipse([q - 2, z - 18, q + 2, z - 14], fill=ROT[3]) for q in range(x0 - 26, x0 + L + 30, 18)]
    m = x0 + int(L * .58); d.rectangle([m - 30, z - 40, m + 30, z - 20], fill=EISEN[2], outline=INK); d.line([(m - 28, z - 38), (m + 28, z - 38)], fill=EISEN[0]); rad(d, m - 14, z - 40, 12, MESSING, schattig=False); rad(d, m + 14, z - 40, 9, STAHL, schattig=False); d.rectangle([x0 + 14, z - 6, x0 + 54, z + 34], fill=EISEN[1], outline=INK); d.rectangle([x0 + 19, z, x0 + 49, z + 18], fill=GLUT[1], outline=INK); d.line([(x0 + 34, z), (x0 + 34, z + 18)], fill=INK)
    [d.line([(m + q, z + 16), (m + q, z + 58)], fill=INK, width=2) for q in (-4, 4)]; d.ellipse([m - 9, z + 50, m + 9, z + 66], fill=MESSING[1], outline=INK); [d.line([(m, z + 64), (m + q, z + 86)], fill=INK, width=2) for q in (-30, 30)]; d.rounded_rectangle([m - 44, z + 84, m + 44, z + 122], 14, fill=KUPFER[2], outline=INK); d.rounded_rectangle([m - 38, z + 88, m + 38, z + 100], 6, fill=KUPFER[1]); d.line([(m - 32, z + 91), (m + 30, z + 91)], fill=KUPFER[0], width=2); [d.rectangle([m + q, z + 84, m + q + 6, z + 122], fill=MESSING[2], outline=INK) for q in (-26, 20)]
    _paste(top, o, x - x0, y - z - h)


KATALOG["ma_portalkran"] = ma_portalkran


# ---------------------------------------------------------------- über den Gassen
def _bodenschatten(base, P, breit, tief=30):
    """Schatten eines Streifens von P[0] nach P[1], auf ein eigenes Blatt gezeichnet: So hängt kein Pixel an der Lage des Fensters"""
    (ax, ay), (bx, by) = P; L = math.hypot(bx - ax, by - ay) or 1; r = lambda v: math.floor(v + .5); nx, ny = r(-(by - ay) / L * breit / 2), r((bx - ax) / L * breit / 2); Q = [(ax - nx, ay - ny), (bx - nx, by - ny), (bx + nx, by + ny), (ax + nx, ay + ny)]; x0, y0 = min(q[0] for q in Q), min(q[1] for q in Q); im = Image.new("1", (max(q[0] for q in Q) - x0 + 1, max(q[1] for q in Q) - y0 + 1), 0); ImageDraw.Draw(im).polygon([(u - x0, v - y0) for u, v in Q], fill=1)
    sh = Image.new("1", base.size, 0); sh.paste(im, (x0 + tief, y0 + tief // 2)); KW.KB.schatte(base, np.asarray(sh))


def _gedreht(L, breite, w, malen):
    """Streifen der Länge L (waagerecht gezeichnet: malen(im, d, x0, ymitte)) um w gedreht, Pixelkunst ohne Weichzeichner -> (Bild, Ankerpunkt des Anfangs)"""
    im = Image.new("RGBA", (int(L) + 40, breite), (0, 0, 0, 0)); malen(im, ImageDraw.Draw(im), 20, breite // 2); g = im.rotate(-math.degrees(w), Image.NEAREST, expand=True); c, s = math.cos(w), math.sin(w); dx, dy = 20 - im.width / 2, 0.0
    return g, (g.width / 2 + dx * c - dy * s, g.height / 2 + dx * s + dy * c)


@functools.lru_cache(400)
def _bruecke(L, w, metall, seed, breit):
    c = {"kupfer": KUPFER, "messing": MESSING, "patina": PATINA}[metall]; hell = 1 if math.cos(w) - math.sin(w) * .4 >= 0 else -1
    def malen(im, d, x, y):
        e = x + L
        for v in (-19, 19):                                                       # Gitterträger
            d.rectangle([x, y + v - 2, e, y + v + 2], fill=EISEN[2], outline=INK); d.line([(x, y + v - hell), (e, y + v - hell)], fill=EISEN[0])
        for i, q in enumerate(range(int(x), int(e) - 6, 16)): d.line([(q, y - 17 if i % 2 else y + 17), (min(q + 16, e), y + 17 if i % 2 else y - 17)], fill=EISEN[3], width=3); d.line([(q, y - 17 if i % 2 else y + 17), (min(q + 16, e), y + 17 if i % 2 else y - 17)], fill=EISEN[1])
        for v, b, col in ((-9, 13, c), (6, 9, PATINA if metall != "patina" else KUPFER), (14, 5, MESSING))[:breit]:
            d.rectangle([x - 14, y + v - b // 2 - 1, e + 14, y + v + b // 2 + 1], fill=INK); d.rectangle([x - 14, y + v - b // 2, e + 14, y + v + b // 2], fill=col[2]); o = -hell * (b // 2 - 2); d.line([(x - 14, y + v + o), (e + 14, y + v + o)], fill=col[0], width=2 if b > 6 else 1); d.line([(x - 14, y + v - o), (e + 14, y + v - o)], fill=col[3], width=2 if b > 6 else 1)
        for q in range(int(x) + 8, int(e), 46): d.rectangle([q - 3, y - 18, q + 2, y + 1], fill=c[1], outline=INK); d.rectangle([q + 9, y, q + 13, y + 12], fill=PATINA[1], outline=INK); [d.point((q - 1, y + z), fill=c[4]) for z in (-15, -9, -4)]
        m = x + L * (.35 + .3 * (seed % 7) / 7); _handrad(d, m, y - 9, 9); _manometer(d, m + 20, y + 6, 6)
        for q in (x - 14, e + 8): d.rectangle([q, y - 22, q + 6, y + 22], fill=STAHL[2], outline=INK); d.line([(q + 1, y - 21), (q + 1, y + 21)], fill=STAHL[0])
    return _gedreht(L, 64, w, malen)


def ma_rohrbruecke(base, top, x, y, seed=0, nach=(0, 0), metall="kupfer", breit=3):
    """Rohrbrücke auf Gitterträgern von Hauswand zu Hauswand"""
    L, w = math.hypot(nach[0] - x, nach[1] - y), math.atan2(nach[1] - y, nach[0] - x); im, (ax, ay) = _bruecke(round(L), round(w, 4), metall, seed, breit); _bodenschatten(base, [(x, y), nach], 40, 26); _paste(top, im, x + math.floor(.5 - ax), y + math.floor(.5 - ay))


KATALOG["ma_rohrbruecke"] = ma_rohrbruecke


def ma_lampenkette(base, top, x, y, seed=0, nach=(0, 0), sack=12):
    """Lampen an einem Stahlseil quer über die Gasse"""
    L = math.hypot(nach[0] - x, nach[1] - y); n = max(3, int(L // 26)); P = [(x + math.floor((nach[0] - x) * i / (n * 2) + .5), y + math.floor((nach[1] - y) * i / (n * 2) + sack * 4 * (i / (n * 2)) * (1 - i / (n * 2)) + .5)) for i in range(n * 2 + 1)]; d = ImageDraw.Draw(top); ox, oy = min(p[0] for p in P) - 8, min(p[1] for p in P) - 8; im = Image.new("RGBA", (max(p[0] for p in P) - ox + 9, max(p[1] for p in P) - oy + 18), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.line([(a - ox, b - oy) for a, b in P], fill=INK)
    for a, b in P[1::2]: a, b = a - ox, b - oy; d.line([(a, b), (a, b + 2)], fill=INK); d.polygon([(a - 4, b + 5), (a + 4, b + 5), (a + 1, b + 2), (a - 1, b + 2)], fill=PATINA[2], outline=INK); d.ellipse([a - 3, b + 4, a + 3, b + 11], fill=GLUT[1], outline=MESSING[4]); d.point((a - 1, b + 6), fill=GLUT[0])
    for a, b in (P[0], P[-1]): d.rectangle([a - ox - 2, b - oy - 2, a - ox + 2, b - oy + 2], fill=EISEN[2], outline=INK)
    _paste(top, im, ox, oy)


KATALOG["ma_lampenkette"] = ma_lampenkette


@functools.lru_cache(60)
def _band(L, w, seed):
    def malen(im, d, x, y):
        e = x + L; d.rectangle([x, y - 13, e, y + 13], fill=EISEN[2], outline=INK); d.rectangle([x, y - 9, e, y + 9], fill=KOHLE[2]); [d.line([(q, y - 9), (q, y + 9)], fill=KOHLE[1]) for q in range(int(x), int(e), 7)]
        for i in range(int(L * .9)): a, b = x + 4 + N.hash2(i, seed, 1) * (L - 8), y - 6 + N.hash2(i, seed, 2) * 12; r = 1 + i % 3; d.ellipse([a - r, b - r, a + r, b + r], fill=KOHLE[(i * 5) % 3], outline=KOHLE[4] if r > 1 else None)
        d.line([(x, y - 12), (e, y - 12)], fill=EISEN[0]); d.line([(x, y + 11), (e, y + 11)], fill=EISEN[0])
        for q in range(int(x) + 10, int(e), 34): d.rectangle([q - 3, y - 16, q + 3, y + 16], outline=ROT[2], width=2); d.ellipse([q - 3, y - 18, q + 3, y - 12], fill=MESSING[2], outline=INK)
        for q in (x, e): d.ellipse([q - 8, y - 13, q + 8, y + 13], fill=STAHL[2], outline=INK); d.line([(q - 3, y - 10), (q - 3, y + 10)], fill=STAHL[0], width=2)
    return _gedreht(L, 44, w, malen)


def ma_foerderband(base, top, x, y, seed=0, nach=(0, 0), ebene="base"):
    L, w = math.hypot(nach[0] - x, nach[1] - y), math.atan2(nach[1] - y, nach[0] - x); im, (ax, ay) = _band(round(L), round(w, 4), seed); _bodenschatten(base, [(x, y), nach], 26, 18); _paste(base if ebene == "base" else top, im, x + math.floor(.5 - ax), y + math.floor(.5 - ay))


KATALOG["ma_foerderband"] = ma_foerderband


# ---------------------------------------------------------------- flach am Boden
@ding(40, 40, 20, 20)
def ma_deckel(im, d, x, y, s):
    d.ellipse([x - 14, y - 11, x + 14, y + 11], fill=EISEN[3], outline=INK); d.ellipse([x - 12, y - 9, x + 12, y + 9], fill=EISEN[2]); rad(d, x, y, 8, EISEN, schattig=False); d.arc([x - 13, y - 10, x + 13, y + 10], 180, 300, fill=EISEN[0])


@ding(80, 60, 40, 30)
def ma_oel(im, d, x, y, s):
    a = np.asarray(im).copy(); Y, X = np.mgrid[0:60, 0:80]; v = np.hypot((X - x) / 26, (Y - y) / 15) + (N.fbm(X, Y, 14, s) - .5) * 1.1; a[v < .8] = (30, 26, 26, 52); a[v < .5] = (26, 22, 24, 84); im.paste(Image.fromarray(a))


def _scheibe(R, malen):
    im = Image.new("RGBA", (2 * R + 40, 2 * R + 40), (0, 0, 0, 0)); malen(im, ImageDraw.Draw(im), R + 20, R + 20); return im


@functools.lru_cache(8)
def _drehscheibe(R):
    def malen(im, d, x, y):
        d.ellipse([x - R - 14, y - R - 14, x + R + 14, y + R + 14], fill=KLINK[2], outline=INK)
        for i in range(int(R * .55)): w = 2 * math.pi * i / int(R * .55); d.line([(x + R * math.cos(w), y + R * math.sin(w)), (x + (R + 13) * math.cos(w), y + (R + 13) * math.sin(w))], fill=KLINK[4 if i % 2 else 3])
        d.ellipse([x - R - 2, y - R - 2, x + R + 2, y + R + 2], fill=KOHLE[3], outline=INK); d.ellipse([x - R + 3, y - R + 3, x + R - 3, y + R - 3], fill=EISEN[2], outline=INK); a = np.asarray(im).copy(); Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; r = np.hypot(X - x, Y - y); t = np.arctan2(Y - y, X - x)
        m = r < R - 6; q = N.hash2((r // 13).astype(int), ((t + 3.2) * 8 / np.pi).astype(int) + (r // 13).astype(int) * 40, 3); a[m, :3] = np.array(EISEN, np.uint8)[np.clip(1 + (q < .35), 0, 4)][m]; k = m & (((X + Y) % 8 < 2) & ((X - Y) % 16 < 8) | ((X - Y) % 8 < 2) & ((X + Y) % 16 < 8)); a[k, :3] = EISEN[0]; f = m & ((np.abs(t * 8 / np.pi - np.round(t * 8 / np.pi)) * r < 1.6) | (np.abs(r % 52) < 2)); a[f, :3] = EISEN[4]; im.paste(Image.fromarray(a)); d = ImageDraw.Draw(im)
        for i in range(32): w = 2 * math.pi * i / 32; d.ellipse([x + (R - 11) * math.cos(w) - 2, y + (R - 11) * math.sin(w) - 2, x + (R - 11) * math.cos(w) + 2, y + (R - 11) * math.sin(w) + 2], fill=MESSING[1], outline=MESSING[4])
        for v in (-15, 15):                                                       # das Gleis auf der Scheibe
            d.rectangle([x - R + 4, y + v - 4, x + R - 4, y + v + 4], fill=EISEN[4]); d.rectangle([x - R + 4, y + v - 2, x + R - 4, y + v + 2], fill=STAHL[1]); d.line([(x - R + 4, y + v - 2), (x + R - 4, y + v - 2)], fill=STAHL[0])
        rad(d, x, y, int(R * .5), MESSING, 28, 8, False); rad(d, x, y, int(R * .22), KUPFER, 14, 6, False)
        for i in range(4):                                                        # Windrose: vier Messingzeiger
            w = math.pi * i / 2 + math.pi / 4; c, s = math.cos(w), math.sin(w); P = [(x + R * .86 * c, y + R * .86 * s), (x + R * .55 * c - 9 * s, y + R * .55 * s + 9 * c), (x + R * .55 * c + 9 * s, y + R * .55 * s - 9 * c)]; d.polygon(P, fill=MESSING[1], outline=INK)
    return _scheibe(R + 14, malen)


def ma_drehscheibe(base, top, x, y, seed=0, R=130): im = _drehscheibe(R); _paste(base, im, x - im.width // 2, y - im.height // 2)
KATALOG["ma_drehscheibe"] = ma_drehscheibe                                         # noqa: E305


@functools.lru_cache(16)
def _radplatte(R, metall, seed):
    def malen(im, d, x, y): d.ellipse([x - R - 6, y - R - 6, x + R + 6, y + R + 6], fill=KOHLE[2], outline=INK); d.ellipse([x - R - 3, y - R - 3, x + R + 3, y + R + 3], outline=STAHL[2]); rad(d, x, y, R, {"messing": MESSING, "kupfer": KUPFER, "eisen": STAHL}[metall], w0=seed * .37)
    return _scheibe(R + 6, malen)


def ma_radplatte(base, top, x, y, seed=0, R=44, metall="messing"): im = _radplatte(R, metall, seed); _paste(base, im, x - im.width // 2, y - im.height // 2)
KATALOG["ma_radplatte"] = ma_radplatte                                             # noqa: E305


@functools.lru_cache(4)
def _wasserspiel(R, seed):
    def malen(im, d, x, y):
        W = _l("E6FBFF", "A8E8F2", "62C8DE", "34A4C4", "1F7C9E"); a = np.asarray(im).copy(); Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; r = np.hypot(X - x, Y - y) + (N.fbm(X, Y, 30, seed) - .5) * 14
        for g, c in ((R + 8, KLINK[3]), (R + 6, KLINK[1]), (R - 2, STAHL[1]), (R - 5, W[1]), (R - 14, W[2]), (R * .55, W[3])): m = (np.hypot(X - x, Y - y) if g >= R - 2 else r) < g; a[m, :3] = c; a[m, 3] = 255
        w = (r < R - 8) & ((np.abs(np.sin(r / 5 + N.fbm(X, Y, 18, seed + 1) * 5)) < .12)); a[w, :3] = W[0]; f = (np.hypot(X - x, Y - y) >= R - 2) & (np.hypot(X - x, Y - y) < R + 8) & (((np.arctan2(Y - y, X - x) + 3.2) * (R + 4)).astype(int) % 14 == 0); a[f, :3] = KLINK[4]; im.paste(Image.fromarray(a)); d = ImageDraw.Draw(im)
        for i in range(9):                                                        # Düsen mit Wasserglocken
            w = 2 * math.pi * i / 8; q = 0 if i == 8 else R * .66; a, b = x + q * math.cos(w), y + q * math.sin(w); h = 30 if i == 8 else 16; d.ellipse([a - 9, b - 5, a + 9, b + 6], outline=W[0]); d.ellipse([a - 3, b - 2, a + 3, b + 2], fill=MESSING[1], outline=INK); d.line([(a, b), (a, b - h)], fill=W[0], width=3)
            for s in (-1, 1): d.arc([a - 7 + s * 6, b - h - 4, a + 7 + s * 6, b + h * .7], 180 if s > 0 else 270, 270 + 20 if s > 0 else 360, fill=W[0], width=2); d.point((a + s * 11, b - h * .3), fill=W[0]); d.point((a + s * 9, b - h - 3), fill=W[0])
    return _scheibe(R + 10, malen)


def ma_wasserspiel(base, top, x, y, seed=0, R=72): im = _wasserspiel(R, seed); _paste(base, im, x - im.width // 2, y - im.height // 2)
KATALOG["ma_wasserspiel"] = ma_wasserspiel                                         # noqa: E305

KU.KATALOG.update(KATALOG)


if __name__ == "__main__":                 # python tools/park/k_maschinen_dinge.py datei.png: Musterbogen
    import sys
    base = Image.new("RGBA", (1500, 1120), (134, 114, 90, 255)); top = Image.new("RGBA", base.size, (0, 0, 0, 0)); i = 0
    for n in ("ma_kisten", "ma_faesser", "ma_kohle", "ma_lore", "ma_ventil", "ma_rohre", "ma_raeder", "ma_feuerschale", "ma_trommel", "ma_saecke", "ma_tank", "ma_werkbank", "ma_kessel", "ma_pflanzkessel", "ma_pumpe", "ma_amboss", "ma_poller", "ma_schmelzofen", "ma_kohlenlore", "ma_parkplan", "ma_uhr", "ma_schild", "ma_deckel", "ma_oel"):
        for s in (0, 1): KATALOG[n](base, top, 60 + (i % 13) * 112, 150 + i // 13 * 160, s, **({"art": "schirm"} if n == "ma_parkplan" and s else {})); i += 1
    ma_rohrbruecke(base, top, 60, 720, 1, (420, 760)); ma_rohrbruecke(base, top, 520, 650, 2, (600, 860), "messing"); ma_rohrbruecke(base, top, 760, 860, 3, (920, 660), "patina"); ma_lampenkette(base, top, 60, 800, 0, (420, 840)); ma_foerderband(base, top, 80, 920, 1, (400, 880))
    ma_drehscheibe(base, top, 1130, 840); ma_wasserspiel(base, top, 560, 1000); ma_radplatte(base, top, 760, 1000); ma_radplatte(base, top, 900, 1010, 1, 34, "kupfer"); Image.alpha_composite(base, top).convert("RGB").save(sys.argv[1]); print(sys.argv[1])
