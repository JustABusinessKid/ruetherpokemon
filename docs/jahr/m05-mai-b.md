# Mai: Vatertag und Bollerwagen (m05-mai), Agent B: Welt

## Annahmen über den Partner

- Missions-Kennungen aus der Tabelle „Feste Kennungen“: `m05-maibaum`, `m05-muttertag`, `m05-leergut`, `m05-rennen` (Erfolge fragen `c.done(...)`). Fehlt eine davon bei A, bleibt der Erfolg unerreichbar, nichts stürzt ab.
- „Bollerwagen-Rennsieger“ gilt als erreicht, wenn `m05-rennen` geschafft ist (Erfolg der Mission = Rennen gewonnen).
- Jede geschaffte Mission (Ereignis `quest` mit `result: 'success'`, auch Haunebu-Quests, auch Wiederholungen) zählt 3 km für die Tour.
- Die Variante `vatertag` ist angelegt; A darf sie in Belohnungen nennen.

## Was gebaut ist

| Planpunkt | Datei | Kennung |
|---|---|---|
| Arena „Jobcenter Worringen“ (ab 1.5., bleibt, ausgedachter Ort neben der Schanze, Charter-Ziel, Level als Aktenzeichen) | `js/jahr/m05-mai/welt.js` `arenas` | `m05-jobcenter` |
| Boss „Die Sachbearbeiterin“: Vermittlungsvorschlag (schnell), Termin um 8 Uhr (Betäubung), Leistungskürzung (nimmt Sats, Sieg gibt sie zurück: `refund: 0`), Bitte ziehen Sie eine Nummer (Heilung), Maßnahme (Gift 6 s) | `welt.js` `bosses`, `lines` | `m05-sachbearbeiterin` |
| Wut „Sanktion“: schneller (1,6 s statt 2,4 s), härter (19 statt 14), eigene Lade-Attacke „Sanktion“ (40), eigenes Bild | `welt.js` `bosses[...].rage` | |
| Sanktion: alle Ramona-Exemplare der Box gelten 3 Minuten als vermittelt (gesperrt: kein Team, kein Verkauf, kein Füttern), danach Meldung | `js/jahr/m05-mai/b/tour.js` `sanktion`, `sanktionVorbei`; Notausgang in `js/app.js` | Ereignis `rage` |
| Ramona: immun gegen den Vermittlungsvorschlag; „Feierabend!“ (einmal je Kampf): Boss 6 s weg, laufende Attacke verpufft, danach 15 s gebremst | `welt.js` `rules` | |
| Christian: „Bitcoin erklären“, 3 s Betäubung, einmal je Kampf | `welt.js` `rules` | |
| Die vier Sprüche aus dem Plan, dazu Auftritt, Wut, Niederlage | `welt.js` `lines` | |
| System Bollerwagen-Tour ab 6.5. bis 31.5.: echte GPS-Meter (`api.weg`, Flugmodus/Beamen/Charter zählen nicht), Stop 1 km, Fang 0,5 km, Mission 3 km; Stufen 5/10/20 km; Screen mit Christian und Micha (echte Gesichter) im Wagen; Einstieg im Event-Screen | `b/tour.js` `system`, `tourHtml`; `css/jahr/m05-mai-b.css` | Teilfenster `tour`, Abschnitt `tour` |
| Wochen-Rangliste der beiden Spieler | `b/tour.js` `rang`, `wochen`, `senden`; `welt.js` `online.kinds` | Online-Art `m05-tour` (Muster `jeWoche`), sync-Feld `tour` |
| Geburtstag Adolf am 29.5. als Daten: Szene, fünf Geschenke, Moshes Anzeige, doppelte Sats, „Gratulieren“ mit Geschenk aus der Box | `welt.js` `geburtstag` | |
| Variante „Vatertag“ (Strohhut und Bauchladen über dem echten Gesicht), 20 % der Spawns ab 6.5., Dex-Zeile | `welt.js` `skins`; CSS `.x-vatertag` | `vatertag` |
| Deko: Maibäume an den Arenen (ganzer Mai), Bollerwagen neben dem Spieler (ab 6.5., antippen öffnet die Tour), Bierzelt-Stops | `welt.js` `deco`, `onDeco`, `stops` | |
| Banner, Ticker, Sprüche je Tag; Spawns an Vatertag und Muttertag | `welt.js` `tage`, `banner`, `news`, `mix`, `spawn` | |
| Erfolge: „Maibaum geklaut“, „20 km Bollerwagen“, „Muttertag überlebt“, „Leergut-Profi“, „Bollerwagen-Rennsieger“, „Arbeitslos aus Überzeugung“ (Jobcenter gemeistert), dazu „Torte für Adolf“ | `welt.js` `achievements` | `m05-maibaum`, `m05-20km`, `m05-muttertag`, `m05-leergut`, `m05-rennsieger`, `m05-arbeitslos`, `m05-torte` |
| Beitrag zum Jahresrückblick | `welt.js` `wrapped` | Karte `m05-tour` |
| Grafik (Pillow, 14 Bilder): Boss, Boss in Wut, Kulisse, sechs Attacken, Variante, Bierzelt, Maibaum, Bollerwagen, Dose | `art/jahr/m05-mai/b/mai.py` | Aufruf `python -B art/jahr/m05-mai/b/mai.py` |

