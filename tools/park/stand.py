# Park-Welt: legt docs/park/STAND.md einmalig aus tools/park/daten.json an (alle 13 Stufen, alle 24 Abnahmepunkte, je Stufe jedes
# Gebäude, jeden Raum und jeden Ablauf aus Auftrag und Detailbuch). Danach wird STAND.md von Hand geführt: Das Skript überschreibt
# eine vorhandene Datei nur mit --neu.      python tools/park/stand.py [--neu]
import json, pathlib, sys

HIER = pathlib.Path(__file__).parent
D = json.loads((HIER / 'daten.json').read_text(encoding='utf-8'))
ZIEL = HIER.parent.parent / 'docs' / 'park' / 'STAND.md'
tab = lambda quelle, ueber: next(t for t in D['tabellen'][quelle] if t['ueber'].startswith(ueber))
o = []
w = o.append
box = lambda s: w(f'- [ ] {s}')
at = lambda p: '/'.join(str(v) for v in p)
bau = lambda welt: [b for b in D['bauten'] if b['welt'] == welt]


def bauten(welt):
    for b in bau(welt): box(f"{b['name']} ({at(b['at'])}, {b['b']} × {b['t']} m{', ' + str(b['h']) + ' m hoch' if b['h'] else ''})")


w('# STAND: Freizeitpark „Imaginelane“ als Welt in Rüther GO (Februar 2027)')
w('')
w('Quelle: `prompt-3d-gesamtpark.md` und `imaginelane-detailbuch.md` (liegen außerhalb des Repos unter `D:/GPTDev/ruetherpokemon/park-quelle/`),')
w('Verbindlich für Lage und Maße: `tools/park/data/imaginelane-karte.json` (Raster 560 × 560 Felder zu 1,28 m, Türen, Orte, Gänge, Bahnen).')
w('Tabellen des Auftrags maschinell ausgelesen nach `tools/park/daten.json` (`tools/park/quelle.py`). Annahmen und Abweichungen: `docs/park/ANNAHMEN.md`.')
w('Abgehakt wird nur, was gebaut **und** geprüft ist. Nach einer Unterbrechung zuerst diese Datei lesen und beim nächsten Schritt weitermachen.')
w('')
w('## Lage')
w('')
w('- **Nächster Schritt:** Stufe 1 (Karte `park` aus dem Raster der JSON backen), parallel der Rahmen für die zweite Welt.')
w('- **Bekannte Fehler:** keine.')
w('- **Wichtige Entscheidungen:** siehe `docs/park/ANNAHMEN.md`.')
w('- **Fehlt von außen:** nichts. Die JSON kam am 28.12.2026 um 19:11 Uhr nach.')
w('')
w('## Übertragung: 3D-Auftrag → Welt wie Ibiza')
w('')
w('Sebi am 28.12.2026: „Soll an sich Konzept wie Ibiza sein von Map-Design usw. … Karte soll wie Ibiza sein vom Design her.“ Der Auftrag')
w('beschreibt ein Three.js-Modell; gebaut wird dieselbe Anlage als gebackene Pixel-Welt im Rahmen der Ibiza-Welt (`docs/ibiza-welt.md`).')
w('')
w('| Im Auftrag | In Rüther GO |')
w('|---|---|')
w('| Three.js, 1 Einheit = 1 m | gebackene Karte, 1 Feld = 1,28 m, 560 × 560 Felder für 716,8 × 716,8 m (das Raster der JSON), Höhe als Zahl an Strecken und Ebenen |')
w('| Module config, geo, gelaende … | `tools/park/` (Backstraße), Zusatzkarten `park` und `park-*`, Pakete der Park-Welt |')
w('| `config.ts` | `tools/park/data/imaginelane-karte.json` (Geometrie), `tools/park/daten.json` (Tabellen) und eine Datei mit Preisen, Zeiten, Personal im Park-Paket |')
w('| Zu Fuß | die Gruppe läuft wie auf Ibiza |')
w('| Mitfahren | einsteigen an der Station, die Ansicht fährt mit, Anzeige von Tempo, Höhe und g-Kraft |')
w('| Hinter den Kulissen | eigene Ebene `park-gaenge` unter der Karte, getarnte Türen, Aufzüge, Kart |')
w('| Drohne, Übersicht | Plan der Welt (gebackene Übersicht) mit freiem Ausschnitt |')
w('| Röntgenblick | Ebene der Gänge, Räume und Leitungen halb durchsichtig über der Karte |')
w('| Planmodus mit Ebenen | Plan mit zuschaltbaren Ebenen (Namen, Wege, Gänge, Strom, Wasser, Wärme, Daten, Sicherheit, Rettung, Phase 2) |')
w('| Leitstand | Bildschirm im Büro des Eigentümers und in der Sicherheitszentrale |')
w('| Investorenflug | 90 Sekunden Kamerafahrt über die Karte und durch die Gänge |')
w('| 10.000 animierte Gäste | Gästestrom als Rechnung auf dem Wegenetz (Zahlen je Bereich im Leitstand), sichtbar die Figuren in der Nähe |')
w('| GLB-Export | nicht übertragbar (kein 3D-Modell), steht als Abweichung in den Annahmen |')
w('')

