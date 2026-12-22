# Ibiza-Welt, Paket „gaeste“: Übergabe

Stand vor der Zusammenführung: `gaeste-fundbuero` und `gaeste-nur-rahmen.mjs` gibt es nicht mehr, siehe `docs/ibiza-welt.md`, „Zusammenführung“.

Punkte 2 (Engländer und übrige Gäste), 3 (Personal), 26 (Animation mit Stempelkarte). Stand 2026-12-22.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/gaeste/bau.js` | Baukasten `figur({ plan, vor, wahl, ueberall, warte, … })`: aus einem Plan mit `tut` und `sag` werden Tagesablauf (`tag`) und Gespräch (`rede`). `bei(von, ereignis, e)` = nur während des Ereignisses; ist es eine Animation und hat die Figur `warte`, geht sie 28 (Animateure 12) Urlaubsminuten vorher los |
| `englaender.js` | Engländer Palace (24) und White Island (14), sieben Junggesellen, Handtücher, Tischplatz, Liegen-Abmachung, `minute` (nehmen der Gruppe eine reservierte Liege weg) |
| `urlauber.js` | 12 Sorten weiterer Gäste in 41 Gruppen, Schlange `gaeste-checkin`, Nebenbei-Aktivitäten |
| `personal.js` | alle Rollen, Wachen `gaeste-tuchstreife` und `gaeste-tuersteher` |
| `programm.js` | Wochenplan als Daten (13 Animationen) und Auskünfte daraus (`heuteText`, `wann`, `laufend`, `gleich`) |
| `spiele.js` | Mitmachen: sechs Spiele in Runden, sechs Kurse, Bingo, Quiz |
| `animation.js` | Paco, Lola, Enzo, Mila, Kroko; Ereignisse mit Augenblicken, Stempelkarte, Chips, Gewinnregal, Tafeln, Kulisse, Klang, `on.minute` („Später“ und Eintragen) |
| `art/ibiza-welt/gaeste/gaeste.py` | zeichnet alle 49 PNGs (`python art/ibiza-welt/gaeste/gaeste.py`) |
| `test/ibiza-welt/gaeste-plan`, `-leute`, `-animation.test.mjs` | Tagesabläufe, Erreichbarkeit, Leistung · Folgen der Gespräche · Animation |

## Schnittstellen für andere Pakete

- Figuren und Tags wie in „Feste Kennungen“. Weitere Tags: `barkeeper`, `koch`, `page`, `gaertner`, `techniker`, `lieferant`, `rettung`, `dj`, `verkauf`, `fundbuero`, `hostess`, `spa`, `maskottchen`, `putzwagen`, `gast` samt Sorte.
- Gleiche Rollen teilen ihr Gedächtnis unter der Hauptkennung (`gaeste-kellner.tip`, `gaeste-englaender.bier`, …).
- Tagesmerker (`einmal`): `gaeste-security-blind` (Security bestochen, sieht heute nichts: für `wachen` von `entdecken` als `ausser` geeignet), `gaeste-tuch-heute`, `gaeste-verpfiffen`, `gaeste-ruhe`.
- `gaeste-security` läuft 07:30 bis 12:00, 15:00 bis 19:00 und ab 22:00 Runde (Personalgang und Höfe, vormittags auch das Dach), hat um 12:00 eine halbe Stunde Pause und steht sonst an der Personaltür. Putzkolonne je Flügel: vorn ab 07:45 im 22-Minuten-Takt nach hinten, die zweite ab 08:00 von hinten; abends 18:30 bis 19:40 im 8-Minuten-Takt.
- Das Teamhemd (`gaeste-teamshirt`, sechs Stempel) trägt das Merkmal `kittel`. Der Bingo-Bademantel trägt `weiss`.
- `liegen`: Räumt man ein Handtuch weg, liest dieses Paket `merk.liege` an `gaeste-englaender` und `gaeste-englaender-wi`. Reservierte Liegen (jede Aktivität der Form `platz` mit `platz: 'liege'` an `pool-palace` oder `pool-white-island`) können die Engländer wegnehmen: bei Sonne 10:00 bis 17:30, nur wenn die Gruppe nicht am Pool ist, je Minute 3 %, höchstens einmal am Tag, nie ab Ruf 6. Tests von `liegen` mit kleinem Würfel (`rng` unter 0.03) und einer Gruppe abseits des Pools treffen darauf.

## Änderungen außerhalb der eigenen Dateien (Notausgang)

1. `js/ibiza/figuren.js`, `gitter`: abgeschlossene Taschen unter 30 Feldern ohne Tür gelten als nicht begehbar. Figuren bekamen dort Plätze und liefen in gerader Linie durch Wände.
2. `js/ibiza/figuren.js`, `punktIn`: Treffen 16 Würfe kein begehbares Feld, wird unter allen begehbaren des Orts gewählt (Salinen). Beide Blöcke: Tests in `gaeste-plan.test.mjs`.
3. `test/ibiza-welt/figuren.test.mjs` und `probe.test.mjs`: je ein Block `nurRahmen()` (`test/ibiza-welt/gaeste-nur-rahmen.mjs`). Vier Tests des Rahmens setzten leere Pakete voraus (genaue Zahlen, freie Stühle) und schlugen mit jedem Inhalt fehl. Keine Prüfung ist geändert.

Die Liste „Notausgang-Blöcke“ in `rahmen.test.mjs` durchsucht weder `js/ibiza` noch `test`; dort ist deshalb nichts eingetragen.

## Ungeprüft und offen

- Bildrate im Spiel: Der Tab lief im Hintergrund, der Browser drosselt dort. Gemessen sind nur Rechnen und Zeichnen der Figuren.
- Musik und Geräusche der Animation hat niemand gehört (nur die gemeldeten Daten sind getestet).
- Verweise auf Ereignisse von `weltlauf`, `gastro`, `strand`, auf `gastro-la-sal` und `liegen-broetchen`: gegen Stubs gebaut. Ohne `gastro-la-sal` stehen die Leute auf der Terrasse herum statt in der Schlange. Die Pläne sind mit künstlich gesetzten Ereignissen geprüft.
- Im Gespräch haben nur Kroko, der Putzwagen und die Stellen ein Bild; Figuren aus `look` zeigt der Rahmen dort ohne.
- Das gebackene Bühnendach des Theaters liegt über den Figuren: Die Animateure stehen deshalb vor der Bühne.
- Reichen Stühle oder Spinde nicht, stehen Figuren im Raum (Personalraum gegen halb zwölf, Lobby bei Regen).
