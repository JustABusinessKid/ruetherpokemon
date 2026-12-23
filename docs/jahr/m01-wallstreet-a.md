# Rüther GO × Wall Street (m01-wallstreet), Agent A: Missionen

Stand: alle acht Missionen des Januar-Plans gebaut, je zwei Karten mit je zwei Varianten, mit Tests.

**Umbau vom 23.12.2026 (Verständlichkeit):** Alle acht wurden im Browser ohne Vorwissen gespielt; keine war klar. Seitdem führt jede Mission in
Schritten (`a/fuehrung.js`: `tragen`, `tuer`, `genug`, auf `js/quest/schritte.js`), das Briefing hat höchstens drei Sätze und einen Hinweis, die Regeln
stehen einzeln in `tipps`. `strikes` und Speicherpunkte sind weg (niemand wird zurückgeworfen), es stehen weniger Wachen herum, Gespräche dauern höchstens
3,5 s, und wer immer wieder nervt (Hildegard, Christian, Viktor, Ramona, Wolf, Broker, Page), hat nach dem zweiten Mal genug. Wo die Abschnitte unten
„im Browser ansehen“ und „ungeprüft“ davon abweichen, gilt dieser Absatz.

## Annahmen über den Partner (Agent B)

- **Variante `wallstreet`** (feste Kennung): Die vier Kapitel vergeben `ruether: { rarity: 'episch', skin: 'wallstreet', id: 'random' }`.
  Solange B sie nicht angelegt hat, vergibt der Rahmen den Rüther ohne Variante (Test deckt beide Fälle ab).
- **Erfolg „Unlimited Credits“ (Fifth Avenue ohne Kartensperre):** Die Kartensperre ist jedes Festhalten durch Christian, während Ramona
  eine Tüte trägt. Nur das kostet in dieser Mission Sats (400 je Sperre). Im Ergebnis heißt das: `summary.cost > 0` = Karte wurde
  gesperrt, kein `summary.cost` = ohne Kartensperre. B liest das in `system.on.quest(e)` (`e.id === 'm01-fifth' && e.result === 'success'
  && !e.summary.cost`). `summary.caught` taugt dafür nicht, das zählt auch die Detektive mit. Eine eigene Kennung braucht es nicht.
- **Erfolg „Die Glocke“:** `c.done('m01-glocke')` (feste Kennung, Finale).
- **Kurssprung am Missionstag** (System Rüther-Aktien): Termine der Missionen sind 7.1. (`m01-dach`, `m01-fifth`), 14.1. (`m01-meeting`,
  `m01-wallet`), 21.1. (`m01-kontrolle`, `m01-essen`), 28.1. (`m01-schichtplan`, `m01-glocke`).
- **Zwei freie Missions-Kennungen:** `m01-dach` (Landeplatz Dach) und `m01-schichtplan` (Der Schichtplan). Event: `m01-newyork`.
- **Der Wolf vom Parkett** steht in den Missionen als Gegnertyp `m01-wolf` (Tabelle der Quest-Engine, eigenes Bild
  `art/jahr/m01-wallstreet/a/q-wolf.png`: Nadelstreifen, zurückgegelte Haare, Telefon am Ohr). Bosse stehen in einer anderen Tabelle, eine
  Boss-Kennung `m01-wolf` bei B stößt damit nicht zusammen. Die Bilder stammen von zwei Agenten und sehen sich vermutlich nur ähnlich.
- Kein Inventar (`give`), keine Event-Fähigkeit: Der Plan nennt für den Januar keine.

## Was gebaut ist

Dateien: `js/jahr/m01-wallstreet/missionen.js` (Event, Kapitel, Termine, Belohnungen), darunter `a/kap1.js` bis `a/kap4.js` (je zwei
Missionen), `a/typen.js` (Gegnertypen), `a/orte.js` (Schauplätze mit Kachelmalern, Kulissen), `a/karte.js` (Karten-Baukasten);
`art/jahr/m01-wallstreet/a/zeichnen.py` mit 39 Bildern 64×64 und 2 Kulissen 1280×720; Tests `test/jahr/m01-wallstreet-a-*.test.mjs`.
`css/jahr/m01-wallstreet-a.css` blieb leer (nichts gebraucht).

