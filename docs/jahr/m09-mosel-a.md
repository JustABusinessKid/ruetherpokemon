# Weinlese an der Mosel (m09-mosel), Agent A: Missionen

Stand: alle acht Missionen des Plans sind gebaut und mit der echten Engine durchgespielt (Bots, 6 Läufe je Mission im Test, dazu
einmalig 12 bis 20 weitere Seeds). Im Browser wurde nichts angesehen (Vorgabe für die Monats-Agenten).

## Annahmen über den Partner (Agent B)

- **Variante `camping`** (Tabelle „Feste Kennungen“): Kapitel 1 und 3 vergeben einen epischen, das Event am Ende einen legendären
  Camping-Rüther nach Wahl (`skin: 'camping'`). Solange B die Variante nicht anlegt, vergibt der Rahmen die Rüther ohne Variante.
- **Inventar `postkarte`** (Tabelle „Feste Kennungen“): Ich lege Postkarten-Motive als Stückzahl ins Inventar des Monats
  (`give: { postkarte: n }`, Anzeige „Postkarten-Motive“). Gemeint ist „ein noch nicht gezogenes Motiv“; welches Motiv daraus wird,
  entscheidet das Postkarten-System von B über `api.inv`. Aus Missionen und Kapiteln kommen zusammen 22 Stück (7 × 2, Finale 4,
  Kapitel 2 und 4 je 2); der Rest der 30 Motive kommt laut Plan aus Fängen (B).
- Erfolge von B hängen an `done('m09-wohnwagen')`, `done('m09-duschpflicht')`, `done('m09-fruehsport')`,
  `done('m09-federweisser')`, `done('m09-kanu')`. Alle acht Kennungen stehen wie in der Tabelle.
- Der Platzwart ist als Boss Sache von B. In den Missionen läuft der vorhandene Quest-Typ `platzwart` (Bild `art/q-platzwart.png`)
  als Wache mit; eine eigene Figur habe ich dafür nicht angelegt.

## Was gebaut ist

Dateien: `js/jahr/m09-mosel/missionen.js` (Event, Kapitel, Termine, Belohnungen), `js/jahr/m09-mosel/a/bau.js` (Karten-Baukasten),
`a/typen.js` (Gegnertypen, Schauplätze, Fähigkeit), `a/wiese.js` (kopierte Zeltwiese aus „Nie wieder duschen“), `a/platz.js`
(Missionen 1 bis 4), `a/wein.js` (Missionen 5 bis 8), `art/jahr/m09-mosel/a/zeichnen.py` mit 49 Bildern,
`test/jahr/m09-mosel-a-karten.test.mjs`, `test/jahr/m09-mosel-a-durchlauf.test.mjs`. `css/jahr/m09-mosel-a.css` bleibt leer
(keine eigene Oberfläche).

Event `m09-urlaub` „Weinlese an der Mosel“, vier Kapitel mit je zwei Missionen. Je Mission 4.000 Sats beim ersten Erfolg (Finale
12.000), jeder weitere Erfolg 10 %, dazu einmalig Postkarten-Motive.

**Umbau „verständlich“ (Dezember 2026):** Alle acht Missionen haben eine Führung (`regie: fuehrung(…)`: Spur, Schritttext, Hinweise im
Moment), Helfer in `a/bau.js`. Keine Verwarnungen, kein Rückwurf, keine Speicherpunkte mehr. Test nur nach der Anzeige:
`test/jahr/m09-mosel-a-anzeige.test.mjs`.

