"""Festungsmauer, Bollwerk, Stützmauer, Wehrgang, Graben, Böschung, Rampe, Wachttürmchen, Mauerreste (gehört zu k_mauern.py)."""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

_H = str(pathlib.Path(__file__).resolve().parent)
if _H not in sys.path: sys.path.append(_H)
import k_mauern_kern as K

N, P, F, INK = K.N, K.P, K.F, K.INK

# Arten der Mauer: Farbreihe, Textur, Böschung (waagerechter Anlauf je Pixel Höhe), Brüstungsdicke, Brüstungshöhe, Zone über dem Gesims
ARTEN = {
    "festung": dict(rampe="festung", textur="quader", boesch=0.16, dicke=11, ph=6, kordon=11),
    "stuetz": dict(rampe="festung", textur="bruch", boesch=0.05, dicke=6, ph=4, kordon=0),
    "kalk": dict(rampe="kalk", textur="putz", boesch=0.03, dicke=6, ph=4, kordon=0),
    "alt": dict(rampe="alt", textur="bruch", boesch=0.08, dicke=9, ph=5, kordon=0),
}


def _teile(pts, hs, maxlen=256.0):
    """Lange Strecken unterteilen. -> Punkte, Höhen, echte Ecke je Punkt"""
    out, oh, eck = [pts[0]], [hs[0]], [True]
    for (a, b, ha, hb) in zip(pts, pts[1:], hs, hs[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        k = max(1, int(math.ceil(L / maxlen)))
        for j in range(1, k + 1):
            t = j / k
            out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)); oh.append(ha + (hb - ha) * t); eck.append(j == k)
    return out, oh, eck


def mauer(base, top, linie, hoehe, seite="rechts", seed=0, *, art="festung", boeschung=None, bruestung=None, scharten=0, zinnen=False,
          gang=0, bewuchs=0.5, kordon=None, fuss=True):
    """Mauer entlang eines Linienzugs. linie = Außenkante der Mauerkrone (Pixel); die Wandfläche fällt von dort `hoehe` Pixel nach unten ins Bild.
    hoehe: Zahl oder je Punkt eine (Mauer am Hang). seite: auf welcher Seite der Laufrichtung es hinuntergeht ('rechts': Linie von links nach
    rechts gezeichnet, Wand zeigt zum unteren Bildrand). Rückseiten (Wand zeigt nach oben) zeigen nur die Brüstung von innen."""
    A = ARTEN[art]
    pts = [(float(x), float(y)) for x, y in linie]
    if len(pts) < 2: return
    hs = [float(hoehe)] * len(pts) if np.isscalar(hoehe) else [float(v) for v in hoehe]
    zu = len(pts) > 3 and pts[0] == pts[-1]
    wx, wy = math.floor(pts[0][0]), math.floor(pts[0][1])               # ab hier relativ zum ersten Punkt rechnen: in jedem Fenster dieselben Zahlen
    pts = [(round(x - wx, 3), round(y - wy, 3)) for x, y in pts]
    pts, hs, eck = _teile(pts, hs)
    sg = 1.0 if seite == "rechts" else -1.0
    Pk = np.array(pts); Hs = np.array(hs); n = len(Pk)
    boesch = A["boesch"] if boeschung is None else boeschung
    dicke = A["dicke"] if bruestung is None else bruestung
    zb = A["kordon"] if kordon is None else kordon
    aus = K.gehrung(Pk, zu) * sg
    Fu = Pk.copy(); Fu[:, 0] += aus[:, 0] * Hs * boesch; Fu[:, 1] += Hs      # Anlauf nur seitwärts: Die Wand ist im Bild genau `hoehe` hoch
    In = Pk - aus * dicke; In2 = Pk - aus * (dicke + gang)
    e = np.diff(Pk, axis=0); L = np.hypot(e[:, 0], e[:, 1])
    cum = np.concatenate([[0.0], np.cumsum(L)])
    Dm = ((Fu[:-1] - Pk[:-1]) + (Fu[1:] - Pk[1:])) / 2
    vis = (e[:, 0] * Dm[:, 1] - e[:, 1] * Dm[:, 0]) * sg > 1.5 * np.maximum(L, 1e-6)
    flag = []
    for i in range(n):
        a = i - 1 if i > 0 else (n - 2 if zu else None); b = i if i < n - 1 else (0 if zu else None)
        va = bool(vis[a]) if a is not None else False; vb = bool(vis[b]) if b is not None else False
        sal = a is not None and b is not None and (e[a][0] * e[b][1] - e[a][1] * e[b][0]) * sg < -0.08 * L[a] * L[b]
        flag.append((1 if va != vb else 0) | (2 if eck[i] and sal and (va or vb) else 0) | (4 if eck[i] else 0))
    par = (sg, int(seed), art, round(float(dicke), 2), A["ph"], int(scharten), bool(zinnen), int(zb), round(float(bewuchs), 2), bool(fuss), round(float(gang), 2))
    stuecke = []
    i = 0
    while i < n - 1:
        j = i + 1
        while j < n - 1 and cum[j + 1] - cum[i] <= 640: j += 1
        ax, ay = math.floor(Pk[i][0]), math.floor(Pk[i][1])
        sl = slice(i, j + 1)
        alle = np.vstack([Pk[sl], Fu[sl], In2[sl]])
        if (alle[:, 0].max() + wx + 80 > 0 and alle[:, 1].max() + wy + 60 > 0 and alle[:, 0].min() + wx - 20 < base.width and alle[:, 1].min() + wy - 20 < base.height):
            geo = np.column_stack([Pk[sl] - (ax, ay), Fu[sl] - (ax, ay), In[sl] - (ax, ay), In2[sl] - (ax, ay), Hs[sl]])
            st = _mauer_stueck(tuple(map(tuple, np.round(geo, 2))), tuple(bool(v) for v in vis[i:j]), tuple(flag[i:j + 1]), round(float(cum[i]), 2), i, par)
            stuecke.append((st, ax + wx, ay + wy))
        i = j
    for st, ax, ay in stuecke: st.schatte(base, ax, ay)
    for st, ax, ay in stuecke: st.lege(base, top, ax, ay)


