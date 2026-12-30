# STAND: Freizeitpark „Imaginelane“ als Welt in Rüther GO (Februar 2027)

Quelle: `prompt-3d-gesamtpark.md` und `imaginelane-detailbuch.md` (liegen außerhalb des Repos unter `D:/GPTDev/ruetherpokemon/park-quelle/`),
Verbindlich für Lage und Maße: `tools/park/data/imaginelane-karte.json` (Raster 560 × 560 Felder zu 1,28 m, Türen, Orte, Gänge, Bahnen).
Tabellen des Auftrags maschinell ausgelesen nach `tools/park/daten.json` (`tools/park/quelle.py`). Annahmen und Abweichungen: `docs/park/ANNAHMEN.md`.
Abgehakt wird nur, was gebaut **und** geprüft ist. Nach einer Unterbrechung zuerst diese Datei lesen und beim nächsten Schritt weitermachen.

## Lage

Stand 29.12.2026, die drei Stränge `pk-bau`, `pk-bau-sim` und `pk-bau-bild` sind zusammengeführt. Dieser Abschnitt wird überschrieben, nicht verlängert; was war, steht in den Commits.

**Steht und ist geprüft**

- **Karten:** alle 82 in `js/park/karten/`, `js/park/orte/`, `art/park/` (132,9 MB, davon `park` 107,9). 1.387 Orte. Die Ibiza-Welt enthält keine Park-Karte mehr.
- **Türen:** 61 Haustüren, 27 Treppen und Lifte in die Gänge, 18 Toiletten auf eine Karte, Notausgänge, 13 Unterkünfte mit Zugang und Fluchtweg. Jede führt an ihr Feld und zurück; `test/park/rundgang.test.mjs`
  geht durch alle 366 Türfelder. In Firefox (412 × 780) alle 82 Karten angesehen, dazu verborgene Türen, Toiletten und Gebäudetüren angetippt: kein Seitenfehler, keine fehlende Datei. Wer ankommt, steht höchstens zwei Schritte von der Tür.
- **Personalbereiche:** 74 Bereiche auf 17 Karten, rund um die Uhr besetzt (`js/park/personal.js`). Ohne Generalschlüssel wird man angesprochen und hinausgebracht. Ablösung um 18 Uhr ohne Lücke und ohne Doppelte, Sätze nach Uhr und Haus.
- **Versteckte Türen:** 13 Zugänge und 13 Fluchttüren, jede zu sehen und anzutippen: 24 als Bild zur Laufzeit (`tools/park/verstecke.py`), Regal und Steinwand der Pyramide gemalt.
- **Rahmen der zweiten Welt:** Füllung, Grundpaket, Einstieg über „Project Stealth“ und ab 1.2.2027 über das Charter-Ziel, Ansicht in 1,28 m je Feld.
- **Rechenkerne** der Simulation: `bahnen`, `gaeste`, `betrieb`, `netze`, `sicherheit`, `leitung`, dazu der Verbund `js/park/sim/bund.js`. 10.000 Gäste um 12 Uhr am Spitzentag. Der Verbund läuft im Spiel (`js/park/simwelt.js`); was die Welt daraus zeigt: `docs/park/welt.md`, „Was die Welt von der Simulation zeigt“.
- **Bild:** Nachtlicht der vier Welten, Kunst- und Notlicht unter der Erde, Wald und Felder rings um die Karte, Rauch, Dampf, Feuer, Wasser, Februarwetter mit Schauern, liegendem Schnee, Frostnebel und dem Gewitter in fünf Akten (`docs/park/bild.md`).
  Nach jeder Änderung an der Karte `park` die Lagen neu backen (`tools/park/wetterkarte.py`), sonst liegt der Schnee auf dem alten Stand.
- **Bildrate** in Firefox auf diesem Rechner, zweifache Pixeldichte, beim Laufen: 60 Bilder je Sekunde an Eingang, Hafen, Dschungel und in den Gängen, wenn sonst nichts läuft; unter Fremdlast 33 bis 39, der Pool auf Ibiza mit derselben Messung 36 bis 37.

**Nächster Schritt:** die 22 Inhalts-Pakete (`docs/park/welt.md`, „Pakete“). Bis dahin sind die Räume eingerichtet und begehbar, zu tun gibt es darin noch nichts.

**Bekannte Fehler und Lücken**

- Die Lounge ist eine Einbahnstraße: Der Ausgang führt an das Startfeld des Parks, aus dem Park führt keine Tür zurück (das Paket `einzug` oder `lounge` braucht sie).
- Bereitschaftsteam unter 60 Sekunden nur im Park und nur, solange er offen ist (`docs/park/sim-sicherheit.md`).
- Auf der Terrasse des Hafenhotels regnet und schneit es nicht, die Fenster der Innenräume zeigen kein Wetter, Stromausfälle einzelner Orte sieht man nicht.
- Der Kinderwagenparkplatz an den Informationen Hafen und Maschinen fehlt.
- 506 Häuser und 161 Felsmassive statt der 731 Kulissenbauten des Auftrags (`docs/park/karte.md`, „Häuser“).
- Am Handy hat den Park noch niemand gespielt.

**Entscheidungen:** `docs/park/ANNAHMEN.md`. **Fehlt von außen:** nichts.

## Übertragung: 3D-Auftrag → Welt wie Ibiza

Sebi am 28.12.2026: „Soll an sich Konzept wie Ibiza sein von Map-Design usw. … Karte soll wie Ibiza sein vom Design her.“ Der Auftrag
beschreibt ein Three.js-Modell; gebaut wird dieselbe Anlage als gebackene Pixel-Welt im Rahmen der Ibiza-Welt (`docs/ibiza-welt.md`).

| Im Auftrag | In Rüther GO |
|---|---|
| Three.js, 1 Einheit = 1 m | gebackene Karte, 1 Feld = 1,28 m, 560 × 560 Felder für 716,8 × 716,8 m (das Raster der JSON), Höhe als Zahl an Strecken und Ebenen |
| Module config, geo, gelaende … | `tools/park/` (Backstraße), Zusatzkarten `park` und `park-*`, Pakete der Park-Welt |
| `config.ts` | `tools/park/data/imaginelane-karte.json` (Geometrie), `tools/park/daten.json` (Tabellen) und eine Datei mit Preisen, Zeiten, Personal im Park-Paket |
| Zu Fuß | die Gruppe läuft wie auf Ibiza |
| Mitfahren | einsteigen an der Station, die Ansicht fährt mit, Anzeige von Tempo, Höhe und g-Kraft |
| Hinter den Kulissen | eigene Ebene `park-gaenge` unter der Karte, getarnte Türen, Aufzüge, Kart |
| Drohne, Übersicht | Plan der Welt (gebackene Übersicht) mit freiem Ausschnitt |
| Röntgenblick | Ebene der Gänge, Räume und Leitungen halb durchsichtig über der Karte |
| Planmodus mit Ebenen | Plan mit zuschaltbaren Ebenen (Namen, Wege, Gänge, Strom, Wasser, Wärme, Daten, Sicherheit, Rettung, Phase 2) |
| Leitstand | Bildschirm im Büro des Eigentümers und in der Sicherheitszentrale |
| Investorenflug | 90 Sekunden Kamerafahrt über die Karte und durch die Gänge |
| 10.000 animierte Gäste | Gästestrom als Rechnung auf dem Wegenetz (Zahlen je Bereich im Leitstand), sichtbar die Figuren in der Nähe |
| GLB-Export | nicht übertragbar (kein 3D-Modell), steht als Abweichung in den Annahmen |

## Stufe 1: Daten, Gelände, Wege, Wasser, alle Bauten als Körper, Plan, zu Fuß

- [x] Tabellen des Auftrags ausgelesen, Anzahlen und Flächen gegen den Auftrag geprüft (`tools/park/quelle.py`, `plan.py`; gegen die JSON: `test/park/karte.test.mjs`)
- [x] Raster, 61 Türen und 89 Orte der JSON übernommen
- [x] Karte `park` als Zusatzkarte, begehbar, alle Türen erreichbar (Türen ohne Innenraum sind Kulisse)
- [ ] 731 Kulissenbauten als einzelne Häuser in den Baumassen des Rasters (Dächer nach der Draufsicht) (gebaut: 506 Häuser und 161 Felsmassive, die 731 des Auftrags sind nicht erreicht; `docs/park/karte.md`, „Häuser“)
- [x] Plan der Welt mit allen Orten (122 Einträge; Betriebshof und Personalparkplatz stehen mit Absicht nicht darin)

**Bereiche**
- [x] Reich der Maschinen (51622 m²)
- [x] Hafenstadt des 19. Jahrhunderts (37530 m²)
- [x] Dschungelabenteuer (55611 m²)
- [x] Polarlichterwelt (27819 m²)
- [x] Betriebshof (6234 m²)
- [x] Phase-2-Fläche vorgehalten (24310 m²) (abgesteckt)

**Plätze**
- [x] Kesselplatz (1488 m²)
- [x] Fabrikhof (1266 m²)
- [x] Tempelplatz (1012 m²)
- [x] Dorfplatz (1072 m²)
- [x] Hansaplatz (542 m²)
- [x] Verteilerplatz (3027 m²)

