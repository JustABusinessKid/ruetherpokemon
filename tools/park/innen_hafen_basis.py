"""Grundlage der Innenraeume der Hafenstadt (Park „Imaginelane“, Stufe 8): Geometrie aus tools/park/data/imaginelane-karte.json und ein Raum des
Raumbaukastens (tools/ibiza/inroom.py), der in den Umriss eines Gebaeudes passt.

Vertrag (docs/park/innen-hafen.md):
- Feld (i, j) der Karte = Aussenfeld (x0 + i, y0 + j) des rechteck der JSON, 1 Feld = 1,28 m. Die Karte ist so gross wie das rechteck.
- Der Umriss (umriss_meter) wird gerastert: Ein Feld gehoert zum Gebaeude, wenn mindestens die Haelfte seiner Flaeche im Umriss liegt (SCHWELLE). Der Rand
  dieser Felder ist die Aussenwand (Wandstaerke nach innen), alles ausserhalb ist Wand bzw. leer.
- Ueber einer Nordwand stehen ausserhalb des Umrisses noch die obere Wandflaeche und die Mauerkrone (Schraegsicht: die Wand ragt nach oben ins Bild).
  Das sind Wandfelder ausserhalb des Umrisses, begehbar wird dadurch nichts.
- Der Ausgang liegt auf dem Wandfeld, das dem Tuerfeld der JSON am naechsten ist; er darf auch in einer Nordwand liegen (das kann inroom.Room nicht).
tools/ibiza/* wird nur gelesen und importiert."""
import json, math, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "ibiza"))
import pal as P
from inroom import Room, Plan, T

FELD = 1.28
N4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
SCHWELLE = {"leuchtturm": 0.6}      # Anteil eines Feldes im Umriss, ab dem es zum Gebaeude gehoert; beim runden Turm 0,6, sonst haengt im Osten ein einzelnes Feld ueber
_KARTE = None


def karte():
    global _KARTE
    if _KARTE is None: _KARTE = json.loads((HIER / "data" / "imaginelane-karte.json").read_text(encoding="utf-8"))
    return _KARTE


def _drin(px, py, poly):
    c = False; n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1: c = not c
    return c


def geo(kennung, S=8):
    """Geometrie eines Gebaeudes der JSON in Feldern seiner Karte: x0, y0 (Ursprung aussen), w, h, innen (Felder im Umriss), tuer (Tuerfeld aussen,
    lokal; None, wenn die JSON keines nennt), tuer_aussen, treppen [(x, y, name)] = Treppen der Servicegaenge, die im Umriss liegen."""
    K = karte(); o = K["aussen"]["orte"][kennung]
    x0, y0, x1, y1 = o["rechteck"]; w, h = x1 - x0 + 1, y1 - y0 + 1
    poly = [(x / FELD, y / FELD) for x, y in o["umriss_meter"]]
    innen = {(i, j) for j in range(h) for i in range(w)
             if sum(_drin(x0 + i + (a + 0.5) / S, y0 + j + (b + 0.5) / S, poly) for a in range(S) for b in range(S)) >= SCHWELLE.get(kennung, 0.5) * S * S}
    t = K["aussen"]["gebaeude_eingang"].get(kennung)
    treppen = [(d["feld"][0] - x0, d["feld"][1] - y0, d["name"]) for d in K["innen"]["servicegaenge"]["tueren"] if (d["feld"][0] - x0, d["feld"][1] - y0) in innen]
    return dict(kennung=kennung, name=o["name"], x0=x0, y0=y0, w=w, h=h, innen=innen, tuer=t and (t[0] - x0, t[1] - y0), tuer_aussen=t and list(t), treppen=treppen,
                hoehe=o.get("hoehe_m"), flaeche=o.get("flaeche_m2"))


