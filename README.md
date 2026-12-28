# Rüther GO

Pokémon GO, aber man fängt Rüthers. Handy-Web-App (PWA) ohne Build. Der
Spielstand liegt im Browser, Rangliste, Arena-Besitzer und Feed laufen über
GitHub (signierte ntfy-Nachrichten plus GitHub Action). Ein eigenes Backend
gibt es nicht mehr, Higgsfield ist abgeschaltet.

## Starten

    python tools/serve.py 8000

Dann `http://localhost:8000` öffnen (`tools/serve.py` schickt `no-store`,
damit der Browser geänderte Module neu lädt; auf `http://localhost` meldet
`index.html` keinen Service Worker an und räumt einen alten ab, jede Datei
kommt also frisch vom Server). Auf dem Handy braucht die
Ortung HTTPS. Live unter `https://justabusinesskid.github.io/ruetherpokemon/`
(GitHub Pages). Leaflet 1.9.4 liegt unter `vendor/leaflet/`, die Karte braucht
beim Start keinen fremden Server außer den OpenStreetMap-Kacheln.

## Steuerung

- Beim ersten Start: kurze Einführung, dann Spielername (2 bis 16 Zeichen) und Avatar wählen. Dafür gibt es 100 Sats und eine Super-Münze.
- Tab-Leiste unten: Karte, Sammlung, Quests, Rangliste, Profil. Die Sats-Pille oben rechts öffnet den Shop.
- Karte folgt dir. Karte verschoben? Den Karten-Knopf unten rechts tippen.
- Rüthers gibt es in vier Seltenheiten (Normal, Selten, Episch, Legendär), erkennbar an Rand und Aura auf der Karte. Seltenere sind stärker und schwerer zu fangen.
- Fangen: Münze nach oben schnippen, kleiner Ring = bessere Chance. Super-Münze (Shop) gibt +50 %. Drei Ausbrüche, dann ist der Rüther weg. Oder im Wildkampf weichhauen.
- Sammlung: bis zu drei ins Team, Power-Up hebt das Level (kostet Sats), Füttern mit Duplikaten gibt +2 Level. Fusion: drei gleiche Rüthers derselben Seltenheit werden zu einem der nächsten Seltenheit. Rütherdex zeigt alle 20 Kombinationen.
- Shop:
  - **Lockmodul** (1.000 Sats, 5 Minuten): sofort beim Kauf und dann jede Minute eine Welle mit 3 neuen Rüthers direkt bei dir (12 bis 90 m, also in Fangreichweite), mit normalen Seltenheiten. Die alten bleiben liegen, höchstens 15 gleichzeitig; ist es voll, fallen die ältesten raus, nie der gerade offene. Ein Ring-Puls auf der Karte zeigt jede Welle, das Banner zeigt „Lockmodul 4:12 · nächste Welle 0:42".
  - **Super-Münzen** (500 Sats): ein Wurf mit +50 % Fangchance.
  - **Haunebu-Reichsflugscheibe:** Die Beschwörung kostet 5.000 Sats, jede weitere 1.000 mehr, höchstens 8.000. Adolf Hitler steigt aus und will sie behalten. Wer ihn besiegt, hat die Haunebu **10 Minuten**: freie Flüge zu jeder Arena, so oft man will, auch nach Neuschwabenland. Gehört sie dir schon, verlängert „+10 Min · 5.000" im Shop oder am Countdown-Chip oben um 10 Minuten, ohne Hitler-Kampf und ohne dass die Beschwörung teurer wird. Bei 1:00 und am Ende kommt ein Hinweis, dann fliegt sie zurück zu Hitler. Wer gerade gebeamt ist, wird vorher nach Hause gebracht.
