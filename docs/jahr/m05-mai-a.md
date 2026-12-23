# Mai: Vatertag und Bollerwagen (m05-mai), Agent A: Missionen

Stand: alle sieben Missionen des Plans gebaut, je zwei Varianten, mit Karten-Prüfung und Bot-Durchlauf je Variante.
Tests: `node --test "test/jahr/m05-mai-a-*.test.mjs"` (24 Tests, alle grün).

## Annahmen über den Partner (Agent B)

- Variante `vatertag` (Tabelle „Feste Kennungen“): steht in der Kapitel-Belohnung k2 (epischer Rüther, zufällig) und in der
  Abschluss-Belohnung (legendärer Rüther nach Wahl). Fehlt sie, vergibt der Rahmen den Rüther ohne Variante (Test deckt beide Fälle).
- Kein Inventar (`give`) von A an B; die Tabelle nennt für m05 keins.
- Missions-Kennungen genau laut Tabelle: `m05-maibaum`, `m05-kundgebung`, `m05-muttertag`, `m05-rennen`, `m05-panne`, `m05-leergut`,
  `m05-herrentag`. Geschafft = `save.questLog[id].done` (`api.done(id)` / `c.done(id)`).
- Erfolg „Bollerwagen-Rennsieger“ (B): `c.done('m05-rennen')` ist nach jedem Erfolg gesetzt, im Event-Screen wie im Quest-Rennen
  der Lobby. Wer das Zwei-Spieler-Rennen gewonnen hat, steht nicht im Spielstand (der vorhandene Modus bucht nur den Bonus).
- Das Ereignis `quest { id, result, first, summary }` kommt für jede Mai-Mission, auch aus dem Quest-Rennen der Lobby
  (Bollerwagen-Tour: „jede Mission 3 km“).
- Keine weitere Kennung von B benutzt. Die Arena „Jobcenter Worringen“ und das System Bollerwagen-Tour kommen in den Missionen
  nicht vor.

## Was gebaut ist (Planpunkt → Datei, Kennung)

Event `m05-tour` „Bollerwagen & Maibaum“ in `js/jahr/m05-mai/missionen.js`, Fenster = Fenster des Monats (1.–31.5.2027).

| Plan | Kennung | Datei | Karte, Besetzung | Ziel und Mechanik | Varianten |
|---|---|---|---|---|---|
| 1 Maibaum klauen (1.5.) | `m05-maibaum` | `a/erster-mai.js` | Dorfplatz Worringen bei Nacht, 46×30, 1–3 Rüther | `bring`: Säge aus dem Schuppen → Baum absägen (4 s, Lärm 4) → Baum zum Bollerwagen (langsam 0,55, klappert). Maiwache schläft: Weck-Leiste (Kronkorken `k`, Sägen, Klappern), voll = gescheitert (`wake`). | `maiwache` (Streife, Tänzer, Viktor am Weg zum Schuppen), `plakate` (Stefan klebt Plakate, Hildegard sucht ihren Jungen) |
| 2 Stefans Mai-Kundgebung (1.5.) | `m05-kundgebung` | `a/erster-mai.js` | Straße vor der Kieser-Filiale, 64×28, 2–3 Rüther (ohne Ramona) | `reach`: alle ins Foyer. Takt 9 s/6 s: bei der Parole schaut die Menge weg, das Megafon (Zone r 4) hält fest. Drei Eingänge. | `kundgebung` (drei Blöcke Demonstranten), `abmarsch` (Demozug läuft die Straße ab) |
| 9 Die Bollerwagen-Panne | `m05-panne` | `a/bollerwagen.js` | Trödelmarkt an der Rheinwiese, 48×30, Micha | `do` (2): PS3 aus Trödelkiste (Suchen) → Werkbank (laut) → Achse; Controller von Ramonas Stand → Rad. Niemand wirft zurück, vier Kisten mit einer Falle. | `vatertag` (Händler, Hildegard, Ramona), `abbau` (Ordnungsamt nimmt ab, Dackel) |
| 7 Muttertagsfrühstück (9.5.) | `m05-muttertag` | `a/muttertag.js` | Hildegards Haus mit Garten, 40×26, fest Christian, Micha, Ramona, Viktor (`units: 4`) | `do` (7): PS3, Bitcoin-Zettel, M&Ms von 2019, Duschgel (ungeöffnet), Brötchen, Blumen an den Tisch, Kaffee. Dielen `k` und Weck-Leiste. Hildegards Reaktion = Erfolgstext. | `ausschlafen` (Hildegard schläft, Tante im Flur), `fruehaufsteherin` (Hildegard wach, nimmt ab: `confiscate`) |
| 8 Bollerwagen-Rennen (16.5.) | `m05-rennen` | `a/bollerwagen.js` | Rheindeich, 66×24, 1–3 Rüther (ohne Hildegard) | `do` (4): drei Stempelstellen und die Ziellinie; `vehicle` (Bollerwagen, Tempo 1,3); Wettläufer `m05-rennwagen` (im Ziel = `race`). Zu zweit im vorhandenen Quest-Rennen der Lobby (`race: { from, to }`, Notausgang). | `pfingstsonntag`, `gegenwind` |
| 10 Leergut | `m05-leergut` | `a/leergut.js` | Getränkemarkt, 44×28, Christian | `do` (4): drei Säcke zu 13 Dosen in den Automaten (klappern), Dose 40: rechte Klappe lehnt ab → Kasse 1. | `samstag`, `ladenschluss` (8 Minuten Zeit) |
| 11 Finale Herrentag (31.5.) | `m05-herrentag` | `a/herrentag.js` | Rheinufer bis Hildegards Terrasse, 72×40, fest Christian, Micha, Viktor | `do` (8): Bollerwagen in die Garage, Blumen in die Vase, 3× Hände waschen, 3 Stühle. Uhr bis sechs (Ofen-Uhr, 6 min), Anruf an der Telefonzelle +40 s. Megafon-Zone an einem Tor. Jeder wäscht seine eigenen Hände und sitzt auf seinem eigenen Stuhl. Niemand wirft zurück. | `dorfstrasse` (Megafon am Vordertor), `gewitter` (Sicht 0,75, Uhr 5 min, Megafon am Gartentor) |

