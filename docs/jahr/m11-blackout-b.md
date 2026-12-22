# Blackout (m11-blackout), Agent B: Welt

## Annahmen über den Partner (Agent A)

1. **Grubenlampen-Rüther für alle sieben Werke: vergibt B.** Der Fortschritt ist gemeinsam („für beide am Netz“), deshalb hängt die
   Belohnung am System „Netz zurück“: Sobald alle sieben Stadtteile am Netz sind, bekommt jeder Spieler einmal einen legendären
   Rüther nach Wahl mit Variante `grubenlampe` (`welt.js` `system.tick`, Merker `sys.ruether`). Steht schon ein Exemplar mit
   `skin: 'grubenlampe'` in der Box, gibt es keinen zweiten. **Beim Zusammenführen prüfen:** Vergibt A denselben Rüther zusätzlich
   als Kapitel- oder Abschlussbelohnung mit `id: 'choice'`, bekommt ein Spieler, der alle sieben selbst spielt, zwei (die offene
   Wahl von A liegt in `picks`, die sieht B über die Schnittstelle nicht). Dann eine der beiden Stellen streichen.
2. **Missions-Kennungen** aus „Feste Kennungen“: `m11-werk-mitte`, `-haspe`, `-hohenlimburg`, `-boele`, `-eilpe`, `-wehringhausen`,
   `-worringen` und `m11-licht-an`. B fragt sie nur mit `api.done()` ab; fehlen sie (Stub von A), bleibt alles dunkel, nichts bricht.
3. **Termine der Werke:** Reihenfolge wie im Plan aufgezählt, ab 3.11. alle 3 Tage: 3., 6., 9., 12., 15., 18., 21.11.
   (`b/system.js` `WERKE[].ab`). B nutzt das nur dafür, ab wann ein Stadtteil im eigenen Screen steht (vorher ist er nirgends zu
   sehen). Wählt A andere Termine oder eine andere Reihenfolge: `WERKE[].ab` anpassen, sonst nichts.
4. **Inventar `batterie`:** A legt Batterien per `give: { batterie: n }` ins Monats-Inventar, B verbraucht sie in der Taschenlampe
   (eine Batterie = 12 Minuten Licht auf der Karte). Die Batterie-Leiste in den Missionen von A (`light`) ist davon unabhängig.
5. **„Licht an“ gilt für beide Spieler**, sobald einer das Finale geschafft hat (Merker `licht` in der Online-Art `m11-netz`).
   Die Mission von A bleibt für den anderen spielbar; ihre Belohnung bucht A.

## Was gebaut ist

Dateien: `js/jahr/m11-blackout/welt.js` (Daten und Haken), `js/jahr/m11-blackout/b/system.js` (Logik, rein),
`js/jahr/m11-blackout/b/ansicht.js` (Screen, Szenen, Merker am body), `css/jahr/m11-blackout-b.css`,
`art/jahr/m11-blackout/b/zeichnen.py` mit 16 PNGs, Tests `test/jahr/m11-blackout-b-arena.test.mjs` (13) und
`test/jahr/m11-blackout-b-system.test.mjs` (18), dazu der Stub-Test.

