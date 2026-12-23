# Ibiza-Welt, Paket „strand“: Übergabe

Punkte 15, 16, 17: Kinderclub und Theater, Kongresszentrum, Strand. Alles Daten über die Bausteine des Rahmens, keine Änderung an
gemeinsamem Code.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/strand/index.js`, `hilfe.js` | setzt die Teile zusammen (`fuege`), kleine Helfer (`jeTag`, `vorn`, `jetzt`) |
| `theater.js` | Punkt 15: Kinderclub (vier Bereiche, Tagesprogramm, Viktor abgeben und abholen), Minidisco, Einlass, sieben Shows, Zwischenrufe, hinter der Bühne, Erinnerung der Künstler |
| `shows.js` | die sieben Shows als Vorstellungen: je fünf Nummern (`NUMMERN`), Szenen draußen und in der Lobby, Einlass, Requisiten, Freiwillige Dave, Gary und Kev, Fotowand |
| `minidisco.js` | vier Tänze der Minidisco |
| `kongress.js` | Punkt 16: Seminar im Saal Es Vedrà (sechs Themen, zweimal täglich, sonntags Ruhe), Kevin, Buffet, vier weitere Säle, Saaldiener |
| `strand.js` | Punkt 17: sechs Verkäufer mit Handeln, Strandstreife, Michas Stand, Kundschaft, Nachschub, Standdienst |
| `wasser.js` | Punkt 17: Verleih mit Pfand und Zeit, Tretboot, Kajak, Luftmatratze, Kentern, Abschleppen, acht Orte auf dem Wasser, Schatz |
| `strandleben.js` | Punkt 17: Flagge, Schwimmen, Quallen, Retter, Volleyball, Sandburg, Muscheln, Treibgut, drei Strandclubs |
| `art/ibiza-welt/strand/` | 52 PNGs, alle aus `strand.py` (Pillow, keine echten Gesichter darin) |
| `test/ibiza-welt/strand-*.test.mjs` | `alles` (jeder Eintrag, jede Option in beiden Würfelausgängen, jeder Punkt), `theater`, `kongress`, `strand`; `strand-hilfe.mjs` = Helfer |

## Was andere Pakete wissen müssen

- **`familie-micha`:** Der Stand liegt immer neben ihm, solange er zwischen 15 und 17 Uhr auf einem Platz `handtuch` in
  `strand-palace` ist (`michaPlatz` sieht jede Urlaubsminute nach). Ist er in dieser Zeit woanders, liegt der Stand unbewacht an
  seinem Stammplatz (Pappschild, Kasse des Vertrauens). Gedächtnis bei ihm: `gekauft`, `geholfen`, `gedeckt`, `geklaut`,
  `verpfiffen`, `verloren`; Merker `strand-micha-sauer`.
- **`familie-moshe`:** Im Saal spricht er über den Punkt `strand-pult` (echtes Gesicht im Gespräch); steht er im Plan während
  `strand-seminar` auf der Bühne, ist er dort auch zu sehen. Gedächtnis: `geplatzt`, `gehoert`, `stoerer`, `kritisch`, `buehne`,
  `stufe`, `interessent`, `gekuendigt`, `gemogelt`, `geworben`, `abgeworben`, `flipchart`, `konkurrenz`. In der Lobby spricht er einen
  einmal am Tag darauf an (Wache `strand-moshe-lobby`).
- **`familie-hildegard`** `video`, **`familie-viktor`** `beschuldigt`: gesetzt, hier aber nirgends gelesen.
- **`gastro`:** Die Gastgeber der Strandclubs öffnen die erste Karte, deren `ort` `beachouse`, `nassau` oder `nassau-tanit` (oder ein
  Bereich davon) ist. Ohne solche Karte fehlt die Option „Die Karte, bitte.“
- **`entdecken`:** Fahrzeuge heißen `strand-tretboot`, `strand-kajak`, `strand-luftmatratze` (für Motive vom Wasser aus).
- Kleidung mit festen Tags: `strand-brille` (`sonnenbrille`), `strand-tuch` (`lange-hose`), `strand-zylinder` und `strand-federboa`
  (`schick`), `strand-muetze` (`sonnenschutz`).

## Eine Show bauen

`NUMMERN[show]` = Augenblicke des Ereignisses `strand-show` mit fester Minute (`ab`); `S(show, nummer, figur, rede)` = die Szene dazu. `T(draussen, drinnen)`
gibt dem Text eine Fassung für die Lobby (steht dort nur eine „Tausend“, macht `drinnen` von selbst zweihundert daraus). Was zählt: Reihe (`strand-reihe`),
wer dabei ist, Zustand, Ruf, Vorwissen aus Einlass und Nummern davor. Folgen: Künstler erkennen einen (`spaeter` in `theater.js`), Engländer singen
nach, Bilder in `strand-buehnenfotos` und an der Fotowand in der Lobby, Paco bucht einen fürs Vorprogramm, das Codewort der Hypnose wirkt Tage später.
Die Künstler stehen neben der ersten Reihe (`PODIUM`): Weiter links verdecken die Gesichter der Gruppe sie, weiter rechts das Zeltdach. Test: `strand-shows`.

## Fallen, die hier aufgefallen sind

- Freiwillige brauchen je eine eigene Schlange als Standplatz und gehen zehn Minuten vor ihrer Nummer los, sonst kommen sie zu spät auf die Bühne.

- In Effekten filtert `was` auch die Stelle: `{ ort, platz: 'buehne', art: 'steigt', was: 'stern' }` findet nichts und zeigt nichts.
  Mit `at` oder ohne `platz` geht es.
- Der Rahmen vergibt Plätze für alle Wochentage und jedes Wetter auf einmal. Wer nur freitags auftritt, bekommt auf einer Bühne mit
  drei Stellen keine mehr. Die Künstler stehen deshalb in einer Schlange, die nie bedient wird (`strand-podium` und Co.).
- Das Zeltdach des Theaters ist Deck-Ebene: Auf den drei `buehne`-Stellen ist niemand zu sehen. Aufgetreten wird davor.

## Außerhalb der eigenen Dateien

`test/ibiza-welt/figuren.test.mjs` und `probe.test.mjs`: je ein markierter Block, wortgleich aus dem Zweig des Pakets `gastro` übernommen
(deshalb `ibiza:gastro`). Diese Tests zählen Figuren und Sammlungen und meinen nur Grundpaket und Probe; mit Inhalt in irgendeinem Paket
schlugen vier fehl. Keine Prüfung ist geändert.

## Offen und ungeprüft

- Michas Stand mit Micha und Moshes Reaktion in der Lobby sind mit Stellvertreter-Figuren geprüft, nicht mit dem Paket `familie`.
- „Die Karte, bitte.“ ist nur mit einer Test-Karte geprüft.
- Töne und Geräuschkulisse hat niemand gehört; belegt ist, dass die richtigen Daten gemeldet werden.
- Keine eigenen Einträge in `entdecken-fotos`: `entdecken` ist hier ein Stub, die Sammlung fehlt beim Einhängen.
- Die Tagesbetten der Strandclubs haben im Ortsverzeichnis keine Stellen (`tagesbett` gibt es nur an Pools); die Gruppe liegt auf Liegen.
