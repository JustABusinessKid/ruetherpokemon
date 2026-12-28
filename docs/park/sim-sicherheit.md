# Park-Simulation, Modul `sicherheit`: Übergabe

Rechenkern für Auftrag Kapitel 11 (Sicherheit, Medizin, Rettung), Kapitel 13 (Ereignisse) und Detailbuch I (Ereignisse als Ablauf).
Vertrag: `docs/park/sim.md`. Keine Ansicht. Gezeigt wird nur der Schutz aus Kapitel 11: keine Waffen, keine Abwehr gegen Menschen (Regel 7).
Stand: 28.12.2026. Alle Zahlen hier sind gemessen (`node --test "test/park/*.test.mjs"`, `node tools/park/sim_sicherheit.mjs`).

## Abnahmepunkte

| Nr. | Punkt | Ergebnis | Messwert |
|---|---|---|---|
| 17 | Bereitschaftsteam erreicht jeden Punkt in 60 Sekunden, sonst Punkte nennen | **nicht erreicht** | 86,0 % der 17.011 begehbaren Felder im Park (vier Welten und Betriebshof) in höchstens 60 s. 2.379 Felder liegen darüber, das sind 101 Zellen zu 10,24 m. Höchstwert 82 s (Tempelring 509/173). Median 44 s. Alle Zellen stehen unten mit Ort und Zeit. |
| 17 | dazu: Sanitäter unter 3 Minuten | erreicht im Park | 100 % der 17.011 Felder in höchstens 180 s, Höchstwert 121 s (Hafenrundfahrt 171/217), Median 67 s. Nur zu Fuß, ohne Kart: ebenfalls 100 %, Höchstwert 171 s. Umland: 86,9 % von 138.000 Feldern, Höchstwert 340 s. |
| 18 | 18 Defibrillatoren, 12 Tourniquet-Spender, 18 Toiletten, 4 Infopunkte, 2 Stationen | erreicht | Aus `PARK` gezählt: 18, 12, 18, 4, 2. Nächster Defibrillator in den vier Welten: Median 33 m, höchstens 82 m (Kesselplatz). Nächste Station: Median 167 m, höchstens 426 m (Hafenrundfahrt). |
| 21 | Alle Ereignisse laufen bis zum Ende | erreicht | Alle neun Abläufe (die acht aus Kapitel 13 und die vollständige Räumung aus Detailbuch I) laufen vom Auslöser bis zum Abschluss: in Casual, in der Simulation mit Entscheidungen und in der Simulation ohne jede Entscheidung. 28 Tage Casual: 53 von 53 Störfällen aus dem Plan beendet. |

### Punkt 17 im Einzelnen

Kette je Feld: Bereitschaftsraum → zu Fuß zum Kart am Gang → Kart durch die Gänge (`PARK.gaenge.stuecke`) bis zum Halt am Zugang → 8 Sekunden hinauf →
durch die Kulissentür → zu Fuß über die begehbaren Felder des Rasters. Gerechnet wird je Raum, es zählt der schnellste der drei Räume.
Das Gangnetz stimmt mit den Wegangaben der Karte überein (27 Zugänge, größte Abweichung 2 m).

| Bereich | begehbare Felder | in 60 s | Median | höchstens |
|---|---|---|---|---|
| Reich der Maschinen | 5.778 | 95,5 % | 40 s | 71 s (Kühlhaustor) |
| Hafenstadt | 3.683 | 75,8 % | 50 s | 72 s (Hafenrundfahrt) |
| Dschungelabenteuer | 3.892 | 72,9 % | 51 s | 82 s (Tempelring) |
| Polarlichterwelt | 1.445 | 87,9 % | 45 s | 72 s (Kühlhaustor) |
| Betriebshof | 2.213 | 100 % | 36 s | 49 s |
| **Park zusammen** | **17.011** | **86,0 %** | **44 s** | **82 s** |
| Vorplatz | 2.370 | 100 % | 30 s | 46 s |
| Umland (Parkplätze, Ringstraße, Felder) | 138.000 | 9,4 % | 99 s | 271 s |

Der Messwert hängt an Annahmen, die der Auftrag nicht nennt. Dieselbe Rechnung mit je einer geänderten Annahme (Park, Anteil in 60 s):

| Annahme | Anteil | Felder darüber | höchstens |
|---|---|---|---|
| Grundannahme (zu Fuß 3 m/s, Schritttempo 6 km/h an jedem Zugang, hinauf 8 s, keine Ausrückezeit) | 86,0 % | 2.379 | 82 s |
| zu Fuß 4 m/s | 97,3 % | 461 | 69 s |
| zu Fuß 2 m/s (Gedränge) | 65,5 % | 5.861 | 106 s |
| Durchfahrt an Zugängen mit 20 km/h statt Schritttempo | 89,3 % | 1.818 | 80 s |
| hinauf in 4 statt 8 Sekunden | 91,2 % | 1.500 | 78 s |
| Ausrückezeit 5 s / 10 s / 15 s | 78,7 % / 68,5 % / 54,1 % | | |

Innenräume: Die Karte hat keine Raumpläne. Für Bauten mit Zugang im Haus gilt als Ersatz die Luftlinie vom Zugang bis zur fernsten Ecke:
Gießhalle 59 s, Turbinenhalle 37 s, Schmugglergrotte 51 s, Pyramide 57 s, Polarlichterhalle 56 s, Polarhotel 48 s, Sturmbucht 68 s, Hafenhotel 93 s.

**Alle Zellen über 60 Sekunden im Park** (Punkt = schlechtestes Feld der Zelle):

