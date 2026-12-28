# Entwurf Rahmen: zweite offene Welt „Imaginelane“ (Februar 2027), zusammengeführt

Pfadwurzel: `D:/GPTDev/ruetherpokemon/.claude/worktrees/agent-aa8027cb551ad2168/`. „Geprüft“ heißt: in dieser Sitzung an der Fundstelle gelesen oder mit lesendem node-Lauf nachgerechnet. Zeit- und Größenmesswerte stammen aus den drei Entwürfen (Desktop, kein Handy). Nichts wurde geändert.

## Leitentscheidung

Eine Laufzeit (`js/ibiza/*.js`), zwei Füllungen, nie beide im selben Prozess.

- Geprüft: Ein node-Lauf, der nur `js/ibiza/welt.js` lädt, lässt `REG.pakete` und `REG.figuren` leer. Die Laufzeit zieht also keine Ibiza-Pakete in die Registry.
- Sperre ohne neue Zeile: Beide Füllungen hängen `basis` ein, das zweite Laden wirft (`js/ibiza/kern.js:104`).
- Verworfen: Tausch des Registry-Inhalts (`waehleWelt`, `K.welt`). Geprüft: Modulzustand liegt auch außerhalb von `REG` (`js/ibiza/uhr.js:28`, `:47`, `:77`, `:111`; `js/ibiza/kern.js:58-59`, `:66`). Jede Einsprungstelle müsste umschalten, und kein Ibiza-Test bemerkt ein vergessenes Umschalten.
- Preis: Beide Welten in einer Sitzung gehen nur über Neuladen. Das trifft nur den Debug-Einstieg (Fenster 1.–28.2. gegen 1.8.–3.9.).

## 1. Identität und Spielstand

**Entscheidung.** Eigener Stand `save.park` in der Form von `neuerStand()` (`kern.js:187-190`). Die Laufzeit kennt ihn nur über `env.stand` (`js/ibiza/welt.js:88-99`, Bindung `js/app.js:1911`). Weltregeln sind Daten: neuer Export `setWelt(def)` / `weltDef()` in `kern.js`. `js/park/index.js` ruft `setWelt(WELT)`, Ibiza ruft es nie, ohne Angabe gilt das heutige Verhalten.

**An `save.ibiza` hängt:**
- Uhr und Urlaubstag (`t`, `tag`, `vor`, `echt`), Merker (darin `zimmer`), Tasche, Bändchen (`band`).
- Körper und Kleidung je Rüther (`leib`), Größen, Zustände, Ruf, Gedächtnis (`merk`), Tagebuch (`buch`).
- Sammlungen (`alben`, `lohn`), Zähler, Plätze, Missionen, Paketfächer, `ort`, Fahrzeuge (`in`, `fzg`), `eigen`, `akte`, `kennt`, `gesehen`.
- Leser außerhalb der Welt: `js/jahr/kern.js:512`, `js/jahr/m08-ibiza/welt.js:10`, `:28-37`, und `js/app.js:1367`, `:1369`, `:1611`, `:1864`, `:1961`, `:1967`.

**Begründung, geprüft.**
- `cleanStand` filtert gegen die Registry (`kern.js:233`, `:236`, `:246`, `:254`, `:257-259`). Ein Stand gehört deshalb zu genau einer Füllung.
- `js/progress.js:520` reicht `park` unverändert durch. Die Entwürfe nannten drei verschiedene Zeilen, `:520` stimmt.

**Testhilfen.** `test/ibiza-welt/hilfe.mjs` ist an Ibiza gebunden (Import `:6`, Karten `:17-18`, Datum `:35`, Kennung `:54`, Pfade `:151`). Der allgemeine Teil zieht als Fabrik nach `test/welt-hilfe.mjs` und importiert nur `kern.js`, `uhr.js`, `figuren.js`, `welt.js`. `hilfe.mjs` behält alle Exportnamen, `test/park/hilfe.mjs` bindet den Park (Start `park`, 3.2.2027).

**Aufwand.** Kern etwa 5 Zeilen, Testhilfe etwa 40 geänderte Zeilen. **Risiko.** Mittel: 180 Testdateien importieren `hilfe.mjs`.

## 2. Pakete

**Entscheidung.**
- `js/park/index.js` hängt mit `installPaket` ein. `installiere` steht in `js/ibiza/index.js:48-57` und zöge alle Ibiza-Pakete mit (`:66-74`).
- `STADTPAKETE`, `Wege.hier` und `K.fern` bleiben unberührt, der Park hat eine Seite.
- Kein Park-Paket trägt einen der 32 Ibiza-Paketnamen; ein Test liest dazu die Ordner unter `js/ibiza/`. Geprüft: Der Rahmen verdrahtet Paketnamen und Kennungen fest (`js/ibiza/wege.js:82-84`: ein Park-Paket `hafen` gälte als Stadtpaket; `uhr.js:119-126`; `js/ibiza/zustand.js:200-204`).
- Das Park-Paket `ankunft` aus `docs/park/ANNAHMEN.md` heißt deshalb `einzug`. Es setzt die Rahmenmerker `ankunft-da` und `ankunft-schritt` (`welt.js:1688`, `:765`).

