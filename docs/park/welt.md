# Park-Welt („Imaginelane“): Arbeitsanweisung für die Pakete

Die zweite offene Welt, Februar 2027. Sie läuft in derselben Laufzeit wie die Ibiza-Welt (`js/ibiza/*.js`) und bringt eine eigene Füllung mit
(`js/park/`). Wer diese Datei und `docs/ibiza-welt.md` liest, kann ein Paket bauen: Dort stehen alle Bausteine (Bedingung, Wirkung, Figuren, Punkte, Orte,
Karten, Dinge, Sammlungen, Aktivitäten, Schlangen, Fahrzeuge, Wachen, Bildschirme, Ereignisse), hier steht, was im Park anders ist.
Entwurf mit Begründungen: `docs/park/rahmen-entwurf.md`. Weicht der Code davon ab, gilt der Code; die Abweichungen stehen unten.

Inhalt: Regeln · Aufbau · Weltregeln · Grundpaket · Haken der zweiten Welt · Feste Kennungen · Pakete · Wem welche Datei gehört · Prüfpflichten · Starten
und Stellen · Brücke zur Simulation · Übergabe · Offen.

## Regeln

Es gelten alle Regeln aus `docs/ibiza-welt.md` („Regeln“). Dazu:

- **Der Park ist eine Überraschung.** Vor dem 1.2.2027 zeigt das Spiel nirgends etwas davon: kein Banner, kein Laufband, kein Erfolg, kein Event-Screen, kein
  Charter-Ziel. Der einzige Weg vorher ist der Knopf „Project Stealth“ im Debug-Menü, ohne Parknamen, ohne Hinweis, mit neutraler Ladetafel. In `index.html`
  stehen nur die Adressen der Stylesheets (`css/park/…`). `test/park/einstieg.test.mjs` prüft das. Ein Paket meldet nichts außerhalb der Welt: kein `emit` an die
  Monate, kein Eintrag in `js/jahr/`, `js/screens.js`, `js/map.js`. Ordner und Commit-Texte dürfen den Park nennen.
- **Name.** „Imaginelane“ steht am Tor, wenn die Familie den Park gewinnt. Nach der Übernahme tauft Christian ihn „Rütherland“. Welten und Orte behalten ihre
  Namen. Texte schreiben den Namen nie fest hinein, sie fragen den Merker: `k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane')`.
  Denselben Merker liest `js/jahr/park.js` für Banner, Event-Screen und Charter-Ziel. Gesetzt wird er nur vom Paket `eigentuemer`.
- **Keine Marken**, auch keine verfremdeten: keine Freizeitparks, Filmreihen, Bahnhersteller, Getränke, Funkgeräte. `pruefePaket` liest jeden
  festen Text des Pakets, der Tageslauf in `rahmen.test.mjs` die Blätter, die Leiste und die Meldungen eines Tages; beide schlagen bei den Namen in `MARKEN` an (`test/park/hilfe.mjs`, dazu die Liste aus `test/welt-hilfe.mjs`).
  Was dort nicht steht, findet kein Test.
- **Echte Gesichter** nur für die fünf Rüthers, Moshe und Maita. Personal, Gäste, Stefan, die Rubberts, Jörg, Jana, Finn werden gezeichnet.
- **Jeder Spieler führt seinen eigenen Park.** Stände werden nicht geteilt, der Vergleich läuft über die Rangliste. Online-Arten hängt der Park noch nicht ein.
- **Weiche Simulation.** Der Park läuft immer weiter: kein Bankrott, keine Schließung, keine verlorene Partie. Wer nichts entscheidet, bekommt den Stellvertreter.
- **Februar 2027 läuft der Park mit vollen Gästen.** Karneval 2027 ist gestrichen, der Monat gehört dem Park allein.
- Zahlen aus Auftrag und Detailbuch stehen in `js/park/daten.gen.js` (`PARK`). Niemand tippt eine ab.
- Kein Paket lädt `js/ibiza/index.js` oder etwas aus einem Paketordner der Ibiza-Welt (`js/ibiza/<paket>/`). Erlaubt sind die Rahmendateien `js/ibiza/*.js` und
  `js/ibiza/bild/`. `test/park/rahmen.test.mjs` liest dazu jeden Import unter `js/park/`.

## Aufbau

| Datei | Was |
|---|---|
| `js/park/index.js` | Füllung: `WELT`, `PAKETE`, `ORTE`, `ZUSATZKARTEN`, `FREI` und alles aus `../ibiza/kern.js`. Hängt mit `installPaket` ein, ruft `setWelt(WELT)`, leert `SCHICHTEN` |
| `js/park/basis.js` | Grundpaket `basis`; dazu drei Bildschichten: Weltschild der Toiletten, Verstecke (Bilder der getarnten Türen), Lichtfuge an Regal und Steinwand der Pyramide |
| `js/park/personal.js` | Posten in den Personalbereichen (Figuren und Wachen des Grundpakets) |
| `js/park/simwelt.js` | Brücke zur Simulation, eingehängt als Paket `sim` |
| `js/park/sim/` | Simulation: Vertrag `docs/park/sim.md`; `index.js` setzt die Module zusammen |
| `js/park/daten.gen.js` | alle Tabellen (`PARK`), erzeugt |
| `js/park/karten/`, `js/park/orte/` | je Karte `<id>.gen.js` und zwei Zeilen im Verzeichnis `index.js` (`docs/park/karten-umzug.md`) |
| `js/park/<paket>/index.js` | ein Inhalts-Paket, `export default { id: '<paket>', … }` |

**Zwei Füllungen, ein Prozess: nie.** `js/ibiza/index.js` und `js/park/index.js` hängen beide `basis` ein, das zweite Laden wirft. Eine Testdatei lädt genau eine
Welt. Die Geschichte wechselt die Welt über einen Neustart der Seite (`js/app.js`).

**Drei Dinge gehen im Park-Paket anders als auf Ibiza:**

- **Vorlauf:** `vorlauf: k => true, solange noch etwas fehlt` rechnet ein Stück, bevor eine Karte erscheint (`js/app.js` `ibizaAn`, hinter der Ladetafel). Nur `sim` hat einen.
- **Bildschichten** stehen im Paket: `schichten: [{ … }]` in der Form aus `js/ibiza/bild/index.js` (`takt`, `figuren`, `kronen`, `blick`). `js/park/index.js` hängt sie in
  Paketreihenfolge ein.