- Trainer-Level: Fänge, Stops, Fusionen, Arenasiege und Quests geben XP. Jeder Aufstieg bringt Sats.
- Quests: jeden Tag drei neue, Fortschritt zählt automatisch, „Einlösen" gibt Sats und XP. Wer täglich wiederkommt, bekommt einen wachsenden Tagesbonus.
- Dosenbier-Stops: echte Kioske, Kneipen und Supermärkte aus OpenStreetMap im Umkreis von 600 m. Näher als 80 m rangehen, Glücksrad drehen: 20 bis 60 Sats, manchmal eine Super-Münze. Danach 5 Minuten Abkühlung (grauer Marker).
- Kampf: VS-Intro, dann auf den Boss tippen. Spezial-Buttons unten, wenn die Energie reicht. Blinkt es, wischen = ausweichen. Unter 50 % wird der Boss wütend und schneller. ✕ oben links = aufgeben.
- Arenen haben fünf Level, der Boss wird pro Level stärker und die Belohnung größer. Level 5 besiegt = gemeistert. Fünf Arenen: Rütherschanze Worringen, Hüttenbergstraße, PC Sale, Keller der Rütherschanze und die **Geheime Festung Neuschwabenland** in der Antarktis. Die erreicht man nur mit der Haunebu, dort wartet der Tachionenbitcoin, mit Abstand der stärkste Boss (120 Sekunden Kampf).
- **Kieser Training Lindenthal** (v21, Im Toennesfeld 48, Köln): sechste Arena, Boss Stefan. Zählt nicht für „alle Arenen“ (Haunebu-Quests, Sieg-Screen, Herrscher). Die Level sind seine Laufbahn (Erster Versuch, Zweiter Versuch, Nicht erschienen, Radikalisiert, Klassenkampf, 60 bis 140 kg); auf Lv. 3 steht die ersten 5 Sekunden nur der leere Prüfungstisch da. Attacken: Steuerbescheid (schnell), Bulletproof Coffee (heilt, 6 s schnellere Steuerbescheide), Rechenfehler (echter Treffer, Unsinnszahl), Umverteilung (nimmt bis zu 40 Mining-Energie, heilt ihn darum), Streik (Spezial-Knöpfe 5 s gesperrt). In der Wut wird er „breit“. Ist Christian im Team, gehen 10 % der Belohnung als Übergewinnsteuer an das Kollektiv. Jeder Sieg ist ein vorgeturntes Kieser-Training (höchstens 3): das nächste in „Nie wieder duschen“ kostet nichts. Der erste Sieg am Tag macht das Team „breit“: 10 Minuten 20 % stärker in Kämpfen. Lv. 5 = Erfolg „Steuerfach-Absolvent (ehrenhalber)“. Grafiken: `art/kieser_arena.py`. Ein „Was ist neu“-Fenster gibt es seit v21 nicht mehr.
- **Haunebu-Quests** (oben im Quests-Tab, frei, wenn alle fünf Arenen gemeistert sind): Haunebu kapern, Mission wählen, bis zu drei Rüther ins Team, „Abflug". Die Quest verbraucht die Haunebu nicht: Ist das Fenster danach noch offen, fliegt sie euch zurück an den Ort vor der Quest (Arena oder zu Hause) und die Zeit läuft weiter; läuft es während der Quest ab, geht es danach nach Hause. Gespielt wird in der Draufsicht wie Commandos 2: Rüther antippen, Wegpunkt antippen, Doppeltipp auf einen Rüther öffnet seine drei Quest-Fähigkeiten (siehe unten). Sechs Missionen, jede mit mindestens zwei Karten und je zwei oder drei Varianten, dazu bei jedem Start zufällig gespiegelt, Wachen an anderen Punkten ihrer Runde und anders gefüllte Tresore (die Liste zeigt „Karten: n · Varianten: m"): Tachionenraub und Hangar-Sabotage in Neuschwabenland, Michas PS3 aus dem PC-Sale-Lager, die Bitcoin-Heizung im Keller abschalten, **Nie wieder duschen** (Viktor solo am Campingplatz an der Mosel: 3 Wasseranschlüsse abdrehen, keine Zeitgrenze; erwischt ihn Stefan (mit seinem Bulletproof Coffee), muss er zum Kieser-Training, 12.000 Sats, jedes Training −1.000, nie unter 10.000; ohne Viktor in der Box gesperrt) und **Feuer im Bruch** (3 Bäume im Worringer Bruch anzünden, jedes Mal 6.500 Sats; erwischt euch ein Ranger, kostet das 10.000 Sats Strafe). Scheitern oder Aufgeben bringt 10 % der Belohnung, aber nur, wenn schon etwas geschafft ist. Danach Ergebnis mit Sats, XP, Bestwert, Kieser-Trainings und Strafe, dann der Rückflug.
- **Quest-Fähigkeiten** (Sammlung, auf jeder Rüther-Karte unter „Quest-Fähigkeiten"): Jeder Rüther hat 2 feste Fähigkeiten und einen dritten Slot aus seinem eigenen Pool von 3. Sie gehören dem Rüther an sich, nicht dem Exemplar: Jeder gefangene Christian kann dasselbe, Fusion und Verkauf ändern nichts.
  - Pool-Fähigkeit kaufen: 1.000 Sats (Stufe 1). Upgrade auf Stufe 2: 2.000, auf Stufe 3: 3.000, bei den festen genauso (deren Stufe 1 ist gratis). Alles für einen Rüther kostet 28.000, für alle fünf 140.000.
  - Stufe 2 verstärkt (Dauer, Reichweite, Abklingzeit), Stufe 3 bringt einen neuen Zusatzeffekt. Die Karte zeigt Stufen-Punkte, die Texte der erreichten Stufen und die nächste Stufe; bei zu wenig Sats ist der Knopf gesperrt.
  - Ausrüsten ist gratis. Die erste gekaufte Pool-Fähigkeit kommt automatisch in den dritten Slot. In der Team-Wahl vor der Quest wechselt ein Tipp auf den dritten Slot durch die gekauften.
  - Christian: Plus 70 Prozent, Werfen mit Dosenbier; Pool Vice-President-Auftritt, Kurs-Alarm, WLAN-Störung. Hildegard: Familientreffen, „Junge, komm mal her!"; Pool Mittagsruhe, Tratsch, „Ich ruf deine Mutter an!". Viktor: Giftgas-Wand, Ungeschlagene Argumentationslogik; Pool Crash-Gerücht, Insider-Tipp, Deobombe. Micha: Hardware-Wallet-Umbau, Controllerwurf; Pool Firewall, Raubkopie, Vibrationsalarm. Ramona: Abgelaufene M&Ms, Unlimited Credits; Pool Trollkids-Horde, Sale-Schild, „Feierabend!".
  - **Schleichen lohnt sich:** Alarmierte Wachen schlagen im Nahkampf deutlich härter zu und halten mehr aus, mit jeder Fähigkeits-Stufe im Team noch etwas mehr. Ablenken, Umgehen und leise Fähigkeiten sind der bessere Weg, jede Mission geht ohne Kampf.
- Rangliste: Top 20 nach Trophäen, wer gerade online ist, und ein Feed mit legendären Fängen, Fusionen, gemeisterten Arenen und geschafften Quests.
- Zurück-Taste (Android) bzw. Browser-Zurück: führt zum Zurück-Knopf des offenen Screens, nicht aus dem Spiel. Im Kampf kommt nur ein Hinweis (Aufgeben über ✕), in der Quest die Aufgeben-Rückfrage.
- Profil: Trainer-Level und XP, Statistik, Erfolge, Sound/Haptik, Avatar, Spielstand kopieren/einfügen/löschen, Teilen, **Zusammen spielen** (siehe unten).
- Events: 18 bis 19 Uhr ist Rüther-Stunde (doppelte Spawns, 50 % mehr Sats). Jeden Tag ist ein anderer Rüther dreimal so häufig.

- Termin mit Krämers (Quests-Tab, `js/kraemer.js`): Kalender der nächsten 14 Tage, freie Slots lassen sich anfragen. Krämers
  bestätigen, buchen um, setzen auf die Warteliste und sagen am Ende ab (Abläufe `PATTERNS`, Ausreden `SIDEQUESTS`), je Absage
  21 Sats Trostpflaster. Nach 10, 15, 20 und 25 Anfragen ersetzt eine Nachricht die Absage und schaltet eine große Solo-Mission
  frei (`MISSIONS`, vorher unsichtbar): Notdienst in der Apotheke (Christian), Maitas Termin (Ramona), Das Resort (Micha),
  Die besseren Gäste (Hildegard), je 4.000 Sats. Karten und Abläufe in `js/quest/kraemer-missions.js` (aus Räumen gebaut, 64×56
  bis 96×64), Figuren und Gegenstände aus `art/kraemer.py`. In diesen Missionen gibt es keine Zeitgrenze; nach drei Verwarnungen
  geht es zurück zum letzten Speicherpunkt (`strikes`, Objekte mit `cp`), Erledigtes bleibt. Jede der vier Karten hat zwei Varianten,
  einen zweiten Weg (Lieferantengang, Hintertür, Kellertür), eine Ablenkung, die Figuren in Hörweite anlockt (Klingel, Rufknopf,
  Bingo-Gong), und zwei Fundstücke mit Spruch, die nicht zum Ziel zählen. Sind alle vier geschafft und 35
  Anfragen erreicht, bleibt der Termin stehen und das Finale „Das Treffen“ (Viktor, 12.000 Sats) ist spielbar; danach zählt es
  wieder von vorn.

## Weihnachten (v18, 1.12. bis 6.1.)

Vom 1. Dezember bis 6. Januar zieht sich das ganze Spiel um (Schnee, Lichterketten, Glühweinbuden statt Dosenbier-Stops,
Festliche Rüther mit Mütze). Was wann läuft, sagt allein `season()` in `js/season.js`.

- **Adventskalender** (Banner auf der Karte oder oben im Quests-Tab): 24 Türen, hinter jeder eine kleine Mission mit 1 bis 2
  Rüthern, ohne Haunebu. Tür n geht am n. Dezember auf. Verpasste Türen werden nicht geschenkt, man spielt sie bis zum 6.1. nach.
  Je Tür 2.000 Sats und 60 XP, an Tür 6, 12 und 18 drei Super-Münzen, für alle 24 ein Festlicher Rüther in Legendär. Erwischt
  werden kostet in den Türchen Zeit statt Leben. Wer auf der Karte als Hindernis steht, ist nicht ins Team wählbar.
- **Wichteln** (20. bis 23.12.): im Kalender „Wichteln: Geschenk packen“, eins von drei Schrott-Geschenken und ein Spruch.
  Ausgepackt wird ab dem 24. Ohne Online-Welt oder allein wichtelt Moshe.
- **Bescherung** (24. bis 29.12.): jeden Tag ein Geschenk von einem anderen, verpasste Tage bis zum 29. nachholbar.
- **Große Missionen:** „Heiligabend bei Hildegard“ (ab 24.12.) und „Stille Nacht, stinkende Nacht“ (ab 25.12., Viktor läuft
  selbst, drei Stück Seife), beide im Kalender unter „Weihnachten“, je 12.000 Sats.
- **Schneefall aus:** Schalter im Profil.
- **Testen:** `?debug=1&date=2026-12-24T18:00` stellt die Event-Uhr, im Debug-Menü gibt es dazu ein Datumsfeld und „Alle Türen
  bis heute schaffen“. Missionen liegen als Daten unter `js/quest/advent/`, Anleitung in
  `docs/superpowers/specs/2026-12-10-v18-missions-authoring.md`, Spec in
  `docs/superpowers/specs/2026-12-10-ruether-go-v18-weihnachten-design.md`.

## Silvester und Neujahr (v19, 27.12. bis 6.1.)

- **Rüther Wrapped** (27. bis 31.12., Event-Screen): das Jahr in Zahlen, am Ende ein Titel nach Spielstil, Teilen als Bild.
- **Santa Rally** (27.12. bis 1.1.): Sats-Belohnungen täglich +10 %, Kurs-Chip in der zweiten Kopfzeile. **Crash** am 2.1.: Shop und
  Haunebu-Beschwörung zum halben Preis.
- **To the Moon** (30. und 31.12., Event-Screen, ab v21 im Worringer Bruch): Batterien und die „Mondfahrt 3000“ aus dem Kofferraum
  holen, drei Batterien (Hochsitz, Infotafel, Briefkasten) und die Rakete auf der Lichtung zünden, zurück zum Auto. Die Lunte brennt
  3 s, der Knall lockt alle Ranger im Umkreis an. Ein Ranger, der einen erwischt, kostet 10.000 Sats (Missionsfeld `fines`).
  Hildegard sammelt Getragenes ein, Viktor hält Feinstaub-Vorträge, das Ordnungsamt kontrolliert am Parkplatz. Karten „Am Altarm“
  (Varianten Kurz vor Mitternacht, Nebel mit halber Sicht) und „Rangerstation am Damm“ (Silvesterwache, Wärmebildkamera: ein
  Ranger sieht durch Deckung). Bei Erfolg grün-lila Raketen. Der erste Erfolg schaltet den **Böller** als
  Quest-Fähigkeit für jeden Rüther frei (Stufe 1 gratis, 2 und 3 zum üblichen Preis).
- **Silvester** (31.12.): Countdown im Event-Balken, zu jeder vollen Stunde Neujahr irgendwo (kleiner Sats-Regen), Feuerwerk
  von 23 bis 3 Uhr (Tipp = Rakete, Halten = Batterie), Bonus beim Öffnen zwischen 23 und 3 Uhr (Sats in Höhe der Jahreszahl und ein
  Rüther mit Partyhut), um Mitternacht das 60-Sekunden-Finale.
- **Bleigießen** (30.12. bis 1.1.), **Neujahrsvorsätze** (1. bis 6.1.), **Kieser-Neujahrsansturm** (2. bis 6.1.). Am 6.1. ab
  18 Uhr fliegt der Baum aus dem Fenster, ab dem 7.1. ist alles normal.
- **Testen:** `?debug=1&date=2026-12-31T23:10`, im Debug-Menü „Feuerwerk an/aus“ und „Mitternacht jetzt“. Das Feuerwerk allein:
  `tools/fireworks-demo.html`.

## Zusammen spielen ohne Netz oder über Internet

Zwei Wege, dieselbe Lobby (Profil → „Zusammen spielen“, die zwei Knöpfe unter dem Bild): **In der Nähe** ohne Internet (nur Android-App) oder
**Über Internet** mit Raumcode (Browser, Web-App, iPhone und App). Weg „In der Nähe“: Zwei Handys, kein WLAN, keine mobilen Daten
(z. B. im Flugzeug), die Android-App verbindet sich direkt über Google Nearby Connections (Bluetooth, BLE, WLAN-Direct). Ablauf:

0. Beide brauchen die Android-App ab v11 (vor dem Flug laden, die APK gibt es nur mit Internet) und öffnen die App, nicht das
   Web-App-Symbol. Im Browser, als Web-App und auf dem iPhone geht „In der Nähe“ nicht; die Lobby zeigt dort den Download.
1. Beide: Bluetooth einschalten. Das geht auch im Flugmodus (Flugmodus an, dann Bluetooth wieder an). Bis Android 12 muss
   zusätzlich der Standort an sein.
2. Beide: Profil → „Zusammen spielen“. Einer tippt „Spiel eröffnen“, der andere „Beitreten“. Beim ersten Mal fragt Android nach
   „Geräte in der Nähe“ (bis Android 12 nach dem Standort, dort „Genau“): erlauben. Abgelehnt? Das Popup hat einen Knopf
   „Einstellungen öffnen“. Bis ihr verbunden seid, beide die App offen lassen.
3. Verbunden: Beide sehen sich mit Gesicht und Trainer-Level und einen 4-stelligen Code, der bei beiden gleich sein muss.
4. Wer eröffnet hat, wählt den Modus (und bei Quests die Mission). Jeder wählt sein Team aus der eigenen Sammlung, beide tippen „Bereit“, dann „Start“. Danach geht es zurück in die Lobby, „Nochmal“ heißt einfach wieder Bereit und Start.

Modi:

- **Arena-Duell 3 gegen 3:** je 1 bis 3 eigene Rüther, 90 Sekunden, doppelte BTC. Tippen = Angriff, Spezial-Knöpfe, Wischen = Ausweichen, wenn der Gegner eine Attacke ankündigt (seine Mining-Leiste steht oben). Wechseln ist frei. Sieg 300 Sats und 150 XP, Niederlage 100 und 50, Unentschieden 150 und 75. Wer aufgibt, kriegt nichts; ein Sieg durch Aufgeben zählt erst ab 30 Sekunden.
- **Koop-Quest:** dieselbe Quest gemeinsam, jeder steuert bis zu 2 eigene Rüther (unter fremden steht der Name des Partners). Alle Missionen ohne Solo. Jeder bekommt die normale Quest-Belohnung, Score und Strafe gelten gemeinsam.
- **Quest-Rennen:** dieselbe Mission auf derselben Karte, jeder spielt für sich mit dem eigenen Team (Solo-Missionen: das stärkste eigene Exemplar). Oben steht live der Stand des Partners. Jeder bekommt seine Quest-Belohnung, wer mehr schafft (bei Gleichstand: geschafft vor gescheitert, dann schneller), zusätzlich 1.000 Sats und 100 XP.

Die Quest-Modi brauchen weder die Haunebu noch freigeschaltete Quests. Bricht die Verbindung ab, pausieren Duell und Koop und die
Apps verbinden sich 60 Sekunden lang neu. Danach gilt: Duell ohne Wertung, Koop beim Gast abgebrochen (der Gastgeber kann allein
weiterspielen), Rennen ohne Bonus. Belohnungen werden sofort beim Ende gespeichert. Die Bildschirmsperre bleibt in der Lobby aus.

**Über Internet** (ab v13): Beide brauchen Internet, sonst nichts. Einer wählt „Über Internet“ und tippt „Spiel eröffnen“: Die
Lobby zeigt einen 6-stelligen Raumcode (groß, dazu „Code teilen“ für Messenger oder Zwischenablage). Der andere tippt den Code ins
Feld und auf „Beitreten“, dann geht es weiter wie oben (Modus, Team, Bereit, Start); verbunden steht bei beiden „Raum XXXXXX“.
Jedes „Spiel eröffnen“ macht einen neuen Code, der Code steht nie in einer URL. Verbindung: Signalisierung über ntfy.sh (eigenes
Topic `ruether-go-rtc-<CODE>`, nur Name und WebRTC-Angebot, nie Spielstand oder Online-Kennung), das Spiel selbst läuft direkt
zwischen den Geräten (WebRTC-DataChannel, STUN und ein öffentlicher TURN-Server). Im Mobilfunk klappt die Direktverbindung
manchmal nicht („Gefunden: X. Verbinde …“ bleibt stehen): beide „Abbrechen“, neuer Code, oder ins WLAN. „Kein offenes Spiel mit
diesem Code“: Code falsch oder der Gastgeber hat noch nicht eröffnet, die Suche läuft weiter. Im Browser trennt ein Tabwechsel oder
Schließen die Verbindung nach kurzer Zeit (die Seite steht im Hintergrund still); in der App hält nur „In der Nähe“ sie im Hintergrund,
über Internet ist das in der App noch nicht erprobt. Der Bildschirm bleibt in der Lobby an (Wake Lock).

**Im Browser testen** (ohne Handys): Lokalen Server starten und das Spiel in **zwei Fenstern** (nicht Tabs, ein Hintergrund-Tab
bremst) desselben Browsers öffnen, `http://localhost:8000/?slot=1` und `http://localhost:8000/?slot=2`; jeder Slot hat einen eigenen
Spielstand (`ruether-go-1`, `ruether-go-2`). Weg „In der Nähe“ verbindet die beiden Fenster über BroadcastChannel (`&lag=150`
verzögert jede Nachricht um 150 ms wie eine echte Funkverbindung). Weg „Über Internet“ läuft auch lokal echt über ntfy.sh und
WebRTC: Code aus dem Host-Fenster ins Gast-Fenster tippen (geht auch mit zwei verschiedenen Browsern oder Browser und Handy).

**Android-App bauen:**

    cd native && node build-www.mjs && npx cap sync android
    cd android && JAVA_HOME="C:/Program Files/Android/Android Studio/jbr" ./gradlew assembleDebug

Die APK liegt dann unter `native/android/app/build/outputs/apk/debug/app-debug.apk`. Technik: `js/net/link.js` (Verbindung, Herzschlag,
Wiederverbinden), `native/android/.../NearbyLinkPlugin.java` (Nearby), `js/lobby.js`, `js/duel.js` und `js/duel-ui.js`,
`js/quest/coop.js` und `js/quest/race.js`; Spezifikation in `docs/superpowers/specs/2026-10-17-ruether-go-multiplayer-design.md`.

## Online

Jedes Gerät schickt signierte Nachrichten (ECDSA P-256, eigener Schlüssel pro
Gerät) an ein ntfy.sh-Topic. Eine GitHub Action
(`.github/workflows/online-sync.yml`) führt sie etwa alle 5 Minuten zum
dauerhaften Stand `state.json` im Branch `online-data` zusammen: Ein Lauf
merged knapp 6 Stunden lang und startet sich dann selbst neu. Ein stündlicher
Cron startet die Kette wieder, falls sie reißt, und schlägt fehl (Mail), wenn
Nachrichten über 10 Stunden ungemergt liegen. Spiel und Action benutzen dasselbe
Modul `js/online-merge.js`. Konfiguration in `ONLINE` (`js/data.js`); Ablauf,
Nachrichtenformat, Überwachung, Zurücksetzen und Einrichtung stehen in
[online/README.md](online/README.md). Rangliste, Feed und Arena-Besitzer gelten
für alle Spieler, es gibt kein Konto und kein Passwort.

Die Online-Kennung ist der Geräteschlüssel, nicht der Name. „Spielstand
kopieren“ nimmt ihn mit, damit man nach einem Gerätewechsel (oder auf dem
iPhone von Safari zur Home-Bildschirm-App) derselbe Spieler bleibt. Gehört der
Name online schon jemand anderem, zeigt das Spiel einen Hinweis zum Umbenennen.

Ist ntfy oder GitHub nicht erreichbar, läuft alles lokal weiter: Fangen,
Kämpfen, Quests und Stops funktionieren ohne Netz, der Punkt unten links wird
grau und die Rangliste zeigt den letzten bekannten Stand mit Offline-Hinweis.

Lokal (localhost, 127.0.0.1) bleibt das Spiel offline, damit Testläufe nicht in
der echten Rangliste landen. Ausnahme ist die Android-App: Capacitor läuft unter
`https://localhost`, gehört aber in die echte Rangliste (bis v19 blieb sie
deshalb versehentlich offline, ab v20 ist sie online).

Die eigene Zeile in der Rangliste zeigt immer die aktuellen Werte des Geräts,
auch zwischen zwei Meldungen (die gehen wegen des ntfy-Kontingents höchstens
alle 5 Minuten raus, ein Arenasieg sofort, und beim Verlassen der App oder
des Tabs alles Ausstehende). Schlägt das Senden fehl, versucht es
das Spiel nach einer Minute erneut. Geht die Uhr eines Geräts falsch, rechnet es
mit der Uhrzeit von ntfy. Zum Testen `?online=ruether-go-test-<zufall>`
anhängen: Dann läuft es über dieses eigene Topic, ohne Snapshot. Zwei Tabs mit
verschiedenen Ports (eigener Spielstand und Schlüssel je Port) sehen sich
gegenseitig in der Rangliste.

## Sicherungen (v20)

Im selben Browser-Speicher wie der Spielstand liegen bis zu drei Sicherungen,
Profil → „Sicherung zurückholen“ zeigt sie mit Name, Level und Sats:

- **Tagessicherung:** einmal am Tag der Stand vom Ende des Vortags.
- **Vor Löschen oder Einfügen:** „Spielstand löschen“ und „Spielstand einfügen“ heben den alten Stand auf.
- **Nicht lesbarer Stand:** lässt sich ein Spielstand nicht laden (kaputt oder aus einer neueren Version), bleibt er erhalten
  und lässt sich kopieren, statt beim nächsten Speichern überschrieben zu werden.

Zurückholen tauscht: Der bisherige Stand wird selbst zur Sicherung. Gegen einen Gerätewechsel oder gelöschte Browserdaten hilft
das nicht, dafür bleibt „Spielstand kopieren“ (mit Online-Schlüssel). Den Online-Stand (Rangliste, Arenen) sichert
`online/state-backup-JJJJMMTT.json`.

## Test-Modus

`?debug=1` an die URL hängen oder siebenmal auf den Titel tippen. Dann kann
man sich an alle fünf Arenen beamen, Fake-Stops erzeugen, Sats und XP geben,
die Haunebu für 10 Minuten bekommen, alle Arenen meistern, das Lockmodul
einschalten, mit „Alle Fähigkeiten Stufe 3" alle Quest-Fähigkeiten gratis kaufen
und ausbauen (die erste Pool-Fähigkeit wird ausgerüstet) und mit „Quest starten" eine Mission direkt mit dem aktuellen Team
starten (Auswahl: Mission, Karte, Spiegelung; leer = Zufall). „Stefan ruft"
startet „Nie wieder duschen" und löst sofort die Kieser-Cutscene aus.

## Ibiza-Welt (August 2027)

Im normalen Spiel fliegt die Charter-Haunebu vom 1.8. bis 3.9.2027 hin (`docs/jahr/m08-ibiza.md`).

Im Test-Modus startet „Ibiza erkunden (Vorschau August)“ die offene Karte „Playa Rüther“: das ganze Resort an der Playa d'en Bossa zum
Herumlaufen, ohne Gegner, Zeit und Belohnung. Die Karte ist gedreht wie der Hotelplan (Meer unten) und 560 × 560 m groß.

- **Gebacken statt gekachelt:** Die Karte ist ein fertiges Pixel-Art-Bild (7168 × 7168 px, 32 px je Feld, 1 Feld = 2,5 m), zerlegt in
  Stücke von 512 px in vier Auflösungsstufen (`art/ibiza/*.webp`). Das Spiel lädt nur die sichtbaren Stücke (`js/quest/draw.js`,
  `bakedMap`). Baumkronen und Sonnenschirme liegen auf einer zweiten Ebene über den Figuren, die Rüther scheinen darunter durch.
  Das Feldraster in `js/quest/ibiza.js` dient nur noch der Kollision.
- **Echte Vorlage:** Grundrisse, Pools, Straßen und Parkbuchten stammen aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL), Rasen, Gehölz, Pflaster und Dachmaterial aus
  Masken, die aus einem Luftbild abgeleitet sind (`tools/ibiza/data/`, das Luftbild selbst liegt nicht im Repo). Alle Orte heißen wie im
  Hotel: La Sal, Xtra Time, Pool Palace mit Bossa, Ovalada mit Shake It!, The Stage, Kongresszentrum, Zentropia, La Doña, Il Palazzo,
  Portofino, Savina, Sa Prunera, First, Wine, Olivera, dazu Brücke, Minigolf, Strandclubs und die Salinen mit Flamingos.
