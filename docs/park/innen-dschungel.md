# Park-Welt, Stufe 8: Innenräume der Gruppe Dschungelabenteuer

Neun gebackene Räume von oben, 1 Feld = 1,28 m. Quelle für Lage, Umriss, Türfeld und Treppen: `tools/park/data/imaginelane-karte.json`; für Inhalt: Detailbuch C8 bis C11, D, E, G
und die Innenaufteilung des Auftrags (`PARK.innen`). **Alle Grundrisse sind erfunden** (die JSON enthält keine Raumpläne).

## Dateien

| Datei | Inhalt |
|---|---|
| `tools/park/innen_dschungel.py` | sieben kleine Räume, Verzeichnis (`build`, `WELT`, `ART`); `python tools/park/innen_dschungel.py [karte …]` backt alle oder die genannten Karten (nur so, nicht über `zusatz.py park raum`: siehe Verborgene Türen) |
| `tools/park/innen_dschungel_pyramide.py` | Pyramide (Erdgeschoss) und Katakomben; `Bild.teil()` setzt den Plan aus Zeichenbildern mit je eigener Legende zusammen |
| `tools/park/innen_dschungel_bau.py` | `Bau` (Umriss, Türfeld, Treppen, Mittellinien in lokalen Feldern), `Grund` (Raster), `ParkRoom` (Ausgang an jeder Wand) |
| `tools/park/moebel_dschungel.py`, `…2.py`, `…3.py` | Böden, Wände, Möbel: Tempel, Pflanzen, Küche, Medizin; Bahnen und Szenen; Pyramide (Shop, Grabkanal, verborgene Türen) |
| `test/park/innen-dschungel.test.mjs` | fünfzehn Prüfungen gegen JSON und Detailbuch |

`tools/ibiza/*` ist unverändert; der Baukasten wird importiert, neue Böden und Wandstile tragen sich beim Import in seine Tabellen ein. Mehrere Karten gleichzeitig backen geht erst,
wenn sie in den beiden `index.js` schon stehen (der erste Lauf schreibt dort).

## Lage

Feld (i, j) = Außenfeld (x0 + i, y0 + j) des `rechteck` der JSON, auch im Untergeschoss. Die äußerste Feldreihe im Umriss ist Wand. Bei gedrehten Bauten bleiben dadurch wenige
Bodenfelder (Information 56, Station Schweber 72, mit Möbeln). Der Ausgang sitzt in der Wand, die dem Türfeld am nächsten liegt.

| Karte | Felder | Bereiche (`<karte>.<bereich>`) | Türen (Feld auf der Karte) |
|---|---|---|---|
| `park-pyramide` | 50 × 50 | vorhalle, westgang, ostgang, galerie, tempelsaal, empfang, abholung, kueche, spuelkueche, tempelwaechter, regalwand, grabkammern (Bahnsteig), fackelgang, handwerker, waage, schatzkammer, waechter, sandflucht, sonnenaufgang, grabkanal, grabkanal-gang, grabkanal-einstieg, grabkanal-ausstieg, bootslift, fotodruck, personal | Ausgang 1,41 · Eingang Grabkanal 1,46 (`back`) · Treppe `park-gaenge` 21,39 · Regal `park-u-herz-der-pyramide` 28,13 · Steinwand `park-u-grabkammer` 10,45 · Scheintür `park-pyramide-ug` 17,35 |
| `park-pyramide-ug` | 50 × 50 (Räume 14 × 15) | katakomben, bar, grabnischen, abholung | Treppe hinauf 17,33 (`back`) |
| `park-inka-station` | 33 × 13 | eingang, heiligtum, bruecke, wartegang, einstieg, ausstieg, fotodruck, personal | Ausgang 16,12 · Treppe 15,6 |
| `park-familien-station` | 24 × 9 | wartebereich, einstieg, ausstieg, gleis, technik | Ausgang 13,8 · Treppe 11,0 |
| `park-schweber-station` | 14 × 15 | wartebereich, einstieg, ausstieg, antrieb | Ausgang 2,9 |
| `park-dschungelcamp` | 18 × 16 | eingang, grillstation, buffet, gastraum, kueche, spuelkueche | Ausgang 3,2 · Treppe 2,6 |
| `park-expeditionscafe` | 15 × 14 | kueche, theke, gastraum | Ausgang 8,11 |
| `park-info-ds` | 14 × 13 | information, kinderwarteraum, erste-hilfe | Ausgang 9,3 |
| `park-medizin-2` | 16 × 15 | anmeldung, bereitschaft, behandlung, ruheraum | Ausgang 6,3 |

Die Türen zu `park-u-herz-der-pyramide` und `park-u-grabkammer` (Paket Unterkünfte) liegen direkt über den Feldern 28,14 und 10,46, auf die deren `welt.tuer` zeigt.

## Verborgene Türen

Regal (28,13), Scheintür (17,35) und Steinwand (10,45) der Pyramide tragen im Spiel kein goldenes Türschild: Ihr Legendeneintrag hat `gross: 0.01` (Bildgröße des Schilds in Pixeln, `drawLegendObj` in
`js/quest/view.js`). Antippen und Hindurchgehen bleiben. `zusatz.py` kennt das Feld für Räume nicht, `innen_dschungel.py` setzt es beim Bauen (`VERBORGEN`); wer mit `zusatz.py park raum` backt, bekommt die Schilder zurück, und
der Test „Verborgene Türen“ schlägt an. Der Rahmen malt an jeder Tür einen Schatten von 24 × 6 Pixeln, der hier am Fuß der Wand liegen bleibt.

