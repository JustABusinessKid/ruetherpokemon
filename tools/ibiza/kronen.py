"""Palmen und Baumkronen der Aussenkarte fuers Gewitter (js/ibiza/bild/gewitter.js: biegen sich, werfen harte Schatten, eine wird getroffen).
Schreibt js/ibiza/bild/kronen.gen.js aus derselben Objektliste wie die Karte. Nach jedem Backen: python tools/ibiza/kronen.py"""
import collections, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F


def write():
    import props
    alle = props.all_props()[0]; T = props.TRUNK_H
    palmen = [[int(p["x"]) + (p["var"] % 3 - 1) * 3, int(p["y"]) - T, p["R"], p["var"]] for p in alle if p["k"] == "palm"]
    kronen = [[int(p["x"]), int(p["y"]) - (12 if p.get("trunk") else 0), p["R"]] for p in alle if p["k"] == "crown"]
    f = F.ROOT / "js/ibiza/bild/kronen.gen.js"
    f.write_text("// Erzeugt von tools/ibiza/kronen.py aus der Objektliste der Karte. Nicht von Hand ändern.\n"
                 "// Mitte der Krone x, y (Bildpunkte), Radius; bei Palmen dazu die Spielart. Der Stamm einer Palme steht 26 Punkte tiefer\n"
                 f"export const PALMEN = {json.dumps(palmen, separators=(',', ':'))};\nexport const KRONEN = {json.dumps(kronen, separators=(',', ':'))};\n", encoding="utf-8", newline="\n")
    print(f"Palmen: {len(palmen)}, Kronen: {len(kronen)}")
    if "-v" in sys.argv:
        print(collections.Counter(p["k"] for p in alle))
        for k in ("flag", "lifeguard", "stage", "totem", "golf", "busstop"): print(k, [(round(p["x"] / 32, 1), round(p["y"] / 32, 1)) for p in alle if p["k"] == k][:12])


if __name__ == "__main__": write()
