# Park-Simulation: Modul `bahnen`

Betrieb und Fahrphysik der 14 Fahrgeschäfte (Auftrag Kapitel 15, Detailbuch C1 bis C14; Abnahmepunkte 5, 6, 7, 8). Vertrag: `docs/park/sim.md`.
Alle Messwerte hier stammen aus `node --test "test/park/*.test.mjs"` und `node tools/park/sim_bahnen.mjs --bericht` vom 28.12.2026.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/bahnen/index.js` | Modul nach Vertrag: Zustand, Tag, Befehle, `lage`, `pruefe`; dazu `zuege` |
| `js/park/sim/bahnen/fahrt.js` | Liste der 14 Fahrgeschäfte, `fahrt`, `stationen`, Lage der Züge, Betriebslauf, Leistung, Räumungszeit |
| `js/park/sim/bahnen/kurve.js`, `physik.js` | geschlossener kubischer Spline nach Bogenlänge, mitgeführter Rahmen; Energiebilanz, Abschnitte, Querneigung, g-Werte je Wagen |
| `js/park/sim/bahnen/bloecke.js`, `boote.js` | Blocksicherung; Boote, Themenwagen, Turmgondel |
| `js/park/sim/bahnen/*.gen.js` | gefahrene Strecken, Bootslinien, Stützen mit Lichtraumprüfung (erzeugt, nicht von Hand ändern) |
| `tools/park/sim_bahnen.mjs` | Werkzeug, 7 bis 16 Sekunden, Ergebnis wiederholbar; `_plan` (Betriebsplan je Bahn), `_strecke` (Entschärfen, Entflechten), `_linien`, `_stuetzen` |
| `tools/park/sim_bahnen_aenderungen.json` | jede Änderung an den Verlaufspunkten: Punkt, vorher, nachher, Grund |
| `test/park/sim-bahnen.test.mjs`, `-strecke`, `-zuege` | 34 Tests |
| `test/park/sim-hilfe.mjs` | Testhilfe, gleiche Datei wie in den Modulen netze und sicherheit |

## Schnittstelle

Kennungen: `bahn-dive`, `bahn-mlc`, `bahn-inka`, `bahn-familie`, `bahn-schweber`, `bahn-flug`, `bahn-eis` (wie in `PARK.bahnen`), `leuchtturm`, `sturmbucht`,
`schmugglergrotte`, `hafenrundfahrt`, `pyramide-grabkammern`, `pyramide-wildwasser`, `nordlicht`. Überall geht auch der Name aus der Tabelle C1.

**Befehle:** `schliessen`, `oeffnen`, `zuege { zahl }`, `fernstopp`, `freigabe`, `notstopp`, `technik`, `neustart`, `evakuierung`, `wartung { sofort }`, `gewitter { km }`.
Jeder nimmt `bahn`; `schliessen`, `oeffnen`, `fernstopp`, `freigabe` auch `bahn: 'alle'`.

**`lage`:** `{ fahrgeschaefte: { [kennung]: … }, offen, gesamt, proStunde, sollProStunde, inFahrt, festsitzend, gaesteHeute, gewitterKm, zentralSperre }`. Je Fahrgeschäft:
`status, phase, grund, seit, zuege, zuegeMax, proStunde, soll, wartezeit, schlange, g { max, min, seit }, gaesteHeute, fahrtenHeute, ausfallMinuten, anBord, festsitzend, defekt, rest,
sensoren { vibration (mm/s), temperatur (°C), verschleiss (0 bis 1) }, wartung ('', faellig, geplant, laeuft), raeumung { minuten, ziel }, personalSoll, plaetze, takt, groesse, aussen, ort`.

**Status:** geschlossen, wartung, pruefung (Phase „Zwei Personen prüfen“, dann „Leerfahrt“), bereit (Freigabe erteilt), offen, stoerung (niemand an Bord), stillstand (Gäste an Bord,
Blöcke halten), evakuierung, wettersperre, fernstopp, notstopp.

**Ereignisse:** `bahnen-offen`, `-stillstand`, `-stoerung`, `-technik`, `-evakuierung`, `-geraeumt`, `-wetter`, `-fernstopp`, `-notstopp`, `-personal`, `-wartung-faellig`, `-gewartet`; dazu `bahn`, `ort`, `zeit`, `uhr`.

**Für die Ansicht:**
- `fahrt(id, sekunde, wagen?)` → `{ ort [x, y, Höhe], richtung, oben, tempo (km/h), g { vertikal, quer, laengs }, abschnitt, szene { nr, von, text }, meter, dauer, fertig }`. `wagen` 0 ist der vorderste.
- `stationen(id)` → Szenen als `{ meter, text }`, beim Leuchtturm `{ sekunde, text }`. Jede hat ihren eigenen Meter und kommt in `fahrt` vor. Beim Sturz der Maschine steht der Wartebereich (Szene 1) bei Meter 0, solange der Zug noch in der Station steht, die Station selbst ab Meter 3.
- `zuege(id, parkminute, z?)` → je Einheit `{ nr, ort, richtung, tempo, meter, faehrt, block, blockName, wagen: [[x, y, Höhe], …] }`. Ohne `z` der Fahrplan bei vollem Betrieb. Mit `z` der wirkliche Betrieb nach einer eigenen Fahrplanuhr (`fz`, `steht`, `halte`, `heim` im Zustand):
  - Halt (Störung, Fernstopp, Notstopp): Züge rollen bis zum Haltepunkt ihres Blocks und bleiben dort, auch während der Räumung. Boote bleiben stehen (nur wer schon stürzt, fährt bis zum Ende des Auslaufs), die Turmgondel bleibt auf ihrer Höhe.
  - Räumung: Die Turmgondel sinkt mit dem Notablass, der Notantrieb zieht die Gondeln am Seil in die Station.
  - Neustart: Es geht dort weiter, wo der Halt war. Schluss, Gewitter, Schließen: Jede Einheit fährt an ihren Platz (Züge in die Station und an die Haltepunkte davor, Boote hintereinander vor den Einstieg, Gondeln gleichmäßig am Seil).
  - Die Ansicht rechnet eine Minute (`tick` mit `dt = 1`) und zeigt dann diese: `parkminute` von `z.uhr − 1` bis `z.uhr`. So springt nichts (gemessen: 671.916 Sekundenschritte, höchstens 0,6 m mehr als das Tempo erlaubt). `nr` beginnt nach einer Betriebspause neu.
- `STUETZEN` aus `stuetzen.gen.js`: `[x, y, Höhe, Fuß x, Fuß y]`. Der erste Aufruf je Bahn kostet einmal 5 bis 100 ms (Profil und Fahrplan, unter Fremdlast gemessen), danach 0,1 bis 0,2 ms.

**Liest von anderen Modulen** (fehlt eines, gilt die Vorgabe): `leitung.oeffnung { von, bis }` (9 bis 20 Uhr), `betrieb.stationen[…] { name, ist }` (volles Personal), `gaeste.orte[…] { name, schlange, wartezeit }`
(eigene Schlange; sonst nennt `lage` genau diese beiden Zahlen), `netze.fahrgeschaefte[Name].frei` (Strom und Wasser da), `sicherheit.gestoppt[…] { bahn, grund }` (nichts gestoppt), `wetter.gewitterKm`. Mit den fünf Nachbarmodulen im Stand vom
28.12.2026 vier Tage gemeinsam gelaufen, nach der Nacharbeit wiederholt: beide Modi, `pruefe` leer.

## Verhalten in den beiden Modi

- **Überlagerte Befehle:** `schliessen` gilt auch für eine Bahn, die gerade steht: Nach Freigabe oder Neustart fahren die Züge nur noch in die Station. Löst Gewitter einen Fernstopp ab, fahren sie die Runde zu Ende, niemand sitzt fest.
  `wartung { sofort }` beginnt in der nächsten Minute, auch während der Wettersperre oder nach einem geräumten Fernstopp. Mit Gästen an Bord, bei einer Störung und bei einem Stopp von außen (Strom, Zentrale) lautet die Antwort nein, mit Grund.
- **Erst heim, dann prüfen:** Eine Leerfahrt oder Wiederöffnung beginnt, wenn alle Einheiten an ihrem Platz stehen (Achterbahnen 3 bis 4 Minuten, Schmugglergrotte 5, Leuchtturm und Hafenrundfahrt 10, Schweber 11, Sturmbucht 12, die übrigen 3 bis 4).
- **Beide:** Morgenprüfung ab 7 Uhr (45 Minuten zu zweit, drei Leerfahrten, Freigabe), Öffnung, Schluss. Außenbahnen schließen von selbst, sobald Blitze näher als 20 km sind (Sicherheit geht vor).
  Wer 15 Minuten nach Schluss noch in einem Zug sitzt, wird von der Nachtschicht herausgeführt. Räumt die Zentrale den ganzen Park (Stoppgrund „Räumung“), steigen alle sofort aus;
  nennt sie „Technik“ oder „…, geräumt“ als Grund, sind die Gäste schon draußen.
- **Simulation:** Ein Defekt bleibt, bis `neustart`, `technik` oder `evakuierung` kommt. Die Wettersperre fällt nur durch `freigabe`, mit der Freigabe der Zentrale (30 Minuten nach dem letzten Blitz) oder am nächsten Morgen. Wartung nur auf Befehl; ab 70 Prozent Verschleiß melden sich die Sensoren, danach steigt die Störungsrate.
- **Casual:** Technik nach 2 Minuten; dauert die Reparatur über 20 Minuten, werden die Gäste zuerst geräumt. Freigabe nach dem Gewitter und Wartung in der Nacht laufen von selbst.
- **Weich:** Steht etwas zwei Tage ohne jede Entscheidung, repariert es die Werkstatt in der Nacht (gemessen 2,5 Tage). Das folgt Sebis Vorgabe „Der Park läuft immer weiter“ und begrenzt „bleibt, bis jemand handelt“. Abschaltbar in `P.werkstattNach`.

## Abnahmepunkte: Messwerte

**5 Schienenbahnen: geschlossen, volle Runde, Grenzwerte (+4,5 / −1,2 / 1,2 g) – erreicht.** g-Werte über alle Wagen; für vier Bahnen unabhängig aus dem Weg nachgerechnet, Abweichung höchstens 0,1 g.

| Bahn | Länge m (Auftrag) | Höchsttempo km/h | Fahrzeit s | vertikal g | quer g | Inversionen |
|---|---|---|---|---|---|---|
| Der Sturz der Maschine | 732,6 (722) | 109,4 (110) | 117 | +4,40 / −1,11 | 0,96 | 2 |
| Volldampf | 953,2 (958) | 97,0 (97) | 95 | +4,44 / −1,13 | 1,10 | 2 |
| Die Rache der Inka | 641,4 (641) | 77,3 | 91 | +3,04 / −0,98 | 1,11 | 4 (4) |
| Familienachterbahn | 294,5 (295) | 44,2 | 58 | +1,86 / +0,87 | 0,26 | 0 |
| Der Dschungel-Schweber | 321,0 (321) | 3,6 | 324 | +1,0 | 0,0 | 0 |
| Flug über die Arktis | 949,6 (946) | 55,3 | 144 | +4,12 / +0,59 | 0,46 | 0 |
| Durch das Eis | 266,5 (266) | 37,5 | 68 | +1,98 / +0,93 | 0,38 | 0 (0) |

Sturz der Maschine: 3 Sekunden Halt auf 44,3 m, steilste Stelle 89,7 Grad, Schacht 5,3 m tief. Volldampf: erster Launch 0 auf 72 km/h, Hügel 27,6 m.

Zweiter Launch von Volldampf: 45 auf 97 km/h, mit einer Zutat, die der Auftrag nicht nennt. Vom Hallenboden (1,8 m) auf die Dächer (12 m) bleiben von 72 km/h selbst ohne jede Reibung nur 51 km/h; mit üblicher
Rollreibung (0,009) und Luftwiderstand sind es 38,5. Ein kurzer Schub davor („Dampfstoß vor dem zweiten Launch“, 14,5 m, 2,5 m/s²) bringt den Zug auf die 45 km/h. Strecke, Stützen und Takt sind unverändert.

**6 Lichtraum, Stützen, Blocksicherung – erreicht, mit den Ausnahmen unten.**
- 4.161 Stellen geprüft: kein fremdes Gebäude im Umkreis von 2,5 m, kleinster Durchgang über begehbaren Feldern 5,06 m, kleinster Abstand zweier Schienenmitten 5,01 m.
- Stützen: 0 auf begehbaren Feldern, 0 in fremden Gebäuden oder Kulissen, 0 im Wasser. Fuß nur auf Grünfeldern (T), in der eigenen Halle auf festen Feldern außerhalb der Räume (Eiswand, Forschungslager, Eisbar, Themenfahrt).
- Gemalt sind andere Stützen als die der Simulation: 177 mit 335 Füßen (`tools/park/data/stuetzen.json`, ausgegeben von `wetterkarte.py stuetzen`), auch davon keine auf Wegen, Türen, in fremden Gebäuden oder im Wasser.
- Säulen und Ausleger: Jede der 340 Stützen (133 in den eigenen Hallen) hält mindestens 2,64 m Abstand zu jedem anderen Gleis und zu den Fahrspuren der Boote und Themenwagen (Vorgabe 2,5 m; Flug über die Arktis 2,71 m, Durch das Eis 3,38 m). Vor der Nacharbeit standen 18 Säulen darunter, drei davon praktisch im Gleis von Durch das Eis.
- Ausnahmen vom Durchgang und von „Stützen nie in Gebäuden“, Meter ab dem ersten Verlaufspunkt: Sturz der Maschine 0–91 und 716–732 (Gießhalle: Station, Presshammer, Lift durchs Dach, Hallentor); Volldampf 0–124 und 940–952 (Turbinenhalle: Station, Launch im Tunnel); Rache der Inka 0–38 und 635–641, Familienachterbahn 0–29 und 289–294 (Stationsgebäude); Flug über die Arktis und Durch das Eis ganz (Polarlichterhalle).
- Eine Stützweite von 41 m: Volldampf ab Meter 149 über dem Verteilerplatz (Feld 272/372). Im Umkreis von 12 m gibt es kein zulässiges Feld für einen Fuß; angenommen ist dort ein Bogenträger.
- Kulissenbauten haben in den Daten keine Höhe. Unter der Strecke darf ihr Dach höchstens bis Schiene − 2,5 m reichen. Durchfahrten in Bodennähe: Sturz der Maschine Meter 202–210 (Feld 179/339, Schacht) und 247–253 (Feld 179/371).

| Blocklauf, 1 Stunde | Züge | Blöcke | Abstand s | Gäste (Tabelle) | Sekunden mit Wagen zweier Züge im selben Block | kleinste Lücke zweier Züge m |
|---|---|---|---|---|---|---|
| Der Sturz der Maschine | 3 | 6 | 80 | 810 (810) | 0 | 14,5 |
| Volldampf | 3 | 5 | 62 | 1.160 (1.160) | 0 | 4,5 |
| Die Rache der Inka | 2 | 4 | 90 | 1.120 (1.120) | 0 | 28,7 |
| Familienachterbahn | 2 | 3 | 80 | 900 (900) | 0 | 12,0 |
| Flug über die Arktis | 3 | 11 | 72 | 1.000 (1.000) | 0 | 4,5 |
| Durch das Eis | 2 | 5 | 72 | 700 (700) | 0 | 3,2 |

Gemessen an den Wagen, die `zuege` liefert, gegen die Blockgrenzen `von` und `bis` in `strecken.gen.js`. Am Haltepunkt (`mitte`) steht die Zugmitte, die Grenze liegt 1 m vor der Zugspitze; zwei Haltepunkte
liegen mindestens Zuglänge und 2 m auseinander. Dafür endet die Schlussbremse am Flug über die Arktis einen Punkt früher (Punkt 245 statt 246, Stationsblock 17,5 statt 13,0 m bei 13,0 m Zuglänge), und zwei Haltepunkte sind entfallen, deren Block
kürzer war als der Zug: der Liftfuß der Familienachterbahn (12 m bei 15 m Zuglänge) und das Ende des Antriebs bei Durch das Eis (11,5 m bei 9,8 m Zuglänge).

Mit den drei Zügen aus dem Detailbuch wartet ein Zug vor der Station im Mittel 73 s (Sturz der Maschine) und 57 s (Volldampf); zwei Züge halten denselben Takt.

**7 Kapazität – erreicht:** Summe aus Abfahrten und Plätzen im Stundenlauf 10.630 Gäste pro Stunde (Auftrag 10.630), jedes Fahrgeschäft trifft seinen Wert.

**8 Boote, Gondeln, Turm – erreicht:** Alle fahren ihre Runde und zeigen jede Szene.

| Fahrt | Einheiten | Runde | km/h | vertikal g |
|---|---|---|---|---|
| Sturmbucht | 30 zu 6 | 192,3 m (192), 703 s | 3,7 | 1,0 |
| Die Schmugglergrotte | 6 zu 8 | 137 m, 244 s | 2,2 | 1,0 |
| Hafenrundfahrt | 4 zu 16 | 471 m, davon Kanal 320 m (319), 465 s | 4,0 | 1,0 |
| Pyramide: Grabkammern | 3 zu 14 | 112 m, 170 s | 2,5 | 1,0 |
| Pyramide: Wildwasserbahn | 3 zu 10 | 186 m, 120 s, Bootslift 22 m senkrecht | 73,9 | +3,37 / +0,35 |
| Die Legende des Nordlichts | 3 zu 14 | 119 m, 181 s | 2,5 | 1,0 |
| Leuchtturm der Winde | 1 zu 40 | 55 m Hub, 600 s | 4,7 | 1,0 |
| Der Dschungel-Schweber | 18 zu 4 | 321 m, 324 s | 3,6 | 1,0 |

Wildwasserbahn alle 0,05 s abgetastet; längs beim Eintauchen −1,34 g (der Auftrag nennt längs keinen Grenzwert). Von 553 Punkten der Sturmbucht liegen 4 auf einem Baufeld am Ufer (Feld 119/220, 153/282 m), wie in der Linie von `PARK`.

**Räumung (gerechnet, Zeitziel):** Sturz der Maschine 6,0 (8), Flug über die Arktis 6,2 (12), Dschungel-Schweber 5,7 (6), Rache der Inka 5,5 (6), Sturmbucht 4,9 (6), Leuchtturm 4,2 (6), alle anderen höchstens 3,6 (6) Minuten.

**Rechenzeit:** ein Tag im Median 5 bis 13 ms (dt 30 und dt 1). Der erste Tag nach dem Laden braucht einmal 46 bis 270 ms (Blockläufe und Aufwärmen, gemessen bei über 60 fremden Node-Prozessen); unter dieser Last kamen auch später einzelne Tage auf bis zu 240 ms Uhrzeit. dt = 1, 7, 30 und 60 geben denselben Zustand.

## Geänderte Verlaufspunkte

`PARK` ist unberührt. Mit den Punkten der Quelle verletzen alle sechs Achterbahnen die Grenzwerte:

| Bahn | vertikal g mit den Punkten der Quelle | quer g | nach Ausgleich der Rundung (0,05 m im quadratischen Mittel) |
|---|---|---|---|
| Der Sturz der Maschine | +18,7 / −2,9 | 2,8 | +10,4 / −2,2 / quer 2,0 |
| Volldampf | +7,9 / −2,2 | 2,8 | +6,5 / −1,9 / quer 1,8 |
| Die Rache der Inka | +5,6 / −2,2 | 2,6 | eingehalten |
| Familienachterbahn | +5,3 / −1,5 | 2,7 | eingehalten |
| Flug über die Arktis | +7,9 / +0,7 | 1,3 | +5,3 |
| Durch das Eis | +3,7 / −0,3 | 1,8 | eingehalten |

Die Quelle ist auf 0,1 m gerundet, dadurch zittert die Krümmung. Alle Punkte der sieben Bahnen sind deshalb leicht ausgeglichen. Darüber hinaus, jeder Punkt einzeln in `tools/park/sim_bahnen_aenderungen.json`:

| Bahn | Punkte | Größte Änderung (vorher → nachher) | Grund |
|---|---|---|---|
| Sturz der Maschine | 65–94 | P86 229,6/463,3/1,7 → 229,2/475,1/1,1 | Sturztal auf gleichbleibend 4,1 g gerechnet (vorher 9,3 g) |
| | 95–109 | P100 221,4/483,5/29,3 → 220,5/492,1/31,3 | Immelmann 8 m nach Süden und Scheitel geweitet (vorher 10,4 g) |
| | 110–119 | P113 Höhe 4,5 → 8,1 | Tal hinter dem Immelmann (vorher 6,3 g) |
| | 120–132 | P124 Höhe 18,1 → 13,3 | Kuppe der Zero-G-Roll flacher |
| | 195–233 | P210 Höhe 3,0 → 6,7 | Wendel: Schienenmitten 5 m auseinander |
| Volldampf | 29–39 | P32 Höhe 5,1 → 5,7 | 5 m Durchgang über dem Weg |
| | 132–140 | P135 Höhe 19,8 → 18,7 | Fuß des Hügels (über 4,5 g bei 97 km/h) |
| | 153–172 | P166 366,0/334,5 → 366,6/333,3 | Kehre hinter dem Hügel (4,6 g) |
| | 173–200 | P187 Höhe 9,6 → 10,6 | Lichtraum über der Premium-Lounge |
| | 203–211 | P206 383,7/331,2/22,5 → 382,7/332,4/21,6 | Korkenzieher unter −1,2 g und über 1,2 g seitlich |
| Rache der Inka | 14–34, 87–107 | P24 Höhe 16,2 → 18,4; P97 15,9 → 13,7 | Kreuzung 5 m auseinander |
| Durch das Eis | 0–65 | P22 Höhe 3,4 → 6,2 | Kreuzung 5 m auseinander |
| Flug über die Arktis | 27–59, 95–108, 121–137, 146–187, 214–244 | P242 Höhe 11,5 → 17,7 | Kreuzungen mit sich selbst und mit Durch das Eis 5 m auseinander, dabei Lichtraum unter dem Hallendach (24 m) |

Zusätzliche Antriebe (Reibräder), weil die Energie allein nicht reicht: Flug über die Arktis drei und ein zweiter Aufstieg, Durch das Eis einer.

## Annahmen

| Nr. | Annahme | Ändern in |
|---|---|---|
| B1 | Zugzahlen: Rache der Inka, Familienachterbahn, Durch das Eis je zwei, Flug über die Arktis drei Züge (kleinste Zahl, die den Takt hält). Wagen je Zug 3, 5, 7, 10, 5, 7 | `sim_bahnen_plan.mjs` |
| B2 | Rollreibung 0,008 bis 0,014 und Luftwiderstand 2,2 bis 3,5 · 10⁻⁴ je Meter; Station 2,5 m/s, Lift 3 bis 4 m/s, Aufstieg in die Polarnacht 6 m/s | `sim_bahnen_plan.mjs`, `physik.js` |
| B3 | Vier Inversionen der Rache der Inka, Zero-G-Roll und Korkenzieher sind Rollen um die Schiene an den Kuppen; der überhöhte Hügel von Volldampf neigt über 90 Grad und zählt als Inversion | `sim_bahnen_plan.mjs` |
| B4 | Gelände eben auf Höhe 0. Stützen alle 12 m, Ausleger bis 6 m, Portal bis 12 m; eine Stütze ist eine senkrechte Säule mit waagerechtem Ausleger auf Schienenhöhe | `sim_bahnen_stuetzen.mjs` |
| B5 | Fahrlinien, die PARK nicht hat: Schmugglergrotte (Umriss auf 72 Prozent), Grabkammern und Nordlicht (Schleife im Raum aus `PARK.innen`), Hafenrundfahrt (Kontorhaus, Hafenbecken, Kanal West hin und zurück, Begegnung mit 2,9 m Mitte zu Mitte) | `sim_bahnen_linien.mjs` |
| B6 | Wildwasserbahn: Kanal auf 6 m, Lift bis 28 m, Austritt in der Südfassade, Bogen mit 16 m Radius in den See, Förderband zurück | `sim_bahnen_linien.mjs` |
| B7 | Gefälle der Sturmbucht je Abschnitt 1 bis 30 Promille, zusammen 1,3 m; ein Förderband hebt zurück ins Bootshaus | `sim_bahnen_linien.mjs` |
| B8 | Leuchtturm: Gondel von 3 auf 58 m, 80 s auf, 140 s oben, 80 s ab, je 150 s Ein- und Ausstieg | `sim_bahnen_linien.mjs` |
| B9 | Räumung: ein Team je Zug, 2 m/s zu Fuß, Treppe 0,4 m/s senkrecht, 3 s je Gast (Liegeposition 10 s); Schweber mit Notantrieb 1,2 m/s; Sturmbucht fünf Teams, andere Boote zwei | `fahrt.js`, `raeumung` |
| B10 | Eine Störung je Fahrgeschäft in 20 Betriebstagen, bei vollem Verschleiß das 8,5-fache; Reparatur 8 bis 50 Minuten; Wartung alle 14 (Achterbahn), 21 oder 28 Tage, 120 Minuten | `index.js`, `P` |
| B11 | Ohne das Modul `gaeste`: 3.600 Wartende nach Leistung verteilt, mittags 20 Minuten Wartezeit | `index.js`, `P.andrang` |
| B12 | Fehlt Bedienpersonal, wird der Takt im Verhältnis Soll zu Ist länger; ohne Personal steht das Fahrgeschäft. Bei der Morgenprüfung kommt die zweite Person von der Technik | `index.js` |
| B13 | Blockgrenze 1 m vor der Spitze des haltenden Zugs, Haltepunkte mindestens Zuglänge und 2 m auseinander | `sim_bahnen.mjs` |
| B14 | Nach Schluss liegen Boote und Themenwagen im Abstand von 1,08 Längen hintereinander vor dem Einstieg; Gondeln bleiben am Seil. Räumung am Turm und am Seil beginnt nach 60 s (0,5 und 1,2 m/s) | `fahrt.js`, `NOT` |

## Was fehlt

- Die Innenräume der Halle (Eiswand, Forschungslager, Eisbar, Dark Ride) haben in `PARK.innen` keine Höhe. Gegen sie ist der Lichtraum von Flug über die Arktis und Durch das Eis nicht geprüft.
- Muss ein Zug auf freier Strecke am Haltepunkt eines Blocks anhalten, gelten beim Wiederanfahren die Fahrzeiten des Normalbetriebs. Im Stundenlauf kommt das nur einmal beim Einfahren der Züge am Flug über die Arktis vor.
- Leerfahrt auf der Karte: Zu sehen ist nur die fahrende Einheit (am Seil alle Gondeln). Anfang und Ende der Leerfahrt sind ein Schnitt, ebenso ein Wechsel der Zugzahl im laufenden Betrieb.
- Räumt das Modul `sicherheit` selbst, bleiben Turmgondel und Gondeln am Seil auf der Karte stehen, bis die Bahn wieder frei ist.
- Ansicht, Spritzwasser und Klang gehören nicht zu diesem Modul.