**Wege**
- [x] Dampfgasse (9.5 m breit, 358/504 → 327/399)
- [x] Schlackengasse (8.2 m breit, 325/394 → 215/334)
- [x] Hinterhofgasse (6.4 m breit, 281/408 → 344/460)
- [x] Seitengasse Reich der Maschinen (6.4 m breit, 274/426 → 263/438)
- [x] Ventilgasse (8.2 m breit, 327/392 → 361/288)
- [x] Kohlengasse (8.2 m breit, 329/394 → 421/377)
- [x] Seitengasse Reich der Maschinen (6.4 m breit, 366/388 → 357/470)
- [x] Schmugglertor (8.2 m breit, 215/334 → 197/282)
- [x] Ankergasse (7.8 m breit, 237/222 → 227/137)
- [x] Netzmachergasse (8.2 m breit, 267/253 → 327/206)
- [x] Seitengasse Hafenstadt (6.4 m breit, 284/242 → 264/282)
- [x] Teergasse (6.4 m breit, 193/260 → 227/137)
- [x] Seitengasse Hafenstadt (5.6 m breit, 240/188 → 197/190)
- [x] Lotsengang (5.6 m breit, 255/170 → 292/222)
- [x] Pfad der Ahnen (8.2 m breit, 327/206 → 405/228)
- [x] Schlucht (8.2 m breit, 361/288 → 405/228)
- [x] Tempelring (7.8 m breit, 405/228 → 370/168)
- [x] Seitengasse Dschungelabenteuer (6.4 m breit, 405/132 → 413/120)
- [x] Eisspalte (8.2 m breit, 494/237 → 517/287)
- [x] Der vergessene Tempel (5.6 m breit, 348/179 → 385/146)
- [x] Seitengasse Dschungelabenteuer (5.6 m breit, 494/237 → 535/245)
- [x] Nordlichtgasse (8.2 m breit, 517/287 → 421/377)
- [x] Gletscherspalte (9.5 m breit, 508/305 → 517/333)
- [x] Zugang Gießhalle (6.4 m breit, 236/364 → 217/366)
- [x] Zugang Volldampf (6.4 m breit, 358/468 → 381/468)
- [x] Zugang Pyramide (7.8 m breit, 408/224 → 424/212)
- [x] Zugang Polarhotel (6.4 m breit, 517/300 → 528/300)

**Wasser**
- [x] Hafenbecken
- [x] Kanal Ost
- [x] Kanal West

**Bauten als Körper mit Tür** (Eingang und Vorplatz)
- [x] Kassen · Gästeservice (325/512, 15 × 11 m, 6.0 m hoch)
- [x] Medizinische Station 1 (391/512, 15 × 11 m, 6.0 m hoch)
- [x] Besucherparkplatz (358/629, 650 × 157 m)
- [x] Parkplatz Hafenhotel (83/199, 63 × 45 m)
- [x] Parkplatz Polarhotel (641/300, 54 × 45 m)
- [x] Personalparkplatz (641/455, 76 × 45 m)

**Bauten als Körper mit Tür** (Reich der Maschinen)
- [x] Gießhalle · Der Sturz der Maschine (196/379, 67 × 45 m, 22.0 m hoch)
- [x] Turbinenhalle · Multi-Launch Coaster (412/473, 64 × 40 m, 18.0 m hoch)
- [x] Mechanikerladen (300/461, 15 × 15 m, 6.9 m hoch)
- [x] Schornstein-Lounge (335/433, 14 × 13 m, 12.0 m hoch)
- [x] Der Dampfkessel (300/412, 15 × 13 m, 9.0 m hoch)
- [x] Kesselhaus (356/409, 23 × 19 m, 8.5 m hoch)
- [x] Walzwerk (262/379, 22 × 17 m, 8.5 m hoch)
- [x] Toiletten Maschinen (290/453, 10 × 9 m, 6.9 m hoch)
- [x] Wartebereich Der Sturz der Maschine (227/382, 20 × 20 m, 12.0 m hoch)
- [x] Wartebereich Volldampf (379/434, 17 × 16 m, 9.0 m hoch)
- [x] Premium-Lounge (345/367, 15 × 12 m, 9.0 m hoch)
- [x] Information Maschinen · Kinderwarteraum (319/441, 13 × 10 m, 8.0 m hoch)
- [x] Toiletten Schlackengasse (250/396, 10 × 9 m, 7.0 m hoch)
- [x] Toiletten Kohlengasse (391/383, 10 × 9 m, 6.0 m hoch)
- [x] Toiletten Verteilerplatz (303/475, 11 × 10 m, 7.0 m hoch)
- [x] Toiletten Ventilgasse (321/348, 10 × 9 m, 6.0 m hoch)
- [x] Toiletten Hinterhof (278/443, 10 × 9 m, 6.0 m hoch)
- [x] Stahltor (358/494, 27 × 8 m, 14.0 m hoch)
- [x] Kühlhaustor (427/372, 19 × 9 m, 6.5 m hoch)
- [x] Mini-Fabrik (258/450, 48 × 34 m)
- [x] Die Schaltzentrale (327/395, 22 × 18 m)
- [x] Kesselplatz (325/394, 46 × 41 m)

**Bauten als Körper mit Tür** (Hafenstadt)
- [x] Die Schmugglergrotte (289/299, 81 × 46 m, 15.0 m hoch)
- [x] Hafenhotel (161/187, 222 × 53 m, 19.0 m hoch)
- [x] Kapitänskajüte (213/215, 17 × 13 m, 13.0 m hoch)
- [x] Markthalle am Kai (275/267, 16 × 13 m, 10.0 m hoch)
- [x] Hafenkneipe (189/234, 15 × 13 m, 11.0 m hoch)
- [x] Die Schiffskammer (218/298, 14 × 12 m, 10.0 m hoch)
- [x] Kontorhaus · Anleger Hafenrundfahrt (261/221, 14 × 13 m, 13.0 m hoch)
- [x] Station Sturmbucht (197/300, 12 × 10 m, 9.0 m hoch)
- [x] Eiskiosk am Leuchtturm (237/295, 8 × 7 m, 6.0 m hoch)
- [x] Toiletten Hafen (253/196, 10 × 9 m, 7.0 m hoch)
- [x] Information Hafen · Kinderwarteraum (189/280, 10 × 8 m, 9.0 m hoch)
- [x] Toiletten Teergasse (177/231, 9 × 9 m, 7.0 m hoch)
- [x] Toiletten Hansaplatz (239/154, 9 × 7 m, 7.0 m hoch)
- [x] Toiletten Netzmachergasse (298/208, 10 × 9 m, 7.0 m hoch)
- [x] Toiletten Hafenbecken (254/290, 10 × 9 m, 7.0 m hoch)
- [x] Schmugglertor (217/336, 17 × 9 m, 11.0 m hoch)
- [x] Leuchtturm der Winde (233/262, 17 × 17 m, 65.0 m hoch)
- [x] Hafenbecken (230/256, 64 × 57 m)
- [x] Sturmbucht · Der Zorn der See (170/308, 59 × 54 m)
- [x] Hafenrundfahrt (159/212, 121 × 52 m)
- [x] Hansaplatz (225/143, 31 × 25 m)

**Bauten als Körper mit Tür** (Dschungelabenteuer)
- [x] Die Pyramide (454/188, 63 × 63 m, 40.0 m hoch)
- [x] Station Die Rache der Inka (414/110, 40 × 16 m, 10.0 m hoch)
- [x] Station Familienachterbahn (536/236, 29 × 11 m, 6.0 m hoch)
- [x] Dschungelcamp (387/251, 19 × 16 m, 8.0 m hoch)
- [x] Expeditionscafé (354/165, 15 × 11 m, 7.0 m hoch)
- [x] Station Dschungel-Schweber (398/191, 15 × 12 m, 8.0 m hoch)
- [x] Toiletten Dschungel (462/263, 11 × 9 m, 6.0 m hoch)
- [x] Information Dschungel · Kinderwarteraum (426/253, 13 × 10 m, 7.0 m hoch)
- [x] Medizinische Station 2 (490/252, 16 × 11 m, 7.0 m hoch)
- [x] Toiletten Schlucht (376/261, 10 × 9 m, 6.0 m hoch)
- [x] Toiletten Tempelring (499/166, 10 × 9 m, 6.0 m hoch)
- [x] Toiletten Ahnenpfad (336/190, 10 × 9 m, 6.0 m hoch)
- [x] Toiletten Pyramide (431/129, 10 × 9 m, 6.0 m hoch)
- [x] Tunnel zur Schlucht (360/293, 16 × 11 m, 10.0 m hoch)
- [x] Wurzeltunnel (321/207, 16 × 12 m, 10.0 m hoch)
- [x] Der vergessene Tempel (339/156, 57 × 37 m)
- [x] Tempelplatz (404/230, 40 × 32 m)

**Bauten als Körper mit Tür** (Polarlichterwelt)
- [x] Polarlichterhalle (522/386, 113 × 111 m, 24.0 m hoch)
- [x] Hotel Polarforschungsstation (554/302, 56 × 43 m, 14.0 m hoch)
- [x] Polarimbiss · Forscherlunch (464/317, 11 × 10 m, 7.0 m hoch)
- [x] Arktisches Café (488/287, 14 × 9 m, 7.0 m hoch)
- [x] Die Arktisstation (486/313, 14 × 11 m, 7.0 m hoch)
- [x] Restaurant Forschungsstation (450/322, 15 × 10 m, 9.0 m hoch)
- [x] Information Polar · Kinderwarteraum (499/324, 13 × 10 m, 7.0 m hoch)
- [x] Toiletten Dorfplatz (473/296, 10 × 8 m, 6.0 m hoch)
- [x] Toiletten Polar (436/350, 10 × 8 m, 6.0 m hoch)
- [x] Klimaschleuse (516/269, 30 × 15 m, 11.0 m hoch)
- [x] Dorfplatz (507/304, 39 × 34 m)

