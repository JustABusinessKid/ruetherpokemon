# Park-Simulation: der Verbund (`js/park/sim/bund.js`)

Verdrahtet die sechs Rechenkerne nach dem Vertrag `docs/park/sim.md`. Rein: kein DOM, keine Uhr, kein Zugriff auf die Welt. Im Spiel taktet ihn die Brücke `js/park/simwelt.js` über `js/park/sim/index.js` (`docs/park/welt.md`, „Brücke zur Simulation“).

## Benutzen

```js
const bund = alle({ PARK, modus, seed, stand, melde });   // stand: ein Speicherstand aus bund.speichern(), sonst neu
bund.tick({ tag, minute, dt: 1 });                         // einmal je Parkminute
```

| Aufruf | Wirkung |
|---|---|
| `alle(ctx)` | `ctx = { PARK, modus, seed?, stand?, melde?, lies?, zugestellt? }`. `modus` wird bei jedem Takt gelesen, umschalten geht jederzeit (Getter oder Feld ändern). `melde` bekommt jedes Ereignis mit `modul`, `tag`, `minute`. `lies('wetter')` darf `{ sorte, gewitterKm }` liefern, sonst gilt das Wetter der Simulation; wer es vorgibt, löst auch den Ablauf Gewitter selbst aus. `minute` ist immer ganz. `zugestellt` bekommt jeden weitergereichten Befehl mit Antwort |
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
| `bund` | `bund-tag` (Tagesbeginn), `bund-wetter` (das Wetter schlägt mitten am Tag um) | `netze` | `wetter` nach der Sorte (`WETTER`) |
| `bund` | `bund-tag` | `gaeste` | `tore`: gleicht Tore ab, die `sicherheit` beim Einstieg schon geschlossen hat |
| `leitung` | `leitung-befehl` | Zielmodul | der Befehl selbst; an `sicherheit` dazu, wer entschieden hat (`durch`: Parkleiter, Stellvertreter, Betriebsleiter), und bei einem Störfall der Schritt, zu dem gefragt war |
| `gaeste` | `gaeste-wartende`, `gaeste-fenster` (nur Simulation) | `leitung` | `vorlage`: Wasser verteilen? Zeitfenster neu vergeben? Hat die Zentrale die Bahn gestoppt, fragt ihr eigener Ablauf |
| `bahnen` | `bahnen-offen` | `leitung` | `erledigt`: Die beiden Fragen sind vom Tisch |
| `sicherheit` | `sicherheit-tor` | `gaeste` | `tore` |
| `sicherheit` | `sicherheit-umleitung`, `-umleitung-ende` | `gaeste` | `umleiten` an, aus |
| `sicherheit` | `sicherheit-zeitfenster-neu` | `gaeste` | `fenster` |
| `sicherheit` | `sicherheit-wasser-snacks` | `gaeste`, `betrieb` | `wasser`; `aktion` mit so vielen Portionen, wie dort anstehen |
| `sicherheit` | `sicherheit-schutz-suchen`, `-schutz-ende` | `gaeste` | `schutz` an, aus |
| `sicherheit` | `sicherheit-evakuierung` | `gaeste` | `raeumung` |
| `sicherheit` | `sicherheit-park-offen`, `-raeumung-ende` | `gaeste` | `entwarnung` (die zweite nur, wenn noch eine Räumung läuft) |
| `sicherheit` | `sicherheit-stromausfall`, `-strom-zurueck` | `netze` | `stoerung` `netz`, dasselbe mit `ende`; nichts, wenn der Park schon nicht mehr am Netz hängt (`strom.quelle`) |
| `sicherheit` | `sicherheit-rohrbruch`, `-rohrbruch-behoben` | `netze` | `stoerung` `rohrbruch` an dem Gangstück; erst mit dem Fund, nicht schon beim ersten Alarm |
| `sicherheit` | `sicherheit-kaelte-ausfall`, `-kaelte-zurueck` | `netze` | `stoerung` `anlage` Kälte A oder B |
| `sicherheit` | `sicherheit-folge` | `betrieb` | `verderb` (verschleppter Stromausfall) oder `gang` zu (verschleppter Rohrbruch) |
| `sicherheit` | `sicherheit-folge-ende` | `betrieb` | `gang` auf, nach Parkschluss |

