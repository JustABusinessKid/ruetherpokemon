"""Ortsverzeichnis der Stadtkarte -> js/ibiza/orte/stadt.gen.js. Quelle ist plan.ORTE (von Hand) und das Feldraster aus game.py: Jede Stelle
liegt auf einem zu Fuss erreichbaren Feld oder grenzt an eines; sonst wird sie zum naechsten erreichbaren Feld gezogen und gemeldet.
Aufbau wie js/ibiza/orte.gen.js: { 'stadt': ganze Karte, 'stadt.<name>': { name, map: 'stadt', rect: [x0, y0, x1, y1] (Felder, einschliesslich),
kind, tags, teil: 'stadt', spots: { art: [[x, y, …]] } } }. Arten der Stellen in der Stadt:
tuer [x, y(, ziel)] (Feld vor dem Eingang) · personal [x, y, rolle] (im Eingang bzw. hinter der Theke) · theke (Stehplatz am Tresen) · sitz (Terrasse, Bank, Brunnenrand, Mauer) ·
verkauf (Auslage vor dem Laden, Haltepunkt fliegender Haendler) · schlange (Anfang der Schlange) · treff · aussicht [x, y, wohin] · kanone ·
liegeplatz [x, y, laenge in Metern, wie: 'laengs' | 'heck'] (Feld am Kai bzw. Steg, vor dem das Boot liegt) · stand (Marktstand) · halt [x, y, was: 'bus' | 'taxi' | 'boot'] ·
leuchtfeuer · denkmal · brunnen · katze · moewe."""
import collections, json, math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, viertel as V, scene as S, plan

OUT = F.ROOT / "js/ibiza/orte/stadt.gen.js"
RICHT = {"o": (0, -1), "u": (0, 1), "l": (-1, 0), "r": (1, 0)}       # wo das Haus steht: oben, unten, links, rechts vom Feld davor


