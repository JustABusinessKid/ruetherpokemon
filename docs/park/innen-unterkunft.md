# Park, Stufe 8: versteckte Unterkünfte (Innenräume)

Fünf Signature-Unterkünfte, sechs Höhlenkapseln, zwei Reserveräume (Auftrag Kapitel 8, Detailbuch F3 und F4). Jede ist eine eigene Karte mit genau zwei Türen:
dem versteckten Zugang und dem Fluchtweg in den Servicegang. Die Karten sind nicht deckungsgleich mit der Außenkarte und nicht eingenordet; ein Feld ist 1,28 m.

| Datei | Inhalt |
|---|---|
| `tools/park/innen_unterkunft.py` | die 13 Raumpläne, Tabelle `LAGE` (Name, Preis, Lage, Zugang, Gangfeld), `pruefe_lage()` gegen das Raster der JSON |
| `tools/park/moebel_unterkunft.py` | Böden, Wände, Mauerkronen, Türen, Sicherheitstechnik, Raumklasse `Raum` |
| `tools/park/moebel_unterkunft2.py` | Möbel, Wanddeko und Deckenstücke je Welt |
| `js/park/karten/park-u-*.gen.js`, `js/park/orte/park-u-*.gen.js`, `art/park/karte-park-u-*/` | erzeugt, nicht von Hand ändern |
| `test/park/innen-unterkunft.test.mjs` | Tests mit Messwerten |

Bauen: `python tools/park/innen_unterkunft.py` (alle) oder mit Kennung (eine). Danach `node --test test/park/innen-unterkunft.test.mjs`.

## Zugang und Fluchtweg

Lage = `unterkuenfte[].meter` / 1,28, abgerundet. Alle Felder in der Zählung der JSON (Außenkarte und Gänge liegen deckungsgleich übereinander); bei `park-pyramide` und
`park-polarhalle` in Feldern des Gebäudes (Außenfeld minus linke obere Ecke des `rechteck`), Außenfeld in Klammern.

**Regel für den Fluchtweg:** nächstes begehbares Feld in `innen.servicegaenge.raster` zur Lage, das an eine Gangwand grenzt (eine Tür braucht eine Wand; bei Gleichstand das
nördlichere, dann das westlichere). Ein Feld trägt nur eine Tür: Wollen zwei Unterkünfte dasselbe, bekommt es die nähere, die andere das nächste freie. Zugang und Fluchtweg
teilen sich nie ein Feld; liegen beide im Gangnetz, sind es mindestens vier Felder Abstand.