| Plan | Kennung | ab | Besetzung | Karte | Kern |
|---|---|---|---|---|---|
| 2 Wohnwagen einparken | `m09-wohnwagen` | Mi 1.9. | Christian (solo) | 44×30 | Gespann als Fahrzeug (Tempo 0,8). Drei Stellplatz-Markierungen (je 3,5 s). Zelte sind Objekte mit Schadenszone: Wer auf dem Feld direkt daneben fährt, füllt „Zeltschaden“ (ein Zelt = 0,375; das dritte beendet die Mission). Hildegard (echtes Gesicht) läuft dem Wohnwagen nach (`stalks`), hält 4 s mit falschen Anweisungen auf und bricht das Einparken ab. Sie startet nach 15 bis 20 s und gibt nach jedem Gespräch 14 s Ruhe. Ablenkung: Grillglocke. |
| 3 Duschpflicht | `m09-duschpflicht` | Sa 4.9. | Viktor (solo) | 64×48 | Die Zeltwiese aus „Nie wieder duschen“ (zu 97,7 % dieselbe Karte), jetzt mit Zaun und Schranke der Duschkontrolle. Kette: Handtuch von einer Wäscheleine (suchen) → am Wasserhahn nass machen → durch den Duschraum (Duschen im Takt, Leiste „Nass“) zum Automaten → Marke → Schranke (`key`). Zweiter Weg ohne Marke: außen herum durch die Zeltreihen im Norden (Kontrolleure, Rasensprenger). Ziel: trocken am Wohnwagen (`reach`). |
| 4 Stefans Frühsport | `m09-fruehsport` | Mi 8.9. | 1 bis 3 nach Wahl | 30×22 | „Ochs am Berg“: Stefan schaut auf die Wiese, im Takt (5 s / 3,6 s) trinkt er Bulletproof Coffee und alle schauen zu ihm. Eine Pause reicht nur für eine Etappe (Versteck hinter den Hantelbänken). Stefan hat die Schlafsäcke eingesammelt: drei müssen vom Stapel an seinem Zelt ins Familienzelt. Drei Wege (Mitte, zwei Seitenwege), Ablenkung: Stefans Campingkocher. |
| 5 Campingplatz-Kiosk | `m09-kiosk` | Sa 11.9. | Ramona (solo) | 36×24 | Fünf Regale leerkaufen (Einkaufswagen nötig, quietscht bei langem Schieben) und an der Kasse zahlen. Das Misstrauen des Kioskbesitzers läuft als Uhr ab (200 s), Trinkgeld bringt 35 s. Die Aushilfe füllt Regale am Mittelgang wieder auf (Zurücksetzer). Kasse nur, während der Besitzer Kleingeld zählt. Zweiter Eingang durchs Lager, Ablenkung: Pfandautomat. |
| 6 Weinlese | `m09-weinlese` | Mi 15.9. | Christian und Micha (fest) | 46×32 | Sechs Kisten Trauben zum Bollerwagen (`bring`), zehn reife Stöcke. Rebzeilen sind begehbar und blickdicht, in den Gassen sieht der Winzer weit. Er nimmt Kisten ab, die Trauben hängen dann wieder am Stock (nichts geht verloren). Kiste klappert bei langem Rennen. Ablenkung: Starenschreck. |
| 7 Federweißer | `m09-federweisser` | Sa 18.9. | Christian (solo) | 36×24 | Fass leeren: fünfmal zapfen, jedes Mal mit frischem Glas (zwei Quellen, am Abend nur rechts), danach schäumt das Fass 5 s nach. Hildegard (echtes Gesicht) sitzt am Ausschank, sieht alles außer dem toten Winkel hinter dem Fass und nimmt Gläser ab; im Takt (8 s / 6 s) tratscht sie und sieht nichts. Ablenkung: Zwiebelkuchen-Glocke. Belohnung zusätzlich: Fähigkeit `m09-schoppen`. |
| 8 Kanutour | `m09-kanu` | Mi 22.9. | 1 bis 2 nach Wahl | 84×26 | Rennen auf dem Fluss: Kanu als Fahrzeug auf dem Wasser (Tempo 1,4), fünf Wendebojen und die Zielboje. Stefan paddelt als Wettläufer geradeaus zum Ziel (Start nach 35 s, in der zweiten Variante dazu ein Dauercamper nach 34 s); ist er zuerst da, ist verloren. Inseln mit zwei Fahrrinnen, Angler, Ausflugsschiff, Schwan, Strudel (Zone im Takt, hält fest). |
| 9 Finale Mosel in Flammen | `m09-flammen` | Sa 25.9. | 1 bis 3 nach Wahl | 56×36 | Countdown zum Feuerwerk als Uhr (240 s, Variante 200 s), Sicherung am Zündpult bringt 30 s. Wohnwagen frei bekommen: zwei Stützen, Stromkabel, Vorzelt, Ankuppeln (Autoschlüssel suchen). Ein Feuerwerker kurbelt Stützen wieder herunter. Ablenkung: Knallfrösche. Sichtbar ab 25.9., gesperrt bis `m09-wohnwagen` geschafft ist. |

