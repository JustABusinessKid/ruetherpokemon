# Sommerfest auf der Schanze (m06-sommerfest), Agent B: Welt

## Annahmen über den Partner

Kennungen von Agent A, die nicht in der Tabelle „Feste Kennungen“ stehen, nach dem dortigen Muster gebildet:

| Kennung | Wofür B sie braucht | Wo |
|---|---|---|
| `m06-finale` | Mission „Das Sommerfest“ (30.6.): Finale-Bonus und Feuerwerk hängen an ihr | `js/jahr/m06-sommerfest/b/system.js`, `FINALE` |
| `m06-gewitter` | Mission „Gewitter“ (26.6.): Erfolg „Sommerfest gerettet“ | `js/jahr/m06-sommerfest/b/system.js`, `GEWITTER` |

Aus der Tabelle genutzt: `m06-woche1` = „Grillkohle“ (1.6.), `m06-woche2` = „Das Planschbecken“ (8.6.), `m06-woche3` = „Die Rubberts kommen“
(15.6.), `m06-woche4` = „Mückenabwehr“ (22.6.). An diesen vier hängen Baupläne und zwei Erfolge. Heißen Finale oder Gewitter bei A anders:
die zwei Konstanten oben ändern. Der Test „Kennungen von Agent A“ (`test/jahr/m06-sommerfest-b-schanze.test.mjs`) reißt nach dem
Zusammenführen, falls eine der sechs Kennungen bei A fehlt; solange A der leere Stub ist, prüft er nichts.

Inventar: `material` (Materialkiste aus einer Belohnung von A, `give: { material: n }`) wird im Sekundentakt in je 3 Stück jedes der sechs
Materialien getauscht. `bauplan` liest B nicht: Die Freischaltung hängt direkt an `done('m06-wocheN')`, wie der Plan es sagt.

Für `scale` des Finales bei A: `c.sys?.stufen` = Ausbau der Schanze jetzt (0–18), `c.sys?.hoch` = höchster Ausbau, `c.fach('m06-bau')` = das
rohe Online-Fach (`null` ohne Online-Welt). Variante für Belohnungen: `sommerfest`.

## Was gebaut ist

