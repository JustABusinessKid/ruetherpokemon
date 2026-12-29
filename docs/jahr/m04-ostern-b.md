# Ostern und Frühjahrsputz (m04-ostern), Agent B: Welt

Fenster des Monats: 26.3.–30.4.2027. Teilfenster `ostern` 26.3.–5.4., `putz` 6.–30.4.; Tage `ostersonntag` 28.3., `aprilscherz` 1.4.

## Annahmen über den Partner (Agent A) und über andere Monate

- Mission `m04-lueften` („Lüften bei Viktor“, feste Kennung): `done('m04-lueften')` gibt dem Mief 20 % weniger HP und den Erfolg
  „Viktors Fenster offen“. Der Erfolg ist ab dem 20.4. sichtbar (Termin der Mission laut erster Fassung des Plans). Legt A die Mission
  auf einen anderen Tag, in `js/jahr/m04-ostern/welt.js` bei `ERFOLGE` das Feld `ab` von `m04-fenster` anpassen.
- Inventar `troedel` (feste Kennung): Jedes `give: { troedel: n }` einer Mission wird im nächsten Sekundentakt ins Album geklebt.
  Wie viele Stücke die Missionen geben, entscheidet A. Das Album hat 24 Stücke; an Stops gibt es höchstens zwei am Tag (25 Tage).
- Varianten `oster` und `putz` (feste Kennungen) sind angelegt; A darf sie in Belohnungen nennen.
- „Werfen mit Dosenbier“ ist vor Ostern nicht gesperrt. Der April liefert nur die Stärkung am Ostersonntag, seit dem 28.12.2026 unter
  dem Namen „Osterfrühschoppen“ (im Plan stand sie als Fastenbrechen; die Sperre davor entfiel mit dem Karneval 2027).
- Mai (m05): Das Geburtstagsgeschenk „Trödelstück“ (Beispiel in `docs/jahr-2027.md` (13)) wird auch nach dem April-Fenster eingeklebt.

## Was gebaut ist

