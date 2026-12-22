# Rabino Expo (m03-expo), Agent B: Welt

Monat „Rabino Empire Masterclass“, 1.–25.3.2027. Gebaut ist die Welt-Hälfte: Arena „Rabino Expo“ mit vier Guru-Ständen und Boss-Rush,
die drei Upsells, das System „Downline“, Coach-Rüther, Stundenplan, Zertifikat, Deko, Erfolge. Geprüft nur mit Tests, nicht im Browser.

## Annahmen über den Partner (Agent A)

- Missions-Kennungen wie in der Tabelle „Feste Kennungen“: `m03-lambo`, `m03-teilnehmer`, `m03-zypern`, `m03-paketflut`, `m03-bot`,
  `m03-insider`, `m03-kulisse`, `m03-masterclass`. Ein Modul gilt bei mir als abgeschlossen, wenn beide Missionen seiner Woche geschafft
  sind, in dieser Paarung: Woche 1 `m03-lambo` + `m03-teilnehmer`, Woche 2 `m03-zypern` + `m03-paketflut`, Woche 3 `m03-bot` +
  `m03-insider`, Woche 4 `m03-kulisse` + `m03-masterclass` (`js/jahr/m03-expo/b/plan.js` `MODUL_MISSIONEN`). Daran hängen Stundenplan,
  Zertifikat, der Erfolg „Zertifizierter Rabino Coach“ und der Titel in der Rangliste.
- „Ein abgeschlossenes Modul bringt einen Coach-Rüther in Episch“ ist eine Kapitel-Belohnung und liegt bei A
  (`chapters[].reward: { ruether: { rarity: 'episch', skin: 'coach', id: 'random' } }`). Die Variante `coach` ist angelegt. Bei mir
  vergeben nur die Stände etwas (Legendär auf Lv. 5).
- Das Finale ist die Mission `m03-masterclass`. Ihr erster Erfolg löst bei mir die Szene „Moshe rennt mit dem Koffer zum Flughafen“ aus
  und stellt Moshes Anzeige auf „Nächste Masterclass im April“ um.
- Arena-Kennungen, falls A sie nennen will: `m03-stand-lambo`, `m03-stand-dropshipping`, `m03-stand-bot`, `m03-stand-moshe`, `m03-rush`.
  Bosse: `m03-guru-lambo`, `m03-guru-dropshipping`, `m03-guru-bot`, `m03-guru-moshe`. Inventar des Monats (nur von mir benutzt):
  `premium`, `mentoring`, `kristall`, `ebook`.
- Solange A der leere Stub ist, läuft alles: Module stehen dann auf 0 von 2, nichts stürzt ab.

## Was gebaut ist

