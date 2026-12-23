"""Die Menschen der Kulisse -> js/quest/ibiza-leute.gen.js (laeuft bei jedem game.write mit, einzeln: python tools/ibiza/leute.py).
Gebacken wird seit v32 menschenleer, aussen wie innen. Jede Stelle, die frueher einen Menschen ins Bild malte, meldet ihn ueber sprites.mensch;
hier werden sie eingesammelt und mit Platz, Ort und Aussehen fuer das Spiel aufgeschrieben (js/quest/ibiza-leute.js zeichnet sie).

LEUTE[karte] = { orte: [id, …], p: [[art, x, y, haut, haar, stoff, hose, merk, maske, licht, ort, platz, px, py], …] } in der Reihenfolge des Malens
  art    Index in ARTEN · x, y Bildpunkt der Fuesse bzw. der Mitte · haut, haar, stoff, hose Farbnummern (-1 = keine)
  merk   mensch: 1 sitzt, 2 von hinten, 4 Kind, dazu 8 * Rolle (ROLLEN) · liegt: Winkel in Grad, +1000 = gross · schwimmt: 1 = Reifen · sonst Hoehe des Moebels
  maske  Nummer in MASKEN: was das Moebel davor verdeckt, -1 = nichts · licht: Helligkeit in Zwanzigsteln (20 = normal)
  ort    Nummer in orte, -1 = keiner · platz: Nummer in PLATZ, -1 = keiner · px, py der Platz in Feldern wie im Ortsverzeichnis
LEUTE.out.dach = Plaetze unter Dach (Hocker der Poolbars): dorthin laeuft, wer vor dem Regen flieht und keine Tuer in der Naehe hat. STOFFE = Farben zu stoff.
MASKEN[i] = Zeilen von oben, je Zeile die verdeckten Spalten als Bits (hexadezimal, links = hoechstes Bit); Breite und Lage: RAHMEN der Art."""
import collections, json, math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import numpy as np
from PIL import Image
import frame as F, pal as P, sprites as SP

OUT = F.ROOT / "js/quest/ibiza-leute.gen.js"
ARTEN = ["mensch", "liegt", "steht", "schwimmt", "publikum", "ruht", "massage", "drueckt", "baby"]
ROLLEN = ["guest", "staff", "chef", "bell", "spa", "anim", "dj", "clean", "robe"]
PLATZ = ["sitz", "theke", "liege", "tagesbett", "becken", "handtuch", "personal", "geraet"]
RAHMEN = {"mensch": (-9, -38, 9, 2), "liegt": (-14, -14, 14, 14), "steht": (-5, -17, 5, 1), "schwimmt": (-8, -7, 8, 6), "publikum": (-3, -9, 3, 1), "ruht": (-12, -40, 12, 40),
          "massage": (-40, -40, 40, 40), "drueckt": (-12, -40, 12, 40), "baby": (-5, -5, 5, 5)}
STOFF = [*SP.SWIM, (252, 252, 252), P.STRAW0]
HOSE = [(70, 90, 130), (230, 220, 200), (60, 60, 66), (190, 80, 70), (240, 240, 236)]
MARKE = (255, 0, 254, 255)


def nr(liste, farbe):
    return -1 if farbe is None else next((i for i, c in enumerate(liste) if tuple(c) == tuple(farbe)), -1)


class Sammler:
    """Statt zu malen, legt jede Person eine Marke in ihren Rahmen; was am Ende keine Marke mehr ist, hat ein Moebel davor verdeckt.
    Liegt die naechste Person darueber, wird der Stand vorher festgehalten (Menschen verdecken sich im Spiel selbst)."""
    def __init__(s): s.l = []

    def __call__(s, d, art, x, y, k):
        im = d._image; x, y = int(round(x)), int(round(y)); a, b, c, e = RAHMEN[art]
        box = (x + a, y + b, x + c + 1, y + e + 1)
        for q in s.l:
            if q["im"] is im and q["box"][0] < box[2] and box[0] < q["box"][2] and q["box"][1] < box[3] and box[1] < q["box"][3]: s.pruefe(q)
        d.rectangle([box[0], box[1], box[2] - 1, box[3] - 1], fill=MARKE)
        s.l.append(dict(im=im, box=box, art=art, x=x, y=y, k=k, zu=np.zeros((e - b + 1, c - a + 1), bool)))

    def pruefe(s, q):
        im = q["im"]; x0, y0, x1, y1 = q["box"]
        cx0, cy0, cx1, cy1 = max(0, x0), max(0, y0), min(im.width, x1), min(im.height, y1)
        if cx1 <= cx0 or cy1 <= cy0: return
        t = np.asarray(im.crop((cx0, cy0, cx1, cy1)).convert("RGBA"))
        q["zu"][cy0 - y0:cy1 - y0, cx0 - x0:cx1 - x0] |= (t[..., :3] != MARKE[:3]).any(axis=2)

    def fertig(s):
        for q in s.l: s.pruefe(q); q["im"] = None
        return s.l