| Ort | Zellen | Punkt x/y in Metern: Zeit |
|---|---|---|
| Tempelring (Dschungelabenteuer) | 28 | 509/173: 82 s, 508/175: 81 s, 501/175: 80 s, 511/163: 79 s, 513/162: 79 s, 497/185: 78 s, 505/185: 77 s, 509/153: 76 s, 501/154: 75 s, 501/153: 74 s, 499/195: 74 s, 506/195: 74 s, 500/143: 72 s, 508/205: 71 s, 501/205: 70 s, 491/143: 69 s, 509/216: 68 s, 501/216: 66 s, 483/132: 66 s, 481/139: 65 s, 481/132: 65 s, 504/226: 63 s, 496/226: 63 s, 470/131: 62 s, 470/138: 61 s, 491/235: 61 s, 492/236: 61 s, 491/236: 61 s |
| Toiletten Tempelring (Dschungelabenteuer) | 1 | 501/172: 81 s |
| Hafenrundfahrt (Hafenstadt) | 14 | 166/235: 72 s, 167/236: 72 s, 175/240: 70 s, 172/246: 69 s, 167/225: 69 s, 175/246: 68 s, 175/222: 67 s, 172/214: 65 s, 181/257: 65 s, 193/266: 64 s, 175/214: 64 s, 195/266: 64 s, 185/253: 64 s, 179/204: 61 s |
| Kühlhaustor (Polarlichterwelt) | 2 | 435/371: 72 s, 432/368: 71 s |
| Kühlhaustor (Reich der Maschinen) | 5 | 429/365: 71 s, 429/369: 70 s, 424/380: 67 s, 419/374: 67 s, 419/380: 66 s |
| Leuchtturm der Winde (Hafenstadt) | 1 | 232/268: 71 s |
| Die Schiffskammer (Hafenstadt) | 4 | 225/292: 70 s, 226/292: 69 s, 214/291: 66 s, 211/298: 61 s |
| bei Die Schiffskammer (Hafenstadt) | 1 | 223/286: 69 s |
| Pfad der Ahnen (Dschungelabenteuer) | 6 | 341/203: 69 s, 337/199: 68 s, 336/205: 67 s, 342/184: 64 s, 349/190: 64 s, 349/184: 62 s |
| Nordlichtgasse (Polarlichterwelt) | 5 | 441/365: 69 s, 438/358: 67 s, 441/358: 66 s, 449/348: 63 s, 451/341: 62 s |
| Der vergessene Tempel (Dschungelabenteuer) | 9 | 336/157: 69 s, 339/157: 68 s, 337/153: 67 s, 333/164: 67 s, 339/153: 67 s, 339/164: 66 s, 341/143: 64 s, 349/144: 62 s, 349/140: 62 s |
| bei Eiskiosk am Leuchtturm (Hafenstadt) | 2 | 226/286: 69 s, 236/286: 65 s |
| Information Hafen · Kinderwarteraum (Hafenstadt) | 2 | 195/277: 68 s, 194/280: 67 s |
| Hafenbecken (Hafenstadt) | 2 | 203/276: 67 s, 214/284: 67 s |
| Schmugglertor (Reich der Maschinen) | 5 | 220/333: 67 s, 213/336: 67 s, 214/339: 66 s, 216/339: 66 s, 226/340: 64 s |
| Hafenhotel (Hafenstadt) | 1 | 194/275: 67 s |
| Toiletten Ahnenpfad (Dschungelabenteuer) | 1 | 340/194: 66 s |
| Eiskiosk am Leuchtturm (Hafenstadt) | 1 | 236/291: 66 s |
| Wurzeltunnel (Dschungelabenteuer) | 3 | 327/202: 65 s, 327/205: 64 s, 317/205: 61 s |
| Sturmbucht · Der Zorn der See (Hafenstadt) | 1 | 196/287: 65 s |
| Schmugglertor (Hafenstadt) | 2 | 214/327: 65 s, 204/327: 63 s |
| Toiletten Hafenbecken (Hafenstadt) | 2 | 246/287: 63 s, 246/286: 62 s |
| Kohlengasse (Reich der Maschinen) | 1 | 409/380: 62 s |
| Schlackengasse (Reich der Maschinen) | 2 | 225/349: 62 s, 226/349: 61 s |

| Umland | Zellen | Zeit |
|---|---|---|
| Umland | 925 | 61 bis 271 s |
| bei Hansaplatz | 4 | 239 bis 251 s |
| Hafenhotel | 37 | 189 bis 248 s |
| bei Station Die Rache der Inka | 4 | 222 bis 232 s |
| Parkplatz Hafenhotel | 42 | 199 bis 217 s |
| Hafenrundfahrt | 4 | 209 bis 213 s |
| bei Parkplatz Hafenhotel | 11 | 179 bis 202 s |
| bei Hafenrundfahrt | 1 | 192 bis 192 s |
| bei Toiletten Teergasse | 6 | 175 bis 189 s |
| bei Sturmbucht · Der Zorn der See | 13 | 142 bis 171 s |
| Besucherparkplatz | 888 | 61 bis 152 s |
| bei Station Familienachterbahn | 5 | 120 bis 134 s |
| bei Parkplatz Polarhotel | 46 | 87 bis 123 s |
| Parkplatz Polarhotel | 29 | 100 bis 119 s |
| bei Hotel Polarforschungsstation | 8 | 92 bis 117 s |
| bei Personalparkplatz | 49 | 61 bis 85 s |
| bei Energiezentrale · Wäscherei | 24 | 63 bis 78 s |
| Personalparkplatz | 24 | 61 bis 74 s |
| bei Hubschrauberlandeplatz | 13 | 61 bis 71 s |
| bei Sanität · Parkfeuerwehr | 2 | 61 bis 65 s |
| bei Anlieferung · Rampe zum Zentrallager | 4 | 61 bis 64 s |