| Planpunkt | Wo | Kennung |
|---|---|---|
| Event-Screen „New York“ mit 4 Kapiteln (Anreise, Hotel und Times Square, Börsenparkett, Die Glocke), je Woche eines | `missionen.js` | Event `m01-newyork`, Kapitel `k1`–`k4` |
| Verpasste Missionen bis 31.1. nachspielbar | `missionen.js` (kein `to`) | – |
| 4.000 Sats je Mission, 12.000 fürs Finale | `missionen.js` | `sats` |
| Kapitel geschafft (beide Missionen) = Wall-Street-Rüther in Episch | `missionen.js` | `chapters[].reward` |
| Landeplatz Dach (bis 3): 3 Planen, Hotel-Security, Hildegard holt zum Essen | `a/kap1.js` | `m01-dach` |
| Fifth Avenue (Ramona solo): 5 Tüten, Kaufhausdetektive, Christian sperrt die Karte | `a/kap1.js` | `m01-fifth` |
| Vice President, wieder (Christian + 1): 3 Folien tauschen, Empfang, Assistenten, Viktor will mit | `a/kap2.js` | `m01-meeting` |
| Hardware-Wallet für den Hedgefonds (Micha + 1): 3 PS3-Kartons, Analysten, Aufzug-Security, Ramona trägt zurück | `a/kap2.js` | `m01-wallet` |
| Sicherheitskontrolle (Viktor solo): 3 Kontrollpunkte, Spürhunde, Deo-Spender als Verstecke | `a/kap3.js` | `m01-kontrolle` |
| Um sechs wird gegessen (Hildegard + 1): 3 Rüther einsammeln, Zeitlimit, Broker, Christian telefoniert und läuft weg | `a/kap3.js` | `m01-essen` |
| Der Schichtplan (bis 3): Schichtplan stehlen, Kamera abklemmen, Security, Stefans Occupy-Camp | `a/kap4.js` | `m01-schichtplan` |
| Die Glocke, Finale (Viktor + 2): Viktor läutet, alle Wachen, der Wolf, Stefans Camp, Hildegard ruft zum Essen | `a/kap4.js` | `m01-glocke` |
| „je 2 Karten, gespiegelt“ | jede Mission: 2 `layouts` mit je 2 Varianten, kein `mirror: false` | – |
| Gegnertypen | `a/typen.js` | `m01-security`, `m01-detektiv`, `m01-tourist`, `m01-page`, `m01-empfang`, `m01-assistent`, `m01-banker`, `m01-analyst`, `m01-spuerhund`, `m01-broker`, `m01-wolf`, `m01-demonstrant` |
| Schauplätze mit Farbpaletten und Kachelmalern | `a/orte.js` | `m01-dach`, `m01-avenue`, `m01-bank`, `m01-turm`, `m01-kontrolle`, `m01-parkett`, `m01-hotel`, `m01-wallstreet` |

So sind die Planzeilen umgesetzt (alles über Missionsdaten, bis auf die zwei Stellen unter „Notausgang“):

- **Landeplatz Dach:** Plane im Technikraum holen, an drei Ösen um die Haunebu festzurren (die Haunebu steht als `padArt` auf der
  Plattform). Hildegard kommt nach 30 s und läuft dem Nächsten nach (`stalks`) bzw. ruft in der Nachtvariante von einem festen Platz.
  Nach dem zweiten Gespräch hat sie genug (`genug`). Ablenkung: Lüftung (Knall).
- **Fifth Avenue:** Sechs Läden geben je eine Tüte, fünf müssen auf die Plattform (Hotel). Christian (`confiscate`, `cost: 400`) beachtet
  Ramona nur mit Tüte; dann geht die Tüte zurück in den Laden. Zeit 6:30. Karte 1 Straße mit Gasse hinter den Läden, Karte 2 Kaufhaus
  mit zwei Rolltreppen. Ablenkung: Sale-Schild („PLUS 70 PROZENT RABATT“).
- **Vice President, wieder:** Chart am Drucker holen, an drei Stellen tauschen. Getauschte Folien bleiben getauscht.
  Viktor `stalks` ab 30 s („Ich komm mit ins Meeting“): Nach dem zweiten Gespräch wartet er vor der Tür. Takt „Alle schauen auf die
  Leinwand“. Verschlossene Abkürzung nur mit Christians Plus 70 Prozent. Zeit 5:00. Ablenkung: Espressomaschine.
