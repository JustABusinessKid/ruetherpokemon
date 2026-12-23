# Ibiza-Missionen: Führung

Jede der 16 Missionen sagt oben, was jetzt dran ist (höchstens 42 Zeichen, „was: wo“), und legt die goldene Spur dorthin.

## Bausteine (`js/ibiza/missionen/ansage.js`)

| Baustein | Was |
|---|---|
| `ansage(regie, zeigt)` | setzt die Führung aus `js/quest/schritte.js` zu einer eigenen `mission.regie`. `zeigt(st)` liest aus dem Stand ab, was dran ist: `{ text, zu: [Ziele] }`, leeres `zu` = warten. Es gibt keine feste Reihenfolge |
| `reihum(st, je)` | im Team: Die Ansage gilt dem nächsten Rüther, der nichts zu tun hat (`wer` am Ziel) |
| `satt(ms)` | wer gerade jemanden festgequatscht hat, achtet so lange auf keinen; wer nur dasteht, für immer |
| `bei`, `nah` | Punkt als Ziel, Liste nach Entfernung |

Vor dem ersten Schritt gibt es `st.iw` noch nicht, gezeichnet wird hinter dem Briefing aber schon: Bis dahin steht `objective.label` oben.

## Weg zur Mission

`gehoert(k)` in `folgen.js` füllt „Man hört“ unter „Heute“: höchstens vier Einträge, spielbare zuerst („jetzt“), sonst mit Uhrzeit oder Wetter („dann“).
Unentdeckte erscheinen als Satz der Figur, die den Hinweis gibt, nicht mit dem Namen der Mission.

## Haken in gemeinsamen Dateien (Blöcke `ibiza:missionen`)

- `view.js`: `regie.bleibt(st, u)` (steht am Hebel, geht bei „Alle“ nicht mit); Randzeiger lädt sein Bild selbst; Tipp auf eine Figur am Ende der Spur
  schickt dorthin (`amZiel` in `tippen.js`); wer bei einem Hebel losgeschickt wird, ist einer ohne Last.
- `engine.js`: `zu` am Koffer nie mehr als das Team groß ist. `flut.js`: Koffer nimmt, was am besten passt.
- `welt.js`, `ui.js`: „Man hört“.

## Testspieler (`test/ibiza-welt/missionen-anzeige-tu.mjs`, `missionen-anzeige.test.mjs`)

- `mitAllen(tu)`: folgt nur Anzeige und Spur, ganzes Team. Grenzen je Mission in `GRENZEN` (Sekunden, erwischt).
- `mitHandy(tu, sicht = 9)`: sieht nur 9 Felder weit, tippt sich an der Spur entlang, 2,5 s je Entscheidung. Der erste Spieler war zu optimistisch: Der
  Liegen-Krieg war mit ihm grün und im Browser verloren.
- Ein Test ruft Ansage, Leiste und Knopf jeder Mission vor dem ersten Schritt auf.

## Im Browser bis zum Erfolg gespielt (375 px, Zeigerereignisse auf der Spielfläche, 23.12.2026)

Ein Skript tippt auf Spur und Ziel und lässt nach jedem Tipp 0,7 s Spielzeit vergehen; ein Mensch, der liest, braucht länger.

| Mission | Variante: Zeit / erwischt |
|---|---|
| Buffet | `abend` 290 s / 7 · `bus` 250 s / 7 |
| Lange Hose 1 | `nord` 61 s / 0 · `geburtstag` 57 s / 1 |
| Lange Hose 2 | `eine` 83 s / 2 · `zwei` 86 s / 0 |
| Lange Hose 3 | `rasen` 111 s / 1 · `kinder` 134 s / 1 |
| Nur noch Bier | `fruehschoppen` 157 s / 0 · `polonaise` 274 s / 0 |
| Liegen-Krieg | `handtuchtrupp` 126 s / 3 · `laenderspiel` 100 s / 4 |
| Sauna | `vormittag` 123 s / 1 · `grundreinigung` 132 s / 4 |
| Masterclass | `ausgebucht` 142 s / 4 · `kaffeepause` 93 s / 6 |
| Strandverkauf | `mittag` 260 s / 6 · `siesta` 283 s / 8 |
| Unlimited Credits | `vormittag` 265 s / 7 · `bus` 239 s / 5 |
| Land unter | `eingang` 249 s / 8 · `rueckseite` 346 s / 9 |
| Rafting | `flamingo` 250 s / 3 · `kraemer` 251 s / 4 |
| Abreise 1 | `checkout` 300 s / 5 · `geraeumt` 229 s / 4 |
| Abreise 2 | `vorfahrt` 124 s / 6 · `stichstrasse` 130 s / 5 |
| Abreise 3 | `kueche` 114 s / 5 · `fundbuero` 112 s / 6 |
| Abreise 4 | `westwind` 133 s / 5 · `nordost` 139 s / 6 |
