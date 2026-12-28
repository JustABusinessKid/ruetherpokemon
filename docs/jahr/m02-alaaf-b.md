# Alaaf & Ahoi (m02-alaaf), Agent B: Welt

> **Vermerk vom 28.12.2026:** Der Monat heißt jetzt „Alaaf“ (Banner ebenso) und läuft nur noch vom 1. bis zum 10.2.2027. Geblieben ist der
> Karneval: Kölsch-Buden, Kölschkranz, Jeck, Kamelle-Code, Alter Markt, Weiberfastnacht, Sitzung, Veedelszoch, Aschermittwoch. Christians
> Dosenbier-Fasten gilt weiter bis zum 27.3. (`sperren` trägt eigene Daten und hängt nicht am Fenster des Monats). Nach dem 10.2. zeigt der
> Monat nichts mehr. In den Mai gezogen (Monat `m05-zingst`, 11.–28.5.2027, `docs/jahr/m05-zingst.md`): Seebrücke Zingst mit der Möwe,
> Charter-Haunebu, Friesennerz (`ostsee`), Fischbuden, Möwen, Ticker und Sprüche der Ostsee, die Stefan-Ergänzungen, „Stefan ruft“ (Stand
> `rufZ`, `zusagen` jetzt in `save.jahr['m05-zingst'].sys`), die Erfolge Strandkorb-König, Satt geworden (gelogen) und Möwenfutter und ihre
> CSS (`css/jahr/m05-zingst.css`). Die Bilder liegen weiter in `art/jahr/m02-alaaf/b/`. Alles Weitere unten beschreibt den Stand vor dem Umzug.

## Annahmen über den Partner (Agent A)

- Missions-Kennungen aus „Feste Kennungen“: `m02-koelsch`, `m02-kamelle`, `m02-zoch`, `m02-nubbel` (Erfolge „Kölle Alaaf“ und „Nubbel
  verbrannt“, der Nubbel auf der Karte verschwindet nach `m02-nubbel`), `m02-strandkorb` („Strandkorb-König“), `m02-abschied` („Satt
  geworden (gelogen)“, laut Fassung 4 am Abschiedsessen, nicht mehr an „Ein Tisch für die Rubberts“).
- **„Karneval komplett = legendärer Jeck“ vergibt A** als `final` seines Karneval-Events (so steht es als Beispiel in
  `docs/jahr-2027.md`), „Zingst komplett = legendärer Ostsee-Rüther“ ebenso. Die Varianten `jeck` und `ostsee` sind angelegt. Die
  Bedingung „und das Dreigestirn“ kann ein Event nicht prüfen; den Sieg über das Dreigestirn belohne ich getrennt (legendärer Jeck
  nach Wahl, siehe unten). Hat A kein `final` am Karneval-Event, fehlt dieser eine Jeck: dann in `b/system.js` im `tick` ergänzen
  (alle vier Missionen `api.done(...)` und `api.state.sturz` → einmal `api.pick('legendaer', 'jeck', 'Karneval komplett')`).
- Das Dreigestirn auf dem Wagen in „Zoch kapern“ und die Fähigkeit „Bützchen“ baut A. Wer die Boss-Bilder dort zeigen will:
  `art/jahr/m02-alaaf/b/boss-prinz.png`, `boss-bauer.png`, `boss-jungfrau.png`.

## Was gebaut ist

Dateien: `js/jahr/m02-alaaf/welt.js` (Einstieg, Deko, Fenster, Erfolge), `b/kampf.js` (Bosse, Arenen, Patch), `b/system.js` (System
„Die Session“), `b/krawatte.js` (Minispiel), `css/jahr/m02-alaaf-b.css`, `art/jahr/m02-alaaf/b/alaaf.py` mit 30 PNGs,
Tests `test/jahr/m02-alaaf-b-{welt,kampf,system,zeit}.test.mjs`.

