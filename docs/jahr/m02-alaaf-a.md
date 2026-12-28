# Alaaf & Ahoi (m02-alaaf), Agent A: Missionen

> **Vermerk vom 28.12.2026:** Der Monat heißt jetzt „Alaaf“ und läuft nur noch vom 1. bis zum 10.2.2027 (Karneval, vier Missionen).
> Die Ostsee-Kur in Zingst (fünf Missionen, Event `m02-zingst`, Abschluss „Zingst komplett“) ist in den Mai gezogen: eigener Monat
> `m05-zingst`, 11.–28.5.2027, Karten in `js/jahr/m05-zingst/a/zingst.js`, Tests `test/jahr/m05-zingst-a-*.test.mjs`, Übergabe
> `docs/jahr/m05-zingst.md`. Hier geblieben und von der Kur mitbenutzt: `a/bau.js`, `a/schauplatz.js` (je Monat ein Teil: `TEILE`) und die
> Grafik. Alles Weitere unten beschreibt den Stand vor dem Umzug; Termine der Kur im Februar gelten nicht mehr.

## Annahmen über den Partner (Agent B)

- **Arena des Dreigestirns heißt `m02-altermarkt`** (Muster aus `docs/jahr-2027.md`, steht nicht in der Tabelle „Feste Kennungen“).
  Daran hängt die Abschlussbelohnung „Karneval komplett“ (`ARENA_DREIGESTIRN` in `js/jahr/m02-alaaf/missionen.js`). Nennt B die Arena
  anders, gibt es den legendären Jeck für „Karneval komplett“ nie: Der Test „Annahmen über den Partner“ in
  `test/jahr/m02-alaaf-a-termine.test.mjs` schlägt dann nach dem Zusammenführen an und nennt die eine Zeile, die zu ändern ist.
- Varianten `jeck` und `ostsee` (feste Kennungen) für die beiden Abschlussbelohnungen. Fehlen sie, vergibt der Rahmen den Rüther ohne
  Variante.
- B baut, was keine Mission ist: Krawatten-Minispiel (4.2.), Büttenrede als Gag (6.2.), Kater-Bildschirm (10.2.), Arena „Alter Markt“
  mit ihrem eigenen Preis (legendärer Jeck nach Wahl), Arena „Seebrücke Zingst“, Charter-Haunebu nach Zingst, die Szene „Stefan ruft:
  Heute Abend Küstenbengel?“ (Ja/Nein), die fünfte Lade-Attacke und die neuen Sprüche in der Kieser-Arena, die Dosenbier-Sperre bis
  Ostern, alle Erfolge. Für die Erfolge: `done('m02-koelsch' | 'm02-kamelle' | 'm02-zoch' | 'm02-nubbel')` = „Kölle Alaaf“,
  `done('m02-nubbel')` = „Nubbel verbrannt“, `done('m02-strandkorb')` = „Strandkorb-König“, `done('m02-abschied')` = „Satt geworden
  (gelogen)“.
- Die Dosenbier-Sperre ab 10.2. trifft Christians „Werfen mit Dosenbier“ auch in meinen Missionen (Nubbelverbrennung am 10.2.
  nachspielen, Kurkonzert). Alle Missionen sind ohne Dosenbier lösbar, die Durchläufe benutzen es nie.

## Achtung beim Zusammenführen

- **`test/jahr/probemonat.test.mjs` reißt an zwei Stellen, sobald diese Hälfte eingehängt ist** (Tests „1 Zeitfenster …“ und „3
  Missionen, Gegnertypen …“). Grund: Beide erwarten, dass `EXT.hq()` außer der Probe-Mission leer ist. Der Plan und die Tabelle
  „Feste Kennungen“ verlangen aber `m02-tisch (hq)`, und die steht ab 11.2.2027 für immer in der Haunebu-Quest-Liste. Den gemeinsamen
  Test habe ich nicht angefasst. Nötig sind dort drei Filter auf die Probe-Kennung, z. B.
  `EXT.hq().filter(m => m.id.startsWith('m99-'))` (Zeile 71: Länge; Zeilen 150–152: Listen).
- `test/jahr/rahmen.test.mjs` „Ordner: …“ reißt schon auf dem Ausgangsstand (Commit 77440c2), unabhängig von dieser Arbeit: Die Datei
  `docs/jahr/auftrag-monat.md` passt nicht auf das Muster für `docs/jahr/`.
