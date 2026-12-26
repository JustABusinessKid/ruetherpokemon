# k-hafen: Zeichen-Bausteine „Boote und Hafen“ (Stadtkarte)

Übergabe vom 26.12.2026. Reine Zeichenfunktionen für die Karte von Ibiza-Stadt, ohne Wissen über die Lage. Kein Spielcode, keine Tests im Spiel.

## Dateien
- `tools/stadt/k_hafen.py`: Schnittstelle (Kommentarblock oben), `boot`, `steg`, `ding`, `leine`, `KATALOG`, `RICHT`, dazu `demo`, `szene`, `liste`, `pruefe`.
- `tools/stadt/k_hafen_kern.py`: Zeichenbrett `Mal` (dreht beim Zeichnen, keine Bilddrehung), `Schicht` (Lichtkante, Planken, Muster, Umriss), Schattenwurf, `Stempel` (setzt base, top und Schatten in die Karte, schneidet am Rand ab), Rumpfformen.
- `tools/stadt/k_hafen_teile.py`: Kleinteile an Deck (Liege, Polster, Sofa, Tisch, Whirlpool, Becken, Landeplatz, Schlauchboot, Jetski, Winde, Luke, Fender, Reifen, Flagge, Netzhaufen, Fischkiste).
- `tools/stadt/k_hafen_yacht.py`: Superyachten (fünf Arten), Segelyachten (drei), Motorboote (zwei), Katamaran, Schlauchboot; Takelage `rigg`.
- `tools/stadt/k_hafen_schiff.py`: llaüt, Schnellfähre, alte Fähre, Ausflugsboot, Polizeiboot, Lotsenboot, Bug eines Kreuzfahrtschiffs.
- `tools/stadt/k_hafen_zeug.py`: Stege (Schwimmsteg mit Fingern, Holzsteg, Mole) und 36 Dinge (Liegeplatz-Zubehör, Hafenmöbel).
- `tools/stadt/pal_hafen.py`: Stadtfarben für Boote und Hafen (Teak, Rümpfe, Glas, Stahl, Tau, Netz, Signalfarben, Kaistein, Probe-Wasser).

Eingebunden aus `tools/ibiza/`: `pal.py` (Grundpalette, Schattenton), `noise.py` (Rauschen, Zufall je Objekt), `sprites.outline`. `structs.py` ist nicht eingebunden: es zieht beim Import die ganze Hotelkarte nach (props, scene, OSM), und sein Boot ist zu schlicht.

## Ablauf
`boot(base, top, x, y, laenge_px, lage, art, seed, dreh=0, anker='mitte'|'heck'|'bug', **opt)`, `steg(base, top, x, y, laenge_px, lage, art, seed, **opt)`, `ding(base, top, x, y, art, seed, lage, **opt)`, `leine(base, top, x0, y0, x1, y1)`. Alle Angaben, Arten, Optionen, Grundflächen und Ebenen stehen im Block „Schnittstelle“ in `k_hafen.py`. Fertige Stempel liegen im Zwischenspeicher (gleiche Angaben, kein zweites Zeichnen): Wer die Karte in Fenstern backt, zahlt jedes Boot nur einmal je Prozess.

- 32 Pixel je Feld, 16 Pixel je Meter. Licht von links oben; der Schatten wird in `base` abgedunkelt wie in `tools/ibiza/render.shade`, auf durchsichtigem Grund als halbdurchsichtiger Schattenton (Alpha 87).
- `top`: Masten mit Stagen und Baum, Geräteträger, Sonnendächer, Sonnensegel, Flaggen, Dach der Tankstelle, Kransäule und Ausleger, Gerüst des Bootslifts, Turm des Leuchtfeuers. Alles andere `base`.
- Masten, Türme, Säulen stehen in Schrägsicht nach oben (5,5 Pixel je Meter Höhe, wie die Fassaden). Masten sind leicht nach rechts geneigt (`KIPP`), sonst deckt der Mast bei Bug oben oder unten den Baum zu.

