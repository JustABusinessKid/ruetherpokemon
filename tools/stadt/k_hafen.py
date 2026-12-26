"""Zeichen-Bausteine „Boote und Hafen“ für die Stadtkarte (Ibiza-Stadt). Reine Zeichenfunktionen auf PIL-Bildern, ohne Wissen über die Lage der Stadt.

Aufruf:  python tools/stadt/k_hafen.py demo datei.png     Musterbogen mit allen Bausteinen und Varianten, beschriftet
         python tools/stadt/k_hafen.py szene datei.png    ein Stück Hafen (40 x 30 Felder) nur aus diesen Bausteinen
         python tools/stadt/k_hafen.py liste              Namen im KATALOG
         python tools/stadt/k_hafen.py pruefe             Selbstprüfung: jeder Baustein am Bildrand, ohne top, zweimal gleich

# ====================================================================================================================
# Schnittstelle
# ====================================================================================================================
# Maße: Pixel. 32 Pixel je Feld, 16 Pixel je Meter (FELD, M). base/top: zwei RGBA-Bilder gleicher Größe (top darf None sein).
# (x, y): Pixelposition im Bild. Alles wird an den Bildrändern sauber abgeschnitten; nichts außerhalb wird vorausgesetzt.
# Gleicher Aufruf, gleiches Bild (seed). Licht von links oben, Schatten fällt nach rechts unten auf base (abgedunkelt wie in
# tools/ibiza/render.shade; auf durchsichtigem Grund als halbdurchsichtiger Schattenton).
# lage: 'oben' | 'unten' | 'links' | 'rechts' = wohin der Bug (bei Stegen, Teppich, Gangway: die Laufrichtung) zeigt.
# dreh: Grad im Uhrzeigersinn zusätzlich (leicht gedreht: -6 … 6; jeder Wert geht, die Kanten bleiben Pixelkunst).
#
# boot(base, top, x, y, laenge_px=None, lage='unten', art='segel', seed=0, dreh=0.0, anker='mitte', **opt)
#     Ein Boot von oben. laenge_px: Länge über alles (None = Richtwert der Art). anker: welcher Punkt des Rumpfs auf (x, y)
#     liegt: 'mitte' | 'heck' | 'bug' (Heck am Kai: anker='heck'). Breite folgt aus der Länge (opt breite=Pixel überschreibt).
#     Ebenen: Rumpf, Deck, Aufbauten, Möbel, Fender -> base. Masten, Stagen, Bäume mit Persenning, Geräteträger, Sonnendächer,
#     Sonnensegel, Flaggen -> top. Grundfläche: laenge x breite, gehört ins Wasser, nicht begehbar (ein Boot ist fest).
#     opt für alle: breite, fender=False (ohne Fender); Yachten und Motorboote: rumpf='weiss'|'marine'|'anthrazit'|'creme'|
#     'gruen'|'silber'|'rot'|'holz'; Segler: persenning=(r, g, b); llaüt, Ausflugsboot, Lotse: farbe=(r, g, b), llaüt kabine=True|False;
#     Fähren: rampe=True (Heckrampe liegt auf dem Kai), farbe=((r, g, b), (r, g, b)); Kreuzfahrtbug: breite (Standard 512), farbe.
#     Arten (Richtlänge in Feldern, erlaubte Spanne):
#       super-klassik 20 (15–35)   drei Decks, Beiboot am Bug, Tisch achtern, Whirlpool und Liegen auf dem Sonnendeck
#       super-heli 28 (20–35)      dunkler Rumpf, Hubschrauberlandeplatz am Bug, Liegewiese und Liegen oben
#       super-pool 24 (18–35)      Becken und Liegen achtern, Whirlpool oben, Liegewiese am Bug
#       super-sport 15 (15–24)     flach und schmal, große dunkle Scheibe, Liegewiesen vorn und achtern
#       super-explorer 31 (22–35)  Aufbau vorn, langes Arbeitsdeck: Landeplatz, zwei Beiboote, Jetskis, Kran
#       segel 6 (4–10), segel-ketsch 10 (8–14, zwei Masten), segel-holz 7 (5–10, klassisch, Holzrumpf)
#       motor 6.5 (4–10; ab 5.5 Feldern mit Flybridge), motor-offen 3.5 (2.5–6, Außenborder)
#       katamaran 6.5 (5–9), schlauch 2 (1.5–4)
#       llaut 4 (2.5–6)            Fischerboot der Insel, bunt, mit Netz, Kisten, Lateinerrute
#       faehre-schnell 28 (20–40), faehre-alt 34 (25–45), ausflug 9 (6–12, das Boot vom Strand)
#       polizei 7 (5–10), lotse 6.5 (5–9)
#       kreuzfahrt-bug             laenge_px = sichtbare Länge ab der Bugspitze (Standard 1000), hinten gerade abgeschnitten:
#                                  gehört an den Kartenrand. anker ist hier ohne Angabe 'bug'.
#     Beispiel: boot(base, top, 640, 300, 640, 'unten', 'super-heli', seed=3, anker='heck')
#
# steg(base, top, x, y, laenge_px=480, lage='unten', art='schwimm', seed=0, dreh=0.0, **opt)
#     Steg ab der Wurzel (x, y) an der Kaikante in Richtung lage. art: 'schwimm' (Schwimmsteg, 1,25 Felder breit, mit Fingern,
#     Pfählen, Klampen, Versorgungssäulen, Zugangsrampe), 'holz' (Holzsteg auf Pfählen, 1,5 Felder), 'beton' (Mole, 2,5 Felder,
#     Kantsteine, Poller). opt: breite=Pixel, finger=Abstand der Finger in Pixeln (0 = keine), fingerlaenge=Pixel,
#     seiten='beide'|'links'|'rechts'|'keine' (links = in Laufrichtung links), kopf=True (verbreitertes Ende; bei 'beton' rund,
#     Platz für ein Leuchtfeuer). Ebene: base. Begehbar: die Lauffläche und die Finger (Pfähle und Poller sind fest).
#     Beispiel: steg(base, top, 800, 224, 520, 'unten', 'schwimm', finger=176, fingerlaenge=128)
#
# ding(base, top, x, y, art, seed=0, lage='unten', dreh=0.0, **opt)
#     Zubehör und Hafenmöbel. (x, y) = Fußpunkt bzw. Mitte, bei Länglichem der Anfang. Grundfläche in Feldern; „fest“ = nicht
#     begehbar, „frei“ = bleibt begehbar.
#       poller, poller-doppel, poller-stein   0,5 x 0,5 fest · base · opt tau=True (Leine umgelegt), farbe
#       ring                                  frei · base · lage = wohin der Ring hängt
#       leiter                                an der Kaikante, läuft 0,75 Felder in Richtung lage ins Wasser · base
#       rettungsring                          0,5 x 0,5 fest · base (Kasten am Pfosten)
#       stromsaeule                           0,5 x 0,5 fest · base · opt kabel=(dx, dy) Kabel und Schlauch zum Boot
#       wasserschlauch                        frei · base · opt laenge, farbe; Rolle am Punkt, Schlauch in Richtung lage
#       schuhkorb                             0,5 x 0,5 fest · base
#       teppich                               frei · base · opt laenge (96), breite (26), farbe; ab (x, y) in Richtung lage
#       kordel                                fest (Ständer) · base · opt laenge (96), farbe; ab (x, y) in Richtung lage
#       gangway, planke                       frei · base · opt laenge (72); vom Boot (x, y) in Richtung lage zum Kai
#       fender, fender-kugel                  im Wasser · base
#       tankstelle                            5 x 3 Felder, fest außer der Platte · Häuschen, Säulen base, Dach top · Zapfseite unten
#       kran                                  Sockel 1 x 1 fest · Sockel base, Säule und Ausleger top · opt laenge (120), farbe
#       portalkran                            5,5 x 3,5 Felder, nur die vier Räder fest · Gerüst top · opt laenge, breite, farbe
#       slip                                  frei · base · opt laenge (192), breite (96), trailer=True; ab Kaikante ins Wasser
#       leuchtfeuer-gruen, leuchtfeuer-rot    Sockel 1 x 1 fest · Sockel base, Turm top · opt hoehe (64)
#       boje-gelb, boje-rot, boje-gruen, boje-fest   im Wasser · base;  boje-kette: opt laenge (160), in Richtung lage
#       anker                                 3 x 2 Felder fest · base (Denkmal auf Steinsockel)
#       fischkisten 2 x 1,5 · eismaschine 2 x 1,25 · netzberg 2 x 1,5 (opt r, zwei) · reusen 2 x 1,25 · waage 1 x 1 ·
#       kisten 1,5 x 1 · fass 0,5 x 0,5 · taurolle 0,5 x 0,5      alle fest · base
#       netz                                  frei · base · opt laenge (96), breite (60), farbe=((r,g,b),(r,g,b)); zum Flicken ausgebreitet
#     Beispiel: ding(base, top, 400, 200, 'stromsaeule', kabel=(30, 60))
#
# leine(base, top, x0, y0, x1, y1, seed=0, **opt)
#     Festmacher von (x0, y0) am Boot zum Poller (x1, y1): hängt durch, Auge am Ende. opt farbe, durchhang (0.07), dick=2, auge=False.
#     Ebene: base, frei. Beispiel: leine(base, top, 380, 250, 352, 218)
#
# KATALOG = {'name': funktion}: jeder Baustein mit jeder Art als funktion(base, top, x, y, **wie oben); 'festmacher' nimmt zu=(dx, dy).
# RICHT[name] = Richtlänge in Pixeln (Boote, Stege).
# ====================================================================================================================
"""
import functools, math, pathlib, sys