Kein Befehl: `sicherheit-fernstopp` und `-freigabe`. `bahnen` und `gaeste` lesen `sicherheit.gestoppt`; als Befehl entstünde eine zweite Sperre, die niemand löst. `betrieb` und `netze` wirken auf die anderen nur über ihre Lage.

## Tabelle 2: Lage → Leser (`LESEN`)

| Von | Feld | Liest | Wozu |
|---|---|---|---|
| `leitung` | `oeffnung` | `bahnen` | Öffnung und Schluss der Fahrgeschäfte |
| `leitung` | `oeffnung` | `gaeste` | Einlass und Heimweg |
| `leitung` | `oeffnung` | `sicherheit` | Rundgang, Tore, Streife, Tagdienst, Durchsagen, Reparatur nach Parkschluss |
| `leitung` | `oeffnung` | `betrieb` | Rundgang, Takt der Reinigung, Nachschub, Ende der Spätschicht |
| `leitung` | `preise.erwachsene` | `gaeste` | Zufriedenheit mit dem Preis |
| `leitung` | `preise.gastro` | `gaeste` | Ausgaben beim Essen |
| `leitung` | `preise.shop` | `gaeste` | Ausgaben in den Shops |
| `leitung` | `betriebe.*.faktor` | `gaeste` | Preisniveau je Betrieb |
| `leitung` | `betriebe.*.von` | `gaeste` | Öffnungszeit je Betrieb |
| `leitung` | `betriebe.*.bis` | `gaeste` | Schluss je Betrieb |
| `leitung` | `betriebe.*.von` | `betrieb` | Öffnungszeit der Küche |
| `leitung` | `betriebe.*.bis` | `betrieb` | Schluss der Küche, so lange bleibt ihre Spätschicht |
| `leitung` | `einlassgrenze` | `gaeste` | Einlassstopp |
| `leitung` | `kontingent.premium.plaetze` | `gaeste` | Premium-Zugang |
| `leitung` | `kontingent.vip.plaetze` | `gaeste` | VIP-Begleitung |
| `leitung` | `tag` | `gaeste` | Zu welchem Tag die Besucherzahl gehört |
| `leitung` | `gaeste.erwartet` | `gaeste` | Besucherzahl des Tages |
| `leitung` | `gaeste.nachfrage` | `gaeste` | Besucherzahl nach einer Preisänderung mitten am Tag |
| `leitung` | `tagart` | `gaeste` | Art des Tages |
| `leitung` | `tagart` | `betrieb` | Mehr Ware in den Küchen an Spitzentagen |
| `leitung` | `hotels.*.belegt` | `gaeste` | Hotelgäste nach belegten Zimmern |
| `leitung` | `hotels.*.belegt` | `betrieb` | Hotelwäsche nach belegten Zimmern |
| `leitung` | `wetter` | `sicherheit` | Gewittertag (als eigene Lage „wetter“) |
| `netze` | `fahrgeschaefte.*.frei` | `bahnen` | Strom, Wasser und Antrieb da |
| `netze` | `fahrgeschaefte.*.strom`, `fahrgeschaefte.*.wasser` | `bahnen` | Grund des Stillstands |
| `netze` | `ortOhneStrom` | `betrieb` | Küche ohne Strom |
| `netze` | `gaengeGesperrt` | `betrieb` | Umleitung im Servicegang |
| `netze` | `strom.ok` | `sicherheit` | Störfall Stromausfall |
| `netze` | `strom.quelle` | `sicherheit` | Ganzer Park ohne Netz oder nur ein Kabel |
| `netze` | `kaelte.ok` | `sicherheit` | Störfall Kälteanlage |
| `netze` | `anlagen.*.verschleiss` | `sicherheit` | Störfälle des Tages: mehr Verschleiß, mehr Ausfälle |
| `netze` | `wartung.ausgefallen` | `leitung` | Entscheidung: Reparatur |
| `netze` | `wartung.faellig` | `leitung` | Entscheidung: Wartung |
| `netze` | `wartung.schaeden` | `leitung` | Entscheidung: Reparatur an einer Leitung |
| `netze` | `strom.ok`, `notstrom.ok`, `kaelte.ok`, `waerme.ok`, `wasser.ok`, `trinkwasser.ok`, `daten.ok`, `wlan.ok` | `leitung` | Netz gestört: kostet Zufriedenheit |
| `sicherheit` | `gestoppt` | `bahnen` | Stopp und Freigabe der Zentrale |
| `sicherheit` | `gestoppt` | `gaeste` | Fahrgeschäft steht |
| `sicherheit` | `gestoppt` | `leitung` | Nach dem Neustart fragt der Ablauf der Zentrale, nicht die Leitung |
| `sicherheit` | `ablaeufe` | `gaeste` | Gewitter: keine Zusatzabfertigung |
| `sicherheit` | `ablaeufe` | `leitung` | Entscheidung: Störfall |
| `sicherheit` | `alarmstufe` | `leitung` | Zufriedenheit bei Gelb und Rot |
| `sicherheit` | `alarmEmpfohlen` | `leitung` | Entscheidung: Alarmstufe zurücknehmen |
| `sicherheit` | `zufriedenheit` | `leitung` | Punkte des Tages |
| `sicherheit` | `gaengeGesperrt` | `betrieb` | Umleitung im Servicegang |
| `betrieb` | `stationen.*.ist` | `bahnen` | Bedienstand besetzt |
| `betrieb` | `stationen.*.soll`, `stationen.*.ist`, `stationen.*.pause` | `gaeste` | Küche ohne Personal: Hier isst niemand |
| `betrieb` | `stationen` | `leitung` | Entscheidung: Springer |
| `betrieb` | `betriebe.*.satz` | `gaeste` | Anteil der Bestellungen, der auf den Teller kommt (Ware und Köpfe) |
| `betrieb` | `betriebe.*.ohneStrom` | `gaeste` | Küche kalt: Hier isst gerade niemand |
| `betrieb` | `betriebe.*.vonHand` | `gaeste` | Von Hand geschlossen |
| `betrieb` | `betriebe.*.ausverkauft` | `leitung` | Nur Küchen mit einer Karte zählen beim Essen |
| `betrieb` | `betriebe.*.satz` | `leitung` | Essen aus: Anteil, der fehlt |
| `betrieb` | `betriebe.*.ohneStrom` | `leitung` | Essen aus: Küche kalt |
| `betrieb` | `lager` | `leitung` | Essen aus, wenn keine Küche meldet |
| `betrieb` | `vorschlaege` | `leitung` | Entscheidung: Bestellung |
| `betrieb` | `sauberkeit` | `gaeste` | Zufriedenheit mit der Sauberkeit |
| `betrieb` | `sauberkeit` | `leitung` | Zufriedenheit mit der Sauberkeit |
| `betrieb` | `toiletten` | `leitung` | Überfällige Toiletten zählen als schmutzig |
| `bahnen` | `fahrgeschaefte.*.status` | `gaeste` | Fahrgeschäft fährt oder steht |
| `bahnen` | `fahrgeschaefte.*.proStunde` | `gaeste` | Tempo der Schlange |
| `bahnen` | `fahrgeschaefte.*.status` | `sicherheit` | Störfall Bahnstillstand |
| `bahnen` | `fahrgeschaefte.*.festsitzend` | `sicherheit` | Stillstand mit Gästen an Bord: Dann führt die Zentrale den Ablauf |
| `bahnen` | `fahrgeschaefte.*.anBord` | `sicherheit` | Zahl der Gäste im Ablauf Bahnstillstand |
| `bahnen` | `fahrgeschaefte.*.defekt`, `fahrgeschaefte.*.grund` | `sicherheit` | Ursache im Ablauf Bahnstillstand |
| `bahnen` | `fahrgeschaefte.*.sensoren.verschleiss` | `sicherheit` | Störfälle des Tages: mehr Verschleiß, mehr Ausfälle |
| `bahnen` | `fahrgeschaefte.*.status` | `netze` | Last der Antriebe |
| `bahnen` | `fahrgeschaefte.*.sensoren.verschleiss` | `netze` | Wartungsplan: Den Verschleiß der Fahrgeschäfte zählt nur `bahnen` |
| `bahnen` | `fahrgeschaefte.*.status` | `leitung` | Entscheidung: Neustart oder Räumung |
| `bahnen` | `fahrgeschaefte.*.grund` | `leitung` | Warnung: warum die Bahn steht |
| `bahnen` | `fahrgeschaefte.*.wartung` | `leitung` | Entscheidung: Wartung |
| `bahnen` | `fahrgeschaefte.*.festsitzend` | `leitung` | Evakuieren steht nur zur Wahl, wenn jemand festsitzt |
| `bahnen` | `fahrgeschaefte.*.wartezeit` | `leitung` | Zufriedenheit: Wartezeiten |
| `gaeste` | `orte.*.schlange` | `bahnen` | Auslastung der Züge |
| `gaeste` | `orte.*.wartezeit` | `bahnen` | Wartezeit an der Bahn: `bahnen` nennt die Zahl der Gästezählung, keine eigene |
| `gaeste` | `imPark` | `sicherheit` | Personenzählung, bei einer Räumung bis zum letzten Gast |
| `gaeste` | `wege.*.dichte` | `sicherheit` | Störfall überfüllte Gasse |
| `gaeste` | `essen` | `betrieb` | Portionen je Minute |
| `gaeste` | `imPark` | `betrieb` | Hunger, solange gaeste keine Portionen nennt |
| `gaeste` | `bereiche.*.personen` | `betrieb` | Schmutz, Abfall und Toiletten |
| `gaeste` | `schutz.an` | `betrieb` | Bei Gewitter fällt die Abendshow aus |
| `gaeste` | `raeumung` | `betrieb` | Bei einer Räumung fällt die Abendshow aus |
| `gaeste` | `tag`, `imPark`, `gekommen`, `vorDemTor`, `eingelassen`, `abgewiesen`, `gegangen`, `kommenNoch`, `hoechststand`, `einlass` | `leitung` | Gästezählung am Tor |
| `gaeste` | `umsatz` | `leitung` | Umsatz von Gastronomie und Shops |
| `gaeste` | `hunger` | `leitung` | Zufriedenheit |
| `gaeste` | `gedraenge.jetzt.dichte` | `leitung` | Zufriedenheit: Gedränge |
| `gaeste` | `orte.*.typ`, `orte.*.wartezeit` | `leitung` | Wartezeit, wenn bahnen keine nennt |

