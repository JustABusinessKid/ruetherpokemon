# Ibiza-Welt, Paket „liegen“: Übergabe

Punkte 25 (Liegen-Krieg, auch zwischen den beiden Spielern), 27 (Trinkgeld und Ruf), 28 (Hildegard hamstert). Alles drei gebaut und getestet.

| Datei | Inhalt |
|---|---|
| `js/ibiza/liegen/index.js` | setzt die Teile zusammen, `clean`, `on` |
| `js/ibiza/liegen/liegen.js` | Punkt 25: Plätze, Gespräch an der Liege, Liegen, Hausordnung, Rache, Handtuchausgabe, Liegenservice |
| `js/ibiza/liegen/online.js` | Online-Art `ibiza-liege` (rein, ohne DOM) |
| `js/ibiza/liegen/schirm.js` | der Sonnenschirm an der eigenen Liege: auf, zu, zu sich drehen, dem Nachbarn geben, einen bringen lassen |
| `js/ibiza/liegen/ruf.js` | Punkt 27: Trinkgeld, Stufen, Abteilungen, Funk, Brett, Kasse, Bändchen-Kontrolle |
| `js/ibiza/liegen/hamstern.js` | Punkt 28: Aufträge, Buffet, Schmuggeln, Ausreden, Lager |
| `js/ibiza/liegen/hilfe.js` | gemeinsame Helfer |
| `art/ibiza-welt/liegen/liegen.py` | 28 Bilder (`python -B art/ibiza-welt/liegen/liegen.py`) |
| `test/ibiza-welt/liegen-{krieg,online,ruf,hamstern}.test.mjs` | Tests mit eigenen Testfiguren |

## So zahlen andere Pakete in den Ruf ein

| Weg | Wirkung |
|---|---|
| Wirkung `ruf: { personal: ±n }` | sofort, im ganzen Haus. Für Taten, die alle sehen |
| Wirkung `zaehle: 'daneben'` | −1, spricht sich herum (höchstens 8 je Urlaubstag). Für Danebenbenehmen aller Art |
| Wirkung `zaehle: 'nett'` | +1, spricht sich herum (höchstens 8). Für Anpacken, Entschuldigen, Zurückbringen |
| Zähler `erwischt` (zählt der Rahmen bei jeder Wache) | −1, spricht sich herum (höchstens 5) |
| Zähler `trinkgeld` (zählt der Rahmen an jeder Karte mit `ruf`; eigene Trinkgeld-Optionen setzen ihn selbst) | +0,5 Funk (höchstens 6), +1 bei der Abteilung, die gerade in der Nähe ist, `merk.tg` an dieser Figur |
| Wirkung `flag: { 'liegen-abt-<tag>': '±n' }` | Ansehen nur bei dieser Abteilung: `kellner`, `poolboy`, `putzkolonne`, `rezeption`, `security`, `animateur` |
| Wirkung `flag: { 'liegen-funk': '±n' }` | Gerücht ohne Zähler: jede Urlaubsstunde kommt ein Teil im Ruf an, über Nacht der Rest |
| `ruf: { englaender, kraemer, familie }` | eigene Kreise. `englaender` ≤ −4: Sie nehmen unbewachte Liegen der ersten Reihe |

Nicht doppelt buchen: Wer `ruf` setzt und dieselbe Tat mit `daneben` zählt, bekommt beides. Von selbst zählen „voll“ in Lobby, Restaurant oder am Pool
und tropfnass durch die Lobby.

**Abfragen:** Zustände `liegen-ruf-verrufen` (≤ −15), `-unbeliebt` (≤ −5), `-gern` (≥ 5), `-stamm` (≥ 15), `-liebling` (≥ 30), auch in `chance.zustand`.
Dazu `liegen-auge` (jemand sieht weg), `liegen-tipp` (Fundglück), `liegen-tisch` (auf der Liste), `liegen-durchgewinkt` (Ausrede hat geklappt).

| Stufe | Wartezeit | Sichtweite der Wachen | dazu |
|---|---|---|---|
| verrufen | ×1,6 | ×1,4 | „alles reserviert“ in La Doña/Il Palazzo, Portofino, First & Wine; Bändchen-Kontrolle; oft warm serviert; Handtuch nach 45 min weg; Pfand |
| nicht gern gesehen | ×1,25 | ×1,15 | Bändchen-Kontrolle, Schilder „Reserviert“ auf der ersten Reihe, manchmal warm; 60 min; Waschlappen statt Tier |
| wie jeder andere | ×1 | ×1 | 90 min |
| gern gesehen | ×0,9 | ×0,9 | Tipps, manchmal aufs Haus, zweites Handtuch; 120 min |
| Stammgast | ×0,75 | ×0,75 | Gefallen, Bettkarte, erste Reihe vom Poolboy, Elefant; 150 min |
| Liebling des Hauses | ×0,6 | ×0,55 | Brief vom Direktor, öfter aufs Haus, Fundglück; 210 min |

(Die Wartezeit fällt zusätzlich mit dem Ruf selbst, `warteMs` im Rahmen.)

