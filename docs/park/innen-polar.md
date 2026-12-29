# Innenräume der Polarlichterwelt (Stufe 8)

Neun Zusatzkarten: die Polarlichterhalle, vier Betriebe des Dorfes (das Restaurant auf vier Ebenen) und der Informationspunkt. Gebacken mit dem Raumbaukasten
(`tools/ibiza/inroom.py`, nur gelesen), geschrieben von `tools/ibiza/zusatz.py`.

| Datei | Inhalt |
|---|---|
| `tools/park/innen_polar_basis.py` | Geometrie aus der Karten-JSON (`Geo`), Plan aus dem Umriss (`Grund`), Raum mit Ausgang in jeder Wand und Nachtlicht (`Raum`), Zeichenvergabe (`Bau`) |
| `tools/park/innen_polar.py` | die acht kleinen Karten, `build()`, `ART`, `WELT`, Kommandozeile |
| `tools/park/innen_polar_halle.py` | die Halle |
| `tools/park/moebel_polar.py` | 14 Bodenarten, 6 Wandstile, Türen, Wanddeko, Möbel der Stationen |
| `tools/park/moebel_polar_gast.py` | Esstische mit Bänken im halben Raster, Kühlregale, Speiseaufzug, Snackstation, Kinderwagen, Schneeraupe |
| `tools/park/moebel_polar_halle.py` | Eis, Licht, Gleise, Figuren und Kulissen der Themenfahrt, Eisbar, Kletterpark, Forschungslager |
| `test/park/innen-polar.test.mjs` | Prüfung gegen JSON, `PARK.innen` und Detailbuch |

```
python tools/park/innen_polar.py alle                              # alle neun Karten backen und schreiben (Halle: mehrere Minuten)
python tools/ibiza/zusatz.py park raum tools/park/innen_polar.py park-polarimbiss
python tools/park/innen_polar.py bild park-polarhalle <ziel.png>    # nur ansehen, über den Baukasten
python tools/park/innen_polar.py stuecke park-polarhalle <ziel.png> # ansehen, aus den gebackenen Stücken
node --test test/park/innen-polar.test.mjs
```

## Karten

Feld (i, j) = Außenfeld (x0 + i, y0 + j) des `rechteck` der JSON, 1 Feld = 1,28 m. `rechteck` schließt x1 und y1 ein, die Halle hat deshalb 90 × 87 Felder.

| Karte | Größe | Ursprung außen | Ausgang (eigen → `welt.tuer`) | weitere Türen |
|---|---|---|---|---|
| `park-polarhalle` | 90 × 87 | 363/258 | 43/0 → 406/258 | 82/0 → `park-polarhotel` (außen 445/258); 30/23 und 32/78 → `park-gaenge` (Treppe „Polarlichterhalle“, „Fahrzeuglift Polarlichterwelt“) |
| `park-arktisches-cafe` | 14 × 11 | 374/219 | 7/8 → 381/227 | – |
| `park-arktisstation` | 14 × 15 | 373/237 | 8/2 → 381/239 | – |
| `park-polarimbiss` | 11 × 11 | 357/242 | 7/2 → 364/244 | 10/6 → `park-gaenge` (Treppe „Polarimbiss“) |
| `park-forschungsstation` | 13 × 15 | 345/244 | 3/10 → 348/254 | 10/8 → `-og1`; 4/2 → `-ug` (Personal) |
| `park-forschungsstation-ug` | 13 × 15 | wie oben | 4/2 → Erdgeschoss | – |
| `park-forschungsstation-og1` | 13 × 15 | wie oben | 10/8 → Erdgeschoss | 9/6 → `-og2` |
| `park-forschungsstation-og2` | 13 × 15 | wie oben | 9/6 → `-og1` | – |
| `park-info-po` | 14 × 11 | 383/247 | 8/3 → 391/250 | – |

Die Tür der Halle zum Hotel liegt in derselben Spalte (außen 445) wie die Hallentür des Hotels auf Branch `pk-in-polarhotel` (Stand 28.12.2026, 21:06 Uhr: 445/251).
Verschiebt sich dort etwas: `HOTELTUER` und die Zeilen „Gang zum Hotel“ in `innen_polar_halle.py`.
Die Luke der Unterkunft Eishöhle (`park-u-eishoehle`, `welt.tuer` 81/80) ist ein freies Feld neben dem Glasboden (Stelle `luke`).

## Bereiche und Stellen

Orte heißen `<karte>.<bereich>`; die Liste steht in den Dateien `js/park/orte/park-*.gen.js` und als Pflichtliste im Test.

- **Halle, Bahnen:** `flug-station`, `flug-warte`, `flug-ausgang`, `eis-station`, `eis-warte`, `eis-ausgang`, `eis-gletscher`, `legende-einstieg`, `legende-warte`, `legende-ausgang`. Stellen
  `einstieg` und `ausstieg` tragen als drittes Feld die Bahn (`bahn-flug`, `bahn-eis`, `legende`), `personal` die Rolle (`bedienung`, `einweisung`, `abfertigung`, `aufsicht`),
  `schlange` läuft vom Bahnsteig rückwärts zum Einlass, `einlass` ist die Schranke.
