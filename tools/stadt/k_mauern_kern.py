"""Kern der Festungs-Bausteine (gehört zu k_mauern.py): Hotel-Werkzeuge laden, Zeichenstück mit Schatten, Mauerwerk und Pflaster als Textur.
Alles in Pixeln: 32 je Feld, 16 je Meter in der Fläche, HM je Höhenmeter in der Ansicht (Fassaden sind gestaucht wie auf der Hotelkarte)."""
import importlib.util, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

HIER = pathlib.Path(__file__).resolve().parent
FELD, PPM, HM = 32, 16, 5.5
SCHATTEN = True          # False: ohne Schlagschatten zeichnen (fest() schaltet das kurz ab)


def _lade(name, ordner):
    spec = importlib.util.spec_from_file_location("_km_" + name, ordner / (name + ".py"))
    mod = importlib.util.module_from_spec(spec); sys.modules[spec.name] = mod; spec.loader.exec_module(mod)
    return mod


def _ibiza():
    """noise, pal, sprites der Hotelkarte unter eigenem Namen laden: tools/stadt/ bekommt gleichnamige Dateien (pal.py, frame.py), `import pal` wäre Glückssache."""
    ib = HIER.parent / "ibiza"
    n, p = _lade("noise", ib), _lade("pal", ib)
    alt = {k: sys.modules.get(k) for k in ("noise", "pal")}
    sys.modules["noise"], sys.modules["pal"] = n, p
    try:
        s = _lade("sprites", ib)
    finally:
        for k, v in alt.items():
            if v is None: sys.modules.pop(k, None)
            else: sys.modules[k] = v
    return n, p, s


N, P, SP = _ibiza()
F = _lade("pal_mauern", HIER)
INK = P.INK


def dunkel(c, f=0.75):
    return tuple(int(v * f) for v in c)


def hell(c, a=28):
    return tuple(min(255, v + a) for v in c)


def setze(ziel, spr, x, y):
    """spr mit Alpha auf ziel (RGBA) legen; was über den Rand ragt, fällt weg."""
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(ziel.width, x + spr.width), min(ziel.height, y + spr.height)
    if x1 <= x0 or y1 <= y0: return
    ziel.alpha_composite(spr, (x0, y0), (x0 - x, y0 - y, x1 - x, y1 - y))


def wurf(maske, laenge):
    """Schlagschatten einer Maske: nach rechts unten gezogen (2:1 wie buildings.shadows), ohne die Maske selbst."""
    out = np.zeros_like(maske)
    H, W = maske.shape
    for k in range(2, int(laenge) + 1, 2):
        dy = k // 2
        if dy >= H or k >= W: break
        out[dy:, k:] |= maske[:H - dy, :W - k]
    return out & ~maske


def poly_maske(w, h, pts):
    im = Image.new("L", (max(1, w), max(1, h)), 0)
    ImageDraw.Draw(im).polygon([(float(x), float(y)) for x, y in pts], fill=1)
    return np.asarray(im).astype(bool)


class Stueck:
    """Lokales Zeichenstück: base- und top-Ebene (RGBA) und Schattenmaske. (ox, oy) = linke obere Ecke relativ zum Anker.
    Zeichnen in Ankerkoordinaten über st.L(punkte); auf(base, top, x, y) legt es mit dem Anker auf (x, y)."""

    def __init__(self, x0, y0, x1, y1):
        self.ox, self.oy = int(math.floor(x0)), int(math.floor(y0))
        self.w, self.h = max(1, int(math.ceil(x1)) - self.ox), max(1, int(math.ceil(y1)) - self.oy)
        self.b = Image.new("RGBA", (self.w, self.h)); self.t = Image.new("RGBA", (self.w, self.h))
        self.s = np.zeros((self.h, self.w), bool)
        self._sch = None

    def L(self, pts):
        return [(x - self.ox, y - self.oy) for x, y in pts]

    def db(self): return ImageDraw.Draw(self.b)

    def dt(self): return ImageDraw.Draw(self.t)

    def wirf(self, laenge, ebene="b"):
        """Schatten aus dem bisher Gezeichneten (Alpha der Ebene) ableiten."""
        a = np.asarray(self.b if ebene == "b" else self.t)[..., 3] > 0
        if ebene == "bt": a = (np.asarray(self.b)[..., 3] > 0) | (np.asarray(self.t)[..., 3] > 0)
        self.s |= wurf(a, laenge)

    def oben_ab(self, y):
        """Alles oberhalb der Ankerzeile y aus base nach top schieben (ragt über begehbare Felder dahinter)."""
        k = int(y) - self.oy
        if k <= 0: return
        a = np.asarray(self.b).copy(); t = np.asarray(self.t).copy()
        ob = a[:k]; m = ob[..., 3] > 0
        t[:k][m] = ob[m]; ob[m] = 0
        self.b = Image.fromarray(a); self.t = Image.fromarray(t)

    def schatte(self, base, x, y):
        if not SCHATTEN or self._sch is False: return
        if self._sch is None:
            if not self.s.any():
                self._sch = False; return
            sch = np.zeros((self.h, self.w, 4), np.uint8); sch[self.s] = (*P.SHADOW, 87)
            self._sch = Image.fromarray(sch)
        setze(base, self._sch, int(math.floor(x)) + self.ox, int(math.floor(y)) + self.oy)

    def lege(self, base, top, x, y):
        x, y = int(math.floor(x)) + self.ox, int(math.floor(y)) + self.oy
        setze(base, self.b, x, y); setze(top, self.t, x, y)

    def auf(self, base, top, x, y):
        self.schatte(base, x, y); self.lege(base, top, x, y)

    def trifft(self, bild, x, y):
        x, y = int(math.floor(x)) + self.ox, int(math.floor(y)) + self.oy
        return x < bild.width and y < bild.height and x + self.w > 0 and y + self.h > 0


