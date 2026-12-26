# Paket `stadt` und die gezeichnete Stadtkarte (`bau`)

Übergabe vom 26.12.2026. `bau` setzt die Karte von Ibiza-Stadt aus dem Plan (`docs/ibiza/stadt-plan.md`) und den Zeichen-Bausteinen (`tools/stadt/k_*.py`)
zusammen, backt sie nach `art/ibiza/in-stadt/` und liefert das kleine Paket `stadt`: Geräuschkulisse je Viertel und die Bildschicht für Nachtlicht und Hafenwasser.
Die sieben Viertel-Agenten arbeiten danach nur in `tools/stadt/v_<viertel>.py`; ihre Anleitung ist `tools/stadt/NOTES.md`.

## Dateien

| Datei | Inhalt |
|---|---|
| `tools/stadt/render.py` | `window(px0, py0, w, h) -> (base, top)`: Boden, Bewuchs, Hafen, Festung, Häuser, Fronten, Stadtmöbel, Viertel-Dateien (`SCHRITTE`). `Fenster` (Umrechnen, Masken, `ding`, `leuchte`), `hausliste()`, `regeln()`, `boote()`, `daten()` |
| `tools/stadt/v_hafen.py`, `v_marina.py`, `v_penya.py`, `v_west.py`, `v_tor.py`, `v_oben.py`, `v_mauer.py` | leere Vorlagen mit Kopfkommentar: `STIL`, `FRONTEN`, `DINGE`, `BOOTE`, `ZEICHNE`, `LICHT`, `WEG` |
| `tools/stadt/NOTES.md` | Anleitung für die Viertel: Befehle, Bausteine, Gebäude und Parzellen ansprechen, prüfen, Grenzen |
| `tools/stadt/bake.py` | `view`, `viertel`, `all`, `roh`, `haeuser`, `plaetze`, `wer`, `bausteine`, `naht` (alles in Feldern) |
| `tools/stadt/export.py` | Bildstücke und Pyramide (`base`, `top`; 512 Pixel, 4 Stufen), `js/ibiza/stadt/licht.gen.js`, Spieldaten mit `bake`; `rest` und `licht` für Teilläufe |
| `art/ibiza/in-stadt/` | die gebackene Karte (13920 × 12480 Pixel, 435 × 390 Felder; 1531 Stücke, 59 MB) |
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

- Die Karte ist das Gerüst nach Regeln: Die Viertel arbeiten sie von Hand aus. Wahrzeichen stimmen noch nicht in Form und Lage (Kathedrale im Rechteck um
  ihren schrägen Grundriss und an begehbaren Feldern angeschnitten; Burg, Sa Peixateria, Es Polvorí, Rathaus als gewöhnliche Häuser).
- Portal Nou und die drei Tunnel haben keinen Torbau (die Mauer zeigt dort nicht zum Betrachter); der Durchgang liegt als Mauerstück in `top`.
- Mauerhöhen sind gekappt, wo darunter ein Weg läuft: Am Portal de ses Taules ist die Mauer rund 90 Pixel hoch.
- Denkmal an der Vara de Rey (5 × 4 Felder) und Obelisk (3 × 3) sind größer als ihr fester Sockel (2 × 2): Figuren laufen am Rand hindurch.
- Parzellen mit dem Haus neben oder unter dem Türfeld (22 von 44; dazu zwei Händler mit Decke) haben nur Sonnensegel und Zeichen, keine Ladenfront.
- Die Ebene `obj` der Hotelkarte gibt es nicht (im Auftrag genannt): Sie zeigt, was aus Hochwasser ragt, und Hochwasser gibt es nur im Resort.
- Nicht am Handy geprüft. Die ganze Testsuite lief nicht (das macht der Hauptagent nach dem Zusammenführen).
- Fenster der besonderen Bauten (Kathedrale, Kirche, Markthalle, Fährterminal) leuchten nachts nicht (die Bausteine melden keine Fensterlage).
- Regen, goldene Stunde und Plan der Stadt nur mit der Rohkarte gesehen (`plan`), nicht mit der gezeichneten.
