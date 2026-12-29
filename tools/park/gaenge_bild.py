"""Servicegänge unter dem Park: Bild der Ebene „park-gaenge“ (32 Pixel je Feld). Böden, Wände und Erdreich rechnet numpy aus einer Flächenmaske auf Weltpixeln,
damit auch schräge Gänge glatte Kanten haben; Möbel, Schilder und Technik malen die Bausteine (gaenge_moebel.py, tools/ibiza/infurn*.py) darüber.

Gemalt wird nur der Ausschnitt, in dem es Gänge gibt (OX, OY, RW, RH, auf Bildstücke von 512 Pixel gerastet); außerhalb liegt dunkler Grund, der die Welt darüber
andeutet. Schrägsicht wie überall: Wände zeigen ihre Fläche nach Süden (64 Pixel hoch), Licht von links oben.
Reihenfolge: flaechen() Maske · malen() Bodenmarkierung · boden() Fenster für Fenster · Wandtafeln · Möbel von hinten nach vorn · licht() · decke() = Ebene top."""
import math, pathlib, sys
HIER = pathlib.Path(__file__).resolve().parent
for p in (HIER, HIER.parent / "ibiza"): sys.path.insert(0, str(p))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
import noise as N, pal, inroom, sprites as SPR
from inroom import T, dark, lite
import karte as K, gaenge_plan as P

SPR.PEOPLE = False
INK = pal.INK
OX, OY, RW, RH = 128, 64, 320, 336
B, H = RW * T, RH * T
FACE, KRONE, KIES = 64, 13, 22              # Wandfläche, Schnittkante der Betonwand, Kiesbett (Pixel)
px = lambda x, y: ((x - OX) * T, (y - OY) * T)
misch = lambda a, b, k: tuple(int(a[i] * (1 - k) + b[i] * k) for i in range(3))

# ---------- Beläge und Wände ----------
BODEN = {"gang": ((182, 182, 176), (170, 170, 164), (138, 138, 133)), "zentrale": ((74, 80, 92), (64, 70, 82), (46, 50, 60)), "doppelboden": ((222, 226, 230), (208, 213, 219), (164, 170, 178)),
         "gummi": ((92, 98, 108), (82, 88, 98), (62, 66, 76)), "lager": ((186, 184, 176), (174, 172, 164), (146, 144, 137)), "riffel": ((128, 134, 142), (110, 116, 124), (78, 82, 90)),
         "fliese": ((226, 238, 240), (208, 224, 228), (164, 188, 196)), "lino": ((150, 178, 168), (136, 166, 156), (104, 134, 126)), "depot": ((128, 132, 134), (116, 120, 122), (90, 94, 96)),
         "werkstatt": ((160, 156, 148), (146, 142, 134), (112, 108, 102)), "kuehl": ((226, 238, 244), (212, 228, 236), (170, 194, 206)), "tiefkuehl": ((214, 234, 246), (192, 220, 238), (150, 188, 214)),
         "treppe": ((150, 152, 152), (132, 134, 134), (96, 98, 98)), "lift": ((120, 126, 134), (102, 108, 116), (72, 76, 84)), "bucht": ((150, 150, 144), (138, 138, 132), (110, 110, 105))}
BETON = (188, 186, 178)
WAND = {"z-zentrale": ((58, 64, 78), (44, 50, 62), (28, 32, 42), "fuge"), "z-buero": ((214, 196, 164), (120, 82, 54), (72, 48, 32), "holz"), "z-server": ((206, 212, 220), None, (120, 128, 138), "tile"),
        "z-bereit": ((206, 208, 206), (176, 64, 54), (90, 92, 94), "fuge"), "z-lager": ((200, 198, 188), (226, 182, 54), (112, 110, 104), "fuge"), "z-kaelte": ((196, 208, 216), (96, 150, 190), (84, 104, 122), "tile"),
        "z-wasser": ((214, 230, 234), (58, 128, 186), (92, 118, 134), "tile"), "z-umkleide": ((224, 226, 214), (116, 164, 146), (110, 124, 116), "tile"), "z-depot": ((196, 196, 188), (226, 182, 54), (104, 104, 100), "fuge"),
        "z-werkstatt": ((188, 180, 166), (206, 104, 48), (100, 92, 82), "fuge"), "z-kuehl": ((230, 240, 246), None, (150, 178, 192), "tile"),
        "z-ruhe-maschinen": ((232, 204, 170), (150, 88, 58), (92, 54, 38), "holz"), "z-ruhe-hafen": ((206, 222, 230), (84, 122, 152), (52, 80, 104), "holz"),
        "z-ruhe-dschungel": ((210, 222, 184), (112, 142, 88), (68, 92, 54), "holz"), "z-ruhe-polar": ((222, 224, 238), (132, 126, 172), (84, 80, 122), "holz")}
for w in P.WELTEN:
    WAND[f"gang-{w}"] = (BETON, P.FARBE[w], (112, 110, 104), "beton"); WAND[f"z-{w}"] = (BETON, P.FARBE[w], (104, 102, 96), "fuge")
GRUND = {"maschinen": (37, 28, 25), "hafen": (24, 31, 40), "dschungel": (25, 34, 27), "polar": (33, 32, 46), "betrieb": (38, 35, 25), None: (24, 24, 26)}      # Erdreich weit weg von jedem Gang

# ---------- Farben der Bodenmarkierung (Ebene MAL, ein Byte je Pixel) ----------
FARBEN = [(0, 0, 0), (240, 240, 234), (236, 196, 62), (118, 118, 113), (202, 62, 50), (40, 42, 46), (64, 160, 92), (150, 156, 164), (252, 236, 170)]
WEISS, GELB, FUGE, ROT, SCHWARZ, GRUEN, STAHL, LICHT = range(1, 9)
STARK, HELL = {}, {}
for w in P.WELTEN:
    STARK[w] = len(FARBEN); FARBEN.append(P.FARBE[w]); HELL[w] = len(FARBEN); FARBEN.append(misch(P.FARBE[w], (232, 232, 224), 0.42))
PALETTE = np.array(FARBEN, np.float32)


def versatz(pts, d):
    """Linienzug um d Felder nach links (bei Fahrt nach Osten: oben) versetzt, an Knicken auf Gehrung"""
    n = [((b[1] - a[1]) / math.dist(a, b), -(b[0] - a[0]) / math.dist(a, b)) for a, b in zip(pts, pts[1:])]; out = []
    for i, p in enumerate(pts):
        u, v = n[max(0, i - 1)], n[min(len(n) - 1, i)]; mx, my = u[0] + v[0], u[1] + v[1]; k = d * 2 / max(0.8, mx * mx + my * my)
        out.append([p[0] + mx * k, p[1] + my * k])
    return out


