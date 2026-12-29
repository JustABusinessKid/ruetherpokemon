"""Bereich „polar“ der Parkkarte: Polarlichterwelt. Felder x 301 bis 458, y 210 bis 351.
Nordisches Holzdorf im Schnee, Feuerschalen, Lichterketten; die Halle ist ein Gletschermassiv, ihr Eingang eine Gletscherspalte.
Darin: Dorfplatz, Polarlichterhalle, Hotel Polarforschungsstation, Klimaschleuse, Forschungsstation, Arktisches Café, Arktisstation, Polarimbiss.

Diese Datei gehört dem Maler des Bereichs, sonst fasst sie niemand an. KOORDINATEN SIND FELDER der Karte (x.5 = Feldmitte, 32 Pixel je Feld), Größen der Bausteine Pixel.
Anleitung: tools/park/NOTES.md. Ansehen: python tools/park/bake.py view X Y W H [zoom] datei.png [plan] · welt polar datei.png
Teile: v_polar_eis.py (Schneefeld, Gasse, Platz, Tannen, Gletschermassiv) · v_polar_haus.py (Holzhäuser, Hotel, Klimaschleuse) · v_polar_ding.py (Möbel, Geräte, Lichterketten)."""
import functools, math
import numpy as np
from scipy import ndimage as ndi
import karte as K, flaechen as F, haeuser as HS, k_bau as KU, k_wald as KW, k_boden as KB
import v_polar_eis as VE, v_polar_haus as VH, v_polar_ding as VD

N, TP = KB.N, 32
KB.FUELLER.update(schnee=VE.schnee, schneeweg=VE.weg, schneeplatz=VE.platz)      # drei Beläge, die nur die Polarwelt benutzt (eigene Namen kennt das Gerüst beim ersten Fenster noch nicht)

# ---------------------------------------------------------------- Häuser: was an der Gasse steht, ist ein Holzhaus; weiter draußen liegen Eisschollen (so zeigt es die Draufsicht)
HOLZ = {350: ("gruen", "weiss"), 360: ("natur", "rot"), 362: ("rot", "weiss"), 366: ("ocker", "weiss"), 367: ("blau", "weiss"), 373: ("teer", "ocker"), 393: ("rot", "weiss"), 406: ("natur", "gruen"), 412: ("blau", "weiss"),
        422: ("natur", "rot"), 433: ("ocker", "weiss"), 434: ("teer", "rot"), 449: ("rot", "weiss"), 452: ("natur", "gruen"), 467: ("blau", "weiss"), 495: ("rot", "weiss"), 511: ("natur", "blau"), 368: ("teer", "weiss")}


def _haustuer(h):
    """x (Felder) der Haustür: auf der breitesten Südkante des Hauses"""
    e = HS.ecken(h); K_ = [(abs(a[0] - b[0]), (a[0] + b[0]) / 2) for a, b in zip(e, e[1:] + e[:1]) if (a[1] + b[1]) / 2 > h["mitte"][1]]; w, x = max(K_); return [round(x + (h["nr"] % 3 - 1) * w * .18, 2)]


def _haus(h):
    if h["nr"] not in HOLZ: return dict(weg=True)
    f, r = HOLZ[h["nr"]]; return VH.holz(f, r, geschosse=1 + h["nr"] % 2 + (h["lang"] > 11), tueren=_haustuer(h), fenster=(12, 12, "recht"), **({"dach": "torf"} if h["nr"] % 5 == 0 else {}))


STIL = dict(bewuchs=dict(gruen=None, hof=None), haus={h["nr"]: _haus(h) for h in HS.laden() if h["zone"] == "polar"})


