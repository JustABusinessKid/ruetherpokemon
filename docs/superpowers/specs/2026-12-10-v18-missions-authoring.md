# Rüther GO v18: Anleitung für Missions-Autoren

Stand 2026-12-11. Gilt für die 24 Türchen und die beiden großen Weihnachtsmissionen. Missionen sind reine Daten, die Engine
(`js/quest/engine.js`) und die Ansicht (`js/quest/view.js`) bringen alle Bausteine mit. Grundlage: Spec
`2026-12-10-ruether-go-v18-weihnachten-design.md` §3, §4, §6.

## 1. Wohin mit der Mission

- Eine Datei je Schauplatz unter `js/quest/advent/`: `markt.js`, `haus.js`, `bank.js`, `lager.js`, `bruch.js`, `keller.js`,
  `pcsale.js`, `mosel.js` (je drei Türchen) und `xmas.js` (`heiligabend`, `stillenacht`).
- Jede Datei: `export default [ { …Mission… }, … ];`. Keine Importe nötig.
- `id` der Türchen = die ids in `DOORS` (`js/advent.js`): `komm-her`, `dritte-kiste`, `alles-raus`, `plus-70`, `frostschutz`,
  `zwoelf-personen`, `mittagsruhe`, `auftritt`, `hauptgewinn`, `hashrate`, `selbstgebrannt`, `schief`, `kuendigung`,
  `geheimzutat`, `schrottwichteln`, `eisbaden`, `hier-bitcoin`, `gluehbier`, `letzter-controller`, `neues-video`, `passwort`,
  `vice-president`, `vergessen`, `wunschzettel`. Große Missionen: `heiligabend`, `stillenacht`.
- Prüfen: `node --test test/maps.test.mjs` (siehe §9). Der Test greift automatisch, sobald die Mission in der Datei steht.
- Regeln: UTF-8 mit echten Umlauten, deutsche Texte, keine Emojis, keine NS-Symbole, „Deutsche Bank“ nur als Text, Dinonuggets
  nur in `heiligabend`, Moshe würdevoll und ohne religiöse oder weihnachtliche Symbole.

## 2. Mission

```js
{
  id: 'komm-her', name: 'Junge, komm mal her!', place: 'Weihnachtsmarkt Worringen', theme: 'markt',
  timeMs: 180_000,              // Zeitgrenze, null = keine
  nofight: true,                // Pflicht für alle Event-Missionen: Erwischt kostet Zeit statt Leben (§5)
  mirror: false,                // Türchen: nie gespiegelt. Große Missionen: weglassen (wird gewürfelt)
  finish: 'goal',               // Mission endet sofort mit dem Ziel. Weglassen = zurück zur Plattform P und „Abheben“
  winter: true,                 // nur für bruch, keller, pcsale, mosel: Schnee, Lichterketten, Eis
  objective: { type: 'bring', thing: 'gluehwein', label: 'Glühwein holen' },
  intro: 'Ein, zwei Sätze Geschichte.', hint: 'Ein Satz Spielhinweis.',
  texts: { success: '…', fail: '…', time: '…' },   // weitere Schlüssel je Scheitergrund, siehe §7
  legend: { … }, things: { … },                    // §4
  layouts: [ { id, name, gate: [x, y], map: [ … ], variants: [ { id, name, desc, enemies: [ … ] } ] } ],
}
```

Weitere Missionsfelder (alle optional):

| Feld | Wirkung |
|---|---|
| `solo: 'christian'` | Nur dieser Rüther. Den Leih-Christian liefert der Aufrufer, hier steht nur `solo`. |
| `caughtMs: 4000` | Wie lange Gegner ohne eigenes `talks` festhalten. |
| `dark: true` | Stromausfall: alle sehen halb so weit, die Ansicht wird dunkel. Meist in `variant.over`. |
| `wake: { step: 0.34, decay: 0.02, avoid: true }` | Weck-Leiste: `step` je Tritt auf eine Diele `k`, `decay` Abklingen je Sekunde. Voll = gescheitert (`wake`). Mit `avoid` führt ein Tipp um die Dielen herum, wenn es einen anderen Weg gibt (bis 6 Kacheln Umweg je Diele); ohne `avoid` nimmt die Wegsuche den kürzesten Weg, auch quer drüber. |
| `oven: { ms: 240_000, add: 45_000 }` | Ofen-Uhr: nach `ms` verbrannt (`burnt`). Ein Objekt mit `oven: true` bringt `add` zurück, nie über `ms` hinaus. |
| `takt: { a: 6000, b: 4000, at: [x, y], label: 'Karaoke', offset: 0 }` | Takt der Mission: `a` ms Ruhe, `b` ms läuft es. Gegner mit `takt: true` schauen in Phase b zu `at` und sehen nichts. |
| `soap: 3` | Seifenstücke (Knopf „Seife“ legt eine unter die gewählte Einheit, antippen hebt sie auf). |
| `closable: true` | Türen `D` lassen sich per Antippen schließen und öffnen. Geschlossen: niemand kommt durch, keine Sicht. |
| `key: 'schluessel'` | Wer diese Sache trägt, schließt verschlossene Türen `L` per Antippen auf (Sache ist dann weg). |
| `flee: { … }` | Fliehender Viktor, siehe §6. |
| `padArt: 'q-auto'` | Bild auf der Plattform statt Haunebu (z. B. das Auto). Ohne Angabe bei Event-Missionen eine Fußmatte. |
| `exitLabel: 'Fertig'` | Beschriftung des Abheben-Knopfs. |
| `layout.over`, `variant.over` | Objekt, das Missionsfelder für diese Karte bzw. Variante überschreibt, z. B. `over: { dark: true }`. |
| `layout.legend` | Ergänzt bzw. überschreibt `legend` für diese Karte. |
| `layout.outdoor: [[x0, y0, x1, y1], …]` | Nur Thema `haus`: Rechtecke, die draußen liegen (Garten, Einfahrt, Balkon). Dort liegt Schnee, es schneit, `~` ist ein Schneemann, der Kartenrand eine Hecke. Alles andere ist Zimmer. |