**Bauten als Körper mit Tür** (Betriebshof)
- [x] Verwaltung (470/463, 27 × 16 m, 16.0 m hoch)
- [x] Mitarbeiterkantine (499/463, 29 × 16 m, 6.0 m hoch)
- [x] Zentralwerkstatt (531/461, 27 × 18 m, 9.0 m hoch)
- [x] Sanität · Parkfeuerwehr (561/459, 25 × 13 m, 7.0 m hoch)
- [x] Anlieferung · Rampe zum Zentrallager (474/489, 34 × 15 m, 9.0 m hoch)
- [x] Energiezentrale · Wäscherei (507/489, 29 × 15 m, 9.0 m hoch)
- [x] Hubschrauberlandeplatz (551/482, 21 × 21 m)

## Stufe 2: Servicegänge, Räume, Aufzüge, Röntgenblick

- [x] Gangnetz als Ebene `park-gaenge`: 49 Teilstücke, 2.203 m, 4 m breit, Farbleitstreifen je Welt, Brandabschnitte mit Toren
- [x] Röntgenblick: Gänge, Räume und Leitungen über der Karte (gaenge-raeume „Röntgenblick“, „Plan-Ebenen: sieben Ebenen“)
- [x] Verkehr unten: Elektrokart selbst fahren, Transporter, Reinigungsmaschinen, Ladestationen im Kart-Depot (gaenge-kart „Jedes der sieben Fahrzeuge“, gaenge-fahren „Verkehr“, Ladestationen im Kart-Depot)
- [x] Zutritt per Karte, offene Türen melden sich in der Zentrale (gaenge-raeume „Zutritt“, „Buch und offene Türen“, „Defekter Leser“, „Leser: An allen 27 Zugängen“, „Protokoll“: neunzig Tage)

**Zugänge (Treppe und Lastenaufzug, oben als Kulissentür getarnt; jede führt an ihr Feld und zurück, `test/park/rundgang.test.mjs`)**
- [x] Sicherheitszentrale (336/240)
- [x] Verwaltung (470/463)
- [x] Mitarbeiterkantine (500/463)
- [x] Energiezentrale (507/488)
- [x] Zentrallager (475/488)
- [x] Gießhalle (202/392)
- [x] Turbinenhalle (412/472)
- [x] Kesselhaus (352/417)
- [x] Dampfkessel (289/394)
- [x] Haupteingang (358/493)
- [x] Sturmbucht (188/305)
- [x] Schmugglergrotte (287/302)
- [x] Markthalle (276/269)
- [x] Kapitänskajüte (231/213)
- [x] Hafenhotel (199/137)
- [x] Die Rache der Inka (412/110)
- [x] Pyramide (448/206)
- [x] Dschungelcamp (379/249)
- [x] Familienachterbahn (535/231)
- [x] Polarlichterhalle (504/361)
- [x] Polarhotel (551/318)
- [x] Polarimbiss (470/318)
- [x] Sanität (560/459)

**Fahrzeuglifte**
- [x] Reich der Maschinen (237/417)
- [x] Hafenstadt (260/179)
- [x] Dschungel (408/249)
- [x] Polarlichterwelt (504/430)

**Räume unten, eingerichtet und begehbar**
- [x] Sicherheitszentrale · 24 Stunden besetzt (330/249, 18 × 12 m)
- [x] Bereitschaftsraum 1 · 4 Kräfte (330/230, 18 × 12 m)
- [x] Büro des Eigentümers (349/249, 15 × 12 m)
- [x] Serverraum (344/228, 4 × 8 m)
- [x] Bereitschaftsraum 2 · 3 Kräfte (369/482, 15 × 11 m)
- [x] Bereitschaftsraum 3 · 3 Kräfte (515/427, 16 × 11 m)
- [x] Zentrallager · Kühl, Tiefkühl, Trocken, Getränke (413/484, 53 × 17 m)
- [x] Teillager Maschinen (269/425, 18 × 10 m)
- [x] Teillager Hafen (272/189, 16 × 11 m)
- [x] Teillager Dschungel (430/257, 18 × 10 m)
- [x] Teillager Polar (516/375, 17 × 10 m)
- [x] Kältezentrale · zwei getrennte Anlagen (491/388, 19 × 13 m)
- [x] Wasseraufbereitung · Pumpen · Zisterne (229/312, 21 × 16 m)
- [x] Umkleiden · Pausenräume (458/487, 20 × 11 m)
- [x] Kart-Depot · Ladestation (484/470, 18 × 8 m)
- [x] Achterbahnwerkstatt (217/405, 22 × 12 m)
- [x] Beruhigungsraum Maschinen (310/424, 11 × 8 m)
- [x] Beruhigungsraum Hafen (268/228, 8 × 9 m)
- [x] Beruhigungsraum Dschungel (399/239, 10 × 8 m)
- [x] Beruhigungsraum Polar (512/340, 10 × 9 m)

## Stufe 3: Alle Bahnen und Boote mit Physik und Mitfahren

- [ ] Strecken als geschlossene glatte Kurven durch die Verlaufspunkte, Tempo aus Energiebilanz mit Reibung und Luftwiderstand
- [ ] Lift, Launch, Halt und Bremse als eigene Abschnitte, Wagen folgen einzeln
- [ ] Blocksicherung: nie zwei Züge im selben Block
- [ ] Lichtraum 2,5 m, 5 m über Wegen, Stützen nie auf Wegen, in Gebäuden oder im Wasser
- [ ] Grenzwerte +4,5 g, −1,2 g, 1,2 g seitlich; verschobene Punkte gemeldet
- [ ] Boote folgen Strömung und Gefälle, der Bootslift hebt senkrecht
- [ ] Mitfahren in jeder Bahn, jedem Boot, jeder Gondel mit Tempo, Höhe und g-Kraft

**Fahrgeschäfte (Plätze je Einheit, Abstand, Gäste pro Stunde, Mindestgröße)**
- [ ] Der Sturz der Maschine (18 Plätze, alle 80 s, 810 pro Stunde, 140 cm)
- [ ] Volldampf (20 Plätze, alle 62 s, 1.160 pro Stunde, 130 cm)
- [ ] Leuchtturm der Winde (40 Plätze, alle 600 s, 240 pro Stunde, 100 cm)
- [ ] Sturmbucht (6 Plätze, alle 24 s, 900 pro Stunde, 120 cm)
- [ ] Die Schmugglergrotte (8 Plätze, alle 48 s, 600 pro Stunde, keine)
- [ ] Hafenrundfahrt (16 Plätze, alle 144 s, 400 pro Stunde, keine)
- [ ] Die Rache der Inka (28 Plätze, alle 90 s, 1.120 pro Stunde, 140 cm)
- [ ] Familienachterbahn (20 Plätze, alle 80 s, 900 pro Stunde, 110 cm)
- [ ] Pyramide: Grabkammern (14 [V] Plätze, alle 72 s, 700 pro Stunde, keine)
- [ ] Pyramide: Wildwasserbahn (10 [V] Plätze, alle 60 s, 600 pro Stunde, 120 cm)
- [ ] Der Dschungel-Schweber (4 Plätze, alle 18 s, 800 pro Stunde, keine)
- [ ] Flug über die Arktis (20 Plätze, alle 72 s, 1.000 pro Stunde, 140 cm)
- [ ] Durch das Eis (14 Plätze, alle 72 s, 700 pro Stunde, 120 cm)
- [ ] Die Legende des Nordlichts (14 [V] Plätze, alle 72 s, 700 pro Stunde, keine)
- [ ] Mini-Fabrik (ohne Durchsatz)
- [ ] Der vergessene Tempel (ohne Durchsatz)
- [ ] Die Eiswand (ohne Durchsatz)
- [ ] Das Forschungslager (ohne Durchsatz)

## Stufe 4: Reich der Maschinen fertig gestaltet

- [ ] Fabrikstadt um 1880: Backstein, Gusseisen, Messing, Kupfer, Ruß, Glut; die sechs Farben des Auftrags
- [ ] Rohrbrücken über den Gassen, Ventile zischen alle 20 Sekunden, alle 5 Minuten großer Dampfstoß am Kesselplatz mit Pfeife
- [ ] Kesselplatz mit Fotopunkt „Die Schaltzentrale“: Schwungrad 12 m, Kolben und Pleuel gekoppelt
- [ ] Der Sturz der Maschine: acht Stationen der Fahrt (Wartebereich, Schmelzöfen, Presshammer, Lift durchs Dach, Halt, Sturz, Figuren, Einfahrt)
- [ ] Volldampf: sieben Stationen der Fahrt (Turbinen, erster Launch im Dunkeln, Ausbruch, Schornsteine, zweiter Launch, Hügel, Korkenzieher)
- [ ] Mini-Fabrik: Kletterfabrik, drei Rutschen, drehbare Zahnräder, Wasserspiel, Lorenkarussell, Sitzplätze für Eltern
- [ ] Stahltor: zwei Backsteintürme, sieben Zahnräder, Flügel öffnen in 6 Sekunden mit Dampf; drei Einlassachsen mit doppelt so vielen Spuren (zusammen 3.600 je Stunde, 24 Leute am Morgen), Wartezone für 800
- [ ] Die Kohlen-Lore: mobile Grubenwagen
- [ ] Klang und Nachtlicht der Welt (orange-gelb, Feuerschalen, glühende Fenster)

