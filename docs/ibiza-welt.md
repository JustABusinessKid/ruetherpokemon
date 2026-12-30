# Ibiza-Welt („Playa Rüther“): Arbeitsanweisung für die Pakete

Aus der Kulisse wird eine lebendige Welt. Der Rahmen steht (dieser Text beschreibt ihn vollständig), acht Agenten bauen gleichzeitig
die Inhalte, jeder in einem eigenen Git-Worktree und nur in den Dateien seines Pakets. Danach folgen die elf Missionen (Paket
`missionen`). Wer nur diese Datei liest, kann sein Paket bauen. Lauffähiges Beispiel für jeden Baustein:
`test/ibiza-welt/probe/paket.js` (das Probe-Paket), durchgespielt in `test/ibiza-welt/probe.test.mjs`.

Inhalt: Regeln · Was Tiefe hier heißt · Die 33 Punkte · Aufbau · Entscheidungen · Ortsverzeichnis · Bausteine (Bedingung, Wirkung,
1 bis 22) · Feste Kennungen · Wem welche Datei gehört · Prüfpflichten · Starten und Stellen · Zusammenführung · Offen.

## Regeln

- Es gelten die Regeln des Projekts aus `docs/jahr-2027.md` („Regeln des Projekts“, „Technik“): privates Gag-Spiel über echte Personen,
  Repo öffentlich. Echte Pixel-Gesichter (`sprites/*.png`) nur für die fünf Rüthers, Moshe und Maita; alle anderen Figuren werden
  gezeichnet (Jörg, Stefan, Engländer, Personal, Tiere). Kleidung ist ein Overlay um das echte Gesicht, nie ein Ersatz. Keine Fotos ins
  Repo. Witze über Eigenheiten, nichts Ehrenrühriges über echte Personen oder echte Betriebe. Stefan redet nie über Viktors Geruch
  (ein Test prüft Figuren mit „stefan“ in der Kennung). Moshe-Witze gehen aufs Genre. Krämers: Status, Apotheke, Angeben mit dem
  Resort; Jana und Finn sind Statisten.
- **Keine Markennamen.** Das Resort hat im Spiel keine Marke und keine Logos; Texte nennen keine Hotelkette, kein Getränk, keinen
  Laden, keinen Sender und keine Fluglinie beim Namen (also „Dosenbier“, „Limo“, „der Sportsender“). Die Prüfung des Rahmens schlägt
  bei bekannten Marken an. Erlaubt sind die Namen der Orte aus dem Ortsverzeichnis (La Sal, Xtra Time, Zentropia …) und die Insider
  des Spiels (PS3, M&Ms von 2019, Kieser, Bitcoin, „plus 70 Prozent“).
- Nichts verlangt, an einen echten Ort zu gehen oder nach 21 Uhr zu spielen. Uhrzeiten der Welt sind Urlaubszeit (unten), man darf
  alles verpassen: Es kommt am nächsten Urlaubstag wieder.
- Wenige Minispiele: Nebenbei-Aktivitäten nutzen die vier Formen des Rahmens und Gespräche mit Würfel, kein eigenes Minispiel.
- Im normalen Spiel ist die Welt nur vom 1.8. bis 3.9.2027 offen (Charter-Haunebu, `docs/jahr/m08-ibiza.md`), sonst nur über den Debug-Einstieg
  („Ibiza erkunden“).
- Texte: Deutsch mit echten Umlauten, kurze Sätze, keine Emojis, Optik „Pixel-Kneipe“ (`css/theme.css`).
- Reines JavaScript als ES-Module, kein Build, Node 20 muss alles laden können (die GitHub Action lädt `js/ibiza/index.js`). Kein DOM
  und kein `window` auf oberster Ebene. Zeit nie über `new Date()`, sondern über die Lage `k.l` (unten).
- Git: nie pushen, Branch nicht wechseln, am Ende ein Commit (deutsch, letzte Zeile `Co-Authored-By: …`). `sw.js` committen die
  Paket-Agenten nicht (es entsteht beim Zusammenführen neu).

## Was Tiefe hier heißt

Sebi: „Aber denk dran, dass es wirklich tief wirken soll, das Konzept, nicht so oberflächlich. … Und als Effekt nicht nur, dass man
langsamer wird, sondern halt wirklich wie so einen richtigen Urlaub soll sich das anfühlen.“ Und: „die Kulisse muss sich lebendig
anfühlen, es muss unglaublich viel zu erkunden geben, es muss einfach Side-Activities geben.“

Daraus die Maßstäbe, an denen jedes Paket gemessen wird:

1. **Nichts ist nur ein Antipp-Spruch.** Ein Ort, eine Figur, ein Ding, das man antippen kann, tut etwas: Es ändert den Zustand, gibt
   oder nimmt etwas, öffnet eine Karte, startet eine Aktivität, füllt eine Sammlung, merkt sich etwas. Ein Punkt der 33 ist nicht
   fertig, wenn es dazu nur einen Text gibt.
2. **Dinge greifen ineinander.** Was ein Paket baut, benutzt, was die anderen bauen (über die festen Kennungen unten): Der Drink von
   `gastro` macht die Ausrede bei der Aufsicht von `entdecken` schlechter (`chance` mit `zustand`), die lange Hose von `zimmer` öffnet
   die Tür von `gastro`, das Handtuch aus der Tasche reserviert die Liege von `liegen` gegen die Engländer von `gaeste`.
3. **Folgen über den Moment hinaus.** Jede Handlung hinterlässt etwas: Gedächtnis der Figur (`merke`), Ruf im Kreis (`ruf`), Zähler,
   Merker, Tagebuch, Sammlung, der nächste Morgen (`nacht`). Wer Hildegards Handtuch einsteckt, hört es mittags von ihr. Wer dreimal
   erwischt wurde, wird an der Rezeption anders begrüßt.
4. **Die Welt reagiert, auch ungefragt.** Figuren sprechen die Gruppe von sich aus an (`nah`), auf Kleidung, Zustand, Begleiter und
   das, was man in der Hand hat; sie reden miteinander (`plausch`), weichen aus, kommen her, laufen weg, stellen einen (`wachen`).
   Ereignisse werfen Tagesabläufe um, man sieht und hört es (Effekte, Bildschirme, Geräuschkulisse).
5. **Jede Figur hat einen ganzen Tag**, für jeden Wochentag und jedes Wetter, mit eigenem Spruch je Ort und Phase. Leute ziehen
   sichtbar von Ort zu Ort, stehen an, nehmen einander Plätze weg, lassen Handtücher liegen.
6. **Urlaubsgefühl statt Zahl.** Zustände ändern Bild, Ton, Tempo, Wartezeit, Fundglück, Zugang und was Leute sagen. Die Gruppe sieht
   man sitzen, liegen, schwimmen, anstehen, Boot fahren. Der Tag hat einen Rhythmus, und wer abends ins Bett geht, wacht am nächsten
   Morgen mit den Folgen auf.
7. **Viel zu erkunden.** Jeder der 348 Orte kann etwas, auch die abgelegenen (Dach, Wäscherei, Minigolf, Salinen). Lieber an zwanzig
   Orten je eine Kleinigkeit mit Folge als an drei Orten alles.

**Ein Urlaubstag, durchgespielt** (so soll es sich nach den acht Paketen anfühlen; in Klammern die Bausteine):

- 05:45, verkatert (`nacht` aus dem Pegel von gestern, das Bild blass und grell, der Ton dumpf). Vor dem La Sal steht Hildegard schon
  vorn in der Schlange (`schlangen`, Paket `familie`). Die Gruppe stellt sich an (`anstehen` mit `schlange`, `gastro`), drei Engländer
  kommen dazu und stehen dahinter. Vordrängeln geht schief, der Kellner merkt es sich (`ruf.personal`).
- 07:02, Hildegard ist dran und geht hinein, die Schlange rückt auf. Am Buffet holt man an den Stationen Teller (`punkte` mit `jede`,
  der Teller ist in der Hand zu sehen), setzt sich (`dauer` mit `platz: 'sitz'`), der Kaffee nimmt den Kater. Hildegard steckt Brötchen
  ein und will, dass man welche aufs Zimmer bringt (`weg` mit `ziel: '@zimmer'`, `liegen`). Auf dem Flur dreht die Putzkolonne ihre
  Runde (`waechter`).
- 08:10, am Pool liegen auf der ersten Reihe schon Handtücher der Engländer (`legt`, `gaeste`), sie selbst kommen erst mittags. Eins
  wegräumen und die Liege nehmen (`verdraengen`): Der Ruf bei den Engländern sinkt, der Besitzer steht mittags daneben und schimpft
  (`nah`). Maita hat für Krämers vier Liegen belegt (`familie`).
- 11:00, Wassergymnastik (Ereignis von `gaeste`, die Animateurin winkt im Becken, `im: 'wasser'`). Mitmachen gibt einen Stempel
  (`sammlungen`) und macht nass, also kommt man danach nicht ins Restaurant (`zugang` mit `ohne: 'nass'`).
- 13:00, an der Poolbar erklärt Jörg ungefragt, was das Zimmer normalerweise kostet (`nah`, `plausch` mit Maita). Der dritte Cocktail
  der Karte (`sammlung`), die Karte schwankt (`betrunken`). Im Nassau stehen die Preise in Euro, Christian rechnet um (`euro`).
- 15:00, Siesta (`ansagen`). Am Strand ein Tretboot gemietet (`fahrzeuge`), draußen ein Motiv fürs Album, das es nur vom Wasser aus
  gibt (`wenn: { fahrzeug: … }`). Zurück an Land Sonnenbrand, weil der Hut im Zimmer liegt (`schutz`).
- 17:30, hinter der Rezeption steht die Tür „Nur für Personal“ offen. In der Wäscherei liegt das Fundstück, das an der Rezeption
  vermisst wird (`entdecken`), aber die Aufsicht sieht einen (`wachen`): Ausrede mit Würfel, schlechter, weil betrunken.
- 20:00, im Xtra Time läuft Fußball (`ereignisse` mit `darin`, `schirm`, `klang`). Bei jedem Tor fliegt Bier (`effekt`), die Engländer
  springen auf, man wird nass. Wer ihnen vorher ein Dosenbier gegeben hat, bekommt einen Platz am Tisch (`merk`).
- 22:30, aufs Zimmer (`dicht` mit Zimmerkarte; wer sie am Pool verloren hat, muss zur Rezeption, `zimmer`). Auf dem Bett liegt das
  Handtuch-Tier von heute (`sammle` mit `heute`). Schlafen beendet den Tag (`schlafe`), das Tagebuch erzählt ihn nach.

## Die 33 Punkte und ihre Pakete

| Paket | Punkte |
|---|---|
| `familie` | **1** Die Rüthers wohnen da, jeder mit eigenem Tag (Hildegard um Viertel vor sechs vor dem La Sal, Christian ab mittags im Xtra Time, Micha sucht WLAN, Ramona pendelt zwischen den Shops, Viktor meidet alles mit Wasser); Antippen gibt je nach Ort und Uhrzeit einen anderen Spruch. **4** Krämers machen dort Urlaub (Jörg erklärt an der Poolbar, was das Zimmer normalerweise kostet; Maita reserviert Liegen; Zeit haben sie auch hier nicht). **5** Stefan macht im Fitnessraum Kieser-Ersatz und trinkt am Buffet Kaffee mit Butter; Moshe steht in der Lobby und verkauft Ferienwohnrechte. |
| `gaeste` | **2** Die Engländer: morgens Handtücher auf die Liegen, mittags Poolbar, nachmittags rot, abends Sportsbar; mit Dosenbier bestechbar. **3** Personal: Kellner, Animateure, Putzkolonne, Poolboy, Rezeption, Security, mit Runde und Schicht. **26** Animation: Wassergymnastik, Bingo, Bogenschießen, Stempelkarte. |
| `gastro` | **6** La Sal: Essenszeiten mit Schlange, Teller holen, satt sein. **7** Bars (Salinas, Poolbar, Xtra Time): all inclusive bestellen, jeder Drink wirkt, ab dem dritten schwankt die Karte. **8** Xtra Time: Fußball läuft, Engländer grölen, bei einem Tor fliegt Bier. **13** First und Wine: nur mit besserem Bändchen. **14** Nassau und Beachouse: nicht all inclusive, Christian rechnet jeden Preis in Sats um. **19** Cocktailkarte: jede Bar hat eigene (verrückte), alle probieren. **20** Buffet-Pass: jedes Restaurant einmal; in den Bestellrestaurants kann man essen. |
| `zimmer` | **9** Zentropia: Sauna und Becken als Erholung; Viktor kommt nicht rein, bevor er geduscht hat. **10** Shops: Souvenirs und Kleidung, die man wirklich trägt (Strohhut, Sonnenbrille, lange Hose für den Dresscode). **11** Eigenes Zimmer in einem Flügel: Minibar, Safe, Balkon, jeden Tag ein anderes Handtuch-Tier. **12** Rezeption: Beschwerde, Bändchen, Zimmerkarte verloren. **24** Handtuch-Tiere als Sammlung. |
| `entdecken` | **18** Fotoalbum: Motive überall, manche nur bei Regen oder zu bestimmter Uhrzeit. **21** Fundbüro: verlorene Sachen finden, zurückbringen oder behalten. **22** Verbotene Ecken: Personalgänge, Wäscherei, Lieferhof, Dach der Lobby. **23** Tiere der Anlage: Katzen, Geckos, Möwen an festen Plätzen. |
| `strand` | **15** Kinderclub und Theater: Minidisco am Nachmittag, Show am frühen Abend. **16** Kongresszentrum: Moshes Seminar im Saal Es Vedrà, man kann reinplatzen. **17** Strand: Verkäufer, Tretboote, Micha verkauft Raubkopien vom Handtuch aus. |
| `weltlauf` | **29** Tagesrhythmus: Frühstück, Poolzeit, Siesta, Abendessen, Show; die Leute ziehen sichtbar von Ort zu Ort. **30** Themenabende je Wochentag. **31** Zufallsereignisse: Reisebus, Hochzeit am Strand, Junggesellenabschied, Stromausfall, Feueralarm. **32** Nach der Flut: Liegen treiben im Pool, Lobby nass, Putzkolonne schiebt Wasser, Sandsäcke. |
| `liegen` | **25** Liegen reservieren vor den Engländern, zwischen den beiden Spielern als „Liege frei!“. **27** Trinkgeld und Ruf: wer gibt, wird schneller bedient; wer sich danebenbenimmt, wartet. **28** Hildegard hamstert: Brötchen vom Buffet aufs Zimmer schmuggeln. |
| `missionen` (zweite Welle) | **33** Startpunkte auf der Karte: an der Stelle steht jemand oder etwas, Antippen startet die Mission direkt dort. Elf abgenommene Missionen (`project-ruether-go-ibiza.md`, „August-Inhalt abgenommen“). |

Punkte, die mehrere Pakete berühren: Das Paket der Tabelle baut den Punkt; andere hängen sich über die festen Kennungen unten an
(Beispiel Punkt 29: `weltlauf` beschreibt die Phasen in Ansagen, Ereignissen und Sprüchen; dass die Leute ziehen, entsteht aus den
Tagesabläufen aller Figuren-Pakete, die dieselben Phasen nutzen).

Welcher Baustein für welchen Punkt (als Einstieg, nicht als Grenze):

| Punkt | Bausteine |
|---|---|
| 1, 4, 5 | Figuren mit `gesicht`, Tag je Wetter und Wochentag, `rede` mit `bei`/`tut`/`merk`, `nah`, `plausch`, `mit` (Krämers zu zweit), `legt` (Maitas Handtücher), `platz: 'geraet'` + `als.bewegt: 'wippt'` (Stefan) |
| 2, 3, 26 | Gruppen `n` mit `zusammen`, `legt`, `als.rot`, `runde` und Schicht (`weg`), `platz: 'personal'` + `was`, Ereignisse mit `tage`/`um`, `im: 'wasser'`, Gespräch mit `chance`, Sammlung als Stempelkarte |
| 6, 7, 8, 13, 14, 19, 20 | `schlangen`, `anstehen`, Punkte mit `jede` an `buffet`, Dinge in der Hand, Karten (`ai`, `band`, `euro`, `sammlung`, `platz`, `bringt`), `darin` + `effekt`, `schirm`, `klang`, `dicht` |
| 9, 10, 11, 12, 24 | `dauer` mit `haltung`/`im`, `dicht` + `zugang`, Kleidung mit `zeichne`, Punkte mit `ort: '@zimmer'`, `schlafe`, `sammle` mit `heute`, `versetze` (Aufzug) |
| 18, 21, 22, 23 | Punkte mit `wenn` (Wetter, Zeit, Fahrzeug), `effekt: blitzt`, `wechselt`, `wachen` auf `tag:verboten`, Figuren mit `bild` an `katze`/`gecko`/`moewe`, `nah` mit `kommt`/`flieht` |
| 15, 16, 17 | Ereignisse, `als.bewegt: 'tanzt'`, `platz: 'buehne'`, `wachen` mit `figur`, `runde` über `verkauf`, `fahrzeuge`, Figur auf `handtuch` mit Karte |
| 29, 30, 31, 32 | `ansagen`, `on.phase`, `themen`, Ereignisse (`chance`, `mal`, `um`), Zustände mit `sicht` (Stromausfall), `klang`, Punkte mit `passiv` + `wenn: { wetter: 'nachflut' }` |
| 25, 27, 28 | `platz` mit `teilen`, `nutzen`, `verdraengen`, Karten mit `ruf`, `weg` mit `waechter`, `traegt`, `ziel: '@zimmer'` |

## So greifen die Teile ineinander

- `js/ibiza/kern.js` (ohne DOM): Registry der Pakete, Ortsverzeichnis (Stellen, Regeln nach Art und Merkmal), Bedingungen, Wirkungen,
  Urlaubszustand, Tasche, Kleidung, Bändchen, Sammlungen, Tagebuch, Gespräche, Orte, Karten, Nebenbei-Aktivitäten, Missionsbuchung,
  Spielstand `save.ibiza`, Muster für geteilte Plätze.
- `js/ibiza/uhr.js`: Urlaubszeit, Phasen, Wochentage, Themenabende, Ereignisse (mehrmals am Tag, mit Augenblicken), Wetter, die Lage.
- `js/ibiza/figuren.js`: Tagesabläufe, Türnetz, Wege, Plätze, Schlangen, Hingelegtes, Ausweichen, Zeichnen (auch der Ding-Formen).
- `js/ibiza/basis.js`: Grundpaket (Größen, Zustände, Umwelt, Nacht, drei Dinge, das eigene Zimmer, Licht der Räume).
- `js/ibiza/welt.js`: Laufzeit; hängt als Weltebene in der Quest-Ansicht (`js/quest/view.js`, Blöcke `ibiza:welt`): Blätter, Effekte,
  Sprechblasen, Trupps (wer steuert wen), Haltung der Figuren, Fahrzeuge, Wachen, dichte Bereiche, Bildschirme, Geräuschkulisse.
- `js/ibiza/licht.js`: Tag und Nacht (Lichtkarte, leuchtende Punkte, Himmelsstreifen), alles aus der Urlaubsminute gerechnet.
- `js/ibiza/ui.js` + `css/ibiza/kern.css`: Oberfläche (Uhr, Zustände, Tasche, Tagebuch, Sammlungen, Gespräch, Karte, Aktivität, Platz,
  Fahrzeug, Mission, Test).
- `js/ibiza/index.js`: hängt Grundpaket und Pakete ein (`installiere`), meldet das Ortsverzeichnis und die Online-Arten an, trägt
  Missionen in die Quest-Engine ein. `js/app.js` lädt es erst beim Hinfliegen, `tools/online-sync.mjs` immer (Online-Arten).
- `js/ibiza/orte.gen.js`: das Ortsverzeichnis (erzeugt von `tools/ibiza/orte.py`, gehört dem Karten-Agenten; Pakete lesen es nur).
- `js/ibiza/<paket>/index.js`: die Daten eines Pakets. Ein Paket ist ein Objekt (alle Schlüssel außer `id` optional):

```js
export default {
  id: 'gastro',
  figuren: [], orte: {}, punkte: [], karten: {}, dinge: {}, sammlungen: {},      // Bausteine 1, 2, 3, 6, 7
  groessen: {}, zustaende: {}, umwelt: [], nacht: [], sprueche: [],                // Baustein 4
  aktivitaeten: {}, themen: {}, ereignisse: [], ansagen: [], starts: [], quest: {}, // Bausteine 8, 9, 10
  schlangen: {}, fahrzeuge: {}, wachen: [],                                        // Bausteine 15, 16, 17
  erstes: { gib: { … } },                                                         // Wirkung, einmal beim ersten Betreten der Welt
  clean(raw) { … }, online: { kinds: {} },                                         // Baustein 11
  on: { tag(k), ort(k, ort), minute(k), phase(k, { neu, alt }) },                  // Notbehelf für eigene Logik
};
```

**Kennungen.** Jede Kennung, die ein Paket anlegt, beginnt mit `<paket>-` (`gastro-mojito`, `familie-hildegard`); `installPaket` wirft
sonst. Ausnahmen: Orte heißen wie in `orte.gen.js`, Online-Arten beginnen mit `ibiza-`, Kennungen der Quest-Engine (Missionen,
Gegnertypen, Schauplätze) mit `iw-` (nicht `ibiza-`: daran erkennt die Ansicht die Karten der Welt). Große Pakete teilen ihre Daten
auf Dateien im eigenen Ordner auf und setzen sie in `index.js` zusammen.

## Entscheidungen des Rahmens

**Wen man steuert (5).** Das aufgestellte Team (bis zu drei Rüther), jeden für sich oder alle zusammen. Die Gesichter am rechten Rand
wählen: Ein Tipp auf jemanden, der mit anderen zusammensteht, trennt ihn von ihnen; tut sein Trupp gerade etwas (liegen, bestellen, anstehen, laufen),
wechselt man erst nur dorthin, ein zweiter Tipp trennt. „Alle“ holt die Gruppe zusammen. Ein **Trupp** sind die Rüther, die dasselbe tun:
Ziel, Aktivität, Haltung, Bestellung, Blatt, Weg und Ort hat jeder Trupp für sich, die übrigen rechnen im Hintergrund weiter (`mit(T, fn)` in `welt.js`,
ohne Oberfläche; Meldungen beginnen dann mit dem Namen). Uhr, Karte, Stimmung und Erholung, Tasche, Bändchen, Ruf, Gedächtnis und
Sammlungen gibt es einmal, sie hängen am Spieler (`save.ibiza`). Nur zusammen gehen: eine andere Karte, Fahrzeuge, Missionen, Schlafen. Haben die anderen nichts
vor, kommen sie einfach mit, sonst fragt ein Blatt (`alleMit`). Wer im Hintergrund an einer Tür ankommt, wartet dort (Ausrufezeichen am Gesicht).
In einer Schlange steht immer nur ein Trupp. Für Pakete: `k.team` = wer gerade handelt, `k.alle` = das ganze Team; in `on.minute` gelten alle Orte, an
denen jemand steht. Eine Aktivität, deren Ort erst beim Start feststeht, merkt ihn sich im Lauf (`merke: k => …`, im Ende als `k.f.merke`).
Die Rüthers, die in der Anlage wohnen (Paket `familie`), sind eigene Figuren mit Tagesablauf; dass man einen Christian führt und ein Christian im Xtra
Time steht, ist die Logik des Spiels (man fängt Exemplare). Wer mitreist, steht in Bedingungen als `team: 'viktor'`: So reagiert die Welt
auf die Gruppe (Viktor muss duschen, Christian rechnet um), und die eigenen Rüther kommentieren den Zustand (`sprueche`).

**Jeder hat seinen eigenen Körper.** Größen mit `leib: true` (`satt`, `pegel`, `sonne`, `nass`, `kater`, die Magen- und Koffeinwerte), die Kleidung
und Zustände auf Zeit gehören der Person: `s.leib[<rüther>] = { werte, max, an }`. `s.werte.pegel`, `s.heute.max.pegel` und `s.an` meinen immer den,
der gerade gesteuert wird (`s.wer`); für andere `leibVon(s, wer)` lesen oder `als(s, wer, fn)` rechnen. Eine Wirkung trifft alle, die handeln
(`k.team`), oder gezielt `k.fuer`; `jeder(k, (wer, kw) => …)` geht sie einzeln durch. Laune, Erholung und jede Größe ohne `leib` teilt sich die
Gruppe (Mittel aus allen). Zustände auf Zeit: `s.zust[id]` = spätestes Ende, `s.zustVon[id] = { wer: Ende }`, wenn nicht alle ihn haben; ein Zustand,
der die Umgebung oder den Ruf meint (Tipp vom Personal, kalte Lobby), trägt `gruppe: true`. Ein Ding tragen so viele, wie davon in der Tasche sind
(`traeger(s, ding)`). Türregeln prüfen jeden und nennen, wen sie meinen; `einer: true` an der Regel heißt: Einer genügt (Kittel am Personaltrakt).
Alte Spielstände gelten beim Laden für alle (`leib['*']`).

**Urlaubszeit statt echter Uhr (8).** Ein Urlaubstag läuft von 05:30 bis 05:00 und dauert 117,5 echte Minuten: eine Urlaubsstunde = 5
Minuten, eine Urlaubsminute = 5 Sekunden; nur die halbe Stunde bis 05:30 gibt es nicht. Ab 00:30 (Sperrstunde) ist Nacht: Wer nicht schläft, läuft weiter herum. Mit der echten Uhr sähe jemand, der immer mittags
spielt, nie Frühstück, Show oder Themenabend, und nichts darf verlangen, nach 21 Uhr zu spielen. In 20 Minuten erlebt man vier
Urlaubsstunden, der Kater kommt in derselben oder der nächsten Sitzung. 117,5 Minuten teilen den echten Tag nicht glatt (120 täten es, dann wäre
zur selben echten Uhrzeit immer dieselbe Urlaubszeit): Jeden Tag ist sie um sechs Stunden verschoben. Die Welt hat eigene Wochentage (gut zwölf Urlaubstage je
echtem Tag, jeder Themenabend kommt also fast zweimal täglich). Alles hängt nur an der Uhr und der Tagesnummer (Seed): Beide Spieler und
jeder Neustart sehen dieselbe Welt. Das Wetter bleibt an der echten Uhr (`js/quest/ibiza-weather.js`, so zeichnet es die Ansicht):
Ein Schauer mit Ablaufen dauert etwa einen halben Urlaubstag, danach gilt 25 echte Minuten „nach der Flut“.

**Schlafen und die eigene Uhr.** Wer schläft (Wirkung `schlafe`), beendet seinen Urlaubstag sofort: Die eigene Uhr springt auf 05:30
des nächsten Tags, die Nacht wirkt (Kater, Erholung), und die eigene Uhr ist der gemeinsamen danach voraus (`stand.vor`). Dasselbe tun
Warten, der Weg über den Plan und die Anreise. In einer Pause ab zehn echten Minuten bleibt die eigene Uhr stehen, bis die gemeinsame
aufgeholt hat; zurück springt sie nie. Was zwei Spieler teilen (reservierte Liegen), rechnet deshalb in echter Zeit.

**Urlaubsgefühl (4).** Sieben Größen von 0 bis 100 statt einer Zahl: `satt`, `pegel`, `sonne`, `erholung`, `laune`, `nass`, `kater`.
Sie laufen mit der Urlaubszeit (auch während die App zu war, höchstens vier Stunden nachgeholt), beeinflussen sich (voller Magen
bremst den Pegel, leerer treibt ihn; hungrig drückt die Laune; pappsatt erholt) und erzeugen Zustände. Zustände haben Folgen weit
über das Tempo hinaus: das Bild (schwankt, unscharf, Farben satt oder blass, grell beim Kater, rote Gesichter beim Sonnenbrand), der
Ton (dumpf), Tippen daneben (betrunken), Wartezeiten, Fundglück, Zugang (nass kommt nicht ins Restaurant), was Figuren sagen und
erlauben (jede Bedingung kann `zustand`, `wert`, `ruf`, `traegt` fragen), Sprüche der eigenen Rüther, das Tagebuch und den nächsten
Morgen (Kater aus dem höchsten Pegel des Tages; Sonnenbrand hält an). Pakete hängen eigene Größen, Zustände, Umwelt- und
Nachtregeln als Daten ein.

**Was jeder für sich sieht.** Wo Figuren sind, ergibt sich aus Plan, Uhr und Wetter (für beide gleich). Örtlich, also nur beim
einzelnen Spieler: Eine Figur bleibt stehen, solange man mit ihr spricht; sie kommt her, flieht oder stellt einen; die Gruppe steht
in einer Schlange; man hat einer Figur den Platz oder das Handtuch genommen. Danach geht die Figur von dort zurück in ihren Plan.

## Körper, Haut, Schlaf, Kleidung und Außenanlage

Je Teil: was es ist, die Schnittstellen und die Regeln, an die sich neue Inhalte halten.

**Haut und Schatten (`js/ibiza/strand/haut.js`).** `schattenVon(L, x, y)` liefert 'dach', 'schirm' oder '' für ein Feld der Außenkarte.
Grundlage ist die Maske `strand/schatten.gen.js` (224×224 Bit, aus art/ibiza/top-3-*.webp, ohne Schirme) plus `schirmOffen`; nach jedem
Karten-Backen `python tools/ibiza/schatten.py` laufen lassen. Bedingung `schatten: true|false` in `gilt` prüft die Person
(`k.schatten(wer)`): Es zählt nur, wo jeder liegt; an Aktivitäten gibt es kein Feld `schatten`. Ob ein Schirm über einer Stelle steht,
sagt allein `schirmUeber` aus bild/schirme.js (auch Poolboy- und gedrehte Schirme). Schatten hält auch den Regen ab.
Die Umweltregel der Sonne in basis.js verlangt `schatten: false`. `sonnig(l)`: schönes Wetter, 10 bis 18 Uhr. Größe `strand-braun` (leib,
`bleibt: true` = kein Rücksetzen beim Tageswechsel); ab 15 `strand-getoent`, ab 45 `strand-gebraeunt` (ersetzt `gebraeunt`). Weitere
Zustände: `strand-rosa` (Sonne 45 bis 75), `strand-schuppig`, `strand-abdruck`, `strand-fleck`. Creme ist NUR `strand-eingecremt`;
`liegen-`, `gaeste-` und `zimmer-eingecremt` gibt es nicht mehr, alte Stände übersetzt das Paketfeld `frueher: { alt: neu }` in `cleanStand`
(die längere Laufzeit gewinnt). Selbst eincremen immer über die Wirkung `cremen` (eine Liste, keine Funktion: So sieht die Tasche, dass sie
einen Körper trifft) mit Text `cremeText(k)`, After-Sun über die Wirkung `lindere`, Handtuchstreifen über `tuchAbdruck(k)`; Fremde setzen
nur den Zustand. Creme geht ab, sobald `nass` steigend 75 erreicht. Spielstand: `pakete.strand.haut[wer] = { w Woche, s letzte Sonne, n
letzte Nässe, c Creme war drauf, b Tag des Brands, wo vergessene Stelle, ab: { augen, kopf, band, tuch, fleck } }`. Zeichnen: `maleHaut(g,
s, u)` ist eine Zeile in `anFigur`, `hautFarbe(s, wer)` färbt die Beine. Der Erklärsatz eines Zustands darf als `erklaert` am Zustand selbst
stehen, `hatText` kennt beides.

