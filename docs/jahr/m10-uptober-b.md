# Uptober und Halloween (m10-uptober), Agent B: Welt

## Annahmen über den Partner (Agent A)

- A legt die Missionen `m10-kursalarm`, `m10-seed`, `m10-steuer`, `m10-hodl`, `m10-suesses`, `m10-hexenkueche`, `m10-party` an (Tabelle
  „Feste Kennungen“). B nennt davon `m10-hodl`, `m10-suesses`, `m10-hexenkueche` in Erfolgen und `m10-party` im Ereignis `quest`
  (Feuerwerk nach dem Finale). Fehlt eine Mission, bleibt der Erfolg unerreichbar bzw. das Feuerwerk aus, nichts stürzt ab.
- A vergibt Geisterfallen als Belohnung der Halloween-Missionen über `give: { geisterfalle: n }` (Inventar-Name aus der Tabelle). B
  liest und verbraucht nur `api.inv` `geisterfalle`. Vergibt A keine, bleiben die Arenasiege als Quelle (bis zu 4 Fallen am Tag).
- A darf die Varianten `rakete`, `festtag`, `halloween` in Belohnungen nennen. Neu und nicht in der Tabelle: die Variante `geist`
  (nur aus der Geisterjagd; A braucht sie nicht).
- Keine weitere Kennung von A wird gebraucht.

## Was gebaut ist

Dateien: `js/jahr/m10-uptober/welt.js` (Daten und Haken), `js/jahr/m10-uptober/b/system.js` (Stand, Logik, Screen),
`css/jahr/m10-uptober-b.css`, `art/jahr/m10-uptober/b/zeichnen.py` mit 21 Bildern, `test/jahr/m10-uptober-b-oktober.test.mjs`
(21 Tests) neben dem Stub-Test.

| Planpunkt | Wo | Kennung |
|---|---|---|
| Teilfenster und Tage | `welt.js` `teile`, `tage` | `uptober` 1.–24.10., `halloween` 25.–31.10.; Tage `schanzenfest` 28.10., `halloween` 31.10. |
| Uptober-Stempel je Tag mit steigendem echten BTC-Kurs | `b/system.js` `stempeln`, `tagStand`, `karteHtml`; `welt.js` `system.tick` | Stand `sys.stempel`, `sys.bis`, `sys.rakete` |
| 10 Stempel = legendärer Christian mit Raketen-Overlay | `stempeln` (`api.give('christian', 'legendaer', 'rakete')`), Variante `rakete`, `skin-rakete.png` | Variante `rakete`, Erfolg `m10-uptober` |
| Rückkehr des Tachionenbitcoin (mehr HP, doppelte Belohnung) | `welt.js` `battle`, `TACHIONEN`, `charter` (`m10-neuschwabenland`), Einstieg `tachionen`, Sprüche in `mix` | Erfolg `m10-lichtschnell`, Stand `sys.tachionen` |
| Schanzenfest: Banner und Feed-Meldung für alle | `welt.js` `banner`, `news`, `system.tick` (`feedEinmal('schanzenfest', …)`) | – |
| Schanzenfest: Arena Hüttenbergstraße dreifach | `welt.js` `battle` | Erfolg `m10-schanzenfest`, Stand `sys.fest` |
| Schanzenfest: Hildegard überall häufiger, Festtags-Overlay, Dex-Zeile | `welt.js` `spawn` (`weights.ueberall`), Variante `festtag`, `skin-festtag.png`, Notausgang in `js/spawn.js` | Variante `festtag` |
| Schanzenfest: Gratis-Haunebu nach Hagen, ganzer Tag | `welt.js` `charter` | Ziel `m10-hagen` |
| Schanzenfest: Stops = Schanzenfest-Stände mit doppelten Sats | `welt.js` `stops` (`STAND`, `mult: 2`), `icon-stand.png` | – |
| Arena „Spukfestung Neuschwabenland“, ab 25.10., bleibt | `welt.js` `arenas`, `bg-spukfestung.png` | Arena `m10-spukfestung` |
| Boss „Das Wallet-Gespenst“: Seed-Phrase vergessen (Betäubung), Wallet leer (echte Sats, Sieg gibt sie zurück), Spukkurs (Gift), Backup gefunden (Heilung), Micha doppelter Schaden | `welt.js` `bosses`, `lines`, Arena `refund: 0`, `boss-gespenst.png`, `fx-seed/leer/spukkurs/backup.png` | Boss `m10-gespenst`, Erfolg `m10-backup` |
| Level „Passwort vergessen“ bis „Coins für immer weg“ | `welt.js` `arenas[0].levels` | – |
| Geisterjagd, nur 25.–31.10., Geisterfallen nur erspielbar, alle 5 = legendärer Geister-Rüther | `b/system.js` `geisterUm`, `geisterDeko`, `fangen`, `fallenFuerSieg`, `jagdHtml`; `welt.js` `deco`, `onDeco`, `on.arenaWin` | Variante `geist`, Inventar `geisterfalle`, Erfolg `m10-geisterjaeger`, Stand `sys.geister`, `sys.weg`, `sys.meister`, `sys.fallen` |
| Kostüme: Hexe, Vampir, Frankenstein, Mumie, Viktor als er selbst, mit Dex-Zeile | Variante `halloween` (Anteil 30 %), CSS `.x-halloween-<rüther>`, `skin-hexe/vampir/frankenstein/mumie.png` | Variante `halloween` |
| Deko ab 25.10.: Kürbisse, Nebel, Fledermäuse, Spinnweben an der Haunebu | CSS unter `body[data-jahr~="m10-uptober"][data-jahr~="halloween"]`, `welt.js` `deco` (`fledermaeuse`), `deko-*.png` | Look `halloween` |
| Dosenbier-Stops werden Süßigkeiten-Stationen | `welt.js` `stops` (`SUESSES`), `icon-suesses.png` | – |
| Grün-lila Feuerwerk am 31.10. | `welt.js` `feuerwerk` (Dauerfeuerwerk am Tag), `on.quest` (Show nach `m10-party`) | – |
| Erfolge | `welt.js` `achievements` | `m10-uptober`, `m10-hodl`, `m10-lichtschnell`, `m10-schanzenfest`, `m10-suesses`, `m10-suppe`, `m10-geisterjaeger`, `m10-backup` |
| Screen des Systems, Einstiege | `b/system.js` `sections`, `screen`, `oeffnen` | Einstiege `uptober`, `tachionen`, `geister` |
| Online-Welt | `welt.js` `online.sync`, `system.sync`, `board` | sync-Felder `m10stempel`, `m10geister` |
| Rüther Wrapped | `welt.js` `wrapped` | Karten `m10-stempel`, `m10-geister` |

