# Paket sicherheit: Störfälle

Die neun Abläufe aus Detailbuch I kommen von selbst (`js/park/sim/sicherheit`, `docs/park/sim-sicherheit.md`), sind auf der Karte zu sehen und lassen sich lenken. Das Paket rechnet keine Regel nach: Es liest
den Stand, stellt die Leute hin und gibt Befehle ab.

## Was da ist

| Teil | Datei |
|---|---|
| Fälle lesen, entscheiden (sofort oder vorab), Akten für morgen, Funkmeldungen, Tore bei „Nur diese Welt“ | `lage.js` |
| Drehbuch: wer, welcher Wagen, welches Ding in jedem Schritt wo steht; Nachspiel; Tag danach | `szene.js` |
| Bühne: holt Figuren aus dem Vorrat, schickt sie auf echten Wegen, lässt Wagen halten, wenn die Familie davorsteht | `buehne.js` |
| Zeichnung: Dinge, Fahrzeuge, Hubschrauber, Rauch, Wasser, dunkle Räume, Lagewand, Drohnen | `bild.js` (Bildschicht) |
| Gespräch am Funk und vor Ort, neun Arten mitzuhelfen, Wachen am Landeplatz und bei Alarmstufe Rot | `funk.js` |
| Zentrale mit fünf Plätzen rund um die Uhr, drei Bereitschaftsräume (4, 3, 3), zwei Sanitätsstationen, Drohnenpilotin, Plan-Ebenen | `zentrale.js` |
| Zwei Drohnen: fliegen hin, melden einmal über Funk, was das Wärmebild zeigt; die Pilotin sagt, was sie gerade sehen | `drohnen.js` |
| Kleidung, Namen, Vorrat (75 Figuren), was Gäste sagen | `figuren.js` |
| 28 gemalte Bilder, erzeugt von | `art/park/sicherheit/male.py` |

Ablauf für den Spieler: Meldung über Funk, Knopf „Funk: entscheiden“ oben links. Das Gespräch sagt, was geschieht, was als Nächstes zu entscheiden ist und was daraus folgt. „Wir kommen hin“ führt dorthin, wo gerade
etwas zu sehen ist (`schauplatz` in `szene.js`), nicht dorthin, von wo aus gelenkt wird. Dort steht, wer zuständig ist, führt dasselbe Gespräch. Mithelfen kann man höchstens zehn Felder von der Sache (`SACHE` in `funk.js`). Ohne Antwort entscheidet die Zentrale. Am nächsten Tag (9 bis 18 Uhr) steht am Ort, was davon übrig ist.

Auf dem Parkplan gibt es die Ebenen „Störfälle“, „Defis“ und „Sammelplätze“, aber nur, solange ein Störfall läuft: `test/park/rahmen.test.mjs` verlangt den Plan sonst ohne weitere Ebenen.

## Kennungen für andere

- Ereignisse wie in `welt.md`: `sicherheit-kind`, `-stillstand`, `-notfall`, `-gewitter`, `-stromausfall`, `-rohrbruch`, `-kaelte`, `-gedraenge`, `-raeumung`. Sie gelten, solange der Ablauf läuft.
- `sicherheit-dunkel` (`ohneStrom`) steht nie in der Lage: `bild.js` gibt es nur der Lichtschicht mit, wenn an einem Ort der Strom fehlt. Wer das abfragen will, nimmt `licht(k, wo)`.
- Tag `sicherheit` an allen Diensten, `gast` an den Gästen der Bühne, `sicherheit-feuer` an der Feuerwehr.
- Zähler: `sicherheit-faelle`, `-entschieden`, `-geholfen`, `-streifen`. Mithelfen gibt je einen Punkt Ruf bei Personal und Gästen.
- Spielstand: `s.pakete.sicherheit` = Vorentscheide, Hilfe, laufende Fälle, höchstens zwölf Akten, geschickte Streifen. `clean` prüft jedes Feld.

## Was es liest

`simwelt.js`: `park`, `stoerfaelle`, `parkzeit`, `licht`, `dichte`. Tabellen aus `PARK.sicherheit` (Tore, Sammelplätze, Defis). Kein anderes Inhalts-Paket.

## Am Tag danach

`TAGDANACH` in `szene.js` behauptet nur, was die Simulation wirklich verlangt: Auflage bis 12 Uhr, Überstunden, verdorbene Ware und neues Eis gibt es nach „verschleppt“. Nach „holprig“ wird nur geredet.

## Gemessen

