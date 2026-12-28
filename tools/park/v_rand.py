"""Bereich „rand“ der Parkkarte: alles außerhalb der vier Welten. Felder die ganze Karte ohne die vier Vielecke.
Eingang, Vorplatz, Kassen, Besucherparkplatz mit 3.500 Stellplätzen, drei kleine Parkplätze, Ringstraße, Landstraße, Bushalt, Betriebshof mit Hubschrauberlandeplatz, Wald im Norden, Felder, Phase-2-Fläche (freies Feld im Westen).

Diese Datei gehört dem Maler des Bereichs, sonst fasst sie niemand an. Das Gerüst (render.py) hat den Bereich schon nach Regeln gezeichnet; hier steht, was
davon abweicht und was dazukommt. Alles ist freiwillig. KOORDINATEN SIND FELDER der Karte (x.5 = Feldmitte, 32 Pixel je Feld), Größen der Bausteine Pixel.
Anleitung mit allen Angaben: tools/park/NOTES.md. Ansehen: python tools/park/bake.py view X Y W H [zoom] datei.png [plan] · welt rand datei.png

STIL      Vorgaben: boden, flaechen, bewuchs, lichtung, geschosse, stile, laterne, stand, tisch, haus {nr: dict(…)}, bahn {id: dict(…)}
GEBAEUDE  je benanntem Gebäude: dict(stil=…, dach=…, hoehe=…, zeug=[…]) | Funktion (base, top, fenster, ort) | None
DINGE     [(baustein, x, y[, dict(…)]), …]      LICHT  [(x, y[, art[, dict(…)]]), …]      WEG  Regeln, die entfallen
ZEICHNE   def ZEICHNE(base, top, fenster): freies Zeichnen, zuletzt"""
import math                                                                            # noqa: F401
import numpy as np                                                                     # noqa: F401
import karte as K, flaechen as F, k_bau as KU, k_wald as KW, k_platz as KP, k_bahn as KA          # noqa: F401  Park
import k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM               # noqa: F401  Stadt

STIL = dict(
    # Felder ringsum nach der Draufsicht: Weizen und Raps im Westen (darin die Phase-2-Fläche), Acker im Osten und Südwesten, Raps im Südosten
    flaechen=[((0, 219, 91, 348), "korn", "rasen"), ((0, 350, 89, 412), "raps", "rasen"), ((491, 262, 560, 411), "acker", "rasen"), ((0, 426, 19, 560), "acker", "rasen"), ((541, 426, 560, 560), "raps", "rasen"),
              ([(314.5, 410.6), (358.5, 410.6), (358.5, 414.8), (314.5, 414.8)], "beton", "rasen")],
)
GEBAEUDE = {}
DINGE = [("platz:bus", x, 412.4, dict(richtung=0)) for x in (322.5, 336.5, 350.5)]          # Bushalt mit drei Buchten
LICHT = []
WEG = []


def ZEICHNE(base, top, fenster):
    pass