def ausgerichtet(s):
    """Punkte eines Strangs von links nach rechts bzw. von oben nach unten: So liegt der Fußstreifen überall auf derselben Seite"""
    a, b = s["pts"][0], s["pts"][-1]
    return s["pts"] if (b[0] - a[0]) + (b[1] - a[1]) * 0.8 > 0 else s["pts"][::-1]


STRANG = [ausgerichtet(s) for s in P.STRAENGE]
LAENGE = [s["laenge"] for s in P.STRAENGE]


class Unten(inroom.Room):
    """Ein „Raum“ für die Möbel des Raumbaukastens, der die ganze Ebene umfasst. Feldangaben der eigenen Befehle sind Felder der Karte."""
    def __init__(s):
        s.w, s.h = RW, RH; s.items, s.tops, s.lights, s.labels, s.wallart, s.spots, s.zones = [], [], [], [], [], {}, []; s.shd = None; s.im = None; s.ort = None; s.stellen = {}
        s.g = [list(r) for r in P.R]                                            # Spielraster (560 x 560): Türzeichen, H = Möbel, sonst wie die JSON
        for t in P.TUEREN: s.g[t["feld"][1]][t["feld"][0]] = t["zeichen"]
        s.flaechen_ = [None]; s.KIND = Image.new("L", (B, H), 0); s.MAL = Image.new("L", (B, H), 0); s.dk, s.dm = ImageDraw.Draw(s.KIND), ImageDraw.Draw(s.MAL)
        s.lampen, s.wandtafeln, s.leisten, s.fehler = [], [], [], []

    # ---------- Flächen ----------
    def flaeche(s, boden, wand):
        k = (boden, wand)
        if k not in s.flaechen_: s.flaechen_.append(k)
        return s.flaechen_.index(k)

    def rechteck(s, x0, y0, x1, y1, code):
        """Fläche in Feldern, x1/y1 = rechte untere Ecke (nicht einschließlich)"""
        a, b = px(x0, y0); c, e = px(x1, y1); s.dk.rectangle([round(a), round(b), round(c) - 1, round(e) - 1], fill=code)

    # ---------- Möbel ----------
    def shadow(s, x0, y0, x1, y1, r=0):
        """Schatten sofort ins Bild (halb durchsichtig), direkt vor dem Möbel"""
        if s.im is None: return
        x0, y0, x1, y1 = int(x0 + 4), int(y0 + (5 if r else 6)), int(x1 + 5), int(y1 + 6)
        if x1 <= x0 or y1 <= y0 or x0 < 0 or y0 < 0 or x1 > s.im.width or y1 > s.im.height: return
        teil = s.im.crop((x0, y0, x1, y1)); m = Image.new("L", teil.size, 0); dm = ImageDraw.Draw(m)
        (dm.ellipse if r else dm.rectangle)([0, 0, teil.width - 1, teil.height - 1], fill=62)
        teil.paste(Image.new("RGBA", teil.size, (18, 26, 36, 255)), (0, 0), m); s.im.paste(teil, (x0, y0))

    def spot(s, kind, qx, qy, *extra, occ=False):
        s.stellen.setdefault(s.ort, {}).setdefault(kind, []).append([round(qx / T + OX, 2), round(qy / T + OY, 2), *extra])

    def stelle(s, kind, x, y, *extra):
        """Stelle in Feldern der Karte"""
        s.stellen.setdefault(s.ort, {}).setdefault(kind, []).append([x, y, *extra])

    def stell(s, fn, x, y, w=1, h=1, walk=False, **kw):
        """Möbel auf Felder der Karte stellen; ohne walk werden die Felder fest (H). Auf festen Feldern der JSON (Nischen) bleibt das Raster, wie es ist."""
        felder = [] if walk else [(a, b) for b in range(y, y + h) for a in range(x, x + w)]; voll = [f"{a}/{b} {s.g[b][a]!r}" for a, b in felder if s.g[b][a] not in ".#"]
        if voll: s.fehler.append(f"{s.ort}: Möbel {getattr(fn, '__qualname__', fn)} {x}/{y} ({w} x {h}) trifft {voll}"); return
        for a, b in felder:
            if s.g[b][a] == ".": s.g[b][a] = "H"
        fn(s, x - OX, y - OY, w, h, **kw)

    def fuss(s, x, y, weit=1.5):
        """Pixelzeile des Wandfußes über einem Punkt (Felder der Karte): erste Bodenzeile unter der Nordwand; None = dort zeigt sich höchstens weit Felder höher keine Wandfläche"""
        a, b = (int(v) for v in px(x, y)); p = s.KIND.load(); b0 = b
        if not p[a, b]: return None
        while b > 0 and p[a, b]: b -= 1
        if b0 - b > weit * T: return None
        return b + 1 if all(not p[a, b - q] for q in range(0, FACE + KRONE, 7) if b - q >= 0) else None

    def tafel(s, fn, x, y, w=1.0, weit=1.5, **kw):
        """Wandtafel oder Regal (fn(room, d, im, px, py, pw, ph)) an die Nordwand über dem Punkt (Mitte des ersten Felds)"""
        l = [s.fuss(x + q * (w - 0.1) / 4 + 0.05, y, weit) for q in range(5)]
        if None in l: return False
        s.wandtafeln.append((fn, round((x - OX) * T), min(l) - FACE, round(w * T), kw)); return True

    def lampe(s, x, y, r=100, k=1.0, farbe=(255, 250, 232)): s.lampen.append((*px(x, y), r, k, farbe))