**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**
- [ ] Gießhalle · Der Sturz der Maschine (196/379, 67 × 45 m, 22.0 m hoch)
- [ ] Turbinenhalle · Multi-Launch Coaster (412/473, 64 × 40 m, 18.0 m hoch)
- [ ] Mechanikerladen (300/461, 15 × 15 m, 6.9 m hoch)
- [ ] Schornstein-Lounge (335/433, 14 × 13 m, 12.0 m hoch)
- [ ] Der Dampfkessel (300/412, 15 × 13 m, 9.0 m hoch)
- [ ] Kesselhaus (356/409, 23 × 19 m, 8.5 m hoch)
- [ ] Walzwerk (262/379, 22 × 17 m, 8.5 m hoch)
- [ ] Toiletten Maschinen (290/453, 10 × 9 m, 6.9 m hoch)
- [ ] Wartebereich Der Sturz der Maschine (227/382, 20 × 20 m, 12.0 m hoch)
- [ ] Wartebereich Volldampf (379/434, 17 × 16 m, 9.0 m hoch)
- [ ] Premium-Lounge (345/367, 15 × 12 m, 9.0 m hoch)
- [ ] Information Maschinen · Kinderwarteraum (319/441, 13 × 10 m, 8.0 m hoch)
- [ ] Toiletten Schlackengasse (250/396, 10 × 9 m, 7.0 m hoch)
- [ ] Toiletten Kohlengasse (391/383, 10 × 9 m, 6.0 m hoch)
- [ ] Toiletten Verteilerplatz (303/475, 11 × 10 m, 7.0 m hoch)
- [ ] Toiletten Ventilgasse (321/348, 10 × 9 m, 6.0 m hoch)
- [ ] Toiletten Hinterhof (278/443, 10 × 9 m, 6.0 m hoch)
- [ ] Stahltor (358/494, 27 × 8 m, 14.0 m hoch)
- [ ] Kühlhaustor (427/372, 19 × 9 m, 6.5 m hoch)
- [ ] Mini-Fabrik (258/450, 48 × 34 m)
- [ ] Die Schaltzentrale (327/395, 22 × 18 m)
- [ ] Kesselplatz (325/394, 46 × 41 m)

## Stufe 5: Hafenstadt mit Hotel

- [x] Nordeuropäischer Hafen: Holz, Backstein, Laternen, Netze, Taue, Masten über den Gassen; Kanäle direkt an den Hauswänden mit Brücken
- [ ] Leuchtturm der Winde: Gondel dreht beim Aufstieg, Kapitän Sturmwind, nachts Lichtkegel, außerplanmäßig für Hotelgäste
- [ ] Sturmbucht: fünf Stationen (Bootshaus, Piraten mit Wasserkanonen und Mitspritzen vom Rand, Strudel, Sturm, Trockner), 30 Boote
- [ ] Die Schmugglergrotte: sieben Szenen bis zum Showdown Schiff gegen Zollboot
- [ ] Hafenrundfahrt: sechs Szenen an den Ufern (Werft, Fischmarkt, Seemannsbraut, Kartograf, Walbeobachter, Heimkehr)
- [ ] Abendshow 19:30 Uhr, 15 Minuten, danach alle 15 Minuten eine kurze Projektion
- [ ] Schatzsuche: Start am Infopunkt Hafen, Hinweise, Rätsel, Belohnung am Hafenbecken
- [x] Hafenhotel als Häuserfront des Hafens
- [ ] Klang, Salzluft am Übergang, warme Laternen, Spiegelungen

**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**
- [ ] Die Schmugglergrotte (289/299, 81 × 46 m, 15.0 m hoch)
- [ ] Hafenhotel (161/187, 222 × 53 m, 19.0 m hoch)
- [ ] Kapitänskajüte (213/215, 17 × 13 m, 13.0 m hoch)
- [ ] Markthalle am Kai (275/267, 16 × 13 m, 10.0 m hoch)
- [ ] Hafenkneipe (189/234, 15 × 13 m, 11.0 m hoch)
- [ ] Die Schiffskammer (218/298, 14 × 12 m, 10.0 m hoch)
- [ ] Kontorhaus · Anleger Hafenrundfahrt (261/221, 14 × 13 m, 13.0 m hoch)
- [ ] Station Sturmbucht (197/300, 12 × 10 m, 9.0 m hoch)
- [ ] Eiskiosk am Leuchtturm (237/295, 8 × 7 m, 6.0 m hoch)
- [ ] Toiletten Hafen (253/196, 10 × 9 m, 7.0 m hoch)
- [ ] Information Hafen · Kinderwarteraum (189/280, 10 × 8 m, 9.0 m hoch)
- [ ] Toiletten Teergasse (177/231, 9 × 9 m, 7.0 m hoch)
- [ ] Toiletten Hansaplatz (239/154, 9 × 7 m, 7.0 m hoch)
- [ ] Toiletten Netzmachergasse (298/208, 10 × 9 m, 7.0 m hoch)
- [ ] Toiletten Hafenbecken (254/290, 10 × 9 m, 7.0 m hoch)
- [ ] Schmugglertor (217/336, 17 × 9 m, 11.0 m hoch)
- [ ] Leuchtturm der Winde (233/262, 17 × 17 m, 65.0 m hoch)
- [ ] Hafenbecken (230/256, 64 × 57 m)
- [ ] Sturmbucht · Der Zorn der See (170/308, 59 × 54 m)
- [ ] Hafenrundfahrt (159/212, 121 × 52 m)
- [ ] Hansaplatz (225/143, 31 × 25 m)

## Stufe 6: Dschungel mit Pyramide

- [ ] Tropen, Ruinen, Ägypten und Afrika: Fels, Pflanzen, Wasserläufe, Bambusbrücken, Hügel
- [ ] Die Rache der Inka: Heiligtum als Wartebereich, Zug taucht unter den Wartenden durch, vier Inversionen in Felsschluchten
- [ ] Familienachterbahn: klappriger Forscherzug durch Ruinen
- [ ] Die Pyramide: Grabkammern mit sieben Szenen
- [ ] Die Pyramide: Wildwasserbahn mit Bootslift und Sturz über die Außenfassade in den See
- [ ] Der Dschungel-Schweber: Gondeln über den Kronen
- [ ] Der vergessene Tempel: Rundweg mit Bach, Wasserfall, versteckten Szenen, mobile Verkäufer
- [ ] Klang (Vögel, Wasser, Trommeln), Luftbefeuchter, Nachtlicht Grün und Gold, beleuchteter Wasserfall

**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**
- [ ] Die Pyramide (454/188, 63 × 63 m, 40.0 m hoch)
- [ ] Station Die Rache der Inka (414/110, 40 × 16 m, 10.0 m hoch)
- [ ] Station Familienachterbahn (536/236, 29 × 11 m, 6.0 m hoch)
- [ ] Dschungelcamp (387/251, 19 × 16 m, 8.0 m hoch)
- [ ] Expeditionscafé (354/165, 15 × 11 m, 7.0 m hoch)
- [ ] Station Dschungel-Schweber (398/191, 15 × 12 m, 8.0 m hoch)
- [ ] Toiletten Dschungel (462/263, 11 × 9 m, 6.0 m hoch)
- [ ] Information Dschungel · Kinderwarteraum (426/253, 13 × 10 m, 7.0 m hoch)
- [ ] Medizinische Station 2 (490/252, 16 × 11 m, 7.0 m hoch)
- [ ] Toiletten Schlucht (376/261, 10 × 9 m, 6.0 m hoch)
- [ ] Toiletten Tempelring (499/166, 10 × 9 m, 6.0 m hoch)
- [ ] Toiletten Ahnenpfad (336/190, 10 × 9 m, 6.0 m hoch)
- [ ] Toiletten Pyramide (431/129, 10 × 9 m, 6.0 m hoch)
- [ ] Tunnel zur Schlucht (360/293, 16 × 11 m, 10.0 m hoch)
- [ ] Wurzeltunnel (321/207, 16 × 12 m, 10.0 m hoch)
- [ ] Der vergessene Tempel (339/156, 57 × 37 m)
- [ ] Tempelplatz (404/230, 40 × 32 m)

## Stufe 7: Polarlichterwelt mit Halle und Hotel

- [x] Nordisches Holzdorf im Schnee, Feuerschalen, Lichterketten
- [ ] Klimaschleuse: 30 m, Temperatur, Licht und Klang wechseln Schritt für Schritt
- [ ] Halle: 12.500 m², außen Gletschermassiv, Eingang als Gletscherspalte, immer dunkel, 13 Grad, LED-Polarlicht an der Decke
- [ ] Wartebereiche beheizt und als Forschungsstation gestaltet, kein Anstehen draußen
- [ ] Flug über die Arktis: Liegeposition, Projektionen synchron zur Fahrt (Packeis, Eisbären, Gletscherabbruch, Polarnacht, Nordlicht)
- [ ] Durch das Eis: Lichtadern zeigen den Weg erst im letzten Moment
- [ ] Die Legende des Nordlichts: sechs Szenen
- [ ] Die Eiswand: Klettern, Hängebrücken, Rutschen
- [ ] Das Forschungslager: vier Mitmachstationen
- [x] Hotel Polarforschungsstation außen, direkt an der Halle

