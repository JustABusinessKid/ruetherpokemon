# Playa Rüther (m08-ibiza): August 2027

Fenster 1.–31.8.2027, Nachfrist bis 3.9. Der Monat ist einteilig: Missionen, Finale und alles, was man erlebt, stehen in der offenen Welt
(`js/ibiza/`, `docs/ibiza-welt.md`). Hier stehen der Weg dorthin und das Drumherum. Keine `missionen.js`, keine Arena, kein Missionsmenü.

## Was gebaut ist

| Punkt | Wo | Wie |
|---|---|---|
| Fenster, Nachfrist | `welt.js` `nach: 3`, `js/jahr/kern.js` `nachfrist` | Vom 1. bis 3.9. stehen September und „Playa Rüther“ nebeneinander; in der Nachfrist bleiben Kopf, Charter-Ziel und Etappen, alles andere ist aus. Erfolge und Dex-Zeile bleiben. |
| Hinfliegen | `welt.js` `charter` (`welt: true`), `js/app.js` `weltFlug`, `weltBetreten`, `weltVerlassen` | Charter-Haunebu mit Flug, Landung in der Welt, beim ersten Mal mit der Ankunft. Ohne 20-Minuten-Grenze. „Abreisen“ führt zum Event-Screen, außerhalb des Fensters (Debug) zur Karte. |
| Event-Screen | `urlaub.js` `kopf`, `js/jahr/ui.js` | Urlaubstag, Abenteuer, Entdeckungen, vollste Sammlung, Neues vom letzten Besuch, letzter Tagebucheintrag, Wetter vor Ort, Heimflug. Nennt keine Mission. |
| Finale | `welt.js` `weltSperre`, `js/ibiza/kern.js` `missionOffen` (`env.zu`) | Alle vier Abschnitte der Abreise bis 30.8. zu: „Nach Hause geht es am 31.8.“ Danach gelten ihre eigenen Bedingungen. Außerhalb des Fensters sperrt nichts. |
| Regentage | `urlaub.js` `schauer`, `wetter` | Vorhersage mit Uhrzeit auf Banner, Event-Screen und im Ticker, gerechnet aus dem Zeitplan der Welt. |
| Varianten | `skins`, `css/jahr/m08-ibiza.css`, `art/jahr/m08-ibiza/skin-<rüther>.png` | „Ibiza“, 25 % der Spawns: Sonnenbrand mit hellem Brillenabdruck, Sonnenbrille auf dem Kopf, Hand mit Bändchen; je Rüther ein Overlay über dem echten Gesicht. |
| Etappen | `urlaub.js` `ETAPPEN` | Eingecheckt (2 Super-Münzen), 3 Abenteuer (episch), 60 Entdeckungen (3 Super-Münzen), 6 Abenteuer (episch nach Wahl), 200 Entdeckungen (legendär), Abgereist (legendär nach Wahl). |
| Deko | `welt.js` `deco`, `stops`, `news`, `mix`, CSS | Schirme und Liegen an den Markern, Poolbar statt Dosenbier-Stop, belegte Liegen zum Antippen, Strohhut auf der Haunebu, Ticker, Sprüche. |
| Shop | `welt.js` `shop` | „Ferienwohnrecht, Playa Rüther“, 4.999 Sats, einmal, dazu eine Super-Münze. |
| Erfolge | `welt.js` `ERFOLGE` | Die sechs aus dem Plan („Abgereist“ erst ab 31.8. zu sehen), dazu „Lobby-Cup“, „Einmal alles“, „Diaabend“, „Handtuch-Zoo“. |
| Zu zweit | `js/lobby.js` `nachladen`, `ohneWelt` | Der Gast darf auch über das Profil kommen: Seine Welt lädt, sobald der Gastgeber das Rennen wählt. In der Liste steht es nur, wenn es an der Startstelle gewählt wurde. |
| Sats | `js/jahr/kern.js` `weltKonto` | Einnahmen und Ausgaben zählen im normalen Spielstand, aber nie mit Sats-Faktor (sonst wäre der Safe an einem Geburtstag eine Gelddruckmaschine). Was nach dem 3.9. im Safe liegt, kommt einmal per Post. |
| Laden | `js/app.js` `weltLaden`, `ladeTafel`, `karteDa` | JavaScript erst beim Hinfliegen, mit Anzeige. Die gröbste Kartenstufe muss da sein, bevor es losgeht, ebenso an jeder Tür, bei jeder Rückkehr und vor jeder Mission; sonst Meldung statt schwarzem Bild. |

Rangliste: sync-Feld `playa` („12 Urlaubsfunde“). Rückblick: Karte `m08-funde`. Spielstand: `save.jahr['m08-ibiza'].sys` (`urlaub.js` `clean`).

## Regentage im August 2027

Nass (Regen, Flut, 25 Minuten danach) ist es je mindestens 30 Minuten an 3 Mittagen (12–14 Uhr: 10., 14., 22.8.) und 5 Abenden (18–21 Uhr: 3., 10., 14., 20.,
22.8.). Kein Schauer beginnt nach 21 Uhr. Wer abends erst ab 20 Uhr spielt, trifft im August keinen; mittags bleiben ihm die drei Tage. Beide
Regenmissionen sind keine Bedingung für die Abreise.

## Änderungen in gemeinsamen Dateien

- `js/jahr/kern.js`: `nach` am Monat, Charter-Ziele mit `welt`/`nach`, `weltZiel`, `weltSperre`, `weltKonto`, `kopf` in `schau`, `api.ibiza()`.
- `js/jahr/ui.js`, `css/jahr.css`: Kopf ohne Missionsliste. `js/jahr/index.js`, `index.html`: zwölfter Monat.
- `js/app.js`, `js/lobby.js`: siehe oben. Der Debug-Einstieg nimmt denselben Weg; die reine Kartenvorschau ohne Welt gibt es nicht mehr.
- `js/quest/view.js`: Wetter der Welt an der Event-Uhr (`?date=`), Kartenstand unten links nur mit `?debug=1`.
- `js/ibiza/kern.js` (`env.zu`), `missionen/folgen.js` (Hildegard schickt erst zum Packen, wenn man darf), `ui.js` (Knopf „Test“ nur mit
  `?debug=1`), `welt.js` (Wetter an der Event-Uhr), `uhr.js` (ablaufendes Wasser zählt als „nach der Flut“: Vorher waren die Startstellen der
  Regentage mitten im Schauer minutenlang zu).
- Tests: Der Probemonat hat den August in seinen Dateien für sich (`m08-ibiza` ruht dort).

Tests: `test/jahr/m08-ibiza-welt.test.mjs`, `-regen`, `-einstieg`.