Im Umland steht die Zeit jeder Zelle in den Schichten `b1` bis `b3` von `eintreff.gen.js`; die Tabelle fasst sie nach Ort zusammen.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/sicherheit/index.js` | Schnittstelle des Vertrags (`MODUL`, `neu`, `tick`, `befehl`, `lage`, `pruefe`, `BEFEHLE`), Teams, Alarmstufe, Tore, Zeitplan, Kopplung; dazu `eintreff(x, y)`, `schichten()`, `EINTREFF` |
| `js/park/sim/sicherheit/ablaeufe.js` | die neun Abläufe als Zustandsautomaten |
| `js/park/sim/sicherheit/plan.js` | Störfälle nach Zeitplan, Verschleiß |
| `js/park/sim/sicherheit/regeln.js` | Zahlen aus Auftrag und Detailbuch mit Fundstelle, Annahmen an einer Stelle, Personal aus Tabelle H |
| `js/park/sim/sicherheit/gangnetz.js` | Gangnetz als Graph, Fahrzeit des Karts |
| `js/park/sim/sicherheit/geo.js` | Sektor und Name eines Punktes |
| `js/park/sim/sicherheit/eintreff.js` | Abfrage der Eintreffzeiten, Verzug bei gesperrtem Gang |
| `js/park/sim/sicherheit/eintreff.gen.js` | erzeugt: 70 × 70 Zellen zu 10,24 m, acht Schichten, Messwerte, 71 KB (25 KB gepackt) |
| `tools/park/sim_sicherheit.mjs` | rechnet `eintreff.gen.js` aus dem Raster (2 Sekunden); `--bericht` druckt die Tabelle oben |
| `test/park/sim-sicherheit-eintreff.test.mjs` | Abnahmepunkte 17 und 18 (7 Tests) |
| `test/park/sim-sicherheit-ablaeufe.test.mjs` | Abnahmepunkt 21, jeder Ablauf in beiden Modi, Befehle, Kopplung (21 Tests) |
| `test/park/sim-sicherheit-plan.test.mjs` | Zeitplan über 28 Tage, Folgen, Gleichlauf, Rechenzeit, Zustand als JSON (8 Tests) |
| `test/park/sim-hilfe.mjs` | gemeinsame Testhilfe: `ctxNeu`, `laufe`, `rngAus` |

Testbefehl: `node --test "test/park/*.test.mjs"` (36 Tests, 36 bestanden). `node --test test/park/` ohne Muster lädt unter Node 22.17.1 das Verzeichnis als Datei und scheitert mit `MODULE_NOT_FOUND`; das liegt an Node, nicht an den Tests.

## Befehle

| Befehl | Felder | Wirkung |
|---|---|---|
| `alarm` | `stufe: 'gruen' \| 'gelb' \| 'rot'`, `grund?` | Gelb: Standardsicherheit zählt doppelt, Polizei informiert. Rot: wie `raeumung`. Grün geht nicht während einer Räumung und nicht während einer Auflage. |
| `team` | `team`, `ziel: Ablauf \| { x, y } \| 'posten'` | Schickt ein Team. Passt das Team zu einer offenen Frage des Ablaufs, ist das die Entscheidung. Antwort mit `sek` (Eintreffzeit aus der Karte). |
| `tor` | `tor: 0 bis 5 \| 'alle'`, `zu` | Sektortor schließt in 8 Sekunden oder öffnet. Bei einer Räumung bleibt alles offen. |
| `fernstopp` | `bahn: Name \| Kennung \| 'alle' \| 'aussen'` | Stoppt Bahnen. Ruft `ctx.melde({ art: 'sicherheit-fernstopp', ziel: 'bahnen', bahnen, bahnIds, grund })`. |
| `freigabe` | `bahn` | Hebt den Fernstopp des Parkleiters auf (`sicherheit-freigabe`). Eine Bahn, die ein Ablauf gestoppt hat, bleibt stehen. |
| `raeumung` | `grund?` | Vollständige Räumung: Rot, alle Bahnen gestoppt, alle Tore offen. |
| `durchsage` | `text`, `ablauf?` | Durchsage. Nach einem verlorenen Kind wird nie gerufen: `ok: false`. |
| `luftrettung` | `ablauf?` | Fordert die Luftrettung für einen laufenden medizinischen Notfall an, auch schon vor dem Befund. |
| `entscheid` | `ablauf`, `wahl` | Entscheidung in einem Ablauf. Egal von wem der Befehl kommt (Parkleiter, Stellvertreter, Automatik). |
| `ausloesen` | `ablauf: Art`, Einzelheiten | Löst einen Ablauf von Hand aus (Übung, Probe, „Ereignisse zum Auslösen“ aus Kapitel 13). |

Team-Kennungen: `zentrale`, `b1a` `b1b` `b2a` `b2b` `b3a` `b3b` (Bereitschaft, zwei Karts je Raum), `st-eingang` `st-maschinen` `st-hafen` `st-dschungel` `st-polar` `st-zaun`,
`pr-maschinen` `pr-hafen` `pr-dschungel` `pr-polar`, `notfall`, `s1` `s2`.

## Kennzahlen (`lage`)

| Feld | Inhalt |
|---|---|
| `alarmstufe`, `alarmText`, `alarmSeit`, `alarmGrund`, `alarmEmpfohlen`, `polizei` | Stufe, was laufende Abläufe brauchen, Polizei `keine` / `informiert` / `alarmiert` |
| `besetzungFaktor`, `zusatzKraefte` | 2 und 20 bei Gelb und Rot |
| `ablaeufe[]` | je Ablauf: `id`, `art`, `name`, `schwere`, `ort { name, x, y, sektor }`, `schritt`, `schrittNr`, `text`, `wer`, `schrittOrt`, `bis`, `restMin`, `eskalation`, `stufeSoll`, `mess`, `verlauf`; bei offener Frage `entscheidung { frage, optionen, vorgabe, stufe, frist, restMin, droht }` |
| `offeneEntscheidungen` | Anzahl |
| `teams[]` | `id`, `art`, `name`, `staerke`, `frei`, `imDienst`, `zivil`, `ort`, `aufgabe`, `ablauf` |
| `sektoren[]`, `tore[]` | sechs Sektoren; sechs Tore mit `zustand` (`offen`, `schließt`, `zu`), `fluchttueren: true` |
| `gestoppt[]`, `gangSperren[]`, `bereitVerzugSek[]` | gestoppte Bahnen mit Grund; gesperrte Gangstücke und Verzug je Bereitschaftsraum |
| `luftrettung`, `parkZu` | angeforderte Landung; Park nach einer Räumung für heute zu |
| `technik` | Kameras (auch in den Gängen; ein Mensch entscheidet), letzte 20 Meldungen mit Urteil, Personenzählung, zwei Drohnen (`meldetNur`), Zaun, zwei Patrouillenwagen, Poller, offene Türen |
| `eintreff` | Kurzfassung von Punkt 17; die Zeiten je Punkt liefert `eintreff(x, y)`, die Karte für den Leitstand `schichten()` |
| `zaehlung` | Punkt 18 |
| `folgen[]`, `folgenMorgen[]` | Folgen von gestern (gelten heute), Folgen für morgen |
| `heute`, `zufriedenheit`, `gestern` | Störfälle, Urteile, verpasste Fristen, Gelb- und Rot-Minuten, Zusatzstunden, Fälle mit Messwerten; Punkte Zufriedenheit; Bilanz des Vortags |

`pruefe` meldet: falsche Teamstärken, Polizei passt nicht zur Stufe, Räumung ohne Rot, Tor zu oder Bahn in Fahrt bei Rot, mehr Kräfte gebunden als da,
Einsatz an beendetem Ablauf, Schritt ohne Dauer und Frage, zwei schwere Störfälle aus dem Plan zugleich, Zählungen ungleich 18 / 12 / 18 / 4 / 2.

### Ereignisse (`ctx.melde`)

Jedes Ereignis trägt `tag`, `minute` (genau, mit Bruchteil), `art`, `schwere`, `ort`, `text`. Für andere Module (Feld `ziel`):

| `art` | `ziel` | Felder |
|---|---|---|
| `sicherheit-fernstopp`, `sicherheit-freigabe` | `bahnen` | `bahnen` (Namen aus Tabelle C1), `bahnIds`, `grund` |
| `sicherheit-zeitfenster-neu` | `gaeste` | `bahn`, `bahnId` |
| `sicherheit-umleitung`, `sicherheit-umleitung-ende` | `gaeste` | `weg`, `wegNr`, `ueber` |
| `sicherheit-schutz-suchen` | `gaeste` | Gewitter: Gäste in Hallen und Restaurants |
| `sicherheit-evakuierung`, `sicherheit-park-offen`, `sicherheit-park-zu` | `gaeste` | `ausgaenge` (11), `sammelplaetze` (4 Namen) |
| `sicherheit-tor` | `gaeste` | `tore`, `zu` |
| `sicherheit-stromausfall`, `sicherheit-strom-zurueck`, `sicherheit-rohrbruch`, `sicherheit-rohrbruch-behoben`, `sicherheit-kaelte-ausfall`, `sicherheit-kaelte-zurueck` | `netze` | `stueck`, `anlage` |
| `sicherheit-wasser-snacks` | `betrieb` | Wasser und Snacks für Wartende |

Für Leitstand und Tagebuch: `sicherheit-<art>` (Beginn), `sicherheit-schritt`, `sicherheit-entscheidung`, `sicherheit-entschieden` (`wahl`, `durch`),
`sicherheit-eskalation` (`stufe`), `sicherheit-abschluss` (`urteil`), `sicherheit-alarm` (`stufe`), `sicherheit-durchsage`, `sicherheit-luftrettung`,
`sicherheit-folge`, `sicherheit-meldung`, `sicherheit-uebung`, `sicherheit-drohne`.

## Die beiden Modi

- **Casual:** Die Zentrale entscheidet jede Frage nach einer Minute selbst (`vorgabe`), setzt die Alarmstufe, die ein Ablauf braucht, und nimmt sie danach zurück. Jeder Ablauf endet `sauber`.
- **Simulation:** An jeder Frage wartet der Ablauf. Je verstrichener Frist steigt die Stufe der Frage: Zufriedenheit sinkt (1 Punkt, bei schweren Fällen 2),
  ab Stufe 2 ruft die Zentrale bei schweren Fällen Gelb aus, nach Stufe 3 entscheidet die Schichtleitung der Zentrale mit der Notlösung. Der Fall gilt dann als `verschleppt`
  und hat eine Folge am nächsten Tag. Die Alarmstufe nimmt nur der Parkleiter zurück (sonst der Tageswechsel).
- Urteil je Fall: `sauber`, `holprig` (Frist verstrichen oder falsche Wahl; bei schweren Fällen Folge „Ruf −1“), `verschleppt`.
- Umschalten geht jederzeit: Der Zustand kennt den Modus nicht, die Fälligkeit wird bei jedem Schritt aus `ctx.modus` gerechnet.
- Zur Härte „weich“ (neuere Fassung des Vertrags auf dem Hauptzweig): Der Stellvertreter aus `leitung` kann über `entscheid` eingreifen, `lage` nennt ihm Frist und Vorgabe.
  Greift niemand ein, endet jeder Ablauf trotzdem (Schichtleitung nach der dritten Frist).

Routine der Zentrale in beiden Modi: 1:00 Nachtübung des Evakuierungsteams, 2:00 Drohnenrunde, 5:00 bis 6:30 Poller Ost unten (Anlieferung),
8:30 alle Sektortore auf, 20:00 Tore zwischen den Welten zu (Hotelgäste bleiben in ihrer Welt), 22:30 Tor zum Eingang zu.

## Die neun Abläufe

Die Tabellen stammen aus je einem Lauf in Casual (Seed 4711, Tag ohne Störfall im Plan, ausgelöst mit `ausloesen`). Zeiten sind Parkzeit.

### Verlorenes Kind

Lauf in Casual, ausgelöst um 10:00 Uhr an „Information Maschinen · Kinderwarteraum“: 12,6 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | meldung | Information (2 Mitarbeiter), Zentrale: Funk | Eltern melden am Infopunkt Reich der Maschinen: Ihr Kind (8 Jahre) fehlt. Die Beschreibung geht per Funk an die Zentrale. Keine Durchsage. |
| 10:02 | kamera | Zentrale: Kameras | Die Zentrale sucht per Kamera. Nach 2 Minuten gefunden: Zugang Gießhalle. |
| 10:04 | schicken **(Frage)** | Parkleiter | Das Kind steht allein an: Zugang Gießhalle. Wer geht hin? |
| 10:05 | | | → Zentrale: Präventionsteam Reich der Maschinen in Zivil: ruhig ansprechen. |
| 10:05 | hin | Präventionsteam | Eine Präventionskraft ist nach 90 Sekunden da, kniet sich auf Augenhöhe und beruhigt das Kind. |
| 10:08 | zusammen | Präventionsteam, Information | Das Team bringt das Kind zum Infopunkt Reich der Maschinen. Die Eltern warten im Kinderwarteraum. Zusammenführung. |
| 10:11 | abschluss | Zentrale: Leitung | Protokoll in der Zentrale. Das Team ist wieder frei. Es gab keine Durchsage. |

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `schicken` | `praevention`, `bereitschaft`, `standard` | 8 min | `praevention` | Die Eltern werden unruhig und suchen selbst. / Die Eltern verlangen eine Durchsage. Die bleibt verboten. Der Infopunkt ist blockiert. / Die Schichtleitung schickt das Präventionsteam. |

Folge für morgen, wenn verschleppt (`ruf`): Die Familie von gestern hat sich beschwert: Ihr Kind stand zu lange allein.

### Bahnstillstand (schwer)

Lauf in Casual, ausgelöst um 10:00 Uhr an „Station Die Rache der Inka“: 21,5 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | halt | Zentrale: Bahnstatus, Bedienstand | Die Blocksicherung hält Die Rache der Inka sicher an. Ein Zug steht kurz vor der Station, 28 Gäste an Bord. |
| 10:00 | durchsage | Bedienstand | Durchsage vom Bedienstand an die Fahrgäste: Alle bleiben sitzen, die Bügel bleiben zu, Hilfe ist unterwegs. |
| 10:01 | technik | Technik: Bahnen (2) | Zwei Techniker fahren mit dem Kart hin und prüfen 7 Minuten lang. |
| 10:08 | wasser **(Frage)** | Parkleiter | Die Wartenden stehen seit 9 Minuten. Wasser und Snacks ausgeben? |
| 10:09 | | | → Zentrale: Ja, aus dem Zusatzbestand im Dampfkessel. |
| 10:09 | weiter **(Frage)** | Parkleiter, Technik: Bahnen | Befund der Technik: Bremse defekt, kein Neustart möglich. Neustart oder Evakuierung? |
| 10:10 | | | → Zentrale: Geführte Evakuierung über den Steg (Zeitziel 6 Minuten). |
| 10:10 | evakuierung | Notfall- und Evakuierungsteam (4), Bedienpersonal | Das Notfall- und Evakuierungsteam führt 28 Gäste über Steg und Treppe hinunter: 6 Minuten, Zeitziel 6. |
| 10:18 | zeitfenster | Zentrale: Bahnstatus | Die Zeitfenster der Wartenden an Die Rache der Inka werden neu vergeben. |
| 10:20 | abschluss | Zentrale: Leitung | Die Rache der Inka bleibt 45 Minuten zu, bis die Technik sie freigibt. |

Weitere Schritte auf anderen Wegen: `neustart` (Technik: Bahnen, Bedienstand).

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `wasser` | `ja`, `nein` | 8 min | `ja` | Im Wartebereich wird gemurrt. / Die ersten Gäste verlangen ihr Geld zurück. / Die Schichtleitung lässt Wasser ausgeben. |
| `weiter` | `neustart`, `evakuierung` | 6 min | `evakuierung` | Die Fahrgäste werden unruhig. / Ein Fahrgast klagt über den Kreislauf. / Die Schichtleitung ordnet die Evakuierung an. |

Folge für morgen, wenn verschleppt (`bahn-pruefung`): Sonderprüfung nach dem verschleppten Stillstand: Die Rache der Inka öffnet erst um 11 Uhr.

### Medizinischer Notfall (schwer)

Lauf in Casual, ausgelöst um 10:00 Uhr an „Schlucht“: 37,1 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | meldung | Zentrale: Kameras, Zentrale: Funk | Ein Mitarbeiter meldet per Funk eine reglose Person: Schlucht. |
| 10:01 | ersthelfer | Mitarbeiter vor Ort (Ersthelfer) | Ein Mitarbeiter beginnt mit der Ersten Hilfe. Ein zweiter holt Defibrillator Nr. 5: 14 m hin, nach 11 Sekunden zurück. |
| 10:01 | sanitaeter | Sanitäter (2) | Die Sanitäter (Medizinische Station 2) sind 64 Sekunden nach dem Alarm da. Ziel: unter 180. |
| 10:02 | versorgung | Sanitäter (2) | Die Sanitäter versorgen. Befund: Herzstillstand, der Defibrillator hat geschockt, Kreislauf wieder da. |
| 10:05 | transport **(Frage)** | Parkleiter, Sanitäter | Befund: Herzstillstand, der Defibrillator hat geschockt, Kreislauf wieder da. Wie geht es weiter? |
| 10:06 | | | → Zentrale: Luftrettung anfordern, Landung am Hubschrauberlandeplatz. |
| 10:06 | luftrettung | Zentrale: Funk, Parkfeuerwehr, Notarztwagen | Die Luftrettung ist angefordert, Anflug 13 Minuten. Die Parkfeuerwehr sichert den Landeplatz. Der Notarztwagen holt die Person und fährt über die Ringstraße zum Landeplatz: 9 Minuten. |
| 10:14 | landung | Luftrettung, Parkfeuerwehr | Der Rettungshubschrauber landet um 10:19 Uhr. Übergabe, Abflug. |
| 10:25 | betreuung | Präventionsteam (1), Information | Eine Präventionskraft bleibt beim Partner und organisiert die Fahrt ins Krankenhaus. |
| 10:35 | abschluss | Sanitäter, Zentrale: Leitung | Einsatzstelle frei. Material aufgefüllt, Protokoll geschrieben. |

Weitere Schritte auf anderen Wegen: `nachfordern` (Sanitäter, Notarzt), `station` (Sanitäter (2)), `notarzt` (Notarztwagen, Standardsicherheit (Zaun)).

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `transport` | `station`, `notarzt`, `luftrettung` | 5 min | `luftrettung` | Die Sanitäter fragen über Funk nach. / Die Angehörigen werden laut. Schaulustige bleiben stehen. / Der Notarzt entscheidet selbst. |

Folge für morgen, wenn verschleppt (`ruf`): Der Notfall von gestern steht in der Zeitung: Die Leitung habe gezögert.

### Gewitter (schwer)

Lauf in Casual, ausgelöst um 10:00 Uhr an „Sicherheitszentrale · 24 Stunden besetzt“: 83 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | warnung | Zentrale: Bahnstatus | Blitzortung: Gewitter in 20 km, zieht mit 39 km/h heran. |
| 10:01 | schliessen **(Frage)** | Parkleiter | Blitze näher als 20 km (jetzt etwa 19 km). Außenbahnen schließen? |
| 10:02 | | | → Zentrale: Außenbahnen jetzt schließen und räumen. |
| 10:02 | raeumen | Bedienstände, Zentrale: Bahnstatus | 9 Außenbahnen fahren die Runde zu Ende und schließen: Der Sturz der Maschine, Volldampf, Leuchtturm der Winde, Sturmbucht, Hafenrundfahrt, Die Rache der Inka, Familienachterbahn, Pyramide: Wildwasserbahn, Der Dschungel-Schweber. Keine Kapazitätserhöhung, solange die Zelle bestätigt ist. |
| 10:08 | leiten | Präventionsteam, Standardsicherheit, Zentrale: Funk | Ruhige Durchsage und Hinweis in der App: Gäste gehen in Hallen und Restaurants. Prävention und Standardsicherheit lenken. |
| 10:18 | abwarten | Zentrale: Bahnstatus | Das Gewitter zieht durch. Letzter Blitz im Umkreis um 10:46 Uhr. Freigabe frühestens um 11:16 Uhr: 30 Minuten ohne Blitz. |
| 11:16 | freigabe **(Frage)** | Parkleiter | Seit 30 Minuten kein Blitz. Außenbahnen freigeben? |
| 11:17 | | | → Zentrale: Außenbahnen freigeben. |
| 11:17 | anlauf | Bedienstände, Technik: Bahnen | Leerfahrt auf jeder Außenbahn, dann öffnen die Stationen wieder. |
| 11:22 | abschluss | Zentrale: Leitung | Alle Außenbahnen laufen. Protokoll geschrieben. |

Weitere Schritte auf anderen Wegen: `beobachten` (Zentrale: Bahnstatus).

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `schliessen` | `schliessen`, `warten` | 5 min | `schliessen` | Das Gewitter kommt näher. Die Bahnen fahren noch. / Erste Böen. Der Leuchtturm schwankt im Wind. / Die Schichtleitung stoppt die Außenbahnen aus der Zentrale. |
| `freigabe` | `freigeben` | 10 min | `freigeben` | Die Sonne scheint. Die Bahnen stehen. / Gäste fragen an den Stationen nach. / Die Schichtleitung gibt die Bahnen frei. |

Folge für morgen, wenn verschleppt (`auflage`): Nach dem Gewitter von gestern verlangt die Aufsicht doppelte Besetzung bis 12 Uhr.

### Stromausfall (schwer)

Lauf in Casual, ausgelöst um 10:00 Uhr an „Sicherheitszentrale · 24 Stunden besetzt“: 58 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | ausfall | Zentrale, Technik: Energie | Das Netz ist weg. Der Batteriepuffer hält Zentrale und Notlicht. |
| 10:00 | generator | Technik: Energie | Nach 15 Sekunden laufen beide Generatoren. Notstrom für Zentrale, Medizin, Notlicht, Hotels und Kälte. |
| 10:01 | halt | Bedienstände, Zentrale: Bahnstatus | Alle Bahnen stehen im sicheren Halt. 3 Züge stehen auf der Strecke, die übrigen in den Stationen. |
| 10:03 | reihenfolge **(Frage)** | Parkleiter, Technik: Energie | Die Technik kann zuschalten. In welcher Reihenfolge? |
| 10:04 | | | → Zentrale: Zuerst Medizin, Kälte und Hotels, danach der Rest. |
| 10:04 | zuschalten | Technik: Energie | Medizin, Kälte und Hotels sind versorgt. Ursache: Schutzschalter im Trafo hat ausgelöst. Das Netz kommt voraussichtlich um 10:47 Uhr zurück (in 43 Minuten). |
| 10:08 | zuege **(Frage)** | Parkleiter | 3 Züge stehen auf der Strecke. Netz in etwa 39 Minuten. Evakuieren oder warten? |
| 10:09 | | | → Zentrale: Züge über die Stege evakuieren. |
| 10:09 | evakuierung | Notfall- und Evakuierungsteam (12), Bedienpersonal | Das Notfall- und Evakuierungsteam räumt 3 Züge über die Stege, drei zugleich: 12 Minuten. |
| 10:21 | netz | Technik: Energie | Die Technik behebt den Fehler. Das Netz ist um 10:47 Uhr zurück. Die Generatoren laufen nach und schalten dann ab. |
| 10:47 | rest | Technik, Bedienstände | Danach der Rest: Bahnen mit Leerfahrt, Küchen, Shops, Licht. |
| 10:57 | abschluss | Zentrale: Leitung | Alles läuft wieder am Netz. Protokoll geschrieben. |

Weitere Schritte auf anderen Wegen: `lastabwurf` (Technik: Energie).

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `reihenfolge` | `vorrang`, `bahnen`, `alles` | 5 min | `vorrang` | Die Technik wartet auf die Reihenfolge. / Im Hotel stehen die Aufzüge. Die Kühlräume laufen nur auf Batterie. / Die Schichtleitung schaltet nach Plan zu: Medizin, Kälte, Hotels. |
| `zuege` | `evakuieren`, `warten` | 6 min | `evakuieren` | Die Gäste in den Zügen rufen nach unten. / Ein Kind im Zug weint. Die Eltern am Boden sind außer sich. / Die Schichtleitung lässt evakuieren. |

Folge für morgen, wenn verschleppt (`kuehlware`): Die Kühlräume liefen gestern zu lange auf Batterie: Die Frischware eines Tages ist verdorben.

### Rohrbruch

Lauf in Casual, ausgelöst um 10:00 Uhr an „Servicegang unter: bei Tempelplatz“: 101 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | sensor | Zentrale, Technik: Wasser | Ein Sensor meldet Druckabfall im Wasserkreislauf. Ort: Servicegang unter: bei Tempelplatz. |
| 10:01 | ventile | Technik: Wasser | Die Ventile vor und hinter der Stelle schließen. Kanäle und Wasserbahnen laufen aus der Zisterne weiter. |
| 10:03 | sperren **(Frage)** | Parkleiter | Wasser steht im Gang. Sperren und umleiten? |
| 10:04 | | | → Zentrale: Gang sperren, Umleitung über die Außenroute. |
| 10:04 | umleitung | Zentrale: Leitung | Der Gang ist gesperrt. Der Leitstand zeigt die Umleitung, Fahrten weichen auf die Außenroute aus. Verzug der Bereitschaft: höchstens 30 s. |
| 10:06 | wann **(Frage)** | Parkleiter, Technik: Wasser | Die Reparatur dauert 90 Minuten. Jetzt oder nach Parkschluss? |
| 10:07 | | | → Zentrale: Jetzt reparieren (90 Minuten). |
| 10:07 | reparatur | Technik: Wasser (3) | Die Technik setzt ein neues Rohrstück ein: 90 Minuten. |
| 11:37 | freigabe | Technik: Wasser, Zentrale | Druckprobe bestanden. Ventile auf, Gang frei. |
| 11:40 | abschluss | Zentrale: Leitung | Umleitung aufgehoben. Protokoll geschrieben. |

Weitere Schritte auf anderen Wegen: `panne` (Technik), `warten` (Technik: Wasser).

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `sperren` | `sperren`, `offen` | 6 min | `sperren` | Karts fahren durch das Wasser. / Ein Kart rutscht weg. Niemand ist verletzt. / Die Schichtleitung sperrt den Gang. |
| `wann` | `jetzt`, `nachts` | 10 min | `jetzt` | Die Technik wartet auf den Auftrag. / Der Nachschub für die Küchen staut sich an der Sperre. / Die Schichtleitung beauftragt die Reparatur. |

Folge für morgen, wenn verschleppt (`gang`): Der Gang stand gestern zu lange unter Wasser: Schaden an der Leitungstrasse. Der Nachschub fährt heute Umwege.

### Ausfall einer Kälteanlage

Lauf in Casual, ausgelöst um 10:00 Uhr an „Kältezentrale · zwei getrennte Anlagen“: 98,5 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | ausfall | Zentrale, Technik: Gebäude | Ein Sensor meldet: Verdichter von Kälteanlage B überhitzt und schaltet ab. |
| 10:00 | uebernahme | Technik: Gebäude | Anlage A übernimmt die volle Last. Die Halle bleibt bei 13 Grad. Reserve: keine. |
| 10:02 | auftrag **(Frage)** | Parkleiter, Technik: Gebäude | Anlage A trägt alles allein. Reparatur jetzt oder in der Nacht? |
| 10:03 | | | → Zentrale: Jetzt reparieren (84 Minuten). |
| 10:03 | reparatur | Technik: Gebäude (2) | Die Technik tauscht den Verdichter von Anlage B: 84 Minuten. Die Halle bleibt bei 13 Grad. |
| 11:27 | probelauf | Technik: Gebäude | Probelauf. Beide Anlagen laufen, jede trägt wieder allein die volle Last. Die Abwärme heizt Hotels und Wartebereiche. |
| 11:37 | abschluss | Zentrale: Leitung | Höchste Hallentemperatur im Ablauf: 13 Grad. Protokoll geschrieben. |

Weitere Schritte auf anderen Wegen: `doppelt` (Technik: Gebäude (alle)), `warten` (Technik: Gebäude).

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `auftrag` | `jetzt`, `nachts` | 10 min | `jetzt` | Die zweite Anlage läuft unter Volllast. / Die zweite Anlage meldet hohe Temperatur. / Die Schichtleitung schickt die Technik. |

Folge für morgen, wenn verschleppt (`eisbar`): Nach dem Kälteausfall von gestern muss das Eis neu aufgebaut werden: Die Eisbar öffnet erst um 14 Uhr.

### Überfüllte Gasse

Lauf in Casual, ausgelöst um 10:00 Uhr an „Schlucht“: 18 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | messung | Zentrale: Kameras, Zentrale: Eingänge | Die Personenzählung meldet 4,7 Personen pro m²: Schlucht (8,2 m breit, rot ab 4). Die Kamera meldet Gedränge. Ein Mensch am Kameraplatz bestätigt. |
| 10:01 | umleiten **(Frage)** | Parkleiter | 4,7 Personen pro m²: Schlucht. Umleitung über: Ventilgasse? |
| 10:02 | | | → Zentrale: Umleitung über: Ventilgasse. Hinweis in der App, Personal lenkt. |
| 10:02 | lenken | Standardsicherheit (2), Präventionsteam (2) | Standardsicherheit und Prävention sperren den Zufluss und lenken um über: Ventilgasse. Die App zeigt den Umweg. |
| 10:05 | abfluss | Standardsicherheit (2), Präventionsteam (2) | Die Gasse leert sich: von 4,7 auf unter 2 Personen pro m². |
| 10:17 | aufheben | Zentrale: Leitung | Unter 2 Personen pro m². Die Umleitung ist aufgehoben. |

Weitere Schritte auf anderen Wegen: `gedraenge` (Standardsicherheit).

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `umleiten` | `umleitung`, `abwarten` | 5 min | `umleitung` | Die Dichte steigt weiter. / Ein Gast stürzt im Gedränge. Die Sanitäter sind unterwegs. / Die Schichtleitung leitet um. |

Folge für morgen, wenn verschleppt (`ruf`): Bilder vom Gedränge machen die Runde: Schlucht.

### Vollständige Räumung (schwer)

Lauf in Casual, ausgelöst um 10:00 Uhr an „Kesselhaus“: 43 Minuten.

| Uhr | Schritt | Beteiligte | Was geschieht |
|---|---|---|---|
| 10:00 | meldung | Zentrale: Leitung | Rauchmelder im Kesselhaus: Rauch in der Küche. |
| 10:00 | erkunden **(Frage)** | Parkleiter | Rauchmelder im Kesselhaus: Rauch in der Küche. Erst erkunden oder sofort den ganzen Park räumen? |
| 10:01 | | | → Zentrale: Bereitschaft erkundet (etwa 37 Sekunden bis dort). |
| 10:01 | erkundung | Bereitschaftsteam | Bereitschaft Raum 2, Kart A ist nach 37 Sekunden da und erkundet. Es brennt wirklich: Eine Fritteuse brennt. Die Löschanlage der Küche hat ausgelöst, Rauch zieht in den Gastraum. |
| 10:04 | ausloesen **(Frage)** | Parkleiter | Bestätigt. Vollständige Räumung auslösen? |
| 10:05 | | | → Zentrale: Ja: Alarmstufe Rot, alle Ausgänge auf. |
| 10:05 | rot | Zentrale, Polizei, Feuerwehr, Bedienstände | Alarmstufe Rot. Polizei und Feuerwehr sind alarmiert. Alle Bahnen fahren in die Station und stoppen. Ruhige Durchsage, alle Ausgänge und Sektortore sind offen. |
| 10:07 | raeumung | Notfall- und Evakuierungsteam (12), Standardsicherheit, Präventionsteam | 1960 Gäste gehen durch 10 Notausgänge und das Stahltor zu den vier Sammelplätzen West, Nord, Ost und Süd. Gerechnet: 7,9 Minuten, Zielzeit 25. |
| 10:15 | kontrolle | Notfall- und Evakuierungsteam (12) | Das Evakuierungsteam geht alle Welten ab: 18 Toiletten, Wartebereiche, Kinderbereiche, Unterkünfte. Zählung an den Sammelplätzen. |
| 10:25 | leer | Feuerwehr, Zentrale: Leitung | Alle Gäste waren nach 9,9 Minuten draußen (Zielzeit 25). Park leer gemeldet: 19,9 Minuten nach dem Alarm. Die Feuerwehr übernimmt die Einsatzstelle. |
| 10:40 | danach **(Frage)** | Parkleiter, Feuerwehr | Die Feuerwehr gibt den Park frei. Es ist 10:40 Uhr. Wieder öffnen oder für heute schließen? |
| 10:41 | | | → Zentrale: Wieder öffnen. |
| 10:41 | abschluss | Zentrale: Leitung | Entwarnung. Die Alarmstufe geht zurück. Protokoll für Polizei und Feuerwehr. |

Weitere Schritte auf anderen Wegen: `entwarnung` (Zentrale: Leitung, Technik: Gebäude), `bereich` (Standardsicherheit, Feuerwehr).

| Entscheidung | Wahl | Frist je Stufe | Die Zentrale wählt | Wenn niemand entscheidet: Stufe 1 / 2 / 3 |
|---|---|---|---|---|
| `erkunden` | `erkunden`, `raeumen` | 4 min | `erkunden` | Der Melder steht weiter an. / Gäste riechen Rauch und fragen an den Infopunkten nach. / Die Schichtleitung schickt die Bereitschaft. |
| `ausloesen` | `raeumen`, `bereich` | 4 min | `raeumen` | Die Bereitschaft wartet auf die Entscheidung. / Rauch ist von der Gasse aus zu sehen. Gäste filmen. / Die Schichtleitung löst die Räumung aus. |
| `danach` | `oeffnen`, `schluss` | 10 min | `oeffnen` | Tausende Gäste warten an den Sammelplätzen. / Die ersten Gäste gehen zum Parkplatz. / Die Schichtleitung entscheidet nach der Uhrzeit. |

Folge für morgen, wenn verschleppt (`auflage`): Nach der verschleppten Räumung von gestern verlangt die Aufsicht doppelte Besetzung bis 12 Uhr.

Gemessen in den Tests: Evakuierung einer Bahn 6,7 von 8 Minuten (Der Sturz der Maschine), 10 von 12 (Flug über die Arktis), 5 von 6 (Die Rache der Inka, Sturmbucht).
Sanitäter am Notfall nach 64 s. Generator 15 s nach dem Stromausfall. Gang beim Rohrbruch 96 Minuten gesperrt, Reparatur 90 Minuten.
Halle beim Kälteausfall 13 Grad, ohne Reserve und mit zweitem Ausfall 17 Grad. Räumung mit 7.225 Gästen (13 Uhr): alle draußen nach 13,4 Minuten, leer gemeldet nach 23,4 Minuten (Zielzeit 25).
Die Räumzeit ist eine Formel des Moduls, kein Gästestrom (siehe „Was fehlt“).

## Störfälle kommen von selbst

- Plan je Parktag aus Seed und Tag (`tagesplan`). Beginn zwischen 9:20 und 19:00 Uhr, höchstens 4 am Tag, Anfänge mindestens 40 Minuten auseinander.
- Nie zwei schwere zugleich (Bahnstillstand, Notfall, Gewitter, Stromausfall, Räumung): Im Plan bleibt nach einem schweren Fall seine Reserve frei
  (45, 40, 120, 80, 100 Minuten). Läuft der vorige noch, wartet der nächste und beginnt 10 Minuten nach dessen Ende oder entfällt.
  Von Hand ausgelöste Fälle (`ausloesen`, `raeumung`) und Fälle aus dem Zustand anderer Module sind davon ausgenommen.
- Je 28 Tage ein fester Tag für Stromausfall, Rohrbruch, Kälteausfall und Räumung und 4 Gewittertage: Jeder Ablauf kommt im Monat vor.
- Verschleiß: Beim Tagesbeginn liest das Modul `ctx.lies('bahnen')` und `ctx.lies('netze')` und mittelt alle Zahlen unter einem Schlüssel `verschleiss` (0 bis 1 oder Prozent).
  Die Rate technischer Fälle ist 0,4 + 1,8 × Verschleiß mal Grundrate. Fehlt das Modul, gilt 1/3.
- Gemessen, Seed 4711, 28 Tage: 53 Störfälle, höchstens 4 am Tag, 4 Tage ohne: Verlorenes Kind 16, Bahnstillstand 4, Notfall 12, Gewitter 4, Stromausfall 1, Rohrbruch 3, Kälteausfall 3, überfüllte Gasse 9, Räumung 1.
  Mittel über 200 Seeds: 55,2 in 28 Tagen (1,97 am Tag). Technische Fälle im Mittel über 100 Seeds: 8,5 bei 5 % Verschleiß, 14,3 bei 33 %, 24,8 bei 90 %.
- Dazu 0 bis 3 kleine Meldungen der Technik am Tag, die niemand entscheiden muss: verlassener Gegenstand, Sturzmeldung ohne Sturz, offene Kulissentür, Zaunsensor.
- Zustand anderer Module löst ebenfalls aus, je Zustand einmal: Bahn mit `status` Stillstand oder Störung, `netze.strom.ok === false`, `netze.kaelte.ok === false`, Weg mit `dichte` ≥ 4.

### Folgen am nächsten Tag (`lage.folgen`)

| `art` | Felder | Auslöser | Wer liest |
|---|---|---|---|
| `ruf` | `wert` (−3 bis +1) | verschlepptes Kind (−1), Notfall (−3), Gasse (−2); holpriger schwerer Fall (−1); ruhige echte Räumung (+1) | `leitung`, `gaeste` |
| `bahn-pruefung` | `bahn`, `bahnId`, `bis: 660` | verschleppter Bahnstillstand: Bahn bis 11 Uhr zu (das Modul stoppt sie selbst und meldet es) | `bahnen` |
| `auflage` | `bis: 720` | verschlepptes Gewitter, verschleppte Räumung: Gelb bis 12 Uhr, Grün wird abgelehnt | `leitung` (Kosten der doppelten Besetzung) |
| `kuehlware` | `wert: 1` (Tag Frischware) | verschleppter Stromausfall | `betrieb` |
| `gang` | `stueck` | verschleppter Rohrbruch: Nachschub fährt Umwege | `betrieb` |
| `eisbar` | `bis: 840` | verschleppter Kälteausfall: Eisbar bis 14 Uhr zu | `betrieb` |

Gemessen, 28 Tage Simulation ohne einen Befehl: 53 Störfälle, alle verschleppt, 51 Folgen an Folgetagen (Ruf 35, Auflage 5, Bahnprüfung 4, Eisbar 3, Gang 3, Kühlware 1).

## Zeit und Gleichlauf

- Intern zählt das Modul Parkminuten seit Tag 1, 0 Uhr. Jedes Ereignis geschieht zu seinem genauen Zeitpunkt, ein Schritt arbeitet alle Ereignisse bis zu seinem Ende ab.
- Gleichlauf gemessen über 28 Tage, Casual und Simulation: Zustand, Lage und alle Ereignisse (811 und 1.087) bei dt = 1, 30 und 60 gleich, Abweichung 0.
- Rechenzeit eines Tages mit 3 Störfällen (bester von 7 Läufen, Rechner geteilt): dt = 1 etwa 3,5 ms, dt = 30 etwa 0,3 ms. 28 Tage mit dt = 1: etwa 300 ms. `lage` etwa 15 µs, `tick` etwa 5 µs.
- Der Zustand ist reines JSON: speichern, laden und weiterrechnen gibt denselben Zustand und dieselben Ereignisse (Test).

## Eigene Annahmen

| Nr. | Annahme | Ändern in |
|---|---|---|
| S1 | Kart: Schritttempo 6 km/h an jedem Zugang, auch bei Durchfahrt; 20 km/h an Knick über 15 Grad und Kreuzung; 2,5 m/s² beim Anfahren und Bremsen; 45 km/h nur auf Geraden | `gangnetz.js` `FAHRT` |
| S2 | Treppe hinauf im Laufschritt 8 Sekunden, wie die Hubzeit des Lifts | `FAHRT.hubSek` |
| S3 | Zu Fuß: Bereitschaft 3,0 m/s, Sanitäter 2,5 m/s, Helfer mit Defibrillator 2,5 m/s, Trage 1,2 m/s, Kind 0,9 m/s | `tools/park/sim_sicherheit.mjs` `GEHEN`, `regeln.js` `GEHEN` |
| S4 | Die Kulissentür eines Zugangs liegt am nächsten begehbaren Feld (wie in `ANNAHMEN.md`: Tür zur Seite des nächsten Wegs), der Weg durchs Haus ist Luftlinie | Werkzeug `naechstesFeld` |
| S5 | Keine Ausrückezeit: Der Trupp sitzt bereit. Wirkung gemessen (Tabelle oben) | Werkzeug |
| S6 | Sanitäter haben ein Kart am nächsten Zugang ihrer Station (Station 1: Haupteingang nach 24 s, Station 2: Familienachterbahn nach 33 s). Ohne Kart gemessen: Höchstwert 171 s | Werkzeug |
| S7 | Zellen zu 8 Feldern (10,24 m), je Zelle zählt das schlechteste begehbare Feld | `GEHEN.zelle` |
| S8 | Notarztwagen: 30 km/h auf dem Asphalt der Ringstraße, sonst Schritttempo; Rettungspunkte sind Haupteingang, 2 Serviceeingänge und 10 Notausgänge; Notgassen fehlen in der Karte und zählen als Luftlinie mal 1,3; Verladen 4 Minuten | Werkzeug, `eintreff.js` |
| S9 | Bereitschaft: zwei Trupps je Raum (2 + 2, 2 + 1, 2 + 1). Sind alle sechs gebunden, kommt der schnellste 2 Minuten später | `index.js` `kader` |
| S10 | Gelb verdoppelt sofort die Standardsicherheit (20 auf 40); `heute.zusatzStunden` zählt die Mehrstunden | `index.js` `staerke` |
| S11 | Rot und Räumung sind dasselbe: `alarm rot` startet die Räumung | `index.js` `befehl` |
| S12 | Fristen je Frage 4 bis 10 Parkminuten (bei Urlaubszeit 20 bis 50 Sekunden am Handy), drei Stufen, dann Notlösung der Schichtleitung; Casual entscheidet nach 1 Minute | `ablaeufe.js` `frist`, `regeln.js` `FRIST_FAKTOR`, `REAKTION_MIN`, `STUFEN_BIS_NOTLOESUNG` |
| S13 | Zeitplan: Raten je Tag (Kind 0,6; Gasse 0,4; Notfall 0,35; Bahn 0,3; Rohr 0,05; Kälte 0,05; Strom 0,02), höchstens 4, Abstand 40 Minuten, Fenster 9:20 bis 19:00, feste Tage je 28 Tage, 4 Gewittertage, Verschleißfaktor | `regeln.js` `PLAN` |
| S14 | Dauern in den Abläufen, die im Detailbuch fehlen: Kamerasuche 2 bis 6 Minuten, Prüfung der Technik 6 bis 12, Versorgung 3, Anflug der Luftrettung 9 bis 14, Netz zurück nach 20 bis 50, Verdichtertausch 60 bis 110, Kontrolle nach der Räumung 10, Freigabe durch die Feuerwehr 15 | `ablaeufe.js` |
| S15 | Befunde: Bahn 35 % frei, 30 % unsicher (Neustart klappt zur Hälfte), 35 % defekt; Notfall 55 % leicht, 33 % ernst, 12 % kritisch; Brandmelder 45 % echt; zweite Kälteanlage fällt ohne Reserve zu 30 % aus | `ablaeufe.js` `neu` |
| S16 | Auslöser der Räumung ist ein Brandmelder (Pyramide, Kesselhaus, Polarlichterhalle); Brandschutz aus Kapitel 11 (Sprinkler, Wassernebel) hält das Feuer klein | `ablaeufe.js` |
| S17 | Räumzeit ohne Modul `gaeste`: 2 Minuten Vorlauf + weitester Weg zu einem Ausgang (276 m, Luftlinie mal 1,3) mit 1 m/s + doppelte Durchflusszeit durch 10 Notgassen zu 3 m und das Tor (9 m) bei 1,3 Personen je Meter und Sekunde. 10.000 Gäste: 13,2 Minuten | `ablaeufe.js` Schritt `rot`, `regeln.js` `AUSGANG` |
| S18 | Gäste im Park ohne Modul `gaeste`: Tageskurve aus 8.500 Besuchern (Detailbuch J): Anstieg bis 13 Uhr auf 85 %, ab 17 Uhr Abfluss | `regeln.js` `gaesteVorgabe` |
| S19 | Außenbahnen bei Gewitter: die 5 Schienenbahnen im Freien, Leuchtturm, Sturmbucht, Hafenrundfahrt, Wildwasserbahn (Sturz außen). Gewitter: 25 bis 45 km/h, zieht in 0 bis 8 km vorbei | `regeln.js` `BAHN`, `ablaeufe.js` |
| S20 | Evakuierung einer Bahn dauert 80 bis 100 % des Zeitziels, dazu 2 Minuten Anmarsch; ohne freies Evakuierungsteam das 1,5-Fache | `ablaeufe.js` |
| S21 | Zufall kommt aus einem eigenen Generator aus `seed` und Tag, nicht aus `ctx.rng`: So verschiebt weder die Schrittweite noch ein anderes Modul den Plan | `regeln.js` `zufall` |
| S22 | Die Alarmstufe geht beim Tageswechsel zurück, wenn kein Ablauf sie braucht | `index.js` `tagesbeginn` |
| S23 | Torplan: 8:30 auf, 20:00 Welten zu, 22:30 Eingang zu | `index.js` `ROUTINE` |
| S24 | Sektor „Eingang“ ist alles außerhalb der Zonen bis 70 m ums Stahltor; „Servicebereich“ ist der Betriebshof | `geo.js` `sektorVon` |
| S25 | Zufriedenheit in Punkten: verstrichene Frist −1 (schwer −2), verschleppt −2, falsche Wahl −1 bis −3, Wasser und Snacks +1 | `index.js`, `ablaeufe.js` |
| S26 | Notfall- und Evakuierungsteam sitzt bei Sanität · Parkfeuerwehr; nachts (22:00 bis 6:30) sind Prävention, Evakuierungsteam und Sanitäter dienstfrei (Detailbuch H: nachts 60 Personen) | `index.js` `kader`, `lage` |

## Was fehlt

- **Punkt 17 ist nicht erreicht** (86,0 %, 101 Zellen über 60 s, höchstens 82 s).
- Innenräume sind nicht gemessen (keine Raumpläne in der Karte), nur die Luftlinie ab Zugang im Haus.
- Die Notgassen fehlen in der Karte: Notarztwagen und Räumung rechnen dort mit Luftlinie mal 1,3.
- Räumung: Die Dauer ist die Formel S17. Der Gästestrom aus `gaeste` (Abnahmepunkt 19) ist nicht angebunden; das Modul wartet nicht auf „Park leer“ von dort.
- Die Kopplung an `bahnen`, `netze` und `gaeste` folgt dem Wortlaut des Vertrags (`status`, `ok`, `dichte`, `verschleiss`) und ist mit Attrappen der Lagen getestet, nicht gegen die echten Module: Die entstehen gleichzeitig.
- Die Ist-Besetzung aus `betrieb` wirkt nicht auf die Teams. Die Teams haben immer Sollstärke.
- Wetter: Es gibt kein Modul. Gewittertage kommen aus dem Seed; liefert später `ctx.lies('wetter').gewitter` einen Wert, gilt der.
- Drohnen und Patrouillenwagen sind Zustand, lassen sich aber nicht einzeln schicken. Für die Meldungen der Kameras gibt es keinen eigenen Befehl: Der Mensch am Kameraplatz entscheidet.
- Brandschutz (Sprinkler, Wassernebel, Rauchabzug, Hydranten) steht nur in den Texten der Räumung, nicht als eigener Zustand.
- Erste-Hilfe-Räume der vier Infopunkte sind keine Stationen: Sanitäter kommen nur von den zwei medizinischen Stationen.
- Tourniquet-Spender sind gezählt, aber nicht je Zelle zugeordnet.
- `ctx.rng` wird nicht benutzt (S21).
- `node --test test/park/` geht unter Node 22.17.1 nicht (siehe Testbefehl).