| Planpunkt | Wo | Kennung |
|---|---|---|
| Arena „Rabino Expo“, virtuell, ab jedem Montag ein neuer Stand mit 5 Leveln, Stände bleiben bis 25.3. | `welt.js` `arenas` | `m03-stand-lambo` (1.3.), `-dropshipping` (8.3.), `-bot` (15.3.), `-moshe` (22.3.) |
| Lambo-Guru: Autoschlüssel-Wurf, Leasing-Rate (nimmt Sats, Sieg gibt sie zurück), Drift (Betäubung), Story aus Dubai (Heilung) | `welt.js` `bosses` | `m03-guru-lambo`, Arena `refund: 0` |
| Dropshipping-Guru: Paket aus China, Lieferzeit 6–8 Wochen (lange Betäubung), Rückgabe ausgeschlossen (Gift), Neuer Shop (Heilung) | `welt.js` `bosses` | `m03-guru-dropshipping` |
| Trading-Bot-Guru: Signal-Ping, Signalgruppe (Gift), Bot hängt, 1000x Hebel (trifft auch ihn), Backtest (Heilung) | `welt.js` `bosses` | `m03-guru-bot` |
| Moshe: sein bekannter Boss plus „Masterclass-Upsell“ (nimmt Sats, Sieg gibt sie mit Rendite zurück) | `welt.js` `bosses` | `m03-guru-moshe`, Arena `refund: 0.1` |
| Boss-Rush am 25.3.: alle vier nacheinander in einem Kampf | `welt.js` `arenas` | `m03-rush` (nur 25.3.) |
| Jeder Guru auf Lv. 5: ein Coach-Rüther in Legendär | `welt.js` `arenas[].prize` | zufälliger Rüther, Variante `coach` |
| System „Downline“: rekrutieren, Sperre, tägliche Provision, je Woche ×1,5, Seltene zahlen mehr | `b/downline.js`, `b/screen.js` | `system` |
| Geheimer Zusammenbruch 18.–25.3., für alle gleich; Warnzeichen; vorher raus = Provision behalten; danach Provision weg, Exemplare zurück | `b/downline.js` `KOLLAPS`, `stufe`, `kollabieren`; `welt.js` `news`, `mix` | – |
| Feed „X ist rechtzeitig ausgestiegen“ / „X hat alles verloren“, online sonst nichts | `b/downline.js` | sync-Feld `m03titel` (nur der Titel) |
| Upsells: Premium-Modul 2.999 (nur Titel), Mentoring 9.999 (Anruf, Leitung tot), Mindset-Kristall 499 (+1 %, angezeigt +50 %) | `welt.js` `shop`, `fang`; `b/screen.js` `anruf` | `m03-premium`, `m03-mentoring`, `m03-kristall` |
| Coach-Rüther: Headset als Overlay, eigene Dex-Zeile, 25 % der Spawns | `welt.js` `skins`, `css/jahr/m03-expo-b.css` | `coach` |
| Event-Screen mit Stundenplan, Downline, Zertifikat | `welt.js` `system.sections`, `b/screen.js` | Einstiege `plan`, `downline`, `zert` |
| Zertifikat „Zertifizierter Rabino Coach“ als Bild zum Teilen | `b/screen.js` `zertCanvas`, `teilen` | – |
| Deko: Seminar-Plakate an allen Arenen | `welt.js` `deco` (Karte), CSS (Arena-Screen) | – |
| Deko: Dosenbier-Stops werden „Gratis-Webinar“, Glücksrad gibt Sats oder wertloses E-Book | `welt.js` `stops`, `system.on.stop` | Inventar `ebook` |
| Deko: Moshes Anzeige wirbt fürs Webinar und taucht doppelt so oft auf | `welt.js` `anzeige` (Notausgang) | – |
| Deko: Ticker mit Guru-Sprüchen und „Nur noch 3 Plätze!“ | `welt.js` `news` | – |
| Finale: Moshe rennt mit dem Koffer zum Flughafen, Anzeige läuft weiter mit „Nächste Masterclass im April“ | `welt.js` `system.on.quest`, `tick`, `anzeige`; `b/screen.js` `fluchtSzene` | – |
| Erfolge | `welt.js` `achievements` | `m03-coach`, `m03-ausgestiegen`, `m03-lambo-zurueck`, `m03-bot-abgeklemmt`, `m03-gesprengt` |
| Beitrag zum Jahresrückblick | `welt.js` `wrapped` | `m03-provision` |
| Grafik | `art/jahr/m03-expo/b/expo.py` (ein Skript für alles) | 3 Bosse, 5 Kulissen, `skin-coach`, 5 Icons, Plakat, Koffer, `fx-paket` |

Dateien: `js/jahr/m03-expo/welt.js`, `js/jahr/m03-expo/b/{downline,plan,screen}.js`, `css/jahr/m03-expo-b.css`,
`art/jahr/m03-expo/b/*`, `test/jahr/m03-expo-b-{kampf,downline,masterclass}.test.mjs` (dazu der Stub-Test).

Nicht im Plan des März und deshalb nicht angelegt: Charter-Ziel (die Arena ist virtuell), Geburtstag, Sperren, Stärkungen, Preisregel.

## So funktioniert die Downline

- Bis zu zehn Exemplare (Pyramide 1 + 2 + 3 + 4). Solange sie drin sind, sperrt sie der Rahmen (`api.lock`): kein Team, keine
  Fusion, kein Verkauf, kein Füttern. Das letzte freie Exemplar der Box bleibt draußen.
- Provision je Exemplar und Tag in Woche 1: Normal 20, Selten 40, Episch 80, Legendär 160 Sats. Je Modul-Woche mal 1,5.
  Sie landet am nächsten Morgen in einem Topf. Der Topf ist eine reine Funktion aus Mitgliedern und Zeit: verpasste Tage und alte
  Stände rechnen sich von selbst nach.
