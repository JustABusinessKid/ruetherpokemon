# Park-Welt: Licht, Rand, Wetter im Bild (`js/park/bild/`, `js/park/wetter.js`, `js/park/gewitter.js`)

Stand 29.12.2026, Branch `pk-bau-bild`. Die Schichten hängen über das Grundpaket (`js/park/basis.js`) ein; das Gewitter liegt als letzte über denen aller Pakete (`zuletzt: true`, `js/park/index.js`).

## Was da ist

| Datei | Inhalt |
|---|---|
| `js/park/wetter.js` | Februarplan: `wetter(real, uhr)` für `WELT.wetter`, dazu `tagesart(tag)`, `gewitterZeiten(tag)`, `schauer(tag)`, `schneefall(tag)`, `frostmorgen(tag)` |
| `js/park/gewitter.js` | acht Gegenden mit je vier Zielen, Akte in Parkminuten (Aufzug 0, Front 20, Hoch 36, Abzug 68, danach 84, Ende 98), `bei()` (der Bolzen im Ausschnitt), Sprüche der fünf Rüthers |
| `js/park/bild/licht.js` | Uhr der Lichter (`ZEITEN`), Lichtkarten für `WELT.licht.fest`, Kunstlicht in Räumen ohne Fenster (`FENSTERLOS`: Gänge, Unterkünfte, Untergeschosse), Notlicht bei Stromausfall |
| `js/park/bild/lagen.js` | gebackene Lagen über und unter der Karte: Umland, Schnee am Boden und auf den Kronen, leuchtende Fenster, Lampen; Polarlicht über der Polarlichterwelt |
| `js/park/bild/leben.js` | Schornsteine, Ventile, Dampfstoß am Kesselplatz, Feuerschalen, Fackeln, Wasserfälle, Schimmer auf dem Wasser, Lichterketten, Lichthof der Laternen, Kegel des Leuchtturms, Spiegelung auf nassem Pflaster |
| `js/park/bild/wetter.js` | Schneefall in drei Tiefen, Frostnebel; auf jeder Karte unter freiem Himmel |
| `js/park/bild/himmel.js` | Waldkante am Horizont, Polarlicht |
| `js/park/bild/karten.gen.js`, `art/park/karte-lage-*` | erzeugt von `tools/park/wetterkarte.py`: 38 MB Schnee, 16 MB Umland, 1,5 MB Nacht. Nicht im Vorrat des Service Workers |

## Regeln

- **Strom:** Meldet das Modul `netze` `strom.notlicht.an` oder `quelle: 'aus'`, oder läuft ein Ereignis mit `ohneStrom`, gehen Laternen, Fenster, Leuchtturm aus. Feuer brennt weiter, drinnen leuchtet alle sieben Felder eine Notleuchte.
  Vorschau: `probe(true | false | null)` in `licht.js`.
- **Trocken** ist es auf jeder Karte ohne `welt.frei`. In Gängen, Unterkünften und Untergeschossen sieht und hört man vom Gewitter nichts (`still`).
- **Reduzierte Bewegung:** kein Bolzen im Vollbild, kein Zucken, Flammen und Lichterketten stehen, der Leuchtturm dreht sich nicht. Sonst höchstens drei helle Wechsel je Sekunde (Test in `wetter.test.mjs`).
- **Nichts fliegt weg, nichts brennt:** Alle Ziele haben die Art `dach` oder `meer`.
- **Wetter von Hand:** `__welt.stelle({ zeit: '19:30', wetter: 'schnee' })`; Lagen: `schoen`, `regen`, `aufzug`, `schnee`, `frost`, `gewitter`.

## Nach jeder Änderung an der Karte `park`

`python tools/park/wetterkarte.py schnee 3`, `nacht 3`, `stuetzen`, bei Änderungen am Kartenrand auch `umland 3` (rund neun Minuten). Die Lagen sind aus dem gebackenen Bild gerechnet: Ohne neuen Lauf liegt der Schnee auf dem alten
Stand. `test/park/bild-licht.test.mjs` prüft nur, ob jedes Bildstück da ist und die Ordner klein bleiben.

## Bildzeit

Rechenzeit je Bild in Firefox, 412 × 780 bei doppelter Dichte, Median an vier Plätzen, alt (Stand vor diesem Branch) gegen neu im Wechsel; die erste Stelle nach dem Start zählt nicht, dort laden noch Bilder.

| Wetter | alt | neu |
|---|---|---|
| Sonne, 12:00 und 19:30 | 3 bis 4 ms | 4 bis 5 ms |
| Regen, 12:00 und 19:30 | 4 bis 10 ms | 5 bis 11 ms |
| Schnee, 14:00 (alt: Sonne) | 3 bis 4 ms | 4 bis 5 ms |
| Frostnebel, 14:00 (alt: Sonne) | 3 ms | 4 ms |
| Gewitter, Akt Hoch, 14:00 (alt: Sonne) | 3 bis 4 ms | 6 bis 7 ms |

Schneefall und Nebel sind eigene Zeichenflächen, die nur verschoben werden; Umland, liegender Schnee und Nachtlichter legt der Browser wie die Karte.

## Fehlt

- Fenster der Innenräume zeigen weder Regen noch Blitz; der Raum wird beim Blitz nur heller (`js/ibiza/bild/fenster-innen.gen.js` kennt nur Ibizas Räume).
- Ausfälle einzelner Orte (`netze`, `ortOhneStrom`) sind nicht zu sehen, nur der ganze Park.
- Terrasse des Hafenhotels: Sie liegt auf der Karte der Lobby, `welt.frei` gilt nur für ganze Karten. Dort regnet und schneit es nicht.
- Fußspuren im Schnee.
- Die Schatten im Blitz rechnen mit dem Feldraster: Häuser gelten als gleich hoch, schräge Dachkanten sind auf Felder gerundet.
- Am Handy gemessen ist nichts, nur in Firefox bei 412 × 780.
