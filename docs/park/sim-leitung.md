# Park-Simulation, Modul `leitung`: Übergabe

Christian als Parkleiter: Preise, Öffnung, Kontingente, Einlass; Nachfrage und Geld; Zufriedenheit; offene Entscheidungen aller Module
mit Frist, Stellvertreter (Simulation) und Automatik (Casual); Sprüche der Familie; Tagesbericht und Monatsbilanz. Vertrag: `docs/park/sim.md`.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/leitung/index.js` | Schnittstelle: `MODUL`, `neu`, `tick`, `befehl`, `lage`, `pruefe`, `BEFEHLE`; Ablauf des Tages, Entscheidungen, Tagesbericht, Bilanz |
| `js/park/sim/leitung/modell.js` | Zahlen (getrennt nach „Dokument“ und „Annahme“) und Formeln als reine Funktionen |
| `js/park/sim/einlass.js` | gemeinsam mit `gaeste`: Einlass je Stunde, Karten, Andrang und Ankunftskurve des Spitzentags |
| `js/park/sim/leitung/fuehler.js` | liest die Lagen der anderen Module und übersetzt Befehle in ihre Sprache; einzige Stelle mit fremden Feld- und Befehlsnamen (bis auf das Stahltor: `torVon` in `index.js`) |
| `js/park/sim/leitung/sprueche.js` | 136 Sprüche nach Anlass, dazu neun mit Zähler |
| `test/park/sim-leitung.test.mjs` | 38 Tests |
| `test/park/sim-hilfe.mjs` | Testhilfe: `ctxNeu({ modus, seed, lagen })`, `laufe(modul, z, ctx, { tag, von, bis, dt, vor })`, `rngVon` |

    node --test "test/park/*.test.mjs"        # 38 Tests, 38 bestanden

## Zeit, Zufall, Zustand

- Gerechnet wird in ganzen Parkminuten. `dt` = 1, 5, 30 und 60 ergeben denselben Zustand, Bericht und dieselben Ereignisse.
- Die Lagen der anderen Module liest `tick` alle fünf Parkminuten, bei jeder Schrittweite zu denselben Minuten.
- `ctx.rng` wird einmal am Morgen gezogen; der Würfel des Tages steht danach im Zustand.
- Der Tag schließt um 23 Uhr (Hotelgäste verlassen die Welten) mit dem Tagesbericht. Was danach geschieht, zählt zum nächsten Tag:
  Entscheidungen, Übernahmen, Abzüge und neue Störfälle laufen im Zustand über `nacht`, der Morgen übernimmt sie. Ein Störfall, der über
  Mitternacht läuft, zählt an beiden Tagen. Was am 28. nach 23 Uhr geschieht, steht nicht mehr in der Bilanz.
- Eine Minute wird nie doppelt gerechnet. Überspringt der Aufrufer den Rest eines Tages, wird der Tag abgeschlossen.
- Zustand: reines JSON, 13 bis 15 KB nach 28 Tagen.

## Befehle (`BEFEHLE`)

| Befehl | Felder | Wirkung |
|---|---|---|
| `preis` | `was` (`erwachsene`, `kinder`, `familie`, `jahreskarte`, `premium`, `vip`, `parken`), `wert` in Euro oder `sats` | Preis setzen, begrenzt auf 50 bis 300 % des Listenpreises |
| `preisstufe` | `betrieb`, `stufe` 1 bis 5 | Preisstufe eines Gastronomiebetriebs oder Shops (80, 90, 100, 115, 130 %) |
| `plus70` | `was?` | Christians Knopf: ein Preis, ein Betrieb oder alles mal 1,7; höchstens 300 %, der Text sagt „begrenzt“ oder „mehr geht nicht“ |
| `listenpreis` | `was?` | zurück auf den Listenpreis |
| `oeffnung` | `von`, `bis` in Parkminuten | Park: Öffnung 8 bis 14 Uhr, Schluss 17 bis 23 Uhr |
| `betriebszeit` | `betrieb`, `von?`, `bis?` | Betrieb: zwischen 6 und 23 Uhr, mindestens zwei Stunden; ohne `von` und `bis` nach Plan. Ist er mehr als die Hälfte der geplanten Zeit zu, wird das eine offene Entscheidung (siehe Fristen) |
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
| `saison` | `sorte` (`hauptsaison`, `nebensaison`, `event`, `spitze`), `tag?` | Vorgabe des Tages; ohne `tag` heute, nach dem Tagesbericht morgen |
| `wetter` | `sorte` (`sonne`, `regen`, `schnee`, `gewitter`), `tag?` | Wetter des Tages; `tag` wie bei `saison` |
| `kurs` | `satsJeEuro` | Umrechnung aller Sats-Angaben (100 bis 100.000) |

## Ereignisse (`ctx.melde`)

| `art` | Felder |
|---|---|
| `leitung-befehl` | `ziel` und `modul`, `befehl`, `von` (`parkleiter`, `stellvertreter`, `automatik`), `anlass` (Schlüssel der Entscheidung, bei einem Störfall `Ablauf#Schritt`). `js/park/sim/bund.js` ruft damit `befehl()` des Zielmoduls |
| `leitung-selbst` | `befehl`, `von`, `id`, `ort`: eine Entscheidung in eigener Sache (Betrieb öffnen), schon ausgeführt, nicht weiterreichen |
| `leitung-entscheidung` | `id`, `modul`, `sorte`, `ort`, `text`, `frist` in Minuten |
| `leitung-stellvertreter` | `id`, `modul`, `sorte`, `abzug` |
| `leitung-spruch` | `wer`, `name`, `text`, `anlass` |
| `leitung-einlassstopp`, `leitung-einlass-frei` | `ort: 'tor'`; nur ohne `gaeste`. Läuft `gaeste` mit, meldet es Stopp und Freigabe selbst (`gaeste-einlassstopp`, `gaeste-einlass-offen`) |
| `leitung-tagesbericht`, `leitung-monatsbilanz` | `bericht`, `bilanz` |

