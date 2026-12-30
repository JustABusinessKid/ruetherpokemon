"""Bilder des Pakets „maschinen“: python art/park/maschinen/bau.py (schreibt die PNG neben sich).
Was sich im Spiel bewegt, ist in die Karte als Standbild gebacken. Darum liefert dieses Skript zweierlei: Flicken (dieselbe Zeichnung ohne die beweglichen Teile, sie liegt
deckungsgleich auf der Karte) und die Teile einzeln, mit Drehpunkt in der Bildmitte. Gezeichnet wird mit den Werkzeugen der Karte (tools/park), damit nichts absticht."""
import inspect, math, pathlib, sys
from PIL import Image, ImageDraw
HIER = pathlib.Path(__file__).parent; sys.path[:0] = [str(HIER.parents[2] / "tools" / "park"), str(HIER.parents[2] / "tools")]
import v_maschinen_orte as V, k_maschinen_dinge as MD                              # noqa: E402
from k_maschinen_bau import INK, EISEN, MESSING, KUPFER, PATINA, CREME, HOLZ, KOHLE, STAHL, GLUT, ROT, ZIEGEL, rad, zeichen, _rohr, _muffe, _handrad, _manometer  # noqa: E402

SCH = (18, 16, 22, 96)
def blatt(w, h): im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def sichere(name, im): im.save(HIER / f"{name}.png", optimize=True); print(name, im.size)


class Nur:
    """Zeichner, der nur Bögen (das Licht) oder alles außer Bögen malt: Das Rad dreht sich, sein Licht steht"""
    def __init__(self, d, boegen): self.d, self.b, self.mode = d, boegen, d.mode
    def __getattr__(self, n): return getattr(self.d, n) if (n == "arc") == self.b else (lambda *a, **k: None)


def radbild(R, metall, z, sp, zahn, extra=None):
    g = R + 6; teile = []
    for licht in (False, True):
        im, d = blatt(2 * g, 2 * g); n = Nur(d, licht); rad(n, g, g, R, metall, z, sp, schattig=False, w0=0.0, zahn=zahn)
        if extra: extra(n, g)
        teile.append(im)
    return teile


def schaltzentrale():
    q = inspect.getsource(V._maschine)
    def weg(a, b=""):
        nonlocal q; assert q.count(a) == 1, a[:50]; q = q.replace(a, b)
    weg("rad(d, gx, gy, 74, STAHL, 24, 6, w0=.13, zahn=12); "); weg("; rad(d, kx, ky, 38, KUPFER, 13, 5, w0=.1, zahn=10)"); weg("rad(d, sx, sy, Rr, MESSING, 48, 8, w0=.02, zahn=13); d.ellipse([sx - 96, sy - 96, sx + 96, sy + 96], outline=MESSING[4], width=2)")
    a, b = q.index("    d.rectangle([hx - 40"), q.index("    d.rounded_rectangle([W - 132, zy - 40"); q = q[:a] + q[b:]  # Führung, Kreuzkopf, Pleuel
    raum = dict(vars(V)); exec(q, raum); im = raum["_maschine"](); x0, y0, x1, y1 = 24, 10, 492, 406; sichere("maschine-leer", im.crop((x0, 70 + y0, x1, 70 + y1)))
    for name, R, m, z, sp, zahn, extra in (("schwungrad", 150, MESSING, 48, 8, 13, lambda n, g: n.ellipse([g - 96, g - 96, g + 96, g + 96], outline=MESSING[4], width=2)), ("stahlrad", 74, STAHL, 24, 6, 12, None), ("kupferrad", 38, KUPFER, 13, 5, 10, None)):
        t, l = radbild(R, m, z, sp, zahn, extra); sichere(name, t); sichere(f"{name}-licht", l) if R > 60 else None
    im, d = blatt(132, 132); g = 66                                                # Kurbelscheibe: Zapfen 42 Punkte rechts der Mitte, Gegengewicht links
    d.pieslice([g - 58, g - 58, g + 58, g + 58], 118, 242, fill=EISEN[1], outline=INK); d.pieslice([g - 50, g - 50, g + 50, g + 50], 122, 238, fill=EISEN[2]); d.polygon([(g - 8, g - 26), (g + 46, g - 15), (g + 46, g + 15), (g - 8, g + 26)], fill=STAHL[1], outline=INK); d.line([(g, g - 20), (g + 42, g - 11)], fill=STAHL[0], width=2)
    d.ellipse([g - 28, g - 28, g + 28, g + 28], fill=STAHL[2], outline=INK); d.ellipse([g - 20, g - 20, g + 20, g + 20], fill=MESSING[2], outline=INK); d.ellipse([g - 9, g - 9, g + 9, g + 9], fill=EISEN[3], outline=INK)
    for i in range(6): w = math.pi * i / 3; d.ellipse([g + 14 * math.cos(w) - 2, g + 14 * math.sin(w) - 2, g + 14 * math.cos(w) + 2, g + 14 * math.sin(w) + 2], fill=MESSING[4])
    d.ellipse([g + 25, g - 17, g + 59, g + 17], fill=STAHL[2], outline=INK); sichere("kurbel", im)
    im, d = blatt(136, 72); m = 34                                                 # Führung des Kreuzkopfs, sie überbrückt das Rad: zwei Schienen auf Böcken, dazwischen sieht man durch
    d.rectangle([8, m - 18, 134, m - 8], fill=SCH); d.rectangle([8, m + 22, 134, m + 32], fill=SCH)
    for x in (2, 122): d.rectangle([x, m - 27, x + 11, m + 27], fill=EISEN[2], outline=INK); d.line([(x + 2, m - 25), (x + 2, m + 25)], fill=EISEN[0]); [d.ellipse([x + 3, m + q - 2, x + 7, m + q + 2], fill=MESSING[1]) for q in (-22, 22)]
    for q in (-18, 18): d.rectangle([0, m + q - 5, 135, m + q + 5], fill=STAHL[2], outline=INK); d.line([(2, m + q - 3), (133, m + q - 3)], fill=STAHL[0], width=2)
    sichere("fuehrung", im)
    im, d = blatt(60, 48); d.rectangle([16, 8, 48, 44], fill=SCH); d.rectangle([12, 4, 44, 40], fill=MESSING[2], outline=INK); d.rectangle([15, 6, 41, 13], fill=MESSING[0]); d.rectangle([15, 31, 41, 37], fill=MESSING[3]); d.rectangle([44, 16, 54, 28], fill=EISEN[2], outline=INK); [d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=MESSING[4]) for x in (17, 39) for y in (17, 27)]; sichere("kreuzkopf", im)
    L = 182; im, d = blatt(L + 48, 48); a, b, m = 24, 24 + L, 24                   # Pleuel: Mitte des Kurbelzapfens bei 24, des Kreuzkopfs bei 24 + 182
    d.polygon([(a + 5, m - 7), (b + 5, m - 3), (b + 5, m + 13), (a + 5, m + 17)], fill=SCH); d.polygon([(a, m - 13), (b, m - 9), (b, m + 9), (a, m + 13)], fill=STAHL[2], outline=INK); d.polygon([(a + 16, m - 6), (b - 10, m - 4), (b - 10, m + 3), (a + 16, m + 5)], fill=STAHL[0]); d.line([(a + 18, m + 8), (b - 10, m + 6)], fill=STAHL[3], width=2)
    for x, r in ((a, 18), (b, 12)): d.ellipse([x - r, m - r, x + r, m + r], fill=MESSING[1], outline=INK); d.arc([x - r + 2, m - r + 2, x + r - 2, m + r - 2], 170, 290, fill=MESSING[0], width=2); d.ellipse([x - r * .45, m - r * .45, x + r * .45, m + r * .45], fill=EISEN[3], outline=INK)
    sichere("pleuel", im)


