"""Bereich „rand“ der Parkkarte: alles außerhalb der vier Welten. Felder die ganze Karte ohne die vier Vielecke.
Eingang, Vorplatz, Kassen, Besucherparkplatz mit 3.500 Stellplätzen, drei kleine Parkplätze, Ringstraße, Landstraße, Bushalt, Betriebshof mit Hubschrauberlandeplatz, Wald im Norden, Felder, Phase-2-Fläche (freies Feld im Westen).

Teile: k_rand_boden.py (Böden rand_*), v_rand_dinge.py (Bäume, Zaun, Fahrzeuge, Zeichen, Schilder, Masten), v_rand_umland.py (Wald, Hecke, Straßen, Felder, Sammelplätze, Serviceeingang West),
v_rand_parken.py (alle Parkplätze), v_rand_vorplatz.py (Einlass, Wartehallen, Kassen, Medizin, Bushalt), v_rand_hof.py (Betriebshof, Serviceeingang Ost).

Diese Datei gehört dem Maler des Bereichs, sonst fasst sie niemand an. Das Gerüst (render.py) hat den Bereich schon nach Regeln gezeichnet; hier steht, was
davon abweicht und was dazukommt. Alles ist freiwillig. KOORDINATEN SIND FELDER der Karte (x.5 = Feldmitte, 32 Pixel je Feld), Größen der Bausteine Pixel.
Anleitung mit allen Angaben: tools/park/NOTES.md. Ansehen: python tools/park/bake.py view X Y W H [zoom] datei.png [plan] · welt rand datei.png

STIL      Vorgaben: boden, flaechen, bewuchs, lichtung, geschosse, stile, laterne, stand, tisch, haus {nr: dict(…)}, bahn {id: dict(…)}
GEBAEUDE  je benanntem Gebäude: dict(stil=…, dach=…, hoehe=…, zeug=[…]) | Funktion (base, top, fenster, ort) | None
DINGE     [(baustein, x, y[, dict(…)]), …]      LICHT  [(x, y[, art[, dict(…)]]), …]      WEG  Regeln, die entfallen
ZEICHNE   def ZEICHNE(base, top, fenster): freies Zeichnen, zuletzt"""
import math                                                                            # noqa: F401
import karte as K, flaechen as F                                                       # noqa: F401
import k_rand_boden                                                                    # noqa: F401  (trägt die Böden rand_* ein)
import v_rand_umland as U, v_rand_parken as V, v_rand_vorplatz as P, v_rand_hof as H

RING = F.fahrlinien()["ring"]
WELLE = lambda l, w=.35: [(x + w * math.sin(y * .9 + x * .31), y + w * math.sin(x * .8 + y * .27)) for (ax, ay), (bx, by) in zip(l, l[1:] + l[:1]) for i in range(max(1, int(math.dist((ax, ay), (bx, by)) / 1.5))) for t in [i / max(1, int(math.dist((ax, ay), (bx, by)) / 1.5))] for x, y in [(ax + (bx - ax) * t, ay + (by - ay) * t)]]     # gerader Zug -> Feldrand mit Wellen

STIL = dict(
    boden=dict(rasen="rand_wiese", gruen="rand_wald", hof="rand_hof", asphalt="rand_strasse", pflaster="rand_hof"),
    flaechen=[([(282 + (x - 282) * 1.035, 232 + (y - 232) * 1.035) for x, y in RING], "rand_saum", "gruen"),                                            # Rasen unter der Hecke am Zaun
              (WELLE([(-2, 219.5), (40, 222.5), (84, 230), (86, 280), (87.5, 306), (-2, 300)]), "rand_weizen", "rasen"), (WELLE([(-2, 303), (87.5, 309), (88.5, 348), (-2, 348.5)]), "rand_stoppel", "rasen"),
              (WELLE([(-2, 352), (89, 354), (88, 410.8), (-2, 411.5)]), "rand_raps", "rasen"), (WELLE([(491, 262.5), (562, 257), (562, 411), (496, 411), (494, 388), (491, 386)]), "rand_acker", "rasen"),
              (WELLE([(-2, 425.5), (19, 425.5), (19, 562), (-2, 562)]), "rand_acker", "rasen"), (WELLE([(541, 425.5), (562, 425.5), (562, 562), (541, 562)]), "rand_raps", "rasen"),
              *[((round(x) - 4, round(y) - 4, round(x) + 4, round(y) + 4), "rand_schotterrasen", "rasen") for _, x, y in U.SAMMEL],
              ((246, 388, 315, 428), "rand_vorplatz", "pflaster"), ((246, 414.9, 315, 423.1), "rand_furt", "pflaster"), ([(276.3, 388), (283.7, 388), (283.7, 440), (276.3, 440)], "rand_gasse", "pflaster"),
              ([(317, 415.4), (318.6, 411.2), (354.4, 411.2), (356, 415.4)], "rand_strasse", "rasen"), ((314, 408, 358, 411.2), "rand_furt", "rasen"),
              ((313.0, 391.0, 321.2, 396.2), "rand_hof", "gruen"), ((356.5, 390.0, 409.5, 393.9), "rand_hof", "gruen"), ((453.5, 358.6, 458.6, 363.0), "rand_hof", "gruen"), ((105.5, 153.6, 113.6, 157.9), "rand_hof", "gruen")],
    bewuchs=dict(gruen=None, hof=None),
)
GEBAEUDE = {"kassen": P.kassen, "medizin-1": P.medizin, **H.GEBAEUDE}
DINGE = []
LICHT = []
WEG = ["stellplatz", "auto", *[("laterne", x, y) for x in range(246, 316) for y in range(388, 430)]]


def ZEICHNE(base, top, fenster):
    U.wald_boden(base, top, fenster); U.strassen(base, top, fenster); U.felder(base, top, fenster); U.sammelplaetze(base, top, fenster); U.service_west(base, top, fenster)
    V.parken(base, top, fenster); P.zeichne(base, top, fenster); H.hof(base, top, fenster); U.zaun_zeichnen(base, top, fenster)
    U.gehoelz(base, top, fenster); U.einzelbaeume(base, top, fenster)