w('## Stufe 1: Daten, Gelände, Wege, Wasser, alle Bauten als Körper, Plan, zu Fuß')
w('')
box('Tabellen des Auftrags ausgelesen, Anzahlen und Flächen gegen den Auftrag geprüft (`tools/park/quelle.py`, `plan.py`)')
box('Raster, 61 Türen und 89 Orte der JSON übernommen')
box('Karte `park` als Zusatzkarte, begehbar, alle Türen erreichbar')
box('731 Kulissenbauten als einzelne Häuser in den Baumassen des Rasters (Dächer nach der Draufsicht)')
box('Plan der Welt mit allen Orten')
w('')
w('**Bereiche**')
for b in D['bereiche']: box(f"{b['name']} ({b['flaeche']} m²)")
box(f"Phase-2-Fläche vorgehalten ({D['phase2']['flaeche']} m²)")
w('')
w('**Plätze**')
for p in D['plaetze']: box(f"{p['name']} ({p['flaeche']} m²)")
w('')
w('**Wege**')
for g in D['wege']: box(f"{g['name']} ({g['breite']} m breit, {at(g['linie'][0])} → {at(g['linie'][-1])})")
w('')
w('**Wasser**')
for g in D['wasser']: box(g['name'])
w('')
w('**Bauten als Körper mit Tür** (Eingang und Vorplatz)')
bauten('eingang')
for name, welt in (('Reich der Maschinen', 'maschinen'), ('Hafenstadt', 'hafen'), ('Dschungelabenteuer', 'dschungel'), ('Polarlichterwelt', 'polar'), ('Betriebshof', 'betriebshof')):
    w('')
    w(f'**Bauten als Körper mit Tür** ({name})')
    bauten(welt)
w('')

w('## Stufe 2: Servicegänge, Räume, Aufzüge, Röntgenblick')
w('')
box(f"Gangnetz als Ebene `park-gaenge`: {len(D['gaenge'])} Teilstücke, 2.203 m, 4 m breit, Farbleitstreifen je Welt, Brandabschnitte mit Toren")
box('Röntgenblick: Gänge, Räume und Leitungen über der Karte')
box('Verkehr unten: Elektrokart selbst fahren, Transporter, Reinigungsmaschinen, Ladestationen im Kart-Depot')
box('Zutritt per Karte, offene Türen melden sich in der Zentrale')
w('')
w('**Zugänge (Treppe und Lastenaufzug, oben als Kulissentür getarnt)**')
for z in D['gang_zugaenge']: box(f"{z['name']} ({at(z['at'])})")
w('')
w('**Fahrzeuglifte**')
for z in D['fahrzeuglifte']: box(f"{z['name']} ({at(z['at'])})")
w('')
w('**Räume unten, eingerichtet und begehbar**')
for r in D['raeume_unten']: box(f"{r['name']} ({at(r['at'])}, {r['b']} × {r['t']} m)")
w('')

