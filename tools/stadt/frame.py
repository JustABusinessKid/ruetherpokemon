"""Rahmen der Stadtkarte (Ibiza-Stadt): Geo -> Meter (gedreht, Hafen unten, Burg oben) -> Felder/Pixel.
Gleiche Funktionsnamen wie tools/ibiza/frame.py. Siehe docs/ibiza/stadt-plan.md.
Bildschirm-rechts = Peilung 284° (West-Nordwest), unten = Peilung 14° (Nord-Nordost), oben = Peilung 194° (Sued-Suedwest).
Osten (Sa Penya, Mole) liegt also LINKS, Westen (Vara de Rey) RECHTS: so sieht man die Stadt vom Hafenbecken aus."""
import json, math, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
DATA = pathlib.Path(__file__).resolve().parent / "data"
LAT0, LON0 = 38.9080, 1.4365
MLAT = 111_320.0
MLON = 111_320.0 * math.cos(math.radians(LAT0))
ROT = 284.0
_c, _s = math.cos(math.radians(ROT)), math.sin(math.radians(ROT))
X0, Y0, X1, Y1 = -490.0, -320.0, 380.0, 460.0   # Ausschnitt in Metern
RES = 2.0            # Meter je Feld
TP = 32              # Pixel je Feld (gebacken)
PPM = TP / RES       # 16 px je Meter
WT, HT = round((X1 - X0) / RES), round((Y1 - Y0) / RES)
WP, HP = WT * TP, HT * TP


def ll2m(lat, lon):
    e, n = (lon - LON0) * MLON, (lat - LAT0) * MLAT
    return e * _s + n * _c, e * _c - n * _s


def m2ll(x, y):
    e, n = x * _s + y * _c, x * _c - y * _s
    return LAT0 + n / MLAT, LON0 + e / MLON


def m2px(x, y):
    return (x - X0) * PPM, (y - Y0) * PPM


def ll2px(lat, lon):
    return m2px(*ll2m(lat, lon))


def m2t(x, y):
    """Meter -> Felder (Kommazahl)"""
    return (x - X0) / RES, (y - Y0) / RES


def t2m(tx, ty):
    """Felder -> Meter"""
    return X0 + tx * RES, Y0 + ty * RES


def ll2t(lat, lon):
    return m2t(*ll2m(lat, lon))


def t2ll(tx, ty):
    return m2ll(*t2m(tx, ty))


def osm():
    """Elemente aus docs/superpowers/research/stadt-osm.json (© OpenStreetMap-Mitwirkende, ODbL) im Rahmen: Wege mit "m" (Meter), Knoten mit "node"."""
    els = json.loads((ROOT / "docs/superpowers/research/stadt-osm.json").read_text(encoding="utf-8"))["elements"]
    out = []
    for e in els:
        if e["type"] == "way" and "geometry" in e:
            out.append({"id": e["id"], "tags": e["tags"], "m": [ll2m(p["lat"], p["lon"]) for p in e["geometry"]]})
        elif e["type"] == "node":
            out.append({"id": e["id"], "tags": e["tags"], "node": ll2m(e["lat"], e["lon"])})
    return out