`gate` muss begehbar sein (dorthin gehen Figuren, die die Karte verlassen).

### Schauplätze (`theme`)

| Thema | `#` | `~` | `T` | Besonderes |
|---|---|---|---|---|
| `markt` | Bude mit gestreiftem Dach und Lichterkette (zusammenhängende `#` = eine Bude, Theke zeigt nach unten); Kartenrand = verschneite Hecke | Stehtisch mit Glühwein, es dampft | Tanne | alles draußen, es schneit |
| `haus` | Tapetenwand, vorn mit Bildern und Lichterkette | drinnen Sessel, Kommode oder Tisch; draußen Schneemann | drinnen und draußen Tanne, Reihen von `T` = Hecke | Dielen, mitten im Zimmer automatisch Teppich; `layout.outdoor` für den Garten |
| `bank` | Glaswand | Schreibtisch oder Buffet | Topfpflanze | Teppichboden; die Bühne am besten als Zielbereich `Z` oder als Wandblock |
| `lager` | Regal mit Kartons | Kartonstapel | Förderband (Reihen bauen, Pakete laufen darüber) | Beton |
| `bruch`, `keller`, `pcsale`, `mosel` | wie bisher | wie bisher | wie bisher | mit `winter: true`: Schnee auf Boden und Dächern (Bruch, Mosel), Lichterketten an den Wänden, Eis auf dem Wasser |

Koop gibt es für Event-Missionen nicht, sie sind immer Einzelspieler.

## 3. Karte

Rechteck aus gleich langen Zeilen, außen herum Wand. Koordinaten `[x, y]` ab 0, oben links.

| Zeichen | Bedeutung |
|---|---|
| `#` | Wand (Bude, Hauswand, Regal). Blockiert Weg und Sicht. |
| `.` | Boden. |
| `P` | Plattform: Start, und Ziel fürs Abliefern (`bring`) und Abheben. Mindestens so viele Felder wie Einheiten, am besten 2×2. |
| `D` / `L` | Tür offen / verschlossen (Christians „Plus 70 Prozent“ oder `key`). |
| `~` | Deckung: begehbar, blockiert Sicht (Stehtisch, Möbel, Schneemann, Karton). |
| `T` | Feste Deko: blockiert Weg und Sicht (Tanne, Hecke, Säule). |
| `W` | Wasser: nicht begehbar, Sicht frei. Mit `winter` als Eisrand gezeichnet. |
| `Z` | Zielbereich: begehbar. Für `reach`, `laps`, `flee`. |
| `k` | Knarzende Diele: begehbar, jeder Tritt füllt die Weck-Leiste (braucht `wake`). Sieht leicht anders aus als der Boden. |
| `i` | Eisplatte: nur Rüther, trägt genau einmal. Wer sie verlässt, hinterlässt Wasser. |
| eigene | Jedes Zeichen aus `legend` (Kleinbuchstaben außer `i`, `k`, oder Ziffern): ein Objekt, siehe §4. |
| `C S K X V B` | Alte Zieltypen (Tresor, Sabotage, Stecker, Missionsobjekt, Ventil, Brandbaum). Gehen weiter, für v18 besser `legend`. |

Objekte aus der Legende sind fest (man steht daneben) und lassen die Sicht durch; mit `tall: true` blockieren sie die Sicht.
Jedes Objekt braucht ein begehbares Nachbarfeld, das vom Start aus erreichbar ist.

## 4. Objekte (`legend`) und getragene Sachen (`things`)

```js
legend: {
  g: { art: 'q-gluehwein', name: 'Glühweinstand', ms: 2500, gives: 'gluehwein' },
  s: { art: 'q-btc-sign', name: 'Schild', ms: 3000, goal: true },
},
things: { gluehwein: { art: 'q-gluehwein', label: 'Glühwein', slow: 0.8 } },
```

Felder eines Objekts:

| Feld | Wirkung |
|---|---|
| `art` | Sprite `art/<art>.png` (Liste unten). Fehlt das Bild, zeichnet die Ansicht einen Platzhalter. |
| `name` | Name fürs Antippen und für Meldungen. |
| `ms` | Dauer der Aktion in ms (Vorgabe 3000, Suchen 2500). Die Einheit steht so lange. |
| `goal: true` | Zählt fürs Ziel `do`. |
| `n` | Wie oft benutzbar (Vorgabe 1). Mit `goal` zählt jedes Mal (3 Rohlinge an einem PC: `n: 3`). Quellen (`gives` ohne `goal`) sind ohne `n` unerschöpflich. |
| `gives: 'name'` | Danach trägt die Einheit diese Sache. Jede Einheit trägt höchstens eine. |
| `needs: 'name'` | Nur wer diese Sache trägt. Sie wird verbraucht, außer mit `keep: true`. |
| `noise: 6` | Lärm-Aktion: lockt während der Aktion alle 1,5 s die Wachen im Umkreis (Kacheln) an (Sägen). |
| `quiet: true` | Kein Arbeitsgeräusch. Ohne das hören Wachen im Umkreis von 2 Kacheln jede Aktion. |
| `hold: { over: 2500, noise: 8, text: 'PENG!' }` | Stehenbleiben mit Gefahr: Nach `ms` ist es fertig, die Einheit muss dann selbst weggehen oder stoppen (erst dann zählt es). Bleibt sie `over` ms zu lange, knallt es: Lärm im Umkreis `noise`, nichts zählt, und eine mit `needs` verlangte Sache ist weg (neu holen). |
| `kind: 'search'` | Suchen: alle Objekte mit demselben Zeichen sind eine Gruppe. `hits` (Vorgabe 1) Treffer, `traps` Fallen, Rest leer, verteilt aus dem Missions-Seed. `trapMs` (Vorgabe 4000) hält die Einheit fest. Mit `goal` zählt jeder Treffer, mit `gives` gibt der Treffer eine Sache. Texte: `done`, `empty`, `trap`. |
| `oven: true` | Dreht den Ofen herunter (`add` ms, sonst `mission.oven.add`). Beliebig oft, mit `cd` (ms Sperre) begrenzen. |
| `cd` | Sperre in ms nach jeder Benutzung. |
| `clears: true` | Räumt alle Gegner mit `blocker: true` von der Karte (sie gehen zum `gate`). `clearSay` = deren Spruch. |
| `tall: true` | Blockiert Sicht (Tanne, Schrank). |
| `done`, `say` | Text über dem Objekt bzw. Spruch der Einheit nach der Aktion. |

