# Paket phase2: „Die Naturgewalt“ auf der Westwiese

Code in `js/park/phase2/`: `flaeche.js` Rechnung, `bild.js` Bildschicht der Baustelle, `index.js` Leute, Tafeln, Modell; für den Eröffnungstag `strecke.js` (zwei Bahnen, ohne DOM), `fertig.js` (Bildschicht, Fahrten, Zimmer, Tische), `tag.js` (Eingänge, Personal, Karten, Album), `fest.js` (feste Felder). Bilder aus `art/park/phase2/bilder.py`, der Berg aus `art/park/phase2/massiv.py` (liest `strecke.js` über node, schreibt `massiv-*.webp` und `massiv.gen.js`, gut eine Minute). Tests `test/park/phase2-bau.test.mjs` und `phase2-tag.test.mjs`.

## Was der Spieler erlebt

1. Am Bauschild (Feld 91/331, an der Ringstraße) steht, wie viel Fläche fehlt: 24.310 m² sind da, 35.484 m² braucht der Plan, es fehlen 11.174 m². „Zur Bauleitung“ legt die Spur zum Sammelplatz West, dort steht von 7:30 bis 17:30 Frau Steinhauer.
2. Spatenstich (Schild, Frau Steinhauer oder Modell im Büro): Aus dem Feld wird eine Baustelle, die Gruppe bekommt einen Helm. Bagger, Kran, fünf Bauleute, Baustraße, Pfützen. Der Probeberg wächst vier Tage lang um eine Etage.
3. Acht Tafeln, jede mit einem Stück zum Ausprobieren (Album „Die Naturgewalt, Probe“): Launch Tower (sechs Sekunden Dunkel, dann hebt die Kamera mit der Gondel ab), Höhlenfahrt (Wasser leuchtet, nachts mit Licht), Hotel (Probeliegen), Felsenbahn (Lore durch den Spalt), Grotte (über die Steine zum Tisch), Felsplateau (Feuer, trocknet), Hypercoaster (Ballon an einer Schnur, so lang wie die Bahn gerade hoch geplant ist, 75 oder 60 m, Fähnchen an den Höhen der Bahnen im Park). Nach sieben gibt Frau Steinhauer die Einladung für die achte: Hinter dem Wasserfall.
4. Aussichtsgerüst: Der Plan liegt in wahrer Größe auf der Wiese, danach das, was fehlt, als rotes Quadrat, quer über Ringstraße und Reich der Maschinen.
5. Modell (Baubüro und Büro des Eigentümers): Stücke in den Berg legen, Bahn auf 60 m kürzen, Spatenstich, Rückbau. Jeder Griff ändert die Zahl auf Schild, Tafeln, Modell, Ballon, Ausblick und in den Sätzen von Frau Steinhauer.
6. Mittags macht die Kolonne am Sammelplatz Pause, nachmittags kommt Bauer Brinkmeier und gibt höchstens einen Quadratmeter am Tag. Der Geysir spuckt alle 24 Sekunden.
7. Im Blatt „Heute“ unter „Man hört“ (`gehoert`): vor dem Spatenstich das Bauschild (7:30 bis 17:30), danach das nächste Stück zum Ausprobieren, bis alle acht im Album stehen.

## Der Eröffnungstag

Am Bauschild, am Modell (Baubüro, Büro des Eigentümers) und bei Frau Steinhauer: „Den Eröffnungstag ansehen“. Aus Feld oder Baustelle wird die fertige Naturgewalt, „Zurück auf heute“ stellt den Stand davor wieder her.

