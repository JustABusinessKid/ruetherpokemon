# Paket `stadt` und die gezeichnete Stadtkarte (`bau`)

Übergabe vom 26.12.2026. `bau` setzt die Karte von Ibiza-Stadt aus dem Plan (`docs/ibiza/stadt-plan.md`) und den Zeichen-Bausteinen (`tools/stadt/k_*.py`)
zusammen, backt sie nach `art/ibiza/in-stadt/` und liefert das kleine Paket `stadt`: Geräuschkulisse je Viertel und die Bildschicht für Nachtlicht und Hafenwasser.
Die sieben Viertel-Agenten arbeiten danach nur in `tools/stadt/v_<viertel>.py`; ihre Anleitung ist `tools/stadt/NOTES.md`.

## Dateien

| Datei | Inhalt |
|---|---|
| `tools/stadt/render.py` | `window(px0, py0, w, h) -> (base, top)`: Boden, Bewuchs, Hafen, Festung, Häuser, Fronten, Stadtmöbel, Viertel-Dateien (`SCHRITTE`). `Fenster` (Umrechnen, Masken, `ding`, `leuchte`), `hausliste()`, `regeln()`, `boote()`, `daten()` |
| `tools/stadt/v_hafen.py`, `v_marina.py`, `v_penya.py`, `v_west.py`, `v_tor.py`, `v_oben.py`, `v_mauer.py` | die sieben Viertel, von Hand ausgearbeitet (`STIL`, `FRONTEN`, `DINGE`, `BOOTE`, `ZEICHNE`, `LICHT`, `WEG`); Helfer daneben: `v_hafen_teile.py`, `v_marina_dinge.py`, `v_marina_haus.py`, `v_marina_kirche.py`, `v_penya_dinge.py`, `v_west_teile.py`, `v_oben_bauten.py`, `v_mauer_wand.py`. Inhalt und Erfundenes je Viertel im Kopfkommentar |
| `tools/stadt/NOTES.md` | Anleitung für die Viertel: Befehle, Bausteine, Gebäude und Parzellen ansprechen, prüfen, Grenzen |
| `tools/stadt/bake.py` | `view`, `viertel`, `all`, `roh`, `haeuser`, `plaetze`, `wer`, `bausteine`, `naht` (alles in Feldern) |
| `tools/stadt/export.py` | Bildstücke und Pyramide (`base`, `top`; 512 Pixel, 4 Stufen), `js/ibiza/stadt/licht.gen.js`, Spieldaten mit `bake`; `rest` und `licht` für Teilläufe |
| `art/ibiza/in-stadt/` | die gebackene Karte (13920 × 12480 Pixel, 435 × 390 Felder; 1667 Stücke, 65 MB) |
| `js/ibiza/stadt/index.js` | Paket `stadt`: `orte` mit `klang` je Viertel (`tag:viertel-<name>`) und für die ganze Karte; `KULISSE` |
| `js/ibiza/stadt/licht.gen.js` | erzeugt: Fenster, Kerzen, Lichter (Laternen, Schilder, Ketten, Leuchtfeuer), Boote in Weltpixeln |
| `js/ibiza/bild/stadt.js` | Bildschicht `stadt` (nur Karte `stadt`): `boden` Schimmer auf dem Wasser und Glanz an den Booten, `kronen` Nachtlicht, `licht` helle Flecken der Lichtkarte |
| `css/ibiza/stadt.css` | leer bis auf den Kopf (das Paket hat keine eigenen Flächen) |
| `test/ibiza-welt/stadt-stub.test.mjs`, `stadt-bild.test.mjs` | Pflichtprüfung; Bilder und `bake`, Lichtdaten, Schaltzeiten, Bildschicht bei Tag und Nacht, Rechenzeit, Kulisse je Viertel |

Geändert in Dateien anderer: `tools/stadt/k_haeuser.py` (eine Zeile: sehr flache Grundrisse bekommen nur Putz, sonst brach das Zeichnen ab), `tools/stadt/game.py`
(Hauptteil: ohne Angabe jetzt mit `bake`, `ohne` ohne), `tools/stadt/doku.py` und damit `docs/ibiza/stadt-plan.md` (Befehle und der Absatz über die Bilder),
`tools/stadt/bake.py` und `export.py` (waren Platzhalter für diesen Auftrag), `js/ibiza/bild/index.js` und `js/ibiza/index.js` (je eine Importzeile und eine Zeile).