# ---------- Flächenmaske ----------
def flaechen(u):
    raumcode = {}
    for k, r in P.RAEUME.items():
        x0, y0, x1, y1 = r["rect"]; raumcode[k] = u.flaeche(r["boden"], r["wand"]); u.rechteck(x0, y0, x1 + 1, y1 + 1, raumcode[k])
    gang = {w: u.flaeche("gang", f"gang-{w}") for w in P.WELTEN}; halb = P.HALB + P.RINNE; weit = {}
    # Wo das Raster der JSON auf einer Seite breiter ist als 4 m, wird die ganze Seite des Teilstücks breiter (sonst stünden einzelne Felder als Zacken in der Wand)
    for y in range(P.H):
        for x in range(P.W):
            if P.R[y][x] == "#" or P.in_raum(x, y) or any(P.in_raum(x + a, y + b) for a, b in P.DICHT): continue
            c = (x + 0.5, y + 0.5); ab, i = min((P.abstand(*c, *g), i) for i, g in enumerate(P.SEG))
            if halb <= ab < 2.8: a, b = P.SEG[i]; k = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); weit.setdefault((tuple(a), tuple(b)), {}).setdefault(k < 0, []).append(ab)
    def breite(a, b, links):
        l = weit.get((tuple(a), tuple(b)), {}).get(links) or weit.get((tuple(b), tuple(a)), {}).get(not links) or []
        return max(l) + (0.5 if len(l) > 2 else 0.15) if l else halb
    for s_, l in ((g, math.dist(*g)) for pts in STRANG for g in zip(pts, pts[1:])):
        hl, hr = breite(*s_, True), breite(*s_, False)
        if hl > halb or hr > halb:
            (a, b), n = s_, ((s_[1][1] - s_[0][1]) / l, -(s_[1][0] - s_[0][0]) / l); u.dk.polygon([px(a[0] + n[0] * hl, a[1] + n[1] * hl), px(b[0] + n[0] * hl, b[1] + n[1] * hl), px(b[0] - n[0] * hr, b[1] - n[1] * hr), px(a[0] - n[0] * hr, a[1] - n[1] * hr)], fill=gang[P.welt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)])
    for pts, l in zip(STRANG, LAENGE):
        n = max(1, int(l * 4)); q = [P.punkt(pts, min(l, l * i / n)) for i in range(n + 1)]
        for (a, da), (b, db) in zip(q, q[1:]):
            w = P.welt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            poly = [(a[0] + da[1] * halb, a[1] - da[0] * halb), (b[0] + da[1] * halb, b[1] - da[0] * halb), (b[0] - da[1] * halb, b[1] + da[0] * halb), (a[0] - da[1] * halb, a[1] + da[0] * halb)]
            u.dk.polygon([px(*v) for v in poly], fill=gang[w])
        for v in pts:
            a, b = px(*v); u.dk.ellipse([a - halb * T, b - halb * T, a + halb * T, b + halb * T], fill=gang[P.welt(*v)])
    for k in ("serverraum", "bahnwerkstatt"):                                  # liegen auf dem Gang: Ihr Belag geht durch
        x0, y0, x1, y1 = P.RAEUME[k]["rect"]; u.rechteck(x0, y0, x1 + 1, y1 + 1, raumcode[k])
    p = u.KIND.load(); stutzen = []                                             # jedes begehbare Feld der JSON hat Boden: Stutzen vor den Räumen, Ränder schräger Gänge
    for y in range(P.H):
        for x in range(P.W):
            if P.R[y][x] == "#" or P.in_raum(x, y): continue
            a, b = (int(v) for v in px(x + 0.5, y + 0.5)); neben = any(P.in_raum(x + dx, y + dy) for dx, dy in P.DICHT)
            if neben or not p[a, b]: u.rechteck(x, y, x + 1, y + 1, p[a, b] or gang[P.welt(x + 0.5, y + 0.5)]); stutzen.append((x, y))
    for y in range(P.H - 1):                                                    # benachbarte Felder hängen auch im Bild zusammen: keine Wand zwischen zwei begehbaren Feldern
        for x in range(P.W - 1):
            if P.R[y][x] == "#": continue
            for x2, y2, dx, dy in ((x + 1, y, T, T // 2), (x, y + 1, T // 2, T)):
                if P.R[y2][x2] == "#": continue
                a, b = (int(v) for v in px(x, y)); a += dx; b += dy
                if p[a, b] and p[a - (x2 > x), b - (y2 > y)]: continue
                for u_, v_ in ((x, y), (x2, y2)): c, e = (int(v) for v in px(u_ + 0.5, v_ + 0.5)); u.rechteck(u_, v_, u_ + 1, v_ + 1, p[c, e] or gang[P.welt(u_ + 0.5, v_ + 0.5)]); stutzen.append((u_, v_))
    for x, y in stutzen:                                                        # kleine Inseln Erdreich zwischen Stutzen und Gang schließen
        a, b = (int(v) for v in px(x - 2, y - 2)); teil = np.asarray(u.KIND.crop((a, b, a + 5 * T, b + 5 * T))); l, n = ndimage.label(teil == 0); am_rand = set(np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]])))
        for i in range(1, n + 1):
            if i not in am_rand and (l == i).sum() < 2600: u.KIND.paste(gang[P.welt(x + 0.5, y + 0.5)], (a, b), Image.fromarray(((l == i) * 255).astype(np.uint8)))
    return raumcode


# ---------- Bodenmarkierung ----------
def band(d, a, b, lage, breite, farbe):
    """Streifen zwischen zwei Punkten (Felder), lage = Abstand der Streifenmitte nach links, in Feldern"""
    l = math.dist(a, b)
    if l < 1e-6: return
    n = ((b[1] - a[1]) / l, -(b[0] - a[0]) / l); i, o = lage - breite / 2, lage + breite / 2
    d.polygon([px(a[0] + n[0] * i, a[1] + n[1] * i), px(b[0] + n[0] * i, b[1] + n[1] * i), px(b[0] + n[0] * o, b[1] + n[1] * o), px(a[0] + n[0] * o, a[1] + n[1] * o)], fill=farbe)


def pfeil(d, x, y, r, gr, farbe):
    """Pfeil auf dem Boden: Mitte (Felder), Richtung (Einheitsvektor), Größe in Pixeln"""
    a, b = px(x, y); e, n = r, (-r[1], r[0]); q = lambda u, v: (a + (e[0] * u + n[0] * v) * gr, b + (e[1] * u + n[1] * v) * gr)
    d.polygon([q(-1, -0.28), q(0.1, -0.28), q(0.1, -0.75), q(1, 0), q(0.1, 0.75), q(0.1, 0.28), q(-1, 0.28)], fill=farbe)


