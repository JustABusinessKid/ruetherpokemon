# Paket bekannte: Die Leute, die man kennt

Die fünf Rüthers mit Tageslauf, Moshe mit seinem VIP-Paket, Stefan und die Rubberts, die Krämers. Stand: gebaut.

## Was da ist

| Teil | Inhalt | Datei |
|---|---|---|
| Rüthers | Hildegard: Runde über Bänke, um 17:45 am Empfang, von 18 Uhr an am langen Tisch links im Tempelsaal. Christian im Büro (`park-gaenge.buero`), um 18 Uhr nur am Tisch, wenn ihm jemand Bescheid gesagt hat. Micha: Hotelhalle, ab 11:30 Serverraum. Ramona: vier Läden. Viktor: überall, nur nicht am Wasser | `ruethers.js` |
| Auftrag | „Hast du was für mich zu tun?“ (Hildegard): Christian unten im Büro Bescheid sagen. Er sitzt dann wirklich am Tisch; vergisst man es, ist Hildegard am nächsten Tag darauf zu sprechen | `ruethers.js`, `leute.js` |
| Abendessen | Aktivität am Tisch, 17:55 bis 19:10, einmal am Tag, ohne Rechnung (es gibt, was in Hildegards Tasche ist) | `index.js` |
| VIP-Paket | Jeden zweiten Tag (als Partner täglich, offiziell alle drei Tage, nach „Schluss“ erst nach einer Woche): 8:45 stehen vier Käufer bei Moshe am Verteilerplatz, ab 10:30 vor der Felswand am Dschungelcamp, bis 17 Uhr. Man führt sie durch die Gänge: vier von fünf Halten (Tiefe, Händedruck, roter Knopf, Kart, KI), je Halt eine Frage mit drei Antworten. Sie laufen im Gänsemarsch mit. Am Tempelplatz Trinkgeld nach Stimmung und die Entscheidung über Moshes Geschäft (halbe-halbe, offiziell, Schluss). Schlecht oder gar nicht geführt: Am nächsten Tag stehen zwei am Informationspunkt der Schlucht. Man kann ihnen auch sagen, dass es das Paket nicht gibt | `fuehrung.js`, `moshe.js`, `leute.js` |
| Rubberts | Stefan 8 Uhr am Tor, dann abwechselnd vorn in der Schlange und am Schoßbügel (Gießhalle, Turbinenhalle, Inka-Station). Vater steht schon beim nächsten Fahrgeschäft vorn, Mutter legt ihr Kissen hin, das bis 15:20 allein Platz 1 hält. Mitmachen am Bügel (Zustand „Bügelfest“, nach dreimal Anerkennung), „Darf ich vor?“, die leerste Bahn aus der Simulation mit Weg dorthin, Differenz zur billigeren Jahreskarte, Kissen einstecken und zurückgeben | `rubberts.js` |
| Krämers | Jörg erklärt, was die Suite normalerweise kostet; man kann ihn auf 20:45 in die eigene Suite einladen (er kommt, oder er stand dort allein). Maita belegt ab 17 Uhr die erste Reihe am Nordkai: sechs Stühle, vier Leute, zwei Taschen. Fragen, als Eigentümer auftreten oder die Taschen hochheben, dann um 19:22 dazusetzen. Nach den Taschen sind es am nächsten Tag acht Stühle. Bei Regen Hotelbar. Jana und Finn sind Statisten | `kraemers.js`, `leute.js` |
| Gewohnheiten | Wer im Park allein stehen bleibt: Christian Bier, Rundgang (nennt Gäste oder Störfall), Kurs; Hildegard Stullen, Bank, Kinder zählen; Micha Netz (fünf Messpunkte), Fahrtfoto, PS3; Ramona Regale, Mützen, Punsch; Viktor ins Trockene, Streit, M&Ms. Alle: Regen, Hunger, kalte Füße, müde | `leben.js` |
| Schicht | Käufer, Gänsemarsch, Christian am Tisch, Krämers auf den Stühlen, Jörg in der Suite, gemalte Stuhlreihe | `leute.js` `schicht` |