## Ablauf

1. `python tools/stadt/bake.py all [prozesse]` backt die Karte in Blöcken von 2048 Pixeln (drei Prozesse: rund 9 Minuten), baut die gröberen Stufen, schreibt
   `licht.gen.js` und ruft `game.write` (Karte mit `bake`, Orte). Bricht der Lauf nach Stufe 0 ab: `python tools/stadt/export.py rest`.
2. `render.window` rechnet jeden Ausschnitt mit 192 Pixeln Rand und schneidet ihn ab; alles hängt an Weltkoordinaten und festen Startwerten.
   `python tools/stadt/bake.py naht` prüft das (überlappende Fenster sind Pixel für Pixel gleich).
3. Das Feldraster des Plans gilt: Begehbare Felder zeigen begehbaren Boden; Häuser weichen aufgeweiteten Feldern; Mauerhöhen sind gekappt, bevor die Wand ein
   begehbares Feld darunter träfe; besondere Bauten lassen begehbare Felder frei; Festes der Regeln steht an der Wand, auf Feldecken oder an Stellen des Plans.
4. Nacht: `export.py` sammelt je Block die Lichter (Fenster aus den Angaben von `k_haeuser`, Laternen der Regeln, Schilder der Parzellen, Kerzen, Leuchtfeuer,
   `LICHT` der Viertel). Die Bildschicht ordnet sie in Kacheln von 16 Feldern und bestimmt einmal je Urlaubsminute, was im Ausschnitt brennt.
   Fenster: drei von zehn bleiben dunkel, die anderen gehen zwischen 18:50 und 20:20 an und zwischen 21:30 und 00:50 aus (Nachteulen um drei, Frühaufsteher
   ab 05:45); Schilder der Bars ab 21 Uhr. Für beide Spieler gleich (Tag, Uhr, Stelle).

## Zusammenführung der Viertel (`bau2`, 26.12.2026)

Die sieben Branches `st-v-*` sind zusammengeführt, die Karte ist neu gebacken (1667 Stücke, 64,8 MB; Stufe 0: 700 `base`, 505 `top`; drei Prozesse: 7,5 bis 9,5 Minuten).
Aus den Berichten der Viertel eingearbeitet:

- **Nähte.** Kleinkram am Boden (`boden:kanaldeckel_*`, `fleck_*`, `riss`, `moos`, `laub`, `podest`, `treppe`, `rampe`, `KB.streue`) würfelte nach Bildpixeln und sah in zwei
  Backblöcken verschieden aus. Jetzt nach Weltpixeln (`k_boden.URSPRUNG`, setzt `render.zeichne` je Fenster). Die Steigrichtung der Treppen und Rampen kam je Fenster aus der
  angeschnittenen Fläche; jetzt einmal für die ganze Karte (`render._auf_feld`). Lange gerade Treppen sind quer zum Lauf gestuft, auch wo das Geländemodell quer fällt
  (Santa Llúcia, Treppe am Fischerkai). `bake.py naht` prüft elf Stellen (je eine in jedem Viertel, an dem eine Naht gemeldet war); 15 Stellen sind Pixel für Pixel gleich.
- **Feldraster.** Bus, drei Taxis, zwölf geparkte Autos und der Lieferwagen aus `v_west.py` stehen auf der Fahrbahn. Die 60 Felder, die sie zu mindestens 30 % decken, sind
  nicht mehr begehbar (`game.FEST_DAZU`, Zeichen `T`): begehbar 45998 statt 46058 Felder, das Netz bleibt ein Stück, keine Stelle des Plans liegt darauf. Wer
  `v_west.FAHRZEUGE` ändert, zieht die Liste nach. Sonst blieb das Raster, wie es war.
- **`FRONTEN farbe`** nimmt ein einzelnes `(r, g, b)` oder eine Dreierreihe aus `pal_haeuser` (vorher brach ein Tupel ab).
- **Portal de ses Taules.** Der Gürtel aus Agaven und Kakteen von `v_mauer` wuchs über die rechte Nische des Torbaus; vor dem Torbau wächst jetzt nichts.
- **Baluard de Sant Joan** war bis auf Laternen, Fahne und Fernrohr leer: Windrose, vier Kugelstapel, Pulttafel, Sonnenuhr (Feldecken hinter der Brüstung).
- **Glanz an den Booten.** `licht.gen.js` nennt auch die von Hand gesetzten Boote (`v_hafen.BOOTE_HAND`, nur die höchstens 15 Grad gedrehten): 64 statt 23.