- **Hardware-Wallet:** Karton von der Sackkarre zu Chefbüro, Serverraum, Handelstisch. Zugangskarte aus der Garderobe
  (Suchen) öffnet die Seitentür. Ramona nimmt Kartons ab (Variante 1, `confiscate`) bzw. trägt den vom Handelstisch zurück (Variante 2,
  `resets: 'z'`), höchstens zweimal. Ablenkung: Terminal mit Kursalarm.
- **Sicherheitskontrolle:** Metalldetektor, Röntgengerät (braucht Wanne), Ausweisleser (braucht Besucherausweis aus einer Jacke), in
  dieser Reihenfolge. Je Schleuse höchstens ein Spürhund: `m01-spuerhund` mit `angle: 360`: riecht im Umkreis von 5 Kacheln rundum. Die Deckung des
  Schauplatzes ist als Deo-Spender im Nebel gemalt; wer darin steht, ist für den Hund nicht da. Ablenkung: Dose mit Leckerli schütteln (`fuse`; das Werfen fiel
  weg, weil die Dose in der Hand Wanne und Ausweis blockierte).
- **Um sechs wird gegessen:** Micha und Viktor stehen an festen Orten, Christian in einer von vier Telefonecken (Suchen). Jeder Rüther
  führt einen („Sache“ mit echtem Gesicht) zu dessen Platz. Ein Broker bzw. Page je Variante (`confiscate`) nimmt ihn ab, dann steht er wieder an
  seinem Ort. Christian telefoniert unterwegs weiter (`clink`). Zeit 6:00 („sechs vor sechs“). Ablenkung: Gong.
- **Der Schichtplan:** Zwei Ziele: Schichtplan in der Wachstube (Seitentür verschlossen, Schlüssel in einem Spind, sonst durch die
  Umkleide) und Kamera am Balkon (braucht die Zange aus der Hausmeisterei). Stefans Camp: `takt` „Sprechchor im Camp“ (die Wachen am
  Eingang sehen so lange nichts), Megafon als Knall, der alle ins Camp lockt, Stefan und die Demonstranten quatschen fest.
- **Die Glocke:** Regiepult (gibt den Balkonschlüssel), Konfettikanone mit Aktienzertifikaten laden, Glocke läuten (`only: 'viktor'`).
  Der Wolf (`cost: 500`, höchstens zweimal) patrouilliert in jeder Variante, Hildegard `stalks` ab 90 s, Camp wie oben, 11 Gegner auf 56×34.

## Eigene Entscheidungen (im Plan offen)

1. Beide Missionen eines Kapitels öffnen am Kapiteltag (der Plan sagt „eine neue Mission pro Woche“, die Tabelle nennt zwei je Kapitel).
2. Das Finale ist gesperrt, bis „Der Schichtplan“ geschafft ist (`needs`, sichtbar mit Schloss und Grund).
3. Kapitel-Rüther: zufällig (`id: 'random'`), nicht nach Wahl. Kein eigener Abschlusspreis für alle acht (nur Text `final.text`); die
   12.000 Sats sind die Belohnung des Finales.
4. „+ 1“ heißt: Der genannte Rüther ist gesetzt, der zweite frei gewählt (dafür Notausgang 1). Wer in jeder Variante als Hindernis auf
   der Karte steht, fällt in der Team-Wahl weg: Hildegard (Dach, Glocke), Viktor (Meeting), Ramona (Wallet).
5. „Um sechs wird gegessen“: Eingesammelt werden Micha, Viktor und Christian; als Hilfe bleibt deshalb nur Ramona. „Aus Parkett und
   Hotel“ ist als zwei Karten gelöst (eine Runde spielt auf dem Parkett oder im Hotel), nicht als eine Karte mit beidem.
6. Zeitlimits: Fifth Avenue 6:30, Vice President 5:00, Um sechs 6:00. Die anderen fünf haben keins.
7. Zahlen: Kartensperre 400 Sats, Wolf 500 Sats je Gespräch, Spürhund 5
   Kacheln rundum; Hildegard startet auf dem Dach nach 30 s, im Finale nach 90 s; Viktor im Meeting nach 30 s.
