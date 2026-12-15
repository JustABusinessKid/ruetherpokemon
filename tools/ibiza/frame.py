"""Rahmen der Ibiza-Welt: Geo -> Meter (gedreht, Meer unten) -> Felder/Pixel. Siehe NOTES.md."""
import json, math, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
DATA = pathlib.Path(__file__).resolve().parent / "data"
LAT0, LON0 = 38.8777, 1.4015
MLAT = 111_320.0
MLON = 111_320.0 * math.cos(math.radians(LAT0))
ROT = 12.0
_c, _s = math.cos(math.radians(ROT)), math.sin(math.radians(ROT))
X0, Y0, X1, Y1 = -300.0, -285.0, 260.0, 275.0   # Ausschnitt in Metern
RES = 2.5            # Meter je Feld
TP = 32              # Pixel je Feld (gebacken)
PPM = TP / RES       # 12.8 px je Meter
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


def osm():
    els = json.loads((ROOT / "docs/superpowers/research/ibiza-osm.json").read_text(encoding="utf-8"))["elements"]
    out = []
    for e in els:
        if e["type"] == "way" and "geometry" in e:
            out.append({"id": e["id"], "tags": e["tags"], "m": [ll2m(p["lat"], p["lon"]) for p in e["geometry"]]})
        elif e["type"] == "node":
            out.append({"id": e["id"], "tags": e["tags"], "node": ll2m(e["lat"], e["lon"])})
    return out
