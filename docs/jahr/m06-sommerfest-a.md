# Sommerfest auf der Schanze (m06-sommerfest), Agent A: Missionen

## Annahmen über den Partner (Agent B)

- **Kennungen:** Missionen `m06-woche1` bis `m06-woche4` (laut Tabelle), dazu `m06-gewitter` und `m06-finale` (nicht in der Tabelle,
  nach dem Muster gebildet; `m06-finale` steht so im Beispiel von Fundament 2). Variante `sommerfest`, Inventar `bauplan` und `material`.
- **Baupläne:** Welches Stück welche Wochen-Mission braucht, entscheidet B über `done('m06-wocheN')`. Die Belohnungszeilen von A nennen
  die Stücke beim Namen: Woche 1 „Grill und Pavillon“, Woche 2 „Planschbecken und DJ-Pult“, Woche 3 „Bierwagen“, Woche 4
  „Lichterkette“. Das deckt sich mit dem Stand in Bs Worktree, den ich am Ende einmal gelesen habe (`b/schanze.js`, noch in Arbeit).
  **Beim Zusammenführen prüfen:** Ordnet B anders zu, müssen die vier Texte in `js/jahr/m06-sommerfest/missionen.js` (`woche(…, ['Grill',
  'Pavillon'], …)`) nachgezogen werden. Das Inventar `bauplan` (2 + 2 + 1 + 1 = 6) liest A selbst für die Skalierung des Finales.
- **Material:** A vergibt `material` als „Materialkisten“ (je Wochen-Mission 2, Gewitter 3, zusammen 11). Was eine Kiste enthält,
  rechnet B.
- **Finale:** Die Mission endet mit dem Knopf „Feuerwerk zünden“. Die große Show über der Karte („das Feuerwerk aus Silvester über
  der Schanze“), ihre Länge und die größere Belohnung aus der gemeinsamen Schanze kann A nicht auslösen (Missionen sind Daten): Das
  macht B in `system.on.quest` bei `e.id === 'm06-finale'` und Erfolg über `api.fx.feuerwerk`. Fehlt das bei B, gibt es nach dem
  Finale nur den Ergebnis-Screen mit dem Text vom Feuerwerk.
- **Erfolge** „Fischplatte entsorgt“ = `done('m06-woche3')`, „Viktor, endlich nützlich“ = `done('m06-woche4')`, „Sommerfest gerettet“
  = `done('m06-gewitter')` oder `done('m06-finale')`: liegt bei B.

## Was gebaut ist

Alle sechs Missionen spielen im selben Garten der Rütherschanze (44×30, `a/garten.js` `garten()`): Haus mit Küche, Terrasse, Schuppen,
Einfahrt hinter einer Hecke mit Gartentor, Obstgarten hinter einer Hecke mit Lücke und Tor, Teich, Festwiese. Jede Mission stellt
ihre Sachen hinein; ab Woche 2 stehen an Stelle der acht Obstbäume verkohlte Stümpfe. Je Mission eine Karte mit zwei Varianten.