`*` steht für jeden Eintrag; ein Feld ohne weitere Ebene steht für alles darunter. Ein Test liest mit: Jede Zeile wird von ihrem Leser gelesen, und was ein Modul beim Namen nennt, steht hier. Ein zweiter prüft, dass es Ereignis und Befehl wirklich gibt.

**Wer zählt?** Gäste am Tor, im Park und den Umsatz von Gastronomie und Shops zählt `gaeste`; `leitung` übernimmt den Stand der Minute davor und rechnet nur selbst, wenn `gaeste` für diesen Tag nichts nennt. Eintritt, Hotels, Parken und Zufriedenheit rechnet `leitung`. Öffnungszeiten des Parks und der Betriebe setzt `leitung`, alle anderen richten sich danach.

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
| Kabel durch, dann Ausfall im ganzen Park | `netze` erfuhr vom Ausfall nichts, die Küchen kochten weiter | 15 Küchen kalt, keine Bahn offen, nach 60 Minuten wieder am Netz |
| Zwei Zählungen | `leitung` und `gaeste` zählten Gäste und Umsatz getrennt: bei Räumung, Stromausfall, Einlassgrenze, leeren Küchen und nach einer Preisänderung zwei Wahrheiten | eine Zählung, in jeder Minute gleich |
| Preise mitten am Tag | `leitung` rechnete weniger Gäste, `gaeste` ließ alle herein | plus 70 % um 10:00 Uhr: 5.667 statt 7.650 Gäste |
| Öffnung des Parks | nur `bahnen` und `gaeste` hielten sich an die Leitung | Tore, Zivilstreife, Rundgang, Tagdienst, Durchsage, Personal, Reinigung und Nachschub folgen, auch wenn die Zeit mitten am Tag geändert wird |
| Öffnung eines Betriebs | die Küche hatte eigene Zeiten: Gäste vor besetzter, aber geschlossener Küche | eine Zeit für alle; die Spätschicht bleibt, bis ihr Betrieb schließt |
| Küchenschluss | was in der letzten Viertelstunde bestellt war, stand auf keiner Rechnung | wird noch gekocht und gebucht (höchstens 45 Minuten); 5 von 15.729 Portionen am Tag nicht verbucht, um 23:00 Uhr geht die Küche heim |
| Bahn steht | `bahnen` meldete 42 Gäste an Bord, die Zentrale 28 | eine Zahl und eine Ursache, beide aus `bahnen` |
| Wer hat entschieden? | in der Meldung stand immer der Parkleiter | der Name dessen, der entschieden hat |
| Fragen in Casual | `leitung` beantwortete Fragen, die die Zentrale selbst entscheidet, und bekam „Das ist schon entschieden.“ | solche Fragen liegen dort nicht mehr vor |
| Abendshow bei Gewitter | „0 Gäste schauen zu“ | fällt aus, beide Module sagen es |
| Karten und Zulauf | Kesselhaus, Tempelsaal und Eisbar ständig ausverkauft | Ware folgt dem gemessenen Zulauf, ein Andrang steht bis zu 20 Minuten als Bon an |

