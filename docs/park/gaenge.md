# Park-Welt: Ebene der Servicegänge `park-gaenge` (Stufe 2, Karte)

Stand 28.12.2026, Agent `gaenge`. Zusatzkarte unter der Karte `park`, gebacken, mit Ortsverzeichnis und Türen in beide Richtungen.
Quelle: `innen.servicegaenge` und `infrastruktur` der JSON (`tools/park/data/imaginelane-karte.json`), `gaenge` und `raeume_unten` aus `tools/park/daten.json`,
Auftrag Kapitel 9 und 11, Detailbuch G. Messwerte gibt `node --test test/park/gaenge.test.mjs` aus (Zeilen mit `#`).

## Dateien

| Datei | Inhalt |
|---|---|
| `tools/park/gaenge_plan.py` | Lage ohne Bild: Räume, Türen mit ihren Kulissentüren oben, Kreuzungen und Stränge, Tore, Gangabschnitte, Brandabschnitte, Leitungsnetze |
| `tools/park/gaenge_bild.py` | Zeichenwerk: Flächenmaske, Böden, Wände, Erdreich, Bodenmarkierung, Licht, Decke (Ebene `top`) |
| `tools/park/gaenge_moebel.py` | Bausteine: Leitstand, Server, Karts, Lager, Kälte, Wasser, Werkstatt, Trennwände, Wandschilder |
| `tools/park/gaenge_raeume.py` | Einrichtung: Treppen, Lifte, Haltebuchten, Wandschilder, die 20 Räume |
| `tools/park/gaenge.py` | Aufruf: backt, schreibt Karte, Orte, `data/leitungen.json` und die Tabellen unten |
| `tools/park/data/leitungen.json` | vier Leitungsnetze, Gangnetz je Welt, Tore, alles in Feldern (für Plan-Ebenen und Röntgenblick) |
| `js/park/karten/park-gaenge.gen.js`, `js/park/orte/park-gaenge.gen.js` | Spielkarte und Ortsverzeichnis |
| `art/park/karte-park-gaenge/` | Bilder, 32 Pixel je Feld, fünf Stufen |
| `test/park/gaenge.test.mjs` | zehn Prüfungen |

Neu erzeugen: `export PYTHONIOENCODING=utf-8; python tools/park/gaenge.py` (alles) oder `… gaenge.py daten` (ohne Bilder), danach immer `python tools/park/spiel.py`.
Prüfbild: `python tools/park/gaenge.py bild <png> x y w h [zoom]` in Feldern.

## Lage

- 560 × 560 Felder, **Versatz 0/0**: Feld x/y unten liegt genau unter Feld x/y von `park`. `massstab` 1,28.
- `#` der JSON bleibt `#`, kein Feld ist zusätzlich begehbar. Aus begehbaren Feldern wurden in den Räumen Möbel (`H`), die Zisterne (`W`) und drei Betonwände (`#`).
- Das Bild ist breiter als das Raster, wo etwas im Beton steht: Treppenläufe, drei der vier Liftbühnen, 14 Haltebuchten, die Serverschränke. Diese Felder sind fest.
- Der Gang ist 4 m breit gezeichnet (Rinne je Seite außen dran); wo das Raster der JSON breiter ist, ist es das Bild auch.
- Gemalt wird der Ausschnitt 128/64 bis 447/399. Außerhalb liegt glatter dunkler Grund in der Farbe der Welt darüber, mit den Umrissen der Bauten von oben.

## Türen zwischen `park` und `park-gaenge`

- **Unten:** 27 Türen an den Feldern der JSON. `legend[…].feld` ist die Kulissentür oben, `hub: 8` steht an den vier Liften (Sekunden).
- **Oben:** Das Feld genau über einem Zugang liegt fast immer mitten in einem Bauwerk. Die Kulissentür ist das nächste feste Feld, das an ein Bauwerk und an vom Haupteingang
  erreichbaren Boden derselben Welt grenzt, mindestens 5 Felder neben jeder Besuchertür und 7 neben der nächsten Kulissentür, nie unter einer Schiene, dem Stahltor oder dem Verbindungsgang des Polarhotels (sonst läge sie im Bild verdeckt). Gezeichnet sind sie in `tools/park/k_kulisse.py`. `legend[…]`: `enter: 'park-gaenge:<x>,<y>'`, `getarnt: true`.
  `karte.gangtueren` nennt Kennung → Feld, die Orte heißen `park.kulissentuer-<name>` (Art `kulissentuer`, Merkmal `backstage`, nicht im Plan).
