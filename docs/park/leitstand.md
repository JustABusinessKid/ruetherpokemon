# Paket leitstand: Leitstand

Der Park auf einer Tafel. Offen über das Ding `leitstand-tafel` in der Tasche, den Kopfknopf „Leitstand“ (heißt „Leitstand: Entscheidung“, sobald in der Simulation etwas anliegt) und vier Stellen:
Schreibtisch und Pult im Büro (`park-gaenge.buero`), Eigentümersuite (`park-hafenhotel-og5.suite-buero`), Lagewand der Sicherheitszentrale, Kennzahlen in der Verwaltung (`park-zentrale-og1.besprechung`).

## Was da ist

| Teil | Datei |
|---|---|
| Ding, Stellen, Kopfknöpfe | `js/park/leitstand/index.js` |
| Rahmen der Tafel: Seitenstapel, Blättern, Antwort des Kerns, `tu`/`hand` | `js/park/leitstand/tafel.js` |
| Alle Seiten: Start, Entscheidungen, Bahnen mit Fernstopp, Gäste je Bereich, Wege, Stände, Tore, Personal, Lager, Betriebe, Lieferung, Gänge, Technik, Preise, Umsatz, Sicherheit, Räumung, Übungen, Planspiel, Umbauten, Führung, Bericht, Meldungen | `js/park/leitstand/seiten.js` |
| Aussehen | `css/park/leitstand.css` |
| Rahmen: eigene Oberfläche eines Pakets, Wirkung `tun: { tafel }` | `js/ibiza/welt.js` (`tafel`), `js/ibiza/ui.js` (`RENDER.tafel`), `docs/ibiza-welt.md` |

- Eine Seite ist eine Funktion `(c, …Lagen, …Angaben) → { titel, chips, text, zeilen, knoepfe }`, vorneweg die Module, die sie braucht. Fehlt ein Modul, sagt die Seite es, der Rest läuft weiter.
- Höchstens sieben Zeilen und sechs Knöpfe je Seite, Längeres blättert. Die Tafel zeichnet jede Urlaubsminute neu, außer ein Finger liegt auf einem Knopf.
- Jeder Befehl der sechs Rechenkerne hat einen Knopf. Ein Knopf, den der Kern im jetzigen Zustand ablehnt, erscheint nicht; die Bedingungen stehen in `seiten.js` neben dem Knopf (`freigabe`, `springerFrei`, `tankbar`, `platz`,
  `raeumt`, `hatStrom`). Nur was die Lage der Kerne nicht verrät, kann noch abgelehnt werden: ein zweites Mal Wasser an dieselbe Schlange, eine zweite Luftrettung, bevor der Transport entschieden ist, und ein zweiter Tipp in
  derselben Minute. Dann steht der Satz des Kerns gelb da.
- Die Antwort auf einen Knopf ist der Satz des Kerns; wo der von Modulen oder Leitungsnummern spricht, gibt `tu(modul, befehl, antwort)` einen eigenen mit. `klar()` übersetzt Netznamen, `satz()` setzt fehlende Satzzeichen, `ansage()` den
  Wortlaut einer Durchsage.
- Was brennt, steht oben: Laufende Störfälle oder ein Alarm rücken als Zeile „Sicherheit“ in die sieben Zeilen der Startseite, „Geld und Preise“ wird dafür ein Knopf. Auf „Sicherheit“ kommen offene Fragen zuerst, dann die kürzeste Frist.
- Eine Größe, eine Zahl: Zufriedenheit ist überall `leitung.zufriedenheit.heute`, der Lagerstand überall `stand()` (gelb = unter dem Meldebestand und noch nichts bestellt).
- Vorrang 1 hat keinen Ausschalter, Vorrang 2 fragt nach.
- Mit einer Antwort über der Liste fallen die Kopfangaben weg, und die Zeilen rücken zusammen. Meldungen der Welt stehen bei offener Tafel oben über dem Titel, dort liegt kein Knopf.
- Die Stellen tragen das Zeichen `machen` (Stern), die Urkunde im Büro das Auge.

## Verlässliche Kennungen