# ---------------------------------------------------------------- benannte Gebäude
@functools.lru_cache(None)
def _hallenschatten():
    """Schlagschatten des Massivs nach rechts unten (wie bei den Häusern halb so lang wie hoch), im Bild der Halle ab Spalte 0"""
    m = np.asarray(VE.halle()[0])[..., 3] > 0; H, W = m.shape; out = np.zeros((H + 40, W + 80), bool)
    for k in range(8, 73, 8): out[k // 2:k // 2 + H, k:k + W] |= m
    return out


def _halle(base, top, fe, ort):
    im, x, y = VE.halle(); x, y = x - fe.x0, y - fe.y0; VE.dunkel(base, _hallenschatten(), x, y); KW._rand(base, im, x, y)


def _hotel(base, top, fe, ort):
    im, x, y = VH.hotel(); m = np.asarray(im)[..., 3] > 0; VE.dunkel(base, m, x - fe.x0 + 34, y - fe.y0 + 17); KW._rand(base, im, x - fe.x0, y - fe.y0)


def _schleuse(base, top, fe, ort):
    b, t, x, y, lampen = VH.schleuse(); m = np.asarray(b)[..., 3] == 255; VE.dunkel(base, m, x - fe.x0 + 18, y - fe.y0 + 9); KW._rand(base, b, x - fe.x0, y - fe.y0); KW._rand(top, t, x - fe.x0, y - fe.y0)
    for lx, ly, f in lampen: fe.leuchte(lx, ly, "laterne", f, 1.8)


GEBAEUDE = {
    "polarhalle": _halle, "polarhotel": _hotel, "tor-eis": _schleuse,
    "arktisches-cafe": VH.holz("gruen", "weiss", hoehe=58, schild=None, lichter=True, zeug=[("kamin", -.62, -.3), ("gaube", -.1, .5), ("gaube", .45, .5), ("polarglas", -.16, -.42), ("polarglas", .42, -.42)]),
    "arktisstation": VH.holz("rot", "weiss", hoehe=58, schild=None, lichter=True, zeug=[("kamin", .6, -.4), ("gaube", -.45, .5), ("gaube", .1, .5), ("luke", -.3, -.5), ("reiter", .2, 0)]),
    "polarimbiss": VH.holz("ocker", "rot", hoehe=52, schild=None, lichter=True, zeug=[("ofenrohr", -.5, -.4), ("ofenrohr", -.3, -.4), ("kamin", .55, .35), ("luke", .1, -.5)]),
    "forschungsstation": VH.holz("teer", "ocker", hoehe=66, schild=None, lichter=True, drachen=True, zeug=[("kamin", -.45, -.35), ("kamin", .55, .3), ("gaube", 0, -.5), ("gaube", .3, -.5), ("luke", -.3, .45), ("reiter", 0, .02)]),
    "info-po": VH.holz("blau", "weiss", hoehe=52, schild=None, lichter=True, zeug=[("kamin", -.6, .3), ("luke", 0, .5), ("luke", .4, .5), ("fahne", .85, 0)]),
    "wc-po2": VH.holz("natur", "blau", hoehe=48, schild=None, lichter=False, zeug=[("ofenrohr", -.5, -.4), ("luke", .1, .5), ("luke", .5, .5)]),
    "wc-po": VH.holz("natur", "blau", hoehe=46, schild=None, lichter=False, zeug=[("ofenrohr", .5, -.4), ("luke", -.2, .5)]),
}
WEG = ["laterne", "bank", "tisch", "muelleimer", "stand", "vordach"]


# ---------------------------------------------------------------- Tannen: nach festem Muster auf allem, was frei ist
@functools.lru_cache(None)
def _frei():
    """Pixel (in Vierteln, Welt / 4) bis zum nächsten Weg bzw. bis zum nächsten Haus, für den Kasten der Polarwelt: (x0, y0, Weg, Haus)"""
    from PIL import Image, ImageDraw
    import render as R
    x0, y0, w, h = 298, 206, 164, 150; g = np.repeat(np.repeat(F.begehbar()[y0:y0 + h, x0:x0 + w], 8, 0), 8, 1); im = Image.new("1", (w * 8, h * 8), 0); d = ImageDraw.Draw(im)
    for u, k in R._hauspoly(): d.polygon([(round((x - x0) * 8), round((y - y0) * 8)) for x, y in u], fill=1)
    pol = F.bereich_feld()[y0:y0 + h, x0:x0 + w] == F.BEREICHE.index("polar"); aus = ~np.repeat(np.repeat(pol, 8, 0), 8, 1)
    return x0, y0, ndi.distance_transform_edt(~g).astype(np.float32) * 4, ndi.distance_transform_edt(~(np.asarray(im) | aus)).astype(np.float32) * 4


LICHTUNG = [(344.5, 303.5, 7.5), (356.0, 318.0, 4.5), (350.0, 331.0, 5.5), (414.5, 214.0, 3.6), (439.8, 216.6, 3.4), (326.0, 236.5, 5.0), (344.9, 292.0, 3.4), (347.2, 284.4, 1.7), (353.6, 340.0, 3.2), (338.4, 280.0, 2.2), (352.6, 242.0, 2.2), (352.2, 263.0, 1.8), (351.2, 272.6, 1.8), (370.4, 243.6, 2.0),
            (407.8, 248.6, 2.4), (397.2, 224.0, 2.0), (407.2, 227.4, 1.6), (395.4, 255.0, 2.4), (407.6, 256.2, 2.6), (430.5, 256.0, 1.8), (414.5, 257.2, 2.6), (418.8, 257.2, 2.2), (423.8, 257.4, 2.3), (436.4, 257.4, 2.3), (445.2, 257.2, 2.6), (450.6, 257.2, 2.2), (348.9, 245.0, 1.7), (368.4, 246.0, 1.5), (344.0, 270.0, 1.3), (340.8, 257.6, 1.4), (387.6, 224.9, 1.2), (395.5, 350.4, 2.4)]      # Lager, Höfe, Stapel: hier stehen Dinge statt Tannen


@functools.lru_cache(None)
def tannen():
    """[(x, y, R, seed, über den Figuren?)] in Weltpixeln"""
    x0, y0, weg, haus = _frei(); out = []; H, W = weg.shape; s = 71
    for gy in range(y0 * TP // 46, (y0 * TP + H * 4) // 46):
        for gx in range(x0 * TP // 50, (x0 * TP + W * 4) // 50):
            h = [float(N.hash2(np.array([gx]), np.array([gy]), s + k)[0]) for k in range(5)]; x, y = (gx + .1 + .8 * h[0]) * 50, (gy + .1 + .8 * h[1]) * 46; ix, iy = int(x / 4) - x0 * 8, int(y / 4) - y0 * 8
            if not (0 <= ix < W and 0 <= iy < H): continue
            R = int(20 + 24 * h[3]); a, b = weg[iy, ix], haus[iy, ix]; dichte = .20 + 1.15 * max(0.0, float(N.fbm(np.array([int(x)]), np.array([int(y)]), 210, s + 9)[0]) - .32)
            if a < 14 or b < 9 or h[2] > dichte: continue
            R = min(R, int(12 + a * .8), int(14 + b * 1.1))
            if R < 16 or any(math.hypot(x / TP - q[0], y / TP - q[1]) < q[2] for q in LICHTUNG): continue
            out.append((int(x), int(y), R, int(h[4] * 997), a < R + 26))
    return sorted(out, key=lambda e: e[1])


# ---------------------------------------------------------------- Dinge von Hand: (Name, x, y[, dict]) in Feldern; Festes an Wänden, auf Schnee oder auf Feldecken
LATERNEN = [(382, 237), (396, 226), (411, 240), (395, 251), (442, 254), (426, 254), (410, 254), (405, 224), (347, 237), (364, 243), (345, 246), (342, 255), (347, 266), (344, 276), (385, 228), (373, 234), (343, 285)]
SACHEN = [
    ("feuerschale", 387, 231), ("feuerschale", 405, 231), ("feuerschale", 387, 245), ("feuerschale", 405, 245),
    # Dorfplatz, Rand
    ("eisfigur", 397.2, 224.5, dict(art="baer")), ("eisfigur", 407.3, 228.2, dict(art="eule")), ("eisfigur", 410.0, 245.7, dict(art="kristall")), ("wegweiser", 406.5, 226.7), ("kisten", 387.6, 225.4), ("eislaterne", 392.4, 224.4), ("eislaterne", 394.4, 224.2),
    ("grossfeuer", 407.6, 249.9), ("bank", 409.9, 249.2), ("holzstapel", 409.6, 247.7), ("schneemann", 409.7, 230.6), ("motorschlitten", 409.6, 251.6),
    ("ski", 384.0, 244.1), ("schlitten", 385.7, 247.5), ("fass", 383.1, 242.0), ("schaufel", 397.4, 252.0),
    # Gletscherspalte
    ("serac", 396.4, 252.7), ("serac", 397.2, 254.5, dict(h=74)), ("serac", 397.5, 256.3), ("serac", 398.6, 257.9, dict(h=44)), ("serac", 408.3, 255.6), ("serac", 409.9, 256.6, dict(h=78)), ("serac", 411.6, 257.7), ("eislaterne", 398.7, 256.9), ("eislaterne", 407.4, 256.9),
    # Notweg zwischen Hotel und Halle
    ("kisten", 413.6, 256.0), ("fass", 415.4, 256.1), ("holzstapel", 418.6, 256.0), ("motorschlitten", 423.8, 256.1, dict(farbe=1)), ("aggregat", 436.4, 256.3), ("kisten", 444.2, 256.0), ("eiskiste", 446.3, 256.1), ("schlitten", 450.6, 256.2),
    # Nordlichtgasse von Osten nach Süden
    ("gestell", 370.4, 243.9), ("kisten", 368.4, 245.3), ("fass", 372.4, 242.6), ("fass", 366.0, 235.1), ("eiskiste", 364.6, 236.9), ("holzstapel", 359.6, 235.9), ("schlitten", 362.4, 236.9), ("ski", 354.9, 234.9), ("eislaterne", 353.7, 234.1), ("fass", 350.0, 233.5), ("ski", 348.5, 232.95),
    ("schneemann", 352.5, 241.5), ("holzstapel", 351.4, 242.9), ("schaufel", 353.2, 242.6), ("hundehuette", 348.9, 244.9), ("kisten", 338.7, 246.8), ("fass", 337.6, 247.4), ("fass", 339.9, 246.2), ("eiskiste", 340.7, 257.8), ("schaufel", 341.8, 258.9),
    ("fass", 353.0, 267.3), ("ski", 354.2, 266.8), ("kisten", 343.7, 270.3), ("fass", 344.9, 269.6), ("motorschlitten", 351.3, 273.0, dict(farbe=2)), ("eislaterne", 350.6, 276.4), ("eislaterne", 344.7, 263.6),
    # Hundehof und Kühlhaustor
    ("hundehuette", 343.4, 290.8), ("hundehuette", 345.1, 291.7), ("hundehuette", 346.8, 292.7), ("schlitten", 343.6, 293.8), ("kisten", 341.9, 291.9), ("gestell", 347.2, 284.6, dict(ware="fell")), ("aggregat", 338.6, 279.9), ("fass", 340.4, 280.9),
    # Lager der Expedition südlich davon, Eisbruch, Angelloch, Wettergarten, Waldlager
    ("grossfeuer", 344.4, 303.6), ("zelt", 340.6, 300.6), ("zelt", 347.9, 299.8, dict(farbe=1)), ("zelt", 349.6, 304.4, dict(farbe=2)), ("iglu", 341.0, 306.8), ("bank", 344.4, 300.9), ("bank", 342.4, 304.4), ("motorschlitten", 346.8, 308.0), ("schlitten", 350.4, 307.9), ("kisten", 338.6, 303.4), ("holzstapel", 345.0, 297.7), ("flagge", 344.4, 309.9), ("wetterstation", 351.6, 300.6), ("ski", 338.5, 299.0),
    ("eiskiste", 348.0, 330.6), ("eiskiste", 350.4, 332.0), ("eisfigur", 352.6, 330.0, dict(art="kristall")), ("schlitten", 347.6, 334.0), ("motorschlitten", 352.0, 334.6, dict(farbe=1)), ("schaufel", 349.6, 328.6), ("serac", 345.8, 328.6), ("serac", 354.2, 327.8), ("flagge", 346.2, 332.6, dict(farbe=1)),
    ("iglu", 354.6, 316.8), ("bank", 357.6, 318.6), ("gestell", 358.8, 316.4), ("fass", 356.6, 320.8), ("schlitten", 354.0, 320.6), ("eisloch", 357.2, 321.6), ("eisloch", 352.6, 339.0), ("eisloch", 355.2, 340.4), ("eisloch", 351.8, 341.8), ("kisten", 356.4, 338.2), ("zelt", 354.4, 336.6, dict(farbe=1)),
    ("wetterstation", 414.0, 213.6), ("kisten", 416.2, 214.8), ("flagge", 412.2, 215.0), ("aggregat", 415.6, 217.4), ("iglu", 441.0, 216.7), ("flagge", 438.4, 215.9, dict(farbe=1)), ("motorschlitten", 437.4, 217.7, dict(farbe=2)),
    ("zelt", 324.6, 234.6), ("grossfeuer", 327.4, 236.8), ("schlitten", 324.4, 238.4), ("holzstapel", 328.4, 233.8), ("kisten", 322.6, 236.8), ("flagge", 329.4, 239.4)]
# Türen, die nicht in einer sichtbaren Südwand liegen: Windfang über dem ersten Feld davor; Aushängeschilder (Zeichen statt Schrift)
WINDFANG = [(364.5, 244.35, "rot"), (382.3, 239.4, "rot"), (392.2, 250.2, "blau"), (344.3, 274.4, "natur"), (348.2, 254.9, "ocker"), (411.0, 235.4, "rot")]
SCHILDER = [("tasse", 383.4, 226.4, (52, 104, 84)), ("jacke", 384.0, 239.4, (150, 46, 40)), ("topf", 366.4, 243.0, (176, 116, 40)), ("fisch", 346.7, 254.8, (60, 48, 42)), ("rose", 394.0, 250.0, (52, 92, 134)), ("wc", 370.0, 234.2, (52, 92, 134)), ("wc", 344.6, 272.3, (52, 92, 134)), ("bett", 410.6, 233.4, (150, 46, 40))]
RING = [(396 + 12.6 * math.cos(math.radians(w)), 238 + 12.0 * math.sin(math.radians(w))) for w in (28, 68, 112, 152, 208, 248, 292, 332)]
MASTEN = [(round(x), round(y)) for x, y in RING]


@functools.lru_cache(None)
def ketten():
    """Lichterketten quer über die Gassen: alle 6,5 Felder von Wand zu Wand [(a, b, seed)] in Feldern"""
    g = F.begehbar(); out = []; W = {w["kennung"]: w["linie"] for w in K.wege()}
    for name, von, bis in (("nordlichtgasse", 21, 1e9), ("gletscherspalte", 7.5, 21)):
        s = 0.0; naechste = von; l = W[name]
        for (ax, ay), (bx, by) in zip(l, l[1:]):
            L = math.dist((ax, ay), (bx, by)); ex, ey = (bx - ax) / L, (by - ay) / L
            while naechste < min(s + L, bis):
                p = naechste - s; mx, my = ax + ex * p, ay + ey * p; dreh = .22 * (-1) ** len(out); nx, ny = -ey * math.cos(dreh) - ex * math.sin(dreh), ex * math.cos(dreh) - ey * math.sin(dreh); enden = []
                for v in (-1, 1):
                    q = 0.0
                    while q < 11 and g[int(my + ny * v * q), int(mx + nx * v * q)]: q += .1
                    enden.append((mx + nx * v * (q + .35), my + ny * v * (q + .35) - 1.35) if q < 11 else None)
                if all(enden) and all(F.bereich_von(*q) == "polar" for q in enden): out.append((*enden, len(out)))
                naechste += 6.5
            s += L
    return out


@functools.lru_cache(None)
def _kuehltor():
    """die beiden Pfosten des Kühlhaustors auf der Polarseite, neben dem Weg (Felder)"""
    g = F.begehbar(); x, y = 341.6, 284.6; nx, ny = .72, .69; e = []
    for v in (-1, 1):
        q = 0.0
        while g[int(y + ny * v * q), int(x + nx * v * q)]: q += .1
        e.append((x + nx * v * (q + .3), y + ny * v * (q + .3)))
    return sorted(e)


def ZEICHNE(base, top, fe):
    import render as R
    L = [(y, "tanne", x, y, (r, s, o)) for x, y, r, s, o in tannen() if fe.drin(x / TP, y / TP, 4)]
    ding = lambda n, x, y, **o: L.append((round(y * TP), n, round(x * TP), round(y * TP), o)) if fe.drin(x, y, 5) else None
    for n, x, y, *o in SACHEN: ding(n, x, y, **(o[0] if o else {}))
    for i, (x, y) in enumerate(LATERNEN): ding("laterne", x, y, seite=1 if i % 2 else -1)
    for i, (x, y) in enumerate(MASTEN): ding("mast", x, y, farbe=i)
    for oid, o in R.orte().items():
        if "polar" not in o["tags"] or o["kind"] == "weg": continue
        for x, y, *_ in o["spots"].get("sitz", ()): ding("tisch" if o["kind"] == "gastro" else "bank", x, y + (0 if o["kind"] == "gastro" else .2))
    for i, (x, y) in enumerate(K.staende()):
        if F.bereich_von(x, y) == "polar": ding("stand", x, y + .35, ware=("wolle", "fackel")[i % 2])
    for a, b, s in ketten():                                                      # wo eine Kette nicht an einem Haus endet, steht ein Pfahl
        for x, y in (a, b):
            if HS.besitz()[int(y + 1.35), int(x)] == 0: ding("pfahl", x, y + 1.35)
    for x, y, f in WINDFANG: ding("windfang", x, y, farbe=f)
    for n, x, y, f in SCHILDER: ding("schild", x, y, bild=n, farbe=f)
    for _, n, x, y, o in sorted(L, key=lambda e: (e[0], e[2])):
        if n == "tanne": VE.setze_tanne(base, top, x - fe.x0, y - fe.y0, o[0], o[1], (.62, .8, .45)[o[1] % 3], o[2])
        else:
            VD.setze(base, top, n, x - fe.x0, y - fe.y0, (x * 7 + y * 3) % 991, **o)
            if n in ("feuerschale", "grossfeuer"): fe.leuchte(x / TP, y / TP - (.5 if n == "feuerschale" else .8), "feuer", "orange", 3.4 if n == "feuerschale" else 5.0)
            elif n == "laterne": fe.leuchte(x / TP + .47 * o["seite"], y / TP - 1.45, "laterne", "warm", 3.0)
            elif n == "eislaterne": fe.leuchte(x / TP, y / TP - .2, "kerze", "warm", 1.4)
            elif n == "windfang": fe.leuchte(x / TP, y / TP + .8, "laterne", "warm", 2.4)
            elif n == "schild": fe.leuchte(x / TP, y / TP, "schrift", "warm", 1.6, b=28, h=22)
            elif n == "mast": fe.leuchte(x / TP, y / TP - 3.4, "laterne", "warm", 2.2)
    # Rauch aus den Kaminen
    for box, e in [(b, e) for b, n, e in R.hausliste() if n == "polar" and e["seed"] % 5 < 3] + [(b, e) for b, k, l in R.gebaeudeliste() if isinstance(l, list) for e in l if e.get("polar")]:
        if fe.sieht(*[v / TP for v in box]):
            for nm, x, y in VH.dachzeug(e):
                if nm == "kamin": VD.rauch(top, x - fe.x0, y - fe.y0 - 30, e["seed"])
    if fe.sieht(394, 246, 412, 260): VD.eisbogen(base, top, fe.px(398.1, 256.3), fe.px(408.1, 256.3)); fe.leuchte(403.1, 251.4, "laterne", "gruen", 5.0); fe.leuchte(402.5, 261.0, "laterne", "tuerkis", 5.5); fe.leuchte(400.6, 266.0, "laterne", "lila", 3.5)
    if fe.sieht(426, 250, 435, 261): VD.verbindungsgang(base, top, *fe.px(430.5, 251.9), fe.px(430.5, 259.4)[1])
    a, b = _kuehltor()
    if fe.sieht(min(a[0], b[0]) - 3, min(a[1], b[1]) - 5, max(a[0], b[0]) + 3, max(a[1], b[1]) + 4): VD.kuehltor(base, top, fe.px(*a), fe.px(*b)); fe.leuchte((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2.2, "laterne", "blau", 5.0)
    for x, y in ((431.6, 226.4), (438.8, 236.6), (442.6, 236.6), (428.0, 236.6), (425.4, 247.0), (433.4, 247.0)): fe.leuchte(x, y, "laterne", ("gruen", "tuerkis", "lila")[int(x) % 3], 3.2) if fe.drin(x, y, 0) else None      # Glasdecken des Hotels
    for a, b, s in ketten(): _kette(top, fe, a, b, s)
    if fe.drin(396, 238, 16):                                                     # Leuchterkranz über der Platzmitte, Ketten zu den Masten
        for i, (x, y) in enumerate(MASTEN): w = math.atan2(y - 238, x - 396); _kette(top, fe, (x, y - 3.4), (396 + 1.6 * math.cos(w), 235.2 + .75 * math.sin(w)), i, 20)
        VD.setze(base, top, "leuchterkranz", *fe.px(396, 235.2)); fe.leuchte(396, 235.2, "laterne", "warm", 6.0)


def _kette(top, fe, a, b, seed, sack=14):
    if fe.sieht(min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])): VD.kette(None, top, fe.px(*a), fe.px(*b), sack, seed); fe.leuchte(*a, "kette", "warm", nach=b)


if __name__ == "__main__":                                                       # Selbstprüfung: Festes steht nicht auf der Mitte eines begehbaren Felds
    g = F.begehbar(); weich = {"windfang", "schild"}; fehl = [(n, x, y) for n, x, y, *_ in SACHEN + [("laterne", *p) for p in LATERNEN] + [("mast", *p) for p in MASTEN] if n not in weich and g[int(y), int(x)] and max(abs(x % 1 - .5), abs(y % 1 - .5)) < .34]
    aus = [(n, x, y) for n, x, y, *_ in SACHEN if F.bereich_von(x, y) != "polar"]; print(len(SACHEN), "Dinge,", len(tannen()) if "tannen" in __import__("sys").argv else "", "auf Feldmitten:", fehl, "außerhalb:", aus); assert not fehl and not aus
