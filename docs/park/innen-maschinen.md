# Innenräume „Reich der Maschinen und Eingang“ (Stufe 8)

Fünfzehn Zusatzkarten `park-<kennung>` für die zwölf Gebäude der Gruppe (drei davon mit Obergeschoss `-og1`). Werkzeug: `tools/park/innen_maschinen.py` (Räume), `innen_maschinen_basis.py`
(Geometrie aus der JSON, Raum mit Ausgang in jeder Wand), `moebel_maschinen.py`, `moebel_maschinen2.py` und
`moebel_maschinen3.py` (Böden, Wände, Möbel). `tools/ibiza/*` wird nur gelesen.

```
python tools/park/innen_maschinen.py backe [kennung …]          Bilder, Karte, Orte, Verzeichniszeilen (über tools/ibiza/zusatz.py park raum)
python tools/park/innen_maschinen.py bild <ordner> [kennung …]  PNG zum Ansehen (Grund- und Deck-Ebene)
node --test test/park/innen-maschinen.test.mjs test/ibiza-welt/zusatzkarten.test.mjs
```

Gleichzeitig backen geht erst, wenn alle Karten im Verzeichnis stehen (das erste Eintragen schreibt `index.js`).

## Vertrag

- Feld (i, j) = Außenfeld (x0 + i, y0 + j) des `rechteck` der JSON, 1 Feld = 1,28 m. Umriss gerastert (Feldmitte im Vieleck), Wand nach innen, nach Norden zwei Reihen.
- Ausgang `x` = Wandfeld, das dem Türfeld der JSON am nächsten liegt und innen 2 × 2 freie Felder hat; `enter: 'back'`, `welt.tuer = { karte: 'park', at: Türfeld außen }`.
  Wer über den Wartebereich oder die Treppe kam, geht trotzdem nach draußen: `js/app.js` nimmt für `back` dann `welt.tuer`.
- Begehbare Fläche hängt immer zusammen: `ParkRoom` schließt Lücken hinter Möbeln und bricht ab, wenn mehr Felder abgeschnitten sind als `zu` erlaubt.
- Der Bau bricht außerdem ab, wenn Wandschmuck über die sichtbare Wandfläche hinausragt oder ein Platz für Personal auf einem gesperrten Feld liegt (erlaubt ist der
  obere Rand eines Tresens mit freiem Boden dahinter).
- Obergeschosse: Ausgang `x` führt über die Treppe ins Erdgeschoss, die Treppe liegt in beiden Ebenen auf demselben Feld.
- `park` und `park-gaenge` fehlen in diesem Branch. Bis dahin scheitert in `test/ibiza-welt/zusatzkarten.test.mjs` der Test „Verzeichnisse: jede Zusatzkarte …“
  an `park-kassen: welt.tuer zeigt auf kein begehbares Feld` (danach käme `Tür S führt nach park-gaenge, die Karte gibt es nicht`). Mit zwei leeren
  Platzhalterkarten für `park` und `park-gaenge` besteht er.

- `test/ibiza-welt/bot.test.mjs` ist seit diesen Karten rot (`die Box wird über viele Runden getragen (27 Takte)`): Der Bot zieht seine Abstecher per Zufall aus allen Orten
  der Zusatzkarten (`ABSTECHER` in `test/ibiza-welt/bot.mjs`). Jeder neue Ort verschiebt die Folge zu `seed: 5`. Ohne die Karten `park-*` in dieser Liste besteht er. Die Datei
  gehört nicht zu diesem Paket und ist unverändert.

## Karten

| Karte | Felder | Bereiche | Plätze (gezählt) |
|---|---|---|---|
| `park-giesshalle` | 36 × 54 | einstieg, ausstieg, bedienstand, schlange, premium, giessboden, kettenlift, ofenreihe, kokillenfeld, ausgang, ausgangsweg, personal, suedhalle | 3 × 6 Einstiege, 165 Warteplätze, Premium-Gang 66 |
| `park-warte-dive` | 17 × 22 | eingang, umkleide, meisterbuero, steg, giessgrube | 241 Warteplätze |
| `park-warte-dive-og1` | 17 × 22 | premium, lounge, modellsaal | 36 Stehplätze auf dem Läufer, 18 Sitzplätze |
| `park-turbinenhalle` | 51 × 33 | zugang, bahnsteig, bedienstand, turbinen, fotostand, personal, launchtunnel, kehre | 5 × 4 Einstiege, 119 Warteplätze |
| `park-warte-mlc` | 15 × 16 | schlange, turbinen (Gasse zwischen den Maschinen) | 168 Warteplätze |
| `park-kesselhaus` | 17 × 21 | gastraum, theke, kueche, spuelkueche, kuehlzelle, muellschleuse | 60 Sitzplätze |
| `park-kesselhaus-og1` | 17 × 21 | galerie, nischen, fenster, tafeln, treppe | 140 Sitzplätze (zusammen 200) |
| `park-dampfkessel` | 15 × 15 | gastraum, kueche, lager | die 80 Plätze sind die Terrasse der Außenkarte |
| `park-schornstein-lounge` | 15 × 13 | theke, kueche, gastraum | 32 Sitzplätze |
| `park-schornstein-lounge-og1` | 15 × 13 | kamin, rundbank, nischen | 28 Sitzplätze (zusammen 60) |
| `park-mechanikerladen` | 14 × 14 | kasse, dampfmaschinen, zahnraeder, kleidung | |
| `park-premium-lounge` | 13 × 15 | empfang, bar, kamin, getraenke | 10 Sitzplätze, 5 an Theke und Empfang |
| `park-info-ma` | 13 × 12 | schalter, ausgabe, kinderwarteraum, erste-hilfe | 2 Plätze für Mitarbeiter, 4 Kinderstühle |
| `park-kassen` | 12 × 10 | kasse, gaesteservice, verleih, schliessfaecher, fundbuero | 2 Kassen, 1 Service, 1 Fundbüro |
| `park-medizin-1` | 12 × 10 | anmeldung, behandlung, notfall, anfahrt | 3 Liegen, 1 Fahrtrage |