- Felsmassiv mit Wasserfällen, Platz, Gästen, Warteschlangen und acht Stationen (Album „Die Naturgewalt, Eröffnungstag“): Hypercoaster, Launch Tower, Höhlenfahrt, Felsenbahn, Hotel (drei Zimmerarten), Grotte, Felsplateau, Hinter dem Wasserfall. Nach jeder sagt das Spiel, was als Nächstes kommt, und legt die Spur dorthin.
- Beim Umschalten kommen Boote, Hotel und Restaurants mit Ansage in den Berg. Auch dann fehlen 4.608 m². Verkleinert wird nichts: Die Achterbahn fährt über Platz und Wege, und Frau Steinhauer sagt, warum das in echt nicht geht.
- Bei 60 Metern gibt es keinen Eröffnungstag, mit Begründung.
- Bei Gewitter stehen Bahnen und Turm.
- Offen von 8:30 bis 23:30 Uhr (`AUF`, `BIS` in `fertig.js`), letzte Bestellung 23:00, Zimmer bis 21:30. Danach sagt jede Station, warum zu ist, und niemand steht mehr da.
- Nass kommt man an keinen Tisch in Grotte und Felsplateau; das Feuer trocknet.
- Grotte und Hinter dem Wasserfall spielen innen, mit Kellner, der jeden Gang bringt. Der Schlusssatz jeder Station steht beim ersten Mal samt nächstem Schritt auf einem Blatt.
- Der Plan zeigt den Berg, die Strecken und die Stationen mit Öffnungszeit; die Suche findet sie.

## Für andere Pakete

- Merker **`eigentuemer-phase2`**: `an` = Baustelle, `fertig` = Eröffnungstag; fehlt er oder steht `aus` darin, Feld. Der Leitstand zeigt „Eröffnungstag“ und führt beim Tippen zurück auf die Baustelle, ohne Baustelle aufs Feld. Setzen darf ihn jeder, `phase2.on.minute` zieht nach. Ereignis `phase2-bau` läuft, solange gebaut wird, `phase2-offen` am Eröffnungstag (danach richtet sich das Personal).
- `rechne(s.pakete.phase2)` aus `flaeche.js`: `{ teile, wege, braucht, da, fehlt, hoehe, berg, geschenkt }`.
- Plan-Ebenen `phase2-plan` und `phase2-luecke`, erst ab dem Spatenstich; am Eröffnungstag dazu `phase2-berg` ohne Schalter (`immer`) und die Stationen als `planOrte`.
- Spielstand `pakete.phase2`: `{ seit, hoehe, berg, geschenkt, vorher, teller }`; `vorher` = was vor dem Eröffnungstag im Berg lag, `teller` = wo gerade angerichtet ist.

## Fallen

- Feste Stücke (`FEST` in `bild.js` und `fest.js`) stehen nur mit Baustelle oder am Eröffnungstag in `st.tiles`, und `netz()` trägt sie ins Wegenetz der Welt ein, damit Spur und Figuren außen herum gehen. Neue Stücke nicht zwischen Sammelplatz (80/257 bis 90/267) und Tafeln stellen, der Test läuft den Weg ab.
- Zimmer und Tische laufen mit der Uhr der Welt (`los(art, wo, min)`), nicht mit der Bildrate: Zwei Stunden sind auch auf einem langsamen Handy zwei Stunden.
- Ein `dauert` lässt den Tag im Zeitraffer laufen; eine Aktivität, die in dieser Sekunde beginnt, ist sofort vorbei.
- Wer `strecke.js` ändert, bäckt den Berg neu: Schluchten, Tunnel und Schatten hängen an den Punkten.
- Höhen nie als Zahl in einen Satz schreiben: `hoch(k)` in `index.js`, `Z.hoch` in `bild.js`. Der Test kürzt auf 60 m und sucht in allen Sätzen nach der 75.
- `blick` mit `zoom` (Ausblick): Der eigene Ausschnitt kommt von selbst zurück, sobald `zoom` wieder fehlt (docs/ibiza-welt.md).
- Der Umriss aus dem Auftrag ergibt gerechnet 24.558 m², die Angabe sagt 24.310 (gerundete Ecken). Es gilt die Angabe.

## Fehlt

- Begehbare Räume im Berg: Höhle, Zimmer und der Tisch hinter dem Wasserfall sind Szenen, keine Karten.
- Dauergeräusche der Baustelle.
