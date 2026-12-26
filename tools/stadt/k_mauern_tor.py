"""Tore und Öffnungen der Festungsmauer, Zugbrücke (gehört zu k_mauern.py). Jedes Tor ist ein Stück Mauer von vorn: Es sitzt auf einer
Mauer, die von links nach rechts läuft und zum unteren Bildrand zeigt."""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw

_H = str(pathlib.Path(__file__).resolve().parent)
if _H not in sys.path: sys.path.append(_H)
import k_mauern_kern as K

N, P, F, INK = K.N, K.P, K.F, K.INK

# art: Breite des Torbaus, Öffnung (Breite, Höhe), Bogen, offen (Durchgang)
TORE = {
    "taules": dict(B=224, ow=64, oh=60, bogen="flach", offen=True),
    "nou": dict(B=144, ow=56, oh=58, bogen="rund", offen=True),
    "pforte": dict(B=56, ow=24, oh=36, bogen="flach", offen=False),
    "tunnel": dict(B=72, ow=36, oh=32, bogen="rund", offen=True),
    "kasematte": dict(B=104, ow=64, oh=34, bogen="segment", offen=True),
}


def statue(d, x, y, h=30, kopf=False):
    """Römische Gewandstatue aus Marmor (ohne Kopf, wie am Tor), Füße bei (x, y)."""
    w = h * 0.22
    d.polygon([(x - w, y), (x - w * 0.9, y - h * 0.62), (x - w * 0.75, y - h * 0.88), (x + w * 0.75, y - h * 0.88), (x + w, y - h * 0.5), (x + w * 0.9, y)], fill=F.MA1, outline=F.MA3)
    d.polygon([(x - w * 0.75, y - h * 0.88), (x - w * 0.2, y - h), (x + w * 0.2, y - h), (x + w * 0.75, y - h * 0.88)], fill=F.MA0, outline=F.MA3)
    d.rectangle([x - 1, y - h - 1, x + 1, y - h], fill=F.MA2)                              # Halsstumpf
    for k, dx in enumerate((-0.6, -0.25, 0.15, 0.5)):                                      # Faltenwurf
        d.line([(x + w * dx, y - h * 0.8 + k), (x + w * (dx - 0.15), y - 2)], fill=F.MA2 if k % 2 else F.MA3)
    d.line([(x - w * 0.7, y - h * 0.78), (x + w * 0.8, y - h * 0.5)], fill=F.MA3)           # Toga quer
    d.line([(x - w * 0.7, y - h * 0.74), (x + w * 0.8, y - h * 0.46)], fill=F.MA0)
    d.rectangle([x + w * 0.5, y - h * 0.56, x + w * 1.05, y - h * 0.46], fill=F.MA0, outline=F.MA3)   # Arm
    if kopf: d.ellipse([x - 2.5, y - h - 6, x + 2.5, y - h], fill=F.MA0, outline=F.MA3)
    d.rectangle([x - w - 2, y, x + w + 2, y + 2], fill=F.MA2, outline=F.MA3)


def wappen(d, x, y, s=1.0):
    """Wappen mit Krone, in Stein gehauen und verblasst bemalt. (x, y) = Mitte."""
    w, h = 13 * s, 16 * s
    d.polygon([(x - w - 5, y - h - 2), (x + w + 5, y - h - 2), (x + w + 5, y + h * 0.5), (x, y + h + 6), (x - w - 5, y + h * 0.5)], fill=F.SS1, outline=F.SS4)
    d.polygon([(x - w, y - h * 0.6), (x + w, y - h * 0.6), (x + w, y + h * 0.3), (x, y + h), (x - w, y + h * 0.3)], fill=F.WG, outline=F.SS6)
    d.rectangle([x - w + 1, y - h * 0.6 + 1, x - 1, y + 1], fill=F.WR); d.polygon([(x + 1, y + 2), (x + w - 1, y + 2), (x + w - 1, y + h * 0.3), (x + 1, y + h - 3)], fill=F.WR)
    for k in range(3): d.line([(x + 2 + k * 4 * s, y - h * 0.6 + 2), (x + 2 + k * 4 * s, y)], fill=F.WR)
    d.rectangle([x - w + 3, y + 4, x - 3, y + 7], fill=F.SS6)
    d.line([(x, y - h * 0.6), (x, y + h)], fill=F.SS6); d.line([(x - w, y + 1), (x + w, y + 1)], fill=F.SS6)
    d.polygon([(x - w * 0.8, y - h * 0.65), (x - w * 0.8, y - h - 1), (x - w * 0.4, y - h * 0.8), (x, y - h - 3), (x + w * 0.4, y - h * 0.8), (x + w * 0.8, y - h - 1), (x + w * 0.8, y - h * 0.65)], fill=F.WG, outline=F.SS6)
    d.point([(x, y - h - 4), (x - w * 0.8, y - h - 2), (x + w * 0.8, y - h - 2)], fill=F.WR)