Felder einer Sache: `art`, `label`, `slow` (Tempo-Faktor beim Tragen, Vorgabe 1; Baum 0.6),
`clink: { ms: 1500, r: 6, rest: 600 }` (Rennen mit Tragelast: wer länger als `ms` am Stück läuft, klirrt und lockt Wachen im
Umkreis `r` an; `rest` ms Stehen baut die Klirr-Leiste wieder ab. Der Spieler läuft also in Etappen).

Nimmt ein Gegner eine Sache ab (`confiscate`), liegt sie wieder an ihrer Quelle. War dafür eine Zutat nötig (Säge für den
Baum), ist die schon bezahlt.

Vorhandene Objekt-Sprites (64×64): `q-gift`, `q-tanne`, `q-tanne-deko`, `q-saw`, `q-oven`, `q-soap`, `q-lostrommel`,
`q-btc-sign`, `q-heizluefter`, `q-kiste`, `q-kabel`, `q-tv`, `q-schuessel`, `q-brenner`, `q-postfach`, `q-tuerschild`,
`q-router`, `q-zettel`, `q-dose`, `q-controller`, `q-kamera`, `q-paket`, `q-gluehwein`, `q-auto`, `q-schlauch`, `q-key`,
dazu die alten `q-plug`, `q-sign`, `q-ps3`, `q-box`, `q-vault`, `q-valve`, `q-tree`.

## 5. Ziele (`objective`)

| `type` | Erfüllt, wenn | Felder |
|---|---|---|
| `do` | Summe aller Objekte mit `goal` ≥ `min`. Zählt live: Was ein Zurücksetzer rückgängig macht, fehlt wieder. „Alle gleichzeitig“ ist also einfach `do` ohne `min`. | `min` (Vorgabe: alle) |
| `bring` | `n` Sachen `thing` auf die Plattform `P` gebracht. | `thing`, `n` (Vorgabe 1), `min` |
| `reach` | Alle stehenden Einheiten stehen im Zielbereich `Z`. | |
| `laps` | `n` Runden durch `Z`: hinein und mindestens `span` (Vorgabe 2) Kacheln weiter wieder hinaus. Mit `takt: true` nur, solange der Missions-Takt in Phase b ist (Kamera läuft). `alert: 0.25` = Wachen sehen je Runde 25 % weiter. | `n`, `takt`, `alert`, `span` |
| `flee` | Viktor steht im Zielbereich `Z` und kommt nicht mehr heraus (Tür zu). Mit `door: false` reicht es, dass er 1,5 s in `Z` steht (Gartenschlauch). | `door` |
| `steal`, `sabotage`, `fetch`, `unplug`, `valve`, `ignite` | wie bisher | |

Alle: `label` (steht oben in der Leiste), optional `art` (Symbol in der Leiste, z. B. `'q-gift'`).

Ohne `finish: 'goal'` müssen nach dem Ziel alle auf die Plattform, dann „Abheben“ (`exitLabel`). Für „hin und zurück“
(Tür 1) ist `bring` richtig: Das Abliefern auf `P` ist das Zurück.

## 6. Gegner

```js
enemies: [
  { type: 'hildegard', at: [10, 5], dir: 180, look: [180, 90, 270], talks: 6000, tag: { id: 'tuete', slow: 0.7, label: 'Plätzchentüte' } },
  { type: 'trinker', at: [4, 9], patrol: [[4, 9, 800], [14, 9, 800]] },
]
```

Wie bisher: `at`, `dir` (Grad, 0 = Osten, 90 = Süden), `patrol: [[x, y, warteMs?, blickGrad?], …]`, `look: [Grad, …]`.

### Typen

| Typ | Figur | Sicht / Winkel / Tempo | Besonderes |
|---|---|---|---|
| `hildegard` | echtes Gesicht | 6 / 90° / 2,0 | quatscht 6 s fest. Sprüche: „Junge, komm mal her!“, Tratsch |
| `viktor` | echtes Gesicht | 4 / 120° / 2,8 | diskutiert 6 s; mit `flee: true` der Fliehende |
| `ramona` | echtes Gesicht | 6 / 80° / 2,4 | 5 s, „Feierabend!“, Sale |
| `micha` | echtes Gesicht | 4 / 70° / 2,2 | 5 s, zockt |
| `christian` | echtes Gesicht | 6 / 80° / 2,3 | 7 s, Bitcoin, „Plus 70 Prozent“ |
| `bernd` | Stefan | 6 / 70° / 2,3 | redet über Kieser und Bulletproof Coffee, Kaffeepausen |
| `moshe` | Moshe | 6 / 70° / 2,2 | nur im Lager, dreht Videos |
| `trinker` | `q-trinker` | 4 / 100° / 1,6 | torkelt (Schlenker aus dem Seed), 4 s |
| `security` | `q-security` | 7 / 60° / 2,6 | |
| `nikolaus` | `q-nikolaus` | 5 / 160° / 1,8 | spricht jeden an, 5 s |
| `budenmann` | `q-budenmann` | 5 / 100° / 2,0 | |
| `tante` | `q-tante` | 5 / 110° / 1,8 | Tratsch, 6 s |
| `kollege` | `q-kollege` | 5 / 90° / 2,0 | Smalltalk über Zinsen, 5 s |
| `chef` | `q-chef` | 7 / 70° / 2,4 | Abteilungsleiter, 8 s |
| `wachmann` | `q-wachmann` | 7 / 60° / 2,6 | Sicherheitsdienst |
| `putzkraft` | `q-putzkraft` | 4 / 120° / 1,8 | Putzkolonne |
| `xmasberater` | `q-berater-xmas` | 6 / 70° / 2,4 | Berater im Weihnachtspulli |
| `trollkid` | `q-trollkid` | sieht nichts / 2,6 | Wettläufer (`runner`) |
| `pinguin`, `drohne`, `detektiv`, `ranger`, `platzwart`, `dackel`, `camper`, `berater` | wie bisher | | Dackel bellt, Platzwart pfeift |

