# Rüther GO v18/v19: Weihnachts- und Neujahrsupdate

Stand 2026-12-10, mit Sebi im Brainstorming abgestimmt. Zwei Releases:

- **v18 (Release 1):** Advent, Wichteln, Weihnachten. Soll vor dem 20.12. live sein (Wichteln beginnt am 20.).
- **v19 (Release 2):** Wrapped, Silvester, Neujahr. Soll vor dem 27.12. live sein.

Es spielen aktiv zwei Leute (Adolf, BTC). Deshalb: Arbeit in Missionen, Grafik und Animation, alles Online-Zeug so schlank wie
möglich. Anspruch von Sebi: grafisch und in der Animation auf dem bisherigen Niveau oder drüber, besonders beim Feuerwerk.

## 1. Grundregeln

1. **Rüther-Bezug.** Jede Mission dreht sich um die Macke eines Rüthers. Die anderen Rüther stehen als Hindernisse auf der Karte,
   mit ihrem echten Gesicht (`sprites/<id>.png`), nicht als gemalte Figur. Anonyme Wachen sind nur Beiwerk.
2. **Dinonuggets genau einmal:** als Weihnachtsessen in „Heiligabend bei Hildegard“. Keine Währung, kein Preis.
3. **Deutsche Bank** nur als Text, ohne Logo und Hausfarben (Repo und Pages sind öffentlich, die PIN schützt nur die Oberfläche).
4. **Moshe** bleibt würdevoll und undekoriert, keine religiösen Symbole, auch keine weihnachtlichen an ihm. Seine Berater dürfen
   Weihnachtspullis tragen. Grenzen aus der v12-Spec gelten weiter.
5. **Hitler, Goebbels, Himmler:** keine NS-Symbole, auch nicht als Deko. Neuer Kampfspruch von Hitler (Sebis Wortlaut):
   „Wollt ihr die TOTALE Weihnachten?“
6. **Musik:** nur eigene Chiptune-Fassungen gemeinfreier Lieder („Stille Nacht“, „O Tannenbaum“). Keine fremden Aufnahmen.
7. **Verpasste Türchen** werden nicht geschenkt. Man spielt die Mission nach.

## 2. Event-Uhr

Ein Modul `js/season.js` mit einer reinen Funktion `season(now)` → `{ look, advent, doorMax, wichteln, xmas, giftDay, wrapped,
rally, silvester, fireworks, blei, newyear, kieser }`. Alles im Spiel fragt nur diese Funktion. Gerätezeit, lokale Zeitzone.
Test-Modus: `?date=2026-12-24T18:00` setzt die Uhr (nur mit `?debug=1`), dazu ein Datumsfeld im Debug-Menü.

| Zeitraum | Was läuft | Look |
|---|---|---|
| bis 23.12. | Adventskalender (Tür n ab dem n. Dezember), Glühweinstände, Festliche Rüther | `advent` |
| 20.–23.12. | Wichteln: Geschenk packen | `advent` |
| 24.–29.12. | Bescherung, „Heiligabend bei Hildegard“ (ab 24.), „Stille Nacht, stinkende Nacht“ (ab 25.), Festliche doppelt | `fest` |
| 27.12.–1.1. | Santa Rally | |
| 27.–31.12. | Rüther Wrapped | |
| 30.–31.12. | Silvesterquest „To the Moon“ | `silvester` (ab 30.) |
| 30.12.–1.1. | Bleigießen | |
| 31.12. | Countdown ganztägig, Stunden-Neujahr, Feuerwerk 23–3 Uhr, Login-Bonus 23–3 Uhr | `silvester` |
| 1.–6.1. | Neujahrsvorsätze | `silvester` |
| 2.1. | Crash: Shop zum halben Preis | |
| 2.–6.1. | „Kieser-Neujahrsansturm“ | |
| 6.1. abends | Baum fliegt raus, danach Normalbetrieb | `normal` |

Kalendertüren und die vier großen Missionen bleiben bis 6.1. nachspielbar. Bescherungstage nur bis 29.12.

## 3. Adventskalender

### 3.1 Übersicht

