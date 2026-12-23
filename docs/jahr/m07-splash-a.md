# Hagener Summer Splash (m07-splash), Agent A: Missionen

Stand: alle sieben Missionen des Plans gebaut, mit der echten Engine durchgespielt (Tests), nicht im Browser angesehen (keine
Browser-Werkzeuge erlaubt).

## Annahmen über den Partner (Agent B)

- Variante `splash` (Tabelle „Feste Kennungen“): Kapitel 1 vergibt einen epischen, der Abschluss einen legendären Rüther mit
  `skin: 'splash'`. Solange B sie nicht angelegt hat, vergibt der Rahmen die Rüther ohne Variante.
- Inventar `bombe` und `schirm` (Tabelle „Feste Kennungen“): Missionen und Kapitel legen Material hinein (`give`), Anzeigenamen
  „Wasserbomben“ und „Schirme“. B liest es über `api.inv`.
- B darf für Erfolge alle sieben Missions-Kennungen in `c.done()` nennen: `m07-rutsche`, `m07-sale`, `m07-nass`, `m07-bierdusche`,
  `m07-aqua`, `m07-tretboot`, `m07-splash`. Keine weitere Kennung von B wird gebraucht (keine Arena-id, kein Teilfenster).
- Neu von mir, falls B sie nennen will: Event `m07-fest`, Kapitel `aufbau`, `hagen`, `see`, `eroeffnung`.

## Was gebaut ist

| Planpunkt | Datei | Kennung |
|---|---|---|
| 1.7. Die Rutsche: Hildegard und Micha, 4 Abschnitte festmachen, Nachbarn parken drauf | `js/jahr/m07-splash/a/rutsche.js` | `m07-rutsche`, 30×50, Varianten `waschtag`, `feierabend` |
| 5.7. Wasserpistolen-Sale: Micha verkauft 50 Wasserpistolen, bevor Ramona alle kauft | `a/sale.js` | `m07-sale`, 38×24, `vormittag`, `schlussverkauf` |
| 10.7. Nicht nass werden: Viktor solo, Banden in jeder Straße, trocken durch die Stadt | `a/nass.js` | `m07-nass`, 73×51, `mittag`, `ferien` |
| 15.7. Die Bierdusche: Christian, 70 Dosenbier, Schaumkanone, Hildegard will Wasser | `a/bierdusche.js` | `m07-bierdusche`, 40×28, `vormittag`, `kaffeezeit` |
| 20.7. Aqua-Kieser: Stefan, Hengsteysee, Tretboote klauen, bevor er sie belegt | `a/aqua.js` | `m07-aqua`, 46×28, `vormittag`, `abendkurs` |
| 25.7. Tretboot-Rennen: Quest-Rennen auf dem Hengsteysee, Adolf gegen BTC | `a/tretboot.js`, Notausgang unten | `m07-tretboot`, 72×42, `flaute`, `gegenwind` |
| 31.7. Finale Der große Splash: Ordnungsamt hinhalten, bis Hildegard unten ist | `a/splash.js` | `m07-splash`, 30×50, `eroeffnung`, `verstaerkung` |
| Kapitel, Termine, Freischaltung, Belohnungen | `js/jahr/m07-splash/missionen.js` | Event `m07-fest` |
| Gegnertypen | `a/gegner.js` | `m07-nachbar`, `m07-kid`, `m07-ramona`, `m07-schwan`, `m07-dlrg`, `m07-kursler`, `m07-stefan`, `m07-stefan-boot`, `m07-dlrg-boot`, `m07-rutscherin` |
| Schauplätze mit eigenen Kachelmalern, Kulissen | `a/themen.js` | `m07-strasse`, `m07-stadt`, `m07-garten`, `m07-see` (der Sale nutzt das vorhandene `pcsale`) |
| Karten-Baukasten | `a/bau.js` | `plan()`, `A()`, `BASIS` |
| Grafik: 38 Figuren und Gegenstände (64×64), 4 Kulissen (1280×720) | `art/jahr/m07-splash/a/splash_a.py` und die PNGs daneben | Aufruf `python -B art/jahr/m07-splash/a/splash_a.py` |

**Umbau „verständlich“ (Dezember 2026):** Alle sieben Missionen haben eine Führung (`regie: fuehrung(…)`: Spur, Schritttext, Hinweise im
Moment), gemeinsame Helfer in `a/bau.js` (`holBring`, `rivale`, `meide`, `imTakt`, `traeger`). Kein Rückwurf mehr (`strikes` und Speicherpunkte
sind weg). Test nur nach der Anzeige: `test/jahr/m07-splash-a-anzeige.test.mjs`. Zeiten unten sind der Stand danach; Wettläufer starten so
spät, dass Tippen auf einem 375-px-Schirm (ein Tipp je 1,5 s, nur sichtbare Ziele) reicht.

