# Ibiza-Welt, Missionen, Gruppe `regen`: Übergabe

> **Zusammengeführt:** Stellen, Haken (`mission.regie`), Merker und offene Punkte stehen aktuell in `docs/ibiza-welt.md`, Abschnitt „Missionen“. Dieser Text beschreibt den Stand davor.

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
| `missionen-rafting` | Eingangshalle | wie oben | Christian auf der Luftmatratze, 39 Tore in vier verschiedenen Runden (`RUNDEN`): einfahren; Gegenrichtung mit gedrehter Strömung und Strudeln; Hochwasser mit treibenden Sofas; kurz, dunkel, Wasser fällt. Untiefen sind nur im Schwall befahrbar (in Runde 3 immer). Es zählt die eigene Runde, nicht die Uhr, also gleiche Bedingungen für beide. Dosenbier hält den Flamingo auf. Varianten `flamingo`, `kraemer` (zweiter Gegner, kürzerer Schwall). Zu zweit als Quest-Rennen |
| `missionen-abreise-1` | Zimmer 3102 | acht Missionen (Liste `VORHER` in `regen.js`) | Der Koffer fasst 100 %, jeder Danebenstehende drückt 14 % mehr hinein, zu fünft 170. Setzen will sich nur, wer etwas Eigenes darin hat. Zu voll: Das zuletzt Gepackte springt heraus. Ziel 168 %, drei Sekunden halten. Eigenes Zeug und Krug (oder Bademantel) ergeben genau die Menge, Schwäne sind zu viel. Das Wasser treibt Liegengebliebenes an die Flurenden. Varianten `checkout`, `geraeumt` |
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
| `js/quest/flut.js` | 1 (ganze Datei) | Flut mit Pegel, Zu- und Abfluss, Stufen, Strömung, Treibgut; Tore; schwere Last; gemeinsam anpacken; Halteschalter; Böen; Haunebu. Koffer (`mission.koffer`, Legende `vol`, `packt`); Runden (`objective.runden` als Liste, Legende `runden`); Wegweiser (`mission.wegweiser`). Datenform steht im Kopf der Datei |
| `js/quest/tippen.js` | 1 (ganze Datei) | reine Rechnung ohne DOM: Trefferflächen, Blickpunkt der Kamera, Stelle am Bildrand |
| `js/quest/engine.js` | 2 und markierte Zeilen | Aufrufe von `flut.js`; Gegnerfelder `tore`, `koeder`, `resetMax`, `nurSachen`; Legende `zu`, `nach`, `resetbar`; geworfenes Treibgut schwimmt weiter |
| `js/quest/view.js` | 5 und markierte Zeilen | Wasser, Regen und Waten auch in Missionen; Wasserstand als Leiste; Legende `gross`, `fertig`, `licht`, `verschwindet`. **Gilt für alle Missionen:** Sind mehrere Rüthers gewählt, geht zum Objekt, wer die verlangte Sache trägt oder darf; sonst wie bisher der Nächste. Figuren und Gegner fangen nur noch Tipps auf ihrem eigenen Feld ab (ab Zoom 1 unverändert); weit herausgezoomt wählt ein Doppeltipp aufs freie Feld die nächste Figur mit dem vollen Daumenkreis (22 px), die Gesichter in der Leiste wie immer. Fertig benutzte Objekte und Kulisse fangen keine Tipps ab. Bei weit verstreuter Auswahl folgt die Kamera dem Träger der schweren Last, sonst der größten Gruppe. Mit `wegweiser: true`: Bild und Pfeil am Rand für Koffer und nächstes Ziel, Antippen schwenkt hin |
| `js/quest/ibiza-weather.js` | markierte Zeilen | Treibgut-Menge nach Kartengröße (Außenkarte unverändert); eine spät geladene Außenflut überschreibt nicht mehr die Innenkarte |
| `js/app.js` | 2 und markierte Zeilen | `mission.besetzung`, `mission.race.welt` (allein oder zu zweit), `start.weiter` (nächster Abschnitt oder Pause), Buchung des Rennens in der Welt |
| `js/lobby.js` | 1 | `race: { welt: true }`, `open({ mode, missionId })` |
| `js/ibiza/welt.js` | 1 | `start.danach`: Gesprächsseiten nach einer Mission |

`missionen/index.js` und `buehne.js` sind unverändert.

**Flut in der freien Welt** ist vorbereitet, aber nicht eingeschaltet: Eine Innenkarte braucht `flut` an der Mission (Höhen wie
`FLUT.hoehe` in `land-unter.js`), das `bake` aus `innen.gen.js` (mit `ppl`, das bei Wasser verschwindet) und einen Pegel aus dem Wetter;
`missionsWetter()` in `flut.js` nimmt heute nur den Pegel der Mission.

## Offen

- Startkennungen der Gruppe `essen` in `VORHER` (`missionen-buffet`, `missionen-hose`, `missionen-bier`) sind noch nicht abgeglichen.
- Weit herausgezoomt fangen Objekte weiter Tipps im Umkreis von 22 px ab, das sind dort bis zu zweieinhalb Felder.
- Land unter, `rueckseite`: Wer den Haupthahn dreht, während der Engländer in der Nähe ist, wird durch den Lärm immer wieder unterbrochen.
- Quest-Rennen: Beide Spieler müssen über den Startpunkt in die Lobby gehen (die Welt lädt nur über den Debug-Einstieg). Geprüft in
  zwei Tabs über den lokalen Testweg, nie über das Internet.
- Im Wegnetz der Innenräume bleiben die Felder der gemalten Gäste gesperrt; die Missionen geben sie über `setze: { '.': … }` frei.

## Nachtrag 23.12.2026

`intro` und `hint` stehen nicht mehr an der Mission, sondern mit den Regeln (`tipps`) in `js/ibiza/missionen/briefing.js` (nur ein eigenes `intro` je Variante bleibt in `over`).
Beschreibung: `docs/ibiza-welt.md`, Abschnitt „Missionen“.

## Nachtrag 23.12.2026: Verständlich

Führung aller Missionen: `missionen-fuehrung.md`. Geänderte Regeln (gehen den Angaben oben vor):

- **Land unter:** Strömung und Zufluss schwächer (0,06 / 0,055), `rueckseite` mit einem Wischer weniger. Wer festgequatscht hat, hat 90 s genug.
- **Rafting:** Oben steht „Runde n von 4, Tor n von m“. Gegner langsamer (1,95 / 1,85).
- **Abreise 1:** Erst die Stücke, die nicht genau 14 haben. Wasser steigt mit 0,09. Briefing und Anzeige sagen beide 168 Prozent.
- **Abreise 2:** Einer läuft Bier, Portier, Schranke; die anderen tragen den Koffer schon zum Bus und zum Lieferhof.
- **Abreise 3:** Die Ansage nennt, wer welchen Hebel hält. Vier Kisten statt sechs, eine Falle weniger.
- **Abreise 4:** Koffer, dann Schnaps und Feuer (höchstens zwei Leute) neben den Handtüchern, dann aufs Landekreuz.