Eigener Screen, erreichbar oben im Quests-Tab und über ein Banner auf der Karte. Raster mit 24 Türen im Pixel-Kneipen-Stil.
Zustände: verschlossen, heute (leuchtet, wackelt), offen, geschafft (Tür steht auf, dahinter das Belohnungsbild). Tipp auf eine
Tür: Titel, Ort, empfohlener Rüther, Belohnung, „Spielen“. Oben „n von 24“. Türen brauchen weder Haunebu noch gemeisterte Arenen.

Animation: Tür schwingt in zwei Stufen auf (Scharnier-Perspektive), Licht fällt heraus, Schnee rieselt vom Türrahmen. Beim
Abschluss fliegt eine Kugel von der Tür an den Baum im Menü (§7).

### 3.2 Regeln der Türchen

- Kleine Karte, rund 18×12 Felder, 2 bis 3 Minuten, eine Karte, keine Varianten, keine Spiegelung.
- Team: 1 oder 2 Rüther aus der eigenen Sammlung. „Empfohlen“ heißt: Mit diesem Rüther gibt es einen eigenen Kniff oder Spruch,
  Pflicht ist er nicht. Ausnahme Deutsche Bank: Christian solo. Wer keinen Christian hat, bekommt für die Mission einen
  Leih-Christian (wie Moshe über `QUEST_UNITS`, nie in `save.box`).
- Belohnung (Vorschlag): 2.000 Sats und 60 XP je Tür, an den Türen 6, 12, 18 zusätzlich 3 Super-Münzen. Alle 24: ein garantierter
  Festlicher Rüther in Legendär und der leuchtende Stern auf dem Baum.
- Erwischt werden kostet in den meisten Türchen Zeit statt Leben (§6.1).

### 3.3 Die 24 Türen

| Tag | Titel | Ort | Rüther | Ziel | Hindernis |
|---|---|---|---|---|---|
| 1 | Junge, komm mal her! | Weihnachtsmarkt | frei | Zum Glühwein und zurück | Hildegard am Plätzchenstand quatscht fest und hängt eine Plätzchentüte an (langsamer) |
| 2 | Dritte Kiste von links | Keller | Micha | Kisten öffnen, bis die Deko gefunden ist | Falsche Kisten: alte Controller, Micha bleibt hängen; Pinguine, Drohne |
| 3 | Alles muss raus | PC Sale | Ramona | 3 Sale-Schilder aufhängen | Detektive hängen sie nach einer Weile wieder ab |
| 4 | Plus 70 Prozent | Bruch, Verkaufsstand | Christian | Säge holen, Baum fällen, raustragen | Sägen macht Lärm, Ranger kommen in Schüben |
| 5 | Frostschutz | Mosel | Viktor | 3 Heizlüfter ausstecken | Platzwart, Dackel |
| 6 | Nur noch 12 Personen bestellen | Rabino-Lager | Ramona | 3 Pakete aus den Regalen holen | Viele Kartons sind leer; Berater |
| 7 | Mittagsruhe | Hildegards Haus | Micha | 3 Kabel holen, hinter dem Fernseher einstecken | Hildegard schläft, knarzende Dielen wecken sie |
| 8 | Der Auftritt | Deutsche Bank, Foyer | Christian solo | Ungesehen in den Saal | Kollegen: Smalltalk über Zinsen; Abteilungsleiter |
| 9 | Hauptgewinn | Weihnachtsmarkt | Micha | Gewinnerlos aus der Lostrommel fischen | Ramona verkauft vorne Lose und ruft „Feierabend!“ |
| 10 | Hashrate | Keller | Christian | 3 Lichterketten-Stecker gleichzeitig draußen | Hildegard steckt jeden wieder ein |
| 11 | Selbstgebrannt | PC Sale | Micha | 3 Rohlinge am Vorführ-PC brennen | Stehen bleiben beim Brennen; Chef-Detektiv |
| 12 | Der ist schief | Bruch, Schonung | Hildegard | Den einen geraden Baum finden und markieren | Ranger zählen Bäume |
| 13 | Kündigung | Rabino-Lager, Büroflur | Hildegard | Schreiben in Moshes Postfach | Berater verkaufen ein Upgrade (kostet Sats) |
| 14 | Geheimzutat | Hildegards Haus, Küche | Ramona | M&Ms in 3 Teigschüsseln | Hildegard pendelt zwischen Ofen und Telefon |
| 15 | Schrottwichteln | Deutsche Bank, Büro | Christian solo | Dose Bier gegen das beste Geschenk tauschen | Kollegen schauen nur bei Karaoke zur Bühne |
| 16 | Eisbaden | Mosel, Altarm | frei | Übers Eis zum Parkplatz | Stefan am Steg; jede Eisplatte trägt nur einmal |
| 17 | Hier Bitcoin | Weihnachtsmarkt | Christian | 3 Schilder „Wir akzeptieren Bitcoin“ aufhängen | Budenbesitzer; Viktor hält Vorträge, um ihn ist die Gasse leer |
| 18 | Glühbier | Keller, Heizungsraum | Christian | 3 Dosen an der Bitcoin-Heizung wärmen | Zu lange: Dose platzt, Knall ruft Pinguine |
| 19 | Der letzte Controller | PC Sale | frei | Vor den Trollkids am Regal sein | Wettrennen; Detektive halten beide auf |
| 20 | Sein neues Video | Rabino-Lager, Drehset | Viktor | Dreimal durchs Bild laufen | Berater werden jedes Mal wachsamer |
| 21 | Passwort | Mosel, Büro | Micha | Passwort ablesen, Router neu starten | Dackel mit Weihnachtsmütze, Platzwart |
| 22 | Vice President | Deutsche Bank, Vorstandsetage | Christian solo | Türschild am Eckbüro tauschen | Sicherheitsdienst, Putzkolonne; „Plus 70 Prozent“ öffnet Türen |
| 23 | Vergessen | Bruch, Rangerstation | Micha | Geschmückten Baum vom Hof tragen | Rennen geht nicht, sonst klirrt es |
| 24 | Wunschzettel | Hildegards Haus, Obergeschoss | Christian | 3 Wunschzettel tauschen | Viktor diskutiert im Flur vor dem Bad; Umweg über den Balkon |