Kapitel: „Anreise“ (1, 2) → epischer Camping-Rüther; „Platzleben“ (3, 4) → 3.000 Sats und 2 Motive; „Weinlese“ (5, 6) → epischer
Camping-Rüther; „Auf dem Fluss“ (7, 8) → 2 Super-Münzen und 2 Motive. Alles geschafft → legendärer Camping-Rüther nach Wahl.

Jede Karte hat zwei Varianten (andere Posten und Runden, teils versetzte Ziele), mindestens zwei Fundstücke mit Spruch und eine
Ablenkung oder ein Zeitfenster. Stefan ist in jeder Mission und Variante dabei (Typ `stefan` aus `js/jahr/figuren.js` mit eigenen
Sprüchen je Mission: Kieser, Bulletproof Coffee, Umverteilung, die verpasste Prüfung; im Kanu als eigener Typ). Ein Test prüft, dass
keiner seiner Sprüche Geruch, Deo oder Waschen erwähnt.

Gegnertypen (`a/typen.js`): `m09-kontrolle`, `m09-kioskmann`, `m09-aushilfe`, `m09-winzer`, `m09-leser`, `m09-weinkoenigin`,
`m09-feuerwerker`, `m09-angler`, `m09-dampfer`, `m09-schwan`, `m09-kanu-stefan`, `m09-kanute`. Schauplätze: `m09-camp` (Palette des
vorhandenen Themas `mosel` mit Herbstlaub), `m09-abend` (Dämmerung fürs Finale), `m09-fluss` (Schilf statt Zelt), `m09-kiosk`
(Linoleum, Regale). Kulisse fürs Ergebnis: das vorhandene `art/bg-mosel.png`. Fähigkeit `m09-schoppen` („Ein Schoppen Federweißer“,
Christian, wirkt wie `argue`).

## Eigene Entscheidungen (der Plan lässt sie offen)

- **Termine:** im Plan nicht genannt. Mittwoch und Samstag im Wechsel (1., 4., 8., 11., 15., 18., 22., 25.9.); das Finale am letzten
  Samstag statt am 30.9., damit es fünf Tage spielbar bleibt.
- **Sats:** 4.000 je Mission, Finale 12.000 (wie im abgenommenen Januar-Paket). Kapitelbelohnungen und die Zahl der Motive stammen
  von mir.
- **Finale gesperrt, bis der Wohnwagen eingeparkt ist.** Die Geschichte des Finales setzt das voraus.
- **Kanutour:** gebaut als Rennen der Quest-Engine gegen einen Wettläufer (Stefan im Kanu), so wie es `docs/jahr-2027.md` für Rennen
  vorsieht. Das Rennen zweier Spieler aus der Lobby („Adolf gegen BTC“) listet nur die Haunebu-Quests (`js/lobby.js`,
  `missionsFor`); Monats-Missionen dort anzubieten, verlangt Änderungen an `js/lobby.js` und an der Verbuchung in `js/app.js`. Das
  habe ich nicht über den Notausgang gemacht, weil m05 (Bollerwagen-Rennen) und m07 (Tretboot-Rennen) dieselbe Stelle brauchen.
  Die Mission ist dafür vorbereitet: gleicher Seed = gleicher Ablauf, die Punktzahl zählt Bojen (Test).
- **Wohnwagen und Federweißer sind Solo-Missionen für Christian** (der Plan nennt nur Viktor und Ramona ausdrücklich „solo“):
  Christian fährt bzw. trinkt, Hildegard steht mit echtem Gesicht auf der Karte.
- **Frühsport:** Stefan hat die Schlafsäcke eingesammelt, drei müssen ins Zelt. Ohne das war die Mission in 15 s vorbei.
- **Fähigkeit `m09-schoppen`** als Belohnung von „Federweißer“: steht nicht im Plan.
- **Schauplatz:** Nur die Duschpflicht spielt auf der kopierten Originalkarte; die anderen sieben haben eigene Karten in derselben
  Optik (Wiese, Kiosk, Weinberg, Weinstand, Fluss, Ufer), weil die Aufgaben andere Grundrisse brauchen.
