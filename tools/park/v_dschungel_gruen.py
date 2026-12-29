"""Dschungelabenteuer der Parkkarte: Pflanzen (gehört zu v_dschungel.py, Maler „dschungel“). Kronen, Palmen, Bananen, Farne, Bambus und Blüten als
einzelne Bilder, dazu der ganze Urwald des Bereichs: Jeder Baum hat eine feste Stelle auf der Karte, die Dichte ist an der Draufsicht gemessen (DICHTE).

    pflanze(base, top, x, y, art, R=30, seed=0, ebene="top", schatten=True)     eine Pflanze, (x, y) = Mitte der Krone in Bildpixeln
        art: krone, krone.hell, krone.blau, palme, banane, farn, busch, bluete, bambus, riese, seerose, schilf
    wald()                              [(x, y, R, art, seed)] in Weltpixeln, von hinten nach vorn
    ART = "urwald"                      Bewuchsart für STIL["bewuchs"]; k_wald.setze reicht sie an male_wald weiter
    naehe()                             Abstände (Weltpixel) zu Weg, Wasser und Haus für den ganzen Bereich, ein Wert je 4 Pixel"""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import karte as K, flaechen as F, haeuser as HS, k_boden as KB, k_wald as KW
from k_grund import _l
import v_dschungel_fels as DF

N, TP = KB.N, 32
KRONE = {"krone": _l("9AD455", "6DB843", "479A38", "2F7C32", "205F2C", "154524", "0E2F1B"), "krone.hell": _l("C9E566", "9BCB4A", "6BAA3C", "488A34", "316B2C", "204E24", "14351A"),
         "krone.blau": _l("7CCB72", "4FAE5C", "33904E", "237443", "195A38", "11422C", "0B2D20"), "busch": _l("A6D65A", "78BA45", "519B38", "367C30", "255F29", "184520", "0F2F17")}
WEDEL = {"palme": _l("A9DC5C", "72BF48", "43A03C", "2B7F35", "1C602C", "124522", "0C2F18"), "farn": _l("B4E068", "82C64E", "55A83E", "388836", "26682C", "184B21", "0F3318")}
BLATT = _l("B9E36A", "86CB50", "56AE40", "378D37", "256C2D", "174D22", "0E3418")
BLUETE = {0: _l("FFB0C0", "F0486E", "B02048"), 1: _l("FFD890", "FF9A3C", "C85A1C"), 2: _l("FFFBE8", "F4E6A8", "D0A848"), 3: _l("E8B8FF", "B868E0", "7A38A8"), 4: _l("FFA898", "E8402C", "A01C18")}
HALM = _l("E8DC86", "C6BE5C", "98983E", "6C742E", "485422")
_d = lambda L, f=(.86, .90, .88): [tuple(int(c * q) for c, q in zip(z, f)) for z in L]          # etwas tiefer, wie das Grün der Vorlage
KRONE, WEDEL, BLATT = {k: _d(v) for k, v in KRONE.items()}, {k: _d(v) for k, v in WEDEL.items()}, _d(BLATT)
# Dichte des Kronendachs je 4 x 4 Felder ab Feld 224/46 in Zehnteln, an der Draufsicht gemessen (Anteil grüner Pixel)
DICHTE = """00000000236999999999999998998888999752000000000000000088997
00002368999786978989989543690586846799984200000000000015868
35899999489998999699969885860396901003589996410000000002879
99998989999999997788498620020020200020003458999700000000358
89999989998999932310452141798781100310539742035950000000299
59999998999999617988232997854988202000022222002493000000059
39987999989997089999887999884898710000375240001079200000015
19999999977999198829852655423945810003799569100108900000002
19999888699999289712400000000100011193893795200001960000000
08999997866375163020100000000100000020346666300000395000000
07885430122414036520000000000000000032111892000000069300000
03970019116989239940000000000021001499962085000000007910000
05870776001967749940000000000010010079339835200030005980000
14607752100518307700000000000140000053008953100000000296000
14539996371009608930000000000000000000025285000000000069500
04308893040001003440000000000000000000100689404100010089900
00649990000000000100000000300000000011882599410001000136920
00555980200000007800020000003000200040220058985100000022930
00072790330000016200000000000300000000352410679200000001940
00018542102111464000000000000000000010076520794140000002950
00075679406300240010011001000200000010038010890120001202950
00158878800000000010000001100000000000282300235021200300860
00001867400000461000000000000000000000278500004200000000870
00000795106000695000000000000000000000398000028950000000670
00000282016000031000000000000000000000168001018870022008690
00003031000074000000000150000000000000069259669675856015790
00000000000064022000000005100000000000056029818797410082690
00002000000000000030000057100000000000480006834310004593692
00000000000400003000001022000000000002160007773230868964292
00000000000100010000005230000000000000080003543898974710193
00010000000020000100000030000020000000170002708968975261094
00000210000004002200000000013000000036770007417659888671485
00000000032000020000000000691000000049850078117899998405086
00000010000031110001000000573000000004550175300121026047277
00000011000420200100000000000000000000550176800000012557857
00000000000000000000000000000400000000000202580001039988969
00001000302040000000000020000240000000068700010105699997749
00000000200000000000000000000000010000099978006604796687249
00000000300000000000000000003000000200089888169853999879699
00000000640642100000014000469500000510088994076899488175669
00000000477929810335100200998300055284993760045773416101219
00000000569948814953200000498204579999887600000000000011109
01010000683949600047200000346767977699782000000001002000009
01000000695696100049400000000003335795440000000000000000018
02000001499860042179100100110300000051000000000000000000007
00000005587610000020000100000000100000000000000000000000007
00202119650110000000012041120002000000000000000000000000007
00000014000000000000000000011000000000000000000000000000007""".split("\n")
X0, Y0, QW, QH = 220 * TP, 42 * TP, 244 * TP // 4, 204 * TP // 4                  # Rechteck um den Bereich, ein Wert je 4 Pixel


