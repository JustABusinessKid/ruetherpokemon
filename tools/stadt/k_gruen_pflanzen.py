"""Bäume und Pflanzen für k_gruen.py. Kronen aus tools/ibiza/sprites.py (palm, crown, bush), neue Arten durch Umfärben und eigene Formen.
Licht von links oben, Schatten nach rechts unten, wie auf der Hotelkarte."""
import math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import k_gruen_kern as K
from k_gruen_kern import N, P, SP, G, INK, baustein

GR = "Bäume und Pflanzen"
FICUS = (P.V1, P.V2, P.V3, P.V4)


def _krone(var, R, farben):
    """Laubkrone der Hotelkarte in anderen Farben (hell, mittel, dunkel, tief)."""
    spr, ax, ay = SP.crown(var % 6, int(R), "ficus")
    return K.umfaerben(spr, dict(zip(FICUS, farben))), ax, ay


def _busch(var, R, farben=None, bluete=None):
    spr, ax, ay = SP.bush(var % 8, int(R), bluete)
    return (K.umfaerben(spr, dict(zip(FICUS, farben))) if farben else spr), ax, ay


def _stamm(d, x, y, hoch, breit, farben, lean=0, ringe=4):
    """Stamm vom Fuß (x, y) nach oben, farben = (hell, mittel, dunkel)."""
    hb = breit / 2
    for t in range(int(hoch) + 1):
        tx = x + lean * t / max(1, hoch); k = hb * (1 + 0.5 * max(0, 1 - t / 5))      # Wurzelansatz
        d.line([(tx - k, y - t), (tx + k, y - t)], fill=farben[1] if t % ringe else farben[2])
        d.point((tx - k, y - t), fill=farben[0]); d.point((tx + k, y - t), fill=farben[2])
    d.line([(x - hb - 2, y + 1), (x + hb + 2, y + 1)], fill=K.dunkel(farben[2], 0.8))


@baustein("palme", r=(110, 130, 130, 60), text="Dattelpalme, Krone R", ebene="top", gruppe=GR, var={"R": (30, 40, 52)})
def palme(z, rng, R=40, stamm=None):
    x, y = z.x, z.y
    var = int(rng.integers(0, 8)); st = stamm or int(R * 0.85); lean = (var % 3 - 1) * 4
    z.s.ellipse([x - R * 0.2, y - R * 0.28, x + R * 1.25, y + R * 0.5], fill=255)
    _stamm(z.b, x, y, st, 5, (P.TRUNK0, P.TRUNK1, P.TRUNK2), lean)
    spr, ax, ay = SP.palm(var, int(R))
    z.bild(spr, x + lean - ax, y - st - ay, "top")


@baustein("zwergpalme", r=40, text="Zwergpalme, Büschel am Hang", gruppe=GR)
def zwergpalme(z, rng, R=13):
    x, y = z.x, z.y
    z.s.ellipse([x - R * 0.6, y - R * 0.3, x + R * 1.5, y + R * 0.7], fill=255)
    for i in range(int(rng.integers(2, 4))):
        r = int(R * rng.uniform(0.75, 1.1)); spr, ax, ay = SP.palm(int(rng.integers(0, 8)), r)
        z.bild(K.umfaerben(spr, {P.V0: G.MAC0, P.V1: (110, 150, 84), P.V2: (78, 118, 66), P.V3: (54, 88, 52)}), x + rng.integers(-7, 8) - ax, y - 5 - rng.integers(0, 7) - ay)


@baustein("pinie", r=(110, 130, 130, 70), text="Schirmpinie", ebene="top", gruppe=GR, var={"R": (34, 46)})
def pinie(z, rng, R=42, stamm=None):
    x, y = z.x, z.y
    var = int(rng.integers(0, 6)); st = stamm or int(R * 0.75); lean = int(rng.integers(-5, 6))
    z.s.ellipse([x - R * 0.5, y - R * 0.35, x + R * 1.35, y + R * 0.62], fill=255)
    _stamm(z.b, x, y, st, 5, ((190, 132, 96), (150, 96, 66), (104, 62, 44)), lean, 5)
    a0 = rng.uniform(0, math.tau)
    teile = [(0.0, 0.0, R * 0.6)] + [(math.cos(a0 + i * 2.1) * R * 0.52, math.sin(a0 + i * 2.1) * R * 0.3, R * rng.uniform(0.4, 0.5)) for i in range(3)]
    c = R + 24; im, d = K.neu(2 * c, 2 * c)
    for ox, oy, r in sorted(teile, key=lambda t: t[1]):
        spr, ax, ay = SP.crown((var + int(r)) % 6, int(r), "pine")
        K.einsetzen(im, spr, int(c + ox - ax), int(c + oy - ay))
    z.bild(im, x + lean - c, y - st - c + 6, "top")


@baustein("olive", r=(80, 100, 100, 50), text="Olivenbaum, knorriger Stamm", ebene="top", gruppe=GR, var={"R": (22, 30)})
def olive(z, rng, R=28):
    x, y = z.x, z.y; var = int(rng.integers(0, 6))
    z.s.ellipse([x - R * 0.55, y - R * 0.4, x + R * 1.25, y + R * 0.65], fill=255)
    gr = ((176, 164, 140), (134, 122, 100), (92, 82, 66))
    z.b.polygon([(x - 6, y + 1), (x - 3, y - 6), (x - 5, y - 14), (x + 1, y - 10), (x + 5, y - 16), (x + 4, y - 6), (x + 7, y + 1)], fill=gr[1], outline=gr[2])
    z.b.line([(x - 3, y - 1), (x - 2, y - 8)], fill=gr[0]); z.b.line([(x + 2, y), (x + 3, y - 9)], fill=gr[2]); z.b.point((x, y - 4), fill=gr[2])
    for ox, oy, r in ((0, 0, R), (-R * 0.45, R * 0.12, R * 0.55), (R * 0.5, -R * 0.1, R * 0.5)):
        spr, ax, ay = SP.crown((var + int(r)) % 6, int(r), "olive")
        z.bild(spr, x + ox - ax, y - 14 - R * 0.45 + oy - ay, "top")