| Planpunkt | Datei | Kennung |
|---|---|---|
| Arena „Grillplatz der Rubberts“ (Schanze, bleibt), drei Gegner nacheinander | `js/jahr/m06-sommerfest/welt.js` | Arena `m06-grillplatz`, Bosse `m06-vater`, `m06-mutter`, `m06-stefan` |
| Vater Rubbert: Grillzange; Fischplatte vom Futterkutter (Gift), Nachschlag (Betäubung) | `welt.js` (Werte aus `js/jahr/figuren.js`) | `m06-vater` |
| Mutter Rubbert: Handtuch drauf; Kartoffelsalat (Heilung), Reserviert! (Spezial 5 s gesperrt) | `welt.js` (Werte aus `figuren.js`) | `m06-mutter` |
| Stefan: Steuerbescheid; Bulletproof Coffee, Empfehlung des Hauses | `welt.js` (Steuerbescheid und Kaffee aus `js/data.js`) | `m06-stefan` |
| Wut: alle drei am Tisch, Attacken schneller und gemischt | `welt.js` `amTisch()`, Bild `art/jahr/m06-sommerfest/b/boss-tisch.png` | `rage` an allen drei |
| Level 1–5 „Vorspeise“ bis „Nachtisch beim Küstenbengel“ | `welt.js` | `levels` |
| Erfolg „Den Rubberts den Platz weggenommen“ | `welt.js` | `m06-platz-weggenommen` |
| Arena ohne Hingehen: Event-Screen, Charter-Haunebu, Schild auf der Schanze | `welt.js` | `charter: true`, `lat`/`lon` |
| Schanzen-Ausbau v2: Rechnung | `js/jahr/m06-sommerfest/b/schanze.js` | – |
| Schanzen-Ausbau v2: Spielstand, Ereignisse, Senden | `js/jahr/m06-sommerfest/b/system.js` | `save.jahr['m06-sommerfest'].sys` |
| Schanzen-Ausbau v2: Screen | `js/jahr/m06-sommerfest/b/screen.js`, `css/jahr/m06-sommerfest-b.css` | Einstieg `schanze` |
| Nichts für Sats, Material nur durch Spielen | `schanze.js` `QUELLE`, `system.js` `on` | – |
| Materialquellen ohne Ort und Uhrzeit | `schanze.js` `MATERIAL`, `QUELLE` | `dosen`, `holz`, `ps3`, `birne`, `flicken`, `kohle` |
| Baupläne über Wochen-Missionen | `schanze.js` `STUECKE[].mission`, `system.js` `bauen()` | – |
| Drei Stufen, seltenes Teil ab Stufe 2 | `schanze.js` `kosten()`, `TEILE`, `naechstesTeil()` | `pavillon2` … `dj3` (zwölf) |
| Pflege und Verfall | `schanze.js` `verfall()`, `faellig()`, `system.js` `pflegen()` | – |
| Gemeinsame Schanze beider Spieler über die Online-Welt | `schanze.js` `KIND`, `welt.js` `online.kinds` | Online-Art `m06-bau` |
| Beitrags-Rangliste Bauleiter/Handlanger | `schanze.js` `rang()`, Screen, `welt.js` `board`, `system.js` `sync` | sync-Feld `m06titel` |
| Passive Sats erst ab Stufe 2 | `schanze.js` `PASSIV`, `system.js` `tick` | – |
| Finale skaliert | `schanze.js` `finale()`, `system.js` `fest()`, `on.quest` | – |
| Varianten: Sommer-Rüther, Sonnenbrille und Hawaiihemd, Dex-Zeile | `welt.js` `skins`, CSS, `art/…/b/skin-sommerfest-<rüther>.png` | `sommerfest` |
| Deko: Sonnenschirme an den Markern | CSS, `deko-schirm.png` | – |
| Deko: Eiswagen statt Dosenbier-Stops | `welt.js` `stops`, `icon-eiswagen.png` | – |
| Deko: Wespen um Ramonas M&Ms | CSS, `deko-wespe.png`, `art/fx-mms.png` | – |
| Deko: am 21.6. bleibt die Karte bis 23 Uhr hell | `welt.js` `tage.laengster`, `look`, CSS | Look `sommerabend` / `sommertag` |
| Erfolge „Grillmeister“, „Schönste Schanze“, „Fischplatte entsorgt“, „Viktor, endlich nützlich“, „Sommerfest gerettet“ | `welt.js` `achievements` | `m06-grillmeister`, `m06-schoenste-schanze`, `m06-fischplatte`, `m06-viktor-nuetzlich`, `m06-sommerfest-gerettet` |
| Sommer-Sprüche der fünf Rüther, Banner bei fälliger Pflege | `welt.js` `mix`, `banner` | – |
| Rüther Wrapped | `welt.js` `wrapped` | Karte `m06-schanze` |
| Grafik | `art/jahr/m06-sommerfest/b/zeichnen.py` | 36 PNGs im selben Ordner |

Tests: `test/jahr/m06-sommerfest-b-arena.test.mjs` (10), `-schanze.test.mjs` (16), `-deko.test.mjs` (5), dazu der Stub-Test `-welt.test.mjs`.

### So läuft der Schanzen-Ausbau

- Sammeln: Jeder Stop 1 Dose. Fang von Hildegard = Holz, Micha = PS3-Teile, Viktor = Flicken, Christian = Kohle; 2 Stück, selten 3, episch 4,
  legendär 6. Jeder Arenasieg 4 Glühbirnen, am Grillplatz dazu 4 Kohle. Das Material liegt zuerst im eigenen Lager.
- Seltene Teile: Ein epischer oder legendärer Fang bringt das nächste Teil, das der Schanze fehlt (niedrige Stufe zuerst, eigene Baupläne
  zuerst, nichts doppelt, nichts für Stücke vor ihrem Termin).
