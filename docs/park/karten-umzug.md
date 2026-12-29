# Park-Karten: neu schreiben und umziehen

Arbeitspaket R2 (Teil Werkzeug) aus `docs/park/rahmen-entwurf.md`, Punkt 4. Das Format der Karten selbst steht in `docs/ibiza-welt.md`,
„Zusatzkarten: so geht es“; hier steht nur, was im Park anders ist.

## Wo eine Karte liegt

Geschrieben wird jede Karte von `tools/ibiza/zusatz.py`. Wohin, sagt die **Ablage**: drei Angaben (Verzeichnis der Karten, Verzeichnis der Orte,
Bildordner). Es gibt zwei fertige Ablagen.

| | `zusatz.IBIZA` (Vorgabe, wie bisher) | `zusatz.PARK` |
|---|---|---|
| Karte | `js/quest/karten/<id>.gen.js` | `js/park/karten/<id>.gen.js` |
| Orte | `js/ibiza/orte/<id>.gen.js` | `js/park/orte/<id>.gen.js` |
| Verzeichnis der Karten | `js/quest/karten/index.js`, `export const KARTEN` | `js/park/karten/index.js`, `export const KARTEN` |
| Verzeichnis der Orte | `js/ibiza/orte/index.js`, `export const ZUSATZ_ORTE` | `js/park/orte/index.js`, `export const ZUSATZ_ORTE` |
| Bilder | `art/ibiza/in-<id>/` | `art/park/karte-<id>/` |
| `welt.name` | freiwillig | Pflicht |
| `wetter` der Mission | gibt es nicht, es gilt der Unwetterplan | trägt jede Karte; ohne Angabe trocken (`zusatz.WETTER`) |

- Die beiden Park-Verzeichnisse haben dieselbe Form wie die der Ibiza-Welt: je Karte eine Importzeile und eine Eintragszeile, in `.gitattributes`
  mit `merge=union`. Die Exportnamen sind dieselben; im Park enthält `ZUSATZ_ORTE` alle Orte.
- Hinter `export const … = {` stehen dort drei Kommentarzeilen, die bleiben. Git fasst beim Zusammenführen Änderungen zusammen, zwischen denen
  höchstens drei Zeilen liegen. Ohne die drei Zeilen ergibt `merge=union` zwei Zeilen `export const … = {`, wenn zwei Branches in das leere
  Verzeichnis je eine Karte eintragen (nachgestellt, das Ergebnis war kein gültiges JavaScript).
- Der Bildordner heißt nicht `in-<id>`: An diesem Namen erkennt `js/quest/ibiza-leute.js` (`kartenId`) die Karten, auf denen die Statisten des
  Resorts stehen.
- Ohne `welt.name` setzt `zusatz.mission` den Ort „Playa Rüther“ als `place`. Mit der Park-Ablage bricht `zusatz.schreibe` deshalb ab, wenn der
  Name fehlt, und ebenso, wenn `bake.dir` nicht der Bildordner der Ablage ist.
- Die Kennung der Mission bleibt `ibiza-<id>` (daran erkennt die Welt ihre Karten). An ihr erkennt aber auch `js/quest/view.js` (`wxFrame`) die
  Karten, auf denen Ibizas Unwetterplan gilt, samt Ansage „Gabrielle ist zurück“; im Februar 2027 sind das 595 Minuten. `mission.wetter` geht dem
  Plan vor (`missionsWetter` in `js/quest/flut.js`). Darum trägt jede Park-Karte das Feld: Mit der Park-Ablage setzt `zusatz.schreibe`
  `{ rain: 0, dark: 0, storm: 0 }` ein, wenn es fehlt, und `umzug.py` trägt es bei alten Karten nach. Ein eigener Wert
  (`zusatz.mission(…, wetter=dict(rain=0, dark=0.3, storm=0))`) bleibt im Stand der Karte. In der laufenden Welt legt `wxFrame` Regen, Wolken,
  Regenbogen und Blitz aus `WELT.wetter(real)` darüber (Bild, Regengeräusch, Regeln und Anzeige folgen demselben Plan); das Feld hält nur noch Ibizas
  Plan, seine Ansagen und die Flut fern.

## Was der Test im Park verlangt

`node --test test/park/karten.test.mjs` prüft jede Karte in `js/park/karten/index.js` und jeden Ort in `js/park/orte/index.js` mit denselben
Prüfungen wie `test/ibiza-welt/zusatzkarten.test.mjs` (Form, Felder, Legende, Türen, Orte). Abweichungen im Park:

