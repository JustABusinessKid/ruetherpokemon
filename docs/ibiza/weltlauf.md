# Ibiza-Welt, Paket „weltlauf“: Übergabe

Punkte 29, 30, 31, 32: Tagesrhythmus, Themenabende, Zufallsereignisse, Regen, Flut und danach. Vollständig gebaut.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/weltlauf/index.js` | setzt die Teile zusammen, `clean`, Haken `minute`, `phase`, `tag`, Post am Morgen |
| `rhythmus.js` | Punkt 29: Größen, Tageszeit-Zustände, Kulissen je Ort und Phase, Ansagen, Stellen mit Uhrzeit, Nacht, Tagebuch |
| `themen.js` | Punkt 30: sieben Abende, Rico, Dresscode, Stände, Stationen, Deko |
| `feste.js` | Punkt 31: Reisebus, Shuttle (seit 26.12.2026 der Linienbus des Pakets `ausflug`: Die Tür `weltlauf-shuttle-tuer` trägt dessen Fahrergespräch `fahrer('hin')`, die Fahrt endet in Ibiza-Stadt; das Ereignis steht in `NICHT_IM_PROGRAMM`, „Heute“ nennt die Fahrt über „Man hört“ von `ausflug`), Junggesellenabschied, Hochzeit, Promi-Gerücht, Sternschnuppen. Offen: Das Taxi in `strasse.js` („In die Altstadt“) startet weiter den Balken `weltlauf-ausflug` (60 Minuten, Magnet, Moment „Altstadt gesehen“) und fährt nicht wirklich |
| `pannen.js` | Punkt 31: Stromausfall, Feueralarm, Poolsperrung, Wespen, Sandsturm, Magen, Streik, Fluglotsen |
| `flut.js` | Punkt 32: Regen, Flut, nach der Flut, Treibgut |
| `texte.js`, `hilfe.js` | Schlagzeilen und Rückblick; Helfer (`auftritt`, `gross`, `lief`, `geplant`, `jeTag`, `vereine`, Töne) |
| `art/ibiza-welt/weltlauf/` | `weltlauf.py` erzeugt alle Bilder; große Dinge (Bus, Löschzug, Bogen, Lachen) zusätzlich als Kacheln `<name>-<zeile><spalte>` |
| `test/ibiza-welt/weltlauf-*.test.mjs` | `rhythmus`, `themen`, `ereignisse`, `flut`, `alles`; `weltlauf-hilfe.mjs` = Handgriffe |

Umfang: 49 Figuren-Einträge (232 Figuren), 492 Punkte (92 antippbar), 32 Zustände, 3 Größen, 20 Aktivitäten, 13 Karten mit 43 Posten, 23 Dinge, 35 Urlaubsmomente.

## Themen-Kennungen (`thema: '…'`, täglich 18:30 bis 00:30)

| Tag | Kennung | Name | passend angezogen | Station |
|---|---|---|---|---|
| mo | `weltlauf-weiss` | Weiße Nacht | `weiss` | Fotowand |
| di | `weltlauf-spanisch` | Spanischer Abend | `weltlauf-spanisch`, `schick` | Flamenco |
| mi | `weltlauf-piraten` | Piratenabend | `weltlauf-pirat` | Schatzkarte, Schatz |
| do | `weltlauf-gala` | Galadinner | `schick` | Trinkspruch |
| fr | `weltlauf-neunziger` | Neunziger-Party | `sonnenbrille` | Karaoke |
| sa | `weltlauf-schlager` | Schlagernacht | `weltlauf-schlager` | Polonaise zum Pool |
| so | `weltlauf-karibik` | Karibische Nacht | `weltlauf-karibik`, `badesachen` | Limbo |

Zustand `weltlauf-passend` (jeden Abend) bzw. `weltlauf-unpassend` (nur Weiß und Gala, am Theater). Bei Regen und Flut findet der Abend in der
Salinas-Halle statt (Stand und Station mit Endung `-innen`).

## Ereignis-Kennungen (`ereignis: '…'`)

| Kennung | wann | Dauer (Urlaubsminuten) |
|---|---|---|
| `weltlauf-reisebus` | do, so 10:15 | 75 |
| `weltlauf-jga` (Augenblick `weltlauf-jga-aufgabe`, 4 ×) | fr 17:00 | 390 |
| `weltlauf-hochzeit`, `weltlauf-jawort`, `weltlauf-brautstrauss` | sa 17:00, 17:45, 18:45 | 165, 8, 12 |
| `weltlauf-stromausfall` | 16 %, 18:45 bis 22:15 | 45 |
| `weltlauf-feueralarm` | 14 %, 10:00 bis 19:00 | 35 |
| `weltlauf-poolsperrung` | 14 %, 10:45 bis 15:30, trocken | 110 |
| `weltlauf-wespen` | 18 %, 12:30 bis 18:00, schönes Wetter | 80 |
| `weltlauf-sandsturm` | 8 %, 13:00 bis 18:00, schönes Wetter | 45 |
| `weltlauf-promi` | 13 %, 11:00 bis 17:30 | 150 |
| `weltlauf-sternschnuppen` (Augenblick `weltlauf-schnuppe`, 5 bis 8 ×) | 18 %, 22:00, trocken | 110 |
| `weltlauf-magen` | 10 %, 08:15 | 560 |
| `weltlauf-streik` | 10 %, 10:30 | 450 |
| `weltlauf-fluglotsen` | 10 %, 08:30 | 720 |
| `weltlauf-shuttle`, `weltlauf-liegenstapeln`, `weltlauf-nachtruhe` | täglich 09:00 und 17:05, 18:15, 23:00 | 25, 50, 90 |

Bus, Abschied und Hochzeit hängen am Wochentag, damit Tagesabläufe den Tag danach kennen (`tag: 'so'`): Bedingungen der Welt haben kein „gestern“.

## Was andere Pakete benutzen können

- **Größen:** `weltlauf-stimmung` (bleibt über Nacht), `weltlauf-heimweh`, `weltlauf-trubel`.
- **Zustände:** Tageszeit (`weltlauf-morgenfrische`, `-mittagshitze`, `-siesta`, `-goldene-stunde`, `-abendkuehle`, `-nachtstille`), Urlaub
  (`-anreise`, `-angekommen`, `-letzter-tag`, `-urlaubsmodus`, `-reizueberflutet`, `-hat-heimweh`), Ereignisse (`-dunkel`, `-hochzeitsgast`,
  `-beruehmt`, `-jga-dabei`, `-desinfiziert`, `-grummeln`, `-gestochen`, `-sandig`), Wasser (`-rutschig`, `-lagerkoller`, `-regengemuetlich`).
- **Merker:** `weltlauf-tag` = Urlaubstag 1 bis 7. `weltlauf-h-<name>` = heute geschehen, am nächsten Tag automatisch `weltlauf-g-<name>`
  (`gast`, `cousin`, `jga`, `strom`, `minibar`, `alarm`, `torte`, `pool`, `wespen`, `soli`, `streikbrecher`, `lotsen`, `limbo`, `koffer`, `aufgeraeumt` …).
- **Zähler:** `weltlauf-geholfen`, `weltlauf-aufraeumen`, `weltlauf-themenspass`, `weltlauf-zurueck`.
- **Ding** `weltlauf-gutschein` als Währung (`kostet`). **Sammlungen** `weltlauf-momente`, `weltlauf-spezial` nehmen fremde Einträge.
- Neue Tags an Figuren: `weltlauf-ordner` (Sven), `weltlauf-feuerwehr`.
- `familie-micha` bekommt `merk.verpetzt`, wenn man ihn beim Feueralarm anschwärzt.

Benutzt von anderen: Ereignisse `gastro-spiel`, `strand-show`; Dinge `gastro-teller`, `liegen-broetchen`; Sammlung `entdecken-fund` (fünf Einträge
`weltlauf-fund-…`, eingehängt nur, wenn es sie gibt); Kleidungs-Tags `weiss`, `schick`, `sonnenbrille`, `sonnenschutz`, `badesachen`, `kittel`; alle vier
Ruf-Kreise; Figuren-Tags `personal`, `kellner`, `security`, `animateur`, `putzkolonne`, `poolboy`, `tier`.

## Zugänge, die das Paket ändert

- Feueralarm: von draußen in kein Haus außer Personalbereich; drinnen keine Bedienung, alle Türen nach draußen offen.
- Stromausfall: `spa`, `gym` zu. Magen: `la-sal`, `sa-prunera` nur mit `weltlauf-desinfiziert`. Poolsperrung: Aktivitäten am `pool-palace`.
- Streik: Aktivitäten am `the-stage`. `first-wine`: nicht mit Hasenohren, bei Promi-Gerücht nur mit Gold, berühmt oder eingeweiht.
- Flut und danach: `spa` zu, `kinderpool-palace` und `spielplatz` abgesperrt (`dicht`), `gym` nur bei Flut zu.

Alarm, Sandsturm, Streik, Stromausfall und Poolsperrung nennen in `sperrt`, was ihretwegen ausfällt (Baustein 8 in `docs/ibiza-welt.md`), die Hochzeit bei Regen den
Tanzkurs in der Lobby. `ausfall.js` lässt es die Leute sagen und klebt rote Zettel neben die Tafeln. Der Sandburgen-Wettbewerb (`strand`) ist freitags.

## Änderungen außerhalb des Pakets (Notausgang, alle in der Liste von `rahmen.test.mjs`)

| Datei | Block | Grund | Test |
|---|---|---|---|
| `js/ibiza/kern.js` | `klang`-Einträge mit `vor: true` stehen vorn | Ereignis und Themenabend müssen die Grundkulisse übertönen, egal welches Paket früher eingehängt wurde | `weltlauf-alles` |
| `js/ibiza/ui.js` | Test-Knopf ohne Grenze von 40 Ereignissen | jedes seltene Ereignis muss anspringbar sein | `weltlauf-alles` (Quelltext) |
| `test/ibiza-welt/probe/paket.js` | das Probe-Paket leert in Node die Registry bis auf das Grundpaket | es belegt denselben Montag wie `weltlauf-weiss` (`installPaket` warf), und die Rahmen-Tests zählen Ereignisse exakt. Keine Prüfung geändert; trifft jedes fertige Paket | die vier Rahmen-Tests |
| `test/ibiza-welt/rahmen.test.mjs` | Liste der Blöcke, dazu die Ordner `js/ibiza` und `probe` | die Liste sah dort nicht nach | selbst |

## Regeln, die beim Weiterbauen helfen

- Plätze (`platz`) vergibt der Rahmen für den ganzen Tag, auch an Tagen ohne das Ereignis. Auftritte nennen deshalb nur dann einen Platz, wenn sie ihn brauchen.
- Punkte und ihre Zeichen liegen unter der Deck-Ebene: unter Schirmen und Kronen sieht man sie nicht.
- Feste Formationen (Spalier, Sammelplatz, Sandsackkette) sind Schlangen, die erst um 00:20 bedient werden.
- Bereiche mit `dicht`, die mitten am Tag zugehen, brauchen ein `versetze` für alle, die gerade darin stehen (`wetterlage` in `flut.js`).

## Ungeprüft

- Ton und Kulisse hat niemand gehört (nur die Daten sind geprüft).
- Verweise auf Inhalte der anderen Pakete greifen erst nach dem Zusammenführen (`pruefeNaehte`).
- Das echte Wetter nach Plan wurde nicht abgewartet, nur das gestellte.