| Planpunkt | Datei, Kennung | Kurz |
|---|---|---|
| 5 „Grillkohle“ (1.6.) | `a/grillkohle.js`, `m06-woche1` | Christian allein. Acht Obstbäume gleichzeitig anzünden (Ziel `ignite`, Feuer breitet sich aus, Dosenbier beschleunigt). Je Paar steht ein Baum im Rasensprenger (Zone im Takt, Leiste „Nass“, voll = gescheitert). Hildegard mit Schlauch (`m06-hildegard`, `fire: true`) löscht. Zeit 5 Minuten. Varianten „Vormittags im Garten“, „Der Nachbar gießt“ (Nachbar löscht mit). |
| 6 „Das Planschbecken“ (8.6.) | `a/planschbecken.js`, `m06-woche2` | Micha allein. PS3-Lüfter in zwei Kartons suchen (einer ist die Falle), drei Luftkammern pumpen (laut). Viktor ist Wettläufer zum Beckenrand; die Familie hält ihn je Sichtung 3 s auf. Micha schließt die zwei Gartentore (`closable`), dann muss Viktor außen herum. Varianten „Viktor hat Hitzefrei“ (Kartons in der Küche), „Die Kartons sind noch im Auto“. |
| 7 „Die Rubberts kommen“ (15.6.) | `a/rubberts.js`, `m06-woche3` | 1 bis 3 Rüther. Teller-Mechanik: acht Portionen Fisch, Ablage auf Grill, Kompost, Kühltruhe, Biotonne, Nachbars Katze; gesehen = Nachschlag, über 14 gescheitert. Mutter Rubbert schaut die Tafel entlang und im Takt zum Grill. Ramona packt eine Portion ein. Varianten „Kaffeetafel“, „Gartenführung“. |
| 8 „Mückenabwehr“ (22.6.) | `a/muecken.js`, `m06-woche4` | Viktor, Hildegard, Ramona. Mücken (`m06-muecke`) jagen jeden außer Viktor und lassen in Ruhe, wer höchstens 3,5 Kacheln neben ihm steht. Fünf Fackeln aus dem Schuppen in die Halter, Uhr „Gäste“. Varianten „In der Dämmerung“ (5 Mücken), „Schwül vor dem Regen“ (7). Belohnung dazu: Event-Fähigkeit „Dunstglocke“ (`m06-dunst`). |
| 9 „Gewitter“ (26.6.) | `a/gewitter.js`, `m06-gewitter` | 2 bis 3 aus Christian, Micha, Viktor. Uhr „Pavillon“ (60 s, ein Bein halten +20 s, 15 s Pause je Bein), fünf Stücke Lichterkette in die Küche. Ramona nimmt die Kette ab und drückt die M&M-Schüssel in den Arm. Böen als Zone im Takt. Varianten „Wolkenbruch“, „Stromausfall“ (dunkel). |
| 10 Finale „Das Sommerfest“ (30.6.) | `a/finale.js`, `m06-finale` | Alle fünf (`units: 5`). Sechs Stationen (Pavillon, Grill, Planschbecken, Bierwagen, Lichterkette, DJ-Pult), Uhr „Gäste“, danach alle zur Raketenkiste und „Feuerwerk zünden“. Vater Rubbert besetzt den Grill bis zur Essensglocke, Mutter Rubbert, Stefan, Tante, Nachbar; Moshe (ungeladen) verkauft für 499 Sats je Gespräch. Varianten „Der Abend beginnt“, „Volles Haus“. Skaliert: je Bauplan 10 s mehr Geduld (120 bis 180 s). |
| 1 Rahmen, Kapitel, Termine, Belohnungen | `missionen.js`, Event `m06-sommerfest` | Kapitel „Die Vorbereitung“ (vier Wochen, Belohnung epischer Rüther `sommerfest`) und „Das Fest“ (Gewitter und Finale, 6.000 Sats und 3 Super-Münzen); Abschluss: legendärer Rüther nach Wahl `sommerfest`. Wochen 4.000 Sats, Gewitter 6.000, Finale 12.000. Nichts ist gesperrt: Was sein Datum erreicht hat, ist spielbar. |
| Schauplätze, Kachelmaler | `a/garten.js`, `m06-schanze`, `m06-abend`, `m06-gewitter` | Rasen, Backsteinhaus, eigene Maler für Dielen, Schuppenboden, Terrassendeck, Bierbank, Sonnenschirm, Baumstumpf. Kulissen `art/jahr/m06-sommerfest/a/bg-*.png`. |
| Gegnertypen | `a/garten.js` | `m06-hildegard` (echtes Gesicht, löscht), `m06-nachbar` (Bild `q-camper`, löscht), `m06-muecke` (gezeichnet). Dazu vorhandene: `hildegard`, `christian`, `ramona`, `viktor`, `stefan`, `mutter-rubbert`, `vater-rubbert`, `moshe`, `tante`, `dackel`. |
| Grafik | `art/jahr/m06-sommerfest/a/zeichnen.py` | 26 Sprites (64×64) und 3 Kulissen (1280×720), alle angesehen (Kontaktbogen). |

Tests: `test/jahr/m06-sommerfest-a-karten.test.mjs` (Karten-Prüfung aller Varianten, Aufbau, Ton),
`…-durchlauf.test.mjs` (je Mission und Variante Durchlauf mit der echten Engine bis zum Erfolg, dazu die Mechanik jeder Mission),
`…-events.test.mjs` (Termine, Freischaltung, Besetzung, Belohnungen, Dunstglocke, Engine-Block).

## Eigene Entscheidungen (im Plan nicht festgelegt)

- **Sats:** Wochen-Missionen 4.000, Gewitter 6.000, Finale 12.000, je weiterer Erfolg 10 %; Kapitel „Das Fest“ 6.000 Sats und 3
  Super-Münzen; Kapitel „Die Vorbereitung“ epischer, Abschluss legendärer Rüther nach Wahl mit Variante `sommerfest`.
