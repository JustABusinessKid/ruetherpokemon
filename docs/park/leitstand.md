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
- Jeder Befehl der sechs Rechenkerne hat einen Knopf. Knöpfe, die der Kern im jetzigen Zustand ablehnt, erscheinen nicht.

## Verlässliche Kennungen

- Ding `leitstand-tafel`, Punkte `leitstand-buero`, `-pult`, `-suite`, `-zentrale`, `-verwaltung`.
- `aufSeite('<seite>', …)` aus `tafel.js`: dieselbe Tafel, gleich auf einer Seite (`wirkung: { tun: { tafel: aufSeite('preise') } }`). `spruch(v)`, `optionName(e, i)`, `ortVon(c, e)`, `berichtZeilen(B)`.
- Merker, die die Tafel setzt: `sim-modus`; auf der Seite „Umbauten“ `eigentuemer-jahreszeit` (`fruehling`, `sommer`, `halloween`; fehlt er, ist Winter) und `eigentuemer-phase2` (`an`).

## Liest

`js/park/simwelt.js` (alle sechs Module), `ORTE` und `PARK` für Sprungziele. Die Pakete `jahreszeit`, `phase2`, `dschungel` (Frühling), `maschinen` (Halloween) nur daraufhin, ob sie gefüllt sind: Ein leeres Paket bekommt
keinen Schalter.

## Prüfung

`test/park/leitstand-befehle.test.mjs`: 51 Seiten in fünf Lagen (ruhig, Störfall, Bahn steht, gestoppt, Räumung) durchgeklickt; jeder Befehl der Listen `BEFEHLE` wird mindestens einmal angenommen; kein Modul, keine
Simulation; Umbauten. `test/park/leitstand-tafel.test.mjs`: die Rahmen-Ergänzung. Firefox 412 × 780 mit echten Tipps: kein Überlauf, keine Seitenfehler.

## Fehlt

- Schalter für die Flughafen-Lounge (Paket `lounge` ist leer).
- „Nachtpark“ (Sommer) und Phase 2 erscheinen erst mit den Paketen `jahreszeit` und `phase2`.
- Die Seite „Planspiel“ setzt Wetter für Leitung und Wärmenetz; nach fünf Minuten gilt wieder das Wetter der Welt. So steht es auf der Seite.