- Drei Notausgang-Blöcke in gemeinsamen Dateien, siehe unten. `js/quest/view.js` (Bild der brennenden Ziele) braucht vermutlich auch
  der April (Osterfeuer): Baut dort jemand denselben Schalter, bitte einen behalten.

## Was gebaut ist

Alle Kennungen beginnen mit `m02-`. Dateien: `js/jahr/m02-alaaf/missionen.js` (Events, Fähigkeit), `a/karneval.js`, `a/zingst.js`
(Karten und Missionsdaten), `a/schauplatz.js` (Gegnertypen, Schauplätze, Kachelmaler), `a/bau.js` (Raum-Baukasten),
`art/jahr/m02-alaaf/a/zeichnen.py` mit 34 Bildern und 6 Kulissen. `css/jahr/m02-alaaf-a.css` bleibt leer (nichts nötig).

| Planpunkt | Kennung, Datei | Kern |
|---|---|---|
| Fr 5.2. Kölsch-Nachschub | `m02-koelsch`, `a/karneval.js` | Christian solo, 40×26. Drei Kränze von drei Zapfstellen (Theke, Gewölbekeller, Biergarten) zum Bollerwagen. Der Kranz klirrt beim Rennen, Köbes nehmen ihn wieder ab, Hildegard hält immer auf („Junge, du hast genug!“). Wege: Schwemme, Küche, Kellerluke (Plus 70 Prozent). Varianten `sitzung`, `kehraus`. |
| Sa 6.2. Kamelle-Lager | `m02-kamelle`, `a/karneval.js` | Micha solo, 38×24, Schauplatz `pcsale`. Vier Kartons Kamelle aus neun suchen und zum Kombi tragen. Fünf Minuten: „Es ist fünf vor sechs“, um Punkt sechs schließt Ramona ab. Varianten `ladenschluss`, `inventur`. |
| Mo 8.2. Zoch kapern | `m02-zoch`, `a/karneval.js` | Bis drei Rüther, 56×34, ohne Rauswurf. Schlüssel am Bagagewagen suchen, Wagentür aufschließen, drei Säcke Kamelle und die Zugmaschine. Menge hinter Gittern (schaut weg, wenn Kamelle fliegen; Viktors Giftgas räumt eine Schneise), Zugordner, Pferde, Funkenmariechen, Unterführung als zweiter Weg. Auf dem Wagen: Moshe (Prinz), Christian (Bauer), Viktor (Jungfrau). Varianten `dreigestirn`, `stau` (ohne Jungfrau: die spielt, wenn Viktor im Team ist). 12.000 Sats, einmalig die Fähigkeit Bützchen. |
| Bützchen | `m02-buetzchen`, `missionen.js` | Hildegard, wirkt wie Viktors Argumentationslogik: eine Wache bis 4 Kacheln steht 6 s (Stufe 2: 9 s, Stufe 3: eine zweite daneben), Abklingzeit 25 s. |
| Di 9.2. Nubbelverbrennung | `m02-nubbel`, `a/karneval.js` | Bis drei Rüther, 44×28, Nacht. Fünf Nubbel müssen zugleich brennen (Ziel `ignite` wie „Feuer im Bruch“, mit Ausbreitung, Dosenbier als Brandbeschleuniger und Brandwache, die wieder löscht). Fünf Minuten bis Mitternacht. Die Schuld an Kränzen, Kamelle und Zoch trägt der Nubbel. Varianten `trauerzug`, `kehraus`. |
| ab 11.2. Ein Tisch für die Rubberts | `m02-tisch` (hq), `a/zingst.js` | Bis drei Rüther, zwei Karten 34×22 (`futterkutter`, `kuestenbengel`), je zwei Varianten, wird gespiegelt. Teller-Mechanik: 4 Teller, jeder Nachschlag einer mehr (kein Fehlschlag, wer zweimal gegeben hat, hat genug), Viktor nimmt einen mit; Kübel, Reling bzw. Sandeimer, Möwen. Stefan, Mutter und Vater Rubbert, Kellner („Empfehlung des Hauses“). Fenster: „Die Rubberts bestellen nach“. Bleibt ab 11.2. dauerhaft in der Haunebu-Quest-Liste (Ziel Zingst, 4.000 je Erfolg). |
| 15.2. Strandkorb-Krieg | `m02-strandkorb`, `a/zingst.js` | Hildegard solo, 40×24. Handtuchstapel holen, vier Körbe reservieren; Mutter Rubbert legt auf ihrer Runde ihr Handtuch drüber (Zurücksetzer), es zählt nur, wenn alle vier zugleich liegen. Möwen klauen den Stapel. Varianten `morgenrunde`, `fruehaufsteher` (Uhr auf 3:30, dann sitzt Vater Rubbert im Korb: verloren). |
| 19.2. Fischbrötchen-Flucht | `m02-fischbroetchen`, `a/zingst.js` | Viktor solo, 44×24, sechs Minuten. Drei Brötchen einzeln zur Mülltonne. Eine Möwe verfolgt Viktor ohne Sicht (`stalks`) und nimmt ab, Möwen auf Posten sehen nur Träger. Hilfen: Argumentationslogik, Kabine mit zwei schließbaren Türen, Brötchen als Köder werfen. Varianten `nebensaison`, `hochsaison`. |
| 23.2. Kurkonzert | `m02-kurkonzert`, `a/zingst.js` | Christian und Micha fest, 44×26. Schlüssel in der Garderobe suchen (oder Plus 70 Prozent), Kurtaxe-Kasse zum Auto; die Kasse klimpert, der Kurdirektor nimmt sie wieder mit. Die Rubberts in der ersten Reihe „klatschen falsch“: Sie sind genau dann aufmerksam, wenn das Publikum zur Bühne schaut. Varianten `nachmittag`, `zugabe`. |
| 28.2. Das Abschiedsessen | `m02-abschied`, `a/zingst.js` | Bis vier Rüther (Hildegard sitzt am Tisch), 60×30, beide Lokale auf einer Karte. 8 Teller, Viktor nimmt zwei mit. Alle Rubberts, beide Kellner, Hildegard gibt Nachschlag. Varianten `abschied`, `umgekehrt`. 12.000 Sats; Erfolgstext endet mit „Satt geworden (gelogen)“. |
| Event Karneval | `m02-karneval`, `missionen.js` | 1.–10.2., Kapitel „Vor dem Zoch“, „Rosenmontag“, „Veilchendienstag“. Abschluss: legendärer Jeck nach Wahl für alle vier Missionen und einen Sieg über das Dreigestirn. |
| Event Zingst | `m02-zingst`, `missionen.js` | 11.–28.2., Kapitel „Anreise“, „Kurbetrieb“, „Abreise“. Abschluss: legendärer Ostsee-Rüther nach Wahl für alle fünf Missionen. |
| Gegnertypen | `a/schauplatz.js` | `m02-koebes`, `m02-jeck`, `m02-ordner`, `m02-pferd`, `m02-mariechen`, `m02-feuerwehr` (löscht), `m02-redner`, `m02-kellner` (kündbar), `m02-moewe` (fliegt, nimmt ab), `m02-vermieter`, `m02-kurgast`, `m02-kurdirektor`. Dazu die vorhandenen Rüther, Moshe, Stefan und die Rubberts mit eigenen Sprüchen je Mission. |
| Schauplätze | `a/schauplatz.js` | `m02-brauhaus`, `m02-zoch`, `m02-veedel`, `m02-strand`, `m02-lokal`, `m02-kurpark`, je mit Kulisse. Eigene Kachelmaler: Pflaster mit Konfetti, Sand, Dielen, Stehtisch mit Kölsch, Fass, Absperrgitter, Prinzenwagen, Strandkorb, Buhne, gedeckter Tisch, Poller, Klappstühle. |

