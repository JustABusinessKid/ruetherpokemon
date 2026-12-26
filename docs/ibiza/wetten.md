# Ibiza-Welt, Paket „wetten“: wetten und schieben (Punkt 39)

Tomeu nimmt Wetten auf alles an, was die Welt wirklich ausspielt. Jeden Ausgang kann man in der Welt verschieben, und das hat Folgen. Kein neues Minispiel, nichts
online: Alles steht im eigenen Teil des Spielstands (`s.pakete.wetten`). Das Büro ist die Zusatzkarte `hinterzimmer` (erfunden) hinter dem Xtra Time; gäbe es die Karte
nicht, säße Tomeu auf der Terrasse davor (`RAUM` in stand.js).

**Einhängen muss der Hauptagent:** Das Paket steht noch nicht in `PAKETE` (`js/ibiza/index.js`), nicht in `NAMEN` (`test/ibiza-welt/rahmen.test.mjs`), `css/ibiza/wetten.css`
nicht in `index.html`, und `sw.js` kennt es nicht. Bis dahin hängt `test/ibiza-welt/wetten-hilfe.mjs` es für die eigenen Tests selbst ein. Mit dem Paket in `PAKETE`
(vor `ankunft`) liefen `kette`, `pruefung`, `probe`, `figuren` und die Tests von `gaeste` durch.

| Datei | Inhalt |
|---|---|
| `js/ibiza/wetten/stand.js` | Spielstand (`clean`), Kennungen, Messungen (`mess`, `merke`), Schiebungen (`schub`), `melde` (die Meldung vom Wettschein steht vorn) |
| `welt.js` | die zwölf Wetten (`WETTEN`), Tagesprogramm, Annahme, Quote, Limit; Wasserball, Wettschlafen und Patzer als eigene Rechnung; `beobachte` misst jede Urlaubsminute |
| `schieben.js` | Schiebungen (Punkte, Optionen an fremden Figuren), Wissen, Mannschaften, Stammgäste, Tafeln am Ort, die beiden eigenen Ereignisse |
| `buero.js` | Tomeu, setzen, abrechnen, Kasse, Kredit, Pep (Schulden und Besuch), Auffliegen, Wettschein, „Man hört“ |
| `raum.js` | das Hinterzimmer: die beiden Türen hinein, Kasse, Fernseher, Licht und Klang |
| `index.js` | Zusammenbau, Sammlung, Haken `tag`, `minute`, `tat` |
| `tools/wetten/raeume.py` | Raumplan fürs Hinterzimmer (`python tools/ibiza/zusatz.py raum tools/wetten/raeume.py hinterzimmer`) |
| `js/quest/karten/hinterzimmer.gen.js`, `js/ibiza/orte/hinterzimmer.gen.js`, `art/ibiza/in-hinterzimmer/` | erzeugt, nicht von Hand ändern |
| `art/ibiza-welt/wetten/bilder.py` | zeichnet `schein.png` und `tafel.png` (`python -B art/ibiza-welt/wetten/bilder.py`) |
| `test/ibiza-welt/wetten-welt.test.mjs`, `wetten-buero.test.mjs` | Tests, Bauhilfe `wetten-hilfe.mjs` (hängt das Paket ein, falls die Paketliste es noch nicht tut) |

## Die zwölf Wetten