In Missionen mit `nofight` kämpft niemand: Wer voll entdeckt ist (Misstrauens-Balken voll), steht `talks` ms fest (sonst
`caughtMs`, sonst 4 s), danach hat er 2,5 s Ruhe. Kein Alarm, keine Verstärkung, keine Kieser- oder Videoszene.
Rüther als Hindernis kommen immer mit ihrem echten Gesicht, nie als gemalte Figur.

### Eigenschaften je Gegner (überschreiben die Vorgabe des Typs)

| Feld | Wirkung | Spec |
|---|---|---|
| `talks: ms` | Festquatschen: so lange steht die gesehene Einheit. | §6.1 |
| `tag: { id, slow, label }` | Hängt beim Festquatschen etwas an: dauerhaft langsamer (`slow` 0.75 = 25 %), je Einheit einmal. | §6.1 |
| `cost: 500` | Jedes Festquatschen kostet Sats (kommt als `cost` beim Aufrufer an). | §6.1 |
| `confiscate: true` | Nimmt die getragene Sache ab. So ein Gegner beachtet nur Einheiten, die etwas tragen. | §6.11 |
| `always: true` | Nur zusammen mit `confiscate`: quatscht auch Einheiten mit leeren Händen fest (Hildegard an Heiligabend: Tischdecken). | §4.1 |
| `resets: true` oder `'sp'` | Zurücksetzer: macht erledigte `goal`-Objekte (alle bzw. nur die Zeichen im Text) rückgängig, wenn er auf seiner Runde in 1,6 Kacheln vorbeikommt. Mit `resetAfter: 20000` geht er nach dieser Zeit von selbst hin. | §6.2 |
| `sleeps: true` | Schläft, sieht nichts, steht. Dazu `wake` an der Mission und Dielen `k`. Auch Lärm in Hörweite füllt die Leiste. | §6.3 |
| `takt: true` oder `{ a, b, dir, offset }` | Schaut im Wechsel weg: `a` ms aufmerksam, `b` ms weg (Blick nach `dir` bzw. zum `at` der Mission). Die Ansicht zeigt den Takt über dem Kopf. | §6.10 |
| `torkel: true` | Läuft seine Patrouille mit Schlenkern. | §3.4 |
| `runner: true`, `to: [x, y]`, `start: ms` | Wettläufer: läuft ab `start` zu `to`. Kommt er an, ist die Mission verloren (`race`). Jede Wache, die ihn sieht, hält ihn 3 s auf. | §6.6 |
| `flee: true` | Der fliehende Viktor (höchstens einer je Karte). | §6.7 |
| `hunts: true`, `start: ms` | Verstärkung: läuft ab `start` dem Fliehenden nach. Erreicht er ihn zuerst: Ergebnis `half`. | §4.2 |
| `blocker: true` | Besetzt den Zielbereich: Solange er da ist, geht Viktor nicht hinein. Ein Objekt mit `clears: true` räumt ihn. | §4.2 |

### Fliehender Viktor

- Er steht still, solange kein Rüther näher als 6 Kacheln Wegstrecke ist. Kommt einer näher, wählt er jeden halben Schritt
  das Nachbarfeld, das am weitesten von allen Verfolgern weg ist. Den Zielbereich `Z` meidet er.
- **Eingekreist** ist er, wenn ihm auf jedem erreichbaren Nachbarfeld ein Rüther direkt auf der Pelle stünde (Abstand ≤ 1,6,
  also ein Rüther auf dem Nachbarfeld und kein Ausweg). Dann geht er in den Zielbereich, bis ans hintere Ende.
- Seife und Rüther sind für ihn Wände, geschlossene Türen auch. Rüther laufen über Seife.
- **Diskussion:** Ist genau ein Rüther in 4 Kacheln um ihn und kommt auf 2,2 heran, steht der 4 s fest. Zu zweit passiert das nicht; wer schon festgequatscht daneben steht, zählt als Zweiter mit.
- **Giftgas:** `flee: { gas: { every: [15000, 25000], ms: 6000, len: 3 } }` legt beim Fliehen ab und zu eine Gaswand quer
  zu seinem Weg. Rüther kommen so lange nicht durch.
- Gehen alle weg, läuft er aus dem offenen Zielbereich wieder heraus. Also: Tür antippen (`closable: true`). Die Tür geht
  nicht zu, solange jemand darin steht.
- Werte ändern: `flee: { speed, fear: 6, panic: 1.6, talkR: 2.2, pairR: 4, talkMs: 4000, stay: 1500 }`. `speed` = sein Tempo in Kacheln/s (Vorgabe 2,8 vom Typ; Rüther laufen 3,0). Über 3 holt ihn bloßes Hinterherlaufen nicht ein, er wird nur gestellt, wo er nicht weiterkann (`stillenacht`: 3,6).
- Kartenbau: Das Bad ist eine Sackgasse mit genau einer Tür. Davor braucht Viktor einen Rundweg (Balkon), sonst reicht ein
  Rüther. Mit 2 Rüthern muss es gehen: einer sperrt den Rundweg (oder Seife tut es), der andere drückt.
  Sackgassen, die nicht das Ziel sind, mit Bedacht: Dort steht er fest, bis die Rüther Platz machen.
