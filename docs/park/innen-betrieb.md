# Innenräume: Betriebshof, Toiletten, Flughafen-Lounge

Paket `pk-in-betrieb` (STAND Stufe 8, 9 und 12). Zehn Zusatzkarten aus dem Raumbaukasten, menschenleer gebacken, zusammen 0,18 MB Bilder.

| Datei | Inhalt |
|---|---|
| `tools/park/innen_betrieb.py` | die Räume: Grundriss, Möbel, Bereiche, Stellen, Türen, `welt` |
| `tools/park/moebel_betrieb.py`, `moebel_betrieb2.py` | neue Böden, Wandstile, Möbel und Wandschmuck (hängen sich in den Baukasten ein, `tools/ibiza/` bleibt unberührt) |
| `tools/park/innen_betrieb_bau.py` | backt alle oder genannte Karten; `--bild <ordner>` setzt sie aus den gebackenen Stücken zu PNG zusammen |
| `test/park/innen-betrieb.test.mjs` | Prüfung gegen die Karten-JSON und die Zahlen aus Auftrag und Detailbuch |

Bauen: `python tools/park/innen_betrieb_bau.py`. Prüfen: `node --test test/park/innen-betrieb.test.mjs test/ibiza-welt/zusatzkarten.test.mjs`.

## Karten

Feld (i, j) = Außenfeld (x0 + i, y0 + j) des `rechteck` der JSON, auch in den Obergeschossen. Ein Feld = 1,28 m. Alle Ausgänge außer in den
Obergeschossen sind `back`.

| Karte | Felder | Ausgang im Raum → Türfeld außen | Treppe `park-gaenge` | Bereiche (`<karte>.<bereich>`) | gezählt |
|---|---|---|---|---|---|
| `park-zentrale` | 21 × 13 | 0,11 → 357,366 | 10,6 „Verwaltung“ | empfang, personal, buchhaltung, treppenhaus, flur | 10 Arbeitsplätze, 6 Sitze |
| `park-zentrale-og1` | 21 × 13 | 11,4 → `park-zentrale` | – | besprechung, direktion, marketing, it, bereichsleitung, treppenhaus | 15 Arbeitsplätze, 8 Sitze am Besprechungstisch |
| `park-zentrale-og2` (Dach) | 21 × 13 | 10,4 → `park-zentrale-og1` | – | drohnenstation, photovoltaik, klimatechnik | 2 Drohnen |
| `park-kantine` | 23 × 13 | 22,11 → 400,366 | 12,6 „Mitarbeiterkantine“ | kueche, kuehlzelle, spuelkueche, muellschleuse, ausgabe, abholfenster, gastraum | 64 Sitzplätze |
| `park-werkstatt` | 22 × 15 | 20,13 → 424,366 | keine in der JSON | schreinerei, schlosserei, malerei, animatronik, kulissen | 4 Gewerke, 6 Kulissenstücke |
| `park-sanitaet` | 20 × 11 | 19,10 → 447,363 | 9,5 „Sanität“ | behandlung, bereitschaft, fahrzeughalle, zugang | 2 Fahrzeuge, 2 Betten, 6 Sitze |
| `park-lager` | 27 × 12 | 0,10 → 357,386 | 14,5 „Zentrallager“ | rampe, warenannahme, pforte, kuehlschleuse, aufzuege, muellpresse, leergut, wertstoffe | 2 Prüfplätze, 2 Aufzüge, 3 Rolltore |
| `park-energie` | 23 × 12 | 22,2 → 407,376 | 11,5 „Energiezentrale“ | trafostation, schaltanlage, generator-1, generator-2, tank, zugang, waescherei, kontrolle, kostuemfundus | 2 Trafos, 2 Generatoren, 1 Tank, 4 Kostümstangen |
| `park-wc` | 21 × 12 | 10,11 → woher man kam | – | damen, barrierefrei, wickelraum, herren, vorraum, putzecke | 12 Toiletten (eine barrierefrei, eine für Kinder) |
| `park-lounge` | 21 × 13 | 10,12 → 280,420 (Startfeld) | – | vorschau, nische-maschinen, nische-hafen, nische-dschungel, nische-polar, erfrischung, parkmodell, buchung, checkin, transfer, sitzgruppe-west, sitzgruppe-ost | 299,8 m², 10 Sitze |

