"""Kern für tools/stadt/k_hafen.py: Zeichenbrett mit Drehung, Schichten mit Schattenwurf, Stempel mit Zwischenspeicher.

Ein Baustein wird auf einem eigenen Brett (Mal) in Schiffskoordinaten gezeichnet: u nach vorn (Bug), v nach Steuerbord, Pixel.
Das Brett dreht beim Zeichnen (Vielecke, keine Bilddrehung: die Kanten bleiben Pixelkunst). Jede Schicht kann einen Schatten werfen
(nach rechts unten, wie auf der Hotelkarte). Fertig wird daraus ein Stempel (base, top, Schatten), den auf() in die Karte setzt."""
import math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw

_HIER = pathlib.Path(__file__).resolve().parent
_IB = str(_HIER.parent / "ibiza")
if _IB not in sys.path: sys.path.insert(0, _IB)          # vorn: pal, noise, sprites der Hotelkarte gewinnen gegen gleichnamige Dateien
if str(_HIER) not in sys.path: sys.path.append(str(_HIER))
import noise as N, pal as P, sprites as SP               # noqa: E402
import pal_hafen as H                                    # noqa: E402

M = 16            # Pixel je Meter
FELD = 32         # Pixel je Feld (2 m)
Z = 5.5           # Pixel je Meter Höhe in der Schrägsicht (Masten, Türme), wie die Fassaden der Hotelkarte
LAGE = {"rechts": 0.0, "unten": 90.0, "links": 180.0, "oben": 270.0}


def dunkel(c, f=0.75):
    return tuple(int(v * f) for v in c[:3])


def hell(c, a=28):
    return tuple(min(255, v + a) for v in c[:3])


def misch(a, b, t):
    return tuple(int(round(a[i] * (1 - t) + b[i] * t)) for i in range(3))


def winkel(lage, dreh=0.0):
    """Lage ('oben', 'unten', 'links', 'rechts' = wohin der Bug bzw. die Achse zeigt) + Drehung in Grad (im Uhrzeigersinn) -> Bogenmaß."""
    return math.radians((LAGE[lage] if isinstance(lage, str) else float(lage)) + dreh)


def schieb(m, dx, dy):
    out = np.zeros_like(m)
    h, w = m.shape[:2]
    if abs(dx) >= w or abs(dy) >= h: return out
    out[max(0, dy):min(h, h + dy), max(0, dx):min(w, w + dx)] = m[max(0, -dy):min(h, h - dy), max(0, -dx):min(w, w - dx)]
    return out


def _schatten(a, m):
    """Wie render.shade der Hotelkarte: Farben abdunkeln; wo noch nichts liegt, ein halbdurchsichtiger Schattenton."""
    voll = m & (a[..., 3] > 0)
    c = a[..., :3][voll].astype(np.float32)
    a[..., :3][voll] = (c * 0.66 + np.array(P.SHADOW, np.float32) * 0.34).astype(np.uint8)
    leer = m & (a[..., 3] == 0)
    a[leer] = (*P.SHADOW, 87)


def _ueber(dst, src):
    """src über dst (beide RGBA uint8, gleiche Größe), an Ort und Stelle."""
    sa = src[..., 3:4].astype(np.float32) / 255.0
    if not sa.any(): return
    da = dst[..., 3:4].astype(np.float32) / 255.0
    oa = sa + da * (1 - sa)
    rgb = (src[..., :3] * sa + dst[..., :3] * da * (1 - sa)) / np.maximum(oa, 1e-6)
    dst[..., :3] = np.where(oa > 0, rgb, 0).astype(np.uint8)
    dst[..., 3:4] = (oa * 255 + 0.5).astype(np.uint8)


