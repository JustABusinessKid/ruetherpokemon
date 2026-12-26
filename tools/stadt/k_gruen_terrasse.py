"""Terrassen der Lokale für k_gruen.py: Tische mit Stühlen in acht Arten, Sonnenschirme, Heizpilz, Windlicht, Kellnerstation, Menütafel, Podest.
Menschenleer: gedeckt ist, es sitzt niemand. Bodenpunkt einer Tischgruppe = Mitte des Tischs."""
import math
import numpy as np
import k_gruen_kern as K
from k_gruen_kern import N, P, SP, G, INK, baustein

GR = "Terrassen der Lokale"
STUHL = {"holz": (P.W0, P.W1, P.W2), "korb": (G.KORB0, G.KORB1, G.KORB2), "metall": (G.STAHL0, G.STAHL1, G.STAHL3), "plastik": (G.PLAST0, G.PLAST1, G.PLAST2),
         "decke": (G.POLSTER0, (112, 78, 52), (78, 52, 34)), "fass": (G.FASS0, G.FASS1, G.FASS2), "steh": (P.W0, G.EISEN1, G.EISEN2), "lounge": (G.POLSTER0, G.KORB1, G.KORB2)}
TISCHE = ("holz", "korb", "metall", "plastik", "decke", "steh", "fass", "lounge")


def _stuhl(z, cx, cy, seite, typ, F):
    """Stuhl an der Seite o, u, l, r des Tischs; die Lehne zeigt nach außen."""
    d = z.b; cx, cy = int(cx), int(cy)
    z.s.rectangle([cx - 1, cy - 1, cx + 6, cy + 6], fill=255)
    if typ == "korb":
        d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=F[1], outline=INK); d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=G.POLSTER0)
        bog = {"o": (180, 360), "u": (0, 180), "l": (90, 270), "r": (270, 450)}[seite]
        d.arc([cx - 4, cy - 4, cx + 4, cy + 4], *bog, fill=F[2], width=2); d.arc([cx - 5, cy - 5, cx + 5, cy + 5], *bog, fill=INK)
        return
    d.rectangle([cx - 3, cy - 3, cx + 3, cy + 3], fill=F[1], outline=INK)
    if typ == "decke": d.rectangle([cx - 2, cy - 2, cx + 2, cy + 2], fill=F[0]); d.point((cx + 2, cy + 2), fill=G.POLSTER1)
    elif typ == "metall":
        for k in (-2, 0, 2): d.line([(cx - 2, cy + k), (cx + 2, cy + k)], fill=F[0])
    elif typ == "plastik": d.rectangle([cx - 2, cy - 2, cx + 1, cy + 1], fill=F[0])
    else:
        d.rectangle([cx - 2, cy - 2, cx + 2, cy + 2], fill=F[0]); d.line([(cx, cy - 2), (cx, cy + 2)], fill=F[1])
    bx = {"o": [cx - 3, cy - 5, cx + 3, cy - 3], "u": [cx - 3, cy + 3, cx + 3, cy + 6], "l": [cx - 5, cy - 3, cx - 3, cy + 4], "r": [cx + 3, cy - 3, cx + 5, cy + 4]}[seite]
    d.rectangle(bx, fill=F[2], outline=INK)
    if seite == "u" and typ in ("holz", "metall"): d.line([(cx - 2, cy + 4), (cx + 2, cy + 4)], fill=F[1])


