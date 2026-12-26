# Paket tauchen (Punkt 42): unter Wasser

Abtauchen überall, wo man schwimmt. Unten ist eine eigene, gebackene Karte `meer` mit denselben Feldern wie `out`: Wer bei 90/196 abtaucht, steht unten bei 90/196
und taucht dort wieder auf, wo er hingeschwommen ist. Wer unten ist, den sieht oben keiner. Die Luft reicht nicht ewig.

## Dateien

| Datei | Inhalt |
|---|---|
| `tools/ibiza/meer.py` | baut die Karte: liest Ufer, Beckenränder, Seegras und die Boote aus der gebackenen Hotelkarte (`art/ibiza/base-0-*`) und dem Feldraster, malt Grund, Becken, Grotte, backt nach `art/ibiza/in-meer/`, schreibt Karte, Orte und `lage.gen.js` |
| `js/quest/karten/meer.gen.js`, `js/ibiza/orte/meer.gen.js` | Karte (224 × 248 Felder) und neun Orte, erzeugt |
| `js/ibiza/tauchen/lage.gen.js` | wo was liegt (Felder), erzeugt; die Stellen der Punkte sind schon auf begehbare Felder gelegt (`LAGE.p`) |
| `js/ibiza/tauchen/tauchen.js` | Kern: `ab`, `auf`, Luft (`atme`, `sekunden`, `LUNGE`), Regeln (`darf`), Knöpfe, Größe, Zustände, Spielstand (`clean`) |
| `grund.js` | Meer und Grotte: Fundsache, Krake, Amphoren, Wrack, Anker, Netz, Schraube, Schmugglerkiste, Treibgut, Glockenboje, Badeinsel, Reuse, Riff, Laterne, Lager, Stahltür |
| `becken.js` | Becken: Bar von unten, Ansauggitter, Fenster zum Pumpenraum, Beine, Trennleine, Golfwagen; oben das Wasserbecken am Il Palazzo |
| `zeug.js` | Ausrüstung und Fundsachen als Dinge, Pepes Verleih, Sammlung „Unter Wasser“ (28 Einträge), „Man hört“ |
| `bild.js` | Bildschicht auf `meer` und `out` |
| `art/ibiza-welt/tauchen/bilder.py` | neun PNG (nur Dinge): `python -B art/ibiza-welt/tauchen/bilder.py` |
| `test/ibiza-welt/tauchen-welt.test.mjs`, `tauchen-stub.test.mjs` | 15 Tests durch die Laufzeit, Pflichtprüfung |

Karte neu backen: `python tools/ibiza/meer.py schnell` (etwa eine Minute, 3 MB). Ohne `schnell` packt es dichter, brauchte hier aber über zehn Minuten und brach einmal ab.
Ausschnitt ansehen, ohne zu schreiben: `python tools/ibiza/meer.py bild 60 184 80 64 datei.png 0.25`.

## Ablauf

- **Abtauchen:** Wer schwimmt (`fahrt-schwimmen`), hat oben links neben „Aussteigen“ den Knopf „Abtauchen“. Geht im Meer und in den drei großen Becken (Palace, oval, White Island).
  Salzsee („wie ein Korken“), Kinderbecken, Spa-Becken und Zierbecken sind zu flach. Bei Sturm, Flut und vollem Pegel geht es nicht.
- **Luft:** je Rüther verschieden (`LUNGE`, Sekunden: Hildegard 55, Micha 48, Ramona 45, Christian 42, Viktor 24). Maske × 1,25; Schnorchel × 1,6, aber nur im Flachen (Becken, Badezone);
  hinter der Kante frisst die Strömung 40 %, außer mit Flossen; betrunken × 0,7. Über jedem Gesicht steht ein Balken. Bei 70 % japst einer (Sprechblase), bei 100 % taucht die Gruppe
  hustend auf: Zustand „Außer Atem“ für 20 Urlaubsminuten, so lange kein neuer Tauchgang. Unter Fels spült es einen in die Luftblase der Grotte.
- **Auftauchen:** Knopf „Auftauchen“, überall, wo Wasser über einem ist. Oben schwimmt man weiter. Aus der Tiefe (unter Zeile 223) kommt man vor der Kante hoch.
- **Unter Absperrungen durch:** Die Bojenleine der Badezone und die Bootsgasse beim Wassersport malt die Bildschicht oben auf `out` (Zeile 201,5), ebenso die Trennleine im Pool
  White Island (Zeile 144,5); unten hängen ihre Gewichte. Oben halten beide Leinen Schwimmer auf (`bild.js`, `halte`): hinaus aus der Badezone und hinüber in den goldenen Teil kommt
  nur, wer darunter durchtaucht; der Hinweis nennt den Knopf. Zurück geht es immer, Boote hält nichts auf, und wer versetzt wird oder jenseits auftaucht, bleibt dort. Oben holt
  der Retter des Pakets `fahrt` Schwimmer nach zehn Minuten zurück, unten zählt das nicht. Nachts gesperrte Becken: unten sieht es keiner.