## Kennzahlen (`lage`)

- `modus`, `tag`, `minute`, `offen`, `oeffnung`, `einlass` (`offen`, `stopp`, `zu`), `einlassgrenze`, `saison`, `tagart` (Wort des Moduls `gaeste`), `wetter`, `satsJeEuro`
- `preise`, `sats`, `listenpreise` (dazu `gastro` und `shop`: Ausgabe je Gast zum Preisniveau der Betriebe), `preisnamen`, `preisindex`
- `betriebe[id]`: `name`, `art`, `ort`, `stufe`, `faktor`, `von`, `bis` (geltende Zeit), `offen` (17 Gastronomie, 4 Shops)
- `kontingent`, `gaeste` (`heute`, `erwartet`: schon gekommen und noch zu erwarten, am Abend gleich eingelassen und abgewiesen, `imPark`, `kasse`, `kasseMinuten`, `abgewiesen`; `nachfrage`: wie viele nach Preis, Wetter und Ruf heute kommen wollen), `auslastung`, `auslastungSpitze`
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
| `sonst` | 60 min | 1 | Alarmstufe über dem Bedarf (`sicherheit`), durch Christians Öffnungszeit geschlossener Betrieb (`leitung`), unbekannte Sorten |
| `bestellung` | 120 min | 1 | Artikel unter Meldebestand (`betrieb`) |

- Abzug je Tag höchstens 20 Punkte. Nach Ablauf geht die erste Option als Befehl an das Modul, ein Familienmitglied kommentiert jede
  Übernahme.
- Betrieb zu: Deckt Christians Öffnungszeit weniger als die Hälfte der geplanten Zeit und ist der Betrieb gerade zu, obwohl der Plan offen
  vorsieht, liegt „… ist zu, öffnen?“ vor. Nach 60 Minuten öffnet der Stellvertreter ihn nach Plan, in Casual die Automatik sofort. Zeiten, die
  mindestens die Hälfte decken, sind Christians Entscheidung und bleiben.
- Casual: Jede Entscheidung fällt in derselben Minute, `von: 'automatik'`, ohne Abzug, ohne Spruch dazu. Beim Umschalten auf Casual wird
  alles Offene sofort entschieden; beim Umschalten auf Simulation läuft ab da die Frist. Übernahmen vom selben Tag bleiben im Bericht stehen.
- Entschieden heißt still, bis der Anlass aus der Lage verschwindet. Besteht er weiter, liegt er wieder vor: Bahn nach 60 Minuten, alles
  andere nach einem Tag.
- Gefragt wird nur, was sich entscheiden lässt: höchstens so viele Besetzungsfragen, wie Springer frei sind (Shops haben eigene).

