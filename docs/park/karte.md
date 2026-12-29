# Park-Welt: Spielkarte `park` und Ortsverzeichnis (Stufe 1, Daten)

Stand 29.12.2026: Feldraster, Türen und Orte (Agent `plan`), Bilder (Agenten `geruest`, fünf Maler, `backen`). Abschnitt „Bilder: Backstraße“ unten.
Quelle für alles: `tools/park/data/imaginelane-karte.json` (Geometrie) und `tools/park/daten.json` (Tabellen des Auftrags). Kein Wert ist abgetippt.
Alle Zahlen unter „Messwerte“ gibt `node --test test/park/` aus (Zeilen mit `#`).

## Dateien

| Datei | Inhalt |
|---|---|
| `tools/park/karte.py` | lädt JSON und Tabellen einmal, gibt alles in Feldern her: `raster()`, `spielraster()` (mit Notgassen), `tueren()`, `orte()`, `zonen()`, `zonenfeld()`, `felder(umriss)`, `bahnen()`, `infra()`, `unterkuenfte()`, `wege()`, `staende()`, `bauten()`, `gaenge()`, `feld(p)` (Meter → Felder). Aufruf ohne Angabe prüft die Anzahlen. Jedes Werkzeug unter `tools/park/` holt seine Lage von hier |
| `tools/park/spiel.py` | rechnet die Notgassen, schreibt Karte und Orte über `tools/ibiza/zusatz.py`, füllt die Tabellen unten. `python tools/park/spiel.py bild <png> [x0 y0 x1 y1 zoom]` malt ein Probebild mit Notgassen und Stellen |
| `tools/park/festes.py`, `tools/park/data/festes.json` | Festes auf Feldern, die in der JSON begehbar sind (Autos, Busse, Drehkreuze, Stände …): je Grund die Felder. `K.festes()` liest sie, `spiel.py` schreibt sie als `T` auf die Spielkarte |
| `tools/park/data/notgassen.json` | die Notgassen: je Notausgang die Felder `[x, y, Zeichen vorher]`, Mittelfelder, Länge, Ziel |
| `tools/park/groesse.mjs` | misst, was die Karte im Rahmen kostet (frischer Prozess) |
| `js/quest/karten/park.gen.js` | Spielkarte, 560 × 560 Felder, 343 kB. Dazu `doors` (späteres Ziel → Türfeld, alle 61) und `zonen` (Bereich je Feld, lauflängenkodiert wie `viertel` der Stadtkarte) |
| `js/ibiza/orte/park.gen.js` | 266 Orte, 4.370 Stellen, 121 kB |
| `test/park/karte.test.mjs` | zehn Prüfungen mit Messwerten. `test/park/index.js` lädt alle `*.test.mjs` des Ordners, damit `node --test test/park/` unter Node 22 läuft (dort ist ein Ordner kein Suchmuster mehr) |

Neu erzeugen: `export PYTHONIOENCODING=utf-8; python tools/park/spiel.py` (rund 1 s; zweimal gelaufen, Dateien Byte für Byte gleich).

## Zeichen: JSON → Rahmen

| JSON | Bedeutung dort | Spielkarte | im Rahmen |
|---|---|---|---|
| `#` | Gebäude, Anlage | `#` | fest, versperrt die Sicht, „Gebäude“ für den Tipp aufs Haus |
| `T` | Hecke, Zaun, dichtes Gehölz | `T` | fest (wie Hof und Grün auf der Stadtkarte); für die Figuren der Welt keine Sichtwand (`F.sieht` zählt nur `#`) |
| `W` | Wasser | `W` | Wasser |
| `,` | Rasen, Feld, Schnee | `,` | begehbar |
| `_` | Asphalt | `_` | begehbar |
| `=` | Brücke, Steg | `=` | begehbar |
| `.` | Pflaster, Weg | `.` | begehbar |
| `D` | Tür (61) | je Tür ein eigenes Zeichen `■ □ ▢ …` (U+25A0 aufwärts, in der Reihenfolge von `aussen.tueren`) | Eintrag der Legende mit dem Namen der JSON |
| `P` | Startfeld 280/420 | `P` auf 280/420, 281/420, 280/421, 281/421 | Start 2 × 2 Felder, `gate` = 280/420 |
| `T`, `#` einer Notgasse | fest | `.` | begehbar (1.631 Felder, siehe unten) |
| `W` einer Notgasse | Wasser | `=` | Steg (20 Felder, nur Notausgang 3) |
| `.`, `,`, `_` unter Festem | begehbar | `T` | fest (12.799 Felder, siehe „Festes auf begehbaren Feldern“) |

Die 96 Zeichen ab U+25A0 haben im Rahmen keine Bedeutung, kennen kein Groß und Klein und sind je eine UTF-16-Einheit (`rows[y][x]` bleibt ein Feld).
Buchstaben und Ziffern reichen nicht: Die Engine belegt `D L C S K X V B Z Q O T W H P k i`, frei bleiben 45.

## Türen ohne Ziel

Geklärt am Rahmen (`js/quest/engine.js` 529, `js/quest/view.js` 341 und 480 bis 490, `js/quest/tippen.js` 15, `js/app.js` 1800 bis 1828, `test/ibiza-welt/zusatzkarten.test.mjs` 46 bis 53):

- `enter` auf eine Karte, die es nicht gibt: Der Test bricht ab („die Karte gibt es nicht“). Zur Laufzeit setzte `ibizaPortal` `ibiza.room = null` und `ibiza.back`, ohne eine Karte zu laden. Geht nicht.
- Eintrag ohne `enter`, sonst wie eine Tür (`n: 1e9`): antippbar, die Figur läuft hin, es gibt Funken und Münzton. Geht nicht.
- **Gewählt: Eintrag ohne `enter` mit `n: 0`** (`{ art: 'q-tuerschild', name, n: 0, quiet: true }`). Das ist im Rahmen „Kulisse“: Das Türschild steht abgedunkelt da, fängt keinen Tipp ab, nichts liegt dahinter. Ein Tipp aufs Gebäude sagt „Hier geht es nicht rein.“ (Text des Rahmens).
- Nebenwirkung: Die Engine hält ein Legendenfeld ohne `enter` für fest (`O`), `F.gitter` für begehbar. Alle 61 Türfelder liegen am Gebäuderand; ohne sie hängt alles Begehbare weiter zusammen (Test „Zu Fuß“).
- **So geht eine Tür auf:** `js/quest/karten/park-<kennung>.gen.js` anlegen (Ausgang des Raums `enter: 'back'`) und `python tools/park/spiel.py` laufen lassen. `spiel.py` schreibt `enter: 'park-<kennung>'`, sobald die Datei da ist. Das Ziel jeder Tür steht in der Tabelle unten, in `karte.doors` und als drittes Feld der Stelle `tuer` am Ort.

## Ortsverzeichnis

Alle Orte liegen auf `map: 'park'`, `teil: 'park'` (Ausnahme: Wegstücke). Kennungen: Orte der JSON `park.<kennung der JSON>`, dazu `park.fabrikhof`, `park.verteilerplatz`,
`park.weg-<name>` (27) mit Stücken `park.weg-<name>-<n>` (104), `park.notausgang-01` bis `-10`, `park.sammelplatz-west|nord|ost|sued`, `park.serviceeingang-ost|west`.

**Art (`kind`)** ist die Art der JSON: `zone`, `attraktion`, `hotel`, `betrieb`, `eingang`, `service`, `shop`, `gastro`, `kulisse`, `wc`, `wasser`, `parken`. Ausnahme: `platz` der JSON heißt
`themenplatz` (`kind:platz` gehört Regeln der Ibiza-Pakete). Neu: `park` (ganze Karte), `gasse`, `gassenstueck`, `notausgang`, `sammelplatz`, `serviceeingang`.
Keine dieser Arten und keines der Merkmale kommt in einem `kind:`- oder `tag:`-Verweis der Ibiza-Pakete vor.

**Merkmale (`tags`):** immer `park`, dann die Art der JSON, dann der Bereich (`maschinen`, `hafen`, `dschungel`, `polar`, `betrieb`, `vorplatz`, `ausserhalb`). Dazu, wenn Name oder Info der JSON
so heißt: `achterbahn` (Coaster, Achterbahn), `wasserbahn` (Rafting, Boot, Wildwasser), `kinder`, `turm` (Tower), `station` (Station, Einstieg, Anleger), `erste-hilfe`, `fruehstueck`, `warten` (Wartebereich).
`welt` an den vier Welten, `backstage` an allem vom Betriebshof und an den Serviceeingängen, `rettung` an Notausgängen und Sammelplätzen.

**Stellen** (`[x, y, …]` in Feldern, alle an Boden, den man vom Start aus erreicht):

| Art | Woher | Aufbau |
|---|---|---|
| `tuer` (61) | Türfeld der JSON | `[x, y, 'park-<kennung>']` am Ort des Gebäudes; leuchtet nachts |
| `schlange` (218) | gerechnet | Felder vor der Tür, vom Haus weg: Attraktion und Wartebereich 8, Kassen 6, Gastronomie 4, Service 3, WC, Shop, Hotel 2 |
| `theke` (18) | gerechnet | ein Feld an der Hauswand neben der Tür: Gastronomie (13), Kassen, vier Informationen |
| `sitz` (87) | gerechnet | Gastronomie: bis zu sechs Felder an der eigenen Hauswand; Plätze: sechs am Rand |
| `verkauf` (4) | gerechnet | zwei Felder an der Hauswand der Shops |
| `treff` (125) | gerechnet | vor der Tür; ohne Tür das begehbare Feld nächst der Mitte; Wege: Mitte der Linie |
| `gecko` (101) | gerechnet | Laterne: vier je Platz, alle acht Felder (10 m) entlang jeder Notgasse (leuchtet nachts) |
| `aussicht` (4) | gerechnet | am Kai des Hafenbeckens |
| `wegpunkt` (124) | `daten.json` Wege | Knickpunkte der Linie, am nächsten begehbaren Feld (7 der 131 liegen in Gebäuden und fehlen) |
| `parkplatz` (3.500) | Stellen der JSON | unverändert |
| `defibrillator` (18), `tourniquet` (12) | `infrastruktur` | Lage der JSON; beim kleinsten Ort (Rechteck), in dem sie liegen |
| `stand` (15) | `daten.json` Stände | `[x, y, 'mobil', nummer]`. Gezeichnet und fest ist der Stand auf 2 × 2 Feldern daneben: `K.standplatz()`; fünf sind verschoben (`K.STAND_WEG`), höchstens drei Felder |
| `sektortor` (6) | `infrastruktur` | `[x, y, name]` an den sechs Torbauten (`park.tor`, `park.tor-hafen`, `park.tor-schlucht`, `park.tor-dschungel`, `park.tor-eis`, `park.tor-kohle`) |
| `notausgang` (10) | `infrastruktur` | Lage der JSON, am Ort `park.notausgang-NN` |
| `tor` (2) | `infrastruktur` | Serviceeingänge |
| `unterkunft` (11) | `unterkuenfte` | `[x, y, kennung, wahres x, wahres y]`. Die Unterkünfte liegen in Gebäuden und unter Wasser; der Rahmen verlangt Stellen an begehbarem Boden. Die Stelle liegt darum vor der Tür des Orts, in dessen Umriss die Unterkunft liegt, sonst am nächsten begehbaren Feld. Nicht im Plan, kein eigener Ort |

