"""Kulissen der Schmugglergrotte (Boots-Dark-Ride im Felsmassiv): Fels, Kanal, Bruecke, Nebel, Felsspalt, Lager, Kartenspiel, Zoll, Schiff gegen
Zollboot, Wasserfontaenen, Schatz. Aufbau wie tools/ibiza/infurn.py; gebacken wird menschenleer (die Figuren der Szenen stehen als Stellen im
Ortsverzeichnis: figur [x, y, rolle], effekt [x, y, was])."""
import math
import numpy as np
from PIL import Image, ImageDraw
import noise as N, pal as P
import inroom
from inroom import T, dark, lite
import infurn as F
import moebel_hafen as H
from moebel_hafen import HOLZ0, HOLZ1, HOLZ2, HOLZ3, TEER, MESSING, MESSING2, EISEN, EISEN0, TAU, TAU2, ROT, WEISS, GLUT

INK = P.INK
FELS0, FELS1, FELS2, FELS3 = (150, 138, 124), (116, 106, 96), (52, 49, 50), (30, 28, 32)
GOLD0, GOLD1, GOLD2 = (255, 232, 130), (240, 196, 70), (176, 126, 36)


def felsmassiv(room, stil="fels"):
    """Alles, was nicht Boden ist, wird Fels: Wandflaechen des Stils `stil`, alle Mauerkronen und der leere Rand. Wandflaechen (Nordwaende) bekommen Schichtung,
    Kronen eine dunkle Felsdecke, die mit dem Abstand zum naechsten Boden dunkler wird. Laeuft als erste Wanddeko (vor Tueren und Schildern)."""
    def deco(r, d, im, px, py, pw, ph):
        w, h = r.w, r.h
        boden = np.array([[r.kind[y][x] not in ("wall", "void") for x in range(w)] for y in range(h)])
        fels = np.array([[(r.kind[y][x] == "void") or (r.kind[y][x] == "wall" and r.wstyle[y][x] == stil) for x in range(w)] for y in range(h)])
        face = np.array([[r.facerow(x, y) for x in range(w)] for y in range(h)])
        dist = np.full((h, w), 9, np.int32); dist[boden] = 0
        for _ in range(8):
            n = dist.copy()
            n[1:, :] = np.minimum(n[1:, :], dist[:-1, :] + 1); n[:-1, :] = np.minimum(n[:-1, :], dist[1:, :] + 1)
            n[:, 1:] = np.minimum(n[:, 1:], dist[:, :-1] + 1); n[:, :-1] = np.minimum(n[:, :-1], dist[:, 1:] + 1)
            dist = n
        Y, X = np.mgrid[0:h * T, 0:w * T]; ty, tx = Y // T, X // T
        arr = np.asarray(im).copy(); rgb = arr[..., :3]
        v = N.fbm(X, Y, 64, 701, 3); d1, d2, ox, oy, idv = N.cells(X, Y, 44, 703)
        top = (~boden & (face == 0))[ty, tx]; fl = (fels & (face > 0))[ty, tx]
        f = np.clip(1.18 - 0.14 * dist[ty, tx], 0.55, 1.1)[..., None]
        c = np.empty(rgb.shape, np.float32); c[:] = FELS2
        c[v > 0.56] = lite(FELS2, 7); c[v < 0.42] = dark(FELS2, 0.88); c[(ox + oy) < -16] = lite(FELS2, 12); c[d2 - d1 < 1.1] = dark(FELS2, 0.7)
        rgb[top] = np.clip(c * f, 0, 255).astype(np.uint8)[top]
        vv = (Y % T) + np.where(face[ty, tx] == 1, T, 0)
        vv = np.where((face[ty, tx] == 1) & ~(np.roll(face, 1, axis=0)[ty, tx] == 2), (Y % T) * 2, vv)
        g = np.empty(rgb.shape, np.float32); g[:] = FELS1
        wob = (v * 26).astype(np.int32)
        g[(vv + wob) % 11 < 2] = dark(FELS1, 0.78); g[(vv + wob) % 11 == 5] = lite(FELS1, 14)
        g[(idv > 0.7) & (d1 < 6)] = FELS0; g[d2 - d1 < 1.0] = FELS3
        g[vv < 5] = lite(FELS0, 10); g[vv > 57] = FELS3
        rgb[fl] = np.clip(g, 0, 255).astype(np.uint8)[fl]
        # dunkle Kante, wo Felsdecke seitlich oder unten an Boden stoesst
        b = np.pad(boden, 1)
        links, rechts, unten = b[1:-1, :-2][ty, tx], b[1:-1, 2:][ty, tx], b[2:, 1:-1][ty, tx]
        kante = top & ((links & (X % T < 2)) | (rechts & (X % T > T - 3)) | (unten & (Y % T > T - 3)))
        rgb[kante] = FELS3
        arr[..., :3] = rgb
        im.paste(Image.fromarray(arr, "RGBA"))
    room.wallart.insert(0, (deco, 0, 0, room.w, room.h, {}))


