# Paket hafenstadt: Hafenstadt

Gebaut am 29.12.2026. Alles draußen im Hafen, dazu die Information Hafen, der Leuchtturm und das Hafenbecken. Heißt nicht `hafen`: Der Name gehört Ibiza.

## Was da ist

| Datei | Inhalt |
| --- | --- |
| `js/park/hafenstadt/show.js` | Abendshow: Einlass 19:05, sechs Akte 19:30 bis 19:45, Kapitän auf dem Steg, 35 Zuschauer am Wasser und zwei im Rollstuhl auf den freigehaltenen Plätzen am Westkai (`ROLLPLATZ`; `js/park/besucher/bild.js` hält das Publikum davon weg), Zuschauen als Aktivität, Absage mit Grund (Gewitterschutz; Räumung schon ab Einlass; Park geschlossen ab Parkschluss, frühestens 17:30). Lichtbilder alle 15 Minuten von 20:00 bis 22:45: eine Zeile in „Heute“, fester Platz am Nordufer (182, 175) mit Warten und Ansehen |
| `js/park/hafenstadt/leute.js` | Hafenleute: Kapitän Sturmwind, Frau Petersen, Sönke (zweite Kraft: Ladekabel, Fundsachen), Gesa und die Kinder, Hafenmeister Brarens, Opa Hein, Fiete, Rike, Kater Bootsmann, Robbe Frau Lüders |
| `js/park/hafenstadt/markt.js` | Markt am Ostkai 10 bis 18 Uhr: vier Händler, vier Karten, vier Dinge |
| `js/park/hafenstadt/funde.js` | 25 Funde zum Antippen, Lampenraum, Fernrohr; Sammlung „Hafenbuch“ (35 Einträge) |
| `js/park/hafenstadt/schatz.js` | „Das verlorene Logbuch“: fünf Rätsel, fünf Seiten, Truhe auf dem Steg. Jede Seite hat ein festes Feld, liegt dort als Blatt (Schicht `-dinge`), und die goldene Spur endet davor |
| `js/park/hafenstadt/motive.js` | Zwölf Fotostellen, Sammlung „Hafen im Bild“ |
| `js/park/hafenstadt/winter.js` | Wintertraum: Schnee im ganzen Park, Baum, Weihnachtsmarkt 14 bis 22 Uhr, drei Buden, Heizstrahler, Glasdach neben Bentes Bude (`DACH`: Wer darunter steht, wird im Regen nicht nass) |
| `js/park/hafenstadt/klang.js` | Wellen, Musik je Akt, Möwenrufe, knarrendes Holz am Becken, Sprüche der Familie zur Salzluft |
| `js/park/bild/hafenstadt-salz.js` | Übergang von den Maschinen: Salzluft aus fünf Fässern (`FAESSER`, Regler im Merker `hafenstadt-duft`), Möwen über dem Weg, zum Hafen hin mehr |
| `js/park/bild/hafenstadt.js`, `-dinge.js`, `-winter.js`, `-show.js` | Bildschichten: Boote, Möwen, Wellen, Spiegelbilder, Marktstände, Kinderwagenparkplatz · Funde, Fernrohr · Schnee, Baum, Flocken · Show und Lichtbilder |
| `art/park/hafenstadt/` | `bogen.py` malt alle Bilder und schreibt `bogen.gen.js`; `fahrrinne.mjs` rechnet die Fahrrinnen aus der Karte und schreibt `fahrrinne.gen.js` |

## Feste Kennungen für andere Pakete