# ---------------------------------------------------------------- Vorn auf dem Podest: Kessel, Schlote, Schaltpult stehen vor den Rädern
def vorn():
    q = inspect.getsource(V._maschine); kopf = q[:q.index("    a = np.asarray(im).copy()")]; a = q.index("    # Kessel unten links"); b = q.index("    _rohr(d, (W - 60, v - 60)")
    maß = "    v = y0 + H - 30; sx, sy = 190, y0 + 176; zy = sy - 62\n"; raum = dict(vars(V)); exec(kopf.replace("d.polygon([(W, y0 + 14)", "0 and d.polygon([(W, y0 + 14)") + maß + q[a:b] + "    return im\n", raum); im = raum["_maschine"]()
    sichere("maschine-vorn", im.crop((0, 70 + 260, 420, 70 + 418)))


# ---------------------------------------------------------------- Mini-Fabrik
def fabrik():
    q = inspect.getsource(V._karussell).replace("@functools.lru_cache(None)\n", ""); raum = dict(vars(V)); exec(q.replace("d.polygon([(u + 4, v + 5) for u, v in P(21, 14)], fill=SCH); ", "").replace("    R2 = 72; h = 26\n", "    return U, O\n    R2 = 72; h = 26\n"), raum); U, O = raum["_karussell"](); g = 132; k, d = blatt(2 * g, 2 * g)
    m = Image.new("L", (2 * g, 2 * g), 0); ImageDraw.Draw(m).ellipse([g - 108, g - 108, g + 108, g + 108], fill=255); k.paste(U.crop((0, 0, 2 * g, 2 * g)), (0, 0), m); k.alpha_composite(O.crop((0, 0, 2 * g, 2 * g))); sichere("karussell", k.crop((g - 112, g - 112, g + 112, g + 112)))
    exec(q.replace("    for i in range(8):\n", "    for i in range(0):\n"), raum); _, D = raum["_karussell"](); sichere("karussell-dach", D.crop((g - 80, g - 124, g + 80, g + 62)))
    for name, R, met, seed in (("messing", 60, "messing", 0), ("kupfer", 46, "kupfer", 0), ("eisen", 56, "eisen", 0)): im = MD._radplatte.__wrapped__(R, met, seed); g = im.width // 2; k, d = blatt(2 * R + 14, 2 * R + 14); m = Image.new("L", im.size, 0); ImageDraw.Draw(m).ellipse([g - R - 6, g - R - 6, g + R + 6, g + R + 6], fill=255); k.paste(im.crop((g - R - 7, g - R - 7, g + R + 7, g + R + 7)), (0, 0), m.crop((g - R - 7, g - R - 7, g + R + 7, g + R + 7))); sichere(f"platte-{name}", k)
    for name, R, met, z in (("rad-30", 30, MESSING, 12), ("rad-24", 24, STAHL, 10), ("rad-36", 36, MESSING, 14), ("rad-75", 75, KUPFER, 26)):  # die sieben Räder des Stahltors, jedes vor seiner Schutzscheibe
        g = R + 4; k, d = blatt(2 * g, 2 * g); d.ellipse([g - R - 3, g - R - 3, g + R + 3, g + R + 3], fill=EISEN[4], outline=INK); rad(d, g, g, R, met, z, 6 if R < 50 else 8, w0=0.0, zahn=max(6, r15(R)), schattig=False); sichere(name, k)
    for name, farben in (("lok", (ROT, MESSING)), ("wagen", (PATINA, KOHLE))):       # Kinderlok auf dem Schmalspurring, von oben wie die Loren des Karussells, Fahrtrichtung rechts
        k, d = blatt(56, 36); a, b = farben
        if name == "lok":
            d.rounded_rectangle([8, 9, 48, 27], 6, fill=a[2], outline=INK); d.rectangle([8, 7, 24, 29], fill=a[1], outline=INK); d.rectangle([11, 10, 21, 26], fill=KOHLE[2], outline=INK); d.line([(27, 13), (45, 13)], fill=a[0], width=2); d.ellipse([33, 12, 45, 24], fill=EISEN[2], outline=INK); d.ellipse([36, 15, 42, 21], fill=KOHLE[4]); d.rectangle([46, 13, 51, 23], fill=b[1], outline=INK); d.rectangle([27, 10, 30, 26], fill=b[1])
        else: d.rectangle([7, 7, 48, 29], fill=a[1], outline=INK); d.rectangle([12, 11, 43, 25], fill=b[3], outline=INK); d.rectangle([25, 11, 30, 25], fill=HOLZ[1], outline=INK); [d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=MESSING[1]) for x in (10, 45) for y in (10, 26)]
        sichere(f"kinder-{name}", k)
def r15(R): return R * .15


# ---------------------------------------------------------------- Zahnradgruppen in den Höfen (ma_raeder): ein Bogen, Zellen 56 x 56, Mitte = Drehpunkt. Zeile 0 hinten rechts (s % 4), 1-3 links (Metall s % 3, Größe s % 5), 4 vorn (s % 3)
def kleinraeder():
    k, d = blatt(280, 280)
    def zelle(z, s, R, m): x, y = s * 56 + 28, z * 56 + 28; d.ellipse([x - R - 1, y - R - 1, x + R + 1, y + R + 1], fill=EISEN[4]); rad(d, x, y, R, m, w0=0.0, schattig=False)
    for i in range(4): zelle(0, i, 17 + i, STAHL if i % 2 else MESSING)
    for j, m in enumerate((MESSING, KUPFER, EISEN)): [zelle(1 + j, i, 20 + i, m) for i in range(5)]
    for i, m in enumerate((KUPFER, EISEN, MESSING)): zelle(4, i, 11, m)
    sichere("kleinraeder", k)


