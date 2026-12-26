# Ibiza-Welt, Paket „hafen“: Yachthafen, Fischer, Fähre (Runde vom 26.12.2026)

Der Hafen von Ibiza-Stadt auf der Karte `stadt` und die Yacht „Gran Dividendo“ als Innenraum `stadt-yacht`. Kein neuer Spielbildschirm: Figuren mit Tagesablauf,
Gespräche mit Würfel, Aktivitäten mit Dauer, Wachen, ein Fahrzeug (Schwimmen), Ereignisse, eine Bildschicht. Jeder Rüther hat eigene Sätze und eigene Wahlmöglichkeiten.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/hafen/hilfe.js` | Kennungen, wer an Bord sein darf (`EINGELADEN`, `PERSONAL`, `GEDULDET`, `DARF`), Hausverbot, Wissen (`weiss`, `lerne`), `rauswurf`, Preis am Kreuzfahrttag (`preisOption`) |
| `yachten.js` | fünf Yachten mit Besitzern und Besatzung (15 Figuren), Einladung, Schlange an der Gangway, Fest, Namen an den übrigen Hecks, Zugang zur Yacht, Ruf-Kreis `hafen` |
| `bord.js` | an Bord: Buffet, Whirlpool, Brücke mit Horn und Steuerrad, Tresor, Verstecke, zwei Wachen, Beute, Sprüche der Rüthers |
| `fischer.js` | Mateu, Biel, Kaikatzen; Fang des Tages (`hafen-fang`), Netze, Seemannsgarn, Ausfahrt im Morgengrauen; `fangHeute(k)`, `FAENGE` |
| `faehre.js` | Fährterminal (Schalter, Tafel, Wartende, Fahrplan `FAHRPLAN`), Hafenrundfahrt, Kreuzfahrttag |
| `wasser.js` | Angler, Schwimmen im Becken, Hafenpolizei, Treibgut, Badeleiter und Festmacher, Obelisk, Mole, Leuchtfeuer, Kaibank, Möwen; Haken `on.ort`, `on.minute` |
| `bild.js` | Bildschicht auf `stadt`: Fähre am Pierkopf, Bug des Kreuzfahrtschiffs, Rundfahrtboot, Lichterkette beim Fest, Leuchtfeuer (mit Licht) |
| `index.js` | Zusammenbau (`fuege` aus `strand/hilfe.js`), Sammlung „Hafen“ (50 Einträge), Kapitänsmütze, „Man hört“ |
| `tools/hafen/raeume.py` | Raum der Yacht für den Raumbaukasten: `python tools/ibiza/zusatz.py raum tools/hafen/raeume.py stadt-yacht` |
| `art/ibiza-welt/hafen/bilder.py` | zeichnet die zwölf PNGs (`python -B art/ibiza-welt/hafen/bilder.py`) |
| `test/ibiza-welt/hafen-*.test.mjs`, `hafen-hilfe.mjs` | 27 Tests: `stub`, `alles`, `yachten`, `bord`, `fischer`, `faehre`, `wasser`, `weg` (der ganze Weg) |

## Ablauf

- **Yachten.** „Gran Dividendo“ (Kopf von Steg 2, betretbar): Bodo von Quast (Besitzer, ab 19 Uhr am Westkai, 20:30 an Bord, schläft ab 00:30 in der Kabine), Kapitänin Brodersen (Brücke,
  13 bis 14 Uhr Mittag am Kai), Yannick (putzt), Paquita (kauft 06:40 am Fischerkai ein, wartet 16 Uhr am Steg auf die Lieferung), Steward Ignacio (sieht die Kabinentür, 13 bis 14 Uhr an Land,
  22:00 bis 22:30 oben), Kuhnert (Gangway; isst 13:30 bis 14:00, schläft ab 03:00 im Stehen). Am Ostkai: „Tante Gisela“ (Besatzung putzt seit sechs Jahren für eine Besitzerin, die keiner kennt, und
  hält Hildegard für sie), „Sin Prisa“ (Doña Remedios gewinnt beim Kartenspiel die Heuer zurück), das Schiff, das jeden Tag anders heißt (Dr. Eschenbach; Viktor). Am Westkai: „Feierabend“
  (Koslowskis, Filterkaffee, Lenzpumpe für Micha, danach rudert Heinz ans Heck). An zwölf weiteren Liegeplätzen steht ein Name am Heck.
- **Hinein:** Einladung für heute (Quast am Westkai: Loben mit Würfel, besser mit schicker Kleidung, oder der eigene Satz je Rüther), Lieferkiste von Paquita (`hafen-lieferkiste`, in der Kombüse
  abgeben), Dienstkleidung (`kittel`, `rolle-koch`; jeder braucht seine eigene), Kuhnerts Mittagspause, Zustand `hafen-geduldet`; ab 21 Uhr über die Schlange an der Gangway; vom Wasser über die
  Badeleiter; nachts ab 22 Uhr über die Festmacher (mit Wissen vom Heck sicher).
- **An Bord:** Buffet (kostet nichts, nur zum Fest), Whirlpool, Flügel, Steuerrad und Fernglas, roter Knopf (Horn: Ereignis `hafen-horn`, Tat; Micha macht zehn Minuten daraus), Tresor in der Kabine
  (Geburtsjahr: Wimpel im Salon, Rundfahrt oder Fernglas; fünf Tage leer nach einem Griff). Wer nicht darf und von der Besatzung gesehen wird, muss sich herausreden; sonst `rauswurf`: Tat, Hausverbot
  bis übermorgen (Kuhnert vergisst es für 500 Sats), zurück auf den Steg und ins Becken.
- **Fischer:** 06:30 einlaufen, 07:00 bis 10:00 Verkauf (Mo Sardinen 350, Di Rotbarben 450, Mi Tintenfisch 500, Do Dorade 550, Fr Zackenbarsch 700, Sa Langusten 1100, sonntags nichts), 10 bis 13 Uhr
  Netze (einmal am Tag), 13 Uhr erzählen, 17 Uhr Boot klarmachen. Nach zweimal Flicken: im Boot schlafen (`schlafe` bis 05:30), dann „Leinen los“ (55 Minuten, zwei Fische).
  Über Nacht wird `hafen-fang` zu `hafen-fisch-gestern` (für Katzen und Möwen).
- **Fähre:** Ereignis `hafen-faehre` um 08:30, 11:30, 14:30, 17:30, 20:00 für 25 Minuten. Am Schalter ist jeden Wochentag aus einem anderen Grund ausgebucht.
- **Hafenrundfahrt:** Kapitän Baltasar am Westkai, 10 bis 19 Uhr, nicht bei Regen; 600 Sats, vier Etappen zu zehn Minuten; je Etappe wählt man, wohin man schaut (Wissen `hafen-w-…`).
- **Kreuzfahrttag:** `hafen-kreuzfahrt` mittwochs und samstags 09:00 bis 17:00: 30 Kreuzfahrer und drei Führerinnen laufen ihre Runde durch die Stadt, eigene Preise mal 1,5, Bug am Pier.
- **Wasser:** Tipp ins Wasser oder die Kaikante: `hafen-schwimmen` (Tat, nass, danach „Riecht nach Hafen“). Die Hafenpolizei stellt Schwimmer (400 Sats, Ausrede, Viktor, abtauchen; misslingt das,
  `festnahme`). Wer betrunken auf Kai, Steg oder Mole steht, fällt irgendwann hinein. Vier Stück Treibgut, jeden Tag an anderer Stelle.

## Kennungen für andere Pakete

- **Ereignisse:** `hafen-kreuzfahrt` (die Stadt ist voll; `wenn: { ereignis: 'hafen-kreuzfahrt' }` für Preise und Andrang), `hafen-faehre`, `hafen-fest` (täglich 21:00 bis 00:20; Besatzung und Gäste gehen vor der Sperrstunde, damit um 00:30 niemand einfach verschwindet), `hafen-fischmarkt`
  (Mo bis Sa 07:00 bis 10:00), `hafen-horn` (nur ausgelöst). Alle tragen `still: true` (keine Durchsage im Hotel) und `ort`. Im Tagesprogramm („Heute“) stehen nur
  `hafen-kreuzfahrt` und `hafen-fest`; Fähre und Fischverkauf tragen `chance: 1` (finden immer statt, stehen aber nicht im Programm) und erscheinen in der Stadt unter „Man hört“.
- **Fang für Pep:** Ding `hafen-fang` (Merkmale `fang`, `frisch`, `hafen-fang`; Stapel 3; am Merkmal `hafen-fang` erkennt `lokale` den Fisch). Bedingung `hat: 'hafen-fang'`, bezahlt mit `kostet: { 'hafen-fang': 1 }`. Was es heute ist:
  `import { fangHeute } from '../hafen/index.js'` → `'Dorade'` oder `null` (sonntags). `hafen-fisch-gestern` trägt nur `fang`.
- **Beute** (`diebesgut`, `hehler`): `hafen-uhr` 3200, `hafen-aktien` 2600, `hafen-kaviar` 900, `hafen-fernglas` 700, `hafen-fender` 450.
- **Dinge sonst:** `hafen-lieferkiste`, `hafen-flaschenpost`, `hafen-muetze` (Belohnung ab 25 Einträgen; Merkmale `sonnenschutz`, `hafen-muetze`).
- **Figuren und Merkmale:** `hafen-crew` (Besatzung, stellt Ungebetene), `hafen-besitzer`, `hafen-yachtleute`, `hafen-fischer`, `hafen-gast`, `hafen-kreuzfahrer` (dazu `tourist`), `hafenpolizei`
  (Figur `hafen-polizei`; bewusst nicht `security` oder `polizei`, damit die Jagd der Fahndung nicht durchs Wasser läuft), `tier` (Kaikatzen, Möwen).
- **Ruf-Kreis** `hafen`. **Fahrzeug** `hafen-schwimmen`. **Zustände** `hafen-geduldet`, `hafen-hafenwasser`. **Merker** `hafen-hausverbot` (Tag, bis zu dem es gilt), `hafen-w-tresor|heck|wache|gisela|aktenzeichen|karten|bruecke`.
- **Sammlungen** `hafen-album` (Einträge `hafen-a-…`), `hafen-buffetpass`.
- **Orte:** `offen` setzt das Paket nirgends. Zugangsregeln nur an `stadt-yacht`. Klang an `kind:kai`, `kind:steg`, `kind:mole`, Fährterminal, Yacht.
- **Benannt** wird kein Platzhalter der Stadt; der Raum heißt über die Karte „Gran Dividendo“.

## Ausprobieren in der Konsole

```js
__welt.versetze({ ort: 'stadt.fischerkai' }); __welt.stelle({ zeit: '07:20', tag: 'do' }); __welt.sprich('hafen-mateu')
__welt.stelle({ zeit: '11:40', tag: 'mi' }); __welt.versetze({ karte: 'stadt', at: [218, 332] })   // Kreuzfahrttag: Bug links vom Pier, Fähre am Pierkopf
__welt.stelle({ zeit: '19:10' }); __welt.sprich('hafen-quast')                                      // Einladung
__welt.tun({ wirkung: { einmal: 'hafen-einladung' } }); __welt.stelle({ zeit: '21:20' }); __welt.versetze({ karte: 'stadt-yacht', at: [10, 30] })
__welt.tun({ wirkung: { flag: 'hafen-w-tresor' } }); __welt.punkt('hafen-tresor'); __welt.punkt('hafen-hornknopf')
__welt.punkt('hafen-aussicht')                                                                      // Kaikante: hineinspringen
__welt.tun({ wirkung: { steig: 'hafen-schwimmen' } }); __welt.steigAus()
```

## Gemeinsame Dateien

- `js/ibiza/index.js`: Importzeile und `PAKETE.splice(…, hafen)` (eine Zeile je Paket, wie die anderen Pakete dieser Runde).
- `js/ibiza/bild/index.js`: Importzeile und `SCHICHTEN.push(hafen)`.
- Kein Notausgang-Block. `test/ibiza-welt/rahmen.test.mjs` nicht angefasst: Der erste Test dort („Die siebzehn Pakete …“) zählt die Pakete fest auf und schlägt mit jedem neuen Paket an, bis der
  Hauptagent `hafen` in `NAMEN`, `index.html` (`css/ibiza/hafen.css`) und `sw.js` einträgt.

## Erfunden

Alles außer den Orten selbst: die Yacht von innen und ihr Name, alle Schiffsnamen, Besitzer, Besatzungen und Geschichten, Mateu, Biel, das Boot „Mare Nostra“, Fänge und Preise, der Fahrplan und die
sieben Gründe, Señora Amparo, Kapitän Baltasar, das Boot „Sirena de Hierro“ und alles, was er erklärt, das Kreuzfahrtschiff und seine Tage, die Führungen, Don Anselmo, die Hafenpolizei im
Schlauchboot und ihr Bußgeld, die Liegegebühren, das Treibgut, der Blinktakt des Leuchtfeuers, der Ruf-Kreis `hafen`. Die Inschrift des Obelisken ist sinngemäß wiedergegeben, nicht wörtlich geprüft.

## Offen und ungeprüft

- **Im Firefox** (Rohkarte, Port 8126) angesehen: Fischerkai am Morgen, Fährterminal mit Tafel, Fähre und Bug (nah und herausgezoomt), Westkai mit Rundfahrtboot, Ostkai, Gangway beim Fest, alle
  sechs Bereiche der Yacht, Sprung ins Becken, Mole bei Tagesanbruch und nachts, „Umschauen“ an Bord. Keine Fehler in der Seite. Nicht im Browser angesehen: die zwölf Namen an den Hecks
  (danach gebaut), Polizeiboot aus der Nähe, Treibgut, Tresor, Horn, Ausfahrt, Rundfahrt als Gespräch (nur in den Tests). Nicht am Handy geprüft.
- **Bildschicht gegen die fertige Karte:** Fähre, Bug und Rundfahrtboot sind auf die Rohkarte gesetzt (Felder in `bild.js`: `PIER`, `BUG`, `BOOT`, `YACHT`, `FEUER`). Zeichnen die Hafen-Zeichner an
  diesen Stellen selbst Schiffe, müssen die Felder nachgezogen werden. Die Gran Dividendo selbst zeichnet `v-hafen` (Rumpf 302 bis 305 / 337 bis 340).
- **Liegeplätze:** Figuren finden ihr Schiff über die Bootslänge der Stelle (`was: 62` am Ostkai, `was: 18` und `16` am Westkai, `10` und `9` am Fischerkai), Punkte über den Index. Ändert der
  Plan Längen oder Reihenfolge, stehen sie am falschen Schiff (Test „Tagesablauf“ in `hafen-yachten.test.mjs` merkt es).
- **Schwimmen:** eigenes Fahrzeug nach dem Muster von `fahrt-schwimmen` (jenes ist an die Karte `out` gebunden). Das nasse Gerät und der Zähler `fahrt-geschwommen` des Pakets `fahrt` gelten hier nicht.
- **Ausfahrt:** verlangt, um 05:30 am Fischerkai zu sein; das geht nur über „Im Boot schlafen“. Ob der letzte Bus des Pakets `ausflug` jemanden zurückholt, der im Boot schläft, ist nicht abgestimmt. Die Nacht im Boot bucht kein Bett bei `zimmer` (dort gibt es keine Art dafür; ohne Buchung zählt sie wie eine im Bett), und `ausflug` wertet sie nicht als „Durchgemacht“ (es fragt, ob der Tageswechsel wach erlebt wurde).
- **Lokale:** Den Fang nimmt im Paket `lokale` nur Patró Pep (Sa Barca Vella, `stadt.lokal-14`, 12:30 bis 16:00 und 19:30 bis 22:30): Er brät ihn gegen 300 Sats, niemand zahlt dafür. Fischer, Ding und „Man hört“ sagen genau das (Test in `hafen-fischer.test.mjs`); nimmt später ein weiteres Lokal den Fang, die drei Sätze nachziehen. Gleiches gilt für höhere Preise der anderen Pakete am Kreuzfahrttag.
- **Hafenpolizei:** steht als Figur mit Bild im Wasser (`im: 'wasser'`), sie fährt nicht sichtbar von Ort zu Ort. Im Wasser fängt niemand (Rahmen), darum Bußgeld statt Jagd.
- **Am Landepunkt** steht auf Zusatzkarten nach `versetze` ein braunes Tor im Bild (Quest-Ansicht, `gate`); das gehört zum Rahmen, nicht zu diesem Paket.
- Erledigt: `langlauf.test.mjs` bestand nicht, mit und ohne dieses Paket (`akt` 23 statt 30; mit `hafen` `posten` 8 statt 15 und drei nicht gesehene Ereignisse, darunter `gaeste-aquajogging`).
  Am Paket lag es nicht: Der Bot zog seine Ziele aus allen Orten gleich oft und war mit jeder neuen Karte seltener im Hotel (behoben in `test/ibiza-welt/bot.mjs`, 9d223a3f). Auf dem
  zusammengeführten Stand besteht der Langlauf ganz (Korrekturrunde 26.12.2026): 62 und 70 Bestellungen, 33 und 32 Aktivitäten, der Test „Dabei hat jedes Ereignis stattgefunden“ auch.
  Der Spielstand hat am 14. Tag rund 70.000 Zeichen, erlaubt sind 90.000.
- Die ganze Suite lief nicht. Gelaufen und bestanden: die 27 eigenen Tests, `zusatzkarten`, `stadt-karte`, `pruefung`, `kette`, `nacht`, `verfolgung`, `ausfall`, `ungefragt`, `entdecken-tiere`,
  `entdecken-orte`, `markt-handel`, `fahndung-suche`, `licht`, `uhr`, `kern`, `eigenleben`; `rahmen` bis auf den Test mit der festen Paketliste (oben).
- **Abnahme vom 26.12.2026 auf der fertigen Karte:** Das Rundfahrtboot malt die Schicht nicht mehr (die Karte hat am Liegeplatz 277/296 selbst ein Holzboot). Offen: Die Fähre der Schicht
  (`PIER`) liegt über der gebackenen grünen Fähre am Pierkopf und einer Yacht darunter; der Bug des Kreuzfahrtschiffs (`BUG`) liegt über den gebackenen Yachten links am Pier. Beide Felder
  brauchen freie Wasserfläche oder die Karte dort keine Boote. Die Badeleiter (`hafen-heckleiter`) hängt jetzt bei 306/338 neben dem Heck; der gezeichnete Rumpf reicht bis 357, als Wand
  eingetragen sind nur 337 bis 340 (darunter schwimmt man durch die Yacht). Liegeplätze 77/283 und 74/289 am Fischerkai liegen an Land, `verkauf` 71/278 auf der Treppe (Plan).
