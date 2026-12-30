# STAND: Freizeitpark „Imaginelane“ als Welt in Rüther GO (Februar 2027)

Quelle: `prompt-3d-gesamtpark.md` und `imaginelane-detailbuch.md` (liegen außerhalb des Repos unter `D:/GPTDev/ruetherpokemon/park-quelle/`),
Verbindlich für Lage und Maße: `tools/park/data/imaginelane-karte.json` (Raster 560 × 560 Felder zu 1,28 m, Türen, Orte, Gänge, Bahnen).
Tabellen des Auftrags maschinell ausgelesen nach `tools/park/daten.json` (`tools/park/quelle.py`). Annahmen und Abweichungen: `docs/park/ANNAHMEN.md`.
Abgehakt wird nur, was gebaut **und** geprüft ist. Nach einer Unterbrechung zuerst diese Datei lesen und beim nächsten Schritt weitermachen.

## Lage

Stand 30.12.2026, 17:30 Uhr: Die sechs Bereiche der Abnahme (`pk-a-bahnen`, `west`, `ost`, `gaeste`, `betrieb`, `rest`) sind gemischt, 531 von 539 Kästchen haben einen Beleg. Tests: 4.611 grün, 0 rot. Firefox ohne Fremdlast: 17 ms Bildabstand im Median, 95 % unter 20 ms in allen vier Welten. Dieser Abschnitt wird überschrieben, nicht verlängert; was war, steht in den Commits.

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
- **Bildrate** (30.12.2026, 412 × 780, zweifache Pixeldichte, Rechner zu 85 bis 100 % fremd ausgelastet): Firefox 17 bis 18 ms Bildabstand im Median in allen vier Welten, in den Gängen und in fünf Innenräumen, stehend und beim Laufen; Schneesturm und Gewitter 26 bis 31 ms. Chromium vierfach gedrosselt ohne Grafikkarte schwankt mit der Fremdlast, drei Messungen: 18 bis 31, 11 bis 24 und 23 bis 56 Bilder je Sekunde im Stehen, 6 bis 28, 4 bis 22 und 16 bis 42 beim Laufen (die dritte bei 6 bis 60 % Last, ihr Gewitter 11 und 8), der Pool auf Ibiza in der ersten 21 und 15. Bildstufe „Mobil“ im Wechsel mit „Hoch“ gemessen: Gewitter 34 statt 25, sonst meist 50 bis 60 statt 19 bis 58, ein Ausreißer mit 13.
- **Inhalt:** die 22 Pakete (`docs/park/welt.md`, „Pakete“) sind eingebaut und gemischt.

**Offen:** acht Kästchen, jedes mit „fehlt: …“. Darunter die Messung am echten Smartphone (Abnahmepunkt 24) und 442 m² Gassenfläche, die das Raster nicht hergibt (Punkt 3).

**Bekannte Fehler und Lücken**

- In die Lounge zurück führt keine Tür, sondern Uwes Bus vor dem Haupteingang; auf dem Parkplan steht sie nicht (`docs/park/lounge.md`).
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

- [x] Strecken als geschlossene glatte Kurven durch die Verlaufspunkte, Tempo aus Energiebilanz mit Reibung und Luftwiderstand (Beleg: `sim-bahnen-strecke`: Naht in Lage, Tangente und Krümmung geschlossen; Tempo bis auf 2 km/h am Auftrag)
- [x] Lift, Launch, Halt und Bremse als eigene Abschnitte, Wagen folgen einzeln (Beleg: `sim-bahnen-strecke` „Abschnitte“, `sim-bahnen-zuege`: jeder Wagen mit eigenem Ort und eigener g-Kraft)
- [x] Blocksicherung: nie zwei Züge im selben Block (Beleg: `sim-bahnen-zuege`: 3.600 s Betrieb, 0 s mit zwei Zügen im Block, kleinster Abstand 3,2 m)
- [x] Lichtraum 2,5 m, 5 m über Wegen, Stützen nie auf Wegen, in Gebäuden oder im Wasser (Beleg: `sim-bahnen-strecke`: vier Tests „Abnahme 6“, auch in den Hallen: 340 Stützen der Simulation und die 177 gemalten mit 335 Füßen aus `tools/park/data/stuetzen.json`, 0 Verstöße)
- [x] Grenzwerte +4,5 g, −1,2 g, 1,2 g seitlich; verschobene Punkte gemeldet (Beleg: `sim-bahnen-strecke` „Abnahme 5“: höchstens +4,44 / −1,13 / 1,11 g; Punkte in `sim-bahnen.md`)
- [x] Boote folgen Strömung und Gefälle, der Bootslift hebt senkrecht (Beleg: `sim-bahnen-strecke` „Bootslinien“: 21,96 m Hub, 0,02 m seitlich; im Spiel fährt das Becken sichtbar im Schacht hoch)
- [x] Mitfahren in jeder Bahn, jedem Boot, jeder Gondel mit Tempo, Höhe und g-Kraft (Beleg: `bahnen-mitfahren`: alle 14 bis zum Ausstieg; `bahnen-ansicht` „Anzeige: Auf allen 14 Bahnen“: alle drei Werte auf jeder Fahrt; alle 14 in Firefox ganz mitgefahren)