Nicht gebaut, weil der Plan es nicht nennt: Shop-Artikel, Preisregel, Geburtstag, Sperren und Stärkungen, eigene Online-Nachrichtenart
(die Rangliste braucht nur sync-Felder), dunkle Karte, Clip.

## Eigene Entscheidungen (im Plan offen)

1. **„Kurs steigt“**: Ein Tag gibt einen Stempel, wenn sein Schlusskurs über dem des letzten bekannten Tages davor liegt (`kurs.steigt`
   des Fundaments). Gezählt werden nur abgeschlossene Tage: Der heutige Tag stempelt erst am nächsten. So bekommen wirklich alle
   dieselben Stempel, auch wer tagelang nicht öffnet oder erst im November (wird nachgetragen). Die Karte zeigt den heutigen Stand live.
   Der Kurstag läuft wie im Fundament in fester Zeit UTC+1.
2. **Tachionenbitcoin „mehr HP“**: +30 % (`TACHIONEN.hp = 1.3`), dazu doppelte Belohnung. Der Faktor kommt zum Kurs-Faktor des
   Fundaments dazu (bis × 1,5). Mit × 1,5 von mir wären es bis zu × 2,25, das war in der Simulation auf Level 5 nicht mehr zu
   schaffen; × 1,95 ist es (Test). Im Uptober fliegt die Charter-Haunebu gratis nach Neuschwabenland, damit die Rückkehr ohne
   Haunebu-Kauf erreichbar ist.
3. **Schnelle Attacke des Gespensts**: Der Plan nennt vier Attacken, ein Boss braucht dazu eine schnelle. Sie heißt „Schlüsselrasseln“
   (Schaden 15, alle 2,4 s). Keine benannte Wut im Plan: normale Wut bei 50 %, mit eigenem Spruch.