_HIER = pathlib.Path(__file__).resolve().parent
_IB = str(_HIER.parent / "ibiza")
if _IB not in sys.path: sys.path.insert(0, _IB)
if str(_HIER) not in sys.path: sys.path.append(str(_HIER))
import numpy as np                                        # noqa: E402
from PIL import Image, ImageDraw                          # noqa: E402
import k_hafen_kern as K                                  # noqa: E402
import k_hafen_yacht as Y, k_hafen_schiff as S, k_hafen_zeug as Z      # noqa: E402
from k_hafen_kern import N, P, H, M, FELD                 # noqa: E402

BOOTE = {
    "super-klassik": (Y.superyacht, 640), "super-heli": (Y.superyacht, 896), "super-pool": (Y.superyacht, 768), "super-sport": (Y.superyacht, 480),
    "super-explorer": (Y.superyacht, 992), "segel": (Y.segelyacht, 192), "segel-ketsch": (Y.segelyacht, 320), "segel-holz": (Y.segelyacht, 224),
    "motor": (Y.motorboot, 208), "motor-offen": (Y.motorboot, 112), "katamaran": (Y.katamaran, 208), "schlauch": (Y.schlauchboot, 64),
    "llaut": (S.llaut, 128), "faehre-schnell": (S.faehre_schnell, 896), "faehre-alt": (S.faehre_alt, 1088), "ausflug": (S.ausflugsboot, 288),
    "polizei": (S.polizeiboot, 224), "lotse": (S.lotsenboot, 208), "kreuzfahrt-bug": (S.kreuzfahrt_bug, 1000),
}
STEGE = ("schwimm", "holz", "beton")
RICHT = {k: v[1] for k, v in BOOTE.items()}
RICHT.update({"steg-" + a: 480 for a in STEGE})


