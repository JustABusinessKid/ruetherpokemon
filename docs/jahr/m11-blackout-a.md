# Blackout (m11-blackout), Agent A: Missionen

## Annahmen über den Partner

- Nur Kennungen aus der Tabelle „Feste Kennungen“: Missionen `m11-werk-mitte`, `-haspe`, `-hohenlimburg`, `-boele`, `-eilpe`,
  `-wehringhausen`, `-worringen`, `m11-licht-an`, `m11-kerzen`, `m11-farm`, `m11-aggregat`, `m11-mms`, `m11-kommune`; Variante
  `grubenlampe` (Kapitel-Belohnung); Inventar `batterie` (Belohnung der Nebenmissionen, Anzeige „Batterien“).
- Keine weitere Kennung von B wird gebraucht. Solange B die Variante `grubenlampe` nicht angelegt hat, vergibt der Rahmen den
  legendären Rüther ohne Variante (Test prüft beide Fälle).
- A liest `c.inv('batterie')` (nur lesen): Wer mindestens eine Batterie im Inventar des Monats hat, spielt jede Mission mit der
  Taschenlampe statt mit dem Handy-Licht. Verbraucht B alle Batterien, ist es wieder das Handy-Licht. A bucht dabei nichts ab.
- „Stadtteil für beide am Netz“ (`state.json`), Lichtradius und Farbstufen, die Szene am 1.11., die Farb-Rückkehr nach dem Finale
  und die Stromrechnung mit der Dosenbier-Sperre gehören B. B erfährt alles über `c.done('<mission>')` bzw. das Ereignis `quest`.

## Was gebaut ist

| Planpunkt | Datei | Kennung |
|---|---|---|
| Sieben Infiltrationen „Leistung hochdrehen“, je drei Regler auf Sollwert, Besetzung laut Plan | `js/jahr/m11-blackout/a/werke.js` | `m11-werk-mitte` (Christian + Micha), `m11-werk-haspe` (Viktor), `m11-werk-hohenlimburg` (Hildegard + Ramona), `m11-werk-boele` (Micha), `m11-werk-eilpe` (Christian + Viktor), `m11-werk-wehringhausen` (Ramona), `m11-werk-worringen` (alle fünf, `units: 5`) |
| Regler: zu lange gedreht = Überlast, Alarm, Regler fällt zurück | `a/bau.js` `regler()` (Engine-Baustein `hold`) | Zeichen `a b c` je Werk |
| Wachen und Kameras mit Taschenlampenkegeln | `missionen.js` (Schauplätze mit `cone: '#F2C94C'`), `a/bau.js` `kamera()` (Zone im Takt, roter Lichtfleck) | Gegnertyp `m11-wache`, Zeichen `v w` |
| Steigende Schwierigkeit: mehr Wachen, Hunde, Bewegungsmelder, Stefan als Saboteur | `a/werke.js`, `missionen.js` | `m11-hund` (bellt) ab Hohenlimburg, `melder()` Zeichen `m n` ab Boele, `stefan` mit `resets` ab Eilpe (Wehringhausen `resetAfter` 90 s, Worringen 60 s) |
| Haspe: Wachen fliehen vor dem Geruch | `a/werke.js` | Wachen mit `blocker` besetzen die Regler, Lüftungsanlage `l` mit `clears` |
| Boele: Kameras mit PS3-Controller hacken | `a/werke.js` | Spinde `x` (suchen, `gives: 'controller'`), Kameras `v w` mit `needs: 'controller', keep` |
| Worringen: alle, mit der Schanze als Ziel | `a/werke.js` | viertes Ziel `z` „Abgang Schanze“ |
| Fünf Nebenmissionen, bringen Batterien | `a/neben.js` | `m11-kerzen` (Viktor, 2), `m11-farm` (Christian, 2), `m11-aggregat` (Micha, 3), `m11-mms` (Ramona, 2), `m11-kommune` (1 bis 3 Rüther, 3) |
| Finale „Licht an“ am 27.11. im Hauptumspannwerk, alle sieben Werke nötig, Farm fährt hoch | `a/finale.js` | `m11-licht-an` (Uhr `oven` als Last der Farm, Lastabwurf `o`, Schlüssel `x`, Tür `L`, Stefan als `blocker`, Durchsage `d`, Abgänge `a b c`, Hauptschalter `h`) |
| Quests im Dunkeln (Plan Nummer 6) | `a/bau.js` `DUNKEL`, `HANDY`, `TASCHENLAMPE`, `lampe` | Engine-Baustein `light` an allen 13 Missionen, Batterien `e` auf jeder Karte |
| Termine: ab 3.11. alle drei Tage ein Werk | `missionen.js` `events[0].missions` | 3., 6., 9., 12., 15., 18., 21.11.; Nebenmissionen 1., 5., 10., 14., 20.11.; Finale 27.11. |
| Belohnungen: Missionen je 4.000, Finale 12.000, alle sieben Werke = legendärer Grubenlampen-Rüther | `missionen.js` | Event `m11-blackout`, Kapitel `netz` (Belohnung), `zuhause`, `lichtan` |
| Gegnertypen | `missionen.js` | `m11-wache`, `m11-hund`, `m11-monteur`, `m11-kommunarde`; dazu die vorhandenen `stefan`, `christian`, `hildegard`, `viktor`, `micha`, `ramona` mit eigenen Sprüchen je Mission |
| Schauplätze mit Kachelmaler | `missionen.js` | `m11-werk` (Trafo), `m11-keller` (Mining-Rig), `m11-haus` (Kerzen) |
| Grafik | `art/jahr/m11-blackout/a/zeichnen.py` | 20 Gegenstände, 3 Figuren (`q-hund`, `q-monteur`, `q-kommunarde`), Kulissen `bg-werk.png`, `bg-kerzen.png` |
| Tests | `test/jahr/m11-blackout-a-karten.test.mjs`, `-regeln.test.mjs`, `-anzeige.test.mjs`, `-hilfe.test.mjs` (nur Hilfen, keine Tests) | Karten-Prüfung aller 26 Varianten, je Mission drei Durchläufe bis zum Erfolg, Termine, Freischaltung, Belohnungen, Regeln |

