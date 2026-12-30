# Paket maschinen: Reich der Maschinen

Stand 29.12.2026, Branch `pk-x-maschinen`. Fahrten (Sturz der Maschine, Volldampf), Gastronomie in den Häusern und der Mechanikerladen gehören anderen Paketen.

## Was da ist

| Datei | Inhalt |
|---|---|
| `js/park/maschinen/takt.js` | das Uhrwerk, reine Funktionen aus Lage und Stand: Schwungrad, Kurbel, Kolben, Kesseldruck, Dampfstoß, Räder der Mini-Fabrik, Fahrplan der Kohlen-Lore, Stahltor, Abstich, Wagen in den Buchten, Halloween. Bild, Klang und Handlung rechnen alle damit |
| `js/park/maschinen/platz.js` | Kesselplatz: Schaltpult mit Hebel, warme Mauer, Rohrpost, Kreuzkopf, vier Ölstellen, Kohlen schippen; Herr Bolzenthal, Frau Glutmann, Herr Fettig, Herr Docht, Kater Kolben |
| `js/park/maschinen/fabrik.js` | Mini-Fabrik: drei Räder (Pumpe, Karussell, Blasebalg), jedes läuft sechs Minuten nach; laufen alle drei, prägt sie eine Marke. Das Karussell fährt vier Minuten und hält vier zum Einsteigen; die vier Kinder sitzen drin oder stehen davor, nie beides. Wasserbecken, Schiebermütze; Frau Zahn, Emil, Frieda, sechs Kinder, vier Eltern |
| `js/park/maschinen/klettern.js` | Kletterfabrik: Netz, Decks, Hängebrücken, drei Rutschen (`RUTSCHEN`: Wegpunkte, Tempo und `ziel`, wo die Gruppe steht: mindestens 1,5 m neben jeder Gleismitte). Die Schicht führt die Gruppe und die Kamera, die Gesichter liegen über den gemalten Türmen; drei Kinder turnen nach der Uhr |
| `js/park/maschinen/lore.js` | Kohlen-Lore, 10 bis 18 Uhr im Stundentakt, zu Halloween bis 23 Uhr: Kesselplatz :00, Drehscheibe :18, Stahltor :30, zurück :46. An den Endhalten wendet sie im Dampf. Karte auf den Eigentümerzettel; Frau Brikett, sie zeigt mittags zu den Grubenwagen in den Gassen (`kueche`). Kohlenaugen gibt es nur in der Nachtschicht |
| `js/park/maschinen/wagen.js` | Kinderwagenparkplatz vor der Information Maschinen, sechs Buchten; an gut jedem zweiten Tag fehlt der blaue Wagen und will zurückgeschoben werden, in Bucht eins; 45 Minuten später gehen Mutter und Wagen. Nach 20 Uhr steht nur noch der vergessene da. Herr Bremser |
| `js/park/maschinen/giesserei.js` | Gießhalle: Abstich :15 und :45, die Gruppe darf die Pfanne kippen; Meister Schmelz |
| `js/park/maschinen/nacht.js` | Halloween: Nachtschicht 18 bis 23 Uhr, vier Darsteller mit Stechuhr, Stempelkarte |
| `js/park/maschinen/tafeln.js` | Verteilerplatz: Parkplan mit Wegen in jede Welt und Leuchttafel mit Namen, Wartezeiten und Farben der App, nach Schluss „zu“, je Seite fünf Bahnen, sieben Sekunden; beim Antippen lassen sich alle vierzehn lesen |
| `js/park/maschinen/sammeln.js` | 32 Entdeckungen, 14 Fotomotive, Herr Blende, Ventilorgel, Spind 482, Schneekessel, Eisblume, Kessel ohne Anschluss |
| `js/park/maschinen/klang.js` | Klang je Gegend und Tageszeit, eine einzige Funktion `rauschen` für das Reich und seine drei Wege: Sie rechnet mit dem Abstand zur Maschine und kennt darum an Ortsgrenzen keine Sprünge. In der Schmugglertorgasse lösen Möwen den Lärm ab, in der Nordlichtgasse nimmt die Kälte ihn weg |
| `js/park/bild/maschinen.js`, `maschinen-innen.js` | Bildschichten draußen, in der Gießhalle und in der Turbinenhalle (Kupplungen, Wicklungen, Zeiger, 11 Lichttore laufen mit dem Abschuss), dazu Nachtlicht und Horrorzone |
| `art/park/maschinen/bau.py` | zeichnet alle Bilder des Pakets mit den Werkzeugen der Karte |

