# Park-Simulation: der Verbund (`js/park/sim/bund.js`)

Verdrahtet die sechs Rechenkerne nach dem Vertrag `docs/park/sim.md`. Rein: kein DOM, keine Uhr, kein Zugriff auf die Welt. Zusammensetzen im Spiel (`js/park/sim/index.js`, `js/park/simwelt.js`) macht ein anderes Paket.

## Benutzen

```js
const bund = alle({ PARK, modus, seed, stand, melde });   // stand: ein Speicherstand aus bund.speichern(), sonst neu
bund.tick({ tag, minute, dt: 1 });                         // einmal je Parkminute
```

| Aufruf | Wirkung |
|---|---|
| `alle(ctx)` | `ctx = { PARK, modus, seed?, stand?, melde?, lies?, zugestellt? }`. `modus` wird bei jedem Takt gelesen, umschalten geht jederzeit (Getter oder Feld ändern). `melde` bekommt jedes Ereignis mit `modul`, `tag`, `minute`. `lies('wetter')` darf `{ sorte, gewitterKm }` liefern, sonst gilt das Wetter der Simulation. `zugestellt` bekommt jeden weitergereichten Befehl mit Antwort |
| `bund.tick(t)` | taktet alle sechs, stellt dann zu; Rückgabe: Zahl der Befehle |
| `bund.lies(modul)` | Lage eines Moduls; `null` vor seinem ersten Takt |
| `bund.befehl(modul, b)` | Befehl des Spielers, Antwort `{ ok, text }` |
| `bund.pruefe()` | Verstöße aller sechs, mit Modulnamen davor |
| `bund.speichern()` | reines JSON; der Stand enthält auch, was noch zuzustellen ist |

## Reihenfolge

`leitung` (Besucherzahl, Preise, Zeiten) → `netze` (Strom, Wasser) → `sicherheit` → `betrieb` (Küchen, Personal) → `bahnen` → `gaeste` → zustellen.

Jedes Modul liest von den schon getakteten den Stand dieser Minute, von den späteren den der Minute davor. Zugestellt wird einmal am Ende des Takts. Der Briefkasten wird vorher geleert: Was ein Befehl auslöst, liegt schon im nächsten.
Deshalb gibt es keine Schleife, und kein Ereignis kommt doppelt an. Eine Wirkung über zwei Module braucht zwei Takte (zwei Parkminuten).

## Tabelle 1: Ereignis → Befehl (`BUND`)

| Von | Ereignis | An | Befehl |
|---|---|---|---|
| `bund` | `bund-tag` (Tagesbeginn) | `netze` | `wetter` nach der Tagessorte (`WETTER`) |
| `bund` | `bund-tag` | `gaeste` | `tore`: gleicht Tore ab, die `sicherheit` beim Einstieg schon geschlossen hat |
| `leitung` | `leitung-befehl` | Zielmodul | der Befehl selbst (Parkleiter, Stellvertreter, Automatik); bei einem Störfall mit dem Schritt, zu dem gefragt war |
| `gaeste` | `gaeste-wartende`, `gaeste-fenster` (nur Simulation) | `leitung` | `vorlage`: Wasser verteilen? Zeitfenster neu vergeben? Hat die Zentrale die Bahn gestoppt, fragt ihr eigener Ablauf |
| `bahnen` | `bahnen-offen` | `leitung` | `erledigt`: Die beiden Fragen sind vom Tisch |
| `sicherheit` | `sicherheit-tor` | `gaeste` | `tore` |
| `sicherheit` | `sicherheit-umleitung`, `-umleitung-ende` | `gaeste` | `umleiten` an, aus |
| `sicherheit` | `sicherheit-zeitfenster-neu` | `gaeste` | `fenster` |
| `sicherheit` | `sicherheit-wasser-snacks` | `gaeste`, `betrieb` | `wasser`; `aktion` mit so vielen Portionen, wie dort anstehen |
| `sicherheit` | `sicherheit-schutz-suchen`, `-schutz-ende` | `gaeste` | `schutz` an, aus |
| `sicherheit` | `sicherheit-evakuierung` | `gaeste` | `raeumung` |
| `sicherheit` | `sicherheit-park-offen`, `-raeumung-ende` | `gaeste` | `entwarnung` (die zweite nur, wenn noch eine Räumung läuft) |
| `sicherheit` | `sicherheit-stromausfall`, `-strom-zurueck` | `netze` | `stoerung` `netz`, dasselbe mit `ende`; nichts, wenn `netze` den Ausfall selbst gemeldet hat |
| `sicherheit` | `sicherheit-rohrbruch`, `-rohrbruch-behoben` | `netze` | `stoerung` `rohrbruch` an dem Gangstück; erst mit dem Fund, nicht schon beim ersten Alarm |
| `sicherheit` | `sicherheit-kaelte-ausfall`, `-kaelte-zurueck` | `netze` | `stoerung` `anlage` Kälte A oder B |
| `sicherheit` | `sicherheit-folge` | `betrieb` | `verderb` (verschleppter Stromausfall) oder `gang` zu (verschleppter Rohrbruch) |
| `sicherheit` | `sicherheit-folge-ende` | `betrieb` | `gang` auf, um 20:00 Uhr |

