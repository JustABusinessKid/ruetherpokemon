# Ibiza-Welt („Playa Rüther“): Arbeitsanweisung für die Pakete

Aus der Kulisse wird eine lebendige Welt. Der Rahmen steht (dieser Text beschreibt ihn), acht Agenten bauen gleichzeitig die Inhalte,
jeder in einem eigenen Git-Worktree und nur in den Dateien seines Pakets. Danach folgen die elf Missionen (Paket `missionen`).
Wer nur diese Datei und die 33 Punkte liest, kann loslegen. Lauffähiges Beispiel für jeden Baustein: `test/ibiza-welt/probe/paket.js`.

## Regeln

- Es gelten die Regeln des Projekts aus `docs/jahr-2027.md` („Regeln des Projekts“, „Technik“): privates Gag-Spiel über echte Personen,
  Repo öffentlich. Echte Pixel-Gesichter (`sprites/*.png`) nur für die fünf Rüthers, Moshe und Maita; alle anderen Figuren werden
  gezeichnet (Jörg, Stefan, Engländer, Personal, Tiere). Kleidung ist ein Overlay um das echte Gesicht, nie ein Ersatz. Keine Fotos ins
  Repo. Witze über Eigenheiten, nichts Ehrenrühriges über echte Personen oder echte Betriebe; das Resort hat im Spiel keine Marke und
  keine Logos. Stefan redet nie über Viktors Geruch (ein Test prüft Figuren mit „stefan“ in der Kennung). Moshe-Witze gehen aufs
  Genre. Krämers: Status, Apotheke, Angeben mit dem Resort; Jana und Finn sind Statisten.
- Sebis Maßstab: „dass es wirklich tief wirken soll, das Konzept, nicht so oberflächlich … wie so einen richtigen Urlaub soll sich das
  anfühlen“. Ein Punkt ist nicht fertig, wenn es dazu nur einen Spruch beim Antippen gibt. Jeder Ort kann etwas, jede Karte wirkt,
  jede Figur hat einen ganzen Tag, alles hat Folgen (Zustand, Ruf, Gedächtnis, Tagebuch, Sammlung).
- Nichts verlangt, an einen echten Ort zu gehen oder nach 21 Uhr zu spielen. Uhrzeiten der Welt sind Urlaubszeit (unten), man darf
  alles verpassen: Es kommt am nächsten Urlaubstag wieder.
- Wenige Minispiele: Nebenbei-Aktivitäten nutzen die vier Formen des Rahmens und Gespräche mit Würfel, kein eigenes Minispiel.
- Die Welt bleibt hinter dem Debug-Einstieg („Ibiza erkunden“). Nichts davon ist im normalen Spiel sichtbar.
- Texte: Deutsch mit echten Umlauten, kurze Sätze, keine Emojis, Optik „Pixel-Kneipe“ (`css/theme.css`).
- Reines JavaScript als ES-Module, kein Build, Node 20 muss alles laden können (die GitHub Action lädt `js/ibiza/index.js`). Kein DOM
  und kein `window` auf oberster Ebene. Zeit nie über `new Date()`, sondern über die Lage `k.l` (unten).
- Git: nie pushen, Branch nicht wechseln, am Ende ein Commit (deutsch, letzte Zeile `Co-Authored-By: …`). `sw.js` committen die
  Paket-Agenten nicht (es entsteht beim Zusammenführen neu).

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

## So greifen die Teile ineinander

- `js/ibiza/kern.js` (ohne DOM): Registry der Pakete, Bedingungen, Wirkungen, Urlaubszustand, Tasche, Kleidung, Bändchen, Sammlungen,
  Tagebuch, Gespräche, Orte, Karten, Nebenbei-Aktivitäten, Missionsbuchung, Spielstand `save.ibiza`, Muster für geteilte Plätze.
- `js/ibiza/uhr.js`: Urlaubszeit, Phasen, Wochentage, Themenabende, Ereignisse, Wetter (mit „nach der Flut“), die Lage.
- `js/ibiza/figuren.js`: Tagesabläufe, Türnetz, Wege, feste Plätze, Zeichnen.
- `js/ibiza/basis.js`: Grundpaket (Größen, Zustände, Umwelt, Nacht, drei Dinge).
- `js/ibiza/welt.js`: Laufzeit; hängt als Weltebene in der Quest-Ansicht (`js/quest/view.js`, Blöcke `ibiza:welt`).
- `js/ibiza/ui.js` + `css/ibiza/kern.css`: Oberfläche (Uhr, Zustände, Tasche, Tagebuch, Sammlungen, Gespräch, Karte, Aktivität, Mission, Test).
- `js/ibiza/index.js`: hängt Grundpaket und Pakete ein (`installiere`), meldet Online-Arten an, trägt Missionen in die Quest-Engine ein.
  `js/app.js` lädt es erst beim Debug-Einstieg, `tools/online-sync.mjs` immer (Online-Arten).
- `js/ibiza/orte.gen.js`: Ortsdaten (gehört dem Karten-Agenten; jetzt eine vorläufige Fassung mit acht echten Orten).
- `js/ibiza/<paket>/index.js`: die Daten eines Pakets. Ein Paket ist ein Objekt (alle Schlüssel außer `id` optional):

```js
export default {
  id: 'gastro',
  figuren: [], orte: {}, punkte: [], karten: {}, dinge: {}, sammlungen: {},      // Bausteine 1, 3, 6, 7
  groessen: {}, zustaende: {}, umwelt: [], nacht: [], sprueche: [],                // Baustein 4
  aktivitaeten: {}, themen: {}, ereignisse: [], starts: [], quest: {},             // Bausteine 8, 9, 10
  erstes: { gib: { … } },                                                         // Wirkung, einmal beim ersten Betreten der Welt
  clean(raw) { … }, online: { kinds: {} }, on: { tag(k), ort(k, ort), minute(k) }, // Baustein 11, Notbehelf für eigene Logik
};
```

