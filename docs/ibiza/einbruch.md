# Ibiza-Welt, Paket „einbruch“ (Punkt 30): Gästezimmer ausräumen, Taschendiebstahl

Jedes offene Gästezimmer der acht Flügel hat Bewohner aus der Welt. Liegt der Bewohner am Pool, ist sein Zimmer leer, und man weiß, wie lange noch.
Hinein geht es auf acht Wegen, drinnen liegt Diebesgut, im Safe mehr, und irgendwann piept eine Karte an der Tür. Dazu Taschendiebstahl an jeder Figur.
Kein eigener Bildschirm: alles sind Gespräche an Stellen, Wahl mit Würfel und die Uhr. Stand: 26.12.2026.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/einbruch/index.js` | setzt die Teile zusammen, Haken `minute`, `tag`, `ort` |
| `stand.js` | eigener Teil im Spielstand (`clean`, `P`), Uhr über Tage (`jetzt`), Zimmerstand `R(k, nr)`, Wissen (`kennt`, `lerne`) |
| `bewohner.js` | `BELEGUNG` (70 Zimmer → Figur), Arten und Namen mit Sachen, Safe-Zahl, Texten; `zahlen(nr)`; Tagesablauf lesen (`daheim`, `wechsel`, `lage`); drei neue Figuren |
| `zimmer.js` | Türschloss (acht Wege), Stellen im Zimmer, Safe, Unterschieben, Rückkehr, Verstecke, Abwarten, Hinausschleichen, Geländer, Putzwagen (Putzplan, Lesegerät, Zeitung) |
| `finger.js` | Taschendiebstahl im Gespräch und aus der Nähe, Geschick je Rüther, Beute nach Art der Figur, zurückgeben, zustecken, alle 36 Dinge |
| `folgen.js` | Verlust bemerkt, Klage des Bewohners, Türkontrolle im Flügel (Ereignis, Hausdame, zweiter Wagen, Zustand, Taschenkontrolle), Rezeption, Zettel, Schloss-Protokoll, „Man hört“, Sammlung |
| `art/ibiza-welt/einbruch/bilder.py` | acht PNG (nur Dinge): `python -B art/ibiza-welt/einbruch/bilder.py` |
| `test/ibiza-welt/einbruch-zimmer.test.mjs`, `einbruch-finger.test.mjs`, `einbruch-hilfe.mjs` | 17 Tests durch die Laufzeit, dazu der Stub-Test |

## Wer wo wohnt (feste Regel, als Tabelle in `bewohner.js`)

1. Die acht Balkonbewohner des Pakets `fahrt` bleiben in ihren Zimmern. 2. Krämers haben die Suite 2104, die Junggesellen die Suite 5116, die Engländer 3112 und 6111, die vier
Schlafwandler ein Zimmer in ihrem Haus. 3. Gäste des Pakets `gaeste`, deren Tag an einer Flurtür beginnt, bekommen der Reihe nach die freien Zimmer dieses Flügels. 4. Den Rest
füllen Gäste mit Namen aus anderen Paketen (Stefan 2116, Moshe 3115, Dave 3116, Barry 4113, Frau Petersen, Herr Brinkmann, Okafors, Tomás, Dr. Seidel, Opa Hein, Solveig, Herr Wuttke).
5. Drei Zimmer haben neue Bewohner: 3104 Herr Dombrowski, 7116 Frau von Hagen, 9114 Brüder Koslowski. Frei bleiben 3102 (das eigene) und 5102 (Suite des Hotelinspektors, Paket `rollen`).
Die 56 Zimmer mit dem Merkmal `zu` („wird renoviert“) haben auf der Karte keine Tür, die aufgeht, und keine Stellen: Dort wohnt niemand.

Auf dem Zimmer ist, wer laut Tagesablauf `weg` ist (nicht in der Welt), an seiner Flurtür steht oder auf dem eigenen Balkon sitzt. Beim Feueralarm ist jedes Zimmer leer.
Erfahren kann man es am Putzplan (Putzwagen vorn in jedem Flur: alle Zimmer des Flügels mit Zeiten), am Handtuch (Gespräch mit dem Bewohner), am Belegungsplan der Rezeption (zwölf Zimmer
auf einmal) und beim Zuhören (die drei neuen Bewohner nennen ihre Nummer).

## Ablauf

- **Hinein** (Stelle „Türschloss“ auf der Zimmertür des Pakets `zimmer`; das Blatt fragt, welche gemeint ist. Es gibt sie nur an Türen, deren Bewohner man kennt; beim Feueralarm, mit
  Generalschlüssel oder Etagenkarte an jeder. Wer mit einem Trick auffällt, kommt an dieser Tür heute mit keiner Geschichte mehr durch): geklonte Karte (Bewohner ansprechen, „Zimmerkarte neben ihm leihen“,
  am Putzwagen oder am Tresen klonen, zurücklegen; nach 45 Minuten wird sie vermisst und das Schloss neu eingestellt) · Etagenkarte aus der Tasche der Putzkolonne (gilt heute im ganzen Flügel) ·
  Generalschlüssel aus `entdecken` (das Schloss schreibt mit) · Feueralarm (`weltlauf-feueralarm`: Türen offen) · „Zimmerservice!“ (Kochjacke `rolle-koch`, Kittel, Teller helfen) · als Putzkolonne
  (7:45 bis 13 Uhr und 18:30 bis 19:40; Kittel zählt) · „Meine Karte geht nicht“ (jemand vom Haus muss im Flur sein) · über den Balkon (Klettern des Pakets `fahrt`: Wer auf einem fremden
  Balkon steht, ist drin; eigene Stelle `einbruch-balkon-<nr>` am Geländer).
  Ist der Bewohner da: Mit Karte gibt es Geschrei, beim Trick öffnet er selbst (der Zimmerservice sieht dabei alle vier Zahlen), auf dem Balkon steht man im Versteck.
- **Drin** (Stellen an `@einbruch-raum`: Bett und Nachttisch, Schrank und Safe, Sideboard und Minibar, Bad, dazu der Balkon): Jede Stelle zeigt eine Zahl (Geburtstag im Pass, Datum hinter dem Foto,
  Rückennummer mit Jahr, Weckzeit am Spiegel). Der Safe will die, die zum Bewohner passt (Text am Safe); zur Wahl stehen nur gesehene Zahlen und „0000“. Drei Versuche, dann piept er, und in
  fünf Minuten steht jemand da. Zwei Stücke je Zimmer, der Föhn im Bad, die Minibar, und ein Stück, das man besser liegen lässt (Pass, Tabletten, Brille, Kuscheltier, Diensthandy): Es fehlt sofort.
  Hinlegen geht auch: Diebesgut unters Kopfkissen. Micha liest die Tasten, Ramona schätzt den Wert, Hildegard macht das Bett, Viktor legt sich hin, Christian rechnet die Minibar um.
- **Sie kommen zurück** nach ihrem Plan, bei Regen nach vier bis sieben Minuten, an manchen Tagen nach acht bis siebzehn (etwas vergessen, dann gehen sie nach vier Minuten wieder), nach dem
  Safe-Alarm in fünf. Drei Minuten vorher: „Stimmen im Flur“. Verstecke mit Risiko: Schrank 30 %, unterm Bett 12 % (mit Viktor 60 %), Balkon 30 % bei Tag und Sonne, sonst 8 %, Dusche 15 %
  (16 bis 20 Uhr 50 %). Im Versteck: abwarten (zehn Minuten, 40 % des Risikos noch einmal), hinausschleichen (40 %, nachts 70 %, Viktor −20, Micha +10), vom Balkon übers Geländer.
  Ohne Versteck oder gefunden: `tat` mit Zeuge (25), Geschrei, `jagd`, hinaus auf den Flur. Verhör und Strafe macht `fahndung`.
- **Danach:** Was fehlt, wird ein Fall (`P.faelle`). Bemerkt wird er, wenn das Zimmer wieder bewohnt ist (Heikles sofort). Dann: Ereignis `einbruch-alarm-<flügel>` für den Rest des Tages und
  am Folgetag (bei Safe, Heiklem oder Generalschlüssel zwei Folgetage), die Hausdame geht von Tür zu Tür, ein zweiter Putzwagen steht im Flur, Zustand „Türkontrolle im Flügel“ (das Personal
  sieht 1,3-mal so weit, Tricks −20), Siegel an den Türen (auffallen kostet mehr), geklonte Karten des Flügels sind tot, wer Diebesgut dieses Pakets trägt, wird von der Hausdame gefragt.
  Der Bewohner ruft es einem zu und erzählt es („Was ist denn passiert?“): zurückgeben (30 % vom Hehlerpreis, Ruf +3, Fahndung −6), auf die Engländer schieben oder Mitgefühl. An der Rezeption hängt
  ein Zettel. Am Morgen nach dem Generalschlüssel: Fahndung +20, Ruf −3.
- **Taschendiebstahl:** nur hinter dem Rücken, nach dem Blick des Rahmens (`figuren.js` `imBlick`): Wer schläft, sieht nichts, wer geht, sieht nach vorn, wer von einem anderen der Gruppe im
  Gespräch gehalten wird, sieht nur den. Im Gespräch steht „In die Tasche greifen: sieht nicht her, …“ deshalb nur bei Schlafenden; sieht die Figur her, erklärt dieselbe Zeile, wie es geht, und
  nichts passiert. Aus der Nähe: „Zeitung von gestern“ (Putzwagen oder Micha) in der Tasche benutzen, dann ist der Nächste im Umkreis von 2,5 Feldern dran, auf jeder Karte, auch Figuren ohne
  Merkmal und ohne Gespräch; sieht er her, passiert nichts. Aussicht: Micha 74, Ramona 62, Christian 52, Hildegard 50, Viktor 26 Prozent, dazu +18 (sieht nicht her), +8 beschäftigt, +6 Zeitung,
  −25 betrunken, −30 heute schon ertappt, −8 wenn Viktor danebensteht, +8 ehrlicher Finder. Bemerkt: „Haltet den Dieb!“, Zeuge, Jagd, Ruf −3. Unbemerkt gezogen, aber jemand vom Haus sieht zu:
  ebenfalls Jagd. Beute nach Art: Putzkolonne Etagenkarte, Security Funkgerät oder Pfeife, Kellner Trinkgeld, Engländer Wettschein oder Dosenbier, Rentner Bonbons oder Lesebrille, Bewohner
  manchmal die Zimmerkarte, sonst Portemonnaie, Handy, Bonbons. Rüthers, Krämers, Stefan und Moshe: nur ein Spruch. Kinder: nie.
  „Die Zimmerkarte neben ihm leihen“ geht auch, wenn der Bewohner hersieht, aber beschäftigt ist (liegt, liest, isst, zählt); misslingt es, legt er nur die Hand darauf (Ruf −1, heute nicht mehr).
  Zurückgeben beim Bestohlenen (Finderlohn, Ruf, er merkt sich den ehrlichen Finder), zustecken (Fahndung −8, falsche Spur).
  Alle diese Zeilen stehen erst da, wenn die Gruppe damit angefangen hat: Merker `einbruch-los`, gesetzt beim Putzplan, bei der Zeitung, bei Michas Rat und beim ersten Einstieg.
  Vorher ändert das Paket kein Gespräch, und auch die Stelle „Türschloss“ gibt es erst danach.
- **Abgehängt im eigenen Zimmer:** Eine Jagd, die dieses Paket ausgelöst hat (Griff, Einbruch, Taschenkontrolle), endet, sobald die Gruppe ihr eigenes Zimmer betritt („Tür zu, Kette vor“).

## Kennungen für andere Pakete

- **Merkmal für Taschen:** Eine Figur mit einem dieser Merkmale bekommt die Wahl im Gespräch: `gast`, `englaender`, `kraemer`, `familie`, `stefan`, `verkaeufer`, `personal`, `security`, `polizei`, `buchmacher`,
  `kuenstler`, `tourist`, `einheimisch`, `haendler`, `stadt`, `kreuzfahrer`, `gauner`, `passant`, `taschen` (das allgemeine: „hat Taschen“). Statisten ohne Gespräch (Publikum, Badegäste) bleiben ohne: Sie rufen weiter nur etwas herüber. Besondere Beute: `tourist`, `stadt`, `kreuzfahrer` (Stadtplan), `haendler`,
  `verkaeufer`, `buchmacher` (Wechselgeld), `polizei`, `security` (Funkgerät, Pfeife). Aus der Nähe geht es bei jeder Figur, auf jeder Karte.
- Dinge (alle `diebesgut` mit `hehler` und `markt-g-<gruppe>`): `einbruch-foehn`, `-wecker`, `-fernglas`, `-trikot`, `-teebeutel`, `-wolle`, `-raetselheft`, `-yogamatte`, `-pokal`, `-schwimmfluegel`, `-selfiestab`,
  `-krimi`, `-laptop`, `-parfuem`, `-schlafmaske`, `-pflanze`, `-film`, `-kette`, `-uhr`, `-pass`, `-tabletten`, `-kuscheltier`, `-brille`, `-diensthandy`, `-boerse`, `-handy`, `-funk`, `-pfeife`, `-wettschein`,
  `-stadtplan`, `-bonbons`, `-fremdkarte`, `-etagenkarte`. Kein Diebesgut: `einbruch-klon`, `-zeitung`, `-kugelschreiber`.
- Merker `einbruch-raum` (das Zimmer des laufenden Besuchs), `einbruch-los` (die Gruppe hat angefangen), Zustände `einbruch-drin`, `einbruch-kontrolle`, Ereignisse `einbruch-alarm-2000` … `-9000` (`tage: []`, nur über `loese`), Figuren `einbruch-dombrowski`,
  `-hagen`, `-koslowski`, `einbruch-hausdame-<flügel>` (Merkmal `einbruch-hausdame`), Sammlung `einbruch-finger` (18 Einträge), Wache `einbruch-kontrolle`.
- Zähler `einbruch-drin`, `-klau`, `-safe`, `-versteckt`, `-ertappt`, `-griff`, `-unter`, `-zurueck`, `-geklont`. Gedächtnis an der Figur des Bewohners: `einbrecher`, `bestohlen`, `bett`, `ehrlich`; am Bestohlenen: `dieb`, `griff`.
- `bewohner(nr)`, `zimmerVon(figur)`, `daheim(B, k)`, `wechsel(B, k)` aus `bewohner.js` für alle, die wissen wollen, wer wo wohnt (Dach, Wetten).
- Benutzt: `einlass` (Baustein von `gegner`) an jedem der 70 Zimmer einzeln, nicht an `kind:zimmer`, `FLUEGEL` und `aussicht` aus `fahrt/klettern.js` (nur gelesen, mit Rückfall, falls es sie nicht mehr gibt), `entdecken-f-generalschluessel`,
  `weltlauf-feueralarm`, `fahndung-falsche-spur`, `rolle-koch`, `kittel`, `gastro-teller`, `markt-verkauft` (Zähler), `garten-palace` (Michas Kiste).

## Ausprobieren

```js
__welt.stelle({ zeit: '10:30', tag: 'di' }); __welt.versetze({ karte: 'wing-3000', at: [8, 14] })   // vor 3104; Putzwagen bei 3, 14
__welt.punkt('einbruch-wagen-3000')                          // Putzplan, Lesegerät, Zeitung
__welt.stelle({ gib: { 'einbruch-klon': 1 } }); __welt.stand.pakete.einbruch.klon[3104] = __welt.lage.tag + 2; __welt.punkt('einbruch-schloss-3000#3')
__welt.punkt('einbruch-z-schrank')                           // auch -bett, -bord, -bad, einbruch-balkon-3104
__welt.stand.pakete.einbruch.drin.zurueck = __welt.lage.tag * 1440 + Math.floor(__welt.lage.min) + 4   // gleich kommen sie
__welt.sprich('einbruch-dombrowski')                         // leihen, greifen, Handtuch
__welt.stelle({ gib: { 'einbruch-zeitung': 1 } })           // in der Tasche benutzen: der Nächste
__welt.tun({ wirkung: { loese: { 'einbruch-alarm-3000': 600 } } })   // Türkontrolle sofort
```

## Rücksicht auf die Tests der anderen (beim Bauen aufgefallen)

- `gegner-zwei` zählt die `einlass`-Regeln an `kind:zimmer`: Die eigene Regel hängt deshalb an jedem Zimmer einzeln.
- `zimmer-welt` verlangt, dass fremde Türen zu bleiben: Betreten zählt nur vom Balkon aus (Zeilen 24 und 25 der Flügelkarte).
- `liegen-ruf` vergleicht die Optionen des Kellners wörtlich: Die eigenen Optionen stehen erst mit dem Merker `einbruch-los` da.
- `zusammen` verlangt eindeutige Namen: Jede Hausdame heißt anders.
- `langlauf`: Ereignisse, die nur über `loese` entstehen, tragen `tage: []`; der Bot kann nicht schlafen, solange er gejagt wird, deshalb endet eine eigene Jagd im eigenen Zimmer.
  Mit der Wahl „In die Tasche greifen“ in jedem Gespräch machte der Bot ein Viertel weniger Aktivitäten (29 statt 39, Grenze 30): Er griff ständig zu und saß dann im Verhör. Jetzt geht es nur hinter
  dem Rücken, das Türschloss gibt es nur an bekannten Türen, und ein misslungener Trick verbrennt die Tür für den Tag. Messwerte stehen unter „Offen“.
- `bedienung`: Die Erklärung eines Zustands bleibt unter 190 Zeichen.

## Geänderte gemeinsame Dateien

- `js/ibiza/index.js`: eine Importzeile und eine Zeile, die das Paket vor `ankunft` in `PAKETE` einhängt. Kein Notausgang-Block.
- Nicht angefasst, fehlt deshalb noch: `NAMEN` in `test/ibiza-welt/rahmen.test.mjs` (der erste Test dort schlägt mit jedem neuen Paket fehl), der CSS-Link in `index.html` (die Datei
  `css/ibiza/einbruch.css` ist leer bis auf einen Kommentar), `sw.js`.

## Erfunden

Herr Dombrowski mit Kegelclub „Gut Holz“, Frau von Hagen, die Brüder Koslowski; die acht Hausdamen (Señora Roig, Marí, Tur, Ribas, Torres, Cardona, Planells, Bonet); alle Zimmerinhalte, Safe-Zahlen, Preise, Wahrscheinlichkeiten und Texte; die Zuordnung der Gäste zu
Zimmernummern (auch für Krämers, Stefan und Moshe); Putzplan, Lesegerät am Putzwagen, Etagenkarte, Schloss-Protokoll, Siegel der Hausdame. Echt sind Flügel, Zimmernummern und Grundrisse der Karte.

## Abnahme auf dem zusammengeführten Stand (26.12.2026)

- **Stadt:** Die Figuren der Stadt tragen eigene Merkmale (`stadt-tourist`, `stadt-einheimisch`, `stadt-kuenstler`, `stadt-gauner`, `stadt-zuschauer`, `stadt-haendler`, `lokale-kellner`, `-koch`,
  `-schlepper`, `-gast`, `hafen-crew`, `-yachtleute`, `-gast`, `-fischer`, `-terminal`, `-rundfahrt`, `-kreuzfahrer`, `-angler`, `-gangway`, `hafenpolizei`, `wetten`), keines aus der alten Liste. Sie stehen jetzt
  in `TAGS` (`finger.js`); die Beute nach Art kennt sie (Trinkgeld, Stadtplan, Wechselgeld, Funkgerät). Ohne Merkmal bleiben die Figuren von `altstadt` und `ausflug`: dort nur mit der Zeitung.
- **Kinder in der Stadt** erkennt der Griff auch am Namen (Bäckerjunge, Kinderwagen, der Junge mit der Sonnenbrille), nicht nur an der Kennung.
- **Balkon:** In 3104, 3112, 3116 und ihren Gegenstücken steht das Bett quer vor der Balkontür (Karte: zwei Zeilen Möbel), zu Fuß kommt man weder hinein noch hinaus („Da komm ich nicht hin.“).
  Die Stelle am Geländer hat deshalb „Durch die Balkontür ins Zimmer“, die Stelle am Bett „Auf den Balkon hinaus“ (nur Südzimmer).
- **Gefundene Zimmerkarte** (Paket `tauchen` gibt `einbruch-fremdkarte` ohne Zimmer), Korrektur 26.12.: Sie gehört zu einem bestimmten Zimmer. `fremdkarte(k)` (`zimmer.js`) legt es fest, sobald man sie zum ersten Mal ansieht (in der Tasche benutzen) oder benutzt (Putzwagen, Tresen): ein Zimmer aus `ZIMMER` je Urlaubstag, `p.karte = { nr, bis: jetzt + 45, fig: Bewohner }`.
  Von da an gilt alles wie für eine geliehene: klonen, beim Bewohner zurücklegen, an der Rezeption abgeben, nach 45 Minuten vermisst. Solange sie ungesehen in der Tasche liegt, kann man weiter eine frische leihen (Stapel 1: Die geliehene tritt an ihre Stelle). `leihkarte` gibt es nicht mehr.
- **Wechselgeld** tragen `buchmacher` (Barry) und `wetten` (Tomeu, Pep); Test in `einbruch-finger`.
- **Die zwei kleinen Figuren in 3104** (Felder 7/20, 7/21) sind Statisten der Kulisse: `js/quest/ibiza-leute.gen.js`, Karte `wing-3000`, Ort `wing-3000.zimmer-3104` (auch 3101, 3105, 3106, 3108, 3110, 3111, 3112, 3116; erzeugt von `tools/ibiza/leute.py`). Sie stehen dort unabhängig vom Tagesablauf des Bewohners, das Türschloss fragt `daheim`. Nicht behoben.
- Im Firefox gesehen: Balkon 3104 mit Stelle, über das Geländer hinunter, Türschloss, Einstieg mit Klon, Schrank. Nicht mehr gesehen: die beiden neuen Wahlen am Balkon, Jagd, Griff in der Stadt, Taschenkontrolle.

## Offen und ungeprüft

- Erledigt: `langlauf.test.mjs` schlug auf diesem Branch fehl („Urlaub 13“ mit 22 Aktivitäten, verlangt 30; ohne dieses Paket 36). Am Paket lag es nicht. Der Bot zog seine Ziele aus allen Orten
  gleich oft, auch aus den vielen neuen ohne Aktivität; mit jedem neuen Ort erlebte er im Hotel weniger (behoben in `test/ibiza-welt/bot.mjs`, 9d223a3f: Resort wie zuvor, jede vierte Runde ein Abstecher).
  Nach dem Zusammenführen neu gemessen (Korrekturrunde 26.12.2026): Der Langlauf besteht, 33 und 32 Aktivitäten, einmal gezählt, 24 und 23 verschiedene; verlangt sind 30 und 20.
- **`rahmen.test.mjs`, erster Test, schlägt fehl**, bis `NAMEN` dort, der CSS-Link in `index.html` und `sw.js` das Paket kennen (alle drei hier nicht angefasst). Die übrigen vier Tests der Datei bestehen.
- Die ganze Weltsuite lief hier nicht durch: 45 der rund 135 Dateien einzeln, davon einige vor den letzten Änderungen. Drei „Leistung“-Tests verfehlten unter Last ihre Grenze: `figuren` (8,3 ms statt 2) und `gaeste-plan` (8,0 ms statt 2; im zweiten Lauf bestanden)
  auch auf dem Stand ohne dieses Paket (3,6 und 8,4 ms), `weltlauf-alles` (4,3 ms statt 3) ohne Vergleichslauf. Ob das Paket je Bild etwas kostet, ist damit nicht gemessen.
- Im Firefox gesehen: Flur, Putzwagen, Türschloss, Zimmer mit allen Stellen, Safe, Schritte, Versteck, Türkontrolle mit Hausdame und zweitem Wagen, Zettel, Tasche, Album, „Heute“, Gespräch am Pool. Nicht gesehen:
  Balkon, Jagd nach dem Ertapptwerden, Griff mit der Zeitung, Taschenkontrolle.
- Der Griff hinter dem Rücken einer Figur, die geht oder von einem zweiten Trupp im Gespräch gehalten wird, ist im Test nur mit gestelltem Blick geprüft (`k.nahe` liefert niemanden); durch die Laufzeit
  geprüft sind Schlafende (Gespräch und Zeitung) und Wache (Zeitung: nichts passiert).
- Die Taschenkontrolle der Hausdame ist als Wache gebaut; im Test ist ihre Bedingung und ihr Gespräch geprüft, nicht das Erwischen durch die Laufzeit.
- `entdecken/fund.js` beschreibt die Leute hinter den Zimmertüren (Fundsachen) nach eigener Regel ohne Namen. Die Beschreibungen passen nicht zu den Bewohnern dieses Pakets.
- Auf der Karte `stadt` nicht ausprobiert (sie entsteht gleichzeitig): Die Wahl hängt an den Merkmalen, der Griff aus der Nähe an keiner Karte. Welche Merkmale die Stadtfiguren tragen, ist unbekannt;
  `taschen` genügt.
- Wohnt die Gruppe als Hotelinspektor in 5102, bleibt 3102 unbewohnt und unbetretbar wie bisher.
- Geräusche hat niemand gehört. Die Beträge (Safe 150 bis 500 Sats, Hehlerpreise) sind nicht gegen die Obergrenze des Pakets `markt` gemessen.