| Karte | Lage | Zugang (`welt.tuer`) | Warum dort | Fluchtweg im Gang (Länge des Stichgangs) |
|---|---|---|---|---|
| `park-u-maschinenkammer` | 145/315 | `park-gaenge` 161/314 | Westwand der Achterbahnwerkstatt, 20 m neben der Lage (eine Feldzeile nördlicher: auf 161/315 steht in `pk-gaenge` ein Möbel der Werkstatt). Eine Wartungstür fällt dort nicht auf; der Auftrag verlangt den Zugang im Servicegang. Die Lage selbst liegt 1,2 m neben der Mittellinie von „Der Sturz der Maschine“ (Station, 2 m hoch): daher das Bullauge auf die Schienen | 156/306 (18 m), neben der Treppe Gießhalle |
| `park-u-dschungelversteck` | 383/117 | `park` 388/117 | Wegfeld am Rand der Baumasse, 6 m neben der Lage; auf dem festen Feld westlich steht die Ruine mit der Leiter. Auch der Tipp auf das gemalte Baumhaus und seine Leiter (384/120) meint diese Tür. Der Dschungel-Schweber läuft 1,2 m neben der Lage in 15 m Höhe: Das Baumhaus hängt in seinen Trägern | 349/160 (70 m), die Treppe im Pylon führt unter die Pyramide. 350/160 läge gleich daneben, gehört aber dem Herz der Pyramide (näher) |
| `park-u-unterwasserkapsel` | 167/210 (im Umriss `hafenbecken`) | `park` 165/226 | Wegfeld an der Nordwand der Schiffskammer, 1,2 m davor, zwischen Kai und Laden: Eine Lagertür gehört dorthin | 155/217 (18 m) |
| `park-u-wasserfall` | 257/141 | `park` 260/127 | Westufer des Bachs am Tempelpfad (im Umriss `tempelpfad`), nördlich liegt Wasser, westlich Fels: Dort steht die Felsentür; der Bach fließt von dort nach Süden an der Lage vorbei | 273/164 (36 m) |
| `park-u-herz-der-pyramide` | 354/145 (im Umriss `pyramide`) | `park-pyramide` 28/14 (357/136) | Südwestecke des Shops „Der Tempelwächter“ (469/168, 26 × 16 m, also Gebäudefelder 27 bis 47 / 3 bis 15): die Ecke, die der Suite am nächsten liegt, 12 m. Dort steht das Regal | 350/160 (20 m), neben der Treppe Pyramide |
| `park-u-untergrundgrotte` | 206/325 | `park` 213/328 | Wegfeld an einer Kulissenwand, 10 m neben der Lage. Die Lage liegt im Gang selbst; beide Türen dort wären kein zweiter Weg. Darum steht der Werkzeugschrank oben, der Fluchtweg führt in den Gang | 206/324 (1 m); 206/325 ist die Mitte des Gangs ohne Wand |
| `park-u-kanalgrotte` | 210/112 | `park-gaenge` 210/144 | Nordwand des Teillagers Hafen, dieselbe Feldspalte wie die Lage: der einzige Servicebereich der Hafenstadt in der Richtung. 41 m Gang | 202/138 (35 m), neben dem Fahrzeuglift Hafenstadt |
| `park-u-wurzelhoehle` | 292/145 | `park` 299/148 | Wegfeld östlich des Kunstbaums, 10 m neben der Lage, westlich steht der Wurzelgang. Näher am Stamm verdeckt die gemalte Krone (`top`) jedes Feld. Auch der Tipp auf die gemalte Öffnung im Stamm (292/146) meint diese Tür | 300/146 (10 m) |
| `park-u-wasserfallgrotte` | 266/147 | `park` 271/150 | Wegfeld in der Ecke der gewachsenen Felswand östlich des Pfads (272/150 ist fest und gehört zu keinem Gebäude der JSON), 7 m neben der Lage: Dort steht der Fels mit dem Spalt. Die Lage selbst liegt am Rand der Toiletten Ahnenpfad (`wc-ds4`, 257 bis 266 / 144 bis 152): Dort gäbe es nur Hauswand und Gehölz, keinen Fels für einen Spalt | 275/163 (23 m) |
| `park-u-grabkammer` | 339/164 (im Umriss `pyramide`) | `park-pyramide` 10/46 (339/168) | dieselbe Feldspalte wie die Lage, 5 m daneben. In `pk-in-dschungel` ist das der Bereich „Wildwasserbahn · Zugang“ im Erdgeschoss; die Tür „Steinwand“ liegt dort direkt über dem Feld (10/45). Die Tempelbar steht auf `park-pyramide-ug` | 342/167 (5 m) |
| `park-u-eishoehle` | 441/337 (im Umriss `polarhalle`) | `park-polarhalle` 81/80 (444/338) | Südostecke der Halle, 4 m neben der Lage; der Entwurf der Halle führt genau dort eine Stelle `luke` für die Eishöhle | 437/357 (26 m), neben der Treppe Sanität |
| `park-u-reserve-1` | 203/160 (erfunden) | `park-gaenge` 208/154 | Ostwand des Gangs südlich des Teillagers Hafen; an der Westwand laufen die Rohre über die Tür | 207/159 (5 m) |
| `park-u-reserve-2` | 373/233 (erfunden) | `park-gaenge` 379/230 | Westwand des Gangs neben dem Dorfplatz | 375/235 (4 m) |