| Planpunkt | Wo | Kennung |
|---|---|---|
| Teilfenster und Tage | `welt.js` `teile`, `tage` | `karneval` 1.–9.2., `session` 4.–10.2., `weiber` 4.–9.2., `sitzung` 6.–9.2., `zingst` 11.–28.2.; Tage `weiberfastnacht`, `sitzung`, `veedelszoch`, `rosenmontag`, `nubbel`, `aschermittwoch` |
| Deko ab 1.2.: Konfetti, Luftschlangen, Haunebu als Karnevalswagen | CSS unter `body[data-jahr~="m02-alaaf"][data-jahr~="karneval"]`, Bilder `konfetti`, `luftschlange`, `wagen` | Look `karneval` |
| Kölsch-Buden statt Dosenbier-Stops | `welt.js` `stops` | Name, Bild `icon-koelsch.png`, Sprüche |
| Kölschkranz statt Glücksrad | `b/system.js` `koelsch()`, `on.stop`; CSS dreht `kranz.png` statt des Bierdeckels | Stand `koelsch`, `kranz`, `kranzAt`, `kraenze` |
| Kamelle statt Münze, Strüßjer statt Super-Münze | CSS (`.catch-stage .coin`), `welt.js` `items` | `kamelle.png`, `struessjer.png` |
| Jeck-Varianten (Börsenbulle, Funkenmariechen, Wunderbaum, Pirat, Prinzessin mit Credits-Zepter) | `welt.js` `skins`, CSS `.x-jeck-<rüther>::before` | Variante `jeck`, 25 % |
| Moshe ohne Kostüm verkauft „Der Kamelle-Code“ | `welt.js` `shop`, `band`, `deco` (Händler auf der Karte), `b/system.js` `haendler()` | Artikel `m02-kamellecode`, Inventar `kamellecode` |
| Arena „Alter Markt“, nur 4.–10.2., Dreigestirn als Boss-Rush | `b/kampf.js` | Arena `m02-altermarkt`; Bosse `m02-prinz` (Kurs-Verkauf lähmt, Titel gekauft), `m02-bauer` (Kamelle, Kamelle-Salve, Dreschflegel plus 70 Prozent), `m02-jungfrau` (Duftbaum-Giftgas, Blick in den Spiegel) |
| Belohnung Dreigestirn: legendärer Jeck nach Wahl | `b/system.js` `on.arenaWin` | Stand `sturz` |
| Weiberfastnacht: Minispiel Krawatten abschneiden | `b/krawatte.js`, Einstieg `krawatte` im Event-Screen | Stand `krawatte` (Bestwert) |
| Sitzung: Büttenrede als Gag mit Tusch | `b/system.js` `buettenrede()`, Einstieg `buette` | Stand `buette` |
| Veedelszoch 7.2.: Spawn-Boost | `welt.js` `spawn` (`double`) | – |
| Nubbel | `welt.js` `deco` (hängt bis zur Mission auf der Karte), Erfolg | `m02-nubbel-verbrannt` |
| Aschermittwoch: Kater-Bildschirm, Fischessen, Deko weg | `b/system.js` `tick`, `katerHtml`, Einstieg `kater`; Look `kater` | Stand `kater`, `fisch` |
| Dosenbier-Wurf bis Ostern gesperrt | `welt.js` `sperren` | 10.2.–27.3.2027, Kampf „Werfen mit Dosenbier“, Quest `beer` |
| Arena „Seebrücke Zingst“, dauerhaft, Boss Die Möwe | `b/kampf.js` | Arena `m02-seebruecke` (`bleibt`, `charter`, `refund: 0`), Boss `m02-moewe` (Sturzflug, Fischbrötchen-Raub, Schwarm, Futterkutter-Reste) |
| Charter-Haunebu gratis nach Zingst | Arena mit `charter: true`, 54.4433 / 12.6853 | 11.–28.2. |
| Stefan-Ergänzungen dauerhaft | `b/kampf.js` `PATCHES` (ab 11.2., ohne Ende): „Empfehlung des Hauses“ (Gift 4/s, 6 s, Fischplatte), Sprüche | – |
| „Stefan ruft: Heute Abend Küstenbengel?“ | `b/system.js` `on.quest`, `tick`, `stefanRuft()` | Stand `rufZ`, `zusagen` |
| Ostsee-Varianten im gelben Friesennerz, 25 % ab 11.2. | `welt.js` `skins`, CSS `.x-ostsee::before` | Variante `ostsee` |
| Deko ab 11.2.: Möwen, Fischbuden, Strandkörbe an den Arenen | `welt.js` `deco`, `stops`; CSS Look `ostsee` | – |
| Erfolge | `welt.js` `achievements` | `m02-alaaf`, `m02-dreigestirn`, `m02-nubbel-verbrannt`, `m02-strandkorbkoenig`, `m02-satt`, `m02-moewenfutter` |
| Online-Welt | `welt.js` `online.sync`, `board`, `system.sync` | sync-Feld `koelsch` (Kölsch-Zähler in der Rangliste), keine eigene Nachrichtenart |
| Jahresrückblick | `welt.js` `wrapped` | Karten `m02-koelsch`, `m02-krawatten` |
| Banner, Ticker, Sprüche | `welt.js` `banner`, `news`, `mix` | – |

Nicht gebaut, weil abgelehnt oder vom Fundament geliefert: BTC-Kurs, Moshe-Kostüm, Büttenrede als Minispiel, Figuren der Rubberts.

