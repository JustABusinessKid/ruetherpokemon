# Ibiza-Welt, Paket „laeden“: Läden, Stände, Souvenirs (Runde vom 26.12.2026)

Die zwanzig Parzellen `stadt.laden-01` bis `-20` als Läden mit Namen, Händler, Sortiment und Öffnungszeiten, dazu Hippiemarkt, Plaça de sa Riba, Mercat Vell und
Fischhalle als Stände, zwei fliegende Händler mit Decke und der große Souvenirladen von innen (`stadt-laden`). 79 Souvenirs mit Nutzen, Feilschen als Gespräch,
Stehlen mit Jagd, Nachgemachtes, Hildegards Eidechse unter „Man hört“, Sammlung „Souvenirs“. Kein neues Minispiel, nichts online, kein Notausgang-Block.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/laeden/daten.js` | `WAREN` (79 Souvenirs: Preis, Warengruppe, was es kann), `LAEDEN` (20 Parzellen), `STAENDE` (16), `REGALE` (4, im großen Laden), `ZEITEN` |
| `stand.js` | eigener Teil im Spielstand (`clean`, `P`), `feil(k, laden)` = was heute ausgehandelt ist |
| `handel.js` | Händlerfiguren mit Tag, Karten, Auslagen, Feilschen (`argument`, `ruether`, `frech`), `kauf` (Rabatt oder Aufschlag beim Bezahlen), Stehlen, Decken und Streife |
| `gross.js` | Souvenir Imperio von innen: Regale, Kasse (Encarna), Umkleide, Hinterzimmer (Don Fulgencio) |
| `nutzen.js` | Verschenken, Regal im Zimmer, Micha kauft Souvenirs, Nachgemachtes an die Engländer, Rolle Aufkleber |
| `suche.js` | Hildegards Eidechse: Schritte, `gehoert` („Man hört“), Anfang und Ende |
| `index.js` | Zusammenbau, Sammlung, `on.tag`, `on.minute`, `on.ort` |
| `tools/laeden/raeume.py` | der Raum `stadt-laden` (Raumbaukasten): `python tools/ibiza/zusatz.py raum tools/laeden/raeume.py stadt-laden` |
| `art/ibiza-welt/laeden/bilder.py` | zeichnet alle 81 PNGs: `python -B art/ibiza-welt/laeden/bilder.py [kontaktbogen.png]` |
| `test/ibiza-welt/laeden-handel.test.mjs`, `laeden-nutzen.test.mjs` | 27 Tests, Bauhilfe `laeden-hilfe.mjs`; der letzte Test in `laeden-nutzen` spielt den ganzen Weg |

## Ablauf

- **Läden.** Jede Parzelle hat einen Händler (`laeden-h-NN`, Platz `personal`), eine Auslage (`laeden-auslage-NN`, Platz `verkauf`) und eine Karte (`laeden-k-NN`). Offen
  10 bis 14 und 17 bis 22:30 (Souvenirläden 9:30 bis 0 Uhr, Galerien 11 bis 14 und 18 bis 21:30, Markt 7:30 bis 14, Decken 11 bis 14 und 18 bis 1, der große Laden
  9:30 bis 0:30 ohne Siesta). In der Siesta sitzen vier Händler auf der Plaça de la Constitució, die anderen sind weg. Geschlossenes sagt, wann wieder offen ist.
- **Preis.** Listenpreis = Grundpreis × Lage (Sa Penya 1,0 · La Marina 1,2 bis 1,3 · Dalt Vila 1,5 · Hafen 1,6 · Kiosk mit Aussicht 1,9 · der große Laden 1,0 fest).
  Der Magnet kostet so an fünf Stellen fünf Preise. An Tagen mit `hafen-kreuzfahrt` 15 % Aufschlag. Wo etwas fehlt, 5 % Aufschlag. Sammlung ab 20: 5 % weniger.
- **Feilschen** (Gespräch „Feilschen“ am Händler oder Stand). Sechs Argumente; jeder gibt bei genau einem nach (`schwach`), und man sieht es an ihm (`wink`, steht
  im Gruß und über der Auswahl). Richtig: 25 bis 30 % für den Urlaubstag (Menge: ein Viertel zurück beim dritten Stück; Hunger nur in den 90 Minuten vor
  Ladenschluss). Falsch: erst nur ein Hinweis, beim zweiten Mal 20 % Aufschlag, beim dritten Hausverbot bis zum nächsten Tag (Merker `raus`, `frech` zählt weiter).
  Die Karte nimmt immer den Listenpreis; `kauf` zahlt den Unterschied zurück oder zieht ihn nach (Meldung „Ausgehandelt: … Sats zurück“).
- **Jeder Rüther** hat eigene Zeilen, nur wenn er dabei ist: Hildegard rechnet in Mark (15 %, 20 Minuten) und füttert (Brötchen: 10 %, beim Hungrigen 40 %), Viktor
  setzt sich (10 %) und kennt die Rechtslage (Decke 40 %, Schale mit zweitem Aufkleber 20 %, sonst frech), Christian zahlt in Sats (Skonto 5 %; beim Barhändler frech;
  in der Galerie 10 % mehr mit Zertifikat, das Michas Preis hebt), Micha findet die Klebestelle (20 % bei Schmuck, Leder, Technik, Decke), Ramona rechnet nach
  (gleicht an den billigsten Preis an, den man in einem anderen Laden schon gesehen hat). „Einfach handeln“ ist ein Würfel mit `kunst: 'handeln'`.
- **Touristenfalle.** Schale „Handarbeit von der Insel“ kaufen, Taschenmesser benutzen: darunter klebt ein zweiter Aufkleber (Merker `laeden-aufkleber`). Danach
  hat jeder Laden mit Schalen eine Zeile dazu (ein Drittel weniger, einmal je Laden). Im Hinterzimmer gibt es die Schale ohne Aufkleber und die Rolle Aufkleber.
- **Stehlen.** An der Auslage die ersten drei Stücke des Ladens (Würfel mit `kunst: 'bluff'`). Gelungen: Ding `laeden-x-<stück>` (Merkmale `diebesgut`,
  `markt-g-<gruppe>`, `hehler`), Tat ohne Zeugen, der Händler zählt nach; nach zwei Stücken hängt alles an der Kette. Erwischt: Tat mit Zeuge, Jagd
  (`von: [Händler, 'polizei']`), zwei Tage Hausverbot. Der Händler steht zwei Schritte neben der Auslage und stolpert erst über die eigene Ware
  (`hindernis`, zwei Sekunden): So bleibt Zeit loszulaufen; wer stehen bleibt, ist nach gut drei Sekunden gefasst. Wer Geklautes trägt und am Laden vorbeigeht, wird erkannt. In der Umkleide des großen Ladens geht es auch.
- **Fliegende Händler** (`laeden-19` am Kai, `-20` an der Vara de Rey). Ereignis `laeden-streife` (gewürfelt, bis dreimal am Tag, 14 Minuten) oder eine Figur mit
  Merkmal `polizei` näher als 10 Felder, während man an der Decke steht: Die Decke ist weg, der Händler geht zum Kai bzw. zur Plaça del Parc. An manchen Tagen
  bleibt eine Uhr liegen; zurückbringen macht ihn zum Freund (20 % für immer) und öffnet das Hinterzimmer. Drei Käufe an einer Decke öffnen es auch.
- **Nutzen.** Tragen: Merkmale `lange-hose`, `schick`, `weiss`, `sonnenschutz`, `sonnenbrille`, `peinlich`, `badesachen` (die Regeln von `zimmer`, `gastro`,
  `fahndung` greifen von selbst; Umkleide: „Alles Neue anziehen“, „Hut und Sonnenbrille“). Essen und Trinken über `benutzen`. Werkzeug (Merkmale `werkzeug`,
  `faecher`, `feuer`, `messer`, `fernglas`): Fächer kühlt, Messer hebt Aufkleber ab und schneidet die Melone, Stadtplan trägt alle Läden in den Plan ein.
  Verschenken: Zeile „Ich habe dir etwas aus der Stadt mitgebracht“ bei Familie, Krämers, Stefan, Moshe; Reaktion nach Person und Sorte, Ruf plus oder minus,
  am Tag danach ein Satz von selbst. Zimmer: Punkt `laeden-regal` (`@zimmer`), acht Stück, wirkt jeden Morgen. Micha: Zeile „Souvenirs aus der Stadt, mit Bon“,
  Preis = Grundpreis × Faktor × seine Tagesnachfrage, gebucht in seinem Kassenbuch; Geklautes kauft er über sein eigenes Geschäft. Nachgemachtes: bei den Engländern
  „Echte Ware“, vierfacher Preis, am nächsten Tag fliegt es auf (Ruf, Tat mit Zeuge), nach zweimal kaufen sie nichts mehr.
- **Hildegards Eidechse.** Beginnt beim ersten Schritt in die Stadt oder bei Hildegard („Soll ich dir etwas aus der Stadt mitbringen?“). Trini (Plastik) →
  Catalina (blau) → Blai (böser Blick) → Stand „Ton und Tier“ am Hippiemarkt (abends, hundegroß) → Dolors (Ohrringe) → Kasse im Souvenir Imperio → Hinterzimmer.
  Jeder Schritt setzt `laeden-suche` und den Wegweiser `ziel-ort`; unter „Heute“ steht er bei „Man hört“. Ist Hildegard dabei, nimmt sie die Eidechse sofort,
  sonst verschenkt man sie ihr im Hotel.

## Kennungen für andere Pakete

- Dinge `laeden-<stück>` (Liste in `daten.js`), Beute `laeden-x-<stück>`, Belohnung `laeden-pokal`. Merkmale: `souvenir` an allem, `faelschung`, `diebesgut`,
  `handarbeit`, `schmuck`, `leder`, `hippie`, `kapitaen`, `werkzeug`, `faecher`, `feuer`, `messer`, `fernglas`.
- Figuren `laeden-h-01` … `-20`, `laeden-kasse`, `laeden-chef`, `laeden-marktleute` (sechs); alle mit Merkmal `haendler`.
- Ereignisse `laeden-streife`, `laeden-hippiemarkt` (19:00 bis 0:30), `laeden-mercat` (7:30 bis 14:00), alle mit `ort` und ohne Durchsage.
- Merker `laeden-suche` (0 bis 8), `laeden-hinten` (Hinterzimmer offen), `laeden-aufkleber`, `laeden-kenner`. Sammlung `laeden-souvenirs`.
- Zähler `laeden-kauf`, `-klau`, `-erwischt`, `-rauswurf`, `-geschenk`, `-beleidigt`, `-gestellt`, `-an-micha`, `-echt-verkauft`, `-aufgeflogen`, `-ehrlich`, `-suche-fertig`.
- Gelesen, falls vorhanden: `hafen-kreuzfahrt` (Aufschlag), Figuren mit Merkmal `polizei` (Streife), `liegen-broetchen`, Michas `nachfrage`, `buche`, `heiz` (Paket `markt`).

## Ausprobieren (Konsole, Adresse mit `?debug=1&slot=7`)

```js
__welt.versetze({ ort: 'stadt.laden-03' }); __welt.stelle({ zeit: '11:00' }); __welt.sprich('laeden-h-03')   // Feilschen: Schmeicheln
__welt.punkt('laeden-auslage-06')                                                                            // Auslage: einstecken
__welt.versetze({ ort: 'stadt.laden-19' }); __welt.stelle({ zeit: '19:00', ereignis: 'laeden-streife' })       // Decke, dann Streife
__welt.versetze({ ort: 'stadt.hippiemarkt' }); __welt.stelle({ zeit: '20:00' }); __welt.punkt('laeden-stand-h7')
__welt.versetze({ karte: 'stadt-laden', at: [14, 5] }); __welt.punkt('laeden-umkleide')
__welt.stelle({ flag: { 'laeden-hinten': true, 'laeden-suche': 6 } }); __welt.versetze({ karte: 'stadt-laden', at: [19, 6] }); __welt.punkt('laeden-kartons')
__welt.stelle({ gib: { 'laeden-esel': 1, 'laeden-uhr-fake': 2 } }); __welt.versetze({ ort: '@zimmer', platz: 'balkon' }); __welt.punkt('laeden-regal')
```

## Erfunden

Alles: die Namen der zwanzig Läden und sechzehn Stände, alle Händler (Trini, Blanca, Catalina, Rafel, Ferran, Climent, Xim, Maruja, Herr Aldous, Mariano, Leandro, Francina,
Blai, Shanti, Dolors, Xesc, Frau von Reth, Capità Joan, Mamadou, Ousmane, Encarna, Don Fulgencio, Bernd aus Bochum), der Verein „die Blau-Weißen“, alle Preise,
Öffnungszeiten und Sortimente, der Raum „Souvenir Imperio“ mit Umkleide und Hinterzimmer, die Eidechsen-Suche und ihr Ende, der „Verband der Händler von La
Marina“. Keine echten Geschäfte, keine Marken. Flaó und Kräuterlikör sind Gattungen der Insel, Bes ist der Namenspatron der Insel.

## Offen und ungeprüft

- `test/ibiza-welt/stadt-karte.test.mjs` („Vollständigkeit“) verlangt für jede Parzelle den Platzhalternamen „Laden N“. Sobald ein Paket Parzellen benennt (so
  verlangt es der Leitfaden), schlägt genau diese Zeile fehl; das trifft `lokale` und `nachtleben` genauso. Der Test gehört `plan`, ich habe ihn nicht angefasst.
- `css/ibiza/laeden.css` steht nicht in `index.html` (die Datei ist leer; `index.html` fasst kein Paket an). `sw.js` nicht erzeugt.
- Die Streife ist mit einer Probefigur (Merkmal `polizei`) getestet, nicht mit `stadtleute-streife`. Der Kreuzfahrttag (`hafen-kreuzfahrt`, mittwochs und samstags
  9 bis 17 Uhr) ist seit der Abnahme im Test erlebt.
- Die Jagd nach einem Diebstahl ist bis zum Start geprüft (Händler rennt los); Fassen und Überstellen ins Hotel gehören `fahndung` und `ausflug`.
- Im Browser nur auf der Rohkarte gesehen (die gezeichnete Stadt entsteht gleichzeitig). Ob Auslagen und Stände zur fertigen Zeichnung passen, ist offen: Sie
  hängen an den Plätzen `verkauf`, `personal`, `stand` des Plans, nicht an festen Feldern (fest sind nur die Felder im eigenen Raum und das Regal im Zimmer 3102).
- Auf dem Hippiemarkt sind 8 von 13 Standplätzen belegt, am Mercat Vell 3 von 8, in der Fischhalle 1 von 2.
- Nicht am Handy geprüft. Die ganze Testsuite lief nicht (das macht der Hauptagent). Gelaufen und bestanden: die eigenen 22 Tests, `rahmen`, `zusatzkarten`, `kette`,
  `probe`, `kleider` und die Tests von `familie`, `markt`, `gaeste`, deren Figuren Zeilen von diesem Paket bekommen (110 von 111).
- Erledigt: `langlauf.test.mjs`, „Urlaub 11“, fiel mit 28 Aktivitäten (verlangt 30), ohne dieses Paket mit 26. Es hing an der Ortsauswahl des Bots, nicht am Paket (behoben in
  `test/ibiza-welt/bot.mjs`, 9d223a3f). Auf dem zusammengeführten Stand besteht der Langlauf ganz (Korrekturrunde 26.12.2026): 33 und 32 Aktivitäten, einmal gezählt, 24 und 23 verschiedene.
- Im Firefox angesehen (Rohkarte, Port 8122, keine Fehler in der Seite): Laden 3 mit Händlerin, Gespräch, Feilschen, Karte mit Bildern, „Man hört“, Auslage, Decke am
  Kai vor und während der Streife, Hippiemarkt bei Nacht, Souvenir Imperio mit Umkleide, Kasse und Hinterzimmer, Tasche mit getragenem Hut, Regal im Zimmer.
  Nicht im Browser gesehen: ein gelungener Kauf (der Teststand hatte zu wenig Sats), Jagd nach einem Diebstahl, Verschenken, Micha, die Engländer.

## Abnahme vom 26.12.2026 (zusammengeführter Stand)

- Zwölf Händler hießen wie Figuren anderer Pakete (Hotelbar, Hafen, Lokale, Wettbüro, Einbruch). Neu: Trini (01, der Laden heißt „Recuerdos Trini“), Blanca (02),
  Rafel (04), Ferran (05), Climent (06), Xim (07), Mariano (10), Leandro (11), Francina (12), Blai (13), Frau von Reth (17), Don Fulgencio (Hinterzimmer).
- Der Punkt „Kleiderständer“ im Souvenir Imperio lag in der Wand zum Hinterzimmer (`[17, 6]`), jetzt vor dem Ständer bei den Kleidern (`[9, 12]`).
- Souvenirs anderer Pakete (Merkmal `souvenir`, nichts zum Anziehen: `stadtleute-rose`, `nachtleben-flasche`, `altstadt-kugel` …) lassen sich verschenken und ins
  Regal stellen, wie es an ihnen steht. Micha und die Rolle Aufkleber bleiben bei Ladenware (nur die hat Preis und Warengruppe); die Karikatur behält bei
  Hildegard ihre eigene Zeile.
- Erwischt an der Auslage war man nach 1,3 Sekunden gefasst, ohne einen Schritt tun zu können. Jetzt stolpert der Händler erst über die Auslage (siehe „Stehlen“).
- Im Firefox auf der fertigen Karte gesehen (Port 8142, keine Fehler in der Seite): alle zwanzig Parzellen mit Händler und Auslage, Mercat Vell, Fischhalle, Plaça de
  sa Riba, Hippiemarkt bei Nacht, der große Laden mit allen Punkten; gespielt: Feilschen, Kauf mit Rabatt, Einstecken (gelungen und erwischt bis ins
  Vernehmungszimmer), Regal im Zimmer, Verkauf an Micha, Geschenk an Hildegard. Nicht gesehen: eine Flucht, die gelingt (die Tipps des Skripts liefen nicht los).
- Händler an Parzellen südlich einer Gasse (04, 06, 08, 13) stehen an der Dachkante ihres Hauses: Die Karte zeigt von diesen Häusern nur das Dach.