- **Leben:** Liegen mit Gästen, Schirme, Autos, Busse und Boote sind gezeichnet; Spaziergänger, Schwimmer, Taxi, Segler, Jetski, Möwen
  und die Uferwellen bewegen sich (`js/quest/ibiza-life.js`, reine Kulisse ohne Spielwirkung).
- **Innenräume:** 29 Türen führen mit Ladebildschirm in 27 ebenfalls gebackene Innenkarten (1 Feld = 1,25 m; `tools/ibiza/inroom.py`,
  `infurn*.py`, `rooms_a/b/c/d.py`). Aufteilung und Einrichtung nach den offiziellen 3D-Rundgängen des Hotels: Lobby/Salinas, La Sal, Sa Prunera,
  La Doña + Il Palazzo (eine Karte, gemeinsame Bar), Xtra Time, First, Wine, Zentropia, Zimmer der 8 Flügel. Ohne Rundgang: Kongress (offizieller
  Tagungsplan), Portofino, Savina, Shops, Kinderclub, Strandclubs (nach Fotos). Befunde: `docs/superpowers/research/2026-12-15-ibiza-innen.md`.
  Seit v31 dazu, für die lebendige Welt: der **Fitnessraum** (eigene Tür, Lage nach Hotelplan), der **Personalbereich** hinter der Tür „Nur
  für Personal“ rechts der Rezeption (Küche des La Sal, Spülküche, Anlieferung zum Lieferhof, Personalgang, Wäscherei, Personalraum,
  Gepäckraum mit Fundbüro), von dort die Treppe aufs **Dach der Lobby**, Sauna, Dampfbad und Umkleide im Zentropia, Safe und Minibar in
  allen Zimmern und das **eigene Zimmer 3102** im Flügel 3000 (immer offen, niemand gemalt). Was davon belegt und was ausgedacht ist:
  `tools/ibiza/NOTES.md`, Abschnitt v31.