Türen zwischen den Geschossen: `park-zentrale` 11,6 → `park-zentrale-og1`; `park-zentrale-og1` 9,6 → `park-zentrale-og2`; zurück jeweils über den
Ausgang, der hier „Treppe nach unten“ heißt. In der Lounge heißt er „Transfer zum Park“.

## Zahlen aus dem Detailbuch

Leitung und Verwaltung, 25 Plätze: 3 Direktion (einer davon `parkleiter`: Christians Schreibtisch), 4 Bereichsleitungen, 18 Verwaltung (Empfang 1,
Personal 4, Buchhaltung 5, Marketing 4, IT 4). Zwei Drohnen, zwei Prüfplätze, zwei Generatoren in getrennten Räumen, ein Tank. Für die Kantine nennt
das Detailbuch keine Platzzahl.

## Stellen für andere Pakete

Außer den Arten des Resorts (`tuer`, `theke`, `sitz`, `tisch`, `schlange`, `buffet`, `personal` mit Rolle, `geraet` mit Art, `bett`, `regal`, `kasse`):

| Art | Wo | Drittes Feld |
|---|---|---|
| `aufzug` | Verwaltung, Kantine, Anlieferung | lastenaufzug, warenaufzug, lastenaufzug-1, lastenaufzug-2 |
| `tor` | Werkstatt, Sanität, Anlieferung | rolltor, loeschfahrzeug, notarztwagen, rampe-1, rampe-2, entsorgung |
| `fahrzeug`, `einstieg` | Sanität, Anlieferung | loeschfahrzeug, notarztwagen, gabelstapler |
| `drohne` | Dach | Nummer |
| `dashboard` | Besprechungsraum | – |
| `abholung` | Kantine | – |
| `rueckgabe` | Kantine (Tabletts) | – |
| `wertstoff` | Kantine, Anlieferung | Sorte |
| `palette` | Anlieferung | Ware |
| `kulissenteil`, `animatronik` | Werkstatt | Welt |
| `kostueme` | Kostümfundus | Welt |
| `behandlung` | Sanität | – |
| `modell`, `ansehen` | Lounge | Welt oder `park` |
| `treff` | Lounge | `ankunft`: hier kommt die Familie am 1.2. an |
| `schild`, `wickeltisch`, `muelleimer`, `wc` | Toiletten | Welt des Schilds, Art |

## Türen der Außenkarte, die auf `park-wc` führen

Eine Karte für alle 18 Anlagen: Jedes dieser Türfelder braucht in `park` `enter: "park-wc"`. Der Ausgang führt an die Tür zurück, durch die man kam;
wer nicht durch eine Tür kam, landet vor `wc-ma`. Die Schilder der vier Welten hängen alle im Vorraum (Zahnrad, Anker, Pyramide, Schneestern, ohne Schrift).

| Kennung | Name | Welt | Türfeld außen |
|---|---|---|---|
| `wc-ma` | Toiletten Maschinen | Reich der Maschinen | 226, 350 |
| `wc-ma2` | Toiletten Schlackengasse | Reich der Maschinen | 196, 306 |
| `wc-ma3` | Toiletten Kohlengasse | Reich der Maschinen | 306, 302 |
| `wc-ma4` | Toiletten Verteilerplatz | Reich der Maschinen | 240, 370 |
| `wc-ma5` | Toiletten Ventilgasse | Reich der Maschinen | 253, 270 |
| `wc-ma6` | Toiletten Hinterhof | Reich der Maschinen | 219, 344 |
| `wc-ha` | Toiletten Hafen | Hafenstadt | 194, 154 |
| `wc-ha2` | Toiletten Teergasse | Hafenstadt | 135, 176 |
| `wc-ha3` | Toiletten Hansaplatz | Hafenstadt | 184, 119 |
| `wc-ha4` | Toiletten Netzmachergasse | Hafenstadt | 234, 165 |
| `wc-ha5` | Toiletten Hafenbecken | Hafenstadt | 196, 223 |
| `wc-ds` | Toiletten Dschungel | Dschungelabenteuer | 363, 201 |
| `wc-ds2` | Toiletten Schlucht | Dschungelabenteuer | 289, 202 |
| `wc-ds3` | Toiletten Tempelring | Dschungelabenteuer | 392, 130 |
| `wc-ds4` | Toiletten Ahnenpfad | Dschungelabenteuer | 265, 148 |
| `wc-ds5` | Toiletten Pyramide | Dschungelabenteuer | 333, 104 |
| `wc-po` | Toiletten Polar | Polarlichterwelt | 343, 274 |
| `wc-po2` | Toiletten Dorfplatz | Polarlichterwelt | 371, 233 |