- **Ziele:** 19 Treppen stehen in Gebäuden mit Innenraum: Sie führen auf ihr Feld in diesem Raum (`enter: 'park-zentrale:10,6'`), der Raum nennt unten bloß `park-gaenge` und kommt an derselben Treppe an.
  Die anderen acht (Sicherheitszentrale, Dampfkessel, Haupteingang, Sturmbucht, Kapitänskajüte, drei Lifte) führen vor ihre Kulissentür (`enter: 'park:<x>,<y>'`). Jede Kulissentür führt an den Fuß ihrer Treppe
  (`enter: 'park-gaenge:<x>,<y>'`). Die Zuordnung liest `tools/park/anschluss.py` aus den fertigen Innenkarten; nach einer Änderung an einem Raum: erst der Raum, dann `gaenge.py daten`, dann `spiel.py`.
- **Unterkünfte:** 17 getarnte Türen stehen in den Wänden der Gänge, die der Kanalgrotte liegt als Luke im Boden: 13 Fluchttüren und die Zugänge der Maschinenkammer, der Kanalgrotte und der beiden Reserveräume (`LAGE` in `innen_unterkunft.py`).
- `gaenge.py` und `spiel.py` rufen `zusatz.park()`, sobald es das gibt; die Dateien liegen dann in `js/park/…` und `art/park/karte-park-gaenge/`. Den Umzug des Bestands macht `tools/park/umzug.py park-gaenge`.

## Ortsverzeichnis

- Räume `park-gaenge.<kennung>` nach `docs/park/rahmen-entwurf.md` („Feste Kennungen“). Arten: `zentrale`, `buero`, `technik`, `bereitschaft`, `lager`, `umkleide`, `depot`, `werkstatt`, `ruheraum`.
- `park-gaenge.zugang-<name>` (`zugang`: Stellen `tuer`, `treppe`, `aufzug`), `park-gaenge.lift-<welt>` (`fahrzeuglift`: `tuer`, `lift [x, y, 8]`), `park-gaenge.kreuzung-<nr>`.
- `park-gaenge.gang-<welt>-<n>` (`gang`) mit Stücken `-<i>` (`gangstueck`, ohne Stellen): Die Anzeige nennt den kleinsten Ort. Stellen `tor`, `spiegel`, `treff` und die Dinge der Haltebuchten.
- `park-gaenge.brandabschnitt-<nr>` mit den Toren daran. Genau je Feld steht der Abschnitt in `karte.brandabschnitte` (lauflängenkodiert wie `karte.zonen` von `park`).
- `park-gaenge.leitung-<netz>`: Stellen `trasse` an den Knoten. Linien in `karte.netz.leitungen` und `tools/park/data/leitungen.json`; dort auch `trasse` (wie im Bild versetzt).
- `personal [x, y, rolle]`: `kamera`, `funk`, `attraktionen`, `eingaenge`, `schichtleitung`, `eigentuemer`, `it`, `bereitschaft`, `lager`, `kueche`, `warenannahme`, `kaelte`, `wasser`, `labor`, `kostuemausgabe`,
  `fuhrpark`, `mechaniker`, `betreuung`. `geraet [x, y, was]` nennt jedes große Möbel. Neue Arten: `treppe`, `lift`, `tor`, `trasse`, `raumtuer`, `rampe`, `leitstand`, `messwerte`, `durchfahrt`, `spiegel`.

## Messwerte (28.12.2026)

- **Raster:** kein Feld ist gegenüber der JSON zusätzlich begehbar. 6.994 von 7.643 freien Feldern begehbar, 580 Möbel, 30 Zisterne, 39 Trennwand; 27 Türfelder. Alles hängt zusammen.
  Die 649 festen Felder stehen je Raum mit Zahl und Grund in `test/park/gaenge.test.mjs` (`FEST_JE_RAUM`): größter Posten Zentrallager (131), dann Wasseraufbereitung (68, davon 30 Zisterne) und Kältezentrale (52).
