"""Sonnenschirme fuer das Spiel (v33): gebacken wird ohne sie (sprites.SCHIRME = False), auf und zu zeichnet sie js/ibiza/bild/schirme.js.
Schreibt js/ibiza/bild/schirme.gen.js aus derselben Objektliste wie die Karte. Laeuft bei jedem game.write mit, einzeln: python tools/ibiza/schirme.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F

ARTEN = ["white", "straw", "grey", "color0", "color1", "color2", "color3", "color4"]


def write():
    import props
    out = []
    for p in props.all_props()[0]:
        if p["k"] != "parasol": continue
        R = p["R"]; a = R + 3                     # Anker wie sprites.parasol; ganze Bildpunkte wie props._paste
        out.append([int(p["x"] - a) + a, int(p["y"] - 8 - a) + a + 8, R, p["var"] % 3, ARTEN.index(p.get("kind", "white"))])
    f = F.ROOT / "js/ibiza/bild/schirme.gen.js"
    f.write_text("// Erzeugt von tools/ibiza/schirme.py (läuft bei jedem Schreiben von js/quest/ibiza.js mit). Nicht von Hand ändern.\n"
                 "// Sonnenschirme der Außenkarte: [Fuß x, y (Bildpunkte), Radius, Drehung 0..2, Art], sortiert nach y (hinten zuerst)\n"
                 f"export const ARTEN = {json.dumps(ARTEN)};\nexport const SCHIRME = {json.dumps(out, separators=(',', ':'))};\n", encoding="utf-8", newline="\n")
    print(f"Schirme: {len(out)}")


if __name__ == "__main__": write()