## Erfunden

- Alle Grundrisse innerhalb der Umrisse (die JSON enthält keine), die Verteilung der Verwaltung auf zwei Geschosse, das Dach außer den zwei Drohnen und
  der Photovoltaik (Mast, Wetterstation, Klimageräte, Dachluke, Lage aller Teile).
- Kantine: Aufteilung, Platzzahl 64, was in den Auslagen liegt.
- Werkstatt: die vier Kulissenteile in Arbeit (Zahnrad, Anker mit Steuerrad, Sandsteinkopf, Eiskristalle), zwei bemalte Wände, die halb offene Figur, der Bahnwagen, der Kran.
- Sanität: Hallentore nach Süden, Ausstattung. Anlieferung: Pforte, Kühlschleuse, Hochregal. Energiezentrale: Lage der Räume, Leitungstrassen, Zahl der Maschinen.
- Toiletten und Lounge ganz: Die 18 Umrisse der JSON sind verschieden groß und gedreht, `park-wc` folgt keinem davon. Die Lounge hat kein `rechteck`.

## Abweichungen

- Energiezentrale: Das Türfeld der JSON ist die Nordostecke. Der Baukasten kennt keine Tür in der obersten Zeile, der Ausgang liegt zwei Felder südlich davon in der Ostwand.
- Werkstatt: Für sie nennt die JSON keine Treppe zum Servicegang; es gibt keine.
- Toiletten: Je Welt anders wäre nur mit vier Karten möglich. Es ist eine, die Schilder aller vier Welten hängen zusammen im Vorraum.

## Fehlt

- `park` und `park-gaenge` gibt es in diesem Branch nicht. Bis dahin scheitert in `test/ibiza-welt/zusatzkarten.test.mjs` die Prüfung „Verzeichnisse: jede Zusatzkarte ist
  eine gültige Karte der Welt …“ mit `park-zentrale: welt.tuer zeigt auf kein begehbares Feld`; danach käme „Tür g führt nach park-gaenge, die Karte gibt es nicht“.
  Mit zwei Platzhalterkarten (`park` aus dem Raster der JSON) besteht sie.
- Aufzüge, Rolltore, Fahrzeuge und Drohnen sind Stellen ohne Funktion. Die Aufzüge führen nirgends hin, der Weg nach unten ist die Treppe.
- Nichts bewegt sich: Dashboard, Wäschetrommeln, Schweißlicht und Anzeigetafel sind gebackene Bilder.
- Öffnungszeiten (Kantine 7 bis 23 Uhr) und Zutritt je Personal stehen nicht in den Karten.
- Rahmen, `test/ibiza-welt/bot.mjs` Zeile 11: Der Testbot der Ibiza-Welt macht seine Abstecher auf alle Zusatzorte. 75 der 285 sind jetzt Räume des Parks, in denen noch
  nichts zu tun ist; damit scheitern in `langlauf.test.mjs` „Urlaub 13“ (17 statt 20 verschiedene Aktivitäten) und „Dabei hat jedes Ereignis stattgefunden“ (`gaeste-arschbombe`).
  Mit einer Kopie des Bots, die Orte `park-…` auslässt, bestehen alle vier Tests (23 und 22 verschiedene). Jedes Paket mit Parkkarten verschiebt diese Zahlen.
