# Park-Simulation, Modul `leitung`: Übergabe

Christian als Parkleiter: Preise, Öffnung, Kontingente, Einlass; Nachfrage und Geld; Zufriedenheit; offene Entscheidungen aller Module
mit Frist, Stellvertreter (Simulation) und Automatik (Casual); Sprüche der Familie; Tagesbericht und Monatsbilanz. Vertrag: `docs/park/sim.md`.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/leitung/index.js` | Schnittstelle: `MODUL`, `neu`, `tick`, `befehl`, `lage`, `pruefe`, `BEFEHLE`; Ablauf des Tages, Entscheidungen, Tagesbericht, Bilanz |
| `js/park/sim/leitung/modell.js` | Zahlen (getrennt nach „Dokument“ und „Annahme“) und Formeln als reine Funktionen |
| `js/park/sim/leitung/fuehler.js` | liest die Lagen der anderen Module und übersetzt Befehle in ihre Sprache; einzige Stelle mit fremden Feld- und Befehlsnamen |
| `js/park/sim/leitung/sprueche.js` | 126 Sprüche nach Anlass |
| `test/park/sim-leitung.test.mjs` | 25 Tests |
| `test/park/sim-hilfe.mjs` | Testhilfe: `ctxNeu({ modus, seed, lagen })`, `laufe(modul, z, ctx, { tag, von, bis, dt, vor })`, `rngVon` |

    node --test "test/park/*.test.mjs"        # 25 Tests, 25 bestanden

## Zeit, Zufall, Zustand

- Gerechnet wird in ganzen Parkminuten. `dt` = 1, 5, 30 und 60 ergeben denselben Zustand, Bericht und dieselben Ereignisse.
- Die Lagen der anderen Module liest `tick` alle fünf Parkminuten, bei jeder Schrittweite zu denselben Minuten.
- `ctx.rng` wird einmal am Morgen gezogen; der Würfel des Tages steht danach im Zustand.
- Der Tag schließt um 23 Uhr (Hotelgäste verlassen die Welten) mit dem Tagesbericht. Was danach geschieht, zählt zum nächsten Tag.
- Eine Minute wird nie doppelt gerechnet. Überspringt der Aufrufer den Rest eines Tages, wird der Tag abgeschlossen.
- Zustand: reines JSON, 13 bis 15 KB nach 28 Tagen.

## Befehle (`BEFEHLE`)

| Befehl | Felder | Wirkung |
|---|---|---|
| `preis` | `was` (`erwachsene`, `kinder`, `familie`, `jahreskarte`, `premium`, `vip`, `parken`), `wert` in Euro oder `sats` | Preis setzen, begrenzt auf 50 bis 300 % des Listenpreises |
| `preisstufe` | `betrieb`, `stufe` 1 bis 5 | Preisstufe eines Gastronomiebetriebs oder Shops (80, 90, 100, 115, 130 %) |
| `plus70` | `was?` | Christians Knopf: ein Preis, ein Betrieb oder alles mal 1,7; höchstens 300 % |
| `listenpreis` | `was?` | zurück auf den Listenpreis |
| `oeffnung` | `von`, `bis` in Parkminuten | Park: Öffnung 8 bis 11 Uhr, Schluss 17 bis 23 Uhr |
| `betriebszeit` | `betrieb`, `von`, `bis` | Betrieb: zwischen 6 und 23 Uhr, mindestens zwei Stunden |
| `kontingent` | `was` (`premium`, `vip`), `wert` | 0 bis 400 und 0 bis 10 |
| `einlassgrenze` | `wert` | 3.500 bis 10.000 Gäste gleichzeitig |
| `entscheide` | `id`, `wahl?` | offene Entscheidung treffen; ohne `wahl` gilt die erste Option |
| `vorlage` | `modul`, `kennung`, `sorte`, `ort`, `text`, `befehl` oder `optionen: [{ name, befehl }]` | Entscheidung anmelden (für andere Module und den Rahmen) |
| `erledigt` | `modul`, `kennung` | Vorlage zurückziehen |
| `anweisung` | `modul`, `befehl` | beliebigen Befehl weiterreichen |
| `besetzung` | `station`, `zahl?` | an `betrieb`: `springer` |
| `bestellung` | `artikel?`, `menge?` | an `betrieb`: `bestellen`, ohne `artikel` alles unter Meldebestand |
| `wartung` | `anlage` oder `netz` und `kante` oder `bahn` | an `netze` oder `bahnen` |
| `stoerfall` | `ablauf`, `wahl` | an `sicherheit`: `entscheid` |
| `saison` | `sorte` (`hauptsaison`, `nebensaison`, `event`, `spitze`), `tag?` | Vorgabe des Tages |
| `wetter` | `sorte` (`sonne`, `regen`, `schnee`, `gewitter`), `tag?` | Wetter des Tages |
| `kurs` | `satsJeEuro` | Umrechnung aller Sats-Angaben (100 bis 100.000) |

## Ereignisse (`ctx.melde`)

| `art` | Felder |
|---|---|
| `leitung-befehl` | `ziel` und `modul`, `befehl`, `von` (`parkleiter`, `stellvertreter`, `automatik`). `js/park/sim/index.js` ruft damit `befehl()` des Zielmoduls |
| `leitung-entscheidung` | `id`, `modul`, `sorte`, `ort`, `text`, `frist` in Minuten |
| `leitung-stellvertreter` | `id`, `modul`, `sorte`, `abzug` |
| `leitung-spruch` | `wer`, `name`, `text`, `anlass` |
| `leitung-einlassstopp`, `leitung-einlass-frei` | `ort: 'tor'` |
| `leitung-tagesbericht`, `leitung-monatsbilanz` | `bericht`, `bilanz` |

## Kennzahlen (`lage`)

- `modus`, `tag`, `minute`, `offen`, `oeffnung`, `einlass` (`offen`, `stopp`, `zu`), `einlassgrenze`, `saison`, `tagart` (Wort des Moduls `gaeste`), `wetter`, `satsJeEuro`
- `preise`, `sats`, `listenpreise` (dazu `gastro` und `shop`: Ausgabe je Gast zum Preisniveau der Betriebe), `preisnamen`, `preisindex`
- `betriebe[id]`: `name`, `art`, `ort`, `stufe`, `faktor`, `von`, `bis`, `offen` (17 Gastronomie, 4 Shops)
- `kontingent`, `gaeste` (`heute`, `erwartet`, `imPark`, `kasse`, `kasseMinuten`, `abgewiesen`), `auslastung`, `auslastungSpitze`
- `umsatz`: `heute`, `heuteSats`, `monat`, `monatSats`, `sparten` (Eintritt, Parken, Premium, VIP, Gastronomie, Shops, Hotels); `hotels`
- `zufriedenheit`: `jetzt`, `heute`, `abzuege`, `abzugNamen`, `abzugStellvertreter`; `qualitaet`: Fragen und Noten der Umfrage, Testbesuch, Beschwerden
- `entscheidungen[]`: `id`, `modul`, `sorte`, `ort`, `text`, `frist` (Minuten bis zum Stellvertreter), `faelligTag`, `faelligMinute`, `optionen`
- `stellvertreter`, `stoerfaelle`, `fehlt` (Module ohne Lage), `bericht` (letzter Tagesbericht), `bilanz` (ab dem 28. Tag)

## Fristen des Stellvertreters

| Sorte | Frist | Abzug vom Tag | Quelle |
|---|---|---|---|
| `stoerfall` | 5 min | 4 | offene Frage eines Ablaufs in `sicherheit` |
| `bahn` | 10 min | 3 | Bahn steht (`bahnen`), außer die Zentrale hat sie angehalten |
| `wartung` | 30 min | 2 | Anlage ausgefallen oder fällig, Leitung beschädigt (`netze`) |
| `besetzung` | 30 min | 1 | Station unterbesetzt und Springer frei (`betrieb`) |
| `sonst` | 60 min | 1 | Alarmstufe über dem Bedarf (`sicherheit`), unbekannte Sorten |
| `bestellung` | 120 min | 1 | Artikel unter Meldebestand (`betrieb`) |

- Abzug je Tag höchstens 20 Punkte. Nach Ablauf geht die erste Option als Befehl an das Modul, ein Familienmitglied kommentiert.
- Casual: Jede Entscheidung fällt in derselben Minute, `von: 'automatik'`, ohne Abzug, ohne Spruch dazu. Beim Umschalten auf Casual wird
  alles Offene sofort entschieden; beim Umschalten auf Simulation läuft ab da die Frist.
- Entschieden heißt still, bis der Anlass aus der Lage verschwindet. Besteht er weiter, liegt er wieder vor: Bahn nach 60 Minuten, alles andere nach einem Tag.
- Gefragt wird nur, was sich entscheiden lässt: höchstens so viele Besetzungsfragen, wie Springer frei sind (Shops haben eigene).

## Formeln

| Größe | Formel | Begründung |
|---|---|---|
| Preisindex `p` | (0,38 Erw. + 0,10 Kinder + 0,09 Familie + 0,219 Parken) geteilt durch dasselbe zu Listenpreisen | was ein Gast am Eingang im Mittel zahlt |
| Gäste am Tag | Vorgabe × `clamp(1 − 0,55 (p − 1), 0,25, 1,3)` × Wetter × Treue | teurer heißt weniger Gäste; ein Viertel kommt immer, darum macht kein Preis den Park leer. Der Listenpreis bringt den höchsten Umsatz |
| Wetter | Sonne 1, Schnee 0,9, Regen 0,85, Gewitter 0,75 | Annahme |
| Treue | `clamp(1 − 0,005 (100 − Z), 0,8, 1)`, Z: Mittel der letzten drei Tage | schlechte Tage wirken nach, höchstens ein Fünftel |
| Vorgabe | Werktag 8.500, Samstag und Sonntag Spitzentag; Nebensaison 3.500, Event 6.500 über `saison` | „normal mit vollen Gästen“. Der Spitzentag ist so geeicht, dass 10.000 Gäste gleichzeitig im Park sind (11.921 am Tag) |
| Ankunft | Dreieck von 30 min vor Öffnung bis 150 min vor Schluss, Spitze 75 min nach Öffnung | Morgenandrang |
| Kasse | Einlass höchstens 30 Gäste je Minute (1.800 je Stunde); ab 45 min Wartezeit kehren Ankommende um | Schlange an den Kassen als sichtbare Folge des Preises |
| Einlassstopp | Stopp an der Einlassgrenze, frei ab 200 freien Plätzen | Auftrag Kapitel 2 |
| Abgang | ab 4,5 h nach Öffnung steigend auf 0,8 % je Minute, nach Schluss 5 % je Minute | ein Fünftel der Frühen bleibt bis zum Schluss |
| Gastronomie | Gäste im Park × Essenszeit × Σ offene Betriebe (Anteil × Preis × Absatz) × (0,7 + 0,6 Hunger) × Zeit × (1 − leere Küchen) × Eichung | Anteil nach Kräften je Welt (Detailbuch H); geeicht auf 24 Euro je Gast am Standardtag |
| Shops | Gäste im Park × Σ offene Shops (Anteil × Preis × Absatz) × Zeit × Eichung | geeicht auf 12 Euro je Gast |
| Zeit | `clamp(1 − (Wartezeit − 15) / 100, 0,6, 1)` | wer ansteht, kauft nicht |
| Absatz | `clamp(1 − e (Preisfaktor − 1), 0,1, 1,5)`; e: Gastronomie 0,7, Shops 1, Jahreskarte 1, Premium 0,8, VIP 0,5; Betriebe mindestens 0,2 | Menge fällt mit dem Preis |
| Premium, VIP | 3,5 % und 0,1 % der Gäste × Absatz, ganze Plätze bis zum Kontingent | am Standardtag ausverkauft |
| Hotels | 150 × 220 und 80 × 340 Euro × Belegung × Treue; elf Unterkünfte einzeln gewürfelt zu ihrem Preis | Belegung Werktag 85, Spitze 95, Event 80, Nebensaison 55, Unterkünfte 60 % |
| Zufriedenheit | 100 − Abzüge, je Minute mit den Gästen im Park gewichtet, am Ende minus Abzug des Stellvertreters | jeder Abzug ist gedeckelt |
| Abzüge | Warten 0,5 je min über 15 (≤ 20); Gedränge 8 je Person/m² über 1 (≤ 20); Kasse 0,25 je min über 10 (≤ 10); Sauberkeit 30 × Fehlanteil (≤ 15); stehende Bahnen 40 × Anteil + Netzausfall 8 × Anteil (≤ 15); leere Küchen 20 × Anteil (≤ 10); Preis 20 (p − 1) von −5 bis 15 und Betriebe 12 (f − 1) von −3 bis 10; Störfall Gelb 4, Rot 12, dazu Minuspunkte der Zentrale (≤ 20); Kontingent über dem Dokument 3 und 2 | 15 min Anstehen sind zugesagt; 2 Personen/m² ist gelb, 4 rot |
| Beschwerden | 0,00024 je Gast und Minute × Unzufriedenheit; 8 Kräfte an den Infopunkten, 10 min je Antwort | Antwort vor Ort in 15 Minuten gilt als gehalten, solange der Stau das hergibt |
| Umfrage | drei Noten 1 bis 5: Tag, Wartezeiten, Preis und Leistung; 12 % der Gehenden antworten | Detailbuch J |
| Testbesucher | einmal im Monat, an einem Tag zwischen 6 und 23 (aus dem Seed), Punkte = Zufriedenheit des Tages | Detailbuch J |
| Sats | Euro × `satsJeEuro` (Ausgangswert 1.100) | der Rahmen setzt den Kurs mit `kurs` |
| Wertung | ab 88 „Parkleiter mit Auszeichnung“, ab 75 „Solide geführt“, ab 60 „Der Park lief“, darunter „Der Februar ist geschafft“ | Auszeichnung nur, wenn der Stellvertreter höchstens einmal am Tag ran musste; „Solide“ nur, wenn er nicht öfter entschied als Christian |

Vorgabe, wenn ein Modul fehlt: Wartezeit aus 3.600 von 10.000 Gästen in Wartebereichen geteilt durch 10.630 je Stunde; Dichte aus 4.100 von
10.000 auf 24.600 m², engste Gasse viermal so voll; Hunger 0,5; Sauberkeit 1; sonst nichts gestört.

## Sprüche

126, je Person: Christian 24, Hildegard 18, Viktor, Micha, Ramona, Moshe, Stefan, Jörg Krämer und Maita Krämer je 12.
Je Anlass: `plus70` 11, `preis-hoch` 10, `preis-niedrig` 10, `schlange` 11, `bahn-steht` 10, `essen-aus` 10, `toiletten` 10,
`stoerfall-verschleppt` 11, `stellvertreter` 12, `rekord` 10, `leer` 10, `guter-tag` 11.
Zur vollen Stunde höchstens einer zum Betrieb, derselbe Anlass frühestens nach drei Stunden; dazu einer je Knopfdruck auf plus 70 Prozent, je
Übernahme und zum Tagesbericht. Ist an einem Tag alles gesagt, bleibt es still. Der Test prüft Marken, Emojis, Länge, Geruch und Stefans Regel.

## Messwerte

| Lauf | Ergebnis |
|---|---|
| Standardtag | 8.500 Gäste, 7.131 gleichzeitig, 760.831 Euro (Eintritt 372.895, Gastronomie 204.000, Shops 102.000, Hotels 60.780, Parken 11.156, Premium 9.000, VIP 1.000) |
| Spitzentag | 11.921 Gäste, 9.983 gleichzeitig, Kasse höchstens 41 min, Zufriedenheit 96,9 |
| Eintritt × 0,5 / 1 / 1,3 / 1,7 / 3 | 10.769 / 8.500 / 7.139 / 5.324 / 2.125 Gäste; 696.807 / 760.831 / 743.026 / 663.634 / 420.933 Euro; Kasse 22 / 4 / 4 / 3 / 1 min |
| alles auf Anschlag teuer (Nebensaison, Gewitter) | 656 Gäste, 130.610 Euro |
| alles auf Anschlag billig (Spitzentag) | 15.199 Gäste, höchstens 10.000 gleichzeitig, 5 Einlassstopps, 891.534 Euro |
| 28 Tage, Christian spielt mit | 237.508 Gäste, 21,25 Mio. Euro, Zufriedenheit 95,5, Stellvertreter 42-mal, „Der Park lief“ |
| 28 Tage Casual | 240.738 Gäste, 21,53 Mio. Euro, Zufriedenheit 98,1, „Parkleiter mit Auszeichnung“ |
| 28 Tage dreimal plus 70 Prozent, 11 Störfälle am Tag, nichts entschieden | 49.312 Gäste, 9,16 Mio. Euro, Zufriedenheit 55, jeder Tag offen, „Der Februar ist geschafft“ |
| 23.478 zufällige Befehle an 75 Tagen | kein Verstoß in `pruefe`, schwächster Tag 879 Gäste |
| Rechenzeit je Tag | 4 bis 8 ms allein, 12 bis 21 ms mit Lagen in der Größe des fertigen Parks (Rechner von anderen Läufen belegt) |

Probelauf außerhalb des Repos mit dem Arbeitsstand von `gaeste`, `betrieb`, `netze` und `sicherheit` (28.12.2026, `bahnen` hatte noch keine
Schnittstelle), 28 Tage, Schritt 5 Minuten, `leitung` zuerst, jede Lage gleich nach dem `tick` ihres Moduls neu:

| | Simulation, nichts entschieden | Casual |
|---|---|---|
| Gäste, Umsatz | 216.744, 19,61 Mio. Euro | 244.887, 22,02 Mio. Euro |
| Zufriedenheit, Wertung | 75,3, „Der Park lief“ | 98,3, „Parkleiter mit Auszeichnung“ |
| Entscheidungen | 564 Übernahmen: Besetzung 323, Störfall 82, Wartung 73, Bestellung 57, Alarmstufe 29 | 519 der Automatik |
| vom Zielmodul abgelehnt | 4 (3-mal kein Springer mehr frei) | 152: `betrieb` und `sicherheit` hatten in Casual schon selbst gehandelt (132-mal kein Springer mehr frei, 20-mal Frage schon entschieden) |
| `pruefe` | an jedem Tag leer | an jedem Tag leer |

Die Tagesgäste von `leitung` und `gaeste` stimmen darin an allen 28 Tagen auf höchstens einen Gast überein. `leitung` brauchte
48 bis 140 ms je Tag bei ausgelastetem Rechner, einschließlich der Verzeichnisse, die `netze` erst beim Lesen berechnet.

## Annahmen

| Nr. | Annahme | Ändern in |
|---|---|---|
| L1 | Mischung der Käufe: 38 % Erwachsene einzeln, 10 % Kinder einzeln, 36 % auf Familienkarten zu vier Personen, Rest Jahreskarten und unter 3; 0,4 % kaufen eine Jahreskarte; 70 % mit dem Auto, 3,2 je Auto | `modell.js` `MIX` |
| L2 | Tag 1 ist Montag, der 1.2.2027; Samstag und Sonntag sind Spitzentage | `index.js` `beginne` |
| L3 | Wetter im Februar: 45 % Sonne, 25 % Regen, 25 % Schnee, 5 % Gewitter | `modell.js` `WETTERLOS` |
| L4 | Öffnungszeiten der Betriebe aus den Worten des Detailbuchs D („abends“ ab 16 bis 18 Uhr, „mittags“ ab 11 oder 11:30 Uhr) | `modell.js` `ZEITEN` |
| L5 | Umsatz der Gastronomie nach Kräften je Welt, in einer Welt zu gleichen Teilen; Shops zu gleichen Teilen | `modell.js` `kenn` |
| L6 | 1.100 Sats je Euro als Ausgangswert | `modell.js` `SATS_JE_EURO` |
| L7 | Elastizitäten, Belegung, Fristen, Abzüge, Grenzen der Stellgrößen, Schwellen der Wertung | `modell.js`, `index.js` `WERTUNG` |
| L8 | Verspätete und falsche Entscheidungen in `sicherheit` wirken über deren Tagespunkte; die Folge `ruf` am nächsten Tag wird nicht extra gerechnet, weil die Punkte schon über die Treue wirken | `fuehler.js`, `modell.js` `abzuege` |

## Was fehlt

- `bahnen` hatte noch keine Schnittstelle: Statuswörter und die Befehle `neustart`, `evakuierung`, `wartung` sind nach dem Vertrag angenommen
  (`fuehler.js`: `AN`, `STEHT`, `FAEHRT_NICHT`).
- Reihenfolge im Rahmen: `gaeste` übernimmt `gaeste.erwartet` und `tagart` nur, wenn `leitung` den Tag vorher begonnen hat und ihre Lage danach neu
  gelesen wird. Sonst rechnet `gaeste` den Tag mit eigenen Zahlen und der Tagesart des Vortags (im Probelauf gemessen).
- `leitung.lage` liest kein anderes Modul. `sicherheit.lage` und `gaeste.lage` lasen sich im ersten Probelauf gegenseitig (Endlosschleife); mit einem
  festen Stand je Modul in `ctx.lies` tritt das nicht auf.
- `gaeste` rechnet Umsatz und Zufriedenheit auch selbst. Für den Leitstand gelten nach dem Vertrag die Zahlen der Leitung.
- `betriebszeit` wirkt hier und in `gaeste`, in `betrieb` nicht: Küchen verbrauchen dort nach dem eigenen Plan weiter Ware.
- `test/park/sim-hilfe.mjs` gibt es je Modul in eigener Fassung mit anderen Namen.