- Varianten: **Besetzt** = Gegner mit `blocker: true` im Bad plus Objekt mit `clears: true`. **Eingeschlossen** = Viktor
  hinter einer `L`-Tür, `key` an der Mission, Schlüssel aus `kind: 'search'` mit `gives`. **Verstärkung** = `bernd` mit
  `hunts: true, start: 30000` und `texts.half`.

## 7. Texte

`intro` (Briefing), `hint` (ein Satz), `texts.success`, `texts.fail` (wird an den Standardgrund angehängt). Eigener Text je
Grund ersetzt den Standard: `texts.time`, `texts.wake` (Weck-Leiste voll), `texts.burnt` (Ofen), `texts.race` (Wettrennen
verloren), `texts.half` (Stefan war schneller). Variante: `name`, `desc` (stehen im Briefing).

Sprüche der Gegner kommen aus dem Typ. Eigene Sprüche einzelner Objekte: `done`, `say`, `empty`, `trap`, `clearSay`.

## 8. Größe und Schwierigkeit

- **Türchen:** rund 18×12 Felder (höchstens 24×16), eine Karte, eine Variante, `mirror: false`, 2 bis 3 Minuten Spielzeit,
  `timeMs` 150_000 bis 240_000 oder `null`. 2 bis 5 Gegner. Der kürzeste Weg Start → Ziele → Ende sollte 40 bis 80 Kacheln
  lang sein (Tempo 3 Kacheln/s, dazu Aktionen und Warten). Immer `nofight: true`.
- Jede Tür dreht sich um eine Macke: ein Kniff, nicht drei. Der empfohlene Rüther bekommt einen Vorteil durch seine
  Fähigkeiten, Pflicht ist er nicht (außer `solo`).
- Jede Wache braucht eine Lücke: Patrouille mit Wartezeit, Blickfolge, Deckung `~` auf dem Weg. Der Start (`P`) liegt in
  keinem Sichtkegel.
- **Große Missionen:** 2 Karten (`layouts`) mit je 2 bis 3 Varianten, um 28×18 bis 36×24, gespiegelt möglich (kein
  `mirror: false`), 5 bis 8 Minuten. Spiegeln dreht `at`, `patrol`, `look`, `to`, `takt.dir` und `takt.at` automatisch mit.
- Solo-Missionen (Deutsche Bank): nur ein Weg, der mit einer Einheit geht. Keine Mechanik, die zwei braucht.
- Eis: Der Test sucht einen Weg für eine Einheit. Für zwei Einheiten zwei getrennte Wege über das Eis bauen.

## 9. Prüfen

```
node --test test/maps.test.mjs
```

Der Test prüft für jede Mission, jede Karte, jede Variante, gespiegelt und ungespiegelt: Zeilen gleich lang, nur bekannte
Zeichen, Start vorhanden, alle Ziele und der Ausgang erreichbar, Gegner stehen und laufen auf begehbaren Feldern (nie auf
Eis), Wettläufer und Viktor erreichen ihr Ziel, `needs` hat eine Quelle, Eis-Karten sind lösbar, Viktor läuft 60 s lang nicht
von selbst ins Ziel, und die Mission lässt sich starten und 5 s rechnen. Für Türchen zusätzlich: eine Karte, eine Variante,
`mirror: false`, `nofight`, Größe, id aus `DOORS`.

Im Spiel ansehen: `?debug=1`, Tür im Kalender starten. Zum Ausprobieren ohne Oberfläche reicht
`createQuest({ mission, team })` und `tick(st, 50)` wie in `test/v18-engine.test.mjs`.

## 10. Vollständiges Beispiel (18×12)

Tür 1 als Muster: Glühwein holen und zur Plattform bringen. Hildegard steht am Plätzchenstand, quatscht fest und hängt
eine Plätzchentüte an. Ein Trinker torkelt durch die Gasse.

```js
export default [
  {
    id: 'komm-her', name: 'Junge, komm mal her!', place: 'Weihnachtsmarkt Worringen', theme: 'markt',
    timeMs: 180_000, nofight: true, mirror: false, exitLabel: 'Prost!',
    objective: { type: 'bring', thing: 'gluehwein', label: 'Glühwein holen', art: 'q-gluehwein' },
    intro: 'Der Glühweinstand ist am anderen Ende vom Markt. Dazwischen steht Hildegard am Plätzchenstand.',
    hint: 'Wen Hildegard sieht, der steht fest und trägt danach eine Plätzchentüte. Die macht langsam.',
    texts: { success: 'Heiß, süß und mit Schuss. Der Advent kann kommen.', fail: 'Der Glühwein bleibt am Stand.', time: 'Der Stand hat zu. Feierabend!' },
    legend: { g: { art: 'q-gluehwein', name: 'Glühweinstand', ms: 2500, gives: 'gluehwein', say: 'Einen mit Schuss, bitte.' } },
    things: { gluehwein: { art: 'q-gluehwein', label: 'Glühwein', slow: 0.8 } },
    layouts: [{
      id: 'gasse', name: 'Budengasse', gate: [3, 2],
      map: [
        '##################',
        '#PP......T.....g.#',
        '#PP..~.........~.#',
        '#....~...##......#',
        '#........##..~...#',
        '#..##........~...#',
        '#..##....~.......#',
        '#........~...##..#',
        '#.~..........##..#',
        '#.~....T.........#',
        '#................#',
        '##################',
      ],
      variants: [{
        id: 'abend', name: 'Früher Abend', desc: 'Hildegard hat den Plätzchenstand fest im Griff.',
        enemies: [
          { type: 'hildegard', at: [11, 5], dir: 180, look: [180, 270, 0], talks: 6000, tag: { id: 'tuete', slow: 0.7, label: 'Plätzchentüte' } },
          { type: 'trinker', at: [4, 9], dir: 0, patrol: [[4, 9, 800], [14, 9, 800]] },
        ],
      }],
    }],
  },
];
```

## 11. Die 24 Türen und die großen Missionen: welche Bausteine