- `quest` (eigene Missionen) und `online` (geteilte Arten) sind noch nicht angeschlossen. `js/park/index.js` wirft, wenn ein Paket sie mitbringt, damit sie nicht still fehlen.

Der Stand liegt in `save.park`, in derselben Form wie `save.ibiza` (`neuerStand()` in `js/ibiza/kern.js`). Beide Stände wissen nichts voneinander.

## Weltregeln

`WELT` in `js/park/index.js`. Was dort nicht steht, gilt wie auf Ibiza.

| Feld | Wert im Park |
|---|---|
| `phasen` | Namen zu den Kennungen: `frueh` Früher Morgen, `fruehstueck` Morgen, `pool` Vormittag, `mittag` Mittag, `siesta` Nachmittag, `nachmittag` Später Nachmittag, `abendessen` Abend, `show` Feierabend, `nacht` Nacht, `tief` Tiefe Nacht. In Bedingungen stehen die **Kennungen** (`phase: 'pool'`) |
| `fern` | `park-lounge` (Frankfurt): Durchsagen des Parks hört man dort nicht |
| `mahlzeiten`, `themenOrt` | keine: Restaurants kommen mit `karten` und Öffnungszeiten aus dem Paket `kueche` |
| `wetter` | Eigener Februar-Plan nach der Urlaubsuhr (`js/park/wetter.js`), für beide Spieler gleich: je Woche ein Gewittertag, drei schöne Tage, dazu Regen und Schnee. Nie Hochwasser. Bedingungen: `schoen`, `klar`, `regen`, `nass`, `gewitter`, dazu `schnee` (es fällt) und `frost` (Nebel am Morgen); bei beiden bleibt `schoen` wahr. `flut` und `nachflut` treten nie ein. In `l.wetter` stehen außerdem `faellt`, `decke`, `nebel` (0 bis 1), `gewitterKm` und `name` |
| `festwetter` | Von Hand zu stellen: `schnee`, `frost`, `gewitter`, zusätzlich zu den Lagen von Ibiza |
| `gewitter` | Beginn, fünf Akte, Einschlagziele und Sprüche (`js/park/gewitter.js`); gerechnet und gemalt wird es von der Laufzeit |
| `licht` | Tag von 07:45 bis 17:30, Wasser leuchtet nicht als Schwimmbecken, eigene Lichtkarten (`fest`), Wald am Horizont (`horizont`). Alles zum Bild: `docs/park/bild.md` |
| `mehr`, `dichte` | Drei Knöpfe im Blatt „Mehr“ (Oberfläche ausblenden, Bildstufe, Bildschirmfoto) und die Auflösung der Bildstufe (`js/park/ansicht.js`) |
| `worte` | Tasche, Ausweis (statt Bändchen), Parkbuch, Parkplan, die Sätze zu Tageswechsel, Warten und Abreise, `ort` für die Ladetafel |
| `heisst` | Ortsschild und Plan nennen den Park „Rütherland“, sobald der Merker `eigentuemer-umbenannt` steht |

**Uhr.** Wie auf Ibiza: ein Tag von 05:30 bis 05:00, eine Urlaubsminute dauert fünf echte Sekunden. Der Park öffnet um 9 und schließt um 20 Uhr.

**Andere Öffnungszeiten.** Jahresrad und Leitung stellen sie um (Wintertraum 14 bis 22). Geschrieben wird weiter der Februar; ein Tagesplan, eine Karte, eine Schlange oder ein Termin wandert mit, wenn er `anker` trägt
(`docs/ibiza-welt.md`, „anker“). Fertige Anker und Helfer stehen in `js/park/oeffnung.js`:

| Export | Für |
|---|---|
| `PARKTAG` | Wer kommt, wenn der Park auf ist, und geht, wenn er schließt |
| `MIT_ABEND` | Dasselbe, aber zur Show um halb acht steht jeder an seinem Platz |
| `HOTELGAST`, `BIS_SCHLUSS` | Morgens nicht vor dem Öffnen; fester Anfang, Ende mit dem Park |
| `LADENTAG(id, zeiten)` | Laden oder Lokal mit eigenen Zeiten aus dem Rechenkern |
| `STANDTAG`, `mittag()` | Mobile Stände |
| `planzeit(min, anker)`, `heutezeit(min, anker)`, `imBetrieb(von, bis)`, `uhrwort(min)` | Umrechnen von Hand; Bedingung auf die geschriebene Zeit; Uhrzeit als Wort für Sätze |

`zeitenNeu` läuft jede Urlaubsminute und baut die Welt nur neu (`REG.stand`), wenn sich dadurch ein Plan ändert.

## Grundpaket

- **Größen:** `satt`, `pegel`, `laune`, `nass`, `kater`, `erholung`. Kein `sonne`, kein `fahndung`.
- **Zustände:** `hungrig`, `pappsatt`, `angeheitert`, `betrunken`, `voll`, `erholt`, `urlaubsreif`, `gutdrauf`, `mies`, `nass`, `verkatert`. Zahlen und Bildwirkung kommen aus
  `js/ibiza/basis.js`, die Texte sind eigene. Ein Zustand erklärt sich über `erklaert: 'Satz'`; der Satz am Zustand geht dem aus `js/ibiza/zustand.js` vor.
- **Dinge:** `generalschluessel`, `dosenbier`.
- **Beim ersten Betreten:** Generalschlüssel in der Tasche, Ausweis (`band`) `gold`, Merker `zimmer` = `park-hafenhotel-og5.zimmer-528` (Eigentümersuite). `'@zimmer'` in
  Ortsangaben führt dorthin.
- **Personalbereiche:** siehe „Karten, Türen, Orte“.
- **Nacht:** 40 Erholung, abzüglich 0,4 je Punkt Kater. Wer eine eigene Nachtruhe baut (`hotels`), rechnet das mit ein.
- **Nicht mitgenommen:** Sonnenbrand, Handtuch, Zimmerkarte, Fahndung samt „Aufgefallen“ bis „Versteckt“, Lichtregeln der Resort-Räume.

## Haken der zweiten Welt

Voll beschrieben in `docs/ibiza-welt.md`, „Zweite Welt: Haken“. Für Pakete zählen:

- **Türziel** `'<karte>:<x>,<y>'`: Die Tür führt auf genau dieses Feld der anderen Karte, die Gegenrichtung entsteht von selbst. `'<karte>'` führt an die passende Tür der
  Zielkarte (höchstens vier Felder daneben), `'back'` hinaus. `out` gibt es im Park nicht, die Hauptkarte heißt `park`.
- **Plan-Ebenen:** `planEbenen(karte, k)` am Paket → `[{ id: '<paket>-…', name, farbe, linien, punkte }]`, je Ebene ein Schalter unter dem Plan. `karte` ist die Karte, die der Plan
  zeigt: `'park'`, auch wenn die Gruppe in den Gängen oder in einem Haus steht. `linien` und `punkte` stehen in deren Feldern (die Gänge liegen deckungsgleich darunter). `immer: true` und `bilder` zeigen, was nur gerade steht, `planOrte(karte, k)` nennt Orte auf Zeit (docs/ibiza-welt.md).
- **Stand einer Aktivität:** `stand: k => '86 km/h · 31 m'` ersetzt die Zeile unter dem Balken.
- **Durchsage:** `k.meld.push({ art: 'text', text })` in `on.minute`; höchstens vier warten in der Reihe. Meldungen derselben Minute stehen bis zu dritt in einer Zeile,
  mit ` · ` verbunden: Ein Test sucht den Text in der Zeile (`T.e.gesagt.some(x => x.includes(text))`), nicht als ganze Zeile.
- **Nicht im Park:** `abfuehren: true` an einer Wache (führt an die Rezeption des Resorts), `STADTPAKETE`, `K.fern`.

## Feste Kennungen

Jede eigene Kennung beginnt mit `<paket>-` (Dinge, Figuren, Punkte, Karten, Aktivitäten, Schlangen, Ereignisse, Merker, Zähler, Alben). Fremde Kennungen, auf die man sich
verlassen darf:

- **Merker:** `zimmer`, `ziel-ort`, `ankunft-schritt`; einmal `ankunft-da`; `eigentuemer-umbenannt`, `eigentuemer-alarm` (`gruen`, `gelb`, `rot`), `eigentuemer-jahreszeit`,
  `eigentuemer-phase2`, `eigentuemer-roentgen`; `sim-modus` (`casual`, `simulation`; fehlt er, gilt `casual`).
- **Bahnen** (`bahnen`): `bahnen-dive`, `-mlc`, `-inka`, `-familie`, `-schweber`, `-flug`, `-eis`, `-turm`, `-rafting`, `-grotte`, `-rundfahrt`, `-grabkammern`, `-wildwasser`,
  `-nordlicht`. Die Schlange heißt wie die Bahn, die Aktivitäten `<bahn>-anstehen` und `<bahn>-fahrt`. Stopp: Ereignis `bahnen-stopp-<bahn>`. Datenform: `docs/park/rahmen-entwurf.md`,
  „Schnittstelle Bahn“.
- **Störfälle** (`sicherheit`): Ereignisse `sicherheit-kind`, `-stillstand`, `-notfall`, `-gewitter`, `-stromausfall`, `-rohrbruch`, `-kaelte`, `-gedraenge`, `-raeumung`.
- **Klassen** `.pw-<paket>-…`, **Bilder** `bild: 'park/<paket>/<name>'` = `art/park/<paket>/<name>.png`.
- **Gesperrte Paketnamen:** alle Ordner unter `js/ibiza/` (`gaeste`, `gastro`, `zimmer`, `hafen`, `stadt` …). Darum heißen die Pakete hier `besucher`, `kueche`, `hotels`,
  `hafenstadt`. Ein Test vergleicht die Namen.

### Karten, Türen, Orte

82 Karten in `js/park/karten/<id>.gen.js`, Orte in `js/park/orte/<id>.gen.js`, Bilder in `art/park/karte-<id>/` (132,9 MB, davon `park` 107,9). Kennung der Mission `ibiza-<karte>`.
1 Feld = 1,28 m, `park` und `park-gaenge` sind 560 × 560 Felder und liegen deckungsgleich übereinander, das Startfeld ist `park` 280,420. Der Service Worker lädt keine Kartenbilder vorab; die Ansicht holt nur
die Stücke, die zu sehen sind (beim Betreten 4,55 MB in 45 Abrufen, gemessen mit `tools/serve.py`, das keinen Cache erlaubt und dieselbe Datei bis zu dreimal schickt; die Hafenkneipe 0,03 MB).

| Bereich | Karten |
|---|---|
| draußen, unten | `park`, `park-gaenge` |
| Reich der Maschinen, Eingang | `park-giesshalle`, `-turbinenhalle`, `-warte-dive(-og1)`, `-warte-mlc`, `-kesselhaus(-og1)`, `-dampfkessel`, `-schornstein-lounge(-og1)`, `-premium-lounge`, `-mechanikerladen`, `-kassen`, `-info-ma`, `-medizin-1` |
| Hafenstadt | `park-markthalle`, `-hafenkneipe`, `-kapitaenskajuete(-og1)`, `-kontorhaus`, `-schiffskammer`, `-eiskiosk`, `-rafting-station`, `-schmugglergrotte`, `-leuchtturm(-og1, -gondel)`, `-info-ha(-og1)` |
| Dschungelabenteuer | `park-pyramide(-ug)`, `-inka-station`, `-familien-station`, `-schweber-station`, `-dschungelcamp`, `-expeditionscafe`, `-info-ds`, `-medizin-2` |
| Polarlichterwelt | `park-polarhalle`, `-arktisches-cafe`, `-arktisstation`, `-forschungsstation(-ug, -og1, -og2)`, `-polarimbiss`, `-info-po` |
| Hotels | `park-hafenhotel(-og1` bis `-og5)`, `park-polarhotel(-og1` bis `-og3)` |
| Unterkünfte | `park-u-wasserfall`, `-wasserfallgrotte`, `-kanalgrotte`, `-untergrundgrotte`, `-unterwasserkapsel`, `-eishoehle`, `-dschungelversteck`, `-wurzelhoehle`, `-herz-der-pyramide`, `-grabkammer`, `-maschinenkammer`, `-reserve-1`, `-reserve-2` |
| Betriebshof, Lounge | `park-zentrale(-og1, -og2)`, `-kantine`, `-werkstatt`, `-lager`, `-energie`, `-sanitaet`, `-wc` (eine Karte für alle Toiletten), `park-lounge` |