@baustein("feige", r=(80, 90, 100, 50), text="Feigenbaum, breit und niedrig", ebene="top", gruppe=GR)
def feige(z, rng, R=30):
    x, y = z.x, z.y; var = int(rng.integers(0, 6))
    z.s.ellipse([x - R * 0.7, y - R * 0.3, x + R * 1.3, y + R * 0.6], fill=255)
    gr = ((196, 188, 172), (150, 142, 126), (104, 96, 84))
    for dx, lean in ((-3, -5), (0, 0), (3, 6)):
        z.b.line([(x + dx, y), (x + dx + lean, y - 12)], fill=gr[1], width=2); z.b.line([(x + dx - 1, y), (x + dx + lean - 1, y - 12)], fill=gr[0])
    z.b.line([(x - 5, y + 1), (x + 5, y + 1)], fill=gr[2])
    c = R + 20; im, d = K.neu(2 * c, 2 * c)
    for ox, oy, r in ((-R * 0.42, 2, R * 0.62), (R * 0.45, 0, R * 0.66), (0, -R * 0.18, R * 0.72)):
        spr, ax, ay = _krone(var + int(r), r, (G.FEI0, G.FEI1, G.FEI2, G.FEI3))
        K.einsetzen(im, spr, int(c + ox - ax), int(c + oy * 0.8 - ay))
    a = np.asarray(im); voll = a[..., 3] > 0
    for _ in range(int(R * 1.6)):                       # gelappte Blätter: kleine helle Hände
        px, py = int(c + rng.uniform(-R, R)), int(c + rng.uniform(-R * 0.8, R * 0.7))
        if not (0 < px < 2 * c - 3 and 0 < py < 2 * c - 3) or not voll[py - 2:py + 3, px - 2:px + 3].all(): continue
        col = G.FEI0 if (px - c) + (py - c) < R * 0.2 else G.FEI1
        d.line([(px - 2, py), (px + 2, py)], fill=col); d.line([(px, py - 2), (px, py + 1)], fill=col); d.point((px, py + 2), fill=G.FEI3)
    for _ in range(5):
        px, py = int(c + rng.uniform(-R * 0.7, R * 0.7)), int(c + rng.uniform(-R * 0.4, R * 0.6))
        if voll[py:py + 2, px:px + 2].all(): d.rectangle([px, py, px + 1, py + 1], fill=G.FEIGE_F)
    z.bild(im, x - c, y - 10 - R * 0.5 - c, "top")