- Abliefern und Bauen: „Alles abliefern“ bringt das eigene Lager auf die Schanze. „Bauen“/„Ausbauen“ liefert ab und baut in einer Nachricht.
  Gebaut wird aus dem gemeinsamen Lager; den Knopf hat nur, wer den Bauplan selbst erspielt hat.
- Pflege: Jedes Stück hat einen Zustand. Unter 75 % ist Pflege fällig; dann pflegt der nächste Stop (Planschbecken, Bierwagen, Lichterkette)
  bzw. der nächste Fang (Pavillon, Grill, DJ-Pult) genau ein Stück. Bei 0 % fällt das Stück eine Stufe, die Frist läuft neu.
- Online: Aktionen gehen als signierte Nachricht `m06-bau` raus (`{ m: Material, b: Stück bauen, p: Stück pflegen }`), die Zusammenführung
  rechnet mit derselben Funktion wie das Spiel. Ohne Online-Welt (lokal) liegt dieselbe Schanze im eigenen Spielstand.

## Eigene Entscheidungen

Was die Plan-Datei unter „nicht geklärt“ oder „nicht gefunden“ führt:

1. **Rangliste „Schönste Schanze“** entfällt (Fassung 3 ersetzt Nummer 4 durch die Beitrags-Rangliste). Der Erfolg „Schönste Schanze“ bleibt:
   alle sechs Stücke gleichzeitig auf Stufe 3.
2. **Ortsfreie Quellen:** PS3-Teile aus Fängen von Micha (statt Siegen in der PC-Sale-Arena), Kohle aus Fängen von Christian und Siegen am
   Grillplatz (der Keller ist gestrichen, er ist an einen Ort gebunden), Flicken weiter aus Fängen von Viktor.
3. **21.6.:** Die Karte hat bisher keine Nacht. Gebaut ist eine Abendstimmung für den Juni (Kacheln ab 22 Uhr abgedunkelt), am 21.6. erst
   ab 23 Uhr. Reine Optik, nichts hängt daran, also nicht von der 21-Uhr-Regel berührt.
4. **Spawn-Anteil der Sommer-Rüther:** 25 %, Dex-Zeile „Sommer“.
5. **Materialmengen:** je Stück Haupt-/Zweit-/Drittmaterial 5/3/2 (Stufe 1), 12/8/5 (Stufe 2), 25/15/10 (Stufe 3). Zusammen 510 Stück und
   zwölf seltene Teile.
6. **Stufen-Namen:** Pavillon Gestänge / Mit Plane / Mit Seitenwänden und Lampions; Grill Dreibein / Kugelgrill / Gemauert, mit Schwenkrost;
   Planschbecken Aufgeblasen / Mit PS3-Lüfter als Pumpe / Mit Rutsche; DJ-Pult PS3 auf einem Hocker / PS3 als Plattenspieler / Pult mit Boxen;
   Bierwagen Bierbank mit Kasten / Theke mit Zapfhahn / Ganzer Bierwagen; Lichterkette Eine Kette / Quer über den Platz / Mit Discokugel.
   Eigene Wirkungen je Stufe gibt es nicht, nur passive Sats und die Skalierung des Finales.
7. **Seltene Teile:** Zeltheringe von der Mosel, Aufbauanleitung (nie gelesen), Gusseisen-Rost, Hildegards Würstchenzange, PS3-Lüfter
   (läuft noch), Rutsche vom Sperrmüll, Controller ohne Stick-Drift, PS3 Phat mit Originalverpackung (aus dem Plan), Zapfhahn,
   Kühlaggregat, Verlängerungskabel 50 Meter, Discokugel. Der Fund ist gezielt statt zufällig. Ein eingebautes Teil bleibt nach einem
   Verfall drin (Wiederaufbau kostet nur Material).