**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**
- [ ] Polarlichterhalle (522/386, 113 × 111 m, 24.0 m hoch)
- [ ] Hotel Polarforschungsstation (554/302, 56 × 43 m, 14.0 m hoch)
- [ ] Polarimbiss · Forscherlunch (464/317, 11 × 10 m, 7.0 m hoch)
- [ ] Arktisches Café (488/287, 14 × 9 m, 7.0 m hoch)
- [ ] Die Arktisstation (486/313, 14 × 11 m, 7.0 m hoch)
- [ ] Restaurant Forschungsstation (450/322, 15 × 10 m, 9.0 m hoch)
- [ ] Information Polar · Kinderwarteraum (499/324, 13 × 10 m, 7.0 m hoch)
- [ ] Toiletten Dorfplatz (473/296, 10 × 8 m, 6.0 m hoch)
- [ ] Toiletten Polar (436/350, 10 × 8 m, 6.0 m hoch)
- [ ] Klimaschleuse (516/269, 30 × 15 m, 11.0 m hoch)
- [ ] Dorfplatz (507/304, 39 × 34 m)

## Stufe 8: Innenräume, Restaurants, Shops, versteckte Unterkünfte

Alle Räume dieser Stufe sind gebaut, eingerichtet und durch ihre Türen erreichbar (`test/park/innen-*.test.mjs`, `rundgang.test.mjs`). Offen steht, wozu noch etwas gehört, das man dort tun kann: Karte, Sortiment, Öffnungszeiten, Einladung.

**Gastronomie (Küche mit Warenaufzug, Spülküche, Kühlzelle, Müllschleuse; Karte laut Detailbuch D)**
- [ ] Kesselhaus (Maschinen): Burger, Pulled Pork, Steakburger, gefüllte Backkartoffeln; 200 Plätze, bis 2 Stunden nach Parkschluss
- [ ] Der Dampfkessel (Maschinen): Premium-Sandwiches mit Iberico, Steak, Hähnchen, Ei, Fisch, dazu einfache Sorten; 80 Außenplätze, bis 2 Stunden nach Parkschluss
- [ ] Schornstein-Lounge (Maschinen): Frühstück, Kaffee, Kuchen, Waffeln; 7 bis 11 Uhr, bis 9 Uhr nur Hotelgäste und Mitarbeiter
- [ ] Die Kohlen-Lore (Maschinen): Süßes in Kohleoptik; mobile Grubenwagen
- [ ] Hafenkneipe (Hafen): Seemannskost, Fisch, Bier vom Fass, Barbereich; rustikal
- [ ] Kapitänskajüte (Hafen): Hummer, Garnelen, Austern, frischer Fisch; abends, Dachrestaurant nur auf Einladung
- [ ] Markthalle am Kai (Hafen): maritimes Street-Food an kleinen Ständen; offene Markthalle
- [ ] Eiskiosk am Leuchtturm (Hafen): Getränke und Eis; Kühlung sichtbar im Kanalwasser, hygienisch getrennt
- [ ] Tempelsaal (Dschungel): Menü mit Hummus und Dukkah, Lamm mit Berbere, Tajine, Sauerbraten nordafrikanisch, Süßwasserfisch, Datteln und Feigen; 180 Plätze, abends, Reservierung und Dresscode
- [ ] Dschungelcamp (Dschungel): Buffet, Grillstation, Spieße, Currys, ganze Früchte; mittags und abends, offene Hütte
- [ ] Tempelbar (Dschungel): exotische Cocktails; abends, Katakomben, versteckter Eingang
- [ ] Expeditionscafé (Dschungel): Frühstück und Snacks; ab 7 Uhr, Forscherlager
- [ ] Forschungsstation (Polar): Lachs, Rentier, Elch, Kabeljau, Bison, Wurzelgemüse, Ahornglasur, Poutine; 160 Plätze, abends nur Hotelgäste
- [ ] Eisbar (Polar): arktische Cocktails in Eisgläsern; eigener Kälteraum, Umhänge am Einlass
- [ ] Polarimbiss und Forscherlunch (Polar): Suppen, Eintöpfe, Tagesgerichte, heiße Schokolade; schnell und warm
- [ ] Arktisches Café (Polar): Frühstück, Gebäck; ab 7 Uhr, Lounge mit Polarlicht
- [ ] Hotelbar im Hafenhotel (Hafen): edle Spirituosen, Burger, Austern, Kaviar; drei Séparées nur auf Einladung
- [ ] Premium-Lounge für 200 Premium-Gäste
- [ ] App-Vorbestellung mit Abholzeit, Allergene, vegetarisches Gericht in jedem Restaurant

**Shops**
- [ ] Mechanikerladen: Parkartikel, Zahnräder, Mini-Dampfmaschinen, Vintage-Kleidung; Zahnradwand, laufende Transmissionsriemen unter der Decke
- [ ] Die Schiffskammer: Modellschiffe, Mützen, Seekarten; Rumpfspanten als Regale [V]
- [ ] Der Tempelwächter: Abenteuer- und Archäologieartikel; in der Pyramide, ein Regal verdeckt den Geheimgang
- [ ] Die Arktisstation: warme Kleidung, Souvenirs, Polarlichtfotos; Expeditionslager [V]
- [ ] Fotodruck an jeder großen Bahn, Einkäufe ins Hotel oder zum Ausgang

**Innenaufteilung Halle und Pyramide**
- [x] Eiswand · Kletterpark (536/415, 23 × 30 m)
- [x] Forschungslager (560/414, 20 × 26 m)
- [x] Eisbar (562/364, 20 × 22 m)
- [x] Die Legende des Nordlichts · Dark Ride (518/364, 59 × 22 m)
- [x] Tempelsaal · Fine Dining (438/170, 26 × 19 m)
- [x] Der Tempelwächter · Shop (469/168, 26 × 16 m)
- [x] Dark Ride · Grabkammern (454/192, 56 × 18 m)
- [x] Tempelbar · Katakomben (435/209, 19 × 13 m)

**Hafenhotel, 150 Zimmer**
- [x] Lobby als Kontor der Reederei, Terrasse zum Hafen
- [ ] Hotelbar mit Panoramafenster, drei Séparées nur auf Einladung (gebaut, die Einladung fehlt)
- [x] 105 Standardzimmer (24 m²), 30 Familienzimmer (34 m², Kojenbetten), 15 Suiten (55 m²)
- [x] Eigentümersuite mit eigenem Aufzug und Büro
- [x] Personalflur, Wäscheschacht, Lastenaufzug zum Servicegang
- [ ] Hotelgäste bis 23 Uhr in der Hafenstadt, Übergänge dann geschlossen

**Polarforschungsstation, 80 Zimmer**
- [ ] Forscherkabinen: Metallwände, Messgeräte, Funkgeräusche, Bullaugen mit Polarlicht (gebaut, die Geräusche fehlen)
- [x] Premiumzimmer mit Polarlicht-Glasdecke
- [ ] Temperierter Gang zur Halle, bis 23 Uhr Zugang zur Polarlichterwelt (der Gang führt in die Halle, die Uhrzeit fehlt)
- [x] Rettungswege aus jedem Flur ins Freie

**Versteckte Unterkünfte (jede mit zweitem Fluchtweg über den Servicegang, Frischluft, Brandmelder, Notlicht, Notruf)**
- [x] Maschinenkammer (signature, 1000 Euro, 186/403): Ingenieursbunker unter der Gießhalle, Kupferrohre, Bullauge auf die Schienen. Zugang im Servicegang, beschriftet als Wartungstür (Stahltür mit Schild an der Westwand der Achterbahnwerkstatt).
- [x] Dschungelversteck (signature, 2000 Euro, 491/150): Baumhaus in den Trägern des Dschungel-Schwebers, Leiter in einer Ruine, Glasfront zur Pyramide, Hängematte.
- [x] Unterwasserkapsel (signature, 3000 Euro, 215/269): unter dem Hafenbecken, Glasdecke und zwei Glaswände, Holz, Kamin. Tür sieht aus wie ein Lagerraum.
- [x] Hinter dem Wasserfall (signature, 4000 Euro, 329/181): Raum im Fels, Glasfront hinter der Wasserwand, Steinbadewanne.
- [ ] Das Herz der Pyramide (signature, 5000 Euro, 454/186): Suite auf halber Höhe, Geheimgang hinter einem Regal im Shop, Glaswand zum Schacht der Wildwasserbahn, Butlerservice. (gebaut, der Butlerservice fehlt)
- [x] Untergrundgrotte (kapsel, 800 Euro, 264/417): hinter drehbarem Werkzeugschrank.
- [x] Kanalgrotte (kapsel, 1200 Euro, 269/143): Luke im Servicebereich, Bootslaterne.
- [x] Wurzelhöhle (kapsel, 1000 Euro, 374/186): unter einem riesigen Kunstbaum.
- [x] Wasserfallgrotte (kapsel, 1500 Euro, 340/188 laut JSON und Auftrag): durch einen Felsspalt.
- [x] Grabkammer (kapsel, 2500 Euro, 435/211): Steinwand öffnet auf Druck.
- [x] Eishöhle (kapsel, 2000 Euro, 564/432): im Fundament der Halle, Polarlicht-Glasdecke, warmes Bett.
- [x] Zwei Reserveräume für weitere Kapseln, leer

## Stufe 9: Betriebshof, Energie, Wasser, IT, Leitungen

- [x] Verwaltung (470/463, 27 × 16 m, 16.0 m hoch)
- [x] Mitarbeiterkantine (499/463, 29 × 16 m, 6.0 m hoch)
- [x] Zentralwerkstatt (531/461, 27 × 18 m, 9.0 m hoch)
- [x] Sanität · Parkfeuerwehr (561/459, 25 × 13 m, 7.0 m hoch)
- [x] Anlieferung · Rampe zum Zentrallager (474/489, 34 × 15 m, 9.0 m hoch)
- [x] Energiezentrale · Wäscherei (507/489, 29 × 15 m, 9.0 m hoch)
- [x] Hubschrauberlandeplatz (551/482, 21 × 21 m)

