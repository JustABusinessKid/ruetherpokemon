"""Park-Bausteine „Gehölz“: Kronendach für Wald, Hecken und Dickicht als Flächenfüller und einzelne Bäume. Pixelkunst ohne Weichzeichner,
Licht von links oben, alles hängt an Weltpixeln (gleicher Aufruf, gleiches Bild, Fenster schließen nahtlos an).

    setze(base, top, maske, art, seed=0, ox=0, oy=0, oben=None, dichte=None, schatten=True)
        Kronen über die Fläche `maske` (numpy bool in Bildgröße). oben = bool je Pixel: dort kommen die Kronen nach top (über die Figuren),
        sonst nach base. ox, oy = Weltpixel der linken oberen Bildecke. Ein Baum steht nur, wo seine Krone höchstens UEBER Pixel über den Rand der Fläche ragt (keine
        angeschnittenen Kronen); den Saum füllen kleine Büsche (ARTEN[art]["saum"]).
    kronen(X, Y, art, seed=0, dichte=None) -> (Farben [n, 3], da [n] bool)       dasselbe roh für Weltpixel X, Y (1-D)
    baum(base, top, x, y, seed=0, art="laub", R=34, stamm=True)                   ein einzelner Baum, Fuß bei (x, y): Stamm und Schatten in base, Krone in top
    KATALOG: baum, baum.laub, baum.linde, baum.tanne, baum.palme, baum.dschungel, busch, busch.schnee  (alle (base, top, x, y, seed=0, **wahl))

Arten (ARTEN): laub (Mischwald, große runde Kronen) · hecke (dichte kleine Büsche: Hecken, Zaunstreifen) · hof (rußiges Gestrüpp der Fabrikhöfe)
· linde (lockere Parkbäume) · dschungel (üppig, hellgrün, dazwischen Palmwedel) · tanne (Nadelbäume von oben, im Schnee) · busch_schnee (verschneite Büsche) · busch_laub, busch_dschungel (Säume)."""
import functools, pathlib, sys
import numpy as np
from PIL import Image

_H = pathlib.Path(__file__).resolve().parent
if str(_H.parent / "stadt") not in sys.path: sys.path.append(str(_H.parent / "stadt"))
import k_boden as KB                      # noqa: E402

N, P = KB.N, KB.P
UEBER = 14                 # Pixel, die Kronen über den Rand ihrer Fläche ragen (ARTEN[art]["ueber"] setzt es je Art)


def _l(*farben):
    return [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in farben]


LAUB = (_l("8FD05A", "6CB647", "4F9A3B", "3A7D32", "2A5F2A"), _l("A5D45C", "83BC48", "63A03A", "4A8430", "356628"), _l("73BF5E", "55A44C", "3F883F", "2E6D34", "22532B"))
HECKE = (_l("7DBE52", "5FA343", "478737", "346C2D", "254F24"),)
HOF = (_l("7A9A58", "607F48", "49663A", "364E2E", "263823"), _l("8C8E5A", "70744A", "575B3B", "40442D", "2C3021"))
DSCH = (_l("A8E05A", "7FC843", "56AB37", "3A8B31", "266A2B"), _l("7FD46E", "55BB58", "38A04A", "27813E", "1B6132"), _l("C0E060", "98C848", "70A838", "50882E", "366826"))
PALME = (_l("B4E468", "86CC4C", "5CAE3C", "3E8C32", "286828"),)
TANNE = (_l("5E9A6A", "437F56", "2F6646", "224F38", "173A2A"), _l("6AA27A", "4C8562", "366B4E", "26523C", "1A3C2C"))
WEISS = _l("FFFFFF", "EEF4FA", "D6E2EE", "B8CADC")
STAMM = _l("9A7450", "7A5838", "5A4028")

