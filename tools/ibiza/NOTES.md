# Ibiza-Welt (Vorschau August): Bau-Notizen

Arbeitsstand und Entscheidungen, damit der Bau nach Unterbrechungen weitergeht.

## Rahmen
- Welt gedreht wie der Hotelplan: Bildschirm-rechts = Peilung 12°, oben = Peilung 282° (landeinwärts), Meer unten.
- Ursprung lat 38.8777, lon 1.4015. Ausschnitt in Metern: x -300..260, y -285..275 (y nach unten).
- 1 Feld = 2,5 m, 224 x 224 Felder. Gebacken mit 32 px je Feld (12,8 px/m), 7168 x 7168 px, Stücke 512 px.
- Objekte maßstäblich (Liege 2 x 0,7 m), Rüther sind Spielsteine (1 Feld).

## Quellen
- OSM-Ausschnitt docs/superpowers/research/ibiza-osm.json (Gebäude, Pools, Straßen, Parkbuchten).
- Luftbild nur als Vorlage im Scratchpad (nicht im Repo). Daraus abgeleitet und im Repo: tools/ibiza/data/*.png (Bodenklassen, Bäume, Schirme).

## Ebenen
- base: alles unter den Figuren. top: Baumkronen, Schirme, Vordächer (über den Figuren).
- Kollision: Feldraster in js/quest/ibiza.js (# fest, W Wasser, Böden begehbar).

## Aufbau der Werkzeuge (tools/ibiza/)
- frame.py Rahmen · scene.py Bodenklassen-Raster (4 px/m) aus OSM + data/ · ground.py Bodentexturen · flat.py Pools, Sportplätze,
  Parkbuchten · buildings.py Dach + Südfassade · sprites.py Palmen, Kronen, Schirme, Liegen, Autos, Personen · structs.py Bars,
  Bühne, Brücke, Boote … · props.py Objektliste + Zeichnen (base/top) · placed.py Regeln (Hecken, Laternen, Felder, Strand, Leute)
  · features.py alles von Hand Gesetzte (Orte, Türen, Gebäudestile, Objekte) · render.py Fenster · bake.py view/all · export.py
  Bildstücke + Pyramide · game.py Kollisionsraster + js/quest/ibiza.js · ambient.py Daten fürs bewegte Treiben · derive.py Masken
  aus dem Luftbild (nur mit lokalem sat4.png nötig).
- Kontrolle: `python tools/ibiza/bake.py view X Y W H zoom datei.png` (Meter). Alles: `python tools/ibiza/bake.py all` (~7 min).
- Spiel: js/quest/boden.js kartenEbene/kartenKlein (seit Stand 8 für alle Ebenen), js/quest/draw.js bakedMap, js/quest/view.js (mapCv.scale, Deck-Ebene nach drawUnits,
  mission.zoom, mission.unitScale), js/quest/ibiza-life.js (bewegtes Treiben).

## Innenräume
- (alt, ersetzt durch v2/v3) inkit.py Baukasten · rooms.py die 13 Räume · export.py rooms_out backt nach
  art/ibiza/in-<id>/. Thema im Spiel: ibizain.

## Offen (Stand 2026-12-15)
- Zäune (fence, mesh) sperren nicht; Hecken und Mauern sperren (game.py grid).
- Inhalte des August-Updates (Missionen an Orten, Regen/Flutung, Engländer mit Handtüchern, Rüther als NPCs) bauen auf dieser Karte auf:
  Regen und Flutung brauchen eine zusätzliche Ebene oder Varianten der Bildstücke.
- Dächer großer Gebäude (Lobby Palace) sind noch flächig; Kinderpool und Pool White Island folgen den groben OSM-Umrissen.

## Innenräume v2 (Auftrag 2026-12-15: „alle Innenräume komplett“)
- Neuer Baukasten: inroom.py (Raum aus ASCII-Plan + Legende, Wände 2 Felder hoch mit Deko, Böden, Schatten, Licht, Tiefensortierung),
  infurn.py (Möbel), rooms*.py (Räume). inkit.py entfällt.
- Plan-Zeichen: '#' Wand, ' ' außen, '.' Standardboden, 'x' Ausgang (Südwand), Ziffern = Schild-Anker, Legende: Zeichen -> Möbel,
  Wand-Legende: Zeichen -> Wanddeko (Fenster, Regal, TV …). Gleiche Zeichen nebeneinander werden zu einem Stück zusammengefasst.
- Ziel: jedes Gebäude mit Tür hat eine eigene Innenkarte (8 Flügel einzeln, Kinderclub, Strandclubs), Terrassen gehören zur Karte.

## Innenräume v3 (Sebi 2026-12-15: „absolut falsch, es gibt 3D-Rundgänge“)
- Maßgeblich sind die Matterport-Rundgänge der Hotelseiten (Liste und Befunde: docs/superpowers/research/2026-12-15-ibiza-innen.md,
  Abschnitt „Dritte Runde“). Draufsicht im Browser: Rundgang öffnen, unten links „Grundriss anzeigen“, mit Mauszeiger darüber scrollen.
  Standbilder je Rundgang: my.matterport.com/api/v1/player/models/<id>/ → images[].signed_src.
- Umbau: La Doña + Il Palazzo als EINE Karte mit gemeinsamer Bar; Salinas-Halle + Rezeption; Xtra Time, Sa Prunera, First, Wine,
  Zentropia nach Draufsicht; La Sal nach Standbildern (keine Draufsicht freigegeben); Kongress nach offiziellem Plan (Säle nebeneinander, maßstäblich); Flügel mit den echten Zimmergrundrissen.
- Stand: 24 Innenkarten, 25 Türen (features.PLACES, La Doña und Il Palazzo -> "dona-palazzo"). rooms.build(only) baut Räume einzeln:
  `python rooms.py <id> datei.png`. Legendenzeichen dürfen nicht zugleich in walls stehen (Wand gewinnt). Randfelder nie begehbar
  (test/ibiza.test.mjs). Ohne Rundgang und daher nur nach Fotos/Plan: Kongress, Portofino, Savina, Shops, Kinderclub, Strandclubs, Flure.
- Bekannte Abweichungen: First, Wine größer als im Original (Tisch + Stühle brauchen 3 Felder); La Sal ohne Draufsicht, Aufteilung aus Standbildern.

## v23b (Sebi 2026-12-15: „Verwechslung der Gebäude“, „Teile laden beim Zoomen nicht, das darf nicht passieren“)
- Gebäude nördlich der Straße nach dem offiziellen Hotelplan (Tagungs-PDF, Seite mit Lageplan; Meer dort oben, also um ca. 153° gedreht).
  Umrechnung Plan -> Karte über zwei Passpunkte (Wasserpark-Becken, Tennisplätze), geprüft an Parkplatz, Theater, Kreisel, Kongress, Xtra
  Time, Kleinfeld (Abweichung unter 15 m). Ergebnis: rotes Ziegeldach mit kleinem Becken (OSM 367057347) = Zentropia Spa; kleiner Bau
  südwestlich (367057349) = Gym; großes Gebäude (367057360) = La Doña + Il Palazzo, ein Eingang. Vorher waren die drei vertauscht.
  Die übrigen Orte (Flügel, Pools, Bars, White Island) stimmen mit dem Plan überein.
- Lader der gebackenen Karte (js/quest/draw.js): Warteschlange, höchstens 6 Anfragen gleichzeitig, Neuversuch nach Fehlern (nie endgültig),
  keine abgebrochenen Anfragen, Bilder als ImageBitmap, gröbste Stufe + Startausschnitt vor dem ersten Bild geladen (bakedWarm),
  Lücken füllt die gröbere Stufe, beim Herauszoomen zusätzlich die schon geladenen feineren Stücke. Test: test/ibiza.test.mjs (letzter Test).
- Lader Stand 8 (24.12.2026, Sebis Hotelplan gestreift und lückenhaft): Kein Kartenstück kommt mehr in eine Zeichenfläche. Boden, Kronen, die Ebene obj
  über dem Flutwasser, der Hotelplan und die Übersichtskarte der Missionen liegen als <img> im Seitenlayout (boden.js); der alte Lader samt Prüfungen
  (bakedLoad, bakedProbe, blitBaked, blitObj, bakedMini, bakedStats) ist gelöscht. Bei Flut: Matten, Statisten und Wasser in .q-nass, darüber obj, dann .q-cv.
  Die Absätze zu den Ständen 4 bis 7 darunter sind Geschichte.
- Lader Stand 4 (Sebi 17:21: „Ladefehler immer noch da“, 3 von 4 gröbsten Basis-Stücken fehlten; unklar, ob da schon der neue Code lief,
  der Push war rund 90 s alt und GitHub Pages hält Dateien 10 min im Cache): auch 404 wird neu versucht; ist gar nichts geladen, füllt
  blitBaked die Fläche aus den Kartendaten (paintMini), ein Loch im Hintergrundblau gibt es nicht mehr; unten links steht klein
  `<Kartenstand>·<BAKED_REV>`, bei länger als 3 s fehlenden Stücken dazu Anzahl und letzter Fehler (bakedStats). Auf Bildschirmfotos
  zuerst diese Zeile lesen.
- Lader Stand 5 (Sebi 17:29, Bildschirmfotos mit „000bfd1e·4“ ohne „lädt nach“): die Stücke waren geladen, zeichneten auf seinem Handy
  (Firefox Android, privater Tab) aber nichts. Nur deckende Basis-Stücke, nie die Deck-Ebene, jedes Mal andere, mit <img> wie mit
  ImageBitmap. Ursache im Browser nicht geklärt. Abhilfe: bakedCopy kopiert jedes dekodierte Bild einmal in ein eigenes Canvas
  (willReadFrequently, also ohne Grafikkarte), prüft die Pixel (base überall deckend, top irgendwo sichtbar) und dekodiert bei leerem
  Ergebnis neu (abwechselnd ImageBitmap und <img>, 4 Versuche, dann Neuversuch des ganzen Stücks). Gezeichnet wird nur noch das Canvas.
  Statuszeile: `<Kartenstand>·<Stand>·leer N` = so oft kam ein leeres Bild und wurde abgefangen.
- Lader Stand 6 (Sebi 18:00 mit Stand 5: „kann keine Gebäude mehr betreten“, blaue Streifen an Stückgrenzen beim Gehen; lokal nicht
  nachstellbar): keine Software-Canvas-Kopien mehr. Ein Stück gilt erst als da, wenn bakedProbe es über den echten Weg (drawImage in ein
  frisches 320-px-Canvas, zurückgelesen) gezeichnet gesehen hat, sonst neu dekodieren; sichtbare Stücke werden alle 8 s nachgeprüft
  (höchstens eins je 700 ms) und laden neu, wenn sie nicht mehr zeichnen. Die gröbste Stufe liegt immer als Unterlage unter der Karte
  (keine Naht, kein Loch zeigt den Hintergrund). bakedDrop gibt die Bilder der alten Karte beim Wechsel sofort frei (Speicher beim
  Betreten von Gebäuden). Ob Stand 6 die Ursache auf dem Handy trifft, ist offen: dort bisher nichts davon gegengeprüft.

## Innenräume v4 (Grundrisse aus der Draufsicht der Rundgänge, Türen zwischen Räumen)

- Rückmeldung: „Anordnung in der Lobby falsch“, „fast alle Layouts falsch“, „innen sind noch Teile vom Außenbereich drin“.
- Quelle je Raum: die Grundriss-Ansicht (Draufsicht) des Matterport-Rundgangs als Bildschirmfoto, darüber ein Feldraster 1,25 m
  (Scratchpad `fpgrid.py`), Maßstab aus Kamerapositionen der Standbilder (Metadaten) oder Möbelmaßen. Lage der Standbilder: Draufsicht-Bild
  = (−z, −x) der Metadaten, Blick = −(q · (0,0,−1)). La Sal gibt keine Draufsicht frei: Standpunkte + Dollhouse-Standbild.
- Neu nach Draufsicht: `lobby-palace` (Salinas-Halle 21 × 24 Felder, Osten rechts wie die Außenkarte; Steingang Glastür Ost → Terrassentür
  West, Bar südlich davon = vom Eingang links, Parkett im Säulenraster 5 × 5 Felder, Bühne und Tür „Xtra Time“ an der Nordwand; die Tür
  mit dem ovalen Schild ist laut Standbild das Xtra Time, der Eingang La Sal hinten rechts ist nach Sebis Angabe gesetzt, im Rundgang
  nicht zu sehen), `xtra-time` (um 180° gedreht, Zugang aus der Lobby unten), `spa` (L-Form), `la-sal` (Stationen an der Rückwand,
  zwei Inseln in der Achse). `dona-palazzo`, `first-wine`, `sa-prunera` stimmten in der Aufteilung schon mit der Draufsicht überein.
- Ohne Rundgang (weiter nach Fotos, nicht maßhaltig): Empfangshalle der Lobby, Portofino, Savina, Shops, Kinderclub, Strandclubs,
  Flügel-Flure; Kongress nach dem offiziellen Tagungsplan.
- Nur Innenraum: Terrassen, Strand, Meer, Garten-, Pool- und Straßenstreifen sind aus allen Innenkarten entfernt (`Plan.cut`).
- Türen: Wandzeichen mit `enter=` in `walls` werden Türobjekte (`Room.doors`), Ziel = Raum-Kennung, `"back"` oder `"out"` + `at=(x, y)`
  in Metern (→ `out:<Feld>` vor der nächsten Außentür desselben Raums). `Room(exit_to=…)` lässt den Ausgang `x` in einen Raum führen.
  `mission.doors` = Außentür je Raum. `ibizaPortal` (js/app.js): Ankunft an der Gegentür; wer von innen kommt, verlässt den Raum über
  dessen eigene Außentür. Kette geprüft: draußen → Lobby → La Sal → draußen (La-Sal-Tür), Terrassentür → Lobby, Lobby → Xtra Time →
  Terrasse draußen.

### v4b: Lobby nach Sebis Skizze (15.12.2026, 21:24)

- Sebi hat ins Bildschirmfoto gezeichnet: Eingang unten in die Halle (nicht seitlich), hinter der Anmeldung ein Sitzbereich, an der
  Rückwand links der Shop, rechts der Eingang La Sal, dazwischen der Durchgang auf die andere Seite; „das ganz links ist falsch“
  (La-Sal-Tür und Terrassentür am linken Rand der Salinas-Halle entfernt).
- `salinas_lobby`: Salinas-Halle unverändert nach der Draufsicht, als Teilplan 8 Zeilen tiefer eingesetzt; Halle rechts davon 12 × 32
  Felder: Ausgang `x` in der Südwand, Anmeldung vor eigener Rückwand (Aufzüge), dahinter Sitzbereich, Nordwand mit Shop-Front
  (`enter="shop"`), Glastür „Durchgang“ (`out`, Außentür „Lobby · Durchgang“ an der Westseite des Gebäudes) und Tür La Sal.
  Der Shop hat eine Tür zurück in die Lobby. Die Halle hat keinen Rundgang: Maße und Möblierung sind nicht belegt.
- Geprüft: draußen → Lobby (Ankunft am Südeingang) → Shop → Lobby (Ankunft an der Shop-Tür), ohne Konsolenfehler; 677 Tests.

### v4c: Lobby, Korrekturen vom 16.12.2026

- Sebi: „Rechts an der Rezeption vorbei ist auch ein Durchgang“ → Anmeldung mit Rückwand steht frei in der Hallenmitte (x 26–32),
  links und rechts je ein Gang. „Die Tür ins La Sal ist hinten, aber nach rechts, nicht gerade durch“ → Tür in der rechten Wand
  (x 35, y 5–6) statt in der Rückwand.
- Sebi hat auf der Außenkarte eingezeichnet, wo der Durchgang herauskommt: an der Innenecke der Westfassade am Pflaster
  (Feld etwa 67/66, −131/−118 m), nicht am alten Schild bei 55/62. `features.PLACES` und `at=` der Tür `u` entsprechend.
- Zweiter Eingang „Flügel 2000 · Eingang“ im Einschnitt des Gebäudes südlich davon (Feld 60/71), von Sebi eingekreist.

## Außenkarte v25: Abgleich mit dem amtlichen Orthofoto (Sebi 2026-12-16: „wirkt immer noch stark improvisiert“)

- Neue Vorlage: PNOA-Orthofoto (IGN España, CC BY 4.0, WMS `www.ign.es/wms-inspire/pnoa-ma`, Schicht OI.OrthoimageCoverage), im
  Kachelraster Zoom 20 (ca. 12 cm je Pixel) nur im Scratchpad (`pnoa.py` → sat20.png, `frame1.py`, `air.py`, `cmp2.py` = Render neben
  Orthofoto). Schärfer als die bisherige Vorlage; Aufnahmedatum anders (Möblierung der Strandclubs weicht ab).
- Aus dem Orthofoto abgemessen und in `features.py`: Nassau (9 Schirmreihen in 3 Blöcken zwischen roten Teppichwegen, Sonnensegel vor dem
  Haus, Pergola-Anbau West), Tanit (4 Reihen, Sandweg in der Mitte, zwei weiße Segel), Beachouse (lose Strohschirme, Holzsteg), wenige
  Liegen am Palace-Strand, zwei Tennis-Sandplätze und der Platz mit runden Baumkübeln westlich von White Island, Holzrampe der Brücke,
  Portofino (graues Haus + weiße Pergola im Westen statt Holzdeck), zweites Becken südlich des Pools White Island entfernt.
- `data/parasols.json`: weiße Schirme aus dem Orthofoto erkannt (Scratchpad `par.py`: Differenz zweier Glättungen des Minimum-Kanals,
  Fläche 2–7,5 m², rundlich; trifft an den Pools etwa 85–90 %, dichte Clubfelder nicht → die kommen gezählt aus BEDFIELDS).
  `placed.air_parasols` setzt sie; `props._pool_rings` erzeugt dann keine eigenen Schirme mehr.
- `data/roof.png` neu aus dem Orthofoto (`roof2.py`): mehr Solarflächen erkannt.
- Offen: Pool White Island folgt noch dem OSM-Umriss (echt: Schlüsselloch-Form); Rasenflächen und Pflaster stammen noch aus den alten
  Masken (veg/tone); Dachformen der Strandclubs; Türpositionen sind nur dort belegt, wo Sebi sie gezeigt hat.

### v25b (2026-12-16): Strandclubs und Portofino innen auf den echten Umrissen, Dächer

- `nassau()`: Halle unter dem Solardach 25 × 11 m, Terrasse unter dem Sonnensegel 33 × 8 m, Pergola-Anbau 5 × 10 m (Maße aus dem
  Orthofoto). Ausstattung nach Pressefotos (welcometoibiza.com) und Beschreibungen (ibiza-spotlight, seeibiza): blau-weiße Fliesenwand
  mit Neonschriftzug, marineblaue Polsterbank, Holztische mit beigen Stühlen, Teakdeck, Bar, Sushi-Bar, Lounge mit DJ, Boutique,
  geschnitzter Buddha am Eingang. Keine Quelle für die Lage der einzelnen Bereiche (kein Rundgang, kein Plan gefunden).
- `beachclub()` nur noch Tanit (Halle 25 × 10 m + überdachte Terrasse 25 × 6 m) und Beachouse (Halle 30 × 10 m + Küchen-/Bartrakt
  14 × 9 m dahinter); `portofino()`: Halle 24 × 16 m + Pergola-Terrasse 22 × 17 m im Westen. Ausstattung jeweils ohne Lagequelle.
- `data/roof.png`: Solar erst ab 2,5 m Abstand zum Gebäuderand (der Randstreifen ist Fassadenschatten), Helligkeitsgrenze 0,46
  (Nassau-Dach wurde sonst nicht erkannt).
- Rasen/Gehölz/Pflaster (`veg.png`, `tone.png`) bewusst NICHT neu abgeleitet: das Orthofoto ist ein Sommerbild mit trockenem Rasen
  (Rasen 113/117/93, Pflaster 171/163/145), die Farbtrennung wäre schlechter als die alte Maske.
- Werkzeuge der Vorlagen liegen in `tools/ibiza/vorlage/` (laufen im Scratchpad).

### v25c (2026-12-16): Innenräume maßgetreu – eigener Maßstab je Raum (Sebi: „Innenräume einfach immer noch nicht genau“)

- Befund am Vergleich Render neben Draufsicht: bei La Doña / Il Palazzo waren die Räume zu breit und zu flach. Ursache: fester Maßstab
  1,25 m je Feld; ein Tisch mit Stühlen braucht 3 Felder, die echten Räume sind aber nur 4–12 m groß, also wurde gestaucht und gedehnt.
- Neu: Maßstab je Raum aus der Draufsicht (Tischgröße bzw. Kamerapositionen). La Doña / Il Palazzo jetzt 0,75 m je Feld, alle Räume in
  den gemessenen Proportionen: C 6 × 8 m (Tische an beiden Wänden), B 11,5 × 8 m (Anrichte-Insel rechts, Ecktische), A 10,5 × 5,5 m
  (Nischen hinter Trennwänden), Bar 9 × 6 m, Il Palazzo L-Raum, Küche, Flur, zwei Nebenräume. Abweichung: zwischen übereinander liegenden
  Räumen braucht der Baukasten 3 Wandzeilen statt einer dünnen Wand.
- Arbeitsweise: `vorlage/fpgrid.py` legt das Raster über die Draufsicht, jedes Möbel wird am Rasterfeld abgelesen; danach Render neben
  Draufsicht ansehen. Noch im alten Maßstab 1,25 m und nur grob geprüft: Zentropia, First Wine, Sa Prunera (Scan lückenhaft).

### v25d (2026-12-16): alle Rundgang-Räume gegen die Draufsicht gelegt

- Zentropia neu im Raster 0,75 m (Maß: S-Liege = 2 m in der vergrößerten Draufsicht): Empfang 7,5 × 5 m, Beckenhalle 17 × 2,4 m hinter
  Glas, Ruheraum mit 3 Liegen, Tauchbecken, Flur mit Bank, Whirlpool-Raum und 2 Behandlungsräume am Ostflur. Der Ostflügel stammt aus der
  ersten, perspektivisch verzogenen Aufnahme und ist nur in der Reihenfolge der Räume sicher.
- First Wine neu im Raster 0,75 m: 22 Tische gezählt und an ihren Plätzen (4 Spalten × 4 Reihen + 6 einzelne), Zugang unten links.
- Sa Prunera neu im Raster 0,8 m (Maß: Kamerapositionen spannen 29 × 20 m): Halle 34 × 15 m, Show-Cooking-Insel 5 × 5 m mittig, 3 schmale
  Buffetinseln, Zugang unten Mitte. Der Scan ist lückenhaft; Tische außerhalb der gescannten Stühle sind Auffüllung.
- Salinas-Halle und Xtra Time im Vergleichsbild (Render neben Draufsicht) geprüft: Säulenraster, Tischreihen, Sofainseln, Bar bzw. Podest,
  Sitznischen, Bar, Spielraum stimmen in Lage und Reihenfolge; keine Änderung nötig.
- La Sal: keine Draufsicht verfügbar, bleibt aus Kamerapositionen + Dollhouse-Standbild; nicht maßhaltig prüfbar.

### v25e (2026-12-18): La Sal über entzerrtes Schrägbild (Sebi: „immer noch absolut nicht akkurat, krieg es vollständig hin“)

- Jeder Rundgang hat ein Dollhouse-Standbild mit Kameralage in den Metadaten (Koordinaten linkshändig: x rechts, y oben, z vorn,
  Kamera blickt entlang +z). `vorlage/rectify.py` projiziert es auf die Bodenebene (y = 0) → metrische Draufsicht auch dort, wo der
  Rundgang keine freigibt. Öffnungswinkel 30° (vertikal) über die Kamerastandpunkte der Standbilder geeicht: sie liegen dann in den
  Gängen (`rect_dots.py`). Hohe Gegenstände schmieren von der Kamera weg; verlässlich sind Bodenkanten und Grundflächen.
- La Sal danach neu (0,8 m je Feld): Halle 35,5 × 18 m, Stationen an der Rückwand, Nische zu den Küchen-Schwingtüren, ZWEI PARALLELE
  Buffetinseln quer zur Halle im Westteil (vorher fälschlich hintereinander in der Achse), Säulenraster 5,5 × 5,9 m, Zugang im Nordwesten.
- Maßstab-Gegenprobe: La Doña ist im entzerrten Bild kleiner als angenommen (Bar-Raum ca. 6,4 m statt 9 m breit; 1 Feld ≈ 0,53 m statt
  0,75 m). Die Proportionen der Karte stimmen, nur die Meterangaben im Docstring sind zu groß. Sa Prunera: Insel 6,5 m, Lage bestätigt.
- Signierte Bildadressen in den gespeicherten Rundgang-JSON laufen ab (HTTP 410); die großen Standbilder gibt es dann nur noch in der
  640er Fassung im Scratchpad.
- Weitere Rundgänge gesucht: keine (Kennungen 1vt1Ksq5NfU, 8P1sw1TiJYp, V7xW9feXHKs sind gelöscht bzw. nicht verfügbar).

### v25f (2026-12-18): Tür-Editor in der Vorschau (Sebi: „gib mir die Möglichkeit, die Türen im Webinterface einzusetzen“)

- `js/quest/ibiza-doors.js`: Knopf „Türen“ unter „Karte“ (nur in Karten, deren mission.id mit „ibiza“ beginnt). Im Editor setzt ein Tipp
  keine Figur in Bewegung, sondern wählt ein Feld; Ziel aus der Liste (Raum, „nach draußen“, „hier ist keine Tür“), optionale Notiz.
  Liste im Gerät (localStorage `ruether-go-ibiza-tueren`), Marken auf der Karte, „Alle kopieren“ → Text `RUETHER-TUEREN 1` + JSON.
- Auswertung: Liste nach `tools/ibiza/doors_user.json` einfügen. `game.py` setzt Außentüren (map „out“) genau auf das Feld; ein Raum mit
  eigenen Einträgen verliert seine automatische Tür; Ziel „-“ entfernt die automatische Tür im Umkreis von 3 Feldern. Einträge in
  Innenkarten (map = Raum) werden von Hand in den Raumplan übernommen. Danach `python export.py rooms` oder nur game.write.

## Unwetter v26 (19.12.2026)

Starkregen und Überschwemmung, Sebis Vorgabe vom 13.12. („an mind. 1/4 der Tage heftige Regenschauer, die Bereiche teilweise/ganz fluten“).

- **Zeitplan** (`js/quest/ibiza-weather.js`, rein rechnerisch, für beide Spieler gleich): je Viererblock ein sicherer Regentag, die anderen
  mit 12 %; je Regentag 1–3 Schauer zwischen 9 und 20 Uhr. Ein Schauer: 3 min Aufzug, 7–13 min Guss, 2,5 min Abklingen, 12–22 min Ablaufen;
  Höchstpegel 0,36 (teilweise) bis 0,72 (fast alles).
- **Flutkarte** `art/ibiza/flood.png` aus `python tools/ibiza/flood.py` (2 px/m, Graustufen): erfundene Geländehöhe aus dem echten Belag
  (Asphalt 0,10 · Pflaster 0,30 · Rasen 0,52 · Sand 0,60 · Beete, Decks, Dünen hoch), weite Senken, Rinnsale über den Strand; 255 = fest
  (Gebäude, Meer, Pools). Nach Änderungen an Boden oder Gebäuden neu erzeugen. Geflutete Fläche: Pegel 0,35 → 25 %, 0,5 → 49 %, 0,65 → 72 %.
- **Bild**: Flutflächen in 256er-Stücken (nur bei Pegeländerung neu gerechnet, eine Zelle = ein Bildpixel bzw. 2 Gerätepixel), fünf
  Tiefenbänder mit Raster, Strömungsstriche, Treibgut (Liegen, Flamingo, Dosenbier, Koffer), Ringe und Spritzer, drei Regenschichten,
  Wolkenschatten, Blitz mit Donner, Regenbogen. Schafft das Gerät keine 30 Bilder, fallen erst Wolken und ferne Regenschicht weg.
- **Wirkung**: Figuren waten (bis 40 % langsamer, `u.wade`), Spaziergänger tragen Schirme, Möwen bleiben weg. Innen nur Gewitterlicht.
- **Vorschau**: Knopf „Regen“ löst ein Unwetter im Zeitraffer aus (hält am Höhepunkt), „Stopp“ lässt es ablaufen, „Plan“ gibt an den Zeitplan zurück.
- Offen: Regentag-Missionen („Land unter in der Lobby“, „Lobby-Rafting“), Flut in Innenräumen, Minikarte zeigt keine Flut.

## v27 (19.12.2026): Flut mit herausragenden Dingen, Dachflächen, Fahrspuren

Sebi zur ersten Flut: „einfach transparenter gemacht, aber ein Auto wird nicht transparenter“. Das Wasser lag halb durchsichtig über
allem, was ins Bodenbild gemalt ist.

- **Ebene `obj`** (`art/ibiza/obj-<Stufe>-<x>-<y>.webp`, `bake.obj`, 191 Stücke, 0,8 MB): alles Hohe noch einmal einzeln auf durchsichtigem
  Grund (`props.TALL`: Autos, Busse, Stämme, Büsche, Tische, stehende Leute, Laternen, Poller, Hecken, Bänke, Boote …). Die Ansicht zeichnet
  sie bei Flut über das Wasser (`blitObj`). Liegen, Handtücher und Liegende sind bewusst nicht drin: Sie gehen unter.
- **Wasser** ab mittlerer Tiefe undurchsichtig (nur der Pfützenrand lässt den Boden durch), mit Schlieren aus weichem Rauschen.
- **Dachflächen**: Die aus dem Luftbild erkannten Flecken (weiß, Solar, Ziegel) waren ausgefranst. `scene._roof_rects` macht aus jedem
  Fleck ein flächengleiches Rechteck entlang der längsten Gebäudekante; Flecken unter 12 m² entfallen.
- **Fahrspuren** (`ambient._lane`): Der OSM-Straßenzug lag stellenweise neben dem gemalten Asphalt, der Versatz war nur in y statt quer
  zur Fahrtrichtung: Das Taxi fuhr mit 0,6 m Abstand über die Parkreihe. Jetzt alle 2 m auf die Asphaltmitte gezogen, quer versetzt,
  mindestens 3,1 m von geparkten Wagen.
- **Fußwege** (`ambient._free`): an Gebäuden, Pools und Wasser getrennt (zwei Wege liefen durch Gebäude).
- `export.main` schreibt die Flutkarte mit (ein voller Bake löscht `art/ibiza` vorher).

## v28 (19.12.2026): Kinderwelt, Wirtschaftshof und Parkplatz Nordost nach Orthofoto, Hotelplan und Hotelfoto

Sebi (Bildschirmfoto): „Gestaltung stimmt nicht mit echt überein, Pool ist falsch, da stehen Autos auf Gebäuden, es fehlen Details“ und
„nutze auch öffentlich zugängliche Bilder, nicht nur die Ansicht von oben“. Quellen: PNOA-Ausschnitte mit 2-m-Raster, der Hotelplan
(Nordteil: Kinderpool „E“ mit runden Buchten, Zentropia mit zwei kleinen Becken), das Foto der Kinderseite des Hotels (Holzdeck, weiße
Pergola mit Holzlamellen, Kunstrasen, blaue Liegen, Fischrutsche) und deren Text (Kinderbecken mit Rutschen, Spielplatz, Trampoline, Kinderbar).

- Die Lage der OSM-Umrisse stimmt (über das Orthofoto gelegt). Falsch waren: der eckige Kinderpool, zwei früher ergänzte Großbauten
  („Spa, Trakt 2“, „Junior Club“), die es nicht gibt, und zwei Parkreihen quer zur echten Richtung, die über Gebäude 367057363 liefen.
- Neu: Kinderpool als zwei runde Buchten mit Holzdeck-Ring (`_lobes`), zwei rundliche Spa-Becken, Schuppenzeile, Flachbau, Häuserzeilen,
  graue Flachdächer (Stil `grau`), Spielplatzdächer gelb/blau als Rechtecke, grünes Schattennetz, runde Terrasse mit Mauer, Kunstrasen.
  Parkplatz: drei lange Bänder (West, Mitte doppelt, Ost) und drei kurze Reihen, alle aus dem Orthofoto.
- Nicht belegt und deshalb nicht eingezeichnet: Lage der Pergola, der Trampoline und der Kinderbar; die vielen kleinen Dächer des
  Wirtschaftshofs sind zu Zeilen zusammengefasst.
- **Teil-Bake**: `python tools/ibiza/export.py part X0 Y0 X1 Y1` (Meter) rechnet nur die berührten 1024er-Blöcke, ihre Eltern in der
  Pyramide, die Flutkarte und die Spieldaten neu (hier 6 Blöcke in 4 Minuten statt 40 für alles). Innenräume bleiben unberührt.

## v29 (19.12.2026): Zentropia außen und Il Palazzo nach den Außenpanoramen der Rundgänge

Sebi: „warum sind da 2 Außenpools … Die Wasserbecken in der Nähe vom Il Palazzo fehlen … arbeite mit Fotos, nicht nur mit Maps“.
Neue Quelle: Die Matterport-Rundgänge von Spa (`YnXr3tVjmTP`) und Il Palazzo (`EbUJ4DxKZZy`) enthalten **Außen-Rundumbilder**
(Vorschauleiste, Kacheln mit „360“ bzw. die beiden Pool-Bilder). Dazu die Hotelfotos `spa/…Spa2.jpg` und `tony-go-shack/…`.

- **Zentropia außen**: ein einziges geschwungenes Becken um eine Deck-Halbinsel (Schwanenhälse, Wasserfall, weiße Sprudelliegen),
  Travertin-Deck, braune Wellenliegen, graubraune Schirme, weißes Himmelbett, weißes Kabinenhaus mit vier Türen (= OSM 367057353),
  Schilfzaun mit den Flutlichtmasten der Tennisplätze dahinter (= Norden). Lage im Orthofoto: obere Bucht, Engstelle, unteres Becken.
  Die Blickrichtungen der Panoramen passen dazu (Kamera an der Westwand des Ziegeldach-Gebäudes, Kabinen im Westen).
- **Il Palazzo außen**: zwei dunkelrote Holzpergolen mit weißen Stühlen und graublauen Gedecken, Hecke im Westen, niedrige
  Natursteinmauer zur Wiese, roter Klinkerweg mit Rondell um einen Baum, Bank, Steinvase auf Sockel (Lage geschätzt), im Hintergrund
  das Zentropia-Schild und ein Torbogen „Children's Area“ (nicht eingezeichnet, Lage unklar).
- **Kinderbecken**: Umgebung aus lachsroten Terrakotta-Fliesen (Hotelfoto), nicht Holzdeck.
- **v30**: Sebi hat die hellblauen Flächen als die Wasserbecken bestätigt („ich glaube, das sind sie ja“). Eingezeichnet als zwei
  Becken mit gepflastertem Steg dazwischen (`EXTRA_POOLS` p3, p4, `swim=False`: keine Schwimmer). Form nur aus dem Orthofoto, kein Foto vom
  Boden. Dabei allgemein: kein Baum oder Busch mehr in einem Becken (`props._trees`).
- **Frühere Notiz**: Zwischen Ziegeldach und La Doña liegen im Orthofoto zwei hellblaue Flächen (etwa −10…8 / −180…−171). Ob das die von Sebi
  gemeinten „Wasserbecken bei Il Palazzo“ sind oder ein hellblaues Flachdach, zeigt kein Foto; nicht eingezeichnet, bei Sebi nachgefragt.

## v30 (20.12.2026): Sebis Türen, Unwetter realistischer und flüssiger

- **Türen aus dem Tür-Editor** (`doors_user.json`): Salinas Lobby Bar (zusätzlicher Lobby-Eingang, innen neue Tür `Y` an der Westwand
  der Salinas-Halle), Xtra Time und La Doña · Il Palazzo an Sebis Feldern, die alte La-Doña-Tür entfällt („Sollweg“ = soll weg).
  Regel geändert: Eine eigene Tür ersetzt die automatische Tür desselben Raums nur, wenn die näher als 12 Felder liegt.
- **Pools laufen mit über** (Sebi: „warum bleiben die Pools blau“): In `flood.png` sind Pools nicht mehr fest, sondern liegen so hoch
  wie ihr Beckenrand; das Lehmwasser deckt sie zu, sobald die Umgebung geflutet ist. Meer und Salinen bleiben fest.
- **Menschen-Ebene `ppl`** (Sebi: Schwimmen und Theaterbesuch bei Unwetter „unrealistisch“): Das Grundbild ist menschenleer
  (`sprites.PEOPLE = False` beim Backen). Badende, Liegende, Stehende und das Publikum von The Stage kommen als Differenz zweier
  Objekt-Durchläufe in `ppl-<Stufe>-<x>-<y>.webp`; die Ansicht blendet sie mit dem ersten Regen aus und nach dem Ablaufen wieder ein.
  Handtücher bleiben auf den Liegen. Stehende sind deshalb nicht mehr in `obj`. Die Schwimmer des bewegten Treibens verschwinden ebenfalls.
- **Ruckeln bei Flut**: Höhe und Schlieren je Zelle werden je Flutstück einmal vorgerechnet (`prepChunk`), das Nachziehen bei steigendem
  Pegel ist nur noch ein Vergleich je Zelle; höchstens ein Stück je Bild; Abdunklung ohne `multiply`; die Qualitätsstufe fällt schon
  unter 40 Bildern je Sekunde und nimmt dann Strömungsstriche, Wolken und Regenschichten weg. Auf Sebis Handy nicht gemessen.

## v31 (22.12.2026): Ortsverzeichnis für die lebendige Welt, Räume für „verbotene Ecken“, Fitnessraum, eigenes Zimmer

Auftrag: Aus der Kulisse wird eine Welt (Figuren mit Tagesablauf, jeder Ort mit Funktion, Missionen starten am Ort). Dafür braucht es
(1) ein maschinenlesbares Verzeichnis aller Orte und Stellen, das mit der gebackenen Karte übereinstimmt, und (2) die Räume, die die Welt
braucht und die es noch nicht gab.

### Ortsverzeichnis `js/ibiza/orte.gen.js` (erzeugt, nicht von Hand ändern)

- `tools/ibiza/orte.py` schreibt es bei jedem `game.write` mit (voller Bake, `export.py part`, `export.py rooms`), einzeln mit
  `python tools/ibiza/orte.py` (4 s, `-v` nennt jede verworfene Stelle). Quelle sind dieselben Daten wie für Bild und Kollision:
  außen `props.all_props()` (jede Liege, jeder Tisch, Schirm, jedes Auto so, wie es gezeichnet ist), Becken, Sportplätze und
  Parkbuchten aus OSM/`features.py`, das Feldraster mit Türen aus `game.build`; innen die Raumpläne.
- Innen melden die Möbel ihre Stellen selbst: `room.spot(art, px, py, …)` steht in `infurn.py`/`infurn2.py` an derselben Stelle wie das
  Zeichnen (Stuhl, Hocker, Sofaplatz, Bett, Liege, Gerät …), kann also nicht auseinanderlaufen. Wanddeko mit Bedeutung (Fernseher,
  Aufzug, Küchentür, Durchreiche, Regal, Spind) liest `orte._wand` aus der Deko-Liste. Teilbereiche eines Raums stehen als
  `room.zone(id, name, art, (x0, y0, x1, y1), merkmale…)` am Plan in `rooms_*.py`.
- Aufbau: `ORTE[id] = { name, map: 'out' | Raum, rect: [x0, y0, x1, y1] (Felder, einschließlich), kind, tags, teil?, spots }`. Innen ist
  die id des Raums der ganze Raum, Teilbereiche heißen `raum.bereich` mit `teil: 'raum'`. Jede Stelle steht bei genau EINEM Ort: beim
  kleinsten Rechteck, in dem sie liegt (außen fangen drei Rahmen `garten-*` und die Strandabschnitte den Rest auf). Gebäude mit Tür
  sind außen eigene Orte `haus-<raum>` mit ihren Türen.
- Stellen sind `[x, y, …]` in Feldern (Kommazahl; Feld = abgerundet). Regel, vom Test geprüft: jede Stelle liegt höchstens ein Feld
  (Abstand zum Feldrand, auch schräg) von einem zu Fuß erreichbaren Feld. Möbel sind nicht begehbar, der Platz davor ist es. Was die
  Regel nicht erfüllt, steht nicht im Verzeichnis (geschlossene Zimmer, Boote auf dem Meer, die hinteren Köpfe der drei kleinen Säle).
- Arten: `sitz [x, y(, reihe)]`, `tisch`, `theke` (Hocker bzw. Stehplatz vor einem Tresen), `personal [x, y, rolle]` (hinter Theke oder
  Station; bei rundum geschlossenen Bars an den Tresen herangezogen), `buffet [x, y, was]`, `kasse`, `liege [x, y, reihe]` (1 = erste
  Reihe am Becken bzw. am Meer, 0 = einzeln), `tagesbett`, `bett`, `belegt [x, y]` (Plätze, auf denen im Bild schon ein Gast gemalt ist
  bzw. ein Auto steht: gleiche Koordinaten wie der Platz), `tuer [x, y, ziel]` (`out:x,y` = Feld draußen), `zimmertuer [x, y, nummer,
  offen]`, `geraet [x, y, was]`, `regal`, `bildschirm`, `becken`, `einstieg`, `dusche`, `wc`, `minibar`, `safe`, `balkon`, `aufzug`, `spind`,
  `durchreiche`, `kuechentuer`, `buehne`, `schirm`, `handtuch`, `parkplatz`, `halt`, `bus`, `boot`, `feld`, `bahn`, `treff`, `verkauf`,
  `katze`, `gecko`, `moewe`, `muelleimer`, `turm`, `aussicht`.
- `ORTE_STAND` = Prüfsumme je Karte (FNV-1a über das Feldraster). `test/ibiza.test.mjs` rechnet sie aus `js/quest/ibiza.js` nach und
  schlägt an, wenn das Verzeichnis älter ist als die Karte.
- Stand: 348 Orte (70 außen, 27 Räume, 251 Teilbereiche, davon 128 Zimmer), rund 10 650 Stellen.
- Rechnerisch gesetzt, nicht gezeichnet: Pooleinstiege (die vier äußersten Randpunkte je Becken, Leitern gibt es im Bild nicht),
  Treffpunkte (Mitte von Plätzen und Zufahrten), Haltepunkte der Strandverkäufer (alle 28 m, 9 m vor der Wasserlinie).
- **Ausgedacht:** die festen Plätze der Tiere (`KATZEN`, `MOEWEN` in `orte.py`, Geckos an jeder Laterne und an den Klimageräten). Tiere
  stehen in keiner Quelle; gewählt sind Stellen, die es auf der Karte gibt (Tonnen im Lieferhof, Schuppenzeile, Terrassen, Turm, Boote).
- (Bis v31 waren Gäste und Personal ins Bild gemalt; seit v32 sind sie Statisten. `belegt` nennt weiter ihre Plätze.)

### Neue Räume und Stellen (27 Innenkarten, 29 Türen)

| Was | Belegt durch | Ausgedacht |
| --- | --- | --- |
| **Fitnessraum** `gym` (`rooms_d.py`), Tür „Gym“ führt jetzt hierher statt ins Zentropia | Lage und Umriss: Hotelplan Nr. 10 „Gimnasio“, OSM 367057349, Orthofoto (Riegel 15,6 × 4,5 m, Anbau 6 × 4,6 m); „Fully equipped gym“, Cardio und Kraft: Hotelseite | welche Geräte wo stehen (kein Rundgang, kein Foto von innen) |
| **Personalbereich** `personal`: Küche hinter La Sal, Spülküche, Anlieferung, Personalgang, Wäscherei, Personalraum, Gepäckraum mit Fundbüro, Treppe aufs Dach | nur die Anschlüsse: Schwingtüren in der Rückwand von La Sal (Rundgang), Lieferhof an der Nordseite (Orthofoto), Dachhaus (Orthofoto), Gepäckaufbewahrung (Datenblatt) | **alles Übrige**: Aufteilung, Größe, Einrichtung; die Tür „Nur für Personal“ rechts der Rezeption |
| **Dach der Lobby** `dach-lobby`, nur über die Treppe im Personalbereich | Orthofoto (gedreht, Raster 2,5 m): Kiesdach 37 × 35 m, Wartungsstreifen mit Klimageräten, 28 Lüfterhauben an den abgelesenen Stellen, Lichthof, Schüssel, Glas-/Solardach der Halle | dass man durch das Dachhaus hinaufkommt; die Karte ist um 90° gedreht und unten um 3 Felder gekürzt (Ausgang muss in der Südwand liegen) |
| **Lieferhof** außen: 6 Container, 4 Paletten, Lieferwagen, Tür in den Personalbereich (Feld 67/42 über `features.DOORS`: die automatische Regel sucht südlich einer Wand, der Hof liegt nördlich); drei falsche Sonnenschirme mit Liegen entfernt | Orthofoto: Hof nördlich des Hauses mit Zufahrt vom Parkplatz, Reihe an der Grenze, Lagerfläche; die „Schirme“ waren weiße Tanks und Dachaufbauten | was genau dort steht (bei 12 cm je Pixel nicht zu erkennen) |
| **Zentropia**: Umkleide mit Duschen, Sauna, Dampfbad am Ostflur | Hotelseite Spa: „Sauna & Turkish bath“ | Lage im Haus und Einrichtung (im Rundgang nicht zu sehen) |
| **Zimmer**: Schrank mit Safe am Eingang, Minibar im Sideboard, Zimmernummern (Nord ungerade, Süd gerade, Schilder im Flur korrigiert) | Hotelseite: „minibar, safe“ in allen Kategorien | wo im Zimmer; die Nummern |
| **Eigenes Zimmer** = Zimmer 3102 (Flügel 3000, Erdgeschoss, Terrasse zum Pool Palace): immer offen, niemand gemalt, Minibar sichtbar, Merkmal `eigenes-zimmer` | Zimmergrundriss wie alle (Rundgang Deluxe) | welches Zimmer es ist |
| **Wassersport** am Strand: zwei Tretboote auf dem Sand bei den Kajaks | Hotelseite: „non-motorised water sports“ | Lage; im Orthofoto ist keine Station zu sehen |
| **First** und **Wine** als zwei Bereiche (`first-wine.first`, `.wine`), geteilt am Mittelgang | Rundgang: ein Restaurant, eine Theke, Mittelgang zwischen den Zelten | welche Seite wie heißt |
| **Fundbüro**: `lobby-palace.rezeption` trägt das Merkmal `fundbuero` (Ausgabe am Tresen), das Lager ist `personal.fundbuero` | Rezeption, Gepäckaufbewahrung (Datenblatt) | das Fundbüro als Raum |
| Duschen am Zentropia-Außenbecken (4 Stellen am Kabinenhaus) | Rundgang: „weißer Kubus mit 4 Duschnischen“ | welche Seite |

### Fehler, die dabei auffielen und behoben sind

- **Il Palazzo war nicht betretbar:** In `dona_palazzo` hatte die Mauer des großen Raums die Spalte 44 und die Zeile 31 überschrieben;
  großer Raum, Flur und beide Nebenräume lagen hinter einer Wand. Jetzt offen (20 Tische mehr erreichbar).
- **Kongress:** Die Stuhlblöcke in Es Vedrà waren massive Möbel, innen kam man an keinen Stuhl. Jetzt begehbar wie im Freilichttheater.
- **Notausgang-Schild:** hing in Räumen mit Seitentür an der letzten Seitentür statt am Ausgang (`inroom.py`, Schleifenvariable).
- **Baumkronen wechselten bei jedem Bake die Form:** `sprites.crown` würfelte mit `hash(kind)`, und das ist in Python je Prozess
  anders. Ein voller Bake änderte deshalb rund 110 Stücke der Ebene `top`, ein Teil-Bake passte an den Blockgrenzen nicht zum Rest.
  Jetzt `zlib.crc32`: Derselbe Stand backt bitgleich (geprüft: Block nach dem vollen Bake noch einmal einzeln gebacken, kein
  Unterschied). Dieser Commit enthält deshalb einmalig alle Kronen-Stücke neu.
- `export.py rooms <id> …` backt einzelne Innenräume (24 s statt 6,5 min für alle). Ein voller Bake dauert hier rund 20 min.

### Geprüft und offen

- Angesehen (Render mit darübergelegten Orten und Stellen, Skripte im Scratchpad): Pool Palace mit Bossa, The Stage mit Gavina,
  Nassau-Strand, Kinderwelt/Parkplatz/Kreisel, Lieferhof (neben dem Orthofoto), Wassersport; innen Lobby, La Sal, La Doña · Il Palazzo,
  Zentropia, Xtra Time, First Wine, Flügel 3000, Fitnessraum, Personalbereich, Dach.
- Nicht einzeln angesehen: die übrigen 7 Flügel, Sa Prunera, Kongress, Kinderclub, Shops, Portofino, Savina, die drei Strandclubs
  (nur Zahlen und Tests), Pool Ovalada, Pool White Island, Sportplätze, Minigolf.
- Auf dem Hotelplan, aber nicht auf der Karte: Handtuchausgabe (Plan „3“, am Pool Palace und bei Olivera), Toiletten („4“), Courtesy
  Rooms („5“), Business Corner („6“), Travel-Club-Schalter („7“, „8“), Aussichtspunkt „U“, POP Fitness Area „M“. Baby, Kids und Junior
  Club sind laut Plan drei einzelne Häuser (F, G, H), auf der Karte eine Innenkarte. Gavina und Toni Go's Shack haben keinen
  gezeichneten Tresen (Gavina: gerader Tresen mit 8 Hockern laut Foto), also keine Thekenplätze. Bühnenhaus von The Stage fehlt.
- Die drei kleinen Kongress-Säle sind hinter dem U-Tisch nicht begehbar (Flipchart, Fernseher dort stehen nicht im Verzeichnis).
- `README.md` nannte noch 24 Innenkarten und 27 Türschilder: beim Zusammenführen mit dem Welt-Rahmen nachgezogen (27 Innenkarten, 29 Türen).
- Der Welt-Rahmen benutzt das Verzeichnis so, wie es hier steht (`docs/ibiza-welt.md`, Abschnitt „Ortsverzeichnis“): Ein Raum sammelt die
  Stellen seiner Teilbereiche, `belegt` hält Figuren und Gruppe von gemalten Gästen fern, `kind` und `tags` tragen Regeln für viele
  Orte (`kind:zimmer`, `tag:verboten`), das eigene Zimmer ist `wing-3000.zimmer-3102`. An der gebackenen Karte wurde dafür nichts geändert.

## v32 (23.12.2026): Menschenleer gebacken, die Leute zeichnet das Spiel

- **Warum:** Gemalte Gäste saßen rund um die Uhr da, auch in geschlossenen Lokalen, bei Regen und nachts.
- **Ein Haken:** Jede Stelle, die einen Menschen malt, fragt `sprites.mensch(d, art, x, y, …)` (`infurn.person`, `sprites.lying`, `sprites.person`,
  Schwimmer, Publikum, Liege, Massage, Hantelbank, Gitterbett). `sprites.PEOPLE = False` beim Backen (außen und innen), `True` nur noch in
  den Kontrollbildern (`bake.py view`, `rooms.py`). Wer eine neue Stelle baut, muss durch den Haken, sonst sitzt der Gast fest im Bild.
- **`leute.py`** (bei jedem `game.write`, einzeln `python tools/ibiza/leute.py`, 40 s) läuft mit `sprites.REC` einmal durch alle Objekte und Räume
  und schreibt `js/quest/ibiza-leute.gen.js` (3.086 Personen, 192 KB): Lage, Aussehen, Ort, Platz, Helligkeit am Platz und eine Maske, was das
  Möbel davor verdeckt. Die Maske entsteht, indem jede Person statt ihres Bilds eine Marke setzt; was am Ende keine mehr ist, liegt darüber.
  Steht ein `belegt`-Platz ohne Person im Verzeichnis, meldet es das Skript.
- **Ebene `ppl` entfällt**, außen wie in den Flutfassungen (`innen_flut.py`). Außen änderte sich sonst kein Stück, es musste nicht neu gebacken werden.
  Innenräume: alle neu (5,5 min). Differenz je Raum gegen v31: 0 geänderte Bildpunkte außerhalb der Personen, Deck-Ebene bitgleich.
  Statisten über das neue Bild gelegt: innen 0 bis 7 % der Personen-Bildpunkte anders als vorher (Lokale unter 0,5 %), Liegende draußen an den Kanten.
- Das Publikum von The Stage sitzt seitdem nach Reihe und Stuhl gewürfelt (vorher nach der Lage im Backfenster), gleiche Dichte.
- Bleiben im Bild: Möbel, Handtücher, Autos, Gedecke, die Maskottchen-Figur im Kinderclub.
- Nach Änderungen an Lobby, Personalbereich oder Flügel 3000 weiter `python art/ibiza-welt/missionen/regen/innen_flut.py`.

## v33 (24.12.2026): Ohne Sonnenschirme gebacken, die zeichnet das Spiel

- **Warum:** Die 662 Schirme standen Tag und Nacht offen, auch bei Regen und Sturm. Jetzt gehen sie morgens in einer Welle um jedes Becken auf und abends zu.
- **Haken:** `sprites.SCHIRME = False` beim Backen außen (`export._block`): `props.py` lässt dann `parasol` und seinen Schatten weg. `True` nur noch in den
  Kontrollbildern (`bake.py view`).
- **`schirme.py`** (bei jedem `game.write`, einzeln `python tools/ibiza/schirme.py`) schreibt `js/ibiza/bild/schirme.gen.js`: Fuß in Bildpunkten, Radius, Drehung,
  Art. Gezeichnet wird in `js/ibiza/bild/schirme.js`, die offenen nach demselben Verfahren wie `sprites.parasol`.
- Neu gebacken: alle 49 Blöcke außen, Bake `c1d29ea6` → `a61a391d`. Geändert haben sich nur Bildpunkte rings um Schirme (base 101.081, top 471.731, außerhalb 0),
  `obj` ist bitgleich. 24 Stücke der Ebene `top` enthielten nur Schirme und entfallen. Innenräume und Flutkarte unverändert.
- Übersichtskarte und Hotelplan zeigen die gröbste Stufe des Bakes, dort sind keine Schirme mehr zu sehen.
