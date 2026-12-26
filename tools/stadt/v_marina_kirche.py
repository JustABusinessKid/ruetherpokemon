"""Església de Sant Elm (Sant Salvador de la Marina), die Kirche von La Marina, von Hand: Der Rumpf ist das Haus 173542980 aus v_marina_haus.py
(weiß gekalkt, Ziegeldach). Hier kommen dazu: First und Schattenseite des Satteldachs, die Giebelfront mit Portal an der unteren Spitze
(Carrer de Mar) und der Glockenturm an der Ostseite (feste Felder 254–255 / 249–250, neben dem Vorsprung des Grundrisses). Koordinaten in Feldern der Karte.
Erfunden: Lage von Portal und Turm am Grundriss (der Grundriss aus OSM zeigt nur den Umriss), Uhr, Form der Haube."""
import numpy as np
from PIL import Image, ImageDraw
import k_haeuser as KH, pal_haeuser as C

MITTE = (250.6, 255.0)
FIRST = ((253.35, 246.6), (249.25, 261.3))            # Firstlinie des Schiffs
FRONT = (247.1, 263.95, 92, 100)                      # Giebelfront: linke untere Ecke (Felder), Breite, Höhe in Pixeln
TURM = (254.5, 250.9, 48, 176)                         # Turm: linke untere Ecke (Felder), Breite, Höhe in Pixeln
INK = C.INK


def _front(w, h):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); K = C.KALK; S = C.STEIN; m = w // 2
    d.polygon([(0, h - 1), (0, 30), (10, 30), (10, 22), (m - 16, 8), (m - 16, 2), (m + 16, 2), (m + 16, 8), (w - 11, 22), (w - 11, 30), (w - 1, 30), (w - 1, h - 1)], fill=K[1], outline=INK)
    d.line([(1, 31), (1, h - 2)], fill=K[0]); d.line([(w - 3, 31), (w - 3, h - 2)], fill=K[2]); d.line([(w - 2, 31), (w - 2, h - 2)], fill=K[3])
    d.line([(11, 23), (m - 15, 9)], fill=K[0]); d.line([(m + 15, 9), (w - 12, 23)], fill=K[2])
    for y in range(40, h - 6, 17):                                            # Fugen und Flecken im Kalk
        d.line([(4 + y % 9, y), (16 + y % 13, y)], fill=K[2]); d.line([(w - 30 + y % 7, y + 6), (w - 12, y + 6)], fill=K[2])
    d.rectangle([m - 3, 4, m + 3, 20], fill=K[1]); d.rectangle([m - 6, 5, m + 6, 20], outline=K[3])                      # Glockenjoch im Giebel
    d.rectangle([m - 4, 8, m + 4, 20], fill=C.GLAS[3]); d.pieslice([m - 4, 4, m + 4, 12], 180, 360, fill=C.GLAS[3])
    d.rectangle([m - 2, 11, m + 2, 16], fill=C.MESSING[1], outline=C.MESSING[2]); d.point((m, 17), fill=C.MESSING[0])
    d.line([(m, -1), (m, 2)], fill=C.EISEN)
    d.ellipse([m - 9, 32, m + 9, 50], fill=S[1], outline=S[3]); d.ellipse([m - 6, 35, m + 6, 47], fill=C.GLAS[2], outline=S[3])   # Rundfenster
    d.line([(m, 35), (m, 47)], fill=S[2]); d.line([(m - 6, 41), (m + 6, 41)], fill=S[2]); d.point((m - 3, 38), fill=C.GLAS[0]); d.point((m + 2, 44), fill=C.GLAS[1])
    d.rectangle([m - 19, h - 46, m + 19, h - 1], fill=S[1], outline=S[3]); d.pieslice([m - 19, h - 62, m + 19, h - 30], 180, 360, fill=S[1], outline=S[3])   # Portal aus Sandstein
    d.rectangle([m - 18, h - 45, m + 18, h - 2], fill=S[1]); d.line([(m - 17, h - 46), (m - 17, h - 2)], fill=S[0]); d.line([(m + 17, h - 46), (m + 17, h - 2)], fill=S[2])
    H = C.DUNKELHOLZ
    d.rectangle([m - 12, h - 38, m + 12, h - 1], fill=H[1], outline=INK); d.pieslice([m - 12, h - 50, m + 12, h - 26], 180, 360, fill=H[1], outline=INK)
    d.rectangle([m - 11, h - 37, m + 11, h - 2], fill=H[1]); d.line([(m, h - 49), (m, h - 2)], fill=H[2])
    for x in (m - 8, m + 3):
        d.rectangle([x, h - 32, x + 5, h - 20], outline=H[2]); d.rectangle([x, h - 16, x + 5, h - 5], outline=H[2]); d.line([(x + 1, h - 31), (x + 4, h - 31)], fill=H[0])
    d.point((m - 2, h - 18), fill=C.MESSING[0]); d.point((m + 2, h - 18), fill=C.MESSING[0])
    d.rectangle([m - 23, h - 3, m + 23, h - 1], fill=S[2], outline=S[4])                                                  # Stufe
    for x in (m - 30, m + 27):                                                                                          # Wandlaternen
        d.line([(x, h - 40), (x + 3, h - 40)], fill=C.EISEN); d.rectangle([x + 1, h - 39, x + 3, h - 34], fill=C.GELB[0], outline=C.EISEN)
    for x in (8, w - 14):                                                                                               # zwei Lorbeer im Kübel
        d.rectangle([x, h - 8, x + 6, h - 1], fill=C.TOPF[1], outline=C.TOPF[2]); d.ellipse([x - 2, h - 19, x + 8, h - 7], fill=C.BLATT[2], outline=C.BLATT[3]); d.point((x + 1, h - 15), fill=C.BLATT[0])
    d.line([(0, h - 1), (w - 1, h - 1)], fill=K[4])
    return im


