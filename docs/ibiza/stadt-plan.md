# Stadtplan von Ibiza-Stadt (`plan`): Geometrie, Orte, Kennungen

Erzeugt von `python tools/stadt/doku.py` aus dem Plan; nicht von Hand ändern (Text und Tabellen stehen in `tools/stadt/doku.py` und `tools/stadt/plan.py`).
Diese Datei beschreibt, wie die Stadt im Spiel liegt: Rahmen, Viertel, Bodenklassen, Höhen, Mauern und Tore, alle Orte `stadt.<name>` mit Plätzen, die sechs Türen,
die Befehle der Backstraße `tools/stadt/` und was vereinfacht, verschoben oder erfunden ist. Karte: `stadt` (`js/quest/karten/stadt.gen.js`), Orte: `js/ibiza/orte/stadt.gen.js`.
**Die beiden Verzeichnis-Dateien (`js/quest/karten/index.js`, `js/ibiza/orte/index.js`) trägt der Schritt `plan-pruef` ein, nicht dieser.**

Quellen: Grundrisse, Wege, Mauern, Plätze © OpenStreetMap-Mitwirkende (ODbL), Ausschnitt in `docs/superpowers/research/stadt-osm.json` (Stand 2026-12-26T09:47:06Z).
Höhen: MDT05 des Instituto Geográfico Nacional (CC BY 4.0, scne.es), umgerechnet nach `tools/stadt/data/hoehe.png` (1 Pixel je Feld, Grauwert = Meter). Luftbild (PNOA, IGN)
nur als Vorlage in der Zwischenablage, nicht im Repo.

## Rahmen der Karte (`tools/stadt/frame.py`)

- **Hafen unten, Burg oben.** Bildschirm-rechts zeigt nach Peilung 284° (West-Nordwest), unten nach 14° (Nord-Nordost), oben nach 194° (Süd-Südwest).
  **Osten liegt links, Westen rechts** (gedreht, nicht gespiegelt): So sieht man die Stadt vom Hafenbecken aus. Sa Penya und die Mole sind links, Vara de Rey ist rechts,
  die Kathedrale steht fast senkrecht über dem Obelisken. Die Kaikante bildet ein flaches V mit der Pier Es Martell im Scheitel (Ostkai steigt nach links um etwa 12°,
  Westkai nach rechts um etwa 10°); waagerechter geht es nicht, weil der Kai in echt einen Knick hat.
- **Ursprung** (0 m / 0 m): Breite 38.908, Länge 1.4365 (mitten in Dalt Vila, nahe Plaça de Vila). x nach rechts, y nach unten, in Metern.
- **Ausschnitt:** x -490 … 380 m, y -320 … 460 m = 870 × 780 m.
- **2.0 m je Feld, 32 Pixel je Feld** (16 Pixel je Meter): **435 × 390 Felder**, gebacken 13920 × 12480 Pixel, Stücke zu 512 Pixel (28 × 25 auf Stufe 0), 4 Stufen.
- Umrechnen: Feld = ((x − (-490)) / 2, (y − (-320)) / 2); Meter = (-490 + 2 · Feld x, -320 + 2 · Feld y). In Python: `F.ll2m`, `F.m2ll`, `F.m2t`, `F.t2m`, `F.ll2t`, `F.t2ll`, `F.m2px`.
  Ecken des Ausschnitts (Breite, Länge): oben links 38.90415, 1.44109 · oben rechts 38.90604, 1.43135 · unten links 38.91094, 1.44327 · unten rechts 38.91284, 1.43353.
- Im Bild: unten das Hafenbecken (zwischen Kai und unterem Rand 88 bis 127 Felder, links unten die Mole bis zum Leuchtfeuer), Kaipromenade, La Marina, Sa Penya,
  rechts Vara de Rey und Plaça del Parc, der ganze Mauerring mit sieben Bollwerken und Es Revellí, Kathedrale und Burg, darüber der Südhang (Es Soto); Meer am linken Rand und oben links.
- Rechts unten (Westkai, Avinguda de Santa Eulària) und rechts oben (Neustadt, Puig des Molins) ist die Karte Randgebiet: begehbar, aber ohne Pflichtorte.

## Passpunkte

Soll ist die Koordinate aus OSM (Knoten oder Mitte des Umrisses), Ist die Mitte des Orts im Plan (bei Toren, Denkmälern, Leuchtfeuer und Haltestelle die Stelle selbst). Die Abweichung misst also nur, wie genau der Ort im Plan auf dem echten liegt; dass OSM selbst stimmt, wurde am Orthofoto geprüft (Umrisse am Portal de ses Taules, an Sant Joan, Sant Pere, Kathedrale und Es Revellí liegen auf 1 bis 2 m deckungsgleich).

| Ort | echter Ort | Breite | Länge | Feld (Soll) | Abweichung |
|---|---|---|---|---|---|
| `stadt.bushalt` | Bushaltestelle am Hafen | 38.91138 | 1.43450 | 375 / 322 | 3.0 m |
| `stadt.faehrterminal` | Fährterminal | 38.91098 | 1.43786 | 228 / 335 | 6.7 m |
| `stadt.obelisk` | Obelisk der Korsaren | 38.91029 | 1.43744 | 236 / 293 | 3.2 m |
| `stadt.mole` | Mole | 38.91080 | 1.44280 | 18 / 377 | 5.2 m |
| `stadt.placa-riba` | Plaça de sa Riba | 38.90902 | 1.44020 | 103 / 254 | 4.1 m |
| `stadt.mercat-vell` | Mercat Vell | 38.90895 | 1.43687 | 242 / 215 | 0.2 m |
| `stadt.placa-constitucio` | Plaça de la Constitució | 38.90894 | 1.43687 | 242 / 215 | 1.1 m |
| `stadt.peixateria` | Sa Peixateria | 38.90843 | 1.43725 | 219 / 191 | 1.5 m |
| `stadt.sa-penya` | Sa Penya | 38.90906 | 1.43807 | 193 / 234 | 0.8 m |
| `stadt.vara-de-rey` | Passeig de Vara de Rey | 38.90928 | 1.43380 | 376 / 201 | 0.5 m |
| `stadt.placa-parc` | Plaça del Parc | 38.90883 | 1.43409 | 358 / 180 | 7.1 m |
| `stadt.portal-taules` | Portal de ses Taules | 38.90821 | 1.43666 | 241 / 173 | 1.0 m |
| `stadt.placa-vila` | Plaça de Vila | 38.90828 | 1.43580 | 278 / 168 | 3.4 m |
| `stadt.placa-sol` | Plaça del Sol | 38.90810 | 1.43403 | 350 / 140 | 5.6 m |
| `stadt.sant-domingo` | Sant Domingo | 38.90746 | 1.43827 | 163 / 150 | 1.2 m |
| `stadt.rathausplatz` | Rathausplatz | 38.90699 | 1.43799 | 169 / 121 | 0.4 m |
| `stadt.kathedralplatz` | Kathedralplatz | 38.90690 | 1.43649 | 231 / 100 | 0.6 m |
| `stadt.burg` | Burg | 38.90645 | 1.43583 | 252 / 69 | 0.6 m |
| `stadt.portal-nou` | Portal Nou | 38.90787 | 1.43352 | 368 / 122 | 0.0 m |
| `stadt.bastion-santa-llucia` | Baluard de Santa Llúcia | 38.90827 | 1.43859 | 161 / 196 | 4.6 m |
| `stadt.bastion-sant-joan` | Baluard de Sant Joan | 38.90873 | 1.43583 | 283 / 192 | 12.9 m |
| `stadt.bastion-sant-pere` | Baluard de Sant Pere | 38.90814 | 1.43338 | 378 / 135 | 4.2 m |
| `stadt.bastion-sant-jaume` | Baluard de Sant Jaume | 38.90666 | 1.43389 | 337 / 60 | 2.9 m |
| `stadt.bastion-sant-jordi` | Baluard de Sant Jordi | 38.90592 | 1.43517 | 273 / 34 | 3.1 m |
| `stadt.bastion-sant-bernat` | Baluard de Sant Bernat | 38.90605 | 1.43638 | 224 / 53 | 2.7 m |
| `stadt.bastion-santa-tecla` | Baluard de Santa Tecla | 38.90683 | 1.43729 | 196 / 105 | 6.2 m |
| `stadt.es-revelli` | Es Revellí | 38.90674 | 1.43791 | 169 / 107 | 8.8 m |

