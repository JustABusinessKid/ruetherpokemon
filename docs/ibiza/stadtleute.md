# Paket `stadtleute`: wer in Ibiza-Stadt lebt und herumläuft

Runde vom 26.12.2026. Baut auf `st-plan` (Karte `stadt`, Orte `stadt.*`). Alles hier ist erfunden, soweit nicht anders gesagt: Namen, Sätze, Zahlen, Preise, Tageszeiten.
Echte Gesichter gibt es nur zur Laufzeit aus `sprites/<id>.png` (Maita, Moshe, die Rüthers); kein Bild einer echten Person liegt im Repo.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/stadtleute/index.js` | setzt die Teile zusammen, Sammlung „Stadtmenschen“ (34 Einträge), `gehoert` („Man hört“ in der Stadt), `clean`, `on.minute` |
| `hilfe.js` | Kennungen (`S`, `B`, `O`), Spielstand `k.s.pakete.stadtleute` (`beute`, `klau`, `hut`, `kari`), `figur()` (Baukasten von `gaeste/bau.js`, immer `nachts: true`; streicht aus jeder Runde Lokale und Bars, die in ihrer Zeit nicht durchgehend offen haben: `AUF`, `offenIn`, Ausnahme `liefert: true`) |
| `tag.js` | Ereignisse `stadtleute-siesta` (im Programm unter Sa Penya) und `stadtleute-kontrolle`, die Massen (Urlauber je Viertel, Abendgäste, Nachtschwärmer, Gedränge am Hafen, Leute aus der Stadt, Landgänger am Kreuzfahrttag), Frühschicht (Lieferanten, Kehrmaschine, Bäckerjunge), Katzen, Siesta-Schilder an den Ladentüren, Geräuschkulisse der Karte |
| `touristen.js` | Reisegruppe mit Kappen und Leiterin (zweimal), acht Paare mit Stadtplan, fünf Familien mit Kinderwagen, vier Kreuzfahrergruppen mit Aufkleber, fünf Paar Rucksackreisende, neun mit Selfie-Stab; Lunchpakete am Fährterminal |
| `einheimische.js` | die Herren von der Bank, Doña Catalina am Fenster (Punkt), Postbote Vicent, Kinder aus dem Viertel, Tante Pepita, Juanito mit dem Moped |
| `kuenstler.js`, `karikatur.js` | Maestro Benet (Karikatur aus dem Pixelgesicht, zur Laufzeit), silberne Statue, Paco mit der Gitarre, Trommler, Aisha (Zopf) |
| `huetchen.js` | der Mann mit den drei Bechern und vier Zuschauer (zwei gehören dazu, jeden Tag andere) |
| `dieb.js`, `gauner.js` | Taschendiebe (Logik und Figuren), der Mann mit den Rosen, die „Umfrage“ |
| `streife.js` | `stadtleute-streife` (zwei zu Fuß) und `stadtleute-streife-hafen`, fliegende Händler, Wache `stadtleute-ware-gesehen` |
| `ruethers.js` | Sprüche je Rüther und Ort, Eigenleben in der Stadt, `umwelt`, Bekannte auf Ausflug (Maita und Jörg, Stefan, Moshe: dieselben Figuren wie im Hotel, über `anhang` mit `tag`) |
| `art/ibiza-welt/stadtleute/bilder.py` | erzeugt die 20 PNGs (Dinge, Katze, Kinderwagen, Moped, Statue, Kehrmaschine, Fenster) |
| `test/ibiza-welt/stadtleute-*.test.mjs` | `stub` (Pflichtprüfung), `tag` (Tageskurve, Kreuzfahrttag, Siesta, Kontrolle, Öffnungszeiten), `leute`, `gauner`, `weg` (Rüthers, „Man hört“, Leistung, ganzer Weg); Helfer `stadtleute-hilfe.mjs` |

## Der Tag der Stadt

Gezählt im Test (`stadtleute-tag`, Figuren dieses Pakets auf der Karte): 07:30 23 · 11:30 339 · 15:00 66 · 18:45 374 · 21:45 683 · 02:00 112 · 04:15 14 (nur Katzen).
Am Kreuzfahrttag um 11:30: 719 statt 339. Angelegt sind 1.135 Figuren, höchstens 689 stehen gleichzeitig (22:00), am Kreuzfahrttag 719.

- **06:10 bis 09:40** Bäckerjunge, Kehrmaschine (wer im Weg steht, wird nass), sechs Lieferanten.
- **ab 09:10** Urlauber je Viertel (Marina, Hafen, Westen, Dalt Vila), Reisegruppen, Paare, Familien, Selfie-Stäbe.
- **14:00 bis 17:00** `stadtleute-siesta`: fast alle weg, an 18 Ladentüren ein Schild, Katzen liegen in den Gassen, Kinder spielen als Einzige. Der Spieler bekommt einen Satz und einen Albumeintrag, wenn er dabei in der Stadt ist (`still: true`: keine Durchsage im Hotel).
- **ab 17:20** kommen sie zurück, ab 18:10 Abendspaziergang der Einheimischen, ab 19:10 Abendgäste, ab 19:40 Gedränge um Obelisk, Anleger und Markt, ab 21:10 Nachtschwärmer in Sa Penya.
- **ab 23:40 bis 01:00** gehen die meisten; „die Letzten“ (`teil`) bleiben am Kai, am Markt und in Sa Penya bis 02:30 bzw. 03:30.
- **Kreuzfahrttag** (`ereignis: 'hafen-kreuzfahrt'`, Paket `hafen`: mittwochs und samstags 09:00 bis 17:00): 300 Landgänger und vier Gruppen zu 20 mit Aufkleber.
- **Öffnungszeiten.** Runden führen nur durch Lokale (`lokale`) und Bars (`nachtleben`), die in der ganzen Zeit des Planeintrags offen haben (in einer Gruppe um `versatz` länger); was zu hat, fällt aus der Runde. Vormittags steht darum keiner vor einer Bar, abends keiner vor der Saftbar. Wer ein Lokal nur einen Teil der Runde offen hat, teilt den Planeintrag (Muster: der Mann mit den Rosen, 19:30 und 23:30). Lieferanten und Bäckerjunge (`liefert: true`) bringen ihre Ware weiter, bevor geöffnet ist.

## Kennungen für andere

- Ereignisse: `stadtleute-siesta` (täglich 14:00, 180 Minuten), `stadtleute-kontrolle` (11:40, 18:40, 22:10, je 20 Minuten: die Streife am Kai West), dazu drei Ausflüge: `stadtleute-ausflug-kraemers` (Sa 10:30, 200 Minuten, Vara de Rey), `stadtleute-ausflug-stefan` (Fr 08:30, 120 Minuten, Portal de ses Taules: um 10:30 beginnt dort die Stadtführung), `stadtleute-ausflug-moshe` (So 18:00, 180 Minuten, Yachtsteg 1). Alle `still: true`, mit `ort` fürs Tagesprogramm.
- Figuren: `stadtleute-streife` (n 2, `security`, `polizei`, `stadt-streife`), `stadtleute-streife-hafen`. Gespräch mit `komm: ['polizei']` holt sie.
- Merkmale: `stadt-tourist`, `stadt-abend`, `stadt-kreuzfahrer`, `stadt-einheimisch`, `stadt-kuenstler`, `stadt-gauner`, `stadt-bekannte`, `stadt-katze` (dazu `tier`), `stadtleute-dieb`.
- **`stadt-fliegend`**: Wer das trägt, soll bei der Kontrolle verschwinden. Meine Händler, der Hütchenspieler und die Umfrage tun es über einen Planeintrag mit `wenn: { ereignis: 'stadtleute-kontrolle' }`, dessen `tut` das Wort „wartet“ enthält (dann bricht der Rahmen binnen 20 Sekunden auf statt binnen 60). Die Händler mit Decke des Pakets `laeden` rennen mit, wenn sie denselben Eintrag bekommen.
- Dinge: `stadtleute-karikatur`, `-rose`, `-faecher`, `-kappe`, `-ballon`, `-brille`, `-zopf` (alle `souvenir`), `-ware` (`diebesgut`, `hehler: 350`), `-futter`, `-aufkleber`, `-lunch`, `-reisefuehrer`.
- Zustände `stadtleute-ohrwurm`, `stadtleute-rosenduft`; Sammlung `stadtleute-leute`; Merker `stadtleute-kari-haengt`, `stadtleute-catalina` (Zahl der Besuche).
- Taschendiebstahl von außen auslösen: `import { stiehl } from './stadtleute/dieb.js'`, `stiehl(k, { p, r })` in einer Wirkung (nur wenn ein Dieb näher als `r` Felder steht, höchstens einmal am Tag).
- Bedingung „in der Stadt“: `raum: 'stadt'`.

## Was man tun kann und was bleibt

- **Reisegruppe:** Kappe abstauben, mitlaufen (Würfel, mit Kappe fast sicher; drei Orte stehen danach auf dem Plan), Viktor korrigiert die Jahreszahl (die Leiterin merkt es sich). **Paar:** Weg erklären; wer falsch zeigt, hört es von jedem Paar wieder, bis er ein Eis ausgibt. **Familie:** Kinderwagen tragen (Luftballon), Hildegard nimmt das Kind. **Kreuzfahrer:** Aufkleber abstauben, damit mittags am Fährterminal das Lunchpaket (das einzige Gratisessen der Stadt). **Rucksack:** Dosenbier gegen Tipp, beim zweiten der Reiseführer. **Selfie:** Foto machen, durchs Bild laufen.
- **Bank:** dazusetzen (20 Minuten, Erholung, verrät den Lockvogel), Viktor wird Stammgast. **Catalina:** zählt die Besuche, nennt die letzte Tat aus der Akte, verrät Lockvogel und Dieb. **Postbote:** Einschreiben zum Kathedralplatz (Aktivität `weg`, 280 Sats). **Kinder:** Ball, Brötchen; wer mit ihnen teilt, merkt jeden Diebstahl sofort (`stadtleute-kinder-wache`). **Pepita:** füttern helfen gibt Futter; gefütterte Katzen kommen her. **Juanito:** für 350 Sats hinten auf dem Moped zum Kathedralplatz (`versetze`); Viktor und Micha fahren umsonst.
- **Karikatur:** 600 Sats, 20 Minuten, je Rüther ein eigener Satz. `karikatur.js` verzerrt das Pixelgesicht (Stirn schmal, Kinn breit, Nase vorn, vier Töne und Tusche) und malt es in das Blatt des Gesprächs (`male(canvas)` an der Figur, Baustein von `fahndung`). Gespeichert wird nur, wer gezeichnet wurde. Das Ding lässt sich im Zimmer aufhängen (Punkt `stadtleute-kari-wand`, jede Nacht etwas Laune) oder Hildegard schenken.
- **Hütchenspiel:** Setzen verliert immer. Dreimal zusehen, die Bank, Catalina, ein gestellter Dieb oder Christian, Ramona, Micha zeigen den Lockvogel. Dann einmal am Tag mit ihm setzen (gewinnt), oder einen der beiden Komplizen nennen (Verlorenes zurück und 400 Sats), oder die Streife rufen. Wer den Falschen beschuldigt, hat es für heute verspielt.
- **Taschendieb:** nimmt bei Ablenkung (Hütchenspiel, Zeichner, Statue, Trommeln, Foto, Zopf, Umfrage) oder nach drei Minuten im Gedränge Sats oder ein loses Ding. Bemerkt wird es sofort (Hildegard meist, Kinder immer) oder nach zehn Minuten (Ramona: zwei). Dann rennt er dreimal weg (`nah` mit `flieht`), danach lässt er sich stellen: alles zurück, Christian nimmt 70 Prozent Zinsen, Viktor übergibt ihn der Streife. Am nächsten Morgen ist die Beute weg.
- **Rosen, Umfrage:** kommen über `wachen` mit `nebenbei` von selbst. **Händler:** Brille kaufen, kurz vor der Kontrolle warnen, während der Kontrolle die Ware halten; sieht die Streife das Bündel, steht eine Tat in der Akte (Fahndung).
- **Rüthers:** 25 Spruchregeln, je Rüther eine Gewohnheit in der Stadt (Viktor nimmt die nächste Bank und bleibt, Christian geht zu den Yachten, Hildegard füttert Tauben und feilscht, Micha repariert einen Stand, Ramona kauft einen Fächer). **Bekannte:** Solange ihr Ausflug läuft, stehen `familie-maita` und `familie-joerg` (samstags) an der Vara de Rey, `familie-stefan` (freitags) an der Rampe am Tor, `familie-moshe` (sonntags) am Yachtsteg 1; im Hotel fehlen sie so lange, das Tagesprogramm nennt den Ausflug. Im Gespräch stehen vorn zwei Optionen für die Stadt (Kaffee mit Krämers, mit Stefan die Rampe hoch, Moshes Prospekt); was man tut, steht in ihrem Gedächtnis (`stadt`), Maita und Moshe sprechen es im Hotel an.

## Ausprobieren in der Konsole

Adresse mit `?debug=1&slot=7`:

```js
__welt.stelle({ zeit: '21:50', tag: 'di' }); __welt.versetze({ ort: 'stadt.obelisk' })     // volle Stadt
__welt.stelle({ zeit: '15:00' }); __welt.versetze({ ort: 'stadt.sa-penya' })               // Siesta, Katzen, Fensterladen
__welt.stelle({ zeit: '18:30' }); __welt.sprich('stadtleute-zeichner')                     // Karikatur
__welt.stelle({ zeit: '11:20' }); __welt.sprich('stadtleute-huetchen'); __welt.sprich('stadtleute-bank#0'); __welt.punkt('stadtleute-catalina')
const D = await import('/js/ibiza/stadtleute/dieb.js'); __welt.tun({ wirkung: k => { D.stiehl(k, { p: 1, r: 99 }); } })   // bestohlen werden (so rufen es die Tests; im Firefox nicht ausprobiert)
__welt.stand.pakete.stadtleute                                                              // beute, hut, kari
```

Kreuzfahrttag: `__welt.stelle({ zeit: '11:30', tag: 'mi' })` (oder `'sa'`). Nicht `stelle({ ereignis: 'hafen-kreuzfahrt' })`: Das springt eine halbe Minute vor den Beginn, da ist das Schiff noch nicht da.

## Leistung

Firefox (Playwright, 412 × 780, Rohkarte), Rechenzeit der Bildrückrufe und Bildabstand in Millisekunden (Median, 95 %, 99,5 %):

| Lage | auf der Karte | im Bild | rechnet | Abstand |
|---|---|---|---|---|
| Markt am Hafen 21:50 | 690 | 23 | 10 / 37 / 67 | 16,7 / 40 / 67 |
| Obelisk 22:00 | 689 | 35 | 11 / 31 / 288 | 16,7 / 34 / 279 |
| Sa Penya 23:40 | 603 | 34 | 8 / 23 / 81 | 16,7 / 50 / 150 |
| Kreuzfahrttag, Obelisk 11:30 | 720 | 16 | 9 / 13 / 19 | 16,7 / 16,7 / 238 |
| Kreuzfahrttag, Portal de ses Taules 11:10 | 720 | 39 | 9 / 14 / 16 | 16,7 / 16,7 / 22 |

Im Mittel also 60 Bilder je Sekunde. Einzelne Hänger gibt es kurz nach einem Sprung (Wegsuche für viele Figuren auf einmal, Bildstücke laden); in einem von zwei Läufen dauerte ein
einzelnes Bild nach dem Sprung auf den Kreuzfahrttag 2,5 Sekunden, im zweiten Lauf nicht. In Node kostet es 0,24 ms je Bild, alle 2.317 Figuren der Welt zu stellen (bester von fünf Durchgängen; der erste, kalte Durchgang lag bei rund 6 ms).
Gemessen vor dem letzten Umbau (Bekannte auf Ausflug über `anhang`, Kontrolle nicht im Programm); an den Massen hat sich danach nichts geändert.

Abnahme am 26.12.2026 auf dem zusammengeführten Stand mit der fertigen Karte (Firefox, 412 × 780, alle Pakete; Median, 95 %, 99,5 %):

| Lage | auf der Karte | im Bild | rechnet | Abstand |
|---|---|---|---|---|
| Obelisk 22:00 | 798 | 39 | 11 / 15 / 18 | 16,7 / 16,7 / 33 |
| Hippiemarkt 22:00 | 798 | 25 | 10 / 16 / 34 | 16,7 / 16,7 / 33 |
| Sa Penya 22:00 | 798 | 21 | 10 / 15 / 21 | 16,7 / 16,7 / 33 |
| Kreuzfahrttag (Mi), Obelisk 11:30 | 839 | 19 | 10 / 16 / 107 | 16,7 / 24 / 186 |
| Kreuzfahrttag, Portal de ses Taules 11:10 | 827 | 56 | 10 / 13 / 15 | 16,7 / 16,7 / 16,7 |
| Kreuzfahrttag, Hippiemarkt 11:30 | 839 | 7 | 8 / 12 / 28 | 16,7 / 16,7 / 284 |
| zum Vergleich: Karte `out`, Pool Palace 14:00 | 304 | 20 | 13 / 16 / 20 | 16,7 / 16,7 / 16,7 |

Die volle Stadt rechnet je Bild weniger als der Pool; die einzelnen Hänger (bis 0,3 s) kommen direkt nach dem Sprung.

## Gemeinsame Dateien

- `js/ibiza/index.js`: zwei Zeilen (Import, `installiere(stadtleute)` nach der Schleife; die Liste `PAKETE` und ihr Test bleiben unverändert).
- `js/ibiza/wege.js` ist nicht geändert, aber `tag.js` trägt `stadtleute-kontrolle` beim Laden in die exportierte Menge `NICHT_IM_PROGRAMM` ein (sonst stünde dreimal täglich „Die Streife am Kai“ im Programm des Hotels).
- `js/ibiza/eigenleben.js` ist nicht geändert, aber `ruethers.js` hängt beim Laden je Rüther eine Gewohnheit in die exportierte Tabelle `GEWOHNHEITEN` (Kennungen `stadt-…`, nur Plätze auf der Karte `stadt`). `eigenleben.test.mjs` läuft damit.
- Anhang an fremde Figuren: `familie-hildegard` (Rose, Karikatur), `familie-ramona` (Rose); `familie-maita`, `familie-joerg`, `familie-stefan`, `familie-moshe` je ein Planeintrag, der während ihres Ausflugs dem eigenen Plan vorgeht (`anhang` mit `tag`, Baustein von `chaos`), dazu Optionen und `nah`. Die Wochentage sind so gewählt, dass die Tests von `familie`, `strand`, `missionen` und `zusammen` weiter laufen (mittwochs und dienstags brachen sie).

## Offen und ungeprüft

- Auf der fertigen Karte gesehen (Abnahme 26.12.2026, 07:00, 11:00, 15:00, 19:00, 22:00, 01:30 und Kreuzfahrttag): Niemand steht im Wasser, auf einem Dach oder in einer Mauer. Über zwei Tage im Zehn-Minuten-Raster gerechnet liegen außer den Bänken (Stelle `sitz`) und den Katzenmauern (`stadtkatze`) alle Standorte auf freien Feldern. Figuren ohne Platz stehen aber irgendwo im Rechteck ihres Orts: 1 bis 5 Prozent auf der Fahrbahn (Zeichen `_`, vor allem im Rechteck der Vara de Rey und um das Café), und am Obelisken auf den Stufen des Sockels (die Felder sind begehbar). Das entscheidet `punktIn` in `js/ibiza/figuren.js`, nicht dieses Paket.
- Doña Catalina ist ein Punkt, keine Figur. Auf der Karte steht ihr Zeichen an der Hauswand, das Fensterbild sieht man erst im Blatt.
- Bekannte auf Ausflug: Ihre erste Zeile im Gespräch ist in der Stadt dieselbe wie im Hotel (der Baustein `anhang` hängt Optionen an, keinen Einstieg); das Stadtgespräch beginnt mit der ersten Option. Jede Figur hat in der Stadt nur einen Ort. Wer samstags vormittags, freitags früh oder sonntags abends im Hotel etwas von ihnen will, findet sie nicht (das Programm sagt, warum).
- Das Fahrgast-Mitnehmen von Juanito und das Tragen mit Stefan versetzen die Gruppe; mit getrennten Trupps nicht geprüft.
- Durchsagen und Programm des Hotels laufen in der Stadt weiter (im Firefox gesehen); das liegt nicht in diesem Paket.
- Nicht am Handy geprüft. Die ganze Testsuite lief nicht: die eigenen fünf Dateien (28 Tests) und auf dem letzten Stand 24 fremde Dateien, die Figuren, Ereignisse, Programm oder Eigenleben berühren (`rahmen`, `kette`, `langlauf`, `zusammen`, `ausfall`, `bedienung`, `familie-plan`, `familie-geschichten`, `familie-stub`, `strand-kongress`, `strand-alles`, `weltlauf-alles`, `weltlauf-ereignisse`, `missionen-starts`, `uhr`, `eigenleben`, `figuren`, `zusatzkarten`, `stadt-karte`, `entdecken-tiere`, `ungefragt`, `fahndung-suche`, `zimmer-welt`); rund zwanzig weitere liefen auf einem Stand kurz davor.
- Im Firefox nicht angesehen: Bekannte auf Ausflug (Maita, Jörg, Stefan, Moshe in der Stadt), die Aktivitäten Brief, Anstarren, Trommeln, Zuhören. Bei der Abnahme im Firefox durchgespielt: Bank (dazusetzen), Karikatur, Statue, Hütchenspiel (setzen), Taschendieb (bestohlen, dreimal weggerannt, gestellt, Zinsen), Rosenmann (ruft von selbst), Kontrolle (Händler, Hütchenspieler und Umfrage verschwinden nach Sa Penya und werben dort nicht), Fahndung 60 neben der Streife (Jagd, Festnahme, Vernehmungszimmer im Hotel).
- Eigenleben: nur Viktors Bank ist durch die Laufzeit gespielt, die übrigen vier Gewohnheiten sind auf Plätze, Dinge und Satzlängen geprüft.
- Die Sätze von Stefan, Moshe, Maita und Jörg in der Stadt sind neu und sollten gegengelesen werden (Regeln zu echten Personen).
