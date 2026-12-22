# Lichterkrieg mit den Rubberts (m12-lichterkrieg), Agent B: Welt

Fenster 28.11.2027 (1. Advent) bis 6.1.2028. Plan: `docs/jahr/m12-lichterkrieg-plan.md`, Fassung 2. Diese Hälfte baut die Nummern 2
(Ausgangslage), 3 (Lichterduell), 4 (Arena), 5 (Stefan in der Welt), 7 (Varianten), 8 (Wrapped) und 9 (Erfolge). Die Nummern 1
(Adventskalender Jahr 2), 6 (Missionen) und 10 (Belohnungen der Missionen) gehören Agent A.

## Annahmen über den Partner (Agent A)

Alle aus der Tabelle „Feste Kennungen“; nichts davon ist neu erfunden.

- **Missionen** `m12-stromkasten`, `m12-rentier`, `m12-heiligabend`: Die Erfolge „Strom gezapft“, „Rentier platt“ und „Teller wieder los
  (Weihnachtsedition)“ fragen mit `c.done('…')` danach.
- **Termin des Finales:** `m12-heiligabend` hat `from: '2027-12-24'` (Plan: „Finale am 24.12.“). Der Erfolg dazu erscheint im Profil erst
  am 24.12.; `test/jahr/naehte.test.mjs` („Termine“) verlangt nach dem Zusammenführen, dass beide Daten gleich sind.
- **Inventar `deko`:** Eine Einheit ist eine Deko-Kiste = 3 Lichterketten, 1 Rentier, 1 Stern (105 Lichter). Der Sekundentakt leert das
  Inventar ins eigene Deko-Lager, aber nur bis zur letzten Wertung am 23.12. um 18 Uhr. Kisten aus Missionen, die danach gespielt
  werden, bleiben ohne Wirkung im Inventar liegen: `deko` gehört in Missionen mit Termin vor dem 23.12.
- **Varianten** `lichterkette` (alle Rüther, 25 % der Spawns) und `jahr2027` („Rüther des Jahres“, nie wild, Dex-Zeile ab dem 24.12.
  oder sobald einer in der Sammlung steht) sind angelegt; A darf beide in Belohnungen nennen.
- **Adventskalender Jahr 2 (`kalender`):** Erst er leert die Merker von 2026 (`kalenderSync` im Rahmen: Türen, Bescherung, Wichteln).
  Diese Hälfte ruft `api.weihnachtenNeu()` bewusst nicht selbst: Ein zweites Leeren könnte bei einem beschädigten Monatsstand mitten im
  Dezember schon geöffnete Türen löschen. Ohne den Kalender von A gälten Bescherung und Wichteln von 2026 als erledigt (Test in
  `m12-lichterkrieg-b-geruest.test.mjs`).
- Stefan und die Rubberts als Hindernisse in den Missionen kommen aus dem Fundament (`js/jahr/figuren.js`); hier steht nichts dazu.

## Was gebaut ist

