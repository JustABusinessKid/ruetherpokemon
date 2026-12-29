# Paket bekannte: Die Leute, die man kennt

Die fünf Rüthers mit Tageslauf, Moshe mit seinem VIP-Paket, Stefan und die Rubberts, die Krämers. Stand: gebaut.

## Was da ist

| Teil | Inhalt | Datei |
|---|---|---|
| Rüthers | Hildegard: Runde über Bänke, um 17:25 am Empfang, spätestens 17:55 am langen Tisch links im Tempelsaal. Christian am Tor, im Büro (`park-gaenge.buero`), am Kesselplatz, in der Zentrale; um 18 Uhr nur am Tisch, wenn ihm jemand Bescheid gesagt hat, und während einer Führung mit Händedruck im Büro. Ab etwa 19:25 sind beide am Kai, sonst käme die Abendshow (19:30 bis 19:45) zu früh für sie. Micha: Hotelhalle, ab 11:30 Serverraum. Ramona: vier Läden. Viktor: überall, nur nicht am Wasser | `ruethers.js` |
| Auftrag | „Hast du was für mich zu tun?“ (Hildegard): Christian Bescheid sagen, wo immer er gerade ist. Satz und `ziel-ort` kommen aus seinem Tagesplan (`hilfe.js` `jetzt`), der Weg zieht mit ihm um, oben steht der Zustand „Christian Bescheid sagen“. Er geht dann zu Fuß zum Tisch; vergisst man es, ist Hildegard am nächsten Tag darauf zu sprechen | `ruethers.js` `auftrag` |
| Abendessen | Aktivität am Tisch, 17:55 bis 18:30, einmal am Tag, ohne Rechnung (es gibt, was in Hildegards Tasche ist) | `index.js` |
| VIP-Paket | Jeden zweiten Tag (als Partner täglich, offiziell alle drei Tage, nach „Schluss“ erst nach einer Woche): Vier Käufer warten auf dem Parkplatz, gehen nach neun durchs Tor zu Moshe am Verteilerplatz und stehen ab 10:30 vor der Felswand am Dschungelcamp, bis 17 Uhr. Man führt sie durch die Gänge: vier von fünf Halten (Tiefe, Händedruck, roter Knopf, Kart, KI), je Halt eine Frage mit drei Antworten. Sie laufen im Gänsemarsch mit. Am Tempelplatz Trinkgeld nach Stimmung und die Entscheidung über Moshes Geschäft (halbe-halbe, offiziell, Schluss), einmal je Führung; Moshe kommt dafür herüber. Schlecht oder gar nicht geführt: Am nächsten Tag beschweren sich zwei am Informationspunkt der Schlucht, auch wenn schon eine neue Gruppe unterwegs ist (die besteht dann aus anderen Leuten). Moshes Sätze, sein Schild und sein Kaufknopf hängen daran, ob heute Verkauf, Ruhetag oder „Schluss“ ist. Man kann ihnen auch sagen, dass es das Paket nicht gibt | `fuehrung.js`, `moshe.js`, `leute.js` |
| Rubberts | Stefan 8 Uhr am Tor, dann abwechselnd vorn in der Schlange und am Schoßbügel (Gießhalle, Turbinenhalle, Inka-Station). Vater steht schon beim nächsten Fahrgeschäft vorn, Mutter legt ihr Kissen hin, das bis 15:20 allein Platz 1 hält. Mitmachen am Bügel (Zustand „Bügelfest“, nach dreimal Anerkennung), „Darf ich vor?“, die leerste Bahn aus der Simulation mit Weg dorthin, Differenz zur billigeren Jahreskarte, Kissen einstecken und zurückgeben | `rubberts.js` |
| Krämers | Jörg erklärt, was die Suite normalerweise kostet; man kann ihn auf 20:45 in die eigene Suite einladen (er kommt, oder er stand dort allein). Maita stellt ab 17:05 am Nordkai sechs Stühle auf, einen nach dem anderen, und sitzt ab 17:40; Jana, Finn und Jörg kommen bis 18:20 dazu, auf Stuhl fünf und sechs liegen Taschen. Fragen, als Eigentümer auftreten oder die Taschen hochheben, dann um 19:22 dazusetzen. Nach den Taschen sind es am nächsten Tag acht Stühle. Bei Regen Hotelbar. Sie wohnen in 527, einer Suite im fünften Stock. Jana und Finn sind Statisten | `kraemers.js`, `leute.js` |
| Gewohnheiten | Wer im Park allein stehen bleibt: Christian Bier, Rundgang (nennt Gäste oder Störfall), Kurs; Hildegard Stullen, Bank, Kinder zählen; Micha Netz (fünf Messpunkte), Fahrtfoto, PS3; Ramona Regale, Mützen, Punsch; Viktor ins Trockene, Streit, M&Ms. Alle: Regen, Hunger, kalte Füße, müde | `leben.js` |
| Schicht | Führt nur die Käufer (wohin sie gehören, sagt `fuehrung.js` `platzVon`): zu Fuß, durch Türen, im Gänsemarsch; versetzt wird, wenn zwischen zwei Takten mehr als zehn Parkminuten vergangen sind. Malt die Stuhlreihe | `leute.js` `schicht` |
| Zeichen | Ein Tagesplan darf nur nach Wetter, Tag und Ereignis fragen. Was heute mit den Leuten los ist, wird darum jede Minute zu einem stillen Ereignis, und die Figur geht von selbst los: Christian zum Tisch und ins Büro, Jörg in die Suite, Moshe an Ruhetagen, Micha an die Luft | `zeichen.js` |