def felsen(art="brocken"):
    """Felsbrocken oder Tropfsteine auf dem Boden (nicht begehbar), eines je Feld"""
    def item(room, x, y, w, h):
        for j in range(h):
            for i in range(w):
                m, e = (x + i) * T + 16, (y + j + 1) * T - 2; k = (x + i) * 7 + (y + j) * 13
                def draw(d, im, m=m, e=e, k=k):
                    room.shadow(m - 13, e - 9, m + 13, e, 1)
                    if art == "tropfstein":
                        for u, hh in ((-8, 16 + k % 7), (1, 26 + k % 9), (9, 13 + k % 5)):
                            d.polygon([(m + u - 6, e), (m + u, e - hh), (m + u + 6, e)], fill=FELS1, outline=INK); d.line([(m + u - 2, e - 2), (m + u, e - hh + 3)], fill=FELS0)
                    else:
                        d.polygon([(m - 14, e), (m - 11, e - 14 - k % 5), (m - 2, e - 22 - k % 6), (m + 9, e - 17), (m + 14, e - 6), (m + 12, e)], fill=FELS1, outline=INK)
                        d.polygon([(m - 9, e - 13 - k % 5), (m - 2, e - 20 - k % 6), (m + 6, e - 16), (m - 1, e - 11)], fill=FELS0)
                        d.line([(m + 2, e - 10), (m + 8, e - 2)], fill=FELS3)
                room.add(e, draw)
    return item


def bruecke(room, zellen):
    """Fussgaengerbruecke ueber den Kanal (die Felder sind begehbarer Stegboden): Gelaender und Balken auf der Deck-Ebene, das Boot faehrt darunter durch"""
    Z = sorted(zellen); xs = [x for x, y in Z]; ys = [y for x, y in Z]
    a, b, c, e = min(xs) * T, min(ys) * T, (max(xs) + 1) * T, (max(ys) + 1) * T
    def schatten(d, im):
        d.rectangle([a + 4, e - 2, c + 2, e + 5], fill=(12, 30, 40))
    room.add(-860, schatten)
    def oben(d, im):
        hoch = (e - b) > (c - a)
        if hoch:
            for q in (a, c - 4): d.rectangle([q, b - 2, q + 3, e + 1], fill=HOLZ3 + (255,), outline=INK + (255,))
            for v in range(int(b), int(e) + 1, 16):
                for q in (a, c - 4): d.rectangle([q - 1, v - 10, q + 4, v + 1], fill=TEER + (255,), outline=INK + (255,))
        else:
            for v in (b, e - 4): d.rectangle([a - 2, v, c + 1, v + 3], fill=HOLZ3 + (255,), outline=INK + (255,))
    room.top(oben)
    for (x, y) in Z: room.spot("bruecke", (x + 0.5) * T, (y + 0.5) * T)


def nebel(room, x0, y0, x1, y1, dichte=1.0, seed=5):
    """Nebelschwaden ueber einem Feldrechteck (Deck-Ebene, durchscheinend)"""
    def oben(d, im):
        ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); do = ImageDraw.Draw(ov)
        r = N.rnd(seed * 977 + x0 * 31 + y0)
        for i in range(int((x1 - x0 + 1) * (y1 - y0 + 1) * 1.6 * dichte)):
            cx = (x0 + r.random() * (x1 - x0 + 1)) * T; cy = (y0 + r.random() * (y1 - y0 + 1)) * T; rw = 18 + r.random() * 30; rh = 6 + r.random() * 9
            do.ellipse([cx - rw, cy - rh, cx + rw, cy + rh], fill=(226, 236, 240, int(20 + r.random() * 26)))
        im.alpha_composite(ov)
    room.top(oben)


def fontaene(room, fx, fy, gross=1.0, stelle=True):
    """Wasserfontaene auf dem Wasser, Fuss bei Feld (fx, fy) (Kommazahl)"""
    px, py = fx * T, fy * T
    def unten(d, im):
        d.ellipse([px - 13 * gross, py - 5 * gross, px + 13 * gross, py + 6 * gross], fill=(150, 206, 214), outline=(226, 244, 248))
        d.ellipse([px - 7 * gross, py - 2 * gross, px + 7 * gross, py + 3 * gross], fill=(236, 248, 250))
    room.add(py - 300, unten)
    def oben(d, im):
        hh = 44 * gross
        d.polygon([(px - 6 * gross, py), (px - 9 * gross, py - hh * 0.7), (px, py - hh), (px + 9 * gross, py - hh * 0.7), (px + 6 * gross, py)], fill=(226, 244, 250, 200))
        d.polygon([(px - 2 * gross, py), (px - 3 * gross, py - hh * 0.8), (px + 3 * gross, py - hh * 0.8), (px + 2 * gross, py)], fill=(255, 255, 255, 235))
        for k in range(7):
            t = k * 0.9 + fx; qx, qy = px + math.cos(t) * 13 * gross, py - hh * (0.55 + 0.4 * abs(math.sin(t * 1.7)))
            d.ellipse([qx - 2, qy - 2, qx + 2, qy + 2], fill=(240, 250, 255, 220))
    room.top(oben)
    if stelle: room.spot("effekt", px, py, "fontaene")
    room.lamp(px, py - 8, 60, 0.7)


