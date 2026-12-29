"""Hafenstadt, Szenen am und auf dem Wasser und auf den Plätzen: Hafenbecken, Brücken, Kaikante, Sturmbucht, Hansaplatz, Schmugglertor, Übergang zum Wurzeltunnel.
Jede Funktion (base, top, fenster) zeichnet nur, wenn ihre Stelle im Ausschnitt liegt; Koordinaten in Feldern."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import karte as K, flaechen as F, k_bau as KU, k_boden as KB, k_hafen as KF
import k_haeuser_teile as T
import v_hafen_dinge as VD, v_hafen_regeln as VR
from v_hafen_boden import KAI, HAFEN, WILD

N, C, INK, _l, TP = KU.N, KU.C, KU.INK, KU._l, 32
HOLZ = VD.HOLZ


def _d(base): return ImageDraw.Draw(base)


# ---------------------------------------------------------------- Kaikante der Höfe: dunkler Bruchstein statt heller Deckstein
def kanalkante(base, top, fe):
    m = fe.maske("hafen") & np.isin(fe.klasse, (F.HOF, F.GRUEN))
    if not (m.any() and (fe.klasse == F.WASSER).any()): return
    a = np.asarray(base).copy(); q = a[..., :3].astype(np.int32); code = q[..., 0] << 16 | q[..., 1] << 8 | q[..., 2]; L = [tuple(int(v) for v in c) for c in KB.B.KAI]; neu = ((172, 160, 138), (150, 138, 118), (128, 117, 99), (92, 83, 70))
    for alt, n in zip(L[:4], neu): a[m & (code == (alt[0] << 16 | alt[1] << 8 | alt[2])), :3] = n
    base.paste(Image.fromarray(a))


# ---------------------------------------------------------------- Brücken: Geländer an jeder Kante zum Wasser, vordere Kante in top, Balken und Schatten darunter
@functools.lru_cache(1)
def _stegkanten():
    kl = F.feldklasse(); out = []
    for s, p, k in F.vielecke(F.STEG):
        k = [v / TP for v in k]
        if not (105 < k[0] < 258 and 62 < k[1] < 268): continue
        q = [(x / TP, y / TP) for x, y in p]; mx, my = sum(a for a, _ in q) / len(q), sum(b for _, b in q) / len(q)
        for (ax, ay), (bx, by) in zip(q, q[1:] + q[:1]):
            L = math.dist((ax, ay), (bx, by))
            if L < .15: continue
            nx, ny = (by - ay) / L, -(bx - ax) / L; ux, uy = (ax + bx) / 2, (ay + by) / 2
            if (ux + nx - mx) ** 2 + (uy + ny - my) ** 2 < (ux - mx) ** 2 + (uy - my) ** 2: nx, ny = -nx, -ny
            x, y = int(ux + nx * .8), int(uy + ny * .8); out.append(((ax, ay), (bx, by), (nx, ny), kl[y, x] == F.WASSER, len(out)))
    return out


def bruecken(base, top, fe):
    for (ax, ay), (bx, by), (nx, ny), wasser, i in _stegkanten():
        if not wasser or not fe.sieht(min(ax, bx), min(ay, by), max(ax, bx), max(ay, by)): continue
        p, q = fe.px(ax, ay), fe.px(bx, by); L = math.dist(p, q); vorn = ny > .35; d = _d(base)
        if vorn:                                                                  # Stirnseite: Balken, Jochpfähle
            for t in range(int(L) + 1): x, y = p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L; d.line([(x, y), (x, y + 11)], fill=HOLZ[2]); d.point((x, y), fill=INK); d.line([(x, y + 11), (x, y + 12)], fill=INK); d.line([(x, y + 13), (x, y + 22)], fill=HAFEN[7])
            for t in np.arange(6, L, 38): x, y = p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L; d.rectangle([x - 4, y + 2, x + 4, y + 24], fill=HOLZ[3], outline=INK)
        e = ImageDraw.Draw(top if vorn else base); g = lambda t, z: (p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L - z)
        if abs(ny) < .25:                                                         # Seite, die ins Bild hinein läuft: Pfosten mit Tau, die Bohlen bleiben sichtbar
            n = max(1, int(round(L / 48))); a = 3 if nx > 0 else -3; e.line([(p[0] + a, p[1] - 14), (q[0] + a, q[1] - 14)], fill=INK, width=4); e.line([(p[0] + a, p[1] - 14), (q[0] + a, q[1] - 14)], fill=VD.TAU[1], width=2)
            for j in range(n + 1): u = g(L * j / n, 0); e.rectangle([u[0] + a - 4, u[1] - 18, u[0] + a + 4, u[1] + 2], fill=HOLZ[1], outline=INK); e.rectangle([u[0] + a - 4, u[1] - 21, u[0] + a + 4, u[1] - 16], fill=HOLZ[0], outline=INK)
            continue
        n = max(1, int(round(L / 26)))
        for j in range(n + 1): u = g(L * j / n, 0); e.rectangle([u[0] - 3, u[1] - 21, u[0] + 2, u[1] + 1], fill=HOLZ[1], outline=INK); e.rectangle([u[0] - 3, u[1] - 23, u[0] + 2, u[1] - 20], fill=HOLZ[0], outline=INK)
        for z, c, w in ((17, INK, 5), (17, HOLZ[0], 3), (8, INK, 3), (8, HOLZ[2], 1)): e.line([g(0, z), g(L, z)], fill=c, width=w)
        if L > 100 and i % 2 == 0: u = g(L / 2, 20); e.ellipse([u[0] - 8, u[1] - 4, u[0] + 8, u[1] + 12], outline=INK, width=5); e.ellipse([u[0] - 7, u[1] - 3, u[0] + 7, u[1] + 11], outline=(224, 84, 60), width=3); e.arc([u[0] - 7, u[1] - 3, u[0] + 7, u[1] + 11], 30, 80, fill=(250, 244, 230), width=3); e.arc([u[0] - 7, u[1] - 3, u[0] + 7, u[1] + 11], 200, 250, fill=(250, 244, 230), width=3)


# ---------------------------------------------------------------- Hafenbecken
@functools.lru_cache(1)
def _kai():
    """[(x, y, nx, ny)] alle 1,6 Felder auf der Kaikante, Normale zum Land"""
    u = [np.array(p) for p in K.orte()["hafenbecken"]["umriss"]]; m = sum(u) / len(u); out = []; rest = 0.0
    for a, b in zip(u, u[1:] + u[:1]):
        L = float(np.hypot(*(b - a))); t = rest
        while t < L: p = a + (b - a) * t / L; n = np.array([b[1] - a[1], a[0] - b[0]]) / L; n = n if n @ (p - m) > 0 else -n; out.append((float(p[0]), float(p[1]), float(n[0]), float(n[1]))); t += 1.6
        rest = t - L
    return out


OHNE = ((164, 169.5), (188.5, 193))                                               # Anleger (x-Bereiche): keine Poller
STEGE = ((166.6, 178.9, 6.2, 2), (190.6, 178.9, 5.4, 5))                          # Anleger: x, y der Wurzel, Länge in Feldern, Startwert


def becken(base, top, fe):
    if not fe.sieht(150, 172, 212, 228): return
    d = _d(base); p = fe.px
    # Festmacher und Leitern an der Kaikante
    for i, (x, y, nx, ny) in enumerate(_kai()):
        if not fe.drin(x, y, 2) or (171 < x < 181 and y < 180) or (180 < x < 184 and y > 215) or (x < 158 and 204 < y < 214): continue
        if any(a < x < b and y < 181 for a, b in OHNE): continue
        a, b = p(x + nx * .22, y + ny * .22)
        if i % 3 == 0: d.ellipse([a - 5, b - 2, a + 11, b + 5], fill=(120, 104, 78)); d.rectangle([a - 5, b - 9, a + 5, b + 1], fill=(58, 60, 66), outline=INK); d.ellipse([a - 7, b - 13, a + 7, b - 5], fill=(92, 96, 102), outline=INK); d.arc([a - 5, b - 12, a + 5, b - 7], 180, 290, fill=(168, 172, 178)); i % 6 == 0 and d.arc([a - 8, b - 6, a + 8, b + 3], 0, 180, fill=VD.TAU[1], width=3)
        elif i % 9 == 4 and ny < -.3: u, v = p(x, y); d.line([(u - 5, v + 1), (u - 5, v + 24)], fill=(70, 74, 80), width=2); d.line([(u + 5, v + 1), (u + 5, v + 24)], fill=(70, 74, 80), width=2); [d.line([(u - 5, v + q), (u + 5, v + q)], fill=(140, 146, 150), width=2) for q in (4, 10, 16, 22)]
        elif i % 9 == 7: KU.KATALOG["hf_tau"](base, top, a, b + 2, seed=3 * i)
    # Fontänen der Abendshow: Düsen auf Pontons im Kreis um die Insel
    for i in range(12):
        w = math.pi * i / 6 + .26; x, y = 182 + 10.6 * math.cos(w), 204.8 + 9.6 * math.sin(w)
        if (170 < x < 176 and y < 196) or (180 < x < 184 and y > 210) or not fe.drin(x, y, 2): continue
        a, b = p(x, y); d.ellipse([a - 13, b - 8, a + 15, b + 11], fill=HAFEN[7]); d.ellipse([a - 13, b - 10, a + 13, b + 8], fill=(58, 70, 82), outline=INK); d.ellipse([a - 9, b - 7, a + 9, b + 5], fill=(86, 102, 116), outline=(40, 50, 60)); [d.ellipse([a + 6 * math.cos(q) - 2, b - 1 + 4 * math.sin(q) - 2, a + 6 * math.cos(q) + 2, b - 1 + 4 * math.sin(q) + 1], fill=(214, 186, 104), outline=INK) for q in (0, 1.57, 3.14, 4.71)]; d.ellipse([a - 3, b - 4, a + 3, b + 1], fill=(160, 226, 236), outline=INK); fe.leuchte(x, y, "laterne", ("tuerkis", "blau", "lila")[i % 3], 1.4)
    # Anleger
    for x, y, l, s in STEGE:
        a, b = p(x, y); KF.steg(base, top, a, b - 4, int(l * TP), "unten", "holz", seed=s, breite=54, kopf=True)
        for q in (-1, 1): KU.KATALOG["hf_schild"](base, top, a + 38 * q, b - 6, seed=2 + q, zeichen="schiff") if s == 5 and q == 1 else None
    x, y = p(190.6, 178.9); e = ImageDraw.Draw(top)                               # Tor des Anlegers: zwei Masten, Balken mit Laternen
    for q in (-40, 40): e.line([(x + q, y + 4), (x + q, y - 66)], fill=INK, width=9); e.line([(x + q, y + 4), (x + q, y - 66)], fill=HOLZ[1], width=6); e.line([(x + q - 1, y + 4), (x + q - 1, y - 66)], fill=HOLZ[0]); e.ellipse([x + q - 6, y - 74, x + q + 6, y - 62], fill=C.MESSING[1], outline=INK)
    e.rectangle([x - 52, y - 58, x + 52, y - 44], fill=C.BLAU[1], outline=INK); e.rectangle([x - 49, y - 55, x + 49, y - 47], outline=C.MESSING[0]); T.zeichen(e, x - 5, y - 57, "hf_rad", (255, 248, 226)); [T.zeichen(e, x + q, y - 55, "schiff", (255, 248, 226)) for q in (-36, 26)]
    for q in (-22, 22): e.line([(x + q, y - 44), (x + q, y - 38)], fill=INK); e.rectangle([x + q - 5, y - 38, x + q + 5, y - 26], fill=KU.GLUT[1], outline=INK); fe.leuchte(190.6 + q / TP, 178.9 - 1, "laterne", "warm", 2.4)
    # Boote: weiter hinten zuerst
    for x, y, l, art, s, g, o in ((188.6, 181.6, 200, "hf_rund", 0, 92, {}), (192.9, 182.2, 200, "hf_rund", 1, 88, {}), (170.2, 189.0, 440, "hf_brigg", 1, 13, {}), (196.6, 194.6, 400, "hf_brigg", 2, 128, {}), (163.6, 184.6, 92, "hf_kahn", 3, 125, {}), (159.4, 196.0, 190, "hf_kutter", 2, 84, {}), (158.9, 201.6, 100, "hf_kahn", 5, 95, {}), (201.6, 203.4, 190, "hf_kutter", 1, 100, {}),
                                  (199.0, 209.6, 104, "hf_kahn", 9, 132, dict(ladung="reusen")), (166.0, 215.6, 118, "hf_kahn", 2, 24, {}), (172.4, 219.6, 176, "hf_schute", 0, 4, {}), (190.6, 216.6, 96, "hf_kahn", 7, -20, {}), (194.0, 214.4, 88, "hf_kahn", 12, -34, {})):
        if fe.drin(x, y, 10): KF.boot(base, top, *p(x, y), l, "rechts", art, s, dreh=g, **o)
    for x, y, n in ((176.4, 194.6, "boje-rot"), (188.4, 193.2, "boje-gruen"), (164.0, 206.0, "boje-rot"), (199.6, 199.0, "boje-gruen"), (170.0, 211.4, "boje-gelb"), (194.6, 210.6, "boje-gelb")):
        if fe.drin(x, y, 2): fe.ding(base, top, "hafen:" + n, x, y, seed=1)
    for (ax, ay), (bx, by) in (((164.2, 187.2), (161.4, 183.0)), ((166.6, 185.2), (167.4, 187.4)), ((203.0, 191.4), (199.6, 191.4)), ((199.4, 183.5), (199.4, 190.8))):
        if fe.drin(ax, ay, 6): KF.leine(base, top, *p(ax, ay), *p(bx, by), seed=2)
    # Eiskiosk: Getränke kühlen in Körben im Wasser
    for i, x in enumerate((184.6, 186.0, 187.4)):
        if not fe.drin(x, 221, 2): break
        u, v = p(x, 221.2 - (x - 184.6) * .22); d.line([(u, v + 4), (u, v - 12)], fill=VD.TAU[1], width=2); d.ellipse([u - 13, v - 26, u + 13, v - 8], fill=HAFEN[1]); d.rectangle([u - 10, v - 27, u + 10, v - 13], fill=HOLZ[2], outline=INK); [d.line([(u - 7 + q * 4, v - 31 + q % 2), (u - 7 + q * 4, v - 21)], fill=((214, 84, 62), (90, 156, 90), (240, 190, 80), (96, 146, 200))[(q + i) % 4], width=3) for q in range(4)]; d.line([(u - 10, v - 19), (u + 10, v - 19)], fill=HOLZ[0])
    # Kran, Schirme, Fischmarkt auf dem Kai (Füße auf Feldecken)
    kran(base, top, fe, 158, 187, 1); kran(base, top, fe, 206, 188, -1)
    for x, y, f in ((207, 203, "blau"), (205, 208, "blau"), (203, 214, "blau"), (199, 217, "blau")):
        if fe.drin(x, y, 3): fe.ding(base, top, "gruen:sonnenschirm", x, y, typ=f, streifen=True, R=30, seed=int(x))


def kran(base, top, fe, x, y, s):
    """Hölzerner Tretkran: Sockel aus Balken auf einer Feldecke, Ausleger mit Seil und Last in top"""
    if not fe.drin(x, y, 6): return
    a, b = fe.px(x, y); d = _d(base); d.ellipse([a - 14, b - 5, a + 24, b + 12], fill=(120, 104, 78)); d.ellipse([a - 12, b - 9, a + 12, b + 7], fill=(132, 126, 114), outline=INK); d.ellipse([a - 8, b - 7, a + 8, b + 3], fill=HOLZ[3], outline=INK); e = ImageDraw.Draw(top); e.line([(a, b), (a, b - 96)], fill=INK, width=12); e.line([(a, b), (a, b - 96)], fill=HOLZ[1], width=9); e.line([(a - 2, b), (a - 2, b - 96)], fill=HOLZ[0], width=2)
    q = (a + 92 * s, b - 122); e.line([(a, b - 34), (a + 52 * s, b - 104)], fill=INK, width=7); e.line([(a, b - 34), (a + 52 * s, b - 104)], fill=HOLZ[2], width=4); e.line([(a - 34 * s, b - 80), q], fill=INK, width=11); e.line([(a - 34 * s, b - 80), q], fill=HOLZ[1], width=8); e.line([(a - 34 * s, b - 82), (q[0], q[1] - 2)], fill=HOLZ[0], width=2)
    e.ellipse([a - 34 * s - 22, b - 100, a - 34 * s + 22, b - 56], fill=HOLZ[2], outline=INK, width=3); e.ellipse([a - 34 * s - 16, b - 94, a - 34 * s + 16, b - 62], outline=HOLZ[0], width=2); [e.line([(a - 34 * s, b - 78), (a - 34 * s + 19 * math.cos(w), b - 78 + 19 * math.sin(w))], fill=HOLZ[4], width=2) for w in np.arange(0, 6.2, .785)]; e.ellipse([a - 34 * s - 4, b - 82, a - 34 * s + 4, b - 74], fill=C.MESSING[1], outline=INK)
    e.line([q, (q[0], q[1] + 70)], fill=VD.TAU[3], width=2); e.ellipse([q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6], fill=HOLZ[2], outline=INK); e.rectangle([q[0] - 13, q[1] + 78, q[0] + 13, q[1] + 98], fill=HOLZ[1], outline=INK); [e.line([(q[0] - 12, q[1] + z), (q[0] + 12, q[1] + z)], fill=HOLZ[3]) for z in (84, 91)]; e.line([(q[0] - 13, q[1] + 78), (q[0], q[1] + 68), (q[0] + 13, q[1] + 78)], fill=VD.TAU[2], width=2)


# ---------------------------------------------------------------- Sturmbucht
FELSEN = ((117.6, 225.0), (123.8, 237.6), (116.0, 247.0), (128.5, 218.9), (139.2, 222.4), (146.6, 226.6), (143.6, 240.8), (118.6, 255.8), (134.0, 255.9), (151.8, 254.2), (141.4, 257.8))

def _fels(d, x, y, s):
    r = N.rnd(s * 17 + 3); n = 9; R = 15 + s % 5 * 3; pts = [(x + R * (.75 + .4 * r.random()) * math.cos(2 * math.pi * i / n), y + R * .72 * (.75 + .4 * r.random()) * math.sin(2 * math.pi * i / n)) for i in range(n)]
    d.polygon([(a + (a - x) * .34 + 3, b + (b - y) * .34 + 5) for a, b in pts], fill=WILD[2]); d.polygon([(a + (a - x) * .10, b + (b - y) * .10 + 6) for a, b in pts], fill=WILD[0]); d.polygon([(a, b + 5) for a, b in pts], fill=(58, 58, 54), outline=INK); d.polygon(pts, fill=(112, 110, 100), outline=INK); d.polygon([(x + (a - x) * .6 - 3, y + (b - y) * .6 - 3) for a, b in pts], fill=(146, 143, 130))
    for i in range(16): a = r.random() * 40; b = r.random() * 14; d.ellipse([x - 8 + a, y + 10 + b, x - 4 + a, y + 13 + b], fill=WILD[int(r.integers(0, 2))])


def sturmbucht(base, top, fe):
    if not fe.sieht(106, 212, 160, 266): return
    d = _d(base); p = fe.px
    a, b = p(126.6, 258.8)                                                        # Strudel
    if fe.drin(126.6, 258.8, 3):
        for i in range(170): w = i * .19; r = 4 + i * .33; q = (a + r * math.cos(w), b + r * .62 * math.sin(w)); d.ellipse([q[0] - 2, q[1] - 1, q[0] + 2, q[1] + 1], fill=WILD[(0, 1, 6, 7)[(i // 5) % 4]])
        d.ellipse([a - 7, b - 4, a + 7, b + 4], fill=(18, 62, 82))
    for i, (x, y) in enumerate(FELSEN):
        if fe.drin(x, y, 2): _fels(d, *p(x, y), i)
    for x, y, s in VR.spritzen():
        if fe.drin(x, y, 3): KU.KATALOG["hf_faesser"](base, top, p(x, y)[0] + (24 if s else -24), p(x, y)[1] + 10, seed=4); KU.KATALOG["hf_spritze"](base, top, p(x, y)[0], p(x, y)[1] + 12, seed=s)
    if fe.sieht(144, 226, 153, 242):                                              # Bootshaus: Ladesteg am Kanal, Rampe, Seile
        s = [p(150.7, 229.4), p(150.7, 234.4), p(149.3, 238.0), p(147.7, 237.4), p(149.1, 234.0), p(149.1, 229.8)]; d.polygon([(u + 5, v + 9) for u, v in s], fill=(24, 84, 108)); d.polygon(s, fill=HOLZ[1], outline=INK); y0, y1 = s[0][1], s[2][1]
        for y in range(y0 + 7, y1, 8): t = max(0, (y - s[1][1]) / max(1, s[2][1] - s[1][1])); d.line([(s[5][0] + 2 - 44 * t, y), (s[0][0] - 2 - 44 * t, y)], fill=HOLZ[3])
        for u, v in (s[5], s[4], s[3]): d.rectangle([u - 4, v - 20, u + 3, v + 4], fill=HOLZ[2], outline=INK)
        d.line([(s[5][0], s[5][1] - 14), (s[4][0], s[4][1] - 14), (s[3][0], s[3][1] - 14)], fill=VD.TAU[1], width=3)
    for q, r, art, s in (((118.4, 222.4), (112.6, 224.0), "takel", 1), ((133.8, 220.4), (131.4, 223.4), "flaggen", 3), ((145.4, 224.0), (142.4, 227.6), "takel", 2), ((145.0, 232.4), (151.0, 229.0), "flaggen", 7), ((126.8, 238.6), (117.0, 236.2), "flaggen", 4), ((118.0, 250.2), (112.4, 247.4), "takel", 6), ((133.0, 253.6), (134.4, 259.0), "takel", 9), ((149.2, 252.0), (155.4, 251.2), "flaggen", 11)):
        if fe.drin(*q, 9): VD.spann(base, top, p(q[0], q[1] - 1.4), p(r[0], r[1] - 1.4), art, s)


# ---------------------------------------------------------------- Hansaplatz
def hansaplatz(base, top, fe):
    if not fe.sieht(160, 96, 192, 124): return
    d = _d(base); x, y = fe.px(175, 111); R = 104; r = lambda w, q: (x + q * math.cos(w), y + q * math.sin(w))
    for q, c in ((R + 12, INK), (R + 10, KAI[1]), (R, INK), (R - 2, (62, 88, 112)), (R - 20, INK), (R - 22, KAI[0])): d.ellipse([x - q, y - q, x + q, y + q], fill=c)          # Kompassrose als Mosaik
    for i in range(48): w = math.pi * i / 24; d.line([r(w, R - 2), r(w, R - (19 if i % 4 == 0 else 9))], fill=KAI[1], width=3 if i % 4 == 0 else 1)
    for i in range(64): w = math.pi * i / 32; d.line([r(w, R + 1), r(w, R + 10)], fill=KAI[4])
    for i in list(range(1, 16, 2)) + list(range(2, 16, 4)) + list(range(0, 16, 4)):
        w = math.pi * i / 8; q = 78 if i % 4 == 0 else 62 if i % 2 == 0 else 40; b = q * .20; f = ((168, 62, 46), (120, 40, 32)) if i % 4 == 0 else ((58, 104, 138), (38, 70, 98)) if i % 2 == 0 else ((206, 158, 62), (156, 112, 40)); d.polygon([(x, y), r(w - .42, b * 1.5), r(w, q)], fill=f[0], outline=INK); d.polygon([(x, y), r(w + .42, b * 1.5), r(w, q)], fill=f[1], outline=INK)
    N_ = np.asarray(base.crop((max(0, x - R), max(0, y - R), min(base.width, x + R), min(base.height, y + R)))).copy() if 0 < x + R and 0 < y + R and x - R < base.width and y - R < base.height else None
    if N_ is not None and N_.size:                                                # Steinchen und Abrieb
        gx, gy = max(0, x - R), max(0, y - R); X, Y = np.meshgrid(np.arange(N_.shape[1]) + gx + fe.x0, np.arange(N_.shape[0]) + gy + fe.y0); wx, wy = x + fe.x0, y + fe.y0; m = (X - wx) ** 2 + (Y - wy) ** 2 < (R - 1) ** 2; h = N.hash2(X // 4, Y // 4, 77); f = np.where(h < .2, .88, np.where(h > .85, 1.07, 1.0)) * np.where((X % 4 == 0) | (Y % 4 == 0), .93, 1); N_[m, :3] = np.clip(N_[m, :3] * f[m][:, None], 0, 255).astype(np.uint8); base.paste(Image.fromarray(N_), (gx, gy))
    anker = [(168.0, 104.2), (178.6, 101.0), (186.8, 109.0), (188.2, 115.6), (164.8, 114.6)]
    VD.mast(base, top, x, y, seed=3, hoehe=214, punkte=[fe.px(a, b) for a, b in anker])
    for a, b in anker[::2]: fe.leuchte(175, 105, "kette", "warm", nach=(a, b))
    for u, v, s in ((169, 107, 1), (180, 106, 2), (183, 115, 3), (170, 117, 4)):                                                # Linden in Baumscheiben, Stamm auf der Feldecke
        a, b = fe.px(u, v); d.ellipse([a - 22, b - 14, a + 22, b + 14], fill=KAI[2], outline=INK); d.ellipse([a - 17, b - 10, a + 17, b + 10], fill=(92, 72, 52), outline=(60, 46, 34)); [d.line([(a + 17 * math.cos(w), b + 10 * math.sin(w)), (a + 6 * math.cos(w), b + 4 * math.sin(w))], fill=(56, 60, 64)) for w in np.arange(0, 6.2, .39)]; [d.ellipse([a - q, b - q * .72, a + q, b + q * .72], outline=c, width=w) for q, c, w in ((20, INK, 8), (19, HOLZ[1], 5), (18, HOLZ[0], 1))]; [d.line([(a + 13 * math.cos(w), b + 9 * math.sin(w)), (a + 19 * math.cos(w), b + 14 * math.sin(w))], fill=HOLZ[3]) for w in np.arange(.2, 6.4, .52)]; fe.ding(base, top, "wald:baum.linde", u, v, seed=s, R=40)          # Rundbank


# ---------------------------------------------------------------- Schmugglertor und Übergang zum Dschungel
def tor(base, top, fe):
    if not fe.sieht(158, 250, 182, 274): return
    p = fe.px
    for n, x, y, s in (("faesser", 164.4, 262.4, 2), ("kisten", 165.6, 264.6, 1), ("faesser", 176.2, 259.9, 1)):
        if F.bereich_von(x, y) == "hafen": KU.KATALOG["hf_" + n](base, top, *p(x, y), seed=s)
    VD.spann(base, top, p(160.2, 256.4), p(166.6, 253.4), "netz", 1); VD.spann(base, top, p(157.4, 253.2), p(163.7, 249.6), "laternen", 4)
    import v_hafen_bauten as VB                                                   # über dem Durchgang: Schild, Laternen am Bogen, Netz und schwarze Flagge
    VB.dachschild(top, *p(170.4, 261.6), "fass", C.DUNKELHOLZ); VD.spann(base, top, p(166.8, 266.4), p(174.4, 260.0), "laternen", 7)
    for x, y in ((168.6, 266.0), (172.8, 262.6), (158.6, 253.6), (162.2, 251.2)): fe.leuchte(x, y, "laterne", "orange", 2.4)
    x, y = p(166.0, 263.4); e = ImageDraw.Draw(top); e.line([(x, y), (x, y - 58)], fill=INK, width=5); e.line([(x, y), (x, y - 58)], fill=HOLZ[1], width=3); e.polygon([(x, y - 58), (x + 34, y - 53), (x + 30, y - 43), (x + 35, y - 34), (x, y - 38)], fill=(34, 34, 40), outline=INK); e.ellipse([x + 11, y - 53, x + 20, y - 44], fill=(240, 236, 224)); e.line([(x + 8, y - 42), (x + 23, y - 38)], fill=(240, 236, 224)); e.line([(x + 8, y - 38), (x + 23, y - 42)], fill=(240, 236, 224))


def wurzeln(base, top, fe):
    """Übergang zum Wurzeltunnel: Wurzeln und Farn drängen vom Dschungel in die Netzmachergasse"""
    if not fe.sieht(228, 148, 258, 176): return
    W = _l("A98A5E", "8A6C45", "6B5133", "4A3723"); d = _d(base)
    for i, (x0, y0, x1, y1, b) in enumerate(((246.6, 157.4, 243.7, 158.8, 9), (246.4, 158.6, 243.9, 160.6, 7), (247.2, 167.8, 239.4, 169.4, 12), (247.0, 166.8, 240.6, 167.0, 6), (246.2, 156.6, 242.6, 153.6, 8), (247.6, 168.6, 243.0, 172.0, 8))):
        P = [(x0 + (x1 - x0) * t + math.sin(t * 7 + i) * .28, y0 + (y1 - y0) * t + math.cos(t * 6 + i * 2) * .30) for t in np.linspace(0, 1, 22)]; q = [p for p in P if not (F.begehbar()[int(p[1]), int(p[0])] and abs(p[0] % 1 - .5) < .3 and abs(p[1] % 1 - .5) < .3) or b < 9]
        for f, z in ((INK, 2), (W[2], 0), (W[1], -3), (W[0], -7)):
            for j in range(len(q) - 1):
                w = max(1, int(b * (1 - j / len(q)) + z + 2)); u, v = fe.px(*q[j]), fe.px(*q[j + 1])
                if math.dist(u, v) < 40 and (z > -3 or w > 1): d.line([u, v], fill=f, width=w); d.ellipse([v[0] - w // 2, v[1] - w // 2, v[0] + w // 2, v[1] + w // 2], fill=f)
    g = F.begehbar()
    for i in range(60):
        x, y = 236 + 12 * N.hash2(np.int64(i), np.int64(1), 91), 150 + 25 * N.hash2(np.int64(i), np.int64(2), 91)
        if F.bereich_von(x, y) != "hafen" or g[int(y), int(x)] or (x - 236) / 12 < N.hash2(np.int64(i), np.int64(3), 91) * .8 or not HOFFREI(x, y): continue
        fe.ding(base, top, "wald:busch" if i % 3 else "wald:baum.palme", x, y, seed=i % 20)
    if fe.drin(243, 160, 6): VD.spann(base, top, fe.px(243.4, 158.6), fe.px(244.2, 167.6), "laternen", 5)


def HOFFREI(x, y):
    d = VR.hoffrei(); a, b = int((y - VR.Y0) * VR.Q), int((x - VR.X0) * VR.Q); return 0 <= a < d.shape[0] and 0 <= b < d.shape[1] and d[a, b] >= .4


def luken(base, top, fe):
    """Türen, die man nur findet, wenn man sie kennt: Lagerluke am Becken, Luke mit Bootslaterne im Hof am Kanal"""
    for x, y, f in ((162.5, 218.5, 0), (196.5, 116.5, 1)):
        if not fe.drin(x, y, 2): continue
        a, b = fe.px(x, y); d = _d(base); d.rectangle([a - 16, b - 12, a + 16, b + 12], fill=(92, 84, 72), outline=INK); d.rectangle([a - 13, b - 9, a + 13, b + 9], fill=HOLZ[2], outline=INK); [d.line([(a - 12, b + q), (a + 12, b + q)], fill=HOLZ[4]) for q in (-5, 0, 5)]; d.rectangle([a - 9, b - 9, a - 6, b + 9], fill=(62, 66, 72)); d.rectangle([a + 6, b - 9, a + 9, b + 9], fill=(62, 66, 72)); d.ellipse([a - 3, b + 2, a + 3, b + 8], outline=(190, 196, 200), width=2)
        if f: d.rectangle([a + 19, b - 16, a + 28, b - 3], fill=KU.GLUT[1], outline=INK); d.arc([a + 20, b - 23, a + 27, b - 13], 180, 360, fill=INK, width=2); fe.leuchte(x + .7, y - .3, "laterne", "orange", 1.6)


def hoteleingang(base, top, fe):
    """Eingang des Hafenhotels an der Teergasse (Türfeld 155/139): Läufer, Kübel, Fahnen, Vordach mit Laternen"""
    if not fe.drin(155.5, 140, 5): return
    x, y = fe.px(155.5, 140); fe.ding(base, top, "hafen:teppich", 155.5, 140.1, laenge=84, breite=34, lage="unten")
    for q in (-1, 1): fe.ding(base, top, "gruen:topf", 155.5 + q * .5, 141.0, pflanze="buchs", topf="blau", groesse="m", seed=2)
    d = ImageDraw.Draw(top)
    for q in (-34, 34): d.line([(x + q, y + 14), (x + q, y - 40)], fill=INK, width=5); d.line([(x + q, y + 14), (x + q, y - 40)], fill=C.MESSING[1], width=3); d.rectangle([x + q - 6, y - 50, x + q + 6, y - 38], fill=KU.GLUT[1], outline=INK); d.rectangle([x + q - 3, y - 47, x + q + 2, y - 41], fill=KU.GLUT[0])
    for i in range(9): a = x - 40 + i * 9; d.polygon([(a, y - 34), (a + 9, y - 34), (a + 9, y - 8), (a, y - 8)], fill=C.BLAU[1] if i % 2 == 0 else (250, 244, 228), outline=INK); d.pieslice([a, y - 13, a + 9, y - 2], 0, 180, fill=C.BLAU[1] if i % 2 == 0 else (250, 244, 228), outline=INK)
    d.line([(x - 41, y - 35), (x + 41, y - 35)], fill=INK, width=2); d.rectangle([x - 22, y - 32, x + 22, y - 16], fill=C.BLAU[2], outline=C.MESSING[0]); zw, zh = T.zeichen_mass("hf_anker"); T.zeichen(d, x - zw // 2, y - 24 - zh // 2 + 1, "hf_anker", (255, 248, 226), C.GELB[1]); [T.zeichen(d, x + q, y - 27, "stern", C.GELB[0]) for q in (-18, 11)]
    for q in (-1, 1): fe.leuchte(155.5 + q * 1.06, 138.7, "laterne", "warm", 2.4)