def gehrung(Pk, zu=False):
    """Je Punkt eines Linienzugs der Vektor, der ihn um 1 nach rechts der Laufrichtung versetzt (Gehrung an Ecken, begrenzt)."""
    e = np.diff(Pk, axis=0); L = np.hypot(e[:, 0], e[:, 1]); L[L == 0] = 1
    nr = np.stack([-e[:, 1] / L, e[:, 0] / L], 1)
    n = len(Pk); m = np.zeros((n, 2))
    for i in range(n):
        a = nr[i - 1] if i > 0 else (nr[-1] if zu else nr[0])
        b = nr[i] if i < n - 1 else (nr[0] if zu else nr[-1])
        m[i] = (a + b) / max(1 + float(a @ b), 0.35)
    return m


def lage(Pa, Pb, Qa, Qb, X, Y):
    """Lage eines Pixels im Viereck: s entlang Pa→Pb (0…1), t quer von der Kante Pa–Pb (0) zur Kante Qa–Qb (1)."""
    ex, ey = Pb[0] - Pa[0], Pb[1] - Pa[1]
    d0 = (Qa[0] - Pa[0], Qa[1] - Pa[1]); d1 = (Qb[0] - Pb[0], Qb[1] - Pb[1])
    qx, qy = X - Pa[0], Y - Pa[1]
    Dx, Dy = (d0[0] + d1[0]) / 2, (d0[1] + d1[1]) / 2
    for _ in range(2):
        den = ex * Dy - ey * Dx
        den = np.where(np.abs(den) < 1e-3, 1e-3, den)
        s = np.clip((qx * Dy - qy * Dx) / den, 0, 1); t = np.clip((ex * qy - ey * qx) / den, 0, 1)
        Dx = d0[0] + s * (d1[0] - d0[0]); Dy = d0[1] + s * (d1[1] - d0[1])
    return s, t


# ---------- Texturen ----------
RAMPEN = {
    "festung": np.array([F.SS0, F.SS1, F.SS2, F.SS3, F.SS4, F.SS5, F.SS6], np.uint8),
    "alt": np.array([F.AM0, F.AM1, F.AM2, F.AM3, F.AM4, F.AM5, F.AM6], np.uint8),
    "kalk": np.array([F.KA0, F.KA1, F.KA2, F.KA3, F.KA4, F.KA5, F.KA6], np.uint8),
}
BODEN = np.array([F.BO0, F.BO1, F.BO2, F.BO3, F.BO4], np.uint8)
KOPF = np.array([F.KS0, F.KS1, F.KS2, F.KS3], np.uint8)


def _i(a):
    return np.floor(a).astype(np.int64)


