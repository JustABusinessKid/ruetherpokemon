"""Stadtmöbel für k_gruen.py: Laternen, Bänke, Brunnen, Müll, Poller, Schilder, Fahnen und alles, was über Gassen gespannt ist.
Hohe Teile (Mast, Kopf, Tafel) liegen in top, der Fuß in base: Figuren gehen dahinter durch."""
import math
import numpy as np
import k_gruen_kern as K
from k_gruen_kern import N, P, G, INK, baustein

GR = "Stadtmöbel"


def _kopf(d, cx, cy, an=True):
    """Kopf einer alten Laterne, cy = Unterkante: Glas, Dach, Spitze."""
    d.polygon([(cx - 4, cy - 9), (cx + 4, cy - 9), (cx + 2, cy), (cx - 2, cy)], fill=G.LICHT1, outline=G.EISEN3)
    d.line([(cx - 2, cy - 8), (cx - 1, cy - 2)], fill=G.LICHT0); d.line([(cx + 1, cy - 8), (cx + 1, cy - 2)], fill=G.LICHT2)
    d.line([(cx, cy - 8), (cx, cy - 1)], fill=G.EISEN2)
    d.polygon([(cx - 6, cy - 9), (cx + 6, cy - 9), (cx + 2, cy - 13), (cx - 2, cy - 13)], fill=G.EISEN2, outline=G.EISEN3)
    d.line([(cx - 4, cy - 10), (cx - 1, cy - 12)], fill=G.EISEN0)
    d.rectangle([cx - 1, cy - 16, cx, cy - 13], fill=G.EISEN3); d.rectangle([cx - 2, cy, cx + 2, cy + 1], fill=G.EISEN3)


def _mast(z, x, y, h, col=(G.EISEN0, G.EISEN2, G.EISEN3), fuss=True):
    z.s.line([(x, y), (x + h * 0.5, y + h * 0.25)], fill=255, width=2)
    if fuss:
        z.b.ellipse([x - 5, y - 2, x + 5, y + 2], fill=col[1], outline=INK)
        z.b.rectangle([x - 3, y - 8, x + 3, y - 1], fill=col[1], outline=INK); z.b.line([(x - 2, y - 7), (x - 2, y - 2)], fill=col[0])
    z.t.line([(x, y - 8), (x, y - h)], fill=col[1], width=2); z.t.line([(x - 1, y - 8), (x - 1, y - h)], fill=col[0])
    z.t.line([(x + 1, y - 8), (x + 1, y - h)], fill=col[2])


@baustein("laterne", r=(40, 90, 50, 34), text="Laterne; typ mast, doppel, wand (an der Fassade, seite −1/1), modern, kugel; hoehe Pixel", ebene="top", gruppe=GR,
          var={"typ": ("mast", "doppel", "wand", "modern", "kugel")})
def laterne(z, rng, typ="mast", seite=1, hoehe=None):
    x, y = z.x, z.y
    if typ == "wand":                                   # Arm aus der Wand, Kopf hängt darunter
        ex = x + seite * 11
        z.s.ellipse([ex - 2, y + 12, ex + 12, y + 22], fill=255)
        z.t.rectangle([x - 1, y - 6, x + 1, y + 6], fill=G.EISEN2, outline=G.EISEN3)
        z.t.line([(x, y - 3), (ex, y - 3)], fill=G.EISEN3, width=2); z.t.line([(x, y + 5), (x + seite * 7, y - 2)], fill=G.EISEN2)
        z.t.arc([min(x, ex) + 2, y - 10, max(x, ex) - 1, y - 2], 180, 360, fill=G.EISEN2)
        z.t.line([(ex, y - 2), (ex, y + 1)], fill=G.EISEN3)
        _kopf(z.t, ex, y + 16)
        return
    h = hoehe or {"mast": 48, "doppel": 54, "modern": 60, "kugel": 36}[typ]
    if typ == "modern":
        _mast(z, x, y, h, (G.STAHL1, G.STAHL2, G.STAHL3))
        z.t.polygon([(x - 1, y - h - 3), (x + seite * 14, y - h - 5), (x + seite * 14, y - h - 2), (x - 1, y - h)], fill=G.STAHL2, outline=G.STAHL3)
        z.t.line([(x + seite * 4, y - h - 1), (x + seite * 13, y - h - 2)], fill=G.LICHT0)
        z.s.ellipse([x + h * 0.5 - 3, y + h * 0.25 - 3, x + h * 0.5 + 12, y + h * 0.25 + 3], fill=255)
        return
    _mast(z, x, y, h)
    z.t.rectangle([x - 2, y - h * 0.4 - 1, x + 2, y - h * 0.4], fill=G.EISEN3); z.t.rectangle([x - 2, y - h + 2, x + 2, y - h + 3], fill=G.EISEN3)
    z.s.ellipse([x + h * 0.5 - 5, y + h * 0.25 - 5, x + h * 0.5 + 8, y + h * 0.25 + 3], fill=255)
    if typ == "kugel":
        z.t.ellipse([x - 6, y - h - 11, x + 6, y - h + 1], fill=G.LICHT0, outline=G.EISEN2)
        z.t.ellipse([x - 4, y - h - 9, x, y - h - 5], fill=(255, 255, 255)); z.t.arc([x - 6, y - h - 11, x + 6, y - h + 1], 10, 100, fill=G.LICHT2)
    elif typ == "doppel":
        z.t.line([(x - 10, y - h + 6), (x + 10, y - h + 6)], fill=G.EISEN3, width=2)
        for s in (-1, 1):
            z.t.arc([x + s * 5 - 5, y - h + 6, x + s * 5 + 5, y - h + 14], 0, 180, fill=G.EISEN2)
            _kopf(z.t, x + s * 10, y - h + 6)
        z.t.rectangle([x - 1, y - h - 4, x, y - h], fill=G.EISEN3)
    else:
        _kopf(z.t, x, y - h)


@baustein("bank", r=40, text="Bank; typ holz, stein, eisen; richtung 0 = Lehne oben, 90 = Lehne links, 180 = Lehne unten, 270 = Lehne rechts", gruppe=GR,
          var={"typ": ("holz", "stein", "eisen"), "richtung": (90, 180, 270)})
