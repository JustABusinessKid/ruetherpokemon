# Hafenhotel innen (Stufe 8)

Sechs Zusatzkarten: `park-hafenhotel` (Erdgeschoss) und `park-hafenhotel-og1` bis `-og5`. Alle 99 × 150 Felder zu 1,28 m, deckungsgleich mit
`aussen.orte.hafenhotel.rechteck` der Karten-JSON: Feld (i, j) = Außenfeld (105 + i, 71 + j).

| Datei | Inhalt |
|---|---|
| `tools/park/innen_hafenhotel_plan.py` | Umriss als Raster, Raumaufteilung, Türen, Zimmernummern; einzeln ausführbar: prüft Zimmerzahl, Zusammenhang und Wände zwischen den Räumen (`naehte`), nennt Mauerwerk ohne Raum (`bloecke`), druckt mit `0` bis `5` ein Geschoss |
| `tools/park/innen_hafenhotel.py` | Einrichtung; Modul für `zusatz.py park raum`; Prüfbild: `python tools/park/innen_hafenhotel.py <stock> <ziel.png>` |
| `tools/park/moebel_hafenhotel.py`, `moebel_hafenhotel2.py` | Böden, Wandstile, Möbel, Kanal und Umgebung; Musterblatt: `python tools/park/moebel_hafenhotel2.py <ziel.png>` |
| `test/park/innen-hafenhotel.test.mjs` | vierzehn Tests mit Messwerten |

Neu backen (je Karte ein Lauf): `python tools/ibiza/zusatz.py park raum tools/park/innen_hafenhotel.py park-hafenhotel-og3`. Gleichzeitige Läufe schreiben dieselben
beiden Verzeichnisse; danach nachsehen, ob dort alle zwölf Einträge stehen.

Jeder Bau endet mit `pruefe()` und bricht ab, wenn sich zwei Möbel auf dem Bild um mehr als 8 % des kleineren überdecken (gemessen an den gemalten Pixeln), eine Laterne
oder ein Netz vor einem Möbel hängt, zwischen zwei Räumen die Wand fehlt oder Mauerwerk ohne Raum übrig bleibt.

## Gemessen

| | Ist | Soll |
|---|---|---|
| Standardzimmer | 105, 24,6 bis 26,2 m² | 105, 24 m² |
| Familienzimmer (Doppelbett und Kojenbett) | 30, je 32,8 m² (20 Felder) | 30, 34 m² |
| Suiten | 15, davon 14 mit 57,3 m² (35 Felder) | 15, 55 m² |
| Eigentümersuite (eine der 15) | Zimmer 528, 295 m² Boden | keine eigene Größe genannt |
| Hotelbar | 18 Plätze an Tischen, 6 am Tresen, 3 am Bord vor dem Panoramafenster | keine Zahl genannt |
| Drei Séparées | 13 Plätze (4, 4, 5) | keine Zahl genannt |
| Terrasse | 20 Plätze | keine Zahl genannt |
| Bilder | 8,2 MB für alle sechs Karten | |

Zimmer je Stock (Standard + Familie + Suite): 22 + 6 + 3, 22 + 6 + 3, 21 + 6 + 3, 21 + 6 + 3, 19 + 6 + 3. Die Nummer ist Stockwerk mal 100 plus laufende Zahl, von der
Nordspitze zum Hafenende. Jedes Zimmer ist ein Ort `<karte>.zimmer-<nr>` der Art `zimmer` mit den Stellen `zimmertuer` [x, y, Nummer, offen], `bett`, `dusche`, `wc`, `safe`,
`minibar`, `sitz`, `geraet`; Merkmale: Art, `offen`, Blick (`hafenblick`, `kanalblick`, `platzblick`, `hofblick`).

**Eigentümersuite.** `zimmer-528` ist nicht `offen` (Merkmal `privat`, `zimmertuer` mit 0). Ihre sechs Räume `suite-*` tragen `teil: 'park-hafenhotel-og5.zimmer-528'`: So liefert
`K.stellen('park-hafenhotel-og5.zimmer-528', 'bett')` alle fünf Bettstellen, und Regeln des Zimmers gelten in jedem Raum (`js/ibiza/kern.js`, `stellen` und `regelnFuer`).
Die rohe Liste `ORTE['…zimmer-528'].spots` enthält nur `zimmertuer`; die Betten stehen einmal im Verzeichnis, im Schlafraum, damit niemand sie doppelt zählt.

## Wege im Erdgeschoss