Jeder Schauplatz kommt dreimal vor, nie zweimal hintereinander. Verteilung: Christian 8, Micha 6, Ramona 3, Hildegard 2, Viktor 2,
frei 3.

### 3.4 Die acht Schauplätze

| Thema | Kulisse | Neue Gegner und Figuren |
|---|---|---|
| `markt` Weihnachtsmarkt Worringen | neu | Glühwein-Trinker (torkelt), Security, Nikolaus-Darsteller, Budenbesitzer |
| `haus` Hildegards Haus | neu (auch für Heiligabend und Stille Nacht) | Tanten |
| `bank` Betriebsfeier Deutsche Bank | neu | Kollege, Abteilungsleiter, Sicherheitsdienst, Putzkolonne |
| `lager` Rabino-Versandlager | neu, auf Basis `zypern` | Berater im Weihnachtspulli, Moshe |
| `bruch` Worringer Bruch | vorhanden, verschneit | Ranger |
| `keller` Keller der Rütherschanze | vorhanden, Lichterketten | Pinguin, Drohne |
| `pcsale` PC Sale | vorhanden, Weihnachtsgeschäft | Detektive, Trollkids |
| `mosel` Mosel im Winter | vorhanden, vereist | Platzwart, Dackel, Stefan |

Rüther als Hindernis (Hildegard, Viktor, Ramona, Micha, Christian) sind eigene Gegner-Typen mit dem echten Gesicht.

## 4. Große Missionen

Alle vier haben 2 Karten mit Varianten und Spiegelung wie die bisherigen sechs. Belohnung (Vorschlag): 12.000 Sats für Heiligabend
und Stille Nacht, 10.000 für To the Moon und Kieser.

### 4.1 Heiligabend bei Hildegard (v18, ab 24.12.)

Die Rüthers haben ihre Geschenke noch im Auto und müssen sie ungesehen unter den Baum legen, bevor Hildegard zum Essen ruft.

- Jeder trägt ein Geschenk vom Auto ins Wohnzimmer. Mindestens 3 müssen unter dem Baum liegen.
- Hildegard pendelt zwischen Küche, Esszimmer und Wohnzimmer. Wer mit Geschenk gesehen wird, gibt es ab und hilft beim Tischdecken
  (steht fest).
