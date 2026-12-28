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
| `wind.js` | `sturm: true` am Ereignis: Windstufe 3, solange es läuft, sonst an dem Tag windig |

## Wann man es erlebt

Sturm Donnerstag und Sonntag 12:45 bis 14:15, Ansage zum Frühstück. Der Schirm hebt an jedem Tag ab Windstufe 2 ab. Wischtag (Tablett) Montag und Freitag 14:00 bis 15:15,
sonst Sprinkler oder Rohrbruch. Boote bei Flut oder Rohrbruch. Strandgut 150 Minuten nach jedem Sturm, Sandsturm oder jeder Flut; nach gut einer Stunde haben die anderen alles.

Hüte, Stühle, Handtücher und anderes Zeug fliegen im Sturm nicht mehr herum. Was danach als Strandgut daliegt, hat das Meer gebracht, oder es blieb beim Rennen
liegen. Hüte aus alten Ständen (`hut`) gibt `index.js` in der ersten Urlaubsminute zurück.

## Ausprobieren (Konsole)

```js
__welt.stelle({ zeit: '11:30', tag: 'di' })                                        // dann chaos-sicherung im Personalgang antippen
__welt.stelle({ ereignis: 'chaos-aufstand' })
__welt.stelle({ zeit: '12:50', tag: 'do' })                                        // Sturm; Schirmständer am großen Pool, an der Bühne, am Strand
__welt.stelle({ zeit: '14:05', tag: 'mo', gib: { 'chaos-serviertablett': 1 } })    // Wischtag, Bahn 1 am Lobby-Eingang
__welt.stelle({ zeit: '14:20', tag: 'do' })                                        // Strandgut
```

## Erfunden

Alle Figuren, Preise, Weiten und Zahlen. Die Kettenlogik rechnet je Urlaubsminute; springt die Uhr (Handy im Hintergrund), rechnet sie für den Sprung nur einmal und läuft dann weiter.
