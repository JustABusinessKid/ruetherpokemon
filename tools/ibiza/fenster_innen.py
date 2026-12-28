"""Fenster der Innenraeume fuers Gewitter (js/ibiza/bild/gewitter.js: dunkle Scheiben, Regen daran, Blitz faellt ins Zimmer).
Schreibt js/ibiza/bild/fenster-innen.gen.js aus den Raeumen (infurn2.window). Nach jedem Backen der Raeume: python tools/ibiza/fenster_innen.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F


def write():
    import rooms
    out = {}
    for rid, r in rooms.build().items():
        l = []
        for fn, x, y, w, h, kw in r.wallart:
            if not getattr(fn, "__qualname__", "").startswith("window."): continue
            hh = kw.get("rows") or (h if h > 1 else (2 if r.facerow(x, y) == 2 else 1))      # wie inroom.render
            px, py, pw, ph = x * 32, y * 32, w * 32, hh * 32
            l.append([px + 3, py + 6, px + pw - 3, py + ph - (20 if ph > 32 else 9), py + ph])
        if l: out[rid] = l
    f = F.ROOT / "js/ibiza/bild/fenster-innen.gen.js"
    f.write_text("// Erzeugt von tools/ibiza/fenster_innen.py. Nicht von Hand ändern.\n// Fenster je Innenkarte: [links, oben, rechts, unten, Bodenkante] in Bildpunkten\n"
                 f"export const FENSTER = {json.dumps(out, separators=(',', ':'))};\n", encoding="utf-8", newline="\n")
    print({k: len(v) for k, v in out.items()})


if __name__ == "__main__": write()
