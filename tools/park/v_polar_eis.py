"""Polarwelt, Teil „Eis und Schnee“ (gehört zu v_polar.py): Boden der Welt und das Gletschermassiv der Polarlichterhalle.

    schnee, weg, platz      Füller für k_boden (X, Y, seed, k): Schneefeld mit Eisschollen, Gasse aus Bohlen und Steinplatten, Dorfplatz.
                            v_polar.py hängt sie unter den Namen schnee, schneeweg und schneeplatz ein, die nur die Polarwelt benutzt.
    tanne(R, seed, schnee)  verschneite Tanne in Schrägsicht -> (Bild, Fuß x, Fuß y); setze_tanne(base, top, x, y, …)
    halle()                 das Gletschermassiv als ein Bild (einmal je Prozess gerechnet) -> (Bild, Weltpixel x, y, Maske)

Das Massiv ist ein Höhenfeld aus ebenen Bruchflächen (Gipfel, Blöcke, Spalten), das wie die Häuser schräg von Süden gesehen wird: Jeder Punkt rückt um seine
Höhe nach oben, Südhänge werden lang, Nordhänge kurz, die Südkante zeigt die Eiswand. Alles hängt an Weltpixeln: gleicher Aufruf, gleiches Bild, keine Naht."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import karte as K, flaechen as F, k_boden as KB, k_wald as KW
from k_grund import _l

N, TP = KB.N, 32
INK = (34, 44, 62)
SCHNEE = _l("FFFFFF", "F5F9FD", "E6EFF7", "D0DEEC", "B4C8DC", "93ABC6", "7089A8")
EIS = _l("F7FDFF", "DDF1FB", "BADFF3", "8FC6E4", "62A3CC", "3F7FAE", "27597F", "173A58", "0D2338")
HOLZ = _l("D8B88C", "C09C6E", "A58257", "876845", "674E34", "463424")          # geräumte Bohlen, vom Frost gebleicht
STEIN = _l("E2E3E1", "CDD0D1", "B5BABD", "989EA4", "777E87", "565D68")
WARM = _l("FFF2C4", "FFD98A", "F7B45A", "D98A3A")
POL = [(120, 255, 190), (70, 226, 170), (60, 180, 220), (130, 120, 240), (200, 120, 235)]       # Polarlicht


def leiter(l, i): r = np.asarray(l, np.uint8); return r[np.clip(i, 0, len(r) - 1)]


def netz(x0, y0, w, h): return np.meshgrid(np.arange(x0, x0 + w), np.arange(y0, y0 + h))


class Rausch:
    """Rauschen für ein ganzes Rechteck von Weltpixeln: dieselben Werte wie noise.value, fbm und cells, aber die Stützstellen werden nur einmal gerechnet (rund zehnmal so schnell)"""
    def __init__(s, x0, y0, w, h): s.x0, s.y0, s.w, s.h = x0, y0, w, h

    def value(s, mass, seed=0, dx=0, dy=0):
        fx, fy = (np.arange(s.x0 + dx, s.x0 + dx + s.w) / mass), (np.arange(s.y0 + dy, s.y0 + dy + s.h) / mass); ix, iy = np.floor(fx).astype(np.int64), np.floor(fy).astype(np.int64); tx, ty = (fx - ix).astype(np.float32), (fy - iy).astype(np.float32)[:, None]; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty)
        g = N.hash2(*np.meshgrid(np.arange(ix[0], ix[-1] + 2), np.arange(iy[0], iy[-1] + 2)), seed).astype(np.float32); q = g[:, ix - ix[0]] * (1 - tx) + g[:, ix - ix[0] + 1] * tx; return q[iy - iy[0]] * (1 - ty) + q[iy - iy[0] + 1] * ty

    def fbm(s, mass, seed=0, oktaven=3, dx=0, dy=0): return sum(.5 ** (o + 1) * s.value(mass / 2 ** o, seed + o * 17, dx, dy) for o in range(oktaven)) / (1 - .5 ** oktaven)

    def cells(s, g, seed=0, dx=0, dy=0):
        X, Y = np.arange(s.x0 + dx, s.x0 + dx + s.w), np.arange(s.y0 + dy, s.y0 + dy + s.h); cx, cy = X // g, Y // g; a, b = cx[0] - 1, cy[0] - 1; CX, CY = np.meshgrid(np.arange(a, cx[-1] + 2), np.arange(b, cy[-1] + 2)); PX, PY, ID = ((CX + N.hash2(CX, CY, seed)) * g).astype(np.float32), ((CY + N.hash2(CX, CY, seed + 7)) * g).astype(np.float32), N.hash2(CX, CY, seed + 13).astype(np.float32)
        d1 = np.full((s.h, s.w), 1e9, np.float32); d2 = d1.copy(); ox = np.zeros_like(d1); oy = np.zeros_like(d1); idv = np.zeros_like(d1); X, Y = X.astype(np.float32)[None, :], Y.astype(np.float32)[:, None]
        for jy in (-1, 0, 1):
            for jx in (-1, 0, 1):
                w = np.ix_(cy - b + jy, cx - a + jx); u, v = X - PX[w], Y - PY[w]; d = u * u + v * v; n = d < d1; d2 = np.where(n, d1, np.minimum(d2, d)); d1 = np.where(n, d, d1); ox = np.where(n, u, ox); oy = np.where(n, v, oy); idv = np.where(n, ID[w], idv)
        return np.sqrt(d1), np.sqrt(d2), ox, oy, idv


def aus_kacheln(X, Y, kachel, g=512, tiefe=3):
    """Farben für die Weltpixel X, Y (1-D) aus Kacheln, die an der Welt hängen: kachel(tx, ty) -> g x g x 3"""
    out = np.zeros((len(X), tiefe), np.uint8); tx, ty = X // g, Y // g
    for a, b in ((i, j) for i in np.unique(tx).tolist() for j in np.unique(ty).tolist()):
        m = (tx == a) & (ty == b)
        if m.any(): out[m] = kachel(a, b)[Y[m] - b * g, X[m] - a * g]
    return out


# ---------------------------------------------------------------- Schneefeld mit Eisschollen
def _stufen_schatten(H, laenge):
    """Schlagschatten eines Höhenfelds (Pixel) nach rechts unten, wie bei den Häusern: halb so lang wie hoch"""
    sh = np.zeros(H.shape, bool)
    for k in range(2, laenge + 1, 2): sh[k // 2:, k:] |= (H[:-(k // 2), :-k] - H[k // 2:, k:]) >= 2 * k
    return sh


def _wand(H, hoechste):
    """Südwände eines Höhenfelds: (t = Pixel unter der Oberkante, 0 = keine Wand; dH = Höhe der Wand)"""
    t = np.zeros(H.shape, np.int16); dH = np.zeros(H.shape, np.int16)
    for k in range(hoechste, 0, -1):
        d = np.zeros(H.shape, np.int16); d[k:] = H[:-k] - H[k:]; m = d >= k; t[m] = k; dH[m] = d[m]
    return t, dH


@functools.lru_cache(48)
def _schneekachel(tx, ty, g=512):
    r = 56; x0, y0, n = tx * g - r, ty * g - r, g + 2 * r; X, Y = netz(x0, y0, n, n); s = 811; Q = Rausch(x0, y0, n, n)
    kl = F.klassen_px(x0, y0, n, n); d = ndi.distance_transform_edt(np.isin(kl, (F.GRUEN, F.HOF)))
    d1, d2, ox, oy, idv = Q.cells(236, s); e1, e2, px, py, id2 = Q.cells(104, s + 5, 40, 90)
    H = np.where(idv < .26, 0, np.where(idv < .52, 10, np.where(idv < .8, 16, 24))).astype(np.int16)                    # Schollen
    H += np.where((id2 > .74) & (idv > .26), 7, 0).astype(np.int16); H[(d2 - d1) < 5] = 0                                # kleine Blöcke obenauf, Spalten dazwischen
    saum = 15 + 9 * Q.value(46, s + 9); H[d < saum] = 0
    t, dH = _wand(H, 32); wand = (t > 0) & (d > 1); sh = _stufen_schatten(H, 24) & ~wand
    f = Q.fbm(120, s + 1); chk = (X + Y) % 2 == 0
    i = np.full(X.shape, 1, np.int64); i[(f > .60) | ((f > .58) & chk)] = 0; i[(f < .40) | ((f < .42) & chk)] = 2; i[(f < .31) | ((f < .33) & chk)] = 3
    wy = Y + (Q.value(90, s + 2) * 26).astype(np.int64); b = (N.hash2(X // 34, wy // 15, s + 3) < .30); i[(wy % 15 == 0) & b] += 1; i[(wy % 15 == 1) & b] -= 1
    c = leiter(SCHNEE, np.clip(i, 0, 4))
    blank = (id2 < .20) & (idv > .26) & (H > 0) & (f < .57)                                                             # blankes Eis: der Wind hat den Schnee weggeblasen
    j = 1 + (px - py > 0).astype(np.int64) + (Q.fbm(26, s + 6) > .6); c[blank] = leiter(EIS, j)[blank]
    riss = blank & (np.abs(((X * .6 + Y) + 9 * Q.value(20, s + 7)) % 47) < 1); c[riss] = EIS[0]
    kante = blank & (e2 - e1 < 2.0); c[kante] = EIS[0]
    # Kanten der Schollen: Lichtkante links und oben, Schattenkante rechts
    hebt = lambda dx, dy: H - np.roll(H, (dy, dx), (0, 1))
    c[(hebt(1, 0) >= 5) | (hebt(0, 1) >= 5)] = SCHNEE[0]; c[(hebt(2, 0) >= 5) & (hebt(1, 0) < 5)] = SCHNEE[1]
    c[hebt(-1, 0) >= 5] = SCHNEE[5]; c[(hebt(-2, 0) >= 5) & (hebt(-1, 0) < 5)] = SCHNEE[2]
    tief = (H == 0) & (d2 - d1 < 5) & (d > saum) & (idv > .26); c[tief] = EIS[4]; c[tief & (d2 - d1 < 2.6)] = EIS[5]
    q = np.where(t <= 3, -2, np.where(t < dH * .45, 1, 2)) + (N.hash2(X // 4, 0 * Y, s + 8) < .32) + (N.hash2(X // 2, Y // 7, s + 10) < .16) + (t >= dH - 1) * 2
    w = leiter(EIS, q + 1); lippe = t <= 2 + (N.hash2(X // 3, dH, s + 11) * 4).astype(np.int64); w[lippe] = SCHNEE[0]; w[(t == 5) & ~lippe] = SCHNEE[3]; c[wand] = w[wand]
    c[sh] = (c[sh] * .74 + np.array((70, 104, 150)) * .26).astype(np.uint8)
    # Schneewall am Weg: aufgeworfene Brocken, blaue Kante zur geräumten Gasse
    wall = d <= 13; wi = np.where(d < 2.5, 4, np.where(d < 5, 2, 0)) + (N.hash2(X // 4, Y // 4, s + 12) < .28) * 1; c[wall] = leiter(SCHNEE, wi)[wall]
    h1 = N.hash2(X, Y, s + 13); c[(h1 < .0025) & ~wand] = (255, 255, 255); c[(h1 > .9985) & ~wand] = SCHNEE[4]
    # Tierspuren: Fährten quer über die freien Flächen
    sp = Q.value(330, s + 14); lin = np.abs(sp - .5) * 330; fa = (lin < 5) & (lin > 2) & ((X + Y) % 11 < 3) & (H == 0) & (d > 18) & (Q.value(400, s + 15) > .55); c[fa] = SCHNEE[4]
    return c[r:-r, r:-r]


def schnee(X, Y, s, k): return aus_kacheln(X, Y, _schneekachel)


@functools.lru_cache(48)
def _randkachel(tx, ty, g=512):
    """Pixel bis zum Rand alles Begehbaren (höchstens 60), über die Grenze zwischen Gasse und Platz hinweg"""
    r = 60; n = g + 2 * r; d = ndi.distance_transform_edt(~np.isin(F.klassen_px(tx * g - r, ty * g - r, n, n), (F.GRUEN, F.HOF))); return np.minimum(d, 60)[r:-r, r:-r, None].astype(np.uint8)


def wegrand(X, Y): return aus_kacheln(X, Y, _randkachel, tiefe=1)[:, 0].astype(np.float32)


# ---------------------------------------------------------------- geräumte Gasse: Bohlenlauf in der Mitte, Steinplatten daneben, Schnee am Rand
def _linien():
    """Mittellinien der Wege der Polarwelt in Weltpixeln; die Bohlen liegen quer zur Laufrichtung"""
    W = {w["kennung"]: w["linie"] for w in K.wege()}; L = [W["nordlichtgasse"], W["gletscherspalte"], W["eisspalte"], W["zugang-polarhotel"]]
    return [[(x * TP, y * TP) for x, y in l] for l in L]


@functools.lru_cache(None)
def _strecken():
    out = []; weg = 0.0
    for l in _linien():
        for a, b in zip(l, l[1:]): L = math.dist(a, b); out.append((a, b, L, weg)); weg += L
        weg += 1000
    return out


def lauf(X, Y):
    """je Weltpixel (Abstand quer zum nächsten Weg, Strecke entlang) in Pixeln"""
    q = np.full(X.shape, 1e9, np.float32); t = np.zeros(X.shape, np.float32); v = q.copy()
    for (ax, ay), (bx, by), L, weg in _strecken():
        ex, ey = (bx - ax) / L, (by - ay) / L; dx, dy = X - ax, Y - ay; u = np.clip(dx * ex + dy * ey, 0, L); g = np.hypot(dx - u * ex, dy - u * ey); n = g < q
        q[n] = g[n]; t[n] = (weg + dx * ex + dy * ey)[n]; v[n] = (dy * ex - dx * ey)[n]
    return q, t, v


def _platten(X, Y, s, g=44):
    """Bruchsteinplatten mit Schnee in den Fugen"""
    d1, d2, ox, oy, idv = N.cells(X, Y, g, s + 21); i = 1 + (idv * 2.7).astype(np.int64); i[N.hash2(X // 2, Y // 2, s + 22) < .07] += 1; i[(ox + oy < -g * .34) & (d2 - d1 > 3)] -= 1
    c = leiter(STEIN, np.clip(i, 0, 4)); f = d2 - d1; c[f < 5] = leiter(STEIN, np.clip(i + 1, 1, 5))[f < 5]; fu = f < 2.6 + 1.6 * N.value(X, Y, 18, s + 23); c[fu] = SCHNEE[2]; c[f < 1.4] = SCHNEE[3]
    return c


def bohlen(u, v, s, breit=11, lang=84):
    """Bohlen: u quer (Länge der Bohle), v entlang des Wegs -> (Farben, Fuge)"""
    r = np.floor(v / breit).astype(np.int64); q = v - r * breit; sto = np.floor((u + N.hash2(r, 0 * r, s) * lang) / lang).astype(np.int64)
    i = 1 + (N.hash2(sto, r, s + 1) * 2.4).astype(np.int64); i[N.hash2(np.floor(u / 5).astype(np.int64), np.floor(v).astype(np.int64), s + 2) < .13] += 1; i[(q >= 1) & (q < 2.2)] -= 1
    c = leiter(HOLZ, np.clip(i, 0, 4)); fu = q < 1; c[fu] = HOLZ[5]; na = (np.abs(((u + 9e4) % lang) - 6) < 1.2) & (np.abs(q - breit / 2) < 1.2); c[na] = HOLZ[5]
    return c, fu


def weg(X, Y, s, k):
    s = 431; q, t, v = lauf(X, Y); r = wegrand(X, Y); w1 = N.value(X, Y, 30, s + 1); w2 = N.fbm(X, Y, 64, s + 2)
    c = _platten(X, Y, s); hb = 47; b = q < hb; cb, fu = bohlen(v + 4096, t + 65536, s + 30)
    c[b] = cb[b]; hol = b & (q > hb - 7); c[hol] = leiter(HOLZ, 2 + (N.hash2(np.floor((t + 65536) / 60).astype(np.int64), 0 * X, s + 31) * 2).astype(np.int64))[hol]; c[b & (q > hb - 1.4)] = HOLZ[5]; c[b & (q > hb - 7) & (q < hb - 5.6)] = HOLZ[0]
    neben = ~b & (q < hb + 5); c[neben] = STEIN[4]
    # Schnee: Wall am Rand, Reste auf den Platten, Reif auf den Bohlen, festgetretene Flecken
    fl = w2 + .16 * N.value(X, Y, 11, s + 5) + .05 * N.hash2(X // 2, Y // 2, s + 4); rest = ~b & (fl > .72); c[rest] = leiter(SCHNEE, 1 + (N.hash2(X // 3, Y // 3, s + 6) * 2.4).astype(np.int64))[rest]
    reif = b & (fl > .735 + .05 * (np.floor((t + 65536) / 11).astype(np.int64) % 2)) & ~fu; c[reif] = leiter(SCHNEE, 1 + (N.hash2(X // 3, Y // 3, s + 6) * 1.6).astype(np.int64))[reif]
    grenze = 9 + 13 * w1; wall = r < grenze; i = 1 + (N.hash2(X // 4, Y // 3, s + 8) < .3) + (r > grenze - 3) * 2; c[wall] = leiter(SCHNEE, i)[wall]; c[(r >= grenze) & (r < grenze + 2)] = STEIN[4]
    sp = ~wall & (r < grenze + 9) & (N.hash2(X // 3, Y // 3, s + 9) < .22); c[sp] = SCHNEE[2]                              # Brocken, die von der Schaufel fielen
    return c


# ---------------------------------------------------------------- Dorfplatz: Bohlenstern um eine Windrose, Ring aus Steinplatten
PLATZ = (396.0 * TP, 238.0 * TP)


def platz(X, Y, s, k):
    s = 457; dx, dy = X - PLATZ[0] + .5, Y - PLATZ[1] + .5; r = np.hypot(dx, dy); a = np.arctan2(dy, dx); w2 = N.fbm(X, Y, 70, s + 2); w1 = N.value(X, Y, 34, s + 1)
    fe = np.floor((a + math.pi) / (math.pi / 4) + .5) % 8; m = fe * (math.pi / 4) - math.pi; u = dx * np.cos(m) + dy * np.sin(m); v = -dx * np.sin(m) + dy * np.cos(m)      # acht Felder, Bohlen quer zum Strahl
    c, fu = bohlen(v + 4096 + fe * 977, u + 4096, s + 40, 12, 96); g = np.abs(np.abs(v) - np.abs(u) * math.tan(math.pi / 8)); c[g < 6] = HOLZ[2]; c[g < 4.4] = HOLZ[1]; c[(g < 6.6) & (g >= 5.6)] = HOLZ[5]      # Balken zwischen den Feldern
    pl = _platten(X, Y, s, 40)
    def ring(r0, r1, stein=True):
        z = (r >= r0) & (r < r1)
        if stein:
            n = max(8, int(2 * math.pi * (r0 + r1) / 2 / 38)); q = np.floor((a + math.pi) / (2 * math.pi) * n).astype(np.int64); i = 1 + (N.hash2(q, 0 * q + int(r0), s + 5) * 2.4).astype(np.int64); i[N.hash2(X // 2, Y // 2, s + 6) < .08] += 1
            z2 = leiter(STEIN, i); fg = ((a + math.pi) / (2 * math.pi) * n) % 1 * 2 * math.pi * r / n < 1.6; z2[fg | (r < r0 + 1.6) | (r >= r1 - 1.6)] = STEIN[5]; hl = (r >= r0 + 1.6) & (r < r0 + 3.2) & ~fg; z2[hl] = STEIN[0]; c[z] = z2[z]
        else: c[z] = pl[z]
    ring(150, 176); ring(330, 356); ring(356, 9999, False)
    # Windrose aus blauem und weißem Stein, Messingrand
    z = r < 150; i = 2 + (N.hash2(X // 2, Y // 2, s + 7) < .1); c[z] = leiter(_l("3E5F86", "2F4B70", "263D5C", "1C2D46"), i - 1)[z]
    st = np.floor(((a + math.pi) / (2 * math.pi) * 40) + 16 * N.value((a * 40 + 400).astype(np.int64), r.astype(np.int64), 9, s)).astype(np.int64)
    pol = z & (r > 44) & (r < 146); bd = np.sin(a * 3 + r * .05 + 2.2 * N.value(X, Y, 40, s + 8)); ii = np.where(bd > .72, 0, np.where(bd > .38, 1, np.where(bd > .12, 2, np.where(bd > -.1, 3, 9)))); g = pol & (ii < 5); c[g] = np.array([(150, 236, 196), (92, 200, 170), (70, 150, 190), (92, 104, 186)], np.uint8)[np.minimum(ii, 3)][g]      # Nordlicht als Mosaik
    fg = z & ((((r / 9).astype(int) + st * 0) != ((r + 1) / 9).astype(int)) | (((a + math.pi) / (2 * math.pi) * np.maximum(6, (r // 9) * 5)) % 1 * 2 * math.pi * r / np.maximum(6, (r // 9) * 5) < 1.1)); c[fg] = (c[fg] * .82).astype(np.uint8)
    for n_, ro, ri, ver, hell, dkl in ((4, 138, 20, math.pi / 4, (196, 214, 228), (120, 146, 172)), (4, 146, 26, 0, (252, 252, 250), (176, 58, 48))):       # Sterne: Nebenrichtungen, Hauptrichtungen
        w = (a + ver + 2 * math.pi) % (2 * math.pi / n_); h = np.minimum(w, 2 * math.pi / n_ - w); au = r * np.cos(h); qu = r * np.sin(h); z2 = (qu < ri * (1 - au / ro)) & (au > 0); li = w < math.pi / n_
        c[z2 & li] = hell; c[z2 & ~li] = dkl; c[z2 & (qu > ri * (1 - au / ro) - 1.4)] = (34, 44, 62); c[z2 & (qu < .8)] = (34, 44, 62)
    c[r < 11] = (214, 174, 92); c[(r < 11) & (dx + dy > 5)] = (160, 118, 56); c[(r >= 11) & (r < 12.5)] = (34, 44, 62)
    z = (r >= 146) & (r < 151); c[z] = (212, 170, 92); c[(r >= 148.6) & (r < 151)] = (140, 100, 50)
    # Schnee: nur am Rand und als Reif in den Fugen
    fl = w2 + .16 * N.value(X, Y, 11, s + 9) + .05 * N.hash2(X // 2, Y // 2, s + 12); reif = (r > 176) & (fl > .75) & ~(fu & (r < 330)); c[reif] = leiter(SCHNEE, 1 + (N.hash2(X // 3, Y // 3, s + 13) * 1.6).astype(np.int64))[reif]; fs = fu & (r > 176) & (r < 330) & (w2 > .47) & (N.hash2(X // 5, Y // 5, s + 10) < .5); c[fs] = SCHNEE[3]
    rr = wegrand(X, Y); gz = 10 + 18 * w1; wall = rr < gz; i = 1 + (N.hash2(X // 4, Y // 3, s + 11) < .3) + (rr > gz - 3) * 2; c[wall] = leiter(SCHNEE, i)[wall]; c[(rr >= gz) & (rr < gz + 2)] = STEIN[4]
    return c


# ---------------------------------------------------------------- Tannen in Schrägsicht: Astkränze übereinander
NADEL = (_l("5C9C74", "3F7F5C", "2B6248", "1D4836", "112E25"), _l("6BA886", "4A8A6C", "327056", "215240", "14352B"), _l("4F8C74", "36705C", "255648", "193F37", "0F2925"))


@functools.lru_cache(400)
def tanne(R, seed=0, schnee=.62):
    """-> (RGBA, Fuß x, Fuß y): Stamm am Fuß, 4 bis 6 Astkränze, jeder kleiner und höher; Schnee liegt auf der Lichtseite"""
    n = 4 + (R > 26) + (R > 38); hoch = int(R * 1.55); w, h = 2 * R + 8, hoch + int(R * 1.6) + 10; cx, fy = w // 2, h - int(R * .8) - 4; a = np.zeros((h, w, 4), np.uint8); Y, X = np.mgrid[0:h, 0:w]; rng = N.rnd(seed * 7919 + R); p = np.array(NADEL[seed % 3], np.uint8)
    for t in range(n):
        q = t / n; r = R * (1 - q) ** .92 + 2; cy = fy - hoch * q * .92 - 2; dx, dy = X - cx + .5, (Y - cy + .5) / .80; d = np.hypot(dx, dy); an = np.arctan2(dy, dx) + rng.random() * 6.28; z = 9 - (t > 2) - 2 * (t == n - 1)
        zahn = np.abs(((an * z / (2 * math.pi)) % 1) - .5) * 2; rs = r * (.66 + .34 * zahn ** 1.15 + .07 * (N.hash2((an * 6 + 40).astype(np.int64), 0 * X + t, seed) - .5)); m = d < rs
        rim = ndi.binary_dilation(m, iterations=1) & ~m; a[rim] = (*[int(v * .62) for v in p[4]], 255)
        li = -(dx * .75 + dy) / np.maximum(r, 1); g = d / np.maximum(rs, 1); i = np.rint(2.1 - 1.5 * li + .9 * (g > .8) - .9 * (zahn > .75) + 1.1 * (N.hash2(X // 2, Y // 2, seed + t) - .5)).astype(np.int64)
        a[m, :3] = p[np.clip(i, 0, 4)][m]; a[m, 3] = 255
        sn = m & (g > .22) & (g < .95) & (zahn > .30) & (li + .55 * (N.hash2(X // 3, Y // 3, seed + 9 + t) - .5) > .62 - schnee); a[sn, :3] = np.array(SCHNEE, np.uint8)[np.clip(np.rint(1.3 - 1.6 * li + (g > .8)), 0, 4).astype(np.int64)][sn]
        unter = m & (g > .86) & (dy > 0) & ~sn; a[unter, :3] = p[4]
    sp = (np.abs(X - cx + .5) < 2) & (Y > fy - hoch - 2) & (Y < fy - hoch * .86); a[sp] = (255, 255, 255, 255)
    return Image.fromarray(a), cx, fy


def setze_tanne(base, top, x, y, R=30, seed=0, schnee=.62, oben=True, schatten=True):
    im, cx, fy = tanne(int(R), int(seed), schnee)
    if schatten:
        W, H = base.size; l = int(R * 1.5); m = np.zeros((2 * l + 1, 3 * l + 1), bool); Y, X = np.ogrid[-l:l + 1, -l:2 * l + 1]
        for q in range(0, int(R * .9), 3): m |= ((X - q) / (R * (1 - .8 * q / R) + 1)) ** 2 + ((Y - q / 2) / (R * .78 * (1 - .8 * q / R) + 1)) ** 2 <= 1
        dunkel(base, m, x - l, y - l)
    KW._rand(top if oben else base, im, int(x) - cx, int(y) - fy)


def dunkel(bild, m, x, y, farbe=(70, 104, 150), anteil=.34):
    """Schattenmaske an der Stelle (x, y) auf base: auf Schnee blau statt grau"""
    x, y = int(x), int(y); x0, y0, x1, y1 = max(0, x), max(0, y), min(bild.width, x + m.shape[1]), min(bild.height, y + m.shape[0])
    if x1 <= x0 or y1 <= y0: return
    a = np.array(bild.crop((x0, y0, x1, y1))); q = m[y0 - y:y1 - y, x0 - x:x1 - x] & (a[..., 3] > 0); a[q, :3] = (a[q, :3] * (1 - anteil) + np.array(farbe) * anteil * .8).astype(np.uint8); bild.paste(Image.fromarray(a), (x0, y0))


# ---------------------------------------------------------------- das Gletschermassiv der Polarlichterhalle
HX0, HY0, HX1, HY1 = 11648, 8259, 14474, 11034                                    # Umriss der Halle in Weltpixeln (364,0/258,1 bis 452,3/344,8)
# Gipfel nach der Draufsicht: Spitze x, y (Felder, wie sie im Bild erscheint), Radius (Felder), Höhe (Pixel)
GIPFEL = ((369.9, 272.5, 17, 215), (382.5, 293.0, 10.5, 165), (406.7, 298.0, 21, 285), (436.8, 275.1, 18, 235), (421.8, 300.7, 11, 190), (391.1, 318.6, 10.5, 170), (419.6, 320.5, 10.5, 180), (376.9, 335.0, 15, 215),
          (409.5, 335.4, 15, 220), (444.1, 311.4, 15, 215), (439.1, 336.6, 10.5, 175), (366.6, 304.6, 13, 190), (366.0, 287.0, 8, 120), (366.2, 330.0, 8, 135))
SPALTEN = (((378.2, 284.8), (387.0, 294.7), (391.8, 302.1), (395.6, 311.2)), ((416.6, 281.3), (417.2, 285.0), (415.3, 288.7), (411.3, 291.9)), ((434.1, 311.4), (434.1, 316.7), (432.0, 322.0), (427.0, 327.5)),
           ((392.2, 329.2), (398.2, 334.2), (401.9, 338.1), (403.3, 341.6)), ((371.0, 316.5), (376.0, 319.4), (381.6, 319.2)), ((443.0, 291.0), (440.2, 295.6), (441.0, 300.4)))
SCHLUND = ((397.4, 258.0), (409.8, 258.0), (409.3, 261.6), (407.9, 266.9), (406.2, 263.7), (404.9, 262.5), (403.7, 266.0), (402.0, 272.2), (400.6, 266.2), (398.5, 262.0))      # Gletscherspalte: Eingang


def _rundweg(pts, n=14):
    """Linienzug mit runden Ecken (Catmull-Rom)"""
    P = [pts[0], *pts, pts[-1]]; out = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for i in range(n): t = i / n; out.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out + [pts[-1]]


@functools.lru_cache(None)
def _schlund():
    """(Maske des Schlunds, Pixel bis zu ihm) im Kasten x 500 bis 1999, y 0 bis 1099 des Massivs"""
    im = Image.new("1", (1500, 1100), 0); ImageDraw.Draw(im).polygon([(round(x * TP - HX0) - 500, round(y * TP - HY0)) for x, y in SCHLUND], fill=1); m = np.asarray(im).copy(); return m, ndi.distance_transform_edt(~m).astype(np.float32)


def _hoehen(ab_, W):
    """Höhenfeld des Massivs für W Spalten ab Spalte ab_: (z in Pixeln, Nummer der Bruchfläche, Spalten, Schlund). In Streifen, weil das ganze Feld acht Millionen Punkte hat"""
    H = HY1 - HY0; B = HX1 - HX0; X, Y = np.meshgrid(np.arange(ab_, ab_ + W, dtype=np.float32), np.arange(H, dtype=np.float32)); wx, wy = X.astype(np.int32) + HX0, Y.astype(np.int32) + HY0
    Q = Rausch(HX0 + ab_, HY0, W, H); d1, d2, ox, oy, idv = Q.cells(168, 71); e1, e2, px, py, id2 = Q.cells(74, 73, 31, 57); kante = np.minimum(X, B - 1 - X)
    platte = 34 + 30 * Q.value(700, 75) + np.where(idv < .5, 0, 14) + np.where(id2 > .70, 6 + (id2 - .70) * 70, 0) * (idv > .3)                                                       # Eisfeld mit Schollen und Blöcken
    nr = 1000 + (idv * 997).astype(np.int32) * 40 + np.where((id2 > .70) & (idv > .3), (id2 * 37).astype(np.int32) + 1, 0); z = platte.astype(np.float32)
    for i, (fx, fy, fr, h) in enumerate(GIPFEL):
        rng = N.rnd(900 + i); cx, cy = fx * TP - HX0 - ab_, fy * TP - HY0 + h; r = fr * TP; b = int(r * 1.9); ya, yb, xa, xb = max(0, int(cy) - b), min(H, int(cy) + b), max(0, int(cx) - b), min(W, int(cx) + b)
        if xb <= xa: continue
        dx, dy = X[ya:yb, xa:xb] - ab_ - cx, Y[ya:yb, xa:xb] - cy
        n = 7 + i % 3; w0 = rng.random() * 6.28; best = None
        for tier, (hh, rr, nn) in enumerate(((h, r * .72, n), (h * .80, r * 1.34, n))):
            m = np.full(dx.shape, -1e9, np.float32); f = np.zeros(dx.shape, np.int32)
            for k in range(nn):
                w = w0 + 2 * math.pi * (k + .24 * rng.random()) / nn + tier * .2; s = hh / (rr * (.86 + .3 * rng.random())); q = (dx * math.cos(w) + dy * math.sin(w)) * s; g = q > m; m[g] = q[g]; f[g] = k
            zz = hh - m; best = (zz, f + tier * 16) if best is None else (np.where(zz > best[0], zz, best[0]), np.where(zz > best[0], f + tier * 16, best[1]))
        zt, nt = z[ya:yb, xa:xb], nr[ya:yb, xa:xb]; g = best[0] > zt; zt[g] = best[0][g]; nt[g] = (100000 * (i + 1) + best[1])[g]
    # Rand: Im Norden steigt das Eis erst an (es darf nicht über den Umriss ragen), links und rechts fällt es in Absätzen ab
    zack = 70 * id2 + 40 * idv - 34; ab = np.floor(np.maximum(0, kante + zack) / 38) * 38 * 1.25; z = np.minimum(z, 16 + ab); m = z >= 16 + ab - .01; nr[m] = 5000 + (ab[m]).astype(np.int32) + (id2[m] * 9).astype(np.int32) * 700; z = np.minimum(z, 118 + 24 * idv + (H - Y) * 1.15)
    nord = np.floor(np.maximum(0, Y + 60 * id2 - 30) / 34) * 34 * .74; m = z > nord; z[m] = nord[m]; nr[m] = 7000 + (nord[m]).astype(np.int32) + (N.hash2(wx // 190, (nord).astype(np.int64), 79)[m] * 3).astype(np.int32) * 400
    # der Schlund: Boden auf Weghöhe, das Eis dahinter bleibt niedrig, damit man ihn sieht
    schlund = np.zeros((H, W), bool); g = np.full((H, W), 1e4, np.float32); m, ds = _schlund(); xa, xb = max(0, 500 - ab_), min(W, 2000 - ab_)
    if xb > xa: schlund[:1100, xa:xb] = m[:, xa + ab_ - 500:xb + ab_ - 500]; g[:1100, xa:xb] = ds[:, xa + ab_ - 500:xb + ab_ - 500]
    grenze = 6 + np.floor(np.maximum(0, g - 14 + np.where(g > 40, 74 * id2 - 37, 0)) / 46) * 46 * .40; m = (z > grenze) & (Y < 1000); z[m] = grenze[m]; nr[m] = 9000 + (grenze[m]).astype(np.int32) * 10 + (id2[m] * 9).astype(np.int32); z[(g < 1000) & (g > 0) & (g < 14)] = 6
    z = np.minimum(z, np.maximum(0, Y - 4) * .97)
    # Spalten: schmale Risse mit senkrechten Wänden
    tief = np.zeros((H, W), bool); im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im)
    for l in SPALTEN:
        p = [(round(x * TP - HX0) - ab_, round(y * TP - HY0)) for x, y in _rundweg(l)]; n = len(p) - 1
        for i, (a, b) in enumerate(zip(p, p[1:])):
            q = max(3, int(17 * math.sin(math.pi * (i + 1) / (n + 1)) ** .6 + 5 * (_h01(i // 3, n) - .5)))
            d.line([a, b], fill=255, width=2 * q); d.ellipse([b[0] - q, b[1] - q, b[0] + q, b[1] + q], fill=255)
    tief = np.asarray(im) > 0; z[tief] = np.maximum(0, z[tief] - 90); z[schlund] = 0; return z, nr, tief, schlund


def _h01(*a): return float(N.hash2(np.array([a[0]]), np.array([a[1]]), 5)[0])


def halle():
    """-> (RGBA-Bild, x, y in Weltpixeln). Einmal gerechnet, liegt das Bild im Ordner für Zwischendateien (Name = Prüfsumme der Quellen); jeder Backprozess liest es dort"""
    return _halle(), HX0, HY0


@functools.lru_cache(None)
def _halle():
    import hashlib, os, pathlib, tempfile
    hier = pathlib.Path(__file__).resolve().parent; q = hashlib.sha1(b"".join((hier / n).read_bytes() for n in ("v_polar_eis.py", "v_polar_ding.py", "../ibiza/noise.py"))).hexdigest()[:16]; f = pathlib.Path(tempfile.gettempdir()) / f"park-polarhalle-{q}.png"
    if f.exists():
        try: im = Image.open(f); im.load(); return im
        except OSError: pass                                                      # halb geschriebene Datei eines abgebrochenen Laufs: neu rechnen
    B, H = HX1 - HX0, HY1 - HY0; r = 128; g = 480; a = np.zeros((H, B, 4), np.uint8); z, S = np.zeros((H, B), np.float32), np.zeros((H, B), np.int16); tief, schlund = np.zeros((H, B), bool), np.zeros((H, B), bool)
    for x in range(0, B, g):
        xa, xb = max(0, x - r), min(B, x + g + r); s = slice(x - xa, min(B, x + g) - xa); z_ = slice(x, min(B, x + g))
        for ganz, teil in zip((a, z, S, tief, schlund), _streifen(xa, xb - xa)): ganz[:, z_] = teil[:, s]
    im = _auf_dem_eis(Image.fromarray(a), z, S, tief, schlund); neu = f.with_name(f.name + f".{os.getpid()}"); im.save(neu, "PNG", compress_level=1); os.replace(neu, f); return im


def _streifen(ab_, W):
    """W Spalten des Massivs ab Spalte ab_: (RGBA, Höhe, Bildzeile je Bodenpunkt, Spalten, Schlund)"""
    z, nr, tief, schlund = _hoehen(ab_, W); H = z.shape[0]; X, Y = netz(HX0 + ab_, HY0, W, H); Q = Rausch(HX0 + ab_, HY0, W, H); rechts = HX1 - 1
    # Farbe je Bodenpunkt: jede Bruchfläche im eigenen Licht
    gy, gx = np.gradient(z); steil = np.hypot(gx, gy) > 3; gx[steil] = 0; gy[steil] = 0
    lam = (gx * .62 + gy * .46 + .72) / np.sqrt(gx * gx + gy * gy + 1); fein = Q.fbm(44, 81); ton = N.hash2(nr.astype(np.int64), 0 * nr.astype(np.int64), 83)
    wert = lam + (ton - .5) * .10 + (fein - .5) * .05; stufen = np.array([.90, .76, .67, .57, .46, .34, .20]); i = np.digitize(-wert, -stufen); chk = (X + Y) % 2 == 0; i2 = np.digitize(-(wert + .012), -stufen); i = np.where(chk, i, i2)
    haut = np.array([(255, 255, 255), (244, 249, 253), (226, 238, 247), (199, 224, 240), (163, 205, 230), (122, 176, 210), (88, 146, 188), (62, 116, 162)], np.uint8); c = haut[i]
    berg = nr >= 100000; lang = ((X * .5 + Y) + 14 * Q.value(60, 85)).astype(np.int64); r = berg & (lang % 19 == 0) & (N.hash2(X // 30, lang // 19, 86) < .22); c[r] = haut[np.clip(i + 1, 0, 7)][r]; r = berg & (lang % 19 == 1) & (N.hash2(X // 30, lang // 19, 86) < .22); c[r] = haut[np.clip(i - 1, 0, 7)][r]      # Windgangeln
    fl = berg & (i >= 3) & (fein > .60) & (N.hash2(X // 3, Y // 3, 87) < (fein - .60) * 9); c[fl] = haut[np.clip(i - 2, 0, 7)][fl]                                                              # Schneereste in den Schattenhängen
    blank = ~berg & (ton < .26) & (nr < 5000 * 40); c[blank] = np.array(EIS, np.uint8)[1 + (fein > .55).astype(int) + (ton < .1)][blank]; e = blank & (np.abs((X * .7 - Y + 11 * Q.value(24, 88)) % 61) < 1); c[e] = EIS[0]
    g = nr != np.roll(nr, 1, 1); g |= nr != np.roll(nr, 1, 0); g[0] = g[:, 0] = False; hell = g & (i <= 4); c[hell] = (255, 255, 255); c[g & ~hell] = haut[2]; g2 = np.roll(g, 1, 0) & ~g & berg; c[g2] = haut[np.clip(i + 1, 0, 7)][g2]
    fk = N.hash2(X, Y, 89); c[fk < .0012] = (255, 255, 255)
    hang = np.hypot(gx, gy); hoehl = np.maximum(hang, .02); sch = berg & (i >= 3) & ((z + 9 * Q.value(80, 82)) % 27 < 1.5 * hoehl) & (N.hash2((X // 26), np.floor(z / 27).astype(np.int64), 84) < .7); c[sch] = haut[np.clip(i + 1, 0, 7)][sch]            # Jahresschichten im blanken Eis
    dn = berg & (i <= 2) & (Q.fbm(90, 92, 3) > .58) & (((X * .35 + Y) + 20 * Q.value(110, 94)) % 23 < 9) & chk; c[dn] = haut[np.clip(i + 1, 0, 7)][dn]                                                              # flache Schneedünen
    # Schlagschatten (halbe Auflösung)
    zh = z[::2, ::2]; sh = np.zeros(zh.shape, bool)
    for k in range(2, 100, 2): sh[k // 2:, k:] |= (zh[:-(k // 2), :-k] - zh[k // 2:, k:]) >= 2 * k * 1.05
    sh = ndi.binary_opening(sh, np.ones((3, 3), bool)); sh = np.repeat(np.repeat(sh, 2, 0), 2, 1)[:H, :W]; c[sh] = (c[sh] * .72 + np.array((58, 96, 150)) * .28).astype(np.uint8)
    c[tief] = EIS[8]
    ds = ndi.distance_transform_edt(schlund); tag = np.clip((Y - HY0) / 210, 0, 1); j = np.where(ds < 3, 2, np.where(ds < 8, 4, np.where(ds < 16, 5, np.where(ds < 27, 6, 7)))) + np.where(tag > .42 + .1 * Q.value(18, 90), 1, 0) - np.where((tag < .15 + .1 * Q.value(18, 90)) & (ds > 16), 1, 0); c[schlund] = np.array(EIS, np.uint8)[np.clip(j, 0, 8)][schlund]
    # schräg nach oben projizieren: von Norden nach Süden, das Vordere verdeckt das Hintere
    S = np.clip(np.rint(Y - HY0 - z).astype(np.int32), 0, H - 1); aus = np.zeros((H, W, 3), np.uint8); voll = np.zeros((H, W), bool); wandt = np.zeros((H, W), np.int16); wandh = wandt.copy(); quelle = np.zeros((H, W), np.int32); xs = np.arange(W); unten = np.vstack([S[1:], np.full((1, W), H, np.int32)])
    for y in range(H):
        s, n = S[y], unten[y] - S[y]; aus[s, xs] = c[y]; voll[s, xs] = True; wandt[s, xs] = 0; quelle[s, xs] = y; k = 1; mx = int(n.max())
        while k < mx:
            m = n > k; x = xs[m]; q = s[m] + k; aus[q, x] = c[y][m]; voll[q, x] = True; wandt[q, x] = np.where(n[m] > 5, k, 0); wandh[q, x] = n[m]; quelle[q, x] = y; k += 1
    # Eiswände: helle Kante, senkrechte Säulen, blaue Bänder, unten dunkler
    w = wandt > 0; XX, YY = X, Y; sp = tief[np.clip(quelle + 1, 0, H - 1), xs] | tief[quelle, xs]; t = wandt.astype(np.float32); h = np.maximum(1, wandh).astype(np.float32)
    sae = N.value(XX, 0 * YY + 7, 13, 91) + .5 * N.value(XX, YY // 5, 5, 92); q = 1 + (t / h > .30) + (t / h > .62) + (h > 60) * ((t / h > .86) * 1) + (sae > .95) - (sae < .45) + (N.hash2(XX // 2, YY // 9, 93) < .12); band = (h > 40) & (((t + 6 * N.value(XX, 0 * YY, 70, 94)) % 31) < 3); q = q + band
    lip = t <= 3 + (N.hash2(XX // 3, 0 * YY, 95) * 5); f = np.array(EIS, np.uint8)[np.clip(q.astype(np.int64), 0, 7)]; f[lip] = (255, 255, 255); f[(t > 3) & (t < 9) & ~lip & (N.hash2(XX // 3, 0 * YY, 95) < .5)] = SCHNEE[3]; aus[w & ~sp] = f[w & ~sp]
    gl = np.clip(2 + t / 5, 0, 8).astype(np.int64) + (N.hash2(XX // 3, YY // 6, 96) < .2); f = np.array(EIS, np.uint8)[np.clip(gl, 0, 8)]; f[t <= 2] = (255, 255, 255); aus[w & sp] = f[w & sp]
    oben = (10 + 26 * N.value(XX, 0 * YY, 60, 101) + 9 * N.value(XX, 0 * YY, 13, 102)) * (np.minimum(np.abs(XX - 12716), np.abs(XX - 13112)) > 24) * ~((XX > 12716) & (XX < 13112)); voll &= YY - HY0 >= oben                          # oben läuft das Eis in das Schneefeld aus
    links = 34 * N.value(0 * XX, YY, 90, 103) + 12 * N.value(0 * XX, YY, 21, 104); voll &= (XX - HX0 >= links) & (rechts - XX >= links * .8)
    rand = voll & ~ndi.binary_erosion(voll); aus[rand] = EIS[6]; nr_ = rand & (YY - HY0 < 60) & ~((XX > 12700) & (XX < 13128)); aus[nr_] = EIS[2]; aus[rand & ((XX - HX0 < 60) | (rechts - XX < 50)) & (HY1 - YY > 150)] = EIS[4]
    a = np.dstack([aus, voll * np.uint8(255)]); return a, z, S, tief, schlund


def _auf_dem_eis(im, z, S, tief, schlund):
    """Tannensaum, Schlund mit Lichtern, getarnte Technik und Spuren der Expedition auf dem Massiv (feste Lage, Bodenpunkt -> Bildzeile über S)"""
    import v_polar_ding as VD
    H, W = z.shape; d = ImageDraw.Draw(im); wo = lambda fx, fy: (int(fx * TP - HX0), int(S[min(H - 1, max(0, int(fy * TP - HY0))), min(W - 1, max(0, int(fx * TP - HX0)))]))
    # Schlund: Bohlen führen hinein, zwei Lichtlinien, Nordlicht aus der Tiefe
    for j in range(12):
        y = 1 + j * 11; f = tuple(int(c * (1 - j * .062)) for c in HOLZ[1 + j % 2]); g = tuple(int(c * .55) for c in f); q = 44 - j; cx = 1360 - j * j // 3; d.rectangle([cx - q, y, cx + q, y + 10], fill=f, outline=g); d.line([(cx - q + 2, y + 1), (cx + q - 2, y + 1)], fill=tuple(min(255, c + 22) for c in f))
        for s, c in ((-1, (96, 240, 190)), (1, (110, 190, 255))): x = cx + s * (q + 8); d.ellipse([x - 5, y + 1, x + 5, y + 9], fill=tuple(int(v * .32) for v in c)); d.rectangle([x - 2, y + 3, x + 2, y + 6], fill=c); d.point((x, y + 4), fill=(255, 255, 255))
    a = np.asarray(im).copy(); X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(520, dtype=np.float32)); g = schlund[:520]; s = np.exp(-(((X - 1270 - 22 * np.sin(Y * .05)) / 26) ** 2)) + .8 * np.exp(-(((X - 1424 + 14 * np.sin(Y * .06)) / 18) ** 2)) * (Y < 260); s = np.floor((s * np.clip((470 - Y) / 330, 0, 1) * np.clip((Y - 40) / 150, 0, 1) + (N.hash2((X // 2).astype(int), (Y // 2).astype(int), 97) - .5) * .12) * 5) / 5; m = g & (s > .1); farbe = np.where((X < 1350)[..., None], np.array(POL[0]), np.array(POL[2])); a[:520][m, :3] = np.clip(a[:520][m, :3] + farbe[m] * s[m][:, None] * .55, 0, 255).astype(np.uint8)
    rim = schlund & ~ndi.binary_erosion(schlund, iterations=2); a[rim, :3] = EIS[1]; im = Image.fromarray(a)
    # getarnte Lüftung: dunkle Eishöhlen mit Gitter
    d = ImageDraw.Draw(im)
    hoehlen = [wo(*p) for p in ((388.5, 303.4), (430.6, 290.6), (414.4, 328.8), (375.0, 324.0), (398.2, 283.4))]
    for x, y in hoehlen:
        d.polygon([(x - 34, y + 10), (x - 40, y - 12), (x - 22, y - 34), (x + 6, y - 40), (x + 32, y - 26), (x + 40, y - 4), (x + 32, y + 10)], fill=EIS[1], outline=EIS[5]); d.polygon([(x - 34, y - 10), (x - 20, y - 31), (x + 5, y - 37), (x - 8, y - 22)], fill=(255, 255, 255)); d.polygon([(x - 20, y + 10), (x - 20, y - 8), (x - 8, y - 20), (x + 10, y - 20), (x + 22, y - 8), (x + 22, y + 10)], fill=EIS[8], outline=EIS[5]); [d.line([(q, y - 14), (q, y + 9)], fill=(98, 116, 140), width=2) for q in range(x - 15, x + 20, 7)]; d.line([(x - 18, y - 4), (x + 20, y - 4)], fill=(98, 116, 140))
    for i, (fx, fy, n, kw) in enumerate(((405.9, 307.6, "wetterstation", {}), (389.6, 297.8, "flagge", {}), (392.4, 293.8, "flagge", dict(farbe=1)), (395.6, 290.2, "flagge", {}), (399.0, 287.0, "flagge", dict(farbe=1)), (402.4, 283.8, "flagge", {}), (386.0, 312.2, "flagge", {}), (383.4, 309.0, "flagge", dict(farbe=1)),
                                         (428.6, 312.4, "zelt", {}), (432.0, 314.0, "zelt", dict(farbe=2)), (425.4, 314.4, "kisten", {}), (430.6, 316.6, "schlitten", {}), (437.0, 296.2, "flagge", dict(farbe=1)), (383.6, 324.4, "iglu", {}), (379.6, 326.2, "motorschlitten", {}), (415.6, 309.2, "flagge", {}), (419.6, 311.2, "flagge", dict(farbe=1)), (423.0, 312.8, "flagge", {}))):
        VD.setze(im, im, n, *wo(fx, fy), i, **kw)
    d = ImageDraw.Draw(im)
    for fx, fy, w in ((388.9, 298.5, -.58), (433.6, 319.0, .30)):                                                       # Aluleiter über der Spalte
        x, y = wo(fx, fy); y -= 60; c, s = math.cos(w), math.sin(w); L = 44; q = 5
        for v in (-q, q): d.line([(x - L * c - v * s, y - L * s + v * c), (x + L * c - v * s, y + L * s + v * c)], fill=(206, 60, 48) if v < 0 else (236, 240, 242), width=3)
        for k in range(-L, L + 1, 9): d.line([(x + k * c + q * s, y + k * s - q * c), (x + k * c - q * s, y + k * s + q * c)], fill=(226, 232, 236), width=2)
    # Tannen am Saum
    baeume = []
    for gy in range(0, H, 58):
        for gx in range(0, W, 62):
            h = [float(N.hash2(np.array([gx]), np.array([gy]), 100 + k)[0]) for k in range(5)]; x, y = gx + h[0] * 54, gy + h[1] * 50; e = min(x, W - x, (H - y) * .92, y * 1.7 + 30); p = .92 if e < 105 else .55 if e < 190 else .10 if e < 330 else 0.012
            R = int(20 + 20 * h[3]); yi, xi = min(H - 1, int(y)), min(W - 1, int(x))
            if h[2] > p or (1010 < x < 1690 and y < 330) or x < R + 4 or x > W - R - 4 or y > H - 24 or S[yi, xi] < R * 1.75 + 6: continue
            if any(abs(xi - a) < 78 and -40 < S[yi, xi] - b < 110 for a, b in hoehlen): continue
            if tief[max(0, yi - 20):yi + 20, max(0, xi - 26):xi + 26].any() or schlund[yi, xi]: continue
            baeume.append((yi, xi, R, int(h[4] * 997)))
    for y, x, R, s in sorted(baeume): setze_tanne(im, im, x, S[y, x], R, s, (.62, .8, .45)[s % 3])
    return im