def fnv(rows):
    """FNV-1a (32 Bit) ueber das Feldraster, wie tools/ibiza/orte.py"""
    h = 0x811C9DC5
    for ch in "\n".join("".join(r) for r in rows).encode("utf-8"):
        h = ((h ^ ch) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def build(rows, R):
    """rows: Feldzeichen (ohne Tueren), R: game.raster(). -> dict(orte, tueren: enter -> Feld der Tuer (im Haus), meldungen)"""
    seen = R["seen"]; fett = R["fett"]; meld = []
    ok = lambda x, y: 0 <= x < F.WT and 0 <= y < F.HT and bool(seen[y, x])

    def naechst(x, y, Rr=5, nur_fett=False):
        best = None
        for b in range(int(y) - Rr, int(y) + Rr + 1):
            for a in range(int(x) - Rr, int(x) + Rr + 1):
                if ok(a, b) and (not nur_fett or fett[b, a]):
                    d = (a + 0.5 - x) ** 2 + (b + 0.5 - y) ** 2
                    if best is None or d < best[0]: best = (d, a, b)
        return best and (best[1], best[2])

    orte = collections.OrderedDict()
    orte["stadt"] = dict(name="Ibiza-Stadt", map="stadt", rect=[0, 0, F.WT - 1, F.HT - 1], kind="stadt", tags=["stadt", "draussen"], spots=collections.OrderedDict())
    tueren = {}
    for o in plan.ORTE:
        oid = "stadt." + o["id"]; spots = collections.OrderedDict(); pts = []

        def put(kind, x, y, *extra, hart=False):
            """Stelle in Feldern; nicht erreichbar -> zum naechsten erreichbaren Feld ziehen"""
            fx, fy = int(math.floor(x)), int(math.floor(y))
            nah = any(ok(fx + a, fy + b) for a in (-1, 0, 1) for b in (-1, 0, 1)) if not hart else ok(fx, fy)
            if not nah:
                n = naechst(x, y)
                if not n: meld.append(f"{oid}: {kind} bei {x:.1f}/{y:.1f} nicht erreichbar, entfällt"); return None
                meld.append(f"{oid}: {kind} von {x:.1f}/{y:.1f} nach {n[0] + 0.5}/{n[1] + 0.5} gezogen"); x, y = n[0] + 0.5, n[1] + 0.5
            spots.setdefault(kind, []).append([round(x, 2), round(y, 2), *extra]); pts.append((x, y))
            return x, y

        if o.get("front"):                                      # Parzelle: Feld vor dem Eingang und Seite des Hauses
            (fx, fy), ri = o["front"]; dx, dy = RICHT[ri]
            x, y = int(fx), int(fy)
            if not ok(x, y):
                n = naechst(fx, fy, 4);
                if n: meld.append(f"{oid}: Front von {x}/{y} nach {n[0]}/{n[1]} gezogen"); x, y = n
            for _ in range(5):                                  # bis an die Fassade heran
                if ok(x + dx, y + dy): x, y = x + dx, y + dy
                else: break
            if rows[y + dy][x + dx] != "#": meld.append(f"{oid}: vor {x}/{y} steht kein Haus ({rows[y + dy][x + dx]})")
            sx, sy = -dy, dx                                    # entlang der Fassade
            lang = lambda k: (x + sx * k, y + sy * k)
            frei = lambda k: ok(*lang(k))
            put("tuer", x + 0.5, y + 0.5)
            put("personal", x + 0.5 + dx * 0.55, y + 0.5 + dy * 0.55, {"laden": "verkauf", "lokal": "kellner", "stadtbar": "bar"}.get(o["kind"], "staff"))
            k1 = 1 if frei(1) else -1
            put("theke", *[v + 0.5 for v in lang(k1)])
            if o["kind"] != "laden" and frei(2 * k1): put("theke", *[v + 0.5 for v in lang(2 * k1)])
            if o["kind"] == "laden":
                for k in (-k1, -2 * k1):
                    if frei(k): put("verkauf", *[v + 0.5 for v in lang(k)])
            q = (x - dx, y - dy) if ok(x - dx, y - dy) else lang(-k1)
            put("schlange", q[0] + 0.5, q[1] + 0.5)
            put("treff", *[v + 0.5 for v in ((x - dx + sx * k1, y - dy + sy * k1) if ok(x - dx + sx * k1, y - dy + sy * k1) else q)])
            if o.get("enter"):
                tueren[o["enter"]] = (x + dx, y + dy); spots["tuer"][0].append(o["enter"])
        for kind, lst in o.get("spots", {}).items():
            for p in lst: put(kind, *p[:2], *p[2:])
        if o.get("terrasse"):                                   # Tische im Schachbrett: jedes zweite erreichbare Feld ist ein Sitzplatz
            for x0, y0, x1, y1 in o["terrasse"]:
                for y in range(int(y0), int(y1) + 1):
                    for x in range(int(x0), int(x1) + 1):
                        if ok(x, y) and (x + y) % 2 == 0 and not any(abs(x + 0.5 - p[0]) < 0.6 and abs(y + 0.5 - p[1]) < 0.6 for p in pts): put("sitz", x + 0.5, y + 0.5)
        if o.get("rect"): x0, y0, x1, y1 = o["rect"]
        else:
            assert pts, f"{oid}: weder Rechteck noch Stellen"
            x0, y0, x1, y1 = min(p[0] for p in pts) - 1, min(p[1] for p in pts) - 1, max(p[0] for p in pts) + 1, max(p[1] for p in pts) + 1
        rect = [max(0, int(math.floor(x0))), max(0, int(math.floor(y0))), min(F.WT - 1, int(math.floor(x1))), min(F.HT - 1, int(math.floor(y1)))]
        mx, my = (rect[0] + rect[2] + 1) / 2, (rect[1] + rect[3] + 1) / 2
        if "treff" not in spots:
            n = naechst(mx, my, 8, True) or naechst(mx, my, 12)
            if n: spots["treff"] = [[n[0] + 0.5, n[1] + 0.5]]
            else: meld.append(f"{oid}: kein erreichbares Feld im Ort")
        vi = o.get("viertel") or V.von_feld(*(spots["treff"][0][:2] if "treff" in spots else (mx, my)))
        tags = list(dict.fromkeys(["stadt", "viertel-" + vi] + ([o["art"]] if o.get("art") else []) + list(o.get("tags", ()))))
        orte[oid] = dict(name=o["name"], map="stadt", rect=rect, kind=o["kind"], tags=tags, teil="stadt", spots=spots)
        o["_viertel"] = vi; o["_rect"] = rect; o["_spots"] = spots
    for t in plan.TUEREN:
        if t["enter"] not in tueren: meld.append(f"Tür {t['enter']}: kein Ort mit enter")
    return dict(orte=orte, tueren=tueren, meldungen=meld)


def write(K):
    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    js = ("// Erzeugt von tools/stadt/orte.py (läuft mit tools/stadt/game.py). Nicht von Hand ändern. Grundlage: © OpenStreetMap-Mitwirkende, ODbL.\n"
          "// Orte der Zusatzkarte „Ibiza-Stadt“ (map 'stadt'): rect und Stellen in Feldern (2 m), Aufbau wie js/ibiza/orte.gen.js.\n"
          "// Arten der Stellen: Kopf von tools/stadt/orte.py; Tabelle aller Orte: docs/ibiza/stadt-plan.md.\n"
          "export default {\n" + ",\n".join(f"  {dump(k)}: {dump(v)}" for k, v in K["orte"].items()) + "\n};\n"
          f"// Prüfsumme des Feldrasters (FNV-1a), wie ORTE_STAND\nexport const STAND = {dump({'stadt': fnv(K['rows'])})};\n")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(js, encoding="utf-8", newline="\n")
    n = collections.Counter(k for o in K["orte"].values() for k, v in o["spots"].items() for _ in v)
    print(f"Ortsverzeichnis Stadt: {len(K['orte'])} Orte, {sum(n.values())} Stellen -> {OUT.relative_to(F.ROOT)}")
    print("  " + ", ".join(f"{k} {v}" for k, v in sorted(n.items(), key=lambda q: -q[1])))
    for m in K["meldungen"]: print("  !", m)


if __name__ == "__main__":
    import game
    game.write()