8. **Bauplan ↔ Mission:** „Grillkohle“ = Grill und Pavillon, „Das Planschbecken“ = Planschbecken und DJ-Pult, „Die Rubberts kommen“ =
   Bierwagen, „Mückenabwehr“ = Lichterkette. Ein Stück ist erst ab dem Termin seiner Mission zu sehen.
9. **Pflege:** Planschbecken fällt nach 2 Tagen ohne Pflege, alle anderen nach 3 Tagen; fällig ab 75 % Zustand (12 bzw. 18 Stunden). Die
   Pflege läuft von selbst mit dem nächsten Stop oder Fang, die Handlung bringt trotzdem ihr Material.
10. **Passive Sats:** 40 am Tag je Stück auf Stufe 2, 100 auf Stufe 3 (höchstens 600), einmal am Tag, nur im Juni.
11. **Finale:** 1.000 Sats je Stufe der gemeinsamen Schanze (höchstens 18.000), eine Super-Münze je Stück auf Stufe 3, Feuerwerk mit
    8 + 2 je Stufe Raketen (höchstens 40, rund 17 Sekunden). Einmal je Spieler; das Feuerwerk bei jedem Erfolg.
12. **Level-Namen 2–4:** Fischplatte, Hauptgang, Nachschlag.
13. **Stefan am Grillplatz:** Bulletproof Coffee wie im Kieser-Studio (Heilung 45, 6 s schneller), Empfehlung des Hauses 5 Schaden und
    Gift 6 s. HP: Vater 420, Mutter 380, Stefan 460 (kleiner als im Fundament, weil drei hintereinander kommen). Schaden der Rubberts wie
    im Fundament.

Weitere:

14. Eigene Boss-Kennungen `m06-…` statt `vater-rubbert`, `mutter-rubbert`, `stefan`: Nur so bekommt jeder die Wut „Alle bestellen nach“
    (schnelle Attacke alle 1,5 s, Lade-Attacke alle 5,5 s, dazu die Lade-Attacken der beiden anderen) und Stefan genau die drei Attacken des
    Plans, ohne den Kieser-Stefan zu ändern. Figuren, Bilder und Sprüche kommen aus dem Fundament.
15. Die Arena steht 25 m neben dem Schild der Rütherschanze. Keinen Preis für die erste Meisterung (der Plan nennt nur den Erfolg).
16. „Grillmeister“ = Grill auf Stufe 3. „Sommerfest gerettet“ = Mission „Gewitter“.
17. Beitragspunkte: 1 je Material, 10 je seltenes Teil, 3 je Pflege. Bei Gleichstand gibt es keinen Bauleiter.
18. Wespen und M&M-Tüte sitzen an Ramonas Markern auf der Karte.
19. Nach dem 30.6. ruht die Schanze (kein Sammeln, kein Verfall mehr sichtbar, kein Einstieg). Erfolge, Arena, Dex-Zeile und Wrapped-Karte
    bleiben.
20. Online rechnet die Schanze mit echter Zeit (`Date.now()`), weil die Nachrichten echte Zeitstempel tragen; ohne Online-Welt mit der Uhr
    des Spiels (auch der Test-Uhr).
21. Kein Ticker, kein Shop-Eintrag, keine Sperren, kein Geburtstag: Der Juni-Plan nennt nichts davon.

## Notausgang-Blöcke

Keine. Geändert sind nur eigene Dateien.

## Gemeinsame Tests, die mit dieser Hälfte reißen

Alle vier in Dateien, die Monats-Agenten nicht anfassen dürfen:

- `test/jahr/rahmen.test.mjs` „Ordner“: `docs/jahr/auftrag-monat.md` passt nicht auf das Dateimuster. Reißt schon ohne diese Hälfte.
- `test/jahr/kurs.test.mjs` „Allzeithoch“: nimmt den 1.6. und 3.6.2027 als Tage ohne Monatsinhalt und erwartet dort keine Varianten, keinen
  Monats-Spielstand und keine Meldung nach einem Fang von Viktor.