**Grundpaket `js/park/basis.js` (Kennung `basis`, Ausnahme `kern.js:99`).**
- Gilt mit: `satt`, `pegel`, `erholung`, `laune`, `nass`, `kater` samt Zuständen und `dosenbier`. Geprüft: Der Rahmen nennt sie beim Namen (`kern.js`, `wege.js:89`, `js/ibiza/kleider.js`, `hilfe.mjs:302`).
- Gilt nicht: `sonne`, `fahndung` und ihre Zustände, `erstes` mit Zimmer 3102, Handtuch, Zimmerkarte (`js/ibiza/basis.js:7`), Lichtregeln der Resort-Räume (`:9`), Sonnen- und Flutregeln (`:50-54`).
- Park: `erstes: { gib: { generalschluessel: 1 }, flag: { zimmer: 'park-hafenhotel.suite' }, band: 'gold' }`. Die Bändchen-Mechanik bleibt (`kern.js:13`, `:243`). `ZUHAUSE` greift nicht, weil der Ort fehlt (`welt.js:93`).

**Abdichtungen (alle geprüft).**

| Leck | Fundstelle | Regelung |
|---|---|---|
| „Poolzeit“, „Siesta“ im HUD | `uhr.js:19-25`, `welt.js:1599` | `WELT.phasen` in `phaseWort` (`wege.js:86-87`); Kennungen bleiben |
| Mahlzeiten im La Sal, Ort des Themenabends | `wege.js:66-67` | `WELT.mahlzeiten` (Park: leer) |
| Ibizas Unwetterplan, Ansage „Gabrielle“ | `uhr.js:60-69`, `js/quest/view.js:345`, `:350` | `WELT.wetter(real)`; jede Park-Karte trägt `wetter` (geht vor, `js/quest/flut.js:304`) |
| Lampen nur aus Ibizas Verzeichnis | `js/ibiza/licht.js:7`, `:66` | Orte als Parameter, `welt.js:1609` reicht `env.orte` |
| Kanal leuchtet als Becken, feste Sonnenzeiten | `licht.js:64`, `:17` | `WELT.licht = { becken: false, tag }` |
| Feste Wörter | `js/ibiza/ui.js:54`, `:57`, `:75`, `:83`, `welt.js:1218`, `view.js:792`, `app.js:1839`, `:1861`, `:1868`, `:1932` | `WELT.worte`, Vorgabe ist der heutige Text |
| Ibiza-Paketfach entsteht im Park-Stand | `js/ibiza/strand/haut.js:24` | Aufrufe in `welt.js` nur mit `REG.pakete.has('strand')` |
| Ibiza-Bildschichten | `js/ibiza/bild/index.js:26-31` | `park/index.js` leert `SCHICHTEN` und hängt eigene ein. Der node-Lauf zeigte: Nur `chaos` läuft ohne `karten` |
| Statisten des Resorts | `view.js:2807-2812`, `js/quest/ibiza-leute.js:167` | Bildordner `art/park/karte-<id>` (kein `in-`) |
| Heimweg 00:30 zu Resort-Orten | `js/ibiza/figuren.js:27`, `:283` | keine Änderung: Die Figur wird `weg`; Nachtschicht mit `nachts: true` |
| `emit('welt')` erreicht alle begonnenen Monate | `js/jahr/kern.js:516`, `app.js:1884`, `m08-ibiza/welt.js:87` | Nutzlast bekommt `welt` |

**Aufwand.** Etwa 40 Zeilen in sechs Rahmendateien, Grundpaket etwa 40 Zeilen. **Risiko.** Gering für Ibiza. `js/ibiza/eigenleben.js` und `zustand.js` ohne ihre Orte belegt erst ein Tageslauf.

## 3. Einstieg und Ausstieg

**Entscheidung Monat.**
- Eigene Zeile `installMonth({ id: 'm02-park', name: 'Imaginelane', from: '2027-02-01', to: '2027-02-28', b: park })` zwischen Schleife (`js/jahr/index.js:46`) und Kurs (`:49`). Nicht in `MONATE`, nicht `intern`.
- Modul `js/jahr/park.js`. Es importiert nichts aus `js/park/` oder `js/ibiza/`, weil `tools/online-sync.mjs:11-12` Jahr und Ibiza im selben Prozess lädt.
- Geprüft: Ein Eintrag in `MONATE` kippt `test/jahr/rahmen.test.mjs:27`, `:29`, `:31`, `test/jahr/naehte.test.mjs:57`, `:71` und `test/jahr/m12-lichterkrieg-b-geruest.test.mjs:168`. Die eigene Zeile kippt davon nur `rahmen.test.mjs:28`.
- `intern` scheidet aus: `schau()` geht über `monate()` (`jahr/kern.js:35`, `:535`).
- Charter-Ziel `{ id: 'm02-imaginelane', welt: 'park' }`. `jahr/kern.js:629` reicht `welt: z.welt` durch, `weltZiel` (`:637`) bleibt. Daneben `park: () => S().park ?? null` (`:512`).

