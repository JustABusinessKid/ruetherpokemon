"""Spieldaten der Stadtkarte: Feldraster (Kollision), Tueren, Schilder -> js/quest/karten/stadt.gen.js; Orte -> js/ibiza/orte/stadt.gen.js
(orte.py). Aufruf: python tools/stadt/game.py   (schreibt beide Dateien; `bake` bleibt leer, bis export.py Bilder gebacken hat)
Feldzeichen wie auf der Hotelkarte: # fest (Haus, Mauer), W Wasser, T nicht begehbar (Hof, Gruen, Hang, Fels), . Pflaster, _ Asphalt,
= Steg, : Trampelpfad, Buchstaben = Tueren (Legende mit enter), P = Ankunft."""
import functools, json, math, pathlib, sys
from collections import deque
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, scene as S, viertel as V, plan

WALK = set(".,:_=")
CH = {S.STRASSE: "_", S.STEG: "=", S.PFAD: ":"}
OUT = F.ROOT / "js/quest/karten/stadt.gen.js"


def _fett(kl, pts, klasse, schutz, wand=None):
    """Weg mindestens 2 Felder breit ins Feldraster stempeln: entlang der Linie 2x2-Bloecke. Von den vier Bloecken um das Feld der Linie
    zaehlt der mit den wenigsten gesperrten Feldern (Stadtmauer, Mauer daneben, Wasser, Sockel), dann der naechste zur Linie; bei
    schraegem Versatz kommt der Zwischenblock dazu. Eine Mauer oeffnet sich nur dort, wo die Linie selbst durch ihr Feld laeuft."""
    last = None

    def zu(x, y, cx, cy):
        if not (1 <= x < F.WT - 1 and 1 <= y < F.HT - 1): return True
        if schutz is not None and schutz[y, x]: return True
        if wand is not None and wand[y, x] and not wand[cy, cx]: return True      # Mauer neben dem Weg bleibt; laeuft die Linie selbst durch ein Mauerfeld, oeffnet sich der Durchgang 2 Felder breit
        c = kl[y, x]
        return c == S.SOCKEL or (c == S.WASSER and klasse != S.STEG)

    def stamp(bx, by, cx, cy):
        for dy in (0, 1):
            for dx in (0, 1):
                x, y = bx + dx, by + dy
                if zu(x, y, cx, cy): continue
                if kl[y, x] in S.BEGEHBAR and klasse not in (S.TREPPE, S.RAMPE): continue
                kl[y, x] = klasse
    for a, b in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5))
        for i in range(n + 1):
            tx, ty = F.m2t(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
            cx, cy = int(math.floor(tx)), int(math.floor(ty))
            best = None
            for bx in (cx - 1, cx):
                for by in (cy - 1, cy):
                    sc = sum(zu(bx + dx, by + dy, cx, cy) for dx in (0, 1) for dy in (0, 1)) * 10 + abs(bx + 1 - tx) + abs(by + 1 - ty) - (0.3 if last == (bx, by) else 0)
                    if best is None or sc < best[0]: best = (sc, bx, by)
            bx, by = best[1], best[2]
            if last and bx != last[0] and by != last[1]: stamp(bx, last[1], cx, cy)
            if last != (bx, by): stamp(bx, by, cx, cy)
            last = (bx, by)


def _reach(ok, sx, sy):
    seen = np.zeros(ok.shape, bool); seen[sy, sx] = True; q = deque([(sx, sy)])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = x + dx, y + dy
            if 0 <= a < ok.shape[1] and 0 <= b < ok.shape[0] and ok[b, a] and not seen[b, a]:
                seen[b, a] = True; q.append((a, b))
    return seen


@functools.lru_cache(None)
def raster():
    """-> dict(kl: Bodenklasse je Feld (nach dem Stempeln der Wege), rows: Feldzeichen, start, seen: zu Fuss erreichbar, fett: mit drei
    Figuren nebeneinander erreichbar (Felder, die ein 2x2-Block vom Start aus ueberstreichen kann))"""
    kl = S.feldklasse_roh().copy(); k = round(F.RES * S.GP)
    tor = S.Canvas()
    for t in plan.TORE: tor.line(t["weg"], 255, t.get("breit", 4.6))
    sm = S.mauer_maske(True) & ~(tor.arr() > 0)
    schutz = sm.reshape(F.HT, k, F.WT, k).mean(axis=(1, 3)) > 0.3          # Stadtmauer: kein Weg stempelt sie auf, nur die Tore
    kl[schutz] = S.MAUER
    wand = np.zeros((F.HT, F.WT), bool)                                    # Stuetzmauern und Mauern: jedes Feld, durch das die Linie laeuft, ist fest
    for w in S.mauern():
        if w["art"] == "stadtmauer": continue
        for a, b in zip(w["m"], w["m"][1:]):
            n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25))
            for i in range(n + 1):
                tx, ty = F.m2t(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
                if 0 <= int(tx) < F.WT and 0 <= int(ty) < F.HT: wand[int(ty), int(tx)] = True
    kl[wand & (kl != S.WASSER) & (kl != S.GEBAEUDE)] = S.MAUER
    for w in S.wege(): _fett(kl, w["m"], w["kl"], schutz, wand)
    for t in plan.TORE: _fett(kl, t["weg"], t.get("kl", S.GASSE), None, wand)
    geh = np.isin(kl, S.BEGEHBAR)
    geh[0] = geh[-1] = False; geh[:, 0] = geh[:, -1] = False
    tx, ty = (int(v) for v in F.m2t(*plan.START))
    best = None
    for y in range(ty - 8, ty + 9):
        for x in range(tx - 8, tx + 9):
            if geh[y:y + 2, x:x + 2].all():
                d = (x - tx) ** 2 + (y - ty) ** 2
                if best is None or d < best[0]: best = (d, x, y)
    assert best, "kein freier 2x2-Block am Start"
    sx, sy = best[1], best[2]
    seen = _reach(geh, sx, sy)
    insel = geh & ~seen
    kl[insel] = S.HOF                                   # begehbare Inseln ohne Anschluss sind Hof
    geh &= seen
    blk = geh[:-1, :-1] & geh[1:, :-1] & geh[:-1, 1:] & geh[1:, 1:]
    bs = _reach(blk, sx, sy)
    fett = np.zeros_like(geh); fett[:-1, :-1] |= bs; fett[1:, :-1] |= bs; fett[:-1, 1:] |= bs; fett[1:, 1:] |= bs
    rows = []
    for y in range(F.HT):
        row = []
        for x in range(F.WT):
            c = int(kl[y, x])
            row.append("W" if c == S.WASSER else "#" if c in S.FEST else CH.get(c, ".") if geh[y, x] else "T")
        rows.append(row)
    for y in range(F.HT): rows[y][0] = rows[y][-1] = "#"
    rows[0] = ["#"] * F.WT; rows[-1] = ["#"] * F.WT
    return dict(kl=kl, rows=rows, start=(sx, sy), seen=seen, fett=fett, inseln=int(insel.sum()))


@functools.lru_cache(None)
def karte():
    """Feldraster mit Tueren und Start, Legende, Schilder, Orte"""
    import orte
    R = raster(); rows = [list(r) for r in R["rows"]]
    K = orte.build(rows, R)
    legend = {}; doors = {}
    for ch, t in zip("abcdefghjlmnopqrstuvyz", plan.TUEREN):
        x, y = K["tueren"][t["enter"]]
        rows[y][x] = ch
        legend[ch] = {"art": "q-tuerschild", "name": t["name"], "ms": 300, "n": 1e9, "cd": 600, "enter": t["enter"], "quiet": True}
        doors[t["enter"]] = [x, y]
    sx, sy = R["start"]
    rows[sy][sx] = "P"
    labels = [[round(F.m2t(*o["mitte"])[0], 1), round(F.m2t(*o["mitte"])[1], 1), o["schild"]] for o in plan.ORTE if o.get("schild")]
    return dict(rows=rows, legend=legend, labels=labels, doors=doors, start=[sx, sy], orte=K["orte"], meldungen=K["meldungen"], raster=R)


def rle(zeile):
    out = []; i = 0
    while i < len(zeile):
        j = i
        while j < len(zeile) and zeile[j] == zeile[i]: j += 1
        out.append(f"{zeile[i]}{j - i}"); i = j
    return "".join(out)


def mission(bake=None):
    K = karte(); vf = V.feld(); st = S.stufe_feld()
    return {
        "id": "ibiza-stadt", "name": "Ibiza-Stadt", "place": "Ibiza-Stadt", "theme": "ibiza", "timeMs": None, "nofight": True, "mirror": False,
        "zoom": 1, "unitScale": 1.2, "objective": {"type": "reach", "label": "Erkunden"}, "intro": "", "hint": "",
        "texts": {"success": "", "fail": "Vorschau beendet."},
        "legend": K["legend"], "labels": K["labels"], "bake": bake or {"dir": "art/ibiza/in-stadt", "chunk": 512, "levels": 4, "top": {}, "obj": {}, "v": "roh"},
        "layouts": [{"id": "stadt", "name": "Ibiza-Stadt", "gate": K["start"], "map": ["".join(r) for r in K["rows"]],
                     "variants": [{"id": "sommer", "name": "Sommertag", "desc": "", "enemies": []}]}],
        "doors": K["doors"],
        "welt": {"frei": True, "massstab": 2, "name": "Ibiza-Stadt", "hin": "Mit dem Bus vom Kreisel, dem Boot vom Strand oder dem Taxi von der Vorfahrt."},
        # Viertel je Feld, zeilenweise lauflaengenkodiert: Zeichen + Anzahl (h12m30 …); Hoehenstufe je Feld ebenso mit Buchstaben a = 0, b = 1 … (je 3 m)
        "viertel": {"zeichen": dict(zip(V.ZEICHEN, V.NAMEN)), "rle": [rle("".join(V.ZEICHEN[i] for i in vf[y])) for y in range(F.HT)]},
        "stufen": {"meter": S.STUFE_M, "rle": [rle("".join(chr(97 + min(25, int(v))) if v < 26 else chr(65 + int(v) - 26) for v in st[y])) for y in range(F.HT)]},
    }


def write(bake=None):
    import orte
    m = mission(bake)
    js = ("// Erzeugt von tools/stadt/game.py (Grundrisse und Wege: © OpenStreetMap-Mitwirkende, ODbL; Höhen: MDT05 © Instituto Geográfico Nacional, CC BY 4.0).\n"
          "// Nicht von Hand ändern. Zusatzkarte „Ibiza-Stadt“: Hafen unten, Burg oben, 2 m je Feld. Das Feldraster dient der Kollision,\n"
          "// die Karte selbst ist gebacken (art/ibiza/in-stadt/). Plan und Kennungen: docs/ibiza/stadt-plan.md.\n"
          f"export default {json.dumps(m, ensure_ascii=False, separators=(',', ':'))};\n")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(js, encoding="utf-8", newline="\n")
    orte.write(karte())
    R = karte()["raster"]
    print(f"{F.WT} x {F.HT} Felder, begehbar {int(R['seen'].sum())}, zu dritt nebeneinander {int(R['fett'].sum())}, Inseln entfernt {R['inseln']}, Start {karte()['start']}, Türen {len(karte()['legend'])} -> {OUT.relative_to(F.ROOT)}")


if __name__ == "__main__":
    write()
