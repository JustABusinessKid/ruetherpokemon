# Paket besucher: Gäste

Die Menge im Bild, ihre Schlangen, Gespräche mit Folgen, Klasse 4b, Reisebus, Einlass und Abschied am Stahltor. Stefan und die Rubberts gehören `bekannte`.

Rechenkern: `js/park/sim/gaeste/` (`docs/park/sim-gaeste.md`). Dieses Paket ändert ihn nie, es liest ihn einmal je Parkminute und schickt Befehle.

## Was es gibt

| Was | Datei |
|---|---|
| Grüppchen, Wege, Dichte, Ziele, höchstens 160 Köpfe | `js/park/besucher/menge.js` |
| Schlangen draußen: Bahnen, Kiosk, Stände, Kassen, drei Einlassachsen | `js/park/besucher/schlangen.js` |
| Gäste in 38 Häusern: Tische, Wartebereiche, Läden, Toiletten | `js/park/besucher/drinnen.js` |
| Terrasse am Dampfkessel: 80 Hocker, besetzt nach der Simulation | `js/park/besucher/terrasse.js` |
| Bildschicht: `takt`, `figuren`, `kronen`, `tipp`, `tippEng`, Gedränge aus Ampel und Störfall | `js/park/besucher/bild.js` |
| Themen, Sätze, Antworten, Merkzettel, Gästebuch | `js/park/besucher/reden.js` |
| Mitkommen, Beschwerden, Zurufe, Ordner, Klasse, Nachzügler | `js/park/besucher/leben.js` |
| Kassenhalle: Frau Tiedemann, Marten, Frau Hansen (Gästeservice) | `js/park/besucher/index.js` |
| Kostenloses an den Informationen, Kinderwarteräume Maschinen und Polar | `js/park/besucher/info.js` |
| Herr Dornbusch (Stahltor), Herr Lüders (Bus), Post der Gäste, Zustand im Gedränge | `js/park/besucher/index.js` |

## Ablauf

- Vor 9 Uhr stehen sie vor den drei Achsen (links Tageskarten, Mitte Jahreskarten und Hotelgäste, rechts Premium, im Verhältnis 8 : 3 : 1 wie `P.achsen` der Simulation; `ACHSEN` in `menge.js`), links und rechts unter dem Glas der Wartehallen. Wer keinen Platz mehr findet, wartet davor. Ab 9 rückt die Schlange durch die Drehkreuze, ab 16 Uhr gehen die ersten, ab 20 Uhr alle.
- Antippen bis fünf Felder weit, darüber geht die Gruppe. Wer ein Zeichen hat, ist im ganzen Bild antippbar, auch auf dem Zeichen selbst und wenn die eigene Gruppe davorsteht (`tippEng`).
- Ein Thema bleibt nur, solange seine Voraussetzung gilt (`GILT` in `reden.js`); sonst wird neu gewählt.
- Themen kommen aus der Lage dieser Minute: Wartezeit, stehende Bahn samt Grund, freie Tische, Regen, Kälte, Toilette, Weg, Preis, Gedränge, Räumung.
- Antworten wirken: Die Gruppe geht hin (`schicke`), kommt mit (`folgt`, Punkte auf dem Boden über `ziel-ort`), oder die Simulation bekommt `zusatz`, `wasser`, `umleiten`, `sperren`, `durchsage`, `einlass`, `preisstufe`, `preis`.
- Beschwerde: rotes Zeichen, 15 Parkminuten. Wer in einer Schlange stand, tritt so lange daneben und geht nach der Antwort auf seinen Platz zurück. Ohne Antwort liegt ein Brief am Gästeservice in der Kassenhalle; nach 24 Stunden bringt die Antwort nur noch die Hälfte.
- Gedränge kommt aus zwei Quellen: der Ampel der Abschnitte (`gaeste`) und dem Störfall „Überfüllte Gasse“ der Zentrale (`sicherheit`). Dann meldet es der Funk, im Abschnitt steht ein Pulk, ein Ordner geht hin und redet über Dichte, Umleitung und Sperre. Steht man bei Gelb oder Rot selbst im Pulk (ab 13 Köpfen), gilt `besucher-gedraenge` (Tempo 0,72); bei Grün nie.
- Umfrage am Ausgang: Jede Gruppe gehört zu einer Kohorte, die die Simulation gerade heimschickt (`heimwaerts`). Wartezeit und Zufriedenheit sind deren Werte.
- Zurufe: Derselbe Satz kommt erst wieder, wenn acht andere dran waren, zur Not nach zweien. Die Blase steht über dem Zeichen.

