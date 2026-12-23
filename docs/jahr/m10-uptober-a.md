# Uptober und Halloween (m10-uptober), Agent A: Missionen

Übergabe: was gebaut wurde, welche Dateien, eigene Entscheidungen, was im Browser angesehen werden muss, was ungeprüft ist.
Außerhalb der eigenen Dateien ein Notausgang-Block (siehe unten).

## Umbau „Missionen verständlich“ (gilt vor allem, was weiter unten steht)

Alle sieben Missionen führen jetzt mit `fuehrung()` (`js/quest/schritte.js`): oben der nächste Schritt mit Ort (höchstens 42 Zeichen), Spur auf dem
Boden, Briefing mit höchstens 220 + 190 Zeichen, Regeln als `tipps` im Spiel.

| Mission | geändert |
|---|---|
| `m10-kursalarm` | drei Schritte (Zettel, Router, PC); ab 60 % der Weck-Leiste steht oben „Stehen bleiben, bis die Leiste sinkt!“; PC auf (46,5) |
| `m10-seed` | 10 statt 34 Dosen (6 Treffer mit je vier Wörtern, 3 Nieten, 1 Falle), Uhr 240 s, Spur nur bis ins Zimmer |
| `m10-steuer` | ohne Verwarnungen und Rückwurf; Spur nur zu Verstecken, an denen Stefan nicht vorbeikommt; Stefan räumt höchstens zweimal aus |
| `m10-hodl` | ohne Rückwurf; 12 s Vorsprung am Anfang, 9 s nach jedem Gespräch; „Tor antippen: Viktor muss außen herum“ |
| `m10-suesses` | nur gekürzt, freie Reihenfolge mit Spur zur nächsten Tür |
| `m10-hexenkueche` | gekürzt, Spur zu Ablagen ohne Wache am Weg |
| `m10-party` | ein Schritt mit Live-Zielen (Bowle, Batterien, zuletzt Laternen), Ordnungsamt nur gegen Träger und mit Takt (5 s hin, 8 s weg), Stefan höchstens zweimal; die Spur führt immer den, der gerade nichts zu tun hat, jeder bekommt ein eigenes Ziel |

Beleg: `test/jahr/m10-uptober-a-anzeige.test.mjs` (Spieler, der nur der Anzeige folgt), Handgriffe dazu in `…-a-tu.test.mjs`.

## Annahmen über den Partner (Agent B)

- Varianten `rakete` und `halloween` (Tabelle „Feste Kennungen“) legt B an. A nennt sie in zwei Belohnungen: Uptober komplett =
  `{ rarity: 'episch', skin: 'rakete', id: 'christian' }`, Halloween komplett = `{ rarity: 'legendaer', skin: 'halloween', id: 'choice' }`.
  Angenommen: `rakete` gilt (auch) für Christian, `halloween` für alle fünf Rüther. Fehlt eine Variante, vergibt der Rahmen den Rüther
  ohne Variante (so geprüft, solange B noch der Stub ist).
- Inventar `geisterfalle`: A legt Geisterfallen nur über Halloween-Missionen ins Monats-Inventar (`give`), zusammen 7 Stück:
  „Süßes oder Saures“ 2, „Hildegards Hexenküche“ 2, Kapitel „Spuk in Worringen“ (beide geschafft) 1, Finale 2. B liest sie mit
  `api.inv.get('geisterfalle')` und vergibt weitere aus Arenasiegen. Braucht die Geisterjagd mehr oder weniger aus Missionen, sind das
  die Zahlen in `fallen(n)` in `js/jahr/m10-uptober/missionen.js`.
- Das echte Feuerwerk in Grün und Lila nach dem Finale kommt von B (`feuerwerk: z => …` am 31.10. bzw. `system.on.quest` bei
  `id === 'm10-party'` und `result === 'success'` → `api.fx.feuerwerk({ farben: [4, 6] })`). A hat dafür keinen Erweiterungspunkt; in der
  Mission selbst werden die vier Batterien gezündet (Knall „GRÜN!“ / „LILA!“), der Erfolgstext beschreibt das Feuerwerk.
