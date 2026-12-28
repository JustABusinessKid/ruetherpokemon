"""Einrichtung der Servicegänge: Zugänge (Treppe mit Lastenaufzug), Fahrzeuglifte, Haltebuchten, Wandschilder und die 20 Räume (Auftrag Kapitel 9, Detailbuch G5).
Alle Angaben in Feldern der Karte. Jedes Möbel auf begehbarem Feld macht es fest (H); Nischen im Beton (Treppen, Liftplattformen, Haltebuchten, Serverschränke)
liegen auf Feldern, die in der JSON fest sind, und bleiben es. einrichten(u) füllt u.stellen: Ort -> Stellen."""
import math
import gaenge_bild as BI
from gaenge_bild import P, T, INK, px, dark, misch, zeichen
import gaenge_moebel as M
import infurn as F, infurn2 as G, tunnel as TU
import numpy as np
from PIL import Image, ImageChops, ImageDraw

RICHTUNG = {"n": (0, -1), "o": (1, 0), "w": (-1, 0), "s": (0, 1)}


# ---------- Zugänge ----------
def nische_fuer(u, t):
    """Treppe neben dem Aufzug: Seite des Gangs, an der im Beton Platz für einen Lauf von 2,6 Feldern ist. Am Ende eines Gangs geht sie geradeaus weiter."""
    p = u.KIND.load(); x, y = t["feld"][0] + 0.5, t["feld"][1] + 0.5; frei = lambda a, b: not p[tuple(int(v) for v in px(a, b))]
    k = next((k for q, k in P.KNOTEN.items() if math.dist(q, (x, y)) < 1.6 and k["grad"] == 1), None)
    arm = (k["arme"][0][0] - x, k["arme"][0][1] - y) if k else None
    folge = sorted(RICHTUNG, key=lambda r: RICHTUNG[r][0] * arm[0] + RICHTUNG[r][1] * arm[1]) if arm else "nowsn"
    for r, ab in [(r, 0.1) for r in folge] + [(r, 1.1) for r in folge]:   # zweiter Durchgang: Der Gang läuft schräg weg, die Nische beginnt erst hinter seiner Kante
        dx, dy = RICHTUNG[r]
        for schub in (0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, -2.8, 2.8, 3.2, -3.2):              # an Kreuzungen darf die Treppe neben dem Aufzug liegen
            cx, cy = x + (schub if dy else 0), y + (schub if dx else 0)
            if not arm and schub and frei(cx, cy): continue
            e = 0.0
            while e < 4.4 and not frei(cx + dx * e, cy + dy * e): e += 0.05
            if e >= 4.4: continue
            raum = [(cx + dx * (e + a) + dy * b, cy + dy * (e + a) + dx * b) for a in np.arange(ab, 3.3, 0.2) for b in np.arange(-1.15, 1.2, 0.23)]
            if r != "s": raum += [(a, b - (2.45 if ab < 1 else 1.5)) for a, b in raum]
            if all(frei(*q) for q in raum): return r, (cx, cy), e
    return None