**Plan (`welt.plan`, 122 Einträge):** vier Welten, Attraktionen und Wartebereiche (`sport`, Wasserbahnen `baden`), Gastronomie (`essen`, mit Getränken oder Bier in der Info `bar`), Hotels, Shops, Service, WC (`haus`),
Tore, Plätze, Wege, Parkplätze, Notausgänge, Sammelplätze (`weg`), Hafenbecken (`baden`). Nicht im Plan: Betriebshof, Kulisse, Personalparkplatz, Serviceeingänge, Unterkünfte.

**Wege:** Je Weg ein Ort mit dem Rechteck um die ganze Linie (`gasse`) und je Teilstück ein Bereich mit knappem Rechteck (`gassenstueck`, `teil` = der Weg, gleicher Name). Die Anzeige nennt den kleinsten Ort.
Zweimal vergebene Namen heißen `-1` und `-2` (Seitengasse Reich der Maschinen, Hafenstadt, Dschungelabenteuer).

**Plätze:** Kesselplatz, Dorfplatz, Tempelplatz, Hansaplatz haben einen Umriss in der JSON. Der Fabrikhof ist der Hof der Mini-Fabrik (gleicher Umriss, 1.266 m²). Der Verteilerplatz hat keinen Umriss:
gemessen als das Pflaster hinter dem Stahltor, auf dem ein Kreis von 11 Feldern Durchmesser Platz hat (`spiel.verteilerplatz()`): 1.801 Felder = 2.951 m², Auftrag 3.027 m² (−2,5 %).

## Notgassen

Keiner der zehn Notausgänge hing im Raster der JSON am begehbaren Netz (vier liegen auf `#`, sechs auf `T`). Regeln in `spiel.notgassen()`:

- 3 Felder breit (3,84 m; zwei Felder wären 2,56 m). Gesucht wird der Weg eines Blocks von 3 × 3 Feldern.
- **Innen:** vom Durchlass im Zaun zum nächsten Pflaster im Park (hinter dem Stahltor; der Betriebshof zählt). Die Gasse bleibt im Park (Umrisse der Bereiche mit einem Feld Saum) und hält ein Feld Abstand zu allem, was vor dem Zaun begehbar ist.
- **Außen:** vom Durchlass durch den Zaunstreifen bis vor den Zaun (Ringstraße oder Rasen).
- Nie durch Wasser, nie durch ein Feld im Umriss eines benannten Orts (alle Arten außer `zone`, `platz`, `parken`; Ausnahme: Notausgang 3 und 4), nie durch ein Türfeld, nie näher als 2 Felder an einer Schiene im Freien, die tiefer als 5 m läuft. Jede Gasse für sich (ein Feld Abstand zur nächsten).
- Kosten: `T` 1, `#` 1,25. Gemessen an den acht Gassen ohne 3 und 4: Mit 1,25 sind sie so lang wie die kürzesten überhaupt (zusammen 572 m), brauchen aber 584 statt 739 Felder Baumasse. Mit 2 wären es 622 m und 301 Felder Baumasse.
- Die Stelle `notausgang` bleibt, wo die JSON sie nennt. Liegt sie in einem benannten Gebäude, sitzt der Durchlass bis zu zwei Felder daneben.

Ergebnis: **zehn Gassen, 637 m, jeder Ausgang hat eine.** Notausgang 3 und 4 liegen an der Außenwand des Hafenhotels, dessen Umriss als Band an der Bereichsgrenze entlangläuft: Kein Weg hinein kommt ohne das Hotel aus.
Ihre Gassen laufen zwischen zwei Häusern der Hotelzeile hindurch (`spiel.DURCH`, nur diese beiden, im Test gezählt): Notausgang 4 23,0 m bis zum Hansaplatz (44 Felder Hotel), Notausgang 3 42,2 m bis zur Teergasse
(47 Felder Hotel), davon 20 Felder als Steg über den Kanal der Hafenrundfahrt. Das Bild zeigt beide als Hafengasse mit Laternen und Schild, die Brücke mit Geländer.
Notgasse 8 läuft an der Ostwand des Polarhotels entlang und dann zwischen Hotel und Polarlichterhalle durch die Baumasse, die beide verbindet (in der JSON unbenannt: Der Umriss des Hotels endet bei Feldzeile 252, der der Halle beginnt bei 258).
Die Notausgänge sind auf der Karte offen: Wer hingeht, kann hinaus und herein. Sperren kann der Rahmen ein Feld nicht (siehe unten).

## Festes auf begehbaren Feldern

Sebi will nicht über Autos laufen. Was als fester Körper gezeichnet ist und die Mitte eines Felds verdeckt, ist auf der Spielkarte fest (`T`), auch wenn die JSON dort Boden hat. Jeder Zeichner nennt seine Felder selbst
(`fest()`), gezeichnet und gesperrt wird aus denselben Zahlen; `festes.py` sammelt sie, der Test zählt sie je Grund:

| Grund | Felder | Was |
|---|---|---|
| `auto` | 9.956 | geparkte Wagen. Die Stellplätze sind dafür auf zwei Felder gerückt, jeder Wagen steht mittig auf einer Spalte, daneben bleibt ein Feld frei |
| `insel` | 2.152 | Pflanzinseln zwischen den Stellplätzen |
| `saeule` | 167 | Ladesäulen, Automaten, Stützen der Solardächer |
| `einlass`, `gitter` | 64, 40 | Pfeiler, Drehkreuze, Taschentische und Scanner der drei Eingangsachsen; Leitgitter, dazu Querstangen in den zwei Spalten zwischen den äußeren Torpfeilern und den Häusern. Durchgänge zwischen zwei Säulen: zwei Felder |
| `bus`, `wartehaus` | 54, 48 | drei Busse, drei Wartehäuschen |
| `turm`, `karussell`, `wasserspiel` | 82, 38, 16 | Fabrikhof. Ein Kletterturm ist fest, so hoch er im Bild steht (Grundriss und Deck), nicht nur auf seinem Grundriss |
| `stahltor`, `lok` | 40, 9 | Türme des Stahltors, soweit sie auf den Weg reichen; Dampflok an der Drehscheibe |
| `stand`, `feuerschale` | 60, 7 | 15 Verkaufsstände zu 2 × 2 Feldern, Feuerschalen |
| `tasche` | 66 | von Festem eingeschlossene Felder |

- Begehbar bleiben: Flaches (Zahnradplatten, Kompass, Landeplatz, Zebrastreifen, Gleise), Kleines auf Feldecken (Laternen, Poller, Fässer, Baumstämme) und die Stellen `sitz` (dort sitzt eine Figur am Tisch).
- Geprüft: alle 61 Türen, 27 Kulissentüren, 89 Orte, Sammelplätze und Notgassen vom Start aus erreichbar; keine Fahrspur und keine Gasse abgeschnitten; ein Paar nebeneinander kommt überall hin, wo es vorher hinkam, außer in die Lücken zwischen
  zwei Autos und in 20 einzelne Nischenfelder. Engste Stelle der 27 Wege: 3,5 m. Ein Paar kommt auch an alle 61 Türen, an alle 27 Kulissentüren und durch alle zehn Notgassen (Test „Vor den Türen“).
- **Gemessen am Bild:** Wo die Lage eines Körpers in Pixeln gerechnet ist (Spielgeräte im Fabrikhof, Torpfeiler, Einlass, Türme des Stahltors), zeichnet `festes.py` ihn auf leeren Grund und liest ab, welche Feldmitten er deckt (`gemessen()`, `PROBEN`).
  Was gedeckt und trotzdem begehbar ist, steht in `festes.json` unter `unter` und als Liste `UNTER` im Test: fünf Felder unter zwei Hängebrücken und der oberen Hälfte der blauen Rutsche, sonst keins. Gegenprobe mit der Liste von vorher: 23 Felder im Fabrikhof, 12 in den Torpfeilern.
- **Solardächer** sind durchscheinend (dünne Rahmen, Glas mit 29 % Deckung), man sieht Autos und Gruppe darunter; die Stützen stehen auf festen Feldern.

## Messwerte (29.12.2026)

- **Raster:** 299.058 von 313.600 Feldern gleich der JSON; anders sind 1.651 Felder Notgasse, 12.799 Felder Festes, 61 Türzeichen, 27 Kulissentüren, 4 Startfelder. Kein weiteres.
- **Türen:** 61 mit den Namen der JSON, jede grenzt an ein Gebäudefeld, jede vom Start aus erreichbar. 61 Kulisse, 0 mit `enter`.
- **Kulissentüren:** 27 (Zeichen 62 bis 88 der Legende) führen in die Servicegänge `park-gaenge`: je ein festes Feld am Rand eines Bauwerks, Tabelle unten, Einzelheiten in `docs/park/gaenge.md`.
- **Zu Fuß:** 146.172 begehbare Felder (239.488 m²), ein zusammenhängendes Netz. `F.gitter` sieht dieselben Felder, die 61 Türfelder und die 27 Kulissentüren.
- **Zählung:** 18 Defibrillatoren, 12 Tourniquet-Spender, 10 Notausgänge, 4 Sammelplätze, 6 Sektortore, 2 Serviceeingänge, 15 Stände, 27 Wege, 6 Plätze, 11 Unterkünfte, 18 Toiletten, 4 Informationen, 2 medizinische Stationen. Lage jeweils gleich der JSON (ein Hundertstel Feld Rundung).
- **Gebäude:** 69 Orte mit Höhe, keine Überschneidung untereinander. Flächen und Anlagen ohne Höhe decken sich: Hafenhotel / Sturmbucht 11 m², Leuchtturm im Hafenbecken 215 m², Hafenbecken / Hafenrundfahrt 39 m², Schaltzentrale auf dem Kesselplatz 390 m².
- **Bauten der Tabellen:** 84 von 84 mit der Mitte im Rechteck des gleichnamigen Orts, Höhen gleich.
- **Flächen:** Umrisse im Raster gegen `flaeche_m2`: größte Abweichungen Zentralwerkstatt 447 statt 482 m², Stahltor 197 statt 211 m², Hafenkneipe 211 statt 198 m², Energiezentrale 452 statt 424 m². Bereiche: 51.528 statt 51.622, 37.519 statt 37.530, 55.615 statt 55.611, 27.810 statt 27.819, 6.211 statt 6.234 m².
- **Pflaster in den vier Welten:** 14.745 Felder = **24.158 m²**, Auftrag 24.600 m², **−1,8 %** (−442 m²). Maschinen 9.440, Hafen 6.010, Dschungel 6.355, Polar 2.353 m². Dazu 53 Türfelder (87 m²). Auf der Spielkarte mit Notgassen und ohne Festes 26.113 m².
  Darin sind 145 Felder (238 m²) Vorplatz vor dem Stahltor, die im Umriss des Reichs der Maschinen liegen. Spanne im Test: 5 %.