## Formeln

| Größe | Formel | Begründung |
|---|---|---|
| Preisindex `p` | (0,38 Erw. + 0,10 Kinder + 0,09 Familie + 0,219 Parken) geteilt durch dasselbe zu Listenpreisen | was ein Gast am Eingang im Mittel zahlt |
| Gäste am Tag | Vorgabe × `clamp(1 − 0,55 (p − 1), 0,25, 1,3)` × Wetter × Treue; am Spitzentag Karten × `min(1, max(1, 1,4 × Wetter × Treue) × Preis)` | teurer heißt weniger Gäste; ein Viertel kommt immer, darum macht kein Preis den Park leer. Der Listenpreis bringt den höchsten Umsatz. Am Spitzentag wollen 40 Prozent mehr hinein, als es Karten gibt: Wetter und Ruf zehren höchstens diesen Überhang auf, die Karten sind im Vorverkauf weg. Weniger als ausverkauft macht nur ein höherer Preis: bei Sonne und gutem Ruf ab plus 52 Prozent, bei Gewitter ab plus 9 |
| Wetter | Sonne 1, Schnee 0,9, Regen 0,85, Gewitter 0,75 | Annahme |
| Treue | `clamp(1 − 0,005 (100 − Z), 0,8, 1)`, Z: Mittel der letzten drei Tage | schlechte Tage wirken nach, höchstens ein Fünftel |
| Vorgabe | Werktag 8.500, Samstag und Sonntag Spitzentag; Nebensaison 3.500, Event 6.500 über `saison` | „normal mit vollen Gästen“. Am Spitzentag gibt es 11.000 Karten: Um 12 Uhr sind 10.000 im Park, 65 stehen noch am Tor |
| Ankunft | Dreieck von 30 min vor Öffnung bis 150 min vor Schluss, Spitze 75 min nach Öffnung; am Spitzentag die Kurve aus `einlass.js` (91,5 % in den ersten drei Stunden), mit der Öffnung verschoben; je Minute der Teil der noch Ausstehenden: `(D(m+1) − D(m)) / (1 − D(m))` | Morgenandrang. Eine geänderte Öffnungszeit verteilt nur, wer noch nicht da war: Kein Gast kommt zweimal, keiner geht verloren. Liegt das Ende der Ankunft schon zurück, bleibt der Rest zu Hause |
| Kasse | Einlass höchstens 60 Gäste je Minute (3.600 je Stunde, `einlass.js`; Sebi, 29.12.2026). Wartezeit: Schlange durch Einlass, im Einlassstopp dazu dessen Dauer; so steht sie in der Lage, im Bericht und im Abzug. Ab 45 min kehren Ankommende um, nach 90 min Stopp geht auch, wer schon steht | Schlange an den Kassen als sichtbare Folge des Preises. Ohne die Dauer des Stopps stünden am Spitzentag 11 min im Bericht, wo Gäste über eine Stunde warten |
| Ein Tor, ein Stand | Läuft `gaeste` mit, kommen `einlass`, `kasse` und `kasseMinuten` aus dessen Lage (`einlass.grund`, `vorDemTor`, `einlass.wartezeit`, alle fünf Minuten gelesen). `imPark`, Tageszahl und Umsatz rechnet `leitung` weiter selbst | Dort stehen die Leute wirklich. `leitung` zählt ohne Hotelgäste: Folgte auch ihre Rechnung dem Stopp, käme sie um 12 Uhr nicht auf 9.900 |
| Einlassstopp | Stopp an der Einlassgrenze, frei ab 200 freien Plätzen | Auftrag Kapitel 2 |
| Abgang | ab 4,5 h nach dem ersten Einlass des Tages steigend auf 0,8 % je Minute, nach Schluss 5 % je Minute | ein Fünftel der Frühen bleibt bis zum Schluss |
| Betriebszeiten | aus Detailbuch D gelesen („7 bis 11 Uhr“, „ab 7 Uhr“, „bis 2 Stunden nach Parkschluss“), sonst Annahme L4; ohne Angabe Öffnung und Schluss des Parks; nichts nach 23 Uhr | folgen dem Park, wenn Christian ihn länger oder kürzer öffnet |
| Gastronomie | Gäste im Park × Essenszeit × Σ offene Betriebe (Anteil × Preis × Absatz) × (0,7 + 0,6 Hunger) × Zeit × (1 − leere Küchen) × Eichung | Anteil nach Kräften je Welt (Detailbuch H); geeicht auf 24 Euro je Gast am Standardtag |
| Shops | Gäste im Park × Σ offene Shops (Anteil × Preis × Absatz) × Zeit × Eichung | geeicht auf 12 Euro je Gast |
| Zeit | `clamp(1 − (Wartezeit − 15) / 100, 0,6, 1)` | wer ansteht, kauft nicht |
| Absatz | `clamp(1 − e (Preisfaktor − 1), 0,1, 1,5)`; e: Gastronomie 0,7, Shops 1, Jahreskarte 1, Premium 0,8, VIP 0,5; Betriebe mindestens 0,2 | Menge fällt mit dem Preis |
| Premium, VIP | 3,5 % und 0,1 % der Gäste × Absatz, ganze Plätze bis zum Kontingent | am Standardtag ausverkauft |
| Hotels | 150 × 220 und 80 × 340 Euro × Belegung × Treue; elf Unterkünfte einzeln gewürfelt zu ihrem Preis | Belegung Werktag 85, Spitze 95, Event 80, Nebensaison 55, Unterkünfte 60 % |
| Zufriedenheit | 100 − Abzüge, je Minute mit den Gästen im Park gewichtet, am Ende minus Abzug des Stellvertreters | jeder Abzug ist gedeckelt |
| Abzüge | Warten 0,5 je min über 15 (≤ 20); Gedränge 8 je Person/m² über 1 (≤ 20); Kasse 0,25 je min über 10 (≤ 10); Sauberkeit 30 × Fehlanteil (≤ 15); stehende Bahnen 40 × Anteil + Netzausfall 8 × Anteil (≤ 15); leere Küchen 20 × Anteil (≤ 10); Preis 20 (p − 1) von −5 bis 15 und Betriebe 12 (f − 1) von −3 bis 10; Störfall Gelb 4, Rot 12, dazu Minuspunkte der Zentrale (≤ 20); Kontingent über dem Dokument 3 und 2 | 15 min Anstehen sind zugesagt; 2 Personen/m² ist gelb, 4 rot |
| Beschwerden | 0,00024 je Gast und Minute × Unzufriedenheit; 8 Kräfte an den Infopunkten, 10 min je Antwort | Antwort vor Ort in 15 Minuten gilt als gehalten, solange der Stau das hergibt |
| Satz des Tages | der Reihe nach: Umsatzrekord; Übernahmen; Park leer (unter 60 % der Vorgabe); ab einem Abzug von 5 oder unter Zufriedenheit 88 die Abzüge, größter zuerst; sonst guter Tag | gelobt wird nur ein Tag, der die Auszeichnung wert ist und an dem nichts liegen blieb. Ein Störfall ohne Übernahme hat eigene Sätze ohne Vorwurf |
| Umfrage | drei Noten 1 bis 5: Tag, Wartezeiten, Preis und Leistung; 12 % der Gehenden antworten | Detailbuch J |
| Monatsbilanz | nach 28 gerechneten Tagen, einmal. Die Tagesnummer zählt nach einer Pause oder einem Datumssprung Tage mit, die niemand gespielt hat; der Kalender der Welt bleibt davon unberührt | Auftrag `bau-sim` |
| Testbesucher | einmal im Monat, am 6. bis 23. gerechneten Tag (aus dem Seed), Punkte = Zufriedenheit des Tages | Detailbuch J |
| Sats | Euro × `satsJeEuro` (Ausgangswert 1.100) | der Rahmen setzt den Kurs mit `kurs` |
| Wertung | ab 88 „Parkleiter mit Auszeichnung“, ab 75 „Solide geführt“, ab 60 „Der Park lief“, darunter „Der Februar ist geschafft“ | Auszeichnung nur, wenn der Stellvertreter höchstens einmal am Tag ran musste; „Solide“ nur, wenn er nicht öfter entschied als Christian |