ARTEN = {
    "laub": dict(g=60, r=(0.50, 0.80), dichte=0.94, form="rund", leitern=LAUB, saum="busch_laub"),
    "linde": dict(g=74, r=(0.36, 0.50), dichte=0.62, form="rund", leitern=LAUB),
    "hecke": dict(g=30, r=(0.56, 0.80), dichte=0.98, form="rund", leitern=HECKE),
    "hof": dict(g=40, r=(0.46, 0.74), dichte=0.86, form="rund", leitern=HOF),
    "dschungel": dict(g=62, r=(0.52, 0.86), dichte=0.96, form="misch", leitern=DSCH, palme=PALME, ueber=32, saum="busch_dschungel"),
    "palme": dict(g=70, r=(0.50, 0.70), dichte=0.8, form="palme", leitern=PALME),
    "tanne": dict(g=50, r=(0.46, 0.70), dichte=0.92, form="stern", leitern=TANNE, schnee=0.62),
    "tanne_gruen": dict(g=50, r=(0.46, 0.70), dichte=0.92, form="stern", leitern=TANNE, schnee=0.0),
    "busch_laub": dict(g=28, r=(0.46, 0.74), dichte=0.86, form="rund", leitern=LAUB),
    "busch_dschungel": dict(g=30, r=(0.48, 0.78), dichte=0.90, form="rund", leitern=DSCH),
    "busch_schnee": dict(g=32, r=(0.52, 0.78), dichte=0.9, form="rund", leitern=TANNE, schnee=0.75),
}


