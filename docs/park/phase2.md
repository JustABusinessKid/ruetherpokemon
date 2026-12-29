# Paket phase2: „Die Naturgewalt“ auf der Westwiese

Code in `js/park/phase2/` (`flaeche.js` Rechnung, `bild.js` Bildschicht und Kamera, `index.js` Leute, Tafeln, Modell), Bilder aus `art/park/phase2/bilder.py`, Tests `test/park/phase2-bau.test.mjs`.

## Was der Spieler erlebt

1. Am Bauschild (Feld 91/331, an der Ringstraße) steht, wie viel Fläche fehlt: 24.310 m² sind da, 35.484 m² braucht der Plan, es fehlen 11.174 m². „Zur Bauleitung“ legt die Spur zum Sammelplatz West, dort steht von 7:30 bis 17:30 Frau Steinhauer.
2. Spatenstich (Schild, Frau Steinhauer oder Modell im Büro): Aus dem Feld wird eine Baustelle, die Gruppe bekommt einen Helm. Bagger, Kran, fünf Bauleute, Baustraße, Pfützen. Der Probeberg wächst vier Tage lang um eine Etage.
3. Acht Tafeln, jede mit einem Stück zum Ausprobieren (Album „Die Naturgewalt, Probe“): Launch Tower (sechs Sekunden Dunkel, dann hebt die Kamera mit der Gondel ab), Höhlenfahrt (Wasser leuchtet, nachts mit Licht), Hotel (Probeliegen), Felsenbahn (Lore durch den Spalt), Grotte (über die Steine zum Tisch), Felsplateau (Feuer, trocknet), Hypercoaster (Ballon an 75 m Schnur in wahrer Länge, Fähnchen an den Höhen der Bahnen im Park). Nach sieben gibt Frau Steinhauer die Einladung für die achte: Hinter dem Wasserfall.
4. Aussichtsgerüst: Der Plan liegt in wahrer Größe auf der Wiese, danach das, was fehlt, als rotes Quadrat, quer über Ringstraße und Reich der Maschinen.
5. Modell (Baubüro und Büro des Eigentümers): Stücke in den Berg legen, Bahn auf 60 m kürzen, Spatenstich, Rückbau. Jeder Griff ändert die Zahl auf Schild, Modell und Ausblick.
6. Mittags macht die Kolonne am Sammelplatz Pause, nachmittags kommt Bauer Brinkmeier und gibt höchstens einen Quadratmeter am Tag. Der Geysir spuckt alle 24 Sekunden.

## Für andere Pakete

- Merker **`eigentuemer-phase2`**: `an` = Baustelle; fehlt er oder steht `aus` darin, Feld. Setzen darf ihn jeder, `phase2.on.minute` zieht nach. Ereignis `phase2-bau` läuft, solange gebaut wird.
- `rechne(s.pakete.phase2)` aus `flaeche.js`: `{ teile, wege, braucht, da, fehlt, hoehe, berg, geschenkt }`.
- Plan-Ebenen `phase2-plan` und `phase2-luecke`, erst ab dem Spatenstich.
- Spielstand `pakete.phase2`: `{ seit, hoehe, berg, geschenkt }`.

## Fallen

- Feste Stücke (`FEST` in `bild.js`) stehen nur mit Baustelle in `st.tiles`; die Wege der Figuren und die Spur kennen sie nicht. Neue Stücke nicht zwischen Sammelplatz (80/257 bis 90/267) und Tafeln stellen, der Test läuft den Weg ab.
- Ein `dauert` lässt den Tag im Zeitraffer laufen; eine Aktivität, die in dieser Sekunde beginnt, ist sofort vorbei.
- Der Umriss aus dem Auftrag ergibt gerechnet 24.558 m², die Angabe sagt 24.310 (gerundete Ecken). Es gilt die Angabe.

## Fehlt

- Fertige Attraktionen: Es bleibt eine Baustelle, die Bahnen fahren nicht, das Hotel hat ein Probezimmer.
- Dauergeräusche der Baustelle.