**Entscheidung `js/app.js`.**
- Eine Variable `weltArt` (`'ibiza'` oder `'park'`). Gesetzt wird sie in `weltFlug(z)` aus `z.welt`, in den Debug-Knöpfen und in `ibizaBereit` aus `weltZiel()`. Sonst lüde im Februar der Lobby-Gast Ibiza (`app.js:1613`).
- `ibizaWeltLaden` lädt je nach `weltArt` `import('./park/index.js')` oder `import('./ibiza/index.js')`, dazu `welt.js` und `ui.js`. Der node-Lauf zeigte: `ui.js` braucht das DOM, `park/index.js` reicht es deshalb nicht weiter.
- Park: kein `import('./quest/ibiza.js')`, `ibiza = { outside: KARTEN.park, inside: KARTEN }`, `karten` ohne `out`.
- Stand `save[W.stand]` an allen sieben Stellen aus Punkt 1.
- Ist die andere Füllung schon geladen, kommt die Meldung „Seite neu laden“.

**Türziel.** Neu `'<karte>:<x>,<y>'`; heute gibt es nur `out:x,y` (`figuren.js:97-100`, `app.js:1805-1807`, `:1818`). Geprüft: `innen.servicegaenge.tueren` der JSON hat 27 Zugänge mit 27 verschiedenen Zielen `out:x,y`. Zwei Karten paaren heute nur über das erste Zeichen (`figuren.js:104-106`, `app.js:1819`).

**Debug.** Knopf `#dbg-stealth` mit dem Text „Project Stealth“ und neutraler Ladetafel (`docs/park/ANNAHMEN.md:12`). Die Entwürfe nannten „Park erkunden“, das widerspricht der Vorgabe.

**Abreisen.** Unverändert: `view.js:792` → `app.js:1357` → `:1890-1898`.

**Form der Änderung, an den Tests geprüft.**
- Keine neuen `>>>`-Blöcke: `test/ibiza-welt/rahmen.test.mjs:61`, `:84` und `test/jahr/naehte.test.mjs:612` zählen sie. Der Vorschlag `>>> jahr:m02-park` kippte `naehte.test.mjs:612`.
- Genau drei `import('./ibiza/` und zweimal `ibizaWeltLaden()` (`rahmen.test.mjs:33-37`).
- Zweimal `ibizaBereit()`, viermal `await karteDa(`, wörtlich `if (z.welt) return weltFlug(z);` (`test/jahr/m08-ibiza-einstieg.test.mjs:96-102`).
- `tafelOrt` bleibt eine Zeile ohne Abhängigkeit, drei `outsideAt(` in `ibizaPortal` (`test/ibiza-welt/ansicht.test.mjs:39-52`).

**Aufwand.** `app.js` etwa 45 Zeilen, Jahr etwa 70. **Risiko.** Mittel. `app.js` kennt `'out'` als Hauptkarte (`:1815`, `:1921`, `:1924`, `:1934`).

## 4. Karten

**Entscheidung.**
- Karten `park`, `park-gaenge`, `park-<ziel>` im Format der Zusatzkarten, in eigenen Verzeichnissen `js/park/karten/` und `js/park/orte/`.
- Missionskennung bleibt `ibiza-<karte>` (`welt.js:36`, `hilfe.mjs:54`, `view.js:2780-2781`). Der Vorschlag `pw-` verlangte Eingriffe an allen drei Stellen.
- `welt.name: 'Imaginelane'` ist Pflicht, sonst setzt `tools/ibiza/zusatz.py:83` „Playa Rüther“.
- `zusatz.py` bekommt Zielpfade und Bildordner als Parameter (`:118`, `:120`, `:144`, `:178`), die Vorgabe bleibt (`test/ibiza-welt/zusatzkarten.test.mjs:284`).

**560 × 560 trägt (Messwerte der Entwürfe).**
- 157.381 begehbare Felder, eine Fläche. `gitter` 6 bis 15 ms.
- A* von Tür zu Tür: Median 0,8 bis 2,4 ms, höchstens 16 ms, ohne erreichbares Ziel 58 ms.
- `createQuest` 12,5 ms und 12 MB (`js/quest/engine.js:508`, `:514`).
- Der Prüfer erlaubt 1000 × 1000 (`zusatzkarten.test.mjs:35`). 35 Bildstücke je Zeile bei Grenze 100 (`zusatz.py:143`). `karteDa` lädt 9 Stücke (`app.js:1849-1851`). Plan 640 × 640 (`ui.js:113`).