w('## Stufe 3: Alle Bahnen und Boote mit Physik und Mitfahren')
w('')
box('Strecken als geschlossene glatte Kurven durch die Verlaufspunkte, Tempo aus Energiebilanz mit Reibung und Luftwiderstand')
box('Lift, Launch, Halt und Bremse als eigene Abschnitte, Wagen folgen einzeln')
box('Blocksicherung: nie zwei Züge im selben Block')
box('Lichtraum 2,5 m, 5 m über Wegen, Stützen nie auf Wegen, in Gebäuden oder im Wasser')
box('Grenzwerte +4,5 g, −1,2 g, 1,2 g seitlich; verschobene Punkte gemeldet')
box('Boote folgen Strömung und Gefälle, der Bootslift hebt senkrecht')
box('Mitfahren in jeder Bahn, jedem Boot, jeder Gondel mit Tempo, Höhe und g-Kraft')
w('')
w('**Fahrgeschäfte (Plätze je Einheit, Abstand, Gäste pro Stunde, Mindestgröße)**')
for z in tab('detailbuch', 'C1')['zeilen']: box(f'{z[0]} ({z[1]} Plätze, alle {z[2]}, {z[3]} pro Stunde, {z[4]})')
for n in ('Mini-Fabrik', 'Der vergessene Tempel', 'Die Eiswand', 'Das Forschungslager'): box(f'{n} (ohne Durchsatz)')
w('')

STUFEN = [
    ('## Stufe 4: Reich der Maschinen fertig gestaltet', 'maschinen', [
        'Fabrikstadt um 1880: Backstein, Gusseisen, Messing, Kupfer, Ruß, Glut; die sechs Farben des Auftrags',
        'Rohrbrücken über den Gassen, Ventile zischen alle 20 Sekunden, alle 5 Minuten großer Dampfstoß am Kesselplatz mit Pfeife',
        'Kesselplatz mit Fotopunkt „Die Schaltzentrale“: Schwungrad 12 m, Kolben und Pleuel gekoppelt',
        'Der Sturz der Maschine: acht Stationen der Fahrt (Wartebereich, Schmelzöfen, Presshammer, Lift durchs Dach, Halt, Sturz, Figuren, Einfahrt)',
        'Volldampf: sieben Stationen der Fahrt (Turbinen, erster Launch im Dunkeln, Ausbruch, Schornsteine, zweiter Launch, Hügel, Korkenzieher)',
        'Mini-Fabrik: Kletterfabrik, drei Rutschen, drehbare Zahnräder, Wasserspiel, Lorenkarussell, Sitzplätze für Eltern',
        'Stahltor: zwei Backsteintürme, sieben Zahnräder, Flügel öffnen in 6 Sekunden mit Dampf; drei Einlassachsen, Wartezone für 800',
        'Die Kohlen-Lore: mobile Grubenwagen', 'Klang und Nachtlicht der Welt (orange-gelb, Feuerschalen, glühende Fenster)']),
    ('## Stufe 5: Hafenstadt mit Hotel', 'hafen', [
        'Nordeuropäischer Hafen: Holz, Backstein, Laternen, Netze, Taue, Masten über den Gassen; Kanäle direkt an den Hauswänden mit Brücken',
        'Leuchtturm der Winde: Gondel dreht beim Aufstieg, Kapitän Sturmwind, nachts Lichtkegel, außerplanmäßig für Hotelgäste',
        'Sturmbucht: fünf Stationen (Bootshaus, Piraten mit Wasserkanonen und Mitspritzen vom Rand, Strudel, Sturm, Trockner), 30 Boote',
        'Die Schmugglergrotte: sieben Szenen bis zum Showdown Schiff gegen Zollboot',
        'Hafenrundfahrt: sechs Szenen an den Ufern (Werft, Fischmarkt, Seemannsbraut, Kartograf, Walbeobachter, Heimkehr)',
        'Abendshow 19:30 Uhr, 15 Minuten, danach alle 15 Minuten eine kurze Projektion',
        'Schatzsuche: Start am Infopunkt Hafen, Hinweise, Rätsel, Belohnung am Hafenbecken',
        'Hafenhotel als Häuserfront des Hafens', 'Klang, Salzluft am Übergang, warme Laternen, Spiegelungen']),
    ('## Stufe 6: Dschungel mit Pyramide', 'dschungel', [
        'Tropen, Ruinen, Ägypten und Afrika: Fels, Pflanzen, Wasserläufe, Bambusbrücken, Hügel',
        'Die Rache der Inka: Heiligtum als Wartebereich, Zug taucht unter den Wartenden durch, vier Inversionen in Felsschluchten',
        'Familienachterbahn: klappriger Forscherzug durch Ruinen',
        'Die Pyramide: Grabkammern mit sieben Szenen', 'Die Pyramide: Wildwasserbahn mit Bootslift und Sturz über die Außenfassade in den See',
        'Der Dschungel-Schweber: Gondeln über den Kronen', 'Der vergessene Tempel: Rundweg mit Bach, Wasserfall, versteckten Szenen, mobile Verkäufer',
        'Klang (Vögel, Wasser, Trommeln), Luftbefeuchter, Nachtlicht Grün und Gold, beleuchteter Wasserfall']),
    ('## Stufe 7: Polarlichterwelt mit Halle und Hotel', 'polar', [
        'Nordisches Holzdorf im Schnee, Feuerschalen, Lichterketten', 'Klimaschleuse: 30 m, Temperatur, Licht und Klang wechseln Schritt für Schritt',
        'Halle: 12.500 m², außen Gletschermassiv, Eingang als Gletscherspalte, immer dunkel, 13 Grad, LED-Polarlicht an der Decke',
        'Wartebereiche beheizt und als Forschungsstation gestaltet, kein Anstehen draußen',
        'Flug über die Arktis: Liegeposition, Projektionen synchron zur Fahrt (Packeis, Eisbären, Gletscherabbruch, Polarnacht, Nordlicht)',
        'Durch das Eis: Lichtadern zeigen den Weg erst im letzten Moment', 'Die Legende des Nordlichts: sechs Szenen',
        'Die Eiswand: Klettern, Hängebrücken, Rutschen', 'Das Forschungslager: vier Mitmachstationen',
        'Hotel Polarforschungsstation außen, direkt an der Halle']),
]
for kopf, welt, punkte in STUFEN:
    w(kopf); w('')
    for p in punkte: box(p)
    w(''); w('**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**')
    bauten(welt); w('')