def _gedeck(d, x, y, rng, r, fein=False, plaetze=()):
    """Was auf dem Tisch steht."""
    for px, py in plaetze:
        d.ellipse([x + px - 2, y + py - 2, x + px + 2, y + py + 2], fill=P.WH0, outline=(140, 134, 122))
        if fein: d.point((x + px + (3 if px <= 0 else -3), y + py - (2 if py >= 0 else -2)), fill=(170, 220, 236))
    n = int(rng.integers(1, 4))
    for _ in range(n):
        px, py = x + int(rng.integers(-r + 3, r - 2)), y + int(rng.integers(-r + 3, r - 2)); k = int(rng.integers(0, 7))
        if k == 0: d.rectangle([px, py - 3, px + 1, py], fill=(60, 110, 70)); d.point((px, py - 3), fill=(150, 200, 150))                 # Flasche
        elif k == 1: d.rectangle([px, py - 1, px + 1, py], fill=(170, 220, 236)); d.point((px, py - 1), fill=P.WH0)                        # Glas
        elif k == 2: d.rectangle([px, py - 1, px + 1, py], fill=(236, 190, 80)); d.point((px, py - 2), fill=P.WH0)                         # Bier
        elif k == 3: d.rectangle([px - 1, py - 2, px + 1, py + 1], fill=(170, 40, 40), outline=(90, 20, 20))                                # Karte
        elif k == 4: d.ellipse([px - 2, py - 1, px + 2, py + 1], fill=(190, 194, 198), outline=(110, 114, 120))                             # Aschenbecher
        elif k == 5: d.point((px, py), fill=P.WH0); d.point((px, py - 1), fill=P.ORANGE)                                                    # Kerze
        else: d.rectangle([px - 1, py - 1, px + 1, py], fill=G.KORB1, outline=G.KORB3); d.point((px, py - 1), fill=(236, 200, 140))         # Brotkorb


@baustein("tisch", r=48, text="Tischgruppe eines Lokals; typ " + ", ".join(TISCHE) + "; stuehle 0, 2 oder 4 (sonst nach Zufall); Bodenpunkt = Tischmitte", gruppe=GR,
          var={"typ": TISCHE, "stuehle": (2,)})