Vorgabe, wenn ein Modul fehlt: Wartezeit aus 3.600 von 10.000 Gästen in Wartebereichen geteilt durch 10.630 je Stunde; Dichte aus 4.100 von
10.000 auf 24.600 m², engste Gasse viermal so voll; Hunger 0,5; Sauberkeit 1; sonst nichts gestört.

## Sprüche

136, je Person: Christian 26, Hildegard 19, Viktor, Micha, Ramona, Moshe, Stefan, Jörg Krämer und Maita Krämer je 13.
Je Anlass: `plus70` 11, `preis-hoch` 10, `preis-niedrig` 10, `schlange` 11, `bahn-steht` 10, `essen-aus` 10, `toiletten` 10,
`stoerfall` 10, `stoerfall-verschleppt` 11, `stellvertreter` 12, `rekord` 10, `leer` 10, `guter-tag` 11.
Zur vollen Stunde höchstens einer zum Betrieb, derselbe Anlass frühestens nach drei Stunden; dazu einer je Knopfdruck auf plus 70 Prozent, je
Übernahme und zum Tagesbericht. Von den Sätzen zur Übernahme bleibt je Anlass einer für den Tagesbericht. Ab der 22. Übernahme eines Tages kommen neun Sätze
mit Zähler (einer je Person, Nummer der Übernahme seit dem 1.2.), damit keine ohne Kommentar bleibt und kein Satz zweimal fällt. Der Test prüft Marken, Emojis, Länge, Geruch und Stefans Regel.