def bank(z, rng, typ="holz", richtung=0):
    x, y = z.x, z.y; d = z.b
    L = (P.W0, P.W1, P.W2, P.W3) if typ == "holz" else (G.STEIN0, G.STEIN1, G.STEIN3, G.STEIN4) if typ == "stein" else (G.GUSS0, G.GUSS1, G.GUSS2, G.EISEN3)
    if richtung in (0, 180):
        z.s.polygon([(x - 13, y - 6), (x + 18, y - 6), (x + 18, y + 4), (x - 13, y + 4)], fill=255)
        d.rectangle([x - 15, y - 10, x + 15, y - 1], fill=L[1], outline=INK)
        if typ == "stein":
            d.rectangle([x - 14, y - 9, x + 14, y - 5], fill=L[0]); d.line([(x - 14, y - 3), (x + 14, y - 3)], fill=L[2])
            d.rectangle([x - 12, y - 1, x - 8, y + 2], fill=L[2], outline=INK); d.rectangle([x + 8, y - 1, x + 12, y + 2], fill=L[2], outline=INK)
            return
        for k, col in ((-9, L[0]), (-6, L[1]), (-3, L[0])):
            d.line([(x - 14, y + k), (x + 14, y + k)], fill=col); d.line([(x - 14, y + k + 1), (x + 14, y + k + 1)], fill=col); d.line([(x - 14, y + k + 2), (x + 14, y + k + 2)], fill=L[2])
        for s in (-1, 1):
            d.rectangle([x + s * 14 - 1, y - 10, x + s * 14 + 1, y - 1], fill=G.EISEN2); d.rectangle([x + s * 12 - 1, y, x + s * 12 + 1, y + 2], fill=G.EISEN3)
        if richtung == 0:
            d.rectangle([x - 15, y - 15, x + 15, y - 10], fill=L[2], outline=INK); d.line([(x - 14, y - 14), (x + 14, y - 14)], fill=L[0]); d.line([(x - 14, y - 12), (x + 14, y - 12)], fill=L[1])
        else:
            d.rectangle([x - 15, y - 6, x + 15, y + 1], fill=L[2], outline=INK); d.line([(x - 14, y - 5), (x + 14, y - 5)], fill=L[1]); d.line([(x - 14, y - 2), (x + 14, y - 2)], fill=L[3])
        return
    z.s.polygon([(x - 3, y - 12), (x + 9, y - 12), (x + 9, y + 18), (x - 3, y + 18)], fill=255)
    d.rectangle([x - 5, y - 15, x + 5, y + 13], fill=L[1], outline=INK)
    d.rectangle([x - 5, y + 13, x + 5, y + 16], fill=L[2], outline=INK)
    if typ == "stein": d.rectangle([x - 4, y - 14, x, y + 12], fill=L[0])
    else:
        for k, col in ((-4, L[0]), (-1, L[1]), (2, L[0])):
            d.line([(x + k, y - 14), (x + k, y + 12)], fill=col); d.line([(x + k + 1, y - 14), (x + k + 1, y + 12)], fill=col); d.line([(x + k + 2, y - 14), (x + k + 2, y + 12)], fill=L[2])
        d.rectangle([x - 5, y - 15, x + 5, y - 14], fill=G.EISEN2); d.rectangle([x - 5, y + 12, x + 5, y + 13], fill=G.EISEN2)
        s = -1 if richtung == 90 else 1
        d.rectangle([x + s * 5 - 1, y - 19, x + s * 5 + 1, y + 13], fill=L[2], outline=INK); d.line([(x + s * 5, y - 18), (x + s * 5, y + 12)], fill=L[0] if s < 0 else L[3])


def _wasser(d, bx, rng, n=5):
    d.ellipse(bx, fill=P.O3, outline=P.O4)
    w, h = bx[2] - bx[0], bx[3] - bx[1]
    d.ellipse([bx[0] + w * 0.12, bx[1] + h * 0.1, bx[2] - w * 0.3, bx[3] - h * 0.35], fill=P.O2)
    for _ in range(n):
        cx, cy = bx[0] + w * rng.uniform(0.25, 0.75), bx[1] + h * rng.uniform(0.25, 0.75)
        d.arc([cx - 5, cy - 2, cx + 5, cy + 2], 180, 340, fill=P.O1); d.point((cx + rng.integers(-3, 4), cy - 1), fill=P.O0)


@baustein("brunnen", r=(60, 70, 70, 50), text="Brunnen; typ rund, achteck (R Pixel), wand (an der Mauer), trink (Trinkbrunnen aus Gusseisen)", gruppe=GR, feld=(2, 2),
          var={"typ": ("rund", "achteck", "wand", "trink")})