Abnahme: Übersicht der ganzen Karte, 20 Ausschnitte in zoom 2 (jedes Viertel und jede Viertelgrenze), im Firefox (412 × 780) 13 Stellen bei Tag (13:00), zur goldenen
Stunde (19:40) und bei Nacht (22:30), nach dem zweiten Bake fünf Stellen erneut bei Tag und Nacht. Keine Fehler in der Seite, keine Naht an einer Viertelgrenze, Nacht
weder zu dunkel noch überstrahlt. Rechenzeit je Bild im Firefox (Median / 95 %): Hafen 5 / 7 ms, Yachtsteg 6 / 8, La Marina 4 / 7, Hippiemarkt 4 / 7, Bollwerk 4 / 8 (13:00);
Hafen, La Marina, Hippiemarkt, Bollwerk je 5 / 8 (22:30); zum Vergleich `out` am Pool 7 / 10 (14:00) und 6 / 8 (22:30). Bildabstand überall 16,7 ms.

Nicht eingearbeitete Wünsche der Viertel (bleiben offen): Parzellen mit dem Haus neben oder unter dem Türfeld haben keine Ladenfront (nur Segel, Zeichen und was die Viertel
davorgestellt haben); besondere Bauten zeichnen das Haus aus dem Grundriss darunter weiter (Mercat Vell: Dachstreifen rechts und links der Halle); Mauerhöhen bleiben gekappt,
wo darunter ein Weg läuft; `render.boote` sucht die Wasserkante nur 6 Felder weit und setzt Boote an schrägen Stegen gerade (v_hafen setzt die fehlenden von Hand);
`STIL flaechen` kennt nur Rechtecke; Hausfronten über `haus(front=…)` haben kein eigenes Schildlicht; `boden:`-Kleinteile liegen nicht im Hausschatten; Plan: Verkaufsstellen
des Fischerkais liegen auf der Treppe zur Mole (71/278, 69/281), Bushalt und Tische von lokal-12 und lokal-13 auf der Fahrbahn, keine `kanone`-Stellen auf Sant Joan, Sant Pere,
Sant Jordi, Santa Tecla, Sant Bernat.

## Abnahme des Plans gegen die gezeichnete Karte (`ab-plan`, 26.12.2026)

Jede Stelle aus `js/ibiza/orte/stadt.gen.js` gegen die gebackenen Bildstücke gelegt (Stufe 0, `base` und `top`, mit Feldraster und Stellen darüber), dazu im Firefox
zwölf Stellen. Berichtigt in `tools/stadt/plan.py`, `game.py`, `orte.py`; nur Spieldaten, kein Bild neu gebacken. Festgehalten in `test/ibiza-welt/stadt-karte.test.mjs` (zwei Tests „Abnahme“).

- **Kai Ost.** Die drei Liegeplätze lagen 3 bis 6 Felder hinter der Kaikante, zwei davon auf der Promenade an der Fahrbahn. Jetzt das letzte Feld vor dem Wasser in derselben
  Spalte (191/289,5 · 162/283,5 · 133/277,5), also an der Bordwand der gezeichneten Yacht.
- **Fischerkai.** Zwei Liegeplätze lagen mitten auf dem Platz zwischen den Netzen (77/283, 74/289); die Llauts liegen an der Kaikante im Osten. Jetzt 92,5/282,5 und 88,5/288,5
  (vor dem blauen und dem gelben Boot), das Rechteck reicht dafür bis Feld 94. Die erste Verkaufsstelle stand auf der Treppe zur Mole (71/278), jetzt am Fuß der Treppe zwischen
  Waage und Fass (74,5/280). Die Fischkisten an der alten Stelle bleiben im Bild.
- **Burg.** Um die Mitte des Rechtecks (252/68) lag in 8 Feldern kein begehbares Feld: Wer ohne Platz dorthin versetzt wurde, stand auf dem Dach fest. Das Rechteck endet jetzt
  bei Feld 253; die Landung ist 231/63 an der Plaça de l’Almudaina. Das Schild „Burg“ bleibt über dem Bau.