Jede Mission: eine Ablenkung per `fuse`, zwei Fundstücke mit Spruch, mindestens ein Rüther mit echtem Gesicht als Hindernis,
mindestens zwei Wege.

- **Gegnertypen** (`a/kulisse.js`, `enemies`): `m05-junggeselle`, `m05-vorsitz`, `m05-demonstrant`, `m05-radler`, `m05-rennwagen`
  (Wettläufer), `m05-kassiererin`, `m05-marktleiter`, `m05-troedler`. Dazu vorhandene Typen mit Sprüchen je Mission (`mission.lines`).
- **Schauplätze** (`a/kulisse.js`, `themes`): `m05-dorf` (Kachelmaler: Bierzeltgarnitur, Kronkorken), `m05-rhein` (Trödeltisch),
  `m05-markt` (Kistenstapel), `m05-haus` (Rasen, Hecke, Beet in `layout.outdoor`). `themeBg`: `bg-dorfplatz.png`, `bg-rheinwiese.png`.
- **Grafik** `art/jahr/m05-mai/a/mai.py` (Pillow, nutzt `art/kraemer.py` als Baukasten): 7 Figuren, 21 Gegenstände, 2 Kulissen.
- **Event-Struktur**: Kapitel k1 „Tag der Arbeit“ (Maibaum, Kundgebung), k2 „Vatertag und Muttertag“ (Panne, Muttertag),
  k3 „Pfingsten“ (Rennen, Leergut), k4 „Herrentag“ (Finale).
- **Event-Fähigkeiten**: keine (der Plan nennt keine).
- Abgelehnt und nicht gebaut: Bollerwagen-Boss, Arena „Maibaum Worringen“.

## Eigene Entscheidungen (im Plan offen)

- Termine: Panne 6.5. (Vatertag), Leergut 22.5.
- Sats: 4.000 je Mission, 12.000 Finale, Wiederholung 10 %.
- Kapitel-Belohnungen: k1 2 Super-Münzen, k2 epischer Rüther (zufällig, Variante `vatertag`), k3 5.000 Sats.
  Abschluss: legendärer Rüther nach Wahl (Variante `vatertag`).
- Freischaltung: Rennen, Leergut, Herrentag brauchen `m05-panne` (`needs`, gesperrt sichtbar ab Termin).
- Besetzung: Panne = Micha und Leergut = Christian (Plan), Muttertag = alle vier außer Hildegard, Herrentag = Christian, Micha,
  Viktor, Kundgebung mindestens zwei.
