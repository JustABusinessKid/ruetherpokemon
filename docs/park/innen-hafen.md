# Innenräume der Hafenstadt

Paket `pk-in-hafen` (STAND Stufe 8, dazu die Stationen aus Stufe 5). Vierzehn Zusatzkarten aus dem Raumbaukasten, menschenleer gebacken, zusammen 0,51 MB Bilder.

| Datei | Inhalt |
|---|---|
| `tools/park/innen_hafen_basis.py` | Geometrie aus der Karten-JSON, `Umriss` (Plan im gerasterten Umriss), `Raum` (Ausgang in jeder Wand), Türbilder |
| `tools/park/innen_hafen.py` | alle Räume außer der Grotte: Grundriss, Möbel, Bereiche, Stellen, Türen, `WELT`, `ART` |
| `tools/park/innen_hafen_grotte.py` | die Schmugglergrotte, `fahrlinie()`, `SZENEN` (Halt je Szene) |
| `tools/park/moebel_hafen.py`, `moebel_hafen_grotte.py` | Böden, Wandstile, Möbel, Wandstücke, Kulissen (hängen sich in den Baukasten ein, `tools/ibiza/` bleibt unberührt) |
| `tools/park/moebel_hafen_ausblick.py` | was man draußen sieht, gerechnet aus der Karten-JSON: `umgebung` (Nachbarfelder im Maßstab), `vogelblick` und `panorama` (Blick vom Leuchtturm) |
| `tools/park/innen_hafen_bau.py` | `bau` backt und schreibt, `probe <ordner>` rendert ohne zu schreiben, `bild <ordner>` setzt die gebackenen Stücke zusammen |
| `test/park/innen-hafen.test.mjs` | Prüfung gegen die Karten-JSON und die Zahlen des Detailbuchs, liest auch die Fahrlinie unten |

Bauen: `python tools/park/innen_hafen_bau.py bau [kennung …]`. Prüfen: `node --test test/park/innen-hafen.test.mjs test/ibiza-welt/zusatzkarten.test.mjs`.

## Karten

Feld (i, j) = Außenfeld (x0 + i, y0 + j) des `rechteck` der JSON, in Obergeschossen und der Gondel ebenso. 1 Feld = 1,28 m. Ein Feld gehört zum Gebäude,
wenn mindestens die Hälfte im Umriss liegt (Leuchtturm: 0,6, sonst hängt im Osten ein einzelnes Feld über). Der Rand dieser Felder ist die Wand.
Über einer Nordwand stehen bis zu zwei Wandfelder außerhalb des Umrisses (Wandfläche der Schrägsicht); begehbar ist außerhalb nichts.

| Karte | Felder | Ausgang im Raum → außen | andere Türen (Feld) | Bereiche (`<karte>.<bereich>`) | gezählt |
|---|---|---|---|---|---|
| `park-schmugglergrotte` | 55 × 48 | 24,14 → 221,218 | 26,28 `park-gaenge` „Schmugglergrotte“ | wartebereich, einstieg, ausstieg, ausgang, szene-1 bis szene-7, wartungssteg, wartungsbucht, technik, bruecke | Boot zu 8 (Ersatzboot), 28 Plätze der Schlange, 19 Figuren, Kanal 136 Felder, 447 Wasserfelder |
| `park-kapitaenskajuete` | 14 × 14 | 9,11 → 169,172 | 3,3 `park-kapitaenskajuete-og1` (Aufzug) | gastraum, austernbar, hummerbecken, kueche, spuelkueche, abholfenster, aufzug | 15 Sitzplätze an 4 Tischen, 4 Barhocker |
| `park-kapitaenskajuete-og1` | 14 × 14 | 3,3 → `park-kapitaenskajuete` | – | dachrestaurant, sektbar, aufzug | 12 Sitzplätze an 5 Tischen |
| `park-markthalle` | 15 × 15 | 3,6 → 210,207 | 8,9 `park-gaenge` „Markthalle“ | staende, stehtische, abholung, kueche, spuelkueche | 5 Stände, 10 Sitzplätze an 4 Fasstischen |
| `park-hafenkneipe` | 16 × 17 | 12,9 → 152,183 | – | bar, gastraum, kueche, spuelkueche, abholfenster, shanty | 27 Sitzplätze an 8 Tischen, 7 Barhocker |
| `park-schiffskammer` | 13 × 12 | 2,8 → 165,236 | – | regale, kasse, schaustuecke | 8 Regalstücke, 7 Verkaufsplätze |
| `park-kontorhaus` | 16 × 16 | 5,11 → 201,176 | – | kontor, wartebereich, anleger | Boot zu 16, 5 Bankplätze, 10 Plätze der Schlange |
| `park-rafting-station` | 9 × 12 | 7,7 → 158,236 | – | einstieg, wartebereich, trockner | Rundboot zu 6, 2 Trockner, 9 Plätze der Schlange |
| `park-eiskiosk` | 8 × 8 | 5,1 → 186,227 | – | ausgabe, kueche, kanalkuehlung, abholfenster, sitzplatz | 1 Bankplatz |
| `park-info-ha` | 10 × 8 | 8,3 → 151,218 | 5,1 `park-info-ha-og1` (Treppe) | info, schatzsuche, erste-hilfe | 2 Mitarbeiter an der Theke, 1 Liege |
| `park-info-ha-og1` | 10 × 8 | 5,1 → `park-info-ha` | – | kinderwarteraum | 4 Sitzplätze |
| `park-leuchtturm` | 14 × 14 | 7,12 → 182,209 | 7,7 `park-leuchtturm-gondel`, 10,1 `park-leuchtturm-og1` | wartebereich, einstieg, treppe | 23 Plätze der Schlange |
| `park-leuchtturm-gondel` | 14 × 14 | 7,12 → `park-leuchtturm` | – | gondel, sprachrohr | 40 Sitzplätze |
| `park-leuchtturm-og1` | 14 × 14 | 10,1 → `park-leuchtturm` | – | leuchtfeuer, ausguck | – |