Feste Felder am Nordkai (`at` im Planeintrag, der Ort hat nur vier Aussichtsplätze): Reihe x 181 bis 186, y 176; Mutter 182/173, Vater 185/173, Hildegard 193/176, Christian 196/175, Moshe 198/176. Stefan steht am Südufer 181/217.

Preise: Vater, Stefan, Jörg, Christian, Hildegard, Ramona und Moshe vergleichen `leitung.preise` mit `listenpreise`. Störfälle: alle Hauptfiguren haben eigene Sätze zu denen, die sie angehen; bei der Räumung
(`sicherheit-raeumung`) stehen Moshe, Stefan und Maita am Verteilerplatz, beim Stromausfall steht Micha mit Lampe im Gang. Aufeinander: `plausch` an gemeinsamen Plätzen (Tisch, Büro, Hotelbar ab 20:30, Kai).

## Kennungen für andere

- Figuren `bekannte-hildegard`, `-christian`, `-micha`, `-ramona`, `-viktor`, `-moshe`, `-stefan`, `-vater`, `-mutter`, `-joerg`, `-maita`, `-jana`, `-finn`, `-kaeufer-1` bis `-8`.
  Merkmale (`tags`): `familie`, `verkaeufer`, `stefan`, `rubbert`, `kraemer`. Die Doppelgänger der Rüthers gibt es auch, wenn der Rüther in der Gruppe ist (wie auf Ibiza).
- Dinge `bekannte-stulle`, `-mms`, `-schneekugel`, `-fahrtfoto`, `-vip-paket`, `-kissen`. Album `bekannte-album` (10 Einträge). Zustände `bekannte-wartet`, `-halt-<halt>`, `-klage`, `-auftrag`, `-buegelfest`. Stille Ereignisse `bekannte-um-sechs`, `-besuch`, `-tour`, `-haendedruck`, `-ruhetag`, `-umfirmiert`, `-luft`.
- Aktivitäten `bekannte-abendessen`, `-buegel`, `-reihe`. Zähler `bekannte-tisch`, `bekannte-buegel`. Merker `bekannte-moshe-kennt`, `bekannte-bescheid`.
- Paketfach `s.pakete.bekannte`: `phase` (`''`, `kauft`, `wartet`, `laeuft`, `fertig`, `abgesagt`, `verpasst`), `wer`, `stimmung`, `anteil` (`''`, `halb`, `offiziell`, `schluss`), `touren`.
- Rufkreise `familie`, `kraemer`, `gaeste`.