4. **Werte des Gespensts**: 720 BTC (zwischen Stefan 620 und Moshe 800), Seed-Phrase vergessen 2,5 s Betäubung, Wallet leer 10 % des
   Kontos (höchstens 600, unter 50 nur ein Spruch) mit fünf eigenen Verlust-Texten, Spukkurs 5 je Sekunde für 6 s, Backup gefunden
   +55. „Ein Sieg gibt sie zurück“: genau der genommene Betrag (`refund: 0`), kein Aufschlag.
5. **Level-Namen 2 bis 4**: „PIN dreimal falsch“, „Seed-Phrase verlegt“, „Festplatte formatiert“.
6. **Ort der Spukfestung**: eigenes Schild rund 20 km neben der alten Festung (−71,95 / 5,6), Charter-Ziel ab 25.10., danach Ziel der
   normalen Haunebu. Kein Preis für die erste Meisterung (der Plan nennt keinen).
7. **Geisterjagd**: Alle 20 Minuten spuken zwei verschiedene Geister, höchstens rund 200 m vom Spieler, fest an einem Raster von rund
   110 m (sie wandern nicht mit jedem Schritt mit). In fünf Takten kommt jeder der fünf einmal sicher. Antippen fängt aus jeder
   Entfernung (kein echter Ort nötig) und kostet eine Falle. Der gefangene Geist landet als Exemplar in Selten mit der Variante „Geist“
   in der Sammlung (echtes Gesicht, halb durchsichtig), Doppelte gehen. Alle fünf: legendärer Geister-Rüther nach Wahl, einmal.
8. **Geisterfallen aus Arenasiegen**: Spukfestung zwei, jede andere Arena eine, höchstens vier am Tag (sonst wäre jede Arena eine
   Quelle für seltene Rüther). Nur 25.–31.10.
9. **Kostüm-Anteil**: 30 % der neuen Spawns vom 25. bis 31.10. Am 28.10. trägt jede Hildegard Festtag statt Hexe (Festtag steht vorn).
   Viktor im Kostüm hat bewusst kein Overlay, zählt aber in der Dex-Zeile. Hildegard am Schanzenfest: viermal so oft im Topf.
10. **Erfolge der Endfassung**: aus Fassung 1 übernommen „Süßes verteilt“, „Suppe entsorgt“, „Geisterjäger“, „Backup gefunden“ (hier:
    Spukfestung gemeistert); die zwei zu gestrichenen Missionen entfallen. Neu für Teil 1 und das Schanzenfest: „Uptober“, „Diamantene
    Hände“ (HODL), „Wieder schneller als das Licht“, „Schanzenfest“.
11. **Süßigkeiten-Stationen**: stehen nur in Fassung 1 Nummer 12, die Kurzform der Fassung 3 nennt sie nicht mehr. Gebaut, weil es zur
    Deko-Nummer gehörte und nicht abgelehnt wurde.
12. **Feuerwerk am 31.10.**: den ganzen Tag das Dauerfeuerwerk in Grün und Lila (wie Silvester, Haken `feuerwerk`), dazu eine Show
    direkt nach dem geschafften Finale `m10-party`.
13. **Wrapped**: Karten erscheinen nur mit Wert über 0 (keine leere Karte für Spieler, die im Oktober fehlten).
14. **Banner**: eigener Titel je Teil, eine eigene Zeile nur am Schanzenfest; sonst bleibt die automatische Zeile („Neu: …“), damit die
    Missionen von A im Banner sichtbar sind.

## Notausgang-Block

- **`js/spawn.js`, Zeilen 26–29** (`// >>> jahr:m10-uptober-b` in `spawnPool`). Grund: Der Plan verlangt „Hildegard spawnt überall
  häufiger“. Hildegard ist ortsgebunden (`spawn: 'huettenberg'`) und liegt außerhalb von 500 m um ihre Arena nie im Topf; das Gewicht
  aus `spawn → weights` wirkt nur dort. Eine Regel „überall“ gab es nicht. Der Block ist eine reine Einfügung von vier Zeilen,
  allgemein und datengesteuert: `weights.ueberall = [Rüther-ids]` behandelt diese Rüther für die Dauer der Regel wie `'anywhere'`.
  Das Feld reist im vorhandenen `weights` mit, deshalb sind `js/jahr/kern.js` und `js/app.js` unberührt. Ohne das Feld ist alles wie
  vorher (gleiche Zufallsfolge). Test: „Schanzenfest: Hildegard taucht überall auf …“ in `test/jahr/m10-uptober-b-oktober.test.mjs`.

