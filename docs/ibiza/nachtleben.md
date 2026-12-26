# Paket nachtleben: Ibiza-Stadt nach Sonnenuntergang

Runde vom 26.12.2026. Jede der elf Parzellen `stadt.bar-NN` ist ein Abendort: zehn Bars (`bars.js`) und der Eingang der Tanzbar „Es Soterrani“ (`stadt.bar-04`, `club.js`), deren Keller die
Zusatzkarte `stadt-club` ist. Dazu die Parade um 22:00, der Verlauf der Nacht, was der Pegel anrichtet, der Morgen danach (`nacht.js`) und die Bildschicht (`bild.js`).

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/nachtleben/index.js` | setzt die Teile zusammen, `auswege` (Tür des Clubs, Kordel), `gehoert` („Man hört“) |
| `js/ibiza/nachtleben/gemein.js` | Kennungen, Preisstufen (`drink`), Kleidung (`hose`, `baden`, `souvenirHut`, `verkleidet`), `touristennacht` |
| `js/ibiza/nachtleben/bars.js` | zehn Bars: Ort, Karte, Wirt, Stammgast, Dreh; Fundkorb (`verliere`); `BAR_LISTE` |
| `js/ibiza/nachtleben/club.js` | Türsteher, Regeln der Tür, Schlange, Wege hinein, Keller: Bar, Tanzen, Bank, DJ, Kordel, Notausgang, Luke, zwei Wachen |
| `js/ibiza/nachtleben/nacht.js` | Ereignis `nachtleben-parade` mit Figuren, Verlauf, Singen, Verlieren, falscher Bus, Morgen danach, Zustände, Sammlung, Ruf-Kreis |
| `js/ibiza/nachtleben/bild.js` | Bildschicht `nachtleben` (Karten `stadt`, `stadt-club`) |
| `tools/nachtleben/raeume.py` | Raum `stadt-club`: `python tools/ibiza/zusatz.py raum tools/nachtleben/raeume.py stadt-club` |
| `js/quest/karten/stadt-club.gen.js`, `js/ibiza/orte/stadt-club.gen.js`, `art/ibiza/in-stadt-club/` | vom Werkzeug geschrieben (24 × 16 Felder, vier Bildstücke) |
| `art/ibiza-welt/nachtleben/bilder.py` | zwei gezeichnete Figuren der Parade (`g-stelzen`, `g-trommler`) |
| `test/ibiza-welt/nachtleben-*.test.mjs` | `stub` (Pflichtprüfung), `bars` (15), `club` (11), `nacht` (10, am Ende der ganze Weg); Helfer `nachtleben-hilfe.mjs` |
| `css/ibiza/nachtleben.css` | leer bis auf einen Kommentar (keine eigene Oberfläche) |

In gemeinsamen Dateien je eine Import- und eine Eintragszeile: `js/ibiza/index.js` (`installiere(nachtleben)` nach der Schleife, damit Liste und Test der ersten Runde bleiben) und
`js/ibiza/bild/index.js` (`SCHICHTEN.push(nachtleben)`). Kein Notausgang-Block.

## Die elf Abendorte

Tagsüber: Rollladen unten (Bildschicht), ein Zettel (`nachtleben-zettel-NN`, setzt den Ort auf den Plan), kein Wirt, Karte zu. Abends: Wirt `nachtleben-wirt-NN` im Eingang, Stammgast
`nachtleben-gast-NN`, Theke `nachtleben-theke-NN` mit Karte `nachtleben-karte-NN`. Jede Karte hat vier Posten in drei Preisstufen (bis 22:00 Grundpreis, bis Mitternacht × 1,3, danach × 1,6);
auf der Karte steht nur die Stufe, die gilt. Wer `voll` ist, wird nicht bedient (der Wirt sagt es).

| Ort | Name | Art, offen | Wirt, Stammgast | Dreh und Folge |
|---|---|---|---|---|
| `stadt.bar-01` | El Ancla Torcida | Cocktailbar am Hafen, 19:00 bis 01:30 | Marisol, Kapitän Rufus | Deckel: anschreiben (700 je Runde). Am nächsten Abend gibt es erst nach dem Zahlen wieder etwas, mit 20 Prozent Zins. Rufus warnt vor dem falschen Bus |
| `stadt.bar-02` | The Leaky Dinghy | Pub am Hafen, 19:00 bis 02:00 | Gareth, Kenneth | Lokalrunde (2.000): Marke `nachtleben-krug`, Pint für 250, Ruf bei den Engländern, die im Hotel grüßen (`gaeste-englaender.lokalrunde`) |
| `stadt.bar-03` | Sa Guitarra Coixa | Live-Musik in Sa Penya, 20:00 bis 02:00 | Bernat, Rosalia | Offene Bühne ab 21:00 (Würfel): Zustand `nachtleben-lokalheld` oder `nachtleben-heiser`. Rosalia setzt auf die Gästeliste |
| `stadt.bar-04` | Es Soterrani | Tanzbar, 22:00 bis 04:00 | Macià (Tür) | siehe unten |
| `stadt.bar-05` | La Lluna Torta | Cocktailbar, Carrer Alt, 20:00 bis 02:30 | Quim, El Mudo | Würfelbecher (600): fünf Ausgänge von Leitungswasser bis Sechserpasch. El Mudo zeichnet den Weg zur Luke (`nachtleben-deckel`) |
| `stadt.bar-06` | Es Terrat | Dachterrasse in Dalt Vila, 19:00 bis 01:00 | Laia, das Paar mit dem Selfiestab | An der Brüstung sitzen (Mindestverzehr 500, 25 Minuten); zwischen 19:40 und 20:45 klatschen alle |
| `stadt.bar-07` | Sol i Ombra | Cocktailbar, Plaça del Sol, 19:00 bis 01:30 | Don Pep, Señora Remei | Dreimal zuhören (je 12 Minuten) öffnet den Posten „Der aus dem Regal dahinter“. Remei gibt `nachtleben-kraeuter` (Kater −35) |
| `stadt.bar-08` | La Prórroga | Kneipe mit Fußball, Vara de Rey, 19:00 bis 01:30 | Ximena, die drei vom Tresen | Es läuft immer dasselbe Endspiel. Wer das Ende verrät, steht draußen und kommt heute nicht mehr hinein |
| `stadt.bar-09` | El Trasto | Live-Musik in La Marina, 20:00 bis 02:00 | Candela, der Bassist | Wunschlied (300), je Rüther ein anderes; der Bassist macht das nächste frei |
| `stadt.bar-10` | Es Celleret | Weinbar an der Carrossa, 19:00 bis 00:45 | Llorenç, Madó Antònia | Blindprobe (500, Würfel): Flasche `nachtleben-flasche` (Merkmal `souvenir`) |
| `stadt.bar-11` | Sa Roca Calenta | Strandbar am Fels, 20:00 bis 02:00 | Tià, die Schwimmerin | Sprung vom Fels ab Pegel 25: nass, nüchterner, und mit Würfel liegt etwas aus der Tasche im Fundkorb. Die Schwimmerin zeigt, wo man die Tasche lässt |

Fundkorb: Was man verliert (Sprung, oder `voll` in den Gassen), merken die Merker `nachtleben-fund` (Ding) und `nachtleben-fund-bar` (Ort); der Wirt dort gibt es zurück.

## Es Soterrani (`stadt-club`)

- **Tür** (`REGELN` in `club.js`, der Reihe nach, jede sagt Macià): heute rausgeflogen · voll · nass · Badesachen · lange Hose · Hut vom Souvenirstand · Schlange · Eintritt 900.
  Mittwochs ist Touristennacht (`touristennacht`): kurze Hose egal, und wer einen Hut vom Stand trägt (`souvenirHut`: Merkmal `souvenir` oder `peinlich` am Kopf, Strohhut, Sombrero), geht frei an
  allen vorbei. An den anderen Tagen bleibt genau dieser Hut draußen.
- **Hinein:** hinten anstellen (Aktivität `nachtleben-anstehen`, Schlange `nachtleben-club`, Figuren `nachtleben-ansteher` ab 21:50, `nachtleben-nachzuegler` ab 23:20), dann Eintritt. Frei und ohne
  Schlange: Bändchen `nachtleben-bandchen` (Mann mit den Zetteln, gilt eine Nacht), Gästeliste (`einmal nachtleben-liste`, Rosalia), für immer (`flag nachtleben-stammgast`: Hildegards Stulle, Micha
  am DJ-Pult). Eigene Wege: Viktor (Vertragsrecht, Würfel: frei oder raus), Hildegard (Stulle), Micha (Funkgerät), Ramona (600 statt 900), Christian (on-chain: kostet nur Zeit und Ruf).
- **Raus:** `einmal nachtleben-raus` (Viktor verliert, kein Stempel, voll im Keller). Heute nur noch verkleidet: Hut und Brille (`verkleidet`); ein Hut vom Stand fällt wieder unter die Hutregel,
  also Kappe oder Fischerhut.
- **Hintereingang:** Punkt `nachtleben-luke` an der Plaça de sa Drassaneta (`stadt.sa-penya`, Stelle `stadtkatze` 1). Sichtbar nutzbar erst mit `flag nachtleben-luke` (Bierdeckel von El Mudo oder
  einmal durch den Notausgang). Wer so kommt, hat keinen Stempel: Die Bar bedient nicht, Guillem fragt nach (Wache `nachtleben-stempelkontrolle`).
- **Unten:** Karte `nachtleben-karte-04` (Bar, Xisca), Aktivitäten `nachtleben-tanzen` und `nachtleben-bank`, DJ Tòfol, Kordel (Bereich `stadt-club.vip`, `dicht`): hinein mit Flasche mit
  Wunderkerze, als Stimme von der Bühne oder mit Christian als Investor. Dahinter der Mann mit der Yacht (`flag nachtleben-serviette`, für das Paket `hafen` frei). Notausgang `nachtleben-notausgang`
  (auch in einer Jagd antippbar, hängt sie ab) führt auf die Plaça de sa Drassaneta.

## Verlauf der Nacht

- „Man hört“ (`gehoert`): im Hotel ab 17:00 ein Satz über die Stadt; in der Stadt die nächsten drei aus Sonnenuntergang 20:12, erste Runde bis 22:00, Parade, Soterrani, letzter Bus 00:10, danach.
- Durchsagen in der Stadt (je einmal): 20:12, 23:00, 23:50 (wer erst nach 23:53 ankommt, hört „fährt gleich“ statt „noch zwanzig Minuten“), 00:10 (ab dann `einmal nachtleben-geblieben`; der Satz nennt den Nachtbus um 02:30 des Pakets `ausflug`).
- **Parade** `nachtleben-parade`, 22:00 bis 22:40, nicht bei Regen oder Flut: `nachtleben-vortaenzer`, `-stelzen`, `-trommler`, `-menge`, `-langfinger` ziehen Mercat Vell → Hippiemarkt → vor El Trasto
  → Obelisk; `nachtleben-verteiler` gibt von 21:00 bis 00:20 Bändchen aus. Vortänzer und Verteiler tragen im Plan `neben: nachtleben-vortaenzer`: Damit brechen sie wie die Begleiter binnen fünf Sekunden auf (sonst bis zu zwölf Urlaubsminuten später, mit Sprung). Die Runde des Verteilers hängt am Wetter, nicht am Ereignis, damit er um 22:40 am Obelisken bleibt. Vor El Trasto und unterwegs ist es ein Gedränge, wie die Jagd es zählt. Der Langfinger nimmt bis 400 Sats, außer
  Hildegard ist dabei.
- **Pegel:** ab 60 singt man einmal je Nacht in der Gasse; ab 85 verliert man etwas; zwischen 22:30 und 00:10 an der Haltestelle steigt man in den falschen Bus (25 Minuten, Endstation Taxistand),
  außer Rufus hat gewarnt.
- **Morgen:** ab drei verschiedenen Bars und Pegel 40 Kater +14; Gesang steht bei `familie-hildegard` und `gaeste-rezeption` als `nachtlied` (beide sprechen es an; Rufe aus `anhang` haben höchstens 60 Zeichen, der Rest von Hildegards Satz kommt als Meldung); Rauswurf bei
  `nachtleben-tuersteher.raus`; das Bändchen ist weg.

## Für andere Pakete

- Ereignis `nachtleben-parade` (Ort im Programm: `stadt.mercat-vell`, wo sie losgeht; am Hippiemarkt steht um die Zeit der Markt des Pakets `laeden` im Programm). Ruf-Kreis `nachtleben` („Wirte der Stadt“). Sammlung `nachtleben-nacht` (40 Einträge, Kennungen `nachtleben-s-…`).
- Dinge: `nachtleben-flasche` (Merkmal `souvenir`), `nachtleben-kraeuter`, `nachtleben-krug`, `nachtleben-deckel`, `nachtleben-bandchen`.
- Zustände: `nachtleben-mut`, `-lokalheld`, `-heiser`, `-ohrwurm`, `-abendrot`, `-getanzt`, `-salz`. Zähler `nachtleben-drink`, `nachtleben-in-NN`.
- Merker: `nachtleben-luke`, `nachtleben-stammgast`, `nachtleben-serviette`, `nachtleben-fund`, `nachtleben-fund-bar`, `nachtleben-zuletzt`. Tagesmerker (`einmal`): `nachtleben-unterwegs`, `-raus`,
  `-dran`, `-eintritt`, `-liste`, `-vip`, `-hinten`, `-gesungen`, `-geblieben`, `-falschbus`, `-gewarnt`.
- Regeln nach `kind:` treffen den Keller als `club`, seine Bereiche als `bar`, `tanzflaeche`, `raum`.

## Ausprobieren (Konsole, Adresse mit `?debug=1&slot=7`)

```js
__welt.stelle({ zeit: '22:30', tag: 'fr' }); __welt.versetze({ ort: 'stadt.bar-01', platz: 'treff' })   // Leuchtschrift, Wirt, Karte
__welt.punkt('nachtleben-theke-01')
__welt.versetze({ ort: 'stadt.bar-04', platz: 'treff' }); __welt.darfDurch('stadt-club')               // Tür: Regeln und Wege
__welt.stelle({ gib: { 'zimmer-hose': 3, 'nachtleben-bandchen': 1 } })                                 // Hose anziehen über die Tasche, dann geht es durch
__welt.versetze({ karte: 'stadt-club', at: [10, 12] }); __welt.punkt('nachtleben-tanzflaeche')
__welt.stelle({ zeit: '22:05' }); __welt.versetze({ ort: 'stadt.mercat-vell' })                        // Parade
__welt.stelle({ zeit: '23:00', flag: { 'nachtleben-luke': true } }); __welt.versetze({ ort: 'stadt.sa-penya' }); __welt.punkt('nachtleben-luke')
__welt.stelle({ tag: 'mi', zeit: '22:30' })                                                            // Touristennacht
```

## Erfunden

Alle Namen der Bars, Wirte, Stammgäste und Getränke, alle Preise und Uhrzeiten; der Keller `stadt-club` mit Grundriss, Notausgang und Luke; die Luke an der Plaça de sa Drassaneta; die
Touristennacht am Mittwoch; die Parade mit Route und Uhrzeit; der Bus mit der Drei im Fenster; das Endspiel in La Prórroga (ohne Jahr, ohne Mannschaften); der Mann mit der Yacht.
Echte Personen sind nur die Rüthers mit ihren Sprüchen und Wahlmöglichkeiten; keine Bilddatei einer echten Person.

## Offen und ungeprüft

- Abnahme am 26.12.2026 auf der fertigen Karte (Firefox): alle elf Bars nachts, vier tags, Parade an allen vier Stationen, Tür, Keller, Notausgang, Luke, Stempelkontrolle, Rauswurf, Preise um 21:40, 22:05
  und 00:05, voll an der Theke, falscher Bus, Morgen an der Rezeption. Die Leuchtschrift hängt bei seitlicher Front (Bars 06, 08, 09) jetzt neben dem Wirt am Haus (`schrift()` in `bild.js`).
- Bildrate nachts im Firefox (412 × 780, zweifach): Hafen, Sa Penya, Tür, Keller im Mittel 8 bis 13 ms Rechenzeit je Bild (60 Bilder je Sekunde), vor El Trasto mit Parade 10 bis 16 ms (etwa 45).
  In der ganzen Stadt, auch tags und ohne Parade, hängt es alle paar Sekunden einmal 150 bis 500 ms; in Node kostet der Minutentakt 20 bis 60 ms, die Bildschicht unter 4 ms. Ursache außerhalb des Pakets, nicht gefunden.

- `test/ibiza-welt/stadt-karte.test.mjs` (Paket `plan`, Zeile 140) verlangt für jede Parzelle den Platzhalternamen („Bar 1“). Sobald ein Paket eine Parzelle benennt, wie der Leitfaden es
  vorsieht, schlägt der Test fehl, weil der Name im Ortsverzeichnis selbst ersetzt wird. Der Test ist nicht angefasst; er muss beim Zusammenführen den Namen des Pakets gelten lassen.
- Nicht angesehen: die Jagd durch den Notausgang, die Gästeliste und die Wege der einzelnen Rüthers an der Tür im Browser (nur im Test), das Handy.
- Der letzte Bus (00:10) und der Nachtbus (02:30) stehen fest im Text; `nachtleben-nacht.test.mjs` vergleicht sie mit dem Fahrplan des Pakets `ausflug` (`plan.js`).
- Auf Zusatzkarten laufen Durchsagen und Programm des Hotels weiter (Rahmen); die Parade steht deshalb auch im Hotel im Tagesprogramm.
- Souvenir-Hüte des Pakets `laeden` zählen über das Merkmal `souvenir` am Kopf; mit dessen echten Dingen ist das nicht geprüft (im Test: Strohhut und Sombrero des Hotelladens).
- Der Zettelverteiler bleibt stehen, solange er zur Gruppe gekommen ist (`nah` mit `kommt`); er holt die Parade danach ein.
- `css/ibiza/nachtleben.css` ist nicht in `index.html` eingetragen (die Datei gehört dem Rahmen, sie enthält nur einen Kommentar).