Belohnungen: 4.000 Sats je Mission beim ersten Erfolg, danach 10 %; Zoch kapern und Das Abschiedsessen 12.000.

## Eigene Entscheidungen (im Plan offen oder widersprüchlich)

- **„Karneval komplett“ = alle vier Karnevals-Missionen.** Der Plan sagt „alle 3 Karnevals-Missionen und das Dreigestirn“, nennt aber
  vier Missionen und den Erfolg „Kölle Alaaf: alle Karnevals-Missionen“. „Das Dreigestirn“ = mindestens ein Sieg in der Arena
  (Level 2 oder gemeistert), nicht die Meisterung.
- Beide Abschlussbelohnungen als „Rüther nach Wahl“ (der Plan sagt nur „einen legendären Jeck“ bzw. „Ostsee-Rüther“).
- **Fenster:** Karneval-Missionen sind bis 10.2. spielbar, Zingst-Missionen bis 28.2. („Aschermittwoch ist alles vorbei“, „28.2.
  Finale“). Die Nubbelverbrennung gibt es damit zwei Tage, das Abschiedsessen einen Tag. Wer länger nachspielen lassen will, ändert
  `to` der beiden Events in `missionen.js`.
- **Freischaltung:** Zoch kapern erst nach Kölsch und Kamelle, Nubbel erst nach dem Zoch (er trägt die Schuld an allen dreien), das
  Abschiedsessen erst nach den vier anderen Zingst-Missionen. Der Plan nennt nur Termine.
