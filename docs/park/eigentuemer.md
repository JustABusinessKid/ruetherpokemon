# Paket eigentuemer: Christian als Parkleiter

Christian führt den Park selbst (Simulation) oder lässt führen (Casual). Der Stellvertreter ist Herr Klemm, Betriebsleiter, eine gezeichnete Figur mit Klemmbrett. Rechenkern: `js/park/sim/leitung/`
(`docs/park/sim-leitung.md`). Bilanz und Festakt am 28.2. gehören dem Paket `einzug`.

## Was da ist

| Teil | Datei |
|---|---|
| Herr Klemm: Gespräche (Begrüßung, Entscheidung, Tagesbericht, Alltag), Anlass, Bildschicht `folge` (läuft hinterher, kommt durch Türen nach), Nachrichten aus der Simulation | `js/park/eigentuemer/klemm.js` |
| Folgen der Preise: Gesichter, „FREI“ auf Tischen, Preistafel an den Kassen, Schild am Stahltor (Bildschicht `folgen`) | `js/park/eigentuemer/folgen.js` |
| Klemms Arbeitstag, Tagesgäste an den Kassen, Urkunde, Preistafel, Modell, Tresor, Akten, Sprüche, Abgleich der Alarmstufe | `js/park/eigentuemer/index.js` |

- **Klemm** stellt sich vor, sobald `einmal['ankunft-da']` steht (solange das Paket `einzug` leer ist: sofort), gibt die Tafel und fragt, wer führt. In der Simulation läuft er während der Öffnungszeit mit (außer in Toiletten und wenn man ihn vorschickt), hält eine
  Entscheidung hin (Klemmbrett über dem Kopf, Optionen im Gespräch, „Hinlaufen und nachsehen“) und meldet, was er nach Ablauf der Frist entschieden hat. In Casual hat er einen Arbeitstag:
  Direktion, 8:30 Uhr Rundgang durch alle Bereiche, Kantine, zweite Runde, Tor, Tagesbericht. Ab 23 Uhr bringt er den Bericht, einmal je Tag.
- **Preise:** ab Faktor 1,25 läuft das Ereignis `eigentuemer-teuer` (von sieben Gästen der Kasse gehen fünf wieder zum Auto), bis 0,75 `eigentuemer-billig` (sieben kommen dazu). Lokale ab Faktor 1,25 zeigen freie Tische
  nach der Auslastung der Simulation.
- **Urkunde** im Büro setzt `eigentuemer-umbenannt`; Schild, Banner und Texte folgen.

## Verlässliche Kennungen

- Figur `eigentuemer-klemm`; Ereignisse `eigentuemer-teuer`, `eigentuemer-billig`; Merker `eigentuemer-umbenannt` (true), `eigentuemer-alarm` (`gruen`, `gelb`, `rot`, folgt jede Minute der Sicherheit).
- Eigene Merker: `eigentuemer-da`, `eigentuemer-folgt` (`ja`, `nein`), `eigentuemer-bericht` (letzter gelesener Tag).
- `parkname(k)` aus `klemm.js`; `miene(leitung, nr, tag)` aus `folgen.js` (`froh`, `teuer`, `wartet`, `sauer`, null) für jeden, der Gäste zeichnet. Die Schicht `folgen` setzt die Zeichen bereits über alle Gastfiguren im
  Bild (Figuren ohne die Marken `personal`, `familie`, `security`, `tier`).

## Liest

`js/park/simwelt.js` (leitung, gaeste, sicherheit), `leitstand` (`aufSeite`, `optionName`, `ortVon`, `berichtZeilen`), `look.teile` (Kleidung, Rahmen-Ergänzung des Pakets `belegschaft`; ohne sie bleiben die Arme bloß).

## Prüfung

`test/park/eigentuemer-klemm.test.mjs` (Gespräche, Frist, Mitlaufen, Türen, Arbeitstag, Bericht, ohne Simulation), `test/park/eigentuemer-folgen.test.mjs` (Kassen, Preistafel, Mienen, Tische, Urkunde, Alarm).
Firefox 412 × 780: 59 Bilder je Sekunde mit Klemm in der Gruppe.

## Fehlt

- Gesichter und Schlangen der simulierten Besucher: Hier stehen nur die 14 Figuren der Kassen, alle weiteren zeichnet das Paket `besucher`.
- Bezahlt wird mit den Preisen der Simulation nur dort; was die Familie selbst isst, rechnen die Pakete der Lokale ab.