Preise: Vater, Stefan, Jörg, Christian, Hildegard, Ramona und Moshe vergleichen `leitung.preise` mit `listenpreise`. Störfälle: alle Hauptfiguren haben eigene Sätze zu denen, die sie angehen; bei der Räumung
(`sicherheit-raeumung`) stehen Moshe, Stefan und Maita am Verteilerplatz, beim Stromausfall steht Micha mit Lampe im Gang. Aufeinander: `plausch` an gemeinsamen Plätzen (Tisch, Büro, Hotelbar ab 20:30, Kai).

## Kennungen für andere

- Figuren `bekannte-hildegard`, `-christian`, `-micha`, `-ramona`, `-viktor`, `-moshe`, `-stefan`, `-vater`, `-mutter`, `-joerg`, `-maita`, `-jana`, `-finn`, `-kaeufer-1` bis `-8`.
  Merkmale (`tags`): `familie`, `verkaeufer`, `stefan`, `rubbert`, `kraemer`. Die Doppelgänger der Rüthers gibt es auch, wenn der Rüther in der Gruppe ist (wie auf Ibiza).
- Dinge `bekannte-stulle`, `-mms`, `-schneekugel`, `-fahrtfoto`, `-vip-paket`, `-kissen`. Album `bekannte-album` (10 Einträge). Zustände `bekannte-wartet`, `-halt-<halt>`, `-klage`, `-buegelfest`.
- Aktivitäten `bekannte-abendessen`, `-buegel`, `-reihe`. Zähler `bekannte-tisch`, `bekannte-buegel`. Merker `bekannte-moshe-kennt`, `bekannte-bescheid`.
- Paketfach `s.pakete.bekannte`: `phase` (`''`, `kauft`, `wartet`, `laeuft`, `fertig`, `abgesagt`, `verpasst`), `wer`, `stimmung`, `anteil` (`''`, `halb`, `offiziell`, `schluss`), `touren`.
- Rufkreise `familie`, `kraemer`, `gaeste`.

## Was es liest

`simwelt.js` `schlange`, `offen`, `stoerfaelle`, `park(k).lies('leitung')`; Merker `eigentuemer-umbenannt`, `zimmer`; setzt `ziel-ort`; Ereignisse `sicherheit-raeumung`, `sicherheit-stromausfall`. Fehlt eines
davon, entfällt der Satz oder die Antwort, der Rest läuft.

## Ergänzungen am Rahmen

- `WELT.eigenleben = { gewohnheiten, alle, figur }` (`js/ibiza/eigenleben.js`, gesetzt in `js/park/index.js`): Ohne den Eintrag gelten die Gewohnheiten des Resorts.
- Planeintrag `nr`: genau dieser Platz der Liste, solange er frei ist (`js/ibiza/figuren.js` `nimm`). Ohne `nr` ist der Platz wie bisher gewürfelt. `i` im Planeintrag hat keine Wirkung.

## Annahmen

P61 bis P65 in `ANNAHMEN.md`.

## Prüfungen

`test/park/bekannte-{leben,familie,fuehrung,gaeste,stub}.test.mjs`: 22 Tests. Rahmen: `haken.test.mjs` Abschnitte 11 und 12. Bilder der Figuren: `python -B art/park/bekannte/zeichne.py`.
Firefox 412 x 780: Verkauf, Felswand, alle vier Halte, Gänsemarsch, Schluss, Tisch, Bügel, Kissen, erste Reihe, Hotelbar, Suite; im Mittel 16,8 ms je Bild an der Hotelbar.

## Fehlt

- Stefan sitzt beim Training auf dem Bahnsteig, nicht in einem Zug: Die Züge gehören dem Paket `bahnen`.
- Während `bekannte-reihe` läuft im Bild die Abendshow nur, wenn `jahreszeit` sie zeigt. Dieses Paket malt keine Show.
- Bei Regen gibt es für die erste Reihe am Fenster der Hotelbar keine eigene Aktivität, nur Gespräche.
- Den neuen Namen des Parks nennt nur die Familie. Auf einzelne stehende Bahnen (`offen`) antwortet nur Stefan (er schickt einen nicht hin), auf Entscheidungen im Leitstand reagieren sie nur über Preise und Störfälle.
