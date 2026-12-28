# Innenräume der Polarlichterwelt (Stufe 8)

Acht Zusatzkarten: die Polarlichterhalle, vier Betriebe des Dorfes (das Restaurant auf drei Ebenen) und der Informationspunkt. Gebacken mit dem Raumbaukasten
(`tools/ibiza/inroom.py`, nur gelesen), geschrieben von `tools/ibiza/zusatz.py`.

| Datei | Inhalt |
|---|---|
| `tools/park/innen_polar_basis.py` | Geometrie aus der Karten-JSON (`Geo`), Plan aus dem Umriss (`Grund`), Raum mit Ausgang in jeder Wand und Nachtlicht (`Raum`), Zeichenvergabe (`Bau`) |
| `tools/park/innen_polar.py` | die sieben kleinen Karten, `build()`, `ART`, `WELT`, Kommandozeile |
| `tools/park/innen_polar_halle.py` | die Halle |
| `tools/park/moebel_polar.py` | 14 Bodenarten, 6 Wandstile, Türen, Wanddeko, Möbel der Stationen |
| `tools/park/moebel_polar_halle.py` | Eis, Licht, Gleise, Figuren und Kulissen der Themenfahrt, Eisbar, Kletterpark, Forschungslager |
| `test/park/innen-polar.test.mjs` | Prüfung gegen JSON, `PARK.innen` und Detailbuch |