| Kennung | Worauf | Wo zusehen | Annahme bis | Entscheidung | Der Ausgang kommt aus |
|---|---|---|---|---|---|
| `tennis`, `volley`, `cup` | Sieger | Sandplatz, Strandfeld, Fußballplatz | fünf Minuten nach Beginn | Abpfiff | `partien(tag)` und `simVon` in gaeste/sport.js; bei Regen während der Partie Einsatz zurück, bei Unentschieden auch |
| `wasserball` | Orcas oder Bojen | ovaler Pool, Di Do Sa So 16:00 | 16:05 | 16:40 | Ereignis `wetten-wasserball`, Tore = Augenblicke `wetten-wb-tor`; `wasserball(k, tag, min)` |
| `tuecher` | mehr als 24 Handtücher | Pool Palace | 07:10 | 07:30 | gezählt über `k.besetzt` plus eigene Reservierungen (`liegen(k)`) |
| `reihe` | wer die erste Reihe hat (Engländer, Krämers, Rüthers, sonst wer) | Pool Palace | 07:40 | 08:00 | wie oben, nur Reihe 1 |
| `schlange` | mehr als 14 Leute | vor dem La Sal | 06:40 | 07:00 (gezählt 06:59) | `k.zaehle('la-sal-terrasse')`, die Gruppe zählt mit, wenn sie ansteht |
| `regen` | Regen bis 15 Uhr | überall | 13:00 | 15:00 | gesehenes Wetter (`k.l.wetter.regen`) |
| `bier` | ein Engländer mit Bier vor zwölf | Pool, Bars | 11:00 | 12:00 | Dose aus der eigenen Tasche, `chaos-freibier`, `chaos-zapfhahn` |
| `strom` | Stromausfall heute | überall | 18:00 | 22:30 | `ereignisZeiten('weltlauf-stromausfall')`, auch selbst ausgelöst |
| `show` | welche der fünf Nummern patzt | Theater | 20:00 | 21:20 | `patzer(k, tag)`, vor Ort angesagt, wenn die Nummer läuft |
| `schlafen` | wer zuletzt aufwacht | Liegewiese an der Kinderwelt, Mo Mi Fr So 15:10 | 15:15 | 16:40 | Ereignis `wetten-wettschlafen`, `schlaf(k, tag)`; ein Verwandter, der nicht mitreist, schläft im Zimmer mit |

Die Tafel zeigt je Urlaubstag sieben davon (`programm(tag)`), ab 18 Uhr dazu die Frühwetten von morgen. Handtücher, Reihe und Schlange zählt `beobachte` in der
Minute der Entscheidung (bis 45 bzw. 5 Minuten danach); war die Welt da nicht offen, gibt es den Einsatz zurück.

**Quote** (`quote`): 0,9 geteilt durch die Wahrscheinlichkeit aus der Lage (`W.p`), verschoben durch das Geld der anderen (wächst bis zum Annahmeschluss, je Tag und
Seite gewürfelt) und das eigene. Ab dem dritten Sieg zehn Prozent weniger, je weiterem Sieg noch einmal zehn, höchstens dreißig (jede Niederlage und jeder Morgen zählen einen halben Sieg ab). **Limit**: 300 Sats plus ein Zehntel des Umsatzes, höchstens 2000, zwei
Scheine je Wette, acht offene.

## Das Hinterzimmer

18 × 12 Felder, drei Orte: `hinterzimmer`, `hinterzimmer.tafel` (Tomeus Tisch: `personal` mit `buchmacher`, `geraet` mit `flipchart` = die Tafel, `safe`, `kasse`),
`hinterzimmer.stammtisch` (Sessel vor dem Fernseher, zwei Tische, Bank, `bildschirm`, `tuer`). Der einzige Ausgang ist der Hinterausgang: Er führt in die Mauernische
hinter dem Xtra Time (`welt.tuer`, Feld 76/80 der Außenkarte), auf demselben Weg gehen Tomeu, Pep und der Stammtisch zu Fuß hinein und hinaus. Die Gruppe kommt
hinein über `wetten-hintertuer` (Nische) oder `wetten-privat` (im Xtra Time am Podest mit dem Wandtresen, Feld 2/12), beide erst mit `kennt`; dieselbe Bedingung steht als `zugang` am Ort `hinterzimmer`, weil die Reise („Hin“, Spur zum Ziel) sonst durch die Tür führte (Barry sagt es, „Man hört“ nennt das
Gerücht ab zehn Uhr). Drinnen: `wetten-tafel`, `wetten-kasse` (auszahlen, tilgen, das zweite Heft), `wetten-fernseher` (Stand aller Wetten des Tages).

## Schieben und wissen