- **Länge:** 2.203,9 m, auf ganzer Länge begehbar (Auftrag 2.203 m). 41 Gangabschnitte mit 143 Stücken; der angezeigte Name stimmt auf 97,3 % der Gangfelder.
- **Wege ab Zentrale** gegen `weg_ab_zentrale_m`: größte Abweichung Zentrallager 382 statt 365 m.
- **Räume:** Mitte höchstens 0,93 m neben der Tabelle, Deckung mit den freien Feldern der JSON mindestens 95 %.
- **Kulissentür bis zum Feld genau über dem Zugang:** 3,8 bis 33,5 m (Gießhalle), Median 8,1 m.
- **Türpaare:** 27 von 27 in beide Richtungen richtig, gerechnet mit `tuerAnkunft` aus dem Arbeitsstand von `pk-r1`.
- **Bilder:** 1.883 Stücke, 9,2 MB, fünf Stufen. Backen rund 8 Minuten auf dem voll ausgelasteten Rechner.
  `gaenge.py` packt mit WebP-Stufe 4 statt der 6 aus `zusatz.backe`: gemessen 0,08 statt 6,1 s je Bildstück, 19,6 statt 19,8 kB. Bildstücke und Code stimmen Pixel für Pixel überein (420 Stücke verglichen).
- **Im Rahmen:** Karte 335 kB, `F.gitter` 43 ms, `createQuest` 376 ms und 15 MB, Wegsuche quer durch das Netz 11 bis 12 ms (Rechner ausgelastet). Kein Grund für einen Ausschnitt.
- **Im Spiel angesehen** (Debug-Einstieg, `__welt.versetze({ karte: 'park-gaenge', at: [262, 189] })`): Bilder, Ortsanzeige, Laufweg ins Büro, Tür hinauf und wieder hinunter, ganz herausgezoomt; Konsole ohne Fehler.

## Was der Rahmen nicht kann

Zutritt, Hubzeit, Tore, Fahren, Röntgenblick und Plan-Ebenen führt seit dem 29.12.2026 das Paket aus: „Teil 2“ am Ende dieser Datei.

## Was fehlt

- Brandabschnitt 8 (Kreuzung M1) hat keine eigene Treppe, nur drei Tore. Der Auftrag sieht dort keinen Zugang vor.
- Die 17 Türen der Unterkünfte stehen nicht im gebackenen Bild; `js/park/basis.js` malt sie zur Laufzeit dazu (`docs/park/innen-unterkunft.md`).
- Verbindung vom Zentrallager zur Rampe der Anlieferung: Das Lager hat seine Rampe zum Gang, der Aufzug ist der Zugang Zentrallager.

## Entscheidungen

| Punkt | Gebaut | Grund |
|---|---|---|
| Serverraum | Der Raum der JSON (267/175 bis 269/180) liegt im Gang. Sein Doppelboden geht durch, die Schränke stehen in einer Nische rechts daneben | so liegt er in der JSON |
| Achterbahnwerkstatt | Der Gang zur Gießhalle führt schräg durch den Raum: gelb-schwarz markierte Durchfahrt, sie bleibt frei | so liegt er in der JSON |
| Büro, Zentrale, Bereitschaft 1, drei Ruheräume, Zentrallager | Der Gang schneidet den Raum an: Glaswand, Holzwand oder Geländer entlang der Fahrbahn mit Durchgang | sonst stünden die Räume offen |
| Fahrzeuglift Polarlichterwelt | Die Bühne liegt in der Fahrbahn neben dem Türfeld | rechts davon liegt Bereitschaftsraum 3 |
| Tore | an jedem Übergang zwischen zwei Welten, dazu in der Mitte jedes Strangs über 60 m | der Auftrag nennt keine Lagen |
| Haltebuchten | 14 im Beton neben den Gängen, mit Karts, Transporter, Reinigungsmaschinen, Rollwagen | „Nie Fahrzeuge im Weg“; das Raster bleibt frei |

<!-- tabellen:anfang (schreibt tools/park/gaenge.py, nicht von Hand ändern) -->

### Räume (20)

