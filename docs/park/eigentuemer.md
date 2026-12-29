# Paket eigentuemer: Christian als Parkleiter

Christian führt den Park selbst (Simulation) oder lässt führen (Casual). Der Stellvertreter ist Herr Klemm, Betriebsleiter, eine gezeichnete Figur mit Klemmbrett. Rechenkern: `js/park/sim/leitung/`
(`docs/park/sim-leitung.md`). Bilanz und Festakt am 28.2. gehören dem Paket `einzug`.

## Was da ist

| Teil | Datei |
|---|---|
| Herr Klemm: Gespräche (Begrüßung, Entscheidung, Tagesbericht, Alltag), Anlass, Bildschicht `folge` (läuft hinterher, kommt durch Türen nach), Nachrichten aus der Simulation | `js/park/eigentuemer/klemm.js` |
| Folgen der Preise: Gesichter, „FREI“ auf Tischen, Preistafel an den Kassen, Schild am Stahltor (Bildschicht `folgen`) | `js/park/eigentuemer/folgen.js` |
| Klemms Arbeitstag, Tagesgäste an den Kassen, Urkunde, Preistafel, Modell, Tresor, Akten, Sprüche, Abgleich der Alarmstufe | `js/park/eigentuemer/index.js` |

- **Klemm** stellt sich vor, sobald `einmal['ankunft-da']` steht (solange das Paket `einzug` leer ist: sofort), gibt die Tafel und fragt, wer führt. In der Simulation läuft er während der Öffnungszeit mit, wenn man ihn nicht vorschickt. Vor der Tür bleibt er bei Toiletten, Umkleiden, Verstecken (`park-u-…`), Hotelzimmern und
  in Bad und Schlafraum der Eigentümersuite; auf den Fluren der Hotels und im Büro der Suite ist er dabei. Er stellt sich nicht auf Stellen zum Antippen, solange daneben Platz ist. Er hält eine
  Entscheidung hin (Klemmbrett über dem Kopf, Optionen im Gespräch, „Hinlaufen und nachsehen“) und sagt nach Ablauf der Frist, worum es ging und welche Antwort er genommen hat (nach einem Zeitsprung nur, worum es ging). In Casual hat er einen Arbeitstag:
  Direktion, 8:30 Uhr Rundgang durch alle Bereiche, Kantine, zweite Runde, Tor, Tagesbericht. Den Tagesbericht hat er ab 23 Uhr dabei, bis der Park
  wieder öffnet; danach steht er nur noch im Leitstand. In der Simulation bringt er ihn und ruft einmal, in Casual bekommt ihn, wer ihn anspricht.
- **Durchsagen** (Leitstand, Zentrale, Gewitter) hört der ganze Park: Gong, Wortlaut als Meldung, eine knappe Minute lang sagen Gäste im Bild etwas dazu. Beim Gruß des Chefs auch Christian. Bei Alarm Rot kommt keine zweite Meldung: Der Weg steht schon auf der Tafel der Zentrale.
- **Preise:** ab Faktor 1,25 läuft das Ereignis `eigentuemer-teuer` (von sieben Gästen der Kasse gehen fünf wieder zum Auto, das gleich gegenüber steht; nach dem Listenpreis stehen sie binnen einer Minute wieder an), bis 0,75 `eigentuemer-billig` (sieben kommen dazu). Lokale ab Faktor 1,25 zeigen freie Tische
  nach der Auslastung der Simulation.
- **Urkunde** im Büro steht auf einer Staffelei drei Felder rechts vom Leitstand und setzt `eigentuemer-umbenannt`; Schild am Tor, Ortsschild oben links, Plan, Wegweiser (`WELT.heisst`) und Texte folgen. Danach hängt sie gerahmt da.

## Verlässliche Kennungen

- Figur `eigentuemer-klemm`; Ereignisse `eigentuemer-teuer`, `eigentuemer-billig`; Merker `eigentuemer-umbenannt` (true), `eigentuemer-alarm` (`gruen`, `gelb`, `rot`, folgt jede Minute der Sicherheit).
- Eigene Merker: `eigentuemer-da`, `eigentuemer-folgt` (`ja`, `nein`), `eigentuemer-bericht` (letzter gelesener Tag).
- `parkname(k)` aus `klemm.js`; `miene(leitung, nr, tag)` aus `folgen.js` (`froh`, `teuer`, `wartet`, `sauer`, null) für jeden, der Gäste zeichnet. Die Schicht `folgen` setzt die Zeichen bereits über alle Gastfiguren im
  Bild (Figuren ohne die Marken `personal`, `familie`, `security`, `tier`).

## Liest

`js/park/simwelt.js` (leitung, gaeste, sicherheit), `leitstand` (`aufSeite`, `optionName`, `ortVon`, `berichtZeilen`, `satz`, `ansage`, `euro`, `CHEF`), `look.teile` (Kleidung, Rahmen-Ergänzung des Pakets `belegschaft`; ohne sie bleiben die Arme bloß).

## Prüfung

`test/park/eigentuemer-klemm.test.mjs` (Gespräche, Frist mit genommener Antwort, Mitlaufen, Türen, Suite, Arbeitstag, Bericht und seine Zeiten, ohne Simulation), `test/park/eigentuemer-folgen.test.mjs` (Kassen: wo die Leute stehen, Preistafel, Durchsage,
Mienen, Tische, Urkunde, Alarm).
Firefox 412 × 780: 59 Bilder je Sekunde mit Klemm in der Gruppe.

## Fehlt

- Gesichter und Schlangen der simulierten Besucher: Hier stehen nur die 14 Figuren der Kassen, alle weiteren zeichnet das Paket `besucher`.
- Bezahlt wird mit den Preisen der Simulation nur dort; was die Familie selbst isst, rechnen die Pakete der Lokale ab.
