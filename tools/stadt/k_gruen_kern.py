"""Kern der Bausteine von k_gruen.py: Zeichenblatt je Baustein, Zwischenspeicher, Einsetzen mit sauberem Rand, Schatten.
Jeder Baustein zeichnet einmal auf ein kleines Blatt (base, top, Schatten) um seinen Bodenpunkt und wird dann eingesetzt:
gleicher Aufruf, gleiches Bild, auch wenn er über den Bildrand ragt oder in zwei Fenstern liegt."""
import functools, importlib, math, pathlib, sys, warnings, zlib
import numpy as np
from PIL import Image, ImageDraw

HIER = pathlib.Path(__file__).resolve().parent
if str(HIER) not in sys.path: sys.path.append(str(HIER))


def _ibiza(*namen):
    """Module der Hotelkarte laden, auch wenn in tools/stadt gleichnamige Dateien liegen (pal.py, frame.py …): eigene Exemplare, sys.modules bleibt wie vorher."""
    alt = {n: sys.modules.pop(n, None) for n in ("noise", "pal", "sprites")}
    sys.path.insert(0, str(HIER.parent / "ibiza"))
    try:
        return [importlib.import_module(n) for n in namen]
    finally:
        sys.path.remove(str(HIER.parent / "ibiza"))
        for n, m in alt.items():
            sys.modules.pop(n, None)
            if m is not None: sys.modules[n] = m


warnings.filterwarnings("ignore", message=".*mode.*deprecated.*", category=DeprecationWarning)      # Image.fromarray(…, "RGBA") in sprites.py
N, P, SP = _ibiza("noise", "pal", "sprites")
import pal_gruen as G  # noqa: E402

INK = P.INK
SCHATTEN = np.array(P.SHADOW, np.float32)
rot = SP.rot_poly
rand = SP.outline


def dunkel(c, f=0.75): return tuple(int(v * f) for v in c[:3])
def hell(c, a=28): return tuple(min(255, v + a) for v in c[:3])
def mix(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))
def grad(g): return math.radians(g)


class Stift:
    """ImageDraw, das leere Formen (x1 < x0) überspringt, statt zu scheitern: Bausteine rechnen mit Zufallsmaßen."""

    def __init__(self, im): self.d = ImageDraw.Draw(im)
    def __getattr__(self, n): return getattr(self.d, n)

    def ellipse(self, bx, **k):
        if bx[2] >= bx[0] and bx[3] >= bx[1]: self.d.ellipse(bx, **k)

    def rectangle(self, bx, **k):
        if bx[2] >= bx[0] and bx[3] >= bx[1]: self.d.rectangle(bx, **k)


def neu(w, h):
    im = Image.new("RGBA", (int(w), int(h)), (0, 0, 0, 0))
    return im, Stift(im)


def umfaerben(im, tafel):
    """Palettenfarben eines Sprites tauschen: {alt: neu} (RGB)."""
    a = np.asarray(im).copy()
    rgb = a[..., :3].copy()
    for alt, nu in tafel.items():
        a[(rgb[..., 0] == alt[0]) & (rgb[..., 1] == alt[1]) & (rgb[..., 2] == alt[2]), :3] = nu
    return Image.fromarray(a)


def einsetzen(dst, spr, x, y):
    """RGBA-Bild mit Alpha einsetzen, auch teilweise oder ganz außerhalb."""
    x, y = int(x), int(y)
    w, h = dst.size
    sx0, sy0 = max(0, -x), max(0, -y)
    sx1, sy1 = min(spr.width, w - x), min(spr.height, h - y)
    if sx1 <= sx0 or sy1 <= sy0: return
    dst.alpha_composite(spr.crop((sx0, sy0, sx1, sy1)) if (sx0, sy0, sx1, sy1) != (0, 0, spr.width, spr.height) else spr, (x + sx0, y + sy0))


