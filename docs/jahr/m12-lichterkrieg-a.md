# Lichterkrieg mit den Rubberts (m12-lichterkrieg), Agent A: Missionen

## Umbau „Missionen verständlich“ (gilt vor allem, was weiter unten steht)

Die sieben Missionen führen jetzt mit `a/fuehren.js` (dünne Schicht über `js/quest/schritte.js`): ein Schritt, dessen Ziel sich aus der Lage ergibt
(wer trägt, bringt; wer nichts trägt, holt), oben der Text mit Ort, Spur auf dem Boden, kurzes Briefing, Regeln als `tipps`. Keine Verwarnungen, kein
Rückwurf, keine Speicherpunkte mehr. Viele Wachen schauen zwischendurch weg (`takt`), dann ist ihr Kegel weg. Der Kalender ist unverändert.

| Mission | geändert |
|---|---|
| `m12-stromkasten` | erst die beiden Leitungen im Vorgarten, dann Schlüssel, Gittertür, Kasten; Mutter Rubbert steht in „Lichtprobe“ länger am Gartentor |
| `m12-plaetzchen` | Hildegard ist keine Wache mehr (`blind`); Kommode (28,13) und Küchentisch (40,2) verlegt; Mutter Rubbert schaut in „Backtag“ zwischendurch weg |
| `m12-gluehwein` | „Stehen bleiben, bis bezahlt ist“, dann „Jetzt weg!“ mit 6 s Zeit, Zahlung 3,5 s; nach dem Knall bleibt der Becher; Ordnungsamt nur gegen Träger |
| `m12-geschenkeberg` | alle vier Wachen mit Takt |
| `m12-rentier` | Halten wie beim Glühwein, die Nadel bleibt nach dem Knall; Vater Rubbert flickt nur einmal |
| `m12-tuev` | Stefan reißt höchstens zweimal ab; Steckerturm leise und 4 s statt 6 s; Rauchmelder mit „Jetzt weg!“ |
| `m12-heiligabend` | gekürzt; „Verstecken in der Gasse, bis sie singt“, Lied 9 s; Spur führt den, der gerade nichts zu tun hat, zuerst weg von der Tafel (wer dort untätig steht, bekommt Nachschlag); Stefans Runde nur bei den Rubberts |

Beleg: `test/jahr/m12-lichterkrieg-a-anzeige.test.mjs`, Handgriffe dazu in `…-a-tu.test.mjs`.

## Annahmen über den Partner

- Nur Kennungen aus der Tabelle „Feste Kennungen“: Missionen `m12-stromkasten`, `m12-plaetzchen`, `m12-gluehwein`,
  `m12-geschenkeberg`, `m12-rentier`, `m12-tuev`, `m12-heiligabend`, Türen `m12-tuer-01` bis `m12-tuer-24`; Varianten `lichterkette`
  (Abschlussbelohnung des Events) und `jahr2027` (alle 24 Türen); Inventar `deko`.
- **`deko`:** Jede der sieben Missionen legt beim ersten Erfolg einmalig Lichter-Deko ins Inventar des Monats (`give: { deko: n }`,
  Anzeige „Lichter-Deko“): sechsmal 2, Finale 4, zusammen 16. B liest sie über `api.inv`/`c.inv('deko')`. Liest B sie nicht, schlägt
  nach dem Zusammenführen `test/jahr/naehte.test.mjs` „Inventar“ an.
- **Varianten:** Solange B `lichterkette` bzw. `jahr2027` nicht angelegt hat, vergibt der Rahmen die Rüther ohne Variante (die Tests
  prüfen beide Fälle). Nach dem Zusammenführen verlangt `naehte.test.mjs` „Varianten“ `lichterkette` in `welt.js` `skins`.
- Erfolge von B hängen an `c.done('m12-stromkasten')` (Strom gezapft), `c.done('m12-rentier')` (Rentier platt),
  `c.done('m12-heiligabend')` (Teller wieder los). A legt keine Erfolge an.
- Sonst braucht A nichts von B. Mit dem leeren Stub von B läuft alles.

## Was gebaut ist