def felsspalt(room, x0, x1, y, offen=0.45):
    """Versteckter Felsspalt quer ueber den Kanal (Wasserfelder x0..x1 in Zeile y): zwei Felsplatten, die auseinanderfahren (Deck-Ebene), dazwischen Licht"""
    a, c = x0 * T, (x1 + 1) * T; b, e = y * T - 14, (y + 1) * T + 6; m = (a + c) / 2; g = (c - a) * offen / 2
    def unten(d, im):
        d.polygon([(m - g, b + 8), (m + g, b + 8), (m + g + 6, e + 14), (m - g - 6, e + 14)], fill=(84, 150, 150))            # Lichtschein auf dem Wasser
        for q in (a + 2, c - 6): d.rectangle([q, b + 2, q + 3, e], fill=EISEN, outline=INK)
    room.add(b - 400, unten)
    def oben(d, im):
        for u0, u1, sgn in ((a - 6, m - g, 1), (m + g, c + 6, -1)):
            d.polygon([(u0, b - 6), (u1, b - 2), (u1 + sgn * 3, (b + e) / 2), (u1, e + 2), (u0, e + 6)], fill=FELS1 + (255,), outline=INK + (255,))
            d.polygon([(u0, b - 6), (u1, b - 2), (u1, b + 6), (u0, b + 3)], fill=FELS0 + (255,))
            for k in range(3): d.line([(u0 + 5 + k * 9 * sgn + (0 if sgn > 0 else (u1 - u0) - 10), b + 8), (u0 + 3 + k * 9 * sgn + (0 if sgn > 0 else (u1 - u0) - 10), e)], fill=FELS3 + (255,))
        d.line([(a - 6, b - 8), (c + 6, b - 8)], fill=EISEN + (255,), width=3)                                              # Laufschiene der Platten
        for q in (m - g - 8, m + g + 8): d.ellipse([q - 4, b - 12, q + 4, b - 4], fill=EISEN0 + (255,), outline=INK + (255,))
    room.top(oben)
    room.spot("effekt", a + 29, e, "felsspalt")            # am linken Ufer verankert; Mitte des Spalts = Halt der Szene 2