def tisch(z, rng, typ="holz", stuehle=None, farbe=None):
    x, y = z.x, z.y; d = z.b; F = STUHL[typ]
    if typ == "plastik":
        c = farbe or ((236, 60, 50), G.PLAST0, (60, 140, 80), G.PLAST0, (50, 110, 190))[int(rng.integers(0, 5))]
        F = (K.hell(c, 30), c, K.dunkel(c, 0.72)) if c != G.PLAST0 else F
    n = stuehle if stuehle is not None else (2 if typ in ("steh", "fass") else 4 if rng.random() < 0.72 else 2)
    if typ == "lounge":                                 # Sofa hinten, zwei Sessel, flacher Tisch
        z.s.rectangle([x - 15, y - 15, x + 21, y + 14], fill=255)
        d.rectangle([x - 17, y - 20, x + 17, y - 6], fill=F[1], outline=INK); d.rectangle([x - 17, y - 20, x + 17, y - 16], fill=F[2], outline=INK)
        for k in (-15, 1): d.rectangle([x + k, y - 15, x + k + 14, y - 7], fill=G.POLSTER0, outline=G.POLSTER2); d.line([(x + k + 1, y - 8), (x + k + 13, y - 8)], fill=G.POLSTER1)
        kis = (P.TEAL, P.ORANGE, G.BLAU1, P.YELLOW, G.BOUG1)[int(rng.integers(0, 5))]
        d.rectangle([x - 13, y - 15, x - 9, y - 11], fill=kis, outline=K.dunkel(kis, 0.6)); d.rectangle([x + 9, y - 14, x + 13, y - 10], fill=kis, outline=K.dunkel(kis, 0.6))
        for s in (-1, 1):
            bx = x + s * 16
            d.rectangle([bx - 5, y - 2, bx + 5, y + 9], fill=F[1], outline=INK); d.rectangle([bx - 3, y, bx + 3, y + 7], fill=G.POLSTER0, outline=G.POLSTER2)
            d.rectangle([bx + s * 3, y - 2, bx + s * 5, y + 9], fill=F[2], outline=INK)
        d.rectangle([x - 8, y - 2, x + 8, y + 8], fill=P.W1, outline=INK); d.rectangle([x - 7, y - 1, x + 7, y + 5], fill=P.W0); d.line([(x - 7, y + 7), (x + 7, y + 7)], fill=P.W2)
        _gedeck(d, x, y + 2, rng, 6)
        return
    if typ == "steh":
        z.s.ellipse([x - 3, y - 2, x + 12, y + 5], fill=255)
        for s in (-1, 1)[:n]:                           # Barhocker
            hx = x + s * 12
            z.s.ellipse([hx - 1, y - 1, hx + 7, y + 4], fill=255)
            d.line([(hx, y), (hx, y - 6)], fill=G.EISEN2, width=2); d.ellipse([hx - 3, y - 1, hx + 3, y + 2], outline=G.EISEN3)
            d.ellipse([hx - 4, y - 10, hx + 4, y - 4], fill=P.W1, outline=INK); d.ellipse([hx - 2, y - 9, hx + 1, y - 6], fill=P.W0)
        d.ellipse([x - 5, y - 2, x + 5, y + 2], fill=G.EISEN2, outline=INK); d.line([(x, y), (x, y - 14)], fill=G.EISEN1, width=2); d.line([(x - 1, y - 1), (x - 1, y - 14)], fill=G.EISEN0)
        d.ellipse([x - 8, y - 20, x + 8, y - 11], fill=G.EISEN3, outline=INK); d.ellipse([x - 8, y - 21, x + 8, y - 13], fill=P.W1, outline=INK); d.ellipse([x - 6, y - 20, x + 2, y - 16], fill=P.W0)
        _gedeck(d, x, y - 17, rng, 5)
        return
    if typ == "fass":
        z.s.ellipse([x - 5, y - 4, x + 15, y + 5], fill=255)
        for s in (-1, 1)[:n]:                           # Schemel
            hx = x + s * 14
            z.s.rectangle([hx - 2, y - 2, hx + 6, y + 4], fill=255)
            d.rectangle([hx - 3, y - 5, hx + 3, y + 1], fill=P.W2, outline=INK); d.rectangle([hx - 4, y - 8, hx + 4, y - 4], fill=P.W1, outline=INK); d.line([(hx - 3, y - 7), (hx + 3, y - 7)], fill=P.W0)
        d.rectangle([x - 8, y - 13, x + 8, y - 1], fill=G.FASS1); d.ellipse([x - 8, y - 5, x + 8, y + 3], fill=G.FASS1, outline=INK)
        d.line([(x - 8, y - 13), (x - 8, y)], fill=INK); d.line([(x + 8, y - 13), (x + 8, y)], fill=INK)
        d.rectangle([x - 7, y - 12, x - 5, y - 1], fill=G.FASS0); d.rectangle([x + 4, y - 12, x + 7, y - 1], fill=G.FASS2)
        for k in (-2, 1): d.line([(x + k, y - 12), (x + k, y + 1)], fill=G.FASS2)
        for k in (-10, -3): d.line([(x - 7, y + k), (x + 7, y + k)], fill=G.EISEN2); d.line([(x - 7, y + k + 1), (x + 7, y + k + 1)], fill=G.EISEN3)
        d.ellipse([x - 8, y - 18, x + 8, y - 9], fill=G.FASS0, outline=INK); d.ellipse([x - 6, y - 17, x + 6, y - 11], outline=G.FASS2); d.line([(x - 5, y - 14), (x + 5, y - 14)], fill=G.FASS1)
        _gedeck(d, x, y - 14, rng, 5)
        return
    r = {"holz": 7, "korb": 7, "metall": 6, "plastik": 6, "decke": 8}[typ]; ab = r + 5
    seiten = ("o", "l", "r", "u") if n >= 4 else (("l", "r") if rng.random() < 0.6 else ("o", "u")) if n == 2 else ()
    pos = {"o": (0, -ab), "u": (0, ab - 1), "l": (-ab, 0), "r": (ab, 0)}
    for s in seiten:
        _stuhl(z, x + pos[s][0] + int(rng.integers(-1, 2)) * (s in "ou"), y + pos[s][1] + int(rng.integers(-1, 2)) * (s in "lr"), s, typ, F)
    z.s.rectangle([x - r + 3, y - r + 3, x + r + 4, y + r + 5], fill=255)
    if typ == "holz":
        d.rectangle([x - r, y - r, x + r, y + r + 1], fill=P.W2, outline=INK); d.rectangle([x - r + 1, y - r + 1, x + r - 1, y + r - 1], fill=P.W1)
        for k in range(-r + 1, r, 4): d.line([(x - r + 1, y + k), (x + r - 1, y + k)], fill=P.W0); d.line([(x - r + 1, y + k + 3), (x + r - 1, y + k + 3)], fill=P.W2)
    elif typ == "plastik":
        d.rectangle([x - r, y - r, x + r, y + r + 1], fill=G.PLAST2, outline=INK); d.rectangle([x - r + 1, y - r + 1, x + r - 1, y + r - 1], fill=G.PLAST0); d.line([(x + r - 1, y - r + 2), (x + r - 1, y + r - 1)], fill=G.PLAST1)
    elif typ == "korb":
        d.ellipse([x - r, y - r, x + r, y + r], fill=G.KORB2, outline=INK); d.ellipse([x - r + 2, y - r + 2, x + r - 2, y + r - 2], fill=(206, 232, 232), outline=G.KORB3)
        d.line([(x - 3, y - 2), (x, y - 4)], fill=P.WH0)
    elif typ == "metall":
        d.ellipse([x - r, y - r, x + r, y + r], fill=G.STAHL1, outline=INK); d.ellipse([x - r + 2, y - r + 2, x + 1, y + 1], fill=G.STAHL0); d.arc([x - r, y - r, x + r, y + r], 0, 100, fill=G.STAHL3)
        d.point((x, y), fill=G.STAHL3)
    else:
        d.ellipse([x - r - 1, y - r, x + r + 1, y + r + 3], fill=G.TUCH2, outline=INK)
        for k in range(-r + 1, r, 3): d.line([(x + k, y + r - 2), (x + k, y + r + 1)], fill=G.TUCH1)
        d.ellipse([x - r, y - r, x + r, y + r], fill=G.TUCH0, outline=(150, 142, 126)); d.arc([x - r + 1, y - r + 1, x + r - 1, y + r - 1], 0, 110, fill=G.TUCH1)
        d.rectangle([x - 1, y - 1, x + 1, y + 1], fill=(60, 120, 70)); d.point((x, y - 2), fill=(G.GERANIE0, P.YELLOW, G.BOUG1)[int(rng.integers(0, 3))]); d.point((x - 1, y - 1), fill=(G.GERANIE0, P.PINK, P.WH0)[int(rng.integers(0, 3))])
    q = r - 3
    _gedeck(d, x, y, rng, r, typ == "decke", [{"o": (0, -q), "u": (0, q), "l": (-q, 0), "r": (q, 0)}[s] for s in seiten] if typ in ("decke", "holz") and rng.random() < (1 if typ == "decke" else 0.4) else ())


