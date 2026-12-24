"""Spieldaten der Ibiza-Welt: Feldraster (Kollision), Orte, Tueren -> js/quest/ibiza.js"""
import json, math, pathlib, sys
from collections import deque
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
import frame as F, scene as S, features

WALKCH = {S.LAWN: ",", S.SAND: ":", S.DUNE: ":", S.ASPH: "_", S.DECK: "="}


def grid():
    """Feldraster: # fest (Gebaeude), W Wasser, T dichtes Gehoelz, sonst Bodenzeichen (begehbar)."""
    G = S.ground()
    k = round(F.RES * S.GP)
    solid = S.building_mask()
    water = np.isin(G, S.WATER) | S.mask_poly([p["m"] for p in S.pools()])
    wood = np.isin(G, (S.SCRUB, S.PINE))
    for kind, pts, v, wd in features.EXTRA_GROUND:
        pass
    def frac(m):
        return m.reshape(F.HT, k, F.WT, k).mean(axis=(1, 3))
    fs, fw, ft = frac(solid), frac(water), frac(wood)
    # haeufigste Bodenklasse je Feld
    rows = []
    for ty in range(F.HT):
        row = []
        for tx in range(F.WT):
            if fs[ty, tx] > 0.45: row.append("#")
            elif fw[ty, tx] > 0.5: row.append("W")
            elif ft[ty, tx] > 0.6: row.append("T")
            else:
                cell = G[ty * k:(ty + 1) * k, tx * k:(tx + 1) * k]
                c = int(np.bincount(cell.ravel(), minlength=20).argmax())
                row.append(WALKCH.get(c, "."))
        rows.append(row)
    for y in range(F.HT):
        rows[y][0] = rows[y][-1] = "#"
    rows[0] = ["#"] * F.WT; rows[-1] = ["#"] * F.WT
    # Hecken, Mauern und Ballfangzaeune sperren ihre Felder (Durchgaenge bleiben, wo Wege kreuzen)
    import props
    for p_ in props.all_props()[0]:
        if p_["k"] != "wall" or p_.get("kind", "wall") not in ("hedge", "wall"): continue
        pts = p_["pts"]
        for a, b in zip(pts, pts[1:]):
            n = max(1, int(((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** 0.5 / 0.8))
            for i in range(n + 1):
                x, y = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n
                tx, ty = int((x - F.X0) / F.RES), int((y - F.Y0) / F.RES)
                if 0 < tx < F.WT - 1 and 0 < ty < F.HT - 1 and rows[ty][tx] in ".,:_=": rows[ty][tx] = "T"
    for x0, y0, x1, y1 in features.BLOCK_RECTS:
        for ty in range(int((y0 - F.Y0) / F.RES), int((y1 - F.Y0) / F.RES) + 1):
            for tx in range(int((x0 - F.X0) / F.RES), int((x1 - F.X0) / F.RES) + 1):
                rows[ty][tx] = "#"
    for x0, y0, x1, y1 in features.OPEN_RECTS:
        for ty in range(int((y0 - F.Y0) / F.RES), int((y1 - F.Y0) / F.RES) + 1):
            for tx in range(int((x0 - F.X0) / F.RES), int((x1 - F.X0) / F.RES) + 1):
                rows[ty][tx] = "."
    return rows


def tile(x, y):
    return int((x - F.X0) / F.RES), int((y - F.Y0) / F.RES)


WALK = set(".,:_=")


def reach(rows, sx, sy):
    seen = {(sx, sy)}; q = deque([(sx, sy)])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = x + dx, y + dy
            if (a, b) not in seen and 0 <= a < F.WT and 0 <= b < F.HT and rows[b][a] in WALK:
                seen.add((a, b)); q.append((a, b))
    return seen


def near_free(rows, tx, ty, ok, R=14, need=None):
    best = None
    for y in range(max(1, ty - R), min(F.HT - 1, ty + R + 1)):
        for x in range(max(1, tx - R), min(F.WT - 1, tx + R + 1)):
            if not ok(x, y): continue
            if need is not None and (x, y) not in need: continue
            d = (x - tx) ** 2 + (y - ty) ** 2
            if best is None or d < best[0]: best = (d, x, y)
    return best and (best[1], best[2])


def build(bake, room_bakes):
    rows = grid()
    sx, sy = tile(*features.START)
    s = near_free(rows, sx, sy, lambda x, y: all(rows[y + b][x + a] in WALK for a in (0, 1) for b in (0, 1)))
    sx, sy = s
    seen = reach(rows, sx, sy)
    labels = []; legend = {}
    chars = iter("abcdefghjlmnopqrstuvyz0123456789ABCDEFGHIJKLMNOQRSUVXY")
    doors = []
    # von Sebi im Tuer-Editor der Vorschau eingezeichnet (js/quest/ibiza-doors.js -> doors_user.json): Feld und Ziel sind massgeblich.
    # Eine eigene Tuer ersetzt die automatisch gesetzte Tuer desselben Raums, wenn die naeher als 12 Felder liegt (sonst ist sie ein
    # weiterer Eingang, z. B. Salinas-Bar an der Lobby); "-" entfernt die automatische Tuer in der Naehe.
    user = [d for d in json.loads((pathlib.Path(__file__).parent / "doors_user.json").read_text(encoding="utf-8")) if d.get("map") == "out"] + features.DOORS
    gone = [(d["x"], d["y"]) for d in user if d["to"] == "-"]
    for x, y, name, room in features.PLACES:
        tx, ty = tile(x, y)
        labels.append([round((x - F.X0) / F.RES, 1), round((y - F.Y0) / F.RES, 1), name])
        if not room: continue
        wall = lambda a, b: rows[b][a] in WALK and any(rows[b + q][a + p] == "#" for p, q in ((0, -1), (0, 1), (-1, 0), (1, 0)))
        # zuerst ein Feld suedlich der Wand (vor der Fassade), sonst irgendeins an der Wand
        d = near_free(rows, tx, ty, lambda a, b: wall(a, b) and rows[b - 1][a] == "#", 9, seen) or near_free(rows, tx, ty, wall, 14, seen)
        if not d: print("keine Tuer fuer", name); continue
        if any(abs(d[0] - gx) + abs(d[1] - gy) <= 3 for gx, gy in gone): continue
        if any(u["to"] == room and math.hypot(u["x"] - d[0], u["y"] - d[1]) < 12 for u in user): continue
        ch = next(chars)
        rows[d[1]][d[0]] = ch
        legend[ch] = {"art": "q-tuerschild", "name": f"Eingang {name}", "ms": 300, "n": 1e9, "cd": 600, "enter": room, "quiet": True}
        doors.append((name, d, room))
    names = {room: name for _, _, name, room in features.PLACES if room}
    for d in user:
        if d["to"] == "-": continue
        ok = lambda a, b: 0 < a < F.WT - 1 and 0 < b < F.HT - 1 and rows[b][a] in WALK
        t = (d["x"], d["y"]) if ok(d["x"], d["y"]) else near_free(rows, d["x"], d["y"], ok, 2, seen)
        if not t: print("Tuer von Sebi nicht setzbar:", d); continue
        ch = next(chars); rows[t[1]][t[0]] = ch
        legend[ch] = {"art": "q-tuerschild", "name": f"Eingang {d.get('note') or names.get(d['to'], d['to'])}", "ms": 300, "n": 1e9, "cd": 600, "enter": d["to"], "quiet": True}
        doors.append((names.get(d["to"], d["to"]), t, d["to"]))
    for a in (0, 1):
        for b in (0, 1): rows[sy + b][sx + a] = "P"
    zx, zy = tile(*features.GOAL)
    z = near_free(rows, zx, zy, lambda a, b: rows[b][a] in WALK, 14, seen)
    rows[z[1]][z[0]] = "Z"
    walk = sum(1 for r in rows for c in r if c in WALK)
    print(f"{F.WT} x {F.HT} Felder, begehbar {walk}, erreichbar {len(seen)}, Start {sx},{sy}, Ziel {z}, Tueren {len(doors)}")
    mission = {
        "id": "ibiza-preview", "name": "Playa Rüther (Vorschau)", "place": "Ibiza, Playa d'en Bossa", "theme": "ibiza",
        "timeMs": None, "nofight": True, "mirror": False, "zoom": 1, "unitScale": 1.2, "objective": {"type": "reach", "label": "Erkunden"},
        "intro": "Vorschau fürs August-Update: das ganze Resort zum Erkunden, Meer unten wie auf dem Hotelplan. Türschilder führen in die Gebäude.",
        "hint": "Tippen = hinlaufen, Tipp auf ein Gebäude = durch die nächste Tür hinein, zwei Finger oder +/− = zoomen, Karte = Übersicht.",
        "texts": {"success": "Fertig erkundet.", "fail": "Vorschau beendet."},
        "labels": labels, "legend": legend, "bake": bake, "life": life(rows),
        "layouts": [{"id": "resort", "name": "Resort", "gate": [sx, sy], "map": ["".join(r) for r in rows],
                     "variants": [{"id": "sommer", "name": "Sommertag", "desc": "Sonne, volle Liegen", "enemies": []}]}],
    }
    import rooms
    inside = {}
    mission["doors"] = {}                       # Raum -> Feld der Aussentuer (Ausgang eines Raums, den man von innen betreten hat)
    for _, d, room in doors: mission["doors"].setdefault(room, list(d))

    def target(v, rid):
        """enter eines Raums: anderer Raum, oder "out" + at=(x, y) in Metern -> "out:<Feld x>,<Feld y>" (naechstes erreichbares Wegfeld;
        liegt dort eine Aussentuer desselben Raums, dann direkt vor dieser, damit Hinein und Hinaus dieselbe Stelle sind)"""
        if v["enter"] != "out": return v["enter"]
        tx, ty = tile(*v["at"])
        own = sorted((abs(d[0] - tx) + abs(d[1] - ty), d) for _, d, room in doors if room == rid)
        if own and own[0][0] <= 12: tx, ty = own[0][1]
        t = near_free(rows, tx, ty, lambda a, b: rows[b][a] in ",._:=+", 14, seen)
        assert t, f"kein Wegfeld bei {v['at']}"
        return f"out:{t[0]},{t[1]}"
    for rid, r in rooms.build().items():
        gate = next([x, y] for y, row in enumerate(r.g) for x, c in enumerate(row) if c == "P")
        inside[rid] = {
            "id": f"ibiza-{rid}", "name": r.name, "place": "Playa Rüther", "theme": "ibizain", "timeMs": None, "nofight": True, "mirror": False,
            "zoom": 1, "objective": {"type": "reach", "label": "Erkunden"}, "intro": "", "hint": "", "texts": {"success": "", "fail": "Vorschau beendet."},
            "legend": {"x": {"art": "q-tuerschild", "name": "Ausgang", "ms": 150, "n": 1e9, "cd": 600, "enter": r.exit_to, "quiet": True},
                       **{c: {"art": "q-tuerschild", "name": v.get("name", "Tür"), "ms": 150, "n": 1e9, "cd": 600, "enter": target(v, rid), "quiet": True} for c, v in r.doors.items()}},
            "labels": r.labels, "bake": room_bakes[rid],
            "layouts": [{"id": "innen", "name": r.name, "gate": gate, "map": ["".join(row) for row in r.g],
                         "variants": [{"id": "sommer", "name": "Sommertag", "desc": "", "enemies": []}]}],
        }
    return mission, inside


def life(rows):
    """Daten fuer das bewegte Treiben (js/quest/view.js): Schwimmer in den Pools, Spaziergaenger auf Wegen, Wellen am Ufer."""
    import ambient
    return ambient.build(rows)


def write(bake, room_bakes):
    mission, rooms = build(bake, room_bakes)
    js = ("// Erzeugt von tools/ibiza/export.py (Grundrisse: © OpenStreetMap-Mitwirkende, ODbL). Nicht von Hand ändern.\n"
          "// Debug „Ibiza erkunden“: freie Vorschau der Open-World-Karte fürs August-Update, ohne Gegner, ohne Belohnung.\n"
          "// Die Karte selbst ist gebacken (art/ibiza/*.webp, js/quest/draw.js bakedMap); das Feldraster hier dient nur der Kollision.\n"
          f"export default {json.dumps(mission, ensure_ascii=False, separators=(',', ':'))};\n"
          f"// Innenkarten, Schlüssel = enter der Türen\nexport const INTERIORS = {json.dumps(rooms, ensure_ascii=False, separators=(',', ':'))};\n")
    (F.ROOT / "js/quest/ibiza.js").write_text(js, encoding="utf-8", newline="\n")
    import orte
    import leute
    leute.write(orte.write(mission, rooms))     # v31: Ortsverzeichnis js/ibiza/orte.gen.js · v32: die Menschen dazu, immer zusammen mit den Spieldaten
    import schirme; schirme.write()             # v33: die Sonnenschirme