| Tag | id | Bausteine |
|---|---|---|
| 1 | `komm-her` | `bring` Glühwein (Objekt `gives`), `hildegard` mit `talks` und `tag` (Plätzchentüte), `trinker` |
| 2 | `dritte-kiste` | `do` mit `kind: 'search'` (`q-kiste`, `hits: 1`, `traps: 2–3`, `trap: 'Alte Controller …'`, `trapMs`), `pinguin`, `drohne`; `winter` |
| 3 | `alles-raus` | `do` mit 3 Objekten `goal` (`q-sign`), `detektiv` mit `resets: true` und `resetAfter`; alle drei müssen gleichzeitig hängen |
| 4 | `plus-70` | `bring` `baum`: Objekt Säge (`gives: 'saege'`, `n: 1`), Objekt Tanne (`needs: 'saege'`, `gives: 'baum'`, `noise: 6`, `ms: 6000`, `tall`), Sache `baum` mit `slow: 0.6` und `clink`; `ranger` in Hörweite; `winter` |
| 5 | `frostschutz` | `do` mit 3 Objekten `goal` (`q-heizluefter`), `platzwart`, `dackel`; `winter` |
| 6 | `zwoelf-personen` | `bring` `paket`, `n: 3`: `kind: 'search'` (`q-paket` bzw. `q-kiste`, `hits: 3`, viele leere, `gives: 'paket'`), `xmasberater`, `moshe` |
| 7 | `mittagsruhe` | `do`: 3 Objekte Kabel (`gives: 'kabel'`, `n: 1`), Fernseher (`needs: 'kabel'`, `goal`, `n: 3`, `q-tv`); `hildegard` mit `sleeps: true`, `wake`, Dielen `k` |
| 8 | `auftritt` | `solo: 'christian'`, `reach` (Saal = `Z`), `finish: 'goal'`, `kollege` (Smalltalk), `chef` |
| 9 | `hauptgewinn` | `do`: Lostrommel (`q-lostrommel`, `goal`, `ms: 5000`), `ramona` vorn mit `talks` („Feierabend!“), `security`, `nikolaus` |
| 10 | `hashrate` | `do` ohne `min`: 3 Stecker (`q-plug` bzw. `q-kabel`, `goal`), `hildegard` mit `resets: true` auf einer Runde an allen dreien vorbei; `winter` |
| 11 | `selbstgebrannt` | `do`: Vorführ-PC (`q-brenner`, `goal`, `n: 3`, `ms: 6000`), `detektiv` als Chef-Detektiv mit langer Blickfolge |
| 12 | `schief` | `do`: Tannen als `kind: 'search'` (`q-tanne`, `tall`, `hits: 1`, `goal`, `empty: 'Schief.'`, `done: 'Der ist gerade!'`), `ranger` auf Zählrunde; `winter` |
| 13 | `kuendigung` | `do`: Postfach (`q-postfach`, `goal`), `xmasberater` mit `cost: 500` und `talks`, `moshe` |
| 14 | `geheimzutat` | `do`: 3 Schüsseln (`q-schuessel`, `goal`), `hildegard` mit Patrouille Ofen ↔ Telefon und `takt` fürs Telefonat |
| 15 | `schrottwichteln` | `solo: 'christian'`, `do`: Gabentisch (`q-gift`, `goal`), `takt` an der Mission (`label: 'Karaoke'`, `at` = Bühne), `kollege` mit `takt: true` |
| 16 | `eisbaden` | `reach`, `finish: 'goal'`, Eisplatten `i` über `W`, `bernd` am Steg; `winter` |
| 17 | `hier-bitcoin` | `do`: 3 Schilder (`q-btc-sign`, `goal`) an Buden, `budenmann` mit `resets: true`, `viktor` als Posten mit `talks` in einer sonst leeren Gasse |
| 18 | `gluehbier` | `do`: Heizung mit `q-dose`, `goal`, `n: 3`, `ms: 4000`, `hold: { over: 2500, noise: 9 }`, `pinguin` in Hörweite; `winter` |
| 19 | `letzter-controller` | `do`: Regal (`q-controller`, `goal`, `ms: 1000`), `finish: 'goal'`, 2–3 `trollkid` mit `to` und `start`, `detektiv` auf beiden Wegen, `texts.race` |
| 20 | `neues-video` | `laps` mit `n: 3`, `takt: true`, `alert: 0.25`; `takt` an der Mission (`label: 'Kamera läuft'`), Drehset = `Z`, `q-kamera` als Deko-Objekt, `xmasberater`, `moshe` |
| 21 | `passwort` | `do`: Zettel (`q-zettel`, `gives: 'passwort'`), Router (`q-router`, `needs: 'passwort'`, `goal`, `ms: 5000`), `dackel`, `platzwart`; `winter` |
| 22 | `vice-president` | `solo: 'christian'`, `do`: Türschild (`q-tuerschild`, `goal`), Türen `L` (Plus 70 Prozent), `wachmann`, `putzkraft` |
| 23 | `vergessen` | `bring` `baum`: Objekt `q-tanne-deko` (`gives`), Sache mit `clink: { ms: 1200, r: 7 }` und `slow`, `ranger`; `winter` |
| 24 | `wunschzettel` | `do`: 3 Wunschzettel (`q-zettel`, `goal`), `viktor` als Posten im Flur vor dem Bad (`talks`), Umweg über den Balkon |
| 24.12. | `heiligabend` | `do` mit `min: 3`: Auto (`q-auto`, `gives: 'geschenk'`), Baum (`q-tanne-deko`, `needs: 'geschenk'`, `goal`, `n: 5`); `padArt: 'q-auto'`; `hildegard` mit `confiscate: true`, `talks` und Runde Küche → Esszimmer → Wohnzimmer; `oven` an der Mission und Ofen (`q-oven`, `oven: true`, `cd`) in der Küche; Varianten: nur `hildegard` und `viktor` auf dem Sofa, zwei `tante` im Flur, `over: { dark: true }`; `texts.burnt`. Dinonuggets nur hier. |
| 25.12. | `stillenacht` | `flee` (Karte Garten: `door: false`, Schlauch `q-schlauch` als Deko am `Z`), `viktor` mit `flee: true`, `soap: 3`, `closable: true`, `flee: { gas: … }`; Varianten: `blocker` + `clears`, `L`-Tür + `key` + Suchen, `bernd` mit `hunts`; `texts.half`. Viktor ist im Team nicht wählbar (macht der Aufrufer). |

