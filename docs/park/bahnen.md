# Paket bahnen: Fahrgeschäfte

Alle 14 Fahrgeschäfte zum Zusehen und Mitfahren. Rechenkern: `js/park/sim/bahnen/` (`docs/park/sim-bahnen.md`), unverändert.

## Was da ist

| Funktion | Datei |
|---|---|
| Wo eine Bahn auf den Karten liegt, Linie im gebackenen Raum, Fahrzeit am Bildschirm | `js/park/bahnen/plan.js` |
| Fahrplanuhr je Bahn, eigene Fahrt, Haltepunkte, Steg | `js/park/bahnen/lauf.js` |
| 14 Fahrzeuge mit Schatten, Teilchen (Dampf, Gischt, Funken, Schnee) | `js/park/bahnen/malen.js` |
| Was an der Strecke geschieht: Texte, Töne, Stöße, Sprüche je Person | `js/park/bahnen/szenen.js` |
| Leute an Ufern und Dächern, Figuren der Grotte, wartende Menge, Weg der Gruppe durch die Schlange, Wagen mit Bechern, Projektion beim Flug, Dunkelheit, Sturm, Lichtadern, Bühnen der Pyramide und des Nordlichts | `js/park/bahnen/kulisse.js` |
| Onride-Foto, zur Laufzeit auf ein `canvas` gemalt | `js/park/bahnen/foto.js` |
| Personal je Station, Sätze der Gäste, Satz beim Aussteigen | `js/park/bahnen/worte.js` |
| Gespräche, Schlangen, Aktivitäten, Pass, Vorfälle, Ereignisse, Wasserkanonen | `js/park/bahnen/index.js` |
| Bildschicht: Züge, Mitfahrer, Kamera | `js/park/bild/bahnen.js` |

**Ablauf:** Station antippen → hinten anstellen oder als Eigentümer nach vorn → Reihe wählen → Fahrt mit Tempo, Höhe und g-Kraft → Ausstieg, Stempel und Foto im Mitfahr-Pass → Fotodruck.

- **Anstehen:** Das Blatt zählt herunter, was die Simulation meldet („Noch 44 vor dir, rund 4 Min.“). Die Gruppe geht dabei den Weg der Halle ab. Steht die Bahn, geht es nicht voran, und die Zeile sagt warum. Die fünf echten Gäste stehen direkt vor und hinter der Gruppe und antworten.
- **Vorgehen** kostet Ansehen in der Schlange (Rufwort `bahnen-schlange`): ab −3 Buh-Rufe, ab −8 lautere, ab −12 lässt sie keinen mehr durch. Anstehen, Austeilen und Kakao (einmal am Tag) holen es zurück.
- **Viktor** steigt in keine Wasserbahn freiwillig: ohne ihn fahren, ihn unterhaken (Laune −4) oder es lassen. Das gilt vor jeder Fahrt neu.
- **Stillstand:** Durchsage, das Team kommt mit Helmen, dann Wahl zwischen Steg und Sitzenbleiben. „Zum Ausstieg“ öffnet diese Wahl noch einmal; vorher bleiben die Bügel zu. Der Steg gibt den geheimen Stempel, aber keinen der Bahn.
- **Stillstand mit der Zentrale** (Paket `sicherheit`, Fall `bahn`): Die Zentrale führt, die Bahn folgt ihren Schritten. Techniker, Kart und Treppe stehen an derselben Stelle wie der Zug (`haltestelle`), den Getränkewagen gibt es erst nach dem Ja des Parkleiters (`wasser`). Räumt sie, geht auch die Gruppe über den Steg. Sitzt die Gruppe selbst im Zug, stellt die Zentrale kein zweites Team dazu (`haengtSelbst`).
- **Gewitter während der Fahrt:** Durchsage im Zug, die Runde geht zu Ende, danach steigt keiner mehr ein.
- **Aussteigen** auf dem Feld des Bahnsteigs neben der Schiene (`ausstieg(b)` in `plan.js`, Feld in `aus[2]`).
- **Eigenes Boot:** in Bootsbahnen breiter gemalt, damit die Gesichter darin sitzen (`SCHMAL` in `js/park/bild/bahnen.js`).
- **Messlatten** (`LATTEN`, `maleLatte` in `kulisse.js`) an den neun Bahnen mit Mindestgröße.
- **Bootslift:** Der Schacht läuft im Bild nach unten weg (`maleSchacht`), oben gehört das Boot schon zur Außenkarte (`drin[0]` = 73,55 m), die Kamera zieht kurz auf.
- **Vorladen:** `voraus` holt die Kartenstücke, die die Kamera in den nächsten 4,5 Fahrtsekunden zeigt (`bald`), höchstens 24 auf einmal, die nächsten zuerst. Sonst fährt man bei 90 km/h durch grobe Klötze.
- **Vorhang:** Vor Leinwand, Schacht und Fenster und im Dunkeln malt `blick().vorhang` das eigene Fahrzeug über alles andere (`deckt`: 1 dunkel, 2 davor, 3 blendendes Licht bis zum Kartenwechsel).
- **Anzeige:** Tempo, Höhe und g-Kraft auf allen 14 Bahnen, das g mit echtem Minus (`gText` in `foto.js`). Geraffte Fahrten zeigen das sichtbare Tempo (`sichtbar` in `lauf.js`).
- **Leuchtturm:** Oben zieht die Kamera einmal über alle vier Welten (`ausblick`, `RUNDE`), unten am Fenster steht, welche. Er fährt für Hotelgäste auch von 20:30 bis 23 Uhr, bei Gewitter nicht. Seine Gondel ist geschlossen (`dach`).
- **Kartenwechsel:** Verfällt er, weil gerade eine andere Karte lädt, bittet die Fahrt alle vier Sekunden noch einmal darum. Schon das erste Bild drüben zeigt die Bahn (`ersterBlick`); die Ansicht lädt dort, wohin die Welt schaut (`js/quest/view.js`).