def zeichen(d, welt, cx, cy, r, farbe, grund=None):
    """Bildzeichen einer Welt statt Schrift: Zahnrad, Anker, Blatt, Schneeflocke, Lastwagen (Pixel)"""
    if grund is not None: d.ellipse([cx - r * 1.35, cy - r * 1.35, cx + r * 1.35, cy + r * 1.35], fill=grund)
    w = max(1, round(r / 5)); L = lambda *p: d.line([(cx + a * r, cy + b * r) for a, b in p], fill=farbe, width=w)
    if welt == "maschinen":
        for i in range(8): c, s = math.cos(i * math.pi / 4), math.sin(i * math.pi / 4); d.line([(cx + c * r * 0.5, cy + s * r * 0.5), (cx + c * r, cy + s * r)], fill=farbe, width=max(2, round(r / 3)))
        d.ellipse([cx - r * 0.72, cy - r * 0.72, cx + r * 0.72, cy + r * 0.72], fill=farbe); d.ellipse([cx - r * 0.3, cy - r * 0.3, cx + r * 0.3, cy + r * 0.3], fill=grund if grund is not None else 0 if isinstance(farbe, int) else (90, 90, 88))
    elif welt == "hafen":
        L((0, -0.55), (0, 0.95)); L((-0.45, -0.2), (0.45, -0.2)); d.arc([cx - r * 0.8, cy - r * 0.6, cx + r * 0.8, cy + r * 0.95], 15, 165, fill=farbe, width=w + 1); d.ellipse([cx - r * 0.25, cy - r, cx + r * 0.25, cy - r * 0.5], outline=farbe, width=w)
    elif welt == "dschungel":
        d.polygon([(cx - r * 0.9, cy + r * 0.8), (cx - r * 0.75, cy - r * 0.2), (cx + r * 0.1, cy - r * 0.95), (cx + r * 0.95, cy - r * 0.9), (cx + r * 0.8, cy), (cx, cy + r * 0.75)], fill=farbe)
        d.line([(cx - r, cy + r), (cx + r * 0.6, cy - r * 0.6)], fill=grund if grund is not None else 0 if isinstance(farbe, int) else (90, 90, 88), width=w)
    elif welt == "polar":
        for i in range(3):
            c, s = math.cos(i * math.pi / 3 + math.pi / 6), math.sin(i * math.pi / 3 + math.pi / 6); L((-c, -s), (c, s))
            for k in (-1, 1): L((c * k * 0.6 - s * 0.3, s * k * 0.6 + c * 0.3), (c * k * 0.9, s * k * 0.9), (c * k * 0.6 + s * 0.3, s * k * 0.6 - c * 0.3)) if r > 8 else None
    else:
        d.rectangle([cx - r, cy - r * 0.5, cx + r * 0.25, cy + r * 0.4], fill=farbe); d.polygon([(cx + r * 0.35, cy - r * 0.2), (cx + r * 0.75, cy - r * 0.2), (cx + r, cy + r * 0.1), (cx + r, cy + r * 0.4), (cx + r * 0.35, cy + r * 0.4)], fill=farbe)
        for q in (-0.55, 0.6): d.ellipse([cx + (q - 0.24) * r, cy + r * 0.25, cx + (q + 0.24) * r, cy + r * 0.72], fill=farbe)


FUSS = P.HALB - 0.06 - 0.39                                                     # Mitte des Fußstreifens: 1 m (0,78 Felder) breit, an der linken Wand


def malen(u):
    d = u.dm; tuer = [[t["feld"][0] + 0.5, t["feld"][1] + 0.5] for t in P.TUEREN]
    for i, (pts, l) in enumerate(zip(STRANG, LAENGE)):
        ends = [P.KNOTEN[tuple(pts[0])]["grad"], P.KNOTEN[tuple(pts[-1])]["grad"]]; s0, s1 = (2.5 if ends[0] > 1 else 1.0), l - (2.5 if ends[1] > 1 else 1.0)
        fuss, kante, mitte = versatz(pts, FUSS), versatz(pts, FUSS - 0.45), versatz(pts, -0.42)
        def auf(linie, s):                                                      # Punkt des versetzten Linienzugs, der zu s auf der Mitte gehört
            for (a, b), (p, q) in zip(zip(pts, pts[1:]), zip(linie, linie[1:])):
                m = math.dist(a, b)
                if s <= m or b is pts[-1]: return [p[0] + (q[0] - p[0]) * s / m, p[1] + (q[1] - p[1]) * s / m]
                s -= m
        n = max(1, int((s1 - s0) * 4)); q = [s0 + (s1 - s0) * j / n for j in range(n + 1)]
        for a, b in zip(q, q[1:]):
            w = P.welt(*P.punkt(pts, (a + b) / 2)[0]); band(d, auf(fuss, a), auf(fuss, b), 0, 0.78, HELL[w]); band(d, auf(kante, a), auf(kante, b), 0, 0.16, STARK[w])      # Fußstreifen und Leitstreifen
        for s in np.arange(s0 + 1.5, s1 - 1, 2.4): band(d, auf(mitte, s), auf(mitte, s + 1.1), 0, 0.07, WEISS)                                                                    # Fahrbahnmitte
        for s in np.arange(3, l - 2, 3.0):                                      # Dehnfugen quer zum Gang
            p, r = P.punkt(pts, s); h = P.HALB; d.line([px(p[0] + r[1] * h, p[1] - r[0] * h), px(p[0] - r[1] * h, p[1] + r[0] * h)], fill=FUGE, width=1)
        for j, s in enumerate(np.arange(s0 + 5, s1 - 3, 13.0)):                 # Rechtsverkehr: Pfeile je Fahrspur, Fußgänger auf dem Streifen
            p, r = P.punkt(pts, s); a = auf(versatz(pts, -1.0), s); pfeil(d, *a, r, 9, WEISS); b = auf(versatz(pts, 0.12), s + 1.6); pfeil(d, *b, [-r[0], -r[1]], 9, WEISS)
            if s + 5 < s1:
                a = px(*auf(fuss, s + 5)); w = P.welt(*P.punkt(pts, s + 5)[0]); d.ellipse([a[0] - 3, a[1] - 10, a[0] + 3, a[1] - 4], fill=WEISS); d.rectangle([a[0] - 3, a[1] - 3, a[0] + 3, a[1] + 4], fill=WEISS); d.line([(a[0] - 2, a[1] + 4), (a[0] - 3, a[1] + 10)], fill=WEISS, width=2); d.line([(a[0] + 2, a[1] + 4), (a[0] + 3, a[1] + 10)], fill=WEISS, width=2)
        for t in tuer:                                                          # Schritttempo vor den Zugängen: drei gelbe Balken quer
            for s in np.arange(0, l, 0.25):
                p, r = P.punkt(pts, s)
                if abs(math.dist(p, t) - 3.0) < 0.13 and s0 < s < s1:
                    for k in (0, 0.45, 0.9):
                        c, r = P.punkt(pts, min(l, s + k)); band(d, [c[0] - r[1] * 1.1, c[1] + r[0] * 1.1], [c[0] + r[1] * 0.62, c[1] - r[0] * 0.62], 0, 0.18, GELB)
                    break
    for k in P.KNOTEN.values():                                                 # Kreuzung: Ring, je Arm ein Pfeil in der Farbe der Welt, in die er führt, und ihr Zeichen
        if k["grad"] < 3: continue
        a, b = px(*k["at"]); d.ellipse([a - 42, b - 42, a + 42, b + 42], outline=WEISS, width=3)
        for q in k["arme"]:
            m = math.dist(k["at"], q); r = [(q[0] - k["at"][0]) / m, (q[1] - k["at"][1]) / m]; w = P.welt(k["at"][0] + r[0] * min(m, 14), k["at"][1] + r[1] * min(m, 14))
            pfeil(d, k["at"][0] + r[0] * 1.72, k["at"][1] + r[1] * 1.72, r, 13, STARK[w]); c = px(k["at"][0] + r[0] * 3.6 - r[1] * -0.42, k["at"][1] + r[1] * 3.6 - r[0] * 0.42); zeichen(d, w, *c, 11, STARK[w], WEISS)
            band(d, [k["at"][0] + r[0] * 2.55 - r[1] * 1.45, k["at"][1] + r[1] * 2.55 + r[0] * 1.45], [k["at"][0] + r[0] * 2.55 + r[1] * 1.45, k["at"][1] + r[1] * 2.55 - r[0] * 1.45], 0, 0.1, WEISS)
    for t in P.TORE:                                                            # Schwelle der Brandabschnittstore
        x, y = t["at"]; r = t["dir"]
        for j in range(8):
            v0, v1 = -P.HALB + j * P.BREITE / 8, -P.HALB + (j + 1) * P.BREITE / 8
            band(d, [x - r[1] * v0, y + r[0] * v0], [x - r[1] * v1, y + r[0] * v1], 0, 0.42, ROT if j % 2 else WEISS)
        if t["welt"][0] != t["welt"][1]:
            for w, k in zip(t["welt"], (-1.6, 1.6)): c = px(x + r[0] * k, y + r[1] * k); zeichen(d, w, *c, 14, STARK[w], WEISS)