def _tupel(v):
    return tuple(_tupel(q) for q in v) if isinstance(v, (list, tuple)) else v


def _fest(opt):
    return tuple(sorted((k, _tupel(v)) for k, v in opt.items()))


@functools.lru_cache(maxsize=160)
def _boot_stempel(art, L, grad, seed, opt):
    return BOOTE[art][0](L, math.radians(grad), art, seed, dict(opt)).stempel()


@functools.lru_cache(maxsize=64)
def _steg_stempel(art, L, grad, seed, opt):
    return Z.steg(L, math.radians(grad), art, seed, dict(opt)).stempel()


@functools.lru_cache(maxsize=512)
def _ding_stempel(art, grad, seed, opt):
    return Z.DINGE[art](art, seed, dict(opt), math.radians(grad)).stempel()


@functools.lru_cache(maxsize=512)
def _leine_stempel(dx, dy, seed, opt):
    return Z.leine_mal(dx, dy, seed, dict(opt)).stempel()


def _grad(lage, dreh):
    return round((K.LAGE[lage] + dreh) % 360, 2)


def boot(base, top, x, y, laenge_px=None, lage="unten", art="segel", seed=0, dreh=0.0, anker=None, **opt):
    L = int(round(laenge_px or BOOTE[art][1])); g = _grad(lage, dreh)
    st = _boot_stempel(art, L, g, int(seed), _fest(opt))
    u = {"mitte": 0.0, "heck": L / 2, "bug": -L / 2}[anker or ("bug" if art == "kreuzfahrt-bug" else "mitte")]
    st.auf(base, top, x + math.cos(math.radians(g)) * u, y + math.sin(math.radians(g)) * u)


def steg(base, top, x, y, laenge_px=480, lage="unten", art="schwimm", seed=0, dreh=0.0, **opt):
    _steg_stempel(art, int(round(laenge_px)), _grad(lage, dreh), int(seed), _fest(opt)).auf(base, top, x, y)


def ding(base, top, x, y, art, seed=0, lage="unten", dreh=0.0, **opt):
    _ding_stempel(art, _grad(lage, dreh), int(seed), _fest(opt)).auf(base, top, x, y)