def schatz(glanz=True):
    """Der versteckte Schatz: Goldhaufen, offene Truhe, Pokale, Perlenkette (Feldstueck, mindestens 2 x 2)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        mx = (a + c) / 2
        room.spot("schatz", c - 8, (b + e) / 2)
        def draw(d, im):
            r = N.rnd(x * 131 + y * 17)
            room.shadow(a + 4, e - 14, c - 4, e)
            d.polygon([(a + 3, e), (a + 10, e - (e - b) * 0.45), (mx - 6, e - (e - b) * 0.7), (mx + 10, e - (e - b) * 0.62), (c - 8, e - (e - b) * 0.35), (c - 2, e)], fill=GOLD1, outline=INK)
            d.polygon([(a + 12, e - (e - b) * 0.42), (mx - 5, e - (e - b) * 0.66), (mx + 8, e - (e - b) * 0.58), (mx - 2, e - (e - b) * 0.36)], fill=GOLD0)
            for i in range(int(w * h * 16)):
                qx = a + 8 + r.random() * (c - a - 16); t = abs(qx - mx) / ((c - a) / 2); qy = e - 3 - r.random() * (e - b) * 0.6 * (1 - t * 0.7)
                d.ellipse([qx - 2, qy - 1, qx + 2, qy + 1], fill=[GOLD0, GOLD1, GOLD2][int(r.integers(0, 3))], outline=GOLD2)
            tx, ty = mx + 2, e - (e - b) * 0.62                                                                              # Truhe obenauf, Deckel offen
            d.rectangle([tx - 13, ty - 4, tx + 13, ty + 10], fill=(104, 62, 40), outline=INK); d.rectangle([tx - 13, ty + 2, tx + 13, ty + 4], fill=MESSING2)
            d.polygon([(tx - 13, ty - 4), (tx - 10, ty - 17), (tx + 10, ty - 17), (tx + 13, ty - 4)], fill=(84, 48, 32), outline=INK)
            d.rectangle([tx - 11, ty - 6, tx + 11, ty - 2], fill=GOLD1, outline=GOLD2)
            for k, (u, cc) in enumerate(((-7, (206, 40, 60)), (0, (60, 150, 220)), (6, (80, 190, 110)))): d.ellipse([tx + u - 2, ty - 8, tx + u + 2, ty - 4], fill=cc, outline=INK)
            gx, gy = a + 12, e - 8
            d.polygon([(gx - 4, gy - 10), (gx + 4, gy - 10), (gx + 2, gy - 4), (gx - 2, gy - 4)], fill=GOLD0, outline=GOLD2); d.rectangle([gx - 1, gy - 4, gx + 1, gy], fill=GOLD1); d.rectangle([gx - 3, gy, gx + 3, gy + 1], fill=GOLD2)
            for k in range(9): d.ellipse([c - 30 + k * 3, e - 9 + int(3 * math.sin(k)), c - 28 + k * 3, e - 7 + int(3 * math.sin(k))], fill=(250, 246, 236), outline=(170, 170, 176))
            if glanz:
                for k in range(6):
                    qx, qy = a + 10 + r.random() * (c - a - 20), b + 8 + r.random() * (e - b - 20)
                    d.line([(qx - 3, qy), (qx + 3, qy)], fill=(255, 255, 240)); d.line([(qx, qy - 3), (qx, qy + 3)], fill=(255, 255, 240))
        room.add(e, draw)
        if glanz: room.lamp(mx, (b + e) / 2 + 6, 96, 1.3); room.lamp(mx, (b + e) / 2, 50, 1.0)
    return item


def kartentisch():
    """Das Kartenspiel: runder Tisch mit Karten, Muenzen, Kruegen und einer Flasche, drei Hocker (einer umgestossen), Laterne darueber (Feldstueck 2 x 2)"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T + 2
        room.spot("tisch", cx, cy)
        pl = [(cx - 25, cy - 4), (cx + 25, cy - 6), (cx - 4, cy + 23)]
        for qx, qy in pl[:2]: room.spot("figur", qx, qy, "kartenspieler")      # der dritte ist aufgesprungen, sein Hocker liegt am Boden: verraeter steht an der Schatzkarte
        def draw(d, im):
            for qx, qy in pl[:2]: d.ellipse([qx - 7, qy - 6, qx + 7, qy + 6], fill=HOLZ2, outline=INK); d.ellipse([qx - 4, qy - 4, qx + 2, qy + 1], fill=lite(HOLZ2, 24))
            room.shadow(cx - 17, cy - 10, cx + 17, cy + 14, 1)
            d.ellipse([cx - 17, cy - 9, cx + 17, cy + 13], fill=dark(HOLZ1, 0.8), outline=INK); d.ellipse([cx - 17, cy - 13, cx + 17, cy + 9], fill=HOLZ0, outline=INK)
            for k, (u, v_, an) in enumerate(((-9, -5, 0.3), (-4, 1, -0.4), (5, -6, 0.7), (8, 2, -0.2), (0, -2, 1.1), (-11, 3, 0.9))):
                pts = [(cx + u + math.cos(an + t) * 4.2, cy + v_ + math.sin(an + t) * 3.2) for t in (0.6, 2.5, 3.75, 5.65)]
                d.polygon(pts, fill=(250, 248, 240), outline=(120, 120, 126)); d.point((cx + u, cy + v_), fill=ROT if k % 2 else INK)
            for u, v_ in ((2, 4), (4, 5), (0, 6), (11, -3)): d.ellipse([cx + u - 2, cy + v_ - 1, cx + u + 2, cy + v_ + 1], fill=GOLD1, outline=GOLD2)
            d.rectangle([cx - 14, cy - 9, cx - 10, cy - 3], fill=(206, 196, 176), outline=INK); d.rectangle([cx + 10, cy + 3, cx + 13, cy + 8], fill=(206, 196, 176), outline=INK)
            d.rectangle([cx - 2, cy - 12, cx + 1, cy - 4], fill=(60, 96, 70), outline=INK); d.rectangle([cx - 1, cy - 15, cx, cy - 12], fill=(60, 96, 70))
            qx, qy = pl[2]                                                                                                   # der umgestossene Hocker
            d.ellipse([qx - 9, qy - 4, qx + 1, qy + 6], fill=HOLZ2, outline=INK); d.line([(qx + 1, qy - 2), (qx + 10, qy - 5)], fill=HOLZ3, width=2); d.line([(qx + 1, qy + 4), (qx + 10, qy + 5)], fill=HOLZ3, width=2)
        room.add(cy + 14, draw)
        H.haengelaterne(room, cx, cy - 2)
    return item


