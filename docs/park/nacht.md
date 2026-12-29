# Park, Paket „nacht“: Nachts gehört der Park der Familie (Idee 10)

Stand: gebaut und geprüft (Tests `test/park/nacht-*.test.mjs`, Firefox 412 x 780, Rennen mit echtem Tippen zu Ende gefahren).

## Was der Spieler erlebt

Um 18 Uhr gehen die Laternen an, nach dem Schluss klein, das Wasser steht schwarz (Paket basis, Bild). Ab dann ist jede Stunde etwas anderes los. Die Nacht beginnt mit dem
Schluss, nicht um 20 Uhr: Hat der Park länger auf (Nachtpark und Halloween bis 23, Wintertraum bis 22 Uhr), steht nur Herr Lüttich schon da und sagt, wann es losgeht. Herr Lüttich am
Stahltor sagt es an („Was ist heute Nacht los?“), im Blatt „Heute“ steht es unter „Man hört“ (`gehoert`), beide aus derselben Liste `PLAN` in `nacht.js`.

| Datei | Inhalt |
| --- | --- |
| `nacht.js` | Kennungen, `PLAN`/`heuteNacht(k)`, Schluss des Parks (`schluss(k)`, Ereignisse `OFFEN` und `SPAET`), `spur(k, ziel)`, `FUNDE` (Rosis Fundstücke) mit der Option `zurueck(wer)` |
| `fahrten.js` | Swantje, Fahrdienst: fünf Prüffahrten. Gießhalle 20:15, Turbinenhalle 21:45, Inka 23:15, Familienachterbahn 00:45, Barkasse 02:15 bis 04:30 |
| `rennen.js` | Dörte und Kalle, Kart-Depot 21:00 bis 04:30: eine Runde von 599 Feldern durch die Servicegänge |
| `uebung.js` | Evakuierungsübung 02:00 (Frau Brandmeier und vier gespielte Gäste), Drohnenrunde 03:30 (Enno) |
| `schicht.js` | Herr Lüttich, Wilko, Rosi mit Kolonne, Addi |
| `nurnachts.js` | Fuchs und dreizehn Stellen, die Bildschicht `nacht-bild`, die Sammlung „Nur nachts“ (22 Einträge) |

## Bausteine

- **Fahrten.** Ort, Höhe, Tempo und g-Kräfte kommen aus `fahrt(id, sekunde, wagen)` in `js/park/sim/bahnen/`. Die Aktivität (Form `dauer`, ohne Ort) zählt nur
  die Zeit; die Schicht `nacht-fahrten` setzt die Gruppe je Bild auf die Wagen, zeichnet den Zug in `kronen` (die Schienen liegen in der oberen Ebene) und die
  Barkasse in `figuren`. Metergleich mit den gemalten Schienen (Faktor 1,28). „Alles aus“ setzt über `hell` Lampen, Fenster und Feuer des ganzen Parks auf 0.
  Bei Gewitter und bei einer Bahn, die die Simulation als gestört meldet, fährt nichts.
- **Rennen.** Strecke aus `netz.gaenge` der Karte, Lage der Gruppe nur vorwärts gezählt (`weit`), damit Abkürzen nichts bringt. Ladeschleifen (x 1,5) und nasse
  Stellen (x 0,5) liegen je Nacht woanders (`belag(tag)`). Kalle hat vier Tempi, nach jedem Sieg das nächste (84, 75, 68, 63 Sekunden). Gemessen mit Tippen alle
  0,35 Sekunden: 61 Sekunden. Während des Rennens hält `tuer()` alle Türen zu (neuer Haken im Rahmen). Bestzeit: `stand.pakete.nacht.best`.
- **Übung.** Jeder der vier hat einen Grund und genau einen passenden Satz. Neben jedem steht ein Kegel (Punkt `nacht-z-<wer>`), bis dorthin führt der goldene Weg. Wer
  überredet ist, geht selbst los (Ereignis `nacht-ue-<wer>` per `loese`), der Weg zeigt zum Nächsten und zuletzt zum Sammelplatz Süd. Bis 25 Minuten (gerundet, eine Zahl für Satz,
  Prämie und Bestzeit) gibt es mehr. Um 03:10 ist Schluss: Bis dahin bleiben alle stehen, dann sagt Frau Brandmeier die Übung ab und zahlt 100 Sats je Kopf (`schlusswort`). Bestzeit: `stand.pakete.nacht.uebung`.
- **Drohnen.** Die Kamera fliegt über `blick` mit; am Ende steht der goldene Weg auf einer Sache, die in „Nur nachts“ noch fehlt und die es jetzt gleich gibt (der Punkt
  selbst wird gefragt); fehlt nur noch, was für heute vorbei ist, sagt Enno die Uhrzeit. Von 03:30 bis 04:00 sieht jeder zwei Drohnen mit Lichtkegel, eine je Runde, wie im Rechenkern. Enno steht mit
  seinem Koffer (Punkt `nacht-koffer`) auf dem Verteilerplatz. Sie melden nur (docs/park/sim.md).
- **Wilko** lässt einen von fünf Plätzen hell (Ereignis `nacht-hell-<platz>` bis fünf Uhr; hat der Park lange auf, trifft man ihn bis 00:30 am Kesselplatz): Dort macht die Kolonne um eins Pause, der Fuchs kommt dann nicht an den Hansaplatz.
- **Fundstücke**: sechs Dinge, sechs Besitzer aus der Nachtschicht; wer alle zurückgibt, bekommt die Jacke der Nachtschicht (die gibt es auch für alle fünf Fahrten).

## Nur nachts (22)

Alles aus, Gangmeister, Dörtes Suppe, Alle draußen, Von oben, Rosis Kiste, Ein heller Platz, Kapitel im Funk, Der Rote (Fuchs), Die Eule, Stilles Wasser, Vierzig Meter
Hase, Die singende Schiene, Selbsttest, Grüner Himmel, Eisblumen, Der Kessel atmet aus, Hängende Gäste, Der vergessene Ballon, Der Tauschzug, Der Tunnel antwortet,
Großer Himmel. Ab 5: 700 Sats, ab 12: Stirnlampe (leuchtet wirklich), alle: 6000 Sats.

## Für andere Pakete

- Merker, die andere lesen dürfen: Ereignisse `nacht-offen` (es ist nach acht und der Park hat noch auf), `nacht-spaet` (heute war länger als bis acht auf), `nacht-uebung` (02:00), `nacht-drohnen` (03:30), `nacht-nordlicht` (23:30 bis 00:15, Dorfplatz), `nacht-ventil-auf` (00:00), `nacht-selbsttest` (03:30).
- Ding `nacht-stirnlampe` leuchtet auf der Karte `park`, wenn einer sie trägt. Fahrzeug `nacht-kart` (Kart 7) steht nachts auch ohne Rennen frei.
- Bilder: `python art/park/nacht/bilder.py`.

## Fehlt

- Nachts fahren fünf Bahnen (Sturz der Maschine, Volldampf, Inka, Familienachterbahn, Barkasse). Die übrigen Fahrgeschäfte bleiben nachts zu.
- Hat der Park länger auf, fallen die Prüffahrten vor dem Schluss an dem Abend aus (an Halloween Sturz der Maschine und Volldampf); sie rücken nicht nach.
- Der Rechenkern lässt die Runde der Sicherheit um 2 Uhr fliegen, der Betriebsplan um 03:30. Hier gilt 03:30.
- Das Rennen fährt ein einziger Gegner; andere Spieler im Gang gibt es nicht.