- Kostüme sind Overlays von B. In den Missionen stehen die Rüther mit ihrem echten Gesicht; die Kostüme kommen in Texten vor.
- Missions-Kennungen wie in der Tabelle: `m10-kursalarm`, `m10-seed`, `m10-steuer`, `m10-hodl`, `m10-suesses`, `m10-hexenkueche`,
  `m10-party`. Erfolge, Stempel, Tachionenbitcoin-Rückkehr, Schanzenfest, Arena, Geisterjagd, Deko: alles B.

## Was gebaut ist

Dateien: `js/jahr/m10-uptober/missionen.js` (Registry des Monats: Missionen, Gegnertypen, Schauplätze, Kulissen, Events),
`js/jahr/m10-uptober/a/karte.js` (Karten-Baukasten und drei Grundkarten), `a/themen.js` (fünf Schauplätze mit Kachelmalern),
`a/uptober.js` (vier Missionen, Gegnertyp `m10-stefan`), `a/halloween.js` (drei Missionen, Gegnertyp `m10-trollkid`),
`art/jahr/m10-uptober/a/zeichnen.py` mit 21 Sprites und 5 Kulissen, Tests `test/jahr/m10-uptober-a-karten.test.mjs` und
`test/jahr/m10-uptober-a-termine.test.mjs` (dazu der vorhandene Stub-Test `…-a-missionen.test.mjs`).