w('## Stufe 8: Innenräume, Restaurants, Shops, versteckte Unterkünfte')
w('')
w('**Gastronomie (Küche mit Warenaufzug, Spülküche, Kühlzelle, Müllschleuse; Karte laut Detailbuch D)**')
for z in tab('detailbuch', 'D.')['zeilen']: box(f'{z[0]} ({z[1]}): {z[2]}; {z[3]}')
box('Premium-Lounge für 200 Premium-Gäste'); box('App-Vorbestellung mit Abholzeit, Allergene, vegetarisches Gericht in jedem Restaurant')
w(''); w('**Shops**')
for z in tab('detailbuch', 'E.')['zeilen']: box(f'{z[0]}: {z[1]}; {z[2]}')
box('Fotodruck an jeder großen Bahn, Einkäufe ins Hotel oder zum Ausgang')
w(''); w('**Innenaufteilung Halle und Pyramide**')
for r in D['innen']: box(f"{r['name']} ({at(r['at'])}, {r['b']} × {r['t']} m)")
w(''); w('**Hafenhotel, 150 Zimmer**')
for p in ('Lobby als Kontor der Reederei, Terrasse zum Hafen', 'Hotelbar mit Panoramafenster, drei Séparées nur auf Einladung', '105 Standardzimmer (24 m²), 30 Familienzimmer (34 m², Kojenbetten), 15 Suiten (55 m²)',
          'Eigentümersuite mit eigenem Aufzug und Büro', 'Personalflur, Wäscheschacht, Lastenaufzug zum Servicegang', 'Hotelgäste bis 23 Uhr in der Hafenstadt, Übergänge dann geschlossen'): box(p)