- **Ofen-Uhr:** Die Dinonuggets im Ofen sind die Zeitgrenze, Anzeige von blass über goldbraun bis verbrannt. Am Ofen
  runterdrehen bringt Zeit, man steht dabei aber in Hildegards Runde. Verbrannt = Hildegard alarmiert, Mission gescheitert.
- Schlussbild: alle am Tisch vor einem Teller Dinonuggets.
- Karten: **Vorderhaus** (Einfahrt, Flur, Küche, Esszimmer, Wohnzimmer; eng, viele Türen) und **Gartenseite** (Garten im Schnee,
  Terrasse, Wintergarten, Garage, Wohnzimmer von hinten; offen, Schneemänner und Hecken als Deckung).
- Varianten: **Ruhe vor dem Sturm** (nur Hildegard, Viktor auf dem Sofa), **Verwandtschaft ist da** (zwei Tanten im Flur),
  **Stromausfall** (alle sehen nur halb so weit, auch die Ansicht wird dunkel).

### 4.2 Stille Nacht, stinkende Nacht (v18, ab 25.12.)

Umgedreht: Man spielt die Familie und treibt Viktor ins Bad, bevor die Verwandtschaft klingelt.

- Team 2 oder 3 Rüther, Viktor nicht wählbar. Viktor läuft selbstständig (§6.7).
- Ziel: Viktor steht im Bad und die Tür ist zu.
- Viktors Abwehr: Wer ihm allein zu nahe kommt, landet in der Diskussion (steht fest). Ab und zu eine Giftgas-Wand im Flur.
- Werkzeug: 3 Stück Seife, auslegen und wieder aufheben. An Seife geht Viktor nicht vorbei.
- Erfolg: Duschszene mit Dampf. Gescheitert: Kaffeetrinken bei offenen Fenstern, alle im Mantel.
- Karten: **Obergeschoss** (Flur, Zimmer, Bad am Ende, Balkon als Viktors Schleichweg) und **Garten und Gartenhaus** (Ziel ist
  der Gartenschlauch an der Hauswand).
- Varianten: **Besetzt** (Tante im Bad, Hildegard ruft zum Kuchen), **Eingeschlossen** (Viktor in der Abstellkammer, Schlüssel
  suchen), **Verstärkung** (Stefan will ihn zum Kieser holen; schafft er es zuerst: halbe Belohnung, Kieser-Zähler +1).

### 4.3 To the Moon (v19, nur 30. und 31.12.)

Christian will die größte Rakete. Sie liegt im Container hinter dem Verkaufszelt.

- Auf der Karte: Hildegard sammelt Böller ein („Denkt an eure Finger!“), Ramona verkauft abgelaufene Böller von 2019 (leicht zu
  bekommen, zischen nur, taugen als Ablenkung), Micha steht seit fünf Uhr in der Schlange und hält Vordrängler auf, Ordnungsamt.
- Karten: **Parkplatz bei Nacht** (Zelt, Schlange, Autos) und **Hinterhof** (Container, Gabelstapler).
- Belohnung: Fähigkeit **Böller** dauerhaft im Pool jedes Rüthers, Stufe 1 gratis, Stufen 2 und 3 zum üblichen Preis. Sehr
  laute Ablenkung, lockt alle Wachen in Hörweite. Bleibt nach dem Event.

### 4.4 Kieser-Neujahrsansturm (v19, 2.–6.1.)

Das Studio ist voll mit Vorsatz-Leuten. Probetraining mit Stefans Gutschein.

- Ziel: an 3 Geräten trainieren (stehen bleiben), ohne dass Stefan einen ins Beratungsgespräch über Bulletproof Coffee zieht.
- Auf der Karte: Hildegard tratscht an der Beinpresse, Micha sitzt auf einem Gerät am Handy, Christian erklärt am Empfang Bitcoin.
  Erst weglocken, dann trainieren.
- Karten: **Gerätefläche** und **Umkleide mit Empfang**. Kulisse `bg-kieser` ist vorhanden.

## 5. Systeme

### 5.1 Glühweinstände, Festliche Rüther (v18)

- Dosenbier-Stops heißen und sehen aus wie Glühweinbuden. Gleiches Glücksrad, weihnachtliche Preise. Nach dem dritten Glühwein in
  einer Stunde schwankt die Karte ein paar Sekunden.