- Rennen: drei Stempelstellen plus Ziellinie (Wertung des Quest-Rennens zählt Ziele, dann Erfolg, dann Zeit); der Wagen der
  Junggesellen als Wettläufer (Start nach 13 s bzw. 9 s, Tempo 1,4).
- Leergut: 3 × 13 Dosen = 39 im Automaten, Dose 40 an Kasse 1; Variante „Ladenschluss“ mit 8 Minuten.
- Herrentag: Uhr 6 Minuten (Gewitter 5), Anruf +40 s je Telefonzelle.
- Rüther als Hindernisse je Karte, Sprüche, Fundstücke, Namen der Varianten.
- Junggesellenverein, Kieser-Filiale, Getränkemarkt, Trödelmarkt: ausgedacht, ohne echte Namen.

## Notausgang-Blöcke

1. `js/lobby.js`, Zeilen 5–6 (zwei Importe), 63–69 (Block), 70, 102, 172 (je eine Zeile, markiert `jahr:m05-mai-a`).
   Grund: Plan Nummer 8 verlangt das Bollerwagen-Rennen „im vorhandenen Quest-Rennen-Modus, Adolf gegen BTC auf derselben Strecke“.
   Die Lobby kannte nur `MISSIONS` (Haunebu-Quests); kein Erweiterungspunkt führt dorthin (`hq` reicht nur in die Haunebu-Liste).
   Allgemein und datengesteuert: Event-Missionen mit `race: { from, to }` (Missionsdaten) stehen in diesem Zeitraum in der Liste
   des Quest-Rennens, nie im Koop, davor und danach nicht. Ohne solche Missionen verhält sich die Lobby wie vorher
   (`test/lobby.test.mjs` unverändert grün). Test: `test/jahr/m05-mai-a-termine.test.mjs` (letzter Test).
2. `js/app.js`, Zeilen 1612–1616 (Block) und 1617 (`const reward = jr ? jr.reward : questResult(…)`), in `endTogetherQuest`.
   Grund: Eine Monats-Mission im Quest-Rennen soll wie im Event-Screen buchen (einmalige Belohnung, Kapitel, Abschluss,
   Ereignis `quest`); sonst zahlt der erste Erfolg im Rennen nur die 10 % und die restlichen 90 % sind weg.
   `JAHR.finishMission` liefert für alle anderen Missionen `null`, dann läuft `questResult` wie bisher.
   Test der Buchung: derselbe Test (ruft `finishMission` mit der Zusammenfassung eines Rennens). Die Zeilen in `app.js` selbst
   laufen nur im Browser.

Keine Änderung an `test/jahr/hilfe.mjs`, `rahmen`, `index.html`, `sw.js`, `tools/*`, `docs/jahr-2027.md`. `sw.js` nicht erzeugt.

## Im Browser ansehen

Vorbereitung: `?debug=1&date=<Datum>&slot=7`, Debug-Menü „Alle Rüthers fangen“. Event-Screen über das Banner auf der Karte.

1. `date=2027-04-30T12:00`: kein Banner, kein Event.
2. `date=2027-05-01T12:00`: Event „Bollerwagen & Maibaum“, Kapitel „Tag der Arbeit“ mit zwei Karten.
   - „Maibaum klauen“ starten: Nacht, Laternen, Kronkorken-Kacheln, Bierzeltgarnituren; Säge im Schuppen rechts, Baum in der Mitte
     (Weck-Leiste oben), Baum zum Bollerwagen unten links. Alarmanlage am Auto unten rechts.
   - „Stefans Mai-Kundgebung“: Team-Wahl verlangt mindestens zwei, Ramona fehlt. Takt-Anzeige „Stefan ruft eine Parole“,
     Megafon-Zone vor dem Eingang rechts, Absperrgitter, drei Türen ins Foyer.
3. `date=2027-05-06T12:00`: „Die Bollerwagen-Panne“ (nur Micha). Trödelkisten, Werkstatt rechts.
4. `date=2027-05-09T09:00`: „Muttertagsfrühstück“: vier Rüther ohne Wahl, Garten links mit Rasen, Hecke, Beet (eigene Kachelmaler),
   Tisch im Wohnzimmer rechts unten, Ergebnistext mit Hildegards Reaktionen.
