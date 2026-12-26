"""Ortsverzeichnis der Stadtkarte -> js/ibiza/orte/stadt.gen.js. Quelle ist plan.ORTE (von Hand) und das Feldraster aus game.py: Jede Stelle
liegt auf einem zu Fuss erreichbaren Feld oder grenzt an eines; sonst wird sie zum naechsten erreichbaren Feld gezogen und gemeldet.
Aufbau wie js/ibiza/orte.gen.js: { 'stadt': ganze Karte, 'stadt.<name>': { name, map: 'stadt', rect: [x0, y0, x1, y1] (Felder, einschliesslich),
kind, tags, teil: 'stadt', spots: { art: [[x, y, …]] } } }. Arten der Stellen in der Stadt:
tuer [x, y(, ziel)] (Feld vor dem Eingang) · personal [x, y, rolle] (im Eingang bzw. hinter der Theke) · theke (Stehplatz am Tresen) · sitz (Terrasse, Bank, Brunnenrand, Mauer) ·
verkauf (Auslage vor dem Laden, Haltepunkt fliegender Haendler) · schlange (Anfang der Schlange) · treff · aussicht [x, y, wohin] · kanone ·
liegeplatz [x, y, laenge in Metern, wie: 'laengs' | 'heck'] (Feld am Kai bzw. Steg, vor dem das Boot liegt) · stand (Marktstand) · halt [x, y, was: 'bus' | 'taxi' | 'boot'] ·
leuchtfeuer · denkmal · brunnen · stadtkatze · stadtmoewe."""
import collections, json, math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, viertel as V, scene as S, plan

RICHT = {"o": (0, -1), "u": (0, 1), "l": (-1, 0), "r": (1, 0)}       # wo das Haus steht: oben, unten, links, rechts vom Feld davor