**Wie man hinkommt.** `test/park/rundgang.test.mjs` geht jeden dieser Wege mit den echten Türen aus `js/app.js`.

| Von | Nach | Wie |
|---|---|---|
| `park` | 61 Häuser, darunter 18 Toiletten | Tipp aufs Gebäude oder die Tür. Alle Toiletten führen in `park-wc`, der Ausgang dorthin, wo man hineinkam (`welt.stand.her`) |
| `park` | `park-gaenge` | 27 Kulissentüren (23 Zugänge, 4 Fahrzeuglifte). Gemalt, ohne Schild: Es zählt nur der Tipp genau auf die Tür |
| `park-gaenge` | hinauf | Treppe oder Lift. Steht darüber ein Gebäude mit Innenraum (19 von 27), kommt man in dessen Personalbereich heraus, sonst an der Kulissentür |
| Stockwerke | | Treppen und Aufzüge verbinden Feld mit Feld; der Aufzug des Eigentümers fährt vom Hafenhotel in die Suite (Tür `ohneWeg`) |
| Notausgänge | `park` | aus beiden Hotels auf das Feld davor. Sie gehen auf, die Wegsuche benutzt sie nicht (`ohneWeg`) |
| 13 Unterkünfte | | zwei Türen je Unterkunft: der versteckte Zugang (in `park`, `park-gaenge`, `park-pyramide`, `park-polarhalle`) und der Fluchtweg in die Gänge. Jede zeigt ihr Versteck: Wartungstür, Werkzeugschrank, Felsspalt … (`docs/park/innen-unterkunft.md`). Es zählt der Tipp auf das Bild oder das Türfeld |
| `park-leuchtturm` | `-og1`, `-gondel` | drinnen; die Tür draußen liegt auf 182,209 |
| `park-lounge` | `park` 280,420 | nur in diese Richtung |

**Ankunft.** Wer aus einer Tür kommt, steht höchstens zwei Schritte von ihr (`outsideAt` in `js/app.js`); ist dort kein Platz für vier, steht die Gruppe hintereinander.

Die **Wegsuche** (Türnetz, `reiseNach`) nimmt den kürzesten Weg, jede Tür zählt wie 30 Felder. Durch Gänge, Toiletten und Unterkünfte führt sie nie, nur hinein und hinaus. Zum Stellen:
`__welt.versetze({ ort: 'park-kantine' })` oder `{ karte: 'park', at: [194, 157] }`.

**Personalbereiche.** Orte mit dem Merkmal `nur-personal` (im Hafenhotel `verboten`), 74 auf 17 Karten. Rund um die Uhr steht dort jemand: an der ersten Stelle `personal` jedes Bereichs, deren Rolle in `DIENST` steht, und an jeder Stelle
`personal` mit dem dritten Wert `posten`. Wer keinen `generalschluessel` hat, wird angesprochen und zu Tür, Theke oder Empfang gebracht; der Chef wird gegrüßt. Figuren `posten-<ort>` und `posten-<ort>-nacht`
mit den Merkmalen `personal`, `posten`; Wachen `posten-<karte>`. Ablösung ist um 18 Uhr auf die Minute am selben Platz: kein Posten ist leer, keiner doppelt besetzt. Gruß, Antwort und Tätigkeit richten sich nach der Uhr (Park 9 bis 20 Uhr, Hotels und Kapitänskajüte 6 bis 23 Uhr, danach die Sätze der Nacht) und nach dem Haus. Ein neuer Bereich braucht sein Merkmal und eine solche Stelle, eine neue Karte eine Zeile in `RAUS`. `test/park/personal.test.mjs` prüft, dass auf jedem Feld
jemand hinsieht. Wer Personal an dieselbe Stelle setzt (`belegschaft`), nimmt eine andere Stelle des Bereichs; die beiden stünden sonst aufeinander.

### Verzeichnis der Orte

Die Zeichenkette vor dem Punkt ist die Karte: `park.<schlüssel>`, `park-gaenge.<raum>`, `park-<ziel>.<bereich>`. 1.387 Einträge, 13.460 Stellen. Je Karte stehen Bereiche, Arten und
Stellen in der Übergabe des Baus: `docs/park/karte.md`, `gaenge.md` und `innen-*.md`.

- **Draußen**, alle Schlüssel aus `PARK.orte`:
  - Welten: `maschinen`, `hafen`, `dschungel`, `polar`, `betrieb`.
  - Plätze: `tor`, `tor-hafen`, `tor-schlucht`, `tor-dschungel`, `tor-eis`, `tor-kohle`, `kesselplatz`, `dorfplatz`, `tempelplatz`, `hansaplatz`, `fabrikhof`, `verteilerplatz`, `heli`,
    `parkplatz`, `hotelparkplatz`, `polarparkplatz`, `personalparkplatz`.
  - Ohne Innenraum: `leuchtturm`, `hafenbecken`, `sturmbucht`, `schaltzentrale`, `hafenrundfahrt`, `tempelpfad`, `mini-fabrik`, `walzwerk`.
  - Häuser heißen wie ihre Karte ohne `park-`. Toiletten: `wc-ma` bis `wc-ma6`, `wc-ha` bis `wc-ha5`, `wc-ds` bis `wc-ds5`, `wc-po`, `wc-po2`.
  - Wege: `weg-<gasse>` und Stücke `weg-<gasse>-<n>`. Sicherheit: `notausgang-01` bis `-10`, `sammelplatz-west|nord|ost|sued`, `serviceeingang-ost|west`, `kulissentuer-<ziel>` (27).
- **Unten:** `sicherheitszentrale`, `buero`, `serverraum`, `bereitschaft-1` bis `-3`, `zentrallager`, `teillager-maschinen|hafen|dschungel|polar`, `kaeltezentrale`, `wasser`, `umkleiden`,
  `kart-depot`, `bahnwerkstatt`, `ruhe-maschinen|hafen|dschungel|polar`; dazu `zugang-<ziel>` (23), `lift-maschinen|hafen|dschungel|polar`, `kreuzung-h1` bis `-b1`,
  `gang-<welt>-<n>(-<n>)`, `brandabschnitt-01` bis `-14`, `leitung-fernwaerme|wasserkreislauf|stromring|datenring`.