- **„Durch das Eis“:** Das Gleis liegt an der Station rundum am Boden und umschließt eine Schleife (6–20/63–76). Wartebereich (2–21/80–85, Eingang 21/84 und 21/85, Schranke 4/80)
  und Einstieg (Zeile 79) liegen außen, südlich der Schleife; ausgestiegen wird nach innen (Zeile 76). Der Ausgang führt bei 21–23/76 unter der steigenden Strecke (ab 3,1 m) hinaus zum
  Fotostand (24–25/77). Einlass und Ausgang teilen sich kein Feld; der schmale Streifen 2/62–78 westlich des Gleises ist ein zweiter Weg vom Bahnsteig. In der Schleife steht Kulisse.
- **Halle, Projektionen des Flugs:** `flug-packeis`, `flug-eisbaeren`, `flug-gletscher`, `flug-polarnacht`, `flug-nordlicht` (Bodenflächen unter der Strecke, dort setzt die Laufzeit an).
- **Themenfahrt:** `legende`, `legende-szene-1` bis `-6` in der Reihenfolge des Detailbuchs; Stellen `buehne` (Mitte jeder Szene) und `fahrlinie` (vier Ecken und Einstieg, geschlossen,
  im Uhrzeigersinn ab Einstieg, drittes Feld = Nummer). `legende-personal` liegt hinter einer Kulissentür und führt zum Servicegang.
  Eine Trennwand (Zeile 26) zwischen den beiden Fahrspuren und zwei Querwände (Spalten 49 und 37) sorgen dafür, dass die Szenen 1 bis 6 nacheinander in Sicht kommen.
  `legende-ausgang`: Geländer führen vom Tor 39–40/18 am Stand mit Fotodruck und Souvenirs (41–44/14) vorbei.
- **Eiswand, Forschungslager:** `eiswand`, `forschungslager`, `station-bohrkern`, `station-funk`, `station-polarlicht`, `station-spuren`; Stellen `mitmachen` (drittes Feld: `bohrkern`,
  `funk`, `polarlicht`, `spur-fuchs`, …) und `geraet` (`haengebruecke`, `rutsche`, `kletterwand`, `kletternetz`, `iglu`, `tier-eisbaer`, …).
- **Eisbar:** `eisbar`, `eisbar-einlass` (Stellen `umhang`), `eisbar-lager`, `eisbar-kuehlzelle`, `eisbar-spuelkueche`.
- **Küchen** (Eisbar, Café, Imbiss, Restaurant im Untergeschoss): `kuehlzelle` und `spuelkueche` sind begehbare Räume, die Kühlzelle mit genau einer Tür (Café 4/5, Imbiss 4/3,
  Restaurant 9/9, Eisbar 81/31). Stellen `aufzug` (Warenaufzug aus dem Teillager), `kuehlzelle`, `muellschleuse`, `geraet: spuele`, `geraet: kuehlregal`; `speiseaufzug` verbindet im
  Restaurant Küche (UG 5/2) und Ausgabe (EG 5/2). `abholung` ist das Abholfenster: Feld des Personals innen, dazu das Feld, an dem der Gast wartet (in Feldern der Karte `park`,
  bei der Eisbar in Feldern der Halle). Imbiss jetzt 5/2, Gast wartet außen auf 362/243.
- **Sitzplätze an Tischen** (`esstisch`): zwei Stellen `sitz` je Feld, Abstand 0,5 Felder (0,64 m; der Rahmen erlaubt 0,48), alle auf gesperrten Feldern. Die Gänge sind frei.
- **Infopunkt:** `info`, `kinderwarteraum` (eigener Raum, Tür 6/7; `snacks`, `bildschirm`, `geraet: spielecke`, `basteltisch`), `erste-hilfe`, `kinderwagen` (drei Stellplätze, Stelle
  `kinderwagen`); `gratis` (Pflaster, Sonnencreme, Ladekabel, Regenponcho), `liege`, `geraet: defibrillator`.
- **Überall:** `waerme` (Heizstrahler), `aussicht` (Polarlicht, Projektion), `treff`, `kulissentuer`.

## Zählungen (aus dem Test)

| Was | Detailbuch, Auftrag | gebaut |
|---|---|---|
| Wartebereich Flug über die Arktis | 400 Personen | 301 m² freie Fläche, bei 400 Personen 1,33 je m²; beheizt (9 Heizstrahler, 2 Öfen) |
| Wartebereiche mit Karte, Logbuch, Messgeräten | alle | Flug 301 m², Durch das Eis 118 m², Legende 62 m² |
| Restaurant Forschungsstation | 160 Plätze | 160 (Erdgeschoss 42, Messe 62, Observatorium 56), Küche im Untergeschoss |
| Eisbar | keine Zahl | 21 (20 an Tischen, der Eisthron) |
| Arktisches Café, Polarimbiss | keine Zahl | 17 und 8 |
| Kühlzelle / Spülküche, freie Felder | je Küche eine | Café 2 / 3, Imbiss 2 / 4, Restaurant 4 / 5, Eisbar 2 / 2 |
| Kinderwarteraum, Kinderwagenparkplatz | je Infopunkt | 5 freie Felder (8,2 m²), 3 Stellplätze |
| Innenaufteilung der Halle | 59 × 22, 23 × 30, 20 × 26, 20 × 22 m | auf halbe Felder genau |
| Szenen, Mitmachstationen | 6, 4 | 6, 4 |
| Eiswand | Hängebrücken, Rutschen | 6 Hängebrücken (jede von Turm zu Turm), 3 Rutschen, 3 Netze, 2 Iglus, 7 Kletterflächen |
| Bahnen | Mittellinien der JSON | „Durch das Eis“: 122 von 250 Punkten festes Gleis am Boden (bis 3 m); „Flug über die Arktis“: ganz auf der Deck-Ebene |