```
python tools/park/innen_polar.py alle                              # alle acht Karten backen und schreiben (Halle: mehrere Minuten)
python tools/ibiza/zusatz.py raum tools/park/innen_polar.py park-polarimbiss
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
| `park-forschungsstation` | 13 × 15 | 345/244 | 3/10 → 348/254 | 10/8 → `-og1` |
| `park-forschungsstation-og1` | 13 × 15 | wie oben | 10/8 → Erdgeschoss | 9/6 → `-og2` |
| `park-forschungsstation-og2` | 13 × 15 | wie oben | 9/6 → `-og1` | – |
| `park-info-po` | 14 × 11 | 383/247 | 8/3 → 391/250 | – |

Die Tür der Halle zum Hotel liegt in derselben Spalte (außen 445) wie die Hallentür des Hotels auf Branch `pk-in-polarhotel` (Stand 28.12.2026, 21:06 Uhr: 445/251).
Verschiebt sich dort etwas: `HOTELTUER` und die Zeilen „Gang zum Hotel“ in `innen_polar_halle.py`.
Die Luke der Unterkunft Eishöhle (`park-u-eishoehle`, `welt.tuer` 81/80) ist ein freies Feld neben dem Glasboden (Stelle `luke`).

## Bereiche und Stellen

Orte heißen `<karte>.<bereich>`; die Liste steht in den Dateien `js/ibiza/orte/park-*.gen.js` und als Pflichtliste im Test.

- **Halle, Bahnen:** `flug-station`, `flug-warte`, `flug-ausgang`, `eis-station`, `eis-warte`, `eis-ausgang`, `legende-einstieg`, `legende-warte`, `legende-ausgang`. Stellen
  `einstieg` und `ausstieg` tragen als drittes Feld die Bahn (`bahn-flug`, `bahn-eis`, `legende`), `personal` die Rolle (`bedienung`, `einweisung`, `abfertigung`, `aufsicht`),
  `schlange` läuft vom Bahnsteig rückwärts zum Einlass, `einlass` ist die Schranke.
- **Halle, Projektionen des Flugs:** `flug-packeis`, `flug-eisbaeren`, `flug-gletscher`, `flug-polarnacht`, `flug-nordlicht` (Bodenflächen unter der Strecke, dort setzt die Laufzeit an).
- **Themenfahrt:** `legende`, `legende-szene-1` bis `-6` in der Reihenfolge des Detailbuchs; Stellen `buehne` (Mitte jeder Szene) und `fahrlinie` (vier Ecken und Einstieg, geschlossen,
  im Uhrzeigersinn ab Einstieg, drittes Feld = Nummer). `legende-personal` liegt hinter einer Kulissentür und führt zum Servicegang.
- **Eiswand, Forschungslager:** `eiswand`, `forschungslager`, `station-bohrkern`, `station-funk`, `station-polarlicht`, `station-spuren`; Stellen `mitmachen` (drittes Feld: `bohrkern`,
  `funk`, `polarlicht`, `spur-fuchs`, …) und `geraet` (`haengebruecke`, `rutsche`, `kletterwand`, `kletternetz`, `iglu`, `tier-eisbaer`, …).
- **Eisbar:** `eisbar`, `eisbar-einlass` (Stellen `umhang`), `eisbar-lager`, `eisbar-kuehlzelle`, `eisbar-spuelkueche`.
- **Küchen** (Eisbar, Café, Imbiss, Restaurant): Stellen `aufzug` (Warenaufzug aus dem Teillager), `kuehlzelle`, `muellschleuse`, `geraet: spuele`. `abholung` ist das Abholfenster: Feld
  des Personals innen, dazu das Feld, an dem der Gast wartet (in Feldern der Karte `park`, bei der Eisbar in Feldern der Halle).
- **Infopunkt:** `info`, `kinderwarteraum`, `erste-hilfe`; `gratis` (Pflaster, Sonnencreme, Ladekabel, Regenponcho), `liege`, `geraet: defibrillator`.
- **Überall:** `waerme` (Heizstrahler), `aussicht` (Polarlicht, Projektion), `treff`, `kulissentuer`.

## Zählungen (aus dem Test)

| Was | Detailbuch, Auftrag | gebaut |
|---|---|---|
| Wartebereich Flug über die Arktis | 400 Personen | 301 m² freie Fläche, bei 400 Personen 1,33 je m²; beheizt (9 Heizstrahler, 2 Öfen) |
| Restaurant Forschungsstation | 160 Plätze | 90 (10 + 42 + 38); mehr fasst der Umriss von 154 m² je Ebene nicht |
| Eisbar | keine Zahl | 21 (20 an Tischen, der Eisthron) |
| Arktisches Café, Polarimbiss | keine Zahl | 10 und 4 |
| Innenaufteilung der Halle | 59 × 22, 23 × 30, 20 × 26, 20 × 22 m | auf halbe Felder genau |
| Szenen, Mitmachstationen | 6, 4 | 6, 4 |
| Eiswand | Hängebrücken, Rutschen | 5 Hängebrücken, 3 Rutschen, 3 Netze, 2 Iglus, 7 Kletterflächen |
| Bahnen | Mittellinien der JSON | „Durch das Eis“: 122 von 250 Punkten festes Gleis am Boden (bis 3 m); „Flug über die Arktis“: ganz auf der Deck-Ebene |

## Licht der Halle

`Raum(nacht=(r, g, b))` dunkelt das fertige Bild auf ein Grundlicht ab. `room.glow` setzt Lichtinseln, `room.leucht` malt Selbstleuchtendes darüber, `widerschein` legt die Bänder
des Polarlichts auf Eis und Schnee. Helligkeit des gebackenen Bildes: Mittel 75 von 255 (die hellen Räume des Dorfes liegen bei 140 bis 160). Das bewegte Polarlicht an der Decke fehlt im Bild und kommt zur Laufzeit; nur drei stehende Stücke sind gebacken (Finale der Themenfahrt,
Projektion Nordlicht, Mitmachstation). `verziehe` in `moebel_polar.py` franst die Grenzen der Naturböden aus; gesperrt wird weiter feldweise.

## Erfunden

Alle Grundrisse. Die JSON kennt nur Umriss, Türfeld, Treppen und Mittellinien, der Auftrag nur die vier Kästen der Halle. Erfunden sind damit: Lage der Stationen, Wartebereiche,
Fahrlinie und Szenenorte der Themenfahrt, Projektionsfelder, Wege, Gletscher, Einrichtung, Gang zum Hotel, Raumfolge des Restaurants (Erdgeschoss Küche und Ausgabe, darüber Messe,
oben Observatorium), Abholfenster.

## Abweichungen

- **Imbiss:** Die Treppe des Servicegangs (367/248) liegt zwei Felder östlich des Umrisses. Sie steht auf dem Feld der JSON in einem Treppenkopf von drei Feldern (9/6, 10/6, 9/7).
- **Station Flug:** Die Mittellinie läuft an der Station auf 8 m Höhe. Der Bahnsteig liegt auf derselben Karte und ist über Stufen erreichbar; das Gleis liegt dort im Graben des Bahnsteigs.
- **Restaurant:** Erdgeschoss und Obergeschosse tragen das Merkmal `hotelgaeste-abends`; die Sperre selbst ist Sache des Betriebs.

## Fehlt

- Fahrzeuge der drei Bahnen (gebacken sind Gleis, Bahnsteig, Fahrlinie), Bewegung, Klang, bewegtes Polarlicht und bewegte Projektionen.
- Weitere Notausgänge der Halle: Die JSON nennt eine Tür; dazu kommen hier der Hotelgang und zwei Zugänge zum Servicegang. Stege zur Evakuierung der hohen Strecken sind nicht gezeichnet.
- 70 der 160 Plätze des Restaurants.
- Rückweg aus den Servicegängen: Auf Branch `pk-gaenge` (Stand 28.12.2026) führen die Türen 393/281, 395/336 und 367/248 nach `park`, keine nennt `park-polarhalle` oder
  `park-polarimbiss`. Wer hier durch eine Tür nach `park-gaenge` geht, landet deshalb am Start der Gänge statt an der Treppe. Die Halle hat zwei Türen dorthin.
- Ohne die Karten `park`, `park-gaenge` und `park-polarhotel` schlägt `test/ibiza-welt/zusatzkarten.test.mjs` im ersten Test an („welt.tuer zeigt auf kein begehbares Feld“).