Kein Befehl: `sicherheit-fernstopp` und `-freigabe`. `bahnen` und `gaeste` lesen `sicherheit.gestoppt`; als Befehl entstünde eine zweite Sperre, die niemand löst. `betrieb` und `netze` wirken auf die anderen nur über ihre Lage.

## Tabelle 2: Lage → Leser (`LESEN`)

| Von | Feld | Liest | Wozu |
|---|---|---|---|
| `leitung` | `oeffnung.von` | `bahnen` | Öffnung und Schluss der Fahrgeschäfte |
| `leitung` | `oeffnung.von` | `gaeste` | Einlass und Heimweg |
| `leitung` | `preise.erwachsene` | `gaeste` | Zufriedenheit mit dem Preis |
| `leitung` | `preise.gastro` | `gaeste` | Ausgaben beim Essen |
| `leitung` | `preise.shop` | `gaeste` | Ausgaben in den Shops |
| `leitung` | `betriebe.*.faktor` | `gaeste` | Preisniveau je Betrieb |
| `leitung` | `betriebe.*.von` | `gaeste` | Öffnungszeit je Betrieb |
| `leitung` | `einlassgrenze` | `gaeste` | Einlassstopp |
| `leitung` | `kontingent.premium.plaetze` | `gaeste` | Premium-Zugang |
| `leitung` | `gaeste.erwartet` | `gaeste` | Besucherzahl des Tages |
| `leitung` | `tagart` | `gaeste` | Art des Tages |
| `leitung` | `hotels.hafenhotel.belegt` | `gaeste` | Hotelgäste nach belegten Zimmern |
| `leitung` | `hotels.polarhotel.belegt` | `betrieb` | Hotelwäsche nach belegten Zimmern |
| `leitung` | `wetter` | `sicherheit` | Gewittertag |
| `netze` | `fahrgeschaefte.*.frei` | `bahnen` | Strom, Wasser und Antrieb da |
| `netze` | `ortOhneStrom` | `betrieb` | Küche ohne Strom |
| `netze` | `gaengeGesperrt` | `betrieb` | Umleitung im Servicegang |
| `netze` | `strom.ok` | `sicherheit` | Störfall Stromausfall |
| `netze` | `strom.quelle` | `sicherheit` | Ganzer Park ohne Netz oder nur ein Kabel |
| `netze` | `kaelte.ok` | `sicherheit` | Störfall Kälteanlage |
| `netze` | `wartung.ausgefallen` | `leitung` | Entscheidung: Reparatur |
| `sicherheit` | `gestoppt` | `bahnen` | Stopp und Freigabe der Zentrale |
| `sicherheit` | `gestoppt` | `gaeste` | Fahrgeschäft steht |
| `sicherheit` | `ablaeufe` | `gaeste` | Gewitter: keine Zusatzabfertigung |
| `sicherheit` | `ablaeufe` | `leitung` | Entscheidung: Störfall |
| `sicherheit` | `zufriedenheit` | `leitung` | Punkte des Tages |
| `sicherheit` | `gangSperren` | `betrieb` | Umleitung im Servicegang |
| `betrieb` | `stationen.*.ist` | `bahnen` | Bedienstand besetzt |
| `betrieb` | `stationen.*.ist` | `leitung` | Entscheidung: Springer |
| `betrieb` | `betriebe.*.satz` | `gaeste` | Anteil der Bestellungen, der auf den Teller kommt (Ware und Köpfe) |
| `betrieb` | `betriebe.*.ohneStrom` | `gaeste` | Küche kalt: Hier isst gerade niemand |
| `betrieb` | `betriebe.*.ausverkauft` | `leitung` | Essen aus |
| `betrieb` | `vorschlaege` | `leitung` | Entscheidung: Bestellung |
| `betrieb` | `sauberkeit` | `gaeste` | Zufriedenheit mit der Sauberkeit |
| `bahnen` | `fahrgeschaefte.*.status` | `gaeste` | Fahrgeschäft fährt oder steht |
| `bahnen` | `fahrgeschaefte.*.proStunde` | `gaeste` | Tempo der Schlange |
| `bahnen` | `fahrgeschaefte.*.status` | `sicherheit` | Störfall Bahnstillstand |
| `bahnen` | `fahrgeschaefte.*.status` | `netze` | Last der Antriebe |
| `bahnen` | `fahrgeschaefte.*.status` | `leitung` | Entscheidung: Neustart oder Räumung |
| `gaeste` | `orte.*.schlange` | `bahnen` | Auslastung der Züge |
| `gaeste` | `imPark` | `sicherheit` | Personenzählung, bei einer Räumung bis zum letzten Gast |
| `gaeste` | `wege.*.dichte` | `sicherheit` | Störfall überfüllte Gasse |
| `gaeste` | `essen` | `betrieb` | Portionen je Minute |
| `gaeste` | `bereiche.*.personen` | `betrieb` | Schmutz, Abfall und Toiletten |
| `gaeste` | `hunger` | `leitung` | Zufriedenheit |