def aussen():
    import props
    R, B = 48, 1024; out = []
    for by in range(math.ceil(F.HP / B)):
        for bx in range(math.ceil(F.WP / B)):
            x0, y0 = bx * B - R, by * B - R; blank = lambda: Image.new("RGBA", (B + 2 * R, B + 2 * R), (0, 0, 0, 0))
            SP.REC = S = Sammler(); props.draw(blank(), blank(), x0, y0); SP.REC = None
            for q in S.fertig():
                if not (R <= q["x"] < B + R and R <= q["y"] < B + R): continue
                q["x"] += x0; q["y"] += y0; q["licht"] = 20; out.append(q)
    out.sort(key=lambda q: q["y"])      # wie props.all_props; ueber Blockgrenzen hinweg
    return out


def innen(r):
    SP.REC = S = Sammler(); r.render(); SP.REC = None
    l = S.fertig()
    for q in l:      # wie das Licht in inroom.Room.render
        g = r.light if r.light < 1 else 1.0
        for px, py, R, k in r.lights:
            g1 = 1 - math.hypot(q["x"] - px, (q["y"] - 12 - py) * 1.25) / R
            g = max(g, (r.light if r.light < 1 else 1.0) + 0.16 * k * (1.0 if g1 > 0.55 else 0.6 if g1 > 0.25 else 0.3 if g1 > 0 else 0))
        q["licht"] = round(g * 20)
    return l