## Verlässlich für andere

- Merker: `maschinen-zugelassen` (darf ans Pult), `maschinen-ehrenheizer`.
- Zähler: `maschinen-stoss-erlebt`, `maschinen-gepraegt`, `maschinen-gegossen`, `maschinen-geschoben`, `maschinen-geschippt`, `maschinen-stempel`.
- Sammlungen: `maschinen-entdeckungen`, `maschinen-fotos`, `maschinen-marken`. Dinge: `maschinen-marke`, `maschinen-muetze`, `maschinen-kohle`, `maschinen-glut`.
- Ereignisse: `maschinen-wagen-weg`, `maschinen-nachtschicht`. Zustände: `maschinen-bedampft`, `maschinen-russ`, `maschinen-warm`, `maschinen-erschrocken`. Personal trägt die Marke `maschinen-personal`.

## Was es liest

- `eigentuemer-jahreszeit` = `halloween` (Horrorzone), `eigentuemer-umbenannt` (Parkname in Gesprächen). Ohne beide läuft alles im Februarbetrieb.
- `STOSS`, `stoss` und die Dampfballen aus `js/park/bild/leben.js`: Der regelmäßige Stoß mit Pfeife kommt von dort, das Paket treibt die Maschine dazu.

## Ergänzungen im Rahmen

- `js/ibiza/figuren.js`: `at: [x, y]` am Planeintrag stellt eine Figur auf genau dieses Feld (`docs/ibiza-welt.md`, Test `test/park/maschinen-rahmen.test.mjs`).
- `js/park/bild/leben.js`: `ballen`, Rauchsäule, Flamme und Schein sind ausgeführt.

## Regeln beim Weiterbauen

- Schwungrad, Räder, Lore und Torflügel sind in die Karte gebacken. `bau.py` liefert deckungsgleiche Flicken ohne sie und die Teile einzeln. Ändert sich dort die Karte, läuft `python art/park/maschinen/bau.py` noch einmal.
- Das Ziel des Kinderwagens steht im Merker `maschinen-bucht`: Der Ort `park.info-ma` hat vor der Hauswand nur einen schmalen begehbaren Streifen, die Buchten liegen daneben.

- `bau.py` zeichnet auch einzeln: `python art/park/maschinen/bau.py lore stellen weiche gleise`. `weiche` malt das Gleis östlich an dem gemalten Kohlen-Stand vorbei, der Stand steht seitdem auf einem Abstellgleis mit Prellbock. `gleise` schreibt `js/park/maschinen/gleise.gen.js`.
- Was zu einem Fund gehört und im Bild zu sehen sein muss (Pfeifen der Ventilorgel, Rohrpost, Gitter, Spind, Kerbe, Kreide, kaltes Rohr), hat seine Lage in `takt.js`. Bild und Tippstelle nehmen dieselbe Zahl; `davor()` rückt das Zeichen ein Feld vor das Ding.

## Messwerte

Firefox, 412 × 780, doppelte Auflösung, Rechner unter Last: Kesselplatz, Mini-Fabrik, Gießhalle, Verteilerplatz, Nachtschicht 16,6 bis 16,8 ms je Bild im Mittel; Stahltor im Schneefall 19,3 ms; Kohlengasse in der
Nachtschicht 18,2 ms (95. Perzentil 31 ms). Eigene Bilder: 114 KB PNG. Nach dem Umbau (Weiche, Stellen, Klang) nicht neu gemessen.

## Fehlt

- Die 40 Zusatzkräfte zu Halloween: Sie gehören in die Simulation. Hier stehen nur die vier Darsteller.
- Von der Simulation liest nur die Leuchttafel (Wartezeiten, über `parkapp`): Schlange vor der Lore, Personalstand und Störfälle ändern hier nichts.
- Am Handy hat es noch niemand gespielt, den Klang hat noch niemand gehört.
