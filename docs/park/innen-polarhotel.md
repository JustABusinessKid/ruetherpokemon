# Hotel Polarforschungsstation: Innenräume (Stufe 8)

Vier Karten, je 45 × 35 Felder zu 1,28 m, deckungsgleich mit dem `rechteck` der Karten-JSON: Feld (i, j) jedes Geschosses = Außenfeld (411 + i, 218 + j).
Quelle: `tools/park/innen_polarhotel.py` (Grundrisse, Bereiche, Türen), `tools/park/moebel_polarhotel.py` (Farben, Böden, Wandschmuck, Schleusen, Türen, Glasdecke),
`tools/park/moebel_polarhotel2.py` (Möbel). Prüfung: `node --test test/park/innen-polarhotel.test.mjs`.

Bauen, je Karte ein Aufruf:

```
python tools/ibiza/zusatz.py raum tools/park/innen_polarhotel.py park-polarhotel        (ebenso -og1, -og2, -og3)
```

**Zimmerpreis im Schnitt 340 Euro** (Detailbuch F2). 80 Zimmer: 28 + 28 + 24, davon **24 Premiumzimmer** mit Polarlicht-Glasdecke.

## Karten und Bereiche

| Karte | Inhalt | Art |
|---|---|---|
| `park-polarhotel` | Erdgeschoss | `hotel` |
| `park-polarhotel-og1` | Deck 1 · Funkdeck, Kabinen 101 bis 128, Funkraum | `kabinendeck` |
| `park-polarhotel-og2` | Deck 2 · Messdeck, Kabinen 201 bis 228 (zehn davon Zweierkabinen), Messwarte | `kabinendeck` |
| `park-polarhotel-og3` | Deck 3 · Polarlichtdeck, 301 bis 324: vier Suiten (301 bis 304), 20 Premiumkabinen, Observatorium | `kabinendeck` |

**Erdgeschoss**, 15 Bereiche, 64 Sitzplätze (das Detailbuch nennt für das Hotel keine Zahl):

| Bereich `park-polarhotel.…` | Was | Stellen |
|---|---|---|
| `schleuse` | Windfang hinter dem Eingang: Parkahaken, Stiefelregal, Bank | tuer, notausgang, sitz 2, regal, klang wind |
| `empfang` | Stationsleitung: Pult mit zwei Plätzen, Karte, Uhren, Schlüsselbrett, Schlitten, Eisbohrkern | personal 2, theke 7, kasse, schlange 4, treff, sitz 5 |
| `funkbuero` | Funkbüro der Stationsleitung, Tresor (gesperrt) | personal 2, funk, safe, sitz 5 |
| `gepaeckraum` | Gepäck, Pakete und Einkäufe aus dem Park | personal, theke 4, kasse, geraet kofferbock, pakete |
| `wc-vorraum`, `wc` | zwei Toiletten, zwei Duschen | wc 2, dusche 2, sitz 2 |
| `kartenraum` | zwei Kartentische, Logbuchpult, Bücherregale, Kartenschränke | karte 2, logbuch, regal 6, sitz 10 |
| `treppenhalle` | Treppe, zwei Aufzugkabinen, Wetterpult | tuer 4, aufzug 2, sitz 7, treff |
| `aufenthaltsraum` | Ofen, Felle, Sofas, Spieltische, Funkecke, Panoramaschirm mit Polarlicht | sitz 21, tisch 2, funk, klang ofen, personal, notausgang |
| `gang` | temperierter Gang zur Halle, Thermometer von warm nach kühl | tuer 2, notausgang, kulissentuer, sitz 4, klang heizung |
| `ausruestung` | Ausgabe von Parkas, Stiefeln, Seilen, Schneeschuhen, Lampen, Helmen, Ski | personal, theke 3, schlange 3, regal 7, spind, notausgang |
| `waeschelager`, `personalraum`, `personalflur`, `technik` | für Gäste gesperrt (`nur-personal`, `personal`): Wäsche mit eigenen Wagen, Pause, Treppe und Lastenaufzug zum Servicegang, Fernwärme-Übergabe | personal je 1, aufzug last, geraet waermetauscher, pumpe |