- **Regeln:** Im Becken tauchen ist eine Tat (Schwere 4), die nur zählt, wenn einer vom Haus zusieht; dann steht nach dem Auftauchen im selben Becken der Bademeister da und hat mitgezählt.
  Nachts (21 bis 6 Uhr) im Meer ist es eine Tat (Schwere 5), und ohne Lampe sieht und findet man unten nichts.
- **Jagd:** Abtauchen hängt die Verfolger ab (`jagd: false`). Wer innerhalb von sechs Urlaubsminuten näher als zwölf Felder wieder hochkommt, hat einen wieder am Hals.
- **Grotte** (Ort `meer.grotte`, im Fels östlich des Strands): vom Meer bei 214/195 durch einen gefluteten Gang, innen Luft (kein Knopf, die Luft kommt zurück), Laterne, Kisten der
  Schmuggler, am Ende des Gangs eine Stahltür.

## Kennungen für andere Pakete

- Karte `meer`; Orte `meer.badezone`, `meer.draussen`, `meer.tiefe`, `meer.wrack`, `meer.grotte` (die Luftblase, Stelle `treff`), `meer.palace`, `meer.ovalada`, `meer.insel`.
- **Tunnel:** `versetze: { ort: 'meer.grotte' }` stellt die Gruppe ins Trockene der Grotte. Der Punkt `tauchen-gang` (Stahltür, 209/167) führt in den ersten Ort der Karte `tunnel`, dessen
  Kennung „grotte“ enthält (heute `tunnel.grotte`, Ankunft 128/104), sonst in den Ort `tunnel`; gibt es die Karte nicht, über einen Kriechgang an den Strand (`out` 209/171). Die Tür
  geht nur von der Grotte aus auf (kein Rad auf der anderen Seite, der Text sagt es); zurück führt der Punkt `tunnel-grotte` des Pakets `tunnel` (Spalt mit Gitter).
- Knöpfe `tauchen-ab`, `tauchen-auf` (`__welt.knopf('<id>')`). Aus eigenem Code: `import { ab, auf, unten } from './tauchen/tauchen.js'`.
- Dinge: `tauchen-maske` (Augen), `tauchen-schnorchel`, `tauchen-flossen` (Füße), `tauchen-lampe`; Fundsachen `tauchen-ring`, `tauchen-muenze`, `tauchen-amphore`, `tauchen-ware`
  (alle `diebesgut` mit `hehler`), `tauchen-brille` (`sonnenbrille`), `tauchen-karte`, `tauchen-kappe` (Kopf), `tauchen-koffer`.
- Zustände `tauchen-unten` (als Bedingung: `{ zustand: 'tauchen-unten' }`), `tauchen-flott`, `tauchen-fertig`, `tauchen-gebrannt`. Größe `tauchen-atemnot` (0 = volle Luft, je Rüther).
- Ereignisse (nur ausgelöst): `tauchen-treibt` (Boot ohne Anker treibt an den Strand, 240 Minuten), `tauchen-truebe` (Pumpe steht, `leert: 'pool-ovalada'`, 300 Minuten).
- Sammlung `tauchen-unten`, Einträge `tauchen-s-<name>`. Zähler `tauchen-ab`, `-auf`, `-gehustet`, `-funde`, `-anker`, `-versteckt`, `-treibgut`, `-befreit`, `-qualle`, `-leine`, `-gang`, `-wrack`.
- Verbindungen: Zimmerkarte am Grund ist `einbruch-fremdkarte`, wenn es das Ding gibt, sonst `tauchen-karte`. Die Kiste liegt am Morgen nach `nachts-schmuggel` (mi, fr, mo) unter der
  Stelle des Boots und merkt sich bei `nachts-schmuggler` (`kiste`, `lager`, `lampe`). Treibgut nach `chaos-sturm` oder bei `nachflut`. Der Golfwagen des Pakets `fahrt`
  (`fahrt-wagen-<becken>`) ist von unten zu sehen. Die Glockenkette zählt `strand-boje`, ohne dass es den Ruf kostet. Qualle: Zustand `strand-verbrannt`.
- Beute verstecken: Netz unter dem Boot in der Mitte (`tauchen-netz`, 148/217). Alles mit `diebesgut` wandert aus der Tasche nach `pakete.tauchen.netz` (höchstens 24 Sorten) und
  kommt dort wieder heraus. Ein Verhör findet es nicht.

## Neu im Rahmen (drei Blöcke `ibiza:tauchen`)