| Was | Wo | Wirkt auf |
|---|---|---|
| drei Dosenbier vor dem Spiel | im Gespräch mit Herbert, Silke, Nigel, Uschi, den Cup-Mannschaften, den Volleyballern, den Wasserballern | wer sie bekommt, verliert (`dreheSport`, Notausgang `eingriff` in gaeste/sport.js) |
| Ball anstechen | `wetten-wb-netz` am ovalen Pool, 13 bis 16 Uhr, mit dem Wettschein in der Tasche | Bojen gewinnen |
| Wecker verstellen | `wetten-wecker` an der Tür, hinter der die Engländer laut Paket `einbruch` wohnen (`zimmerVon('gaeste-englaender')`, Flügel 3000, Tür 3112; der Text richtet sich nach `daheim`), ab 20 Uhr für morgen oder vor 05:58 | kein englisches Handtuch (derselbe Weg wie `bettruhe` in bild/fassaden.js: `einmal['ab:…']`) |
| selbst Handtücher legen, fremde wegräumen | Paket `liegen` | `tuecher`, `reihe` |
| Sektgerücht | `wetten-aushang` vor dem La Sal, bis 06:40 | Stammtisch und Wasserballer stellen sich an (Ereignis `wetten-sekt`) |
| falsches Band | `wetten-pult` am Theater, 18 bis 20 Uhr | genau diese Nummer patzt |
| Dose vor zwölf | Option an jedem Engländer | `bier` |
| Sprinkler und Streit | `chaos-pruefhahn` (Paket `chaos`), dann bei Tomeu „Es hat geregnet. In der Lobby.“ | `regen` |
| Sicherung ziehen | `chaos-sicherung` | `strom` |
| Ohrstöpsel, Wecker unter die Liege | im Gespräch mit Colin, Frau Dorn, Kurt auf der Wiese | `schlafen` |
| Micha schraubt an der Tafel | bei Tomeu, nur mit Micha | alle Quoten heute plus 0,3 |

Jede Schiebung ist eine `tat` („Schiebung: …“). Sieht einer vom Haus zu: Hausverbot für drei Tage, Scheine auf diese Wette verfallen, der Geschädigte bekommt
`merk.geschoben` und sagt es beim nächsten Mal (`GESCHAEDIGT` in buero.js). Wer die Sicherung oder die Sprinkler vor Zeugen auslöst und einen Schein darauf hat, fliegt
genauso auf. Mit Micha sieht bei Wecker, Band und Tafel keiner zu.

Wissen: Poolboy und Rezeption sagen das Wetter bis drei, Barkeeper nennen, wer von den Spielern von heute verkatert ist, Animateure die Nummer, die wackelt.

## Folgen

- **Kasse:** Gewinne liegen bei Tomeu. Auszahlen kostet fünf Prozent Tafelgeld, bis Viktor das Kleingedruckte gelesen hat. Christian lässt aufrunden.
- **Kredit:** 500 Sats je Strich, zurück 550, höchstens 1500 im Heft, fällig am Morgen des übernächsten Tags. Danach je Tag zehn Prozent und Pep (Ereignis
  `wetten-mahnung`): 07:00 und 18:30 La Sal, 10:30 und 15:00 Pool Palace, 13:00 Bossa, 21:30 Flur vor dem Zimmer. Wache `wetten-mahnt`. Am dritten Tag: Hausverbot,
  `familie-hildegard` bekommt `merk.schulden`. Gewinne gehen zuerst an die Schulden.
- **Besuch:** nach drei Siegen kommt Pep einmal fragen. Die Antwort kann das Limit drei Tage halbieren.
- **Tomeu schiebt selbst** (`fix(tag)`): an gut der Hälfte der Tage dreht er Wasserball, Wettschlafen oder Show auf die Seite, auf der am wenigsten Geld liegt. Pep
  bringt eine halbe Stunde vorher einen Umschlag an den Ort (Ereignis `wetten-umschlag-<wette>`). Herausfinden: hineinschauen, oder Ramona führt Buch.

## Kennungen für andere Pakete