- **Denkmäler.** Nicht begehbar sind jetzt die beiden Felder unter der Grabfigur am Rathausplatz (157–158/115), das umzäunte Beet um das Denkmal an der Vara de Rey
  (373–377/199–202) und die unteren Stufen des Obelisken (235–236/296); `game.FEST_DAZU`. Die Stelle `denkmal` der Vara de Rey liegt deshalb vor dem Zaun (375,5/198,5).
- **Lokal 11.** Schlange und Treffpunkt standen auf dem Asphalt; jetzt am Haus entlang auf dem Gehsteig (eigene Stellen im Plan ersetzen die abgeleiteten).
- **Nicht geändert, weil die Zeichnung es deckt:** Bushalt (Halt, Wartehäuschen und Schlange stehen auf einer gepflasterten Insel, auch wenn das Feldzeichen `_` ist), Tische von
  Lokal 12 und 13 (dort ist Platz gepflastert). Auf Sant Joan, Sant Pere, Sant Jordi, Santa Tecla und Sant Bernat stehen Kugelstapel, Sonnenuhren und Fahnen, aber keine
  Geschütze: keine `kanone`-Stellen ergänzt. Bar 6 und Lokal 15 haben keine gezeichneten Tische und keine `sitz`-Stellen; kein Paket verlangt dort welche.
- **Vor dem nächsten Backen:** in `v_hafen.BOOTE` die Einträge `'fischerkai:0'`, `'fischerkai:1'` und `'kai-ost:2'` auf `dict(weg=True)` setzen. Das Gerüst erreicht diese Liegeplätze
  jetzt und legte sonst je ein zweites Boot über die von Hand gesetzten.

## Korrekturrunde nach der Abnahme (`fx-stadtplan`, 26.12.2026)

Zweiter Durchgang Plan gegen Zeichnung, diesmal mit Backen (ein Lauf, `bake.py all 3`). Festgehalten in `test/ibiza-welt/stadt-karte.test.mjs` (drei Tests „Korrektur“).

- **Läden 4 und 6.** Das Haus stand neben bzw. unter dem Türfeld, der Händler an der Dachkante. Beide Parzellen liegen jetzt an einer Fassade, die zum Betrachter zeigt
  (Laden 4: Tür 258/242 an der Nordseite des Platzes; Laden 6: Tür 298/259 gegenüber an der Carrer de sa Creu); das Gerüst zeichnet dort die Ladenfront.
- **Fährterminal.** Tür, Schalter, Theke, Schlange und Treffpunkt lagen an der Nordwand (Dachkante). Jetzt vor der gezeichneten Tür in der Südfassade des nördlichen Baus (Tür 230/332).
- **Lokal 12, Lokal 13, Bushalt.** `v_west.STIL flaechen` zeichnet die Fahrbahn dort als Pflaster; das Feldzeichen blieb `_`. `game.PFLASTER` nennt dieselben drei Rechtecke,
  Fahrbahn darin trägt `.`. Wer die Rechtecke in `v_west.py` ändert, zieht die Liste nach.
- **Yacht am Kopf von Steg 2.** Fest waren 4 × 4 Felder, gezeichnet sind 4 × 21. Jetzt der ganze Rumpf (302–305 / 337–351, Bug 303–304 / 352–355; `game.RUMPF`).
- **Obelisk.** Der gezeichnete Sockel ist gesperrt (234–237 / 294–295 und 233–238 / 296); die vier Bänke bleiben frei. Die Stelle `denkmal` liegt vorn auf der untersten Stufe (236/296,9).
- **Liegeplätze des Pakets `hafen`.** Die gebackene Fähre am Pierkopf und die vier Boote an der linken Flanke der Pier ab y 322 sind entfernt: Dort legen die Fähre
  (`js/ibiza/hafen/bild.js` `PIER`) und das Kreuzfahrtschiff (`BUG`) an. `BUG` liegt drei Felder weiter links (197 statt 200), sonst deckte der Rumpf die Ecke der Pier.
- **`v_hafen.BOOTE`:** `fischerkai:0`, `fischerkai:1`, `kai-ost:2` mit `weg=True` (dort liegen Boote von Hand).
- **Burg.** Kein Fernrohr mehr neben dem Wachmann (246/55). Das Rechteck des Orts reicht wieder bis Feld 264: Die Regel des Bauzauns (Paket `altstadt`) gilt nur im Ort,
  und mit dem Ende bei Feld 253 kam man von Osten ohne Loch im Zaun zum höchsten Punkt (`altstadt-museum.test.mjs` Nr. 7). Die Landung ohne Platz ist 235/60 auf der Ronda.