| Prüfung | Ibiza-Welt | Park |
|---|---|---|
| Kennung | nicht der Name einer Karte des Resorts | `park` oder `park-<ziel>` |
| `welt.name` | freiwillig | Pflicht, gleich `place` der Mission |
| `bake.dir` | `art/ibiza/in-…` | genau `art/park/karte-<id>` |
| `wetter` | – | Pflicht: `rain`, `dark`, `storm` (und `sun`) von 0 bis 1, `phase` nicht `build` oder `drain` (sie lösen Ibizas Ansagen aus) |
| Türziel mit Feld | `out:<x>,<y>` (Resort-Karte) | `<karte>:<x>,<y>`, die Karte muss eine Karte des Parks sein; `out` gibt es nicht |
| `welt.tuer` | `karte` freiwillig (Vorgabe `out`) | `karte` Pflicht |
| Verzeichnisse | – | die gen-Dateien und die Zeilen nennen dieselben Karten; keine Karte steht zugleich in einem Verzeichnis der Ibiza-Welt |

Der Test läuft mit leeren Verzeichnissen grün. Er ruft außerdem die Selbsttests beider Werkzeuge (unten) in einem leeren Ordner.

## Eine Karte neu schreiben

Eine Zeile nach dem Import schaltet alles Folgende auf die Park-Ablage:

```python
# tools/park/<name>.py        ausführen: python tools/park/<name>.py
import sys; sys.path.insert(0, "tools/ibiza")
import zusatz
zusatz.park()                                                  # backe, schreibe und raum schreiben ab hier in die Verzeichnisse des Parks
bake = zusatz.backe("park-kantine", (base, top))               # -> art/park/karte-park-kantine/
m = zusatz.mission("park-kantine", "Kantine", rows, bake=bake, legend={"x": {"name": "Ausgang", "enter": "back"}},
                   welt=dict(name="…", massstab=1.28))         # welt.name ist Pflicht
zusatz.schreibe("park-kantine", m, orte)                       # -> js/park/karten/, js/park/orte/, je zwei Zeilen in den Verzeichnissen
```

Ohne Schalter, für einen einzelnen Aufruf: `zusatz.backe(…, ablage=zusatz.PARK)`, `zusatz.schreibe(…, ablage=zusatz.PARK)`,
`zusatz.raum(…, ablage=zusatz.PARK)`. Eine eigene Ablage ist ein dict mit `karten`, `orte`, `bilder` (darin `{id}`) und, wenn gewünscht,
`streng: True`.

Ein Raum des Raumbaukastens von der Kommandozeile, `park` vorweg:

```
python tools/ibiza/zusatz.py park raum tools/park/raeume.py park-kantine
```

Das Modul trägt den Namen in `WELT = {"park-kantine": dict(name="…", …)}`.

Danach: `node --test test/park/karten.test.mjs`.

## Eine alte Karte umziehen

Eine Karte, die ohne Schalter geschrieben wurde, liegt in den Verzeichnissen der Ibiza-Welt. `tools/park/umzug.py` zieht sie um:

```
python tools/park/umzug.py alle --probe      # Probelauf: zeigt nur, was geschähe
python tools/park/umzug.py park-gaenge       # eine Karte (mehrere Kennungen hintereinander gehen auch)
python tools/park/umzug.py alle              # alle Karten am alten Ort, deren Kennung mit park beginnt
```

`--wurzel <ordner>` nimmt einen anderen Arbeitsbaum. Je Karte geschieht:

1. `js/quest/karten/<id>.gen.js` → `js/park/karten/<id>.gen.js`, dabei wird der Bildpfad `art/ibiza/in-<id>` zu `art/park/karte-<id>`; fehlt
   `wetter`, kommt es als letztes Feld dazu.
2. `js/ibiza/orte/<id>.gen.js` → `js/park/orte/<id>.gen.js`.
3. `art/ibiza/in-<id>/` → `art/park/karte-<id>/` (der Ordner wird umbenannt, die Bilder bleiben, wie sie sind).
4. Die Importzeile und die Eintragszeile verschwinden aus `js/quest/karten/index.js` und `js/ibiza/orte/index.js`.
5. Beide Zeilen kommen in `js/park/karten/index.js` und `js/park/orte/index.js`.

Danach nennt jeder Lauf, auch der Probelauf und der zweite Aufruf, die Stellen im Park, die noch einen alten Ort nennen (unten, „Nach dem Umzug“).