| Kennung | Name | Art | Rechteck | feste Felder (Möbel) | Stellen |
|---|---|---|---|---|---|
| `park-gaenge.sicherheitszentrale` | Sicherheitszentrale · 24 Stunden besetzt | zentrale | 251/190 bis 264/198 | 37 | raumtuer 2, bildschirm 1, personal 5, sitz 5, geraet 3 |
| `park-gaenge.buero` | Büro des Eigentümers | buero | 267/190 bis 277/198 | 33 | raumtuer 2, geraet 3, sitz 3, personal 1, leitstand 1 |
| `park-gaenge.serverraum` | Serverraum | technik | 267/175 bis 269/180 | 0 | geraet 5, personal 1 |
| `park-gaenge.bereitschaft-1` | Bereitschaftsraum 1 · 4 Kräfte | bereitschaft | 251/175 bis 264/184 | 29 | spind 3, personal 4, geraet 7, sitz 7, tisch 1, regal 1, liege 1 |
| `park-gaenge.bereitschaft-2` | Bereitschaftsraum 2 · 3 Kräfte | bereitschaft | 283/372 bis 293/380 | 19 | spind 3, personal 3, geraet 8, sitz 7, tisch 1, regal 1, liege 1 |
| `park-gaenge.bereitschaft-3` | Bereitschaftsraum 3 · 3 Kräfte | bereitschaft | 396/329 bis 408/337 | 21 | spind 3, personal 3, geraet 8, sitz 7, tisch 1, regal 1, liege 2 |
| `park-gaenge.zentrallager` | Zentrallager · Kühl, Tiefkühl, Trocken, Getränke | lager | 302/372 bis 342/384 | 109 | raumtuer 7, regal 15, geraet 21, personal 5, theke 1, rampe 1 |
| `park-gaenge.teillager-maschinen` | Teillager Maschinen | lager | 203/328 bis 216/335 | 27 | regal 4, geraet 6, personal 2 |
| `park-gaenge.teillager-hafen` | Teillager Hafen | lager | 206/144 bis 218/151 | 17 | regal 4, geraet 3, personal 2 |
| `park-gaenge.teillager-dschungel` | Teillager Dschungel | lager | 329/197 bis 342/204 | 27 | regal 4, geraet 6, personal 2 |
| `park-gaenge.teillager-polar` | Teillager Polar | lager | 396/289 bis 408/296 | 21 | regal 4, geraet 3, personal 2 |
| `park-gaenge.kaeltezentrale` | Kältezentrale · zwei getrennte Anlagen | technik | 376/298 bis 390/307 | 44 | geraet 12, personal 2, schalter 2 |
| `park-gaenge.wasser` | Wasseraufbereitung · Pumpen · Zisterne | technik | 171/238 bis 186/249 | 68 | geraet 13, personal 2, messwerte 1 |
| `park-gaenge.umkleiden` | Umkleiden · Pausenräume | umkleide | 350/376 bis 365/384 | 36 | dusche 4, spind 16, sitz 8, geraet 6, theke 5, personal 1, tisch 1 |
| `park-gaenge.kart-depot` | Kart-Depot · Ladestation | depot | 371/364 bis 384/369 | 27 | geraet 16, personal 1 |
| `park-gaenge.bahnwerkstatt` | Achterbahnwerkstatt | werkstatt | 161/312 bis 177/320 | 36 | geraet 8, personal 3, regal 1, durchfahrt 1 |
| `park-gaenge.ruhe-maschinen` | Beruhigungsraum Maschinen | ruheraum | 238/328 bis 246/333 | 18 | raumtuer 2, sitz 5, geraet 2, personal 1 |
| `park-gaenge.ruhe-hafen` | Beruhigungsraum Hafen | ruheraum | 207/175 bis 212/181 | 15 | raumtuer 2, sitz 4, geraet 2, personal 1 |
| `park-gaenge.ruhe-dschungel` | Beruhigungsraum Dschungel | ruheraum | 308/184 bis 315/189 | 16 | raumtuer 2, sitz 3, geraet 2, personal 1 |
| `park-gaenge.ruhe-polar` | Beruhigungsraum Polar | ruheraum | 396/263 bis 403/268 | 10 | sitz 6, geraet 2, personal 1 |

### Zugänge (23) und Fahrzeuglifte (4)

