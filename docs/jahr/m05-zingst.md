# Ostsee-Kur in Zingst (m05-zingst): 11. bis 28.5.2027

Die Kur stand im ersten Plan im Februar hinter dem Karneval (Teil 2 von `m02-alaaf`, 11.–28.2.) und ist in den Mai gezogen, weil der
Februar ab dem 11.2. einem anderen Inhalt gehört. Sie ist ein eigener Eintrag der Registry (`js/jahr/index.js`), läuft im Mai neben
`m05-mai` und steht in `MONATE` direkt davor. Inhalt und Texte sind die aus dem Februar (Planfassung: `docs/jahr/m02-alaaf-plan.md`,
Übergaben vor dem Umzug: `m02-alaaf-a.md`, `m02-alaaf-b.md`); geändert sind Termine und zwei Sätze (unten).

## Termine

| Was | Wann |
|---|---|
| Fenster des Monats (Event, Look `ostsee`, Fischbuden, Möwen, Ticker, Sprüche, Variante `ostsee` mit 25 %, Charter-Haunebu) | 11.–28.5.2027 |
| Missionen `m02-tisch` (bleibt in der Haunebu-Quest-Liste), `m02-strandkorb`, `m02-fischbroetchen`, `m02-kurkonzert`, `m02-abschied` | 11., 15., 19., 23., 28.5. |
| Nachfrist des Abschiedsessens (`nach: 3`) | 29.–31.5., eigener Banner hinter dem des Mai |
| Arena „Seebrücke Zingst“ (`m02-seebruecke`, Boss `m02-moewe`) | ab 11.5., bleibt |
| Stefan-Ergänzungen (fünfte Lade-Attacke, Sprüche), „Stefan ruft: Heute Abend Küstenbengel?“ | ab 11.5., dauerhaft |
| Erfolge `m02-strandkorbkoenig`, `m02-satt`, `m02-moewenfutter` | sichtbar ab 11.5. |

Event, Arena, Variante und Patch tragen kein eigenes Datum: Sie hängen am Fenster des Monats. Das Fenster steht nur in der Registry, die
fünf Termine in `missionen.js`.

## Was wo liegt

| Teil | Datei |
|---|---|
| Registry-Eintrag (Fenster, `kuerzel: 'm02'`, `vorbei`) | `js/jahr/index.js` |
| Event, Kapitel, Termine, Abschluss „Zingst komplett“ (legendärer Ostsee-Rüther nach Wahl) | `js/jahr/m05-zingst/missionen.js` |
| Die fünf Karten | `js/jahr/m05-zingst/a/zingst.js` |
| Look, Banner, Variante, Fischbuden, Möwen, Ticker, Sprüche, Erfolge | `js/jahr/m05-zingst/welt.js` |
| Möwe, Seebrücke, Stefan-Ergänzungen | `js/jahr/m05-zingst/b/kampf.js` |
| „Stefan ruft“, Spielstand `save.jahr['m05-zingst'].sys` (`rufZ`, `zusagen`) | `js/jahr/m05-zingst/b/system.js` |
| Friesennerz, Möwen, Strandkörbe an den Arenen, Szene im Popup (Klassen `.m05z-…`, `.x-ostsee`) | `css/jahr/m05-zingst.css` |
| Tests | `test/jahr/m05-zingst-{a,b}-*.test.mjs`; der Umzug selbst: `m05-zingst-b-umzug.test.mjs` |

## Was mit dem Februar geteilt wird

- **Kennungen.** Missionen, Event, Gegnertypen, Schauplätze, Boss, Arena, Erfolge und Deko behalten das Kürzel `m02-`. Der Rahmen
  verlangt kein Monatskürzel (`installMonth` prüft nur doppelte Kennungen). Die Prüfungen, die es verlangen (`test/jahr/hilfe.mjs`
  `pruefeA`/`pruefeB`, `naehte.test.mjs` „Kennungen“), lesen das Kürzel aus dem Feld `kuerzel` des Registry-Eintrags.
- **Gegnertypen und Schauplätze** stehen weiter in `js/jahr/m02-alaaf/a/schauplatz.js`. Die Datei exportiert `TEILE.karneval` und
  `TEILE.zingst`; jeder Monat hängt nur seinen Teil ein. Der Dezember benutzt beide (Türen 3 bis 5 des Adventskalenders).
- **Raum-Baukasten** `plan()`, `EVENT`, `A()`, `anTuer`: `js/jahr/m02-alaaf/a/bau.js`.
- **Grafik** bleibt in `art/jahr/m02-alaaf/a/` und `art/jahr/m02-alaaf/b/` (Skripte `zeichnen.py`, `alaaf.py`). Einen Ordner
  `art/jahr/m05-zingst/` gibt es nicht.
- Sonst nichts: `m02-alaaf` importiert nichts aus `m05-zingst`.

## Neben dem Mai

- **Stops:** Im Fenster der Kur gelten ihre Fischbuden, davor und danach das Bierzelt des Mai (der erste laufende Monat der Registry
  gewinnt, `kern.js` `firstOf`). Die Bollerwagen-Tour des Mai zählt weiter jeden Stop, jeden Fang und jede geschaffte Mission, auch die
  der Kur; ihr Screen nennt die Stops weiter „Bierzelt-Stops“.
- **Banner und Event-Screen:** je Monat ein Paar, im Fenster die Kur vorn, in der Nachfrist der Mai vorn. Im Event-Screen der Nachfrist
  steht „Die Kur ist vorbei.“ statt „Der Monat ist vorbei.“ (Feld `vorbei` im Registry-Eintrag, `js/jahr/ui.js`).
- **Varianten:** `ostsee` (25 %) und `vatertag` (20 %) spawnen nebeneinander. **Look:** `body[data-jahr]` trägt `m05-zingst m05-mai ostsee`.

## Geänderte Texte

| Wo | Vorher | Nachher |
|---|---|---|
| Einleitung des Events (`missionen.js`) | Nach Karneval braucht die Familie Erholung, und Stefan hat schon alles gebucht. Mit seinen Eltern. | Nach dem Vatertag braucht die Familie Erholung, und Stefan hat schon alles gebucht. Mit seinen Eltern. |
| Text der Arena und des Charter-Ziels (`b/kampf.js`) | Stefan hat gebucht: Die Charter-Haunebu fliegt im Februar gratis an die Ostsee. | Stefan hat gebucht: Die Charter-Haunebu fliegt im Mai gratis an die Ostsee. |

Alle anderen Texte der Kur (Briefings, Tipps, Sprüche, Ticker, Fundstücke, Erfolge) nennen weder Karneval noch Februar, Fastenzeit oder
Winter und sind unverändert.

## Offen

- Im Jahresrückblick hatte die Kur nie eine Karte (`m02-koelsch` und `m02-krawatten` gehören dem Karneval). `welt.js` liefert `wrapped`
  als leere Liste, weil der Rahmen die Funktion von jedem Monat erwartet.
- Der Adventskalender (`js/jahr/m12-lichterkrieg/a/tueren1.js`) führt Zingst weiter als Türen 4 und 5 zwischen Karneval und März; die
  Kommentare dort nennen den Februar.
- Nicht im Browser angesehen.