## Eigene Entscheidungen (im Plan offen)

- **Kölschkranz:** elf Kölsch je Kranz. Das n-te Kölsch bringt (n − 1) × 11 Sats zusätzlich zum Stop (voller Kranz 605 Sats), ab dem
  fünften wackelt die Karte 9 Sekunden, das elfte gibt dazu ein Strüßjer. Eine Stunde ohne Kölsch, und der Kranz beginnt neu.
- **Krawatten-Minispiel:** Christians Krawatte pendelt, „Schnipp!“ trifft in der Mitte. Elf Krawatten, jede schneller (1,8 s bis
  1,0 s je Pendelschlag) und knapper, drei Fehlschnitte, 45 Sekunden, Hildegard und Ramona wechseln sich ab. 111 Sats je Krawatte
  über dem eigenen Bestwert (höchstens 1.221). Spielbar vom 4. bis 9.2., nicht nur am Donnerstag.
- **Büttenrede:** fünf Pointen von Christian, Knopf „Tusch!“ (vorhandener Klang `win`), keine Wertung, keine Belohnung; hörbar 6.–9.2.
- **„Der Kamelle-Code“:** 1.111 Sats, einmal kaufbar, bringt nichts (nur ein Vermerk im Inventar).
- **Dreigestirn-Belohnung beim ersten Sieg** über alle drei („für alle drei Siege“, Fassung 2), nicht erst bei der Meisterung auf
  Level 5; deshalb kein `prize` an der Arena. Dazu eine Feed-Meldung. Wer lieber die Meisterung will: `prize` an die Arena setzen und
  `api.pick` in `on.arenaWin` streichen.
- **Level-Namen:** Alter Markt „Sessionseröffnung, Weiberfastnacht, Prunksitzung, Rosenmontag, Nubbelverbrennung“; Seebrücke „Flaute,
  Brise, Steife Brise, Sturmflut, Möwenfutter“.
- **Werte der Bosse:** Prinz 340 BTC, Bauer 380, Jungfrau 420, Möwe 560; Schaden und Zeiten in `b/kampf.js`. „Kamelle-Salve“ = die
  schnelle Attacke 6 Sekunden lang alle 1,5 s statt 2,3 s (schneller lässt die Engine keine Warnung zu).
- **Rüther-Regeln (nicht im Plan, als Gag):** Ramona ist gegen „Kurs-Verkauf“ immun (Unlimited Credits), Hildegard macht dem Bauern
  50 % mehr Schaden („Junge, du hast genug!“), der eigene Viktor ist gegen „Duftbaum-Giftgas“ immun, der Sturzflug der Möwe trifft
  Viktor 1,5-fach.
- **Fischbrötchen-Raub:** 10 % vom Konto, höchstens 500, unter 50 nichts; bei Sieg kommt alles zurück (`refund: 0`, ohne Aufschlag).
- **Veedelszoch:** doppelt so viele Spawns (`double`), davon wie immer ein Viertel Jecke. Ein höherer Jeck-Anteil nur für einen Tag
  geht mit `skins` nicht ohne zweite Variante (eigene Dex-Zeile).
- **Jecke spawnen 1.–9.2.**, nicht mehr an Aschermittwoch („alles vorbei, Deko weg“). An Aschermittwoch gelten normale
  Dosenbier-Stops, die Fischbuden kommen am 11.2.
- **Fischessen:** einmal 500 Sats. Der Kater-Bildschirm öffnet sich am 10.2. einmal von selbst.
- **„Stefan ruft“:** nach jeder dritten beendeten Mission (Monats-Missionen und Haunebu-Quests), höchstens einmal am Tag, als Frage
  nach der Mission (nicht mitten in der Karte: dafür gibt es keinen Haken). Ja = 300 Sats, Nein = nichts. Dauerhaft ab 11.2.
- **Dosenbier-Fasten** bis einschließlich Karsamstag, 27.3.2027 (Ostersonntag ist der 28.3.).
- **„Möwenfutter“** = Seebrücke gemeistert (Sieg auf Level 5).
- **Kein Ort für den Alten Markt** auf der Karte (nur Event-Screen): Der Plan nennt den Charter nur für Zingst.
- **Bilder der Dreigestirn-Bosse:** gezeichnetes Kostüm, als Kopf das echte Pixel-Gesicht aus `sprites/<id>.png` (Moshe: sein
  vorhandenes Porträt mit Fasanenfedern am Hut, Kette mit Preisschild). Viktor steht wie immer mit dem Rücken zu uns.

## Notausgang

Keiner. Keine Datei außerhalb der eigenen wurde geändert.

