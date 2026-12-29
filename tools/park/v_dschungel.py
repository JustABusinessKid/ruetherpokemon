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

import v_dschungel_fels as DF, v_dschungel_gruen as DG, v_dschungel_bauten as DB, v_dschungel_pyramide as DP, v_dschungel_dinge as DD, v_dschungel_orte as DO
import render as R
R.BAUSTEINE["dschungel"] = DD                                                          # eigene Bausteine: ("dschungel:fackel", x, y, dict(…))

STIL = dict(boden=dict(gruen="felsboden"), bewuchs=dict(gruen=(DG.ART, 1.0), hof=(DG.ART, 1.0)), haus={**DB.haeuser(), 336: dict(weg=True)}, laterne="bambus")
GEBAEUDE = DO.GEBAEUDE


class _Spaet:                                                                          # Liste, die erst beim Zeichnen entsteht: randdinge() braucht die Regeln des Gerüsts, und die lesen diese Datei
    def __iter__(s): return iter([("dschungel:" + n, x, y, o) for n, x, y, o in DD.randdinge()] + [("dschungel:notfall", x, y, dict(art=a)) for x, y, a in DD.notfaelle()])


DINGE = _Spaet()
DD.SPERR[:] = [(x, y, r + .4) for _, x, y, _, r in DO.SZENEN] + [(x, y, l / 2 + .4) for x, y, l, *_ in DO.BOEGEN] + [(292.3, 146.4, 3.2), (383.3, 117.6, 2.6)]
DG.FREI = lambda: [(x, y, .95) for n, x, y, o in DD.randdinge()] + [(x, y, .8) for x, y, _ in DD.notfaelle()] + DO.FREI               # hier wachsen keine Bäume
LICHT = []
WEG = ["vordach", ("laterne", 323.0, 93.0)]                                                                      # eigene Eingänge: DD.eingaenge


def ZEICHNE(base, top, fenster):
    DP.see(base, top, fenster); DP.wasserfall(base, top, fenster); DD.bruecke(base, top, fenster); DD.stuetzen(base, fenster); DD.eingaenge(base, top, fenster)
    for a, b in DD.zaeune(): DD.male_zaun(base, fenster, a, b)
    for kiste, fn in DO.EXTRAS:
        if fenster.sieht(*kiste): fn(base, top, fenster)
    DO.szenen(base, top, fenster); DD.wurzelbaum(base, top, fenster); DD.baumhaus(base, top, fenster)


def pruefe():
    """Festes steht auf festen Feldern: Randdinge, Szenen, Notfallkästen, Zaunpfosten, Torpfeiler, Stützen. -> [Verstöße]"""
    import math
    g = F.begehbar(); fest = lambda x, y: not g[int(y), int(x)]; P = [(n, x, y) for n, x, y, _ in DD.randdinge()] + [(n, x, y) for n, x, y, *_ in DO.SZENEN] + [("notfall", x, y) for x, y, _ in DD.notfaelle()] + [("zaun", *p) for z in DD.zaeune() for p in z]
    for x, y, l, w, _ in DO.BOEGEN: c, s = math.cos(math.radians(w)), math.sin(math.radians(w)); P += [("bogen", x + c * v * (l / 2 - .2), y + s * v * (l / 2 - .2)) for v in (-1, 1)]
    for b in ("bahn-inka", "bahn-familie", "bahn-schweber"): P += [("stuetze " + b, x, y) for x, y, w, h in DD._stuetzen(b) if KA.FARBEN[b].get("art") == "seil"]
    return [p for p in P if not fest(*p[1:])], len(P)


if __name__ == "__main__":                                                             # python tools/park/v_dschungel.py: Selbstprüfung
    schlecht, n = pruefe(); assert not schlecht, schlecht; print("ok:", n, "feste Dinge, alle auf festen Feldern;", len(DG.wald()), "Pflanzen,", sum(DF.fels(i) is not None for i in range(len(DF.SAMEN()))), "Felsen")