## Messwerte

| Lauf | Ergebnis |
|---|---|
| Standardtag | 8.500 Gäste, 7.131 gleichzeitig, 760.831 Euro (Eintritt 372.895, Gastronomie 204.000, Shops 102.000, Hotels 60.780, Parken 11.156, Premium 9.000, VIP 1.000) |
| Spitzentag | um 12 Uhr 10.000 im Park (vorher 5.230), 10.477 Gäste am Tag, 523 abgewiesen, Zufriedenheit 97,3 (Abzug für die Schlange 1,3); am Tor höchstens 11 min, im Einlassstopp (11:58 bis 14:15 Uhr) 89 min. Mit `gaeste` am selben Tor: Stopp ab 11:46 Uhr, höchstens 60 min, Abzug 4,0, Zufriedenheit 95,9 |
| Mittag um 12 Uhr an anderen Tagen | Werktag 4.559, Event 3.487, Nebensaison 1.877 Gäste (ohne Hotelgäste), unverändert |
| Einlassgrenze 5.000 am Werktag | 6.108 Gäste, 2.392 abgewiesen, 1 Stopp; `gaeste` lässt 5.084 bis 5.448 ein, sechs Läufe (vorher hier 7.868 Gäste: Wer im Stopp stand, wartete ohne Ende) |
| Eintritt × 0,5 / 1 / 1,3 / 1,7 / 3 | 10.769 / 8.500 / 7.139 / 5.324 / 2.125 Gäste; 708.227 / 760.831 / 742.995 / 663.609 / 420.922 Euro; Kasse 3 / 2 / 2 / 2 / 1 min |
| alles auf Anschlag teuer (Nebensaison, Gewitter) | 656 Gäste, 140.639 Euro; alle 21 Betriebe öffnet der Stellvertreter |
| alles auf Anschlag billig (Spitzentag) | 10.422 Gäste, höchstens 10.000 gleichzeitig, 1 Einlassstopp, 785.541 Euro: Billiger als ausverkauft geht nicht |
| Park 10–18 / 9–20 / 8–23 Uhr | je 8.500 Gäste; 722.382 / 760.831 / 774.654 Euro |
| Öffnungszeit am laufenden Tag: 12 Uhr Öffnung auf 11 / 14 Uhr Schluss auf 23 / 12 Uhr von 8–17 auf 11–23 | je 8.500 Gäste; 760.428 / 812.023 / 841.002 Euro. Wer da ist, bleibt bei späterem Schluss länger |
| 12 Uhr von 11–23 auf 8–17 | 8.500 Gäste, keiner abgewiesen: Die Kasse schafft 60 je Minute (mit 30 waren es 6.564) |
| alle Betriebe nur 21 bis 23 Uhr, 28 Tage | Casual: kein Verlust, 21 Entscheide der Automatik; Simulation: 21 Übernahmen am ersten Tag, Gastronomie 6,11 statt 6,16 Mio. Euro |
| 28 Tage, Christian spielt mit | 229.327 Gäste, 21,24 Mio. Euro, Zufriedenheit 95,0 (mit 1.800 je Stunde 230.904 Gäste, 20,68 Mio., 95,6), Christian 41, Stellvertreter 42, „Der Park lief“ |
| 28 Tage Casual | 231.278 Gäste, 21,43 Mio. Euro, Zufriedenheit 97,7 (mit 1.800 je Stunde 234.046 Gäste, 20,95 Mio., 98,1), „Parkleiter mit Auszeichnung“ |
| 28 Tage dreimal plus 70 Prozent, 11 Störfälle am Tag, nichts entschieden | 54.824 Gäste, 10,13 Mio. Euro, Zufriedenheit 55, jeder Tag offen, „Der Februar ist geschafft“ |
| 23.478 zufällige Befehle an 75 Tagen | kein Verstoß in `pruefe`, schwächster Tag 1.050 Gäste |
| Rechenzeit je Tag | 4 bis 8 ms allein, 12 bis 21 ms mit Lagen in der Größe des fertigen Parks (Rechner von anderen Läufen belegt) |