**Decks** (Sitzplätze ohne Kabinen: 5, 4, 6; Betten: 28, 38, 24): `flur-nord`, `flur-sued` (Art `gang`), `deckhalle`, ein eigener Raum je Deck (`funkraum`, `messwarte`, `observatorium`) und die Kabinen.

**Kabinen** sind Orte der Art `zimmer`: `park-polarhotel-og<n>.zimmer-<nr>`, Name „Kabine 101“, „Zweierkabine 201“, „Premiumkabine 305“, „Suite 301“.
Merkmale: `deck-<n>`, `flur-nord` oder `flur-sued`, dazu `zweier`, `premium`, `glasdecke`, `suite`. Jede hat bett, wc, dusche, safe, bullauge, geraet (messpult, spind, waschbecken) und klang funk;
Zweierkabinen zwei bett; Suiten dazu Wanne, Ofen, Sofa; Premium die Stelle glasdecke. Eine Kabine misst 4 × 4 Felder (26 m² mit Bad), eine Suite 9 × 4 (59 m²).

Die Tür jeder Kabine ist eine Stelle im Flur: `kabinentuer` [x, y, Zimmernummer]. Sie heißt mit Absicht nicht `zimmertuer`: Über `zimmertuer` verteilen Fundbüro und Türgespräche des Resorts
(`js/ibiza/entdecken/fund.js`) ihre Zimmer, und die Rivalen (`js/ibiza/gegner/hilfe.js`) nehmen jeden Ort `zimmer` mit Minibar und Balkon. Beides trifft das Polarhotel so nicht.

Zwei Merkmale des Resorts fehlen mit Absicht: `verboten` (für jeden solchen Ort verlangt `entdecken-ecken.test.mjs` eine Wache des Resorts; hier steht `nur-personal`) und
`offen` an den Kabinen (`einbruch-zimmer.test.mjs` zählt damit die 72 bewohnten Zimmer des Resorts; hier sind alle 80 Türen offen gebaut).

## Türen

| Tür | Feld innen | Ziel |
|---|---|---|
| Ausgang (Eingang des Hotels) | Erdgeschoss 0/17 | `back`, `welt.tuer` = park 411/235 (Türfeld der JSON) |
| Treppe zum Servicegang „Polarhotel“ | Erdgeschoss 19/30 | `park-gaenge`, genau unter dem Außenfeld 430/248; davor die Kulissentür im Gang, Feld 17/28 bis 17/30 (Stellen `kulissentuer` beiderseits) |
| Temperierter Gang zur Halle | Erdgeschoss 34/33 | `park-polarhalle`, Außenfeld 445/251 |
| Treppe hinauf, hinab | 21/12 und 22/12, 23/12 und 24/12 | nächstes Geschoss, in allen Geschossen dieselben Felder |
| Aufzug 1 | 18/12 | Erdgeschoss ↔ Deck 2, Deck 1 ↔ Deck 3 |
| Aufzug 2 | 19/12 | Erdgeschoss ↔ Deck 3 (hält auf Deck 1 und 2 nicht) |

Eine Tür des Rahmens führt auf genau eine Karte. Darum hat jede Aufzugkabine je Geschoss ein festes Ziel; mit den Treppen ist jedes Geschoss mit jedem in einem Schritt verbunden.

**Rettungswege** (Türen ins Freie, Stelle `notausgang` [x, y, `park:<Feld draußen>`]):

| Geschoss | Tür innen | Feld draußen |
|---|---|---|
| Erdgeschoss | 0/17 Schleuse | 411/235 |
| Erdgeschoss | 43/18 Aufenthaltsraum | 455/236 |
| Erdgeschoss | 43/26 Ausrüstungsraum | 455/244 |
| Erdgeschoss | 8/33 Personalflur | 419/252 |
| Erdgeschoss | 32/33 Gang zur Halle | 443/252 |
| Deck 1 bis 3 | 0/26 Flur Süd West (zugleich Feld `x`) | 409/244, Fluchttreppe |
| Deck 1 bis 3 | 43/26 Flur Süd Ost | 455/244, Fluchttreppe |
| Deck 1 bis 3 | 42/10 Flur Nord Ost | 455/235, Fluchttreppe an der Ostwand entlang |