- `welt.tuer` steht auf allen vierzehn Karten: das Türfeld der JSON des Gebäudes. Der Leuchtturm hat dort keines; genommen ist [182, 209], das erste Stegfeld (`=`)
  am Turmfuß. Die JSON zeichnet den Turmfuß im Raster 8 Felder breit, den Umriss 14: Das Stegfeld liegt deshalb rechnerisch zwei Felder innerhalb des Raums.
- Der Ausgang liegt auf dem Türfeld der JSON, höchstens ein Feld daneben. Ausnahme Grotte: vier Felder südlich davon, weil im Raster der JSON eine Kulissenfront vor dem
  Umriss steht; die Tür liegt auf dem nächsten Wandfeld des Umrisses.
- Treppen der Servicegänge liegen nur bei Grotte und Markthalle im Umriss. „Sturmbucht“ (147,237) und „Kapitänskajüte“ (180,166) liegen daneben; diese Räume haben keine.
- Beide Treppen liegen in einem Personalbereich hinter einer `kulissentuer` (Bretterwand mit aufgemalten Kisten): Grotte 21,31, Markthalle 11,9.
- Das Dachrestaurant ist `welt.frei` (Himmel, Wetter, Nacht). Hinauf führt nur der Messingaufzug hinter der Kordel (`einlass`). Ringsum liegt, was das Raster der JSON
  dort hat: Häuser im Westen und Norden, der Kai im Süden, der Kanal im Osten. Der Speisenaufzug steht in Küche und Dach auf demselben Feld (9, 0 bis 1).
- Die Markthalle ist offen: Die Wandfelder 4,2 · 4,3 · 3,5 · 3,7 · 2,8 (Westen) und 14,4 · 13,5 bis 13,7 · 12,8 (Osten) sind Bogenstellungen mit Kette. Man sieht hinaus,
  begehbar sind sie nicht (`#`); hinein geht es durch das Tor bei 3,6. Draußen liegt das Raster der JSON.
- Kontorhaus und Wasser: Im Raster der JSON berührt das Haus kein Wasser, zwischen Südwand und Hafenbecken liegen 7 Felder Promenade (9 m, nächstes Wasserfeld
  199,183). Die Bootsgasse (Felder 8 und 9, Zeilen 8 bis 13, so breit wie das Boot) geht deshalb durch die offene Südwand und unter dem Kai weiter; im Pflaster
  liegt ein Lichtgitter. Diese Durchfahrt ist erfunden, auf der Außenkarte ist dort Pflaster.
- Gondel und Lampenraum: Rundum (Glasfelder und leere Felder) liegt der Park von oben, die Fenster im Norden zeigen ihn perspektivisch aus 65 m Höhe. Richtung,
  Umriss der Welten, Raster, Gebäudehöhen und Gleise stammen aus der JSON; die Entfernung ist nach außen gestaucht, die Fensterfront zeigt 105° West bis 125° Ost.

## Fahrlinie der Boote (`park-schmugglergrotte`)