SCHIRM = {"weiss": "white", "natur": "straw", "grau": "grey", "rot": "color0", "tuerkis": "color1", "gelb": "color2", "blau": "color3", "orange": "color4", "gruen": "gruen", "creme": "creme",
          "weinrot": "weinrot"}
EIGEN = {"gruen": (86, 150, 96), "creme": (240, 224, 188), "weinrot": (150, 44, 60)}


def _schirm(var, R, typ, form="rund", streifen=False):
    if form == "rund" and not streifen:
        if typ in EIGEN:
            c = EIGEN[typ]; spr, ax, ay = SP.parasol(var, R, "color1"); t = P.TEAL
            return K.umfaerben(spr, {tuple(min(255, v + 40) for v in t): K.hell(c, 36), t: c, tuple(int(v * 0.8) for v in t): K.dunkel(c, 0.8), tuple(int(v * 0.55) for v in t): K.dunkel(c, 0.55)}), ax, ay
        return SP.parasol(var, R, SCHIRM[typ])
    c = EIGEN.get(typ) or {"weiss": (250, 246, 236), "natur": P.STRAW1, "grau": (176, 178, 184), "rot": P.RED, "tuerkis": P.TEAL, "gelb": P.YELLOW, "blau": P.BLUE, "orange": P.ORANGE}[typ]
    cols = (K.hell(c, 36), c, K.dunkel(c, 0.82), K.dunkel(c, 0.55)); S = 2 * R + 6; im, d = K.neu(S, S); cx = cy = S // 2
    if form == "eckig":
        q = [(cx - R, cy - R), (cx + R, cy - R), (cx + R, cy + R), (cx - R, cy + R)]
        for i, col in enumerate((cols[0], cols[2], cols[2], cols[1])):
            d.polygon([q[i], q[(i + 1) % 4], (cx, cy)], fill=col if not (streifen and i % 2) else (250, 246, 236))
        for p in q: d.line([p, (cx, cy)], fill=cols[3])
        for i in range(4):
            a, b = q[i], q[(i + 1) % 4]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); d.line([m, (cx, cy)], fill=cols[2] if i in (0, 3) else cols[3])
        d.rectangle([cx - R, cy - R, cx + R, cy + R], outline=cols[3])
    else:
        rotw = math.pi / 8 + (var % 3) * 0.13
        for i in range(8):
            a0 = rotw + i * math.tau / 8; a1 = a0 + math.tau / 8; am = (a0 + a1) / 2; l = -(math.cos(am) + math.sin(am)) * 0.7071
            w = (250, 246, 236); col = (cols[0] if l > 0.45 else cols[1] if l > -0.25 else cols[2]) if i % 2 == 0 else (w if l > -0.25 else K.dunkel(w, 0.88))
            d.polygon([(cx, cy), (cx + math.cos(a0) * R, cy + math.sin(a0) * R), (cx + math.cos(a1) * R, cy + math.sin(a1) * R)], fill=col)
        for i in range(8): d.line([(cx, cy), (cx + math.cos(rotw + i * math.tau / 8) * R, cy + math.sin(rotw + i * math.tau / 8) * R)], fill=cols[3])
    d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=cols[3]); d.point((cx - 1, cy - 1), fill=cols[0])
    return K.rand(im, (96, 88, 74)), cx, cy