Nicht gebaut, weil abgelehnt: Arena „Maibaum Worringen“, Arena „Rheinufer Worringen“ mit dem Bollerwagen-Boss.

## Eigene Entscheidungen (im Plan offen)

- **Stufen der Tour:** 5 km = 5.000 Sats und 2 Super-Münzen; 10 km = ein epischer Vatertags-Rüther (zufällig); 20 km = ein legendärer Vatertags-Rüther nach Wahl und eine Feed-Meldung. Kilometer werden abgerundet angezeigt.
- **Senden:** Wochenstand mit einer Nachkommastelle, nur bei Änderung, höchstens alle 15 Minuten, eine neue Woche sofort. Wochen wie im Fundament (Montag, feste Zeit UTC+1): Woche 1 ist der 6.–9.5., der 31.5. ist eine eigene Woche.
- **Boss-Werte:** 700 BTC; Vermittlungsvorschlag 14 alle 2,4 s; Termin 8 und 2,5 s Betäubung; Leistungskürzung 12 und 10 % der Sats (höchstens 500, unter 50 nichts); Nummer heilt 50; Maßnahme 10 und 5 je Sekunde. Ein simuliertes schwaches Team gewinnt Level 5 ohne Ramona seltener als gegen Moshe, mit Ramona öfter.
- **„Feierabend!“:** Die Engine kennt keinen Wutbalken. „Kommt mit halbem Wutbalken zurück“ ist als Schwächung gebaut (`weaken`, Schaden × 0,75 für 15 s nach der Rückkehr).
- **„Christian im Team“:** Der Knopf „Bitcoin erklären“ hängt an Christian, solange er vorn steht (so arbeitet der Baustein `once`).
- **Sanktion:** 3 Minuten Sperre aller Ramona-Exemplare. Nach dem Kampf steht Ramona deshalb nicht mehr im Team und muss nach der Meldung wieder hineingesetzt werden.
- **Geburtstag:** Bitcoin-Zettel 29.050 Sats; M&Ms von 2019 = 2 Super-Münzen und ein Andenken; Deo = 1 Super-Münze und ein Andenken; eine Kerze (Alter unbekannt); zusätzliche Sätze von Micha, Ramona, Viktor und Hildegard in der Szene. Die Andenken liegen im Tour-Screen „im Bollerwagen“.
- **Variante:** eine Variante `vatertag` mit Strohhut und Bauchladen zusammen (die Tabelle nennt eine Kennung).
- **Spawns:** Vatertag Christian und Micha dreifach und doppelt so viele Spawns; Muttertag Hildegard dreifach.
- **Deko:** kein Maibaum am Keller (steht im selben Haus wie die Schanze); Bierzelt-Stops den ganzen Mai.
- **Erfolg „Torte für Adolf“:** für beide Spieler erreichbar (Geburtstag gefeiert oder gratuliert).
- **Ort des Jobcenters:** 25 m nördlich und 20 m westlich der Rütherschanze (51.0633670, 6.8719670).

## Notausgang

`js/app.js`, Zeilen 824–827, in `fightEvent(e)`:

```js
// >>> jahr:m05-mai-b  Warum: Monats-Systeme erfahren sonst nichts aus einem laufenden Kampf. Die Wut-Phase eines Arena-Bosses geht als
// Ereignis 'rage' an system.on.rage(e, api) (Mai: die „Sanktion“ der Sachbearbeiterin sperrt kurz die Ramona-Exemplare der Box).
if (e.type === 'rage' && fight?.arena) JAHR.emit('rage', { arena: fight.arena.id, name: e.name || '' });
// <<<
```

Grund: Der Plan verlangt, dass in der Wut alle Ramona-Exemplare der Box kurz als vermittelt zählen. Ein Monats-System erfährt über die vorhandenen Ereignisse nur einen Sieg (`arenaWin`), nichts aus einem laufenden oder verlorenen Kampf. Der Block ist allgemein (jede Arena, kein Monat im Code) und ändert kein vorhandenes Verhalten. Test: `test/jahr/m05-mai-b-tour.test.mjs`, „Sanktion“.

## Tests

- `test/jahr/m05-mai-b-welt.test.mjs` (Stub, `pruefeB`)
- `test/jahr/m05-mai-b-kampf.test.mjs`: 11 Tests (Arena-Fenster, jede Attacke, Wut, beide Rüther-Regeln, Sieg auf Level 1 und 5, Niederlage durch K. o. und auf Zeit)
- `test/jahr/m05-mai-b-tour.test.mjs`: 14 Tests (Zeitfenster, Zählen, GPS, Stufen, kaputte Stände, Online-Art mit signierten Nachrichten durch `merge`, Senden, Screen, Sanktion, Geburtstag, Gratulieren, Variante, Deko, Erfolge, Wrapped)