# ---------------------------------------------------------------- Die Kohlen-Lore: Dampflok und Verkaufswagen in einem, von der Seite (Fahrt nach rechts) und von vorn
def lore():
    im, d = blatt(150, 118); y = 100
    d.polygon([(10, y + 8), (22, y - 8), (146, y - 8), (136, y + 10)], fill=SCH)
    for x, r in ((30, 11), (56, 11), (92, 13), (120, 9)): d.ellipse([x - r, y - 2 * r + 6, x + r, y + 6], fill=EISEN[2], outline=INK); d.ellipse([x - r + 3, y - 2 * r + 9, x + r - 3, y + 3], outline=STAHL[1], width=2); d.ellipse([x - 3, y + 3 - r, x + 3, y + 9 - r], fill=MESSING[1], outline=INK)
    d.line([(56, y - 4), (92, y - 6)], fill=INK, width=6); d.line([(56, y - 4), (92, y - 6)], fill=STAHL[0], width=3)
    d.rectangle([4, y - 14, 134, y - 8], fill=EISEN[1], outline=INK); d.rectangle([132, y - 16, 140, y - 4], fill=ROT[1], outline=INK)
    d.polygon([(6, y - 44), (74, y - 44), (70, y - 14), (10, y - 14)], fill=EISEN[2], outline=INK); d.line([(9, y - 30), (72, y - 30)], fill=MESSING[2], width=3); zeichen(d, 40, y - 22, "stern")
    d.rectangle([2, y - 60, 78, y - 43], fill=HOLZ[1], outline=INK); d.line([(3, y - 59), (77, y - 59)], fill=HOLZ[0])
    for i, q in enumerate((14, 31, 48, 66)):                                       # Auslage: Kohlebrocken, Karamell, Lakritz, Glutdrops
        d.rectangle([q - 7, y - 57, q + 7, y - 46], fill=HOLZ[3], outline=INK); F = (KOHLE, MESSING, KOHLE, GLUT)[i]
        for j in range(9): a, b = q - 5 + (j * 5) % 11, y - 56 + (j * 4) % 9; d.rectangle([a, b, a + 2, b + 2], fill=F[1 + j % 2], outline=F[3])
    for x in (4, 74): d.rectangle([x, y - 92, x + 3, y - 58], fill=EISEN[2], outline=INK)
    for i in range(10): q = -1 + i * 8; f = ROT[1] if i % 2 else CREME[0]; d.polygon([(q, y - 96), (q + 8, y - 96), (q + 8, y - 80), (q + 4, y - 73), (q, y - 80)], fill=f, outline=INK)
    d.rectangle([0, y - 99, 80, y - 94], fill=EISEN[2], outline=INK)
    d.rounded_rectangle([80, y - 48, 132, y - 14], 10, fill=KOHLE[2], outline=INK); d.rounded_rectangle([84, y - 45, 128, y - 33], 6, fill=KOHLE[0]); [d.rectangle([x, y - 49, x + 4, y - 13], fill=MESSING[1], outline=INK) for x in (88, 106, 124)]
    d.polygon([(110, y - 48), (122, y - 48), (120, y - 70), (126, y - 78), (106, y - 78), (112, y - 70)], fill=EISEN[2], outline=INK); d.rectangle([105, y - 81, 127, y - 77], fill=MESSING[1], outline=INK); d.ellipse([92, y - 57, 104, y - 45], fill=MESSING[1], outline=INK); d.ellipse([95, y - 55, 99, y - 51], fill=MESSING[0]); d.ellipse([129, y - 40, 141, y - 28], fill=GLUT[0], outline=INK); sichere("lore-seite", im)
    raeder = lambda d, m, y: [(d.rectangle([m + q - 5, y - 12, m + q + 5, y + 5], fill=EISEN[2], outline=INK), d.line([(m + q - 3, y - 10), (m + q - 3, y + 3)], fill=STAHL[1])) for q in (-19, 19)]
    def markise(d, y): [d.polygon([(q, y), (q + 8, y), (q + 8, y + 14), (q + 4, y + 21), (q, y + 14)], fill=ROT[1] if i % 2 else CREME[0], outline=INK) for i, q in enumerate(range(1, 81, 8))]; d.rectangle([1, y - 3, 82, y + 2], fill=EISEN[2], outline=INK)
    def auslage(d, y):                                                              # Brett mit vier Kästen, wie von der Seite
        d.rectangle([4, y, 79, y + 17], fill=HOLZ[1], outline=INK); d.line([(5, y + 1), (78, y + 1)], fill=HOLZ[0])
        for i, q in enumerate((14, 32, 51, 69)): d.rectangle([q - 7, y + 3, q + 7, y + 14], fill=HOLZ[3], outline=INK); [d.rectangle([q - 5 + (j * 5) % 11, y + 4 + (j * 4) % 9, q - 3 + (j * 5) % 11, y + 6 + (j * 4) % 9], fill=(KOHLE, MESSING, KOHLE, GLUT)[i][1 + j % 2], outline=(KOHLE, MESSING, KOHLE, GLUT)[i][3]) for j in range(9)]
    im, d = blatt(84, 150); y = 138; m = 42                                         # sie kommt: vorn der Kessel mit Lampe und Schlot, dahinter der Verkaufswagen, darin steht Frau Brikett
    d.polygon([(8, y + 6), (20, y - 10), (78, y - 6), (70, y + 9)], fill=SCH); [d.rectangle([x, y - 124, x + 3, y - 74], fill=EISEN[2], outline=INK) for x in (8, 72)]
    d.polygon([(7, y - 74), (76, y - 74), (73, y - 22), (10, y - 22)], fill=EISEN[2], outline=INK); d.line([(8, y - 60), (75, y - 60)], fill=MESSING[2], width=3); auslage(d, y - 90); markise(d, y - 134); raeder(d, m, y)
    d.rectangle([4, y - 16, 79, y - 9], fill=ROT[1], outline=INK); d.ellipse([m - 23, y - 58, m + 23, y - 12], fill=KOHLE[2], outline=INK); d.ellipse([m - 17, y - 52, m + 17, y - 18], fill=KOHLE[1], outline=MESSING[2], width=2); zeichen(d, m, y - 28, "stern")
    d.polygon([(m - 6, y - 55), (m + 6, y - 55), (m + 5, y - 68), (m + 9, y - 74), (m - 9, y - 74), (m - 5, y - 68)], fill=EISEN[1], outline=INK); d.rectangle([m - 10, y - 77, m + 10, y - 73], fill=MESSING[1], outline=INK); d.ellipse([m - 7, y - 50, m + 7, y - 36], fill=GLUT[0], outline=INK); sichere("lore-vorn", im)
    im, d = blatt(84, 150)                                                          # sie fährt weg: vorn der Verkaufswagen, der Schlot steht hinter der Markise
    d.polygon([(m - 5, y - 112), (m + 5, y - 112), (m + 5, y - 124), (m + 9, y - 131), (m - 9, y - 131), (m - 5, y - 124)], fill=EISEN[1], outline=INK); d.rectangle([m - 10, y - 134, m + 10, y - 130], fill=MESSING[1], outline=INK)
    d.polygon([(8, y + 6), (20, y - 10), (78, y - 6), (70, y + 9)], fill=SCH); [d.rectangle([x, y - 104, x + 3, y - 54], fill=EISEN[2], outline=INK) for x in (8, 72)]; raeder(d, m, y); markise(d, y - 114)
    d.polygon([(7, y - 54), (76, y - 54), (73, y - 14), (10, y - 14)], fill=EISEN[2], outline=INK); d.line([(9, y - 40), (74, y - 40)], fill=MESSING[2], width=3); zeichen(d, m, y - 28, "stern"); auslage(d, y - 70)
    d.rectangle([4, y - 16, 79, y - 9], fill=EISEN[1], outline=INK); [d.ellipse([x - 4, y - 29, x + 4, y - 21], fill=ROT[0], outline=INK) for x in (17, 67)]; d.rectangle([m - 4, y - 12, m + 4, y - 4], fill=STAHL[1], outline=INK); sichere("lore-hinten", im)