| Planpunkt | Datei | Kennung |
|---|---|---|
| Stromkasten: Micha und Christian zapfen den Rubberts Strom ab | `js/jahr/m12-lichterkrieg/a/lichterkrieg.js` | `m12-stromkasten` (feste Besetzung, drei Leitungen, Kabeltrommel klirrt, Gittertür mit Vierkant, Stefan mit Schild auf der Straße) |
| Plätzchenschmuggel: Viktor, Mutter Rubbert tauscht gegen Fischplatte | `a/lichterkrieg.js` | `m12-plaetzchen` (solo Viktor, drei Dosen, Mutter Rubbert mit `confiscate`) |
| Glühwein gegen Bitcoin: Christians Bude nimmt nur Lightning | `a/gluehwein.js` | `m12-gluehwein` (Christian gesetzt + bis zu zwei, vier Stehtische mit `hold` = Zahlung abwarten, Ordnungsamt nimmt Becher ab, Hildegard will bar zahlen) |
| Ramonas Geschenkeberg: alles mit Credits, alles verstecken | `a/lichterkrieg.js` | `m12-geschenkeberg` (solo Ramona, sechs Verstecke, Hildegard nimmt Pakete ab, die ganze Familie im Haus) |
| Das Aufblas-Rentier: Viktor sticht es unbemerkt an | `a/lichterkrieg.js` | `m12-rentier` (solo Viktor, Nacht, Stricknadel, drei Stiche mit `hold`, Gebläse, Lichterketten im Blinkmodus als Zonen, Vater Rubbert pumpt in Variante 2 wieder auf) |
| Der Lichter-TÜV: Stefan prüft Brandschutz und Lichterketten | `a/lichterkrieg.js` | `m12-tuev` (1 bis 3 Rüther, sechs Mängel gleichzeitig, Plaketten aus Stefans Koffer, Stefan als Zurücksetzer) |
| Finale 24.12. „Heiligabend bei beiden“, Futterkutter-Catering, Teller-Mechanik | `a/heiligabend.js` | `m12-heiligabend` (`units: 5`, 10 Teller, höchstens 18, sieben Ablageorte, Viktor steckt 2 ein, Ramona 1, Mutter Rubbert im Takt „O Tannenbaum“) |
| Stefan in drei Missionen als Hindernis (Schild, Steuerbescheide; nie über Viktors Geruch) | `a/schauplatz.js` | Gegnertypen `m12-stefan-schild` (Stromkasten), `m12-stefan-tuev` (Lichter-TÜV), `m12-stefan-bescheid` (Finale) |
| Vater Rubbert in Lichterkette als Figur der Missionen | `a/schauplatz.js` | Gegnertyp `m12-vater-licht` |
| Schauplatz Hildegards Haus + Nachbarhaus + Vorgärten + Straße | `a/bau.js` (`nachbarn()`, 48×30), `a/schauplatz.js` | Schauplatz `m12-nachbarn` mit Kachelmalern (Leuchtfiguren der Rubberts, Straße) |
| Adventskalender Jahr 2: 24 Türen, je ein Ort aus 2027, alle 24 = legendärer „Rüther des Jahres“ | `a/tueren1.js`, `a/tueren2.js`, `a/tuer.js`, `missionen.js` (`kalender`) | `m12-tuer-01` bis `m12-tuer-24`, `grand` = legendär, Variante `jahr2027` |
| Schauplätze für Orte, die 2027 nur Arena oder offene Welt waren | `a/schauplatz.js` | `m12-osterinsel` (Moai), `m12-jobcenter` (Wartenummern-Automat), `m12-ibiza`, `m12-spukfestung` (Eissäulen mit Kürbis); Kulissen = Arena-Bilder von B der Monate 4, 5, 10 |
| Event, Kapitel, Termine, Belohnungen (4.000 je Mission, Finale 12.000) | `missionen.js` | Event `m12-lichterkrieg`, Kapitel `advent1`, `advent2`, `advent4`, `heiligabend` |
| Grafik | `art/jahr/m12-lichterkrieg/a/zeichnen.py` | 35 Gegenstände, 4 Figuren (Stefan ×3, Vater Rubbert über den gemeinsamen Bildern), Kulisse `bg-nachbarn.png` |
| Tests | `test/jahr/m12-lichterkrieg-a-karten.test.mjs` (17), `-tueren.test.mjs` (49), `-termine.test.mjs` (6), `-hilfe.test.mjs` (Bot, keine Tests) | Karten-Prüfung aller 62 Varianten, je Mission und Variante drei Durchläufe bis zum Erfolg, Regeln, Termine, Freischaltung, Belohnungen, Kalender |