Letzter Gesamtlauf `node --test "test/*.test.mjs" "test/jahr/*.test.mjs"`: 820 Tests, 817 bestanden, 3 gescheitert. Kein Zeittest „Leistung …“ ist gerissen. Die drei:

1. `test/jahr/probemonat.test.mjs`, „1 Zeitfenster …“ und „7 Erfolge eines Monats …“: Beide erwarten, dass am 31.7. bzw. 3.8.2027 außer dem Probemonat kein Erfolg sichtbar ist. Die Mai-Erfolge sind laut Fundament ab 1.5. dauerhaft sichtbar. Mit leerer `achievements`-Liste laufen beide durch (geprüft und wieder zurückgenommen). Das trifft jeden Monat vor August mit Erfolgen; die gemeinsamen Tests habe ich nicht angefasst.
2. `test/jahr/rahmen.test.mjs`, „Ordner …“: scheitert an `docs/jahr/auftrag-monat.md` aus Commit 77440c2, unabhängig von dieser Arbeit.

## Offen für den Hauptagenten

- **Michas PS3:** Das Geschenk bucht der Rahmen als `troedel: 1` ins Inventar des Mai (`save.jahr['m05-mai'].inv`). Das Trödelalbum gehört dem April (m04, Agent B) und liest das Inventar des April. Soll die PS3 im Album zählen, muss das beim Zusammenführen verbunden werden.
- Beim Zusammenführen mit anderen Notausgang-Blöcken in `fightEvent`: Der Block braucht nur `e`, `fight` und `JAHR`.

## Im Browser ansehen (nichts davon ist im Browser geprüft)

1. `?debug=1&date=2027-05-01T12:00&slot=7`, „Alle Rüthers fangen“: Banner „Bollerwagen & Maibaum“, Event-Screen mit Arena „Jobcenter Worringen“ und Charter-Ziel; Stops heißen „Bierzelt“ mit Zelt-Bild; noch keine Tour. Kampf mit Christian, Ramona, Micha starten: Kulisse, Brief-Animation, Texte „Sie haben einen Termin!“, „Nummer 847“, „Bewerbungstraining!“ (passt der lange Text ins Bild?), Leistungskürzung nimmt Sats, Knöpfe „Bitcoin erklären“ und „Feierabend!“ (Boss verschwindet 6 s), unter 50 % „Sanktion!“ mit dem zweiten Bild und der Meldung „Sanktion! …“. Nach dem Kampf: Ramona in der Sammlung „Gesperrt“, nach 3 Minuten die Meldung „Ramona ist wieder arbeitslos“. Sieg: Zeile „Zurückgeholt: + … Sats“.
2. Mit der Charter-Haunebu zum Jobcenter: Schild der Arena, zwei Maibäume (Schanze, Jobcenter) neben den Markern, Abstand prüfen.
3. `&date=2027-05-06T12:00`: Bollerwagen neben dem Spieler mit den Gesichtern von Christian und Micha (sitzen sie im Wagen?), antippen öffnet die Tour; Abschnitt „Bollerwagen-Tour“ im Event-Screen; im Screen Wagen, Dosen, Leiste mit Marken 5/10/20, Stufen, Aufschlüsselung, Wochen. Ein paar Stops drehen und fangen: Kilometer steigen, bei 5 km die Meldung. Variante „Vatertag“: Hut und Bauchladen über dem Gesicht auf Karte, im Fang und im Dex (Sitz des Huts: `--skin-inset` in `css/jahr/m05-mai-b.css`).
4. `&date=2027-05-29T09:00`, Profilname „Adolf“: Geburtstagsszene mit fünf Geschenken und Moshes Anzeige, Partyhut, doppelte Sats. Anderer Name mit Online-Welt (`?online=ruether-go-test-…`): Banner und Knopf „Gratulieren“.
5. `&date=2027-06-02T12:00`: Deko, Bierzelt und Tour sind weg, die Arena bleibt (Ziel der normalen Haunebu), die Erfolge bleiben im Profil.

## Ungeprüft

- Alles Sichtbare im Browser (Auftrag: keine Browser-Werkzeuge): Animationen der Attacken, Länge der Einblend-Texte, Sitz von Hut und Gesichtern, Abstände der Maibäume auf der Karte, der Tour-Screen auf Handybreite.
- Der Notausgang selbst läuft nur in `js/app.js` (braucht DOM): geprüft sind der Wortlaut des Blocks und die Wirkung des Ereignisses über `J.emit('rage', …)`, nicht der Aufruf aus einem echten Kampf.
- Senden über den echten ntfy-Bus (nur mit Attrappe und der echten Zusammenführung geprüft).
- Spielgefühl und Schwierigkeit auf einem echten Gerät.