- **Eigentümer:** Suite `park-hafenhotel-og5.zimmer-528`, ihre Räume `park-hafenhotel-og5.suite-*` (mit `teil` = Zimmer 528).
- **Stellen** (`spots`), auf die man sich über Karten hinweg verlassen kann: `tuer`, `treff`, `sitz`, `tisch`, `theke`, `kasse`, `regal`, `personal`, `schlange`, `einstieg`, `ausstieg`, `gecko`,
  `bildschirm`, `aufzug`, `treppe`, `notausgang`, `tor`, `sektortor`, `defibrillator`, `tourniquet`, `kulissentuer`, `bett`, `safe`, `dusche`, `wc`, `aussicht`. Ob eine Karte sie hat,
  sagt `K.stellen(ort, platz, was)`; ein Verweis ins Leere fällt in `pruefePaket` auf.

## Pakete

Reihenfolge wie in `js/park/index.js`. Alle hängen als leere Stubs, jedes hat seine Dateien.

| Paket | Inhalt | Rechenkern |
|---|---|---|
| `einzug` | Ziehung, Flughafen-Lounge, Landung, erster Tag. Einziges Paket mit `anreise`; setzt `ankunft-da`, `ankunft-schritt` | |
| `eigentuemer` | Christian als Parkleiter: Suite, Büro, Schlüssel, Alarmstufe, Umbenennung (`eigentuemer-umbenannt`), Abschluss am 28.2. | `leitung` |
| `bahnen` | Fahrgeschäfte: anstehen, mitfahren, Stopps, Mitfahr-Pass, Foto | `bahnen` |
| `sicherheit` | die neun Störfälle in der Welt, Zentrale, Bereitschaft | `sicherheit` |
| `besucher` | Menge im Bild, benannte Gäste | `gaeste` |
| `belegschaft` | 395 Leute nach Schichtplan, je Station und Schicht als Gruppe (`n`) | `betrieb` |
| `gaenge` | Servicegänge: Räume, Leitungen, Kart, Plan-Ebenen | `netze` |
| `maschinen`, `hafenstadt`, `dschungel`, `polar` | die vier Welten draußen und ihre Häuser, soweit kein anderes Paket sie hat | |
| `betriebshof` | Zentrale, Kantine, Werkstatt, Sanitätsstation, Lager, Energie, Toiletten | `betrieb` |
| `kueche` | Restaurants, Bars, Cafés, mobile Stände: `karten`, Öffnungszeiten | `betrieb` |
| `shops` | Läden, Kassen, Andenken | `leitung` |
| `hotels` | Hafenhotel, Polarhotel, elf Nächte in elf Verstecken | `leitung` |
| `leitstand` | die Zentrale als Oberfläche: Kennzahlen, Entscheidungen, Preise, `sim-modus` | alle |
| `parkapp` | Wartezeiten, Zeitfenster, Wege auf dem Handy | `gaeste` |
| `jahreszeit` | Schnee, Laternen, Abendshow, Feste | |
| `phase2` | die Ausbaufläche (`PARK.phase2`) | |
| `lounge` | Flughafen-Lounge: Abflug und Rückweg (gebaut zusammen mit `einzug`) | |
| `bekannte` | Die fünf Rüthers mit Tageslauf, Moshe und seine VIP-Pakete, Stefan und die Rubberts mit Jahreskarte, die Krämers als Gäste | |
| `nacht` | Was nur nach Parkschluss geht: Bahnen im Dunkeln, Kartrennen, Übung, Entdeckungen | |

## Wem welche Datei gehört

| | je Paket `<paket>` |
|---|---|
| Code | `js/park/<paket>/` |
| CSS | `css/park/<paket>.css` |
| Grafik (Skripte und PNGs) | `art/park/<paket>/`, Stilregeln `art/README.md` |
| Tests | `test/park/<paket>-*.test.mjs`; `<paket>-stub.test.mjs` bleibt stehen |
| Übergabe | `docs/park/<paket>.md` |

- **Kein Paket fasst an:** `js/ibiza/**`, `js/park/index.js`, `basis.js`, `simwelt.js`, `sim/**`, `daten.gen.js`, `test/welt-hilfe.mjs`, `test/park/hilfe.mjs`, `rahmen`, `haken`, `einstieg`, `karten`,
  `simwelt` (Tests), `test/park/probe/`, `docs/park/welt.md`, `sim.md`, `rahmen-entwurf.md`, `index.html`, `sw.js`, `tools/*`, `js/app.js`, `js/jahr/**`, `js/quest/**`, die Dateien anderer Pakete.
- **Karten und Orte** gehören dem Bau der Karten (`tools/park/`, `docs/park/karten-umzug.md`). Fehlt eine Stelle, steht sie als „fehlt“ in der Übergabe.
- **Simulationsmodule** gehören je einem Agenten (`docs/park/sim-<modul>.md`). Ein Paket liest `lage` und gibt `befehl`, es greift nicht in den Zustand.
- **Keine Blockmarken** (`>>> … <<<`) in gemeinsamen Dateien: `test/ibiza-welt/rahmen.test.mjs` und `test/jahr/` zählen sie. Fehlt im Rahmen ein Haken, steht das als „fehlt“ im Bericht. Jede
  Änderung am Rahmen läuft gegen die ganze Weltsuite, denn die Ibiza-Welt muss sich gleich verhalten.
- Git: nie pushen, Branch nicht wechseln, am Ende ein Commit, letzte Zeile `Co-Authored-By: …`. `sw.js` entsteht beim Zusammenführen neu (`python tools/make_sw.py`).

## Prüfpflichten

`pruefePaket('<paket>')` aus `test/park/hilfe.mjs` (im Stub-Test) prüft dasselbe wie auf Ibiza (`docs/ibiza-welt.md`, „Prüfpflichten“), gegen Karten und Orte des Parks, bei `schoen` und
`regen`, und fährt einen Tag durch. Dazu Dateien, Gesichter (Rüthers, Moshe, Maita) und Marken.

Je Paket dazu, mit eigenen Tests:

- Zu jeder Funktion ein Test, der die Folge belegt: Etwas im Stand ist danach anders und wirkt später.
- Jede Figur, jeder Punkt, jede Karte, jede Aktivität läuft mindestens einmal durch die Laufzeit (`testWelt`).
- Wer aus der Simulation liest, prüft drei Fälle: Modul fehlt (`park(k)` ist `null` oder `lies()` gibt `null`), Modul da, Störung läuft. Für den zweiten und dritten setzt
  `setSimulation(ctx => …)` aus `js/park/simwelt.js` eine Probe ein (Vorbild `test/park/simwelt.test.mjs`, `test/park/probe/modul.mjs`), danach wieder zurück.
- Texte: kein Wort aus dem Hotelurlaub (Pool, Bändchen, Lobby, Buffet am La Sal …). `test/park/rahmen.test.mjs` liest an einem ganzen Tag jedes Blatt, die Leiste und alle Meldungen mit.

```js
import test from 'node:test';
import { testWelt, KARTEN, ORTE, PROBE } from './hilfe.mjs';      // hilfe.mjs zuerst: hängt die Füllung ein. Nie zusammen mit test/ibiza-welt/hilfe.mjs
const T = testWelt({ wetter: 'schoen' });                          // t, sats, team, rng, online, wetter, karten, ui; Beginn 3.2.2027, 9 Uhr UTC
T.view(undefined, undefined, undefined, 3);                        // drei Rüthers am Startfeld von park
T.welt.stelle({ zeit: '10:00' }); T.vor(30);                       // stellen, 30 Urlaubsminuten vor
T.e.save, T.e.gesagt, T.welt.blatt;                                // Stand, Meldungen, offenes Blatt
```

**Probekarten** (`test/park/probe/welt.mjs`) springen nur ein, wenn `js/park/karten/index.js` keine Karte `park` nennt; dann ist `PROBE` `true`. Seit dem Umzug laufen alle Tests auf den echten Karten.

Testbefehl: `node --test "test/*.test.mjs" "test/jahr/*.test.mjs" "test/ibiza-welt/*.test.mjs" "test/park/*.test.mjs"`. Der Park allein braucht mit drei Prozessen rund 100 Sekunden.

## Starten und Stellen

- Server aus dem eigenen Worktree: `python tools/serve.py <port>`, dann `http://localhost:<port>/?debug=1&slot=7`, `localStorage['ruether-go-pin'] = 'ok'`, Handybreite. Auf `localhost` ist das
  Spiel offline (keine Einträge in der Rangliste).
- Im Debug-Menü „Alle Rüthers fangen“, dann **„Project Stealth“**.
- Playwright mit `has_touch=True`: tippen mit `page.touchscreen.tap(x, y)`, `mouse.click` kommt in Firefox nicht als Zeiger an. Wo ein Feld liegt, sagt `__quest.debug().tile(x + 0.5, y + 0.5)`.
- In der Welt der Knopf **Test** und in der Konsole `__welt.stelle({ … })`, `__welt.versetze({ ort: 'park-kantine' })`, `__welt.tun({ … })`, `__welt.stand`, `__welt.lage`: alles wie in `docs/ibiza-welt.md`,
  „Starten und Stellen“.
- Der Februar selbst: „Event-Datum“ im Debug-Menü auf einen Tag ab dem 1.2.2027, dann liegt das Charter-Ziel auf der Karte.
- Ist das Browserfenster verdeckt, steht das Bild und mit ihm die Uhr (`requestAnimationFrame`). `__welt.takt(16)` rechnet einen Schritt von Hand.

## Brücke zur Simulation

`js/park/simwelt.js` treibt die Module aus `js/park/sim/` mit der Weltuhr. Pakete benutzen nur diese Funktionen, jede mit dem Kontext `k`:

```js
import { park, modus, vorfaelle } from '../simwelt.js';
const S = park(k);                                 // null, solange es kein Modul gibt
S?.lies('bahnen')?.fahrgeschaefte                  // lage() eines Moduls; null, wenn es fehlt oder noch nicht gerechnet hat
S?.befehl('leitung', { art: 'preis', was: 'erwachsene', wert: 59 })   // → { ok, text }; der Text ist für den Spieler
modus(k)                                           // 'casual' | 'simulation'
vorfaelle(k)                                       // die letzten 60 Ereignisse { tag, minute, modul, art, ort, schwere, text }
```

- **Umschalten:** Wirkung `{ flag: { 'sim-modus': 'simulation' } }` oder `'casual'`. Es gilt ab der nächsten Minute.
- **Parkzeit.** Der Urlaubstag geht von Minute 330 (05:30) bis 1740 (05:00), der Parktag von 0 bis 24 Uhr. Die Parkminute ist die Urlaubsminute modulo 1440; ab Mitternacht zählt die Simulation den
  nächsten Tag. `parkzeit(l, tag0)` rechnet um.
- **Die Lücke von 05:00 bis 05:30** gibt es auf der Weltuhr nicht (04:59 → 05:30). Beim Tageswechsel rechnet die Brücke die 30 Minuten auf einmal nach. Jeder Parktag hat damit 1.440 Minuten, und die
  Anlieferung um 5 Uhr findet statt. Zu sehen ist sie nicht: Sie steht im Protokoll.
- **Tag 1 ist ein Montag** wie im Vertrag. `tag0` ist der Montag der Woche, in der die Gruppe den Park zum ersten Mal betritt. Der Wochentag der Simulation ist immer der der Welt.
- **Wie weit nachgerechnet wird.** Alltag und die letzte Stunde Minute für Minute, längere Strecken (Schlaf, erster Besuch) in Schritten von fünf Minuten. Wer länger als einen Parktag weg war, bekommt den
  angefangenen Tag zu Ende gerechnet, die Tage dazwischen fallen weg, und es geht mit dem heutigen ab 0 Uhr weiter.
- **Nachholen in Scheiben.** Je Bild höchstens vier Minuten oder ein Fünf-Minuten-Schritt (`scheibe`), und nach acht Millisekunden (`JE_TAKT` je Minute) beginnt keine weitere mehr: Ein langsames Handy rechnet je Bild nur eine. Vor dem Betreten rechnet `vorlauf` hinter der Ladetafel, in der Welt die Bildschicht `sim`. Solange etwas fehlt,
  gibt `park(k)` den letzten Stand zurück und rechnet nichts; nach einer Nacht dauert das am Handy zwei bis vier Sekunden. In Node (Tests) läuft alles auf einmal, `setScheibe(n)` stellt es um; der Stand
  ist in beiden Fällen derselbe.
