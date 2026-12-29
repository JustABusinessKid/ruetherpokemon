"""Umland des Bereichs „rand“: Wald im Norden, Hecke und Zaun um den Park, Straßen, Felder mit Phase-2-Fläche, Sammelplätze, Serviceeingang West. Koordinaten in Feldern."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import karte as K, flaechen as F, k_boden as KB
import v_rand_dinge as D

N, TP = D.N, 32
WALDWEGE = ([(64.5, 131.5), (61, 112), (71, 93), (66, 62), (88, 38), (84, -4)], [(505, 214), (511, 192), (499, 164), (519, 122), (506, 82), (529, 40), (523, -4)], [(330, 27), (336, 16), (328, -4)])
LICHTUNG = [(313.0, 391.0, 321.2, 396.2), (356.5, 390.0, 409.5, 394.0), (453.5, 358.6, 459.6, 364.0), (105.5, 153.0, 113.6, 158.4)]      # Zufahrt der Sanität, Wagenbucht des Betriebshofs, Pförtner Ost, Hoteltor West
TEICHE = ((118.0, 60.5, 8.0, 4.6), (452.0, 38.0, 9.0, 5.0))
POLTER = ((92.0, 118.0), (215.0, 26.5), (356.0, 22.5), (489.0, 142.0))
HOCHSITZ = ((36.0, 212.6), (548.0, 248.4))
SAMMEL = [(s["name"], s["at"][0], s["at"][1] - (5.5 if "Nord" in s["name"] else 0)) for s in K.infra()["sammelplaetze"]]     # Nord: die Mitte liegt auf der Ringstraße, das Zeichen daneben auf der Wiese


def h1(*a):
    """fester Zufall 0 … 1 zu ganzen Zahlen"""
    return float(N.hash2(np.array([a[0]]), np.array([a[1]]), a[2] if len(a) > 2 else 0)[0])


# ---------------------------------------------------------------- Felderkarten, einmal je Lauf
@functools.lru_cache(None)
def innen():
    """bool je Feld: innerhalb der Ringstraße"""
    im = Image.new("1", (F.W, F.H), 0); ImageDraw.Draw(im).polygon([(int(x), int(y)) for x, y in F.fahrlinien()["ring"]], fill=1); return np.asarray(im).copy()


@functools.lru_cache(None)
def _gruen():
    """Abstand (Felder) bis zum Rand des Gehölzes; 0 = hier wächst nichts"""
    m = (F.feldklasse() == F.GRUEN) & (F.bereich_feld() == 4) & ~F.begehbar()
    for a, b, c, e in LICHTUNG: m[int(round(b)):int(round(e)), int(round(a)):int(round(c))] = False
    im = Image.new("1", (F.W, F.H), 0); d = ImageDraw.Draw(im); [d.line(w, fill=1, width=3) for w in WALDWEGE]; [d.ellipse([x - r - 1, y - q - 1, x + r + 1, y + q + 1], fill=1) for x, y, r, q in TEICHE]; [d.rectangle([x - 3, y - 2, x + 3, y + 2], fill=1) for x, y in POLTER + HOCHSITZ]
    m &= ~np.asarray(im); z = np.zeros((F.H, F.W), bool)                                                                                                           # am Zaun bleibt ein Streifen frei
    for ax, ay, bx, by in zaun():
        for t in (0, .25, .5, .75, 1): z[min(F.H - 1, int((ay + (by - ay) * t) // TP)), min(F.W - 1, int((ax + (bx - ax) * t) // TP))] = True
    m &= ~ndi.binary_dilation(z, np.ones((2, 2), bool)); return ndi.distance_transform_edt(np.pad(m, 1, mode="edge"))[1:-1, 1:-1]


@functools.lru_cache(None)
def _gehnah(): return ndi.distance_transform_edt(~F.begehbar())


# ---------------------------------------------------------------- Gehölz
def gehoelz(base, top, fe):
    """Kronen auf festen Zellen: im Wald groß und dicht, in der Hecke am Zaun kleiner. Was an begehbare Felder reicht, liegt in top."""
    gr, nah, drin = _gruen(), _gehnah(), innen(); L = []
    for g, hecke in ((80, False), (50, True)):
        for cy in range(fe.y0 // g - 2, (fe.y0 + fe.h) // g + 3):
            for cx in range(fe.x0 // g - 2, (fe.x0 + fe.w) // g + 3):
                a, b, c, e, f = (h1(cx, cy, s + g) for s in (1, 2, 3, 4, 5)); x, y = int((cx + .1 + .8 * a) * g), int((cy + .1 + .8 * b) * g); tx, ty = min(F.W - 1, max(0, x // TP)), min(F.H - 1, max(0, y // TP))
                if drin[ty, tx] != hecke or gr[ty, tx] <= 0: continue
                platz = gr[ty, tx] * TP; R = int((25 + 19 * c * c + (6 if e > .7 else 0)) if hecke else 40 + 36 * c * c + (8 if e > .8 else 0))
                if platz < R * .62: R = int(max(19, platz / .62))
                art = ("satt", "frisch", "satt", "tief", "tanne", "frisch", "oliv")[int(e * 7)] if hecke else ("satt", "frisch", "tief", "satt", "tanne", "oliv", "tanne", "frisch", "oliv", "oliv", "satt")[int(e * 11)]
                if not hecke and N.fbm(np.array([x]), np.array([y]), 900, 77, 2)[0] > .60: art = "tanne" if f < .55 else "tief"                                       # Nadelwaldstücke
                if platz < 40 and art == "tanne": art = "tief"
                L.append((y, x, art, R // 3 * 3, int(f * 7), nah[ty, tx] * TP < R + 46))
    for y, x, art, R, v, oben in sorted(L): D.baum(base, top, x - fe.x0, y - fe.y0, art, R, v, oben, stamm=oben and R > 30)


def einzelbaeume(base, top, fe):
    for x, y, art, R, v in _baeume():
        if fe.drin(x, y, 4): D.baum(base, top, *fe.px(x, y), art, R, v)


@functools.lru_cache(None)
def _baeume():
    """Bäume und Büsche auf Wiesen: nur Stämme auf Feldecken. Feldgehölz an den Ackerrändern wie in der Draufsicht, Baumreihe an der Landstraße"""
    out = []; geh, kl = F.begehbar(), F.feldklasse()
    def reihe(linie, schritt, streu, arten, Rmin, Rmax, s):
        for i, ((ax, ay), (bx, by)) in enumerate(zip(linie, linie[1:])):
            n = int(math.dist((ax, ay), (bx, by)) / schritt)
            for j in range(n):
                t = (j + h1(i, j, s) * .8) / n; x, y = round(ax + (bx - ax) * t + (h1(i, j, s + 1) - .5) * 2 * streu), round(ay + (by - ay) * t + (h1(i, j, s + 2) - .5) * 2 * streu)
                if 1 < x < F.W - 1 and 1 < y < F.H - 1 and (kl[y - 1:y + 1, x - 1:x + 1] == F.RASEN).all(): out.append((float(x), float(y), arten[int(h1(i, j, s + 3) * len(arten))], int(Rmin + (Rmax - Rmin) * h1(i, j, s + 4)) // 3 * 3, int(h1(i, j, s + 5) * 7)))
    busch = ("oliv", "satt", "oliv", "frisch")
    reihe([(0, 217.5), (40, 220), (82, 227)], 3.4, 1.6, busch, 24, 40, 11); reihe([(88.5, 229), (91, 290), (92.5, 345), (90, 408)], 4.6, 1.3, busch, 21, 39, 21); reihe([(488, 262), (487, 318)], 5.5, 1.2, busch, 22, 38, 31); reihe([(520, 258.5), (557, 256.5)], 4.0, 1.0, busch, 22, 36, 41)
    reihe([(21.5, 428), (21.5, 556)], 6.0, 1.0, busch, 24, 42, 51); reihe([(537.5, 428), (537.5, 556)], 6.0, 1.0, busch, 24, 42, 61); reihe([(24, 556.5), (536, 556.5)], 5.2, 1.0, ("satt", "tief", "frisch", "oliv"), 27, 48, 71)
    for x0, x1 in ((36, 146), (164, 240), (322, 392), (412, 520)): reihe([(x0, 426.5), (x1, 426.5)], 9.0, .8, ("satt", "frisch", "tief", "satt"), 39, 54, int(x0) + 81)
    reihe([(120, 409.5), (205, 409.5)], 11.0, 1.8, ("satt", "frisch", "oliv"), 33, 51, 91); reihe([(368, 408), (440, 406)], 11.0, 2.2, ("satt", "oliv", "frisch"), 33, 51, 101)
    reihe([(474, 300), (473, 322)], 7.0, 2.0, ("satt", "frisch"), 33, 48, 111); reihe([(473, 372), (486, 400)], 8.0, 2.5, ("oliv", "satt"), 30, 48, 121)
    for i in range(230):                                                          # lose Büsche auf den Wiesen am Wald
        a, b = h1(i, 1, 131), h1(i, 2, 131); x, y = round(a * F.W), round(b * 214)
        if 2 < x < F.W - 2 and 2 < y and (kl[y - 2:y + 2, x - 2:x + 2] == F.RASEN).all(): out.append((float(x), float(y), busch[i % 4], 21 + i % 5 * 3, i % 7))
    frei = [(s[1], s[2], 7.0) for s in SAMMEL] + [(93.5, 328.5, 4.0)]; return sorted({(x, y): (x, y, a, R, v) for x, y, a, R, v in out if all(math.dist((x, y), q[:2]) > q[2] for q in frei)}.values(), key=lambda e: (e[1], e[0]))


# ---------------------------------------------------------------- Waldwege, Teiche, Holz
@functools.lru_cache(None)
def _waldweg(i):
    """ein Waldweg als eigenes Bild in Weltpixeln -> (Bild, x0, y0). PIL rundet breite Linien je nach Lage im Bild anders, gezeichnet je Ausschnitt gäbe es Nähte"""
    P = [(round(x * TP), round(y * TP)) for x, y in WALDWEGE[i]]; x0, y0 = min(p[0] for p in P) - 60, min(p[1] for p in P) - 60; im = Image.new("RGBA", (max(p[0] for p in P) + 60 - x0, max(p[1] for p in P) + 60 - y0), (0, 0, 0, 0)); d = ImageDraw.Draw(im); P = [(x - x0, y - y0) for x, y in P]
    for br, f, v in ((104, (52, 66, 36), 0), (88, (126, 104, 70), 0), (70, (146, 122, 84), 0), (12, (104, 82, 54), -20), (12, (104, 82, 54), 20), (4, (84, 66, 42), -22), (4, (84, 66, 42), 18), (12, (98, 126, 58), 0)):
        for (ax, ay), (bx, by) in zip(P, P[1:]):
            L = math.dist((ax, ay), (bx, by)); nx, ny = -(by - ay) / L * v, (bx - ax) / L * v; d.line([(ax + int(nx), ay + int(ny)), (bx + int(nx), by + int(ny))], fill=f, width=br)
            if br > 12: d.ellipse([bx - br // 2, by - br // 2, bx + br // 2, by + br // 2], fill=f)
    return im, x0, y0


def wald_boden(base, top, fe):
    d = ImageDraw.Draw(base)
    for i, w in enumerate(WALDWEGE):
        if not fe.sieht(min(p[0] for p in w), min(p[1] for p in w), max(p[0] for p in w), max(p[1] for p in w)): continue
        im, x0, y0 = _waldweg(i); D.KW._rand(base, im, x0 - fe.x0, y0 - fe.y0); d = ImageDraw.Draw(base); P = fe.P(w)
        x, y = P[0]                                                               # Schranke am Waldrand, Findlinge daneben
        if w[0][1] > 100: findling(base, x - 52, y - 14, 1); findling(base, x + 54, y - 10, 2); balken(base, x - 40, y - 22, x + 40)
    for i, (tx, ty, r, q) in enumerate(TEICHE):
        if not fe.sieht(tx - r, ty - q, tx + r, ty + q): continue
        x, y = fe.px(tx, ty); form = lambda s: [(x + int(math.cos(w) * r * TP * s * (.95 + .07 * math.sin(2 * w + i) + .05 * math.cos(3 * w + i * 2))), y + int(math.sin(w) * q * TP * s * (.95 + .07 * math.sin(2 * w + i) + .05 * math.cos(3 * w + i * 2)))) for w in [math.tau * v / 56 for v in range(56)]]
        for s, f in ((1.12, (64, 92, 48)), (1.03, (120, 108, 72)), (.98, (52, 118, 122)), (.88, (40, 98, 110)), (.70, (30, 78, 96))): d.polygon(form(s), fill=f)
        for j in range(26):
            a_, b_ = h1(i, j, 5) * 6.28, .3 + .62 * h1(i, j, 6); a, b = x + int(math.cos(a_) * r * TP * b_ * .85), y + int(math.sin(a_) * q * TP * b_ * .85)
            if j % 3: d.ellipse([a - 6, b - 4, a + 6, b + 4], fill=(86, 156, 74), outline=(40, 92, 50)); d.line([(a, b), (a + 6, b - 1)], fill=(40, 92, 50))
            else: d.line([(a - 14, b), (a + 12, b)], fill=(130, 190, 196)); d.line([(a - 6, b + 3), (a + 18, b + 3)], fill=(92, 158, 170))
        for j in range(30): a_ = h1(i, j, 7) * 6.28; a, b = x + int(math.cos(a_) * r * TP * .97), y + int(math.sin(a_) * q * TP * .97); [d.line([(a + v * 3, b), (a + v * 4, b - 14 - (j + v) % 3 * 4)], fill=(112, 150, 66) if v % 2 else (76, 116, 52)) for v in range(-2, 3)]; d.rectangle([a - 1, b - 20, a + 1, b - 13], fill=(108, 72, 42))
    for i, (px, py) in enumerate(POLTER):
        if fe.drin(px, py): holzstoss(base, *fe.px(px, py), i)


def findling(base, x, y, s=0, r=13):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - r, y), (x + r, y), (x + r + 10, y + 7), (x - r + 10, y + 7)], 80); q = [(x - r, y), (x - r + 3, y - r), (x - 2, y - r - 5), (x + r - 4, y - r + 1), (x + r, y - 2), (x + r - 3, y + 4), (x - r + 3, y + 5)]
    d.polygon(q, fill=(134, 130, 118), outline=D.INK); d.polygon([(x - r + 3, y - r + 1), (x - 2, y - r - 3), (x + 4, y - r + 3), (x - 4, y - 4)], fill=(178, 174, 160)); d.line([(x + 2, y - 4), (x + r - 4, y + 2)], fill=(96, 92, 84)); d.point((x - 6, y), fill=(98, 122, 70)); d.rectangle([x - 9, y + 1, x - 5, y + 3], fill=(98, 122, 70))


def balken(base, x0, y, x1):
    d = ImageDraw.Draw(base); D.schatten(base, [(x0, y + 2), (x1, y + 2), (x1 + 12, y + 9), (x0 + 12, y + 9)], 80)
    for x in (x0, x1): d.rectangle([x - 4, y - 18, x + 4, y + 2], fill=D.HOLZ[2], outline=D.INK)
    for i, x in enumerate(range(x0, x1, 16)): d.rectangle([x, y - 18, min(x1, x + 16), y - 11], fill=(214, 62, 48) if i % 2 else (246, 244, 236))
    d.rectangle([x0, y - 18, x1, y - 11], outline=D.INK)


def holzstoss(base, x, y, s=0):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 74, y + 10), (x + 74, y + 10), (x + 96, y + 26), (x - 52, y + 26)], 90); d.rectangle([x - 74, y - 46, x + 74, y - 8], fill=D.HOLZ[3], outline=D.INK)
    for i in range(5): d.rectangle([x - 74 + (i * 7) % 11, y - 46 + i * 8, x + 74 - (i * 5) % 9, y - 40 + i * 8], fill=D.HOLZ[1 + i % 2], outline=D.HOLZ[4])
    for r in range(3):
        for i in range(12 - r): a, b = x - 68 + i * 12 + r * 6, y + 6 - r * 10; d.ellipse([a - 6, b - 6, a + 6, b + 6], fill=(214, 176, 120), outline=D.HOLZ[4]); d.ellipse([a - 3, b - 3, a + 2, b + 2], outline=(176, 134, 84))


# ---------------------------------------------------------------- Zaun
@functools.lru_cache(None)
def zaun():
    """[(ax, ay, bx, by)] in Weltpixeln: die Außenkante der fünf Bereiche, ein drittel Feld nach außen gerückt, alle zwei Felder ein Pfosten; wo jemand gehen kann, bleibt er offen"""
    kanten = {}
    for z in K.zonen().values():
        for a, b in zip(z, z[1:] + z[:1]): k = tuple(sorted((tuple(round(v, 1) for v in a[:2]), tuple(round(v, 1) for v in b[:2])))); kanten[k] = kanten.get(k, 0) + 1
    import haeuser as HS
    geh, haus, out, mitte = F.begehbar(), HS.besitz() != 0, [], (282, 232)
    for (a, b), n in sorted(kanten.items()):
        if n > 1: continue
        L = math.dist(a, b); ex, ey = (b[0] - a[0]) / L, (b[1] - a[1]) / L; nx, ny = -ey, ex; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if nx * (m[0] - mitte[0]) + ny * (m[1] - mitte[1]) < 0: nx, ny = -nx, -ny
        k = max(1, round(L / 2)); P = [(a[0] + ex * L * i / k + nx * .34, a[1] + ey * L * i / k + ny * .34) for i in range(k + 1)]
        for p, q in zip(P, P[1:]):
            if any(geh[min(F.H - 1, int(p[1] + (q[1] - p[1]) * t)), min(F.W - 1, int(p[0] + (q[0] - p[0]) * t))] for t in (.05, .5, .95)): continue
            if ny > .5 and any(haus[min(F.H - 1, int((p[1] + q[1]) / 2 - v)), min(F.W - 1, int((p[0] + q[0]) / 2))] for v in (1.2, 2.2, 3.0)): continue                                     # im Süden bildet die Hauswand die Grenze, ein Zaun davor verdeckte die Fassade
            if any(min(p[0], q[0]) < c and max(p[0], q[0]) > a_ and min(p[1], q[1]) < e + 1 and max(p[1], q[1]) > b_ - 1 for a_, b_, c, e in LICHTUNG[1:]): continue
            out.append(tuple(int(math.floor(v * TP + .5)) for v in (*p, *q)))
    for a, b in (((356.2, 390.9), (356.2, 394.4)), ((356.2, 394.4), (409.9, 394.4)), ((409.9, 394.4), (409.9, 390.9))):                                             # um die Wagenbucht des Betriebshofs herum
        k = max(1, round(math.dist(a, b) / 2)); out += [tuple(int(round((a[j % 2] + (b[j % 2] - a[j % 2]) * (i + j // 2) / k) * TP)) for j in range(4)) for i in range(k)]
    return sorted(out, key=lambda e: max(e[1], e[3]))


def zaun_zeichnen(base, top, fe):
    d = ImageDraw.Draw(base)
    for i, (ax, ay, bx, by) in enumerate(zaun()):
        a, b = (ax - fe.x0, ay - fe.y0), (bx - fe.x0, by - fe.y0)
        if max(a[0], b[0]) < -20 or min(a[0], b[0]) > fe.w + 20 or max(a[1], b[1]) < -20 or min(a[1], b[1]) > fe.h + 60: continue
        D.schatten(base, [a, b, (b[0] + 14, b[1] + 8), (a[0] + 14, a[1] + 8)], 50); D.zaunfeld(d, a, b); [D.pfosten(d, *p, kopf=(230, 50, 40) if (p[0] + fe.x0) % 640 < 64 and (p[1] + fe.y0) % 448 < 72 else None) for p in (a, b)]


# ---------------------------------------------------------------- Straßen
def linie(base, fe, punkte, breit=5, farbe=(232, 232, 224), strich=None):
    """Markierung in Feldern, etwas abgefahren: Zufall nach Weltpixeln"""
    P = fe.P(punkte); x0, y0, x1, y1 = min(p[0] for p in P) - breit, min(p[1] for p in P) - breit, max(p[0] for p in P) + breit, max(p[1] for p in P) + breit; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(base.width, x1), min(base.height, y1)
    if X1 <= X0 or Y1 <= Y0: return
    im = Image.new("1", (X1 - X0, Y1 - Y0), 0); d = ImageDraw.Draw(im)
    for (ax, ay), (bx, by) in zip(P, P[1:]):
        if strich is None: d.line([(ax - X0, ay - Y0), (bx - X0, by - Y0)], fill=1, width=breit); continue
        L = math.dist((ax, ay), (bx, by)); t = 0
        while t < L: u = min(L, t + strich[0]); d.line([(int(round(ax + (bx - ax) * t / L)) - X0, int(round(ay + (by - ay) * t / L)) - Y0), (int(round(ax + (bx - ax) * u / L)) - X0, int(round(ay + (by - ay) * u / L)) - Y0)], fill=1, width=breit); t += sum(strich)
    _farbe(base, fe, np.asarray(im), X0, Y0, farbe)


def _farbe(base, fe, m, X0, Y0, farbe, anteil=.93):
    if not m.any(): return
    ys, xs = np.nonzero(m); g = N.hash2((xs + X0 + fe.x0) // 2, (ys + Y0 + fe.y0) // 2, 9) < anteil; q = np.array(base.crop((X0, Y0, X0 + m.shape[1], Y0 + m.shape[0]))); q[ys[g], xs[g], :3] = farbe; base.paste(Image.fromarray(q), (X0, Y0))


def flaeche(base, fe, formen, farbe=(232, 232, 224), anteil=.93):
    """flache Farbflächen: Vielecke in Feldern"""
    for f in formen:
        P = fe.P(f); X0, Y0, X1, Y1 = max(0, min(p[0] for p in P)), max(0, min(p[1] for p in P)), min(base.width, max(p[0] for p in P) + 1), min(base.height, max(p[1] for p in P) + 1)
        if X1 <= X0 or Y1 <= Y0: continue
        im = Image.new("1", (X1 - X0, Y1 - Y0), 0); ImageDraw.Draw(im).polygon([(x - X0, y - Y0) for x, y in P], fill=1); _farbe(base, fe, np.asarray(im), X0, Y0, farbe, anteil)


def pfeil(base, fe, x, y, art="gerade", richtung=0, g=1.0, farbe=(232, 232, 224)):
    """Richtungspfeil auf der Fahrbahn: Mitte (x, y), richtung 0 = nach rechts, 90 unten"""
    if not fe.drin(x, y, 4): return
    c, s = ((1, 0), (0, 1), (-1, 0), (0, -1))[richtung // 90]; q = lambda *l: [(x + (a * c - b * s) * g, y + (a * s + b * c) * g) for a, b in l]; f = []
    if art.startswith("gerade"): e = 0 if art == "gerade" else .7; f += [q((-1.5, -.09), (.7 + e, -.09), (.7 + e, .09), (-1.5, .09)), q((.6 + e, -.36), (1.5 + e, 0), (.6 + e, .36))]
    if art != "gerade": v = 1 if "rechts" in art else -1; f += [q((-1.5, -.09), (-.2, -.09), (-.2, .09), (-1.5, .09)), q((-.45, 0), (-.15, 0), (.42, v * .62), (.18, v * .62)), q((-.06, v * .6), (.66, v * .6), (.3, v * 1.2))]
    flaeche(base, fe, f, farbe)


EINFAHRTEN = (28.5, 155.0, 403.0, 529.0)                                          # Mitten der vier Zufahrten des Besucherparkplatzes


def strassen(base, top, fe):
    if fe.sieht(0, 410, 560, 434):
        for x0, x1 in ((0, 246.4), (313.6, 560)):
            for y in (415.72, 422.28): linie(base, fe, [(x0, y), (x1, y)], 4)
        for x, y, z, f in ((140, 414, "raute", None), (440, 414, "raute", None), (214, 424, "raute", None), (380, 424, "raute", None), *[(round(x_) + e, 425, z_, f_) for x_ in EINFAHRTEN for e, z_, f_ in ((-3, "dreieck", None), (4, "p", (36, 92, 156)))], (242, 414, "familie", (36, 92, 156)), (317, 424, "familie", (36, 92, 156))):
            if fe.drin(x, y): D.schild(base, top, *fe.px(x, y), z if f else "pfeil", f or (36, 92, 156), 64, "tafel" if f else z)
        for x in EINFAHRTEN:
            if not fe.drin(x, 425, 14): continue
            flaeche(base, fe, [[(x - 2.3, 422.05), (x + 2.3, 422.05), (x + 2.3, 422.5), (x - 2.3, 422.5)]], (90, 96, 104), 1.0)                    # Randlinie offen, Haltelinie der Ausfahrt
            linie(base, fe, [(x - 2.2, 423.2), (x - .1, 423.2)], 11); linie(base, fe, [(x, 423.8), (x, 430.6)], 4)
            pfeil(base, fe, x - 1.15, 426.4, "gerade", 270, .8); pfeil(base, fe, x + 1.15, 426.9, "gerade", 90, .8); pfeil(base, fe, x - 8, 420.8, "gerade-rechts", 0); pfeil(base, fe, x + 8, 417.2, "gerade-links", 180)
    for x, y, licht in _ringrand():                                               # Leitpfosten außen, Lampen innen in der Hecke
        if not fe.drin(x, y): continue
        p = fe.px(x, y)
        if licht: fe.ding(base, top, "gruen:laterne", x, y, typ="modern", seed=int(x)); fe.leuchte(x, y - 2.0, "laterne", "kalt", 3.4)
        else: leitpfosten(base, *p)


def leitpfosten(base, x, y):
    d = ImageDraw.Draw(base); D.schatten(base, [(x, y), (x + 3, y), (x + 13, y + 6), (x + 10, y + 6)], 70); d.rectangle([x - 3, y - 17, x + 3, y], fill=(246, 246, 240), outline=D.INK); d.rectangle([x - 2, y - 14, x + 2, y - 10], fill=(40, 42, 48)); d.rectangle([x - 1, y - 13, x + 1, y - 11], fill=(250, 190, 60))


@functools.lru_cache(None)
def _ringrand():
    P = F.fahrlinien()["ring"]; out = []; geh, kl = F.begehbar(), F.feldklasse(); s = 0.0; na = nl = 4.0
    for (ax, ay), (bx, by) in zip(P, P[1:] + P[:1]):
        L = math.dist((ax, ay), (bx, by)); ex, ey = (bx - ax) / L, (by - ay) / L; t = 0.0
        while t < L:
            x, y = ax + ex * t, ay + ey * t; mx, my = x - 282, y - 232; n = (-ey, ex) if -ey * mx + ex * my > 0 else (ey, -ex)
            if s >= na:
                for v in (3.4, 3.9, 4.4):
                    q = (round(x + n[0] * v), round(y + n[1] * v))
                    if (kl[q[1] - 1:q[1] + 1, q[0] - 1:q[0] + 1] == F.RASEN).all(): out.append((float(q[0]), float(q[1]), False)); na = s + 9; break
            if s >= nl:
                for v in (3.6, 4.1, 4.7):
                    q = (round(x - n[0] * v), round(y - n[1] * v))
                    if (kl[q[1] - 1:q[1] + 1, q[0] - 1:q[0] + 1] == F.GRUEN).all(): out.append((float(q[0]), float(q[1]), True)); nl = s + 17; break
            t += .5; s += .5
    for x in range(8, 556, 12):
        for y in (414.0, 424.0):
            if (kl[int(y) - 1:int(y) + 1, x - 1:x + 1] == F.RASEN).all() and not (314 < x < 360 and y < 420): out.append((float(x), y, False))
    return sorted(out, key=lambda e: e[1])


# ---------------------------------------------------------------- Felder, Phase-2-Fläche
PHASE2 = [(3.4, 229.4), (83.6, 236.4), (92.4, 407.6), (3.4, 407.6)]


def felder(base, top, fe):
    if fe.sieht(0, 215, 100, 412):
        for (ax, ay), (bx, by) in zip(PHASE2, PHASE2[1:] + PHASE2[:1]):           # abgesteckt: Vermessungspfähle mit Band
            n = max(1, round(math.dist((ax, ay), (bx, by)) / 14)); q = [(round(ax + (bx - ax) * i / n), round(ay + (by - ay) * i / n)) for i in range(n + 1)]
            q = [p for p in q if not (81 < p[0] < 91 and 257 < p[1] < 268)]        # nicht über den Sammelplatz
            for a, b in zip(q, q[1:]):
                if math.dist(a, b) < 20 and fe.sieht(min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])): linie(base, fe, [(a[0], a[1] - .32), (b[0], b[1] - .32)], 2, (232, 92, 60), (26, 9))
            for p in q[:-1]:
                if fe.drin(*p): pflock(base, *fe.px(*p))
        for i in range(60):
            x, y = round(4 + h1(i, 1, 201) * 78), round(309 + h1(i, 2, 201) * 37)
            if fe.drin(x, y) and x % 3 == 0: ballen(base, *fe.px(x, y), i)
        if fe.drin(92, 330, 6): bauschild(base, top, *fe.px(92, 330))
        if fe.drin(86, 351, 6): fe.ding(base, top, "gruen:bank", 87.0, 352.0, typ="holz")
    for x, y in HOCHSITZ:
        if fe.drin(x, y, 6): hochsitz(base, top, *fe.px(x, y))
    for x, y in ((93, 214), (94, 214), (95, 214)):
        if fe.drin(x, y): bienen(base, *fe.px(x, y), int(x))


def pflock(base, x, y):
    d = ImageDraw.Draw(base); D.schatten(base, [(x, y), (x + 3, y), (x + 16, y + 8), (x + 13, y + 8)], 70); d.rectangle([x - 2, y - 26, x + 2, y], fill=D.HOLZ[1], outline=D.INK); d.rectangle([x - 2, y - 26, x + 2, y - 18], fill=(226, 60, 44), outline=D.INK); d.polygon([(x + 3, y - 25), (x + 15, y - 21), (x + 3, y - 17)], fill=(250, 214, 60), outline=D.INK)


@functools.lru_cache(None)
def _ballenbild(v):
    im, d = D.neu(40, 34); d.rounded_rectangle([3, 6, 36, 28], 6, fill=(206, 168, 92), outline=D.INK); d.rounded_rectangle([5, 7, 34, 14], 4, fill=(232, 200, 124)); [d.line([(5 + (q * 7 + v * 3) % 28, 9 + q % 17), (11 + (q * 7 + v * 3) % 28, 9 + q % 17)], fill=(170, 132, 66) if q % 2 else (240, 214, 146)) for q in range(24)]
    d.line([(12, 7), (12, 27)], fill=(236, 240, 236)); d.line([(27, 7), (27, 27)], fill=(236, 240, 236)); return im


def ballen(base, x, y, v): D.schatten(base, [(x - 14, y + 6), (x + 16, y + 6), (x + 28, y + 14), (x - 4, y + 14)], 90); D.setz(base, _ballenbild(v % 4), x, y, 20, 22)


def bauschild(base, top, x, y):
    """Bautafel der Phase-2-Fläche: Bild eines Felsens mit Wasserfall, keine Schrift"""
    d = ImageDraw.Draw(base)
    for q in (0, 96): d.rectangle([x + q - 3, y - 20, x + q + 3, y], fill=D.HOLZ[2], outline=D.INK); D.schatten(base, [(x + q, y), (x + q + 4, y), (x + q + 40, y + 18), (x + q + 36, y + 18)], 70)
    im, d = D.neu(124, 100); d.rectangle([10, 60, 16, 90], fill=D.HOLZ[2], outline=D.INK); d.rectangle([106, 60, 112, 90], fill=D.HOLZ[2], outline=D.INK); d.rectangle([1, 2, 121, 70], fill=(246, 246, 240), outline=D.INK); d.rectangle([5, 6, 117, 54], fill=(150, 206, 232))
    d.polygon([(8, 54), (30, 26), (44, 34), (62, 10), (84, 30), (94, 24), (115, 54)], fill=(112, 108, 100), outline=D.INK); d.polygon([(30, 26), (44, 34), (62, 10), (58, 40), (40, 46)], fill=(156, 152, 140)); d.polygon([(66, 18), (72, 24), (76, 54), (62, 54)], fill=(214, 240, 250)); d.line([(69, 24), (69, 52)], fill=(120, 186, 220)); d.rectangle([5, 50, 117, 54], fill=(62, 140, 176)); d.rectangle([5, 57, 117, 67], fill=(226, 92, 44))
    [d.rectangle([12 + i * 15, 61, 21 + i * 15, 63], fill=(255, 236, 214)) for i in range(7)]; D.setz(top, im, x, y, 13, 92)


def hochsitz(base, top, x, y):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 18, y), (x + 18, y), (x + 70, y + 26), (x + 34, y + 26)], 80); [d.line([(x + a, y), (x + int(a * .7), y - 40)], fill=D.HOLZ[3], width=5) for a in (-20, 20)]; [d.line([(x - 6, y - q), (x + 6, y - q)], fill=D.HOLZ[1], width=2) for q in range(2, 40, 7)]
    im, d = D.neu(64, 70); d.rectangle([10, 28, 54, 62], fill=D.HOLZ[2], outline=D.INK); [d.line([(10, q), (54, q)], fill=D.HOLZ[3]) for q in range(34, 62, 6)]; d.rectangle([17, 34, 47, 43], fill=(34, 32, 30)); d.polygon([(4, 30), (10, 8), (54, 8), (60, 30)], fill=D.HOLZ[3], outline=D.INK); d.line([(11, 10), (53, 10)], fill=D.HOLZ[1], width=2); D.setz(top, im, x, y - 26, 32, 64)


def bienen(base, x, y, s):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 9, y), (x + 9, y), (x + 20, y + 7), (x + 2, y + 7)], 80); D.quader(d, x - 9, y - 8, x + 9, y, 20, (200, 206, 208), ((226, 178, 70), (120, 170, 196), (206, 98, 74))[s % 3]); d.rectangle([x - 5, y - 4, x + 5, y - 3], fill=D.INK)


# ---------------------------------------------------------------- Sammelplätze, Serviceeingang West
def sammelplaetze(base, top, fe):
    for i, (name, x, y) in enumerate(SAMMEL):
        x, y = round(x), round(y)
        if not fe.drin(x, y, 9): continue
        bx, by = fe.px(x, y); im = Image.new("1", (128, 128), 0); d = ImageDraw.Draw(im); d.rounded_rectangle([0, 0, 127, 127], 10, fill=1); X0, Y0 = bx - 64, by - 64
        q, d = D.neu(128, 128); d.rounded_rectangle([0, 0, 127, 127], 12, fill=(34, 140, 84)); d.rounded_rectangle([5, 5, 122, 122], 9, outline=(240, 246, 240), width=4); D.zeichen(d, 64, 64, "sammeln", (244, 248, 244), 3.4); D.setz(base, q, X0, Y0)                            # großes Zeichen am Boden
        for a, b in ((-4, -4), (4, -4), (-4, 4), (4, 4)): poller(base, *fe.px(x + a, y + b), (34, 140, 84))
        D.schild(base, top, *fe.px(x - 2, y - 4), "sammeln", (34, 140, 84), 70, g=.9); fe.ding(base, top, "gruen:laterne", float(x + 2), float(y - 4), typ="modern"); fe.leuchte(x + 2, y - 6.1, "laterne", "kalt", 4.0)
        kiste(base, *fe.px(x + 1, y - 4), (206, 60, 44), "kreuz"); fe.ding(base, top, "gruen:bank", x - 4.0, y - 1.0, typ="holz", richtung=90); fe.ding(base, top, "gruen:bank", x + 4.0, y + 2.0, typ="holz", richtung=270)


def poller(base, x, y, farbe=(200, 206, 208)):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 3, y), (x + 4, y), (x + 16, y + 7), (x + 9, y + 7)], 80); d.rectangle([x - 5, y - 20, x + 5, y], fill=(196, 202, 206), outline=D.INK); d.rectangle([x - 4, y - 19, x - 2, y - 1], fill=(240, 244, 246)); d.rectangle([x - 5, y - 15, x + 5, y - 11], fill=farbe); d.ellipse([x - 5, y - 23, x + 5, y - 17], fill=(222, 226, 228), outline=D.INK)


def versenkpoller(base, x, y):
    """versenkbarer Poller mit Leuchtring und Bodenplatte"""
    d = ImageDraw.Draw(base); d.ellipse([x - 11, y - 6, x + 11, y + 7], fill=(112, 116, 120), outline=D.INK); D.schatten(base, [(x - 5, y), (x + 6, y), (x + 20, y + 8), (x + 9, y + 8)], 80); d.rectangle([x - 7, y - 26, x + 7, y + 1], fill=(170, 176, 182), outline=D.INK); d.rectangle([x - 5, y - 25, x - 3, y], fill=(232, 236, 238)); d.rectangle([x - 7, y - 20, x + 7, y - 13], fill=(214, 52, 44)); d.rectangle([x - 7, y - 17, x + 7, y - 16], fill=(250, 248, 240)); d.ellipse([x - 7, y - 30, x + 7, y - 22], fill=(206, 212, 216), outline=D.INK); d.arc([x - 5, y - 29, x + 5, y - 23], 0, 360, fill=(255, 120, 60))


def kiste(base, x, y, farbe, zeichen=None):
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 13, y), (x + 13, y), (x + 24, y + 7), (x - 2, y + 7)], 80); D.quader(d, x - 13, y - 10, x + 13, y + 2, 18, D.hell(farbe, .25), farbe)
    if zeichen: D.zeichen(d, x, y - 7, zeichen, (250, 250, 246), .5)


def service_west(base, top, fe):
    """Serviceeingang West: Zufahrt vom Hotelparkplatz, versenkbare Poller, geschlossenes Rolltor zum Hafenhotel im Heckenstreifen"""
    if not fe.sieht(96, 148, 116, 164): return
    linie(base, fe, [(98.6, 153.4), (98.6, 158.4)], 9); pfeil(base, fe, 93, 155.9, "gerade", 0, .9)
    x0, y0 = fe.px(109.0, 153.75); x1, y1 = fe.px(112.6, 157.75); d = ImageDraw.Draw(base)
    for x in range(x0 + 8, x1, 24): d.line([(x, y0 + 2), (x + 14, y0 + 2)], fill=(240, 196, 40), width=4); d.line([(x, y1 - 4), (x + 14, y1 - 4)], fill=(240, 196, 40), width=4)
    gx, gy0 = fe.px(108.6, 153.0); gy1 = fe.px(108.6, 158.4)[1]; D.schatten(base, [(gx, gy0), (gx + 22, gy0 + 10), (gx + 22, gy1 + 10), (gx, gy1)], 80)                    # Rolltor quer zur Zufahrt
    d.line([(gx - 8, gy0), (gx - 8, gy1)], fill=(90, 96, 100), width=3); d.rectangle([gx - 5, gy0 - 30, gx + 5, gy1 - 4], fill=(92, 104, 112), outline=D.INK)                    # Laufschiene, Torblatt von oben mit Warnkante
    for y in range(gy0 - 28, gy1 - 8, 14): d.polygon([(gx - 4, y + 7), (gx + 4, y), (gx + 4, y + 7), (gx - 4, y + 14)], fill=(240, 196, 40))
    d.line([(gx - 4, gy0 - 29), (gx - 4, gy1 - 5)], fill=(200, 208, 212))
    for y in (gy0, gy1): d.rectangle([gx - 11, y - 46, gx + 11, y + 4], fill=D.ZIEGEL[1], outline=D.INK); [d.line([(gx - 10, y - 46 + q), (gx + 10, y - 46 + q)], fill=D.ZIEGEL[3]) for q in range(12, 50, 6)]; d.rectangle([gx - 13, y - 54, gx + 13, y - 44], fill=D.STEIN[1], outline=D.INK)
    for y in (154, 155, 156, 157, 158): versenkpoller(base, *fe.px(100, y))
    D.schild(base, top, *fe.px(98, 152), "koffer", (36, 70, 104), 62); saeule(base, *fe.px(99, 159)); fe.leuchte(100, 152.5, "laterne", "rot", 1.0); fe.leuchte(100, 158, "laterne", "rot", 1.0)


def saeule(base, x, y, farbe=(236, 240, 240)):
    """Leser für Karte und Kennzeichen"""
    d = ImageDraw.Draw(base); D.schatten(base, [(x - 5, y), (x + 6, y), (x + 20, y + 8), (x + 9, y + 8)], 80); d.rectangle([x - 7, y - 32, x + 7, y], fill=farbe, outline=D.INK); d.rectangle([x - 5, y - 29, x + 5, y - 20], fill=(40, 60, 80)); d.line([(x - 3, y - 22), (x + 1, y - 27)], fill=(150, 200, 220)); d.rectangle([x - 4, y - 16, x + 4, y - 11], fill=(60, 190, 110)); d.rectangle([x - 7, y - 4, x + 7, y], fill=(240, 196, 40))