**Schlaf (js/ibiza/zimmer/schlaf.js).** Müdigkeit ist die Leib-Größe `zimmer-muede` (4 je Stunde). Ihr Morgenwert kommt aus
`s.pakete.zimmer.nacht = { tag, art, von, ruhe, muede }`, die Erholung in basis.js aus `nacht.ruhe`; ohne Eintrag gelten 40 und 0 wie
früher. Der Eintrag wird gelöscht, nie auf null gesetzt, sonst ändert ihn das Speichern. Wer die Gruppe woanders schlafen lässt, ruft
`uebernachte(k, art, { ort, platz }, vorher)` mit art `strand | liege | halle`; Bett und eigene Wege buchen mit `bucheNacht(k, art)` im
`vorher` des Auftrags `schlafe`. `schlafe: { um, vorher, liegt: { haltung, ort, platz } }`: `liegt` hält die Pose, bis der Morgentext
gelesen ist. Werte, Texte und Folgen je Ort stehen in der Tabelle `NACHT`. Durchgemacht gilt nur, wenn die Welt ohne Lücke mindestens zwei
Stunden bis 05:00 lief (örtliche WeakMap, nicht im Spielstand). **Haken `on.ruhe(k, lauf)`**: Der Kern ruft ihn, wenn eine Aktivität der
Form `dauer` abläuft, und beim Abbruch, falls `lauf.nick` gesetzt ist. Setzt ein Paket `lauf.rest` hoch, läuft die Aktivität weiter.
`lauf.nick = { wer, ab, min }` heißt: Diese Rüther schlafen; `aktKnopf('ab')` weckt, `aktKnopf('streich')` öffnet die Streiche. Einnicken
kann man nur bei Aktivitäten im Liegen oder Sitzen mit `wirkt.erholung > 0`. Wer dort mit Absicht schläft, gehört in die Menge `TIEF` (kein
Einnicken, erholt stärker). Zustände: `zimmer-muede`, `zimmer-schlafmangel`, `zimmer-eingenickt`, `zimmer-vorallen`, `zimmer-zahnpasta`,
`zimmer-zugedeckt`. Schatten fragt `schattenVon` aus strand/haut.js. `maleSchlaf` zeichnet nur schmale Rechtecke; wo Augen und Mund im Foto
liegen, steht je Rüther in `AUGEN`. Bei einem neuen Foto muss die Zeile angepasst werden. Viktors Foto zeigt den Rücken, er bekommt ein
kleines z.

**Für wen? (js/ibiza/kleider.js, ohne DOM).** `nutze(k, id, wer | null | 'alle')` ist der einzige Handgriff für Dinge aus der Tasche und
gibt den Satz für die Meldung zurück. `welt.benutze(id, wer)` ruft ihn auf, ohne `wer` gilt der Gesteuerte. Ob ein Ding „Für wen?“ zeigt,
folgt aus den Daten (`amLeib`): `platz`, eine Größe mit `leib: true` oder ein Zustand ohne `gruppe: true` in `benutzen.wirkung`. Wirkungen
als Funktion gelten weiter für die Gruppe. Essen und Trinken brauchen bei „Alle“ je ein Stück, sonst wird geteilt; Sonne, Nässe und reine
Zustände (Creme, Handtuch) reichen mit einem Stück für alle. Modelle für die Oberfläche: `anWem(k, id, offen)` und `befinden(k, wer)`;
`zustandBlatt` in zustand.js ist entfallen. `drang(s, wer, draussen)` liefert den dringendsten eigenen Zustand (Rang ab 13) und steht in
`hud().leute[].not`; `notBild(id)` zeichnet ihn, ein Eintrag in `BILD` gibt ihm ein eigenes Zeichen, sonst erscheint das Ausrufezeichen.
Neue Körperzustände, gegen die ein Ding hilft, gehören in `GEGEN`.

**nah-Einträge** gelten für jeden Anwesenden (`gemeint(wenn, k)`). Betrifft es nicht alle, laufen Text und Wirkung für den Betroffenen, und
die Familie ruft ihn beim Namen. **Wachen** prüfen `wenn` weiter nur für den Gesteuerten; wer „irgendeiner trägt es“ meint, schreibt eine
Funktion (siehe `wer()` in zimmer/kleider.js).

**Türwege (wege.js auswege)** wirken nur auf `z.wen` und nennen die Namen, wenn es nicht alle sind. **Umziehen für einen:** `nurEiner(wahl,
davor)` in zimmer/gemein.js gibt `[Option, …Knoten]` zurück; Element 0 kommt in die Auswahl, der Rest hinter den ersten Knoten.

**Folgen der Kleidung (zimmer/kleider.js)** hängen an den Tags `kittel` und `sonnenschutz` sowie an den beiden Bademänteln. Neue Kleidung
mit passendem Tag macht ohne weiteren Code mit. Merker: `heute.n['zimmer-kittel-gerufen']` (höchstens 2), `heute.n['zimmer-hutlos-<wer>']`,
`einmal['zimmer-abendrot']`, Flag `zimmer-hut-morgen` (gilt nur für den Folgetag).

**Kleidung, die etwas erlebt (js/ibiza/zimmer/stoff.js).** Zustand je Exemplar in `s.pakete.zimmer.stoff[<Ding> | <Ding>~2 …] = { w: Träger,
n: Nässe, s: Sand, f: Fleck, ft, fest, d: 'tuch'|'serviette', m: müffelt, b: gebügelt, o: 'leine'|'waescherei'|'paket'|'gast', t }`.
Kein Eintrag heißt sauber und trocken. Es gilt nur für die Plätze oben, beine und fuss und nur für Dinge ohne `stapel` oder mit `stapel: 1`.
Was ein `o` hat, liegt nicht in der Tasche; Läden zählen es über `istWeg(s, id)` mit. Schlüssel immer über `teil(key)` in ein Ding
übersetzen, nie direkt mit `REG.dinge.get(key)`. Welches Exemplar jemand trägt, bestimmt `vonWem`: das eigene (`w`), sonst ein sauberes,
zuletzt ein liegengebliebenes. Exporte: `wort(s, key)`, `wortZu(s, id)` (Tasche), `angezogen(s, wer)` (Befinden), `pflegeZeile(s)`, `PFLEGE`
(Blatt „Kleidung“, als `rede` an jeden Punkt hängbar), `sauberFrei(s, id)`, `hatFleck(s, id)`, `aufLeine`, `farbeVon`,
`fleckAuswege(k, rein)` (von wege.js benutzt), `maleStoff(g, s, wer, t)` (eine Zeile in anFigur). Kern: `serviere` meldet jetzt
`on.serviert(k, { K, p })` an die Pakete. Die Farbe des Flecks folgt aus Name oder Bild des Postens (Tabelle `FLECK`, der erste Treffer
gilt). Eine Tür mit Kleiderordnung braucht nur die Zugangsregel `{ wenn: { ohne: 'zimmer-fleck' }, sonst, wer }`, die Auswege kommen von
selbst. Zustände, die nur den Träger angehen, brauchen `traegt` in ihren Daten (hier `{ traegt: { platz: […] } }`), sonst führt kleider.js
sie im Befinden unter „Wir alle“.

**Festquatschen und Wachen je Trupp** (entdecken/aufhalten.js, entdecken/rezeption.js, bild/blick.js). Eine Option mit `tun: { aktivitaet,
haelt: '<rüther>' }` lässt diesen Rüther die Figur aufhalten (welt.js haltAuf): Er wird ein eigener Trupp, die Figur steht (`akt.fig`,
`fig.lokal.zu`), und `zeilen` an der Aktivität laufen abwechselnd als Blasen (Rüther, Figur). Aktivitäten mit `zeilen` laufen ohne
Zeitraffer (`sek` = `min` * 5), der Balken am Gesicht läuft ab statt voll; `aufgeflogen` ist die Wirkung, wenn währenddessen jemand erwischt
wird. Ein neuer Rüther braucht nur einen Eintrag in `ART`. Gedächtnis je Figur in s.merk: `auf-<rüther>`, `auf-sauer`, `auf-flog` = Tag.
**Blick:** `F.imBlick(fig, p, x, y)`: Wer redet, sieht nur den Redner und was gleich neben ihm ist; wer geht, sieht nach vorn; alle anderen
sehen rundum. `F.nahe(…, mitSicht, wacht)` und `k.nahe(tags, r, true)` zählen nur, wer die Stelle im Blick hat; wer „merkt das jemand?“
fragt, gibt `true` mit. **Wachen** prüfen jeden Trupp (welt.js wachSchritt, `wach` je Trupp). `abfuehren: true` an der Wache: Ein nicht
gesteuerter Trupp kommt an die Rezeption (geprüft wird jedes Mitglied einzeln, auch wer liegt oder schläft), `folge.abgefuehrt` ist die Wirkung dazu; ohne das Feld wartet das Gespräch an seinem Gesicht.
Wartet dort schon etwas (Blatt, Tür), prüfen ihn nur noch Wachen mit `abfuehren`. `nebenbei`-Wachen sprechen nur den Gesteuerten an.
**Rezeption:** `pakete.entdecken.fort = { <rüther>: { tag, bis, wo } }`; welt.js fortNeu macht daraus einen Trupp mit `fort: true`, der
nicht steuerbar ist, nur in der Lobby zu sehen ist und in `andere()` fehlt (keine Tür und keine Reise fragt nach ihm). „Alle“ holt ihn
nicht, eine Mission und das Ende der Frist schon.

**Rufen, Redner, Ladenschluss.** `redner.js`: Ein Würfel mit `chance: { kunst: 'handeln'|'bluff'|'mitleid'|'ausdauer'|'technik', basis, … }`
wird von dem aus `k.team` geworfen, der die beste Aussicht hat (Aufschlag aus `KUNST`, dazu sein eigener Körper über `als`). Das Blatt
schreibt vorher `klein` (wer redet, wie es steht) und hängt nachher den Grund an die Antwort; eigene Texte wiederholen das nicht. `basis`
meint einen durchschnittlichen Redner, also keinen eigenen Aufschlag für eine Person einrechnen. Die Figur merkt sich `redner`, `rednerGut`,
`rednerUm` in `s.merk`. Eine Option mit `wenn: { team: 'x' }` (oder einer Funktion über `k.team`) erscheint von selbst blass, wenn x in
`k.alle`, aber in einem anderen Trupp ist; höchstens eine je Blatt. `ohneRuf: true` an der Option schaltet das ab. `k.wo(wer)` = `{ m, text,
kommt }`, gibt es nur bei getrennten Trupps, `null` für den, der an der Rezeption sitzt. `welt.js rufe(wer)` holt ihn, `K.frisch(knoten, k)`
zeichnet das Blatt ohne Folgen neu.
`weltlauf/schluss.js`: Neues Haus mit eigener Karte und Öffnungszeit = ein Eintrag in `HAUS` (`wer`, `an` [15, 5 Minuten vorher, je bis 60
Zeichen], `raus`, `hilf`, `isst`), ein Tresen ohne Hinauswurf = `TRESEN_ZU`; der Test bricht, wenn ein schließendes Haus fehlt. Zustand in
`pakete.weltlauf.zu`. `k.gerade()` = was jeder Trupp tut, `k.stehen()` = wo alle stehen. `haelt()` entscheidet, was zu Ende laufen darf
(Vorstellung über `akt.bis`, Aktivität mit „essen“ in der Kennung bis 40 Minuten, `dauer` mit höchstens 10 Minuten Rest). `versetze: {
sauber: true }` beendet Aktivitäten ohne Abbruchstrafe. Meldungen, die mit einem Kartenwechsel kommen, stehen drüben und vor allen anderen.
Aktivitäten in Häusern testet man zu einer Zeit, zu der offen ist.

**Eigenleben (`js/ibiza/eigenleben.js`).** Ein Trupp, den man nicht steuert, geht nach 60 s Weltuhr (`RUHE`) seinen Gewohnheiten nach;
`welt.js` ruft `leben.takt(T, echt)` in `mit(T, …)`, gerechnet wird alle 400 ms, Wege nur beim Losgehen (höchstens drei Suchen je
Gewohnheit, neuer Versuch nach 20 s). Daten: `GEWOHNHEITEN[<rüther>]` und `FUER_ALLE`, je `G(id, 'zum …', 'ort:art ort:art', { wenn, hin,
da, heim, je, mal, tag, wirkt, fakt, buch, ding, wen, vor, trocken, zu, akt, ziele, at })`: `wenn` ist eine normale Bedingung und wird am
eigenen Körper geprüft, `je`/`mal` sind Urlaubsminuten je Portion und Zahl der Portionen, `wirkt` eine Wirkung je Portion oder `(k, E) → {
wirkung, fakt, heim }`, `vor` geht allem vor (Hunger, Sonne, Müdigkeit, Regen, Schlange), `trocken` hält sechs Felder Abstand zum Wasser und
nimmt bei Sonne lieber Schatten (`schattenVon`), `zu` holt eine Figur mit diesem Merkmal dazu, `akt` startet eine vorhandene Aktivität. Die
Reihenfolge wechselt je Tag über `rnd(tag, …)`. Regeln: gleiche Karte, 70 Felder Umkreis, keine Tür, kein Ort und kein Weg über `verboten`;
Ausgaben höchstens 150 Sats, solche Gewohnheiten nur mit `tag: 1, mal: 1` (Test prüft das); Sprechblasen höchstens 60 Zeichen. Zustand am
Trupp: `T.leben` (läuft gerade), `T.erlebt` (bis zu drei Ergebnisse fürs Abholen), `T.bleib` („Bleib hier“, `welt.bleibHier()`), nicht im
Spielstand. Im Spielstand: Zähler `leben-<wer>-<id>` in `heute.n`, Bekanntschaft in `merk[<figur>]['leben-<wer>']`, Gruß einmal am Tag in
`einmal['leben-gruss-…']`. `leben.heim(T)` läuft beim Übernehmen, bei „Alle“ und beim Mitnehmen durch Türen; `tutWas` meldet für Eigenleben
nichts, es blockiert also keine Tür. Zeichen am Gesicht: `leben.zeichen(T)` → `l.tut` im HUD (unten links), an der Figur `leben.anFigur(g,
u, T)`. Trupps mit `fort` (Rezeption) sind ausgenommen.

**Fenster und Fassaden** (`js/ibiza/bild/fassaden.js`, `fenster.gen.js` aus `tools/ibiza/fenster.py`, `js/ibiza/entdecken/fassaden.js`).
Rund tausend Fenster liegen einzeln vor. Wer wann Licht hat, fernsieht oder Wäsche am Geländer hängen hat, folgt aus Tag, Uhr, Wetter und
`rnd`, ist also für beide Spieler gleich. Nur im eigenen Spielstand stehen: Licht im eigenen Zimmer (`entdecken-licht`), geweckte Nachbarn
(`entdecken-wach-<haus>`, `entdecken-wach-um`), geklautes Handtuch (`entdecken-geklaut`), Ruhe in 2107 (`entdecken-2107`).
Schnittstellen: `licht(f, L, s, da)`, `stand(haus, L, s)` (was man von unten zählt), `kommt(e, tag)` (steht der Engländer an diesem Tag früh
auf?), `geht(e)` (wann er aufbricht), `imBett`, `tuchAmGelaender`, `bettruhe(L, s)`, `bleibt(fig, L)`.
Regeln: 24 Fenster in Flügel 2000 und 14 auf White Island gehören den Engländern; die roten Handtücher am Abend sind die, die morgen früh am
Pool liegen, solange es trocken bleibt und niemand eingreift. Wer liegen bleibt, geht gar nicht erst los: Eine Figur mit `bleibt: (fig, L)
=> bool` überspringt ihre Planeinträge mit `legt`. Wer Engländer am Auslegen hindern will, setzt vor ihrem Aufbruch `s.einmal[abVon(e)] =
L.tag`.
Lärm nach 23 Uhr weckt Fenster; ab acht Zimmern steht in `entdecken-laut-wer`, wer es war, und der Nachtwächter (`weltlauf-ruhestoerung`)
sucht nur diesen Trupp oder einen, in dem jemand betrunken ist. Am Morgen wartet die Rezeption (`entdecken-gemeldet`): entschuldigen, die
Engländer beschuldigen oder Obstkorb für 400 Sats; wer nichts tut, zahlt in der nächsten Nacht 250 Sats.
Alles, was eine Bildschicht in `kronen` zeichnet, endet am Horizont des Himmelsstreifens (`Licht.kante` in `licht.js`, Clip in `welt.js`);
eine Schicht muss sich darum nicht selbst kümmern.

**Sonnenschirme** (`js/ibiza/bild/schirme.js`, Daten `schirme.gen.js` aus `tools/ibiza/schirme.py`; Spiel `js/ibiza/liegen/schirm.js`). Die
662 Schirme der Außenkarte sind nicht gebacken, die Ansicht zeichnet sie: Schatten unter den Figuren, Dächer darüber und unter den Kronen
(`male(g, view, scale, t, 'schatten' | 'dach', lage)`; ohne Weltuhr ist Mittag). Auf geht es morgens als Welle ab 07:15, zu ab 18:15, auf
Terrassen und an Bars ab 21:30, dazu bei Regen, Flut und Windstufe 3; im Regen bleibt auf, wo jemand darunter ist. Abfragen: `schirmBei(x,
y)`, `offen(L, q)`, `schirmOffen(L, x, y)`, `unterSchirm(x, y)`; im Paket `liegen` `schatten(k, '<ort>:<platz>:<nr>')`, und `liegeInfo(key,
k)` mit `k` fragt nach dem offenen Schirm, ohne nach dem vorhandenen. Eigenes steht in `s.pakete.liegen.sr` (`auf | zu | dreh | neu`,
Schlüssel `s<Nr>`; mit dem Schlüssel der Liege ist es der vom Poolboy, er steht, solange der Eintrag gilt) und `sn` (der Nachbar: genommen
oder gegeben, Stufe, eigene Liege, seit wann). Regeln: Nach jeder Änderung an `sr` `uebernimm` rufen. Von weitem wird in Stücken zu 256
Punkten gezeichnet; ein fehlendes Stück entsteht im selben Bild, nie später, sonst flackert es beim Zoomen. Die kleinen Bildchen entstehen
nach der Ankunft auf Vorrat, höchstens eins je Bild. Bei Sturm bindet der Poolboy auch die eigenen zu; danach gilt wieder die Uhr, der vom
Poolboy gebrachte steht zugeklappt da. **Blatt und Tipp** (`ui.js`): Ein Klick im Blatt zählt nur, wenn der Finger auch in der Oberfläche aufgesetzt hat, sonst löste
der Tipp auf die Karte gleich den ersten Knopf aus. Eine Option, die genau „Zumachen“ heißt, gilt als Verabschiedung und rutscht nach unten.

**Straße und Sprinkler.** `bild/strasse.js` fährt einen festen Fahrplan je Tag (rnd aus der Tagesnummer, für alle gleich). Schnittstelle:
`naht(L, art, m)` = hält oder fährt in m Minuten vor, `haelt(L, art)`, `endet(L, f)` = Restminuten im Stand, `naechste(L, art)` (bei Flut
null), `parkend(L)`, `morgens(tag)`. Steht jemand in der Spur oder kommt die Flut, hängt die Fahrt hinterher; diese Verspätung ist je Gerät
örtlich. Darum gehört kein Punkt, an dem die Gruppe wartet, auf die Fahrspur (Test in `strasse-sprinkler.test.mjs`). Spielregeln:
`weltlauf/strasse.js` (Taxi, Hinterherlaufen, Abladen nur bei mindestens 15 Minuten Reststand, Mietwagen zählen). `bild/garten.js` hat 16
Köpfe (`KOEPFE`); sie laufen 05:30 bis 07:00 bei klarem Himmel, auch die Punkte in `weltlauf/rhythmus.js` nehmen ihre Stellen von dort. Zehn
Köpfe sind bedienbar (`entdecken/sprinkler.js`). Nass wird nur, wer im Strahl steht. **Regel für Bildschichten:** Nach `K.wirke(…, k)` immer
`c.fertig(k)` aufrufen, sonst gehen Effekte, Töne und Meldungen verloren. Was von der Uhr abhängt, aus `L.min` rechnen, nicht aus `dt`
(gekappt), und Abfragen mit einer leicht älteren Lage nicht als Zeitsprung werten.

**Sportplätze** (`gaeste/sport.js` rechnet, `bild/sport.js` malt). Jede Partie folgt nur aus Tag und Zufallssaat (`partien(tag)`,
`simVon(P)`), Stand, Ball und Laufwege nur aus der Uhr. Tennisliga und Playa-Cup laufen vormittags, spätnachmittags und unter Flutlicht,
sonntags ist Finale. Eigene Partien (Duell, Einspringen) stehen in `eigen`: nur auf diesem Gerät, nur eine zugleich.
Schnittstellen: `blick(karte, wer)` einer Bildschicht führt die Kamera, aber nur für den Rüther, der spielt; mit `zoom` neben `x`, `y` wählt sie auch den Ausschnitt (weich; endet `zoom` oder bricht die Schicht ab, kommt der eigene Ausschnitt von selbst zurück). `tuer(ziel, karte)` einer Bildschicht
hält die Türen zu, solange sie ein Spiel führt (gibt den Satz zurück, der dann erscheint; Rennen im Servicegang). `geht()` einer Bildschicht wird
in `betritt` bei jedem Kartenwechsel und Missionsstart gerufen; wer Figuren über `fig.lokal` führt, muss sie dort hergeben. Aktivitäten der
Form `dauer` kennen `solange` (Bedingung, die laufend gilt; sonst `abbruch` und Ende), `umzug` (Meldung dazu) und `einer: true` (nur der
Handelnde nimmt die Haltung ein). `einer(wirkung)` aus `gaeste/bau.js` trifft nur den, der handelt. `gaeste-satz-<rüther>` zählt Sätze je
Person (Muskelkater ab zwei am Tag), `gaeste-sport-satz` die Übung der Gruppe. Das Flag `zimmer-muskelkater` darf `<tag>:<rüther>,…` sein.
Regeln: Regen und Feueralarm brechen die eigene Partie ohne Folgen ab, Weglaufen merkt sich der Gegner (`letzt: -2`). Liga- und
Cup-Ergebnisse zählen auch bei Regen, laut Aushang wird an der Bar mit Bierdeckeln zu Ende gespielt. In der Liga gibt es keinen Gleichstand,
der letzte Ballwechsel entscheidet. Barry nimmt von 60 Minuten vor bis 12 Minuten nach Beginn an und zahlt bei Regen und Unentschieden
zurück. Zahlen in Bedingungen heißen mindestens, für genau diesen Wert `{ ist: n }`.

**Wind** (`js/ibiza/wind.js`, Bild `bild/luft.js`). Der Wind trägt nichts weg (Sebi, 28.12.2026: „Das auf ibiza alles wegfliegt bei sturm
ist auch albern“). Er bewegt, was hängt (Flagge, Wäsche, Kanten der Handtücher), zieht Schlieren über den Sand und treibt, was schwimmt
(Luftmatratze, Boote). Handtücher, Hüte, Schirme, Wäsche und Papier bleiben, wo sie sind; neue Inhalte halten sich daran.
Der Wind folgt nur aus Tagesnummer, Uhrzeit und Wetter, beide Spieler haben denselben. `L.wind = { st, kraft, x, y, name, aus }`, `st` 0 still, 1 leicht, 2 windig, 3 Sturm; Bedingung `wind: 2`
(mindestens windig) oder `wind: { bis: 1 }`. Verteilung: Sturm an etwa jedem zehnten Tag für rund vier Stunden am frühen Nachmittag, windig
an etwa jedem fünften, sonst leicht oder still; nachts ist Ruhe. Der Sandsturm (8 %, `weltlauf`) macht seinen Tag zum Sturmtag.
`windTag(tag)` = Vorhersage `{ st, ab, bis, sturm: [von, bis] | null, aus, nach }`, ohne Regenzuschlag. `windBericht(L)` = Satz für die
Durchsage beim Frühstück (Paket `strand`) und die Rezeption, passend zur Uhrzeit. `setzeWind({ art: 0..3, r: 0..7 })` nur für Prüfung und
Vorschau, `null` hebt es auf. Regeln: Flagge gelb ab 2, rot ab 3 und bei Regen oder Flut; bei Sturm fahren keine Boote und kein Bananenboot,
der Strand leert sich, die Schirme sind zu, auf Stegen und am Rand der Dächer rutscht man ab. Test: `wind.test.mjs` („Bei Sturm bleibt
alles, wo es ist“). **Gewitter** (`chaos/gewitter.js`, Übergabe `docs/ibiza/chaos.md`): Donnerstag und Sonntag 12:45 bis 14:15 regnet es nach Plan, `L.wetter` ist dann das
Wetter des Gewitters, die Flagge ist ab der Räumung rot.

**Leistung der Bildschichten.** Was kleiner als ein Bildpunkt ist, wird nicht gemalt. `fern(g, k = 0.3)` aus `js/quest/ibiza-life.js` sagt,
ob der Gerätemaßstab der Zeichenfläche unter `k` liegt (raus1 = 1, raus2 = .5, raus3 = .25, raus4 ≈ .11 bei 2x). Schichten fragen einmal je
Bild und nur, wenn sie wirklich malen, und nehmen dann die grobe Fassung: Leute drei Rechtecke, Wellen jeder zweite Punkt doppelt breit,
Straße ohne Fugen und Krümel, Wäsche ein Rechteck; Fenster unter .6 zusammengefasst, unter .3 ohne Vorhang und Person. Festes (Uferpunkte,
Glitzerzeilen, Fensterstreifen, nasse Zeilen je Sprinkler) wird einmal berechnet und gemerkt, Durchsichtigkeit läuft über `globalAlpha`
statt rgba-Text. Durchscheinende Gesichter liegen je Rüther in einem Bild von 240 Punkten, achtmal je Sekunde neu; Kleidung und Dinge müssen
in ±30 Weltpunkte um die Mitte passen. **Himmel:** `Licht.kante(cam, zoom)` = Weltzeile, über der der Himmelsstreifen steht;
`welt.js` schneidet Lichtpunkte und die Schicht `kronen` darunter ab, Schichten müssen sich nicht selbst darum kümmern. **Zustände:**
`lauf()` prüft sie für jeden Rüther viermal je Sekunde und sofort, wenn sich Wirkungen, Werte, Ruf oder Ort geändert haben. Wer etwas
anderes am Spielstand an `wirke` vorbei ändert, sieht den Zustand bis zu 250 ms später. **Messen:** alt und neu abwechselnd, auf dieselbe CPU-Hälfte festgelegt, sonst verfälschen
ungleiche Kerne den Vergleich; JS-Zeit je Bild zählt, die Bildrate ist auf dem PC gedeckelt. Viele kleine `fillRect` aus einer gemerkten Liste sind billiger als
vorgemalte Stücke, die den Ausschnitt füllen (Gewitter: 0,4 gegen 4 ms). **Licht:** `hell(l, L, karte, v)` einer Schicht bekommt das Ergebnis von `lichtFuer` und darf es ändern.

## Ortsverzeichnis (`js/ibiza/orte.gen.js`)

348 Orte, rund 10 650 Stellen, erzeugt aus denselben Daten wie die gebackene Karte (`tools/ibiza/NOTES.md`, Abschnitt v31). Pakete
lesen es nur. Fehlt ein Ort oder eine Stelle: im Bericht nennen, nicht selbst eintragen (bis dahin mit `at: [x, y]` arbeiten).

```js
ORTE['la-sal.buffet'] = { name: 'La Sal · Buffetinseln', map: 'la-sal', rect: [9, 10, 20, 19], kind: 'buffet', tags: ['buffet', 'obst'], teil: 'la-sal',
  spots: { buffet: [[9.5, 11.5, 'plates'], …] } }
```

- `map`: `'out'` (Außenkarte, 224 × 224 Felder) oder die Kennung eines der 27 Innenräume. `rect` in Feldern, einschließlich.
- **Innenräume und Bereiche.** Die Kennung des Raums ist der ganze Raum (`la-sal`), Teilbereiche heißen `raum.bereich` mit
  `teil: 'raum'` (`la-sal.buffet`, `lobby-palace.rezeption`, `wing-3000.zimmer-3102`). Außen gibt es Gebäude als `haus-<raum>` (mit
  ihren Türen), dazu Plätze, Pools, Strände, Höfe.
- **Stellen** sind `[x, y, …]` in Feldern mit Kommastelle (das Feld ist die abgerundete Zahl; `55.5` = Feldmitte). Jede Stelle steht
  bei genau einem Ort, dem kleinsten, in dem sie liegt. **Der Rahmen sammelt für einen Raum die Stellen seiner Bereiche mit ein:**
  `ort: 'la-sal', platz: 'sitz'` meint alle Stühle des La Sal, `ort: 'la-sal.tische-west'` nur die im Westen. `i` zählt in dieser
  Liste (eigene Stellen zuerst, dann die Bereiche in der Reihenfolge der Datei). `was` filtert nach dem dritten Feld:
  `{ ort: 'wassersport', platz: 'boot', was: 'tretboot' }`, `{ ort: 'haus-personal', platz: 'tuer', was: 'la-sal' }`.
- **`belegt`** nennt Plätze, die einem Statisten der Kulisse gehören (Baustein 22) oder auf denen ein Auto steht (gleiche Koordinaten wie
  der Platz). Figuren bekommen nie einen solchen Platz (`istGemalt(ort, p)`, den ganzen Tag). Für die Gruppe zählt, ob der Statist gerade da
  ist (`istGemalt(ort, p, k)`): Ist er weg, kann sie sich setzen, hinlegen und reservieren, und er bleibt fort, solange sie den Platz hat.
  An `personal`-Stellen steht oft ein Statist; stellt ein Paket eine Figur genau dorthin, macht er ihr Platz.
- **Arten von Stellen:** `sitz [x, y(, reihe)]`, `tisch`, `theke` (Hocker oder Stehplatz vor einem Tresen), `personal [x, y, rolle]`
  (hinter Theke oder Station: `staff`, `bar`, `chef`, `waescherei`, `fundbuero`, `pause` …), `buffet [x, y, was]` (`plates`, `chafing`,
  `food` …), `kasse`, `liege [x, y, reihe]` (1 = erste Reihe am Becken bzw. am Meer, 0 = einzeln), `tagesbett`, `bett`, `belegt`,
  `tuer [x, y, ziel]` (`out:x,y` = Feld draußen), `zimmertuer [x, y, nummer, offen]`, `geraet [x, y, was]` (`laufband`, `hantelbank`,
  `waschmaschine`, `caddy`, `putzwagen`, `eismaschine`, `klimageraet`, `muellcontainer` …), `regal [x, y, was]`, `bildschirm`,
  `becken [x, y, was]`, `einstieg`, `dusche`, `wc`, `minibar`, `safe`, `balkon`, `aufzug`, `spind`, `durchreiche`, `kuechentuer`,
  `buehne`, `schirm`, `handtuch` (Handtuch im Sand), `parkplatz`, `halt`, `bus`, `boot [x, y, 'tretboot' | 'kajak']`, `feld`, `bahn`,
  `treff`, `verkauf` (Haltepunkte der Strandverkäufer), `katze`, `gecko`, `moewe`, `muelleimer`, `turm`, `aussicht`.
- **Haltung aus der Art des Platzes:** `sitz`, `bank` = sitzt; `liege`, `bett`, `tagesbett`, `handtuch` = liegt; alles andere steht
  (am Planeintrag mit `haltung` überschreibbar). Möbel sind nicht begehbar; Figuren und Gruppe gehen zum nächsten freien Feld und
  sitzen dann auf der Stelle.
- **Merkmale (`tags`) und Art (`kind`)** dienen Regeln für viele Orte auf einmal: `'kind:zimmer'` (alle 128 Zimmer), `'tag:verboten'`
  (Personalbereich mit allen Räumen, Lieferhof, Dach), `'tag:strand'`, `'kind:pool'`, `'kind:poolbar'` (Baustein 3).
- **Das eigene Zimmer** ist `wing-3000.zimmer-3102` (Flügel 3000, Erdgeschoss; mit `bett`, `minibar`, `safe`, `balkon`, `dusche`, `wc`,
  `sitz`, `liege`). Es steht im Merker `zimmer`; überall, wo ein Ort erwartet wird, meint `'@zimmer'` diesen Ort.