**Fahrgeschäfte (Plätze je Einheit, Abstand, Gäste pro Stunde, Mindestgröße)**
- [x] Der Sturz der Maschine (18 Plätze, alle 80 s, 810 pro Stunde, 140 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 103 s, 109 km/h, 4,2 g, Messlatte 140; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Volldampf (20 Plätze, alle 62 s, 1.160 pro Stunde, 130 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 83 s, 97 km/h, 4,4 g, Messlatte 130; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Leuchtturm der Winde (40 Plätze, alle 600 s, 240 pro Stunde, 100 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 78 s, 58 m, oben Blick über alle vier Welten, jede mindestens 6 s (`bahnen-ansicht` „Leuchtturm“), Messlatte 100; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Sturmbucht (6 Plätze, alle 24 s, 900 pro Stunde, 120 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 127 s, 7 Szenen, Messlatte 120; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Die Schmugglergrotte (8 Plätze, alle 48 s, 600 pro Stunde, keine) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 125 s, 7 Szenen; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Hafenrundfahrt (16 Plätze, alle 144 s, 400 pro Stunde, keine) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 131 s, 7 Szenen; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Die Rache der Inka (28 Plätze, alle 90 s, 1.120 pro Stunde, 140 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 78 s, 77 km/h, 4 Inversionen, Messlatte 140; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Familienachterbahn (20 Plätze, alle 80 s, 900 pro Stunde, 110 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 50 s, 44 km/h, Messlatte 110; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Pyramide: Grabkammern (14 [V] Plätze, alle 72 s, 700 pro Stunde, keine) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 101 s, 7 Szenen; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Pyramide: Wildwasserbahn (10 [V] Plätze, alle 60 s, 600 pro Stunde, 120 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 98 s, 74 km/h, Lift und Sturz außen, Messlatte 120; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Der Dschungel-Schweber (4 Plätze, alle 18 s, 800 pro Stunde, keine) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 104 s, 15 m hoch; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Flug über die Arktis (20 Plätze, alle 72 s, 1.000 pro Stunde, 140 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 135 s, 55 km/h, 3,8 g, Messlatte 140; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Durch das Eis (14 Plätze, alle 72 s, 700 pro Stunde, 120 cm) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 61 s, 37 km/h, Messlatte 120; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Die Legende des Nordlichts (14 [V] Plätze, alle 72 s, 700 pro Stunde, keine) (Beleg: `sim-bahnen` „Abnahme 7“; Firefox 97 s, 6 Szenen, mit echtem Anstehen; Größe: `bahnen-ansicht` „Messlatten“)
- [x] Mini-Fabrik (ohne Durchsatz) (Beleg: `maschinen-inhalt` „Kletterfabrik“ und drei Räder-Tests: Netz, Brücken, drei Rutschen, Zahnräder, Wasserspiel, Lorenkarussell, Elternbank; ein Eingang, unten nur die Notgasse 1)
- [x] Der vergessene Tempel (ohne Durchsatz) (Beleg: `dschungel-welt`: Rundweg, Bach, Bambusbrücke, Wasserfall, versteckte Stellen; Spießkarren 12 bis 14 Uhr)
- [x] Die Eiswand (ohne Durchsatz) (Beleg: `polar-spiel`: drei Routen, Hängebrücken, Rutsche, vier kletternde Gäste)
- [x] Das Forschungslager (ohne Durchsatz) (Beleg: `polar-spiel` „vier Mitmachstationen“: Bohrkern, Funk, Polarlicht, Spuren)

## Stufe 4: Reich der Maschinen fertig gestaltet

- [x] Fabrikstadt um 1880: Backstein, Gusseisen, Messing, Kupfer, Ruß, Glut; die sechs Farben des Auftrags (gemessen: 55 % der Pixel am Kesselplatz liegen bei den fünf Bauteilfarben, im Hafen 22 %; Glut brennt in Fenstern und Feuerschalen; Zahnradgruppen an den Wänden drehen, `bild/maschinen.js` GRUPPEN)
- [x] Rohrbrücken über den Gassen, Ventile zischen alle 20 Sekunden, alle 5 Minuten großer Dampfstoß am Kesselplatz mit Pfeife (Test „Quellen aus der Karte … der Dampfstoß kommt alle fünf Parkminuten“, Ventile ZISCHT 20 s und Pfeife in `bild/leben.js`)
- [x] Kesselplatz mit Fotopunkt „Die Schaltzentrale“: Schwungrad 12 m, Kolben und Pleuel gekoppelt (Schwungrad im Bild 300 Punkte = 12,0 m, Kurbel und Pleuel aus einem Winkel in `maschinen/takt.js`; Test „Dampfstoß und Kreuzkopf …“)
- [x] Der Sturz der Maschine: acht Stationen der Fahrt (Wartebereich, Schmelzöfen, Presshammer, Lift durchs Dach, Halt, Sturz, Figuren, Einfahrt) (zehn Szenen decken alle acht; Tests „Fahrt: Jede Bahn kommt an, jede Szene …“ und „Sturz: „Drei Sekunden“ und Pfiff …“)
- [x] Volldampf: sieben Stationen der Fahrt (Turbinen, erster Launch im Dunkeln, Ausbruch, Schornsteine, zweiter Launch, Hügel, Korkenzieher) (acht Szenen decken alle sieben; Test „Fahrt: Jede Bahn kommt an …“; Turbinen und 11 Lichttore der Abschussgasse laufen mit dem Zug, `bild/maschinen-innen.js`)
- [x] Mini-Fabrik: Kletterfabrik, drei Rutschen, drehbare Zahnräder, Wasserspiel, Lorenkarussell, Sitzplätze für Eltern (drei Türme, sechs Bänke; Tests „Mini-Fabrik: drei Räder zugleich …“, „Mini-Fabrik, Kinder …“, „Kletterfabrik: Netz, Decks …“)
- [x] Stahltor: zwei Backsteintürme, sieben Zahnräder, Flügel öffnen in 6 Sekunden mit Dampf; drei Einlassachsen mit doppelt so vielen Spuren (zusammen 3.600 je Stunde, 24 Leute am Morgen), Wartezone für 800 (TOR.sek 6, sieben Räder ZAHN; Tests „3.600 je Stunde auf drei Achsen“, „Morgens am Tor: 12 Helfer …“, „Spitzentag …“)
- [x] Die Kohlen-Lore: mobile Grubenwagen (Tests „Kohlen-Lore: fährt nach Fahrplan …“ und „… am gemalten Stand vorbei …“)
- [x] Klang und Nachtlicht der Welt (orange-gelb, Feuerschalen, glühende Fenster) (Tests „Klang: Vom Schwungrad weg …“, „Uhr der Lichter …“, „Feuer: Schalen und Fackeln brennen von 18 Uhr …“)

**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**
Fassade und Nachtlicht misst kein Test: alle 43 Bauten der Stufen 4 und 5 am 30.12.2026 in Firefox bei 412 × 780 um 12:00 und 18:40 Uhr angesehen, ohne Seitenfehler. `test/park/west-bauten.test.mjs` misst je Bau die Lage, den Fußweg, das nächste Licht, die Tür (um 14 Uhr geht sie auf, drinnen führt der Weg wieder zur Tür nach draußen) und was davor auf Augenhöhe steht (Stellen zum Antippen, Leute).
- [x] Gießhalle · Der Sturz der Maschine (196/379, 67 × 45 m, 22.0 m hoch) (`west-bauten`: 0,2 m neben dem Soll, Licht nach 1,1 m, Tür offen, 2 Stellen und Leute draußen)
- [x] Turbinenhalle · Multi-Launch Coaster (412/473, 64 × 40 m, 18.0 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 1,1 m, Tür offen, eine Stelle draußen)
- [x] Mechanikerladen (300/461, 15 × 15 m, 6.9 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 1,1 m, Tür offen, 2 Stellen und Leute draußen)
- [x] Schornstein-Lounge (335/433, 14 × 13 m, 12.0 m hoch) (`west-bauten`: 1 m neben dem Soll, Licht nach 1,1 m, Tür offen, 3 Stellen und Leute draußen)
- [x] Der Dampfkessel (300/412, 15 × 13 m, 9.0 m hoch) (`west-bauten`: 0,8 m neben dem Soll, Licht nach 1,1 m, Tür offen, eine Stelle draußen)
- [x] Kesselhaus (356/409, 23 × 19 m, 8.5 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 1,1 m, Tür offen, eine Stelle draußen)
- [x] Walzwerk (262/379, 22 × 17 m, 8.5 m hoch) (`west-bauten`: 0,4 m neben dem Soll, Licht nach 3,1 m, begehbar, 5 Stellen und Leute draußen)
- [x] Toiletten Maschinen (290/453, 10 × 9 m, 6.9 m hoch) (`west-bauten`: 0,8 m neben dem Soll, Licht nach 1,1 m, Tür offen, eine Stelle draußen)
- [x] Wartebereich Der Sturz der Maschine (227/382, 20 × 20 m, 12.0 m hoch) (`west-bauten`: 1,6 m neben dem Soll, Licht nach 1,1 m, Tür offen, 3 Stellen und Leute draußen)
- [x] Wartebereich Volldampf (379/434, 17 × 16 m, 9.0 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 1,1 m, Tür offen, eine Stelle draußen)
- [x] Premium-Lounge (345/367, 15 × 12 m, 9.0 m hoch) (`west-bauten`: 0,3 m neben dem Soll, Licht nach 1,1 m, Tür offen, 6 Stellen und Leute draußen)
- [x] Information Maschinen · Kinderwarteraum (319/441, 13 × 10 m, 8.0 m hoch) (`west-bauten`: 0,8 m neben dem Soll, Licht nach 0,5 m, Tür offen, 12 Stellen und Leute draußen)
- [x] Toiletten Schlackengasse (250/396, 10 × 9 m, 7.0 m hoch) (`west-bauten`: 0,9 m neben dem Soll, Licht nach 1,1 m, Tür offen, 3 Stellen und Leute draußen)
- [x] Toiletten Kohlengasse (391/383, 10 × 9 m, 6.0 m hoch) (`west-bauten`: 0,3 m neben dem Soll, Licht nach 0,5 m, Tür offen, eine Stelle draußen: rotes Ventilrad am Rohr)
- [x] Toiletten Verteilerplatz (303/475, 11 × 10 m, 7.0 m hoch) (`west-bauten`: 0,4 m neben dem Soll, Licht nach 1,1 m, Tür offen, 2 Stellen und Leute draußen)
- [x] Toiletten Ventilgasse (321/348, 10 × 9 m, 6.0 m hoch) (`west-bauten`: 0,4 m neben dem Soll, Licht nach 1,1 m, Tür offen, 6 Stellen und Leute draußen)
- [x] Toiletten Hinterhof (278/443, 10 × 9 m, 6.0 m hoch) (`west-bauten`: 0,4 m neben dem Soll, Licht nach 1,1 m, Tür offen, 2 Stellen und Leute draußen)
- [x] Stahltor (358/494, 27 × 8 m, 14.0 m hoch) (`west-bauten`: 0,7 m neben dem Soll, Licht nach 2,3 m, begehbar, 8 Stellen und Leute draußen)
- [x] Kühlhaustor (427/372, 19 × 9 m, 6.5 m hoch) (`west-bauten`: 0,2 m neben dem Soll, Licht nach 4,5 m, begehbar, 4 Stellen und Leute draußen)
- [x] Mini-Fabrik (258/450, 48 × 34 m) (`west-bauten`: 1,2 m neben dem Soll, Licht nach 8,7 m, begehbar, 32 Stellen und Leute draußen)
- [x] Die Schaltzentrale (327/395, 22 × 18 m) (`west-bauten`: 0,1 m neben dem Soll, Licht nach 6,7 m, begehbar, 18 Stellen und Leute draußen)
- [x] Kesselplatz (325/394, 46 × 41 m) (`west-bauten`: 0,8 m neben dem Soll, Licht nach 6,7 m, begehbar, 28 Stellen und Leute draußen)

## Stufe 5: Hafenstadt mit Hotel

- [x] Nordeuropäischer Hafen: Holz, Backstein, Laternen, Netze, Taue, Masten über den Gassen; Kanäle direkt an den Hauswänden mit Brücken
- [x] Leuchtturm der Winde: Gondel dreht beim Aufstieg, Kapitän Sturmwind, oben zieht der Blick aus dem Fenster über alle vier Welten, nachts Lichtkegel, außerplanmäßig für Hotelgäste (Tests „Leuchtturm: Der Anker geht hoch …“, „Leuchtturm …“ und „Aus der Höhe …“ und „Leuchtturm: nach Parkschluss für Hotelgäste eine Nachtfahrt …“, Lichtkegel in `bild/leben.js`)
- [x] Sturmbucht: fünf Stationen (Bootshaus, Piraten mit Wasserkanonen und Mitspritzen vom Rand, Strudel, Sturm, Trockner), 30 Boote (sieben Szenen, 17 Holzkanonen; Tests „Fotodruck, Trockner, Wasserkanone …“ und `sim-bahnen.test.mjs` (30 Boote))
- [x] Die Schmugglergrotte: sieben Szenen bis zum Showdown Schiff gegen Zollboot (Test „Schmugglergrotte: … Rundkurs auf dem Wasser, an dem die sieben Szenen der Reihe nach liegen“)
- [x] Hafenrundfahrt: sechs Szenen an den Ufern (Werft, Fischmarkt, Seemannsbraut, Kartograf, Walbeobachter, Heimkehr) (alle sechs als Figuren am Ufer in `bahnen/kulisse.js`; Test „Fahrt: Jede Bahn kommt an, jede Szene …“)
- [x] Abendshow 19:30 Uhr, 15 Minuten, danach alle 15 Minuten eine kurze Projektion (Tests „Akte: lückenlos 15 Minuten …“ und „Der Abend …“; Lichtbilder 20:00 bis 22:45 alle 15 Minuten; zwei Rollstuhlplätze am Westkai, Tests „Rollstuhlplätze am Westkai …“ über die laufende Menge und „Absage: Wer vorn sitzt oder steht …“)
- [x] Schatzsuche: Start am Infopunkt Hafen, Hinweise, Rätsel, Belohnung am Hafenbecken (Test „Schatzsuche: von der Information über fünf Seiten zur Truhe und zum Kapitän …“)
- [x] Hafenhotel als Häuserfront des Hafens
- [x] Klang, Salzluft am Übergang, warme Laternen, Spiegelungen (Tests „Übergang Maschinen → Hafen …“ und „Klang: Wellen am Becken …“ (Möwen, knarrendes Holz); Spiegelbilder in `bild/hafenstadt.js`)

**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**
- [x] Die Schmugglergrotte (289/299, 81 × 46 m, 15.0 m hoch) (`west-bauten`: 2,6 m neben dem Soll, Licht nach 1,1 m, Tür offen, 14 Stellen und Leute draußen)
- [x] Hafenhotel (161/187, 222 × 53 m, 19.0 m hoch) (`west-bauten`: Mitte im Umriss, Licht nach 1,2 m, Tür offen, 70 Stellen und Leute draußen)
- [x] Kapitänskajüte (213/215, 17 × 13 m, 13.0 m hoch) (`west-bauten`: 0,8 m neben dem Soll, Licht nach 0,6 m, Tür offen, 3 Stellen und Leute draußen)
- [x] Markthalle am Kai (275/267, 16 × 13 m, 10.0 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 1,1 m, Tür offen, 7 Stellen und Leute draußen)
- [x] Hafenkneipe (189/234, 15 × 13 m, 11.0 m hoch) (`west-bauten`: 0,6 m neben dem Soll, Licht nach 1,1 m, Tür offen, eine Stelle draußen)
- [x] Die Schiffskammer (218/298, 14 × 12 m, 10.0 m hoch) (`west-bauten`: 0,3 m neben dem Soll, Licht nach 0,9 m, Tür offen, 4 Stellen und Leute draußen)
- [x] Kontorhaus · Anleger Hafenrundfahrt (261/221, 14 × 13 m, 13.0 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 1,1 m, Tür offen, 3 Stellen und Leute draußen)
- [x] Station Sturmbucht (197/300, 12 × 10 m, 9.0 m hoch) (`west-bauten`: 0,9 m neben dem Soll, Licht nach 1,1 m, Tür offen, 3 Stellen und Leute draußen)
- [x] Eiskiosk am Leuchtturm (237/295, 8 × 7 m, 6.0 m hoch) (`west-bauten`: 0,6 m neben dem Soll, Licht nach 1,1 m, Tür offen, 3 Stellen und Leute draußen)
- [x] Toiletten Hafen (253/196, 10 × 9 m, 7.0 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 1,1 m, Tür offen, eine Stelle draußen: Wäscheleine)
- [x] Information Hafen · Kinderwarteraum (189/280, 10 × 8 m, 9.0 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 0,9 m, Tür offen, 2 Stellen und Leute draußen)
- [x] Toiletten Teergasse (177/231, 9 × 9 m, 7.0 m hoch) (`west-bauten`: 0,7 m neben dem Soll, Licht nach 1,1 m, Tür offen, eine Stelle draußen: Fische am Gestell)
- [x] Toiletten Hansaplatz (239/154, 9 × 7 m, 7.0 m hoch) (`west-bauten`: 0,5 m neben dem Soll, Licht nach 1,1 m, Tür offen, 5 Stellen und Leute draußen)
- [x] Toiletten Netzmachergasse (298/208, 10 × 9 m, 7.0 m hoch) (`west-bauten`: 0,2 m neben dem Soll, Licht nach 0,5 m, Tür offen, 4 Stellen und Leute draußen)
- [x] Toiletten Hafenbecken (254/290, 10 × 9 m, 7.0 m hoch) (`west-bauten`: 0,6 m neben dem Soll, Licht nach 1,1 m, Tür offen, 2 Stellen und Leute draußen)
- [x] Schmugglertor (217/336, 17 × 9 m, 11.0 m hoch) (`west-bauten`: 0 m neben dem Soll, Licht nach 3,8 m, begehbar, 4 Stellen und Leute draußen)
- [x] Leuchtturm der Winde (233/262, 17 × 17 m, 65.0 m hoch) (`west-bauten`: 0,4 m neben dem Soll, Licht nach 4,2 m, begehbar, 4 Stellen und Leute draußen)
- [x] Hafenbecken (230/256, 64 × 57 m) (`west-bauten`: 1,2 m neben dem Soll, Licht nach 7,5 m, begehbar, 49 Stellen und Leute draußen)
- [x] Sturmbucht · Der Zorn der See (170/308, 59 × 54 m) (`west-bauten`: 1,7 m neben dem Soll, Licht nach 0 m, begehbar, 4 Stellen und Leute draußen)
- [x] Hafenrundfahrt (159/212, 121 × 52 m) (`west-bauten`: Mitte im Umriss, Licht nach 6,8 m, begehbar, 10 Stellen und Leute draußen)
- [x] Hansaplatz (225/143, 31 × 25 m) (`west-bauten`: 1,6 m neben dem Soll, Licht nach 5,9 m, begehbar, 12 Stellen und Leute draußen)

## Stufe 6: Dschungel mit Pyramide

- [x] Tropen, Ruinen, Ägypten und Afrika: Fels, Pflanzen, Wasserläufe, Bambusbrücken, Hügel (an 17 Stellen bei Tag und Nacht angesehen; `dschungel-bild`: „Tiefe: an jedem der drei Tore …“)
- [x] Die Rache der Inka: Heiligtum als Wartebereich, Zug taucht unter den Wartenden durch, vier Inversionen in Felsschluchten (`innen-dschungel`: „Station der Inka …“; Rechenkern: 4 Inversionen, 77 km/h, 9 Szenen; mitgefahren)
- [x] Familienachterbahn: klappriger Forscherzug durch Ruinen (10 Loren, 4 Szenen, 13 m, 44 km/h; mitgefahren, mit Betriebsstörung und Steg)
- [x] Die Pyramide: Grabkammern mit sieben Szenen (7 Szenen, `innen-dschungel`: „Pyramide: Räume liegen …“; alle sieben im Spiel angesehen)
- [x] Die Pyramide: Wildwasserbahn mit Bootslift und Sturz über die Außenfassade in den See (`dschungel-bild`: „Der Sturz ist das Boot der Bahn …“; Lift 6 auf 28 m, unten 74 km/h; mitgefahren)
- [x] Der Dschungel-Schweber: Gondeln über den Kronen (18 Gondeln, 11 bis 15 m hoch, 3,6 km/h, einmal um die Pyramide; mitgefahren)
- [x] Der vergessene Tempel: Rundweg mit Bach, Wasserfall, versteckten Szenen, mobile Verkäufer (`dschungel-welt`: „Versteckte Stellen …“; Spießkarren mit Kwame am Tempelweg (`kueche/lokale/dschungel.js`))
- [x] Klang (Vögel, Wasser, Trommeln), Luftbefeuchter, Nachtlicht Grün und Gold, beleuchteter Wasserfall (`dschungel-bild`: „Trommeln …“, „Nebel …“, „Nachts: Wasser in Grün und Gold …“)

**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**
- [x] Die Pyramide (454/188, 63 × 63 m, 40.0 m hoch) (Fassade mit Rutsche bei Tag und Nacht angesehen; innen Vorhalle, Tempelsaal, Bahnen, Katakomben)
- [x] Station Die Rache der Inka (414/110, 40 × 16 m, 10.0 m hoch) (goldene Maske über dem Tor, Reliefs, Fackeln; innen Heiligtum mit Graben)
- [x] Station Familienachterbahn (536/236, 29 × 11 m, 6.0 m hoch) (Lore auf dem Dach, Totem, Steinkopf, Feldlager; innen Gleis und Bahnsteig)
- [x] Dschungelcamp (387/251, 19 × 16 m, 8.0 m hoch) (offene Grillfront mit Wimpeln und Tischen, nachts beleuchtet; innen Buffet und Tafeln)
- [x] Expeditionscafé (354/165, 15 × 11 m, 7.0 m hoch) (Holzhaus mit Markise und Laterne; innen Theke, Karten, Globus, Forscherlager)
- [x] Station Dschungel-Schweber (398/191, 15 × 12 m, 8.0 m hoch) (Gondelschild am Dach, Vordach mit Laterne, Säulen; innen Holzdeck mit Gondeln)
- [x] Toiletten Dschungel (462/263, 11 × 9 m, 6.0 m hoch) (Moosdach, leuchtende Fenster, Schild und Türtafel; innen `park-wc`)
- [x] Information Dschungel · Kinderwarteraum (426/253, 13 × 10 m, 7.0 m hoch) (Vordach mit i-Schild; innen Tresen, Kinderwarteraum mit Juna, Erste Hilfe)
- [x] Medizinische Station 2 (490/252, 16 × 11 m, 7.0 m hoch) (Kreuz auf dem Dach und am Vordach, Wegweiser; innen Anmeldung, Behandlung, Ruheraum)
- [x] Toiletten Schlucht (376/261, 10 × 9 m, 6.0 m hoch) (Eckhaus am Hang mit Vordach und Schild, nachts erleuchtet; innen `park-wc`)
- [x] Toiletten Tempelring (499/166, 10 × 9 m, 6.0 m hoch) (Schweber fährt über das Dach, Trommelkorb und Feuerschale daneben; innen `park-wc`)
- [x] Toiletten Ahnenpfad (336/190, 10 × 9 m, 6.0 m hoch) (neben dem Wasserfall, mit Vordach und Schild; innen `park-wc`)
- [x] Toiletten Pyramide (431/129, 10 × 9 m, 6.0 m hoch) (am Pyramidensockel, Holzwand mit Lampe und Statue; innen `park-wc`)
- [x] Tunnel zur Schlucht (360/293, 16 × 11 m, 10.0 m hoch) (drei Steinbögen mit Goldscheiben, Dunst aus den Düsen, nachts Laternen; Klang wechselt am Tor)
- [x] Wurzeltunnel (321/207, 16 × 12 m, 10.0 m hoch) (Wurzelgeflecht über dem Weg, Leuchtpilze, Truhe, Wegbegleiterin Runa)
- [x] Der vergessene Tempel (339/156, 57 × 37 m) (Bach, Wasserfall, Bambusbrücke, Truhe und verborgene Stellen; bei Tag und Nacht angesehen)
- [x] Tempelplatz (404/230, 40 × 32 m) (Sonnenstein als Bodenbild, nachts golden; Trommler dreimal am Tag (`dschungel-welt`: „Trommeln …“))

## Stufe 7: Polarlichterwelt mit Halle und Hotel

- [x] Nordisches Holzdorf im Schnee, Feuerschalen, Lichterketten
- [x] Klimaschleuse: 30 m, Temperatur, Licht und Klang wechseln Schritt für Schritt (`polar-spiel`: „Klimaschleuse in acht Schritten …“; Anzeigen 23, 19, 15, 11, 7, 3 Grad im Bild abgelesen)
- [x] Halle: 12.500 m², außen Gletschermassiv, Eingang als Gletscherspalte, immer dunkel, 13 Grad, LED-Polarlicht an der Decke (12.543 m²; `polar-bild`: „… immer dunkel“; Soll 13 Grad aus der Simulation; `polar-spiel`: „Das Polarlicht wandert …“)
- [x] Wartebereiche beheizt und als Forschungsstation gestaltet, kein Anstehen draußen (`innen-polar`: „Zählungen: Wartebereich für 400 …“; Öfen, Messgeräte und Karten; alle drei angesehen)
- [x] Flug über die Arktis: Liegeposition, Projektionen synchron zur Fahrt (Packeis, Eisbären, Gletscherabbruch, Polarnacht, Nordlicht) (fünf Projektionen nach Fahrsekunde; `bahnen-ansicht`: „Leinwand …“; der Zug verschwand im Tiefflug unter dem Bild, behoben)
- [x] Durch das Eis: Lichtadern zeigen den Weg erst im letzten Moment (die Adern reichen zwei Sekunden voraus (`maleAdern`); in Firefox mitgefahren)
- [x] Die Legende des Nordlichts: sechs Szenen (`innen-polar`: „In der Themenfahrt sieht man die Szenen in der Reihenfolge …“; mitgefahren)
- [x] Die Eiswand: Klettern, Hängebrücken, Rutschen (`polar-bild`: „Eiswand: jede Route …“; 7 Kletterflächen, 6 Hängebrücken, 3 Rutschen)
- [x] Das Forschungslager: vier Mitmachstationen (`polar-spiel`: „vier Mitmachstationen, dann Ausweis und Jacken …“)
- [x] Hotel Polarforschungsstation außen, direkt an der Halle

**Bauten gestaltet (Fassade, Licht, Detail auf Augenhöhe)**
- [x] Polarlichterhalle (522/386, 113 × 111 m, 24.0 m hoch) (Gletscher mit Spalte, Steg und Lichterkette; nachts Schein im Eis; bei Tag und Nacht angesehen)
- [x] Hotel Polarforschungsstation (554/302, 56 × 43 m, 14.0 m hoch) (zwölf Module mit Rotoren, Antennen und Polarlicht-Glasdecken; innen vier Geschosse mit 80 Kabinen)
- [x] Polarimbiss · Forscherlunch (464/317, 11 × 10 m, 7.0 m hoch) (gelbes Holzhaus, Kamin, Vordach, Fisch am Gestell; innen Kesseltheke und Gastraum)
- [x] Arktisches Café (488/287, 14 × 9 m, 7.0 m hoch) (grünes Holzhaus mit Polarlichtbild, Sitzplätze am Feuer; innen Theke und Backstube)
- [x] Die Arktisstation (486/313, 14 × 11 m, 7.0 m hoch) (rotes Haus mit Eiszapfen, Skier und Zelt; innen Kleidung, Souvenirs, Fotowände)
- [x] Restaurant Forschungsstation (450/322, 15 × 10 m, 9.0 m hoch) (braunes Haus mit zwei Kaminen, Fischschild, Tische am Steg; innen drei Geschosse)
- [x] Information Polar · Kinderwarteraum (499/324, 13 × 10 m, 7.0 m hoch) (blaues Haus mit i-Fahne am Dorfplatz; innen Tresen, Kinderraum, Kinderwagen)
- [x] Toiletten Dorfplatz (473/296, 10 × 8 m, 6.0 m hoch) (Holzhaus mit Dachgauben und Lichterkette; innen `park-wc`)
- [x] Toiletten Polar (436/350, 10 × 8 m, 6.0 m hoch) (Holzhaus mit rotem Vordach und Schild; innen `park-wc`)
- [x] Klimaschleuse (516/269, 30 × 15 m, 11.0 m hoch) (Rippen von Holz mit Ranken bis Eis mit Zapfen; Gradzahlen jetzt als Leuchtziffern lesbar)
- [x] Dorfplatz (507/304, 39 × 34 m) (Windrose mit Polarlicht im Boden, Feuerschalen, Lichterketten; jetzt haben auch die Gäste Atemwolken)

## Stufe 8: Innenräume, Restaurants, Shops, versteckte Unterkünfte

Alle Räume dieser Stufe sind gebaut, eingerichtet und durch ihre Türen erreichbar (`test/park/innen-*.test.mjs`, `rundgang.test.mjs`). Offen steht, wozu noch etwas gehört, das man dort tun kann: Karte, Sortiment, Öffnungszeiten, Einladung.

**Gastronomie (Küche mit Warenaufzug, Spülküche, Kühlzelle, Müllschleuse; Karte laut Detailbuch D)**
- [x] Kesselhaus (Maschinen): Burger, Pulled Pork, Steakburger, gefüllte Backkartoffeln; 200 Plätze, bis 2 Stunden nach Parkschluss (abnahme-gaeste „Detailbuch D“: 200 Sitze auf zwei Ebenen, 11 bis 22 Uhr)
- [x] Der Dampfkessel (Maschinen): Premium-Sandwiches mit Iberico, Steak, Hähnchen, Ei, Fisch, dazu einfache Sorten; 80 Außenplätze, bis 2 Stunden nach Parkschluss (abnahme-gaeste „Terrasse“: 80 Hocker draußen, zu jeder Uhrzeit so viele besetzt, wie die Simulation zählt, 10 bis 22 Uhr)
- [x] Schornstein-Lounge (Maschinen): Frühstück, Kaffee, Kuchen, Waffeln; 7 bis 11 Uhr, bis 9 Uhr nur Hotelgäste und Mitarbeiter (abnahme-gaeste „Detailbuch D“: 60 Sitze; vor neun sitzen dort nur Hotelgäste: „Hotelgäste“, das Tor öffnet erst dann)
- [x] Die Kohlen-Lore (Maschinen): Süßes in Kohleoptik; mobile Grubenwagen (kueche-personal „Fünfzehn mobile Stände“; `lokale/maschinen.js`)
- [x] Hafenkneipe (Hafen): Seemannskost, Fisch, Bier vom Fass, Barbereich; rustikal (abnahme-gaeste „Detailbuch D“; Tresen und Shantychor: kueche-personal)
- [x] Kapitänskajüte (Hafen): Hummer, Garnelen, Austern, frischer Fisch; abends, Dachrestaurant nur auf Einladung (kueche-lokale „Dach und Séparée nur mit Einladung“, 17 bis 23 Uhr)
- [x] Markthalle am Kai (Hafen): maritimes Street-Food an kleinen Ständen; offene Markthalle (abnahme-gaeste „Detailbuch D“: vier Stände auf einer Karte)
- [x] Eiskiosk am Leuchtturm (Hafen): Getränke und Eis; Kühlung sichtbar im Kanalwasser, hygienisch getrennt (Punkt `kueche-eiskiosk-kanal`: Rohr im Kanal, eigener Kreislauf)
- [x] Tempelsaal (Dschungel): Menü mit Hummus und Dukkah, Lamm mit Berbere, Tajine, Sauerbraten nordafrikanisch, Süßwasserfisch, Datteln und Feigen; 180 Plätze, abends, Reservierung und Dresscode (kueche-lokale „Tempelsaal: Tisch, Sakko, Karte“; 180 Sitze: abnahme-gaeste)
- [x] Dschungelcamp (Dschungel): Buffet, Grillstation, Spieße, Currys, ganze Früchte; mittags und abends, offene Hütte (abnahme-gaeste „Detailbuch D“; 11:30 bis 14:30 und 17 bis 20 Uhr)
- [x] Tempelbar (Dschungel): exotische Cocktails; abends, Katakomben, versteckter Eingang (kueche-lokale „Tempelbar: Das Rätsel des Tages“, 18 bis 23 Uhr)
- [x] Expeditionscafé (Dschungel): Frühstück und Snacks; ab 7 Uhr, Forscherlager (abnahme-gaeste „Detailbuch D“; 7 bis 20 Uhr)
- [x] Forschungsstation (Polar): Lachs, Rentier, Elch, Kabeljau, Bison, Wurzelgemüse, Ahornglasur, Poutine; 160 Plätze, abends nur Hotelgäste (kueche-lokale „abends nur mit Zimmernummer“; 160 Sitze: abnahme-gaeste)
- [x] Eisbar (Polar): arktische Cocktails in Eisgläsern; eigener Kälteraum, Umhänge am Einlass (kueche-lokale „Eisbar nur mit Umhang“)
- [x] Polarimbiss und Forscherlunch (Polar): Suppen, Eintöpfe, Tagesgerichte, heiße Schokolade; schnell und warm (abnahme-gaeste „Detailbuch D“; 10 bis 20 Uhr)
- [x] Arktisches Café (Polar): Frühstück, Gebäck; ab 7 Uhr, Lounge mit Polarlicht (abnahme-gaeste „Detailbuch D“; 7 bis 20 Uhr)
- [x] Hotelbar im Hafenhotel (Hafen): edle Spirituosen, Burger, Austern, Kaviar; drei Séparées nur auf Einladung (hotels-haus „Séparées: Butler an der Kordel, nur auf Einladung“)
- [x] Premium-Lounge für 200 Premium-Gäste (parkapp-essen „Premium und VIP“; 200 Karten je Tag in der Leitung)
- [x] App-Vorbestellung mit Abholzeit, Allergene, vegetarisches Gericht in jedem Restaurant (parkapp-essen „Vorbestellen“, „Speisekarten … vegetarisches Gericht, Allergene“)

**Shops**
- [x] Mechanikerladen: Parkartikel, Zahnräder, Mini-Dampfmaschinen, Vintage-Kleidung; Zahnradwand, laufende Transmissionsriemen unter der Decke (abnahme-gaeste „Detailbuch E“; laufende Riemen: shops-bild)
- [x] Die Schiffskammer: Modellschiffe, Mützen, Seekarten; Rumpfspanten als Regale [V] (abnahme-gaeste „Detailbuch E“; shops-laeden)
- [x] Der Tempelwächter: Abenteuer- und Archäologieartikel; in der Pyramide, ein Regal verdeckt den Geheimgang (shops-laeden „Hinter dem linken Regal … Gang ins Herz der Pyramide“)
- [x] Die Arktisstation: warme Kleidung, Souvenirs, Polarlichtfotos; Expeditionslager [V] (abnahme-gaeste „Detailbuch E“; Polarlichtbilder: shops-bild)
- [x] Fotodruck an jeder großen Bahn, Einkäufe ins Hotel oder zum Ausgang (neun Stände, alle sechs Achterbahnen: bahnen-ansicht; Kulisse zu jedem Pappwagen: shops-laeden „Fotodruck“; Bote: shops-laeden „Bote nach Wahl“)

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
- [x] Hotelbar mit Panoramafenster, drei Séparées nur auf Einladung (hotels-haus „Séparées“, hotels-bild „Abendshow“)
- [x] 105 Standardzimmer (24 m²), 30 Familienzimmer (34 m², Kojenbetten), 15 Suiten (55 m²)
- [x] Eigentümersuite mit eigenem Aufzug und Büro
- [x] Personalflur, Wäscheschacht, Lastenaufzug zum Servicegang
- [x] Hotelgäste bis 23 Uhr in der Hafenstadt, Übergänge dann geschlossen (abnahme-gaeste „Hotelgäste“; um 21:30 gemessen: alle fünf inneren Sektortore zu, mit Posten davor)

**Polarforschungsstation, 80 Zimmer**
- [x] Forscherkabinen: Metallwände, Messgeräte, Funkgeräusche, Bullaugen mit Polarlicht (abnahme-gaeste „Polarforschungsstation“: Funk in allen 80 Kabinen)
- [x] Premiumzimmer mit Polarlicht-Glasdecke
- [x] Temperierter Gang zur Halle, bis 23 Uhr Zugang zur Polarlichterwelt (hotels-haus „ab elf steht Ragna vor dem Gang“)
- [x] Rettungswege aus jedem Flur ins Freie

**Versteckte Unterkünfte (jede mit zweitem Fluchtweg über den Servicegang, Frischluft, Brandmelder, Notlicht, Notruf)**
- [x] Maschinenkammer (signature, 1000 Euro, 186/403): Ingenieursbunker unter der Gießhalle, Kupferrohre, Bullauge auf die Schienen. Zugang im Servicegang, beschriftet als Wartungstür (Stahltür mit Schild an der Westwand der Achterbahnwerkstatt).
- [x] Dschungelversteck (signature, 2000 Euro, 491/150): Baumhaus in den Trägern des Dschungel-Schwebers, Leiter in einer Ruine, Glasfront zur Pyramide, Hängematte.
- [x] Unterwasserkapsel (signature, 3000 Euro, 215/269): unter dem Hafenbecken, Glasdecke und zwei Glaswände, Holz, Kamin. Tür sieht aus wie ein Lagerraum.
- [x] Hinter dem Wasserfall (signature, 4000 Euro, 329/181): Raum im Fels, Glasfront hinter der Wasserwand, Steinbadewanne.
- [x] Das Herz der Pyramide (signature, 5000 Euro, 454/186): Suite auf halber Höhe, Geheimgang hinter einem Regal im Shop, Glaswand zum Schacht der Wildwasserbahn, Butlerservice. (abnahme-gaeste „Butlerservice“: Bad, Getränk, Sakkos, Schuhe)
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

- [x] Gäste: Familien, Paare, Gruppen mit Zielen, Hunger, Müdigkeit, Budget; buchen Zeitfenster, warten, essen, kaufen, Toilette (sim-gaeste „Zeitfenster“, „Tagesablauf“, „Zufriedenheit und Ausgaben“; im Gespräch: besucher-lage „Jedes Thema“)
- [ ] Verteilung am Spitzentag: 4.100 Gassen und Plätze, 3.600 Wartebereiche, 900 Fahrgeschäfte, 900 Restaurants, 500 Shops, Hotels, Service (fehlt: 3.600 Wartende; gemessen 6.230, 1.458, 1.040, 705, 546 um 13 Uhr. 10.630 Plätze je Stunde mal 15 Minuten Anstehen ergeben höchstens 2.658, die übrigen warten virtuell und laufen: sim-gaeste „Verteilung“)
- [x] 10.000 Gäste gleichzeitig um 12 Uhr am Spitzentag, Einlassstopp bei 10.000 und Freigabe ab 200 freien Plätzen (gerechnet, `docs/park/sim-gaeste.md`)
- [x] Gedränge: ab 2 Personen pro m² gelb, ab 4 rot, dann Umleitung (besucher-reden „Gedränge“, besucher-lage „Überfüllte Gasse“; Spitzentag höchstens 1,59 je m²)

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
- [x] Vier Informationspunkte mit Kinderwarteraum; kostenlos Pflaster, Sonnencreme, Ladekabel, Regenponchos; Kinderwagenparkplatz (abnahme-gaeste „Informationspunkte“; Wagenplätze: `hafenstadt/hilfe.js`, `maschinen/takt.js`, `park-info-po.kinderwagen`, `park-info-ds.information`)
- [x] 18 Toilettenanlagen, Reinigung alle 20 Minuten (sim-betrieb-pruefung „6 · Toiletten“; gemessen 18 Anlagen, längster Abstand 18 Minuten)
- [x] 15 mobile Stände von 12 bis 14 Uhr (kueche-personal „Fünfzehn mobile Stände“)
- [x] Virtuelle Warteschlange: Nachricht 10 Minuten vorher, höchstens 15 Minuten echtes Anstehen (parkapp-app „Zeitfenster: buchen, Nachricht zehn Minuten vorher“; sim-gaeste: längstes Anstehen 14 Minuten)
- [x] Premium Day (45 Euro, 200 Gäste, eigener Zugang, Lounge) (parkapp-essen „Premium und VIP“; App-Einlass neben der Schlange, sim-gaeste: 200 Karten, höchstens 15 Minuten)
- [x] VIP (200 Euro, 5 Plätze, Begleitung, Tour durch Gänge und Zentrale) (parkapp-essen „Tour mit Begleitung unter die Erde“; fünf Karten je Tag, 0 Minuten Warten)
- [x] App als Bedienfeld: Tickets, Zeitfenster, Live-Wartezeiten, Navigation, Essen vorbestellen, Reservierung, Schatzsuche, Onride-Fotos, Chat (parkapp-app, -essen, -welt: jede Seite, Schatzsuche, Fotos, Chat)
- [x] Onride-Kameras an je zwei Punkten jeder großen Achterbahn (abnahme-gaeste „Onride-Kameras“: zwölf Masten, Blitz beim Vorbeifahren)
- [x] Preise: 59, 42, 185, Jahreskarte 150, Parken 6 Euro (abnahme-gaeste „Kassenhalle“, mit Kinder von drei bis elf, darunter frei; sim-leitung „Zahlen der Dokumente“)
- [x] Beschwerden: Antwort vor Ort in 15 Minuten (besucher-reden „Beschwerde“: 15 Minuten vor Ort, 24 Stunden schriftlich)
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

- [x] Uhrzeit und Wetter: Sonne, Regen, Gewitter, Schnee; nasses Pflaster spiegelt (`wetter.test.mjs`; Laternen spiegeln sich in `bild/leben.js`, sechs Lagen im Firefox angesehen). Frei wählbar im Leitstand, „Park und Tag“, „Planspiel“: Wetter bis zum Ende des Tages, Uhr nur vorwärts (`leitstand-befehle.test.mjs` „Planspiel“, im Firefox gespielt)
- [x] Öffnungszeiten der Jahreszeit gelten für alle: Personal, Gäste, Läden, Lokale, Termine und ihre Sätze (`oeffnung.test.mjs`; Wintertraum im Firefox: Laden 10:03 zu, 20:33 offen)
- [x] Oberfläche ausblendbar, Bildstufen „Hoch“ und „Mobil“, Bildschirmfoto: Blatt „Mehr“ (Auftrag Kapitel 1 und 17; `ansicht.test.mjs`, im Firefox bedient)
- [x] Flächen für neue Attraktionen auf dem Parkplan, alle fünf Jahre eine (Detailbuch J; `leitstand-plan.test.mjs` „Baufelder“)
- [x] Nach Parkschluss: Laternen niedrig, schwarzes Kanalwasser, Leuchtturm dreht (`bild-licht.test.mjs` „Nach Parkschluss“, `hafenstadt-rahmen.test.mjs` „Leuchtfeuer“)
- [x] Klang je Welt mit weichen Übergängen, Fahrgeräusche, Stimmen, Funk in den Gängen, Stummschalter (`jahreszeit-klang.test.mjs`, `jahr-naht.test.mjs` „Klang“; Pegel im Firefox je Ort gemessen, aus = 0,01 statt 19)
- [x] Halloween: bis 23 Uhr, Reich der Maschinen als Horrorzone, Nebel, Darsteller, 40 Zusatzkräfte (`jahreszeit-jahr.test.mjs` und `maschinen-inhalt.test.mjs` „Halloween“, Nebel in `bild/maschinen.js`)
- [x] Wintertraum: Hafenstadt im Schnee, Weihnachtsmarkt, Heizstrahler (`hafenstadt-leben.test.mjs` „Wintertraum“ und „Glasdach“, `hafenstadt-bild.test.mjs`; 14 bis 22 Uhr)
- [x] Frühlingserwachen: Blüten im Dschungel, Schulprogramme (`dschungel-bild.test.mjs` „Frühling“, `jahreszeit-jahr.test.mjs` „Schulklassen“, drei Fächer)
- [ ] Nachtpark: Sommernächte 18 bis 24 Uhr (fehlt: die Stunde von 23 bis 24 Uhr. Die Rechenkerne gaeste, betrieb, sicherheit und leitung schließen ihren Tag um Mitternacht; bis 23 Uhr läuft er, `jahreszeit-jahr.test.mjs`)
- [x] Flughafen-Lounge Frankfurt: eigene Szene, 300 m², Vorschau aller Welten, Buchung, Check-in, Transfer (183 Felder = 299,8 m²; `lounge-betrieb.test.mjs`, Ankunft mit Bordkarte `einzug-ablauf.test.mjs`)

**Übergänge zwischen den Welten (Detailbuch B), Klang und Licht blenden über die Weglänge**
- [x] Eingang → Maschinen: Die Wartezone ist schon Teil der Industriestadt. Tor, Dampf, Zahnräder. Der Verteilerplatz dient nur der Orientierung. (Tor, sieben Räder, Dampf; am Platz Parkplan und Leuchttafel mit Namen und echten Wartezeiten, Tests „Tafeln am Verteilerplatz …“ und „Leuchttafel: …“)
- [x] Maschinen → Hafen: Industrielärm wird leiser, Möwen und Salzgeruch werden stärker. Der Weg folgt dem Wasser. (gemessen auf dem Weg: Maschinen 0,38 → 0,15, am Becken Wasser 0,44; Fässer mit Salzluft, Möwen; der Kanal läuft ab dem Schmugglertor links neben dem Weg mit, erst 14, dann 8 bis 11 Felder entfernt, im Handybild ab y 250 am linken Rand, am Becken ein Feld; Test „Übergang Maschinen → Hafen …“)
- [x] Hafen → Dschungel: Pflanzen werden dichter, die Luft feuchter. Der Leuchtturm ist das Letzte, was man vom Hafen sieht. (`dschungel-welt`: „Übergänge …“; am Wurzeltunnel zeigt Runa den letzten Blick auf den Leuchtturm; Stück für Stück angesehen)
- [x] Dschungel → Polar: Klimaschleuse, 30 m lang: warm zu kühl, hell zu dunkel, Trommeln zu Windstille. (`polar-spiel`: „Klimaschleuse in acht Schritten …“; `dschungel-bild`: „Licht: im Tor wird es dunkel …“; Schritt für Schritt angesehen)
- [x] Polar → Maschinen: Kühlhaustor: Kälte und Stille kippen zurück in Dampf und Glut. (`polar/klang.js`: Glut und Hubschläge ab der Mitte; Reif und Dampf treffen sich im Tor; angesehen)

**Phase 2 „Die Naturgewalt“ (umschaltbar)**
- [x] Hypercoaster 75 m (`phase2-tag` „Strecken …“: 75,3 m hoch, 958 m lang, 131 km/h, höchstens 4,5 g, 20.919 m² gegen 20.428 im Plan; fünf Täler mit Fontänen; `phase2-tag` „Öffnungszeiten“: offen 8:30 bis 23:30, danach steht der Zug leer; auf Plan und in der Suche; angesehen)
- [x] Launch Tower im Felsschlot (`phase2-tag` „Acht Stationen …“: 36 s, acht Sekunden dunkler Schacht, 62 m hoch auf einer Wassersäule, Rundblick, vier weitere Schübe; angesehen)
- [x] Höhlenfahrt mit Geysiren und Biolumineszenz (`phase2-tag` „Bilder …“: 58 s, sechs Szenen, fünf Geysire, leuchtender Fluss, Wasserfall; angesehen)
- [x] Felsenbahn für Familien (`phase2-tag` „Strecken …“: 44 km/h, 18,5 m, höchstens 2 g, drei Tunnel, am Wasserfall vorbei; angesehen)
- [x] Hotel im Fels, 80 Zimmer (50, 18, 12) (`phase2-tag`: drei Zimmerarten zu 160, 280, 380 Euro auf den Zettel, zwölf Gipfelfenster im Fels; je Art ein Zimmerbild, begehbare Flure gibt es nicht)
- [x] Restaurants Grotte, Felsplateau, Hinter dem Wasserfall (`phase2-tag` „Acht Stationen …“: zwei Karten auf den Zettel, Tisch auf der Insel und am Feuer; der dritte nur mit Einladung, fünf Gänge ohne Rechnung; innen mit Kellner, der jeden Gang bringt; nass gibt es nichts, am Feuer wird man trocken; angesehen)
- [x] Reicht die Fläche nicht, zeigen, wie viel fehlt (`phase2-bau` „Fläche …“, „Ausblick …“: 11.174 m² fehlen, mit allem im Berg 4.608; steht auf Schild, Modell und im fertigen Zustand, vom Gerüst aus in wahrer Größe zu sehen, am Eröffnungstag mit den Grundrissen im Fels; alle Kombinationen gerechnet)

## Stufe 13: Leistung, Selbsttest, Abnahmeliste

- [ ] Bildrate auf Laptop und Smartphone gemessen (Firefox), keine Fehler in der Konsole (fehlt: die Messung am echten Smartphone; Firefox am Rechner siehe „Lage“, keine Fehler in der Konsole)
- [x] Selbsttest mit echten Messwerten als Testlauf (`test/park/`) (30.12.2026: 142 Dateien. Die 123 ohne `sim-`: 1.005 von 1.005 grün; die 19 der Rechenkerne zuletzt am selben Tag vor der Nacharbeit, alle grün)
- [x] Abnahmeliste Punkt für Punkt mit „fertig“ oder „fehlt“ (22 fertig; 3 und 24 fehlen, mit Grund)
- [ ] Zweiter Durchgang: beide Dokumente erneut Zeile für Zeile gegen die Welt (belegt nur für Auftrag Kapitel 14, 16, 17 und Detailbuch B, J, K; fehlt: der Nachweis für die übrigen Kapitel, die Bereiche hatten ihn im Auftrag, nennen ihn im Bericht aber nicht)
- [x] Abgabe: Startanleitung, Annahmen, Abweichungen, bekannte Schwächen, drei Verbesserungen mit der größten Wirkung (`README.md` und `docs/park/welt.md`, `ANNAHMEN.md`, Übertragungstabelle und „Lage“ oben, Verbesserungen hier)
  - Phase 2 als fertige Bahnen, Hotel und Restaurants statt Probestücken: eigene Karte im Berg, zwei Strecken, drei Betriebe.
  - Park bis Mitternacht: Tageswechsel in vier Rechenkernen auf 05:00 Uhr legen, dann läuft der Nachtpark bis 24 Uhr.
  - Durchlauf auf einem echten Smartphone mit Messung der Bildrate; bisher nur Handygröße im Firefox und gedrosseltes Chromium.

## Abnahme: die 24 Punkte des Auftrags

Wortlaut des Auftrags, dahinter in Klammern, wie der Punkt in dieser Welt gemessen wird.

- [x] 1 Alle Bauten aus den Tabellen am richtigen Ort, keine Überschneidung (Test über Karte und Ortsverzeichnis gegen `daten.json`)
- [x] 2 Jeder Eingang zu Fuß erreichbar, alle Hauptwege stufenlos (Suche über die Felder der Karte von jedem Türfeld zum Stahltor)
- [ ] 3 Gassen und Plätze zusammen 24.600 m², keine Stelle schmaler als 3,5 m (Fläche und Engstellen aus den begehbaren Feldern gerechnet) fehlt: 442 m² (24.158 statt 24.600, −1,8 %), das verbindliche Raster gibt nicht mehr her; die engste Stelle ist erfüllt, 3,5 m (Beleg: `karte` „Pflaster“; `sim-gaeste-netz` „Abnahmepunkt 3“ rechnet mit Türfeldern und trennt an den Sektortoren: 24.091 m², engste Stelle 3,84 m; beide scheitern unter 3,5 m)
- [x] 4 10.000 Gäste laufen eine Stunde ohne Stau über 4 Personen pro m² (Gästestrom als Rechnung auf dem Wegenetz, Höchstwert je Abschnitt gemessen) (Beleg: `sim-gaeste` „Abnahmepunkt 4“: 9.979 Gäste, 60 min, Höchstwert 1,19 je m²; ganzer Spitzentag 1,69)
- [x] 5 Alle 7 Schienenbahnen geschlossen, fahren die volle Runde, Grenzwerte eingehalten (Fahrphysik im Testlauf, g-Werte je Bahn) (Beleg: `sim-bahnen-strecke` „Abnahme 5“: höchstens +4,44, mindestens −1,13, seitlich 1,11 g)
- [x] 6 Lichtraum frei, Stützen richtig, Blocksicherung hält (Abstände der Strecken zu Wegen und Bauten, Blocklauf über eine Stunde) (Beleg: `sim-bahnen-strecke`, auch für die gemalten Stützen, `sim-bahnen-zuege`: 0 Verstöße, 0 s mit zwei Zügen im Block)
- [x] 7 Kapazität aller 14 Fahrgeschäfte zusammen 10.630 Gäste pro Stunde (Summe aus Plätzen und Abfahrten der laufenden Fahrgeschäfte) (Beleg: `sim-bahnen` „Abnahme 7“: 10.630)
- [x] 8 Alle Boote, Gondeln und der Gyro Tower fahren (Lauf jeder Anlage im Test und in der Welt) (Beleg: `sim-bahnen-strecke` „Abnahme 8“, `bahnen-mitfahren`, alle sieben in Firefox gefahren)
- [x] 9 Gangnetz zusammenhängend, alle 23 Zugänge und 4 Lifte funktionieren (Suche über die Ebene `park-gaenge`, jeder Zugang führt hinauf und hinunter)
- [x] 10 Alle Räume unten eingerichtet (jeder Raum hat Möbel, Orte und etwas, das man dort tun kann) (20 Räume, gaenge „Räume“, gaenge-raeume „Jeder Punkt lässt sich öffnen“, „Leute“)
- [x] 11 Beide Hotels mit 150 und 80 Zimmern (gezählte Zimmer im Ortsverzeichnis)
- [x] 12 Fünf Signature-Unterkünfte und sechs Kapseln versteckt, mit zweitem Fluchtweg (jede Unterkunft hat zwei Türen, eine zum Servicegang)
- [x] 13 Alle Restaurants, Bars, Cafés und Shops eingerichtet (jeder Betrieb hat Raum, Karte oder Sortiment und Personal) (abnahme-gaeste „Detailbuch D“ und „E“; 17 Betriebe, 4 Läden, jeder mit Raum, Karte und Personal)
- [x] 14 Strom, Notstrom, Wasser, Wärme, Kälte und Daten verbunden, Ausfalltest bestanden (Netze als Graph, Ausfall je Netz durchgespielt) (sim-netze „Abnahme 14“, sim-netze-ausfall je Netz)
- [x] 15 Warenfluss: Anlieferung, Zentrallager, Teillager, Küche (Ablauf über einen Tag im Test, Bestände je Lager) (sim-betrieb „Abnahmepunkt 15“ über drei Tage)
- [x] 16 Personal arbeitet nach Schichtplan, 24-Stunden-Lauf ohne Fehler (Lauf der Uhr über einen ganzen Tag, Besetzung je Station) (sim-betrieb „Abnahmepunkt 16“: 4.320 Selbsttests, 0 Verstöße)
- [x] 17 Bereitschaftsteam erreicht jeden Punkt in 60 Sekunden, sonst Punkte nennen (Wegzeit mit dem Kart durch die Gänge zu jedem begehbaren Feld) (gemessen und genannt: offen 100 % der Punkte im Park; geschlossen 86,0 %, 101 Zellen bis 82 s, Umland bis 271 s, sim-sicherheit-eintreff)
- [x] 18 18 Defibrillatoren, 12 Tourniquet-Spender, 18 Toiletten, 4 Infopunkte, 2 Stationen (gezählt im Ortsverzeichnis)
- [x] 19 Zehn Notausgänge mit Notgassen, Evakuierung mit 10.000 Gästen simuliert, Zeit gemessen (Gästestrom zu den Ausgängen, Zeit bis leer) (Beleg: `sim-gaeste` „Abnahmepunkt 19“: 9.979 Gäste in 12,8 min draußen, Notgassen 3,84 m breit)
- [x] 20 Kein Sektortor schließt Gäste ein (bei geschlossenen Toren bleibt jedes begehbare Feld mit einem Ausgang verbunden) (Beleg: `abnahme-tore`: 146.067 Felder, 0 ohne Ausgang; `sim-gaeste-netz`: 0 von 78 Abschnitten)
- [x] 21 Alle acht Ereignisse laufen bis zum Ende (jedes Ereignis im Test vom Auslöser bis zum Abschluss) (es sind neun, sim-sicherheit-plan „28 Tage Casual“ und „28 Tage Simulation“: alle enden)
- [x] 22 Vier Jahreszeiten, Phase 2 und Flughafen-Lounge umschaltbar (Schalter im Leitstand, Bildschichten je Jahreszeit) (`jahr-naht.test.mjs` „Leitstand, Umbauten“, `lounge-betrieb.test.mjs` „Leitstand“)
- [x] 23 Alle acht Ansichten funktionieren, auch am Smartphone (Durchlauf im Firefox in Handygröße) (alle acht mit echtem Tippen bei 412 × 780, keine Fehler; am echten Gerät ungeprüft)
- [ ] 24 Bildrate erreicht, keine Fehler in der Konsole (Messung im Firefox) (fehlt: 30 Bilder am Smartphone. Firefox am Rechner 60 im Median, Konsole leer; Chromium vierfach gedrosselt ohne Grafikkarte je nach Fremdlast 11 bis 56 im Stehen, 4 bis 42 im Gehen, siehe „Lage“)