- **Festliche Rüther:** Exemplare mit `skin: 'fest'` (Mütze über dem Gesicht, Schnee-Aura; Gesicht bleibt frei). Erscheinen bis
  29.12., vom 24. bis 29. doppelt so oft. Eigene Dex-Zeile je Rüther. An Silvester `skin: 'party'` (Partyhut).
- Moshes Anzeige bekommt den Text „Das Premium-Geschenk, nur noch 12 Personen bestellen bis Heiligabend“.

### 5.2 Wichteln (v18, 20.–23.12.)

- Beim ersten Öffnen im Zeitraum: eins von drei Schrott-Geschenken wählen, dazu einen Spruch aus einer festen Liste. Kein Freitext.
- Technik: eine neue signierte Nachricht `wichtel` über das vorhandene ntfy-Topic, `js/online-merge.js` sammelt sie in
  `state.json`. Am 24. sortiert jedes Gerät die Teilnehmer nach Schlüssel, jeder beschenkt den Nächsten. Bei zwei Spielern ist
  das ein Tausch.
- Auspacken bei der Bescherung, mit Name und Gesicht des Wichtels.
- Allein, offline oder zu spät: Moshe wichtelt sein Premium-Geschenk.

### 5.3 Bescherung (v18, 24.–29.12.)

Jeden Tag packt man ein Geschenk aus, mit Auspack-Animation (Schleife ziehen, Papier reißt in Pixelfetzen, Gesicht des Schenkers
springt heraus). Verpasste Tage sind bis zum 29. nachholbar.

| Tag | Von | Geschenk |
|---|---|---|
| 24. | Hildegard | Selbstgestrickter Pulli. Der Avatar ist nur ein Gesicht, deshalb wird der Pulli ein Profilrahmen (Strickmuster), der in Profil, Rangliste und Lobby zu sehen ist |
| 25. | Christian | Sats, nach einem Bitcoin-Vortrag, der sich 10 Sekunden nicht wegklicken lässt |
| 26. | Micha | PS3 ohne Controller (kleine Sats). Wer Tür 19 geschafft hat, hat den Controller: großer Bonus |
| 27. | Ramona | Abgelaufene Schoko-Weihnachtsmänner: zufällig ein Bonus oder ein kleiner Nachteil für einen Tag |
| 28. | Viktor | Selbstgemachtes Parfum: Deobombe gratis auf Stufe 1 für alle, die sie noch nicht haben |
| 29. | Stefan | Kieser-Gutschein und Bulletproof Coffee (einen Tag schneller in Quests) |

### 5.4 Rüther Wrapped (v19, 27.–31.12.)

Karten zum Durchtippen, am Ende ein Titel nach Spielstil, Teilen als Bild (Canvas → Teilen-Dialog).

- Das Spiel gibt es erst seit dem 3.10.2026, „seit Spielbeginn“ ist also das Jahr 2026. Alle vorhandenen Zahlen gelten ohne
  Einschränkung als Jahreszahlen.
- **Schon vorhanden:** `stats.catches`, `arenaWins`, `stops`, `fusions`, `specials`, `dodges`,
  `maxCombo`, `haunebuWins`, `haunebuSummons`, `moshe`; je Mission `questLog` mit `best`, `wins`, `kieser`, `fines`, `clean`;
  Dex, Sammlung, Trainer-Level.
- **Nie mitgeschrieben:** verdiente Sats insgesamt, Fänge je Rüther, Spieltage. Die lassen sich nicht nachträglich ermitteln.
  v18 zählt sie ab Release mit; nur diese drei Karten tragen den Zusatz „seit dem Update“. Der Lieblings-Rüther kommt
  stattdessen aus der Sammlung (meiste Exemplare, höchstes Level, im Team).
- Titel: „Du bist ein Christian“ (meiste Sats), „ein Viktor“ (meiste saubere Quests), „ein Micha“ (meiste Kampf-Spezials),
  „eine Hildegard“ (meiste Fänge), „eine Ramona“ (meiste Fusionen und Verkäufe).

### 5.5 Santa Rally und Crash (v19)