def _turm(w, h):
    im = Image.new("RGBA", (w, h + 14), (0, 0, 0, 0)); d = ImageDraw.Draw(im); K = C.KALK; Z = C.ZIEGEL; o = 14
    hb = 34                                                                    # Höhe der Haube
    d.rectangle([2, o + hb, w - 3, o + h - 1], fill=K[1], outline=INK)         # Schaft
    d.rectangle([3, o + hb + 1, 6, o + h - 2], fill=K[0]); d.rectangle([w - 9, o + hb + 1, w - 4, o + h - 2], fill=K[2])
    for y in range(o + hb + 60, o + h - 8, 23): d.line([(8 + y % 11, y), (20 + y % 7, y)], fill=K[2])
    yg = o + hb + 44                                                           # Gesims unter der Glockenstube
    d.rectangle([0, yg, w - 1, yg + 3], fill=K[0], outline=INK); d.rectangle([0, o + hb - 2, w - 1, o + hb + 2], fill=K[0], outline=INK)
    m = w // 2
    d.rectangle([m - 9, o + hb + 16, m + 9, yg - 1], fill=C.GLAS[3], outline=K[3]); d.pieslice([m - 9, o + hb + 6, m + 9, o + hb + 26], 180, 360, fill=C.GLAS[3], outline=K[3])   # Schallöffnung
    d.rectangle([m - 5, o + hb + 20, m + 5, o + hb + 32], fill=C.MESSING[1], outline=C.MESSING[2]); d.line([(m - 6, o + hb + 33), (m + 6, o + hb + 33)], fill=C.MESSING[2]); d.point((m, o + hb + 35), fill=C.MESSING[0])
    d.line([(m - 8, o + hb + 18), (m + 8, o + hb + 18)], fill=C.DUNKELHOLZ[2])
    d.line([(m - 9, yg - 6), (m + 9, yg - 6)], fill=C.EISEN); [d.line([(x, yg - 6), (x, yg - 1)], fill=C.EISEN) for x in range(m - 8, m + 9, 4)]
    yu = yg + 16                                                               # Uhr
    d.ellipse([m - 10, yu, m + 10, yu + 20], fill=(250, 246, 232), outline=INK); d.ellipse([m - 8, yu + 2, m + 8, yu + 18], outline=C.STEIN[3])
    d.line([(m, yu + 10), (m, yu + 4)], fill=INK); d.line([(m, yu + 10), (m + 4, yu + 12)], fill=INK)
    for dx, dy in ((0, 3), (0, 17), (-7, 10), (7, 10)): d.point((m + dx, yu + dy), fill=C.STEIN[4])
    for y in (yu + 34, yu + 62):                                               # schmale Fenster im Schaft
        if y + 12 < o + h - 6: d.rectangle([m - 3, y, m + 3, y + 12], fill=C.GLAS[2], outline=K[3]); d.line([(m - 2, y + 1), (m - 2, y + 11)], fill=C.GLAS[1])
    d.polygon([(1, o + hb - 3), (m, o + 2), (w - 2, o + hb - 3)], fill=Z[1], outline=INK)                                  # Haube: Ziegelpyramide
    d.polygon([(2, o + hb - 4), (m, o + 3), (m, o + hb - 4)], fill=Z[0])
    for y in range(o + 8, o + hb - 3, 5):
        t = (y - o - 2) / (hb - 5); d.line([(m - int(t * (m - 2)) + 1, y), (m + int(t * (m - 3)), y)], fill=Z[2])
    d.line([(m, o + 3), (m, o + hb - 4)], fill=Z[3])
    d.line([(m, o - 12), (m, o + 2)], fill=C.EISEN); d.line([(m - 4, o - 7), (m + 4, o - 7)], fill=C.EISEN); d.ellipse([m - 2, o - 1, m + 2, o + 3], fill=C.MESSING[1], outline=C.MESSING[2])   # Kreuz, Kugel
    d.line([(2, o + h - 1), (w - 3, o + h - 1)], fill=K[4])
    return im


