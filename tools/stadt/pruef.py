"""Selbstpruefung des Stadtplans: python tools/stadt/pruef.py   (bricht mit Fehler ab, wenn etwas nicht stimmt)
Prueft: Pflichtorte und Mindestzahlen aus dem Leitfaden, Plaetze der Parzellen, sechs Tueren, sieben Viertel, Rand, keine begehbare Insel,
jeder Ort vom Anleger, vom Bushalt und vom Taxistand zu Fuss erreichbar (und mit drei Figuren nebeneinander), die Stadtmauer nur an den
Toren durchlaessig und jedes Tor fuer sich, Passpunkte gegen die Koordinaten aus OSM."""
import math, pathlib, sys
from collections import deque
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, scene as S, viertel as V, plan, game

PFLICHT = ("bushalt taxistand anleger kai-west kai-ost yachtsteg-1 yachtsteg-2 yachtsteg-3 faehrterminal obelisk fischerkai mole hippiemarkt placa-riba mercat-vell "
           "placa-constitucio sa-penya vara-de-rey placa-parc portal-taules pati-armes placa-vila placa-sol sant-domingo rathausplatz carrer-major kathedralplatz burg "
           "portal-nou mauergang bastion-santa-llucia bastion-sant-joan bastion-sant-pere bastion-sant-jaume bastion-sant-jordi bastion-sant-bernat bastion-santa-tecla").split()
TUEREN = "stadt-kathedrale stadt-museum stadt-yacht stadt-club stadt-laden stadt-lokal".split()
VIERTEL_SOLL = {"bushalt": "west", "taxistand": "west", "anleger": "hafen", "kai-west": "hafen", "kai-ost": "hafen", "faehrterminal": "hafen", "obelisk": "hafen", "mole": "hafen",
                "fischerkai": "hafen", "hippiemarkt": "marina", "placa-riba": "marina", "sa-penya": "penya", "vara-de-rey": "west", "placa-parc": "west", "mercat-vell": "tor",
                "portal-taules": "tor", "pati-armes": "tor", "placa-vila": "tor", "placa-sol": "tor", "sant-domingo": "tor", "rathausplatz": "tor", "bastion-santa-llucia": "tor",
                "carrer-major": "oben", "kathedralplatz": "oben", "burg": "oben", "bastion-santa-tecla": "oben", "bastion-sant-bernat": "oben", "portal-nou": "mauer",
                "bastion-sant-joan": "mauer", "bastion-sant-pere": "mauer", "bastion-sant-jaume": "mauer", "bastion-sant-jordi": "mauer"}


def bfs(ok, start):
    d = np.full(ok.shape, -1, np.int32); d[start[1], start[0]] = 0; q = deque([tuple(start)])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = x + dx, y + dy
            if 0 <= a < ok.shape[1] and 0 <= b < ok.shape[0] and ok[b, a] and d[b, a] < 0:
                d[b, a] = d[y, x] + 1; q.append((a, b))
    return d


def passpunkte():
    """[(Ort, echter Ort, Breite, Laenge, Feld x, Feld y, Abweichung in Metern)]: Soll = Koordinate aus OSM, Ist = Mitte des Orts (bzw. Tor, Denkmal)"""
    K = game.karte(); out = []
    for o in plan.ORTE:
        if not o.get("ll"): continue
        sp = K["orte"]["stadt." + o["id"]]["spots"]
        k = {"tor": "tor", "denkmal": "denkmal", "mole": "leuchtfeuer", "haltestelle": "halt", "promenade": "denkmal"}.get(o["kind"])
        ist = sp[k][0][:2] if k in sp else [(o["_rect"][0] + o["_rect"][2] + 1) / 2, (o["_rect"][1] + o["_rect"][3] + 1) / 2]
        soll = F.ll2t(*o["ll"])
        out.append((o["id"], o["name"], o["ll"][0], o["ll"][1], round(soll[0], 1), round(soll[1], 1), round(math.hypot(ist[0] - soll[0], ist[1] - soll[1]) * F.RES, 1)))
    return out


