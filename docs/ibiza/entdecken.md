# Ibiza-Welt, Paket „entdecken“: Übergabe

Punkte 18 (Fotoalbum), 21 (Fundbüro), 22 (verbotene Ecken), 23 (Tiere der Anlage), dazu Kleinigkeiten an allen übrigen Orten.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/entdecken/index.js` | setzt die Teile zusammen, hängt Tipps, Wege und den Blumenstrauß in die Gespräche |
| `hilfen.js` | Kennungen, `neben()` (freies, erreichbares Feld neben einer Stelle), eigener Teil im Spielstand (`clean`, `mein`), `HINWEISE` (Auskünfte zwischen den Dateien), `nichtErwischt` |
| `motive.js`, `fotos.js` | 161 Motive in 13 Kapiteln (Daten) · Kamera, Blitz, Reaktionen, Kapitel, Tipps, Auftrag des Tages, Ausstellung, Porträts und ihre Folgen |
| `fund.js` | 39 Fundsachen, Besitzer, Fundbüro (Frau Ferrer), Zimmertüren, Versteigerung, eigene verlorene Sachen, 8 Gäste |
| `ecken.js` | 15 verbotene Ecken, 8 Leute vom Haus, Wachen, gestufte Folgen, Türen, was es dort gibt |
| `tiere.js` | 32 Tiere (dazu Flamingos, Schwarm, Delfine), Futter, Freundschaft, Diebstahl |
| `kleines.js`, `kleines-draussen.js`, `kleines-drinnen.js` | Bauform, Minigolf, Folgen am nächsten Morgen (`MORGEN`) · 177 Kleinigkeiten |
| `css/ibiza/entdecken.css` | Albumbilder größer |
| `art/ibiza-welt/entdecken/` | 268 PNG, gezeichnet von `alles.py` (`kunst`, `leute_tiere`, `funde`, `motive`): `python art/ibiza-welt/entdecken/alles.py` |
| `test/ibiza-welt/entdecken-{fotos,fund,ecken,tiere,orte}.test.mjs`, `entdecken-hilfe.mjs` | 37 Tests mit dem Stub-Test; die Hilfsdatei legt Attrappen für fremde Figuren, Ereignisse, Dinge und das Tretboot an, solange sie fehlen |

## So hängt es zusammen

- **Kamera** (`entdecken-kamera`, 200 Sats bei Tomás oder 300 im Shop): Nur in der Hand zeigt sie Motive. Fehlende Motive heißen im Album
  „???“, ohne Hinweis. Hinweise geben 14 Figuren, Schilder, Aushänge (`HINWEISE.tipp`), sie landen im Tagebuch. Kapitel sind
  eigene Einträge (`entdecken-k-…`), die sich füllen, wenn alle Motive da sind, und dann belohnen.
- **Porträts und Besitzer aus anderen Paketen** hängen als `wachen` mit `figur` an (`po-`, `fr-`, `su-`, `sp-`, `er-`). `nichtErwischt` nimmt den Zähler
  `erwischt` zurück und löscht den Zähler der Wache: `cleanStand` hält nur 200 Zähler für alle Pakete zusammen.
- **Suchaufträge** (`su-`) rufen nur noch: Das Blatt öffnet, wer darauf eingeht. Gezählt wird beim Rufen (`folge.ruf`), damit höchstens zwei am Tag fragen.
- Dr. Seidel und Chema bleiben bei Regen und Flut unter Dach (Kongresszentrum; Anlieferung und Lager).
- **Vermerk** (`flag entdecken-vermerk`): entsteht beim Rauswurf, verlängert Wartezeiten, kürzt Finderlohn, ändert Frau Ferrers Gruß. Ein Tag
  ohne Erwischtwerden streicht nachts einen; auch 400 Sats, der Radierer im Personalraum oder ein Blumenstrauß helfen.
- **`entdecken-geduldet`, `entdecken-abgelenkt`** (Zustände auf Zeit) schalten alle Wachen ab, jeder `kittel` die meisten (nicht Küche und
  Gepäckraum), ebenso Feueralarm und Stromausfall. Diese Zustände dürfen andere Pakete setzen.
- **Türen** (`offen` gehört diesem Paket): `personal` bis 23:30, `dach-lobby` 10:00–11:30 und 14:00–18:00, `personal.lager` außer mittags und nachts,
  `lieferhof` bis 22:00. Der Generalschlüssel öffnet die drei ersten. Wer beim Zuschließen in Lager oder Hof steht, wird hinausgeschoben.
- **Eigene verlorene Sachen**: `verliere(k, stelle)` in `fund.js`. Die Zimmerkarte liegt am Pool Palace, sobald sie in der Tasche fehlt.

## Fremde Kennungen, die benutzt werden

Figuren `familie-hildegard`, `-christian`, `-micha`, `-ramona`, `-viktor`, `-maita`, `-joerg`, `-stefan`, `-moshe`; `gaeste-englaender`, `-kellner`, `-animateur`,
`-putzkolonne`, `-poolboy`, `-rezeption`, `-security`. Tags `security`, `putzkolonne`, `personal`, `familie`, `kraemer`, `englaender`, `kittel`, `schick`,
`lange-hose`, `sonnenschutz`. Dinge `gastro-teller`, `liegen-broetchen`, `zimmer-strohhut`, `dosenbier`, `handtuch`, `zimmerkarte`. Ereignisse `weltlauf-hochzeit`,
`-reisebus`, `-jga`, `-stromausfall`, `-feueralarm`, `gastro-tor`, `gaeste-wassergymnastik`, `-bingo`, `-bogenschiessen`, `strand-minidisco`, `-show`, `-seminar`.

## Notausgang

Keiner. Keine gemeinsame Datei wurde geändert.

## Beim Zusammenführen beachten

- `test/ibiza-welt/figuren.test.mjs` und `probe.test.mjs` gehen von leeren Paketen aus: Figuren in der Lobby um 21:00, Handtücher vor 06:40,
  Ereignisse, die zwischen 06:40 und 07:50 beginnen oder enden, und Sammlungen ohne `wenn` lassen sie fehlschlagen. Dieses Paket weicht dem
  aus (Zeiten, `wenn` an den vier Sammlungen). Andere Pakete werden darauf stoßen.
- `zimmer` setzt einen Punkt auf jede Zimmertür. Die Türen dieses Pakets liegen ein Feld davor und erscheinen nur mit passender Fundsache.
- `familie` hat eine eigene Lesebrillen-Geschichte für Hildegard. Hier vermisst sie deshalb ihre Kittelschürze.
- Boot-Motive, Schwarm und Delfine gelten für jedes Fahrzeug auf dem Wasser, brauchen also das Tretboot von `strand`.

## Ungeprüft

- Im Browser nicht gesehen: alles vom Boot aus, Motive und Porträts mit Figuren und Ereignissen anderer Pakete, die Zimmertüren, die
  Versteigerung, die meisten der 177 Kleinigkeiten (angesehen: der Buddha im Nassau), die Hälfte der einzelnen Tiere (jede Art außer Schwarm und Delfinen war zu sehen).
- Geräusche hat niemand gehört. Ob die Belohnungen zum Preisniveau der anderen Pakete passen, zeigt erst das Zusammenspiel.