def brunnen(z, rng, typ="rund", R=30):
    x, y = z.x, z.y; d = z.b; S = (G.STEIN0, G.STEIN1, G.STEIN2, G.STEIN3, G.STEIN4)
    if typ == "trink":
        z.s.ellipse([x - 3, y - 3, x + 14, y + 4], fill=255)
        d.ellipse([x - 7, y - 3, x + 7, y + 3], fill=G.EISEN2, outline=INK); d.line([(x - 4, y), (x + 4, y)], fill=G.EISEN3); d.line([(x - 3, y - 1), (x + 3, y - 1)], fill=G.EISEN1)
        d.rectangle([x - 3, y - 16, x + 3, y - 1], fill=G.GUSS1, outline=INK); d.line([(x - 2, y - 15), (x - 2, y - 2)], fill=G.GUSS0)
        d.rectangle([x - 4, y - 19, x + 4, y - 16], fill=G.GUSS2, outline=INK); d.rectangle([x - 1, y - 21, x + 1, y - 19], fill=G.GUSS2)
        d.rectangle([x + 3, y - 12, x + 6, y - 11], fill=G.MESSING0); d.point((x + 6, y - 10), fill=G.MESSING1); d.line([(x + 6, y - 9), (x + 6, y - 5)], fill=P.O1)
        d.rectangle([x - 2, y - 9, x + 2, y - 8], fill=G.GUSS2)
        return
    if typ == "wand":
        z.s.ellipse([x - 12, y - 6, x + 22, y + 8], fill=255)
        d.polygon([(x - 11, y - 4), (x - 11, y - 30), (x - 6, y - 38), (x + 6, y - 38), (x + 11, y - 30), (x + 11, y - 4)], fill=S[1], outline=INK)
        d.line([(x - 10, y - 29), (x - 10, y - 5)], fill=S[0]); d.line([(x - 6, y - 37), (x + 5, y - 37)], fill=S[0]); d.line([(x + 10, y - 29), (x + 10, y - 5)], fill=S[3])
        d.rectangle([x - 7, y - 30, x + 7, y - 14], outline=S[3]); d.ellipse([x - 3, y - 26, x + 3, y - 20], fill=G.MESSING1, outline=G.EISEN3); d.point((x - 1, y - 24), fill=G.MESSING0)
        d.line([(x, y - 19), (x, y - 8)], fill=P.O0); d.line([(x + 1, y - 17), (x + 1, y - 9)], fill=P.O1)
        d.pieslice([x - 16, y - 16, x + 16, y + 6], 0, 180, fill=S[3], outline=INK)
        d.ellipse([x - 16, y - 10, x + 16, y], fill=S[1], outline=INK); _wasser(d, [x - 13, y - 9, x + 13, y - 2], rng, 2)
        d.arc([x - 16, y - 10, x + 16, y], 150, 260, fill=S[0])
        return
    Q = 0.86                                            # leichte Schrägsicht
    form = (lambda r, dy=0: d.ellipse([x - r, y - r * Q + dy, x + r, y + r * Q + dy], fill=None)) if typ == "rund" else None

    def ring(r, dy, **k):
        if typ == "rund": d.ellipse([x - r, y - r * Q + dy, x + r, y + r * Q + dy], **k)
        else: d.polygon([(x + math.cos(a) * r * 1.04, y + dy + math.sin(a) * r * Q * 1.04) for a in (math.pi / 8 + i * math.pi / 4 for i in range(8))], **k)
    z.s.ellipse([x - R * 0.6, y - R * 0.5, x + R * 1.3, y + R * 1.05], fill=255)
    ring(R + 7, 3, fill=S[2], outline=S[4]); ring(R + 7, 1, fill=S[1], outline=S[3])        # Stufe
    ring(R, 5, fill=S[3], outline=INK); ring(R, 0, fill=S[1], outline=INK)                  # Beckenwand, Rand
    if typ == "rund":
        d.arc([x - R + 1, y - R * Q + 1, x + R - 1, y + R * Q - 1], 150, 280, fill=S[0]); d.arc([x - R + 1, y - R * Q + 1, x + R - 1, y + R * Q - 1], -20, 100, fill=S[2])
    r2 = R - 5
    if typ == "rund": _wasser(d, [x - r2, y - r2 * Q, x + r2, y + r2 * Q], rng, 7); d.ellipse([x - r2, y - r2 * Q, x + r2, y + r2 * Q], outline=INK)
    else:
        ring(r2, 0, fill=P.O3, outline=INK); ring(r2 * 0.7, -2, fill=P.O2)
        for _ in range(6):
            cx, cy = x + rng.uniform(-r2 * 0.6, r2 * 0.6), y + rng.uniform(-r2 * 0.5, r2 * 0.5); d.arc([cx - 5, cy - 2, cx + 5, cy + 2], 180, 340, fill=P.O1)
    d.ellipse([x - 7, y - 3, x + 7, y + 4], fill=S[3], outline=INK)                         # Säule mit Schale
    d.rectangle([x - 3, y - 20, x + 3, y + 1], fill=S[1], outline=INK); d.line([(x - 2, y - 19), (x - 2, y)], fill=S[0]); d.line([(x + 2, y - 19), (x + 2, y)], fill=S[3])
    d.rectangle([x - 4, y - 11, x + 4, y - 10], fill=S[3])
    d.ellipse([x - 12, y - 27, x + 12, y - 17], fill=S[3], outline=INK); d.ellipse([x - 12, y - 29, x + 12, y - 20], fill=S[1], outline=INK)
    d.ellipse([x - 9, y - 27, x + 9, y - 22], fill=P.O2); d.arc([x - 9, y - 27, x + 9, y - 22], 180, 320, fill=P.O0)
    d.rectangle([x - 1, y - 34, x + 1, y - 25], fill=S[2], outline=S[4]); d.line([(x, y - 39), (x, y - 35)], fill=P.O0); d.point((x - 1, y - 37), fill=P.O1); d.point((x + 1, y - 36), fill=P.O1)
    for s in (-1, 1):                                   # Wasser fällt von der Schale ins Becken
        for k in range(0, 14, 3): d.line([(x + s * 11, y - 20 + k), (x + s * 11, y - 19 + k)], fill=P.O0)
        d.arc([x + s * 11 - 5, y - 6, x + s * 11 + 5, y - 1], 0, 360, fill=P.O0)


@baustein("muelleimer", r=30, text="Mülleimer; typ pfosten, korb, trenn (drei Farben)", gruppe=GR, var={"typ": ("pfosten", "korb", "trenn")})
def muelleimer(z, rng, typ="pfosten"):
    x, y = z.x, z.y; d = z.b
    z.s.ellipse([x - 2, y - 3, x + 12, y + 3], fill=255)
    if typ == "trenn":
        z.s.ellipse([x - 8, y - 3, x + 20, y + 3], fill=255)
        for i, col in enumerate(((240, 200, 60), G.BLAU1, G.MUELL1)):
            bx = x - 10 + i * 8
            d.rectangle([bx - 3, y - 13, bx + 4, y], fill=col, outline=INK); d.line([(bx - 2, y - 12), (bx - 2, y - 1)], fill=K.hell(col, 40))
            d.rectangle([bx - 3, y - 16, bx + 4, y - 13], fill=G.EISEN2, outline=INK); d.rectangle([bx - 1, y - 11, bx + 2, y - 10], fill=G.EISEN3)
        return
    if typ == "korb":
        d.rectangle([x - 4, y - 11, x + 4, y], fill=G.EISEN1, outline=INK)
        for k in range(-3, 4, 2): d.line([(x + k, y - 10), (x + k, y - 1)], fill=G.EISEN3)
        d.line([(x - 3, y - 6), (x + 3, y - 6)], fill=G.EISEN0); d.ellipse([x - 5, y - 14, x + 5, y - 9], fill=G.EISEN3, outline=INK); d.ellipse([x - 3, y - 13, x + 3, y - 11], fill=(20, 22, 24))
        return
    d.rectangle([x - 1, y - 5, x + 1, y], fill=G.EISEN3)
    d.rectangle([x - 4, y - 15, x + 4, y - 4], fill=G.GUSS1, outline=INK); d.line([(x - 3, y - 14), (x - 3, y - 5)], fill=G.GUSS0); d.line([(x + 3, y - 13), (x + 3, y - 5)], fill=G.GUSS2)
    d.rectangle([x - 5, y - 17, x + 5, y - 15], fill=G.GUSS2, outline=INK); d.rectangle([x - 2, y - 12, x + 2, y - 11], fill=G.EISEN3); d.line([(x - 3, y - 8), (x + 3, y - 8)], fill=G.MESSING1)


