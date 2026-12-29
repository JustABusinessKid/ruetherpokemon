"""Gastronomie und Service der Polarlichterwelt (Freizeitpark Imaginelane): Esstische mit Baenken im halben Raster, Kuehlregale, Speiseaufzug, Snackstation,
Kinderwagen, Schneeraupe. Aufbau wie tools/ibiza/infurn.py: item(room, x, y, w, h), Wanddeko deco(room, d, im, px, py, pw, ph).
Zwei Sitzplaetze je Feld (0,64 m je Person, Abstand 0,5 Felder; js/ibiza/figuren.js erlaubt 0,48): Baenke und Tische stehen auf gesperrten Feldern, die
Gaenge dazwischen bleiben ganz frei."""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "ibiza"))
from inroom import T, dark, lite
import infurn as F
from infurn import box, rng_of
from moebel_polar import INK, STAHL, STAHL2, STAHL3, HOLZ, HOLZ2, HOLZ3, EIS0, EIS1, EIS2, SCHNEE0, SCHNEE2, FELL, FELL2, ORANGE, ROT, GELB, GRUEN, CYAN, WARM

STILE = {  # Bank, Tischplatte, Polster je Platz (None = blankes Holz), Mitte des Tischs
    "huette": (HOLZ, (206, 160, 108), (FELL, None, FELL, FELL), "laterne"),
    "messe": ((150, 160, 172), (222, 190, 140), ((70, 104, 150), (70, 104, 150)), "laeufer"),
    "sternwarte": ((92, 66, 46), (236, 228, 210), ((70, 84, 124), (96, 78, 130)), "kerze"),
    "lounge": ((176, 130, 84), (236, 228, 210), ((60, 96, 150), (150, 50, 50)), "tasse"),
    "imbiss": (HOLZ2, (214, 178, 128), (FELL, (150, 50, 50)), "suppe"),
}