- Keine Kapitel-Belohnungen (der Plan nennt keine); die Kapitel gliedern nur.
- „Ein Tisch für die Rubberts“ zahlt 4.000 (letzte Fassung des Plans), nicht 12.000 wie in der älteren Fassung und im Beispiel in
  `docs/jahr-2027.md`.
- Besetzung, wo der Plan sie offen lässt: Zoch kapern frei bis drei ohne Christian (er ist der Bauer), Nubbel frei bis drei, Tisch
  frei bis drei, Abschiedsessen bis vier ohne Hildegard. Viktor als Jungfrau und Viktors Giftgas zugleich: gelöst über zwei
  Varianten, die App würfelt keine, in der ein Gewählter selbst auf der Karte steht.
- Kamelle-Lager: „Ramona schließt um 18 Uhr ab“ ist eine Zeitgrenze von fünf Minuten in der Mission, kein Termin mit Uhrzeit.
- Fischbrötchen-Flucht: genau **eine** verfolgende Möwe. Mit zweien kam der Test-Bot nie mehr los (jede hält 2,5 s fest, die andere
  wartet schon), das wäre auch für Spieler eine Falle.
- Nubbelverbrennung: fünf Nubbel statt einem, damit „Feuer im Bruch“ (mehrere Brandstellen, Löschen) trägt. Zeitgrenzen (Nubbel
  und Kamelle fünf, Fischbrötchen sechs Minuten) stammen von mir.
- Bützchen: Werte wie im Beispiel des Fundaments (4 Kacheln, 6 s, 25 s Abklingzeit).
- Zingst liegt für die Haunebu bei 54.4358, 12.6876 (Ortsmitte).
- Lokale: Die Karten zeigen Terrasse, Gastraum und Strandkörbe, kein Wort über Essen oder Sauberkeit; ein Test prüft die Texte darauf.

## Verständlichkeit (Umbau 2026-12)

Alle neun Missionen führen mit `fuehrung` (`js/quest/schritte.js`): Auftrag oben, Spur auf dem Boden, Pfeil am Ziel. Bausteine `tragen`,
`tuer`, `genug` aus `js/jahr/m01-wallstreet/a/fuehrung.js`; `tuer(text, q, holen)` führt vorher zum Schlüssel, `tragen` zählt mehrere Treffer je
Suchgruppe und Ziele mit `n` > 1. Die Teller-Führung (`tellerSchritt`) steht in `a/zingst.js`, die der Nubbel in `a/karneval.js`.

- Briefing: höchstens drei Sätze Geschichte, ein Satz Hinweis; die Regeln kommen als `tipps`, wenn sie dran sind.
- Kein Rauswurf, keine Verwarnungen, keine Speicherpunkte. Wer zweimal festgequatscht hat (Hildegard, Moshe, die Rubberts, Möwen, Kurdirektor
  …), hat genug und lässt einen in Ruhe, mit eigener Meldung. Jedes Gespräch dauert höchstens 3,5 s.
- Weniger Figuren: Köbes, Jecken, Ordner, Kellner, Kurgäste und Möwen etwa halbiert, die Menge am Zugweg steht vor allem an den Lücken im Gitter.
- Ziele aus den Ecken unter den Knöpfen geholt (Fass, Ausschank, Karton, Kisten, ein Kübel).