**Kennungen.** Jede Kennung, die ein Paket anlegt, beginnt mit `<paket>-` (`gastro-mojito`, `familie-hildegard`); `installPaket` wirft
sonst. Ausnahmen: Orte heißen wie in `orte.gen.js`, Online-Arten beginnen mit `ibiza-`, Kennungen der Quest-Engine (Missionen,
Gegnertypen, Schauplätze) mit `iw-` (nicht `ibiza-`: daran erkennt die Ansicht die Karten der Welt). Große Pakete teilen ihre Daten
auf Dateien im eigenen Ordner auf und setzen sie in `index.js` zusammen.

## Entscheidungen des Rahmens

**Wen man steuert (5).** Wie in der Vorschau: die Reisegruppe, also das aufgestellte Team (bis zu drei Rüther), Tippen = hinlaufen.
Urlaubszustand, Tasche, Kleidung, Bändchen, Ruf, Gedächtnis und Sammlungen hängen am Spieler (`save.ibiza`), nicht am Exemplar und
nicht am einzelnen Rüther: Die Gruppe isst, trinkt und bräunt gemeinsam. Kleidung und Sonnenbrand sieht man an allen eigenen
Figuren, das Bändchen als Marke am Rahmen. „Wo der Spieler ist“ = die erste ausgewählte Figur. Die Rüthers, die in der Anlage wohnen
(Paket `familie`), sind eigene Figuren mit Tagesablauf; dass man einen Christian führt und ein Christian im Xtra Time steht, ist die
Logik des Spiels (man fängt Exemplare). Wer mitreist, steht in Bedingungen als `team: 'viktor'`: So reagiert die Welt auf die Gruppe
(Viktor muss duschen, Christian rechnet um), und die eigenen Rüther kommentieren den Zustand (`sprueche`).

**Urlaubszeit statt echter Uhr (8).** Ein Urlaubstag läuft von 05:30 bis 00:30 und dauert 95 echte Minuten: eine Urlaubsstunde = 5
Minuten, eine Urlaubsminute = 5 Sekunden; die Nacht dazwischen gibt es nicht. Mit der echten Uhr sähe jemand, der immer mittags
spielt, nie Frühstück, Show oder Themenabend, und nichts darf verlangen, nach 21 Uhr zu spielen. In 20 Minuten erlebt man vier
Urlaubsstunden, der Kater kommt in derselben oder der nächsten Sitzung. 95 Minuten teilen den echten Tag nicht glatt: Zur selben
echten Uhrzeit ist jeden Tag eine um drei Stunden verschobene Urlaubszeit. Die Welt hat eigene Wochentage (15 Urlaubstage je echtem
Tag, jeder Themenabend kommt also etwa zweimal täglich). Alles hängt nur an der Uhr und der Tagesnummer (Seed): Beide Spieler und
jeder Neustart sehen dieselbe Welt. Das Wetter bleibt an der echten Uhr (`js/quest/ibiza-weather.js`, so zeichnet es die Ansicht):
Ein Schauer mit Ablaufen dauert etwa einen halben Urlaubstag, danach gilt 25 echte Minuten „nach der Flut“.

**Urlaubsgefühl (4).** Sieben Größen von 0 bis 100 statt einer Zahl: `satt`, `pegel`, `sonne`, `erholung`, `laune`, `nass`, `kater`.
Sie laufen mit der Urlaubszeit (auch während die App zu war, höchstens vier Stunden nachgeholt), beeinflussen sich (voller Magen
bremst den Pegel, leerer treibt ihn; hungrig drückt die Laune; pappsatt erholt) und erzeugen Zustände. Zustände haben Folgen weit
über das Tempo hinaus: das Bild (schwankt, unscharf, Farben satt oder blass, grell beim Kater, rote Gesichter beim Sonnenbrand), der
Ton (dumpf), Tippen daneben (betrunken), Wartezeiten, Fundglück, Zugang (nass kommt nicht ins Restaurant), was Figuren sagen und
erlauben (jede Bedingung kann `zustand`, `wert`, `ruf`, `traegt` fragen), Sprüche der eigenen Rüther, das Tagebuch und den nächsten
Morgen (Kater aus dem höchsten Pegel des Tages; Sonnenbrand hält an). Pakete hängen eigene Größen, Zustände, Umwelt- und
Nachtregeln als Daten ein.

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
| `phase` | `'fruehstueck'` | Phase: `frueh` 05:30, `fruehstueck` 07:00, `pool` 10:30, `mittag` 13:00, `siesta` 15:00, `nachmittag` 17:00, `abendessen` 18:30, `show` 20:00, `nacht` 21:30 bis 00:30 |
| `wetter` | `'regen'`, `['flut', 'nachflut']` | `schoen` (klar und nicht nach der Flut), `klar`, `regen`, `flut`, `nachflut`, `nass` (eines der drei), `aufzug` |
| `thema`, `ereignis` | `'weltlauf-weiss'`, `true` | Themenabend bzw. Ereignis läuft (`true` = irgendeines) |
| `ort`, `raum`, `draussen` | `'la-sal'`, `'out'`, `true` | Spieler steht in diesem Ort (Rechteck) bzw. auf dieser Karte (`'out'` oder Innenraum) |
| `bei`, `tut` | `'la-sal-tuer'`, `'wartet'` | (im Gespräch) Ort bzw. Tätigkeit der angesprochenen Figur laut Plan |
| `zustand`, `ohne` | `'betrunken'`, `['nass', 'voll']` | einer aktiv bzw. keiner aktiv |
| `wert`, `max` | `{ pegel: 60 }`, `{ satt: { bis: 20 } }`, `{ sonne: [45, 75] }` | Größe jetzt bzw. Höchstwert heute (Zahl = mindestens) |
| `hat`, `traegt`, `band` | `'dosenbier'`, `{ dosenbier: 2 }`, `{ tag: 'lange-hose' }`, `'gold'` | Tasche, Kleidung (Ding oder Tag), Bändchen mindestens |
| `ruf`, `merk`, `flag` | `{ personal: 5 }`, `{ bier: 1 }`, `{ 'familie-joerg.preis': true }`, `'zimmer'` | Ruf im Kreis, Gedächtnis der Figur (mit Punkt: einer anderen), Merker |
| `team`, `sats`, `mission` | `'viktor'`, `500`, `'missionen-buffet'` | Rüther reist mit, Sats reichen, Mission geschafft |
| `gesammelt`, `zaehler`, `heute` | `{ 'gastro-cocktails': 5 }`, `{ trinkgeld: 3 }`, `{ dosenbier: 2 }` | Einträge einer Sammlung (Zahl oder Kennungen), Zähler insgesamt bzw. heute |
| `einmal`, `nie` | `'liegen-brot'` | heute bzw. überhaupt noch nicht geschehen (gesetzt mit der Wirkung `einmal` bzw. `nie`) |
| `andrang`, `zufall` | `{ ort: 'la-sal', ab: 12 }`, `[0.3, 'salz']`, `[0.3, 'salz', 'fund']` | so viele Figuren am Ort; Tagesform (je Urlaubstag fest, für beide gleich; `'fund'` = mal Fundglück) |
| `nicht`, `alle`, `eins` | `{ nicht: { wetter: 'regen' } }` | Verschachtelung |