## Die sieben Viertel (`tools/stadt/viertel.py`)

Jedes Feld gehört zu genau einem Viertel. Abfragen: `V.von(x, y)` (Meter), `V.von_feld(tx, ty)`, `V.feld()` (Raster), im Spiel `karte.viertel` (zeilenweise lauflängenkodiert: Zeichen + Anzahl; Zeichen siehe Tabelle). Bild: `python tools/stadt/viertel.py datei.png`. Am Ort steht das Viertel als Merkmal `viertel-<name>`.

| Viertel | Zeichen | Felder | Felder x / y | Inhalt |
|---|---|---|---|---|
| `hafen` | h | 45133 | 0–352 / 235–389 | Hafenbecken, Kai West und Ost, Stege, Pier Es Martell mit dem Fährterminal, Obelisk, Anleger, Fischerkai, Mole mit Leuchtfeuer, die vorderste Häuserzeile zum Wasser |
| `marina` | m | 7824 | 80–327 / 170–286 | La Marina zwischen Hafenzeile und Mauer mit Hippiemarkt (Plaça d’Antoni Riquer, Plaça de sa Tertúlia); zweiter, getrennter Teil: Plaça de sa Riba an der Ostspitze |
| `penya` | p | 7247 | 45–220 / 177–268 | Sa Penya: die Gassen östlich des Carrer des Passadís unter dem Baluard de Santa Llúcia bis zur Felsspitze, mit Carrer de la Mare de Déu und Carrer d’Enmig |
| `west` | w | 24165 | 315–434 / 145–389 | Passeig de Vara de Rey, Plaça del Parc, die Straßenblöcke westlich davon, Westkai mit Bushaltestelle, Taxistand |
| `tor` | t | 13966 | 144–371 / 96–227 | vor der Mauer: Plaça de la Constitució mit Mercat Vell, Sa Peixateria, Rampe; innen: Portal de ses Taules, Pati d’Armes, Plaça de Vila, Sa Carrossa, Plaça del Sol, Sant Domingo, Rathausplatz, Baluard de Santa Llúcia, Es Revellí |
| `oben` | o | 9014 | 181–362 / 43–121 | Carrer Major, Kathedralplatz, Kathedrale, Burg, Baluard de Santa Tecla und de Sant Bernat |
| `mauer` | a | 62301 | 0–434 / 0–234 | der Mauerring selbst (Band von 6,5 m beiderseits der Kronenlinie), die Bollwerke Sant Joan, Sant Pere, Sant Jaume, Sant Jordi, Portal Nou, alles außerhalb der Mauer im Süden, Westen und Osten (Hänge, Es Soto, Parc Reina Sofia), das Meer links und oben |

Grob (ein Zeichen = 5 × 6 Felder; h Hafen, m Marina, p Penya, w West, t Tor, o Oben, a Mauer):

```
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoooaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoooaaaoooooooooooaaaaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaooooooooooooooooooooaaaaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoooooooooooooooooooooaaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoooooooooooooooooooooooaaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoooooooooooooooooooooooooaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoooooooooooooooooooooooooaaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoooooooooooooooooooooooooooaaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoooooooooooooooooooooooooooooaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaattaaaoooooooooooooooooooooooooooooooaaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttaaoooooooooooooooooooooooooooooooooaaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttaoooooooooooooooooooooootttttoooooooaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaatttttttttttttoooooooooooootttttttttttooooaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttttttttttttttttttttttttttttttttttttttttaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttttttttttttttttttttttttttttttttttttttttttaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaatttttttttttttttttttttttttttttttttttttttttttaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttttttttttttttttttttttttttttttttttttttttaaaaaaaaaaaaaaa
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaatttttttttttttttttttttttttttttttttttttttaaaaaaawwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaatttttttttttttttttttttttttttttttttttttaaawwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaatttttttttttttttttttttttttttttttttttaaawwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttttttttttttttttttttttttttttttttaaawwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaatttttttttttttttaaaaattttttttttttaaawwwwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaatttttaaaaaaaatttttaaatttttttttaammmwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaatttttaappppttttttaaattttttaaaaammwwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttttaappppttttttaaaaaaaaaaaaaammwwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttttaapppptttttttaaaaaaaaaaammmmwwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaattttaaapppppppmttttttmmaaaaaammmmmwwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaattaaappppppppppmmtttttmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaapppppppppppppmmtttttmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaaaaaaaaaaaaaappppppappppppppppppppppmmtttttmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaapppppppppppppppppppppppppppppppppppmmtttttmmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwwwww
aaaaaaaaapppppppppppppppppppppppppppppppppppmmmmmmmmmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhpppppppppppppppppppppppppppppppppmmmmmmmmmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhppppppppppppppppppppppppppppmmmmmmmmmmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhmmmmmmmmmpppppppppppppppppppmmmmmmmmmmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhmmmmmmmmmhhhhhhhhhhhhhppppppmmmmmmmmmmmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhmmmmmmmmmhhhhhhhhhhhhhppppppmmmmmmmmmmmmmmmmmmmmmmwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhmmmmhhhhhhhhhhhhhhhhhhppppppmmmmmmmmmmhhhhhhhhhhhhwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhmmmmmmmmmmhhhhhhhhhhhhwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhmmmmmhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhmmmmmhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhwwwwwwwwwwwwwwwww
```

## Bodenklassen (`tools/stadt/scene.py`)

`S.ground()` liefert die Klasse je Rasterzelle (4 Zellen je Meter, 3480 × 3120), `game.raster()['kl']` die Klasse je Feld (nach dem Stempeln der Wege; maßgeblich für die Kollision). „fuelle“ ist der Name für `k_boden.fuelle`.

| Nr. | Klasse | begehbar | Feldzeichen | fuelle | Felder | Fläche m² |
|---|---|---|---|---|---|---|
| 0 | `S.WASSER` | nein | `W` | `wasser` | 67024 | 268344 |
| 1 | `S.KAI` | ja | `.` | `kai` | 2192 | 9041 |
| 2 | `S.PROMENADE` | ja | `.` | `promenade` | 14603 | 58678 |
| 3 | `S.GASSE` | ja | `.` | `gasse` | 12001 | 48710 |
| 4 | `S.PLATZ` | ja | `.` | `platz` | 3777 | 15257 |
| 5 | `S.TREPPE` | ja | `.` | `treppe` | 1793 | 7069 |
| 6 | `S.RAMPE` | ja | `.` | `rampe` | 78 | 349 |
| 7 | `S.STRASSE` | ja | `_` | `strasse` | 7113 | 28713 |
| 8 | `S.MAUER` | nein | `#` | `–` | 3404 | 11118 |
| 9 | `S.MAUERKRONE` | ja | `.` | `mauerkrone` | 436 | 1712 |
| 10 | `S.BOLLWERK` | ja | `.` | `mauerkrone` | 3132 | 13308 |
| 11 | `S.GEBAEUDE` | nein | `#` | `–` | 28998 | 114903 |
| 12 | `S.HOF` | nein | `T` | `hof` | 5870 | 23268 |
| 13 | `S.GRUEN` | nein | `T` | `gruen` | 2820 | 11413 |
| 14 | `S.HANG` | nein | `T` | `hang` | 13374 | 54968 |
| 15 | `S.FELS` | nein | `T` | `fels` | 2005 | 8068 |
| 16 | `S.STEG` | ja | `=` | `kai` | 515 | 1856 |
| 17 | `S.PFAD` | ja | `:` | `hang` | 497 | 1759 |
| 18 | `S.SOCKEL` | nein | `#` | `platz` | 18 | 60 |

- **Gassen** folgen den OSM-Linien, sind aber 5,2 m breit gezeichnet (Treppen 5,2 m, Rampe 6 m, Stege 4,4 m, Trampelpfade 4,6 m) und im Feldraster mindestens 2 Felder breit gestempelt:
  entlang jeder Linie 2 × 2-Blöcke. Häuser weichen dem Weg in seiner Breite (`S.haeuser()` liefert die gestutzten Grundrisse; `gestutzt` nennt den Anteil). Hof näher als 3 m an einem Weg
  bekommt dessen Belag, damit die Gasse von Hauswand zu Hauswand reicht.