def karte(mid, leute, ORTE, masken, meldung):
    orte = {i: o for i, o in ORTE.items() if o["map"] == mid}
    # Plaetze: erst die, die im Verzeichnis als besetzt stehen (jeder genau einmal), dann die uebrigen
    stellen = [(k, p, oid) for oid, o in orte.items() for k in PLATZ for p in o["spots"].get(k, [])]
    bel = {(oid, p[0], p[1]) for oid, o in orte.items() for p in o["spots"].get("belegt", [])}
    lage = lambda q: (q["x"] / 32, (q["y"] - (8 if q["art"] == "mensch" and q["k"]["sitzt"] else 0)) / 32)
    passt = lambda q: {"mensch": ("personal",) if q["k"].get("rolle") not in ("guest", "robe", None) else ("sitz", "theke", "becken", "liege", "geraet"), "liegt": ("liege", "tagesbett", "handtuch", "geraet"),
                       "publikum": ("sitz",), "ruht": ("liege",), "massage": ("geraet",), "drueckt": ("geraet",)}.get(q["art"], ())
    raster = collections.defaultdict(list)
    for i, (k, p, oid) in enumerate(stellen): raster[int(p[0]) // 2, int(p[1]) // 2].append(i)
    paare = []
    for j, q in enumerate(leute):
        x, y = lage(q); arten = passt(q)
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                for i in raster[int(x) // 2 + a, int(y) // 2 + b]:
                    k, p, oid = stellen[i]
                    d = math.hypot(p[0] - x, p[1] - y)
                    if k in arten and d < (1.6 if k in ("becken", "geraet", "personal") else 0.75): paare.append((d - (1 if (oid, p[0], p[1]) in bel else 0), j, i))
    paare.sort(); wer, was = {}, {}
    for d, j, i in paare:
        if j not in wer and i not in was: wer[j] = i; was[i] = j
    da = {(stellen[i][2], stellen[i][1][0], stellen[i][1][1]) for i in was}
    autos = {(oid, p[0], p[1]) for oid, o in orte.items() for p in o["spots"].get("parkplatz", [])}
    for q in sorted(bel - da - autos): meldung.append(f"{mid}: {q} steht als belegt im Verzeichnis, aber niemand sitzt dort")
    ids, zeilen = list(orte), []
    def ort_bei(x, y):
        best = None
        for oid, o in orte.items():
            x0, y0, x1, y1 = o["rect"]; d = math.hypot(max(x0 - x, 0, x - x1 - 1), max(y0 - y, 0, y - y1 - 1)); fl = (x1 - x0 + 1) * (y1 - y0 + 1)
            if d <= 3 and (best is None or (d, fl) < best[0]): best = ((d, fl), oid)
        return best and best[1]
    benutzt = []
    for j, q in enumerate(leute):
        k = q["k"]; art = q["art"]; s = stellen[wer[j]] if j in wer else None
        oid = s[2] if s else ort_bei(*lage(q))
        if oid and oid not in benutzt: benutzt.append(oid)
        merk = {"mensch": lambda: (1 if k["sitzt"] else 0) + (2 if k["hinten"] else 0) + (4 if k["kind"] else 0) + 8 * ROLLEN.index(k["rolle"]), "liegt": lambda: round(math.degrees(k["ang"])) % 360 + (1000 if k["big"] else 0),
                "schwimmt": lambda: int(k["ring"]), "ruht": lambda: int(k["h"]) + (1000 if k["maske"] else 0), "massage": lambda: int(k["h"]) + 1000 * int(k["w"]), "drueckt": lambda: int(k["h"]), "steht": lambda: 0 if k["hut"] is None else 1 + STOFF.index(tuple(k["hut"]))}.get(art, lambda: 0)()
        zu = q["zu"]
        if art == "mensch": zu[:, :1] = zu[:, -1:] = False; zu[:(0 if k["rolle"] == "chef" else 13 if k["sitzt"] else 8)] = False      # ueber dem Kopf ist nichts zu verdecken
        m = -1
        if zu.any() and art in ("mensch", "liegt", "steht"):
            w = zu.shape[1]; m = masken.setdefault(" ".join(f"{int(''.join('1' if v else '0' for v in row), 2):x}" for row in zu), len(masken))
        zeilen.append([ARTEN.index(art), q["x"], q["y"], nr(P.SKIN, k.get("haut")), nr(P.HAIR, k.get("haar")), nr(STOFF, k.get("stoff")), nr(HOSE, k.get("hose")), merk, m, q["licht"], benutzt.index(oid) if oid else -1,
                       PLATZ.index(s[0]) if s else -1, *(s[1][:2] if s else (round(q["x"] / 32, 2), round(q["y"] / 32, 2)))])
    return dict(orte=benutzt, p=zeilen)


def write(ORTE):
    import rooms
    alt, SP.PEOPLE = SP.PEOPLE, False
    masken, meldung, out = {}, [], {}
    out["out"] = karte("out", aussen(), ORTE, masken, meldung)
    for rid, r in rooms.build().items(): out[rid] = karte(rid, innen(r), ORTE, masken, meldung)
    out["out"]["dach"] = [p[:2] for o in ORTE.values() if o["map"] == "out" for p in o["spots"].get("theke", [])]
    SP.PEOPLE = alt
    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    OUT.write_text("// Erzeugt von tools/ibiza/leute.py (läuft bei jedem Schreiben von js/quest/ibiza.js mit). Nicht von Hand ändern. Aufbau: Kopf von leute.py.\n"
                   "export const LEUTE = {\n" + ",\n".join(f"  {dump(k)}: {dump(v)}" for k, v in out.items() if v["p"]) + "\n};\n"
                   f"export const MASKEN = {dump(list(masken))};\nexport const STOFFE = {dump([c[0] << 16 | c[1] << 8 | c[2] for c in STOFF])};\n", encoding="utf-8", newline="\n")
    for m in meldung: print("  ", m)
    print(f"Leute: {sum(len(v['p']) for v in out.values())} (aussen {len(out['out']['p'])}), {len(masken)} Masken, {OUT.stat().st_size // 1024} KB")
    return out


if __name__ == "__main__":
    import re
    src = (F.ROOT / "js/ibiza/orte.gen.js").read_text(encoding="utf-8")
    write(json.loads(re.search(r"export const ORTE = (\{.*?\n\});", src, re.S).group(1)))