Die 24 Türen (Tag · Ort · Schauplatz · Kniff · Empfehlung):

| | Ort | Schauplatz | Kniff | |
|---|---|---|---|---|
| 1 | New Yorker Börse | `m01-parkett` | Takt: alle starren auf den Ticker | Christian |
| 2 | Fifth Avenue | `m01-avenue` | Tragelast klirrt | Hildegard |
| 3 | Zingst, Kurpark | `m02-kurpark` | Kurdirektor drückt einem die Kurordnung in die Hand (langsam) | Hildegard |
| 4 | Zingst, Strand | `m02-strand` | Möwen nehmen ab | Micha |
| 5 | Zingst, Futterkutter | `m02-lokal` | Teller-Mechanik im Kleinen, Takt: Mutter Rubbert schaut zur Theke | Viktor |
| 6 | Rabino Expo | `m03-messe` | Festquatschen kostet Sats | Ramona |
| 7 | Limassol, Halle 7 | `m03-lager` | Schlüssel suchen, Käfig aufschließen | Christian |
| 8 | Osterinsel | `m12-osterinsel` | Suchen mit Fallen | frei |
| 9 | Michas PS3-Lager | `m04-ps3lager` | Kette in drei Schritten | Ramona |
| 10 | Viktors Wohnung | `m04-wohnung` | Mief-Leiste (Zonen) | Hildegard |
| 11 | Jobcenter Worringen | `m12-jobcenter` | Passierschein in vier Schritten | Viktor |
| 12 | Dorfplatz Worringen | `m05-dorf` | Glocke lockt die Wachen vom Baum weg | Christian |
| 13 | Grillplatz der Rubberts | `m12-grillplatz` (`m06-schanze` im Schnee) | besetzter Grill, Glocke räumt | Micha |
| 14 | Rütherschanze, Garten | `m12-schanze` (`m06-abend` im Schnee) | Schneebälle werfen | frei |
| 15 | Hüttenbergstraße | `m12-rodelbahn` (`m07-strasse` im Schnee) | Schneekanonen im Takt, Leiste | frei |
| 16 | Hengsteysee | `m07-see` | Tretboot auf dem Wasser | frei |
| 17 | Ibiza, Poolbar | `m12-ibiza` | Verfolger (Animateur) | frei |
| 18 | Campingplatz Mosel | `mosel` + Winter | Ofen-Uhr | Hildegard |
| 19 | Weinberg an der Mosel | `m12-weinberg` (`m09-camp` im Schnee) | Winzer nimmt alles ab | frei |
| 20 | Hildegards Haus, 3 Uhr | `m10-haus` | Dielen, Hildegard schläft, dunkel | Christian (solo) |
| 21 | Worringen, Halloween-Straße | `m10-spuk` | dunkel, Kerze brennt herunter | Ramona |
| 22 | Spukfestung Neuschwabenland | `m12-spukfestung` | Kerze übers Eis und zurück, Eisplatten tragen einmal und frieren wieder zu | frei |
| 23 | Umspannwerk Hagen | `m11-werk` | Regler auf Sollwert, dunkel | Micha |
| 24 | Hildegards Keller, Farm | `m11-keller` | alle drei gleichzeitig, Hildegard zieht Stecker | Christian |

### Führung der Türen (verständlich ohne Vorwissen)

- **Oben steht immer der nächste Schritt** („was: wo“, höchstens 42 Zeichen), dazu die goldene Spur. `tuer()` baut aus `schritte` die
  Führung (`js/quest/schritte.js`). Hin und her tragen: `tragen({ sache, holen, ziel, holt, bringt })`.
- **Karten im Hochformat** (12×22 bis 16×25, vorher 22×12): Kacheln bei 375 px Breite rund 27 statt 16 px. Alle Karten außer Tür 15
  sind um 90° gedreht, Tür 15 ist um sechs Spalten Vorgarten schmaler. Neue Karten also hochkant anlegen, Start unten.