## Notausgang-Blöcke

1. **`js/jahr/kern.js`**, Zeile 256 (eine Bedingung), Zeilen 263–276 (`finalOk`, `finalNachArena`), Zeilen 330–332 (Aufruf in
   `arenaWon`). Grund: Ein Event kann seine Abschlussbelohnung sonst nur an „alle Missionen geschafft“ hängen; der Plan verlangt für
   „Karneval komplett“ zusätzlich einen Arenasieg. Neu: `final.wenn(c)` mit dem Lese-Kontext. Ohne `wenn` ändert sich nichts. Wird die
   Bedingung erst nach der letzten Mission wahr, bucht `arenaWon` die Belohnung und meldet sie als eigene Zeile.
   Test: `test/jahr/m02-alaaf-a-termine.test.mjs` „Karneval komplett …“.
2. **`js/quest/view.js`**, Zeichnen der Ziele und ein Eintrag beim Vorladen. Grund: Brennende Ziele (`B`) wurden immer als
   Baum `art/q-tree.png` gezeichnet. Neu: `mission.fire.art` nennt das Bild (hier der Nubbel). Ohne Angabe wie bisher.
   Test: `test/jahr/m02-alaaf-a-durchlauf.test.mjs` „Nubbelverbrennung …“ (prüft die Daten und die Stelle im Quelltext; gezeichnet
   wird im Browser).
3. **`js/quest/view.js`**, `pick()`, Zeilen 375–380, dazu `imWeg(u)` und `zeigt(o)` in den Schleifen direkt darunter. Grund: Standen mehrere
   Rüther vor dem Ziel, das die Führung zeigt, wählte jeder Tipp aufs Ziel nur einen von ihnen, der Gemeinte lief nie los (Browser:
   Tisch im Küstenbengel und Kurkonzert blieben so hängen). Neu: Das gezeigte Objekt geht vor wie eine Tür; auf einer Ladefläche fängt
   kein anderer Rüther den Tipp ab, solange der Gemeinte gewählt ist. Gilt in allen Monaten mit Führung, ohne Führung bleibt alles gleich.
   Test: `test/jahr/m02-alaaf-a-anzeige.test.mjs` „Tippen: …“ (Rechnung und Stelle im Quelltext; das Verhalten ist im Browser geprüft).

`test/anzeige.mjs` übergibt `maxUnits: m.units || 3`, sonst spielte der Testspieler das Abschiedsessen nur zu dritt.

## Tests

`test/jahr/m02-alaaf-a-anzeige.test.mjs`: Ein Testspieler ohne Vorwissen folgt nur der Anzeige, je Mission, Karte, Variante und Teamgröße vier
Seeds bis zum Erfolg, mit Obergrenzen für Zeit und Erwischtwerden; dazu Textlängen und Ziele abseits der Knöpfe.

`node --test "test/jahr/m02-alaaf-a-*.test.mjs"`: Karten-Prüfung aller Karten und Varianten (Tisch auch gespiegelt), je Mission,
Karte und Variante drei Durchläufe mit der echten Engine bis zum Erfolg, Mechaniken je Mission, Termine, Freischaltung, Besetzung,
Belohnungen. Der Bot schleicht nicht, er lässt sich festquatschen und bestehlen; nur bei den Teller-Missionen nutzt er das
Zeitfenster. Zusätzlich einmal mit zwölf Seeds je Variante gelaufen (`M02_SEEDS=7,1,2,3,4,5,6,8,9,10,11,12`), alle mit Erfolg.
Fehlersuche: `M02_NUR=m02-koelsch M02_DEBUG=1 node test/jahr/m02-alaaf-a-durchlauf.test.mjs`.

Dauer des Bots mit Seed 7 (Obergrenze, ein Spieler mit Deckung ist schneller): Kölsch 116–197 s, Kamelle 154–172 s, Zoch 128–296 s,
Nubbel 84–236 s (solo), Tisch 63–126 s, Strandkorb 71–132 s, Fischbrötchen 112–214 s, Kurkonzert 70–106 s, Abschiedsessen 151 s (solo).

## Im Browser ansehen (nichts davon habe ich im Browser gesehen)