- Ausgezahlt wird nur beim Aussteigen, und Aussteigen ist endgültig (alle Exemplare zurück, kein Wiedereinstieg).
- Der geheime Zeitpunkt steht nicht als Datum im Code. Er wird aus einem festen Wort gerechnet, ist also für alle gleich:
  `node -e "import('./js/jahr/m03-expo/b/downline.js').then(d => console.log(new Date(d.KOLLAPS).toString()))"`.
- Warnstufen 1 bis 3 an den drei Tagen davor (Stufe 3 auch am Tag selbst): „Alles läuft super!“ steht je Stufe einmal öfter im
  Ticker; ab Stufe 1 die Meldung über verspätete Auszahlungen und Viktors Crash-Gerücht in seinen Sprüchen, ab Stufe 2 das Gerücht
  auch im Ticker; die Auszahlung des Vortags kommt erst um 6, 12, 18 Uhr. Die letzte kommt gar nicht mehr an.
- Wer beim Zusammenbruch noch drin ist: Topf weg, Exemplare frei, Feed-Meldung, Popup. Das greift auch, wenn der Stand erst Monate
  später wieder geöffnet wird (der Takt des Systems läuft ab dem 1.3. weiter).

## Eigene Entscheidungen (im Plan offen)

1. **Höhe der Provision** (20/40/80/160 je Tag, zehn Plätze): zehn legendäre Exemplare bringen bis zum 17.3. rund 35.000 Sats (höchstens
   42.400 bis zur letzten Auszahlung), eine gemischte Box rund 8.000. Zum Vergleich: eine Mission 4.000.
2. **Aussteigen ist endgültig, einzelne Exemplare kann man nicht herausnehmen.** Sonst könnte man täglich aus- und einsteigen, und
   das Risiko wäre weg. Der Preis für Spieler mit vielen Sats ist die Sperre der besten Exemplare.
3. **Bestimmung des geheimen Tages:** fest aus einem Wort gerechnet, zwischen 10 und 17 Uhr (nichts verlangt, abends zu spielen).
4. **Warnzeichen hängen am echten Zeitpunkt** (drei Tage Vorlauf). Wer aufpasst, kann es also wirklich merken.
5. **„Bot hängt (Betäubung)“ betäubt den Guru selbst** (3,5 s), nicht den Spieler. So hat es das Fundament als Baustein `selfStun`
   vorgesehen und in `test/jahr/kampf.test.mjs` mit genau diesem Namen geprüft.
6. **Erfolg „Lambo zurückgegeben“ = Stand des Lambo-Gurus gemeistert** (Lv. 5 heißt dort „Lambo zurückgegeben“). „Bot abgeklemmt“ und
   „Masterclass gesprengt“ hängen an den gleichnamigen Missionen. „Rechtzeitig ausgestiegen“ verlangt eine Auszahlung über 0.
7. **Coach-Rüther der Stände ist zufällig**, nicht nach Wahl (der Plan sagt „einen Coach-Rüther in Legendär“).
8. **Boss-Rush:** `refund: 0.1` für alles, was im Rush genommen wird; kein eigener Preis; Level-Namen von mir.
9. **Werte der Bosse** (HP 640/700/760/800, Schaden, Sats-Anteile 8 % bis 400 und 12 % bis 600) und **Level-Namen** der Stände.
10. **Rüther-Regeln** (im Plan nicht genannt, aber jeder Boss braucht Rüther-Bezug): Lambo-Guru trifft Christian 25 % härter,
    Hildegard hat einmal „Junge, komm mal her!“ (3 s Betäubung); beim Dropshipping-Guru ist Ramona gegen „Rückgabe ausgeschlossen“
    immun und Micha trifft 30 % härter; beim Trading-Bot-Guru trifft Christian 20 % schwächer, Viktor hat einmal „Crash-Gerücht“ (4 s).
    Keine eigene Wut-Phase: Es gilt die normale Wut bei 50 %, mit eigenem Spruch.
11. **E-Book:** Bei einem Drittel der Drehs gibt es statt der Sats ein E-Book (die Sats des Drehs werden wieder abgezogen, ein Toast
    sagt es). Das Rad selbst zeigt weiter den Sats-Betrag, weil der Stop-Screen keinen Haken dafür hat.