@baustein("sonnenschirm", r=(60, 70, 70, 60), text="Sonnenschirm, Radius R; typ " + ", ".join(SCHIRM) + "; form rund oder eckig; streifen=True; offen=False zugeklappt", ebene="top", gruppe=GR,
          var={"typ": tuple(SCHIRM), "form": ("eckig",), "streifen": (True,), "offen": (False,)})
def sonnenschirm(z, rng, typ="weiss", R=24, form="rund", streifen=False, offen=True):
    x, y = z.x, z.y; var = int(rng.integers(0, 3))
    if streifen and typ == "weiss": typ = "blau"
    z.b.rectangle([x - 5, y - 3, x + 5, y + 2], fill=G.STAHL2, outline=INK); z.b.line([(x - 4, y - 2), (x + 4, y - 2)], fill=G.STAHL0)
    z.b.line([(x, y - 3), (x, y - 12)], fill=G.STAHL3, width=2)
    if not offen:                                       # zugeklappt: Stoffbündel am Mast
        c = EIGEN.get(typ) or {"weiss": (250, 246, 236), "natur": P.STRAW1, "grau": (176, 178, 184), "rot": P.RED, "tuerkis": P.TEAL, "gelb": P.YELLOW, "blau": P.BLUE, "orange": P.ORANGE}[typ]
        z.s.line([(x + 2, y), (x + 20, y + 9)], fill=255, width=4)
        z.t.line([(x, y - 10), (x, y - 44)], fill=G.STAHL3, width=2)
        z.t.polygon([(x - 2, y - 40), (x + 2, y - 40), (x + 4, y - 14), (x, y - 11), (x - 4, y - 14)], fill=c, outline=(96, 88, 74))
        z.t.line([(x - 1, y - 38), (x - 2, y - 15)], fill=K.hell(c, 30)); z.t.line([(x + 1, y - 38), (x + 2, y - 15)], fill=K.dunkel(c, 0.8)); z.t.line([(x - 3, y - 24), (x + 3, y - 24)], fill=K.dunkel(c, 0.55))
        return
    z.s.ellipse([x - R * 0.5, y + 2, x + R * 1.1, y + R * 0.9 + 6], fill=255)
    spr, ax, ay = _schirm(var, int(R), typ, form, streifen)
    z.bild(spr, x - ax, y - 10 - ay, "top")


