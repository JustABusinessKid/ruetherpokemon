"""Park-Bausteine „Böden“: Füller für den Freizeitpark, eingehängt in tools/stadt/k_boden.py (dieselbe Schnittstelle, dieselbe Palette,
Pixelkunst ohne Weichzeichner). Nach `import k_grund` kennt k_boden.fuelle / k_boden.boden auch diese Klassen; Übergänge (Bordstein,
Kaikante, Grasnarbe, Naturufer) malt k_boden wie in der Stadt.

    schnee          Schneefläche (Natur, weicher Rand): Verwehungen, Glitzern, bläuliche Mulden
    schneeweg       festgetretener Schnee über Bohlen: Trittspuren, Bohlen schauen in der Mitte durch
    schneeplatz     Platz im Schnee: geräumte Holzbohlen mit Schneerändern
    steg, steg_h    Holzbohlen (Brücken, Stege): steg für Stege, die im Bild senkrecht laufen (Bohlen waagerecht), steg_h für waagerechte
    acker, korn, raps, stoppel, wiese     Felder: Furchen und Saatreihen in großen Schlägen (Natur)
    rasen           gemähte und wilde Wiese am Park (Natur), heller und trockener als gruen
    waldboden       dunkler Boden unter dichtem Gehölz (Natur)
    russ            Kopfstein der Fabrikstadt: wie gasse, dunkler und rußig
    backsteinplatz  Platz der Fabrikstadt: Klinker im Verband mit Eisenbändern
    lehm            gestampfter Lehmweg im Dschungel mit Steinen (Natur)
    tempelplatten   große, bemooste Steinplatten (Tempelplatz, Ruinen)
    beton           helle Betonplatten mit Fugen (Betriebshof, Vorplatz der Technik)
    schotter        Schotterbett (unter Schienen am Boden)
    kanal           Wasser der Kanäle: wie wasser, überall gleich tief und dunkler (enge Rinnen zwischen Hauswänden)

Eigene Füller der Maler: KG_.FUELLER_NEU["name"] = (funktion(X, Y, seed, k) -> Farben [n, 3], "hart" | "natur" | "nass") vor dem ersten Zeichnen
eintragen (oder k_grund.neu(name, funktion, art)). X, Y sind Weltpixel der Fläche (1-D), k wie in k_boden (k.rand = Pixel bis zum Rand).
getoent(name, farbe, anteil, dunkel=1.0) macht aus einem vorhandenen Füller einen getönten."""
import pathlib, sys
import numpy as np

_H = pathlib.Path(__file__).resolve().parent
for _p in (str(_H.parent / "stadt"),):
    if _p not in sys.path: sys.path.append(_p)
import k_boden as KB                      # noqa: E402

N, P, B = KB.N, KB.P, KB.B
_leiter = KB._leiter


def _l(*farben):
    return [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in farben]


SCHNEE = _l("FFFFFF", "F1F6FB", "DCE7F1", "C2D2E2", "A3B7CD", "8399B3")
BOHLE = _l("C9A77A", "B08D62", "93724C", "755839", "55402A")
ACKER = _l("B08A5E", "9A744B", "83603C", "6B4D30", "523A25")
KORN = _l("F0DC8C", "E4C96A", "D2B250", "B4953E", "8E7430")
RAPS = _l("FFF07A", "F4DC4C", "E2C432", "BFA428", "8C8A30")
WIESE = _l("B4D46E", "98C257", "7CAB45", "629238", "4B772E")
WALD = _l("4C6B36", "3C5A2E", "2F4A28", "253B22", "1C2D1B")
KLINKER = _l("B4664C", "9C5240", "854435", "6C362B", "4E2820")
EISEN = _l("6C7074", "4A4E52", "2E3134")
LEHM = _l("DDB98A", "CCA474", "B58C5E", "977249", "755737")
STEINGRAU = _l("CFCBBB", "B9B4A2", "A09B88", "84806F", "66624F")
BETON = _l("E4E2DA", "D6D3C9", "C4C1B6", "A9A69B", "8A877E")
SCHOTTER = _l("B5B0A4", "9C978B", "827D72", "67635A", "4D4A43")