| Planpunkt | Kennung, Ort | Umsetzung |
|---|---|---|
| „Kursalarm um 3 Uhr“ (Christian) | `m10-kursalarm`, `a/uptober.js` | Solo Christian, Hildegards Haus bei Nacht (`dark`), 48×32. Kette Passwort-Zettel am Kühlschrank → Router im Vorratsraum → PC. Knarzende Dielen füllen die Weck-Leiste (`wake`), voll = gescheitert mit „Junge, es ist drei Uhr!“. Dielenstreifen vor allen drei Stellen, quer durch den Flur und hinter den Zwischentüren; zum Router leiser über den Hof. Varianten: „Micha zockt noch“ (Micha wach, schaut im Takt auf den Fernseher), „Viktor hat Hunger“ (Micha schläft auf dem Sofa, Viktor pendelt, zusätzliche Dielenreihe). Ablenkung: Michas Handy (weckt aber Schlafende in Hörweite). |
| „Die Seed-Phrase“ (Christian solo, Such-Mission) | `m10-seed`, `a/uptober.js` | 34 M&M-Dosen im ganzen Haus (`kind: 'search'`): 24 Post-its, 9 Nieten, 1 Falle „echtes M&M von 2019“ (9 s). „Bevor sie zum Müll gehen“ = Müllabfuhr als Uhr (Ofen-Uhr, 300 s), die Mülltonne im Hof zurückrollen bringt 45 s. Varianten „Großputz“ und „Sperrmüll“ (Ramona, Hildegard, Micha, Viktor als Hindernisse). Ablenkung: Sale-Schild an der Haustür. |
| „Stefans Steuererklärung“ (Christian und Micha) | `m10-steuer`, `a/uptober.js`, Gegnertyp `m10-stefan` | Feste Besetzung Christian + Micha. 4 Ordner in 4 von 6 Verstecken, alle gleichzeitig. Stefan mit Taschenrechner (eigenes Bild aus der gemeinsamen Figur), Zurücksetzer: räumt Verstecke an seiner Runde aus, nimmt getragene Ordner ab, tippt im Takt in den Rechner (sieht dann nichts), Sprüche über Umverteilung. Varianten „Belegprüfung“ (Runde oben: Sofa und Backofen fallen aus) und „Betriebsprüfung“ (Runde unten: Truhe und PS3-Stapel fallen aus). 3 Verwarnungen, jedes Versteck ein Speicherpunkt. Ablenkung: Kaffeemaschine. |
| „HODL“ (Christian, Viktor ist der Gegner, umgedrehte Flucht) | `m10-hodl`, `a/uptober.js` | Solo Christian, Worringen 64×40. Viktor mit `stalks` (weiß immer, wo Christian ist). Kette mit Speicherpunkten: PS3-Wallet aus dem Kellerfenster → Backup im PC Sale → Schließfach der Deutschen Bank. Mit der PS3 ist Christian langsamer als Viktor; sechs Gassen mit Gartentoren zum Schließen (`closable`). Varianten „Crash-Gerücht“ und „Viktor kommt von vorn“. |
| 28.10. Schanzenfest | – | Laut Plan keine Mission. Der Test prüft, dass am 28.10. keine Mission erscheint. |
| „Süßes oder Saures“ (Ramona, M&Ms von 2019, Trollkids jagen sie durch Worringen) | `m10-suesses`, `a/halloween.js`, Gegnertyp `m10-trollkid` | Solo Ramona, Worringen am Halloween-Abend. Sechs Haustüren (jede ein Speicherpunkt), Trollkids im Kostüm starten nacheinander und laufen ihr nach (`stalks`), Gartentore halten sie auf. Varianten „Früher Abend“ (3 Trollkids) und „Die ganze Bande“ (4 Trollkids, zwei Türen woanders). |
| „Hildegards Hexenküche“ (Kürbissuppe loswerden, Mechanik wie Futterkutter, Hildegard als Wache) | `m10-hexenkueche`, `a/halloween.js` | Teller-Mechanik des Fundaments, bis zu vier Rüther ohne Hildegard. Gesehen = Nachschlag, über dem Limit gescheitert. Ablageorte Spüle, Gäste-WC, Blumenkübel, ausgehöhlter Kürbis, Regentonne; Viktor isst einen Teller auf. Varianten „Erster Gang“ (6 Teller) und „Nachschlag für alle“ (8 Teller, Hildegard am Tisch, Tante im Hof). |
| Finale „Halloween-Party auf der Schanze“ am 31.10., Feuerwerk Grün und Lila | `m10-party`, `a/halloween.js` | Alle fünf Rüther (feste Besetzung, `units: 5`), Rütherschanze bei Nacht mit Laternen. Acht Ziele gleichzeitig: Hexenbowle, drei Kürbislaternen, je zwei Batterien Grün und Lila (Batterie aus dem Bollerwagen, Lunte per `fuse`). Stefan pustet Laternen aus, das Ordnungsamt nimmt Batterien ab. Varianten „Kurz vor Mitternacht“ und „Die Nachbarn beschweren sich“. Ablenkung: Nebelmaschine. |
| Kapitel- und Event-Struktur | `missionen.js` `events` | Event `m10-uptober` (1.–24.10.): Kapitel „Kaufen“ (Kursalarm, Seed-Phrase) und „Halten“ (Steuererklärung, HODL). Event `m10-halloween` (25.–31.10.): Kapitel „Spuk in Worringen“ (Süßes, Hexenküche) und „Die Party“ (Finale, braucht beide anderen). |
| Schauplätze, Farbpaletten, Kachelmaler | `a/themen.js` | `m10-haus` (Hildegards Haus ohne Weihnachten, Hof gepflastert, Schränke), `m10-hexenhaus` (lila Tapete, Kürbislaternen), `m10-worringen` (Kopfsteinpflaster mit Herbstlaub, Backsteinhäuser, Laubhaufen), `m10-spuk` (dasselbe bei Dämmerung, Kürbisse), `m10-schanze` (Wiese, Hütte, Laternen, Absperrgitter). Je eine Kulisse fürs Ergebnis. |
| Gegenstände | `legend`/`things` je Mission, `art/jahr/m10-uptober/a/` | M&M-Dose, Post-it, Ordner, Aktentasche mit Rechner, Mülltonne, Wäschekorb, Tiefkühltruhe, Haustür, Kürbis, M&M-Tüte, Suppenteller, Spüle, WC, Regentonne, Hexenkessel, Batterien Grün und Lila, Bowle, Nebelmaschine, Trollkid im Kostüm, Stefan mit Taschenrechner. |
| Event-Fähigkeiten | `abilities: {}` | Der Plan nennt für den Oktober keine neue Fähigkeit („Kursalarm“ ist Christians vorhandene). Nichts gebaut. |

Jede Mission: zwei Varianten, mehr als ein Weg (Flur oder Zimmerflucht oder Hof; Straßen oder Gassen), zwei Fundstücke mit Spruch,
eine Ablenkung, ein Zeitfenster oder Tore; Sprüche je Mission für jede Figur (`mission.lines`).

## Eigene Entscheidungen (im Plan offen)