Ausgabe des ersten Laufs für eine Karte:

```
park-gaenge: verschiebe js/quest/karten/park-gaenge.gen.js -> js/park/karten/park-gaenge.gen.js, trägt wetter nach
park-gaenge: verschiebe js/ibiza/orte/park-gaenge.gen.js -> js/park/orte/park-gaenge.gen.js
park-gaenge: verschiebe art/ibiza/in-park-gaenge/ -> art/park/karte-park-gaenge/ (2 Datei(en))
park-gaenge: entferne die Zeilen der Karte aus js/quest/karten/index.js
park-gaenge: entferne die Zeilen der Karte aus js/ibiza/orte/index.js
park-gaenge: trage die Karte ein in js/park/karten/index.js und js/park/orte/index.js
6 Schritt(e) ausgeführt. Jetzt: node --test "test/park/*.test.mjs" test/ibiza-welt/zusatzkarten.test.mjs
```

Eigenschaften, belegt vom Selbsttest (`python tools/park/umzug.py selbsttest <leerer ordner>`, läuft in `test/park/karten.test.mjs` mit):

- Das Ergebnis gleicht Byte für Byte dem, was `zusatz.py` mit der Park-Ablage gleich geschrieben hätte (Karten, Orte, Verzeichnisse, Bilder). Die
  Zeilen in den Verzeichnissen stehen in der Reihenfolge des Umzugs, bei `alle` also nach dem Alphabet.
- Der Probelauf ändert keine Datei. Ein zweiter Aufruf ändert keine Datei („nichts zu tun“).
- Jeder Schritt richtet sich nach dem, was vorliegt: Ein abgebrochener Lauf wird mit demselben Aufruf fortgesetzt.
- Liegt eine Karte an beiden Orten (nach dem Umzug ohne Schalter neu geschrieben), ersetzt der alte Ort den neuen, auch den Bildordner.
- Geprüft wird vor dem ersten Schritt, auch die Bilder: Der Ordner liegt am alten oder am neuen Ort, und seine Bildstücke ergeben `bake.v` (gerechnet
  wie in `zusatz.backe`; eigene Bilder daneben, etwa die Schilder in `park-wc`, zählen nicht). Bei einem Fehler geschieht bei keiner Karte etwas, das Werkzeug endet mit Status 1.
- Von der Ibiza-Welt bleibt alles stehen: Nur Kennungen, die mit `park` beginnen, werden angefasst, aus den beiden Ibiza-Verzeichnissen verschwinden
  nur deren Zeilen.

Fehlermeldungen:

| Meldung | Grund |
|---|---|
| `Kennung '…': Umgezogen werden nur Karten des Parks` | die Kennung beginnt nicht mit `park` |
| `… fehlt, und … gibt es auch nicht` | Karte oder Orte liegen an keinem der beiden Orte |
| `welt.name fehlt` | die Karte wurde ohne `welt.name` geschrieben; sie wird mit `welt=dict(name=…)` neu geschrieben, dann umgezogen |
| `id der Mission muss ibiza-<id> sein`, `ist kein Missionsobjekt` | die Datei stammt nicht von `zusatz.py` |
| `bake.dir … ist nicht der Bildordner der Karte` | `bake.dir` nennt weder `art/ibiza/in-<id>` noch `art/park/karte-<id>` |
| `Bilder fehlen: weder … noch … gibt es` | die Karte nennt `bake`, der Bildordner liegt an keinem der beiden Orte |
| `Die Bildstücke passen nicht zu bake.v` | Bildstücke fehlen, oder die Bilder sind neu gebacken und die Karte ist nicht neu geschrieben |

## Nach dem Umzug

- `node --test "test/park/*.test.mjs" test/ibiza-welt/zusatzkarten.test.mjs`: alle Tests des Parks (die Prüfungen jeder Karte und die Tests der
  Kartengruppen, die ihre Karten selbst laden) und die Prüfung, dass die Verzeichnisse der Ibiza-Welt weiter stimmen.
