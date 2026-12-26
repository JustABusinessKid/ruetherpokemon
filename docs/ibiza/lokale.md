# Ibiza-Welt, Paket „lokale“: Übergabe

Restaurants, Cafés und Imbisse von Ibiza-Stadt (Runde vom 26.12.2026). Stand: 15 Lokale auf den Parzellen `stadt.lokal-01` bis `-15`, 17 Karten mit
162 Posten, 24 Figuren, 41 Stellen, 5 Dinge, 7 Zustände, 5 Wachen, 2 Aktivitäten, 1 Schlange, 2 Sammlungen (34 und 40 Einträge), Innenraum `stadt-lokal`.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/lokale/bau.js` | Baukasten: Zettel (Spielstand), Preise, Posten (`po`), Rechnung, Trinkgeld, Stammgast, Zeche prellen (`prelle`), Tisch (`tisch`), Wirt (`wirt`), ganzes Lokal (`lokal`) |
| `js/ibiza/lokale/lokale.js` | vierzehn Lokale als Beschreibung (Name, Zeiten, Wirt, Karte, eigener Dreh) |
| `js/ibiza/lokale/fein.js` | El Bastió Daurat (`stadt.lokal-07`) und der Innenraum: Reservierung, Kleiderregel, Kellner, Koch, Küchenfenster, Weinkeller |
| `js/ibiza/lokale/index.js` | setzt zusammen; Schlepper, Schlange am Imbiss, Gäste, Dinge, Zustände, Sammlungen, Sprüche, „Man hört“ |
| `tools/lokale/raeume.py` | Innenraum: `python tools/ibiza/zusatz.py raum tools/lokale/raeume.py stadt-lokal` |
| `art/ibiza-welt/lokale/fotos.py` | sieben „Fotos“ der Bildkarte: `python art/ibiza-welt/lokale/fotos.py` |
| `test/ibiza-welt/lokale-*.test.mjs` | `stub`, `karten` (5), `zeche` (7), `dreh` (13), `fein` (7, der letzte spielt den ganzen Weg); Helfer `lokale-hilfe.mjs` |

`css/ibiza/lokale.css` ist leer: Karte, Gespräch und Rechnung sind Blätter des Rahmens.

## Die Lokale

| Nr. | Name | Wirt | Dreh |
|---|---|---|---|
| 01 | Mirador del Capità | Nelo | Touristenfalle: Bildkarte, Gedeck, Brot, Meerblick und „Rundung“ erst auf der Rechnung; Schlepper Tolo davor |
| 02 | Arròs a Banda | Señora Catalina | Reis nur ab zwei Personen, 40 Minuten; allein die Mikrowelle (Zustand Reisbauch) |
| 03 | Es Palillo | Iñaki | abgerechnet nach Zahnstochern; verschwinden lassen ist eine Tat |
| 04 | Forn de Mitjanit | Gino | bis 04:00 offen, nach Mitternacht 50 % Zuschlag; Pizza nachts senkt den Kater; Xesca verteilt Zettel |
| 05 | Quaranta | Aina | Eisdiele, 40 Sorten, Sammlung, Ehrenlöffel |
| 06 | Forn de sa Plaça | Margalida | ab 05:30, um elf ausverkauft, abends die Tüte; Proviant als Ding |
| 07 | El Bastió Daurat | Don Anselm | fein: Reservierung, lange Hose, Innenraum |
| 08 | Sa Taula Coixa | Biel | mittags Menü für 900, abends Karte; Micha macht den Tisch fest |
| 09 | Celler Can Pola | Na Pola | Karte für Touristen oder die richtige (Satz, drei Besuche, Stammgast) |
| 10 | Suc i Prou | Estel | Saft; Verkaterte bekommen einmal am Tag die Kur aufs Haus |
| 11 | Bocata Ràpid | Kiko | Imbiss mit Schlange `lokale-imbiss` |
| 12 | Can Vicent | Vicent | keine Karte, je Wochentag ein Gericht; wer nach anderem fragt, wird heute nicht bedient |
| 13 | Cafè de s’Estona | Bartomeu | 90 Minuten sitzen mit einem Kaffee (Aktivität `lokale-sitzen`) |
| 14 | Sa Barca Vella | Patró Pep | nur, was heute im Netz war; kocht den mitgebrachten Fang (Ding `hafen-fang` vom Fischerkai) |
| 15 | Vinya Alta | Monsieur Thibault | Vinothek ohne Stühle; ein kluger Satz über den Wein |

## Ablauf

- **Tisch und Zettel.** Lokale mit Terrasse: Stelle `lokale-<nn>-tisch` an jedem `sitz`. Bestellt wird über die Karte des Rahmens (Kellner kommt), der Posten läuft auf den
  Zettel (`rechnung` am Posten, Stand `pakete.lokale.zettel`). „Die Rechnung, bitte“: zahlen, „stimmt so“ (20 %), abspülen, prellen. An Theken wird sofort gezahlt.
- **Stammgast.** Zweimal „stimmt so“ im selben Lokal: guter Tisch (Zustand `lokale-stammtisch`), 15 % billiger, einmal am Tag einer aufs Haus, der Wirt erzählt
  („Was ist los in der Stadt?“, setzt Wissen wie `lokale-wissen-herbes`). Der Knopf „Trinkgeld“ des Rahmens hebt den Ruf im Kreis `wirte`.
- **Zeche prellen.** Tat mit Zeuge, Jagd durch den Wirt (`grund: 'Zechprellerei'`), Hausverbot und Schuld. Gestellt: doppelt zahlen, danach `on.gefasst`. Beim Wirt
  die Schuld doppelt zahlen hebt das Hausverbot auf. Nach der zweiten Zeche: Zettel im Fenster (`lokale-<nn>-zettel`) und 30 % Risikozuschlag bei allen Wirten.
- **Die Rüthers.** Am Tisch „<Name> bestellen lassen“ (jeder wählt anders), an der Rechnung je ein eigener Zug, beim Schlepper eigene Antworten; Sprüche in Lokalen.
- **Schlepper.** Wachen `lokale-fang-<nn>` und `-hunger`: Hungrige werden aus 9 Feldern gefangen und kommen schwerer los; wer sitzt, hat schon Platzgebühr auf dem Zettel.
- **Fein.** Tür `stadt-lokal`: abends Reservierung (bei Don Anselm bis 17 Uhr, danach Schein, Bluff oder Viktor), immer lange Hose oder schick; Gesuchte bleiben draußen.
  Drinnen der Koch als Wache der Küche; gegen fünf vor halb geht er für eine Viertelstunde in den Keller. Küchenfenster: hinaus auf das Bollwerk Sant Joan, ohne Zeugen.

## Kennungen für andere

- Merker: `lokale-verbot-<nn>` (Hausverbot), `lokale-schuld-<nn>` (Sats), `lokale-geprellt` (Zahl), `lokale-stamm-<nn>` (ab 2 Stammgast), `lokale-besuch-<nn>`, `lokale-brot-01`.
- Ruf-Kreis `wirte`. Zähler: `lokale-bezahlt`, `lokale-geprellt`, `lokale-entwischt`, `lokale-gestellt`, `lokale-abgefangen`, `lokale-nachtpizza`, `lokale-fenster`.
- Figuren: `lokale-wirt-<nn>` (Merkmale `wirt`, `lokale-kellner`, `lokale-k-<nn>`), `lokale-kellner-07`, `lokale-koch`, `lokale-schlepper-01`, `-04`.
- Dinge: `lokale-ensaimada`, `lokale-bocata`, `lokale-wein`, `lokale-ehrenloeffel`, `lokale-flasche` (`diebesgut`, `hehler: 1200`).
- Sammlungen: `lokale-gegessen` („Durch die Stadt gegessen“), `lokale-eis`.
- Erwartet von anderen: Ding `hafen-fang` (Paket `hafen`; ein anderes Ding mit dem Merkmal `hafen-fang` gilt auch, der Fisch von gestern nicht), Ereignis `hafen-kreuzfahrt` (25 % Aufschlag im Viertel Hafen); genannt im Stadtklatsch:
  `nachtleben-parade`, `altstadt-sonnenuntergang`, `stadtleute-siesta`, `ausflug-letzter-bus`. Fehlt etwas davon, passiert nichts.

## Änderungen außerhalb der eigenen Dateien

| Datei | Was | Grund |
|---|---|---|
| `js/ibiza/index.js` | Importzeile und eine Zeile `PAKETE.splice` | Paketliste |
| `js/ibiza/ui.js` | Block `ibiza:lokale` | Karte mit `zettel: 'auf den Zettel'` zeigt das unter dem Preis statt „aufs Zimmer“ |
| `test/ibiza-welt/rahmen.test.mjs` | `lokale: 1` bei `js/ibiza/ui.js` in `erwartet` | Liste der Notausgang-Blöcke |
| `js/quest/karten/stadt-lokal.gen.js`, `js/ibiza/orte/stadt-lokal.gen.js`, `art/ibiza/in-stadt-lokal/` | Platzhalter ersetzt | der zugeteilte Innenraum |

## Ausprobieren in der Konsole

Adresse mit `?debug=1&slot=7`, vorher einmal `python tools/stadt/bake.py all` (Rohkarte, nicht committen).

```js
__welt.stelle({ zeit: '13:00' }); __welt.versetze({ ort: 'stadt.lokal-01', platz: 'sitz' }); __welt.punkt('lokale-01-tisch#0')   // Tisch, Bildkarte, Rechnung
__welt.stelle({ werte: { satt: 5 } }); __welt.versetze({ ort: 'stadt.kai-west' })                                              // hungrig am Kai: der Schlepper
__welt.versetze({ ort: 'stadt.lokal-11' }); __welt.punkt('lokale-11-theke')                                                     // anstehen
__welt.tun({ wirkung: { einmal: 'lokale-reserviert' } }); __welt.stelle({ zeit: '21:00' }); __welt.darfDurch('stadt-lokal')    // Tür (lange Hose nötig)
__welt.versetze({ ort: 'stadt-lokal.kueche', platz: 'fenster' }); __welt.punkt('lokale-fenster')                               // Küchenfenster
__welt.stelle({ flag: { 'lokale-geprellt': 2, 'lokale-verbot-03': true } }); __welt.versetze({ ort: 'stadt.lokal-03', platz: 'tuer' })   // Zettel im Fenster
```

## Erfunden

Alle fünfzehn Lokale mit Namen, Wirten, Karten, Preisen und Öffnungszeiten; Schlepper und Gäste; der Innenraum `stadt-lokal` samt Aufteilung; dass das Küchenfenster
auf das Bollwerk Sant Joan geht; Platzgebühr, „Rundung“, Risikozuschlag, Nachtzuschlag; alle Eissorten. Echt sind nur die Gerichte der Insel und die Ortsnamen.

## Offen und ungeprüft

- **Zwei gemeinsame Tests sind in diesem Branch rot und nicht angefasst:** `rahmen.test.mjs` „Die siebzehn Pakete …“ (die Paketliste hat eine Zeile mehr) und
  `stadt-karte.test.mjs` „Vollständigkeit …“ (verlangt Platzhalternamen „Lokal 1“; das Paket benennt die Parzellen, wie vorgesehen). Beides entscheidet der Hauptagent.
- Die ganze Suite lief nicht. Gelaufen: eigene Tests (33), `zusammen`, `zusatzkarten`, dazu einmal 14 weitere Dateien (158 von 159; der eine Fehler war ein doppelter
  Figurenname und ist behoben, danach lief nur `zusammen` erneut).
- Namen der Wirte können sich mit Figuren anderer Stadtpakete doppeln (`zusammen.test.mjs` prüft das); gegen den Stand dieses Branches sind sie frei.
- `hafen-kreuzfahrt` ist nur gegen ein gestelltes Ereignis geprüft; `hafen-fang` seit der Abnahme gegen das echte Ding.
- Firefox: nur auf der Rohkarte angesehen (Kai mit Schlepper, Tisch, Bildkarte, Rechnung, Eiskarte, Imbiss, Plaça de Vila bei Nacht, Tür, Gastraum, Küche, Fenster,
  Keller, Plan; keine Fehler in der Seite). Nicht im Browser gesehen: Jagd, Zettel im Fenster, eine volle Schlange, Stammgast. Nicht am Handy, Töne nicht gehört.
- Gestellt vom Wirt führt über `on.gefasst` ins Vernehmungszimmer des Hotels; den Satz dazu soll `ausflug` sagen, das ist nicht zusammen geprüft.
- In der Stadt laufen Durchsagen des Hotels weiter (im Bild gesehen); nicht Sache dieses Pakets.

## Abnahme auf dem zusammengeführten Stand (26.12.2026)

- Behoben: Pep nahm den Fang nie (gesucht war ein Merkmal `hafen-fang`, das Paket `hafen` liefert ein Ding mit dieser Kennung). Die Schlange am Imbiss stand auf der
  Fahrbahn der Avinguda und bestand aus höchstens einer Figur: Kopf jetzt an der Luke (`tuer`), `richtung: [0, 1]` den Gehweg hinunter; die fünf Hungrigen kommen fast
  zugleich, je Essenszeit in zwei Wellen, bedient wird alle vier Minuten. Paella exprés dauert 15 Minuten (`dauer.test.mjs`).
- Im Firefox auf der fertigen Karte gesehen: alle 15 Parzellen (Tische unter den gezeichneten Schirmen, Theken an den Markisen), Bildkarte, Rechnung mit Gedeck, „stimmt so“,
  Schlange am Imbiss, Jagd von Es Palillo bis zur Plaça de sa Riba (gestellt, Vernehmungszimmer), Tür des Bastió mit und ohne Reservierung, Küche mit Koch, Fenster hinaus
  aufs Bollwerk, Schlepper am Kai. Laufen geht im Firefox nur mit Tipp (`touchscreen.tap`), nicht mit Mausklick.
- Bekannt und nicht hier zu lösen: Die Stellen `schlange` und `treff` von `stadt.lokal-11` liegen auf der Fahrbahn (Plan); bei `-12` und `-13` gilt der Boden unter
  den Tischen als Straße, gezeichnet ist dort Platz mit Schirmen. Wer am Tisch „Rennen!“ wählt, hat knapp eine Sekunde, bevor der Wirt losläuft.