Mittelfelder des Kanals in Fahrtrichtung, Rundkurs: nach dem letzten Feld folgt wieder das erste. 136 Felder = 174 m. Der Kanal ist drei Felder breit.
Einstieg = Nummer 0 (19,23), Ausstieg = Nummer 127 (28,23). Bei 33,23 fährt das Boot unter der Fußgängerbrücke durch (begehbare Felder 33,22 bis 33,24).
Quelle: `innen_hafen_grotte.fahrlinie()`.

```fahrlinie
19,23 18,23 17,23 16,23 15,23 14,23 13,23 13,24 13,25 13,26 13,27 13,28 13,29 13,30 13,31 13,32 13,33 13,34 13,35 13,36 13,37 13,38 13,39
13,40 14,40 15,40 16,40 17,40 18,40 19,40 20,40 21,40 22,40 23,40 24,40 25,40 26,40 27,40 28,40 29,40 29,39 30,39 30,38 31,38 31,37 32,37
32,36 33,36 33,35 34,35 34,34 35,34 35,33 36,33 36,32 37,32 37,31 38,31 38,30 39,30 39,29 40,29 40,28 41,28 41,27 42,27 42,26 43,26 43,25
44,25 44,24 45,24 45,23 46,23 46,22 46,21 46,20 46,19 46,18 46,17 46,16 46,15 46,14 46,13 46,12 46,11 46,10 46,9 46,8 46,7 46,6 46,5 45,5
44,5 43,5 42,5 41,5 40,5 39,5 38,5 37,5 36,5 36,6 36,7 36,8 36,9 36,10 36,11 36,12 36,13 36,14 36,15 36,16 36,17 36,18 36,19 36,20 36,21
36,22 36,23 35,23 34,23 33,23 32,23 31,23 30,23 29,23 28,23 27,23 26,23 25,23 24,23 23,23 22,23 21,23 20,23
```

| Szene | Name | Bereich (Rechteck) | Halt: Nummer (Feld) | Kulisse und Stellen |
|---|---|---|---|---|
| 1 | Nachtabfahrt vom Steg | `szene-1` (7, 21, 20, 30) | 9 (13,26) | Schuppen mit Licht, Laternen am Ufer, Anker, Taurollen, Nebel über dem Kanal; `figur` bootsmann-laterne, schmuggler-wache |
| 2 | Der versteckte Felsspalt | `szene-2` (3, 31, 20, 35) | 15 (13,32) | zwei Felsplatten an einer Laufschiene über dem Kanal, Lichtschein im Wasser; `effekt` felsspalt; `figur` ausguck |
| 3 | Lager der Schmuggler | `szene-3` (2, 36, 23, 45) | 26 (16,40) | Fässer, Kisten, Säcke, Teeballen, Ladebaum mit Kiste im Netz, Balkenregal; `figur` drei Sänger, ein Akkordeonspieler |
| 4 | Das Kartenspiel | `szene-4` (24, 34, 33, 45) | 36 (26,40) | runder Tisch mit Karten, Münzen und Krügen, ein Hocker umgestoßen, daneben eine Seekiste mit der ausgebreiteten Schatzkarte (`geraet` schatzkarte); `figur` kartenspieler (2), verraeter an der Karte |
| 5 | Der Zoll dringt ein | `szene-5` (30, 23, 49, 41) | 58 (38,30) | aufgebrochenes Tor in der Felswand der Insel, Lichtkeil bis aufs Wasser, Schatten auf der Wand, drei erloschene Laternen; `figur` drei Zöllner, ein Flüchtender |
| 6 | Showdown in der großen Höhle | `szene-6` (35, 1, 52, 22) | 84 (46,12) | Höhlensee: Zweimaster gegen Zollkutter (Holz, Mast, Riemen, Drehbasse; Bug nach Norden zum Schiff), Steg mit Seitenarm, Klippen, sieben Wasserfontänen, Nebel; `schiff` (2), `figur` 5, `effekt` fontaene (4), blitz, donner, lampe-aus |
| 7 | Ausfahrt am versteckten Schatz | `szene-7` (28, 8, 37, 21) | 110 (36,14) | Goldhaufen mit offener Truhe, Seekisten, Goldsand; `schatz`, `effekt` glitzern |

## Stellen

Wie in den Räumen des Resorts: `tuer`, `theke`, `sitz`, `tisch`, `schlange`, `personal` [x, y, rolle], `verkauf` [x, y, was], `kasse`, `regal`, `geraet`, `einstieg`,
`ausstieg`, `buehne`, `gecko` (Laterne), `liege`. Dazu gekommen:

| Stelle | Karte | Bedeutung |
|---|---|---|
| `schlange` [x, y, Platz(, wofür)] | Stationen, Markthalle | Platz 1 steht vorn am Einstieg, aufeinanderfolgende Plätze grenzen aneinander; in der Markthalle je Stand eine eigene Schlange (`wofür` = Ware) |
| `bootstor` [x, y, wohin] | Kontorhaus | Wasser vor der Ausfahrt unter dem Kai |
| `boot` [x, y, name, plaetze] | Kontorhaus, Station Sturmbucht, Grotte | Boot am Steg; die Plätze im Boot stehen hier und nicht als `sitz` |
| `abholung`, `aufzug` [x, y, warenaufzug oder speisenaufzug], `kuehlzelle`, `muellschleuse`, `spuele` | jede Küche | Abholfenster für Vorbestellungen und Küchentechnik; die Stelle ist das freie Bodenfeld davor |
| `kuechentuer`, `kulissentuer`, `klappe`, `vorhang`, `einlass` | Küchen, Grotte, Aufzug, Wendeltreppe | Durchgänge, begehbar |
| `figur` [x, y, rolle], `effekt` [x, y, was], `szene` [x, y, nr, kennung], `schiff`, `schatz`, `bruecke` | Grotte | Kulissenfiguren, Licht, Ton und Nebel, Ufer am Halt der Szene |
| `sprachrohr`, `aussicht` [x, y, wohin], `leuchtfeuer`, `logbuch` | Leuchtturm, Dachrestaurant | Kapitän Sturmwind, Blick, Lichtkegel |
| `schatzsuche`, `gratis` [x, y, was], `warten` | Information | Start der Schatzsuche; Pflaster, Sonnencreme, Ladekabel, Regenponcho; Kinder und Eltern |

## Erfunden

- Alle Grundrisse, die Lage der Szenen, der Verlauf des Kanals und die Einrichtung innerhalb der Umrisse. Die JSON nennt je Gebäude nur Umriss, Höhe, Türfeld und Zweck.
- Fotostand am Ausgang der Grotte (nach C16 „Ausgänge führen an Shop oder Stand vorbei“), Shanty-Ecke mit Klavier in der Hafenkneipe (`buehne` klavier und shanty), Sektbar und Speisenaufzug
  auf dem Dach, die Durchfahrt unter dem Kai am Kontorhaus.
- Kinderwarteraum im Obergeschoss: Im Erdgeschoss der Information bleiben innerhalb der Wände 22 Felder.
- Sitzplatzzahlen: Das Detailbuch nennt für die Lokale der Hafenstadt keine. Gebaut ist, was in den Umriss passt.

## Offen

- Die Karten `park` und `park-gaenge` fehlen in diesem Branch. Bis sie da sind, meldet `test/ibiza-welt/zusatzkarten.test.mjs` „welt.tuer zeigt auf kein begehbares Feld“
  und danach „Tür T führt nach park-gaenge, die Karte gibt es nicht“ (erster Test der Datei).
- `test/ibiza-welt/bot.test.mjs` („die Box wird über viele Runden getragen (9 Takte)“) und `test/ibiza-welt/langlauf.test.mjs` („Urlaub 11“, 23 Starts) schlagen mit diesen
  Karten fehl: Der Bot in `bot.mjs` würfelt seine Abstecher aus allen Orten aller Zusatzkarten (`BESUCH`, Zeile 11), Parkorte verschieben die Würfelfolge. Nach dem
  Umzug in eigene Verzeichnisse (`tools/park/umzug.py` auf `pk-r2`) sind es keine Karten der Ibiza-Welt mehr, dann laufen beide (in einer Kopie ausgeführt).
- Mit den echten Karten `park` und `park-gaenge` (Stand `pk-gaenge`) besteht `zusatzkarten.test.mjs` ganz (in einer Kopie ausgeführt).
- Eiskiosk: 14 Bodenfelder. Neben Küche, Theke, Kanalkühlung und dem freien Feld vor der Tür bleibt ein Bankplatz. Müllschleuse und Spülnische teilen sich das Feld 2,5.
- Kinderwagenparkplatz (Auftrag, Kapitel 12): nicht im Raum, gehört auf die Außenkarte.
- Boote, Figuren, Effekte und Klang bewegen sich nicht; gebacken ist die Kulisse, die Stellen sind da.