In Tagesabläufen (`figuren[].tag[].wenn`) und Ereignissen sind nur die Schlüssel der Welt erlaubt: `tag`, `wetter`, `thema`,
`ereignis`, `nicht`, `alle`, `eins` (die Uhrzeit regelt `von`).

### Wirkung

Ein Objekt. Ein Schlüssel, der eine Größe benennt, ändert sie (`{ satt: 35, pegel: 22, laune: -3 }`); Zuwachs läuft durch die
Faktoren der Größe (`plus`), der getragenen Sachen (`schutz`) und der Zustände (`mal`). Dazu:

| Schlüssel | Beispiel | Wirkung |
|---|---|---|
| `setze` | `{ kater: 0 }`, `{ kater: k => … }` | Größe auf einen Wert |
| `zustand`, `ende` | `{ 'zimmer-sauna': 120 }`, `'zimmer-sauna'` | Zustand auf Zeit (Urlaubsminuten) an bzw. aus |
| `gib`, `nimm`, `trage`, `lege` | `{ dosenbier: 2 }`, `'zimmer-hose'`, `'kopf'` | Tasche, anziehen, Kleidungsplatz leeren |
| `band`, `sats`, `ruf` | `'gold'`, `-300`, `{ personal: 2, englaender: -1 }` | Bändchen, Sats (über das Konto des Spiels), Ruf im Kreis (−50 bis 100) |
| `merke`, `merkeBei`, `flag`, `flagWeg` | `{ bier: '+1' }`, `{ 'familie-maita': { liege: true } }`, `{ zimmer: 'wing-3000' }` | Gedächtnis der Figur, einer anderen, Merker (`'+1'` zählt) |
| `sammle`, `tagebuch`, `sagt` | `{ 'entdecken-fotos': 'entdecken-regenpool' }`, `{ 'zimmer-tiere': { heute: ['zimmer-schwan', 'zimmer-elefant'] } }`, `'Text'` | Eintrag ins Album (`heute` = je Urlaubstag einer aus der Liste), Zeile ins Urlaubstagebuch, Meldung |
| `zaehle`, `einmal`, `nie` | `'dosenbier'`, `'liegen-brot'` | Zähler (insgesamt und heute), Merker für heute bzw. für immer |
| `zufall` | `[{ p: 0.3, wirkung: { … } }]` | Würfel (der Rest: nichts) |

Eine Liste `[{ wenn, wirkung }, …]` wendet jede Wirkung an, deren Bedingung gilt. Eine Funktion `k => …` ist der Notbehelf.

### (1) Figuren mit Tagesablauf

```js
figuren: [
  { id: 'familie-hildegard', name: 'Hildegard', gesicht: 'hildegard', tags: ['familie'],
    tag: [
      { von: '05:30', ort: 'la-sal-tuer', platz: 'schlange', tut: 'wartet aufs Frühstück' },   // Pflicht: ein Eintrag um 05:30 ohne Bedingung
      { von: '07:00', ort: 'la-sal', platz: 'sitz' },
      { von: '10:30', ort: 'pool-palace', platz: 'liege', wenn: { wetter: 'schoen' } },        // gleiche Zeit: der erste, dessen Bedingung gilt
      { von: '10:30', ort: 'salinas', platz: 'sitz' },
      { von: '21:30', weg: true },                                                              // nicht in der Welt
    ],
    rede: [ … ] },
  { id: 'gaeste-englaender', n: 24, versatz: 20, tags: ['englaender'], look: { hemd: '#FFFFFF' },   // 24 Figuren, jede etwas anders
    tag: [{ von: '05:30', weg: true }, { von: '06:00', ort: 'pool-palace', platz: 'liege', als: { form: 'handtuch' }, tut: 'reserviert' },
      { von: '12:30', ort: 'salinas', platz: 'theke', als: { hand: 'dose' } }, { von: '15:00', ort: 'pool-palace', platz: 'liege', als: { rot: 0.9 } }] },
  { id: 'gaeste-kellner', n: 4, tags: ['personal', 'kellner'], look: { hemd: '#28282F', hand: 'tablett' },
    tag: [{ von: '05:30', weg: true }, { von: '06:30', runde: ['la-sal', 'salinas', 'pool-palace'], takt: 20 }, { von: '15:00', weg: true }] },   // Runde und Schicht
],
```
- Aussehen: `gesicht: '<rüther>'` (echtes Gesicht als Kopf; nur Rüthers, Moshe, Maita) oder `bild: 'ibiza-welt/<paket>/<name>'`
  (PNG 64×64 der ganzen Figur) oder `look: { haut, haar, hemd, hose, kurz, hut: 'stroh' | 'kappe', brille, hand: 'dose' | 'tablett' |
  'handtuch' | 'besen' | 'klemmbrett' | 'handy', rot: 0..1 }` (was fehlt, würfelt der Seed). `als` am Planeintrag überschreibt es für
  die Dauer (`als: { form: 'handtuch' }` = nur ein Handtuch liegt da).