## Kennungen für andere
`KATALOG` (59 Namen): super-klassik, super-heli, super-pool, super-sport, super-explorer, segel, segel-ketsch, segel-holz, motor, motor-offen, katamaran, schlauch, llaut, faehre-schnell, faehre-alt, ausflug, polizei, lotse, kreuzfahrt-bug, steg-schwimm, steg-holz, steg-beton, poller, poller-doppel, poller-stein, ring, leiter, rettungsring, stromsaeule, wasserschlauch, schuhkorb, teppich, kordel, gangway, planke, fender, fender-kugel, festmacher, tankstelle, kran, portalkran, slip, leuchtfeuer-gruen, leuchtfeuer-rot, boje-gelb, boje-rot, boje-gruen, boje-fest, boje-kette, anker, fischkisten, eismaschine, netzberg, netz, reusen, waage, taurolle, fass, kisten.

## Ausprobieren
```
python tools/stadt/k_hafen.py demo  datei.png     Musterbogen (3300 x 4348, rund 35 s)
python tools/stadt/k_hafen.py szene datei.png 2   Hafenstück 40 x 30 Felder, hier doppelt groß
python tools/stadt/k_hafen.py pruefe              jeder Baustein am Bildrand, ohne top, zweimal gleich
python -c "import tools.stadt.k_hafen as k; print(sorted(k.KATALOG))"
```

## Erfunden
Alles: Formen, Farben und Aufteilung der Boote, die fünf Yachtarten, Farbbänder der Fähren, die Dachkennung des Polizeiboots (blau-weißes Würfelband, schräge Balken), der „Name am Heck“ als unlesbare Strichreihe, Tankstelle, Bootslift, Eismaschine, Anker-Denkmal. Keine Schrift, keine Marken, keine echten Reedereifarben. Flaggen sind kleine Streifentücher in Landesfarben ohne Wappen. Nach echten Vorlagen ist nur das Allgemeine: llaüt mit Lateinerrute, grünes und rotes Leuchtfeuer mit weißem Band, Heck am Kai mit Gangway.

## Offen und ungeprüft
- Auf dem Wasser und dem Kai von `k_boden` nicht gesehen: Musterbogen und Szene liegen auf einer eigenen Probe-Unterlage (`_wasser`, `_kai` in `k_hafen.py`). Der Schatten rechnet mit jedem Untergrund, die Farben der Halbdurchsichtigen (Slip unter Wasser, Netz, Trampolin, Leiter) sind nur dort geprüft.
- Nicht im Spiel und nicht in der gebackenen Stadtkarte gesehen (gab es beim Bau noch nicht), nur als PNG in der Zwischenablage.
- Keine echten Fotos als Vorlage geöffnet (kein Netzzugriff genutzt). Das Boot vom Strand ist ein eigener Entwurf: Auf der Hotelkarte gibt es dafür kein Vorbild, an das es sich halten müsste.
- Bei Bug oben oder unten liegt der Mast über dem eigenen Boot (Schrägsicht), nicht über dem Kai; bei Booten quer zum Kai ragt er nach oben über den Kai und gehört deshalb in `top`.
- Jedes Boot ist menschenleer. Plätze für Figuren an Deck (Achterdeck, Gangway) sind frei gehalten, aber nicht als Felder ausgewiesen: Das legt der Plan fest.
- Große Stempel kosten beim ersten Mal Zeit (gemessen: alte Fähre 2,0 s, Kreuzfahrtbug 1,4 s, Superyacht 0,8 s, Segler 0,07 s), danach aus dem Zwischenspeicher 0,02 bis 0,15 s je Setzen.
- Die Datei heißt `pal_hafen.py` wie im Auftrag; `tools/stadt/pal.py` aus der gemeinsamen Zeichner-Regel habe ich nicht angelegt.