## Kennungen für andere

- Bahn, Punkt und Schlange: `bahnen-dive`, `-mlc`, `-inka`, `-familie`, `-schweber`, `-flug`, `-eis`, `-turm`, `-rafting`, `-grotte`, `-rundfahrt`, `-grabkammern`, `-wildwasser`, `-nordlicht`.
- Für andere Pakete aus `index.js`: `platzwahl(b, akt, wenn)` (Reihe wählen, Viktor fragen) und `mitfahrt(b, …)` (die Fahrt als Aktivität); `nacht` baut daraus die Prüffahrten. Aus `lauf.js`: `STOPP` (der eine Satz für „die Bahn steht“, auch in der App), `zentrale(k, b)`, `haltestelle(name, nahe, fall)`, `haengtSelbst(name)`, `bis(b, ms, k)` holt die Uhr einer Bahn nach, `vorbei(b, m)` sagt, wann zuletzt einer Meter m passiert hat.
- Aktivitäten `<bahn>-anstehen`, `<bahn>-fahrt`, `bahnen-trocknen`. Ereignis `bahnen-stopp-<x>`: Die Bahn hält an.
- Figuren `bahnen-<x>-personal`, `bahnen-<x>-gast-a` bis `-e`. Punkte `bahnen-trockner-<x>` (`rafting`, `wildwasser`), `bahnen-spritze-a` und `-b`.
- Album `bahnen-pass` (Einträge: die Kürzel und `steg`).
- Zähler: `<bahn>` (Fahrten bis ins Ziel), `bahnen-start-<x>`, `bahnen-stillstand`, `bahnen-vorgelassen`, `bahnen-viktor-nass`, `bahnen-getroffen`, `bahnen-ausgeteilt`.
- `s.pakete.bahnen`: `{ v, fahrten, sitz, bild: { <x>: { wer, sitz, wahl, tag, min, fotos } } }`.

## Was das Paket liest

- `simwelt.js`: `offen`, `schlange`, `park(k).lies('bahnen')`; Befehl `notstopp`, wenn die eigene Fahrt stehen bleibt.
- `sim/bahnen`: `fahrt`, `zuegeBei`, `profilVon`, `stationen`. Uhr und Wetter aus der Lage. Merker `eigentuemer-umbenannt` für den Parknamen.
- `sicherheit/lage.js`: `faelle` für den Stillstand. Weitere Inhaltspakete braucht es nicht.

## Ergänzungen im Rahmen