## Bauregeln, die beim Rendern geprüft werden (`innen_dschungel_bau.ParkRoom`)

Kein Sitzplatz im Schaft einer Säule (`M.saeule` merkt sich ihre Felder); eine zwei Reihen hohe Wandfläche besteht aus einem Stoff (`#` übernimmt den Stil der anderen Reihe).
`M.offene_seiten(raum, felder)` macht Außenwände zu Aussicht mit Bambusgeländer (Dschungelcamp mit Dachtraufe, Schweber ohne), `M2.gondelkante` malt die offene Kante des Schwebers mit Schwingtoren und Trittbrett.

## Stellen für andere Pakete

Neben den Arten aus `tools/ibiza/orte.py`: `einstieg` und `ausstieg` [x, y, Reihe] (Schweber: vier Stellen, zwei je Reihe), `strecke` [x, y, Nummer, Höhe in m(, Fahrt)] (Inka, Familienachterbahn, Schweber: Mittellinie der JSON;
Grabkammern und Wildwasserbahn: erfundene Fahrlinie, Fahrt = `grabkammern` | `wildwasserbahn`), `schlange` [x, y, Platz(, wofür)], `abholung`, `aufzug` „waren“, `muell` „schleuse“, `kuehlzelle`,
`kulissentuer`, `figur` (mechanische Figuren der Szenen), `schacht` „bootslift“, `ausgabe` (Kostenloses am Infopunkt: `pflaster`, `sonnencreme`, `ladekabel`, `regenponcho` am Spender, `snacks` im Kinderwarteraum), `feuer`, `statue`, `sarkophag`, `verkauf` „foto“.
Von `strecke` stehen nur Punkte im Verzeichnis, die an ein begehbares Feld grenzen; die ganze Linie steht in der JSON (`bahnen`).

Personalbereiche tragen das Merkmal `personal`, nicht `verboten`: `test/ibiza-welt/entdecken-ecken.test.mjs` verlangt für jeden Ort mit `verboten` eine Wache des Hotels.

## Zählungen

Tempelsaal 180 Sitzplätze (37 Vierertische, zwei Tafeln zu 16), Tempelbar 24 (15 Sitze, 9 Hocker), Dschungelcamp 26, Expeditionscafé 15. Zug der Inka 7 Reihen zu 4, Forscherzug 5 Loren zu 4,
Wagen der Grabkammern 14, Boot 10, Gondel 4. Medizinische Station 2: zwei Betten, eine Liege, eine Trage; Information: eine Liege. Das Detailbuch nennt nur für den Tempelsaal eine Platzzahl.

## Abweichungen und Grenzen

- Schweber: Die Mittellinie der JSON liegt an der nördlichen Gondel 0,4 Felder außerhalb des Umrisses (0,6 neben dem letzten Bodenfeld), an der südlichen 0,4 Felder innerhalb. Die Gondeln laufen deshalb an der Ostkante entlang, nicht mitten durch das Deck;
  Einstieg (10,5 bis 10,6) und Ausstieg (11,8 bis 11,9) sind offene Kanten.
- Dschungelcamp: Offen ist der Gastraum ringsum; die Küche behält Wände.
- Zweiter Eingang der Pyramide (1,46): Die JSON hat außen nur ein Türfeld (330, 163). Die zweite Tür führt mit `back` ebenfalls dorthin; das Außenfeld neben ihr ist (329, 168).
- Shop: innen 26,9 × 19,2 m statt 26 × 16 m, damit seine Südwand mit der des Tempelsaals an der Galerie fluchtet.
- Bootslift: Der Schacht steht bei Feld 24 bis 27, 32 bis 35, südlich der Mitte; dort ist die Pyramide rechnerisch 25 m hoch, die Spitze (40 m) liegt neun Felder nördlich. Die Fahrt vom Schacht zur Spitze und der Sturz über die
  Fassade sind keine Innenräume.
- Tempelbar: ein Zugang. Eine zweite Tür in die Servicegänge fehlt (die JSON nennt für die Pyramide nur die Treppe 21,39 im Erdgeschoss).
- Expeditionscafé, Tempelbar: Küche bzw. Schankraum haben Warenaufzug, Kühlzelle, Spüle und Müllschleuse in der Rückwand statt in eigenen Räumen; der Umriss gibt nicht mehr her.
- Speisekarten, Preise, Öffnungszeiten, Reservierung und Dresscode stehen nicht in den Karten, nur als Merkmale der Orte (`reservierung`, `dresscode`, `abends`).

## Offen beim Zusammenführen

`test/ibiza-welt/zusatzkarten.test.mjs`, erste Prüfung, schlägt an, solange `park`, `park-gaenge`, `park-u-herz-der-pyramide` und `park-u-grabkammer` fehlen: „park-pyramide: welt.tuer zeigt auf kein
begehbares Feld“, danach „Tür ^ führt nach park-gaenge, die Karte gibt es nicht“ und ebenso für die beiden Unterkünfte.