- **Teamgröße und Besetzung:** Grillkohle Christian allein, Planschbecken Micha allein, Rubberts 1 bis 3 frei, Mückenabwehr fest
  Viktor, Hildegard, Ramona, Gewitter 2 bis 3 aus Christian, Micha, Viktor (Ramona und Hildegard stehen auf der Karte), Finale alle fünf.
- **Karten:** eine gemeinsame Gartenkarte 44×30 für alle sechs statt sechs verschiedener, je zwei Varianten.
- **Grillkohle sind Bäume:** Der Feuer-Baustein zeichnet brennbare Kacheln fest als Laubbaum. Deshalb macht Christian die Kohle
  selbst, aus den alten Obstbäumen hinter der Schanze. Der Grill steht als Deko daneben. Ein Grill-Bild auf der Feuer-Kachel hätte
  einen Eingriff in `js/quest/view.js` gebraucht; das habe ich gelassen.
- **Rasensprenger** in der Grillkohle (im Plan nicht genannt): sonst gewinnt, wer alle acht Bäume der Reihe nach von Hand anzündet,
  und Feuer, Dosenbier und Hildegard spielen keine Rolle.
- **Planschbecken als Wettlauf mit Gartentoren.** Viktor läuft 2 s nach der ersten vollen Kammer los (vorher feste Startzeiten): Mit geschlossenen Toren gewinnt der Test-Bot
  mit 7 bis 11 s Vorsprung. Ohne Tore ist Viktor 12 s früher da (11 statt 23 s Laufzeit): Der Bot verliert dann, wenn der Lüfter
  erst im zweiten Karton steckt; steckt er im ersten, kann es ohne Tore knapp reichen.
- **Fischplatte:** 8 Portionen, Grenze 14, Ramona nimmt eine mit.
- **Mücken:** Umkreis 3,5 Kacheln, Stich hält 3,5 s und macht einmalig 10 % langsamer, Tempo 2,8 (Rüther 3,0).
- **Event-Fähigkeit „Dunstglocke“** als einmalige Belohnung der Mückenabwehr: meine Lesart von „sein Geruch ist erstmals eine
  Team-Fähigkeit“ zusätzlich zum Schutz in der Mission. Wirkt wie die Giftgas-Wand (`as: 'gas'`), 5×5 für 12 s, Stufe 3 7×7.
- **Ramona im Gewitter** ist Hindernis (nimmt die Kette ab), nicht Teammitglied.
- **Finale:** Abschluss über den Abheben-Knopf als „Feuerwerk zünden“ an der Raketenkiste; Skalierung über das eigene Inventar
  `bauplan` (nicht über den Stand der gemeinsamen Schanze, dessen Form A nicht kennt); Moshe kostet 499 Sats je Gespräch.
- **Kein `needs` am Finale:** Wer Wochen verpasst hat, kann sie bis zum 30.6. nachspielen und das Finale trotzdem starten.

## Notausgang-Block

- `js/quest/engine.js`, Funktion `stalkStep`, Zeilen 2476 bis 2495 (reine Einfügung zwischen `// >>> jahr:m06-sommerfest-a` und
  `// <<<`, keine vorhandene Zeile geändert). Grund: „Mücken meiden Viktor“ gab es als Baustein nicht. Ein Jäger (`stalks`) mit
  `opt.avoids = { unit: '<rüther>', r }` am Gegnertyp lässt jeden im Umkreis `r` dieses Rüthers in Ruhe (ihn selbst auch) und weicht
  selbst aus dem Umkreis zurück. Ohne `avoids` oder ohne diesen Rüther im Team läuft die Funktion wie vorher. Test:
  `test/jahr/m06-sommerfest-a-events.test.mjs`, „Engine: ein Jäger mit avoids …“.

## Im Browser ansehen

`?debug=1&slot=7&date=…`, im Debug-Menü „Alle Rüthers fangen“, Banner auf der Karte oder Quests-Tab → Event-Screen.

1. `date=2027-05-31T12:00`: kein Banner, kein Event.
2. `date=2027-06-01T12:00`: nur „Grillkohle“. Starten: Christian in der Einfahrt, Rasensprenger zeigen im Takt einen blauen Kreis,
   Leiste „Nass“, Bäume brennen mit Flammen, Hildegard läuft mit Spruch zum Feuer.
3. `date=2027-06-08T12:00`: „Das Planschbecken“. Gartentor in der rechten Hecke antippen (schließt), Viktor läuft nach der ersten Kammer los und
   wird mit Sprechblase aufgehalten. Kammer pumpen zeigt Lärmringe.
