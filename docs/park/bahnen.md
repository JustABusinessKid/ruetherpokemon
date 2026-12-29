# Paket bahnen: Fahrgeschäfte

Alle 14 Fahrgeschäfte zum Zusehen und Mitfahren. Rechenkern: `js/park/sim/bahnen/` (`docs/park/sim-bahnen.md`), unverändert.

## Was da ist

| Funktion | Datei |
|---|---|
| Wo eine Bahn auf den Karten liegt, Linie im gebackenen Raum, Fahrzeit am Bildschirm | `js/park/bahnen/plan.js` |
| Fahrplanuhr je Bahn, eigene Fahrt, Haltepunkte, Steg | `js/park/bahnen/lauf.js` |
| 14 Fahrzeuge mit Schatten, Teilchen (Dampf, Gischt, Funken, Schnee) | `js/park/bahnen/malen.js` |
| Was an der Strecke geschieht: Texte, Töne, Stöße, Sprüche je Person | `js/park/bahnen/szenen.js` |
| Leute an Ufern und Dächern, Figuren der Grotte, wartende Menge, Projektion beim Flug, Dunkelheit, Sturm, Lichtadern, Bühnen der Pyramide und des Nordlichts | `js/park/bahnen/kulisse.js` |
| Onride-Foto, zur Laufzeit auf ein `canvas` gemalt | `js/park/bahnen/foto.js` |
| Personal je Station | `js/park/bahnen/worte.js` |
| Gespräche, Schlangen, Aktivitäten, Pass, Vorfälle, Ereignisse, Wasserkanonen | `js/park/bahnen/index.js` |
| Bildschicht: Züge, Mitfahrer, Kamera | `js/park/bild/bahnen.js` |

**Ablauf:** Station antippen → hinten anstellen oder als Eigentümer nach vorn → Reihe wählen → Fahrt mit Tempo, Höhe und g-Kraft → Ausstieg, Stempel und Foto im Mitfahr-Pass → Fotodruck.

- **Vorgehen** kostet Ansehen in der Schlange (Rufwort `bahnen-schlange`): ab −3 Buh-Rufe, ab −8 lautere, ab −12 lässt sie keinen mehr durch. Anstehen, Austeilen und Kakao (einmal am Tag) holen es zurück.
- **Viktor** steigt in keine Wasserbahn freiwillig: ohne ihn fahren, ihn unterhaken (Laune −4) oder es lassen. Das gilt vor jeder Fahrt neu.
- **Stillstand:** Durchsage, das Team kommt mit Helmen, dann Wahl zwischen Steg und Sitzenbleiben. Der Steg gibt den geheimen Stempel, aber keinen der Bahn.
- **Leuchtturm** fährt für Hotelgäste auch von 20:30 bis 23 Uhr, bei Gewitter nicht.

## Kennungen für andere

- Bahn, Punkt und Schlange: `bahnen-dive`, `-mlc`, `-inka`, `-familie`, `-schweber`, `-flug`, `-eis`, `-turm`, `-rafting`, `-grotte`, `-rundfahrt`, `-grabkammern`, `-wildwasser`, `-nordlicht`.
- Aktivitäten `<bahn>-anstehen`, `<bahn>-fahrt`, `bahnen-trocknen`. Ereignis `bahnen-stopp-<x>`: Die Bahn hält an.
- Figuren `bahnen-<x>-personal`, `bahnen-<x>-fotodruck` (8 Bahnen), `bahnen-<x>-gast-a` bis `-e`. Punkte `bahnen-foto-<x>`, `bahnen-trockner-<x>` (`rafting`, `wildwasser`), `bahnen-spritze-a` und `-b`.
- Album `bahnen-pass` (Einträge: die Kürzel und `steg`).
- Zähler: `<bahn>` (Fahrten bis ins Ziel), `bahnen-start-<x>`, `bahnen-stillstand`, `bahnen-vorgelassen`, `bahnen-viktor-nass`, `bahnen-getroffen`, `bahnen-ausgeteilt`.
- `s.pakete.bahnen`: `{ v, fahrten, sitz, bild: { <x>: { wer, sitz, wahl, tag, min, fotos } } }`.

## Was das Paket liest

- `simwelt.js`: `offen`, `schlange`, `park(k).lies('bahnen')`; Befehl `notstopp`, wenn die eigene Fahrt stehen bleibt.
- `sim/bahnen`: `fahrt`, `zuegeBei`, `profilVon`, `stationen`. Uhr und Wetter aus der Lage. Merker `eigentuemer-umbenannt` für den Parknamen.
- Andere Inhaltspakete braucht es nicht.

## Ergänzungen im Rahmen

- `aktivitaet.quer`: läuft über einen Kartenwechsel weiter. `aktivitaet.weit(k, ms, lauf)` → 0 bis 1: sagt selbst, wie weit sie ist. `aktivitaet.abKnopf`: Text statt „Abbrechen“.
- `eintrag.male(canvas, k)`: Albumbild zur Laufzeit. `unit.versteckt`: eine Bildschicht zeichnet ihn selbst. `blick().zoom`: eigener Ausschnitt.
- Test: `test/park/bahnen-rahmen.test.mjs`.

## Annahmen

In `ANNAHMEN.md`, Zeilen `bahnen-1` bis `bahnen-9`.

## Messwerte

- Fahrzeit am Bildschirm: Sturz 103 s, Volldampf 84, Inka 79, Familie 51, Schweber 102, Flug 137, Eis 61, Turm 89, Sturmbucht 127, Grotte 126, Rundfahrt 131, Grabkammern 102, Wildwasser 98, Nordlicht 97.
- Bildzeit in Firefox (412 × 780, Rechner unter Last): Median 17 ms mit und ohne Schicht in Grotte, Gießhalle, Polarhalle und auf zwei Stellen der Hauptkarte. Während der Fahrt Median 17 ms, 95 % unter 26 ms.
- Schlange: 3 bis 5 Figuren je Bahn von 9:10 bis 18:30 Uhr, dahinter so viele Gemalte, wie die Simulation meldet und Plätze da sind.

## Fehlt

- Die Menge hinter den fünf Figuren ist gemalt: Man kann sie nicht ansprechen.
- Fotos kauft man nicht, sie gehen aufs Haus. Bezahlen und Lieferung ins Hotel gehören zu `shops`.
- Mini-Fabrik, Eiswand, Tempelpfad und Forschungslager sind keine der 14 Bahnen und hier nicht gebaut.
- Auf einem echten Handy noch nicht gespielt.

## Fehler im Rechenkern (nicht geändert)

- Die Linien von `schmugglergrotte`, `pyramide-grabkammern`, `nordlicht` und der Innenkanal von `pyramide-wildwasser` passen nicht zu den gebackenen Räumen. `plan.js` legt sie mit `linie` auf den gemalten Weg.
- Die Linie von `bahn-dive` verlässt zwischen 262 und 326 m die gemalte Schiene.
- `zuege()` zählt in Parkminuten, die Züge führen damit zwölfmal zu schnell. `lauf.js` führt eigene Uhren in echten Sekunden.
- Die Stimmung einer Schlange lässt sich nicht an die Simulation melden: Vorgehen wirkt nur im Spielstand.