class Umriss(Plan):
    """Plan in der Groesse des rechteck: Boden '.' im Umriss, Aussenwand '#' auf dessen Rand, ausserhalb ' ' (leer).
    boden = Bodenfelder des leeren Gebaeudes, ring = Felder der Aussenwand."""
    def __init__(s, kennung, hoch=True):
        G = geo(kennung); s.geo = G; s.w, s.h = G["w"], G["h"]
        s.g = [[" "] * s.w for _ in range(s.h)]
        ins = G["innen"]; s.boden, s.ring = set(), set()
        for (x, y) in ins:
            if all((x + a, y + b) in ins for a, b in N4): s.g[y][x] = "."; s.boden.add((x, y))
            else: s.g[y][x] = "#"; s.ring.add((x, y))
        if hoch:      # Nordwand zwei Felder hoch und mit Krone zeigen (liegt ausserhalb des Umrisses)
            for (x, y) in sorted(s.ring):
                if (x, y + 1) in s.boden:
                    for k in (1, 2):
                        if y - k >= 0 and s.g[y - k][x] == " ": s.g[y - k][x] = "#"

    def ausgang(s, feld=None, seite=None):
        """Ausgang 'x' auf das Wandfeld, das dem Tuerfeld der JSON (oder feld, lokal) am naechsten liegt und an Boden grenzt -> (x, y)"""
        tx, ty = feld or s.geo["tuer"]
        def ok(c):
            x, y = c
            if seite: a, b = {"s": (0, -1), "n": (0, 1), "w": (1, 0), "e": (-1, 0)}[seite]; return (x + a, y + b) in s.boden
            return any((x + a, y + b) in s.boden for a, b in N4)
        x, y = min((c for c in s.ring if ok(c)), key=lambda c: (math.hypot(c[0] - tx, c[1] - ty), c[1], c[0]))
        s.g[y][x] = "x"; s.aus = (x, y)
        return x, y

    def _setz(s, x, y, text, dx, dy, soll, was):
        for i, c in enumerate(text):
            if c == "·": continue
            a, b = x + i * dx, y + i * dy
            assert 0 <= a < s.w and 0 <= b < s.h and s.g[b][a] in soll, f"{s.geo['kennung']}: {was} {c!r} bei {a},{b} steht auf {s.g[b][a]!r}"
            s.g[b][a] = c
        return s

    def m(s, x, y, text):
        """Moebel oder Bodenart in eine Zeile setzen; jedes Feld muss freier Boden sein ('·' laesst aus)"""
        return s._setz(x, y, text, 1, 0, ".", "Moebel")

    def mv(s, x, y, text): return s._setz(x, y, text, 0, 1, ".", "Moebel")

    def wd(s, x, y, text):
        """Wanddeko oder Tuer in eine Zeile setzen; jedes Feld muss Wand sein"""
        return s._setz(x, y, text, 1, 0, "#", "Wandstueck")

    def wv(s, x, y, text): return s._setz(x, y, text, 0, 1, "#", "Wandstueck")

    def mauer(s, x0, y0, x1, y1):
        """Innenwand; jedes Feld muss freier Boden oder schon Wand sein"""
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                assert s.g[y][x] in ".#", f"{s.geo['kennung']}: Mauer bei {x},{y} steht auf {s.g[y][x]!r}"
                s.g[y][x] = "#"
        return s

    def zeig(s):
        print("    " + "".join(str(i % 10) for i in range(s.w)))
        for j, r in enumerate(s.g): print(f"{j:3d} " + "".join(r))