@functools.lru_cache(maxsize=512)
def _mauer_stueck(geo, vis, flag, u0, i0, par):
    sg, seed, art, dicke, ph, scharten, zinnen, zb, bewuchs, fuss, gang = par
    A = ARTEN[art]; rampe = K.RAMPEN[A["rampe"]]
    R = lambda k: tuple(int(v) for v in rampe[k])
    G = np.array(geo)
    Pk, Fu, In, In2, Hs = G[:, 0:2], G[:, 2:4], G[:, 4:6], G[:, 6:8], G[:, 8]
    n = len(Pk); hmax = float(Hs.max()); r = int(min(40, hmax * 0.35))
    alle = np.vstack([Pk, Fu, In, In2])
    st = K.Stueck(alle[:, 0].min() - 16, alle[:, 1].min() - 16, alle[:, 0].max() + 18 + r, alle[:, 1].max() + 18 + r // 2)
    W, H = st.w, st.h
    arr = np.zeros((H, W, 4), np.uint8); wand = np.zeros((H, W), bool)
    e = np.diff(Pk, axis=0); L = np.hypot(e[:, 0], e[:, 1]); L[L == 0] = 1e-6
    cum = u0 + np.concatenate([[0.0], np.cumsum(L)])
    sp = 14 if zinnen else scharten

    def fenster(quad):
        xs = [q[0] - st.ox for q in quad]; ys = [q[1] - st.oy for q in quad]
        x0, y0 = max(0, int(math.floor(min(xs))) - 1), max(0, int(math.floor(min(ys))) - 1)
        x1, y1 = min(W, int(math.ceil(max(xs))) + 2), min(H, int(math.ceil(max(ys))) + 2)
        if x1 <= x0 or y1 <= y0: return None
        m = K.poly_maske(x1 - x0, y1 - y0, [(x - x0, y - y0) for x, y in zip(xs, ys)])
        Y, X = np.mgrid[y0:y1, x0:x1]
        return x0, y0, x1, y1, m, X + st.ox + 0.5, Y + st.oy + 0.5

    # ---- Wehrgang (Pflaster hinter der Brüstung)
    if gang > 0:
        for i in range(n - 1):
            f = fenster([In[i], In[i + 1], In2[i + 1], In2[i]])
            if not f: continue
            x0, y0, x1, y1, m, X, Y = f
            s, t = K.lage(In[i], In[i + 1], In2[i], In2[i + 1], X, Y)
            rgb = K.pflaster_rgb(cum[i] + s * L[i], t * gang, seed + 3)
            sub = arr[y0:y1, x0:x1]; sub[m, :3] = rgb[m]; sub[m, 3] = 255
    pflaster = Image.fromarray(arr)
    arr = np.zeros((H, W, 4), np.uint8)

    # ---- Wandflächen, hinten zuerst
    for i in sorted(range(n - 1), key=lambda i: Pk[i][1] + Pk[i + 1][1]):
        if not vis[i]: continue
        f = fenster([Pk[i], Pk[i + 1], Fu[i + 1], Fu[i]])
        if not f: continue
        x0, y0, x1, y1, m, X, Y = f
        s, t = K.lage(Pk[i], Pk[i + 1], Fu[i], Fu[i + 1], X, Y)
        Hh = Hs[i] + s * (Hs[i + 1] - Hs[i]); V = t * Hh; U = cum[i] + s * L[i]
        nx = sg * (-e[i][1]) / L[i]
        ton = 1 if nx > 0.45 else -1 if nx < -0.45 else 0
        rgb = K.wand_rgb(U, V, Hh, seed, ton, A["rampe"], A["textur"], zb)
        if not zb:                                                   # Stützmauer: Decksteine oben
            rgb[V < 1.2] = rampe[0]; rgb[(V >= 1.2) & (V < 3.2)] = rampe[1]; rgb[(V >= 3.2) & (V < 4.2)] = rampe[4]
        if sp:
            du = np.abs(((U + sp / 2) % sp) - sp / 2)
            frei = ((s * L[i] > 10) | (not flag[i] & 4)) & (((1 - s) * L[i] > 10) | (not flag[i + 1] & 4))
            tief = 5 if zinnen else max(4, zb - 1)
            lue = frei & (V < tief) & (du < (3.5 if zinnen else 8 - 3.5 * V / tief))
            rgb[lue] = rampe[5]; rgb[lue & (V > tief - 2)] = rampe[3]
        sub = arr[y0:y1, x0:x1]; sub[m, :3] = rgb[m]; sub[m, 3] = 255; wand[y0:y1, x0:x1] |= m
    im = Image.fromarray(arr); d = ImageDraw.Draw(im)
    Lp = lambda p: (p[0] - st.ox, p[1] - st.oy)

    # ---- Eckverstärkung: lange und kurze Quader im Wechsel
    q = Image.new("RGBA", (W, H)); dq = ImageDraw.Draw(q)
    for i in range(n):
        if not flag[i] & 2 or Hs[i] < 14: continue
        (xa, ya), (xb, yb) = Lp(Pk[i]), Lp(Fu[i])
        rows = max(2, int(Hs[i] // 5)); dy = (yb - ya) / rows
        for k in range(int(math.ceil((zb + 4) / 5)) if zb else 1, rows):
            y = ya + k * dy; x = xa + (xb - xa) * (k + 0.5) / rows
            a, b = (10, 6) if k % 2 else (6, 10)
            dq.rectangle([x - a, y, x - 1, y + dy], fill=R(1)); dq.rectangle([x, y, x + b, y + dy], fill=R(2))
            dq.line([(x - a, y), (x + b, y)], fill=R(4))
            dq.point([(x - a, y + 1), (x + b, y + 2)], fill=R(4))
        dq.line([(xa, ya), (xb, yb)], fill=R(3))
    qa = np.asarray(q).copy(); qa[~wand] = 0
    im.alpha_composite(Image.fromarray(qa))

    # ---- Bewuchs in der Wand: Kapernbüsche in den Fugen, mit Schmutzfahne darunter
    for i in range(n - 1):
        if not vis[i] or not bewuchs: continue
        rng = N.rnd(seed * 7919 + (i0 + i) * 31 + 5)
        fl = L[i] * (Hs[i] + Hs[i + 1]) / 2
        for _ in range(int(rng.poisson(bewuchs * fl / 9000.0))):
            s = rng.uniform(0.0, 1.0); t = rng.uniform(0.3, 0.9); Rb = int(rng.integers(4, 8)); var = int(rng.integers(0, 9))
            if min(s, 1 - s) * L[i] < Rb + 4: continue
            a = Pk[i] + s * e[i]; b = Fu[i] + s * (Fu[i + 1] - Fu[i])
            hh = Hs[i] + s * (Hs[i + 1] - Hs[i])
            if hh * (1 - t) < Rb + 3 or hh * t < zb + Rb + 5: continue
            x, y = Lp(a + t * (b - a))
            d.ellipse([x - Rb + 2, y, x + Rb + 2, y + Rb + 3], fill=R(4))
            d.line([(x, y + Rb), (x, y + Rb + 5 + int(rng.integers(0, 8)))], fill=R(4))
            K.busch(im, x, y, var, Rb, P.PAPER if rng.random() < 0.3 else None)
    d = ImageDraw.Draw(im)

    # ---- Brüstung: Innenseite (wo sie zum Betrachter zeigt), Deckfläche, Decksteinfugen, Scharten
    for i in range(n - 1):
        if -sg * e[i][0] / L[i] > 0.15:                               # Innennormale zeigt nach unten
            a, b = Lp(In[i]), Lp(In[i + 1])
            d.polygon([a, b, (b[0], b[1] + ph), (a[0], a[1] + ph)], fill=R(3))
            d.line([(a[0], a[1] + ph), (b[0], b[1] + ph)], fill=R(5))
            k = math.ceil(cum[i] / 13) * 13
            while k < cum[i + 1]:
                t = (k - cum[i]) / L[i]; x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t
                d.line([(x, y + 1), (x, y + ph - 1)], fill=R(4)); k += 13
    for i in range(n - 1):
        d.polygon([Lp(Pk[i]), Lp(Pk[i + 1]), Lp(In[i + 1]), Lp(In[i])], fill=R(1))
    for i in range(n - 1):
        k = math.ceil(cum[i] / 12) * 12
        while k < cum[i + 1]:
            t = (k - cum[i]) / L[i]
            d.line([Lp(Pk[i] + t * e[i]), Lp(In[i] + t * (In[i + 1] - In[i]))], fill=R(3)); k += 12
        if sp:
            wo, wi = (6, 6) if zinnen else (16, 8)
            u = e[i] / L[i]
            k = math.ceil((cum[i] + 10) / sp) * sp
            while k < cum[i + 1] - 10:
                t = (k - cum[i]) / L[i]; a = Pk[i] + t * e[i]; b = In[i] + t * (In[i + 1] - In[i])
                if zinnen: b = a + (b - a) * 0.55
                poly = [Lp(a - u * wo / 2), Lp(a + u * wo / 2), Lp(b + u * wi / 2), Lp(b - u * wi / 2)]
                d.polygon(poly, fill=R(3))
                d.line([poly[0], poly[3]], fill=R(4)); d.line([poly[1], poly[2]], fill=R(0))
                k += sp
    for i in range(n - 1):
        d.line([Lp(In[i]), Lp(In[i + 1])], fill=R(4) if -sg * e[i][0] / L[i] <= 0.15 else R(0))
        if vis[i]:
            a, b = Lp(Pk[i]), Lp(Pk[i + 1])
            d.line([a, b], fill=R(0))
            d.line([Lp(Fu[i]), Lp(Fu[i + 1])], fill=INK)
        else:
            d.line([Lp(Pk[i]), Lp(Pk[i + 1])], fill=INK)
    for i in range(n):
        if flag[i] & 1: d.line([Lp(Pk[i]), Lp(Fu[i])], fill=INK)

    # ---- Fuß: Grasbüschel und Büsche an der Wand
    if fuss:
        for i in range(n - 1):
            if not vis[i]: continue
            rng = N.rnd(seed * 4099 + (i0 + i) * 17 + 9)
            k = rng.uniform(3, 12)
            while k < L[i] - 3:
                x, y = Lp(Fu[i] + (k / L[i]) * (Fu[i + 1] - Fu[i]))
                v = rng.random()
                if v < 0.08 and 10 < k < L[i] - 10: K.busch(im, x, y - 2, int(rng.integers(0, 9)), int(rng.integers(5, 9))); d = ImageDraw.Draw(im)
                elif v < 0.6:
                    c = (P.G3, P.G4, P.OL2, F.BG3)[int(rng.integers(0, 4))]
                    for j in range(int(rng.integers(2, 5))):
                        xx = x + j * 2 - 3; d.line([(xx, y + 1), (xx + int(rng.integers(-1, 2)), y - int(rng.integers(2, 6)))], fill=c)
                k += rng.uniform(5, 16)
    # ---- Schatten: die Wand wirft ihn nur nach außen (hinunter), innen wirft nur die Brüstung einen kurzen
    li = Image.new("L", (W, H), 0); lb = Image.new("L", (W, H), 0); dl, dbm = ImageDraw.Draw(li), ImageDraw.Draw(lb)
    weit = Pk + (In - Pk) / max(dicke, 0.01) * (dicke + r + 60)
    for i in range(n - 1):
        dl.polygon([Lp(Pk[i]), Lp(Pk[i + 1]), Lp(weit[i + 1]), Lp(weit[i])], fill=1)
        dbm.polygon([Lp(Pk[i]), Lp(Pk[i + 1]), Lp(In[i + 1]), Lp(In[i])], fill=1)
    innen = np.asarray(li) > 0; band = np.asarray(lb) > 0
    alles = np.asarray(im)[..., 3] > 0
    kurz = K.wurf(band, ph + 2) & innen & ~alles
    st.s = (K.wurf(alles, r) & ~innen) | kurz
    pa = np.asarray(pflaster).copy(); km = kurz & (pa[..., 3] > 0)
    pa[km, :3] = (pa[km, :3] * 0.66 + np.array(P.SHADOW) * 0.34).astype(np.uint8)
    pflaster = Image.fromarray(pa)
    pflaster.alpha_composite(im)
    st.b = pflaster
    return st


def wehrgang(base, top, linie, breite, seite="rechts", seed=0, *, art="festung", scharten=0):
    """Nur Brüstung und Pflaster ohne Wandfläche (für Mauerkronen, deren Wand ein anderer Baustein zeichnet)."""
    mauer(base, top, linie, 0.001, seite, seed, art=art, gang=breite, scharten=scharten, bewuchs=0, fuss=False)


def stuetzmauer(base, top, linie, hoehe, seite="rechts", seed=0, *, art="stuetz", bewuchs=0.8):
    """Stützmauer im Ort: Bruchstein mit Decksteinen ('stuetz'), gekalkt mit abgeplatztem Putz ('kalk') oder alte Mauer ('alt')."""
    mauer(base, top, linie, hoehe, seite, seed, art=art, bewuchs=bewuchs)


def _poly_fuelle(base, punkte, rgb_fn):
    """Vieleck mit Textur füllen; Texturkoordinaten ab dem ersten Punkt (gleiches Bild in jedem Fenster)."""
    ax, ay = math.floor(punkte[0][0]), math.floor(punkte[0][1])
    xs = [p[0] for p in punkte]; ys = [p[1] for p in punkte]
    x0, y0 = max(0, int(math.floor(min(xs)))), max(0, int(math.floor(min(ys))))
    x1, y1 = min(base.width, int(math.ceil(max(xs))) + 1), min(base.height, int(math.ceil(max(ys))) + 1)
    if x1 <= x0 or y1 <= y0: return
    m = K.poly_maske(x1 - x0, y1 - y0, [(x - x0, y - y0) for x, y in punkte])
    Y, X = np.mgrid[y0:y1, x0:x1]
    rgb = rgb_fn(X - ax, Y - ay)
    a = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); a[m, :3] = rgb[m]; a[m, 3] = 255
    K.setze(base, Image.fromarray(a), x0, y0)


def bollwerk(base, top, punkte, hoehe, seite="rechts", seed=0, *, scharten=96, tuerme="auto", art="festung", bewuchs=0.5):
    """Bollwerk: Vieleck der Kronen-Außenkante (offen: Anschluss an die Kurtine an beiden Enden). Zeichnet die Plattform (begehbar),
    die Mauer ringsum mit Kanonenscharten und Wachttürmchen an den Spitzen (tuerme: 'auto', Liste von Punktnummern oder None)."""
    pts = [(float(x), float(y)) for x, y in punkte]
    _poly_fuelle(base, pts, lambda X, Y: K.pflaster_rgb(X, Y, seed + 3))
    mauer(base, top, pts, hoehe, seite, seed, art=art, scharten=scharten, bewuchs=bewuchs)
    idx = []
    if tuerme == "auto" and len(pts) > 2:                                # die Spitze: der Punkt, der am weitesten vor der Kurtine liegt
        (ax, ay), (bx, by) = pts[0], pts[-1]
        if (ax, ay) == (bx, by): (bx, by) = pts[len(pts) // 2]
        L = math.hypot(bx - ax, by - ay) or 1
        idx = [max(range(1, len(pts) - 1), key=lambda i: abs((pts[i][0] - ax) * (by - ay) - (pts[i][1] - ay) * (bx - ax)) / L)]
    elif tuerme: idx = list(tuerme)
    for i in idx: wachtturm(base, top, pts[i][0], pts[i][1], seed + i)


@functools.lru_cache(maxsize=32)
def _wachtturm(seed):
    st = K.Stueck(-20, -48, 21, 20)
    d = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    S = F
    # Kragstein unter dem Türmchen (hängt vor der Wand)
    d.polygon([L(-12, 2), L(12, 2), L(5, 15), L(-5, 15)], fill=S.SS3, outline=INK)
    d.line([L(-10, 5), L(10, 5)], fill=S.SS4); d.line([L(-8, 9), L(8, 9)], fill=S.SS4); d.line([L(-6, 12), L(6, 12)], fill=S.SS5)
    # rundes Türmchen: links im Licht, rechts im Schatten
    d.rectangle([*L(-13, -24), *L(13, 2)], fill=S.SS2, outline=INK)
    d.rectangle([*L(-12, -23), *L(-7, 1)], fill=S.SS1); d.rectangle([*L(-12, -23), *L(-11, 1)], fill=S.SS0)
    d.rectangle([*L(6, -23), *L(12, 1)], fill=S.SS3); d.rectangle([*L(10, -23), *L(12, 1)], fill=S.SS4)
    for y in (-19, -14, -9, -4): d.line([L(-12, y), L(12, y)], fill=S.SS4)
    for x, y in ((-4, -23), (5, -19), (-8, -14), (2, -9), (-3, -4), (8, -14), (7, -4)): d.line([L(x, y), L(x, y + 4)], fill=S.SS4)
    d.rectangle([*L(-1, -18), *L(1, -8)], fill=S.SS6); d.rectangle([*L(-3, -14), *L(3, -12)], fill=S.SS6)      # Sehschlitz als Kreuz
    d.rectangle([*L(-15, -27), *L(15, -24)], fill=S.SS0, outline=INK)                # Gesims
    d.line([L(-14, -24), L(14, -24)], fill=S.SS4)
    # Kuppel mit Knauf
    d.pieslice([*L(-13, -41), *L(13, -13)], 180, 360, fill=S.SS2, outline=INK)
    d.pieslice([*L(-11, -39), *L(3, -15)], 180, 295, fill=S.SS1)
    d.pieslice([*L(-9, -37), *L(-3, -17)], 185, 265, fill=S.SS0)
    d.arc([*L(-13, -41), *L(13, -13)], 300, 360, fill=S.SS5)
    d.rectangle([*L(-14, -28), *L(14, -27)], fill=S.SS3); d.line([L(-15, -27), L(15, -27)], fill=INK)
    d.rectangle([*L(-1, -44), *L(1, -41)], fill=S.SS3, outline=INK); d.ellipse([*L(-3, -48), *L(3, -43)], fill=S.SS1, outline=INK)
    st.wirf(12)
    st.oben_ab(-11)
    return st


def wachtturm(base, top, x, y, seed=0):
    """Wachttürmchen (Garita) an der Spitze eines Bollwerks. (x, y) = Ecke der Kronen-Außenkante. 1 × 1 Feld, fest; die Kuppel liegt auf top."""
    _wachtturm(int(seed) % 3).auf(base, top, x, y)


def wehrpflaster(base, maske, seed=0, hoehe=None, ursprung=(0, 0)):
    """Flächenfüller: Sandsteinplatten der Mauerkrone (begehbar)."""
    K.fuelle(base, maske, lambda X, Y: K.pflaster_rgb(X, Y, seed + 3), ursprung)


def boeschung(base, maske, seed=0, hoehe=None, ursprung=(0, 0)):
    """Flächenfüller: trockene Böschung vor der Mauer (Gras, Erde, Steine). hoehe (Feld wie die Maske, beliebige Einheit): Höhenlinien als Schraffur."""
    def fn(X, Y):
        rgb = K.gras_rgb(X, Y, seed)
        if hoehe is not None:
            hh = np.asarray(hoehe, float)[Y[:, 0].min() - ursprung[1]:Y[:, 0].max() + 1 - ursprung[1], X[0].min() - ursprung[0]:X[0].max() + 1 - ursprung[0]]
            gy, gx = np.gradient(hh)
            steil = np.hypot(gx, gy)
            stufe = np.floor(hh / (float(np.ptp(np.asarray(hoehe, float))) / 9 or 1.0))       # neun Höhenlinien über die ganze Karte
            lin = (stufe != np.roll(stufe, 1, 0)) | (stufe != np.roll(stufe, 1, 1))
            rgb[lin & (N.hash2(X // 3, Y // 3, seed + 46) < 0.6)] = F.BG3
            rgb[(gx + gy * 0.5 > steil * 0.5) & (steil > 0) & ((X + Y) % 2 == 0)] = F.BG3        # fällt nach rechts unten ab: Schattenseite
        return rgb
    K.fuelle(base, maske, fn, ursprung)
    _streu(base, maske, seed, ursprung, 0.00022)


def graben(base, maske, seed=0, hoehe=None, ursprung=(0, 0)):
    """Flächenfüller: trockener Graben vor der Mauer, tiefer liegend (dunkler Rand ringsum, Gras und Geröll am Grund)."""
    ys, xs = np.nonzero(maske)
    if not len(ys): return
    dist = np.zeros(maske.shape, np.float32)                              # nur im Ausschnitt der Maske rechnen
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    k = 16                                                               # am Bildrand läuft der Graben weiter: Rand dort nicht dunkel
    mp = np.pad(maske, k, mode="edge")[y0:y1 + 2 * k, x0:x1 + 2 * k]
    dist[y0:y1, x0:x1] = ndi.distance_transform_edt(np.pad(mp, 1))[1 + k:-1 - k, 1 + k:-1 - k]

    def fn(X, Y):
        rgb = K.gras_rgb(X, Y, seed + 50, graben=True)
        dd = dist[Y[:, 0].min() - ursprung[1]:Y[:, 0].max() + 1 - ursprung[1], X[0].min() - ursprung[0]:X[0].max() + 1 - ursprung[0]]
        rgb[dd < 9] = F.BG3; rgb[(dd < 9) & (N.hash2(X, Y, seed + 51) < 0.3)] = F.BG4
        rgb[dd < 4] = F.BG4; rgb[dd < 1.5] = F.SS6
        rgb[(dd >= 9) & (dd < 12) & ((X + Y) % 2 == 0)] = F.BG3
        return rgb
    K.fuelle(base, maske, fn, ursprung)
    _streu(base, maske & (dist > 14), seed + 60, ursprung, 0.00016)


def _streu(base, maske, seed, ursprung, dichte):
    """Büsche und Steine auf eine Fläche streuen (Raster in Weltpixeln, damit Kacheln zusammenpassen)."""
    H, W = maske.shape
    c = 24
    GY, GX = np.mgrid[ursprung[1] // c - 1:(ursprung[1] + H) // c + 2, ursprung[0] // c - 1:(ursprung[0] + W) // c + 2]
    mp = np.pad(maske, 24, mode="edge")                                    # über den Bildrand hinaus gilt die Fläche weiter (Kacheln passen)
    ja = N.hash2(GX, GY, seed + 61) <= dichte * c * c
    xs = GX * c + (N.hash2(GX, GY, seed + 62) * c).astype(np.int64) - ursprung[0]; ys = GY * c + (N.hash2(GX, GY, seed + 63) * c).astype(np.int64) - ursprung[1]
    ws = N.hash2(GX, GY, seed + 64)
    d = ImageDraw.Draw(base)
    for x, y, w in zip(xs[ja].tolist(), ys[ja].tolist(), ws[ja].tolist()):
        if not (-16 <= x < W + 16 and -16 <= y < H + 16) or not mp[y + 18:y + 31, x + 18:x + 31].all(): continue
        if w < 0.3:
            d.polygon([(x - 3, y), (x - 1, y - 3), (x + 3, y - 2), (x + 4, y + 1), (x, y + 2)], fill=F.BO2, outline=F.SS5); d.point((x, y - 1), fill=F.BO0)
        else:
            d.ellipse([x - 3, y + 1, x + 7, y + 6], fill=F.BG4)
            K.busch(base, x, y, int(w * 97), 5 + int(w * 5) % 5, P.YELLOW if w > 0.9 else None); d = ImageDraw.Draw(base)


def rampe(base, top, x0, y0, x1, y1, breite, hoehe, seed=0, *, art="stuetz", bruestung=6):
    """Gepflasterte Rampe vom Fuß (x0, y0) hinauf nach (x1, y1), `breite` Pixel breit (begehbar zwischen den Brüstungen).
    Die Stützmauern an den Seiten wachsen von 0 auf `hoehe` Pixel."""
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L * breite / 2, dx / L * breite / 2                 # nach rechts der Laufrichtung
    a0, a1, b0, b1 = (x0 - nx, y0 - ny), (x1 - nx, y1 - ny), (x0 + nx, y0 + ny), (x1 + nx, y1 + ny)
    quad = [a0, a1, b1, b0]
    ax, ay = math.floor(x0), math.floor(y0)

    def fn(X, Y):
        U = ((X + ax - x0) * (-dy) + (Y + ay - y0) * dx) / L; V = ((X + ax - x0) * dx + (Y + ay - y0) * dy) / L
        return K.kopfstein_rgb(U + 500, V, seed, rippe=22)
    _poly_fuelle(base, [(ax + 0.0, ay + 0.0)] + quad + [quad[0], (ax + 0.0, ay + 0.0)], fn)
    mauer(base, top, [b0, b1], [0.01, hoehe], "rechts", seed + 1, art=art, bruestung=bruestung, bewuchs=0.4)
    mauer(base, top, [a0, a1], [0.01, hoehe], "links", seed + 2, art=art, bruestung=bruestung, bewuchs=0.4)


@functools.lru_cache(maxsize=64)
def _mauerrest(laenge, seed):
    rng = N.rnd(seed * 13 + 77)
    Hh = 22
    st = K.Stueck(-6, -Hh - 14, laenge + 22, 14)
    W, H = st.w, st.h
    # Abbruchkante: Höhe der Krone je Spalte, zu den Enden hin abgebrochen
    xs = np.arange(W) + st.ox
    prof = Hh * (0.55 + 0.45 * N.fbm(xs, xs * 0, 23, seed + 3, 2))
    prof = np.minimum(prof, np.minimum(xs + 2, laenge + 2 - xs) * 1.3)
    prof = np.round(np.maximum(prof, 0) / 3) * 3
    Y, X = np.mgrid[0:H, 0:W]; ya = Y + st.oy; xa = X + st.ox
    dick = 9
    oben = (ya <= -prof[X]) & (ya > -prof[X] - dick) & (prof[X] > 0)              # Mauerkrone von oben
    front = (ya > -prof[X]) & (ya <= 0) & (prof[X] > 0)
    a = np.zeros((H, W, 4), np.uint8)
    rgb = K.wand_rgb(xa, ya + prof[X], prof[X] + 0.0, seed, 0, "alt", "bruch", 0)
    a[front, :3] = rgb[front]; a[front, 3] = 255
    kr = K.RAMPEN["alt"][np.clip(1 + (N.hash2(xa // 5, ya // 4, seed + 4) < 0.3) + (N.hash2(xa, ya, seed + 5) < 0.06) * 2, 0, 6)]
    a[oben, :3] = kr[oben]; a[oben, 3] = 255
    im = Image.fromarray(a); im = K.umriss(im)
    d = ImageDraw.Draw(im)
    for _ in range(max(2, laenge // 30)):                                         # herabgefallene Steine, Gras
        x = rng.uniform(0, laenge) - st.ox; y = rng.uniform(2, 9) - st.oy
        d.polygon([(x - 3, y), (x, y - 3), (x + 4, y - 1), (x + 3, y + 2)], fill=F.AM2, outline=F.AM5)
    for _ in range(max(2, laenge // 22)):
        x = rng.uniform(0, laenge) - st.ox; y = -st.oy + 1
        for j in range(3): d.line([(x + j * 2, y), (x + j * 2 - 1, y - 4 + j)], fill=(P.G4, P.OL2, F.BG3)[j])
    st.b = im
    if laenge > 50: K.busch(st.b, laenge * 0.62 - st.ox, -float(prof[int(laenge * 0.62) - st.ox]) - 4 - st.oy, seed, 6)
    st.wirf(8)
    return st


def mauerrest(base, top, x, y, laenge, seed=0):
    """Rest einer alten Mauer (Bruchstein, abgebrochene Krone, Steine davor). (x, y) = linker Fuß; `laenge` Pixel breit, 1 Feld tief, fest."""
    _mauerrest(int(laenge), int(seed)).auf(base, top, x, y)