def mauerwerk(U, V, seed=0, textur="quader"):
    """Tonstufe je Pixel (0 hell … 6 dunkel, Grundton 2). U entlang der Mauer, V von der Oberkante nach unten (Pixel)."""
    Ui, Vi = _i(U), _i(V)
    if textur == "bruch":
        d1, d2, ox, oy, idv = N.cells(Ui, Vi, 8, seed + 5)
        ix = 2 - (idv > 0.72).astype(np.int64) + (idv < 0.24)
        ix = np.where(d2 - d1 < 1.4, 4, ix)
        ix = ix - ((ox + oy < -3.2) & (d2 - d1 >= 1.4))
    elif textur == "putz":
        v = N.fbm(Ui, Vi, 34, seed + 5)
        ix = 2 - (v > 0.55).astype(np.int64) + (v < 0.3)
    else:
        ch = 5
        row = Vi // ch
        Lr = 9 + _i(N.hash2(row, 0, seed + 1) * 7)
        xo = Ui + _i(N.hash2(row, 1, seed + 2) * 40)
        col = xo // Lr
        tint = N.hash2(col, row, seed + 3); fu = N.hash2(col, row, seed + 4)
        ix = 2 - (tint > 0.76).astype(np.int64) + (tint < 0.17)
        ix = ix + ((Vi % ch == 0) & (fu < 0.72)) + ((xo % Lr == 0) & (fu > 0.34))
    v3 = N.fbm(col * 12, row * ch, 70, seed + 6) if textur == "quader" else N.fbm(Ui, Vi, 70, seed + 6)      # ganze Steine heller oder dunkler
    h1 = N.hash2(Ui, Vi, seed + 7)
    return ix - (v3 > 0.64) + (v3 < 0.33) + (h1 < 0.02) - (h1 > 0.988)


