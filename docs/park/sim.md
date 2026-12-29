# Park-Simulation: Vertrag der Module (`js/park/sim/`)

Sebi: „Christian wird wirklich parkleiter, also muss alles managen (da soll insgesamt zwischen simulation und casual gewechselnt
werden können)“. Die Simulation ist der Rechenkern hinter Leitstand, Störfällen, Preisen und Betrieb. Sie kennt keine Ansicht: Die
Welt (Figuren, Karte, Oberfläche) hängt später über einen Adapter daran. Jedes Modul baut ein Agent für sich; dieser Vertrag sorgt
dafür, dass sie zusammenpassen.

## Regeln

- Reines JavaScript, ES-Module, Node 20 lädt alles. Kein DOM, kein `window`, kein `Date`, kein `Math.random`: Zeit und Zufall kommen
  von außen (`t`, `ctx.rng`). Gleicher Stand, gleiche Eingaben, gleiches Ergebnis.
- Der Zustand eines Moduls besteht nur aus JSON-Werten (er wird gespeichert) und ändert sich nur in `tick` und `befehl`.
- Daten: `js/park/daten.gen.js` (`PARK`: Orte, Türen, Bahnen, Wege, Plätze, Gänge, Leitungen, Sicherheit, Unterkünfte, alle Tabellen
  aus Auftrag und Detailbuch). Niemand tippt eine Zahl ab, die dort steht. Was ein Modul daraus ableitet und andere brauchen, legt es
  als eigene Funktion offen (`lage`), nicht als Kopie der Daten.
- Zahlen aus Auftrag und Detailbuch gelten wörtlich (Plätze, Abfahrten, Personal, Preise, Zeiten, Bestände). Was dort fehlt, entscheidet
  das Modul im Stil des Parks und führt es in seiner Übergabe als Annahme auf.
- Kein Test wird auf ein Soll hingebogen. Tests messen und nennen den Messwert.

## Zeit

- `t = { tag, minute, dt }`: `tag` zählt die Parktage ab 1, `minute` ist die Parkminute des Tages (0 bis 1439, 540 = 9:00), `dt` die
  Schrittweite in Parkminuten (1 bis 60). Ein Modul muss mit `dt = 1` und mit `dt = 30` zum selben Tagesergebnis kommen (im Rahmen
  der Rundung) und darf einen ganzen Tag in unter 50 ms rechnen.
- Öffnung: 9 bis 20 Uhr, Abendshow 19:30, Restaurants im Reich der Maschinen bis 22 Uhr, Hotelgäste bis 23 Uhr in ihrer Welt,
  Schichten 6:30/9:00/13:00/22:00, Anlieferung 5:00 (Auftrag Kapitel 13).

## Schnittstelle eines Moduls (`js/park/sim/<modul>/index.js`)

```js
export const MODUL = 'gaeste';
export function neu(PARK, seed) { return { … }; }            // Anfangszustand
export function tick(z, t, ctx) { … }                          // rechnet dt Minuten weiter, meldet Ereignisse über ctx.melde
export function befehl(z, b, ctx) { return { ok, text }; }     // b = { art: 'preis', was: 'eintritt', wert: 59 } usw.
export function lage(z, ctx) { return { … }; }                // Kennzahlen für Leitstand und andere Module (flach, nur lesen)
export function pruefe(z, ctx) { return []; }                  // Verstöße als Texte (Selbsttest), leer = in Ordnung
export const BEFEHLE = { preis: 'Preis setzen: { was, wert }', … };   // Liste aller Befehle mit Kurzbeschreibung
```

`ctx = { modus, rng, lies, melde, PARK }`:

- `modus`: `'simulation'` oder `'casual'`.
  - **Simulation:** Nichts regelt sich von selbst. Was der Parkleiter nicht entscheidet (Preise, Besetzung, Bestellung, Wartung,
    Reaktion auf einen Störfall), bleibt liegen und hat Folgen in den Kennzahlen.
  - **Casual:** Ein Betriebsleiter (Automatik im Modul `leitung`) gibt für den Parkleiter die Befehle, die ein ordentlicher
    Betriebsleiter gäbe. Störfälle laufen von selbst bis zum Ende. Man darf alles selbst tun, muss aber nichts.
  - Umschalten geht jederzeit; kein Modul hält einen Zustand, der nur in einem Modus gültig ist.
  - **Härte: weich** (von Sebi gewählt). Auch in der Simulation läuft der Park immer weiter. Was der Parkleiter liegen lässt,
    übernimmt nach einer Frist der Stellvertreter (Modul `leitung`: er gibt dann selbst den Befehl, verspätet und mit schlechteren
    Zahlen) und die Familie kommentiert es. Kein Betrieb und keine Bahn bleibt wegen eines Managementfehlers länger als diese Frist
    aus; nichts schließt den Park, niemand geht pleite. Die anderen Module müssen dafür nichts tun: Sie lassen liegen, was niemand
    entscheidet, und führen jeden Befehl aus, egal von wem er kommt.