## Gemeinsame Tests, die jetzt reißen (nicht von mir zu ändern)

`test/jahr/probemonat.test.mjs` prüft an August-Daten, dass außer dem Probemonat nichts da ist. Dauerhafte Inhalte eines echten
Monats widersprechen dem, so wie der Plan und `docs/jahr-2027.md` sie verlangen:

- Zeile 71 und 281: `EXT.achievements()` enthält ab dem 1.2. die sechs Februar-Erfolge (Erfolge bleiben laut Fundament nach dem
  Fenster sichtbar). Trifft jeden Monat mit Erfolgen.
- Zeile 77 und 189: `J.bossDef('stefan')` hat ab dem 11.2. dauerhaft fünf Lade-Attacken (Stefan-Ergänzungen).
- Sobald A `m02-tisch` als `hq` anlegt, zählt Zeile 71 auch `EXT.hq().length` anders.

Betroffen: „1 Zeitfenster“, „4 Arenen und Bosse“, „7 Erfolge eines Monats“. Der Test muss beim Zusammenführen auf den Probemonat
filtern. „Ordner: …“ in `test/jahr/rahmen.test.mjs` reißt schon auf dem Ausgangsstand wegen `docs/jahr/auftrag-monat.md`.

## Im Browser ansehen (alles mit `?debug=1&slot=7&date=…`, im Debug-Menü „Alle Rüthers fangen“)

1. `date=2027-02-02T12:00`: Karte mit Konfetti, Luftschlangen an Arena-Schildern, Stops, Kopfzeile und Haunebu-Knopf; Kölsch-Buden;
   Moshe mit Kamelle und der Nubbel neben dem Spieler (antippen: Kauf-Popup bzw. Spruch). Stop drehen: der Kölschkranz dreht sich,
   Zahlen lesbar, Toast „Der Köbes stellt …“. Fünf Stops in Folge: die Karte wackelt. Fangen: Kamelle fliegt, mit Strüßjer das
   Sträußchen. Shop: Kopfzeile und Artikel „Der Kamelle-Code“. Jeck-Spawns: Kostüm über dem Gesicht, auch in Sammlung und Dex.
   Haunebu-Flug: Scheibe als Karnevalswagen. Event-Screen: Einstieg „Kölschkranz“.
2. `date=2027-02-04T12:00`: Event-Screen → „Weiberfastnacht“ → Minispiel einmal durchspielen (Krawatte, Zielband, Schere, Tempo
   fair?). Arena „Alter Markt“: Kulisse, drei Bosse nacheinander mit Bildern und Wurf-Animationen, Popup „Rüther nach Wahl“ nach dem Sieg.
3. `date=2027-02-06T19:00`: „Sitzung: Büttenrede“ mit Tusch.
4. `date=2027-02-07T12:00`: Banner „Veedelszoch“, mehr Spawns.
5. `date=2027-02-10T09:00`: Kater-Bildschirm öffnet sich von selbst, Fischessen, Karte grau, keine Deko; im Kampf ist „Werfen mit
   Dosenbier“ mit Schloss und Grund zu sehen.
6. `date=2027-02-12T12:00`: Möwen kreisen, Fischbuden, Strandkorb an den Arena-Schildern, Friesennerz-Spawns; Event-Screen:
   Charter „Seebrücke Zingst“ hinfliegen, Arena mit der Möwe (Fischbrötchen-Raub nimmt Sats, Sieg gibt sie zurück); Kieser-Arena:
   fünfte Attacke „Empfehlung des Hauses“. Drei Missionen beenden: „Stefan ruft“.
7. `date=2027-03-02T12:00`: Deko weg, Seebrücke in der Zielliste der Haunebu, Erfolge im Profil, Dex-Zeilen „Jeck“ und „Ostsee“.

## Ungeprüft

- Alles Sichtbare: die CSS (Konfetti-Ebene, Luftschlangen, Kranz über dem Glücksrad, `content: url(...)` für Münze und Flugscheibe,
  Strandkorb, Möwen, Wackeln), Layout des Minispiels und des Kater-Bildschirms auf Handybreite, Popups. Kein Browser im Auftrag.
- Das Minispiel und der Kater-Bildschirm laufen im Test nur gegen eine DOM-Attrappe (Ablauf und Buchung, nicht die Darstellung).
- Wie sich die Boss-Animationen (`show`) im Kampf anfühlen; Balance gegen echte Teams (im Test gewinnt ein Level-20-Team mit
  Ausweichen den Boss-Rush auf Level 5, ein untätiges Level-1-Team verliert).
- `tools/make_sw.py` nicht ausgeführt, `sw.js` unverändert.
