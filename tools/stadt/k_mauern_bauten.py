"""Wahrzeichen von Dalt Vila: Kathedrale, Burg mit Baugerüst, Bischofspalast (gehört zu k_mauern.py).
Jedes steht in einer Kiste (x, y, w, h) = Grundfläche. Blöcke in Schrägsicht: Front unten, Dach um die Höhe nach oben geschoben;
was über die Oberkante der Kiste ragt, liegt auf top (Figuren dahinter verschwinden)."""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw

_H = str(pathlib.Path(__file__).resolve().parent)
if _H not in sys.path: sys.path.append(_H)
import k_mauern_kern as K
import k_mauern_tor as T
import k_mauern_dinge as D
import k_mauern_wand as Wd

N, P, F, INK = K.N, K.P, K.F, K.INK
SH = np.array(P.SHADOW, np.float32)


class Bau:
    def __init__(self, w, h, ueber, rechts=44):
        self.st = K.Stueck(-4, -ueber, w + rechts, h + 6)
        self.w, self.h = w, h

    def L(self, x, y): return (x - self.st.ox, y - self.st.oy)

    @property
    def d(self): return ImageDraw.Draw(self.st.b)

    def R(self, x0, y0, x1, y1, **k): self.d.rectangle([*self.L(x0, y0), *self.L(x1, y1)], **k)

    def _setz(self, rgb, x0, y0, rand=True):
        self.st.b.paste(Image.fromarray(rgb), tuple(int(v) for v in self.L(x0, y0)))
        if rand: self.R(x0, y0, x0 + rgb.shape[1] - 1, y0 + rgb.shape[0] - 1, outline=INK)

    def wand(self, x0, y0, x1, y1, art="kalk", textur="putz", seed=0, ton=0, kordon=0, flecken=True):
        x0, y0, x1, y1 = (int(round(v)) for v in (x0, y0, x1, y1))
        if x1 <= x0 or y1 <= y0: return
        Y, X = np.mgrid[0:y1 - y0, 0:x1 - x0]
        self._setz(K.wand_rgb(X + x0 + 5000, Y, float(y1 - y0), seed, ton, art, textur, kordon, flecken), x0, y0)

    def ziegel(self, x0, y0, x1, y1, seed=0, first="h", pult=False):
        """Ziegeldach von oben. first: 'h' First waagerecht (Ziegel laufen senkrecht), 'v' First senkrecht."""
        x0, y0, x1, y1 = (int(round(v)) for v in (x0, y0, x1, y1))
        if x1 <= x0 or y1 <= y0: return
        Y, X = np.mgrid[0:y1 - y0, 0:x1 - x0]
        U, V, n = (Y, X, y1 - y0) if first == "h" else (X, Y, x1 - x0)
        nah = np.zeros(U.shape, bool) if pult else U >= n // 2          # dem Betrachter (oder rechts) zugewandte Seite: einen Ton dunkler
        rgb = np.empty(U.shape + (3,), np.uint8)
        rgb[:] = P.RT1; rgb[nah] = P.RT2
        rgb[(V % 5 == 0)] = P.RT2; rgb[(V % 5 == 0) & nah] = P.RT3
        lite = (V % 5 == 2) & ((U + (V // 5) * 3) % 7 < 3)
        rgb[lite] = P.RT0; rgb[lite & nah] = P.RT1
        h1 = N.hash2(X + x0, Y + y0, seed + 81)
        rgb[h1 < 0.03] = P.RT3
        rgb[(U % 9 == 0) & (V % 5 != 0) & (h1 > 0.35)] = P.RT2          # Ziegelreihen überlappen
        rgb[(U % 9 == 0) & (V % 5 != 0) & (h1 > 0.35) & nah] = P.RT3
        alt = N.fbm(X + x0, Y + y0, 40, seed + 82) > 0.64                 # Felder aus älteren, helleren Ziegeln
        rgb[alt & (V % 5 != 0) & (h1 > 0.62)] = P.RT0
        rgb[(N.hash2((X + x0) // 5, (Y + y0) // 9, seed + 85) < 0.035) & (V % 5 != 0) & (U % 9 != 0)] = F.SS3      # einzelne ersetzte Ziegel
        if not pult:
            rgb[np.abs(U - n // 2) <= 1] = P.RT3; rgb[U == n // 2 - 2] = P.RT0
        else:
            rgb[U <= 1] = F.KA3
        self._setz(rgb, x0, y0)

    def flach(self, x0, y0, x1, y1, seed=0, art="kalk"):
        """Flachdach mit Brüstung."""
        x0, y0, x1, y1 = (int(round(v)) for v in (x0, y0, x1, y1))
        if x1 <= x0 or y1 <= y0: return
        Y, X = np.mgrid[0:y1 - y0, 0:x1 - x0]
        if art == "stein": rgb = K.pflaster_rgb(X + x0, Y + y0, seed + 3)
        else:
            v = N.fbm(X + x0, Y + y0, 46, seed + 83); h1 = N.hash2(X + x0, Y + y0, seed + 84)
            rgb = np.empty(X.shape + (3,), np.uint8); rgb[:] = F.KA2
            rgb[v > 0.6] = F.KA1; rgb[v < 0.3] = F.KA3; rgb[h1 < 0.02] = F.KA4
            rgb[((X + x0) % 46 == 0) | ((Y + y0) % 46 == 0)] = F.KA3
        self._setz(rgb, x0, y0)
        c0, c1, c2 = (F.SS0, F.SS1, F.SS4) if art == "stein" else (F.KA0, F.KA1, F.KA4)
        self.R(x0, y0, x1 - 1, y1 - 1, outline=INK); self.R(x0 + 1, y0 + 1, x1 - 2, y1 - 2, outline=c0); self.R(x0 + 2, y0 + 2, x1 - 3, y1 - 3, outline=c0)
        self.R(x0 + 3, y0 + 3, x1 - 4, y1 - 4, outline=c1); self.R(x0 + 4, y0 + 4, x1 - 5, y1 - 5, outline=c2)

    def block(self, x0, y0, x1, y1, H, dach="ziegel", first="h", seed=0, **wand):
        """Block mit Grundriss (x0, y0)–(x1, y1) und Höhe H. -> Rechteck der Front (x0, yo, x1, yu)"""
        if dach == "ziegel": self.ziegel(x0, y0 - H, x1, y1 - H, seed, first)
        elif dach == "pult": self.ziegel(x0, y0 - H, x1, y1 - H, seed, "h", True)
        else: self.flach(x0, y0 - H, x1, y1 - H, seed, "stein" if dach == "stein" else "kalk")
        self.wand(x0, y1 - H, x1, y1, seed=seed, **wand)
        return x0, y1 - H, x1, y1

    def schatte(self, pts):
        """Schatten auf schon Gezeichnetes legen."""
        m = Image.new("L", self.st.b.size, 0); ImageDraw.Draw(m).polygon([self.L(*p) for p in pts], fill=1)
        a = np.asarray(self.st.b).copy(); mm = (np.asarray(m) > 0) & (a[..., 3] > 0)
        a[mm, :3] = (a[mm, :3] * 0.66 + SH * 0.34).astype(np.uint8)
        self.st.b = Image.fromarray(a)

    def quader(self, x, y0, y1, seite=-1, breit=9):
        """Eckquader an einer senkrechten Kante (seite -1: Kante links, Quader nach rechts)."""
        for k, y in enumerate(range(int(y0), int(y1) - 2, 6)):
            w = breit if k % 2 else breit - 4
            xa, xb = (x, x + w) if seite < 0 else (x - w, x)
            self.R(xa, y, xb, min(y + 5, y1 - 1), fill=F.SS1 if seite < 0 else F.SS2); self.d.line([self.L(xa, y), self.L(xb, y)], fill=F.SS4)

    def zinnen(self, x0, x1, y, hoch=6, breit=8, art=F):
        for x in range(int(x0), int(x1) - breit + 1, breit * 2 - 2):
            self.R(x, y - hoch, x + breit - 1, y, fill=F.SS1, outline=INK); self.d.line([self.L(x + 1, y - hoch + 1), self.L(x + breit - 2, y - hoch + 1)], fill=F.SS0)

    def fertig(self, wurf=26):
        self.st.oben_ab(0)
        self.st.wirf(wurf)
        return self.st


def spitzfenster(B, x, y, w, h, glas=None, bunt=False, rahmen=None):
    """Spitzbogenfenster. (x, y) = Mitte der Sohlbank."""
    d = B.d; glas = glas or P.GL2; rahmen = rahmen or F.SS0
    k = w * 0.8
    d.polygon([B.L(*p) for p in ((x - w / 2 - 2, y), (x - w / 2 - 2, y - h + k), (x, y - h - 3), (x + w / 2 + 2, y - h + k), (x + w / 2 + 2, y))], fill=rahmen, outline=F.SS5)
    d.polygon([B.L(*p) for p in ((x - w / 2, y - 1), (x - w / 2, y - h + k), (x, y - h), (x + w / 2, y - h + k), (x + w / 2, y - 1))], fill=glas)
    if w >= 10:
        d.line([B.L(x, y - 1), B.L(x, y - h + k * 0.6)], fill=rahmen)
        d.line([B.L(x - w / 2, y - h + k), B.L(x + w / 2, y - h + k)], fill=rahmen)
    if bunt:
        for i, c in enumerate((P.RED, P.BLUE, P.YELLOW, P.TEAL, P.PURPLE, P.ORANGE)):
            d.point(B.L(x - w / 2 + 2 + (i * 3) % max(1, int(w) - 3), y - 4 - (i * 5) % max(1, int(h - k) - 4)), fill=c)
    else:
        d.line([B.L(x - w / 2 + 1, y - h + k + 2), B.L(x - w / 2 + 1, y - 3)], fill=P.GL1)
    B.R(x - w / 2 - 3, y, x + w / 2 + 3, y + 1, fill=F.SS0, outline=F.SS5)


def fenster(B, x, y, w, h, laden=None, gitter=False):
    """Rechteckfenster mit Läden oder Gitter. (x, y) = Mitte der Sohlbank."""
    B.R(x - w / 2 - 1, y - h - 1, x + w / 2 + 1, y, fill=F.KA4, outline=F.KA6)
    B.R(x - w / 2, y - h, x + w / 2, y - 1, fill=P.GL2)
    B.d.line([B.L(x - w / 2 + 1, y - h + 1), B.L(x - w / 2 + 1, y - 3)], fill=P.GL1)
    B.d.line([B.L(x, y - h), B.L(x, y - 1)], fill=F.KA5)
    if gitter:
        for xx in range(int(x - w / 2), int(x + w / 2) + 1, 3): B.d.line([B.L(xx, y - h), B.L(xx, y - 1)], fill=F.EI3)
        B.d.line([B.L(x - w / 2, y - h / 2), B.L(x + w / 2, y - h / 2)], fill=F.EI3)
    if laden:
        for sx in (-1, 1):
            xa = x + sx * (w / 2 + 1); xb = xa + sx * (w / 2)
            B.R(min(xa, xb), y - h, max(xa, xb), y - 1, fill=laden, outline=K.dunkel(laden, 0.6))
            for yy in range(int(y - h) + 2, int(y) - 1, 2): B.d.line([B.L(min(xa, xb) + 1, yy), B.L(max(xa, xb) - 1, yy)], fill=K.dunkel(laden, 0.8))
    B.R(x - w / 2 - 2, y, x + w / 2 + 2, y + 1, fill=F.KA1, outline=F.KA5)


def portal(B, x, y, w, h, wappen=False):
    """Gotisches Portal aus Sandstein mit Holztor. (x, y) = Mitte der Schwelle."""
    d = B.d; k = w * 0.7
    for i, (dx, c) in enumerate(((8, F.SS1), (5, F.SS0), (2, F.SS2))):          # gestufte Bögen
        d.polygon([B.L(*p) for p in ((x - w / 2 - dx, y), (x - w / 2 - dx, y - h + k), (x, y - h - dx * 1.4), (x + w / 2 + dx, y - h + k), (x + w / 2 + dx, y))], fill=c, outline=F.SS5)
    d.polygon([B.L(*p) for p in ((x - w / 2, y), (x - w / 2, y - h + k), (x, y - h), (x + w / 2, y - h + k), (x + w / 2, y))], fill=P.W2, outline=INK)
    for xx in range(int(x - w / 2) + 3, int(x + w / 2), 4): d.line([B.L(xx, y - 1), B.L(xx, y - h + k + abs(xx - x) * 0.0)], fill=P.W3)
    d.polygon([B.L(*p) for p in ((x - w / 2 + 1, y - h + k), (x, y - h + 1), (x + w / 2 - 1, y - h + k))], fill=P.W3)
    d.line([B.L(x, y - 1), B.L(x, y - h + k)], fill=INK)
    for yy in (y - h * 0.25, y - h * 0.55): d.line([B.L(x - w / 2 + 1, yy), B.L(x + w / 2 - 1, yy)], fill=F.EI2)
    for sx in (-1, 1): d.point(B.L(x + sx * 3, y - h * 0.4), fill=F.BR0)
    for sx in (-1, 1):                                                          # Säulchen
        B.R(x + sx * (w / 2 + 10) - 2, y - h + k - 2, x + sx * (w / 2 + 10) + 2, y, fill=F.SS0, outline=F.SS5)
        B.R(x + sx * (w / 2 + 10) - 3, y - h + k - 5, x + sx * (w / 2 + 10) + 3, y - h + k - 2, fill=F.SS1, outline=F.SS5)
    if wappen: T.wappen(d, *B.L(x, y - h - 26), 0.6)


def _treppe(B, x0, x1, y0, y1, n):
    """Breite Freitreppe von vorn oben: n Stufen von y0 (oben) nach y1, nach unten breiter."""
    t = (y1 - y0) / n
    for k in range(n):
        ya = y0 + k * t; aus = k * 7
        B.R(x0 - aus, ya, x1 + aus, ya + t, fill=F.BO1, outline=F.BO4)
        B.R(x0 - aus, ya + t - 4, x1 + aus, ya + t, fill=F.SS3, outline=F.SS5)
        B.d.line([B.L(x0 - aus + 1, ya + 1), B.L(x1 + aus - 1, ya + 1)], fill=F.BO0)
        for x in range(int(x0 - aus) + 12 + (k % 2) * 9, int(x1 + aus), 22): B.d.line([B.L(x, ya + 2), B.L(x, ya + t - 5)], fill=F.BO3)


@functools.lru_cache(maxsize=4)
def _kathedrale(w, h, seed):
    B = Bau(w, h, 110)
    X = lambda f: int(round(f * w)); Y = lambda f: int(round(f * h))
    yv = Y(0.80)                                                                # Vorderkante des Baus; davor der Vorplatz
    Tb = min(X(0.21), 150); tx0 = X(0.02); tx1 = tx0 + Tb; ty0 = yv - int(Tb * 0.9); TH = 190
    # ---- Apsis hinten links: Vieleck mit Fächerdach
    AH = 64
    ap = [(X(0.27), Y(0.12)), (X(0.20), Y(0.12)), (X(0.155), Y(0.24)), (X(0.155), Y(0.44)), (X(0.20), Y(0.55)), (X(0.27), Y(0.55))]
    d = B.d
    for a, b, c in ((ap[3], ap[4], F.SS1), (ap[4], ap[5], F.SS2)):
        d.polygon([B.L(a[0], a[1] - AH), B.L(b[0], b[1] - AH), B.L(*b), B.L(*a)], fill=c, outline=INK)
    mx, my = X(0.25), Y(0.335) - AH - 10
    for i in range(len(ap) - 1):
        a, b = ap[i], ap[i + 1]
        d.polygon([B.L(a[0], a[1] - AH), B.L(b[0], b[1] - AH), B.L(mx, my)], fill=(P.RT0, P.RT1, P.RT1, P.RT2, P.RT2)[i], outline=P.RT3)
    # ---- Schiff: Satteldach, darunter der Obergaden
    NH = 80; nx0, nx1, ny0, ny1 = X(0.27), X(0.88), Y(0.05), Y(0.60)
    B.block(nx0, ny0, nx1, ny1, NH, "ziegel", "h", seed, art="kalk", textur="putz")
    for gx in (nx0, nx1 - 7):                                                   # Giebelmauern aus Sandstein an beiden Enden
        B.R(gx, ny0 - NH, gx + 6, ny1 - NH, fill=F.SS1, outline=INK); B.d.line([B.L(gx + 1, ny0 - NH + 1), B.L(gx + 1, ny1 - NH - 1)], fill=F.SS0)
        for yq in range(ny0 - NH + 8, ny1 - NH, 12): B.d.line([B.L(gx + 1, yq), B.L(gx + 5, yq)], fill=F.SS4)
    ym = (ny0 + ny1) // 2 - NH
    B.R(nx0 + 7, ym - 2, nx1 - 8, ym + 1, fill=P.RT3); B.d.line([B.L(nx0 + 7, ym - 3), B.L(nx1 - 8, ym - 3)], fill=P.RT0)
    for xq in range(nx0 + 14, nx1 - 12, 10): B.d.line([B.L(xq, ym - 2), B.L(xq, ym + 1)], fill=P.RT1)       # Firstziegel
    B.R(nx1 - 30, ym - 22, nx1 - 12, ym + 2, fill=F.SS1, outline=INK)            # kleiner Glockengiebel am Westende
    B.d.pieslice([*B.L(nx1 - 26, ym - 18), *B.L(nx1 - 16, ym - 6)], 180, 360, fill=F.TU2); B.R(nx1 - 26, ym - 12, nx1 - 16, ym - 4, fill=F.TU2)
    B.d.ellipse([*B.L(nx1 - 24, ym - 13), *B.L(nx1 - 18, ym - 7)], fill=F.BR1, outline=F.BR3)
    B.d.polygon([B.L(nx1 - 31, ym - 22), B.L(nx1 - 21, ym - 31), B.L(nx1 - 11, ym - 22)], fill=F.SS0, outline=INK)
    for k in range(3):                                                          # Dachgauben zur Lüftung
        gx = nx0 + (k + 1) * (nx1 - nx0) // 4 - 30; gy = ym + 44
        B.R(gx - 7, gy - 6, gx + 7, gy + 6, fill=F.KA2, outline=INK); B.R(gx - 4, gy - 2, gx + 4, gy + 5, fill=F.TU2)
        B.d.polygon([B.L(gx - 9, gy - 6), B.L(gx, gy - 13), B.L(gx + 9, gy - 6)], fill=P.RT1, outline=P.RT3)
    B.d.line([B.L(nx0 + 1, ny1 - NH - 2), B.L(nx1 - 2, ny1 - NH - 2)], fill=P.RT3); B.d.line([B.L(nx0 + 1, ny1 - NH - 1), B.L(nx1 - 2, ny1 - NH - 1)], fill=F.KA4)
    # ---- Anbau rechts (Sakristei): weißer Würfel
    ax0, ax1, ay0, ay1, AnH = nx1, w - 1, Y(0.22), Y(0.78), 44
    B.schatte([(ax0, ay0 - AnH), (ax0 + 36, ay0 - AnH + 18), (ax0 + 36, ay1), (ax0, ay1)])
    fa = B.block(ax0, ay0, ax1, ay1, AnH, "flach", seed=seed + 1, art="kalk", textur="putz")
    fenster(B, (ax0 + ax1) / 2 - 16, ay1 - 16, 9, 14, laden=P.PN1); fenster(B, (ax0 + ax1) / 2 + 16, ay1 - 16, 9, 14, laden=P.PN1)
    B.R(ax0 + 6, ay1 - 24, ax0 + 17, ay1 - 1, fill=P.W2, outline=INK); B.d.line([B.L(ax0 + 11, ay1 - 23), B.L(ax0 + 11, ay1 - 2)], fill=P.W3)
    kx, ky = (ax0 + ax1) // 2, ay0 - AnH + (ay1 - ay0) // 2                       # Oberlicht mit Ziegelhaube, Wassertank
    B.R(kx - 16, ky - 16, kx + 16, ky + 16, fill=F.KA1, outline=INK)
    for i, c in enumerate((P.RT0, P.RT2, P.RT1, P.RT3)):
        pts = [(kx - 14, ky - 14), (kx + 14, ky - 14), (kx + 14, ky + 14), (kx - 14, ky + 14)]
        B.d.polygon([B.L(*pts[i]), B.L(*pts[(i + 1) % 4]), B.L(kx, ky - 5)], fill=c, outline=P.RT3)
    B.d.ellipse([*B.L(kx - 2, ky - 8), *B.L(kx + 2, ky - 4)], fill=F.SS1, outline=INK)
    B.d.ellipse([*B.L(ax0 + 12, ay1 - AnH - 54), *B.L(ax0 + 34, ay1 - AnH - 36)], fill=F.KA3, outline=INK); B.d.ellipse([*B.L(ax0 + 14, ay1 - AnH - 58), *B.L(ax0 + 32, ay1 - AnH - 44)], fill=F.KA1, outline=INK)
    for k, (px, py) in enumerate(((ax0 + 14, ay0 - AnH + 16), (ax1 - 16, ay0 - AnH + 40), (ax0 + 22, ay1 - AnH - 20))):      # Töpfe auf dem Dach
        B.R(px - 3, py - 2, px + 3, py + 3, fill=P.T1, outline=P.T3); K.busch(B.st.b, *B.L(px, py - 4), k, 5, P.PINK if k % 2 else None)
    # ---- Seitenschiff mit Kapellen: Pultdach, Strebepfeiler, bunte Fenster
    sx0, sx1, sy0, sy1, SHh = X(0.31), X(0.86), ny1, yv, 46
    B.block(sx0, sy0, sx1, sy1, SHh, "pult", seed=seed + 2, art="kalk", textur="putz")
    yo = sy0 - SHh                                                              # Oberkante des Pultdachs = sichtbarer Obergaden darüber
    n = max(3, (nx1 - nx0) // 64)
    for k in range(n + 1):
        px = nx0 + 10 + k * (nx1 - nx0 - 20) / n
        B.R(px - 4, ny1 - NH + 2, px + 4, yo, fill=F.SS2, outline=F.SS5); B.d.line([B.L(px - 3, ny1 - NH + 3), B.L(px - 3, yo - 1)], fill=F.SS0)
        if k < n:
            cx = px + (nx1 - nx0 - 20) / n / 2
            B.d.ellipse([*B.L(cx - 7, ny1 - NH + 9), *B.L(cx + 7, ny1 - NH + 23)], fill=F.SS0, outline=F.SS5)
            B.d.ellipse([*B.L(cx - 5, ny1 - NH + 11), *B.L(cx + 5, ny1 - NH + 21)], fill=P.GL2)
            B.d.line([B.L(cx - 4, ny1 - NH + 16), B.L(cx + 4, ny1 - NH + 16)], fill=F.SS1); B.d.line([B.L(cx, ny1 - NH + 12), B.L(cx, ny1 - NH + 20)], fill=F.SS1)
    B.d.line([B.L(nx0, ny1 - NH + 1), B.L(nx1 - 1, ny1 - NH + 1)], fill=F.KA4)
    m = max(4, (sx1 - sx0) // 56)
    pcx = (sx0 + sx1) // 2
    for k in range(m + 1):
        px = sx0 + 6 + k * (sx1 - sx0 - 12) / m
        if k < m:
            cx = px + (sx1 - sx0 - 12) / m / 2
            if abs(cx - pcx) > 44: spitzfenster(B, cx, sy1 - 10, 12, 26, bunt=True)
        B.R(px - 5, sy1 - SHh - 4, px + 5, sy1 - 1, fill=F.SS2, outline=INK)     # Strebepfeiler
        B.d.line([B.L(px - 4, sy1 - SHh - 3), B.L(px - 4, sy1 - 2)], fill=F.SS0); B.d.line([B.L(px + 4, sy1 - SHh - 3), B.L(px + 4, sy1 - 2)], fill=F.SS4)
        for yq in range(sy1 - SHh + 4, sy1 - 2, 7): B.d.line([B.L(px - 4, yq), B.L(px + 4, yq)], fill=F.SS4)
        B.d.polygon([B.L(px - 6, sy1 - SHh - 4), B.L(px, sy1 - SHh - 11), B.L(px + 6, sy1 - SHh - 4)], fill=F.SS1, outline=INK)
    B.R(sx0, sy1 - 5, sx1 - 1, sy1 - 1, fill=F.SS3, outline=F.SS5)               # Sockel
    # ---- Vorhalle mit Portal und kleiner Rose
    vh = 74
    B.d.polygon([B.L(pcx - 40, sy1), B.L(pcx - 40, sy1 - vh + 16), B.L(pcx, sy1 - vh - 8), B.L(pcx + 40, sy1 - vh + 16), B.L(pcx + 40, sy1)], fill=F.SS2, outline=INK)
    for yq in range(sy1 - vh + 20, sy1 - 2, 6):
        B.d.line([B.L(pcx - 39, yq), B.L(pcx + 39, yq)], fill=F.SS3)
        for xq in range(pcx - 36 + (yq // 6 % 2) * 7, pcx + 38, 14): B.d.line([B.L(xq, yq), B.L(xq, yq + 5)], fill=F.SS3)
    B.d.line([B.L(pcx - 39, sy1 - 1), B.L(pcx - 39, sy1 - vh + 16)], fill=F.SS0)
    portal(B, pcx, sy1 - 1, 30, 46)
    B.d.ellipse([*B.L(pcx - 7, sy1 - vh + 2), *B.L(pcx + 7, sy1 - vh + 16)], fill=F.SS0, outline=F.SS5); B.d.ellipse([*B.L(pcx - 5, sy1 - vh + 4), *B.L(pcx + 5, sy1 - vh + 14)], fill=P.GL2)
    for c, (dx, dy) in zip((P.RED, P.BLUE, P.YELLOW, P.TEAL), ((-2, -2), (2, -2), (-2, 2), (2, 2))): B.d.point(B.L(pcx + dx, sy1 - vh + 9 + dy), fill=c)
    B.d.line([B.L(pcx, sy1 - vh - 9), B.L(pcx, sy1 - vh - 19)], fill=INK); B.d.line([B.L(pcx - 3, sy1 - vh - 15), B.L(pcx + 3, sy1 - vh - 15)], fill=INK)
    _treppe(B, pcx - 62, pcx + 62, sy1, sy1 + min(h - sy1 - 6, 52), 4)
    # ---- Glockenturm: Sandstein, vier Geschosse, Uhr, Schallfenster, Spitzhelm
    B.schatte([(tx1, yv), (tx1, yv - TH), (tx1 + 70, yv - TH + 35), (tx1 + 70, yv)])
    B.schatte([(tx1, ty0 - TH), (tx1 + 60, ty0 - TH + 30), (tx1 + 60, yv - TH + 30), (tx1, yv - TH)])
    B.flach(tx0, ty0 - TH, tx1, yv - TH, seed + 4, "stein")
    B.wand(tx0, yv - TH, tx1, yv, "festung", "quader", seed + 5)
    B.quader(tx0, yv - TH, yv, -1); B.quader(tx1 - 1, yv - TH, yv, 1)
    cx = (tx0 + tx1) // 2
    for hh in (58, 108, 150):
        B.R(tx0 - 2, yv - hh - 3, tx1 + 1, yv - hh, fill=F.SS0, outline=F.SS5); B.d.line([B.L(tx0, yv - hh + 1), B.L(tx1 - 1, yv - hh + 1)], fill=F.SS5)
    B.R(tx0 - 2, yv - 6, tx1 + 1, yv - 1, fill=F.SS3, outline=INK)
    B.R(cx - 2, yv - 44, cx + 2, yv - 28, fill=F.SS6); B.R(cx - 34, yv - 36, cx - 31, yv - 24, fill=F.SS6)
    B.d.ellipse([*B.L(cx - 13, yv - 98), *B.L(cx + 13, yv - 72)], fill=F.SS0, outline=F.SS5)            # Turmuhr
    B.d.ellipse([*B.L(cx - 10, yv - 95), *B.L(cx + 10, yv - 75)], fill=F.MA0, outline=F.SS5)
    for k in range(12):
        a = k * math.tau / 12; B.d.point(B.L(cx + math.cos(a) * 8, yv - 85 + math.sin(a) * 8), fill=F.MA3)
    B.d.line([B.L(cx, yv - 85), B.L(cx, yv - 92)], fill=INK); B.d.line([B.L(cx, yv - 85), B.L(cx + 5, yv - 83)], fill=INK)
    for sx in (-1, 1):
        spitzfenster(B, cx + sx * 28, yv - 113, 14, 32)
        px = cx + sx * 30                                                        # Schallfenster mit Glocke
        spitzfenster(B, px, yv - 155, 22, 31, glas=F.TU2)
        B.d.ellipse([*B.L(px - 6, yv - 174), *B.L(px + 6, yv - 162)], fill=F.BR1, outline=F.BR3); B.R(px - 7, yv - 164, px + 7, yv - 162, fill=F.BR2, outline=F.BR3)
        B.d.point(B.L(px - 3, yv - 171), fill=F.BR0); B.R(px - 1, yv - 162, px + 1, yv - 159, fill=F.BR3)
    B.zinnen(tx0, tx1, yv - TH)
    # Spitzhelm auf der Plattform
    q = 16; bx0, bx1, by0, by1 = tx0 + q, tx1 - q, ty0 - TH + q - 4, yv - TH - q - 2
    apx, apy = cx, (by0 + by1) // 2 - 84
    B.schatte([(bx1, by1), (bx1 + 40, by1 + 16), (tx1, by1 + 4), (tx1, by0 + 20), (bx1, by0)])
    d = B.d
    d.polygon([B.L(bx0, by0), B.L(bx0, by1), B.L(apx, apy)], fill=F.SS1, outline=INK)
    d.polygon([B.L(bx1, by1), B.L(bx1, by0), B.L(apx, apy)], fill=F.SS4, outline=INK)
    d.polygon([B.L(bx0, by1), B.L(bx1, by1), B.L(apx, apy)], fill=F.SS2, outline=INK)
    for k in range(1, 9):
        t = k / 9; ya = by1 + (apy - by1) * t; xa = bx0 + (apx - bx0) * t; xb = bx1 + (apx - bx1) * t
        d.line([B.L(xa + 1, ya), B.L(xb - 1, ya)], fill=F.SS3)
        d.line([B.L(xa, ya), B.L(bx0 + (apx - bx0) * t, by0 + (apy - by0) * t)], fill=F.SS2)
    d.line([B.L(bx0 + 3, by1 - 2), B.L(apx - 1, apy + 6)], fill=F.SS0)
    d.line([B.L(apx, apy), B.L(apx, apy - 14)], fill=INK, width=2); d.line([B.L(apx - 4, apy - 9), B.L(apx + 5, apy - 9)], fill=INK, width=2)
    d.ellipse([*B.L(apx - 2, apy - 3), *B.L(apx + 3, apy + 2)], fill=F.BR1, outline=INK)
    for ex, ey in ((tx0 + 1, ty0 - TH + 1), (tx1 - 9, ty0 - TH + 1), (tx0 + 1, yv - TH - 12), (tx1 - 9, yv - TH - 12)):      # Eckfialen
        B.R(ex, ey, ex + 7, ey + 9, fill=F.SS1, outline=INK); d.polygon([B.L(ex, ey), B.L(ex + 4, ey - 8), B.L(ex + 8, ey)], fill=F.SS0, outline=INK)
    return B.fertig(), (pcx, sy1)


def kathedrale(base, top, x, y, w=704, h=416, seed=0):
    """Kathedrale: Glockenturm (gotisch, Sandstein, Uhr, Spitzhelm) links vorn, Schiff mit Ziegeldach, Seitenschiff mit Strebepfeilern und
    bunten Fenstern, Apsis, weißer Anbau, Vorhalle mit Portal und Freitreppe. Kiste (x, y, w, h) = Grundfläche, empfohlen 22 × 13 Felder;
    fest bis auf den Vorplatz (untere 20 %, Platten und Stufen). -> {'tuer': (x, y) Schwelle des Portals im Bild}"""
    st, (tx, ty) = _kathedrale(int(w), int(h), int(seed))
    st.auf(base, top, x, y)
    return {"tuer": (int(x) + tx, int(y) + ty)}


def _geruest(B, x0, x1, y0, y1, seed, netz=0.45):
    """Baugerüst vor einer Front: Ständer, Beläge, Diagonalen, Leiter, grünes Netz über einem Teil."""
    d = B.d
    rng = N.rnd(seed + 95)
    for y in range(int(y1) - 22, int(y0), -22):                                  # Beläge
        B.R(x0, y, x1, y + 2, fill=P.W1, outline=P.W3)
        d.line([B.L(x0, y - 8), B.L(x1, y - 8)], fill=F.GE1)                      # Geländerholm
    for k, x in enumerate(range(int(x0), int(x1) + 1, 24)):
        d.line([B.L(x, y0), B.L(x, y1 + 3)], fill=F.GE0, width=2); d.line([B.L(x + 1, y0), B.L(x + 1, y1 + 3)], fill=F.GE1)
        d.rectangle([*B.L(x - 2, y1 + 2), *B.L(x + 3, y1 + 4)], fill=P.W2, outline=INK)
        if k % 3 == 0 and x + 24 <= x1: d.line([B.L(x, y1 - 22), B.L(x + 24, y1 - 44)], fill=F.GE1)
    xl = x0 + 24 * 2 + 6                                                          # Leiter
    for sx in (0, 7): d.line([B.L(xl + sx, y1 - 22), B.L(xl + sx + 5, y1 - 44)], fill=P.W3)
    for k in range(6): d.line([B.L(xl + k, y1 - 24 - k * 4 + 0), B.L(xl + 7 + k, y1 - 24 - k * 4)], fill=P.W3)
    nx0 = int(x1 - (x1 - x0) * netz)
    a = np.asarray(B.st.b).copy()
    ox, oy = B.st.ox, B.st.oy
    Yg, Xg = np.mgrid[int(y0) - oy:int(y1) - oy, nx0 - ox:int(x1) - ox]
    sub = a[int(y0) - oy:int(y1) - oy, nx0 - ox:int(x1) - ox]
    m = ((Xg + Yg) % 2 == 0) | (Yg % 22 < 2)
    falte = N.fbm(Xg, Yg * 0, 9, seed + 96) > 0.5
    sub[m & falte, :3] = F.NETZ0; sub[m & ~falte, :3] = F.NETZ1; sub[m, 3] = 255
    B.st.b = Image.fromarray(a)
    d = B.d
    xr = x0 + 24 * 4 + 12                                                         # Schuttrutsche
    for k in range(int((y1 - y0) // 12)):
        d.polygon([B.L(xr - 5 + k, y0 + 8 + k * 12), B.L(xr + 5 + k, y0 + 8 + k * 12), B.L(xr + 4 + k, y0 + 20 + k * 12), B.L(xr - 4 + k, y0 + 20 + k * 12)], fill=F.WARN, outline=K.dunkel(F.WARN, 0.6))


def _baustelle(B, x0, y0, x1, y1, seed):
    """Baustelle im Hof: Schuttcontainer, Mischer, Sandhaufen, Paletten mit Steinen, Schubkarre, blaue Kabine, Absperrung."""
    d = B.d; rng = N.rnd(seed + 97)
    w = x1 - x0; hh = y1 - y0
    cx, cy = x0 + w * 0.34, y0 + hh * 0.28                                         # Container unter der Rutsche
    B.R(cx - 26, cy - 12, cx + 26, cy + 10, fill=(74, 110, 140), outline=INK); B.R(cx - 24, cy - 16, cx + 24, cy - 6, fill=F.AM3, outline=INK)
    for _ in range(26):
        px, py = cx + rng.uniform(-22, 22), cy - 11 + rng.uniform(-4, 4); d.rectangle([*B.L(px, py), *B.L(px + 2, py + 1)], fill=(F.AM1, F.SS2, F.AM4, P.RT1)[int(rng.integers(0, 4))])
    for xx in (-18, 0, 18): d.line([B.L(cx + xx, cy - 5), B.L(cx + xx, cy + 9)], fill=(52, 82, 108))
    sx, sy = x0 + w * 0.62, y0 + hh * 0.5                                          # Sandhaufen
    d.polygon([B.L(sx - 26, sy + 8), B.L(sx - 12, sy - 8), B.L(sx + 2, sy - 13), B.L(sx + 18, sy - 5), B.L(sx + 28, sy + 8)], fill=P.Y1, outline=P.Y4)
    d.polygon([B.L(sx - 12, sy - 8), B.L(sx + 2, sy - 13), B.L(sx - 2, sy + 2), B.L(sx - 18, sy + 6)], fill=P.Y0)
    d.line([B.L(sx + 6, sy - 6), B.L(sx + 16, sy + 6)], fill=P.Y3)
    d.line([B.L(sx + 20, sy + 6), B.L(sx + 34, sy - 10)], fill=P.W2, width=2); d.polygon([B.L(sx + 32, sy - 12), B.L(sx + 38, sy - 10), B.L(sx + 35, sy - 4)], fill=F.EI1, outline=INK)   # Schaufel
    mx, my = x0 + w * 0.78, y0 + hh * 0.36                                         # Betonmischer
    d.line([B.L(mx - 10, my + 10), B.L(mx + 12, my + 10)], fill=F.EI3, width=2)
    d.ellipse([*B.L(mx - 12, my + 6), *B.L(mx - 4, my + 14)], fill=F.EI3, outline=INK); d.ellipse([*B.L(mx + 6, my + 6), *B.L(mx + 14, my + 14)], fill=F.EI3, outline=INK)
    d.polygon([B.L(mx - 9, my + 4), B.L(mx - 12, my - 8), B.L(mx - 2, my - 15), B.L(mx + 9, my - 10), B.L(mx + 9, my + 4)], fill=F.WARN, outline=INK)
    d.ellipse([*B.L(mx - 9, my - 17), *B.L(mx + 3, my - 8)], fill=F.EI3, outline=INK); d.line([B.L(mx - 6, my - 2), B.L(mx + 6, my - 2)], fill=K.dunkel(F.WARN, 0.7))
    for k, (px, py) in enumerate(((x0 + w * 0.12, y0 + hh * 0.62), (x0 + w * 0.2, y0 + hh * 0.7))):      # Paletten mit Quadern
        B.R(px - 13, py + 4, px + 13, py + 8, fill=P.W2, outline=INK)
        for j in range(3 - k):
            for i in range(3):
                B.R(px - 12 + i * 8, py - 3 - j * 7, px - 5 + i * 8, py + 3 - j * 7, fill=(F.SS1, F.SS2, F.SS0)[(i + j) % 3], outline=F.SS5)
    kx, ky = x0 + w * 0.8, y0 + hh * 0.74                                          # blaue Kabine
    B.R(kx - 9, ky - 30, kx + 9, ky, fill=(64, 132, 196), outline=INK); B.R(kx - 10, ky - 33, kx + 10, ky - 29, fill=P.WH1, outline=INK)
    B.R(kx - 6, ky - 26, kx + 5, ky - 2, fill=(84, 152, 214), outline=(40, 92, 150)); d.point(B.L(kx + 3, ky - 14), fill=P.WH0)
    for xx in range(-5, 5, 3): d.line([B.L(kx + xx, ky - 24), B.L(kx + xx + 2, ky - 24)], fill=(40, 92, 150))
    wx, wy = x0 + w * 0.48, y0 + hh * 0.76                                         # Schubkarre
    d.polygon([B.L(wx - 9, wy - 8), B.L(wx + 8, wy - 8), B.L(wx + 5, wy), B.L(wx - 6, wy)], fill=(70, 130, 90), outline=INK)
    d.ellipse([*B.L(wx - 12, wy - 2), *B.L(wx - 6, wy + 4)], fill=F.EI3, outline=INK); d.line([B.L(wx + 6, wy - 6), B.L(wx + 16, wy - 9)], fill=F.EI2, width=2)
    d.polygon([B.L(wx - 7, wy - 8), B.L(wx - 2, wy - 12), B.L(wx + 5, wy - 8)], fill=F.AM2, outline=F.AM5)
    ya = y0 + hh * 0.92                                                           # Absperrung rot-weiß
    for k, xx in enumerate(range(int(x0 + w * 0.3), int(x0 + w * 0.74), 8)):
        B.R(xx, ya - 7, xx + 7, ya - 4, fill=P.RED if k % 2 else P.WH0)
    for xx in (x0 + w * 0.3, x0 + w * 0.52, x0 + w * 0.74):
        B.R(xx - 1, ya - 12, xx + 1, ya, fill=F.EI1, outline=INK); B.R(xx - 4, ya, xx + 4, ya + 2, fill=F.WARN, outline=INK)


@functools.lru_cache(maxsize=4)
def _burg(w, h, seed):
    B = Bau(w, h, 150)
    fx, fy = w / 640.0, h / 512.0
    X = lambda v: int(round(v * fx)); Y = lambda v: int(round(v * fy))
    yy, xx = np.mgrid[0:h, 0:w]
    hof = K.gras_rgb(xx, yy, seed + 7)
    erde = N.fbm(xx, yy, 60, seed + 8) > 0.42
    hof[erde] = K.pflaster_rgb(xx, yy, seed + 9)[erde]
    B._setz(hof[Y(40):Y(432), X(20):X(620)], X(20), Y(40), rand=False)
    alt = dict(art="alt", textur="bruch")
    # ---- hintere Mauer, Seitenmauern (Wehrgang von oben)
    CH = 56
    B.block(X(20), Y(20), X(620), Y(44), CH, "stein", seed=seed, **alt); B.zinnen(X(20), X(620), Y(44) - CH)
    for x0, x1 in ((X(20), X(46)), (X(594), X(620))):
        B.flach(x0, Y(44) - CH, x1, Y(430) - CH, seed + 1, "stein")
        for y in range(Y(44) - CH + 4, Y(430) - CH - 6, 14):
            xa = x0 if x0 < w / 2 else x1 - 6
            B.R(xa, y, xa + 5, y + 7, fill=F.SS1, outline=INK)
        B.wand(x0, Y(430) - CH, x1, Y(430), seed=seed + 2, **alt)
    # ---- Palas (hinten rechts): Ziegeldach, zum Teil abgedeckt, davor das Gerüst
    PH = 76; px0, px1, py0, py1 = X(236), X(594), Y(44), Y(196)
    B.block(px0, py0, px1, py1, PH, "ziegel", "h", seed + 3, art="festung", textur="quader")
    ox0, ox1, oy0, oy1 = px0 + int((px1 - px0) * 0.52), px1 - 22, py0 - PH + 10, py0 - PH + int((py1 - py0) * 0.46)      # offenes Dachfeld mit Sparren
    B.R(ox0, oy0, ox1, oy1, fill=F.TU1, outline=INK)
    for xq in range(ox0 + 8, ox1, 12): B.R(xq, oy0 + 1, xq + 2, oy1 - 1, fill=P.W1); B.d.line([B.L(xq + 2, oy0 + 1), B.L(xq + 2, oy1 - 1)], fill=P.W3)
    for yq in range(oy0 + 12, oy1, 16): B.d.line([B.L(ox0 + 1, yq), B.L(ox1 - 1, yq)], fill=P.W2)
    B.d.polygon([B.L(ox0 - 14, oy0 + 6), B.L(ox0 + 26, oy0 - 4), B.L(ox0 + 30, oy1 - 18), B.L(ox0 - 10, oy1 - 6)], fill=(66, 120, 190), outline=(40, 80, 140))   # blaue Plane
    B.d.line([B.L(ox0 - 6, oy0 + 12), B.L(ox0 + 24, oy0 + 6)], fill=(110, 160, 220)); B.d.line([B.L(ox0 - 4, oy1 - 20), B.L(ox0 + 26, oy1 - 30)], fill=(40, 80, 140))
    for k in range(5):                                                           # Ziegelstapel auf dem Dach
        B.R(ox1 + 4, oy0 + 6 + k * 9, ox1 + 14, oy0 + 12 + k * 9, fill=P.RT1 if k % 2 else P.RT0, outline=P.RT3)
    fy0, fy1 = py1 - PH, py1
    n = max(3, (px1 - px0) // 62)
    for k in range(n):
        cx = px0 + (k + 0.5) * (px1 - px0) / n
        spitzfenster(B, cx, fy1 - 40, 12, 22); fenster(B, cx, fy1 - 8, 10, 16, gitter=True)
    B.R(px0, fy1 - 36, px1 - 1, fy1 - 34, fill=F.SS0, outline=F.SS5)
    B.quader(px0, fy0, fy1, -1); B.quader(px1 - 1, fy0, fy1, 1)
    _geruest(B, px0 + 10, px1 - 8, fy0 + 4, fy1 + 10, seed)
    # ---- Bergfried (hinten links)
    KH = 150; kx0, kx1, ky0, ky1 = X(46), X(196), Y(34), Y(176)
    B.schatte([(kx1, ky1), (kx1, ky1 - KH), (kx1 + 64, ky1 - KH + 32), (kx1 + 64, ky1 + 20), (kx1, ky1 + 2)])
    B.flach(kx0, ky0 - KH, kx1, ky1 - KH, seed + 4, "stein")
    B.wand(kx0, ky1 - KH, kx1, ky1, "festung", "quader", seed + 5)
    B.quader(kx0, ky1 - KH, ky1, -1, 11); B.quader(kx1 - 1, ky1 - KH, ky1, 1, 11)
    for x in range(kx0 + 14, kx1 - 20, 30):                                       # geflickte Stellen aus Bruchstein
        yq = ky1 - 30 - int(N.hash2(x, 3, seed) * (KH - 70))
        Yq, Xq = np.mgrid[0:14, 0:20]; B._setz(K.wand_rgb(Xq + x, Yq, 14.0, seed + x, 1, "festung", "bruch", 0, False), x, yq, rand=False)
    ccx = (kx0 + kx1) // 2
    B.R(kx0 - 2, ky1 - 96, kx1 + 1, ky1 - 93, fill=F.SS0, outline=F.SS5)
    for sx in (-1, 1): spitzfenster(B, ccx + sx * 30, ky1 - 104, 12, 26)
    B.R(ccx - 2, ky1 - 70, ccx + 2, ky1 - 52, fill=F.SS6); B.R(ccx - 36, ky1 - 50, ccx - 33, ky1 - 36, fill=F.SS6); B.R(ccx + 33, ky1 - 50, ccx + 36, ky1 - 36, fill=F.SS6)
    B.d.pieslice([*B.L(ccx - 12, ky1 - 34), *B.L(ccx + 12, ky1 - 10)], 180, 360, fill=F.SS0, outline=F.SS5); B.R(ccx - 12, ky1 - 22, ccx + 12, ky1 - 1, fill=F.SS0, outline=F.SS5)
    B.d.pieslice([*B.L(ccx - 9, ky1 - 31), *B.L(ccx + 9, ky1 - 13)], 180, 360, fill=P.W2); B.R(ccx - 9, ky1 - 22, ccx + 9, ky1 - 1, fill=P.W2)
    for xq in range(ccx - 6, ccx + 8, 4): B.d.line([B.L(xq, ky1 - 28), B.L(xq, ky1 - 2)], fill=P.W3)
    B.d.line([B.L(ccx - 9, ky1 - 14), B.L(ccx + 9, ky1 - 14)], fill=F.EI2)
    B.zinnen(kx0, kx1, ky1 - KH, 8, 10); B.zinnen(kx0, kx1, ky0 - KH + 8, 8, 10)
    for y in range(ky0 - KH + 12, ky1 - KH - 8, 18):
        B.R(kx0, y, kx0 + 7, y + 9, fill=F.SS1, outline=INK); B.R(kx1 - 8, y, kx1 - 1, y + 9, fill=F.SS3, outline=INK)
    ty = ky0 - KH + 30                                                           # auf der Plattform: Treppenhaus, Luke, Steinhaufen, Unkraut
    B.schatte([(kx0 + 54, ty + 30), (kx0 + 70, ty + 38), (kx0 + 70, ty + 8), (kx0 + 54, ty)])
    B.R(kx0 + 20, ty, kx0 + 54, ty + 30, fill=F.SS2, outline=INK); B.R(kx0 + 20, ty - 12, kx0 + 54, ty + 12, fill=P.RT1, outline=INK)
    for xq in range(kx0 + 24, kx0 + 54, 5): B.d.line([B.L(xq, ty - 11), B.L(xq, ty + 11)], fill=P.RT2)
    B.R(kx0 + 30, ty + 16, kx0 + 40, ty + 29, fill=P.W2, outline=INK)
    B.R(kx1 - 50, ty + 50, kx1 - 28, ty + 68, fill=P.W1, outline=INK); B.d.line([B.L(kx1 - 39, ty + 51), B.L(kx1 - 39, ty + 67)], fill=P.W3); B.R(kx1 - 34, ty + 57, kx1 - 31, ty + 60, fill=F.EI3)
    rngk = N.rnd(seed + 13)
    for k in range(9):
        qx, qy = kx0 + 24 + rngk.uniform(0, 30), ky1 - KH - 30 + rngk.uniform(-6, 6); B.R(qx, qy, qx + 6, qy + 4, fill=(F.SS1, F.SS2, F.SS3)[k % 3], outline=F.SS5)
    for k in range(5): K.busch(B.st.b, *B.L(kx0 + 16 + rngk.uniform(0, kx1 - kx0 - 32), ky0 - KH + 16 + rngk.uniform(0, ky1 - ky0 - 34)), k, int(rngk.integers(3, 6)))
    # ---- Hof mit Baustelle
    _baustelle(B, X(110), Y(210), X(590), Y(400), seed)
    Wd._mauerrest(X(120), seed + 2).lege(B.st.b, B.st.t, X(70) - B.st.ox, Y(300) - B.st.oy)
    D._brunnen("zisterne", 0).lege(B.st.b, B.st.t, X(250) - B.st.ox, Y(340) - B.st.oy)
    # ---- vordere Mauer mit Tor (Bauzaun davor), Ecktürme
    FHh = 56; gy0, gy1 = Y(404), Y(430)
    B.block(X(100), gy0, X(540), gy1, FHh, "stein", seed=seed + 6, **alt); B.zinnen(X(100), X(540), gy1 - FHh)
    gx = X(320)
    B.d.pieslice([*B.L(gx - 26, gy1 - 50), *B.L(gx + 26, gy1 + 2)], 180, 360, fill=F.SS1, outline=INK); B.R(gx - 26, gy1 - 24, gx + 26, gy1 - 1, fill=F.SS1, outline=INK)
    B.d.pieslice([*B.L(gx - 19, gy1 - 43), *B.L(gx + 19, gy1 - 5)], 180, 360, fill=F.TU2); B.R(gx - 19, gy1 - 24, gx + 19, gy1 - 1, fill=F.TU2)
    B.R(gx - 19, gy1 - 8, gx + 19, gy1 - 1, fill=F.TU0)
    for k, xq in enumerate(range(gx - 30, gx + 30, 20)):                          # Bauzaun vor dem Tor
        B.R(xq, gy1 - 26, xq + 19, gy1 - 2, outline=F.GE1)
        for xr in range(xq + 3, xq + 19, 3): B.d.line([B.L(xr, gy1 - 25), B.L(xr, gy1 - 3)], fill=F.GE0)
        B.R(xq - 3, gy1 - 3, xq + 3, gy1, fill=F.AM3, outline=INK)
    B.R(gx - 9, gy1 - 22, gx + 9, gy1 - 12, fill=P.YELLOW, outline=INK); B.d.polygon([B.L(gx, gy1 - 20), B.L(gx - 4, gy1 - 14), B.L(gx + 4, gy1 - 14)], fill=INK)   # Warnschild
    for x0, x1 in ((X(20), X(104)), (X(536), X(620))):
        ty0_, ty1_, TH_ = Y(340), Y(434), 96
        B.schatte([(x1, ty1_), (x1, ty1_ - TH_), (x1 + 44, ty1_ - TH_ + 22), (x1 + 44, ty1_)])
        B.flach(x0, ty0_ - TH_, x1, ty1_ - TH_, seed + 7, "stein")
        B.wand(x0, ty1_ - TH_, x1, ty1_, "festung", "quader", seed + 8 + x0)
        B.quader(x0, ty1_ - TH_, ty1_, -1); B.quader(x1 - 1, ty1_ - TH_, ty1_, 1)
        B.zinnen(x0, x1, ty1_ - TH_); B.zinnen(x0, x1, ty0_ - TH_ + 6)
        hx, hy = (x0 + x1) // 2, (ty0_ + ty1_) // 2 - TH_                          # Luke und Unkraut auf der Plattform
        B.R(hx - 10, hy - 8, hx + 10, hy + 8, fill=P.W1, outline=INK); B.d.line([B.L(hx, hy - 7), B.L(hx, hy + 7)], fill=P.W3); B.R(hx + 4, hy - 1, hx + 7, hy + 1, fill=F.EI3)
        K.busch(B.st.b, *B.L(x0 + 14, ty1_ - TH_ - 16), x0, 5); K.busch(B.st.b, *B.L(x1 - 18, ty0_ - TH_ + 22), x1, 4)
        mx = (x0 + x1) // 2
        B.R(mx - 2, ty1_ - 70, mx + 2, ty1_ - 54, fill=F.SS6); B.R(mx - 2, ty1_ - 36, mx + 2, ty1_ - 22, fill=F.SS6)
        B.R(x0 - 2, ty1_ - 5, x1 + 1, ty1_ - 1, fill=F.SS3, outline=INK)
    for _ in range(1):                                                           # Bewuchs an den Mauerfüßen
        rng = N.rnd(seed + 11)
        for k in range(14): K.busch(B.st.b, *B.L(rng.uniform(X(110), X(530)), Y(432) + rng.uniform(-2, 2)), k, int(rng.integers(4, 7)))
    return B.fertig()


def burg(base, top, x, y, w=640, h=512, seed=0):
    """Burg (Almudaina): Bergfried, Palas mit halb abgedecktem Dach und Baugerüst mit Netz und Schuttrutsche, Ringmauer mit Zinnen, zwei
    Ecktürme, Tor mit Bauzaun, Hof mit Baustelle. Kiste (x, y, w, h) = Grundfläche, empfohlen 20 × 16 Felder; ganz fest."""
    _burg(int(w), int(h), int(seed)).auf(base, top, x, y)


@functools.lru_cache(maxsize=4)
def _bischofspalast(w, h, seed):
    B = Bau(w, h, 80)
    fx, fy = w / 384.0, h / 256.0
    X = lambda v: int(round(v * fx)); Y = lambda v: int(round(v * fy))
    HH = 62; my1 = Y(170)
    yy, xx = np.mgrid[my1:Y(250), 0:X(250)]
    B._setz(K.pflaster_rgb(xx, yy, seed + 3), 0, my1, rand=False)
    B.block(0, 0, w - 1, my1, HH, "ziegel", "h", seed, art="kalk", textur="putz")
    for k, cxk in enumerate((X(70), X(300))):                                    # Schornsteine
        B.R(cxk, Y(40) - HH, cxk + 9, Y(40) - HH + 12, fill=F.KA2, outline=INK); B.R(cxk - 1, Y(40) - HH - 3, cxk + 10, Y(40) - HH, fill=P.RT2, outline=INK)
    fy0 = my1 - HH
    B.R(0, my1 - 7, w - 2, my1 - 1, fill=F.SS3, outline=F.SS5)                     # Sockel
    B.R(0, fy0 + 30, w - 2, fy0 + 32, fill=F.SS1, outline=F.SS4)                   # Gurtgesims
    B.quader(0, fy0, my1, -1); B.quader(w - 2, fy0, my1, 1)
    pxm = X(118)
    n = max(4, w // 64)
    for k in range(n):
        cx = (k + 0.5) * w / n
        if abs(cx - pxm) > 30 or True:
            fenster(B, cx, fy0 + 24, 10, 16, laden=P.PN1 if k % 2 else None)
            B.R(cx - 9, fy0 + 25, cx + 9, fy0 + 27, fill=F.EI3)                    # Balkon mit Gitter
            for xq in range(int(cx) - 9, int(cx) + 10, 3): B.d.line([B.L(xq, fy0 + 20), B.L(xq, fy0 + 25)], fill=F.EI3)
            B.d.line([B.L(cx - 9, fy0 + 20), B.L(cx + 9, fy0 + 20)], fill=F.EI2)
        if abs(cx - pxm) > 34 and cx < X(250): fenster(B, cx, my1 - 14, 10, 14, gitter=True)
    portal(B, pxm, my1 - 1, 22, 34, wappen=False)
    T.wappen(B.d, *B.L(pxm, fy0 + 15), 0.5)
    for sx in (-1, 1): B.R(pxm + sx * 26 - 1, my1 - 30, pxm + sx * 26 + 1, my1 - 24, fill=F.EI3); B.R(pxm + sx * 26 - 2, my1 - 24, pxm + sx * 26 + 2, my1 - 19, fill=(250, 240, 190), outline=INK)
    # ---- Seitenflügel rechts vorn
    WH = 44; wx0 = X(250); wy1 = Y(232)
    B.schatte([(wx0, my1), (wx0 - 0, my1 - WH), (w, my1 - WH), (w, my1)])
    B.block(wx0, my1, w - 1, wy1, WH, "ziegel", "v", seed + 1, art="kalk", textur="putz")
    B.quader(wx0, wy1 - WH, wy1, -1)
    fenster(B, wx0 + (w - wx0) * 0.3, wy1 - 22, 9, 14, laden=P.PN1); fenster(B, wx0 + (w - wx0) * 0.7, wy1 - 22, 9, 14, laden=P.PN1)
    B.R(wx0, wy1 - 6, w - 2, wy1 - 1, fill=F.SS3, outline=F.SS5)
    D._sonnenuhr("wand").lege(B.st.b, B.st.t, wx0 + (w - wx0) // 2 - B.st.ox, wy1 - WH + 30 - B.st.oy)
    # ---- Hof mit Mauer, Gittertor, Baum und Töpfen
    hy1 = Y(250); GH = 20
    B.schatte([(0, my1), (wx0, my1), (wx0, my1 + 10), (0, my1 + 10)])
    for k, (px, py) in enumerate(((X(20), my1 + 14), (X(52), my1 + 12), (X(200), my1 + 14), (X(228), my1 + 30))):
        B.R(px - 4, py - 3, px + 4, py + 4, fill=P.T1, outline=P.T3); K.busch(B.st.b, *B.L(px, py - 6), k + 3, 6, (P.RED, P.PINK, None, P.PURPLE)[k])
    D._brunnen("wand", 0).lege(B.st.b, B.st.t, X(192) - B.st.ox, my1 + 12 - B.st.oy)
    B.wand(0, hy1 - GH, wx0, hy1, "kalk", "putz", seed + 2)
    B.R(0, hy1 - GH - 3, wx0, hy1 - GH, fill=F.SS1, outline=INK)
    gx = X(118)
    B.R(gx - 16, hy1 - GH - 8, gx - 11, hy1 - 1, fill=F.SS2, outline=INK); B.R(gx + 11, hy1 - GH - 8, gx + 16, hy1 - 1, fill=F.SS2, outline=INK)
    B.R(gx - 10, hy1 - GH - 2, gx + 10, hy1 - 1, fill=F.BO2)
    for xq in range(gx - 10, gx + 11, 3): B.d.line([B.L(xq, hy1 - GH - 4), B.L(xq, hy1 - 2)], fill=F.EI3)
    B.d.line([B.L(gx - 10, hy1 - GH + 2), B.L(gx + 10, hy1 - GH + 2)], fill=F.EI2); B.d.line([B.L(gx - 10, hy1 - 6), B.L(gx + 10, hy1 - 6)], fill=F.EI2)
    st = B.fertig(22)
    tx, ty = X(62), my1 + 44                                                     # Orangenbaum im Hof (Krone auf top)
    ImageDraw.Draw(st.b).ellipse([tx - 3 - st.ox, ty - 3 - st.oy, tx + 3 - st.ox, ty + 3 - st.oy], fill=P.TRUNK1, outline=INK)
    K.krone(st.t, tx - st.ox, ty - 16 - st.oy, seed + 2, 20, "ficus")
    dt = ImageDraw.Draw(st.t); rng = N.rnd(seed + 12)
    for _ in range(9):
        a, r = rng.uniform(0, math.tau), rng.uniform(3, 15); dt.rectangle([tx + math.cos(a) * r - st.ox, ty - 16 + math.sin(a) * r - st.oy, tx + math.cos(a) * r + 1 - st.ox, ty - 15 + math.sin(a) * r - st.oy], fill=P.ORANGE)
    return st, (pxm, my1)


def bischofspalast(base, top, x, y, w=384, h=256, seed=0):
    """Bischofspalast: weißer Bau mit Ziegeldach, Sandsteinportal mit Wappen, Balkonfenster, Seitenflügel mit Sonnenuhr, ummauerter Hof mit
    Gittertor, Wandbrunnen und Orangenbaum. Kiste (x, y, w, h) = Grundfläche, empfohlen 12 × 8 Felder; fest. -> {'tuer': (x, y)}"""
    st, (tx, ty) = _bischofspalast(int(w), int(h), int(seed))
    st.auf(base, top, x, y)
    return {"tuer": (int(x) + tx, int(y) + ty)}