- **Unbenanntes Pflaster:** Der Kai rund ums Hafenbecken (1.003 Felder, 1.643 m²) gehört zu keinem der 27 Wege und zu keinem Platz.
- **Engste Stelle je Weg** (Sehne quer zur Linie, alle 0,25 Felder): kleinster Wert **3,5 m** neben einem Verkaufsstand (ohne die Stände 4,2 m, Zugang Pyramide). **Keine Stelle unter 3,5 m.** Alle 27 Werte gibt der Test aus.
- **Linie neben dem Pflaster:** Auf neun Stücken (1 bis 9 m) liegt die Linie des Auftrags in einem Gebäude: Dampfgasse, Schlackengasse, Ventilgasse und Kohlengasse beginnen oder enden in der Schaltzentrale mitten auf dem Kesselplatz; Gletscherspalte und die vier Zugänge enden hinter der Tür.
- **Unterkünfte, Abstand der Stelle zur wahren Lage:** Maschinenkammer 50,5 m (vor der Tür der Gießhalle), Herz der Pyramide 41,3 m, Grabkammer 14,1 m (vor der Tür der Pyramide), Eishöhle 113,5 m (vor der Tür der Polarlichterhalle), Kanalgrotte 18,2 m, Wasserfall 13,3 m, Unterwasserkapsel 12,9 m, Untergrundgrotte 9,8 m, Dschungelversteck 5,4 m, Wurzelhöhle 5,4 m, Wasserfallgrotte 2,0 m.
  Die Wasserfallgrotte (340/188 m) liegt laut JSON im Umriss der Toiletten Ahnenpfad.
- **Anzeige des Orts:** Auf 10.894 Pflasterfeldern an einem der 27 Wege nennt das kleinste Rechteck zu 81,5 % den richtigen Weg, zu 8,2 % einen anderen Weg, zu 10,3 % ein Gebäude oder einen Platz daneben.

## Größe im Rahmen (`node --expose-gc tools/park/groesse.mjs`, Rechner unter Fremdlast, Werte schwanken um ein Viertel)

| Was | Messwert |
|---|---|
| `park.gen.js` Karte / Orte | 343 kB / 121 kB |
| Karte laden / im Speicher | 4 bis 5 ms / 1,6 MB |
| Orte laden / im Speicher | 4 bis 5 ms / 1,3 MB |
| `F.gitter` (begehbar je Feld, Taschen unter 30 Feldern) | 15 bis 18 ms |
| Wegsuche Parkplatz Südwest → Hansaplatz (`F.reiseweg`, `F.wegVon`) | 20 bis 28 ms, 469 Felder, 663 m |
| Wegsuche Parkplatz Südwest → Sammelplatz Nord | 25 bis 29 ms, 824 m |
| dieselbe Suche noch einmal | 0 ms (Zwischenspeicher) |
| Puffer der Wegsuche | 6 bis 11 MB, bleiben liegen |
| Spielzustand der Engine (`createQuest`) | 21 bis 27 ms, **15 bis 17 MB** (fünf Felder zu 8 Byte je Kartenfeld) |
| Licht bei Nacht (`lichtquellen`) | 17 bis 26 ms, 439 Lampen |
| Türliste der Jagd (`js/ibiza/welt.js` 232: jedes Feld gegen jedes Zeichen der Legende), einmal je Flucht | 20 ms |
| Prozess am Ende | 73 bis 93 MB Heap |

Zum Vergleich: Stadtkarte 435 × 390 = 169.650 Felder, 212 kB; `park` hat 313.600 Felder.

## Was der Rahmen nicht kann (nichts davon ist im Code umgangen)

1. **Seite der Welt.** `K.fern(id)` (`js/ibiza/kern.js` 71) kennt nur `stadt`. `park` zählt damit als Anlage: Kopfzeile, Warteziele, Programm, Durchsagen und „Man hört“ des Hotels gelten dort (`js/ibiza/wege.js` 82 `STADTPAKETE`, `Wege.hier`). Die Ladetafel nennt als Ort „Playa Rüther“ (`js/app.js` 1839 `tafelOrt`).
2. **Tür mit Ziel, das es noch nicht gibt.** Siehe „Türen ohne Ziel“. Es gibt nur Kulisse oder offene Tür.
3. **Orte sind Rechtecke.** Die fünf Bereiche sind Vielecke, ihre Rechtecke überlappen (Maschinen 110/225 bis 351/390, Hafen 105/62 bis 258/267). `K.gilt({ ort: 'park.hafen' })` ist auch im Norden des Reichs der Maschinen wahr. Der genaue Bereich je Feld steht in `karte.zonen`, der Rahmen liest ihn nicht (`js/ibiza/welt.js` 485 bis 505 rechnet nur mit `rect`).
4. **Felder sperren.** Notausgang und Sektortor sind begehbares Pflaster. Ein Feld, das die Welt zur Laufzeit schließt und öffnet (Tor zu in 8 Sekunden, Notausgang nur bei Alarm), gibt es auf Zusatzkarten nicht; Legendenobjekte sind immer fest oder immer Tür.
5. **Wasser bei Nacht.** `lichtquellen` (`js/ibiza/licht.js` 62 bis 66) hält jede Wasserfläche unter 1.500 Feldern ohne Kartenrand für ein Schwimmbecken: Kanäle, Sturmbucht und der See der Pyramide (2.556 Felder) leuchten wie Becken, das Hafenbecken (1.735 Felder) gilt als Meer.
6. **Stellen nur an begehbarem Boden** (`test/ibiza-welt/zusatzkarten.test.mjs` 65 bis 71): Die elf versteckten Unterkünfte stehen deshalb nicht an ihrer wahren Lage.
7. **`teil` reicht eine Ebene weit** (`js/ibiza/kern.js` 78): `stellen('park', art)` sammelt die Stellen der Orte, nicht die der Wegstücke. Darum tragen Wegstücke keine Stellen.
8. **Service Worker.** `sw.js` ist nicht neu erzeugt (Vorgabe), `js/quest/karten/park.gen.js` und `js/ibiza/orte/park.gen.js` fehlen in seiner Liste, bis `python tools/make_sw.py` läuft.
9. **Speicher.** Die Engine legt je Karte fünf `Float64Array` über alle Felder an (`js/quest/engine.js` 508 bis 515): 12,5 MB für `park`, auch wenn dort nie Gas, Rauch oder Gestank vorkommt.

## Bilder: Backstraße (`tools/park/`, Stand 29.12.2026)

`render.py` setzt die Karte aus Geometrie, Kulissenhäusern und Bausteinen zusammen, je Bereich zeichnet eine Datei `v_<bereich>.py` (mit ihren Teildateien) das Besondere. Anleitung, Schnittstelle und Regeln: `tools/park/NOTES.md`.

| Befehl (vorher `export PYTHONIOENCODING=utf-8`) | Was | Dauer |
|---|---|---|
| `python tools/park/bake.py all 3` | Festes sammeln, ganze Karte, `js/ibiza/park/licht.gen.js`, danach Spielkarte mit `bake` | 450 s (drei Prozesse, Rechner ausgelastet) |
| `python tools/park/bake.py teil X0 Y0 X1 Y1 4` | nur die Blöcke (64 × 64 Felder), die das Rechteck in Feldern schneidet; gröbere Stufen, Licht und Spielkarte ganz | rund 100 s für einen Block |
| `python tools/park/bake.py grenzen 3` | nach `all`: 144 Streifen quer über alle Blockgrenzen neu gerechnet und mit den gebackenen Bildern verglichen, jeder Pixel | 162 s |
| `python tools/park/bake.py stufen` | nach `all`: Farben der Stufen 1 bis 4 gegen Stufe 0, Farbsprünge an den Grenzen der Bildstücke gegen ihre Mitte | rund 60 s |
| `python tools/park/bake.py naht` | 20 Stellen, überlappende Fenster verglichen (ohne gebackene Bilder) | 45 s |
| `python tools/park/bake.py view X Y W H [zoom] [datei] [plan]` | Ausschnitt ansehen, `vorlage` legt die Draufsicht daneben | 8 bis 20 s |

`teil` holt die Lichter der übrigen Blöcke aus dem Temp-Ordner (`park-licht-*.json`, legt `all` an); fehlen sie, rechnet es sie nach. Wer Geometrie ändert, lässt zuerst `spiel.schreibe_notgassen()` (nur wenn sich die Notgassen ändern sollen), `festes.py` und `spiel.py`, dann `all` laufen.

**Ergebnis:** 17.920 × 17.920 Pixel, 5 Stufen, **2.896 Bildstücke, 107,9 MB** in `art/ibiza/in-park/` (1.664 `base`, 1.232 `top`). Nachtlicht: 14.036 Fenster, 1.579 Lichter, 10 Kerzen, 177 kB. `test/park/bild.test.mjs` hält Vollständigkeit und 110 MB fest.
Zwei `top`-Stücke (`top-0-29-28`, `top-0-6-29`) sind ganz durchsichtig, je 52 Byte: Dort lag beim ersten Bake noch etwas. `bake.py` löscht keine Datei, es überschreibt sie durchsichtig; ein neuer Ordner hätte sie nicht.

**Größe:** Der erste Bake hatte 148,7 MB: Stufe 0 nur 48 MB (Pixelkunst mit 16 bis 1.000 Farben je Stück), Stufe 1 aber 62 MB, weil das Mitteln zehntausende Zwischenfarben erfindet. Alle Stufen bleiben verlustfrei gepackt.
Eine Palette je Stück (bis 28.12.2026) sparte zwar am meisten (88,6 MB), ließ aber jede Stückgrenze als Farbsprung stehen und verfärbte seltene Farben (Ringstraße, Autos, Waldwege, Polarhotel). Jetzt gilt überall dieselbe Regel:
Jeder Farbkanal der Stufen 1 bis 4 wird gerundet, in Stufe 1 auf Zehner, in 2 auf Achter, in 3 auf Fünfer, in 4 auf Vierer (`bake.RUNDEN`), die Mitte zur geraden Zahl, damit keine Stufe heller wird als die andere. Gleiche Farbe bleibt gleiche Farbe, egal in welchem Stück.
Gemessen mit `bake.py stufen` (mittlere Farbe je Feld gegen Stufe 0; Sprung von Feld zu Feld an den Grenzen der Stücke gegen die Mitte der Stücke):

| Stufe | Farbsprung Grenze / Mitte vorher | jetzt | Sprünge über 10, Grenze / Mitte vorher | jetzt | Felder mit Farbstich über 8 vorher | jetzt |
|---|---|---|---|---|---|---|
| 1 | 1,75 / 1,09 | 1,16 / 1,13 | 1,76 / 0,53 % | 0 / 0 % | 1.431 | 0 |
| 2 | 3,05 / 2,27 | 1,46 / 1,55 | 4,31 / 2,62 % | 0 / 0 % | 4.255 | 4 |
| 3 | 4,51 / 3,45 | 1,65 / 1,63 | 9,78 / 5,94 % | 0 / 0 % | 9.129 | 15 |
| 4 | 6,94 / 5,19 | 2,08 / 2,21 | 22,14 / 11,70 % | 0,09 / 0,04 % | 19.616 | 11 |

**Türen in die Servicegänge:** Alle 27 Kulissentüren sind gezeichnet (`k_kulisse.py`, Schritt `kulissen`): aus dem Stoff der Welt (Ziegel, Planken, Quader mit Moos, Bohlen unter Eis, Blech), zu erkennen an Fuge, Lichtspalt, Kartenleser mit grünem Punkt und Gummimatte; die vier Lifte haben zwei Flügel.
Liegt der Boden im Norden (neun Türen), sieht man die Türseite des Hauses nicht: Dort liegt ein Abgang mit halb offener Klappe. Vier Türen sind verlegt, weil sie unter Schienen, Stahltor oder Verbindungsgang lagen (`gaenge_plan.UEBERDACHT`, `_schiene_darueber`): Kesselhaus 272/330, Dampfkessel 231/308, Haupteingang 286/380, Polarhotel 425/251.

