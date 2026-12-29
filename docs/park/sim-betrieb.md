# Park-Simulation, Modul `betrieb`: Übergabe

Rechenkern ohne Ansicht für Auftrag Kapitel 9, 10 und 13 und Detailbuch D, G und H. Vertrag: `docs/park/sim.md`.
Abnahmepunkte 15 (Warenfluss) und 16 (Personal nach Schichtplan, 24-Stunden-Lauf).

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/betrieb/index.js` | Schnittstelle: `MODUL`, `neu`, `tick`, `befehl`, `lage`, `pruefe`, `BEFEHLE`, dazu `personal` und `weg` für die Ansicht |
| `js/park/sim/betrieb/stationen.js` | 95 Stationen mit Soll je Schicht aus Detailbuch H, dazu die Rampe als Einsatzort ohne eigene Köpfe, Schichten, Kleidung (G3), 17 Betriebe mit Öffnungszeiten und Karte (D), 59 Artikel |
| `js/park/sim/betrieb/personal.js` | Besetzung je Station, Krankmeldungen, Pausen, Springer und Leihen, wer ist wo |
| `js/park/sim/betrieb/ware.js` | Weg der Ware in sieben Schritten (G1), Bestellungen, Verbrauch, Lager |
| `js/park/sim/betrieb/dienste.js` | Tagesablauf, Verkehr unten (G4), Reinigung, Abfall, Wäsche und Kostüme (G2), Kantine |
| `js/park/sim/betrieb/gaenge.js` | Gangnetz aus `PARK.gaenge.stuecke` (46 Knoten, 49 Teilstücke, 27 Zugänge), schnellster Weg mit Sperren |
| `js/park/sim/betrieb/wege.gen.js` | erzeugt: Ausgänge der Zugänge oben, Stichwege der 20 Räume unten, Fußwege zu 86 Stationen, Standfelder, Rundgang |
| `tools/park/sim_betrieb.mjs` | Werkzeug: rechnet `wege.gen.js` aus den beiden Rastern der Karten-JSON |
| `test/park/sim-betrieb.test.mjs` | 16 Tests: Vertrag, Abnahmepunkte 15 und 16, Befehle, Dienste |
| `test/park/sim-betrieb-pruefung.test.mjs` | 21 Tests: je Fehler aus der Prüfung vom 28.12.2026 einer |
| `test/park/sim-hilfe.mjs` | gemeinsame Testhilfe: `ctxZumTesten`, `laufe`, `rngVon` |

    node tools/park/sim_betrieb.mjs                          # wege.gen.js neu erzeugen (etwa 1,5 Sekunden)
    node --test "test/park/*.test.mjs"                       # 37 Tests, 37 bestanden
    node -e "import('./js/park/sim/betrieb/index.js')"       # lädt

`node --test test/park/` (Verzeichnis ohne Muster) scheitert unter Node v22.17.1 für jeden Inhalt mit „Cannot find module“. Das Muster in
Anführungszeichen ist die Schreibweise des Projekts (README).

## Zeit und Zufall

- `tick` rechnet jede Parkminute von `t.minute` bis `t.minute + dt` einzeln. `dt` = 1, 7, 30 und 60 ergeben byte-gleichen Zustand und
  dieselben Meldungen. Schon gerechnete Minuten rechnet `tick` nicht doppelt, eine Lücke bis zu zwei Tagen holt es nach.
- Springt die Uhr weiter, wandert der Stand um ganze Tage mit, und `tick` rechnet den Rest nach: Übersprungene Tage hat es nicht gegeben.
  Ein neuer Stand beginnt immer um 0:00 Uhr seines Tages, auch wenn der erste `tick` später liegt.
- Zufall wird nur am Tagesbeginn gezogen (`ctx.rng`): 385 Zahlen, eine je Station und Schicht für die Krankmeldungen, eine für Pausen und
  Rampe. Die Anzahl hängt nicht am Schichtplan, andere Module bekommen also bei jedem Plan dieselben Zahlen.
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
| `lieferfenster` | `von`, `bis` (ganze Minuten oder `"HH:MM"`) | Lieferfenster setzen, nur vor 9:00 Uhr, mindestens 28 Minuten. Was die Rampe bis zum Ende nicht angenommen hat, fährt zurück und kommt am nächsten Tag |
| `oeffnen`, `schliessen` | `betrieb`, `nachPlan?` | Betrieb von Hand öffnen oder schließen, `nachPlan` gibt ihn an die Öffnungszeiten zurück |
| `aktion` | `portionen?` | Wasser und Snacks für Wartende aus dem Zusatzbestand des Dampfkessels (Detailbuch C16, D), am Tag höchstens der Zusatz (306 Portionen) |
| `gang` | `stueck`, `offen` | Teilstück eines Servicegangs sperren oder freigeben, löst die Umleitung aus |
| `verderb` | – | Frischware im Wert eines Tages verdirbt im Zentrallager und wird verworfen (Folge eines verschleppten Stromausfalls) |
| `fahrt` | `klasse`, `von`, `nach` | Fahrt unten anmelden (für andere Module): `rettung`, `sicherheit`, `technik`, `ware`, `reinigung` |

Im Modus **Simulation** bestellt niemand von selbst und niemand schickt Springer. Im Modus **Casual** bestellt das Modul bei
Meldebestand und schickt Springer: für jede Lücke an Fahrgeschäften und in Shops, an allen anderen Stationen dann, wenn dort niemand
steht. Umschalten geht mitten im Lauf (Test).

Ein abgelehnter Befehl ändert den Zustand nicht. Abgelehnt werden unbekannte Namen, geerbte Schlüssel (`constructor`), leere Befehle
und Zahlen, die keine sind. `schicht` verlangt `zahl`; bei den anderen Befehlen gilt ohne `zahl` eine Person.

## Kennzahlen (`lage`)

- `personal`: `soll`, `ist`, `pause`, `krank`, `besetztePlaetze` (mit Pausierenden), `amPlatz` (ohne sie), `unterbesetzt` (Stationen), `koepfe` im Plan, `leihen`
- `stationen[id]`: `soll`, `ist`, `pause`, `krank`, `fehlt`, `sollSchicht`, `plan`, `ort` in Metern, `ebene` (`oben` oder `gang`); `bereiche[name]` als Summe
- `lager.zentral[kuehl|tk|trocken|getraenke|reinigung]` und `lager.teil[welt]`: Bestand in Tagen, Soll in Tagen, Artikel unter Meldebestand
- `artikel[]`: Bestand in Zentrallager, Teillager und Küche, Meldebestand, bestellt, Dauerbestellung
- `bestellungen[]` (offen, mit Kennzeichen und Lieferschein), `vorschlaege[]` (unter Meldebestand, nicht bestellt)
- `betriebe[id]`: offen, Zeiten, verkauft, entgangen, ausverkaufte Artikel, `knapp` (heute zu wenig Personal für den Andrang), `ohneStrom` (Küche kalt, der Betrieb ist zu), `satz` (0 bis 1: Anteil der Bestellungen der letzten Minute, der auf den Teller kam); `warenweg`: Lieferfenster, laufender Schritt, Zähler des Tages
- `sauberkeit[welt]` (0 bis 100), `toiletten` (längster Abstand, überfällige Anlagen), `abfall`, `waesche`, `kantine`
- `verkehr`: gesperrte Stücke, laufende Fahrten mit Ort; `bahnen[id]`: geprüft um, frei; `programm[]`: die 17 Punkte des Tages mit ihrer Uhrzeit (Rundgang, Tor, Parkschluss und Nachschub folgen der Öffnung des Parks) und
  `stand` (`offen`, `laeuft`, `erledigt`, `ausgefallen`); `erledigt` ist nur wahr, wenn die Arbeit getan ist
- Alles aus `lage`, `weg`, `personal`, den Antworten der Befehle und den Meldungen sind Kopien
- `personal(z, parkminute, ctx)`: alle Personen im Park mit `station`, `schicht`, `welt`, `kleidung`, `status`, `ort` in Metern, `ebene`
- `weg(z, station)`: Linienzug unten und oben, Zugang, Minuten

Meldungen (`ctx.melde`, `art` beginnt mit `betrieb-`): `krank`, `unterbesetzt`, `besetzt`, `springer`, `programm`, `rundgang`,
`bahn-nicht-frei`, `ware-ankunft`, `ware-ausweis`, `ware-wartet`, `ware-zurueck`, `ware-rampe`, `ware-eingelagert`, `nachschub`, `nachschub-wartet`,
`nachschub-verschoben`, `nachschub-aus`, `zweite-fuhre`, `rueckfahrt`, `kuechen-holen`, `meldebestand`, `bestellt`, `ausverkauft`, `ohne-personal`, `kueche-knapp`, `kueche-ohne-strom`, `kueche-wieder-da`, `umleitung`, `sauberkeit`,
`reinigung-ohne-mittel`, `abfall-voll`, `abfall-liegt`, `abfall-abtransport`, `abfall-abgeholt`, `waesche-fehlt`, `waesche-hotel`,
`kantine-leer`, `wartung-faellt-aus`, `uebung`, `drohnen-fallen-aus`.

Gelesen aus anderen Modulen, jeweils mit Vorgabe, wenn das Feld fehlt: `gaeste.imPark` (Gäste im Park), `gaeste.bereiche[welt]`
(Zahl oder `{ personen }`), `gaeste.essen[betrieb]` (Portionen je Minute); `leitung.hotels[…].belegt` (Hotelwäsche); `netze.ortOhneStrom` (welche Küche keinen Strom hat; die Kohlen-Lore braucht keinen), `netze.gaengeGesperrt` und `sicherheit.gaengeGesperrt`
(Nummern der Teilstücke); `leitung.oeffnung` (Rundgang, Reinigung, Nachschub, Ende der Spätschicht), `leitung.tagart` (mehr Ware am Spitzentag) und `leitung.betriebe[].von`, `.bis` (nach dem Namen; die Mittagspause des Dschungelcamps bleibt); `gaeste.schutz.an` und `gaeste.raeumung` (Abendshow fällt aus).

## Personal in Zahlen

- 95 Stationen in den 16 Bereichen der Tabelle H. Früh und Haupt zusammen ergeben je Bereich die Zahl der Tabelle: 395.
- Köpfe je Tag: Früh 257, Haupt 138, Spät 277, Nacht 60, zusammen 732.
- Nachts 60: Sicherheit 20, Bereitschaft 10, Zentrale 5, Reinigung 20, Technik 1, Hotels 4 (3 und 1).
- Jede Person: 5 Minuten Umkleide, 3 Minuten Kostümausgabe, Fahrt durch den Gang zum Zugang, Fußweg oben. Rüstzeit je Station 8 bis 12 Minuten.

## Messwerte der Abnahmepunkte

| Punkt | Messung | Wert |
|---|---|---|
| 16 | Soll und besetzte Plätze von 12:00 bis 14:00 Uhr, ohne Krankmeldung | 395 und 395, je Bereich wie Tabelle H; alle 395 am Platz, niemand in der Pause |
| 16 | Soll und Personen im Dienst nachts (22:30 bis 6:15 Uhr) | 60 und 60, je Bereich wie Detailbuch H |
| 16 | Mittagsspitze mit Krankmeldungen (Seed 11, Casual) | 384 von 395 Plätzen besetzt, 11 krank, 8 Stationen unterbesetzt und gemeldet; über 60 Seeds zu 28 Tagen 370 bis 392 |
| 16 | 3 Läufe über 24 Stunden (Casual und Simulation, mit Krankmeldungen), Selbsttest nach jeder Minute | 4.320 Selbsttests, 0 Verstöße |
| 16 | Standorte des Personals über 24 Stunden gegen die Raster der Karte | 384.591 Standorte: unten 55.714 von 55.714 auf Gangfeldern, oben 83.859 auf begehbaren Feldern, 245.018 im Haus der Station oder in der Kantine, 0 daneben |
| 15 | Burger im Kesselhaus über drei Tage (Tagesbedarf 486) | Zentral 971 → Nachschub Tag 1: Zentral 486, Teil 486 → Lieferung Tag 2: Zentral 971 → Tag 3, 6:45 Uhr: Küche 486 |
| 15 | Schritte je Tag ab Tag 2 | 1, 2, 3, 4, 6, danach je Teillager 5 und 7 (ein oder zwei Transporter, je nach Krankmeldungen im Lager) |
| 15 | Bilanz nach drei Tagen | angeliefert 29.528, verkauft 70.899, verworfen 3.426, Kantine und Reinigung 2.041, Bestand 135.939, Fehler 3,1e-9 |
| 15 | Bestand in Tagen nach drei Tagen (Casual) | Kühl 1,0, Getränke 4,2, Trocken 11,2, Reinigungsmittel 26,5, Tiefkühl 4,2; alle Teillager 1,0; ausverkauft 0 |
| – | Simulation ohne Bestellung | Tag 1: Frischware 2 → 1 Tag, 43 Vorschläge, Meldung; Tag 4, 7:00 Uhr erste Meldung „ausverkauft“; ab Tag 4: 42 Artikel aus, 12.439 Portionen entgangen, Umsatz 62.435 statt 240.000 Euro |
| – | Bestellung nur an einem Tag ausgelassen | Frischware fällt auf 0 Tage Puffer, 0 Artikel aus |
| – | Rampe nachts ohne zwei Personen, Fenster 5:00 bis 6:00 | Lieferung wartet ab 5:04 Uhr, fährt um 6:00 Uhr zurück und wird am nächsten Tag um 5:14 Uhr angenommen |
| – | Rampe nachts ohne zwei Personen, Fenster 5:00 bis 8:00 | Lieferung wartet ab 5:04 Uhr, Prüfung 6:53 Uhr mit dem Lager, 43 Posten wegen 103 Minuten Standzeit abgelehnt |
| – | Casual, 60 Seeds zu 28 Tagen (1.680 Tage) | Umsatz 236.557 bis 240.000 Euro, im Mittel 239.877; kein Tag unter 235.000; Nachschub nie ausgefallen; 0 Verstöße |
| – | Zentrallager ohne Spätschicht | Casual 240.000 Euro an jedem Tag; Simulation 239.944 Euro an Tag 2, alle Teillager um 7:16 Uhr nachgefüllt |
| – | Zentrallager ganz ohne Personal (Simulation) | 6.243 Euro an Tag 2 |
| – | Kesselhaus: Köpfe Früh/Haupt/Spät und verkaufte Portionen | 6/5/6: 1.766; 4/4/4: 1.766; 3/2/3: 1.586; 1/0/1: 630 |
| – | Alle 17 Betriebe mit einem Kopf je Schicht (46 Köpfe) | 141.317 statt 240.000 Euro |
| – | Neuer Stand ab 6:40, 6:50 oder 10:00 Uhr; sechs Uhrsprünge von 8 Tagen zurück bis 18 Tage vor | Umsatz des Tages 240.000 Euro |
| – | 9:00 Uhr, Ist und Soll | Einlass 18 und 18 (6 eigene, 12 Helfer), je Infopunkt 1 und 1, je Shop 2 und 2; ab 9:15 Uhr 24, 2 und 3 |
| – | Helfer am Stahltor, drei Seeds, beide Modi | 12 von 8:50 bis 11:50 Uhr, Ablösung um 10:50 und 11:20 Uhr ohne Lücke; ab 11:50 Uhr 0, von 12 bis 14 Uhr Soll 395. Hin und zurück höchstens 75 m je Minute |
| – | Zufallsbefehle, gültige und unsinnige, mit Uhrsprüngen und Moduswechseln | 7.039 Befehle, 13.920 Selbsttests: 0 Verstöße, 0 Abstürze |
| – | Gleichlauf dt = 1, 7, 30, 60 über zwei Tage | 0 Bytes Abweichung im Zustand, Meldungen gleich (Casual 130, Simulation 125) |
| – | Ein Tag mit dt = 1 | 20,3 bis 23,4 ms Prozessorzeit im Mittel aus 20 Tagen (Grenze 50 ms). Wanduhr bei 100 Prozent Fremdlast: Median 15,0 bis 22,3 ms, zwei Messreihen mit Median 77 und 165 ms bei schnellstem Lauf unter 15 ms; der Test fordert deshalb die Prozessorzeit |
| – | Toiletten: 18 Anlagen, längster Abstand zwischen zwei Reinigungen | 18 Minuten bei 677 Reinigungen am Tag; mit einer statt vier Kräften in den Maschinen 66 Minuten, ohne Kraft 680 Minuten |
| – | Gangnetz | 2.203,9 m; größte Abweichung zu `wegAbZentrale` der Karte 14,4 m |
| – | Verkehr | Zentrallager → Teillager Maschinen 52 s, mit gesperrtem Ringstück 130 s; Rettung Sanität → Polarhalle 37 s; Warenfahrt wartet 30 s auf die Rettung |

Abnahmepunkt 15: erreicht. Abnahmepunkt 16: erreicht.

## Eigene Annahmen

**Personal**
1. Das Detailbuch nennt Köpfe zur Mittagsspitze, nicht je Schicht. Muster je Station: Ablösung Früh/Spät (Fahrgeschäfte, Prävention,
   Notfall, Sanitäter), rund um die Uhr (Sicherheit, Zentrale, Bereitschaft, Reinigung), nur Haupt (Stände, Direktion, Verwaltung),
   gemischt (Gastronomie, Technik, Hotels, Kantine, Lager, Wäscherei), Tor (Shops, Einlass, Information: halb Früh, halb Haupt, kleine
   Spätschicht, damit um 9:00 Uhr jemand am Platz ist; die Hauptschicht zieht sich da erst um),
   Abendbetriebe mit Vorbereitung mittags und doppelter Spätschicht.
2. 395 sind Plätze. Von 13 bis 15 Uhr überlappen Früh und Spät: bis zu 672 Personen im Park, besetzt bleiben 395 Plätze. In dieser
   Zeit macht die Frühschicht Pause.
3. Aufteilung, wo das Detailbuch nur eine Summe nennt: Gastronomie je Welt nach Gewicht je Betrieb, Technik 6/3/4/2, Kantine, Lager,
   Wäscherei 5/4/3, Hotels nach Zimmerzahl (12 und 7, nachts 3 und 1).
4. Orte: Springer im Pausenraum, Sicherheit und Reinigung am Platz ihrer Welt, Prävention am Infopunkt, Zaun am Serviceeingang Ost.
5. Krankmeldung 3 Prozent je Kopf und Tag. Pause 30 Minuten: Früh ab 14:00, Haupt ab 14:00, Spät ab 16:00, Nacht ab 1:00 Uhr.
6. Die Spätschicht bleibt an Stationen mit Nachtdienst, bis die Nachtschicht am Platz ist. Hat ein Betrieb oder der Park nach 22 Uhr offen, bleibt sie dort bis zum Schluss.
7. Unterbesetzt heißt: Ist plus Pause liegt unter dem Soll. Schwere 3, wenn die Hälfte fehlt.
8. Kleidung ohne Angabe: Arbeitskleidung (Technik, Lager, Kantine, Wäscherei, Springer), Bürokleidung (Leitung). Der Eingang trägt die
   Kleidung der Maschinen.
9. Rampe: Die zwei Personen kommen nachts aus der Reinigung „Plätze und Eingang“, sonst aus dem Lager. Sie stehen vier Minuten nach der
   Ankunft des Wagens an der Rampe, bis die Ware eingelagert ist, und fehlen so lange an ihrer Station, ohne dass sie als unterbesetzt
   gilt. Ausweise prüft die Sicherheit am Zaun.
9a. Stahltor am Morgen: Seit Sebis Entscheidung vom 29.12.2026 hat jede der drei Einlassachsen doppelt so viele Spuren (3.600 Gäste je Stunde,
   `js/park/sim/einlass.js`). Zu den 12 eigenen Leuten kommen 12 Helfer, deren Station noch zu ist: ab 8:45 Uhr Frühschicht aus Kohlen-Lore, Dschungelcamp,
   Kesselhaus und Dampfkessel, danach die Leute der mobilen Stände. Jeder geht 10 Minuten vor der eigenen Öffnung los und ist fünf Minuten
   später zurück, um 12 Uhr stehen alle 395 an ihrem Platz. Ihr Platz im Soll wandert mit. Öffnet der Parkleiter eine dieser Küchen früher, gehen ihre Leute sofort los und sind nach fünf Minuten da (`torhilfe` in `index.js`).

**Tagesablauf**
10. Uhrzeiten der Nacht: 0:30 Wartung, 2:00 Evakuierungsübung, 3:30 Drohnenrunde, 20:15 Nachschub, 22:30 Reinigung, 23:30 Müll.
11. Bahnprüfung ab 7:00 Uhr mit zwei Personen je Bahn, 60 Minuten bis zur Freigabe. Rundgang 30 Minuten.
12. Öffnungszeiten, wo Detailbuch D keine Uhrzeit nennt: „abends“ ab 17 Uhr; Schluss in den Maschinen 22 Uhr (Auftrag), in Hafen und
    Polar 22 Uhr (Ende der Spätschicht, Hotelgäste), im Dschungel 20 Uhr; „bis 2 Stunden nach Parkschluss“ ab 11 Uhr; sonst 9 bis 20 Uhr. Nennt `leitung` eine Zeit, gilt diese.

**Ware**
13. Artikel sind die Einträge der Karte aus Detailbuch D ohne die Raumangaben „Barbereich“ und „Grillstation“, dazu Kantinenessen und Reinigungsmittel. Lagerbereich nach Stichwort.
14. Preise je Portion 13, 6, 5 und 4 Euro, Betriebe mit Einladung oder Dresscode das 2,5-Fache. Daraus der Tagesbedarf bei 240.000 Euro.
15. Reserve 10 Prozent, Zusatzbestand des Dampfkessels 25 Prozent. Tiefkühl 7 Tage. Meldebestand ist der halbe Höchstbestand.
16. Lieferung am Tag nach der Bestellung im Lieferfenster. Schritte 2, 3 und 4 dauern 3, 10 und 15 Minuten. Mit dem Ende des Fensters
    schließt die Rampe: Eine nicht angenommene Lieferung fährt zurück und kommt am nächsten Tag frisch geladen wieder.
17. Rampe: Kühlware erwärmt sich um 0,05 Grad je Minute Standzeit (Grenze 7 Grad, Tiefkühl −15 Grad); 2 Prozent der Posten kommen
    mit 70 Prozent der Menge, 1 Prozent der Frischposten mit zu kurzer Haltbarkeit.
18. Küchen holen um 6:45 Uhr. Frischware, die abends in der Küche übrig ist, geht in die Speisereste.
19. Je Lagerkraft im Dienst ein Transporter, höchstens zwei; 10 Minuten Laden, 10 Minuten Abladen. Liegengebliebener Nachschub fährt,
    sobald vor der Öffnung wieder jemand im Lager ist; die Küchen der Welt holen dann sofort. Um 9:00 Uhr fällt er aus.
    Schließt der Park so spät, dass die Spätschicht des Lagers vor dem Ende heimgeht, fahren ab 22 Uhr zwei aus der Reinigung „Plätze und Eingang“ weiter
    (Schluss 23 Uhr: vier Teillager von 23:31 bis 23:56 Uhr voll). War abends niemand im Lager eingeteilt, bleibt der Nachschub liegen wie bisher.
19a. Spitzentag (`leitung.tagart`): Die Küchen holen morgens ein Fünftel mehr als den Tagesbedarf, das Mehr kommt aus dem Zentrallager (`SPITZE`).
19b. Kohlen-Lore: Ihre Ware reicht für die zwei Stunden nach Plan. Ist sie länger offen, bringt ein Transporter eine zweite Fuhre aus dem Zentrallager,
    sobald ein Artikel unter ein Viertel der Tagesmenge fällt (`FUHRE_AB`), so oft wie nötig.
20. Hunger über den Tag: mittags dreifach, abends doppelt.
    Leistung: Die volle Mannschaft schafft in jeder Minute das Anderthalbfache des Plans. Zwei Drittel der Köpfe reichen für 10.000 Gäste,
    darunter sinkt der Verkauf mit der Zahl der Köpfe. Wer Pause hat, zählt mit. Was die Küche in einer Minute nicht schafft, steht bis zu 20 Minuten als Bon an (`KUECHE_WARTET`); erst was
    darüber hinausgeht, ist entgangen. Nach dem Schluss kocht die Küche höchstens 45 Minuten nach, was noch bestellt war (`NACHLAUF`). Bestellungen verteilen sich auf die Artikel nach ihrem Anteil am Plan.
27. Ware je Betrieb: Im Verbund aßen die Gäste anders als die Planungsannahme. Das Gewicht der Ware folgt deshalb dem gemessenen Zulauf (Kesselhaus 13, Schornstein-Lounge 2, Tempelsaal 8, Dschungelcamp 11,
    Forschungsstation 8, Eisbar 7, Polarimbiss 4), das Gewicht der Köpfe bleibt.

**Dienste**
21. Reinigung: 6 Personenminuten je Toilettenanlage, fällig nach 18 Minuten; Schmutz 0,3 Punkte je Minute bei 2.500 Gästen, eine Kraft putzt 0,14.
22. Gäste ohne Modul `gaeste`: je Welt 23 Prozent, Eingang und Plätze 8 Prozent von 10.000, von 9 bis 20 Uhr.
23. Abfall: 0,25 kg je Gast und Tag, 0,08 kg je Portion, 0,05 kg je Getränk, 0,3 kg je verworfener Portion; Tonnen 900 kg je Welt, Presse 8.000 kg.
24. Wäsche: 2,2 Garnituren je Kopf im Fundus, 0,8 Teile je Minute und Kraft, 3 Teile je belegtem Hotelzimmer (ohne das Modul `leitung`: alle), Vorrat für zwei Tage, Abholung 11:30, Rückgabe 15:00 Uhr.
25. Verkehr: 0,1 Minuten je Kreuzung, 0,5 Minuten an Treppe und Lastenaufzug (Fahrzeuglift 8 Sekunden, Auftrag Kapitel 9), 78 m je Minute zu Fuß, 0,5 Minuten Halt je Fahrt mit Vorrang, Außenroute mit vierfacher Fahrzeit.
26. Kantine: ein Essen je Pause zwischen 7 und 23 Uhr, solange dort jemand im Dienst ist.

## Was fehlt

- Ansicht. Das Modul rechnet nur.
- Premium-Lounge: kein Personal und kein Bestand (steht nicht in Detailbuch D und H).
- Mobile Stände außerhalb der Maschinen haben Personal, aber keinen eigenen Bestand. Nur „Die Kohlen-Lore“ verkauft aus dem Lager.
- Haltbarkeit wird an der Rampe geprüft, im Lager nicht je Charge nachgehalten.
- Personen haben keine Namen, keinen Urlaub, keine Überstunden. Lohn und 50 Euro Restaurantguthaben gehören zu `leitung`.
- Springer sind 11 Köpfe (Tabelle H), nachts keiner. Reichen sie im Modus Casual nicht, bleibt die Lücke: An 34 von 1.680 Tagen war um 9:00 Uhr eine
  Bahn nicht freigegeben, an 47 fiel die nächtliche Wartung aus.
- Die Besetzung von Einlass, Shops, mobilen Ständen und Hotels ändert in diesem Modul nur Soll und Ist, keinen Umsatz. Fehlen Leute am Stahltor, lässt `gaeste` trotzdem 3.600 je Stunde ein.
- Die Fahrten des Personals zum Schichtwechsel sind nicht als Fahrten mit Vorrang angemeldet. Stau im Gang wird nicht gerechnet.
- Zahl und Ladestand der Karts und Transporter, Zutritt per Karte.
- Umgelenkte Reinigungskräfte laufen in `personal` auf der Luftlinie zur neuen Welt oder zur Rampe.
- Nur Sommerzeiten 9 bis 20 Uhr. Halloween mit 40 Zusatzkräften und die anderen Öffnungszeiten des Jahres fehlen.
- Die Freigabe der Bahnen (`lage.bahnen`) und die Felder aus `gaeste`, `netze` und `sicherheit` wirken erst, wenn die Module sie lesen und liefern.
- Hotelwäsche, die nach 15:00 Uhr fertig wird (63 Teile), fährt erst am nächsten Tag zurück.