def _gestalt(a, dx, dy, r, idv, X, Y, seed):
    """Form und Tonstufe der Krone, zu der jeder Pixel gehört: (da, stufe 0 hell … 4 dunkel, schneeweiß?)"""
    d = np.sqrt(dx * dx + dy * dy); q = d / np.maximum(r, 1.0)
    form = a["form"]; pal = np.zeros(X.shape, bool)
    if form == "misch": pal = idv > 0.80; form = "rund"
    t = (dx + dy) / (1.41 * np.maximum(r, 1.0))                                  # −1 links oben (Licht) … 1 rechts unten
    kl = N.hash2((X + (idv * 97).astype(np.int64)) // 4, Y // 4, seed + 51) - 0.5  # Blattbüschel
    wei = np.zeros(X.shape, bool)
    if form == "rund":
        da = q < 0.90 + 0.16 * (N.value(X, Y, 9, seed + 52) - 0.5) * 2
        st = np.rint(2.0 + 2.1 * t + kl * 1.8).astype(np.int64)
        st[q > 0.80] += 1
        st[(q < 0.35) & (kl > 0.2)] -= 1
    if form in ("stern", "palme") or pal.any():
        ang = np.arctan2(dy, dx) + idv * 6.283
        if form == "stern":
            da = q < 0.70 + 0.30 * np.abs(np.cos(ang * 4.0)) ** 0.8
            ring = (q * 3.4) % 1.0                                              # Astkränze: innen hell, zum nächsten Kranz hin dunkel
            st = np.rint(1.4 + 2.2 * ring + 1.0 * t + kl).astype(np.int64)
            wei = (t < 0.15 - ring * 0.5 + kl * 0.4)
        else:
            f = np.abs(np.cos(ang * 3.5))
            dap = (q < 0.26 + 0.74 * f ** 0.6) & (f > 0.22 + 0.5 * q)
            stp = np.rint(1.0 + 3.0 * (1 - f) + 0.8 * t + kl * 0.6).astype(np.int64)
            stp[q < 0.16] = 3
            if form == "palme": da, st = dap, stp
            else: da = np.where(pal, dap, da); st = np.where(pal, stp, st)
    return da, np.clip(st, 0, 4), wei, pal


def kronen(X, Y, art, seed=0, dichte=None, platz=None):
    a = ARTEN[art]; g = a["g"]; rmin, rmax = a["r"]; di = a["dichte"] if dichte is None else dichte
    X = np.asarray(X, np.int64); Y = np.asarray(Y, np.int64)
    if not len(X): return np.zeros((0, 3), np.uint8), np.zeros(0, bool)
    gx, gy = X // g, Y // g
    x0, y0 = int(gx.min()) - 1, int(gy.min()) - 1; nx, ny = int(gx.max()) + 2 - x0, int(gy.max()) + 2 - y0
    CY, CX = np.mgrid[y0:y0 + ny, x0:x0 + nx]                                   # Kerne je Zelle einmal rechnen, dann nur noch nachschlagen
    h3 = N.hash2(CX, CY, seed + 13).astype(np.float32)
    kx = ((CX + 0.2 + 0.6 * N.hash2(CX, CY, seed)) * g).astype(np.float32); ky = ((CY + 0.2 + 0.6 * N.hash2(CX, CY, seed + 7)) * g).astype(np.float32)
    kr = (g * (rmin + (rmax - rmin) * h3)).astype(np.float32); kr[N.hash2(CX, CY, seed + 29) >= di] = 0.0
    if platz is not None: kr[~platz(np.floor(kx).astype(np.int64), np.floor(ky).astype(np.int64), kr)] = 0.0         # Bäume, die nicht auf ihre Fläche passen, stehen gar nicht
    best = np.full(X.shape, -1.0, np.float32); bdx = np.zeros(X.shape, np.float32); bdy = bdx.copy(); br = bdx.copy(); bid = bdx.copy()
    ix, iy = (gx - x0).astype(np.intp), (gy - y0).astype(np.intp); Xf, Yf = X.astype(np.float32), Y.astype(np.float32)
    for jy in (-1, 0, 1):
        for jx in (-1, 0, 1):
            r = kr[iy + jy, ix + jx]; dx = Xf - kx[iy + jy, ix + jx]; dy = Yf - ky[iy + jy, ix + jx]
            z = (1.0 - (dx * dx + dy * dy) / np.maximum(r * r, 1.0)) * r           # die höhere Krone liegt oben
            w = (r > 0) & (z > best) & (z > -0.3 * r)
            best[w] = z[w]; bdx[w] = dx[w]; bdy[w] = dy[w]; br[w] = r[w]; bid[w] = h3[iy + jy, ix + jx][w]
    da, st, wei, pal = _gestalt(a, bdx, bdy, br, bid, X, Y, seed)
    da &= br > 0
    leitern = np.array(a["leitern"], np.uint8)                                  # [Baumart, Stufe, 3]
    c = leitern[(bid * 7.3).astype(np.int64) % len(leitern), st]
    if pal.any(): c[pal] = np.array(a["palme"][0], np.uint8)[st[pal]]
    sn = a.get("schnee", 0.0)
    if sn:
        w = wei & (N.hash2(X // 3, Y // 3, seed + 53) < sn + 0.25) & (bid < sn + 0.3)
        c[w] = np.array(WEISS, np.uint8)[np.clip(st[w] - 1, 0, 3)]
    return c, da


def setze(base, top, maske, art, seed=0, ox=0, oy=0, oben=None, dichte=None, schatten=True):
    from scipy import ndimage as ndi
    m = np.asarray(maske, bool)
    if not m.any(): return
    tief = ndi.distance_transform_edt(m); h, w = m.shape; ueber = ARTEN[art].get("ueber", UEBER)
    def platz(kx, ky, r):                                                       # steht der Stamm auf der Fläche, und ragt die Krone höchstens UEBER Pixel hinaus?
        ix, iy = kx - ox, ky - oy; da = (ix >= 0) & (iy >= 0) & (ix < w) & (iy < h); out = np.zeros(kx.shape, bool); out[da] = tief[iy[da], ix[da]] >= r[da] - ueber; return out
    kr = _lege(base, top, m, art, seed, ox, oy, oben, dichte, schatten, platz)
    saum = ARTEN[art].get("saum")
    if saum: _lege(base, top, m & ~kr, saum, seed + 5, ox, oy, oben, None if dichte is None else dichte * ARTEN[saum]["dichte"] / ARTEN[art]["dichte"], schatten, lambda kx, ky, r: platz(kx, ky, r) & _frei(kr, kx - ox, ky - oy))


def _frei(kr, ix, iy):
    da = (ix >= 0) & (iy >= 0) & (ix < kr.shape[1]) & (iy < kr.shape[0]); out = np.zeros(ix.shape, bool); out[da] = ~kr[iy[da], ix[da]]; return out


def _lege(base, top, m, art, seed, ox, oy, oben, dichte, schatten, platz):
    from scipy import ndimage as ndi
    ys, xs = np.nonzero(ndi.binary_dilation(m, iterations=max(UEBER, ARTEN[art].get("ueber", 0)) + 2)); kr = np.zeros(m.shape, bool)
    c, da = kronen(xs + ox, ys + oy, art, seed, dichte, platz)
    ys, xs, c = ys[da], xs[da], c[da]; kr[ys, xs] = True
    if schatten:                                                                # Schlagschatten der Kronen auf dem Boden daneben
        sh = KB._schieb(kr, 7, 5) & ~kr
        if sh.any(): KB.schatte(base, sh)
    ob = np.zeros(m.shape, bool) if oben is None else np.asarray(oben, bool)
    for bild, wo in ((base, ~ob[ys, xs]), (top, ob[ys, xs])):
        if not wo.any(): continue
        a = np.array(bild); a[ys[wo], xs[wo], :3] = c[wo]; a[ys[wo], xs[wo], 3] = 255
        bild.paste(Image.fromarray(a))
    return kr


@functools.lru_cache(512)
def _blatt(art, R, seed):
    """Krone eines einzelnen Baums als RGBA-Bild (2R x 2R), Mitte in der Bildmitte"""
    a = ARTEN[art]; Y, X = np.mgrid[0:2 * R, 0:2 * R]; X = X.ravel(); Y = Y.ravel()
    idv = np.full(X.shape, (seed * 0.37) % 1.0, np.float32)
    da, st, wei, pal = _gestalt({**a, "form": "rund" if a["form"] == "misch" else a["form"]}, (X - R + 0.5).astype(np.float32), (Y - R + 0.5).astype(np.float32),
                                np.full(X.shape, R * 0.96, np.float32), idv, X + seed * 131, Y + seed * 71, seed)
    c = np.array(a["leitern"], np.uint8)[seed % len(a["leitern"]), st]
    if a.get("schnee"):
        w = wei & (N.hash2(X // 3, Y // 3, seed + 53) < a["schnee"] + 0.25)
        c[w] = np.array(WEISS, np.uint8)[np.clip(st[w] - 1, 0, 3)]
    out = np.zeros((2 * R, 2 * R, 4), np.uint8); out[..., :3] = c.reshape(2 * R, 2 * R, 3); out[..., 3] = da.reshape(2 * R, 2 * R) * 255
    return Image.fromarray(out)


def baum(base, top, x, y, seed=0, art="laub", R=34, stamm=True):
    x, y = int(x), int(y); kr = _blatt(art, int(R), int(seed))
    if stamm:
        from PIL import ImageDraw
        sh = Image.new("L", base.size, 0); ImageDraw.Draw(sh).ellipse([x - R * 0.7 + 8, y - R * 0.45 + 6, x + R * 0.7 + 8, y + R * 0.45 + 6], fill=255)
        KB.schatte(base, np.asarray(sh) > 0)
        d = ImageDraw.Draw(base)
        d.ellipse([x - 5, y - 4, x + 5, y + 4], fill=STAMM[2]); d.ellipse([x - 4, y - 4, x + 3, y + 2], fill=STAMM[1]); d.point((x - 2, y - 2), fill=STAMM[0])
    top.alpha_composite(kr, (x - R, y - R - (R // 3 if stamm else 0))) if 0 <= x - R and 0 <= y - R - R // 3 and x + R <= top.width and y + R <= top.height else _rand(top, kr, x - R, y - R - (R // 3 if stamm else 0))


def _rand(bild, stueck, x, y):
    """am Bildrand: nur den Teil einsetzen, der im Bild liegt"""
    x0, y0, x1, y1 = max(0, x), max(0, y), min(bild.width, x + stueck.width), min(bild.height, y + stueck.height)
    if x1 > x0 and y1 > y0: bild.alpha_composite(stueck.crop((x0 - x, y0 - y, x1 - x, y1 - y)), (x0, y0))


def _var(art, R, **fest):
    return functools.partial(baum, art=art, R=R, **fest)


KATALOG = {"baum": baum, "baum.laub": _var("laub", 38), "baum.linde": _var("linde", 30), "baum.tanne": _var("tanne", 28), "baum.tanne-gruen": _var("tanne_gruen", 28),
           "baum.palme": _var("palme", 40), "baum.dschungel": _var("dschungel", 44), "busch": _var("hecke", 14, stamm=False), "busch.schnee": _var("busch_schnee", 14, stamm=False)}


if __name__ == "__main__":                 # python tools/park/k_wald.py demo datei.png: Musterbogen aller Arten
    if sys.argv[1:2] == ["demo"]:
        arten = list(ARTEN); w = 260
        base = Image.new("RGBA", (w * len(arten), 520), (120, 170, 90, 255)); top = Image.new("RGBA", base.size, (0, 0, 0, 0))
        for i, art in enumerate(arten):
            m = np.zeros((520, w * len(arten)), bool); m[20:240, i * w + 20:i * w + w - 20] = True
            setze(base, top, m, art, seed=3, oben=m)
            for j in range(3): baum(base, top, i * w + 50 + j * 80, 400, seed=j + 1, art=art, R=34)
        Image.alpha_composite(base, top).convert("RGB").save(sys.argv[2]); print(sys.argv[2], arten)