Die Felder im Osten und Süden liegen auf Notgasse 8 der Karte `park` (Branch `pk-karte`); im Raster der JSON sind sie noch Hecke und Baumasse. Der Test prüft gegen die Karte `park`, sobald es sie gibt,
vorher gegen Raster und Notgasse 8. Im Norden steht Kulisse an der Wand, dort gibt es keine Tür. Längster Weg bis zur nächsten Tür ins Freie: Erdgeschoss 37 Felder (47 m), Decks 48 Felder (61 m).

## Erfunden (die JSON enthält keine Raumpläne)

- Alle Grundrisse sind erfunden, dazu die vier Geschosse zu je 3,5 m bei 14 m Höhe; 28, 28 und 24 Kabinen; Nummern; Namen der Decks; Zweierkabinen, Etagenkojen, Suiten.
- 24 Premiumzimmer, alle auf dem obersten Deck, weil nur dort eine Glasdecke Platz hat.
- Funkraum, Messwarte, Observatorium, Gepäckraum, Funkbüro, Fernwärme-Übergabe, Duschen.
- Lage der Tür zur Halle, aller Notausgänge außer dem Eingang, der Fluchttreppen und der Kulissentür. Ziele der Aufzüge.

## Fehlt oder gehört anderen Paketen

- **`park`, `park-gaenge`, `park-polarhalle`** gibt es in diesem Branch nicht. `test/ibiza-welt/zusatzkarten.test.mjs` bricht deshalb in „Verzeichnisse …“ ab: „park-polarhotel: welt.tuer zeigt auf kein begehbares Feld“
  (danach käme „führt nach park-gaenge“ und „führt nach park-polarhalle, die Karte gibt es nicht“). Mit der Karte `park` aus `pk-karte` und zwei leeren Probekarten ist der Test vollständig grün.
- **`test/ibiza-welt/langlauf.test.mjs`**, „Urlaub 13“ (20 statt 24 Aktivitäten, 16 statt 20 verschiedene) und „Dabei hat jedes Ereignis stattgefunden“ (`gaeste-aquajogging`), schlagen fehl, seit die Karten eingetragen sind:
  Der Bot (`bot.mjs`, `ABSTECHER`) macht im August-Urlaub jeden vierten Rundgang auf eine beliebige Zusatzkarte, auch in den Park. Nimmt man dort `park-*` aus, sind alle vier Tests der Datei grün (gemessen am 28.12.2026). `bot.mjs` gehört dem Rahmen.
- **Die Türen passen in der Lage nicht genau:** Die Halle (Branch `pk-in-polar`, Stand 28.12.2026) hat ihre Hoteltür bei Außenfeld 430/258, das Hotel bei 445/251. Unter 430 liegen im Hotel Servicetreppe und Personalflur. Dazwischen
  sind 6 Zeilen, darin Notgasse 8. Für den Rahmen zählt nur die Kennung, der Weg führt richtig.
- **Rahmen:** `back` führt immer an `welt.tuer` oder an die Tür, durch die man kam. Wer durch einen Notausgang geht, kommt deshalb nicht am genannten Feld draußen heraus, sondern im Erdgeschoss am Eingang, von den Decks bei 409/244.
  Eine Tür mit Zielfeld auf einer anderen Karte als `out` kennt der Rahmen nicht.
- **Bewegung und Klang:** Polarlicht in Bullaugen, Schirmen und Glasdecken ist gebacken und steht still. Die Stellen für bewegtes Licht (`bullauge`, `glasdecke`) und Klang (`klang`: funk, ofen, wind, heizung, lueftung, pumpe) sind da, die Schicht dazu fehlt.
- **Regeln:** Schließzeit der Tür zur Halle (23 Uhr), Einchecken, Ausrüstung leihen, Zimmerpreis als Buchung: Stellen sind da, Verhalten fehlt.
- **Küche und Bar** gibt es nicht: Das Hotel hat laut Auftrag keine eigene Bar, die Gäste nutzen die Eisbar und das Arktische Café. Der Personalraum hat Spüle und Kühlschrank.