- Figuren `wetten-tomeu`, `wetten-pep`, `wetten-colin`, `wetten-dorn`, `wetten-kurt`, `wetten-orcas`, `wetten-bojen` (je drei). Tags `wetten`, `wetten-stammgast`, `wetten-wasserball`.
- Ding `wetten-schein`. Sammlung `wetten-buero` (zwölf Einträge `wetten-s-…`). Zähler `wetten-gesetzt`, `wetten-gewonnen`, `wetten-geschoben`, `wetten-aufgeflogen`.
- Ereignisse `wetten-wasserball` (Augenblick `wetten-wb-tor`), `wetten-wettschlafen`; nur ausgelöst: `wetten-sekt`, `wetten-mahnung`, `wetten-umschlag-wasserball`, `-schlafen`, `-show`.
- `import { WETTE, quote, annahme } from '../wetten/welt.js'` für eigene Wetten anderer Pakete gibt es nicht: Eine neue Wette ist ein Eintrag in `WETTEN`.

## Außerhalb der eigenen Dateien

- `js/ibiza/gaeste/sport.js`, Block `ibiza:wetten`: `eingriff(id, n)` rechnet eine Partie mit anderem Seed (und die Seed-Zeile in `partien`). Ohne Eingriff ändert sich
  nichts. Test: „Drei Bier vor dem Spiel“ in `wetten-welt.test.mjs`. Die Liste in `rahmen.test.mjs` sieht nicht in Paketordner, dort steht deshalb nichts.
- `js/quest/karten/index.js`, `js/ibiza/orte/index.js`: je eine Importzeile und eine Eintragszeile für `hinterzimmer` (geschrieben von `zusatz.py`).
- Nicht angefasst, aber nötig (siehe oben): `js/ibiza/index.js`, `index.html`, `rahmen.test.mjs`, `sw.js`.

## Ausprobieren (Konsole)

```js
__welt.stelle({ zeit: '05:40', tag: 'di' }); __welt.versetze({ karte: 'out', at: [76, 81] })   // Mauernische: wetten-hintertuer antippen
__welt.stand.pakete.wetten.kennt = 1; __welt.versetze({ karte: 'hinterzimmer', at: [9, 9] })   // Tomeu, Tafel, Kasse, Fernseher, Stammtisch
__welt.stand.pakete.wetten.scheine.push({ w: 'wasserball', o: 's1', tag: __welt.lage.tag, sats: 300, q: 2.2, wer: '' })
__welt.stelle({ zeit: '16:10', tag: 'di' }); __welt.versetze({ karte: 'out', at: [86, 120] })  // Wasserball, Tafel am Beckenrand
__welt.stelle({ zeit: '15:30', tag: 'mi' }); __welt.versetze({ karte: 'out', at: [126, 78] })  // Wettschlafen
Object.assign(__welt.stand.pakete.wetten, { schuld: 660, frist: __welt.lage.tag - 1 }); __welt.tun({ wirkung: { loese: { 'wetten-mahnung': 600 } } })   // Pep kommt
__welt.benutze('wetten-schein')
```

## Erfunden

Das Hinterzimmer samt Tür in der Mauernische und Tür „Privat“ im Xtra Time. Tomeu, Pep, Colin, Frau Dorn, Kurt, Orcas und Bojen, das Wettschlafen, der Wasserball im ovalen Pool, die sechs Wecker im Zimmer der Engländer, der Aushang am La Sal, das
Technikpult, alle Quoten, Limits, Fristen und Zinsen, alle Texte.

## Abnahme auf dem zusammengeführten Stand (26.12.2026)

Gespielt in Node und im Firefox (Port 8149), Tests dazu in `test/ibiza-welt/wetten-naht.test.mjs`. Behoben:

- **Wecker:** standen an Tür 4104, dort wohnt laut `einbruch` (`BELEGUNG`) eine Familie. Jetzt an der Tür von `zimmerVon('gaeste-englaender')` (3112, Flügel 3000); ob jemand da ist, sagt
  `daheim` aus `einbruch/bewohner.js` (abends sitzen die Engländer im Xtra Time, der alte Text ließ sie um neun schnarchen). Im Flügel 3000 steht um neun der Page im Flur und sieht zu.