w(''); w('**Polarforschungsstation, 80 Zimmer**')
for p in ('Forscherkabinen: Metallwände, Messgeräte, Funkgeräusche, Bullaugen mit Polarlicht', 'Premiumzimmer mit Polarlicht-Glasdecke', 'Temperierter Gang zur Halle, bis 23 Uhr Zugang zur Polarlichterwelt', 'Rettungswege aus jedem Flur ins Freie'): box(p)
w(''); w('**Versteckte Unterkünfte (jede mit zweitem Fluchtweg über den Servicegang, Frischluft, Brandmelder, Notlicht, Notruf)**')
for u in D['unterkuenfte']: box(f"{u['name']} ({u['art']}, {u['preis']} Euro, {at(u['at'])}): {u['text']}")
box('Zwei Reserveräume für weitere Kapseln, leer')
w('')

w('## Stufe 9: Betriebshof, Energie, Wasser, IT, Leitungen')
w('')
bauten('betriebshof')
w(''); w('**Technikräume (Detailbuch G5)**')
for z in tab('detailbuch', 'G5')['zeilen']: box(f'{z[0]}: {z[1]}')
w(''); w('**Netze**')
for n in dict.fromkeys(l['name'] for l in D['leitungen']): box(n)
for p in ('Strom: Trafostation, Ringleitung, zwei Notstromgeneratoren mit 72 Stunden, Photovoltaik', 'Kälte: zwei getrennte Anlagen, jede trägt die volle Last, Abwärme heizt Hotels und Wartebereiche',
          'Wasser: geschlossener Kreislauf für Kanäle, Rafting und Wildwasserbahn, Zisterne, Trink- und Brauchwasser getrennt', 'Netze: Besucher-WLAN und Betriebsnetz getrennt, Zweitsystem, Übernahme in 4 Minuten',
          'Wartung: Sensoren, digitale Akte je Bauteil, 15 Techniker tags, einer nachts; Morgenprüfung jeder Bahn durch zwei Personen', 'Abfall: Müllpresse, Wertstoffe, Speisereste, Abtransport nachts über die Gänge',
          'Verwaltung mit Besprechungsraum und Qualitäts-Dashboard, Drohnenstation auf dem Dach', 'Kantine kostenlos 7 bis 23 Uhr', 'Anlieferung mit Voranmeldung und Ausweisprüfung'): box(p)
w('')

w('## Stufe 10: Gäste, Personal, Tagesablauf, App')
w('')
for p in ('Gäste: Familien, Paare, Gruppen mit Zielen, Hunger, Müdigkeit, Budget; buchen Zeitfenster, warten, essen, kaufen, Toilette',
          'Verteilung am Spitzentag: 4.100 Gassen und Plätze, 3.600 Wartebereiche, 900 Fahrgeschäfte, 900 Restaurants, 500 Shops, Hotels, Service; Einlassstopp bei 10.000',
          'Gedränge: ab 2 Personen pro m² gelb, ab 4 rot, dann Umleitung'): box(p)
w(''); w('**Personal zur Mittagsspitze (395, Detailbuch H)**')
for z in tab('detailbuch', 'H.')['zeilen'][:-1]: box(f'{z[0]}: {z[2]} ({z[1]})')
for p in ('Schichten Früh 6:30 bis 15:00, Haupt 9:00 bis 18:00, Spät 13:00 bis 22:00, Nacht 22:00 bis 7:00; nachts 60 Personen', 'Kleidung je Welt (Detailbuch G3), Präventionsteam in Zivil', 'Leitstand meldet unterbesetzte Stationen'): box(p)
w(''); w('**Tagesablauf**')
for p in ('5:00 Anlieferung', '6:30 Frühschicht zieht sich um und fährt durch die Gänge', '7:00 Frühstück in drei Cafés, Bahnprüfung mit Leerfahrt', '8:30 Betriebsleiter geht den Park ab', '9:00 Tor öffnet', '12:00 Mittagsspitze, mobile Stände',
          '18:00 Laternen und Feuerschalen', '19:30 Abendshow, 20:00 Parkschluss', '22:00 Restaurants im Reich der Maschinen schließen, 23:00 Hotelgäste verlassen die Welten', 'Nachts Reinigung, Nachschub, Müll, Wartung, Evakuierungsübung, Drohnenrunde'): box(p)
