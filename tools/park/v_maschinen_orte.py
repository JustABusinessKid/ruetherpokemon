"""Reich der Maschinen: die benannten Orte. GEBAEUDE (Funktionen und Angaben je Kennung) und zeichne() für Schaltzentrale, Mini-Fabrik, Verteilerplatz, Kohlehaufen, Schacht.
Lage und Maße aus der JSON (Umriss, Türen, Felder), Einrichtung nach Auftrag und Detailbuch."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import karte as K, flaechen as F, k_bau as KU, k_wald as KW, k_bahn as KA, k_gruen as KG, render as R
import k_maschinen_bau as MB, k_maschinen_dinge as MD, v_maschinen_boden as VB
from k_maschinen_bau import N, _l, INK, ZIEGEL, DUNKEL, KLINK, EISEN, MESSING, KUPFER, PATINA, CREME, HOLZ, KOHLE, STAHL, GLUT, GLAS, ROT, FIRST, rad, esse, zylinder, zeichen, _rohr, _muffe, _handrad, _manometer, _scheibe, _lampe

SCH, TP = MD.SCH, 32
ZEICHEN = {"kesselhaus": "burger", "dampfkessel": "brot", "schornstein-lounge": "tasse", "mechanikerladen": "hammer", "premium-lounge": "stern", "info-ma": "frage", "giesshalle": "flamme", "turbinenhalle": "zahnrad", "warte-dive": "flamme", "warte-mlc": "zahnrad", **{k: "wc" for k in ("wc-ma", "wc-ma2", "wc-ma3", "wc-ma4", "wc-ma5", "wc-ma6")}}
SCHILD = {"wc": (38, 62, 92), "frage": (30, 78, 66), "stern": (44, 36, 40), "tasse": (92, 58, 34)}


def _farbe(k): return SCHILD.get(ZEICHEN.get(k), (120, 36, 28))


def geb(k, stil, dach, hoehe, zeug, winkel=None, mehr=None, form=None):
    """Ein Gebäude aus einem Körper im Umriss der JSON; mehr(base, top, fe, ort) zeichnet danach weiter (noch unter den Schienen)"""
    def fn(base, top, fe, ort):
        e = dict(polygon=ort["umriss"], stil=dict(stil=stil, zeichen=ZEICHEN.get(k, "zahnrad")), dach=dach, hoehe=hoehe, zeug=zeug, schild=_farbe(k), seed=R._h("geb", k) % 9973, key=("ma", k))
        tu = [x + .5 for kk, x, y, s in R.tuerlage() if kk == k and s == "o"]
        if tu: e["tueren"] = tu
        if winkel is not None: e["winkel"] = winkel
        if form: e["form"] = form
        fe.bau(base, top, [e], sperre=False)
        if mehr: mehr(base, top, fe, ort)
    return fn


def _blatt(w, h): im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)


def _setz(bild, im, fe, fx, fy, ax, ay): x, y = fe.px(fx, fy); KW._rand(bild, im, x - ax, y - ay)


def _setz_geteilt(base, top, im, fe, fx, fy, ax, ay):
    """wie _setz, aber nach Feldern geteilt: was über festen Feldern steht, kommt in base (wer davor steht, verdeckt es), was über Wege ragt, in top (wer dahinter geht, ist verdeckt)"""
    x, y = fe.px(fx, fy); x -= ax; y -= ay; X, Y = (np.arange(im.width) + x + fe.x0) // TP, (np.arange(im.height) + y + fe.y0) // TP; g = F.begehbar().copy()
    for q, r in fest_felder(): g[r, q] = False
    a = np.array(im); weg = g[np.ix_(np.clip(Y, 0, F.H - 1), np.clip(X, 0, F.W - 1))]
    for bild, m in ((base, weg), (top, ~weg)): t = a.copy(); t[m] = 0; KW._rand(bild, Image.fromarray(t), x, y)


# ---------------------------------------------------------------- was im Fabrikhof, am Stahltor und auf den Plätzen fest ist (festes.py)
TUERME = ((202, 347, 206, 351), (200, 353, 204, 357), (208, 352, 211, 355))       # die drei Türme der Kletterfabrik: Grundriss x0, y0, x1, y1
DECK = 44                                                                         # Deckhöhe in Pixeln: Der Turm steht im Bild so viel weiter oben als sein Grundriss, das Geländer noch 9 mehr
KARUSSELL, WASSERSPIEL = (199.0, 341.4, 3.4), (197.0, 364.0, 2.2)                 # Mitte, Halbmesser
RUTSCHEN = (((208.3, 347.4), (211.6, 348.0)), ((205.8, 356.5), (208.6, 359.4)), ((210.95, 355.6), (211.6, 358.6)))      # die unteren Hälften, wo man nicht mehr darunter durchpasst
NETZ = ((199.0, 348.8), (200.4, 346.4), (202.0, 346.4), (202.0, 349.0))
FEUER = ((245, 300), (266, 300), (266, 317))                                      # Feuerschalen am Kesselplatz: Feld


@functools.lru_cache(None)
def fest_felder():
    """{(x, y): Grund}: Felder unter Türmen (Grundriss und das Deck, wie es im Bild steht), Rutschen, Karussell, Wasserspiel, Tortürmen, Lok und Feuerschalen"""
    f = {(x, y): "turm" for a, b, c, e in TUERME for x in range(a, c) for y in range(math.ceil(b - (DECK + 9) / TP - .5), e)}; f.update({(x, y): "turm" for x, y in K.felder(NETZ)})
    for a, b in RUTSCHEN: f.update({(x, y): "turm" for x in range(190, 216) for y in range(340, 366) for t in [max(0, min(1, ((x + .5 - a[0]) * (b[0] - a[0]) + (y + .5 - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)))] if math.hypot(x + .5 - a[0] - t * (b[0] - a[0]), y + .5 - a[1] - t * (b[1] - a[1])) < .5})
    for (mx, my, r), n in ((KARUSSELL, "karussell"), (WASSERSPIEL, "wasserspiel")): f.update({(x, y): n for x in range(int(mx - r) - 1, int(mx + r) + 2) for y in range(int(my - r) - 1, int(my + r) + 2) if math.hypot(x + .5 - mx, y + .5 - my) < r + .1})
    f.update({(x, y): "stahltor" for x in (*range(269, 276), *range(283, 290)) for y in range(381, 385)}); f.update({(x, 384): "lok" for x in range(245, 254)}); f.update({p: "feuerschale" for p in FEUER}); return f


def fest(): return [(n, x, y) for (x, y), n in fest_felder().items()]


@functools.lru_cache(None)
def _schlot(r, h, seed, lang):
    im, d = _blatt(2 * r + lang + 60, h + 90 + lang // 2); esse(im, d, r + 24, h + 50, r, h, seed, 26, lang); d = ImageDraw.Draw(im); x, y = r + 24, h + 50
    for z in range(20, h - 6, 7): d.line([(x - 4, y - z + 6), (x + 4, y - z + 6)], fill=EISEN[1])
    d.line([(x - 4, y - h + 12), (x - 4, y - 8)], fill=EISEN[4]); d.line([(x + 4, y - h + 12), (x + 4, y - 8)], fill=EISEN[4]); d.ellipse([x - r - 7, y - 3, x + r + 7, y + r * .7], outline=INK, fill=None); return im


def schlot(bild, fe, fx, fy, r=30, h=130, seed=1, lang=130):
    """großer Schornstein, Fuß bei (fx, fy) in Feldern, Schatten nach rechts unten"""
    if fe.drin(fx, fy, 9): _setz(bild, _schlot(r, h, seed, lang), fe, fx, fy, r + 24, h + 50)


def _dachding(bild, fe, name, fx, fy, seed):
    if fe.drin(fx, fy, 6): im, d = _blatt(180, 180); KU.ZEUG[name](im, d, 90, 120, seed); _setz(bild, im, fe, fx, fy, 90, 120)


# ---------------------------------------------------------------- Hallen
def _giesshalle(base, top, fe, ort):
    schlot(base, fe, 139.4, 277.6, 40, 168, 3, 190); schlot(base, fe, 144.2, 278.4, 22, 96, 5, 90)
    for i, (n, x, y) in enumerate((("ma_wasserturm", 151, 283.4), ("ma_kessel", 166.5, 279), ("ma_kessel", 141, 296.4), ("ma_kran", 153, 296), ("ma_rohr", 147.5, 292), ("ma_ventil", 157.5, 283), ("ma_ventil", 166.8, 292.4), ("ma_esse", 168, 300.6), ("ma_esse", 168, 309.4), ("ma_rohr", 142, 309.6), ("ma_kessel", 152, 309.4), ("ma_wasserturm", 139, 314), ("ma_ventil", 147, 305), ("ma_rohr", 156, 314), ("ma_esse", 157.3, 301.4))): _dachding(base, fe, n, x, y, i * 7 + 2)
    # Der Kettenlift bricht durchs Dach: aufgerissene Bleche, Stahlrahmen, darunter Glut. Das Gleis zeichnet das Gerüst danach darüber
    P = KA.punkte("bahn-dive"); i0 = next(i for i in range(len(P)) if P[i][2] > 22.5 and P[i][0] / TP < 171); fx, fy = P[i0][0] / TP, P[i0][1] / TP
    if fe.drin(fx, fy, 12):
        im, d = _blatt(300, 340); cx, cy = 150, 80; Z = [(a * 1.35, b * 1.12) for a, b in [(-44, -34), (-20, -46), (-6, -38), (14, -50), (30, -36), (48, -40), (42, -12), (52, 14), (38, 40), (46, 78), (30, 104), (34, 132), (4, 124), (-16, 138), (-30, 112), (-42, 88), (-34, 60), (-50, 30), (-38, 4)]]
        d.polygon([(cx + a + 8, cy + b + 8) for a, b in Z], fill=SCH); d.polygon([(cx + a * 1.16, cy + b * 1.08) for a, b in Z], fill=STAHL[1], outline=INK); d.polygon([(cx + a, cy + b) for a, b in Z], fill=KOHLE[4], outline=INK)
        for g, c in ((.80, GLUT[4]), (.58, GLUT[3]), (.34, GLUT[2])): d.polygon([(cx + a * g, cy + 46 + (b - 46) * g) for a, b in Z], fill=c)
        for a, b in ((-66, 30), (60, 10), (48, 104), (-54, 92), (12, -52), (-32, -47)): d.polygon([(cx + a, cy + b), (cx + a * 1.5, cy + b * 1.12 - 8), (cx + a * 1.32, cy + b * 1.1 + 12)], fill=STAHL[0], outline=INK)              # hochgebogene Bleche
        for q in (-34, 34): d.rectangle([cx + q - 4, cy - 20, cx + q + 4, cy + 262], fill=EISEN[2], outline=INK); d.line([(cx + q - 2, cy - 19), (cx + q - 2, cy + 260)], fill=ROT[1])
        for i in range(9): z = cy - 8 + i * 30; d.line([(cx - 34, z), (cx + 34, z + 22)], fill=EISEN[1], width=3); d.line([(cx + 34, z), (cx - 34, z + 22)], fill=EISEN[3], width=3); d.rectangle([cx - 40, z - 3, cx + 40, z + 1], fill=ROT[2], outline=INK)
        _setz(base, im, fe, fx, fy, cx, cy); fe.leuchte(fx, fy + 1.5, "feuer", "orange", 4.0, blink=900)
    if fe.sieht(135, 316, 171, 323):                                             # Hallentor unter der Einfahrt, Funkenflug vor der Südfassade
        for x in (140.5, 146.5, 165.5): fe.leuchte(x, 320.6, "laterne", "orange", 3.0)


def _turbinenhalle(base, top, fe, ort):
    schlot(base, fe, 342.4, 380.2, 36, 150, 8, 150); schlot(base, fe, 336.6, 380.6, 20, 84, 9, 80)
    for i, (n, x, y) in enumerate((("ma_kessel", 303, 361.2), ("ma_rohr", 311, 360.6), ("ma_ventil", 318, 361.2), ("ma_kran", 324, 361.8), ("ma_wasserturm", 341.4, 361.6), ("ma_kessel", 333, 361.2), ("ma_esse", 300, 370.4), ("ma_ventil", 306, 369.8), ("ma_kessel", 320, 370), ("ma_rohr", 330, 370), ("ma_esse", 344, 370.4), ("ma_kran", 311, 370.6))): _dachding(base, fe, n, x, y, i * 5 + 4)
    for x in (309.5, 316.5, 323.5):                                               # drei Turbinen, die durch das Dach schauen
        if fe.drin(x, 377, 6):
            im, d = _blatt(220, 150); d.rounded_rectangle([18, 28, 208, 132], 30, fill=SCH); d.rounded_rectangle([10, 18, 200, 122], 30, fill=EISEN[2], outline=INK); d.rounded_rectangle([16, 24, 194, 62], 20, fill=EISEN[1]); d.ellipse([22, 20, 122, 120], fill=MESSING[3], outline=INK); d.ellipse([28, 26, 116, 114], fill=KOHLE[3], outline=INK)
            for i in range(18): w = math.pi * i / 9; a, b = math.cos(w), math.sin(w); d.polygon([(72 + a * 14, 70 + b * 14), (72 + math.cos(w + .16) * 42, 70 + math.sin(w + .16) * 42), (72 + math.cos(w + .32) * 42, 70 + math.sin(w + .32) * 42)], fill=STAHL[1 if a - b < 0 else 2], outline=INK)
            d.ellipse([56, 54, 88, 86], fill=MESSING[1], outline=INK); d.ellipse([64, 62, 80, 78], fill=EISEN[2], outline=INK); _rohr(d, (124, 70), (208, 70), 23, KUPFER); [_muffe(d, q, 70, 23, KUPFER, False) for q in (140, 168, 196)]; _handrad(d, 154, 48, 9); _manometer(d, 178, 44, 8); _setz(base, im, fe, x, 377, 105, 75)
    if fe.sieht(296, 378, 347, 386):
        for x in (302, 312, 322, 332, 342): fe.leuchte(x, 383.8, "laterne", "orange", 2.8)


# ---------------------------------------------------------------- Lokale, Läden, Dienste
def _kesselhaus(base, top, fe, ort):
    schlot(base, fe, 278.6, 318.6, 30, 118, 6, 110)
    for i, (n, x, y) in enumerate((("ma_kessel", 274.4, 315), ("ma_kessel", 283, 314.4), ("ma_rohr", 283, 320.6), ("ma_ventil", 273.6, 321.4), ("ma_oberlicht", 282.8, 324.6), ("ma_oberlicht", 274.4, 325), ("ma_rad", 279, 325))): _dachding(base, fe, n, x, y, i * 3)
    for i, (x, y) in enumerate(((269.8, 318.8), (268.3, 321.2), (269.7, 323.8))):   # die Kupferkessel der Küche vor der Westwand
        if fe.drin(x, y): fe.ding(base, top, "bau:ma_tank", x, y, seed=i, metall="kupfer", hoch=(52, 66, 44)[i])


def _dampfkessel(base, top, fe, ort):
    schlot(base, fe, 237.6, 320.4, 17, 92, 4, 66)
    if fe.drin(233.6, 320, 8):                                                    # Dampfdom mit Sicherheitsventil auf dem Kesselrücken
        im, d = _blatt(120, 130); d.ellipse([34, 72, 108, 112], fill=SCH); zylinder(im, 54, 46, 88, 24, 27, MESSING, False, 0, 1); d = ImageDraw.Draw(im); d.ellipse([28, 26, 80, 62], fill=MESSING[1], outline=INK); d.arc([33, 30, 75, 58], 180, 290, fill=MESSING[0], width=3); _rohr(d, (54, 10), (54, 34), 9, KUPFER); d.ellipse([45, 3, 63, 14], fill=KUPFER[1], outline=INK); _handrad(d, 82, 58, 8); _manometer(d, 40, 72, 8); _setz(base, im, fe, 233.6, 320.6, 54, 88)
    _dachding(base, fe, "ma_ventil", 231.2, 324.6, 1); _dachding(base, fe, "ma_rohr", 236.4, 325.0, 3)


def _lounge(base, top, fe, ort): schlot(base, fe, 262.0, 339.0, 38, 176, 7, 150); _dachding(base, fe, "ma_oberlicht", 258.6, 338.2, 2); _dachding(base, fe, "ma_oberlicht", 265.6, 339.6, 4)
def _riesenrad(fx, fy, r, metall, r2=0):                                          # noqa: E302
    def f(base, top, fe, ort):
        if fe.drin(fx, fy, 6):
            g = r + 14; im, d = _blatt(2 * g + 60, 2 * g + 40); rad(d, g, g, r, metall, w0=.1)
            if r2: rad(d, g + (r + r2 * .86) * .94, g + (r + r2 * .86) * .34, r2, EISEN if metall is not EISEN else KUPFER, w0=.2)
            _setz(base, im, fe, fx, fy, g, g)
    return f


GEBAEUDE = {
    "giesshalle": geb("giesshalle", "ma_backstein", "ma_shed", 128, False, 0, _giesshalle), "turbinenhalle": geb("turbinenhalle", "ma_backstein", "ma_shed", 118, False, 0, _turbinenhalle),
    "kesselhaus": geb("kesselhaus", "ma_backstein", "ma_ziegel_l", 88, False, 95, _kesselhaus), "dampfkessel": geb("dampfkessel", "ma_eisen", "ma_kesseldach", 62, False, 165, _dampfkessel),
    "schornstein-lounge": geb("schornstein-lounge", "ma_klinker", "ma_ziegel", 62, False, 160, _lounge), "mechanikerladen": geb("mechanikerladen", "ma_klinker", "ma_ziegel", 66, [("ma_oberlicht", -.6, .5), ("ma_esse", .75, .5)], 169, _riesenrad(234.4, 358.4, 58, MESSING, 27)),
    "walzwerk": geb("walzwerk", "ma_eisen", "ma_blech_l", 82, [("ma_esse", -.8, -.5), ("ma_esse", -.66, -.5), ("ma_kessel", .5, .55), ("ma_ventil", -.4, .6), ("ma_kran", .72, -.4), ("ma_rohr", 0, .62)], 22),
    "warte-dive": geb("warte-dive", "ma_eisen", "ma_patina_l", 74, [("ma_esse", -.7, .4), ("ma_ventil", .7, .3)], 64, _riesenrad(177.4, 293.6, 42, MESSING, 20)), "warte-mlc": geb("warte-mlc", "ma_eisen", "ma_kupfer_l", 74, [("ma_kessel", -.55, -.55), ("ma_kessel", .5, -.55), ("ma_ventil", -.6, .6)], 172, _riesenrad(298.6, 341.0, 34, EISEN)),
    "premium-lounge": geb("premium-lounge", "ma_messing", "ma_patina_l", 72, [("ma_oberlicht", .6, .55), ("ma_rad", -.7, -.5)], 105), "info-ma": geb("info-ma", "ma_klinker", "ma_patina", 66, [("ma_oberlicht", -.5, .4), ("ma_rad", .5, .3), ("ma_esse", -.75, -.4)], 158),
    **{k: geb(k, "ma_klinker", d, 50, z, w) for k, d, w, z in (("wc-ma", "ma_blech", 14, ["ma_oberlicht", "ma_esse"]), ("wc-ma2", "ma_patina", 17, ["ma_oberlicht", "ma_esse"]), ("wc-ma3", "ma_blech", 155, ["ma_oberlicht", "ma_ventil"]), ("wc-ma4", "ma_patina", 178, ["ma_oberlicht", "ma_esse"]), ("wc-ma5", "ma_blech", 152, ["ma_oberlicht", "ma_esse"]), ("wc-ma6", "ma_ziegel", 145, ["ma_oberlicht"]))},
}


# ---------------------------------------------------------------- Schaltzentrale: Dampfmaschine mit Schwungrad von 12 m
@functools.lru_cache(None)
def _maschine():
    """Podest 560 x 448 Pixel (Umriss der JSON), davor 26 Pixel Stirnmauer innerhalb des Umrisses. Schwungrad R = 150 (12 m), Kurbel, Pleuel, Kreuzkopf, Zylinder, Kessel"""
    W, H = 560, 448; ob = 70; im = Image.new("RGBA", (W + 90, H + ob + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(im); y0 = ob; d.polygon([(W, y0 + 14), (W + 26, y0 + 28), (W + 26, y0 + H + 12), (26, y0 + H + 12), (0, y0 + H), (W, y0 + H)], fill=SCH)
    a = np.asarray(im).copy(); Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; m = (X < W) & (Y >= y0) & (Y < y0 + H - 30); z = np.floor((Y - y0) / 8).astype(int); u = X + (z % 2) * 9; i = 1 + (N.hash2(u // 18, z, 5) > .66) - (N.hash2(u // 18, z, 6) < .16) + (N.fbm(X, Y, 70, 7) > .64); i[(z * 8 == Y - y0) | (u % 18 == 0)] = 4; a[m, :3] = np.array(KLINK, np.uint8)[np.clip(i, 0, 4)][m]; a[m, 3] = 255
    w = (X < W) & (Y >= y0 + H - 30) & (Y < y0 + H); a[w, :3] = KU.mauer(W, 30, KU.stil("ma_dunkel"), 1, 3).reshape(-1, 3); a[w, 3] = 255; im.paste(Image.fromarray(a)); d = ImageDraw.Draw(im); v = y0 + H - 30
    d.rectangle([0, y0, W - 1, y0 + 9], fill=EISEN[2], outline=INK); d.rectangle([0, y0, 9, v], fill=EISEN[1], outline=INK); d.rectangle([W - 10, y0, W - 1, v], fill=EISEN[3], outline=INK); d.rectangle([0, v - 9, W - 1, v], fill=EISEN[2], outline=INK); d.line([(1, v - 8), (W - 2, v - 8)], fill=STAHL[0]); d.line([(0, v + 1), (W, v + 1)], fill=INK)
    for q in range(12, W, 24): d.point((q, y0 + 4), fill=STAHL[0]); d.point((q, v - 4), fill=STAHL[0])
    for q in range(26, W - 20, 52): d.pieslice([q, v + 6, q + 26, v + 30], 180, 360, fill=GLUT[2], outline=INK); d.rectangle([q, v + 18, q + 26, v + 29], fill=GLUT[2]); d.line([(q, v + 18), (q, v + 29)], fill=INK); d.line([(q + 26, v + 18), (q + 26, v + 29)], fill=INK); [d.line([(q + k, v + 9), (q + k, v + 29)], fill=INK) for k in (6, 13, 20)]; d.rectangle([q + 34, v + 8, q + 41, v + 15], fill=MESSING[2], outline=INK)
    sx, sy, Rr = 190, y0 + 176, 150                                               # Radgrube und Schwungrad
    d.ellipse([sx - Rr - 14, sy - Rr - 14, sx + Rr + 14, sy + Rr + 14], fill=EISEN[2], outline=INK); d.ellipse([sx - Rr - 8, sy - Rr - 8, sx + Rr + 8, sy + Rr + 8], fill=KOHLE[4]); d.arc([sx - Rr - 13, sy - Rr - 13, sx + Rr + 13, sy + Rr + 13], 170, 290, fill=EISEN[0], width=2)
    for i in range(24): q = 2 * math.pi * i / 24; d.ellipse([sx + 161 * math.cos(q) - 2, sy + 161 * math.sin(q) - 2, sx + 161 * math.cos(q) + 2, sy + 161 * math.sin(q) + 2], fill=MESSING[1])
    t2 = math.radians(43); gx, gy = sx + 216 * math.cos(t2), sy + 216 * math.sin(t2); d.ellipse([gx - 80, gy - 80, gx + 80, gy + 80], fill=KOHLE[3], outline=INK); rad(d, gx, gy, 74, STAHL, 24, 6, w0=.13, zahn=12); kx, ky = gx + 104 * math.cos(-.35), gy + 104 * math.sin(-.35); d.ellipse([kx - 44, ky - 44, kx + 44, ky + 44], fill=KOHLE[3], outline=INK); rad(d, kx, ky, 38, KUPFER, 13, 5, w0=.1, zahn=10)
    rad(d, sx, sy, Rr, MESSING, 48, 8, w0=.02, zahn=13); d.ellipse([sx - 96, sy - 96, sx + 96, sy + 96], outline=MESSING[4], width=2)
    # Zylinder, Kreuzkopf, Pleuel: die Kurbel steht bei −28 Grad, die Pleuellänge bleibt gleich
    kw = math.radians(-28); px, py = sx + 92 * math.cos(kw), sy + 92 * math.sin(kw); zy = sy - 62; L = 176; hx = px + math.sqrt(L * L - (py - zy) ** 2)
    d.rectangle([hx - 40, zy - 24, hx + 44, zy + 26], fill=EISEN[3], outline=INK); [d.rectangle([hx - 38, zy + q - 3, hx + 42, zy + q + 3], fill=STAHL[1], outline=INK) for q in (-17, 17)]; d.rectangle([hx - 14, zy - 15, hx + 14, zy + 15], fill=MESSING[2], outline=INK)
    d.line([(hx, zy), (W - 128, zy)], fill=INK, width=12); d.line([(hx, zy), (W - 128, zy)], fill=STAHL[0], width=8); d.line([(hx, zy + 2), (W - 128, zy + 2)], fill=STAHL[2], width=2); nx, ny = -(py - zy) / L, (px - hx) / L
    d.polygon([(px + nx * 13, py + ny * 13), (hx + nx * 9, zy + ny * 9), (hx - nx * 9, zy - ny * 9), (px - nx * 13, py - ny * 13)], fill=STAHL[2], outline=INK); d.polygon([(px + nx * 5, py + ny * 5), (hx + nx * 3, zy + ny * 3), (hx - nx * 3, zy - ny * 3), (px - nx * 5, py - ny * 5)], fill=STAHL[0]); [(d.ellipse([a_ - r_, b_ - r_, a_ + r_, b_ + r_], fill=MESSING[1], outline=INK), d.ellipse([a_ - r_ * .45, b_ - r_ * .45, a_ + r_ * .45, b_ + r_ * .45], fill=EISEN[3], outline=INK)) for a_, b_, r_ in ((px, py, 17), (hx, zy, 11))]
    d.rounded_rectangle([W - 132, zy - 40, W - 16, zy + 44], 12, fill=SCH); d.rounded_rectangle([W - 136, zy - 44, W - 20, zy + 38], 12, fill=KUPFER[2], outline=INK); d.rounded_rectangle([W - 130, zy - 39, W - 26, zy - 12], 9, fill=KUPFER[1]); d.line([(W - 122, zy - 33), (W - 36, zy - 33)], fill=KUPFER[0], width=3); d.line([(W - 126, zy + 31), (W - 30, zy + 31)], fill=KUPFER[3], width=6)
    for q in (W - 136, W - 82, W - 32): d.rectangle([q, zy - 46, q + 12, zy + 40], fill=MESSING[2], outline=INK); d.line([(q + 3, zy - 44), (q + 3, zy + 38)], fill=MESSING[0]); [d.ellipse([q + 4, zy + k, q + 8, zy + k + 4], fill=MESSING[4]) for k in (-36, -10, 16, 30)]
    d.rectangle([W - 110, zy - 70, W - 46, zy - 46], fill=EISEN[2], outline=INK); d.line([(W - 108, zy - 68), (W - 48, zy - 68)], fill=EISEN[0]); _handrad(d, W - 78, zy - 58, 11); _manometer(d, W - 52, zy - 76, 9); _manometer(d, W - 104, zy - 76, 9)
    # Kessel unten links, Feuerbüchse, Dampfleitung zum Zylinder
    kb = y0 + 402; d.rounded_rectangle([22, kb - 74, 206, kb + 12], 24, fill=SCH); d.rounded_rectangle([14, kb - 84, 196, kb], 24, fill=PATINA[2], outline=INK); d.rounded_rectangle([22, kb - 78, 188, kb - 48], 14, fill=PATINA[1]); d.line([(34, kb - 72), (174, kb - 72)], fill=PATINA[0], width=4); d.line([(32, kb - 8), (178, kb - 8)], fill=PATINA[3], width=7)
    for q in (44, 88, 132, 170): d.rectangle([q, kb - 85, q + 9, kb + 1], fill=MESSING[2], outline=INK); d.line([(q + 2, kb - 83), (q + 2, kb - 3)], fill=MESSING[0])
    d.ellipse([146, kb - 60, 190, kb - 18], fill=EISEN[2], outline=INK); d.ellipse([153, kb - 53, 183, kb - 25], fill=GLUT[3], outline=INK); d.ellipse([159, kb - 47, 177, kb - 31], fill=GLUT[1]); [d.line([(153, kb - 53 + q), (183, kb - 53 + q)], fill=EISEN[3], width=2) for q in (8, 15, 22)]; _manometer(d, 30, kb - 42, 11)
    _rohr(d, (196, kb - 20), (262, kb - 20), 13, KUPFER); _rohr(d, (262, kb - 20), (262, kb - 2), 13, KUPFER); [_muffe(d, q, kb - 20, 13, KUPFER, False) for q in (208, 232)]; d.ellipse([253, kb - 30, 271, kb - 12], fill=KUPFER[1], outline=INK)
    _rohr(d, (W - 18, zy + 40), (W - 18, v - 14), 13, KUPFER); [_muffe(d, W - 18, q, 13, KUPFER) for q in range(zy + 56, v - 16, 44)]; _handrad(d, W - 18, zy + 92, 11); esse(im, d, 40, kb - 74, 14, 74, 3, 20, 36); d = ImageDraw.Draw(im); esse(im, d, 76, kb - 76, 11, 56, 4, 20, 28); d = ImageDraw.Draw(im)
    # Schaltpult: Hebel, Druckmesser, Lampen
    d.rectangle([292, v - 40, 392, v - 6], fill=SCH); d.rectangle([286, v - 58, 386, v - 26], fill=HOLZ[2], outline=INK); d.rectangle([286, v - 26, 386, v - 12], fill=HOLZ[3], outline=INK); d.rectangle([289, v - 55, 383, v - 29], fill=MESSING[2], outline=INK); d.line([(290, v - 54), (382, v - 54)], fill=MESSING[0])
    for j, q in enumerate(range(302, 380, 19)): _manometer(d, q, v - 44, 8); d.ellipse([q - 2, v - 34, q + 2, v - 30], fill=((104, 208, 120), GLUT[1], ROT[0])[j % 3], outline=INK)
    for j, q in enumerate(range(296, 384, 14)): b = (-4, 3, -2, 5, 0, -5, 2)[j % 7]; d.line([(q, v - 24), (q + b, v - 38)], fill=INK, width=4); d.line([(q, v - 24), (q + b, v - 38)], fill=STAHL[0], width=2); d.ellipse([q + b - 3, v - 42, q + b + 3, v - 36], fill=ROT[1], outline=INK)
    _rohr(d, (W - 60, v - 60), (W - 60, v - 12), 9, MESSING); _rohr(d, (W - 80, v - 74), (W - 80, v - 12), 9, MESSING); [d.ellipse([q - 7, z_ - 8, q + 7, z_ + 4], fill=MESSING[1], outline=INK) for q, z_ in ((W - 60, v - 62), (W - 80, v - 76))]                                    # Dampfpfeifen
    for q in range(4, W, 37): d.rectangle([q - 2, v - 30, q + 2, v - 2], fill=EISEN[3], outline=INK) if not 270 < q < 400 else None; d.ellipse([q - 3, v - 34, q + 3, v - 28], fill=MESSING[1], outline=INK) if not 270 < q < 400 else None                                               # Geländer
    for a_, b_ in ((4, 263), (411, W - 4)): [(d.line([(a_, v - z_), (b_, v - z_)], fill=INK, width=3), d.line([(a_, v - z_), (b_, v - z_)], fill=MESSING[2])) for z_ in (26, 15)]
    return im


def _schaltzentrale(base, top, fe, ort):
    x, y = ort["rect"][0] + .7, ort["umriss"][0][1]
    if fe.sieht(*ort["rect"], rand=6): _setz(base, _maschine(), fe, x, y, 0, 70); [fe.leuchte(x + 1.2 + i * 1.62, y + 13.6, "feuer", "orange", 1.6, blink=900 + i * 70) for i in range(10)]; fe.leuchte(x + 5.3, y + 12.0, "feuer", "orange", 4.0, blink=800); fe.leuchte(x + 10.4, y + 12.2, "laterne", "warm", 3.0)


GEBAEUDE["schaltzentrale"] = _schaltzentrale


# ---------------------------------------------------------------- Stahltor
@functools.lru_cache(None)
def _tor_bild():
    """Stahltor von Süden, Bild 704 x 330: zwei Backsteintürme (je 212 Pixel), dazwischen 7 Felder Durchgang, darüber der Träger mit sieben Zahnrädern (das größte 6 m)
    -> (Türme, Träger, Schatten); Fußlinie bei y = 300, linke Kante des linken Turms bei x = 14"""
    T, dt = _blatt(720, 330); B, db = _blatt(720, 330); f = 300; tw = 212; xl, xr = 14, 14 + tw + 224
    for j, x in enumerate((xl, xr)):
        H, dach = 168, 84; st = {**KU.stil("ma_backstein"), "glut": .9}; w, _, _ = MB.fassade(tw, H, st, 1, 41 + j * 7); T.paste(Image.fromarray(w), (x, f - H)); d = ImageDraw.Draw(T)
        for q in (x, x + tw - 19):                                                # Eckquader aus Sandstein
            for z in range(0, H - 8, 14): b = 19 if z // 14 % 2 else 13; a = q if q == x else x + tw - b; d.rectangle([a, f - z - 13, a + b - 1, f - z], fill=CREME[1 + (z // 14) % 2], outline=CREME[4])
        d.rectangle([x + 40, f - 134, x + tw - 41, f - 2], fill=ZIEGEL[3], outline=INK); d.pieslice([x + 40, f - 160, x + tw - 41, f - 108], 180, 360, fill=ZIEGEL[3], outline=INK)                                                                                # hohe Blende mit Räderwerk hinter Glas
        d.pieslice([x + 48, f - 150, x + tw - 49, f - 104], 180, 360, fill=GLUT[3], outline=INK); d.rectangle([x + 48, f - 128, x + tw - 49, f - 44], fill=GLUT[2], outline=INK); d.rectangle([x + 52, f - 100, x + tw - 53, f - 50], fill=GLUT[1])
        rad(d, x + 84, f - 88, 30, EISEN, schattig=False); rad(d, x + 127, f - 72, 21, MESSING, schattig=False, w0=.2); rad(d, x + 120, f - 114, 18, KUPFER, schattig=False)
        for q in range(x + 48, x + tw - 48, 23): d.line([(q, f - 134), (q, f - 44)], fill=EISEN[3], width=2)
        for z in (72, 100, 128): d.line([(x + 48, f - z), (x + tw - 49, f - z)], fill=EISEN[3], width=2)
        d.rectangle([x + 44, f - 44, x + tw - 45, f - 38], fill=CREME[1], outline=INK); d.rectangle([x + 74, f - 36, x + tw - 75, f], fill=EISEN[2], outline=INK); d.line([(x + 106, f - 35), (x + 106, f)], fill=INK); [d.rectangle([q, f - 31, q + 20, f - 6], outline=EISEN[0]) for q in (x + 80, x + 111)]; [d.point((q, f - 18), fill=MESSING[0]) for q in (x + 103, x + 109)]
        for q in (x + 58, x + tw - 59): _lampe(d, q, f - 34)
        for q in (x + 28, x + tw - 29): _rohr(d, (q, f - 150), (q, f - 3), 9, KUPFER); [_muffe(d, q, z, 9, KUPFER) for z in range(f - 136, f - 6, 34)]; _handrad(d, q, f - 52, 8)
        y = f - H; d.rectangle([x - 6, y - 8, x + tw + 5, y + 6], fill=CREME[1], outline=INK); d.line([(x - 5, y - 7), (x + tw + 4, y - 7)], fill=CREME[0]); [d.rectangle([q, y + 7, q + 6, y + 14], fill=CREME[2], outline=INK) for q in range(x - 3, x + tw, 13)]
        d.rectangle([x - 6, y - 8 - dach, x + tw + 5, y - 8], fill=DUNKEL[2], outline=INK); a = np.asarray(T).copy(); Y, X = np.mgrid[y - 7 - dach:y - 8, x - 5:x + tw + 5]; z = Y // 5; i = 2 + (N.hash2((X + z % 2 * 5) // 10, z, 9) > .7) - (N.hash2((X + z % 2 * 5) // 10, z, 8) < .2); i[(Y % 5 == 0) | ((X + z % 2 * 5) % 10 == 0)] = 4; a[y - 7 - dach:y - 8, x - 5:x + tw + 5, :3] = np.array(ZIEGEL, np.uint8)[np.clip(i, 0, 4)]; T.paste(Image.fromarray(a)); d = ImageDraw.Draw(T)
        d.rectangle([x + 14, y - dach + 10, x + tw - 15, y - 26], fill=KOHLE[2], outline=INK); d.rectangle([x + 14, y - dach + 10, x + tw - 15, y - dach + 22], fill=KOHLE[4])                                                                                      # vertieftes Dach hinter der Brüstung
        for q in range(x - 6, x + tw - 8, 26): [(d.rectangle([q, z - 12, q + 15, z], fill=ZIEGEL[1], outline=INK), d.rectangle([q, z - 14, q + 15, z - 11], fill=CREME[1], outline=INK)) for z in (y - dach - 4, y - 8)]                                                          # Zinnen
        esse(T, d, x + 54, y - 34, 12, 38, 3, 16, 26); d = ImageDraw.Draw(T); _rohr(d, (x + 86, y - 44), (x + tw - 34, y - 44), 9, KUPFER); d.rounded_rectangle([x + 100, y - 66, x + 160, y - 34], 10, fill=PATINA[2], outline=INK); d.rounded_rectangle([x + 105, y - 63, x + 155, y - 52], 5, fill=PATINA[1]); [d.rectangle([q, y - 66, q + 5, y - 34], fill=MESSING[2], outline=INK) for q in (x + 112, x + 142)]
    m = (xl + tw + xr) // 2; a, b = xl + tw - 26, xr + 26                         # Träger zwischen den Türmen, 75 Pixel über dem Boden
    for z, h in ((f - 206, 20), (f - 98, 22)): db.rectangle([a, z, b, z + h], fill=EISEN[2], outline=INK); db.line([(a + 1, z + 2), (b - 1, z + 2)], fill=EISEN[0], width=2); db.line([(a + 1, z + h - 3), (b - 1, z + h - 3)], fill=EISEN[4], width=2); [db.ellipse([q - 2, z + h // 2 - 2, q + 2, z + h // 2 + 2], fill=MESSING[1]) for q in range(a + 9, b, 18)]
    for q in range(a + 8, b - 20, 40): db.line([(q, f - 98), (q + 20, f - 188)], fill=INK, width=8); db.line([(q, f - 98), (q + 20, f - 188)], fill=EISEN[1], width=5); db.line([(q + 40, f - 98), (q + 20, f - 188)], fill=INK, width=8); db.line([(q + 40, f - 98), (q + 20, f - 188)], fill=EISEN[2], width=5)
    zm = f - 142
    for dx, dy, r, z, c in ((-160, 8, 30, 12, MESSING), (160, 8, 30, 12, MESSING), (-126, -30, 24, 10, STAHL), (126, -30, 24, 10, STAHL), (-90, 8, 36, 14, MESSING), (90, 8, 36, 14, MESSING), (0, 0, 75, 26, KUPFER)): rad(db, m + dx, zm + dy, r, c, z, 6 if r < 50 else 8, w0=.1 + abs(dx) * .001, zahn=max(6, r * .15))
    db.rectangle([m - 62, f - 76, m + 62, f - 62], fill=MESSING[2], outline=INK); [db.line([(q, f - 73), (q, f - 65)], fill=MESSING[4]) for q in range(m - 54, m + 56, 12)]
    for q in (m - 92, m - 46, m + 46, m + 92): db.line([(q, f - 77), (q, f - 68)], fill=INK, width=2); db.polygon([(q - 9, f - 60), (q + 9, f - 60), (q + 4, f - 69), (q - 4, f - 69)], fill=PATINA[2], outline=INK); db.ellipse([q - 5, f - 62, q + 5, f - 51], fill=GLUT[1], outline=MESSING[4])
    return T, B


def _stahltor(base, top, fe, ort):
    x, fuss = 269.35, 389.0
    if not fe.sieht(268, 378, 292, 391, rand=6): return
    T, B = _tor_bild(); px, py = fe.px(x, fuss); px -= 14; py -= 300; sh = np.zeros((fe.h, fe.w), bool)
    for a, b in ((269.35, 276.0), (283.0, 289.6)): sh |= F.polygon_px([(a, 384), (b, 383.4), (b + 3.2, 385), (b + 3.2, 390.6), (a + 3, 390.6), (a, 389)], fe.x0, fe.y0, fe.w, fe.h)
    sh |= F.polygon_px([(276, 385.4), (283, 385.4), (283, 389), (276, 389)], fe.x0, fe.y0, fe.w, fe.h); KW.KB.schatte(base, sh); _setz_geteilt(base, top, T, fe, x, fuss, 14, 300); d = ImageDraw.Draw(base)
    for q, s in ((276.0, 1), (283.0, -1)):                                       # die Torflügel stehen offen an den Türmen
        a, b = fe.px(q, 385.2); e = fe.px(q, 389.4)[1]; d.polygon([(a, b), (a + s * 7, b + 6), (a + s * 7, e + 6), (a, e)], fill=EISEN[2], outline=INK); [d.line([(a, z), (a + s * 7, z + 6)], fill=MESSING[2], width=2) for z in range(b + 14, e, 24)]
    KW._rand(top, B, px, py)
    for q in (276.6, 278.0, 281.0, 282.4): fe.leuchte(q, 387.2, "laterne", "orange", 2.6)
    for q in (272.6, 286.3): fe.leuchte(q, 386.6, "fenster"); fe.leuchte(q, 386.4, "laterne", "orange", 3.6)


GEBAEUDE["tor"] = _stahltor


# ---------------------------------------------------------------- überbaute Durchgänge
def durchgang(k, stil, dach, hoehe, bogen, kalt=False):
    """Haus quer über der Gasse, ganz in top: Dach und Fassade im Umriss der JSON, in der Fassade ein Bogen, durch den man die Gasse sieht"""
    def fn(base, top, fe, ort):
        u = ort["umriss"]
        if not fe.sieht(*ort["rect"], rand=4): return
        KW.KB.schatte(base, fe.flaeche([(x + .9, y + .5) for x, y in u]) | (fe.flaeche(u) & fe.begehbar)); lage = Image.new("RGBA", top.size, (0, 0, 0, 0)); leer = Image.new("RGBA", top.size, (0, 0, 0, 0))
        KU.bauten(lage, leer, [dict(polygon=[(x * TP, y * TP) for x, y in u], stil=stil, dach=dach, hoehe=hoehe, zeug=["ma_rad", "ma_oberlicht", "ma_esse"], seed=R._h(k) % 997, key=("ma-tor", k), versatz=(fe.x0, fe.y0))]); a = np.asarray(lage).copy(); geh = F.begehbar(); n = len(u); m = (sum(p[0] for p in u) / n, sum(p[1] for p in u) / n); d2 = []
        Y, X = np.mgrid[0:fe.h, 0:fe.w]
        for (ax, ay), (bx, by) in zip(u, u[1:] + u[:1]):                          # Kanten nach Süden: wo davor die Gasse liegt, sitzt der Bogen
            if ax > bx: ax, ay, bx, by = bx, by, ax, ay
            if bx - ax < 1 or (ay + by) / 2 < m[1]: continue
            s = [t for t in np.linspace(.02, .98, 97) if geh[int(ay + (by - ay) * t + .8), int(ax + (bx - ax) * t)]]
            if len(s) < 12: continue
            (px, py), (qx, qy) = fe.px(ax, ay), fe.px(bx, by); t0, t1 = min(s) + .03, max(s) - .03; x0, x1 = px + (qx - px) * t0, px + (qx - px) * t1; mi, hb = (x0 + x1) / 2, (x1 - x0) / 2; z = py + (qy - py) * (X - px) / max(1, qx - px) - Y; q = np.abs(X - mi) / hb; hoch = lambda g: (bogen - 26 + 26 * np.sqrt(np.clip(1 - (q / g) ** 2, 0, 1)))
            loch = (q < 1) & (z < hoch(1.0)) & (z > -40); ra = (q < 1 + 9 / hb) & (z < hoch(1 + 9 / hb) + 9) & ~loch & (z > 0); a[ra & (a[..., 3] > 0), :3] = CREME[1] if not kalt else (206, 226, 238); fu = ra & (((X + Y + fe.x0 + fe.y0) % 11) < 1); a[fu, :3] = CREME[4]; a[loch, 3] = 0; tief = (q < 1) & (z >= hoch(1.0) - 7) & (z < hoch(1.0)); a[tief] = (*KOHLE[3], 255); d2.append((mi, py + (qy - py) * (mi - px) / max(1, qx - px)))
        if kalt:                                                                  # zur Polarwelt hin liegt Schnee auf dem Dach, an der Traufe Reif
            cx, cy = fe.px(*m); wx, wy = X + fe.x0, Y + fe.y0; t = ((X - cx) * .58 - (Y - cy) * .81) / 32 + (N.fbm(wx, wy, 40, 5) - .5) * 9 - .7; unten = np.max([np.where((X >= min(p, r) - 1) & (X <= max(p, r) + 1), q + (v - q) * (X - p) / ((r - p) or 1), -1e6) for (p, q), (r, v) in zip(fe.P(u), fe.P(u[1:] + u[:1]))], 0); t[unten - Y < hoehe + 3] = -9; sn = (a[..., 3] > 0) & (t > .5) & (a[..., :3].astype(int).sum(-1) > 130); a[sn, :3] = np.array(((255, 255, 255), (238, 245, 250), (214, 228, 239)), np.uint8)[(N.hash2(wx[sn] // 3, wy[sn] // 3, 6) * 2.4).astype(int)]; ra = (a[..., 3] > 0) & (t > .3) & (t <= .5); a[ra, :3] = (a[ra, :3] * .5 + np.array((190, 208, 224)) * .5).astype(np.uint8)
        KW._rand(top, Image.fromarray(a), 0, 0)
        for x, y in d2: fx, fy = fe.feld(x, y); fe.leuchte(fx, fy - .4, "laterne", "kalt" if kalt else "orange", 3.6); fe.leuchte(m[0], m[1], "laterne", "kalt" if kalt else "orange", 3.0)
    return fn


GEBAEUDE["tor-kohle"] = durchgang("tor-kohle", dict(stil="ma_backstein"), "ma_blech_l", 78, 56, True)


# ---------------------------------------------------------------- Mini-Fabrik
def _pfosten(d, P):
    for x, y in P: d.ellipse([x - 4, y - 3, x + 11, y + 6], fill=SCH); d.rectangle([x - 4, y - 24, x + 4, y + 3], fill=ROT[2], outline=INK); d.line([(x - 2, y - 23), (x - 2, y + 2)], fill=ROT[0]); d.rectangle([x - 5, y + 1, x + 5, y + 4], fill=EISEN[3], outline=INK)


def _deck(d, x0, y0, x1, y1, h=22, boden=HOLZ):
    """Plattform auf Stelzen: Bohlen, Brüstung, Stirnseite"""
    d.rectangle([x0, y1, x1, y1 + h], fill=ZIEGEL[2], outline=INK); [d.line([(x0 + 1, z), (x1 - 1, z)], fill=ZIEGEL[4]) for z in range(y1 + 5, y1 + h, 5)]; [d.line([(q, y1 + 1 + (q // 9 % 2) * 5), (q, y1 + 5 + (q // 9 % 2) * 5)], fill=ZIEGEL[4]) for q in range(x0 + 9, x1, 9)]; d.rectangle([x0, y0, x1, y1], fill=boden[1], outline=INK)
    for z in range(y0 + 8, y1, 8): d.line([(x0 + 1, z), (x1 - 1, z)], fill=boden[3]); d.line([(x0 + 1, z + 1), (x1 - 1, z + 1)], fill=boden[0])
    for q in range(x0, x1 + 1, 16): [(d.rectangle([q - 2, z - 11, q + 2, z], fill=MESSING[2], outline=INK)) for z in (y0 + 2, y1 + 2)]
    for z in (y0 - 9, y1 - 9): d.line([(x0, z), (x1, z)], fill=INK, width=4); d.line([(x0, z), (x1, z)], fill=ROT[1], width=2)
    for q in (x0, x1): d.line([(q, y0 - 9), (q, y1 - 9)], fill=INK, width=4); d.line([(q, y0 - 9), (q, y1 - 9)], fill=ROT[1], width=2)


def _rutsche(d, p, q, farbe, breit=20):
    """offene Rutsche von p nach q, unten Auslauf"""
    L = math.dist(p, q); nx, ny = -(q[1] - p[1]) / L, (q[0] - p[0]) / L; b = breit / 2; f = lambda v, a, e: [(a[0] + nx * v[0], a[1] + ny * v[0]), (e[0] + nx * v[0], e[1] + ny * v[0]), (e[0] + nx * v[1], e[1] + ny * v[1]), (a[0] + nx * v[1], a[1] + ny * v[1])]
    d.polygon([(x + 12, y + 14) for x, y in f((-b - 2, b + 2), p, q)], fill=SCH); d.polygon(f((-b - 2, b + 2), p, q), fill=farbe[2], outline=INK); d.polygon(f((-b + 3, b - 3), p, q), fill=farbe[0]); d.polygon(f((-2, b - 3), p, q), fill=(255, 255, 255)) if farbe[0][0] > 200 else d.polygon(f((-b + 4, -1), p, q), fill=tuple(min(255, c + 40) for c in farbe[0]))
    for t in np.linspace(.08, .94, max(3, int(L // 34))): x, y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t; d.line([(x + nx * (-b - 2), y + ny * (-b - 2)), (x + nx * (-b + 3), y + ny * (-b + 3))], fill=INK, width=2); d.line([(x + nx * (b + 2), y + ny * (b + 2)), (x + nx * (b - 3), y + ny * (b - 3))], fill=INK, width=2)


@functools.lru_cache(None)
def _kletterfabrik():
    """drei Türme auf Stelzen mit Brücken, drei Rutschen, Schornstein, Rad, Netz. Bild 640 x 640, Feldecke (200, 346) bei (160, 160) -> (Pfosten und Schatten, Aufbau)"""
    U, du = _blatt(640, 640); O, d = _blatt(640, 640); g = lambda x, y: (int(160 + (x - 200) * 32), int(160 + (y - 346) * 32)); A, B, C = TUERME
    for x0, y0, x1, y1 in (A, B, C): (a, b), (c, e) = g(x0, y0), g(x1, y1); du.rectangle([a + 16, b + 10, c + 18, e + 12], fill=SCH); _pfosten(du, [g(x, y) for x in (x0, x1) for y in (y0, y1)])
    h = DECK
    def turm(q, dach):
        (a, b), (c, e) = g(q[0], q[1]), g(q[2], q[3]); _deck(d, a, b - h, c, e - h); mx = (a + c) // 2
        if dach == "haus":                                                        # kleine Fabrik mit Sheddach
            x0, z0, x1, z1 = a + 12, b - h + 26, c - 12, e - h - 14; d.rectangle([x0 + 6, z0 + 6, x1 + 7, z1 + 4], fill=SCH); d.rectangle([x0, z0, x1, z1], fill=ZIEGEL[1], outline=INK)
            for z in range(z0 + 5, z1, 5): d.line([(x0 + 1, z), (x1 - 1, z)], fill=ZIEGEL[3]); [d.line([(q, z - 4), (q, z - 1)], fill=ZIEGEL[3]) for q in range(x0 + 5 + (z // 5 % 2) * 5, x1, 10)]
            w = (x1 - x0) // 3
            for i in range(3): q0 = x0 + i * w; q1 = x1 if i == 2 else q0 + w; d.polygon([(q0, z0), (q1, z0), (q1, z0 - 24)], fill=(PATINA, MESSING, ROT)[i][1], outline=INK); d.line([(q0 + 3, z0 - 3), (q1 - 2, z0 - 22)], fill=(PATINA, MESSING, ROT)[i][0], width=2); d.polygon([(q1 - 8, z0 - 3), (q1 - 2, z0 - 3), (q1 - 2, z0 - 18)], fill=GLUT[1], outline=INK)
            d.rectangle([x0 - 2, z0 - 1, x1 + 2, z0 + 3], fill=CREME[1], outline=INK); _scheibe(d, x0 + 9, z0 + 12, 16, 17, True, 0, .2); _scheibe(d, x1 - 24, z0 + 12, 16, 17, True, 0, .2); rad(d, mx, z0 + 20, 13, MESSING, 11, schattig=False); rad(d, mx + 15, z0 + 34, 7, KUPFER, 9, schattig=False)
            d.pieslice([mx - 13, z1 - 40, mx + 13, z1 - 14], 180, 360, fill=CREME[1], outline=INK); d.rectangle([mx - 13, z1 - 27, mx + 13, z1], fill=CREME[1], outline=INK); d.pieslice([mx - 9, z1 - 36, mx + 9, z1 - 16], 180, 360, fill=KOHLE[3]); d.rectangle([mx - 9, z1 - 27, mx + 9, z1], fill=KOHLE[3]); _rohr(d, (x0 + 8, z0 + 40), (x0 + 8, z1 - 2), 7, KUPFER); _rohr(d, (x0 + 8, z0 + 40), (mx - 20, z0 + 40), 7, KUPFER); _handrad(d, x0 + 8, z1 - 12, 6); _rohr(d, (x1 - 8, z0 + 38), (x1 - 8, z1 - 2), 7, PATINA); _manometer(d, x1 - 8, z0 + 42, 7)
        elif dach == "zelt": d.polygon([(a - 6, e - h - 34), (mx, b - h - 34), (c + 6, e - h - 34), (c - 4, e - h - 22), (a + 4, e - h - 22)], fill=ROT[1], outline=INK); d.polygon([(a + 26, e - h - 34), (mx, b - h - 34), (mx + 12, e - h - 34)], fill=CREME[0]); d.line([(mx, b - h - 34), (mx, b - h - 48)], fill=INK, width=2); d.polygon([(mx, b - h - 48), (mx + 16, b - h - 43), (mx, b - h - 38)], fill=MESSING[0], outline=INK)
        else: rad(d, mx, (b + e) // 2 - h - 6, 26, KUPFER, 14, w0=.2)
    def bruecke(p, q, b=22):
        (ax, ay), (bx, by) = g(*p), g(*q); ay -= h; by -= h; n = max(2, int(math.dist((ax, ay), (bx, by)) // 9)); L = math.dist((ax, ay), (bx, by)); nx, ny = -(by - ay) / L * b / 2, (bx - ax) / L * b / 2
        d.polygon([(ax + nx, ay + ny), (bx + nx, by + ny), (bx - nx, by - ny), (ax - nx, ay - ny)], fill=HOLZ[3], outline=INK)
        for i in range(n + 1): t = i / n; x, y = ax + (bx - ax) * t, ay + (by - ay) * t; d.line([(x + nx, y + ny), (x - nx, y - ny)], fill=HOLZ[0 if i % 2 else 1], width=5)
        for s in (-1, 1): d.line([(ax + nx * s, ay + ny * s - 7), (bx + nx * s, by + ny * s - 7)], fill=INK, width=3); d.line([(ax + nx * s, ay + ny * s - 7), (bx + nx * s, by + ny * s - 7)], fill=CREME[1])
    y_ = lambda p: (g(*p)[0], g(*p)[1] - h)
    _rutsche(d, y_((205.6, 348.2)), g(211.6, 348.0), (MESSING[0], MESSING[1], MESSING[1])); bruecke((203, 351), (202.4, 353)); bruecke((205.6, 350.4), (209, 352)); turm(A, "haus"); _rutsche(d, y_((203.4, 355.4)), g(208.6, 359.4), ((96, 168, 226), (52, 118, 188), (38, 92, 158))); turm(B, "zelt"); _rutsche(d, y_((210.4, 354.4)), g(211.6, 358.6), ((236, 120, 92), ROT[1], ROT[1])); turm(C, "rad"); bruecke((204, 354.2), (208, 353.8))
    esse(O, d, *(g(205.2, 348.0)[0], g(205.2, 348.0)[1] - h + 8), 11, 54, 2, 16, 0); d = ImageDraw.Draw(O)
    x, y = g(200, 347.4); [d.line([(x + q, y - h + 6), (x + q - 40, y + 40)], fill=HOLZ[3], width=3) for q in (64, 50, 36, 22, 8)]; [d.line([(x + 64 - t * 40, y - h + 6 + t * 78), (x + 8 - t * 40, y - h + 6 + t * 78)], fill=HOLZ[2], width=3) for t in np.linspace(.05, 1, 7)]                                                              # Kletternetz
    return U, O


@functools.lru_cache(None)
def _karussell():
    """Lorenkarussell, R = 3,4 Felder: Drehboden mit Gleis (base), Dach und acht Loren (top)"""
    r = 108; g = r + 24; U, d = _blatt(2 * g + 20, 2 * g + 20); d.ellipse([g - r + 10, g - r + 8, g + r + 14, g + r + 14], fill=SCH); d.ellipse([g - r, g - r, g + r, g + r], fill=ZIEGEL[2], outline=INK); d.ellipse([g - r + 5, g - r + 5, g + r - 5, g + r - 5], fill=HOLZ[1], outline=INK)
    for i in range(40): w = math.pi * i / 20; d.line([(g + 20 * math.cos(w), g + 20 * math.sin(w)), (g + (r - 6) * math.cos(w), g + (r - 6) * math.sin(w))], fill=HOLZ[3 if i % 2 else 2])
    for q in (r - 14, r - 34): d.ellipse([g - q, g - q, g + q, g + q], outline=INK, width=5); d.ellipse([g - q + 1, g - q + 1, g + q - 1, g + q - 1], outline=STAHL[1], width=2)
    O, d = _blatt(2 * g + 20, 2 * g + 20); q = r - 22
    for i in range(8):
        w = math.pi * i / 4 + .2; x, y = g + q * math.cos(w), g + q * math.sin(w); c, s = -math.sin(w), math.cos(w); f = (KUPFER, PATINA, ROT, EISEN)[i % 4]; P = lambda a, b: [(x + c * u - s * v, y + s * u + c * v) for u, v in ((-a, -b), (a, -b), (a, b), (-a, b))]
        d.polygon([(u + 4, v + 5) for u, v in P(21, 14)], fill=SCH); d.polygon(P(21, 14), fill=f[1], outline=INK); d.polygon(P(16, 9), fill=KOHLE[3], outline=INK); d.polygon(P(4, 8), fill=HOLZ[1], outline=INK); [d.ellipse([a - 2, b - 2, a + 2, b + 2], fill=MESSING[1]) for a, b in P(18, 11)]
    R2 = 72; h = 26
    for i in range(16): w0, w1 = math.pi * i / 8, math.pi * (i + 1) / 8; f = (ROT, CREME)[i % 2]; li = math.cos(w0 + .2) + math.sin(w0 + .2); d.polygon([(g, g - h - 14), (g + R2 * math.cos(w0), g - h + R2 * math.sin(w0) * .92 + 8), (g + R2 * math.cos(w1), g - h + R2 * math.sin(w1) * .92 + 8)], fill=f[1 if li < .3 else 2] if f is ROT else f[0 if li < .3 else 1], outline=INK)
    for i in range(16): w = math.pi * (i + .5) / 8; x, y = g + (R2 + 1) * math.cos(w), g - h + (R2 + 1) * math.sin(w) * .92 + 8; d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=GLUT[1], outline=INK)
    rad(d, g, g - h - 14, 17, MESSING, w0=.1); return U, O


def spielgeraete(base, top, fe):
    """die Körper des Fabrikhofs: Wasserspiel, Karussell, Kletterfabrik (festes.py misst daran, welche Felder sie verdecken)"""
    fe.ding(base, top, "bau:ma_wasserspiel", *WASSERSPIEL[:2], R=70, seed=4); U, O = _karussell(); g = 132; m = KARUSSELL[:2]; _setz(base, U, fe, *m, g, g); _setz_geteilt(base, top, O, fe, *m, g, g); U, O = _kletterfabrik(); _setz(base, U, fe, 200, 346, 160, 160); _setz_geteilt(base, top, O, fe, 200, 346, 160, 160)


def _minifabrik(base, top, fe):
    if not fe.sieht(186, 333, 216, 371, rand=4): return
    d = ImageDraw.Draw(base); u = K.orte()["mini-fabrik"]["umriss"]; P = fe.P(u); geh = F.begehbar()
    for (ax, ay), (bx, by) in zip(u, u[1:] + u[:1]):                             # Klinkereinfassung, wo der Hof an die Gasse grenzt, sonst Zaunsockel an der Mauer
        L = math.dist((ax, ay), (bx, by)); n = int(L * 32 / 14)
        for i in range(n): (x, y), w = fe.px(ax + (bx - ax) * (i + .5) / n, ay + (by - ay) * (i + .5) / n), math.atan2(by - ay, bx - ax); c, s = math.cos(w) * 7, math.sin(w) * 7; d.polygon([(math.floor(x + a * c - b * s + .5), math.floor(y + a * s + b * c + .5)) for a, b in ((-1, -.72), (1, -.72), (1, .72), (-1, .72))], fill=KLINK[1 + i % 3 % 2], outline=KLINK[4])
    for x, y, r, m, s in ((192.5, 353.5, 60, "messing", 1), (197.5, 358.5, 46, "kupfer", 2), (208.5, 362.5, 56, "eisen", 3)): fe.ding(base, top, "bau:ma_radplatte", x, y, R=r, metall=m, seed=s)
    spielgeraete(base, top, fe)
    for i in range(8): w = math.pi * i / 4; fe.leuchte(199 + 2.3 * math.cos(w), 340.8 + 2.1 * math.sin(w), "laterne", ("rot", "gelb")[i % 2], .9)
    for a, b in (((190.6, 336.4), (199.0, 340.0)), ((207.6, 334.8), (199.0, 340.0)), ((187.8, 356.4), (199.0, 340.0)), ((214.6, 346.8), (204.0, 346.2)), ((212.4, 365.4), (202.0, 353.0)), ((196.4, 369.4), (202.0, 353.0))): fe.ding(base, top, "gruen:wimpelkette", *a, nach=b, seed=int(a[0]))


# ---------------------------------------------------------------- Plätze, Kohle, Schacht
def _schirm(base, top, fe, x, y, seed):
    """Bistrotisch auf einer Feldecke (R 10) mit Schirm darüber"""
    if not fe.drin(x, y): return
    im, d = _blatt(40, 40); d.ellipse([12, 14, 36, 32], fill=SCH); d.ellipse([9, 9, 29, 27], fill=MESSING[3], outline=INK); d.ellipse([11, 10, 27, 24], fill=CREME[1], outline=MESSING[3]); d.rectangle([14, 14, 17, 18], fill=ROT[1], outline=INK); d.ellipse([20, 15, 25, 20], fill=(255, 255, 255), outline=INK); _setz(base, im, fe, x, y, 19, 18); fe.ding(base, top, "gruen:sonnenschirm", x, y, typ="rot" if seed % 2 else "creme", streifen=True, R=36, seed=seed)


BAEUME = [(248, 353), (261, 349), (282, 348), (283, 356), (274, 379), (260, 380), (284, 366)]
TERRASSE = [(243, 317), (246, 319), (243, 313), (249, 321), (245, 316), (248, 318), (244, 310), (252, 322)]
KANDELABER = [(254.3 + 11.6 * math.cos(math.pi * i / 4 + .39), 307.6 + 10.2 * math.sin(math.pi * i / 4 + .39)) for i in range(8)]
STRAHLEN = [(265.5 + 10.4 * math.cos(math.pi * i / 4 + .39), 363.5 + 10.4 * math.sin(math.pi * i / 4 + .39)) for i in range(8)]


def _laterne(base, top, fe, x, y, seed=0):
    x, y = round(x), round(y); fe.ding(base, top, "gruen:laterne", float(x), float(y), typ="doppel", seed=seed); fe.leuchte(x, y - 1.9, "laterne", "orange", 3.4)


def _plaetze(base, top, fe):
    if fe.sieht(238, 294, 271, 325):
        for i, (x, y) in enumerate(KANDELABER): _laterne(base, top, fe, x, y, i)
        for i, (x, y) in enumerate(TERRASSE): _schirm(base, top, fe, float(x), float(y), i)
        for x, y in FEUER: fe.ding(base, top, "bau:ma_feuerschale", x + .5, y + .85, seed=x); fe.leuchte(x + .5, y + .25, "feuer", "orange", 4.0, blink=700)
    if fe.sieht(252, 350, 279, 377):
        fe.ding(base, top, "bau:ma_drehscheibe", *VB.DREH, R=128); m = (266.0, 357.0)
        for i, (x, y) in enumerate(STRAHLEN): _laterne(base, top, fe, x, y, i)
        for i, (x, y) in enumerate(STRAHLEN): fe.ding(base, top, "bau:ma_lampenkette", m[0], m[1] - 3.4, nach=(round(x), round(y) - 1.9), sack=8); fe.leuchte(m[0], m[1] - 3.4, "kette", "warm", nach=(round(x), round(y) - 1.9))
        fe.ding(base, top, "bau:ma_uhr", *m); fe.leuchte(m[0], m[1] - 3.5, "schrift", "warm", b=28, h=28)
    if fe.sieht(240, 340, 292, 390):
        for x, y, r, m in ((252.0, 352.6, 42, "kupfer"), (279.0, 352.6, 48, "messing"), (281.6, 377.4, 36, "kupfer"), (246.6, 363.5, 34, "eisen")): fe.ding(base, top, "bau:ma_radplatte", x, y, R=r, metall=m, seed=r)           # flach im Pflaster
        for i, (x, y) in enumerate(BAEUME):                                      # Bäume auf Feldecken in gusseisernen Rosten
            if fe.drin(x, y): fe.ding(base, top, "bau:ma_radplatte", x, y, R=22, metall="eisen", seed=i); fe.ding(base, top, "wald:baum.linde", x, y, R=36 + i % 3 * 4, seed=i + 3)
        if fe.sieht(242, 368, 258, 384): fe.ding(base, top, "bau:ma_portalkran", VB.KRAN[0], 377.0, nach=(VB.KRAN[1], 377.0))
        fe.ding(base, top, "bau:ma_lokomotive", 249.4, 388.2, seed=1); fe.leuchte(253.8, 385.2, "laterne", "warm", 2.4)
    for x, y, a in ((287.6, 371.6, "tafel"), (287.6, 376.2, "schirm")):
        if fe.drin(x, y): fe.ding(base, top, "bau:ma_parkplan", x, y, art=a); fe.leuchte(x, y - 1.7, "schrift", "warm" if a == "tafel" else "orange", b=74 if a == "tafel" else 90, h=48)


KOHLE_ORT = (136.9, 366.4)


def _kohle(base, top, fe):
    """der große Kohlehaufen in der Helix, Förderband über die Schienen zum Bunker"""
    x, y = KOHLE_ORT
    if not fe.sieht(122, 345, 152, 380, rand=6): return
    if fe.drin(x, y, 8): im, d = _blatt(330, 270); MD._haufen(im, 150, 130, 112, KOHLE, 5, 0, .66); MD._haufen(im, 196, 178, 54, KOHLE, 8, 0, .6); MD._haufen(im, 96, 186, 44, KOHLE, 9, 0, .6); _setz(base, im, fe, x, y, 150, 140)
    P = [(x + .2, y - 1.6), (146.2, 349.6)]; L = math.dist(*P); d = ImageDraw.Draw(base)
    for t in (.36, .62, .9):                                                     # Böcke des Bands
        a, b = P[0][0] + (P[1][0] - P[0][0]) * t, P[0][1] + (P[1][1] - P[0][1]) * t
        if fe.drin(a, b, 3): px, py = fe.px(a, b); [(d.line([(px, py), (px + s * 16, py + 26)], fill=INK, width=8), d.line([(px, py), (px + s * 16, py + 26)], fill=ROT[2], width=5)) for s in (-1, 1)]; d.line([(px - 14, py + 20), (px + 14, py + 20)], fill=EISEN[2], width=3)
    fe.ding(base, top, "bau:ma_foerderband", *P[0], nach=P[1], ebene="top", seed=3)
    if fe.drin(146.4, 348.4, 6):                                                 # Kohlebunker: Trichter aus Eisen auf Stützen
        im, d = _blatt(170, 170); d.polygon([(40, 128), (120, 118), (152, 134), (142, 154), (60, 152)], fill=SCH); [d.rectangle([q, 96, q + 7, 142], fill=EISEN[3], outline=INK) for q in (34, 108)]; d.line([(38, 138), (110, 100)], fill=EISEN[1], width=3); d.polygon([(24, 54), (126, 54), (96, 118), (54, 118)], fill=EISEN[2], outline=INK); d.polygon([(28, 56), (52, 56), (66, 116), (56, 116)], fill=EISEN[1]); d.rectangle([20, 20, 130, 56], fill=EISEN[1], outline=INK); d.rectangle([26, 25, 124, 50], fill=KOHLE[3])
        for i in range(60): a, b = 28 + int(N.hash2(i, 1, 1) * 92), 26 + int(N.hash2(i, 1, 2) * 22); d.ellipse([a - 3, b - 3, a + 3, b + 3], fill=KOHLE[i % 3], outline=KOHLE[4])
        [d.ellipse([q - 2, 58, q + 2, 62], fill=MESSING[1]) for q in range(32, 124, 12)]; d.rectangle([64, 116, 88, 126], fill=ROT[2], outline=INK); _setz(top, im.crop((0, 0, 170, 100)), fe, 146.6, 349.6, 76, 40); _setz(base, im, fe, 146.6, 349.6, 76, 40)


GRUND = np.array([(86, 80, 74), (34, 30, 32), (58, 52, 50)], np.uint8)               # Farben, mit denen k_bahn den Schacht unter tiefen Schienen malt


def _schacht(base, top, fe):
    """über den Schienen im Schacht wird es dunkel; Rand mit Geländer, Haltebalken über der Kante, Lampen"""
    x0, y0, x1, y1 = VB.SCHACHT
    if not fe.sieht(x0 - 1, y0 - 2, x1 + 1, y1 + 1): return
    (a, b), (c, e) = fe.px(x0, y0), fe.px(x1, y1); ar = np.asarray(base).copy(); xa, xb, ya, yb = max(0, a), min(fe.w, c), max(0, b), min(fe.h, e)
    if xb > xa and yb > ya:
        Y, X = np.mgrid[ya:yb, xa:xb]; s = ar[ya:yb, xa:xb, :3].copy(); g = (s[..., None, :] == GRUND).all(-1).any(-1); wx, wy = X[g] + fe.x0, Y[g] + fe.y0; z = s[g]; VB._schacht(wx, wy, R.SEED, z) if g.any() else None; s[g] = z          # der helle Streifen des Gerüsts wird wieder Schacht
        t = (Y - b) / (e - b); f = np.clip(np.minimum(t / .22, (1 - t) / .2), 0, 1) * .94 * (np.abs(X - (a + c) / 2) < 30) * ~g; f = np.floor(f * 9) / 9; s = s.astype(np.float32); ar[ya:yb, xa:xb, :3] = (s * (1 - f[..., None]) + np.array((9, 7, 9)) * f[..., None]).astype(np.uint8); base.paste(Image.fromarray(ar))
    d = ImageDraw.Draw(base)
    for q in (a, c): d.rectangle([q - 5, b - 6, q + 5, e + 6], fill=STAHL[2], outline=INK); d.line([(q - 3, b - 4), (q - 3, e + 4)], fill=STAHL[0])
    for z in (b, e): d.rectangle([a - 5, z - 6, c + 5, z + 5], fill=STAHL[2], outline=INK); d.line([(a - 4, z - 4), (c + 4, z - 4)], fill=STAHL[0])
    for z in range(b - 4, e + 8, 28): [(d.rectangle([q - 2, z - 16, q + 2, z], fill=EISEN[2], outline=INK), d.ellipse([q - 3, z - 20, q + 3, z - 14], fill=ROT[1], outline=INK)) for q in (a, c)]
    for q in (a, c): [(d.line([(q, b - 4 - z), (q, e - z)], fill=EISEN[1])) for z in (12,)]
    for i, z in enumerate(range(b + 60, e - 40, 96)): [(d.rectangle([q - 4, z - 5, q + 4, z + 5], fill=GLUT[2], outline=INK), d.rectangle([q - 2, z - 3, q + 2, z + 1], fill=GLUT[0])) for q in (a + 16, c - 16)]; [fe.leuchte(q, y0 + (z - b) / TP, "feuer", "orange", 1.8, blink=1200 + i * 90) for q in (x0 + .5, x1 - .5)]
    im, d = _blatt(300, 70); d.rectangle([12, 26, 288, 60], fill=SCH); d.rectangle([6, 14, 282, 44], fill=MESSING[2], outline=INK); d.line([(8, 17), (280, 17)], fill=MESSING[0], width=2); [d.polygon([(q, 24), (q + 12, 24), (q + 4, 40), (q - 8, 40)], fill=INK) for q in range(20, 276, 26)]; [(d.rectangle([q, 6, q + 16, 52], fill=EISEN[2], outline=INK), d.line([(q + 3, 8), (q + 3, 50)], fill=EISEN[0])) for q in (0, 272)]; _setz(top, im, fe, (x0 + x1) / 2, y0 + 1.6, 144, 30)


def _tuerschilder(base, top, fe):
    """hängendes Schild an jeder Tür in einer Südfassade; die übrigen haben eine Tafel am Vorbau (k_eingang)"""
    for k, x, y, s in R.tuerlage():
        if k not in ZEICHEN or s != "o" or k in R.KE.TUEREN or not fe.drin(x, y): continue
        px, py, se = x + 1.9, y - .55, 1; fe.ding(base, top, "bau:ma_schild", px, py, zeichen_=ZEICHEN[k], farbe=_farbe(k), seite=se); fe.leuchte(px + .45 * se, py + .6, "schrift", "warm", b=22, h=20)


def _staende(base, top, fe):
    for i, (x, y) in enumerate(K.standplatz()):
        if F.bereich_von(x, y) == "maschinen" and fe.drin(x, y): fe.ding(base, top, "bau:ma_kohlenlore", x, y - .1, seed=i); fe.leuchte(x, y - 1.6, "laterne", "warm", 2.4)


def _retter(base, top, fe):
    """Defibrillatoren und Tourniquet-Spender der JSON: am nächsten festen Feld, sonst auf der nächsten Feldecke"""
    geh = F.begehbar()
    for art, l in (("defi", K.infra()["defibrillatoren"]), ("tourniquet", K.infra()["tourniquetspender"])):
        for x, y in l:
            if F.bereich_von(x, y) == "maschinen" and fe.drin(x, y): fe.ding(base, top, "bau:ma_retter", *((round(x), round(y)) if geh[int(y), int(x)] else (x, y)), art=art); fe.leuchte(x, y - 1.2, "schrift", "gruen" if art == "defi" else "rot", b=18, h=22)


def zeichne(base, top, fe):
    _schacht(base, top, fe); _kohle(base, top, fe); _minifabrik(base, top, fe); _plaetze(base, top, fe); _staende(base, top, fe); _tuerschilder(base, top, fe); _retter(base, top, fe)


if __name__ == "__main__":                 # Selbstprüfung: Was hier fest steht, steht auf festen Feldern oder auf Feldecken
    geh = F.begehbar(); fest = [(269.8, 318.6), (269.2, 318.6), (268.3, 321.0), (267.7, 321.0), (269.7, 323.6), (287.6, 371.4), (287.6, 376.0), (143.9, 351.6), (149.0, 351.6)] + [(x, y) for x in range(244, 255) for y in (386, 387)] + [(x + .5, y + .5) for x in (270, 274, 284, 288) for y in (385, 387)]
    assert not [p for p in fest if geh[int(p[1]), int(p[0])]], [p for p in fest if geh[int(p[1]), int(p[0])]]
    assert all(float(v).is_integer() for p in TERRASSE + BAEUME for v in p) and set(GEBAEUDE) == {k for k in R.HS.BENANNT if R.bereich_von_ort(k) == "maschinen"}; print("ok:", len(GEBAEUDE), "Gebäude")
