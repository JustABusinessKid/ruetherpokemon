# Hafenhotel innen (Stufe 8)

Sechs Zusatzkarten: `park-hafenhotel` (Erdgeschoss) und `park-hafenhotel-og1` bis `-og5`. Alle 99 × 150 Felder zu 1,28 m, deckungsgleich mit
`aussen.orte.hafenhotel.rechteck` der Karten-JSON: Feld (i, j) = Außenfeld (105 + i, 71 + j).

| Datei | Inhalt |
|---|---|
| `tools/park/innen_hafenhotel_plan.py` | Umriss als Raster, Raumaufteilung, Türen, Zimmernummern; einzeln ausführbar: prüft Zimmerzahl und Zusammenhang, druckt mit `0` bis `5` ein Geschoss |
| `tools/park/innen_hafenhotel.py` | Einrichtung; Modul für `zusatz.py raum`; Prüfbild: `python tools/park/innen_hafenhotel.py <stock> <ziel.png>` |
| `tools/park/moebel_hafenhotel.py`, `moebel_hafenhotel2.py` | Böden, Wandstile, Möbel, Kanal und Umgebung; Musterblatt: `python tools/park/moebel_hafenhotel2.py <ziel.png>` |
| `test/park/innen-hafenhotel.test.mjs` | zehn Tests mit Messwerten |

Neu backen (je Karte ein Lauf): `python tools/ibiza/zusatz.py raum tools/park/innen_hafenhotel.py park-hafenhotel-og3`. Gleichzeitige Läufe schreiben dieselben
beiden Verzeichnisse; danach nachsehen, ob dort alle zwölf Einträge stehen.

## Gemessen

| | Ist | Soll |
|---|---|---|
| Standardzimmer | 105, 24,6 bis 26,2 m² | 105, 24 m² |
| Familienzimmer (Doppelbett und Kojenbett) | 30, je 32,8 m² (20 Felder) | 30, 34 m² |
| Suiten | 15, davon 14 mit 57,3 m² (35 Felder) | 15, 55 m² |
| Eigentümersuite (eine der 15) | Zimmer 528, 295 m² Boden | keine eigene Größe genannt |
| Hotelbar | 18 Plätze an Tischen, 9 am Tresen | keine Zahl genannt |
| Drei Séparées | 11 Plätze (3, 4, 4) | keine Zahl genannt |
| Terrasse | 20 Plätze | keine Zahl genannt |
| Bilder | 8,3 MB für alle sechs Karten | |

Zimmer je Stock (Standard + Familie + Suite): 22 + 6 + 3, 22 + 6 + 3, 21 + 6 + 3, 21 + 6 + 3, 19 + 6 + 3. Die Nummer ist Stockwerk mal 100 plus laufende Zahl, von der
Nordspitze zum Hafenende. Jedes Zimmer ist ein Ort `<karte>.zimmer-<nr>` der Art `zimmer` mit den Stellen `zimmertuer` [x, y, Nummer, offen], `bett`, `dusche`, `wc`, `safe`,
`minibar`, `sitz`, `geraet`; Merkmale: Art, `offen`, Blick (`hafenblick`, `kanalblick`, `platzblick`, `hofblick`).

## Türen

| Zeichen | Feld | Karte | Ziel |
|---|---|---|---|
| `x` | 36/62 | Erdgeschoss | `back`, `welt.tuer` = Türfeld der JSON (155/139) |
| `x` | 46/38 | Stockwerke | `back` (Rettungsweg in der Treppenhalle) |
| `U`, `D` | 42/38, 44/38 | alle | Haupttreppe ins Nachbargeschoss |
| `A` `B` `C` `E` `I` | 45 bis 49/26 | alle | Aufzug, je eine Tür für jedes andere Geschoss |
| `G` | 50/35 | Erdgeschoss | `park-gaenge`, Name „Hafenhotel“, im Etagenservice hinter der Kulissentür (47/32) |
| `O` | 2/145 | Erdgeschoss, 5. Stock | Eigentümeraufzug |
| `N` | 94/13 | alle | Fluchttreppe Nord, `back` |
| `M` | 7/102 | alle | Fluchttreppe Süd, `back` |
| `K` | 12/77 | Stockwerke | Außentreppe zum Hof, `back` |
| `F` | 9/148, im 5. Stock 4/126 | alle | Fluchttreppe am Hafen; im Erdgeschoss Privateingang der Eigentümer, `back` |