| Zeichen | Kennung | Name | Welt | Feld unten | Kulissentür auf `park` | Feld davor | Abstand der Kulissentür vom Feld genau darüber | Weg ab Zentrale (JSON) |
|---|---|---|---|---|---|---|---|---|
| ■ | `park-gaenge.zugang-sicherheitszentrale` | Sicherheitszentrale | dschungel | 262/187 | 277/192 | 278/192 | 20.2 m | 0 m |
| □ | `park-gaenge.zugang-verwaltung` | Verwaltung | betrieb | 367/361 | 367/366 | 367/367 | 6.4 m | 366 m |
| ▢ | `park-gaenge.zugang-mitarbeiterkantine` | Mitarbeiterkantine | betrieb | 390/361 | 390/366 | 390/367 | 6.4 m | 373 m |
| ▣ | `park-gaenge.zugang-energiezentrale` | Energiezentrale | betrieb | 396/381 | 396/376 | 396/375 | 6.4 m | 398 m |
| ▤ | `park-gaenge.zugang-zentrallager` | Zentrallager | betrieb | 371/381 | 371/376 | 371/375 | 6.4 m | 365 m |
| ▥ | `park-gaenge.zugang-giesshalle` | Gießhalle | maschinen | 157/306 | 176/288 | 176/287 | 33.5 m | 316 m |
| ▦ | `park-gaenge.zugang-turbinenhalle` | Turbinenhalle | maschinen | 322/368 | 312/388 | 312/389 | 28.6 m | 294 m |
| ▧ | `park-gaenge.zugang-kesselhaus` | Kesselhaus | maschinen | 274/325 | 272/330 | 271/330 | 6.9 m | 214 m |
| ▨ | `park-gaenge.zugang-dampfkessel` | Dampfkessel | maschinen | 225/307 | 231/308 | 231/309 | 7.8 m | 249 m |
| ▩ | `park-gaenge.zugang-haupteingang` | Haupteingang | maschinen | 280/385 | 286/380 | 285/380 | 10.0 m | 270 m |
| ▪ | `park-gaenge.zugang-sturmbucht` | Sturmbucht | hafen | 147/237 | 156/241 | 157/241 | 12.6 m | 273 m |
| ▫ | `park-gaenge.zugang-schmugglergrotte` | Schmugglergrotte | hafen | 223/236 | 216/220 | 216/219 | 22.4 m | 135 m |
| ▬ | `park-gaenge.zugang-markthalle` | Markthalle | hafen | 215/210 | 217/213 | 217/214 | 4.6 m | 100 m |
| ▭ | `park-gaenge.zugang-kapitaenskajuete` | Kapitänskajüte | hafen | 180/166 | 180/170 | 180/171 | 5.1 m | 160 m |
| ▮ | `park-gaenge.zugang-hafenhotel` | Hafenhotel | hafen | 155/106 | 163/110 | 164/110 | 11.4 m | 195 m |
| ▯ | `park-gaenge.zugang-die-rache-der-inka` | Die Rache der Inka | dschungel | 322/85 | 318/94 | 319/94 | 12.6 m | 163 m |
| ▰ | `park-gaenge.zugang-pyramide` | Pyramide | dschungel | 350/161 | 330/168 | 329/168 | 27.1 m | 131 m |
| ▱ | `park-gaenge.zugang-dschungelcamp` | Dschungelcamp | dschungel | 295/194 | 289/193 | 289/192 | 7.8 m | 43 m |
| ▲ | `park-gaenge.zugang-familienachterbahn` | Familienachterbahn | dschungel | 418/180 | 415/189 | 415/190 | 12.1 m | 204 m |
| △ | `park-gaenge.zugang-polarlichterhalle` | Polarlichterhalle | polar | 393/281 | 400/258 | 400/257 | 30.8 m | 271 m |
| ▴ | `park-gaenge.zugang-polarhotel` | Polarhotel | polar | 430/248 | 425/251 | 425/252 | 7.5 m | 334 m |
| ▵ | `park-gaenge.zugang-polarimbiss` | Polarimbiss | polar | 367/248 | 359/243 | 359/242 | 12.1 m | 238 m |
| ▶ | `park-gaenge.zugang-sanitaet` | Sanität | betrieb | 437/358 | 437/354 | 437/353 | 5.1 m | 433 m |
| ▷ | `park-gaenge.lift-maschinen` | Fahrzeuglift Reich der Maschinen | maschinen | 186/326 | 191/335 | 191/336 | 13.2 m | 273 m |
| ▸ | `park-gaenge.lift-hafen` | Fahrzeuglift Hafenstadt | hafen | 204/140 | 200/137 | 199/137 | 6.4 m | 115 m |
| ▹ | `park-gaenge.lift-dschungel` | Fahrzeuglift Dschungel | dschungel | 319/195 | 319/192 | 319/191 | 3.8 m | 73 m |
| ► | `park-gaenge.lift-polar` | Fahrzeuglift Polarlichterwelt | polar | 395/336 | 395/350 | 395/351 | 17.9 m | 340 m |

### Tore der Brandabschnitte