- **Fahrstraßen** sind nur in `west` und `mauer` Asphalt (`STRASSE`, `_`), am Hafen Promenade, in der Altstadt Gasse. Neben Asphalt liegt 2,6 m Gehsteig (`PROMENADE`).
- **Hof, Grün, Hang, Fels** sind nicht begehbar (`T`). Auf dem Hang im Süden (Es Soto) sind nur die Trampelpfade aus OSM begehbar (`PFAD`, `:`).
- **Kai** ist der Streifen von 7 m am Hafenwasser und die Piers; **Promenade** die übrige offene Fläche im Viertel `hafen`.
- **Sockel**: fester Fuß von Obelisk, Denkmal an der Vara de Rey, Leuchtfeuer und Standbild an Sa Carrossa (je rund 2 × 2 Felder).
- Felder am Kartenrand sind fest. Begehbare Flächen ohne Anschluss an den Start wurden zu Hof (255 Felder). Begehbar und erreichbar: 45890 Felder, davon 44766 (97.6 %) mit drei Figuren nebeneinander (ein 2 × 2-Block kommt vom Start dorthin).

## Höhen (`S.hoehe_feld()`, `S.stufe_feld()`, `S.hoehe(x, y)`)

Meter über dem Meer je Feld aus dem Höhenmodell (5 m Raster, auf Felder umgerechnet und leicht geglättet; Gebäude und Mauern sind darin eingeebnet, Sprünge an Mauern also verschliffen).
**Stufe = gerundet(Höhe / 3 m)**: 0 am Hafen, 28 ganz oben. Im Spiel `karte.stufen` (lauflängenkodiert, a = 0, b = 1 …, z = 25, A = 26 …). Die Rohkarte tönt jede zweite Stufe ab.
Die Höhe sperrt nichts: Begehbar ist, was im Feldraster begehbar ist. Zwischen den Ebenen kommt man nur über Wege, Treppen, Rampen und Tore (unten), weil Häuser, Höfe, Hänge und Mauern fest sind.

Höhe am Treffpunkt (Meter / Stufe), von unten nach oben: `yachtsteg-1` 0 / 0 · `yachtsteg-2` 0 / 0 · `mole` 1 / 0 · `bushalt` 1 / 0 · `fischerkai` 1 / 0 · `kai-ost` 2 / 1 · `anleger` 2 / 1 · `hippiemarkt` 2 / 1 · `kai-west` 2 / 1 · `mercat-vell` 2 / 1 · `placa-parc` 2 / 1 · `taxistand` 2 / 1 · `vara-de-rey` 2 / 1 · `yachtsteg-3` 2 / 1 · `placa-constitucio` 2 / 1 · `placa-riba` 2 / 1 · `obelisk` 2 / 1 · `faehrterminal` 3 / 1 · `peixateria` 4 / 1 · `portal-taules` 6 / 2 · `sa-penya` 11 / 4 · `pati-armes` 12 / 4 · `placa-vila` 12 / 4 · `bastion-sant-pere` 13 / 4 · `portal-nou` 16 / 5 · `bastion-sant-joan` 16 / 5 · `sa-carrossa` 20 / 7 · `placa-sol` 22 / 7 · `bastion-santa-llucia` 29 / 10 · `sant-domingo` 30 / 10 · `rathausplatz` 34 / 11 · `es-soto` 37 / 12 · `mauergang` 40 / 13 · `es-revelli` 48 / 16 · `bastion-sant-jaume` 58 / 19 · `bastion-santa-tecla` 64 / 21 · `carrer-major` 67 / 22 · `kathedralplatz` 72 / 24 · `burg` 76 / 25 · `bastion-sant-bernat` 80 / 27 · `bastion-sant-jordi` 80 / 27

## Mauern, Tore, Übergänge

**Stadtmauer** (`S.mauern()`, art `stadtmauer`): Die OSM-Linie ist die Außenkante der Krone. Im Grundriss ist die Mauer ein Band von der Kronenlinie nach außen (`tief` = 0,3 × Höhe, höchstens 7 m: die geböschte Wand, die man von vorn sieht) plus 1 m Brüstung nach innen; im Feldraster ist dieses Band fest, **kein Weg stempelt es auf**. `hoch` je Punkt = Höhenunterschied zwischen innen und außen (je 9 m neben der Linie) + 3 m, mindestens 6, höchstens 25 m: eine Schätzung aus dem Höhenmodell.

| OSM-Weg | Länge | Höhe (geschätzt) | Tiefe im Grundriss |
|---|---|---|---|
| 47854892 | 1726 m | 6 bis 25 m | 4.2 m |
| 173543030 | 165 m | 6 bis 18 m | 3.2 m |
| 607136381 | 61 m | 6 bis 12 m | 2.4 m |
| 1057717422 | 38 m | 9 bis 14 m | 3.1 m |

**Stützmauern und Mauern** (OSM `retaining_wall`, `wall`; 1,2 m breit): Jedes Feld, durch das die Linie läuft, ist fest. Kreuzt ein Weg die Mauer, öffnet sie sich dort 2 Felder breit; läuft die Mauer neben dem Weg, bleibt sie (Rampe am Portal de ses Taules, Pati d’Armes).

**Tore** (`plan.TORE`): die einzigen Durchgänge durch die Stadtmauer; in OSM sind es die Knoten, die Weg und Mauer teilen. Die Selbstprüfung belegt: ohne Tore ist der Kathedralplatz vom Hafen aus nicht erreichbar, mit jedem Tor einzeln schon.

| Kennung | Tor | außen (Feld, Viertel) | innen (Feld, Viertel) | Höhe | Belag |
|---|---|---|---|---|---|
| `portal-taules` | Portal de ses Taules | 241 / 177 (tor) | 242 / 169 (tor) | 8 → 15 m | gasse |
| `portal-nou` | Portal Nou | 374 / 116 (mauer) | 356 / 133 (tor) | 15 → 24 m | gasse |
| `tunnel-sant-joan` | Tunnel im Baluard de Sant Joan (Carrer de la Murada) | 309 / 177 (mauer) | 290 / 190 (mauer) | 6 → 13 m | gasse |
| `tunnel-catedral` | Túnel de la Catedral (Treppe am Baluard de Sant Bernat) | 216 / 64 (mauer) | 230 / 62 (oben) | 65 → 80 m | treppe |
| `tunnel-ajuntament` | Túnel al Ajuntament (Es Revellí) | 188 / 100 (mauer) | 174 / 119 (tor) | 46 → 35 m | gasse |

- **Der amtliche Weg nach oben:** Anleger → Plaça d’Antoni Riquer → Plaça de la Constitució (Mercat Vell) → Rampe → Portal de ses Taules → Pati d’Armes → Plaça de Vila → Sa Carrossa oder die
  Treppengassen → Carrer de Santa Maria → Kathedralplatz → Carrer de la Universitat → Burg. Mit nur diesem Tor geht er durchgehend mit drei Figuren nebeneinander (geprüft).
- **Portal Nou:** von der Plaça del Sol durch den Tunnel neben Sant Pere hinaus zum Parc Reina Sofia (Viertel `mauer`) und weiter zur Vara de Rey.
- **Tunnel im Baluard de Sant Joan:** die Fahrstraße Carrer de la Murada führt von unten (La Marina) durch die Flanke auf das Bollwerk und weiter zur Plaça de Vila.
- **Der dumme Weg:** außen herum über Es Soto (Trampelpfade am Südosthang) zum Túnel de la Catedral, einer Treppe durch die Mauer am Baluard de Sant Bernat, direkt unter Burg und Kathedrale.
  Der Túnel es Soto Fosc läuft von dort innen an der Südmauer entlang bis Sant Jaume (in echt unterirdisch, hier ein offener Gang, Klasse `MAUERKRONE`).
- **Túnel al Ajuntament:** vom Einschnitt zwischen Es Revellí und Santa Tecla (von außen über den Hang erreichbar) hinauf auf den Rathausplatz.

**Treppen und Rampen mit Namen** (dazu 49 Treppenstücke ohne Namen; alle aus OSM `highway=steps`):