class Z:
    """Zeichenblatt eines Bausteins. (x, y) = Bodenpunkt. b, t, s = Zeichner für base, top und Schattenmaske (fill=255)."""

    def __init__(self, ext):
        l, o, r, u = (int(v) for v in (ext if isinstance(ext, tuple) else (ext,) * 4))
        self.x, self.y, self.w, self.h = l, o, l + r, o + u
        self.base, self.b = neu(self.w, self.h)
        self.top, self.t = neu(self.w, self.h)
        self.sh = Image.new("L", (self.w, self.h), 0); self.s = Stift(self.sh)

    def bild(self, spr, x, y, ebene="base"):
        einsetzen(self.top if ebene == "top" else self.base, spr, x, y)

    def lage(self, ebene):
        return (self.top, self.t) if ebene == "top" else (self.base, self.b)

    def auf(self, name, dx, dy, rng, **wahl):
        """Einen anderen Baustein auf dieses Blatt zeichnen, Bodenpunkt um (dx, dy) versetzt."""
        x, y = self.x, self.y
        self.x, self.y = int(round(x + dx)), int(round(y + dy))
        try: ARTEN[name]["fn"](self, rng, **wahl)
        finally: self.x, self.y = x, y

    def fertig(self):
        out = []
        for im in (self.base, self.top, self.sh):
            bb = im.getbbox()
            out.append(None if bb is None else (im.crop(bb), bb[0] - self.x, bb[1] - self.y))
        return tuple(out)


ARTEN = {}     # Name -> dict(fn, r, text, feld, frei, ebene, var, gruppe, boden)


def baustein(name, r=64, text="", feld=(1, 1), frei=False, ebene="base", var=None, gruppe="", boden=None, bsp=None):
    """Trägt eine Zeichenfunktion fn(z, rng, **wahl) ein. r: Rand des Blatts um den Bodenpunkt (Zahl, (links, oben, rechts, unten) oder fn(wahl)).
    feld: Grundfläche in Feldern, frei: bleibt begehbar, ebene: wohin der Hauptteil kommt, var: {Wahl: [Werte]} für Katalog und Musterbogen."""
    def deco(fn):
        ARTEN[name] = dict(fn=fn, r=r, text=text, feld=feld, frei=frei, ebene=ebene, var=var or {}, gruppe=gruppe, boden=boden, bsp=bsp or {})
        return fn
    return deco


def _fest(v):
    if isinstance(v, (list, tuple)): return tuple(_fest(e) for e in v)
    if isinstance(v, np.generic): return v.item()
    return v


@functools.lru_cache(maxsize=6000)
def _blatt(name, seed, wahl):
    a = ARTEN[name]; w = dict(wahl)
    z = Z(a["r"](w) if callable(a["r"]) else a["r"])
    a["fn"](z, N.rnd(zlib.crc32(name.encode()) % 100003 + seed * 7919), **w)
    return z.fertig()


def blatt(name, seed=0, **wahl):
    """(base, top, schatten): je None oder (Bild, dx, dy) relativ zum Bodenpunkt. Zum Messen und für den Musterbogen."""
    return _blatt(name, int(seed), tuple(sorted((k, _fest(v)) for k, v in wahl.items())))


def schattiere(base, maske):
    """Schattenmaske (bool oder uint8, Bildgröße) einmal auf base legen: derselbe Ton wie tools/ibiza/render.shade."""
    _dunkel(base, np.asarray(maske) > 0, 0, 0)


def _dunkel(base, m, x0, y0):
    box = (x0, y0, x0 + m.shape[1], y0 + m.shape[0])
    a = np.array(base.crop(box))
    voll = m & (a[..., 3] > 0); leer = m & (a[..., 3] == 0)
    a[..., :3][voll] = (a[..., :3][voll] * 0.66 + SCHATTEN * 0.34).astype(np.uint8)
    a[leer] = (*P.SHADOW, 87)
    base.paste(Image.fromarray(a), box)


def schatten_neu(base):
    """Merkzettel vergessen, wo base schon beschattet ist (nach dem Übermalen des Bodens aufrufen)."""
    if hasattr(base, "_kg_sh"): del base._kg_sh


