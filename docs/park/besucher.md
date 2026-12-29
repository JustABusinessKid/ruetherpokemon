# Paket besucher: Gäste

Die Menge im Bild, ihre Schlangen, Gespräche mit Folgen, Klasse 4b, Reisebus, Einlass und Abschied am Stahltor. Stefan und die Rubberts gehören `bekannte`.

Rechenkern: `js/park/sim/gaeste/` (`docs/park/sim-gaeste.md`). Dieses Paket ändert ihn nie, es liest ihn einmal je Parkminute und schickt Befehle.

## Was es gibt

| Was | Datei |
|---|---|
| Grüppchen, Wege, Dichte, Ziele, höchstens 160 Köpfe | `js/park/besucher/menge.js` |
| Schlangen draußen: Bahnen, Kiosk, Stände, Kassen, drei Einlassachsen | `js/park/besucher/schlangen.js` |
| Gäste in 38 Häusern: Tische, Wartebereiche, Läden, Toiletten | `js/park/besucher/drinnen.js` |
| Bildschicht: `takt`, `figuren`, `kronen`, `tipp` | `js/park/besucher/bild.js` |
| Themen, Sätze, Antworten, Merkzettel, Gästebuch | `js/park/besucher/reden.js` |
| Mitkommen, Beschwerden, Zurufe, Ordner, Klasse, Nachzügler | `js/park/besucher/leben.js` |
| Herr Dornbusch (Stahltor), Herr Lüders (Bus), Post der Gäste, Zustand im Gedränge | `js/park/besucher/index.js` |

## Ablauf

- Vor 9 Uhr stehen sie vor den drei Achsen. Ab 9 rückt die Schlange durch die Drehkreuze, ab 16 Uhr gehen die ersten, ab 20 Uhr alle.
- Antippen bis fünf Felder weit, darüber geht die Gruppe. Wer ein Zeichen hat, ist im ganzen Bild antippbar.
- Themen kommen aus der Lage dieser Minute: Wartezeit, stehende Bahn samt Grund, freie Tische, Regen, Kälte, Toilette, Weg, Preis, Gedränge, Räumung.
- Antworten wirken: Die Gruppe geht hin (`schicke`), kommt mit (`folgt`, Punkte auf dem Boden über `ziel-ort`), oder die Simulation bekommt `zusatz`, `wasser`, `umleiten`, `sperren`, `durchsage`, `einlass`, `preisstufe`, `preis`.
- Beschwerde: rotes Zeichen, 15 Parkminuten. Ohne Antwort liegt ein Brief am Gästeservice in der Kassenhalle.
- Ab Gelb oder bei einer Sperre kommt ein Ordner auf den Abschnitt. Steht man selbst im Pulk, gilt `besucher-gedraenge` (Tempo 0,72).

## Eigene Kennungen

- Figuren `besucher-einlass`, `besucher-busfahrer-halt`, `besucher-busfahrer`. Punkt `besucher-gaesteservice`. Zustand `besucher-gedraenge`. Sammlung `besucher-buch` (17 Seiten). Zähler `besucher-umfrage`.
- Spielstand `s.pakete.besucher`: `heute`, `gestern`, `treue`, `poncho`, `klasse`, `bus`, `offen`, `post`, `ab` (`reden.js` `clean`).

## Was es von anderen liest

`simwelt.js` (`park`, `parkuhr`, `gaeste`, `dichte`, `schlange`, `offen`, `licht`, `BAHNEN`), Orte `park.*` und `park-*` (Tür, Schlange, Tisch, Sitz, Regal), `k.s.her`. Ohne Simulation steht niemand da, Tor und Busfahrer reden trotzdem.

## Haken im Rahmen

- `js/ibiza/welt.js`, `js/ibiza/bild/index.js`: Eine Schicht darf `tipp(x, y, k)` haben (`test/park/besucher-rahmen.test.mjs`).
- `js/ibiza/figuren.js`: `vorrat` ist exportiert. `js/park/simwelt.js`: `BAHNEN` ist exportiert.

## Gemessen (Firefox, 412 × 780, Rechner unter Fremdlast)

Eigene Zeit je Bild: Kesselplatz mit 54 bis 74 Gästen 1,3 bis 1,7 ms, Kesselhaus mit 63 Gästen 1,7 bis 1,9 ms, ganz herausgezogen mit 143 bis 160 Gästen 2,4 bis 2,7 ms.

## Fehlt

- Gäste in Hotels, Unterkünften und Eiskiosk (innen).
- Busse fahren nicht, sie sind gemalt. Ein versetzter mobiler Stand bekommt Schlange nur, wo er gemalt ist.
- Müdigkeit, Budget und Zeitfenster rechnet die Simulation, im Gespräch kommen sie nicht vor.
- Sauberkeit hat keinen Befehl in der Simulation, darum beschwert sich darüber niemand.