**Grenzen.**
- Lichtkarte mit 4 Punkten je Feld (`licht.js:10`, `:99`) ergibt 2240 × 2240. Ab 500 Feldern Kante werden es 2 Punkte, die Stadt (435) bleibt unverändert.
- Der Tipp aufs Gebäude reicht 45 Felder (`js/quest/ibiza-doors.js:96`, `view.js:481`). Die Reichweite wird mit 2,5 / `massstab` skaliert.
- Zoom, geprüft (`view.js:364-371`): Der letzte Schritt zeigt die ganze Breite. Entwurf „klein“ irrte hier. Park-Schichten zeichnen unter einem Mindestzoom keine Einzelfiguren.
- Bilder: rund 120 MB in 2.500 bis 3.000 Dateien, nicht im Service Worker.
- Fahrzeuge gehen durch keine Tür (`welt.js:733`): Das Kart bleibt in `park-gaenge`.

**Legende, geprüft.**
- Die Engine fragt die Legende vor jeder Kachelbedeutung (`engine.js:527-529`). `zusatz.py:80` verbietet zehn Zeichen und das Leerzeichen. `figuren.js:71` nimmt das erste Vorkommen, also ein Zeichen je Tür.
- Von 94 druckbaren ASCII-Zeichen bleiben ohne die zehn und ohne `T` 83, ohne Anführungszeichen, Backslash und Backtick 79. Die 61 Türen passen. Die 45 und 58 der Entwürfe schlossen Zeichen aus, die als Legendenzeichen gehen.
- `tools/park/bau.py` ersetzt `D`, `d`, `L` und legt `P` als 2 × 2 an.

**Aufwand.** Werkzeug etwa 12 Zeilen, Backstraße eigenes Paket. **Risiko.** Mittel bei Bildmenge und gröbster Bildstufe auf Firefox Android.

## 5. Fahrgeschäfte

**Vorhanden.**
- Fahrzeuge auf Land, Wasser, Luft (`welt.js:703-748`).
- Bummelzug: Die Gruppe wird je Bild auf einen Linienzug gesetzt (`welt.js:922-927`).
- Bildschichten mit `takt`, `figuren`, `kronen`, `blick` (`welt.js:1248`, `:1522`, `:1548`, `:477`).
- Schlangen mit `anstehen`, Ereignisse mit `loese` und `loeseAus` (`kern.js:465-466`), `versetze` (`welt.js:423`).

**Entscheidung.** Der Baustein liegt im Park, nicht im Rahmen.
- `js/park/bahn.js` rechnet ohne DOM, `js/park/bild/bahn.js` zeichnet, das Paket `bahnen` hält die Daten.
- Mitfahren ist eine Aktivität `dauer`. Die Schicht setzt die Gruppe je Bild und führt die Kamera. Geprüft: Genau das tut `js/ibiza/bild/sport.js:77` und `:184`.
- Ein Rahmenhaken: `aktivitaet.stand(k)` ersetzt den festen Text in `welt.js:1095`. Tempo, Höhe und g stehen damit im Blatt `akt` (`ui.js:170`).
- Normalbetrieb ist eine Tabelle s(t) aus der Weltzeit, für beide Spieler gleich. Eine Störung ist ein Ereignis, ihr Stand liegt in `s.pakete.bahnen`.
- Verworfen: Fahrzeug `auf: 'bahn'` mit `REG.bahnen` (Eingriffe in `kern.js`, `welt.js:703-748`, `hilfe.mjs:266`) und `welt.fuehre`.

**Geprüft an der JSON.**
- Alle sieben Linien sind geschlossen: Das Schlussstück ist so lang wie ein Schritt (`bahn-dive` 2,8 m bei 2,9 m Mittel).
- Die räumliche Länge trifft die Angabe (718 + 2,8 m gegen 722 m). Die 633 m aus „trennung“ sind flach gemessen.
- Die Punkte liegen fast ganz über `#` und `T`. `bahn-flug` und `bahn-eis` liegen 250 von 250 unter `#` und gehören auf `park-polarhalle` mit `versatz`.

**Offen aus den Entwürfen.** Die Rohlinien überschreiten die g-Grenzen (Messung „bahnen“). `tools/park/bahnen.py` glättet, die Laufzeit prüft nur.

**Aufwand.** Rechnung etwa 300 Zeilen, Schicht etwa 120, Rahmen 1 Zeile. **Risiko.** Mittel: `haltePose` hält die Gruppe am Platz (`welt.js:369`), und Einheiten auf festen Feldern sind unbelegt. Rückfall ist `st.walk` wie in `welt.js:733`.

## 6. Menschenmenge

**Kosten.**
- 2.629 Figuren: `baue` 167 bis 318 ms, `sichtbar` unter 0,1 ms je Bild.
- Teuer ist die Wegsuche. Geprüft: `sichtbar` sucht den Weg vor der Ausschnittprüfung (`figuren.js:583`), drei Suchen je Bild (`welt.js:1508`), der Speicher fasst 800 Wege (`figuren.js:147`).
- Gemessen: 1.000 Dauerläufer tragen, 3.000 laufen über.
- Ausweichen gibt es bis 160 Figuren im Bild (`figuren.js:587`). Bummeln gibt es nur auf `out` (`figuren.js:349-351`).

