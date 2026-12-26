"""OpenStreetMap-Ausschnitt von Ibiza-Stadt holen und eindampfen -> docs/superpowers/research/stadt-osm.json
(© OpenStreetMap-Mitwirkende, ODbL). Aufruf: python tools/stadt/osm_holen.py [rohdatei.json]
Ohne Rohdatei wird Overpass gefragt (Spiegel der Reihe nach). Eingedampft heisst: Grenzen, Meere und Inselgruppen (Relationen
mit zehntausenden Punkten) fallen weg, die Kuestenlinie wird auf den Ausschnitt plus Rand gekappt, Koordinaten auf 7 Stellen."""
import json, pathlib, sys, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
OUT = ROOT / "docs/superpowers/research/stadt-osm.json"
S, W, N, E = 38.9040, 1.4290, 38.9135, 1.4430
RAND = 0.0012
QUERY = f"""[out:json][timeout:120][bbox:{S},{W},{N},{E}];
(way["building"];relation["building"];way["building:part"];way["highway"];way["barrier"];nwr["historic"];way["natural"];
relation["natural"];node["natural"];way["man_made"];node["man_made"];nwr["leisure"];nwr["tourism"];nwr["amenity"];nwr["shop"];
nwr["place"];way["landuse"];relation["landuse"];way["waterway"];nwr["harbour"];nwr["seamark:type"];way["area:highway"];
way["public_transport"];node["public_transport"];node["highway"="bus_stop"];way["mooring"];way["waterway"="dock"];);
out geom;"""
SPIEGEL = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"]
WEG_TAGS = ("source", "created_by", "wikidata", "wikipedia", "wikimedia_commons", "website", "phone", "email", "opening_hours", "check_date", "survey:date", "image", "mapillary", "contact:", "addr:", "ref:", "payment:", "operator", "brand", "description", "fixme", "note", "start_date", "heritage")


def holen():
    data = urllib.parse.urlencode({"data": QUERY}).encode()
    for u in SPIEGEL:
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request(u, data=data, headers={"User-Agent": "osm-fetch/1.0"}), timeout=180).read())
        except Exception as e:
            print("Spiegel faellt aus:", u, e)
    raise SystemExit("kein Overpass-Server erreichbar")


def innen(p):
    return S - RAND <= p["lat"] <= N + RAND and W - RAND <= p["lon"] <= E + RAND


def rund(p):
    return {"lat": round(p["lat"], 7), "lon": round(p["lon"], 7)}


def tags(t):
    return {k: v for k, v in t.items() if not k.startswith(WEG_TAGS) and not (k.startswith("name:") and k not in ("name:ca", "name:es", "name:de")) and not k.startswith("alt_name")}


def kappen(geo):
    """Linienzug auf den Ausschnitt kappen: zusammenhaengende Stuecke, die im Ausschnitt (plus Rand) liegen, je ein Punkt Ueberstand"""
    out = []; cur = []
    for i, p in enumerate(geo):
        nah = innen(p) or (i > 0 and innen(geo[i - 1])) or (i + 1 < len(geo) and innen(geo[i + 1]))
        if nah: cur.append(p)
        elif cur: out.append(cur); cur = []
    if cur: out.append(cur)
    return out


def eindampfen(raw):
    els = []
    for e in raw["elements"]:
        t = e.get("tags", {})
        if e["type"] == "relation":
            if "boundary" in t or t.get("place") in ("sea", "archipelago", "island", "region", "state", "province") or t.get("landuse") == "residential": continue
            # Multipolygone (Plaetze, Marinas, Gebaeude): aeussere Ringe als eigene Wege mit den Merkmalen der Relation
            for i, m in enumerate(e.get("members", [])):
                if m.get("type") == "way" and m.get("role", "outer") in ("outer", "") and "geometry" in m and all(innen(p) for p in m["geometry"]):
                    els.append({"type": "way", "id": f"r{e['id']}-{i}", "tags": tags(t), "geometry": [rund(p) for p in m["geometry"]]})
            continue
        if e["type"] == "node":
            if innen(e): els.append({"type": "node", "id": e["id"], "lat": round(e["lat"], 7), "lon": round(e["lon"], 7), "tags": tags(t)})
            continue
        if "geometry" not in e: continue
        if t.get("amenity") == "parking_space" or t.get("place") == "plot" or t.get("landuse") == "residential": continue
        teile = kappen(e["geometry"])
        ganz = len(teile) == 1 and len(teile[0]) == len(e["geometry"])
        for i, g in enumerate(teile):
            if len(g) < 2: continue
            els.append({"type": "way", "id": e["id"] if ganz else f"{e['id']}-{i}", "tags": tags(t), "geometry": [rund(p) for p in g]})
    return {"quelle": "© OpenStreetMap-Mitwirkende, ODbL 1.0 (openstreetmap.org/copyright), über Overpass", "stand": raw.get("osm3s", {}).get("timestamp_osm_base"),
            "ausschnitt": [S, W, N, E], "elements": els}


if __name__ == "__main__":
    raw = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")) if len(sys.argv) > 1 else holen()
    d = eindampfen(raw)
    OUT.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    print(OUT, len(d["elements"]), "Elemente,", OUT.stat().st_size // 1024, "KB")