@baustein("zypresse", r=(40, 120, 90, 50), text="Zypresse, schmale Säule", ebene="top", gruppe=GR, var={"hoehe": (64, 88)})
def zypresse(z, rng, hoehe=84, breite=None):
    x, y = z.x, z.y; h = int(hoehe); w = breite or max(12, h // 4.4); var = int(rng.integers(0, 99))
    W = int(w + 10); Y, X = np.mgrid[0:h + 4, 0:W]; cx = W / 2
    t = np.clip((h + 1 - Y) / h, 0, 1)
    halb = (w / 2) * np.sin(np.pi * np.clip(t * 0.9 + 0.1, 0, 1)) ** 0.6 * (1 - 0.3 * t)
    off = X - cx - (N.hash2(Y // 4, 0, var) - 0.5) * 2.4
    m = (np.abs(off) <= halb) & (Y >= 2) & (Y <= h + 1)
    q = off / np.maximum(halb, 1)
    a = np.zeros((h + 4, W, 4), np.uint8)
    hsh = N.hash2(X + (Y // 3) % 2, Y // 3, var + 3)
    a[m] = (*G.ZYP1, 255)
    a[m & (q < -0.25)] = (*G.ZYP0, 255); a[m & (q > 0.3)] = (*G.ZYP2, 255)
    a[m & (hsh < 0.16) & (q > -0.5)] = (*G.ZYP2, 255); a[m & (hsh < 0.07) & (q > 0.1)] = (*G.ZYP3, 255)
    a[m & (hsh > 0.9) & (q < 0.3)] = (*G.ZYP0, 255)
    im = K.rand(Image.fromarray(a), G.ZYP3)
    z.s.polygon([(x - 3, y - 1), (x + 4, y + 2), (x + h * 0.62, y + h * 0.3), (x + h * 0.66, y + h * 0.22), (x + h * 0.5, y + h * 0.12)], fill=255)
    z.s.ellipse([x - 5, y - 3, x + 9, y + 4], fill=255)
    z.b.rectangle([x - 1, y - 7, x + 1, y], fill=P.TRUNK1, outline=P.TRUNK2)
    z.bild(im, x - cx, y - 5 - h, "top")


@baustein("platane", r=(120, 140, 140, 70), text="Platane der Promenade; scheibe: rost, erde, bank, ohne", ebene="top", gruppe=GR, boden="pflaster",
          var={"scheibe": ("rost", "erde", "bank")})
def platane(z, rng, R=48, scheibe="rost", stamm=36):
    x, y = z.x, z.y; var = int(rng.integers(0, 6))
    if scheibe == "rost":                               # Baumrost aus Gusseisen
        z.b.rectangle([x - 15, y - 13, x + 15, y + 13], fill=G.EISEN2, outline=G.EISEN3)
        for k in range(-12, 13, 4):
            z.b.line([(x + k, y - 11), (x + k, y + 11)], fill=G.EISEN3)
        z.b.rectangle([x - 15, y - 13, x + 15, y - 13], fill=G.EISEN1)
        z.b.ellipse([x - 7, y - 6, x + 7, y + 6], fill=G.ERDE1, outline=G.EISEN3)
    elif scheibe in ("erde", "bank"):
        z.b.ellipse([x - 15, y - 12, x + 15, y + 12], fill=G.ERDE1, outline=G.STEIN3)
        z.b.ellipse([x - 12, y - 10, x + 8, y + 6], fill=G.ERDE0)
        for _ in range(6): z.b.point((x + rng.integers(-11, 12), y + rng.integers(-8, 9)), fill=P.V2)
    z.s.ellipse([x - R * 0.45, y - R * 0.35, x + R * 1.3, y + R * 0.62], fill=255)
    for t in range(stamm + 1):                          # gefleckte Rinde
        k = 3.5 * (1 + 0.45 * max(0, 1 - t / 5))
        for q in range(int(-k), int(k) + 1):
            hh = N.hash2((q + 9) // 2, t // 3, var)
            z.b.point((x + q, y - t), fill=G.PLAR0 if hh > 0.62 else G.PLAR2 if hh < 0.2 else G.PLAR1)
        z.b.point((x - k, y - t), fill=G.PLAR0); z.b.point((x + k, y - t), fill=G.PLAR2)
    if scheibe == "bank":                               # Rundbank um den Stamm
        z.b.ellipse([x - 19, y - 14, x + 19, y + 12], outline=INK, width=1)
        for r, col in ((18, P.W1), (16, P.W0), (14, P.W1), (12, P.W2)):
            z.b.ellipse([x - r, y - r * 0.72 - 1, x + r, y + r * 0.72 - 1], outline=col)
        z.b.ellipse([x - 11, y - 9, x + 11, y + 7], outline=INK)
    c = R + 26; im, d = K.neu(2 * c, 2 * c)
    a0 = rng.uniform(0, math.tau)
    for ox, oy, r in [(math.cos(a0 + i * 1.6) * R * 0.42, math.sin(a0 + i * 1.6) * R * 0.34, R * 0.6) for i in range(4)] + [(0, -2, R * 0.7)]:
        spr, ax, ay = _krone(var + int(ox), r, (G.PLA0, G.PLA1, G.PLA2, G.PLA3))
        K.einsetzen(im, spr, int(c + ox - ax), int(c + oy - ay))
    z.bild(im, x - c, y - stamm - c + 8, "top")


BOUG = {"magenta": (G.BOUG0, G.BOUG1, G.BOUG2, G.BOUG3), "orange": (G.BOUGO0, G.BOUGO1, G.BOUGO2, (130, 60, 20)),
        "weiss": ((255, 255, 255), (244, 240, 232), (214, 208, 196), (150, 144, 130)), "rot": ((250, 110, 96), (222, 60, 56), (176, 36, 44), (112, 20, 32)),
        "lila": ((190, 150, 236), (148, 100, 208), (110, 68, 168), (70, 40, 116))}


def _ranke(z, rng, pts, F, ebene, gruen=0.3):
    """Blühende Masse aus Ballen (x, y, r): oben hell, unten dunkel, Laub in Flecken, einzelne Blätter am Rand, Umriss in der tiefen Farbe."""
    mk = Image.new("L", (z.w, z.h), 0); d = K.Stift(mk)
    for px, py, r in pts:
        z.s.ellipse([px - r + 3, py - r + 5, px + r + 3, py + r + 5], fill=255)
        d.ellipse([px - r, py - r, px + r, py + r], fill=255)
    m = np.asarray(mk) > 0
    if not m.any(): return
    sd = int(rng.integers(0, 9999))
    Y, X = np.mgrid[0:z.h, 0:z.w]
    oben = ndi.distance_transform_edt(m)                                   # Abstand zum Rand
    kante_o = m & ~np.roll(m, 3, 0); kante_u = m & (~np.roll(m, -2, 0) | ~np.roll(m, -2, 1))
    f = N.fbm(X, Y, 9, sd); hsh = N.hash2(X // 2, Y // 2 + (X // 2) % 2, sd + 1)
    a = np.zeros((z.h, z.w, 4), np.uint8)
    a[m] = (*F[1], 255)
    a[m & ((f < 0.42) | kante_u)] = (*F[2], 255)
    a[m & ((f > 0.6) | kante_o) & ~kante_u] = (*F[0], 255)
    a[m & (hsh > 0.9) & (oben > 1.5)] = (*F[0], 255); a[m & (hsh < 0.1)] = (*F[2], 255)
    lb = N.fbm(X, Y, 13, sd + 7)                                           # Laubflecken
    laub = m & (lb < 0.28 + gruen * 0.42)
    a[laub] = (*P.V2, 255); a[laub & (hsh > 0.7)] = (*P.V1, 255); a[laub & ((hsh < 0.25) | kante_u)] = (*P.V3, 255)
    rand = ndi.binary_dilation(m, iterations=2) & ~m                       # Blätter, die herausschauen
    a[rand & (N.hash2(X // 2, Y // 2, sd + 3) < 0.22)] = (*P.V2, 255)
    lay = z.top if ebene == "top" else z.base
    lay.alpha_composite(K.rand(Image.fromarray(a), F[3] if gruen < 0.5 else P.V4))


@baustein("bougainvillea", r=lambda w: K.spann(w.get("zu", (96, 0)), 26, 22, w.get("haengt", 26) + w.get("stamm", 0) + 34), gruppe=GR, boden="krone",
          text="Bougainvillea über einer Mauerkrone von (x, y) nach `nach`; haengt Pixel herab; stamm = Mauerhöhe bis zum Boden",
          feld=(0, 0), frei=True, var={"farbe": ("magenta", "orange", "weiss", "rot", "lila")}, bsp={"zu": (110, 0), "stamm": 44})
def bougainvillea(z, rng, zu=(96, 0), haengt=26, farbe="magenta", ebene="base", stamm=0, dicht=1.0):
    x, y = z.x, z.y; dx, dy = zu; L = max(1.0, math.hypot(dx, dy)); n = max(4, int(L / 3.2 * dicht))
    lay, d = z.lage(ebene)
    if stamm:                                           # holziger Stamm die Mauer hinauf
        sx = x + dx * rng.uniform(0.1, 0.3); pts = [(sx + math.sin(k * 0.5) * 2.5, y + dy * 0.2 + stamm - k) for k in range(0, int(stamm) + 4, 3)]
        d.line(pts, fill=P.TRUNK2, width=2); d.line([(p[0] - 1, p[1]) for p in pts], fill=P.TRUNK1)
    ph = rng.uniform(0, 6); wl = rng.uniform(18, 34); pts = []
    for i in range(n):
        t = min(1, max(0, (i + rng.uniform(-0.3, 0.3)) / (n - 1)))
        tiefe = haengt * (0.25 + 0.75 * math.sin(t * L / wl + ph) ** 2) * rng.uniform(0, 1) ** 1.3
        pts.append((x + dx * t, y + dy * t + tiefe - 3, rng.uniform(3, 6.5)))
    for i in range(max(1, int(L / 34))):                # lange Ranken, die tief herabhängen
        t = rng.uniform(0.05, 0.95); l0 = haengt * rng.uniform(0.8, 1.5)
        for k in range(int(l0 / 4)):
            pts.append((x + dx * t + math.sin(k * 0.9) * 2.5, y + dy * t + k * 4, max(1.6, 4.5 - k * 0.45)))
    _ranke(z, rng, sorted(pts, key=lambda p: p[1]), BOUG[farbe], ebene)


@baustein("oleander", r=50, text="Oleander, blühender Strauch", gruppe=GR, var={"farbe": ("rosa", "weiss", "rot")})
def oleander(z, rng, R=15, farbe="rosa"):
    x, y = z.x, z.y; fl = {"rosa": G.OLEANDER1, "weiss": P.WH0, "rot": G.GERANIE0}[farbe]
    z.s.ellipse([x - R * 0.7, y - R * 0.3, x + R * 1.5, y + R * 0.8], fill=255)
    for ox, oy, r in ((-R * 0.5, -R * 0.9, R * 0.8), (R * 0.5, -R * 1.0, R * 0.85), (0, -R * 0.45, R)):
        spr, ax, ay = SP.bush(int(rng.integers(0, 8)), int(r), fl)
        z.bild(spr, x + ox - ax, y + oy - ay)
    if farbe == "rosa":
        for _ in range(6): z.b.point((x + rng.integers(-R, R), y - rng.integers(2, int(R * 1.6))), fill=G.OLEANDER0)


STRAUCH = {"lentisk": None, "rosmarin": G.LAVENDEL0, "ginster": P.YELLOW, "zistrose": (250, 236, 240), "thymian": G.OLEANDER0}


@baustein("strauch", r=36, text="Strauch der Macchia", gruppe=GR, boden="erde", var={"typ": tuple(STRAUCH)})
def strauch(z, rng, typ=None, R=None):
    x, y = z.x, z.y; art = typ or list(STRAUCH)[int(rng.integers(0, len(STRAUCH)))]; R = R or int(rng.integers(8, 13))
    z.s.ellipse([x - R * 0.6, y - R * 0.5, x + R * 1.3, y + R * 0.5], fill=255)
    spr, ax, ay = _busch(int(rng.integers(0, 8)), R, (G.MAC0, G.MAC1, G.MAC2, G.MAC3), STRAUCH[art])
    z.bild(spr, x - ax, y - R * 0.6 - ay)


@baustein("gras", r=20, text="Büschel trockenes Gras", gruppe=GR, boden="erde", frei=True)
def gras(z, rng):
    x, y = z.x, z.y
    for _ in range(int(rng.integers(2, 5))):
        bx, by = x + rng.integers(-7, 8), y + rng.integers(-4, 5)
        for k in range(int(rng.integers(4, 8))):
            a = rng.uniform(-1.0, 1.0); l0 = rng.uniform(3, 8)
            z.b.line([(bx, by), (bx + math.sin(a) * l0, by - math.cos(a) * l0)], fill=(G.HALM0, G.HALM1, G.HALM2)[k % 3])
        z.b.point((bx, by), fill=G.HALM2)


@baustein("agave", r=(50, 96, 50, 40), text="Agave; bluete=True mit hohem Blütenstand", gruppe=GR, boden="erde", var={"bluete": (False, True)})
def agave(z, rng, R=18, bluete=False):
    x, y = z.x, z.y; c = int(R + 8); im, d = K.neu(2 * c, 2 * c)
    z.s.ellipse([x - R * 0.5, y - R * 0.5, x + R * 1.2, y + R * 0.5], fill=255)
    for ring, (n, f) in enumerate(((int(rng.integers(9, 13)), 1.0), (7, 0.6), (4, 0.32))):
        a0 = rng.uniform(0, math.tau)
        for a, L in sorted(((a0 + i * math.tau / n + rng.uniform(-0.15, 0.15), R * f * rng.uniform(0.78, 1)) for i in range(n)), key=lambda b: math.sin(b[0])):
            ux, uy, vx, vy = math.cos(a), math.sin(a) * 0.72, -math.sin(a), math.cos(a) * 0.72
            lit = -(math.cos(a) + math.sin(a)) * 0.7071 + ring * 0.25
            col = G.AGA0 if lit > 0.35 else G.AGA1 if lit > -0.3 else G.AGA2
            wd = 3.4 * f ** 0.4
            d.polygon([(c + vx * wd, c + vy * wd), (c + ux * L, c + uy * L), (c - vx * wd, c - vy * wd)], fill=col, outline=G.AGA3)
            d.line([(c + ux * 2, c + uy * 2), (c + ux * L * 0.8, c + uy * L * 0.8)], fill=K.hell(col, 24) if lit > -0.3 else G.AGA1)
            d.point((c + ux * L, c + uy * L), fill=(96, 62, 44))
    z.bild(im, x - c, y - R * 0.45 - c)
    if bluete:
        hh = int(R * 3.6)
        z.t.line([(x, y - R * 0.45), (x + 1, y - hh)], fill=(150, 160, 104), width=2); z.t.line([(x - 1, y - R * 0.45), (x, y - hh)], fill=(190, 198, 140))
        for k in range(6):
            ty = y - hh + k * 6; l0 = 4 + k * 1.4
            for s in (-1, 1):
                z.t.line([(x, ty + 3), (x + s * l0, ty)], fill=(150, 160, 104))
                z.t.ellipse([x + s * l0 - 2.5, ty - 2.5, x + s * l0 + 2.5, ty + 1.5], fill=(222, 214, 110), outline=(150, 140, 60))


@baustein("kaktus", r=(40, 70, 40, 30), text="Feigenkaktus (feige) oder Säulenkaktus (saeule)", gruppe=GR, boden="erde", var={"typ": ("feige", "saeule")})
def kaktus(z, rng, typ="feige", gross=1.0):
    x, y = z.x, z.y; art = typ
    if art == "saeule":
        z.s.ellipse([x - 6, y - 4, x + 18 * gross, y + 4], fill=255)
        for dx, hh in sorted(((int(rng.integers(-9, 10) * gross), int(rng.integers(12, 34) * gross)) for _ in range(int(rng.integers(2, 5)))), key=lambda s: -s[1]):
            im, d = K.neu(11, hh + 6)
            d.ellipse([1, 1, 8, 9], fill=G.KAK1); d.rectangle([1, 5, 8, hh + 3], fill=G.KAK1)
            for q, col in ((1, G.KAK0), (2, G.KAK1), (3, G.KAK0), (4, G.KAK1), (5, G.KAK2), (6, G.KAK1), (7, G.KAK2), (8, G.KAK3)):
                d.line([(q, 4 if q in (1, 8) else 2), (q, hh + 3)], fill=col)
            for k in range(6, hh, 5): d.point((3, k), fill=G.STEIN0); d.point((6, k + 2), fill=G.STEIN1)
            if rng.random() < 0.4: d.rectangle([3, 0, 5, 1], fill=G.OLEANDER1)
            z.bild(K.rand(im, G.KAK3), x + dx - 5, y - hh - 4)
        return
    z.s.ellipse([x - 8 * gross, y - 5, x + 22 * gross, y + 5], fill=255)
    pads = [(rng.uniform(-6, 6) * gross, -6.0, rng.uniform(5, 6.5) * gross, rng.uniform(6, 8) * gross) for _ in range(int(rng.integers(2, 4)))]
    for _ in range(int(rng.integers(4, 9) * gross)):
        px, py, rx, ry = pads[int(rng.integers(0, len(pads)))]
        a = rng.uniform(-1.15, 1.15)
        pads.append((px + math.sin(a) * (rx + 3), py - math.cos(a) * (ry + 3), rng.uniform(3.8, 6) * gross, rng.uniform(5, 7.5) * gross))
    for px, py, rx, ry in sorted(pads, key=lambda p: p[1]):
        bx = [x + px - rx, y + py - ry, x + px + rx, y + py + ry]
        z.b.ellipse(bx, fill=G.KAK1, outline=G.KAK3)
        z.b.ellipse([bx[0] + 1, bx[1] + 1, bx[2] - 3, bx[3] - 4], fill=G.KAK0); z.b.ellipse([bx[0] + 3, bx[1] + 3, bx[2] - 2, bx[3] - 2], fill=G.KAK1)
        z.b.arc(bx, 0, 100, fill=G.KAK2)
        for _ in range(3): z.b.point((x + px + rng.uniform(-rx * 0.5, rx * 0.5), y + py + rng.uniform(-ry * 0.5, ry * 0.5)), fill=G.KAK3)
        if py < -14 and rng.random() < 0.55:
            fx = x + px + rng.uniform(-rx * 0.6, rx * 0.6)
            z.b.rectangle([fx - 1, y + py - ry - 2, fx + 1, y + py - ry], fill=(222, 74, 112) if rng.random() < 0.7 else G.ZITRONE, outline=(120, 30, 60))


TOPF = {"ton": (G.TON0, G.TON1, G.TON2, G.TON3), "kalk": (P.WH0, P.WH1, P.WH2, P.WH3), "blau": (G.BLAU0, G.BLAU1, G.BLAU2, (18, 40, 80)),
        "stein": (G.STEIN0, G.STEIN1, G.STEIN3, G.STEIN4), "gelb": ((250, 222, 120), (236, 190, 70), (196, 146, 40), (140, 100, 24))}
TOPFMASS = {"k": (8, 7), "m": (12, 10), "g": (18, 14), "xl": (24, 18)}
PFLANZEN = ("geranie", "lavendel", "buchs", "zitrone", "orange", "palme", "kaktus", "agave", "farn", "olive", "oleander", "boug", "kraeuter", "leer")


def _topf(d, x, y, w, hh, F, bauch=False):
    hw, b = w // 2, max(2, int(w * 0.34))
    if bauch:
        d.ellipse([x - hw - 1, y - hh, x + hw + 1, y], fill=F[1], outline=INK)
        d.ellipse([x - hw + 1, y - hh + 2, x - 1, y - 3], fill=F[0]); d.arc([x - hw - 1, y - hh, x + hw + 1, y], -30, 80, fill=F[2])
        d.rectangle([x - hw + 2, y - hh - 2, x + hw - 2, y - hh + 1], fill=F[1], outline=INK); d.point((x - hw + 3, y - hh - 1), fill=F[0])
        return
    d.polygon([(x - hw, y - hh), (x + hw, y - hh), (x + b, y), (x - b, y)], fill=F[1], outline=INK)
    k = max(1, w // 5)
    d.polygon([(x - hw + 1, y - hh + 1), (x - hw + 1 + k, y - hh + 1), (x - b + 1 + k, y - 1), (x - b + 1, y - 1)], fill=F[0])
    d.polygon([(x + hw - 1 - k, y - hh + 1), (x + hw - 1, y - hh + 1), (x + b - 1, y - 1), (x + b - 1 - k, y - 1)], fill=F[2])
    d.rectangle([x - hw - 1, y - hh - 2, x + hw + 1, y - hh], fill=F[1], outline=INK); d.line([(x - hw, y - hh - 1), (x - 1, y - hh - 1)], fill=F[0])
    if w >= 16: d.line([(x - b - 1, y - hh // 2), (x + b + 1, y - hh // 2)], fill=F[2])


@baustein("topf", r=(40, 80, 50, 30), text="Topfpflanze; groesse k, m, g, xl; topf ton, kalk, blau, stein, gelb; pflanze " + ", ".join(PFLANZEN), gruppe=GR, boden="pflaster",
          var={"pflanze": PFLANZEN, "groesse": ("k", "g", "xl"), "topf": ("kalk", "blau", "stein", "gelb")})
def topf(z, rng, groesse="m", pflanze=None, topf="ton", bauch=None):
    x, y = z.x, z.y; w, hh = TOPFMASS[groesse]
    pflanze = pflanze or PFLANZEN[int(rng.integers(0, len(PFLANZEN) - 1))]
    var = int(rng.integers(0, 8)); oy = y - hh - 2
    z.s.ellipse([x - w * 0.3, y - 3, x + w * 1.1, y + 3], fill=255)
    _topf(z.b, x, y, w, hh, TOPF[topf], bauch if bauch is not None else (groesse in ("g", "xl") and var % 3 == 0))
    z.b.line([(x - w // 2 + 1, oy), (x + w // 2 - 1, oy)], fill=G.ERDE2)
    R = w * 0.62
    if pflanze in ("geranie", "lavendel", "oleander", "boug", "kraeuter"):
        fl = {"geranie": (G.GERANIE0, P.PINK, P.WH0, G.GERANIE1)[var % 4], "lavendel": G.LAVENDEL0, "oleander": G.OLEANDER1, "boug": G.BOUG1, "kraeuter": None}[pflanze]
        far = (G.MAC0, G.MAC1, G.MAC2, G.MAC3) if pflanze in ("lavendel", "kraeuter") else None
        spr, ax, ay = _busch(var, max(5, R * 1.15), far, fl)
        z.bild(spr, x - ax, oy - R * 0.55 - ay)
        if pflanze == "boug":
            for k in range(int(hh * 0.7)): z.b.rectangle([x + w // 2 + (k % 2), oy + k, x + w // 2 + 1 + (k % 2), oy + k], fill=(G.BOUG0, G.BOUG1, G.BOUG2)[k % 3])
        if pflanze == "lavendel":
            for k in range(int(R)): z.b.line([(x - R + k * 2, oy - R * 1.2), (x - R + k * 2, oy - R * 1.2 - 2)], fill=G.LAVENDEL1)
    elif pflanze == "buchs":
        spr, ax, ay = SP.crown(var % 6, int(max(5, R * 1.05)), "ficus"); z.bild(spr, x - ax, oy - R * 0.8 - ay)
    elif pflanze in ("zitrone", "orange", "olive"):
        st = int(hh * 0.9) + 3
        z.b.line([(x, oy), (x, oy - st)], fill=P.TRUNK2, width=2); z.b.line([(x - 1, oy), (x - 1, oy - st)], fill=P.TRUNK1)
        spr, ax, ay = SP.crown(var % 6, int(max(6, R * 1.25)), "olive" if pflanze == "olive" else "ficus")
        lay = "top" if groesse == "xl" else "base"
        z.bild(spr, x - ax, oy - st - R * 0.6 - ay, lay)
        if pflanze != "olive":
            d = z.t if lay == "top" else z.b
            for _ in range(int(R * 0.9)):
                a, rr = rng.uniform(0, math.tau), rng.uniform(0, R * 0.95)
                qx, qy = x + math.cos(a) * rr, oy - st - R * 0.6 + math.sin(a) * rr
                d.rectangle([qx, qy, qx + 1, qy + 1], fill=G.ZITRONE if pflanze == "zitrone" else G.ORANGE_F)
    elif pflanze in ("palme", "farn"):
        r = int(max(8, R * (2.0 if pflanze == "palme" else 1.3))); spr, ax, ay = SP.palm(var, r)
        if pflanze == "farn": spr = K.umfaerben(spr, {P.TRUNK1: P.V2, P.TRUNK0: P.V1, P.ORANGE: P.V1})
        st = int(hh * 0.7) if pflanze == "palme" else 2
        if pflanze == "palme": z.b.line([(x, oy), (x, oy - st)], fill=P.TRUNK1, width=3)
        z.bild(spr, x - ax, oy - st - ay, "top" if groesse in ("g", "xl") and pflanze == "palme" else "base")
    elif pflanze == "kaktus":
        z.auf("kaktus", 0, -hh - 1, rng, typ=("saeule", "feige")[var % 2], gross=max(0.55, w / 20))
    elif pflanze == "agave":
        z.auf("agave", 0, -hh + 1, rng, R=max(7, int(w * 0.85)))


@baustein("topfgruppe", r=(70, 80, 80, 30), text="Töpfe vor einer Tür: n Stück, gemischt", gruppe=GR, boden="pflaster", var={"n": (3, 5, 7)}, feld=(2, 1))
def topfgruppe(z, rng, n=4, topf=None):
    ps = []
    for i in range(n):
        ps.append((rng.uniform(-3, 3), (i - (n - 1) / 2) * rng.uniform(11, 14), "kmgm"[int(rng.integers(0, 4))] if i else "g"))
    for i, (dy, dx, gr) in enumerate(sorted(ps)):
        z.auf("topf", dx, dy, rng, groesse=gr, topf=topf or ("ton", "ton", "kalk", "blau", "ton", "stein")[int(rng.integers(0, 6))])


KUEBEL = {"stein": (G.STEIN0, G.STEIN1, G.STEIN3), "holz": (P.W0, P.W1, P.W2), "kalk": (P.WH0, P.WH1, P.WH3), "rost": ((196, 120, 76), (160, 90, 56), (112, 60, 38)),
          "ton": (G.TON0, G.TON1, G.TON3), "zink": (G.STAHL1, G.STAHL2, G.STAHL3)}
KUEBELGRUEN = ("blumen", "hecke", "lavendel", "gras", "geranie", "bambus")


@baustein("blumenkuebel", r=lambda w: (int(w.get("laenge", 44)) // 2 + 24, int(w.get("laenge", 44)) // 2 + 44, int(w.get("laenge", 44)) // 2 + 30, int(w.get("laenge", 44)) // 2 + 20),
          text="Pflanzkasten, laenge Pixel, richtung 0 (quer) oder 90 (längs); material stein, holz, kalk, rost, ton, zink; pflanze " + ", ".join(KUEBELGRUEN),
          gruppe=GR, boden="pflaster", feld=(2, 1), var={"pflanze": KUEBELGRUEN, "material": ("holz", "kalk", "rost", "zink"), "richtung": (90,)})
def blumenkuebel(z, rng, laenge=44, richtung=0, material="stein", pflanze="blumen", tiefe=11):
    x, y = z.x, z.y; F = KUEBEL[material]; hl = int(laenge) // 2; q = richtung in (90, 270)
    if q:
        x0, y0, x1, y1 = x - tiefe // 2, y - hl, x + tiefe // 2, y + hl - 6
        z.s.polygon([(x1, y0 + 4), (x1 + 6, y0 + 8), (x1 + 6, y1 + 9), (x0 + 4, y1 + 9), (x0, y1 + 6)], fill=255)
    else:
        x0, y0, x1, y1 = x - hl, y - 7 - tiefe // 2, x + hl, y - 7
        z.s.polygon([(x1, y0 + 4), (x1 + 6, y0 + 8), (x1 + 6, y + 3), (x0 + 5, y + 3), (x0, y)], fill=255)
    z.b.rectangle([x0, y1, x1, y1 + 7], fill=F[1], outline=INK)                     # Vorderwand
    z.b.line([(x0 + 1, y1 + 6), (x1 - 1, y1 + 6)], fill=F[2])
    if material == "holz":
        for k in range(x0 + 5, x1, 6): z.b.line([(k, y1 + 1), (k, y1 + 6)], fill=F[2])
    z.b.rectangle([x0, y0, x1, y1], fill=F[0], outline=INK)                         # Rand von oben
    z.b.rectangle([x0 + 2, y0 + 2, x1 - 2, y1 - 2], fill=G.ERDE1)
    n = max(1, int((y1 - y0 if q else x1 - x0) / 7))
    for i in range(n):
        t = (i + 0.5) / n
        px, py = (x + rng.integers(-1, 2), y0 + 2 + (y1 - y0 - 4) * t) if q else (x0 + 3 + (x1 - x0 - 6) * t, (y0 + y1) / 2 + rng.integers(-1, 2))
        var = int(rng.integers(0, 8))
        if pflanze == "hecke":
            spr, ax, ay = SP.crown(var % 6, 7, "ficus"); z.bild(spr, px - ax, py - 5 - ay)
        elif pflanze == "gras":
            for k in range(7):
                a = rng.uniform(-0.9, 0.9); z.b.line([(px + k - 3, py), (px + k - 3 + math.sin(a) * 9, py - math.cos(a) * 10)], fill=(P.V1, P.V2, G.MAC0)[k % 3])
        elif pflanze == "bambus":
            for k in range(5):
                bx = px + k * 1.5 - 3; z.b.line([(bx, py), (bx + rng.uniform(-2, 2), py - 20)], fill=(P.V1, P.V2)[k % 2])
                z.b.line([(bx - 2, py - 14 - k), (bx + 2, py - 17 - k)], fill=P.V0)
        else:
            fl = {"blumen": (G.GERANIE0, P.YELLOW, P.PINK, P.WH0, G.LAVENDEL0, P.ORANGE)[var % 6], "lavendel": G.LAVENDEL0, "geranie": G.GERANIE0}[pflanze]
            spr, ax, ay = _busch(var, 7, (G.MAC0, G.MAC1, G.MAC2, G.MAC3) if pflanze == "lavendel" else None, fl); z.bild(spr, px - ax, py - 4 - ay)


RANK = {"jasmin": P.WH0, "boug": G.BOUG1, "wein": G.FEIGE_F, "efeu": None, "rose": G.GERANIE0}


@baustein("rankgitter", r=lambda w: (int(w.get("breite", 48)) // 2 + 16, int(w.get("hoehe", 44)) + 20, int(w.get("breite", 48)) // 2 + 22, 16),
          text="Rankgitter aus Holz vor einer Wand, breite × hoehe Pixel; pflanze jasmin, boug, wein, efeu, rose", gruppe=GR, boden="mauer", feld=(2, 0), frei=True,
          var={"pflanze": tuple(RANK)})
def rankgitter(z, rng, breite=48, hoehe=44, pflanze="jasmin", voll=0.6):
    x, y = z.x, z.y; w, h = int(breite), int(hoehe); x0, y0 = x - w // 2, y - h
    z.s.rectangle([x0 + 3, y0 + 4, x0 + w + 3, y + 2], fill=255)
    im, d = K.neu(w + 1, h + 1)
    for k in range(-h, w + h, 7):
        d.line([(k, 0), (k + h, h)], fill=P.W1); d.line([(k, h), (k + h, 0)], fill=P.W2)
    d.rectangle([0, 0, w, h], outline=P.W3); d.line([(1, 1), (w - 1, 1)], fill=P.W0)
    z.bild(im, x0, y0)
    pts = []
    for tr in range(int(rng.integers(3, 6))):                      # Triebe vom Fuß nach oben, verzweigt
        px, py, a = x0 + w * rng.uniform(0.15, 0.85), y - 1.0, rng.uniform(-0.5, 0.5)
        for k in range(int(h * voll * rng.uniform(0.7, 1.5) / 3.5)):
            px = min(x0 + w - 3, max(x0 + 3, px + math.sin(a) * 3.5)); py -= math.cos(a) * 3.5; a += rng.uniform(-0.5, 0.5)
            if py < y0 + 3: break
            pts.append((px, py, rng.uniform(2.2, 4.6)))
    fl = RANK[pflanze]
    F = (K.hell(fl, 40), fl, K.dunkel(fl, 0.8), P.V4) if fl else (P.V1, P.V2, P.V3, P.V4)
    _ranke(z, rng, pts, F, "base", gruen=0.8 if fl else 1.0)
    z.b.line([(x0 + w * 0.3, y), (x0 + w * 0.3 + 2, y - 8)], fill=P.TRUNK2, width=2)


def efeu(base, top, maske, seed=0, ursprung=(0, 0), dichte=0.75, ebene="base", bluete=None):
    """Flächenfüller: Efeu (oder mit bluete=Farbe wilder Wein, Jasmin) auf den Pixeln der Maske, Laub in Weltkoordinaten (nahtlos über Fenstergrenzen)."""
    lay = top if ebene == "top" else base
    m = np.asarray(maske, bool)
    if not m.any(): return
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    R = 20; a0, a1, b0, b1 = max(0, y0 - R), min(m.shape[0], y1 + R), max(0, x0 - R), min(m.shape[1], x1 + R)       # Abstand zum Maskenrand; am Bildrand geht die Maske weiter
    dist = ndi.distance_transform_edt(np.pad(m[a0:a1, b0:b1], 1, mode="edge"))[1 + y0 - a0:1 + y1 - a0, 1 + x0 - b0:1 + x1 - b0]
    m = m[y0:y1, x0:x1]
    Y, X = np.mgrid[y0:y1, x0:x1]; WX, WY = X + int(ursprung[0]), Y + int(ursprung[1])
    f = N.fbm(WX, WY, 30, seed + 5) * 0.75 + 0.5 * np.minimum(dist, 18) / 18          # zum Rand hin lückig, Zungen statt gerader Kante
    cov = m & (f > 1.0 - dichte * 0.6)
    if not cov.any(): return
    d1, d2, _, _, idv = N.cells(WX, WY, 5, seed + 2)                                   # Blätter als kleine Schuppen
    licht = N.fbm(WX, WY, 44, seed + 8)
    a = np.zeros((*m.shape, 4), np.uint8)
    a[cov] = (*P.V3, 255)
    a[cov & (idv > 0.45)] = (*P.V2, 255); a[cov & (idv > 0.8) & (licht > 0.45)] = (*P.V1, 255); a[cov & (idv < 0.14)] = (*P.V4, 255)
    a[cov & (d2 - d1 < 0.9) & (idv < 0.6)] = (*P.V4, 255)
    if bluete: a[cov & (N.hash2(WX // 2, WY // 2, seed + 9) > 0.94)] = (*bluete, 255)
    unten = cov & ~np.roll(cov, -1, 0) | cov & ~np.roll(cov, -1, 1)                   # dunkle Kante rechts und unten
    a[unten] = (*P.V4, 255)
    wurf = np.roll(np.roll(cov, 2, 0), 2, 1) & ~cov & m                                # Schatten des Laubs auf der Wand
    if ebene != "top" and wurf.any(): K._dunkel(base, wurf, int(x0), int(y0))
    lay.alpha_composite(Image.fromarray(a), (int(x0), int(y0)))
