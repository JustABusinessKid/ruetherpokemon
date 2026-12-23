# Ostern und Frühjahrsputz (m04-ostern), Agent A: Missionen

## Annahmen über den Partner (Agent B)

- Varianten `oster` und `putz` (feste Kennungen): stehen in den Abschlussbelohnungen der beiden Events. Fehlen sie noch, vergibt der
  Rahmen den Rüther ohne Variante.
- Inventar `troedel` (feste Kennung): A legt Trödelstücke nur als Zähler ins Inventar des Monats (`once: { give: { troedel: n } }`),
  zusammen 12 aus den sieben Missionen (Ostern 1 + 1 + 1, Frühjahrsputz 2 + 2 + 2 + 3). Welches der 24 Albumstücke daraus wird, die
  übrigen Stücke von den Stops und die Sats je Albumseite gehören B.
- Missions-Kennungen wie in der Tabelle „Feste Kennungen“: `m04-osterfeuer`, `m04-fruehstueck`, `m04-eierversteck`, `m04-ps3lager`,
  `m04-mms`, `m04-lueften`, `m04-keller` (für `done()`, z. B. Mief −20 % HP nach `m04-lueften`, Erfolge „Sperrmüll-König“, „Viktors
  Fenster offen“).
- Christians Dosenbier (Quest-Fähigkeit `beer`) ist laut Februar-Plan bis einschließlich 27.3. gesperrt. Das Osterfeuer XXL beginnt
  deshalb am 29.3. und braucht von B keine eigene Sperre oder Freigabe.
- Sonst nichts: keine Datei, kein Bild, kein CSS von B wird benutzt.

## Was gebaut ist

Dateien: `js/jahr/m04-ostern/missionen.js` (Gegnertypen, Schauplätze, Kachelmaler, Events), `js/jahr/m04-ostern/a/plan.js`
(Raum-Baukasten), `a/ostern.js` (Teil 1), `a/putz.js` (Teil 2), `art/jahr/m04-ostern/a/zeichnen.py` mit 22 PNGs,
`test/jahr/m04-ostern-a-durchlauf.test.mjs`, `test/jahr/m04-ostern-a-regeln.test.mjs`. `css/jahr/m04-ostern-a.css` bleibt leer
(keine eigene Oberfläche).

| Planpunkt | Kennung | Karte, Besetzung, Kern | Termin, Belohnung |
|---|---|---|---|
| 5 Eierversteck | `m04-eierversteck` | 44×30, PC-Sale-Lager, Micha allein. Zehn Verstecke, sechs müssen gleichzeitig belegt sein. Ramona (echtes Gesicht) isst jedes Ei, an dem sie vorbeikommt, nach 60 s findet sie auch die abgelegenen. | 26.3., 4.000, 1 Trödel |
| 3 Hildegards Osterfrühstück | `m04-fruehstueck` | 48×32, Rütherschanze mit Garten, Hildegard allein, Uhr 7 Minuten („bis 10 Uhr“). Vier Familienmitglieder an ihrer Ablenkung abholen (echtes Gesicht als getragene Sache) und an ihren Platz setzen; Zähler 0/4. Micha erst mit Sicherung, Viktor in einem von vier Verstecken. Stefan nimmt jeden mit zu Kieser. | 28.3., 4.000, 1 Trödel |
| 4 Osterfeuer XXL | `m04-osterfeuer` | 60×40, Worringer Bruch, 1–3 Rüther ohne Hildegard. Sechs Brandherde zu je sieben Bäumen, Feuer springt nach 6 s über, Dosenbier ×0,4. Hildegard mit Gartenschlauch löscht (`m04-schlauch`), Ranger (`m04-ranger`) verwarnen dreimal (`verwarnung` in `ostern.js`), danach ist jede Entdeckung ein Alarm, der die Feuerwehr (`m04-feuerwehr`) ruft, und erwischt kostet 10.000 Sats. Mindestens 21 von 42 müssen beim Abhauen brennen. | 29.3., 12.000 beim ersten Erfolg, je Erfolg 1.000 + 120 je brennendem Baum, 1 Trödel |
| 10 Rahmen Frühjahrsputz | Event `m04-fruehjahrsputz` | vier Kapitel „Woche 1: bei Micha“ … „Finale: der Keller der Schanze“ | 6.4.–30.4. |
| 11 Das PS3-Lager | `m04-ps3lager` | 46×30, Michas Haus mit Garage und Straße, 1–3 Rüther ohne Micha und Christian. Fünf Türme zum Sperrmüll tragen (schwer, klappern). Micha und Christian tragen jeden gesehenen Turm zurück. | 6.4., 4.000, 2 Trödel |
| 12 M&Ms von 2019 | `m04-mms` | 44×30, Ramonas Wohnung, Christian allein. Sieben Jahrgänge 2019–2025 heimlich aufessen, bevor der Vorrat in der Tonne ist (Uhr 110 s, +16 s je Jahrgang); Essen knistert. | 13.4., 4.000, 2 Trödel |
| 13 Lüften bei Viktor | `m04-lueften` | 44×30, Viktors Wohnung, 1–3 Rüther ohne Viktor. Vier Fenster gleichzeitig offen, jeder braucht seine Gasmaske, Viktor macht zu (vorbeikommen oder nach 45 s), Sockenstapel füllen die Mief-Leiste. | 20.4., 4.000, 2 Trödel |
| 14 Finale Der Keller | `m04-keller` | 52×34, Keller der Rütherschanze, 1–3 Rüther ohne Hildegard und Christian. Drei Lamellen der Bitcoin-Heizung entstauben (je ein Wedel, Heißluft im Takt hält fest), dann drei Ladungen Dosen von der Pyramide ins Leergut im Kellergang (gezählt wird das Leergut). Christian baut die Pyramide wieder auf, Hildegard hält auf. Kein Rauswurf. | 27.4., 12.000, 3 Trödel, erst nach den drei Wohnungen |

