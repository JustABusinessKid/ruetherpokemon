# Ibiza-Welt, Paket „chaos“: Übergabe

Punkte 18 (Katastrophen selbst auslösen) und 22 (Unwetter als Spielplatz).

| Datei (`js/ibiza/chaos/`) | Inhalt |
|---|---|
| `index.js` | setzt die Teile zusammen, `clean`, `on.tag`, `on.minute`, `gehoert` |
| `hebel.js` | zehn Auslöser (`HEBEL`), ihre Ereignisse, das Richten |
| `kette.js` | Küche zu → Andrang → Bier leer → Aufstand, Verhandlung, Ersatzfass, offene Zimmer, `engpaesse` |
| `sturm.js` | `chaos-sturm`, Schirmflug (`flug`, `lande`, `landeplatz`), Flugtafel, Badeinsel |
| `flut.js` | Tablettbahnen und Noten, Boote aus Möbeln, Treibgut, hohe Stellen, Wischtag |
| `strandgut.js` | 24 Funde, zwölf Stellen, Mitsammler, Besitzer |
| `gewitter.js` | das Gewitter als reine Rechnung: Akte, Wolkenkante, Regenwand, Blitze, Donner, Spuren (für beide Spieler gleich) |
| `gewitter-welt.js` | was es mit der Welt macht: Ereignis `chaos-sturm`, Ansagen, Räumung, Warnung, Einschlag neben der Gruppe, Sprüche, Dinge zu tun |
| `../bild/gewitter.js`, `gewitter-malen.js` | Bild, Licht und Ton dazu; `kronen.gen.js`, `fenster-innen.gen.js` aus `tools/ibiza/kronen.py`, `fenster_innen.py` |
| `folgen.js` | der Tag danach, Aushang, „Man hört“, Sammlungen |
| `stand.js` | Spielstand `k.s.pakete.chaos`, Bremse, Helfer |
| `../bild/chaos.js` | Bildschicht; führt auch Schirmflug, Tablett und Treibgut je Bild |

## Auslöser

| Punkt | Wo | Ereignis | richten |
|---|---|---|---|
| `chaos-sicherung` | `personal` 12/11 | `weltlauf-stromausfall` | drei Hebel, `weltlauf-sicherung` |
| `chaos-melder` | `lobby-palace` 23/27 | `weltlauf-feueralarm` | `chaos-tafel`, Vorplatz 54/60 |
| `chaos-haupthahn` | Wirtschaftshof 122/46 | `chaos-wasser-weg` oder `chaos-rohrbruch` | dort |
| `chaos-zapfhebel` | Bossa Bar 47/118 | `chaos-zapfhahn` | dort |
| `chaos-regler` | Bühne 99/84 | `chaos-musik` | dort |
| `chaos-pumpe` | Pool Palace 43/107 | `chaos-fontaene` | dort |
| `chaos-pruefhahn` | `lobby-palace` 1/26 | `chaos-sprinkler` | dort |
| `chaos-mikrofon` | `lobby-palace` 25/22 | `chaos-freibier` oder `chaos-buffetsturm` | dort |
| `chaos-kuehlhaus` | `personal` 17/17 | `chaos-kueche-zu` | dort |
| `chaos-klima` | `dach-lobby` 15/2 | `chaos-hitze` | dort |

Jeder geht einmal am Tag und ist eine `tat`. Bremse (`bremse(k)`, Liste `GROSS`): nie zwei Großereignisse zugleich, höchstens drei am Tag, keins bei Flut.
Kleine Ereignisse (Zapfhahn, Musik, Fontäne, Sprinkler, Durchsagen, Kühlwand) zählen nicht.

## Die Kette in Zahlen (Urlaubsminuten)

Strom weg, +4 `chaos-kueche-zu`, +5 `chaos-durst` (ab 18:30 `chaos-durst-abend` an der Lobbybar). Vier Schübe, bis zu 48 Figuren stehen auf festen Feldern an.
Bier 100, je Minute −0,055 je Figur an der Theke (rationiert ×0,45, Freibier ×1,4). Bei 0 `chaos-bier-leer`, die Wut steigt um 1,6 bis 2,2 je Minute, ab 70
`chaos-aufstand` (110 min: `chaos-zug-1` Lobby, `-2` Liegen holen, `-3` Barrikade). Vom Hebel bis zum Aufstand rund 90 Minuten, also 7 bis 8 echte.
Durst machen auch `chaos-wasser-weg`, `chaos-hitze` und `chaos-freibier`. Kein Durst vor 10:30, nach 23:30, bei Alarm, Sturm oder Flut. Um 00:30 hört alles auf.

Eingreifen: Strom an (`chaos-m-held`), Dani rationieren lassen, Fass rollen (`chaos-fass`, Bier +70, Wut −35) oder verstecken, Dosenbier verkaufen (90 bis 350 Sats),
hetzen, beruhigen, Sprecher werden, vermitteln. Ergebnis `freibier`, `pommes`, `vorrecht`, `handschlag` oder `vertagt` gilt am nächsten Tag (`teil(k).gestern`).