| Planpunkt | Wo | Kennung |
|---|---|---|
| Die Rubberts ziehen ins Nachbarhaus | Szene beim ersten Öffnen ab dem 28.11. (`b/system.js` `auftaktHtml`, `tick`), Nachbarhaus als Kartendeko neben Hildegards Haus (`deko`, `ORT`), Mutter Rubbert ruft beim Antippen, Sprüche (`welt.js` `mix`, `news`) | Deko `haus-h`, `haus-r` |
| System Lichterduell: gemeinsam schmücken über die Online-Welt | Rechnung `b/duell.js` (Fach, Nachricht, Rubberts, Wertung, Ergebnis, Stromrechnung, `clean`), Spiel `b/system.js` (`on`, `haengen`, `tick`, `sicht`, `lage`), Screen `b/screen.js` | System-Screen „Lichterduell“, Einstieg `duell`, Online-Art `m12-licht` |
| Deko nur erspielt | `b/system.js` `on.stop/catch/arenaWin`, Kisten im `tick`; `D.QUELLE`, `D.DEKO`. Kein Shop-Artikel, keine Preisregel | Sorten `kette`, `rentier`, `stern` |
| Die Rubberts skalieren mit der Aktivität | `b/duell.js` `RUBBERT`, `nach`, `STUFEN`, `stufe`, `stand` | fünf Stufen |
| Tägliche Wertung um 18 Uhr mit Feed-Meldung | `b/duell.js` `ltag`, `stand`; `b/system.js` `tick` (Toast, `api.online.feedEinmal('w<Lichtertag>', …)`) | – |
| Sieger am 23.12. = Deko dauerhaft | `b/duell.js` `ergebnis`; `b/system.js` `tick` (Szene, Feuerwerk), `dekoBleibt`; `welt.js` `dekoBleibt` | `sys.ende` |
| Stromrechnung am 2.1. | `b/duell.js` `STROM`, `rechnung`; `b/system.js` `tick`, `rechnungHtml` | `sys.rechnung` |
| Arena „Vorgarten Rubbert“, Boss Vater Rubbert in Lichterkette | `welt.js` `bosses`, `lines`, `arenas` | Arena `m12-vorgarten`, Boss `m12-vater` |
| Attacken Blinkmodus, Aufblas-Rentier, Stromschlag, Küstenbengel-Gutschein, Sicherung raus | `welt.js` `bosses['m12-vater'].charged` (dazu die schnelle Attacke „Kabelsalat“) | – |
| Wut „Synchron zur Musik“ | `welt.js` `bosses['m12-vater'].rage` | – |
| Level 1. bis 4. Advent und Heiligabend | `welt.js` `arenas[0].levels` | – |
| Erfolg „Heller als die Rubberts“ und die drei Missions-Erfolge | `welt.js` `ERFOLGE`, `get achievements()` | `m12-heller`, `m12-strom-gezapft`, `m12-rentier-platt`, `m12-teller-los` |
| Stefan mit Antikonsum-Schild und Steuerbescheiden | `b/system.js` `deko` (Stefan zwischen den Häusern und in der Nähe des Spielers), `tipp`, `PROTEST`, `BESCHEIDE`; `welt.js` `mix.stefan` | Deko `stefan-haus`, `stefan-<x>-<y>` |
| Lichterketten-Varianten 25 %, blinkendes Overlay | `welt.js` `skins`, `css/jahr/m12-lichterkrieg-b.css` | Varianten `lichterkette`, `jahr2027` |
| Rüther Wrapped 2027 | `welt.js` `wrapped` (Ergebnis des Lichterduells, eigener Anteil). Anzeige und die Karten der anderen Monate gibt es schon (`js/silvester.js`, `EXT.wrapped`) | Karten `m12-duell`, `m12-lichter` |
| Gerüst 2026 läuft 2027 wieder | nichts gebaut, nur geprüft: `test/jahr/m12-lichterkrieg-b-geruest.test.mjs` | – |

Dateien: `js/jahr/m12-lichterkrieg/welt.js`, `js/jahr/m12-lichterkrieg/b/duell.js`, `b/system.js`, `b/screen.js`,
`css/jahr/m12-lichterkrieg-b.css`, `art/jahr/m12-lichterkrieg/b/zeichnen.py` mit 30 PNGs, `test/jahr/m12-lichterkrieg-b-arena.test.mjs`,
`-b-duell.test.mjs`, `-b-geruest.test.mjs` (der Stub-Test `-b-welt.test.mjs` bleibt), diese Datei.

### So läuft das Lichterduell

- **Deko** kommt nur aus dem Spielen: jeder Stop eine Lichterkette (10 Lichter), jeder dritte Fang ein Rentier (25), jeder Arenasieg
  ein Stern (50), ein Sieg im Vorgarten Rubbert zwei, dazu die Deko-Kisten der Missionen. Sie liegt erst im eigenen Lager.
- **Aufhängen** im Screen (je Sorte oder alles): eine einzige signierte Nachricht `m12-licht` `{ kette, rentier, stern }`, höchstens
  99/40/20 Stück je Nachricht. Das Fach in `state.json` ist `{ sum, von: { spieler }, tage: { lichtertag: Lichter } }`. Ohne Online-Welt
  läuft dieselbe Rechnung auf einem Fach im eigenen Spielstand (`sys.lokal`).