def zolltor():
    """Wanddeko: Der Zoll dringt ein. Aufgebrochene Bohlentuer im Fels, Splitter am Boden, Lichtkeil der Blendlaternen bis auf das Wasser (zwei Felder breit)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px, px + pw, py + ph; mx = (a + c) / 2; b = py + 8
        ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); do = ImageDraw.Draw(ov)
        do.polygon([(mx - 18, e), (mx + 18, e), (mx + 58, e + 104), (mx - 46, e + 104)], fill=(255, 244, 170, 84))
        do.polygon([(mx - 9, e), (mx + 9, e), (mx + 26, e + 104), (mx - 18, e + 104)], fill=(255, 250, 210, 104))
        im.alpha_composite(ov)
        d.rectangle([a + 8, b, c - 8, e - 1], fill=(250, 240, 190), outline=INK)                                              # helle Oeffnung
        for q0, q1 in ((a + 3, a + 10), (c - 10, c - 3)): d.rectangle([q0, b - 4, q1, e - 1], fill=HOLZ3, outline=INK)
        d.rectangle([a + 2, b - 7, c - 2, b], fill=HOLZ3, outline=INK)
        m = (b + e) / 2
        d.polygon([(a + 10, b), (a + 23, b), (a + 17, m), (a + 25, e - 1), (a + 10, e - 1)], fill=HOLZ1, outline=INK)          # Reste des Tuerblatts
        d.polygon([(c - 10, b), (c - 19, b), (c - 14, m - 5), (c - 23, e - 1), (c - 10, e - 1)], fill=HOLZ1, outline=INK)
        for q in (a + 14, c - 14): d.line([(q, b + 3), (q, e - 4)], fill=dark(HOLZ1, 0.7))
        for k, (u, v_, an) in enumerate(((-20, 6, 0.5), (-7, 13, -0.3), (9, 8, 0.9), (22, 15, 0.1), (2, 22, -0.8), (-24, 21, 1.3))):
            d.line([(mx + u, e + v_), (mx + u + math.cos(an) * 9, e + v_ + math.sin(an) * 5)], fill=HOLZ0 if k % 2 else HOLZ2, width=3)
        d.rectangle([mx - 4, m - 2, mx + 4, m + 10], fill=EISEN, outline=INK); d.rectangle([mx - 2, m, mx + 2, m + 8], fill=(255, 250, 210))       # Blendlaterne im Durchbruch
        room.lamp(mx, e + 26, 84, 1.1)
    return deco


def schatten():
    """Wanddeko: Schatten rennender Gestalten mit Hut und Laterne auf der Felswand"""
    def deco(room, d, im, px, py, pw, ph):
        e = py + ph - 3
        for k, q in enumerate(range(int(px) + 10, int(px + pw) - 8, 22)):
            hh = min(ph - 8, 34) - (k % 2) * 5; col = (40, 38, 44)
            d.polygon([(q - 5, e), (q - 7, e - hh * 0.55), (q - 3, e - hh * 0.8), (q + 4, e - hh * 0.8), (q + 8, e - hh * 0.5), (q + 4, e)], fill=col)
            d.ellipse([q - 4, e - hh, q + 4, e - hh * 0.78], fill=col); d.polygon([(q - 8, e - hh * 0.92), (q + 8, e - hh * 0.92), (q + 4, e - hh * 1.04), (q - 4, e - hh * 1.04)], fill=col)
            d.line([(q + 6, e - hh * 0.6), (q + 13, e - hh * 0.7)], fill=col, width=2)
    return deco


def aus():
    """Erloschene Laterne am Pfahl (Szene „Lampen gehen aus“)"""
    def item(room, x, y, w, h):
        m, e = x * T + 16, (y + 1) * T - 3
        room.spot("effekt", m, e - 12, "lampe-aus")
        def draw(d, im):
            room.shadow(m - 5, e - 4, m + 5, e, 1)
            d.rectangle([m - 2, e - 34, m + 2, e], fill=TEER, outline=INK); d.rectangle([m - 5, e - 3, m + 5, e], fill=TEER, outline=INK)
            d.rectangle([m - 6, e - 48, m + 6, e - 34], fill=EISEN, outline=INK); d.rectangle([m - 4, e - 46, m + 4, e - 36], fill=(50, 54, 62)); d.line([(m, e - 46), (m, e - 36)], fill=EISEN)
            d.polygon([(m - 7, e - 48), (m, e - 54), (m + 7, e - 48)], fill=EISEN, outline=INK)
            for k in range(3): d.arc([m - 3 + k * 2, e - 64 + k * 3, m + 5 + k * 2, e - 54 + k * 3], 200, 340, fill=(150, 150, 156))       # Rauchfaden
        room.add(e, draw)
    return item


def _rumpf(d, pts, farbe, deck, mitte):
    d.polygon([(px, py + 5) for px, py in pts], fill=(10, 26, 36))
    d.polygon(pts, fill=farbe, outline=INK)
    inner = [((px - mitte[0]) * 0.86 + mitte[0], (py - mitte[1]) * 0.8 + mitte[1]) for px, py in pts]
    d.polygon(inner, fill=deck, outline=dark(deck, 0.7))
    return inner


def schmugglerschiff(room, x, y, w, h):
    """Das Schiff der Schmuggler im Hoehlensee: Zweimaster von oben, Bug nach Osten, Fracht an Deck, Hecklaterne; Rahen und Segel auf der Deck-Ebene.
    Die Felder sind Moebel auf dem Wasser. Stellen: schiff, figur x 3 an der Reling zum Steg."""
    a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 6
    my = (b + e) / 2; mitte = ((a + c) / 2, my)
    pts = [(a, b + 8), (a + 8, b), (c - 50, b), (c - 14, b + 12), (c + 4, my), (c - 14, e - 12), (c - 50, e), (a + 8, e), (a, e - 8)]
    room.spot("schiff", (a + c) / 2, e - 2, "schmugglerschiff")
    for i, rolle in enumerate(("schmuggler-kapitaen", "schmuggler", "schmuggler")): room.spot("figur", a + 60 + i * 52, e - 6, rolle)
    masten = [(a + (c - a) * 0.36, my), (a + (c - a) * 0.66, my)]
    def draw(d, im):
        _rumpf(d, pts, (62, 40, 30), (132, 92, 58), mitte)
        for q in range(int(a) + 14, int(c) - 20, 9): d.line([(q, b + 9), (q, e - 9)], fill=(108, 74, 46))
        d.rectangle([a + 8, b + 14, a + 44, e - 14], fill=(96, 60, 42), outline=INK); d.rectangle([a + 12, b + 18, a + 40, e - 18], fill=(120, 80, 54), outline=dark(HOLZ2, 0.7))        # Achterdeck mit Kajuetdach
        for v_ in (b + 22, e - 26): d.rectangle([a + 16, v_, a + 36, v_ + 4], fill=(250, 214, 120))
        d.ellipse([a + 46, my - 8, a + 62, my + 8], outline=HOLZ3, width=3); d.line([(a + 46, my), (a + 62, my)], fill=HOLZ3)       # Steuerrad
        for k, (u, v_) in enumerate(((0.5, -18), (0.54, 14), (0.8, -12), (0.78, 12), (0.47, 0))):
            qx, qy = a + (c - a) * u, my + v_
            if k % 2: H._fass(d, qx, qy + 12, k)
            else: H._kiste(d, qx - 9, qy - 8, qx + 9, qy + 8, HOLZ0)
        for q in range(int(a) + 70, int(c) - 60, 46):                                                                          # Geschuetzpforten zur Seite des Zollboots
            d.rectangle([q, e - 8, q + 12, e - 1], fill=(30, 30, 34), outline=INK); d.ellipse([q + 3, e - 3, q + 9, e + 4], fill=(44, 44, 50), outline=INK)
        for mx_, my_ in masten: d.ellipse([mx_ - 6, my_ - 6, mx_ + 6, my_ + 6], fill=HOLZ1, outline=INK); d.ellipse([mx_ - 2, my_ - 3, mx_ + 2, my_ + 1], fill=HOLZ0)
        d.rectangle([a - 3, my - 5, a + 3, my + 5], fill=EISEN, outline=INK); d.rectangle([a - 1, my - 3, a + 1, my + 3], fill=GLUT)       # Hecklaterne
        d.line([(c - 2, my), (c + 22, my)], fill=HOLZ2, width=3)                                                               # Bugspriet
    room.add(e, draw)
    def oben(d, im):
        for i, (mx_, my_) in enumerate(masten):
            L = (e - b) * 0.62
            d.line([(mx_, my_ - L), (mx_, my_ + L)], fill=HOLZ3 + (255,), width=4)
            d.polygon([(mx_ - 7, my_ - L + 4), (mx_ + 7, my_ - L + 4), (mx_ + 9, my_ + L - 4), (mx_ - 9, my_ + L - 4)], fill=(226, 214, 186, 150), outline=(120, 104, 80, 255))
            for v_ in range(int(my_ - L) + 10, int(my_ + L) - 6, 9): d.line([(mx_ - 8, v_), (mx_ + 8, v_)], fill=(170, 150, 120, 200))
            d.line([(mx_, my_ - L), (c + 20 if i else mx_ + 120, my)], fill=(60, 50, 44, 200)); d.line([(mx_, my_ + L), (c + 20 if i else mx_ + 120, my)], fill=(60, 50, 44, 200))
        mx_, my_ = masten[1]
        d.polygon([(mx_ + 3, my_ - 3), (mx_ + 26, my_ - 9), (mx_ + 22, my_ - 1), (mx_ + 26, my_ + 6)], fill=(30, 28, 34, 255), outline=INK + (255,)); d.rectangle([mx_ + 8, my_ - 3, mx_ + 13, my_], fill=(190, 40, 44, 255))
    room.top(oben)
    room.lamp(a + 4, my, 70, 0.9); room.lamp((a + c) / 2, my, 150, 0.5)


def zollboot(room, x, y, w, h):
    """Der Zollkutter: geklinkerter Holzkutter des 19. Jahrhunderts, Bug nach Norden zum Schiff, ein Mast mit aufgetuchtem Gaffelsegel, Riemen, Drehbasse und
    Blendlaterne am Bug mit Lichtkegel auf das Schiff. Stellen: schiff, figur x 2."""
    a, b, c, e = x * T + 5, y * T + 4, (x + w) * T - 5, (y + h) * T - 4
    m = (a + c) / 2; mitte = (m, (b + e) / 2 + 4)
    pts = [(m, b - 4), (c - 5, b + 16), (c, b + 36), (c, e - 16), (c - 7, e), (a + 7, e), (a, e - 16), (a, b + 36), (a + 5, b + 16)]
    room.spot("schiff", m - 14, (b + e) / 2, "zollboot")
    room.spot("figur", m - 10, b + 24, "zoellner"); room.spot("figur", m - 8, e - 34, "zoellner")
    def draw(d, im):
        for v in (b + 40, b + 58):                                                                                           # Riemen auf der Wasserseite, die andere liegt am Steg
            d.line([(m + 14, v), (m + 40, v + 9)], fill=HOLZ1, width=2); d.polygon([(m + 38, v + 6), (m + 47, v + 10), (m + 45, v + 14), (m + 36, v + 10)], fill=HOLZ0, outline=INK)
        _rumpf(d, pts, (38, 54, 78), (150, 108, 68), mitte)
        d.line([pts[1], pts[2], pts[3]], fill=WEISS, width=2); d.line([pts[8], pts[7], pts[6]], fill=WEISS, width=2)             # weisser Gang
        for q in range(int(a) + 10, int(c) - 6, 6): d.line([(q, b + 26), (q, e - 9)], fill=(118, 82, 50))
        for v in (b + 34, b + 52, e - 20): d.rectangle([a + 6, v, c - 6, v + 5], fill=HOLZ1, outline=INK)                         # Duchten
        d.rectangle([m - 2, b + 12, m + 2, b + 26], fill=EISEN, outline=INK); d.ellipse([m - 5, b + 21, m + 5, b + 29], fill=EISEN0, outline=INK)      # Drehbasse
        d.ellipse([m - 4, b + 42, m + 4, b + 50], fill=HOLZ0, outline=INK)                                                      # Mastfuss
        d.rectangle([c - 18, e - 14, c - 8, e - 6], fill=(104, 62, 40), outline=INK); d.line([(m, e - 8), (m, e + 6)], fill=HOLZ3, width=3)       # Kiste, Pinne
        d.rectangle([m - 5, b - 2, m + 5, b + 8], fill=MESSING2, outline=INK); d.ellipse([m - 4, b - 1, m + 4, b + 7], fill=(255, 250, 214))         # Blendlaterne
    room.add(e, draw)
    def oben(d, im):
        mx_, my_ = m, b + 46
        d.line([(mx_, my_ - 34), (mx_, my_)], fill=HOLZ3 + (255,), width=4)
        d.polygon([(mx_ - 3, my_ - 2), (mx_ + 3, my_ - 2), (mx_ + 6, e - 18), (mx_ - 1, e - 16)], fill=(226, 214, 186, 255), outline=(120, 104, 80, 255))      # aufgetuchtes Segel am Baum
        for v in range(int(my_) + 6, int(e) - 18, 8): d.line([(mx_ - 2, v), (mx_ + 5, v)], fill=(150, 116, 70, 255))
        d.line([(mx_, my_ - 32), (m, b + 4)], fill=(60, 50, 44, 220)); d.line([(mx_, my_ - 32), (a + 3, my_ + 6)], fill=(60, 50, 44, 160)); d.line([(mx_, my_ - 32), (c - 3, my_ + 6)], fill=(60, 50, 44, 160))
        d.polygon([(mx_ + 2, my_ - 34), (mx_ + 17, my_ - 31), (mx_ + 2, my_ - 25)], fill=(38, 54, 78, 255), outline=INK + (255,)); d.line([(mx_ + 3, my_ - 30), (mx_ + 13, my_ - 30)], fill=WEISS + (255,))       # Dienstwimpel
        d.polygon([(m, b), (m - 78, b - 92), (m + 22, b - 92)], fill=(255, 250, 200, 34)); d.polygon([(m, b), (m - 52, b - 92), (m - 4, b - 92)], fill=(255, 252, 220, 44))
    room.top(oben)
    room.lamp(m, b, 80, 1.1)


def kartenkiste():
    """Seekiste, darauf ausgebreitet die Schatzkarte, mit einem Messer festgesteckt (Feldstueck quer): Darauf zeigt der Verraeter des Kartenspiels"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 3, (y + h) * T - 2; m, n = (a + c) / 2, b + 8
        room.spot("geraet", m, (b + e) / 2, "schatzkarte")
        def draw(d, im):
            room.shadow(a, e - 10, c, e); H.box(d, a, b + 14, c, e, 14, (128, 82, 52), (96, 60, 40))
            for q in (a + 8, c - 8): d.rectangle([q - 2, e - 14, q + 2, e], fill=MESSING2)
            d.polygon([(a + 6, b - 6), (c - 8, b - 8), (c - 5, b + 15), (a + 9, b + 13), (a + 5, b + 6)], fill=(240, 226, 186), outline=(120, 96, 60))
            d.polygon([(a + 12, b + 8), (a + 14, b - 2), (a + 26, b - 3), (a + 30, b + 4), (a + 22, b + 10)], fill=(196, 188, 136), outline=(120, 110, 80)); d.polygon([(c - 12, b - 3), (c - 24, b - 2), (c - 22, b + 9), (c - 12, b + 10)], fill=(196, 188, 136), outline=(120, 110, 80))
            for k in range(8): d.rectangle([a + 17 + k * 3.2, n - 2 + 4 * math.sin(k * 0.9), a + 18 + k * 3.2, n - 1 + 4 * math.sin(k * 0.9)], fill=ROT)
            q = c - 17; d.line([(q - 3, n - 3), (q + 3, n + 3)], fill=ROT, width=2); d.line([(q - 3, n + 3), (q + 3, n - 3)], fill=ROT, width=2)
            d.line([(a + 9, b - 3), (a + 13, b - 13)], fill=EISEN0, width=2); d.rectangle([a + 12, b - 19, a + 15, b - 12], fill=HOLZ3, outline=INK)
        room.add(e, draw); room.lamp(m, b, 48, 0.9)
    return item