CONT = {"gruen": (G.MUELL0, G.MUELL1, G.MUELL2), "gelb": ((250, 216, 90), (232, 184, 44), (176, 132, 24)), "blau": (G.BLAU0, G.BLAU1, G.BLAU2), "grau": (G.STAHL2, G.STAHL3, G.EISEN2),
        "braun": ((176, 130, 90), (140, 98, 62), (98, 66, 40))}


@baustein("container", r=44, text="Müllcontainer auf Rollen; typ gruen, gelb, blau, grau, braun, iglu (Glas); offen=True mit Säcken", gruppe=GR,
          var={"typ": ("gruen", "gelb", "blau", "grau", "braun", "iglu"), "offen": (True,)})
def container(z, rng, typ="gruen", offen=False):
    x, y = z.x, z.y; d = z.b
    if typ == "iglu":
        z.s.ellipse([x - 8, y - 9, x + 21, y + 6], fill=255)
        d.ellipse([x - 13, y - 5, x + 13, y + 3], fill=G.EISEN2, outline=INK)
        d.ellipse([x - 13, y - 27, x + 13, y], fill=G.MUELL1, outline=INK); d.ellipse([x - 10, y - 25, x + 3, y - 10], fill=G.MUELL0); d.arc([x - 13, y - 27, x + 13, y], -10, 90, fill=G.MUELL2)
        d.ellipse([x - 5, y - 15, x + 3, y - 8], fill=G.EISEN3, outline=INK); d.ellipse([x - 3, y - 13, x + 1, y - 10], fill=(16, 18, 20))
        d.rectangle([x - 1, y - 30, x + 1, y - 27], fill=G.EISEN2, outline=INK)
        return
    F = CONT[typ]
    z.s.polygon([(x - 9, y - 16), (x + 17, y - 16), (x + 17, y + 4), (x - 9, y + 4)], fill=255)
    d.rectangle([x - 11, y - 12, x + 11, y - 1], fill=F[1], outline=INK)                       # Vorderwand
    for k in (-6, 0, 6): d.line([(x + k, y - 10), (x + k, y - 2)], fill=F[2])
    d.line([(x - 10, y - 11), (x - 10, y - 2)], fill=F[0]); d.line([(x - 8, y - 9), (x + 8, y - 9)], fill=G.EISEN3)
    for s in (-1, 1): d.rectangle([x + s * 9 - 1, y - 1, x + s * 9 + 1, y + 2], fill=G.REIFEN)
    if offen:
        d.polygon([(x - 11, y - 12), (x + 11, y - 12), (x + 10, y - 22), (x - 10, y - 22)], fill=(30, 32, 34), outline=INK)
        for bx, col in ((-5, (40, 42, 46)), (3, (232, 232, 226)), (-1, (60, 110, 190))): d.ellipse([x + bx - 4, y - 21, x + bx + 4, y - 14], fill=col, outline=INK)
        d.polygon([(x - 10, y - 22), (x + 10, y - 22), (x + 12, y - 30), (x - 12, y - 30)], fill=F[2], outline=INK); d.line([(x - 9, y - 28), (x + 9, y - 28)], fill=F[1])
    else:
        d.polygon([(x - 12, y - 12), (x + 12, y - 12), (x + 10, y - 24), (x - 10, y - 24)], fill=F[0], outline=INK)        # Deckel
        d.line([(x - 9, y - 22), (x + 8, y - 22)], fill=K.hell(F[0], 30)); d.line([(x - 10, y - 14), (x + 10, y - 14)], fill=F[1]); d.rectangle([x - 4, y - 14, x + 4, y - 13], fill=G.EISEN3)


@baustein("poller", r=24, text="Poller; typ eisen, stein, kugel, klapp (rot-weiß)", gruppe=GR, var={"typ": ("eisen", "stein", "kugel", "klapp")})
def poller(z, rng, typ="eisen"):
    x, y = z.x, z.y; d = z.b
    z.s.ellipse([x - 2, y - 3, x + 10, y + 3], fill=255)
    if typ == "eisen":
        d.rectangle([x - 2, y - 11, x + 2, y], fill=G.EISEN2, outline=INK); d.line([(x - 1, y - 10), (x - 1, y - 1)], fill=G.EISEN0)
        d.ellipse([x - 3, y - 15, x + 3, y - 10], fill=G.EISEN2, outline=INK); d.point((x - 1, y - 13), fill=G.EISEN0); d.line([(x - 2, y - 7), (x + 2, y - 7)], fill=G.EISEN3)
    elif typ == "stein":
        d.rectangle([x - 4, y - 8, x + 4, y], fill=G.STEIN1, outline=INK); d.ellipse([x - 4, y - 12, x + 4, y - 5], fill=G.STEIN1, outline=INK)
        d.rectangle([x - 3, y - 8, x + 3, y - 6], fill=G.STEIN1); d.line([(x - 2, y - 10), (x - 2, y - 1)], fill=G.STEIN0); d.line([(x + 3, y - 8), (x + 3, y - 1)], fill=G.STEIN3)
    elif typ == "kugel":
        d.ellipse([x - 6, y - 12, x + 6, y], fill=G.STEIN1, outline=INK); d.ellipse([x - 4, y - 10, x, y - 6], fill=G.STEIN0); d.arc([x - 6, y - 12, x + 6, y], 0, 110, fill=G.STEIN3)
    else:
        d.rectangle([x - 2, y - 14, x + 2, y], fill=P.WH0, outline=INK)
        for k in (-12, -6): d.rectangle([x - 1, y + k, x + 1, y + k + 2], fill=P.RED)
        d.ellipse([x - 4, y - 2, x + 4, y + 2], outline=INK)