| Planpunkt | Datei, Kennung | Test |
|---|---|---|
| 1 Eiersuche: Rüther stecken auf der Karte in bemalten Eiern (Farbe = Seltenheit), jedes zehnte ist ein Oster-Rüther | Spawn-Marker `css/jahr/m04-ostern-b.css` (`[data-jahr~="ostern"] .spawn-icon`), Bilder `ei-*.png`; Variante `oster` (`share: 0.1`, `teil: 'ostern'`); Zähler `sys.eier`/`sys.hasen` in `system.on.catch`; Banner | `m04-ostern-b-system`: „Varianten“, „Eiersuche“, „Deko“ |
| 2 Christians Osterfrühschoppen: Ostersonntag 24 h doppelter Dosenbier-Schaden, Fanfaren-Banner | `staerken` (28.3., Faktor 2), `banner`, Fanfare in `system.tick` (einmal, Ton `win`, Meldung), Ticker, Sprüche | `-kampf`: „Christians Osterfrühschoppen“; `-system`: „Osterfrühschoppen“, „Deko“ |
| 6 Arena „Osterinsel“, Boss „Der Ur-Moai“ (Hildegards Gesicht in Stein) | Arena `m04-osterinsel` (bleibt, Ort Rapa Nui, Haunebu-Ziel), Boss `m04-moai`: Steinblick (schnell), „Junge, komm mal her“ (Betäubung 2,5 s), „Familientreffen der Köpfe“ (Christian-Moai und Micha-Moai schlagen 10 s mit), „Sonntagsbraten“ (Heilung 55), Wut „Der Stein reißt“ mit Bildwechsel auf das echte Gesicht; Gratis-Charter nur 26.3.–5.4. über `charter` (`m04-osterflug`) | `-kampf`: „Arenen“, drei Tests „Ur-Moai“, „Kampf bis zum Sieg und bis zur Niederlage“ |
| 7 Aprilscherz 1.4.: Übernahme-Screen mit Moshe als CEO, Shop +50 %, Power-Ups und Fähigkeiten +50 %, 10 Sats Servicegebühr je Stop, alle 2 Minuten ein Moshe-Clip (Überspringen ab 20 s) | `price`, `band`, `stops` (`fee: 10`, „Servicegebühr“), `clip`, Popup in `system.tick`; Aufpreis für Power-Ups und Fähigkeiten über den Notausgang `aufpreis` | `-system`: zwei Tests „Aprilscherz“, „Notausgang aufpreis“ |
| 8 Vertauschte Gesichter am 1.4. | `css/jahr/m04-ostern-b.css` (`[data-jahr~="aprilscherz"] img[src$="sprites/<rüther>.png"]`): jedes `<img>` eines Rüthers zeigt das echte Gesicht eines anderen | `-system`: „Deko“ (fünf Regeln, keiner sich selbst, keiner fehlt) |
| 9 Mitternacht: „April, April“, alle Aufpreise und Gebühren zurück, dazu 1.000 Sats | `system.on.buy`/`on.stop` sammeln in `sys.zuviel`, `system.tick` zahlt am ersten Takt nach dem 1.4. | `-system`: „Aprilscherz: um Mitternacht“ |
| 15 Arena „Viktors Wohnung“ (bleibt), Boss „Der Mief“ | Arena `m04-wohnung` (ab 6.4., bleibt), Boss `m04-mief`: Sockenstapel (schnell), „Atme ruhig tief ein“ (Gift 5/s, 7 s), „Ungeschlagene Argumentationslogik“ (Betäubung 3 s, der Ausruf ist Viktors Spruch), „Deobombe“ (Heilung 50); Regel Viktor halber Schaden; `battle`: −20 % HP nach `m04-lueften` | `-kampf`: zwei Tests „Der Mief“, „Kampf bis zum Sieg und bis zur Niederlage“ |
| 16 System „Trödelalbum“: 24 Stücke aus Missionen und Stops, volle Seiten geben Sats, volles Album einen legendären Oster-Rüther | `js/jahr/m04-ostern/b/troedel.js` (Stücke, Seiten, `sortiere`, Screen), `system` in `welt.js`, Bogen `troedel.png`, sync-Feld `troedel` | `-system`: drei Tests „Trödelalbum“, „Spielstand“, „Online-Welt“ |
| 17 Varianten Oster-Rüther (Hasenohren) und Putz-Rüther (Kopftuch, Gummihandschuhe), eigene Dex-Zeilen | `skins` `oster`, `putz`; Overlays `skin-oster.png`, `skin-putz.png`, `.x-oster`, `.x-putz` | `-system`: „Varianten“ |
| 18 Deko: Ostereier an den Markern, danach Putzeimer, Wäscheleinen über den Arenen, Sperrmüllhaufen statt Dosenbier-Stops | CSS unter `[data-jahr~="ostern"]` und `[data-jahr~="putz"]` (`deko-eier`, `deko-eimer`, `deko-leine`), `stops` im Frühjahrsputz („Sperrmüllhaufen“, `icon-sperrmuell.png`) | `-system`: „Deko“ |
| 19 Erfolge | `m04-fruehschoppen`, `m04-eiersucher`, `m04-moai` („Stein erweicht“), `m04-sperrmuell`, `m04-fenster`, `m04-album` | `-system`: „Zeitfenster“, „Eiersuche“, „Osterfrühschoppen“, „Trödelalbum“, „Spielstand“ |
| Rüther Wrapped | `wrapped`: Karten `m04-troedel`, `m04-eier` | `-system`: „Rüther Wrapped“ |
| Grafik | `art/jahr/m04-ostern/b/make.py` (ein Skript, 21 Bilder) | Kontaktbogen angesehen; Dateien geprüft durch `pruefeB` |

Nicht gebaut, weil abgelehnt: Schokohase, Putzroboter, Crossover. Im April gibt es laut Plan keinen Geburtstag, keine Sperre und keinen
Shop-Artikel.

## Eigene Entscheidungen (im Plan offen)

- **Erfolg statt „Schokohase geschmolzen“:** „Stein erweicht“ für den ersten Sieg über den Ur-Moai.
- **Bedingungen der Erfolge:** Osterfrühschoppen = am Ostersonntag ein Arenasieg mit Christian im Team; Eiersucher = 20 Fänge zu Ostern;
  Sperrmüll-König = 30 Sperrmüllhaufen; Viktors Fenster offen = Mission geschafft; Trödelalbum voll = 24 Stücke.
- **Erfolge erscheinen erst an ihrem Tag** (`ERFOLGE[].ab`, Getter `achievements`): am Karfreitag nur Eiersucher und Stein erweicht,
  Osterfrühschoppen ab 28.3., die Frühjahrsputz-Erfolge ab 6.4. bzw. 20.4. Sonst stünde der Frühjahrsputz schon am 26.3. im Profil.
- **Viktor-Regel:** „macht er gegen den Mief halben Schaden“ wörtlich gelesen: Viktors eigener Schaden (Tippen und Spezial) halbiert
  (`dealt: 0.5`). Das Gift seines Giftgases wirkt voll.
- **Regel am Ur-Moai:** Hildegard ist gegen „Junge, komm mal her“ immun (ihr eigener Spruch). Im Plan steht keine Regel für ihn.
- **Level-Namen:** Osterinsel: Landung, Steinbruch, Die sieben Köpfe, Sonntagsessen, Herrscherin seit 1.000 Jahren. Viktors Wohnung:
  Flur, Wohnzimmer, Küche, Bad (unbenutzt), Schlafzimmer.
