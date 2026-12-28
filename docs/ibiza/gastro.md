# Ibiza-Welt, Paket „gastro“: Übergabe

Punkte 6, 7, 8, 13, 14, 19, 20. Stand: 65 Karten mit 302 verschiedenen Posten, 5 eigene Größen, 47 eigene Zustände, 41 Figuren
(66 Exemplare), 91 Stellen, 10 Aktivitäten, 9 Ereignisse mit 5 Augenblicken, 12 Dinge, 4 Sammlungen (329 Einträge), 73 Bilder.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/gastro/bau.js` | Baukasten: Posten (`po`), Karte an mehreren Ausschänken (`ausschank`), ganzes Lokal (`lokal`), Wirt, Bedienung, Zusammensetzen (`mische`) |
| `stand.js` | eigener Spielstand: Teller, Tippzettel, offene Rechnungen (`clean`) |
| `gefuehl.js` | Größen (Zucker, Koffein, Mut, Schärfe, Säure), Zustände, Umwelt, Nacht, Sprüche, Dinge |
| `buffet.js` | La Sal und Sa Prunera: Schlange, Teller, Stationen, Essen am Tisch |
| `bars.js` | Salinas, Piacere, Bossa, Shake It!, Olivera, Toni Go's Shack, Savina, Gavina, Bar von La Doña und Il Palazzo, Kaffeepause im Kongress-Foyer |
| `xtra.js` | Xtra Time: Wochenprogramm, Tore, Tippbrett, Quiz, Billard, Kicker, Stammplatz, Fans |
| `restaurants.js` | La Doña, Il Palazzo, Portofino, Sa Figuera: Reservierung, Gänge, Rechnung |
| `first.js` | First und Wine: Einlass, Wege hinein, Bandkontrolle |
| `clubs.js` | Nassau, Sushi-Bar, Nassau Tanit, Beachouse: Euro, Zeche, Inkasso, Abwasch |
| `index.js` | setzt zusammen, Sammlungen, Abschluss je Bar |
| `art/ibiza-welt/gastro/gastro.py` | zeichnet alle 73 PNGs (`python -B art/ibiza-welt/gastro/gastro.py`) |
| `test/ibiza-welt/gastro-karten.test.mjs`, `gastro-welt.test.mjs` | Pflichttests |

`css/ibiza/gastro.css` ist leer: Das Paket braucht keine eigene Oberfläche.

## Wie es funktioniert

- **La Sal (6):** Schlange `gastro-la-sal` zu allen drei Mahlzeiten. Wer in der ersten halben Stunde ohne Anstehen hineingeht oder beim
  Vordrängeln auffällt, ist „Vorgemerkt“ (längere Wartezeit, Ruf, Hildegards Gedächtnis `vorgedraengelt`). Vom Buffet legt man bis zu
  fünf Sachen auf den Teller; Wirkung und Sammlung zählen erst beim Essen am Tisch. Grill je Wochentag anders.
- **Bars (7, 19):** jede Karte nur an ihrer Bar. Ganze Karte getrunken = `abschluss` (geprüft jede Urlaubsminute), Eintrag in
  `gastro-hausrunde`, danach der Erste am Tag aufs Haus.
- **Xtra Time (8):** Fußball Di, Mi, Fr, Sa, So um 20:00; Mo Darts, Do Quiz, So 15:00 Rennen, Sa 22:15 Boxen. Mannschaften und
  Torschützen kommen aus der Tagesnummer (`spiel(tag)`), beide Spieler sehen dasselbe Ergebnis.
- **First, Wine (13):** Gold, Bastelband (Basteltisch bei Toni), Bestechung oder „Vice President“ am Pult, Weinlieferung ab Olivera. Mit
  Bastelband kontrolliert der Sommelier. Aufgeflogen = Hausverbot bis zum nächsten Urlaubstag.
- **Strandclubs (14):** `euro` mit Faktor 0,025 (14 € sind bei 1.500 Sats je Euro 525 Sats). Alles, was man isst und trinkt, läuft auf einen
  Zettel (Sebi, 28.12.2026), dazu Gedeck und 15 % Service; abgebucht wird erst mit der Rechnung (Tisch, Theke, Geschäftsführer, Liege vor dem Club).
  Zum Club gehört sein Strandstreifen (`STRAND`): Wer auf der Liege bestellt, zahlt dieselben Preise auf denselben Zettel. Gehen ohne Zahlen prellt die ganze
  Summe und kostet Ruf (4, je 100 € einen mehr, höchstens 12), beim nächsten Besuch verlangt der Geschäftsführer alles. Abspülen: 60 € je Schicht.
  Feilschen halbiert nur den Aufschlag. Ladenschluss bucht ab, was da ist, der Rest bleibt stehen. Tests: `gastro-zeche.test.mjs`.
- **Bestellrestaurants (20):** Tisch am Pult oder per Zimmertelefon (vor 12 Uhr immer frei). Vorspeise, Hauptgang und Dessert an einem Tag
  ergeben den Zustand „Drei Gänge“. Der Hauptgang stempelt den Buffet-Pass.

## Änderungen außerhalb der eigenen Dateien

| Datei | Block | Grund |
|---|---|---|
| `js/ibiza/welt.js` | 3 × `ibiza:gastro` | Bildschirm zeigt ein PNG (`zeigt: 'bild', bild`), Vorladen dieser Bilder, `mass: [b, h]` streckt den Schirm auf hochkant gemalte Fernseher. Test: „Notausgang“ in `gastro-welt.test.mjs` |
| `test/ibiza-welt/rahmen.test.mjs` | Liste | die drei Blöcke eingetragen, `js/ibiza` wird mit durchsucht |
| `test/ibiza-welt/figuren.test.mjs`, `probe.test.mjs` | je 1 × `ibiza:gastro` | Die Prüfungen zählen Figuren, Größen und Geräusche einer leeren Welt. Vorher gehen die Paketinhalte aus der Registry; keine Prüfung ist geändert. Das Paket `familie` hat an derselben Stelle einen eigenen Block (Konflikt beim Zusammenführen, dieser hier schließt ihn ein) |

## Beim Zusammenführen beachten

- Die Öffnungszeiten des La Sal stehen als `zugang`, nicht als `offen`: Das Probe-Paket setzt `offen` für `la-sal` selbst.
- Der Eintrag „La Sal, Themenabend“ und der Schokobrunnen brauchen einen Themenabend von `weltlauf`; im Test steht dafür ein Ersatz.
- `gastro-fan` (7 Figuren) trägt den Tag `englaender` und füllt das Xtra Time auch ohne `gaeste`.
- Belohnungen geben an zwei Stellen das goldene Bändchen (50 Drinks, 11 Stempel).

## Ungeprüft und offen

- Gehört hat die Geräuschkulissen niemand; belegt ist nur, dass die Daten bei der Ansicht ankommen.
- Zusammen mit den anderen Paketen lief es noch nicht (dort im Branch nur Stubs): Hildegard und Engländer in der Schlange, Christian am
  Nachbartisch, Security bei der Weinlieferung.
- Christian am Nachbartisch zählt nur, wenn er von der Familie am nächsten steht.
- Die Stellen `bildschirm` in Xtra Time und Savina liegen im Ortsverzeichnis auf dem Boden vor der Wand; das Paket zeichnet deshalb über
  `at` an der Wand. Antippen lassen sich die Fernseher nicht, das Programm liest man am Tisch bzw. bei Inés.