`knoepfe: [{ id, name, wenn, wirkung }]` am Paket: ein Knopf im Kopf der Welt neben „Aussteigen“, solange `wenn` gilt. `kern.js` meldet an (`REG.knoepfe`), `welt.js` bietet
`knoepfe()` und `knopf(id)`, `ui.js` zeigt sie. Gibt `wirkung` als Funktion eine Funktion zurück, läuft die nach den Aufträgen, also nach dem Versetzen (so schwimmt man nach dem
Auftauchen weiter: `versetze` steigt zuerst aus allem aus). Dazu je eine Zeile in `js/ibiza/index.js` (`installiere(tauchen)` nach der Schleife, damit die Liste der ersten Runde und
ihr Test bleiben, wie sie sind) und in `js/ibiza/bild/index.js` (`SCHICHTEN.push`).

## Ausprobieren in der Konsole

```js
__welt.stelle({ zeit: '11:00', tag: 'di', wetter: 'schoen' }); __welt.versetze({ karte: 'out', at: [90, 190] })
__welt.tun({ wirkung: { steig: 'fahrt-schwimmen' } }); __welt.knopf('tauchen-ab')      // unten: __welt.karte === 'meer'
__welt.versetze({ karte: 'meer', at: [101, 238] })                                      // Wrack; Grotte: { ort: 'meer.grotte' }; Becken: [51, 101], [82, 122], [165, 141]
__welt.punkt('tauchen-wrack'); __welt.stelle({ gib: { 'tauchen-lampe': 1 } }); __welt.stelle({ zeit: '23:30' })
__welt.knopf('tauchen-auf'); __welt.stand.pakete.tauchen
```

## Erfunden

Alles unter Wasser außer der Lage von Ufer, Becken, Seegras und Booten: die Grotte mit Luftblase, Laterne, Kisten und Stahltür; das Wrack „Bernd II“; Amphoren und der Krake;
Steilkante und Tiefe (24 Zeilen, die es oben nicht gibt); Bojenleine und Bootsgasse (oben waren sie nicht gemalt); Liegenstapel am Riff, Reuse, Dosenfriedhof; Bar im Becken,
Ansauggitter mit Badekappe, Fenster zum Pumpenraum und der Mann mit dem Brötchen; Trennleine und „goldener“ Teil im Pool White Island; die Mosaike am Beckengrund; der
Bademeister mit der Tafel; alle Zahlen (Luft, Preise, Finderlohn) und Texte. Echt sind Becken, Strand und die Orte des Pakets `strand` auf dem Wasser, unter denen etwas liegt.

## Offen und ungeprüft

- Steg und Brücke über Wasser gibt es auf der Hotelkarte nicht (bei der Abnahme am 26.12. am Feldraster nachgezählt: im Meer liegt kein einziges begehbares Feld, die „Brücke“
  führt über die Straße, die schmalen Landzungen im Pool Palace sind Beckenrand): Darunter durchtauchen ist nicht gebaut, es gäbe nichts, worunter.
- Die Bootsgasse hält Schwimmer nicht auf (nur Bojenleine und Trennleine tun das). Nachts gesperrte Becken regelt oben kein Paket.
- Die Bilder der Karte sind seit der Abnahme dicht gepackt (verlustfrei, `method=6`, 1,3 statt 3,0 MB, Pixel gleich): die mit `schnell` gebackenen Stücke einzeln neu gepackt,
  `bake.v` nachgezogen. Wer die Karte neu backt, lässt `schnell` weg oder packt danach wieder dicht. Bildrate im Firefox ohne Bildschirm: unter Wasser 39 Bilder je Sekunde am Tag, 55 nachts, oben am Meer 51, im Garten 12 (ohne dieses Paket
  genauso). Am Handy nicht geprüft.
- Im Firefox angesehen: Abtauchen und Auftauchen über die Knöpfe, Badezone, Badeinsel, Wrack, Boot, Grotte, Pool Palace bei Tag und Nacht, Meer nachts ohne und mit Lampe. Nicht
  angesehen: ovaler Pool und Pool White Island von unten, Amphoren, Riff, die Gespräche außer „Unter der Badeinsel“ (die laufen in den Tests).
- Übergang in den Tunnel: bei der Abnahme im Firefox hin und zurück gelaufen (Stahltür → `tunnel.grotte` → Spalt → `meer.grotte`); beide Fälle (mit und ohne Karte `tunnel`) stehen im Test.
- Der Bademeister erscheint als Gespräch; ob dabei wirklich eine Figur herkommt (`komm: ['poolboy']`), hängt davon ab, wer am Becken steht.
- Nächtliches Dunkel ist in halben Feldern gerastert und sieht aus der Nähe grob aus.