**Entscheidung.** Drei Lagen im Park, kein Rahmeneingriff.
1. Rechnung `js/park/strom.js`: Graph aus `tools/park/daten.json` (`wege`, `plaetze`, Tore), Knoten an Kreuzungen, Fortschreibung in `on.minute`, Stand in `s.pakete.besucher`.
2. Schicht `js/park/bild/menge.js`: höchstens 160 gezeichnete Gäste je Bild aus der Dichte, ohne Wegsuche, nicht antippbar. Unter dem Mindestzoom zeichnet sie die Dichte je Kante.
3. Figuren: 395 Personal je Station und Schicht als Gruppe mit `n` und `weg: true` außerhalb der Schicht. Dazu wenige hundert benannte Gäste. Die Besetzung zählt `F.zaehle` (`figuren.js:612`).

Verworfen: Vorfilter in `sichtbar` und Netzwege, bis eine Messung den Überlauf zeigt.

**Aufwand.** Rechnung etwa 200 Zeilen, Schicht etwa 100. **Risiko.** Mittel: Dichte und gezählte Figuren sind zwei Systeme.

## 7. Oberfläche des Eigentümers

**Trägt.**
- Leitstand: Gespräch mit Optionszeilen aus Text, Kleintext und Sperrgrund (`ui.js:45-46`), gemalte Fläche 128 × 176 (`ui.js:15`), Punkt mit `schirm` (`docs/ibiza-welt.md:949`).
- Fernstopp und Ereignisse: `loese` und `loeseAus`.
- Röntgenblick: Schicht `kronen`, geschaltet über `knoepfe` (`kern.js:149-150`, `welt.js:1700-1701`).
- Kamerafahrt: `blick()` einer Schicht (`view.js:1566-1567`), im aktuellen Zoom, denn `zoom` ist nur lesbar (`view.js:2739`).
- Park-App: Gespräch, Karten, Plan, „Hinlaufen“.

**Fehlt und wird gebaut.** Plan-Ebenen.
- Haken `paket.planEbenen(karte, k) → [{ id, name, farbe, linien, punkte }]`, eingesammelt wie `paket.auswege` (`wege.js:103`).
- `plan()` reicht `ebenen` durch (`welt.js:1022-1028`), `malePlan` zeichnet sie mit Schalterzeile (`ui.js:110-128`).
- Die Weltebene bekommt `wort(schlüssel)` für `view.js:792`.

Verworfen: Blattart `tafel`. `RENDER` ist fest (`ui.js:45-95`), sie bräuchte Eingriffe in `kern.js`, `welt.js`, `ui.js` und `hilfe.mjs`.

**Aufwand.** Etwa 30 Zeilen. **Risiko.** Die lange Liste am Handy ist ungeprüft (`docs/park/STAND.md:684`).

## 8. Dateien und Zuständigkeiten

| Was | Ort |
|---|---|
| Rahmen für beide Welten | `js/ibiza/*.js`, `css/ibiza/kern.css` |
| Füllung, Grundpaket, Rechnung, Schichten | `js/park/index.js`, `basis.js`, `bahn.js`, `strom.js`, `bild/` |
| Pakete | `js/park/<paket>/index.js`, `css/park/<paket>.css` (Klassen `.pw-<paket>-…`), `docs/park/<paket>.md` |
| Karten, Orte | `js/park/karten/`, `js/park/orte/` (beide `index.js` mit `merge=union` in `.gitattributes`) |
| Bilder | Karten `art/park/karte-<id>/*.webp`, Pakete `art/park/<paket>/*.png` |
| Tests | `test/park/*.test.mjs`, `test/park/hilfe.mjs`; Testbefehl bekommt `"test/park/*.test.mjs"` angehängt (`README.md:277`, `test/jahr/rahmen.test.mjs:66` prüft nur den Anfang) |
| Service Worker | `tools/make_sw.py:13` bekommt `js/park/**/*.js`, `css/park/*.css`, `art/park/**/*.png` |
| Online-Abgleich | `tools/online-sync.mjs:12` bleibt (`rahmen.test.mjs:26`) |
| Werkzeuge, Monat | `tools/park/`, `js/jahr/park.js` |

Park-Pakete fassen keine gemeinsame Datei an. Rahmenänderungen stehen ohne Blockmarke. `test/ibiza-welt/rahmen.test.mjs:80` zählt `js/park` und `test/park` nicht.

**Aufwand.** Klein. **Risiko.** Gering.

## 9. Risiken und Prüfstrategie

**Die Weltsuite sieht den Park nicht**, weil er in eigenen Verzeichnissen steht. Tests, die sonst kippten: `rahmen.test.mjs:16` (feste Paketliste), `zusatzkarten.test.mjs:76` (jede Zusatzkarte), `ansicht.test.mjs:47` (jede Karte heißt „Playa Rüther“ oder „Ibiza-Stadt“), `figuren.test.mjs:16-25`, `bot.mjs:11`. Elf Dateien gehen über alle Orte; ich habe elf gezählt, „trennung“ nannte 19.

**Kippt durch die Rahmenarbeit.**