# ---------------------------------------------------------------- was zu Funden gehört und auf der Karte fehlt: Ventilorgel, Rohrpost, Gitter, Spind, Kreide
def stellen():
    for n, h in enumerate((66, 60, 54, 48, 42)):                                     # fünf Orgelpfeifen mit Handrad: je kürzer, desto höher der Ton
        im, d = blatt(40, 84); y = 80; f = (KUPFER, PATINA)[n % 2]; d.ellipse([5, y - 7, 39, y + 3], fill=SCH); d.rounded_rectangle([9, y - 8, 31, y - 1], 3, fill=EISEN[2], outline=INK); d.line([(11, y - 7), (29, y - 7)], fill=EISEN[0])
        _rohr(d, (20, y - 8), (20, y - h), 11, f); _muffe(d, 20, y - 12, 11, f); _muffe(d, 20, y - h + 14, 11, f); d.polygon([(14, y - h + 1), (26, y - h + 1), (30, y - h - 6), (10, y - h - 6)], fill=f[1], outline=INK); d.ellipse([10, y - h - 9, 30, y - h - 3], fill=KOHLE[3], outline=INK)
        d.rectangle([15, y - h + 5, 25, y - h + 8], fill=KOHLE[3]); _handrad(d, 20, y - 26, 9); _manometer(d, 31, y - 18, 4) if n % 2 else _manometer(d, 9, y - 18, 4); sichere(f"ventil-{n + 1}", im)
    im, d = blatt(56, 92); y = 86; d.ellipse([6, y - 8, 54, y + 4], fill=SCH)         # Rohrpost: Messingrohr aus dem Boden, Klappe, Schild, Bogen nach unten ins Pflaster
    _rohr(d, (44, y - 2), (44, y - 58), 9, KUPFER); _rohr(d, (20, y - 60), (44, y - 60), 9, KUPFER); d.ellipse([38, y - 67, 50, y - 55], fill=KUPFER[1], outline=INK); _muffe(d, 44, y - 8, 9, KUPFER); _muffe(d, 44, y - 40, 9, KUPFER)
    d.rounded_rectangle([6, y - 66, 34, y], 4, fill=MESSING[2], outline=INK); d.line([(9, y - 63), (9, y - 4)], fill=MESSING[0], width=2); d.rectangle([4, y - 4, 36, y + 1], fill=EISEN[2], outline=INK)
    d.ellipse([10, y - 40, 30, y - 20], fill=KOHLE[3], outline=INK); d.pieslice([10, y - 40, 30, y - 20], 180, 360, fill=PATINA[1], outline=INK); d.rectangle([17, y - 32, 23, y - 29], fill=MESSING[0], outline=INK)
    d.rectangle([9, y - 60, 31, y - 47], fill=MESSING[0], outline=INK); [d.line([(12, y - q), (28 - q % 3 * 3, y - q)], fill=MESSING[4]) for q in (57, 54, 50)]; d.rectangle([12, y - 15, 28, y - 8], fill=EISEN[1], outline=INK); sichere("rohrpost", im)
    im, d = blatt(56, 36); d.rectangle([1, 1, 54, 34], fill=EISEN[1], outline=INK); d.rectangle([5, 5, 50, 30], fill=(58, 34, 22), outline=INK); d.rectangle([8, 8, 47, 27], fill=(150, 92, 40))   # Gitter, unten brennt Licht
    d.rectangle([14, 12, 30, 22], fill=(226, 164, 84)); [d.rectangle([x, 5, x + 3, 30], fill=EISEN[2], outline=INK) for x in range(10, 48, 8)]; d.line([(5, 18), (50, 18)], fill=EISEN[3], width=2); [d.ellipse([x - 1, y - 1, x + 1, y + 1], fill=STAHL[0]) for x in (3, 52) for y in (3, 32)]; sichere("gitter", im)
    for name, auf in (("spind", False), ("spind-auf", True)):                        # Blechspind mit Schlitzen, drei Rädchen und Nummer
        im, d = blatt(44, 70); y = 66; d.ellipse([3, y - 7, 43, y + 3], fill=SCH); d.rectangle([6, 4, 32, y], fill=PATINA[2], outline=INK); d.rectangle([6, 4, 32, 8], fill=PATINA[1], outline=INK)
        if auf: d.rectangle([9, 11, 29, y - 3], fill=KOHLE[3], outline=INK); d.line([(10, 26), (28, 26)], fill=PATINA[0], width=2); d.rectangle([12, 19, 21, 25], fill=STAHL[1], outline=INK); d.rectangle([23, 21, 27, 25], fill=MESSING[1]); d.rectangle([13, y - 12, 25, y - 5], fill=CREME[1], outline=INK); d.polygon([(32, 9), (41, 13), (41, y + 1), (32, y - 2)], fill=PATINA[1], outline=INK)
        else: d.rectangle([9, 11, 29, y - 3], fill=PATINA[1], outline=INK); [d.line([(13, q), (25, q)], fill=PATINA[4]) for q in (15, 18, 21)]; d.rectangle([11, 26, 27, 33], fill=CREME[0], outline=INK); d.line([(13, 29), (24, 29)], fill=(120, 60, 40)); d.line([(13, 31), (20, 31)], fill=(120, 60, 40)); [d.rectangle([x, 38, x + 4, 44], fill=MESSING[0], outline=INK) for x in (11, 17, 23)]; d.rectangle([25, 48, 27, 54], fill=STAHL[0], outline=INK); d.polygon([(10, y - 12), (16, y - 8), (12, y - 4)], fill=(150, 82, 40))
        sichere(name, im)
    im, d = blatt(40, 30); w = (232, 240, 236, 235)                                   # Kreide: drei Zeilen, ein Pfeil
    for i, (x0, x1) in enumerate(((3, 34), (5, 28), (3, 18))): [d.line([(x, 4 + i * 7 + (x * 7 + i) % 3), (x + 3, 7 + i * 7 - (x * 5) % 3)], fill=w) for x in range(x0, x1, 4)]
    d.line([(23, 24), (36, 24)], fill=w, width=2); d.line([(32, 20), (36, 24), (32, 28)], fill=w, width=2); sichere("kreide", im)