8. Deo-Spender sind die Deckung des Schauplatzes (kein eigenes Objekt), die Dose mit Leckerli ist dazuerfunden.
9. Finale: drei Ziele statt nur der Glocke (Regie, Konfettikanone, Glocke). Die Glocke lässt sich auch als Erstes läuten; die Mission
   endet erst, wenn alle drei erledigt sind.
10. Stefan hat für das Camp eigene Sprüche (`STEFAN_OCCUPY`): Camp, Plenum, Kieser, Bulletproof Coffee, die Prüfung. Ein Test prüft, dass
    nichts über Viktors Geruch darin steht.
11. Bilder: Detektiv, Vorstand, Tourist und Page nutzen vorhandene Figuren (`q-detektiv`, `q-chef`, `q-kunde`, `q-kellner`), acht Figuren
    und 28 Gegenstände sind neu gezeichnet. `q-micha`, `q-viktor`, `q-christian` tragen das echte Pixel-Gesicht aus `sprites/` (Viktor
    bleibt Rückansicht).

## Notausgang: Änderungen in gemeinsamen Dateien

| Datei | Zeilen | Was | Warum |
|---|---|---|---|
| `js/jahr/kern.js` (`teamRule`) | 235–240 | `team.lead: ['christian']`: gesetzte Rüther, `min`/`max` zählen das ganze Team, die Regel für die Team-Wahl schließt sie aus und nennt sie unter `lead`. Ohne `lead` liefert `teamRule` Wort für Wort das Alte. | „Christian + 1“, „Micha + 1“, „Hildegard + 1“, „Viktor + 2“: `fixed` kennt nur die feste Besetzung ohne Wahl, `only` keine Pflicht. |
| `js/app.js` (`onStart` der Team-Wahl) | 1107–1110 | Für Monats-Missionen kommen die `lead`-Rüther vor die Gewählten (`soloTeam`: stärkstes eigenes Exemplar, sonst Leih-Exemplar). | Die gesetzten Rüther stehen nicht in der Team-Wahl und müssen beim Start dazukommen. |
| `js/quest/engine.js` (`checkUse`) | 2017–2020 | Legende `only: 'viktor'` (oder Liste), `onlyText`: Andere Rüther bekommen die Meldung (Grund `only`). | „Viktor zur Glocke bringen und läuten“: Ein Objekt nur für einen bestimmten Rüther gab es nicht. |

Tests dazu in `test/jahr/m01-wallstreet-a-event.test.mjs` („team.lead …“, „Die Glocke läutet nur Viktor (only) …“). Der Block in
`js/app.js` hat keinen eigenen Test (die Datei braucht das DOM): geprüft ist nur `node --check js/app.js` und die Regel in `teamRule`.

## Prüfung

- `node --test "test/jahr/m01-wallstreet-a-*.test.mjs"`: 49 Tests grün.
  - Karten: alle 8 Missionen × 2 Karten × 2 Varianten, gespiegelt und ungespiegelt (Form, Rand, Türen, Objekte erreichbar, Wege der
    Gegner, Schlüssel/Quellen); am Start 30 s lang niemand, der einen festquatscht; je Mission eine Ablenkung und zwei Fundstücke.
  - Durchläufe: je Mission, Karte und Variante vier Läufe (zwei ungespiegelt, zwei gespiegelt) mit der echten Engine bis zum Erfolg.
    Der Bot schleicht nicht und wartet auf keine Blickrichtung; nur mit einer Sache in der Hand weicht er denen aus, die sie abnehmen.
    Spielzeiten des Bots: Dach 55–98 s, Fifth 125–233 s (Limit 390), Meeting 74–124 s (Limit 300), Wallet 124–437 s, Kontrolle
    50–152 s, Um sechs 108–327 s (Limit 360), Schichtplan 67–181 s, Glocke 114–309 s.
  - Event: Kapitel, Besetzung, Termine (6.1. nichts, 7./14./21./28.1., 31.1. alles offen, 1.2. weg), Belohnungen (4.000/400, 12.000/1.200,
    je Kapitel ein Rüther in Episch, Finale erst nach dem Schichtplan), Kartensperre mit Buchung, und je Mission ihre Eigenheit.
  - Anzeige (`m01-wallstreet-a-anzeige.test.mjs`): Der Testspieler ohne Vorwissen folgt nur Schritt und Spur, je Mission, Karte und Variante mit
    dem größten und dem kleinsten Team, mit Obergrenzen für Zeit und Erwischtwerden; dazu Länge der Texte und keine Ziele unter den Knöpfen.
