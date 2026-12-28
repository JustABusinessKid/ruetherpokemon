# Park-Simulation, Modul `betrieb`: Übergabe

Rechenkern ohne Ansicht für Auftrag Kapitel 9, 10 und 13 und Detailbuch D, G und H. Vertrag: `docs/park/sim.md`.
Abnahmepunkte 15 (Warenfluss) und 16 (Personal nach Schichtplan, 24-Stunden-Lauf).

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/betrieb/index.js` | Schnittstelle: `MODUL`, `neu`, `tick`, `befehl`, `lage`, `pruefe`, `BEFEHLE`, dazu `personal` und `weg` für die Ansicht |
| `js/park/sim/betrieb/stationen.js` | 95 Stationen mit Soll je Schicht aus Detailbuch H, Schichten, Kleidung (G3), 17 Betriebe mit Öffnungszeiten und Karte (D), 61 Artikel |
| `js/park/sim/betrieb/personal.js` | Besetzung je Station, Krankmeldungen, Pausen, Springer und Leihen, wer ist wo |
| `js/park/sim/betrieb/ware.js` | Weg der Ware in sieben Schritten (G1), Bestellungen, Verbrauch, Lager |
| `js/park/sim/betrieb/dienste.js` | Tagesablauf, Verkehr unten (G4), Reinigung, Abfall, Wäsche und Kostüme (G2), Kantine |
| `js/park/sim/betrieb/gaenge.js` | Gangnetz aus `PARK.gaenge.stuecke` (46 Knoten, 49 Teilstücke, 27 Zugänge), schnellster Weg mit Sperren |
| `js/park/sim/betrieb/wege.gen.js` | erzeugt: Ausgänge der Zugänge oben, Stichwege der 20 Räume unten, Fußwege zu 85 Stationen, Standfelder, Rundgang |
| `tools/park/sim_betrieb.mjs` | Werkzeug: rechnet `wege.gen.js` aus den beiden Rastern der Karten-JSON |
| `test/park/sim-betrieb.test.mjs` | 16 Tests |
| `test/park/sim-hilfe.mjs` | gemeinsame Testhilfe: `ctxZumTesten`, `laufe`, `rngVon` |

    node tools/park/sim_betrieb.mjs                          # wege.gen.js neu erzeugen (etwa 1,5 Sekunden)
    node --test "test/park/*.test.mjs"                       # 16 Tests, 16 bestanden
    node -e "import('./js/park/sim/betrieb/index.js')"       # lädt

`node --test test/park/` (Verzeichnis ohne Muster) scheitert unter Node v22.17.1 für jeden Inhalt mit „Cannot find module“. Das Muster in
Anführungszeichen ist die Schreibweise des Projekts (README).

## Zeit und Zufall

- `tick` rechnet jede Parkminute von `t.minute` bis `t.minute + dt` einzeln. `dt` = 1, 7, 30 und 60 ergeben byte-gleichen Zustand und
  dieselben Meldungen. Schon gerechnete Minuten rechnet `tick` nicht doppelt, eine Lücke bis zu zwei Tagen holt es nach.
- Zufall wird nur am Tagesbeginn gezogen (`ctx.rng`): eine Zahl je Kopf für die Krankmeldung, eine für Pausen und Rampe. Der Rest des
  Tages folgt daraus.
- Der Zustand ist reines JSON (9 bis 21 KB). Personen stehen nicht einzeln darin: Sie ergeben sich aus Plan, Krankmeldungen und Uhr.

## Befehle (`BEFEHLE`)

| Befehl | Felder | Wirkung |
|---|---|---|
| `schicht` | `station`, `schicht` (`frueh`, `haupt`, `spaet`, `nacht`), `zahl` | Schichtplan ändern: Köpfe einer Station in einer Schicht |
| `versetzen` | `von`, `nach`, `schicht`, `zahl?` | Person dauerhaft versetzen |
| `springer` | `nach`, `zahl?` | Springer schicken, bis zum Ende seiner Schicht (Fahrgeschäfte 8, Shops 3) |
| `reinigung` | `von`, `nach`, `zahl?` (`maschinen`, `hafen`, `dschungel`, `polar`, `plaetze`) | Reinigung umlenken, bis zum Ende der Schicht |
| `bestellen` | `artikel`, `menge?` | Bestellen. `artikel` ist ein Artikel, ein Betrieb, ein Lager oder `"alle"` (dann alles unter Meldebestand) |
| `dauerbestellung` | `artikel`, `an?` | Dauerbestellung: Der Artikel bestellt sich bei Meldebestand selbst |
| `lieferfenster` | `von`, `bis` (Minuten oder `"HH:MM"`) | Lieferfenster setzen, nur vor 9:00 Uhr |
| `oeffnen`, `schliessen` | `betrieb`, `nachPlan?` | Betrieb von Hand öffnen oder schließen, `nachPlan` gibt ihn an die Öffnungszeiten zurück |
| `aktion` | `portionen?` | Wasser und Snacks für Wartende aus dem Zusatzbestand des Dampfkessels (Detailbuch C16, D) |
| `gang` | `stueck`, `offen` | Teilstück eines Servicegangs sperren oder freigeben, löst die Umleitung aus |
| `fahrt` | `klasse`, `von`, `nach` | Fahrt unten anmelden (für andere Module): `rettung`, `sicherheit`, `technik`, `ware`, `reinigung` |

Im Modus **Simulation** bestellt niemand von selbst und niemand schickt Springer. Im Modus **Casual** bestellt das Modul bei
Meldebestand und schickt Springer zu unterbesetzten Fahrgeschäften und Shops. Umschalten geht mitten im Lauf (Test).

## Kennzahlen (`lage`)

- `personal`: `soll`, `ist`, `pause`, `krank`, `besetztePlaetze`, `unterbesetzt` (Stationen), `koepfe` im Plan, `leihen`
- `stationen[id]`: `soll`, `ist`, `pause`, `krank`, `fehlt`, `sollSchicht`, `plan`, `ort` in Metern, `ebene` (`oben` oder `gang`); `bereiche[name]` als Summe
- `lager.zentral[kuehl|tk|trocken|getraenke|reinigung]` und `lager.teil[welt]`: Bestand in Tagen, Soll in Tagen, Artikel unter Meldebestand
- `artikel[]`: Bestand in Zentrallager, Teillager und Küche, Meldebestand, bestellt, Dauerbestellung
- `bestellungen[]` (offen, mit Kennzeichen und Lieferschein), `vorschlaege[]` (unter Meldebestand, nicht bestellt)
- `betriebe[id]`: offen, Zeiten, verkauft, entgangen, ausverkaufte Artikel; `warenweg`: Lieferfenster, laufender Schritt, Zähler des Tages
- `sauberkeit[welt]` (0 bis 100), `toiletten` (längster Abstand, überfällige Anlagen), `abfall`, `waesche`, `kantine`
- `verkehr`: gesperrte Stücke, laufende Fahrten mit Ort; `bahnen[id]`: geprüft um, frei; `programm[]`: die 17 Punkte des Tages
- `personal(z, parkminute, ctx)`: alle Personen im Park mit `station`, `schicht`, `welt`, `kleidung`, `status`, `ort` in Metern, `ebene`
- `weg(z, station)`: Linienzug unten und oben, Zugang, Minuten

Meldungen (`ctx.melde`, `art` beginnt mit `betrieb-`): `krank`, `unterbesetzt`, `besetzt`, `springer`, `programm`, `rundgang`,
`bahn-nicht-frei`, `ware-ankunft`, `ware-ausweis`, `ware-wartet`, `ware-rampe`, `ware-eingelagert`, `nachschub`, `nachschub-wartet`,
`nachschub-aus`, `rueckfahrt`, `kuechen-holen`, `meldebestand`, `bestellt`, `ausverkauft`, `ohne-personal`, `umleitung`, `sauberkeit`,
`reinigung-ohne-mittel`, `abfall-voll`, `abfall-liegt`, `abfall-abtransport`, `abfall-abgeholt`, `waesche-fehlt`, `waesche-hotel`,
`kantine-leer`, `wartung-faellt-aus`, `uebung`, `drohnen-fallen-aus`.

Gelesen aus anderen Modulen, jeweils mit Vorgabe, wenn das Feld fehlt: `gaeste.imPark` (Gäste im Park), `gaeste.bereiche[welt]`
(Zahl oder `{ personen }`), `gaeste.essen[betrieb]` (Portionen je Minute); `netze.gaengeGesperrt` und `sicherheit.gaengeGesperrt`
(Nummern der Teilstücke).

## Personal in Zahlen

- 95 Stationen in den 16 Bereichen der Tabelle H. Früh und Haupt zusammen ergeben je Bereich die Zahl der Tabelle: 395.
- Köpfe je Tag: Früh 239, Haupt 156, Spät 277, Nacht 60, zusammen 732.
- Nachts 60: Sicherheit 20, Bereitschaft 10, Zentrale 5, Reinigung 20, Technik 1, Hotels 4 (3 und 1).
- Jede Person: 5 Minuten Umkleide, 3 Minuten Kostümausgabe, Fahrt durch den Gang zum Zugang, Fußweg oben. Rüstzeit je Station 8 bis 12 Minuten.

## Messwerte der Abnahmepunkte

| Punkt | Messung | Wert |
|---|---|---|
| 16 | Soll und besetzte Plätze von 12:00 bis 14:00 Uhr, ohne Krankmeldung | 395 und 395, je Bereich wie Tabelle H |
| 16 | Soll und Personen im Dienst nachts (22:30 bis 6:15 Uhr) | 60 und 60, je Bereich wie Detailbuch H |
| 16 | Mittagsspitze mit Krankmeldungen (Seed 11, Casual) | 384 von 395 Plätzen besetzt, 11 krank, 9 Stationen unterbesetzt und gemeldet |
| 16 | 3 Läufe über 24 Stunden (Casual und Simulation, mit Krankmeldungen), Selbsttest nach jeder Minute | 4.320 Selbsttests, 0 Verstöße |
| 16 | Standorte des Personals über 24 Stunden gegen die Raster der Karte | 384.653 Standorte: unten 55.625 von 55.625 auf Gangfeldern, oben 82.946 auf begehbaren Feldern, 246.082 im Haus der Station oder in der Kantine, 0 daneben |
| 15 | Burger im Kesselhaus über drei Tage (Tagesbedarf 486) | Zentral 971 → Nachschub Tag 1: Zentral 486, Teil 486 → Lieferung Tag 2: Zentral 971 → Tag 3, 6:45 Uhr: Küche 486 |
| 15 | Schritte je Tag ab Tag 2 | 1, 2, 3, 4, 6, 5, 5, 7, 7, 5, 5, 7, 7 (zwei Transporter, vier Teillager) |
| 15 | Bilanz nach drei Tagen | angeliefert 28.004, verkauft 71.835, verworfen 3.364, Kantine und Reinigung 2.057, Bestand 137.744, Fehler 1,2e-8 |
| 15 | Bestand in Tagen nach drei Tagen (Casual) | Kühl 0,9, Getränke 4,2, Trocken 11,2, Reinigungsmittel 26,5, Tiefkühl 4,2; alle Teillager 1,0; ausverkauft 0 |
| – | Simulation ohne Bestellung | Tag 1: Frischware 2 → 1 Tag, 44 Vorschläge, Meldung; Tag 4, 7:00 Uhr erste Meldung „ausverkauft“; ab Tag 4: 43 Artikel aus, 12.171 Portionen entgangen, Umsatz 65.913 statt 240.000 Euro |
| – | Bestellung nur an einem Tag ausgelassen | Frischware fällt auf 0 Tage Puffer, 1 Artikel aus (Kaviar, nach einer Mindermenge) |
| – | Rampe ohne zwei Personen | Lieferung wartet ab 5:04 Uhr, Prüfung 9:20 Uhr, 44 Posten wegen 250 Minuten Standzeit abgelehnt |
| – | Gleichlauf dt = 1, 7, 30, 60 über zwei Tage | 0 Bytes Abweichung im Zustand, Meldungen gleich (149) |
| – | Ein Tag mit dt = 1 | Median 12,8 bis 17,7 ms in sechs Messreihen zu je neun Läufen, schnellster Lauf 9,3 ms; der Rechner war dabei geteilt (Grenze 50 ms) |
| – | Toiletten: 18 Anlagen, längster Abstand zwischen zwei Reinigungen | 18 Minuten bei 677 Reinigungen am Tag; mit einer statt vier Kräften in den Maschinen 66 Minuten |
| – | Gangnetz | 2.203,9 m; größte Abweichung zu `wegAbZentrale` der Karte 14,4 m |
| – | Verkehr | Zentrallager → Teillager Maschinen 52 s, mit gesperrtem Ringstück 130 s; Rettung Sanität → Polarhalle 37 s; Warenfahrt wartet 30 s auf die Rettung |

Abnahmepunkt 15: erreicht. Abnahmepunkt 16: erreicht.

## Eigene Annahmen

**Personal**
1. Das Detailbuch nennt Köpfe zur Mittagsspitze, nicht je Schicht. Muster je Station: Ablösung Früh/Spät (Fahrgeschäfte, Prävention,
   Notfall, Sanitäter), rund um die Uhr (Sicherheit, Zentrale, Bereitschaft, Reinigung), nur Haupt (Stände, Direktion, Verwaltung),
   gemischt (Gastronomie, Technik, Hotels, Kantine, Lager, Wäscherei), Haupt mit kleiner Spätschicht (Shops, Einlass, Information),
   Abendbetriebe mit Vorbereitung mittags und doppelter Spätschicht.
2. 395 sind Plätze. Von 13 bis 15 Uhr überlappen Früh und Spät: bis zu 672 Personen im Park, besetzt bleiben 395 Plätze. In dieser
   Zeit macht die Frühschicht Pause.
3. Aufteilung, wo das Detailbuch nur eine Summe nennt: Gastronomie je Welt nach Gewicht je Betrieb, Technik 6/3/4/2, Kantine, Lager,
   Wäscherei 5/4/3, Hotels nach Zimmerzahl (12 und 7, nachts 3 und 1).
4. Orte: Springer im Pausenraum, Sicherheit und Reinigung am Platz ihrer Welt, Prävention am Infopunkt, Zaun am Serviceeingang Ost.
5. Krankmeldung 3 Prozent je Kopf und Tag. Pause 30 Minuten: Früh ab 13:30, Haupt ab 14:00, Spät ab 16:00, Nacht ab 1:00 Uhr.
6. Die Spätschicht bleibt an Stationen mit Nachtdienst, bis die Nachtschicht am Platz ist.
7. Unterbesetzt heißt: Ist plus Pause liegt unter dem Soll. Schwere 3, wenn die Hälfte fehlt.
8. Kleidung ohne Angabe: Arbeitskleidung (Technik, Lager, Kantine, Wäscherei, Springer), Bürokleidung (Leitung). Der Eingang trägt die
   Kleidung der Maschinen.
9. Rampe: Die zwei Personen kommen nachts aus der Reinigung „Plätze und Eingang“, sonst aus dem Lager. Ausweise prüft die Sicherheit am Zaun.

**Tagesablauf**
10. Uhrzeiten der Nacht: 0:30 Wartung, 2:00 Evakuierungsübung, 3:30 Drohnenrunde, 20:15 Nachschub, 22:30 Reinigung, 23:30 Müll.
11. Bahnprüfung ab 7:00 Uhr mit zwei Personen je Bahn, 60 Minuten bis zur Freigabe. Rundgang 30 Minuten.
12. Öffnungszeiten, wo Detailbuch D keine Uhrzeit nennt: „abends“ ab 17 Uhr; Schluss in den Maschinen 22 Uhr (Auftrag), in Hafen und
    Polar 22 Uhr (Ende der Spätschicht, Hotelgäste), im Dschungel 20 Uhr; „bis 2 Stunden nach Parkschluss“ ab 11 Uhr; sonst 9 bis 20 Uhr.

**Ware**
13. Artikel sind die Einträge der Karte aus Detailbuch D, dazu Kantinenessen und Reinigungsmittel. Lagerbereich nach Stichwort.
14. Preise je Portion 13, 6, 5 und 4 Euro, Betriebe mit Einladung oder Dresscode das 2,5-Fache. Daraus der Tagesbedarf bei 240.000 Euro.
15. Reserve 10 Prozent, Zusatzbestand des Dampfkessels 25 Prozent. Tiefkühl 7 Tage. Meldebestand ist der halbe Höchstbestand.
16. Lieferung am Tag nach der Bestellung im Lieferfenster. Schritte 2, 3 und 4 dauern 3, 10 und 15 Minuten.
17. Rampe: Kühlware erwärmt sich um 0,05 Grad je Minute Standzeit (Grenze 7 Grad, Tiefkühl −15 Grad); 2 Prozent der Posten kommen
    mit 70 Prozent der Menge, 1 Prozent der Frischposten mit zu kurzer Haltbarkeit.
18. Küchen holen um 6:45 Uhr. Frischware, die abends in der Küche übrig ist, geht in die Speisereste.
19. Je Lagerkraft im Dienst ein Transporter, höchstens zwei; 10 Minuten Laden, 10 Minuten Abladen.
20. Hunger über den Tag: mittags dreifach, abends doppelt.

**Dienste**
21. Reinigung: 6 Personenminuten je Toilettenanlage, fällig nach 18 Minuten; Schmutz 0,3 Punkte je Minute bei 2.500 Gästen, eine Kraft putzt 0,14.
22. Gäste ohne Modul `gaeste`: je Welt 23 Prozent, Eingang und Plätze 8 Prozent von 10.000, von 9 bis 20 Uhr.
23. Abfall: 0,25 kg je Gast und Tag, 0,08 kg je Portion, 0,05 kg je Getränk, 0,3 kg je verworfener Portion; Tonnen 900 kg je Welt, Presse 8.000 kg.
24. Wäsche: 2,2 Garnituren je Kopf im Fundus, 0,8 Teile je Minute und Kraft, 3 Teile je Hotelzimmer, Vorrat für zwei Tage, Abholung 11:30, Rückgabe 15:00 Uhr.
25. Verkehr: 0,1 Minuten je Kreuzung, 0,5 Minuten am Zugang, 78 m je Minute zu Fuß, 0,5 Minuten Halt je Fahrt mit Vorrang, Außenroute mit vierfacher Fahrzeit.
26. Kantine: ein Essen je Pause zwischen 7 und 23 Uhr.

## Was fehlt

- Ansicht. Das Modul rechnet nur.
- Premium-Lounge: kein Personal und kein Bestand (steht nicht in Detailbuch D und H).
- Mobile Stände außerhalb der Maschinen haben Personal, aber keinen eigenen Bestand. Nur „Die Kohlen-Lore“ verkauft aus dem Lager.
- Haltbarkeit wird an der Rampe geprüft, im Lager nicht je Charge nachgehalten.
- Personen haben keine Namen, keinen Urlaub, keine Überstunden. Lohn und 50 Euro Restaurantguthaben gehören zu `leitung`.
- Springer gibt es nur für Fahrgeschäfte und Shops (Tabelle H). Lücken anderswo schließt nur `versetzen` oder `schicht`.
- Die Fahrten des Personals zum Schichtwechsel sind nicht als Fahrten mit Vorrang angemeldet. Stau im Gang wird nicht gerechnet.
- Zahl und Ladestand der Karts und Transporter, Zutritt per Karte.
- Umgelenkte Reinigungskräfte laufen in `personal` auf der Luftlinie zur neuen Welt.
- Nur Sommerzeiten 9 bis 20 Uhr. Halloween mit 40 Zusatzkräften und die anderen Öffnungszeiten des Jahres fehlen.
- Die Freigabe der Bahnen (`lage.bahnen`) und die Felder aus `gaeste`, `netze` und `sicherheit` wirken erst, wenn die Module sie lesen und liefern.
- Hotelwäsche, die nach 15:00 Uhr fertig wird (63 Teile), fährt erst am nächsten Tag zurück.