class Schicht:
    def __init__(self, m, wurf, ebene):
        self.m, self.wurf, self.ebene = m, int(wurf), ebene
        self.im = Image.new("RGBA", (m.W, m.Hh), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)

    # --- Zeichnen in Schiffskoordinaten
    def poly(self, pts, fill=None, outline=None, z=0):
        q = self.m.P(pts, z)
        if len(q) >= 3: self.d.polygon(q, fill=fill, outline=outline)

    def box(self, u0, v0, u1, v1, fill=None, outline=None, z=0):
        self.poly([(u0, v0), (u1, v0), (u1, v1), (u0, v1)], fill, outline, z)

    def rund(self, u0, v0, u1, v1, r, fill=None, outline=None, z=0):
        """Rechteck mit abgeschrägten Ecken."""
        r = min(r, abs(u1 - u0) / 2, abs(v1 - v0) / 2)
        self.poly([(u0 + r, v0), (u1 - r, v0), (u1, v0 + r), (u1, v1 - r), (u1 - r, v1), (u0 + r, v1), (u0, v1 - r), (u0, v0 + r)], fill, outline, z)

    def linie(self, pts, fill, width=1, z=0):
        self.d.line(self.m.P(pts, z), fill=fill, width=width)

    def kreis(self, u, v, r, fill=None, outline=None, z=0):
        x, y = self.m.p(u, v, z)
        self.d.ellipse([x - r, y - r, x + r, y + r], fill=fill, outline=outline)

    def oval(self, u, v, ru, rv, fill=None, outline=None, n=18, z=0):
        self.poly([(u + math.cos(i * math.tau / n) * ru, v + math.sin(i * math.tau / n) * rv) for i in range(n)], fill, outline, z)

    def punkt(self, u, v, fill, z=0):
        x, y = self.m.p(u, v, z)
        self.d.point((x, y), fill=fill)

    def fleck(self, u, v, fill, s=1, z=0):
        """Kleines Quadrat (s = halbe Kante) achsparallel im Bild, für Kleinteile."""
        x, y = self.m.p(u, v, z); x, y = int(round(x)), int(round(y))
        self.d.rectangle([x - s, y - s, x + s - (1 if s else 0), y + s - (1 if s else 0)], fill=fill)

    # --- Wirkung auf die ganze Schicht
    def _arr(self):
        return np.asarray(self.im).copy()

    def _set(self, a):
        self.im = Image.fromarray(a); self.d = ImageDraw.Draw(self.im)

    def maske(self):
        return np.asarray(self.im)[..., 3] > 0

    def licht(self, hel, dkl, b=2):
        """Kante links oben hell, rechts unten dunkel (Licht der Hotelkarte), b Pixel breit. Nach der Grundform aufrufen."""
        a = self._arr(); m = a[..., 3] > 0
        lr = m & ~schieb(m, -b, -b); ul = m & ~schieb(m, b, b) & ~lr
        if dkl: a[lr] = (*dkl, 255)
        if hel: a[ul] = (*hel, 255)
        self._set(a)

    def licht_farbe(self, col, hel, dkl, b=2):
        """Wie licht, aber nur für die Pixel der Farbe col (z. B. eine Glasfläche)."""
        a = self._arr(); m = (a[..., 0] == col[0]) & (a[..., 1] == col[1]) & (a[..., 2] == col[2]) & (a[..., 3] > 0)
        lr = m & ~schieb(m, -b, -b); ul = m & ~schieb(m, b, b) & ~lr
        if dkl: a[lr] = (*dkl, 255)
        if hel: a[ul] = (*hel, 255)
        self._set(a)

    def umriss(self, col=P.INK, diag=False):
        self.im = SP.outline(self.im, col, diag); self.d = ImageDraw.Draw(self.im)

    def planken(self, pts, col, fuge, abstand=4, quer=False, stoss=0.03, seed=0, outline=None):
        """Fläche mit Planken: Fugen längs (oder quer) alle `abstand` Pixel, dazu vereinzelte Stöße."""
        m = self.m
        mk = Image.new("L", (m.W, m.Hh), 0); ImageDraw.Draw(mk).polygon(m.P(pts), fill=1)
        mk = np.asarray(mk).astype(bool)
        if not mk.any(): return
        us = [p[0] for p in pts]; vs = [p[1] for p in pts]
        ln = Image.new("L", (m.W, m.Hh), 0); dl = ImageDraw.Draw(ln)
        if quer:
            k = math.ceil(min(us) / abstand) * abstand
            while k <= max(us): dl.line(m.P([(k, min(vs) - 1), (k, max(vs) + 1)]), fill=1); k += abstand
        else:
            k = math.ceil(min(vs) / abstand) * abstand
            while k <= max(vs): dl.line(m.P([(min(us) - 1, k), (max(us) + 1, k)]), fill=1); k += abstand
        ln = np.asarray(ln).astype(bool)
        a = self._arr()
        a[mk] = (*col, 255)
        Y, X = np.nonzero(mk)
        hh = N.hash2(X // 2, Y // 2, 311 + seed)
        a[Y[hh < 0.06], X[hh < 0.06]] = (*hell(col, 10), 255)
        a[mk & ln] = (*fuge, 255)
        if stoss:
            hs = N.hash2(X, Y, 313 + seed) < stoss * 0.25
            a[Y[hs], X[hs]] = (*fuge, 255)
        self._set(a)
        if outline: self.poly(pts, outline=outline)

    def muster(self, pts, fn):
        """Fläche mit einem Muster füllen: fn(U, V, X, Y) -> RGBA-Feld (N, 4) je Pixel der Fläche; U, V in Schiffskoordinaten."""
        m = self.m
        mk = Image.new("L", (m.W, m.Hh), 0); ImageDraw.Draw(mk).polygon(m.P(pts), fill=1)
        Y, X = np.nonzero(np.asarray(mk))
        if not len(X): return
        dx, dy = X - m.ox, Y - m.oy
        U = dx * m.c + dy * m.s + m.du; V = -dx * m.s + dy * m.c
        a = self._arr(); a[Y, X] = fn(U, V, X, Y); self._set(a)


class Mal:
    """Zeichenbrett für ein Ding der Länge L und Breite B (Pixel), gedreht um ang. rand: Luft ringsum, hoch: Luft nach oben (Masten)."""

    def __init__(self, L, B, ang, rand=26, hoch=0, start=False):
        self.ang = ang; self.c, self.s = math.cos(ang), math.sin(ang)
        self.du = L / 2 if start else 0.0                  # start: u läuft von 0 bis L (Ankerpunkt am Anfang) statt von -L/2 bis L/2
        if abs(self.c) < 1e-9: self.c = 0.0
        if abs(self.s) < 1e-9: self.s = 0.0
        hw = abs(L / 2 * self.c) + abs(B / 2 * self.s) + rand; hh = abs(L / 2 * self.s) + abs(B / 2 * self.c) + rand
        self.ox, self.oy = int(math.ceil(hw)), int(math.ceil(hh + hoch))
        self.W, self.Hh = 2 * int(math.ceil(hw)) + 1, int(math.ceil(hh + hoch)) + int(math.ceil(hh)) + 1
        self.sch = []
        self.gim = Image.new("L", (self.W, self.Hh), 0); self.gd = ImageDraw.Draw(self.gim)     # freie Bodenschatten (Masten, Türme)

    def p(self, u, v, z=0):
        u = u - self.du
        return (self.ox + u * self.c - v * self.s, self.oy + u * self.s + v * self.c - z)

    def P(self, pts, z=0):
        return [self.p(u, v, z) for u, v in pts]

    def neu(self, wurf=0, ebene="base"):
        s = Schicht(self, wurf, ebene); self.sch.append(s); return s

    def schattenlinie(self, u, v, laenge, breite=2):
        """Schatten eines senkrechten Stabs am Fußpunkt (u, v): Strich nach rechts unten."""
        x, y = self.p(u, v)
        self.gd.line([(x, y), (x + laenge, y + laenge * 0.6)], fill=1, width=breite)

    def stempel(self):
        cb = np.zeros((self.Hh, self.W, 4), np.uint8); ct = np.zeros_like(cb); G = np.zeros((self.Hh, self.W), bool)
        for s in self.sch:
            a = np.asarray(s.im); m = a[..., 3] > 0
            if s.wurf:
                sm = np.zeros_like(m)
                for k in range(1, s.wurf + 1): sm |= schieb(m, k, k)
                _schatten_voll(cb, sm)
                if s.ebene == "top": _schatten_voll(ct, sm)
                G |= sm
            _ueber(cb if s.ebene == "base" else ct, a)
        g = np.asarray(self.gim) > 0
        if g.any():
            _schatten_voll(cb, g); G |= g
        ax, ay = self.p(0, 0)
        return Stempel(cb, ct, G, int(round(ax)), int(round(ay)))


def _schatten_voll(a, m):
    voll = m & (a[..., 3] > 0)
    if not voll.any(): return
    c = a[..., :3][voll].astype(np.float32)
    a[..., :3][voll] = (c * 0.66 + np.array(P.SHADOW, np.float32) * 0.34).astype(np.uint8)


class Stempel:
    """Fertig gezeichneter Baustein: base- und top-Bild, Bodenschatten, Ankerpunkt. auf() setzt ihn in die Karte (Ränder abgeschnitten)."""

    def __init__(self, cb, ct, G, ox, oy):
        self.cb, self.ct, self.G, self.ox, self.oy = cb, ct, G, ox, oy

    def auf(self, base, top, x, y):
        x0, y0 = int(round(x)) - self.ox, int(round(y)) - self.oy
        h, w = self.G.shape
        for bild, src, sch in ((base, self.cb, self.G), (top, self.ct, None)):
            if bild is None: continue
            X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(bild.width, x0 + w), min(bild.height, y0 + h)
            if X1 <= X0 or Y1 <= Y0: continue
            sub = (slice(Y0 - y0, Y1 - y0), slice(X0 - x0, X1 - x0))
            if not src[sub][..., 3].any() and (sch is None or not sch[sub].any()): continue
            reg = np.asarray(bild.crop((X0, Y0, X1, Y1)).convert("RGBA")).copy()
            if sch is not None: _schatten(reg, sch[sub] & (src[sub][..., 3] < 255))
            _ueber(reg, src[sub])
            bild.paste(Image.fromarray(reg), (X0, Y0))


# ---------- Rumpfformen: halbe Breite (0..1) über t = 0 (Heck) .. 1 (Bug)
def prof_motor(t, heck=0.86, voll=0.14, ab=0.56, spitz=2.1):
    if t < voll: return heck + (1 - heck) * math.sin(math.pi / 2 * t / voll)
    if t <= ab: return 1.0
    return max(0.0, 1 - ((t - ab) / (1 - ab)) ** spitz)


def prof_segel(t, heck=0.6, mitte=0.42, spitz=1.7):
    if t < mitte: return heck + (1 - heck) * math.sin(math.pi / 2 * t / mitte)
    return max(0.0, 1 - ((t - mitte) / (1 - mitte)) ** spitz)


def prof_llaut(t):
    if t < 0.12: return 0.30 + 0.48 * math.sqrt(t / 0.12)
    if t < 0.45: return 0.78 + 0.22 * math.sin(math.pi / 2 * (t - 0.12) / 0.33)
    return max(0.0, 1 - ((t - 0.45) / 0.55) ** 2.0)


def rumpf(L, B, prof, inset=0.0, t0=0.0, t1=1.0, n=26):
    """Umriss als Punktliste (u, v): Steuerbord vom Heck zum Bug, Backbord zurück. inset zieht ringsum ein; t0..t1 schneidet quer ab."""
    k = (L - 2 * inset) / L
    st = []
    for i in range(n + 1):
        t = t0 + (t1 - t0) * i / n
        st.append((((t - 0.5) * L) * k, max(0.0, prof(t) * B / 2 - inset)))
    while len(st) > 2 and st[-1][1] <= 0 and st[-2][1] <= 0: st.pop()
    return st + [(u, -v) for u, v in reversed(st)]


def halb(L, B, prof, t, inset=0.0):
    """Halbe Decksbreite an der Stelle t."""
    return max(0.0, prof(t) * B / 2 - inset)