Türen außer dem Ausgang: Gießhalle (35, 34) ↔ Wartebereich (1, 16); Gießhalle (35, 31) ↔ Premium-Galerie (1, 13); Wartebereich (12, 14) ↔ Premium-Galerie (12, 14);
Turbinenhalle (3, 2) ↔ Wartebereich (9, 14); Kesselhaus (9, 2) ↔ Galerie (9, 2); Schornstein-Lounge (9, 3) ↔ Obergeschoss (9, 3).
Treppen zu `park-gaenge`: Gießhalle (22, 37), Turbinenhalle (26, 15), Kesselhaus (4, 16).

**Premium-Zugang zum Sturz der Maschine.** Haustür → ummauerter Vorraum (4 Felder). Die Schwingtür nach Norden führt in die Schlange, die Treppe nach Süden auf die
Premium-Galerie, deren eigene Tür in der Gießhalle hinter einer Schutzwand mündet; der Gang dahinter endet am Bahnsteig. Zwischen `schlange` und `schlange-premium`
steht überall Wand (Test mit `sieht` aus `figuren.js`).

## Stellen für andere Pakete

Neben den Arten aus `tools/ibiza/orte.py` (sitz, tisch, theke, kasse, personal, geraet, regal, buffet, bett, spind, aufzug, tuer, verkauf):

- `schlange` [x, y, nr, personen]: Felder der Warteschlange in Laufrichtung, `nr` = Schritte ab dem Eingang, `personen` bei 2 je m². `schlange-premium` ebenso.
- `zugang` [x, y, „schlange“ | „premium“]; `einstieg` und `ausstieg` [x, y, Reihe oder Wagen, Plätze]; `halt` [x, y, Bahn, Plätze]; `blitz` (Lampen des Launchtunnels).
- `durchlass` [x, y, wohin]: Schwingtür, Pforte oder Zimmertür in einem begehbaren Feld, für Gäste offen. `aussicht`: Blick von der Galerie in den Gastraum.
- `kulissentuer` [x, y, Name]: begehbares Feld, gemalt als Kesselblech, Regal oder Kühltür. Hier gehört der Zutritt hin (Personal, Generalschlüssel).
- `abholung` (Abholfenster für Vorbestellungen), `ausgabe` [x, y, was] (Pflaster, Sonnencreme, Ladekabel, Regenponcho), `verleih` (Rollstuhl, Bollerwagen).
- `kuehlzelle`, `muellschleuse`, `anfahrt` (Notarztwagen), `unterfuehrung`.
- Rollen an `personal`: bedienung, einweisung, abfertigung, aufsicht (Bahnen); koch, bestellung, abholung, kasse, service, fund, info, empfang, foto, sanitaeter, techniker
  (Kehre im Launchtunnel).

## Bahnen

Die Gleise folgen den Mittellinien der JSON (`bahn-dive`, `bahn-mlc`), in Felder umgerechnet und geglättet, gebacken als festes Gleis ohne Zug. In der Gießhalle liegt
der Lift auf der Deck-Ebene (man geht darunter durch) und endet am Dachdurchbruch. In der Turbinenhalle ist das Launchgleis ein eigener Tunnel hinter der Wand.
Die Bahnsteigkanten folgen der Mittellinie: Turbinenhalle 0,64 m, Einstieg der Gießhalle 1,66 m (Zug sechs Plätze breit). Im Test liegt jeder `einstieg` der Turbinenhalle 1,05 bis 1,11 m
neben der Gleismitte.

## Erfunden

- Die Obergeschosse der Schornstein-Lounge und des Wartebereichs (beide Gebäude sind laut JSON 12 m hoch) und der Premium-Weg über die Galerie.
- Modellsaal mit dem Modell der Bahn, Schutzwand in der Gießhalle, Speisepumpe, Umrichter, Kondensatoren und Dampfleitung der Kehre, Verkaufswagen im Zusatzlager.
- Alle Grundrisse und die Lage der Bereiche; die Verbindungstüren zwischen Wartebereichen und Stationen (die Turbinenhalle liegt zehn Felder vom Wartebereich entfernt,
  der Gang dazwischen ist nur eine Tür); die Unterführung unter dem Gleis der Gießhalle; die Personalräume in beiden Hallen; Laufkran,
  Kokillenfeld und Rinne; Kaminrunde der Premium-Lounge; Spielzeug im Kinderwarteraum.
- 2 Personen je m² für die Warteplätze.
- Der Lastenaufzug an der Treppe zum Servicegang ist zugleich der Warenaufzug des Kesselhauses. Dampfkessel und Schornstein-Lounge haben laut JSON keine Servicegangtür im Umriss:
  Warenaufzug, Kühlzelle und Müllschleuse sind dort gemalte Türen mit Stelle, ohne Kartenwechsel.

## Fehlt

- Ein zweites Türfeld für Premium in der Außenkarte: Die JSON hat für den Wartebereich nur eines, die Wege trennen sich deshalb erst im Vorraum.
- Stellen für die fünf Turbinen nördlich des Gleises: Dort kommt niemand hin, sie sind nur gemalt.
- Der Wartebereich Sturz der Maschine fasst allein 241 Personen; die 400 ergeben sich mit dem Zugang in der Gießhalle (406).
- Bewegung: Riemen, Turbinen, Presshammer, Laufkran, Glut und Blitze sind gebacken und stehen still. Klang ebenso.
- Kinderwagenparkplatz der Information (Außenkarte).
