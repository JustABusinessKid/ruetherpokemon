"""Die sieben Viertel der Stadtkarte als Flaechen: jedes Feld gehoert zu genau einem. Koordinaten in Metern des Rahmens (frame.py).
  python tools/stadt/viertel.py datei.png     Karte der Viertel (1 Feld = 3 Pixel)
Reihenfolge = Rangfolge beim Malen (spaeter gewinnt): hafen, mauer (aussen), west, penya, marina, tor-vorfeld, Ring innen (tor/oben),
Mauerband und die vier Bollwerke von `mauer`. `marina` hat zwei Teile: La Marina und, getrennt davon, die Placa de sa Riba an der Ostspitze."""
import functools, sys
import numpy as np
from PIL import Image, ImageDraw
import frame as F

NAMEN = ["hafen", "marina", "penya", "west", "tor", "oben", "mauer"]
ZEICHEN = "hmpwtoa"                       # ein Zeichen je Viertel (Spieldaten, RLE)
HAFEN, MARINA, PENYA, WEST, TOR, OBEN, MAUER = range(7)
GP = 4
GW, GH = round((F.X1 - F.X0) * GP), round((F.Y1 - F.Y0) * GP)
RING = (47854892, 607136381)              # OSM: Mauerring von Dalt Vila (zwei Wege, zusammen geschlossen)

# ---- von Hand, nach OSM und Luftbild (Meter)
P_MAUER_AUSSEN = [(F.X0, F.Y0), (F.X1, F.Y0), (F.X1, 60), (-119, 60), (-119, 125), (-400, 125), (-400, 150), (F.X0, 150)]
P_WEST = [(F.X1, -30), (255, -30), (240, -20), (160, 12), (150, 60), (140, 100), (150, 140), (165, 190), (165, 208), (172, 235), (184, 262), (215, 362), (214, F.Y1), (F.X1, F.Y1)]
P_PENYA = [(-400, 150), (-400, 125), (-222, 116), (-119, 76), (-119, 36), (-66, 34), (-66, 78), (-48, 78), (-48, 218), (-110, 218), (-110, 188), (-245, 189), (-245, 176), (-325, 168)]
P_MARINA = [(-48, 34), (160, 12), (150, 60), (140, 100), (150, 140), (165, 190), (165, 208), (45, 208), (45, 236), (-3, 236), (-3, 254), (-50, 254), (-50, 218), (-48, 218)]
P_MARINA_RIBA = [(-325, 168), (-243, 176), (-243, 210), (-330, 218)]                  # Placa de sa Riba: zweiter Teil von `marina`
P_TOR_VORFELD = [(-66, 34), (4, 34), (4, 62), (20, 84), (20, 136), (-27, 136), (-27, 84), (-36, 84), (-40, 78), (-66, 78)]   # Sa Peixateria, Rampe, Placa de la Constitucio mit Mercat Vell
T_OBEN = [(-129, -150), (-129, -95), (-100, -90), (-40, -84), (10, -82), (60, -75), (100, -97), (150, -100), (190, -85), (260, -80)]   # darueber `oben`, darunter `tor`
# Bollwerke: Eckpunkte des Rings (Nummern im Weg 47854892) bzw. von Hand; die mit True gehoeren zu `mauer`
BOLLWERK = {
    "santa-llucia": ([(-197, 24), (-191, 37), (-190, 42), (-190, 46), (-189, 50), (-214, 113), (-206, 110), (-119, 74), (-119, 42), (-128, 40), (-129, 31)], False),
    "sant-joan": ([(8, 35), (0, 37), (1, 65), (84, 85), (128, 50), (122, 38), (119, 35), (88, 41), (81, 46), (18, 49), (18, 35)], True),
    "sant-pere": ([(243, -37), (253, -23), (298, -43), (264, -86), (248, -74), (254, -61), (244, -51), (238, -44)], True),
    "sant-jaume": ([(188, -182), (204, -190), (202, -196), (194, -218), (164, -222), (160, -205), (170, -196)], True),
    "sant-jordi": ([(72, -236), (77, -253), (55, -268), (30, -250), (39, -237), (56, -232)], True),
    "sant-bernat": ([(-25, -217), (-31, -234), (-59, -233), (-66, -202), (-49, -194), (-38, -200)], False),
    "santa-tecla": ([(-81, -137), (-91, -141), (-126, -104), (-118, -101), (-74, -91), (-68, -106)], False),
    "es-revelli": ([(-122, -123), (-140, -137), (-167, -119), (-175, -109), (-177, -105), (-179, -99), (-150, -93), (-126, -104), (-120, -110), (-125, -115)], False),
}