So spielen sich die Missionen (alle `nofight`, keine Zeitgrenze, Ende mit dem Ziel, je zwei Fundstücke mit Spruch):

- **Die Rutsche** (Hildegard und Micha fest): Heringe aus Hildegards Garage, vier Abschnitte, alle gleichzeitig. Ein Nachbar auf seiner
  Runde parkt jeden festen Abschnitt wieder zu (`resets`), ein zweiter besetzt einen Abschnitt (`blocker`): Türklingel lockt ihn weg
  (`fuse`), ein Halteverbotsschild vom Anhänger am Laternenmast vertreibt ihn ganz (`clears`).
- **Wasserpistolen-Sale** (Micha solo): fünf Kunden, je ein Zehnerkarton aus dem Lager (= 50). Ramona ist Wettläuferin mit echtem
  Gesicht (`m07-ramona`, langsam): an der Kasse angekommen = gescheitert. Hebel: die zwei Durchgänge schließen (`closable`), dann muss
  sie im Zickzack durchs Lager (mindestens 10 s später, meist deutlich mehr); Ladendetektiv und Kunden halten sie auf; Durchsage.
- **Nicht nass werden** (Viktor solo): Leiste „Nass“ (`meter`). Zehn Banden an jeder zweiten Kreuzung und Rasensprenger im Volkspark
  spritzen im Takt (Zonen). Kinder auf Streife und ein Verfolger (`stalks`) halten ihn kurz auf und machen ihn etwas nass. Unter jeder
  Bushaltestelle trocknet er ganz ab; eine Bande allein (0,25/s, 3 s) macht nie ganz nass. Eiswagen als Ablenkung.
- **Die Bierdusche** (Christian solo): sieben Zehnerpacks (= 70 Dosen) in die Schaumkanone, an der Kanone „Stehenbleiben mit Gefahr“
  (`hold`, zu lange = Überdruck). Hildegard nimmt Bier ab (`confiscate`), Ramona, Micha und Viktor stehen als Gäste im Weg (echte
  Gesichter). Radio als Ablenkung.
- **Aqua-Kieser** (1 bis 3 Rüther): Schlüssel suchen (fünf Kästen, zwei Treffer), vier Boote losschließen. Fürs Brot kommt der Schlüssel
  zurück in den Kasten (`darf`), sonst säße einer allein fest. Ein Schwan besetzt ein Boot (die Führung meidet so lange seinen Steg): Brot an die Futterstelle (zieht ab) oder werfen (kurz abgelenkt). Stefan (`m07-stefan`, gleiche Figur wie der gemeinsame
  Stefan) ist Wettläufer zur Anmeldung; Kursteilnehmerinnen halten ihn auf, die Kursglocke ruft sie in seinen Weg.
- **Tretboot-Rennen** (ein Rüther im Boot, `vehicle` auf dem Wasser): zehn Bojen in freier Reihenfolge, bevor Stefan im Schwanenboot
  am Zielufer ist. Schwäne, DLRG-Boot, Algen und Fontänen (Zonen mit `hold`).
- **Der große Splash** (1 bis 4 Rüther ohne Hildegard): Durchhalten 140 s (`survive`), so lange rutscht Hildegard sichtbar die Plane
  hinunter. Die Geduld des Ordnungsamts läuft als Ofen-Uhr (60 s, jede Lieferung +28 s, jede der drei Stellen danach 20 s Pause);
  zwei bzw. drei Streifen nehmen Getragenes ab.

Event `m07-fest`: Kapitel Aufbau (Rutsche, Sale), Ganz Hagen wird nass (Nass, Bierdusche), Am Hengsteysee (Aqua, Tretboot),
Eröffnung (Splash). Termine 1., 5., 10., 15., 20., 25. und 31.7.; vorher ist eine Mission nirgends zu sehen. Das Finale ist gesperrt,
bis „Die Rutsche“ geschafft ist.

## Eigene Entscheidungen (im Plan nicht festgelegt)

- **Belohnungen:** je Mission 4.000 Sats (Wiederholen 400), Finale 12.000 (1.200), wie bei Krämers und Weihnachten. Einmalig je
  Mission Material fürs Wasserbomben-System: Rutsche, Sale, Bierdusche, Tretboot je 3 Bomben; Nass und Aqua je 1 Schirm. Kapitel:
  Aufbau = epischer Splash-Rüther (Zufall), Hagen = 1 Schirm und 2 Super-Münzen, See = 5 Bomben. Abschluss = legendärer
  Splash-Rüther nach Wahl. Der Plan sagt „Bomben bringen Fänge und Stops, Schirme bringen Arenasiege“; die Missionen legen eine
  kleine Menge dazu, weil die Tabelle „Feste Kennungen“ `bombe` und `schirm` als `give` von A vorsieht.
