"""Böden des Bereichs „rand“ (v_rand.py), eingehängt über k_grund.neu; Schnittstelle wie dort: Füller (X, Y, seed, k) -> Farben [n, 3], X und Y in Weltpixeln.

    rand_wiese      Wiese am Park: helle und satte Flecken wie in der Draufsicht, Halme, Blütennester
    rand_saum       Rasen unter der Hecke am Zaun, satter
    rand_wald       Waldboden: fast schwarzgrün, Laub, Wurzeln
    rand_strasse    Straße mit breitem hellem Bord (BORD Pixel) an jeder Kante; auf den Parkplätzen heller und glatter
    rand_weizen, rand_raps, rand_acker, rand_stoppel     Felder: gerade Reihen, Fahrgassen alle 9 Felder, weiche Flecken, Blumen am Feldrand
    rand_vorplatz   Vorplatz: helles, abgetretenes Pflaster im Verband mit Eisenbändern
    rand_gasse      dunkle Kopfsteinbahn vom Parkplatz zum Tor
    rand_furt       graues Kleinpflaster, wo die Landstraße den Vorplatz quert
    rand_hof        große graue Betonplatten des Betriebshofs mit Fahrspuren
    rand_schotterrasen  Sammelplätze"""
import numpy as np
import k_grund as G
from k_grund import _l

N, _leiter = G.N, G._leiter
BORD = 11
T = 32
WIESE = _l("D3E398", "C2D683", "ABC66E", "9AB95D", "85A64C", "6E8D3F")
SAUM = _l("8FD062", "7DC04F", "6BAE43", "589738", "467D2F")
WALD = _l("2F6B36", "24572D", "1D4826", "183D21", "12301B")
ASPHALT = _l("6B737B", "5D656D", "555D65", "4C535B", "3F454C")
PARK = _l("7C8189", "71767E", "6A6F77", "61666E", "50555C")
STEIN = _l("F1EADB", "DDD2BE", "CBBFA9", "A89C87", "3E4248")
WEIZEN = _l("F0DC9A", "E6CC82", "DBBE72", "CDAC5E", "B39049")
RAPS = _l("F8EC78", "EDDC54", "DECB42", "CBB636", "93983A")
ACKER = _l("B08D64", "A17C54", "916D47", "7F5D3B", "674A2E")
STOPPEL = _l("E6D297", "DAC384", "CDB374", "BFA264", "9C8050")
PLATZ = _l("F3E7CB", "E6D6B6", "D6C4A1", "C2AE8B", "9A886C")
GASSE = _l("A99A88", "94877A", "80746A", "6B6059", "4C433F")
FURT = _l("B4B2AC", "9F9D98", "8B8985", "767572", "575654")
HOF = _l("D0D1CC", "C2C3BE", "B5B6B1", "A3A4A0", "85867F")
EISEN = _l("7E7A74", "57534F", "393634")


def _flecken(X, Y, s, weite, *grenzen):
    """große Flecken mit klarem Rand: 0, 1, 2 … je Grenze"""
    v = N.fbm(X, Y, weite, s, 2); i = np.zeros(X.shape, np.int64)
    for g in grenzen: i += v > g
    return i


