# Park-Welt: Licht, Rand, Wetter im Bild (`js/park/bild/`, `js/park/wetter.js`, `js/park/gewitter.js`)

Stand 29.12.2026, Branch `pk-bau-bild`. Die Schichten hängen über das Grundpaket (`js/park/basis.js`) ein; das Gewitter liegt als letzte über denen aller Pakete (`zuletzt: true`, `js/park/index.js`).

## Was da ist

| Datei | Inhalt |
|---|---|
| `js/park/wetter.js` | Februarplan: `wetter(real, uhr)` für `WELT.wetter`, dazu `tagesart(tag)`, `gewitterZeiten(tag)`, `schauer(tag)`, `schneefall(tag)`, `frostmorgen(tag)` |
| `js/park/gewitter.js` | acht Gegenden mit je vier Zielen, Akte in Parkminuten (Aufzug 0, Front 20, Hoch 36, Abzug 68, danach 84, Ende 98), `bei()` (der Bolzen im Ausschnitt), Sprüche der fünf Rüthers |
| `js/park/bild/licht.js` | Uhr der Lichter (`ZEITEN`), Lichtkarten für `WELT.licht.fest`, Kunstlicht in Räumen ohne Fenster (`FENSTERLOS`: Gänge, Unterkünfte, Untergeschosse), Notlicht bei Stromausfall |
| `js/park/bild/lagen.js` | gebackene Lagen über und unter der Karte: Umland, nasses Pflaster mit Pfützen und Spiegelbildern, schwarzes Nachtwasser, Schnee am Boden und auf den Kronen, kalte Feuerschalen, leuchtende Fenster, Lampen, Flammen; auf den beiden Dachkarten Schnee und die Stadt ringsum; Polarlicht über der Polarlichterwelt |
| `js/park/bild/leben.js` | Schornsteine, Ventile, Dampfstoß mit Pfeife am Kesselplatz, Feuerschalen, Fackeln, Wasserfälle, Schimmer auf dem Wasser, Lichterketten, Lichthof der Laternen, Kegel des Leuchtturms, Ringe und Laternen in den Pfützen |
| `js/park/bild/hoehen.js` | Höhenkarte (vier Punkte je Feld) für die Schatten im Blitz |
| `js/park/bild/wetter.js` | Regen und Schneefall in je drei Tiefen, Wolkenschatten, Frostnebel; auf jeder Karte unter freiem Himmel. `wetter()` meldet dafür `ohneRegen`, sonst malte `js/quest/ibiza-weather.js` den Regen ein zweites Mal |
| `js/park/bild/himmel.js` | Waldkante am Horizont, Polarlicht |
| `js/park/bild/leuchtturm.js` | Nacht und Abendshow hinter dem Glas von Laternenraum und Gondel |
| `js/park/jahreszeit/schmuck.js` | was jede Jahreszeit überall im Park zeigt, siehe `jahreszeit.md` |
| `js/park/bild/karten.gen.js`, `art/park/karte-lage-*` | erzeugt von `tools/park/wetterkarte.py`: 39 MB Schnee, 16 MB Umland, 13 MB Nässe, 2,5 MB Dachkarten, 1,5 MB Nacht. Nicht im Vorrat des Service Workers |

## Regeln

- **Uhr der Lichter** (`ZEITEN`): Fenster ab der Dämmerung bis 21:00–23:40 Uhr, Laternen und Feuer ab 18:00 Uhr. Mit dem Parkschluss (`schluss(s)` in `js/park/simwelt.js`: was die
  Leitung sagt, sonst die Zeit der Jahreszeit) gehen die Laternen auf niedrige Stufe, das Wasser wird in dreißig Minuten schwarz und still; eine halbe Stunde nach dem Schluss gehen die Feuer aus. Die fünf Feuer am Dorfplatz
  macht Ole zu Fuß an und aus (`OLE`, `schale(i, min, zu)`), auch in der Lichtkarte. Am Tag liegen die Schalen kalt da.
- **Wege sind geräumt** (P57): Schnee liegt auf Dächern, Beeten, Kronen, Möbeln und auf den benannten Bauten außerhalb des Baukastens. Auf Wegen, Plätzen und Fahrbahnen bleiben ein Wall am Rand und ein Schleier in der Fläche.
- **Himmel:** Wo Schnee fällt, ist er zu. Kein Mond, keine Sterne, kein Polarlicht.
- **Blitz:** Im selben Gewitter trifft er keine Stelle zweimal. Bahnen und Zentrale rechnen mit derselben Blitzortung (`gewitterKm`, nur zwischen erstem und letztem Blitz gesetzt): beide handeln unter 20 Kilometern, frei wird 30 Minuten nach
  dem letzten Blitz.