## Licht der Halle

`Raum(nacht=(r, g, b))` dunkelt das fertige Bild auf ein Grundlicht ab. `room.glow` setzt Lichtinseln, `room.leucht` malt Selbstleuchtendes darüber, `widerschein` legt die Bänder
des Polarlichts auf Eis und Schnee. Helligkeit des gebackenen Bildes: Mittel 77 von 255 (die hellen Räume des Dorfes liegen bei 140 bis 160). Das bewegte Polarlicht an der Decke fehlt im Bild und kommt zur Laufzeit; nur drei stehende Stücke sind gebacken (Finale der Themenfahrt,
Projektion Nordlicht, Mitmachstation). `verziehe` in `moebel_polar.py` franst die Grenzen der Naturböden aus; gesperrt wird weiter feldweise.

## Erfunden

Alle Grundrisse. Die JSON kennt nur Umriss, Türfeld, Treppen und Mittellinien, der Auftrag nur die vier Kästen der Halle. Erfunden sind damit: Lage der Stationen, Wartebereiche,
Fahrlinie und Szenenorte der Themenfahrt, Projektionsfelder, Wege, Gletscher, Einrichtung, Gang zum Hotel, Raumfolge des Restaurants (Untergeschoss Küche,
Erdgeschoss Ausgabe und Gastraum, darüber Messe, oben Observatorium), Abholfenster, die Schneeraupe, die Wetterstation und die Tiere auf dem offenen Eis.

## Abweichungen

- **Imbiss:** Die Treppe des Servicegangs (367/248) liegt zwei Felder östlich des Umrisses. Sie steht auf dem Feld der JSON in einem Treppenkopf von drei Feldern (9/6, 10/6, 9/7).
- **Station Flug:** Die Mittellinie läuft an der Station auf 8 m Höhe. Der Bahnsteig liegt auf derselben Karte und ist über Stufen erreichbar; das Gleis liegt dort im Graben des Bahnsteigs.
- **Restaurant, Untergeschoss:** Der Auftrag nennt „mehrere Ebenen“. Unter dem Gebäude liegt auf der Karte der Servicegänge (Branch `pk-gaenge`) kein Gang; die Küche dort hat deshalb nur den
  Warenaufzug und die Müllschleuse als Verbindung, keine Tür nach `park-gaenge` (die JSON nennt keine).
- **Eisbar, Halle:** Die Mittellinie des Flugs läuft in der Deck-Ebene über Umhänge, Wartebereiche und Szenen 2 bis 4 hinweg; Lage aus der JSON.
- **Restaurant:** Erdgeschoss und Obergeschosse tragen das Merkmal `hotelgaeste-abends`; die Sperre selbst ist Sache des Betriebs.

## Fehlt

- Fahrzeuge der drei Bahnen (gebacken sind Gleis, Bahnsteig, Fahrlinie), Bewegung, Klang, bewegtes Polarlicht und bewegte Projektionen.
- Weitere Notausgänge der Halle: Die JSON nennt eine Tür; dazu kommen hier der Hotelgang und zwei Zugänge zum Servicegang. Stege zur Evakuierung der hohen Strecken sind nicht gezeichnet.
- Rückweg aus den Servicegängen: Auf Branch `pk-gaenge` (Stand 28.12.2026) führen die Türen 393/281, 395/336 und 367/248 nach `park`, keine nennt `park-polarhalle` oder
  `park-polarimbiss`. Wer hier durch eine Tür nach `park-gaenge` geht, landet deshalb am Start der Gänge statt an der Treppe. Die Halle hat zwei Türen dorthin.
- Ohne die Karten `park`, `park-gaenge` und `park-polarhotel` schlägt `test/ibiza-welt/zusatzkarten.test.mjs` im ersten Test an („welt.tuer zeigt auf kein begehbares Feld“).
- `test/ibiza-welt/langlauf.test.mjs`, „Urlaub 11“, ist mit den neun Karten rot: Der Zufallsbot kommt auf 30 Aktivitäten mit 17 verschiedenen, verlangt sind 20. Vor den Park-Räumen (117b6f05) waren es
  30 mit 23, mit den ersten acht Karten (01d5e830) 35 mit 24. Der Bot nimmt jeden Ort jeder eingetragenen Zusatzkarte in seine Abstecher auf, auch die des Parks; jede neue Karte verschiebt seinen Weg.