- 27.12.–1.1.: Jede Sats-Belohnung wird täglich größer (+10 % je Tag, am 1.1. +60 %). Kurs-Chip oben mit steigender Kerze.
- 2.1.: Crash-Animation (rote Kerze fällt durch den Bildschirm), an dem Tag alles im Shop zum halben Preis.

### 5.6 Silvester (v19, 31.12.)

- Countdown den ganzen Tag oben auf der Karte.
- Zu jeder vollen Stunde ist irgendwo Neujahr: Lichtblitz, Ortsname, kleiner Sats-Regen.
- 23–3 Uhr: Feuerwerk (§7.3), eigene Raketen per Tipp auf die Karte.
- Mitternacht: Finale über den ganzen Bildschirm, „2027“, Feed-Eintrag „X ist reingerutscht“.
- Login-Bonus 23–3 Uhr: Sats-Paket und ein garantierter seltener Rüther mit Partyhut.

### 5.7 Bleigießen (v19, 30.12.–1.1.)

Einmal am Tag: Löffel über die Kerze halten (gedrückt halten), ins Wasser kippen, ein Klumpen entsteht (zufällige Pixelform aus
dem Tages-Seed). Das Spiel deutet ihn als Prophezeiung für einen Rüther und gibt einen kleinen Bonus für den Tag.

### 5.8 Neujahrsvorsätze (v19, 1.–6.1.)

Am 1.1. verkündet jeder Rüther seinen Vorsatz. Jeden Tag eine Vorsatz-Quest im Quests-Tab. Die Vorsätze scheitern nach Drehbuch,
einer pro Tag, jeder mit kurzer Szene: 2.1. Viktor (duschen), 3.1. Christian (kein Bitcoin, kauft den Dip), 4.1. Micha (weniger
zocken), 5.1. Ramona (nichts Abgelaufenes), 6.1. Hildegard (nicht tratschen).

### 5.9 Abschluss (6.1.)

Der Baum fliegt aus dem Fenster. Es bleiben: Böller, Strick-Rahmen, Festliche und Party-Rüther, Erfolge (Kalender voll, alle vier
Missionen, um Mitternacht dabei gewesen).

## 6. Neue Mechaniken in der Quest-Engine

Vorhanden und wiederverwendbar: Tragen mit Verlangsamung (`ITEM_SLOW`), Ziele mit Dauer (`ACT_MS`), Erwischen mit Szene statt
Schaden (Stefan, Moshes Video), Bellen (Dackel), Sicht und Deckung, Stecker, Ventile, Feuer. Neu:

1. **Festquatschen:** Gegner-Eigenschaft `talks: ms`. Wer gesehen wird, steht so lange fest, Sprechblase mit Spruch, kein Schaden.
   Optional `tag` (Plätzchentüte: dauerhaft langsamer) oder `cost` (Upgrade: Sats).
2. **Zurücksetzer:** Gegner mit `resets: 'plug' | 'sign'`. Kommt er an einem erledigten Ziel vorbei, macht er es rückgängig.
   Zieltyp `all`: Alle müssen gleichzeitig erledigt sein.
3. **Wecken:** Karten-Zeichen für knarzende Dielen. Jeder Tritt füllt eine Weck-Leiste, voll = gescheitert.
4. **Lärm-Aktion:** Aktionen mit `noise` (Sägen, Rennen mit dem Baum) locken Wachen im Umkreis an.
5. **Suchen:** Kisten und Kartons mit zufälligem Inhalt aus dem Missions-Seed (Treffer, Niete, Falle).
6. **Wettrennen:** eine gegnerische Gruppe mit eigenem Ziel (Trollkids). Wer zuerst da ist, gewinnt.
7. **Fliehender Viktor:** eigener Zustand `flee`. Jeden halben Schritt wählt er das Nachbarfeld mit dem größten Wegabstand zu
   allen Verfolgern (`js/quest/path.js`), Seife zählt als Wand, das Zielfeld (Bad, Schlauch) meidet er, solange ein anderes Feld
   frei ist. Eingekreist und ohne freies Feld geht er ins Ziel. Braucht die meiste Testzeit.