- `test/jahr/probemonat.test.mjs` Test 1 und Test 7: erwarten am 31.7. bzw. 3.8.2027 genau null bzw. nur die drei Probe-Erfolge in
  `EXT.achievements()`. Erfolge eines Monats bleiben laut Rahmen nach dem Fenster sichtbar.

## Im Browser ansehen

Vorher Service Worker abmelden, Caches leeren, `localStorage['ruether-go-pin']='ok'`, Handybreite, im Debug-Menü „Alle Rüthers fangen“.

1. `?debug=1&date=2027-05-31T12:00&slot=7`: kein Banner, keine Sonnenschirme, Dosenbier-Stops.
2. `?debug=1&date=2027-06-02T12:00&slot=7`: Karte mit Sonnenschirm an jedem Rüther-Marker, an Ramonas Marker M&M-Tüte und zwei Wespen;
   Stops als Eiswagen (Debug „Fake-Stops“), Sommer-Rüther mit Sonnenbrille und Hemd unter den Spawns (Debug „Spawns neu würfeln“), Viktors
   Brille am Hinterkopf. Einen fangen: Rahmen in Sammlung und Dex-Zeile „Sommer“ ansehen.
3. Event-Screen: Eintrag „Schanzen-Ausbau“ → „Zur Schanze“. Screen mit Wiese, Karten für Pavillon und Grill, Hinweis auf den Bauplan,
   Material-Liste, leerer Rangliste. Stops drehen und Rüther fangen: Meldungen „Für die Schanze: …“, Zahlen im Lager steigen.
4. Event-Screen → Arenen → „Grillplatz der Rubberts“ → Kampf: Kulisse, Vater Rubbert, bei halber HP das Bild mit allen dreien am Tisch,
   danach Mutter Rubbert und Stefan. Debug „Boss fast tot“ hilft. Nach dem Sieg Meldung mit Glühbirnen und Kohle.
5. Charter-Haunebu im Event-Screen: „Grillplatz der Rubberts“ → Hinfliegen, Schild neben der Rütherschanze antippen.
6. Bauen braucht eine geschaffte Mission von A (`m06-woche1`). Danach „Bauen“ am Grill, das Stück steht in der Kulisse.
   `&date=2027-06-04T12:00`: Zustand gesunken, Gesicht am Stück, Banner auf der Karte nennt die Pflege; ein Fang pflegt.
   `&date=2027-06-09T12:00`: Karten für Planschbecken und DJ-Pult, der Grill ist ohne Pflege verfallen.
7. `?debug=1&date=2027-06-20T22:30&slot=7`: Karte abendlich abgedunkelt. `…date=2027-06-21T22:30…`: hell. `…date=2027-06-21T23:05…`: dunkel.
8. `?debug=1&date=2027-07-02T12:00&slot=7`: Deko und Einstieg weg, die Arena steht weiter im Haunebu-Ziel und als Schild auf der Schanze.
9. Mit Online-Welt (`&online=ruether-go-test-<zufall>`, zwei Browser-Profile): abliefern, der andere sieht das Lager, baut, Rangliste mit
   Bauleiter und Handlanger im Screen und in der Rangliste der Online-Welt.

## Ungeprüft

- Alles im Browser: Screen der Schanze, Overlays der Sommer-Variante an Rahmen und Markern, Sonnenschirme und Wespen, Abendfilter, Arena
  im Kampf-Screen, Feuerwerk nach dem Finale. Geprüft ist nur mit Tests und an Kontaktbögen der Bilder.
- Die Klick-Behandlung des Screens (`screen.mount`): läuft nur mit DOM. Getestet sind das erzeugte HTML und die Funktionen dahinter.
- Balance: Materialmengen, Fristen, HP und Wut-Tempo sind gesetzt, nicht gespielt.
- Der echte ntfy-Bus und die GitHub Action: geprüft ist die Zusammenführung mit signierten Nachrichten und `runSync` gegen einen
  nachgestellten Bus.
- Zusammenspiel mit Agent A: Belohnung des Finales, Materialkisten und die zwei angenommenen Kennungen.