| Weg | Art | Viertel | Felder x / y | Höhe |
|---|---|---|---|---|
| Carrer Escala de Pedra | treppe | tor | 287–287 / 158–168 | 11 bis 19 m |
| Carrer Santa Maria | treppe | tor | 189–190 / 130–131 | 35 bis 35 m |
| Carrer d'Ignasi Riquer | treppe | tor | 182–185 / 138–139 | 32 bis 32 m |
| Carrer de Ciprià Garijo | treppe | marina | 122–124 / 257–258 | 1 bis 2 m |
| Carrer de Miranda | treppe | penya | 95–97 / 238–239 | 8 bis 8 m |
| Carrer de Ponent | treppe | tor | 206–224 / 128–134 | 36 bis 43 m |
| Carrer de Sant Antoni | treppe | tor | 328–336 / 138–155 | 14 bis 22 m |
| Carrer de Sant Josep | treppe | tor | 316–322 / 119–120 | 36 bis 37 m |
| Carrer de Sant Rafel | treppe | tor | 241–245 / 160–163 | 17 bis 19 m |
| Carrer de Santa Anna | treppe | tor | 327–331 / 127–135 | 25 bis 29 m |
| Carrer de Tanit | treppe | mauer | 401–406 / 50–59 | 14 bis 17 m |
| Carrer de la Conquista | treppe | tor | 307–334 / 95–114 | 44 bis 50 m |
| Carrer de la Santa Faç | treppe | tor | 316–317 / 116–120 | 37 bis 40 m |
| Carrer des Carrió | treppe | penya | 206–217 / 199–202 | 5 bis 12 m |
| Carrer des Portal Nou | treppe | tor | 352–357 / 112–133 | 24 bis 36 m |
| Carreró del Sospir | treppe | tor | 238–238 / 153–161 | 18 bis 25 m |
| Costa Vella | treppe | tor | 269–279 / 143–148 | 28 bis 35 m |
| Costa de sa Drassaneta | treppe | penya | 199–209 / 232–238 | 4 bis 10 m |
| Costa del Pintor Mariano Tur de Montis | treppe | tor | 270–276 / 129–129 | 44 bis 46 m |
| Ronda de Giovanni Batista Calvi | treppe | mauer | 352–364 / 98–122 | 22 bis 40 m |
| Travessia del Carrer Fosc | treppe | penya | 174–174 / 238–244 | 7 bis 11 m |
| Tunel de la Catedral | treppe | oben | 219–233 / 58–66 | 68 bis 80 m |

## Orte (`js/ibiza/orte/stadt.gen.js`)

87 Orte `stadt.<name>` auf der Karte `stadt`, dazu `stadt` selbst (die ganze Karte; trägt lose Bänke, Katzen und Möwen). Aufbau wie in `js/ibiza/orte.gen.js`:
`{ name, map: 'stadt', rect: [x0, y0, x1, y1] (Felder, einschließlich), kind, tags, teil: 'stadt', spots }`. Jeder Ort trägt die Merkmale `stadt` und `viertel-<name>`, Parzellen dazu ihre Art.
**Arten (`kind`) heißen in der Stadt bewusst anders als im Hotel**, damit Hotelregeln nicht greifen: `laden`, `lokal`, `stadtbar` (nicht `bar`, `restaurant`), `stadtplatz` (nicht `platz`),
`bollwerk`, `kai`, `steg`, `tor`, `haltestelle`, `anleger`, `faehre`, `markt`, `markthalle`, `denkmal`, `mole`, `promenade`, `gasse`, `kirche`, `burg`, `wehrgang`, `waffenhof`, `hang`.
Namen der Parzellen sind Platzhalter („Laden 3“); das Paket benennt sie über `orte: { 'stadt.laden-03': { name: '…' } }`.

**Stellen** (alle in Feldern, `x.5` = Feldmitte; jede liegt auf einem erreichbaren Feld oder grenzt an eines):
`tuer [x, y(, ziel)]` Feld vor dem Eingang · `personal [x, y, rolle]` im Eingang bzw. hinter der Theke (`verkauf`, `kellner`, `bar`, `schalter`) · `theke` Stehplatz am Tresen neben der Tür ·
`verkauf` Auslage vor dem Laden, Decke des fliegenden Händlers, Fischverkauf · `schlange` Anfang der Schlange · `sitz` Terrasse (jedes zweite Feld vor der Front), Bank, Sockelstufe ·
`treff` Treffpunkt (immer auf einem begehbaren Feld; jeder Ort hat einen) · `aussicht [x, y, wohin]` · `kanone` · `liegeplatz [x, y, Bootslänge in m, 'heck' | 'laengs' | 'kopf'(, Seite 'l' | 'r' | 'u')]`
Feld am Kai bzw. auf dem Steg, vor dem das Boot liegt · `stand` Marktstand · `halt [x, y, 'bus' | 'taxi' | 'boot' | 'faehre']` · `tor`, `statue`, `denkmal`, `brunnen`, `leuchtfeuer`, `fahne` ·
`katze`, `moewe` (ausgedacht). Bänke aus OSM stehen als `sitz` am kleinsten Ort, in dem sie liegen.

Spalten: Feld = Treffpunkt; Höhe am Treffpunkt.

### Ankommen, Hafen, Plätze und Dalt Vila