def _bogen_maske(w, h, x0, x1, y0, y1, bogen):
    """Öffnung als Maske: Rechteck x0…x1, y0…y1 mit rundem, flachem oder gedrücktem Sturz."""
    im = Image.new("L", (w, h), 0); d = ImageDraw.Draw(im)
    r = (x1 - x0) / 2
    if bogen == "rund":
        d.rectangle([x0, y0 + r, x1, y1], fill=1); d.pieslice([x0, y0, x1, y0 + 2 * r], 180, 360, fill=1)
    elif bogen == "segment":
        k = (y1 - y0) * 0.45
        d.rectangle([x0, y0 + k, x1, y1], fill=1); d.chord([x0, y0, x1, y0 + 2 * k + 2], 180, 360, fill=1)
    else:
        d.rectangle([x0, y0 + 3, x1, y1], fill=1); d.chord([x0, y0, x1, y0 + 8], 180, 360, fill=1)
    return np.asarray(im).astype(bool)


@functools.lru_cache(maxsize=64)
def _tor(art, hoehe, seed, dicke, zu):
    T = TORE[art]; B, ow, oh = T["B"], T["ow"], min(T["oh"], hoehe - 24)
    Hh = hoehe; zb = 11
    st = K.Stueck(-B / 2 - 6, -dicke - 8, B / 2 + 12, Hh + 6)
    W, H = st.w, st.h
    Y, X = np.mgrid[0:H, 0:W]; xa, ya = X + st.ox, Y + st.oy
    a = np.zeros((H, W, 4), np.uint8)
    front = (np.abs(xa + 0.5) <= B / 2) & (ya >= 0) & (ya < Hh)
    rgb = K.wand_rgb(xa + 3000, ya, float(Hh), seed + 71, -1 if art in ("taules", "nou") else 0, "festung", "quader", zb)
    a[front, :3] = rgb[front]; a[front, 3] = 255
    G = Image.fromarray(a, "RGBA"); d = ImageDraw.Draw(G)
    L = lambda x, y: (x - st.ox, y - st.oy)
    R = lambda x0, y0, x1, y1, **k: d.rectangle([x0 - st.ox, y0 - st.oy, x1 - st.ox, y1 - st.oy], **k)
    S = F
    # Kanten des Torbaus: Quader im Wechsel
    for sx in (-1, 1):
        for k, y in enumerate(range(zb + 4, Hh - 3, 6)):
            w = 11 if k % 2 else 7
            x0, x1 = (-B / 2, -B / 2 + w) if sx < 0 else (B / 2 - w - 1, B / 2 - 1)
            R(x0, y, x1, y + 5, fill=S.SS1 if sx < 0 else S.SS2); d.line([L(x0, y), L(x1, y)], fill=S.SS4)
            d.point(L(x1 if sx < 0 else x0, y + 2), fill=S.SS4)
    # Brüstung obenauf
    R(-B / 2, -dicke, B / 2 - 1, -1, fill=S.SS1)
    for x in range(int(-B / 2) + 6, int(B / 2), 12): d.line([L(x, -dicke), L(x, -1)], fill=S.SS3)
    d.line([L(-B / 2, -dicke), L(B / 2 - 1, -dicke)], fill=S.SS4); d.line([L(-B / 2, 0), L(B / 2 - 1, 0)], fill=S.SS0)
    xo0, xo1, yo0, yo1 = -ow / 2, ow / 2 - 1, Hh - oh, Hh - 1
    mund = _bogen_maske(W, H, xo0 - st.ox, xo1 - st.ox, yo0 - st.oy, yo1 - st.oy + 1, T["bogen"])
    fw = 9 if art in ("taules", "nou") else 6 if art == "kasematte" else 5

    # ---- Rahmen um die Öffnung
    if T["bogen"] == "flach":
        for k, y in enumerate(range(int(yo0) - 2, Hh, 8)):               # Bossenquader der Gewände
            for sx in (-1, 1):
                w = fw + (3 if k % 2 else 0)
                x0, x1 = (xo0 - w, xo0 - 1) if sx < 0 else (xo1 + 1, xo1 + w)
                R(x0, y, x1, min(Hh - 1, y + 7), fill=S.SS1 if (k + (sx > 0)) % 2 else S.SS0, outline=S.SS4)
                d.line([L(x0 + 1, min(Hh - 1, y + 7) - 1), L(x1 - 1, min(Hh - 1, y + 7) - 1)], fill=S.SS3)
        n = 7 if art == "taules" else 3                                   # Sturz aus Keilsteinen
        for k in range(n):
            x0 = xo0 - fw + k * (ow + 2 * fw) / n; x1 = xo0 - fw + (k + 1) * (ow + 2 * fw) / n - 1
            mitte = k == n // 2
            R(x0, yo0 - (13 if mitte else 11), x1, yo0 + 1, fill=S.SS0 if mitte or k % 2 else S.SS1, outline=S.SS4)
        R(xo0 - fw - 3, yo0 - 15, xo1 + fw + 3, yo0 - 12, fill=S.SS0, outline=S.SS4)                    # Gesims
        d.line([L(xo0 - fw - 3, yo0 - 11), L(xo1 + fw + 3, yo0 - 11)], fill=S.SS5)
    else:
        cx = 0; r = ow / 2
        ky = yo0 + (r if T["bogen"] == "rund" else oh * 0.45)                                         # Kämpferhöhe
        ry = r if T["bogen"] == "rund" else oh * 0.45 + 1
        nst = 11 if art != "tunnel" else 9
        for k in range(nst):                                              # Keilsteine im Bogen
            a0 = math.pi + k * math.pi / nst; a1 = math.pi + (k + 1) * math.pi / nst
            pts = [(cx + math.cos(t) * rr, ky + math.sin(t) * rr * ry / r) for t, rr in ((a0, r), (a1, r), (a1, r + fw + (2 if k == nst // 2 else 0)), (a0, r + fw + (2 if k == nst // 2 else 0)))]
            col = (P.RT1 if k % 2 else P.RT0) if art == "kasematte" else (S.SS3 if k % 2 else S.SS2) if art == "tunnel" else (S.SS0 if k % 2 or k == nst // 2 else S.SS1)
            d.polygon([L(*q) for q in pts], fill=col, outline=S.SS5 if art == "tunnel" else S.SS4)
        for k, y in enumerate(range(int(ky), Hh, 8)):
            for sx in (-1, 1):
                w = fw + (2 if k % 2 else 0)
                x0, x1 = (xo0 - w, xo0 - 1) if sx < 0 else (xo1 + 1, xo1 + w)
                R(x0, y, x1, min(Hh - 1, y + 7), fill=(S.SS2 if art == "tunnel" else S.SS1 if k % 2 else S.SS0), outline=S.SS4)

    # ---- Schmuck
    frei = yo0 - 16 - (zb + 4)                                            # Platz zwischen Gesims und Kordon
    if art == "taules":
        y = yo0 - 17
        if frei >= 16:                                                    # Inschrifttafel
            R(-34, y - 13, 33, y - 1, fill=F.MA1, outline=S.SS5)
            for k in range(3): d.line([L(-30 + (k % 2) * 3, y - 10 + k * 3), L(29 - k * 4, y - 10 + k * 3)], fill=F.MA3)
            y -= 15
        if frei >= 54: wappen(d, -st.ox, y - 22 - st.oy, 1.0)
        elif frei >= 36: wappen(d, -st.ox, y - 13 - st.oy, 0.55)
        for sx in (-1, 1):                                                # Nischen mit den beiden Statuen
            nx = sx * (ow / 2 + fw + 30); ny1 = Hh - 12; nh = min(48, Hh - zb - 30)
            R(nx - 15, ny1 - nh - 16, nx + 15, ny1 + 8, fill=S.SS1, outline=S.SS4)                      # Nischenrahmen
            d.pieslice([*L(nx - 12, ny1 - nh - 10), *L(nx + 12, ny1 - nh + 14)], 180, 360, fill=S.SS5, outline=S.SS6)
            R(nx - 12, ny1 - nh + 2, nx + 12, ny1, fill=S.SS5); d.line([L(nx - 12, ny1 - nh + 2), L(nx - 12, ny1)], fill=S.SS6)
            R(nx + 7, ny1 - nh + 2, nx + 12, ny1, fill=S.SS4)                                           # Licht in der Nische
            R(nx - 14, ny1 + 1, nx + 14, ny1 + 4, fill=S.SS0, outline=S.SS4)                             # Sims
            R(nx - 7, ny1 - 7, nx + 7, ny1, fill=F.MA2, outline=F.MA3)                                  # Sockel
            statue(d, nx - st.ox, ny1 - 8 - st.oy, min(30, nh - 12))
            R(nx - 12, ny1 - nh - 15, nx + 12, ny1 - nh - 12, fill=S.SS0, outline=S.SS4)
    elif art == "nou" and frei >= 30:
        wappen(d, -st.ox, yo0 - fw - 22 - st.oy, 0.6)
    elif art == "kasematte":
        R(-3, yo0 - 22, 3, yo0 - 13, fill=F.EI2, outline=INK); R(-2, yo0 - 20, 2, yo0 - 15, fill=(250, 240, 190))   # Laterne
        for sx in (-1, 1): R(sx * (ow / 2 + 14) - 1, Hh - 30, sx * (ow / 2 + 14) + 1, Hh - 20, fill=S.SS6)          # Lüftungsschlitze
    d.line([L(-B / 2, 0), L(-B / 2, Hh - 1)], fill=INK); d.line([L(B / 2 - 1, 0), L(B / 2 - 1, Hh - 1)], fill=INK)
    d.line([L(-B / 2, Hh - 1), L(B / 2 - 1, Hh - 1)], fill=INK); d.line([L(-B / 2, -dicke - 1), L(B / 2 - 1, -dicke - 1)], fill=INK)
    d.line([L(-B / 2, -dicke), L(-B / 2, 0)], fill=INK); d.line([L(B / 2 - 1, -dicke), L(B / 2 - 1, 0)], fill=INK)

    # ---- Öffnung
    g = np.asarray(G).copy()
    vorn = g.copy()
    if T["offen"] and not zu:
        tief = np.clip((Hh - ya) / max(1.0, oh), 0, 1)                    # 0 an der Schwelle, 1 am Sturz
        dunkel = np.empty((H, W, 3), np.uint8); dunkel[:] = F.TU3
        dunkel[tief < 0.62] = F.TU2; dunkel[tief < 0.36] = F.TU1; dunkel[tief < 0.14] = F.TU0
        fuge = ((ya % 7 == 0) | ((xa + (ya // 7) * 5) % 13 == 0)) & (tief < 0.5)
        dunkel[fuge & (tief < 0.14)] = F.TU1; dunkel[fuge & (tief >= 0.14) & (tief < 0.36)] = F.TU2
        dunkel[(tief > 0.36) & (tief < 0.4) & ((xa + ya) % 2 == 0)] = F.TU1
        dunkel[(tief > 0.62) & (tief < 0.66) & ((xa + ya) % 2 == 0)] = F.TU2
        lai = mund & (xa < xo0 + 5) & (tief < 0.9)                         # Laibung links im Licht, rechts im Schatten
        dunkel[lai] = F.SS4; dunkel[lai & (ya % 8 == 0)] = F.SS5
        dunkel[mund & (xa > xo1 - 4) & (tief < 0.9)] = F.TU2
        g[mund, :3] = dunkel[mund]
        gang = (np.abs(xa + 0.5) < ow / 2) & (ya < Hh) & (ya >= -dicke) & ~mund      # Boden des Durchgangs unter der Mauer (unter top)
        g[gang, :3] = F.TU3; g[gang, 3] = 255
        deck = (np.abs(xa + 0.5) < ow / 2 + fw + 3) & (ya < yo0 + oh * 0.5) & ~mund & (vorn[..., 3] > 0)
        t = np.zeros_like(g); t[deck] = vorn[deck]
        st.t = Image.fromarray(t, "RGBA")
    G = Image.fromarray(g, "RGBA"); d = ImageDraw.Draw(G)
    if art == "pforte" or zu:                                             # Holztür mit Beschlag
        for x in range(int(xo0), int(xo1) + 1):
            for y in range(int(yo0), Hh):
                if mund[y - st.oy, x - st.ox]: G.putpixel(L(x, y), (*((P.W2 if (x - int(xo0)) % 6 == 0 else P.W1 if (x // 6 + y // 9) % 2 else P.W0)), 255))
        d = ImageDraw.Draw(G)
        for y in (yo0 + oh * 0.3, yo0 + oh * 0.75):
            d.line([L(xo0, y), L(xo1, y)], fill=F.EI2); d.line([L(xo0, y + 1), L(xo1, y + 1)], fill=F.EI3)
            for x in range(int(xo0) + 3, int(xo1), 6): d.point(L(x, y - 1), fill=F.EI0)
        d.ellipse([*L(xo1 - 8, yo0 + oh * 0.5 - 2), *L(xo1 - 4, yo0 + oh * 0.5 + 2)], outline=F.EI3)
        d.line([L(0 if ow > 30 else xo0, yo0 + 2), L(0 if ow > 30 else xo0, Hh - 1)], fill=P.W3)
        R(xo0 - 4, Hh - 3, xo1 + 4, Hh - 1, fill=F.BO1, outline=S.SS5)                                   # Schwelle
    elif art == "kasematte":                                              # Gitter, ein Flügel offen
        for x in range(int(xo0) + 3, int(xo0 + ow * 0.6), 5):
            for y in range(int(yo0), Hh):
                if mund[y - st.oy, x - st.ox]: G.putpixel(L(x, y), (*F.EI1, 255))
        d = ImageDraw.Draw(G)
        for y in (Hh - 6, Hh - oh * 0.55): d.line([L(xo0 + 1, y), L(xo0 + ow * 0.6, y)], fill=F.EI2)
        d.line([L(xo0 + ow * 0.6, yo0 + 6), L(xo0 + ow * 0.6, Hh - 1)], fill=F.EI3, width=2)
    elif art == "tunnel":                                                 # Rinnsal und loses Geröll davor
        d.line([L(-3, Hh - 1), L(-5, Hh + 3)], fill=S.SS5)
        for x, y in ((-12, Hh + 1), (9, Hh + 2), (15, Hh)): d.polygon([L(x - 2, y), L(x, y - 2), L(x + 3, y), L(x + 1, y + 2)], fill=S.SS3, outline=S.SS6)
    st.b = G
    st.s[max(0, 4 - st.oy):Hh - st.oy + 3, int(B / 2) - st.ox:int(B / 2) - st.ox + 5] = True
    return st


def tor(base, top, x, y, hoehe, art="taules", seed=0, *, bruestung=11, zu=False):
    """Tor in der Mauer. (x, y) = Mitte des Tors an der Außenkante der Mauerkrone; die Schwelle liegt `hoehe` Pixel darunter.
    art: 'taules' (Portal de ses Taules: Wappen, Inschrift, zwei Statuen in Nischen), 'nou' (Portal Nou: Rundbogen), 'pforte' (Holztür, zu),
    'tunnel' (rohes Mundloch), 'kasematte' (flacher Ziegelbogen mit Gitter). Offene Tore: Der Durchgang ist so breit wie die Öffnung und läuft
    unter der Mauer bis hinter die Brüstung; die Mauer darüber liegt auf top. -> (x0, y0, x1, y1) des Durchgangs im Bild oder None."""
    T = TORE[art]
    _tor(art, int(hoehe), int(seed), int(bruestung), bool(zu)).auf(base, top, x, y)
    if not T["offen"] or zu: return None
    return (int(x - T["ow"] / 2), int(y - bruestung), int(x + T["ow"] / 2), int(y + hoehe))


@functools.lru_cache(maxsize=32)
def _zugbruecke(breite, laenge, seed, ketten):
    b = breite / 2
    st = K.Stueck(-b - 14, -60, b + 30, laenge + 24)
    d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    rng = N.rnd(seed + 91)
    d.rectangle([*L(-b, 0), *L(b - 1, laenge)], fill=P.W1)
    for y in range(0, int(laenge), 6):                                    # Bohlen quer zur Laufrichtung
        c = (P.W0, P.W1, P.W1, P.W2)[int(rng.integers(0, 4))]
        d.rectangle([*L(-b + 4, y + 1), *L(b - 5, y + 5)], fill=c)
        d.line([L(-b + 4, y), L(b - 5, y)], fill=P.W3)
        x = int(rng.integers(int(-b) + 8, int(b) - 8)); d.line([L(x, y + 1), L(x, y + 5)], fill=P.W2)
        d.point([L(-b + 6, y + 3), L(b - 7, y + 3)], fill=F.EI3)
    for sx in (-1, 1):                                                    # Längsbalken
        x0 = -b if sx < 0 else b - 4
        d.rectangle([*L(x0, 0), *L(x0 + 3, laenge)], fill=P.W2, outline=INK); d.line([L(x0 + 1, 1), L(x0 + 1, laenge - 1)], fill=P.W1 if sx < 0 else P.W3)
    for y in (laenge * 0.22, laenge * 0.72):                              # Eisenbänder
        d.rectangle([*L(-b, y), *L(b - 1, y + 2)], fill=F.EI2, outline=F.EI3)
    d.rectangle([*L(-b - 3, laenge), *L(b + 2, laenge + 7)], fill=F.SS2, outline=INK)                  # Auflager am Grabenrand
    d.line([L(-b - 2, laenge + 1), L(b + 1, laenge + 1)], fill=F.SS0); d.line([L(-b - 2, laenge + 4), L(b + 1, laenge + 4)], fill=F.SS4)
    d.line([L(-b, 0), L(b - 1, 0)], fill=INK)
    st.wirf(16)
    if ketten:
        dt = st.dt()
        for sx in (-1, 1):
            x0, y0, x1, y1 = sx * (b - 2), laenge - 8, sx * (b + 6), -52
            n = int(math.hypot(x1 - x0, y1 - y0) / 3)
            for k in range(n + 1):
                t = k / n; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t + math.sin(t * math.pi) * 6        # die Kette hängt leicht durch
                dt.rectangle([*L(x, y), *L(x + 1, y + 1)], fill=F.EI3 if k % 2 else F.EI1)
            d.ellipse([*L(x0 - 2, y0 - 2), *L(x0 + 2, y0 + 2)], fill=F.EI2, outline=INK)
    return st


def zugbruecke(base, top, x, y, breite=64, laenge=96, seed=0, ketten=True):
    """Zugbrücke über den Graben. (x, y) = Mitte der Torschwelle; die Bohlen laufen `laenge` Pixel nach unten. Begehbar; die Ketten liegen auf top."""
    _zugbruecke(int(breite), int(laenge), int(seed), bool(ketten)).auf(base, top, x, y)