- Ding `leitstand-tafel`, Punkte `leitstand-buero`, `-pult`, `-suite`, `-zentrale`, `-verwaltung`.
- `aufSeite('<seite>', …)` aus `tafel.js`: dieselbe Tafel, gleich auf einer Seite (`wirkung: { tun: { tafel: aufSeite('preise') } }`). `spruch(v)`, `optionName(e, i)`, `ortVon(c, e)`, `berichtZeilen(B)`, `klar(t)`, `satz(t)`, `ansage(t)`, `euro(n)`, `CHEF`.
- Merker, die die Tafel setzt: `sim-modus`; auf der Seite „Umbauten“ `eigentuemer-jahreszeit` (`fruehling`, `sommer`, `halloween`, `winter` aus `js/park/jahreszeit/jahr.js`; fehlt er, ist Februar) und `eigentuemer-phase2` (`an`).

## Ansichten

- Investorenflug (`flug.js`): Aktivität und Bildschicht `leitstand-flug`, 90 Sekunden, davon 57 über der Karte `park`, dann `park-gaenge`; Moshe spricht über Funk, mit den Gästezahlen der Simulation. Start: „Park und Tag“ oder „Was zeigst du den
  Investoren?“ bei Moshe. `lage(t)` sagt, wo die Kamera nach t Sekunden ist. Die Gruppe steht derweil, unten in der Sicherheitszentrale, danach wieder dort, wo sie vorher war. Bei Gewitter nicht (`betriebshof/haus.js` `fliegbar`).
- Parkplan (`plan.js`): Ebenen `leitstand-namen`, `-masse`, `-wege`, für jeden sichtbar. Rahmen: Eine Plan-Ebene kann `texte: [[x, y, 'Aufschrift', erst herangeholt?]]` tragen (`js/ibiza/ui.js` `maleTexte`).

## Liest

`js/park/simwelt.js` (alle sechs Module), `ORTE` und `PARK` für Sprungziele. Die Pakete `jahreszeit`, `phase2`, `dschungel` (Frühling), `maschinen` (Halloween) nur daraufhin, ob sie gefüllt sind: Ein leeres Paket bekommt
keinen Schalter.

## Prüfung

`test/park/leitstand-befehle.test.mjs`: alle Seiten in zwölf Lagen (12:40 ruhig, Störfälle, Bahn steht, Stromausfall, zwei Arten Räumung, Gewitter, 21:40 nach langem Netzausfall, 7:30, 9:30, 23:30, Fernstopp) durchgeklickt: jeder Befehl der
Listen `BEFEHLE` wird angenommen, kein Knopf abgelehnt, keine Antwort nennt Module, Befehlsnamen oder Leitungsnummern; Störfälle oben, gleiche Zahlen auf allen Seiten, Räumungsziel, Vorrang 1 und 2, Durchsage, Springer; kein Modul, keine
Simulation; Umbauten. `test/park/leitstand-tafel.test.mjs`: die Rahmen-Ergänzung.

Die Höhe misst nur der Browser. Firefox, 412 × 780, jede Seite und jeder Knopf bis zur Antwort, vier Lagen (12:40, 12:42 mit drei Störfällen, Fernstopp und plus 70 Prozent, 21:30): kein Überlauf. Bei 360 × 640 rollen 31 von 396 Ansichten
(Start, Fahrgeschäfte, Gäste, Preise, Anlagen, Sicherheit), bis zu 86 Punkte; abgeschnitten ist nichts.

## Fehlt

- Die Uhr läuft nur vorwärts (`docs/park/ANNAHMEN.md`, rest 11).

## Planspiel

- **Uhrzeit:** Seite `uhr`. Jede Zeile gibt den Auftrag `warte: { bis }` und macht die Tafel zu; der Rahmen spult vor (`js/ibiza/welt.js` `warteBis`), alle Rechenkerne rechnen jede Minute mit.
- **Wetter über dem Park:** Merker `leitstand-wetter` = `'<Urlaubstag>:<Lage>'`, Lagen `schoen`, `regen`, `schnee`, `frost`, `gewitter`. `on.minute` reicht ihn an `bestelle(tag, name)` (`js/park/wetter.js`) weiter und nimmt ihn
  am nächsten Tag weg. Das gilt nur für den Wetterplan des Parks; `setWetter` (Vorschau, Tests) geht vor. Die Leitung bekommt denselben Befehl `wetter`.
- **Frost** und **milder Tag** für das Wärmenetz gelten weiter fünf Minuten.
