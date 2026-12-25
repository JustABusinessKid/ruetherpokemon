# Ibiza-Welt, Paket „rollen“: Falsche Identitäten

Wer Dienstkleidung trägt, wird für echt gehalten: Koch, Bademeister, Arzt, Animateur und Hotelinspektor. Leute kommen von selbst und wollen etwas, jede
Antwort hat eine Folge in der Welt, und wie lange es gutgeht, steht als Glaubwürdigkeit da.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/rollen/index.js` | setzt die Teile zusammen (`vereine` aus `weltlauf/hilfe.js`), „Man hört“, Haken |
| `rolle.js` | `ROLLEN` (wer passt, Arbeitsplatz, offener Personalbereich, was die Verkleidung verdirbt, Schicht), eigener Teil im Spielstand (`clean`, `P`), Glaubwürdigkeit (`glaube`), Auffliegen, Trinkgeld, Mitarbeiter des Monats, Schicht |
| `kleidung.js` | die fünf Kleidungsstücke, `QUELLEN` und die Stellen dazu, Rollenbuch, Dienstplan, Aushang, Fotos am Brett |
| `anliegen.js` | 39 Anliegen als Daten (je 9 für die vier Rollen, 3 für den Inspektor), Wurf und Antwort (`antworte`), Wachen mit `nebenbei` |
| `folgen.js` | 16 Ereignisse, 13 Figuren, Tagesgericht-Karte, Kisten, Flagge, Schild, Luftmatratze, `ECHO` (was andere heute und morgen dazu sagen), Anrede je Rolle |
| `kollegen.js` | sechs echte Kollegen, Gefallen und Rückendeckung, Verpfeifen, Familie, Krämers, Doctora Vidal |
| `inspektor.js` | acht Beanstandungen, Auftritt an der Rezeption, Suite, Fax, Señor Salgado, fünf Enden, Auszug |
| `art/ibiza-welt/rollen/` | 25 PNG aus `rollen.py`: `python -B art/ibiza-welt/rollen/rollen.py [--blatt übersicht.png]` |
| `test/ibiza-welt/rollen-{anliegen,rolle,folgen,inspektor,spiel}.test.mjs`, `rollen-hilfe.mjs` | Tests zu jedem Punkt und der Hauptweg durch die Laufzeit |

## So läuft es

- **Einstieg:** Aushang „Personal gesucht“ an der Rezeption (steht unter „Man hört“) gibt das **Rollenbuch**. Darin je Rolle: wo die Kleidung hängt (mit Weg), wer in
  der Familie taugt, Bestwert, heute. Wer die Kleidung ohne Buch findet, bekommt es dazu.
- **Kleidung:** Koch: Haken in der Hotelküche (15–17 Uhr, Carmen hat Pause), Koch im La Sal (Ausrede oder Dosenbier). Bademeister: Marlon, Wäscherei, Laden bei
  White Island. Arzt: Spind im Spa, Jörg. Animateur: Paco, Spind im Personalraum, Laden. Klemmbrett: Kongress-Foyer, Rezeption.
- **Glaubwürdigkeit** (`rollen-glaube`, 0–100, je Rolle und Tag; am Körper sichtbar als Zustand „Für echt gehalten“, „Geht als echt durch“, „Rolle wackelt“). Start 25 + 45 × Eignung.
  Alle zehn Minuten am Arbeitsplatz: betrunken −8, falsche Kleidung −5, zwei Rollen zugleich −5, sonst langsam bis 60. Rollentausch in der Gruppe −15, Familie −8 (höchstens zweimal am Tag).
  Ab 35 steht der Personalbereich der Rolle offen (`entdecken-geduldet`); wer mitläuft, gilt als Praktikant.
- **Bei null** fliegt man auf: rennen (`tat` und `jagd`; gefasst = Kleidung eingezogen, sie ist wieder zu holen), komischer Ausweg (Wurf) oder mithelfen (40 Minuten, bringt Ruf). Am nächsten Tag geht es wieder, etwas misstrauischer.
- **Lohn:** jede dritte gute Antwort Trinkgeld. 90 Minuten im Dienst, vier gute Antworten und Wert ab 60: Mitarbeiter des Monats (echtes Gesicht im Rahmen, Lobby und Personalraum) und ein
  Dienstplan mit eigener Schicht am nächsten Tag. Eine halbe Stunde da gewesen: Lohntüte. Nicht da gewesen: „unentschuldigt“, und das Personal sagt es.
- **Kollegen:** Carmen, Oberkellner, Marlon, Poolboy, Doctora Vidal, Paco sprechen einen einmal am Tag an: Ausrede, Wahrheit gegen Gefallen (dann hält er einmal dicht und stellt sich dazu, wenn es
  wackelt) oder weggehen. Bei Personal-Ruf ab −12 hilft kein Gefallen mehr, dann wird gerufen.
- **Inspektor:** drei von acht Beanstandungen, dann an der Rezeption „Hotelinspektion“. Suite = `wing-5000.zimmer-5102`: gleich geschnitten wie das eigene Zimmer, umgestellt wird nur
  `flags.zimmer` (alt in `rollen-zimmer`) und das Bändchen (alt in `rollen-band`). Uhr `insp.n` in Urlaubsminuten: 45 Fax, 90 Taxi, 170 steht er vor einem. Enden: abmelden, Wirtschaftshof, Kollege (drei Fragen),
  bestechen (zwei Dosenbier oder 1000 Sats), auffliegen. Nach Wirtschaftshof und Bestechung bleibt die Suite bis 11 Uhr am nächsten Tag, als Kollege bis 22 Uhr. Beanstandetes ist drei Tage lang behoben.

## Kennungen für andere Pakete

- Dinge: `rollen-koch`, `rollen-bademeister`, `rollen-arzt`, `rollen-animateur`, `rollen-klemmbrett`, `rollen-buch`, `rollen-dienstplan`. Tags der Kleidung: `rolle-koch`, `rolle-bademeister`, `rolle-arzt`, `rolle-animateur`, `rolle-inspektor`.
- Größe `rollen-glaube` · Zustände `rollen-sitzt`, `rollen-geht`, `rollen-wackelt`, `rollen-verrusst`.
- Figuren `rollen-vidal`, `rollen-salgado` (Tag `rollen-salgado`), Statisten mit Tag `rollen-gast`. Ereignisse `rollen-salgado-da`, `-geht`, `-hof`, `-liegt`, `rollen-pommes`, `rollen-mumie`, `rollen-gym-…` und weitere.
- Zähler `rollen-aufgeflogen`, `rollen-witz`, `rollen-monat`, `rollen-schicht`, `rollen-gefehlt`, `rollen-gedeckt`, `rollen-suite`, `rollen-inspektion`. Sammlungen `rollen-rollen`, `rollen-maengel`, `rollen-enden`.
- Flags `rollen-zimmer`, `rollen-band`: nur gesetzt, solange die Gruppe in der Suite wohnt.
- Benutzt von anderen: `weltlauf-poolsperrung` (selbst ausgelöst), `entdecken-geduldet`, `entdecken-carmen.salz`. Fehlt eins, läuft der Rest weiter.

## Ausprobieren

```
__welt.stelle({ zeit: '13:00', gib: { 'rollen-koch': 1, 'rollen-buch': 1 } }); __welt.versetze({ ort: 'la-sal.buffet' })   // in der Tasche aufsetzen, herumlaufen
__welt.stelle({ zeit: '10:30', gib: { 'rollen-bademeister': 1 } }); __welt.versetze({ ort: 'pool-palace' })
__welt.stelle({ zeit: '09:30', gib: { 'rollen-klemmbrett': 1, dosenbier: 2 } }); __welt.versetze({ ort: 'la-sal.buffet' })   // Beanstandungen, dann Rezeption
__welt.stand.pakete.rollen.insp.n = 88      // gleich hält das Taxi
__welt.sprich('rollen-salgado')
```

## Ausgedacht

Doctora Vidal und Señor Salgado, die Beanstandungen, alle Gäste mit Anliegen, die Zimmernummer der Suite als „Suite“ und die Vorgeschichten der Rüthers im Dienst.

## Geänderte gemeinsame Dateien

- `js/ibiza/kern.js` (`tageswechsel`, Block `ibiza:rollen`): Selbst ausgelöste Ereignisse (`s.eigen`) verfallen nach einem Tag auch im laufenden Spiel, bisher nur beim Laden. Eingetragen in `rahmen.test.mjs`, Test in `rollen-folgen.test.mjs`.
- `liegen-ruf.test.mjs`: Die Figur „ohne Merkmal“ hatte das Tag `gast`, an dem jetzt Echos hängen. `missionen-folgen.test.mjs`: zählt unter „Man hört“ nur noch Missionen.

## Bekannt

- Zwischen 10:32 und 11:00 stehen die Rentner der Wassergymnastik im Palace-Pool und „warten, bis es losgeht“, auch während einer Poolsperrung (Plan im Paket gaeste, `bau.js`; galt schon vorher für die geloste Sperrung).