- **Briefing:** Geschichte höchstens 200 Zeichen, eine Aufgabe in einem Satz. Regeln stehen als `tipps` im Spiel, wenn sie dran sind.
- **Schnee** an den vier Sommer-Orten: Schauplätze `WINTER` in `a/tuer.js`, die der anderen Monate bleiben, wie sie sind.
- **Tür 22:** `friertZu(ms)` lässt Löcher im Eis wieder zufrieren, sonst könnte man sich den Rückweg abschneiden.
- **Test:** `spieleNachAnzeige` (`test/anzeige.mjs`) spielt jede Variante allein und zu zweit nur nach der Anzeige, mit Obergrenzen für
  Zeit und Erwischtwerden (`GRENZE` in `-tueren.test.mjs`).

## Spielbare Tage

Das Event hat das Fenster des Monats (28.11.2027 bis 6.1.2028). Jede Mission erscheint an ihrem Termin und bleibt bis zum 6. Januar.

| Mission | spielbar |
|---|---|
| Stromkasten | 28.11.2027 (1. Advent) bis 6.1.2028 |
| Plätzchenschmuggel | 2.12. bis 6.1. |
| Glühwein gegen Bitcoin | 5.12. (2. Advent) bis 6.1. |
| Ramonas Geschenkeberg | 9.12. bis 6.1. |
| Das Aufblas-Rentier | 12.12. (3. Advent) bis 6.1. |
| Der Lichter-TÜV | 19.12. (4. Advent) bis 6.1. |
| Heiligabend bei beiden (Finale) | 24.12.2027 bis 6.1.2028, also auch 24. bis 27.12.; gesperrt, bis die sechs anderen geschafft sind |
| Tür n des Kalenders | ab dem n. Dezember, nachspielbar bis 6.1. (Regel des Kalenders von 2026) |

## Eigene Entscheidungen

- **Termine** außer dem Finale: die vier Adventssonntage 2027 und je ein Donnerstag dazwischen (Tabelle oben).
- **Freischaltung des Finales:** erst nach den sechs anderen Missionen (`needs`), wie bei den Finalen der anderen Monate.
- **Abschlussbelohnung des Events:** legendärer Lichterketten-Rüther nach Wahl für alle sieben Missionen. Der Plan nennt nur die
  Sats; die anderen Monate vergeben für ihr Event ebenfalls einen Varianten-Rüther.
- **Deko je Mission:** 2, Finale 4 (siehe Annahmen).
- **Stefans drei Missionen:** Stromkasten (Schild „Lichter sind Klassenkampf“), Lichter-TÜV (Prüfer), Finale (Steuerbescheide statt
  Geschenke). In den Türen des Kalenders kommt Stefan nicht vor.
- **Besetzung:** Glühwein = Christian gesetzt plus bis zu zwei (ohne Hildegard, sie ist Kundin); Geschenkeberg = Ramona solo (die
  vier anderen sind Hindernisse); TÜV = 1 bis 3 frei; Finale = 1 bis 5 frei.
- **Finale:** Die Tafel steht in einer Lücke der Hecke genau auf der Grundstücksgrenze („bei beiden“). 10 Teller, höchstens 18.
- **`kalender.ohne: ['heiligabend']`:** Die große Mission „Heiligabend bei Hildegard“ von 2026 erscheint 2027 nicht wieder (an ihrer
  Stelle steht das Finale). „Stille Nacht“, „To the Moon“ und der Kieser-Ansturm bleiben, sie gehören zum Gerüst.
- **Liste der 24 Türen:** Der Plan nennt zwölf Orte „und weitere“. Reihenfolge = Reihenfolge des Jahres (Januar bis November, Ibiza
  für den August); zwei bis drei Türen je Monat.
- **Tür 17 (Ibiza):** Der Animateur meidet Viktor nicht. Mit der Regel aus dem Juni (`avoids`) wäre die Tür mit Viktor allein ohne
  Gegenwehr gelöst.
- **Türen ohne eigene Kulisse:** `m12-ibiza` hat kein Ergebnis-Bild (der Rahmen nimmt dann die Vorgabe).
- **Keine Event-Fähigkeit:** Der Plan nennt keine.
- **Zahlen** (Sichtweiten, Dauern, Takte) sind von mir gesetzt und nur mit dem Bot geprüft.

## Notausgang

Keiner. Keine gemeinsame Datei geändert. `sw.js` nicht neu erzeugt.

## Gemeinsame Tests, die mit dem Dezember rot sind (liegen außerhalb meiner Dateien)