8. **Eisplatten:** Karten-Zeichen, das nach dem Betreten zu Wasser wird.
9. **Ofen-Uhr:** Zeitgrenze mit eigener Anzeige und einer Aktion, die sie verlängert.
10. **Takt-Aufmerksamkeit:** Gegner schauen im Wechsel weg (Karaoke, Telefonat). Die Ansicht zeigt den Takt.
11. **Ware abnehmen:** Gegner mit `confiscate` nimmt getragene Sachen ab, ohne zu fangen.

Jede neue Mechanik bekommt einen Engine-Test in `test/`.

## 7. Look, Grafik, Animation

### 7.1 Drei Looks

`body`-Klasse aus `season().look`: `advent`, `fest`, `silvester`. Farben und Rahmen über Variablen in `css/theme.css`, Grafiken
über Varianten in `art/`. Der Stil-Satz aus `art/README.md` gilt weiter, ergänzt um „snow-covered, warm fairy lights, winter
evening“.

**Überall geschmückt:**
- **Haunebu:** Lichterkette um den Rand (läuft als Lauflicht), Tannenbaum auf der Kuppel, Geweih, Traktorstrahl rot-grün,
  Glöckchen beim Landen, Schlitten-Silhouette über der Karte. Hitler regt sich im Kampf über die Deko auf.
- **Karte:** Schnee in drei Tiefenebenen mit Windböen, kühler Kachelton, Fußspuren hinter dem eigenen Marker, Mützen auf den
  Rüthern, Glühweinbuden mit Dampf, Arenen mit Schneehaube und blinkender Lichterkette.
- **Menü:** verschneite Pixel-Kneipe als Titelbild, Schneerand auf Tab-Leiste und Sats-Pille, Eiszapfen an Knöpfen,
  Adventskranz mit einer Kerze je Adventssonntag.
- **Dein Baum:** Tannenbaum im Menü, je geschaffter Tür eine Kugel, bei 24 leuchtet der Stern. Ab `fest` volle Beleuchtung.
- **Fangen:** Christbaumkugel statt Münze (zerspringt bei Fehlwurf in Scherben), Adventskranz als Fangring, Schneeflocken statt
  Konfetti.
- **Kampf:** Bernd mit Mütze, PS3 mit Schleife, Bitcoin-Heizung als Kamin mit Strümpfen, Tachionenbitcoin als Christbaumkugel,
  verschneite Arena-Kulissen.
- **Alte Quests:** Pinguine mit Weihnachtsmützen, Drohnen mit Lichterkette, Berater im Weihnachtspulli.
- **Shop:** Ramonas Weihnachts-Sale-Schild, Lockmodul als Plätzchenduft, Super-Münze als Schoko-Goldtaler.
- **Texte:** je Rüther und Boss fünf Weihnachtssprüche in `LINES`, Weihnachtsmeldungen im Ticker.
- **Schalter:** „Schneefall aus“ im Profil. Die übrige Deko ist immer an.

### 7.2 Ton

Glöckchen-Schicht auf den vorhandenen Tönen (`js/audio.js`, weiter rein synthetisch). Zwei Chiptune-Melodien für Menü und
Kalender. Silvester: Pfeifen beim Aufstieg, Knall mit Verzögerung nach Höhe, Knistern, Haptik.

### 7.3 Feuerwerk

Eigenes Canvas-Modul `js/fireworks.js`, Partikel mit additivem Mischen, läuft über Karte und Menü.

- **Rakete:** Aufstieg mit Funkenschweif und leichtem Schlingern, Pfeifton.
- **Effekte:** Kugel, Ring, Weide (lange hängende Schweife), Palme, Crossette (Splitter platzen ein zweites Mal), Knisterwolke,
  Doppelfarbe, **₿-Form** in Gold, und **Gesichter-Feuerwerk**: Die Rakete zerplatzt in das Pixel-Gesicht eines Rüthers, das
  kurz am Himmel steht und dann als Funken herabfällt.
- **Licht:** Jeder Knall hellt Karte und Oberfläche kurz in seiner Farbe auf. Rauch bleibt stehen und zieht mit dem Wind.
- **Eigene Raketen:** Tipp auf die Karte startet eine, gedrückt halten lädt eine Batterie mit fünf Schuss.
- **Mitternacht:** 60 Sekunden festes Finale. Countdown-Ziffern aus Funken ab 10, dann „2027“ als stehendes Funkenbild, danach
  Dauerfeuer in Wellen, zum Schluss alle fünf Gesichter nacheinander und ein goldener Regen.