- **Alte Orte in Skripten, Tests und Anleitungen.** `umzug.py` ändert sie nicht, es zählt sie auf: am Ende jedes Laufs jede Datei unter `tools/park/`,
  `test/park/`, `js/park/` und `docs/park/` mit den Zeilen, die noch einen alten Ort nennen. Ist nichts mehr offen, entfällt die Liste
  (`python tools/park/umzug.py alle` zeigt sie jederzeit). Maßgeblich ist diese Liste, nicht die Tabelle unten. Gesucht wird nach:

  | In der Zeile | Am neuen Ort |
  |---|---|
  | `js/quest/karten`, auch relativ (`../quest/karten/`) | `js/park/karten` (derselbe Exportname `KARTEN`) |
  | `js/ibiza/orte/` | `js/park/orte/` (derselbe Exportname `ZUSATZ_ORTE`) |
  | `art/ibiza/in-` vor `park…` oder einem Platzhalter | `art/park/karte-`, in Python `zusatz.PARK["bilder"].format(id=…)` |
  | Import von `js/ibiza/index.js` | `js/park/index.js` (Arbeitspaket R4). `K.ORTE`, `K.stellen` und `K.aussen` der Ibiza-Welt kennen den Park nicht mehr |
  | `zusatz.raum(`, `zusatz.schreibe(`, `zusatz.backe(` in einem Skript ohne `zusatz.park()` | `zusatz.park()` nach dem Import |
  | `zusatz.py raum` | `zusatz.py park raum` |

- **Was ohne Nachziehen geschieht.** Stand 29.12.2026, alle Kartengruppen zusammengeführt: 37 Dateien, davon 11 Tests, 16 Skripte und 10 Anleitungen.

  | Stelle | Folge |
  |---|---|
  | `test/park/innen-*.test.mjs` (acht), `karte.test.mjs`, `bild.test.mjs` | scheitern: Karte oder Orte fehlen im Verzeichnis der Ibiza-Welt, oder `bake.dir` weicht ab |
  | `tools/park/spiel.py`, Türen | Haustüren gehen nur auf, wenn es die Karte unter `js/quest/karten/` gibt; der nächste Lauf macht alle 61 zu Kulissen |
  | `tools/park/spiel.py`, `bild_da` | findet `bake` nicht mehr; der nächste Lauf schreibt die Karte `park` ohne Bilder |
  | `tools/park/bake.py` | backt nach `art/ibiza/in-park`; `zusatz.schreibe` bricht danach ab (`bake.dir`) |
  | `tools/park/render.py`, `groesse.mjs` | Datei nicht gefunden. In `groesse.mjs` braucht `lichtquellen` außerdem `ORTE` als letzte Angabe, sonst zählt es 0 Lampen |
  | `tools/park/innen_betrieb_bau.py`, `innen_hafen_bau.py` | lesen und schreiben Bilder unter `art/ibiza/in-<id>` |
  | `tools/park/innen_*.py` ohne `zusatz.park()` | schreiben wieder an den alten Ort; `karten.test.mjs` meldet das („steht auch in js/quest/karten/index.js“) |

  In einer Probekopie mit allen 82 Karten nachgestellt: Umzug, danach nur die genannten Zeilen geändert, `gaenge.py daten` und `spiel.py`
  gelaufen (`js/park/index.js` als Platzhalter). Ergebnis: 170 von 170 Tests unter `test/park/`, die Liste ist leer.
- **Reihenfolge.** Erst umziehen, dann die Skripte laufen lassen: Liegt eine Karte an beiden Orten, gilt der alte.
- **Ein Branch mit alten Karten kommt nach dem Umzug dazu.** `merge=union` holt die Zeilen der umgezogenen Karten in die beiden Ibiza-Verzeichnisse
  zurück, deren Dateien dort fehlen; beide laden dann nicht. `python tools/park/umzug.py alle` entfernt sie wieder und zieht die neue Karte mit um.
- `python tools/make_sw.py`: `sw.js` zählt die Dateien unter `js/quest/karten/` einzeln auf.
- Git sieht den Umzug als Umbenennung; `umzug.py` ruft Git nicht auf.

## Was das Werkzeug nicht tut

- Es ändert keine Kennung, kein Türziel und kein `welt`-Feld; in der Mission ändert es nur `bake.dir` und ein fehlendes
  `wetter`. Ein Türziel `out:<x>,<y>` und eine Kennung wie `parkplatz` (statt `park-<ziel>`) bleiben stehen und fallen in
  `test/park/karten.test.mjs` auf.
- Es fasst `js/quest/ibiza.js`, `js/ibiza/orte.gen.js`, `sw.js` und die Skripte unter `tools/` nicht an. Das Nachtlicht der Karte
  `park` (`js/ibiza/park/licht.gen.js`, geschrieben von `tools/park/bake.py`) bleibt, wo es ist.