**Technikräume (Detailbuch G5)**
- [x] Energiezentrale: Trafos, Schaltanlage, zwei Generatoren in getrennten Räumen, Tank für 72 Stunden
- [x] Serverraum: Racks, eigene Kühlung, Gaslöschanlage, Batteriepuffer für 4 Stunden
- [x] Kältezentrale: zwei getrennte Maschinensätze, Wärmetauscher zu den Hotels
- [x] Wasseraufbereitung: Filter, Pumpen, Zisterne, Labor, Messwerte am Bildschirm (nachgebaut: der Schirm zeigt pH, Chlor, Druck, Pegel lebend, gaenge-raeume „Wasseraufbereitung“)
- [x] Achterbahnwerkstatt: Hebebühne mit Zug, Radprüfstand, Ersatzteilregal, Prüfbuch
- [x] Zentralwerkstatt: Schreinerei, Malerei, Schlosserei, Animatronik [V]

**Netze**
- [x] Fernwärme (sim-netze „Wärme: Die Abwärme …“, Ebene Wärme im Plan, Wärmetauscher in der Kältezentrale)
- [x] Wasserkreislauf Kanäle, Rafting und Wildwasserbahn (sim-netze-ausfall „Wasser: Pumpe aus“, sim-netze-nacharbeit „Fehler 1“ (Bilanz geht auf), Rohre im Gang)
- [x] Stromring mit Notstrom (sim-netze „Ring: Ein Schnitt … trennt niemanden“, sim-netze-ausfall „Strom: Trafo aus“)
- [x] Datenring, vom Besuchernetz getrennt (sim-netze „Trennung der Datennetze“: kein gemeinsamer Knoten, kein Weg)
- [x] Strom: Trafostation, Ringleitung, zwei Notstromgeneratoren mit 72 Stunden, Photovoltaik (sim-netze-ausfall „72 Stunden Notstrom“; Module auf Verwaltung, Parkplatz und, nachgebaut, Polarhotel; am Hafen nur gerechnet)
- [x] Kälte: zwei getrennte Anlagen, jede trägt die volle Last, Abwärme heizt Hotels und Wartebereiche (sim-netze-ausfall „Kälte: Eine Anlage aus“ (Halle bleibt bei 13 Grad), gaenge-raeume „Kälte“)
- [x] Wasser: geschlossener Kreislauf für Kanäle, Rafting und Wildwasserbahn, Zisterne, Trink- und Brauchwasser getrennt (sim-netze-nacharbeit „Fehler 1“, „Fehler 2“; Zisterne im Raum begehbar, Trinkwasser als eigenes Netz)
- [x] Netze: Besucher-WLAN und Betriebsnetz getrennt, Zweitsystem, Übernahme in 4 Minuten (sim-netze-ausfall „Daten: Server aus“: Übernahme nach 4 Minuten; gaenge-raeume „Serverraum“)
- [x] Wartung: Sensoren, digitale Akte je Bauteil, 15 Techniker tags, einer nachts; Morgenprüfung jeder Bahn durch zwei Personen (sim-netze „Wartung“, belegschaft-stellen „Zwei Leute prüfen jede Bahn“; Akten aller 30 Anlagen am Prüfbuch, gaenge-raeume „Prüfbuch“)
- [x] Abfall: Müllpresse, Wertstoffe, Speisereste, Abtransport nachts über die Gänge (sim-betrieb „Reinigung, Abfall …“, belegschaft-wagen „Um halb zwölf nachts fährt der Müll“)
- [x] Verwaltung mit Besprechungsraum und Qualitäts-Dashboard, Drohnenstation auf dem Dach (betriebshof-raeume „Lagerunde“, „Drohne“, Zahlenwand js/park/bild/betriebshof.js)
- [x] Kantine kostenlos 7 bis 23 Uhr (betriebshof-raeume „Kantine“: kostet keinen Sat, vor sieben zu; 50 Euro Guthaben nennt Frau Grabow)
- [x] Anlieferung mit Voranmeldung und Ausweisprüfung (betriebshof-raeume „Anlieferung“, „Lieferwagen“; sim-betrieb „Rampe“)

## Stufe 10: Gäste, Personal, Tagesablauf, App

- [ ] Gäste: Familien, Paare, Gruppen mit Zielen, Hunger, Müdigkeit, Budget; buchen Zeitfenster, warten, essen, kaufen, Toilette
- [ ] Verteilung am Spitzentag: 4.100 Gassen und Plätze, 3.600 Wartebereiche, 900 Fahrgeschäfte, 900 Restaurants, 500 Shops, Hotels, Service (gemessen 6.146, 1.606, 1.002, 740, 485; die Wartebereiche sind mit höchstens 15 Minuten Anstehen nicht zu füllen)
- [x] 10.000 Gäste gleichzeitig um 12 Uhr am Spitzentag, Einlassstopp bei 10.000 und Freigabe ab 200 freien Plätzen (gerechnet, `docs/park/sim-gaeste.md`)
- [ ] Gedränge: ab 2 Personen pro m² gelb, ab 4 rot, dann Umleitung

**Personal zur Mittagsspitze (395, Detailbuch H)**
- [x] Fahrgeschäfte: 68 (6 Achterbahnen × 4, 2 Wasserbahnen × 5, 3 Dark Rides × 3, Turm, Rundfahrt und Schweber × 2, Mini-Fabrik, Eiswand und Tempelpfad × 3, Forschungslager 2, dazu 8 Springer) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Restaurants, Bars, Cafés: 115 (Maschinen 24, Hafen 32, Dschungel 30, Polar 23, Hotelbar 6) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Mobile Stände: 15 (15 × 1) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da; kueche-personal „Fünfzehn mobile Stände“)
- [x] Shops: 15 (4 × 3, dazu 3 Springer) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Standardsicherheit: 20 (4 Eingang, 3 Maschinen, 4 Hafen, 4 Dschungel, 3 Polar, 2 Zaun) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da, die zwei am Zaun sitzen in den Wagen; bei Gelb zu zweit, belegschaft-bild „Alarmstufe Gelb“; spät hat die Simulation am Zaun nur einen)
- [x] Präventionsteam in Zivil: 20 (5 je Welt) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Sicherheitszentrale: 5 (Kameras, Funk, Bahnstatus, Eingänge, Leitung) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da; sicherheit-eingriff „Zentrale: Alle fünf Plätze“)
- [x] Bereitschaftsteam: 10 (4, 3 und 3) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Reinigung: 20 (4 je Welt, 4 Plätze und Eingang) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Notfall- und Evakuierungsteam: 12 (–) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Sanitäter: 4 (je Station 2) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Eingang und Information: 20 (12 Einlass, 8 an vier Infopunkten) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Technik: 15 (Bahnen, Wasser, Gebäude, IT) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Hotels: 19 (Rezeption, Zimmer, Service) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Leitung und Verwaltung: 25 (3 Direktion, 4 Bereichsleitungen, 18 Verwaltung) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Kantine, Lager, Wäscherei: 12 (–) (sim-betrieb „Personal: 395“ je Bereich, belegschaft-stellen „Mittagsspitze“ steht einmal da)
- [x] Schichten Früh 6:30 bis 15:00, Haupt 9:00 bis 18:00, Spät 13:00 bis 22:00, Nacht 22:00 bis 7:00; nachts 60 Personen (sim-betrieb „Abnahmepunkt 16“, 60 nachts; belegschaft-stellen „Der Tag“, belegschaft-wagen „Schichtwechsel“)
- [x] Kleidung je Welt (Detailbuch G3), Präventionsteam in Zivil (belegschaft-bild „Mittags im Kesselhaus“, sim-betrieb „Personal: Schichten, Kleidung nach Detailbuch G3“)
- [x] Leitstand meldet unterbesetzte Stationen (Seite „Lücken“ im Leitstand; belegschaft-leute „Unterbesetzt“: Schild, Springer, selbst einspringen)

**Tagesablauf**
- [x] 5:00 Anlieferung (sim-betrieb „Abnahmepunkt 15“ ab 5:00; zu sehen ab Beginn des Spieltags um 5:30, betriebshof-raeume „Anlieferung“)
- [x] 6:30 Frühschicht zieht sich um und fährt durch die Gänge (belegschaft-bild „Frühschicht“, belegschaft-wagen „Schichtwechsel“)
- [x] 7:00 Frühstück in drei Cafés, Bahnprüfung mit Leerfahrt (sim-betrieb „Tagesablauf“; Prüfer und leerer Zug: belegschaft-stellen „Zwei Leute prüfen jede Bahn“, js/park/bahnen/lauf.js artVon)
- [x] 8:30 Betriebsleiter geht den Park ab (belegschaft-leute „Kallmeyer ist zum Rundgang am Tor“, die Familie kann mitgehen)
- [x] 9:00 Tor öffnet (besucher-menge „Schlangen“: vor dem Tor steht der Morgen, bis es aufgeht)
- [x] 12:00 Mittagsspitze, mobile Stände (sim-gaeste „Tagesablauf“, kueche-personal „Fünfzehn mobile Stände“)
- [x] 18:00 Laternen und Feuerschalen (bild-licht „Uhr der Lichter“, „Feuer“; Herr Docht und Ole zünden an, polar-spiel)
- [x] 19:30 Abendshow, 20:00 Parkschluss (hafenstadt-bild „Abendshow im Bild“, jahr-naht „Abendshow“, sim-betrieb „Tagesablauf“)
- [x] 22:00 Restaurants im Reich der Maschinen schließen, 23:00 Hotelgäste verlassen die Welten (gemessen: 22:10 im Reich der Maschinen keins offen, 23:40 kein Hotelgast auf den Wegen; sim-gaeste „Tagesablauf“)
- [x] Nachts Reinigung, Nachschub, Müll, Wartung, Evakuierungsübung, Drohnenrunde (sim-betrieb „Reinigung …“, nacht-nacht „Evakuierungsübung“, „Drohnenrunde“, „Nachtschicht“)