- **Ortsverzeichnis:** `js/ibiza/orte.gen.js` nennt jeden Ort der Anlage mit seinen Stellen (348 Orte: 70 außen, 27 Räume, 251
  Teilbereiche, davon 128 Zimmer; rund 10 650 Stellen: jeder Stuhl, jede Liege mit Reihe, Theken, Buffetstationen, Türen, Geräte,
  Bildschirme, Boote, feste Plätze der Tiere, dazu die Plätze der Statisten, die seit v32 das Spiel zeichnet). Es entsteht bei jedem Bake
  aus denselben Daten wie Bild und Kollision (`tools/ibiza/orte.py`), `test/ibiza.test.mjs` prüft es gegen die Karte.
  Grundrisse nach der Draufsicht der Rundgänge im Feldraster; nur der Innenraum (Terrassen, Strand, Meer liegen auf der Außenkarte). Türen
  führen auch von Raum zu Raum (Lobby ↔ La Sal, Lobby ↔ Xtra Time) und über einen zweiten Ausgang an eine andere Stelle draußen
  (Salinas-Terrasse); Ankunft immer an der Gegentür (`ibizaPortal` in `js/app.js`, `Room.doors` in `tools/ibiza/inroom.py`).
  Türen sind draußen unsichtbar: Ein Tipp auf ein Gebäude führt durch die nächste Tür dieses Gebäudes hinein (`buildingDoors`).
  Tür-Editor: Knopf „Türen“ in der Vorschau, Felder antippen, Liste kopieren → `tools/ibiza/doors_user.json` (`js/quest/ibiza-doors.js`).
  Unwetter: Starkregen und Überschwemmung nach Zeitplan (mindestens jeder vierte Tag), Knopf „Regen“ löst es in der Vorschau aus
  (`js/quest/ibiza-weather.js`, Flutkarte `art/ibiza/flood.png` aus `python tools/ibiza/flood.py`).