w(''); w('**Abläufe hinter den Kulissen**')
for p in ('Weg der Ware in sieben Schritten, Meldebestand löst Bestellung aus', 'Weg der Wäsche und Kostüme', 'Verkehr unten: Rechtsverkehr, Vorrang Rettung, Sicherheit, Technik, Ware, Reinigung, Umleitung bei Ausfall'): box(p)
w(''); w('**Service und App**')
for p in ('Vier Informationspunkte mit Kinderwarteraum; kostenlos Pflaster, Sonnencreme, Ladekabel, Regenponchos; Kinderwagenparkplatz', '18 Toilettenanlagen, Reinigung alle 20 Minuten', '15 mobile Stände von 12 bis 14 Uhr',
          'Virtuelle Warteschlange: Nachricht 10 Minuten vorher, höchstens 15 Minuten echtes Anstehen', 'Premium Day (45 Euro, 200 Gäste, eigener Zugang, Lounge)', 'VIP (200 Euro, 5 Plätze, Begleitung, Tour durch Gänge und Zentrale)',
          'App als Bedienfeld: Tickets, Zeitfenster, Live-Wartezeiten, Navigation, Essen vorbestellen, Reservierung, Schatzsuche, Onride-Fotos, Chat', 'Onride-Kameras an je zwei Punkten jeder großen Achterbahn',
          'Preise: 59, 42, 185, Jahreskarte 150, Parken 6 Euro', 'Beschwerden: Antwort vor Ort in 15 Minuten', 'Parkplatz: 3.500 Stellplätze, 200 Ladepunkte, Bushalt mit drei Buchten, Hotel- und Personalparkplätze mit Schranke'): box(p)
w('')

w('## Stufe 11: Sicherheit, Medizin, Rettung, Ereignisse, Leitstand')
w('')
for p in ('Sicherheitszentrale: Lagewand, 5 Personen je Schicht, 24 Stunden, eigener Notstrom', 'Bereitschaftsteam 10 (Räume 1 bis 3, zwei Karts je Raum, unter 60 Sekunden an jedem Punkt)', 'Standardsicherheit 20 je Schicht (4, 3, 4, 4, 3, 2)',
          'Präventionsteam 20 in Zivil, 5 je Welt', 'Notfall- und Evakuierungsteam 12', 'Technik: Kameras auch in den Gängen, Meldung von Stürzen, Gedränge, verlassenen Gegenständen, ein Mensch entscheidet; Personenzählung; zwei Drohnen, die nur melden; Zaun 2,80 m; zwei Patrouillenwagen; Poller; Sichtschutz',
          'Alarmstufen Grün, Gelb, Rot', 'Ringstraße 6,7 m, Hauptgassen für Rettungsfahrzeuge frei', 'Hubschrauberlandeplatz, eigener Notarztwagen', 'Zwei medizinische Stationen, Erste-Hilfe-Raum je Welt, 4 Sanitäter, unter 3 Minuten',
          'Brandschutz: Sprinkler, Wassernebel in Halle und Pyramide, Rauchabzug, Brandabschnitte, Hydranten', 'Evakuierung der Bahnen über Stege, Treppen, Notausstiege (8, 12, sonst 6 Minuten), Fernabschaltung und Notstopp',
          'Leitstand: Status jeder Bahn, Fernstopp, Gäste je Bereich, Wartezeiten, Personal, Energie, Wasser, Lager, Alarmstufe, Ereignisse, Tagesumsatz und Auslastung'): box(p)
