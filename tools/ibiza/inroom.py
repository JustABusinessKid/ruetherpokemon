"""Innenraum der Ibiza-Welt aus einem ASCII-Plan: 1 Feld = 1,25 m = 32 px.
Plan-Zeichen: '#' Wand, ' ' aussen, '.' Standardboden, 'x' Ausgang (in der Suedwand), Ziffern = Anker fuer Schilder (begehbar).
floors: Zeichen -> Bodenart; legend: Zeichen -> dict(item=fn, floor=Art|None, walk=bool, **kw) (gleiche Zeichen nebeneinander = ein Stueck);
walls: Zeichen -> dict(deco=fn|None, style=Wandstil, **kw) (zaehlt als Wand, Deko haengt auf der Wandflaeche).
Waende mit Boden suedlich davon zeigen ihre Flaeche (bis zu 2 Felder hoch), alles andere ist Mauerkrone.
render() -> (base RGBA, top RGBA); .g = Kollisionsraster (# Wand, H Moebel, W Wasser, . begehbar, x Ausgang, P Start); .labels."""
import math
import numpy as np
from PIL import Image, ImageDraw
import noise as N, pal as P, sprites as SP

T = 32
BG = (42, 36, 30)
CAP, CAPL = (62, 55, 49), (96, 86, 76)


def dark(c, f=0.75):
    return tuple(int(v * f) for v in c[:3])


def lite(c, a=28):
    return tuple(min(255, v + a) for v in c[:3])


# Bodenarten: Name -> (hell, mittel, dunkel) + Muster in _floor
FLOORS = {
    "stone": ((248, 241, 224), (240, 231, 211), (220, 208, 184)), "marble": ((250, 248, 244), (240, 237, 232), (212, 208, 204)),
    "wood": ((226, 194, 146), (212, 178, 130), (178, 144, 100)), "oak": ((196, 150, 100), (182, 136, 88), (146, 106, 66)),
    "darkwood": ((124, 88, 60), (108, 76, 52), (80, 54, 36)), "herring": ((214, 178, 128), (198, 162, 114), (164, 130, 90)),
    "carpet": ((146, 62, 60), (130, 54, 54), (104, 40, 42)), "bluecarpet": ((70, 104, 150), (60, 92, 136), (44, 72, 112)),
    "greycarpet": ((148, 150, 156), (136, 138, 144), (112, 114, 120)), "sandcarpet": ((214, 196, 164), (202, 184, 152), (176, 158, 128)),
    "grey": ((196, 198, 198), (182, 184, 186), (154, 156, 160)), "slate": ((120, 124, 130), (108, 112, 118), (86, 90, 96)),
    "terra": (P.T0, P.T1, P.T2), "deck": (P.W0, P.W1, P.W2), "teal": ((98, 172, 168), (86, 158, 154), (64, 130, 128)),
    "kitchen": ((244, 244, 240), (226, 228, 226), (170, 174, 178)), "bath": ((226, 238, 240), (206, 224, 228), (160, 186, 194)),
    "bw": ((238, 234, 226), (44, 44, 50), (170, 166, 158)), "rubber": ((70, 74, 82), (60, 64, 72), (44, 48, 54)),
    "mats": (P.RED, P.BLUE, P.YELLOW), "paving": (P.P0, P.P1, P.P3), "sand": (P.Y0, P.Y1, P.Y2), "grass": (P.G1, P.G2, P.G3),
    "sea": (P.M1, P.M2, P.M3), "pool": (P.O1, P.O2, P.O3), "pond": (P.L1, P.L2, P.L3), "asphalt": (P.A0, P.A1, P.A2),
    "honey": ((236, 190, 120), (224, 174, 104), (190, 140, 78)), "greymarble": ((240, 240, 238), (232, 233, 232), (218, 221, 222)),
    "brickfloor": ((206, 122, 84), (190, 106, 72), (150, 80, 54)), "greywood": ((176, 172, 164), (160, 156, 150), (126, 122, 118)),
    "multiwood": ((196, 150, 100), (150, 104, 70), (96, 66, 46)), "chevron": ((236, 200, 110), (150, 154, 160), (40, 42, 48)),
    "travertine": ((240, 226, 196), (230, 214, 182), (200, 182, 148)), "platform": ((170, 124, 84), (150, 106, 70), (104, 72, 46)),
    "lily": (P.L1, (96, 150, 110), (60, 110, 80)), "salt": ((236, 214, 222), (206, 212, 228), (176, 190, 214)),
    # v31: Flachdach (Kies, weisse Dachbahn), Glasdach und Blick in die Tiefe (beide nicht begehbar), Treppenstufen
    "gravel": ((150, 158, 142), (138, 146, 130), (116, 124, 110)), "roofwhite": ((238, 238, 232), (226, 226, 220), (196, 196, 190)),
    "glassroof": ((150, 196, 220), (96, 140, 176), (52, 76, 110)), "tiefe": ((96, 100, 96), (80, 84, 82), (60, 64, 64)),
    "stairs": ((206, 206, 202), (186, 186, 182), (140, 140, 138)),
}
SCENERY = {"sea", "pool", "pond", "lily", "salt", "glassroof", "tiefe"}          # nicht begehbar
# Wandstile: Name -> (Flaeche, Sockelzone oder None, Fussleiste, Muster)
WALLS = {
    "cream": ((248, 240, 222), (232, 220, 196), (176, 160, 132), None), "white": ((250, 249, 245), None, (190, 188, 180), None),
    "panel": ((250, 238, 204), (240, 224, 184), (190, 170, 130), "panel"), "brick": ((158, 74, 58), None, (92, 44, 36), "brick"),
    "teal": ((64, 176, 170), None, (40, 120, 118), None), "wood": ((214, 150, 86), (196, 130, 70), (130, 84, 46), "panel"),
    "dark": ((70, 66, 70), (56, 52, 58), (36, 34, 38), None), "grey": ((206, 208, 208), (180, 182, 186), (130, 134, 140), "tile"),
    "mex": ((222, 142, 84), (196, 110, 66), (120, 62, 40), None), "green": ((118, 150, 120), (96, 128, 100), (60, 86, 66), None),
    "stonewall": ((206, 190, 160), None, (140, 124, 98), "stone"), "tile": ((236, 244, 246), None, (150, 180, 190), "tile"),
    "slat": ((176, 126, 78), None, (110, 74, 44), "slat"), "kids": ((255, 226, 130), (110, 196, 220), (60, 140, 170), None),
    "glass": ((178, 222, 236), None, (230, 234, 236), "glass"), "sauna": ((206, 160, 104), None, (150, 108, 64), "slat"),
    "hedge": (P.V2, None, P.V4, "hedge"), "lowwall": ((250, 249, 245), None, (200, 196, 186), None), "bamboo": ((206, 170, 100), None, (140, 110, 60), "slat"),
    "orange": ((236, 160, 90), (214, 132, 66), (150, 90, 44), "panel"), "black": ((30, 30, 36), None, (18, 18, 22), "slat"),
    "azulejo": ((244, 240, 228), None, (150, 160, 170), "azulejo"), "dona": ((226, 150, 92), (74, 50, 36), (40, 28, 20), "panel"),
    "perf": ((236, 212, 172), (250, 250, 248), (190, 170, 130), "perf"),
    "slate": ((52, 54, 60), None, (30, 32, 36), "stone"), "slatwood": ((206, 160, 104), None, (140, 100, 60), "slat"),
    "cowhide": ((236, 234, 228), (74, 50, 36), (40, 28, 20), "cowhide"), "damask": ((240, 226, 186), (244, 244, 240), (200, 196, 186), "damask"),
    "yellowblue": ((240, 176, 76), (238, 200, 110), (60, 96, 170), "bluestripe"), "bluetile": ((170, 196, 208), None, (120, 150, 166), "tile"),
    "sketch": ((250, 250, 248), None, (200, 200, 196), "sketch"), "stonetile": ((226, 214, 190), None, (170, 156, 130), "stone"),
    "redochre": ((190, 84, 60), None, (120, 50, 36), None), "wing": ((250, 250, 248), None, (196, 196, 190), "wing"), "partition": ((226, 222, 212), None, (150, 146, 136), "slat"),
}
OUTDOOR = ("hedge", "lowwall", "bamboo")      # Kronen dieser Stile sind keine dunkle Mauer, sondern Hecke/Maeuerchen