Ein Test prüft beide Tabellen gegen die Module: Ereignis, Befehl und Feld gibt es wirklich.

## Lücken, die erst im Zusammenspiel auffielen

| Fall | Vorher | Jetzt |
|---|---|---|
| Cafés ab 7:00 Uhr | Tore bis 8:30 Uhr zu, das Hafenhotel ohne Frühstück | Tore zwischen den Welten ab 7:00 Uhr offen, das Tor zum Eingang ab 8:30 Uhr; bis 8:30 Uhr sitzen in jedem der drei Cafés zugleich bis zu 28 Gäste |
| Stromausfall | Küchen kochten weiter; in den Zügen saßen Gäste fest | Küchen ohne Strom sind kalt und zu, das Evakuierungsteam holt die Gäste aus den Zügen, danach öffnet beides wieder |
| Ein Kabel durch | die Zentrale rief den Stromausfall des ganzen Parks aus | nur die Orte an diesem Kabel stehen (Schnitt vor der Pyramide: zwei Bahnen, zwei Küchen) |
| Gewitter | Gäste blieben im Regen | 9 Außenbahnen zu, bis zu 5.146 Gäste in den fünf Hallen, danach gehen sie wieder hinaus |
| Räumung | „Park leer“ nach Formel, rund 700 Gäste noch fast eine Stunde in den Bahnen | Züge in 7 bis 8 Minuten leer; kontrolliert wird erst, wenn der letzte Gast draußen ist |
| Fehlende Ware | Gast zahlte und war satt | nur was auf den Teller kommt, steht auf der Rechnung; der Rest kostet Zufriedenheit |
| Bahn geschlossen | Schlange und Zeitfenster blieben 20 Minuten | sofort frei, die Gäste stellen sich woanders an (Volldampf zu: dort im Mittel 185 Wartende mehr) |
| 20:00 Uhr | zweite Pumpe aus, Wasserfahrten standen jeden Abend mit etwa 250 Gästen | beide Pumpen laufen, bis die letzte Wasserfahrt steht |
| Späte Antwort | eine Antwort des Stellvertreters traf die nächste Frage desselben Störfalls | gilt nur für den Schritt, zu dem gefragt war |
| Hotels | alle Zimmer immer belegt | Hotelgäste und Hotelwäsche nach der Belegung aus `leitung` |
| Fragen der Wartenden | in der Simulation nur ein Ereignis, niemand konnte antworten | liegen beim Parkleiter, die Antwort kommt bei den Gästen an |
| Karten und Zulauf | Kesselhaus, Tempelsaal und Eisbar ständig ausverkauft | Ware folgt dem gemessenen Zulauf, ein Andrang steht bis zu 20 Minuten als Bon an |

## Messwerte

Rechner unter Fremdlast, Node 22. `node --test test/park/sim-bund.test.mjs` misst alles neu.