Jede Karte hat zwei Varianten, mindestens zwei Wege, eine Ablenkung (`s`, Knall nach 3 s), zwei Fundstücke mit Spruch (`f`, `g`),
Batterien. Rauswurf und Speicherpunkte gibt es seit dem Umbau nicht mehr.

## Umbau auf Führung (23.12.2026)

Alle 13 Missionen sagen jetzt oben, was dran ist und wo, die goldene Spur führt hin (`leite`, `reglerPlan`, `suchPlan` in `a/bau.js`, darunter
`js/quest/schritte.js`). Gesucht wird weiter selbst: Die Spur endet im Raum, nicht am richtigen Schrank. Räume tragen Namen (`labels`), Regeln
kommen als Tipp, wenn man sie braucht (`TIPP`), das Briefing hat höchstens drei kurze Sätze und einen Satz Aufgabe. Erwischt kostet höchstens
3,5 s je Gespräch.

- **Haspe:** erst die Lüftung, dann die Regler. **Boele:** Controller, dann je Regler erst seine Kamera; Kameras 6 s aus, 4 s an, je Variante eine Streife weniger.
- **Eilpe:** Trafohalle zuletzt, steht Stefan dort, sagt die Anzeige „warten“. **Wehringhausen und Worringen:** Leiste „Stefan kommt in … s“
  (`STEFANUHR`), Frist 90 s statt 60 s bzw. 60 s statt 40 s.
- **Worringen:** Ramona zur Schanze, Christian, Micha und Hildegard je an einen Regler, dann drehen alle (`AUFSTELLUNG`).
- **Farm:** Die Kabeltrommel reicht für alle drei Stränge, Hildegard zieht höchstens zweimal. **Kerzen:** Hildegard sitzt in der Küche.
- **Finale:** Schlüssel, Durchsage, Abgänge West, Ost, Nord, Tür, Hauptschalter; wird die Last knapp, führt die Spur zum Taster (`LICHTPLAN`).
- **Posten**, die einen Regler oder Schrank dauernd im Blick hatten, schauen woanders hin. Die Kommune hat nachts eine Streife weniger.

## Eigene Entscheidungen

- **Reihenfolge der Werke** wie im Plan aufgezählt (Mitte, Haspe, Hohenlimburg, Boele, Eilpe, Wehringhausen, Worringen), in dieser
  Reihenfolge steigt die Schwierigkeit. **Termine der Nebenmissionen:** 1., 5., 10., 14. und 20.11.
- **Batterien je Nebenmission:** 2, 2, 3, 2, 3 (zusammen 12), einmalig beim ersten Erfolg. Sats auch dort 4.000.
- **Grubenlampen-Rüther** als „Rüther nach Wahl“ (`id: 'choice'`). Es gibt keine weitere Abschlussbelohnung (kein `final`), weil der
  Plan keine nennt.
- **Finale:** freie Wahl von einem bis fünf Rüthern (`units: 5`). Die Uhr läuft 210 s, jeder Lastabwurf bringt 60 s (25 s Sperre).
  Stefan sitzt am Hauptschalter und geht nach der Durchsage „Bulletproof Coffee am Tor“.
- **Freischaltung des Finales je Spieler:** `needs` verlangt die sieben Werke im eigenen Spielstand. Hat der andere Spieler ein Werk
  geschafft, ist der Stadtteil laut Plan für beide am Netz, das Finale bleibt für einen selbst aber gesperrt, bis man das Werk auch
  gespielt hat. Der Rahmen kennt für `needs` nur den eigenen Stand; ich habe ihn dafür nicht geändert.
- **„Wachen fliehen vor dem Geruch“** als einmaliger Moment statt als Dauerwirkung: Die Wachen stehen an den Reglern, die
  Lüftungsanlage verteilt Viktor, alle Wachen bis auf zwei verlassen das Werk.