## Krämers Klammer, Wind, alte Stände

- `familie-klammer` macht ein Handtuch auf der eigenen Liege fest (Option im Gespräch, `pakete.liegen.kl` = Liste der Liegen). Geklammertes nehmen die
  Engländer nicht weg (`liegen-geschnappt`) und werfen es nicht ins Becken (`liegen-rache`); der Poolboy räumt nach Hausordnung trotzdem ab. Ist die Liege
  weg, steckt die Klammer wieder in der Tasche.
- Wind und Sturm nehmen kein Handtuch und keinen Schirm mit. Bei Sturm sind alle Schirme zu, auch der eigene, danach stehen sie wieder.
- Stände bis zum 28.12.2026: `wi` (Handtücher im Wind) wird beim Laden zu `kl` und `tw`. `tw` = so viele eigene Handtücher hatte der Wind noch, sie sind nach
  der ersten Urlaubsminute wieder in der Tasche, was nicht hineinpasst, liegt an der Handtuchausgabe. Ein weggeflogener Schirm (`fort`) fällt heraus und steht wieder da.

## Was andere Pakete wissen müssen

- **familie:** Hildegards Gedächtnis (`merk familie-hildegard`): `broetchen`, `lieferung`, `erwischt`, `verpasst`, `verwarnt`, `stufe`, `vorgeschoben`.
  Merker `liegen-lager` = Teile im Schrank. An ihr hängt die Option „Was soll aufs Zimmer?“. An jeder Figur mit Tag `kraemer`, deren Handtuch
  verschwand: „Wegen der vier Liegen …“. Gedächtnis des Handtuch-Besitzers: `liege`, `getauscht`, `versteckt`, `gemeldet`, `gesehen`.
- **gaeste:** Handtücher mit `legt` auf `liege` in den Orten aus `PLAETZE` (liegen.js) reichen; alles andere kommt über die Tags. Hat ein Gespräch schon
  eine Option mit „rinkgeld“ im Text, kommt die allgemeine nicht dazu.
- **gastro:** Karten mit `art: 'bar'` an einem Ort draußen (bzw. in `nassau`, `nassau-tanit`, `beachouse`) erscheinen im Liegenservice; der Posten zählt für
  dieselbe Sammlung. Die Buffet-Stationen dieses Pakets stehen 0,45 Felder unter denen von gastro, damit beide antippbar bleiben.
- **zimmer:** Vorratsschrank bei (4 / 22,6) und Handtuch-Tier bei (1 / 22,9) im Zimmer 3102, abseits der dort geplanten Punkte.
- **weltlauf:** Bei `weltlauf-stromausfall` und `weltlauf-feueralarm` guckt niemand auf Brötchen (`liegen-abgelenkt`).
- Meldet ein anderes Paket für dieselben Stellen eine eigene Aktivität `platz` an, gilt deren Blatt; das Gespräch dieses Pakets tritt zurück.
- Die drei Sammlungen stehen erst im Album, wenn der erste Eintrag da ist.

## Notausgang (Blöcke `ibiza:liegen`, Tests in `liegen-ruf.test.mjs`, Liste in `rahmen.test.mjs`)

| Datei | was | warum |
|---|---|---|
| `kern.js` (Block 1), Registrierung in `installPaket`/`REG` | `anhang` (Optionen, Gespräche, `nah` an alle Figuren mit einem Tag) und `rufworte` | Trinkgeld „bei jedem Personal“, dessen Figuren gaeste gehören; Ruf als Wort |
| `kern.js` (Block 2), `aktTakt` | `blick` am Zustand, `blickVon` | Ruf ändert, wie weit Wächter sehen |
| `figuren.js` | `mitAnhang` beim Aufbau der Figuren | damit der Anhang überall gilt |
| `welt.js` | Sichtweite und Frist der Wachen mal `blick` | wie oben |
| `ui.js` | Ruf auf Karte und im Tagebuch als Wort | „nicht als nackte Zahl“ |

Außerhalb der markierten Blöcke geändert: in `kern.js` `REG` (zwei Felder), `installPaket` (zwei Zeilen) und die Wächter-Zeile in `aktTakt`; in
`welt.js` die zwei Formeln der Wachen; in `figuren.js` und `ui.js` je der Import, in `ui.js` die Ruf-Zeile im Tagebuch. Ohne diese Daten verhält sich der Rahmen wie vorher. `rahmen.test.mjs` sucht die Blöcke jetzt auch in `js/ibiza`.

## Ungeprüft und offen

- Zweiter Spieler: nur im Test (zwei Welten an einem Fach, echter Merge), nie gegen den echten Bus.
- Mit den echten Figuren und Karten der anderen Pakete ist nichts geprüft; im Browser standen Testfiguren.
- Draußen liegen manche Liegen im Ortsverzeichnis nur 0,4 Felder auseinander (Pool White Island): Dort überlappen die liegenden Figuren leicht.
- Liegen auf Parkplätzen, Terrassen, Sportplätzen und der Brücke (Kacheln des Grundbilds) und auf fremden Balkonen sind bewusst nicht reservierbar.