- **Die Rubberts** stehen nirgends gespeichert: Ihr Stand ergibt sich aus `tage`. Je Lichtertag legen sie 60 Lichter Grundstock nach und
  dazu 60 % dessen, was beide Spieler an diesem Tag aufgehängt haben. Ihre Stufe (1 bis 5) richtet sich nach dieser Aktivität (ab 0, 50,
  150, 300, 500 Lichtern am Tag). Vorn liegt Hildegards Haus nur mit mehr als 150 Lichtern im Tagesschnitt, also 3.900 bis zum 23.12.
- **Lichtertag und Wertung:** feste deutsche Winterzeit UTC+1 (wie beim Wichteln), ein Lichtertag endet um 18 Uhr. Die Wertung eines
  Abends ist `stand(Fach, Tag)`: Sie lässt sich jederzeit nachrechnen, auch wenn um 18 Uhr niemand das Spiel offen hatte. Der Takt zeigt
  die letzte fällige Wertung als Meldung und schickt sie über `feedEinmal` einmal in den Feed. 26 Wertungen, 28.11. bis 23.12.
- **Ergebnis:** die Wertung vom 23.12. um 18 Uhr. Bei Gleichstand gewinnen die Rubberts („vorne liegen“ heißt mehr haben). Online wird
  das Ergebnis erst 10 Minuten später festgehalten, damit Nachrichten von 17:59 mitzählen; danach gesendete oder rückdatierte
  Nachrichten zählen nicht mehr (Zeit des Busses). Gewonnen: Hildegards Haus bleibt nach dem 6.1. für immer auf der Karte.
- **Stromrechnung:** beim ersten Öffnen ab dem 2.1.2028 (auch später), 1 Sat je selbst aufgehängtem Licht, je Steuerbescheid von Stefan
  50 Sats weniger, höchstens, was auf dem Konto ist. Wer nichts aufgehängt hat, bekommt keine.

## Eigene Entscheidungen

Der Plan lässt offen: Punktesystem, Formel der Rubberts, Höhe der Stromrechnung, Bedingungen der Erfolge, Umfang des Wrapped, HP und
Schaden. Entschieden habe ich:

1. **Alle Zahlen des Duells** (oben; Konstanten in `b/duell.js`: `DEKO`, `QUELLE`, `RUBBERT`, `STUFEN`, `HAUS`, `STROM`, `KARENZ`).
2. **Die Rubberts reagieren am selben Lichtertag** auf das, was aufgehängt wird, nicht erst am nächsten: So bringt es nichts, alles
   zu horten und am 23.12. um 17:59 aufzuhängen.
3. **Lichtertag statt Kalendertag** und feste UTC+1: Dadurch ist „Wertung um 18 Uhr“ für beide Geräte und die GitHub Action dieselbe.
4. **Kein `system.taeglich`:** Der Baustein feuert einmal am Tag ab 18 Uhr Gerätezeit, auch wenn der Online-Stand in dieser Sekunde
   noch nicht geladen ist; dann fiele die Meldung des Tages aus. Der eigene Takt wertet, sobald Uhrzeit und Stand da sind, und holt eine
   verpasste Wertung beim nächsten Öffnen nach. Die Feed-Meldung geht weiter über `feedEinmal` (ein Schlüssel je Wertung).
5. **Stromrechnung auf den eigenen Anteil**, nicht auf das ganze Haus: Wer nie etwas aufgehängt hat, zahlt nichts.
6. **Steuerbescheide von Stefan:** einmal am Tag beim Antippen, kostet 24 Sats, ist am 2.1. für 50 Sats absetzbar. Nach der
   Stromrechnung protestiert er nur noch. „Statt Geschenke“ heißt hier: auf der Karte; die Bescherung des Gerüsts bleibt unberührt.