- Event `m04-osterfest` (26.3.–5.4.): ein Kapitel mit den drei Oster-Missionen, alle drei = epischer Oster-Rüther (zufällig).
- Event `m04-fruehjahrsputz` (6.4.–30.4.): alle vier = legendärer Putz-Rüther nach Wahl.
- Gegnertypen: `m04-ranger`, `m04-feuerwehr` (gezeichnet), `m04-schlauch` (Hildegards echtes Gesicht). Alle anderen Hindernisse sind
  vorhandene Typen mit Sprüchen je Mission (`mission.lines`).
- Schauplätze: `m04-pclager`, `m04-schanze`, `m04-ps3lager`, `m04-vorrat`, `m04-wohnung`, jeder mit eigenem Kachelmaler für `T`
  (Monitor-Palette, Osterstrauch, PS3-Turm unter der Plane, Dosenregal, Wäscheberg); `m04-schanze` und `m04-ps3lager` malen über `layout.aussen`
  Rasen bzw. Asphalt. Osterfeuer nutzt `bruch`, der Keller `keller`. Kulissen fürs Ergebnis: vorhandene `art/bg-*.png`.
- Je Karte zwei Varianten, mehr als ein Weg, eine Ablenkung per `fuse` und zwei Fundstücke mit Spruch (im Bruch lenkt das Feuer ab).

Führung: Jede Mission hat eine `regie: fuehrung({…})` (ein Auftrag „was: wo“ mit Spur), Raumnamen (`labels`) und Regeln, die erst kommen, wenn
man sie braucht (`tipps`). Die Helfer für Holen und Bringen, Zurücksetzer und Ortsangaben stehen in `js/jahr/m03-expo/a/karte.js`. Beim Frühstück
sitzt die Familie mit echtem Gesicht an ihrer Ablenkung und danach am Tisch (`fertig` in der Legende). Beweis:
`test/jahr/m04-ostern-a-anzeige.test.mjs` spielt jede Mission nur nach der Anzeige.

## Eigene Entscheidungen (im Plan offen)

- Termine der Oster-Missionen: Karfreitag 26.3., Ostersonntag 28.3., Ostermontag 29.3.; Oster-Event sichtbar bis 5.4.
- Sats: 4.000 je Mission, 12.000 für Osterfeuer XXL und Der Keller, Wiederholung 10 %. Osterfeuer: 1.000 + 120 je Baum, Schwelle 21.
- Abschlussbelohnungen und Trödel-Verteilung (oben). Der legendäre Oster-Rüther bleibt dem Trödelalbum von B vorbehalten.
- Besetzung: drei Solo-Missionen (Micha, Hildegard, Christian), sonst Team ohne die Rüther, die als Hindernis auf der Karte stehen.
- Osterfrühstück: Familie als getragene Sache mit echtem Gesicht statt als laufende Figur; Stefan und Tanten als Hindernisse.
- PS3-Lager: Christian als zweites Hindernis (die Wallet könnte auf einer PS3 sein).
- M&Ms: Christian ist die Spielfigur (schleicht und isst), Ramona das Hindernis.
- Osterfeuer: Ranger löschen mit (im Original laufen sie zum Feuer), auch die Feuerwehr erwischt mit 10.000 Sats. „Erster Alarm“ =
  erste volle Entdeckung nach drei Verwarnungen; die Feuerwehr kommt 15 s später, zwei je 15 s, höchstens acht (Engine-Konstanten).