## Messwerte

Node 22, Rechner zu 24 bis 40 % mit anderem beschäftigt. `node --test test/park/sim-bund.test.mjs` misst alles neu.

| Größe | Casual | Simulation, ohne eine einzige Entscheidung |
|---|---|---|
| ein Takt aller sechs samt Zustellung, im Mittel über 28 Tage (dt 1) | 0,40 ms | 0,38 ms |
| 28 Tage in Minutenschritten | 16,1 s | 15,5 s |
| Speicherstand, höchster Wert (15:00 Uhr) | 160 kB | 167 kB |
| Verstöße in `pruefe()`, Seeds 1 bis 3, stündlich geprüft | 0 | 0 |
| Gäste je Tag, Seeds 1 / 2 / 3 | 8.093 / 8.045 / 8.397 | 7.283 / 7.069 / 7.447 |
| Zufriedenheit (`leitung`), Mittel | 97,5 / 97,8 / 97,5 | 73,0 / 69,3 / 70,1 |
| darin Abzug, weil der Stellvertreter entschied (höchstens 20 je Tag) | 0 | 20,0 / 19,7 / 19,9 |
| Zufriedenheit, schwächster Tag | 94 / 93 / 95 | 67 / 59 / 63 |
| Zufriedenheit der Gäste selbst (`gaeste`), Mittel | 93,9 / 94,1 / 93,4 | 94,8 / 94,9 / 94,6 |
| letzter Tag: Gäste | 10.206 / 10.035 / 10.273 | 10.140 / 8.555 / 10.224 |
| letzter Tag: offene Fahrgeschäfte um 15:00 Uhr | 13 / 14 / 14 | 12 / 14 / 14 |