Weniger Gäste und mehr Umsatz im Monat: Am Spitzentag kommen 10.477 statt 11.921 hinein, sie sind aber zwei bis drei Stunden früher da. Und Regen, Schnee und Gewitter leeren den Samstag nicht mehr.

Probelauf außerhalb des Repos mit dem Arbeitsstand von `gaeste`, `betrieb`, `netze` und `sicherheit` (28.12.2026, `bahnen` hatte noch keine
Schnittstelle), 28 Tage, Schritt 5 Minuten, `leitung` zuerst, jede Lage gleich nach dem `tick` ihres Moduls neu:

| | Simulation, nichts entschieden | Casual |
|---|---|---|
| Gäste, Umsatz | 220.501, 20,01 Mio. Euro | 245.068, 22,08 Mio. Euro |
| Zufriedenheit, Wertung | 78,1, „Der Park lief“ | 98,4, „Parkleiter mit Auszeichnung“ |
| Entscheidungen | 527 Übernahmen: Besetzung 314, Störfall 82, Wartung 73, Bestellung 57, Alarmstufe 1; jede mit Kommentar | 439 der Automatik |
| vom Zielmodul abgelehnt | 0 | 0 |
| `pruefe` | an jedem Tag leer | an jedem Tag leer |

Die Tagesgäste von `leitung` und `gaeste` stimmen darin an allen 28 Tagen auf höchstens einen Gast überein (Ankünfte an den
Kassen). `leitung` brauchte dort bei voll ausgelastetem Rechner im Median 42 ms je Tag, im schnellsten 35, im langsamsten 94 (24 Tage, 18 davon unter 50 ms),
einschließlich der Verzeichnisse, die `netze` erst beim Lesen berechnet. Unter 50 ms an jedem Tag ist im Verbund damit nicht nachgewiesen.

Derselbe Probelauf am 29.12.2026 mit allen sechs Modulen, vor und nach der Erhöhung des Einlasses (Seed 1 und 2, 28 Tage, ohne die Verdrahtung aus `bund.js`):

| | Simulation, nichts entschieden | Casual |
|---|---|---|
| Gäste vorher → nachher | 213.478 → 219.387 und 215.802 → 223.389 | 242.269 → 237.273 und 244.841 → 242.066 |
| Umsatz in Mio. Euro | 19,39 → 20,71 und 19,55 → 21,00 | 21,88 → 22,44 und 22,12 → 22,79 |
| Zufriedenheit (Bilanz der Leitung) | 73,7 → 72,6 und 73,8 → 72,7 | 97,8 → 97,2 und 98,2 → 97,6 |
| Samstag und Sonntag, 12 Uhr, `gaeste` | 5.891 → 9.979; Ausnahme: 2.410 am Sonntag mit Räumung | 5.891 → 9.979; Ausnahme: 3.334 am Sonntag mit Räumung |
| `pruefe` | an jedem Tag leer | an jedem Tag leer |

Die Zufriedenheit ist nicht gleich gemessen: Vorher zählte `leitung` nur ihre eigene Schlange, nachher auch die Wartezeit im Einlassstopp, und zwar die aus `gaeste`.

## Annahmen

