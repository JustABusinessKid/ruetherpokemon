# Ibiza-Welt, Paket „markt“: Schwarzmarkt

Punkt 3. Beute, Micha als Hehler, Liegen-Verleih, Goldbändchen, Dave, Razzia, Kassenbuch. Kein neues Minispiel, nichts online: Die Buchführung steht
nur im eigenen Teil des Spielstands (`s.pakete.markt`). Kein Eingriff in geteilte Dateien.

| Datei | Inhalt |
|---|---|
| `js/ibiza/markt/stand.js` | Spielstand (`clean`), `buche` (Sats und Buchung), Stammkunden-Stufen, `hitze` (wie genau das Haus hinsieht, 0 bis 100) |
| `beute.js` | zwanzig stehlbare Dinge an acht Karten, Zettel in der Lücke, Kette nach dem dritten Mal, Wache `markt-sperrig` |
| `handel.js` | Warengruppen, Tagespreis, Verkauf bei Micha und an der Kiste, Aushang, Christians Kursmeinung, Preistabelle `FREMD` für Dinge anderer Pakete |
| `verleih.js` | Tafel, zehn Kunden, Wünsche, Beschwerden, Poolboy, Kasse |
| `gold.js` | vier Fundorte, Basteltisch, Güte, Umlauf, goldener Pool, Bandkontrolle |
| `dave.js` | Dave, vier Zustände am Stand, Rabattaktion, Verpfeifen in beide Richtungen |
| `js/ibiza/bild/goldpool.js` | Bildschicht: goldene Wasserfläche während `markt-goldpool` (Bild aus `art/ibiza-welt/markt/goldpool.py`) |
| `razzia.js`, `buch.js`, `index.js` | Kontrolle mit Vorwarnung · Kassenbuch mit nächstem Schritt · Zusammenbau |
| `art/ibiza-welt/markt/alles.py` | zeichnet alle 38 PNGs (`python -B art/ibiza-welt/markt/alles.py`) |
| `test/ibiza-welt/markt-handel.test.mjs`, `markt-verleih.test.mjs` | Tests, Bauhilfe `markt-hilfe.mjs` |

## Regeln in Zahlen

- **Preis** = Grundpreis (`hehler`, sonst 15) × Nachfrage der Gruppe (gesucht 1,8, sonst 0,65 bis 1,25, aus dem Urlaubstag gewürfelt) × Ereignis (1,3 bis 1,8,
  am Tag danach halb) × 0,75 je schon verkauftem gleichen Stück × 0,88 je Stück derselben Gruppe. Über Nacht halbiert sich, was Micha noch liegen hat.
  Die Kiste zahlt drei Viertel, ab 2000 Umsatz oder mit Micha in der Gruppe voll.
- **Stufen** nach Umsatz: 500 (Tipp für morgen), 2000 (volle Kiste, Warnung vor der Razzia), 5000 (bessere Bändchen, zehn Prozent mehr).
- **Verleih:** Handtücher bis 15 Uhr auslegen (`markt-tuchberg` reicht für zehn), Kunden 10 bis 18 Uhr, Wunsch nach etwa 12 bis 24 Minuten, Beschwerde nach 65.
  Poolboy 11:30, 13:00, 14:30, 16:00. Daves Rabatt 15:00, im Krieg auch 11:00.
- **Goldbändchen:** Unter Güte 70 löst Wasser die Farbe. Kontrolliert wird unter Güte 40 + 5 je Stück im Umlauf (höchstens 95), während der Pool golden ist 15 mehr.
- **Razzia:** höchstens eine am Tag, morgens geplant mit 10 % + `hitze`/140, nie ohne Umsatz; dazu bei mehr als 900 Umsatz und `hitze` über 45, oder wenn Dave telefoniert.
  25 Minuten vorher steht der Golfwagen an der Westseite des Pools. Ware ab 400 Grundwert in der Tasche: Festnahme.
- **Obergrenze** (Test „Größenordnung“, ohne Wege und ohne Fehler): Verleih rund 1800, alle zwanzig Dinge zusammen rund 1950 Sats an einem Urlaubstag.

## Kennungen für andere Pakete

- Dinge: `markt-goldband`, `markt-folie`, `markt-rohling`, `markt-lack`, `markt-stempel`, `markt-kassenbuch`, `markt-daves-schild` und zwanzigmal Beute (`markt-aschenbecher` …
  `markt-sonnenschirm`, Liste in `beute.js`). Eigenes Diebesgut anderer Pakete: Tag `diebesgut`, `hehler`, wahlweise `markt-g-<gruppe>` (metall, textil, tisch, deko, essen, spiel, technik).
- Ereignisse: `markt-verleih`, `markt-miete-0` … `-9`, `markt-dave-rabatt`, `markt-dave-weg`, `markt-razzia`, `markt-goldpool`. Alle werden nur ausgelöst, nie geplant.
- Figuren: `markt-dave`, `markt-kunde-0` … `-9`, `markt-kontrolle` (zwei). Zähler: `markt-klau`, `markt-verkauft`, `markt-vermietet`, `markt-gefaelscht`, `markt-geschmiert`.
- Ausgewertet, falls vorhanden: `weltlauf-stromausfall`, `-hochzeit`, `-jga`, `-reisebus`, `-feueralarm`, `chaos-kueche-zu`. Ohne sie bleibt der Preis einfach ruhig.

## Ausprobieren (Konsole)

```js
__welt.stelle({ zeit: '08:00', gib: { 'markt-tuchberg': 1, 'markt-kassenbuch': 1 } })  // dann Tafel am Westufer des Pool Palace: Handtücher auslegen
__welt.stelle({ zeit: '15:00' })                                                       // Daves Rabattaktion
__welt.stelle({ gib: { 'markt-folie': 3, 'markt-rohling': 3, 'markt-lack': 1 } })      // dann Basteltisch im eigenen Zimmer
__welt.tun({ wirkung: { loese: { 'markt-razzia': 45 } } })                             // Kontrolle sofort, ohne Vorwarnung
__welt.stand.pakete.markt.dave.st = 'krieg'                                            // neutral, krieg, partner
```

## Erfunden

Dave ist der Bühnengast `strand-buehnengast-0`, hier mit Namen, Tagesablauf und Geschäft. Die zehn Kunden, die beiden Kontrolleure, der Golfwagen und alle Preise sind erfunden.