- **Kameras und Bewegungsmelder** sind Objekte mit Zone im Takt (roter bzw. gelber Lichtfleck), keine Gegner mit Kegel: Ein Gegner,
  der nicht laufen kann, bleibt in der Engine beim Nachsehen hängen.
- **Zahlen:** Handy-Licht Radius 4,2 Kacheln und 150 s Gehzeit, Taschenlampe 5,8 und 260 s, Batterien auf der Karte laden 90 s nach;
  Regler 5 bis 6 s drehen, Fenster zum Loslassen 3,0 s (Mitte) bis 2,3 s (Worringen).
- **Sichtweite im Haus:** `sight: 1.5` in den Nebenmissionen, weil die Rüther als Hindernis im Dunkeln sonst nur 2 bis 3 Kacheln sehen.
- **Keine Event-Fähigkeit** im November: Der Plan nennt keine.
- **Nebenmissionen ausgestaltet** (der Plan nennt je einen Satz): Kerzen = zwei Pakete in die Küche tragen; Farm = drei Stränge mit
  Verlängerungskabel einstecken, Hildegard zieht einen wieder; Aggregat = drei Netzteile zur Werkbank, Ramona nimmt sie für den Sale
  ab; M&Ms = drei Tüten retten, Hildegard nimmt sie ab; Kommune = Hauptsicherung suchen und hinaustragen, Stefan nimmt sie ab.

## Notausgang

Vier Stellen, alle mit `jahr:m11-blackout-a` markiert, allgemein, geprüft in `test/jahr/m11-blackout-a-anzeige.test.mjs`:

| Datei | Was | Warum |
|---|---|---|
| `js/quest/schritte.js`, `schritt` | Zonen von Kameras und Meldern zählen für den Weg wie Blickkegel | Die Spur führte mitten durch den Lichtfleck |
| `js/quest/schritte.js`, `male`, und `js/quest/view.js`, Zeichenreihenfolge | In dunklen Missionen (`st.dark`) malt die Führung Spur und Ring auf die Ebene `dunkel` | Die Spur lag unter der Dunkelheit und war außerhalb des Lichtkreises weg |
| `js/quest/spur.js`, `malSpur({ dunkel })` | Jeder Tritt glimmt | Auf Schwarz wirkten die Abdrücke aufgeklebt |
| `test/anzeige.mjs` | `maxUnits: m.units` | Missionen für fünf spielte der Testspieler nur zu dritt |

## Im Browser ansehen

Mit `?debug=1&slot=7` und „Alle Rüthers fangen“, jeweils Event-Screen „Blackout“:

1. `&date=2027-11-01T12:00`: nur „Kerzen für Hildegard“ sichtbar. Starten: Karte dunkel bis auf den Lichtkreis, Leiste „Handy-Akku“,
   gelbe Kegel bei Christian und Micha, Rig-Reihen im Keller (Kachelmaler), Kulisse des Ergebnisses.
2. `&date=2027-11-03T12:00`: „Umspannwerk Mitte“ dazu, Besetzung Christian und Micha ohne Wahl. Regler drehen und loslassen, einmal
   zu lange drehen (ÜBERLAST), Kamera im Hof (roter Lichtfleck im Takt), Trafos als Deko.
3. `&date=2027-11-12T12:00`: Haspe (Lüftungsanlage, Wachen laufen zum Tor), Hohenlimburg (Hunde, Bellen), Boele (Spinde, Kamera
   hacken, Bewegungsmelder).
4. `&date=2027-11-21T12:00`: Eilpe, Wehringhausen (Stefan dreht runter), Worringen mit fünf Einheiten; „Stefans Kerzenkommune“
   mit Team-Wahl bis drei, „Das Aggregat“, „Die M&Ms überleben alles“ (Schauplatz Wohnung mit Kerzen).
5. `&date=2027-11-27T12:00`: „Licht an“ steht gesperrt mit dem Text „Erst müssen alle sieben Umspannwerke wieder laufen.“ Nach den
   sieben Werken: Finale starten, Uhr „Farm: fährt hoch“, Lastabwurf, Schlüsselkasten, Durchsage, Hauptschalter. Nach dem siebten
   Werk kommt „Rüther nach Wahl“.
6. `&date=2027-11-28T12:00`: Event ist weg.

Dabei besonders ansehen: Lesbarkeit im Dunkeln (Lichtkreis 4,2 Kacheln, Objekte außerhalb bleiben sichtbar), Größe und Bild der
neuen Figuren und Gegenstände, ob der Lichtfleck der Kameras deutlich genug ist.

## Geprüft und ungeprüft

- `test/jahr/m11-blackout-a-anzeige.test.mjs`: Ein Spieler, der nur der Anzeige folgt, schafft alle 26 Varianten mit je sechs Startwerten, mit
  Obergrenzen für Zeit und Erwischtwerden.
- Im Browser (375 px) lief dasselbe Vorgehen mit echten Zeiger-Ereignissen auf der Zeichenfläche durch alle 26 Varianten bis zum Erfolg.
- Ungeprüft: Menschen, die die Missionen nicht kennen, ein echtes Handy (Helligkeit der Spur bei Tageslicht) und das Zusammenspiel im Koop.