- **Werte der Bosse:** Ur-Moai 700 BTC (wie Moshe), Mief 560 BTC (zwischen Heizung und Stefan); Schaden wie die vorhandenen Bosse.
  Eine Simulation gegen Stefan, Moshe und die Heizung auf Level 1, 3 und 5 lag gleichauf.
- **Ort von „Viktors Wohnung“:** Das Schild steht 100 m nördlich der Arena Hüttenbergstraße (`lat: 51.3449710, lon: 7.4877959`),
  Adresse „Viktors Wohnung, Hagen“. Wo Viktor wohnt, weiß ich nicht; ohne Ort wäre die Arena nach dem 30.4. nicht mehr erreichbar.
  Bitte prüfen und in `welt.js` ändern, falls der Ort nicht passt.
- **Charter:** nur 26.3.–5.4. („zu Ostern gratis“), deshalb `charter`-Haken statt `charter: true` an der Arena.
- **Putz-Rüther:** 15 % der Spawns im Frühjahrsputz.
- **Trödelalbum:** vier Seiten mit je sechs Stücken (Michas PS3-Lager, Ramonas Vorrat, Viktors Wohnung, Keller der Schanze), Namen und
  Sprüche in `troedel.js`. Jedes Fundstück ist ein Stück, das noch fehlt (keine Doppelten). Jeder dritte Sperrmüllhaufen hat ein
  Stück, höchstens zwei am Tag. Volle Seite 3.000 Sats, volles Album legendärer Oster-Rüther nach Wahl. Fundstücke bei vollem Album:
  250 Sats.
- **Online-Welt:** nur das sync-Feld `troedel` und die Ranglisten-Zeile „Trödel 13/24“ im Frühjahrsputz, keine eigene Nachrichtenart.
- **„April, April“** bekommt nur, wer am 1.4. gespielt hat (Übernahme gesehen oder etwas bezahlt), auch wenn er erst nach dem Fenster
  wiederkommt.
- **Aufpreis für Power-Ups und Fähigkeiten:** Die Knöpfe zeigen weiter den Preis ohne Aufschlag. Der Aufschlag wird direkt nach dem Kauf
  abgezogen (höchstens, was da ist), die Meldung nennt den echten Preis, dazu „Rabino-Aufschlag: −n Sats“.
- **Sprüche und Ticker** für die vier Phasen (`mix`, `news`).

## Notausgang-Blöcke (Änderungen an gemeinsamen Dateien)

Alle mit `// >>> jahr:m04-ostern-b` markiert, getestet in `test/jahr/m04-ostern-b-system.test.mjs` („Notausgang aufpreis“, „Notausgang api.peek“).

1. `js/jahr/kern.js` Zeilen 363–372, `export function aufpreis(save, id, base)`. Grund: Die Preisregel eines Monats (`price`) erreicht nur
   den Shop. Der Plan verlangt +50 % auch für Power-Ups und Fähigkeiten und die Rückzahlung um Mitternacht. `aufpreis` zieht den Anteil
   der Preisregel über 1 nach und meldet ihn als `buy` mit `base`. Ohne Preisregel über 1 passiert nichts, auch kein Ereignis.
2. `js/app.js` Zeilen 485–487 (`onPowerUp`) und 538–540 (`abilityPaid`): je eine Zeile, die `JAHR.aufpreis` ruft.
3. `js/app.js` Zeilen 878–880 (`buyHaunebu`): `JAHR.emit('buy', { id: 'haunebu', cost, base })`. Grund: Die Beschwörung verlässt `onBuy`
   vor dem `emit('buy')` der Shop-Artikel, obwohl `docs/jahr-2027.md` die Haunebu beim Ereignis `buy` nennt. Ohne das Ereignis bliebe ihr
   Aufpreis am 1.4. (2.500 Sats und mehr) nach Mitternacht beim Spieler hängen. **Achtung beim Zusammenführen:** Baut ein anderer Monat
   dieselbe Zeile ein, darf sie nur einmal stehen.
4. `js/jahr/kern.js` Zeilen 433–437, `api.peek()`. Grund: `tick` und `sync` laufen ab Monatsstart für immer, und `api.state`/`api.inv`
   legen den Monatsteil im Spielstand an. Mit `peek()` prüft der Takt, ob etwas aussteht (Rückzahlung, Trödel), ohne jeden Spielstand
   anzufassen. Ohne den Block rissen drei gemeinsame Tests („der Spielstand bleibt unberührt“ in `fundament2`, `kurs`, `probemonat` 8).

## Gemeinsame Tests, die mit diesem Stand reißen