| Kennung | Name | echter Ort bzw. Gasse | Viertel | Paket | Art | Plätze | Feld | Rechteck x / y | Höhe |
|---|---|---|---|---|---|---|---|---|---|
| `stadt.bushalt` | Bushaltestelle am Hafen | Haltestelle „Port“ an der Avinguda de Santa Eulària | west | `ausflug` | haltestelle | halt, schlange, sitz 2, treff | 374 / 318 | 367–380 / 310–327 | 1 m |
| `stadt.taxistand` | Taxistand | Avinguda de Bartomeu de Rosselló (Lage nach Kenntnis der Stadt, in OSM nicht eingetragen) | west | `ausflug` | haltestelle | halt, schlange, treff | 398 / 270 | 389–406 / 265–275 | 2 m |
| `stadt.anleger` | Anleger der Hafenboote | Kai vor der Plaça d’Antoni Riquer | hafen | `ausflug` | anleger | halt, liegeplatz, schlange, sitz, treff | 258 / 296 | 251–264 / 291–300 | 2 m |
| `stadt.kai-west` | Kai West | Passeig Marítim vor La Marina (Marina am Westkai) | hafen | `hafen` | kai | liegeplatz 4, aussicht, sitz 3, treff, moewe | 288 / 292 | 245–330 / 284–301 | 2 m |
| `stadt.kai-ost` | Kai Ost | Avinguda de les Andanes vor Sa Penya (Liegeplätze der großen Yachten) | hafen | `hafen` | kai | liegeplatz 3, aussicht, sitz 3, treff, moewe | 154 / 280 | 95–213 / 264–294 | 2 m |
| `stadt.yachtsteg-1` | Yachtsteg 1 | westlicher Steg der Marina am Westkai (OSM 803900929) | hafen | `hafen` | steg | liegeplatz 8, treff, moewe | 321 / 298 | 316–328 / 282–331 | 0 m |
| `stadt.yachtsteg-2` | Yachtsteg 2 | östlicher Steg der Marina am Westkai (OSM 803900930); die Party-Yacht am Kopf ist erfunden | hafen | `hafen` | steg | tuer, liegeplatz 7, treff, schlange | 298 / 302 | 292–306 / 285–337 | 0 m |
| `stadt.yachtsteg-3` | Yachtsteg 3 | Schwimmsteg innen an der Mole (OSM 107994795) | hafen | `hafen` | steg | liegeplatz 3, treff | 78 / 305 | 50–82 / 298–350 | 2 m |
| `stadt.faehrterminal` | Fährterminal | Gebäude auf der Pier Es Martell (OSM 1549870924), dort stand die alte Estació Marítima | hafen | `hafen` | faehre | tuer, personal, theke 2, schlange, treff, halt 2, sitz 3, moewe | 228 / 320 | 209–240 / 309–359 | 3 m |
| `stadt.obelisk` | Obelisk der Korsaren | Monumento a los Corsarios | hafen | `hafen` | denkmal | denkmal, sitz 4, treff | 236 / 291 | 231–240 / 290–299 | 2 m |
| `stadt.fischerkai` | Fischerkai | Fuß der Mole bei Sa Riba, dem alten Fischerviertel; der heutige Fischereihafen liegt außerhalb der Karte im Nordwesten | hafen | `hafen` | kai | liegeplatz 3, verkauf 2, sitz, treff, moewe | 70 / 284 | 58–83 / 265–301 | 1 m |
| `stadt.mole` | Mole | Wellenbrecher mit Leuchtfeuer (OSM 803664357, Knoten 3644398380) | hafen | `hafen` | mole | leuchtfeuer, aussicht, sitz 3, treff, moewe | 40 / 342 | 9–58 / 296–383 | 1 m |
| `stadt.hippiemarkt` | Hippiemarkt | Plaça d’Antoni Riquer und Plaça de sa Tertúlia (abendlicher Markt von La Marina) | marina | `laeden` | markt | stand 13, treff | 232 / 279 | 220–256 / 271–286 | 2 m |
| `stadt.placa-riba` | Plaça de sa Riba | Plaça de sa Riba | marina | `laeden` | stadtplatz | stand 4, sitz 2, aussicht, treff, moewe | 102 / 258 | 81–122 / 247–263 | 2 m |
| `stadt.mercat-vell` | Mercat Vell | Säulenhalle mitten auf der Plaça de la Constitució (OSM-Gebäude 374849949) | tor | `laeden` | markthalle | stand 8, treff | 242 / 224 | 237–247 / 207–223 | 2 m |
| `stadt.placa-constitucio` | Plaça de la Constitució | Plaça de la Constitució | tor | `laeden` | stadtplatz | sitz 4, treff | 242 / 204 | 231–253 / 202–227 | 2 m |
| `stadt.peixateria` | Sa Peixateria | achteckige alte Fischhalle (in OSM als „Mercat Vell“ beschriftet) | tor | `laeden` | markthalle | stand 2, treff | 220 / 186 | 212–227 / 182–199 | 4 m |
| `stadt.sa-penya` | Sa Penya | Plaça de sa Drassaneta, Mitte des Viertels Sa Penya | penya | `stadtleute` | stadtplatz | sitz 2, katze 2, treff | 193 / 234 | 186–199 / 229–238 | 11 m |
| `stadt.vara-de-rey` | Passeig de Vara de Rey | Passeig de Vara de Rey mit dem Denkmal | west | `stadtleute` | promenade | denkmal, sitz 15, treff | 370 / 206 | 335–419 / 167–234 | 2 m |
| `stadt.placa-parc` | Plaça del Parc | Plaça des Parc; der Brunnen in der Mitte ist angenommen | west | `stadtleute` | stadtplatz | brunnen, sitz 3, treff | 360 / 185 | 345–373 / 167–197 | 2 m |
| `stadt.portal-taules` | Portal de ses Taules | Haupttor mit Zugbrücke (OSM: gemeinsamer Knoten von Weg und Mauer) | tor | `altstadt` | tor | tor, statue 2, treff | 241 / 179 | 237–245 / 169–180 | 6 m |
| `stadt.pati-armes` | Pati d’Armes | Waffenhof hinter dem Tor | tor | `altstadt` | waffenhof | sitz 2, treff | 246 / 168 | 238–254 / 164–170 | 12 m |
| `stadt.placa-vila` | Plaça de Vila | Plaça de Vila | tor | `altstadt` | stadtplatz | brunnen, sitz 2, treff | 272 / 168 | 255–297 / 161–173 | 12 m |
| `stadt.sa-carrossa` | Sa Carrossa | Carrer de sa Carrossa mit dem Standbild von Isidor Macabich | tor | `altstadt` | gasse | denkmal, sitz 2, treff | 205 / 166 | 162–219 / 158–170 | 20 m |
| `stadt.placa-sol` | Plaça del Sol | Plaça del Sol | tor | `altstadt` | stadtplatz | sitz 2, aussicht, treff | 351 / 142 | 342–362 / 133–148 | 22 m |
| `stadt.sant-domingo` | Sant Domingo | Església de Sant Domingo (OSM 322866354) | tor | `altstadt` | kirche | tuer, treff | 166 / 156 | 151–176 / 135–163 | 30 m |
| `stadt.rathausplatz` | Rathausplatz | Plaça d’Espanya vor dem Ajuntament, mit dem Mirador del poeta Marià Villangómez | tor | `altstadt` | stadtplatz | aussicht, denkmal, sitz 3, treff | 170 / 120 | 150–186 / 107–134 | 34 m |
| `stadt.carrer-major` | Carrer Major | Carrer Major mit den Herrenhäusern | oben | `altstadt` | gasse | treff | 279 / 94 | 242–308 / 76–103 | 67 m |
| `stadt.kathedralplatz` | Kathedralplatz | Plaça de la Catedral mit dem Mirador del Rei Jaume I; Tür an der Catedral d’Eivissa | oben | `altstadt` | stadtplatz | tuer, aussicht, sitz 2, treff | 235 / 100 | 219–242 / 90–109 | 72 m |
| `stadt.burg` | Burg | Castell und Almudaina (OSM 607136377); Treffpunkt an der Plaça de l’Almudaina | oben | `altstadt` | burg | treff, aussicht, katze | 222 / 67 | 220–284 / 45–92 | 76 m |
| `stadt.portal-nou` | Portal Nou | Tor neben dem Baluard de Sant Pere (OSM: gemeinsamer Knoten, Tunnel 242644955) | mauer | `altstadt` | tor | tor, treff | 372 / 118 | 363–375 / 114–130 | 16 m |
| `stadt.mauergang` | Mauergang | Ronda de Giovanni Batista Calvi auf der Westmauer zwischen Sant Pere und Sant Jaume | mauer | `altstadt` | wehrgang | aussicht 3, treff | 348 / 90 | 331–366 / 63–121 | 40 m |
| `stadt.es-soto` | Es Soto | Südosthang unter der Mauer mit Trampelpfaden; von hier führt der Túnel de la Catedral hinein | mauer | `altstadt` | hang | treff | 162 / 42 | 114–209 / 1–84 | 37 m |
| `stadt.bastion-santa-llucia` | Baluard de Santa Llúcia | Baluard de Santa Llúcia (OSM: place=locality, Umriss aus dem Mauerring) | tor | `altstadt` | bollwerk | aussicht 2, kanone 4, treff | 162 / 194 | 138–185 / 172–216 | 29 m |
| `stadt.bastion-sant-joan` | Baluard de Sant Joan | Baluard de Sant Joan (OSM: place=locality, Umriss aus dem Mauerring) | mauer | `altstadt` | bollwerk | aussicht 2, treff | 276 / 190 | 245–308 / 177–202 | 16 m |
| `stadt.bastion-sant-pere` | Baluard de Sant Pere | Baluard de Sant Pere (OSM: place=locality, Umriss aus dem Mauerring) | mauer | `altstadt` | bollwerk | aussicht 2, treff | 380 / 132 | 364–393 / 117–148 | 13 m |
| `stadt.bastion-sant-jaume` | Baluard de Sant Jaume | Baluard de Sant Jaume (OSM: place=locality, Umriss aus dem Mauerring); der Eingang in die Kasematte ist angenommen | mauer | `altstadt` | bollwerk | tuer, aussicht, kanone 5, treff | 336 / 58 | 325–346 / 49–68 | 58 m |
| `stadt.bastion-sant-jordi` | Baluard de Sant Jordi | Baluard de Sant Jordi (OSM: place=locality, Umriss aus dem Mauerring) | mauer | `altstadt` | bollwerk | aussicht, treff | 272 / 34 | 260–283 / 26–43 | 80 m |
| `stadt.bastion-sant-bernat` | Baluard de Sant Bernat | Baluard de Sant Bernat (OSM: place=locality, Umriss aus dem Mauerring) | oben | `altstadt` | bollwerk | aussicht, treff | 222 / 52 | 212–232 / 43–62 | 80 m |
| `stadt.bastion-santa-tecla` | Baluard de Santa Tecla | Baluard de Santa Tecla (OSM: place=locality, Umriss aus dem Mauerring) | oben | `altstadt` | bollwerk | aussicht, fahne, treff | 196 / 102 | 182–210 / 89–114 | 64 m |
| `stadt.es-revelli` | Es Revellí | Es Revellí (OSM: place=locality, Umriss aus dem Mauerring) | tor | `altstadt` | bollwerk | aussicht, treff, sitz 2 | 170 / 102 | 155–184 / 91–113 | 48 m |