Feueralarm: Die Haustüren sind zu (`weltlauf`), hinein geht es durch `chaos-flucht-0..2` neben den Eingängen von `wing-2000`, `-3000`, `-4000`; im Flur `chaos-offen-0..2`.

## Für andere Pakete

- Ereignisse: `chaos-kueche-zu`, `chaos-bier-leer`, `chaos-aufstand`, `chaos-sturm`, `chaos-durst`, `chaos-durst-abend`, `chaos-strandgut`, `chaos-wischtag` und die der Auslöser. Auslösen mit `loese: { '<id>': Minuten }`.
- Fahrzeuge: `chaos-schirm` (Luft), `chaos-tablett`, `chaos-boot-koffer`, `-sofa`, `-kuebel` (Land), `chaos-badeinsel` (Wasser).
- Diebesgut mit `hehler`: `chaos-trinkgeldglas`, `-wecker`, `-fernglas`, `-guertel`, `-glastropfen`, `-wettbuch`, `-pfeife`, `-festplatte`, `-musterkoffer`, `-katzendose`.
- Figuren: `chaos-costa` (Hoteldirektion), `chaos-sonntag`, `chaos-zwillinge`, `chaos-wischer`.
- Sammlungen: `chaos-momente` (12), `chaos-hebel` (10), `chaos-landungen` (13), `chaos-strandgut` (12).

## Neue Bausteine (Notausgang)

| Datei | Baustein |
|---|---|
| `kern.js`, `figuren.js` | `anhang: [{ tags, tag: [Planeintrag] }]`: Solange `wenn` gilt, geht der Eintrag dem eigenen Tagesablauf vor. Wer nicht da oder schon daheim ist, kommt nicht. `at: [[x, y, wenn?], …]` vergibt feste Felder, jedes einmal |
| `kern.js` | `engpaesse: [{ wenn, trifft: (posten, karte, k) => bool, grund }]`: Posten stehen auf jeder Karte, sind aber aus |
| `kern.js` | Tageswechsel: selbst ausgelöste Ereignisse (`s.eigen`), die älter als gestern sind, fallen weg wie beim Laden |
| `uhr.js` | `ort: '<id>'` am Ereignis: Ort im Programm, wenn die Tabelle `WO` ihn nicht kennt |
| `wind.js` | `sturm: true` am Ereignis: Windstufe 3, solange es läuft, sonst an dem Tag windig, immer aus Süden; `wetter.boe` geht vor |
| `welt.js`, `bild/index.js` | `hell(l, L, karte, v)` einer Bildschicht ändert das Licht der Karte |

## Wann man es erlebt

Sturm Donnerstag und Sonntag 12:45 bis 14:15, Ansage zum Frühstück. Der Schirm hebt an jedem Tag ab Windstufe 2 ab. Wischtag (Tablett) Montag und Freitag 14:00 bis 15:15,
sonst Sprinkler oder Rohrbruch. Boote bei Flut oder Rohrbruch. Strandgut 150 Minuten nach jedem Sturm, Sandsturm oder jeder Flut; nach gut einer Stunde haben die anderen alles.

Hüte, Stühle, Handtücher und anderes Zeug fliegen im Sturm nicht mehr herum. Was danach als Strandgut daliegt, hat das Meer gebracht, oder es blieb beim Rennen
liegen. Hüte aus alten Ständen (`hut`) gibt `index.js` in der ersten Urlaubsminute zurück.

## Das Gewitter

Der angesagte Sturm (`chaos-sturm`, Donnerstag und Sonntag) ist seit dem 28.12.2026 ein Gewitter; angesagt wird es zum Frühstück und um 10:30.

| Akt (Ereignis) | Minute ab 12:45 | Was geschieht |
|---|---|---|
| `chaos-g-aufzug` | 0 bis 20 | Windstille, die Wolkenkante läuft vom Meer über die Karte, Wetterleuchten ohne Ton, ab Minute 8 Pfiff und Räumung (`chaos-g-raeumung`, bis 76), erste Tropfen |
| `chaos-g-front` | 20 bis 28 | Böenwalze, die Regenwand läuft von Süden nach Norden (`wandY`), Donner nach 2 bis 8 Sekunden |
| `chaos-g-hoch` | 28 bis 60 | 24 Einschläge reihum in acht Gegenden (`ZIELE`: sieben Plätze und `fern`), also drei an jedem Hauptplatz, alle so nah, dass sie dort auf dem Handy im Bild stehen; dazwischen Blitze am Himmel, an zwei von drei Tagen Hagel |
| `chaos-g-abzug` | 60 bis 76 | der Donner kommt später und tiefer, Regen dünn, Dachrinnen laufen |
| `chaos-g-danach` | 76 bis 90 | Pfützen spiegeln den Himmel, Dampf, tropfende Bäume, Regenbogen oder Sterne; im Bild noch 45 Minuten länger |