5. `date=2027-05-16T12:00`: „Bollerwagen-Rennen“ ist gesperrt, bis die Panne geschafft ist. Danach: Bollerwagen unter jedem Rüther,
   Wagen der Junggesellen startet links, drei Stempelstellen, Ziellinie rechts.
   Zu zweit: zwei Fenster (`slot=1`, `slot=2`), Profil → „Zusammen spielen“ → Quest-Rennen: „Bollerwagen-Rennen“ steht in der
   Missionsliste (vor dem 16.5. und ab 1.6. nicht), Gegner-Chip, Ergebnis mit Bonus; erster Erfolg bucht 4.000 und das Kapitel.
6. `date=2027-05-22T12:00`: „Leergut“ (nur Christian): Sack am Bollerwagen im Eingang, Automaten oben rechts, Kasse 1 unten.
7. `date=2027-05-31T12:00`: „Herrentag“: Uhr oben („Kurz nach fünf“ …), Telefonzellen, Megafon am Tor, Garage, Terrassentisch.
   Nach dem Erfolg: Abschluss-Belohnung „Rüther nach Wahl“.
8. `date=2027-06-01T12:00`: Event weg, Erspieltes bleibt.
9. Ergebnis-Screen: Kulisse `bg-dorfplatz` (Maibaum, Kundgebung) und `bg-rheinwiese` (Panne, Rennen, Herrentag); Leergut und
   Muttertag zeigen die Standard-Kulisse.

## Ungeprüft

- Nichts im Browser gesehen (Vorgabe: keine Browser-Werkzeuge): Aussehen der vier Schauplätze und Kachelmaler, Lesbarkeit der
  Sprites auf der Karte, Bollerwagen unter den Rüthern, Uhr-Beschriftung, Team-Wahl mit `min: 2` und mit vier festen Rüthern.
- Die zwei Stellen in `js/app.js` und die Missionsliste der Lobby im echten Ablauf mit zwei Geräten.
- Schwierigkeit von Hand: Die Zeiten stammen vom Bot (läuft stur, lässt sich erwischen): Maibaum 68–92 s, Kundgebung 29–40 s,
  Muttertag 145–199 s, Panne 95–304 s, Rennen 42–52 s (der Wagen der Junggesellen ist ohne Zutun nach 54–70 s im Ziel), Leergut 236–343 s, Herrentag 132–161 s.
- Das Finale ist nur am 31.5.2027 spielbar (Termin laut Plan, das Event endet mit dem Monat).
- Im Quest-Rennen der Lobby gilt `needs` nicht: Das Rennen ist dort ab dem 16.5. auch ohne geschaffte Panne wählbar.
- `test/jahr/rahmen.test.mjs` „Ordner …“ scheitert schon auf Commit 77440c2 an `docs/jahr/auftrag-monat.md` (nicht von A,
  nicht geändert).

## Umbau „verständlich ohne Vorwissen“

- Alle Missionen: `regie: lotse({…})` (`a/bau.js`). `dran(st, ziele, wer, darf)` rechnet den nächsten Handgriff aus dem Stand aus (needs/gives der
  Legende, wer trägt was, wer ist schon unterwegs), `lotse` macht daraus Schrittzeile („Name: was, wo“), Spur und Pfeil über `js/quest/schritte.js`.
  Wege und Spur machen einen Bogen um Kegel, knarzende Felder und Zonen. Abgenommene Sachen führen von selbst zurück zur Quelle.
- Briefing höchstens 220 + 190 Zeichen, alle Regeln als `tipps`, wenn man sie braucht. `ohneUhr` statt „Keine Eile“, wo etwas läuft.
- Gespräche dauern höchstens 3,5 s. Keine Verwarnungen, kein Zurückwerfen.
- Rennen: Leiste „Junggesellen: noch n m“ (`meter` ohne Zonen, Text aus `mit.leiste`).
- Leergut: weniger Figuren am Automaten (Endlosgespräch mit Hildegard in `ladenschluss`), Sack 0,9 statt 0,8.
- Test: `spieleNachAnzeige` je Mission, Variante und Besetzung mit Obergrenzen (`GRENZEN` in `m05-mai-a-durchlauf.test.mjs`).
- `test/anzeige.mjs`: `maxUnits: m.units || 3` (Stand vom Branch `kraemer-umbau`), sonst spielten in Missionen mit vier und fünf Rüthern nur drei.
