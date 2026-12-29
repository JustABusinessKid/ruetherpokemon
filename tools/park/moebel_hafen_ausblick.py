"""Was man aus den Raeumen der Hafenstadt draussen sieht, gerechnet aus der Karten-JSON (nichts davon ist frei gemalt):
umgebung()    die Nachbarfelder im Massstab des Raums von oben: Daecher, Pflaster, Kanal, Baeume (Dachrestaurant, offene Markthalle, Kai am Kontorhaus)
vogelblick()  der ganze Park aus der Hoehe rund um den Turm: Richtung stimmt, die Entfernung waechst zum Bildrand hin (Gondel, Lampenraum)
panorama()    Wanddeko: Fenster mit perspektivischem Blick aus 65 m Hoehe ueber alle Welten (Hoehen der Bauten aus der JSON)"""
import json, math, pathlib
import numpy as np
from PIL import Image, ImageDraw
import noise as N, pal as P
import inroom
from inroom import T, dark, lite
import moebel_hafen as H
from innen_hafen_basis import karte, FELD, HIER

INK = P.INK
AUGE = 65.0                                  # Augenhoehe in Metern = Hoehe des Leuchtturms (JSON)
# Welt -> (Boden, Daecher)
FARBE = {"maschinen": ((128, 112, 102), ((122, 59, 46), (74, 76, 80), (94, 140, 125), (104, 56, 44))),
         "hafen": ((150, 142, 130), ((158, 76, 56), (86, 96, 112), (176, 122, 76), (124, 62, 50))),
         "dschungel": ((92, 140, 74), ((206, 176, 116), (178, 146, 88), (190, 160, 104), (150, 120, 74))),
         "polar": ((226, 236, 244), ((176, 198, 214), (206, 220, 230), (132, 160, 182), (190, 208, 220))),
         "betrieb": ((140, 142, 146), ((120, 124, 132), (150, 154, 160), (104, 108, 116), (134, 138, 144)))}
_LAND = None