def _f_schnee(X, Y, s, k):
    v = N.fbm(X, Y, 96, s + 301); chk = (X + Y) % 2 == 0
    i = np.ones(X.shape, np.int64)
    i[(v > 0.58) | ((v > 0.56) & chk)] = 0
    i[(v < 0.38) | ((v < 0.40) & chk)] = 2
    i[(v < 0.30) | ((v < 0.32) & chk)] = 3
    wy = Y + (N.value(X, Y, 70, s + 302) * 18).astype(np.int64)                # Verwehungen: lange, flache Bögen
    i[(wy % 13 == 0) & (N.hash2(X // 26, wy // 13, s + 303) < 0.35)] += 1
    i[(wy % 13 == 1) & (N.hash2(X // 26, wy // 13, s + 303) < 0.35)] -= 1
    h = N.hash2(X, Y, s + 304)
    c = _leiter(SCHNEE, np.clip(i, 0, 4))
    c[h < 0.004] = SCHNEE[0]; c[h > 0.997] = SCHNEE[3]
    return c


def _bohlen(X, Y, s, quer=True, breit=9):
    """Holzbohlen: (Farbindex, Fuge?)"""
    u, v = (X, Y) if quer else (Y, X)
    reihe = v // breit; stoss = (u + (N.hash2(reihe, 0, s + 311) * 160).astype(np.int64)) // 80
    i = 1 + (N.hash2(stoss, reihe, s + 312) * 2.6).astype(np.int64)
    i[N.hash2(u // 3, v, s + 313) < 0.10] -= 1                                 # Maserung längs
    fuge = (v % breit == 0) | ((u + (N.hash2(reihe, 0, s + 311) * 160).astype(np.int64)) % 80 == 0)
    return np.clip(i, 0, 3), fuge


def _steg(quer):
    def f(X, Y, s, k):
        i, fuge = _bohlen(X, Y, s, quer=quer)
        c = _leiter(BOHLE, i); c[fuge] = BOHLE[4]
        c[(N.hash2(X // 2, Y // 2, s + 314) < 0.01) & ~fuge] = BOHLE[4]        # Nagelköpfe
        return c
    return f


def _f_schneeweg(X, Y, s, k):
    i, fuge = _bohlen(X, Y, s, quer=True, breit=10)
    holz = _leiter(BOHLE, np.clip(i + 1, 0, 4)); holz[fuge] = BOHLE[4]
    v = N.fbm(X, Y, 40, s + 321) + (N.hash2(X // 2, Y // 2, s + 322) - 0.5) * 0.25
    frei = (v > 0.60) & (k.rand > 14)                                           # in der Wegmitte ist der Schnee weggetreten
    j = 1 + (N.hash2(X // 3, Y // 3, s + 323) * 2.2).astype(np.int64)
    j[(N.hash2(X // 5, Y // 4, s + 324) < 0.08)] = 3                           # Trittspuren
    c = _leiter(SCHNEE, np.clip(j, 0, 4))
    c[frei] = holz[frei]
    saum = (v > 0.56) & ~frei & (k.rand > 14)
    c[saum] = SCHNEE[4]
    return c


def _f_schneeplatz(X, Y, s, k):
    i, fuge = _bohlen(X, Y, s, quer=True, breit=11)
    c = _leiter(BOHLE, i); c[fuge] = BOHLE[4]
    v = N.fbm(X, Y, 54, s + 331)
    weiss = (v < 0.40) | (k.rand < 9 + N.value(X, Y, 22, s + 332) * 14)         # Schnee in den Ecken und am Rand zusammengeschoben
    c[weiss] = _leiter(SCHNEE, 1 + (N.hash2(X // 3, Y // 3, s + 333) * 2.2).astype(np.int64))[weiss]
    c[(v >= 0.40) & (v < 0.42) & ~weiss] = SCHNEE[4]
    return c


def _feld(leiter, reihe=7, winkel=(1, 0)):
    def f(X, Y, s, k):
        d1, d2, ox, oy, idv = N.cells(X, Y, 520, s + 341)                       # Schläge: jeder mit eigener Richtung und eigenem Ton
        ri = (idv * 4).astype(np.int64) % 4
        u = np.where(ri == 0, Y, np.where(ri == 1, X, np.where(ri == 2, X + Y, X - Y))) + winkel[1]
        i = 1 + ((u // reihe) % 2) + (idv > 0.5)
        i[N.hash2(X // 3, Y // 3, s + 342) < 0.12] -= 1
        i[N.fbm(X, Y, 130, s + 343) > 0.62] += 1
        c = _leiter(leiter, np.clip(i, 0, 4))
        c[(d2 - d1) < 5] = leiter[4]                                           # Feldrain zwischen den Schlägen
        return c
    return f


def _f_waldboden(X, Y, s, k):
    v = N.fbm(X, Y, 44, s + 351)
    i = 2 + (v > 0.56).astype(np.int64) - (v < 0.40) + (N.hash2(X // 2, Y // 2, s + 352) < 0.16)
    c = _leiter(WALD, np.clip(i, 0, 4))
    c[N.hash2(X // 3, Y // 2, s + 353) < 0.02] = B.LAUB[2]
    return c


def getoent(name, farbe, anteil, dunkel=1.0):
    """Ein vorhandener Füller, zur Farbe hin getönt und abgedunkelt (gleiche Zeichnung, andere Stimmung)"""
    f = np.array(farbe, np.float32)
    def fn(X, Y, s, k):
        c = KB.FUELLER[name](X, Y, s, k).astype(np.float32)
        return np.clip((c * (1 - anteil) + f * anteil) * dunkel, 0, 255).astype(np.uint8)
    return fn


def _f_backsteinplatz(X, Y, s, k):
    reihe = Y // 8; u = X + (reihe % 2) * 9
    i = 1 + (N.hash2(u // 18, reihe, s + 361) * 2.7).astype(np.int64)
    c = _leiter(KLINKER, np.clip(i, 0, 3))
    c[(Y % 8 == 0) | (u % 18 == 0)] = KLINKER[4]
    band = ((X % 192 < 6) | (Y % 192 < 6))                                      # Eisenbänder alle sechs Felder
    c[band] = EISEN[1]; c[band & ((X % 192 == 0) | (Y % 192 == 0))] = EISEN[0]; c[band & ((X % 192 == 5) | (Y % 192 == 5))] = EISEN[2]
    c[N.fbm(X, Y, 60, s + 362) > 0.70] = (c[N.fbm(X, Y, 60, s + 362) > 0.70] * 0.82).astype(np.uint8)       # Rußfahnen
    return c


def _f_lehm(X, Y, s, k):
    v = N.fbm(X, Y, 50, s + 371)
    i = 1 + (v < 0.33).astype(np.int64) - (v > 0.60)
    i[N.hash2(X // 2, Y // 2, s + 372) < 0.07] += 1
    c = _leiter(LEHM, np.clip(i, 0, 4))
    d1, d2, ox, oy, idv = N.cells(X, Y, 34, s + 373)                            # eingetretene Steine
    st = (d1 < 2.5 + idv * 5) & (idv > 0.55)
    c[st] = STEINGRAU[1]; c[st & (ox + oy > 1.5)] = STEINGRAU[3]; c[st & (ox + oy < -2.5)] = STEINGRAU[0]
    c[(k.rand < 4) & (N.hash2(X // 2, Y // 2, s + 374) < 0.5)] = WIESE[3]        # Gras wächst vom Rand herein
    return c


def _f_tempelplatten(X, Y, s, k):
    d1, d2, ox, oy, idv = N.cells(X, Y, 46, s + 381)
    i = 1 + (idv * 2.4).astype(np.int64)
    i[N.hash2(X // 2, Y // 2, s + 382) < 0.08] += 1
    c = _leiter(STEINGRAU, np.clip(i, 0, 3))
    fuge = (d2 - d1) < 2.2
    c[fuge] = STEINGRAU[4]
    c[fuge & (N.hash2(X // 3, Y // 3, s + 383) < 0.55)] = B.MOOS[2]
    c[(N.fbm(X, Y, 38, s + 384) > 0.68) & ~fuge & ((X + Y) % 2 == 0)] = B.MOOS[1]
    return c


def _f_beton(X, Y, s, k):
    i = 1 + (N.hash2(X // 96, Y // 96, s + 391) * 1.6).astype(np.int64)
    i[N.hash2(X // 2, Y // 2, s + 392) < 0.05] += 1
    c = _leiter(BETON, np.clip(i, 0, 3))
    c[(X % 96 == 0) | (Y % 96 == 0)] = BETON[4]; c[(X % 96 == 1) | (Y % 96 == 1)] = BETON[0]
    c[N.fbm(X, Y, 70, s + 393) > 0.70] = BETON[3]
    return c


def _f_schotter(X, Y, s, k):
    i = (N.hash2(X // 2, Y // 2, s + 401) * 4.2).astype(np.int64)
    i[N.hash2(X // 3, Y // 3, s + 402) < 0.18] = 4
    return _leiter(SCHOTTER, np.clip(i, 0, 4))


def _f_kanal(X, Y, s, k):
    i = np.full(X.shape, 5, np.int64)
    i[N.fbm(X, Y, 90, s + 411) > 0.6] = 6
    sch = k.schatten
    KB._wellen(X, Y, s, i, sch)
    i[sch] += 1
    return _leiter(B.HAFEN, np.clip(i, 3, 7))


FUELLER_NEU = {
    "schnee": (_f_schnee, "natur"), "schneeweg": (_f_schneeweg, "natur"), "schneeplatz": (_f_schneeplatz, "natur"), "steg": (_steg(True), "hart"), "steg_h": (_steg(False), "hart"),
    "acker": (_feld(ACKER, 7), "natur"), "korn": (_feld(KORN, 5), "natur"), "raps": (_feld(RAPS, 6), "natur"), "stoppel": (_feld([KORN[1], KORN[2], ACKER[0], KORN[3], ACKER[2]], 9), "natur"),
    "wiese": (_feld(WIESE, 11), "natur"), "waldboden": (_f_waldboden, "natur"),
    "russ": (getoent("gasse", (43, 45, 47), 0.30, 0.92), "hart"), "backsteinplatz": (_f_backsteinplatz, "hart"),
    "lehm": (_f_lehm, "natur"), "tempelplatten": (_f_tempelplatten, "hart"), "beton": (_f_beton, "hart"), "schotter": (_f_schotter, "hart"),
    "kanal": (_f_kanal, "nass"), "rasen": (getoent("gruen", (184, 206, 118), 0.38, 0.97), "natur"),
}


def neu(name, fn, art="hart"):
    """Einen Füller eintragen: art = hart (gerade Kanten, Kaikante am Wasser) | natur (weicher Rand, Naturufer) | nass (Wasser)"""
    KB.FUELLER[name] = fn
    (KB.HART if art == "hart" else KB.NATUR if art == "natur" else KB.NASS).add(name)


for _n, (_f, _a) in FUELLER_NEU.items(): neu(_n, _f, _a)