**Besuchertüren:** Alle 61 sind im Bild als Eingang zu erkennen. 47 haben einen Vorbau (`k_eingang.py`, letzter Zeichenschritt, vor Schienen und Rohrbrücken): erleuchtete Doppeltür im Türfeld, Vordach im Stoff der Welt, Tafel mit
Bildzeichen, zwei Lampen, Läufer und Lichtschein in Gehrichtung. Das sind alle Türen auf Nord- und Schmalseiten und zwölf in schrägen Südfassaden. Bei drei Türen führt der einzige Weg nach Norden (Polarlichterhalle, Kassen, Medizinische
Station 1): Dort sieht man den Vorbau von hinten, Tafel und Lampen zeigen zur Kamera, der Läufer führt nach oben weg. Die übrigen 14 haben ein Portal in der Fassade. Die Winkel auf dem Läufer zeigen zur Tür.
**Wohin eine Tür führt**, steht einmal, in `karte.hinaus()`: Bild (Läufer) und Spiel (Schlange, Treffpunkt) fragen dieselbe Regel, nach Norden nur bei den drei Türen ohne anderen Weg. Vorher hatten beide eine eigene, an 13 Türen lag die Schlange unter dem Vordach.
Die zwei Felder nördlich einer Tür (Vordach und Tafel) sind für alle Stellen der Karte gesperrt. Leinen, Lampenketten, Rohrbrücken und Baumkronen halten Abstand zu Tür, Tafel und Läufer (`karte.tuerfrei()`).

**Häuser:** 506 Kulissenhäuser (Maschinen 254, Hafen 177, Dschungel 57, Polar 18). Gemessen waren 721; 161 „Stein“-Häuser des Dschungels sind Felsmassive an derselben Stelle, 49 der Polarwelt Eisschollen mit Tannen (so zeigt es die Draufsicht), fünf stehen Schacht, Helix und der Polarwelt im Weg.
Häuser unter einer Bahn enden 1,5 m tiefer als die Schiene (`render._bahn_ueber`).

### Im Browser (29.12.2026, Firefox über Playwright, 412 × 780, doppelte Auflösung)

- Nach der zweiten Nachbesserung: dreizehn Stellen (Fabrikhof, Mini-Fabrik, Einlass, Polarlichterhalle, sieben Warteplätze vor Türen). Ein Tipp in den Zeltturm, auf einen Torpfeiler und auf eine Querstange führt daneben, die Gruppe steht zu dritt vor der Kulissentür 400/258, Konsole ohne Fehler.
- Nach der ersten Nachbesserung: zwölf Stellen angesehen (Parkplatz, Einlass, Bushalt, Fabrikhof, Brücke und Gasse der Notausgänge 3 und 4, sechs Türen), unter einem Solardach hindurch und zwischen den Autos gelaufen: Gruppe bleibt sichtbar, Konsole ohne Fehler.
- Gelaufen an Verteilerplatz, Kesselplatz, Hafenbecken, Dorfplatz: Konsole ohne Fehler, keine fehlende Datei. Kulissentür an der Kantine führt hinunter. Ganz herausgezoomt und „Plan“ zeigen die ganze Karte.
- Bildrate beim Laufen 34 bis 36 Bilder/s, Median 30,9 ms, höchstens 34 ms. Das ist der Takt des Testbrowsers (leere Seite: Median 30,6 ms; Stadt und Resort im selben Lauf 33 bis 37). Ohne diese Bremse (`layout.frame_rate` 1000): Park 111 bis 172, Stadt 123 bis 152, Resort 118 bis 162 Bilder/s. Auf einem Handy ist nichts gemessen.

### Bekannte Schwächen der Bilder

- **Alle Bereiche:** Das Nachtlicht liegt nur als Daten vor; `js/ibiza/bild/stadt.js` liest fest `../stadt/licht.gen.js`, für `park` gibt es keine Bildschicht. Nachts leuchten bis dahin nur die Stellen des Ortsverzeichnisses. Dampf, Feuer, Wasser stehen still. Über Häusern fehlen Stützen der Bahnen.
- **Verdeckte Felder unter Bögen:** Wer unter einem Tor durchgeht, ist dort nicht zu sehen: Kühlhaustor (43 Felder ganz verdeckt), Tunnel zur Schlucht (21), Schmugglertor (14), Stahltor (10), Eisbogen vor der Polarlichterhalle (9), Wurzeltunnel (4). Darunter liegen die Treffpunkte der fünf Tore
  und fünf der acht Warteplätze der Polarlichterhalle (der vierte bis achte). Zur Hälfte oder mehr verdeckt sind außerdem: Treffpunkt der Schlackengasse (Rohrbrücke), je ein hinterer Warteplatz an Dampfkessel, Gießhalle, Information Maschinen und Toiletten Kohlengasse, vier Sitzplätze, die Theken von Dampfkessel und Kassen, drei Stellen `stand`. Der erste Warteplatz ist an allen 61 Türen zu sehen.
- **Reich der Maschinen:** Der Fabrikhof ist im Raster ganz begehbar; Türme, Karussell und Wasserspiel sind fest (`festes.py`), unter Rutschen und Kletternetz geht man durch. Der Verteilerplatz ist offener als in der Draufsicht (dort stehen Häuser, das Raster hat Pflaster). An der Grenze zu Hafen und Polar wechselt der Hofboden an einer geraden Linie.
- **Hafenstadt:** Die Markthalle wirkt nur nach Süden offen. Die Turmgondel fehlt (Laufzeit). Der Leuchtturm steht in Schrägsicht, die Vorlage zeigt ihn von oben.
- **Dschungel:** Kein sichtbarer Zugang zu „Hinter dem Wasserfall“, Wasserfallgrotte und Grabkammer. Beide Tunnel sind zwischen Bögen und Wurzeln oben offen (sonst sähe man die Figuren nicht).
- **Polarlichterwelt:** Zwei Häuser der Draufsicht am Dorfplatz (409/226 und 409/248) fehlen, sie stehen nicht in der JSON. Ein Verkaufsstand steht auf dem Bohlenlauf (350,8/236,7). Der Stand vor der Halle (403,9/257,8) steht ein Feld weiter westlich auf 402 bis 403/256 bis 257, die zwei Notfallkästen links daneben (die JSON stellt sie in den Stand): Die Tür 406/258 und die Kulissentür 400/258 sind beide zwei Felder breit frei.
- **Umland und Betriebshof:** Die Zufahrt des Hotelparkplatzes endet ein Feld vor der Ringstraße. Neben der Karte zeigt die Ansicht das Meerblau des Resorts (`theme: 'ibiza'`).

## Was fehlt

- **Innenräume.** Keine der 61 Türen führt irgendwohin; `park-<kennung>` gibt es für keine.
- **Ebene der Servicegänge:** gebaut, siehe `docs/park/gaenge.md`.
- **Am Handy angesehen:** nein. Im Browser (Firefox, 412 × 780, doppelte Auflösung) am 29.12.2026: siehe „Im Browser“.
- **Größe der Figuren** (`unitScale`): nicht gesetzt (1, wie in den Innenräumen mit 1,2 m je Feld; Resort und Stadt haben 1,2 bei 2,5 und 2 m je Feld).
- **`test/ibiza-welt/langlauf.test.mjs`, „Urlaub 13“, schlägt fehl, seit `park` eingetragen ist**, und zwar auf dem jetzigen Stand an der Zahl der Arten: Der Bot findet 27 Aktivitäten in 18 Arten, verlangt sind 24 in 20 (`langlauf.test.mjs` 22); Gespräche ohne Ende gibt es keine mehr (`sackgassen` leer). Gesamtlauf des Bestands (3.230 Tests, auf einem Zwischenstand der Stellen): 3.229 bestanden. Auf dem Endstand neu gelaufen: `zusatzkarten`, `seite`, `rahmen` (23 von 23), die Tests, die die Zusatzkarten lesen (`bot`, `entdecken-orte`, `entdecken-tiere`, `fahndung-suche`, `figuren`, `stadt-karte`, `tunnel-karte`, `test/ibiza.test.mjs`: 67 von 67) und `langlauf` (3 von 4).
  Der Bot zieht seine Abstecher aus allen Orten der Zusatzkarten (`test/ibiza-welt/bot.mjs` 15); mit 239 Orten mehr läuft er einen anderen Weg.
  Auf einem früheren Stand der Stellen blieb er dabei auf der Karte `out` (Feld 85/18, Urlaubsminute 830) in einem Gespräch hängen: Das Hausverbot (`js/ibiza/laeden/handel.js` 130) hat keine eigene Wahl, „In die Tasche greifen“ (`js/ibiza/einbruch/finger.js` 118) landet wieder im selben Gespräch.
  Ohne `park` (Stand d5aa0a12) läuft der Test durch, auch mit den Startwerten 14 bis 17. Nicht angefasst: `test/ibiza-welt/*`, die Pakete `laeden` und `einbruch`.
- **Fehler in `docs/park/STAND.md`:** Die Zeile „Wasserfallgrotte (kapsel, 1500 Euro, 329/181)“ nennt die Lage von „Hinter dem Wasserfall“; laut JSON und Auftrag liegt die Wasserfallgrotte bei 340/188. Die Zeile schreibt `tools/park/stand.py`.
- **Vorlage:** `park-quelle/draufsicht.webp` misst 3.840 × 3.840 Pixel (6,857 Pixel je Feld), nicht 2.000 × 2.000.

## Tabellen

<!-- tabellen:anfang (schreibt tools/park/spiel.py, nicht von Hand ändern) -->

### Türen (61) und ihr späteres Ziel