**Warum die Simulation ohne Entscheidungen schlechter dasteht:** Von den 24 bis 29 Punkten Abstand kommen 20 aus dem Abzug für den Stellvertreter, der Rest aus der laufenden Bewertung (im Mittel 91 statt 99). Aus der Zufriedenheit folgt der Ruf, aus dem Ruf die Besucherzahl (10 bis 12 % weniger) und daraus der Umsatz. Die Gäste im Park merken davon nichts: In `gaeste` sind sie sogar einen Punkt zufriedener; es sind 11 % weniger im Park, die Wartezeit ist etwa gleich (6,4 gegen 6,6 Minuten).

Beantwortet der Parkleiter in der Simulation jede Frage sofort (Seed 1, 28 Tage, 28 Fragen je Tag): Zufriedenheit 96,1, schwächster Tag 93, 8.065 Gäste je Tag. Ohne ihn sind es 18 bis 44 Fragen am Tag, 16 bis 38 davon übernimmt der Stellvertreter.

Seed 1 läuft mit dt 1, Seed 2 und 3 mit dt 5. Ein Tag mit dt 1, 5 und 30: 7.211, 7.211 und 7.203 Gäste, Zufriedenheit der Gäste 96,7, 96,6 und 97,0.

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

Räumung um 14:00 Uhr, bei Alarm Rot 7.421 (Casual) und 7.533 Gäste (Simulation) im Park: Alarm Rot 14:05 / 14:20, Züge leer 14:12 / 14:28, Park leer 14:18 / 14:34, wieder offen 14:45 / 15:11, Ablauf beendet 14:47 / 15:13.