## Eigene Kennungen

- Figuren `besucher-einlass`, `besucher-busfahrer-halt`, `besucher-busfahrer`. Punkt `besucher-gaesteservice`. Zustand `besucher-gedraenge`. Sammlung `besucher-buch` (17 Seiten). Zähler `besucher-umfrage`.
- Spielstand `s.pakete.besucher`: `heute`, `gestern`, `treue`, `poncho`, `klasse`, `bus`, `offen`, `post`, `ab` (`reden.js` `clean`).

## Was es von anderen liest

`simwelt.js` (`park`, `parkuhr`, `gaeste`, `dichte`, `schlange`, `offen`, `licht`, `BAHNEN`), Orte `park.*` und `park-*` (Tür, Schlange, Tisch, Sitz, Regal), `k.s.her`. Ohne Simulation steht niemand da, Tor und Busfahrer reden trotzdem.

## Haken im Rahmen

- `js/ibiza/welt.js`, `js/ibiza/bild/index.js`: Eine Schicht darf `tipp(x, y, k)` haben (`test/park/besucher-rahmen.test.mjs`).
- `js/ibiza/welt.js`: Steht die eigene Gruppe unter dem Finger, wird statt `tipp` der Haken `tippEng(x, y, k)` gefragt.
- `js/park/simwelt.js`: `heimwaerts(k)`.
- `js/ibiza/figuren.js`: `vorrat` ist exportiert. `js/park/simwelt.js`: `BAHNEN` ist exportiert.

## Gemessen (Firefox, 412 × 780, Rechner unter Fremdlast)

Eigene Zeit je Bild, Mittel aus drei Läufen, vorher und nachher im Wechsel. Vorher heißt: jedes Bild aus seiner eigenen Leinwand. Nachher liegen alle auf einem Blatt (`zelle` in `bild.js`).

| Ort | vorher | nachher |
|---|---|---|
| Kesselplatz | 1,44 ms | 0,83 ms |
| Dschungel-Schweber | 2,01 ms | 1,42 ms |
| Hansaplatz | 1,43 ms | 1,19 ms |
| ganz herausgezogen, 160 Gäste | 1,83 ms | 1,48 ms |
| Kesselhaus | 0,99 ms | 0,88 ms |

Schlechtester Lauf nachher 1,66 ms. Unter stärkerer Fremdlast lagen die alten Werte schon doppelt so hoch, dort sind auch die neuen nicht sicher unter 2 ms.

## Fehlt

- Gäste in Hotels, Unterkünften und Eiskiosk (innen).
- Die Ampel der Abschnitte (`gaeste`) blieb in vierzehn gerechneten Tagen immer grün; Gedränge kommt bisher nur aus dem Störfall, an sieben der vierzehn Tage. Wege, die das Wegenetz der Gäste nicht kennt („Zugang …“), bekommen dabei keinen Pulk.
- Busse fahren nicht, sie sind gemalt. Ein versetzter mobiler Stand bekommt Schlange nur, wo er gemalt ist.
- Müdigkeit, Budget und Zeitfenster rechnet die Simulation, im Gespräch kommen sie nicht vor.
- Sauberkeit hat keinen Befehl in der Simulation, darum beschwert sich darüber niemand.