@baustein("heizpilz", r=(30, 60, 40, 30), text="Heizpilz", ebene="top", gruppe=GR)
def heizpilz(z, rng):
    x, y = z.x, z.y
    z.s.ellipse([x - 2, y - 3, x + 12, y + 4], fill=255); z.s.ellipse([x + 12, y + 4, x + 34, y + 14], fill=255); z.s.line([(x + 4, y + 1), (x + 20, y + 9)], fill=255, width=2)
    z.b.ellipse([x - 6, y - 3, x + 6, y + 3], fill=G.STAHL3, outline=INK)
    z.b.rectangle([x - 5, y - 14, x + 5, y - 1], fill=G.STAHL1, outline=INK); z.b.line([(x - 4, y - 13), (x - 4, y - 2)], fill=G.STAHL0); z.b.line([(x + 4, y - 13), (x + 4, y - 2)], fill=G.STAHL2)
    z.b.rectangle([x - 2, y - 10, x + 2, y - 4], outline=G.STAHL3)
    t = z.t
    t.line([(x, y - 14), (x, y - 36)], fill=G.STAHL2, width=2); t.line([(x - 1, y - 14), (x - 1, y - 36)], fill=G.STAHL0)
    t.rectangle([x - 3, y - 42, x + 3, y - 35], fill=G.EISEN2, outline=INK)
    for k in (-2, 0, 2): t.point((x + k, y - 39), fill=G.BLINK_O); t.point((x + k, y - 37), fill=(255, 220, 120))
    t.ellipse([x - 12, y - 50, x + 12, y - 41], fill=G.STAHL1, outline=INK); t.ellipse([x - 9, y - 49, x + 2, y - 45], fill=G.STAHL0); t.arc([x - 12, y - 50, x + 12, y - 41], 0, 120, fill=G.STAHL3)
    t.point((x, y - 46), fill=G.STAHL3)


@baustein("windlicht", r=24, text="Windlicht am Boden; typ einzel oder gruppe", gruppe=GR, feld=(0, 0), var={"typ": ("einzel", "gruppe")})
def windlicht(z, rng, typ="einzel"):
    for dx, dy, h in (((0, 0, 11),) if typ == "einzel" else ((-6, -2, 13), (1, 1, 9), (7, -1, 7))):
        x, y = z.x + dx, z.y + dy; d = z.b; w = 3 if h > 8 else 2
        z.s.ellipse([x - 1, y - 2, x + 8, y + 3], fill=255)
        d.rectangle([x - w, y - h, x + w, y], fill=G.LICHT1, outline=G.EISEN3); d.rectangle([x - w, y - 1, x + w, y], fill=G.EISEN3)
        d.rectangle([x - w, y - h - 1, x + w, y - h], fill=G.EISEN3); d.arc([x - 2, y - h - 5, x + 2, y - h], 180, 360, fill=G.EISEN2)
        d.rectangle([x - 1, y - 4, x, y - 2], fill=P.WH0); d.point((x, y - 5), fill=P.ORANGE); d.point((x - w + 1, y - h + 2), fill=G.LICHT0)