| Planpunkt | Wo | Kennung |
|---|---|---|
| 1 Auftakt am 1.11. (Szene: alle Rüther im Dunkeln, Christian „Hashrate läuft aber“) | `b/ansicht.js` `auftakt`, ausgelöst in `welt.js` `system.tick` beim ersten Öffnen im Fenster | Merker `sys.auftakt` |
| 2 Dunkelheit: Karte schwarz, Lichtkegel, Rüther/Stops/Arenen nur darin, Augen | `welt.js` `dunkel` (Baustein 18 des Fundaments) | – |
| 3 Lichtquellen: Handy-Licht mit Akku, Taschenlampe mit Batterien, Kerzen an Stops (1 h Lichtinsel), Grubenlampe aus Arenasiegen | `b/system.js` `LICHT`, `lichtTick`, `waehle`, `beiStop`, `beiFang`, `beiSieg`; Knöpfe im Screen | Inventar `batterie`, `grubenlampe` |
| 3 Batterien nur durch Fänge, Stops, Missionen | `welt.js` `system.on.catch/stop` (jeder 3. Fang, jeder 2. Stop), Missionen: A | – |
| 3 Moshes leere Powerbank für 4.999 Sats | `welt.js` `shop` | `m11-powerbank`, Inventar `powerbank` |
| 4 Viktor als grüne Wolke | `welt.js` `dunkel` → `wolke: ['viktor']` | – |
| 5 Kampf im Dunkeln (Boss nur in Blitzen, beim Ausholen und im Treffer sichtbar) | `css/jahr/m11-blackout-b.css`, Abschnitt „Kampf im Dunkeln“ | `body[data-m11b]` |
| 7 System „Netz zurück“: 7 Umspannwerke, gemeinsamer Fortschritt, Radius und Farbe je Stufe | `b/system.js` `WERKE`, `netzTick`, `sendeTick`, `radius`; Screen `b/ansicht.js`; Farbstufen in der CSS | Online-Art `m11-netz` (Merker der 7 Stadtteile und `licht`), Einstieg `netz` |
| 9 Arena „Umspannwerk Hagen“, Charter, dauerhaft | `welt.js` `arenas` | `m11-umspannwerk` |
| 9 Boss „Christians Mining-Farm“: Hashrate, Überhitzung, Kurzschluss (2 s schwarz), Lüfterorkan, „Block gefunden!“; Wut „Difficulty Adjustment“; Level Testlauf → Volllast → Überhitzt → Netz weg → Halving; Christian halber Schaden | `welt.js` `bosses`, `lines` | `m11-miningfarm` |
| 10 Geburtstag BTC am 3.11.: 21 Kerzen, alle Geschenke, doppelte Sats, Partyhut, doppelter Lichtradius, „Kerze anzünden“, Moshes Masterclass als Upsell | `welt.js` `geburtstag` (Ablauf: Fundament 13), dunkle Szene in der CSS | Inventar `grafikkarte`, `wunderbaum` |
| 11 Farb-Rückkehr am 27.11. | `b/ansicht.js` `lichtAn` (Blende), CSS (`transition` der Karte in acht Stufen), ausgelöst in `system.tick` | Merker `sys.an`, `sys.gefeiert` |
| 11 Stromrechnung, Dosenbier-Wurf bis 1. Advent gesperrt | `b/ansicht.js` `rechnungHtml`, `welt.js` `sperren` | – |
| 12 Stirnlampen-Rüther, 25 % der Spawns | `welt.js` `skins`, CSS `.x-stirnlampe` | `stirnlampe` |
| 13 Deko: dunkle Fenster mit Kerze, Kerzenstände statt Dosenbier-Stops, brummende Notstromaggregate | `welt.js` `deco`, `onDeco`, `stops`; `b/system.js` `dekoUm` | – |
| 14 Erfolge | `welt.js` `achievements` | `m11-erfolg-licht-aus`, `-gerochen`, `-hashrate`, `-ohne-batterie`, `-licht-an` |
| 15 Alle 7 Stadtteile = legendärer Grubenlampen-Rüther | `welt.js` `system.tick`, `skins` | `grubenlampe` |
| Rüther Wrapped | `welt.js` `wrapped` | `m11-netz`, `m11-kerzen` |
| Sprüche, Ticker, Banner | `welt.js` `mix`, `news`, `banner` | – |

Nicht in dieser Hälfte (Agent A): die sieben Infiltrationen, die fünf Nebenmissionen, das Finale als Mission, Wachen mit
Taschenlampen-Kegeln, Belohnungen der Missionen in Sats und Batterien.

## Eigene Entscheidungen (im Plan und im Protokoll nicht festgelegt)

- **Zahlen des Lichts** (`b/system.js` `LICHT`): ohne Licht 14 m („fast blind“), Handy-Licht 38 m, Taschenlampe 95 m, Grubenlampe
  130 m, je Stadtteil am Netz +9 m. Akku 20 Minuten, lädt in 60 Minuten voll, aber nur, solange das Handy-Licht aus ist. Eine
  Batterie 12 Minuten, eine Grubenlampe 30 Minuten. Kerze am Stop: 45 m, 1 Stunde. Kerze im Fenster (Deko): 9 m.
- **Verbrauch zählt nur auf der Karte:** Der Sekundentakt läuft nie über Kampf, Fang, Quest oder Flug; mehr als 5 s je Takt
  zählen nie als Leuchtzeit. Wer die App schließt, verbraucht nichts.
- **Grubenlampe ist ein Verbrauchsstück:** 20 % je Arenasieg (jede Arena), spätestens beim siebten Sieg ohne. Eine dauerhafte
  Lampe hätte den Mangel an Batterien nach dem ersten Fund beendet.
- **Batterien:** jeder zweite Stop, jeder dritte Fang, fest gezählt statt gewürfelt.
- **Farbstufen:** Karte grau, je Stadtteil rund 13 % Farbe und etwas Helligkeit zurück, mit dem Hauptschalter volle Farbe.
- **„Licht an“, Stromrechnung und Dosenbier-Sperre gelten für beide Spieler**, sobald einer das Finale geschafft hat. Die Sperre
  läuft am 27.11. bis Mitternacht, am 1. Advent (28.11.) ist der Wurf wieder frei (wie das Beispiel im Fundament).