# ---------- Böden, Wände, Erdreich ----------
def _boden(rgb, m, art, welt, X, Y, rand):
    c0, c1, c2 = BODEN.get(art) or inroom.FLOORS.get(art) or ((0, 0, 0),) * 3; h1 = N.hash2(X, Y, 501)
    if art in ("gang", "bucht", "lager", "werkstatt", "depot"):
        v = N.fbm(X, Y, 90, 602, 2); rgb[m] = c1; rgb[m & (v > 0.58)] = c0; rgb[m & (v < 0.36)] = dark(c1, 0.955); rgb[m & (h1 < 0.02)] = c2; rgb[m & (h1 > 0.988)] = lite(c0, 10)
        riss = (np.abs(N.fbm(X, Y, 60, 603, 2) - 0.5) < 0.0032) & (N.fbm(X, Y, 200, 611, 2) > 0.56); rgb[m & riss] = dark(c2, 0.9)
        fleck = N.fbm(X, Y, 46, 604, 2) > 0.74; rgb[m & fleck] = dark(c1, 0.9)
        if art == "gang": rgb[m & (rand <= 6)] = (126, 126, 121); rgb[m & (rand <= 6) & (rand > 1) & ((X + Y) % 8 < 3)] = (74, 76, 76)      # Entwässerungsrinne mit Rost
        elif art == "lager": rgb[m & ((X % 160 == 0) | (Y % 160 == 0))] = c2
        elif art == "werkstatt": rgb[m & ((X % 128 == 0) | (Y % 128 == 0))] = c2; rgb[m & (N.fbm(X, Y, 30, 640, 2) > 0.76)] = dark(c1, 0.72)                 # Ölflecken
        elif art == "depot": rgb[m & (N.fbm(X, Y // 6, 24, 641, 2) > 0.72)] = dark(c1, 0.84)
    elif art == "zentrale":
        rgb[m] = c1; rgb[m & ((X // 4 + Y // 4) % 2 == 0)] = c0; rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2
    elif art == "doppelboden":
        rgb[m] = c1; rgb[m & (N.hash2(X // 32, Y // 32, 642) > 0.6)] = c0; rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = c2
        loch = N.hash2(X // 32, Y // 32, 643) < 0.4; rgb[m & loch & (X % 32 > 4) & (X % 32 < 28) & (Y % 32 > 4) & (Y % 32 < 28) & (X % 4 == 1) & (Y % 4 == 1)] = c2
    elif art == "gummi":
        rgb[m] = c1; rgb[m & (h1 < 0.07)] = c0; rgb[m & (h1 > 0.96)] = (150, 120, 70); rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2
    elif art in ("riffel", "lift"):
        rgb[m] = c1; rgb[m & (((X + Y) % 8 < 2) ^ ((X - Y) % 8 < 2))] = c0; rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2; rgb[m & ((X % 64 == 4) & (Y % 64 == 4))] = lite(c0, 40)
    elif art in ("fliese", "kuehl", "tiefkuehl"):
        rgb[m] = c0; rgb[m & (((X // 16) + (Y // 16)) % 2 == 0)] = c1; rgb[m & ((X % 16 == 0) | (Y % 16 == 0))] = c2
        if art == "tiefkuehl": v = N.fbm(X, Y, 50, 644, 2); rgb[m & (v > 0.6)] = (236, 246, 252); rgb[m & (v > 0.6) & (h1 < 0.08)] = (255, 255, 255)
    elif art == "lino":
        rgb[m] = c1; rgb[m & (h1 < 0.14)] = c0; rgb[m & (h1 > 0.94)] = c2; rgb[m & (X % 128 == 0)] = c2
    elif art == "treppe":
        rgb[m] = c1
    elif art == "parkett": inroom._floor(rgb, m, "herring", X, Y)
    elif art == "teppich":
        a = misch(P.FARBE[welt], (232, 214, 186), 0.62); rgb[m] = a; rgb[m & ((X // 4 + Y // 4) % 2 == 0)] = lite(a, 9); rgb[m & (h1 < 0.05)] = dark(a, 0.9)
    elif art == "becken":
        v = N.fbm(X, Y, 44, 509, 2); v2 = N.fbm(X + 300, Y, 44, 510, 2); rgb[m] = (62, 142, 176); rgb[m & (v > 0.6)] = (46, 118, 154); rgb[m & ((np.abs(v - 0.5) < 0.014) | (np.abs(v2 - 0.5) < 0.012))] = (150, 212, 226)
    else: inroom._floor(rgb, m, art, X, Y)


def _wand(rgb, m, stil, X, v):
    c0, c1, c2, muster = WAND[stil]; rgb[m] = c0
    if muster == "beton":                                                       # Sichtbeton: Schaltafeln mit Ankerlöchern, Wolken
        w = N.fbm(X, v, 70, 645, 2); rgb[m & (w > 0.58)] = lite(c0, 8); rgb[m & (w < 0.4)] = dark(c0, 0.95); rgb[m & (X % 96 == 0)] = dark(c0, 0.8)
        rgb[m & (np.isin(X % 96, (20, 21, 75, 76))) & ((v == 30) | (v == 31))] = dark(c0, 0.6); rgb[m & (N.hash2(X // 9, 0, 646) > 0.93) & (v > 8) & (v < 40) & (N.hash2(X, v // 7, 647) > 0.4)] = dark(c0, 0.9)
        for y0, farbe in ((9, (176, 60, 50)), (16, (150, 154, 160))): rgb[m & (v >= y0) & (v < y0 + 4)] = farbe; rgb[m & (v == y0)] = lite(farbe, 44); rgb[m & (v == y0 + 4)] = dark(farbe, 0.55)         # Sprinkler- und Leerrohr
        rgb[m & (v >= 8) & (v < 22) & (X % 80 < 4)] = (92, 94, 98)
        rgb[m & (v >= 42) & (v < 50)] = c1; rgb[m & ((v == 42) | (v == 50))] = dark(c1, 0.72)
    else:
        if muster == "tile": rgb[m & ((X % 16 == 0) | (v % 16 == 0))] = dark(c0, 0.88)
        elif muster == "fuge": rgb[m & (X % 48 == 0)] = dark(c0, 0.86)
        elif muster == "holz": rgb[m & (v < 40) & (N.hash2(X, v, 648) < 0.05)] = dark(c0, 0.95)
        if c1 is not None:
            rgb[m & (v >= 40)] = c1; rgb[m & (v == 40)] = dark(c1, 0.75)
            if muster == "holz": rgb[m & (v > 40) & (X % 16 == 0)] = dark(c1, 0.8); rgb[m & (v > 40) & (X % 16 == 1)] = lite(c1, 14)
    rgb[m & (v >= 58)] = c2; rgb[m & (v < 5)] = (rgb[m & (v < 5)] * 0.8).astype(np.uint8)


def grund(X, Y, x0, y0, w, h):
    """Erdreich weit weg von jedem Gang: glatte dunkle Fläche in der Farbe der Welt darüber, dazu blass die Umrisse der Bauten oben (deckungsgleich)"""
    im = Image.new("RGB", (w, h), GRUND[None]); d = ImageDraw.Draw(im); q = lambda u: [(x * T - x0, y * T - y0) for x, y in u]
    for k, u in K.zonen().items(): d.polygon(q(u), fill=GRUND[k])
    for k, o in K.orte().items():
        if o["art"] == "zone": continue
        a = q(o["umriss"])
        if max(p[0] for p in a) < 0 or max(p[1] for p in a) < 0 or min(p[0] for p in a) > w or min(p[1] for p in a) > h: continue
        c = lite(GRUND.get(o["zone"], GRUND[None]), 20); d.line(a + a[:1], fill=c, width=3)
    for k, u in K.zonen().items(): d.line(q(u) + q(u)[:1], fill=lite(GRUND[k], 26), width=4)
    return np.asarray(im).copy()


def _teil(m, fn, *felder):
    """Rechnet nur auf den Pixeln der Maske: Rauschen kostet je Pixel, und die meisten Fenster sind fast leer"""
    z = np.zeros((1, int(m.sum()), 3), np.uint8); fn(z, np.ones(z.shape[:2], bool), *(f[m][None] for f in felder)); return z[0]


def boden(u, x0, y0, w, h):
    """Boden, Wand und Erdreich eines Fensters; x0, y0 in Pixeln der ganzen Karte -> RGB-Feld"""
    M = 176; Y, X = np.mgrid[y0 - M:y0 + h + M, x0 - M:x0 + w + M]; a, b = x0 - M - OX * T, y0 - M - OY * T; gr = (w + 2 * M, h + 2 * M)
    k = np.asarray(u.KIND.crop((a, b, a + gr[0], b + gr[1]))); F = k > 0
    if not F.any(): return grund(X, Y, x0, y0, w, h)
    rgb = grund(X, Y, x0 - M, y0 - M, *gr); L = np.arange(gr[1])[:, None]; GROSS = 1 << 20
    unten = np.minimum.accumulate(np.where(F, L, GROSS)[::-1], 0)[::-1]; oben = L - np.maximum.accumulate(np.where(F, L, -GROSS), 0)
    tief = unten - L; flaeche = ~F & (tief <= FACE) & (oben > KRONE); v = FACE - tief
    bau = F | flaeche; aus = ndimage.distance_transform_edt(~bau); rand = ndimage.distance_transform_edt(F)
    # Erdreich: nah am Beton Schichten und Steine, nach außen glatt (dort kostet das Bild fast nichts)
    rund = ~bau & (aus < 158); f = np.ones(F.shape); f[rund] = N.fbm(X[rund], Y[rund], 150, 911, 3); nah = rund & (aus + (f - 0.5) * 130 < 92)
    if nah.any():
        f, Yn, Xn = f[nah], Y[nah], X[nah]; hh = N.hash2(Xn, Yn, 912); e = np.array((50, 42, 35)) * 0.62 + rgb[nah] * 0.5
        e[f > 0.58] += 5; e[f < 0.4] -= 5; e[np.abs(((Yn + f * 300) % 46) - 23) < 1.1] -= 8; e[np.abs(((Yn + f * 300 + 17) % 138) - 69) < 2.2] += 7; e[hh < 0.01] += 14; e[hh > 0.992] -= 12
        d1, d2, ox, oy, idv = N.cells(Xn, Yn, 38, 913); st = (d1 < 4.5) & (idv < 0.22); e[st] += 22; e[st & (oy > 1.5)] -= 15
        rgb[nah] = np.clip(e, 0, 255).astype(np.uint8)
    m = (aus > KRONE) & (aus <= KIES); rgb[m] = (74, 70, 64); rgb[m & (N.hash2(X // 3, Y // 3, 914) > 0.55)] = (96, 92, 84); rgb[m & (N.hash2(X // 3, Y // 3, 915) > 0.86)] = (52, 48, 44)      # Kiesbett
    m = ~bau & (aus <= KRONE); rgb[m] = (104, 102, 98); rgb[m & ((X + Y) % 9 == 0)] = (88, 86, 82); rgb[m & (aus <= 2)] = (150, 148, 142); rgb[m & (aus > KRONE - 1.5)] = (62, 60, 58)              # Schnittfläche der Wand
    for c in np.unique(k):
        if c: art, wand = u.flaechen_[c]; rgb[k == c] = _teil(k == c, lambda z, m, X_, Y_, r_: _boden(z, m, art, wand.split("-")[-1], X_, Y_, r_), X, Y, rand)
    mal = np.asarray(u.MAL.crop((a, b, a + gr[0], b + gr[1]))); m = (mal > 0) & F
    if m.any():
        ab = (N.fbm(X[m], Y[m], 30, 916, 2) > 0.7) & (N.hash2(X[m] // 2, Y[m] // 2, 917) < 0.5); neu = (rgb[m] * 0.2 + PALETTE[mal[m]] * 0.8).astype(np.uint8); neu[ab] = rgb[m][ab]; rgb[m] = neu
    lauf = L - np.maximum.accumulate(np.where(F, -GROSS, L), 0); S_ = np.arange(gr[0])[None, :]; lx = S_ - np.maximum.accumulate(np.where(F, -GROSS, S_), 1)
    for g, f_ in ((4, 0.78), (9, 0.9)): m = F & (lauf <= g) & (lauf > 0); rgb[m] = (rgb[m] * f_).astype(np.uint8)
    m = F & (lx <= 4); rgb[m] = (rgb[m] * 0.88).astype(np.uint8)
    if flaeche.any():
        zeile = np.clip(unten, 0, gr[1] - 1); wk = np.take_along_axis(k, zeile, 0)
        for c in np.unique(wk[flaeche]):
            if c: m = flaeche & (wk == c); rgb[m] = _teil(m, lambda z, m_, X_, v_: _wand(z, m_, u.flaechen_[c][1], X_, v_), X, v)
    return rgb[M:-M, M:-M]


def licht(u, im, x0, y0, w, h):
    """Licht der Leuchten auf ein Fenster des Bilds (Pixel des Ausschnitts): gedämpfte Grundhelligkeit, helle Kreise unter den LED-Leisten in Stufen"""
    F = np.asarray(u.KIND.crop((x0, y0, x0 + w, y0 + h + FACE))) > 0
    if not F.any(): return
    L = np.arange(h + FACE)[:, None]; bau = (np.minimum.accumulate(np.where(F, L, 1 << 20)[::-1], 0)[::-1] - L <= FACE)[:h]        # Boden und die Wandfläche darüber
    Y, X = np.mgrid[y0:y0 + h, x0:x0 + w]; s = np.zeros((h, w), np.float32); f = np.zeros((h, w, 3), np.float32)
    for a, b, r, st, farbe in u.lampen:
        if a + r < x0 or a - r > x0 + w or b + r < y0 or b - r > y0 + h: continue
        q0, q1, z0, z1 = max(0, int(a - r) - x0), min(w, int(a + r) - x0 + 1), max(0, int(b - r) - y0), min(h, int(b + r) - y0 + 1)
        t = np.clip(1 - np.hypot(X[z0:z1, q0:q1] - a, (Y[z0:z1, q0:q1] - b - 8) * 1.15) / r, 0, 1) * st; s[z0:z1, q0:q1] += t; f[z0:z1, q0:q1] += t[..., None] * np.array(farbe, np.float32)
    ton = f / np.maximum(s, 1e-6)[..., None]; stufe = np.floor(np.clip(s, 0, 1) * 6) / 6; a = np.asarray(im.crop((x0, y0, x0 + w, y0 + h))).astype(np.float32)
    g = (0.80 + 0.30 * stufe)[..., None]; c = np.where(s[..., None] > 0, 1 + (ton / 255 - 0.96) * 0.5 * stufe[..., None], 1)
    neu = np.clip(a[..., :3] * g * c + stufe[..., None] * np.array([7, 6, 2]), 0, 255); a[..., :3][bau] = neu[bau]
    im.paste(Image.fromarray(a.astype(np.uint8)), (x0, y0))


# ---------- Decke (Ebene top) ----------
LAGE = {"stromring": -(P.HALB + 0.08), "fernwaerme": -(P.HALB - 0.24), "datenring": -(P.HALB - 0.56), "wasserkreislauf": P.HALB + 0.06}       # Abstand von der Gangmitte (Felder); + = Seite des Fußstreifens


def trassen(u):
    """Die vier Leitungsnetze als versetzte Linienzüge in Feldern: {kennung: [[(x, y), …], …]}; dieselbe Lage liest data/leitungen.json.
    Der Wasserkreislauf läuft auf der Seite des Fußstreifens: oben an der Nordwand, wo es eine gibt, sonst unter der Decke am Rand."""
    seite = {}
    for pts in STRANG:
        for a, b in zip(pts, pts[1:]): seite[(tuple(a), tuple(b))] = 1; seite[(tuple(b), tuple(a))] = -1
    out = {}
    for l in P.leitungen():
        wasser = l["kennung"] == "wasserkreislauf"; linien = l["linien"]
        if len(linien) > 1 and linien[0][0] == linien[-1][0]: linien = [linien[0][::-1] + linien[-1][1:], *linien[1:-1]]      # erste und letzte Linie beginnen am selben Knoten: eine durchgehende Leitung
        for linie in linien:
            teile = []                                                          # je Teilstück die versetzte Gerade: [Anfang, Ende]
            for a, b in zip(linie, linie[1:]):
                a, b = (min(P.KNOTENPUNKTE, key=lambda k: math.dist(k, p)) for p in (a, b)); r = math.dist(a, b); d = LAGE[l["kennung"]] * seite.get((a, b), 1); n = ((b[1] - a[1]) / r * d, -(b[0] - a[0]) / r * d)
                teile.append([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]]])
            for (a, b), (c, e), k in zip(teile, teile[1:], linie[1:]):          # am Knoten: Schnitt der beiden Geraden; laufen sie auf verschiedenen Gangseiten fast parallel, quert die Leitung schräg
                u1, u2, v1, v2 = b[0] - a[0], b[1] - a[1], e[0] - c[0], e[1] - c[1]; det = u1 * v2 - u2 * v1; x = None
                if abs(det) > 1e-6: t = ((c[0] - a[0]) * v2 - (c[1] - a[1]) * v1) / det; x = [a[0] + u1 * t, a[1] + u2 * t]
                if x and math.dist(x, k) < 3.4: b[:], c[:] = x, x
                else: m1, m2 = math.hypot(u1, u2), math.hypot(v1, v2); b[:] = [b[0] - u1 / m1 * 1.6, b[1] - u2 / m1 * 1.6]; c[:] = [c[0] + v1 / m2 * 1.6, c[1] + v2 / m2 * 1.6]
            z = []
            for a, b in teile:
                r = math.dist(a, b); q = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, max(2, int(r * 2)) if wasser else 2)]
                if wasser and abs(b[0] - a[0]) > 0.35 * r:
                    hoch = [u.fuss(x, y + 0.35, 1.3) is not None for x, y in q]; i = 0
                    while i < len(hoch):                                        # kurze Lücken und kurze Wandstücke überbrücken
                        j = i
                        while j < len(hoch) and hoch[j] == hoch[i]: j += 1
                        if j - i < 6 and i > 0 and j < len(hoch): hoch[i:j] = [hoch[i - 1]] * (j - i)
                        i = j
                    neu = [(q[0][0], q[0][1] - (1.72 if hoch[0] else 0))]
                    for i in range(1, len(q)):
                        if hoch[i] != hoch[i - 1]: neu.append((q[i][0], q[i][1] - (1.72 if hoch[i - 1] else 0)))      # Bogen: senkrecht die Wand hinauf oder herunter
                        if hoch[i] != hoch[i - 1] or i == len(q) - 1: neu.append((q[i][0], q[i][1] - (1.72 if hoch[i] else 0)))
                    q = neu
                z += q
            out.setdefault(l["kennung"], []).append(z)
    return out


def _linie(d, pts, breite, farbe): d.line([px(*p) for p in pts], fill=farbe + (255,), width=breite, joint="curve")


def decke(u, d):
    """Kabeltrassen, Rohre, Strahlventilatoren, LED-Leisten, Portale der Brandabschnitte: alles über den Köpfen"""
    TR = trassen(u)
    for z in TR["wasserkreislauf"]: _linie(d, z, 9, INK); _linie(d, z, 7, (58, 130, 196)); _linie(d, [(x, y - 0.06) for x, y in z], 2, (150, 204, 240))
    for z in TR["fernwaerme"]:
        for o, c in ((-0.1, (206, 84, 58)), (0.1, (150, 62, 60))):
            q = [(x + o, y + o) for x, y in z]; _linie(d, q, 7, INK); _linie(d, q, 5, c); _linie(d, [(x, y - 0.05) for x, y in q], 1, lite(c, 60))
    for z in TR["stromring"]:
        _linie(d, z, 11, INK); _linie(d, z, 9, (146, 150, 158))
        for o, c in ((-0.07, (226, 186, 60)), (0.0, (34, 34, 38)), (0.07, (226, 186, 60))): _linie(d, [(x + o, y + o) for x, y in z], 2, c)
    for z in TR["datenring"]: _linie(d, z, 6, INK); _linie(d, z, 4, (150, 112, 214)); _linie(d, z, 1, (214, 196, 246))
    for name in TR:                                                             # Schellen und Sprossen alle 2 Felder
        for z in TR[name]:
            for a, b in zip(z, z[1:]):
                l = math.dist(a, b)
                if l < 1.5: continue
                n = ((b[1] - a[1]) / l, -(b[0] - a[0]) / l); w = {"stromring": 0.17, "fernwaerme": 0.24, "datenring": 0.1, "wasserkreislauf": 0.15}[name]
                for s in np.arange(1.0, l, 2.0): c = (a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l); d.line([px(c[0] - n[0] * w, c[1] - n[1] * w), px(c[0] + n[0] * w, c[1] + n[1] * w)], fill=(70, 74, 82, 255), width=3)
    for i, (pts, l) in enumerate(zip(STRANG, LAENGE)):
        for j, s in enumerate(np.arange(8.6, l - 6, 21.0)):                     # Strahlventilator
            p, r = P.punkt(pts, s); a, b = px(p[0] + r[1] * 0.35, p[1] - r[0] * 0.35)
            q = lambda t: (a + r[0] * t, b + r[1] * t); d.line([q(-19), q(19)], fill=INK + (255,), width=17); d.line([q(-18), q(18)], fill=(176, 182, 190, 255), width=14)
            d.line([(q(-18)[0] - r[1] * -4, q(-18)[1] - r[0] * 4), (q(18)[0] - r[1] * -4, q(18)[1] - r[0] * 4)], fill=(214, 218, 224, 255), width=3)
            for t in (-18, 18): c = q(t); d.line([(c[0] + r[1] * 7, c[1] - r[0] * 7), (c[0] - r[1] * 7, c[1] + r[0] * 7)], fill=(50, 54, 62, 255), width=5)
    for a, b, r in u.leisten: q = lambda t: (a + r[0] * t, b + r[1] * t); d.line([q(-17), q(17)], fill=INK + (255,), width=9); d.line([q(-16), q(16)], fill=(158, 162, 170, 255), width=7); d.line([q(-14), q(14)], fill=(255, 252, 230, 255), width=3)
    for t in P.TORE: portal(d, t)


def portal(d, t):
    """Tor eines Brandabschnitts: Stahlrahmen quer über den Gang, grünes Licht = offen, das Schiebeblatt steht geparkt am Rand (Boden: malen, Blatt: torblatt)"""
    x, y = t["at"]; r = t["dir"]; n = (r[1], -r[0]); h = P.HALB + 0.12; hoch = 58; rot, hell = (178, 58, 48, 255), (222, 96, 80, 255)
    a, b = px(x + n[0] * h, y + n[1] * h), px(x - n[0] * h, y - n[1] * h)
    if a[1] > b[1]: a, b = b, a
    for p in (a, b):
        d.rectangle([p[0] - 5, p[1] - hoch, p[0] + 5, p[1] + 4], fill=rot, outline=INK + (255,)); d.line([(p[0] - 3, p[1] - hoch + 2), (p[0] - 3, p[1] + 2)], fill=hell, width=2)
        for q in range(int(p[1]) - 14, int(p[1]) + 2, 6): d.line([(p[0] - 4, q + 3), (p[0] + 4, q)], fill=(240, 236, 224, 255), width=2)
    A, C = (a[0], a[1] - hoch), (b[0], b[1] - hoch)
    d.line([A, C], fill=INK + (255,), width=15); d.line([A, C], fill=rot, width=12); d.line([(A[0], A[1] - 3), (C[0], C[1] - 3)], fill=hell, width=2)
    m = ((A[0] + C[0]) / 2, (A[1] + C[1]) / 2); d.rectangle([m[0] - 12, m[1] - 7, m[0] + 12, m[1] + 7], fill=(40, 44, 50, 255), outline=INK + (255,)); d.ellipse([m[0] - 8, m[1] - 4, m[0], m[1] + 4], fill=(96, 226, 130, 255)); d.ellipse([m[0] + 2, m[1] - 3, m[0] + 8, m[1] + 3], fill=(74, 40, 38, 255))


def torblatt(d, t):
    """Geparktes Schiebeblatt am Rand gegenüber dem Fußstreifen (Ebene base)"""
    x, y = t["at"]; r = t["dir"]; s = -1 if (r[0] + r[1] * 0.8) > 0 else 1; h = P.HALB + 0.02
    a = (x + r[1] * h * s + r[0] * 0.3, y - r[0] * h * s + r[1] * 0.3); b = (a[0] + r[0] * 2.6, a[1] + r[1] * 2.6)
    d.line([px(*a), px(*b)], fill=INK, width=11); d.line([px(*a), px(*b)], fill=(186, 72, 58), width=8); d.line([px(*a), px(*b)], fill=(228, 120, 100), width=2)
