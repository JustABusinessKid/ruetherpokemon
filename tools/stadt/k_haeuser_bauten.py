"""Besondere Bauten für tools/stadt/k_haeuser.py: Markthalle (Mercat Vell), Fährterminal, Kirche mit Ziegelkuppeln (Sant Domingo),
Rathaus mit Arkaden. Jede Funktion liefert ein Hausbild wie k_haeuser._bau: dict(spr, top, mask, roof, H, info, …) für einen
rechteckigen Grundriss breite x tiefe; die Front nimmt unten H Pixel, darüber liegt das Dach."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from k_haeuser_ibiza import N, P
import pal_haeuser as C
import k_haeuser_teile as T
import k_haeuser_dach as D
import k_haeuser_front as F

INK = C.INK
ST = C.STILE['weiss']
STS = C.STILE['stein']


def _feld(breite, tiefe, H, rl, ro, rr, ru):
    w, h = breite + rl + rr, tiefe + ro + ru
    mask = np.zeros((h, w), bool); mask[ro:ro + tiefe, rl:rl + breite] = True
    roof = np.zeros((h, w), bool); roof[ro:ro + tiefe - H, rl:rl + breite] = True
    a = np.zeros((h, w, 4), np.uint8); a[mask, 3] = 255
    return a, mask, roof


def _fertig(a, ueber, davor, mask, roof, H, info, p=C.KALK):
    wall = mask & ~roof
    a[wall & np.roll(roof, 1, axis=0), :3] = p[4]
    a[mask & ~ndi.binary_erosion(mask), :3] = INK
    if davor is not None:
        m = davor[..., 3] > 0; a[m] = davor[m]
    ys, xs = np.nonzero(mask)
    return dict(spr=Image.fromarray(a, 'RGBA'), top=Image.fromarray(ueber, 'RGBA') if ueber is not None and ueber[..., 3].any() else None, mask=mask, roof=roof, H=H, info=info, ys=ys, xs=xs, sch={})


def _walm(a, roof, x0, y0, x1, y1):
    """Grate eines Walmdachs: Diagonalen von den Ecken zum First."""
    im = Image.fromarray(a, 'RGBA'); d = ImageDraw.Draw(im); t = (y1 - y0) // 2
    for (ax, ay), (bx, by) in (((x0, y0), (x0 + t, y0 + t)), ((x1, y0), (x1 - t, y0 + t)), ((x0, y1), (x0 + t, y1 - t)), ((x1, y1), (x1 - t, y1 - t))):
        d.line([(ax, ay), (bx, by)], fill=C.ZIEGEL[0], width=2); d.line([(ax, ay + 2), (bx, by + 2)], fill=C.ZIEGEL[3])
    a[:] = np.asarray(im)


def _streifen(a, bild, x, y):
    b = np.asarray(bild); h, w = b.shape[:2]; m = b[..., 3] > 0
    a[y:y + h, x:x + w][m] = b[m]


def markthalle(breite, tiefe, seed, R):
    rl, ro, rr, ru = R; H = 46; rng = N.rnd(seed * 71 + 3)
    a, mask, roof = _feld(breite, tiefe, H, *R)
    D.dachflaeche(a, roof, 'ziegel', STS, rng)
    _walm(a, roof, rl, ro, rl + breite - 1, ro + tiefe - H - 1)
    rim = roof & ~ndi.binary_erosion(roof, iterations=4)
    a[rim, :3] = C.STEIN[1]; a[roof & ~ndi.binary_erosion(roof, iterations=1), :3] = C.STEIN[0]; a[rim & ndi.binary_erosion(roof, iterations=3), :3] = C.STEIN[3]
    im, d = T.neu(breite, H); S = C.STEIN
    d.rectangle([0, 0, breite - 1, H - 1], fill=C.INNEN[2]); d.rectangle([0, H - 14, breite - 1, H - 5], fill=C.INNEN[1])
    n = max(3, round((breite - 12) / 28)); sp = (breite - 12) / n
    xs = [int(6 + sp * i) for i in range(n + 1)]
    for i in range(n):                                                        # Stände zwischen den Säulen
        x0, x1 = xs[i] + 5, xs[i + 1] - 5
        k = int(rng.integers(0, 5))
        if k < 3:
            d.rectangle([x0, H - 15, x1, H - 6], fill=C.HOLZ[1], outline=C.DUNKELHOLZ[2]); d.line([(x0 + 1, H - 15), (x1 - 1, H - 15)], fill=C.HOLZ[0])
            f = [(P.ORANGE, P.YELLOW), (P.RED, (120, 180, 70)), ((120, 180, 70), (236, 232, 220)), (P.RED, P.ORANGE), ((150, 110, 170), P.YELLOW)][int(rng.integers(0, 5))]
            for xx in range(x0 + 2, x1 - 1, 3):
                for yy in (H - 19, H - 17): d.rectangle([xx, yy, xx + 1, yy + 1], fill=f[(xx + yy) % 2])
            for xx in range(x0 + 2, x1 - 1, 4): d.line([(xx, 9), (xx, 11 + int(rng.integers(0, 4)))], fill=T.wahl(rng, [(170, 90, 70), (226, 214, 180), (120, 150, 70)]))
            if rng.random() < .6:
                T.markise(d, x0 - 2, 8, x1 - x0 + 5, 5, T.wahl(rng, [C.GRUEN, C.ROT, C.GELB, C.BLAU]), C.WEISS)
        elif k == 3:
            for xx in range(x0 + 2, x1 - 6, 9): T.a_kisten(d, xx + 5, H - 6, rng)
        else:
            d.rectangle([x0 + 2, H - 20, x1 - 2, H - 6], fill=(60, 52, 46)); T.topf(d, (x0 + x1) // 2, H - 6, rng, gross=True)
    d.rectangle([0, 0, breite - 1, 7], fill=S[1]); d.line([(0, 0), (breite - 1, 0)], fill=S[0]); d.line([(0, 1), (breite - 1, 1)], fill=S[0])
    d.line([(0, 7), (breite - 1, 7)], fill=S[3]); d.line([(0, 4), (breite - 1, 4)], fill=S[2])
    for xx in range(3, breite - 2, 8): d.line([(xx, 5), (xx, 6)], fill=S[2])
    for i, x in enumerate(xs):                                                # dorische Säulen
        dick = 4 if 0 < i < n else 6
        d.rectangle([x - dick // 2, 10, x + dick // 2, H - 7], fill=S[1]); d.line([(x - dick // 2, 10), (x - dick // 2, H - 7)], fill=S[0])
        d.line([(x + dick // 2, 10), (x + dick // 2, H - 7)], fill=S[3]); d.line([(x + dick // 2 + 1, 12), (x + dick // 2 + 1, H - 7)], fill=C.INNEN[2])
        d.rectangle([x - dick // 2 - 2, 8, x + dick // 2 + 2, 9], fill=S[0], outline=None); d.line([(x - dick // 2 - 2, 10), (x + dick // 2 + 2, 10)], fill=S[3])
        d.rectangle([x - dick // 2 - 1, H - 7, x + dick // 2 + 1, H - 5], fill=S[2])
    d.rectangle([0, H - 5, breite - 1, H - 1], fill=S[1]); d.line([(0, H - 5), (breite - 1, H - 5)], fill=S[0]); d.line([(0, H - 3), (breite - 1, H - 3)], fill=S[3]); d.line([(0, H - 2), (breite - 1, H - 2)], fill=S[0])
    _streifen(a, im, rl, ro + tiefe - H)
    davor = np.zeros_like(a); dv, dd = T.neu(breite, 24 + F.VOR)
    for i in range(1, n, 2):
        nm = T.wahl(rng, ['obst', 'koerbe', 'kisten', 'flaschen']); T.AUSLAGEN[nm][1](dd, (xs[i] + xs[i + 1]) // 2, 24 + int(rng.integers(3, 8)), rng)
    _streifen(davor, dv, rl, ro + tiefe - 24)
    return _fertig(a, None, davor, mask, roof, H, dict(fenster=[], tueren=[(breite // 2, tiefe - 1)], schilder=[], licht=[(x, tiefe - H + 12) for x in xs[1:-1:2]]), S)


def faehrterminal(breite, tiefe, seed, R):
    rl, ro, rr, ru = R; H = 42; rng = N.rnd(seed * 73 + 1)
    a, mask, roof = _feld(breite, tiefe, H, *R)
    D.dachflaeche(a, roof, 'grau', ST, rng)
    gx0, gx1, gy = rl + breite // 5, rl + breite * 4 // 5, ro + (tiefe - H) // 2                       # Glasband im Dach
    a[gy - 8:gy + 8, gx0:gx1, :3] = C.GLAS[1]
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; g = (Y >= gy - 8) & (Y < gy + 8) & (X >= gx0) & (X < gx1)
    a[g & ((X + Y) % 19 < 5), :3] = C.GLAS[0]; a[g & ((X - gx0) % 12 == 0), :3] = P.WH0; a[g & (Y == gy), :3] = P.WH0
    a[g & ~ndi.binary_erosion(g, iterations=2), :3] = P.WH3; a[g & ~ndi.binary_erosion(g), :3] = INK
    frei = roof & ~ndi.binary_dilation(g, iterations=4)
    im = D.dachzeug(Image.fromarray(a, 'RGBA'), frei, 'grau', rng, liste=['solarstrom', 'solarstrom', 'aufbau', 'klima', 'klima', 'klima', 'klima', 'schuessel', 'antenne', 'dachluke', 'dachluke'])
    a = np.asarray(im).copy()
    im, d = T.neu(breite, H)
    d.rectangle([0, 0, breite - 1, H - 1], fill=C.KALK[1])
    d.rectangle([0, 0, breite - 1, 9], fill=C.BLAU[1]); d.line([(0, 0), (breite - 1, 0)], fill=C.BLAU[0]); d.line([(0, 9), (breite - 1, 9)], fill=C.BLAU[2]); d.line([(0, 7), (breite - 1, 7)], fill=(255, 255, 255))
    cx = breite // 2
    d.rectangle([cx - 9, 0, cx + 9, 9], fill=(255, 255, 255), outline=C.BLAU[2]); T.zeichen(d, cx - 4, 1, 'schiff', C.BLAU[2])
    T.kritzel(d, cx - 60, cx - 14, 4, (255, 255, 255), rng); T.kritzel(d, cx + 14, cx + 60, 4, (255, 255, 255), rng)
    g0, g1 = 10, breite * 2 // 3                                               # Glasfront der Halle
    d.rectangle([g0, 12, g1, H - 4], fill=C.GLAS[2], outline=P.WH3)
    for x in range(g0 + 3, g1 - 6, 9): d.rectangle([x, H - 11, x + 4, H - 8], fill=T.wahl(rng, [C.TUERKIS[1], C.TUERKIS[2], C.BLAU[1]]))                 # Sitzreihen
    for x in range(g0 + 8, g1 - 8, 30): d.line([(x, H - 14), (x + 12, 14)], fill=C.GLAS[1]); d.line([(x + 5, H - 12), (x + 15, 16)], fill=C.GLAS[1])
    for x in range(g0, g1, 12): d.line([(x, 12), (x, H - 4)], fill=P.WH1)
    d.line([(g0, 20), (g1, 20)], fill=P.WH1)
    d.rectangle([cx - 15, 14, cx + 15, H - 2], fill=C.GLAS[1], outline=P.WH3); d.line([(cx, 14), (cx, H - 2)], fill=P.WH3)                              # Schiebetür
    d.line([(cx - 11, H - 8), (cx - 5, H - 14)], fill=C.GLAS[0]); d.line([(cx + 4, H - 8), (cx + 10, H - 14)], fill=C.GLAS[0])
    d.rectangle([cx - 44, 15, cx - 22, 27], fill=(26, 30, 38), outline=(90, 94, 102))                                                                    # Abfahrtstafel
    for j in range(17, 26, 2): T.kritzel(d, cx - 42, cx - 23, j, T.wahl(rng, [C.GELB[1], C.GELB[1], (150, 220, 150)]), rng)
    x = g1 + 10
    while x + 22 < breite - 6:                                                # Schalter
        d.rectangle([x, 16, x + 17, 28], fill=C.INNEN[2], outline=C.GRAU[2]); d.rectangle([x + 1, 21, x + 16, 27], fill=C.GLAS[1]); d.point((x + 8, 24), fill=C.EISEN)
        d.rectangle([x - 1, 29, x + 18, 30], fill=C.GRAU[0], outline=C.GRAU[2])
        d.rectangle([x + 2, 11, x + 15, 14], fill=T.wahl(rng, [C.ORANGE[1], C.TUERKIS[1], C.ROT[1]])); T.kritzel(d, x + 4, x + 14, 12, (255, 255, 255), rng)
        x += 26
    d.rectangle([0, H - 3, breite - 1, H - 1], fill=C.GRAU[1]); d.line([(0, H - 3), (breite - 1, H - 3)], fill=C.GRAU[0])
    d.ellipse([2, 13, 9, 20], fill=(255, 255, 255), outline=INK); d.line([(5, 16), (5, 14)], fill=INK); d.line([(5, 16), (7, 17)], fill=INK)          # Uhr
    _streifen(a, im, rl, ro + tiefe - H)
    ueber = np.zeros_like(a); ub, du = T.neu(breite, H + F.VOR)                # Vordach über dem Eingang
    du.rectangle([cx - 52, 3, cx + 52, 12], fill=P.WH1, outline=INK); du.rectangle([cx - 51, 4, cx + 51, 5], fill=P.WH0)
    du.rectangle([cx - 51, 10, cx + 51, 11], fill=C.BLAU[1])
    for x in (cx - 48, cx + 47): du.rectangle([x, 13, x + 1, H + 4], fill=C.GRAU[1]); du.line([(x - 1, H + 5), (x + 2, H + 5)], fill=C.GRAU[2])
    _streifen(ueber, ub, rl, ro + tiefe - H)
    davor = np.zeros_like(a); dv, dd = T.neu(breite, 24 + F.VOR)
    for x in range(24, breite - 20, 56):
        if abs(x - cx) > 40: T.a_kuebel(dd, x, 24 + 5, rng)
    _streifen(davor, dv, rl, ro + tiefe - 24)
    return _fertig(a, ueber, davor, mask, roof, H, dict(fenster=[(x, tiefe - H + 22) for x in range(g0 + 12, g1, 36)], tueren=[(cx, tiefe - 1)], schilder=[(cx, tiefe - H + 4)], licht=[(cx, tiefe - H + 4)]))


def kirche(breite, tiefe, seed, R):
    rl, ro, rr, ru = R; H = 78; rng = N.rnd(seed * 79 + 5)
    a, mask, roof = _feld(breite, tiefe, H, *R)
    sb = max(40, breite // 4)                                                  # Seitenkapellen links und rechts, flach gedeckt
    mitte = roof.copy(); mitte[:, :rl + sb] = False; mitte[:, rl + breite - sb:] = False
    D.dachflaeche(a, roof & ~mitte, 'flach', ST, rng)
    D.dachflaeche(a, mitte, 'ziegel', ST, rng)
    a[mitte & ~ndi.binary_erosion(mitte, iterations=2), :3] = C.KALK[0]; a[mitte & ~ndi.binary_erosion(mitte), :3] = C.KALK[4]
    dt = tiefe - H
    r = min(sb // 2 - 5, 20); n = max(2, int((dt - 110) // (2 * r + 14)))
    for k in range(n):                                                         # Kuppeln der Kapellen
        cy = ro + 104 + int((dt - 124) * (k + .5) / n)
        for cx in (rl + sb // 2, rl + breite - sb // 2 - 1):
            a[cy - r - 5:cy + r + 6, cx - r - 5:cx + r + 6, :3] = C.KALK[1]
            a[cy - r - 5, cx - r - 5:cx + r + 6, :3] = C.KALK[4]; a[cy + r + 5, cx - r - 5:cx + r + 6, :3] = C.KALK[3]
            D.kuppel(a, cx, cy, r, seed + k)
    R0 = min(breite // 2 - sb // 2 - 4, 40); cx, cy = rl + breite // 2, ro + 14 + R0   # Hauptkuppel über dem Chor
    a[cy - R0 - 8:cy + R0 + 9, cx - R0 - 8:cx + R0 + 9, :3] = C.KALK[1]
    q = np.zeros(mask.shape, bool); q[cy - R0 - 8:cy + R0 + 9, cx - R0 - 8:cx + R0 + 9] = True
    a[q & ~ndi.binary_erosion(q), :3] = C.KALK[4]
    D.kuppel(a, cx, cy, R0, seed + 9)
    im = Image.fromarray(F.putzwand(breite, H, dict(ST, alter=.25), 1, rng), 'RGBA'); d = ImageDraw.Draw(im); S = C.STEIN; m = breite // 2
    d.rectangle([m - 17, H - 44, m + 17, H - 1], fill=S[1], outline=S[3]); d.rectangle([m - 21, H - 47, m + 21, H - 44], fill=S[0], outline=S[3])       # Portal
    d.line([(m - 15, H - 42), (m - 15, H - 2)], fill=S[0]); d.line([(m + 15, H - 42), (m + 15, H - 2)], fill=S[2])
    T.tuer(d, m - 10, H - 28, 20, 28, C.DUNKELHOLZ, STS, rng, 'bogen')
    d.rectangle([m - 4, H - 56, m + 4, H - 48], fill=S[1], outline=S[3]); T.zeichen(d, m - 2, H - 56, 'kreuz', S[3])                                    # Nische
    d.ellipse([m - 8, 12, m + 8, 28], fill=S[1], outline=S[3]); d.ellipse([m - 5, 15, m + 5, 25], fill=C.GLAS[2], outline=S[3])                          # Rundfenster
    d.line([(m, 15), (m, 25)], fill=S[2]); d.line([(m - 5, 20), (m + 5, 20)], fill=S[2]); d.point((m - 2, 18), fill=C.GLAS[1])
    for x in (sb // 2, breite - sb // 2):
        T.fenster(d, x - 4, 26, 8, 16, STS, C.DUNKELHOLZ, rng, 'ohne', gitter=True)
        d.line([(x - sb // 2 + 2 if x < m else x + sb // 2 - 2, 0), (x - sb // 2 + 2 if x < m else x + sb // 2 - 2, H - 1)], fill=C.KALK[2])
    for x in (sb, breite - sb): d.line([(x, 0), (x, H - 1)], fill=C.KALK[3]); d.line([(x + 1, 0), (x + 1, H - 1)], fill=C.KALK[0])
    T.tuer(d, breite - sb // 2 - 6, H - 20, 11, 20, C.DUNKELHOLZ, ST, rng, 'blatt')
    T.wandlampe(d, m - 30, H - 34); T.wandlampe(d, m + 26, H - 34)
    for x in (m - 50, m + 50):
        if 8 < x < breite - 8: T.topf(d, x, H - 2, rng, gross=True)
    d.line([(0, H - 1), (breite - 1, H - 1)], fill=C.KALK[4])
    y0 = ro + tiefe - H
    _streifen(a, im, rl, y0)
    gi, gd = T.neu(52, 40)                                                     # Glockengiebel über der Front
    gd.polygon([(0, 39), (0, 16), (8, 16), (8, 8), (18, 8), (18, 2), (34, 2), (34, 8), (44, 8), (44, 16), (51, 16), (51, 39)], fill=C.KALK[1], outline=INK)
    gd.line([(1, 17), (1, 38)], fill=C.KALK[0]); gd.line([(50, 17), (50, 38)], fill=C.KALK[3]); gd.line([(19, 3), (33, 3)], fill=C.KALK[0])
    for x in (12, 30):
        gd.pieslice([x, 16, x + 9, 26], 180, 360, fill=C.INNEN[2]); gd.rectangle([x, 21, x + 9, 34], fill=C.INNEN[2])
        gd.rectangle([x + 3, 24, x + 6, 28], fill=C.MESSING[1], outline=C.MESSING[2]); gd.point((x + 4, 29), fill=C.MESSING[2]); gd.line([(x + 4, 20), (x + 4, 23)], fill=C.EISEN)
    gd.rectangle([22, 8, 29, 13], fill=C.INNEN[2]); gd.point((25, 11), fill=C.MESSING[0])
    _streifen(a, gi, rl + m - 26, y0 - 39)
    ueber = np.zeros_like(a); ki, kd = T.neu(9, 12); T.zeichen(kd, 2, 0, 'kreuz', C.EISEN)
    _streifen(a, ki, rl + m - 4, y0 - 39 - 6)
    return _fertig(a, None, None, mask, roof, H, dict(fenster=[(m, tiefe - H + 20)], tueren=[(m, tiefe - 1)], schilder=[], licht=[(m - 28, tiefe - 30), (m + 28, tiefe - 30)]))


def rathaus(breite, tiefe, seed, R):
    rl, ro, rr, ru = R; eg, og = 38, 26; H = F.AT + og + eg; rng = N.rnd(seed * 83 + 7)
    a, mask, roof = _feld(breite, tiefe, H, *R)
    D.dachflaeche(a, roof, 'ziegel', STS, rng)
    _walm(a, roof, rl, ro, rl + breite - 1, ro + tiefe - H - 1)
    rim = roof & ~ndi.binary_erosion(roof, iterations=3)
    a[rim, :3] = C.KALK[1]; a[roof & ~ndi.binary_erosion(roof), :3] = C.KALK[0]; a[rim & ndi.binary_erosion(roof, iterations=2), :3] = C.KALK[3]
    im = Image.fromarray(F.putzwand(breite, H, dict(ST, alter=.1), 1, rng), 'RGBA'); d = ImageDraw.Draw(im); S = C.STEIN; m = breite // 2
    n = max(3, int((breite - 10) // 34)); n -= (n % 2 == 0); sp = (breite - 10) / n
    y_eg = F.AT + og
    d.line([(0, y_eg - 1), (breite - 1, y_eg - 1)], fill=S[0]); d.line([(0, y_eg), (breite - 1, y_eg)], fill=S[3]); d.rectangle([0, 0, breite - 1, 2], fill=S[1]); d.line([(0, 3), (breite - 1, 3)], fill=S[3])
    info = dict(fenster=[], tueren=[(m, tiefe - 1)], schilder=[], licht=[])
    for i in range(n):
        x0 = int(5 + sp * i) + 4; x1 = int(5 + sp * (i + 1)) - 4; c = (x0 + x1) // 2; w = x1 - x0
        d.pieslice([x0, y_eg + 4, x1, y_eg + 4 + w], 180, 360, fill=C.INNEN[2], outline=S[3])                                   # Arkade
        d.rectangle([x0, y_eg + 4 + w // 2, x1, H - 1], fill=C.INNEN[2]); d.line([(x0, y_eg + 4 + w // 2), (x0, H - 1)], fill=S[3]); d.line([(x1, y_eg + 4 + w // 2), (x1, H - 1)], fill=S[3])
        d.arc([x0 - 1, y_eg + 3, x1 + 1, y_eg + 5 + w], 180, 360, fill=S[1])
        d.rectangle([x0 + 1, H - 8, x1 - 1, H - 1], fill=C.INNEN[1]); d.rectangle([x0 + 3, H - 22, x1 - 3, H - 9], fill=C.KALK[3])
        if i == n // 2: T.tuer(d, c - 8, H - 24, 16, 24, C.DUNKELHOLZ, STS, rng, 'tor')
        elif i % 2: T.fenster(d, c - 4, H - 20, 8, 9, STS, C.DUNKELHOLZ, rng, 'ohne', gitter=True, sims=False)
        else: d.rectangle([c - 7, H - 7, c + 7, H - 5], fill=C.HOLZ[1], outline=C.DUNKELHOLZ[2])                                  # Bank
        d.line([(c, y_eg + 5), (c, y_eg + 10)], fill=C.EISEN); d.rectangle([c - 1, y_eg + 11, c + 1, y_eg + 13], fill=(250, 226, 150), outline=C.EISEN)
        d.rectangle([x1 + 1, H - 4, int(5 + sp * (i + 1)) + 4, H - 1], fill=S[1])
        T.fenster(d, c - 5, F.AT + 5, 10, og - 9, STS, T.wahl(rng, [C.DUNKELHOLZ]), rng, 'auf' if abs(i - n // 2) > 1 else 'ohne', sims=abs(i - n // 2) > 1)
        info['fenster'].append((c, tiefe - H + F.AT + og // 2)); info['licht'].append((c, tiefe - H + y_eg + 12))
    b0, b1 = int(5 + sp * (n // 2 - 1)) + 2, int(5 + sp * (n // 2 + 2)) - 2
    T.balkon(d, b0, y_eg - 4, b1 - b0, ST, rng, blumen=False, tuch=False)
    for k, c in enumerate((m - int(sp), m, m + int(sp))):                      # Fahnen am Balkon
        f = [((216, 60, 50), (246, 200, 60), (216, 60, 50)), ((255, 255, 255), (60, 110, 190), (255, 255, 255)), ((246, 200, 60), (216, 60, 50), (246, 200, 60))][k]
        d.line([(c, y_eg - 6), (c + 3, y_eg - 24)], fill=C.GRAU[2])
        for j, col in enumerate(f): d.polygon([(c + 3, y_eg - 24 + j * 3), (c + 14, y_eg - 22 + j * 3), (c + 14, y_eg - 19 + j * 3), (c + 3, y_eg - 21 + j * 3)], fill=col)
        d.line([(c + 14, y_eg - 22), (c + 14, y_eg - 13)], fill=T.dunkel(f[2], .7))
    d.line([(0, H - 1), (breite - 1, H - 1)], fill=C.KALK[4])
    y0 = ro + tiefe - H
    _streifen(a, im, rl, y0)
    gi, gd = T.neu(44, 24)                                                     # Uhrengiebel
    gd.polygon([(0, 23), (0, 12), (10, 12), (22, 1), (33, 12), (43, 12), (43, 23)], fill=C.KALK[1], outline=INK)
    gd.line([(11, 12), (22, 2)], fill=C.KALK[0]); gd.ellipse([15, 7, 29, 21], fill=(255, 255, 255), outline=C.MESSING[2]); gd.ellipse([16, 8, 28, 20], outline=C.MESSING[1])
    gd.line([(22, 14), (22, 10)], fill=INK); gd.line([(22, 14), (25, 15)], fill=INK)
    for q in ((22, 9), (27, 14), (22, 19), (17, 14)): gd.point(q, fill=INK)
    _streifen(a, gi, rl + m - 22, y0 - 23)
    davor = np.zeros_like(a); dv, dd = T.neu(breite, 24 + F.VOR)
    for i in range(0, n + 1, 2): T.a_kuebel(dd, min(breite - 8, max(8, int(5 + sp * i))), 24 + 5, rng)
    _streifen(davor, dv, rl, ro + tiefe - 24)
    return _fertig(a, None, davor, mask, roof, H, info)