# ---------------------------------------------------------------- Kohlen-Lore: Die Karte hat auf dem Gleis einen gemalten Stand. Daran führt eine Weiche vorbei, das alte Stück wird sein Abstellgleis
SCHEIBE = (265.5, 363.5, 4.3); BOGEN = [(273.42, 342.83), (273.42, 355.58), SCHEIBE[:2]]
def weiche():
    import numpy as np
    K = V.VB; S = [q for q in K._strecke(BOGEN) if math.hypot(q[0] / 32 - SCHEIBE[0], q[1] / 32 - SCHEIBE[1]) > SCHEIBE[2]]; alt = [q for q in K.STRECKEN[1] if 342.9 < q[1] / 32 < 350]
    x0, y0, w, h = 268 * 32, 342 * 32, 7 * 32, 19 * 32; X, Y = np.arange(x0, x0 + w), np.arange(y0, y0 + h); welt = (x0, y0, x0 + w, y0 + h)
    m = Image.new("L", (w, h), 0); d = ImageDraw.Draw(m); K._band(d, S, x0, y0, -17, 17, 1, welt)
    for a, b, f in ((4, 4, 2), (2, 1, 3)): [K._band(d, G, x0, y0, v - a, v + b, f, welt) for G in (S, alt) for v in (-12, 12)]
    g = np.asarray(m); XX, YY = np.meshgrid(X, Y); z, fuge, _ = K._pflaster(XX, YY, 12, 8, 51); fein = K.N.hash2(XX, YY, 12); c = np.zeros((h, w, 4), np.uint8); c[g > 0, 3] = 255
    c[..., :3] = np.array(K.STEIN, np.uint8)[np.clip(2 + (z > .6), 0, 4)]; c[fuge, :3] = K.STEIN[4]; c[g == 2, :3] = KOHLE[2]; c[g == 3, :3] = STAHL[1]; c[(g == 3) & (fein < .2), :3] = STAHL[2]; c[g == 0] = 0
    im = Image.fromarray(c, "RGBA"); d = ImageDraw.Draw(im); q, r = round(269.12 * 32) - x0, round(357.75 * 32) - y0  # Prellbock am Ende des Abstellgleises
    d.polygon([(q - 24, r + 6), (q + 24, r + 6), (q + 28, r + 11), (q - 18, r + 11)], fill=SCH); [d.rectangle([q + a - 3, r - 14, q + a + 3, r + 8], fill=EISEN[2], outline=INK) for a in (-13, 13)]; d.rectangle([q - 21, r - 12, q + 21, r - 2], fill=ROT[1], outline=INK); [d.polygon([(q + a, r - 11), (q + a + 6, r - 11), (q + a + 2, r - 3), (q + a - 4, r - 3)], fill=CREME[0]) for a in (-14, 0, 14)]
    sichere("weiche", im)


# ---------------------------------------------------------------- Kinderwagenparkplatz und Halloween-Schmuck
def dinge():
    for n, (c, h, k) in enumerate((((60, 112, 150), (112, 164, 196), (36, 70, 104)), ((170, 58, 48), (222, 110, 86), (112, 32, 30)), ((94, 140, 125), (150, 196, 178), (56, 92, 82)), ((181, 137, 74), (228, 194, 130), (122, 86, 40)))):
        im, d = blatt(40, 40); d.ellipse([4, 32, 38, 39], fill=SCH)
        for x in (11, 28): d.ellipse([x - 5, 27, x + 5, 37], fill=KOHLE[2], outline=INK); d.ellipse([x - 2, 30, x + 2, 34], fill=STAHL[0])
        d.line([(11, 31), (28, 24)], fill=INK, width=3); d.line([(28, 31), (12, 24)], fill=INK, width=3); d.line([(31, 18), (38, 8)], fill=INK, width=3); d.line([(35, 8), (39, 8)], fill=INK, width=3)
        d.pieslice([4, 9, 34, 33], 0, 180, fill=c, outline=INK); d.rectangle([4, 19, 34, 22], fill=h, outline=INK); d.pieslice([4, 4, 28, 34], 180, 290, fill=h, outline=INK); d.pieslice([8, 9, 24, 31], 180, 285, fill=c); d.line([(16, 19), (10, 8)], fill=k); d.line([(16, 19), (18, 5)], fill=k); d.rectangle([18, 17, 31, 20], fill=CREME[0], outline=INK); sichere(f"kinderwagen-{n + 1}", im)
    im, d = blatt(44, 64); d.rectangle([20, 28, 24, 62], fill=EISEN[2], outline=INK); d.rectangle([2, 2, 41, 34], fill=(38, 72, 60), outline=INK); d.rectangle([4, 4, 39, 32], outline=MESSING[1]); d.pieslice([10, 9, 31, 27], 0, 180, fill=CREME[0]); d.pieslice([10, 8, 27, 27], 180, 285, fill=CREME[0]); d.line([(30, 17), (35, 10)], fill=CREME[0], width=2); [d.ellipse([x - 3, 25, x + 3, 31], fill=CREME[0]) for x in (15, 26)]; sichere("wagen-schild", im)
    im, d = blatt(44, 40); d.ellipse([4, 32, 42, 39], fill=SCH)                      # Kürbis mit Zahnradauge
    for a, b, f in ((3, 24, (184, 84, 24)), (20, 41, (184, 84, 24)), (9, 35, (226, 116, 34))): d.ellipse([a, 9, b, 36], fill=f, outline=INK)
    d.arc([12, 11, 32, 34], 190, 250, fill=(255, 176, 90), width=2); d.rectangle([20, 3, 24, 11], fill=(86, 110, 52), outline=INK); d.polygon([(11, 20), (18, 14), (18, 21)], fill=GLUT[0]); rad(d, 29, 18, 5, MESSING, 8, 0, schattig=False); d.polygon([(10, 25), (15, 27), (18, 24), (22, 28), (26, 24), (29, 27), (34, 25), (29, 32), (15, 32)], fill=GLUT[1], outline=(120, 40, 10)); sichere("kuerbis", im)
    im, d = blatt(72, 72)                                                           # Spinnennetz für Ecken
    for i in range(6): w = math.pi / 2 * i / 5; d.line([(0, 0), (70 * math.cos(w), 70 * math.sin(w))], fill=(226, 232, 238, 200))
    for r in (16, 30, 44, 58): P = [(r * (1 - .12 * (j % 2)) * math.cos(math.pi / 2 * j / 10), r * (1 - .12 * (j % 2)) * math.sin(math.pi / 2 * j / 10)) for j in range(11)]; d.line(P, fill=(226, 232, 238, 190))
    sichere("netz", im)
    im, d = blatt(114, 92); d.rectangle([1, 4, 112, 88], fill=EISEN[3], outline=INK)     # ein Torflügel, geschlossen: Scharnier links
    for i in range(7): x = 8 + i * 15; d.rectangle([x, 8, x + 4, 86], fill=EISEN[1], outline=INK); d.polygon([(x - 2, 6), (x + 6, 6), (x + 2, -4)], fill=MESSING[1], outline=INK)
    for y in (12, 44, 78): d.rectangle([2, y, 111, y + 7], fill=EISEN[2], outline=INK); d.line([(3, y + 1), (110, y + 1)], fill=EISEN[0]); [d.ellipse([x - 2, y + 2, x + 2, y + 6], fill=MESSING[1]) for x in range(8, 112, 15)]
    d.pieslice([76, 13, 146, 83], 90, 270, fill=KUPFER[2], outline=INK); [d.line([(111, 48), (111 + 34 * math.cos(w), 48 + 34 * math.sin(w))], fill=KUPFER[4], width=3) for w in (math.pi * k / 8 for k in range(4, 13))]; d.pieslice([98, 35, 124, 61], 90, 270, fill=MESSING[1], outline=INK); sichere("torfluegel", im)
    im, d = blatt(132, 40); d.line([(2, 4), (66, 9), (130, 4)], fill=INK, width=2); d.polygon([(8, 7), (124, 7), (120, 34), (100, 29), (84, 35), (62, 30), (40, 36), (26, 30), (10, 34)], fill=(52, 44, 60), outline=INK)
    from PIL import ImageFont
    f = ImageFont.load_default(17); d.fontmode = "1"; d.text((66, 19), "Nachtschicht", font=f, fill=(255, 176, 84), anchor="mm", stroke_width=1, stroke_fill=(150, 52, 20)); sichere("banner", im)


