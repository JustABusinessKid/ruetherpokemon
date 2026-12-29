"""Bausteine „Fabrikstadt“ (Reich der Maschinen), Teil 1: Mauerwerk, Fassaden, Dächer und Dachsachen für k_bau.

Eingehängt in k_bau, ohne k_bau zu ändern: Neue Einträge in STILE, D, T, FORM, ZEUG, MIN_FREI, alle mit der Vorsilbe „ma_“. Für diese Namen rufen k_bau.fassade und k_bau.dach
die Funktionen hier auf, alle anderen Bereiche sehen dasselbe wie vorher.

    STILE    ma_backstein, ma_klinker (heller, Lisenen), ma_dunkel (verrußt), ma_eisen (Gusseisen, genietet), ma_messing (Schauhäuser: Eisen mit Messing)
    DAECHER  ma_ziegel, ma_blech, ma_patina, ma_kupfer (Stehfalz quer zum First, heller Firstbalken); mit „_l“ am Ende zusätzlich eine Firstlaterne (glühendes Oberlicht längs);
             ma_shed (Sheddach, 140 Pixel je Zahn, Glasband glüht), ma_kesseldach (liegender Dampfkessel als Dach)
    ZEUG     ma_esse, ma_schlot, ma_rad, ma_rohr, ma_kessel, ma_wasserturm, ma_oberlicht, ma_ventil, ma_luke, ma_leiter, ma_kran
Farben: Backstein #7A3B2E, Gusseisen #2B2D2F, Messing #B5894A, Kupfer #A65E3A, Patina #5E8C7D, Glut #FF5A1F."""
import math
import numpy as np
from PIL import Image, ImageDraw
import k_bau as KU, k_wald as KW

N, _l, INK = KU.N, KU._l, KU.INK
ZIEGEL = _l("C2744F", "A65A41", "8A4636", "643126", "3E1C17")
DUNKEL = _l("985840", "7F4535", "68372B", "4A251E", "2D1512")
KLINK = _l("CF8A62", "B56C4C", "97553D", "6F3A2B", "44211A")
EISEN = _l("8A9196", "62696E", "44494D", "2B2D2F", "191A1C")
MESSING, KUPFER, PATINA = _l("F6DC94", "DAB062", "B5894A", "7E5C2E", "4E3819"), _l("EDB08A", "CC8058", "A65E3A", "7A4228", "4A2617"), _l("B4DCC8", "86B8A2", "5E8C7D", "42695C", "294640")
CREME, HOLZ, KOHLE = _l("F8E6C0", "E4CB9C", "C2A574", "8E7550", "5C4A32"), _l("B98A5A", "9A6E44", "7A5434", "563A24", "362416"), _l("5A5A60", "3C3C42", "28282C", "1A1A1D", "0E0E10")
STAHL, GLUT, GLAS = _l("C6CDD2", "A2ABB1", "7E878D", "5A6268", "363C41"), _l("FFF3C4", "FFD978", "FFB04A", "FF7A2A", "C8461A"), _l("CFE2E6", "8FAEB8", "56727E", "33474F", "1E2A30")
FIRST = _l("FFF0D2", "F3D9AE", "D2B283", "94784F", "4C3A26")
ROT = _l("E8694A", "C8442E", "9C2F22", "6C1E17", "3E110E")

KU.T.update(ma_ziegel=ZIEGEL, ma_dunkel=DUNKEL, ma_klink=KLINK, ma_eisen=EISEN)
DACH = dict(ma_ziegel=_l("A4644A", "8A4A38", "6E372B", "4C241D", "291311"), ma_blech=_l("B2BAC0", "929BA2", "727B82", "4E565C", "2A3035"), ma_patina=_l("A4D2BA", "80B39D", "5E8C7D", "406658", "24403A"),
            ma_kupfer=_l("D8895E", "B96C46", "95502F", "693620", "3A1D12"), ma_shed=_l("A9B2B8", "8C969D", "737D84", "50595F", "2B3135"), ma_kesseldach=PATINA)
for _n in ("ma_ziegel", "ma_blech", "ma_patina", "ma_kupfer"): DACH[_n + "_l"] = DACH[_n]
KU.D.update(DACH); KU.FORM["ma_shed"] = "shed"; KU.FORM["ma_kesseldach"] = "kessel"
_Z = {"ma_esse": 5, "ma_oberlicht": 3, "ma_rad": 2, "ma_rohr": 2, "ma_ventil": 1, "ma_luke": 1, "luefter": 1}
KU.STILE.update({
    "ma_backstein": dict(ton="ma_ziegel", art="ziegel", f=(10, 14), glut=.72, gesims="creme", dach={"ma_ziegel": 1}, zeug=_Z), "ma_klinker": dict(ton="ma_klink", art="ziegel", f=(10, 13), glut=.66, gesims="creme", dach={"ma_blech": 1}, zeug=_Z),
    "ma_dunkel": dict(ton="ma_dunkel", art="ziegel", f=(10, 14), glut=.78, gesims="eisen", dach={"ma_ziegel": 1}, zeug={**_Z, "ma_kessel": 1}), "ma_eisen": dict(ton="ma_eisen", art="blech", f=(12, 13), glut=.8, gesims="messing", dach={"ma_blech": 1}, zeug={"ma_ventil": 2, "ma_rohr": 3, "ma_kessel": 2, "luefter": 2, "ma_esse": 2}),
    "ma_messing": dict(ton="ma_eisen", art="blech", f=(12, 14), glut=.92, gesims="messing", dach={"ma_kupfer": 1}, zeug={"ma_rad": 3, "ma_oberlicht": 2})})
SIMS = dict(creme=CREME, eisen=EISEN, messing=MESSING)


# ---------------------------------------------------------------- Fassade
def _scheibe(d, x, y, w, h, hell, k, r, bogen=True):
    """Fabrikfenster mit Sprossen; x, y = linke obere Ecke der Scheibe"""
    st = CREME[min(4, 1 + k)]; d.rectangle([x - 2, y - 1, x + w + 1, y + h], fill=st)
    if bogen: d.pieslice([x - 2, y - 5, x + w + 1, y + 6], 180, 360, fill=st); d.pieslice([x, y - 3, x + w - 1, y + 6], 180, 360, fill=EISEN[3])
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=EISEN[3]); G = GLUT if hell else GLAS; t = 1 if hell else 1 + (r > .5)
    for i in range(2):
        for j in range(3):
            a, b = x + (w * i) // 2 + (i > 0), y + (h * j) // 3 + (j > 0); e, f = x + (w * (i + 1)) // 2 - 1, y + (h * (j + 1)) // 3 - 1; q = t + (1 if j == 0 else 0) - (1 if hell and j == 1 else 0)
            if e >= a and f >= b: d.rectangle([a, b, e, f], fill=G[max(0, min(4, q))])
    if bogen: d.line([(x + 1, y - 1), (x + w - 2, y - 1)], fill=G[2])
    if not hell: d.line([(x + 1, y + h - 4), (x + 4, y + h - 7)], fill=GLAS[0])
    d.line([(x - 3, y + h + 1), (x + w + 2, y + h + 1)], fill=CREME[k]); d.line([(x - 3, y + h + 2), (x + w + 2, y + h + 2)], fill=INK)


