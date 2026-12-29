# Annahmen und Abweichungen: Freizeitpark „Imaginelane“ in Rüther GO

Alles hier hat Claude entschieden, nicht Sebi. Jede Zeile ist so gebaut, dass sie sich an einer Stelle ändern lässt.
Stand der Arbeit: `docs/park/STAND.md`.

## Vorgaben von Sebi (28.12.2026)

- „Der Rüther gewinnt einen eigenen Freizeitpark in einem MM gewinnspiel und ist dann wie bei ibiza einen monat im park.“
- „Soll an sich Konzept wie Ibiza sein von Map-Design usw.“ und „Karte soll wie Ibiza sein vom Design her“.
- Beide Dokumente vollständig lesen, `imaginelane-karte.json` als Geometrie, alle 13 Stufen ohne Rückfragen, `STAND.md` führen.
- Der Park belegt den Februar 2027. Die Ostsee-Kur zieht dafür in den Mai („Mai.“).

## Abweichungen vom Auftrag

| Nr. | Auftrag | Hier | Grund |
|---|---|---|---|
| A1 | Three.js, WebGL2, Vite, `config.ts` | gebackene Pixel-Welt im Rahmen der Ibiza-Welt, reines JavaScript ohne Build | Sebis Vorgabe „wie Ibiza“; das Spiel hat keinen Build |
| A2 | 731 Kulissenbauten mit Maßen in der JSON | die JSON enthält die Kulissenbauten nur als zusammenhängende Baumassen (66 Körper im Raster); die einzelnen Häuser und Dächer entstehen beim Backen nach der Draufsicht | so steht es in der Datei |
| A3 | 10.000 animierte Gäste | Gästestrom als Rechnung auf dem Wegenetz, sichtbar sind die Figuren in der Nähe der Gruppe | 10.000 Figuren zeichnet die Ansicht auf einem Handy nicht |
| A4 | GLB-Export | entfällt | es gibt kein 3D-Modell |
| A5 | Ansichten Drohne, Übersicht, Röntgenblick, Planmodus, Investorenflug | Plan mit Ebenen, Gang-Ebene über der Karte, Kamerafahrt (Tabelle in `STAND.md`) | Entsprechung in einer Welt von oben |
| A6 | Hersteller als Bauart genannt | im Spiel steht kein Hersteller | Regel des Spiels: keine Marken |
| A7 | Februar geschlossen: Wartungsmonat | der Park läuft im Februar | siehe Prämisse P1 |

## Annahmen zur Welt