- 39 Tests: `test/park/sicherheit-ablaeufe`, `-eingriff`, `-stub`. Jeder Ablauf läuft von selbst zu Ende, jede Wahl jeder Frage kommt in der Simulation an. „Wir kommen hin“ und Mithelfen sind für alle neun
  über die Oberfläche geprüft, samt Ankunft und Gegenprobe (wer woanders Dienst hat, bietet nichts an).
- Firefox, 412 × 780: alle neun Abläufe, alle sechs Tore von beiden Seiten, sechs Orte ohne Strom, Zentrale und Flur beim Ausfall, Tag danach an fünf Orten. Mit echtem Tippen: Funk, Reise bis zum Ziel (Kind, Rohrbruch,
  Gewitter, Gasse), Figur, Mithelfen, Lagewand, fünf Pulte, Pilotin, Plan mit drei Ebenen.
- Bild in der vollen Gasse: Mittel 16,7 ms, 95 von 100 Bildern unter 21 ms; in der Zentrale beim Ausfall (heller Raum, dunkler Flur) Mittel 16,7 ms, 95 von 100 unter 19 ms.

## Streife

- **Zu Fuß:** Die 20 vom Standarddienst und die 20 in Zivil gehen ihre Runden über die Plätze und Gassen (Paket `belegschaft`, `stellen.js streife`). Bei Alarmstufe Gelb und Rot geht neben jedem ein Zweiter (`verstaerkt`), und keiner rückt seinetwegen. Die Station `sich-zaun` geht nicht zu Fuß, das sind die zwei Wagen.
- **Im Wagen (`streife.js`):** zwei Patrouillenwagen, eine halbe Runde auseinander, 30 km/h, 1.804 m Ringstraße, Tag und Nacht. Der Wagen hält an neun der zehn Notausgänge (der zehnte liegt am Vorplatz), der Fahrer steigt aus und rüttelt am Tor. Er bremst vor Leuten, steigt bei der Familie aus und nimmt sie bis zum nächsten Tor mit (`sicherheit-streife-mit`). Der Ring führt im Süden über die Fahrgassen des Parkplatzes. Meldet sich tags der Zaunsensor, fährt der nähere Wagen ohne Halt zu einer von zehn Stellen (`ZAUN`), der Fahrer zieht den Ast heraus und trägt ihn zum Wagen. Bei Gelb und Rot steigt überall ein Zweiter mit aus. Test: `test/park/sicherheit-streife.test.mjs`.
- **Kleine Meldungen (`klein.js`):** Ein vergessener Rucksack steht wirklich da, einer schaut, einer in Zivil holt ihn; ein gemeldeter Sturz ist ein Kind an seinen Schuhen. Der Kameraplatz sagt, was die letzte Meldung war.
- **Stege (`stege.js`):** 58 feste Stücke Gitterrost mit Treppe und Schild: eines an jedem Haltepunkt der Blocksicherung der sechs Schienenbahnen, dazu alle fünfzig Meter an Booten, Seilbahn und Themenwagen. Wo die Treppe hinunter passt, rechnet `tools/park/stege.mjs` aus Raster und Höhenkarte (`stege.gen.js`); nach einer Änderung an Strecke oder Karte neu laufen lassen. 54 Treppen enden auf einem Weg oder Hallenboden, vier auf dem Gelände der Bahn: `dive` 646 und 669, `rafting` 72, `rundfahrt` 288. Der Turm hat die Wendeltreppe im Schaft.
- **Wassernebel:** Brennt es an der Pyramide oder in der Polarlichterhalle, sprühen drei Düsen, bis das Haus leer gemeldet ist.

## Fehlt

- Bei der Evakuierung einer Bahn steigen die Leute dort über die Treppe ab, wo der Zug steht (`haltestelle` aus `js/park/bahnen/lauf.js`), nicht am nächsten festen Steg; sitzt die Gruppe selbst darin, stellt das Paket `bahnen` Team und Steg. Seilbahn und Turm holt zuerst der Notantrieb, Steg und Wendeltreppe sind für den Fall, dass auch er steht; vorgespielt wird dieser Fall nicht.
- Gäste der Bühne laufen über parkende Löschzüge.
- Draußen wird es bis zu eine Parkminute nach dem Stromausfall dunkel, in den Räumen sofort.
- Die Bereitschaftsräume, Stationen und Pulte sind auch im Rechenkern `belegschaft` als Stationen geführt. Stellt das Paket `belegschaft` dort ebenfalls Leute auf, stehen sie doppelt.