def lagerregal():
    """Schweres Balkenregal mit Faessern und Kisten auf zwei Boeden (Feldstueck quer, ein Feld tief)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "lagerregal")
        def draw(d, im):
            room.shadow(a + 2, e - 10, c - 2, e)
            d.rectangle([a + 2, b - 26, c - 2, e], fill=(60, 42, 30), outline=INK)
            for i in range(w):
                q = a + i * T + 16
                if (i + x) % 2: H._fassl(d, q, b - 3, HOLZ1)
                else: H._kiste(d, q - 11, b - 24, q + 11, b - 4, HOLZ0)
                if (i + x) % 3 == 0: H._kiste(d, q - 12, e - 21, q + 12, e - 1, HOLZ1)
                else: H._fassl(d, q, e, lite(HOLZ1, 8))
            d.line([(a + 2, b - 3), (c - 2, b - 3)], fill=HOLZ2, width=3)
            for i in range(w + 1):
                q = a + 2 + i * (c - a - 6) / w
                d.rectangle([q, b - 28, q + 3, e], fill=HOLZ3, outline=INK)
            d.line([(a + 2, b - 27), (c - 2, b - 27)], fill=HOLZ2, width=3)
        room.add(e, draw)
    return item


def kran():
    """Ladebaum der Schmuggler: Holzkran mit Seilwinde, am Haken haengt eine Kiste im Netz (Feldstueck 2 x 2, Ausleger auf der Deck-Ebene)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        fx, fy = a + 14, e - 6
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "ladebaum")
        def draw(d, im):
            room.shadow(a + 2, e - 14, a + 30, e)
            d.rectangle([a + 2, e - 14, a + 28, e], fill=HOLZ2, outline=INK); d.ellipse([a + 16, e - 12, a + 28, e - 1], fill=TAU2, outline=INK); d.ellipse([a + 19, e - 9, a + 25, e - 4], fill=TAU)
            d.line([(a + 28, e - 7), (a + 34, e - 12)], fill=EISEN0, width=2)
            d.rectangle([fx - 3, b - 6, fx + 3, e - 12], fill=HOLZ1, outline=INK)
            room.shadow(c - 26, e - 10, c - 2, e)
            H._kiste(d, c - 26, e - 22, c - 4, e - 2, HOLZ0)
            for q in range(int(c) - 28, int(c) - 2, 6): d.line([(q, e - 24), (q + 4, e)], fill=(136, 146, 124)); d.line([(q + 4, e - 24), (q, e)], fill=(136, 146, 124))
        room.add(e, draw)
        def oben(d, im):
            hx, hy = c - 15, b + 4
            d.line([(fx, b - 6), (hx, b - 22)], fill=HOLZ3 + (255,), width=5); d.line([(fx, b - 6), (hx, b - 22)], fill=HOLZ1 + (255,), width=3)
            d.line([(hx, b - 22), (hx, hy)], fill=TAU + (255,), width=2); d.line([(fx, e - 14), (hx, b - 22)], fill=TAU2 + (255,))
            d.arc([hx - 4, hy - 2, hx + 4, hy + 8], 0, 200, fill=EISEN0 + (255,), width=2)
            d.polygon([(hx, hy + 4), (hx - 11, e - 22), (hx + 11, e - 22)], outline=TAU + (255,))
        room.top(oben)
    return item