## Ein gewöhnlicher Tag

Mittwoch, 3.2.2027, Seed 1, Schnee, minus ein Grad. Beide Spalten sind mitgeschrieben, nicht erfunden.

| Uhrzeit | Casual | Simulation, der Parkleiter rührt sich nicht |
|---|---|---|
| 0:00 | 429 Hotelgäste schlafen, 25 Krankmeldungen für heute | 381 Hotelgäste; in den Bewertungen steht der Bahnstillstand von gestern |
| 1:00 bis 2:00 | Nachtübung an der Sturmbucht, Drohnenrunde, Evakuierungsübung der Nachtschicht | dasselbe |
| 5:00 bis 5:29 | Lieferung an der Rampe: 43 Posten, einer zu knapp, alles eingelagert | dasselbe |
| 6:40 | Vier Stationen fehlt jemand. Vier Springer gehen los | Fünf Fragen auf dem Tisch: Wer springt ein? |
| 6:50 | Kantinenessen unter Meldebestand, ist bestellt | dieselbe Frage bleibt bis 8:50 Uhr liegen |
| 7:00 | Tore zwischen den Welten auf, Frühstück in drei Cafés | dasselbe; um 7:10 Uhr schickt der Stellvertreter die Springer |
| 8:30 | Rundgang, das Tor zum Eingang geht auf | dasselbe, Zufriedenheit 95 |
| 9:00 | Das Stahltor öffnet, 13 von 14 Fahrgeschäften fahren, die Wildwasserbahn folgt um 9:33 Uhr | alle 14 fahren, Zufriedenheit 94 |
| 9:45 | Die Legende des Nordlichts steht, 42 Gäste an Bord. Die Zentrale lässt neu starten, 10:06 Uhr fährt sie wieder | dieselbe Bahn, dieselben 42 Gäste. Zwei Fragen laufen ab, der Stellvertreter antwortet, 10:22 Uhr fährt sie wieder |
| 10:25 | Ein Kind ist weg, nach 15 Minuten zurück bei den Eltern | nach 23 Minuten; die Eltern haben selbst gesucht. Zufriedenheit 78 |
| 12:00 | 5.822 Gäste, Mittagsspitze, mobile Stände | 5.334 Gäste |
| 13:10 | Schichtwechsel, vier Springer | vier Fragen; der Stellvertreter schickt zwei davon in die Verwaltung |
| 15:00 | 7.698 Gäste, der höchste Stand | 6.808 Gäste; an zwei Bahnen fehlt jemand, Hilfe kommt 15:30 Uhr |
| 18:00 | Laternen und Feuerschalen | dasselbe |
| 18:29 | Hafenrundfahrt steht 30 Minuten, der Bedienstand ist leer. Wasser, Snacks, neue Zeitfenster | dasselbe; zwei Fragen (Wasser? Neue Zeitfenster?) bleiben liegen, bis sie um 18:59 Uhr wieder fährt |
| 19:30 | Abendshow, 1.848 Zuschauer | 1.178 Zuschauer |
| 20:00 | Parkschluss, Tore zwischen den Welten zu | dasselbe |
| 20:15 bis 21:02 | Nachschub in die vier Teillager, Müll auf dem Rückweg, 21 Artikel bestellt | Nachschub dasselbe, bestellt wird erst um 22:30 Uhr |
| 22:59 | Tagesbericht: 7.637 Gäste, 699.495 Euro, Zufriedenheit 100 | 6.803 Gäste, 628.491 Euro, Zufriedenheit 78 |

Casual: Der Tag läuft, gemeldet wird, was geschehen ist. Simulation: im Mittel rund 30 Fragen am Tag. Wer sie gleich beantwortet, liegt auf dem Stand von Casual (Messwert oben); sonst entscheidet nach der Frist der Stellvertreter, und jede Frist kostet Zufriedenheit. Zu ist der Park nie.

## Offene Punkte aus den Berichten