- **Kein eigener Kachelmaler:** Das vorhandene Thema malt Zelte, Rebzeilen, Duschen, Wohnwagen und Hecken schon.
- **Nordweg der Duschpflicht** ist absichtlich stark bewacht; die Kette mit der Marke ist der sichere Weg.
- **Stefan steht auch im Kiosk und im Weinberg**, damit er als Nachbar in allen acht Missionen vorkommt.

## Änderungen außerhalb der eigenen Dateien

Keine. Kein Notausgang-Block.

## Im Browser ansehen

Service Worker abmelden, Caches leeren, `localStorage['ruether-go-pin']='ok'`, Handybreite, im Debug-Menü „Alle Rüthers fangen“.

1. `?debug=1&date=2027-08-31T12:00&slot=7`: kein Banner, kein Event.
2. `?debug=1&date=2027-09-01T12:00&slot=7`: Banner und Event-Screen „Weinlese an der Mosel“, nur „Wohnwagen einparken“ sichtbar.
   Starten: Gespann-Bild unter Christian (Größe 56) prüfen, Zelt-Objekte mit rotem Kreis, Leiste „Zeltschaden“, Hildegard läuft
   nach 15 bis 20 s los.
3. `?debug=1&date=2027-09-26T12:00&slot=7`: alle acht Missionen sichtbar, Finale gesperrt mit „Erst muss der Wohnwagen stehen“.
   Jede Mission einmal starten und ansehen:
   - Duschpflicht: Duschen im Duschhaus (blauer Kreis im Takt), Leiste „Nass“, Schranke im Zaun rechts vom Duschhaus.
   - Frühsport: Takt-Anzeige „Stefan trinkt Kaffee“, Hantelbänke als Zelte gezeichnet (Deckung des Themas), Stapel und Zelt.
   - Kiosk: Thema `m09-kiosk` (Regalwände, Linoleum), Uhr mit den vier Texten des Kioskbesitzers.
   - Weinlese: senkrechte `~`-Reihen als Rebzeilen, Bollerwagen auf der Startfläche.
   - Federweißer: Fass verdeckt die Sicht (toter Winkel links vom Fass).
   - Kanutour: Thema `m09-fluss`, Kanu unter den Rüthern, Stefan im Kanu als Gegner, Steg-Bild auf der Startfläche, Strudel-Kreise.
   - Mosel in Flammen: Palette `m09-abend` (Farben ungeprüft), Countdown-Texte, Ponton mit Zündpult.
4. Eine Mission abschließen: Ergebnis-Kulisse `bg-mosel`, Zeile „+2 Postkarten-Motive“; nach „Federweißer“ die neue Fähigkeit im
   dritten Slot von Christian.
5. `?debug=1&date=2027-10-01T12:00&slot=7`: Event weg, Erspieltes bleibt.

## Ungeprüft

- Alles Sichtbare: Bilder im Spiel, Paletten `m09-abend`, `m09-fluss`, `m09-kiosk`, Größe von Gespann und Kanu, Zonenkreise.
- Schwierigkeit für Menschen. Die Bots schleichen nicht; ihre Zeiten vor dem Umbau (Kanu 27–34 s, Wohnwagen 81–164 s,
  Duschpflicht 54–164 s, Frühsport 35–65 s, Kiosk 70–143 s, Weinlese 66–159 s, Federweißer 109–379 s, Finale 100–268 s) sind
  nur ein Anhalt. Danach auf 375 px mit Tipp-Ereignissen durchgespielt (Skript, beschleunigte Uhr), nicht von einem Menschen.
- Das Finale mit drei Rüthern und die Kanutour zu zweit (die Bots spielen das Finale zu zweit, die Kanutour allein).
- `test/jahr/rahmen.test.mjs` scheitert im Test „Ordner …“ an `docs/jahr/auftrag-monat.md` (die Datei aus dem Auftrags-Commit passt
  nicht zum dort erlaubten Namensmuster). Das liegt nicht an diesem Monat; ich habe den gemeinsamen Test nicht angefasst.