- **Sa Carrossa.** Die Stelle `denkmal` lag zwei Felder über dem Standbild auf dem Pflaster unter den Bäumen; jetzt am oberen Rand des Sockels im Beet (195,5/161,9).
- **Lose Bank auf der Fahrbahn** (258/17, aus OSM): entfällt (`orte.py`), mit ihr das gezeichnete Möbel.

Offen geblieben: Läden 8 und 13 (in der Nähe steht kein Haus über einem begehbaren Feld; der Händler steht weiter unter dem Sonnensegel an der Dachkante); die Rümpfe der
übrigen großen Yachten sind Wasser, nicht fest (Schwimmer kommen darüber); die kargen Flächen und Schönheitsfehler aus „Offen und ungeprüft“ (Neustadt, Kaipromenade West,
Schatten am Kathedralturm, Zebrastreifen am Busbahnhof, Front von Lokal 15).

## Kennungen für andere

- **Paket `stadt`:** keine Dinge, Zustände, Figuren, Punkte. Nur `orte: { stadt, 'tag:viertel-hafen' … 'tag:viertel-mauer' }` mit `klang`. Wer an einem Ort
  eigene Kulisse will (Bar, Markt, Kathedrale), setzt sie mit `vor: true` davor.
- **Bildschicht `stadt`** (`js/ibiza/bild/stadt.js`): `fensterAn(seed, L)`, `lichtAn(licht, L, t)`, `kacheln()` als Exporte für Tests.
- **Viertel-Dateien:** `STIL`, `FRONTEN`, `DINGE`, `BOOTE`, `ZEICHNE(base, top, fenster)`, `LICHT`, `WEG` (Namen fest; Bedeutung in `NOTES.md`).
  Hauskennungen = OSM-Nummer (`bake.py haeuser <viertel>`), Parzellen = Kennung des Plans ohne `stadt.`, Liegeplätze = `<ort>:<nummer>`,
  Regeln = `laterne`, `baum`, `poller`, `bank`, `stand`, `haendler`, `kanone`, `fahne`, `fernrohr`, `brunnen`, `denkmal`, `wachtturm`, `bewuchs[-klasse]`.
- **Befehle:** siehe `NOTES.md`. `python tools/stadt/game.py` schreibt die Spieldaten jetzt mit `bake` (Bilder auf der Platte), `game.py ohne` ohne.

## Ausprobieren

```
python tools/stadt/bake.py view 225 215 60 45 0.6 bild.png plan     # La Marina mit Orten, Plätzen, Hausnummern
python tools/stadt/bake.py viertel penya penya.png 0.3              # ganz Sa Penya
python tools/stadt/bake.py naht                                     # keine Nähte
node --test test/ibiza-welt/stadt-stub.test.mjs test/ibiza-welt/stadt-bild.test.mjs test/ibiza-welt/stadt-karte.test.mjs
```

Im Browser (Adresse mit `?debug=1&slot=7`):

```js
__welt.versetze({ ort: 'stadt.anleger' }); __welt.stelle({ zeit: '13:00' })      // Schimmer auf dem Hafenwasser, Glanz am Ausflugsboot
__welt.stelle({ zeit: '22:30' })                                                  // Laternen, Fenster, Schilder
__welt.versetze({ ort: 'stadt.lokal-01' })                                        // Terrasse am Kai, Schild über der Tür
__welt.versetze({ ort: 'stadt.portal-taules' }); __welt.versetze({ ort: 'stadt.kathedralplatz' }); __welt.versetze({ ort: 'stadt.bar-04' })
__welt.versetze({ karte: 'stadt', at: [40, 370] })                                // Mole mit Leuchtfeuer (blinkt nachts rot)
```

## Geprüft

- Bilder aus `bake.py view` an 20 Stellen angesehen (Tor, Hafen, Stege, Mole, Sa Penya, La Marina, Vara de Rey, Kathedrale, Bollwerke, Portal Nou,
  Tunnel), dazu ganz Sa Penya über `viertel`.
- Im Firefox (412 × 780) bei Tag (13:00) und Nacht (22:30): Anleger, Hippiemarkt, Portal de ses Taules, Kathedralplatz, Baluard de Santa Llúcia, Bar 4 in
  Sa Penya, Lokal 1 am Kai, nach dem zweiten Bake Baluard de Sant Joan, Portal Nou, Yachtsteg 2, Mole. Keine Fehler in der Seite.