def g(x, y):
    return (x - F.X0) * GP, (y - F.Y0) * GP


@functools.lru_cache(None)
def ring():
    """Mauerring als geschlossenes Polygon (Meter), aus OSM"""
    W = {o["id"]: o["m"] for o in F.osm() if "m" in o and o["id"] in RING}
    return list(W[RING[0]]) + list(W[RING[1]])[1:] + [W[RING[0]][0]]


@functools.lru_cache(None)
def raster():
    """Viertel je Rasterzelle (4 je Meter), uint8 = Index in NAMEN"""
    im = Image.new("L", (GW, GH), HAFEN); d = ImageDraw.Draw(im)
    P = lambda pts, v: d.polygon([g(*p) for p in pts], fill=v)
    P(P_MAUER_AUSSEN, MAUER); P(P_WEST, WEST); P(P_PENYA, PENYA); P(P_MARINA, MARINA); P(P_MARINA_RIBA, MARINA); P(P_TOR_VORFELD, TOR)
    P(ring(), TOR)
    V = np.asarray(im).copy()
    innen = V == TOR
    vor = np.asarray(_maske(P_TOR_VORFELD))
    ob = np.asarray(_maske(T_OBEN + [(260, F.Y0 - 100), (-129, F.Y0 - 100)]))
    rin = np.asarray(_maske(ring()))
    V[rin & ob] = OBEN
    band = Image.new("L", (GW, GH), 0); bd = ImageDraw.Draw(band)
    bd.line([g(*p) for p in ring()], fill=255, width=round(13 * GP), joint="curve")            # Mauerband: 6,5 m beiderseits der Linie
    for name, (pts, zu_mauer) in BOLLWERK.items():
        if zu_mauer: bd.polygon([g(*p) for p in pts], fill=255)
    V[np.asarray(band) > 0] = MAUER
    return V


def _maske(pts):
    im = Image.new("1", (GW, GH), 0); ImageDraw.Draw(im).polygon([g(*p) for p in pts], fill=1)
    return np.asarray(im)


@functools.lru_cache(None)
def feld():
    """Viertel je Feld (HT x WT): das haeufigste im Feld"""
    V = raster(); k = round(F.RES * GP)
    out = np.zeros((F.HT, F.WT), np.uint8); best = np.zeros((F.HT, F.WT))
    for i in range(len(NAMEN)):
        fr = (V == i).reshape(F.HT, k, F.WT, k).mean(axis=(1, 3))
        out[fr > best] = i; best = np.maximum(best, fr)
    return out


def von(x, y):
    """Viertel (Name) an einer Stelle in Metern"""
    gx, gy = g(x, y)
    return NAMEN[int(raster()[int(np.clip(gy, 0, GH - 1)), int(np.clip(gx, 0, GW - 1))])]


def von_feld(tx, ty):
    return NAMEN[int(feld()[int(np.clip(ty, 0, F.HT - 1)), int(np.clip(tx, 0, F.WT - 1))])]


FARBE = [(120, 170, 220), (240, 200, 120), (230, 140, 110), (170, 170, 190), (250, 235, 160), (200, 160, 220), (150, 190, 130)]

if __name__ == "__main__":
    f = feld(); im = Image.fromarray(np.array(FARBE, np.uint8)[f]).resize((F.WT * 3, F.HT * 3), Image.NEAREST)
    im.save(sys.argv[1] if len(sys.argv) > 1 else "viertel.png")
    print({n: int((f == i).sum()) for i, n in enumerate(NAMEN)})