- **Gäste:** Haupteingang, Lobby, Rezeption, Wandelgang am Kanal (`wandelgang`, wie das Promenadendeck eines Dampfers), Vorraum mit Abholfenster, Hotelbar: 104 Felder, alles im Haus.
  Die Terrasse liegt am Hafenende vor der Glasfront der Bar, unter den Suiten.
- **Personal:** Treppe `G`, Etagenservice, Kulissentür 47/32, quer durch die Treppenhalle, Kulissentür 35/41, Personalgang an der Hofseite (`personalgang-1` bis `-10`),
  Gepäckraum, Kontor, Fluchttreppe Süd, Küche: 140 Felder. Gästebereich unterwegs ist nur die Treppenhalle; das Haus ist dort überall ein Raum breit, einen Umweg gibt der Umriss nicht her.

## Türen

| Zeichen | Feld | Karte | Ziel |
|---|---|---|---|
| `x` | 36/62 | Erdgeschoss | `back`, `welt.tuer` = Türfeld der JSON (155/139) |
| `Q` | 36/63 | Erdgeschoss | `park`: zweiter Flügel des Haupteingangs |
| `x` | 44/38 | Stockwerke | Haupttreppe hinunter ins Nachbargeschoss |
| `U` | 42/38 | Erdgeschoss bis 4. Stock | Haupttreppe hinauf |
| `A` `B` `C` `E` `I` | 45 bis 49/26 | alle | Aufzug, je eine Tür für jedes andere Geschoss |
| `G` | 50/35 | Erdgeschoss | `park-gaenge`, Name „Hafenhotel“, im Etagenservice hinter der Kulissentür (47/32) |
| `O` | 2/145 | Erdgeschoss, 5. Stock | Eigentümeraufzug; im 1. bis 4. Stock ist dort der Schacht |
| `V` | 1/144 | Erdgeschoss | `park`: Privateingang der Eigentümer |
| `N` | 94/13 | alle | `park`: Notausgang, Fluchttreppe Nord |
| `M` | 7/102 | alle | `park`: Notausgang, Fluchttreppe Süd |
| `K` | 12/77 | Stockwerke | `park`: Notausgang, Außentreppe zum Hof |
| `F` | 9/148, im 5. Stock 4/126 | alle | `park`: Notausgang am Hafen, im Erdgeschoss von der Terrasse |

**Warum nur der Haupteingang `back` trägt.** `baueNetz` (`js/ibiza/figuren.js`) macht aus jeder Tür `back` eine Kante in beide Richtungen zu `welt.tuer`: Mit `back` an den Notausgängen
liefe jeder Weg von draußen über die Fluchttreppe in den 5. Stock. `js/app.js` setzt zudem, wer von draußen kommt, an die erste weitere Tür `back` des Raums, das wäre der
Privateingang. Notausgänge nennen darum die Karte `park`. Aus den Stockwerken entsteht daraus keine Kante, weil `park` keine Tür zu ihnen hat. Im Erdgeschoss paart der Rahmen die
Haustür von `park` mit der **ersten** Tür, die `park` nennt: Das ist `Q`, deshalb steht sie in der Legende vor allen anderen. Belegt im Test „Türnetz“ für alle 150 Zimmer in beide Richtungen.

Jede Stelle `notausgang` ist `[x, y, 'park:<Feld draußen>']`, das nächste begehbare Feld des Rasters nach Luftlinie, für ein Türziel mit Feld.

## Erfunden

Die JSON enthält keine Raumpläne, Auftrag und Detailbuch nennen nur Räume und Zahlen. Erfunden sind:

- alle Grundrisse, fünf Obergeschosse zu je 3 m über 4 m Erdgeschoss (19 m Höhe), die Zimmernummern, alle Möbel und Bilder;
- im Erdgeschoss Direktion, Schreibstube, Haustechnik mit Wärmetauschern der Fernwärme, Zimmer des Nachtportiers, Werkstatt, Trockenraum, Wäschelager, Personalraum, Umkleide,
  Hausdame, Lager, Fundbüro, Toiletten, Büro der Rezeption, Personalgang, Wandelgang, Privatdiele mit Kulissentür im dritten Séparée und eigener Haustür;
- in den Stockwerken je ein Etagensalon (Spiel-, Lese-, Karten-, Billardzimmer, Kapitänssalon), Nische am Kanal, Ausguck (3. und 4. Stock), Kanalgalerie, Wäschekammer, Putzkammer;
  dazu im 1. bis 4. Stock ein Eckzimmer am Hafen (`hafenstube`: Kinderkajüte, Teestube, Telegrafenzimmer, Netzmacherstube);