- **Besetzung:** Sale Micha solo, Bierdusche Christian solo (der Plan nennt nur sie), Aqua freie Wahl 1 bis 3, Tretboot genau ein
  Rüther (ein Boot; so plant jeder seine Strecke selbst, mehrere Boote hätten das Rennen auf 15 s verkürzt), Finale 1 bis 4 ohne
  Hildegard.
- **Freischaltung:** nur das Finale hängt an der Rutsche. Das Tretboot-Rennen hängt bewusst nicht an Aqua-Kieser, damit die
  Rennen-Liste der Lobby nur vom Datum abhängt.
- **Kartengrößen, Gegnerzahlen, alle Zeiten** (Ramonas und Stefans Start, Takt der Banden, Geduld des Ordnungsamts): so eingestellt,
  dass ein Bot, der stur arbeitet und sich erwischen lässt, knapp gewinnt. Dauer der Bots: Rutsche rund 1 min, Sale 2 min, Nass 1 min
  (kennt den Weg), Bierdusche 3 min, Aqua 1 bis 1,5 min, Tretboot 1 min, Finale 2:20 min fest.
- **Nicht nass werden:** Die Banden sind Zonen an festen Plätzen (im Takt), weil die Engine Nässe nur über Zonen kennt; laufende
  Kinder stellen Viktor (ein Treffer macht +0,15 nass, nie bis zum Scheitern).
- **Sale:** Ramona ist langsam (drei Einkaufswagen) und startet nach 125 bis 130 s. Verkauft wird kartonweise (Anzeige 0/5), nicht
  50 einzelne Handgriffe.
- **Aqua-Kieser und Rennen:** eigener langsamer Stefan-Typ statt des gemeinsamen `stefan`, weil der gemeinsame Typ mit 2,3 Kacheln/s
  in elf Sekunden am Ziel wäre. Sprüche nur über Kurs, Kollektiv, Kieser und Kaffee.
- **Finale:** Die Rutschzeit ist eine feste Zeit (`RUTSCHZEIT`), keine Abfrage von Hildegards Position; der Test prüft, dass sie
  dann unten ist. Lärm in ihrer Nähe (Fähigkeiten der Spieler) kann sie kurz von der Plane locken, das Ende kommt trotzdem nach 140 s.
- **Keine Event-Fähigkeit:** Der Plan nennt für den Juli keine.
- **Legenden-Zeichen:** `k` und `i` sind nirgends benutzt (die Autoren-Anleitung reserviert sie für Diele und Eis).

## Notausgang-Blöcke (Änderungen außerhalb der eigenen Dateien)

Grund für beide: Der Plan verlangt das Tretboot-Rennen als Quest-Rennen zweier Spieler („Adolf gegen BTC“, wie im Mai „als
Quest-Rennen-Modus, den es schon gibt“). Die Lobby bot nur die Haunebu-Missionen an, und der Rahmen hat dafür keinen Erweiterungspunkt.
Mai (`m05-rennen`) und September (`m09-kanu`) brauchen dasselbe: Ihre Missionen müssen nur das Feld `lobby` tragen.

1. **`js/lobby.js`**, Block Zeilen 63–71, dazu zwei Import-Zeilen (5, 6) und zwei geänderte Zeilen (103 `cleanStart`, 173
   `questMission`), alle mit `jahr:m07-splash-a` markiert. Allgemein und datengesteuert: Jede Event-Mission mit
   `lobby: ['JJJJ-MM-TT', 'JJJJ-MM-TT']` (erster und letzter Tag) steht in diesem Zeitraum zusätzlich in der Rennen-Liste
   (`raceExtra()`), nie im Koop; außerhalb ist sie unsichtbar und auch per start-Nachricht nicht zu erzwingen. Ohne solche Missionen
   verhält sich die Lobby wie vorher (`test/lobby.test.mjs` läuft unverändert durch).
2. **`js/app.js`**, Block Zeilen 1612–1617 in `endTogetherQuest`: Ein Rennen mit einer Monats-Mission bucht über
   `JAHR.finishMission` (Erstbelohnung, Kapitel, Abschluss) statt nur über `questResult`, das sonst den ersten Erfolg verbraucht hätte.
   Für alle anderen Missionen unverändert.