7. **Erfolg „Heller als die Rubberts“ = Arena gemeistert** (der Plan führt ihn unter der Arena). Der Sieg im Duell hat keinen eigenen
   Erfolg; seine Belohnung ist das Haus auf der Karte.
8. **Texte der Erfolge ohne Vorschau;** der Erfolg des Finales ist erst ab dem 24.12. sichtbar. Für die beiden anderen Missionen kenne
   ich die Termine von A nicht, sie sind ab Monatsstart sichtbar (die Namen stehen im Plan).
9. **Die Arena bleibt nicht** (Plan: die Rubberts ziehen „für den Dezember“ ein), kein Preis der ersten Meisterung (der Plan nennt keinen).
10. **Blinkmodus** = `blackout` und `stun` für 2,5 s: Das Bild ist weg und eigene Tipps und Spezial-Attacken landen nicht. Wer
    ausweicht, ist nicht geblendet. Im Vorgarten ist die Verdunkelung grell statt schwarz (eigene CSS, zwei Wechsel je Sekunde).
11. **Sicherung raus** = `shield` 100 %, `selfStun` und `blackout` für 4 s. Das ist Abwesenheit als Attacke: nichts trifft ihn, er
    greift nicht an, es ist dunkel. Den Baustein `absent` nutze ich nicht: Er gilt nur am Anfang eines Levels und zeigt fest „Stefan ist
    nicht erschienen.“ Eine neue Stelle in `js/battle.js` wollte ich nicht: `naehte.test.mjs` hält fest, dass dort kein Block steht.
12. **Wut „Synchron zur Musik“:** schneller (1,8 s), und die neue Attacke lässt die schnelle Attacke 6 s lang alle 1,5 s kommen. Enger
    geht es in der Engine nicht (Warnzeit plus Mindestabstand).
13. **Werte des Bosses:** 780 BTC, Kabelsalat 13, Blinkmodus 6, Stromschlag 38, Gutschein 8 plus Gift 5 je Sekunde für 6 s, Synchron 20.
14. **Keine Rüther-Regel am Boss**, kein Shop-Artikel, keine Stops, kein `sync`-Feld: Der Plan nennt nichts davon, und Stops und Shop
    gehören im Dezember dem Gerüst (Glühwein-Bude, Schoko-Goldtaler).
15. **Lage der Marker:** Hildegards Haus und das Nachbarhaus stehen an der Hüttenbergstraße neben der vorhandenen Arena, so weit
    auseinander, dass sich bei Zoom 16 nichts deckt. Die Adresse der Arena hat keine Hausnummer.
16. **Wrapped:** zwei Karten (Ergebnis, eigener Anteil), nur wenn etwas darauf steht; vor dem 23.12. keine Ergebnis-Karte.
17. **Anteil der Variante:** Das Gerüst würfelt Festliche Rüther zuerst (12 %, vom 24. bis 29.12. 24 %), die Lichterkette bekommt 25 %
    vom Rest. Vom 28. bis 30.11. und im Januar sind es volle 25 %.

## Änderungen außerhalb der eigenen Dateien

Keine. Kein Notausgang-Block.

## Gemeinsame Tests, die erst mit der Hälfte von A grün werden

In diesem Worktree ist A der leere Stub. Zwei Prüfungen in `test/jahr/naehte.test.mjs` schlagen deshalb fehl:

- „Kennungen“: `m12-stromkasten`, `m12-rentier`, `m12-heiligabend` gibt es noch nicht.
- „Inventar“: `deko` legt noch niemand ins Inventar.

Geprüft mit einer Attrappe von A (drei Missionen mit diesen Kennungen, `give: { deko }`, Belohnungen mit `lichterkette` und `jahr2027`,
nicht committet): Dann laufen „Kennungen“, „Varianten“, „Inventar“ und „Termine“ durch, und Kiste, Erfolge und beide Varianten kommen
im Spielstand an. Rot bleibt dann „Jeder Monat hat beide Hälften“: Die Liste der gebauten Monate dort nennt den Dezember noch nicht.

## Im Browser ansehen