def _lampe(d, x, y):
    d.line([(x, y - 3), (x, y - 1)], fill=INK); d.rectangle([x - 2, y, x + 2, y + 5], fill=GLUT[1], outline=INK); d.point((x, y + 2), fill=GLUT[0]); d.line([(x - 3, y - 1), (x + 3, y - 1)], fill=MESSING[2])


def _handrad(d, x, y, r=5, c=ROT):
    d.ellipse([x - r, y - r, x + r, y + r], fill=c[2], outline=INK); d.ellipse([x - r + 2, y - r + 2, x + r - 2, y + r - 2], outline=c[0]); d.line([(x - r + 1, y), (x + r - 1, y)], fill=c[0]); d.line([(x, y - r + 1), (x, y + r - 1)], fill=c[0]); d.point((x, y), fill=MESSING[0])


def _manometer(d, x, y, r=4):
    d.ellipse([x - r, y - r, x + r, y + r], fill=MESSING[2], outline=INK); d.ellipse([x - r + 1, y - r + 1, x + r - 1, y + r - 1], fill=CREME[0], outline=MESSING[3]); d.line([(x, y), (x + r - 2, y - r + 2)], fill=ROT[1])


def _rohr(d, p, q, b=5, c=KUPFER):
    """gerades Rohr, waagerecht oder senkrecht, mit Glanzkante"""
    (x0, y0), (x1, y1) = p, q; s = x0 == x1
    if s: d.rectangle([x0 - b // 2 - 1, min(y0, y1), x0 + b // 2 + 1, max(y0, y1)], fill=INK); d.rectangle([x0 - b // 2, min(y0, y1), x0 + b // 2, max(y0, y1)], fill=c[2]); d.line([(x0 - b // 2 + 1, y0), (x0 - b // 2 + 1, y1)], fill=c[0]); d.line([(x0 + b // 2, y0), (x0 + b // 2, y1)], fill=c[3])
    else: d.rectangle([min(x0, x1), y0 - b // 2 - 1, max(x0, x1), y0 + b // 2 + 1], fill=INK); d.rectangle([min(x0, x1), y0 - b // 2, max(x0, x1), y0 + b // 2], fill=c[2]); d.line([(x0, y0 - b // 2 + 1), (x1, y0 - b // 2 + 1)], fill=c[0]); d.line([(x0, y0 + b // 2), (x1, y0 + b // 2)], fill=c[3])


def _muffe(d, x, y, b=5, c=KUPFER, senk=True):
    e = b // 2 + 2
    if senk: d.rectangle([x - e, y - 2, x + e, y + 1], fill=c[1], outline=INK)
    else: d.rectangle([x - 2, y - e, x + 1, y + e], fill=c[1], outline=INK)


def zeichen(d, x, y, art, c=MESSING):
    """kleines Bildzeichen (10 x 10 um die Mitte): zahnrad, hammer, krug, brot, flamme, tasse, tropfen, frage, stern, ampel, burger"""
    if art == "zahnrad":
        for i in range(8): w = math.pi * i / 4; d.line([(x, y), (x + round(5 * math.cos(w)), y + round(5 * math.sin(w)))], fill=c[0], width=2)
        d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=c[0]); d.ellipse([x - 1, y - 1, x + 1, y + 1], fill=INK)
    elif art == "hammer": d.line([(x - 3, y + 4), (x + 2, y - 2)], fill=HOLZ[0], width=2); d.rectangle([x - 2, y - 5, x + 5, y - 2], fill=STAHL[0])
    elif art == "krug": d.rectangle([x - 4, y - 3, x + 2, y + 4], fill=GLUT[1]); d.rectangle([x - 4, y - 5, x + 2, y - 3], fill=(255, 255, 255)); d.rectangle([x + 2, y - 2, x + 4, y + 2], outline=c[0])
    elif art == "brot": d.ellipse([x - 6, y - 3, x + 6, y + 3], fill=CREME[2]); d.line([(x - 3, y - 2), (x - 2, y + 1)], fill=CREME[4]); d.line([(x + 1, y - 2), (x + 2, y + 1)], fill=CREME[4])
    elif art == "burger": d.pieslice([x - 6, y - 6, x + 6, y + 4], 180, 360, fill=GLUT[2]); d.line([(x - 6, y), (x + 6, y)], fill=(108, 160, 70), width=1); d.rectangle([x - 6, y + 1, x + 6, y + 2], fill=HOLZ[3]); d.rectangle([x - 5, y + 3, x + 5, y + 5], fill=GLUT[2])
    elif art == "flamme": d.polygon([(x, y - 6), (x + 4, y + 1), (x + 2, y + 5), (x - 3, y + 5), (x - 4, y)], fill=GLUT[3]); d.polygon([(x, y - 1), (x + 2, y + 3), (x - 2, y + 4)], fill=GLUT[0])
    elif art == "tasse": d.rectangle([x - 5, y - 2, x + 2, y + 4], fill=CREME[0]); d.arc([x + 1, y - 2, x + 5, y + 3], 270, 90, fill=CREME[0]); d.line([(x - 3, y - 5), (x - 2, y - 4)], fill=CREME[0]); d.line([(x, y - 6), (x + 1, y - 4)], fill=CREME[0])
    elif art == "frage": d.arc([x - 3, y - 5, x + 3, y + 1], 180, 90, fill=CREME[0], width=2); d.line([(x, y), (x, y + 2)], fill=CREME[0], width=2); d.rectangle([x, y + 4, x + 1, y + 5], fill=CREME[0])
    elif art == "stern": d.polygon([(x + (6 if i % 2 == 0 else 2.6) * math.sin(math.pi * i / 5), y - (6 if i % 2 == 0 else 2.6) * math.cos(math.pi * i / 5)) for i in range(10)], fill=c[0])
    elif art == "wc":
        for q, f in ((-3, (150, 200, 230)), (3, (240, 170, 160))): d.ellipse([x + q - 1, y - 5, x + q + 1, y - 3], fill=f); d.rectangle([x + q - 1, y - 2, x + q + 1, y + 1], fill=f); d.line([(x + q - 1, y + 2), (x + q - 1, y + 5)], fill=f); d.line([(x + q + 1, y + 2), (x + q + 1, y + 5)], fill=f)


def _emaille(d, x, y, r):
    f = ((38, 62, 92), (30, 78, 66), (120, 36, 28), (188, 146, 60))[int(r * 4) % 4]; d.rectangle([x - 8, y - 8, x + 8, y + 8], fill=f, outline=INK); d.rectangle([x - 7, y - 7, x + 7, y + 7], outline=CREME[1]); zeichen(d, x, y, ("zahnrad", "hammer", "flamme", "krug", "stern")[int(r * 97) % 5])


def _werktor(d, x, y, b, r, k):
    """Werkstor, b breit: Eisenrahmen, Flügel halb offen, dahinter Glut"""
    a, e, h = x - b // 2, x + b // 2, 25; d.rectangle([a - 3, y - h - 2, e + 3, y], fill=CREME[min(4, 2 + k)], outline=INK); d.pieslice([a - 3, y - h - 9, e + 3, y - h + 7], 180, 360, fill=CREME[min(4, 2 + k)], outline=INK)
    d.pieslice([a, y - h - 6, e, y - h + 6], 180, 360, fill=GLUT[2]); d.rectangle([a, y - h, e, y], fill=KOHLE[2]); d.line([(a, y - h), (e, y - h)], fill=EISEN[4])
    for q in range(a + 4, e, 6): d.line([(x, y - h), (q, y - h - 5)], fill=EISEN[3])
    f = (PATINA, HOLZ, EISEN, ROT)[int(r * 4) % 4]; m = b // 2 if r < .55 else b // 3
    if r >= .55: d.rectangle([a + m, y - h + 2, e - m, y], fill=GLUT[3]); d.rectangle([a + m + 1, y - h + 5, e - m - 1, y - 2], fill=GLUT[2]); d.rectangle([a + m + 2, y - 12, e - m - 2, y - 3], fill=GLUT[1])
    for q0, q1 in ((a, a + m - 1), (e - m + 1, e)):
        d.rectangle([q0, y - h + 1, q1, y - 1], fill=f[2], outline=INK); d.line([(q0 + 1, y - h + 2), (q0 + 1, y - 2)], fill=f[0]); d.line([(q0 + 1, y - 8), (q1 - 1, y - 8)], fill=f[3]); d.line([(q0 + 1, y - 18), (q1 - 1, y - 18)], fill=f[3]); d.line([(q0 + 1, y - 9), (q1 - 1, y - 17)], fill=f[1])
    d.line([(a - 5, y), (e + 5, y)], fill=STAHL[1])


def _haustuer(d, x, y, r, k):
    f = (ROT, PATINA, HOLZ, MESSING)[int(r * 4) % 4]; d.rectangle([x - 8, y - 23, x + 8, y], fill=CREME[min(4, 1 + k)], outline=INK); d.rectangle([x - 6, y - 21, x + 6, y - 16], fill=GLUT[1], outline=INK); d.line([(x, y - 21), (x, y - 16)], fill=INK)
    d.rectangle([x - 6, y - 15, x + 6, y], fill=f[2], outline=INK); d.line([(x - 5, y - 14), (x - 5, y - 1)], fill=f[0]); d.rectangle([x - 3, y - 12, x + 3, y - 8], outline=f[3]); d.rectangle([x - 3, y - 6, x + 3, y - 2], outline=f[3]); d.point((x + 4, y - 7), fill=MESSING[0]); d.rectangle([x - 10, y - 1, x + 10, y], fill=STAHL[1])
    d.polygon([(x - 13, y - 23), (x + 13, y - 23), (x + 10, y - 28), (x - 10, y - 28)], fill=EISEN[2], outline=INK); d.line([(x - 10, y - 27), (x + 10, y - 27)], fill=EISEN[0])


def _rohrwerk(d, x, y, b, r, H):
    """Rohre mit Handrad und Druckmesser vor der Wand"""
    a, e = x - b // 2 + 4, x + b // 2 - 4; o = max(3, y - 30 - int(r * 8)); c = KUPFER if r < .7 else MESSING
    for i, q in enumerate(range(a, e, 11)):
        _rohr(d, (q, o + 4 * i), (q, y - 1), 5, c if i % 2 == 0 else PATINA); _muffe(d, q, y - 9, 5, c); _muffe(d, q, o + 10 + 4 * i, 5, c)
    _rohr(d, (a, y - 14), (e, y - 14), 5, c); _handrad(d, a + 6, y - 14, 5); _manometer(d, e - 5, y - 21)


def _auslage(d, x, y, b, r, k):
    """Werkstattfenster mit Ware und Markise aus Blech"""
    a, e = x - b // 2 + 3, x + b // 2 - 3; d.rectangle([a - 2, y - 22, e + 2, y - 4], fill=HOLZ[2], outline=INK); d.rectangle([a, y - 20, e, y - 7], fill=GLUT[1]); d.rectangle([a, y - 20, e, y - 17], fill=GLUT[2]); d.rectangle([a - 2, y - 6, e + 2, y - 1], fill=HOLZ[3], outline=INK)
    for i, q in enumerate(range(a + 6, e - 3, 11)):
        if (i + int(r * 9)) % 3 == 0: d.ellipse([q - 4, y - 15, q + 4, y - 7], fill=MESSING[2], outline=INK); d.ellipse([q - 1, y - 12, q + 1, y - 10], fill=INK)
        elif (i + int(r * 9)) % 3 == 1: d.rectangle([q - 3, y - 13, q + 3, y - 7], fill=KUPFER[2], outline=INK); d.line([(q, y - 16), (q, y - 13)], fill=INK)
        else: d.rectangle([q - 2, y - 15, q + 2, y - 7], fill=PATINA[1], outline=INK)
    f = (ROT[1], PATINA[2], MESSING[2])[int(r * 3) % 3]
    for i, q in enumerate(range(a - 4, e + 4, 6)): d.polygon([(q, y - 29), (min(q + 6, e + 4), y - 29), (min(q + 6, e + 4), y - 21), (q, y - 21)], fill=f if i % 2 == 0 else CREME[0])
    d.line([(a - 4, y - 30), (e + 4, y - 30)], fill=INK); d.line([(a - 4, y - 20), (e + 4, y - 20)], fill=INK)


def _nische(d, x, y, b, r):
    """was an der Wand lehnt: Fässer, Kisten, Kohle, Räder"""
    a = x - b // 2 + 5; i = 0
    while a < x + b // 2 - 7:
        q = int(N.hash2(a, i, int(r * 999)) * 5)
        if q == 0:
            d.rectangle([a, y - 13, a + 10, y - 1], fill=HOLZ[1], outline=INK); d.line([(a + 1, y - 10), (a + 9, y - 10)], fill=EISEN[2]); d.line([(a + 1, y - 4), (a + 9, y - 4)], fill=EISEN[2]); d.line([(a + 2, y - 12), (a + 2, y - 2)], fill=HOLZ[0]); a += 13
        elif q == 1: d.rectangle([a, y - 12, a + 13, y - 1], fill=HOLZ[1], outline=INK); d.line([(a + 1, y - 11), (a + 12, y - 2)], fill=HOLZ[3]); d.rectangle([a + 1, y - 11, a + 12, y - 10], fill=HOLZ[0]); a += 16
        elif q == 2:
            d.polygon([(a - 2, y), (a + 4, y - 7), (a + 10, y - 9), (a + 16, y - 5), (a + 19, y)], fill=KOHLE[2], outline=KOHLE[4])
            for j in range(9): u, v = a + 2 + (j * 7) % 14, y - 1 - (j * 5) % 6; d.point((u, v), fill=KOHLE[0])
            a += 21
        elif q == 3: d.ellipse([a, y - 16, a + 15, y - 1], fill=MESSING[2], outline=INK); d.ellipse([a + 3, y - 13, a + 12, y - 4], fill=MESSING[3]); d.ellipse([a + 6, y - 10, a + 9, y - 7], fill=MESSING[0]); a += 18
        else: _emaille(d, a + 8, y - 16, float(N.hash2(a, 7, i))); a += 19
        i += 1


def fassade(W, H, st, k, seed, tueren=(), schild=None):
    """wie k_bau.fassade, für die Stile ma_*: Sockel, Lisenen, Zahnschnitt, Bogenfenster, Erdgeschoss mit Werkstoren, Rohren, Auslagen, Schildern; Ruß unter der Traufe"""
    p = KU._ton(st); a = KU.mauer(W, H, st, k, seed); im = Image.fromarray(a); d = ImageDraw.Draw(im); fen, glut = [], []; h = lambda *q: float(N.hash2(q[0], q[1] if len(q) > 1 else 0, seed + 51))
    og = KU.OG; n = max(1, 1 + int((H - KU.AT - KU.EG + 6) // og)); fw, fh = st["f"]; y = H - 1; feld = 21; nb = max(1, int((W - 8) // feld)); bw = (W - 8) / nb; je = 3 if nb > 4 else 2; mx = lambda i: int(4 + bw * (i + .5))
    sims = SIMS[st["gesims"]]; gross = W >= 44
    if H >= 52:                                                                   # Geschossbänder: Rollschicht mit Schatten
        for g in range(1, n):
            z = y - KU.EG - (g - 1) * og
            if z > 8: d.rectangle([0, z - 2, W - 1, z], fill=p[max(0, k - 1)]); [d.line([(q, z - 2), (q, z)], fill=p[min(4, k + 1)]) for q in range(0, W, 4)]; d.line([(0, z + 1), (W - 1, z + 1)], fill=p[min(4, k + 2)])
    for g in range(1, n):                                                         # Obergeschosse
        boden = y - KU.EG - (g - 1) * og; yo = boden - og + 7
        if yo < 11: continue
        for i in range(nb):
            r = h(i, g); x = mx(i) - fw // 2
            if x < 3 or x + fw > W - 3: continue
            if r < .05: d.rectangle([x, yo, x + fw - 1, yo + fh - 1], fill=p[min(4, k + 1)], outline=p[min(4, k + 2)]); continue                    # zugemauert
            hell = h(i, g + 40) < st["glut"]; _scheibe(d, x, yo, fw, fh, hell, k, r); fen.append((mx(i), yo + fh // 2))
            if hell: glut.append((mx(i), yo + fh // 2))
        if n > 2 and g < n - 1:
            for i in range(je, nb, je * 2): q = int(4 + bw * i); d.line([(q - 3, boden - og + 1), (q + 3, boden - og + 7)], fill=EISEN[4]); d.line([(q + 3, boden - og + 1), (q - 3, boden - og + 7)], fill=EISEN[4])        # Maueranker
    if gross:                                                                     # Erdgeschoss: je drei Achsen ein Feld
        for f in range(0, nb, je):
            m = min(je, nb - f); b = int(bw * m); x = int(4 + bw * (f + m / 2)); r, s = h(f, 71), h(f, 72)
            if any(abs(x - t) < b / 2 + 22 for t in tueren): continue
            if b < 34: art = "fenster" if r < .6 else "tuer"
            else: art = ("tor", "tor", "fenster", "fenster", "rohr", "rohr", "auslage", "nische", "tuer", "nische")[int(r * 10)]
            if art == "tor": _werktor(d, x, y, min(38, b - 14), s, k); _emaille(d, x + min(38, b - 14) // 2 + 14, y - 15, h(f, 73)) if b > 66 else None; fen.append((x, y - 12))
            elif art == "tuer": _haustuer(d, x, y, s, k); fen.append((x, y - 18)); [(_scheibe(d, x + q - 5, y - 21, 9, 13, s > .3, k, s), fen.append((x + q, y - 14))) for q in (-21, 21) if b > 58]
            elif art == "rohr": _rohrwerk(d, x, y, b - 8, s, H)
            elif art == "auslage": _auslage(d, x, y, b - 12, s, k); fen.append((x, y - 13))
            elif art == "nische": _nische(d, x, y, b - 6, s)
            else:
                for i in range(f, f + m):
                    hell = h(i, 74) < st["glut"]; _scheibe(d, mx(i) - 6, y - 23, 12, 15, hell, k, h(i, 75)); fen.append((mx(i), y - 15))
                    if hell: glut.append((mx(i), y - 15))
    for i in range(0, nb + 1, je):                                                # Lisenen, an jeder zweiten ein Fallrohr oder eine Lampe
        x = min(W - 5, max(0, int(4 + bw * i) - 2))
        if any(abs(x - t) < 20 for t in tueren): continue
        d.rectangle([x, 5, x + 4, y], fill=p[k]); d.line([(x, 5), (x, y)], fill=p[max(0, k - 1)]); d.line([(x + 5, 6), (x + 5, y)], fill=p[min(4, k + 2)])
        for z in range(9, H, 8): d.line([(x, z), (x + 4, z)], fill=p[min(4, k + 1)])
        r = h(i, 81)
        if r < .34 and 6 < x < W - 12:
            c = KUPFER if r < .2 else EISEN; _rohr(d, (x + 9, 4), (x + 9, y - 2), 3, c); [_muffe(d, x + 9, z, 3, c) for z in range(16, H - 4, 22)]
        elif r > .62 and H > 30: _lampe(d, x + 2, y - 27); fen.append((x + 2, y - 24))
    d.rectangle([0, y - 3, W - 1, y], fill=EISEN[2] if st["art"] == "blech" else p[min(4, k + 2)]); d.line([(0, y - 4), (W - 1, y - 4)], fill=p[min(3, k + 1)]) if not gross else None
    if gross:                                                                     # der Sockel läuft nur zwischen den Öffnungen: Tore und Türen stehen davor
        a2 = np.asarray(im).copy(); vor = np.asarray(Image.fromarray(a2)); im = Image.fromarray(vor.copy()); d = ImageDraw.Draw(im)
    for t in tueren:                                                              # Haupteingang: Eisenvordach mit Glas, zwei Lampen, Schild mit Zeichen
        b = 30; d.rectangle([t - 22, y - 34, t + 22, y], fill=CREME[1 + min(2, k)], outline=INK); d.rectangle([t - 19, y - 31, t + 19, y], fill=p[2]); KU.tuer(d, t, y, st, breit=24, hoch=26)
        d.polygon([(t - 28, y - 34), (t + 28, y - 34), (t + 23, y - 42), (t - 23, y - 42)], fill=EISEN[2], outline=INK)
        for q in range(-20, 21, 8): d.line([(t + q, y - 41), (t + round(q * 1.2), y - 35)], fill=GLUT[2])
        if schild and H > 58: d.rectangle([t - 24, y - 56, t + 24, y - 44], fill=schild, outline=INK); d.rectangle([t - 22, y - 54, t + 22, y - 46], outline=MESSING[1]); zeichen(d, t, y - 50, st.get("zeichen", "zahnrad")); [d.line([(t + q - 6, y - 50), (t + q + 6, y - 50)], fill=MESSING[1]) for q in (-13, 13)]
        for q in (-26, 26): _lampe(d, t + q, y - 24); fen.append((t + q, y - 21))
    d.rectangle([0, 0, W - 1, 3], fill=sims[min(4, k + 1)]); d.line([(0, 0), (W - 1, 0)], fill=sims[k]); d.line([(0, 4), (W - 1, 4)], fill=INK)
    for x in range(1 + seed % 3, W - 2, 6): d.rectangle([x, 5, x + 2, 7], fill=p[max(0, k - 1)] if st["art"] != "blech" else sims[2]); d.line([(x + 3, 5), (x + 3, 8)], fill=p[min(4, k + 2)])            # Zahnschnitt
    a = np.asarray(im).astype(np.float32); X, Y = np.meshgrid(np.arange(W), np.arange(H)); hell = (a[..., 0] > 236) & (a[..., 1] > 150)                                                                   # Ruß läuft von der Traufe und der Fensterbank herab, Fenster bleiben hell
    v = N.value(X, Y * 0 + 3, 9, seed + 5) * .62 + N.value(X, Y, 5, seed + 6) * .38; f = np.clip((v - .52) * 2.4, 0, .5) * np.clip(1.15 - Y / max(30, H * .8), 0, 1) + (N.hash2(X // 2, Y // 2, seed + 8) < .02) * .22; f = np.round(f * 5) / 5; f[hell] = 0
    a = a * (1 - f[..., None]) + np.array((30, 24, 24), np.float32) * f[..., None]
    if h(5, 5) < .09 and st["art"] == "ziegel":                                   # Efeu
        e = (N.value(X, Y * 0 + 1, 34, seed + 9) > .64) & (N.fbm(X, Y, 14, seed + 10) > .44) & ~hell; q = (N.hash2(X // 2, Y // 2, seed + 11) * 3).astype(int); a[e] = np.array(KW.HOF[0][1:4], np.float32)[q[e]]
    return np.clip(a, 0, 255).astype(np.uint8), fen, glut


# ---------------------------------------------------------------- Dach
def dach(rgb, m, U, V, hu, hv, art, w, seed, form=None, aussen=None):
    """wie k_bau.dach, für die Dächer ma_*"""
    if not m.any(): return
    L = np.array(DACH[art], np.uint8); laterne = art.endswith("_l"); kind = art[3:].replace("_l", ""); form = form or KU.FORM.get(art, "sattel")
    if aussen is None: aussen = KU._innenabstand(m)
    u, v, au = U[m], V[m], aussen[m]; iu, iv = np.floor(u).astype(np.int64) + 8192, np.floor(v).astype(np.int64) + 8192; a = np.abs(v); vx, vy, ux, uy = -math.sin(w), math.cos(w), math.cos(w), math.sin(w)
    licht = lambda x, y: -(x + y) / 1.4142; stufe = lambda l: np.where(l > .35, 0, np.where(l > -.35, 1, 2)); fl = N.fbm(iu, iv, 46, seed + 3); h1 = N.hash2(iu, iv, seed)
    if form == "shed": c = _shed(L, u, v, iu, iv, hu, hv, seed, fl, h1)
    elif form == "kessel": c = _kesseldach(L, u, v, iu, iv, hu, hv, seed, fl, w)
    elif form == "flach":
        i = 1 + (fl > .62) - (fl < .34); i[(iu % 48 == 0) | (iv % 48 == 0)] += 1; c = L[np.clip(i, 0, 4)]; c[au < 7] = L[0]; c[(au >= 6) & (au < 7.5)] = L[4]; c[(au >= 7.5) & (au < 13) & (u + v > 0)] = L[3]
    else:
        q = (np.abs(u) - (hu - hv)) if form == "walm" else np.full(len(u), -1e6); gi = q > a; lang = np.where(gi, iv, iu); hang = np.where(gi, hu - np.abs(u), a); hg = np.floor(hang).astype(np.int64)
        i = np.where(gi, stufe(np.where(u >= 0, licht(ux, uy), -licht(ux, uy))), stufe(np.where(v >= 0, licht(vx, vy), -licht(vx, vy))))
        if kind == "ziegel":
            r = hg // 8; e = lang + (r % 2) * 6; i = i + (N.hash2(e // 12, r + 64 * (v > 0), seed + 1) < .22) - (N.hash2(e // 12, r + 64 * (v > 0), seed + 2) < .13); i[hg % 8 == 7] += 1; i[(e % 12 == 0) & (hg % 8 > 1)] += 1; falz = 28
        else: i = i + (N.hash2(lang // 28, hg // 46, seed + 1) < .2) - (N.hash2(lang // 28, hg // 46, seed + 2) < .2); i[hg % 46 == 45] += 1; falz = 28 if kind != "kupfer" else 20
        i = i + (fl > .64) - (fl < .27); i[lang % falz == 2] -= 1; c = L[np.clip(i, 0, 4)]; c[lang % falz < 2] = L[4]
        if kind == "blech":                                                       # Rost an den Falzen und zur Traufe hin
            ro = (N.fbm(iu, iv, 30, seed + 6) + (N.hash2(iu // 2, iv // 2, seed + 7) - .5) * .06 > .665) & (lang % falz > 1); c[ro] = np.array(_l("9C7256", "7E563E", "5E3E2E"), np.uint8)[np.clip(i[ro], 0, 2)]
        if kind == "kupfer": ro = N.fbm(iu, iv // 3, 22, seed + 6) > .66; c[ro & (lang % falz > 1)] = np.array(DACH["ma_patina"], np.uint8)[np.clip(i, 0, 4)][ro & (lang % falz > 1)]
        if kind == "patina": ro = (N.fbm(iu, iv, 30, seed + 6) > .735) & (lang % falz > 1); c[ro] = np.array(DACH["ma_kupfer"], np.uint8)[np.clip(i + 1, 0, 4)][ro]
        F = np.array(FIRST, np.uint8); s = ~gi & (v > -4) & (v < 3); c[s] = F[1]; c[s & (v < -1.5)] = F[0]; c[~gi & (v >= 3) & (v < 4.2)] = F[4]; c[~gi & (v >= 4.2) & (v < 9)] = L[np.clip(i[~gi & (v >= 4.2) & (v < 9)] + 1, 0, 4)]; c[s & (iu % 40 < 2)] = F[3]       # Firstbalken
        if form == "walm": g = (np.abs(q - a) < 1.6) & (np.abs(u) > hu - hv); c[g] = F[1]
        if laterne: _laterne(c, u, v, iu, hu, hv, kind)
        c[(au > 1.1) & (au <= 3.2)] = KUPFER[2] if kind != "blech" else STAHL[1]; c[(au > 3.2) & (au <= 4.4)] = L[4]
    c[au <= 1.1] = INK; rgb[m] = c


def _laterne(c, u, v, iu, hu, hv, kind):
    """Firstlaterne: aufgesetztes Oberlicht längs über dem First, zu beiden Seiten glühende Scheiben"""
    lu, b = hu * .62, min(17, hv * .3); da = np.abs(u) < lu
    sch = (np.abs(u - 5) < lu + 2) & (np.abs(v - 5) < b + 3); c[sch] = (c[sch] * .55).astype(np.uint8)
    s = da & (np.abs(v) < b + 1); c[s] = INK; s = da & (np.abs(v) < b) & (np.abs(u) < lu - 1.5); c[s] = np.array(GLUT[2]); c[s & (v > 0)] = np.array(GLUT[1]); c[s & (iu % 24 // 8 == 1)] = np.array(GLUT[1]); c[s & (iu % 8 < 1)] = np.array(EISEN[3])
    t = s & (np.abs(v) < b * .52); c[t] = np.array(STAHL[2]); c[t & (v < 0)] = np.array(STAHL[0]); c[t & (np.abs(v) < 1.5)] = np.array(FIRST[1]); c[t & (iu % 24 < 1)] = np.array(STAHL[4]); c[s & (np.abs(np.abs(v) - b * .52) < 1)] = INK


SHED = 140


def _shed(L, u, v, iu, iv, hu, hv, seed, fl, h1):
    """Sheddach: je Zahn oben das Glasband (glüht), Rinne im Schatten, dann der flache Rücken aus Blech"""
    q = np.floor(v + hv).astype(np.int64); r, t = q // SHED, q % SHED; i = 1 + (t > 112) - (t < 66) + (fl > .62) - (fl < .32) + (N.hash2(iu // 35, r, seed + 1) < .2); i[iu % 70 < 2] = 4; i[iu % 70 == 2] -= 1; i[(iu % 70 != 0) & (iu % 35 == 0)] += 1; i[(t - 58) % 27 == 0] += 1; c = L[np.clip(i, 0, 4)]
    ro = (N.fbm(iu, iv, 28, seed + 6) + (N.hash2(iu // 2, iv // 2, seed + 7) - .5) * .06 > .705) & (t > 60); c[ro] = np.array(_l("8C6A54", "745040", "58392C"), np.uint8)[np.clip(i[ro], 0, 2)]; ni = (iu % 14 == 7) & (t % 27 == 8) & (t > 60); c[ni] = L[3]
    g = (t >= 3) & (t < 42); sch = N.hash2(iu // 14, r * 4 + (t - 3) // 13, seed + 5); G = np.array(GLUT, np.uint8); j = np.where(sch < .12, 0, np.where(sch < .62, 1, np.where(sch < .93, 2, 3))); c[g] = G[j[g]]                                                                       # Scheiben, jede mit eigener Glut
    tot = g & (sch > .955); c[tot] = np.array(GLAS[2]); c[g & ((iu + t) % 14 < 2) & (sch < .5)] = G[0]; c[g & (iu % 14 == 0)] = np.array((96, 58, 34)); c[g & ((t - 3) % 13 == 12)] = np.array((96, 58, 34)); c[g & (iu % 70 < 2)] = np.array(EISEN[3])
    c[(t < 3)] = np.array(FIRST[1]); c[t == 0] = np.array(FIRST[0]); c[t == 3] = INK; c[(t >= 42) & (t < 58)] = np.array(KOHLE[2]); c[(t >= 42) & (t < 44)] = np.array(STAHL[1]); c[(t >= 50) & (t < 58) & ((iu + t) % 2 == 0)] = np.array(L[4])                                                  # Rinne
    st = (r % 2 == 1) & (t >= 96) & (t < 108); c[st] = np.array(STAHL[3]); c[st & (iu % 6 < 4)] = np.array(STAHL[1]); c[(r % 2 == 1) & ((t == 95) | (t == 108))] = INK                                                                   # Laufsteg auf jedem zweiten Zahn
    return c


def _kesseldach(L, u, v, iu, iv, hu, hv, seed, fl, w):
    """liegender Kessel: Zylinder längs des Firsts, genietete Schüsse, Kupferbänder, gewölbte Böden"""
    e = np.maximum(0, np.abs(u) - (hu - hv * .45)) / (hv * .45); y = v / hv / np.sqrt(np.maximum(.02, 1 - e * e * .72)); s = -(y * (math.cos(w) + -math.sin(w)) / 1.42) - .16 * e * np.sign(u); g = (.62 - s) * 2.7 + ((iu + iv) % 2) * .5 + (fl > .66) * .6 - (fl < .28) * .5; i = np.clip(np.floor(g), 0, 4).astype(np.int64)
    c = L[np.clip(i, 0, 4)]; ro = N.fbm(iu, iv // 2, 26, seed + 6) > .72; K = np.array(KUPFER, np.uint8); c[ro] = K[np.clip(i, 0, 4)][ro]; b = iu % 84 < 9; c[b] = np.array(MESSING, np.uint8)[np.clip(i, 0, 4)][b]; c[(iu % 84 == 0) | (iu % 84 == 9)] = INK
    n = ((iu % 84 == 13) | (iu % 84 == 80)) & (iv % 9 < 2); c[n] = L[0]; n = ((iu % 84 == 14) | (iu % 84 == 81)) & (iv % 9 < 2); c[n] = L[4]; k = np.abs(y) > 1; c[k] = np.array(EISEN, np.uint8)[np.where((iu + iv) % 8 < 2, 1, np.where((iu - iv) % 8 < 2, 1, 3))][k]; k = (np.abs(y) > 1) & (np.abs(y) < 1.05); c[k] = INK; return c


# ---------------------------------------------------------------- Runde Körper
def zylinder(im, cx, oben, unten, r0, r1, col, ziegel=False, baender=0, seed=0):
    """stehender Zylinder oder Kegelstumpf in das Bild im (RGBA): r0 oben, r1 unten, Licht von links; unten gerundet"""
    a = np.asarray(im).copy(); h, w = a.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; t = np.clip((Y - oben) / max(1, unten - oben), 0, 1); r = r0 + (r1 - r0) * t; q = (X - cx) / r; bo = np.sqrt(np.clip(1 - q * q, 0, 1)) * r * .4
    m = (np.abs(q) <= 1) & (Y >= oben) & (Y <= unten + bo); i = np.where(q < -.62, 1, np.where(q < -.2, 0, np.where(q < .3, 1, np.where(q < .7, 2, 3)))); z = np.floor(Y - bo).astype(np.int64)
    if ziegel: e = np.floor(np.arcsin(np.clip(q, -1, 1)) * r / 4).astype(np.int64) + (z // 4 % 2) * 1; i = i + (N.hash2(e // 2, z // 4, seed) < .2) - (N.hash2(e // 2, z // 4, seed + 1) < .12); i[(z % 4 == 0)] += 1
    if baender: b = (z % baender < 4); i[b] = 3; i[z % baender == 0] = 1; i[z % baender == 4] = 4
    a[m, :3] = np.array(col, np.uint8)[np.clip(i, 0, 4)][m]; a[m, 3] = 255; k = np.zeros_like(m); k[1:-1, 1:-1] = m[1:-1, 1:-1] & ~(m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:]); a[k, :3] = INK; im.paste(Image.fromarray(a))


def schatten(d, pts): d.polygon(pts, fill=(18, 16, 22, 96))


def esse(im, d, x, y, r=8, h=26, seed=0, baender=0, lang=None):
    """Schornstein: Backsteinschaft, Eisenbänder, Kranz, rußige Öffnung; Fuß bei (x, y)"""
    L = h if lang is None else lang; sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); schatten(ImageDraw.Draw(sh), [(x - r * .4, y + r * .3), (x + r, y - r * .3), (x + r * .8 + L, y - r * .3 + L * .5), (x + r * .4 + L, y + r * .5 + L * .5), (x - r * .6 + L, y + r * .7 + L * .5)]); im.alpha_composite(sh)
    zylinder(im, x, y - h, y, r * .8, r, ZIEGEL, True, baender, seed); d = ImageDraw.Draw(im); R = r * .8 + 3; o = y - h
    d.rectangle([x - R, o - 1, x + R, o + 5], fill=CREME[2], outline=INK); d.ellipse([x - R, o - R * .5 - 2, x + R, o + R * .5], fill=ZIEGEL[0], outline=INK); d.ellipse([x - R + 3, o - R * .5 + 0, x + R - 3, o + R * .5 - 3], fill=KOHLE[4], outline=KOHLE[2]); d.arc([x - R + 3, o - R * .5, x + R - 3, o + R * .5 - 3], 20, 160, fill=GLUT[4])


def rad(d, x, y, R, col=MESSING, zaehne=None, speichen=6, schattig=True, w0=0.0, zahn=None):
    """Zahnrad von oben: Zähne, Kranz mit Lochkreis, Speichen, Nabe"""
    z = zaehne or max(9, int(R * .75)); zh = zahn or max(3, R * .13); P = []
    for i in range(z):
        for f, r in ((-.27, R - zh), (-.17, R), (.17, R), (.27, R - zh)): w = w0 + 2 * math.pi * (i + f) / z; P.append((x + r * math.cos(w), y + r * math.sin(w)))
    s = max(2, int(R * .07))
    if schattig: d.polygon([(a + s + 1, b + s + 1) for a, b in P], fill=(18, 16, 22, 120) if d.mode == "RGBA" else (30, 26, 28))
    d.polygon(P, fill=col[2], outline=INK); r = R - zh; d.ellipse([x - r + 1, y - r + 1, x + r - 1, y + r - 1], fill=col[1], outline=col[3]); d.arc([x - r + 2, y - r + 2, x + r - 2, y + r - 2], 170, 285, fill=col[0], width=max(1, int(R * .05))); d.arc([x - r + 2, y - r + 2, x + r - 2, y + r - 2], 350, 105, fill=col[3], width=max(1, int(R * .04)))
    ri = r * .76; d.ellipse([x - ri, y - ri, x + ri, y + ri], fill=col[4] if R > 26 else col[3], outline=INK)
    for i in range(speichen):
        w = w0 + 2 * math.pi * i / speichen; c, q = math.cos(w), math.sin(w); b = max(1.5, R * .075); e = b * .7; g = [(x - q * b * 1.5, y + c * b * 1.5), (x + ri * c - q * e, y + ri * q + c * e), (x + ri * c + q * e, y + ri * q - c * e), (x + q * b * 1.5, y - c * b * 1.5)]; d.polygon(g, fill=col[2] if q + c > 0 else col[1], outline=INK if R > 22 else None)
    if R > 40:
        for i in range(z // 2): w = w0 + 4 * math.pi * (i + .5) / z; a, b = x + r * .88 * math.cos(w), y + r * .88 * math.sin(w); d.ellipse([a - 2, b - 2, a + 2, b + 2], fill=col[3], outline=col[4])
    n = R * .24; d.ellipse([x - n, y - n, x + n, y + n], fill=col[2], outline=INK); d.arc([x - n + 1, y - n + 1, x + n - 1, y + n - 1], 170, 290, fill=col[0], width=max(1, int(R * .04))); n = R * .11; d.ellipse([x - n, y - n, x + n, y + n], fill=EISEN[3], outline=INK)


# ---------------------------------------------------------------- Dachsachen: fn(im, d, x, y, seed) wie in k_bau
def z_esse(im, d, x, y, s): esse(im, d, x, y, 7 + s % 3, 22 + s % 11, s)
def z_schlot(im, d, x, y, s): esse(im, d, x, y, 15, 58, s, 18, 44)
def z_rad(im, d, x, y, s): R = 15 + s % 9; rad(d, x, y - 4, R, (MESSING, KUPFER, MESSING, EISEN)[s % 4], w0=s * .3)


def z_rohr(im, d, x, y, s):
    c = KUPFER if s % 3 else PATINA; a = 20 + s % 12
    for q, w in ((-a, 0), (a, 0)): d.ellipse([x + q - 6, y - 5, x + q + 6, y + 5], fill=KOHLE[2], outline=INK)
    d.rectangle([x - a + 3, y - 1, x + a + 5, y + 6], fill=(18, 16, 22, 96)); _rohr(d, (x - a, y - 9), (x - a, y), 7, c); _rohr(d, (x + a, y - 9), (x + a, y), 7, c); _rohr(d, (x - a, y - 9), (x + a, y - 9), 7, c); _muffe(d, x - a // 2, y - 9, 7, c, False); _muffe(d, x + a // 2, y - 9, 7, c, False)
    for q in (-a, a): d.ellipse([x + q - 4, y - 13, x + q + 4, y - 5], fill=c[1], outline=INK)
    if s % 2: _handrad(d, x, y - 12, 5)


def z_kessel(im, d, x, y, s):
    c = (KUPFER, PATINA, EISEN)[s % 3]; d.rectangle([x - 20, y - 4, x + 32, y + 7], fill=(18, 16, 22, 96)); d.rectangle([x - 18, y - 3, x - 12, y + 3], fill=EISEN[3], outline=INK); d.rectangle([x + 12, y - 3, x + 18, y + 3], fill=EISEN[3], outline=INK); d.rounded_rectangle([x - 26, y - 22, x + 26, y], 9, fill=c[2], outline=INK)
    d.rounded_rectangle([x - 23, y - 20, x + 23, y - 14], 3, fill=c[1]); d.line([(x - 20, y - 18), (x + 18, y - 18)], fill=c[0]); d.line([(x - 21, y - 3), (x + 21, y - 3)], fill=c[3], width=2)
    for q in (-13, 13): d.rectangle([x + q - 2, y - 22, x + q + 1, y], fill=MESSING[2], outline=INK)
    _rohr(d, (x, y - 34), (x, y - 21), 5, c); d.ellipse([x - 5, y - 37, x + 5, y - 31], fill=c[1], outline=INK); _manometer(d, x + 20, y - 24, 4)


def z_wasserturm(im, d, x, y, s):
    d.polygon([(x + 2, y + 2), (x + 20, y - 10), (x + 46, y + 8), (x + 26, y + 18)], fill=(18, 16, 22, 96))
    for q in (-13, 13): d.line([(x + q, y - 22), (x + q * 1.2, y + 2)], fill=EISEN[3], width=3)
    d.line([(x - 14, y), (x + 13, y - 20)], fill=EISEN[2]); d.line([(x + 14, y), (x - 13, y - 20)], fill=EISEN[2]); zylinder(im, x, y - 48, y - 20, 17, 17, HOLZ, False, 0, s); d = ImageDraw.Draw(im)
    for q in range(-14, 16, 5): d.line([(x + q, y - 44), (x + q, y - 16)], fill=HOLZ[3])
    for z in (-40, -26): d.arc([x - 17, y + z - 6, x + 17, y + z + 8], 0, 180, fill=EISEN[4], width=2)
    d.polygon([(x - 20, y - 46), (x, y - 66), (x + 20, y - 46), (x + 12, y - 41), (x - 12, y - 41)], fill=PATINA[2], outline=INK); d.polygon([(x - 18, y - 46), (x, y - 64), (x - 3, y - 42), (x - 11, y - 42)], fill=PATINA[0]); d.line([(x, y - 66), (x, y - 72)], fill=INK, width=2)


def z_oberlicht(im, d, x, y, s):
    b = 11 + s % 6; d.rectangle([x - b + 5, y - 12, x + b + 5, y + 5], fill=(18, 16, 22, 96)); d.rectangle([x - b, y - 16, x + b, y], fill=CREME[1], outline=INK); d.rectangle([x - b + 2, y - 14, x + b - 2, y - 2], fill=GLUT[1 + s % 2]); d.rectangle([x - b + 2, y - 14, x + b - 2, y - 11], fill=GLUT[0]); d.line([(x, y - 14), (x, y - 2)], fill=CREME[3]); d.line([(x - b + 2, y - 8), (x + b - 2, y - 8)], fill=CREME[3])


def z_ventil(im, d, x, y, s):
    d.ellipse([x - 5, y - 3, x + 13, y + 7], fill=(18, 16, 22, 96)); d.ellipse([x - 8, y - 5, x + 8, y + 5], fill=EISEN[2], outline=INK); _rohr(d, (x, y - 20), (x, y), 7, MESSING); d.ellipse([x - 9, y - 25, x + 9, y - 17], fill=MESSING[1], outline=INK); d.ellipse([x - 5, y - 24, x + 5, y - 20], fill=EISEN[4]); _handrad(d, x + 8, y - 9, 5)


def z_luke(im, d, x, y, s):
    d.polygon([(x - 14, y - 18), (x + 14, y - 18), (x + 14, y), (x - 14, y)], fill=KOHLE[3], outline=INK); d.rectangle([x - 11, y - 15, x + 11, y - 3], fill=GLUT[4]); d.rectangle([x - 8, y - 12, x + 8, y - 5], fill=GLUT[2]); d.polygon([(x - 14, y - 18), (x + 14, y - 18), (x + 11, y - 28), (x - 11, y - 28)], fill=STAHL[1], outline=INK); d.line([(x - 8, y - 24), (x + 8, y - 24)], fill=STAHL[3])


def z_leiter(im, d, x, y, s):
    for q in (-4, 4): d.line([(x + q, y - 40), (x + q, y)], fill=EISEN[4], width=2)
    for z in range(3, 40, 5): d.line([(x - 4, y - z), (x + 4, y - z)], fill=EISEN[1])


def z_kran(im, d, x, y, s):
    d.polygon([(x - 6, y + 4), (x + 40, y + 12), (x + 40, y + 16), (x - 6, y + 8)], fill=(18, 16, 22, 96)); d.rectangle([x - 12, y - 18, x + 6, y], fill=ROT[2], outline=INK); d.rectangle([x - 10, y - 15, x - 2, y - 8], fill=GLUT[1], outline=INK); d.polygon([(x + 4, y - 12), (x + 44, y - 42), (x + 47, y - 38), (x + 8, y - 5)], fill=EISEN[2], outline=INK)
    for i in range(5): a = i / 5; d.line([(x + 5 + a * 40, y - 11 - a * 30), (x + 11 + a * 38, y - 9 - a * 30)], fill=EISEN[0])
    d.line([(x + 45, y - 39), (x + 45, y - 14)], fill=INK); d.arc([x + 42, y - 16, x + 48, y - 9], 0, 230, fill=INK, width=2)


KU.ZEUG.update(ma_esse=z_esse, ma_schlot=z_schlot, ma_rad=z_rad, ma_rohr=z_rohr, ma_kessel=z_kessel, ma_wasserturm=z_wasserturm, ma_oberlicht=z_oberlicht, ma_ventil=z_ventil, ma_luke=z_luke, ma_leiter=z_leiter, ma_kran=z_kran)
KU.MIN_FREI.update(ma_schlot=26, ma_rad=26, ma_rohr=36, ma_kessel=34, ma_wasserturm=30, ma_oberlicht=20, ma_luke=20, ma_kran=22)


# ---------------------------------------------------------------- Einhängen: nur Namen mit „ma_“ kommen hier an
if not getattr(KU, "_ma_eingehaengt", False):
    KU._ma_eingehaengt = True; _alt_fassade, _alt_dach = KU.fassade, KU.dach
    def _f(W, H, st, k, seed, tueren=(), schild=None): return (fassade if str(st.get("name", "")).startswith("ma_") else _alt_fassade)(W, H, st, k, seed, tueren, schild)
    def _d(rgb, m, U, V, hu, hv, art, w, seed, form=None, aussen=None): return (dach if art.startswith("ma_") else _alt_dach)(rgb, m, U, V, hu, hv, art, w, seed, form, aussen)
    KU.fassade, KU.dach = _f, _d


if __name__ == "__main__":                 # python tools/park/k_maschinen_bau.py datei.png: alle Stile und Dächer
    import sys
    base = Image.new("RGBA", (1800, 1240), (120, 104, 84, 255)); top = Image.new("RGBA", base.size, (0, 0, 0, 0)); L = []
    for i, (s, q) in enumerate((("ma_backstein", "ma_ziegel"), ("ma_klinker", "ma_blech"), ("ma_dunkel", "ma_ziegel_l"), ("ma_eisen", "ma_patina"), ("ma_messing", "ma_kupfer"), ("ma_backstein", "ma_patina_l"), ("ma_klinker", "ma_ziegel"), ("ma_dunkel", "ma_blech_l"))):
        L.append(dict(mitte=(190 + (i % 4) * 440, 190 + i // 4 * 370), lang=300, breit=250, winkel=(0, 24, 160, 90, 0, 40, 65, 8)[i], stil=s, dach=q, geschosse=2 + i % 3, seed=i * 7 + 3, tueren=[190 + (i % 4) * 440] if i in (0, 4) else [], schild=(110, 34, 26)))
    L.append(dict(polygon=[(20, 780), (900, 780), (900, 1220), (20, 1220)], stil="ma_backstein", dach="ma_shed", hoehe=110, seed=4, zeug=["ma_schlot", "ma_kran", "ma_wasserturm", "ma_kessel"], tueren=[460], schild=(110, 34, 26)))
    L.append(dict(polygon=[(960, 800), (1380, 800), (1380, 1160), (960, 1160)], stil="ma_eisen", dach="ma_kesseldach", hoehe=70, seed=5, zeug=False)); L.append(dict(polygon=[(1440, 800), (1780, 800), (1780, 1160), (1440, 1160)], stil="ma_messing", dach="ma_kupfer_l", hoehe=80, seed=6, zeug=list(KU.ZEUG)[-9:]))
    KU.bauten(base, top, L); Image.alpha_composite(base, top).convert("RGB").save(sys.argv[1]); print(sys.argv[1])