- **Laden:** Bildstücke kommen über eine Warteschlange (6 gleichzeitig, Neuversuch nach Fehlern); die gröbste Stufe und der Startausschnitt
  sind vor dem ersten Bild da, fehlende Stücke füllt die gröbere Stufe (`bakedMap`, `blitBaked`, `bakedWarm` in `js/quest/draw.js`).
- **Welt-Rahmen (lebendige Welt):** Über der Vorschau läuft der Rahmen aus `js/ibiza/` auf dem
  Ortsverzeichnis: Figuren mit Tagesablauf (Plätze nach Ankunft, Schlangen, Handtücher, zu zweit, Sprechblasen und Plausch), Gespräche,
  Orte mit Öffnungszeiten, Zugang und Karten (inklusive, Sats, Euro zum Tageskurs, Dinge), Urlaubszustand, Tasche und Kleidung,
  Sammlungen, Weltuhr mit eigener Urlaubszeit (Phasen, Themenabende, Ereignisse mehrmals am Tag und mit Augenblicken darin),
  Effekte im Bild, Bildschirme, Geräuschkulisse je Ort, Nebenbei-Aktivitäten (die Gruppe sitzt, liegt, schwimmt, steht an), Fahrzeuge
  auch auf dem Wasser, Wachen mit Blick in verbotenen Ecken, Zimmertüren mit Zimmerkarte, das eigene Zimmer (Schlafen beendet den
  Urlaubstag), Tageslicht auch innen, Missions-Startpunkte, Spielstand `save.ibiza`. Die Inhalte bauen neun Pakete
  (`js/ibiza/<paket>/`), jedes nur in seinen Dateien. Arbeitsanweisung, Datenformen und Prüfpflichten: `docs/ibiza-welt.md`; Tests
  `test/ibiza-welt/` (das Probe-Paket `test/ibiza-welt/probe/paket.js` benutzt jeden Baustein einmal). Acht Inhalts-Pakete sind
  zusammengeführt (rund 975 Figuren, 105 Ereignisse, 27 Sammlungen; Abschnitt „Zusammenführung“ dort): `zusammen.test.mjs` prüft das
  Zusammenspiel, `langlauf.test.mjs` lässt zwei Bots je 14 Urlaubstage laufen.