def leine(base, top, x0, y0, x1, y1, seed=0, **opt):
    _leine_stempel(int(round(x1 - x0)), int(round(y1 - y0)), int(seed), _fest(opt)).auf(base, top, x0, y0)


def _festmacher(base, top, x, y, zu=(40, -30), seed=0, **opt):
    leine(base, top, x, y, x + zu[0], y + zu[1], seed, **opt)


KATALOG = {}
for _a in BOOTE: KATALOG[_a] = functools.partial(boot, art=_a)
for _a in STEGE: KATALOG["steg-" + _a] = functools.partial(steg, art=_a)
for _a in Z.DINGE: KATALOG[_a] = functools.partial(ding, art=_a)
KATALOG["festmacher"] = _festmacher


# ====================================================================================================================
# Musterbogen und Szene. Wasser und Kai hier sind nur Unterlage für die Probe: die Karte nimmt beides aus k_boden.
# ====================================================================================================================
def _wasser(w, h, seed=0):
    Yy, X = np.mgrid[0:h, 0:w]
    a = np.zeros((h, w, 4), np.uint8); a[..., 3] = 255; a[..., :3] = H.HW2
    n = N.fbm(X, Yy, 170, 5 + seed)
    a[n > 0.55, :3] = H.HW3; a[n > 0.68, :3] = H.HW4; a[(np.abs(n - 0.55) < 0.006) & ((X + Yy) % 2 == 0), :3] = H.HW3
    gl = (N.hash2(X // 7, Yy // 3, 72 + seed) < 0.022) & (Yy % 3 == 0)
    a[gl, :3] = H.HW1
    return Image.fromarray(a)


def _kai(im, x0, y0, x1, y1, wand="unten", seed=0):
    """Kaifläche mit Platten und Kantstein; wand: an welcher Seite die Mauer zum Wasser sichtbar ist ('unten' oder None)."""
    w, h = x1 - x0, y1 - y0
    Yy, X = np.mgrid[y0:y1, x0:x1]
    a = np.zeros((h, w, 4), np.uint8); a[..., 3] = 255; a[..., :3] = P.P1
    n = N.fbm(X, Yy, 60, 9 + seed)
    a[n > 0.6, :3] = P.P0; a[n < 0.36, :3] = P.P2
    a[(X % 64 == 0) | (Yy % 32 == 0), :3] = P.P3
    a[(N.hash2(X, Yy, 11 + seed) < 0.012), :3] = P.P3
    if wand == "unten":
        a[-22:, :, :3] = H.KS1; a[-22:, :, :3][:, (np.arange(w) + x0) % 48 == 0] = H.KS2; a[-22, :, :3] = H.KS2; a[-23, :, :3] = P.P3
        a[-12:, :, :3] = H.BE2; a[-12, :, :3] = H.KS0; a[-11, :, :3] = H.BE3
        a[-12:, :, :3][:, (np.arange(w) + x0) % 40 == 0] = H.BE3
        a[-4:, :, :3] = H.ALG0; a[-2:, :, :3] = H.ALG1
        a[-4:, :, :3][:, N.hash2(np.arange(w) + x0, np.zeros(w, np.int64), 3) < 0.3] = H.BE3
    im.paste(Image.fromarray(a), (x0, y0))
    if wand == "unten":                                                                            # Schatten der Mauer auf dem Wasser
        sh = np.asarray(im.crop((x0, y1, x1, min(im.height, y1 + 8)))).copy()
        sh[..., :3] = (sh[..., :3] * 0.66 + np.array(P.SHADOW) * 0.34).astype(np.uint8)
        im.paste(Image.fromarray(sh), (x0, y1))


def _schrift(d, x, y, text, col=(244, 232, 200)):
    d.text((x + 1, y + 1), text, fill=(10, 30, 40)); d.text((x, y), text, fill=col)


def demo(datei):
    """Musterbogen: jede Art in ihren Varianten, auf Wasser oder Kai, beschriftet."""
    posten = []                                                                                    # (name, breite, höhe, grund, zeichner)

    def B(art, L, lage, seed, name=None, **opt):
        Bq = L * (0.58 if art == "katamaran" else 0.36)
        w, h = (L + 70, Bq + 110 + (L * 0.3 if "segel" in art or art == "katamaran" else 0)) if lage in ("links", "rechts") else (Bq + 90, L + 90)
        if art == "kreuzfahrt-bug": w, h = L + 40, 640
        if art.startswith("faehre"): h = L * 0.3 + 90
        if art.startswith("super"): h = L * 0.22 + 100
        posten.append((name or f"{art} {L // 32} F. seed {seed} {lage}", int(w), int(h), "wasser",
                       lambda b, t, cx, cy, a=art, L=L, lg=lage, s=seed, o=opt: boot(b, t, cx, cy + (12 if lg in ("links", "rechts") else 0), L, lg, a, s, anker="mitte", **o)))
    for a, L in (("super-klassik", 640), ("super-heli", 896), ("super-pool", 768), ("super-sport", 480), ("super-explorer", 992)): B(a, L, "rechts", 1)
    B("super-klassik", 480, "links", 2); B("super-heli", 640, "links", 5, dreh=3); B("super-sport", 560, "rechts", 4, dreh=-4); B("super-pool", 560, "links", 7)
    B("super-explorer", 720, "rechts", 3); B("super-sport", 480, "unten", 6); B("super-klassik", 520, "oben", 8)
    for i, L in enumerate((128, 160, 192, 224, 256, 300)): B("segel", L, "unten", i + 1)
    B("segel", 208, "oben", 9); B("segel", 208, "rechts", 10); B("segel", 240, "links", 11, dreh=5)
    B("segel-ketsch", 320, "unten", 1); B("segel-ketsch", 384, "rechts", 2); B("segel-holz", 224, "unten", 1); B("segel-holz", 256, "links", 3); B("segel-holz", 176, "oben", 4)
    for i, L in enumerate((144, 176, 208, 272)): B("motor", L, "unten", i + 1)
    B("motor", 240, "rechts", 7); B("motor", 192, "links", 8, dreh=-5)
    for i, L in enumerate((80, 96, 112, 144, 176)): B("motor-offen", L, "unten", i + 1)
    B("motor-offen", 128, "rechts", 8)
    B("katamaran", 208, "unten", 1); B("katamaran", 256, "rechts", 2); B("katamaran", 176, "oben", 3)
    for i, L in enumerate((48, 64, 80, 104, 128)): B("schlauch", L, "unten", i + 1)
    B("schlauch", 88, "rechts", 7, dreh=8)
    for i, L in enumerate((80, 96, 112, 128, 144, 160, 176)): B("llaut", L, "unten", i + 1)
    B("llaut", 128, "rechts", 9); B("llaut", 144, "links", 10); B("llaut", 112, "oben", 11, dreh=6); B("llaut", 150, "rechts", 12, kabine=True, farbe=H.BUNT[3])
    B("ausflug", 288, "rechts", 1); B("ausflug", 256, "unten", 2); B("ausflug", 352, "links", 3)
    B("polizei", 224, "rechts", 1); B("polizei", 192, "unten", 2); B("lotse", 208, "rechts", 1); B("lotse", 240, "unten", 2)
    B("faehre-schnell", 896, "rechts", 1, rampe=True); B("faehre-schnell", 720, "links", 2)
    B("faehre-alt", 1088, "rechts", 1, rampe=True); B("faehre-alt", 880, "links", 2)
    B("kreuzfahrt-bug", 1100, "links", 1)
    for art, L, o in (("schwimm", 560, dict()), ("schwimm", 400, dict(seiten="rechts", finger=128, fingerlaenge=96)), ("holz", 360, dict()), ("holz", 300, dict(kopf=True, finger=120, fingerlaenge=80, breite=40)), ("beton", 360, dict(kopf=True)), ("beton", 300, dict(breite=64))):
        posten.append((f"steg {art} {L // 32} F. {' '.join(f'{k}={v}' for k, v in o.items())}", L + 150, int(o.get("fingerlaenge", 128 if art == "schwimm" else 0) * 2 + 190), "wasser",
                       lambda b, t, cx, cy, a=art, L=L, o=o: steg(b, t, cx - L / 2 - 20, cy, L, "rechts", a, 1, **o)))

    def D(art, w=96, h=96, grund="kai", name=None, dy=0, dx=0, **opt):
        posten.append((name or art, w, h, grund, lambda b, t, cx, cy, a=art, o=opt, dx=dx, dy=dy: ding(b, t, cx + dx, cy + dy, a, **o)))
    D("poller"); D("poller", name="poller tau", tau=True); D("poller", name="poller farbe", farbe=H.SGE); D("poller-doppel"); D("poller-stein"); D("ring", lage="unten"); D("ring", lage="rechts", name="ring rechts")
    D("leiter", grund="kante", lage="unten"); D("rettungsring", dy=10); D("stromsaeule", dy=8); D("stromsaeule", 120, 120, name="stromsaeule kabel", dy=-20, dx=-20, kabel=(40, 50))
    D("wasserschlauch", 130, 96, lage="rechts", dx=-40); D("wasserschlauch", 130, 96, lage="rechts", dx=-40, seed=3, name="wasserschlauch seed 3"); D("schuhkorb"); D("schuhkorb", seed=5, name="schuhkorb seed 5")
    D("teppich", 150, 96, lage="rechts", dx=-48); D("teppich", 96, 150, lage="unten", dy=-50, name="teppich unten, blau", farbe=(H.NV0, H.NV1, H.NV2)); D("kordel", 150, 96, lage="rechts", dx=-48); D("kordel", 96, 150, lage="unten", dy=-48, name="kordel unten")
    D("gangway", 130, 96, grund="wasser", lage="rechts", dx=-36); D("gangway", 96, 130, grund="wasser", lage="oben", dy=36, name="gangway oben"); D("planke", 130, 96, grund="wasser", lage="rechts", dx=-36)
    D("fender", grund="wasser"); D("fender-kugel", grund="wasser")
    posten.append(("festmacher", 120, 96, "kante", lambda b, t, cx, cy: (ding(b, t, cx - 30, cy - 12, "poller"), leine(b, t, cx + 30, cy + 30, cx - 30, cy - 10), leine(b, t, cx + 36, cy + 34, cx - 30, cy - 10, dick=2, farbe=H.NV0))))
    D("tankstelle", 220, 170, dy=10); D("kran", 300, 170, lage="rechts", dx=-60, dy=30); D("kran", 200, 230, lage="unten", name="kran unten, blau", dy=-30, farbe=Z.BLAU)
    D("portalkran", 240, 200, lage="rechts", dy=10); D("slip", 140, 260, grund="kante3", lage="unten", dy=-52); D("slip", 140, 260, grund="kante3", lage="unten", dy=-52, trailer=True, name="slip trailer")
    D("leuchtfeuer-gruen", 130, 170, dy=40); D("leuchtfeuer-rot", 130, 170, dy=40)
    for a in ("boje-gelb", "boje-rot", "boje-gruen", "boje-fest"): D(a, grund="wasser", dy=8)
    D("boje-kette", 200, 80, grund="wasser", lage="rechts", dx=-80)
    D("anker", 150, 110); D("fischkisten", 110, 96); D("fischkisten", 110, 96, seed=4, name="fischkisten seed 4"); D("eismaschine", 110, 96); D("netzberg", 120, 96); D("netzberg", 120, 96, seed=3, name="netzberg seed 3")
    D("netz", 130, 100); D("netz", 130, 100, seed=2, name="netz seed 2"); D("reusen", 110, 96); D("waage", 96, 96, dy=8); D("taurolle"); D("fass"); D("fass", seed=3, name="fass seed 3"); D("kisten", 110, 96)
    # Bogen packen
    BW = 3300; x = y = 12; zh = 0; plaetze = []
    for p in posten:
        w, h = p[1], p[2] + 18
        if x + w > BW - 12: x = 12; y += zh + 10; zh = 0
        plaetze.append((x, y)); x += w + 10; zh = max(zh, h)
    BH = y + zh + 14
    base = Image.new("RGBA", (BW, BH), (*H.NV3, 255)); top = Image.new("RGBA", (BW, BH), (0, 0, 0, 0))
    was = _wasser(BW, BH)
    for (x, y), (name, w, h, grund, fn) in zip(plaetze, posten):
        if grund == "wasser": base.paste(was.crop((x, y, x + w, y + h)), (x, y))
        elif grund == "kai": _kai(base, x, y, x + w, y + h, None)
        else:
            teil = 3 if grund == "kante3" else 2
            base.paste(was.crop((x, y, x + w, y + h)), (x, y)); _kai(base, x, y, x + w, y + h // teil)
    for (x, y), (name, w, h, grund, fn) in zip(plaetze, posten):
        b2 = base.crop((x, y, x + w, y + h)); t2 = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        cy = h // 2 if grund not in ("kante", "kante3") else h // (3 if grund == "kante3" else 2)
        fn(b2, t2, w // 2, cy)
        base.paste(b2, (x, y)); top.paste(t2, (x, y))
    out = Image.alpha_composite(base, top); d = ImageDraw.Draw(out)
    for (x, y), (name, w, h, grund, fn) in zip(plaetze, posten):
        d.rectangle([x, y + h, x + w - 1, y + h + 15], fill=(*H.NV3, 255)); _schrift(d, x + 3, y + h + 2, name[: max(6, w // 6)])
    out.convert("RGB").save(datei)
    print(datei, out.size, len(posten), "Posten,", len(KATALOG), "Bausteine im Katalog")


def szene(datei, zoom=1):
    """Ein Stück Hafen, 40 x 30 Felder, nur aus diesen Bausteinen (dazu die Probe-Unterlage aus Wasser und Kai)."""
    W, Hh = 40 * FELD, 30 * FELD; KY = 7 * FELD                                                    # Kaikante bei y = 224
    base = _wasser(W, Hh, 3); top = Image.new("RGBA", (W, Hh), (0, 0, 0, 0))
    ding(base, top, 1030, KY - 22, "slip", lage="unten", laenge=200, breite=100, trailer=True)
    _kai(base, 0, 0, 980, KY); _kai(base, 1080, 0, W, KY)
    _kai(base, 980, 0, 1080, KY - 22, None)
    # Mole mit Leuchtfeuer, Fischersteg, Schwimmsteg
    steg(base, top, 1216, KY - 6, 500, "unten", "beton", 1, kopf=True)
    ding(base, top, 1216, KY + 500, "leuchtfeuer-gruen")
    steg(base, top, 258, KY - 4, 230, "unten", "holz", 2)
    SX = 834
    steg(base, top, SX, KY - 4, 590, "unten", "schwimm", 3, finger=176, fingerlaenge=120)
    # Fischerkai links
    for i, (x, L, s) in enumerate(((44, 120, 1), (104, 138, 2), (170, 112, 3))):
        boot(base, top, x, KY + 26, L, "unten", "llaut", s, anker="heck", dreh=(i - 1) * 2.5)
        ding(base, top, x, KY + 30, "planke", lage="oben", laenge=40)
        leine(base, top, x - 12, KY + 34, x - 28, KY - 30); leine(base, top, x + 12, KY + 34, x + 30, KY - 30)
    boot(base, top, 302, KY + 110, 150, "unten", "llaut", 7, kabine=True); boot(base, top, 214, KY + 150, 104, "oben", "llaut", 5)
    boot(base, top, 300, KY + 250, 72, "rechts", "schlauch", 2, dreh=20)
    for x in (16, 76, 140, 204): ding(base, top, x, KY - 32, "poller-stein")
    ding(base, top, 60, 110, "netzberg", seed=1); ding(base, top, 150, 60, "netz", seed=2, dreh=-8); ding(base, top, 190, 150, "fischkisten", seed=1); ding(base, top, 108, 170, "fischkisten", seed=4)
    ding(base, top, 40, 40, "eismaschine"); ding(base, top, 250, 110, "waage"); ding(base, top, 290, 50, "reusen", seed=2); ding(base, top, 26, 170, "taurolle"); ding(base, top, 232, 60, "kisten")
    ding(base, top, 310, 150, "fass", seed=1); ding(base, top, 324, 158, "fass", seed=3); ding(base, top, 130, 120, "wasserschlauch", lage="rechts", seed=2, laenge=50)
    # Superyachten mit Heck am Kai
    for x, L, art, s in ((420, 600, "super-klassik", 2), (566, 520, "super-sport", 4)):
        boot(base, top, x, KY + 50, L, "unten", art, s, anker="heck")
        ding(base, top, x, KY + 54, "gangway", lage="oben", laenge=66)
        ding(base, top, x, KY - 14, "teppich", lage="oben", laenge=70, breite=26)
        for sg in (-1, 1):
            ding(base, top, x + sg * 20, KY - 20, "kordel", lage="oben", laenge=60)
            ding(base, top, x + sg * 56, KY - 34, "poller", tau=True)
            leine(base, top, x + sg * 44, KY + 62, x + sg * 56, KY - 32, dick=2, farbe=H.NV0 if art == "super-sport" else H.TAU1)
        ding(base, top, x - 34, KY - 30, "schuhkorb", seed=s)
        ding(base, top, x + 82, KY - 30, "stromsaeule", kabel=(-52, 86))
    ding(base, top, 493, KY - 34, "rettungsring"); ding(base, top, 500, 96, "anker")
    # Schwimmsteg: Segler und Motorboote an den Fingern
    links = [(44, "segel", 176, 1), (132, "motor", 160, 2), (220, "segel", 192, 3), (308, "segel-holz", 184, 4), (396, "motor-offen", 112, 5), (484, "segel", 160, 6), (572, "llaut", 120, 14)]
    rechts = [(44, "schlauch", 72, 10), (132, "motor-offen", 120, 12), (220, "segel", 184, 8), (352, "katamaran", 168, 7), (484, "motor", 176, 9), (572, "segel", 150, 11)]
    for sg, plan in ((-1, links), (1, rechts)):                                                    # Plätze: je zwei zwischen zwei Fingern; der Katamaran nimmt beide
        for u, art, L, s in plan:
            yy = KY - 4 + u
            boot(base, top, SX + sg * 28, yy, L, "links" if sg > 0 else "rechts", art, s, anker="bug")
            leine(base, top, SX + sg * 34, yy - 5, SX + sg * 21, yy - 22)
    # Rechts: Ausflugsboot längs am Kai, Tankstelle, Kran, Bootslift über dem Slip, Polizei
    boot(base, top, 1130, KY + 26, 272, "unten", "ausflug", 1, anker="heck")
    ding(base, top, 1130, KY + 30, "planke", lage="oben", laenge=40)
    ding(base, top, 1186, 96, "tankstelle"); ding(base, top, 1030, KY - 60, "portalkran", lage="unten", laenge=150, breite=120)
    ding(base, top, 930, 80, "kran", lage="links", laenge=90); ding(base, top, 780, 60, "kisten"); ding(base, top, 700, 60, "fass", seed=2); ding(base, top, 712, 70, "fass", seed=5)
    boot(base, top, 1030, 104, 150, "oben", "motor", 5, fender=False)                               # aufgebockt am Kran
    boot(base, top, 1126, KY + 440, 200, "oben", "polizei", 1, anker="mitte", dreh=3)
    for x in (340, 690, 900, 1100, 1262): ding(base, top, x, KY - 32, "poller")
    for x in (334, 664, 960): ding(base, top, x, KY - 26, "ring")
    ding(base, top, 350, KY - 1, "leiter"); ding(base, top, 1092, KY - 1, "leiter"); ding(base, top, 730, KY - 34, "rettungsring")
    ding(base, top, 1244, KY + 300, "rettungsring"); ding(base, top, 1200, KY + 120, "taurolle")
    # Wasser: Bojen, Katamaran an der Boje, Schlauchboote
    ding(base, top, 60, 560, "boje-kette", lage="rechts", laenge=250, dreh=12)
    boot(base, top, 150, 760, 224, "rechts", "katamaran", 3, dreh=-12); ding(base, top, 290, 730, "boje-fest"); leine(base, top, 258, 740, 286, 730, auge=False)
    ding(base, top, 1130, 910, "boje-gruen"); ding(base, top, 1262, 910, "boje-rot"); ding(base, top, 520, 880, "boje-gelb"); ding(base, top, 380, 640, "boje-fest", farbe=H.SOR)
    boot(base, top, 400, 660, 60, "links", "schlauch", 4, dreh=-20); boot(base, top, 620, 850, 250, "links", "segel-ketsch", 2, dreh=8)
    boot(base, top, 1066, 790, 88, "oben", "schlauch", 8, dreh=10)
    out = Image.alpha_composite(base, top)
    if zoom != 1: out = out.resize((int(W * zoom), int(Hh * zoom)), Image.NEAREST)
    out.convert("RGB").save(datei)
    print(datei, out.size)


def pruefe():
    """Kleinste Probe, die bricht, wenn ein Baustein den Rand nicht verträgt, top braucht oder nicht wiederholbar ist."""
    for name, fn in sorted(KATALOG.items()):
        bilder = []
        for _ in range(2):
            _boot_stempel.cache_clear(); _steg_stempel.cache_clear(); _ding_stempel.cache_clear(); _leine_stempel.cache_clear()
            b = Image.new("RGBA", (96, 80), (*H.HW2, 255)); t = Image.new("RGBA", (96, 80), (0, 0, 0, 0))
            for x, y in ((0, 0), (95, 79), (48, 40), (-400, 30), (300, 2000)): fn(b, t, x, y)
            fn(b, None, 20, 20)
            bilder.append(b.tobytes() + t.tobytes())
        assert bilder[0] == bilder[1], name + " ist nicht wiederholbar"
        assert b.size == (96, 80) and t.size == (96, 80)
    leer = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); boot(leer, None, 32, 32, 96, "rechts", "llaut", 1)
    assert np.asarray(leer)[..., 3].max() == 255 and (np.asarray(leer)[..., 3] == 87).any(), "Schatten auf durchsichtigem Grund fehlt"
    print("pruefe: ok,", len(KATALOG), "Bausteine")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "demo": demo(a[1] if len(a) > 1 else "k_hafen_demo.png")
    elif a and a[0] == "szene": szene(a[1] if len(a) > 1 else "k_hafen_szene.png", float(a[2]) if len(a) > 2 else 1)
    elif a and a[0] == "liste": print("\n".join(sorted(KATALOG)))
    elif a and a[0] == "pruefe": pruefe()
    else: print(__doc__.split("# ====")[0])