- `platz`: Art eines Platzes aus `ORTE[ort].spots` (`sitz`, `liege`, `bett` = sitzt bzw. liegt; alles andere steht). Jede Figur hat an
  jedem Ort ihren festen Platz; sind alle vergeben oder fehlt `platz`, steht sie an einer festen Stelle im Rechteck des Ortes.
- Die Figur geht zur Zeit `von` los, sichtbar über die Karte und durch die Türen; wer einen Innenraum betritt, findet die, die gerade
  dort sind. Ändert sich die Lage (Regen, Ereignis, Themenabend), gilt sofort der Eintrag, der jetzt passt, und sie geht von dort los,
  wo sie steht. `tags` (Figur und Eintrag) dienen anderen Bausteinen (`waechter` beim Schmuggeln).
- Sehr viele Figuren sind erlaubt (Test: 3.000 kosten unter 4 ms je Bild). Gruppen (`n`) teilen sich Gespräch und Gedächtnis.
- Bekannte Grenzen: Figuren weichen einander nicht aus; im Gespräch bleibt eine gehende Figur nicht stehen.

### (2) Ansprechen und Handeln

```js
rede: [   // der erste Eintrag, dessen wenn gilt, ist dran
  { wenn: { bei: 'la-sal-tuer' }, sagt: 'Um Viertel vor sechs stehen hier nur die, die es ernst meinen.' },
  { wenn: { merk: { bier: 1 } }, einmal: 'tag', sagt: 'Du schon wieder.' },                       // einmal: 'tag' | 'immer'
  { sagt: ['Junge, hast du was gegessen?', 'Setz dich gerade hin.'],                              // Liste = je Tag und Gespräch ein anderer
    wahl: [
      { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.',   // zeige: gesperrt sichtbar
        kostet: { dosenbier: 1 }, sagt: 'Na gut.', wirkung: { merke: { bier: '+1' }, ruf: { familie: 2 }, gib: { 'liegen-broetchen': 1 } } },
      { text: 'Brötchen schnorren', chance: { basis: 0.3, ruf: { familie: 0.1 }, zustand: { betrunken: -0.3 }, traegt: { 'schick': 0.1 }, wert: { laune: 0.002 } },
        gut: { sagt: 'Nimm zwei.', wirkung: { … } }, schlecht: { sagt: 'Abgezählt.', weiter: 'predigt' } },      // Würfel mit Folgen
      { text: 'Was gibt es heute?', tun: { karte: 'gastro-la-sal' } },                                            // tun: siehe (3)
    ] },
  { id: 'predigt', nur: true, sagt: '…', wahl: [ … ] },     // nur: true = nur über weiter erreichbar
],
```
Der Rahmen führt je Figur `merk.n` (Zahl der Gespräche) und `merk.tag` (letzter Urlaubstag). `kostet: { sats: 800 }` nimmt Sats.
`sagt` und `text` dürfen Funktionen `k => 'Text'` sein (Christian rechnet Preise um). Auch Gegenstände reden: ein Punkt mit `rede`.

### (3) Orte mit Funktion, Stellen, Karten

```js
orte: {   // Funktion eines Ortes aus orte.gen.js. offen darf je Ort nur ein Paket setzen, zugang, wirkt und tags jeder.
  'la-sal': { offen: [['07:00', '10:30'], ['18:30', '21:30']], zu: 'La Sal hat zu.',                 // oder { sa: […], sonst: […] } oder Bedingung
    zugang: [{ wenn: { ohne: 'nass' }, sonst: 'So tropfnass kommst du hier nicht rein.' },
             { wenn: { eins: [{ zeit: ['05:30', '17:00'] }, { traegt: { tag: 'lange-hose' } }] }, sonst: 'Abends nur mit langer Hose.' }] },
  'spa': { wirkt: { erholung: 8 } },                                                                  // solange man dort ist, je Stunde
},
punkte: [   // antippbare Stellen: Theke, Regal, Schild, Motiv, Fundstück, Tier. Die Gruppe läuft hin, dann passiert tun bzw. rede.
  { id: 'gastro-salinas-theke', ort: 'salinas', platz: 'theke', i: 0, name: 'Bar', zeichen: 'glas', tun: { karte: 'gastro-salinas' } },
  { id: 'entdecken-regenpool', ort: 'pool-palace', name: 'Motiv', zeichen: 'kamera', wenn: { wetter: 'regen' }, tun: { wirkung: { sammle: { … } }, sagt: 'Klick.' } },
  { id: 'entdecken-fund1', karte: 'out', at: [[52, 105], [56, 105]], wechselt: true, zeichen: 'lupe', wenn: { zufall: [0.4, 'fund1', 'fund'] }, tun: { … } },
],
karten: {
  'gastro-salinas': { name: 'Salinas Lobby Bar', ort: 'salinas', ai: true, warte: 2, ruf: 'personal', art: 'bar', sammlung: 'gastro-cocktails',
    posten: [
      { id: 'gastro-schirmchen', name: 'Schirmchen Royal', text: 'Mehr Schirm als Drink.', wirkung: { pegel: 22, laune: 6 }, sagt: 'Salud!' },
      { id: 'gastro-goldrand', name: 'Goldrand', band: 'gold', wirkung: { pegel: 15, laune: 10 } },             // nur mit besserem Bändchen
      { id: 'gastro-flasche', name: 'Flasche zum Mitnehmen', preis: 300, ohneEintrag: true, wirkung: { gib: { dosenbier: 2 } } },
    ] },
},
```
- Ein Ort, dessen Kennung der eines Innenraums gleicht, ist der ganze Raum: `offen` und `zugang` gelten an seiner Tür (die Gruppe
  bekommt den Text und bleibt draußen). Orte innerhalb einer Karte sind Bereiche; ihre Regeln gelten für Karten und Aktivitäten dort.