### Läden (`laeden`)

| Kennung | Name | echter Ort bzw. Gasse | Viertel | Paket | Art | Plätze | Feld | Rechteck x / y | Höhe |
|---|---|---|---|---|---|---|---|---|---|
| `stadt.laden-01` | Laden 1 | Carrer de Josep Verdera | marina | `laeden` | laden · souvenir | tuer, personal, theke, verkauf 2, schlange, treff | 232 / 230 | 230–235 / 227–231 | 2 m |
| `stadt.laden-02` | Laden 2 | Carrer de Josep Verdera | marina | `laeden` | laden · mode | tuer, personal, theke, verkauf 2, schlange, treff | 250 / 242 | 246–251 / 239–243 | 2 m |
| `stadt.laden-03` | Laden 3 | Carrer de Mar | marina | `laeden` | laden · keramik | tuer, personal, theke, verkauf 2, schlange, treff | 266 / 230 | 263–267 / 227–232 | 2 m |
| `stadt.laden-04` | Laden 4 | Carrer de Mar | marina | `laeden` | laden · schmuck | tuer, personal, theke, verkauf 2, schlange, treff | 258 / 248 | 257–261 / 245–250 | 2 m |
| `stadt.laden-05` | Laden 5 | Carrer de sa Creu | marina | `laeden` | laden · leder | tuer, personal, theke, verkauf 2, schlange, treff | 276 / 258 | 271–276 / 255–259 | 2 m |
| `stadt.laden-06` | Laden 6 | Carrer de sa Creu | marina | `laeden` | laden · hut | tuer, personal, theke, verkauf 2, schlange, treff | 296 / 262 | 295–300 / 260–264 | 2 m |
| `stadt.laden-07` | Laden 7 | Carrer de Castelar | marina | `laeden` | laden · mode | tuer, personal, theke, verkauf 2, schlange, treff | 280 / 236 | 277–281 / 235–240 | 2 m |
| `stadt.laden-08` | Laden 8 | Carrer d'Antoni Palau | marina | `laeden` | laden · souvenir | tuer, personal, theke, verkauf 2, schlange, treff | 274 / 216 | 271–276 / 214–218 | 2 m |
| `stadt.laden-09` | Laden 9 | Carrer de Guillem de Montgrí | marina | `laeden` | laden · galerie | tuer, personal, theke, verkauf 2, schlange, treff | 302 / 238 | 300–304 / 236–241 | 2 m |
| `stadt.laden-10` | Laden 10 | Carrer del Bisbe Cardona | marina | `laeden` | laden · likör | tuer, personal, theke, verkauf 2, schlange, treff | 310 / 242 | 307–311 / 239–244 | 2 m |
| `stadt.laden-11` | Laden 11 | Carrer de sa Xeringa | marina | `laeden` | laden · souvenir | tuer, personal, theke, verkauf 2, schlange, treff | 258 / 226 | 256–260 / 222–227 | 2 m |
| `stadt.laden-12` | Laden 12 |  | tor | `laeden` | laden · markt | tuer, personal, theke, verkauf 2, schlange, treff | 238 / 216 | 237–241 / 212–217 | 2 m |
| `stadt.laden-13` | Laden 13 | Carrer de Bisbe Torres Mayans | tor | `laeden` | laden · keramik | tuer, personal, theke, verkauf 2, schlange, treff | 236 / 194 | 232–236 / 192–197 | 3 m |
| `stadt.laden-14` | Laden 14 | Carrer d'Enmig | penya | `laeden` | laden · mode | tuer, personal, theke, verkauf 2, schlange, treff | 148 / 252 | 144–149 / 249–253 | 3 m |
| `stadt.laden-15` | Laden 15 | Carrer d'Enmig | penya | `laeden` | laden · schmuck | tuer, personal, theke, verkauf 2, schlange, treff | 180 / 252 | 176–181 / 249–253 | 2 m |
| `stadt.laden-16` | Laden 16 | Carrer de la Mare de Déu | penya | `laeden` | laden · leder | tuer, personal, theke, verkauf 2, schlange, treff | 162 / 244 | 159–164 / 241–245 | 7 m |
| `stadt.laden-17` | Laden 17 | Plaça de Vila | tor | `laeden` | laden · galerie | tuer, personal, theke, verkauf 2, schlange, treff | 268 / 166 | 264–269 / 162–166 | 14 m |
| `stadt.laden-18` | Laden 18 | Carrer de Ciprià Garijo | hafen | `laeden` | laden · hut | tuer, personal, theke, verkauf 2, schlange, treff | 146 / 260 | 142–147 / 256–260 | 2 m |
| `stadt.laden-19` | Laden 19 | fliegender Händler mit Decke auf der Hafenpromenade (erfunden, Ort typisch) | hafen | `laeden` | laden · decke | verkauf 3, personal, treff, schlange | 172 / 281 | 168–175 / 277–282 | 2 m |
| `stadt.laden-20` | Laden 20 | fliegender Händler mit Decke an der Vara de Rey (erfunden, Ort typisch) | west | `laeden` | laden · decke | verkauf 3, personal, treff, schlange | 368 / 212 | 362–369 / 208–214 | 2 m |

### Lokale (`lokale`)

| Kennung | Name | echter Ort bzw. Gasse | Viertel | Paket | Art | Plätze | Feld | Rechteck x / y | Höhe |
|---|---|---|---|---|---|---|---|---|---|
| `stadt.lokal-01` | Lokal 1 | Carrer de Lluís Tur i Palau (Platz) | hafen | `lokale` | lokal · fisch | tuer, personal, theke 2, schlange, treff, sitz 10 | 288 / 274 | 283–291 / 271–277 | 2 m |
| `stadt.lokal-02` | Lokal 2 | Carrer de Lluís Tur i Palau (Platz) | hafen | `lokale` | lokal · paella | tuer, personal, theke 2, schlange, treff, sitz 6 | 314 / 270 | 311–319 / 266–272 | 2 m |
| `stadt.lokal-03` | Lokal 3 | Carrer de Ciprià Garijo (Platz) | hafen | `lokale` | lokal · tapas | tuer, personal, theke 2, schlange, treff, sitz 10 | 134 / 258 | 128–136 / 255–261 | 1 m |
| `stadt.lokal-04` | Lokal 4 | Carrer de Ciprià Garijo (Platz) | hafen | `lokale` | lokal · pizza | tuer, personal, theke 2, schlange, treff, sitz 10 | 180 / 266 | 174–182 / 262–268 | 1 m |
| `stadt.lokal-05` | Lokal 5 | Plaça de sa Tertúlia | marina | `lokale` | lokal · eis | tuer, personal, theke 2, schlange, treff | 248 / 270 | 246–250 / 267–271 | 2 m |
| `stadt.lokal-06` | Lokal 6 |  (Platz) | tor | `lokale` | lokal · bäckerei | tuer, personal, theke 2, schlange, treff, sitz 4 | 234 / 206 | 231–236 / 204–210 | 2 m |
| `stadt.lokal-07` | Lokal 7 | Plaça de Vila (Platz) | tor | `lokale` | lokal · fein | tuer, personal, theke 2, schlange, treff, sitz 6 | 278 / 170 | 274–282 / 168–173 | 11 m |
| `stadt.lokal-08` | Lokal 8 | Plaça de Vila (Platz) | tor | `lokale` | lokal · tapas | tuer, personal, theke 2, schlange, treff, sitz 4 | 290 / 168 | 286–292 / 164–169 | 11 m |
| `stadt.lokal-09` | Lokal 9 | Carrer de sa Carrossa (Platz) | tor | `lokale` | lokal · bodega | tuer, personal, theke 2, schlange, treff, sitz 4 | 212 / 168 | 210–216 / 166–171 | 19 m |
| `stadt.lokal-10` | Lokal 10 | Carrer des Paraires | marina | `lokale` | lokal · saft | tuer, personal, theke 2, schlange, treff | 274 / 232 | 272–276 / 229–233 | 2 m |
| `stadt.lokal-11` | Lokal 11 | Avinguda de Bartomeu Ramon i Tur | west | `lokale` | lokal · imbiss | tuer, personal, theke 2, schlange, treff | 342 / 256 | 339–343 / 254–258 | 2 m |
| `stadt.lokal-12` | Lokal 12 |  (Platz) | west | `lokale` | lokal · paella | tuer, personal, theke 2, schlange, treff, sitz 6 | 346 / 190 | 343–349 / 188–194 | 2 m |
| `stadt.lokal-13` | Lokal 13 |  (Platz) | west | `lokale` | lokal · eis | tuer, personal, theke 2, schlange, treff, sitz 4 | 396 / 200 | 392–398 / 197–202 | 2 m |
| `stadt.lokal-14` | Lokal 14 |  (Platz) | penya | `lokale` | lokal · fisch | tuer, personal, theke 2, schlange, treff, sitz 7 | 104 / 244 | 98–106 / 240–246 | 7 m |
| `stadt.lokal-15` | Lokal 15 | Carrer Major | oben | `lokale` | lokal · fein | tuer, personal, theke 2, schlange, treff | 288 / 90 | 285–289 / 86–90 | 65 m |

