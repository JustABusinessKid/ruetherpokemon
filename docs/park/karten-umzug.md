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

- Die beiden Park-Verzeichnisse haben dieselbe Form wie die der Ibiza-Welt: je Karte eine Importzeile und eine Eintragszeile, in `.gitattributes`
  mit `merge=union`. Die Exportnamen sind dieselben; im Park enthält `ZUSATZ_ORTE` alle Orte.
- Hinter `export const … = {` stehen dort drei Kommentarzeilen, die bleiben. Git fasst beim Zusammenführen Änderungen zusammen, zwischen denen
  höchstens drei Zeilen liegen. Ohne die drei Zeilen ergibt `merge=union` zwei Zeilen `export const … = {`, wenn zwei Branches in das leere
  Verzeichnis je eine Karte eintragen (nachgestellt, das Ergebnis war kein gültiges JavaScript).
- Der Bildordner heißt nicht `in-<id>`: An diesem Namen erkennt `js/quest/ibiza-leute.js` (`kartenId`) die Karten, auf denen die Statisten des
  Resorts stehen.
- Ohne `welt.name` setzt `zusatz.mission` den Ort „Playa Rüther“ als `place`. Mit der Park-Ablage bricht `zusatz.schreibe` deshalb ab, wenn der
  Name fehlt, und ebenso, wenn `bake.dir` nicht der Bildordner der Ablage ist.
- Die Kennung der Mission bleibt `ibiza-<id>` (daran erkennt die Welt ihre Karten).

## Was der Test im Park verlangt

`node --test test/park/karten.test.mjs` prüft jede Karte in `js/park/karten/index.js` und jeden Ort in `js/park/orte/index.js` mit denselben
Prüfungen wie `test/ibiza-welt/zusatzkarten.test.mjs` (Form, Felder, Legende, Türen, Orte). Abweichungen im Park:

| Prüfung | Ibiza-Welt | Park |
|---|---|---|
| Kennung | nicht der Name einer Karte des Resorts | `park` oder `park-<ziel>` |
| `welt.name` | freiwillig | Pflicht, gleich `place` der Mission |
| `bake.dir` | `art/ibiza/in-…` | genau `art/park/karte-<id>` |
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

1. `js/quest/karten/<id>.gen.js` → `js/park/karten/<id>.gen.js`, dabei wird der Bildpfad `art/ibiza/in-<id>` zu `art/park/karte-<id>`.
2. `js/ibiza/orte/<id>.gen.js` → `js/park/orte/<id>.gen.js`.
3. `art/ibiza/in-<id>/` → `art/park/karte-<id>/` (der Ordner wird umbenannt, die Bilder bleiben, wie sie sind).
4. Die Importzeile und die Eintragszeile verschwinden aus `js/quest/karten/index.js` und `js/ibiza/orte/index.js`.
5. Beide Zeilen kommen in `js/park/karten/index.js` und `js/park/orte/index.js`.

Ausgabe des ersten Laufs für eine Karte:

```
park-gaenge: verschiebe js/quest/karten/park-gaenge.gen.js -> js/park/karten/park-gaenge.gen.js
park-gaenge: verschiebe js/ibiza/orte/park-gaenge.gen.js -> js/park/orte/park-gaenge.gen.js
park-gaenge: verschiebe art/ibiza/in-park-gaenge/ -> art/park/karte-park-gaenge/ (2 Datei(en))
park-gaenge: entferne die Zeilen der Karte aus js/quest/karten/index.js
park-gaenge: entferne die Zeilen der Karte aus js/ibiza/orte/index.js
park-gaenge: trage die Karte ein in js/park/karten/index.js und js/park/orte/index.js
6 Schritt(e) ausgeführt. Jetzt: node --test test/park/karten.test.mjs test/ibiza-welt/zusatzkarten.test.mjs
```

Eigenschaften, belegt vom Selbsttest (`python tools/park/umzug.py selbsttest <leerer ordner>`, läuft in `test/park/karten.test.mjs` mit):

- Das Ergebnis gleicht Byte für Byte dem, was `zusatz.py` mit der Park-Ablage gleich geschrieben hätte (Karten, Orte, Verzeichnisse, Bilder). Die
  Zeilen in den Verzeichnissen stehen in der Reihenfolge des Umzugs, bei `alle` also nach dem Alphabet.
- Der Probelauf ändert keine Datei. Ein zweiter Aufruf ändert keine Datei („nichts zu tun“).
- Jeder Schritt richtet sich nach dem, was vorliegt: Ein abgebrochener Lauf wird mit demselben Aufruf fortgesetzt.
- Liegt eine Karte an beiden Orten (nach dem Umzug ohne Schalter neu geschrieben), ersetzt der alte Ort den neuen, auch den Bildordner.
- Geprüft wird vor dem ersten Schritt. Bei einem Fehler geschieht bei keiner Karte etwas, das Werkzeug endet mit Status 1.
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

## Nach dem Umzug

- `node --test test/park/karten.test.mjs test/ibiza-welt/zusatzkarten.test.mjs`: Der erste prüft die Karte am neuen Ort, der zweite, dass die
  Verzeichnisse der Ibiza-Welt weiter stimmen.
- Das Skript, das die Karte schreibt, bekommt `zusatz.park()` nach dem Import. Ohne diese Zeile schreibt der nächste Lauf wieder an den alten
  Ort; `test/park/karten.test.mjs` meldet das („steht auch in js/quest/karten/index.js“) und nennt den Aufruf von `umzug.py`.
- Pfade, die ein Skript selbst nennt, ziehen mit um. Stand 28.12.2026 sind das auf den Branches der Kartengruppen: `tools/park/spiel.py`
  (pk-karte, pk-gaenge) macht eine Tür nur dann auf, wenn es `js/quest/karten/<ziel>.gen.js` gibt, sonst steht sie als Kulisse da; nach dem
  Umzug heißt der Pfad `js/park/karten/<ziel>.gen.js`, mit dem alten Pfad würden beim nächsten Lauf alle Türen zu Kulissen.
  `tools/park/innen_betrieb_bau.py` (pk-in-betrieb) und `tools/park/innen_hafen_bau.py` (pk-in-hafen) lesen Bilder aus `art/ibiza/in-<id>`;
  der neue Ordner ist `zusatz.PARK["bilder"].format(id=…)`.
- `python tools/make_sw.py`: `sw.js` zählt die Dateien unter `js/quest/karten/` einzeln auf.
- Git sieht den Umzug als Umbenennung; `umzug.py` ruft Git nicht auf.

## Was das Werkzeug nicht tut

- Es ändert keine Kennung, kein Türziel und kein `welt`-Feld. Ein Türziel `out:<x>,<y>` und eine Kennung wie `parkplatz` (statt `park-<ziel>`)
  bleiben stehen und fallen in `test/park/karten.test.mjs` auf.
- Es fasst `js/quest/ibiza.js`, `js/ibiza/orte.gen.js`, `sw.js` und die Skripte unter `tools/` nicht an.