## 12. Was der Aufrufer bekommt

`onEnd` liefert wie bisher die Zusammenfassung. Neu: `result` kann `'half'` sein (halbe Belohnung, `kieser` zählt 1 hoch),
`reason` kann `goal`, `wake`, `burnt`, `race`, `kieser` sein, `cost` (Sats-Abzug durch Berater) und `caught` (wie oft
festgequatscht) stehen nur drin, wenn es welche gab.

## 13. v19: Silvester und Neujahr (`moon`, `kieser-neujahr`)

Datei `js/quest/advent/silvester.js`, `export default [ moon, kieserNeujahr ]`, ids `moon` und `kieser-neujahr`. Große Missionen:
2 Karten mit je 2 bis 3 Varianten, `nofight: true`, kein `mirror: false`. Alles aus §2 bis §8 gilt weiter. Neu:

### Sprüche je Mission und je Gegner

```js
lines: { hildegard: { talk: ['Denkt an eure Finger!'], take: ['Böller? Die sammel ich ein.'] }, micha: { talk: ['Ich steh hier seit fünf Uhr. Hinten anstellen.'] } },
```

`mission.lines[typ][art]` ersetzt die Sprüche dieses Typs für diese Mission, je Spruchart einzeln (`sus`, `talk`, `take`,
`help`, `calm`, `wake`, `reset`, `task` …); was fehlt, kommt weiter vom Typ. Dasselbe geht an einem einzelnen Gegner:
`{ type: 'hildegard', at: […], lines: { talk: ['An der Beinpresse wird nicht gedrängelt.'] } }` (geht vor der Mission).
`take` = Spruch beim Abnehmen, `help` = Spruch von `confiscate`-Gegnern mit `always` bei leeren Händen. Auch in `variant.over` möglich.
Stefan (`bernd`) redet nur über Kieser und Bulletproof Coffee, nie über Viktors Geruch.

### Neue Typen

| Typ | Figur | Sicht / Winkel / Tempo | Besonderes |
|---|---|---|---|
| `ordnungsamt` | `q-ordnungsamt` | 7 / 70° / 2,4 | Streife. Kontrolliert jeden 5 s (`always`) und nimmt die getragene Sache ab (`confiscate`). |
| `kunde` | `q-kunde` | 4 / 120° / 1,8 | Steht in der Schlange, hält Vordrängler 4 s auf. Als Posten mit `look` in eine Reihe stellen. |

### Blindgänger: tragbare Ablenkung

Eine Sache mit `throw` lässt sich werfen (Knopf „… werfen“, dann Ziel antippen). Am Ziel zischt es nur: Wachen im Umkreis `r`
gehen hin und suchen `ms` lang. Die Sache ist danach weg, an einer unerschöpflichen Quelle holt man die nächste.

```js
legend: { r: { art: 'q-boeller-alt', name: 'Ramonas Restposten', gives: 'blindgaenger', ms: 800, quiet: true, say: 'Von 2019. Die zischen noch.' } },
things: { blindgaenger: { art: 'q-boeller-alt', label: 'Böller von 2019', throw: { range: 5, r: 4, ms: 4000, text: 'Pfffft …' } } },
```

`range` = Wurfweite (der Rüther läuft von selbst bis dorthin), `r` Vorgabe 4, `ms` Vorgabe 4000. Ordnungsamt und Hildegard
(`confiscate`) nehmen auch Blindgänger ab.

### Ziel hinter dem Container

Wie „Eingeschlossen“: Tür `L` im Container, `key: 'bolzenschneider'` an der Mission, ein Objekt gibt den Bolzenschneider her
(`gives`, `n: 1`), oder er liegt in einer Suchgruppe. Christians „Plus 70 Prozent“ öffnet `L` ebenfalls. Die Rakete ist ein
Objekt mit `gives: 'rakete'`, Ziel `bring` mit `thing: 'rakete'` (zur Plattform tragen, mit `slow` und gern `clink`).

### Besetztes Gerät

Ein Gegner mit `blocker: true`, der in 1,6 Kacheln an einem Objekt steht, belegt es: Benutzen scheitert mit „Besetzt.“
Zwei Wege, ihn loszuwerden:

- **Weglocken:** Blindgänger, Böller oder Fähigkeiten (Junge komm mal her, Insider-Tipp, Kurs-Alarm …). Er geht nachsehen,
  das Gerät ist frei, bis er an seinen Platz zurückkommt. Dafür als Posten ohne `patrol` direkt neben das Gerät stellen.
- **Auslöser:** ein Objekt mit `clears: true` (Klingel am Empfang, Durchsage). Alle `blocker` gehen zum `gate` und sind weg.

Auch besetzende Gegner quatschen fest, wenn sie einen sehen: `dir` und `look` so setzen, dass es einen toten Winkel gibt.

### Training

Drei verschiedene Geräte = drei Legenden-Zeichen, jedes `goal: true` mit `ms: 6000` bis `8000` und `quiet: true`. Die Einheit
steht so lange; wird sie dabei festgequatscht, fängt das Gerät von vorn an. Ziel `do` (alle drei) und danach zurück zur Plattform.

### Themen

| Thema | `#` | `~` | `T` | Besonderes |
|---|---|---|---|---|
| `parkplatz` | Block bis 8 Kacheln = Container (Farbe je Block), größer = Verkaufszelt (gestreiftes Dach, Theke nach unten); Kartenrand = Bauzaun | zwei nebeneinander = parkendes Auto, einzeln = Einkaufswagen | einzeln = Laterne mit Lichtkegel (eine flackert), Reihe = Absperrgitter für die Schlange | Asphalt mit Parkbuchten und Schneeresten, es schneit. Nacht: `dark: true` an die Mission, dann sind nur Laternen und Rüther hell. |
| `kieser` | weiße Wand mit blauem Streifen | Hantelbank oder Bank mit Handtuch | Reihe = Spinde (Umkleide), einzeln = Wasserspender | heller Hallenboden mit Linien. Geräte sind Objekte (`q-beinpresse`, `q-brustpresse`, `q-rueckenstrecker`, `q-hantelbank`), der Empfang `q-tresen` (mit dampfendem Becher). Kein Spiegel. |