- `aktivitaet.quer`: läuft über einen Kartenwechsel weiter. `aktivitaet.weit(k, ms, lauf)` → 0 bis 1: sagt selbst, wie weit sie ist. `aktivitaet.abKnopf`: Text statt „Abbrechen“.
- `eintrag.male(canvas, k)`: Albumbild zur Laufzeit. `unit.versteckt`: eine Bildschicht zeichnet ihn selbst. `blick().zoom`: eigener Ausschnitt.
- Solange eine Aktivität mit `quer` läuft, trennt sich die Gruppe nicht und reist nicht („Erst ankommen …“). `aktivitaet.darfAb(k)` → `false`: Hier steigt keiner aus, den Grund sagt sie selbst.
- `schlange.platz(i, gast)` → `[x, y]`: Solange die Gruppe ansteht, bestimmt das Paket, wo der i-te steht. Wer in der Schlange etwas wollte, fragt nach dem Einsteigen nicht weiter.
- `blick().ohneSchilder`: Raumnamen aus. `blick().ohneBlasen`: Sprechblasen aus. `blick().vorhang(g, c)`: malt nach allem anderen; `v.ohneNamen()` leert davor Namen und Blasen der Karte. `quelle.breit`: gemaltes Bild über die ganze Breite des Blatts (768 × 576).
- Test: `test/park/bahnen-rahmen.test.mjs`, für die Schlange auch `bahnen-mitfahren.test.mjs`.

## Annahmen

In `ANNAHMEN.md`, Zeilen `bahnen-1` bis `bahnen-35`.

## Messwerte

- Fahrzeit am Bildschirm: Sturz 103 s, Volldampf 84, Inka 79, Familie 51, Schweber 102, Flug 137, Eis 61, Turm 54, Sturmbucht 127, Grotte 126, Rundfahrt 131, Grabkammern 102, Wildwasser 98, Nordlicht 97.
- Bildzeit in Firefox (412 × 780, Rechner unter Last): Median 17 ms mit und ohne Schicht in Grotte, Gießhalle, Polarhalle und auf zwei Stellen der Hauptkarte. Während der Fahrt Median 17 ms, 95 % unter 26 ms.
- Anstehen: 2 bis 11 Parkminuten, 9 bis 54 Sekunden am Bildschirm (alle Bahnen, vier Uhrzeiten; vorher immer 12 bis 15 Minuten).
- Kartenwechsel der Wildwasserbahn: 0,17 s ohne Boot im Bild (vorher 1,4 s). Jede Ansage steht mindestens zwei Sekunden.
- Abstand Zug zu gemalter Schiene: höchstens 0,36 Felder bei Sturz und Volldampf, 0,95 bei Inka am Hallentor, 0,3 bei der Familienachterbahn. Der Flug weicht in der Halle bei 520 m um 0,96 ab.

## Fehlt

- Die Menge um die fünf Figuren ist gemalt: Man kann sie nicht ansprechen. Becher vom Wagen halten nur die Gemalten.
- Das Bild im Mitfahr-Pass ist umsonst. Den Stand mit Fotograf und Bildschirm, den Abzug auf Papier und die Rahmen der Suite führt `shops`, die Fotoseite und den Chat `parkapp`; beide lesen `bildVon(k, x)` und malen mit `maleFoto` (`js/park/bahnen/foto.js`).
- Mini-Fabrik (`js/park/maschinen/fabrik.js`, `klettern.js`), Eiswand (`js/park/polar/wand.js`), Tempelpfad (`js/park/dschungel/pfad.js`) und Forschungslager (`js/park/polar/lager.js`) sind keine der 14 Bahnen und in ihren Welten gebaut.
- Auf einem echten Handy noch nicht gespielt.

## Fehler im Rechenkern (nicht geändert)

- Die Linien von `schmugglergrotte`, `pyramide-grabkammern`, `nordlicht` und der Innenkanal von `pyramide-wildwasser` passen nicht zu den gebackenen Räumen. `plan.js` legt sie mit `linie` auf den gemalten Weg.
- Die Linie von `bahn-dive` verlässt zwischen 236 und 304 m die gemalte Schiene, um bis zu 6,4 Felder; die von `bahn-mlc` zwischen 604 und 784 m stellenweise um ein Feld. `plan.js` legt den Zug dort mit `schiene` auf das Gleis.
- `zuege()` zählt in Parkminuten, die Züge führen damit zwölfmal zu schnell. `lauf.js` führt eigene Uhren in echten Sekunden.
- Die Stimmung einer Schlange lässt sich nicht an die Simulation melden: Vorgehen wirkt nur im Spielstand.