- **Wetter:** `himmelIm(tag, min)` liefert `uhr.js lage()` das Wetter des geplanten Gewitters. Während es läuft, gelten `regen`, `gewitter` und `aufzug` wie im echten Unwetter,
  also auch alles, was andere Pakete daran hängen. Von Hand gestelltes Wetter (`setWetter`, `L.fest`) geht vor. `wetter.boe` bestimmt den Wind.
- **Echtes Unwetter:** `gewitterVon(L)` erkennt auch die Schauer aus `showers()` und verteilt dieselben Akte auf ihre Länge.
- **Blitz:** `{ n, t, art: leuchten | himmel | einschlag, m, ziel, nach, kraft }`, `t` in ms seit Beginn. Mindestens 2,6 Sekunden Abstand, höchstens zweimal Nachzucken: nie mehr als
  drei Helligkeitssprünge je Sekunde. Bei `prefers-reduced-motion` ein weiches Aufhellen.
- **Bild des Einschlags** (`bild/gewitter.js`): erst Licht mit harten Schatten und Lichthof, dann die Wolkenbank, zuletzt der Bolzen, der immer vom oberen Bildrand bis auf die Stelle
  reicht (`platziert`). Liegt die Stelle außerhalb oder zu dicht unter dem Rand (`trifft`), zuckt es stattdessen in der Wolke. Das Schattenbild rechnet in den 900 ms davor für den
  Ausschnitt, den eine laufende Gruppe bis zum Ende noch sieht (`ausblick`). Palmen, Bäume, Häuser stehen in der Höhenkarte; Schirme, Liegen und Schilder bekommen ihren Schatten als
  Form (`FORM`). Drinnen sacken die Lampen je Blitz einmal ab, erst wenn er ausgezuckt hat.
- **Räumung:** Ab Minute 8 sind die Statisten fort. `REGEN` (gaeste/bau.js) gilt dann nicht, benannte Gäste nehmen also ihren Eintrag für drinnen statt eines Sonnenschirms; das Personal
  an Becken und Strand geht nach dem Aufzug unter ein Dach (`LEER` in gewitter-welt.js). Wer neu an Pool oder Strand arbeitet, braucht dort einen Eintrag.
- **Sätze:** `kommentar` sagt im selben Gewitter nichts zweimal; der Topf `dunkel` gilt nur bei Stromausfall.
- **Donner:** `donnerNach(m)` = m / 343 / 2 Sekunden. `env.ton({ donner: { art, kraft, drin } })` und `env.ton({ klima: { dach, hagel, wand } })` (js/audio.js).
- **Warnung:** Wer auf dem Höhepunkt im Wasser, am offenen Strand, unter einer Krone oder auf dem Dach steht, wird gewarnt, nach zehn Sekunden knistert es, der nächste Blitz, der sonst am
  Himmel zuckte oder weit weg einschlug, trifft zwei Felder neben ihm (`NEBEN`, nur bei diesem Spieler). Folge: Zustand `chaos-geblitzt`, 40 Minuten. `uhr: 47` an einem Zustand verstellt die angezeigte Uhr.
- **Spuren:** `spuren(L)` rechnet aus Tag und Uhr, was heute getroffen wurde; am nächsten Urlaubstag ist nichts mehr da. Nichts davon steht im Spielstand.
- **Strom:** Trifft es den Blitzableiter, fällt in drei von fünf Fällen für 12 Minuten der Strom aus (`weltlauf-stromausfall`); die Küche bleibt dabei an.

## Ausprobieren (Konsole)

```js
__welt.stelle({ ereignis: 'chaos-g-front' })                                       // jeder Akt ist anspringbar; danach zur Regenwand an den Strand
__welt.tun({ wirkung: { loese: { 'chaos-sturm': 90 } } })                           // jetzt sofort, auch nachts
__welt.stelle({ zeit: '11:30', tag: 'di' })                                        // dann chaos-sicherung im Personalgang antippen
__welt.stelle({ ereignis: 'chaos-aufstand' })
__welt.stelle({ zeit: '12:50', tag: 'do' })                                        // Sturm; Schirmständer am großen Pool, an der Bühne, am Strand
__welt.stelle({ zeit: '14:05', tag: 'mo', gib: { 'chaos-serviertablett': 1 } })    // Wischtag, Bahn 1 am Lobby-Eingang
__welt.stelle({ zeit: '14:20', tag: 'do' })                                        // Strandgut
```

## Erfunden

Alle Figuren, Preise, Weiten und Zahlen. Die Kettenlogik rechnet je Urlaubsminute; springt die Uhr (Handy im Hintergrund), rechnet sie für den Sprung nur einmal und läuft dann weiter.