**Was man von der Tür sieht.** Jeder Zugang zeigt sein Versteck, jede Fluchttür im Gang eine grüne Stahltür mit Rettungszeichen. Die Bilder malt `tools/park/verstecke.py` (`art/park/basis/versteck-<name>.webp`), `anschluss.BILD` ordnet sie zu,
`js/park/basis.js` (Schicht `verstecke`) legt sie zur Laufzeit über die Karte: Für eine Tür muss keine Karte neu gebacken werden. Stehendes steht auf dem festen Feld neben der Tür, Luken liegen auf dem Türfeld.
Der Tipp aufs Bild oder aufs Türfeld meint die Tür (Legende `bild: [Name, x, y]`, `tipp: [[x0, y0, x1, y1], …]`).

| Karte | Bild | Karte | Bild |
|---|---|---|---|
| `-maschinenkammer` | Stahltür, Schild „WARTUNG“ | `-kanalgrotte` | Bodenluke, darüber eine Bootslaterne |
| `-unterwasserkapsel` | Kellerklappe, Schild „LAGER“ | `-eishoehle` | Stahlklappe im Eis |
| `-dschungelversteck` | Ruine, darin die Leiter | `-reserve-1`, `-reserve-2` | Bautür mit Absperrband |
| `-wasserfall` | Steinplatte auf Angeln, einen Spalt offen | `-herz-der-pyramide` | Regal, gemalt; dazu die Lichtfuge |
| `-wasserfallgrotte` | Fels mit Spalt | `-grabkammer` | Steinwand, gemalt; dazu die Lichtfuge |
| `-untergrundgrotte` | Werkzeugschrank auf Drehzapfen, Schleifspur im Boden | `-wurzelhoehle` | Wurzelgang |

**Naht zu den anderen Karten** (gebaut, `tools/park/anschluss.py` liest `LAGE`). `park-gaenge` hat 13 Fluchttüren auf den Gangfeldern der letzten Spalte (dort kommt der Fluchtweg an) und vier Zugänge
(161/314, 210/144, 208/154, 379/230). `park` braucht fünf versteckte Zugänge, `park-pyramide` zwei (in `pk-in-dschungel` gebaut: Regal und Steinwand), `park-polarhalle` einen. Solange eine Karte die Tür nicht nennt, führt der
Zugang nach `welt.tuer` zurück; hinein geht es dann nur über einen Punkt mit `versetze`. Dieselben Felder stehen in jeder Karte als Stellen
`zugang [x, y, karte, zx, zy]` und `fluchtweg [x, y, gx, gy]`.

## Die Räume

Türen in Feldern der eigenen Karte. Überall sichtbar: Notruf, Notlicht mit eigenem Akku, Frischluft, Brandmelder; der Fluchtweg trägt Rettungszeichen und Panikstange.