- **Missionen der Welt:** elf Missionen starten an ihrem Ort (Marke antippen), das Finale „Abreise“ nach den acht übrigen Pflichtmissionen; kein Missionsmenü,
  Hinweise geben Figuren, die Zettelwand an der Rezeption und die Übersichtskarte (nur Entdecktes). Eigene Mechaniken hängen am Haken
  `mission.regie`, Hochwasser und Koffer an `js/quest/flut.js`; bei Hochwasser läuft auch die Lobby der freien Welt voll. Alles dazu:
  `docs/ibiza-welt.md`, Abschnitt „Missionen“.
- **Neu backen:** `python tools/ibiza/bake.py all` (rund 20 Minuten, schreibt `art/ibiza/`, `js/quest/ibiza.js` und `js/ibiza/orte.gen.js`),
  nur die Innenräume `python tools/ibiza/export.py rooms` (einzelne: `rooms <id> …`), nur das Ortsverzeichnis `python tools/ibiza/orte.py`,
  ein Ausschnitt zur Kontrolle `python tools/ibiza/bake.py view X Y W H zoom datei.png` (Meter).
  Aufbau und offene Punkte: `tools/ibiza/NOTES.md`. Danach `python tools/make_sw.py`.

## Tests

    node --test "test/*.test.mjs" "test/jahr/*.test.mjs" "test/ibiza-welt/*.test.mjs" "test/park/*.test.mjs"

`test/jahr/` gehört zum Jahresplan 2027 (Monats-Rahmen, siehe [docs/jahr-2027.md](docs/jahr-2027.md)): `rahmen`, `kampf`, `engine` und
`probemonat` prüfen den Rahmen, je Monat gibt es `<monat>-a-*.test.mjs` (Missionen) und `<monat>-b-*.test.mjs` (Welt).

## Sprites und Icons neu erzeugen

    python tools/pixelate.py

Erzeugt alle Sprites und die PWA-Icons `sprites/icon-192.png` und
`sprites/icon-512.png`. Fotos liegen im Projektordner (nicht im Git). Ramona hat
noch kein Foto und einen Platzhalter. Generierte Grafiken (Bosse, Kulissen,
Quest-Gegner) und ihre Regeln: `art/README.md`.