- Gebacken: 1531 Bildstücke, 59 MB (Stufe 0: 700 `base`, 412 `top`); jedes Stück lässt sich laden. Der zweite Lauf wurde nach den Bildern und `licht.gen.js`
  von außen beendet (ein anderer Agent hat alle Python-Prozesse des Rechners gestoppt); die Spieldaten sind danach mit `python tools/stadt/game.py` geschrieben.
- Bildrate im Firefox (Rechenzeit je Bild, Median / 95 %): Anleger 13:00 5 / 7 ms, Yachtsteg 13:00 5 / 9 ms, La Marina 22:30 5 / 7 ms, Anleger 22:30 5 / 9 ms,
  Bollwerk 22:30 6 / 10 ms; zum Vergleich `out` am Pool 14:00 11 / 28 ms, 22:30 6 / 8 ms. Bildabstand überall 16,7 ms.
- Tests: `stadt-stub`, `stadt-bild`, `stadt-karte`, `zusatzkarten`, `rahmen`.

## Erfunden

- Alle Regeln des Gerüsts: Geschosszahl und Putzfarbe je Viertel, wo Laternen, Poller und Bänke stehen, welche Bootsart an welchem Liegeplatz liegt,
  Standarten auf dem Markt, Tischarten je Lokal, Farben der Schilder, die Schaltzeiten der Fenster.
- Die Geräuschkulisse je Viertel (synthetisches Rauschen; keine Aufnahme).
- Das rote Leuchtfeuer am Ende der Mole (Farbe nicht belegt).
- Fahrstraßen und Gehsteige innerhalb des Mauerrings sind als Gasse gepflastert (Annahme: kein Asphalt in Dalt Vila).

## Offen und ungeprüft

- Kein Viertel hat Fotos oder Luftbilder aus dem Netz als Vorlage angesehen (nur v_hafen und v_mauer das Luftbild des Plans): Form und Farbe der Wahrzeichen stammen aus dem Plan
  und aus Ortskenntnis. Nicht jedes Haus ist einzeln beurteilt.
- Schwächen, die nach der Abnahme stehen: Zebrastreifen am Busbahnhof ragt rechts auf den Gehsteig (Felder 371–373 / 312–313); neben dem Kathedralturm liegt ein rechteckiger
  Schatten auf dem Dach (214–215 / 93–96); Lokal 15 hat eine waagerechte Front an schräger Fassade (286 / 87); am Carrer de sa Riba hängt eine Leine frei über der Gasse (94 / 246–249);
  die Neustadt rechts unten (ab 380 / 300) und die Bollwerke Sant Joan und Santa Llúcia bleiben weite, karge Flächen; die Grabfigur am Rathausplatz steht auf der Kante der
  begehbaren Felder 157/115 und 158/115; die Treppe am Portal Nou (360–366 / 112–122) ist breit und quer gestuft.
- Portal Nou und die drei Tunnel haben keinen Torbau (die Mauer zeigt dort nicht zum Betrachter); der Durchgang liegt als Mauerstück in `top`.
- Mauerhöhen sind gekappt, wo darunter ein Weg läuft: Am Portal de ses Taules ist die Mauer rund 90 Pixel hoch.
- Denkmal an der Vara de Rey (5 × 4 Felder) und Obelisk (3 × 3) sind größer als ihr fester Sockel (2 × 2): Figuren laufen am Rand hindurch.
- Parzellen mit dem Haus neben oder unter dem Türfeld (22 von 44; dazu zwei Händler mit Decke) haben nur Sonnensegel und Zeichen, keine Ladenfront.
- Die Ebene `obj` der Hotelkarte gibt es nicht (im Auftrag genannt): Sie zeigt, was aus Hochwasser ragt, und Hochwasser gibt es nur im Resort.
- Nicht am Handy geprüft. Die ganze Testsuite lief nicht (das macht der Hauptagent nach dem Zusammenführen).
- Fenster der besonderen Bauten (Kathedrale, Kirche, Markthalle, Fährterminal) leuchten nachts nicht (die Bausteine melden keine Fensterlage).
- Regen, goldene Stunde und Plan der Stadt nur mit der Rohkarte gesehen (`plan`), nicht mit der gezeichneten.