Vier Fälle in `node --test "test/jahr/*.test.mjs"`, alle in gemeinsamen Tests, die ich nicht ändern darf:

1. `test/jahr/naehte.test.mjs` Zeile 60 „Jeder Monat hat beide Hälften … (der Dezember kommt in Welle 2)“: Die erwartete Liste nennt
   den Dezember ausdrücklich nicht. Nach dem Ergänzen stößt Zeile 68 an: Sie verlangt, dass jede Mission in einem Event steht. Die
   24 Türen stehen laut Fundament (20) im `kalender`, nicht in `events`.
2. `test/jahr/rahmen.test.mjs` Zeile 88 „Monats-Mission … steht in einem Event“: derselbe Widerspruch zu Fundament (20).
   `pruefeA` in `test/jahr/hilfe.mjs` kennt die Ausnahme schon (`inEvent` enthält die Türen des Kalenders). Passende Bedingung:
   `J.findMission(id) || J.MONATE.some(m => (m.a?.kalender?.doors || []).some(d => d.id === id))`.
3. `naehte.test.mjs` „Varianten“: `lichterkette` fehlt, solange B der Stub ist.
4. `naehte.test.mjs` „Inventar“: `deko` liest niemand, solange B der Stub ist.

## Im Browser ansehen

Mit `?debug=1&slot=7` und „Alle Rüthers fangen“:

1. `&date=2027-11-27T12:00`: kein Event „Lichterkrieg“. `&date=2027-11-28T12:00`: Event-Screen zeigt nur „Stromkasten“, Besetzung
   Micha und Christian ohne Wahl. Starten: verschneite Vorgärten, Leuchtfiguren im Garten der Rubberts (Kachelmaler), Straße mit
   Bordstein, Stefan mit Schild, Gittertür in der Gasse.
2. `&date=2027-12-12T12:00`: fünf Missionen offen. „Das Aufblas-Rentier“: Nacht, gelbe Kreise der Lichterketten im Takt, Stich mit
   Halten und Loslassen. „Glühwein gegen Bitcoin“: Weihnachtsmarkt, Team-Wahl mit Christian gesetzt.
3. `&date=2027-12-19T12:00`: „Der Lichter-TÜV“: Stefan mit Helm und Klemmbrett reißt Plaketten ab.
4. `&date=2027-12-24T12:00`: „Heiligabend bei beiden“ gesperrt mit Text; nach den sechs Missionen starten: Teller-Leiste, Takt
   „O Tannenbaum“ über Mutter Rubbert, fünf Einheiten. Im Kalender fehlt „Heiligabend bei Hildegard“, „Stille Nacht“ steht ab 25.12. da.
5. `&date=2027-12-01T12:00` bis `2027-12-24`: Kalender zeigt die neuen Türen (Titel und Ort im Info-Fenster). Jede Tür einmal
   starten, besonders die mit fremden Schauplätzen ohne deren Zusatzfelder (Türen 2, 9, 10, 16) und die eigenen (8, 11, 13, 14, 15, 17, 19, 22).
6. `&date=2028-01-07T12:00`: Event und neuer Kalender sind weg.

Besonders ansehen: Größe und Lesbarkeit der neuen Bilder, die vier zusammengesetzten Figuren, ob die Leuchtfiguren und die Straße
zum Rest des Schauplatzes passen, Tür 16 (Tretboot auf kleiner Karte), Tür 15 (Kreise der Schneekanonen in den Heckenlücken).

## Ungeprüft

- Alles Sichtbare: kein Browser benutzt (außer für die Türen). Kachelmaler laufen im Test nur gegen eine Leinwand-Attrappe (sie werfen nicht), Bilder habe
  ich als Kontaktbogen angesehen.
- Schwierigkeit für Menschen. Der Bot schleicht nicht; er braucht je Mission 30 bis 755 s. Die Türen sind im Browser
  bei 375 px gespielt (siehe „Führung der Türen“).
- Lösbarkeit ist für 30 Seeds je Variante mit dem Bot belegt, nicht für alle. Zwei Wachen, die abwechselnd am selben Fleck
  festquatschen, halten einen Spieler fest, der nicht weggeht.
- Zusammenspiel mit B (Varianten, Deko, Erfolge, Arena) erst nach dem Zusammenführen.