Außen (`map: 'out'`), nach Art: **Pools** `pool-palace`, `pool-ovalada`, `kinderpool-palace`, `wasserpark`, `pool-white-island` ·
**Poolbars** `bossa`, `shake-it`, `toni-gos-shack`, `olivera` · **Terrassen** `la-sal-terrasse`, `xtra-time-terrasse`,
`portofino-terrasse`, `il-palazzo-terrasse`, `sa-figuera`, `first-wine-terrasse` · **Bühne und Bar** `the-stage`, `gavina` ·
**Strand** `strand-palace`, `wassersport`, `strand-beachouse`, `rettungsturm`, `strand-mitte`, `strand-tanit`, `strand-nassau`,
`strand-ost` · **Sport** `tennis-sand`, `fussball`, `multisport`, `tennis-nord`, `minigolf`, `volleyball` · **Plätze und Wege**
`platz-lobby-west`, `baumplatz`, `rondell`, `kinder-terrasse`, `bruecke`, `spielplatz`, `kinder-liegewiese`, `zierbecken`,
`zentropia-garten`, `salinen`, `garten-palace`, `garten-nord`, `garten-white-island` · **Ankunft und Höfe** `vorfahrt-palace`,
`vorfahrt-white-island`, `zufahrt-strand`, `kreisel` (Bus), `parkplatz-nord`, `parkplatz-kinderwelt`, `parkplatz-kongress`,
`parkplatz-ost`, `parkstreifen-strasse`, `lieferhof`, `wirtschaftshof` · **Gebäude mit Türen** `haus-<raum>`.

Innen (27 Räume, in Klammern die Bereiche): `lobby-palace` (rezeption, sitzgruppe, rueckwand, eingang, salinas, buehne, lounge, bar,
piacere) · `la-sal` (zugang, kuechennische, kochstationen, buffet, getraenke, tische-west, tische-ost, tische-fenster) · `sa-prunera`
(showcooking, buffet, getraenke, tische-nord, tische-ost, tische-west, fluegel-ost, fluegel-west, zugang) · `dona-palazzo` (la-dona-a,
-b, -c, bar, il-palazzo-bar, -saal, -flur, -nord, -ost) · `kongress` (es-vedra, sa-conillera, tagomago, s-espalmador, formentera,
foyer) · `spa` (empfang, beckenhalle, ruheraum, tauchbecken, flur, ostflur, whirlpool, behandlung-1, behandlung-2, spinning, umkleide,
sauna, dampfbad) · `xtra-time` (bar, podest, bank, tische, nischen, lounge, billard) · `first-wine` (theke, first, wine) · `portofino`
(theke, halle, pergola) · `savina` (rezeption, halle, savina) · `shop`, `shop-wi` (kasse, regale, mode) · `kids` (baby-club, mini-club,
junior-club, anmeldung) · `nassau` (bar, sushi, boutique, restaurant, lounge, terrasse) · `nassau-tanit` (bar, restaurant, terrasse) ·
`beachouse` (bar, restaurant, yoga) · `wing-2000` bis `wing-9000` (flur, halle, zimmer-NNNN; 72 Zimmer offen, 56 zu) · `gym` (cardio,
kraft, freihanteln) · `personal` (fundbuero, lager, waescherei, personalraum, treppenhaus, gang, kueche, spuelkueche, anlieferung) ·
`dach-lobby` (klimageraete, lichthof, glasdach; nur über die Treppe im Personalbereich).

Türen der neuen Räume: `gym` von draußen (Feld 111/50) · `personal` aus der Lobby (rechts der Rezeption), aus dem La Sal
(Küchennische) und vom Lieferhof (67/42) · `dach-lobby` über `personal.treppenhaus` · das eigene Zimmer zu Fuß über den Flur von
`wing-3000` (Tür 72/117). Im Spiel durchgegangen: Lobby → Personal → Dach → Personal → Lieferhof, draußen → Fitnessraum → draußen,
draußen → Flügel 3000 → Zimmer 3102; die Tür zwischen La Sal und Personal nur im Test.

Nachschlagen, was ein Ort hat:

```
node -e "import('./js/ibiza/orte.gen.js').then(({ORTE})=>{const o=ORTE[process.argv[1]];console.log(o.name,o.map,o.rect,o.kind,o.tags);for(const[a,s]of Object.entries(o.spots))console.log(a,s.length,JSON.stringify(s.slice(0,6)))})" lobby-palace.bar
```

## Bausteine

Überall dieselben zwei Formen: **Bedingung** (`wenn`) und **Wirkung** (`wirkung`). Der Kontext `k` trägt den Stand `k.s`, die Lage
`k.l`, die angesprochene Figur oder Stelle `k.f`, die Orte des Spielers `k.orte`, die Karte `k.karte`, die Reisegruppe `k.team`.

### Bedingung

Ein Objekt; alle genannten Schlüssel müssen gelten. Eine Liste = alle. Unbekannte Schlüssel gelten nie. Eine Funktion `k => bool` ist
der Notbehelf (nicht in Tagesabläufen und Ereignissen).

| Schlüssel | Beispiel | gilt, wenn |
|---|---|---|
| `zeit` | `['07:00', '10:30']`, `[['07:00','10:30'],['18:30','21:30']]` | Urlaubszeit im Zeitraum (nach Mitternacht `'00:15'`) |
| `tag` | `'sa'`, `['sa', 'so']` | Wochentag der Welt (`mo` … `so`) |
| `phase` | `'fruehstueck'` | Phase: `frueh` 05:30, `fruehstueck` 07:00, `pool` 10:30, `mittag` 13:00, `siesta` 15:00, `nachmittag` 17:00, `abendessen` 18:30, `show` 20:00, `nacht` 21:30, `tief` 00:30 bis 05:00 |
| `wetter` | `'regen'`, `['flut', 'nachflut']` | `schoen` (klar und nicht nach der Flut), `klar`, `regen`, `flut`, `nachflut`, `nass` (eines der drei), `aufzug` |
| `thema`, `ereignis` | `'weltlauf-weiss'`, `'gastro-tor'`, `true` | Themenabend bzw. Ereignis (oder Augenblick) läuft (`true` = irgendeines) |
| `gestern` | `'weltlauf-stromausfall'` | Ereignis oder Themenabend lief am Vortag |
| `ort` | `'la-sal'`, `'@zimmer'`, `'tag:verboten'`, `'kind:pool'` | Spieler steht in diesem Ort (Rechteck); Verweis auf einen Merker; irgendein Ort mit dem Merkmal bzw. der Art |
| `raum`, `draussen` | `'out'`, `'la-sal'`, `true` | auf dieser Karte; unter freiem Himmel (draußen oder auf dem Dach) |
| `ziel` | `'@zimmer'` | (in Zugangsregeln) der Ort, um dessen Tür es geht |
| `fahrzeug` | `'strand-tretboot'`, `true`, `false` | die Gruppe sitzt in diesem (irgendeinem, keinem) Fahrzeug |
| `bei`, `tut` | `'la-sal'`, `'wartet'` | (im Gespräch, bei `nah`) Ort der Figur laut Plan (der Bereich oder sein Raum) bzw. ihr `tut` |
| `zustand`, `ohne` | `'betrunken'`, `['nass', 'voll']` | einer aktiv bzw. keiner aktiv |
| `wert`, `max` | `{ pegel: 60 }`, `{ satt: { bis: 20 } }`, `{ sonne: [45, 75] }` | Größe jetzt bzw. Höchstwert heute (Zahl = mindestens) |
| `hat`, `traegt`, `band` | `'dosenbier'`, `{ dosenbier: 2 }`, `'zimmer-hose'`, `{ tag: 'lange-hose' }`, `{ platz: 'oben' }`, `'gold'` | Tasche; Kleidung (Ding, Merkmal, oder irgendetwas an diesem Platz); Bändchen mindestens |
| `ruf`, `merk`, `flag` | `{ personal: 5 }`, `{ bier: 1 }`, `{ 'familie-joerg.preis': true }`, `'zimmer'` | Ruf im Kreis, Gedächtnis der Figur (mit Punkt: einer anderen), Merker |
| `team`, `sats`, `mission` | `'viktor'`, `500`, `'missionen-buffet'` | Rüther reist mit, Sats reichen, Mission geschafft |
| `gesammelt`, `zaehler`, `heute` | `{ 'gastro-cocktails': 5 }`, `{ trinkgeld: 3 }`, `{ dosenbier: 2 }` | Einträge einer Sammlung (Zahl oder Kennungen), Zähler insgesamt bzw. heute |
| `einmal`, `nie` | `'liegen-brot'` | heute bzw. überhaupt noch nicht geschehen (gesetzt mit der Wirkung `einmal` bzw. `nie`) |
| `andrang`, `zufall` | `{ ort: 'la-sal', ab: 12 }`, `[0.3, 'salz']`, `[0.3, 'salz', 'fund']` | so viele Figuren am Ort (ein Raum zählt seine Bereiche mit); Tagesform (je Urlaubstag fest, für beide gleich; `'fund'` = mal Fundglück) |
| `jagd` | `true` | jemand rennt gerade hinter diesem Trupp her |
| `nicht`, `alle`, `eins` | `{ nicht: { wetter: 'regen' } }` | Verschachtelung |

In Tagesabläufen (`figuren[].tag[].wenn`) und Ereignissen sind nur die Schlüssel der Welt erlaubt: `tag`, `wetter`, `thema`,
`ereignis`, `gestern`, `nicht`, `alle`, `eins` (die Uhrzeit regelt `von`).

### Wirkung

Ein Objekt. Ein Schlüssel, der eine Größe benennt, ändert sie (`{ satt: 35, pegel: 22, laune: -3 }`); Zuwachs läuft durch die
Faktoren der Größe (`plus`), der getragenen Sachen (`schutz`) und der Zustände (`mal`). Dazu:

| Schlüssel | Beispiel | Wirkung |
|---|---|---|
| `setze` | `{ kater: 0 }`, `{ kater: k => … }` | Größe auf einen Wert |
| `zustand`, `ende` | `{ 'zimmer-sauna': 120 }`, `'zimmer-sauna'` | Zustand auf Zeit (Urlaubsminuten) an bzw. aus |
| `gib`, `nimm`, `trage`, `lege` | `{ dosenbier: 2 }`, `'zimmer-hose'`, `'kopf'` | Tasche, anziehen, Kleidungsplatz leeren |
| `band`, `sats`, `ruf` | `'gold'`, `-300`, `{ personal: 2, englaender: -1 }` | Bändchen, Sats (über das Konto des Spiels), Ruf im Kreis (−50 bis 100) |
| `merke`, `merkeBei`, `flag`, `flagWeg` | `{ bier: '+1' }`, `{ 'familie-maita': { liege: true } }`, `{ 'zimmer-safe': '+500' }` | Gedächtnis der Figur, einer anderen, Merker (`'+1'`, `'-500'` rechnen) |
| `sammle`, `tagebuch`, `sagt` | `{ 'entdecken-fotos': 'entdecken-regenpool' }`, `{ 'zimmer-tiere': { heute: ['zimmer-schwan', 'zimmer-elefant'] } }`, `'Text'` | Eintrag ins Album (`heute` = je Urlaubstag einer aus der Liste), Zeile ins Urlaubstagebuch, Meldung |
| `zaehle`, `einmal`, `nie` | `'dosenbier'`, `'liegen-brot'` | Zähler (insgesamt und heute), Merker für heute bzw. für immer |
| `zufall` | `[{ p: 0.3, wirkung: { … } }]` | Würfel (der Rest: nichts) |
| `effekt`, `ton` | `{ art: 'fliegt', ort: 'xtra-time', was: 'krug' }`, `'alarm'` | Effekt im Bild, Ton (Baustein 14) |
| `versetze` | `{ ort: '@zimmer', platz: 'balkon' }`, `'lobby-palace.rezeption'`, `{ karte: 'out', at: [77, 57] }` | die Gruppe steht woanders, auch auf einer anderen Karte (Aufzug, Rauswurf, Taxi). `aus: '<ort>'`: nur wer dort steht |
| `dauert` | `25` | so viele Urlaubsminuten laufen im Zeitraffer ab (Billardpartie, Massage im Gespräch, Reden an der Rezeption); siehe „Zeit vergeht“ in (9) |
| `schlafe` | `true`, `'07:00'`, `{ um, vorher }` | der Urlaubstag endet jetzt, weiter am nächsten Morgen (05:30 oder die genannte Zeit); `vorher` = Wirkung, die erst gilt, wenn alle mitkommen |
| `tat`, `jagd`, `hindernis`, `festnahme`, `steig`, `loese`, `loeseAus` | siehe „Die zwölf Pakete“ | Verbotenes und seine Folgen, Fahrzeuge ohne Umweg, Ereignis selbst auslösen |
| `komm` | `['kellner']` | die nächste Figur mit einem dieser Tags kommt zur Gruppe (und geht nach einer Weile zurück) |

Eine Liste `[{ wenn, wirkung }, …]` wendet jede Wirkung an, deren Bedingung gilt. Eine Funktion `k => …` ist der Notbehelf.

Der Rahmen zählt mit (für `zaehler` und `heute`): `karte:<id>`, `art:<art>` bzw. `bestellt`, `trinkgeld`, `dosenbier`, `akt:<id>`,
`fzg:<id>`, `erwischt`, `wache:<id>`.

### (1) Figuren mit Tagesablauf

```js
figuren: [
  { id: 'familie-hildegard', name: 'Hildegard', gesicht: 'hildegard', tags: ['familie'],
    tag: [
      { von: '05:30', schlange: 'gastro-la-sal', tut: 'wartet aufs Frühstück' },               // Pflicht: ein Eintrag um 05:30 ohne Bedingung
      { von: '07:00', ort: 'la-sal', platz: 'sitz' },                                           // nach der Schlange: sobald sie dran war
      { von: '10:30', ort: 'pool-palace', platz: 'liege', reihe: 1, wenn: { wetter: 'schoen' }, // gleiche Zeit: der erste, dessen Bedingung gilt
        legt: { form: 'handtuch', farbe: '#F28FB0', bis: '18:00', name: 'Hildegards Handtuch' } },
      { von: '10:30', ort: 'lobby-palace.salinas', platz: 'sitz' },
      { von: '13:00', ort: 'bossa', platz: 'theke', voll: { ort: 'pool-palace' } },             // kein Hocker frei: dann dorthin
      { von: '19:00', ort: 'the-stage', at: [118, 96] },                                        // genau dieses Feld am Ort
      { von: '21:30', weg: true },                                                              // nicht in der Welt
    ],
    nah: [ … ], plausch: [ … ], rede: [ … ] },                                                  // Bausteine 2 und 12
  { id: 'familie-joerg', name: 'Jörg', look: { hemd: '#FFFFFF', hand: 'handy' }, zeigName: true,
    tag: [{ von: '05:30', weg: true }, { von: '09:00', mit: 'familie-maita' }, { von: '22:00', weg: true }] },   // tut, was Maita tut, neben ihr
  { id: 'gaeste-englaender', n: 24, versatz: 20, tags: ['englaender'], look: { hemd: '#FFFFFF' },   // 24 Figuren, jede etwas anders
    tag: [{ von: '05:30', weg: true }, { von: '06:00', ort: 'pool-palace', platz: 'liege', reihe: 1, legt: { form: 'handtuch', bis: '17:00' } }, { von: '06:20', weg: true },
      { von: '12:30', ort: 'bossa', platz: 'theke', als: { hand: 'krug' } }, { von: '15:00', ort: 'pool-palace', platz: 'liege', als: { rot: 0.9 } },
      { von: '19:45', ort: 'xtra-time', platz: 'sitz', als: { hand: 'krug', bewegt: 'jubelt' }, wenn: { ereignis: 'gastro-tor' } }, { von: '19:45', ort: 'xtra-time', platz: 'sitz', als: { hand: 'krug' } }] },
  { id: 'gaeste-kellner', n: 4, tags: ['personal', 'kellner'], look: { hemd: '#28282F', hand: 'tablett' },
    tag: [{ von: '05:30', weg: true }, { von: '06:30', runde: ['la-sal', 'lobby-palace.salinas', 'pool-palace'], takt: 20 }, { von: '15:00', weg: true }] },   // Runde und Schicht
  { id: 'gaeste-animateurin', look: { hemd: '#F2994A' }, tags: ['personal', 'animateur'],
    tag: [{ von: '05:30', weg: true }, { von: '11:00', ort: 'pool-palace', im: 'wasser', als: { bewegt: 'winkt' }, wenn: { ereignis: 'gaeste-wassergymnastik' } }, { von: '11:00', ort: 'the-stage', platz: 'buehne' }] },
],
```

- **`anker`** `() => [[Planzeit, Uhrzeit], …] | null` (Minuten) an Figur, Schlange, Ereignis: Der geschriebene Plan wandert, zwischen den Stützpunkten gestreckt, davor und danach verschoben, der Tagesanfang bleibt (`kern.js` `verschoben`,
  Ereignisse auf fünf Minuten gerundet). Bei einer Figur ziehen `tag`, `nah`, `rede` und jede Bedingung `zeit` darin mit. `null` = wie geschrieben. Wer andere Anker liefert, zählt `REG.stand` hoch. Ibiza benutzt es nicht, der Park für
  seine Öffnungszeiten (`js/park/oeffnung.js`).
- **Aussehen:** `gesicht: '<rüther>'` (echtes Gesicht als Kopf; nur Rüthers, Moshe, Maita) oder `bild: 'ibiza-welt/<paket>/<name>'`
  (PNG 64×64 der ganzen Figur: Tiere, besondere Gestalten) oder `look: { haut, haar, hemd, hose, kurz, aermel (true: lang bis zur Hand, für die Winterjacke), hut: 'stroh' | 'kappe', brille,
  hand: <Ding-Form>, handFarbe, rot: 0..1 }` (was fehlt, würfelt der Seed). `als` am Planeintrag überschreibt es für die Dauer, dazu
  `als.bewegt`: `'wippt'` (trainiert), `'tanzt'`, `'jubelt'`, `'winkt'`, und `als.form: <Ding-Form>` (nur das Ding ist zu sehen).
  `zeigName: true` zeigt den Namen aus der Nähe (bei `gesicht` immer).
- **Ding-Formen** (Hand, Hingelegtes, Kulisse, was die Gruppe trägt, was fliegt): `dose`, `krug`, `glas`, `teller`, `tablett`,
  `handtuch`, `besen`, `eimer`, `wagen`, `klemmbrett`, `handy`, `kamera`, `zeitung`, `buch`, `brief`, `koffer`, `tasche`, `tuete`,
  `eis`, `ball`, `broetchen`, `blumen`, `schirm`, `schild`, `pokal`, `ring`, `schluessel`. Eine neue Form braucht den Notausgang
  (`DING_FORM` in `figuren.js`); meist reicht `bild`.
