"""Stadtplan von Ibiza-Stadt, von Hand gesetzt (Meter im Rahmen, siehe frame.py; x nach rechts = Westen, y nach unten = Norden/Hafen).
Koordinaten aus OSM und dem Luftbild (nur Vorlage) abgelesen. Sehenswuerdigkeiten heissen wie in echt; Parzellen (Laeden, Lokale, Bars)
sind schlicht nummeriert, die Pakete benennen sie. Was hier erfunden oder verschoben ist, steht in docs/ibiza/stadt-plan.md."""
import scene as S

# ---- Korrekturen an OSM
DROP_HAEUSER = set()
DROP_WEGE = set()
DROP_MAUERN = {322870524}          # in OSM als "Mercat Vell" beschriftete achteckige Mauer = Sa Peixateria; kommt als Platz mit Rand (EXTRA_FLAECHEN)
WEG_KLASSE = {
    107994794: S.RAMPE,            # Rampe von der Placa de la Constitucio zum Portal de ses Taules
    373882338: S.RAMPE,            # Zugbruecke
    1057717420: S.MAUERKRONE,      # Tunel es Soto Fosc: in echt unter der Erde entlang der Suedmauer, hier offener Gang an der Mauer
}
EXTRA_HAEUSER = []                 # (Polygon ohne Schlusspunkt, tags)
EXTRA_MAUERN = []                  # (Linienzug, Hoehe in Metern)
EXTRA_WEGE = []                    # (Linienzug, Klasse, Name)
EXTRA_FLAECHEN = []                # (Polygon, Klasse)

# ---- Tore: einzige Durchgaenge durch die Stadtmauer (in OSM gemeinsame Knoten von Weg und Mauer). weg: von aussen nach innen.
TORE = [
    dict(id="portal-taules", name="Portal de ses Taules", weg=[(-8, 34), (-8, 26), (-7, 18)], kl=S.GASSE),
    dict(id="portal-nou", name="Portal Nou", weg=[(257, -88), (247, -76), (240, -66), (223, -54)], kl=S.GASSE),
    dict(id="tunnel-sant-joan", name="Tunnel im Baluard de Sant Joan (Carrer de la Murada)", weg=[(128, 34), (125, 36), (122, 38), (119, 40), (112, 44), (91, 59)], kl=S.GASSE, breit=5.2),
    dict(id="tunnel-catedral", name="Túnel de la Catedral (Treppe am Baluard de Sant Bernat)", weg=[(-58, -193), (-55, -191), (-52, -189), (-48, -188), (-29, -197)], kl=S.TREPPE),
    dict(id="tunnel-ajuntament", name="Túnel al Ajuntament (Es Revellí)", weg=[(-115, -121), (-123, -113), (-123, -111), (-122, -107), (-143, -82)], kl=S.GASSE),
]
START = (-20, 262)                 # Ankunft: am Kai beim Obelisken
ORTE = []
TUEREN = []