| Test | Auslöser |
|---|---|
| alle 180 Dateien der Weltsuite | Umbau von `hilfe.mjs` |
| `test/ibiza-welt/rahmen.test.mjs:33-37`, `:61-84` | Form von `app.js`, neue Blockmarken |
| `test/ibiza-welt/ansicht.test.mjs:39-52` | `ibizaPortal`, `tafelOrt` |
| `test/jahr/m08-ibiza-einstieg.test.mjs:96-102` | Zählungen in `app.js` |
| `test/jahr/rahmen.test.mjs:28` | `monate()` hat einen Eintrag mehr |
| `test/jahr/nachfrist-ui.test.mjs:38`, `m02-alaaf-b-kampf.test.mjs:159-162`, `m02-alaaf-b-zeit.test.mjs:45` | zweiter Monat und zweites Charter-Ziel im Februar |
| `zusatzkarten.test.mjs:284` | Vorgaben von `zusatz.py` |
| Leistungstests (`figuren.test.mjs:209-226`) | Fremdlast; einzeln alt gegen neu messen |

**Prüfung des Parks.**
- `test/park/rahmen.test.mjs`: Das Laden der zweiten Füllung wirft. Nach einem Tageslauf enthält `save.park.pakete` nur Park-Pakete. Kein Paketname gleicht einem Ibiza-Namen. `js/jahr/park.js` und `js/park/**` importieren weder `js/ibiza/index.js` noch einen Ibiza-Paketordner. `save.park` übersteht `migrate`.
- `test/park/karten.test.mjs`: Die Prüfungen aus `zusatzkarten.test.mjs:28-73` gegen die Park-Verzeichnisse, dazu die Abnahmepunkte 1, 2, 3, 9, 18, 20.
- `bahn.test.mjs` deckt die Punkte 5 bis 8, `strom.test.mjs` die Punkte 4 und 19.
- Vor und nach jeder Rahmenänderung läuft derselbe volle Lauf.

## Arbeitspakete des Rahmens

| Kennung | Inhalt | Dateien | hängt ab von | Prüfung |
|---|---|---|---|---|
| R1 | `setWelt`/`weltDef`, Lesestellen aus Punkt 2, Türziel, Plan-Ebenen, `stand`, `wort()` | `js/ibiza/{kern,uhr,wege,licht,welt,ui,figuren}.js`, `css/ibiza/kern.css`, `docs/ibiza-welt.md`, `test/park/haken.test.mjs` | – | Weltsuite alt gegen neu |
| R2 | `zusatz.py`-Parameter; `bau.py`: `park`, `park-gaenge` (erst ohne Bilder, dann gebacken), Orte, Türzeichen, `wetter` | `tools/ibiza/zusatz.py`, `tools/park/bau.py`, `js/park/karten/**`, `js/park/orte/**`, `art/park/karte-*/`, `.gitattributes`, `test/park/karten.test.mjs` | – | Selbsttest `:284`, Kartentest |
| R3 | Testhilfe als Fabrik | `test/welt-hilfe.mjs`, `test/ibiza-welt/hilfe.mjs` | – | Weltsuite |
| R4 | Füllung, Grundpaket, `WELT`, Park-Testhilfe, Arbeitsanweisung | `js/park/index.js`, `js/park/basis.js`, `test/park/hilfe.mjs`, `test/park/rahmen.test.mjs`, `docs/park/welt.md` | R1, R3, Verzeichnisköpfe aus R2 | Rahmentest Park |
| R5 | Einstieg, Monat, Debug, Service Worker, Testbefehl | `js/app.js`, `index.html`, `js/jahr/{kern,index,park}.js`, `js/jahr/m08-ibiza/welt.js`, `js/quest/view.js`, `tools/make_sw.py`, `sw.js`, `README.md`, `docs/jahr-2027.md`, die vier Jahrestests aus Punkt 9, `test/park/einstieg.test.mjs` | Exportform von `js/park/index.js` (unten); Abschluss nach R2, R4 | Jahrestests, Zählungen aus Punkt 3 |
| R6 | Bahn-Rechnung, geglättete Strecken | `js/park/bahn.js`, `js/park/bahn/strecken.gen.js`, `tools/park/bahnen.py`, `test/park/bahn.test.mjs` | – | Abnahme 5 bis 8 |
| R7 | Strom-Rechnung, Wegenetz | `js/park/strom.js`, `js/park/netz.gen.js`, `tools/park/netz.py`, `test/park/strom.test.mjs` | – | Abnahme 4, 19 |
| R8 | Bahn im Bild, Paket `bahnen` | `js/park/bild/bahn.js`, `js/park/bahnen/**`, `css/park/bahnen.css`, `test/park/bahnen-*.test.mjs` | R1, R2, R4, R6 | Mitfahrt in der Testwelt |
| R9 | Menge im Bild, Paket `besucher` | `js/park/bild/menge.js`, `js/park/besucher/**`, `test/park/besucher-*.test.mjs` | R2, R4, R7 | Zeittest mit 400 und 1.000 Figuren |

