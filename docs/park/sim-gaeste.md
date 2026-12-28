# Park-Simulation, Modul `gaeste`: Übergabe

Rechenkern ohne Ansicht für Auftrag Kapitel 2, 12, 16 und 11 (Rettung), Detailbuch C16, I und J. Vertrag: `docs/park/sim.md`.
Abnahmepunkte 3 (Fläche und Breite), 4 (Gedränge), 19 (Räumung), 20 (Sektortore).

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/gaeste/index.js` | Schnittstelle: `MODUL`, `neu`, `tick`, `befehl`, `lage`, `pruefe`, `BEFEHLE`, dazu `sichtbar`, `verteilung`, `torPruefung`, `ANNAHMEN` |
| `js/park/sim/gaeste/kern.js` | Rechenkern: Wege, Einlass, Zeitfenster, Schlangen, Entscheidungen, Gedränge, Räumung. Konstanten `AUFTRAG` (Zahlen des Auftrags) und `P` (Annahmen). `umfeld` ist die einzige Stelle mit Feldnamen anderer Module |
| `js/park/sim/gaeste/orte.js` | 76 Orte: 14 Fahrgeschäfte, 2 Bereiche ohne Durchsatz, 16 Betriebe, 4 Shops, 18 Toiletten, 15 Stände, Lounge, 4 Infopunkte, 2 Hotels |
| `js/park/sim/gaeste/netz.js` | Wegenetz als Graph, Wegtabellen, Gehtempo |
| `js/park/sim/gaeste/netz.gen.js` | erzeugt (38 KB): 78 Abschnitte, 96 Kanten, 55 Türen, 6 Tore, 11 Ausgänge, 4 Sammelplätze, Messung zu Abnahmepunkt 3 |
| `tools/park/sim_gaeste.mjs` | Werkzeug: rechnet `netz.gen.js` aus dem Raster der Karten-JSON |
| `tools/park/sim_gaeste_notgassen.json` | Mittellinien der Notgassen, Auszug aus `tools/park/data/notgassen.json` (Branch `pk-karte`). Liegt die ganze Datei vor, nimmt das Werkzeug sie; das Ergebnis ist mit beiden gleich (geprüft) |
| `test/park/sim-gaeste.test.mjs`, `test/park/sim-gaeste-netz.test.mjs` | 18 und 5 Tests |

    node tools/park/sim_gaeste.mjs                           # netz.gen.js neu erzeugen, nennt alle Messwerte
    node --test "test/park/*.test.mjs"                       # 23 Tests, 23 bestanden
    node -e "import('./js/park/sim/gaeste/index.js')"        # lädt

Die gemeinsame `sim-hilfe.mjs` benutzt das Modul nicht: Auf den Zweigen liegen verschiedene Fassungen. Der kleine `ctx` steht in der Testdatei.

## Rechenweise

- Gäste laufen als Kohorten: 28 Personen gleicher Art (Familien zu 4, Paare zu 2, Gruppen zu 7). Jede Kohorte hat Hunger, Müdigkeit,
  Toilettenbedarf, Budget, Shoplust, Heimgehzeit und ist in genau einem Zustand. Personen entstehen nur am Einlass, sie verschwinden nur an einem Ausgang.
- Gerechnet wird in ganzen Parkminuten, bei einer Räumung in Schritten zu 10 Sekunden. `dt` = 1, 7 und 30 ergeben byte-gleichen Zustand und dieselben Meldungen.
- Tempo nach Dichte (frei 1,34 m/s), Durchfluss an jeder Grenze 1,22 Personen je Meter und Sekunde, höchstens 5,4 Personen je m² in einem Abschnitt.
- Dichte ist Personen durch Fläche des ganzen Abschnitts. Ein Pulk vor einer Tür innerhalb eines Abschnitts ist nicht einzeln sichtbar.
- Zufall: eine Zahl aus `ctx.rng` am Tagesbeginn, der Rest folgt aus dem Zustand. `lage` liest nur den eigenen Zustand (keine Rekursion, wenn sich Module gegenseitig lesen).

**Vergröberung für die Rechenzeit:** 78 Abschnitte statt einzelner Felder, Kohorten zu 28 statt einzelner Gruppen (Spitzentag 459 Kohorten).
Preis: Zahlen springen in Schritten von 28, kleine Orte (Hafenrundfahrt, Leuchtturm) füllen sich stufig. Teilstücke unter 150 m² gehen im
Nachbarn auf, sonst füllte eine Kohorte einen Abschnitt allein.

## Befehle (`BEFEHLE`)

| Befehl | Felder | Wirkung |
|---|---|---|
| `einlass` | `offen` | Einlass stoppen oder öffnen |
| `sperren` | `abschnitt`, `weg` oder `platz` (Nummer oder Name), `an` | niemand geht mehr hinein; nach Hause geht es hindurch, wenn es keinen anderen Weg gibt |
| `umleiten` | wie `sperren` | Durchgang zählt sechsfach: Gäste nehmen den zweiten Zugang |
| `zusatz` | `ort` | Zusatzabfertigung: 60 Minuten lang 15 Prozent mehr Durchsatz, nicht bei Gewitter |
| `stand` | `nr` 1 bis 15, `nach` | mobilen Stand versetzen |
| `wasser` | `ort` | Wasser und Snacks an Wartende: Sie halten 40 statt 20 Minuten Stillstand aus |
| `durchsage` | `text`, `meiden` | Durchsage; mit `meiden` gehen Gäste 20 Minuten lang außen herum |
| `tore` | `zu`, `tor` (Nummer, Name oder Liste) | Sektortore; Fluchttüren bleiben begehbar |
| `raeumung`, `entwarnung` | – | vollständige Räumung; Entwarnung mittendrin: der Rest bleibt im Park |
| `tagart` | `wert`: `spitze`, `haupt`, `neben`, `event` | gilt ab dem nächsten Morgen |
| `gaeste` | `wert` 0 bis 10.000 | Regler Gästezahl (Auftrag Kapitel 17), nur solange der Park offen ist |

**Simulation:** Gelbes und rotes Gedränge und Wartende an einer stehenden Bahn werden gemeldet, niemand lenkt um, niemand verteilt Wasser.
**Casual:** Bei Rot leitet das Personal um und hebt die Umleitung wieder auf, nach 10 Minuten Stillstand verteilt es Wasser, bei der Räumung
führt es um volle Abschnitte herum. In beiden Modi sucht sich niemand ein rotes Bummelziel aus.

## Kennzahlen (`lage`)

- `imPark`, `vorDemTor`, `gekommen`, `eingelassen`, `gegangen`, `abgewiesen`, `hotelgaeste`, `hoechststand`, `einlass`
- `verteilung`: `gassen`, `wartebereiche`, `fahrgeschaefte`, `restaurants`, `shopsHotelsService`
- `bereiche[eingang|maschinen|hafen|dschungel|polar]`: `personen`, `aufWegen`, `flaeche`, `dichte`
- `abschnitte[]`, `plaetze[]`, `wege[]` (27): `personen`, `dichte`, `ampel`; bei Wegen ist `dichte` die des dichtesten Abschnitts, `dichteMittel` das Mittel
- `orte[]`: `schlange`, `drin`, `offen`, `wartezeit`, `plaetze`, `frei`; Fahrgeschäfte dazu `proStunde`, `virtuell`, `gerufen`, `fensterIn`, `steht`, `zusatz`
- `gedraenge` (gelb, rot, jetzt, tagesMax, umleitungen, sperren), `zufriedenheit` (gesamt und fünf Abzüge), `hunger` (0 bis 1), `warten`
- `ausgaben` je Gast, `umsatz`, `essen[betrieb]` (Portionen je Minute, Mittel der letzten Viertelstunde, Kennungen des Moduls `betrieb`)
- `tore[]`, `staende[]`, `raeumung` (Zeit, je Ausgang Personen und Engstelle, je Sammelplatz Personen und Ankunft des letzten)
- `sichtbar(z, feldX, feldY, radius)`: `figuren[]` mit `art` (`familie`, `paar`, `gruppe`), `personen`, `gruppen`, `feld`, `nach`, `tut`, `ziel`

Meldungen: `gaeste-` und `einlassstopp`, `einlass-offen`, `einlass-zu`, `wartezone`, `gedraenge`, `sperren`, `umleiten`, `umleitung-ende`, `wartende`,
`wasser`, `show`, `durchsage`, `tore-zu`, `tore-offen`, `raeumung`, `geraeumt`, `entwarnung`.

## Anschluss an die anderen Module

Probelauf mit den Ständen von `leitung`, `betrieb`, `sicherheit` und `netze` vom 28.12.2026, drei Tage je Modus: 0 Verstöße im Selbsttest.
Reihenfolge der Takte: `leitung` vor `gaeste` (sonst gilt am Tagesbeginn die Besucherzahl der eigenen Formel).

| Gelesen | Feld |
|---|---|
| `leitung` | `preise.eintritt` oder `.erwachsene`, `.gastro`, `.shop`; `oeffnung.von`, `.bis`; `einlassgrenze`; `kontingent.premium.plaetze`, `.vip.plaetze`; `gaeste.erwartet` und `tag`; `tagart`; `betriebe[].name`, `.von`, `.bis`, `.faktor` |
| `betrieb` | `sauberkeit[welt]` (0 bis 100); `betriebe[].vonHand`; `stationen[betrieb].soll`, `.ist`, `.pause` (niemand im Dienst: kein Verkauf) |
| `bahnen` | je Fahrgeschäft `status`, `proStunde` (Kennung `bahn-dive` usw. oder Name) |
| `sicherheit` | `gestoppt[].bahn`, `ablaeufe[].art` = `gewitter` |

Meldungen von `sicherheit` mit `ziel: 'gaeste'` wirken erst, wenn `js/park/sim/index.js` sie als Befehl weitergibt:

| Meldung | Befehl |
|---|---|
| `sicherheit-tor` | `{ art: 'tore', tor: e.tore, zu: e.zu }` |
| `sicherheit-umleitung`, `sicherheit-umleitung-ende` | `{ art: 'umleiten', weg: e.wegNr, an: true / false }` |
| `sicherheit-evakuierung` | `{ art: 'raeumung' }` |
| `sicherheit-park-offen` | `{ art: 'entwarnung' }` |
| `sicherheit-park-zu` | `{ art: 'entwarnung' }`, dann `{ art: 'einlass', offen: false }` |

`sicherheit` schließt die Tore zwischen den Welten um 20:00 Uhr. Wer nach Hause oder ins Hotel will, geht dann durch die Fluchttüren (Test).

## Messwerte der Abnahmepunkte

| Punkt | Messung | Wert | Urteil |
|---|---|---|---|
| 3 | Gassen und Plätze in den vier Welten | 24.091 m² von 24.600 m² (97,9 %); nach den Umrissen des Auftrags 24.353 m² | **nicht erreicht**, es fehlen 509 m² |
| 3 | engste Stelle aller Wege | 3,84 m (Zugang Pyramide, 421,8/211,8) | erreicht |
| 3 | Durchgänge unter 3,5 m | 0; dazu 17 Nischen mit 53 Feldern (Sackfelder am Rand und vor Türen, kein Durchgang) | erreicht |
| 4 | 10.000 Gäste (9.979), 60 Minuten, Höchstwert | 1,31 Personen pro m² (Seitengasse Reich der Maschinen 3); 30 Läufe: 1,0 bis 1,8 | erreicht, kein Abschnitt über 4 |
| 4 | ganzer Spitzentag mit Abendshow | 1,99 (Netzmachergasse 2, 19:47); höchster Wert aus 60 Tagen 3,57 (Pfad der Ahnen 1) | kein Abschnitt über 4 |
| 19 | Räumung mit 9.979 Gästen aus der Mittagslage | 12,8 Minuten, Ziel 25; letzter am Sammelplatz nach 13,7 Minuten (Luftlinie); 30 Läufe: alle 12,8 | erreicht |
| 19 | dasselbe ohne Notausgang 3 und 4 | 12,8 Minuten | erreicht |
| 19 | dasselbe ohne Stahltor | 16,8 Minuten | erreicht |
| 20 | 78 Abschnitte bei geschlossenen Toren | 0 ohne Ausgang, auch ohne ein Tor zu durchqueren; Räumung bei geschlossenen Toren 11,7 Minuten | erreicht |

Die Räumzeit bestimmt der Flug über die Arktis: Seine letzten Fahrgäste sind nach dem Zeitziel des Auftrags erst nach 12 Minuten von der Bahn.

**Plätze, Pflaster im Umriss gegen die Tabelle:** Kesselplatz 1.091 von 1.488 m², Fabrikhof 1.260 von 1.266, Tempelplatz 996 von 1.012, Dorfplatz
1.054 von 1.072, Hansaplatz 542 von 542, Verteilerplatz 2.541 von 3.027. Engste Stelle je Weg steht in der Testausgabe und in `NETZ.messung.wege`.

**Ausgänge bei der Räumung** (Simulation; Personen, letzte Person nach Minuten, Dichte davor)

| Ausgang | Personen | Minuten | Engstelle | davor |
|---|---|---|---|---|
| Stahltor | 3.180 | 10,5 | Tor 9 m | Verteilerplatz 0,51 |
| Notausgang 1 | 0 | – | Notgasse 113 m lang, 3 m breit | Fabrikhof 0,35 |
| Notausgang 2 | 56 | 3,5 | Notgasse 113 m | Schmugglertor 1 0,30 |
| Notausgang 3 | 908 | 8,0 | Notgasse 53 m | Teergasse 1 0,46 |
| Notausgang 4 | 1.292 | 8,7 | Notgasse 22 m | Hansaplatz 0,93 |
| Notausgang 5 | 1.512 | 9,7 | Notgasse 79 m | Der vergessene Tempel 3 2,61 |
| Notausgang 6 | 588 | 7,8 | Notgasse 60 m | Tempelring 9 0,54 |
| Notausgang 7 | 476 | 8,0 | Notgasse 85 m | Tempelring 6 0,26 |
| Notausgang 8 | 1.173 | 7,3 | Notgasse 87 m | Dorfplatz 0,54 |
| Notausgang 9 | 794 | 12,7 | Notgasse 211 m | Verteilerplatz 0,51 |
| Notausgang 10 | 0 | – | Notgasse 23 m | Verteilerplatz 0,51 |

## Weitere Messwerte

**Verteilung bei 10.000 Gästen** (Regler um 12:00, gemessen um 13:00)

| | Gassen und Plätze | Wartebereiche | Fahrgeschäfte | Restaurants | Shops, Hotels, Service |
|---|---|---|---|---|---|
| Planungsannahme | 4.100 | 3.600 | 900 | 900 | 500 |
| gemessen | 5.925 | 1.720 | 966 | 730 | 638 |

- Wartebereiche: **nicht erreicht**. 3.600 Wartende sind bei 10.630 Gästen pro Stunde im Mittel 20 Minuten Anstehen. Mit der Zusage „höchstens 15
  Minuten echtes Anstehen“ passen höchstens 2.658 hinein. Wer ein Zeitfenster hat, wartet stattdessen auf den Gassen (3.690 in der virtuellen Schlange).
- 10.000 Gäste um 12 Uhr: **nicht erreicht**. 1.800 pro Stunde ergeben ab 9 Uhr bis 12 Uhr höchstens 5.400, mit Hotelgästen 5.906. Der Tageslauf
  kommt am Spitzentag um 15:47 Uhr auf 9.995. Die Mittagslage der Abnahmepunkte 4 und 19 stellt deshalb der Regler her.
- Anstehen: in 240 Tagen (vier Tagesarten, je 60 Läufe) höchstens 15 Minuten, auch am Premium-Zugang; VIP 0. Angestellt wird sich frühestens 10,
  in der Mitte 10 und in neun von zehn Fällen spätestens 16 Minuten nach der Nachricht.
- Einlass: höchstens 1.820 in einer Uhrstunde (1.800 und eine angefangene Kohorte). Längste Wartezeit vor dem Tor: Hauptsaison 44, Spitzentag 91 Minuten.

| Tagesart | Besucher | höchster Stand | Zufriedenheit | Gastronomie | Shops |
|---|---|---|---|---|---|
| Spitzentag | 12.000 Andrang, 10.152 eingelassen | 9.995 | 89,3 | 21,00 € | 10,43 € |
| Hauptsaison | 8.500 | 8.663 | 94,7 | 23,11 € | 10,35 € |
| Event | 6.500 | 6.671 | 97,4 | 25,02 € | 10,40 € |
| Nebensaison | 3.500 | 3.811 | 97,9 | 27,55 € | 12,09 € |

- Ausgangswerte des Auftrags: 24 und 12 Euro. Am Spitzentag liegt die Gastronomie darunter, weil mittags die Plätze belegt sind.
- Restaurants: mittags bis 944 Gäste, am Abend bis 1.148. Abendshow in der Hauptsaison: 2.425 Zuschauer am Hafenbecken.
- Umleitung am Schmugglertor: im Mittel 123 statt 236 Personen dort (12 bis 14 Uhr).
- Zufällige Befehle: 500 Tage mit Sperren, Toren, Räumungen und Stillständen, 0 Verstöße, 0 eingeschlossene Tagesgäste.
- Rechenzeit je Tag auf dem geteilten Rechner: schnellster Lauf 31 bis 40 ms, Mitte 35 bis 55 ms. Der erste Lauf nach dem Laden braucht 140 bis 360 ms.
- `lage` 0,6 ms, `sichtbar` 0,2 ms. Zustand als JSON: leer 6 KB, am Spitzentag 217 KB.

## Annahmen des Moduls

| Nr. | Annahme | Ändern in |
|---|---|---|
| G1 | Notgassen: 1, 2, 5, 6, 7, 8 und 10 nach der Karte, 3 m breit. Für 3 und 4 hat die Karte keine innere Gasse (Außenwand des Hafenhotels): gerechneter Anschluss durch das Hotel. 9 endet auf der Karte im Betriebshof: ab dort gerechnet bis zum Verteilerplatz | `sim_gaeste.mjs`, Schritt 8 |
| G2 | Der Verteilerplatz hat keinen Umriss in der Karte: Rechteck 239/352 bis 291/384 in Feldern | `sim_gaeste.mjs`, `PLAETZE` |
| G3 | Kohorte 28; Familien 50, Paare 22, Gruppen 28 Prozent; Budget für Essen und Shops im Mittel 46, 58, 50 Euro; Aufenthalt im Mittel 400, 440, 470 Minuten | `P` |
| G4 | Spitzentag: 12.000 wollen hinein, damit der Einlassstopp greift. Ankunft nach Kurve, bis 12 Uhr 72 Prozent. Letzter Einlass eine Stunde vor Schluss. Wer 90 Minuten vor dem Tor steht (60 bei Einlassstopp), geht | `P.spitze`, `P.kurve` |
| G5 | Einlassachsen 1.200, 450 und 150 pro Stunde; freie Achsen helfen aus | `P.achsen` |
| G6 | Gehtempo und Durchfluss nach üblichen Fußgängerwerten; im Stau schiebt die Menge mit 0,25 m/s nach | `netz.js` |
| G7 | Fahrzeit mit Ein- und Aussteigen je Fahrgeschäft 2 bis 12 Minuten, Reiz je Art von Gästen; Eiswand 120, Forschungslager 80 Plätze | `orte.js` |
| G8 | Sitzplätze ohne Angabe: 2,5 m² je Platz, Hotelbar 40; Shops 3 m² je Kunde; Dauer, Preisanteil und Sättigung je Art der Gastronomie; eine Mahlzeit ist eine Portion | `orte.js` |
| G9 | Premium-Zugang bekommt bis zu ein Fünftel der Plätze einer Bahn. In der Schlange stehen höchstens 12,75 Minuten Durchsatz, der Rest hält 15 Minuten auch bei vollem Premium-Zugang | `P.steh`, `P.premiumAnteil` |
| G10 | Räumung: 1 bis 2 Minuten, bis Gäste im Freien losgehen, 1 bis 3 in Häusern. Bahnen halten, die Fahrgäste kommen verteilt bis zum Zeitziel des Auftrags (8, 12, sonst 6 Minuten). Fluchttüren am Tor und Haustüren 2,4 m | `P.reaktion`, `AUFTRAG.bahnRaeumung` |
| G11 | Zufriedenheit: Grundwert 70, Zuschläge für Fahrten, Essen, Shop und Show, Abzüge für Warten, Gedränge, Hunger, Preis und Sauberkeit unter 90 Prozent | `P.basis`, `P.z…` |
| G12 | Hotels: 2,2 Gäste je Zimmer, alle Zimmer belegt (506 Gäste). Höherer Eintritt senkt den Andrang (12 Prozent weniger je 10 Prozent mehr), nur ohne das Modul `leitung` | `P.zimmer`, `P.preisDehnung` |

## Was fehlt

- Gewitter: Die Bahnen stehen und die Zusatzabfertigung entfällt; Gäste suchen keinen Schutz in Hallen und Restaurants.
- Verlorenes Kind, Schatzsuche und Onride-Fotos sind keine Größen dieses Moduls. Rollstuhl und Kinderwagen gehen im selben Tempo.
- Der Weg vom Ausgang zum Sammelplatz ist Luftlinie, außerhalb des Zauns gibt es kein Netz. Den Parkplatz rechnet das Modul nicht.
- Das Modul `bahnen` war beim Bau nicht fertig: Gelesen wird nach dem Wortlaut des Vertrags, getestet mit einer nachgebauten Lage.
- Zimmerbelegung aus `leitung.hotels` wird nicht gelesen (alle Zimmer belegt).
- Auf einem Handy ist die Rechenzeit nicht gemessen.