def main():
    K = game.karte(); rows = K["rows"]; O = K["orte"]; R = K["raster"]; fehler = []
    walk = np.array([[c in game.WALK or c == "P" for c in r] for r in rows])
    ids = {o["id"] for o in plan.ORTE}
    for p in PFLICHT:
        if p not in ids: fehler.append(f"Pflichtort fehlt: {p}")
    n = {k: sum(1 for o in plan.ORTE if o["kind"] == k) for k in ("laden", "lokal", "stadtbar")}
    if n["laden"] < 16 or n["lokal"] < 12 or n["stadtbar"] < 8: fehler.append(f"zu wenige Parzellen: {n}")
    for o in plan.ORTE:
        sp = O["stadt." + o["id"]]["spots"]
        if o["kind"] in ("laden", "lokal", "stadtbar"):
            need = ("verkauf", "treff", "schlange") if o.get("art") == "decke" else ("tuer", "theke", "schlange", "treff", "personal") + (("verkauf",) if o["kind"] == "laden" else ()) + (("sitz",) if o.get("terr") else ())
            for k in need:
                if k not in sp: fehler.append(f"{o['id']}: Platz {k} fehlt")
        soll = VIERTEL_SOLL.get(o["id"])
        if soll and o["_viertel"] != soll: fehler.append(f"{o['id']}: Viertel {o['_viertel']} statt {soll}")
    # Tueren
    if sorted(K["doors"]) != sorted(TUEREN): fehler.append(f"Türen: {sorted(K['doors'])}")
    for e, (x, y) in K["doors"].items():
        if not any(walk[y + b, x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): fehler.append(f"Tür {e} bei {x}/{y} hat kein begehbares Feld daneben")
    # Viertel, Rand, Inseln
    vf = V.feld()
    for i, name in enumerate(V.NAMEN):
        if not (vf == i).any(): fehler.append(f"Viertel {name} leer")
    if walk[0].any() or walk[-1].any() or walk[:, 0].any() or walk[:, -1].any(): fehler.append("Rand begehbar")
    d0 = bfs(walk, K["start"])
    if (walk & (d0 < 0)).any(): fehler.append(f"begehbare Insel: {int((walk & (d0 < 0)).sum())} Felder")
    # jede Stelle auf oder neben einem erreichbaren Feld; Treffpunkt jedes Orts erreichbar; fett = drei nebeneinander
    fett = R["fett"]; nicht_fett = []
    for oid, o in O.items():
        for k, lst in o["spots"].items():
            for q in lst:
                x, y = int(q[0]), int(q[1])
                if not any(0 <= y + b < F.HT and 0 <= x + a < F.WT and d0[y + b, x + a] >= 0 for a in (-1, 0, 1) for b in (-1, 0, 1)): fehler.append(f"{oid}: {k} {q[:2]} nicht erreichbar")
        if oid == "stadt": continue
        t = o["spots"]["treff"][0]; x, y = int(t[0]), int(t[1])
        if d0[y, x] < 0: fehler.append(f"{oid}: Treffpunkt nicht begehbar")
        elif not fett[max(0, y - 1):y + 2, max(0, x - 1):x + 2].any(): nicht_fett.append(oid)
    # Wege von den drei Ankunftsorten
    wege = {}
    for von in ("anleger", "bushalt", "taxistand"):
        t = O["stadt." + von]["spots"]["halt"][0]; s = (int(t[0]), int(t[1]))
        if not walk[s[1], s[0]]: s = min(((x, y) for y in range(s[1] - 2, s[1] + 3) for x in range(s[0] - 2, s[0] + 3) if walk[y, x]), key=lambda q: (q[0] - t[0]) ** 2 + (q[1] - t[1]) ** 2)
        d = bfs(walk, s)
        for oid, o in O.items():
            if oid == "stadt": continue
            t2 = o["spots"]["treff"][0]
            if d[int(t2[1]), int(t2[0])] < 0: fehler.append(f"von {von} kein Weg nach {oid}")
        wege[von] = {z: int(d[int(O['stadt.' + z]['spots']['treff'][0][1]), int(O['stadt.' + z]['spots']['treff'][0][0])]) for z in ("portal-taules", "kathedralplatz", "burg", "bastion-santa-llucia", "placa-riba", "vara-de-rey")}
    # Stadtmauer: ohne Tore kein Weg hinein, mit jedem Tor einzeln schon
    tk = O["stadt.kathedralplatz"]["spots"]["treff"][0]; ziel = (int(tk[1]), int(tk[0]))
    def torfelder(t):
        out = set()
        for a, b in zip(t["weg"], t["weg"][1:]):
            m = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5))
            for i in range(m + 1):
                tx, ty = F.m2t(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m)
                out |= {(int(tx) + dx, int(ty) + dy) for dx in range(-3, 4) for dy in range(-3, 4)}
        return out
    zu = {t["id"]: torfelder(t) for t in plan.TORE}
    def offen(nur):
        w = walk.copy()
        for tid, fs in zu.items():
            if tid != nur:
                for x, y in fs:
                    if 0 <= x < F.WT and 0 <= y < F.HT: w[y, x] = False
        return bfs(w, K["start"])[ziel] >= 0
    if offen(None): fehler.append("Stadtmauer undicht: Kathedralplatz ohne Tor erreichbar")
    tore = {t["id"]: offen(t["id"]) for t in plan.TORE}
    for tid, ok in tore.items():
        if not ok: fehler.append(f"Tor {tid} führt nicht hinein")
    # der amtliche Weg (nur Portal de ses Taules offen) geht mit drei Figuren nebeneinander bis zur Burg
    w = walk.copy()
    for tid, fs in zu.items():
        if tid != "portal-taules":
            for x, y in fs:
                if 0 <= x < F.WT and 0 <= y < F.HT: w[y, x] = False
    blk = np.zeros_like(w); blk[:-1, :-1] = w[:-1, :-1] & w[1:, :-1] & w[:-1, 1:] & w[1:, 1:]
    db = bfs(blk, K["start"])
    for z in ("portal-taules", "pati-armes", "placa-vila", "kathedralplatz", "burg", "bastion-santa-llucia", "carrer-major", "rathausplatz"):
        t = O["stadt." + z]["spots"]["treff"][0]; x, y = int(t[0]), int(t[1])
        if not (db[max(0, y - 2):y + 2, max(0, x - 2):x + 2] >= 0).any(): fehler.append(f"amtlicher Weg: {z} nicht zu dritt nebeneinander erreichbar")
    pp = passpunkte()
    for p in pp:
        if p[6] > 45: fehler.append(f"Passpunkt {p[0]}: {p[6]} m daneben")
    print(f"Orte {len(O) - 1}, Läden {n['laden']}, Lokale {n['lokal']}, Bars {n['stadtbar']}, Türen {len(K['doors'])}, begehbar {int(walk.sum())}, zu dritt {int(fett.sum())} ({100 * fett.sum() / walk.sum():.1f} %)")
    print("Wege in Feldern:", wege)
    print("Tore einzeln:", tore)
    print("Treffpunkt nur einzeln erreichbar (Gasse dort 1 Feld breit):", nicht_fett or "keiner")
    print("Passpunkte (m):", ", ".join(f"{p[0]} {p[6]}" for p in pp))
    for f in fehler: print("FEHLER", f)
    if fehler: sys.exit(1)
    print("Stadtplan in Ordnung.")


if __name__ == "__main__":
    main()