12. **Kristall:** einmal kaufbar, wirkt dauerhaft (+1 %), auch nach dem Fenster. Angezeigt werden +50 % im Shop, als Besitz-Zeile und
    einmal am Tag als Toast beim Fangen. Das Kleingedruckte (+1 %) steht im Stundenplan.
13. **Premium-Titel** steht im Stundenplan, auf dem Zertifikat und in der Rangliste (sync-Feld `m03titel`, nur im Fenster sichtbar).
14. **„Nächste Masterclass im April“** bleibt nach dem Finale bis zum 30.4. als Unterzeile der Anzeige stehen (ohne doppelte Häufigkeit).
15. **Stundenplan:** kommende Module erscheinen nur als „Modul n, ab Datum, wird noch aufgezeichnet“, ohne Guru und Inhalt. Die
    Beschreibungen der Erfolge nennen nichts aus späteren Wochen.
16. **Upsell-Preise sind fest** (`fixed: true`): Shop-Rabatte des BTC-Kurses ändern 2.999, 9.999 und 499 nicht.

## Notausgang-Blöcke (alle markiert mit `// >>> jahr:m03-expo-b … // <<<`)

| Datei | Zeilen | Was | Grund |
|---|---|---|---|
| `js/jahr/kern.js` | 674–696 (Dateiende) | `lesen(monat)`, `fangBonus()`, `anzeige()`, `anzeigePause(ad, alt, jetzt)`; setzt `EXT.fang` und erweitert `EXT.adText` | Zwei Haken fehlten: `fang(z, c)` (Zuschlag auf die Fangchance) und `anzeige(z, c)` (Text und Pause von Moshes Anzeige). `lesen` gibt den Lese-Kontext eines Monats, ohne dessen Teil im Spielstand anzulegen: `api.state` und `api.inv.get` legen ihn an, sobald man hinsieht, und mein Takt läuft ab dem 1.3. für immer. Steht am Dateiende, weil `EXT.adText` erst dort gesetzt ist. |
| `js/progress.js` | 41–44 | `catchChanceV3` addiert `EXT.fang()` | Die Fangchance kannte keinen Haken der Monate (Mindset-Kristall). Ohne Monat mit `fang` bleibt die Rechnung gleich. |
| `js/app.js` | 1072–1075 | `adTick` ruft `JAHR.anzeigePause(ad, save.ad, now)` | „Moshes Anzeige taucht doppelt so oft auf“: Die Pause zwischen zwei Fenstern hatte keinen Haken. |
| `js/battle-ui.js` | 128–134 und 1133–1135 | `satsZeile(arena, lost, won)` und ihr Aufruf im Kampf-Overlay | Das Overlay nannte bei jeder Arena Moshes Immobilien und rechnete mit 10 % Rendite. Monats-Arenen zahlen laut `arena.refund` zurück (0, 0.1 oder gar nicht). Betrifft jeden Monat mit einer Sats-Attacke; Moshes Anzeige bleibt unverändert. |

Alle vier sind reine Einfügungen, datengesteuert, ohne Monatsnamen im Code. Tests dazu: `test/jahr/m03-expo-b-masterclass.test.mjs`
(Kristall, Anzeige), `m03-expo-b-kampf.test.mjs` (`satsZeile`), `m03-expo-b-downline.test.mjs` (`lesen`).

## Gemeinsame Tests, die mit diesem Stand reißen (nicht von mir zu beheben)

- `test/jahr/probemonat.test.mjs`, Test „1 Zeitfenster …“ und Test „7 Erfolge eines Monats …“: Sie erwarten am 31.7. bzw. 3.8.2027
  genau null bzw. nur die drei Erfolge des Probemonats in `EXT.achievements()`. Sobald ein echter Monat vor August Erfolge hat (der
  Rahmen zeigt sie ab Monatsstart dauerhaft), stehen dessen Erfolge dabei: hier die fünf des März. Der Test müsste auf `m99-` filtern.
- `test/jahr/rahmen.test.mjs`, Test „Ordner …“: scheitert an `docs/jahr/auftrag-monat.md` aus Commit 77440c2 (der Name passt nicht
  auf das Muster des Tests). Das war schon vor meiner ersten Änderung so.

## Im Browser ansehen (ungeprüft, ich hatte keine Browser-Werkzeuge)

Jeweils `?debug=1&slot=7&date=…`, im Debug-Menü „Alle Rüthers fangen“.