@baustein("kellnerstation", r=44, text="Kellnerstation: Anrichte mit Tellern, Besteck, Karten, Kasse", gruppe=GR)
def kellnerstation(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.polygon([(x - 12, y - 20), (x + 20, y - 20), (x + 20, y + 4), (x - 12, y + 4)], fill=255)
    d.rectangle([x - 15, y - 11, x + 15, y], fill=P.W2, outline=INK)
    for k in (-8, 0, 8): d.rectangle([x + k - 3, y - 9, x + k + 3, y - 2], outline=P.W3); d.point((x + k + 2, y - 6), fill=G.MESSING0)
    d.line([(x - 14, y - 10), (x + 14, y - 10)], fill=P.W1)
    d.rectangle([x - 15, y - 24, x + 15, y - 11], fill=P.W0, outline=INK); d.line([(x - 14, y - 12), (x + 14, y - 12)], fill=P.W1)
    for k in range(3): d.ellipse([x - 13, y - 21 - k, x - 7, y - 17 - k], fill=P.WH0, outline=(170, 166, 156))                                # Tellerstapel
    d.rectangle([x - 5, y - 22, x + 3, y - 15], fill=G.STAHL2, outline=G.STAHL3)                                                                # Besteckkasten
    for k in (-3, 0): d.line([(x + k, y - 21), (x + k, y - 16)], fill=G.STAHL3)
    for k in (-4, -1, 2): d.line([(x + k, y - 20), (x + k, y - 17)], fill=G.STAHL0)
    d.rectangle([x + 5, y - 22, x + 8, y - 17], fill=(160, 36, 40), outline=(90, 20, 24)); d.rectangle([x + 6, y - 20, x + 9, y - 15], fill=(176, 44, 46), outline=(90, 20, 24))  # Karten
    d.rectangle([x + 10, y - 23, x + 14, y - 18], fill=G.EISEN3, outline=INK); d.rectangle([x + 11, y - 22, x + 13, y - 20], fill=(150, 220, 170))     # Kasse
    for k in range(3): d.point((x + 11 + k, y - 14), fill=(170, 220, 236)); d.point((x - 11 + k * 2, y - 14), fill=(170, 220, 236))


ZEICHEN = ("fisch", "krug", "eis", "glas", "brot")


def _zeichen(d, x, y, art, col):
    """Kleines Zeichen (7 × 5) statt Schrift."""
    if art == "fisch":
        d.ellipse([x - 3, y - 1, x + 1, y + 1], fill=col); d.polygon([(x + 1, y), (x + 3, y - 2), (x + 3, y + 2)], fill=col)
    elif art == "krug":
        d.rectangle([x - 2, y - 2, x + 1, y + 2], fill=col); d.line([(x + 2, y - 1), (x + 3, y - 1)], fill=col); d.line([(x + 3, y - 1), (x + 3, y + 1)], fill=col); d.point((x + 2, y + 1), fill=col)
    elif art == "eis":
        d.ellipse([x - 2, y - 3, x + 2, y], fill=col); d.polygon([(x - 2, y), (x + 2, y), (x, y + 3)], fill=G.KORB1)
    elif art == "glas":
        d.polygon([(x - 3, y - 2), (x + 3, y - 2), (x, y + 1)], fill=col); d.line([(x, y + 1), (x, y + 2)], fill=col); d.line([(x - 1, y + 3), (x + 1, y + 3)], fill=col)
    else:
        d.ellipse([x - 3, y - 2, x + 3, y + 2], fill=G.KORB1); d.line([(x - 1, y - 1), (x - 1, y)], fill=G.KORB3); d.line([(x + 1, y - 1), (x + 1, y)], fill=G.KORB3)


@baustein("menuetafel", r=(30, 50, 34, 24), text="Menütafel; typ aufsteller (Kreidetafel), pult (Speisekarte auf Ständer), staffelei; zeichen " + ", ".join(ZEICHEN), gruppe=GR,
          var={"typ": ("aufsteller", "pult", "staffelei"), "zeichen": ZEICHEN})
def menuetafel(z, rng, typ="aufsteller", zeichen=None):
    x, y = z.x, z.y; d = z.b; zc = zeichen or ZEICHEN[int(rng.integers(0, len(ZEICHEN)))]
    kr = (G.KREIDE, (250, 226, 130), (250, 170, 190), (160, 220, 240))
    z.s.polygon([(x - 3, y), (x + 7, y), (x + 20, y + 8), (x + 8, y + 8)], fill=255)
    if typ == "pult":
        d.ellipse([x - 5, y - 2, x + 5, y + 2], fill=G.EISEN2, outline=INK); d.line([(x, y), (x, y - 18)], fill=G.EISEN1, width=2)
        d.polygon([(x - 8, y - 30), (x + 8, y - 30), (x + 9, y - 17), (x - 9, y - 17)], fill=P.W2, outline=INK); d.rectangle([x - 6, y - 28, x + 6, y - 19], fill=G.PAPIER0)
        _zeichen(d, x, y - 26, zc, (170, 40, 40))
        for k in (-23, -21): d.line([(x - 4, y + k), (x + 4, y + k)], fill=G.PAPIER2)
        d.line([(x - 8, y - 31), (x + 8, y - 31)], fill=G.LICHT1)
        return
    if typ == "staffelei":
        d.line([(x - 8, y), (x - 3, y - 30)], fill=P.W2, width=2); d.line([(x + 8, y), (x + 3, y - 30)], fill=P.W2, width=2); d.line([(x, y - 4), (x, y - 30)], fill=P.W3)
        d.rectangle([x - 10, y - 28, x + 10, y - 7], fill=G.TAFEL1, outline=P.W3); d.rectangle([x - 11, y - 7, x + 11, y - 6], fill=P.W1)
        _zeichen(d, x, y - 23, zc, kr[int(rng.integers(1, 4))])
        for i, k in enumerate((-18, -15, -12, -10)): d.line([(x - 7, y + k), (x - 7 + int(rng.integers(6, 14)), y + k)], fill=kr[i % 2 * int(rng.integers(0, 4))])
        return
    d.polygon([(x - 6, y - 21), (x + 6, y - 21), (x + 8, y), (x - 8, y)], fill=P.W1, outline=INK)
    d.polygon([(x - 5, y - 19), (x + 5, y - 19), (x + 6, y - 3), (x - 6, y - 3)], fill=G.TAFEL1); d.line([(x - 4, y - 18), (x - 5, y - 4)], fill=G.TAFEL0)
    _zeichen(d, x, y - 15, zc, kr[int(rng.integers(1, 4))])
    for i, k in enumerate((-10, -8, -6)): d.line([(x - 4, y + k), (x - 4 + int(rng.integers(4, 9)), y + k)], fill=kr[0] if i else kr[1])
    d.rectangle([x - 8, y, x - 6, y + 1], fill=P.W3); d.rectangle([x + 6, y, x + 8, y + 1], fill=P.W3); d.line([(x - 5, y - 21), (x + 5, y - 21)], fill=P.W0)


@baustein("pflanzkuebel", r=lambda w: K.ARTEN["blumenkuebel"]["r"](w), text="Pflanzkasten als Abgrenzung der Terrasse (wie blumenkuebel, Vorgabe Hecke im Holzkasten)", gruppe=GR, feld=(2, 1),
          var={"richtung": (90,), "pflanze": ("lavendel", "bambus")})
def pflanzkuebel(z, rng, laenge=44, richtung=0, material="holz", pflanze="hecke"):
    K.ARTEN["blumenkuebel"]["fn"](z, rng, laenge=laenge, richtung=richtung, material=material, pflanze=pflanze)


@baustein("podest", r=lambda w: (int(w.get("w", 128)) // 2 + 8, int(w.get("h", 96)) + 8, int(w.get("w", 128)) // 2 + 12, 12), text="Holzpodest w × h Pixel, Bodenpunkt = Mitte der Vorderkante; bleibt begehbar",
          gruppe=GR, feld=(4, 3), frei=True, var={"holz": ("hell", "grau")})
def podest(z, rng, w=128, h=96, holz="dunkel"):
    x, y = z.x, z.y; d = z.b; x0, x1, y0, y1 = x - int(w) // 2, x + int(w) // 2, y - int(h), y - 5
    F = {"dunkel": (P.W0, P.W1, P.W2, P.W3), "hell": ((226, 196, 150), (208, 174, 126), (176, 140, 96), (128, 98, 64)), "grau": ((190, 184, 172), (166, 160, 148), (136, 130, 120), (98, 92, 84))}[holz]
    z.s.polygon([(x1, y0 + 5), (x1 + 5, y0 + 9), (x1 + 5, y + 4), (x0 + 5, y + 4), (x0, y)], fill=255)
    d.rectangle([x0, y1, x1, y], fill=F[2], outline=INK); d.line([(x0 + 1, y - 1), (x1 - 1, y - 1)], fill=F[3])
    for k in range(x0 + 12, x1, 24): d.line([(k, y1 + 1), (k, y - 1)], fill=F[3])
    d.rectangle([x0, y0, x1, y1], fill=F[1], outline=INK)
    sd = int(rng.integers(0, 999))
    for k in range(y0 + 1, y1, 5):
        d.line([(x0 + 1, k), (x1 - 1, k)], fill=F[0]); d.line([(x0 + 1, k + 4), (x1 - 1, k + 4)], fill=F[2])
        for j in range(x0 + 6, x1 - 4, 9):
            hh = float(N.hash2(j, k, sd))
            if hh < 0.2: d.line([(j, k + 1), (j, k + 3)], fill=F[2])
            elif hh > 0.86: d.line([(j, k + 2), (j + 5, k + 2)], fill=F[0])