| Größe | Casual | Simulation, ohne eine einzige Entscheidung |
|---|---|---|
| ein Takt aller sechs samt Zustellung, im Mittel über 28 Tage (dt 1) | 0,42 ms, allein auf dem Rechner 0,33 ms; bei 96 bis 99 % Fremdlast 0,85 ms | 0,40 ms; allein 0,31 ms; unter Fremdlast 0,74 bis 0,84 ms |
| 28 Tage in Minutenschritten | 16,7 s (unter Fremdlast 26,4 s) | 16,0 s (25,0 s) |
| Speicherstand, höchster Wert (15:00 Uhr) | 159 kB | 166 kB |
| Verstöße in `pruefe()`, Seeds 1 bis 3, stündlich geprüft | 0 | 0 |
| Gäste je Tag, Seeds 1 / 2 / 3 | 8.118 / 8.051 / 8.424 | 7.263 / 7.056 / 7.444 |
| Zufriedenheit (`leitung`), Mittel | 98,3 / 98,4 / 98,5 | 72,6 / 69,1 / 70,2 |
| Zufriedenheit, schwächster Tag | 94 / 95 / 95 | 68 / 58 / 63 |
| letzter Tag: Gäste | 10.165 / 10.068 / 10.359 | 10.134 / 8.526 / 10.140 |
| letzter Tag: offene Fahrgeschäfte um 15:00 Uhr | 13 / 14 / 14 | 12 / 14 / 13 |

Beantwortet der Parkleiter in der Simulation jede Frage sofort (Seed 1, 28 Tage, 28 Fragen je Tag): Zufriedenheit 96,9, schwächster Tag 94, 8.089 Gäste je Tag. Ohne ihn sind es 18 bis 46 Fragen am Tag, die der Stellvertreter übernimmt.

Seed 1 läuft mit dt 1, Seed 2 und 3 mit dt 5. Ein Tag mit dt 1, 5 und 30: 7.225, 7.221 und 7.221 Gäste, Zufriedenheit der Gäste 96,9, 96,4 und 96,7.

**Störfälle**, je einmal um 12:00 Uhr ausgelöst. „Normal“: Ablauf beendet, Netze gesund, keine Küche kalt, niemand auf der Flucht, höchstens eine Bahn weniger offen als vorher.

| Störfall | Es reagieren | Normal nach (Casual / Simulation) |
|---|---|---|
| Verlorenes Kind | sicherheit | 15 / 23 Minuten |
| Bahnstillstand | sicherheit, bahnen, gaeste, betrieb | 18 / 33 |
| Medizinischer Notfall | sicherheit | 26 / 36 |
| Gewitter | sicherheit, bahnen, gaeste | 71 / 80 |
| Stromausfall | sicherheit, netze, bahnen, betrieb, gaeste | 61 / 61 |
| Rohrbruch | sicherheit, netze, bahnen, betrieb, gaeste | 141 / 178 |
| Kälteausfall | sicherheit, netze | 81 / 89 |
| Volle Gasse | sicherheit, gaeste | 16 / 26 |
| Räumung (es brennt wirklich) | sicherheit, bahnen, gaeste | 60 / 86 |

Räumung um 14:00 Uhr mit 7.421 (Casual) und 7.533 Gästen (Simulation): Alarm Rot 14:05 / 14:20, Züge leer 14:12 / 14:28, Park leer 14:18 / 14:34, wieder offen 14:47 / 15:13.

## Ein gewöhnlicher Tag

Mittwoch, 3.2.2027, Seed 1, Schnee, minus ein Grad. Beide Spalten sind mitgeschrieben, nicht erfunden.

| Uhrzeit | Casual | Simulation, der Parkleiter rührt sich nicht |
|---|---|---|
| 0:00 | 429 Hotelgäste schlafen, 25 Krankmeldungen für heute | 383 Hotelgäste; in den Bewertungen steht der Bahnstillstand von gestern |
| 1:00 bis 2:00 | Nachtübung an der Sturmbucht, Drohnenrunde, Evakuierungsübung der Nachtschicht | dasselbe |
| 5:00 bis 5:29 | Lieferung an der Rampe: 43 Posten, einer zu knapp, alles eingelagert | dasselbe |
| 6:40 | Vier Stationen fehlt jemand. Vier Springer gehen los | Fünf Fragen auf dem Tisch: Wer springt ein? |
| 6:50 | Kantinenessen unter Meldebestand, ist bestellt | dieselbe Frage bleibt bis 8:50 Uhr liegen |
| 7:00 | Tore zwischen den Welten auf, Frühstück in drei Cafés | dasselbe; um 7:10 Uhr schickt der Stellvertreter die Springer |
| 8:30 | Rundgang, das Tor zum Eingang geht auf | dasselbe, Zufriedenheit 96 |
| 9:00 | Das Stahltor öffnet, 13 von 14 Fahrgeschäften fahren, die Wildwasserbahn folgt um 9:33 Uhr | alle 14 fahren, Zufriedenheit 95 |
| 9:45 | Die Legende des Nordlichts steht, niemand an Bord. Zentrale lässt neu starten, 10:14 Uhr offen | dieselbe Bahn steht, 42 Gäste an Bord. Zwei Fragen laufen ab, die Fahrgäste werden unruhig, 10:22 Uhr fährt sie wieder |
| 10:25 | Ein Kind ist weg, nach 15 Minuten zurück bei den Eltern | nach 23 Minuten; die Eltern haben selbst gesucht. Zufriedenheit 78 |
| 12:00 | 5.850 Gäste, Mittagsspitze, mobile Stände | 5.336 Gäste |
| 13:10 | Schichtwechsel, vier Springer | vier Fragen; der Stellvertreter schickt zwei davon in die Verwaltung |
| 15:00 | 7.670 Gäste, der höchste Stand | 6.726 Gäste; an zwei Bahnen fehlt jemand, Hilfe kommt 15:30 Uhr |
| 18:00 | Laternen und Feuerschalen | dasselbe |
| 18:29 | Hafenrundfahrt steht 30 Minuten, der Bedienstand ist leer. Wasser, Snacks, neue Zeitfenster | dasselbe; zwei Fragen (Wasser? Neue Zeitfenster?) bleiben liegen, bis sie um 18:59 Uhr wieder fährt |
| 19:30 | Abendshow, 1.830 Zuschauer | 1.814 Zuschauer |
| 20:00 | Parkschluss, Tore zwischen den Welten zu | dasselbe |
| 20:15 bis 21:02 | Nachschub in die vier Teillager, Müll auf dem Rückweg, 21 Artikel bestellt | Nachschub dasselbe, bestellt wird erst um 22:30 Uhr |
| 22:59 | Tagesbericht: 7.648 Gäste, 709.998 Euro, Zufriedenheit 100 | 6.808 Gäste, 632.898 Euro, Zufriedenheit 78 |

