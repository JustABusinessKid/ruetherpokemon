# Park-Simulation, Modul `netze`: Übergabe

Strom mit Notstrom, Kälte, Wärme, Wasserkreislauf, Trinkwasser, Betriebsnetz und Besucher-WLAN als Graphen; Sensoren und Wartung;
Ausfälle als Abläufe. Rechenkern ohne Ansicht nach `docs/park/sim.md`. Quelle: Auftrag Kapitel 9 und 10, Detailbuch G5, G6, I.
Abnahmepunkt 14. Stand 28.12.2026, nach der Prüfung überarbeitet (Abschnitt „Nacharbeit“).

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/sim/netze/index.js` | Schnittstelle: `MODUL`, `neu`, `tick`, `befehl`, `lage`, `pruefe`, `BEFEHLE`, dazu `linien`, `akte`, `datentrennung`, `aufbau` |
| `js/park/sim/netze/schritt.js` | eine Parkminute: Technik, Verschleiß, Erreichbarkeit, Lasten, Strom, Kälte, Wärme, Wasser, Daten |
| `js/park/sim/netze/bau.js` | baut aus `PARK` Graphen, Verbraucher, Anlagen (fest je `PARK`, kein Zustand) |
| `js/park/sim/netze/werte.js` | alle Annahmen des Moduls |
| `test/park/sim-netze.test.mjs` | Anschluss, Graphen gegen das Raster, Ring, Befehle, Röntgenblick, Datentrennung, Wartung, weiche Härte, Gleichlauf, Rechenzeit, Zahlen des Auftrags (18 Tests) |
| `test/park/sim-netze-ausfall.test.mjs` | Ausfalltests je Netz mit Verlauf, Ende von Störungen, Tank (13 Tests) |
| `test/park/sim-netze-nacharbeit.test.mjs` | je Fehler der Prüfung ein Test, Kopplung an `bahnen`, dazu Handrechnungen mit festen Zahlen statt der Werte aus `werte.js` (13 Tests) |
| `test/park/sim-hilfe.mjs` | gemeinsame Testhilfe, Byte für Byte die eingecheckte Fassung des Moduls `sicherheit` (Commit 7392b960): `ctxNeu`, `laufe`, `rngAus`, `uhr`, `PARK` |

Keine `*.gen.js` und kein Werkzeug `tools/park/sim_netze*`: Das Modul braucht zur Laufzeit nichts aus dem Raster. Alle Trassen sind
die Stücke aus `PARK.gaenge` und `PARK.leitungen`. Der Test lädt die Karten-JSON und prüft die Trassen gegen das Gang-Raster.

## Aufbau

Knoten der unterirdischen Netze sind die 46 Knoten des Gangnetzes (49 Stücke, 2.204 m). Jeder Punkt aus `PARK.leitungen` liegt
höchstens 0,64 m neben einem Gangknoten, alle 65 Leitungsstücke sind Gangstücke. Jeder Verbraucher hängt am nächsten Knoten seines
Netzes; die Anschlusslänge ist die Luftlinie von der Mitte des Ortes zum Knoten.

| Netz | Schlüssel | Leitungen | Länge | Quelle | Verbraucher | Anschluss Mittel / längster |
|---|---|---|---|---|---|---|
| Stromring mit Notstrom | `strom` | 4 Speise (2 Stücke doppelt), 24 Ring, 23 Stich | 2.249 m | Energiezentrale 507/488 | 126 | 26,4 m / 136,4 m (Besucherparkplatz) |
| Betriebsnetz | `daten` | 15 Ring, 34 Stich | 2.204 m | Serverraum an 336/240, Zweitsystem über Verwaltung 470/463 | 126 | 26,4 m / 136,4 m |
| Wasserkreislauf (Brauchwasser) | `wasser` | 13 Haupt | 561 m | Wasseraufbereitung an 213/309 | 8 | 17,0 m / 39,5 m (Hafenbecken) |
| Trinkwasser | `trinkwasser` | 42 Stich | 1.925 m | Hausanschluss Energiezentrale 507/488 | 66 | 24,3 m / 70,3 m (Dschungelversteck) |
| Fernwärme | `waerme` | 11 Haupt, 11 Stich | 1.111 m | Kältezentrale an 504/361 | 6 | 27,4 m / 32,4 m (Wartebereich Volldampf) |
| Kälte | `kaelte` | 6 Stich | 307 m | Kältezentrale an 504/361 | 4 | 31,2 m / 47,3 m (Eisbar) |
| Besucher-WLAN | `wlan` | 104 an den Wegen, 6 über Plätze | 2.382 m | Kassen an w358/504 | 63 | 20,1 m / 91,7 m (Forschungslager) |

- Arten der Leitungen: `ring`, `speise`, `haupt` (aus `PARK.leitungen`), `stich` (entlang eines Gangs, den die Hauptleitung nicht
  nutzt). Strom und Betriebsnetz liegen in jedem Gang. Trinkwasser, Fernwärme und Kälte nur auf dem kürzesten Weg von der Quelle zu
  ihren Verbrauchern.
- Besucher-WLAN: eigener Graph über der Erde an den 27 Wegen (108 Knoten). Kein gemeinsamer Knoten mit dem Betriebsnetz, andere Ebene.
- 126 Verbraucher: 84 Orte (alle außer den fünf Zonen), 20 Räume unten, 8 aus der Innenaufteilung, 11 Unterkünfte, 3 Technik
  (`gangnetz`, `ladepunkte`, `spitzenkessel`). Kennungen: Schlüssel aus `PARK.orte`, `raum-…`, `innen-…`, `unterkunft-…`.
- 30 Anlagen mit Sensoren und Akte: `trafo`, `generator-1`, `generator-2`, `usv`, `photovoltaik`, `kaelte-a`, `kaelte-b`, `kessel`,
  `pumpe-1` bis `pumpe-3`, `filter`, `server`, `serverkuehlung`, `gasloeschanlage`, `wlan`, die 14 Fahrgeschäfte aus Detailbuch C1
  (`bahn-…` wie in `PARK.bahnen`, sonst `fahrt-…`).

## Vorrang (Lastabwurf)

| Stufe | Inhalt | Verbraucher |
|---|---|---|
| 1 | Sicherheitszentrale, Serverraum, Notlicht (78,2 kW) | 2 |
| 2 | Medizinische Station 1 und 2, Sanität, Landeplatz | 4 |
| 3 | Kältezentrale | 1 |
| 4 | beide Hotels, 11 Unterkünfte, Spitzenkessel | 14 |
| 5 | Wasseraufbereitung, Lager, übrige Räume unten, Energiezentrale, Gänge | 18 |
| 6 | Gastronomie, Shops, Service, Eingang, Toiletten, Betriebshof, Plätze | 61 |
| 7 | Fahrgeschäfte und ihre Hallen (Antriebe 3.280 kW) | 20 |
| 8 | Parkplätze, Ladepunkte, Kart-Depot | 6 |

Die Quelle versorgt Stufe 1 aufwärts, solange die Summe unter ihrer Leistung bleibt und die Stufe freigegeben ist. Stufe 1 bis 4
hängt am Notstrom.

## Zeit und Modi

- `tick` rechnet `dt` Schritte zu je einer Parkminute. `dt = 1` und `dt = 30` durchlaufen dieselben Minuten in derselben Reihenfolge.
- Den Status der Bahnen (`ctx.lies('bahnen')`) liest `tick` einmal je Aufruf. Befehle wirken ab der nächsten Minute.
- Abläufe unter einer Minute tragen `sek` im Ereignis (Generator 15 s, Ventile 20 s). Fertige Arbeiten tragen die Uhrzeit des Endes.
- Summen über alle Verbraucher (Grundlast je Vorrang, Trinkwasser, Notlicht) rechnet der Schritt nur neu, wenn sich halbe Stunde, versorgte
  oder freigegebene Stufe, Leitung oder Schalter ändern. Der Zwischenspeicher gehört nicht zum Zustand und entsteht nach dem Laden neu.
- `ctx.rng` wird nur gezogen, wenn eine Störung ohne Leitung ausgelöst wird. Streuung des Verschleißes kommt aus dem Seed in `neu`.

| | Simulation | Casual |
|---|---|---|
| Schutzautomatik (beide Modi gleich) | Batteriepuffer, Selbststart beider Generatoren in 15 s mit Vorrang 1 bis 4, sicherer Halt der Bahnen, zweite Kälteanlage übernimmt, Reservepumpe übernimmt, Rückkehr aller Verbraucher mit dem Netz | wie Simulation |
| Rest bei Notstrom (Stufe 5 und 6) | nur mit `lastabwurf` | Stufe für Stufe, solange 90 % der Generatorleistung und Kraftstoff über der Pflichtreserve reichen (Rest von 72 h, mindestens 24 h) |
| Ventile nach Rohrbruch | Befehl `ventil` oder Reparaturauftrag (die Technik sperrt das Rohr zuerst ab); bis dahin 150 m³/h Verlust | schließen nach 20 s |
| Reparatur, Wartung | Befehl `wartung`; ohne Auftrag bleibt die Anlage ausgefallen | Reparatur sofort, Wartung um 6:30 Uhr für alles ab 45 % Verschleiß |
| Zweitsystem | Befehl `zweitsystem`; läuft der Server im Park wieder, bevor es übernommen hat, führt der Server | Übernahme von selbst, zurück beim nächsten Abgleich nach der Reparatur |
| Abgeschaltetes, Abgesperrtes, Gestopptes, Vertagtes | bleibt, bis der Parkleiter es zurücknimmt | nimmt die Technik auf: beim Wechsel aus der Simulation sofort, danach täglich um 6:30 Uhr |
| Kraftstoff | Befehl `tanken` | Nachbestellung von selbst unter 95 %, sobald das Netz wieder da ist; während eines Ausfalls zählt die Reserve |

Kein Zustand gilt nur in einem Modus. Nach dem Wechsel zu Casual nimmt die Technik alles Offene auf: abgeschaltete Verbraucher, Lastabwurf,
geschlossene Ventile, offene Trennstellen, gestoppte Generatoren, vergessener Probelauf, von Hand geholtes Zweitsystem, Reparaturen mit
spätem Termin. Was man in Casual selbst schaltet, gilt bis zum Rundgang um 6:30 Uhr. Wartungstermine heiler Anlagen bleiben. Wasserfahrten
brauchen nach einem langen Leck Zeit: Der Kreislauf füllt sich nur mit dem Rest des Hausanschlusses.

**Härte weich** (Vertrag, Fassung vom 28.12.2026): Das Modul lässt in der Simulation liegen, was niemand entscheidet. Alles Liegengebliebene
steht in `lage().wartung` (`ausgefallen`, `schaeden`, `faellig`) und lässt sich mit dem einen Befehl `wartung` beheben, egal von wem er
kommt. Gemessen mit einem Stellvertreter, der nur das tut: siehe Messwerte. Ein Ausfall vor dem Wartungstermin macht aus dem Termin eine
sofortige Reparatur.

## Befehle (`befehl(z, b, ctx)`)

| `art` | Felder | Wirkung |
|---|---|---|
| `generator` | `nr` 1 oder 2, `an` | starten (am Netz: Probelauf mit Leerlaufverbrauch) oder stoppen (bei Netzausfall: kein Selbststart bis zum Befehl oder zur Rückkehr des Netzes) |
| `schalten` | `was` Verbraucher, `an` | Verbraucher ab- oder zuschalten |
| `lastabwurf` | `ab` 0 oder 2 bis 8 | wirft Stufe `ab` bis 8 ab; 0 hebt auf (zugeschaltet wird, was die Quelle trägt) |
| `ventil` | `netz` wasser, trinkwasser, waerme, kaelte; `kante`; `zu` | Leitung absperren oder öffnen; an gebrochener Leitung: Leck dicht, Gang gesperrt |
| `umschalten` | `netz` strom, daten, wlan; `kante`; `offen` | Trennstelle öffnen oder schließen |
| `wartung` | `anlage` oder `netz` und `kante`; auf Wunsch `tag`, `minute` (nur `minute`: heute) | Wartung (heile Anlage) oder Reparatur (ausgefallene Anlage, defekte Leitung), auch mit Termin |
| `tanken` | – | Kraftstoff bestellen, kommt mit der Anlieferung um 5:00 Uhr, macht den Tank voll |
| `zweitsystem` | `an` | Übernahme in 4 Minuten; `an: false` bricht eine Übernahme ab oder geht zurück auf den Server im Park |
| `stoerung` | `was` netz und wan (`dauer` ganze Minuten bis 40.320, ohne Angabe 120, 0 = bis `ende`; anderes wird abgelehnt), schnitt und rohrbruch (`netz`, `kante`; ohne `kante` wählt `ctx.rng`), anlage (`anlage`), serverbrand; `ende: true` beendet jede davon (serverbrand: Server in Ordnung, Raum frei; ohne Brand abgelehnt) | Störung auslösen oder beenden |
| `wetter` | `aussen` Tagesmittel in Grad (−40 bis 50), `sonne` 0 bis 1, `regen` m³/h in die Zisterne | Vorgabe Februar: 3 Grad, 0,5, 1 |

`kante` ist die Kennung aus `linien()` (`'336/240-379/249'`, beide Richtungen) oder der Index (ganze Zahl). Antwort `{ ok, text }`. Unbekannte Kennungen, falsche Zahlen und
Termine lehnt `befehl` ab, ohne den Zustand zu ändern; `wetter` übergeht, was keine Zahl ist. `befehl` wirft nie.

## Kennzahlen (`lage(z, ctx)`)

- Je Netz `strom`, `notstrom`, `kaelte`, `waerme`, `wasser`, `trinkwasser`, `daten`, `wlan`: `{ ok, last, reserve, einheit, ohne, abgeschaltet, angeschlossen, … }`.
  `ok` = Quelle in Ordnung, niemand ungewollt ohne Versorgung, kein Rohr gebrochen. `ohne` zählt, wer durch eine Störung fehlt, `abgeschaltet`,
  wen ein Befehl getrennt hat (`schalten`, `lastabwurf` am gesunden Netz, `umschalten`, `ventil`); das ist keine Störung. `schaeden` zählt defekte Leitungen: Ein Ringschnitt steht
  dort, `ok` bleibt wahr, weil der Ring alle versorgt.
  - `strom`: `quelle` (netz, notstrom, batterie, aus), `kapazitaet`, `vorrangBis`, `freigabeBis`, `photovoltaik`, `bezug`, `ausfallSeit`, `batterie { prozent, minuten }`, `notlicht { an, prozent }`
  - `notstrom`: `last` = Pflichtlast jetzt, `reserve` = bereite Generatoren mal 2.000 kW minus Pflichtlast, `abgabe`, `generatoren [{ nr, status, raum }]`
  - `kaelte`: `leistung`, `halle`, `soll`, `anlagen { A, B }`; `waerme`: `abwaerme`, `kessel`, `speicher`, `fehlt`
  - `wasser`: `last` = Soll der Umwälzung, `reserve` = verfügbare Pumpen minus Soll, `pumpen`
  - `trinkwasser`: `last` = Verbraucher, Lecks und Nachspeisung der Zisterne, `fehlt` = Bedarf über den 80 m³/h des Hausanschlusses. Fehlt etwas, fällt der Druck:
    `ok` und jeder Anschluss stehen auf falsch
  - `daten`: `aktiv` (park, zweit, keins), `abgleichVor`, `uebernahmeIn`, `verlust`, `serverraum` (Grad), `gesperrt`, `zweitsystem`
- `verbraucher[id]`: `{ name, vorrang, versorgt, strom, daten, … je gebrauchtem Netz, abgeschaltet?, batterie? }`
- `tankstand { liter, prozent, reichweite, bestellt }`, `hallentemperatur`, `wasserwerte { ph, truebung, chlor, druck, durchfluss, pegel, zisterne, leck }`
- `wartung { offen, faellig, ausgefallen, schaeden, plan, techniker }`: `plan` ist der Wartungsplan (jede Anlage mit Verschleiß und Tagen bis
  zur Fälligkeit), `schaeden [{ netz, kante, art, dicht, seitMinuten, auftrag }]` sind die defekten Leitungen
- `anlagen[id]`: `{ name, gruppe, ok, verschleiss, vibration, temperatur, auftrag, akte }`
- `fahrgeschaefte[Name]`: `{ id, strom, wasser, anlage, frei }` für das Modul `bahnen`
- `gaenge.gesperrt`: gesperrte Gangstücke mit Endpunkten; `gaengeGesperrt`: dieselben als Nummern in `PARK.gaenge.stuecke`
- `ortOhneStrom`: Kennungen aller Verbraucher ohne Strom (leer, wenn alle versorgt sind); `betrieb` liest daraus, welche Küche kalt bleibt
- `heute`: Tageszähler (Bezug, Einspeisung, Photovoltaik, Kraftstoff verbraucht und getankt, Kälte, Abwärme, Kessel, Leck, Trinkwasser, Verbraucherminuten ohne Strom, Halle Minimum und Maximum)

`verbraucher`, `wartung`, `anlagen`, `fahrgeschaefte` entstehen erst beim Lesen und zeigen den Stand dieses Augenblicks. Weitere Funktionen:

- `linien(z, ctx)`: je Netz `[{ id, art, ebene, farbe, punkte: [[x, y], [x, y]], laenge, zustand, ort? }]` in Metern. `art`: ring, speise,
  haupt, stich, anschluss. `ebene`: gang oder oben. `zustand`: ok, aus, offen, zu, defekt.
- `akte(z, ctx, anlage)`: Einträge `{ tag, minute, was, verschleiss }` (Wartung, Reparatur, Sensorwarnung, Ausfall), höchstens 30 je Anlage.
- `datentrennung(S, bruecken)`: Verstöße gegen die Trennung von WLAN und Betriebsnetz. `aufbau(PARK)`: Graphen, Verbraucher, Anlagen (nur lesen).
- `pruefe(z, ctx)`: Anschluss jedes Verbrauchers, Ring (jedes Ring- und Speisestück einzeln), Notstrom der Pflichtverbraucher,
  Datentrennung, Technikerzahl gegen Detailbuch H, Grenzen des Zustands.

Ereignisse (`art` mit Vorsatz `netze-`): strom-ausfall, batterie, bahnen-halt, generator-start, generator-laeuft, zuschaltung, lastabwurf,
strom-zurueck, batterie-leer, notlicht-aus, tank-niedrig, tank-leer, kabelschnitt, kaelte-uebernahme, kaelte-aus, kaelte-normal, halle-warm,
halle-kalt, waerme-mangel, waerme-normal, pumpe-reserve, umwaelzung-schwach, umwaelzung-aus, umwaelzung-normal, wasserwerte, rohrbruch,
ventile-zu, gang-gesperrt, gang-frei, leitung-repariert, server-ausfall, server-heiss, gasloeschung, zweitsystem-aktiv, zweitsystem-aus,
server-zurueck, getankt,
wlan-aus, wlan-normal, trinkwasser-mangel, trinkwasser-normal, pegel-niedrig, pegel-normal, technik-schaltet-zu, sensor-hinweis, sensor-warnung, anlage-ausfall, wartung-beginn, wartung-fertig, reparatur-fertig.
Felder: `art, ort, schwere, text, tag, minute`, dazu `sek`, `stufe`, `kante`, `anlage`, `dauer`, `umleitung` je nach Ereignis.

## Kopplung an die Nachbarmodule (Arbeitsstände vom 28.12.2026, gelesen, nicht verändert)

| Modul | Was es liest oder meldet | Entsprechung in `netze` |
|---|---|---|
| `betrieb` | liest `gaengeGesperrt` (Nummern der Teilstücke) | vorhanden |
| `leitung` | liest je Netz `ok`, `anlagen[…] { ok, auftrag }` | vorhanden |
| `leitung` | liest `wartung { ausgefallen, faellig, schaeden }`, gibt `wartung { anlage }` oder `{ netz, kante }` (Commit 7499f1a9) | vorhanden |
| `sicherheit` | startet den Ablauf Stromausfall bei `strom.ok === false`, Kälte bei `kaelte.ok === false` | vorhanden; Ringschnitt, Lastabwurf am gesunden Netz und Trennstelle lösen nichts aus. Ein Schnitt in einer Stichleitung, der jemanden trennt, löst den Ablauf für den ganzen Park aus (gemessen mit Commit 7392b960: 9 Verbraucher ohne Strom, Stopp aller 14 Fahrgeschäfte); `strom.quelle` bleibt dabei `netz` |
| `sicherheit` | `sicherheit-stromausfall`, `-strom-zurueck` | `stoerung { was: 'netz', dauer: 0 }`, mit `ende: true` |
| `sicherheit` | `sicherheit-rohrbruch`, `-rohrbruch-behoben` mit `stueck` | `stoerung { was: 'rohrbruch', netz: 'wasser', kante }`, `kante` aus den Endpunkten von `PARK.gaenge.stuecke[stueck]`, mit `ende: true` |
| `sicherheit` | `sicherheit-kaelte-ausfall`, `-kaelte-zurueck` mit `anlage` A oder B | `stoerung { was: 'anlage', anlage: 'kaelte-a' }`, mit `ende: true` |
| `bahnen` | `lage().fahrgeschaefte[Kennung] { name, status }`, eigener Befehl `wartung { bahn }` | alle 14 erkannt, nach Kennung oder Name (Lauf mit dem echten Modul, Arbeitsstand ohne Commit); die 14 Fahrgeschäfte haben auch hier Verschleiß und Akte (`fahrgeschaefte[Name].frei`) |

Die Übersetzung der Ereignisse in Befehle steht in `js/park/sim/bund.js` (`docs/park/sim-bund.md`). Ein Schnitt in einer Stichleitung löst seitdem keinen Ablauf für den ganzen Park mehr aus:
`sicherheit` sieht an `strom.quelle` = `netz`, dass nur ein Kabel durch ist.

## Rechnung in Kürze

- **Strom.** Last je Verbraucher = Anschlussleistung mal Lastgang (halbe Stunden), dazu Antriebe (voll bei Betrieb, 8 % im Stillstand),
  Kälte (Leistung / 3,5 + 15 kW), Pumpen (90 kW je Pumpe), Spitzenkessel. Photovoltaik: Nennleistung mal 0,5 mal Sonne mal Sinus
  zwischen 7:35 und 17:50 Uhr; bei Netzausfall aus. Kraftstoff: 0,27 l/kWh plus 18 l/h je laufendem Generator, so rechnen
  Verbrauch, Tankgröße und `reichweite`.
- **Halle.** Wärmebilanz je Minute: Verlust 11,94 kW/K (Wand und Dach 0,25 W/m²K, 60.000 m³/h Frischluft mit 70 % Rückgewinnung),
  Speichermasse 1.152 kWh/K (Luft, 10 cm Boden, 5 cm Wand), innere Lasten (1.800 Gäste zu 100 W, 220 kW Licht und Projektion, 30 % der
  Antriebe, 58 kW beheizte Wartebereiche). Die Kälte regelt auf 13 Grad, soweit ihre Leistung reicht. In kalten Nächten heizt die Fernwärme.
- **Wärme.** Bedarf: Hotels 1,2 W/m²K Geschossfläche gegen 20 Grad plus 0,4 kW Warmwasser je Zimmer, Wartebereiche 4 W/m²K gegen 18 Grad
  zur Öffnungszeit, Halle. Deckung: Abwärme (Kälte mal 1,29), Pufferspeicher 2.000 kWh, elektrischer Spitzenkessel 1.300 kW.
- **Wasser.** Kreislauf 10.902 m³. Zwei von drei Pumpen zu 450 m³/h laufen (nachts eine; nach Parkschluss beide, bis die letzte Wasserfahrt steht). Trübung, Chlor, pH als Bilanz aus Eintrag,
  Umwälzung und Dosierung. Zisterne 600 m³ speist Verluste nach (höchstens 200 m³/h); unter 15 % läuft Trinkwasser über einen freien Auslauf
  zu, höchstens der Rest des Hausanschlusses (80 m³/h minus Verbraucher und Lecks). Unter 50 % Pegel schalten die Pumpen ab, ab 60 % wieder
  ein. Ohne Pumpen läuft ein Leck mit 30 % seiner Menge mal Pegel. Es leckt nur, was noch Wasser bekommt: nichts hinter einem
  geschlossenen Ventil oder hinter einem anderen Bruch.
- **Daten.** Abgleich bei jeder vollen Viertelstunde, wenn Server, Leitung und Verbindung stehen. Serverraum ohne Kühlung: 0,35 K je
  Minute, Abschaltung bei 38 Grad. Nach einem Brand ist der Raum 30 Minuten gesperrt (defekte Löschanlage: 60); solange ruht die Arbeit an
  Server, Kühlung, Löschanlage und Batteriepuffer.
- **Wartung.** Verschleiß je Betriebsminute, je Anlage um ±25 % verschieden. Hinweis bei 60 %, Warnung bei 85 %, Ausfall bei 100 %.
  Reparatur dauert dreimal so lang wie die Wartung. Tagsüber (6:30 bis 22:00 Uhr) arbeitet jede Gruppe für sich, nachts ein Techniker
  für alles; ein Auftrag für zwei Leute dauert dann doppelt so lang.

## Messwerte (Abnahmepunkt 14)

Lauf vom 28.12.2026, Node 22.17.1, Seed 1, Februar (3 Grad im Tagesmittel), wenn nichts anderes dasteht.

| Punkt | Messwert | Ergebnis |
|---|---|---|
| Anschluss | 126 Verbraucher; je Netz 126, 126, 8, 66, 6, 4, 63 angeschlossen und um 12:00 Uhr versorgt; `pruefe` ohne Verstoß; 21 Verbraucher am Notstrom | erreicht |
| Trassen | 46 Knoten und 1.792 Stützpunkte von 2.204 m Trasse im Gang-Raster, daneben 0; 65 Leitungsstücke aus `PARK.leitungen` sind Kanten | erreicht |
| Trafo aus (Casual, 11:00 Uhr) | Ausfall, Batterie, Halt der Bahnen bei 0 s; beide Generatoren bei 15 s; Vorrang 1 bis 4 bei 15 s; Stufe 5 um 11:02, Stufe 6 um 14:47 Uhr; Batteriepuffer gibt 0,375 kWh ab; Pflichtverbraucher 0 Minuten ohne Strom; Reparatur 360 Minuten; 2.427 l Kraftstoff; Tank danach 93 % | erreicht |
| Trafo aus (Simulation) | 240 Minuten ohne Befehl: Vorrang 1 bis 4, keine Reparatur; nach `lastabwurf ab 0` bis Stufe 6 (2.002 von 4.000 kW); Netz 360 Minuten nach dem Auftrag zurück | erreicht |
| Ringschnitt | Strom: 28 Stücke (24 Ring, 4 Speisekabel) einzeln, getrennt 0. Daten: 15 Ringstücke einzeln, getrennt 0. Casual: Schnitt 10:00, repariert 12:00 Uhr, 0 Verbraucher ohne Strom; der Schnitt steht in `schaeden` | erreicht |
| Ein Generator aus | Generator 2 allein: 529 kW (Februarmittag), 1.538 kW (Frostnacht, −12 Grad), 729 kW (32 Grad) von 2.000 kW; Pflichtverbraucher 0 Minuten ohne Strom in 4 Stunden | erreicht |
| Batteriepuffer | beide Generatoren gestört, Netz weg: Server und Zentrale 240 Minuten (360 kWh bei 90 kW), Notlicht 180 Minuten | erreicht (4 Stunden) |
| 72 Stunden Notstrom | Tank 36.000 l, an der Auslegungslast (1.700 kW, zwei Generatoren) 72,7 Stunden. Februar: Pflichtlast im Mittel 759, höchstens 1.127 kW; nach 72 h noch 18.645 l (Simulation, leer nach 147,9 h) und 6.291 l (Casual, leer nach 97,9 h). Frost (−8 Grad im Mittel): 1.217 und 1.544 kW; noch 9.756 l (leer nach 98,8 h) und 3.802 l (leer nach 81,5 h). Rest bei −12 Grad 6.673 und 2.538 l, bei −15 Grad 4.375 und 1.583 l, bei −20 Grad (im Mittel 1.649 kW) 1.355 und 634 l. Pflichtverbraucher in allen zehn Läufen 0 Minuten ohne Strom; bei 3 und −8 Grad Notlicht durchgehend, Halle 13,00 Grad, Wärmemangel 0 Minuten | erreicht |
| Eine Kälteanlage aus | Auslegungstag (28 Grad im Mittel, 32 Grad um 15 Uhr), Anlage A ab 0:00 Uhr gestört: höchste Last von Halle, Eisbar, Eishöhle, Schleuse 966 kW von 1.100 kW; Halle 13,0000 bis 13,0000 Grad über 24 Stunden; Eisbar 0 Minuten ohne Kälte | erreicht |
| Gegenprobe Kälte | beide Anlagen aus ab 12:00 Uhr: 13,38 / 13,76 / 14,14 / 14,52 / 14,90 / 15,28 Grad nach 30 bis 180 Minuten; Meldung um 13:18 Uhr; Reparatur nach 360 Minuten bei 19,08 Grad; 485 Minuten bis zurück auf 13 Grad | gemessen |
| Wärme | Februartag 14.363 kWh, davon Abwärme und Speicher 65 %, Kessel 5.095 kWh; Frost 23.324 kWh, 37 %; Sommer 2.202 kWh, 100 %; Wärmemangel 0 Minuten. Kessel aus um 22:00 Uhr: Mangel nach 119 Minuten, Wärme zurück 181 Minuten nach dem Auftrag, Halle bis 12,77 Grad | erreicht; Kesselausfall nachts: Mangel gemessen |
| Pumpe aus | eine aus: 900 m³/h bleiben (Reserve). Zwei aus: 450 m³/h, 1,25 bar, Trübung 0,52 NTU nach 60 Minuten. Drei aus: 0 m³/h, Trübung 1,42 NTU, Chlor 0,30 mg/l, pH 7,54 nach 60 Minuten, alle vier Wasserfahrten stehen. Volle Umwälzung 361 Minuten nach dem Auftrag | erreicht |
| Rohrbruch (Casual, 11:00 Uhr, Gang 336/240-379/249) | Druckabfall 0 s; Ventile zu und Gang gesperrt 20 s; Umleitung 155 m statt 44 m; Reparatur 90 Minuten (12:30 Uhr); Verlust 0,8 m³; ohne Wasser: Pyramide (Wildwasserbahn) | erreicht |
| Rohrbruch (Simulation) | 45 Minuten ohne Befehl: 112,5 m³ Verlust, Druck 0,88 statt 2,5 bar, Zisterne von 420 auf 312 m³; nach `ventil zu` und Auftrag 90 Minuten Reparatur; nur mit dem Auftrag sperrt die Technik selbst ab, Reparatur ebenfalls 90 Minuten. Gleicher Ablauf in Trinkwasser, Fernwärme, Kälte | erreicht |
| Rohrbruch liegen lassen (Simulation) | Ein Bruch: Wasserfahrten stehen nach 10,8 Stunden (Pegel unter 90 %), Pumpen aus nach 50,1 Stunden, danach Pegel 50 bis 60 %. Zwei Brüche: 5,2 und 22,1 Stunden, nach zehn Tagen 40,8 %, in 28 Tagen nie unter 36,9 %, Bilanz aus Zufluss, Leck und Verdunstung auf 2·10⁻¹⁰ m³ genau; Reparaturauftrag nach zehn Tagen: Wasserfahrten frei nach 6,7 Tagen. Bruch um 12:00, Auftrag um 21:00 Uhr: tiefster Pegel 92,3 %, 0 Minuten ohne Wasserfahrten | gemessen |
| Trinkwasser | ungestört höchstens 73,2 von 80 m³/h; mit offenem Bruch im Kreislauf drei Tage lang höchstens 80,0. Bruch im Trinkwassernetz um 12:00 Uhr: Bedarf 94,6 m³/h, `ok` falsch, bis das Ventil zu ist | erreicht |
| Server aus (Casual, 10:07 Uhr) | letzter Abgleich 7 Minuten vorher (höchstens 15); Zweitsystem um 10:11 Uhr (4 Minuten); 126 Anschlüsse 4 Minuten ohne Daten; Reparatur 12:22, Rückkehr mit dem Abgleich 12:30 Uhr | erreicht |
| Zweitsystem ohne Leitung | Leitung nach außen 30 Minuten weg, während das Zweitsystem führt: 33 Minuten ohne Daten, danach übernimmt es erneut. Reißt die Leitung mitten in der Übernahme für immer ab: 135 Minuten ohne Daten, dann führt der reparierte Server im Park (beide Modi) | gemessen |
| Serverraum | Kühlung aus: 22 auf 38,1 Grad in 46 Minuten, Abschaltung, Zweitsystem übernimmt. Brand: Gaslöschanlage löst aus, Raum 30 Minuten gesperrt, Reparatur beginnt danach, Server nach 165 Minuten in Ordnung, Zweitsystem nach 4 Minuten | erreicht |
| Trennung der Datennetze | gemeinsame Knoten 0, Wege vom WLAN ins Betriebsnetz 0, verschiedene Ebenen; Gegenprobe mit einer Brücke: Prüfung meldet 46 erreichbare Knoten; Ausfall des einen lässt das andere laufen | erreicht |
| Gleichlauf | dt = 1 gegen 30, 7, 60 über zwei Tage mit sechs Störungen, beide Modi: Zustand, Lage und Ereignisse gleich, Abweichung der Tageswerte 0 | erreicht |
| Gleichlauf mit Status der Bahnen | Bahnen wechseln um 9:07 und 19:53 Uhr: Bezug 94.463 kWh (dt = 1) und 93.660 kWh (dt = 30), 0,85 % | Abweichung gemessen |
| Rechenzeit | gemessen bei 100 % Fremdlast auf dem Rechner. Warm: dt = 1 in der Mitte 7,1 bis 21,7 ms, dt = 30 in 2,6 bis 2,9 ms (drei Messungen zu je 15 Läufen, bester 2,56 und 2,37 ms). Frischer Prozess, Tag 1 bis 5, abwechselnd mit dem Stand vor der Nacharbeit in je zwölf Prozessen: Mitte 33,4 ms (vorher 56,4), unteres Viertel 27,0 ms (vorher 26,5), 40 von 60 Tagen bis 50 ms (vorher 30), längster 349,8 ms (vorher 423,1); Prozessorzeit je Tag im Mittel 64 ms (vorher 71) einschließlich Übersetzer und Speicherbereinigung | warm erreicht; im Kaltstart unter Fremdlast nicht an jedem Tag |
| Wartung | Simulation, 28 Tage ohne Auftrag: 18 von 30 Anlagen ausgefallen, zuerst an Tag 7 (Filter, Sturmbucht, Legende, Wildwasserbahn), jede mit Hinweis und Warnung davor. Casual, 28 Tage: 94 Wartungen, 0 Ausfälle, höchster Verschleiß 55 %; 660 von 258.720 Bahnminuten der Öffnungszeit in Wartung | erreicht |
| Weiche Härte | Simulation, 28 Tage ohne Wartungsplan, ein Rundgang um 21:00 Uhr, der nur `lage().wartung` liest und `wartung` befiehlt; an Tag 3 vier Anlagen, zwei Schnitte und vier Rohrbrüche zugleich: 45 Ausfälle, 45 Reparaturen, längster Ausfall 27,5 Stunden (`bahn-eis`), im Mittel 19,5; am Ende 14 von 14 Fahrgeschäften in Ordnung, keine Schäden | erreicht |
| Tank | zehn Stunden Netzausfall: 86 % (Casual) und 95 % (Simulation); um 5:00 Uhr 4.870 und 1.872 l geliefert, danach 100 % | gemessen |
| Lastabwurf, Trennstelle | `lastabwurf` ab Stufe 2 bis 8 am gesunden Netz: `strom.ok` wahr, `ohne` 0, `abgeschaltet` 124 bis 6; Trennstelle vor der Pyramide: 9 abgeschaltet, `ok` wahr; Kabelschnitt dort: 9 ohne Strom, `ok` falsch | erreicht |
| Wechsel zu Casual | Lastabwurf ab Stufe 2, Ventil zu, Trennstelle offen, Wasseraufbereitung aus, Probelauf, Reparatur auf Tag 20 vertagt: nach zwei Minuten alle versorgt, einen Tag später alle 14 Fahrgeschäfte frei, Halle 13 Grad | erreicht |
| Unpassende Befehle | 1.488 Befehle mit falschen Werten in jedem Feld: 0 Ausnahmen, Zustand jedes Mal JSON-gleich | erreicht |
| Zufallslauf | 120 Läufe, 14.400 zufällige Befehle, 1.300.230 Parkminuten, beide Modi, dt 1 bis 60: kein Absturz, `pruefe` immer leer, kein negativer Stand, kein laufender Server ohne Anschluss (Skript des Prüfers, außerhalb des Repos) | bestanden |
| Schärfe der Tests | 34 absichtlich falsche Werte und Zeilen, darunter die elf der Prüfung und 23 an den Stellen der Nacharbeit: 33 machen Tests rot. Die 34. war eine überflüssige Bedingung in `lage` und ist gestrichen | bestanden |
| Techniker | fünf Aufträge Achterbahnen ab 10:00 Uhr: fertig nach 90, 90, 180, 180, 270 Minuten; nachts ab 23:00 Uhr: Kälteanlage A nach 240, Pumpe 1 nach 360 Minuten | gemessen |

Weitere Messwerte: Last über den Tag 1.320 bis 7.645 kW bei 10.000 kW Trafoleistung; Photovoltaik 5.448 kW Nennleistung
(Betriebshof 311, Hotels 717, Parkplatzdächer 4.419), Februartag Spitze 1.357 kW und 8.888 kWh; Bezug 95.163 kWh je Tag;
Trinkwasser höchstens 73,2 von 80 m³/h; Zustand 5,6 kB als JSON.

## Nicht erreicht und Grenzen

- **Rechenzeit im Kaltstart unter 100 % Fremdlast:** 20 von 60 gemessenen Tagen über 50 ms, längster 349,8 ms. Der Test misst den Kaltstart,
  prüft ihn aber nicht, weil der Wert an der Fremdlast hängt. Ein Wert auf freiem Rechner und auf dem Handy ist nicht gemessen.
- **Speiseleitung.** Die Energiezentrale hängt laut Karte über eine einzige Trasse am Ring (507/488–475/488–470/476). Als zwei
  Kabel gebaut, trennt ein einzelner Schnitt niemanden. Beide Kabel desselben Stücks zugleich: 125 von 126 Verbrauchern ohne Strom,
  auch der Notstrom erreicht sie nicht (gemessen: 123 dunkel, Server und Zentrale 4 Stunden am Batteriepuffer).
- **Zwei Ringschnitte zugleich:** 83 von 378 Paaren trennen jemanden.
- **Stichleitungen:** kein Ring. Strom: 14 von 23 Stichen trennen bei einem Schnitt jemanden, am meisten 9 Verbraucher (408/249-448/206,
  Pyramide). Daten: 16 von 34, am meisten 9.
- **Wasser, Fernwärme, Kälte, Trinkwasser** sind Bäume. Ein Rohrbruch trennt alles hinter der Bruchstelle bis zur Reparatur. Die
  Umleitung aus Detailbuch I gilt dem Verkehr im Gang, nicht dem Wasser.
- **Rohrbruch nachts:** ein Techniker, Reparatur 180 statt 90 Minuten; zwei Brüche derselben Gruppe zugleich: der zweite nach 180.
- **Leeres Wasser füllt sich langsam:** Der Hausanschluss lässt rund 820 von 1.920 m³ am Tag übrig, der Kreislauf fasst 10.902 m³.
- **Spitzenkessel aus in der Februarnacht:** Wärmemangel nach 119 Minuten, bis repariert ist.
- **Besucher-WLAN:** 104 von 108 Knoten an begehbaren Feldern, 4 in der Schaltzentrale auf dem Kesselplatz.
- **`node --test test/park/`** läuft unter Node 22.17.1 nicht: Node 22 nimmt ein Verzeichnis als Moduldatei
  (`Cannot find module …\test\park`), auch ohne Tests darin. Gleichwertig und grün: `node --test "test/park/*.test.mjs"`.

## Annahmen (alle in `werte.js`)

| Nr. | Annahme |
|---|---|
| N1 | Schutzautomatik läuft in beiden Modi (Tabelle oben); Entscheidungen des Parkleiters sind Rest-Zuschaltung, Ventile, Reparatur, Wartung, Zweitsystem |
| N2 | Trafostation 10.000 kW (zwei Trafos zu 5.000 kVA); Speiseleitung zum Ring als Doppelkabel |
| N3 | Generatoren je 2.000 kW, beide starten; Auslegung der Pflichtlast 1.700 kW; Tank = 72 h × (1.700 kW × 0,27 l/kWh + 2 × 18 l/h), aufgerundet 36.000 l |
| N4 | Notstrom Stufe 1 bis 4: zu „Hotels“ zählen die 11 Unterkünfte und der Spitzenkessel, zu „Medizin“ Sanität und Landeplatz, zu „Zentrale“ der Serverraum |
| N5 | Batteriepuffer trägt Serverraum (60 kW) und Sicherheitszentrale (30 kW) 4 Stunden; Notlicht eigene Batterie für 3 Stunden; Laden mit einem Viertel der Kapazität je Stunde |
| N6 | Photovoltaik fällt bei Netzausfall aus; Belegung 60 % der Dächer von Betriebshof und Hotels, Solardächer über 20 % der Parkplatzflächen, 0,2 kW/m² |
| N7 | Anschlussleistung je Art in W/m² (Gastronomie 250, Betriebshof 60, Shops und Eingang 40, Service 30, Attraktion 25, Toiletten und Kulisse 20, Räume unten 15, Hotels 12 je Geschoss, Plätze 5, Parkplätze 0,5), Lastgänge je halbe Stunde, Ladepunkte zusammen 1.200 kW |
| N8 | Antriebsleistung je Fahrgeschäft (40 bis 900 kW, zusammen 3.280 kW), 8 % im Stillstand |
| N9 | Zwei Kälteanlagen je 1.100 kW, Leistungszahl 3,5; an der Kältezentrale hängen Halle, Eisbar (45 kW), Eishöhle (4 kW), Klimaschleuse (25 kW) |
| N10 | Halle: Werte der Wärmebilanz wie oben; Gästezahl der Halle ist Vorgabe, nicht aus dem Modul `gaeste` |
| N11 | Fernwärme: Pufferspeicher 2.000 kWh und elektrischer Spitzenkessel 1.300 kW in der Kältezentrale, weil die Abwärme in Februarnächten nicht reicht; Wartebereiche mit Wärme: Der Sturz der Maschine, Volldampf, Walzwerk, Halle |
| N12 | Wetter Februar: 3 Grad im Tagesmittel, ±4 Kelvin, wärmste Stunde 15 Uhr, Sonne 0,5, Sonnenaufgang 7:35, Untergang 17:50 Uhr |
| N13 | Wasser: drei Pumpen zu 450 m³/h und 90 kW, Leck 150 m³/h, Zisterne 600 m³, Rafting-Rinne 4 × 1 m, Wildwasserbahn 500 m³; Wasserfahrten brauchen halbe Umwälzung und 90 % Pegel; die Pumpen saugen in halber Tiefe an (aus unter 50 %, wieder ein ab 60 %); Bach und Wasserfall im Dschungel hängen nicht am Kreislauf |
| N14 | Trinkwasser: Hausanschluss 80 m³/h an der Energiezentrale; Verbraucher gehen vor Nachspeisung; über 80 m³/h fällt der Druck im ganzen Netz; Toiletten spülen mit Trinkwasser |
| N15 | Daten: Server 45 kW, Kühlung 15 kW; Verbindung zum Zweitsystem über die Verwaltung; Zentrale des Besucher-WLAN an den Kassen; Wegenden bis 12 m Abstand verbindet ein Kabel über den Platz |
| N16 | Technikergruppen 5, 3, 4, 3 (Summe 15 aus Detailbuch H); Fahrgeschäfte: Achterbahnen, Turm und Schweber bei „Achterbahnen“, Wasserbahnen bei „Wasser“, Dark Rides bei „IT und Steuerung“ |
| N17 | Verschleiß: Fahrgeschäfte zählt und wartet `bahnen`; dieses Modul zeigt die Zahl von dort (`anlagen`, `wartung.plan` mit `faelligInTagen: null`) und repariert nur einen gestörten Antrieb. Ohne `bahnen` rechnet es selbst: 10 Betriebstage bis zum Ausfall, Filter 5, Pumpen 14, Kälteanlagen 16 Tage Volllast, Generatoren 12 Lauftage, Trafo 300; Anfangsverschleiß 0 bis 30 % aus dem Seed |
| N18 | Kabelschnitt flicken 120 Minuten, zwei Leute; Gaslöschung sperrt den Serverraum 30 Minuten, ohne Löschanlage löscht das Notfallteam von Hand (60 Minuten) |
| N19 | Status der Bahnen: gelesen aus `lies('bahnen')` direkt oder unter `fahrgeschaefte`, `bahnen`, `anlagen`, nach Kennung oder Name; „steht“ ist jeder Text mit still, stopp, halt, zu, geschlossen, bereit, aus, ausfall, defekt, stör, evak, sperr, wartung, prüf (auch mit oe und ue) |
| N20 | Störung von außen (Netz, Leitung zum Zweitsystem) dauert ohne Angabe 120 Minuten |
| N21 | Kraftstoff kommt nur mit der Anlieferung um 5:00 Uhr und macht den Tank voll; den Preis kennt das Modul nicht |
| N22 | Casual: Der Rundgang der Technik um 6:30 Uhr nimmt zurück, was von Hand abgeschaltet, abgesperrt oder gestoppt ist |

## Was fehlt

- Auslöser von außen: Netzausfall und Rohrbruch entstehen nur durch `stoerung`. Von selbst kommen nur Ausfälle durch Verschleiß.
- Kopplung an `gaeste` (Gäste in der Halle), `betrieb` (Ist-Besetzung der Technik) und an ein Wetter: Vorgaben und Befehl `wetter`.
- Morgenprüfung jeder Bahn durch zwei Personen (Detailbuch G6): nicht in diesem Modul.
- 5G auf dem Gelände, Stromversorgung der Netzgeräte an jedem Ort, Temperatur der Hotels und der Eisbar: nicht gerechnet.
- Notlicht und Batterien als Summe, nicht je Verbraucher.
- Die digitale Akte gibt es je Anlage (30), nicht je Bauteil darunter und nicht für Leitungen; Reparaturen an Leitungen stehen nur in den Ereignissen.
- Mini-Fabrik, Der vergessene Tempel, Die Eiswand und Das Forschungslager haben Strom und Daten, aber keinen eigenen Antrieb, Sensor oder Verschleiß.
- Stornieren eines Wartungsauftrags.

## Nacharbeit (Prüfung vom 28.12.2026, Stand `e1936560`)

| Nr. | Fehler | Ursache behoben |
|---|---|---|
| 1 | Kreislauf wird negativ, `pruefe` schweigt | Leck ohne Pumpen folgt dem Pegel, Trockenlaufschutz, Untergrenze 0; `pruefe` kennt sie |
| 2 | Trinkwasser über dem Hausanschluss mit `ok: true` | Nachspeisung nimmt nur den Rest; reicht er nicht, ist `ok` falsch und wird gemeldet |
| 3 | Server läuft, niemand hat Daten | Ein laufender Server löst eine hängende Übernahme ab; `an: false` bricht sie ab; `pruefe` meldet den Zustand |
| 4 | Lastabwurf gilt als Stromausfall | `ok` und `ohne` zählen nur Ungewolltes, `abgeschaltet` den Rest |
| 5 | Casual lässt Abgeschaltetes liegen | Aufräumen beim Wechsel und um 6:30 Uhr |
| 6 | `befehl` wirft | Leitung nur als Kennung oder ganze Zahl, Netznamen nur aus der Liste, Termine geprüft |
| 7 | `serverbrand` mit `ende` legt Brand | `ende` löscht den Brand, ohne Brand abgelehnt |
| 8 | ungültige Dauer ohne Ende | abgelehnt |
| 9 | abgesperrtes Rohr leckt | Nur eine Bruchstelle mit Weg zur Quelle leckt |
| 10 | Tank ohne Leerlaufverbrauch ausgelegt | eine Formel (`literJeStunde`) für Verbrauch, Tank, Reserve, Reichweite |
| 11 | Reparatur im gesperrten Raum | Anlagen im Serverraum warten auf das Ende der Sperre |
| 12 | selbst gefunden: 7 von 14 Fahrgeschäften des Moduls `bahnen` nicht erkannt, `pruefung`, `bereit`, `stoerung` als Fahrt gewertet | Suche auch nach dem Namen im Eintrag, Wortmuster ergänzt |

## Prüfen

```
node --test "test/park/*.test.mjs"          # 44 Tests, 44 grün, 0 rot
node -e "import('./js/park/sim/netze/index.js')"
```