- **Planeintrag:** `von` und genau eines aus `ort` (+ `platz`, `was`, `reihe`, `haltung`, oder `at: [x, y]` = genau dieses Feld) · `im: 'wasser'` (schwimmt im Becken des
- **Planeintrag:** `von` und genau eines aus `ort` (+ `platz`, `was`, `reihe`, `nr`: genau dieser Platz der Liste, solange er frei ist, `haltung`; statt `platz` auch `at: [x, y]`: genau dieses Feld der Karte) · `im: 'wasser'` (schwimmt im Becken des
  Orts) · `runde: [ort, …]` + `takt` · `schlange: '<schlange>'` (Baustein 15) · `mit: '<figur>'` · `weg: true`. Dazu `wenn`
  (Bedingung der Welt), `als`, `tut` (Text für `tut`-Bedingungen und als Antwort, wenn die Figur keine `rede` hat), `tags`.
  `at: [[x, y], …]` neben `ort` oder `runde` = feste Felder statt eines Platzes: Jeder Eintrag nimmt das nächste (jede Station
  einer Runde eines, wer mit `mit` dabei ist das danach); sind alle vergeben, steht die Figur irgendwo im Ort.
- **Plätze nimmt, wer zuerst kommt.** Der Rahmen verteilt je Ort und Art nach Ankunftszeit (`von`): Wer früher da ist, hat den Platz,
  solange er bleibt (oder sein Ding dort liegt). Gemalte Gäste (`belegt`) sitzen schon. Wer an einen Ort zurückkehrt, bekommt seinen
  Platz von vorhin, wenn er noch frei ist. `reihe: 1` wünscht die erste Reihe. Ist nichts frei: `voll: { ort, platz }` als Ausweg,
  sonst steht die Figur im Ort herum. Auch die Gruppe nimmt Plätze weg (Baustein 9, 20) und bekommt sie weggenommen.
- **`legt`:** `{ form, farbe, bis: 'HH:MM' (sonst Tagesende), name, nimm: { wirkung, sagt, knopf }, rede: [ … ] }`. Das Ding bleibt auf
  dem Platz liegen, auch wenn die Figur weiterzieht (Handtuch auf der Liege, Koffer, Zeitung); der Platz bleibt ihrer. Mit `nimm`
  kann die Gruppe es einstecken (heute weg; `k.f` ist die Figur, `merke` landet in ihrem Gedächtnis), mit `rede` ansprechen.
- **`mit`:** Die Figur tut in dieser Zeit, was die andere tut, kommt kurz nach ihr an und sitzt auf dem nächsten freien Platz daneben.
  `zusammen: true` an einer Gruppe (`n`) hält die Gruppe beisammen (gleiche Zeiten, Plätze nebeneinander).
- Die Figur geht zur Zeit `von` los, sichtbar über die Karte und durch die Türen; wer einen Innenraum betritt, findet die, die gerade
  dort sind. Ändert sich die Lage (Regen, Ereignis, Themenabend), gilt sofort der Eintrag, der jetzt passt, und sie geht von dort
  los, wo sie steht. `tags` (Figur und Eintrag) dienen anderen Bausteinen (`waechter`, `wachen`, `bringt`, `komm`).
- **Unterwegs** hat jede Figur ihre Spur (Entgegenkommende laufen aneinander vorbei), wer steht, weicht denen aus, die schon da
  sind, und der Gruppe. Im Gespräch bleibt sie stehen und geht danach von dort weiter.
- Sehr viele Figuren sind erlaubt (Test: 3.000 kosten unter 2 ms je Bild). Gruppen (`n`) teilen sich Gespräch und Gedächtnis.

### (2) Ansprechen und Handeln

```js
rede: [   // der erste Eintrag, dessen wenn gilt, ist dran
  { wenn: { tut: 'wartet aufs Frühstück' }, sagt: 'Um Viertel vor sechs stehen hier nur die, die es ernst meinen.' },
  { wenn: { bei: 'pool-palace', wetter: 'schoen' }, sagt: 'Die erste Reihe ist seit sechs weg.' },
  { wenn: { merk: { bier: 1 } }, einmal: 'tag', sagt: 'Du schon wieder.' },                       // einmal: 'tag' | 'immer'
  { sagt: ['Junge, hast du was gegessen?', 'Setz dich gerade hin.'],                              // Liste = je Tag und Gespräch ein anderer
    wahl: [
      { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.',   // zeige: gesperrt sichtbar
        kostet: { dosenbier: 1 }, sagt: 'Na gut.', wirkung: { merke: { bier: '+1' }, ruf: { familie: 2 }, gib: { 'liegen-broetchen': 1 }, effekt: { art: 'steigt', was: 'herz' } } },
      { text: 'Brötchen schnorren', chance: { basis: 0.3, ruf: { familie: 0.1 }, zustand: { betrunken: -0.3 }, traegt: { 'schick': 0.1 }, wert: { laune: 0.002 }, hat: { dosenbier: 0.1 } },
        gut: { sagt: 'Nimm zwei.', wirkung: { … } }, schlecht: { sagt: 'Abgezählt.', weiter: 'predigt' } },      // Würfel mit Folgen
      { text: 'Was gibt es heute?', tun: { karte: 'gastro-la-sal' } },                                            // tun: siehe (3)
    ] },
  { id: 'predigt', nur: true, sagt: '…', wahl: [ … ] },     // nur: true = nur über weiter erreichbar
],
```
Der Rahmen führt je Figur `merk.n` (Zahl der Gespräche) und `merk.tag` (letzter Urlaubstag). `kostet: { sats: 800 }` nimmt Sats
(`pleite: 'Text'`, wenn es nicht reicht). `sagt`, `text`, `sperre` und `pleite` dürfen Funktionen `k => 'Text'` sein, `sperre` und `pleite` auch an Karten, Aktivitäten, Kleidern und Fahrzeugen (Christian rechnet um:
`import { satsJeEuro } from '../kern.js'`). Auch Gegenstände reden: ein Punkt mit `rede`. `chance.traegt` kennt Ding-Kennungen und
Merkmale von Kleidung. Solange das Gespräch offen ist, bleibt die Figur stehen.

### (3) Orte mit Funktion, Stellen, Karten

```js
orte: {   // Schlüssel: Ort aus orte.gen.js, 'kind:<art>' oder 'tag:<merkmal>'. offen darf je Ort nur ein Paket setzen, alles andere jeder.
  'la-sal': { offen: [['07:00', '10:30'], ['18:30', '21:30']], zu: 'La Sal hat zu.',                 // oder { sa: […], sonst: […] } oder Bedingung
    zugang: [{ wenn: { ohne: 'nass' }, sonst: 'So tropfnass kommst du hier nicht rein.', wer: 'gaeste-kellner' },   // wer: Figur, die es sagt (Sprechblase)
             { wenn: { eins: [{ zeit: ['05:30', '17:00'] }, { traegt: { tag: 'lange-hose' } }] }, sonst: 'Abends nur mit langer Hose.' }] },
  'spa.sauna': { dicht: true, zugang: [{ wenn: { eins: [{ nicht: { team: 'viktor' } }, { zustand: 'zimmer-geduscht' }] }, sonst: 'Erst duschen.' }], wirkt: { erholung: 8 } },
  'kind:zimmer': { dicht: true, zugang: [{ wenn: { ziel: '@zimmer' }, sonst: 'Das ist nicht dein Zimmer.' }, { wenn: { hat: 'zimmerkarte' }, sonst: 'Ohne Zimmerkarte bleibt die Tür zu.' }] },
  'xtra-time': { klang: [{ wenn: { ereignis: 'gastro-spiel' }, rauschen: { laut: 0.8, tief: 1400 } }, { musik: { bpm: 96, noten: [60, 0, 64, 67] } }] },   // Baustein 19
  'kongress': { licht: 0.2 },                                                                         // Baustein 21
},
punkte: [   // antippbare Stellen: Theke, Regal, Schild, Motiv, Fundstück, Bildschirm. Die Gruppe läuft hin, dann passiert tun bzw. rede.
  { id: 'gastro-salinas-theke', ort: 'lobby-palace.bar', platz: 'theke', i: 8, name: 'Bar', zeichen: 'glas', tun: { karte: 'gastro-salinas' } },
  { id: 'gastro-teller', ort: 'la-sal.buffet', platz: 'buffet', was: 'plates', jede: true, name: 'Teller', zeichen: 'teller', klein: true, tun: { wirkung: { gib: { 'gastro-teller': 1 }, trage: 'gastro-teller' } } },
  { id: 'entdecken-regenpool', ort: 'pool-palace', platz: 'einstieg', name: 'Motiv', zeichen: 'kamera', wenn: { wetter: 'regen' }, tun: { wirkung: { sammle: { … }, effekt: { art: 'blitzt' } }, sagt: 'Klick.' } },
  { id: 'entdecken-fund1', karte: 'out', at: [[52, 105], [56, 105]], wechselt: true, zeichen: 'lupe', wenn: { zufall: [0.4, 'fund1', 'fund'] }, tun: { … } },
  { id: 'zimmer-bett', ort: '@zimmer', platz: 'bett', name: 'Bett', zeichen: 'bett', rede: [ … ] },
  { id: 'weltlauf-sandsack', karte: 'out', at: [66, 43], passiv: true, wenn: { wetter: 'nachflut' }, zeichne: { form: 'tasche', farbe: '#C9A24A' } },   // reine Kulisse
],
karten: {
  'gastro-salinas': { name: 'Salinas Lobby Bar', ort: 'lobby-palace.bar', ai: true, warte: 2, ruf: 'personal', art: 'bar', sammlung: 'gastro-cocktails', platz: 'theke', bringt: ['kellner'],
    posten: [
      { id: 'gastro-schirmchen', name: 'Schirmchen Royal', text: 'Mehr Schirm als Drink.', wirkung: { pegel: 22, laune: 6 }, sagt: 'Salud!' },
      { id: 'gastro-goldrand', name: 'Goldrand', band: 'gold', wirkung: { pegel: 15, laune: 10 } },             // nur mit besserem Bändchen
      { id: 'gastro-flasche', name: 'Flasche zum Mitnehmen', preis: 300, ohneEintrag: true, wirkung: { gib: { dosenbier: 2 } } },   // Sats
      { id: 'gastro-import', name: 'Importbier', euro: 2, wirkung: { pegel: 12 } },                                                 // Euro auf der Karte, bezahlt in Sats
      { id: 'gastro-tausch', name: 'Schnaps gegen Stempel', kostet: { 'gaeste-stempelheft': 1 }, wirkung: { pegel: 18 } },          // bezahlt mit Dingen
    ] },
},
```
- **Raum und Bereich.** Ein Ort, dessen Kennung der eines Innenraums gleicht, ist der ganze Raum: `offen` und `zugang` gelten an seiner
  Tür (die Gruppe bekommt den Text und bleibt draußen). Bereiche innerhalb einer Karte erben die Regeln ihres Raums; ihre eigenen
  gelten für Karten und Aktivitäten dort. Mit **`dicht: true`** kommt die Gruppe gar nicht erst in den Bereich hinein (Zimmertür,
  Sauna, First hinter dem Mittelgang): Sie steht wieder davor und bekommt den Text.
- **Regeln für viele Orte:** `'kind:zimmer'`, `'tag:verboten'`, `'kind:pool'`. `ziel` in der Bedingung fragt, um welchen Ort es geht.
- **Punkt:** Stelle über `ort` (+ `platz`, `i`, `was`), `ort: '@merker'` oder `at: [x, y]` (+ `karte`; Liste von Feldern mit
  `wechselt: true` = jeden Urlaubstag ein anderes). `jede: true` = ein Punkt an jeder Stelle dieser Art (Kennungen `<id>#<nr>`).
  `zeichen`: `ausruf`, `frage`, `glas`, `teller`, `kamera`, `stern`, `hand`, `tuch`, `bett`, `lupe`, `tuer`, `dose`, `karte`, `tropfen`,
  `safe`, `pfote`, `ball`, `musik`; oder `bild` (PNG 64×64); oder `zeichne: { form: <Ding-Form>, farbe, gross }` (ein Ding steht da).
  `klein: true` = kleines Zeichen, erst aus der Nähe. `passiv: true` = nicht antippbar (Kulisse). `wenn` = sichtbar.
- **`tun`:** `{ tafel: T }` (eigene Oberfläche eines Pakets über den ganzen Bildschirm, `welt.js` `tafel`) · `{ karte }` · `{ aktivitaet }` · `{ mission }` · `{ platz: [aktivität, i] }` · `{ fahrzeug }` · `{ album: true | '<sammlung>' }` ·
  `{ rede: [ … ] }` · `{ wirkung, sagt }` (benutzen, kaufen, abgeben).
- **Karte:** `ort` = wo sie gilt (seine Öffnungszeiten und Zugangsregeln; darf `'@zimmer'` sein: die Minibar). `ai: true` = all
  inclusive ab Bändchen `band` (Vorgabe `blau`). **Preis je Posten** in einer von vier Währungen:
  nichts (inklusive) · `preis` in Sats · `euro` (steht in Euro auf der Karte, bezahlt wird in Sats zum Tageskurs des Spiels, ohne
  Kurs 1.500 Sats je Euro; `faktor` an der Karte skaliert das Preisniveau; die Karte zeigt beide Zahlen) · `kostet: { ding: n }`
  (Gutschein, Stempel, Brötchen). Bestellen hat eine Wartezeit: `warte` Urlaubsminuten mal Andrang am Ort, Ruf im Kreis `ruf` und
  Zustand. Trinkgeld (100 Sats = 1 Punkt Ruf) bietet der Rahmen an, sobald die Karte `ruf` nennt; `trinkgeld: { text, wirkt(k, K) }` an der Karte ersetzt Knopf und Bezahlung (im Park kommt es auf den Zettel). Mit `sammlung` ist jeder Posten ein
  Eintrag der Sammlung (Cocktailkarte, Buffet-Pass), gesammelt beim Bestellen. `platz` (+ `haltung`): Die Gruppe sitzt auf den freien
  Plätzen neben der angetippten Stelle, solange die Karte offen ist. `bringt: ['kellner']`: Die nächste Figur mit diesem Tag kommt
  während der Wartezeit an den Platz. Posten: `wenn` + `sperre` (gibt es gerade nicht), `versteckt`, `pleite`, `tagebuch`, `bild`.
- „Ab dem dritten schwankt die Karte“ ergibt sich aus dem Pegel (Zustand `betrunken` ab 60).

### (4) Urlaubsgefühl

Grundpaket (`js/ibiza/basis.js`, Raten je Urlaubsstunde): `satt` (−7, morgens 30), `pegel` (−10, morgens 0), `sonne` (−2; draußen bei
schönem Wetter +9, mittags +15), `erholung` (−1, nachts +40 minus Kater), `laune` (pendelt zu 55), `nass` (−45; Regen +300),
`kater` (−8; morgens aus dem höchsten Pegel ab 60). Zustände: `hungrig` (satt ≤ 20), `pappsatt` (≥ 90), `angeheitert` (Pegel 25–59),
`betrunken` (60–84), `voll` (≥ 85), `strand-rosa` (Sonne 45–74), `sonnenbrand` (≥ 75), `erholt` (≥ 75), `urlaubsreif` (≤ 15),
`gutdrauf` (Laune ≥ 80), `mies` (≤ 20), `nass` (≥ 40), `verkatert` (Kater ≥ 30).

```js
groessen: { 'gastro-zucker': { name: 'Zucker', start: 0, h: -30, morgen: 0, plus: [{ wenn: { zustand: 'pappsatt' }, mal: 0.5 }] } },
zustaende: {
  'gastro-zuckerschock': { name: 'Zuckerschock', art: 'schlecht', wenn: { wert: { 'gastro-zucker': 50 } },      // art: 'gut' | 'schlecht' (Farbe)
    wirkt: { laune: 8, erholung: -6 },                    // Raten auf andere Größen, solange aktiv
    mal: { pegel: 1.2 },                                  // Faktor auf Zuwachs einer Größe
    sicht: { schwank: 0.5, saett: 1.5, hell: 1.1, kontrast: 1.1, farbton: 20, unscharf: 0.6, rot: 0.3 }, klang: { dumpf: 0.5 },
    staerke: { wert: 'gastro-zucker', von: 50, bis: 100 },   // Wahrnehmung wächst mit der Größe
    tempo: 1.15, warte: 1.2, fund: 0.8, tipp: 0.5,        // Lauftempo, Wartezeit, Fundglück (Faktoren), Tippen daneben (Felder)
    tagebuch: 'Zu viel Blaues getrunken.', sprueche: { alle: ['…'], micha: ['Ich seh Farben, die die PS3 nicht kann.'] } },
  'zimmer-sauna': { name: 'Durchgewärmt', art: 'gut', wirkt: { erholung: 10 } },   // ohne wenn: nur auf Zeit (Wirkung zustand)
  'zimmer-schick': { name: 'Schick', art: 'gut', wenn: { traegt: { tag: 'schick' } }, warte: 0.8 },   // Kleidung wirkt: schneller bedient
  'weltlauf-dunkel': { name: 'Stromausfall', wenn: { ereignis: 'weltlauf-stromausfall', draussen: false }, sicht: { hell: 0.45, saett: 0.6 } },
},
umwelt: [{ wenn: { ort: 'pool-palace', wetter: 'schoen' }, wirkt: { erholung: 6 } }, { wenn: { fahrzeug: 'strand-tretboot' }, wirkt: { erholung: 12, sonne: 6 } }],
nacht: [{ wenn: { max: { 'gastro-zucker': 80 } }, wirkung: { tagebuch: 'Die Nacht war zappelig.', erholung: -10 } }],   // beim Tageswechsel
sprueche: [{ wenn: { ort: 'pool-palace', wetter: 'regen' }, wer: 'viktor', sagt: 'Ich hab es gesagt: Wasser.' }],     // eigene Rüther, etwa jede Minute einer
```
Das Urlaubstagebuch füllt sich von selbst (Zustände mit `tagebuch`, Sammlungen, Bestellungen, Missionen, Ereignisse, Ansagen) und
über die Wirkung `tagebuch`. Getragene Sachen wirken über `schutz: { sonne: 0.4 }` (Faktor auf Zuwachs). Kleidung, auf die die Welt
reagiert: Zustände mit `wenn: { traegt }` (oben), Zugang (`zugang`), Würfel (`chance.traegt`), Sprechblasen (`nah` mit `traegt`).

### (6) Tasche, Kleidung, Bändchen

```js
dinge: {
  'zimmer-strohhut': { name: 'Strohhut', text: '…', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.4 }, zeichne: { form: 'strohhut', farbe: '#F0D48A' } },
  'zimmer-hose': { name: 'Lange Hose', platz: 'beine', tags: ['lange-hose'], zeichne: { form: 'hose', farbe: '#28282F' } },
  'gastro-teller': { name: 'Teller', platz: 'hand', zeichne: { form: 'teller', farbe: '#E0634C' } },   // in der Hand: jede Ding-Form
  'liegen-broetchen': { name: 'Brötchen', stapel: 6, bild: 'ibiza-welt/liegen/broetchen', benutzen: { wirkung: { satt: 12 }, sagt: 'Trocken.', wenn: { … }, sperre: '…', bleibt: false } },
},
```
Kleidungsplätze: `kopf`, `augen`, `oben`, `beine`, `fuss`, `hand` (einer je Platz). `zeichne.form`: `strohhut`, `kappe`, `brille`, `hose`,
`hemd`, `schuhe`; am Platz `hand` jede Ding-Form (Baustein 1); oder `zeichne.bild` (PNG 64×64, das Gesicht in der Mitte frei).
Bändchen: `ohne`, `blau` (all inclusive, Start), `gold`; gesetzt mit der Wirkung `band`. Grunddinge, die mehrere Pakete nutzen:
`dosenbier` (benutzbar: Pegel +14), `handtuch`, `zimmerkarte` (Start: je ein Handtuch und eine Zimmerkarte). Jedes Ding muss irgendwo
zu bekommen sein (`gib`).

### (7) Sammlungen

```js
sammlungen: {
  'entdecken-fotos': { name: 'Fotoalbum', text: 'Motive der Anlage.', wenn: null,
    eintraege: [{ id: 'entdecken-regenpool', name: 'Pool im Regen', text: '…', hinweis: 'Nur bei Regen.', geheim: false, bild: 'ibiza-welt/entdecken/regenpool' }],
    belohnung: [{ ab: 5, text: 'Fünf Motive', wirkung: { sats: 500 } }, { alle: true, wirkung: { gib: { … } } }] },
  'gastro-cocktails': { name: 'Cocktailkarte', eintraege: [] },   // Einträge kommen aus den Karten mit sammlung: 'gastro-cocktails'
},
```
Gesammelt wird mit der Wirkung `sammle` (aus Stelle, Gespräch, Aktivität) oder beim Bestellen. Bedingungen je Eintrag stehen an der
Stelle, die ihn vergibt (`wenn` des Punktes: Ort, Uhrzeit, Wetter, Zustand, Fahrzeug). Ein Paket darf Einträge in die Sammlung eines
anderen hängen: dieselbe Sammlungskennung, eigene Eintragskennungen. Der Screen „Album“ zeigt alle Sammlungen, fehlende Einträge mit
`hinweis`, `geheim` als „???“. Jeder Eintrag muss erreichbar sein (Prüfpflicht).

### (8) Weltuhr

```js
themen: { mo: { id: 'weltlauf-weiss', name: 'Weiße Nacht', von: '18:30', bis: '00:30', text: 'Heute Abend: alles in Weiß.' } },   // je Wochentag einer
ereignisse: [
  { id: 'weltlauf-feueralarm', name: 'Feueralarm', text: 'Feueralarm! Alle in die Lobby.', chance: 0.12, von: ['10:00', '19:00'], dauer: 45, tagebuch: '…', wirkung: { laune: -3, ton: 'alarm', effekt: { art: 'bebt', gruppe: true } } },
  { id: 'weltlauf-hochzeit', name: 'Hochzeit am Strand', tage: ['sa'], um: '17:00', dauer: 120, wenn: { wetter: 'schoen' } },   // geplant
  { id: 'weltlauf-reisebus', name: 'Reisebus', um: ['09:30', '15:30'], dauer: 30 },                                             // mehrmals am Tag
  { id: 'strand-verkaeufer', name: 'Verkäufer am Strand', chance: 0.6, von: ['10:00', '18:00'], mal: 3, dauer: 40 },            // bis zu dreimal, jedes Mal gewürfelt
  { id: 'gastro-spiel', name: 'Fußball im Xtra Time', um: '20:00', dauer: 90,
    darin: [{ id: 'gastro-tor', name: 'Tor', text: 'TOOOR!', n: [2, 4], dauer: 2,                                               // Augenblicke im Ereignis
      wirkung: [{ wirkung: { effekt: [{ art: 'fliegt', ort: 'xtra-time', was: 'krug', n: 8 }, { art: 'jubelt', ort: 'xtra-time', r: 12 }], ton: 'win' } },
                { wenn: { ort: 'xtra-time' }, wirkung: { nass: 25, laune: 6, tagebuch: 'Beim Tor flog Bier.' } }] }] },
],
ansagen: [{ phase: 'fruehstueck', text: 'Das Buffet ist eröffnet.', tagebuch: '…' }, { phase: 'siesta', wenn: { ort: 'pool-palace' }, text: 'Am Pool wird es still.', wirkung: { erholung: 3 } }],
```
- Die Lage `k.l` = `{ ms, tag, wt, min, zeit, phase, wetter, thema, ereignisse, sig, vor }`. Themenabend und Ereignis werden angesagt
  (`text`), stehen in Bedingungen (`thema`, `ereignis`) und werfen Tagesabläufe um (`wenn: { ereignis: '…' }` am Planeintrag).
  `wirkung` läuft beim Beginn (wenn der Spieler in der Welt ist); mit `wenn: { ort: … }` darin trifft sie nur, wer dabei ist.
- **Wann:** `um` (eine Zeit oder eine Liste = mehrmals am Tag) mit `tage` · oder gewürfelt: `chance` je Urlaubstag im Fenster `von`,
  mit `mal: n` bis zu n-mal (jedes Mal mit `chance`, jedes in seinem Abschnitt des Fensters). Der Seed entscheidet (für beide gleich).
- **`darin`:** Augenblicke innerhalb des Ereignisses, jeder selbst ein Ereignis mit eigener Kennung (also in `ereignis`-Bedingungen,
  Plänen, Bildschirmen nutzbar): `n: 3` oder `n: [2, 4]` (so viele je Lauf, verteilt) oder `alle: 20` (alle 20 Urlaubsminuten),
  `dauer` (Vorgabe 2), `chance`, `wenn`, `text`, `wirkung`. Zwei Augenblicke desselben Ereignisses überlappen nie.
- **Phasen** sind fest (Tabelle „Bedingung“). Beim Wechsel sagt der Rahmen die passenden `ansagen` an (`phase` darf eine Liste sein;
  `wenn` mit dem Kontext der Gruppe; `text` auch als Funktion oder Liste) und ruft `on.phase(k, { neu, alt })`.
- „Nach der Flut“ ist `wetter: 'nachflut'` (25 echte Minuten nach einem Unwetter mit Höchstpegel ab 0,3).

- **`vor: [x, y]`** am Punkt: Dort bleibt die Gruppe stehen, auch wenn das Feld des Punkts selbst frei ist (der Zweite steht ein Feld nördlich vom Ersten).
- **`grund: 'Gewitter'`** am Ereignis: Dieser Grund steht im Programm, wenn das Wetter es verhindert (sonst rät `uhr.js`: Hochwasser, Regen, alles nass, es zieht zu).

#### Was sich ausschließt: `sperrt`

```js
{ id: 'weltlauf-poolsperrung', …, sperrt: { grund: 'Poolsperrung', orte: ['pool-palace'] } }   // oder ereignisse: ['gaeste-tanzkurs'] · pausiert: ['gastro-spiel'] · wenn: { wetter: 'regen' }
```
`uhr.js` entscheidet in `sperre(E, z, l)` je Termin: **aus** (überschneidet sich mit der Sperrung), **später** (danach bleiben noch mindestens
15 Minuten) oder **Pause** (läuft weiter, seine Augenblicke nicht). Regen und Flut nehmen Termine draußen genauso heraus, außer es gibt Ersatz
(`ERSATZ`, `DRINNEN`, `BEI_REGEN`): Dann ist der Termin **verlegt**. Ein Ereignis mit `sperrt` und `chance` wird selbst nie gesperrt. `ausfaelle(l)`
listet alles für den Tag; gesperrte Ereignisse stehen nicht in `lage.ereignisse`. Zu sehen ist es überall von selbst: durchgestrichen mit Grund unter
„Heute“, als Durchsage, bei „Merken“ als Absage, an Animateuren, Poolboy, Ordnern, Rezeption und als roter Zettel neben den Tafeln
(`weltlauf/ausfall.js`). Eine neue Sperrung ist damit eine Zeile Daten. Test: `ausfall.test.mjs` (kein Tag, an dem beides läuft).

`darin` kennt neben `n` (zufällig) auch `ab`: Minute ab Beginn, fest (Nummern einer Show).

### (9) Nebenbei-Aktivitäten

```js
aktivitaeten: {
  'zimmer-sauna': { form: 'dauer', name: 'Sauna', text: 'Schwitzen.', ort: 'spa.sauna', platz: 'sitz', min: 30, sek: 6, wirkt: { erholung: 40 }, wenn: { … }, sperre: '…',
    ende: { zustand: { 'zimmer-sauna': 120 }, tagebuch: '…' }, abbruch: { laune: -1 } },          // min = Urlaubsminuten auf der Uhr, sek = echte Sekunden im Zeitraffer
  'zimmer-schwimmen': { form: 'dauer', name: 'Schwimmen', ort: 'pool-palace', im: 'wasser', min: 20, sek: 5, wirkt: { erholung: 20, nass: 200 }, ende: { effekt: { art: 'spritzt', gruppe: true } } },
  'gastro-anstehen': { form: 'anstehen', name: 'Anstehen', ort: 'la-sal-terrasse', schlange: 'gastro-la-sal', ruf: 'personal', dran: { karte: 'gastro-la-sal' },
    vor: { plaetze: 2, chance: { basis: 0.2 }, gut: { sagt: '…' }, schlecht: { sagt: 'Ey!', wirkung: { ruf: { personal: -2 } } } } },   // Vordrängeln
  'liegen-schmuggeln': { form: 'weg', name: 'Brötchen schmuggeln', start: { gib: { 'liegen-broetchen': 3 } }, ziel: '@zimmer', waechter: ['kellner'], r: 3, sek: 0,
    traegt: { form: 'tuete' }, tempo: 0.85, erwischt: { nimm: { 'liegen-broetchen': 3 }, ruf: { personal: -3 } }, erwischtText: '…', geschafft: { … }, geschafftText: '…', abbruch: { … } },
  'liegen-liege': { form: 'platz', name: 'Liege', ort: 'pool-palace', platz: 'liege', kostet: { handtuch: 1 }, pleite: 'Ohne Handtuch keine Liege.',
    min: 240, teilen: 'ibiza-liege', frei: { laune: 5 }, besetzt: 'Da liegt schon jemand.', reserviert: 'Da liegt schon ein Handtuch.', knopf: 'Handtuch drauf', nutzen: 'liegen-sonnen',
    verdraengen: { knopf: 'Handtuch wegräumen', chance: { basis: 0.7 }, gut: { sagt: '…', wirkung: { ruf: { englaender: -4 }, merke: { liege: '+1' } } }, schlecht: { sagt: '…', wirkung: { … } } } },
  'liegen-sonnen': { form: 'dauer', name: 'Sonnen', knopf: 'Hinlegen', ort: 'pool-palace', haltung: 'liegt', min: 60, sek: 6, wirkt: { erholung: 30, sonne: 20 } },
},
```
- **Zeit vergeht.** Alles, was man tut, kostet seine echte Urlaubszeit auf der gemeinsamen Uhr. Eine `dauer`-Aktivität misst an der Weltuhr: Wer zusieht
  (ihr Blatt ist offen), erlebt sie im Zeitraffer in `sek` Sekunden, die Uhr oben wird golden; im Hintergrund (anderer Trupp) dauert sie ihre `min`
  in normaler Zeit und profitiert von jedem Zeitraffer. Was im Gespräch, am Punkt oder mit einem Ding passiert, bekommt `dauert: <Minuten>` (an der
  Gesprächsoption, egal wie der Würfel fällt, oder in einer Wirkung). Essen und Trinken rechnet `verzehr` in `kern.js` aus der Wirkung: Hauptgang 30,
  Teller 20, Kleinigkeit 12, Getränk 10, Kauf 3, vom Buffet holen 2; `dauert` am Posten oder an der Karte geht vor. Nie `dauert` an etwas, das selbst eine
  Aktivität startet. Der Zeitraffer hält kurz vor Tagesende. Was während einer Aktivität los war (Aufguss), gilt an ihrem Ende als `ereignis`.
  Dieselbe Aktivität macht immer nur ein Trupp, außer sie merkt sich ihren Platz (`merke`). Test: `test/ibiza-welt/dauer.test.mjs`.
- **`dauer`:** bleiben, bis der Balken voll ist (weggehen bricht ab). Die Gruppe ist dabei zu sehen (Baustein 20): `platz` setzt sie
  auf die freien Plätze dieser Art neben der Stelle, `im: 'wasser'` ins Becken, `haltung` (`sitzt`, `liegt`, `schwimmt`, `steht`)
  überschreibt. `ort` darf `'@zimmer'` sein. `kostet` wird beim Start genommen.
- **`dauer` mit `bis: '<ereignis>'`** (Vorstellung): bleibt bis zum Ende des Ereignisses, `tempo` lässt die eigene Uhr schneller laufen, solange kein Gespräch
  offen ist, `ab` ist die Minute des Einstiegs. `szenen: [{ nummer: '<augenblick>', wenn, figur | name + bild | gesicht, rede }]` öffnen je Augenblick
  (`darin`) ein Gespräch, `blick: { karte, at }` richtet die Kamera zur Bühne. Die Wirkung `auftritt: { karte, at, wer }` stellt einen aus der Gruppe
  auf die Bühne, bis die Nummer vorbei ist. Benutzt von Shows, Einlass, Minidisco und Seminar.
- **`anstehen`:** mit `schlange` stellt sich die Gruppe wirklich hinten an und rückt vor (Baustein 15); dran ist sie, wenn niemand
  mehr vor ihr steht und bedient wird. Ohne `schlange`: Wartezeit aus `min`, Andrang und Ruf. Vordrängeln ist ein Würfel: gut =
  `plaetze` nach vorn (ohne Schlange: sofort dran), schlecht = zurück ans Ende. Danach `dran` (ein `tun`).
- **`weg`:** etwas von A nach B bringen, über Karten und Türen hinweg; die Karte bleibt bedienbar. Kommt eine Figur mit einem der
  `waechter`-Tags näher als `r` Felder, ist man erwischt (die Runden des Personals entscheiden, wann es klappt). `ziel` ist ein Ort
  oder ein Verweis (`'@zimmer'`). `traegt: { form, farbe }` zeigt, was die Gruppe schleppt, `tempo` bremst sie. `sek` = Frist.
- **`platz`:** jeder freie Platz dieser Art am Ort wird antippbar (nicht, solange ein Statist darauf ist). Belegt ist er durch eine Figur (sie sitzt oder
  liegt dort: `besetzt`; nur ihr Ding liegt dort: `reserviert`), durch den anderen Spieler (`teilen` = Online-Art) oder durch einen
  selbst. `kostet` kommt beim Freigeben zurück (`zurueck: false` schaltet das ab). `nutzen: '<dauer-aktivität>'` bietet am eigenen
  Platz einen Knopf (Hinlegen): Die Gruppe liegt auf dem Platz und den Nachbarplätzen. `verdraengen`: liegt nur das Ding einer Figur
  dort, kann man es wegräumen (Würfel mit `chance`; `k.f` ist die Figur); klappt es, gehört der Platz der Gruppe, und die Figur steht
  später daneben. Hat das Ding `legt.nimm`, bietet das Blatt zusätzlich „Einstecken“.
- Mitmachen mit Auswahl und Würfel (Bingo, Bogenschießen, Wassergymnastik) ist ein Gespräch mit `chance` an einem Punkt oder einer
  Figur; die Stempelkarte ist eine Sammlung.

### (10) Missions-Startpunkte (zweite Welle)

```js
starts: [{ id: 'missionen-buffet', mission: 'iw-buffet', name: 'Buffet um sechs', text: '…', ort: 'la-sal-terrasse', platz: 'tisch', i: 0,   // oder at / figur: 'familie-hildegard'
  wenn: { zeit: ['05:30', '10:30'] }, sperre: '…', sats: 4000, again: 400, wirkung: { ruf: { familie: 3 } }, tagebuch: '…' }],
quest: { missions: [{ id: 'iw-buffet', … }], enemies: { 'iw-kellner': { … } }, themes: { 'iw-buffet': { … } } },   // Datenform: docs/jahr-2027.md (3)
```
An der Stelle steht eine Markierung (mit `figur` über der Figur, die Mission ist dann eine Option im Gespräch). Antippen zeigt Name,
Text und Belohnung; „Los“ startet die Mission mit der Reisegruppe (Missionen mit `solo` mit dem stärksten eigenen Exemplar). Danach
steht man wieder an derselben Stelle, der Rahmen bucht: `sats` beim ersten Erfolg, `again` (Vorgabe 10 %) bei jedem weiteren,
`wirkung`, Tagebuch. Geschafft = Bedingung `mission: '<start>'`. Alle elf Missionen, der Haken `mission.regie` und die Merker: Abschnitt „Missionen“.

### (11) Spielstand und Online-Welt

- `save.ibiza` gehört dem Rahmen (`cleanStand` prüft ihn bei jedem Öffnen; alte, kaputte und bearbeitete Stände ergeben immer einen
  gültigen Stand). Pakete speichern über Wirkungen (Merker `flag`, Gedächtnis, Zähler, Sammlungen) oder im eigenen Teil
  `k.s.pakete[<paket>]`, den `clean(raw)` des Pakets prüft (`raw` kann alles sein).
- Online: `online: { kinds: { 'ibiza-liege': platzArt({ orte: ['pool-palace'], max: 6 * 3600_000 }) } }` (`import { platzArt } from '../kern.js'`):
  fertige Art für geteilte Plätze (wer zuerst kommt, hat ihn, bis die Zeit um ist; der Besitzer gibt mit `bis: 0` frei; `bis` in
  echter Zeit). Eigene Art: `{ clean(d) → d | null, apply(fach, { id, t, d }, { players }) }` wie in `docs/jahr-2027.md` (9). Der
  Rahmen sendet beim Reservieren und liest das Fach höchstens alle zwei Sekunden. Jede Nachricht kostet ntfy-Kontingent: selten
  senden. Lokal ist die Online-Welt aus; nie ins echte Topic testen.
- Eigene Logik, die sich nicht als Daten sagen lässt: `on: { tag(k) (neuer Urlaubstag), ort(k, ort) (Spieler betritt einen Ort),
  minute(k) (jede Urlaubsminute), phase(k, { neu, alt }) (Wechsel der Tagesphase) }`, dazu Funktionen als Bedingung, Wirkung und Text.

### (12) Figuren reagieren von sich aus

```js
nah: [   // an der Figur. Kommt die Gruppe näher als r Felder, reagiert sie mit dem ersten Eintrag, der gilt und noch nicht verbraucht ist.
  { wenn: { traegt: { tag: 'sonnenschutz' } }, r: 3, sagt: 'Der Hut steht dir. Endlich.', einmal: 'tag', wirkung: { laune: 2 } },   // einmal: 'tag' (Vorgabe) | 'immer' | 'besuch'
  { wenn: { zustand: 'betrunken' }, sagt: 'Jetzt ist aber gut.' },
  { wenn: { hat: 'liegen-broetchen' }, r: 5, kommt: true, sagt: 'Miau.', einmal: 'besuch' },     // kommt zur Gruppe (bleibt: Sekunden, Vorgabe 8)
  { r: 2.5, flieht: 6, einmal: 'besuch' },                                                         // läuft 6 Felder weg
  { r: 3, sagt: ['Junge!', 'Da bist du ja.'], einmal: 'besuch' },
],
plausch: [   // Figuren, die beieinander stehen (weniger als 3 Felder), reden miteinander, wenn die Gruppe in der Nähe ist: Zeilen abwechselnd
  ['Hast du die Liegen gesehen?', 'Alle weg. Seit sechs.'],
  { wenn: { wetter: 'regen' }, zeilen: ['Das zieht gleich vorbei.', 'Das sagst du seit Dienstag.'] },
  { mit: 'laden-olga', zeilen: ['Olga, wie spät?', 'Zu spät.'] },   // antwortet nur diese Figur, auch wenn ein anderer näher steht (im Umkreis von 9 Feldern um die Gruppe)
],
```
Die Sprechblase steht über der Figur, sie schaut zur Gruppe. `wenn` darf alles fragen (Kleidung, Zustand, Tasche, Ruf, Gedächtnis,
`bei`, `tut`, Team). `einmal: 'besuch'` = jedes Mal, wenn man neu herankommt. Der Gesprächspartner beim Plausch ist die nächste
Figur daneben (mit `mit` oder `zusammen` ist das die Begleitung). Die eigenen Rüther kommentieren über `sprueche` (Baustein 4).

### (13) Bedienung

Oben links: Wochentag, Urlaubszeit, Phase bzw. Themenabend (oder rot, was gerade ungeplant los ist), Wetter, der nächste Programmpunkt, Ort (im
Fahrzeug mit dessen Namen und dem Knopf „Aussteigen“), die zwei wichtigsten Zustände und die Zahl der übrigen. Unten: Heute (Programm, Warten),
Plan, Umschauen, Tasche (Dinge benutzen, Kleidung an und aus, Bändchen), Mehr (Tagebuch, Album, Befinden, Abreisen, Test). Näheres: „Bedienung und
Spielfluss“. Gespräch, Karte, Aktivität, Platz, Fahrzeug und Mission erscheinen als Blatt unten. Pakete bauen
keine eigene Oberfläche; fehlt etwas, Notausgang (unten). Eigene CSS nur für eigene Bilder: `css/ibiza/<paket>.css`, Klassen
`.iw-<paket>-…`.

### (14) Effekte im Bild und Töne

```js
effekt: { art: 'fliegt', ort: 'xtra-time', was: 'krug', farbe: '#F2C94C', n: 8, r: 3, ms: 2600, ton: 'win' }   // Wirkung; auch eine Liste
```
| `art` | was man sieht | Felder |
|---|---|---|
| `fliegt` | n Dinge fliegen im Bogen bis r Felder weit und bleiben kurz liegen (Bier beim Tor, Brautstrauß, Bälle) | `was` (Ding-Form), `farbe`, `n`, `r`, `pfuetze: false` |
| `spritzt` | n Tropfen stieben auseinander | `farbe`, `n`, `r` |
| `steigt` | n Zeichen steigen auf | `was`: `rauch`, `herz`, `note`, `stern`, `z` oder eine Ding-Form; `farbe`, `n` |
| `jubelt` | alle Figuren im Umkreis r springen, Arme hoch | `r` (Vorgabe 6), `ms` |
| `ruft` | ein Text steht über der Stelle | `text`, `ms` |
| `blitzt` | das ganze Bild blitzt (Kamera, Gewitter) | `farbe`, `ms` |
| `blende` | das Bild wird kurz dunkel (Schlafen, Stromausfall) | `farbe`, `ms` |
| `bebt` | das Bild wackelt | `ms` |

Stelle: `ort` (+ `platz`, `i`, `was`) · `at` (+ `karte`) · `bei: '<figur>'` · `gruppe: true`. Ohne Angabe dort, wo es passiert (bei der
angesprochenen Figur, an der angetippten Stelle), sonst bei der Gruppe. Zu sehen ist ein Effekt nur auf der Karte, auf der er
stattfindet. Auslösen kann ihn alles, was eine Wirkung hat: Ereignis, Augenblick, Ansage, Gespräch, Posten, Aktivität, Ding, `nah`.

`ton: 'alarm'` spielt einen Ton aus `js/audio.js` (`tap`, `hit`, `special`, `warn`, `win`, `lose`, `throw`, `catch`, `levelup`,
`quest`, `click`, `coin`, `wave`, `step`, `alarm`, `steal`, `gas`, `bells`, `pfeifen`, `knall`, `glas`) oder eigene Töne als Daten:
`ton: [{ f: 523, t: 0.1 }, { f: 784, f2: 392, type: 'sine', t: 0.2 }]`.

### (15) Schlangen

```js
schlangen: { 'gastro-la-sal': { kopf: { ort: 'haus-personal', platz: 'tuer', was: 'la-sal' }, ort: 'la-sal-terrasse', ab: '07:00', takt: 2, richtung: [0, 1], laenge: 14, abstand: 0.9 } },
```
- `kopf` = Stelle, an der bedient wird (`ort` + `platz` + `i`/`was` oder `at` + `karte`). Die Stellplätze laufen von dort weg, in
  `richtung` (ohne: dorthin, wo am meisten Platz ist), an Hindernissen biegt die Schlange ab. `ort` = Ort, zu dem sie zählt
  (Andrang, `bei`, und für die Aktivität `anstehen`).
- `ab`: ab wann bedient wird (`'07:00'`, ein Zeitraum oder mehrere; ohne: immer). `takt`: alle so viele Urlaubsminuten ist die
  Nächste dran.
- **Figuren** stehen mit dem Planeintrag `{ von, schlange: '<id>' }` an. Wer früher kommt, steht weiter vorn; alle rücken auf, wenn
  vorn jemand geht. Wer dran war, geht weiter zu seinem **nächsten Planeintrag** (auch wenn dessen Zeit noch nicht oder schon lange
  gekommen ist); ruft der übernächste Eintrag, gibt sie auf. Der Eintrag nach der Schlange ist also das, wofür sie ansteht.
- **Die Gruppe** stellt sich mit der Aktivität `anstehen` (`schlange: '<id>'`) hinten an, steht sichtbar in der Reihe, rückt vor und
  ist dran, wenn niemand mehr vor ihr steht und bedient wird. Wer nach ihr kommt, steht hinter ihr. Vordrängeln: Baustein 9.

### (16) Fahrzeuge (auch auf dem Wasser)

```js
fahrzeuge: {
  'strand-tretboot': { name: 'Tretboot', ort: 'wassersport', platz: 'boot', was: 'tretboot', auf: 'wasser', tempo: 0.8, text: 'Zwei Sitze, vier Pedale.',
    zeichne: { form: 'tretboot', farbe: '#F2C94C' }, wenn: { wetter: 'schoen' }, sperre: 'Bei dem Wetter bleibt das Boot am Strand.', kostet: { sats: 200 }, pleite: '…',
    ein: { tagebuch: 'Tretboot gemietet.', laune: 5 }, aus: { effekt: { art: 'spritzt', gruppe: true } }, zurueck: { sats: 100, sagt: 'Pfand zurück.' } },
  'zimmer-caddy': { name: 'Golfwagen', ort: 'vorfahrt-palace', platz: 'geraet', was: 'caddy', auf: 'land', tempo: 1.8, zeichne: { form: 'caddy' }, knopf: 'Losfahren' },
},
```
Das Fahrzeug steht an seiner Stelle (`ort` + `platz` + `was`/`i` oder `at` + `karte`) und ist antippbar: Blatt mit `text`, Preis und
Knopf. Einsteigen: Die Gruppe sitzt im Fahrzeug (es ist unter ihr zu sehen), `tempo` gilt. **`auf: 'wasser'`**: Das Boot wird ins
nächste Wasser geschoben, befahrbar sind nur Wasserfelder (Meer, Becken); aussteigen geht nur am Ufer (Knopf „Aussteigen“ oder Tipp
aufs Land). **`auf: 'land'`**: fährt, wo man gehen kann. Beim Aussteigen bleibt das Fahrzeug stehen, wo man es lässt (bis zum
nächsten Urlaubstag), und lässt sich dort wieder besteigen; nahe seiner Stelle abgegeben gilt `zurueck`. Wirkungen: `ein`, `aus`,
`zurueck`. Formen: `tretboot`, `kajak`, `caddy`, `matratze`, `wagen`, oder `zeichne.bild`. Was an Bord gilt, sagen Bedingungen mit
`fahrzeug` (Erholung über `umwelt`, Motive nur vom Wasser aus, Figuren, die einem zurufen). Durch Türen und in Missionen nimmt man es
nicht mit. Steht das Fahrzeug in einer Nische, in die man nicht hineinlaufen kann, sagt `reich: 4`, von wie vielen Feldern aus man es
erreicht (sonst 2,3).

### (17) Wachen: gesehen und erwischt, auch ohne Aktivität

```js
wachen: [{ id: 'entdecken-aufsicht', tags: ['security', 'putzkolonne'], orte: ['tag:verboten'], ausser: { traegt: { tag: 'kittel' } }, wenn: { nicht: { ereignis: 'weltlauf-feueralarm' } },
  r: 6, frist: 1.5, pause: 20, ruft: 'Halt! Nur für Personal.',
  folge: { wirkung: { ruf: { personal: -2 } }, rede: [{ sagt: 'Hier haben Gäste nichts verloren.', wahl: [
    { text: 'Ich suche das Fundbüro.', chance: { basis: 0.3, ruf: { personal: 0.05 }, zustand: { betrunken: -0.2 } },
      gut: { sagt: 'Dritte Tür. Aber zügig.', wirkung: { einmal: 'entdecken-geduldet' } }, schlecht: { sagt: '…', wirkung: { versetze: { ort: 'lobby-palace.rezeption', platz: 'theke' } } } },
    { text: 'Schon gut, ich gehe.', wirkung: { versetze: { ort: 'lobby-palace.rezeption', platz: 'theke' } } }] }] } }],
```
Figuren mit einem der `tags` (an der Figur oder am Planeintrag; oder `figur: '<id>'`) passen auf. Ist die Gruppe in einem der `orte`
(und gilt `wenn`, und gilt `ausser` nicht) und sieht eine solche Figur sie (näher als `r` Felder, keine Wand dazwischen), erscheint
über ihr ein Fragezeichen und die `frist` (Sekunden) läuft; aus dem Blick gehen lässt sie wieder ablaufen. Danach ist man erwischt:
Die Figur kommt her (`ruft` als Sprechblase), `folge.wirkung` läuft, dann `folge.rede` als Gespräch mit ihr (Ausrede mit Würfel,
Bestechen, Gehen) oder nur `folge.sagt`. Hinausleiten ist die Wirkung `versetze`. `pause` = Sekunden Ruhe danach. Ohne `orte` gilt
die Regel überall (dann entscheidet `wenn`: Security bringt Volltrunkene aus der Lobby, Kellner sehen das Brötchen in der Hand).
**`nebenbei: true`** (will nur etwas fragen) öffnet nie von selbst ein Blatt: Die Figur ruft (`ruft`, höchstens 60 Zeichen), kommt herüber und wartet 14 Sekunden.
Erst wer sie antippt, bekommt `folge.wirkung` und `folge.rede`; danach bietet sie es im Gespräch noch als „Was wolltest du?“ an. Jede fragt höchstens
einmal am Tag, nie in den ersten 8 Sekunden auf einer Karte, 45 Sekunden Abstand zwischen zwei Anliegen, 5 nach einem Blatt. `folge.ruf` läuft
schon beim Rufen (Zähler). Zwischenfälle in Schlangen gehen denselben Weg (Knopf „Antworten“). Ausgenommen: ernste Wachen und die Ankunft. Test: `ungefragt.test.mjs`.
Der Rahmen zählt `erwischt` und `wache:<id>` (nicht bei `nebenbei: true`). Verstecken hinter Wänden wirkt wirklich (Sichtlinie), Möbel verdecken nicht.

**Jemand kommt herein: `besuch`.** Die Wirkung `besuch: { figur, tut, als, runde: [[x, y], …], danach }` holt eine Figur sichtbar durch die Tür der jetzigen Karte (nur bei diesem Spieler), sie geht
die Stellen ab (immer zur nächsten) und wieder hinaus; `besuch: { figur, ruft, rede }` = sie kommt zur Gruppe und spricht. So arbeitet der Nachtwächter (`weltlauf/schluss.js`): Wer in ein
geschlossenes Haus einsteigt, bleibt drin, bis ihn jemand vom Haus wirklich sieht (Wache `weltlauf-eingestiegen`). Erste Runde nach acht Minuten, dann alle zwanzig; im Versteck (`VERSTECK`)
findet er einen selten. Niemand wird ohne sichtbare Figur hinausgeworfen (Sebi, 28.12.2026). Der Lichtkegel ist `bild/nachtwache.js`. Tests: `schluss.test.mjs`.
`besuch: { …, frei: true }` kommt nur, wenn gerade nichts läuft und nichts offen ist (der Rufer versucht es später wieder). Führt keine Tür der Karte nach `out` (Park), nimmt sie die nächste. Ist die Tür weit weg, sieht man die letzten sechs Felder des Wegs.

### (18) Bildschirme

```js
{ id: 'gastro-schirm', ort: 'xtra-time', platz: 'bildschirm', jede: true, name: 'Bildschirm',
  schirm: [{ wenn: { ereignis: 'gastro-spiel' }, zeigt: 'fussball', text: 'Es läuft Fußball. Laut.' }, { wenn: { ereignis: 'weltlauf-stromausfall' }, zeigt: 'aus' }, { zeigt: 'nachrichten', text: '…' }] },
```
Ein Punkt mit `schirm` zeichnet an seiner Stelle einen laufenden Bildschirm; der erste Eintrag, dessen `wenn` gilt, läuft. `zeigt`:
`fussball`, `nachrichten`, `musik`, `kurs`, `rauschen`, `text` (mit `farbe`), `aus`. Antippen zeigt `text` (oder `tun`/`rede`, wenn
angegeben). 17 Stellen `bildschirm` gibt es im Verzeichnis (Xtra Time, Fitnessraum, Kongress, Zimmer …).

### (19) Geräuschkulisse je Ort

```js
orte: { 'tag:strand': { klang: [{ rauschen: { laut: 0.5, tief: 700, welle: 0.2 } }] },                                  // Meer: tiefes Rauschen, das an- und abschwillt
        'the-stage': { klang: [{ wenn: { ereignis: 'strand-show' }, musik: { bpm: 120, noten: [60, 64, 67, 72, 67, 64], form: 'square', laut: 0.4 }, rauschen: { laut: 0.3, tief: 2000 } }] } },
```
Der erste Eintrag des kleinsten Orts, in dem die Gruppe steht und dessen `wenn` gilt, läuft. `rauschen: { laut: 0..1, tief: Hz
(Tiefpass), hoch: Hz (Hochpass), welle: Hz }` (Meer, Stimmengewirr, Küche, Lüftung) und/oder `musik: { bpm, noten: [MIDI-Nummer | 0 =
Pause | [mehrere]], form: 'triangle' | 'square' | 'sine' | 'sawtooth', laut, oktave }` (eine kleine Tonfolge in Schleife). Alles
synthetisch (`js/audio.js`), keine Dateien, folgt der Ton-Einstellung und der Klangfarbe der Zustände (dumpf im Kater).

### (20) Die Gruppe ist zu sehen bei dem, was sie tut

- **Sitzen, liegen, schwimmen:** Aktivität `dauer` mit `platz`, `haltung` oder `im: 'wasser'`; Karte mit `platz` (am Tresen, am
  Tisch); eigene Liege mit `nutzen`. Die Gruppe nimmt die freien Plätze neben der Stelle (nie die eines anwesenden Statisten, nie die einer Figur), das
  echte Gesicht bleibt, dazu Körper bzw. Wasser; liegend ist es gedreht. Danach steht sie wieder, wo sie herkam.
- **Anstehen:** in der Schlange an ihrem Platz (Baustein 15). **Fahren:** im Fahrzeug (16). **Tragen:** Kleidungsplatz `hand` (Teller,
  Koffer; Baustein 6) und `traegt` an der Aktivität `weg` (9).
- **Zu dritt:** Jede Figur der Gruppe bekommt ihren eigenen Platz; reichen die Plätze nicht, rücken die übrigen daneben. `pose.wer` hält fest, wer
  welchen Platz hat: Steht einer auf und geht allein, bleiben die anderen liegen. Zwei Trupps nehmen nie denselben Platz.

### (21) Tageslicht, Himmel, Zimmer

- **Tag und Nacht (`licht.js`):** Sonnenaufgang 06:20 aus dem Meer, Untergang 20:12 hinter den Hügeln am Salzsee. Drei Schichten: eine Lichtkarte
  (ein Punkt je 8 Bildschirmpixel, `mix-blend-mode: multiply`; tagsüber aus), die hellen Punkte über den Kronen (Laternen, Lichterketten, Lichtstraße auf
  dem Meer) und ein Himmelsstreifen am oberen Rand mit Sonne, Mond, Sternen und Wolken, solange die Sonne auf- oder untergeht und in der Nacht.
  Laternen, Terrassen, Bühne, Wandlampen und Schwimmbecken leuchten; die Stellen leiten sich aus Ortsverzeichnis und Feldraster ab. Regen macht alles
  trüb, `ohneStrom: true` an einem Ereignis löscht die Lampen, `schnuppen: true` lässt Sternschnuppen fallen.
  Innen je Raum `orte: { '<raum>': { licht: 0..1 } }` (Vorgabe 0,45; Grundpaket: Lobby und Fitnessraum 0,6, Zentropia 0,3, Kongress 0,2,
  Personalbereich 0): so viel Himmel fällt herein, abends brennen warme Lampen. `frei: true` = unter freiem Himmel (das Dach der Lobby): Licht wie
  draußen, Regen im Bild, `draussen` gilt.
- **Zimmer:** Jedes Zimmer ist ein Bereich seines Flügels mit eigener Tür (`kind: 'zimmer'`). Zugangsregeln mit `dicht: true` halten
  die Gruppe draußen (Beispiel in Baustein 3). Das eigene Zimmer steht im Merker `zimmer` (`'@zimmer'`), die Zimmerkarte ist das
  Grundding `zimmerkarte`. Zuhause wird es durch Inhalte: Punkte mit `ort: '@zimmer'` (Bett mit `schlafe`, Minibar als Karte, Safe als
  Gespräch mit `flag: { 'zimmer-safe': '+500' }`, Balkon), `weg` mit `ziel: '@zimmer'`, `versetze: { ort: '@zimmer' }` (Aufzug).

### (22) Statisten der Kulisse und Regen draußen

- **Wer:** 3.086 Personen aus `js/quest/ibiza-leute.gen.js` (`tools/ibiza/leute.py`), dieselben an denselben Plätzen wie früher im Bild. Gebacken
  wird menschenleer. `js/quest/ibiza-leute.js` malt sie (auch in Missionen und in der Vorschau), `js/ibiza/leute.js` sagt, wer da ist.
- **Wann:** `regel(L, …)`: Öffnungszeit des Orts (Gäste bis 25 Minuten nach dem Öffnen und bis 20 vor Schluss, Personal eher und länger),
  Auslastung über den Tag (`KURVE`), Show, Wetter, Feueralarm, Poolsperrung, Sandsturm, Magen. Alles aus Uhr und Seed, für beide Spieler gleich.
  Zwischendurch steht jeder mal auf; wer dann kommt, sieht anders aus. Die Schwimmer und Spaziergänger von `ibiza-life.js` laufen im selben Takt.
- **Im Bild:** Kopf drehen, trinken, reden, sich umdrehen, lesen, aufsitzen. Wer geht oder kommt, läuft zur nächsten Tür; wer nicht im Bild
  war, ist einfach da oder fort. Gelaufen wird nur, wenn sich im laufenden Bild etwas ändert: Beim Betreten, nach einem Zeitsprung und beim Warten im
  Zeitraffer (`sprung` der Regel zählt hoch) sind alle gleich, wo sie hingehören. Ab und zu ruft einer etwas, auf Antippen immer (`RUFE`). Sie sind keine Figuren: kein Gespräch, kein Gedächtnis.
- **Ohne Welt** (Missionen, Vorschau) sind alle da, bis Regen (draußen) oder Wasser sie vertreibt.
- **Regen:** Statisten rennen mit Handtuch über dem Kopf zur nächsten Tür oder unter das Dach der nächsten Poolbar und warten dort; steigt das
  Wasser, gehen sie ins Haus. Ein paar bleiben stur unterm Schirm liegen. Figuren rennen ebenso los (`eilt`), drei von zehn haben einen Schirm (`maleSchutz`).
- **`wetter(von, draussen, drinnen)`** in `gaeste/bau.js` lässt bei Regen die Hälfte einer Gruppe draußen unter dem nächsten Dach (Schirm, Poolbar,
  Pergola), bei Flut ein Sechstel stehend an der Theke. `unter: 0..1` im Eintrag für draußen ändert den Anteil. Neu für alle: `teil: 0.4` am
  Planeintrag = gilt nur für diesen Anteil der Gruppe (bei `zusammen` ganz oder gar nicht); `{ wetter: 'gewitter' }` = Starkregen mit Blitz.
- **Bei Flut** sitzt, liegt und schwimmt draußen kein Gast des Pakets `gaeste`.

## Die zwölf Pakete vom 25.12.2026

Sebi: „was kann man eig aktuell alles illegales machen? … lass uns davon noch mehr brainstormen“, dann aus der Liste gewählt und „Bauen“. Acht neue
Paketordner, je ein Agent. Punktnummern wie in der Auswahl. **Nicht gewählt und nie vorschlagen:** Familiengruppe auf dem Handy, Wochen-Geschichten je
Rüther, Karten außerhalb des Hotels, wandernde Gerüchte, eigener Laden, Schnitzeljagd-Geheimnis, alles werfen und schubsen, Streiche, Party überall,
Cocktails selbst mischen, Tiere als Komplizen. Das wird auch nicht nebenbei eingebaut.

### Neue Bausteine des Rahmens (alle in `test/ibiza-welt/verfolgung.test.mjs` und `nacht.test.mjs` belegt)

- **Nacht (10).** Der Urlaubstag läuft von 05:30 bis 05:00, `TAG1 = 1740`; `SPERRSTUNDE = 1470` (00:30). Phase `tief` von 00:30 bis 05:00. Zeiten nach
  Mitternacht heißen `'00:30'` … `'04:59'`; das Tagesende ist `'05:00'`, `'05:30'` als Ende gibt es nicht. Figuren gehen um 00:30 von selbst heim und sind ab
  01:15 weg, außer sie haben `nachts: true`, das Merkmal `tier` oder einen Planeintrag ab 00:30. Die Rezeption ist von 23:30 bis 06:00 zu.
- **Tat und Akte (1).** Wirkung `tat: 'Handtuch geklaut'` oder `{ was, schwere: 10, r: 8, zeuge: true | false }`. Jede verbotene Handlung läuft darüber: Sie steht
  in `k.s.akte` (`{ was, tag, min, wer, zeuge, schwere }`, letzte 30). Sieht einer vom Haus zu (Umkreis `r`, mal Verkleidung und Versteck), steigt die Größe
  `fahndung` dessen, der es tat, um `schwere`. Haken `on.tat(k, { was, schwere, zeuge, wer })`. Richtwerte: Kleinigkeit 5, Diebstahl 10 bis 15, Fahrzeug 20, Einbruch 25, Coup 40.
- **Fahndung (1).** Größe `fahndung` (0 bis 100, je Rüther, sinkt 1,2 je Stunde und über Nacht um ein Viertel). Zustände `aufgefallen` ab 15, `gesucht` ab 40,
  `grossfahndung` ab 70 (Wachen sehen weiter). `{ fahndung: -20 }` baut ab.
- **Verfolgung (19).** Wirkung `jagd: { von: 'security', n: 1, ruft: 'Stehen bleiben!', sek: 8, tempo: 1, grund: '…', entkommen: Wirkung, gefasst: Wirkung }`: Wer gerade mit
  der Gruppe spricht, rennt los, dazu die nächsten passenden Figuren. An Wachen: `folge: { jagd: {…}, wirkung: {…} }`. Ohne Gespräch: echte Figuren laufen auf der
  Karte, durch Türen folgen sie, wer nah dran war. Ende: Haken `on.entkommen(k, { grund })` bzw. `on.gefasst(k, { wen, grund, fig })`. Bedingung `jagd: true`. Während der
  Jagd läuft nichts anderes (Aktivität, Warten, Weg, Mission); antippbar sind nur **Punkte mit `jagd: true`**. Wer beim Start schon neben der Gruppe steht
  (Kellner am Tisch, Händler an der Auslage), ruft erst: Je näher, desto später läuft er los, sodass vor 2,5 Sekunden keiner heran ist (`VORSPRUNG` in verfolgung.js).
- **Was dabei hilft.** `hindernis: { r: 1.3, sek: 12, halt: 2.5, ruft: 'Au!', form: 'eimer', farbe }` (fällt um, jeder Verfolger liegt einmal darin). Zustand `versteckt` auf Zeit
  (keiner sieht einen, endet beim Loslaufen; wer dabei gesehen wird, fliegt auf). Gedränge ab fünf Leuten macht unsichtbar. Im Wasser und in der Luft fängt keiner.
- **Festnahme (6).** Wirkung `festnahme: 'Grund'` löst denselben Haken `on.gefasst` ohne Jagd aus. **Nur `fahndung` beantwortet `on.gefasst`** (Verhör, Strafe).
- **Fahrzeuge (5, 14, 22).** Wirkung `steig: '<fahrzeug>'` setzt die Gruppe sofort hinein, wo sie steht (ohne Preis und Bedingung), `steig: false` holt sie heraus. `auf: 'luft'` fliegt
  über alles (landet auf dem nächsten freien Feld), `schwimmt: true` (mit `auf: 'wasser'`, `zeichne: { form: 'keins' }`): Tipp ins Wasser genügt. `weg: true`: hinterher ist es
  verschwunden. `zeichne` darf eine Liste mit `wenn` sein. `k.s.fzg['<id>'] = { tag, karte, x, y, bis: <Tag>, art: 'pool' }`: bleibt bis zu diesem Tag dort liegen. Neue Formen:
  `roller`, `waeschewagen`, `tablett`, `schirm`, `keins`. Fahrzeuge schneller als 1,15 verfolgt die Security im Golfwagen.
- **Ereignis selbst auslösen (18).** Wirkung `loese: '<ereignis>'` oder `{ '<ereignis>': Minuten }`, Ende `loeseAus`. Läuft nur in der eigenen Welt, sofort, mit Ansage und
  Tagesplan-Bedingungen (`ereignis: …`) wie ein geplantes; seine eigene `wenn` wird nicht gefragt. Wer nur so entstehen soll: `chance: 0`.
- **Ein Stück Schlaf:** `schlafe: { um: '03:00', heute: true }` springt in derselben Nacht vor (Wecker).
- **Drei neue Räume** am Personalgang (ausgedacht, `tools/ibiza/rooms_d.py`): `personal.security` (Plätze `personal` mit `wache`, Bank und Tisch `sitz`, `spind`, `bildschirm`),
  `personal.vernehmung` (`sitz` am Tisch, `personal` mit `verhoer`), `personal.direktion` (`safe`, `personal` mit `direktor`, `theke`).

### Dazugekommen beim Bauen (Notausgang-Blöcke der Pakete, für alle benutzbar)

| Baustein | Wo | Wirkung |
|---|---|---|
| `einlass: [Bedingung …]` an `orte` | `kern.js` (gegner) | wer eine erfüllt, kommt trotz `zugang` hinein |
| `anhang: [{ tags, tag: [Planeintrag] }]` | `kern.js`, `figuren.js` (gegner, chaos) | Planeinträge für fremde Figuren. Mit eigenem `von` normaler Eintrag vor den eigenen, ohne `von` geht er vor, solange `wenn` gilt; `at: [[x, y], …]` vergibt feste Felder |
| `engpaesse: [{ wenn, trifft, grund }]` | `kern.js` (chaos) | Posten stehen auf jeder Karte, sind aber aus |
| Ereignis: `ort`, `sturm`, `still`, `leert` | `uhr.js`, `wind.js`, `wege.js`, `leute.js` | Ort im Tagesprogramm · Windstufe 3, solange es läuft · keine Durchsage · in diesem Becken schwimmt niemand |
| `auswege(ort, z, k)` am Paket | `wege.js` (nachts) | eigene Wege im Gespräch an einer verschlossenen Tür |
| `versetze: { karte, at, fest: true }` · `jagd: false` | `welt.js` (fahrt) | genau dorthin, auch hinter eine verschlossene Tür · abgehängt |
| Fahrzeug: `tun`, `jagd: true`, `verdeckt: true` | `welt.js`, `verfolgung.js` (fahrt) | Blatt statt „Einsteigen“ · in der Jagd antippbar · das Versteck fährt mit |
| Zustand: `verraet: <Felder>` | `verfolgung.js` (fahndung) | wer so nah sucht, findet auch Versteckte |
| `male(canvas)` an der Quelle eines Gesprächs | `ui.js` (fahndung) | malt das Bild im Blatt selbst |

Mehrere Pakete zusammen prüft `test/ibiza-welt/kette.test.mjs`. Der Spielstand flacht ab (`langlauf`): rund 70.000 Zeichen am 14. Urlaubstag (gemessen 71.100 und 69.000, erlaubt 90.000). Vor der Runde vom 26.12.2026 (dreizehn Pakete, vier Karten weniger) waren es
55.000 am 14. und 78.000 am 40. Tag; der 40. Tag ist seither nicht neu gemessen.
Neues Gemerktes braucht eine Obergrenze oder ein Ablaufdatum. Alles Weitere steht je Paket in `docs/ibiza/<paket>.md`.

### Kennungen zwischen den Paketen

| Was | Kennung | Wer baut es |
|---|---|---|
| Beute | jedes gestohlene Ding: `tags: ['diebesgut']`, `hehler: <Grundpreis in Sats>` | jedes Paket für sich |
| Ankauf | Micha kauft alles mit `diebesgut`; Tagespreis `markt` | `markt` |
| Beschlagnahme | nimmt beim Verhör alles mit `diebesgut` | `fahndung` |
| Rollenkleidung | Tags `rolle-koch`, `rolle-bademeister`, `rolle-arzt`, `rolle-animateur`, `rolle-inspektor`; Dinge `rollen-koch` … | `rollen` |
| Fahrzeuge | `fahrt-golfwagen`, `fahrt-tretboot`, `fahrt-roller`, `fahrt-waeschewagen`, `fahrt-schwimmen`; `chaos-schirm`, `chaos-tablett` | `fahrt`, `chaos` |
| Ereignisse | vorhanden: `weltlauf-stromausfall`, `weltlauf-feueralarm`; neu: `chaos-kueche-zu`, `chaos-bier-leer`, `chaos-aufstand`, `chaos-sturm`; `markt-razzia`; `nachts-party` | `chaos`, `markt`, `nachts` |
| Coup | Dinge `coup-schichtplan`, `coup-schluessel`, `coup-kassette`, `coup-goldband`; Merker `coup-schritt`, Zähler `coup-gelungen` | `coup` |
| Gefälschte Bändchen | Ding `markt-goldband` (Wirkung `band: 'gold'`, kann auffliegen) | `markt` |
| Verstecke, Hindernisse | Punkte mit `jagd: true`, Zustand `versteckt`, Wirkung `hindernis` | `fahndung` (überall), andere an ihren Orten |
| Haft | Merker `fahndung-haft` (Rüther-Liste), Zustand `fahndung-kaution`, Aktivität `fahndung-sozialstunden` | `fahndung` |
| Schmuggler | Figuren `nachts-schmuggler`, Ding `nachts-kiste` (Tag `diebesgut`) | `nachts` |
| Geiselhandtasche | Ding `gegner-handtasche` | `gegner` |
| Online-Art | `ibiza-gegner` | `gegner` |

### Wer was baut

- **`fahndung` (1, 6, 19).** Security, die einen Gesuchten sieht, rennt los (ab 40 einer, ab 70 drei). Schlechtes Phantombild an der Rezeption aus dem echten Gesicht des Gesuchten,
  mit Möglichkeiten (abreißen, Schnurrbart dazu, Belohnung). Gegenüberstellung in der Lobby: Viktor, Micha, Christian nebeneinander, ein Rentner zeigt auf den Falschen. Verhör im
  Vernehmungszimmer: zwei werden getrennt befragt, schweigen oder verpfeifen (Folge hängt an beiden). Danach Kaution, Sozialstunden (Liegen schrubben …) oder Flucht durch die Wäscherei.
  Verstecke und umkippbare Putzwagen im ganzen Resort. „Rennen!“ in `entdecken/ecken.js` wird vom Würfel zur Jagd. Bewachung, Inhalt und Fotomotiv für die drei neuen Räume. Darf
  dafür `js/ibiza/entdecken/{ecken,aufhalten,rezeption,motive}.js` und deren Tests ändern (sonst niemand).
- **`coup` (2).** Über mehrere Urlaubstage: Schichtplan, Schlüssel, Kittel, Fluchtweg besorgen, je auf mindestens zwei Arten. Rollen: Hildegard lenkt ab, Micha schaltet die Kamera ab,
  Viktor passt nicht in den Speiseaufzug. Beute: Kassette mit goldenen Bändchen aus dem Tresor der Direktion. Ein selbst ausgelöster Stromausfall ist eine Ablenkung. Mit Nachspiel.
- **`markt` (3).** Micha kauft Diebesgut, Preise wechseln täglich. Morgens zehn Liegen reservieren und ab zehn stundenweise vermieten. Goldene Bändchen in Serie fälschen. Dave führt die
  Konkurrenz. Die Streife macht Razzien.
- **`rollen` (4).** Koch, Bademeister, Arzt, Animateur: verkleiden, Leute wollen etwas, Rolle durchhalten, auffliegen. Christian als Hotelinspektor: Suite und Essen frei, bis der echte kommt.
- **`fahrt` (5, 14).** Golfwagen kurzschließen, Tretboot kapern, im Wäschewagen verschwinden; ein Golfwagen im Pool liegt am nächsten Morgen noch da. Klettern über Balkone, Lüftungsschächte,
  Roller, Schwimmen: Fast jedes Ziel hat einen offiziellen und einen dämlichen Weg.
- **`gegner` (7).** Zwei Spieler gegeneinander: ins Zimmer des anderen einbrechen, Diebesgut unterschieben, anonym melden, Hildegards Handtasche entführen und Lösegeld in Dosenbier verlangen.
- **`nachts` (10).** Nachtschicht, Schlafwandler, Schmuggler am Strand, Party im Personalraum; manches gibt es nur dann, und am nächsten Tag ist man gerädert.
- **`chaos` (18, 22).** Sicherung ziehen, Alarm drücken, Kettenreaktion (Strom weg, Küche zu, alle an der Poolbar, Bier leer, Engländer-Aufstand). Unwetter: mit dem Sonnenschirm abheben, bei
  Flut auf dem Tablett durch die Lobby surfen, Strandgut gehört dem Finder.

**Kette, die am Ende spielbar sein muss:** Tat (jedes Paket) → gesehen → Fahndung → Jagd → Flucht über Balkon (`fahrt`), Golfwagen (`fahrt`), Versteck (`fahndung`) oder Verhör (`fahndung`)
→ Strafe oder Beute an Micha (`markt`). Ein ausgelöster Stromausfall (`chaos`) lenkt beim Coup (`coup`) ab.

## Runde vom 26.12.2026: Ibiza-Stadt, Dächer, Tunnel, Tauchen, Einbruch, Wetten

Sebi: „30, 39, 42. Die karte bitte unglaublich gut, detailliert usw. Und ich will nen ausflug nach Ibiza stadt an den Yachthafen bis zu dieser Festung hoch
auf dem Berg haben. Auch da komplett souvenirshops, restaurants, abends bars usw. Und die map soll unglaublich detailliert, groß, frei und graphisch auf dem
niveau von dem grand palladium sein.“ Das hebt die frühere Absage an „Karten außerhalb des Hotels“ für Ibiza-Stadt auf. **Nicht gewählt und nie vorschlagen:**
Erpressung, Zeugen und Alibis, Falcó ermittelt, selbst schmuggeln, Versicherungsbetrug, Direktor für einen Tag, Reviere, Beschweren als Waffe, Ausnahmetage,
Die Rechnung, große Fahrzeuge, Krämers als Rivalen, Koop-Coup und Kopfgeld. Das wird auch nicht nebenbei eingebaut.

### Karten dieser Runde

| Karte | Was | Bau | Wer |
|---|---|---|---|
| `stadt` | Ibiza-Stadt vom Hafen (unten) bis zur Burg (oben), unter freiem Himmel, 2 m je Feld, mindestens 300 × 260 Felder | `tools/stadt/` (eigene Backstraße nach dem Vorbild `tools/ibiza/`), Bilder `art/ibiza/in-stadt/` | `plan`, dann `bau` und die Viertel |
| `stadt-kathedrale`, `stadt-museum` | Innenräume in Dalt Vila | Raumbaukasten `tools/ibiza/inroom.py` | `altstadt` |
| `stadt-yacht` | Deck und Salon einer Yacht | Raumbaukasten | `hafen` |
| `stadt-club` | Tanzbar im Keller | Raumbaukasten | `nachtleben` |
| `stadt-laden` | großer Souvenirladen | Raumbaukasten | `laeden` |
| `stadt-lokal` | Restaurant von innen | Raumbaukasten | `lokale` |
| `dach` | Dachlandschaft des ganzen Resorts, gleiche Felder wie `out` | `tools/ibiza/dach*.py` | `dach` |
| `tunnel` | Versorgungstunnel unter dem Resort (erfunden) | `tools/ibiza/tunnel*.py` | `tunnel` |
| `meer` | unter Wasser: Meer vor dem Strand und die Becken | `tools/ibiza/meer*.py` | `tauchen` |
| `hinterzimmer` | Wettbüro (erfunden) | Raumbaukasten | `wetten` |

Alle Innenräume der Stadt, der Tunnel und das Hinterzimmer sind erfunden und werden so gemeldet. In der Stadt heißen Sehenswürdigkeiten wie in echt
(Dalt Vila, Portal de ses Taules, Plaça de Vila, Baluard de Santa Llúcia, Kathedrale, Mercat Vell, Vara de Rey); Läden, Lokale, Bars, Clubs und Yachten
bekommen erfundene Namen, keine Marken, keine Logos.

### Rahmen (`rahmen`, vor allen anderen fertig)

- **Zusatzkarten.** Eine Karte außerhalb von `js/quest/ibiza.js` ist eine Datei `js/quest/karten/<id>.gen.js` (Missionsobjekt wie ein Eintrag in `INTERIORS`) und eine Zeile
  im Verzeichnis `js/quest/karten/index.js`. Orte dazu in `js/ibiza/orte/<id>.gen.js` und einer Zeile in `js/ibiza/orte/index.js`; `ORTE` enthält sie. Mehr Dateien fasst ein
  Paket dafür nicht an. Testwelt (`testWelt().view('<id>', x, y)`), Spielstand, Hotelplan, Debug (`__welt.versetze({ karte, at })`) und Bildlader kennen sie.
- **Karten ohne Tür nach draußen.** `stadt`, `dach`, `tunnel`, `meer` hängen nicht am Türnetz. Dorthin führt nur `versetze`. Figuren mit Planeinträgen dort stehen dort, ohne
  den Weg zu laufen; die Reiseplanung sagt, womit man hinkommt, statt eines Wegs. Türen zwischen Zusatzkarten (`enter` in der Legende) gehen in beide Richtungen.
- **Eigenschaften je Karte** (im Missionsobjekt unter `welt`): `frei: true` (Himmel, Tageslicht, Regen, Wind wie draußen), `massstab` (Meter je Feld für Anzeigen), `name`.
- Die genaue Schnittstelle steht gleich darunter: „Zusatzkarten: so geht es“ (gebaut, mit Kleinstbeispiel).

### Zusatzkarten: so geht es

Gebaut und Punkt für Punkt belegt in `test/ibiza-welt/zusatzkarten.test.mjs` (vier Probekarten in `test/ibiza-welt/probe/karten.js`). Derselbe Test prüft **jede**
eingetragene Zusatzkarte und ihre Orte: nach jedem Schreiben `node --test test/ibiza-welt/zusatzkarten.test.mjs` laufen lassen.

**Zwei Seiten: Anlage und Ibiza-Stadt.** `K.fern(karte)` ist wahr für `stadt` und `stadt-*`. Kopfzeile („dann …“), Warteziele, Programm und „Man hört“ zeigen nur
die Seite der Gruppe (`Wege.hier(eintrag, k)`, `wege.js`): Ein Eintrag gehört dorthin, wo sein `ort` liegt, ohne Ort dorthin, wo sein Paket spielt (`STADTPAKETE` in
`wege.js`; ein neues Stadtpaket dort eintragen). Von drüben bleiben die Einträge des Pakets `ausflug` und im Hotel höchstens zwei Hinweise auf die Stadt. Was die Uhr
auf einer Seite meldet und beim Wechsel noch ansteht, verfällt. Die Tagesphase heißt in der Stadt nach der Tageszeit (`Wege.phaseWort`). Eine Wetterlage, die nur auf
der Anlage gilt, schweigt in der Stadt (`weltlauf/flut.js`, `anlage`). Belegt in `test/ibiza-welt/seite.test.mjs`.

**Dateien je Karte `<id>`.** Alle schreibt `tools/ibiza/zusatz.py`, keine von Hand. `js/quest/ibiza.js` und `js/ibiza/orte.gen.js` fasst dafür niemand an.

| Datei | Inhalt |
|---|---|
| `js/quest/karten/<id>.gen.js` | `export default { id: 'ibiza-<id>', name, theme, legend, labels, bake, layouts: [{ gate, map }], welt: { … } }`, sonst wie ein Eintrag in `INTERIORS` |
| `js/ibiza/orte/<id>.gen.js` | `export default { '<id>': { name, map: '<id>', rect, kind, tags, spots }, '<id>.<bereich>': { …, teil: '<id>' } }`, wie in `orte.gen.js` |
| `js/quest/karten/index.js`, `js/ibiza/orte/index.js` | je Karte eine Importzeile und eine Eintragszeile (`.gitattributes`: `merge=union`, beim Zusammenführen bleiben die Zeilen aller Branches stehen) |
| `art/ibiza/in-<id>/` | gebackene Bilder `base-<stufe>-<x>-<y>.webp` (unter den Figuren) und `top-…` (verdeckt sie), 512 Pixel je Stück, 32 Pixel je Feld |

`ORTE` (jeder Import von `orte.gen.js` und `K.ORTE`) enthält die Zusatzorte. Der Ort mit der Kennung der Karte deckt die ganze Karte (`schreibe` legt ihn an, wenn er
fehlt); Bereiche heißen `<id>.<bereich>` mit `teil: '<id>'`, dann gelten Regeln und Stellen des Ganzen auch für sie (Baustein 3). `tools/make_sw.py` nimmt Karten und Orte
mit, die Bilder nicht.

**Felder der Karte.**

- `map`: eine Zeichenkette je Zeile, alle gleich lang. `#` Wand (versperrt die Sicht), `. , : _ = +` begehbar, `W` Wasser, `H` Möbel, `P` Start (2 × 2 Felder, dort setzt
  die Ansicht die Gruppe ab), jedes Zeichen der Legende eine Tür (begehbar). Freie Flecken unter 30 Feldern ohne Tür gelten als zu.
- `legend`: `{ '<zeichen>': { name, enter } }`. `enter: '<id>'` führt auf eine andere Karte, dort an die Tür, die zurück nennt (`enter` mit der eigenen Kennung), sonst an
  ihren Start. `enter: 'back'` führt an die Tür, durch die man kam; wer nicht durch eine Tür kam (versetzt, neu geladen), kommt an die erste Tür einer anderen Karte mit
  `enter: '<id>'` oder nach `welt.tuer`. `enter: 'out:<x>,<y>'` führt auf ein Feld des Resorts. So geht `stadt` → `stadt-kathedrale` → `stadt` ohne weitere Angabe: die
  Stadt nennt die Kathedrale, deren Ausgang ist `back`.
- `theme`: `'ibiza'` = Außenkarte: Türen sind unsichtbar, ein Tipp auf ein Gebäude (zusammenhängende `#`) geht durch dessen nächste Tür; die Tür muss an ein `#` des
  Gebäudes grenzen. Ein Tipp genau auf das Türfeld meint diese Tür. Die Fußmatte liegt nur, wo man durch eine Tür kam (nicht nach `versetze`). `'ibizain'` = Raum mit sichtbaren Türschildern. Vorgabe: `'ibiza'`, wenn `welt.frei`.
- `welt` (alles freiwillig, `{}` genügt):

| Feld | Wirkung |
|---|---|
| `frei: true` | wie draußen: Tageslicht und Nacht mit Himmel, Regen sichtbar und laut, Bedingung `draussen`, Sonne und Nässe der Haut, Wind, Leute eilen bei Regen; nachts leuchten die Stellen `gecko` (Laterne), `tuer`, Theken der Bars, Tische der Terrassen und Plätze und jede zwölfte Mauer am Weg. Hochwasser gibt es nur im Resort |
| `massstab: 2` | Meter je Feld für Anzeigen (Entfernung beim Umschauen und auf dem Plan, Jagd); Vorgabe 1,2 (draußen im Resort 2,5) |
| `name: 'Ibiza-Stadt'` | Ortsname ohne Unterort (`K.kartenName`), Titel des Plans, `place` der Mission |
| `hin`, `zurueck` | ein Satz statt eines Wegs. Eine Karte mit `hin` oder `zurueck` hat **keine Tür nach draußen** (Stadt, Dach, Tunnel, Meer): Wer von woanders hinwill, hört `hin` der Zielkarte („Mit dem Bus vom Kreisel oder dem Boot vom Strand.“), wer von dort wegwill, `zurueck` der eigenen. Räume fragen die Karte vor ihrer Tür |
| `tuer: { karte: 'out', at: [x, y] }` | dorthin führt `back`, wenn keine Tür einer anderen Karte hereinführt (Raum, den man nur über einen Punkt mit `versetze` betritt). Die Karte hängt damit am Türnetz: Figuren und die Gruppe gehen zu Fuß hinein und hinaus |
| `plan: [['<ort>', 'Name', 'haus']]` | Einträge des eigenen Plans (Arten wie im Hotelplan: `haus`, `essen`, `bar`, `baden`, `sport`, `weg`). Auf einer Karte mit `hin`/`zurueck` und in ihren Räumen zeigt „Plan“ deren gebackene Karte mit diesen Orten statt des Hotelplans; gelernt werden sie wie alle Orte (hingehen, Wirkung `kennt`) |

**Kleinstbeispiel**, vollständig (ein Platz unter freiem Himmel mit einem Haus):

```python
# tools/<paket>/bau.py        ausführen: python tools/<paket>/bau.py
import sys; sys.path.insert(0, "tools/ibiza")
import zusatz
from PIL import Image
rows = ["############",
        "#..........#",
        "#..####....#",
        "#..####....#",
        "#...h......#",        # h grenzt an das Haus darüber
        "#......PP..#",
        "#......PP..#",
        "############"]
base = Image.new("RGBA", (len(rows[0]) * 32, len(rows) * 32), (232, 220, 190, 255))      # hier malt die eigene Backstraße
bake = zusatz.backe("beispiel", (base, None))                 # große Karten: zusatz.backe(id, fenster, groesse=(W, H)), fenster(x0, y0, w, h) -> (base, top)
m = zusatz.mission("beispiel", "Beispielplatz", rows, bake=bake, legend={"h": {"name": "Beispielhaus", "enter": "beispiel-haus"}},
                   welt=dict(frei=True, massstab=2, name="Beispielplatz", hin="Mit dem Bus vom Kreisel.", zurueck="Zurück fährt der Bus vom Platz.",
                             plan=[["beispiel.brunnen", "Brunnen", "weg"], ["beispiel-haus", "Beispielhaus", "haus"]]))
zusatz.schreibe("beispiel", m, {"beispiel.brunnen": dict(name="Brunnen", rect=[6, 1, 10, 3], kind="platz", tags=["treffpunkt"], teil="beispiel",
                                                         spots=dict(treff=[[8.5, 2.5]], sitz=[[7.5, 1.5]], gecko=[[9.5, 1.5]]))})
```

```python
# tools/<paket>/raeume.py     ausführen: python tools/ibiza/zusatz.py raum tools/<paket>/raeume.py beispiel-haus
from inroom import Room, Plan          # Raumbaukasten wie tools/ibiza/rooms_d.py (Möbel: infurn.py, infurn2.py)
def haus():
    p = Plan(12, 9); p.exit(5)
    r = Room("Beispielhaus", str(p), floor="wood", wall="cream")
    r.zone("ecke", "Beispielhaus · Ecke", "raum", (1, 1, 5, 4))
    return r
def build(): return {"beispiel-haus": haus}
ART = {"beispiel-haus": ("laden", ["souvenir"])}        # Art und Merkmale des Raum-Orts; WELT = {id: {…}} und THEME = {id: "ibiza"} gehen genauso
```

`raum` backt die Bilder, schreibt Karte und Orte (Bereiche aus `zone`, Plätze aus den Möbeln, wie `tools/ibiza/orte.py` sie für das Resort ableitet) und trägt beide ein.
Auch 120 × 80 Felder gehen (ab 2048 Pixeln Kante kommen gröbere Stufen dazu). Türen eines Raums: `walls={"T": dict(enter="<id>" | "out:<x>,<y>", name="…")}`.

**Benutzen** (Pakete, ohne weitere Rahmendatei):

- Hinbringen: Wirkung `versetze: { ort: 'beispiel.brunnen' }` oder `{ karte: 'beispiel', at: [8, 5] }` (Bus, Boot, Leiter, Luke). Der Spielstand merkt sich Karte und Feld; wer
  neu lädt, steht wieder dort.
- Orte: alles, was Orte kann (Regeln, Punkte, Figuren mit Planeintrag, Aktivitäten, Ereignisse mit `darin`). Figuren mit Einträgen auf einer Karte ohne Tür nach draußen
  stehen dort, ohne den Weg zu laufen; innerhalb der Karte und ihrer Räume gehen sie.
- Parzellen benennen: `orte: { 'beispiel.laden-01': { name: 'Keramik am Brunnen' } }` im Paket setzt den Namen überall (Anzeige, Plan, `Wege.nameVon`, `ORTE[…].name`).
  Zwei Pakete mit verschiedenen Namen für denselben Ort brechen ab.
- Bildschichten nur für eine Karte: `karten: ['beispiel']` an der Schicht (Baustein 14), Licht über `licht(c)`.
- Testwelt: `testWelt().view('beispiel', 8, 5)`; Debug: `__welt.versetze({ karte: 'beispiel', at: [8, 5] })`, `__welt.karte`, `__welt.heimTuer('beispiel-haus')`.
- Rechnen: `K.aussen(karte)` (Resort draußen oder `welt.frei`), `K.massstab(karte)`, `K.kartenName(karte)`, `K.karteWelt(karte)`, `F.heimTuer(karten, id)`.

**Grenzen.**

- Eine Karte für alle: Die Gruppe ist immer zusammen auf einer Karte (Einzelsteuerung trennt Trupps nur innerhalb der Karte; beim Kartenwechsel sind alle wieder
  beisammen). Wer im Hotel bleiben soll, während andere in der Stadt sind, braucht eine eigene Lösung im Paket (Muster: der Trupp `fort` an der Rezeption).
- Statisten der Kulisse (`js/quest/ibiza-leute.gen.js`), Schattenkarte der Haut, Sonnenschirme, Bummelzug, Flut und der Tür-Editor gibt es nur im Resort. Auf Zusatzkarten
  ohne Schattenkarte zählt jede Stelle unter freiem Himmel als Sonne.
- Kennungen: höchstens 32 Zeichen, klein, Ziffern, Bindestrich; nicht der Name einer Karte des Resorts. Höchstens 100 Bildstücke je Zeile.
- Ein Raum des Baukastens braucht einen Ausgang (`Plan.exit`). `enter: 'out'` mit `at` in Metern gibt es nur in `tools/ibiza/rooms_*.py`.
- Karten ohne `bake` malt die Ansicht aus Feldern (nur für Proben); `theme: 'ibiza'` ohne `bake` versteckt keine Türen.
- Der eigene Plan zeigt nur Orte aus `welt.plan`, die es im Verzeichnis gibt und die die Gruppe kennt.
- Wer über alle Orte oder Karten geht und das Resort meint (Zählungen in Tests, „an jedem Ort gibt es …“), lässt Zusatzkarten aus: `K.ZUSATZKARTEN[O.map]`
  (in Tests auch `HOTEL` und `ZUSATZKARTEN` aus `hilfe.mjs`). `erreichbar(karte)` aus `js/ibiza/entdecken/hilfen.js` kennt die Zusatzkarten.

### Stadtplan (`plan`): feste Kennungen

Meer und Hafen unten, Burg oben (oben ist ungefähr Süden). Alle Orte heißen `stadt.<name>`. Der Plan legt Lage, Felder und Plätze fest und steht in `docs/ibiza/stadt-plan.md`
(Tabelle aller Orte mit Paket, Art und Plätzen). Pflichtorte:

- **Ankommen (`ausflug`):** `stadt.bushalt`, `stadt.taxistand`, `stadt.anleger`.
- **Hafen (`hafen`):** `stadt.kai-west`, `stadt.kai-ost`, `stadt.yachtsteg-1` bis `-3`, `stadt.faehrterminal`, `stadt.obelisk`, `stadt.fischerkai`, `stadt.mole`.
- **La Marina und Sa Penya:** `stadt.hippiemarkt`, `stadt.placa-riba`, `stadt.mercat-vell`, `stadt.placa-constitucio`, `stadt.sa-penya`.
- **Westen:** `stadt.vara-de-rey`, `stadt.placa-parc`.
- **Dalt Vila (`altstadt`):** `stadt.portal-taules`, `stadt.pati-armes`, `stadt.placa-vila`, `stadt.placa-sol`, `stadt.sant-domingo`, `stadt.rathausplatz`, `stadt.carrer-major`,
  `stadt.kathedralplatz`, `stadt.burg`, `stadt.portal-nou`, `stadt.mauergang`, Bollwerke `stadt.bastion-santa-llucia`, `-sant-joan`, `-sant-pere`, `-sant-jaume`, `-sant-jordi`,
  `-sant-bernat`, `-santa-tecla`.
- **Parzellen:** `stadt.laden-01` bis mindestens `-16` (`laeden`), `stadt.lokal-01` bis mindestens `-12` (`lokale`), `stadt.bar-01` bis mindestens `-08` (`nachtleben`), jede mit
  Art (z. B. `keramik`, `mode`, `fisch`, `tapas`, `cocktail`, `pub`), Viertel und Plätzen (`tuer`, `theke`, `sitz`, `verkauf`, `schlange`). Namen vergibt das Paket.
- **Türen:** je eine Tür auf `stadt` zu `stadt-kathedrale`, `stadt-museum`, `stadt-yacht`, `stadt-club`, `stadt-laden`, `stadt-lokal`.

### Wer was baut

- **`ausflug`.** Hin und zurück: Bus vom Kreisel, Boot vom Strand, Taxi von der Vorfahrt; Fahrplan, Fahrzeit in Urlaubsminuten, letzter Bus, verpasst. Wer am Halt in der Gruppe
  steht, fährt mit; die anderen bleiben im Hotel. In der Stadt gefasst: Die Polizei überstellt ins Vernehmungszimmer des Hotels (Paket `fahndung` macht weiter).
- **`laeden`.** Mindestens 16 Läden und Stände mit eigenem Sortiment, Feilschen, Siesta, fliegende Händler mit Decke. Souvenirs sind Dinge mit Nutzen (tragen, verschenken,
  ins Zimmer stellen, bei Micha verkaufen), Merkmal `souvenir`, dazu eine Sammlung.
- **`lokale`.** Mindestens 12 Lokale über die Bedienung des Rahmens: Karte, Preise in Sats, Rechnung, Trinkgeld, Touristenfallen, Zeche prellen mit Jagd durch die Gassen.
- **`nachtleben`.** Mindestens 8 Abendorte ab 19 Uhr: Bars, Live-Musik, Dachterrasse, Tanzbar mit Türsteher, Kleiderregel und Schlange; Parade durch die Hafengassen; Licht und
  Leuchtschrift als eigene Bildschicht.
- **`altstadt`.** Dalt Vila: Tor, Rampe, Bollwerke mit Kanonen, Kathedrale mit Turm, Burg, Museum, Stadtführung, Aussichten, Fotomotive, der amtliche und der dumme Weg nach oben.
- **`hafen`.** Yachthafen: Yachten mit Besatzung und Besitzern, an Bord schleichen, Fischer am Morgen, Fähre, Hafenrundfahrt, Angler, Kreuzfahrttag.
- **`stadtleute`.** Wer in der Stadt lebt und herumläuft, mit Tagesrhythmus (früh leer, Siesta, abends voll): Touristen, Einheimische, Straßenkünstler (der Karikaturist zeichnet
  das echte Gesicht), Hütchenspieler, Taschendiebe, Streife; dazu, was die Rüthers in der Stadt von sich aus tun und sagen.
- **`einbruch` (30).** Jedes Gästezimmer der Flügel hat Bewohner mit Tagesablauf und Besitz. Hinein über geklonte Karte, Balkon oder Trick; Safe; kommen sie zurück: Schrank, Bett,
  Balkon. Taschendiebstahl an jeder Figur, die wegschaut, auch in der Stadt. Beute ist `diebesgut`.
- **`wetten` (39).** Buchmacher im Hinterzimmer. Gewettet wird nur auf das, was die Welt wirklich ausspielt und was man ansehen kann; jedes Ergebnis lässt sich in der Welt
  verschieben. Schulden und Auffliegen haben Folgen.
- **`dach`, `tunnel`, `tauchen` (42).** Dachlandschaft als Ebene über dem ganzen Resort, Versorgungstunnel darunter, Tauchen unter Absperrungen durch; jede Ebene ist eine eigene,
  gebackene Karte mit Aufgängen an sinnvollen Stellen. `dach` darf `js/ibiza/fahrt/klettern.js` und dessen Tests ändern (sonst niemand).

**Kette, die am Ende spielbar sein muss:** Hotel → Bus oder Boot → Hafen → Läden und Lokale → Portal de ses Taules → hinauf bis Kathedrale und Burg → Sonnenuntergang auf dem
Bollwerk → Bars → letzter Bus oder Taxi → Hotel; das Souvenir steht im Zimmer oder geht an Micha. Und: Zimmer ausgeräumt → über das Dach weg → durch den Tunnel zum Strand → getaucht
zum Boot → Beute verwettet.

## Feste Kennungen (Schnittstelle zwischen den Paketen)

Damit keiner auf den anderen wartet. Ein Verweis auf etwas, das (noch) fehlt, bricht nichts (die Bedingung gilt nicht, die Wirkung
tut nichts); nach dem Zusammenführen prüft `test/ibiza-welt/rahmen.test.mjs` (`pruefeNaehte`) alle Verweise.

| Was | Kennungen |
|---|---|
| Figuren `familie` | `familie-hildegard`, `familie-christian`, `familie-micha`, `familie-ramona`, `familie-viktor`, `familie-maita`, `familie-joerg`, `familie-stefan`, `familie-moshe` |
| Figuren `gaeste` | `gaeste-englaender` (Gruppe), `gaeste-kellner`, `gaeste-animateur`, `gaeste-putzkolonne`, `gaeste-poolboy`, `gaeste-rezeption`, `gaeste-security` |
| Tags an Figuren | `familie`, `kraemer`, `englaender`, `personal` (alle vom Haus), dazu `kellner`, `security`, `animateur`, `putzkolonne`, `poolboy`, `rezeption`, `tier` |
| Ruf-Kreise | `personal`, `englaender`, `familie`, `kraemer` |
| Tags an Kleidung | `lange-hose`, `schick`, `sonnenschutz`, `sonnenbrille`, `badesachen`, `weiss` (Themenabend), `kittel` (sieht nach Personal aus) |
| Dinge | Grundpaket `dosenbier`, `handtuch`, `zimmerkarte`; `zimmer-strohhut`, `zimmer-sonnenbrille`, `zimmer-hose`, `zimmer-sonnencreme`; `liegen-broetchen`; `gastro-teller` |
| Sammlungen | `gastro-cocktails`, `gastro-buffet`, `entdecken-fotos`, `entdecken-fund`, `entdecken-tiere`, `zimmer-tiere` (Handtuch-Tiere), `gaeste-stempel` |
| Ereignisse | `weltlauf-reisebus`, `weltlauf-hochzeit`, `weltlauf-jga`, `weltlauf-stromausfall`, `weltlauf-feueralarm`; `gastro-spiel` mit dem Augenblick `gastro-tor`; `gaeste-wassergymnastik`, `gaeste-bingo`, `gaeste-bogenschiessen`; `strand-minidisco`, `strand-show`, `strand-seminar` |
| Schlangen | `gastro-la-sal` (vor dem La Sal, Kopf an der Außentür) |
| Zustände | `zimmer-geduscht` (auf Zeit, nach der Dusche), `zimmer-schick` |
| Merker (`flag`) | `zimmer` = Kennung des eigenen Zimmers (setzt das Grundpaket: `wing-3000.zimmer-3102`); `zimmer-safe` (Sats im Safe); `strand-stufe` (Vertrag aus Moshes Seminar: 1 Bronze, 2 Silber, 3 Gold) |
| Merker der Bedienung | `ziel-ort` (Wegweiser: ein Ort oder die Kennung eines Punkts mit `karte` und `at`, dann führt die Spur bis genau vor ihn), `ankunft-schritt` (1 bis 3, danach fort); einmal: `ankunft-da`, `ankunft-fertig` |
| Online-Art | `ibiza-liege` (`liegen`) |
| Missionen | Startpunkte `missionen-<name>`, Quest-Kennungen `iw-<name>` |

Wer `offen` setzt: `gastro` für Restaurants und Bars (La Sal, Salinas, Poolbars, Xtra Time, First, Wine, Nassau, Beachouse, Portofino,
Sa Prunera …), `zimmer` für Zentropia, Shops, Lobby, Rezeption, Flügel und Zimmer (`kind:zimmer`), `strand` für Kinderclub, Theater
und Kongresszentrum, `entdecken` für Personalbereich, Dach und Lieferhof. `zugang`-Regeln, `wirkt`, `klang` und `wachen` darf jedes
Paket an jeden Ort hängen.

## Wem welche Datei gehört

| | je Paket `<paket>` |
|---|---|
| Code | `js/ibiza/<paket>/index.js` und alles weitere unter `js/ibiza/<paket>/` |
| CSS | `css/ibiza/<paket>.css` |
| Grafik (Skripte und PNGs) | `art/ibiza-welt/<paket>/` (Python mit Pillow, 64×64, Stilregeln `art/README.md`, Vorbild `art/kraemer.py`) |
| Tests | `test/ibiza-welt/<paket>-*.test.mjs` (der Stub-Test `<paket>-stub.test.mjs` bleibt stehen) |
| Übergabe | `docs/ibiza/<paket>.md` |

Die Dateien gibt es als leere, lauffähige Stubs; `index.html`, `tools/make_sw.py`, `js/ibiza/index.js` und der Testlauf sind fest
verdrahtet (der Service Worker nimmt alles unter `js/ibiza/`, `css/ibiza/` und `art/ibiza-welt/` mit).

**Niemand fasst an:** `js/ibiza/kern.js`, `uhr.js`, `figuren.js`, `basis.js`, `welt.js`, `ui.js`, `index.js`, `css/ibiza/kern.css`,
`test/ibiza-welt/hilfe.mjs`, `kern`, `uhr`, `figuren`, `probe`, `rahmen` (Tests) und `probe/`, `docs/ibiza-welt.md`, `index.html`, `sw.js`,
`tools/*`, alles andere unter `js/` und `css/`, die Dateien anderer Pakete.
**Gehört dem Karten-Agenten:** die gebackene Karte (`art/ibiza/*`), `tools/ibiza/*`, `js/quest/ibiza.js`, `js/ibiza/orte.gen.js`.
**Zusatzkarten** (Runde vom 26.12.2026): `js/quest/karten/<id>.gen.js`, `js/ibiza/orte/<id>.gen.js` und `art/ibiza/in-<id>/` gehören dem Paket, das die Karte baut; in
`js/quest/karten/index.js` und `js/ibiza/orte/index.js` hat jede Karte genau ihre zwei Zeilen. Geschrieben wird alles von `tools/ibiza/zusatz.py` (Rahmen).

**Notausgang, wenn einem Paket ein Baustein fehlt:** erst prüfen, ob es mit den Bausteinen geht (Probe-Paket, Funktionen als
Bedingung, Wirkung und Text, `on`). Wenn nicht: die kleinste Änderung in der gemeinsamen Datei, in einem markierten Block

```js
// >>> ibiza:<paket>  Warum: …
…
// <<<
```

allgemein und datengesteuert (kein `if (paket === …)`), mit eigenem Test in der eigenen Testdatei, ohne vorhandenes Verhalten zu
ändern; dazu der Block in der Liste von `test/ibiza-welt/rahmen.test.mjs` („Notausgang-Blöcke“), in der eigenen Übergabe und im
Bericht. Nie über den Notausgang: `index.html`, `sw.js`, `js/ibiza/index.js`, `tools/make_sw.py`, gemeinsame Tests abschwächen. Die
Blöcke des Rahmens selbst heißen `ibiza:welt` (`js/app.js`, `js/quest/view.js`, `js/audio.js`, `js/quest/ibiza-weather.js`).

## Prüfpflichten

`pruefePaket('<paket>')` (im Stub-Test, läuft bei jedem Testlauf) prüft für jedes Paket:

- Kennungen; Verweise auf Eigenes und aufs Grundpaket (Dinge, Zustände, Größen, Sammlungen, Orte, Figuren, Karten, Aktivitäten,
  Schlangen, Fahrzeuge, Ereignisse); bekannte Bedingungen und Wirkungen; alle genannten Bilder existieren; **kein Text nennt einen
  Markennamen**; Stefan redet nie über Viktors Geruch.
- **Figuren:** Bild, Gesicht oder `look`; echtes Gesicht nur für Rüthers, Moshe, Maita; der Tag beginnt um 05:30 mit einem Eintrag
  ohne Bedingung; bekannte Orte und Plätze (mit `was`), Ding-Formen, nur Welt-Bedingungen; **für jeden Wochentag, jedes Wetter
  (schön, Regen, Flut, nach der Flut) und jede Phase steht jede Figur an einer Stelle, die es gibt, oder ist bewusst weg**; jede
  Stelle ihres Plans ist zu Fuß erreichbar; Gespräche haben einen Einstieg, gültige Sprünge, Würfel mit `gut` und `schlecht`;
  `nah` und `plausch` sind vollständig.
- **Orte:** stehen im Verzeichnis (oder `kind:`/`tag:` mit Treffer); Zugangsregeln haben einen Text; `klang` und `licht` gültig.
- **Punkte:** Stelle vorhanden (auch mit `was`, `i`, `jede`); `tun`, `rede` oder `schirm` (oder `passiv` mit Bild bzw. Ding).
- **Karten:** jeder Posten hat eine Wirkung und eine eigene Kennung; die Karte lässt sich irgendwo öffnen; Plätze vorhanden.
- **Dinge:** jedes ist irgendwo zu bekommen; Kleidung ist zu sehen. **Sammlungen:** jeder Eintrag ist erreichbar.
- **Zustände:** bekannte Größen, Bedingung oder Auslöser. **Aktivitäten:** gültige Form, lassen sich starten, Plätze und Ziel
  vorhanden. **Fahrzeuge:** Stelle, Form, Wasser in der Nähe. **Schlangen:** Kopf vorhanden, jemand steht an. **Wachen:** wer, wo,
  Folge. **Ereignisse, Augenblicke, Themenabende, Ansagen:** gültig. **Startpunkte:** Mission und Stelle.
- `clean` hält Müll aus und ist stabil; Online-Arten lehnen Müll ab; die Welt läuft mit dem Paket einen Urlaubstag durch.

Darüber hinaus Pflicht je Paket, mit eigenen Tests (`testWelt()` aus `hilfe.mjs` fährt die Welt ohne Browser, Vorbild
`test/ibiza-welt/probe.test.mjs`):

- **alle:** Zu jedem der eigenen Punkte der 33 ein Test, der die Folge belegt (nicht nur „es gibt einen Text“): etwas im Stand ist
  danach anders und wirkt später (in einem zweiten Gespräch, am nächsten Urlaubstag, bei einer anderen Figur). Jede Figur, jeder
  Punkt, jede Karte, jede Aktivität ist im Test mindestens einmal durch die Laufzeit benutzt.
- `familie`, `gaeste`: jede Figur zu jeder Phase am gewollten Ort (auch bei Regen, Flut, nach der Flut, an jedem Wochentag mit
  eigenem Programm, bei jedem Ereignis, das sie betrifft); zu jedem Ort und jeder Phase ihres Plans ein eigener Spruch (`rede` mit
  `bei`/`tut`/`zeit`); mindestens eine `nah`-Reaktion und ein Plausch je Hauptfigur; Bestechen, Gedächtnis und Ruf wirken in einem
  späteren Gespräch; Engländer legen Handtücher und nehmen einander und der Gruppe Plätze weg.
- `gastro`: jede Karte zu ihren Zeiten bestellbar, jeder Posten wirkt spürbar anders (kein Posten ohne Größe), Cocktailkarte und
  Buffet-Pass vollständig sammelbar, drei Drinks führen zu `betrunken`, Bändchen-, Euro- und Preisregeln greifen; die Schlange vor
  dem La Sal füllt sich, wird bedient und leert sich; beim Tor fliegt Bier, der Bildschirm zeigt das Spiel.
- `zimmer`: Kleidung kaufen, tragen, sichtbar, Dresscode öffnet die Tür; Bändchen wechseln; Zimmerkarte verlieren (Tür bleibt zu)
  und zurück; schlafen beendet den Tag; Minibar, Safe, Balkon tun etwas; Handtuch-Tier wechselt je Urlaubstag, alle sammelbar;
  Viktor kommt ohne Dusche nicht in die Sauna.
- `entdecken`: jedes Motiv, Tier und Fundstück unter seiner Bedingung erreichbar (Stelle begehbar, Bedingung tritt ein); in jeder
  verbotenen Ecke passt jemand auf, Erwischtwerden hat Folgen, es gibt je einen Weg, ungesehen durchzukommen.
- `strand`, `weltlauf`: jede Vorstellung, jeder Themenabend und jedes Ereignis findet statt, wird angesagt und ändert sichtbar
  Tagesabläufe (und Bild, Ton oder Bildschirme); „nach der Flut“ ändert Orte und Figuren; das Tretboot fährt und kommt zurück.
- `liegen`: Reservieren gegen Engländer und gegen den anderen Spieler (Online-Art mit eigenem Merge-Test), Hinlegen, Wegräumen mit
  Folgen, Ruf ändert Wartezeiten, Schmuggeln gelingt und scheitert je nach Runde des Personals.
- `missionen`: jede Mission ein Durchlauf mit der echten Engine bis zum Erfolg, Start aus der Welt, Buchung.

Testbefehl (alles muss durchlaufen): `node --test "test/*.test.mjs" "test/jahr/*.test.mjs" "test/ibiza-welt/*.test.mjs" "test/park/*.test.mjs"`. Lastabhängige
„Leistung …“-Tests einzeln nachprüfen, nie abschwächen. Im Browser jeden neuen Ort, jede Karte, jede Figur mindestens einmal ansehen,
Konsole ohne Fehler; gibt es keine Browser-Werkzeuge, steht das im Bericht.

## Starten und Stellen

- Server aus dem eigenen Worktree: `python tools/serve.py <port>`; `http://localhost:<port>/?debug=1&slot=7` (eigener Spielstand
  `ruether-go-7`), `localStorage['ruether-go-pin'] = 'ok'`, Handybreite. Auf dem lokalen Testserver gibt es keinen Service Worker
  mehr (`index.html` meldet dort keinen an und räumt einen alten ab): Jede Datei kommt frisch. Im Debug-Menü „Alle Rüthers fangen“,
  dann „Ibiza erkunden (Vorschau August)“. Die Welt merkt sich die Stelle und setzt dort fort.
- Knopf **Test** in der Welt: Phase und Wochentag anspringen, +1 Stunde, Wetter (`schoen`, `regen`, `flut`, `nachflut`, nach Plan;
  **das Bild geht mit**: Regen und Flut sind zu sehen), jede Größe per Regler, alle Dinge, Bändchen wechseln, Stand zurücksetzen,
  **zum nächsten Ereignis springen** (ein Knopf je Ereignis und Augenblick).
- Konsole: `__welt.stelle({ zeit: '18:30', tag: 'sa', wetter: 'regen', werte: { pegel: 70 }, gib: { dosenbier: 3 }, band: 'gold', flag: { … }, ereignis: 'gastro-tor', neu: true })`,
  `__welt.sprich('<figur>')`, `__welt.punkt('<punkt>')` (bei `jede`: `'<punkt>#0'`), `__welt.tun({ karte | aktivitaet | mission | fahrzeug | platz | … })`,
  `__welt.versetze({ ort: 'xtra-time' })` (auch auf eine andere Karte), `__welt.steigEin('<fahrzeug>')`, `__welt.steigAus()`,
  `__welt.effekt({ art: 'fliegt', gruppe: true })`, `__welt.stand`, `__welt.lage`, `__welt.hud()`, `__welt.blatt`, `__welt.pose`,
  `__welt.effekte`, `__welt.blasen`. Die Gruppe versetzen: `for (const u of __quest.debug().st.units) { u.x = 55.5; u.y = 105.5; u.path = []; }`.
  Durch eine echte Tür gehen: `const d = __quest.debug(), o = d.st.objs.find(o => d.st.legend[o.ch]?.enter === 'gym'); d.send({ type: 'interact', unit: 0, obj: o.id })`.
- Das Probe-Paket im Browser ansehen (nur zum Ausprobieren, nie einhängen):
  `const I = await import('/js/ibiza/index.js'); I.installiere((await import('/test/ibiza-welt/probe/paket.js')).default)`.
- Ein Zeitsprung lässt höchstens vier Urlaubsstunden auf den Zustand wirken; ein Sprung über das Tagesende löst die Nacht aus.
- In Tests: `testWelt({ t, sats, team, rng, online, wetter })` → `{ welt, e, view(karte, x, y, n), vor(minuten) }` (`n` = Figuren der
  Gruppe; `e.gesagt`, `e.versetzt`, `e.toene`, `e.kulisse`, `e.gesendet`, `e.missionen` halten fest, was die Welt nach außen tat);
  `fakeG()` für das Zeichnen. Echte Zeit vergeht mit `T.e.t += ms; T.welt.takt(ms)` (Figuren, die herkommen oder fliehen, brauchen sie).

## Zusammenführung

Alle acht Inhalts-Pakete laufen seit dem 22.12.2026 gemeinsam. Die Übergaben `docs/ibiza/<paket>.md` beschreiben den Stand davor; wo sie
diesem Abschnitt widersprechen, gilt dieser.

**Im Rahmen geändert**

- Bedingung `gestern` (auch in Tagesabläufen): Ereignis oder Themenabend lief am Vortag. `weltlauf/danach.js` nutzt sie für den Morgen
  nach Stromausfall, Streik, Magenverstimmung und Fluglotsenstreik.
- Figur hinter einem Tresen: `vor: [x, y]` an der Figur = dorthin läuft, wer sie antippt (höchstens zwei Felder von ihr weg), statt zu ihr hinter die Theke.
- Knöpfe im Kopf (`knoepfe`): `name` darf `k => Text` sein („Weiter: Check-in“). `ort: k => Kennung`: Dahin führt der Knopf; solange er dasteht, entfällt „Weg: … ×“ für dasselbe Ziel.
- Karte mit `zettel` und `nurEuro: true`: unter dem Europreis steht der Name des Zettels statt der Sats (Park: „auf den Zettel“). `zu` und `sonst` in `orte` dürfen `k => Text` sein (Zeiten, die sich ändern). `isst: { ort, platz: 'sitz' }` an der Karte: Die Gruppe setzt sich an diese Plätze, wenn einer näher als fünf Felder ist (die Karte selbst gehört zur Theke).
- Posten: `rechnung: <Sats>` = geht auf die Zimmerrechnung und zeigt seinen Preis (Minibar), statt „inklusive“. Hat die Karte einen `zettel`, gilt das auch für
  Posten mit `euro`: Nichts wird beim Servieren abgebucht, das Paket schreibt selbst an (Strandclubs).
- Wachen: `nebenbei: true` = will nur etwas fragen (Besitzer, Porträt, Moshe), seit dem 23.12.2026 per Sprechblase statt Blatt (Baustein 17). Ernste Wachen gehen vor, und angesprochen zählt nicht als
  `erwischt`. Suchaufträge kommen höchstens zweimal am Tag ungefragt.
- Ereignisse: `dach: true` = Dach über anderen Ereignissen, steht nicht im Tagesprogramm. `tagesplan(l)` (`uhr.js`) liefert Aushang und
  Rezeption dasselbe Programm: nur Angekündigtes, nichts Gewürfeltes, nur was bei dem Wetter stattfindet.
- Stellen `bildschirm` liegen an der Wand: `[x, y, was, breite, hoehe, vx, vy]`, (vx, vy) = Feld davor, von dem aus man sie antippt.
- Platzvergabe: Einträge nehmen einander nur einen Platz weg, wenn sie sich treffen können (Wochentag und Wetter). Liegen, Stühle und
  Handtücher werden mit Mindestabstand vergeben (`ENGE`), erst bei Andrang rückt man zusammen; Liegende werden kleiner gezeichnet.
- Zwei Stellen verschiedener Pakete auf einem Fleck: Ein Blatt fragt, welche gemeint ist. Ein Tipp auf ein Möbel meint die Stelle davor,
  ein Tipp auf die ganze gewählte Gruppe die Stelle unter ihr. Figuren ohne `rede` rufen etwas herüber, statt ein Blatt zu öffnen.
- Das Blatt einer laufenden `weg`-Aktivität bleibt nach Gesprächen und Türen. `versetze: '@zimmer'` landet im Zimmer.
- Türschilder (`legend.enter`) sind in `js/quest/engine.js` begehbar (Kachel `°`), aber kein Ziel: Das Schild am La Sal versperrte den
  Gang zwischen Hecke und Haus (Umweg 158 Felder). Ausgänge am Kartenrand liegen über der Knopfleiste und gehen beim Tippen vor.
- Sammlungen erscheinen mit dem ersten Eintrag (oder wenn `wenn` gilt), der Rest steht als Zahl im Album.
- Spielstand: bis 60 Merker je Figur, 900 Zähler, 400 Tageszähler; Tagesmerker des Rahmens verfallen über Nacht.

**Zwischen den Paketen geändert**

- Öffnungszeiten stehen nur in `offen` (La Sal nicht mehr als `zugang`); Tagespläne der Gäste passen dazu.
- Liegenklau: eine Regel in `liegen`, sie setzt `gaeste-englaender.klau`. Rückgabe weiter über das Gespräch in `gaeste`.
- Fundbüro: nur noch `entdecken-ferrer` (Tag `fundbuero`); `gaeste-fundbuero` gibt es nicht mehr. Hauptkennung `gaeste-barkeeper` steht an
  der Lobby-Bar. Jeder angezeigte Name kommt einmal vor (Ausnahme Torben: freitags Junggeselle, samstags Bräutigam).
- Zimmerkarte: eine Stunde am Pool (`entdecken`), danach im Fundbüro (`zimmer`), beides füllt das Fundbuch.
- Feste Kennungen dazu: `strand-stufe`, `strand-band-geliehen`, `weltlauf-leihgold`, `zimmer-karte-weg`, `zimmer-goldkauf`.
- Tests: `probe/allein.mjs` isoliert Pakete (`nurProbe()`, `allein(...)`), `ohneZufall(...)` schaltet Gewürfeltes ab, `zusammen.test.mjs` prüft
  die Nähte mit echten Gegenstücken, `langlauf.test.mjs` fährt zwei Bots (`bot.mjs`) je 14 Urlaubstage.

**Belohnungen (Sats, ganze Sammlung):** 1.000 bis 18.600, grob nach Zahl der Einträge. Gedeckelt sind Spielautomat (zehnmal am Tag), Wechselstube
(ein Gewinn am Tag), Handtuch-Ankauf (einmal am Tag). Gold-Rückgabe bringt nur Geld, wenn es gekauft war.

**Kennungen aller Pakete** (ohne Vorsilbe; `name-… (n)` = n Kennungen mit diesem Anfang)

| Vorsilbe | Art (Zahl) | Kennungen |
|---|---|---|
| `familie-` | Figuren (11) | hildegard, christian, micha, ramona, viktor, maita, joerg, jana, finn, stefan, moshe |
| `familie-` | Karten (1) | reiseapotheke |
| `familie-` | Dinge (12) | stulle, mms, lesebrille, hemd, raubkopie, brause, prospekt, wohnrecht, rechnung, butter, butterkaffee, stirnband |
| `familie-` | Sammlungen (2) | album, wlan |
| `familie-` | Ereignisse (1) | familienrat |
| `familie-` | Aktivitäten (14) | platzhalten, platz-xtra, essen-bringen, tueten, treffen-essen, treffen-drink, treffen-liege, liegen-wache, zug, druecken, dehnen, liegestuetze, butter-bringen, moshe-warten |
| `familie-` | Zustände (6) | trocken, zerredet, flau, breit, muskelkater, wach |
| `familie-` | Punkte (15) | brille, butter-buffet, wlan-automat, wlan-pool, wlan-bruecke, wlan-baumplatz, wlan-minigolf, wlan-turm, wlan-kongress, wlan-dach, wlan-salinen, wlan-wi, wlan-zierbecken, wlan-kicker, studio |
| `gaeste-` | Figuren (120) | englaender, englaender-wi, junggesellen, rentner-… (8), familie-… (8), fruehschwimmer, paar-… (14), leser, leser-2, selfie, sportler, kongress, anreise, anreise-2, abreise, strandgast, nachtschwaermer, kellner-… (11), barkeeper-… (7), koch-… (4), spueler, putzkolonne-… (24), putz-lobby, waescherei, gaertner, poolboy-… (3), rezeption-… (3), spa, page, security-… (4), rettung, techniker, lieferant, verkauf, verkauf-wi, dj-… (3), hostess, animateur-… (4), maskottchen |
| `gaeste-` | Karten (1) | gewinne |
| `gaeste-` | Dinge (10) | chip, ente, handtuchschwan, blume, krimi, teamshirt, pokal, bademantel, krokodil, fluegel |
| `gaeste-` | Sammlungen (1) | stempel |
| `gaeste-` | Ereignisse (24) | fruehsport, bogenschiessen, pfeil-daneben, boccia, nachmessen, minigolf, vulkan, wassergymnastik, wasserwelle, trockengym, trockenwelle, arschbombe, bombe, dart, dart-treffer, aquajogging, volleyball, ball-aus, bingo, bingo-ruf, tanzkurs, hueftschwung, quiz, quiz-ruf |
| `gaeste-` | Aktivitäten (16) | tischplatz, tischplatz-wi, englische-reihe, englische-reihe-wi, taschenwache, bahnen, tanzen, koffer, kurs-fruehsport, kurs-wassergymnastik, kurs-trockengym, kurs-aquajogging, kurs-tanzkurs, kurs-tanzkurs-halle, zuschauen, boxen |
| `gaeste-` | Zustände (3) | beschwingt, zerrung, blamiert |
| `gaeste-` | Schlangen (1) | checkin |
| `gaeste-` | Wachen (2) | tuchstreife, tuersteher |
| `gaeste-` | Punkte (41) | spiel-… (14), tafel-… (7), gewinnregal, kulisse-… (19) |
| `gastro-` | Figuren (41) | ober, koch-ls, koch-sp, kellner-… (13), hungergast, ramon, pianist, chiara, dani, bea, olivo, toni, ines, zoe, lucamiguel, mick, fan, maitre, nonna, gitarrist, sommelier, goldgast, bruno, sushimeister, nuria, sol, chef-… (3) |
| `gastro-` | Karten (65) | ls-… (12), sp-… (8), salinas-… (3), piacere, bossa, bossa-west, shake, shake-pool, olivera, olivera-pool, toni, savina, savina-tisch, gavina, grenze, foyer, xtra-… (5), la-… (3), il-… (4), portofino-… (3), sa-figuera, first, wine, wine-theke, nassau-… (3), sushi, tanit-… (3), beachouse-… (3) |
| `gastro-` | Dinge (12) | teller, kokosnuss, eimer, becher, eis, doggybag, leihhose, schirmchen, bastelband, tippzettel, beleg, goldgabel |
| `gastro-` | Sammlungen (4) | cocktails, hausrunde, speisen, buffet |
| `gastro-` | Ereignisse (14) | piano, pianowunsch, happyhour, spiel, tor, darts, 180, quiz, rennen, unfall, boxen, ko, gitarre, trommeln |
| `gastro-` | Aktivitäten (10) | anstehen, essen-la-sal, essen-terrasse, essen-sa-prunera, schauen, stammsitzen, haengen, lieferung, abwasch, yogastunde |
| `gastro-` | Zustände (47) | zuckerschock, koffeinrausch, mutig, feuer, sodbrennen, redselig, tanzlaune, schluckauf, hirnfrost, blaustich, rosabrille, goldblick, gruenefee, knoblauch, weinselig, grundlage, fresskoma, vitamin, bierdusche, gemerkt, menue, frisch, zen, kuehl, durst, aufgepumpt, grossspurig, plus70, abstand, schwarzweiss, seegang, huepfer, zeitlupe, nostalgie, empfang, koffeinkick, gluecksstraehne, heiser, rechenschmerz, spendabel, hochnaesig, meeresbrise, lieferant, eimertraeger, kokos, stammgast, feinschmecker |
| `gastro-` | Größen (5) | zucker, koffein, mut, schaerfe, saeure |
| `gastro-` | Schlangen (1) | la-sal |
| `gastro-` | Wachen (5) | tellerwache, bandkontrolle, inkasso-nassau, inkasso-nassau-tanit, inkasso-beachouse |
| `gastro-` | Punkte (80) | schlange, ls-… (13), sp-… (10), salinas-… (3), piacere-p, bossa-p, bossa-west-p, shake-p, shake-pool-p, olivera-p, olivera-pool-p, toni-p, basteltisch, savina-… (3), automat, gavina-p, grenze-p, foyer-p, xtra-… (3), schirm, tippbrett, xt-tische, stammhocker, billard, kicker, la-… (3), il-… (4), portofino-… (3), sa-figuera-t, haengesessel, telefon, first-tisch, first-pult, wine-tisch, wine-tresen, weinkiste, nassau-… (5), sushi-p, tanit-p, beachouse-p, beachouse-t, yoga |
| `zimmer-` | Figuren (8) | verkauf, verkauf-wi, saunameister, empfang, masseurin, abreise, anreise, page |
| `zimmer-` | Karten (17) | huete, mode, puppe, sonnenregal, souvenirs, postkarten, spielzeug, snacks, wi-strand, wi-spiel, wi-sonne, wi-snacks, boutique, spa-shop, teebar, minibar, service |
| `zimmer-` | Dinge (42) | strohhut, kappe, sombrero, fischerhut, saunahut, sonnenbrille, designerbrille, taucherbrille, hemd, weisseshemd, hawaiihemd, shirt-insel, shirt-70, bademantel, kittel, polo, sakko, hose, weissehose, badehose, flipflops, schuhe, schirm, schwimmring, strandball, sonnencreme, sonnenoel, aftersun, ohrstoepsel, kartenhuelle, magnet, schneekugel, esel, postkarte, post, linsen, wasserpistole, seife, eiswuerfel, gutschein, tier, altekarte |
| `zimmer-` | Sammlungen (5) | garderobe, spa, tiere, flurfunk, beschwerden |
| `zimmer-` | Ereignisse (2) | aufguss, spinning |
| `zimmer-` | Aktivitäten (27) | duschen, sauna, dampfbad, tauchen, whirlpool, bahnen, aussenbecken, ruhen, beckenruhe, tagesbett, laufband, rad, hantelbank, dehnen, spinning, a-massage, a-steine, a-gurke, a-kur, nickerchen, aufraeumen, fernsehen, sonnenbad, balkonsitzen, sitzung, anstehen, busschlange |
| `zimmer-` | Zustände (23) | schick, tourist, getoent, flausch, oel, rabatt, geduscht, viktor-sauer, aufgeheizt, abgekuehlt, tiefenentspannt, kreislauf, verschwitzt, fit, pump, muskelkater, massiert, chaos, daheim, gebuegelt, querulant, vip |
| `zimmer-` | Fahrzeuge (1) | gepaeckwagen |
| `zimmer-` | Schlangen (1) | rezeption |
| `zimmer-` | Wachen (1) | saunaregeln |
| `zimmer-` | Punkte (130) | p-… (56), tier-… (20), bett, schrank, minibar, safe, balkon, balkonliege, balkontisch, dusche, waschbecken, wc, tv, telefon, schild, chaos-… (3), kissengeld, schokotaler, tuch-haengt, dnd-schild, tuer-… (8), aufzug-… (10), wagen-… (8), eis-… (8) |
| `entdecken-` | Figuren (49) | ferrer, petersen, brinkmann, emil, okafor, solveig, tomas, seidel, hein, tigre, senora, tinto, flaca, duquesa, mama, kaetzchen, mimi, diesel, gregor, pepe, lola, don, ruediger, gisela, kaeptn, jonathan, olga, brigitte, praktikant, dachmoewen, spatzen, tauben, hector, ramon, goldi, chispa, erizo, murci, kroete, kneifer, hoppo, ortega, carmen, iker, montse, paco, rafa, olmo, luz |
| `entdecken-` | Karten (1) | versteigerung |
| `entdecken-` | Dinge (48) | f-… (39), emilbild, brotrest, sardine, feige, kittel, strauss, regenschirm, kamera, tele |
| `entdecken-` | Sammlungen (4) | fund, tiere, fotos, karte |
| `entdecken-` | Ereignisse (3) | versteigerung, flamingos, delfine |
| `entdecken-` | Aktivitäten (7) | yoga, stillhalten, spuelen, falten, leiter, pommesschlaf, dachliege |
| `entdecken-` | Zustände (15) | spuernase, abgeschirmt, geduldet, abgelenkt, hausverbot, auf-der-buehne, vermerkt, lobbykalt, lobbyheiss, getarnt, ortskenntnis, ohrwurm, duftend, gepudert, gestreckt |
| `entdecken-` | Wachen (127) | fr-… (28), su-… (28), sp-… (14), er-… (4), wache-… (15), po-… (38) |
| `entdecken-` | Punkte (478) | fund-… (40), tuer-… (71), meins-… (2), fundkasten, poolgrund, brot-… (5), feigenbaum, flamingo-… (5), salinenbank, schwarm, delfine, schichtplan, gangwagen, kuechentopf, kuehlschrank, kochbuch, tellerturm, kittelhaken, waeschewagen, restekoffer, fundregal, palette, pommesberg, kaffeeautomat, trinkgeldkasse, schwarzesbrett, lieferklingel, fischkiste, hintertuer, jacke, fernglas, dachliege, regler, hofpalette, container, beet, schlauch, mikrofon, rampe, m-… (136), einwegkamera, ausstellung, o-… (177), bahn-… (6) |
| `strand-` | Figuren (47) | zauberer, musical, moderator, hypnotiseur, akrobaten, feuerspucker, publikum-… (11), platzhalter, betreuerin, maskottchen, kinder-a, kinder-b, eltern, ordner, zuhoerer, assistent, saaldiener, tagung, hochzeitsgast, dart, brillenmann, tuchfrau, obstmann, masseurin, zopffrau, luftmann, streifengang, kundschaft, verleiher, retter, badende, joggerin, volley-team, volley-gegner, gastgeber-… (3) |
| `strand-` | Karten (1) | micha |
| `strand-` | Dinge (22) | abholzettel, programmzettel, viktorbild, zylinder, federboa, pendel, muschelkette, wohnrecht, namensschild, flipchartblatt, kuchen, brille, brille-kaputt, uhr, schirm, tuch, matratze, ball, scheibe, fisch, muetze, muschel |
| `strand-` | Sammlungen (6) | programmheft, autogramme, urkunden, basar, katalog, logbuch |
| `strand-` | Ereignisse (40) | minidisco, polonaise, einlass, show, show-zauber, zauber-trick, zauber-freiwillig, show-musical, musical-ton, musical-mitsingen, show-gaeste, gaeste-nummer, gaeste-dran, show-karaoke, karaoke-refrain, karaoke-dran, show-hypnose, hypnose-huhn, hypnose-freiwillig, show-akrobatik, akro-salto, akro-wurf, show-feuer, feuer-stoss, feuer-finale, seminar, seminar-applaus, seminar-freiwillig, thema-mo, thema-di, thema-mi, thema-do, thema-fr, thema-sa, streife, bananenboot, quallen, volleyball, schmetterball, burgfest |
| `strand-` | Aktivitäten (22) | zuschauen, zuschauen-lobby, warten, baellebad, gitterbett, kino, zuhoeren, saalschlaf, massage, standdienst, nachschub, inselliegen, riff, schwimmen, weitraus, uebung, burgbau, eingraben, joggen, bett-beachouse, bett-nassau-tanit, bett-nassau |
| `strand-` | Zustände (19) | rampenlicht, ohrwurm, geschminkt, kinderfrei, hypnotisiert, zersaegt, russ, motiviert, zoepfe, magen, abgefaerbt, geschmeidig, verspannt, verbrannt, paniert, eingespielt, clubgefuehl, burg-fertig, burg-schmuck |
| `strand-` | Fahrzeuge (3) | tretboot, kajak, luftmatratze |
| `strand-` | Schlangen (4) | podium, podium-trio, podium-lobby, micha-kunden |
| `strand-` | Wachen (7) | saalverweis, wache-tagung, wache-hochzeit, wache-dart, buffetwache, moshe-lobby, kontrolle |
| `strand-` | Punkte (74) | reihe-… (3), tanzflaeche, tanzflaeche-innen, anmeldeliste, lobbyshow, requisiten, kuenstlerbuffet, lichtpult, programmtafel, wasserspender, baellebad, gitterbett, rutsche, konsole, kino, fernseher, pult, leinwand, leinwand-formentera, stufenmodell, aufsteller, buffet-… (4), tagungsmappe, torte, dartscheibe, flipchart, saalschlaf, fundschild, micha-streife, micha-leer, michas-stand, karton, see-… (7), fern-… (6), kreuz, bad-… (4), flagge-… (3), netz, burg-… (4), muschel-… (6), treibgut, qualle-… (4) |
| `weltlauf-` | Figuren (49) | gaertner, nachtwache, stapler, rico, themengast, tanzgast, polonaise, neuling, reiseleiterin, busfahrer, ausfluegler, jga, junggeselle, braeutigam, braut, trauzeuge, gast-a, gast-b, brautmutter, promi, paparazzo, sterngucker, astronom, elektriker, kerzenkellner, bademantel-… (3), zaehlerin, feuerwehrmann, taucher, ratlos, wespe, wedler, schirmjaeger, bleich, arzt, streikposten, gestrandet, sucher, badegast, regengast, kartenspieler, paco, schieber, sackkette, beschwerde, katastrophentourist, flamingo |
| `weltlauf-` | Karten (13) | nachtkueche, karte-weiss, karte-spanisch, karte-piraten, karte-gala, karte-neunziger, karte-schlager, karte-karibik, bauchladen, tafel, notbar, schonkost, flutbar |
| `weltlauf-` | Dinge (23) | gutschein, leihhemd, rose, piratenhut, fliege, neonbrille, glitzerhut, blumenkette, dublone, limbopokal, magnet, hasenohren, einladung, torte, brautstrauss, autogramm, attest, ente, flipflop, flaschenpost, schwimmfluegel, muschel, gummistiefel |
| `weltlauf-` | Sammlungen (2) | momente, spezial |
| `weltlauf-` | Ereignisse (20) | liegenstapeln, nachtruhe, reisebus, shuttle, jga, jga-aufgabe, hochzeit, jawort, brautstrauss, promi, sternschnuppen, schnuppe, stromausfall, feueralarm, poolsperrung, wespen, sandsturm, magen, streik, fluglotsen |
| `weltlauf-` | Aktivitäten (20) | sonnenaufgang, sonnenuntergang, bank, nickerchen, sterne, nachtbaden, stapeln, polonaise, koffer, ausflug, mitziehen, minibar, demo, warteschleife, regentanz, sandsack, wischen, bergen, schaufeln-0, schaufeln-1 |
| `weltlauf-` | Zustände (32) | anreise, angekommen, letzter-tag, urlaubsmodus, kopf-im-buero, hat-heimweh, reizueberflutet, morgenfrische, mittagshitze, siesta, goldene-stunde, abendkuehle, nachtstille, ausgeruht, passend, unpassend, fleck, ruecken, jga-dabei, hochzeitsgast, beruehmt, sternennacht, dunkel, notlicht, gestochen, sandig, durchblick, desinfiziert, grummeln, rutschig, lagerkoller, regengemuetlich |
| `weltlauf-` | Größen (3) | stimmung, heimweh, trubel |
| `weltlauf-` | Fahrzeuge (1) | matratze |
| `weltlauf-` | Schlangen (11) | checkin, altar, altar-innen, spalier-a, spalier-b, sammel-0, sammel-1, sammel-2, flucht, kette, beschwerde |
| `weltlauf-` | Wachen (3) | ruhestoerung, geschlossen, feuerwache |
| `weltlauf-` | Punkte (492) | aushang, aushang-wi, zeitung, infoschirm, sonnenaufgang, sprinkler-… (5), bank, oliven, abendbank, abendtisch, liegenstapel-… (3), sterne, nachtpool, nachtkueche, deko-… (119), stand-… (14), paellapfanne-0, paellapfanne-1, station-… (14), schatz, bus-… (16), shuttlebus-… (16), shuttle-tuer, bogen-… (10), blumen-… (4), hochzeitstafel, hochzeitstafel-innen, gaestebuch, gaestebuch-innen, strauss, strauss-innen, teleskop, kerze-… (6), notbar, sicherung, tauende-minibar, loeschzug-… (16), sammelschild, freies-buffet, poolband-… (5), marmelade, wespentisch-… (3), sandhaufen-… (7), spender-… (5), schonkost, ersatz, kofferberg-… (6), hotline, gut-… (4), regentanz, sandsackstapel, flutbar, flutbar-innen, schieberstelle, treibliege, schaufel-0, schaufel-1, pfuetze-… (3), lache-… (10), schlamm-… (8), liegeimpool-… (6), sack-… (9), nass-… (9), see-… (95), teich-… (48), eimer-… (3), rutschschild, sperre-… (5), post, postfach |
| `liegen-` | Karten (1) | service |
| `liegen-` | Dinge (12) | bettkarte, dankkarte, broetchen, butter, aufschnitt, obst, kuchen, thermoskanne, kanne-voll, tuete, beutel, handtasche |
| `liegen-` | Sammlungen (3) | beobachtet, haus, hamster |
| `liegen-` | Ereignisse (1) | kontrolle |
| `liegen-` | Aktivitäten (32) | liege, liege-pool-ovalada, liege-kinderpool-palace, liege-pool-white-island, liege-olivera, liege-zentropia-garten, liege-strand-palace, liege-strand-mitte, liege-strand-ost, liege-strand-beachouse, liege-strand-tanit, liege-strand-nassau, tagesbett-pool-palace, tagesbett-pool-ovalada, liege-garten-palace, liege-garten-white-island, liege-garten-nord, liege-kinder-liegewiese, handtuch-strand-palace, handtuch-strand-mitte, handtuch-strand-ost, handtuch-wassersport, sonnen, schatten, doesen, lesen, gucken, ruecken, tabletts, schmuggeln, schmuggeln-tuete, schmuggeln-kuchen |
| `liegen-` | Zustände (15) | nachbar, ruf-verrufen, ruf-unbeliebt, ruf-gern, ruf-stamm, ruf-liebling, tipp, tipp-brot, tipp-flur, auge, tisch, durchgewinkt, abgelenkt, gerade, unter-aufsicht |
| `liegen-` | Wachen (2) | bandkontrolle, brotwache |
| `liegen-` | Punkte (182) | m-… (22), t-… (132), schild-… (5), ausgabe-… (4), waescheregal, brett, kaffeekasse, riesentier, lappen, brotkorb, brotwagen, aufschnitt, obstkorb, kuchenplatte, kaffeestation, prunera-obst, prunera-kuchen, lager-… (6) |

**Offen**

- Erledigt mit v32: Die gebackenen Gäste sind Statisten geworden (Baustein 22). Gedecke auf den Tischen gehören weiter zum Bild und stehen auch nachts da.

## Bedienung und Spielfluss

Nach der Zusammenführung aus zwei am Stück gespielten Urlaubstagen entstanden. Code: `zeichen.js`, `zustand.js`, `wege.js` (alle ohne DOM), Laufzeit in
`welt.js`, Blätter in `ui.js`, Inhalte im Paket `ankunft` (`js/ibiza/ankunft/`, ohne eigenes CSS und eigene Grafik). Tests: `test/ibiza-welt/bedienung.test.mjs`.

**Zeichen (`zeichen.js`).** Die Art einer Stelle folgt aus ihren Daten (`tun`, Aktivität, Karte, `zeichen`): Mission, Reden, Bestellen, Essen, Kaufen, Nehmen,
Hinsetzen, Hinlegen, Tür, Ausprobieren, Fahren, Ansehen. Ein Punkt darf sie mit `art` selbst nennen; `geheim: true` heißt: verrät sich nicht. Höchstens
fünf große Zeichen, die nächsten zuerst (wofür man herkommt, geht vor Kleinkram), dahinter Punkte; gleiche Stationen nur einmal groß. Grau und
durchgestrichen = geht gerade nicht, goldene Ecke = noch nie benutzt, blass = bekannt (`stand.gesehen`). Motive, Funde, WLAN: ein Glitzern ab vier Feldern,
für alle gleich. Punkte mit `wenn: { ereignis }` sieht man von Weitem, solange es läuft. Zeichen liegen nie auf einem Gesicht der Gruppe.

**Zustände (`zustand.js`).** Jeder Zustand braucht dort einen Satz (was, wodurch, was hilft); ein Test verlangt ihn, das Paket `missionen` darf stattdessen
`erklaert: 'Text'` am Zustand setzen. `rang` ordnet nach Wichtigkeit. Beginn: ein Satz und ein Zeichen über der Gruppe; Schlechtes meldet auch sein Ende.
`HEILT` macht wahr, was als Hilfe dasteht (Dusche, Bad, Massage, Hinlegen, Trinkgeld, Reiseapotheke).

**Wege (`wege.js`).** `PLAN` = 52 Orte des Hotelplans. Auf dem Plan steht ein Ort nach Besuch, Hinweis (Wirkung `kennt`), Blick ins Programm oder im
Vorbeifahren mit dem Zug (`stand.kennt`). „Hinlaufen“: Die Gruppe geht ihren Weg wirklich, auch durch Türen, viermal so schnell wie die Uhr; die eigene Uhr
läuft mit. „Weg zeigen“ legt goldene Punkte. Bummelzug: sechs Haltestellen (`HALTE`). Zwei Golfwagen (Fahrzeuge). Wirkung `reise: '<ort>'`.

**Warten.** `warte: 60` oder `warte: { bis: '18:30' }`; im Programm „Bis: …“ auf Bank, Liege oder am Tresen (sonst geht die Gruppe erst dorthin). Eine
Urlaubsstunde dauert fünf Sekunden, jede Minute findet statt. Hunger, Sonnenbrand und Gespräche unterbrechen. In der Schlange läuft die Zeit mit „Warten“
24-fach; höchstens dreimal passiert etwas (`vorfaelle: [{ id, wer: 'vor' | 'hinter', figur, ab, wenn, sagt, wahl }]` am Paket, Wirkung `schlange: ±n`).

**Gedränge.** Liegt mehreres unter dem Finger, fragt ein Blatt mit Gesicht und Name, Benannte zuerst; genau getroffen geht direkt. „Umschauen“ (auch ein Tipp
auf die eigene Gruppe) nennt Leute und Stellen ringsum, drinnen auch weiter hinten.

**Auswege.** Jede abgewiesene Tür, Karte und Aktivität öffnet ein Gespräch mit mindestens einem Ausweg (`auswege`): warten, anstellen, Leihhose oder Laden,
abtrocknen, Rezeption, was jetzt offen hat. Ein Test geht zwei Tage lang jede halbe Stunde alle Orte durch. Neue Zugangsregeln brauchen dort nur etwas, wenn
der allgemeine Ausweg nicht passt. `vorbei: { raum, wenn }` an einer Aktivität `anstehen`: Vor dem Vorbeigehen wird gefragt.

**Kronen, Wege.** Figuren unter Kronen, Schirmen und Segeln werden im Umkreis von sieben Feldern halb durchsichtig darübergezeichnet (nur wo die Deck-Ebene
etwas hat). Gäste mit Tag `gast` bummeln zwischendurch zu einem Ort in der Nähe und zurück; ihr Platz bleibt ihrer. Mittags sind rund 55 statt 22 unterwegs.

**Ankunft.** `anreise: { zeit, ort, wirkung }` am Paket läuft einmal vor dem ersten Betreten (`welt.anreise()`, `js/app.js`): Shuttle, Rezeption (Bändchen,
Karte, Plan), Zimmer, Jörg, Programm. Überspringbar. Alte Stände beginnen nicht von vorn.

**Doppelgänger.** Trifft ein Rüther der Gruppe seine Weltfigur, sagen beide etwas (Wirkung `sprich: { wer, sagt }`), jeden Tag etwas anderes; „Die zwei kurz
allein lassen“ hat einmal am Tag eine Folge (`ankunft/doppelt.js`).

## Missionen

Die elf Missionen laufen seit dem 22.12.2026 in der Welt. Übergaben je Gruppe: `docs/ibiza/missionen-{pool,verkauf,regen,essen}.md`; wo sie
diesem Abschnitt widersprechen (Haken `eigen`, `regeln`, `bild`, Stellen, „Offen“), gilt dieser.

| Startpunkt | Quest | Stelle | Bedingung |
|---|---|---|---|
| `missionen-buffet` | `iw-buffet` | draußen 50/55 | 16:00–20:00, nicht bei Regen oder Flut |
| `missionen-hose-karte` → `-hose-flur` → `missionen-hose` | `iw-hose-karte`, `-flur`, `-trocken` | Terrasse Il Palazzo 114/57 → `wing-3000` 21/22 → draußen 73/117 | 18:00–23:30, dann der Abschnitt davor |
| `missionen-bier` | `iw-bier` | `xtra-time` 5/4 | 05:30–07:00 |
| `missionen-liegenkrieg` | `iw-liegenkrieg` | draußen 58/109 | 07:00–18:00, `schoen` |
| `missionen-sauna` | `iw-sauna` | `spa` 6/21 | 09:00–20:00 (bei Flut und danach hat das Zentropia zu) |
| `missionen-masterclass` | `iw-masterclass` | `kongress` 19/16 | 10:00–19:00 |
| `missionen-strandverkauf` | `iw-strandverkauf` | draußen 67,5/161,5 | 10:00–19:00, `schoen` |
| `missionen-credits` | `iw-credits` | `shop` 11/10 | 09:00–21:00 |
| `missionen-landunter`, `missionen-rafting` | `iw-…` | `lobby-palace` 28/24, 33/33 | `regen`, `flut`, `nachflut` |
| `missionen-abreise-1` … `-4` | `iw-abreise-1` … `-4` | Zimmer 3102, draußen 75/115, draußen 67/39, `dach-lobby` 12/21 | die acht übrigen Missionen (von der Hose zählt der dritte Abschnitt; die beiden Regenmissionen sind keine Pflicht), dann der Abschnitt davor |

- **Marke:** Ausruf = jetzt spielbar, Frage = gerade nicht (Antippen sagt, wann), Stern = geschafft. Sie liegt über allem und fängt den Tipp vor
  Figuren; mindestens 1,2 Felder Platz zu jeder anderen Stelle (`missionen-starts.test.mjs` prüft Stelle, Weg, Öffnungszeit, Zugang, Tipp).
- **Öffnungszeiten:** Das Xtra Time hat zusätzlich 05:30–07:00 offen und verkauft dann nur Bier (`nurBier` in `gastro/xtra.js`); Mick und die
  letzten Fans sind da. Die Dachtür steht ab `missionen-abreise-3` immer offen.
- **Auffindbar ohne Menü** (`missionen/folgen.js`): Figuren erwähnen einen Startpunkt, solange er weder entdeckt noch geschafft ist (`HINWEISE`,
  an etwa jedem zweiten Tag, einmal am Tag); an der Rezeption hängt eine Zettelwand (`ZETTEL`, zwei am Tag). Kommt die Gruppe näher als 7 Felder,
  gilt er als entdeckt (Merker `missionen-da-<start>`) und steht auf der Übersichtskarte (Knopf „Karte“), was drinnen liegt, an der Tür dorthin.

### Briefing und Regeln: `missionen/briefing.js`, `js/quest/tipps.js`

Je Mission `BRIEFING['iw-…'] = { intro, hint, tipps }`: `intro` höchstens drei kurze Sätze, `hint` ein Satz Aufgabe, `tipps` die Regeln, jede mit einem
Auslöser (`wann`: `nah`, `gegner`, `hand`, `leiste`, `rest`, `nach`, `wenn` …, Liste im Kopf von `tipps.js`). Im Spiel erscheint eine Regel als Zettel unten, wenn sie zum
ersten Mal gebraucht wird, mit einem Ring an der Stelle; Antippen schließt ihn. Einmal je Spieler (`einmal['tipp:<mission>:<id>']` im Weltstand, bei
Missionen über die Lobby auf dem Gerät). „Pause“ → „Regeln nachlesen“ zeigt alle, dazu die Tagesform (Variante). Eine Mission ohne `tipps` hat das
alte Briefing. Test: `missionen-briefing.test.mjs`. `ruftSelbst: true` an einer Mission unterdrückt „Noch 1 Minute!“ (Sauna, sagt es selbst).

### Ein Haken für eigene Mechanik: `mission.regie`

Eine Mission bringt ihre Mechanik als Objekt mit, statt dass sie in der Engine steht. Alles optional; ohne `regie` ändert sich nichts. `R` = Werkzeuge
der Engine (`REGIE` in `js/quest/engine.js`), `V` = Zeichenwerkzeuge (`js/quest/view.js`), Zustand in `st.regie`.

| Stelle | Aufruf |
|---|---|
| Ablauf | `start(st, R)` · `vorab(st, dt, ev, R)` je Tick vor den Figuren · `schritt(st, dt, ev, R)` je Tick nach allen Figuren, vor dem Ziel |
| Ziel | `objective: { type: 'regie' }` mit `ziel(st, R)` → `{ done, total, min }` oder die Regie setzt `st.objective` selbst · `offen(st, R)` → `true` = erreicht, zählt aber noch nicht |
| Eigene Einheiten | `befehl(st, u, c, ev, R)` für den Befehl `{ type: 'regel' }` · `weg(st, u, path, ev, R)` → `false` hält an · `kosten(st, ent, R)` → Aufpreis je Feld · `darf`, `fertig(st, u, o, ev, R)` · `faehigkeit(st, u, id, stufe, p, ev, R)` · `wurf(st, p, ev, R)` |
| Gegner | `sieht(st, e, u, R)` → `false` = fällt ihm nicht auf · `gegner(st, e, dt, ev, R)` statt Patrouille · `gestellt(st, e, u, ev, R)` statt Festquatschen · Figuren mit `regie: true` bewegt nur die Regie |
| Bild | `male(ebene, st, V)` mit `'boden'`, `'figuren'`, `'gruppe'`, `'oben'`, `'schirm'` · `objekt(o, x, y, V)` · `ereignis(e, V)` · `bilder`, `gesichter` (vorladen) |
| Bedienung | `leiste(st)`, `auftrag(st)`, `knopf(st, u)` · `tippbar(o)` · `tipp(sx, sy, st)` · `gegnerTipp(st, e)` · `sofort` (Fähigkeiten ohne Zielwahl) |

Daneben als Daten: `mission.faehigkeiten` (Werte einzelner Fähigkeiten nur für diese Mission) und die Bausteine aus `js/quest/flut.js` (Flut, Treibgut, Koffer,
Tore, schwere Last, Böen). `flut.js` bleibt eigenständig: Es sind fertige Bausteine über Missionsdaten, keine Mechanik einer einzelnen Mission. Treibgut
trägt seinen Weg in `o.bahn` (nicht `o.weg`, das benutzt die Boutique).

### Merker und Folgen

| Merker (nach dem ersten Erfolg) | Punkte und Dinge danach | Wer einen darauf anspricht (bald und ab dem Tag danach) |
|---|---|---|
| `missionen-buffet` | Nachtischplatte | Hildegard, Oberkellner |
| `missionen-hose-karte`, `-hose-flur`, `missionen-hose` | Kniefoto; `zimmer-hose` | Viktor, Maître Fausto, Montse |
| `missionen-bier` | Krug mit Gravur | Christian, Mick, Fan im Trikot |
| `missionen-pool-koenig` | fünf Handtücher, Stammplatz; `missionen-blumentuch`; Engländer klauen die eigene Liege seltener (`liegen`) | Engländer, Poolboys |
| `missionen-sauna-trocken` | neues Schild | Saunameister, Empfang, Viktor |
| `missionen-masterclass-voll` | Banner „Ausverkauft“; `missionen-kugelschreiber` | Moshe, Kevin, Dr. Seidel |
| `missionen-wallets` (Zahl) | Kunde mit PS3; `missionen-wallet` | Micha, Strandstreife, Ray |
| `missionen-boutique` | Schild der Inhaberin | Maita, Ramona, Verkäuferin |
| `missionen-lobby-gerettet` | Aushang; `missionen-gummistiefel` | Rezeption, Hildegard, Eusebio |
| `missionen-rafting-sieger` | Siegerpodest | Christian, Engländer, Ramón |
| `missionen-koffer-gepackt`, `missionen-bus-weg`, `missionen-abgereist` | Rückblick am Glasdach; `missionen-kofferanhaenger` | Hildegard, Rafa |

Texte und Zuordnung: `FOLGEN` in `js/ibiza/missionen/folgen.js` (Sprechblasen, höchstens 60 Zeichen), gehängt über `anhang`.

### Hochwasser in der Lobby

`FREI` in `js/ibiza/missionen/regen/frei.js` legt auf die Innenkarte `lobby-palace` das zerlegte Bild der Mission und `flutWelt: { hoehe, ab, mal }`: Steht der
Pegel draußen über `ab`, steigt er innen mit (0,36 draußen = Pfützen am Eingang und an der Terrasse, 0,6 = mehr als die Hälfte, 0,72 = fast alles; vor dem La Sal
bleibt es trocken) und läuft mit ihm ab. Nur Bild und Waten: Karte, Türen und Wege bleiben dieselben. Figuren stehen sichtbar im Wasser, draußen auch. Bei Flut
schöpft die Putzkolonne, danach liegen die Lachen von `weltlauf` da, die hinteren bis „Wasser schieben“. Weitere Räume: `innen_flut.py`, Eintrag in `FREI`.

## Durchgang durch die ganze Welt

Nach der Zusammenführung ist die Welt am 22.12.2026 einmal ganz durchgespielt worden (33 Punkte, elf Missionen, Regen und Flut, Neuladen, 30 Minuten am
Stück). Je Fehler ein Test in `test/ibiza-welt/pruefung.test.mjs`. Was dabei im Rahmen dazukam:

- **Durchsagen** (Ereignisse, Phasen, Themenabend) kommen nacheinander, höchstens vier warten, nach einer Viertelstunde verfallen sie. Was auf einen Tipp
  oder als Folge eines Ereignisses gesagt wird, geht vor. Augenblicke (`darin`) und die Ereignisse in `NUR_DORT` (`wege.js`) hört man nur in der Nähe.
- **Morgen:** Nach dem Schlafen steht einmal da, was die Nacht gebracht hat (die letzten vier Zeilen des Tagebuchs von heute).
- `verteilt: true` an einer Gruppe: Die Kollegen beginnen ihre Runde an verschiedenen Stationen (Kellner). Nicht für Wachen, deren Lücken jemand verrät.
- `wenn` und `sperre` gelten auch an Aktivitäten der Form `platz` (bei Flut keine Liege). Nach dem Reservieren öffnet sich gleich das Blatt der eigenen Stelle.
- Texte: Auch eine Zeile in einer Liste darf eine Funktion sein. Verabschieden („Nichts, danke.“, „Bis später.“) rutscht in jedem Gespräch nach unten.
- Bild: Figuren ohne echtes Gesicht und ohne Bewegung kommen aus einem Bildvorrat (`figuren.js` `vorrat`). Sprechblasen stapeln sich, meiden die Gesichter
  der Gruppe und verdrängen Namen. Oben bleibt Platz für die Uhr, damit Bühnen am Kartenrand zu sehen sind.
- Gespeichert wird alle zehn Sekunden, hinter jeder Tür und beim Verlassen der App (`welt.sichern()`).
- Missionen: `ohneUhr: 'Es eilt'` ersetzt „Keine Eile“, wo ohne Uhr trotzdem etwas ausgeht.

## Zweite Welt: Haken

Die Laufzeit (`js/ibiza/*.js`) trägt eine zweite Füllung in eigenen Verzeichnissen (Entwurf: `docs/park/rahmen-entwurf.md`, Arbeitsanweisung ihrer Pakete: `docs/park/welt.md`). Die Ibiza-Welt ruft keinen
dieser Haken: Ohne sie gilt an jeder Stelle, was bisher galt. Je Haken stehen zwei Tests in `test/park/haken.test.mjs` (Vorgabe und gesetzt).

**Weltregeln** (`kern.js`): `setWelt(def)` einmal in der Einstiegsdatei der zweiten Füllung, `weltDef()` liest. Jede Lesestelle hält ihre Vorgabe selbst.

| Feld | Lesestelle | Vorgabe (Ibiza) |
|---|---|---|
| `id`, `stand` | keine im Rahmen: Angaben für den Einstieg in `js/app.js` (Kennung in der Nutzlast von `emit('welt')`, Schlüssel des Spielstands) | `'ibiza'` |
| `haupt: '<karte>'` | `welt.js` `inselId` (Plan, goldene Spur), `js/app.js` (Landung, Türen) | `'out'`. Die Hauptkarte einer zweiten Welt zeigt ihren eigenen Plan, auch ohne `welt.hin` und `welt.zurueck` |
| `phasen: { pool: 'Vormittag' }` | `uhr.js` `phaseName`, darüber `wege.js` `phaseWort` (Kopfzeile, Warten, Test-Blatt) | Namen aus `PHASEN`; die Kennungen bleiben |
| `mahlzeiten: [[von, bis, Name, Ort]]` | `wege.js` `programm` | drei im La Sal; `[]` = keine, ohne Ort steht der Eintrag ohne „Hin“ im Programm |
| `themenOrt: [trocken, nass]` | `wege.js` `programm` | `['the-stage', 'lobby-palace.salinas']` |
| `fern: [Karte …]` | `kern.js` `fern` (Durchsagen, „Man hört“) | nur `stadt` und `stadt-…`; dort hört man die Anlage nicht |
| `wetter(real, uhr)` → `{ phase, rain, level, storm, mehr }` | `uhr.js` `wetter` | Ibizas Unwetterplan (`weatherAt`). `setWetter` geht weiter vor; „nach der Flut“ gibt es mit eigenem Plan nicht: Ohne Regen (`rain` bis 0,15), Hochwasser (`level` bis 0,25) und Aufzug (`build`) ist es schön, auch bei `ease` und `drain`. `flut` gilt nur, wenn der Plan selbst `level` über 0,25 nennt. Das Bild geht mit: Die Weltebene hat dann `himmel()` → `{ rain, dark, sun, storm }`, `view.js` `wxFrame` legt es über das `wetter` der Karte (ohne Phase und Pegel, sie lösten Ibizas Ansagen und die Flut aus) |
| `wetter().mehr` | `uhr.js` `wetter` | nichts. Eigene Felder der Welt, danach in `L.wetter` (`name` ersetzt das Wort in der Anzeige, `key` geht in die Kennung der Lage ein) |
| `festwetter: ['<name>', …]` | `uhr.js` `setWetter`, `festWetter()` | nur Ibizas Lagen lassen sich von Hand stellen |
| `gewitter: { ziele, plan, zeiten(tag), feldM, hoehe, bei(b, ausschnitt, karte, saat), rufe, still(karte), lichthoehe, drin }` | `chaos/gewitter.js`, `chaos/gewitter-welt.js`, `bild/gewitter.js`, `bild/gewitter-malen.js`, `wind.js` | Ibizas Plan, Ziele und Sprüche. Die Schicht hängt eine zweite Welt selbst ein (`js/park/bild/index.js`) |
| `licht.fest(karte, l)` → `[[Bild, Stärke], …]` | `licht.js` `createLicht`, `lichtquellen` | Lampen aus dem Ortsverzeichnis |
| `licht.horizont(g, w, hor, h, l, t)`, `licht.kante` | `licht.js` | Meer und Hügel unter dem Himmelsstreifen; 149 (Bildzeile des Streifens, über der keine Schicht zeichnet) |
| `licht.becken: false` | `licht.js` `lichtquellen` | kleines Wasser ohne Kartenrand leuchtet als Schwimmbecken |
| `mitStand(lies)` | `welt.js` `createWelt`, einmal beim Bau der Welt | nichts. `lies()` gibt den laufenden Spielstand (roh, kann fehlen); damit darf ein Wort ein Getter sein, der sich mit dem Stand ändert |
| `licht.tag: { auf, unter }` (Minuten) | `licht.js` `tageslicht` | 380 und 1212. Die Tabelle bleibt, Morgen und Abend verschieben sich; der Tag muss mindestens vier Stunden haben |
| `netz: { nieDurch: ['<karte>', …] }` | `figuren.js` `baueNetz`, `naechste` | die Türfolge mit den wenigsten Türen, je Kartenpaar die erste. Gesetzt: der kürzeste Weg über alle Türen (eine Tür mehr zählt wie 30 Felder), durch die genannten Karten führt kein Weg anderswohin |
| `deckungsgleich: { '<karte>': '<insel>' }` | `welt.js` `plan` | auf einer Karte ohne eigenen Plan zeigt das Blatt die Tür zu ihr. Gesetzt: Die Karte liegt in denselben Feldern unter der Insel, der Plan zeigt die Gruppe dort, wo sie steht, und misst von da |
| `eigenleben: { gewohnheiten: { <rüther>: […] }, alle: […], figur: '<paket>-' }` | `eigenleben.js` `alleVon`, `figVon` | `GEWOHNHEITEN`, `FUER_ALLE`, `'familie-'` (Anfang der Kennung des Doppelgängers). Gesetzt gelten die des Resorts nicht mehr; eine Gewohnheit baut `G(id, name, wo, x)` |
| `mehr()` → `[{ name, tu(el, welt) }]` | `ui.js` Blatt „Mehr“ | keine weiteren Knöpfe |
| `dichte()` → Zahl | `js/quest/view.js` `resize`, über `welt.dichte` | 2: höchstens zwei Bildpunkte je CSS-Punkt |
| `worte: { <schlüssel>: Text }` | `weltWort(schlüssel, heutiger Text)` | der heutige Text |
| `heisst(id, s)` → Name | `heisst(id, Name aus den Daten, s)`: Ortsschild, Titel des Plans, `wege.js` `nameVon` | der Name aus den Daten. Für einen Ort oder eine Karte, die im Lauf der Geschichte umgetauft wird |

Schlüssel in `worte`, die der Rahmen liest: `tasche` (Knopf der Leiste und Überschrift), `band` (Tasche, Meldung, Hinweis auf der Karte), `tagebuch`, `plan` (beide nur Überschrift; die Knöpfe heißen fest „Tagebuch“ und „Plan“), `abreise` (Knopf unter „Mehr“),
`neuerTag`, `programm-leer`, `warteorte` (beide im Tagesprogramm), `kein-warteort` (Meldung). Die Ansicht und `js/app.js` fragen mit eigenen Schlüsseln über `wort(schlüssel, heutiger Text)` an der Weltebene (`betritt`) und an der Welt.

**Eigenes Blatt eines Pakets** (Park-App): `blaetter: { '<paket>-…': { baue, html, tu, male } }` am Paket, geöffnet mit der Wirkung `blatt: '<id>'` oder `blatt: { id, …x }`.
`baue(k, x)` gibt das Modell aus reinen Daten zurück (`seite` darin hält beim Neuzeichnen die Rollstelle; belegt sind nur `art`, `form`, `x`, `eigenMin`), `html(modell, { esc, kopf, fmt })`
den Text, `male(element, modell)` malt danach in Zeichenflächen. Ein Knopf `data-a="eigen" data-id="<was>" data-w="<wert>"` ruft `tu(k, was, wert, x)`: neues `x`, `null` = zu. Jede
Weltminute baut sich das Blatt neu. **Tipp auf ein Gebäude:** `haus(k, { x, y, karte, enter })` am Paket gibt eine Wirkung zurück (oder nichts: dann geht es wie bisher hinein); die Tür selbst führt immer
hinein. **Geführte Kamera:** `blick(karte)` einer Schicht darf neben `x`, `y` auch `zoom` nennen. **Plan:** Nennt die Welt das Wort `plan-suche`, hat ihr Plan ein Suchfeld (ohne Treffer: „Kein Ort heißt so.“, nach der Wahl eines Orts leer) und „Näher heran“
(dreifacher Ausschnitt zum Schieben). **Zeit neben einem Ort** (Plan, `wege.js` `zeitText`): `zeitText(ort, k)` am Paket gibt den Text zurück, `''` = keine Angabe, `null` = nicht mein Ort, dann gilt das Ortsverzeichnis. Test: `test/park/parkapp-rahmen.test.mjs`.

**Weitere Haken.**

- **Ortsverzeichnis der Lichtkarte:** `lichtquellen(karte, w, h, feld, orte)` und `createLicht(…, el, orte)`; `welt.js` reicht `env.orte`.
- **Lichtkarte großer Karten:** ab 500 Feldern Kante zwei Punkte je Feld statt vier (`licht.js` `lichtPunkte`).
- **Satz zu einem Zustand** (`zustand.js` `erklaert`): `erklaert` am Zustand geht dem Satz in `zustand.js` vor. In der Ibiza-Welt hat kein Zustand beides mit verschiedenem Text.
- **Paket `strand`:** `welt.js` ruft Schatten, Sonne und Haut nur, wenn das Paket eingehängt ist. Sonst entstünde sein Fach im fremden Spielstand.
- **Türziel `'<karte>:<x>,<y>'`** (`figuren.js`): Die Tür führt auf genau dieses Feld der anderen Karte; `out:x,y` ist derselbe Fall. `baueNetz` legt aus der
  einen Angabe beide Richtungen an. `tuerAnkunft(karten, von, at, enter)` sagt, wo man ankommt: bei einem Feldziel dort, bei `enter: '<karte>'` an der Tür
  der Zielkarte, deren Feldziel dem eigenen Feld am nächsten liegt (höchstens vier Felder). `heimTuer` findet auch eine Tür mit Feldziel. An der Welt:
  `welt.tuerAnkunft(von, at, enter)`. `welt.darfDurch('<karte>:<x>,<y>')` fragt nach den Türregeln der Zielkarte (Öffnungszeiten, Bändchen, Schlange); nach
  draußen (`out:x,y`) fragt wie bisher keiner. Nennen beide Karten nur die Kennung der anderen (Treppe und fünf Aufzüge eines Hotels), gilt die Tür, die der eigenen am nächsten liegt.
  Zwischen zwei Karten nimmt die Wegsuche die erste Tür, mit `netz` (oben) die nächste. Trägt das Zielfeld selbst eine Tür mit anderem Ziel (Kulissentür über einem Haus), gilt nur die Hinrichtung.
- **Merkmale einer Tür** (Legende, `tools/ibiza/zusatz.py` reicht sie durch): `ohneWeg: true` = sie geht auf, steht aber nicht im Türnetz (Notausgang, Privateingang). `getarnt: true` = kein Schild,
  kein Tipp aufs Gebäude, kein Anheften; es zählt nur der Tipp genau auf ihr Feld (`view.js` `tarnTuer`).
- **Eine Karte für viele Räume** (18 Toiletten): Führen mehrere Türen mit bloßer Kennung auf eine Karte, deren Ausgang `back` heißt, merkt sich die Welt die Tür der Gruppe (`welt.kam(zu, tür)`, im Stand
  `her: { zu, karte, x, y }`). `welt.heimTuer` nennt sie dann, auch nach dem Neuladen; Figuren gehen durch die Tür hinaus, die ihrem Ziel am nächsten liegt.
- **Ankunft an einer Tür** (`js/app.js` `outsideAt`, auch Ibiza): Der freie Platz von 2 × 2 Feldern muss von der Tür aus zu Fuß zu erreichen sein, sonst läge er im Nachbarraum. Gibt es keinen (enger Gang), stehen
  alle hintereinander, ohne Matte.
- **Auswege an der Tür** (`wege.js` `auswege`): Die festen Wege zu Orten des Resorts (Rezeption, Laden, ovaler Pool) stehen nur da, wenn das Ortsverzeichnis
  der Welt den Ort kennt.
- **Nicht für eine zweite Welt:** `abfuehren: true` an einer Wache. Es führt an die Rezeption der Lobby (`entdecken/rezeption.js`).
- **Plan-Ebenen:** `paket.planEbenen(karte, k)` → `[{ id, name, farbe, linien: [[[x, y], …], …], punkte: [[x, y], …] }]` in Feldern der Karte des Plans
  (`'out'` oder die Karte mit eigenem Plan, in einer zweiten Welt `WELT.haupt`). `wege.js` `planEbenen` sammelt sie ein, das Blatt `plan` trägt `ebenen` (nur wenn es welche gibt), die
  Oberfläche stellt je Ebene einen Schalter unter den Plan (anfangs aus) und zeichnet sie (`ui.js` `maleEbenen`). Die Kennung beginnt mit `<paket>-`.
  Mit `immer: true` ist sie ohne Schalter zu sehen; `bilder: [[Datei, x, y, Breite, Höhe], …]` liegen unter den Linien (was es nur gerade gibt und im gebackenen Plan fehlt).
- **Orte auf Zeit:** `paket.planOrte(karte, k)` → `[{ ort, name, art, x, y, zeit }]`, zusätzliche Orte im Plan und in der Suche, ohne Entdecken bekannt; `ort` darf eine Punkt-Kennung sein.
- **Kamera ohne Schilder:** `ohneSchilder: true` im `blick` einer Bildschicht lässt Ortsnamen und die Namen über den Leuten weg.
- **Vor der Tür:** `paket.vorTuer(k, { ziel, nochmal })` wird gefragt, wenn eine Tür nach allen Regeln aufginge. `false` hält sie auf; das Paket ruft später `nochmal()` und lässt sie dann mit `true` gehen
  (Aufzug: erst der Hub, dann der Kartenwechsel; `js/park/gaenge/index.js`).
- **Stand einer Aktivität:** `stand: k => 'Text'` an einer Aktivität ersetzt die Zeile unter dem Balken („11:05 Uhr, noch 4 Min.“), in jedem Bild neu gefragt.
  Nicht bei Vorstellungen (`bis`): Dort steht die Nummer.

## Offen im Rahmen

- Die Tafel des Pakets `gaeste` und dessen „als Nächstes“ nennen auch abgesagte Termine; daneben hängt der rote Zettel aus `weltlauf/ausfall.js`.
- Zwei-Spieler-Plätze sind gegen den echten Bus nicht geprüft (lokal ist die Online-Welt aus), nur der Merge im Test.
- Die Geräuschkulisse ist nur per Test belegt (die Welt meldet die richtigen Daten an `js/audio.js`); gehört hat sie noch niemand.
- Wer schläft oder wartet, ist der gemeinsamen Uhr bis zur nächsten Pause voraus und sieht in dieser Zeit einen anderen Urlaubstag als der
  andere Spieler (Ereignisse, Wochentag). Geteilte Plätze stimmen trotzdem (echte Zeit).
- Im Gedränge (mehr als 160 Figuren im Bild) weichen Figuren einander nicht aus. Örtliche Abweichungen (Figur bleibt stehen, kommt
  her) sieht der andere Spieler nicht.
- Die Gruppe im Fahrzeug nimmt keine Figuren mit; Figuren selbst fahren keine Fahrzeuge.
- Regen im Bild gibt es draußen und auf dem Dach; Flut draußen und in der Lobby Palace, die übrigen Innenräume laufen nicht voll.