| Nr. | Annahme | Ändern in |
|---|---|---|
| L1 | Mischung der Käufe: 38 % Erwachsene einzeln, 10 % Kinder einzeln, 36 % auf Familienkarten zu vier Personen, Rest Jahreskarten und unter 3; 0,4 % kaufen eine Jahreskarte; 70 % mit dem Auto, 3,2 je Auto | `modell.js` `MIX` |
| L2 | Tag 1 ist Montag, der 1.2.2027; Samstag und Sonntag sind Spitzentage | `index.js` `beginne` |
| L3 | Wetter im Februar: 45 % Sonne, 25 % Regen, 25 % Schnee, 5 % Gewitter | `modell.js` `WETTERLOS` |
| L4 | Öffnungszeiten der Betriebe, wo Detailbuch D nur Worte hat („abends“ ab 16 bis 18 Uhr, „mittags“ ab 11 oder 11:30 Uhr); ohne Angabe wie der Park; „bis 2 Stunden nach Parkschluss“ endet spätestens um 23 Uhr. Die Kohlen-Lore hat von 12 bis 14 Uhr offen, wie ihre Wagen; das Dschungelcamp macht von 14:30 bis 17 Uhr Pause | `modell.js` `ZEITEN` |
| L5 | Umsatz der Gastronomie nach Kräften je Welt, in einer Welt zu gleichen Teilen; Shops zu gleichen Teilen | `modell.js` `kenn` |
| L6 | 1.100 Sats je Euro als Ausgangswert | `modell.js` `SATS_JE_EURO` |
| L7 | Elastizitäten, Belegung, Fristen, Abzüge, Grenzen der Stellgrößen, Schwellen der Wertung; ein Betrieb gilt als zu, wenn Christians Zeit weniger als die Hälfte der geplanten deckt | `modell.js`, `index.js` `WERTUNG` |
| L8 | Verspätete und falsche Entscheidungen in `sicherheit` wirken über deren Tagespunkte; die Folge `ruf` am nächsten Tag wird nicht extra gerechnet, weil die Punkte schon über die Treue wirken | `fuehler.js`, `modell.js` `abzuege` |

## Was fehlt

- `bahnen` hatte beim Bau noch keine Schnittstelle und war im Probelauf nicht dabei: Statuswörter und die Befehle `neustart`, `evakuierung`, `wartung` sind nach dem Vertrag angenommen
  (`fuehler.js`: `AN`, `STEHT`, `FAEHRT_NICHT`).
- Reihenfolge im Rahmen: `gaeste` übernimmt `gaeste.erwartet` und `tagart` nur, wenn `leitung` den Tag vorher begonnen hat und ihre Lage danach neu
  gelesen wird. Sonst rechnet `gaeste` den Tag mit eigenen Zahlen und der Tagesart des Vortags (im Probelauf gemessen).
- `leitung.lage` liest kein anderes Modul. `sicherheit.lage` und `gaeste.lage` lasen sich im ersten Probelauf gegenseitig (Endlosschleife); mit einem
  festen Stand je Modul in `ctx.lies` tritt das nicht auf.
- Läuft `gaeste`, zählt es: Gäste am Tor und im Park, Kasse, Abgewiesene, Umsatz der Gastronomie und der Shops übernimmt `leitung` aus dessen Lage (Stand der Minute davor). Die Formeln oben für Ankunft, Kasse, Abgang und diese beiden Umsätze gelten nur ohne `gaeste`. Die Zufriedenheit rechnen beide: `leitung` für den Ruf des Parks, `gaeste` für die Laune der Gäste.
- Eine Preisänderung am Tag wirkt über `gaeste.nachfrage` (wie viele heute kommen wollen) auf den Einlass.
- `betriebszeit` und `oeffnung` gelten in allen Modulen (`docs/park/sim-bund.md`).
- „Essen aus“ kommt aus `betriebe[].satz` und `ohneStrom`: Es zählt, was auf dem Teller fehlt, nicht, wie viele Artikel ausverkauft sind.
- Störfälle, die die Zentrale selbst entscheidet (`entscheidung.selbst`), legt `leitung` niemandem vor. Evakuieren steht nur zur Wahl, wenn jemand festsitzt.
- Bestellvorschläge aus `betrieb` sind eine gemeinsame Entscheidung. Bleibt nach dem Bestellen ein Vorschlag stehen, wird nach weiteren Artikeln erst am
  nächsten Tag wieder gefragt (mit künstlicher Lage gesehen, im Verbund nicht gesondert geprüft).
- `test/park/sim-hilfe.mjs` gibt es je Modul in eigener Fassung mit anderen Namen.