# ---------- Tueren in der Wand ----------
def tuerbild(art="holz", farbe=(124, 84, 52)):
    """Tuer als Wanddeko. Auf einer Wandflaeche (Nordwand) steht sie aufrecht, in einer Seiten- oder Suedwand liegt eine Schwelle in der Mauer.
    art: holz (Bohlentuer) · ausgang (zweifluegelig, gruenes Schild) · treppe (Stahltuer zum Servicegang) · aufzug (Lastenaufzug) ·
    privat (Messingaufzug) · gondel (Schiebetuer mit Bullauge) · wendel (Luke zur Wendeltreppe)"""
    INK = P.INK

    def deco(room, d, im, px, py, pw, ph):
        cx, cy = int(px // T), int(py // T)
        if not room.facerow(cx, cy):                    # Krone: Durchgang von oben
            a, b, c, e = px + 2, py + 2, px + pw - 3, py + T - 3
            col = {"treppe": (150, 154, 162), "aufzug": (176, 180, 188), "privat": (206, 170, 92), "gondel": (150, 110, 70)}.get(art, farbe)
            d.rectangle([a, b, c, e], fill=col, outline=INK)
            for q in range(int(a) + 5, int(c), 6): d.line([(q, b + 1), (q, e - 1)], fill=tuple(int(v * 0.78) for v in col))
            d.rectangle([a + 2, b + 2, c - 2, b + 5], fill=(40, 150, 90) if art == "ausgang" else (236, 200, 90) if art in ("treppe", "aufzug") else tuple(min(255, v + 40) for v in col))
            return
        a, c = px + 3, px + pw - 4; e = py + ph - 1; b = py + (14 if ph > T else 4)
        if art in ("treppe", "aufzug"):
            st = (150, 154, 162) if art == "treppe" else (188, 192, 198)
            d.rectangle([a - 2, b - 3, c + 2, e], fill=(84, 88, 96), outline=INK); d.rectangle([a, b, c, e], fill=st, outline=INK)
            if art == "aufzug":
                d.line([((a + c) // 2, b), ((a + c) // 2, e)], fill=INK); d.rectangle([c - 3, b + 6, c - 1, b + 12], fill=(250, 160, 60))
            else:
                d.rectangle([a + 3, b + 3, c - 3, b + 9], fill=(236, 200, 90), outline=INK)
                for q in range(int(a) + 5, int(c) - 3, 6): d.line([(q, b + 4), (q + 3, b + 8)], fill=INK)
                d.rectangle([c - 6, (b + e) // 2 - 1, c - 3, (b + e) // 2 + 2], fill=(60, 62, 70))
                for v in range(int(e) - 9, int(e) - 1, 3): d.line([(a + 3, v), (c - 3, v)], fill=(110, 114, 122))     # Stufen angedeutet
        elif art == "privat":
            d.rectangle([a - 2, b - 4, c + 2, e], fill=(120, 84, 40), outline=INK); d.rectangle([a, b, c, e], fill=(214, 178, 96), outline=INK)
            d.line([((a + c) // 2, b), ((a + c) // 2, e)], fill=(120, 84, 40)); d.rectangle([a + 2, b + 2, c - 2, e - 2], outline=(246, 220, 150))
            d.ellipse([(a + c) // 2 - 4, b - 11, (a + c) // 2 + 4, b - 4], fill=(40, 34, 30), outline=INK); d.point(((a + c) // 2, b - 8), fill=(255, 220, 120))
        elif art == "gondel":
            d.rectangle([a - 2, b - 3, c + 2, e], fill=(84, 60, 40), outline=INK); d.rectangle([a, b, c, e], fill=(150, 44, 40), outline=INK)
            d.ellipse([(a + c) // 2 - 6, b + 5, (a + c) // 2 + 6, b + 17], fill=(170, 214, 232), outline=(206, 170, 92), width=2)
            d.line([(a + 2, e - 6), (c - 2, e - 6)], fill=(206, 170, 92), width=2)
        elif art == "wendel":
            d.rectangle([a - 2, b - 3, c + 2, e], fill=(60, 62, 70), outline=INK); d.rectangle([a, b, c, e], fill=(36, 34, 38), outline=INK)
            for i, v in enumerate(range(int(e) - 4, int(b) + 2, -5)): d.line([(a + 2 + i * 2, v), (c - 2, v)], fill=(150, 154, 162), width=2)
            d.line([(a + 2, b + 2), (a + 2, e - 2)], fill=(206, 170, 92), width=2)
        else:
            d.rectangle([a - 3, b - 3, c + 3, e], fill=tuple(int(v * 0.62) for v in farbe), outline=INK); d.rectangle([a, b, c, e], fill=farbe, outline=INK)
            if art == "ausgang": d.line([((a + c) // 2, b), ((a + c) // 2, e)], fill=INK)
            for q in range(int(a) + 4, int(c), 5): d.line([(q, b + 1), (q, e - 1)], fill=tuple(int(v * 0.82) for v in farbe))
            for v in (b + 5, e - 6): d.line([(a + 1, v), (c - 1, v)], fill=(50, 50, 56), width=2)          # Eisenbaender
            d.ellipse([c - 7, (b + e) // 2 - 2, c - 3, (b + e) // 2 + 2], fill=(214, 178, 96), outline=INK)
            if art == "ausgang":
                d.rectangle([a + 3, b - 12, c - 3, b - 4], fill=(40, 150, 90), outline=INK); d.rectangle([a + 7, b - 9, c - 9, b - 7], fill=(250, 250, 250))
                room.lamp((a + c) / 2, e + 10, 44, 0.6)
    return deco


class Raum(Room):
    """inroom.Room mit einem Ausgang 'x' in beliebiger Wand (auch Nordwand, auch eingerueckt) und frei waehlbarem Startfeld.
    start = linkes oberes Feld des 2 x 2 Felder grossen Startplatzes (Vorgabe: vor dem Ausgang); seite erzwingt die Wand des Ausgangs (s, n, w, e)."""
    def __init__(s, name, plan, start=None, seite=None, tuer="ausgang", **kw):
        rows = [list(r) for r in plan.strip("\n").split("\n")]
        w = max(len(r) for r in rows); rows = [r + [" "] * (w - len(r)) for r in rows]
        ex, ey = next((x, y) for y, r in enumerate(rows) for x, c in enumerate(r) if c == "x")
        fest = set("# ") | set(kw.get("walls") or {})
        frei = lambda x, y: 0 <= y < len(rows) and 0 <= x < w and rows[y][x] not in fest
        side = seite or ("s" if frei(ex, ey - 1) else "n" if frei(ex, ey + 1) else "w" if frei(ex + 1, ey) else "e")
        px, py = start or {"s": (ex - 1, ey - 2), "n": (ex - 1, ey + 1), "w": (ex + 1, ey - 1), "e": (ex - 2, ey - 1)}[side]
        rows[ey][ex] = "#"
        s.exit = (px + 1, py + 2)                      # so legt Room den Startplatz auf (px..px+1, py..py+1)
        Room.__init__(s, name, "\n".join("".join(r) for r in rows), **kw)
        s.exit, s.side = (ex, ey), side
        s.g[ey][ex] = "x"
        s.labels[-1] = [ex + 0.5, ey + (1.6 if side == "n" else -0.6), "Ausgang"] if side in "sn" else [ex + (1.6 if side == "w" else -0.6), ey - 0.6, "Ausgang"]
        if side == "n":
            oben = ey - 1 if s.facerow(ex, ey - 1) == 2 else ey
            s.wallart.append((tuerbild(tuer), ex, oben, 1, 1, {}))

    def render(s):
        if s.side != "n": return Room.render(s)
        e, s.exit = s.exit, (-9, -9)                   # den Tuerrahmen der Suedwand nicht malen: Die Tuer der Nordwand malt die Wanddeko
        try: return Room.render(s)
        finally: s.exit = e

    def stelle(s, art, x, y, *mehr):
        """Stelle in Feldern (Kommazahl) statt in Pixeln"""
        s.spot(art, x * T, y * T, *mehr)
        return s


def felder(room):
    """Kennzahlen eines fertigen Raums: begehbare Felder, Wasserfelder, Moebelfelder"""
    g = room.g
    return dict(boden=sum(c in ".P" for r in g for c in r), wasser=sum(c == "W" for r in g for c in r), moebel=sum(c == "H" for r in g for c in r))


def belag(room, x0, y0, x1, y1, art):
    """Bodenart eines Feldrechtecks nachtraeglich setzen (auch unter Moebeln); Waende, der leere Rand und Wasser bleiben"""
    import inroom
    for y in range(max(0, y0), min(room.h - 1, y1) + 1):
        for x in range(max(0, x0), min(room.w - 1, x1) + 1):
            if room.kind[y][x] not in ("wall", "void") and room.kind[y][x] not in inroom.SCENERY: room.kind[y][x] = art
    return room