- **Strom:** Meldet das Modul `netze` `strom.notlicht.an` oder `quelle: 'aus'`, oder läuft ein Ereignis mit `ohneStrom`, gehen Laternen, Fenster, Leuchtturm aus. Feuer brennt weiter, drinnen leuchtet alle sieben Felder eine Notleuchte.
  Vorschau: `probe(true | false | null)` in `licht.js`.
- **Trocken** ist es auf jeder Karte ohne `welt.frei`. In Gängen, Unterkünften und Untergeschossen sieht und hört man vom Gewitter nichts (`still`).
- **Reduzierte Bewegung:** kein Bolzen im Vollbild, kein Zucken, Flammen und Lichterketten stehen, der Leuchtturm dreht sich nicht. Sonst höchstens drei helle Wechsel je Sekunde (Test in `wetter.test.mjs`).
- **Nichts fliegt weg, nichts brennt:** Alle Ziele haben die Art `dach` oder `meer`.
- **Wetter von Hand:** `__welt.stelle({ zeit: '19:30', wetter: 'schnee' })`; Lagen: `schoen`, `regen`, `aufzug`, `schnee`, `frost`, `gewitter`. Dieselben Knöpfe stehen im Test-Blatt der Welt.

## Nach jeder Änderung an der Karte `park`

`python tools/park/wetterkarte.py` in dieser Reihenfolge: `feuer 3`, `nacht 3`, `nass 3`, `schnee 3`, `daecher`, dazu `stuetzen` und bei Änderungen am Kartenrand `umland 3`. Zusammen rund 25 Minuten. Die Lagen sind aus dem gebackenen Bild gerechnet: Ohne neuen Lauf liegt der Schnee auf dem alten
Stand. `test/park/bild-licht.test.mjs` prüft nur, ob jedes Bildstück da ist und die Ordner klein bleiben.

## Bildzeit

Rechenzeit je Bild in Firefox, 412 × 780 bei doppelter Dichte, Median (Mittel) an fünf Plätzen, alt (Stand vor diesem Branch) gegen neu im Wechsel, ganze Zahlen, weil die Uhr des Browsers so rundet.

| Wetter | alt | neu |
|---|---|---|
| Sonne, 14:00 | 2 (2,3 bis 2,5) ms | 2 bis 3 (2,5 bis 2,8) ms |
| Sonne, 20:30 | 2 (2,2) ms | 3 (2,7 bis 3,0) ms |
| Regen, 14:00 | 4 bis 9 (3,6 bis 8,9) ms | 3 bis 4 (3,2 bis 3,9) ms |
| Schnee, 14:00 und 20:30 (alt: Sonne) | 2 (2,0 bis 2,4) ms | 3 (2,9 bis 3,4) ms |
| Frostnebel, 07:00 (alt: Sonne) | 2 (2,0 bis 2,2) ms | 3 bis 5 (3,5 bis 4,5) ms |
| Gewitter, 14:00 (alt: Sonne) | 2 (2,0 bis 2,2) ms | 4 (3,6 bis 4,0) ms |

Regen, Schneefall und Nebel sind eigene Zeichenflächen, die nur verschoben werden; in das Bild gemalt kostete der Regen allein zwei bis sechs Millisekunden. Umland, liegenden Schnee, Nässe und Nachtlichter legt der Browser wie die Karte.

## Fehlt

- Fenster der Innenräume zeigen weder Regen noch Blitz; der Raum wird beim Blitz nur heller (`js/ibiza/bild/fenster-innen.gen.js` kennt nur Ibizas Räume).
- Ausfälle einzelner Orte (`netze`, `ortOhneStrom`) sind nicht zu sehen, nur der ganze Park.
- Terrasse des Hafenhotels: Sie liegt auf der Karte der Lobby, `welt.frei` gilt nur für ganze Karten. Dort regnet und schneit es nicht.
- Auf den beiden Dachkarten gibt es keine Pfützen und keinen Rauch; die Stadt ringsum bewegt sich nicht.
- Fußspuren im Schnee.
- Die Schatten im Blitz kennen vier Höhen (Boden, Ding, Krone, Dach): Alle Häuser gelten als gleich hoch.
- Der Park öffnet sich auf diesem Branch nicht: `js/park/karten/index.js` und `js/park/orte/index.js` sind hier leer, gefüllt werden sie in `pk-bau`. Alle Bilder und Bildzeiten sind mit umgeleiteten Listen aus `js/quest/karten/` und
  `js/ibiza/orte/` entstanden.
- Am Handy gemessen ist nichts, nur in Firefox bei 412 × 780.