- **Leistung:** Partikel-Obergrenze nach Gerät, Bildrate wird gemessen und die Dichte halbiert, wenn sie unter 40 fällt.
  Ist das eingebettete Browser-Pane versteckt, läuft kein rAF (bekannt): Tests brauchen einen Schrittmodus mit fester Zeit.

### 7.4 Neue Grafiken (Überschlag)

- 4 neue Kulissen (Markt, Haus, Bank, Lager) und 2 Cutscene-Hintergründe (Esstisch mit Nuggets, Bad mit Dampf).
- Rund 14 neue Quest-Figuren und rund 25 Quest-Objekte (Baum, Geschenk, Ofen, Seife, Säge, Lostrommel, Rakete, Geräte …).
- Winter-Fassungen der 4 vorhandenen Quest-Themen und der 5 Arena-Kulissen, Deko-Schichten für 6 Bosse und die Haunebu.
- Kalender (Türen, Rahmen), Baum mit Kugeln, Adventskranz, Geschenkpapier, Strick-Rahmen, Wrapped-Karten, Blei-Löffel.
- Weg der Erzeugung ist offen, siehe §10.

## 8. Technik und Auslieferung

- Neue Module: `js/season.js`, `js/advent.js` (Kalender-Screen und Fortschritt), `js/fireworks.js`, `js/snow.js`. Türchen als
  Missionen in eigener Datei `js/quest/advent-missions.js`, gleiche Datenform wie `MISSIONS`.
- Spielstand: `save.event = { doors: {}, gifts: {}, wichtel: null, blei: {}, vows: {}, bonus2027: false }`, dazu die neuen
  Zähler in `stats`. `skin` am Exemplar. Alles durch die vorhandene Spielstand-Prüfung in `js/progress.js`.
- Je Release: `VERSION` und `NEWS` in `js/app.js`, `versionCode` und `versionName` in `native/android/app/build.gradle`,
  `sw.js` neu erzeugen (`tools/make_sw.py`), APK als Release `app-v18` bzw. `app-v19`, dann erst `version.json`
  (`minV` und `force` bleiben an, damit beide Spieler die neue Fassung sicher haben).
- Online: nur `wichtel` und der Mitternachts-Feed sind neu. Tests nie ins echte Topic, nur `?online=ruether-go-test-…`.

## 9. Tests

- `test/season.test.mjs`: jede Grenze der Tabelle in §2, auch 31.12. 23:00, 1.1. 03:00, 6.1.
- `test/maps.test.mjs`: Für jede Karte (alte und neue, jede Variante, gespiegelt und ungespiegelt) sind Start, alle Ziele und
  der Ausgang erreichbar; Eis-Karten sind lösbar (Suche über die Platten).
- Je neuer Mechanik aus §6 ein Engine-Test. Fliehender Viktor: Er ist mit 2 Einheiten und 3 Seifen auf jeder Karte fangbar und
  läuft nie von selbst ins Ziel.
- `test/wichtel.test.mjs`: gleiche Zuteilung auf jedem Gerät, niemand beschenkt sich selbst, Sonderfall ein Teilnehmer.
- Sichtprüfung im Browser je Look und für das Feuerwerk (Schrittmodus), dazu einmal auf einem echten Handy.

## 10. Offen

1. **Grafik-Erzeugung: entschieden (Sebi, 10.12.): von Hand.** Alles als PIL-Pixelart wie in `art/moshe.py` und `art/v13.py`
   (ein Skript je Runde, 1-px Flaschengrün-Kontur, NEAREST ×4, kein Bildmodell). Folge: Die Wirkung kommt aus Animation und
   Schichten (Schnee, Lichterketten als Lauflicht, Dampf, Partikel), nicht aus aufwendigen Standbildern. Winter-Fassungen
   vorhandener Kulissen entstehen als Deko-Schicht über dem alten Bild statt als neues Bild.
2. Belohnungshöhen in §3.2 und §4 sind Vorschläge.
3. Die drei Schrott-Geschenke und die Spruchliste fürs Wichteln.
4. Die Weihnachtssprüche je Rüther: am besten mit Sebis Insidern.