4. `date=2027-06-15T12:00`: „Die Rubberts kommen“. Team-Wahl bis 3, Zähler der Portionen oben, „Nachschlag! +1 Portion“ beim Erwischtwerden.
5. `date=2027-06-22T12:00`: „Mückenabwehr“ (dunkleres Grün, Lichterkette am Haus). Mücken bleiben auf Abstand zu Viktor; ein Stich
   zeigt „Festgequatscht! + Mückenstich“ (der Text kommt aus der Ansicht). Nach dem ersten Erfolg: Fähigkeit „Dunstglocke“ bei Viktor.
6. `date=2027-06-26T12:00`: „Gewitter“ (graublau), Uhr „Pavillon: steht …“, zweite Variante dunkel.
7. `date=2027-06-30T12:00`: „Das Sommerfest“ startet mit fünf Rüthern auf der Raketenkiste (Bild `pad-feuerwerk`), Knopf „Feuerwerk
   zünden“ erst, wenn alle sechs Stationen laufen und alle auf der Kiste stehen. Danach die Show von B.
8. Ergebnis-Screens und Missionskacheln zeigen `bg-schanze.png`, `bg-abend.png`, `bg-gewitter.png`.

## Ungeprüft

- Nichts im Browser (keine Browser-Werkzeuge, wie im Auftrag). Die Karten habe ich mit einem Wegwerf-Skript über das echte
  `paintMap` in ein Bild gerendert und angesehen (statische Kacheln, Objekte, Figuren, Sichtkegel), nicht in der echten Ansicht.
- Schwierigkeit für Menschen: Die Bots spielen den gedachten Weg ohne Bedenkzeit. Knapp sein können das Planschbecken (Vorsprung
  7 bis 11 s) und das Finale ohne Baupläne (120 s Grundzeit, der Bot braucht rund 60 s).
- Fünf Rüther in der Ansicht (Auswahl, Befehle) im Finale.
- Die Feuerwerks-Show nach dem Finale und die Variante `sommerfest` an den Belohnungen (beides B).
- `sw.js` ist nicht neu erzeugt (entsteht beim Zusammenführen).
- `test/jahr/rahmen.test.mjs` „Ordner: …“ schlägt schon ohne meine Änderungen fehl: `docs/jahr/auftrag-monat.md` (aus Commit
  77440c2) passt nicht auf das Dateimuster des Tests.

## Umbau „verständlich ohne Vorwissen“

- Alle Missionen: `regie: lotse({…})` in `a/garten.js` (gleicher Helfer wie `m05-mai/a/bau.js`), kurze Briefings, Regeln als `tipps`, `ohneUhr`.
- Grillkohle: Die Spur zeigt nur trockene Bäume, erst die Paare, in denen noch keiner brennt. Nach jedem Löschen bemerkt 25 s lang niemand den
  nächsten Baum („Schlauch entwirren“), und der Nachbarbaum steckt den gelöschten wieder an. Vorher konnte es endlos hin und her gehen.
- Planschbecken: Viktor wartet auf Luft (`opt.start` wird erst gesetzt, wenn die erste Kammer voll ist), Leiste „Viktor: noch n m“, die Führung lässt erst
  die zwei Tore schließen. Kammern 6 statt 5 s, damit es ohne Tore weiter nicht reicht.
- Rubberts: Alle sehen nur, wer Fisch trägt (`nurSachen: ['fisch']`). Schrittzeile sagt „kurz warten“ und „Jetzt!“, Leiste „Platte: noch n · Nachschlag n von 6“,
  Ablagen neben einem Rubbert werden nicht vorgeschlagen.
- Mückenabwehr: Führung für alle zusammen, an der Kiste nimmt jeder in fünf Kacheln Umkreis eine Fackel. Uhr 75 s (85 s), +20 s.
- Gewitter: Unter 25 s Restzeit zeigt die Führung auf ein Bein des Pavillons, sonst auf die Kette.
- Finale: Läuft alles, beachtet keiner mehr die Rüther, und die Führung schickt alle zusammen auf eine freie Stelle der Raketenkiste. Uhr 120 s, Pavillon und Becken 4 s, Mutter Rubbert steht, eine Tante weniger. Steht Vater Rubbert am Grill, kommt zuerst die Glocke.
- Test: `spieleNachAnzeige` je Mission, Variante und Besetzung mit Obergrenzen (`NACH` in `m06-sommerfest-a-durchlauf.test.mjs`).
- Kopfzeile: `ohneUhr` kurz halten („Beeilung“, „Sturm!“). Mit „Die Gäste warten“ blieben der Schrittzeile bei 375 px nur 117 px, sie wurde abgeschnitten.