- der Weg vom Haupteingang zum Türfeld der JSON (50/68): Holzsteg über den Kanal bis Zeile 68, dann ein Torweg durch die Häuserzeile, mit Laternen; dazu die Boote. Alles gemalt,
  nicht begehbar: Es liegt außerhalb des Umrisses.

Umgebung (Wasser, Dächer, Hecken) ist nach dem Raster der JSON gemalt; schmale Hecken zwischen Hauswand und Kanal sind als Wasser gemalt. Die Fenster der Nordwände
zeigen, was dort im Raster liegt (`blick()`): Wasser, Hecke und Bäume, Dächer oder Pflaster.

## Abweichungen und Grenzen

- **Schräge Wände:** Das Haus steht schräg, auf dem Feldraster sind seine Wände Treppenlinien. Fünf bis sechs Standardzimmer je Stock haben spitze Ecken und darum ein
  kompaktes Bad (Dusche, WC und Becken auf zwei Feldern).
- **Panoramafenster:** Die JSON setzt zwischen die Hotelbar und das Hafenbecken Kulissenhäuser. Das Glas der Ostwand spiegelt die
  Abendshow, dahinter liegen Dächer; aufs Wasser sieht man durch die Glasfront im Süden über die Terrasse.
- **Zwei Türen zwischen denselben Karten:** Der Rahmen setzt die Ankunft an die erste Tür der Legende, die zurücknennt. Treppen stehen vor Aufzügen, der Eigentümeraufzug
  zuletzt. Wer mit `O` fährt, kommt darum am öffentlichen Aufzug an (45 bis 49/26), nicht in Suite oder Privatdiele. Mit dem Türziel `<karte>:<x>,<y>` aus dem Entwurf des
  Rahmens für die zweite Welt hieße es `park-hafenhotel-og5:3,145` und `park-hafenhotel:3,145`.
- **Notausgänge:** Ein Türziel mit Feld gibt es hier nur für das Resort (`out:x,y`). Aus dem Erdgeschoss führen `N`, `M`, `F` und `V` vor den Haupteingang, aus den Stockwerken an das
  Startfeld der Parkkarte. Das richtige Feld steht an jeder Stelle `notausgang`.
- **Mauerwerk ohne Raum** gibt es an zwei Stellen: hinter den Aufzugtüren (49 bis 53/22 bis 24, die Schächte) und im Lauf der Haupttreppe (43 bis 51/36 bis 40).
- **Lastenaufzug, Warenaufzug, Wäscheschacht, Müllschleuse** sind Stellen der Art `geraet`, keine Kartentüren. In die Servicegänge führt nur `G`.
- **Terrasse** liegt in der Karte des Erdgeschosses, `welt.frei` gilt nur für ganze Karten: Dort ist kein Tageslicht, Regen oder Nacht.

## Prüfung im Rahmen

`node --test test/ibiza-welt/zusatzkarten.test.mjs`: 8 von 9. Es fällt „Verzeichnisse: jede Zusatzkarte ist eine gültige Karte der Welt …“ mit
`park-hafenhotel…: welt.tuer zeigt auf kein begehbares Feld`, weil es die Karte `park` in diesem Stand nicht gibt; danach käme `Tür G führt nach park-gaenge, die Karte gibt es
nicht`. Mit Ersatzkarten für `park` und `park-gaenge` besteht derselbe Test 9 von 9.

Vier Tests der Ibiza-Welt gehen über alle Orte und zählen die Hotelorte mit, solange die Karten in `js/park/karten/` stehen:

| Datei | Meldung |
|---|---|
| `einbruch-zimmer` | 221 statt 72 Gästezimmer (`zimmer-528` ist nicht offen) |
| `entdecken-ecken` | `park-hafenhotel.etagenservice ist unbewacht` |
| `entdecken-fund` | `Tür 525` |
| `langlauf` | „Urlaub 13“: `Speichern und Laden verliert nichts`, eine Fundsache gehört in Zimmer 205 des Hotels, nach dem Laden in 2101 des Resorts (`entdecken/fund.js` nimmt jede offene Zimmertür des Verzeichnisses); „jedes Ereignis“: `gaeste-arschbombe`, der Bot macht Abstecher auf alle Zusatzkarten, sein Zufallsweg verschiebt sich |

Ohne die zwölf Verzeichniszeilen bestehen alle vier Dateien (32 von 32). Der Umzug nach `js/park/karten/` (Entwurf des Rahmens) nimmt genau diese Zeilen heraus.