- **Der Park rechnet nur vorwärts.** Wird die Uhr zurückgestellt (Event-Datum im Debug-Menü), rückt `tag0` um ganze Wochen: Der angefangene Parktag läuft zu Ende, dann folgt der nächste mit dem Wochentag der
  Welt. Die Tagesnummer springt dabei um bis zu sieben, kein Tag wird zweimal gerechnet, der Stand bleibt. Steht die Uhr höchstens eine Stunde zurück, wartet der Park, bis sie ihn einholt. Jeder Takt
  hält sich an `docs/park/sim.md`: `tag` ab 1, `minute` 0 bis 1439.
- **Wetter.** Die Module lesen `lies('wetter')` = `{ sorte: 'sonne' | 'regen' | 'schnee' | 'gewitter', gewitterKm }` aus der Welt, auch wenn es mitten am Tag umschlägt. Blitzt es dort näher als 20 km, bekommt die
  Zentrale einmal den Befehl `{ art: 'ausloesen', ablauf: 'gewitter' }`. Eigene Gewittertage plant sie dann nicht: Kein Ablauf „Gewitter“ ohne Gewitter im Bild.
  Solange es in der Welt blitzt, wartet die Zentrale; die Bahnen im Freien gibt sie erst 30 Minuten nach dem letzten Blitz frei, und zieht vorher die nächste Zelle auf, schließt sie wieder.
- **Durchsagen.** Ereignisse ab Stufe 3 sagt die Welt an, sofern sie höchstens eine Stunde her sind; mit den sechs echten Modulen sind das am Parktag rund acht in Casual und 17 in der Simulation (fünf Tage ab dem
  1.2.2027). Von dem, was zugleich geschieht, kommt das Wichtigste zuerst, höchstens neun Sätze auf drei Tafeln; Stufe 4 (Alarmstufe Rot) steht vor allem, was noch wartet. Alles steht im Protokoll (`vorfaelle`).
- **Stand.** `s.pakete.sim = { v, tag0, bis, blitz, stand, log }`, `stand` ist das JSON der Module (mit allen sechs 125 bis 190 kB, je nach Uhrzeit). Passt er nach einer Änderung an einem Modul nicht mehr, beginnt die Simulation neu,
  der Rest des Spielstands bleibt.
- **Module.** `js/park/sim/index.js` reicht den Verbund der sechs Rechenkerne durch (`js/park/sim/bund.js`, `docs/park/sim-bund.md`); einen anderen Weg gibt es nicht. Ein Befehl zwischen zwei Minuten steht
  sofort im Spielstand.

### Was die Welt von der Simulation zeigt

Alle Funktionen stehen in `js/park/simwelt.js`, nehmen den Kontext `k` und lesen die gerechnete Minute; keine rechnet oder ändert etwas. `wo` ist ein Ort der Karten
(`'park.hansaplatz'`, `'park-kesselhaus-og1'`, `'park-pyramide.tempelsaal'`), eine Bahn (`'bahnen-mlc'`, siehe „Feste Kennungen“), eine Welt (`'hafen'`) oder der Name aus der Simulation (`'Volldampf'`).
Stellen kommen als `{ karte, x, y }` in Feldern. Was es nicht gibt, ist `null` (Listen: leer), ebenso alles ohne Simulation. Tests: `test/park/simwelt-ansicht.test.mjs`.

| Funktion | Ein Satz |
| --- | --- |
| `parkuhr(k)` | Tag, Minute, `zeit` („14:05“), Wochentag, Öffnung (`auf`, `zu`, `offen`) und wie viele Minuten die Simulation noch nachholt (`hinkt`). |
| `gaeste(k, x, y, radius)` | Die Gäste rund um ein Feld der Karte `park` als Grüppchen zum Zeichnen: `figuren` mit Art, Feld, nächstem Feld, Tun und Ziel, dazu Personen, Dichte und Ampel. |
| `dichte(k, wo)` | Wie voll es ist: in einer Welt, auf einem Weg oder Platz Personen, Gäste je m² und Ampel, in einem Haus Personen, Wartende und freie Plätze. |
| `schlange(k, wo)` | Wartende, Minuten (dieselbe Zahl wie in der Lage `bahnen`), Gäste mit Zeitfenster und Plätze je Stunde an einer Bahn, am Eiskiosk oder an einem mobilen Stand; Lokale mit Tischen haben keine Schlange. |
| `heimwaerts(k)` | Wer heute heimgeht oder gegangen ist, je Kohorte: Art, Personen, Minuten angestanden, Fahrten, Geld übrig, Aufpreis, Zufriedenheit |
| `offen(k, wo)` | Ob ein Tor, eine Bahn oder ein Betrieb offen ist, und wenn nicht, warum, in ein oder zwei Sätzen für den Spieler (Öffnungszeiten, Mittagspause, Räumung, Strom, Defekt). Am Stahltor `park.tor`: ob gerade Gäste eingelassen werden. |
| `personal(k, wo)` | Alle im Dienst (8 Uhr rund 250, 12 Uhr 380, 14 Uhr 650 mit 140 in der Pause, 18 Uhr 400, 21:30 Uhr 270, 23:20 Uhr 60) mit Station, Kleidung, Status und Platz auf der Karte `park` oder `park-gaenge`; mit `wo` nur die von dort. |
| `stoerfaelle(k)` | Die laufenden Störfälle mit dem Ereignis des Pakets `sicherheit`, Ort, Schritt (`nr` von `von`), Text, wer handelt, Restminuten und offener Frage. |
| `licht(k, wo)` | Ob ein Haus, Raum, Platz oder eine Welt Strom hat und ob Licht brennt (`an`, `notlicht`, `aus`); draußen brennen die Laternen von 18 bis 6 Uhr. |

### Zwei Spieler

Jeder führt seinen eigenen Park (Sebis Entscheidung vom 28.12.2026). Beide rechnen mit demselben Seed (2027) auf derselben Uhr.