Test: `test/jahr/m07-splash-a-event.test.mjs` (Liste und Start an sieben Zeitpunkten, kein Koop, Sieger nach Zeit, Buchung, beide
Blöcke vorhanden, kein Monat im Code der Lobby).

Nicht geändert: `sw.js` (nicht erzeugt, nicht committet), `docs/jahr-2027.md`, `css/jahr/m07-splash-a.css` (bleibt leer: A braucht
keine eigene CSS).

## Im Browser ansehen

Jeweils `?debug=1&date=…&slot=7`, PIN-Merker setzen, im Debug-Menü „Alle Rüthers fangen“, Handybreite.

1. `date=2027-06-30T12:00`: kein Banner, kein Event, nichts vom Juli.
2. `date=2027-07-01T12:00`: Banner und Event-Screen „Hagener Summer Splash“, nur „Die Rutsche“ (feste Besetzung Hildegard und Micha).
   Starten: blaue Plane mit gelbem Saum in der Straßenmitte, Vorgärten, parkende Autos ohne Schnee, Mülltonnen. Hering holen, Abschnitt
   festmachen, zusehen, wie der Nachbar ihn zuparkt; Klingel und Halteverbot ausprobieren.
3. `date=2027-07-05T12:00`: Sale. Türen antippen (zu/auf), Ramona läuft nach gut zwei Minuten vom Eingang los; mit beiden Türen zu nimmt sie den Weg
   durchs Lager.
4. `date=2027-07-10T12:00`: Nass. Leiste „Nass“ oben, blaue Kreise der Banden im Takt, Abtrocknen unter der
   Bushaltestelle, Ziel-Rand vor dem PC Sale.
5. `date=2027-07-15T12:00`: Bierdusche. Auto als Startbild, „WEG DA!“ an der Kanone, Überdruck, Hildegard nimmt Bier ab.
6. `date=2027-07-20T12:00`: Aqua. Stege aus Bohlen, Boote im Wasser (Wasser unter den Booten, kein grüner Fleck), Schwan, Brot werfen,
   Futterstelle.
7. `date=2027-07-25T12:00`: Tretboot. Boot unter dem Rüther, Fahrt übers Wasser, Stefans Schwanenboot. Danach Profil → „Zusammen
   spielen“ → Rennen: „Tretboot-Rennen“ steht in der Liste (am 24.7. und am 1.8. nicht). Zwei-Fenster-Test (`?slot=1` und `?slot=2`):
   Rennen starten, beide Ergebnis-Screens, Sieger-Bonus, im Event-Screen ist die Mission danach geschafft.
8. `date=2027-07-31T12:00`: Finale gesperrt ohne Rutsche, danach offen; Team-Wahl bis vier ohne Hildegard. Leiste „Ordnungsamt: …“,
   Hildegard rutscht mit echtem Gesicht die Plane hinunter und ist beim Erfolg unten. Abschluss: „Rüther nach Wahl“.
9. `date=2027-08-01T12:00`: Event weg, Material und Rüther noch da.
10. Ergebnis-Screens: vier neue Kulissen (`bg-rutsche`, `bg-stadt`, `bg-garten`, `bg-see`).

## Ungeprüft

- Alles Sichtbare im Spiel: Die statischen Karten habe ich mit einem Ersatz-Canvas in Node gerendert und angesehen (Böden, Plane,
  Stege, Häuser, Objekte an ihrem Platz), aber nie die laufende Ansicht: Zonen-Kreise, Leisten, Fahrzeugbild, Türen, Sprechblasen,
  Team-Wahl mit vier Rüthern, Kapitel-Karten.
- Das Quest-Rennen mit zwei echten Geräten: geprüft sind Liste, Startprüfung und Buchung, nicht die Lobby-Oberfläche und nicht die
  Verbindung. In der Lobby lassen sich weiter bis zu drei Rüther wählen, es fährt nur der erste (`units: 1`).
- Schwierigkeit für Menschen: Durchgespielt sind alle Missionen und Varianten auf 375 px mit Tipp-Ereignissen auf Spur und Ziel, aber von
  einem Skript mit beschleunigter Uhr, nicht von einem Menschen.
- Vollständiger Testlauf (`node --test "test/*.test.mjs" "test/jahr/*.test.mjs"`, einmal am Ende): 820 von 821 bestanden. Der eine
  Fehlschlag ist `test/jahr/rahmen.test.mjs` „Ordner …“ wegen `docs/jahr/auftrag-monat.md` (die Datei aus Commit 77440c2 passt nicht
  auf das Namensmuster des Tests); er kommt nicht aus dieser Hälfte, und die Datei gehört mir nicht.