## Was es liest

`simwelt.js` `schlange`, `offen`, `stoerfaelle`, `park(k).lies('leitung')`; Merker `eigentuemer-umbenannt`, `zimmer`; setzt `ziel-ort`; Ereignisse `sicherheit-raeumung`, `sicherheit-stromausfall`. Fehlt eines
davon, entfällt der Satz oder die Antwort, der Rest läuft.

## Ergänzungen am Rahmen

- `WELT.eigenleben = { gewohnheiten, alle, figur }` (`js/ibiza/eigenleben.js`, gesetzt in `js/park/index.js`): Ohne den Eintrag gelten die Gewohnheiten des Resorts.
- Planeintrag `nr`: genau dieser Platz der Liste, solange er frei ist (`js/ibiza/figuren.js` `nimm`). Ohne `nr` ist der Platz wie bisher gewürfelt. `i` im Planeintrag hat keine Wirkung.
- Planeintrag `at: [x, y]`: genau dieses Feld der Karte, auch ohne `vorrang` (`js/ibiza/figuren.js`). Für Stellen, an denen der Ort keinen Platz hat.
- `besuch`: Wer herbeigerufen wird, zeigt im Gesprächsfeld sein Gesicht (`js/ibiza/welt.js`).

## Annahmen

P61 bis P65 in `ANNAHMEN.md`.

## Prüfungen

`test/park/bekannte-{leben,familie,fuehrung,gaeste,wege,stub}.test.mjs`: 34 Tests; `wege` misst je Takt, ob einer springt, wer wann ankommt und ob sich eine Antwort auspressen lässt. Rahmen: `haken.test.mjs` Abschnitte 11 bis 14. Bilder der Figuren: `python -B art/park/bekannte/zeichne.py`.
Firefox 412 x 780: Verkauf, Felswand, alle vier Halte, Gänsemarsch, Schluss, Tisch, Bügel, Kissen, erste Reihe mit Abendshow-Aktivität, Abendessen, Auftrag, Beschwerde neben neuer Führung, Absage, Regen, Hotelbar, Suite; im Mittel 16,8 ms je Bild an der Hotelbar.

## Fehlt

- Stefan sitzt beim Training auf dem Bahnsteig, nicht in einem Zug: Die Züge gehören dem Paket `bahnen`.
- Die Räumung und die anderen Einträge zu `sicherheit-…` in den Tagesläufen (Moshe, Maita, Stefan, Hildegard, Christian, Micha, Viktor) greifen erst, wenn das Paket `sicherheit` diese Ereignisse anlegt. Die Sätze zu Störfällen kommen schon jetzt aus der Simulation.
- Für den roten Knopf und das Kart gibt es je nur einen Käufer (Herr Ohlsen, Lena). Sie kaufen auch am Tag nach einer schlechten Führung wieder; beschweren tun sich nur Leute mit Vertreter.
- Wer mehr als zehn Parkminuten schläft, wartet oder fährt, trifft die Käufer schon am Ziel; auf dem Parkplatz verschwinden sie abends ohne Auto. Wer sein `weg` im Plan erreicht (Hotelbar 22:45), verschwindet wie jede Figur des Rahmens.
- Der Händedruck im Büro geht an das Foto, wenn die Gruppe schneller unten ist als Christian (vom Kesselplatz eine Viertelstunde).
- In der Zentrale steht noch niemand vom Personal; der rote Knopf wird darum von den Käufern selbst bewacht.
- Während `bekannte-reihe` läuft im Bild die Abendshow nur, wenn `jahreszeit` sie zeigt. Dieses Paket malt keine Show.
- Bei Regen gibt es für die erste Reihe am Fenster der Hotelbar keine eigene Aktivität, nur Gespräche.
- Den neuen Namen des Parks nennt nur die Familie. Auf einzelne stehende Bahnen (`offen`) antwortet nur Stefan (er schickt einen nicht hin), auf Entscheidungen im Leitstand reagieren sie nur über Preise und Störfälle.