- **Termine:** Kursalarm 1.10., Seed-Phrase 7.10., Steuererklärung 13.10., HODL 19.10., Süßes oder Saures 25.10., Hexenküche 27.10.,
  Finale 31.10. (nur das Finale stand fest).
- **Fenster:** Das Uptober-Event endet mit dem 24.10. (ab 25.10. sind seine Missionen weg, Erspieltes bleibt), das Halloween-Event
  läuft 25.–31.10. So steht es als Teil 1 und Teil 2 im Plan; wer Uptober-Missionen bis zum Monatsende nachspielbar haben will,
  ändert nur `to` des ersten Events.
- **Belohnungen:** 4.000 Sats je Mission, 12.000 für HODL (Abschluss von Teil 1) und für das Finale, weitere Erfolge 10 %
  (Muster der anderen Monate). Kapitel im Uptober je 2 Super-Münzen. Uptober komplett = epischer Christian mit Raketen-Variante
  (der legendäre bleibt bei den 10 Stempeln von B). Halloween komplett = legendärer Rüther nach Wahl im Kostüm. Geisterfallen siehe oben;
  Uptober-Missionen geben keine, damit vor dem 25.10. nichts von Halloween zu sehen ist.
- **Freischaltung:** nur über das Datum; das Finale verlangt zusätzlich beide Halloween-Missionen (am 31.10. sichtbar gesperrt mit Text).
- **Besetzung:** Kursalarm, Seed-Phrase, HODL solo Christian; Steuererklärung fest Christian + Micha; Süßes solo Ramona; Hexenküche
  1–4 Rüther ohne Hildegard (empfohlen Viktor); Finale fest alle fünf (fehlende als Leih-Exemplar).
- **Inhalt des Finales:** Der Plan nennt nur Party, Kostüme und Feuerwerk. Die Aufgaben (Bowle, Laternen, vier Batterien) und die
  Gegenspieler (Stefan, Ordnungsamt, Nachbarin) sind von mir.
- **Details der Missionen:** Kette beim Kursalarm (Passwort, Router, PC), Müllabfuhr als Uhr und Tonne als Zeitgewinn, sechs Verstecke
  mit vier sicheren je Variante, Stationen bei HODL (Backup im PC Sale, Schließfach), sechs Haustüren, Ablageorte der Suppe und Werte
  (Dielen 0,2 je Tritt, Uhr 300 s, Trollkids Tempo 2,4, Wallet bremst auf 80 %, Teller 6/8 mit Limit 12/14).
- **Stefan mit Taschenrechner:** eigener Gegnertyp `m10-stefan` mit eigenem Bild (die gemeinsame Figur `art/q-bernd.png` gelesen und
  ein Rechner in die freie Hand gemalt). In den anderen Missionen steht der gemeinsame `stefan`.
- **Keine Zeitgrenze** außer der Müllabfuhr; keine Mission verlangt Ort oder Uhrzeit.

## Notausgang

Ein Block in `js/quest/schritte.js` (`jahr:m10-uptober-a`, Funktion `tipp`): Ist nur der Rüther gewählt, den die Spur führt, gilt ein Tipp genau aufs
Ziel dem Ziel, auch wenn ein anderer Rüther davorsteht. Test: `m10-uptober-a-anzeige.test.mjs`. Sonst keiner: Alle Mechaniken sind Missionsdaten vorhandener Bausteine (Weck-Leiste, Suchen mit Fallen, Ofen-Uhr, Zurücksetzer, Abnehmen,
Takt, Verwarnungen mit Speicherpunkt, `fuse`, `closable`, umgekehrte Flucht `stalks`, Teller-Mechanik, fünf Rüther, `dark`).

## Im Browser ansehen (ist nicht geschehen: laut Auftrag keine Browser-Werkzeuge)

Immer `?debug=1&slot=7&date=…`, vorher im Debug-Menü „Alle Rüthers fangen“. Event-Screen über das Banner auf der Karte.