w(''); w('**Sektortore (schließen in 8 Sekunden, Fluchttüren von beiden Seiten ohne Schlüssel)**')
for t in D['sektortore']: box(f"{t['name']} ({at(t['at'])})")
w(''); w('**Notausgänge mit eigener beleuchteter Notgasse (3 m)**')
for p in D['notausgaenge']: box(f'Notausgang {at(p)}')
w(''); w('**Sammelplätze und Serviceeingänge**')
for t in D['sammelplaetze'] + D['serviceeingaenge']: box(f"{t['name']} ({at(t['at'])})")
w(''); box(f"{len(D['defibrillatoren'])} Defibrillatoren an den Orten des Auftrags"); box(f"{len(D['tourniquets'])} Tourniquet-Spender an den Orten des Auftrags")
w(''); w('**Ereignisse als Ablauf (Detailbuch I), jedes läuft bis zum Ende**')
for p in ('Verlorenes Kind (nie per Lautsprecher)', 'Bahnstillstand mit Evakuierung', 'Medizinischer Notfall mit Landung der Luftrettung', 'Gewitter (Warnung bei 20 km)', 'Stromausfall mit Notstrom', 'Rohrbruch im Servicegang',
          'Ausfall einer Kälteanlage', 'Überfüllte Gasse mit Umleitung', 'Vollständige Räumung (vier Sammelplätze, Zielzeit 25 Minuten)'): box(p)
w('')

w('## Stufe 12: Licht, Wetter, Klang, Jahreszeiten, Phase 2, Flughafen-Lounge')
w('')
for p in ('Uhrzeit und Wetter: Sonne, Regen, Gewitter, Schnee; nasses Pflaster spiegelt', 'Nach Parkschluss: Laternen niedrig, schwarzes Kanalwasser, Leuchtturm dreht', 'Klang je Welt mit weichen Übergängen, Fahrgeräusche, Stimmen, Funk in den Gängen, Stummschalter',
          'Halloween: bis 23 Uhr, Reich der Maschinen als Horrorzone, Nebel, Darsteller, 40 Zusatzkräfte', 'Wintertraum: Hafenstadt im Schnee, Weihnachtsmarkt, Heizstrahler', 'Frühlingserwachen: Blüten im Dschungel, Schulprogramme', 'Nachtpark: Sommernächte 18 bis 24 Uhr',
          'Flughafen-Lounge Frankfurt: eigene Szene, 300 m², Vorschau aller Welten, Buchung, Check-in, Transfer'): box(p)
w(''); w('**Übergänge zwischen den Welten (Detailbuch B), Klang und Licht blenden über die Weglänge**')
for z in tab('detailbuch', 'B.')['zeilen']: box(f'{z[0]}: {z[1]}')
w(''); w('**Phase 2 „Die Naturgewalt“ (umschaltbar)**')
for p in ('Hypercoaster 75 m', 'Launch Tower im Felsschlot', 'Höhlenfahrt mit Geysiren und Biolumineszenz', 'Felsenbahn für Familien', 'Hotel im Fels, 80 Zimmer (50, 18, 12)', 'Restaurants Grotte, Felsplateau, Hinter dem Wasserfall', 'Reicht die Fläche nicht, zeigen, wie viel fehlt'): box(p)
w('')

w('## Stufe 13: Leistung, Selbsttest, Abnahmeliste')
w('')
for p in ('Bildrate auf Laptop und Smartphone gemessen (Firefox), keine Fehler in der Konsole', 'Selbsttest mit echten Messwerten als Testlauf (`test/park/`)', 'Abnahmeliste Punkt für Punkt mit „fertig“ oder „fehlt“', 'Zweiter Durchgang: beide Dokumente erneut Zeile für Zeile gegen die Welt',
          'Abgabe: Startanleitung, Annahmen, Abweichungen, bekannte Schwächen, drei Verbesserungen mit der größten Wirkung'): box(p)
w('')