Sonst ist keine gemeinsame Datei geändert.

## Im Browser ansehen (ungeprüft, siehe unten)

Jeweils mit `&slot=7`, im Debug-Menü „Alle Rüthers fangen“.

1. `?debug=1&date=2027-10-06T12:00&kurs=110000:106000:80000`: Banner „Uptober“ in Grün, Event-Screen mit „Uptober“ (Stempelkarte) und
   „Der Tachionenbitcoin ist zurück“ („Hinfliegen“ startet den Charter-Flug). Stempelkarte: 24 Felder, heute gelb mit Fragezeichen,
   Zeile „Heute bisher +3,8 %“. Der Debug-Kurs kennt nur heute, gestern und den 1.1.: Gestern (5.10.) wird gegen den 1.1. verglichen
   und bekommt sofort einen Stempel mit Meldung. Jeder weitere Tag der Test-Uhr gibt so einen weiteren Stempel (zehnmal weiterstellen
   = Raketen-Christian); mit `kurs=110000:106000:120000` fällt der Vortag und es gibt keinen. In Neuschwabenland: Tachionenbitcoin
   mit mehr HP, doppelte Belohnung.
2. `?debug=1&date=2027-10-28T12:00`: Banner „Schanzenfest“ in Rot, Stops als Stände mit doppelten Sats, Hildegard mit Wimpelkette
   überall auf der Karte, Charter-Ziel „Hagen, Hüttenbergstraße“, Arena Hüttenbergstraße zeigt die dreifache Belohnung.
3. `?debug=1&date=2027-10-26T12:00`: Karte dunkler mit Nebel, Kürbisse an Arena-Schildern und Stops, drei kreisende Fledermäuse,
   Spinnweben am Haunebu-Knopf, Stops als Süßigkeiten-Station. Zwei halb durchsichtige Geister-Gesichter schweben in der Nähe:
   antippen ohne Falle gibt den Hinweis; nach einem Arenasieg (oder Inventar über eine Mission) fängt das Antippen. Event-Screen:
   „Geisterjagd“ (Jagdbuch mit fünf Gesichtern), Arena „Spukfestung Neuschwabenland“ starten: Kulisse, Gespenst, Animationen der vier
   Lade-Attacken, Sats-Rückgabe nach dem Sieg. Gefangene Kostüm-Rüther in Sammlung, Fang-Screen und Kampf ansehen (Hexenhut sitzt
   auf der Stirn, Kragen, PS3 als Schädel, Tüten-Binden; Viktor ohne alles), ebenso Geist und Raketen-Christian.
4. `?debug=1&date=2027-10-31T21:00`: Dauerfeuerwerk in Grün und Lila; nach dem Finale von A die Show.
5. `?debug=1&date=2027-11-02T12:00`: Deko weg, Spukfestung in der Zielliste der Haunebu, Dex-Zeilen nur mit Einträgen.

## Ungeprüft

- Alles Sichtbare: kein Browser (laut Auftrag). Die Bilder habe ich als Kontaktbogen angesehen (Overlays über den echten Sprites),
  nicht im Spiel. Unsicher sind vor allem: Sitz der Overlays in den verschiedenen Rahmen (Karte, Sammlung, Fang, Kampf), Lage des
  Nebels über Knöpfen und Anzeige (`.map-wrap::after`, z-index 450), Kürbis am Arena-Schild neben Besitzer-Foto und Level-Schild,
  die Geister-Marker (Antippen, Schweben), die Flug-Animation mit Spinnweben (`.fl-body::after`).
- Die Rückzahlung der genommenen Sats bucht `js/app.js` (`bookArena`, `arena.refund`); geprüft ist nur, dass die Arena `refund: 0`
  trägt und der Kampf `satsLost` richtig zählt.
- Die Feed-Meldungen und die Rangliste gegen die echte Online-Welt (nur mit Attrappen und der echten Zusammenführung getestet).
- Schwierigkeit mit echten Händen: Sieg und Niederlage sind mit einem Tipp-Automaten gerechnet, nicht gespielt.
- Vorgefunden, nicht von mir: `test/jahr/rahmen.test.mjs` („Ordner: …“) scheitert an `docs/jahr/auftrag-monat.md`, die das Muster
  für `docs/jahr/` nicht kennt.