def schuppen(licht=True):
    """Kulissenschuppen am Kai: Bretterfront mit erleuchtetem Fenster, Netz und Fass davor, Dach auf der Deck-Ebene (Feldstueck quer)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "schuppen")
        def draw(d, im):
            room.shadow(a + 2, e - 8, c - 2, e)
            d.rectangle([a + 1, b - 30, c - 1, e], fill=(92, 68, 50), outline=INK)
            for q in range(int(a) + 7, int(c), 7): d.line([(q, b - 29), (q, e - 1)], fill=(70, 52, 40))
            d.rectangle([a + 6, b - 20, a + 22, b - 4], fill=(250, 214, 120) if licht else (50, 54, 62), outline=INK); d.line([(a + 14, b - 20), (a + 14, b - 4)], fill=INK); d.line([(a + 6, b - 12), (a + 22, b - 12)], fill=INK)
            d.rectangle([c - 22, b - 18, c - 7, e], fill=(70, 50, 38), outline=INK); d.ellipse([c - 12, b - 4, c - 9, b - 1], fill=MESSING)
            for q in range(int(a) + 4, int(a) + 26, 5): d.line([(q, b), (q + 5, e - 2)], fill=(136, 146, 124)); d.line([(q + 5, b), (q, e - 2)], fill=(136, 146, 124))
        room.add(e, draw)
        def dach(d, im):
            d.polygon([(a - 3, b - 30), (c + 3, b - 30), (c - 2, b - 46), (a + 2, b - 46)], fill=(60, 48, 44, 255), outline=INK + (255,))
            for q in range(int(a) + 3, int(c), 8): d.line([(q, b - 45), (q - 2, b - 31)], fill=(84, 68, 60, 255))
        room.top(dach)
        if licht: room.lamp(a + 14, e + 6, 56, 0.9)
    return item