- Keine Event-Fähigkeit (der Plan nennt keine), keine neue Kulisse fürs Ergebnis.
- Stefan steht in einer Variante in Viktors Wohnung und redet nur über Kieser und Bulletproof Coffee.

## Notausgang-Blöcke

1. `js/jahr/kern.js`, Zeilen 78–81 (`installMonth`): `table` gilt auch ohne `hq`. Grund: „je mehr brennt, desto mehr Sats“ braucht
   Sats je Punkt (`coin`); die Tabelle gab es nur für dauerhafte Haunebu-Missionen. Ohne `table` unverändert. Test: „Notausgang
   kern.js …“ in `m04-ostern-a-regeln.test.mjs`.
2. `js/quest/engine.js`, Zeilen 1643–1647 (`spotFires`): Mit `fire.douse` wird, wer schon zum Löschen unterwegs ist, nicht mehr auf
   den nächsten brennenden Baum umgelenkt. Grund: Vorher wurde nur der zuletzt bemerkte Baum gelöscht, alle anderen galten für
   immer als bemerkt und brannten weiter; Hildegard war kein Hindernis. Ohne `fire.douse` unverändert (nur `m04-osterfeuer` nutzt
   es). Test: „Osterfeuer XXL: Hildegard löscht …“ (sieben Bäume nacheinander).

## Im Browser ansehen

Jeweils `?debug=1&slot=7&date=…`, im Debug-Menü „Alle Rüthers fangen“, dann Event-Screen.

1. `date=2027-03-26T12:00`: Banner „Ostern“, nur Eierversteck. Starten: Lager-Optik (Monitor-Paletten), Verstecke, Ramona isst.
2. `date=2027-03-28T12:00`: Osterfrühstück. Garten als Rasen, Osterstrauch, die vier Gesichter als getragene Sache und in der Leiste,
   Uhr oben, Stefan nimmt ab.
3. `date=2027-03-29T12:00`: Osterfeuer XXL mit Christian. Feuer springt über, Dosenbier-Text, Hildegard löscht, von einem Ranger
   sehen lassen (Feuerwehr nach 15 s, Bild `q-feuerwehr`), erwischen lassen (10.000 Sats), Ergebnis mit Sats je Baum.
4. `date=2027-04-06T12:00`: Oster-Event weg, „Frühjahrsputz“ mit Woche 1. PS3-Lager: Straße als Asphalt, Sperrmüllhaufen als Start.
5. `date=2027-04-13T12:00`: M&Ms von 2019: Leiste „Vorrat“, sieben Jahrgänge.
6. `date=2027-04-20T12:00`: Lüften bei Viktor zu dritt: Gasmasken, Mief-Leiste, Viktor macht zu.
7. `date=2027-04-27T12:00`: Der Keller gesperrt mit Text, nach den drei Wohnungen offen: Heißluft-Zone, Pyramide, Verwarnungen.
8. `date=2027-05-01T12:00` und `date=2027-03-25T12:00`: nichts vom April zu sehen.

## Ungeprüft

- Alles im Browser (keine Browser-Werkzeuge für Monats-Agenten): Optik der Paletten, Kachelmaler und Sprites im Spiel, Event-Screen,
  Lesbarkeit der Texte, Ton.
- Schwierigkeit für Menschen. Gemessen ist nur der Testspieler, der stur der Anzeige folgt (30 Seeds je Variante, alle geschafft; Median bis Maximum): Eierversteck
  63–118 s, Frühstück 153–276 s, Osterfeuer 69–188 s, PS3-Lager 61–224 s, M&Ms 90–100 s, Lüften 55–61 s, Keller 204–251 s.
- Zusammenspiel mit der Hälfte von B (Varianten, Trödelalbum).