@baustein("kettenpfosten", r=lambda w: K.spann(w.get("zu", (108, 0)), 22), text="Pfosten mit Kette von (x, y) nach `nach`, Pfosten alle abstand Pixel", gruppe=GR, feld=(0, 0),
          bsp={"zu": (108, 0)}, var={"typ": ("eisen", "stein")})
def kettenpfosten(z, rng, zu=(108, 0), abstand=36, typ="eisen"):
    x, y = z.x, z.y; L = math.hypot(*zu); n = max(1, round(L / abstand))
    ps = [(x + zu[0] * i / n, y + zu[1] * i / n) for i in range(n + 1)]
    for a, b in zip(ps, ps[1:]):
        for i, (cx, cy) in enumerate(K.haenge((a[0], a[1] - 9), (b[0], b[1] - 9), 4, max(4, int(abstand / 2)))):
            z.s.point((cx + 4, cy + 11), fill=255); z.b.point((cx, cy), fill=G.EISEN3 if i % 2 else G.EISEN1)
    for px, py in sorted(ps, key=lambda p: p[1]): z.auf("poller", px - x, py - y, rng, typ=typ)


@baustein("wegweiser", r=(40, 80, 50, 30), text="Wegweiser mit Pfeiltafeln (Zeichen statt Schrift); n Tafeln", ebene="top", gruppe=GR, var={"n": (2, 4)})
def wegweiser(z, rng, n=3, hoehe=50):
    x, y = z.x, z.y; K_ = [(P.WH0, INK), ((150, 92, 52), P.WH0), (G.BLAU1, P.WH0), ((60, 120, 80), P.WH0), (P.YELLOW, INK)]
    _mast_k(z, x, y, hoehe)
    for i in range(n):
        col, ink = K_[int(rng.integers(0, len(K_)))]; s = 1 if (i + int(rng.integers(0, 2))) % 2 else -1; ty = y - hoehe + 2 + i * 8; l0 = int(rng.integers(14, 21))
        z.t.polygon([(x - s * 2, ty), (x + s * l0, ty), (x + s * (l0 + 4), ty + 3), (x + s * l0, ty + 6), (x - s * 2, ty + 6)], fill=col, outline=INK)
        for k in range(3, l0 - 2, 3): z.t.point((x + s * k, ty + 3), fill=ink)
        z.t.rectangle([x + s * 1 - 1, ty + 2, x + s * 1 + 1, ty + 4], fill=ink)
    z.t.ellipse([x - 2, y - hoehe - 4, x + 2, y - hoehe], fill=G.EISEN2, outline=INK)


def _mast_k(z, x, y, h, col=(G.EISEN0, G.EISEN2, G.EISEN3)):
    z.s.line([(x, y), (x + h * 0.5, y + h * 0.25)], fill=255, width=2)
    z.b.ellipse([x - 3, y - 2, x + 3, y + 2], fill=col[1], outline=INK)
    z.t.line([(x, y - 3), (x, y - h)], fill=col[1], width=2); z.t.line([(x - 1, y - 3), (x - 1, y - h)], fill=col[0])


@baustein("stadtplan", r=(40, 60, 50, 30), text="Stadtplan-Tafel auf zwei Beinen", ebene="top", gruppe=GR)
def stadtplan(z, rng):
    x, y = z.x, z.y
    z.s.polygon([(x - 13, y), (x + 15, y), (x + 34, y + 12), (x + 6, y + 12)], fill=255)
    for s in (-1, 1): z.b.rectangle([x + s * 12 - 1, y - 12, x + s * 12 + 1, y], fill=G.EISEN2, outline=INK)
    t = z.t
    t.rectangle([x - 16, y - 40, x + 16, y - 11], fill=G.EISEN2, outline=INK); t.rectangle([x - 14, y - 33, x + 14, y - 13], fill=G.PAPIER0)
    t.rectangle([x - 14, y - 38, x + 14, y - 35], fill=G.BLAU2)
    for k in range(-11, 6, 3): t.point((x + k, y - 37), fill=P.WH0)
    t.rectangle([x - 14, y - 18, x + 14, y - 13], fill=P.M2); t.line([(x - 14, y - 18), (x + 14, y - 18)], fill=G.STEIN3)                 # Hafen unten
    t.polygon([(x - 4, y - 31), (x + 8, y - 32), (x + 11, y - 26), (x + 6, y - 21), (x - 6, y - 22), (x - 8, y - 27)], fill=G.STEIN1, outline=G.STEIN4)   # Mauerring
    for bx, by in ((-11, -31), (-12, -24), (-9, -21), (10, -21), (11, -30)): t.rectangle([x + bx, y + by, x + bx + 2, y + by + 1], fill=G.TON0)
    t.line([(x - 3, y - 29), (x + 5, y - 24)], fill=P.WH0); t.line([(x + 1, y - 31), (x - 2, y - 23)], fill=P.WH0)
    t.rectangle([x - 1, y - 21, x, y - 20], fill=P.RED)
    t.line([(x - 15, y - 39), (x + 15, y - 39)], fill=G.EISEN0)