- **Tür „Privat“:** Der Text sagte „neben dem Billard“, die Tür liegt am Podest mit dem Wandtresen.
- **Ohne Tipp ins Büro:** „Hin“ beim Gerücht führte durch die Tür, weil die Karte am Türnetz hängt. Jetzt `zugang` am Ort; Tür und Regel nennen Barry und wo er steht (Tennisplatz, Fußballplatz).
- **Wettschein auf Karten ohne Tür (Stadt, Dach, Tunnel, Meer):** „Der Weg zum Büro ist markiert“ stimmte dort nicht (der Rahmen löscht `ziel-ort` ohne Weg stumm) und überschrieb die Spur durch
  die Stadt. Der Schein nennt jetzt den Satz `welt.zurueck` der Karte und lässt die Spur stehen.
- **Hausverbot wegen Schulden:** Tomeu sagte „Geschoben und gesehen worden“. Jetzt nennt er das kleine Heft.
- **Wettschlafen:** zwei konnten in derselben Minute aufwachen („schlief 61 Minuten, der Zweite nur 61“).
- **Show:** Ergebnis, Ansage und Pult zählen „Auftritt 1 bis 5“ statt „Nummer“: In der Gästeshow heißt der dritte Auftritt „Nummer sieben“.
- **Tafel und Wettseiten ohne Ausgang** (Korrekturrunde): Von der Tafel und von jeder Wette ging es nur „Zurück“, hinaus allein über den Anfang. Der Langlauf-Bot, der irgendetwas tippt, war in
  9 von 100 Gesprächen nach 40 Schritten noch drin („Gespräche ohne Ende“). Jede Seite hat jetzt „Gehen“, wie der Wettschein „Einstecken“ (`wetten-buero.test.mjs`, letzter Test).

Geprüft und in Ordnung: Abrechnung in der Stadt, auf dem Dach, im Tunnel und unter Wasser (Handtücher, Reihe und Schlange werden auch von dort richtig gezählt); die Hauptsicherung im
Tunnel entscheidet die Stromwette; Beute aus `einbruch` wird über Michas Kiste zu Sats und so zum Einsatz, Pep nimmt sie als Pfand. Einen Einsatz in Beute statt Sats gibt es nicht.

## Offen und ungeprüft

- Das Paket ist nicht eingehängt (siehe oben). Im Firefox angesehen wurde es mit einer vorübergehenden Zeile in `js/ibiza/index.js`, die nicht committet ist.
- Die ganze Suite lief nicht bis zum Ende durch (Rechner unter Last, nach 25 Minuten abgebrochen): 374 Tests ohne echten Fehler, dazu einzeln die Tests des Rahmens und der berührten Pakete.
- Der Weg zu Fuß ins Hinterzimmer ist für Figuren im Test belegt, für die Gruppe nur über die beiden Türpunkte und den Ausgang (Firefox). Ob der Wegweiser (`ziel-ort: 'hinterzimmer'`) die Gruppe bis in die Nische führt, hat niemand angesehen.
- Bei Hochwasser läuft die Nische voll wie der Rest; ob die Tür dann erreichbar bleibt, ist nicht geprüft.
- Töne hat niemand gehört. Die Bildrate mit den 15 neuen Figuren ist nicht gemessen.
- Die Optionen an fremden Figuren (Bier, Dose, Fragen) sind im Test über das zusammengesetzte Gespräch der Figur geprüft, im Browser nicht einzeln angetippt.
- Geschoben wird nur am selben Urlaubstag; einzig der Wecker gilt für morgen. Wer eine Partie dreht, dreht sie nur in der eigenen Welt: Der zweite Spieler sieht den geplanten Verlauf.
- Die Wetten von Barry (gaeste) und der Tipp im Xtra Time (gastro) laufen unverändert daneben; Barry zahlt nach dem gedrehten Ergebnis.