- **Erfolge:** „Licht aus“ = Auftakt-Szene erlebt. „Im Dunkeln gerochen“ = Viktor gefangen, solange es dunkel ist. „Hashrate
  gedrosselt“ = erster Sieg über die Farm (geht auch nach dem Blackout). „Ohne Batterie durch“ = beim „Licht an“ nie eine Batterie
  in die Taschenlampe gelegt und mindestens ein Werk selbst geschafft. „Licht an“ = das Licht ist zurück (auch durch den
  Mitspieler). Die Texte der Erfolge nennen keine späteren Termine und keine Zahl der Werke.
- **Keine Vorschau im eigenen Screen:** Stadtteile stehen erst ab ihrem Termin da (oder sobald sie am Netz sind), der Balken zeigt
  nur diese; Banner und Einstieg nennen keine Gesamtzahl.
- **Boss-Werte:** 850 BTC, Hashrate 9 alle 1,6 s (kürzester Abstand aller Arena-Bosse), Überhitzung 18 + Brand 6/s für 6 s,
  Kurzschluss 8 + 2 s schwarz, Lüfterorkan 50, „Block gefunden!“ heilt 70. Wut bei 50 %: schneller (1,2 s / 6,5 s), eigenes Bild,
  neue Attacke „Difficulty Adjustment“ (30 Schaden, 4 s lang halbiert ein Schild jeden Treffer). In der Simulation liegt die Farm
  knapp über Moshe und klar unter dem Tachionenbitcoin.
- **Rüther-Regel:** Christian selbst macht halben Schaden (wie „Ist X im Team, macht er …“ in den anderen Monatsplänen), nicht das
  ganze Team.
- **Kursgeschenk:** 21.000 Sats („weil 21 Millionen“) mal (1 + Kursänderung seit 1.1.), mindestens 2.100, höchstens 63.000, ohne
  Kurs 21.000. Das Trostpflaster aus der ersten Ausarbeitung steht als Satz im Geschenktext.
- **Geschenke:** Ramonas Gutschein = 3 Super-Münzen. Michas Grafikkarte und Viktors Wunderbaum sind Erinnerungsstücke im
  Monats-Inventar, zu sehen unter „Tasche“ im Screen. Moshes Masterclass ist die `anzeige` (letzter Schritt der Szene und sein
  Anzeigentext an dem Tag), kein Geschenk mit Inhalt.
- **Arena-Ort:** 51.3987, 7.5262 im Norden von Hagen, Adresse „Hauptumspannwerk, 58099 Hagen“, ohne Namen eines Betreibers.
- **Deko-Plätze:** festes Raster um den Spieler (rund 165 × 170 m je Zelle), gut 40 % der Zellen belegt, davon gut zwei
  Drittel Fenster. Fenster leuchten als kleine Lichtinseln, Aggregate sieht man nur im eigenen Licht; antippen = Spruch und Vibration.
- **Dex-Zeile „Grubenlampe“** erscheint erst ab 21.11. (siebtes Werk offen), damit sie nichts verrät.
- **Rüther Wrapped:** Karten nur mit Wert über 0. Hintergrund: `test/jahr/fundament2.test.mjs` („Rüther Wrapped mit Karten der
  Monate“) zählt die Karten am 31.7. und am 28.12. und erwartet genau eine mehr; jede Null-Karte eines Monats zwischen diesen
  Daten reißt diesen gemeinsamen Test.
- **Online:** je eigenem Erfolg eine Nachricht, je Takt höchstens eine, dieselbe frühestens nach 30 Minuten noch einmal.
- **Auftakt-Szene** als Popup beim ersten Öffnen im Fenster, nicht nur am 1.11.; wer erst nach „Licht an“ öffnet, sieht sie nicht.

## Notausgang

Keiner. Keine Änderung außerhalb der eigenen Dateien.

## Im Browser ansehen

Alle Schritte mit `&slot=7`, Handybreite, im Debug-Menü „Alle Rüthers fangen“.

1. `?debug=1&date=2027-10-31T23:58&slot=7`: nichts vom Blackout zu sehen (Karte hell, kein Banner, Shop ohne Powerbank).
2. `?debug=1&date=2027-11-01T00:01&slot=7`: Popup „Blackout“ mit fünf dunklen Gesichtern, Christian leuchtet. Danach Karte grau
   und dunkel bis auf den Lichtkegel; Stops als Kerzen; Rüther außerhalb als Augenpaar, Viktor als grüne Wolke; kleine Lichtpunkte
   an den Fenstern; Aggregate im Licht wackeln, Tipp darauf gibt einen Spruch.