| Feld | Tür | Ort | Ziel, sobald es den Innenraum gibt | jetzt |
|---|---|---|---|---|
| 170/287 | Eingang Gießhalle · Der Sturz der Maschine | `park.giesshalle` | `park-giesshalle` | Kulisse |
| 297/367 | Eingang Turbinenhalle · Multi-Launch Coaster | `park.turbinenhalle` | `park-turbinenhalle` | Kulisse |
| 221/218 | Eingang Die Schmugglergrotte | `park.schmugglergrotte` | `park-schmugglergrotte` | Kulisse |
| 330/163 | Eingang Die Pyramide | `park.pyramide` | `park-pyramide` | Kulisse |
| 406/258 | Eingang Polarlichterhalle | `park.polarhalle` | `park-polarhalle` | Kulisse |
| 155/139 | Eingang Hafenhotel | `park.hafenhotel` | `park-hafenhotel` | Kulisse |
| 411/235 | Eingang Hotel Polarforschungsstation | `park.polarhotel` | `park-polarhotel` | Kulisse |
| 357/366 | Eingang Verwaltung | `park.zentrale` | `park-zentrale` | Kulisse |
| 400/366 | Eingang Mitarbeiterkantine | `park.kantine` | `park-kantine` | Kulisse |
| 424/366 | Eingang Zentralwerkstatt | `park.werkstatt` | `park-werkstatt` | Kulisse |
| 447/363 | Eingang Sanität · Parkfeuerwehr | `park.sanitaet` | `park-sanitaet` | Kulisse |
| 357/386 | Eingang Anlieferung · Rampe zum Zentrallager | `park.lager` | `park-lager` | Kulisse |
| 407/376 | Eingang Energiezentrale · Wäscherei | `park.energie` | `park-energie` | Kulisse |
| 254/396 | Eingang Kassen · Gästeservice | `park.kassen` | `park-kassen` | Kulisse |
| 305/396 | Eingang Medizinische Station 1 | `park.medizin-1` | `park-medizin-1` | Kulisse |
| 323/91 | Eingang Station Die Rache der Inka | `park.inka-station` | `park-inka-station` | Kulisse |
| 420/190 | Eingang Station Familienachterbahn | `park.familien-station` | `park-familien-station` | Kulisse |
| 240/363 | Eingang Mechanikerladen | `park.mechanikerladen` | `park-mechanikerladen` | Kulisse |
| 266/336 | Eingang Schornstein-Lounge | `park.schornstein-lounge` | `park-schornstein-lounge` | Kulisse |
| 241/319 | Eingang Der Dampfkessel | `park.dampfkessel` | `park-dampfkessel` | Kulisse |
| 270/314 | Eingang Kesselhaus | `park.kesselhaus` | `park-kesselhaus` | Kulisse |
| 226/350 | Eingang Toiletten Maschinen | `park.wc-ma` | `park-wc-ma` | Kulisse |
| 169/172 | Eingang Kapitänskajüte | `park.kapitaenskajuete` | `park-kapitaenskajuete` | Kulisse |
| 210/207 | Eingang Markthalle am Kai | `park.markthalle` | `park-markthalle` | Kulisse |
| 152/183 | Eingang Hafenkneipe | `park.hafenkneipe` | `park-hafenkneipe` | Kulisse |
| 165/236 | Eingang Die Schiffskammer | `park.schiffskammer` | `park-schiffskammer` | Kulisse |
| 201/176 | Eingang Kontorhaus · Anleger Hafenrundfahrt | `park.kontorhaus` | `park-kontorhaus` | Kulisse |
| 158/236 | Eingang Station Sturmbucht | `park.rafting-station` | `park-rafting-station` | Kulisse |
| 186/227 | Eingang Eiskiosk am Leuchtturm | `park.eiskiosk` | `park-eiskiosk` | Kulisse |
| 194/154 | Eingang Toiletten Hafen | `park.wc-ha` | `park-wc-ha` | Kulisse |
| 294/189 | Eingang Dschungelcamp | `park.dschungelcamp` | `park-dschungelcamp` | Kulisse |
| 277/133 | Eingang Expeditionscafé | `park.expeditionscafe` | `park-expeditionscafe` | Kulisse |
| 306/150 | Eingang Station Dschungel-Schweber | `park.schweber-station` | `park-schweber-station` | Kulisse |
| 363/201 | Eingang Toiletten Dschungel | `park.wc-ds` | `park-wc-ds` | Kulisse |
| 364/244 | Eingang Polarimbiss · Forscherlunch | `park.polarimbiss` | `park-polarimbiss` | Kulisse |
| 381/227 | Eingang Arktisches Café | `park.arktisches-cafe` | `park-arktisches-cafe` | Kulisse |
| 381/239 | Eingang Die Arktisstation | `park.arktisstation` | `park-arktisstation` | Kulisse |
| 348/254 | Eingang Restaurant Forschungsstation | `park.forschungsstation` | `park-forschungsstation` | Kulisse |
| 185/299 | Eingang Wartebereich Der Sturz der Maschine | `park.warte-dive` | `park-warte-dive` | Kulisse |
| 291/347 | Eingang Wartebereich Volldampf | `park.warte-mlc` | `park-warte-mlc` | Kulisse |
| 266/282 | Eingang Premium-Lounge | `park.premium-lounge` | `park-premium-lounge` | Kulisse |
| 254/346 | Eingang Information Maschinen · Kinderwarteraum | `park.info-ma` | `park-info-ma` | Kulisse |
| 151/218 | Eingang Information Hafen · Kinderwarteraum | `park.info-ha` | `park-info-ha` | Kulisse |
| 335/194 | Eingang Information Dschungel · Kinderwarteraum | `park.info-ds` | `park-info-ds` | Kulisse |
| 391/250 | Eingang Information Polar · Kinderwarteraum | `park.info-po` | `park-info-po` | Kulisse |
| 381/192 | Eingang Medizinische Station 2 | `park.medizin-2` | `park-medizin-2` | Kulisse |
| 196/306 | Eingang Toiletten Schlackengasse | `park.wc-ma2` | `park-wc-ma2` | Kulisse |
| 306/302 | Eingang Toiletten Kohlengasse | `park.wc-ma3` | `park-wc-ma3` | Kulisse |
| 240/370 | Eingang Toiletten Verteilerplatz | `park.wc-ma4` | `park-wc-ma4` | Kulisse |
| 253/270 | Eingang Toiletten Ventilgasse | `park.wc-ma5` | `park-wc-ma5` | Kulisse |
| 135/176 | Eingang Toiletten Teergasse | `park.wc-ha2` | `park-wc-ha2` | Kulisse |
| 184/119 | Eingang Toiletten Hansaplatz | `park.wc-ha3` | `park-wc-ha3` | Kulisse |
| 234/165 | Eingang Toiletten Netzmachergasse | `park.wc-ha4` | `park-wc-ha4` | Kulisse |
| 289/202 | Eingang Toiletten Schlucht | `park.wc-ds2` | `park-wc-ds2` | Kulisse |
| 392/130 | Eingang Toiletten Tempelring | `park.wc-ds3` | `park-wc-ds3` | Kulisse |
| 265/148 | Eingang Toiletten Ahnenpfad | `park.wc-ds4` | `park-wc-ds4` | Kulisse |
| 371/233 | Eingang Toiletten Dorfplatz | `park.wc-po2` | `park-wc-po2` | Kulisse |
| 196/223 | Eingang Toiletten Hafenbecken | `park.wc-ha5` | `park-wc-ha5` | Kulisse |
| 333/104 | Eingang Toiletten Pyramide | `park.wc-ds5` | `park-wc-ds5` | Kulisse |
| 219/344 | Eingang Toiletten Hinterhof | `park.wc-ma6` | `park-wc-ma6` | Kulisse |
| 343/274 | Eingang Toiletten Polar | `park.wc-po` | `park-wc-po` | Kulisse |

### Kulissentüren zu den Servicegängen (27)

| Feld | Tür | Feld davor | führt nach `park-gaenge` | Abstand zum Zugang darunter |
|---|---|---|---|---|
| 277/192 | Kulissentür Sicherheitszentrale | 278/192 | `park-gaenge.zugang-sicherheitszentrale` (Feld 262/187) | 20.2 m |
| 367/366 | Kulissentür Verwaltung | 367/367 | `park-gaenge.zugang-verwaltung` (Feld 367/361) | 6.4 m |
| 390/366 | Kulissentür Mitarbeiterkantine | 390/367 | `park-gaenge.zugang-mitarbeiterkantine` (Feld 390/361) | 6.4 m |
| 396/376 | Kulissentür Energiezentrale | 396/375 | `park-gaenge.zugang-energiezentrale` (Feld 396/381) | 6.4 m |
| 371/376 | Kulissentür Zentrallager | 371/375 | `park-gaenge.zugang-zentrallager` (Feld 371/381) | 6.4 m |
| 176/288 | Kulissentür Gießhalle | 176/287 | `park-gaenge.zugang-giesshalle` (Feld 157/306) | 33.5 m |
| 312/388 | Kulissentür Turbinenhalle | 312/389 | `park-gaenge.zugang-turbinenhalle` (Feld 322/368) | 28.6 m |
| 272/330 | Kulissentür Kesselhaus | 271/330 | `park-gaenge.zugang-kesselhaus` (Feld 274/325) | 6.9 m |
| 231/308 | Kulissentür Dampfkessel | 231/309 | `park-gaenge.zugang-dampfkessel` (Feld 225/307) | 7.8 m |
| 286/380 | Kulissentür Haupteingang | 285/380 | `park-gaenge.zugang-haupteingang` (Feld 280/385) | 10.0 m |
| 156/241 | Kulissentür Sturmbucht | 157/241 | `park-gaenge.zugang-sturmbucht` (Feld 147/237) | 12.6 m |
| 216/220 | Kulissentür Schmugglergrotte | 216/219 | `park-gaenge.zugang-schmugglergrotte` (Feld 223/236) | 22.4 m |
| 217/213 | Kulissentür Markthalle | 217/214 | `park-gaenge.zugang-markthalle` (Feld 215/210) | 4.6 m |
| 180/170 | Kulissentür Kapitänskajüte | 180/171 | `park-gaenge.zugang-kapitaenskajuete` (Feld 180/166) | 5.1 m |
| 163/110 | Kulissentür Hafenhotel | 164/110 | `park-gaenge.zugang-hafenhotel` (Feld 155/106) | 11.4 m |
| 318/94 | Kulissentür Die Rache der Inka | 319/94 | `park-gaenge.zugang-die-rache-der-inka` (Feld 322/85) | 12.6 m |
| 330/168 | Kulissentür Pyramide | 329/168 | `park-gaenge.zugang-pyramide` (Feld 350/161) | 27.1 m |
| 289/193 | Kulissentür Dschungelcamp | 289/192 | `park-gaenge.zugang-dschungelcamp` (Feld 295/194) | 7.8 m |
| 415/189 | Kulissentür Familienachterbahn | 415/190 | `park-gaenge.zugang-familienachterbahn` (Feld 418/180) | 12.1 m |
| 400/258 | Kulissentür Polarlichterhalle | 400/257 | `park-gaenge.zugang-polarlichterhalle` (Feld 393/281) | 30.8 m |
| 425/251 | Kulissentür Polarhotel | 425/252 | `park-gaenge.zugang-polarhotel` (Feld 430/248) | 7.5 m |
| 359/243 | Kulissentür Polarimbiss | 359/242 | `park-gaenge.zugang-polarimbiss` (Feld 367/248) | 12.1 m |
| 437/354 | Kulissentür Sanität | 437/353 | `park-gaenge.zugang-sanitaet` (Feld 437/358) | 5.1 m |
| 191/335 | Kulissentür Fahrzeuglift Reich der Maschinen | 191/336 | `park-gaenge.lift-maschinen` (Feld 186/326) | 13.2 m |
| 200/137 | Kulissentür Fahrzeuglift Hafenstadt | 199/137 | `park-gaenge.lift-hafen` (Feld 204/140) | 6.4 m |
| 319/192 | Kulissentür Fahrzeuglift Dschungel | 319/191 | `park-gaenge.lift-dschungel` (Feld 319/195) | 3.8 m |
| 395/350 | Kulissentür Fahrzeuglift Polarlichterwelt | 395/351 | `park-gaenge.lift-polar` (Feld 395/336) | 17.9 m |

### Orte der JSON (89)