def treppe(u, t):
    n = nische_fuer(u, t); assert n, f"kein Platz für die Treppe: {t['name']}"
    r, (cx, cy), e = n; dx, dy = RICHTUNG[r]; code = u.flaeche("treppe", f"gang-{t['welt']}"); w, l = 0.74, 2.6
    a, b = (cx + dx * (e - 0.3), cy + dy * (e - 0.3)), (cx + dx * (e + l), cy + dy * (e + l))
    x0, x1, y0, y1 = min(a[0], b[0]) - abs(dy) * w, max(a[0], b[0]) + abs(dy) * w, min(a[1], b[1]) - abs(dx) * w, max(a[1], b[1]) + abs(dx) * w
    u.rechteck(x0, y0, x1, y1, code); A, B_ = px(x0, y0), px(x1, y1); q0, q1, z0, z1 = round(A[0]), round(B_[0]) - 1, round(A[1]), round(B_[1]) - 1
    def z(d, im):
        n_ = (z1 - z0 if dy else q1 - q0) // 7
        for i in range(n_):                                             # Stufen, nach oben heller: Von dort fällt Tageslicht herein
            k = i / max(1, n_ - 1); f = misch((118, 120, 120), (250, 244, 214), k * 0.85)
            v = (z1 - i * 7 if dy < 0 else z0 + i * 7) if dy else (q0 + i * 7 if dx > 0 else q1 - i * 7); s_ = -1 if (dy < 0 or dx < 0) else 1
            r_ = [q0 + 3, min(v, v + 6 * s_), q1 - 3, max(v, v + 6 * s_)] if dy else [min(v, v + 6 * s_), z0 + 3, max(v, v + 6 * s_), z1 - 3]
            d.rectangle(r_, fill=f); d.line([(r_[0], r_[1]), (r_[2], r_[1])] if dy else [(r_[0], r_[1]), (r_[0], r_[3])], fill=dark(f, 0.62), width=2)
        for v in ((q0 + 2, q1 - 2) if dy else (z0 + 2, z1 - 2)): d.line([(v, z0), (v, z1)] if dy else [(q0, v), (q1, v)], fill=M.GELB, width=3); d.line([(v + 1, z0), (v + 1, z1)] if dy else [(q0, v + 1), (q1, v + 1)], fill=(150, 116, 30), width=1)
        if dy < 0:                                                      # Kopf der Treppe: Tür nach oben mit Fluchtzeichen
            d.rectangle([q0 + 5, z0 - 50, q1 - 5, z0], fill=(206, 210, 214), outline=INK); d.rectangle([q0 + 8, z0 - 47, q1 - 8, z0 - 2], fill=(255, 246, 210)); d.rectangle([q0 + 8, z0 - 47, (q0 + q1) // 2, z0 - 2], fill=(236, 238, 238), outline=INK); d.rectangle([(q0 + q1) // 2 - 10, z0 - 62, (q0 + q1) // 2 + 10, z0 - 52], fill=(40, 150, 90), outline=INK); d.polygon([((q0 + q1) // 2 - 5, z0 - 54), ((q0 + q1) // 2, z0 - 60), ((q0 + q1) // 2 + 5, z0 - 54)], fill=(250, 250, 250))
    u.add(-3, z); m = px(cx + dx * (e + 1.9), cy + dy * (e + 1.9)); u.lampen.append((*m, 80, 1.0, (255, 246, 206)))
    # Lastenaufzug: Stahlplattform im Boden, Pfeil nach oben, vier kurze Führungen
    a_, b_ = px(t["feld"][0] + 0.5, t["feld"][1] + 0.5)
    def plattform(d, im):
        h = 27; d.rectangle([a_ - h, b_ - h, a_ + h, b_ + h], fill=(44, 46, 52), outline=INK)
        for i in range(-h, h, 10):
            for v0, v1 in ((-h, -h + 5), (h - 5, h)): d.polygon([(a_ + i, b_ + v1), (a_ + i + 5, b_ + v1), (a_ + min(h, i + 9), b_ + v0), (a_ + i + 4, b_ + v0)], fill=M.GELB); d.polygon([(a_ + v0, b_ + i), (a_ + v0, b_ + i + 5), (a_ + v1, b_ + min(h, i + 9)), (a_ + v1, b_ + i + 4)], fill=M.GELB)
        d.rectangle([a_ - h + 6, b_ - h + 6, a_ + h - 6, b_ + h - 6], fill=(150, 156, 166), outline=INK)
        for q in range(-h + 10, h - 7, 6):
            for v in range(-h + 10 + (q // 6 % 2) * 3, h - 7, 6): d.line([(a_ + q, b_ + v), (a_ + q + 2, b_ + v + (2 if (q + v) % 4 else -2))], fill=(186, 192, 200))
        d.polygon([(a_, b_ - 16), (a_ + 13, b_ - 1), (a_ + 5, b_ - 1), (a_ + 5, b_ + 14), (a_ - 5, b_ + 14), (a_ - 5, b_ - 1), (a_ - 13, b_ - 1)], fill=(250, 250, 244), outline=INK)
        for q, v in ((-h, -h), (h, -h), (-h, h), (h, h)): d.rectangle([a_ + q - 3, b_ + v - 12, a_ + q + 3, b_ + v + 2], fill=(206, 210, 216), outline=INK); d.point((a_ + q, b_ + v - 9), fill=M.GRUEN)
    u.add(-2, plattform); fx, fy = cx + dx * (e - 0.5), cy + dy * (e - 0.5)
    u.stelle("treppe", round(fx, 2), round(fy, 2)); u.stelle("aufzug", t["feld"][0] + 0.5, t["feld"][1] + 0.5)
    return dict(seite=r, bei=[round(cx + dx * e, 2), round(cy + dy * e, 2)])


LIFTE = {"lift-maschinen": (183.5, 327.2, 187.7, 331.2), "lift-hafen": (204.6, 137.8, 208.8, 141.8), "lift-dschungel": (316.7, 196.0, 320.9, 200.0), "lift-polar": (392.3, 335.6, 395.9, 339.2)}
HUBZEIT = 8                                                             # Sekunden (Auftrag Kapitel 9)


def fahrzeuglift(u, t):
    """Bühne für ein Kart oder einen Transporter: Riffelblech, vier Säulen mit Joch, Pfeil nach oben"""
    x0, y0, x1, y1 = LIFTE[t["kennung"]]; code = u.flaeche("lift", f"gang-{t['welt']}")
    if t["kennung"] != "lift-polar":                                    # die Bühne im Polarbereich liegt in der Fahrbahn, dort geht der Boden durch
        u.rechteck(x0, y0 - 0.4, x1, y1, code) if t["kennung"] != "lift-hafen" else u.rechteck(x0 - 0.8, y0, x1, y1, code)
    a, b = px(x0, y0); c, e = px(x1, y1); a, b, c, e = (round(v) for v in (a + 6, b + 6, c - 6, e - 6)); m, n = (a + c) // 2, (b + e) // 2
    def z(d, im):
        d.rectangle([a, b, c, e], fill=(44, 46, 52), outline=INK)
        for q in range(a, c - 4, 14):
            for v0, v1 in ((b, b + 8), (e - 8, e)): d.polygon([(q, v1), (q + 7, v1), (min(c, q + 13), v0), (min(c, q + 6), v0)], fill=M.GELB)
        for v in range(b, e - 4, 14):
            for q0, q1 in ((a, a + 8), (c - 8, c)): d.polygon([(q0, v), (q0, v + 7), (q1, min(e, v + 13)), (q1, min(e, v + 6))], fill=M.GELB)
        d.rectangle([a + 9, b + 9, c - 9, e - 9], fill=(124, 130, 140), outline=INK)
        for q in range(a + 14, c - 12, 8):
            for v in range(b + 14 + (q // 8 % 2) * 4, e - 12, 8): d.line([(q, v), (q + 3, v + (3 if (q // 8 + v // 8) % 2 else -3))], fill=(160, 166, 176), width=1)
        d.polygon([(m, n - 34), (m + 26, n - 6), (m + 10, n - 6), (m + 10, n + 12), (m - 10, n + 12), (m - 10, n - 6), (m - 26, n - 6)], fill=(250, 250, 244), outline=INK); zeichen(d, "betrieb", m, n + 26, 11, (250, 250, 244))
    u.add(-2, z)
    def oben(d, im):
        for q in (a - 2, c + 2):
            for v in (b + 2, e + 2): d.rectangle([q - 5, v - 66, q + 5, v], fill=(236, 178, 46, 255), outline=INK + (255,)); d.line([(q - 3, v - 64), (q - 3, v - 2)], fill=(250, 220, 130, 255), width=2); d.rectangle([q - 5, v - 20, q + 5, v - 14], fill=(44, 46, 52, 255))
        for v in (b + 2, e + 2): d.line([(a - 2, v - 66), (c + 2, v - 66)], fill=INK + (255,), width=11); d.line([(a - 2, v - 66), (c + 2, v - 66)], fill=(236, 178, 46, 255), width=8); d.line([(a, v - 68), (c, v - 68)], fill=(250, 220, 130, 255), width=2)
        d.ellipse([m - 7, e - 71, m + 7, e - 57], fill=(255, 150, 50, 255), outline=INK + (255,))
    u.top(oben); u.lampen.append((m, n, 120, 0.9, (255, 246, 206)))
    fx, fy = t["feld"][0] + 0.5, t["feld"][1] + 0.5; u.stelle("lift", fx, fy, HUBZEIT)
    return dict(buehne=[x0, y0, x1, y1])


def zugaenge(u):
    out = {}
    for t in P.TUEREN:
        u.ort = t["kennung"]; x, y = t["feld"]; u.stelle("tuer", x + 0.5, y + 0.5, "park:%d,%d" % tuple(t["park"]))
        out[t["kennung"]] = fahrzeuglift(u, t) if t["art"] == "L" else None
    for t in P.TUEREN:
        if t["art"] == "d": u.ort = t["kennung"]; out[t["kennung"]] = treppe(u, t)
    return out


# ---------- Gänge ----------
# Haltebuchten im Beton neben den Gängen: (Punkt am Gang, Seite, Breite, Tiefe in Feldern, was darin steht mit Versatz zur linken oberen Ecke)
BUCHTEN = [((347, 194), "n", 5, 2, [("transporter", 0, 0, 3), ("lade", 4, 0, 1)]), ((207, 325), "n", 5, 2, [("kart", 0, 0, 2, (70, 130, 200)), ("rollwagen", 3, 0, 1, "maschinen"), ("rollwagen", 4, 0, 1, "trocken")]),
           ((378, 361), "n", 5, 2, [("kart", 0, 0, 2, (226, 182, 54)), ("lade", 2, 0, 1), ("muell", 4, 0, 1)]), ((393, 316), "o", 3, 3, [("transporter", 0, 1, 3)]), ((215, 195), "o", 2, 4, [("rollwagen", 0, 1, 1, "hafen"), ("rollwagen", 1, 1, 1, "trocken"), ("palette", 0, 3, 1, "getraenke")]),
           ((184, 289), "o", 3, 3, [("kart", 0, 1, 2, (206, 104, 48))]), ((304, 135), "o", 3, 3, [("rollwagen", 0, 1, 1, "dschungel"), ("rollwagen", 1, 1, 1, "getraenke"), ("palette", 2, 2, 1, "dschungel")]), ((387, 204), "o", 3, 3, [("kehr", 0, 1, 2)]),
           ((147, 190), "w", 3, 3, [("kart", 1, 1, 2, (52, 116, 184))]), ((274, 264), "o", 3, 3, [("palette", 0, 1, 1, "trocken"), ("muell", 2, 1, 1)]), ((279, 371), "w", 3, 3, [("palette", 0, 1, 1, "reinigung"), ("rollwagen", 2, 1, 1, "maschinen")]),
           ((391, 231), "o", 3, 3, [("kart", 0, 1, 2, (112, 176, 214))]), ((312, 95), "w", 3, 3, [("rollwagen", 1, 1, 1, "trocken"), ("muell", 2, 1, 1)]), ((239, 184), "n", 4, 2, [("kehr", 0, 0, 2), ("muell", 3, 0, 1)])]


def buchten(u):
    for (mx, my), seite, br, ti, dinge in BUCHTEN:
        a, b = min(((P.abstand(mx, my, a, b), a, b) for a, b in P.SEG))[1:]; an = lambda v, i: a[1 - i] + (b[1 - i] - a[1 - i]) * (v - a[i]) / (b[i] - a[i])       # Punkt der Gangmitte zu einer Zeile oder Spalte
        rand = (P.HALB + P.RINNE) * math.dist(a, b) / abs(b[0] - a[0] if seite == "n" else b[1] - a[1]) + 0.1
        if seite == "n": x0 = mx - br // 2; y0 = math.floor(min(an(x0, 0), an(x0 + br, 0)) - rand) - ti; fuss = [(x0, y0 + ti), (x0 + br, y0 + ti), (x0 + br, an(x0 + br, 0)), (x0, an(x0, 0))]
        else:
            y0 = my - ti // 2; k = (an(y0, 1), an(y0 + ti, 1)); x0 = math.ceil(max(k) + rand) if seite == "o" else math.floor(min(k) - rand) - br; kante = x0 if seite == "o" else x0 + br; fuss = [(kante, y0), (kante, y0 + ti), (k[1], y0 + ti), (k[0], y0)]
        w = P.welt(mx, my); code = u.flaeche("bucht", f"gang-{w}")
        assert all(P.R[y][x] == "#" for y in range(y0, y0 + ti) for x in range(x0, x0 + br)), f"Haltebucht bei {mx}/{my} liegt auf begehbaren Feldern"
        neu = Image.new("L", u.KIND.size, 0); d = ImageDraw.Draw(neu); A, B_ = px(x0, y0), px(x0 + br, y0 + ti); d.rectangle([A[0], A[1], B_[0] - 1, B_[1] - 1], fill=255); d.polygon([px(*q) for q in fuss], fill=255)
        u.KIND.paste(code, (0, 0), ImageChops.multiply(neu, u.KIND.point(lambda v: 0 if v else 255)))                   # nur, wo noch kein Boden ist
        u.dm.rectangle([A[0] + 4, A[1] + 4, B_[0] - 5, B_[1] - 5], outline=BI.GELB, width=2); u.ort = f"gang@{mx},{my}"
        for q in dinge:
            art, x, y, b_ = q[:4]; k = q[4] if len(q) > 4 else None
            fn = {"transporter": lambda: M.transporter(), "lade": M.ladesaeule, "kart": lambda: M.kart("e", k), "rollwagen": lambda: M.rollwagen(k), "palette": lambda: M.palette(k), "kehr": M.kehrmaschine, "muell": lambda: G.roomitem("bin")}[art]()
            u.stell(fn, x0 + x, y0 + y, b_, 1)
        u.lampe(x0 + br / 2, y0 + ti / 2, 90, 0.8)


def fuehrt_nach(q, b, hier):
    """Welt, in die ein Arm der Kreuzung führt: die nächste andere Welt auf diesem Weg, ohne eine solche die eigene"""
    offen = [(math.dist(q, b), b, q)]; da = {q}; nach = {}
    for a, c in P.SEG: nach.setdefault(tuple(a), []).append(tuple(c)); nach.setdefault(tuple(c), []).append(tuple(a))
    while offen:
        offen.sort(); d, p, vor = offen.pop(0); w = P.welt(p[0] * 0.9 + vor[0] * 0.1, p[1] * 0.9 + vor[1] * 0.1)
        if w != hier or d > 130: return w
        da.add(p); offen += [(d + math.dist(p, c), c, p) for c in nach[p] if c not in da]
    return hier


def gaenge(u):
    """Wandschilder und Spiegel, Leuchten, geparkte Torblätter"""
    u.leisten = []; tuer = [(t["feld"][0] + 0.5, t["feld"][1] + 0.5) for t in P.TUEREN]; folge = [M.lueftung, M.feuerloescher, M.kamera, M.verteiler, M.notausgang, M.hydrant, M.notruf]; breit = {M.lueftung: 1.4, M.notausgang: 1.2, M.hydrant: 1.0, M.verteiler: 1.0}; nr = 0
    for i, (pts, l) in enumerate(zip(BI.STRANG, BI.LAENGE)):
        for s in np.arange(2.6 if l > 8 else l / 2, l - 1.2, 6.0): p, r = P.punkt(pts, s); a, b = px(*p); u.leisten.append((a, b, r)); u.lampen.append((a, b, 118, 0.95, (255, 250, 232)))
        for s in np.arange(5.5, l - 3, 6.5):
            p, r = P.punkt(pts, s)
            if abs(r[0]) < 0.45 or any(math.dist(p, t["at"]) < 2.2 for t in P.TORE) or any(k["grad"] > 2 and math.dist(p, q) < 6.8 for q, k in P.KNOTEN.items()): continue      # an den Kreuzungen hängen die Wegweiser
            fn = folge[nr % len(folge)]; nr += u.tafel(fn, *p, breit.get(fn, 0.9), 2.6)
    for q, k in P.KNOTEN.items():
        if k["grad"] < 3: continue
        for a in k["arme"]:                                             # Wegweiser an jedem Arm, dessen Nordwand man sieht
            m = math.dist(q, a); r = ((a[0] - q[0]) / m, (a[1] - q[1]) / m)
            if abs(r[0]) < 0.5: continue
            ziele = []
            for b in k["arme"]:
                n = math.dist(q, b); s = ((b[0] - q[0]) / n, (b[1] - q[1]) / n); w = fuehrt_nach(q, tuple(b), k["welt"]); e = (w, "r" if (s[0] if b == a else -r[0]) > 0 else "l")
                if e not in ziele: ziele.append(e)
            for d in (3.4, 2.8, 4.4, 5.6):
                if d < m and u.tafel(M.wegweiser(ziele[:3]), q[0] + r[0] * d - 0.7, q[1] + r[1] * d, 1.45, 2.9): break
        # Spiegel in den größten Winkel zwischen zwei Armen, möglichst nach Norden
        w = sorted(math.atan2(a[1] - q[1], a[0] - q[0]) for a in k["arme"]); luecken = [((b - a) % math.tau or math.tau, a) for a, b in zip(w, w[1:] + w[:1])]
        for gr, a in sorted(luecken, key=lambda e: math.sin(e[1] + e[0] / 2) - 0.3 * e[0]):
            t = a + gr / 2; c, s = math.cos(t), math.sin(t); d = 0.8; p = u.KIND.load()
            while d < 5 and p[tuple(int(v) for v in px(q[0] + c * d, q[1] + s * d))]: d += 0.05
            x, y = q[0] + c * (d - 0.12), q[1] + s * (d - 0.12)
            if d < 5 and all(math.dist((x, y), z) > 1.5 for z in tuer) and all(math.dist((x, y), ((l[0] + l[2]) / 2, (l[1] + l[3]) / 2 - 1)) > 3.2 for l in LIFTE.values()): u.ort = f"gang@{x},{y}"; M.spiegel(u, x, y); break
    def blaetter(d, im):
        for t in P.TORE: BI.torblatt(d, t)
    u.add(-4, blaetter)


# ---------- Trennwände ----------
def trenne(u, raum, stil, tore, nur=lambda x, y: True, lage=2.3):
    """Wand zwischen Raum und Gang, wo der Gang den Raum anschneidet: feste Felder entlang der Fahrbahn, im Bild ein glatter Wandzug mit Durchgang an den Feldern tore"""
    x0, y0, x1, y1 = P.RAEUME[raum]["rect"]; drin = lambda x, y: x0 <= x <= x1 and y0 <= y <= y1
    gang = lambda x, y: P.R[y][x] != "#" and (not drin(x, y) or P.gangabstand(x + 0.5, y + 0.5) < 1.75)
    felder = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if P.R[y][x] == "." and not gang(x, y) and nur(x, y) and any(gang(x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1))]
    for f in felder:
        if f not in tore: u.g[f[1]][f[0]] = "H"
    zuege = []
    for a, b in P.SEG:
        l = math.dist(a, b); r = ((b[0] - a[0]) / l, (b[1] - a[1]) / l)
        for seite in (1, -1):
            zug = []
            for s in np.arange(-3, l + 3, 0.25):
                x, y = a[0] + r[0] * s + r[1] * lage * seite, a[1] + r[1] * s - r[0] * lage * seite
                gut = x0 - 0.1 <= x <= x1 + 1.1 and y0 - 0.1 <= y <= y1 + 1.1 and P.gangabstand(x, y) > lage - 0.02 and nur(int(x), int(y)) and all(math.hypot(x - tx - 0.5, y - ty - 0.5) > 0.72 for tx, ty in tore)
                if gut: zug.append((x, y))
                if (not gut or s >= l + 2.75) and zug: zuege.append(zug) if len(zug) > 2 else None; zug = []
    for z in zuege: M.wandzug(u, [z[0], *z[4:-3:4], z[-1]], stil)
    for x, y in tore: u.stelle("raumtuer", x + 0.5, y + 0.5)


# ---------- Räume ----------
def sicherheitszentrale(u, s):
    trenne(u, "sicherheitszentrale", "glas", [(264, 196), (264, 197)])
    s(M.lagewand(), 251, 191, 9, 1)
    for x in range(251, 260): u.g[190][x] = "#" if u.g[190][x] == "." else u.g[190][x]                                       # hinter der Lagewand steht die Betonwand eine Reihe weiter vorn
    s(M.pult(["kamera", "funk"]), 252, 194, 4, 1); s(M.pult(["attraktionen", "eingaenge"]), 257, 194, 4, 1); s(M.pult(["schichtleitung"], (96, 74, 60), 3), 254, 197, 4, 1)
    s(M.schrankreihe((86, 94, 108), "funkanlage"), 251, 198, 2, 1); s(M.schrankreihe((110, 118, 130), "batterie"), 259, 198, 2, 1)
    s(F.kiosk("water"), 262, 198); s(F.plant("ficus", (70, 78, 92)), 251, 194)
    for x, y in ((253, 192), (259, 192), (256, 197)): u.lampe(x, y, 120, 0.7, (190, 220, 255))


def buero(u, s):
    trenne(u, "buero", "glas", [(268, 195), (268, 194)])
    s(M.teppich((120, 44, 44), (214, 176, 106)), 270, 194, 5, 3, walk=True); s(M.chefschreibtisch(), 271, 195, 3, 1); s(F.armchair((96, 50, 36), 0, "n"), 271, 197); s(F.armchair((96, 50, 36), 0, "n"), 273, 197)
    s(M.parkmodell(), 276, 196, 2, 2); s(F.plant("palm", (150, 96, 58)), 277, 194); s(M.tresor(), 277, 198); s(M.stehlampe(), 275, 193)
    u.lampe(272.5, 195.5, 130, 0.9, (255, 226, 176)); u.stelle("leitstand", 272.5, 194.5)


def serverraum(u, s):
    code = u.flaeche("doppelboden", "z-server"); u.rechteck(269.6, 174.6, 273.4, 181.2, code)                        # Schränke stehen in einer Nische neben dem Gang (dort ist die JSON fest)
    s(M.rack(), 271, 176, 2, 1); s(M.rack(), 271, 178, 2, 1); s(M.schrankreihe((196, 202, 210), "batterie"), 271, 180, 1, 1); s(M.schrankreihe((214, 222, 228), "umluftkuehler"), 272, 180, 1, 1); s(M.flaschen(M.ROT, "loeschgas", 3), 270, 180)
    u.stelle("personal", 269.5, 178.5, "it"); u.lampe(271, 178, 110, 0.9, (206, 230, 255))


def bereitschaft(u, s, x0, y0, x1, y1, kfarbe, ausfahrt):
    """Vier bzw. drei Kräfte, zwei Karts an der Ladesäule, Spinde, Einsatztasche, Küche, Sofa und Tisch"""
    u.tafel(G.lockers((176, 64, 54)), x0 + 1.05, y0 + 0.5, 3); u.tafel(M.gangplan, x0 + 4.2, y0 + 0.5, 1.6); u.tafel(G.picture("clock"), x0 + 6.0, y0 + 0.5, 1); u.tafel(M.feuerloescher, x0 + 7.1, y0 + 0.5, 0.8)
    for i in range(3): u.stelle("spind", x0 + 1.5 + i, y0 + 0.5)
    u.stelle("personal", x0 + 5, y0 + 1.5, "bereitschaft")
    if ausfahrt == "s":                                                 # Raum 1: Karts mit der Nase zum Gang
        s(M.kart("s", kfarbe), x0 + 1, y1 - 2, 1, 2); s(M.kart("s", kfarbe), x0 + 4, y1 - 2, 1, 2); s(M.ladesaeule(), x0 + 2, y1 - 3); s(M.ladesaeule(), x0 + 5, y1 - 3)
        s(F.sofa((70, 78, 92), (206, 62, 50), "s", 0), x1 - 4, y0 + 1, 3, 1); s(F.table("square", (214, 206, 190), chairc=(70, 78, 92), guests=0, sets=False), x0 + 8, y0 + 5); s(M.kaffeebar(), x0 + 6, y0 + 1, 2, 1); s(M.regal("reinigung", 50, (150, 154, 162), (176, 64, 54)), x0, y0 + 4, 2, 1)
        for x, y in ((x0 + 7.5, y0 + 4.5), (x1 - 2.5, y0 + 3.5)): u.stelle("personal", x, y, "bereitschaft")
        u.stelle("personal", x0 + 9.5, y0 + 6.5, "bereitschaft"); s(TU.feldbett(), x0 + 3, y0 + 2, 2, 1); s(G.stand("flip"), x0 + 7, y0 + 5); s(M.rollwagen("reinigung"), x0, y0 + 6)
    else:                                                               # Räume 2 und 3: Karts längs, Ausfahrt nach Westen
        s(M.kart("w", kfarbe), x0 + 3, y1 - 1, 2, 1); s(M.kart("w", kfarbe), x0 + 6, y1 - 1, 2, 1); s(M.ladesaeule(), x0 + 5, y1 - 1); s(M.ladesaeule(), x0 + 8, y1 - 1)
        s(F.sofa((70, 78, 92), (206, 62, 50), "w", 0), x1, y0 + 2, 1, 3); s(F.table("square", (214, 206, 190), chairc=(70, 78, 92), guests=0, sets=False), x1 - 4, y0 + 3); s(M.kaffeebar(), x1 - 2, y0, 2, 1); s(M.regal("reinigung", 50, (150, 154, 162), (176, 64, 54)), x0 + 1, y0 + 4, 2, 1)
        for i in range(2 if x1 - x0 > 11 else 1): s(TU.feldbett(), x0 + 1 + i * 3, y0 + 2, 2, 1)
        s(G.stand("flip"), x1 - 3, y1 - 2); s(M.palette("reinigung"), x1, y1); s(M.rollwagen("reinigung"), x1 - 1, y1)
        for x, y in ((x1 - 5.5, y0 + 4.5), (x1 - 1.5, y0 + 2.5)): u.stelle("personal", x, y, "bereitschaft")
    u.lampe((x0 + x1) / 2 - 2, y0 + 3, 150, 0.8); u.lampe(x1 - 2, y1 - 2.5, 150, 0.8)


def zentrallager(u, s):
    """Tiefkühl | Kühl | Trocken und Reinigung | Getränke, oben rechts Rampe und Warenannahme am Gang"""
    x0, y0, x1, y1 = P.RAEUME["zentrallager"]["rect"]
    for a, b, art in ((302, 309, "tiefkuehl"), (311, 318, "kuehl")): u.rechteck(a, y0, b + 1, y1 + 1, u.flaeche(art, "z-kuehl"))
    for x in (310, 319):                                                # Kühlraumwände mit Tor
        for y in range(y0, y1 + 1):
            if y in (378, 379): continue
            u.g[y][x] = "#"
        u.rechteck(x, y0, x + 1, 378, 0); u.rechteck(x, 380, x + 1, y1 + 1, 0); u.rechteck(x, 378, x + 1, 380, u.flaeche("kuehl", "z-kuehl"))
        def tor(d, im, x=x):
            a, b = px(x, 378); c, e = px(x + 1, 380); d.rectangle([a, b, c - 1, e - 1], fill=(120, 128, 138)); [d.line([(q, b), (q, e - 1)], fill=(150, 158, 168)) for q in range(int(a) + 3, int(c), 6)]
            [d.rectangle([a + 9 + i % 2 * 5, v, a + 15 + i % 2 * 5, v + 6], fill=(206, 236, 246), outline=(130, 170, 190)) for i, v in enumerate(range(int(b) + 1, int(e) - 6, 7))]
        u.add(-1, tor); u.stelle("raumtuer", x + 0.5, 379.0)
    for x in (303.2, 306.2, 312.2, 315.2): u.tafel(G.shelf("products" if x < 310 else "goods", (176, 182, 190)), x, y0 + 0.5, 2.6)
    for a, art in ((302, "frost"), (311, "kuehl")):
        for y in (375, 377): s(M.regal(art, 52, (150, 170, 190), (206, 222, 232)), a + 1, y, 5, 1)
        s(M.regal(art, 52, (150, 170, 190), (206, 222, 232)), a + 1, 382, 5, 1); s(M.schrankreihe((226, 234, 240), "umluftkuehler", hoch=46), a, 380 if a == 302 else 384, 1, 1); s(M.palette(art), a + 2, 384); s(M.palette(art), a + 4, 384)
    trenne(u, "zentrallager", "gelaender", [(335, 372), (336, 372), (337, 372), (338, 372), (334, 372)], lage=2.4)
    for y in (375, 378, 381, 384): s(M.regal("reinigung" if y == 384 else "trocken"), 321, y, 5, 1); s(M.regal("trocken"), 327, y, 4, 1) if y != 375 else None
    for y in (380, 383): s(M.regal("getraenke"), 333, y, 5, 1)
    for x, y, art in ((340, 379, "getraenke"), (342, 379, "getraenke"), (340, 382, "getraenke"), (342, 382, "trocken"), (340, 384, "getraenke"), (342, 384, "getraenke")): s(M.palette(art), x, y)
    s(M.warenannahme(), 339, 376, 3, 1); s(M.stapler(), 335, 378, 2, 1); s(M.rollenbahn(), 325, 373, 8, 1); s(M.palette("trocken"), 330, 376); s(M.palette("kuehl"), 331, 376); s(M.palette("frost"), 328, 375)
    for x, art in ((320, "trocken"), (321, "kuehl"), (322, "reinigung")): s(M.rollwagen(art), x, 373)
    a, b = px(333.6, 372.9); c, e = px(339, 374.4)
    def rampe(d, im):                                                   # Rampe vom Gang herunter: Riffelstreifen und gelbe Kanten
        for i, v in enumerate(range(int(b), int(e), 6)): d.rectangle([a, v, c, v + 5], fill=misch((150, 152, 150), (112, 116, 120), i / 9)); d.line([(a, v), (c, v)], fill=(84, 88, 94))
        for q in (a, c - 5): d.rectangle([q, b, q + 5, e], fill=M.GELB, outline=INK)
        m = (a + c) / 2; d.polygon([(m - 8, b + 12), (m + 8, b + 12), (m, b + 28)], fill=(250, 250, 244))
    u.add(-1, rampe); u.stelle("rampe", 336.5, 373.5)
    for k, x, y in (("lager", 326.5, 377.5), ("lager", 332.5, 382.5), ("lager", 316.5, 379.5)): u.stelle("personal", x, y, k)
    for x in (305, 314): u.lampe(x, 379, 150, 0.9, (214, 236, 255)); u.lampe(x + 2, 374, 120, 0.8, (214, 236, 255)); u.lampe(x, 383.5, 110, 0.7, (214, 236, 255))
    for x in (323, 329, 335, 341):
        for y in (374, 379, 383): u.lampe(x, y, 140, 0.8)


def teillager(u, s, k):
    """Regale mit der Ware einer Welt für einen vollen Betriebstag, Rollwagen, Meldebestand am Bildschirm"""
    w = k.split("-")[1]; x0, y0, x1, y1 = P.RAEUME[k]["rect"]; o = 2 if w == "hafen" else 0; f = P.FARBE[w]
    n = x1 - x0 + 1 - o; r1 = 5 if n >= 13 else 4
    for y in (y0 + 3, y1): s(M.regal(w, 60, dark(f, 0.7), f), x0 + 1 + o, y, r1, 1); s(M.regal("trocken" if y == y1 else "getraenke", 60, dark(f, 0.7), f), x0 + r1 + 2 + o, y, r1 - (0 if n > 13 else 1), 1)
    ecke = x1 if w in ("hafen", "polar") else x0
    s(M.rollwagen(w), ecke, y0 + 5); s(M.rollwagen("kuehl"), ecke, y0 + 1)
    if w in ("hafen", "polar"): u.tafel(M.monitorwand(2), x0 + o + 2, y0 + 0.5, 1.8); u.tafel(G.shelf("goods", dark(f, 0.6)), x0 + o + 5, y0 + 0.5, 4)
    else: s(M.palette(w), x0 + 3, y0); s(M.palette("trocken"), x0 + 5, y0); s(M.schrankreihe((206, 210, 214), "kuehlschrank", hoch=52), x0 + 7, y0, 2, 1)
    s(M.palette("getraenke"), x1 if ecke == x0 else x0 + o + 6, y1 - 2)
    u.stelle("personal", x0 + o + 6.5, y0 + 1.5, "lager"); u.stelle("personal", x0 + o + 3.5, y0 + 5.5, "kueche")
    for x in (x0 + 4, x1 - 3): u.lampe(x, y0 + 2, 140, 0.8); u.lampe(x, y1 - 1, 130, 0.8)


def kaeltezentrale(u, s):
    """Zwei getrennte Maschinensätze, jeder trägt allein die volle Last; dazwischen eine Brandwand. Wärmetauscher heizen die Hotels"""
    x0, y0, x1, y1 = P.RAEUME["kaeltezentrale"]["rect"]
    for y in range(y0, y1 + 1):
        if y not in (305, 306): u.g[y][383] = "#"
    u.rechteck(383, y0, 384, 305, 0); u.rechteck(383, 307, 384, y1 + 1, 0)
    for x, f in ((377, (70, 130, 190)), (385, (64, 156, 140))):
        for y in (300, 303): s(M.kaeltesatz(f), x, y, 4, 2)
    s(M.waermetauscher(), 377, 307, 2, 1); s(M.waermetauscher(), 380, 307, 2, 1); s(M.waermetauscher(), 385, 307, 2, 1); s(M.waermetauscher(), 388, 307, 2, 1)
    u.tafel(TU.kasten("schrank"), 377, y0 + 0.5, 3); u.tafel(M.monitorwand(2), 380.4, y0 + 0.5, 1.8); u.tafel(TU.kasten("schrank"), 384.2, y0 + 0.5, 3); u.tafel(M.monitorwand(1), 387.6, y0 + 0.5, 1.1); u.tafel(M.feuerloescher, 389, y0 + 0.5, 0.8)
    s(M.flaschen((90, 160, 200), "kaeltemittel", 3), 376, 302); s(M.flaschen((90, 160, 200), "kaeltemittel", 3), 384, 302); s(TU.kiste("holz"), 382, 298); s(M.pruefbuch(), 390, 305)
    u.stelle("personal", 382.5, 299.5, "kaelte"); u.stelle("personal", 390.5, 302.5, "kaelte"); u.stelle("schalter", 378.5, 298.5); u.stelle("schalter", 385.5, 298.5)
    for x in (379, 387):
        for y in (299, 303, 306.5): u.lampe(x, y, 130, 0.8, (226, 240, 255))


def wasser(u, s):
    x0, y0, x1, y1 = P.RAEUME["wasser"]["rect"]
    for i in range(4): s(M.filterkessel((84, 146, 200) if i < 3 else (96, 170, 150)), 173 + i * 3, 240, 2, 2)
    s(M.rohrsatz(), 172, 243, 9, 1); [s(TU.pumpe(c), x, 245, 2, 1) for x, c in ((172, (70, 120, 190)), (175, (70, 120, 190)), (178, (72, 160, 104)))]
    u.rechteck(181, 245, 187, 250, u.flaeche("becken", "z-wasser")); [u.g[y].__setitem__(x, "W") for y in range(245, 250) for x in range(181, 187)]; M.beckenrand()(u, 181 - BI.OX, 245 - BI.OY, 6, 5)
    s(M.labor(), 174, 248, 3, 1); s(G.stand("flip"), 178, 248); s(M.schrankreihe((196, 214, 222), "schaltschrank"), 185, 239, 2, 1); s(M.flaschen((240, 206, 70), "dosierung", 2), 186, 242)
    u.tafel(M.monitorwand(4), 173, y0 + 0.5, 3.6); u.tafel(TU.kasten("schrank"), 177, y0 + 0.5, 3); u.tafel(TU.rohre(((58, 130, 196), (96, 180, 214), (72, 160, 104)), 9999), 180.4, y0 + 0.5, 4); u.stelle("personal", 180.5, 244.5, "wasser"); u.stelle("messwerte", 174.5, 239.5)
    for x, y in ((174, 239), (180, 239), (175, 244), (180, 247), (184, 243), (174, 247)): u.lampe(x, y, 140, 0.8, (230, 244, 255))


def umkleiden(u, s):
    x0, y0, x1, y1 = P.RAEUME["umkleiden"]["rect"]
    for x in range(350, 354): s(M.dusche(), x, 376)
    u.tafel(G.lockers((116, 164, 146)), 354.4, y0 + 0.5, 4); [u.stelle("spind", 355 + i, 376.5) for i in range(4)]; u.tafel(G.picture("mirror"), 359, y0 + 0.5, 2)
    s(M.spinde(), 351, 380, 6, 1); s(M.spinde((150, 156, 120)), 351, 383, 6, 1); s(G.bench((196, 150, 100)), 352, 381, 2, 1); s(G.bench((196, 150, 100)), 355, 381, 2, 1)
    for i, w in enumerate(("maschinen", "hafen", "dschungel", "polar")): s(M.kostuemstange(w), 359 + (i % 2) * 3, 379 + (i // 2) * 2, 2, 1)
    s(F.counter("wood", (236, 226, 206), "", hgt=14), 359, 383, 4, 1); u.stelle("personal", 360.5, 382.5, "kostuemausgabe"); u.stelle("theke", 360.5, 384.5)
    s(M.kaffeebar(), 364, 379, 2, 1); s(F.table("round", (226, 206, 170), chairc=(116, 164, 146), guests=0, sets=False), 364, 382) ; s(G.roomitem("linen"), 358, 381)
    for x in (353, 358, 363):
        for y in (378, 382): u.lampe(x, y, 140, 0.8)


def kart_depot(u, s):
    x0, y0, x1, y1 = P.RAEUME["kart-depot"]["rect"]; farben = [(226, 90, 60), (70, 130, 200), (62, 156, 84), (226, 182, 54), (236, 238, 240)]
    for i, f in enumerate(farben): s(M.kart("n" if i % 2 else "s", f), 372 + i * 2, 368, 1, 2); s(M.ladesaeule(), 371 + i * 2, 369)
    s(M.ladesaeule(), 381, 369); s(M.transporter((236, 238, 240), False), 371, 365, 3, 1); s(M.ladesaeule(), 374, 365); s(M.kehrmaschine(), 376, 365, 2, 1); s(M.transporter((206, 214, 220), True), 382, 369, 3, 1)
    s(M.schrankreihe((196, 202, 210), "ladegeraet"), 379, 365, 2, 1)
    a, b = px(371, 367.7); c, e = px(382, 370)
    def felder(d, im): [d.line([(q, b), (q, e - 3)], fill=(236, 196, 62), width=3) for q in range(int(a) + 58, int(c), 64)]; d.line([(a, b), (c, b)], fill=(236, 196, 62), width=3)
    u.add(-1, felder); u.stelle("personal", 380.5, 366.5, "fuhrpark")
    for x in (373, 378, 383): u.lampe(x, 367, 150, 0.85)


def bahnwerkstatt(u, s):
    x0, y0, x1, y1 = P.RAEUME["bahnwerkstatt"]["rect"]
    s(M.hebebuehne_mit_zug(), 161, 318, 8, 3); s(TU.werkbank(), 173, 312, 3, 1); s(M.radpruefstand(), 176, 314, 2, 2); s(M.pruefbuch(), 177, 312); s(M.raeder(), 161, 313); s(M.raeder(), 161, 312); s(M.raeder(), 162, 312); s(TU.kiste("holz"), 161, 315)
    u.tafel(TU.kasten("werkzeug"), 172, y0 + 0.5, 3); u.tafel(G.shelf("goods", (120, 96, 70)), 175.2, y0 + 0.5, 2.7); u.stelle("regal", 176.5, 313.5, "ersatzteile")
    a, b = P.K.feld((202, 392)), P.K.feld((237, 417)); l = math.dist(a, b); n = (-(b[1] - a[1]) / l, (b[0] - a[0]) / l)
    def spur(d, im):                                                    # Durchfahrt zur Gießhalle: gelb-schwarze Ränder, sie bleibt frei
        for seite in (-1.5, 1.5):
            for i in range(200):
                q = [a[0] + (b[0] - a[0]) * i / 200 + n[0] * seite, a[1] + (b[1] - a[1]) * i / 200 + n[1] * seite]; r = [a[0] + (b[0] - a[0]) * (i + 1) / 200 + n[0] * seite, a[1] + (b[1] - a[1]) * (i + 1) / 200 + n[1] * seite]
                if x0 <= q[0] <= x1 + 1 and y0 <= q[1] <= y1 + 1: d.line([px(*q), px(*r)], fill=M.GELB if i // 6 % 2 else (44, 46, 52), width=5)
    u.add(-1, spur)
    def kran(d, im):                                                    # Laufkran über der Hebebühne
        p, q = px(161, 316.4), px(170, 316.4); d.rectangle([p[0], p[1] - 7, q[0], p[1] + 5], fill=(236, 178, 46, 255), outline=INK + (255,)); d.line([(p[0] + 2, p[1] - 4), (q[0] - 2, p[1] - 4)], fill=(250, 220, 130, 255), width=2); m = (p[0] + q[0]) / 2 + 24; d.rectangle([m - 12, p[1] - 11, m + 12, p[1] + 9], fill=(60, 66, 78, 255), outline=INK + (255,)); d.line([(m, p[1] + 9), (m, p[1] + 26)], fill=INK + (255,), width=2); d.arc([m - 5, p[1] + 24, m + 5, p[1] + 34], 300, 200, fill=INK + (255,), width=3)
    u.top(kran); u.stelle("durchfahrt", 170.5, 315.5)
    for x, y in ((163, 314), (165, 318), (170, 319), (175, 313.5)): u.lampe(x, y, 150, 0.85)


def ruheraum(u, s, k):
    """Wohnlich, für überforderte oder aufgebrachte Gäste: Sofa, Sessel, Decken, Aquarium, warmes Licht, nichts Hartes"""
    w = k.split("-")[1]; x0, y0, x1, y1 = P.RAEUME[k]["rect"]; f = P.FARBE[w]; sofa = misch(f, (120, 110, 100), 0.45); kissen = misch(f, (250, 240, 220), 0.6)
    if w == "maschinen": trenne(u, k, "holz", [(240, 329), (241, 329)]); a, b = x0, y0 + 2
    elif w == "hafen": trenne(u, k, "holz", [(212, 178), (212, 179)], lage=1.95); a, b = x0, y0
    elif w == "dschungel": trenne(u, k, "holz", [(313, 188), (314, 189)]); a, b = x0, y0
    else: a, b = x0, y0
    if w == "maschinen":
        s(M.teppich(misch(f, (250, 236, 210), 0.35)), 240, 331, 4, 2, walk=True); s(F.sofa(sofa, kissen, "n", 0), 240, 333, 3, 1); s(F.armchair(sofa, 0, "w"), 245, 332); s(M.aquarium(), 238, 331, 1, 1); s(M.stehlampe(), 238, 333); s(M.ruhekorb(), 245, 333); s(F.plant("ficus", (150, 96, 58)), 246, 333); s(F.pouf(kissen, "beanbag"), 246, 332)
        platz = (242.5, 331.5)
    elif w == "hafen":
        s(M.teppich(misch(f, (250, 236, 210), 0.35)), 208, 177, 3, 3, walk=True); s(F.sofa(sofa, kissen, "s", 0), 207, 175, 3, 1); s(F.armchair(sofa, 0, "e"), 207, 178); s(M.aquarium(), 208, 181, 2, 1); s(M.stehlampe(), 207, 181); s(M.ruhekorb(), 207, 180); s(F.plant("flowers", (84, 122, 152)), 212, 181)
        u.tafel(G.picture("sea"), 208.3, y0 + 0.5, 2.2); platz = (209.5, 178.5)
    elif w == "dschungel":
        s(M.teppich(misch(f, (250, 236, 210), 0.35)), 309, 186, 3, 2, walk=True); s(F.sofa(sofa, kissen, "s", 0), 309, 184, 2, 1); s(F.armchair(sofa, 0, "e"), 308, 186); s(M.stehlampe(), 308, 184); s(M.ruhekorb(), 308, 188); s(F.plant("bamboo", (120, 90, 60)), 310, 189); s(M.aquarium(), 308, 189, 2, 1); s(F.plant("palm", (120, 90, 60)), 308, 187)
        u.tafel(G.picture("mural"), 308.4, y0 + 0.5, 2.4); platz = (310.5, 187.5)
    else:
        s(M.teppich(misch(f, (250, 236, 210), 0.35)), 397, 265, 4, 2, walk=True); s(F.sofa(sofa, kissen, "s", 0), 398, 263, 3, 1); s(F.armchair(sofa, 0, "e"), 396, 265); s(F.armchair(sofa, 0, "w"), 402, 265); s(M.stehlampe(), 397, 263); s(M.aquarium(), 397, 268, 2, 1); s(M.ruhekorb(), 400, 268); s(F.pouf(kissen, "beanbag"), 403, 263)
        u.tafel(G.picture("fireplace"), 398.3, y0 + 0.5, 2.0); platz = (399.5, 266.5)
    u.stelle("personal", *platz, "betreuung"); u.lampe((x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2, 170, 0.8, (255, 216, 160))


def einrichten(u):
    """Alles in der Reihenfolge, in der das Bild es braucht: Flächen und Nischen, Markierung, Möbel. -> Lage der Treppen und Bühnen"""
    BI.flaechen(u); r = P.RAEUME; lage = zugaenge(u); buchten(u); BI.malen(u); u.top(lambda d, im: BI.decke(u, d))
    def raum(k, fn, *a): u.ort = k; fn(u, u.stell, *a)
    raum("sicherheitszentrale", sicherheitszentrale); raum("buero", buero); raum("serverraum", serverraum)
    u.ort = "bereitschaft-1"; trenne(u, "bereitschaft-1", "glas", [], lambda x, y: x >= 260, 2.2)
    for k, aus in (("bereitschaft-1", "s"), ("bereitschaft-2", "w"), ("bereitschaft-3", "w")): raum(k, bereitschaft, *r[k]["rect"], (206, 62, 50), aus)
    raum("zentrallager", zentrallager)
    for k in ("teillager-maschinen", "teillager-hafen", "teillager-dschungel", "teillager-polar"): raum(k, teillager, k)
    raum("kaeltezentrale", kaeltezentrale); raum("wasser", wasser); raum("umkleiden", umkleiden); raum("kart-depot", kart_depot); raum("bahnwerkstatt", bahnwerkstatt)
    for k in ("ruhe-maschinen", "ruhe-hafen", "ruhe-dschungel", "ruhe-polar"): raum(k, ruheraum, k)
    gaenge(u)
    x, y = P.G["startfeld"]                                             # Start der Ansicht: 2 x 2 Felder neben dem Zugang der Sicherheitszentrale
    u.tor = min(((a, b) for b in range(y - 4, y + 5) for a in range(x - 4, x + 5) if all(u.g[b + q][a + p_] == "." for p_ in (0, 1) for q in (0, 1))), key=lambda p_: math.hypot(p_[0] + 0.5 - x, p_[1] + 0.5 - y))
    for q in (0, 1):
        for p_ in (0, 1): u.g[u.tor[1] + q][u.tor[0] + p_] = "P"
    return lage


def abgeschnitten(u):
    """Begehbare Felder, die man von der Sicherheitszentrale aus nicht erreicht (soll leer sein)"""
    geh = lambda x, y: u.g[y][x] in ".P" or u.g[y][x] in P.TUERZEICHEN; da = {tuple(P.G["startfeld"])}; q = list(da)
    while q:
        x, y = q.pop()
        for a, b in P.DICHT:
            p = (x + a, y + b)
            if p not in da and geh(*p): da.add(p); q.append(p)
    return [(x, y) for y in range(P.H) for x in range(P.W) if geh(x, y) and (x, y) not in da]