| Tor | Feld | zwischen | Abschnitte |
|---|---|---|---|
| `tor-01` | 305.82/117.52 | dschungel | 3, 5 |
| `tor-02` | 147.5/183.93 | hafen | 2, 7 |
| `tor-03` | 276.02/164.91 | dschungel | 1, 3 |
| `tor-04` | 189.52/265.96 | hafen und maschinen | 2, 8 |
| `tor-05` | 248.88/186.48 | hafen und dschungel | 1, 2 |
| `tor-06` | 290.38/193.34 | dschungel | 1, 3 |
| `tor-07` | 280.74/226.17 | dschungel und maschinen | 1, 4 |
| `tor-08` | 351.96/194.53 | dschungel | 3, 6 |
| `tor-09` | 389.67/214.53 | dschungel und polar | 6, 9 |
| `tor-10` | 392.19/250.39 | polar | 9, 11 |
| `tor-11` | 178.18/261.75 | hafen und maschinen | 7, 8 |
| `tor-12` | 412.11/265.24 | polar | 11, 12 |
| `tor-13` | 184.38/298.43 | maschinen | 8, 10 |
| `tor-14` | 391.93/350.92 | polar und betrieb | 11, 13 |
| `tor-15` | 201.77/325.78 | maschinen | 4, 10 |
| `tor-16` | 414.06/360.21 | betrieb | 13, 14 |
| `tor-17` | 351.15/371.88 | maschinen und betrieb | 4, 13 |

### Brandabschnitte

| Nr. | Felder | Tore | Zugänge und Lifte darin |
|---|---|---|---|
| 1 | 664 | tor-03, tor-05, tor-06, tor-07 | Sicherheitszentrale |
| 2 | 1162 | tor-02, tor-04, tor-05 | Schmugglergrotte, Markthalle, Kapitänskajüte, Hafenhotel, Fahrzeuglift Hafenstadt |
| 3 | 793 | tor-01, tor-03, tor-06, tor-08 | Pyramide, Dschungelcamp, Fahrzeuglift Dschungel |
| 4 | 1837 | tor-07, tor-15, tor-17 | Turbinenhalle, Kesselhaus, Dampfkessel, Haupteingang |
| 5 | 118 | tor-01 | Die Rache der Inka |
| 6 | 271 | tor-08, tor-09 | Familienachterbahn |
| 7 | 489 | tor-02, tor-11 | Sturmbucht |
| 8 | 133 | tor-04, tor-11, tor-13 | **keiner**, Flucht durch die Tore |
| 9 | 224 | tor-09, tor-10 | Polarimbiss |
| 10 | 343 | tor-13, tor-15 | Gießhalle, Fahrzeuglift Reich der Maschinen |
| 11 | 807 | tor-10, tor-12, tor-14 | Polarlichterhalle, Fahrzeuglift Polarlichterwelt |
| 12 | 80 | tor-12 | Polarhotel |
| 13 | 589 | tor-14, tor-16, tor-17 | Verwaltung, Mitarbeiterkantine, Energiezentrale, Zentrallager |
| 14 | 75 | tor-16 | Sanität |

### Gangabschnitte