3. Banner → Event-Screen → „Netz zurück“ → „Öffnen“: Kopf, vier Lichtknöpfe (Aus, Handy-Licht, Taschenlampe, Grubenlampe) bei
   375 px in zwei Spalten, Akku-Anzeige läuft mit. Taschenlampe ohne Batterie: Hinweis. Stop drehen: Toast, Lichtinsel auf der
   Karte, jeder zweite Stop eine Batterie; dann Taschenlampe an: Kegel deutlich größer.
4. Event-Screen → Arena „Umspannwerk Hagen“ → Kampf: Kulisse fast schwarz, Boss nur in Blitzen (alle 5 s), golden umrandet beim
   Ausholen, hell im Treffer. Kurzschluss: 2 s schwarz. Unter 50 %: rotes Bild, „Difficulty Adjustment“. Christian vorn: halber
   Schaden. Charter-Haunebu: „Umspannwerk Hagen“ → „Hinfliegen“.
5. Shop: „Powerbank ‚Rabino Power‘“ 4.999 Sats, nach dem Kauf „Im Besitz: 1, leer“, im Screen unter „Tasche“.
6. `?debug=1&date=2027-11-03T10:00&slot=7` mit Profilname „BTC“: Geburtstagsszene dunkel, Torte mit Lichtkranz, fünf Geschenke,
   Moshes Masterclass als letzter Schritt; Lichtkegel doppelt so groß. Mit anderem Namen und `?online=ruether-go-test-…`: Banner
   und Profil-Knopf „Kerze anzünden“.
7. `?debug=1&date=2027-11-10T12:00&slot=7`: Screen zeigt Mitte, Haspe, Hohenlimburg; nach einer geschafften Infiltration (Mission
   von A) Toast „… ist wieder am Netz“, die Karte hat eine Stufe mehr Farbe, der Kegel ist 9 m größer.
8. `?debug=1&date=2027-11-27T12:00&slot=7`, alle sieben Werke und das Finale schaffen: Blende „Licht an“, die Karte kommt in
   Stufen in Farbe zurück, Popup mit der Stromrechnung; im Kampf ist „Werfen mit Dosenbier“ mit Schloss und Grund zu sehen; Kampf
   nicht mehr dunkel. Vorher bei sieben Stadtteilen: Wahl des Grubenlampen-Rüthers.
9. `?debug=1&date=2027-11-28T00:01&slot=7`: Karte hell, Dosenbier frei, Arena „Umspannwerk Hagen“ weiter da.
10. Sammlung/Dex: ein Stirnlampen-Rüther (25 % der Spawns) und der Grubenlampen-Rüther: Overlay sitzt über dem echten Gesicht.

## Ungeprüft

- Alles Sichtbare im Browser (keine Browser-Werkzeuge erlaubt): Farbstufen und Aufblenden der Karte, Kampf im Dunkeln (Filter,
  Blitz-Takt, Zusammenspiel mit den vorhandenen Kampf-Animationen), Sitz der Varianten-Overlays in Rahmen und Kartenmarkern,
  Blende „Licht an“, Layout des Screens und der Szenen, dunkle Geburtstagsszene. Die Overlays habe ich nur als Bildmontage über
  den fünf Gesichtern angesehen.
- Die grüne Wolke zeichnet das Fundament an Viktors Ort, nicht am Rand des Kegels; liegt Viktor außerhalb des Bildausschnitts,
  sieht man sie nicht.
- Echte Online-Welt (ntfy, GitHub Action): nur gegen die echte Zusammenführung mit signierten Nachrichten getestet, nicht gegen
  den Bus.
- Zusammenspiel mit der Hälfte von A (Kennungen, Termine, Batterie-Belohnungen, doppelte Grubenlampe, siehe Annahmen): A war beim
  Bauen der leere Stub.
- Spielgefühl und Schwierigkeit: Boss nur simuliert (drei Spielstärken, Level 1, 3, 5), Licht-Zahlen nicht am Gerät erprobt.
- `sw.js` nicht neu erzeugt.

## Tests

- `node --test "test/jahr/m11-blackout-b-*.test.mjs"`: 32 von 32.
- `node --test "test/*.test.mjs" "test/jahr/*.test.mjs"` (einmal am Ende): 825 von 826. Der eine Fehlschlag ist
  `test/jahr/rahmen.test.mjs` „Ordner: jeder Monat hat seine Dateien …“: Er lehnt `docs/jahr/auftrag-monat.md` ab, die Datei aus
  dem Commit 77440c2. Auf dem unveränderten Stand von 77440c2 schlägt er genauso fehl (in einer Kopie nachgeprüft).