def _land():
    """Raster der JSON als Farbe (h, w, 3) und Hoehe in Metern (h, w)"""
    global _LAND
    if _LAND: return _LAND
    A = karte()["aussen"]; R = np.array([list(r) for r in A["raster"]]); h, w = R.shape
    Y, X = np.mgrid[0:h, 0:w]
    welt = np.full((h, w), "", dtype=object)
    for k, b in zip(FARBE, json.loads((HIER / "daten.json").read_text(encoding="utf-8"))["bereiche"]):      # gleiche Reihenfolge wie im Auftrag, Kapitel 2
        im = Image.new("1", (w, h)); ImageDraw.Draw(im).polygon([(x / FELD, y / FELD) for x, y in b["umriss"]], fill=1); welt[np.asarray(im)] = k
    C = np.zeros((h, w, 3), np.float32); C[:] = (124, 152, 86)                      # ausserhalb: Felder und Wald
    Z = np.zeros((h, w), np.float32); hb = N.hash2(X // 7, Y // 8, 811)
    for k, (grund, daecher) in FARBE.items():
        m = welt == k; C[m] = grund
        for i, c in enumerate(daecher): C[m & (R == "#") & ((hb * 4).astype(int) == i)] = c
    C[(welt == "") & (R == "#")] = (130, 116, 104); C[R == "_"] = (112, 114, 120); C[R == "W"] = (62, 134, 152); C[R == "="] = (176, 150, 116)
    C[(R == ",") & (welt == "polar")] = (238, 244, 250); C[(R == ",") & np.isin(welt, ("hafen", "maschinen"))] = (116, 140, 84); C[(R == ".") & (welt == "dschungel")] = (206, 182, 128)
    wald = R == "T"; C[wald] = (62, 104, 62); C[wald & (welt == "dschungel")] = (40, 104, 56); C[wald & (welt == "polar")] = (96, 134, 130)
    Z[R == "#"] = (8 + 5 * N.hash2(X // 7, Y // 8, 812))[R == "#"]; Z[wald] = (6 + 4 * N.hash2(X, Y, 813))[wald]
    for k, o in A["orte"].items():
        if not o.get("hoehe_m") or k == "leuchtturm": continue
        x0, y0, x1, y1 = o["rechteck"]; S = (slice(y0, y1 + 1), slice(x0, x1 + 1)); m = R[S] == "#"
        u, v = (X[S] - (x0 + x1) / 2) / ((x1 - x0 + 1) / 2), (Y[S] - (y0 + y1) / 2) / ((y1 - y0 + 1) / 2)
        if k == "pyramide": m[:] = np.maximum(abs(u), abs(v)) < 1; z = o["hoehe_m"] * np.clip(1 - np.maximum(abs(u), abs(v)), 0, 1); C[S][m] = (222, 190, 122)
        elif k == "polarhalle": z = o["hoehe_m"] * np.sqrt(np.clip(1 - (u * u + v * v) / 2, 0.1, 1)); C[S][m] = (206, 232, 244)
        else: z = np.full(m.shape, o["hoehe_m"], np.float32)
        Z[S][m] = z[m]
    _LAND = C, Z
    return _LAND


def _probe(xm, ym):
    """Farbe und Hoehe an einer Stelle in Metern (Felder oder einzelne Werte); ausserhalb der JSON: Wald"""
    C, Z = _land(); h, w = Z.shape
    xi, yi = np.floor(np.asarray(xm) / FELD).astype(int), np.floor(np.asarray(ym) / FELD).astype(int)
    da = (xi >= 0) & (yi >= 0) & (xi < w) & (yi < h); xi, yi = np.clip(xi, 0, w - 1), np.clip(yi, 0, h - 1)
    return np.where(da[..., None], C[yi, xi], (66, 106, 66)), np.where(da, Z[yi, xi], 9.0)


def _turm():
    x0, y0, x1, y1 = karte()["aussen"]["orte"]["leuchtturm"]["rechteck"]
    return (x0 + 7.0) * FELD, (y0 + 6.6) * FELD


def panorama(von=-105, bis=125, links=0, breite=1):
    """Fenster aus der Hoehe. Die ganze Fensterfront (Felder links .. links + breite) zeigt die Richtungen von..bis (Grad ab Norden, Uhrzeigersinn),
    jedes Stueck seinen Teil davon. Jede Pixelspalte ist ein Blick entlang des Rasters der JSON, naehere Bauten verdecken fernere."""
    def deco(room, d, im, px, py, pw, ph):
        a, c, b, e = px + 2, px + pw - 3, py + (4 if ph > T else 2), py + ph - (9 if ph > T else 5)
        W, HH = int(c - a - 5), int(e - b - 5); hor = max(5, int(HH * 0.24)); f = HH * 1.25
        bild = np.zeros((HH, W, 3), np.float32); t = np.linspace(0, 1, HH)[:, None, None]
        bild[:] = np.array((126, 184, 224)) * (1 - np.clip(t * HH / hor, 0, 1)) + np.array((226, 236, 236)) * np.clip(t * HH / hor, 0, 1)
        tx, ty = _turm(); ent = np.concatenate([np.arange(60, 420, 2.0), np.arange(420, 2400, 24.0)])
        for i in range(W):
            az = math.radians(von + (bis - von) * ((a + 3 + i) / T - links) / breite); unten = HH
            C, Z = _probe(tx + math.sin(az) * ent, ty - math.cos(az) * ent)
            for q, dist in enumerate(ent):
                r = int(hor + (AUGE - Z[q]) * f / dist)
                if r >= unten: continue
                dunst = min(0.7, dist / 1100); v = C[q] * (1 - dunst) + np.array((204, 220, 226)) * dunst
                r = max(0, r); bild[r:unten, i] = v * (0.8 if Z[q] > 5 else 1.0); bild[r, i] = np.minimum(255, v * 1.08); unten = r
                if unten <= hor: break
        d.rectangle([a, b, c, e], fill=H.HOLZ3, outline=INK)
        im.paste(Image.fromarray(np.clip(bild, 0, 255).astype(np.uint8), "RGB"), (int(a) + 3, int(b) + 3))
        n = max(1, round(pw / 34))
        for k in range(1, n): q = a + 2 + k * (c - a - 4) / n; d.rectangle([q - 1, b + 2, q + 1, e - 2], fill=H.MESSING2)
        d.rectangle([a + 1, b + 1, c - 1, e - 1], outline=H.MESSING); d.rectangle([a - 1, e, c + 1, e + 3], fill=H.HOLZ1, outline=INK)
        room.lamp((a + c) / 2, py + ph + 14, max(46, pw * 0.6), 0.6)
    return deco


def vogelblick(room, kronen, mitte, innen=160, nah=130.0, p=1.8):
    """Rund um den Turm der Park von oben: in den leeren Feldern und durch das Glas der Kronenfelder. mitte = Turmmitte in Pixeln; innen Pixel vom Turm entfernt liegt,
    was nah Meter weg ist, nach aussen waechst die Entfernung mit der Potenz p (p = 1 waere ein Kartenausschnitt). Die Richtungen sind echt."""
    cx, cy = mitte
    def zu(xm, ym):                                                     # Punkt der JSON -> Pixel
        tx, ty = _turm(); u, v = xm - tx, ym - ty; dist = max(1.0, math.hypot(u, v)); r = innen * (dist / nah) ** (1 / p)
        return cx + u / dist * r, cy + v / dist * r
    def malen(d, im):
        Y, X = np.mgrid[0:room.h * T, 0:room.w * T]
        maske = np.array([[room.kind[y][x] == "void" or (x, y) in kronen for x in range(room.w)] for y in range(room.h)])[Y // T, X // T]
        summe = np.zeros(X.shape + (3,), np.float32); tx, ty = _turm()
        for du, dv in ((0.25, 0.25), (0.75, 0.25), (0.25, 0.75), (0.75, 0.75)):
            u, v = X + du - cx, Y + dv - cy; r = np.maximum(1, np.hypot(u, v)); dist = nah * (r / innen) ** p
            C, Z = _probe(tx + u / r * dist, ty + v / r * dist); summe += C * (0.86 + np.minimum(Z, 24)[..., None] / 24 * 0.22)
        arr = np.asarray(im).copy(); arr[maske, :3] = np.clip(summe / 4 * 0.86 + np.array((206, 222, 230)) * 0.12, 0, 255).astype(np.uint8)[maske]
        neu = Image.fromarray(arr, "RGBA"); q = ImageDraw.Draw(neu)
        for bahn in karte()["bahnen"]:                                                 # Gleise der Bahnen im Freien
            if bahn["in_halle"]: continue
            pts = [zu(*m[:2]) for m in bahn["mittellinie"]]; q.line(pts + pts[:1], fill={"bahn-inka": (196, 90, 50), "bahn-familie": (226, 180, 70)}.get(bahn["id"], (190, 120, 80)))
        orte = karte()["aussen"]["orte"]
        def ort(k): x0, y0, x1, y1 = orte[k]["rechteck"]; return zu((x0 + x1 + 1) / 2 * FELD, (y0 + y1 + 1) / 2 * FELD)
        px, py = ort("pyramide")
        for i, r in enumerate((15, 11, 7, 3)): q.rectangle([px - r, py - r, px + r, py + r], fill=[(196, 162, 100), (212, 180, 116), (226, 196, 132), (244, 220, 160)][i], outline=(140, 110, 66))
        px, py = ort("polarhalle"); q.ellipse([px - 14, py - 9, px + 14, py + 9], fill=(206, 232, 244), outline=(110, 150, 176)); q.arc([px - 9, py - 6, px + 9, py + 5], 180, 300, fill=(250, 254, 255), width=2)
        for k in ("giesshalle", "kesselhaus", "turbinenhalle"):
            px, py = ort(k); q.rectangle([px - 9, py - 5, px + 9, py + 6], fill=(112, 54, 42), outline=(50, 34, 32))
            for u in (-5, 4):
                q.ellipse([px + u - 2, py - 3, px + u + 2, py + 1], fill=(44, 44, 48), outline=(24, 24, 28))
                for i in range(4): q.ellipse([px + u + i * 4, py - 7 - i * 3, px + u + 5 + i * 4, py - 3 - i * 3], fill=(206, 204, 204))
        im.paste(neu, (0, 0), Image.fromarray(maske))
    room.add(-905, malen)


def umgebung(room, kennung, zellen=(), nur=None, verlauf=None):
    """Die Nachbarfelder nach dem Raster der JSON im Massstab des Raums: leere Felder, dazu die Wandfelder zellen (offene Boegen). nur = nur diese Felder;
    verlauf = (x, y, Reichweite) in Feldern: von dort aus ins Dunkle auslaufend."""
    A = karte()["aussen"]; R = A["raster"]; x0, y0 = A["orte"][kennung]["rechteck"][:2]; Zx = set(zellen)
    U = inroom.FLOORS
    def malen(d, im):
        Y, X = np.mgrid[0:room.h * T, 0:room.w * T]; ty, tx = Y // T, X // T
        da = np.array([[((x, y) in nur) if nur is not None else (room.kind[y][x] == "void" or (x, y) in Zx) for x in range(room.w)] for y in range(room.h)])[ty, tx]
        ch = np.array([[R[y0 + y][x0 + x] if (x, y) not in Zx else "." for x in range(room.w)] for y in range(room.h)])[ty, tx]
        arr = np.asarray(im).copy(); rgb = arr[..., :3]; alt = rgb.copy(); AX, AY = X + x0 * T, Y + y0 * T
        for c, art in ((".", "kopfstein"), ("D", "kopfstein"), ("=", "steg"), ("W", "hafenwasser")): H.BODEN[art](rgb, da & (ch == c), AX, AY, *U[art])
        m = da & np.isin(ch, (",", "_")); rgb[m] = (112, 144, 84); rgb[m & (N.hash2(AX // 2, AY // 2, 821) > 0.7)] = (128, 160, 96)
        m = da & (ch == "T"); d1, d2, ox, oy, idv = N.cells(AX, AY, 9, 822); kr, _, _, _, _ = N.cells(AX, AY, 30, 825)
        rgb[m] = (66, 116, 68); rgb[m & (ox + oy < -2)] = (92, 146, 84); rgb[m & (ox + oy > 3)] = (46, 90, 56); rgb[m & (idv > 0.8) & (d1 < 3)] = (118, 168, 98); rgb[m & (kr > 15)] = (rgb[m & (kr > 15)] * 0.72).astype(np.uint8)
        # Daecher der Nachbarhaeuser: je Haus eine Farbe, First in der Mitte, Traufe dunkel
        BX, BY = 7 * T, 6 * T; hx, hy = (AX + (AY // BY) * 3 * T) // BX, AY // BY; ux, uy = (AX + (AY // BY) * 3 * T) % BX, AY % BY; hb = N.hash2(hx, hy, 823); m = da & (ch == "#")
        for i, c in enumerate(((150, 74, 56), (170, 112, 74), (128, 66, 52), (112, 96, 84))):
            q = m & ((hb * 4).astype(int) == i); r = uy // 8; xo = ux + (r % 2) * 6
            rgb[q] = c; rgb[q & (uy > BY // 2)] = dark(c, 0.84); rgb[q & (N.hash2(xo // 12 + hx * 40, r + hy * 40, 824) > 0.66)] = lite(c, 10) if i % 2 else dark(c, 0.92); rgb[q & ((uy % 8 == 0) | (xo % 12 == 0))] = dark(c, 0.68)
            rgb[q & (abs(uy - BY // 2) < 3)] = lite(c, 26); rgb[q & ((ux < 3) | (uy < 3))] = dark(c, 0.45)
        haus = np.array([[room.kind[y][x] != "void" and (x, y) not in Zx for x in range(room.w)] for y in range(room.h)])[ty, tx]
        for dy, dx, k in ((7, 5, 0.72), (3, 2, 0.6)):                                  # Schlagschatten des eigenen Hauses nach Suedosten
            q = da & np.roll(np.roll(haus, dy, 0), dx, 1) & (Y >= dy) & (X >= dx); rgb[q] = (rgb[q] * k).astype(np.uint8)
        if verlauf:
            fx, fy, weite = verlauf; k = np.clip(1.15 - np.hypot(X / T - fx, Y / T - fy) / weite, 0, 1)[..., None]
            rgb[da] = (rgb * k + alt * (1 - k)).astype(np.uint8)[da]
        im.paste(Image.fromarray(arr, "RGBA"))
    room.add(-905, malen)