| Kennung | Name | Welt | Länge | Stücke |
|---|---|---|---|---|
| `park-gaenge.gang-dschungel-1` | Gang Die Rache der Inka – Kreuzung D1 | dschungel | 93.8 m | 6 |
| `park-gaenge.gang-hafen-1` | Gang Hafenhotel – Kreuzung H1 | hafen | 30.4 m | 2 |
| `park-gaenge.gang-hafen-2` | Gang Kreuzung H1 – Kreuzung H4 | hafen | 157.1 m | 9 |
| `park-gaenge.gang-hafen-3` | Gang Kreuzung H1 – Kreuzung H2 | hafen | 49.3 m | 3 |
| `park-gaenge.gang-hafen-4` | Gang Kreuzung H2 – Kreuzung H3 | hafen | 54.4 m | 4 |
| `park-gaenge.gang-hafen-5` | Gang Kreuzung H2 – Kapitänskajüte | hafen | 44.5 m | 3 |
| `park-gaenge.gang-dschungel-2` | Gang Kreuzung D1 – Sicherheitszentrale | dschungel | 69.1 m | 4 |
| `park-gaenge.gang-dschungel-3` | Gang Kreuzung D1 – Kreuzung D2 | dschungel | 56.6 m | 4 |
| `park-gaenge.gang-dschungel-4` | Gang Pyramide – Kreuzung D2 | dschungel | 58.6 m | 4 |
| `park-gaenge.gang-hafen-6` | Gang Kreuzung H3 – Kreuzung M1 | hafen | 131.5 m | 8 |
| `park-gaenge.gang-maschinen-1` | Gang Kreuzung H3 – Kreuzung M1 | maschinen | 9.9 m | 1 |
| `park-gaenge.gang-hafen-7` | Gang Kreuzung H3 – Sicherheitszentrale | hafen | 43.8 m | 3 |
| `park-gaenge.gang-dschungel-5` | Gang Kreuzung H3 – Sicherheitszentrale | dschungel | 17.0 m | 1 |
| `park-gaenge.gang-dschungel-6` | Gang Familienachterbahn – Kreuzung D3 | dschungel | 45.4 m | 3 |
| `park-gaenge.gang-dschungel-7` | Gang Sicherheitszentrale – Kreuzung D2 | dschungel | 72.6 m | 5 |
| `park-gaenge.gang-dschungel-8` | Gang Sicherheitszentrale – Kreuzung M4 | dschungel | 54.7 m | 4 |
| `park-gaenge.gang-maschinen-2` | Gang Sicherheitszentrale – Kreuzung M4 | maschinen | 137.0 m | 8 |
| `park-gaenge.gang-dschungel-9` | Gang Kreuzung D2 – Kreuzung D3 | dschungel | 84.8 m | 5 |
| `park-gaenge.gang-dschungel-10` | Gang Kreuzung D3 – Kreuzung P1 | dschungel | 26.2 m | 2 |
| `park-gaenge.gang-polar-1` | Gang Kreuzung D3 – Kreuzung P1 | polar | 5.4 m | 1 |
| `park-gaenge.gang-polar-2` | Gang Kreuzung P1 – Polarimbiss | polar | 48.3 m | 3 |
| `park-gaenge.gang-polar-3` | Gang Kreuzung P1 – Polarlichterhalle | polar | 81.0 m | 5 |
| `park-gaenge.gang-hafen-8` | Gang Sturmbucht – Kreuzung H4 | hafen | 25.3 m | 2 |
| `park-gaenge.gang-hafen-9` | Gang Kreuzung H4 – Kreuzung M1 | hafen | 30.1 m | 2 |
| `park-gaenge.gang-maschinen-3` | Gang Kreuzung H4 – Kreuzung M1 | maschinen | 13.8 m | 1 |
| `park-gaenge.gang-polar-4` | Gang Polarhotel – Polarlichterhalle | polar | 63.7 m | 4 |
| `park-gaenge.gang-maschinen-4` | Gang Kreuzung M1 – Kreuzung M2 | maschinen | 69.8 m | 4 |
| `park-gaenge.gang-polar-5` | Gang Polarlichterhalle – Mitarbeiterkantine | polar | 88.3 m | 5 |
| `park-gaenge.gang-betrieb-1` | Gang Polarlichterhalle – Mitarbeiterkantine | betrieb | 13.8 m | 1 |
| `park-gaenge.gang-maschinen-5` | Gang Gießhalle – Kreuzung M2 | maschinen | 42.9 m | 3 |
| `park-gaenge.gang-maschinen-6` | Gang Dampfkessel – Kreuzung M3 | maschinen | 25.3 m | 2 |
| `park-gaenge.gang-maschinen-7` | Gang Kreuzung M2 – Kreuzung M3 | maschinen | 62.7 m | 4 |
| `park-gaenge.gang-maschinen-8` | Gang Kreuzung M3 – Kreuzung M4 | maschinen | 32.3 m | 2 |
| `park-gaenge.gang-maschinen-9` | Gang Kesselhaus – Kreuzung M4 | maschinen | 20.8 m | 2 |
| `park-gaenge.gang-maschinen-10` | Gang Kreuzung M4 – Kreuzung M5 | maschinen | 45.8 m | 3 |
| `park-gaenge.gang-betrieb-2` | Gang Sanität – Mitarbeiterkantine | betrieb | 59.8 m | 4 |
| `park-gaenge.gang-maschinen-11` | Gang Kreuzung M5 – Kreuzung B1 | maschinen | 92.8 m | 6 |
| `park-gaenge.gang-betrieb-3` | Gang Kreuzung M5 – Kreuzung B1 | betrieb | 20.5 m | 2 |
| `park-gaenge.gang-maschinen-12` | Gang Kreuzung M5 – Haupteingang | maschinen | 32.0 m | 2 |
| `park-gaenge.gang-betrieb-4` | Gang Mitarbeiterkantine – Kreuzung B1 | betrieb | 42.9 m | 3 |
| `park-gaenge.gang-betrieb-5` | Gang Kreuzung B1 – Energiezentrale | betrieb | 44.8 m | 3 |

<!-- tabellen:ende -->

# Teil 2: Paket `gaenge` (Laufzeit)