def wand_rgb(U, V, H, seed=0, ton=0, art="festung", textur="quader", kordon=0, flecken=True):
    """Farbe einer Mauerfläche. H = Wandhöhe am Pixel (Zahl oder Feld), kordon = Höhe der senkrechten Brüstungszone über dem Gesims (0 = ohne)."""
    rampe = RAMPEN[art]
    Ui, Vi = _i(U), _i(V)
    ix = mauerwerk(U, V, seed, textur) + ton
    moos = np.zeros(ix.shape, bool)
    if flecken:
        sc = Ui // 3
        lauf = (N.hash2(sc, 0, seed + 8) < 0.085) & (V > kordon + 3) & (V < kordon + 3 + N.hash2(sc, 1, seed + 9) * 0.75 * H)
        ix = ix + lauf
        rand = 3 + N.fbm(Ui, Ui * 0, 26, seed + 10, 2) * 15
        fuss = (H - V) < rand
        ix = ix + (fuss & (N.hash2(Ui, Vi, seed + 11) < 0.55))
        moos = fuss & (N.hash2(Ui // 2, Vi // 2, seed + 12) < 0.22) & ((H - V) < rand * 0.7)
        ix = ix + ((V > 0.7 * H) & ((Ui + Vi) % 2 == 0) & (N.fbm(Ui, Vi, 50, seed + 13) > 0.5))
    if kordon:
        ix = np.where(V < kordon, ix - (N.hash2(Ui, Vi, seed + 14) < 0.5), ix)
        ix = np.where((V >= kordon) & (V < kordon + 1), 0, ix)
        ix = np.where((V >= kordon + 1) & (V < kordon + 2), 1, ix)
        ix = np.where((V >= kordon + 2) & (V < kordon + 3), 5, ix)
        ix = np.where((V >= kordon + 3) & (V < kordon + 5) & ((Ui + Vi) % 2 == 0), ix + 1, ix)
    rgb = rampe[np.clip(ix, 0, 6)]
    if textur == "putz":                                               # abgeplatzter Putz zeigt den Bruchstein darunter
        ab = N.fbm(Ui, Vi, 20, seed + 16) < 0.2
        d1, d2, ox, oy, idv = N.cells(Ui, Vi, 7, seed + 15)
        rgb[ab] = F.SS2; rgb[ab & (idv > 0.6)] = F.SS1; rgb[ab & (d2 - d1 < 1.3)] = F.SS4
        rgb[ab & ~(N.fbm(Ui, Vi + 1, 20, seed + 16) < 0.2)] = rampe[4]   # Schattenkante des Putzes
    if art != "kalk": rgb[moos] = F.MOOS1
    else: rgb[moos] = F.KA5
    return rgb


def pflaster_rgb(X, Y, seed=0):
    """Sandsteinplatten der Mauerkrone: große Platten im Verband, abgetreten, Gras in den Fugen."""
    Xi, Yi = _i(X), _i(Y)
    row = Yi // 12
    xo = Xi + _i(N.hash2(row, 0, seed + 21) * 24); col = xo // 20
    tint = N.hash2(col, row, seed + 22)
    ix = 1 + (tint < 0.2).astype(np.int64) - (tint > 0.74)
    fuge = (Yi % 12 == 0) | (xo % 20 == 0)
    v3 = N.fbm(col * 20, row * 12, 90, seed + 23)                     # ganze Platten heller oder dunkler
    ix = ix - (v3 > 0.66) + (v3 < 0.3)
    ix = np.where(fuge, 3, ix)
    h1 = N.hash2(Xi, Yi, seed + 24)
    ix = np.where(h1 < 0.012, 3, ix)
    rgb = BODEN[np.clip(ix, 0, 4)]
    rgb[fuge & (h1 > 0.9) & (v3 < 0.42)] = F.MOOS0
    return rgb


def kopfstein_rgb(U, V, seed=0, rippe=0):
    """Kopfstein der Rampe: kleine Steine im Verband; rippe = Abstand der Querrippen in Pixeln (0 = ohne)."""
    Ui, Vi = _i(U), _i(V)
    row = Vi // 5
    xo = Ui + (row % 2) * 3; col = xo // 7
    tint = N.hash2(col, row, seed + 31)
    ix = 1 + (tint < 0.22).astype(np.int64) - (tint > 0.72)
    ix = np.where((Vi % 5 == 0) | (xo % 7 == 0), 2, ix)
    ix = ix + (N.fbm(col * 7, row * 5, 60, seed + 32) < 0.27)        # ganze Steine dunkler, keine Wolken
    if rippe:
        ix = np.where(Vi % rippe == 0, 0, ix); ix = np.where(Vi % rippe == 1, 3, ix)
    return KOPF[np.clip(ix, 0, 3)]


def gras_rgb(X, Y, seed=0, graben=False):
    """Trockene Böschung: Gras und Erde, Steine, einzelne Büschel."""
    Xi, Yi = _i(X), _i(Y)
    v3 = N.fbm(Xi, Yi, 80, seed + 41); h1 = N.hash2(Xi, Yi, seed + 42); h2 = N.hash2(Xi, Yi // 2, seed + 43)
    rgb = np.empty(Xi.shape + (3,), np.uint8)
    rgb[:] = F.BG2 if graben else F.BG1
    rgb[v3 > 0.6] = F.BG1 if graben else F.BG0
    rgb[v3 < 0.34] = F.ER1
    rgb[(v3 < 0.34) & (h1 < 0.1)] = F.ER2
    rgb[(v3 >= 0.34) & (h2 < 0.07)] = F.BG3
    rgb[(v3 >= 0.34) & (h2 > 0.955)] = F.BG0
    rgb[N.hash2(Xi // 3, Yi // 3, seed + 44) < 0.025] = F.BG4
    st = N.hash2(Xi // 2, Yi // 2, seed + 45)
    rgb[st > 0.992] = F.BO1
    return rgb


def fuelle(base, maske, rgb_fn, ursprung=(0, 0)):
    """Maske (bool, Bildgröße) mit einer Textur füllen. ursprung = Weltpixel der linken oberen Bildecke (für nahtlose Kacheln)."""
    ys, xs = np.nonzero(maske)
    if not len(ys): return
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    Y, X = np.mgrid[y0:y1, x0:x1]
    rgb = rgb_fn(X + ursprung[0], Y + ursprung[1])
    m = maske[y0:y1, x0:x1]
    a = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); a[m, :3] = rgb[m]; a[m, 3] = 255
    setze(base, Image.fromarray(a), int(x0), int(y0))


def busch(d_im, x, y, var, R, flower=None):
    """Busch der Hotelkarte (sprites.bush) mit der Mitte auf (x, y) ins Bild setzen."""
    spr, ax, ay = SP.bush(int(var), int(R), flower)
    setze(d_im, spr, int(round(x - ax)), int(round(y - ay)))


def krone(d_im, x, y, var, R, kind="olive"):
    spr, ax, ay = SP.crown(int(var), int(R), kind)
    setze(d_im, spr, int(round(x - ax)), int(round(y - ay)))


def umriss(im, farbe=None):
    return SP.outline(im, farbe or INK)


_FONT = None


def text(d, x, y, s, farbe=(30, 42, 34)):
    """Beschriftung der Musterbögen (nicht für die Karte)."""
    global _FONT
    if _FONT is None:
        try: _FONT = ImageFont.truetype("arial.ttf", 13)
        except OSError: _FONT = ImageFont.load_default()
    d.text((x, y), s, fill=farbe, font=_FONT)