**Abläufe hinter den Kulissen**
- [x] Weg der Ware in sieben Schritten, Meldebestand löst Bestellung aus (sim-betrieb „Abnahmepunkt 15“; Schritt 6 nachgebaut: 6:45 holen acht Leute aus den Teillagern, gaenge-raeume „6:45 Uhr“)
- [x] Weg der Wäsche und Kostüme (sim-betrieb „Reinigung, Abfall, Wäsche“, belegschaft-wagen „Die Hotelwäsche fährt“, gaenge-raeume „Kostüm und Weste“)
- [x] Verkehr unten: Rechtsverkehr, Vorrang Rettung, Sicherheit, Technik, Ware, Reinigung, Umleitung bei Ausfall (gaenge-fahren „Rechtsverkehr“, „Rechts vor links“, gaenge-kart „Rohrbruch“ (Umweg); sim-betrieb „Verkehr unten“)

**Service und App**
- [ ] Vier Informationspunkte mit Kinderwarteraum; kostenlos Pflaster, Sonnencreme, Ladekabel, Regenponchos; Kinderwagenparkplatz (der Kinderwagenparkplatz fehlt an Hafen und Maschinen, er gehört dort auf die Außenkarte)
- [ ] 18 Toilettenanlagen, Reinigung alle 20 Minuten
- [ ] 15 mobile Stände von 12 bis 14 Uhr
- [ ] Virtuelle Warteschlange: Nachricht 10 Minuten vorher, höchstens 15 Minuten echtes Anstehen
- [ ] Premium Day (45 Euro, 200 Gäste, eigener Zugang, Lounge)
- [ ] VIP (200 Euro, 5 Plätze, Begleitung, Tour durch Gänge und Zentrale)
- [ ] App als Bedienfeld: Tickets, Zeitfenster, Live-Wartezeiten, Navigation, Essen vorbestellen, Reservierung, Schatzsuche, Onride-Fotos, Chat
- [ ] Onride-Kameras an je zwei Punkten jeder großen Achterbahn
- [ ] Preise: 59, 42, 185, Jahreskarte 150, Parken 6 Euro
- [ ] Beschwerden: Antwort vor Ort in 15 Minuten
- [x] Parkplatz: 3.500 Stellplätze, 200 Ladepunkte, Bushalt mit drei Buchten, Hotel- und Personalparkplätze mit Schranke

## Stufe 11: Sicherheit, Medizin, Rettung, Ereignisse, Leitstand

- [x] Sicherheitszentrale: Lagewand, 5 Personen je Schicht, 24 Stunden, eigener Notstrom (sicherheit-eingriff „Lagewand“, „Zentrale“, „Strom weg im Park“ (Zentrale bleibt hell))
- [ ] Bereitschaftsteam 10 (Räume 1 bis 3, zwei Karts je Raum, unter 60 Sekunden an jedem Punkt) (fehlt: 60 Sekunden an jedem Punkt gelten nur im offenen Park; geschlossen 86,0 %, 101 Zellen bis 82 s, im Umland bis 271 s)
- [x] Standardsicherheit 20 je Schicht (4, 3, 4, 4, 3, 2) (sim-betrieb „Personal: 395“; Patrouille am Zaun in zwei Wagen, sicherheit-streife „Zwei Wagen“; spät hat die Simulation am Zaun nur einen)
- [x] Präventionsteam 20 in Zivil, 5 je Welt (sim-betrieb „Personal: 395“; greift ein bei Kind, Gedränge und Rucksack, sicherheit-ablaeufe „Drehbuch“)
- [x] Notfall- und Evakuierungsteam 12 (sim-betrieb „Personal: 395“; sicherheit-ablaeufe „Drehbuch“, nacht-nacht „Evakuierungsübung“)
- [x] Technik: Kameras auch in den Gängen, Meldung von Stürzen, Gedränge, verlassenen Gegenständen, ein Mensch entscheidet; Personenzählung; zwei Drohnen, die nur melden; Zaun 2,80 m; zwei Patrouillenwagen; Poller; Sichtschutz (sicherheit-eingriff „Lagewand“, „Drohnen“; sicherheit-streife „Zwei Wagen“, „Zaunsensor“, „Kleine Meldungen“, „Zaun und Sichtschutz“, „Personenzählung“; Poller: betriebshof-raeume „Lieferwagen“ versinken Ost, West stehen gemalt, dort fährt nie etwas)
- [x] Alarmstufen Grün, Gelb, Rot (sim-sicherheit-ablaeufe „Alarmstufen“, sicherheit-eingriff „Ein geschlossenes Tor“, belegschaft-bild „Alarmstufe Gelb“)
- [x] Ringstraße 6,7 m, Hauptgassen für Rettungsfahrzeuge frei (sicherheit-streife „Der Ring“: 6,8 m; karte „Pflaster“: engste Gasse 3,5 m)
- [x] Hubschrauberlandeplatz, eigener Notarztwagen (betriebshof-raeume „Landeplatz“, „Rettungsflug“; sicherheit-eingriff „Hubschrauber“)
- [x] Zwei medizinische Stationen, Erste-Hilfe-Raum je Welt, 4 Sanitäter, unter 3 Minuten (sim-sicherheit-eintreff „Sanitäter unter 3 Minuten“; Erste-Hilfe-Räume in den vier Informationen)
- [x] Brandschutz: Sprinkler, Wassernebel in Halle und Pyramide, Rauchabzug, Brandabschnitte, Hydranten (Hydranten im Hof, Sprinklerrohre und 17 Tore im Gang, Feuerwehr mit Lüfter; nachgebaut: Wassernebel an Pyramide und Halle, js/park/sicherheit/szene.js)
- [x] Evakuierung der Bahnen über Stege, Treppen, Notausstiege (8, 12, sonst 6 Minuten), Fernabschaltung und Notstopp (sim-sicherheit-ablaeufe „Bahnstillstand: Zeitziele 8, 12 und 6“, bahnen-mitfahren „Stillstand im Zug“; 58 Stege und Notausstiege an 13 Strecken, 54 Treppen enden auf einem Weg oder Hallenboden, 4 auf dem Gelände der Bahn, der Turm hat seine Wendeltreppe: sicherheit-streife „Stege“)
- [x] Leitstand: Status jeder Bahn, Fernstopp, Gäste je Bereich, Wartezeiten, Personal, Energie, Wasser, Lager, Alarmstufe, Ereignisse, Tagesumsatz und Auslastung (leitstand-befehle: jeder Befehl der sechs Rechenkerne hat einen Knopf; Auslastung auf der Umsatzseite nachgebaut)

**Sektortore (schließen in 8 Sekunden, Fluchttüren von beiden Seiten ohne Schlüssel)**
- [x] Eingang – Maschinen (358/493) (sim-sicherheit-ablaeufe „Alarmstufen, Sektortore“ (8 Sekunden), sicherheit-eingriff „Ein geschlossenes Tor“ (Fluchttür geht immer))
- [x] Maschinen – Hafen (217/336) (sim-sicherheit-ablaeufe „Alarmstufen, Sektortore“ (8 Sekunden), sicherheit-eingriff „Ein geschlossenes Tor“ (Fluchttür geht immer))
- [x] Maschinen – Dschungel (360/293) (sim-sicherheit-ablaeufe „Alarmstufen, Sektortore“ (8 Sekunden), sicherheit-eingriff „Ein geschlossenes Tor“ (Fluchttür geht immer))
- [x] Hafen – Dschungel (321/207) (sim-sicherheit-ablaeufe „Alarmstufen, Sektortore“ (8 Sekunden), sicherheit-eingriff „Ein geschlossenes Tor“ (Fluchttür geht immer))
- [x] Dschungel – Polar (515/269) (sim-sicherheit-ablaeufe „Alarmstufen, Sektortore“ (8 Sekunden), sicherheit-eingriff „Ein geschlossenes Tor“ (Fluchttür geht immer))
- [x] Polar – Maschinen (427/372) (sim-sicherheit-ablaeufe „Alarmstufen, Sektortore“ (8 Sekunden), sicherheit-eingriff „Ein geschlossenes Tor“ (Fluchttür geht immer))

**Notausgänge mit eigener beleuchteter Notgasse (3 m)**
- [x] Notausgang 159/493
- [x] Notausgang 143/381
- [x] Notausgang 139/258
- [x] Notausgang 220/106
- [x] Notausgang 336/71
- [x] Notausgang 482/72
- [x] Notausgang 576/190
- [x] Notausgang 585/302
- [x] Notausgang 580/448
- [x] Notausgang 293/500

**Sammelplätze und Serviceeingänge**
- [x] Sammelplatz West (110/336)
- [x] Sammelplatz Nord (336/54)
- [x] Sammelplatz Ost (610/370)
- [x] Sammelplatz Süd (280/522)
- [x] Serviceeingang Ost · Lieferanten (585/467)
- [x] Serviceeingang West · Hotel (130/199)

- [x] 18 Defibrillatoren an den Orten des Auftrags
- [x] 12 Tourniquet-Spender an den Orten des Auftrags