| Kennung | Name | Art | Merkmale | Rechteck | Stellen |
|---|---|---|---|---|---|
| `park.maschinen` | Reich der Maschinen | zone | zone, maschinen, welt | 110/225 bis 351/390 | unterkunft 1 |
| `park.hafen` | Hafenstadt des 19. Jahrhunderts | zone | zone, hafen, welt | 105/62 bis 258/267 | unterkunft 1 |
| `park.dschungel` | Dschungelabenteuer | zone | zone, dschungel, welt | 225/48 bis 455/239 | unterkunft 3 |
| `park.polar` | Polarlichterwelt | zone | zone, polar, welt | 301/210 bis 458/351 | – |
| `park.betrieb` | Betriebshof | zone | zone, betrieb, welt, backstage | 350/350 bis 456/390 | – |
| `park.giesshalle` | Gießhalle · Der Sturz der Maschine | attraktion | attraktion, maschinen, achterbahn, station | 135/269 bis 170/322 | tuer 1, schlange 8, treff 1, unterkunft 1 |
| `park.turbinenhalle` | Turbinenhalle · Multi-Launch Coaster | attraktion | attraktion, maschinen, achterbahn, station | 296/353 bis 346/385 | tuer 1, schlange 8, treff 1 |
| `park.schmugglergrotte` | Die Schmugglergrotte | attraktion | attraktion, hafen, wasserbahn | 197/208 bis 251/255 | tuer 1, schlange 8, treff 1 |
| `park.pyramide` | Die Pyramide | attraktion | attraktion, dschungel, wasserbahn | 329/122 bis 378/171 | tuer 1, schlange 8, treff 1, unterkunft 2 |
| `park.polarhalle` | Polarlichterhalle | attraktion | attraktion, polar | 363/258 bis 452/344 | tuer 1, schlange 8, treff 1, unterkunft 1 |
| `park.hafenhotel` | Hafenhotel | hotel | hotel, hafen | 105/71 bis 203/220 | tuer 1, schlange 2, treff 1 |
| `park.polarhotel` | Hotel Polarforschungsstation | hotel | hotel, polar | 411/218 bis 455/252 | tuer 1, schlange 2, treff 1 |
| `park.zentrale` | Verwaltung | betrieb | betrieb, backstage | 357/355 bis 377/367 | tuer 1, treff 1 |
| `park.kantine` | Mitarbeiterkantine | betrieb | betrieb, backstage | 378/355 bis 400/367 | tuer 1, treff 1 |
| `park.werkstatt` | Zentralwerkstatt | betrieb | betrieb, backstage | 404/353 bis 425/367 | tuer 1, treff 1 |
| `park.sanitaet` | Sanität · Parkfeuerwehr | betrieb | betrieb, erste-hilfe, backstage | 428/353 bis 447/363 | tuer 1, treff 1 |
| `park.lager` | Anlieferung · Rampe zum Zentrallager | betrieb | betrieb, backstage | 357/376 bis 383/387 | tuer 1, treff 1 |
| `park.energie` | Energiezentrale · Wäscherei | betrieb | betrieb, backstage | 385/376 bis 407/387 | tuer 1, treff 1 |
| `park.kassen` | Kassen · Gästeservice | eingang | eingang, vorplatz | 248/395 bis 259/404 | tuer 1, schlange 6, theke 1, treff 1 |
| `park.medizin-1` | Medizinische Station 1 | service | service, vorplatz, erste-hilfe | 300/395 bis 311/404 | tuer 1, schlange 3, treff 1 |
| `park.inka-station` | Station Die Rache der Inka | attraktion | attraktion, dschungel, achterbahn, station | 307/79 bis 339/91 | tuer 1, schlange 8, treff 1 |
| `park.familien-station` | Station Familienachterbahn | attraktion | attraktion, dschungel, station | 407/180 bis 430/188 | tuer 1, schlange 8, treff 1 |
| `park.mechanikerladen` | Mechanikerladen | shop | shop, maschinen | 227/353 bis 240/366 | tuer 1, schlange 2, treff 1 |
| `park.schornstein-lounge` | Schornstein-Lounge | gastro | gastro, maschinen, fruehstueck | 255/332 bis 269/344 | tuer 1, schlange 4, theke 1, sitz 6, treff 1 |
| `park.dampfkessel` | Der Dampfkessel | gastro | gastro, maschinen | 227/315 bis 241/329 | tuer 1, schlange 4, theke 1, sitz 3, treff 1 |
| `park.kesselhaus` | Kesselhaus | gastro | gastro, maschinen | 270/309 bis 286/329 | tuer 1, schlange 4, theke 1, sitz 5, treff 1 |
| `park.walzwerk` | Walzwerk | kulisse | kulisse, maschinen | 194/286 bis 215/305 | treff 1 |
| `park.wc-ma` | Toiletten Maschinen | wc | wc, maschinen | 222/349 bis 231/357 | tuer 1, schlange 2, treff 1 |
| `park.kapitaenskajuete` | Kapitänskajüte | gastro | gastro, hafen | 160/161 bis 173/174 | tuer 1, schlange 4, theke 1, sitz 3, treff 1 |
| `park.markthalle` | Markthalle am Kai | gastro | gastro, hafen | 207/201 bis 221/215 | tuer 1, schlange 4, theke 1, sitz 6, treff 1 |
| `park.hafenkneipe` | Hafenkneipe | gastro | gastro, hafen | 140/174 bis 155/190 | tuer 1, schlange 4, theke 1, sitz 4, treff 1 |
| `park.schiffskammer` | Die Schiffskammer | shop | shop, hafen | 164/227 bis 176/238 | tuer 1, schlange 2, verkauf 2, treff 1 |
| `park.kontorhaus` | Kontorhaus · Anleger Hafenrundfahrt | attraktion | attraktion, hafen, station | 196/165 bis 211/180 | tuer 1, schlange 8, treff 1 |
| `park.rafting-station` | Station Sturmbucht | attraktion | attraktion, hafen, wasserbahn, station | 150/228 bis 158/239 | tuer 1, schlange 8, treff 1 |
| `park.eiskiosk` | Eiskiosk am Leuchtturm | gastro | gastro, hafen | 181/226 bis 188/233 | tuer 1, schlange 4, theke 1, sitz 4, treff 1 |
| `park.wc-ha` | Toiletten Hafen | wc | wc, hafen | 192/148 bis 202/158 | tuer 1, schlange 2, treff 1 |
| `park.dschungelcamp` | Dschungelcamp | gastro | gastro, dschungel | 293/188 bis 310/203 | tuer 1, schlange 4, theke 1, sitz 2, treff 1 |
| `park.expeditionscafe` | Expeditionscafé | gastro | gastro, dschungel, fruehstueck | 269/122 bis 283/135 | tuer 1, schlange 4, theke 1, sitz 4, treff 1 |
| `park.schweber-station` | Station Dschungel-Schweber | attraktion | attraktion, dschungel, station | 304/141 bis 317/155 | tuer 1, schlange 8, treff 1 |
| `park.wc-ds` | Toiletten Dschungel | wc | wc, dschungel | 356/201 bis 365/209 | tuer 1, schlange 2, treff 1 |
| `park.polarimbiss` | Polarimbiss · Forscherlunch | gastro | gastro, polar | 357/242 bis 367/252 | tuer 1, schlange 4, theke 1, sitz 3, treff 1 |
| `park.arktisches-cafe` | Arktisches Café | gastro | gastro, polar, fruehstueck | 374/219 bis 387/229 | tuer 1, schlange 4, theke 1, sitz 4, treff 1 |
| `park.arktisstation` | Die Arktisstation | shop | shop, polar | 373/237 bis 386/251 | tuer 1, schlange 2, verkauf 2, treff 1 |
| `park.forschungsstation` | Restaurant Forschungsstation | gastro | gastro, polar | 345/244 bis 357/258 | tuer 1, schlange 4, theke 1, sitz 3, treff 1 |
| `park.warte-dive` | Wartebereich Der Sturz der Maschine | service | service, maschinen, warten | 170/287 bis 186/308 | tuer 1, schlange 8, treff 1, defibrillator 1 |
| `park.warte-mlc` | Wartebereich Volldampf | service | service, maschinen, warten | 289/331 bis 303/346 | tuer 1, schlange 8, treff 1 |
| `park.premium-lounge` | Premium-Lounge | gastro | gastro, maschinen | 263/279 bis 275/293 | tuer 1, schlange 4, theke 1, sitz 5, treff 1 |
| `park.info-ma` | Information Maschinen · Kinderwarteraum | service | service, maschinen, kinder, erste-hilfe | 243/338 bis 255/349 | tuer 1, schlange 3, theke 1, treff 1 |
| `park.info-ha` | Information Hafen · Kinderwarteraum | service | service, hafen, kinder, erste-hilfe | 143/215 bis 152/222 | tuer 1, schlange 3, theke 1, treff 1 |
| `park.info-ds` | Information Dschungel · Kinderwarteraum | service | service, dschungel, kinder, erste-hilfe | 326/191 bis 339/203 | tuer 1, schlange 3, theke 1, treff 1 |
| `park.info-po` | Information Polar · Kinderwarteraum | service | service, polar, kinder, erste-hilfe | 383/247 bis 396/257 | tuer 1, schlange 3, theke 1, treff 1 |
| `park.medizin-2` | Medizinische Station 2 | service | service, dschungel, erste-hilfe | 375/189 bis 390/203 | tuer 1, schlange 3, treff 1 |
| `park.wc-ma2` | Toiletten Schlackengasse | wc | wc, maschinen | 190/305 bis 199/314 | tuer 1, schlange 2, treff 1 |
| `park.wc-ma3` | Toiletten Kohlengasse | wc | wc, maschinen | 300/294 bis 310/303 | tuer 1, schlange 2, treff 1 |
| `park.wc-ma4` | Toiletten Verteilerplatz | wc | wc, maschinen | 232/366 bis 241/375 | tuer 1, schlange 2, treff 1 |
| `park.wc-ma5` | Toiletten Ventilgasse | wc | wc, maschinen | 245/266 bis 255/277 | tuer 1, schlange 2, treff 1, tourniquet 1 |
| `park.wc-ha2` | Toiletten Teergasse | wc | wc, hafen | 134/176 bis 141/183 | tuer 1, schlange 2, treff 1 |
| `park.wc-ha3` | Toiletten Hansaplatz | wc | wc, hafen | 182/115 bis 190/124 | tuer 1, schlange 2, treff 1 |
| `park.wc-ha4` | Toiletten Netzmachergasse | wc | wc, hafen | 227/157 bis 238/167 | tuer 1, schlange 2, treff 1 |
| `park.wc-ds2` | Toiletten Schlucht | wc | wc, dschungel | 288/199 bis 298/208 | tuer 1, schlange 2, treff 1 |
| `park.wc-ds3` | Toiletten Tempelring | wc | wc, dschungel | 385/124 bis 394/134 | tuer 1, schlange 2, treff 1 |
| `park.wc-ds4` | Toiletten Ahnenpfad | wc | wc, dschungel | 257/144 bis 266/152 | tuer 1, schlange 2, treff 1, unterkunft 1 |
| `park.wc-po2` | Toiletten Dorfplatz | wc | wc, polar | 364/226 bis 374/236 | tuer 1, schlange 2, treff 1 |
| `park.wc-ha5` | Toiletten Hafenbecken | wc | wc, hafen | 192/221 bis 203/231 | tuer 1, schlange 2, treff 1 |
| `park.wc-ds5` | Toiletten Pyramide | wc | wc, dschungel | 332/97 bis 340/104 | tuer 1, schlange 2, treff 1 |
| `park.wc-ma6` | Toiletten Hinterhof | wc | wc, maschinen | 213/340 bis 221/351 | tuer 1, schlange 2, treff 1 |
| `park.wc-po` | Toiletten Polar | wc | wc, polar | 336/268 bis 344/277 | tuer 1, schlange 2, treff 1 |
| `park.tor` | Stahltor | eingang | eingang, maschinen | 269/382 bis 290/388 | treff 1, sektortor 1 |
| `park.tor-hafen` | Schmugglertor | eingang | eingang, hafen | 162/255 bis 176/269 | treff 1, sektortor 1 |
| `park.tor-schlucht` | Tunnel zur Schlucht | eingang | eingang, dschungel | 274/224 bis 287/234 | treff 1, sektortor 1 |
| `park.tor-dschungel` | Wurzeltunnel | eingang | eingang, dschungel | 245/154 bis 257/168 | treff 1, sektortor 1 |
| `park.tor-eis` | Klimaschleuse | eingang | eingang, polar | 395/197 bis 409/222 | treff 1, sektortor 1 |
| `park.tor-kohle` | Kühlhaustor | eingang | eingang, maschinen | 325/283 bis 341/297 | treff 1, tourniquet 1, stand 1, sektortor 1 |
| `park.mini-fabrik` | Mini-Fabrik | attraktion | attraktion, maschinen, kinder | 187/334 bis 215/370 | treff 1 |
| `park.leuchtturm` | Leuchtturm der Winde | attraktion | attraktion, hafen, turm | 175/198 bis 188/211 | treff 1 |
| `park.hafenbecken` | Hafenbecken | wasser | wasser, hafen | 155/178 bis 205/222 | aussicht 4, unterkunft 1 |
| `park.sturmbucht` | Sturmbucht · Der Zorn der See | attraktion | attraktion, hafen, wasserbahn | 112/216 bis 154/262 | – |
| `park.schaltzentrale` | Die Schaltzentrale | attraktion | attraktion, maschinen | 246/301 bis 264/315 | treff 1 |
| `park.hafenrundfahrt` | Hafenrundfahrt | attraktion | attraktion, hafen, wasserbahn | 118/118 bis 161/213 | treff 1, defibrillator 1, tourniquet 1, stand 1 |
| `park.tempelpfad` | Der vergessene Tempel | attraktion | attraktion, dschungel | 259/105 bis 303/142 | treff 1 |
| `park.kesselplatz` | Kesselplatz | themenplatz | platz, maschinen | 236/292 bis 272/323 | treff 1, sitz 6, gecko 4 |
| `park.dorfplatz` | Dorfplatz | themenplatz | platz, polar | 380/224 bis 411/251 | treff 1, sitz 6, gecko 4 |
| `park.tempelplatz` | Tempelplatz | themenplatz | platz, dschungel | 301/165 bis 331/192 | treff 1, sitz 6, gecko 4 |
| `park.hansaplatz` | Hansaplatz | themenplatz | platz, hafen | 163/99 bis 187/121 | treff 1, sitz 6, gecko 4, stand 1 |
| `park.heli` | Hubschrauberlandeplatz | betrieb | betrieb, backstage | 422/367 bis 438/384 | treff 1 |
| `park.parkplatz` | Besucherparkplatz | parken | parken, ausserhalb | 26/430 bis 533/552 | parkplatz 3500, treff 1 |
| `park.hotelparkplatz` | Parkplatz Hafenhotel | parken | parken, ausserhalb | 47/131 bis 82/180 | treff 1 |
| `park.polarparkplatz` | Parkplatz Polarhotel | parken | parken, ausserhalb | 482/213 bis 517/255 | treff 1 |
| `park.personalparkplatz` | Personalparkplatz | parken | parken, ausserhalb | 482/325 bis 517/385 | treff 1 |