| Nr. | Annahme | Ändern in |
|---|---|---|
| P1 | **Prämisse.** Gewonnen wird der Park über die M&Ms (Insider des Spiels), und zwar für den Februar: den Monat, in dem er laut Betriebsplan zur Wartung geschlossen ist. Christian sagt die Wartung ab („Wartung ist Umsatzverlust“), der Park öffnet mit Sommerzeiten 9 bis 20 Uhr | Texte des Park-Pakets `ankunft` |
| P2 | Der Park heißt im Spiel „Imaginelane“, die vier Welten und alle Orte heißen wie im Auftrag | Namen in `tools/park/daten.json` |
| P3 | Die Rüthers sind Eigentümer: Eigentümersuite im Hafenhotel, Büro neben der Sicherheitszentrale, Generalschlüssel für die Gänge, Leitstand | Paket `eigentuemer` |
| P4 | Die Spielkarte ist das Raster der JSON: 1,28 m je Feld, 560 × 560 Felder für die ganze Karte samt Parkplatz, Vorplatz und Ringstraße; Türen, Orte, Gänge und Bahnen wie dort | `tools/park/data/imaginelane-karte.json` |
| P5 | Zeit wie auf Ibiza: Urlaubszeit, eine Minute = 5 Sekunden, nichts verlangt Spielen nach 21 Uhr echter Zeit | Rahmen |
| P6 | Fahrphysik: Energiebilanz entlang der Verlaufspunkte mit ihren Höhen; g-Kräfte gerechnet und beim Mitfahren angezeigt; gefahren wird in der Ansicht von oben | Paket `bahnen` |
| P7 | Sicherheit zeigt nur, was Kapitel 11 nennt; keine Waffen, keine Abwehr gegen Menschen | Paket `sicherheit` |
| P8 | Karneval (1. bis 10.2.2027) bleibt unverändert und läuft neben dem Park auf der Heimatkarte | `js/jahr/index.js` |
| P9 | Ostsee-Kur in Zingst: 11. bis 28.5.2027, Missionen am 11., 15., 19., 23. und 28.5., Fischbuden gehen in diesem Fenster vor | Zingst-Monat in `js/jahr/` |
| P10 | Auftrag, Detailbuch und Draufsicht liegen außerhalb des Repos (`D:/GPTDev/ruetherpokemon/park-quelle/`); im Repo stehen die Karten-JSON (`tools/park/data/`), die ausgelesenen Tabellen und daraus Gebautes | – |
| P11 | Was die Welt an Figuren mit echten Gesichtern zeigt, sind wie überall nur die fünf Rüthers, Moshe und Maita; Personal, Gäste, Kapitän Sturmwind und alle anderen sind gezeichnet | Regel des Spiels |
| P12 | Was der Auftrag mit **[V]** als Vorschlag kennzeichnet, wird so gebaut und hier nicht noch einmal aufgeführt | Detailbuch |
| P13 | `pk-karte`: Fest gezeichnetes ist fest, auch wo die JSON Boden hat: Sebi will nicht über Autos laufen. 12.799 Felder werden auf der Spielkarte `T` (gezählt je Grund in `test/park/karte.test.mjs`). Die Lücke zwischen zwei Autos zählt nicht als Gasse; Sitzplätze an Tischen, Flaches und Kleines auf Feldecken bleiben begehbar | `fest()` in den Zeichnern, `tools/park/festes.py` |
| P14 | `pk-karte`: Stellplätze liegen im Bild im Zwei-Felder-Raster, die 3.500 Stellen `parkplatz` der JSON bleiben, wo sie sind (höchstens ein Feld daneben ist Boden) | `v_rand_parken._rasten` |
| P15 | `pk-karte`: Die Gassen der Notausgänge 3 und 4 führen zwischen zwei Häusern des Hafenhotels hindurch, die von Nr. 3 auf einem Steg über den Kanal der Hafenrundfahrt. Die Regel „nie durch einen benannten Ort“ gilt für die anderen acht weiter | `spiel.DURCH` |
| P16 | `pk-karte`: Fünf der 15 Verkaufsstände stehen bis zu drei Felder neben ihrer Lage in den Tabellen, damit Türen, Bogen und 3,5 m Gasse frei bleiben | `karte.STAND_WEG` |
| P17 | `pk-karte`: 47 Türen, die in keiner gut sichtbaren Südfassade sitzen, bekommen einen Vorbau mit Bildzeichen; Namen stehen nicht darauf (das Türschild des Spiels nennt sie) | `k_eingang.TUEREN` |
| P18 | `pk-karte`: Die gröberen Bildstufen runden Farben (Schritt 10, 8, 5, 4) statt einer Palette je Stück: 107,9 statt 88,6 MB, dafür keine Farbsprünge | `bake.RUNDEN` |
| P19 | `pk-karte`: Ein Kletterturm ist so fest, wie er im Bild hoch ist; der rechte Turm steht dafür ein Feld weiter östlich. Zwischen den äußeren Torpfeilern und den Häusern am Einlass sperren Querstangen, damit niemand am Drehkreuz vorbeigeht | `v_maschinen_orte.py`, `v_rand_vorplatz.SPERRE` |
| P20 | `pk-karte`: Schlange und Treffpunkt liegen dort, wohin der Läufer der Tür zeigt, nach Norden nur ohne anderen Weg | `karte.hinaus` |

## Offene Punkte, die im Auftrag fehlen

- Namen: Familienachterbahn („Name noch offen“), „Volldampf“ ist Arbeitstitel. Beide bleiben so stehen.
- Zwei Höhlenkapseln sind nicht festgelegt: leere Reserveräume.
- Die zehn Notgassen fehlen in der Karte des Auftrags: alle zehn sind gebaut, Verlauf in `docs/park/karte.md`, „Notgassen“.
- Türlagen der Bauten stehen nicht in den Tabellen: Die Tür liegt an der Seite zum nächsten Weg.