- `test/jahr/rahmen.test.mjs` „Ordner …“ scheitert in diesem Worktree an `docs/jahr/auftrag-monat.md`: Die Datei kam mit dem
  Auftrags-Commit 77440c2 und passt nicht ins Muster des Tests. Mit meinen Dateien hat das nichts zu tun.

## Im Browser ansehen (nicht gemacht)

Mit `?debug=1&slot=7&date=…`, im Debug-Menü „Alle Rüthers fangen“:

1. `date=2027-01-06T12:00`: kein Banner, kein Event „New York“. `date=2027-01-08T12:00`: Banner und Event-Screen, Kapitel „Anreise“ mit
   zwei Karten (Kurztext, Gesicht, 4.000). 14.1., 21.1., 28.1.: je ein Kapitel mehr; am 28.1. ist „Die Glocke“ mit Schloss da.
2. Jede Mission starten (je Karte und Variante würfelt der Start; mehrfach starten):
   - Dach: Haunebu auf der Plattform, Klimaanlagen und Wassertanks, Schnee; Hildegard kommt nach 30 s; Anzeige „Erwischt 1/2“.
   - Fifth Avenue: Markisen, Schaufenster, gelbe Taxis, Matsch, Laternen; im Kaufhaus Kleiderständer; Tüte über dem Kopf; Christian
     reagiert nur mit Tüte, „−400 Sats“.
   - Vice President (14.1.): Team-Wahl zeigt Christian nicht, der Hinweis sagt „Christian ist dabei“; im Spiel steht er als Erster da,
     auch ohne eigenen Christian (Leih-Exemplar). Takt-Anzeige „Alle schauen auf die Leinwand“, verschlossene Tür geht mit Plus 70 auf.
   - Hardware-Wallet: Zugangskarte, Tür, Ramona nimmt den Karton ab bzw. trägt ihn zurück.
   - Sicherheitskontrolle (21.1.): Der Riechkreis des Hundes ist ein voller Kreis; Deo-Spender mit Nebel erkennbar; Röntgenband läuft;
     Knopf „Leckerli werfen“.
   - Um sechs: Gesichter von Micha, Viktor (Rückansicht), Christian als Objekt und über dem Kopf (dort nur 18 px groß); Karte Hotel hat
     Dielen und Teppich (eigenes Thema über `layout.over`).
   - Schichtplan und Glocke (28.1.): Zelte ums Megafon, Taxis weiter weg, Matsch und Schnee nur vor der Tür; Takt „Sprechchor im Camp“;
     Glocke: mit einem anderen Rüther antippen = Meldung „Die Glocke läutet Viktor …“; nach Erfolg Ergebnis mit Kulisse.
3. Ergebnis-Screens: Kulissen `bg-newyork.png` und `bg-boerse.png`; Kapitel-Belohnung als Zeile; nach allen acht „New York: alles
   geschafft“.
4. Konsole ohne Fehler, vor allem beim ersten Start einer Mission (Bilder der Gegnertypen unter `art/jahr/m01-wallstreet/a/`).

## Ungeprüft

- Alles Sichtbare im echten Spiel. Die Karten habe ich nur mit der echten `paintMap` über ein nachgebautes Canvas in Node gerendert und
  angesehen (Boden, Wände, eigene Kachelmaler, Lage der Objekte und Figuren); Türen, Sichtkegel, Schnee, Animationen und die Oberfläche
  der Quest-Ansicht nicht.
- Schwierigkeit und Spielspaß: Kein Mensch hat eine der Missionen gespielt. Die Bot-Zeiten sagen nur, dass alles lösbar ist und ins
  Limit passt. Am ehesten nachzustellen: „Um sechs wird gegessen / Kurz vor Handelsschluss“ (Bot bis 327 s von 360) und die Hunde
  (vielleicht zu leicht: Bot 50–150 s).
- Der Block in `js/app.js` (gesetzte Rüther beim Start), siehe oben.
- Ob B „ohne Kartensperre“ so liest wie oben angenommen.