### Weitere Orte (aus `daten.json`, `infrastruktur` und den Notgassen)

| Kennung | Name | Art | Merkmale | Rechteck | Stellen |
|---|---|---|---|---|---|
| `park.fabrikhof` | Fabrikhof | themenplatz | platz, maschinen, kinder | 187/334 bis 215/370 | treff 1, sitz 6, gecko 4 |
| `park.verteilerplatz` | Verteilerplatz | themenplatz | platz, maschinen, eingang | 241/340 bis 291/384 | treff 1, sitz 6, gecko 4, defibrillator 1, tourniquet 1, stand 1 |
| `park.weg-dampfgasse` und `park.weg-dampfgasse-1` bis `-5` | Dampfgasse | gasse (Stücke: gassenstueck) | weg, maschinen | 251/308 bis 283/397 | treff 1, wegpunkt 5 |
| `park.weg-schlackengasse` und `park.weg-schlackengasse-1` bis `-7` | Schlackengasse | gasse (Stücke: gassenstueck) | weg, maschinen | 164/257 bis 257/321 | treff 1, wegpunkt 7, stand 1 |
| `park.weg-hinterhofgasse` und `park.weg-hinterhofgasse-1` bis `-4` | Hinterhofgasse | gasse (Stücke: gassenstueck) | weg, maschinen | 211/316 bis 271/361 | treff 1, wegpunkt 5, defibrillator 1 |
| `park.weg-seitengasse-reich-der-maschinen-1` und `park.weg-seitengasse-reich-der-maschinen-1-1` bis `-1` | Seitengasse Reich der Maschinen | gasse (Stücke: gassenstueck) | weg, maschinen | 202/330 bis 216/344 | treff 1, wegpunkt 2, stand 1 |
| `park.weg-ventilgasse` und `park.weg-ventilgasse-1` bis `-5` | Ventilgasse | gasse (Stücke: gassenstueck) | weg, maschinen, dschungel | 251/221 bis 285/309 | treff 1, wegpunkt 5, defibrillator 1, stand 1 |
| `park.weg-kohlengasse` und `park.weg-kohlengasse-1` bis `-4` | Kohlengasse | gasse (Stücke: gassenstueck) | weg, maschinen | 253/291 bis 332/312 | treff 1, wegpunkt 4, defibrillator 1 |
| `park.weg-seitengasse-reich-der-maschinen-2` und `park.weg-seitengasse-reich-der-maschinen-2-1` bis `-4` | Seitengasse Reich der Maschinen | gasse (Stücke: gassenstueck) | weg, maschinen | 276/300 bis 295/369 | treff 1, wegpunkt 5 |
| `park.weg-schmugglertor` und `park.weg-schmugglertor-1` bis `-3` | Schmugglertor | gasse (Stücke: gassenstueck) | weg, maschinen, hafen | 150/217 bis 171/264 | treff 1, wegpunkt 4, defibrillator 1 |
| `park.weg-ankergasse` und `park.weg-ankergasse-1` bis `-5` | Ankergasse | gasse (Stücke: gassenstueck) | weg, hafen | 174/103 bis 202/176 | treff 1, wegpunkt 6, defibrillator 1 |
| `park.weg-netzmachergasse` und `park.weg-netzmachergasse-1` bis `-4` | Netzmachergasse | gasse (Stücke: gassenstueck) | weg, hafen, dschungel | 205/157 bis 258/200 | treff 1, wegpunkt 5 |
| `park.weg-seitengasse-hafenstadt-1` und `park.weg-seitengasse-hafenstadt-1-1` bis `-3` | Seitengasse Hafenstadt | gasse (Stücke: gassenstueck) | weg, hafen | 203/186 bis 232/222 | treff 1, wegpunkt 4, defibrillator 1, tourniquet 1, stand 1 |
| `park.weg-teergasse` und `park.weg-teergasse-1` bis `-6` | Teergasse | gasse (Stücke: gassenstueck) | weg, hafen | 127/104 bis 179/205 | treff 1, wegpunkt 7 |
| `park.weg-seitengasse-hafenstadt-2` und `park.weg-seitengasse-hafenstadt-2-1` bis `-2` | Seitengasse Hafenstadt | gasse (Stücke: gassenstueck) | weg, hafen | 151/140 bis 189/150 | treff 1, wegpunkt 3 |
| `park.weg-lotsengang` und `park.weg-lotsengang-1` bis `-3` | Lotsengang | gasse (Stücke: gassenstueck) | weg, hafen | 197/125 bis 230/175 | treff 1, wegpunkt 4, defibrillator 1, tourniquet 1, stand 1 |
| `park.weg-pfad-der-ahnen` und `park.weg-pfad-der-ahnen-1` bis `-6` | Pfad der Ahnen | gasse (Stücke: gassenstueck) | weg, dschungel | 252/128 bis 319/181 | treff 1, wegpunkt 7, defibrillator 1 |
| `park.weg-schlucht` und `park.weg-schlucht-1` bis `-4` | Schlucht | gasse (Stücke: gassenstueck) | weg, dschungel | 278/174 bis 319/228 | treff 1, wegpunkt 5, defibrillator 1, tourniquet 1, stand 1 |
| `park.weg-tempelring` und `park.weg-tempelring-1` bis `-13` | Tempelring | gasse (Stücke: gassenstueck) | weg, dschungel | 286/100 bis 401/203 | treff 1, wegpunkt 14, defibrillator 1, tourniquet 1, stand 1 |
| `park.weg-seitengasse-dschungelabenteuer-1` und `park.weg-seitengasse-dschungelabenteuer-1-1` bis `-1` | Seitengasse Dschungelabenteuer | gasse (Stücke: gassenstueck) | weg, dschungel | 313/91 bis 325/105 | treff 1, wegpunkt 2 |
| `park.weg-eisspalte` und `park.weg-eisspalte-1` bis `-3` | Eisspalte | gasse (Stücke: gassenstueck) | weg, dschungel, polar | 382/181 bis 408/227 | treff 1, wegpunkt 4 |
| `park.weg-der-vergessene-tempel` und `park.weg-der-vergessene-tempel-1` bis `-4` | Der vergessene Tempel | gasse (Stücke: gassenstueck) | weg, dschungel | 260/106 bis 302/142 | treff 1, wegpunkt 5, defibrillator 1, tourniquet 1, stand 1 |
| `park.weg-seitengasse-dschungelabenteuer-2` und `park.weg-seitengasse-dschungelabenteuer-2-1` bis `-3` | Seitengasse Dschungelabenteuer | gasse (Stücke: gassenstueck) | weg, dschungel | 383/182 bis 420/194 | treff 1, wegpunkt 4, defibrillator 1, tourniquet 1, stand 1 |
| `park.weg-nordlichtgasse` und `park.weg-nordlichtgasse-1` bis `-8` | Nordlichtgasse | gasse (Stücke: gassenstueck) | weg, polar, maschinen | 325/221 bis 407/297 | treff 1, wegpunkt 9, defibrillator 1, stand 1 |
| `park.weg-gletscherspalte` und `park.weg-gletscherspalte-1` bis `-2` | Gletscherspalte | gasse (Stücke: gassenstueck) | weg, polar | 393/234 bis 407/263 | treff 1, wegpunkt 2, defibrillator 1, tourniquet 1, stand 1 |
| `park.weg-zugang-giesshalle` und `park.weg-zugang-giesshalle-1` bis `-1` | Zugang Gießhalle | gasse (Stücke: gassenstueck) | weg, maschinen | 167/281 bis 186/288 | treff 1, wegpunkt 1, tourniquet 1 |
| `park.weg-zugang-volldampf` und `park.weg-zugang-volldampf-1` bis `-1` | Zugang Volldampf | gasse (Stücke: gassenstueck) | weg, maschinen | 277/363 bis 300/368 | treff 1, wegpunkt 2 |
| `park.weg-zugang-pyramide` und `park.weg-zugang-pyramide-1` bis `-1` | Zugang Pyramide | gasse (Stücke: gassenstueck) | weg, dschungel | 315/162 bis 334/178 | treff 1, wegpunkt 2, defibrillator 1 |
| `park.weg-zugang-polarhotel` und `park.weg-zugang-polarhotel-1` bis `-1` | Zugang Polarhotel | gasse (Stücke: gassenstueck) | weg, polar | 401/231 bis 415/236 | treff 1, wegpunkt 1 |
| `park.notausgang-01` | Notausgang 1 | notausgang | rettung, maschinen | 117/368 bis 196/386 | notausgang 1, treff 1, gecko 13 |
| `park.notausgang-02` | Notausgang 2 | notausgang | rettung, maschinen | 105/259 bis 163/298 | notausgang 1, treff 1, gecko 13 |
| `park.notausgang-03` | Notausgang 3 | notausgang | rettung, hafen | 101/196 bis 137/202 | notausgang 1, treff 1, gecko 5 |
| `park.notausgang-04` | Notausgang 4 | notausgang | rettung, zaun | 170/77 bis 172/100 | notausgang 1, treff 1, gecko 4 |
| `park.notausgang-05` | Notausgang 5 | notausgang | rettung, dschungel | 261/49 bis 271/108 | notausgang 1, treff 1, gecko 9 |
| `park.notausgang-06` | Notausgang 6 | notausgang | rettung, dschungel | 375/50 bis 377/102 | notausgang 1, treff 1, gecko 7 |
| `park.notausgang-07` | Notausgang 7 | notausgang | rettung, dschungel | 397/147 bis 455/162 | notausgang 1, treff 1, gecko 10 |
| `park.notausgang-08` | Notausgang 8 | notausgang | rettung, polar | 406/235 bis 461/254 | notausgang 1, treff 1, gecko 10 |
| `park.notausgang-09` | Notausgang 9 | notausgang | rettung, polar | 452/349 bis 462/351 | notausgang 1, treff 1, gecko 2 |
| `park.notausgang-10` | Notausgang 10 | notausgang | rettung, zaun | 228/383 bis 242/395 | notausgang 1, treff 1, gecko 4 |
| `park.sammelplatz-west` | Sammelplatz West | sammelplatz | rettung, ausserhalb | 80/257 bis 90/267 | treff 1 |
| `park.sammelplatz-nord` | Sammelplatz Nord | sammelplatz | rettung, ausserhalb | 257/37 bis 267/47 | treff 1 |
| `park.sammelplatz-ost` | Sammelplatz Ost | sammelplatz | rettung, ausserhalb | 471/283 bis 481/293 | treff 1 |
| `park.sammelplatz-sued` | Sammelplatz Süd | sammelplatz | rettung, ausserhalb | 213/402 bis 223/412 | treff 1 |
| `park.serviceeingang-ost` | Serviceeingang Ost · Lieferanten | serviceeingang | backstage, tor | 453/361 bis 459/367 | tor 1 |
| `park.serviceeingang-west` | Serviceeingang West · Hotel | serviceeingang | backstage, tor | 98/152 bis 104/158 | tor 1 |
| `park.kulissentuer-sicherheitszentrale` | Kulissentür Sicherheitszentrale | kulissentuer | backstage, dschungel, aufzug | 277/192 bis 277/192 | tuer 1, davor 1 |
| `park.kulissentuer-verwaltung` | Kulissentür Verwaltung | kulissentuer | backstage, betrieb, aufzug | 367/366 bis 367/366 | tuer 1, davor 1 |
| `park.kulissentuer-mitarbeiterkantine` | Kulissentür Mitarbeiterkantine | kulissentuer | backstage, betrieb, aufzug | 390/366 bis 390/366 | tuer 1, davor 1 |
| `park.kulissentuer-energiezentrale` | Kulissentür Energiezentrale | kulissentuer | backstage, betrieb, aufzug | 396/376 bis 396/376 | tuer 1, davor 1 |
| `park.kulissentuer-zentrallager` | Kulissentür Zentrallager | kulissentuer | backstage, betrieb, aufzug | 371/376 bis 371/376 | tuer 1, davor 1 |
| `park.kulissentuer-giesshalle` | Kulissentür Gießhalle | kulissentuer | backstage, maschinen, aufzug | 176/288 bis 176/288 | tuer 1, davor 1 |
| `park.kulissentuer-turbinenhalle` | Kulissentür Turbinenhalle | kulissentuer | backstage, maschinen, aufzug | 312/388 bis 312/388 | tuer 1, davor 1 |
| `park.kulissentuer-kesselhaus` | Kulissentür Kesselhaus | kulissentuer | backstage, maschinen, aufzug | 272/330 bis 272/330 | tuer 1, davor 1 |
| `park.kulissentuer-dampfkessel` | Kulissentür Dampfkessel | kulissentuer | backstage, maschinen, aufzug | 231/308 bis 231/308 | tuer 1, davor 1 |
| `park.kulissentuer-haupteingang` | Kulissentür Haupteingang | kulissentuer | backstage, maschinen, aufzug | 286/380 bis 286/380 | tuer 1, davor 1 |
| `park.kulissentuer-sturmbucht` | Kulissentür Sturmbucht | kulissentuer | backstage, hafen, aufzug | 156/241 bis 156/241 | tuer 1, davor 1 |
| `park.kulissentuer-schmugglergrotte` | Kulissentür Schmugglergrotte | kulissentuer | backstage, hafen, aufzug | 216/220 bis 216/220 | tuer 1, davor 1 |
| `park.kulissentuer-markthalle` | Kulissentür Markthalle | kulissentuer | backstage, hafen, aufzug | 217/213 bis 217/213 | tuer 1, davor 1 |
| `park.kulissentuer-kapitaenskajuete` | Kulissentür Kapitänskajüte | kulissentuer | backstage, hafen, aufzug | 180/170 bis 180/170 | tuer 1, davor 1 |
| `park.kulissentuer-hafenhotel` | Kulissentür Hafenhotel | kulissentuer | backstage, hafen, aufzug | 163/110 bis 163/110 | tuer 1, davor 1 |
| `park.kulissentuer-die-rache-der-inka` | Kulissentür Die Rache der Inka | kulissentuer | backstage, dschungel, aufzug | 318/94 bis 318/94 | tuer 1, davor 1 |
| `park.kulissentuer-pyramide` | Kulissentür Pyramide | kulissentuer | backstage, dschungel, aufzug | 330/168 bis 330/168 | tuer 1, davor 1 |
| `park.kulissentuer-dschungelcamp` | Kulissentür Dschungelcamp | kulissentuer | backstage, dschungel, aufzug | 289/193 bis 289/193 | tuer 1, davor 1 |
| `park.kulissentuer-familienachterbahn` | Kulissentür Familienachterbahn | kulissentuer | backstage, dschungel, aufzug | 415/189 bis 415/189 | tuer 1, davor 1 |
| `park.kulissentuer-polarlichterhalle` | Kulissentür Polarlichterhalle | kulissentuer | backstage, polar, aufzug | 400/258 bis 400/258 | tuer 1, davor 1 |
| `park.kulissentuer-polarhotel` | Kulissentür Polarhotel | kulissentuer | backstage, polar, aufzug | 425/251 bis 425/251 | tuer 1, davor 1 |
| `park.kulissentuer-polarimbiss` | Kulissentür Polarimbiss | kulissentuer | backstage, polar, aufzug | 359/243 bis 359/243 | tuer 1, davor 1 |
| `park.kulissentuer-sanitaet` | Kulissentür Sanität | kulissentuer | backstage, betrieb, aufzug | 437/354 bis 437/354 | tuer 1, davor 1 |
| `park.kulissentuer-lift-maschinen` | Kulissentür Fahrzeuglift Reich der Maschinen | kulissentuer | backstage, maschinen, aufzug | 191/335 bis 191/335 | tuer 1, davor 1 |
| `park.kulissentuer-lift-hafen` | Kulissentür Fahrzeuglift Hafenstadt | kulissentuer | backstage, hafen, aufzug | 200/137 bis 200/137 | tuer 1, davor 1 |
| `park.kulissentuer-lift-dschungel` | Kulissentür Fahrzeuglift Dschungel | kulissentuer | backstage, dschungel, aufzug | 319/192 bis 319/192 | tuer 1, davor 1 |
| `park.kulissentuer-lift-polar` | Kulissentür Fahrzeuglift Polarlichterwelt | kulissentuer | backstage, polar, aufzug | 395/350 bis 395/350 | tuer 1, davor 1 |