- `rng()`: Zufallszahl 0 bis 1 aus dem Tages-Seed (für beide Spieler gleich).
- `lies(modul)`: `lage` eines anderen Moduls (nur lesen). Fehlt das Modul, kommt `null`; jedes Modul rechnet dann mit einer
  begründeten Vorgabe weiter und bricht nicht ab.
- `melde({ art, ort, schwere, text, … })`: Ereignis für Leitstand, Tagebuch und andere Module (`art` beginnt mit dem Modulnamen:
  `bahnen-stillstand`). Schwere 1 (Hinweis) bis 4 (Alarm Rot).

## Module und was sie offenlegen

| Modul | Inhalt | `lage` (Auszug) | Abnahmepunkte |
|---|---|---|---|
| `bahnen` | Fahrphysik der 7 Schienenbahnen, Boote, Gondeln, Turm; Blöcke, Züge, Status, Kapazität, Stillstand, Evakuierung der Bahn | je Fahrgeschäft `{ status, zuege, proStunde, wartezeit, g: { max, min, seit } }` | 5, 6, 7, 8 |
| `gaeste` | Gästestrom auf dem Wegenetz, Verteilung, Gedränge, Warteschlangen, Zeitfenster, Hunger, Räumung über die Notausgänge, Sektortore | je Bereich und Wegabschnitt Personen und Dichte, je Ort Schlange | 3, 4, 19, 20 |
| `betrieb` | Personal nach Schichtplan (395), Tagesablauf, Warenweg (Anlieferung, Zentrallager, Teillager, Küchen), Wäsche, Reinigung, Abfall | je Station Soll und Ist, je Lager Bestand und Meldebestand | 15, 16 |
| `netze` | Strom mit Notstrom, Kälte, Wärme, Wasserkreislauf, Daten als Netze; Sensoren und Wartung; Ausfälle | je Netz `{ ok, last, reserve }`, je Verbraucher versorgt ja/nein | 14 |
| `sicherheit` | Teams, Wege der Bereitschaft mit dem Kart durch die Gänge, Alarmstufen, die neun Abläufe aus Detailbuch I, Medizin | Alarmstufe, laufende Abläufe mit Schritt, Eintreffzeit je Punkt | 17, 18, 21 |
| `leitung` | Christian als Parkleiter: Preise, Öffnung, Besetzung, Bestellungen, Wartungsplan; Umsatz, Zufriedenheit, Tagesbericht, Monatsbilanz; die Automatik für Casual | Umsatz, Auslastung, Zufriedenheit, offene Entscheidungen | – |

Zusammengesetzt werden sie in `js/park/sim/bund.js` (`docs/park/sim-bund.md`); `js/park/sim/index.js` reicht ihn an die Welt weiter. Allein
testet jedes Modul sich mit einem eigenen kleinen `ctx` (Vorlage: `test/park/sim-hilfe.mjs`, legt der erste an, der sie braucht;
gleiche Datei bei allen heißt: beim Zusammenführen bleibt eine).

## Dateien

| | je Modul `<modul>` |
|---|---|
| Code | `js/park/sim/<modul>/index.js` und alles weitere unter `js/park/sim/<modul>/` |
| Abgeleitete Daten | `js/park/sim/<modul>/*.gen.js`, erzeugt von `tools/park/sim_<modul>.py` oder `.mjs` |
| Tests | `test/park/sim-<modul>*.test.mjs` |
| Übergabe | `docs/park/sim-<modul>.md` (Befehle, Kennzahlen, Annahmen, Messwerte der Abnahmepunkte, was fehlt) |

Niemand fasst an: `js/park/daten.gen.js`, `tools/park/sim_daten.py`, dieses Dokument, Dateien anderer Module, alles außerhalb von
`js/park/sim/<modul>/`, `tools/park/sim_<modul>*`, `test/park/sim-<modul>*` und `docs/park/sim-<modul>.md`.