1. `date=2027-03-02T12:00`: Banner „Rabino Empire Masterclass“ auf Karte und im Quests-Tab. Event-Screen: Einstiege Stundenplan,
   Downline, Zertifikat; unter „Arenen“ nur der Stand des Lambo-Gurus. Ticker mit Guru-Spruch und „Nur noch 3 Plätze!“. Stops heißen
   „Gratis-Webinar“ mit Laptop-Symbol. Neben jeder Arena auf der Karte ein Plakat, auf dem Arena-Screen oben rechts ebenfalls.
2. Stand des Lambo-Gurus: Kulisse, Boss-Bild, Level-Name „Probefahrt“. Im Kampf nicht ausweichen, bis „Leasing-Rate“ trifft, dann
   gewinnen: Im Overlay steht „Zurückgeholt: +… Sats“ (nicht „Immobilien“). Mit Hildegard im Team gibt es den Knopf „Junge, komm mal her!“.
3. Screen „Masterclass“ → Downline: „Rekrutieren“ öffnet die Liste, „Rein“ setzt ein Gesicht in die Pyramide, das Exemplar trägt in
   der Sammlung „Gesperrt“ und fehlt im Team. Reiter Stundenplan: Modul 1 mit Guru, Module 2 bis 4 „wird noch aufgezeichnet“.
4. Shop: Kopfzeile „Gratis-Webinar“, drei Upsells. Mentoring kaufen: drei Popups (Anruf, Moshe, Leitung tot). Kristall kaufen, dann
   einen Rüther fangen: Toast „+50 % Fangchance“.
5. Mehrmals an Stops drehen: Etwa jedes dritte Mal kommt der Toast mit dem E-Book.
6. Spawns: Etwa jeder vierte Rüther trägt das Headset; im Dex die Zeile „Coach“. Sitzt das Headset am Gesicht (Rahmen in Sammlung,
   Fang, Kampf, Marker auf der Karte)? Sonst `--skin-inset` in `css/jahr/m03-expo-b.css` anpassen.
7. Datum drei, zwei, einen Tag vor dem geheimen Zeitpunkt (siehe Befehl oben) mit einem Exemplar in der Downline: Ticker zeigt
   „Alles läuft super!“ öfter, die Downline nennt „Auszahlung von gestern: verspätet. Neuer Termin … Uhr.“ Datum danach: Popup „Die
   Pyramide ist zusammengebrochen“, Exemplare frei.
8. `date=2027-03-08T12:00`, `2027-03-15T12:00`, `2027-03-22T12:00`: je ein Stand mehr; jeden einmal starten (Kulisse, Boss, Attacken).
9. `date=2027-03-25T12:00`: zusätzlich „Rabino Expo: Boss-Rush“, vier Gegner nacheinander. Nach dem Finale `m03-masterclass` (Agent A)
   erscheint auf der Karte die Szene mit Moshe und dem Koffer; Moshes Anzeige (Debug „Anzeige jetzt“) zeigt die neue Unterzeile.
10. Alle acht Missionen geschafft: Reiter Zertifikat zeigt die Urkunde mit dem Gesicht des Team-Anführers samt Headset; „Teilen“ öffnet
    den Teilen-Dialog oder lädt das Bild herunter.
11. `date=2027-03-26T12:00`: nichts vom März mehr sichtbar außer den Erfolgen im Profil, der Dex-Zeile (wenn einer gefangen ist) und
    gefangenen Coach-Rüthern.

## Ungeprüft

- Alles Sichtbare: Screen „Masterclass“ im echten DOM (im Test nur mit einer Attrappe), das Zertifikat-Bild auf einer echten
  Leinwand, der Teilen-Dialog, die beiden Szenen, Sitz des Headsets, die Kulissen im Kampf, Plakate auf Karte und Arena-Screen.
- Die Animationen der neuen Attacken (`show`) im Kampf: Der Test prüft nur, dass die Bilder da sind und in der Warnzeit einschlagen.
- Die Zeilen in `js/app.js` und im Overlay von `js/battle-ui.js` laufen nur im Browser; getestet sind die Funktionen dahinter
  (`anzeigePause`, `satsZeile`).
- Die Feed-Meldungen in der echten Online-Welt (im Test über die Schnittstelle des Rahmens abgefangen).
- Zusammenspiel mit der Hälfte von A (in meinem Worktree ist sie der leere Stub).