Außenfelder an den Fluchttüren, falls der Rahmen Türziele mit Feld bekommt: jeweils Feld der Tür plus (105, 71); das nächste begehbare Feld ist im Westen die Straße
`_` um Spalte 100 bis 104.

## Erfunden

Die JSON enthält keine Raumpläne, Auftrag und Detailbuch nennen nur Räume und Zahlen. Erfunden sind:

- alle Grundrisse, fünf Obergeschosse zu je 3 m über 4 m Erdgeschoss (19 m Höhe), die Zimmernummern, alle Möbel und Bilder;
- im Erdgeschoss Direktion, Schreibstube, Haustechnik mit Wärmetauschern der Fernwärme, Zimmer des Nachtportiers, Werkstatt, Wäschelager, Personalraum, Umkleide, Hausdame,
  Lager, Fundbüro, Toiletten, Büro der Rezeption, Privatdiele mit Kulissentür im ersten Séparée;
- in den Stockwerken je ein Etagensalon (Spiel-, Lese-, Karten-, Billardzimmer, Kapitänssalon), Nische am Kanal, Ausguck (3. und 4. Stock), Kanalgalerie, Wäschekammer;
- der Steg vom Haupteingang nach Osten und die Boote: gemalt, nicht begehbar. Zwischen Haus und Türfeld der JSON liegen 14 Felder mit Häusern und Kanal.

Umgebung (Wasser, Dächer, Hecken) ist nach dem Raster der JSON gemalt; schmale Hecken zwischen Hauswand und Kanal sind als Wasser gemalt.

## Abweichungen und Grenzen

- **Schräge Wände:** Das Haus steht schräg, auf dem Feldraster sind seine Wände Treppenlinien. Fünf bis sechs Standardzimmer je Stock haben spitze Ecken und darum ein
  kompaktes Bad (Dusche, WC und Becken auf zwei Feldern).
- **Panoramafenster:** Die JSON setzt zwischen die Hotelbar und das Hafenbecken Kulissenhäuser. Das Glas spiegelt die Abendshow, dahinter liegen Dächer.
- **Zwei Türen zwischen denselben Karten:** Der Rahmen setzt die Ankunft an die erste Tür der Legende, die zurücknennt. Treppen stehen vor Aufzügen, der Eigentümeraufzug
  zuletzt. Wer mit `O` fährt, kommt darum am öffentlichen Aufzug an (45 bis 49/26), nicht in Suite oder Privatdiele. Mit dem Türziel `<karte>:<x>,<y>` aus dem Entwurf des
  Rahmens für die zweite Welt hieße es `park-hafenhotel-og5:3,145` und `park-hafenhotel:3,145`.
- **Fluchttüren:** `back` kennt je Karte ein Außenfeld. Alle Fluchttüren führen darum vor den Haupteingang.
- **Lastenaufzug, Warenaufzug, Wäscheschacht, Müllschleuse** sind Stellen der Art `geraet`, keine Kartentüren. In die Servicegänge führt nur `G`.
- **Terrasse** liegt in der Karte des Erdgeschosses, `welt.frei` gilt nur für ganze Karten: Dort ist kein Tageslicht, Regen oder Nacht.

## Prüfung im Rahmen

`node --test test/ibiza-welt/zusatzkarten.test.mjs`: 8 von 9. Es fällt „Verzeichnisse: jede Zusatzkarte ist eine gültige Karte der Welt …“ mit
`park-hafenhotel…: welt.tuer zeigt auf kein begehbares Feld`, weil es die Karte `park` in diesem Stand nicht gibt; danach käme `Tür G führt nach park-gaenge, die Karte gibt es
nicht`. Mit Ersatzkarten für `park` und `park-gaenge` besteht derselbe Test 9 von 9.

Vier Tests der Ibiza-Welt gehen über alle Orte und zählen die Hotelorte mit, solange die Karten in `js/quest/karten/` stehen:

| Datei | Meldung |
|---|---|
| `einbruch-zimmer` | 222 statt 72 Gästezimmer |
| `entdecken-ecken` | `park-hafenhotel.etagenservice ist unbewacht` |
| `entdecken-fund` | `Tür 526` |
| `langlauf` | `gaeste-aquajogging`: Der Bot macht Abstecher auf alle Zusatzkarten, sein Zufallsweg verschiebt sich, er verpasst dieses Ereignis, und die Einzelanfahrt danach findet es nicht |

Ohne die zwölf Verzeichniszeilen bestehen alle vier (28 von 28 und 4 von 4). Der Umzug nach `js/park/karten/` (Entwurf des Rahmens) nimmt genau diese Zeilen heraus.