def esstisch(stil="huette", seite=None, quer=True):
    """Tisch mit Baenken als ein Stueck. seite=None: zwei Felder tief, Baenke an beiden Laengsseiten (quer: Tisch laeuft waagrecht, Stueck w x 2; sonst 2 x h).
    seite 's', 'n', 'e', 'w': ein Feld tief, die Bank steht an dieser Wand, der schmale Tisch davor. Je Feld zwei Stellen sitz, je zwei Felder eine Stelle tisch."""
    bankc, platte, polster, mitte = STILE[stil]

    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        waag = quer if seite is None else seite in "ns"
        assert seite or (h if waag else w) == 2, "esstisch: zwei Felder tief"
        # Baenke [x0, y0, x1, y1] (Sitzflaeche) und Tischplatte
        if waag:
            baenke = [r for s, r in (("n", (a + 2, b + 3, c - 2, b + 13)), ("s", (a + 2, e - 14, c - 2, e - 4))) if seite in (None, s)]
            tisch = (a + 4, b + 18, c - 4, e - 23) if seite is None else (a + 3, b + 1, c - 3, b + 10) if seite == "s" else (a + 3, b + 17, c - 3, e - 6)
            n = 2 * w; platz = [((a + (i + 0.5) * T / 2), (r[1] + r[3]) / 2 + 1, i) for r in baenke for i in range(n)]
        else:
            baenke = [r for s, r in (("w", (a + 3, b + 3, a + 13, e - 5)), ("e", (c - 13, b + 3, c - 3, e - 5))) if seite in (None, s)]
            tisch = (a + 18, b + 4, c - 18, e - 9) if seite is None else (a + 2, b + 4, a + 12, e - 9) if seite == "e" else (a + 19, b + 4, c - 2, e - 9)
            n = 2 * h; platz = [((r[0] + r[2]) / 2, b + (i + 0.55) * T / 2, i) for r in baenke for i in range(n)]
        for px, py, _ in platz: room.spot("sitz", px, py)
        tx0, ty0, tx1, ty1 = tisch
        lang = max(w, h); k = max(1, (lang + 1) // 2)
        mitten = [((tx0 + (tx1 - tx0) * (i + 0.5) / k, (ty0 + ty1) / 2) if waag else ((tx0 + tx1) / 2, ty0 + (ty1 - ty0) * (i + 0.5) / k)) for i in range(k)]
        for mx, my in mitten: room.spot("tisch", mx, my)

        def bank(d, r, nr):
            u0, v0, u1, v1 = r
            d.rectangle([u0, v0, u1, v1 + 4], fill=dark(bankc, 0.62), outline=INK); d.rectangle([u0, v0, u1, v1], fill=bankc, outline=INK)
            for i in range(n):
                pol = polster[(i + nr) % len(polster)]
                q = (u0 + 1 + i * T / 2, v0 + 1, u0 + i * T / 2 + T / 2 - 3, v1 - 1) if waag else (u0 + 1, v0 + 1 + i * T / 2, u1 - 1, min(v1 - 1, v0 + i * T / 2 + T / 2 - 3))
                if pol: d.rounded_rectangle(q, 3, fill=pol, outline=dark(pol, 0.78)); d.line([(q[0] + 3, q[1] + 2), (q[0] + 7, q[1] + 2)], fill=lite(pol, 40))
                elif waag: d.line([(q[2] + 2, v0 + 1), (q[2] + 2, v1 - 1)], fill=dark(bankc, 0.8))

        def draw(d, im):
            r = rng_of(x, y, 101)
            room.shadow(a + 2, b + 6, c - 2, e - 3)
            for nr, q in enumerate(baenke):
                if not (waag and q[1] > ty0): bank(d, q, nr)
            d.rectangle([tx0, ty0, tx1, ty1 + 6], fill=dark(platte, 0.68), outline=INK); d.rectangle([tx0, ty0, tx1, ty1], fill=platte, outline=INK)
            d.line([(tx0 + 2, ty0 + 1), (tx1 - 2, ty0 + 1)], fill=lite(platte, 22))
            breit = (ty1 - ty0) if waag else (tx1 - tx0)
            if mitte == "laeufer" and breit > 14:
                if waag: d.rectangle([tx0 + 1, (ty0 + ty1) / 2 - 2, tx1 - 1, (ty0 + ty1) / 2 + 2], fill=(60, 96, 150))
                else: d.rectangle([(tx0 + tx1) / 2 - 2, ty0 + 1, (tx0 + tx1) / 2 + 2, ty1 - 1], fill=(60, 96, 150))
            elif waag:
                for q in range(int(tx0) + 26, int(tx1) - 6, 30): d.line([(q, ty0 + 2), (q, ty1 - 1)], fill=dark(platte, 0.88))
            for px, py, i in platz:                                                    # Gedecke, nicht an jedem Platz
                if r.random() > (0.45 if breit > 14 else 0.3): continue
                gx, gy = (px, ty0 + 5 if py < ty0 else ty1 - 4) if waag else (tx0 + 5 if px < tx0 else tx1 - 5, py)
                if breit <= 14: gx, gy = (px, (ty0 + ty1) / 2) if waag else ((tx0 + tx1) / 2, py)
                if mitte in ("suppe", "tasse"):
                    d.ellipse([gx - 4, gy - 3, gx + 4, gy + 3], fill=(250, 250, 250), outline=(150, 150, 150)); d.ellipse([gx - 2, gy - 1, gx + 2, gy + 1], fill=[(196, 96, 50), (110, 70, 44), (120, 150, 80)][int(r.integers(0, 3))])
                else: F.setting(d, gx, gy, r)
            for mx, my in mitten:
                if breit <= 14: continue
                if mitte == "laterne":
                    d.rectangle([mx - 3, my - 9, mx + 3, my + 1], fill=(40, 44, 52), outline=INK); d.rectangle([mx - 2, my - 7, mx + 2, my - 1], fill=(255, 220, 130)); d.arc([mx - 3, my - 13, mx + 3, my - 7], 180, 360, fill=INK)
                elif mitte == "kerze":
                    d.ellipse([mx - 5, my - 2, mx + 5, my + 3], fill=(96, 78, 130), outline=INK); d.rectangle([mx - 1, my - 8, mx + 1, my], fill=(250, 246, 230)); d.point((mx, my - 10), fill=(255, 190, 60)); d.point((mx, my - 9), fill=(255, 236, 150))
                elif mitte == "laeufer":
                    d.rectangle([mx - 5, my - 5, mx + 5, my + 2], fill=(200, 206, 214), outline=INK); d.rectangle([mx - 3, my - 9, mx - 1, my - 2], fill=ROT, outline=INK); d.rectangle([mx + 1, my - 9, mx + 3, my - 2], fill=(240, 200, 70), outline=INK)
                else:
                    d.ellipse([mx - 5, my - 4, mx + 5, my + 2], fill=(170, 120, 70), outline=INK); d.ellipse([mx - 3, my - 6, mx + 3, my - 1], fill=(226, 176, 100), outline=(150, 100, 50))
            for nr, q in enumerate(baenke):
                if waag and q[1] > ty0: bank(d, q, nr)
        room.add(e - 2, draw)
        if mitte in ("laterne", "kerze"):
            for mx, my in mitten: room.lamp(mx, my, 44, 0.6)
    return item


def _kuehlfaecher(d, r, u, v, hh):
    """Ein Feld Kuehlregal (28 Pixel breit, hh hoch): Stahlgestell, Faecher mit Fisch, Fleisch und Gemuese, Reif an der Unterkante"""
    d.rectangle([u, v, u + 28, v + hh], fill=(120, 140, 158), outline=INK)
    for z in range(int(v) + 12, int(v + hh), 12):
        d.rectangle([u + 1, z - 11, u + 27, z - 1], fill=(70, 88, 106))
        for q in range(int(u) + 2, int(u) + 22, 9):
            cc = [(236, 130, 100), (190, 70, 70), (120, 170, 80), (214, 232, 244), (90, 130, 190), (240, 200, 110)][int(r.integers(0, 6))]
            d.rectangle([q, z - 8, q + 7, z - 2], fill=cc, outline=INK); d.line([(q + 1, z - 8), (q + 6, z - 8)], fill=(240, 248, 252))
        d.line([(u, z), (u + 28, z)], fill=(214, 226, 236), width=2)
    for q in range(int(u) + 2, int(u) + 27, 5): d.line([(q, v + hh), (q, v + hh + 2 + (q // 5) % 3)], fill=EIS0)


def kuehlwand():
    """Kuehlregal an der Wandflaeche der Kuehlzelle"""
    def deco(room, d, im, px, py, pw, ph):
        for i in range(pw // T): _kuehlfaecher(d, rng_of(px // T + i, py // T, 104), px + i * T + 2, py + 2, ph - 6)
    return deco


def kuehlregal():
    """Regal der Kuehlzelle im Raum (gesperrt)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "kuehlregal")

        def draw(d, im):
            r = rng_of(x, y, 103)
            for j in range(h):
                for i in range(w):
                    u, v = a + i * T + 2, b + j * T - 8
                    if j == h - 1: room.shadow(u, v + 20, u + 28, v + 38)
                    _kuehlfaecher(d, r, u, v, 37)
        room.add(e - 2, draw)
    return item


def speiseaufzug():
    """Speiseaufzug zwischen Kueche und Ausgabe: Edelstahlklappe, Ruftasten, Tablett"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + (12 if ph > T else 4), px + pw - 4, py + ph - 5
        d.rectangle([a - 2, b - 2, c + 2, e], fill=(110, 118, 130), outline=INK); d.rectangle([a, b, c - 5, e - 3], fill=(40, 46, 54), outline=INK)
        d.rectangle([a, b, c - 5, b + 6], fill=(200, 206, 214), outline=INK); d.ellipse([a + 3, e - 10, a + 13, e - 5], fill=(252, 252, 252), outline=(150, 150, 150)); d.rectangle([a + 6, e - 10, a + 10, e - 7], fill=(236, 130, 90))
        for k, cc in enumerate((GRUEN, GELB)): d.rectangle([c - 3, b + 3 + k * 6, c, b + 6 + k * 6], fill=cc, outline=INK)
    return deco


def snackstation():
    """Snacks im Kinderwarteraum: niedriges Regal mit Obst, Keksdose, Wasserkrug und Bechern"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 3, (x + w) * T - 2, (y + h) * T - 3
        room.spot("snacks", (a + c) / 2, (b + e) / 2)

        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            box(d, a, b + 13, c, e, 12, (236, 214, 176), (176, 130, 84))
            d.rectangle([a + 3, e - 10, c - 3, e - 3], fill=(120, 84, 54)); [d.rectangle([a + 5 + k * 6, e - 9, a + 9 + k * 6, e - 4], fill=cc) for k, cc in enumerate(((196, 62, 52), (240, 200, 70), (96, 170, 226)))]
            d.ellipse([a + 2, b + 1, a + 14, b + 9], fill=(150, 104, 62), outline=INK)
            for k, cc in enumerate(((220, 50, 50), (240, 200, 70), (120, 180, 70), (240, 150, 40))): d.ellipse([a + 3 + (k % 2) * 5, b - 3 + (k // 2) * 4, a + 8 + (k % 2) * 5, b + 2 + (k // 2) * 4], fill=cc, outline=dark(cc, 0.6))
            d.rectangle([c - 12, b - 8, c - 6, b + 5], fill=(170, 214, 240), outline=INK); d.rectangle([c - 12, b - 8, c - 6, b - 6], fill=(250, 250, 250)); d.rectangle([c - 5, b + 1, c - 2, b + 6], fill=(250, 250, 250), outline=INK)
        room.add(e, draw)
    return item


def kinderwagen(n=3):
    """Kinderwagenparkplatz: Bodenmarkierung mit n Stellplaetzen, darauf Leihwagen (ohne Kind)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        s = (c - a - 4) / n
        for i in range(n): room.spot("kinderwagen", a + 2 + (i + 0.5) * s, (b + e) / 2)

        def boden(d, im):
            d.rectangle([a + 1, b + 1, c - 2, e - 2], fill=(150, 176, 206), outline=(250, 250, 250))
            for i in range(1, n): d.line([(a + 2 + i * s, b + 2), (a + 2 + i * s, e - 3)], fill=(250, 250, 250))
        room.add(b - 900, boden)

        def draw(d, im):
            for i in range(n):
                m = a + 2 + (i + 0.5) * s; col = [(196, 62, 52), (60, 110, 170), (70, 130, 110)][i % 3]
                room.shadow(m - 7, e - 9, m + 7, e - 3, 1)
                for q in (m - 5, m + 5): d.ellipse([q - 3, e - 8, q + 3, e - 2], fill=(40, 44, 52), outline=INK); d.point((q, e - 5), fill=(200, 206, 214))
                d.line([(m + 5, e - 12), (m + 8, b + 4)], fill=(70, 76, 88), width=2)
                d.rounded_rectangle([m - 8, b + 11, m + 6, e - 7], 3, fill=col, outline=INK); d.pieslice([m - 9, b + 2, m + 5, b + 20], 180, 300, fill=dark(col, 0.75), outline=INK)
                d.rectangle([m - 5, b + 13, m + 4, b + 16], fill=(250, 250, 244))
        room.add(e - 2, draw)
    return item


def schneeraupe():
    """Festgefrorene Schneeraupe der Expedition (Kulisse in der Schleife von „Durch das Eis“, 3 x 2 Felder): Ketten, Kabine mit Licht, Raeumschild im Eis"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "schneeraupe")

        def draw(d, im):
            room.shadow(a + 4, b + 24, c - 4, e - 2)
            d.rounded_rectangle([a + 14, e - 20, c - 12, e - 3], 8, fill=(38, 42, 50), outline=INK)
            for q in range(int(a) + 18, int(c) - 18, 6): d.line([(q, e - 20), (q, e - 17)], fill=(110, 120, 134)); d.line([(q, e - 6), (q, e - 3)], fill=(110, 120, 134))
            for q in range(int(a) + 22, int(c) - 16, 14): d.ellipse([q - 5, e - 16, q + 5, e - 6], fill=(84, 94, 108), outline=INK); d.point((q, e - 11), fill=(214, 220, 228))
            d.rectangle([a + 16, b + 22, c - 14, e - 18], fill=ORANGE, outline=INK); d.rectangle([a + 16, b + 22, c - 14, b + 26], fill=lite(ORANGE, 30))
            d.polygon([(a + 22, b + 22), (a + 28, b - 2), (a + 58, b - 2), (a + 60, b + 22)], fill=dark(ORANGE, 0.86), outline=INK)
            d.polygon([(a + 26, b + 18), (a + 31, b + 3), (a + 42, b + 3), (a + 42, b + 18)], fill=(70, 96, 120), outline=INK); d.rectangle([a + 45, b + 3, a + 56, b + 18], fill=(70, 96, 120), outline=INK)
            d.rectangle([c - 34, b + 12, c - 18, b + 22], fill=(176, 130, 80), outline=INK); d.line([(c - 34, b + 17), (c - 18, b + 17)], fill=INK)
            d.polygon([(a + 2, e - 24), (a + 9, e - 26), (a + 11, e - 2), (a + 4, e - 2)], fill=GELB, outline=INK); d.line([(a + 9, e - 14), (a + 16, e - 14)], fill=(60, 66, 76), width=3)
            for q, ww in ((a + 30, 26), (c - 40, 20)): d.pieslice([q - ww / 2, b - 6 if q < a + 40 else b + 6, q + ww / 2, b + 6 if q < a + 40 else b + 18], 180, 360, fill=SCHNEE0, outline=SCHNEE2)
            for q in range(int(a) + 18, int(c) - 16, 9): d.polygon([(q, e - 18), (q + 5, e - 18), (q + 2, e - 10 - (q // 9) % 3 * 2)], fill=EIS1)
            d.polygon([(c - 26, e - 2), (c - 20, e - 16), (c - 10, e - 24), (c - 2, e - 12), (c, e - 2)], fill=EIS1, outline=EIS2); d.polygon([(c - 20, e - 16), (c - 10, e - 24), (c - 12, e - 8)], fill=EIS0)
        room.add(e - 2, draw)
        room.leucht(lambda d, im: (d.rectangle([a + 47, b + 6, a + 54, b + 14], fill=(255, 214, 130, 255)), d.ellipse([a + 14, e - 32, a + 19, e - 27], fill=(255, 240, 190, 255)), d.rectangle([a + 40, b - 6, a + 44, b - 3], fill=(255, 150, 50, 255))))
        room.glow(a + 50, b + 16, 70, WARM, 0.8); room.glow(a - 8, e - 20, 90, (255, 236, 190), 0.9)
    return item
