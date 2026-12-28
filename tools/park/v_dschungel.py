"""Bereich „dschungel“ der Parkkarte: Dschungelabenteuer. Felder x 225 bis 455, y 48 bis 239.
Tropen, Ruinen, Ägypten und Afrika: Fels, dichte Pflanzen, Wasserläufe, Bambusbrücken. Nachts Grün und Gold, beleuchteter Wasserfall.
Darin: Pyramide mit See und Wildwasserbahn (die Rutsche an der Südseite zeichnet das Gerüst nicht), Tempelplatz, Tempelpfad mit Bach und Wasserfall, Dschungelcamp, Expeditionscafé, zwei Bahnstationen, Schweber.

Diese Datei gehört dem Maler des Bereichs, sonst fasst sie niemand an. Das Gerüst (render.py) hat den Bereich schon nach Regeln gezeichnet; hier steht, was
davon abweicht und was dazukommt. Alles ist freiwillig. KOORDINATEN SIND FELDER der Karte (x.5 = Feldmitte, 32 Pixel je Feld), Größen der Bausteine Pixel.
Anleitung mit allen Angaben: tools/park/NOTES.md. Ansehen: python tools/park/bake.py view X Y W H [zoom] datei.png [plan] · welt dschungel datei.png

STIL      Vorgaben: boden, flaechen, bewuchs, lichtung, geschosse, stile, laterne, stand, tisch, haus {nr: dict(…)}, bahn {id: dict(…)}
GEBAEUDE  je benanntem Gebäude: dict(stil=…, dach=…, hoehe=…, zeug=[…]) | Funktion (base, top, fenster, ort) | None
DINGE     [(baustein, x, y[, dict(…)]), …]      LICHT  [(x, y[, art[, dict(…)]]), …]      WEG  Regeln, die entfallen
ZEICHNE   def ZEICHNE(base, top, fenster): freies Zeichnen, zuletzt"""
import math                                                                            # noqa: F401
import numpy as np                                                                     # noqa: F401
import karte as K, flaechen as F, k_bau as KU, k_wald as KW, k_platz as KP, k_bahn as KA          # noqa: F401  Park
import k_boden as KB, k_gruen as KG, k_haeuser as KH, k_hafen as KF, k_mauern as KM               # noqa: F401  Stadt

STIL = {}
GEBAEUDE = {}
DINGE = []
LICHT = []
WEG = []


def ZEICHNE(base, top, fenster):
    pass