- Ereignisse: `hafenstadt-einlass`, `hafenstadt-show`, `hafenstadt-akt-stille|sturm|fontaenen|fassaden|schiff|finale`, `hafenstadt-show-aus` (Gewitter), `hafenstadt-show-raeumung`, `hafenstadt-show-zu`, `hafenstadt-lichtbilder` (der Abend), darin `hafenstadt-projektion` (je vier Minuten), `hafenstadt-markt`, `hafenstadt-wintertraum`, `hafenstadt-weihnachtsmarkt`, `hafenstadt-baum-an`.
- Figuren: `hafenstadt-sturmwind`, `-petersen`, `-soenke`, `-gesa`, `-kind-1`, `-kind-2`, `-hafenmeister`, `-netzflicker`, `-laternenmann`, `-taucherin`, `-kater`, `-robbe`, `-fischfrau`, `-seiler`, `-kartenfrau`, `-laternenmacher`, `-gluehwirt`, `-maronenmann`, `-kerzenfrau`, `-marktgaeste`, `-zuschauer`, `-rollplatz`, `-rollplatz-2`.
- Merker: `hafenstadt-logbuch` (1 bis 5 = diese Seite fehlt, 6 = alle da, 7 = Truhe offen), `hafenstadt-geloest`.
- Sammlungen: `hafenstadt-entdeckungen`, `hafenstadt-seiten`, `hafenstadt-motive`.

## Was das Paket von anderen liest

- `eigentuemer-jahreszeit`: beginnt der Wert mit `winter`, ist Wintertraum. Fehlt er, ist ein normaler Februar mit dem Markt am Kai. Frau Petersen hat den Schalter unter dem Tresen und setzt `winter` oder nimmt den Merker weg.
- `eigentuemer-umbenannt`: der Name in der letzten Projektion.
- Simulation: `lies('betrieb')` (`minute`, `abendshow`, `offen`) und `lies('gaeste').raeumung` für den Grund der Absage. Ohne Simulation läuft die Show nach der Uhr.
- Karten mit `euro`, `nurEuro: true` und `zettel: 'auf den Zettel'` (Markt, mit `stueck: true`) oder `'je Kopf auf den Zettel'` (Weihnachtsmarkt): abgerechnet wird vom Paket `kueche`. Ohne `kueche` kostet es nichts.

## Ergänzungen am Rahmen (Commit 7d8e4436, Test `hafenstadt-rahmen.test.mjs`)

- `js/quest/view.js`: Eine Schicht darf in `blick()` auch `zoom` nennen (eine Zeile).
- Zuschauen von selbst: `ruht(c, dt)` in `js/park/bild/hafenstadt-show.js` zählt, wie lange die Familie still steht; `LAGE` sagt, welche Karten denselben Hafen zeigen (Park, Dachrestaurant). `js/park/bild/leuchtturm.js` malt Nacht und Show hinter dem Glas von Lampenraum und Gondel.
- `js/park/bild/leben.js`: `hell().turmAus` schaltet das Leuchtfeuer aus.
- `js/park/bild/lagen.js`: `hell().schnee = { k }` legt Schnee auch ohne Schneewetter, im ganzen Park (gesetzt von `hafenstadt-winter`).
- Nacharbeit (`0bcc2ffe`, `2c12097a`): `ziel-ort` darf die Kennung eines Punkts sein (Spur bis davor), `vor` an der Figur (fest oder `p => Feld`), `look.teile`, `grund` am Ereignis, `at` am Planeintrag ohne `vorrang`. Zeilengleich mit `dschungel`, `belegschaft` und `einzug`, wo es sie dort gibt.

## Gemessen (Firefox, 412 × 780, doppelte Auflösung, Rechner unter Last)

Tag am Kai: Mitte 17 ms je Bild, 95 von 100 unter 19 ms. Abendshow: 17 und 25 ms. Wintertraum bei Nacht: 17 und 26 ms. Salzluft am Schmugglertor (30.12.2026): die Schicht allein 1,0 bis 1,7 ms je Bild, unter Last einmal 3,3 ms.

## Fehlt

- Boote fahren im Kanal der Hafenstadt und im Becken. Die Rundfahrt mit Einstieg gehört `bahnen`; ihre Barkassen haben im Becken Vorfahrt (`hatVorfahrt` in `js/park/bild/hafenstadt.js`) und zählen beim Hafenmeister mit.
- Am echten Handy hat es noch niemand gespielt.
