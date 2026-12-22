# Ibiza-Welt, Missionen, Gruppe `regen`: Übergabe

„Land unter in der Lobby“, „Lobby-Rafting“ (nur an Regentagen) und das Finale „Abreise“ in vier Abschnitten. Alles spielt auf den
gebackenen Karten der Welt (`buehne()`).

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/missionen/regen.js` | Startpunkte, Dinge, Punkte der Welt danach |
| `js/ibiza/missionen/regen/land-unter.js`, `rafting.js`, `abreise.js` | Missionsdaten |
| `js/ibiza/missionen/regen/figuren.js` | Gegnertypen `iw-…` (Engländer, Putzkolonne, Koch, Page, Security, Moshe mit echtem Gesicht) |
| `js/ibiza/missionen/regen/rueckblick.js` | Nachspiel des Finales, liest Zähler, Alben und Missionen aus dem Stand |
| `js/ibiza/missionen/regen/innen.gen.js`, `aussen.gen.js` | erzeugt von `innen_flut.py`: `bake` der zerlegten Innenräume, Bodenhöhen der Außenkarte je Feld |
| `art/ibiza-welt/missionen/regen/innen_flut.py` | zerlegt Lobby, Personalbereich und Flügel 3000 in `base` (menschenleer), `ppl`, `obj` (Möbel, vom Wasser angeschnitten), `top`; liest `tools/ibiza` nur |
| `art/ibiza-welt/missionen/regen/sprites.py` | Figuren und Gegenstände (`q-*.png`) |
| `js/quest/flut.js` | gemeinsame Bausteine (Notausgang, unten) |
| `test/ibiza-welt/missionen-regen-durchlauf.test.mjs` | Karten erreichbar, jede Mission in jeder Variante bis zum Erfolg |
| `test/ibiza-welt/missionen-regen-bausteine.test.mjs` | jeder Baustein einzeln, Startbedingungen, Buchung, Folgen, Fehlschläge, Kette, Rückblick |

Ändert sich ein Innenraum in `tools/ibiza`, muss `python art/ibiza-welt/missionen/regen/innen_flut.py` neu laufen, sonst zeigen die
Missionen den alten Raum. Ändert sich `art/ibiza/flood.png`, ebenfalls (Höhen für die Engine).

## Missionen

| Start | Ort | Bedingung | Kern |
|---|---|---|---|
| `missionen-landunter` | Rezeption | Wetter `regen`, `flut`, `nachflut` | Zehn Koffer, zwei Schrankkoffer (zu zweit), Hildegards Handtasche. Die Strömung trägt das Gepäck zur Terrasse hinaus; Sandsack davor hält es auf, staut aber das Wasser. Sandsäcke, Haupthahn, Gullys. Varianten `eingang`, `rueckseite` (trockene Stelle, Lecks, Handtasche anders) |
| `missionen-rafting` | Eingangshalle | wie oben | Christian auf der Luftmatratze, zehn Tore, vier Runden. Strömung und Schwall: Untiefen sind nur in der hohen Phase befahrbar. Dosenbier hält den Flamingo auf. Varianten `flamingo`, `stromausfall` (dunkel, zweiter Gegner). Zu zweit als Quest-Rennen |
| `missionen-abreise-1` | Zimmer 3102 | acht Missionen (Liste `VORHER` in `regen.js`) | Jeder Rüther trägt nur sein Zeug, dann alle fünf auf den Koffer |
| `missionen-abreise-2` | vor Flügel 3000 | Abschnitt 1 | Koffer zu mehreren tragen, im tiefen Wasser schwimmt er; zum Bus, daneben Bier → Portier → Schrankenkarte → Schranke |
| `missionen-abreise-3` | Lieferhof | Abschnitt 2 | Rolltore mit Haltehebeln, Kurbel suchen, zwei halten und drei tragen |
| `missionen-abreise-4` | Dach der Lobby | Abschnitt 3 | Handtücher, Landefeuer, Koffer aufs Kreuz, Böen, Landung, Abheben; 12.000 Sats, danach der Rückblick |

Die Abreise hängt nicht am Wetter (die Flut gehört zur Mission), sonst wäre das Finale bei Sonne gesperrt.

**Merker:** `missionen-lobby-gerettet`, `missionen-rafting-sieger`, `missionen-koffer-gepackt`, `missionen-bus-weg`,
`missionen-abgereist`. **Dinge:** `missionen-gummistiefel` (halbiert Nässe), `missionen-kofferanhaenger`. **Punkte danach:** Aushang an
der Rezeption, Siegerpodest auf der Bühne, Rückblick am Glasdach.

## Notausgang (`ibiza:missionen`)

| Datei | Blöcke | Was |
|---|---|---|
| `js/quest/flut.js` | 1 (ganze Datei) | Flut mit Pegel, Zu- und Abfluss, Stufen, Strömung, Treibgut; Tore; schwere Last; gemeinsam anpacken; Halteschalter; Böen; Haunebu. Datenform steht im Kopf der Datei |
| `js/quest/engine.js` | 2 und markierte Zeilen | Aufrufe von `flut.js`; Gegnerfelder `tore`, `koeder`, `resetMax`; Legende `zu`, `nach`, `resetbar`; geworfenes Treibgut schwimmt weiter |
| `js/quest/view.js` | 3 und markierte Zeilen | Wasser, Regen und Waten auch in Missionen; Wasserstand als Leiste; Legende `gross`, `fertig`, `licht`, `verschwindet`. **Gilt für alle Missionen:** Sind mehrere Rüthers gewählt, geht zum Objekt, wer die verlangte Sache trägt oder darf; sonst wie bisher der Nächste |
| `js/quest/ibiza-weather.js` | markierte Zeile | Treibgut-Menge nach Kartengröße (Außenkarte unverändert) |
| `js/app.js` | 2 und markierte Zeilen | `mission.besetzung`, `mission.race.welt` (allein oder zu zweit), `start.weiter` (nächster Abschnitt oder Pause), Buchung des Rennens in der Welt |
| `js/lobby.js` | 1 | `race: { welt: true }`, `open({ mode, missionId })` |
| `js/ibiza/welt.js` | 1 | `start.danach`: Gesprächsseiten nach einer Mission |

`missionen/index.js` und `buehne.js` sind unverändert.

**Flut in der freien Welt** ist vorbereitet, aber nicht eingeschaltet: Eine Innenkarte braucht `flut` an der Mission (Höhen wie
`FLUT.hoehe` in `land-unter.js`), das `bake` aus `innen.gen.js` (mit `ppl`, das bei Wasser verschwindet) und einen Pegel aus dem Wetter;
`missionsWetter()` in `flut.js` nimmt heute nur den Pegel der Mission.

## Offen

- Quest-Rennen: Beide Spieler müssen über den Startpunkt in die Lobby gehen (die Welt lädt nur über den Debug-Einstieg). Geprüft in
  zwei Tabs über den lokalen Testweg, nie über das Internet.
- Im Wegnetz der Innenräume bleiben die Felder der gemalten Gäste gesperrt; die Missionen geben sie über `setze: { '.': … }` frei.