**Ereignisse als Ablauf (Detailbuch I), jedes läuft bis zum Ende**
- [x] Verlorenes Kind (nie per Lautsprecher) (sim-sicherheit-ablaeufe „Verlorenes Kind“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)
- [x] Bahnstillstand mit Evakuierung (sim-sicherheit-ablaeufe „Bahnstillstand“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)
- [x] Medizinischer Notfall mit Landung der Luftrettung (sim-sicherheit-ablaeufe „Medizinischer Notfall“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)
- [x] Gewitter (Warnung bei 20 km) (sim-sicherheit-ablaeufe „Gewitter“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)
- [x] Stromausfall mit Notstrom (sim-sicherheit-ablaeufe „Stromausfall“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)
- [x] Rohrbruch im Servicegang (sim-sicherheit-ablaeufe „Rohrbruch“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)
- [x] Ausfall einer Kälteanlage (sim-sicherheit-ablaeufe „Ausfall einer Kälteanlage“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)
- [x] Überfüllte Gasse mit Umleitung (sim-sicherheit-ablaeufe „Überfüllte Gasse“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)
- [x] Vollständige Räumung (vier Sammelplätze, Zielzeit 25 Minuten) (sim-sicherheit-ablaeufe „Vollständige Räumung“, gezeigt in jedem Schritt: sicherheit-ablaeufe „Drehbuch“, mithelfen: sicherheit-eingriff)

## Stufe 12: Licht, Wetter, Klang, Jahreszeiten, Phase 2, Flughafen-Lounge

- [ ] Uhrzeit und Wetter: Sonne, Regen, Gewitter, Schnee; nasses Pflaster spiegelt
- [ ] Nach Parkschluss: Laternen niedrig, schwarzes Kanalwasser, Leuchtturm dreht
- [ ] Klang je Welt mit weichen Übergängen, Fahrgeräusche, Stimmen, Funk in den Gängen, Stummschalter
- [ ] Halloween: bis 23 Uhr, Reich der Maschinen als Horrorzone, Nebel, Darsteller, 40 Zusatzkräfte
- [ ] Wintertraum: Hafenstadt im Schnee, Weihnachtsmarkt, Heizstrahler
- [ ] Frühlingserwachen: Blüten im Dschungel, Schulprogramme
- [ ] Nachtpark: Sommernächte 18 bis 24 Uhr
- [ ] Flughafen-Lounge Frankfurt: eigene Szene, 300 m², Vorschau aller Welten, Buchung, Check-in, Transfer (Raum gebaut, der Transfer führt in den Park; Buchung und Check-in tun nichts)

**Übergänge zwischen den Welten (Detailbuch B), Klang und Licht blenden über die Weglänge**
- [ ] Eingang → Maschinen: Die Wartezone ist schon Teil der Industriestadt. Tor, Dampf, Zahnräder. Der Verteilerplatz dient nur der Orientierung.
- [ ] Maschinen → Hafen: Industrielärm wird leiser, Möwen und Salzgeruch werden stärker. Der Weg folgt dem Wasser.
- [ ] Hafen → Dschungel: Pflanzen werden dichter, die Luft feuchter. Der Leuchtturm ist das Letzte, was man vom Hafen sieht.
- [ ] Dschungel → Polar: Klimaschleuse, 30 m lang: warm zu kühl, hell zu dunkel, Trommeln zu Windstille.
- [ ] Polar → Maschinen: Kühlhaustor: Kälte und Stille kippen zurück in Dampf und Glut.

**Phase 2 „Die Naturgewalt“ (umschaltbar)**
- [ ] Hypercoaster 75 m
- [ ] Launch Tower im Felsschlot
- [ ] Höhlenfahrt mit Geysiren und Biolumineszenz
- [ ] Felsenbahn für Familien
- [ ] Hotel im Fels, 80 Zimmer (50, 18, 12)
- [ ] Restaurants Grotte, Felsplateau, Hinter dem Wasserfall
- [ ] Reicht die Fläche nicht, zeigen, wie viel fehlt

## Stufe 13: Leistung, Selbsttest, Abnahmeliste

- [ ] Bildrate auf Laptop und Smartphone gemessen (Firefox), keine Fehler in der Konsole (auf dem Rechner gemessen, siehe „Lage“; am Smartphone fehlt)
- [ ] Selbsttest mit echten Messwerten als Testlauf (`test/park/`)
- [ ] Abnahmeliste Punkt für Punkt mit „fertig“ oder „fehlt“
- [ ] Zweiter Durchgang: beide Dokumente erneut Zeile für Zeile gegen die Welt
- [ ] Abgabe: Startanleitung, Annahmen, Abweichungen, bekannte Schwächen, drei Verbesserungen mit der größten Wirkung

## Abnahme: die 24 Punkte des Auftrags

Wortlaut des Auftrags, dahinter in Klammern, wie der Punkt in dieser Welt gemessen wird.

- [x] 1 Alle Bauten aus den Tabellen am richtigen Ort, keine Überschneidung (Test über Karte und Ortsverzeichnis gegen `daten.json`)
- [x] 2 Jeder Eingang zu Fuß erreichbar, alle Hauptwege stufenlos (Suche über die Felder der Karte von jedem Türfeld zum Stahltor)
- [ ] 3 Gassen und Plätze zusammen 24.600 m², keine Stelle schmaler als 3,5 m (Fläche und Engstellen aus den begehbaren Feldern gerechnet)
- [ ] 4 10.000 Gäste laufen eine Stunde ohne Stau über 4 Personen pro m² (Gästestrom als Rechnung auf dem Wegenetz, Höchstwert je Abschnitt gemessen)
- [ ] 5 Alle 7 Schienenbahnen geschlossen, fahren die volle Runde, Grenzwerte eingehalten (Fahrphysik im Testlauf, g-Werte je Bahn)
- [ ] 6 Lichtraum frei, Stützen richtig, Blocksicherung hält (Abstände der Strecken zu Wegen und Bauten, Blocklauf über eine Stunde)
- [ ] 7 Kapazität aller 14 Fahrgeschäfte zusammen 10.630 Gäste pro Stunde (Summe aus Plätzen und Abfahrten der laufenden Fahrgeschäfte)
- [ ] 8 Alle Boote, Gondeln und der Gyro Tower fahren (Lauf jeder Anlage im Test und in der Welt)
- [x] 9 Gangnetz zusammenhängend, alle 23 Zugänge und 4 Lifte funktionieren (Suche über die Ebene `park-gaenge`, jeder Zugang führt hinauf und hinunter)
- [x] 10 Alle Räume unten eingerichtet (jeder Raum hat Möbel, Orte und etwas, das man dort tun kann) (20 Räume, gaenge „Räume“, gaenge-raeume „Jeder Punkt lässt sich öffnen“, „Leute“)
- [x] 11 Beide Hotels mit 150 und 80 Zimmern (gezählte Zimmer im Ortsverzeichnis)
- [x] 12 Fünf Signature-Unterkünfte und sechs Kapseln versteckt, mit zweitem Fluchtweg (jede Unterkunft hat zwei Türen, eine zum Servicegang)
- [ ] 13 Alle Restaurants, Bars, Cafés und Shops eingerichtet (jeder Betrieb hat Raum, Karte oder Sortiment und Personal)
- [x] 14 Strom, Notstrom, Wasser, Wärme, Kälte und Daten verbunden, Ausfalltest bestanden (Netze als Graph, Ausfall je Netz durchgespielt) (sim-netze „Abnahme 14“, sim-netze-ausfall je Netz)
- [x] 15 Warenfluss: Anlieferung, Zentrallager, Teillager, Küche (Ablauf über einen Tag im Test, Bestände je Lager) (sim-betrieb „Abnahmepunkt 15“ über drei Tage)
- [x] 16 Personal arbeitet nach Schichtplan, 24-Stunden-Lauf ohne Fehler (Lauf der Uhr über einen ganzen Tag, Besetzung je Station) (sim-betrieb „Abnahmepunkt 16“: 4.320 Selbsttests, 0 Verstöße)
- [x] 17 Bereitschaftsteam erreicht jeden Punkt in 60 Sekunden, sonst Punkte nennen (Wegzeit mit dem Kart durch die Gänge zu jedem begehbaren Feld) (gemessen und genannt: offen 100 % der Punkte im Park; geschlossen 86,0 %, 101 Zellen bis 82 s, Umland bis 271 s, sim-sicherheit-eintreff)
- [x] 18 18 Defibrillatoren, 12 Tourniquet-Spender, 18 Toiletten, 4 Infopunkte, 2 Stationen (gezählt im Ortsverzeichnis)
- [ ] 19 Zehn Notausgänge mit Notgassen, Evakuierung mit 10.000 Gästen simuliert, Zeit gemessen (Gästestrom zu den Ausgängen, Zeit bis leer)
- [ ] 20 Kein Sektortor schließt Gäste ein (bei geschlossenen Toren bleibt jedes begehbare Feld mit einem Ausgang verbunden)
- [x] 21 Alle acht Ereignisse laufen bis zum Ende (jedes Ereignis im Test vom Auslöser bis zum Abschluss) (es sind neun, sim-sicherheit-plan „28 Tage Casual“ und „28 Tage Simulation“: alle enden)
- [ ] 22 Vier Jahreszeiten, Phase 2 und Flughafen-Lounge umschaltbar (Schalter im Leitstand, Bildschichten je Jahreszeit)
- [ ] 23 Alle acht Ansichten funktionieren, auch am Smartphone (Durchlauf im Firefox in Handygröße)
- [ ] 24 Bildrate erreicht, keine Fehler in der Konsole (Messung im Firefox)