w('## Abnahme: die 24 Punkte des Auftrags')
w('')
w('Wortlaut des Auftrags, dahinter in Klammern, wie der Punkt in dieser Welt gemessen wird.')
w('')
ABNAHME = [
    ('Alle Bauten aus den Tabellen am richtigen Ort, keine Überschneidung', 'Test über Karte und Ortsverzeichnis gegen `daten.json`'),
    ('Jeder Eingang zu Fuß erreichbar, alle Hauptwege stufenlos', 'Suche über die Felder der Karte von jedem Türfeld zum Stahltor'),
    ('Gassen und Plätze zusammen 24.600 m², keine Stelle schmaler als 3,5 m', 'Fläche und Engstellen aus den begehbaren Feldern gerechnet'),
    ('10.000 Gäste laufen eine Stunde ohne Stau über 4 Personen pro m²', 'Gästestrom als Rechnung auf dem Wegenetz, Höchstwert je Abschnitt gemessen'),
    ('Alle 7 Schienenbahnen geschlossen, fahren die volle Runde, Grenzwerte eingehalten', 'Fahrphysik im Testlauf, g-Werte je Bahn'),
    ('Lichtraum frei, Stützen richtig, Blocksicherung hält', 'Abstände der Strecken zu Wegen und Bauten, Blocklauf über eine Stunde'),
    ('Kapazität aller 14 Fahrgeschäfte zusammen 10.630 Gäste pro Stunde', 'Summe aus Plätzen und Abfahrten der laufenden Fahrgeschäfte'),
    ('Alle Boote, Gondeln und der Gyro Tower fahren', 'Lauf jeder Anlage im Test und in der Welt'),
    ('Gangnetz zusammenhängend, alle 23 Zugänge und 4 Lifte funktionieren', 'Suche über die Ebene `park-gaenge`, jeder Zugang führt hinauf und hinunter'),
    ('Alle Räume unten eingerichtet', 'jeder Raum hat Möbel, Orte und etwas, das man dort tun kann'),
    ('Beide Hotels mit 150 und 80 Zimmern', 'gezählte Zimmer im Ortsverzeichnis'),
    ('Fünf Signature-Unterkünfte und sechs Kapseln versteckt, mit zweitem Fluchtweg', 'jede Unterkunft hat zwei Türen, eine zum Servicegang'),
    ('Alle Restaurants, Bars, Cafés und Shops eingerichtet', 'jeder Betrieb hat Raum, Karte oder Sortiment und Personal'),
    ('Strom, Notstrom, Wasser, Wärme, Kälte und Daten verbunden, Ausfalltest bestanden', 'Netze als Graph, Ausfall je Netz durchgespielt'),
    ('Warenfluss: Anlieferung, Zentrallager, Teillager, Küche', 'Ablauf über einen Tag im Test, Bestände je Lager'),
    ('Personal arbeitet nach Schichtplan, 24-Stunden-Lauf ohne Fehler', 'Lauf der Uhr über einen ganzen Tag, Besetzung je Station'),
    ('Bereitschaftsteam erreicht jeden Punkt in 60 Sekunden, sonst Punkte nennen', 'Wegzeit mit dem Kart durch die Gänge zu jedem begehbaren Feld'),
    ('18 Defibrillatoren, 12 Tourniquet-Spender, 18 Toiletten, 4 Infopunkte, 2 Stationen', 'gezählt im Ortsverzeichnis'),
    ('Zehn Notausgänge mit Notgassen, Evakuierung mit 10.000 Gästen simuliert, Zeit gemessen', 'Gästestrom zu den Ausgängen, Zeit bis leer'),
    ('Kein Sektortor schließt Gäste ein', 'bei geschlossenen Toren bleibt jedes begehbare Feld mit einem Ausgang verbunden'),
    ('Alle acht Ereignisse laufen bis zum Ende', 'jedes Ereignis im Test vom Auslöser bis zum Abschluss'),
    ('Vier Jahreszeiten, Phase 2 und Flughafen-Lounge umschaltbar', 'Schalter im Leitstand, Bildschichten je Jahreszeit'),
    ('Alle acht Ansichten funktionieren, auch am Smartphone', 'Durchlauf im Firefox in Handygröße'),
    ('Bildrate erreicht, keine Fehler in der Konsole', 'Messung im Firefox'),
]
for i, (text, wie) in enumerate(ABNAHME, 1): box(f'{i} {text} ({wie})')
w('')

if __name__ == '__main__':
    if ZIEL.exists() and '--neu' not in sys.argv: sys.exit(f'{ZIEL} gibt es schon (mit --neu überschreiben)')
    ZIEL.parent.mkdir(parents=True, exist_ok=True)
    ZIEL.write_text('\n'.join(o), encoding='utf-8')
    print(ZIEL, sum(1 for z in o if z.startswith('- [ ]')), 'Punkte')