Jeweils `?debug=1&slot=7&date=…`, im Debug-Menü „Alle Rüthers fangen“, dann Quests-Tab → Banner „Alaaf & Ahoi“.

1. `date=2027-02-04T12:00`: Event-Screen zeigt noch keine Mission von mir. `date=2027-02-05T12:00`: „Kölsch-Nachschub“ erscheint
   unter „Vor dem Zoch“. Starten: Bollerwagen auf der Plattform, Girlanden an den Wänden, Stehtische und Fässer, Köbes und Jecken mit
   ihren Bildern, Leiste „Alle schunkeln“.
2. `date=2027-02-06T12:00`: „Kamelle-Lager“, Uhr läuft von 5:00 herunter, Kombi auf der Plattform.
3. `date=2027-02-08T12:00`: „Zoch kapern“ ist gesperrt mit Text, bis Kölsch und Kamelle geschafft sind (Debug: beide spielen oder
   `save.questLog` setzen). Team-Wahl: Christian nicht wählbar. Karte: gestreifter Prinzenwagen mit Lichterkette, Absperrgitter,
   Konfetti auf dem Pflaster, Dreigestirn mit echten Gesichtern auf dem Wagen, Moshe dreht Videos. Mit Viktor im Team muss die
   Variante „Die Jungfrau fehlt“ kommen. Nach dem Erfolg: Meldung „Neue Fähigkeit: Bützchen“, in der Sammlung bei Hildegard
   ausrüstbar, Icon Kussmund.
4. `date=2027-02-09T22:00`: „Nubbelverbrennung“: dunkle Karte, Laternen hell, **statt Bäumen stehen Nubbel** (Strohpuppe am Pfahl),
   sie brennen mit Flammen und Rauch, die Brandwache löscht.
5. `date=2027-02-10T12:00`: Karneval noch da. `date=2027-02-11T12:00`: Karneval weg, „Ostsee-Kur in Zingst“ mit „Ein Tisch für die
   Rubberts“. Starten, mehrmals: beide Karten (Hafenbecken mit Reling und Pollern; Gastraum mit Sand und Strandkörben davor), auch
   gespiegelt. Teller-Zähler oben, Nachschlag-Meldung, Leiste „Die Rubberts bestellen nach“.
6. `date=2027-02-15T12:00`, `…-19`, `…-23`: je eine Mission mehr. Strand: Sand, Strandkörbe als Deckung, Meer oben, Promenade aus
   Dielen. Kurpark: Rasen, Hecken, Konzertmuschel als Haus, Klappstühle, Tubaspieler auf der Bühne.
7. `date=2027-02-28T12:00`: „Das Abschiedsessen“ gesperrt bis alle vier davor geschafft sind; Team bis vier, Hildegard nicht wählbar.
8. `date=2027-03-05T12:00`: Event weg; in der Haunebu-Quest-Liste (nach gekaperter Haunebu) steht „Ein Tisch für die Rubberts“ mit
   Kulisse und 4.000 Sats, Flug nach Zingst.
9. „Karneval komplett“: am 9.2. alle vier Missionen, dann ein Sieg am Alten Markt (B): Meldung „Karneval: alles geschafft …“ und die
   Rüther-Wahl; andersherum kommt die Wahl mit dem Ergebnis der letzten Mission.

## Ungeprüft

- Alles Sichtbare: Kachelmaler in der echten Ansicht (ich habe sie nur über eine nachgebaute Zeichenfläche als Bild gerendert und
  angesehen), Zusammenspiel mit den Standard-Kacheln der Themen (Wände, Rasen, Laternen), Lesbarkeit der Figuren auf den Karten,
  Kulissen im Ergebnis-Screen, der Nubbel als brennendes Ziel.
- Schwierigkeit mit Menschen. Im Browser mit Zeiger-Tipps nur nach der Anzeige bis zum Erfolg gespielt,
  jede Karte und Variante; das schleicht nicht und wartet nicht, ein Mensch hat es leichter.
- Team-Wahl und Start über die Oberfläche (Variante ohne Jungfrau bei Viktor im Team ist nur als Regel der App nachgelesen, nicht
  durchgeklickt), Haunebu-Flug nach Zingst nach dem Monat.
- Spiel auf dem Stand des Partners: mit B nur gegen den leeren Stub geprüft.