def _schatten(base, spr, x, y, modus):
    im, dx, dy = spr
    x0, y0 = x + dx, y + dy
    W, H = base.size
    cx0, cy0, cx1, cy1 = max(0, x0), max(0, y0), min(W, x0 + im.width), min(H, y0 + im.height)
    if cx1 <= cx0 or cy1 <= cy0: return
    m = np.asarray(im)[cy0 - y0:cy1 - y0, cx0 - x0:cx1 - x0] > 0
    if isinstance(modus, np.ndarray):
        modus[cy0:cy1, cx0:cx1] |= m.astype(modus.dtype)
        return
    reg = getattr(base, "_kg_sh", None)      # wo schon Schatten liegt: Schatten überlagern sich nicht doppelt
    if reg is None or reg.shape != (H, W):
        reg = np.zeros((H, W), bool); base._kg_sh = reg
    frisch = m & ~reg[cy0:cy1, cx0:cx1]
    reg[cy0:cy1, cx0:cx1] |= m
    if frisch.any(): _dunkel(base, frisch, cx0, cy0)


def setze(base, top, x, y, name, seed=0, schatten=True, **wahl):
    """Baustein `name` mit Bodenpunkt (x, y) einsetzen. schatten: True = sofort auf base, False = keiner, numpy-Feld = dort sammeln."""
    if base.mode != "RGBA" or top.mode != "RGBA": raise ValueError("base und top müssen RGBA-Bilder sein")
    x, y = int(round(x)), int(round(y))
    b, t, s = blatt(name, seed, **wahl)
    if s is not None and schatten is not False: _schatten(base, s, x, y, schatten)
    if b is not None: einsetzen(base, b[0], x + b[1], y + b[2])
    if t is not None: einsetzen(top, t[0], x + t[1], y + t[2])


# ---------- kleine Zeichenhilfen ----------
def kasten(d, x0, y0, x1, y1, col, rand=INK, licht=True):
    """Rechteck mit Lichtkante oben links und Schattenkante unten rechts."""
    d.rectangle([x0, y0, x1, y1], fill=col, outline=rand)
    if licht and x1 - x0 > 3 and y1 - y0 > 3:
        d.line([(x0 + 1, y0 + 1), (x1 - 1, y0 + 1)], fill=hell(col, 22)); d.line([(x0 + 1, y0 + 1), (x0 + 1, y1 - 1)], fill=hell(col, 22))
        d.line([(x1 - 1, y0 + 2), (x1 - 1, y1 - 1)], fill=dunkel(col, 0.84)); d.line([(x0 + 2, y1 - 1), (x1 - 1, y1 - 1)], fill=dunkel(col, 0.84))


def rechteck(d, x, y, ang, a0, b0, a1, b1, **k):
    d.polygon(rot([(a0, b0), (a1, b0), (a1, b1), (a0, b1)], ang, x, y), **k)


def scheibe(d, x, y, r, col, rand=INK, glanz=True):
    d.ellipse([x - r, y - r, x + r, y + r], fill=col, outline=rand)
    if glanz and r >= 3: d.ellipse([x - r + 2, y - r + 2, x + r * 0.2, y + r * 0.2], fill=hell(col, 18))


def haenge(p0, p1, sack, n=None):
    """Punkte einer durchhängenden Leine von p0 nach p1 (Durchhang sack Pixel nach unten)."""
    L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
    n = n or max(2, int(L / 3))
    return [(p0[0] + (p1[0] - p0[0]) * i / n, p0[1] + (p1[1] - p0[1]) * i / n + sack * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]


def spann(zu, rand=40, oben=None, unten=None):
    """Blattgröße für Bausteine, die von (0, 0) nach zu=(dx, dy) spannen."""
    dx, dy = zu
    return (int(max(0, -dx)) + rand, int(max(0, -dy)) + (oben or rand), int(max(0, dx)) + rand, int(max(0, dy)) + (unten or rand))