- `test/jahr/probemonat.test.mjs`, Test „1 Zeitfenster“ (Zeile 71) und „7 Erfolge eines Monats“ (Zeile 281): Sie erwarten im August
  2027, dass `EXT.achievements()` nur die Erfolge des Probemonats enthält. Erfolge eines echten Monats bleiben laut Rahmen ab
  Monatsstart sichtbar, also stehen die April-Erfolge dabei. Gegenprobe: Mit leerer Erfolgsliste des April laufen alle 11 Tests des
  Probemonats durch. Das trifft jeden Monat vor August mit Erfolgen; die Tests müssen beim Zusammenführen auf `m99-` filtern.
- `test/jahr/rahmen.test.mjs`, Test „Ordner“: meldet `docs/jahr/auftrag-monat.md` (die Datei aus dem Commit 77440c2 passt nicht auf das
  erlaubte Namensmuster). Hat mit dem April nichts zu tun.
- `test/jahr/fundament2.test.mjs`, „Faktor auf Sats-Belohnungen“: riss einmal in einem Gesamtlauf unter Last, einzeln dreimal grün.

## Im Browser ansehen (nicht geprüft: keine Browser-Werkzeuge erlaubt)

Jeweils `?debug=1&slot=7&date=…`, im Debug-Menü „Alle Rüthers fangen“.

1. `date=2027-03-27T12:00`: Karte: Rüther stecken in Eiern (Gesicht oval ausgeschnitten, Ei in der Farbe der Seltenheit, hüpft in
   Reichweite mit), drei Eier über jedem Arena-Schild, ein Ei an jedem Stop. Oster-Rüther: Hasenohren über dem Rahmen, auch in Sammlung,
   Fang, Kampf und Dex (`--skin-inset` in `.x-oster` bei Bedarf anpassen). Banner „Eiersuche“. Event-Screen: Arena „Osterinsel“ und
   Charter „Osterinsel“; hinfliegen, Schild antippen, Kampf: Kulisse, Steinblick, Hand-Requisit, die zwei Moai-Helfer mit Gesichtern,
   Braten steigt auf, ab halber HP wechselt das Bild auf das gerissene mit Hildegards echtem Gesicht.
2. `date=2027-03-28T12:00`: Meldung und Ton „Osterfrühschoppen“, Banner; im Kampf macht „Werfen mit Dosenbier“ doppelten Schaden.
3. `date=2027-04-01T12:00`: Übernahme-Popup, Kopfzeile im Shop, Preise ×1,5, Stop mit „Servicegebühr: −10 Sats“, nach 2 Minuten der
   Clip (Überspringen ab 20 s). Vertauschte Gesichter in Sammlung, Karte, Kampf, Fang (CSS `content` auf `<img>`; in Chrome und der
   Android-App erwartet, in Firefox ungeprüft; Gesichter, die die Quest-Engine auf die Leinwand malt, bleiben unvertauscht).
   Power-Up und Fähigkeit kaufen: Meldung mit Aufschlag. Danach `date=2027-04-02T00:01`: Popup „April, April!“ mit Rückzahlung.
4. `date=2027-04-10T12:00`: Wäscheleine über den Arena-Schildern, Putzeimer an den Rüthern, Stops als Sperrmüllhaufen (Bild 32 px im
   Kreis). Dreimal drehen: Meldung „Trödel: …“. Event-Screen: „Trödelalbum“ aufschlagen (vier Seiten, zwei Spalten, fehlende Stücke
   als Schatten mit „???“), Arena „Viktors Wohnung“ mit dem Mief (Socken fliegen, Gas, Sprechblase, Deo steigt auf). Karte bei Hagen:
   Schild „Viktors Wohnung“ neben der Hüttenbergstraße, die Schilder dürfen sich nicht überdecken.
5. `date=2027-05-05T12:00`: Deko weg, beide Arenen in der Zielliste der Haunebu und als Schilder auf der Karte.

## Ungeprüft

- Alles Sichtbare im Browser (Liste oben), besonders: Lage der Overlays, das Ei über dem Marker, der Gesichtertausch per CSS.
- Die drei Zeilen in `js/app.js` sind nur am Quelltext geprüft (app.js läuft nicht in Node); die Logik dahinter (`aufpreis`, Ereignis
  `buy` mit `base`, Rückzahlung) ist getestet.
- Schwierigkeit der Bosse von Hand: nur simuliert.
- `art/README.md` nennt die neuen Bilder nicht (gemeinsame Datei, nicht angefasst): 21 Bilder aus `art/jahr/m04-ostern/b/make.py`,
  die Moai tragen die echten Pixel-Gesichter aus `sprites/` in Stein, der Mief hat Viktors Umriss aus seinem Sprite.
