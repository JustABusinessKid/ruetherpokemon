# Paket jahreszeit: vier Jahreszeiten

Code in `js/park/jahreszeit/` (`jahr.js` Tabelle, `klassen.js` Schulprogramme, `bild.js` Bildschicht, `index.js` Rad, Frau Lohse, Laternenzug, Zusatzkräfte), Bilder aus `art/park/jahreszeit/bilder.py`, Tests `test/park/jahreszeit-jahr.test.mjs`.

## Was der Spieler erlebt

Im Büro des Eigentümers (`park-gaenge.buero`) steht links vom Schreibtisch das Jahresrad: fünf Felder, ein Zeiger. Wer kurbelt, stellt den ganzen Park um: Merker, Öffnungszeit im Rechenkern (`leitung`, Befehl `oeffnung`), Durchsage, Tagebuch. Am Verteilerplatz hängt dann das Tuch mit dem Namen, darunter wartet Frau Lohse mit dem, was mitgemacht wird (ein Stück am Tag, acht Plätze, es bleibt stehen).

| Wert | Name | Offen | Mitmachen | Dazu |
|---|---|---|---|---|
| fehlt | Februar, wie er ist | 9 bis 20 | – | – |
| `fruehling` | Frühlingserwachen | 10 bis 18 | Beet | Blütenblätter; drei Schulklassen 10:30 bis 15:30 (Industriegeschichte Kesselplatz, Meeresbiologie Eiskiosk, Ökologie Forschungsstation) |
| `sommer` | Nachtpark | 10 bis 23 | Lampionleine | Laternen bleiben bis 23 Uhr hell, 64 Lichter auf den Kanälen, Glühwürmchen, 20:15 Laternenzug vom Verteilerplatz zum Leuchtturm; wer dort eine Laterne aufs Wasser setzt, sieht sie jede Sommernacht wieder |
| `halloween` | Halloween | 10 bis 23 | Kürbisse | vierzig Zusatzkräfte: 16:45 Maske am Verteilerplatz, ab 17:40 je zehn an Kesselplatz, Fabrikhof, Hinterhofgasse, Verteilerplatz; grünes Licht, Laub |
| `winter` | Wintertraum | 11 bis 22 | Baum | Funkeln, Baum am Verteilerplatz |

Album „Vier Jahreszeiten“ (`jahreszeit-dabei`, acht Einträge).

## Für andere Pakete

- Merker **`eigentuemer-jahreszeit`**: `fruehling`, `sommer`, `halloween`, `winter`; fehlt er, ist Februar. Ausgeschrieben gilt auch (`fruehlingserwachen`, `nachtpark`, `wintertraum`): `jahr(s)` in `jahr.js` liest beides. Setzen darf ihn jeder; die Öffnungszeit zieht binnen einer Urlaubsminute nach.
- Ereignisse `jahreszeit-<wert>` laufen den ganzen Tag, solange der Merker steht (Bedingung `{ ereignis: 'jahreszeit-winter' }`).
- Weihnachtsmarkt (Hafenstadt), Horrorzone mit Nebel (Reich der Maschinen) und Blüten (Dschungel) zeigen die Welten selbst.
- `werk(s, id)`: was am Beet, an der Leine, auf der Treppe, am Baum hängt.

## Fallen

- Der Rechenkern lässt nur Öffnung von 8 bis 11 und Schluss von 17 bis 23 Uhr zu. Bestellt sind für den Nachtpark 18 bis 24 und für den Wintertraum 14 bis 22 Uhr; das Paket stellt den nächsten erlaubten Wert ein und sagt es am Rad.
- Es gibt nur eine Karte: Schnee liegt nach dem Wetter, nicht nach dem Rad.
- `i` an einem Tagesplan gibt es nicht (nur an Punkten). Wer neben jemandem stehen soll, braucht `mit` und einen Ort mit dichten Plätzen.

## Fehlt

- Öffnung bis Mitternacht und erst ab 14 Uhr (Grenze in `js/park/sim/leitung`).
- Klang je Jahreszeit.