| Karte | Felder | Zugang / Fluchtweg | Bereiche | Der Morgen (`morgen`) |
|---|---|---|---|---|
| `park-u-maschinenkammer` | 19 × 12 | 3/11 / 17/2 | Schlafplatz am Bullauge, Bad mit Kupferwanne, Wartungsschleuse mit Dampfpumpe und Werkbank, Fluchtweg | `leerfahrt-am-bullauge` |
| `park-u-dschungelversteck` | 22 × 14 | 6/13 / 15/8 | Schlafplatz an der Glasfront, Waschkammer, Deck mit Hängematte und Zuber, Leiter, Tür im Pylon | `sonnenaufgang-ueber-der-pyramide` |
| `park-u-unterwasserkapsel` | 20 × 12 | 10/11 / 0/6 | Bett unter der Glasdecke, Kaminecke, Sessel und Steuerrad an der östlichen Glaswand, Bad, Treppe zur Lagertür mit Fässern und Tau, Schott | `boote-ueber-dem-bett` |
| `park-u-wasserfall` | 18 × 14 | 6/13 / 17/6 | Bett auf dem Holzdeck, Steinbadewanne auf Sandsteinplatten an der Wasserwand, Feuerschale mit zwei Sesseln zum Wasser, Waschnische, schmaler Gang im Fels zur Felsentür, Fluchtweg | `bad-an-der-wasserwand` |
| `park-u-herz-der-pyramide` | 24 × 14 | 4/13 / 23/11 | Schlafgemach, Salon an der Glaswand zum Schacht, Bad mit Steinwanne, Geheimgang, Anrichte des Butlers mit Speiseaufzug, Diensttür | `fruehstueck-vom-butler` |
| `park-u-untergrundgrotte` | 13 × 10 | 4/9 / 12/5 | Schlafnische, Ventilwand, Waschnische, Drehtür, Fluchtweg | `zischende-ventile` |
| `park-u-kanalgrotte` | 14 × 10 | 4/9 / 0/6 | Koje, Kai mit Kahn und Bootslaterne, Waschecke, Luke, Schott | `wasser-am-kai` |
| `park-u-wurzelhoehle` | 14 × 11 | 4/10 / 13/6 | Nest, runder Stamm des Kunstbaums mit Wurzelanlauf und Wurzelkranz unter der Decke, Waschecke, Wurzelgang, Fluchtweg | `tau-im-wurzelwerk` |
| `park-u-wasserfallgrotte` | 15 × 14 | 6/13 / 0/6 | Mooslager, Scheibe zum Wasserfall, Waschecke, Felsspalt, Fluchtweg | `wasserfall-vor-der-scheibe` |
| `park-u-grabkammer` | 15 × 14 | 7/13 / 7/2 | Lager auf dem Sockel unter dem Lichtschacht, Grabbeigaben, Waschkammer, Gang hinter der Steinwand, Scheintür | `sonnenstrahl-im-lichtschacht` |
| `park-u-eishoehle` | 15 × 11 | 4/10 / 0/6 | geheiztes Bett unter dem Polarlicht, Messplatz, Waschecke, Luke, Kühlraumtür | `polarlicht-ueber-dem-bett` |
| `park-u-reserve-1` | 11 × 8 | 3/7 / 10/4 | Rohbau mit Anschlüssen (Wasser, Strom, Daten, Luft, Abwasser) | – |
| `park-u-reserve-2` | 12 × 10 | 3/9 / 0/5 | Rohbau mit Anschlüssen (Kälte, Strom, Wasser, Abwasser, Luft) | – |

**Stellen:** `tuer`, `zugang`, `fluchtweg`, `bett` (je Unterkunft ein Doppelbett), `morgen` (Feld und Kennung), `sitz`, `tisch`, `liege`, `aussicht` (schienen, pyramide, hafenbecken an beiden
Glaswänden, wasserwand, wasserfall, schacht, polarlicht), `feuer` (kamin, feuerschale), `personal` (butler), `geraet` (wanne, waschbecken, ofen, zeichentisch, dampfpumpe, werkbank, steuerrad, spind, truhe, anrichte, brotwagen, quelle, funkgeraet,
thermoskanne), `wc`, `regal`, `boot`, `statue`, `dampf`, `notruf`, `notlicht`, `frischluft`, `brandmelder`, `anschluss` (nur Reserveräume).
Orte: `kind` `unterkunft`, Merkmale `park`, `versteckt`, dazu `signature` | `hoehle` | `reserve` und die Welt. Der Preis steht in `LAGE` und in `PARK.unterkuenfte`, nicht auf der Karte.

## Erfunden