- Sofort gleichzeitig: R1, R2, R3, R5, R6, R7. Danach R4, danach R8, R9 und die Inhalts-Pakete.
- `js/park/index.js` gehört R4. Jedes Paket hängt sich dort mit einer eigenen Zeile ein, nach dem Muster `js/ibiza/index.js:59-74`.
- Exportform von `js/park/index.js`: `WELT`, `PAKETE`, `ORTE`, `ZUSATZKARTEN` (die Park-Karten), `FREI` (leer) und alles aus `../ibiza/kern.js`.

## Feste Kennungen

- **Welt.** `park`, Stand `save.park`, Monat `m02-park`, Charter-Ziel `m02-imaginelane`, Erfolge `m02-park-…`, Debug `#dbg-stealth`.
- **Maße.** 1 Feld = 1,28 m. `bahnen`, `infrastruktur` und `unterkuenfte` der JSON stehen in Metern, `tueren[].feld` und `rechteck` in Feldern. Eine Urlaubsminute dauert 5 s (`kern.js:11`), Fahrten laufen in echten Sekunden.
- **Karten.** `park`, `park-gaenge`, `park-<ziel>` mit `<ziel>` = `fuehrt_nach` der 61 Türen (`giesshalle`, `turbinenhalle`, `schmugglergrotte`, `pyramide`, `polarhalle`, `hafenhotel`, `polarhotel`, `zentrale`, `kantine`, `werkstatt`, `sanitaet`, `lager`, `energie`, `kassen`, `medizin-1` …). Mission `ibiza-<karte>`, Bilder `art/park/karte-<karte>/`.
- **Orte.**
  - Außen `park.<schlüssel>` für die 89 Schlüssel von `aussen.orte`.
  - Unten `park-gaenge.<raum>`: `sicherheitszentrale`, `buero`, `serverraum`, `bereitschaft-1` bis `-3`, `zentrallager`, `teillager-maschinen`, `-hafen`, `-dschungel`, `-polar`, `kaeltezentrale`, `wasser`, `umkleiden`, `kart-depot`, `bahnwerkstatt`, `ruhe-maschinen`, `-hafen`, `-dschungel`, `-polar`.
  - Innen `park-<ziel>.<bereich>`.
- **Arten.** `zone`, `attraktion`, `hotel`, `betrieb`, `eingang`, `service`, `shop`, `gastro`, `kulisse`, `wc`, `wasser`, `platz`, `parken`, dazu `zimmer`, `gang`, `technik`.
- **Stellen.** Vorhanden: `tuer`, `gecko`, `theke`, `sitz`, `tisch`, `treff`, `schlange`, `bildschirm`, `personal`. Neu: `einstieg`, `ausstieg`, `treppe`, `lift`, `kart`, `tor`, `notausgang`, `sammel`, `defi`, `tourniquet`.
- **Türziele.** `'<karte>'`, `'back'`, `'<karte>:<x>,<y>'`. Die Legendenzeichen vergibt `bau.py`.
- **Pakete.** `basis`, `einzug` (einziges mit `anreise`), `eigentuemer`, `bahnen`, `sicherheit`, `besucher`, `belegschaft`, `gaenge`, `maschinen`, `hafenstadt`, `dschungel`, `polar`, `betriebshof`, `kueche`, `shops`, `hotels`, `leitstand`, `parkapp`, `jahreszeit`, `phase2`, `lounge`. Gesperrt sind die 32 Ibiza-Namen. Jede Kennung beginnt mit `<paket>-`.
- **Bahnen.**
  - Mit Strecke `bahn-…` aus der JSON: `bahnen-dive`, `-mlc`, `-inka`, `-familie`, `-schweber`, `-flug`, `-eis`.
  - Ohne Strecke in der JSON: `bahnen-turm`, `-rafting`, `-grotte`, `-rundfahrt`, `-grabkammern`, `-wildwasser`, `-nordlicht`.
  - Die Schlange heißt wie die Bahn, die Aktivitäten `<bahn>-anstehen` und `<bahn>-fahrt`.
- **Ereignisse.** `sicherheit-kind`, `-stillstand`, `-notfall`, `-gewitter`, `-stromausfall`, `-rohrbruch`, `-kaelte`, `-gedraenge`, `-raeumung`; je Bahn `bahnen-stopp-<bahn>`.
- **Merker.** `zimmer` (`'@zimmer'`), `ziel-ort`, `ankunft-schritt`; einmal `ankunft-da`; `eigentuemer-alarm` (`gruen`, `gelb`, `rot`), `eigentuemer-jahreszeit`, `eigentuemer-phase2`, `eigentuemer-roentgen`.
- **Grundpaket.** Größen `satt`, `pegel`, `erholung`, `laune`, `nass`, `kater`. Zustände `hungrig`, `pappsatt`, `angeheitert`, `betrunken`, `voll`, `erholt`, `urlaubsreif`, `gutdrauf`, `mies`, `nass`, `verkatert`. Dinge `generalschluessel`, `dosenbier`. Band `gold`.
- **Bedingungen.** Phasenkennungen wie `uhr.js:19-25`. Wetter `schoen`, `klar`, `regen`, `nass`, `gewitter`; `flut` und `nachflut` kommen im Park nicht vor.
- **Dateien.** CSS `.pw-<paket>-…`, Bild `bild: 'park/<paket>/<name>'`, Tests `test/park/<paket>-*.test.mjs` mit `<paket>-stub.test.mjs`.