def zeichne(base, top, fenster):
    """Dachfirst, Giebelfront und Glockenturm über den Rumpf legen; Lichter für die Nacht"""
    if not fenster.drin(*MITTE, 16): return
    # Satteldach: Seite rechts des Firsts im Schatten, heller First
    (ax, ay), (bx, by) = fenster.px(*FIRST[0]), fenster.px(*FIRST[1])
    e = next((q for q in __import__("render").hausliste() if q["id"] == 173542980), None)
    if e:
        poly = [(x - fenster.x0, y - fenster.y0) for x, y in e["eintraege"][0]["polygon"]]
        mi = Image.new("L", base.size, 0); ImageDraw.Draw(mi).polygon(poly, fill=1)
        mask = np.asarray(mi).astype(bool)
        db, _ = KH._laeufe(mask)
        dach = mask & (db > 80)
        yy, xx = np.nonzero(dach)
        if len(yy):
            seite = (bx - ax) * (yy - ay) - (by - ay) * (xx - ax)
            a = np.asarray(base).copy()
            r = seite < 0                                                    # rechts des Firsts (Licht von links oben)
            a[yy[r], xx[r], :3] = (a[yy[r], xx[r], :3].astype(np.float32) * 0.82 + np.array(C.SCHATTEN, np.float32) * 0.18).astype(np.uint8)
            base.paste(Image.fromarray(a))
            d = ImageDraw.Draw(base)
            d.line([(ax, ay), (bx, by)], fill=C.ZIEGEL[0], width=3); d.line([(ax + 2, ay), (bx + 2, by)], fill=C.ZIEGEL[3], width=1)
    # Giebelfront an der unteren Spitze
    fx, fy, w, h = FRONT; x, y = fenster.px(fx, fy)
    KH.setze(base, _front(w, h), x, y - h + 1)
    # Glockenturm: der Fuß in base, alles darüber in top (Figuren gehen dahinter durch)
    tx, ty, w, h = TURM; x, y = fenster.px(tx, ty); t = _turm(w, h); H = t.size[1]
    sh = np.zeros((base.size[1], base.size[0]), bool)
    KH.schatten_maske(sh, [(x + 2, y - 60), (x + w - 2, y - 60), (x + w - 2, y), (x + 2, y)], 150); KH.schatten_anwenden(base, sh)
    fuss = 34
    KH.setze(base, t.crop((0, H - fuss, w, H)), x, y - fuss + 1); KH.setze(top, t.crop((0, 0, w, H - fuss)), x, y - H + 1)
    fenster.leuchte(tx + w / 64, ty - (h - 34 - 24) / 32, "fenster", "warm", b=16, h=22)          # Glockenstube
    fenster.leuchte(tx + w / 64, ty - (h - 34 - 70) / 32, "schrift", "weiss", r=1.6, b=18, h=18)   # Uhr
    for dx in (-28, 29): fenster.leuchte(fx + (FRONT[2] / 2 + dx) / 32, fy - 37 / 32, "laterne", "warm", r=2.2)
    fenster.leuchte(fx + FRONT[2] / 64, fy - 59 / 32, "fenster", "blau", b=12, h=12)              # Rundfenster