### Bars (`nachtleben`)

| Kennung | Name | echter Ort bzw. Gasse | Viertel | Paket | Art | Plätze | Feld | Rechteck x / y | Höhe |
|---|---|---|---|---|---|---|---|---|---|
| `stadt.bar-01` | Bar 1 | Carrer de Ciprià Garijo (Platz) | hafen | `nachtleben` | stadtbar · cocktail | tuer, personal, theke, schlange, treff, sitz 4 | 164 / 262 | 159–165 / 259–264 | 2 m |
| `stadt.bar-02` | Bar 2 |  (Platz) | hafen | `nachtleben` | stadtbar · pub | tuer, personal, theke 2, schlange, treff, sitz 4 | 326 / 270 | 321–327 / 266–271 | 2 m |
| `stadt.bar-03` | Bar 3 | Carrer de la Mare de Déu | penya | `nachtleben` | stadtbar · live | tuer, personal, theke 2, schlange, treff | 126 / 244 | 124–128 / 242–246 | 7 m |
| `stadt.bar-04` | Bar 4 | Carrer de la Mare de Déu | penya | `nachtleben` | stadtbar · tanz | tuer, personal, theke 2, schlange, treff | 188 / 246 | 186–190 / 242–246 | 6 m |
| `stadt.bar-05` | Bar 5 | Carrer Alt | penya | `nachtleben` | stadtbar · cocktail | tuer, personal, theke 2, schlange, treff | 158 / 226 | 156–160 / 225–229 | 20 m |
| `stadt.bar-06` | Bar 6 | Carrer de la Conquista | oben | `nachtleben` | stadtbar · dach | tuer, personal, theke 2, schlange, treff | 318 / 108 | 315–319 / 106–110 | 45 m |
| `stadt.bar-07` | Bar 7 |  (Platz) | tor | `nachtleben` | stadtbar · cocktail | tuer, personal, theke 2, schlange, treff, sitz 4 | 354 / 138 | 349–355 / 135–140 | 23 m |
| `stadt.bar-08` | Bar 8 |  (Platz) | west | `nachtleben` | stadtbar · pub | tuer, personal, theke 2, schlange, treff, sitz 4 | 372 / 180 | 369–374 / 177–183 | 2 m |
| `stadt.bar-09` | Bar 9 | Carrer de Castelar | marina | `nachtleben` | stadtbar · live | tuer, personal, theke 2, schlange, treff | 276 / 262 | 275–279 / 260–264 | 2 m |
| `stadt.bar-10` | Bar 10 | Carrer de sa Carrossa | tor | `nachtleben` | stadtbar · wein | tuer, personal, theke 2, schlange, treff | 178 / 166 | 175–179 / 162–166 | 23 m |
| `stadt.bar-11` | Bar 11 | Carrer de Miranda | penya | `nachtleben` | stadtbar · fels | tuer, personal, theke 2, schlange, treff | 86 / 242 | 84–88 / 240–244 | 5 m |

Verteilung der Parzellen: laden in `hafen`: 2 · laden in `marina`: 11 · laden in `penya`: 3 · laden in `tor`: 3 · laden in `west`: 1 · lokal in `hafen`: 4 · lokal in `marina`: 2 · lokal in `oben`: 1 · lokal in `penya`: 1 · lokal in `tor`: 4 · lokal in `west`: 3 · stadtbar in `hafen`: 2 · stadtbar in `marina`: 1 · stadtbar in `oben`: 1 · stadtbar in `penya`: 4 · stadtbar in `tor`: 2 · stadtbar in `west`: 1.

## Die sechs Türen

Legende mit `enter`; das Türfeld selbst ist nicht begehbar (Hauswand, Mauer, bei der Yacht das Wasserfeld am Stegkopf), das Feld davor steht als `tuer [x, y, ziel]` am Ort. `karte.doors` nennt je Ziel das Türfeld.

| Ziel | Zeichen | Türfeld | Ort | Schild | Viertel |
|---|---|---|---|---|---|
| `stadt-kathedrale` | `a` | 221 / 98 | `stadt.kathedralplatz` | Eingang Kathedrale | oben |
| `stadt-museum` | `b` | 335 / 50 | `stadt.bastion-sant-jaume` | Eingang Museum im Bollwerk | mauer |
| `stadt-yacht` | `c` | 303 / 336 | `stadt.yachtsteg-2` | Gangway der Yacht | hafen |
| `stadt-club` | `d` | 187 / 243 | `stadt.bar-04` | Eingang Club | penya |
| `stadt-laden` | `e` | 259 / 226 | `stadt.laden-11` | Eingang Souvenirladen | marina |
| `stadt-lokal` | `f` | 278 / 172 | `stadt.lokal-07` | Eingang Restaurant | tor |

## Befehle und Schnittstellen (`tools/stadt/`)

```
python tools/stadt/game.py                              # Feldraster, Türen, Orte -> js/quest/karten/stadt.gen.js und js/ibiza/orte/stadt.gen.js (rund 30 s)
python tools/stadt/pruef.py                             # Selbstprüfung (Pflichtorte, Plätze, Türen, Wege, Mauer dicht, Tore, Passpunkte); Fehler = Abbruch
python tools/stadt/bake.py view X Y W H [zoom] [datei]  # Rohkarte, Ausschnitt in FELDERN, mit Orten, Plätzen, Feldgitter (Linien alle 10 Felder)
python tools/stadt/bake.py all [ordner]                 # ganze Rohkarte als Bildstücke (ohne Ordner: art/ibiza/in-stadt/ und neue Spieldaten; Rohbilder nicht committen)
python tools/stadt/viertel.py datei.png                 # Karte der Viertel
python tools/stadt/doku.py                              # diese Datei neu schreiben
python tools/stadt/osm_holen.py [rohdatei.json]         # OSM-Ausschnitt neu holen und eindampfen
python tools/stadt/vorlage/hoehe.py [ordner]            # Höhenmodell holen -> tools/stadt/data/hoehe.png (nach jeder Änderung des Ausschnitts)
python tools/stadt/vorlage/pnoa.py ordner               # Orthofoto als Vorlage in die Zwischenablage (luft.png: 4 Pixel je Meter im Rahmen)
```

Die Rohkarte zeigt flache Farben je Klasse, feste Felder mit Punkt, nicht begehbare mit Kreuz, Orte als Rahmen, Plätze als farbige Punkte (rot Tür, orange Personal und Theke, blau Sitz,
violett Verkauf, grau Schlange, schwarz Treff, türkis Aussicht, dunkelblau Liegeplatz, braun Stand, gelb Halt), Türfelder rot umrandet.