def fnv(rows):
    """FNV-1a (32 Bit) ueber das Feldraster, wie tools/ibiza/orte.py"""
    h = 0x811C9DC5
    for ch in "\n".join("".join(r) for r in rows).encode("utf-8"):
        h = ((h ^ ch) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def build(rows, R):
    """rows: Feldzeichen (ohne Tueren), R: game.raster(). -> dict(orte, tueren: enter -> Feld der Tuer (im Haus, in der Mauer, im Wasser), meldungen)"""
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

    def fassade(oid, pos, ri, haus=True):
        """vom Feld pos in Richtung ri bis ans Hindernis ruecken -> (x, y, dx, dy) des letzten begehbaren Felds"""
        dx, dy = RICHT[ri]; x, y = int(pos[0]), int(pos[1])
        if not ok(x, y):
            n = naechst(pos[0], pos[1], 5)
            assert n, f"{oid}: kein erreichbares Feld bei {pos}"
            if abs(n[0] - x) + abs(n[1] - y) > 2: meld.append(f"{oid}: Front von {x}/{y} nach {n[0]}/{n[1]} gezogen")
            x, y = n
        for _ in range(14):
            if ok(x + dx, y + dy): x, y = x + dx, y + dy
            else: break
        if haus and rows[y + dy][x + dx] != "#": meld.append(f"{oid}: vor {x}/{y} steht kein Haus (Feld {rows[y + dy][x + dx]!r})")
        return x, y, dx, dy

    orte = collections.OrderedDict()
    orte["stadt"] = dict(name="Ibiza-Stadt", map="stadt", rect=[0, 0, F.WT - 1, F.HT - 1], kind="stadt", tags=["stadt", "draussen"], spots=collections.OrderedDict())
    tueren = {}
    for o in plan.ORTE:
        oid = "stadt." + o["id"]; spots = collections.OrderedDict(); pts = []

        def put(kind, x, y, *extra):
            """Stelle in Feldern; liegt sie weder auf noch neben einem erreichbaren Feld, wird sie zum naechsten erreichbaren gezogen"""
            fx, fy = int(math.floor(x)), int(math.floor(y))
            if not any(ok(fx + a, fy + b) for a in (-1, 0, 1) for b in (-1, 0, 1)):
                n = naechst(x, y, 6)
                if not n: meld.append(f"{oid}: {kind} bei {x:.1f}/{y:.1f} nicht erreichbar, entfällt"); return None
                meld.append(f"{oid}: {kind} von {x:.1f}/{y:.1f} nach {n[0] + 0.5}/{n[1] + 0.5} gezogen"); x, y = n[0] + 0.5, n[1] + 0.5
            spots.setdefault(kind, []).append([round(x, 2), round(y, 2), *extra]); pts.append((x, y))
            return x, y

        if o.get("front"):                                      # Parzelle: Feld vor dem Eingang und Seite des Hauses
            x, y, dx, dy = fassade(oid, *o["front"])
            sx, sy = -dy, dx                                    # entlang der Fassade
            lang = lambda k, d=0: (x + sx * k - dx * d, y + sy * k - dy * d)
            frei = lambda k, d=0: ok(*lang(k, d))
            put("tuer", x + 0.5, y + 0.5, *([o["enter"]] if o.get("enter") else []))
            put("personal", x + 0.5 + dx * 0.55, y + 0.5 + dy * 0.55, {"laden": "verkauf", "lokal": "kellner", "stadtbar": "bar"}.get(o["kind"], "schalter"))
            k1 = 1 if frei(1) else -1
            if frei(k1): put("theke", *[v + 0.5 for v in lang(k1)])
            if o["kind"] != "laden" and frei(2 * k1): put("theke", *[v + 0.5 for v in lang(2 * k1)])
            if o["kind"] == "laden":                            # Auslage: an der Fassade neben der Tuer, sonst gegenueber
                aus = [lang(k) for k in (-k1, -2 * k1, 2 * k1, 3 * k1) if frei(k)][:2] or [lang(k, 1) for k in (-k1, k1, 0) if frei(k, 1)][:1] or [(x, y)]
                for a_ in aus: put("verkauf", a_[0] + 0.5, a_[1] + 0.5)
            q = lang(0, 1) if frei(0, 1) else lang(-k1) if frei(-k1) else (x, y)
            if "schlange" not in o.get("spots", {}): put("schlange", q[0] + 0.5, q[1] + 0.5)      # eigene schlange / treff des Plans ersetzen die abgeleiteten (Lokal 11: sonst auf der Fahrbahn)
            q2 = lang(k1, 1) if frei(k1, 1) else q
            if "treff" not in o.get("spots", {}): put("treff", q2[0] + 0.5, q2[1] + 0.5)
            if o.get("terr"):                                   # Terrasse: von der zweiten Reihe an jedes zweite Feld ein Sitzplatz
                br, tf = o["terr"]
                for d in range(1, tf + 1):
                    for k in range(-(br // 2), br // 2 + 1):
                        a, b = lang(k, d)
                        if ok(a, b) and (k + d) % 2 == 0 and (a, b) not in (q, q2): put("sitz", a + 0.5, b + 0.5)
                if "sitz" not in spots: meld.append(f"{oid}: Terrasse ohne Platz")
            if o.get("enter"): tueren[o["enter"]] = (x + dx, y + dy)
        if o.get("portal"):                                     # Kirchentuer: Feld davor
            x, y, dx, dy = fassade(oid, *o["portal"])
            put("tuer", x + 0.5, y + 0.5, *([o["enter"]] if o.get("enter") else []))
            if o.get("enter"): tueren[o["enter"]] = (x + dx, y + dy)
        if o.get("tuer_bei"):                                   # Tuer in der Mauer oder am Steg (Gangway): das Feld neben dem begehbaren
            x, y, dx, dy = fassade(oid, *o["tuer_bei"], haus=False)
            assert not ok(x + dx, y + dy)
            put("tuer", x + 0.5, y + 0.5, o["enter"]); tueren[o["enter"]] = (x + dx, y + dy)
        for kind, lst in o.get("spots", {}).items():
            for q in lst:
                if kind == "treff" and not ok(int(q[0]), int(q[1])):      # der Treffpunkt liegt immer auf einem begehbaren Feld
                    n = naechst(q[0], q[1], 8)
                    if n: q = (n[0] + 0.5, n[1] + 0.5, *q[2:])
                put(kind, *q)
        if o.get("rect"): x0, y0, x1, y1 = o["rect"]
        else:
            assert pts, f"{oid}: weder Rechteck noch Stellen"
            x0, y0, x1, y1 = min(q[0] for q in pts) - 1, min(q[1] for q in pts) - 1, max(q[0] for q in pts) + 1, max(q[1] for q in pts) + 1
        rect = [max(0, int(math.floor(x0))), max(0, int(math.floor(y0))), min(F.WT - 1, int(math.floor(x1))), min(F.HT - 1, int(math.floor(y1)))]
        mx, my = (rect[0] + rect[2] + 1) / 2, (rect[1] + rect[3] + 1) / 2
        cx, cy = (rect[0] + rect[2]) // 2, (rect[1] + rect[3]) // 2      # dorthin stellt der Rahmen, wer ohne Platz an den Ort versetzt wird (figuren.js stelleVon, dann naheFrei mit 8 Feldern)
        if not any(ok(cx + a, cy + b) for a in range(-8, 9) for b in range(-8, 9)):
            meld.append(f"{oid}: um die Mitte des Rechtecks ({cx}/{cy}) liegt in 8 Feldern kein begehbares Feld; wer ohne Platz dorthin versetzt wird, steht im Festen")
        if "treff" not in spots:
            n = naechst(mx, my, 8, True) or naechst(mx, my, 14)
            if n: spots["treff"] = [[n[0] + 0.5, n[1] + 0.5]]
            else: meld.append(f"{oid}: kein erreichbares Feld im Ort")
        vi = o.get("viertel") or V.von_feld(*(spots["treff"][0][:2] if "treff" in spots else (mx, my)))
        tags = list(dict.fromkeys(["stadt", "viertel-" + vi] + ([o["art"]] if o.get("art") else []) + list(o.get("tags", ()))))
        orte[oid] = dict(name=o["name"], map="stadt", rect=rect, kind=o["kind"], tags=tags, teil="stadt", spots=spots)
        o["_viertel"] = vi; o["_rect"] = rect; o["_spots"] = spots
    # Stellen ohne eigenen Ort: Baenke aus OSM, Katzen, Moewen -> kleinster Ort, in dessen Rechteck sie liegen, sonst 'stadt'
    lose = [("sitz", *F.m2t(*b["node"])) for b in S.nodes(lambda t: t.get("amenity") == "bench") if F.X0 < b["node"][0] < F.X1 and F.Y0 < b["node"][1] < F.Y1]
    lose += [(k, q[0], q[1]) for k, lst in plan.STADT_SPOTS_FELD.items() for q in lst]
    for kind, x, y in lose:
        if kind == "sitz" and rows[int(y)][int(x)] == "_": continue          # Bank aus OSM, die im Feldraster auf der Fahrbahn landet (258/17 vor der Mauer): entfaellt
        if not any(ok(int(x) + a, int(y) + b) for a in (-1, 0, 1) for b in (-1, 0, 1)):
            n = naechst(x, y, 6)
            if not n: continue
            x, y = n[0] + 0.5, n[1] + 0.5
        best = None
        for oid, O_ in orte.items():
            x0, y0, x1, y1 = O_["rect"]
            if oid != "stadt" and O_["kind"] not in ("laden", "lokal", "stadtbar") and x0 <= x < x1 + 1 and y0 <= y < y1 + 1:
                a = (x1 - x0 + 1) * (y1 - y0 + 1)
                if best is None or a < best[0]: best = (a, oid)
        orte[best[1] if best else "stadt"]["spots"].setdefault(kind, []).append([round(x, 2), round(y, 2)])
    for t in plan.TUEREN:
        if t["enter"] not in tueren: meld.append(f"Tür {t['enter']}: kein Ort mit enter")
    return dict(orte=orte, tueren=tueren, meldungen=meld)


def bericht(K):
    """Geschrieben wird ueber tools/ibiza/zusatz.py (game.write); hier nur die Zaehlung und die Meldungen"""
    n = collections.Counter(k for o in K["orte"].values() for k, v in o["spots"].items() for _ in v)
    print(f"Ortsverzeichnis Stadt: {len(K['orte'])} Orte, {sum(n.values())} Stellen")
    print("  " + ", ".join(f"{k} {v}" for k, v in sorted(n.items(), key=lambda q: -q[1])))
    for m in K["meldungen"]: print("  !", m)


if __name__ == "__main__":
    import game
    game.write()