- Punkt: Stelle über `ort` (+ `platz`, `i`) oder `at: [x, y]` (+ `karte`); `zeichen`: `ausruf`, `frage`, `glas`, `teller`, `kamera`,
  `stern`, `hand`, `tuch`, `bett`, `lupe`, `tuer`, `dose`, `karte`; oder `bild` (PNG 64×64); `wenn` = sichtbar.
- `tun`: `{ karte }` · `{ aktivitaet }` · `{ mission }` · `{ platz: [aktivität, i] }` · `{ album: true | '<sammlung>' }` · `{ rede: [ … ] }` ·
  `{ wirkung, sagt }` (benutzen, kaufen, abgeben, hinsetzen als Wirkung oder Aktivität).
- Karte: `ai: true` = all inclusive ab Bändchen `band` (Vorgabe `blau`), sonst `preis` in Sats (an der Karte oder am Posten). Bestellen
  hat eine Wartezeit: `warte` Urlaubsminuten mal Andrang am Ort, Ruf im Kreis `ruf` und Zustand. Trinkgeld (100 Sats = 1 Punkt Ruf)
  bietet der Rahmen an, sobald die Karte `ruf` nennt. Mit `sammlung` ist jeder Posten ein Eintrag der Sammlung (Cocktailkarte,
  Buffet-Pass), gesammelt beim Bestellen. Posten: `wenn` + `sperre` (gibt es gerade nicht), `versteckt`, `tagebuch`.
- Der Rahmen zählt mit: `karte:<id>`, `art:<art>` bzw. `bestellt`, `trinkgeld`, `dosenbier`, `akt:<id>` (Bedingungen `zaehler`, `heute`).
  „Ab dem dritten schwankt die Karte“ ergibt sich aus dem Pegel (Zustand `betrunken` ab 60).

### (4) Urlaubsgefühl

