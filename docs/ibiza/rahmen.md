# Rahmen: Zusatzkarten (Runde vom 26.12.2026)

Kein Paket. Der Rahmen kann jetzt Karten außerhalb von `js/quest/ibiza.js`: Ibiza-Stadt, Dach, Tunnel, Meer und einzelne Räume. Die Anleitung mit
Kleinstbeispiel steht im Leitfaden: `docs/ibiza-welt.md`, „Runde vom 26.12.2026“ → „Zusatzkarten: so geht es“. Hier steht, was dafür wo geändert wurde.

## Dateien

Neu:

- `js/quest/karten/index.js` (`KARTEN`), `js/ibiza/orte/index.js` (`ZUSATZ_ORTE`): die beiden Verzeichnisse, anfangs leer. `.gitattributes` führt sie mit
  `merge=union` zusammen (die Zeilen aller Branches bleiben stehen).
- `tools/ibiza/zusatz.py`: `mission`, `backe`, `schreibe`, `raum`, `selbsttest`.
- `test/ibiza-welt/zusatzkarten.test.mjs`, `test/ibiza-welt/probe/karten.js` (vier Probekarten, nur im Test angemeldet).

Geändert:

- `js/ibiza/kern.js`: `setKarten`, `karteWelt`, `aussen`, `massstab`, `kartenName`; Bedingung `draussen` gilt auch für `welt.frei`; `orte: { '<id>': { name } }` benennt einen Ort.
- `js/ibiza/figuren.js`: `heimTuer(karten, id)`; `baueNetz` hängt `back` an die Heimtür (Resort: Außentür wie bisher; Zusatzkarte: `welt.tuer` oder die Tür der Karte davor).
- `js/ibiza/welt.js`: meldet Karten und Pläne an; Reise ohne Weg sagt `welt.hin` / `welt.zurueck`; eigener Plan je Karte ohne Tür nach draußen; Maßstab, Ortsname,
  Regenschutz, Licht und Umschauen fragen `K.aussen` / `K.massstab` / `K.kartenName`; API `heimTuer(id)`, `karte`.
- `js/ibiza/wege.js` (`planDazu`, `planVon`, Namen benannter Orte), `js/ibiza/ui.js` (Plan mit Titel, nicht quadratische Karten), `js/ibiza/licht.js` (Laternen und Wandlampen
  auf jeder Karte unter freiem Himmel), `js/ibiza/verfolgung.js`, `js/ibiza/eigenleben.js`, `js/ibiza/index.js` (`ZUSATZKARTEN`).
- `js/app.js`: Zusatzkarten liegen bei den Innenkarten; `ibiza.back` trägt die Karte (`{ karte, x, y }`), der Ausgang führt an die Tür, durch die man kam, auch auf
  einer Zusatzkarte; `ibizaHeim`.
- `js/quest/view.js`: Regen und Himmel nach `mission.welt.frei` (`wxFrei`), keine Flutkarte und kein Hochwasser auf Zusatzkarten.
- `js/ibiza/orte.gen.js` und `tools/ibiza/orte.py`: `ORTE` nimmt `ZUSATZ_ORTE` auf (der Generator schreibt genau diese Zeilen; nachgerechnet, die Datei kommt gleich heraus).
- `tools/make_sw.py`: Muster `js/quest/karten/*.js` (nicht ausgeführt).
- Tests: `hilfe.mjs` (`HOTEL`, `ZUSATZKARTEN`, `testWelt({ karten })`), `test/ibiza.test.mjs` und `figuren.test.mjs` prüfen das Resort ohne Zusatzkarten.
- In Paketordnern, weil sie sonst mit der ersten Zusatzkarte brechen: `js/ibiza/entdecken/hilfen.js` (`erreichbar` kennt Zusatzkarten), `entdecken-orte.test.mjs` und
  `fahndung-suche.test.mjs` (zählen das Resort; die Aussagen fürs Resort sind dieselben).

## Ausprobieren in der Konsole

Adresse mit `?debug=1&slot=7`, eine Zusatzkarte muss eingetragen sein:

```js
__welt.versetze({ karte: 'stadt', at: [150, 200] })      // oder { ort: 'stadt.bushalt' }
__welt.karte                                              // 'stadt'
__welt.stelle({ zeit: '23:30' }); __welt.stelle({ zeit: '13:00', wetter: 'regen' })
__welt.plan()                                             // eigener Plan, wenn die Karte welt.hin oder welt.zurueck hat
__welt.reiseNach('pool-palace')                           // sagt welt.zurueck
__welt.heimTuer('stadt-kathedrale')                       // { karte: 'stadt', x, y }
```

Im Firefox angesehen (zwei vorübergehend eingetragene, gebackene Probekarten aus `zusatz.py raum`, danach wieder entfernt): Betreten über Debug, Tag, Nacht mit Mond und
Wandlampen, Regen, „Land unter“ ohne Hochwasser, Plan, Tipp aufs Gebäude → Raum, Ausgang → zurück an die Tür der Zusatzkarte, Neuladen → wieder im Raum, zu Fuß über
`welt.tuer` ins Resort. Keine Fehler in der Seite.

## Erfunden

- Über den Auftrag hinaus, weil es sonst gefehlt hätte: `welt.zurueck` (Satz für den Rückweg, die Zielkarte `out` hat kein `welt`), `welt.tuer` (Ausgang eines Raums, in den
  keine Tür führt), `welt.plan` (eigener Plan je Karte), `THEME` im Raum-Modul, `K.aussen`, Nachtlichter auf Karten unter freiem Himmel.
- Die Probekarten und ihre Texte (Probeinsel, Probehaus, Probekeller, Probebude, „Probeboot“) gibt es nur im Test.

## Offen und ungeprüft

- Eine Karte für alle: Trupps auf verschiedenen Karten gibt es nicht. Einzelsteuerung trennt innerhalb einer Karte (auch auf Zusatzkarten, im Test), beim Kartenwechsel sind
  alle wieder beisammen. Soll ein Teil der Familie im Hotel bleiben, während der Rest in der Stadt ist (Paket `ausflug`), braucht das eine eigene Lösung.
- Die Tür-Logik in `js/app.js` (`ibizaPortal`, `ibizaAn`) hat keinen Node-Test (hängt am DOM); sie ist im Firefox durchgegangen, das Türnetz dazu im Test.
- Nicht am Handy geprüft. Nicht geprüft: eine wirklich große Zusatzkarte (300 × 260 Felder) in der Ansicht; im Test nur 120 × 80 Felder durch das Werkzeug.
- Statisten der Kulisse, Schattenkarte, Sonnenschirme und Bummelzug kennen nur das Resort.
- Pakete, die über alle Orte gehen und das Resort meinen, sehen jetzt auch Zusatzorte. Zwei Tests sind angepasst; ob Paketcode (z. B. Regeln nach `kind:` oder `tag:`) auf
  Stadtorte passt, zeigt sich erst mit echten Karten.