# ---------------------------------------------------------------- Figuren und Dinge im Raster 32 x 32, doppelt so groß gespeichert; der Rand entsteht von selbst
TINTE = (24, 36, 44, 255)
class Raster:
    def __init__(self): self.im, self.d = blatt(32, 32)
    def r(self, c, x, y, w, h): c = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) if isinstance(c, str) else c; self.d.rectangle([x, y, x + w - 1, y + h - 1], fill=c); return self
    def fertig(self, name, rand=True):
        a = self.im; out = a.copy(); p, q = a.load(), out.load()
        if rand:
            for y in range(32):
                for x in range(32):
                    if p[x, y][3] == 0 and any(0 <= x + i < 32 and 0 <= y + j < 32 and p[x + i, y + j][3] > 200 for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = TINTE
        sichere(name, out.resize((64, 64), Image.NEAREST))


def mensch(name, haut="#E8B890", haar="#5A3A24", hemd="#7A3B2E", hose="#2B2D2F", weste=None, schuerze=None, hut=None, bart=None, brille=None, lang=False, hand=None, augen="#18242C", klein=False, krempe=None, backen=None):
    q = Raster(); r = q.r; o = 6 if klein else 0; b = 5 if klein else 6            # o: Kinder sind kürzer
    r(hose, 12, 25, 3, 4); r(hose, 17, 25, 3, 4); r("#2A1E18", 11, 28, 4, 2); r("#2A1E18", 17, 28, 4, 2)
    r(hemd, 10, 17 + o // 2, 12, 9 - o // 2); r(hemd, 8, 18 + o // 2, 2, 5 - o // 3); r(hemd, 22, 18 + o // 2, 2, 5 - o // 3); r(haut, 8, 23, 2, 2); r(haut, 22, 23, 2, 2)
    if weste: r(weste, 10, 17 + o // 2, 4, 8 - o // 2); r(weste, 18, 17 + o // 2, 4, 8 - o // 2); r("#D9B56A", 15, 19 + o // 2, 1, 1); r("#D9B56A", 15, 22, 1, 1)
    if schuerze: r(schuerze, 11, 20, 10, 7); r(schuerze, 13, 17 + o // 2, 1, 3); r(schuerze, 18, 17 + o // 2, 1, 3)
    y = 6 + o
    if lang: r(haar, 9, y + 2, 14, 10)
    r(haut, 11, y + 1, 10, 9); r(haut, 14, y + 10, 4, 1); r(haar, 11, y, 10, 3); r(haar, 10, y + 1, 1, 4); r(haar, 21, y + 1, 1, 4)
    r(augen, 13, y + 5, 1, 2); r(augen, 18, y + 5, 1, 2)
    if backen: r(backen, 11, y + 7, 2, 2); r(backen, 19, y + 7, 2, 2)
    if bart: r(bart, 12, y + 8, 8, 2); r(bart, 13, y + 10, 6, 1)
    else: r("#A8543C", 15, y + 8, 2, 1)
    if brille: r(brille, 12, y + 4, 3, 3); r(brille, 17, y + 4, 3, 3); r(brille, 15, y + 5, 2, 1); r("#CDEBF2", 13, y + 5, 1, 1); r("#CDEBF2", 18, y + 5, 1, 1)
    if hut: r(hut, 10, y - 3, 12, 4); r(hut, 11, y - 4, 10, 1); r(krempe or hut, 8 if krempe else 12, y + 1, 16 if krempe else 11, 1)
    if hand: hand(r)
    return q


def figuren():
    kelle = lambda r: (r("#6E4A2C", 25, 6, 1, 20), r("#B9C2C8", 24, 3, 4, 5))
    mensch("f-maschinist", hut="#2B2D2F", bart="#C9C4BA", haar="#C9C4BA", hemd="#E8DCC4", weste="#7A3B2E", hand=lambda r: (r("#B5894A", 23, 20, 4, 4), r("#FFF3C4", 24, 21, 2, 2))).fertig("f-maschinist")
    mensch("f-heizerin", haar="#B4542A", lang=True, hut="#5E8C7D", hemd="#3E4A54", schuerze="#6E4A2C", backen="#8A6A5A", hand=lambda r: (r("#8A5A34", 25, 9, 1, 15), r("#9AA5AC", 24, 22, 4, 5))).fertig("f-heizerin")
    mensch("f-giesser", haut="#C98E66", haar="#2B2420", hemd="#A65E3A", schuerze="#5A3A24", bart="#2B2420", hut="#8A929A", brille="#3A3230", hand=kelle).fertig("f-giesser")
    mensch("f-loren", haar="#3A2A20", lang=True, hut="#B4342C", hemd="#F1E4C8", schuerze="#2B2D2F", hand=lambda r: (r("#F1E4C8", 23, 17, 5, 7), r("#B4342C", 23, 19, 5, 2), r("#2B2D2F", 24, 15, 1, 2), r("#2B2D2F", 26, 15, 1, 2))).fertig("f-loren")
    im = Image.open(HIER / "f-loren.png"); im.paste((0, 0, 0, 0), (0, 40, 64, 64)); sichere("f-loren-theke", im)
    mensch("f-schmierer", haut="#D8A27A", haar="#1E1A18", hemd="#4E6A7A", hose="#4E6A7A", hut="#D9A93E", backen="#6A5448", hand=lambda r: (r("#B5894A", 23, 20, 5, 5), r("#B5894A", 27, 16, 1, 5), r("#B5894A", 24, 18, 2, 2))).fertig("f-schmierer")
    mensch("f-docht", haar="#8E9298", hemd="#2B3A4A", weste="#5E8C7D", hut="#2B3A4A", krempe="#1E2A36", hand=lambda r: (r("#8A5A34", 26, 1, 1, 25), r("#FFB44A", 25, 0, 3, 3), r("#FFF3C4", 26, 1, 1, 1))).fertig("f-docht")
    mensch("f-foto", haar="#7A3B5E", lang=True, hemd="#5E8C7D", hose="#6E4A2C", hut="#C9A46A", krempe="#A67F46", hand=lambda r: (r("#2B2D2F", 13, 18, 7, 5), r("#9AC4D8", 15, 19, 3, 3), r("#B5894A", 14, 17, 2, 1))).fertig("f-foto")
    mensch("f-zahn", haar="#D9A93E", lang=True, brille="#2B2D2F", hemd="#C8502E", weste="#2B2D2F", hand=lambda r: (r("#E8DCC4", 22, 18, 6, 7), r("#7A3B2E", 23, 20, 4, 1), r("#7A3B2E", 23, 22, 3, 1))).fertig("f-zahn")
    mensch("f-bremse", haut="#8A5A3C", haar="#1E1A18", hut="#26483C", hemd="#26483C", hand=lambda r: r("#FFF3C4", 12, 20, 3, 2)).fertig("f-bremse")
    for n, a in enumerate((dict(haar="#B4542A", hemd="#D9A93E", hose="#3E5A78"), dict(haar="#2B2420", hemd="#5E8C7D", hose="#7A3B2E", haut="#C98E66", lang=True), dict(haar="#E0C070", hemd="#B4342C", hose="#2B3A4A", hut="#7A3B2E"))): mensch("k", klein=True, **a).fertig(f"f-kind-{n + 1}")
    mensch("f-mutter", haar="#4A2E20", lang=True, hemd="#C9708A", hose="#3E4A54").fertig("f-mutter")
    q = Raster(); [q.r("#26282E", *z) for z in ((8, 14, 14, 10), (18, 8, 9, 9), (18, 6, 2, 3), (25, 6, 2, 3), (9, 23, 3, 5), (18, 23, 3, 5), (5, 8, 2, 9), (6, 15, 4, 3))]; q.r("#F1E4C8", 9, 26, 3, 2).r("#F1E4C8", 18, 26, 3, 2).r("#FFC23A", 20, 11, 1, 2).r("#FFC23A", 24, 11, 1, 2).r("#C8788A", 22, 13, 1, 1).r("#4A4E58", 10, 15, 8, 1); q.fertig("f-kater")
    q = Raster(); [q.r("#26282E", *z) for z in ((6, 17, 18, 9), (4, 20, 22, 5), (18, 14, 8, 7), (18, 12, 2, 3), (24, 12, 2, 3))]; q.r("#4A4E58", 9, 18, 8, 1).r("#5A5E68", 20, 18, 2, 1).r("#5A5E68", 23, 18, 2, 1).r("#F1E4C8", 14, 24, 4, 2); q.fertig("f-kater-liegt")
    # Die Nachtschicht: Darsteller der Horrorzone, geschminkt und beleuchtet
    mensch("f-spuk-heizer", haut="#A8C0B0", haar="#20262A", augen="#FF7A2A", hemd="#26282C", hose="#1C1E22", hut="#1C1E22", backen="#5A7268", hand=lambda r: (r("#5A4630", 25, 8, 1, 16), r("#7A848A", 24, 22, 4, 5), r("#FF7A2A", 12, 21, 2, 1), r("#FF7A2A", 16, 23, 3, 1))).fertig("f-spuk-heizer")
    mensch("f-spuk-frau", haut="#C4D0D4", haar="#E4E8EA", lang=True, augen="#6AE0C0", hemd="#4A4458", hose="#4A4458", hand=lambda r: (r("#4A4458", 9, 24, 14, 5), r("#5EC8B0", 23, 17, 4, 6), r("#D8FFF4", 24, 18, 2, 3))).fertig("f-spuk-frau")
    q = mensch("f-spuk-rad", haut="#8E9AA0", haar="#6A4A2A", augen="#FFD860", hemd="#5A4028", hose="#2B2D2F", bart="#6A767C"); [q.r("#C79A4E", x, y, 2, 2) for x, y in ((14, 1), (18, 1), (10, 3), (22, 3), (9, 7), (23, 7))]; q.r("#C79A4E", 11, 3, 10, 5).r("#5A4028", 14, 5, 4, 2); q.fertig("f-spuk-rad")
    q = Raster(); [q.r("#B9643A", *z) for z in ((13, 3, 6, 6), (15, 9, 2, 14), (9, 12, 14, 2), (8, 12, 2, 9), (22, 12, 2, 9), (11, 17, 10, 2), (12, 23, 2, 6), (18, 23, 2, 6), (10, 28, 5, 2), (17, 28, 5, 2))]; [q.r("#E09A62", *z) for z in ((13, 3, 1, 5), (15, 9, 1, 14), (9, 12, 13, 1))]; q.r("#FFD860", 14, 5, 1, 2).r("#FFD860", 17, 5, 1, 2).r("#18242C", 14, 8, 4, 1).r("#B4342C", 7, 20, 4, 3).r("#B4342C", 21, 20, 4, 3); q.fertig("f-spuk-rohr")
    # Dinge
    q = Raster(); q.r("#B5894A", 7, 14, 13, 13).r("#D9B56A", 8, 15, 4, 11).r("#7A5628", 7, 24, 13, 3).r("#B5894A", 11, 9, 5, 5).r("#B5894A", 20, 15, 4, 2).r("#B5894A", 23, 10, 2, 6).r("#B5894A", 24, 7, 4, 2).r("#2B2D2F", 27, 9, 1, 3); q.fertig("d-oel")
    q = Raster(); q.r("#7E8A92", 9, 9, 14, 3).r("#7E8A92", 9, 24, 14, 4).r("#FFD27A", 11, 12, 10, 12).r("#FFF6D0", 14, 14, 4, 8).r("#454E56", 10, 12, 1, 12).r("#454E56", 21, 12, 1, 12).r("#7E8A92", 13, 4, 6, 2).r("#7E8A92", 12, 5, 1, 4).r("#7E8A92", 19, 5, 1, 4); q.fertig("d-lampe")
    q = Raster(); q.r("#F1E4C8", 7, 5, 18, 23).r("#7A3B2E", 9, 7, 14, 3).r("#B4342C", 10, 13, 4, 4).r("#2B2D2F", 16, 14, 6, 1).r("#B4342C", 10, 19, 4, 4).r("#2B2D2F", 16, 20, 6, 1).r("#C9BB98", 7, 26, 18, 2); q.fertig("d-stechkarte")
    for n, (a, b, c) in {"messing": ("#E8C070", "#B5894A", "#7A5628"), "kupfer": ("#E09A72", "#A65E3A", "#6A341E"), "eisen": ("#C4CCD0", "#7E8A92", "#454E56")}.items():
        q = Raster(); [q.r(b, *z) for z in ((10, 6, 12, 20), (6, 10, 20, 12), (8, 8, 16, 16), (13, 3, 6, 4), (13, 25, 6, 4), (3, 13, 4, 6), (25, 13, 4, 6), (5, 5, 5, 5), (22, 5, 5, 5), (5, 22, 5, 5), (22, 22, 5, 5))]; q.r(a, 10, 7, 12, 1).r(a, 7, 10, 1, 12).r(c, 11, 11, 10, 10).r(a, 13, 13, 6, 6).r(c, 15, 15, 2, 2); q.fertig(f"d-marke-{n}")
    q = Raster(); [q.r("#2B2D2F", *z) for z in ((6, 16, 10, 9), (15, 13, 11, 12), (10, 9, 9, 9), (4, 20, 24, 6))]; [q.r("#5A5E64", *z) for z in ((12, 10, 4, 2), (18, 15, 4, 2), (7, 18, 3, 2))]; q.r("#F1E4C8", 13, 14, 1, 1).r("#F1E4C8", 21, 19, 1, 1); q.fertig("d-kohle")
    q = Raster(); q.r("#C9A46A", 8, 10, 16, 18).r("#E2C48E", 8, 10, 4, 18).r("#A67F46", 8, 14, 16, 2).r("#2B2D2F", 10, 5, 5, 6).r("#2B2D2F", 16, 4, 6, 7).r("#5A5E64", 17, 5, 2, 1).r("#7A3B2E", 13, 18, 7, 6).r("#F1E4C8", 15, 20, 3, 2); q.fertig("d-tuete")
    q = Raster(); [q.r("#B4342C", *z) for z in ((8, 12, 16, 10), (10, 10, 12, 14))]; q.r("#FF8A3A", 11, 12, 6, 4).r("#FFE08A", 12, 13, 3, 2).r("#E8501E", 17, 18, 5, 3).r("#F1E4C8", 3, 14, 5, 6).r("#F1E4C8", 24, 14, 5, 6); q.fertig("d-glut")
    q = Raster(); q.r("#2B2D2F", 7, 7, 18, 4).r("#2B2D2F", 7, 14, 18, 4).r("#2B2D2F", 7, 21, 18, 4).r("#2B2D2F", 7, 7, 4, 11).r("#2B2D2F", 21, 14, 4, 11).r("#5A5E64", 9, 8, 14, 1).r("#5A5E64", 9, 15, 14, 1).r("#5A5E64", 9, 22, 14, 1); q.fertig("d-lakritz")
    q = Raster(); q.r("#F1E4C8", 9, 9, 13, 18).r("#FFFFFF", 9, 9, 4, 18).r("#5A3A24", 11, 11, 9, 5).r("#F1E4C8", 22, 13, 4, 9).r((0, 0, 0, 0), 22, 15, 2, 5).r("#7A3B2E", 11, 19, 9, 3).r("#E8E8E8", 12, 4, 2, 3).r("#E8E8E8", 17, 3, 2, 4); q.fertig("d-becher")
    q = Raster(); q.r("#7A3B2E", 5, 8, 22, 7).r("#7A3B2E", 8, 5, 16, 4).r("#9A5242", 8, 6, 9, 2).r("#5A281E", 5, 14, 24, 3).r("#B5894A", 15, 4, 2, 2); q.fertig("d-muetze")
    q = Raster(); q.r("#E8DCC4", 4, 6, 24, 20).r("#7A3B2E", 6, 8, 20, 13).r("#D9A93E", 11, 9, 11, 11).r("#7A3B2E", 14, 12, 5, 5).r("#E8E8F0", 20, 9, 5, 4); q.fertig("d-foto")
    # Mütze zum Aufsetzen: das Gesicht in der Mitte bleibt frei
    q = Raster(); q.r("#7A3B2E", 6, 1, 20, 5).r("#7A3B2E", 9, 0, 14, 2).r("#9A5242", 9, 1, 10, 2).r("#5A281E", 5, 5, 23, 2); q.fertig("t-muetze")



# ---------------------------------------------------------------- Gleise: dieselben gerundeten Linien, nach denen die Karte gemalt ist
def gleise():
    S = lambda l, bis=None: list(map(list, dict.fromkeys((round(float(x) / 32, 2), round(float(y) / 32, 2)) for x, y, w in l[::3] + [l[-1]] if bis is None or y / 32 <= bis))); B = V.VB.STRECKEN; mitte = [265.5, 363.5]
    a = [p for p in S(B[1]) if p[0] >= 258.2 and p[1] <= 342.8] + [p for p in S(V.VB._strecke(BOGEN)) if math.dist(p, mitte) > .3]; b = S(B[4], 381.6); ring = S(V.VB.KREIS)
    (HIER.parents[2] / "js" / "park" / "maschinen" / "gleise.gen.js").write_text("// Erzeugt von art/park/maschinen/bau.py gleise: Schienen aus tools/park/v_maschinen_boden.py in Feldern\n" f"export const LORE = {str(a + [mitte] + b).replace(' ', '')}, SCHEIBE = {len(a)}, RING = {str(ring).replace(' ', '')};\n", encoding="utf-8"); print("gleise", len(a), len(b), len(ring))


def giesshalle():  # Flicken aus der gebackenen Karte der Gießhalle (Kranbahn ohne Katze, Boden im Presshammer), dazu Laufkatze und Pfanne
    def karte(x, y, b, h):  # Felder → Ausschnitt; Stücke zu 16 × 16 Feldern
        im = Image.new("RGBA", (round(b * 32), round(h * 32)))
        for cy in range(int(y) // 16, int(y + h) // 16 + 1):
            for cx in range(int(x) // 16, int(x + b) // 16 + 1):
                f = HIER.parent / "karte-park-giesshalle" / f"base-0-{cx}-{cy}.webp"
                if f.exists(): im.paste(Image.open(f).convert("RGBA"), (round((cx * 16 - x) * 32), round((cy * 16 - y) * 32)))
        return im
    sichere("giess-balken", karte(19.2, 11, 1, 1.55)); sichere("giess-boden", karte(20.5, 15.6, 2.2, 2.4))
    im, d = blatt(32, 32); d.rectangle((3, 1, 28, 30), INK); d.rectangle((5, 3, 26, 28), "#F0BC34"); d.rectangle((5, 3, 26, 6), "#FFDC78"); d.rectangle((11, 9, 20, 22), "#28282C"); d.rectangle((13, 11, 18, 14), "#8A969E"); [d.rectangle((x, 24, x + 3, 28), INK) for x in (7, 14, 21)]; sichere("laufkatze", im)
    im, d = blatt(36, 34); d.arc((8, 0, 27, 22), 180, 360, INK, 3); d.polygon([(3, 11), (32, 11), (28, 31), (7, 31)], INK); d.polygon([(5, 13), (30, 13), (26, 29), (9, 29)], EISEN[0] if isinstance(EISEN, (list, tuple)) else "#4A5259"); d.rectangle((6, 15, 9, 26), "#6E7981"); d.ellipse((4, 8, 31, 17), INK); d.ellipse((6, 9, 29, 15), "#FF9A3C"); d.ellipse((10, 10, 25, 14), "#FFE9A0"); sichere("pfanne", im)


if __name__ == "__main__":
    for f in (schaltzentrale, vorn, fabrik, kleinraeder, lore, stellen, weiche, dinge, figuren, gleise, giesshalle):
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]: f()