Grundpaket (`js/ibiza/basis.js`, Raten je Urlaubsstunde): `satt` (−7, morgens 30), `pegel` (−10, morgens 0), `sonne` (−2; draußen bei
schönem Wetter +9, mittags +15), `erholung` (−1, nachts +40 minus Kater), `laune` (pendelt zu 55), `nass` (−45; Regen +300),
`kater` (−8; morgens aus dem höchsten Pegel ab 60). Zustände: `hungrig` (satt ≤ 20), `pappsatt` (≥ 90), `angeheitert` (Pegel 25–59),
`betrunken` (60–84), `voll` (≥ 85), `gebraeunt` (Sonne 45–74), `sonnenbrand` (≥ 75), `erholt` (≥ 75), `urlaubsreif` (≤ 15),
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
},
umwelt: [{ wenn: { ort: 'pool-palace', wetter: 'schoen' }, wirkt: { erholung: 6 } }],          // Raten aus der Umgebung
nacht: [{ wenn: { max: { 'gastro-zucker': 80 } }, wirkung: { tagebuch: 'Die Nacht war zappelig.', erholung: -10 } }],   // beim Tageswechsel
sprueche: [{ wenn: { ort: 'pool-palace', wetter: 'regen' }, wer: 'viktor', sagt: 'Ich hab es gesagt: Wasser.' }],     // eigene Rüther, etwa jede Minute einer
```
Das Urlaubstagebuch füllt sich von selbst (Zustände mit `tagebuch`, Sammlungen, Bestellungen, Missionen, Ereignisse) und über die
Wirkung `tagebuch`. Getragene Sachen wirken über `schutz: { sonne: 0.4 }` (Faktor auf Zuwachs).

### (6) Tasche, Kleidung, Bändchen

```js
dinge: {
  'zimmer-strohhut': { name: 'Strohhut', text: '…', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.4 }, zeichne: { form: 'strohhut', farbe: '#F0D48A' } },
  'zimmer-hose': { name: 'Lange Hose', platz: 'beine', tags: ['lange-hose'], zeichne: { form: 'hose', farbe: '#28282F' } },
  'liegen-broetchen': { name: 'Brötchen', stapel: 6, bild: 'ibiza-welt/liegen/broetchen', benutzen: { wirkung: { satt: 12 }, sagt: 'Trocken.', wenn: { … }, sperre: '…', bleibt: false } },
},
```
Kleidungsplätze: `kopf`, `augen`, `oben`, `beine`, `fuss`, `hand` (einer je Platz). `zeichne.form`: `strohhut`, `kappe`, `brille`, `hose`,
`hemd`, `schuhe`, oder `zeichne.bild` (PNG 64×64, das Gesicht in der Mitte frei). Bändchen: `ohne`, `blau` (all inclusive, Start),
`gold`; gesetzt mit der Wirkung `band`. Grunddinge, die mehrere Pakete nutzen: `dosenbier` (benutzbar: Pegel +14), `handtuch`,
`zimmerkarte` (Start: je ein Handtuch und eine Zimmerkarte). Jedes Ding muss irgendwo zu bekommen sein (`gib`).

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
Stelle, die ihn vergibt (`wenn` des Punktes: Ort, Uhrzeit, Wetter, Zustand). Ein Paket darf Einträge in die Sammlung eines anderen
hängen: dieselbe Sammlungskennung, eigene Eintragskennungen. Der Screen „Album“ zeigt alle Sammlungen, fehlende Einträge mit
`hinweis`, `geheim` als „???“. Jeder Eintrag muss erreichbar sein (Prüfpflicht).

### (8) Weltuhr

```js
themen: { mo: { id: 'weltlauf-weiss', name: 'Weiße Nacht', von: '18:30', bis: '00:30', text: 'Heute Abend: alles in Weiß.' } },   // je Wochentag einer
ereignisse: [
  { id: 'weltlauf-feueralarm', name: 'Feueralarm', text: 'Feueralarm! Alle in die Lobby.', chance: 0.12, von: ['10:00', '19:00'], dauer: 45, tagebuch: '…', wirkung: { laune: -3 } },
  { id: 'weltlauf-hochzeit', name: 'Hochzeit am Strand', tage: ['sa'], um: '17:00', dauer: 120, wenn: { wetter: 'schoen' } },   // geplant
],
```
Die Lage `k.l` = `{ ms, tag, wt, min, zeit, phase, wetter, thema, ereignisse, sig }`. Themenabend und Ereignis werden angesagt, stehen in
Bedingungen (`thema`, `ereignis`) und werfen Tagesabläufe um (`wenn: { ereignis: 'weltlauf-feueralarm' }` am Planeintrag). Zufällige
Ereignisse würfelt der Seed je Urlaubstag (für beide gleich). „Nach der Flut“ ist `wetter: 'nachflut'` (25 echte Minuten nach einem
Unwetter mit Höchstpegel ab 0,3). Die Phasen sind fest (Tabelle „Bedingung“).

### (9) Nebenbei-Aktivitäten

```js
aktivitaeten: {
  'zimmer-sauna': { form: 'dauer', name: 'Sauna', text: 'Schwitzen.', ort: 'spa', min: 30, sek: 6, wirkt: { erholung: 40 }, wenn: { … }, sperre: '…',
    ende: { zustand: { 'zimmer-sauna': 120 }, tagebuch: '…' }, abbruch: { laune: -1 } },          // min = Urlaubsminuten Wirkung, sek = echte Dauer
  'gastro-anstehen': { form: 'anstehen', name: 'Anstehen', ort: 'la-sal-tuer', min: 2, ruf: 'personal', dran: { karte: 'gastro-la-sal' },
    vor: { chance: { basis: 0.2 }, gut: { sagt: '…' }, schlecht: { sagt: 'Ey!', wirkung: { ruf: { personal: -2 } } } } },   // Vordrängeln
  'liegen-schmuggeln': { form: 'weg', name: 'Brötchen schmuggeln', start: { gib: { 'liegen-broetchen': 3 } }, ziel: 'wing-3000', waechter: ['kellner'], r: 3, sek: 0,
    erwischt: { nimm: { 'liegen-broetchen': 3 }, ruf: { personal: -3 } }, erwischtText: '…', geschafft: { … }, geschafftText: '…', abbruch: { … } },
  'liegen-liege': { form: 'platz', name: 'Liege', ort: 'pool-palace', platz: 'liege', kostet: { handtuch: 1 }, pleite: 'Ohne Handtuch keine Liege.',
    min: 240, teilen: 'ibiza-liege', frei: { laune: 5 }, besetzt: 'Da liegt schon ein Handtuch.', knopf: 'Handtuch drauf' },
},
```
- `dauer`: bleiben, bis der Balken voll ist (weggehen bricht ab). `anstehen`: Wartezeit aus Andrang und Ruf, Vordrängeln als Würfel,
  danach `dran` (ein `tun`). `weg`: etwas von A nach B bringen; kommt eine Figur mit einem der `waechter`-Tags näher als `r` Felder,
  ist man erwischt (die Runden des Personals entscheiden, wann es klappt); geht über Karten und Türen hinweg. `platz`: jeder Platz
  dieser Art am Ort wird antippbar; belegt ist er durch eine Figur (ihr Planeintrag mit diesem `platz`), durch den anderen Spieler
  (`teilen` = Online-Art) oder durch einen selbst. Gestartet werden die ersten drei über `tun: { aktivitaet }`.
- Mitmachen mit Auswahl und Würfel (Bingo, Bogenschießen, Wassergymnastik) ist ein Gespräch mit `chance` an einem Punkt oder einer
  Figur; die Stempelkarte ist eine Sammlung.

### (10) Missions-Startpunkte (zweite Welle)

```js
starts: [{ id: 'missionen-buffet', mission: 'iw-buffet', name: 'Buffet um sechs', text: '…', ort: 'la-sal-tuer', platz: 'schlange', i: 0,   // oder at / figur: 'familie-hildegard'
  wenn: { zeit: ['05:30', '10:30'] }, sperre: '…', sats: 4000, again: 400, wirkung: { ruf: { familie: 3 } }, tagebuch: '…' }],