### Notgassen

| Nr. | Ausgang (m) | Bereich | Gasse bis zum Weg | mündet auf | Luftlinie | Durchlass im Zaunstreifen | geänderte Felder | Schienen darüber |
|---|---|---|---|---|---|---|---|---|
| 1 | 159.0/492.8 | maschinen | 113.9 m | Fabrikhof (Feld 195/368) | 93.4 m | 11.5 m | 285 (T 151, # 134) | – |
| 2 | 143.4/380.8 | maschinen | 113.9 m | Schmugglertor (Feld 163/260) | 80.7 m | 11.5 m | 285 (T 225, # 60) | – |
| 3 | 138.9/257.6 | hafen | 42.2 m | Teergasse (Feld 136/197) | 36.2 m | 10.2 m | 117 (T 32, # 65, W 20), davon hafenhotel 47, hafenrundfahrt 19, Wasser 2 | – |
| 4 | 219.5/106.4 | – | 23.0 m | Hansaplatz (Feld 171/100) | 21.8 m | 10.2 m | 69 (T 24, # 45), davon hafenhotel 44 | – |
| 5 | 336.0/70.6 | dschungel | 80.6 m | Der vergessene Tempel (Feld 270/109) | 69.9 m | 10.2 m | 204 (T 159, # 45) | Die Rache der Inka 28.7 m |
| 6 | 481.6/71.7 | dschungel | 61.4 m | Tempelring (Feld 376/103) | 60.2 m | 10.2 m | 159 (T 90, # 69) | Die Rache der Inka 15.0 m |
| 7 | 575.7/190.4 | dschungel | 85.8 m | Tempelring (Feld 396/161) | 69.9 m | 10.2 m | 214 (T 101, # 113) | Familienachterbahn 5.9 m |
| 8 | 584.6/302.4 | polar | 88.3 m | Gletscherspalte (Feld 405/253) | 68.8 m | 6.4 m | 215 (T 77, # 138) | – |
| 9 | 580.2/448.0 | polar | 3.8 m | Betriebshof (Feld 453/352) | 2.6 m | 14.1 m | 32 (T 24, # 8) | – |
| 10 | 293.4/499.5 | – | 24.3 m | Verteilerplatz (Feld 241/384) | 17.2 m | 9.0 m | 71 (T 54, # 17) | – |

<!-- tabellen:ende -->
