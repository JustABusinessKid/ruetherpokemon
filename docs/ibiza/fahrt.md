# Paket fahrt: Fluchtfahrzeuge, Klettern, Abkürzungen (Punkte 5 und 14)

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/fahrt/golfwagen.js` | vier Golfwagen, Fahrer, Mitfahrer, Akku, Hupe, Pool, Bergung, Schild |
| `meer.js` | Tretboot mit Jutta und Bernd, Schuld bei Pepe, Schwimmen, nasses Gerät, Insel im Pool |
| `rollen.js` | Roller (Fina), Wäschewagen (Montse) |
| `klettern.js` | acht Flügel, 40 Balkone, acht Bewohner |
| `schacht.js` | 12 Gitter, drei Kreuzungen, vier Wäscherutschen |
| `wege.js` | Tabelle offiziell/dämlich (`TABELLE`), Gekritzel, Sammlungen, Rankgitter, Schiffbruch |
| `beiseite.js` | Bildschicht: Gäste springen zur Seite, Schwimmer verlassen das Becken, Roller stürzt |
| `hilfe.js` | Stand (`k.s.pakete.fahrt`), `erwischt`, `weg`, `abgehaengt`, `raus`, `aufmachen` |
| `art/ibiza-welt/fahrt/` | 20 PNGs aus `alles.py` (Pillow) |

## Kennungen für andere Pakete

- Fahrzeuge: `fahrt-golfwagen`, `fahrt-golfwagen-hof`, `fahrt-golfwagen-bruecke`, `fahrt-golfwagen-insel`, `fahrt-tretboot`, `fahrt-schwimmen`, `fahrt-roller`, `fahrt-waeschewagen` (`steig: 'fahrt-waeschewagen'` setzt hinein und versteckt; `verdeckt: true`).
- Figuren: `fahrt-tono`, `fahrt-salva` (Fahrer), `fahrt-wuttke`, `fahrt-adler` (Mitfahrer), `fahrt-paar`, `fahrt-fina`, `fahrt-bewohner-<flügel>`.
- Punkte: `fahrt-hoch-<flügel>`, `fahrt-balkon-<zimmer>`, `fahrt-gitter-<id>` (gang, kueche, vernehmung, lasal, xtra, lobby, dach, spa, gym, theater, kongress, kids), `fahrt-rutsche-<flügel>`, `fahrt-rampe-/fahrt-rein-<becken>`, `fahrt-insel`, `fahrt-ranken`, `fahrt-schiffbruch`, `fahrt-zettel-<ziel>`.
- Ereignisse: `fahrt-wagen-<palace|ovalada|insel>` (Wagen liegt im Becken), `fahrt-bergung-<…>`. Beide tragen `leert: '<ort>'` (Becken leer) und `rand: [x, y]` (dort stehen `fahrt-ratlos` und `fahrt-gaffer`).
- Zustände: `fahrt-staubig`, `fahrt-vorgewarnt`, `fahrt-blaetter`, `fahrt-pflaster`, `fahrt-schwung`. Dinge: `fahrt-nudel`, `fahrt-beutel`, `fahrt-nasses-geraet`, `fahrt-helm`, `fahrt-bademantel` (`diebesgut`).
- Sammlungen: `fahrt-wege` (`fahrt-w-<ziel>`), `fahrt-flucht` (`fahrt-f-wagen|boot|wasser|waesche|roller|balkon|schacht|fuss`).
- Zähler: `fahrt-entkommen`, `fahrt-geschwommen`, `fahrt-gerettet`, `fahrt-sturz`, `fahrt-gefallen`, `fahrt-balkone`, `fahrt-schacht`, `fahrt-gelauscht`, `fahrt-geschoben`.

## Neu im Rahmen (Blöcke `ibiza:fahrt`)

- Fahrzeug: `tun` (Blatt statt „Einsteigen“, auch am eigenen), `jagd: true` (in der Jagd antippbar), `verdeckt: true` (über den Gesichtern gezeichnet; das Versteck fährt mit).
- Wirkung `jagd: false` = abgehängt. `versetze: { karte, at, fest: true }` = genau dorthin, auch auf einen Balkon hinter verschlossener Tür.
- Ereignis mit `leert: '<ort>'`: Dort schwimmt niemand mehr.
- `steig: false` steigt still aus (ohne `aus`/`zurueck` des Fahrzeugs); mit Folgen: `raus(k)` in `hilfe.js`.

## Ausprobieren

`__welt.stelle({ zeit: '11:00', tag: 'di' })`, dann `__welt.punkt('<kennung>')` auf der passenden Karte (Fahrzeuge: `fzg:<id>`).

- Golfwagen: Vorfahrt `fzg:fahrt-golfwagen` → Kurzschließen → `fahrt-rampe-palace`; nächster Tag 10:30 Uhr: Bergung; danach Schild.
- Tretboot: ab 10 Uhr am Strand `fzg:fahrt-tretboot`; am nächsten Tag mit Pepe reden (`strand-verleiher`).
- Wäschewagen: Karte `personal`, `fzg:fahrt-waeschewagen`, oder Montse fragen. Direkt: `__welt.tun({ wirkung: { steig: 'fahrt-waeschewagen' } })`.
- Balkone: `fahrt-hoch-3000` (Regenrinne, linke Ecke). Lüftung: `fahrt-gitter-lobby`.
- Jagd auslösen: `__welt.tun({ wirkung: { jagd: { grund: 'Test' } } })`.

## Ausgedacht

Golfwagen, Roller, Tretbootpaar, Bewohner, Lüftung, Wäscherutschen, Regenrinnen, Rankgitter, Insel im Pool und alle Personen. Echt sind die Orte, Zimmer und Becken der Karte.

## Offiziell und dämlich

Jede Zeile hat vor Ort ein Gekritzel (`fahrt-zettel-<ziel>`); „Merken“ schreibt beide Wege ins Tagebuch.

| Ziel | Offiziell | Dämlich | Risiko | Reiz | Kennung, Zettel (Karte x,y) |
|---|---|---|---|---|---|
| Eigenes Zimmer | Zimmerkarte, sonst Ersatz an der Rezeption | Regenrinne am Flügel 3000 hinauf, dann Balkon für Balkon | Busch, Pool oder Frau Stamm | Die Karte darf im Safe bleiben | `zimmer`, out 74,116 |
| Fremde Zimmer | gar nicht: Die Karte passt nur ins eigene | Außen hoch (Palme, Segel, Rinne, Gitter) und am Geländer entlang | Bewohner, die sich erinnern; Einbruch steht in der Akte | Vierzig Balkone, jedes Zimmer anders | `fremd`, out 60,72 |
| Dach der Lobby | 10 bis 11:30 und 14 bis 18 Uhr über das Treppenhaus | Lüftung: an der großen Kreuzung der frischen Luft nach | Stecken bleiben, staubig ankommen | Der einzige Weg hinauf nach 18 Uhr | `dach`, lobby-palace 25,5 |
| Küche | Am Herd vorbei darf nur, wer geduldet ist oder Kittel trägt | Lüftung Richtung Knoblauch, oder im Wäschewagen | Doña Carmen hat einen Löffel | Ankommen, wo die Kroketten sind | `kueche`, la-sal 18,6 |
| Personalbereich | Kittel, Einladung oder Führung | Wäscherutsche im Flur der Flügel 2000, 3000, 4000 und 7000 | Landung vor Montse | Huiii | `personal`, wing-3000 24,15 |
| Durch alle bewachten Türen | Jede einzeln, mit Grund | Im Wäschewagen, selbst gerollt oder von Montse geschoben | Jemand hebt den Deckel | Man liegt weich und keiner schaut | `waesche`, personal 20,12 |
| First/Wine (Goldbereich) | Goldenes Bändchen, 18:30 bis 23:30, dienstags zu | Rankgitter an der Seite der Terrasse hinauf | Dornen, und der Kellner zählt Gäste | Ein Glas, das keiner auf der Liste hat | `wine`, out 155,125 |
| The Stage, hinter der Bühne | Zur Probe mitmachen, wenn das Animationsteam fragt | Lüftung nach Osten, bis jemand singt | Auftritt ohne Text | Man kennt das Programm vor allen anderen | `theater`, out 90,73 |
| Spa | 8 bis 21 Uhr durch die Tür, nüchtern | Lüftung nach Osten, Eukalyptus | Staub im Ruheraum fällt auf | Nachts ganz allein | `spa`, out 119,44 |
| Fitnessraum | 6 bis 22 Uhr | Lüftung nach Osten, Eisen auf Eisen | Viktor passt danach noch schlechter | Alle Geräte frei | `gym`, out 112,52 |
| Kongresszentrum | 8 bis 20 Uhr, Namensschild hilft | Lüftung nach Osten, Kaffee und Teppich | Man wird für einen Redner gehalten | Kekse ohne Anmeldung | `kongress`, out 97,106 |
| La Sal nach Küchenschluss | 7 bis 10:30, 13 bis 15, 18:30 bis 21:30 | Lüftung nach Westen, Teller klappern | Das Buffet ist abgedeckt, der Koch nicht | Reis und Gefrierbeutel rund um die Uhr | `lasal`, out 55,47 |
| Xtra Time am Vormittag | 5:30 bis 7 und ab 12 Uhr | Lüftung nach Westen, dem Torjubel nach | Drei Leute schauen Curling und wollen nicht gestört werden | Der beste Platz ist frei | `xtra`, out 68,80 |
| Kinderclub | 8:45 bis 19:15, zu groß ist zu groß | Lüftung nach Osten oder Montses Wäschewagen | Knete | Kinder verraten nichts | `kids`, out 130,62 |
| Strandclub Nassau | 11 bis 0:30 durch die Tür, am Türsteher vorbei | Vom Meer her, tropfnass, als Schiffbrüchige | Man muss wirklich nass sein | Decke, Getränk, Mitgefühl | `nassau`, out 192,178 |
| Insel im ovalen Pool | Überfahrt beim Poolboy, 10 bis 18 Uhr, 40 Sats | Hinschwimmen | Alles in den Taschen wird nass | Der Herr mit der Zeitung, und keiner findet einen | `insel`, out 74,125 |
| Mitten im Pool | Vom Beckenrand, mit Badesachen, vor 21 Uhr | Mit dem Golfwagen, geradeaus | Der Mitfahrer, die Bergung, das Schild | Es gibt danach ein Schild | `pool`, out 42,96 |
| Aufs Meer | Boot bei Pepe mieten, mit Pfand | In Juttas und Bernds Tretboot umsteigen | Pepe rechnet nach. Am nächsten Tag | Bernd blüht auf | `boot`, out 105,189 |

Korrektur 26.12.: „Ins Zimmer schauen“ am Balkon steht nur da, wenn das Zimmer laut Paket `einbruch` leer ist (`daheim(bewohner(z), k)` aus `einbruch/bewohner.js`). Was man sieht, passt zum Bewohner: Schwäne, Fernseher und Klimaanlage überall, Koffer mit Zettel bei Rentnern, sortierte Socken bei Frühaufstehern, das Hochzeitskleid nur bei Okafors.

## Tests

`node --test test/ibiza-welt/fahrt-*.test.mjs`: `wagen` (Golfwagen), `wasser` (Tretboot, Schwimmen, Roller, Wäschewagen), `wege` (Balkone, Lüftung, jede Tabellenzeile, Erreichbarkeit, Hauptweg).