quest: { missions: [{ id: 'iw-buffet', … }], enemies: { 'iw-kellner': { … } }, themes: { 'iw-buffet': { … } } },   // Datenform: docs/jahr-2027.md (3)
```
An der Stelle steht eine Markierung (mit `figur` über der Figur, die Mission ist dann eine Option im Gespräch). Antippen zeigt Name,
Text und Belohnung; „Los“ startet die Mission mit der Reisegruppe (Missionen mit `solo` mit dem stärksten eigenen Exemplar). Danach
steht man wieder an derselben Stelle, der Rahmen bucht: `sats` beim ersten Erfolg, `again` (Vorgabe 10 %) bei jedem weiteren,
`wirkung`, Tagebuch. Geschafft = Bedingung `mission: '<start>'`.

### (11) Spielstand und Online-Welt

- `save.ibiza` gehört dem Rahmen (`cleanStand` prüft ihn bei jedem Öffnen; alte, kaputte und bearbeitete Stände ergeben immer einen
  gültigen Stand). Pakete speichern über Wirkungen (Merker `flag`, Gedächtnis, Zähler, Sammlungen) oder im eigenen Teil
  `k.s.pakete[<paket>]`, den `clean(raw)` des Pakets prüft (`raw` kann alles sein).
- Online: `online: { kinds: { 'ibiza-liege': platzArt({ orte: ['pool-palace'], max: 6 * 3600_000 }) } }` (`import { platzArt } from '../kern.js'`):
  fertige Art für geteilte Plätze (wer zuerst kommt, hat ihn, bis die Zeit um ist; der Besitzer gibt mit `bis: 0` frei). Eigene Art:
  `{ clean(d) → d | null, apply(fach, { id, t, d }, { players }) }` wie in `docs/jahr-2027.md` (9). Der Rahmen sendet beim Reservieren
  und liest das Fach höchstens alle zwei Sekunden. Jede Nachricht kostet ntfy-Kontingent: selten senden. Lokal ist die Online-Welt aus;
  nie ins echte Topic testen.
- Eigene Logik, die sich nicht als Daten sagen lässt: `on: { tag(k) (neuer Urlaubstag), ort(k, ort) (Spieler betritt einen Ort),
  minute(k) (jede Urlaubsminute) }`, dazu Funktionen als Bedingung, Wirkung und Text.

### (12) Bedienung

Oben links: Wochentag, Urlaubszeit, Phase bzw. Themenabend, Wetter, Ort, aktive Zustände. Unten links: Tasche (Dinge benutzen, Kleidung
an und aus, Bändchen), Tagebuch (Größen, Zustände, Ruf, heute und gestern), Album (Sammlungen), Test. Gespräch, Karte, Aktivität,
Platz und Mission erscheinen als Blatt unten. Pakete bauen keine eigene Oberfläche; fehlt etwas, Notausgang (unten). Eigene CSS nur
für eigene Bilder: `css/ibiza/<paket>.css`, Klassen `.iw-<paket>-…`.

### (13) Ortsdaten

`js/ibiza/orte.gen.js`: `ORTE[<id>] = { name, map: 'out' | '<Innenraum>', rect: [x0, y0, x1, y1], kind, tags, spots: { sitz: [[x, y], …],
theke, liege, bett, stehen, schlange, tuer: [[x, y, '<ziel>']] } }` in Kacheln der jeweiligen Karte. Jetzt vorläufig: `lobby-palace`,
`rezeption`, `salinas`, `la-sal`, `la-sal-tuer`, `xtra-time`, `pool-palace`, `shop`. Der Karten-Agent ersetzt die Datei durch die
vollständige Fassung; Pakete lesen sie nur. Fehlt ein Ort oder Platz, den ein Paket braucht: im Bericht nennen, nicht selbst
eintragen (bis dahin mit `at: [x, y]` arbeiten).

## Feste Kennungen (Schnittstelle zwischen den Paketen)

Damit keiner auf den anderen wartet. Ein Verweis auf etwas, das (noch) fehlt, bricht nichts (die Bedingung gilt nicht, die Wirkung
tut nichts); nach dem Zusammenführen prüft `test/ibiza-welt/rahmen.test.mjs` (`pruefeNaehte`) alle Verweise.

| Was | Kennungen |
|---|---|
| Figuren `familie` | `familie-hildegard`, `familie-christian`, `familie-micha`, `familie-ramona`, `familie-viktor`, `familie-maita`, `familie-joerg`, `familie-stefan`, `familie-moshe` |
| Figuren `gaeste` | `gaeste-englaender` (Gruppe), `gaeste-kellner`, `gaeste-animateur`, `gaeste-putzkolonne`, `gaeste-poolboy`, `gaeste-rezeption`, `gaeste-security` |
| Tags an Figuren | `familie`, `kraemer`, `englaender`, `personal` (alle vom Haus), dazu `kellner`, `security`, `animateur`, `putzkolonne`, `tier` |
| Ruf-Kreise | `personal`, `englaender`, `familie`, `kraemer` |
| Tags an Kleidung | `lange-hose`, `schick`, `sonnenschutz`, `sonnenbrille`, `badesachen` |
| Dinge | Grundpaket `dosenbier`, `handtuch`, `zimmerkarte`; `zimmer-strohhut`, `zimmer-sonnenbrille`, `zimmer-hose`, `zimmer-sonnencreme`; `liegen-broetchen` |
| Sammlungen | `gastro-cocktails`, `gastro-buffet`, `entdecken-fotos`, `entdecken-fund`, `entdecken-tiere`, `zimmer-tiere` (Handtuch-Tiere), `gaeste-stempel` |
| Ereignisse `weltlauf` | `weltlauf-reisebus`, `weltlauf-hochzeit`, `weltlauf-jga`, `weltlauf-stromausfall`, `weltlauf-feueralarm` |
| Merker (`flag`) | `zimmer` = Kennung des Flügels mit dem eigenen Zimmer (setzt `zimmer`) |
| Online-Art | `ibiza-liege` (`liegen`) |
| Missionen | Startpunkte `missionen-<name>`, Quest-Kennungen `iw-<name>` |

Wer `offen` setzt: `gastro` für Restaurants und Bars (La Sal, Salinas, Poolbars, Xtra Time, First, Wine, Nassau, Beachouse, Portofino,
Sa Prunera …), `zimmer` für Zentropia, Shops, Lobby, Rezeption und Flügel, `strand` für Kinderclub, Theater und Kongresszentrum.
`zugang`-Regeln darf jedes Paket an jeden Ort hängen (verbotene Ecken, Stromausfall).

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
Blöcke des Rahmens selbst heißen `ibiza:welt` (`js/app.js`, `js/quest/view.js`, `js/audio.js`).

## Prüfpflichten

`pruefePaket('<paket>')` (im Stub-Test) prüft: Kennungen; jede Figur hat einen vollständigen Tag (Eintrag um 05:30 ohne Bedingung,
bekannte Orte und Plätze, nur Welt-Bedingungen, Bild oder Gesicht vorhanden); jedes Gespräch hat einen Einstieg, bekannte
Bedingungen und Wirkungen, gültige Sprünge; Orte stehen in `orte.gen.js`; jede Karte hat Posten mit Wirkung und lässt sich irgendwo
öffnen; jedes Ding ist zu bekommen, Kleidung ist zu sehen; jeder Sammlungseintrag ist erreichbar; Zustände nennen bekannte Größen und
haben einen Auslöser; jede Aktivität hat eine gültige Form und lässt sich starten; Ereignisse und Themenabende sind gültig;
Startpunkte haben Mission und Stelle; `clean` hält Müll aus und ist stabil; Online-Arten lehnen Müll ab; alle genannten Bilder
existieren; die Welt läuft mit dem Paket einen Urlaubstag durch.

Darüber hinaus Pflicht je Paket, mit eigenen Tests (`testWelt()` aus `hilfe.mjs` fährt die Welt ohne Browser, Vorbild
`test/ibiza-welt/probe.test.mjs`):
- `familie`, `gaeste`: jede Figur zu jeder Phase am gewollten Ort (auch bei Regen, Flut, nach der Flut, bei jedem Ereignis); zu jedem
  Ort und jeder Phase des Plans ein eigener Spruch; Bestechen, Gedächtnis und Ruf wirken in einem späteren Gespräch.
- `gastro`: jede Karte zu ihren Zeiten bestellbar, jeder Posten wirkt spürbar anders (kein Posten ohne Größe), Cocktailkarte und
  Buffet-Pass vollständig sammelbar, drei Drinks führen zu `betrunken`, Bändchen- und Preisregeln greifen.
- `zimmer`: Kleidung kaufen, tragen, sichtbar, Dresscode öffnet die Tür; Bändchen wechseln; Zimmerkarte verlieren und zurück;
  Handtuch-Tier wechselt je Urlaubstag, alle sammelbar.
- `entdecken`: jedes Motiv, Tier und Fundstück unter seiner Bedingung erreichbar (Stelle begehbar, Bedingung tritt ein).
- `strand`, `weltlauf`: jede Vorstellung, jeder Themenabend und jedes Ereignis findet statt, wird angesagt und ändert sichtbar
  Tagesabläufe; „nach der Flut“ ändert Orte und Figuren.
- `liegen`: Reservieren gegen Engländer und gegen den anderen Spieler (Online-Art mit eigenem Merge-Test), Ruf ändert Wartezeiten,
  Schmuggeln gelingt und scheitert je nach Runde des Personals.
- `missionen`: jede Mission ein Durchlauf mit der echten Engine bis zum Erfolg, Start aus der Welt, Buchung.

Testbefehl (alles muss durchlaufen): `node --test "test/*.test.mjs" "test/jahr/*.test.mjs" "test/ibiza-welt/*.test.mjs"`. Lastabhängige
„Leistung …“-Tests einzeln nachprüfen, nie abschwächen. Im Browser jeden neuen Ort, jede Karte, jede Figur mindestens einmal ansehen,
Konsole ohne Fehler; gibt es keine Browser-Werkzeuge, steht das im Bericht.

## Starten und Stellen

- Server aus dem eigenen Worktree: `python tools/serve.py <port>`; `http://localhost:<port>/?debug=1&slot=7` (eigener Spielstand
  `ruether-go-7`), `localStorage['ruether-go-pin'] = 'ok'`, Service Worker abmelden, Handybreite. Im Debug-Menü „Alle Rüthers fangen“,
  dann „Ibiza erkunden (Vorschau August)“. Die Welt merkt sich die Stelle und setzt dort fort.