class Room:
    def __init__(s, name, plan, floor="stone", floors=None, legend=None, walls=None, wall="cream", labels=None, light=1.0, exit_to="back"):
        rows = plan.strip("\n").split("\n")
        s.w = max(len(r) for r in rows); s.h = len(rows)
        s.plan = [list(r.ljust(s.w)) for r in rows]
        s.name, s.wallstyle = name, wall
        FL = {".": floor, **(floors or {})}; LG = legend or {}; WD = walls or {}
        s.kind = [[None] * s.w for _ in range(s.h)]            # "void" | "wall" | Bodenart
        s.wstyle = [[wall] * s.w for _ in range(s.h)]
        s.g = [["#"] * s.w for _ in range(s.h)]
        s.items, s.tops, s.lights, s.labels, s.wallart = [], [], [], [], []
        s.doors, s.doorcells = {}, []
        s.spots, s.zones = {}, []     # Stellen und Teilbereiche fuers Ortsverzeichnis (orte.py)
        need = []
        for y in range(s.h):
            for x in range(s.w):
                c = s.plan[y][x]
                if c == " ": s.kind[y][x] = "void"
                elif c == "#" or c in WD:
                    s.kind[y][x] = "wall"
                    if c in WD and WD[c].get("style"): s.wstyle[y][x] = WD[c]["style"]
                    if c in WD and WD[c].get("enter"):      # Tuer in einen anderen Raum oder nach draussen (game.py -> legend.enter)
                        s.g[y][x] = c; s.doors[c] = {k: WD[c][k] for k in ("enter", "name", "at", "getarnt", "ohneWeg") if k in WD[c]}; s.doorcells.append((x, y))
                elif c == "x": s.kind[y][x] = "wall"; s.g[y][x] = "x"; s.exit = (x, y)
                elif c in FL: s.kind[y][x] = FL[c]
                elif c in LG and LG[c].get("floor"): s.kind[y][x] = LG[c]["floor"]
                else: need.append((x, y))
        # Moebelfelder ohne eigene Bodenart erben vom naechsten Bodenfeld
        guard = 0
        while need and guard < 60:
            guard += 1; rest = []
            for x, y in need:
                nb = [s.kind[b][a] for a, b in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)) if 0 <= a < s.w and 0 <= b < s.h and s.kind[b][a] not in (None, "void", "wall")]
                if nb: s.kind[y][x] = nb[0]
                else: rest.append((x, y))
            need = rest
        for x, y in need: s.kind[y][x] = floor
        for y in range(s.h):
            for x in range(s.w):
                k = s.kind[y][x]
                if k not in ("void", "wall"): s.g[y][x] = "W" if k in SCENERY else "."
        # zusammenhaengende Stuecke gleicher Zeichen (Rechtecke, zeilenweise wachsend)
        done = [[False] * s.w for _ in range(s.h)]
        for y in range(s.h):
            for x in range(s.w):
                c = s.plan[y][x]
                if done[y][x] or (c not in LG and c not in WD and not c.isdigit()): continue
                x1 = x
                while x1 + 1 < s.w and s.plan[y][x1 + 1] == c and not done[y][x1 + 1]: x1 += 1
                y1 = y
                while y1 + 1 < s.h and all(s.plan[y1 + 1][a] == c and not done[y1 + 1][a] for a in range(x, x1 + 1)): y1 += 1
                for b in range(y, y1 + 1):
                    for a in range(x, x1 + 1): done[b][a] = True
                w, h = x1 - x + 1, y1 - y + 1
                if c.isdigit():
                    if labels and c in labels: s.labels.append([round(x + w / 2, 2), round(y + 0.5, 2), labels[c]])
                elif c in WD:
                    e = WD[c]
                    if e.get("deco"):
                        n = e.get("split") or w          # lange Laeufe in Stuecke dieser Breite teilen
                        for q in range(0, w, n):
                            s.wallart.append((e["deco"], x + q, y, min(n, w - q), h, {k: v for k, v in e.items() if k not in ("deco", "style", "split", "enter", "name", "at", "getarnt", "ohneWeg")}))
                else:
                    e = LG[c]
                    if not e.get("walk"):
                        for b in range(y, y1 + 1):
                            for a in range(x, x1 + 1): s.g[b][a] = "H"
                    if e.get("item"):
                        n = e.get("split") or w
                        for q in range(0, w, n): e["item"](s, x + q, y, min(n, w - q), h, **{k: v for k, v in e.items() if k not in ("item", "floor", "walk", "split")})
        ex, ey = s.exit
        s.side = "w" if ex == 0 else "e" if ex == s.w - 1 else "s"
        cells = {"s": [(ex + a, ey - b) for a in (-1, 0) for b in (1, 2)], "w": [(ex + a, ey + b) for a in (1, 2) for b in (-1, 0)],
                 "e": [(ex - a, ey + b) for a in (1, 2) for b in (-1, 0)]}[s.side]
        for cx, cy in cells:
            assert s.g[cy][cx] == ".", f"{name}: Startfeld {cx},{cy} ist nicht frei"
            s.g[cy][cx] = "P"
        s.labels.append([ex + 0.5, ey - 0.6, "Ausgang"] if s.side == "s" else [ex + (1.6 if s.side == "w" else -0.6), ey - 1.6, "Ausgang"])
        s.light = light
        s.exit_to = exit_to          # Ziel des Ausgangs x: "back" = Aussentuer, sonst Raum-Kennung

    # ---------- Befehle der Moebel ----------
    def add(s, ybottom, fn): s.items.append((ybottom, len(s.items), fn))
    def top(s, fn): s.tops.append(fn)
    def lamp(s, px, py, r=70, k=1.0): s.lights.append((px, py, r, k))

    def spot(s, kind, px, py, *extra, occ=False):
        """Stelle fuers Ortsverzeichnis (orte.py): Art, Lage in Pixeln (wird zu Feldern); occ = dort ist schon ein Gast gemalt"""
        p = [round(px / T, 2), round(py / T, 2)]
        s.spots.setdefault(kind, []).append(p + list(extra))
        if occ: s.spots.setdefault("belegt", []).append(p)

    def zone(s, zid, name, kind, rect, *tags):
        """Teilbereich des Raums als eigener Ort: rect = (x0, y0, x1, y1) in Feldern, einschliesslich"""
        s.zones.append((zid, name, kind, list(tags), rect))
        return s

    def facerow(s, x, y):
        """0 = keine Flaeche (Krone), 1 = untere Flaeche, 2 = obere Flaeche"""
        wall = lambda a, b: 0 <= a < s.w and 0 <= b < s.h and s.kind[b][a] == "wall"
        fl = lambda a, b: 0 <= a < s.w and 0 <= b < s.h and s.kind[b][a] not in ("wall", "void")
        if not wall(x, y): return 0
        if fl(x, y + 1): return 1
        if wall(x, y + 1) and fl(x, y + 2): return 2
        return 0

    # ---------- Zeichnen ----------
    def render(s):
        W, H = s.w * T, s.h * T
        Y, X = np.mgrid[0:H, 0:W]
        tx, ty = X // T, Y // T
        kind = np.array(s.kind, dtype=object)[ty, tx]
        rgb = np.zeros((H, W, 3), np.uint8); rgb[:] = BG
        for k in set(np.array(s.kind, dtype=object).ravel()):
            if k in ("void", "wall", None): continue
            _floor(rgb, kind == k, k, X, Y)
        wall = kind == "wall"
        fr = np.array([[s.facerow(x, y) for x in range(s.w)] for y in range(s.h)])[ty, tx]
        # Schatten am Wandfuss und an Westwaenden
        fl = ~wall & (kind != "void")
        for dy, f in ((4, 0.80), (9, 0.90)):
            m = fl & np.roll(fr == 1, dy, axis=0) & (Y >= dy)
            rgb[m] = (rgb[m] * f).astype(np.uint8)
        m = fl & np.roll(wall, 3, axis=1) & (X >= 3)
        rgb[m] = (rgb[m] * 0.9).astype(np.uint8)
        # Wandflaechen
        st = np.array(s.wstyle, dtype=object)[ty, tx]
        v = (Y % T) + np.where(fr == 1, T, 0)                     # 0..63 ueber beide Reihen
        one = (fr == 1) & ~(np.roll(fr, T, axis=0) == 2)          # nur ein Feld hoch
        v = np.where(one, (Y % T) * 2, v)
        face = fr > 0
        for name in set(st[face].ravel()) if face.any() else ():
            c0, c1, c2, pat = WALLS[name]
            m = face & (st == name)
            rgb[m] = c0
            if pat == "brick":
                rgb[m & ((v % 8 == 0) | (((X + (v // 8) * 8) % 16) == 0))] = dark(c0, 0.72)
                rgb[m & (N.hash2(X // 16, v // 8, 71) > 0.8)] = lite(c0, 18)
            elif pat == "panel": rgb[m & (X % 16 == 0)] = dark(c0, 0.9)
            elif pat == "slat": rgb[m & (X % 6 < 2)] = dark(c0, 0.8)
            elif pat == "tile": rgb[m & ((X % 16 == 0) | (v % 16 == 0))] = dark(c0, 0.88)
            elif pat == "stone":
                rgb[m & ((v % 12 == 0) | (((X + (v // 12) * 11) % 22) == 0))] = dark(c0, 0.8)
            elif pat == "cowhide":
                d1, d2, ox, oy, idv = N.cells(X, v, 13, 78)
                rgb[m & (d1 < 5.5) & (idv < 0.55) & (v < 40)] = (150, 150, 150)
                rgb[m & (d1 < 3) & (idv < 0.25) & (v < 40)] = (96, 96, 100)
            elif pat == "damask":
                u_, w_ = X % 16, v % 20
                rgb[m & ((np.abs(u_ - 8) + np.abs(w_ - 10) * 0.8) < 5) & (v < 40)] = (226, 204, 150)
                rgb[m & ((np.abs(u_ - 8) + np.abs(w_ - 10)) < 2) & (v < 40)] = (250, 240, 210)
            elif pat == "bluestripe":
                rgb[m & (v >= 40) & (v < 46)] = (60, 96, 170)
            elif pat == "sketch":
                d1, d2, ox, oy, idv = N.cells(X, v, 20, 79)
                ring = (np.abs(d1 - 6) < 1) & (idv < 0.7)
                rgb[m & ring] = (90, 90, 96)
                rgb[m & (d1 < 3) & (idv > 0.4) & (idv < 0.7)] = [(240, 196, 80)]
                rgb[m & (d1 < 2) & (idv < 0.2)] = (220, 90, 80)
            elif pat == "wing":      # weisser Zimmertrakt: Balkone mit dunklen Tueren
                rgb[m & (v > 8) & (v < 44) & (X % 48 > 8) & (X % 48 < 40)] = (60, 80, 100)
                rgb[m & (v > 30) & (v < 46) & (X % 48 > 4) & (X % 48 < 44)] = (250, 250, 250)
                rgb[m & (v == 30) & (X % 48 > 4) & (X % 48 < 44)] = (150, 150, 150)
                rgb[m & (v > 8) & (v < 30) & (X % 48 == 24)] = (250, 250, 250)
            elif pat == "azulejo":
                u, w_ = X % 16, v % 16
                rgb[m & ((np.abs(u - 8) + np.abs(w_ - 8)) < 6)] = (70, 120, 170)
                rgb[m & ((np.abs(u - 8) + np.abs(w_ - 8)) < 2)] = (240, 196, 80)
                rgb[m & ((u == 0) | (w_ == 0))] = (206, 200, 186)
            elif pat == "perf":
                rgb[m & (X % 4 == 1) & (v % 4 == 1) & (v < 40)] = dark(c0, 0.8)
                rgb[m & (X % 32 == 0) & (v < 40)] = dark(c0, 0.86)
            elif pat == "hedge":
                d1, d2, ox, oy, idv = N.cells(X, Y, 11, 77)
                rgb[m & ((ox + oy) < -2)] = P.V1; rgb[m & ((ox + oy) > 3)] = P.V3; rgb[m & (d2 - d1 < 1.4)] = P.V4
            elif pat == "glass":
                rgb[m & (v > 36)] = (120, 200, 214); rgb[m & (v > 52)] = (236, 226, 196)
                rgb[m & ((X % 48 < 2) | (v < 3) | (v > 60))] = c2
                rgb[m & (((X + v) % 37) < 3) & (v < 36)] = (226, 244, 250)
            if c1 is not None:
                rgb[m & (v >= 40)] = c1
                rgb[m & (v == 40)] = dark(c1, 0.8)
                if pat == "panel": rgb[m & (v >= 40) & (X % 16 == 0)] = dark(c1, 0.85)
            rgb[m & (v >= 58)] = c2
            rgb[m & (v < 5)] = (rgb[m & (v < 5)] * 0.82).astype(np.uint8)
        cap = wall & ~face
        rgb[cap] = CAP
        for name in OUTDOOR:
            m = cap & (st == name)
            if not m.any(): continue
            if name == "hedge":
                d1, d2, ox, oy, idv = N.cells(X, Y, 11, 77)
                rgb[m] = P.V2; rgb[m & ((ox + oy) < -2)] = P.V1; rgb[m & ((ox + oy) > 3)] = P.V3; rgb[m & (d2 - d1 < 1.4)] = P.V4
            else:
                rgb[m] = WALLS[name][0]; rgb[m & ((X % 16 == 0) | (Y % 16 == 0))] = WALLS[name][2]
        cap = cap & ~np.isin(st, OUTDOOR)
        # Kronenkanten: hell zur offenen Seite
        for ax, sh in ((0, 1), (0, -1), (1, 1), (1, -1)):
            nb = np.roll(wall, sh, axis=ax)
            rgb[cap & ~nb & ((Y % T < 2) if (ax, sh) == (0, 1) else (Y % T > 29) if (ax, sh) == (0, -1) else (X % T < 2) if (ax, sh) == (1, 1) else (X % T > 29))] = CAPL
        base = Image.fromarray(rgb, "RGB").convert("RGBA")
        d = ImageDraw.Draw(base)
        # Ausgang und Tueren in West-/Ost-/Suedwand: Tuerrahmen mit hellem Durchgang (Nordwand-Tueren malt die Wanddeko)
        marks = [(s.exit[0], s.exit[1], s.side)] + [(x, y, "w" if x == 0 else "e" if x == s.w - 1 else "s") for x, y in s.doorcells if x in (0, s.w - 1) or y == s.h - 1]
        for ex, ey, side in marks:
            a, b = ex * T, ey * T
            if side != "s":               # seitlich: Holzsteg durch die Einfassung
                d.rectangle([a, b - 2, a + T - 1, b + T + 1], fill=P.W1, outline=P.INK)
                for q in range(a + 4, a + T, 6): d.line([(q, b - 1), (q, b + T)], fill=P.W2)
                d.rectangle([a, b - 8, a + T - 1, b - 3], fill=P.W3, outline=P.INK); d.rectangle([a, b + T + 1, a + T - 1, b + T + 5], fill=P.W3, outline=P.INK)
                continue
            d.rectangle([a - 6, b - 2, a + T + 5, b + T], fill=(104, 72, 46), outline=P.INK)
            d.rectangle([a, b + 2, a + T - 1, b + T], fill=(255, 246, 214)); d.rectangle([a + 4, b + 8, a + T - 5, b + T], fill=(190, 226, 238))
            d.line([(a + T // 2, b + 8), (a + T // 2, b + T)], fill=(250, 250, 250))
            d.rectangle([a - 2, b - 14, a + T + 1, b - 3], fill=(150, 104, 62), outline=P.INK)
            for q in range(a + 1, a + T, 4): d.line([(q, b - 13), (q, b - 4)], fill=(120, 80, 46))
        for fn, x, y, w, h, kw in s.wallart:
            kw = dict(kw); rows = kw.pop("rows", None)          # rows=1: Deko nur auf dieser einen Wandreihe
            hh = rows or (h if h > 1 else (2 if s.facerow(x, y) == 2 else 1))
            fn(s, d, base, x * T, y * T, w * T, hh * T, **kw)
        # Schatten sammeln (erster Durchlauf), dann Moebel von hinten nach vorn
        shl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); s.shd = ImageDraw.Draw(shl)
        dummy = base.copy(); dd = ImageDraw.Draw(dummy)
        order = sorted(s.items)
        rec, SP.REC = SP.REC, None                      # leute.py zaehlt nur den echten Durchlauf
        for _, _, fn in order: fn(dd, dummy)
        SP.REC = rec
        s.shd = None
        base = Image.alpha_composite(base, shl)
        d = ImageDraw.Draw(base)
        for _, _, fn in order: fn(d, base)
        # Licht: Kegel unter Lampen hellen auf
        if s.lights:
            a = np.asarray(base).astype(np.float32)
            gain = np.ones((H, W), np.float32) * (s.light if s.light < 1 else 1.0)
            for px, py, r, k in s.lights:
                dist = np.hypot(X - px, (Y - py) * 1.25)
                g1 = np.clip(1 - dist / r, 0, 1)
                gain = np.maximum(gain, (s.light if s.light < 1 else 1.0) + 0.16 * k * np.where(g1 > 0.55, 1.0, np.where(g1 > 0.25, 0.6, np.where(g1 > 0, 0.3, 0))))
            inside = (kind != "void")
            a[..., :3][inside] = np.clip(a[..., :3][inside] * gain[inside][:, None] + (gain[inside][:, None] - 1) * np.array([12, 8, -6], np.float32), 0, 255)
            base = Image.fromarray(a.astype(np.uint8), "RGBA")
        top = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dt = ImageDraw.Draw(top)
        for fn in s.tops: fn(dt, top)
        qa, qb = (s.exit[0] * T, s.exit[1] * T) if s.side == "s" else (-999, -999)      # v31: am Ausgang (ex, ey standen nach der Schleife oben auf der letzten Seitentuer)
        dt.rectangle([qa + 6, qb - 4, qa + T - 7, qb + 5], fill=(40, 150, 90, 255), outline=P.INK + (255,)); dt.rectangle([qa + 9, qb - 1, qa + T - 12, qb + 2], fill=(250, 250, 250, 255))   # Notausgang-Schild
        return base, top

    def shadow(s, x0, y0, x1, y1, r=0):
        if s.shd is not None:
            if r: s.shd.ellipse([x0 + 4, y0 + 5, x1 + 4, y1 + 5], fill=(18, 26, 36, 58))
            else: s.shd.rectangle([x0 + 4, y0 + 6, x1 + 4, y1 + 5], fill=(18, 26, 36, 58))


def _floor(rgb, m, kind, X, Y):
    c0, c1, c2 = FLOORS[kind]
    h1 = N.hash2(X, Y, 501)
    if kind in ("stone", "grey", "marble", "slate"):
        rgb[m] = c1
        rgb[m & (N.hash2(X // 32, Y // 32, 502) > 0.62)] = c0
        rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = c2
        rgb[m & (((X + Y) % 64 < 3) & (N.hash2(X // 64, Y // 64, 503) < 0.4))] = lite(c0, 6)
        if kind == "marble": rgb[m & (np.abs(N.fbm(X, Y, 46, 504, 2) - 0.5) < 0.012)] = c2
    elif kind in ("wood", "oak", "darkwood", "deck"):
        rgb[m] = c1
        rgb[m & (N.hash2((X + (Y // 8) * 37) // 56, Y // 8, 504) > 0.55)] = c0
        rgb[m & (Y % 8 == 0)] = c2
        rgb[m & ((X + (Y // 8) * 37) % 56 == 0)] = c2
        rgb[m & (h1 < 0.012)] = c2
    elif kind in ("honey", "greywood", "travertine", "platform"):
        rgb[m] = c1
        rgb[m & (N.hash2((X + (Y // 8) * 29) // 48, Y // 8, 511) > 0.5)] = c0
        rgb[m & (Y % 8 == 0)] = c2
        rgb[m & ((X + (Y // 8) * 29) % 48 == 0)] = c2
        if kind == "honey": rgb[m & (((X + Y) % 61 < 2) & (N.hash2(X // 61, Y // 61, 512) < 0.5))] = lite(c0, 14)
    elif kind == "multiwood":       # buntes Altholz
        cols = [(196, 150, 100), (150, 104, 70), (96, 66, 46), (120, 130, 124), (176, 120, 84), (210, 180, 140), (84, 92, 96)]
        idx = (N.hash2((X + (Y // 8) * 23) // 40, Y // 8, 513) * len(cols)).astype(int) % len(cols)
        for i, c in enumerate(cols): rgb[m & (idx == i)] = c
        rgb[m & (Y % 8 == 0)] = (60, 44, 34); rgb[m & ((X + (Y // 8) * 23) % 40 == 0)] = (60, 44, 34)
    elif kind == "greymarble":      # hellgrau gestreifte Steinplatten
        rgb[m] = c1
        rgb[m & (N.hash2(X // 64, (Y + (X // 64) * 9) // 16, 514) > 0.55)] = c0
        rgb[m & (N.hash2(X // 64, (Y + (X // 64) * 9) // 16, 515) > 0.85)] = c2
        rgb[m & (((Y + (X // 64) * 9) % 16 == 0) | (X % 64 == 0))] = dark(c2, 0.94)
    elif kind == "brickfloor":      # Ziegel im Fischgraet
        a = ((X + Y) // 6) % 4; b = ((X - Y) // 6) % 4
        rgb[m] = c1
        rgb[m & ((a + b) % 2 == 0)] = c0
        rgb[m & (((X + Y) % 12 == 0) | ((X - Y) % 12 == 0))] = c2
    elif kind == "chevron":         # Zickzack-Baender gelb / grau / schwarz / weiss
        k = ((Y + np.abs((X % 48) - 24)) // 10) % 4
        for i, c in enumerate(((236, 200, 110), (150, 154, 160), (40, 42, 48), (240, 238, 232))): rgb[m & (k == i)] = c
        rgb[m & ((Y + np.abs((X % 48) - 24)) % 10 == 0)] = (90, 92, 98)
        rgb[m & (X % 24 == 0)] = (120, 122, 128)
    elif kind == "lily":
        v = N.fbm(X, Y, 44, 516, 2)
        rgb[m] = c1; rgb[m & (v > 0.6)] = c2; rgb[m & (np.abs(v - 0.5) < 0.012)] = c0
        d1, d2, ox, oy, idv = N.cells(X, Y, 26, 517)
        pad = (d1 < 6) & (idv < 0.5)
        rgb[m & pad] = (90, 170, 90); rgb[m & pad & (ox > 0) & (np.abs(oy) < 1.2)] = c1
        rgb[m & (d1 < 2) & (idv < 0.12)] = (250, 200, 220)
    elif kind == "herring":
        u = (X + Y) // 8; w = (X - Y) // 8
        rgb[m] = c1
        rgb[m & ((u + (X // 32 + Y // 32)) % 2 == 0)] = c0
        rgb[m & (((X + Y) % 8 == 0) & ((X // 16) % 2 == 0)) | m & (((X - Y) % 8 == 0) & ((X // 16) % 2 == 1))] = c2
    elif kind in ("carpet", "bluecarpet", "greycarpet", "sandcarpet", "teal"):
        rgb[m] = c1
        rgb[m & ((X // 4 + Y // 4) % 2 == 0)] = c0
        rgb[m & ((X % 32 < 2) & (Y % 32 < 2))] = c2
        if kind in ("carpet", "bluecarpet"):
            dia = (np.abs(X % 64 - 32) + np.abs(Y % 64 - 32))
            rgb[m & (dia == 20)] = lite(c0, 40)
    elif kind == "terra":
        rgb[m] = c1
        rgb[m & (N.hash2(X // 16, Y // 16, 505) > 0.65)] = c0
        rgb[m & ((X % 16 == 0) | (Y % 16 == 0))] = c2
    elif kind in ("kitchen", "bath"):
        rgb[m] = c0
        rgb[m & (((X // 16) + (Y // 16)) % 2 == 0)] = c1
        rgb[m & ((X % 16 == 0) | (Y % 16 == 0))] = c2
    elif kind == "bw":
        u, v = X % 32, Y % 32
        rgb[m] = c0
        rgb[m & ((np.abs(u - 16) + np.abs(v - 16)) < 11)] = c1
        rgb[m & ((np.abs(u - 16) + np.abs(v - 16)) < 4)] = c0
        rgb[m & ((u == 0) | (v == 0))] = c2
    elif kind == "rubber":
        rgb[m] = c1
        rgb[m & (h1 < 0.08)] = c0
        rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = c2
    elif kind == "mats":      # bunte Puzzlematten
        cols = [(232, 96, 86), (86, 150, 232), (244, 206, 90), (96, 196, 130)]
        idx = (N.hash2(X // 32, Y // 32, 506) * 4).astype(int) % 4
        for i, c in enumerate(cols): rgb[m & (idx == i)] = c
        rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = (250, 250, 250)
        rgb[m & ((X % 32 > 13) & (X % 32 < 19) & (Y % 32 < 3))] = (250, 250, 250)
    elif kind == "paving":
        row = Y // 10; xo = X + (row % 2) * 5
        rgb[m] = P.P1
        rgb[m & (N.hash2(xo // 10, row, 21) > 0.72)] = P.P0
        rgb[m & ((Y % 10 == 0) | (xo % 10 == 0))] = P.P2
    elif kind == "sand":
        rgb[m] = P.Y1
        rgb[m & (N.fbm(X, Y, 60, 507, 2) > 0.6)] = P.Y0
        rgb[m & (h1 < 0.03)] = P.Y3
    elif kind == "grass":
        rgb[m] = P.G2
        rgb[m & (N.fbm(X, Y, 70, 508, 2) > 0.6)] = P.G1
        rgb[m & (N.hash2(X, Y // 2, 3) < 0.06)] = P.G3
    elif kind == "asphalt":
        rgb[m] = P.A1; rgb[m & (h1 < 0.06)] = P.A2
    elif kind == "gravel":         # Kiesdach: gesprenkelt, Bahnenstoesse alle 4 Felder
        rgb[m] = c1; rgb[m & (h1 < 0.22)] = c0; rgb[m & (h1 > 0.86)] = c2
        rgb[m & ((X % 128 == 0) | (Y % 128 == 0))] = c2
    elif kind == "roofwhite":
        rgb[m] = c1; rgb[m & (N.hash2(X // 64, Y // 32, 520) > 0.6)] = c0; rgb[m & ((X % 64 == 0) | (Y % 32 == 0))] = c2
    elif kind == "glassroof":      # Glasdach mit Sprossen und Solarfeldern
        rgb[m] = c1; rgb[m & (N.hash2(X // 32, Y // 48, 521) > 0.55)] = c2
        rgb[m & (((X + Y) % 48 < 4) & (N.hash2(X // 32, Y // 48, 522) > 0.4))] = c0
        rgb[m & ((X % 32 < 2) | (Y % 48 < 2))] = (226, 230, 232)
    elif kind == "tiefe":          # Blick vom Dach nach unten
        rgb[m] = c1; rgb[m & (N.fbm(X, Y, 50, 523, 2) > 0.58)] = c0; rgb[m & (h1 < 0.04)] = c2
    elif kind == "stairs":
        rgb[m] = c1; rgb[m & (Y % 8 < 2)] = c2; rgb[m & (Y % 8 == 2)] = c0
    elif kind in ("sea", "pool", "pond", "salt"):
        v = N.fbm(X, Y, 44, 509, 2); v2 = N.fbm(X + 300, Y, 44, 510, 2)
        rgb[m] = c1
        rgb[m & (v > 0.6)] = c2
        rgb[m & ((np.abs(v - 0.5) < 0.014) | (np.abs(v2 - 0.5) < 0.012))] = c0
        if kind == "sea": rgb[m & (N.hash2(X // 7, Y // 3, 72) < 0.03) & (Y % 3 == 0)] = P.M0


class Plan:
    """Hilfe beim Schreiben grosser Plaene: Zeichenraster, das Rechtecke, Texte und Gitter setzt. str(plan) -> Plantext fuer Room."""
    def __init__(s, w, h, fill="."):
        s.w, s.h = w, h
        s.g = [[fill] * w for _ in range(h)]
        s.frame(0, 0, w - 1, h - 1)

    def r(s, x0, y0, x1, y1, ch):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.g[y][x] = ch
        return s

    def frame(s, x0, y0, x1, y1, ch="#"):
        for x in range(x0, x1 + 1): s.g[y0][x] = s.g[y1][x] = ch
        for y in range(y0, y1 + 1): s.g[y][x0] = s.g[y][x1] = ch
        return s

    def t(s, x, y, text):
        for i, c in enumerate(text):
            if c != "·": s.g[y][x + i] = c
        return s

    def v(s, x, y, text):
        for i, c in enumerate(text):
            if c != "·": s.g[y + i][x] = c
        return s

    def north(s, x0, x1, y=0, deco=""):
        """Nordwand ueber drei Zeilen (Krone, obere und untere Flaeche); deco = Zeichen fuer die obere Flaeche ab x0+1 ('·' = leer)"""
        s.r(x0, y, x1, y + 2, "#")
        return s.t(x0 + 1, y + 1, deco)

    def wall(s, x0, y0, x1, y1, gaps=(), deco="", ch="#"):
        """Innenwand; gaps = Felder (x, y), die Durchgang bleiben; deco auf der oberen Zeile ab x0"""
        s.r(x0, y0, x1, y1, ch)
        s.t(x0, y0, deco)
        for x, y in gaps: s.g[y][x] = "."
        return s

    def lattice(s, x0, y0, x1, y1, dx, dy, ch, stagger=False, on="."):
        j = 0
        for y in range(y0, y1 + 1, dy):
            for x in range(x0 + (dx // 2 if stagger and j % 2 else 0), x1 + 1, dx):
                if s.g[y][x] in on: s.g[y][x] = ch
            j += 1
        return s

    def cut(s, h, ch="#"):
        """Plan auf h Zeilen kuerzen und unten mit einer Wandzeile schliessen (Aussenbereiche gehoeren zur Aussenkarte, nicht in den Raum)"""
        s.g = s.g[:h]; s.h = h
        return s.r(0, h - 1, s.w - 1, h - 1, ch)

    def exit(s, x, y=None):
        """Ausgang in der Suedwand bei x, oder (y gesetzt) in der West-/Ostwand bei x = 0 bzw. w-1"""
        s.g[s.h - 1 if y is None else y][x] = "x"
        return s

    def __str__(s):
        return "\n".join("".join(r) for r in s.g)
