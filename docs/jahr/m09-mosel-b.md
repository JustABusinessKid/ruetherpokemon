# Weinlese an der Mosel (m09-mosel), Agent B: Welt

Fenster 1.–30.9.2027. Gebaut ist alles, was der abgenommene Plan (Fassung 2, Nummern 1 und 10–14) der Welt-Hälfte zuweist.

## Annahmen über den Partner (Agent A)

- Missions-Kennungen aus der Tabelle „Feste Kennungen“: `m09-wohnwagen`, `m09-duschpflicht`, `m09-fruehsport`, `m09-kiosk`,
  `m09-weinlese`, `m09-federweisser`, `m09-kanu`, `m09-flammen`. Daran hängen fünf Erfolge und acht Postkarten-Motive (je Mission
  eins, mit dem ersten Erfolg). Solange A der leere Stub ist, bleiben diese acht Motive und fünf Erfolge unerreichbar, nichts bricht.
- Inventar `postkarte` (laut Tabelle `give` von A): B deutet es als **Blanko-Postkarte**. Eine Blanko-Karte klebt im Album ein Motiv
  nach Wahl ein, das es sonst nur durch Fänge gibt (nie ein Missions-Motiv). Vergibt A keine, fehlt nichts: Alle 30 Motive sind auch
  ohne erreichbar. Anzeigename für `names`: „Blanko-Postkarten“.
- Variante `camping` ist angelegt (A darf sie in Belohnungen nennen).
- Keine weiteren Kennungen von A gebraucht.

## Was gebaut ist

| Planpunkt | Wo | Kennung |
|---|---|---|
| 1 Charter-Haunebu fliegt gratis | `js/jahr/m09-mosel/welt.js` `arenas` (`charter: true`, `lat`/`lon` an der Moselschleife, kein echter Betrieb) | Ziel `m09-campingplatz` |
| 1 Stefan ist Camping-Nachbar mit Campingkocher und Bulletproof Coffee | `welt.js` `STEFAN`, `patches` (Sprüche im Kieser-Kampf, nur 1.–30.9.), `deko` (Kocher neben dem Arena-Schild, antippen = Spruch), Kulisse `bg-campingplatz.png` (zwei Stühle, Kocher), Motiv „Stefans Campingkocher“ | Deko `m09-kocher` |
| 10 Arena „Campingplatz Mosel“ | `welt.js` `arenas`: bleibt dauerhaft, Level „Anmeldung“, „Kurtaxe“, „Mittagsruhe“, „Abmahnung“, „Platzverweis“, `refund: 0` | `m09-campingplatz` |
| 10 Boss „Der Platzwart“ | `welt.js` `bosses`, `lines`; Bild `art/jahr/m09-mosel/b/boss-platzwart.png` (dieselbe Figur wie `art/q-platzwart.png`) | `m09-platzwart` |
| 10 Platzordnung (schnell) | Schaden 14 alle 2,4 s, Zettel fliegt | |
| 10 Wasser wieder an! (groß, gegen Viktor doppelt) | Schaden 30, `vs: { viktor: 2 }` | |
| 10 Ruhezeit (Betäubung) | `stun: 3000` | |
| 10 Stellplatzgebühr (nimmt Sats, Sieg gibt zurück) | `sats: { pct: 0.1, max: 500, min: 50 }` mit eigenen Posten, Rückgabe über `arena.refund: 0` (genau das Genommene) | |
| 10 Weinprobe (Heilung) | `heal: 50` | |
| 11 System „Postkarten“ | Logik `js/jahr/m09-mosel/b/postkarten.js`, Screen `b/screen.js`, Einstieg `welt.js` `system` | Online-Art `m09-karte`, sync-Feld `m09album` |
| 12 Camping-Rüther mit Anglerhut und Badelatschen, Dex-Zeile | `welt.js` `skins`, Overlay `css/jahr/m09-mosel-b.css` `.x-camping::before`, Bild `skin-camping.png` | Variante `camping` |
| 13 Zelte und Wohnwagen an den Markern | CSS: `body[data-jahr~="m09-mosel"] .spawn-icon::after` (abwechselnd Zelt und Wohnwagen neben jedem Rüther-Marker), dazu der Platz an der Mosel (`deko`, sechs feste Zelte und Wohnwagen um das Arena-Schild) | |
| 13 Weinstände statt Dosenbier-Stops | `welt.js` `stops` (Name, Bild, Abkühl-Text, Sprüche; keine Gebühr, kein Faktor) | |
| 13 Mücken, erstes Herbstlaub | `welt.js` `deko`: im Gelände verankert (Raster, fester Hash), Mücken schwirren (CSS), das Laub wird vom 1. bis 30. mehr; Herbstlaub auch im Weinberg der Kulisse | |
| 14 Erfolge | `welt.js` `achievements` | `m09-eingeparkt`, `m09-duschverweigerer`, `m09-geschwaenzt` („Frühsport geschwänzt“), `m09-fass` („Federweißer“), `m09-kanukoenig`, `m09-dauercamper` |
| Jahresrückblick | `welt.js` `wrapped`: Karte „Postkarten-Album“ (Albumpunkte, verschickt, bekommen) | `m09-album` |
| Sprüche, Ticker | `welt.js` `mix` (je Rüther drei Mosel-Sprüche, auch auf den Karten), `news` | |

