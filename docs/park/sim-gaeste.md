# Park-Simulation, Modul `gaeste`: Übergabe

Rechenkern ohne Ansicht für Auftrag Kapitel 2, 12, 16 und 11 (Rettung), Detailbuch C16, I und J. Vertrag: `docs/park/sim.md`.
Abnahmepunkte 3 (Fläche und Breite), 4 (Gedränge), 19 (Räumung), 20 (Sektortore).

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/gaeste/index.js` | Schnittstelle: `MODUL`, `neu`, `tick`, `befehl`, `lage`, `pruefe`, `BEFEHLE`, dazu `sichtbar`, `verteilung`, `torPruefung`, `ANNAHMEN` |
| `js/park/sim/gaeste/kern.js` | Rechenkern: Wege, Einlass, Zeitfenster, Schlangen, Entscheidungen, Gedränge, Räumung. Konstanten `AUFTRAG` (Zahlen des Auftrags) und `P` (Annahmen). `umfeld` ist die einzige Stelle mit Feldnamen anderer Module |
| `js/park/sim/einlass.js` | gemeinsam mit `leitung`: Einlass je Stunde (`EINLASS_JE_STUNDE`), Karten, Andrang und Ankunftskurve des Spitzentags (`SPITZENTAG`) |
| `js/park/sim/gaeste/orte.js` | 76 Orte: 14 Fahrgeschäfte, 2 Bereiche ohne Durchsatz, 16 Betriebe, 4 Shops, 18 Toiletten, 15 Stände, Lounge, 4 Infopunkte, 2 Hotels |
| `js/park/sim/gaeste/netz.js` | Wegenetz als Graph, Wegtabellen, Gehtempo |
| `js/park/sim/gaeste/netz.gen.js` | erzeugt (48 KB): 78 Abschnitte, 96 Kanten, 331 Laufwege, 55 Türen, 6 Tore, 11 Ausgänge, 4 Sammelplätze, Messung zu Abnahmepunkt 3 |
| `tools/park/sim_gaeste.mjs` | Werkzeug: rechnet `netz.gen.js` aus dem Raster der Karten-JSON |
| `tools/park/sim_gaeste_notgassen.json` | Mittellinien der Notgassen, Auszug aus `tools/park/data/notgassen.json` (Branch `pk-karte`). Liegt die ganze Datei vor, nimmt das Werkzeug sie; das Ergebnis ist mit beiden gleich (geprüft) |
| `test/park/sim-gaeste.test.mjs`, `test/park/sim-gaeste-netz.test.mjs`, `test/park/sim-gaeste-nacharbeit.test.mjs` | 18, 5 und 15 Tests. Die dritte Datei hat je Fehler aus der Prüfung vom 28.12.2026 einen Test |
| `test/park/sim-einlass.test.mjs` | 10 Tests: 10.000 um 12 Uhr in `gaeste`, `leitung` und beiden zusammen, bei jedem Wetter und dem schlechtesten Ruf; ein Stand und eine Meldung am Tor, Wartezeit und Abzug im Stopp, Räumung ohne Rot, Wege der Helfer |

    node tools/park/sim_gaeste.mjs                           # netz.gen.js neu erzeugen, nennt alle Messwerte
    node --test "test/park/*.test.mjs"                       # 256 Tests, 256 bestanden (29.12.2026, alle Module)
    node -e "import('./js/park/sim/gaeste/index.js')"        # lädt

Die gemeinsame `sim-hilfe.mjs` benutzt das Modul nicht: Auf den Zweigen liegen verschiedene Fassungen. Der kleine `ctx` steht in der Testdatei.

## Rechenweise

- Gäste laufen als Kohorten: 28 Personen gleicher Art (Familien zu 4, Paare zu 2, Gruppen zu 7). Jede Kohorte hat Hunger, Müdigkeit,
  Toilettenbedarf, Budget, Shoplust, Heimgehzeit und ist in genau einem Zustand. Personen entstehen nur am Einlass, sie verschwinden nur an einem Ausgang.
- Gerechnet wird in ganzen Parkminuten, bei einer Räumung in Schritten zu 10 Sekunden. `dt` = 1, 7 und 30 ergeben byte-gleichen Zustand und dieselben Meldungen,
  auch über drei Tage mit Sperren, Stillstand und Räumungen über Mitternacht.
- Tempo nach Dichte (frei 1,34 m/s), Durchfluss an jeder Grenze 1,22 Personen je Meter und Sekunde. Ab 5,4 Personen je m² nimmt ein Abschnitt niemanden mehr auf,
  bei einer Räumung schon ab 3,9 (G16).
  Ausnahme: Wer außerhalb einer Räumung 3 Minuten davorsteht, drängt sich durch, sonst blockiert Gegenverkehr. Im Stau vor geschlossenen Toren steigt die gerechnete Dichte
  dann über 5,4 (höchster Wert aus 2.520 Zufallstagen 10,9; ein nachgesehener Fall mit 10,7: 9.942 Gäste, alle Tore zu, Parkschluss um 17 Uhr).
- Dichte ist Personen durch Fläche des ganzen Abschnitts. Ein Pulk vor einer Tür innerhalb eines Abschnitts ist nicht einzeln sichtbar.
- Zufall: eine Zahl aus `ctx.rng` am Tagesbeginn, der Rest folgt aus dem Zustand. `lage` liest nur den eigenen Zustand (keine Rekursion, wenn sich Module gegenseitig lesen).

**Vergröberung für die Rechenzeit:** 78 Abschnitte statt einzelner Felder, Kohorten zu 28 statt einzelner Gruppen (Spitzentag 426 Kohorten).
Preis: Zahlen springen in Schritten von 28, kleine Orte (Hafenrundfahrt, Leuchtturm) füllen sich stufig. Teilstücke unter 150 m² gehen im
Nachbarn auf, sonst füllte eine Kohorte einen Abschnitt allein.

## Befehle (`BEFEHLE`)

| Befehl | Felder | Wirkung |
|---|---|---|
| `einlass` | `offen` | Einlass stoppen oder öffnen. Die Antwort sagt, wenn trotzdem niemand hineinkommt (Einlassstopp, Uhrzeit, Stahltor zu, Räumung) |
| `sperren` | `abschnitt`, `weg` oder `platz`, `an` | niemand geht mehr hinein; nach Hause geht es hindurch, wenn es keinen anderen Weg gibt. Während einer Räumung bleibt mindestens ein Ausgang offen |
| `umleiten` | wie `sperren` | Durchgang zählt sechsfach: Gäste nehmen den zweiten Zugang |
| `zusatz` | `ort` | Zusatzabfertigung: 60 Minuten lang 15 Prozent mehr Durchsatz, nicht bei Gewitter |
| `fenster` | `ort` | Zeitfenster eines stehenden Fahrgeschäfts neu vergeben: Wer dort gebucht hat, gerufen ist oder ansteht, wählt sofort ein anderes |
| `stand` | `nr` 1 bis 15, `nach` | mobilen Stand versetzen |
| `wasser` | `ort` | Wasser und Snacks an Wartende: Sie halten 40 statt 20 Minuten Stillstand aus. Nur an einem stehenden Fahrgeschäft, einmal je Stillstand |
| `durchsage` | `text`, `meiden` | Durchsage; mit `meiden` gehen Gäste 20 Minuten lang außen herum |
| `tore` | `zu`, `tor` (Nummer, Name oder Liste) | Sektortore; Fluchttüren bleiben begehbar |
| `schutz` | `an` | Gewitter: Wer draußen ist und nichts vorhat, geht in eine der fünf Hallen oder in ein Restaurant (`an: true`); mit `an: false` gehen alle wieder hinaus |
| `raeumung`, `entwarnung` | – | vollständige Räumung: öffnet alle elf Ausgänge, auch gesperrte und das Stahltor, und nennt die geöffneten. Entwarnung mittendrin: der Rest bleibt im Park. Hotelgäste kommen zurück in ihr Hotel, Tagesgäste vor 15 Uhr im Lauf einer Stunde wieder ans Stahltor, danach fahren sie heim |
| `tagart` | `wert`: `spitze`, `haupt`, `neben`, `event` | gilt ab dem nächsten Morgen |
| `gaeste` | `wert` 0 bis 10.000 | Regler Gästezahl (Auftrag Kapitel 17), nur solange der Park offen ist. Andere Werte lehnt er ab |

**Nummern:** `abschnitt`, `nach` und `meiden` wie `lage.abschnitte[].nr`, `platz` wie `PARK.plaetze` (0 bis 5), `weg` wie `PARK.wege` (0 bis 26), `ort` wie `lage.orte[].nr`.
**Namen:** ganzer Name oder ein Teil ab drei Zeichen, wenn er eindeutig ist. Leere, mehrdeutige und unbekannte Namen lehnt jeder Befehl ab.

**Über Mitternacht (Simulation):** Sperren, Umleitungen, Einlassstopp und eine Räumung ohne Entwarnung gelten weiter. Ist der Einlass um 9 Uhr noch zu, meldet es der Leitstand.
**Über Mitternacht (Casual):** Das Personal hebt sie auf und meldet es (`gaeste-morgen`). **Beide Modi:** Die Sektortore bleiben, wie sie stehen. Den Torplan führt `sicherheit`.

**Simulation:** Gelbes und rotes Gedränge, Wartende und offene Zeitfenster an einer stehenden Bahn werden gemeldet, niemand lenkt um, niemand verteilt Wasser, niemand
vergibt Fenster neu. Nach 60 Minuten Stillstand geben die Gäste ihr Fenster selbst auf und sind verärgert.
**Casual:** Bei Rot leitet das Personal um und hebt die Umleitung wieder auf, nach 10 Minuten Stillstand verteilt es Wasser, nach 20 Minuten vergibt es die Zeitfenster neu,
bei der Räumung führt es um volle Abschnitte herum. In beiden Modi sucht sich niemand ein rotes Bummelziel aus.

## Kennzahlen (`lage`)

- `imPark`, `vorDemTor`, `gekommen`, `eingelassen`, `gegangen`, `abgewiesen`, `hotelgaeste`, `hotelgaesteUnterwegs` und `tagesgaesteUnterwegs` (auf dem Rückweg nach einer Räumung), `hoechststand`, `kommenNoch` (heute noch erwartet). Diese Zahlen gelten auch in `leitung`
- `einlass`: `offen` (kommt gerade jemand hinein), `von` und `bis` (Minuten, in denen heute eingelassen wird), `grund` (`zeit`, `tor`, `parkleiter`, `voll`, `raeumung` oder `null`), `stopp`, `gesperrt`, `wartezeit` (Schlange durch Einlass; steht das Tor, mindestens so lange, wie der Vorderste schon wartet)
- `verteilung`: `gassen`, `wartebereiche`, `fahrgeschaefte`, `restaurants`, `shopsHotelsService`
- `bereiche[eingang|maschinen|hafen|dschungel|polar]`: `personen`, `aufWegen`, `flaeche`, `dichte`
- `abschnitte[]`, `plaetze[]`, `wege[]` (27): `personen`, `dichte`, `ampel`; bei Wegen ist `dichte` die des dichtesten Abschnitts, `dichteMittel` das Mittel
- `orte[]`: `schlange`, `drin`, `offen`, `wartezeit`, `plaetze`, `frei`; Fahrgeschäfte dazu `proStunde`, `virtuell`, `gerufen`, `fensterIn`, `steht`, `zusatz`
- `gedraenge` (gelb, rot, jetzt, tagesMax, umleitungen, sperren), `zufriedenheit` (gesamt und fünf Abzüge), `hunger` (0 bis 1)
- `warten`: `laengstesAnstehen` und `laengstesAnstehenPremium` (mit Stillstand), dieselben mit `OhneStillstand` (nur Minuten, in denen die Bahn fuhr); gezählt sind alle Gäste, auch wer aufgibt
- `ausgaben` je Gast, `umsatz`, `essen[betrieb]` (Portionen je Minute, Mittel der letzten Viertelstunde, Kennungen des Moduls `betrieb`)
- `tore[]`, `staende[]`, `raeumung` (Zeit, je Ausgang Personen und Engstelle, je Sammelplatz Personen und Ankunft des letzten)
- `sichtbar(z, feldX, feldY, radius)`: `personen` (auf den Wegen), `wartend` (in Schlangen), `dichte`, `ampel`, `figuren[]` mit `art` (`familie`, `paar`, `gruppe`), `personen`, `gruppen`, `feld`, `nach`, `tut`, `ziel`.
  Gehende laufen auf dem Pflaster von Knick zu Knick (`nach` ist der nächste Knick), Wartende (`tut`: `steht an`) stehen am Eingang ihres Fahrgeschäfts. Ein Eintrag ist eine Kohorte an einem Punkt, das Verteilen der Köpfe ist Sache der Ansicht

Meldungen: `gaeste-` und `einlassstopp`, `einlass-offen`, `einlass-zu`, `wartezone`, `gedraenge`, `sperren`, `umleiten`, `umleitung-ende`, `wartende`,
`wasser`, `fenster` (Frage), `fenster-neu`, `morgen`, `show`, `durchsage`, `tore-zu`, `tore-offen`, `raeumung`, `geraeumt`, `entwarnung`.

## Anschluss an die anderen Module

Probelauf mit den Arbeitsständen von `leitung`, `bahnen` (dort noch nicht committet), `netze`, `betrieb` und `sicherheit` (f64ab72b) vom 28.12.2026, acht Tage je Modus: 0 Verstöße im Selbsttest,
Besucherzahl gleich der von `leitung` (höchstens 1 Abweichung), Torstand ab dem ersten Rundgang in jedem Takt gleich dem von `sicherheit`.
Reihenfolge der Takte: `leitung` vor `gaeste` (sonst gilt am Tagesbeginn die Besucherzahl der eigenen Formel).

| Gelesen | Feld |
|---|---|
| `leitung` | `preise.eintritt` oder `.erwachsene`, `.gastro`, `.shop`; `oeffnung.von`, `.bis`; `einlassgrenze`; `kontingent.premium.plaetze`, `.vip.plaetze`; `gaeste.erwartet` und `tag`; `tagart`; `betriebe[].name`, `.von`, `.bis`, `.faktor` („Die Kohlen-Lore“ meint die mobilen Stände im Reich der Maschinen); `gaeste.nachfrage`: Ändert sie sich am Tag, kommen entsprechend mehr oder weniger |
| `betrieb` | `sauberkeit[welt]` (0 bis 100); `betriebe[].vonHand`, `.ohneStrom` (zu), `.satz` (Anteil der Bestellungen, der auf den Teller kommt: Nur er wird bezahlt, der Rest kostet Zufriedenheit, `P.zFehlt`; bei 0 ist zu); `stationen[betrieb].soll`, `.ist`, `.pause` (niemand im Dienst: kein Verkauf) |
| `leitung` | `hotels[hafenhotel, polarhotel].belegt`: So viele Zimmer haben Hotelgäste. Ohne das Feld sind alle belegt |
| `bahnen` | je Fahrgeschäft `status`, `proStunde` (Kennung `bahn-dive` usw. oder Name) |
| `sicherheit` | `gestoppt[].bahn`, `ablaeufe[].art` = `gewitter` |

Meldungen von `sicherheit` mit `ziel: 'gaeste'` gibt `js/park/sim/bund.js` als Befehl weiter (`docs/park/sim-bund.md`):

| Meldung | Befehl |
|---|---|
| `sicherheit-tor` | `{ art: 'tore', tor: e.tore, zu: e.zu }` |
| `sicherheit-umleitung`, `sicherheit-umleitung-ende` | `{ art: 'umleiten', weg: e.wegNr, an: true / false }` |
| `sicherheit-zeitfenster-neu` | `{ art: 'fenster', ort: e.bahn }`; die Antwort ist „nein“, wenn dort niemand mehr ein Fenster hat |
| `sicherheit-evakuierung` | `{ art: 'raeumung' }` |
| `sicherheit-park-offen`, `sicherheit-raeumung-ende` | `{ art: 'entwarnung' }`; die zweite Meldung kommt immer, die erste nach 20 Uhr nicht. Läuft keine Räumung mehr, ist die Antwort „nein“ |
| `sicherheit-schutz-suchen`, `sicherheit-schutz-ende` | `{ art: 'schutz', an: true / false }` |

- `sicherheit` beginnt den ersten Tag mit geschlossenen Toren, meldet das aber nicht: `bund.js` gleicht sie beim Tagesbeginn ab.
- Der Torplan öffnet die fünf Tore zwischen den Welten um 7 Uhr mit den drei Cafés, das Tor zum Eingang um 8:30 Uhr. So kommen auch die Gäste des Hafenhotels zum Frühstück.
- `sicherheit-wasser-snacks` geht als `wasser` an `gaeste` und als `aktion` (Portionen nach der Schlange) an `betrieb`.

`sicherheit` schließt die Tore zwischen den Welten um 20:00 Uhr. Wer nach Hause oder ins Hotel will, geht dann durch die Fluchttüren (Test).

## Messwerte der Abnahmepunkte

| Punkt | Messung | Wert | Urteil |
|---|---|---|---|
| 3 | Gassen und Plätze in den vier Welten | 24.091 m² von 24.600 m² (97,9 %); nach den Umrissen des Auftrags 24.353 m² | **nicht erreicht**, es fehlen 509 m². Mit Türfeldern, getrennt an den Sektortoren; `karte.md` zählt ohne Türfelder in den Umrissen der Karte: 24.158 m² |
| 3 | engste Stelle aller Wege | 3,84 m (Zugang Pyramide, 421,8/211,8) | erreicht |
| 3 | Durchgänge unter 3,5 m | 0; dazu 17 Nischen mit 53 Feldern (Sackfelder am Rand und vor Türen, kein Durchgang) | erreicht |
| 4 | 10.000 Gäste (9.979), 60 Minuten, Höchstwert | 1,19 Personen pro m² (Pfad der Ahnen 1); 30 Läufe: 1,1 bis 1,5 | erreicht, kein Abschnitt über 4 |
| 4 | ganzer Spitzentag mit Abendshow | 1,69 (Pfad der Ahnen 4, 14:02); höchster Wert aus 90 Tagen 1,78 (Pfad der Ahnen 1). Mit 1.800 je Stunde waren es 3,57: Der Heimweg traf auf den späten Andrang | kein Abschnitt über 4 |
| 19 | Räumung mit 9.979 Gästen aus der Mittagslage | 12,8 Minuten, Ziel 25; letzter am Sammelplatz nach 13,7 Minuten (Luftlinie). 200 Läufe: 12,8 bis 14,0 Minuten, höchste Dichte 3,89 | erreicht, kein Abschnitt über 4 |
| 19 | dasselbe, Notausgang 3 und 4 fallen während der Räumung aus | 14,8 Minuten. 200 Läufe: 12,8 bis 18,3 Minuten, höchste Dichte 3,90 | erreicht, kein Abschnitt über 4 |
| 19 | dasselbe, das Stahltor fällt aus | 12,8 Minuten. 200 Läufe: 12,8 bis 14,0 Minuten, höchste Dichte 3,89 | erreicht, kein Abschnitt über 4 |
| 19 | dasselbe, nur das Stahltor bleibt offen | 21,0 Minuten. 200 Läufe: 20,8 bis 21,7 Minuten, höchste Dichte 3,90 | erreicht, kein Abschnitt über 4 |
| 20 | 78 Abschnitte bei geschlossenen Toren | 0 ohne Ausgang, auch ohne ein Tor zu durchqueren; Räumung bei geschlossenen Toren zwischen den Welten 12,8 Minuten | erreicht |

Die Räumzeit bestimmt der Flug über die Arktis: Seine letzten Fahrgäste sind nach dem Zeitziel des Auftrags erst nach 12 Minuten von der Bahn.
Auch die Annahme G10 zur Fluchttür der Halle bestimmt sie mit: Ohne diese Tür dauert dieselbe Räumung 13,7 Minuten.
Ohne das Aufhalten vor vollen Abschnitten (G16) wurde es rot: mit allen Ausgängen in 2 von 200 Läufen (höchstens 4,95, bis zu fünf Minuten lang), ohne Notausgang 3 und 4 in 116 von 200 (höchstens 5,39).
Mit 1.800 je Stunde (der Regler füllte den Park um 12 Uhr auf) waren es 0 und 107 von 200. Die Zeiten ändert das Aufhalten nicht: 12,8 bis 14,0 und 12,8 bis 18,2 Minuten ohne, 12,8 bis 14,0 und 12,8 bis 18,3 mit.

**Plätze, Pflaster im Umriss gegen die Tabelle:** Kesselplatz 1.091 von 1.488 m², Fabrikhof 1.260 von 1.266, Tempelplatz 996 von 1.012, Dorfplatz
1.054 von 1.072, Hansaplatz 542 von 542, Verteilerplatz 2.541 von 3.027. Engste Stelle je Weg steht in der Testausgabe und in `NETZ.messung.wege`.

**Ausgänge bei der Räumung** (Simulation; Personen, letzte Person nach Minuten, Dichte davor)

| Ausgang | Personen | Minuten | Engstelle | davor |
|---|---|---|---|---|
| Stahltor | 2.298 | 10,5 | Tor 9 m | Verteilerplatz 0,27 |
| Notausgang 1 | 0 | – | Notgasse 113 m lang, 3 m breit | Fabrikhof 0,13 |
| Notausgang 2 | 84 | 3,8 | Notgasse 113 m | Schmugglertor 1 0,30 |
| Notausgang 3 | 808 | 8,0 | Notgasse 53 m | Teergasse 1 0,34 |
| Notausgang 4 | 1.508 | 8,7 | Notgasse 22 m | Hansaplatz 1,28 |
| Notausgang 5 | 1.802 | 10,7 | Notgasse 79 m | Der vergessene Tempel 3 3,44 |
| Notausgang 6 | 392 | 7,8 | Notgasse 60 m | Tempelring 9 0,54 |
| Notausgang 7 | 756 | 8,0 | Notgasse 85 m | Tempelring 6 1,28 |
| Notausgang 8 | 1.723 | 9,8 | Notgasse 87 m | Dorfplatz 0,82 |
| Notausgang 9 | 608 | 12,7 | Notgasse 211 m | Verteilerplatz 0,27 |
| Notausgang 10 | 0 | – | Notgasse 23 m | Verteilerplatz 0,27 |

## Weitere Messwerte

**Verteilung bei 10.000 Gästen** (Regler um 12:00, gemessen um 13:00)

| | Gassen und Plätze | Wartebereiche | Fahrgeschäfte | Restaurants | Shops, Hotels, Service |
|---|---|---|---|---|---|
| Planungsannahme | 4.100 | 3.600 | 900 | 900 | 500 |
| gemessen | 6.146 | 1.606 | 1.002 | 740 | 485 |
| Mittel aus 10 Läufen | 6.160 | 1.494 | 1.005 | 718 | 603 |

- Wartebereiche: **nicht erreicht**. 3.600 Wartende sind bei 10.630 Gästen pro Stunde im Mittel 20 Minuten Anstehen. Mit der Zusage „höchstens 15
  Minuten echtes Anstehen“ passen höchstens 2.658 hinein. Wer ein Zeitfenster hat, wartet stattdessen auf den Gassen (4.284 in der virtuellen Schlange).
- 10.000 Gäste um 12 Uhr: **erreicht**, 9.979 im Park (die nächste Kohorte zu 28 passt nicht mehr hinein), in jedem Lauf der Module `gaeste` und `leitung`, bei jedem Wetter und jedem Ruf. Ausnahme im Verbund aller Module: 2.410 nach einer Räumung am Vormittag. Grund: Einlass 3.600 statt 1.800 je Stunde
  (Sebi, 29.12.2026). Mit 1.800 waren es höchstens 5.906. Voll ist der Park um 11:46 Uhr, dann hält das Tor bis gegen 15 Uhr. Die Mittagslage der Abnahmepunkte 4 und 19 stellt weiter der Regler her, er holt nur noch, was fehlt.
- Um 12 Uhr an den anderen Tagen: Werktag mit 8.500 Besuchern 6.675 im Park (mit 1.800 je Stunde hielt das Tor sie bei 5.891 auf), Event 5.225, Nebensaison 3.027, je mit 506 Hotelgästen.
- Anstehen bei gleichem Durchsatz: in 360 Tagen (vier Tagesarten, beide Modi) höchstens 15 Minuten für alle Gäste, auch Hotelgäste und Premium; VIP 0. Angestellt wird sich
  frühestens 10, in der Mitte 10 und in neun von zehn Fällen spätestens 16 Minuten nach der Nachricht.
- **Die Zusage „höchstens 15 Minuten“ gilt nur, solange eine Bahn fährt und ihr Durchsatz nicht fällt.** Ein Stillstand kommt obendrauf; fällt der Durchsatz, dauert es länger
  (**nicht erreicht**, Tabelle). Außer dem Ersten in der Reihe hat dann kein Gast mehr als 15 Minuten Schlange vor sich: Der Rest geht mit einem neuen Zeitfenster hinaus und wird zuerst gerufen, seine
  Stehzeit zählt weiter. Premium bekommt so viele Plätze, wie die 15 Minuten verlangen, und hält sie, solange die Bahn fährt.

| Störung (längstes Anstehen in Minuten) | alle Gäste | davon Bahn fährt | Premium | davon Bahn fährt |
|---|---|---|---|---|
| 15 Minuten Stillstand aller Bahnen | 28 | 14 | 27 | 15 |
| 35 Minuten Stillstand aller Bahnen | 32 | 14 | 32 | 15 |
| Durchsatz ab 12 Uhr halbiert | 21 | 21 | 15 | 15 |
| Durchsatz ab 12 Uhr auf ein Drittel | 27 | 27 | 15 | 15 |
| mit allen sechs Modulen, 28 Tage, zwei Seeds je Modus | 34 | 20 | 35 | 15 |

- Einlass, gemessen in 200 Läufen: stärkste Uhrstunde 3.581 bis 3.624, stärkste 60 Minuten 3.626 bis 3.650. Rechnerische Grenze 3.684: 3.600 und je Achse eine angefangene Kohorte zu 28. Vor dem Tor am Spitzentag in jedem Lauf höchstens 728 Personen, die Wartezone für 800 läuft an keiner Minute über
  (mit 1.800 je Stunde: 3.248 Personen, 314 Minuten am Tag über 800).
- Längste Wartezeit vor dem Tor: Spitzentag 12 Minuten, solange eingelassen wird, 61 im Einlassstopp (dann gehen die Gäste); Hauptsaison 16, Event 11, Nebensaison 5 Minuten (je 90 Tage).

| Tagesart | Besucher | höchster Stand | Zufriedenheit | Gastronomie | Shops |
|---|---|---|---|---|---|
| Spitzentag | 11.000 Andrang, 9.936 eingelassen | 9.979 | 91,2 | 19,35 € | 10,81 € |
| Hauptsaison | 8.500 | 8.551 | 96,1 | 22,71 € | 11,60 € |
| Event | 6.500 | 6.709 | 97,7 | 24,82 € | 10,34 € |
| Nebensaison | 3.500 | 3.839 | 97,7 | 27,66 € | 10,77 € |

- Ausgangswerte des Auftrags: 24 und 12 Euro. Am Spitzentag liegt die Gastronomie darunter, weil mittags die Plätze belegt sind. Mit 10.000 statt 5.900 Gästen um 12 Uhr finden mehr keinen Platz: Abzug für Hunger 3,2 statt 1,4 Punkte, Gastronomie 19,41 statt 20,70 € je Gast (Mittel aus 90 Tagen). Die Zufriedenheit steigt trotzdem um 2 Punkte, weil am Tor kaum noch jemand wartet.
- Restaurants, höchster Stand des Tages: in der Hauptsaison mittags 902 bis 999 Gäste, am Abend 1.140 bis 1.270 (60 Läufe); am Spitzentag 1.148 bis 1.302 (200 Läufe). Abendshow in der Hauptsaison: 1.715 Zuschauer am Hafenbecken.
- Umleitung am Schmugglertor: im Mittel 127 statt 270 Personen dort (12 bis 14 Uhr).
- Öffnungszeit am laufenden Tag geändert (acht Fälle zwischen 8 und 11 Uhr): in jedem 8.500 von 8.500 Besuchern.
- Räumung mit Entwarnung: 506 von 506 Hotelgästen sind nach 6 bis 12 Minuten wieder im Hotel.
- Räumung im Verbund, Tagesgäste (Casual): Alarm 12:00 mit 5.965 Gästen, Entwarnung 12:45, um 14:45 sind 7.085 im Park, vor dem Tor höchstens 2.548, längste Wartezeit 44 Minuten. Spitzentag mit 9.983: um 15:45 wieder 9.617, vor dem Tor höchstens 6.412 bei 1,64 Personen je m², längste Wartezeit 91 Minuten, 112 Gäste geben auf. Entwarnung 15:11 (Simulation, Alarm 14:00): nur Hotelgäste und neuer Einlass, 700 im Park.
- Figuren aus `sichtbar`: 6.677 gehende an zwei Tagen, 0 neben dem Pflaster, 0 Strecken bis zum nächsten Knick durch ein Haus.
- Zufällige Befehle: 2.520 Tage mit 52.155 Befehlen (je drei Tage am Stück, sinnvolle und unsinnige Werte, Stillstände, Moduswechsel, wechselnde Öffnung), 0 Verstöße, 0 Ausnahmen, 0 eingeschlossene Tagesgäste (gemessen vor der Erhöhung des Einlasses). Danach 24 Tage mit 617 Befehlen: 0 Verstöße, höchste Dichte 3,8.
- Rechenzeit je Tag auf dem geteilten Rechner (alle 32 Kerne ausgelastet): 36 bis 43 ms Prozessorzeit im Mittel aus 20 Tagen, nach der Uhr Mitte 40 bis 50 ms, einzelne Tage bis 184 ms.
  Der erste Tag nach dem Laden braucht 100 bis 350 ms (**nicht erreicht**, 50 ms). Der Test prüft das Mittel der Prozessorzeit aller Tage, nicht den schnellsten Lauf.
- `lage` 0,7 bis 1,0 ms, `sichtbar` 0,2 bis 0,6 ms. Zustand als JSON: leer 6 KB, am Spitzentag 212 KB.

## Annahmen des Moduls

| Nr. | Annahme | Ändern in |
|---|---|---|
| G1 | Notgassen: 1, 2, 5, 6, 7, 8 und 10 nach der Karte, 3 m breit. Für 3 und 4 hat die Karte keine innere Gasse (Außenwand des Hafenhotels): gerechneter Anschluss durch das Hotel. 9 endet auf der Karte im Betriebshof: ab dort gerechnet bis zum Verteilerplatz | `sim_gaeste.mjs`, Schritt 8 |
| G2 | Der Verteilerplatz hat keinen Umriss in der Karte: Rechteck 239/352 bis 291/384 in Feldern | `sim_gaeste.mjs`, `PLAETZE` |
| G3 | Kohorte 28; Familien 50, Paare 22, Gruppen 28 Prozent; Budget für Essen und Shops im Mittel 46, 58, 50 Euro; Aufenthalt im Mittel 400, 440, 470 Minuten | `P` |
| G4 | Spitzentag: 11.000 Tageskarten, 40 Prozent mehr Leute wollten eine: Wetter und Ruf zehren höchstens diesen Überhang auf, zum Listenpreis ist der Tag immer ausverkauft. Erst ein höherer Eintritt senkt die Zahl, und zwar umso eher, je weniger Überhang übrig ist. Ohne `leitung` rechnet das Modul nur mit dem Eintritt für Erwachsene: bis 75 Euro bleibt es bei 9.979 um 12 Uhr, bei 76 sind es 9.727. Man kommt früh, bis 12 Uhr 91,5 Prozent. An allen anderen Tagen Ankunft nach Kurve, bis 12 Uhr 72 Prozent. Letzter Einlass eine Stunde vor Schluss. Wer 90 Minuten vor dem Tor steht (60 bei Einlassstopp), geht | `einlass.js` `SPITZENTAG`, `P.kurve` |
| G5 | Einlass 3.600 je Stunde (Sebi, 29.12.2026; der Auftrag nennt 1.800). Für 10.000 um 12 Uhr braucht es von 9 bis 12 Uhr rund 3.170 je Stunde; 3.600 ist das Doppelte des Auftrags und lässt Luft, weil der Andrang nicht gleichmäßig kommt. Die drei Achsen bleiben, jede hat doppelt so viele Spuren: 2.400, 900 und 300 je Stunde; freie Achsen helfen aus. Nach dem Einlassstopp geht es weiter, sobald 200 Plätze frei sind | `einlass.js` `EINLASS_JE_STUNDE`, `P.achsen` |
| G6 | Gehtempo und Durchfluss nach üblichen Fußgängerwerten; im Stau schiebt die Menge mit 0,25 m/s nach | `netz.js` |
| G7 | Fahrzeit mit Ein- und Aussteigen je Fahrgeschäft 2 bis 12 Minuten, Reiz je Art von Gästen; Eiswand 120, Forschungslager 80 Plätze | `orte.js` |
| G8 | Sitzplätze ohne Angabe: 2,5 m² je Platz, Hotelbar 40; Shops 3 m² je Kunde; Toiletten 1,5 m² je Person; an einer Theke 3, an einem Stand 1,5 Gäste je Minute; Dauer, Preisanteil und Sättigung je Art der Gastronomie; eine Mahlzeit ist eine Portion | `orte.js`, `ANNAHMEN_ORTE`, `GASTRO_ART` |
| G9 | Premium-Zugang bekommt bis zu ein Fünftel der Plätze einer Bahn. In der Schlange stehen höchstens 12 Minuten Durchsatz: Nimmt Premium sein Fünftel, sind das genau 15 Minuten. Fällt der Durchsatz, darf Premium mehr als ein Fünftel nehmen | `P.premiumAnteil` |
| G10 | Räumung: 1 bis 2 Minuten, bis Gäste im Freien losgehen, 1 bis 3 in Häusern. Bahnen halten, die Fahrgäste kommen verteilt bis zum Zeitziel des Auftrags (8, 12, sonst 6 Minuten). Fluchttüren am Tor und Haustüren 2,4 m. Halle und Hotels haben eine Fluchttür in ihre Notgasse, höchstens 40 m vor dem Ausgang | `P.reaktion`, `P.hallentuer`, `AUFTRAG.bahnRaeumung` |
| G11 | Zufriedenheit: Grundwert 70, Zuschläge für Fahrten, Essen, Shop und Show, Abzüge für Warten, Gedränge, Hunger, Preis und Sauberkeit unter 90 Prozent | `P.basis`, `P.z…` |
| G16 | Gewitter: In die Hallen (Gießhalle, Turbinenhalle, Schmugglergrotte, Pyramide, Polarhalle) passt ein Drittel der Fläche bei einer Person je m², zusammen 8.192; ein Aufenthalt dauert 10 Minuten und wird verlängert, solange der Schutz gilt | `ANNAHMEN_ORTE.hallenAnteil`, `.hallenDauer` |
| G12 | Hotels: 2,2 Gäste je Zimmer, belegt nach `leitung.hotels`, ohne das Modul alle (506 Gäste). Höherer Eintritt senkt den Andrang (12 Prozent weniger je 10 Prozent mehr), nur ohne das Modul `leitung` | `P.zimmer`, `P.preisDehnung` |
| G13 | Öffnungszeiten der Betriebe, wo Detailbuch D keine nennt (Tabelle unten). Die Hotelbar bedient nur Hotelgäste. Shops, Infopunkte und Lounge 9 bis 20 Uhr, Toiletten immer | `orte.js`, `GASTRO` |
| G14 | Stillstand: Wartende gehen nach 20 Minuten, mit Wasser und Snacks nach 40. Nach 20 Minuten werden Fenster neu vergeben (Casual) oder wird gefragt (Simulation), nach 60 geben die Gäste selbst auf | `P.stillGeduld`, `P.fensterNeu`, `P.fensterGeduld` |
| G15 | Nach der Entwarnung gehen Hotelgäste vom Sammelplatz außen herum zum eigenen Eingang ihres Hotels: Luftlinie mal 1,3 in freiem Tempo. Wer während einer Räumung käme, kehrt um. Tagesgäste kommen zurück, wenn die Entwarnung vor 15 Uhr kommt und ihnen nach dem Weg noch mehr als eine Stunde bleibt: über eine Stunde verteilt, durch denselben Einlass, ohne zweites Ticket | `P.umweg`, `P.wiederBis`, `P.wiederIn`, `P.wiederRest` |
| G16 | Bei einer Räumung hält das Personal vor jedem Abschnitt auf, bevor er rot wird (Blockabfertigung): Bei 3,9 Personen je m² kommt niemand mehr hinein, bis vorn wieder Platz ist. Notgassen füllen sich weiter bis 5,4, sie leeren sich nach außen | `P.raeumDichte` |

**Öffnungszeiten im Modul** (G13; `leitung.betriebe` geht vor). Aus dem Detailbuch: Schluss von Kesselhaus und Dampfkessel, Schornstein-Lounge, Beginn der beiden Cafés, „mittags“ und „abends“ als Wort. Alles andere ist angenommen:
Kesselhaus 11:00 bis 22:00, Der Dampfkessel 10:00 bis 22:00, Schornstein-Lounge 7:00 bis 11:00 (bis 9:00 nur Hotelgäste), Hafenkneipe 11:00 bis 20:00, Kapitänskajüte 17:00 bis 23:00, Markthalle am Kai 10:00 bis 20:00,
Eiskiosk am Leuchtturm 9:00 bis 20:00, Tempelsaal 17:00 bis 20:00, Dschungelcamp 11:30 bis 20:00 (Pause 14:30 bis 17:00), Tempelbar 17:00 bis 20:00, Expeditionscafé 7:00 bis 20:00,
Forschungsstation 11:00 bis 23:00 (ab 17:00 nur Hotelgäste), Eisbar 12:00 bis 23:00, Polarimbiss und Forscherlunch 10:00 bis 20:00, Arktisches Café 7:00 bis 20:00, Hotelbar im Hafenhotel 17:00 bis 23:00 (nur Hotelgäste).

**Alle Konstanten** (`P` in `kern.js`, `ANNAHMEN_ORTE` in `orte.js`; ein Test prüft, dass keine fehlt)

| Bereich | Konstanten |
|---|---|
| Gäste | `P.kohorte` 28, `P.gruppe` 4/2/7, `P.anteil` 50/22/28 %, `P.budget` 46/58/50 €, `P.bleibt` 400/440/470 min, `P.zimmer` 2,2, `P.jahreskarte` 15 % |
| Ankunft | `P.kurve`, `P.achsen` 40/15/5 je Minute (Anteile 8/12, 3/12, 1/12 von `EINLASS_JE_STUNDE`), `P.letzterEinlass` 60 min vor Schluss, `P.geduldVorTor` 60 min, `P.geduldSchlange` 90 min, `P.einlassWieder` 200 Plätze, `P.preisDehnung` 1,2 |
| Bedürfnisse | `P.hungerVoll` 300 min, `P.wcAlle` 150 min, `P.pauseAlle` 150/210/190 min, `P.shopAnteil` 70 %, `P.showLust` 60 %, `P.showUmkreis` 70 m, `P.fahrtLust` 0,12, `P.abendLust` 0,2 (Hotelgast nach Parkschluss: Anteil je Entscheidung, der in Kneipe, Bar oder Restaurant seiner Welt sitzt, auf die Zimmerrechnung; ihr Hunger beginnt so, dass sie beim Aufwachen frühstücken), `P.preisWeg` 300 m je Preisaufschlag von 100 %, `P.thekeGeduld` 20 min |
| Schlangen | `P.premiumAnteil` 20 %, `P.rufTempo` 1,5-facher Durchsatz, `P.zusatz` 1,15, `P.zusatzDauer` 60 min, `P.stillWasser` 10 min, `P.stillGeduld` 20/40 min, `P.fensterNeu` 20 min, `P.fensterGeduld` 60 min |
| Wege | `P.umleitung` 6-fache Länge, `P.sperre` 50-fache Länge (nur Heimweg und Räumung), `P.meiden` 20 min |
| Räumung | `P.raeumDichte` 3,9 Personen je m², `P.reaktion` 2/3 min, `P.fluchttuer` 2,4 m, `P.haustuer` 2,4 m, `P.hallentuer` 40 m, `P.umweg` 1,3, `P.wiederBis` 15 Uhr, `P.wiederIn` 60 min, `P.wiederRest` 60 min |
| Zufriedenheit, Punkte | `P.basis` 70; Abzüge: `P.zKurz` 0,04 und `P.zLang` 0,25 je Minute Anstehen bis und ab 15 Minuten, `P.zStill` 0,5 je Minute Stillstand, `P.zTor` 0,1 je Minute vor dem Tor ab der elften, `P.zGelb` 0,15, `P.zRot` 0,8, `P.zHunger` 1,5, `P.zKeinPlatz` 0,5, `P.zFehlt` 8 (mal Anteil der Mahlzeit, der fehlt), `P.zFenster` 3, `P.zPreis` 3, `P.zEintritt` 20, `P.zSauber` 8 (unter `P.sauber` 90 %); Zuschläge: `P.zFahrt` 2,5 mal Reiz, `P.zEssen` 2, `P.zShow` 3, `P.zShop` 1, `P.zWasser` 3 |
| Regler | `P.verteilung` 41/36/9/9/5 % (Auftrag Kapitel 2) |
| Orte | `ANNAHMEN_ORTE.sitzflaeche` 2,5 m², `ANNAHMEN_ORTE.shopflaeche` 3 m², `ANNAHMEN_ORTE.wcflaeche` 1,5 m², `ANNAHMEN_ORTE.hotelbar` 40 Plätze, `ANNAHMEN_ORTE.theke` 3 und `ANNAHMEN_ORTE.stand` 1,5 Gäste je Minute, `ANNAHMEN_ORTE.shopDauer` 12, `ANNAHMEN_ORTE.wcDauer` 4, `ANNAHMEN_ORTE.hotelDauer` 60, `ANNAHMEN_ORTE.loungeDauer` 25, `ANNAHMEN_ORTE.infoDauer` 6 min, `ANNAHMEN_ORTE.infoPlaetze` 30, `ANNAHMEN_ORTE.hallenAnteil` ein Drittel, `ANNAHMEN_ORTE.hallenDauer` 10 min |

Ohne eigenen Namen im Code (`ausstatten`, `waehle`, `ankunft`, `tagBeginn`): Aufenthalt gestreut um ±25 %, Budget um ±30 %, Premium 1,6-faches und Hotelgäste 1,5-faches Budget; Hunger zum Essen
ab 50 % mittags, 80 % abends, sonst 90 %; ein Viertel der Hungrigen isst nach Parkschluss noch im Reich der Maschinen; Premium kommt ab 20 Minuten vor Öffnung zu zehnt alle 5 Minuten, VIP 30 Minuten nach Öffnung;
Hotelgäste stehen zwischen 7:00 und 8:40 Uhr auf; ein Shopkauf kostet das 1,5-fache des Preises, sieben von zehn kaufen einmal.

## Was fehlt

- Verlorenes Kind, Schatzsuche und Onride-Fotos sind keine Größen dieses Moduls. Rollstuhl und Kinderwagen gehen im selben Tempo.
- Fällt der Durchsatz einer Bahn, stehen Gäste länger als 15 Minuten an (Tabelle oben).
- Bei einem Stillstand bekommt, wer neu wählt, keinen Vorrang an der nächsten Bahn.
- Der Weg vom Ausgang zum Sammelplatz ist Luftlinie, außerhalb des Zauns gibt es kein Netz. Den Parkplatz rechnet das Modul nicht.
- Auf einem Handy ist die Rechenzeit nicht gemessen.