| | Gleich bei beiden | Jeder für sich |
|---|---|---|
| Zeit | Uhrzeit, Wochentag, Tag und Nacht; wer schläft, ist voraus, bis er zehn Minuten Pause macht | Nummer des Parktags: Sie zählt ab der Woche, in der er zum ersten Mal da war |
| Wetter | jeder Schauer, jeder Schneefall und jedes Gewitter, nach der Urlaubsuhr (wer geschlafen hat, ist auch beim Wetter voraus) | – |
| Park | Karten, Bahnen, Personalplan, Preise und Bestände am ersten Tag. Beginnen beide in derselben Minute und entscheiden nichts, ist der Park gleich. Sonst ist er nur ähnlich: im Park bis zu 550 Gäste mehr oder weniger, an den Schlangen ein Drittel Abweichung; die Störfälle aus dem Plan der Zentrale kommen bei beiden, die Defekte der Bahnen ab dem zweiten Tag an anderen Bahnen (gemessen an vier Tagen) | Gäste, Schlangen, Störfälle, Kasse, Personal, Casual oder Simulation, jede Entscheidung |
| Protokoll | – | Durchsagen und `vorfaelle` nennen nur den eigenen Park |

**Was die beiden voneinander sehen:** im Park nichts. Es gibt keine geteilten Plätze, keinen Mitspieler auf der Karte, keine Nachricht aus dem anderen Park. Im Gespräch gilt also: Uhr und Wetter stimmen überein, eine
stehende Bahn nicht. Der Vergleich der Parks (Umsatz, Zufriedenheit) steht im Event-Screen des Februars, „Rangliste der Parks“ (`js/jahr/park.js`, `docs/park/monat.md`).

### Kosten am Handy

Gemessen am 29.12.2026 im Spiel, Karte `park`, 412 x 780. Firefox hat keine Bremse, dort gilt der Wert mal vier; Chromium lief mit vierfach gebremster CPU.

| Was | Firefox | Firefox mal 4 | Chromium, CPU 4-fach gebremst |
|---|---|---|---|
| Eine Parkminute (alle 5 s eine), im Mittel über einen Tag | 0,24 ms | 1 ms | 1,2 ms |
| Bild, in dem im laufenden Spiel eine Minute gerechnet wird: Simulation / ganzes Bild, höchstens | 11 / 14 ms | 44 / 56 ms | 13 / 23 ms |
| Betreten zum ersten Mal gegen 13 Uhr: ganze Rechenzeit, verteilt hinter der Ladetafel / längster einzelner Takt | 261 / 17 ms | 1,0 s / 68 ms | 1,2 s / 130 ms |
| Nachholen im Spiel (Stunden am Tag, Spitzentag): Simulation je Bild / ganzes Bild, höchstens | 7 / 10 ms | 28 / 40 ms | 18 / 40 ms |
| Nachholen einer Nacht (fast nur grobe Takte, je Bild einer): Simulation je Bild / ganzes Bild, höchstens | 6 / 11 ms | 24 / 44 ms | 30 / 40 ms |
| Sichern alle 10 s: packen, `JSON.stringify`, `setItem` | 3 ms | 12 ms | 5 bis 8 ms |

Chromium: zwei Läufe auf ruhigem Rechner. Am Tag und am Spitzentag lag kein Abstand zweier Bilder über 50 ms, nach einer Nacht in einem Lauf drei (51, 53 und 84 ms, zwei davon in Bildern ohne Simulation).
Rechnet nebenher anderes, werden es mehr: Ein grober Takt ist das kleinste Stück, das sich teilen lässt.

**Platz im Speicher des Browsers.** Der Stand der Simulation hat 125 bis 190 kB, der Rest der Park-Welt wie die Ibiza-Welt höchstens 90 kB (Test im Langlauf). Mit beiden Welten sind das rund 400 kB; die App legt
bis zu vier Fassungen ab (Stand, Tagessicherung, Sicherung, nicht lesbarer Stand), zusammen 1,6 Millionen Zeichen. Browser erlauben 5 Millionen, Safari auf dem iPhone 2,5. Tests halten den Stand der Simulation
unter 200 kB (sieben Tage in der Welt, 28 Tage im Verbund); die Tageszahlen der Leitung reichen 28 Tage zurück, alles andere wächst nicht mit der Zeit.

## Übergabe

`docs/park/<paket>.md`, höchstens zwei Seiten: was da ist (je Funktion die Datei), eigene Kennungen, auf die andere sich verlassen dürfen, was das Paket von anderen liest, Annahmen, Messwerte der Tests,
was fehlt. Keine Attrappen: Was nicht geht, steht unter „Fehlt“.

## Abweichungen vom Entwurf

- Die Eigentümersuite heißt `park-hafenhotel-og5.zimmer-528`, nicht `park-hafenhotel.suite`: So hat der Innenausbau sie gebaut.
- Das Paket `sim` steht nicht in der Liste des Entwurfs. Der Stand der Simulation braucht ein Paketfach und einen Minutentakt.
- `defi` heißt `defibrillator`, `lift` und `kart` gibt es als Stelle nur unten: So haben die Karten sie gebaut.
- Regen im Bild kommt aus `WELT.wetter` (`himmel()` der Weltebene), nicht aus dem Feld `wetter` der Karte. Das Feld hält nur Ibizas Plan und Ansagen fern.

## Offen

- **Lounge:** Aus dem Park führt keine Tür zurück.
- **Zutritt je Person:** Personalbereiche fragen nur nach dem Generalschlüssel. Schlüsselkarten, Öffnungszeiten der Häuser und die Sperrstunde der Hotels um 23 Uhr setzen die Pakete (`zugang`, `offen`).
- **Eigenleben:** erledigt. Die Gewohnheiten des Parks stehen in `js/park/bekannte/leben.js` und kommen über `WELT.eigenleben` in den Rahmen (`docs/ibiza-welt.md`, „Zweite Welt: Haken“).
- **Statisten:** Die gemalten Gäste der Ibiza-Karten gibt es im Park nicht. Die Menge kommt aus dem Paket `besucher`.
- **`quest` und `online`** in Paketen, siehe Aufbau.
- **Schnee:** Die Wettermaske der Figuren kennt vier Lagen, Schnee ist keine: Wer im Tagesplan `wetter: 'schnee'` braucht, prüft die Bedingung in `wenn`.
- **Ladetafel nach der Umbenennung:** Wer über einen Raumcode dazukommt, liest `WELT.worte.ort`. Das Wort folgt dem Merker `eigentuemer-umbenannt` im eigenen Stand (`WELT.mitStand`); setzen lässt es sich nicht.
- **Am Handy** hat den Park noch niemand gespielt.