Lokal ist die Online-Welt aus, das Duell rechnet dann mit dem Fach im eigenen Spielstand. Jeweils `?debug=1&slot=7&date=…`:

1. `2027-11-27T12:00`: nichts vom Dezember (kein Banner, keine Arena, keine Variante).
2. `2027-11-28T12:00`: Szene „Die Rubberts sind da“ mit den Bildern der Rubberts, Hildegards Gesicht und Stefan mit Schild; „Zum Haus“
   öffnet den Screen „Lichterduell“. Beide Häuser nebeneinander, Knöpfe „Aufhängen“ aus.
3. Stop drehen, drei Rüther fangen, einen Arenakampf gewinnen: je eine Meldung „Für Hildegards Haus“. Im Screen aufhängen, Hildegards
   Haus wird heller, die Zeile „Die Rubberts legen heute … nach“ ändert sich.
4. Event-Screen: Arena „Vorgarten Rubbert“. Kampf: Kulisse, Vater Rubbert mit Kette, alle fünf Attacken. Blinkmodus nicht ausweichen:
   Bild grell, zwei Wechsel je Sekunde, Tipps zeigen „betäubt“. Sicherung raus nicht ausweichen: Bild schwarz (das hängt an `:has()`),
   er hat „Schild!“ und schläft. Unter die Hälfte bringen: Wut-Bild mit Noten.
5. Charter-Haunebu zum Vorgarten: Hildegards Haus, Nachbarhaus, Arena-Schild und Stefan stehen nebeneinander, nichts deckt sich.
   Stefan antippen: Steuerbescheid, minus 24 Sats; noch einmal: Protestspruch. Hildegards Haus antippen: Screen. Stefan steht auch am
   eigenen Standort.
6. Sammlung und Karte: Lichterketten-Rüther. Die Kette liegt um den Rahmen, das Gesicht ist frei, die Birnen wechseln alle 0,6 s.
7. `2027-12-05T18:00`: Meldung „Lichtwertung vom 5.12. …“.
8. `2027-12-23T18:00`: Szene mit dem Ergebnis, bei Sieg Feuerwerk. Screen zeigt den Endstand ohne Knöpfe.
9. `2027-12-10T12:00` bis `2028-01-05T12:00`: Schnee, Glühwein-Buden, Kalender, Bescherung, Silvester wie 2026, dazu das Banner des Monats.
10. `2027-12-28T12:00`: Rüther Wrapped 2027, am Ende die Karten „Lichterduell gegen die Rubberts“ und „Selbst an Hildegards Haus gehängt“.
11. `2028-01-02T12:00`: Szene „Stromrechnung“ mit Posten und Abzug der Steuerbescheide.
12. `2028-01-07T12:00`: Arena, Banner, Nachbarhaus und Stefan sind weg. Nach einem Sieg steht Hildegards Haus weiter an der
    Hüttenbergstraße und funkelt (Haunebu zur Arena Hüttenbergstraße).

## Ungeprüft

- Alles Sichtbare: Screen, Szenen, CSS, Kartendeko, Kampf-Optik, das Blinken der Variante (Bildwechsel in `@keyframes`), `:has()` für
  die schwarze „Sicherung raus“. Ich habe keine Browser-Werkzeuge benutzt. Die Bilder selbst habe ich als Kontaktbogen angesehen.
- Die Online-Welt mit echtem ntfy-Bus und GitHub Action. Geprüft ist die echte Zusammenführung (`js/online-merge.js`) mit signierten
  Nachrichten in einer Attrappe. Mit `?online=ruether-go-test-…` und Test-Datum zusammen geht das Duell nicht: Online stempelt
  `js/online.js` die Nachrichten mit der echten Uhr, und die liegt vor dem 28.11.2027.
- Die Zahlen des Duells an echten Spielständen: 150 Lichter am Tag für zwei Spieler sind eine Schätzung.
- Zeitzonen: Die Tests laufen in Europe/Berlin. In einer anderen Zeitzone zählt das Duell weiter in UTC+1, das Fenster des Monats in
  Gerätezeit.