- Knopf **Test** in der Welt: Phase und Wochentag anspringen, +1 Stunde, Wetter der Welt (`schoen`, `regen`, `flut`, `nachflut`, nach
  Plan), jede Größe per Regler, alle Dinge, Bändchen wechseln, Stand zurücksetzen. Das Wetter der Welt ändert Figuren, Bedingungen
  und Zustände; Regen und Flut im Bild löst weiter der Knopf „Regen“ der Vorschau aus (er wirkt auch auf die Welt).
- Konsole: `__welt.stelle({ zeit: '18:30', tag: 'sa', wetter: 'regen', werte: { pegel: 70 }, gib: { dosenbier: 3 }, band: 'gold', flag: { … }, neu: true })`,
  `__welt.sprich('<figur>')`, `__welt.punkt('<punkt>')`, `__welt.tun({ karte | aktivitaet | mission | … })`, `__welt.stand`, `__welt.lage`,
  `__welt.hud()`, `__welt.blatt`. Die Gruppe versetzen: `for (const u of __quest.debug().st.units) { u.x = 55.5; u.y = 105.5; u.path = []; }`.
- Ein Zeitsprung lässt höchstens vier Urlaubsstunden auf den Zustand wirken; ein Sprung über das Tagesende löst die Nacht aus.
- In Tests: `testWelt({ t, sats, team, rng, online, wetter })` → `{ welt, e, view(karte, x, y), vor(minuten) }`; `fakeG()` für das Zeichnen.

## Offen im Rahmen

- `orte.gen.js` ist vorläufig (acht Orte). Die Tests des Rahmens nennen diese acht; ändert der Karten-Agent ihre Kennungen oder
  Plätze, sind `test/ibiza-welt/probe/paket.js` und die Tests anzupassen.
- Bei `dauer` sieht man die eigene Figur nicht sitzen oder liegen. Geräusche gibt es nur als Klangfarbe (dumpf), keine eigenen Töne
  je Ort. Tageslicht liegt nur draußen über dem Bild.
- Zwei-Spieler-Plätze sind gegen den echten Bus nicht geprüft (lokal ist die Online-Welt aus), nur der Merge im Test.
