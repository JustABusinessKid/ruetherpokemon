# Paket monat: der Februar im normalen Spiel

Code: `js/jahr/park.js` (importfrei), `css/park/monat.css`, `art/park/monat/` (gemalt von `monat.py`, `python -B art/park/monat/monat.py`).
Eingehängt in `js/jahr/index.js` als `m02-park`, 1.2. bis 28.2.2027. Kein Paket der Welt: `js/park/index.js` kennt es nicht.

## Was der Spieler sieht

- **Karte:** Banner mit den Zahlen des letzten Parktags, Ticker mit eigenen Zahlen, Stops als „Popcornwagen“, Luftballons und Popcorn an den
  Rüthers, Direktorenmütze auf der Haunebu, Fundstücke im Gelände: Wegweiser (Entfernung), Drehkreuz (100 Sats am Tag, sonst „Du bist Nummer …“), Ballon.
- **Event-Screen:** „Als Nächstes“ immer als erste Zeile, dann Tagesbericht mit dem Satz der Familie, Monatssumme, Fahrgeschäfte, Alben, Parkbuch,
  Anteilsschein; darunter der Charterflug, die Belohnungen (je Reihe die nächste Etappe, dann, was es schon gab, mit dem Namen des gelosten Rüthers) und
  „Rangliste der Parks“. Am 28.2. geht die Übergabe an die alte Direktion vor, sobald die Ankunft vorbei ist (wie im Paket `einzug`).
- **Rangliste der Parks:** eigener Screen, umschaltbar Umsatz und Zufriedenheit, Name und Modus je Park. Ohne Netz steht der eigene Park allein da.
  In der großen Rangliste steht je Spieler eine Zeile dazu.
- **Variante „Parkdirektor“:** Mütze, Amtskette und Generalschlüssel über dem echten Gesicht, jeder vierte Rüther im Februar.
- **Shop:** Anteilsschein am Drehkreuz. **Profil:** elf Erfolge, am 28.2. der zwölfte. **Silvester 2027:** eine Karte im Jahresrückblick.
- Vor dem 1.2. und ab dem 1.3. ist nichts davon da. Es bleiben gefangene Parkdirektoren und nicht eingelöste Belohnungen „nach Wahl“.

## Woher die Zahlen kommen

`stand(save.park, sys)` liest den rohen Stand der Welt, jedes Feld darf fehlen:

| Wert | Stelle |
|---|---|
| Parktage, Gäste, Umsatz, Zufriedenheit, eigene Entscheidungen | `sys.summe` bis zum Parktag `bis`, dazu die Tage danach aus `pakete.sim.stand.m.leitung` (`tage`, `heute`): Die Simulation behält nur 28 Tage |
| Satz der Familie | `pakete.sim.stand.m.leitung.bericht` |
| angekommen | `einmal['ankunft-da']`, ersatzweise ein gespeicherter `ort` |
| umgetauft, Modus | `flags['eigentuemer-umbenannt']`, `flags['sim-modus']` |
| Ankunft und erste Stunde laufen | `flags['ankunft-schritt']`, `flags['einzug-schritt']` |
| Schlüssel zurück | `einmal['einzug-finale-fertig']` |
| Fahrgeschäfte | `zaehler['bahnen-<x>']` oder `zaehler['akt:bahnen-<x>-fahrt']`, 14 Stück (`BAHNEN`) |
| Viktor nass, versteckte Betten, nur nachts | `zaehler['bahnen-viktor-nass']`, `alben['hotels-naechte']`, `alben['nacht-nur']` |
| Entdeckungen | Summe aller Alben |

`test/park/monat-kennungen.test.mjs` prüft jede Kennung gegen ihr Paket, sobald es nicht mehr leer ist.

## Eigener Stand

`save.jahr['m02-park'].sys`: `lohn` (abgeholte Etappen, `true` oder der geloste Rüther), `abgerechnet`, `bezahlt`, `verdient` (Anteilsschein), `summe` (`bis`, `tage`, `gaeste`,
`umsatz`, `punkte` = Zufriedenheit mal Gäste, `selbst`: alle abgeschlossenen Parktage, auch für den Jahresrückblick), `besuch` (ein Besuch aus dem Februar ist noch nicht abgerechnet).

**Abgerechnet wird beim Abreisen**, mit Etappen, Anteilsschein und Erfolgen, auch nach Mitternacht am 1.3.; wer die App in der Welt schließt, bekommt es beim nächsten Start.
Ein Besuch, der erst nach dem 28.2. beginnt (Debug-Menü), zählt nicht. Gezählt wird außerdem bei jedem Online-Abgleich, auch mitten im Besuch. Grenze: Wer in einem einzigen
Besuch ohne Netz mehr als 28 Parktage schafft, dem fehlen die ersten davon. Felder im sync: `parkumsatz`, `parkzuf`, `parkname`, `parksim`; nur im Februar und erst ab dem ersten Tagesbericht.

## Ergänzungen am Rahmen

- `WELT.mitStand(lies)` (`js/ibiza/welt.js`): Die Ladetafel folgt dem Namen im Stand, auch ohne Charterflug. Ein Paket darf `worte.ort` zuweisen, es bleibt ohne Wirkung.
- Erfolge mit `from`, `to`, dazu `api.erfolge()` (auch nach dem `to`), und `news(z, api)` (`js/jahr/kern.js`).
- Meldungen (`js/ui.js` `toast`): Belohnungen (`kind: 'achievement'`) warten, bis Platz ist, statt sich zu verdrängen. Die Zusatzzeile der großen Rangliste bricht um (`css/app.css`).

## Tests

`monat-februar` (Fenster, Kopf, Etappen, Erfolge, Shop, Rangliste, Deko, Rückblick), `monat-kennungen`, `monat-rahmen`, dazu `einstieg` (Weg hinein, Geheimhaltung).