@baustein("briefkasten", r=30, text="Briefkasten, gelbe Säule", gruppe=GR)
def briefkasten(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.ellipse([x - 3, y - 4, x + 15, y + 4], fill=255)
    d.ellipse([x - 7, y - 3, x + 7, y + 2], fill=G.POST2, outline=INK)
    d.rectangle([x - 6, y - 19, x + 6, y - 1], fill=G.POST0, outline=INK); d.rectangle([x - 5, y - 18, x - 3, y - 2], fill=(255, 232, 120)); d.rectangle([x + 3, y - 18, x + 5, y - 2], fill=G.POST1)
    d.pieslice([x - 7, y - 26, x + 7, y - 14], 180, 360, fill=G.POST1, outline=INK); d.line([(x - 7, y - 20), (x + 7, y - 20)], fill=INK); d.arc([x - 5, y - 25, x + 3, y - 17], 190, 270, fill=(255, 232, 120))
    d.rectangle([x - 4, y - 16, x + 4, y - 15], fill=G.EISEN3); d.rectangle([x - 3, y - 12, x + 3, y - 8], fill=P.WH0, outline=G.POST2); d.line([(x - 2, y - 10), (x + 2, y - 10)], fill=G.EISEN1)
    d.line([(x - 5, y - 5), (x + 5, y - 5)], fill=G.POST2)


@baustein("telefonzelle", r=(30, 60, 40, 30), text="Öffentliches Telefon unter einer Haube", ebene="top", gruppe=GR)
def telefonzelle(z, rng):
    x, y = z.x, z.y
    z.s.polygon([(x - 4, y), (x + 8, y), (x + 28, y + 12), (x + 12, y + 12)], fill=255)
    z.b.ellipse([x - 7, y - 3, x + 7, y + 3], fill=G.EISEN2, outline=INK); z.b.rectangle([x - 2, y - 16, x + 2, y - 1], fill=G.STAHL3, outline=INK)
    t = z.t
    t.rectangle([x - 2, y - 30, x + 2, y - 15], fill=G.STAHL3, outline=INK)
    t.polygon([(x - 10, y - 18), (x - 10, y - 38), (x - 6, y - 43), (x + 6, y - 43), (x + 10, y - 38), (x + 10, y - 18)], fill=G.STAHL1, outline=INK)
    t.polygon([(x - 9, y - 38), (x - 6, y - 42), (x + 6, y - 42), (x + 9, y - 38)], fill=G.BLAU1); t.line([(x - 9, y - 37), (x - 9, y - 19)], fill=G.STAHL0)
    t.rectangle([x - 7, y - 36, x + 7, y - 20], fill=G.EISEN2, outline=G.EISEN3); t.rectangle([x - 5, y - 34, x - 2, y - 23], fill=(24, 26, 30)); t.point((x - 4, y - 33), fill=G.EISEN0)
    t.rectangle([x, y - 34, x + 5, y - 30], fill=(170, 214, 170))
    for i in range(3):
        for j in range(3): t.point((x + 1 + i * 2, y - 28 + j * 2), fill=G.STAHL0)
    t.line([(x - 9, y - 18), (x + 9, y - 18)], fill=G.STAHL3)


@baustein("fahrradstaender", r=lambda w: (20, 40, int(w.get("n", 4)) * 14 + 30, 24), text="Anlehnbügel in einer Reihe nach rechts, n Bügel, raeder = so viele Räder lehnen daran", gruppe=GR,
          feld=(2, 1), var={"raeder": (0, 3)})
def fahrradstaender(z, rng, n=4, raeder=2):
    x, y = z.x, z.y
    frei = list(range(n)); rng.shuffle(frei); mit = set(frei[:raeder])
    for i in range(n):
        hx = x + i * 14
        z.s.line([(hx + 2, y + 1), (hx + 12, y + 3)], fill=255, width=2)
        z.b.arc([hx - 5, y - 13, hx + 5, y - 3], 180, 360, fill=G.EISEN2, width=2); z.b.line([(hx - 5, y - 8), (hx - 5, y)], fill=G.EISEN2, width=2); z.b.line([(hx + 4, y - 8), (hx + 4, y)], fill=G.EISEN3, width=2)
        z.b.arc([hx - 5, y - 13, hx + 5, y - 3], 200, 290, fill=G.EISEN0)
    if "fahrrad" in K.ARTEN:
        for i in sorted(mit): z.auf("fahrrad", i * 14 + 2, 3, rng, richtung=(0, 180)[int(rng.integers(0, 2))])


@baustein("uhr", r=(30, 80, 40, 30), text="Standuhr auf gusseisernem Mast", ebene="top", gruppe=GR)
def uhr(z, rng, hoehe=50):
    x, y = z.x, z.y
    _mast(z, x, y, hoehe)
    z.s.ellipse([x + hoehe * 0.5 - 6, y + hoehe * 0.25 - 6, x + hoehe * 0.5 + 10, y + hoehe * 0.25 + 4], fill=255)
    t = z.t; cy = y - hoehe - 8
    t.rectangle([x - 2, y - hoehe, x + 2, y - hoehe + 2], fill=G.EISEN3)
    t.ellipse([x - 10, cy - 10, x + 10, cy + 10], fill=G.EISEN2, outline=INK); t.ellipse([x - 8, cy - 8, x + 8, cy + 8], fill=G.PAPIER0, outline=G.EISEN3)
    for a in range(0, 360, 30): t.point((x + math.cos(math.radians(a)) * 6.4, cy + math.sin(math.radians(a)) * 6.4), fill=G.EISEN2)
    hh, mm = rng.uniform(0, math.tau), rng.uniform(0, math.tau)
    t.line([(x, cy), (x + math.cos(hh) * 3.5, cy + math.sin(hh) * 3.5)], fill=INK, width=2); t.line([(x, cy), (x + math.cos(mm) * 6, cy + math.sin(mm) * 6)], fill=INK)
    t.rectangle([x - 1, cy - 14, x + 1, cy - 11], fill=G.EISEN3); t.arc([x - 9, cy - 9, x + 9, cy + 9], 180, 270, fill=G.EISEN0)


FAHNEN = {"spanien": ((P.RED, 1), (P.YELLOW, 2), (P.RED, 1)), "streifen": ((P.YELLOW, 1), (P.RED, 1), (P.YELLOW, 1), (P.RED, 1), (P.YELLOW, 1), (P.RED, 1), (P.YELLOW, 1)),
          "blauweiss": ((G.BLAU1, 1), (P.WH0, 1)), "weiss": ((P.WH0, 1),), "europa": ((G.BLAU2, 1),), "tuerkis": ((P.TEAL, 1), (P.WH0, 1), (P.TEAL, 1)), "rot": ((P.RED, 1),)}


def _tuch(d, x0, y0, w, h, streifen, rng, senkrecht=False):
    """Wehendes Fahnentuch, linke obere Ecke (x0, y0)."""
    ph = rng.uniform(0, 6); ges = sum(s[1] for s in streifen)
    for i in range(w):
        off = int(round(math.sin(i * 0.55 + ph) * 1.6 * i / w + i * 0.1)); tal = math.cos(i * 0.55 + ph) < -0.3
        acc = 0
        for col, g in streifen:
            a, b = int(round(acc / ges * h)), int(round((acc + g) / ges * h)) - 1; acc += g
            c = K.dunkel(col, 0.82) if tal else col
            if senkrecht: d.line([(x0 + a, y0 + i + 0), (x0 + b, y0 + i)], fill=c)
            else: d.line([(x0 + i, y0 + a + off), (x0 + i, y0 + b + off)], fill=c)
        if not senkrecht: d.point((x0 + i, y0 + off - 1), fill=INK); d.point((x0 + i, y0 + h + off), fill=INK)
    if not senkrecht: d.line([(x0 + w, y0 + off - 1), (x0 + w, y0 + h + off)], fill=INK)


@baustein("fahne", r=(40, 110, 60, 50), text="Fahne; typ mast (hoehe Pixel) oder wand (schräge Stange an der Fassade); farben " + ", ".join(FAHNEN), ebene="top", gruppe=GR,
          var={"farben": tuple(FAHNEN), "typ": ("wand",)})
def fahne(z, rng, typ="mast", farben=None, hoehe=76, seite=1):
    x, y = z.x, z.y; fs = FAHNEN[farben or list(FAHNEN)[int(rng.integers(0, 4))]]; t = z.t
    if typ == "wand":
        ex, ey = x + seite * 20, y - 22
        z.s.polygon([(x + 4, y + 6), (ex + 6, ey + 12), (ex + 8, ey + 34), (x + 6, y + 14)], fill=255)
        t.line([(x, y), (ex, ey)], fill=G.STAHL3, width=2); t.rectangle([x - 2, y - 2, x + 2, y + 2], fill=G.EISEN2, outline=INK); t.ellipse([ex - 2, ey - 3, ex + 2, ey + 1], fill=G.MESSING0, outline=G.MESSING1)
        im, d = K.neu(22, 30)
        for j in range(24):
            off = int(round(math.sin(j * 0.5) * 1.2)); acc = 0; ges = sum(s[1] for s in fs)
            for col, g in fs:
                a, b = int(round(acc / ges * 14)), int(round((acc + g) / ges * 14)) - 1; acc += g
                d.line([(3 + a + off, 2 + j), (3 + b + off, 2 + j)], fill=K.dunkel(col, 0.84) if j % 7 > 4 else col)
            d.point((2 + off, 2 + j), fill=INK); d.point((17 + off, 2 + j), fill=INK)
        d.line([(3, 26), (17, 26)], fill=INK)
        z.bild(im, min(x, ex) + (3 if seite > 0 else 0), ey + 6, "top")
        return
    _mast(z, x, y, hoehe, (G.STAHL0, G.STAHL2, G.STAHL3))
    z.s.polygon([(x + hoehe * 0.5, y + hoehe * 0.25), (x + hoehe * 0.5 + 20, y + hoehe * 0.25 + 4), (x + hoehe * 0.5 + 14, y + hoehe * 0.25 + 12), (x + hoehe * 0.42, y + hoehe * 0.21 + 6)], fill=255)
    t.ellipse([x - 2, y - hoehe - 4, x + 2, y - hoehe], fill=G.MESSING0, outline=G.MESSING1)
    _tuch(t, x + 2, y - hoehe + 2, 26, 16, fs, rng)


WIMPEL = (P.RED, P.YELLOW, P.TEAL, P.BLUE, P.ORANGE, P.WH0, P.PINK, P.PURPLE)


@baustein("wimpelkette", r=lambda w: K.spann(w.get("zu", (150, 6)), 20), text="Wimpelkette von (x, y) nach `nach` über die Gasse, sack = Durchhang", ebene="top", gruppe=GR, feld=(0, 0), frei=True,
          bsp={"zu": (150, 6)})
def wimpelkette(z, rng, zu=(150, 6), sack=9, farben=None):
    x, y = z.x, z.y; L = math.hypot(*zu); pts = K.haenge((x, y), (x + zu[0], y + zu[1]), sack, max(3, int(L / 8)))
    fs = farben or WIMPEL; k0 = int(rng.integers(0, 8))
    z.t.line(pts, fill=(96, 92, 84))
    for i, (px, py) in enumerate(pts[1:-1]):
        col = fs[(i + k0) % len(fs)]
        z.s.point((px + 6, py + 26), fill=255)
        z.t.polygon([(px - 3, py + 1), (px + 3, py + 1), (px, py + 8)], fill=col); z.t.line([(px + 1, py + 2), (px, py + 7)], fill=K.dunkel(col, 0.8))
    for p in (pts[0], pts[-1]): z.t.rectangle([p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1], fill=G.EISEN2)


@baustein("lichterkette", r=lambda w: K.spann(w.get("zu", (150, -4)), 20), text="Lichterkette von (x, y) nach `nach`; bunt=True farbige Birnen (das Leuchten macht das Spiel)", ebene="top", gruppe=GR,
          feld=(0, 0), frei=True, bsp={"zu": (150, -4)}, var={"bunt": (True,)})
def lichterkette(z, rng, zu=(150, -4), sack=10, bunt=False):
    x, y = z.x, z.y; L = math.hypot(*zu); pts = K.haenge((x, y), (x + zu[0], y + zu[1]), sack, max(3, int(L / 9)))
    z.t.line(pts, fill=(58, 54, 50))
    for i, (px, py) in enumerate(pts[1:-1]):
        col = WIMPEL[i % 5] if bunt else G.LICHT1
        z.t.point((px, py + 1), fill=G.EISEN3)
        z.t.rectangle([px - 1, py + 2, px + 1, py + 4], fill=col); z.t.point((px - 1, py + 2), fill=G.LICHT0 if not bunt else K.hell(col, 60)); z.t.point((px + 1, py + 4), fill=K.dunkel(col, 0.8) if bunt else G.LICHT2)
    for p in (pts[0], pts[-1]): z.t.rectangle([p[0] - 1, p[1] - 1, p[0] + 1, p[1] + 1], fill=G.EISEN2)


def _waesche(d, px, py, rng):
    """Ein Wäschestück, hängt an (px, py). Gibt die Breite zurück."""
    art = ("hemd", "hemd", "hose", "tuch", "tuch", "laken", "socken", "kleid")[int(rng.integers(0, 8))]
    col = (P.WH0, P.WH1, P.RED, P.BLUE, P.YELLOW, P.TEAL, P.PINK, G.BLAU1, (60, 64, 76), P.ORANGE, (150, 200, 150))[int(rng.integers(0, 11))]
    dk = K.dunkel(col, 0.8)
    if art == "hemd":
        d.polygon([(px, py), (px + 9, py), (px + 12, py + 4), (px + 10, py + 6), (px + 9, py + 4), (px + 9, py + 11), (px, py + 11), (px, py + 4), (px - 1, py + 6), (px - 3, py + 4)], fill=col, outline=INK)
        d.line([(px + 3, py + 1), (px + 6, py + 1)], fill=dk); d.line([(px + 8, py + 5), (px + 8, py + 10)], fill=dk); w = 12
    elif art == "hose":
        d.polygon([(px, py), (px + 9, py), (px + 9, py + 14), (px + 6, py + 14), (px + 5, py + 5), (px + 4, py + 5), (px + 3, py + 14), (px, py + 14)], fill=col, outline=INK)
        d.line([(px + 1, py + 2), (px + 8, py + 2)], fill=dk); w = 10
    elif art == "tuch":
        ww, hh = int(rng.integers(9, 14)), int(rng.integers(8, 13))
        d.rectangle([px, py, px + ww, py + hh], fill=col, outline=INK)
        if rng.random() < 0.5:
            for k in range(2, hh, 3): d.line([(px + 1, py + k), (px + ww - 1, py + k)], fill=dk)
        else: d.line([(px + ww - 1, py + 1), (px + ww - 1, py + hh - 1)], fill=dk)
        w = ww + 1
    elif art == "laken":
        ww = int(rng.integers(18, 26)); d.polygon([(px, py), (px + ww, py), (px + ww, py + 13), (px + ww // 2, py + 15), (px, py + 13)], fill=P.WH0, outline=INK)
        for k in range(4, ww, 5): d.line([(px + k, py + 2), (px + k, py + 12)], fill=P.WH2)
        w = ww + 1
    elif art == "socken":
        for k in (0, 5):
            d.polygon([(px + k, py), (px + k + 2, py), (px + k + 2, py + 5), (px + k + 4, py + 6), (px + k + 4, py + 8), (px + k, py + 8)], fill=col, outline=INK)
        w = 10
    else:
        d.polygon([(px + 2, py), (px + 7, py), (px + 11, py + 14), (px - 2, py + 14)], fill=col, outline=INK); d.line([(px + 2, py + 5), (px + 7, py + 5)], fill=dk)
        for k in range(0, 10, 3): d.point((px + 1 + k, py + 10), fill=K.hell(col, 50))
        w = 12
    d.point((px + 1, py - 1), fill=P.W2); d.point((px + w - 3, py - 1), fill=P.W2)
    return w


@baustein("waescheleine", r=lambda w: K.spann(w.get("zu", (130, 8)), 16, 16, 36), text="Wäscheleine von (x, y) nach `nach` zwischen zwei Häusern, mit Wäsche", ebene="top", gruppe=GR, feld=(0, 0),
          frei=True, bsp={"zu": (130, 8)})
def waescheleine(z, rng, zu=(130, 8), sack=5, voll=0.8):
    x, y = z.x, z.y; L = math.hypot(*zu)
    f = lambda t: (x + zu[0] * t, y + zu[1] * t + sack * 4 * t * (1 - t))
    z.t.line([f(i / 24) for i in range(25)], fill=(110, 106, 98))
    s = rng.uniform(6, 12)
    while s < L - 16:
        if rng.random() < voll:
            px, py = f(s / L)
            s += _waesche(z.t, int(px), int(py) + 1, rng) + rng.uniform(2, 6)
        else: s += rng.uniform(8, 16)
    for p in (f(0), f(1)): z.t.rectangle([p[0] - 1, p[1] - 2, p[0] + 1, p[1] + 1], fill=G.EISEN2)


SEGEL = {"weiss": P.WH0, "creme": (244, 232, 204), "terrakotta": G.TON0, "blau": (150, 190, 226), "gelb": (246, 216, 120), "gruen": (170, 204, 160)}


def _segel_r(w):
    e = w.get("ecken", ((-44, -26), (46, -32), (38, 28), (-50, 22)))
    return (max(0, -min(p[0] for p in e)) + 24, max(0, -min(p[1] for p in e)) + 24, max(0, max(p[0] for p in e)) + 34, max(0, max(p[1] for p in e)) + 40)


@baustein("sonnensegel", r=_segel_r, text="Sonnensegel über der Gasse, ecken = 3 oder 4 Punkte (absolute Pixel); farbe " + ", ".join(SEGEL), ebene="top", gruppe=GR, feld=(0, 0), frei=True,
          var={"farbe": tuple(SEGEL)})
def sonnensegel(z, rng, ecken=((-44, -26), (46, -32), (38, 28), (-50, 22)), farbe="weiss"):
    x, y = z.x, z.y; q = [(x + a, y + b) for a, b in ecken]; c = SEGEL[farbe]; c2 = K.dunkel(c, 0.9); kante = K.dunkel(c, 0.55)
    cx, cy = sum(p[0] for p in q) / len(q), sum(p[1] for p in q) / len(q)
    z.s.polygon([(px + 9, py + 13) for px, py in q], fill=255)
    rand = []                                            # Kanten nach innen gezogen
    for i in range(len(q)):
        a, b = q[i], q[(i + 1) % len(q)]
        for k in range(8):
            t = k / 8; bow = 4 * t * (1 - t) * 0.16
            px, py = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            rand.append((px + (cx - px) * bow, py + (cy - py) * bow))
    for i in range(len(rand)):
        z.t.polygon([rand[i], rand[(i + 1) % len(rand)], (cx, cy)], fill=c if (i // 2) % 2 == 0 else c2)
    for i in range(0, len(rand), 8): z.t.line([rand[i], (cx, cy)], fill=K.dunkel(c, 0.74))
    z.t.line(rand + [rand[0]], fill=kante, width=2)
    for px, py in q:
        l0 = math.hypot(px - cx, py - cy) or 1
        z.t.line([(px, py), (px + (px - cx) / l0 * 9, py + (py - cy) / l0 * 9)], fill=G.EISEN3); z.t.rectangle([px - 1, py - 1, px + 1, py + 1], fill=G.STAHL2, outline=G.EISEN3)
