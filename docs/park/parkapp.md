# Paket parkapp: Park-App

Das Handy der Rüthers: Wartezeiten, Zeitfenster, Essen, Tische, Tickets, Schatzsuche, Onride-Fotos, Familienchat, dazu die Infokarte der Gebäude, der Plan und die Kamerafahrt.
Einstieg: Knopf „App“ oben links (heißt „App: neue Nachricht“, solange im Chat etwas ungelesen ist), Ding `parkapp-handy` in der Tasche, Tipp auf ein Gebäude der Außenkarte.

## Dateien

| Datei | Inhalt |
|---|---|
| `daten.js` | Tabellen (14 Bahnen, 15 Lokale, Speisen mit Allergenen), Zahlen aus der Simulation (`bahnLage`, `lokalLage`, `speisen`), Stand und `clean` |
| `fenster.js` | Zeitfenster: buchen, rufen, mitrücken, neu vergeben, verfallen, zurückgeben (`naechster`: nie nach Parkschluss, nie zwei zur selben Zeit); Figuren `parkapp-einlass-<bahn>`. `darfVor(k, id)` und `loese(k, id)` fragt auch das Personal der Station (Paket `bahnen`) |
| `essen.js` | Vorbestellung, Figuren `parkapp-holt-<lokal>`, Tische mit Platzanweiser `parkapp-tisch-<lokal>`, Rechnung |
| `schatz.js` | sieben Siegel, Rätsel, heiß und kalt, Wiebke (Start), Enno (Kiste, fester Platz auf dem Steg am Leuchtturm) |
| `fotos.js` | Liste der Onride-Fotos aus `s.pakete.bahnen.bild` (dieselben wie im Mitfahr-Pass) und die Sprüche dazu; im Chat liegt ein Abzug `{ x, bild }` |
| `chat.js` | 14 Fragen der Familie, Meldungen auf Anlässe, Störfälle als Parkfunk |
| `vip.js` | Premium-Lounge, VIP-Begleitung mit fünf Stationen unter der Erde (Schicht `parkapp-tour` stellt sie neben die Gruppe) |
| `flug.js` | Kamerafahrt, Schicht `parkapp-flug`: 60 Sekunden oben, 30 unten entlang der Gänge; jedes Kapitel nennt seinen Ort, die Prüfung misst, ob er im Bild ist; danach steht die Gruppe wieder, wo sie war, auch nach Abbruch oder Neuladen. Solange jemand fährt, ansteht oder sonst beschäftigt ist, startet sie nicht |
| `haus.js` | Infokarte: welches Haus auf dem Feld steht (Umriss aus `PARK.orte`, das kleinste gewinnt), was es zeigt; Kulisse ohne Namen nennt die Nachbarn |
| `app.js` | Blätter `parkapp-app` (12 Seiten), `parkapp-haus`, `parkapp-flug`; `zeichen.js` malt die Bildzeichen |

## Kennungen für andere

- Seite öffnen: Wirkung `blatt: { id: 'parkapp-app', seite, … }` mit `seite` = `start`, `zeiten`, `bahn` (`bahn: '<bahn>'`), `tickets`, `essen`, `lokal` und `tisch` (`lokal: '<betrieb>'`), `schatz`, `fotos`, `chat`, `rechnung`.
- Etwas auf die Rechnung schreiben: `inRechnung(k, was, euro)` aus `daten.js`.
- Merker `parkapp-schatz` (1 bis 7 = dieses Rätsel, 8 = alle Siegel, 9 = Kiste geöffnet), `parkapp-da`. Zähler `parkapp-gebucht`, `-eingeloest`, `-verpasst`, `-bestellt`, `-abgeholt`, `-reserviert`, `-am-tisch`, `-bezahlt`, `-flug`, `-tour`.
- Stand: `save.park.pakete.parkapp`, Form am Ende von `daten.js`.

## Zeiten im Plan

`zeitText(ort, k)` am Paket (Haken des Rahmens) nennt neben jedem Haus „bis 20:00“, „ab 17:00“, „offen“ oder „zu“, nach denselben Zeiten wie die Seite „Essen“, für Läden nach dem Rechenkern `leitung`. Wo die Simulation nichts weiß (Bahnen, Plätze, Gassen), steht nichts; Bahnen haben ihre Seite „Wartezeiten“.

## Was es von anderen liest

| Quelle | Wofür | Fehlt sie |
|---|---|---|
| `simwelt.js` und die Rechenkerne gaeste, bahnen, betrieb, leitung | Wartezeit, offen und Grund, freie Plätze, Preise, Kontingente, Ampeln | Öffnungszeit des Parks, sonst keine Zahl („–“) |
| `bahnen-<bahn>-anstehen` (`dran.rede`), `s.pakete.bahnen.bild` | Einlösen am App-Einlass (Reihe wählen, Viktor fragen), Fotos | ohne `bahnen` nichts |
| Ereignis `…-stopp-<bahn>` | Bahn steht | nur die Simulation |
| Karte eines anderen Pakets im selben Lokal mit mindestens zwei Europreisen | App zeigt dieselben Speisen; liest `euro`, `text`, `veg`, `drin` | eigene Speisen |
| Merker `eigentuemer-umbenannt` | Rütherland statt Imaginelane | Imaginelane |

## Prüfungen

`test/park/parkapp-{rahmen,app,essen,welt,stub}.test.mjs`: 38 Tests, mit Simulation, ohne sie und bei jedem der neun Störfälle. Im Firefox bei 412 × 780 mit echtem Tippen durchgegangen: alle Seiten, Plan mit Suche
und Ausschnitt, Infokarten, ganze Kamerafahrt, Abholung, App-Einlass, Tour, Tisch im Tempelsaal, Karten für morgen, Enno am Leuchtturm, Siegel in der Klimaschleuse.

## Fehlt

- Die Fahrt am App-Einlass ist ein Warteblatt mit Balken, bis das Paket `bahnen` seine Fahrten liefert.
- Kameras an der Strecke sind nicht zu sehen; man merkt sie erst am Foto.
- App-Umfrage mit drei Fragen am Ausgang (Detailbuch, Qualität).
- Der Familienchat ist nicht zwischen zwei Spielern geteilt. Beide lesen dieselben Fragen am selben Tag, Antworten bleiben auf dem Gerät.
- Bringt `kueche` eine eigene Vorbestellung mit Abholfenster, gibt es zwei Wege zum selben Tresen: Beim Zusammenführen einen davon wählen.