Objekt-Sprites v19: `q-rakete`, `q-boeller`, `q-boeller-alt`, `q-container`, `q-gabelstapler`, `q-einkaufswagen`, `q-zelt`,
`q-beinpresse`, `q-brustpresse`, `q-rueckenstrecker`, `q-hantelbank`, `q-spind`, `q-tresen`, `q-bolzenschneider`.
Reine Deko (Gabelstapler im Hinterhof) als Objekt mit `n: 0`.

### Böller

Die Belohnung von `moon` ist die Fähigkeit „Böller“ (`EVENT_ABILITIES.boeller`), die danach jeder Rüther als dritte Fähigkeit
wählen kann. In der Mission selbst muss nichts dafür stehen, die Oberfläche vergibt sie. Wer sie schon hat, kann sie in jeder
Mission benutzen: Der Knall lockt alle Wachen in 10 (Stufe 2: 13) Kacheln an den Knallpunkt, auch `blocker` und Wachen, die
gerade jemanden jagen. Karten deshalb nicht so bauen, dass ein einziger Böller alles löst (Ziele weit auseinander).

### Hinweise je Mission

| id | Bausteine |
|---|---|
| `moon` | Thema `parkplatz`, `dark: true`. Ziel `bring` `rakete`. Karte **Parkplatz bei Nacht**: Zelt, Schlange aus `kunde` und `micha` (Posten, `lines.micha.talk`: steht seit fünf Uhr an), Autos als Deckung, `ordnungsamt` auf Streife, `hildegard` mit `confiscate: true, always: true` und `lines` („Denkt an eure Finger!“), `ramona` am Stand mit Objekt Restposten (`gives: 'blindgaenger'`). Karte **Hinterhof**: Container mit `L`-Tür, `key: 'bolzenschneider'`, Gabelstapler als Deko, Rakete im Container. Varianten z. B. mehr Streife, Schlange quer über den Platz, Bolzenschneider in einer Suchgruppe. |
| `kieser-neujahr` | Thema `kieser`. Ziel `do` mit drei Geräten (`goal`, `ms` 6000–8000). `bernd` auf Runde (Beratungsgespräch, Kaffeepausen), `hildegard` als `blocker` an der Beinpresse (`lines`: Tratsch), `micha` als `blocker` auf einem Gerät am Handy, `christian` am Empfang (`talks`, erklärt Bitcoin). Weglocken mit Fähigkeiten oder ein Objekt mit `clears` (Durchsage am Tresen). Karte **Gerätefläche** und **Umkleide mit Empfang** (Spinde als `T`-Reihen, ein Gerät liegt hinter der Umkleide). |

### Kleines Beispiel (Ausschnitt `moon`, 20×10)

```js
{
  id: 'moon', name: 'To the Moon', place: 'Böllerverkauf am Baumarkt', theme: 'parkplatz', timeMs: 300_000, nofight: true, dark: true, key: 'bolzenschneider',
  objective: { type: 'bring', thing: 'rakete', label: 'Die größte Rakete holen', art: 'q-rakete' },
  intro: '…', hint: '…', texts: { success: '…', fail: '…', time: '…' },
  lines: {
    hildegard: { talk: ['Denkt an eure Finger!', 'Früher gab es zu Silvester Bleigießen. Das hat auch gereicht.'], take: ['Böller? Die sammel ich ein. Denkt an eure Finger!'], help: ['Zeig mal deine Taschen. Denkt an eure Finger!'] },
    ramona: { talk: ['Böller von 2019, drei zum Preis von fünf!', 'Abgelaufen? Die sind gereift.'] },
    micha: { talk: ['Ich steh hier seit fünf Uhr. Hinten anstellen.'] },
  },
  legend: {
    r: { art: 'q-boeller-alt', name: 'Ramonas Restposten', gives: 'blindgaenger', ms: 800, quiet: true },
    b: { art: 'q-bolzenschneider', name: 'Werkzeugkiste', gives: 'bolzenschneider', n: 1, ms: 2000 },
    m: { art: 'q-rakete', name: 'Die größte Rakete', gives: 'rakete', n: 1, ms: 3000 },
    g: { art: 'q-gabelstapler', name: 'Gabelstapler', n: 0 },
  },
  things: {
    blindgaenger: { art: 'q-boeller-alt', label: 'Böller von 2019', throw: { range: 5, r: 4, ms: 4000 } },
    bolzenschneider: { art: 'q-bolzenschneider', label: 'Bolzenschneider' },
    rakete: { art: 'q-rakete', label: 'Rakete', slow: 0.6 },
  },
  layouts: [{
    id: 'hof', name: 'Hinterhof', gate: [3, 1],
    map: [
      '####################',
      '#PP....T.....#####.#',
      '#PP..~~......#...#.#',
      '#............L..m#.#',
      '#..r....~....#####.#',
      '#.......~~.........#',
      '#..TTTT......g...b.#',
      '#.........~~.......#',
      '#....T.............#',
      '####################',
    ],
    variants: [{ id: 'nacht', name: 'Kurz vor Ladenschluss', desc: '…', enemies: [
      { type: 'ordnungsamt', at: [10, 7], dir: 0, patrol: [[10, 7, 1500], [17, 7, 1500], [17, 5, 1500], [5, 5, 1500]] },
      { type: 'ramona', at: [3, 3], dir: 0, look: [0, 90] },
      { type: 'kunde', at: [4, 7], dir: 270, look: [270, 0] },
    ] }],
  }],
}
```