Stand 29.12.2026. 80 Punkte, 49 Figuren, 7 Tätigkeiten, 7 Fahrzeuge, 3 Knöpfe, 2 Bildschichten. Ohne Simulation bleiben Schirme schwarz, Tore offen und Gänge frei.

| Funktion | Datei |
|---|---|
| Netz der Fahrbahnen, Wegsuche mit Sperren, Marken (Kreuzung, Zugang, Tor) | `js/park/gaenge/netz.js` |
| Fahrregeln: rechts, rechts vor links, Rettung vor Sicherheit vor Technik vor Ware vor Reinigung, Vollbremsung, Überholen nur mit Gas. Eine Kreuzung gehört immer nur einem: Wer sie hält (`f.hat`), fährt, die anderen warten auf der Haltlinie (`HALT` in `netz.js`). Ob sich zwei berühren, rechnen die gedrehten Umrisse. Schuld hat, wer in den letzten 1,5 Sekunden Gas gegeben hat | `fahren.js` |
| Verkehr rund um die Gruppe nach Tageszeit; bei Einsatz ein Rettungswagen | `verkehr.js` |
| Kart: Ziel wählen oder auf den Boden tippen, Gas, Bremse mit Spur, Ladung, Fahrzeuglift, Brandtore. Sechs Viersitzer und eine Kehrmaschine. Rempler zählen nur mit Gas; beim dritten am Tag steigt die Gruppe aus, ein Kollege fährt das Kart heim, den Schlüssel gibt es nach der Unterweisung bei Herrn Radtke | `kart.js`, `css/park/gaenge.css` |
| Zutritt: Kartenleser an 27 Türen, Streifen als Figuren, Schlupftür, Buch der Durchgänge, offene Türen | `zutritt.js` |
| Kartenleser: jeden Tag fällt einer der 27 aus (23 Türen, vier Fahrzeuglifte), das Ticket geht in derselben Minute raus, Frau Orlowski steht davor; Protokoll 90 Tage, Hand statt Karte freiwillig | `leser.js` |
| Räume: 6:45 holen acht Leute aus den vier Teillagern, Akten aller 30 Anlagen am Prüfbuch zum Blättern, lebender Schirm in der Wasseraufbereitung, Zweitsystem, Löschgas, Kälte, Wasser, Laborprobe, Bahnwagen, Lager, Ruheräume, Umkleiden, Kaffee, Personal | `raeume.js` |
| Plan-Ebenen Gänge, Strom, Wasser, Wärme, Daten, Sicherheit, Rettung; ist eine Leitung kaputt, kommt in Rot „Schaden“ dazu | `plan.js` |
| Bild unten, Röntgenblick oben | `js/park/bild/gaenge.js` |

**Für andere:** `stand.js` liefert `lies(k, modul)`, `befehl(k, modul, b)`, `tafel`, `schalter`, `torGrund(k, nr)`, `gesperrt(k)`, `stelleVon(kante)` (Leitungsstück des Rechenkerns → Feld und Name des Gangs), `klartext`; `raeume.js` liefert `kraft(…)` für Tag- und Nachtdienst an einem Platz. Flagge
`eigentuemer-roentgen` schaltet den Röntgenblick, `s.pakete.gaenge.unten` gibt den Knopf frei. Der Haken `vorTuer(k, { ziel, nochmal })` (`docs/ibiza-welt.md`) hält eine Tür auf, bis der Lift oben ist.

**Abhängig von:** `netze` (Leitungen, Server, Kälte, Sperren), `sicherheit` (Alarmstufe, offene Türen, Sperren), `betrieb` (Bestände, Bestellungen, Sperren), `bahnen` (Verschleiß).

**Messwerte:** 39 Tests in `test/park/gaenge-*.test.mjs`. 600 Fahrten ohne Gas im Verkehr, 153 km: kein gezählter Rempler, zwei Streifer, die der andere auf sich nimmt (vorher 112 Rempler). Aus 45 km/h steht das Kart nach gut zehn Feldern. Hub 8 Sekunden, Tor 8 Sekunden. Firefox 412 × 780: 17 ms je Bild beim Fahren, 32 ms im ganz herausgezogenen Röntgenblick.

**Fehlt:** Der Grundverkehr unten ist ein örtliches Bild nach den Regeln des Auftrags; die gemeldeten Fahrten aus `betrieb` (Ware, Reinigung, Wäsche, Müll) fährt `js/park/belegschaft/wagen.js`. Lenken gibt es nicht, die Spur hält das Kart selbst.
