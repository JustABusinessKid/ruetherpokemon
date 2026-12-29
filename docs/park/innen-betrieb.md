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
Ausgang, der hier „Treppe nach unten“ heißt und als Treppenabgang gemalt ist (`oben()` in `innen_betrieb.py`; der Baukasten malt sonst eine Haustür mit
Vordach). `welt.tuer` der Obergeschosse nennt die Treppe des Geschosses darunter. In der Lounge heißt der Ausgang „Transfer zum Park“.

**Kulissentüren.** Vor jeder Treppe zum Servicegang liegt eine getarnte Tür, ohne sie führt vom Ausgang kein Weg zur Treppe (Test). Verwaltung 7,9 und Kantine
10,8: Tapetentür in der Holzwand. Sanität 9,7, Anlieferung 14,7, Energiezentrale 12,6: genietete Eisentür mit Zahnrad; in Sanität und Anlieferung in einem kleinen
Vorraum aus Mauerwerk, in der Energiezentrale liegt die ganze Technik mit dahinter.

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
| `kulissentuer` | Verwaltung, Kantine, Sanität, Anlieferung, Energiezentrale | – |
| `schild` | Toiletten | `welt`, dazu viertes und fünftes Feld: Mitte der leeren Scheibe an der Wand (siehe unten) |
| `wickeltisch`, `muelleimer`, `wc` | Toiletten | Art |

## Türen der Außenkarte, die auf `park-wc` führen

Eine Karte für alle 18 Anlagen: Jedes dieser Türfelder braucht in `park` `enter: "park-wc"`. Der Ausgang führt an die Tür zurück, durch die man kam;
wer nicht durch eine Tür kam, landet vor `wc-ma`.

**Schild der Welt.** Dem Eingang gegenüber hängt ein Leuchtkasten mit leerer Scheibe. Dazu liegen vier Bilder ohne Schrift, 39 × 39 Pixel, 32 Pixel je Feld wie die Karte:
`art/park/karte-park-wc/schild-maschinen.webp` (Zahnrad), `schild-hafen.webp` (Anker), `schild-dschungel.webp` (Pyramide), `schild-polar.webp` (Schneestern). Ihre Mitte
gehört auf Feld 10; 5,84 (viertes und fünftes Feld der Stelle `schild`), dann decken sie die Scheibe genau. Welches Bild hängt, folgt aus der Tür, durch die man kam
(Spalte Welt der Tabelle). Gemalt wird es noch nicht, siehe „Fehlt“.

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
- Kantine: Aufteilung, Platzzahl 64, was in den Auslagen liegt, Tischblumen und Pendelleuchten.
- Dachrand, Dachhaus und die Fensterreihe der Fassade unter der Südbrüstung des Verwaltungsdachs; die Vorräume mit den Kulissentüren.
- Werkstatt: die vier Kulissenteile in Arbeit (Zahnrad, Anker mit Steuerrad, Sandsteinkopf, Eiskristalle), zwei bemalte Wände, die halb offene Figur, der Bahnwagen, der Kran.
- Sanität: Hallentore nach Süden, Ausstattung. Anlieferung: Pforte, Kühlschleuse, Hochregal. Energiezentrale: Lage der Räume, Leitungstrassen, Zahl der Maschinen.
- Toiletten und Lounge ganz: Die 18 Umrisse der JSON sind verschieden groß und gedreht, `park-wc` folgt keinem davon. Die Lounge hat kein `rechteck`.

## Abweichungen

- Energiezentrale: Das Türfeld der JSON ist die Nordostecke. Der Baukasten kennt keine Tür in der obersten Zeile, der Ausgang liegt zwei Felder südlich davon in der Ostwand.
- Werkstatt: Für sie nennt die JSON keine Treppe zum Servicegang; es gibt keine.
- Toiletten: Der Vertrag verlangt eine Karte für alle 18 Anlagen und verbietet denselben Raum unter anderem Namen, gebackene Bilder gelten für die ganze Karte. Das
  Schild ist deshalb nicht eingebacken, sondern ein Bild je Welt für den leeren Leuchtkasten.

## Fehlt

- `park` und `park-gaenge` gibt es in diesem Branch nicht. Bis dahin scheitert in `test/ibiza-welt/zusatzkarten.test.mjs` die Prüfung „Verzeichnisse: jede Zusatzkarte ist
  eine gültige Karte der Welt …“ mit `park-zentrale: welt.tuer zeigt auf kein begehbares Feld`; danach käme „Tür g führt nach park-gaenge, die Karte gibt es nicht“.
  Mit zwei Platzhalterkarten (`park` aus dem Raster der JSON) besteht sie.
- Das Weltschild der Toiletten wird noch nicht gemalt: Es braucht eine Bildschicht des Parkpakets (`karten: ['park-wc']`), die weiß, durch welche Tür der Außenkarte die Gruppe
  kam. `js/app.js` merkt sich das in `ibiza.back` (Karte und Feld), reicht es aber nicht an die Welt weiter. Bis dahin bleibt die Scheibe leer.
- Aufzüge, Rolltore, Fahrzeuge und Drohnen sind Stellen ohne Funktion. Die Aufzüge führen nirgends hin, der Weg nach unten ist die Treppe.
- Nichts bewegt sich: Dashboard, Wäschetrommeln, Schweißlicht und Anzeigetafel sind gebackene Bilder.
- Öffnungszeiten (Kantine 7 bis 23 Uhr) und Zutritt je Personal stehen nicht in den Karten.
- Rahmen, `test/ibiza-welt/bot.mjs` Zeile 11: Der Testbot der Ibiza-Welt macht seine Abstecher auf alle Zusatzorte, 75 der 285 sind Räume des Parks, in denen noch nichts zu
  tun ist. Sein Weg hängt an der Zahl der Orte, Felder und Stellen und verschiebt sich mit jeder Karte. Am ersten Stand dieses Pakets scheiterten damit in `langlauf.test.mjs`
  zwei Tests (17 statt 20 verschiedene Aktivitäten; `gaeste-arschbombe`). Am jetzigen Stand bestehen alle vier, zweimal gemessen mit gleichen Zahlen, aber ohne Reserve:
  Urlaub 11 hat 25 Starts (Grenze 24) mit 20 verschiedenen (Grenze 20), Urlaub 13 hat 39 mit 27. Mit einer Kopie des Bots, die `^park-` in Zeile 11 auslässt, sind es 30 mit 23
  und 31 mit 22. Die Ursache ist also nicht beseitigt; die Datei gehört nicht zu diesem Paket.
