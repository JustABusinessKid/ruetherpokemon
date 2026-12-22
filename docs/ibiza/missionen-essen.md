# Ibiza-Welt, Missionsgruppe „essen“: Übergabe

„Buffet um sechs“ (Hildegard), „Lange Hose Pflicht“ (Viktor, drei Abschnitte) und „Nur noch Bier“ (Christian).

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/missionen/essen.js` | Startpunkte, Zusammenbau, drei Punkte in der Welt nach den Missionen |
| `js/ibiza/missionen/essen/regie.js` | Handwerkszeug: Figur läuft auf ein Ziel zu, rückt ab, Randzeiger (antippbar), Kopfzeile |
| `js/ibiza/missionen/essen/buffet.js`, `hose.js`, `bier.js` | Missionsdaten und Spiellogik (`regie`) je Mission |
| `js/ibiza/missionen/essen/typen.js` | Gegnertypen `iw-englaender` (drei Bilder), `iw-braeutigam`, `iw-rentner`, `iw-verkaeufer`, `iw-kellner`, `iw-oberkellner`, `iw-putzkraft`, `iw-putzaufsicht`, `iw-kind` |
| `art/ibiza-welt/missionen/essen/essen.py` | zeichnet alle 36 Bilder (Pillow, Baukasten aus `art/kraemer.py`) |
| `test/ibiza-welt/missionen-essen-*.test.mjs`, `missionen-essen-hilfe.mjs` | Karten und Bilder, Durchlauf je Variante, Kniffe, Fehlschläge, Welt; der Bot und die Wegsuche |

## Missionen

| Start | Quest | Ort | wann | Sats |
|---|---|---|---|---|
| `missionen-buffet` | `iw-buffet` | Außenkarte, Wiese an der Terrasse vom La Sal (50/55) | 16:00–20:00, nicht bei Regen oder Flut | 4.000 |
| `missionen-hose-karte` | `iw-hose-karte` | Terrasse vom Il Palazzo → `dona-palazzo` | 18:00–23:30 | 1.000 |
| `missionen-hose-flur` | `iw-hose-flur` | Halle von `wing-3000` | nach `missionen-hose-karte` | 1.000 |
| `missionen-hose` | `iw-hose-trocken` | Außenkarte, vor dem Flügel 3000 (75/116) | nach `missionen-hose-flur` | 2.000 |
| `missionen-bier` | `iw-bier` | Tresen im `xtra-time` | 05:30–07:00 | 4.000 |

- **Buffet um sechs** (Varianten `abend`, `bus`): Der Nachtisch steht draußen, 28 sichtbare Portionen, jede hat einen sichtbaren Esser. Vier
  Familienmitglieder überreden (Dose, Ausredenlassen, Router, Sale-Schild) und als Gefolge zum Tisch führen. Macken unterwegs: Christian
  bleibt mit leerer Dose an Bars hängen, Viktor geht nur über trockene Felder, Micha bleibt im WLAN und geht verloren, Ramona läuft
  Verkäufern nach. Nutzen im Gefolge: Viktor vertreibt Esser, Christian stellt Engländer mit einer Dose ruhig. Glocke = Happy Hour.
  Gescheitert unter fünf Portionen. Außenkarte statt Innenraum, weil „aus dem ganzen Resort holen“ nur dort stimmt.
- **Lange Hose Pflicht**: (1) `nord`, `geburtstag`: Kellner sehen nur nackte Beine; Stühle, Tischtuch (rutscht beim Gehen), Speisekarte (nur im
  Stehen), Telefon; wer zu lange sitzt, wird bedient; fünf Rauswürfe = Hausverbot. (2) `eine`, `zwei`: Wäschewagen rollt mit der Putzkraft, wühlen
  nur, wenn sie im Zimmer ist; falsche Hosen lassen sich werfen; viermal erwischt = geduscht. (3) `rasen`, `kinder`: Sprenger im Takt, Kinder mit
  Wasserpistolen (Eis), Engländer mit Krügen (Dose), Händetrockner, 200 s bis die Küche schließt.
- **Nur noch Bier** (`fruehschoppen`, `polonaise`): Ein Fass (88 bzw. 98 Krüge), 20 Krüge für die Familie, einer für Christian. Die Engländer holen,
  sitzen, trinken, kommen wieder. Hebel: Lockbier auf dem Stehtisch, Fußball (alle stehen still, nach dem Tor wollen alle ein neues), Dosen,
  Schlange nicht reizen. Zweite Variante: Polonaise, die Christian mitzieht.

## Merker und Folgen

`missionen-buffet`, `missionen-hose-karte`, `missionen-hose-flur`, `missionen-hose`, `missionen-bier` (je `true`, `wenn: { flag: … }`; gleichwertig
`mission: '<start>'`). Ruf: Familie +5/+3/+3, Personal +4 (Hose), Engländer +6 (Bier). `missionen-hose` gibt und trägt `zimmer-hose`.
Danach gibt es in der Welt die Punkte `missionen-nachtischplatte`, `missionen-kniefoto`, `missionen-stammkrug`.

## Änderungen an gemeinsamen Dateien (Notausgang, Blöcke `ibiza:missionen`)

- `js/quest/engine.js`: `mission.regie = { start(st, R), schritt(st, dt, ev, R), male, tipp, bilder }`, Ziel `{ type: 'regie' }`, Figuren mit `regie: true`
  (bewegt nur die Regie), `freund` und `ansprechbar`. Spiellogik, die nicht in die Daten-Bausteine passt, bleibt so im Ordner der Mission.
- `js/quest/view.js`: Zeichenebenen und Ereignis `regie`, Randzeiger/Tipp-Haken, heller Rahmen für `freund`, Tipp auf `ansprechbar` läuft hin.
- `js/ibiza/welt.js`: `versetze` als Missionswirkung ging verloren, wenn das Ziel auf der zuletzt gezeigten Karte lag.
- `test/ibiza-welt/rahmen.test.mjs`: Zählung der Blöcke.

## Offen

- `gastro` setzt die Öffnungszeiten: Das Xtra Time muss von 05:30 bis 07:00 offen sein, sonst ist `missionen-bier` nicht erreichbar.
- `zimmer-hose` kommt vom Paket `zimmer`; bis dahin tut die Wirkung nichts.
- Die Figuren der Welt (Hildegard auf der Terrasse, Kellner) stehen während der Mission nicht an ihren Plätzen aus dem Tagesablauf.