Casual: Der Tag läuft, gemeldet wird, was geschehen ist. Simulation: im Mittel rund 30 Fragen am Tag. Wer sie gleich beantwortet, liegt auf dem Stand von Casual (Messwert oben); sonst entscheidet nach der Frist der Stellvertreter, und jede Frist kostet Zufriedenheit. Zu ist der Park nie.

## Offene Punkte aus den Berichten

| Punkt | Stand |
|---|---|
| Abnahmepunkt 17, Bereitschaft in 60 Sekunden | **im Park erreicht, solange er offen ist**: je Raum steht ein Trupp in Zivil draußen (Annahme S33), 100 % von 17.011 Feldern, höchstens 60 s. Nicht erreicht: nachts 86,0 %, höchstens 82 s; Umland zu jeder Zeit |
| Drei Zeitziele der Evakuierung | **erreicht, wenn das Team frei ist**: mehr Kräfte an der Volldampf (5,4 von 6 Minuten), der Rache der Inka (5,9) und dem Leuchtturm (6,0), dort dazu der Notablass (S34). Mit vier Kräften bleiben sie darüber |
| Zweiter Launch der Volldampf | **45 auf 97 km/h**, mit einem kurzen Schub davor, den der Auftrag nicht nennt. Ohne ihn 38,5 km/h: Die Höhe der Dächer lässt nicht mehr zu |

## Was fehlt

- `js/park/sim/index.js` und `js/park/simwelt.js` benutzen `bund.js` noch nicht; im Spiel ist der Verbund nicht gelaufen. Rechenzeit auf einem Handy ist nicht gemessen.
- Verschleiß der 14 Fahrgeschäfte wird doppelt geführt: `bahnen` und `netze` haben je eine eigene Akte und einen eigenen Ausfall. Der Strom- oder Antriebsausfall aus `netze` hält die Bahn über `frei`, die Akten gleichen sich nicht ab.
- `bahnen` und `sicherheit` rechnen die Dauer einer Räumung mit eigenen Annahmen (Volldampf 3,5 gegen 5,4 Minuten). Im Ablauf gilt `sicherheit`.
- Nach einer Räumung kommen Tagesgäste nicht zurück, nur Hotelgäste. Am selben Tag füllt nur noch neuer Einlass den Park.
- An Spitzentagen sind Dampfkessel, Kesselhaus und Kapitänskajüte spätabends ausverkauft.
- Zugestellt wird nach dem Takt: Ein Befehl wirkt eine Schrittweite später. Mit dt 1 ist das eine Parkminute, mit dt 30 eine halbe Stunde. Störfälle sind mit dt 1 gemessen.
- Die neun Störfälle sind einzeln geprüft, nicht jede Paarung. Stromausfall und Gewitter am selben Tag kommen in den 28-Tage-Läufen nur vor, wenn der Plan sie so würfelt.

## Prüfen

`node --test test/park/sim-bund.test.mjs` (26 Tests, eine bis drei Minuten je nach Last).