## Schnittstelle Bahn

```js
// js/park/bahnen/index.js
bahnen: {
  'bahnen-dive': {
    name: 'Der Sturz der Maschine', art: 'schiene',        // 'schiene' | 'boot' | 'gondel' | 'turm'
    karte: 'park', versatz: [0, 0],                          // Hallenbahn: karte 'park-polarhalle', versatz = Hallenecke in Metern
    strecke: STRECKEN['bahn-dive'],                          // [[x, y, h], …] Meter, geschlossen, geglättet (strecken.gen.js)
    abschnitte: [                                            // Meter entlang der Strecke; Lücken = freie Fahrt nach Energiebilanz
      { von: 0, bis: 11, art: 'station', halt: 40 },         // Sekunden Aufenthalt, Blockgrenze
      { von: 11, bis: 154, art: 'lift', v: 3.2 },            // m/s, Blockgrenze
      { von: 560, bis: 600, art: 'bremse', v: 8, block: true },
      // { art: 'launch', a: 9, v: 26 } · { art: 'kanal', v: 1.4 } · { art: 'heber', hoch: 12, sek: 20 }
    ],
    zug: { wagen: 3, plaetze: 18, wagenlaenge: 2.6, form: 'lore', farbe: '#B03B2B' },
    zuege: 2, takt: 62,                                      // echte Sekunden zwischen Abfahrten
    physik: { reibung: 0.012, luft: 0.0006 }, grenzen: { hoch: 4.5, runter: -1.2, seite: 1.2 },
    sicht: [[0, 150, 'innen'], [150, 722, 'oben']],          // 'innen' unsichtbar · 'unten' Ebene figuren · 'oben' Ebene kronen
    station: { ort: 'park.giesshalle', ein: 'einstieg', aus: 'ausstieg' },
    durchsatz: 810, mindest: 140,                            // Gäste je Urlaubsstunde (für strom.js) · cm
    wenn: { nicht: { ereignis: 'bahnen-stopp-dive' } }, sperre: 'Die Bahn steht.',
    evakuierung: { min: 8, stege: [{ s: 300, at: [182, 300] }] },
    ein: { zaehle: 'bahnen-dive' }, aus: { laune: 8 },
    szenen: [{ s: 130, effekt: { art: 'steigt', was: 'rauch' } }],
  },
}
// js/park/bahn.js (ohne DOM)
// baue(B)        → P = { laenge, runde (s), profil: je 0,5 m { t, v, h, gz, gy }, bloecke }
// pruefe(P)      → { geschlossen, vmax, g: { hoch, runter, seite }, ok }
// lage(P, ms, stoerung?) → je Zug { s, x, y, h, v, gz, gy, block, sicht }   // ms = Weltzeit, für beide Spieler gleich
// blocklauf(P, sek)      → { ok, engster }
// teile(id, B)   → { schlangen, aktivitaeten, punkte, ereignisse }          // spreizt das Paket in seine Daten
// Aktivität '<bahn>-fahrt': form 'dauer', sek = Rundenzeit, stand: k => '86 km/h · 31 m · 3,2 g'
```

## Offen

- Ob die Engine Einheiten auf festen Feldern in Ruhe lässt, und die Reihenfolge von `haltePose` und Schicht-`takt`. Das klärt R8 an einer Probekarte.
- Die Zeichenreihenfolge von Zug und Gesichtern über Dächern (`view.js:1646`).
- Lichtkarte, Bildrate und gröbste Bildstufe auf Firefox Android (`js/quest/boden.js:2-3`).
- `J.look().ids` mit zwei laufenden Monaten (`m02-alaaf-b-zeit.test.mjs:45`) und zwei Banner im Februar.
- Der Umzug der Kur in den Mai (`ANNAHMEN.md:43`) ändert die Februar-Tests ohnehin. Er ist kein Teil des Rahmens.
- Schnee: Die Wettermaske kennt vier Lagen (`figuren.js:227`).
- Online-Arten des Parks: `kern.js:155` verlangt `ibiza-`, und `online-sync.mjs` lädt Ibiza. Das wird erst mit dem ersten Bedarf entschieden.
- Der Urlaubstag hat die Lücke 05:00 bis 05:30 (`kern.js:9`). „5:00 Anlieferung“ und der 24-Stunden-Lauf treffen sie.
- Die Felder `.` ergeben 31.369 m², Abnahmepunkt 3 nennt 24.600 m² (`STAND.md:664`).
- Die Raumpläne der 61 Gebäude fehlen in der JSON. Die 27 Zugänge der Gänge führen bis dahin ans Eingangsfeld des Gebäudes.
- Der Wegspeicher von 800 (`figuren.js:147`) und ein Vorfilter in `sichtbar` kommen erst nach einer Messung mit dem Schichtplan.
- Der Zoom der Kamerafahrt (`view.js:2739`).