| Punkt | Stand |
|---|---|
| Abnahmepunkt 17, Bereitschaft in 60 Sekunden | **im Park erreicht, solange er offen ist**: je Raum steht ein Trupp in Zivil draußen (Annahme S33), 100 % von 17.011 Feldern, höchstens 60 s. Nicht erreicht: nachts 86,0 %, höchstens 82 s; Umland zu jeder Zeit |
| Drei Zeitziele der Evakuierung | **erreicht, wenn das Team frei ist**: mehr Kräfte an der Volldampf (5,4 von 6 Minuten), der Rache der Inka (5,9) und dem Leuchtturm (6,0), dort dazu der Notablass (S34). Mit vier Kräften bleiben sie darüber |
| Zweiter Launch der Volldampf | **45 auf 97 km/h**, mit einem kurzen Schub davor, den der Auftrag nicht nennt. Ohne ihn 38,5 km/h: Die Höhe der Dächer lässt nicht mehr zu |

## Was fehlt

- `bahnen` und `sicherheit` rechnen die Dauer einer Räumung mit eigenen Annahmen (Volldampf 3,5 gegen 5,4 Minuten). Im Ablauf gilt `sicherheit`.
- Premium- und VIP-Zugänge verkauft `leitung` nach eigener Formel (Zeile „verkauft“ und Umsatz); wie viele Premium-Gäste kommen, würfelt `gaeste`. Nur die Obergrenze ist dieselbe. Eintritt, Hotels und Parken rechnet `leitung` aus der gemeinsamen Gästezahl.
- Die Zufriedenheit gibt es zweimal: `leitung` bewertet den Betrieb des Parks (Ruf, Leitstand), `gaeste` die Laune der Gäste. Eine schlecht geführte Simulation verschlechtert nur die erste spürbar.
- `gaeste` nennt den Küchen den Schnitt der letzten Viertelstunde. Schließt eine Küche um 23:00 Uhr, bleiben bis zu 30 bestellte Portionen unverbucht.
- Schließt der Park um 23:00 Uhr, gibt die Spätschicht ihre Kostüme trotzdem um 22:20 Uhr zurück.
- Die Kohlen-Lore ist in `gaeste` kein eigener Ort, ihre Wagen sind die mobilen Stände im Reich der Maschinen.
- Wer während einer Räumung erst anreist, kehrt um und kommt an diesem Tag nicht wieder. Zurück kommen nur die Tagesgäste, die schon da waren, und nur bei Entwarnung vor 15 Uhr.
- An gewöhnlichen Tagen ist abends manchmal ein Artikel ausverkauft, in 28 Tagen (Casual, Seeds 1, 2027, 5) an zwei bis fünf Abenden, meist im Dampfkessel oder in der Eisbar. Die Kapitänskajüte bekommt seit dem 30.12.2026 mehr Ware, weil Hotelgäste dort nach Parkschluss essen: ausverkauft an einem von 84 Abenden statt an zwei bis vier von 28. An Spitzentagen ist in diesen Läufen kein Artikel ausverkauft; was dort fehlt (Dampfkessel 30, Eisbar 88 Portionen), liegt an fehlenden Köpfen. Der Preis: 28 Tage verwerfen 165.000 bis 170.000 statt 148.000 bis 152.000 Portionen.
- Zugestellt wird nach dem Takt: Ein Befehl wirkt eine Schrittweite später. Mit dt 1 ist das eine Parkminute, mit dt 30 eine halbe Stunde. Störfälle sind mit dt 1 gemessen.
- Die neun Störfälle sind einzeln geprüft, nicht jede Paarung. Stromausfall und Gewitter am selben Tag kommen in den 28-Tage-Läufen nur vor, wenn der Plan sie so würfelt.

## Prüfen

`node --test test/park/sim-bund.test.mjs test/park/sim-bund-nacharbeit.test.mjs` (43 Tests, eineinhalb bis vier Minuten je nach Last). Der erste Teil prüft Tabellen, 28 Tage je Modus und Seed, Speichern, Störfälle und Rechenzeit; der zweite hat je Zustellung und je Feld, das über Modulgrenzen wirkt, einen Test, der ohne diese Zeile scheitert.