### System „Postkarten“ im Einzelnen

- **30 Motive**, nichts davon zu kaufen (kein Shop-Eintrag): 8 aus den Missionen (erster Erfolg), 22 aus Fängen im September (Zahl der
  Fänge 5/15/30/50/80, dreimal derselbe Rüther, jeder Rüther als Camping-Variante, seltener/epischer/legendärer Fang, Fänge an
  3/7/14 Tagen, alle fünf an einem Tag). Tabelle `MOTIVE` in `b/postkarten.js`.
- **Bilder**: `art/jahr/m09-mosel/b/karte-00.png` bis `karte-29.png`. Jede Karte hat Löcher, durch die die echten Pixel-Gesichter
  (`sprites/<rüther>.png`) schauen; nur Stefan und der Platzwart sind gezeichnet. Die Lage der Löcher schreibt das Grafik-Skript nach
  `js/jahr/m09-mosel/b/karten-geo.js` (erzeugt, nicht von Hand ändern).
- **Eine Karte am Tag** an den anderen Spieler: eigenes Motiv, ein Rüther als Absender (Briefmarke), ein Spruch aus seiner Sammlung
  (Mosel-Grüße und seine alten Sprüche). Eine Online-Nachricht `m09-karte` `{ to, m, r, s }` (Muster `postfach`). Ein Fehlschlag beim
  Senden kostet den Tag nicht, ein Doppeltipp sendet nur einmal.
- **Album**: 5 Seiten mit je 6 Motiven. Eigenes Motiv 1 Punkt, vom anderen geschicktes Motiv 2 Punkte; eine Seite ist voll ab 6
  Punkten. Ohne Missionen oder Post vom anderen wird keine Seite voll (höchstens 5 Fang-Motive je Seite). Volle Seiten zahlen von
  selbst (auch ohne offenen Screen): 3.000 Sats, 2 Super-Münzen, 6.000 Sats, ein epischer Camping-Rüther, 12.000 Sats; alle fünf: ein
  legendärer Camping-Rüther nach Wahl.
- **Rangliste**: sync-Feld `m09album`, Zusatz „Album 12“ in der Ranglisten-Zeile (im Fenster).
- **Spielstand** `save.jahr['m09-mosel'].sys`, Form und Prüfung in `clean` (`b/postkarten.js`).
- Nach dem 30.9.: kein Einstieg, keine neuen Fänge, kein Senden mehr; Karten, die noch unterwegs sind, werden weiter ausgepackt, und
  volle Seiten zahlen weiter. Die Arena, ihre Erfolge und die Dex-Zeile bleiben.

### Dateien

- `js/jahr/m09-mosel/welt.js`, `js/jahr/m09-mosel/b/postkarten.js`, `b/screen.js`, `b/karten-geo.js` (erzeugt)
- `css/jahr/m09-mosel-b.css`
- `art/jahr/m09-mosel/b/mosel_b.py` und 45 PNGs (Boss, Kulisse, 5 Attacken-Requisiten, Variante, 7 Symbole und Deko, 30 Karten)
- `test/jahr/m09-mosel-b-arena.test.mjs`, `test/jahr/m09-mosel-b-postkarten.test.mjs` (der Stub-Test `…-b-welt.test.mjs` bleibt)

## Eigene Entscheidungen (im Plan offen)

- Level 2–4 der Arena: „Kurtaxe“, „Mittagsruhe“, „Abmahnung“.
- Werte des Platzwarts: 700 BTC; Platzordnung 14; Wasser wieder an! 30; Ruhezeit 3 s; Stellplatzgebühr 10 % (50 bis 500 Sats)
  plus 8 Schaden; Weinprobe 50. Keine benannte Wut-Phase (normale Wut bei halber Kraft).
- Die Arena bleibt dauerhaft (so stand es in Fassung 1; Fassung 2 sagt nichts anderes). Erfolg „Dauercamper“ = Arena gemeistert
  (in Fassung 1 steht er bei der Arena).
- Ort der Arena: Moselschleife (50.1035, 7.1128), Anschrift „Moselufer, Stellplatz 12“ ist erfunden.
- Spawn-Anteil der Camping-Rüther: 20 %.
- Die 30 Motive und ihre Bedingungen, die fünf Seitennamen, die Belohnungen der Seiten und des vollen Albums.
- „Zählt doppelt“: ein vom anderen geschicktes Motiv zählt 2 Punkte statt 1; dasselbe Motiv mehrmals geschickt zählt einmal.
- Der „Rüther“ auf der Karte ist der Absender (Briefmarke und Spruch), unabhängig davon, wer auf dem Motiv zu sehen ist.
- Missions-Motive verraten im Album vor dem Erhalt weder Namen noch Mission (nichts aus der Zukunft zeigen).
- Das Fach lässt zwei Karten je Absender und Tag durch (das Spiel sendet eine): Das Fach zählt Tage in fester Zeit UTC+1, eine Karte
  kurz nach Mitternacht ginge sonst verloren.
