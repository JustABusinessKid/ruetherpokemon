# Paket betriebshof: Betriebshof

Stand 29.12.2026. Verwaltung mit Dach, Kantine, Zentralwerkstatt, Sanitätsstation mit Feuerwehr, Anlieferung, Energiezentrale mit Wäscherei, Landeplatz, 18 Toiletten. 47 Punkte, 56 Figuren, 7 Tätigkeiten,
eine Wache, sieben Bildschichten. Quelle: Auftrag Kapitel 11 und 12, Detailbuch G. Alle Zahlen kommen aus der laufenden Simulation; fehlt sie, steht auf den Schirmen „Keine Verbindung“, nichts wirft.

## Was da ist

| Funktion | Datei |
|---|---|
| Zahlenwand (Zufriedenheit, Auslastung, Gäste, Beschwerden), Lagerunde um 11 Uhr: vier Weltleitungen berichten, danach **eine** Anweisung (Springer, solange einer frei ist, Reinigung, Wasser und Snacks) als echter Befehl | `js/park/betriebshof/haus.js` |
| Zwei Dachdrohnen: abheben, Livebild über den ganzen Park mit den Gästegruppen der Simulation, ziehen fliegt, Wärmebild, Sprung zum Störfall, zwei Minuten Ladung. Nicht bei Gewitter, Regen, dichtem Nebel, Schneetreiben | `drohne.js` |
| Kantine 7 bis 23 Uhr, kostenlos: Tablett, Tisch, Rückgabe; nach Oksanas Entscheidung ab 23 Uhr Suppe bei Frau Petkova; Speiseplan je Wochentag, freitags nach Christians Entscheidung bei Küchenchef Brömme | `arbeit.js` |
| Werkstatt: Steuerpult bewegt die Animatronikfigur, zwei Kulissen behalten die gewählte Farbe, Bahnwagen in Arbeit | `arbeit.js` |
| Energie: Leitpult mit Lastabwurf, zwei Trafos, zwei Generatoren mit Probelauf, Tank; Wäscherei mit Zahlen des Wäscheumlaufs | `arbeit.js` |
| Sanität: Untersuchung (senkt den Kater), Blaulicht, Löschübung an der brennenden Tonne vor der Halle | `hof.js` |
| Anlieferung: Jeden Morgen 5:30 bis 6:30 Uhr ein Kühlwagen am Tor Ost. Kennzeichen gegen die Voranmeldung, Poller und Schranke, Fahrt zur Rampe, drei Paletten prüfen (Fisch höchstens 7 Grad, Tiefkühl höchstens −18, Milch mindestens zwei Tage). Nach der dritten ist Schluss. Ohne Entscheidung lässt die Pforte ihn um 5:52 Uhr herein | `hof.js` |
| Landeplatz: Landeübung einmal am Tag bei Tageslicht. Einweiser holen jeden vom Kreis; am Boden darf man ins Cockpit | `hof.js` |
| Toiletten: ein Raum, die Tür entscheidet über Anlage, Welt und Spruch; Reinigungsplan mit Takt und Sauberkeit; der Parkleiter wischt selbst; Sammlung mit 18 Türsprüchen | `wc.js` |
| Bild | `js/park/bild/betriebshof.js`, `css/park/betriebshof.css`, `art/park/betriebshof/` |
| Spielstand, Zeitpläne von Wagen und Hubschrauber | `stand.js` |

Die vier Bilder schneidet `art/park/betriebshof/teile.py` aus den gebackenen Karten `park` und `park-werkstatt`; nach einem neuen Backen noch einmal laufen lassen.
Über den Baumkronen liegt das Nachtlicht der Welt nicht mehr: `imDunkeln` in der Bildschicht dunkelt Wagen, Schranke und Hubschrauber selbst ab.

## Kennungen für andere

`s.einmal`: `betriebshof-lagerunde`, `-loeschen`, `-check`, `-waesche`, `-wischen`, `-pruefung`, `-cockpit` (Tag). Sammlung `betriebshof-tuersprueche`. Dinge `betriebshof-tablett`, `betriebshof-leer`.
`landung(k)` und `flug(t)` in `stand.js`: Zeit und Lage des Hubschraubers. `wagen(k)`: der Lieferwagen des Tages.

## Was das Paket liest

- Rechenkerne `leitung`, `betrieb`, `netze`, `sicherheit`, `zentrale` über `js/park/gaenge/stand.js` (`lies`, `befehl`), dazu `gaeste`, `stoerfaelle` aus `simwelt.js`.
- `belegschaft`: `k.s.merk['belegschaft-broemme']` (Freitagsgericht). Plätze der benannten Leute sind zu deren Dienstzeit frei gelassen. Tritt das Paket auf, füllt es Kantine und Putzecke.
- `sicherheit`: Hat das Paket eigene Bildschichten, malt es den Rettungsflug; sonst malt ihn diese Schicht. Die Landeübung malt sie immer. Drohnen über der Karte `park` malt nur `sicherheit`.

## Messwerte (`node --test test/park/betriebshof-*.test.mjs`)

19 Tests: jeder Punkt und jede Figur mit und ohne Simulation, jede Figur steht zu ihrer Zeit auf ihrem Feld, jede Handlung bis zu ihrer Folge, jede Bildschicht zu vier Uhrzeiten. In 60 Tagen kommen 9 bis 29 falsche
Kennzeichen. Firefox 412 × 780: Hubschrauber, Wagen am Tor, Drohnenbild je 17 ms im Mittel der Bilder, wie der leere Hof.

## Fehlt

- Der Lieferwagen ist nicht der Wagen aus `betrieb` (dort zählt die Bestellung, nicht das Kennzeichen); angenommene und abgelehnte Paletten ändern den Bestand nicht: Der Rechenkern hat dafür keinen Befehl.
- Der Notarztwagen steht und blinkt, er fährt nicht. Seinen Einsatz draußen zeigt `sicherheit`.
- Ohne das Paket `belegschaft` essen in der Kantine nur die Rüthers.