1. `date=2027-09-30T12:00`: kein Banner, kein Event. `date=2027-10-01T12:00`: Event „Uptober“ mit nur „Kursalarm um 3 Uhr“.
2. `date=2027-10-20T12:00`: alle vier Uptober-Missionen starten und ansehen:
   - Kursalarm: Karte dunkel mit Lichtkreis, helle Dielen erkennbar, Leiste „Zzz“ steigt bei „KNARZ!“, Hildegard schläft im Bett,
     Micha mit Takt-Anzeige; Scheitern zeigt „Junge, es ist drei Uhr!“. Der Hof ist gepflastert (Platten), Schränke statt Tannen.
   - Seed-Phrase: gelbe Dosen an den Wänden aller Zimmer, Zähler x/24, Uhr oben heißt „Müllabfuhr: …“, Mülltonne im Hof unten links
     (die Ofen-Anzeige der Engine sitzt als Kästchen über der Tonne und raucht kurz vor Schluss: ansehen, ob das stört).
   - Steuererklärung: Stefan trägt den Taschenrechner, Ordner und sechs Verstecke, Zähler x/4, „Erwischt n/3“.
   - HODL: Worringen mit Backsteinhäusern, Laub auf dem Pflaster (die Schneereste der Kachelart sind umgefärbt: prüfen, dass es nach
     Laub aussieht), Gartentore in den Gassen lassen sich antippen und schließen, Viktor läuft sofort los.
3. `date=2027-10-25T12:00`: Uptober weg, „Halloween“ mit „Süßes oder Saures“ (Kürbisse als Deckung, Trollkids als Gespenster mit Kappe).
4. `date=2027-10-27T12:00`: „Hildegards Hexenküche“: lila Tapete, Kürbislaternen statt Schränken, Team-Wahl bis 4 ohne Hildegard,
   Tellerzähler, „Nachschlag! +1 Teller“.
5. `date=2027-10-28T12:00`: keine neue Mission.
6. `date=2027-10-31T12:00`: Finale gesperrt mit „Erst Süßes verteilen und die Suppe loswerden.“; nach beiden Missionen startbar mit
   fünf Rüthern. Schanze bei Nacht: Laternen hell, Absperrgitter, Stehtische dampfen (Kachelart Stehtisch); nach dem Erfolg
   Ergebnis mit „Halloween: alles geschafft“ und „Rüther nach Wahl“.
7. Ergebnis-Screens: Kulissen `bg-haus`, `bg-hexenhaus`, `bg-worringen`, `bg-spuk`, `bg-schanze`.

## Geprüft

`node --test "test/jahr/m10-uptober-a-*.test.mjs"`: 24 Tests. Karten jeder Variante (dicht, Türen, Erreichbarkeit, kein abgeschnittener
Boden, Start außer Sicht bei acht Startlagen), Malen jeder Karte mit der echten Malroutine ohne Browser, je Mission beide Varianten mit
drei Seeds bis zum Erfolg (Bot, der sich erwischen lässt; Spielzeiten Kursalarm rund 80 s, Seed-Phrase 155–175 s, Steuererklärung
140–315 s, HODL 105–115 s, Süßes 70–115 s, Hexenküche 95–115 s, Finale 215–470 s), die Mechanik jeder Mission (Weck-Leiste und
Scheitern, 24/9/1 Dosen und Uhr, Zurücksetzen und Abnehmen, Tor hält Viktor auf, Speicherpunkte, Nachschlag und Limit, Laternen
live), Termine je Datum, Besetzung, Belohnungen mit echtem Spielstand.

## Ungeprüft

- Alles Sichtbare (Farben der fünf Schauplätze, eigene Kachelmaler, Lesbarkeit der Dielen im Dunkeln, Sprites in Spielgröße,
  Kulissen): kein Browser.
- Schwierigkeit mit Menschenhand. Der Bot ist stur; ob die Dielen-Werte, die 300 s der Müllabfuhr und das Tempo der Verfolger
  Spaß machen, muss gespielt werden.
- Varianten `rakete`/`halloween` und das Feuerwerk hängen an B (siehe Annahmen).
- Ein gemeinsamer Test schlägt unabhängig von dieser Arbeit fehl: `test/jahr/rahmen.test.mjs` „Ordner: jeder Monat hat seine
  Dateien …“ meldet `docs/jahr/auftrag-monat.md` (die Datei kam mit dem gemeinsamen Commit 77440c2 und passt nicht auf das Muster
  des Tests). Nicht angefasst.