- Stefans Campingkocher gibt nur einen Spruch, keine Belohnung (nichts soll an einem Ort hängen).
- Kulisse: `art/bg-mosel.png` (der Platz aus „Nie wieder duschen“) als Grundlage, nur gelesen, mit Herbstlaub und Stefans Ecke.

## Notausgang

Keiner. Keine Datei außerhalb der eigenen geändert.

## Gemeinsame Tests, die mit gefülltem September reißen (nicht von mir geändert)

Der Probemonat liegt im August und prüft „nach dem Fenster“ an Tagen im September bzw. zählt Karten bis Dezember. Mit echtem
September-Inhalt stimmen drei Erwartungen nicht mehr; das trifft jeden Monat mit Charter, Stops, Deko oder `wrapped`:

- `test/jahr/fundament2.test.mjs` Zeile 64 (`at('2027-09-10')`): erwartet `J.charterZiele()` leer; jetzt steht `m09-campingplatz`
  darin. Abhilfe: `.filter(z => z.monat === 'm99-probe')`.
- `test/jahr/fundament2.test.mjs` Zeile 341: erwartet `vor + 1` Wrapped-Karten zwischen 31.7. und 28.12.; jede `wrapped`-Karte eines
  Monats ab August zählt mit (hier `m09-album`). Abhilfe: nur die Karte `m99-depot` prüfen.
- `test/jahr/probemonat.test.mjs` Zeile 274 (`at('2027-09-05')`): erwartet `EXT.stop()` `null` und `J.deco()` leer; jetzt Weinstand
  und Mosel-Deko. Abhilfe: Datum außerhalb aller Monate oder auf `m99-probe` filtern.
- Unabhängig von diesem Monat: `test/jahr/rahmen.test.mjs` „Ordner“ reißt schon auf dem Ausgangsstand an `docs/jahr/auftrag-monat.md`
  (der Dateiname passt nicht zum erlaubten Muster).

## Im Browser ansehen (nicht geprüft: keine Browser-Werkzeuge erlaubt)

Jeweils `?debug=1&date=2027-09-10T12:00&slot=7`, im Debug-Menü „Alle Rüthers fangen“.

1. Karte: Stops zeigen den Weinstand; neben jedem Rüther-Marker steht ein Zelt oder Wohnwagen (verdeckt es das Gesicht oder den
   Stern?); Mücken schwirren, Laubhaufen liegen; Camping-Rüther tragen Anglerhut und Badelatschen über dem Gesicht (Sitz des
   Overlays am Marker, in Sammlung, Dex, Fang und Kampf; notfalls `--skin-inset` in `css/jahr/m09-mosel-b.css`).
2. Event-Screen: Einstieg „Postkarten“, Arena „Campingplatz Mosel“, Charter-Haunebu „Hinfliegen“. Am Ziel: Schild der Arena,
   Zelte, Wohnwagen, Stefans Kocher (antippen = Spruch).
3. Arena starten: Kulisse, Bild des Platzwarts, die fünf Animationen (Zettel, Wasserschwall mit „Wasser marsch!“, Schild „Ruhe!“,
   Quittung, Weinglas), Level-Name im Kopf, nach Sieg mit Gebühr die Zeile „Zurückgeholt“.
4. Screen „Postkarten“ auf Handybreite: ohne Motive der Hinweis; dann ein paar Rüther fangen (5 Fänge = erstes Motiv) und prüfen:
   Karte mit Gesicht im Loch (sitzt das Gesicht sauber im Rahmen?), Motiv-, Rüther- und Spruchwahl, Album-Raster, Popup eines Platzes.
5. Senden und Empfangen mit zwei Fenstern und `?online=ruether-go-test-<zufall>` (nie das echte Topic): Karte schicken, im anderen
   Fenster Toast, Posteingang, „×2“ im Album.
6. `?debug=1&date=2027-08-31T12:00`: nichts vom Monat sichtbar. `?debug=1&date=2027-10-02T12:00`: Arena noch da, Rest weg.

## Ungeprüft

- Alles Sichtbare (Layout des Screens, Sitz der Gesichter in den Karten im echten DOM, Overlay der Variante, Marker-Deko,
  Animationen der Attacken, Kulisse im Kampf): nur als Kontaktbogen der Grafiken angesehen, nicht im Browser.
- Senden über den echten Bus (`js/online.js`); geprüft ist die Art mit signierten Nachrichten durch `merge` und `runSync`.
- Die Rückgabe der Stellplatzgebühr bucht `js/app.js` (gemeinsam, Zeile mit `arena.refund`); im Test steht nur die Rechnung.
- Zusammenspiel mit den echten Missionen von A (hier noch Stub).
