# Paket phase2: „Die Naturgewalt“ auf der Westwiese

Code in `js/park/phase2/` (`flaeche.js` Rechnung, `bild.js` Bildschicht und Kamera, `index.js` Leute, Tafeln, Modell), Bilder aus `art/park/phase2/bilder.py`, Tests `test/park/phase2-bau.test.mjs`.

## Was der Spieler erlebt

1. Am Bauschild (Feld 91/331, an der Ringstraße) steht, wie viel Fläche fehlt: 24.310 m² sind da, 35.484 m² braucht der Plan, es fehlen 11.174 m². „Zur Bauleitung“ legt die Spur zum Sammelplatz West, dort steht von 7:30 bis 17:30 Frau Steinhauer.
2. Spatenstich (Schild, Frau Steinhauer oder Modell im Büro): Aus dem Feld wird eine Baustelle, die Gruppe bekommt einen Helm. Bagger, Kran, fünf Bauleute, Baustraße, Pfützen. Der Probeberg wächst vier Tage lang um eine Etage.
3. Acht Tafeln, jede mit einem Stück zum Ausprobieren (Album „Die Naturgewalt, Probe“): Launch Tower (sechs Sekunden Dunkel, dann hebt die Kamera mit der Gondel ab), Höhlenfahrt (18 Sekunden im Probeboot durch die dunkle Höhle: Das Wasser leuchtet, wo das Boot war, zwei Geysire, Wasser von der Decke; oder mit der Hand hineinrühren), Hotel (Probeliegen), Felsenbahn (Lore durch den Spalt), Grotte (über die Steine zum Tisch), Felsplateau (Feuer, trocknet), Hypercoaster (Planfahrt: der Umriss in wahrer Größe, 590 m, Stützen und Schiene als Plan über der Wiese, Höhe und Tempo aus der Energie, oben 75 m, im ersten Tal 130 km/h, Fontänen in vier Tälern; dazu ein Ballon an einer Schnur, so lang wie die Bahn gerade hoch geplant ist, 75 oder 60 m, Fähnchen an den Höhen der Bahnen im Park). Nach sieben gibt Frau Steinhauer die Einladung für die achte: Hinter dem Wasserfall.
4. Aussichtsgerüst: Der Plan liegt in wahrer Größe auf der Wiese, danach das, was fehlt, als rotes Quadrat, quer über Ringstraße und Reich der Maschinen.
5. Modell (Baubüro und Büro des Eigentümers): Stücke in den Berg legen, Bahn auf 60 m kürzen, Spatenstich, Rückbau. Jeder Griff ändert die Zahl auf Schild, Tafeln, Modell, Ballon, Ausblick und in den Sätzen von Frau Steinhauer.
6. Mittags macht die Kolonne am Sammelplatz Pause, nachmittags kommt Bauer Brinkmeier und gibt höchstens einen Quadratmeter am Tag. Der Geysir spuckt alle 24 Sekunden.
7. Im Blatt „Heute“ unter „Man hört“ (`gehoert`): vor dem Spatenstich das Bauschild (7:30 bis 17:30), danach das nächste Stück zum Ausprobieren, bis alle acht im Album stehen.

## Für andere Pakete

- Merker **`eigentuemer-phase2`**: `an` = Baustelle; fehlt er oder steht `aus` darin, Feld. Setzen darf ihn jeder, `phase2.on.minute` zieht nach. Ereignis `phase2-bau` läuft, solange gebaut wird.
- `rechne(s.pakete.phase2)` aus `flaeche.js`: `{ teile, wege, braucht, da, fehlt, hoehe, berg, geschenkt }`.
- Plan-Ebenen `phase2-plan` und `phase2-luecke`, erst ab dem Spatenstich.
- Spielstand `pakete.phase2`: `{ seit, hoehe, berg, geschenkt }`.

## Fallen

- Feste Stücke (`FEST` in `bild.js`) stehen nur mit Baustelle in `st.tiles`; die Wege der Figuren und die Spur kennen sie nicht. Neue Stücke nicht zwischen Sammelplatz (80/257 bis 90/267) und Tafeln stellen, der Test läuft den Weg ab.
- Ein `dauert` lässt den Tag im Zeitraffer laufen; eine Aktivität, die in dieser Sekunde beginnt, ist sofort vorbei.
- Im Boot und im Zug zeichnet die Schicht die Gesichter; die Gruppe steht mit `versteckt` am Ufer, sonst liefe Herr Klemm übers Wasser hinterher.
- Höhen nie als Zahl in einen Satz schreiben: `hoch(k)` in `index.js`, `Z.hoch` in `bild.js`. Der Test kürzt auf 60 m und sucht in allen Sätzen nach der 75.
- `blick` mit `zoom` (Ausblick): Der eigene Ausschnitt kommt von selbst zurück, sobald `zoom` wieder fehlt (docs/ibiza-welt.md).
- Der Umriss aus dem Auftrag ergibt gerechnet 24.558 m², die Angabe sagt 24.310 (gerundete Ecken). Es gilt die Angabe.

## Fehlt

- Fertige Attraktionen: Es bleibt eine Baustelle, die Bahnen fahren nicht, das Hotel hat ein Probezimmer.
- Dauergeräusche der Baustelle.