def _f_wiese(X, Y, s, k):
    h = N.hash2(X // 2, Y // 2, s + 1); i = 3 - _flecken(X, Y, s + 2, 330, .46, .60)
    i[h < .10] += 1; i[h > .92] -= 1; i[N.hash2(X, Y // 3, s + 3) < .035] += 1
    c = _leiter(WIESE, np.clip(i, 0, 5)); bl = N.fbm(X, Y, 90, s + 4, 2); f = N.hash2(X // 3, Y // 3, s + 5); art = N.hash2(X // 420, Y // 420, s + 6)
    m = (bl > .62) & (f > .972); c[m & (art < .45)] = (250, 248, 236); c[m & (art >= .45) & (art < .75)] = (246, 214, 62); c[m & (art >= .75)] = (196, 120, 190)
    c[(bl > .62) & (f < .05)] = WIESE[4]
    return c


def _f_saum(X, Y, s, k):
    h = N.hash2(X // 2, Y // 2, s + 1); i = 1 + _flecken(X, Y, s + 2, 120, .5); i[h < .14] += 1; i[h > .90] -= 1; i[k.rand < 5] += 1
    return _leiter(SAUM, np.clip(i, 0, 4))


def _f_wald(X, Y, s, k):
    h = N.hash2(X // 2, Y // 2, s + 1); i = 2 + _flecken(X, Y, s + 2, 70, .5); i[h < .16] += 1; i[h > .86] -= 1; c = _leiter(WALD, np.clip(i, 0, 4)); g = N.hash2(X // 3, Y // 2, s + 3)
    c[g < .012] = (96, 78, 44); c[g > .994] = (126, 116, 58); return c


def _parkplatz(X, Y):
    x, y = X / T, Y / T
    return ((x > 26) & (x < 534) & (y > 430.4)) | ((x >= 47) & (x < 82) & (y > 131) & (y < 181)) | ((x >= 482) & (x < 517) & (y > 213) & (y < 256)) | ((x >= 482) & (x < 517) & (y > 325) & (y < 386))


def _f_strasse(X, Y, s, k):
    h, g = N.hash2(X, Y, s + 1), N.hash2(X // 2, Y // 2, s + 2); p = _parkplatz(X, Y); i = 1 + _flecken(X, Y, s + 3, 260, .42)
    i[g < .09] += 1; i[g > .95] -= 1; i[h < .012] = 4
    gx, gy = X // 224, Y // 160; f = N.hash2(gx, gy, s + 4); px, py = X % 224 - 20 - (N.hash2(gx, gy, s + 5) * 90).astype(np.int64), Y % 160 - 14 - (N.hash2(gx, gy, s + 6) * 60).astype(np.int64)
    fl = (f < .16) & (px >= 0) & (py >= 0) & (px < 34 + f * 380) & (py < 26 + f * 260); i[fl] += 1; i[fl & ((px == 0) | (py == 0))] = 4                       # Flickstellen, wenige und mit gerader Kante
    r = N.fbm(X, Y, 88, s + 7, 2); i[(np.abs(r - .5) < .0026) & (N.value(X, Y, 110, s + 8) > .86)] = 4                                                          # kurze Haarrisse
    i = np.clip(i, 0, 4); c = _leiter(ASPHALT, i); c[p] = _leiter(PARK, i)[p]
    q = k.rand; kante = (X // 48 + Y // 48)
    b = q <= BORD; j = 1 + (N.hash2(X // 3, Y // 3, s + 9) < .12) - (N.hash2(kante, 3, s + 10) < .25); c[b] = _leiter(STEIN, np.clip(j, 0, 3))[b]
    c[b & (((X % 48 == 0) & (Y % 48 > 11)) | ((Y % 48 == 0) & (X % 48 > 11)))] = STEIN[3]; c[(q <= 1.5)] = STEIN[3]; c[(q > BORD - 2) & b] = STEIN[2]
    c[(q > BORD) & (q <= BORD + 3)] = STEIN[4]; c[(q > BORD + 3) & (q <= BORD + 9) & (g < .4)] = _leiter(ASPHALT, np.full(X.shape, 3))[(q > BORD + 3) & (q <= BORD + 9) & (g < .4)]
    return c


def _acker(leiter, reihe, quer=False, gasse=288, blume=None, spur=4, weite=420):
    def f(X, Y, s, k):
        u, v = (Y, X) if quer else (X, Y); u = u + (N.value(X, Y, 700, s + 1) * 22).astype(np.int64)                                                # Reihen, ganz leicht geschwungen
        i = 1 + _flecken(X, Y, s + 2, weite, .44, .60); r = u % reihe; h = N.hash2(X // 2, Y // 2, s + 3)
        i[r == 0] += 1; i[r == 1] -= 1; i[h < .14] += 1; i[h > .88] -= 1; i[(r > 2) & (N.hash2(X, Y // 4, s + 8) < .10)] += 1; i[(N.hash2(u // reihe, v // 14, s + 4) < .07) & (r > 0) & (r < reihe - 1)] -= 1
        g = u % gasse; m = ((g >= 40) & (g < 40 + 11)) | ((g >= 86) & (g < 86 + 11)); i = np.clip(i, 0, 3); i[m] = np.where((v // 5) % 2 == 0, spur, spur - 1)[m]   # Fahrgasse: zwei Reifenspuren
        c = _leiter(leiter, np.clip(i, 0, 4))
        if blume is not None:                                                                                                                          # Klatschmohn, Kornblumen am Rand und in Nestern
            w = N.hash2(X // 3, Y // 3, s + 5); z = (k.rand < 40 + N.value(X, Y, 80, s + 6) * 70) | (N.fbm(X, Y, 200, s + 7, 2) > .70)
            c[z & (w > .988)] = blume[0]; c[z & (w < .007)] = blume[1]
        c[k.rand < 3] = leiter[4]
        return c
    return f


def _verband(X, Y, s, bw, bh, leiter, spiel=.55):
    r = Y // bh; x = X + (r % 2) * (bw // 2); q = N.hash2(x // bw, r, s + 1); i = 1 + (q < .30) - (q > 1 - spiel * .5); h = N.hash2(X // 2, Y // 2, s + 2); i[h < .06] += 1
    a, b = x % bw, Y % bh; i[((a == 1) | (b == 1))] -= 1; i[(a == bw - 1) | (b == bh - 1)] += 1; i = np.clip(i, 0, 3); i[(a == 0) | (b == 0)] = 4
    return i


def _f_vorplatz(X, Y, s, k):
    i = _verband(X, Y, s, 40, 20, PLATZ); w = N.fbm(X, Y, 210, s + 3, 2); i[(w < .40) & (i < 4)] += 1; c = _leiter(PLATZ, np.clip(i, 0, 4))
    m = (w > .66) & (N.hash2(X // 2, Y // 2, s + 5) < .5); c[m] = (c[m] * .93).astype(np.uint8)                                                         # Rußfahnen der Fabrikstadt
    x, y = X - 280 * T, Y - 391 * T; ex = (np.abs(x) - 122) % 480; b = (ex < 7) | ((y - 120) % 480 < 7); kr = b & (((ex == 0) | (ex == 6)) | (((y - 120) % 480 == 0) | ((y - 120) % 480 == 6)))
    c[b] = _leiter(EISEN, 1 - (N.hash2(X // 4, Y // 4, s + 6) < .2))[b]; c[kr] = EISEN[2]; c[(N.hash2((X + Y) // 24, 0, s + 7) < .1) & b] = (128, 84, 58)
    c[k.rand < 5] = PLATZ[3]; c[k.rand < 2] = PLATZ[4]
    return c


def _f_gasse(X, Y, s, k):
    i = _verband(X, Y, s, 22, 14, GASSE, .7); w = N.fbm(X, Y, 120, s + 3, 2); i[(w < .42) & (i < 4)] += 1; i[(w > .60) & (i < 4)] -= 1; c = _leiter(GASSE, np.clip(i, 0, 4))
    q = k.rand; c[q < 9] = _leiter(PLATZ, 3 - (N.hash2(X // 9, Y // 9, s + 4) < .5))[q < 9]; c[(q >= 9) & (q < 11)] = GASSE[4]; return c


def _f_furt(X, Y, s, k):
    w = 5 * np.sin(X * 2 * np.pi / 64); q = (Y + w).astype(np.int64); r = q // 10; x = X + (N.hash2(r, 0, s + 5) * 12).astype(np.int64); a, b = x % 12, q % 10; z = N.hash2(x // 12, r, s + 1); i = 1 + (z < .34) - (z > .84) + (z < .06); v = N.fbm(X, Y, 190, s + 3, 2); i[v > .6] += 1; i[(a == 1) | (b == 1)] -= 1; i = np.clip(i, 0, 3); i[(a == 0) | (b == 0)] = 4
    return _leiter(FURT, i)                                                          # Granit in Wellenreihen


def _f_hof(X, Y, s, k):
    q = N.hash2(X // 128, Y // 128, s + 1); i = 1 + (q < .3) - (q > .82); h = N.hash2(X // 2, Y // 2, s + 2); i[h < .07] += 1; i[h > .95] -= 1; w = N.fbm(X, Y, 170, s + 3, 2); i[w > .64] += 1
    a, b = X % 128, Y % 128; i[(a == 1) | (b == 1)] -= 1; i = np.clip(i, 0, 3); i[(a == 0) | (b == 0)] = 4
    r = N.fbm(X, Y, 95, s + 4, 2); i[(np.abs(r - .5) < .003) & (N.value(X, Y, 100, s + 5) > .84)] = 4                                                # wenige kurze Risse
    c = _leiter(HOF, i); m = (N.fbm(X, Y, 46, s + 6, 2) > .76); c[m] = (c[m] * .86).astype(np.uint8); c[k.rand < 3] = HOF[3]; return c


def _f_schotterrasen(X, Y, s, k):
    a, b = X % 16, Y % 16; g = ((a < 5) & (b < 5)) | ((a >= 8) & (a < 13) & (b >= 8) & (b < 13)); h = N.hash2(X // 2, Y // 2, s + 1); i = 1 + (h < .2) + (h < .05); c = _leiter(HOF, i); c[g] = _leiter(SAUM, 1 + (h < .4))[g]; c[k.rand < 9] = STEIN[1]; c[k.rand < 2] = STEIN[3]; return c


for _n, _f, _a in (("rand_wiese", _f_wiese, "natur"), ("rand_saum", _f_saum, "natur"), ("rand_wald", _f_wald, "natur"), ("rand_strasse", _f_strasse, "hart"), ("rand_vorplatz", _f_vorplatz, "hart"), ("rand_gasse", _f_gasse, "hart"),
                   ("rand_furt", _f_furt, "hart"), ("rand_hof", _f_hof, "hart"), ("rand_schotterrasen", _f_schotterrasen, "hart"),
                   ("rand_weizen", _acker(WEIZEN, 15, blume=((206, 58, 40), (74, 104, 190))), "natur"), ("rand_raps", _acker(RAPS, 13, blume=((255, 250, 170), (120, 150, 60))), "natur"),
                   ("rand_acker", _acker(ACKER, 12, quer=False, weite=520), "natur"), ("rand_stoppel", _acker(STOPPEL, 18, gasse=230, spur=3), "natur")): G.neu(_n, _f, _a)