- Alle Grundrisse und Größen, alle Einrichtungsstücke, die Auftrag und Detailbuch nicht nennen, und alle elf Morgen.
- Die Felder der Zugänge (begründet oben) und die Lage der beiden Reserveräume.
- Farbe des Leitstreifens am Fluchtweg der Maschinenkammer (Glut).

## Was beim Bauen geprüft wird

`Raum` (moebel_unterkunft.py) bricht ab, wenn das Feld unter dem Notruf verstellt ist oder auf dem Feld vor einer Tür ein Sitz steht; dieselben beiden Punkte prüft der Test an den
gebackenen Karten. Den Boden unter dem Holzsturz, den der Baukasten über jeden Ausgang legt, malt `_textur` neu: Spalt und Wurzelgang haben keinen Türrahmen.

## Abweichungen

- Hinter dem Wasserfall: Auftrag Kapitel 8 nennt eine „Glasfront hinter der Wasserwand“, das Detailbuch F3 die Wasserwand als vierte Wand. Gebaut ist beides: Das Wasser fällt über die
  ganze Wandfläche, direkt davor steht eine rahmenlose Glasfront (Stoßfugen alle zwei Felder, Schiene in der Felsschwelle).
- Die Kanalgrotte liegt nach der JSON unter der Hafenstadt nahe dem Hafenhotel, der nächste Servicebereich 41 m südlich; der Gang dazwischen ist nicht gebaut.
- Die Maschinenkammer heißt im Auftrag „unter der Gießhalle“, im Detailbuch „unter der Station des Dive Coasters“: Beides ist derselbe Bau (`giesshalle`).

## Fehlt

- Türen der Nachbarkarten (siehe Naht). Bis `park`, `park-gaenge`, `park-pyramide` und `park-polarhalle` im selben Stand liegen, schlägt in
  `test/ibiza-welt/zusatzkarten.test.mjs` Test 1 an: „park-u-maschinenkammer: welt.tuer zeigt auf kein begehbares Feld“; danach käme „Tür e führt nach park-gaenge, die Karte
  gibt es nicht“. Mit Ersatzkarten aus dem Raster der JSON halten alle Prüfungen dieses Tests für alle 13 Karten und 76 Orte, ebenso mit den
  echten Karten aus `pk-karte`, `pk-gaenge`, `pk-in-dschungel` und `pk-in-polar` (Stand 28.12.2026).
- `test/ibiza-welt/langlauf.test.mjs` besteht auf diesem Stand (4 von 4; Urlaub 11: 31 Aktivitäten, 20 verschiedene; Urlaub 13: 27 und 21; verlangt sind 24 und 20), aber nur, weil
  der Weg des Bots jetzt anders fällt: Auf dem Stand davor (`d90c9d07`) schlug Urlaub 11 mit 23 an, ohne diese Karten sind es 30 und 23 sowie 31 und 22. Ursache bleibt: Der Bot
  (`bot.mjs`, `ABSTECHER`) zieht jede vierte Runde einen Ort aus allen Zusatzkarten, also auch aus den 76 Orten hier, obwohl der Park auf Ibiza nicht vorkommt. Jedes Paket mit
  Parkkarten verschiebt die Zahlen (dasselbe steht in `innen-betrieb.md` und `innen-polarhotel.md`). `bot.mjs` gehört dem Rahmen und ist unverändert. Die Art `zimmer`, die der Bot
  auslässt, passt nicht: Auf Plätzen in fremden Zimmern lässt `welt.js` niemanden sitzen, und die Bereiche (Bad, Deck, Salon) verlören ihre Art.
- Bewegung und Tageszeit: Wasserwand, Boote, Polarlicht, Dampf und Feuer sind Standbilder. Das Grün und Gold der Wasserwand ist fest eingebacken, nicht erst abends. Beides gehört
  in Bildschichten eines Pakets.
- Klang, Gäste, Butler, Preise, Buchung und Schlafen als Tätigkeit: Dafür stehen nur die Stellen bereit.