# ---------------------------------------------------------------- Bilder
def _rahmen(im, ton, aussen=False):
    """dunkler Rand um alles Gemalte (aussen: rund herum statt auf der Randreihe, für feine Fiedern)"""
    a = np.array(im); m = a[..., 3] > 0; r = ndi.binary_dilation(m) & ~m if aussen else m & ~ndi.binary_erosion(m); a[r, :3] = ton; a[m | r, 3] = 255; return Image.fromarray(a)


def _krone(R, seed, art):
    rnd = N.rnd(seed * 101 + R); W = 2 * R + 6; c0 = W / 2; Y, X = np.mgrid[0:W, 0:W]; L = np.array(KRONE[art], np.uint8); t = np.zeros((W, W), np.float32); da = np.zeros((W, W), bool)
    n = max(5, int(R / 4.2)); lob = []
    for ring, (f, g, k) in enumerate(((.62, .44, n), (.34, .42, max(3, n // 2)), (.0, .40, 1))):
        w0 = rnd.random() * 6.28
        for i in range(k): w = w0 + 6.283 * (i + rnd.random() * .5) / k; q = R * f * (.85 + .25 * rnd.random()); lob.append((ring, c0 + q * math.cos(w) - ring * 1.5, c0 + q * math.sin(w) - ring * 1.5, R * g * (.85 + .3 * rnd.random())))
    bl = N.hash2((X + (Y // 3 % 2) * 2) // 4 + seed * 7, Y // 3, 11); fein = N.hash2(X // 2 + seed * 3, Y // 2, 12)
    for ring, x, y, r in sorted(lob, key=lambda e: (e[0], e[1] + e[2] < 2 * c0, e[2])):
        dx, dy = X + .5 - x, Y + .5 - y; q = np.sqrt(dx * dx + dy * dy) / r; m = q < .93 + .14 * (bl - .5); s = 2.35 - .42 * ring + 1.55 * (dx + dy) / (1.41 * r) + .85 * (X + Y - 2 * c0) / (1.41 * R) + (bl - .5) * 1.5 + (fein - .5) * .6; s = np.where(q > .82, np.maximum(s, 3.2) + 1.2 * (dx + dy > 0), s); t[m] = s[m]; da |= m
    a = np.zeros((W, W, 4), np.uint8); a[..., :3] = L[np.clip(np.rint(t), 0, 5).astype(np.int64)]; a[da, 3] = 255; return _rahmen(Image.fromarray(a), KRONE[art][6])


def _wedel(R, seed, art, n=None):
    """Palme oder Farn von oben: Fiederblätter rund um die Mitte"""
    rnd = N.rnd(seed * 59 + R); W = 2 * R + 8; c = W / 2; im = Image.new("RGBA", (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(im); L = WEDEL[art]; n = n or (9 if R > 24 else 8); w0 = rnd.random() * 6.28
    lagen = [(w0 + 6.283 * (i + .5 + rnd.random() * .3) / n, R * .84, 1.7) for i in range(n)] + [(w0 + 6.283 * (i + rnd.random() * .35) / n, R * (.88 + .12 * rnd.random()), 0) for i in range(n)] + [(w0 + 1 + 6.283 * i / 4, R * .42, -1) for i in range(4)]
    for w, lang, dunkel in lagen:
        kr = (rnd.random() - .5) * .8; P = [(c + lang * t * math.cos(w + kr * t), c + lang * t * math.sin(w + kr * t)) for t in np.linspace(0, 1, max(8, int(lang / 1.9)))]; ton = 2.0 + (math.cos(w) + math.sin(w)) * 1.1 + dunkel
        for i in range(1, len(P)):
            (px, py), (qx, qy) = P[i - 1], P[i]; r = math.atan2(qy - py, qx - px); t = i / len(P); l = lang * .19 * math.sin(math.pi * min(1, .10 + t * .90)) ** .8 + 1
            for s in (-1, 1):
                e = r + s * (.95 - .3 * t); d.line([(px, py), (px + l * math.cos(e), py + l * math.sin(e))], fill=L[max(0, min(5, int(round(ton + (.6 if s * (math.cos(r + s * 1.57) + math.sin(r + s * 1.57)) * s > 0 else -.6) + (i % 3 == 0) * 1.3))))], width=1)
        d.line(P, fill=L[max(0, min(5, int(round(ton - 1.6))))], width=2 if R > 26 else 1)
    if art == "palme":
        for k in range(4): x, y = c + 3 * math.cos(k * 1.6 + w0), c + 3 * math.sin(k * 1.6 + w0); d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(150, 104, 56), outline=(74, 46, 28))
    return _rahmen(im, L[6], True)


def _banane(R, seed):
    rnd = N.rnd(seed * 31 + R); W = 2 * R + 8; c = W / 2; im = Image.new("RGBA", (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(im); n = 7 + seed % 3; w0 = rnd.random() * 6.28
    for ring, f in ((1, 1.0), (0, .72)):
        for i in range(n - 2 * (1 - ring)):
            w = w0 + ring * .4 + 6.283 * (i + rnd.random() * .4) / (n - 2 * (1 - ring)); l = R * f * (.85 + .2 * rnd.random()); b = l * .23; ux, uy = math.cos(w), math.sin(w); ton = 2.2 + (ux + uy) * 1.0 + ring * .9
            f1 = lambda t, q: (c + ux * l * t - uy * q, c + uy * l * t + ux * q); s = np.linspace(0, 1, 9); br = [b * math.sin(math.pi * min(1, .1 + t * .9)) ** .6 for t in s]; T = lambda v: BLATT[max(0, min(5, int(round(v))))]
            d.polygon([f1(t, q) for t, q in zip(s, br)] + [f1(t, -q) for t, q in zip(s[::-1], br[::-1])], fill=T(ton + .6), outline=BLATT[6]); d.polygon([f1(t, (q if ux - uy > 0 else -q) * .85) for t, q in zip(s, br)] + [f1(t, 0) for t in s[::-1]], fill=T(ton - .5))
            for t in s[2:-1:1]: q = br[int(round(t * 8))] * .8; d.line([f1(t - .08, 0), f1(t, q)], fill=T(ton + 1.4)); d.line([f1(t - .08, 0), f1(t, -q)], fill=T(ton + 1.6))
            d.line([f1(0, 0), f1(.95, 0)], fill=T(ton - 1.8), width=1)
    return _rahmen(im, BLATT[6])


def _bluete(R, seed):
    im = _krone(R, seed, "busch"); d = ImageDraw.Draw(im); rnd = N.rnd(seed * 17 + 1); B = BLUETE[seed % 5]; c = im.width / 2
    for _ in range(int(R * .7)):
        w, q = rnd.random() * 6.28, R * .8 * math.sqrt(rnd.random()); x, y = int(c + q * math.cos(w)), int(c + q * math.sin(w)); d.rectangle([x - 2, y - 1, x + 2, y + 1], fill=B[1]); d.rectangle([x - 1, y - 2, x + 1, y + 2], fill=B[1]); d.point((x - 1, y - 1), fill=B[0]); d.point((x, y), fill=(255, 236, 120)); d.point((x + 1, y + 2), fill=B[2])
    return im


def _bambus(R, seed):
    """Bambushorst: Halme von schräg oben, Blattbüschel; der Fuß liegt in der Bildmitte"""
    rnd = N.rnd(seed * 41 + R); W, H = 2 * R + 20, 4 * R; im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); cx, cy = W / 2, H / 2; kopf = []
    for i in range(6 + R // 6):
        x = cx + (rnd.random() - .5) * R * 1.0; y = cy + (rnd.random() - .5) * R * .4; l = R * (1.0 + .7 * rnd.random()); n = (rnd.random() - .5) * R * .9; f = HALM[1 + i % 3]; pts = [(x + n * t * t, y - l * t) for t in np.linspace(0, 1, 7)]
        d.line(pts, fill=HALM[4], width=5); d.line(pts, fill=f, width=3); d.line([(a - 1, b) for a, b in pts], fill=HALM[0], width=1)
        for a, b in pts[1:]: d.line([(a - 2, b), (a + 2, b)], fill=HALM[3])
        kopf += [pts[-1], pts[-2], pts[4]]
    for x, y in kopf:
        for _ in range(9): w = rnd.random() * 6.28; l = 7 + rnd.random() * 9; e = (x + l * math.cos(w), y + l * .8 * math.sin(w)); d.line([(x, y), e], fill=WEDEL["farn"][int(rnd.integers(0, 5))], width=2)
    return _rahmen(im, WEDEL["farn"][6])


def _riese(R, seed):
    """Urwaldriese: breite Krone aus Einzelkronen, Lianen"""
    W = 2 * R + 6; im = Image.new("RGBA", (W, W), (0, 0, 0, 0)); rnd = N.rnd(seed * 7 + 9); T = []
    for f, g, n in ((.62, .40, 8), (.28, .44, 4), (0, .42, 1)):
        for i in range(n): w = 6.283 * (i + rnd.random() * .5) / n; T.append((R + 3 + R * f * math.cos(w), R + 3 + R * f * math.sin(w), int(R * g * (.9 + .2 * rnd.random()))))
    for i, (x, y, r) in enumerate(T):
        k = _krone(r, seed * 13 + i, ("krone", "krone.hell", "krone.blau")[(seed + i // 5) % 3]); sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([x - r + 5, y - r + 6, x + r + 5, y + r + 6], fill=(8, 24, 12, 110)); m = im.getchannel("A").point(lambda v: 255 if v else 0); im.paste(Image.alpha_composite(im, sh), (0, 0), m); im.alpha_composite(k, (max(0, int(x - k.width / 2)), max(0, int(y - k.height / 2))))
    return im


def _seerose(R, seed):
    rnd = N.rnd(seed * 23 + 5); W = 2 * R + 8; im = Image.new("RGBA", (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i in range(3 + R // 5):
        r = 5 + int(rnd.random() * 7); x, y = W / 2 + (rnd.random() - .5) * (W - 2 * r - 6), W / 2 + (rnd.random() - .5) * (W - 2 * r - 6) * .7; w = int(rnd.random() * 360); d.pieslice([x - r + 2, y - r * .8 + 3, x + r + 2, y + r * .8 + 3], w, w + 325, fill=(16, 60, 84, 160)); d.pieslice([x - r, y - r * .8, x + r, y + r * .8], w, w + 325, fill=BLATT[2 + i % 2], outline=BLATT[5]); d.arc([x - r + 2, y - r * .8 + 2, x + r - 2, y + r * .8 - 2], 180, 280, fill=BLATT[0])
        if i % 3 == 0:
            for a in range(6): d.line([(x, y - 1), (x + 5 * math.cos(a * 1.05), y - 1 + 4 * math.sin(a * 1.05))], fill=(255, 226, 236), width=2)
            d.rectangle([x - 1, y - 2, x + 1, y], fill=(255, 206, 80))
    return im


def _schilf(R, seed):
    rnd = N.rnd(seed * 29 + 3); W = 2 * R + 6; im = Image.new("RGBA", (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i in range(10 + R // 2):
        x, y = W / 2 + (rnd.random() - .5) * R * 1.3, W / 2 + rnd.random() * R * .5; l = R * (.6 + .5 * rnd.random()); n = (rnd.random() - .5) * R * .7; d.line([(x, y), (x + n * .4, y - l * .6), (x + n, y - l)], fill=WEDEL["farn"][1 + i % 4], width=2)
        if i % 4 == 0: d.line([(x + n, y - l - 5), (x + n, y - l)], fill=(120, 78, 40), width=3)
    return _rahmen(im, WEDEL["farn"][6])


@functools.lru_cache(4000)
def bild(art, R, seed):
    if art in KRONE: return _krone(R, seed, art)
    if art in WEDEL: return _wedel(R, seed, art)
    return {"banane": _banane, "bluete": _bluete, "bambus": _bambus, "riese": _riese, "seerose": _seerose, "schilf": _schilf}[art](R, seed)


def setz(ziel, im, x, y): KW._rand(ziel, im, int(x) - im.width // 2, int(y) - im.height // 2)


def pflanze(base, top, x, y, art="krone", R=30, seed=0, ebene="top", schatten=True):
    if not (-2 * R - 60 < x < base.width + 2 * R + 60 and -2 * R - 60 < y < base.height + 2 * R + 60): return
    im = bild(art, int(R), int(seed) % 9)
    if schatten:
        sh = np.zeros((base.height, base.width), bool); a = np.asarray(im)[..., 3] > 0; v = (max(3, R // 4), max(2, R // 5)); x0, y0 = int(x) - im.width // 2 + v[0], int(y) - im.height // 2 + v[1]; q0, r0, q1, r1 = max(0, x0), max(0, y0), min(base.width, x0 + im.width), min(base.height, y0 + im.height)
        if q1 > q0 and r1 > r0: sh = a[r0 - y0:r1 - y0, q0 - x0:q1 - x0]; b = base.crop((q0, r0, q1, r1)); KB.schatte(b, sh); base.paste(b, (q0, r0))
    setz(top if ebene == "top" else base, im, x, y)


# ---------------------------------------------------------------- Lage
def _feste():
    """Grundrisse (Felder) der Häuser und benannten Gebäude im und um den Bereich"""
    return [HS.ecken(h) for h in HS.laden() if (h["zone"] != "dschungel" or h["dach"] != "stein") and 215 < h["mitte"][0] < 468 and 38 < h["mitte"][1] < 250] + [K.orte()[k]["umriss"] for k in HS.BENANNT if K.orte()[k]["rect"][2] > 215 and K.orte()[k]["rect"][1] < 250]


@functools.lru_cache(None)
def naehe():
    """dict(weg, wasser, haus, graben, zone) je float32 [QH, QW]: Weltpixel bis dorthin (zone: bis zur Grenze, innen positiv)"""
    q = lambda P: [(x / 4, y / 4) for x, y in P]; out = {}; im = Image.new("1", (QW, QH), 0); d = ImageDraw.Draw(im)
    for kl in (F.PFLASTER, F.STEG):
        for s, p, k in F.vielecke(kl): d.polygon(q([(x - X0, y - Y0) for x, y in p]), fill=s)
    weg = np.asarray(im).copy(); wasser = F.hoch(F._weich(F.WASSER), X0 // 4, Y0 // 4, QW, QH, 8) > .5; im = Image.new("1", (QW, QH), 0); d = ImageDraw.Draw(im)
    for u in _feste(): d.polygon([((x * TP - X0) / 4, (y * TP - Y0) / 4) for x, y in u], fill=1)
    haus = np.asarray(im).copy(); im = Image.new("1", (QW, QH), 0); d = ImageDraw.Draw(im)
    for ax, ay, bx, by, r in DF._graben(): d.line([((ax - X0) / 4, (ay - Y0) / 4), ((bx - X0) / 4, (by - Y0) / 4)], fill=1, width=max(1, int(r / 2)))
    graben = np.asarray(im).copy(); im = Image.new("1", (QW, QH), 0); ImageDraw.Draw(im).polygon([((x * TP - X0) / 4, (y * TP - Y0) / 4) for x, y in K.zonen()["dschungel"]], fill=1); zone = np.asarray(im).copy()
    for n, m in (("weg", ~weg), ("wasser", ~wasser), ("haus", ~haus), ("graben", ~graben), ("zone", zone)): out[n] = (ndi.distance_transform_edt(m) * 4).astype(np.float32)
    return out


FREI = lambda: []           # -> [(x, y, r)] in Feldern: hier wächst kein Baum (setzt v_dschungel)


@functools.lru_cache(None)
def wald():
    D = naehe(); netz = {}; out = []; Z = 110; leer = FREI(); Q = np.array([[int(c) for c in r] for r in DICHTE], np.float32) / 9
    def frei(x, y, r, f):
        gx, gy = int(x // Z), int(y // Z); return all((x - p) ** 2 + (y - q) ** 2 > ((r + s) * f) ** 2 for a in (-1, 0, 1) for b in (-1, 0, 1) for p, q, s in netz.get((gx + a, gy + b), ()))
    for lauf, (g, rmin, rmax, f, rein) in enumerate(((64, 38, 56, .62, .62), (44, 24, 38, .60, .70), (30, 15, 24, .58, .80), (22, 8, 14, .62, .95))):
        gy, gx = (v.ravel() for v in np.mgrid[Y0 // g:(Y0 + QH * 4) // g + 1, X0 // g:(X0 + QW * 4) // g + 1]); z = lambda k: N.hash2(gx, gy, 9000 + k + lauf)
        x, y, r, h, a, s = (gx + z(20)) * g, (gy + z(30)) * g, rmin + (rmax - rmin) * z(40), z(50), z(60), (z(70) * 9).astype(int); i, j = ((x - X0) // 4).astype(int), ((y - Y0) // 4).astype(int); ok = (i >= 0) & (j >= 0) & (i < QW) & (j < QH); i, j = np.clip(i, 0, QW - 1), np.clip(j, 0, QH - 1)
        weg, was, haus, gr = (D[k][j, i] for k in ("weg", "wasser", "haus", "graben")); di = ndi.map_coordinates(Q, [(y / TP - 46) / 4 - .5, (x / TP - 224) / 4 - .5], order=1, mode="nearest"); rand = (weg < 34) | (was < 26)          # Saum an Weg und Ufer: hier wächst immer etwas Kleines
        p = np.minimum(1, di * 1.3) ** 1.35 if lauf < 3 else np.maximum(np.maximum(.055, di * .42), np.where(rand, .72, 0)); p = np.maximum(p, np.where(rand, .30, .035)) if lauf == 2 else p
        ok &= (D["zone"][j, i] >= 6) & (np.minimum(weg, was) >= r * rein) & (haus >= r * rein * .85) & (gr >= r * .7) & (h <= p)
        for e in np.nonzero(ok)[0].tolist():
            ex, ey, er, ea = float(x[e]), float(y[e]), float(r[e]), float(a[e])
            if any((ex / TP - p_) ** 2 + (ey / TP - q_) ** 2 < (s_ + er / TP * .6) ** 2 for p_, q_, s_ in leer) or not frei(ex, ey, er, f): continue
            if lauf < 2: art = "krone" if ea < .30 else "krone.blau" if ea < .46 else "krone.hell" if ea < .54 or (lauf == 0 and ea > .88) else "banane" if lauf == 1 and ea > .90 else "palme"
            elif lauf == 2: art = "palme" if ea < .34 else "banane" if ea < .56 else "busch" if ea < .84 else "bluete"
            else: art = "farn" if ea < .60 else "busch" if ea < .88 else "bluete"
            netz.setdefault((int(ex // Z), int(ey // Z)), []).append((ex, ey, er)); out += [(int(ex), int(ey), int(er), art, int(s[e]))] * K.tuerfrei((ex / TP, ey / TP), (ex / TP, ey / TP), .4 + er / TP)      # keine Krone über Tür, Tafel und Läufer
    return sorted(out, key=lambda e: (e[1] + e[2] * .5, e[0]))


ART = "urwald"
KW.ARTEN[ART] = dict(KW.ARTEN["dschungel"], dichte=1.0)
_setze_alt, _fertig = KW.setze, []


def _haus_px(x0, y0, w, h):
    im = Image.new("1", (w, h), 0); d = ImageDraw.Draw(im)
    for u in _feste():
        if max(p[0] for p in u) * TP < x0 or min(p[0] for p in u) * TP > x0 + w or max(p[1] for p in u) * TP < y0 or min(p[1] for p in u) * TP > y0 + h: continue
        d.polygon([(int(round(x * TP)) - x0, int(round(y * TP)) - y0) for x, y in u], fill=1)
    return np.asarray(im)


def male_wald(base, top, ox, oy, oben):
    """alle Bäume im Ausschnitt; Kronen über Wegen, Wasser und Häusern liegen in top, der Rest in base"""
    w, h = base.size; L = np.zeros((h, w, 3), np.uint8); da = np.zeros((h, w), bool); sh = np.zeros((h, w), bool)
    for x, y, r, art, s in wald():
        if not (ox - r - 60 < x < ox + w + r + 60 and oy - r - 60 < y < oy + h + r + 60): continue
        q = np.asarray(bild(art, r, s)); a = q[..., 3] > 0; hh, ww = a.shape; bx, by = x - ox - ww // 2, y - oy - hh // 2; v = max(3, r // 4), max(2, r // 5)
        for dx, dy, schatten in ((v[0], v[1], True), (0, 0, False)):
            u0, v0, u1, v1 = max(0, bx + dx), max(0, by + dy), min(w, bx + dx + ww), min(h, by + dy + hh)
            if u1 <= u0 or v1 <= v0: continue
            m = a[v0 - by - dy:v1 - by - dy, u0 - bx - dx:u1 - bx - dx]
            if schatten: t = m & da[v0:v1, u0:u1]; z = L[v0:v1, u0:u1]; z[t] = (z[t] * .60).astype(np.uint8); sh[v0:v1, u0:u1] |= m
            else: L[v0:v1, u0:u1][m] = q[v0 - by:v1 - by, u0 - bx:u1 - bx, :3][m]; da[v0:v1, u0:u1] |= m
    if sh.any(): KB.schatte(base, sh & ~da)
    ob = oben | _haus_px(ox, oy, w, h) | ~np.isin(F.klassen_px(ox, oy, w, h), (F.HOF, F.GRUEN))
    for ziel, m in ((base, da & ~ob), (top, da & ob)):
        if m.any(): a = np.array(ziel); a[m, :3] = L[m]; a[m, 3] = 255; ziel.paste(Image.fromarray(a))


def setze(base, top, maske, art, seed=0, ox=0, oy=0, oben=None, dichte=None, schatten=True):
    if art != ART: return _setze_alt(base, top, maske, art, seed, ox, oy, oben, dichte, schatten)
    if _fertig and _fertig[0] is base: return                                     # das Gerüst ruft je Bodenklasse, gemalt wird einmal je Ausschnitt
    _fertig[:] = [base]; male_wald(base, top, ox, oy, np.zeros((base.height, base.width), bool) if oben is None else oben)


KW.setze = setze