Für Zeichner (`render.py`, Viertel-Dateien), alles in `scene.py` (`import scene as S`), Koordinaten in Metern des Rahmens, Bildpixel = `F.m2px`:
- `S.ground()` Klasse je Rasterzelle (4 je Meter); `S.sample(feld, X, Y)` tastet ein Raster an Weltpixeln ab (wie `tools/ibiza/scene.py`). `S.FUELLE[klasse]` = Name für `k_boden.fuelle`.
- `S.haeuser()` → `[{ id, osm, m (Polygon, gestutzt), flaeche, mitte, viertel, hoehe, stufe, art, name, gestutzt }]`; `S.haus_nr()` Hausnummer je Rasterzelle (Index + 1 in `S.haeuser_roh()`).
  Besondere Bauten über `name`/`osm`: Catedral d’Eivissa 173542977, Mercat Vell 374849949, Sa Peixateria 322870524, Sant Domingo 322866354, Fährterminal 1549870924, Museu d’Art Contemporani 309426287,
  Es Polvorí 309664564 (auf Santa Llúcia), Teatro Pereyra 323506060, Església de Sant Elm 173542980.
- `S.mauern()` → `[{ id, art, m (Linienzug), hoch (je Punkt), tief, aussen (+1 links / −1 rechts der Laufrichtung), name }]`; `S.mauer_maske()`; `V.BOLLWERK` Umrisse der acht Bollwerke; `V.ring()` der Mauerring.
- `S.wege()` → `[{ id, m, kl, breit, name, hw }]` (alle Gassen, Treppen, Straßen, Stege mit Klasse und Breite); `plan.TORE` die Tore mit Linienzug von außen nach innen.
- `S.hoehe_feld()`, `S.stufe_feld()`, `S.hoehe(x, y)`; `S.wasser()` Wassermaske.
- `plan.ORTE` (nach dem Lauf von `game.karte()` mit `_viertel`, `_rect`, `_spots` in Feldern), `plan.TUEREN`, `game.karte()` → `{ rows, legend, labels, doors, start, orte, raster }`,
  `game.raster()` → `{ kl, rows, start, seen, fett }`. Liegeplätze, Stände, Terrassen, Kanonen, Aussichten stehen als Stellen an den Orten (Tabelle oben).
- Die teuren Raster (`ground`, `haus_nr`) liegen nach dem ersten Lauf im Temp-Ordner (`stadt-<Prüfsumme>-*.npy`); ändert sich `frame.py`, `viertel.py`, `plan.py`, `scene.py`, die OSM-Datei oder
  `data/hoehe.png`, wird neu gerechnet (rund 25 s).
- **Fassaden gehören in den Grundriss** (wie auf der Hotelkarte): Begehbare Felder dürfen nicht übermalt werden. Die Stadtmauer hat dafür ihr Band (bis 7 m tief).

## Vereinfacht, verschoben, erfunden, unsicher

- **Gassenbreite.** Echte Gassen sind 2 bis 4 m breit, hier mindestens 5,2 m (2 Felder plus Rand); die Häuser sind dafür gestutzt, im Mittel um wenige Dezimeter je Seite, in Sa Penya mehr.
- **Mercat Vell und Sa Peixateria.** OSM beschriftet die achteckige Mauer als „Mercat Vell“. Im Plan ist der Mercat Vell die rechteckige Halle mitten auf der Plaça de la Constitució (die Säulenhalle
  am Fuß der Rampe), das Achteck daneben die alte Fischhalle Sa Peixateria. Das beruht auf allgemeiner Kenntnis der Stadt und dem Orthofoto, nicht auf einer zweiten Quelle.
- **Fährterminal.** Das Gebäude auf der Pier Es Martell (in OSM `commercial`, Fährknoten „Eivissa“ an der Pierspitze). Die Fähren nach Formentera fahren heute vom Terminal weiter nordwestlich ab,
  das außerhalb der Karte liegt.
- **Fischerkai.** An den Fuß der Mole bei Sa Riba gelegt (altes Fischerviertel); der heutige Fischereihafen liegt außerhalb der Karte. Lage der Fischerboote erfunden.
- **Taxistand.** An der Avinguda de Bartomeu de Rosselló nach Kenntnis der Stadt gesetzt; OSM führt einen Taxistand am Kai vor der Pier (Feld 239 / 302) und zwei am Formentera-Terminal.
- **Bushaltestelle.** Die Haltestelle „Port“ an der Avinguda de Santa Eulària (OSM), im Spiel dem Viertel `west` zugeschlagen (der Streifen am Westkai).
- **Anleger.** Am Westkai neben dem Obelisken; die genaue Anlegestelle der Hafenboote ist nicht belegt.
- **Yachtstege.** Steg 1 und 2 sind die beiden Stege der Marina am Westkai (OSM), Steg 3 der Schwimmsteg innen an der Mole. Stege 4,4 m breit statt rund 3 m. Liegeplätze, Bootslängen und die
  Party-Yacht am Kopf von Steg 2 (Tür `stadt-yacht` als Wasserfeld) sind erfunden. Am Ostkai liegen in echt die großen Yachten längs; drei Liegeplätze gesetzt.
- **Museum.** Tür `stadt-museum` in der Wand des Baluard de Sant Jaume (Vorgabe: Bollwerk im Westen); der Eingang in eine Kasematte dort ist angenommen. Das echte Museu d’Art Contemporani steht auf Sant Joan.
- **Tunnel.** Túnel es Soto Fosc und Túnel de la Catedral sind in echt unterirdisch; hier ein offener Gang bzw. eine Treppe. Ob sie für Besucher offen sind, ist nicht geprüft.
- **Hippiemarkt.** Auf die Plaça d’Antoni Riquer und Plaça de sa Tertúlia gelegt (abendlicher Markt von La Marina); die Standplätze sind erfunden. Vier weitere Stände auf der Plaça de sa Riba.
- **Parzellen.** Jede liegt an einer echten Gasse oder einem echten Platz mit Läden bzw. Lokalen (Spalte „echter Ort“); welches Haus genau, ist gewählt, nicht belegt. Art je Parzelle nach dem,
  was dort üblich ist (Lokale mit Terrasse am Hafen und an den Plätzen, Bars in Sa Penya, Galerie und feines Lokal an der Plaça de Vila). Die beiden Händler mit Decke und die Bar am Fels sind erfunden.
- **Brunnen** auf der Plaça del Parc: angenommen. Der Brunnen auf der Plaça de Vila ist die Wasserstelle aus OSM. **Katzen und Möwen:** ausgedacht.
- **Schmaler „breakwater“-Streifen vor dem Ostkai** (OSM 803900931) weggelassen: Im Orthofoto liegt dort eine Yacht, kein Bauwerk.
- **Höhen** aus einem Geländemodell mit 5 m Raster: Mauerhöhen und Stufen an Mauern sind Schätzungen. Stufen dienen dem Zeichnen und dem Text, nicht der Kollision.
- **Viertelgrenzen** sind von Hand gezogen (keine amtlichen Grenzen): Sa Penya beginnt hier am Carrer des Passadís; die vorderste Häuserzeile zählt zum Hafen; die Plaça de sa Riba zählt nach Vorgabe zu `marina`.
- **Kathedrale, Burg, Sant Domingo** sind feste Gebäude aus OSM; nur die Kathedrale hat eine Tür. Die Burg hat keinen Eingang (Baustelle); ihr Ort ist die ganze Anlage (Umriss `historic=castle`), Treffpunkt an der Plaça de l’Almudaina zwischen Kathedrale und Burg, Aussicht an der Ronda de l’Almudaina.

## Offen und ungeprüft

- Nicht im Spiel betreten: Das Anbinden an den Rahmen (Verzeichnis-Dateien, Testwelt, Firefox) macht `plan-pruef`; hier sind nur die beiden `.gen.js` in Node geladen und der Plan mit `pruef.py` geprüft.
- Kein Test unter `test/ibiza-welt/` (den schreibt `plan-pruef` als `stadt-karte.test.mjs`); die Prüfung dieses Schritts ist `tools/stadt/pruef.py`.
- Masken aus dem Luftbild (Grün, Dachton) sind nicht abgeleitet; Bäume und Dachfarben müssen die Zeichner aus OSM (`natural=tree`, 71 Knoten) und eigenen Regeln nehmen.
- Fronten der Parzellen sind an die Fassade gerückt und auf dem Rohbild stichprobenhaft angesehen (Hafen West, La Marina, Sa Penya, Tor, Westen), nicht jede einzeln.
- Der rechte Rand (Neustadt) und der Westkai sind nur aus OSM übernommen, nicht nachgesehen.
- `stadt.bastion-sant-pere`: Der Treffpunkt ist nur einzeln erreichbar (Mauern auf dem Bollwerk lassen 1 Feld).
