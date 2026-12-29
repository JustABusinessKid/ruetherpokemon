"""Bereich „maschinen“ der Parkkarte: Reich der Maschinen. Felder x 110 bis 351, y 225 bis 390.
Fabrikstadt um 1880: Backstein #7A3B2E, Gusseisen #2B2D2F, Messing #B5894A, Kupfer #A65E3A, Patina #5E8C7D, Glut #FF5A1F.

Hier stehen nur die Angaben je Haus und die Einträge für das Gerüst. Gezeichnet wird in:
  k_maschinen_bau.py     Fassaden, Dächer, Dachsachen (Stile und Dächer „ma_…“ für k_bau)
  k_maschinen_dinge.py   Dinge der Gassen und Höfe („bau:ma_…“), Musterbogen: python tools/park/k_maschinen_dinge.py bild.png
  v_maschinen_boden.py   Pflaster, Höfe, Lorengleise, Schacht
  v_maschinen_gassen.py  verteilt Dinge auf freie feste Felder, Rohrbrücken und Lampenketten über die Gassen, Bewuchs
  v_maschinen_orte.py    die benannten Orte und Plätze"""
import haeuser as HS, render as R
import k_maschinen_bau, k_maschinen_dinge, v_maschinen_boden                       # noqa: F401  hängen sich in k_bau und k_boden ein
import v_maschinen_gassen as VG, v_maschinen_orte as VO


def _haeuser():
    """Stil, Dach und Geschosse aller Kulissenhäuser des Bereichs; die gemessene Dachart bleibt"""
    out = {}
    for h in HS.laden():
        if h["zone"] != "maschinen": continue
        s = R._h("ma", h["nr"]); gross = h["lang"] * h["breit"] > 62; d = {"ziegel": "ma_ziegel", "patina": "ma_patina", "blech": "ma_blech"}.get(h["dach"], "ma_ziegel"); stile = {"ma_ziegel": ("ma_backstein", "ma_dunkel", "ma_backstein", "ma_klinker", "ma_dunkel"), "ma_patina": ("ma_backstein", "ma_eisen", "ma_klinker"), "ma_blech": ("ma_klinker", "ma_eisen", "ma_dunkel")}[d]
        out[h["nr"]] = {**dict(stil=stile[s % len(stile)], dach=d + ("_l" if gross and s // 7 % 3 == 0 else ""), geschosse=(2, 3, 2, 3, 4)[s // 31 % 5]), **VG.EIGEN.get(h["nr"], {})}
    return out


STIL = dict(boden=dict(pflaster="russ", hof="backsteinplatz", gruen="backsteinplatz"), flaechen=[("kesselplatz", "russ"), ("mini-fabrik", "russ", "pflaster")], bewuchs=dict(gruen=("ma_hof", 1.0), hof=None), haus=_haeuser())
GEBAEUDE = VO.GEBAEUDE
DINGE = VG.dinge()
LICHT = VG.lichter()
WEG = ["stand"]                                                                    # die mobilen Stände sind hier Kohlen-Loren (VO)
ZEICHNE = VO.zeichne
