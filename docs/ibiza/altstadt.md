# Ibiza-Welt, Paket „altstadt“: Dalt Vila vom Tor bis zur Burg (Runde vom 26.12.2026)

Der Weg hinauf ist das Erlebnis: Mercat Vell, Portal de ses Taules, Pati d’Armes, Plaça de Vila, Sant Domingo, Rathausplatz, Bollwerke, Carrer Major, Kathedrale, Burg.
An jedem Pflichtort gibt es etwas zu tun, zu erfahren oder falsch zu machen. Kein neues Minispiel: Gespräche mit Würfel, Aktivitäten mit Dauer, Wachen, Ereignisse, Dinge.

**Einhängen muss der Hauptagent:** Das Paket steht noch nicht in `PAKETE` (`js/ibiza/index.js`, vor `ankunft`), nicht in `NAMEN` (`test/ibiza-welt/rahmen.test.mjs`),
`css/ibiza/altstadt.css` nicht in `index.html`, und `sw.js` kennt es nicht. Bis dahin hängt `test/ibiza-welt/altstadt-hilfe.mjs` es für die eigenen Tests selbst ein und
legt für `hafen-kreuzfahrt`, `nachtleben-parade`, `stadtleute-siesta`, `ausflug-letzter-bus` Attrappen an, solange die echten fehlen. Probeweise mit dem Paket in `PAKETE`
(nicht committet) liefen `pruefung`, `probe`, `zusatzkarten`, `stadt-karte`, `kette`, `nacht`, `bedienung`, `dauer`, `trupps`, `verfolgung`, `ungefragt`, `schluss`,
`entdecken-{fotos,orte,ecken,tiere}` und `fahndung-suche` durch; `rahmen` bis auf die Paketliste (`NAMEN`). Nicht bestanden, aber auch ohne das Paket nicht (siehe unten):
`langlauf` und der Leistungstest in `figuren`. Die ganze Suite lief nicht.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/altstadt/index.js` | Zusammenbau (`fuege` aus strand/hilfe.js), Haken `minute`, `ort`, `tag`, `daten` (was Funktionen vergeben) |
| `hilfe.js` | Kennungen, Stellen (`an`, `am`, `bei`), Höhe je Feld (`stufe`, aus `karte.stufen`), eigener Stand (`clean`, `mein`), `tor` (dichte Bereiche, die nie einsperren), `dumm` (dummer Weg als Tat) |
| `weg.js` | Wegweiser, Tor (Zugbrücke, Statuen, Wappen), Karren, Mauer, Brunnen, Bänke, Sant Domingo, Garten, Dächer, Tunnel; Durst, Stufenzähler; `TABELLE` amtlich/dumm; Sammlungen „Dalt Vila“ und „Dumme Wege nach oben“ |
| `bollwerk.js` | Kanonen mit Versteck, Aussicht (`unten(k)`), Fernrohre, Sonnenuntergang mit Publikum und Klatscher, Platz auf der Mauer |
| `kathedrale.js` | Kleiderregel, Küster und Stille, Kerzen, Weihwasser, Opferstock, Beichte, Sakristei, Turmkasse, Glocke, Hochzeit, Messdiener |
| `museum.js` | Museum (Kasse, Wärter, Rüstungen, Tafeln, Modell, Kasematte, Laden) und Burg (Bauzaun, Schild, Wachmann, Loch, höchster Punkt) |
| `fuehrung.js` | Neus, Reisegruppe, fünf Stationen, Wissen, falsche Fakten |
| `leute.js` | Doña Pepita, Toni mit dem Schlüsselbund, Katzen, 19 Fotomotive |
| `tools/altstadt/raeume.py` | beide Innenräume (eigene Möbel: Altar, Kerzen, Glocke, Rüstung, Kanone …): `python tools/ibiza/zusatz.py raum tools/altstadt/raeume.py stadt-kathedrale` bzw. `stadt-museum` |
| `js/quest/karten/stadt-{kathedrale,museum}.gen.js`, `js/ibiza/orte/stadt-{kathedrale,museum}.gen.js`, `art/ibiza/in-stadt-{kathedrale,museum}/` | erzeugt, nicht von Hand ändern (ersetzen die Platzhalter des Plans) |
| `art/ibiza-welt/altstadt/bilder.py` | zwölf PNGs (Dinge, Bauzaun, vier Katzen): `python -B art/ibiza-welt/altstadt/bilder.py` |
| `test/ibiza-welt/altstadt-{weg,bollwerk,kathedrale,museum}.test.mjs`, `altstadt-hilfe.mjs`, `altstadt-stub.test.mjs` | 44 Tests, alle durch die Laufzeit; der letzte in `museum` spielt den ganzen Weg |

Gemeinsame Dateien wurden nicht geändert, kein Notausgang.

## So hängt es zusammen

- **Müde nach oben.** Jede Urlaubsminute vergleicht `minute(k)` die Höhenstufe (3 m) mit der davor: je Stufe 18 Treppenstufen, Erholung −1, Durst +2. Viktor sagt jede
  volle Hundert an, oben am Kathedralplatz steht die Zahl im Tagebuch. Neue Größe `altstadt-durst` (nur in der Stadt steigt sie; Brunnen, Flasche, jede Bestellung
  irgendwo senkt sie), Zustand `altstadt-durstig` ab 60. Bänke: Aktivität `altstadt-verschnaufen`.
- **Amtlich und dumm** (`TABELLE`, Sammlung `altstadt-wege`): Karren des Lieferanten (07 bis 11 Uhr) und Mauer hochklettern → Plaça de Vila bzw. Sant Joan, Privatgarten →
  Kathedralplatz, Dachterrassen → Glockenstube, Luke der Kasematte → Museum, Loch im Bauzaun → höchster Punkt, Túnel de la Catedral von Es Soto. Jeder ist eine `tat`;
  Zeugen sind Figuren mit `personal` in der Nähe (Küster, Wärter, Wachmann, Toni, Kasse) oder Doña Pepita nach ihrem Tagesablauf.
- **Kanonen** (neun, `altstadt-kanone-l#0…3`, `-j#0…4`): hineinschauen (täglich ein Fund), Beute (`diebesgut`) oder Dosenbier hineinstecken und wiederfinden; das Verhör
  des Pakets `fahndung` findet dort nichts. Montags wird geputzt: Der Fund steht danach in der Vitrine im Museum. Die Kanonenkugel aus dem Laden passt hinein.
- **Aussicht** (`altstadt-aussicht`, 8 Minuten): Der Text kommt aus `unten(k)`: laufende Ereignisse (feste Sätze für die vier Kennungen der Stadtpakete und die eigenen,
  sonst „Unten: <Name>“ für jedes Ereignis mit `ort: 'stadt…'`), gezählte Leute an Kai und Markt (`k.zaehle`), Wetter, Tageszeit, die Fahne auf der Burg.
- **Sonnenuntergang** `altstadt-sonnenuntergang` (täglich 19:05 bis 20:20, nicht bei Regen, Ort `stadt.bastion-sant-pere`), Augenblick `altstadt-klatschen` um 20:12.
  Neun Leute sitzen auf festen Feldern der Mauerkrone (`anhang` mit `at`). Wer nachmittags ein Handtuch hinlegt (`einmal altstadt-mauerplatz`), sitzt abends vorn.
- **Kathedrale:** Tür nur mit bedeckten Schultern (Kleidung am Platz `oben` oder Zustand `altstadt-bedeckt`: Leihtuch 200 Sats, Hotelhandtuch, Hildegards Strickjacke),
  08:00 bis 20:30. Laut sein (`altstadt-laut`, betrunken) ruft den Küster (Wache `altstadt-stille`), beim dritten Mal Hausverbot für den Tag. Er schläft etwa 13:20 bis 15:00
  in der Sakristei. Kerze wirkt am nächsten Morgen (`tag`). Sakristei und Glockenstube sind `dicht`; hinein mit Wissen, Turmkarte (250), Turmschlüssel, Tonis Bund
  oder über die Dächer. Glocke: zur vollen Stunde (±4 Minuten) 150 Sats vom Küster, sonst Tat und das Ereignis `altstadt-gelaeut` (15 Minuten).
- **Hochzeit** `altstadt-hochzeit` samstags 12:00 bis 13:20 mit `altstadt-ja` (12:42) und `altstadt-reis` (13:06 bis 13:16): zusehen, „Einspruch!“, Strauß fangen.
- **Museum:** 10 bis 14 und 17 bis 20:30 Uhr, Säle `dicht` bis zur Karte (300). Anfassen setzt `altstadt-angefasst`; sieht es der Wärter (Runde durch beide Säle), steht er
  daneben, beim dritten Mal fliegt man hinaus. Rüstung anziehen: Ding `altstadt-ruestung` (`diebesgut`, `hehler: 1200`, Platz `oben`), Zustand `altstadt-gepanzert`
  (langsam, heiß); die Kasse erkennt sie, Touristen zahlen für Fotos, die Kirchentür geht auf, der Wärter nimmt sie zurück.
- **Burg:** Regel an `stadt.burg` (`dicht` mit Funktion): Zwischen Feld x = 250 und x = 264 der Ronda geht es nur mit Zustand `altstadt-durch-zaun` (Loch), `altstadt-zaun-frei` (Bier) oder
  Merker `altstadt-zaun-immer` (Bauleitung). Der Wachmann sitzt an der Aussicht davor, schläft 14:00 bis 16:30, ist ab 21 Uhr fort.
- **Führung** `altstadt-fuehrung` 10:30 und 17:00, 125 Minuten, Stationen `altstadt-f-1` … `-5` (Tor, Plaça de Vila, Santa Llúcia, Kathedralplatz, Sant Bernat unter der
  Burg). Zuhören gibt die Merker `altstadt-wissen-{tor,vila,mauer,kathedrale,burg}` und 30 Minuten `altstadt-in-der-gruppe` (der Wachmann übersieht einen). Dasselbe Wissen
  gibt es auch ohne Führung (Wappen, Schautafeln, Reliquie, Bauschild). Falsche Fakten: Die Gruppe glaubt sie und zahlt, Neus merkt sie sich, der Wärter beschwert sich.

## Kennungen für andere Pakete

- Ereignisse: `altstadt-sonnenuntergang` (fest vereinbart), `altstadt-klatschen`, `altstadt-fuehrung`, `altstadt-f-1` … `-5`, `altstadt-hochzeit`, `altstadt-ja`, `altstadt-reis`, `altstadt-gelaeut`.
- Figuren: `altstadt-kuester`, `-waerter`, `-wachmann` (alle `personal`; Wärter und Wachmann dazu `security`), `-kassiererin`, `-toni` (`personal`), `-pepita`, `-fuehrerin`,
  `-gruppe` (7), `-publikum` (9), `-klatscher`, `-messdiener` (2), `-braut`, `-braeutigam`, `-gaeste` (12). Merkmal `altstadt-aufsicht` an Küster, Wärter, Wachmann.
- Dinge: `altstadt-ruestung`, `-turmschluessel`, `-schluesselbund` (alle `diebesgut` mit `hehler`), `-kugel`, `-helm`, `-postkarte`, `-brautstrauss` (alle `souvenir`), `-wasser`.
- Zustände: `altstadt-bedeckt`, `-durstig`, `-gepanzert`, `-laut`, `-in-der-gruppe`, `-angefasst`, `-eingestiegen`, `-durch-zaun`, `-im-turm`, `-haken`. Größe `altstadt-durst`.
- Sammlungen: `altstadt-dalt-vila` (13), `altstadt-wege` (7), `altstadt-fotos` (19). Karte `altstadt-museumsladen`. Aktivitäten `altstadt-aussicht`, `-verschnaufen`, `-sonne`, `-andacht`, `-schluessel-tragen`.
- Orte der beiden Räume: `stadt-kathedrale.{chor,schiff,kapelle-1…3,sakristei,turmaufgang,turm}`, `stadt-museum.{ruestungen,kanonen,kasse,laden,kasematte}`.

## Ausprobieren in der Konsole

Adresse mit `?debug=1&slot=7`; solange das Paket nicht in `PAKETE` steht, vor dem Einstieg in die Welt:
`const I = await import('/js/ibiza/index.js'); I.installiere((await import('/js/ibiza/altstadt/index.js')).default)`. Für die Stadtkarte einmal `python tools/stadt/bake.py all`.

```js
__welt.stelle({ zeit: '09:00', tag: 'di' }); __welt.versetze({ karte: 'stadt', at: [241, 181] }); __welt.punkt('altstadt-karren')   // Karren, daneben Statuen und Zugbrücke
__welt.versetze({ karte: 'stadt', at: [181, 188] }); __welt.punkt('altstadt-kanone-l#1')                                              // Kanone; __welt.punkt('altstadt-blick-bastion-santa-llucia#1') = Aussicht
__welt.tun({ wirkung: { zustand: { 'altstadt-bedeckt': 600 }, einmal: ['altstadt-turmkarte', 'altstadt-eintritt'] } })              // Schultern, Turmkarte, Museumskarte
__welt.versetze({ karte: 'stadt-kathedrale', at: [34, 15] }); __welt.punkt('altstadt-glocke')                                         // Glocke (volle Stunde oder nicht)
__welt.stelle({ zeit: '12:12', tag: 'sa' }); __welt.versetze({ karte: 'stadt-kathedrale', at: [13, 12] })                             // Hochzeit
__welt.stelle({ zeit: '11:00', tag: 'di' }); __welt.versetze({ karte: 'stadt-museum', at: [5, 8] }); __welt.punkt('altstadt-ruestung#0') // Rüstung anziehen
__welt.versetze({ karte: 'stadt', at: [246, 55] }); __welt.punkt('altstadt-zaunloch')                                                 // Burg: Wachmann, Schild, Loch
__welt.stelle({ zeit: '11:32' }); __welt.versetze({ karte: 'stadt', at: [163, 192] })                                                 // Führung an den Kanonen
__welt.stelle({ zeit: '19:40' }); __welt.versetze({ karte: 'stadt', at: [387, 136] }); __welt.punkt('altstadt-mauerplatz')            // Sonnenuntergang
```

## Erfunden

- Beide Innenräume ganz: Schiff, drei Seitenkapellen, Sakristei mit Pfarrbüro, Turmaufgang, Glockenstube; im Museum Säle, Kasse, Laden, Kasematte mit Luke. Echt ist nur,
  dass oben eine Kathedrale mit Turm steht und in den Bollwerken Ausstellungen sind. Dass das Museum im Baluard de Sant Jaume liegt, stammt aus dem Stadtplan (angenommen).
- Alle Personen (Don Vicent, Señor Bonet, der Wachmann, Toni, Doña Pepita, Neus, Reisegruppe, Brautpaar, Messdiener, der Mann, der klatscht) und alles, was sie sagen.
- Zahlen und Fakten in den Texten sind Spieltext, nicht geprüft: 347 Stufen, 96 Stufen im Turm, 1.750 Kilo, 28 Kilo, „Baustelle seit 2009“, die Jahreszahlen auf dem Bauschild,
  „nie eingenommen“, der erste Hippiemarkt im Waffenhof, die Reliquie, die Preise. Aus allgemeiner Kenntnis und ungeprüft übernommen: Mauer 1555 bis 1585 nach Calvi, Wappen
  Philipps II. am Tor, römische Statuen ohne Kopf, Weihe der Kathedrale (Santa Maria de les Neus).
- Lieferkarren, Privatgarten, Dachweg, Luke, Loch im Zaun, Bauzaun und sein Verlauf, Fernrohre, Tücherkorb, Kanonenputzen am Montag, kaputter Glockenmotor.
- Die fünfte Station der Führung steht auf dem Baluard de Sant Bernat (am Treffpunkt der Burg säße der Wachmann im Weg).

## Abnahme auf dem zusammengeführten Stand (26.12.2026)

Im Firefox auf der fertig gezeichneten Karte abgegangen (412 × 780): Wegweiser, Tor mit Statuen und Karren, Waffenhof, Brunnen, Kletterstelle, Kanonen, Aussichten,
Sant Domingo, Rathausplatz, Kathedralplatz, Regenrinne, Gartentor, Tunnel, Bauzaun, höchster Punkt, Sant Bernat, Sant Jaume mit Luke, Sonnenuntergang mit Publikum,
beide Innenräume (hinein über einen Tipp auf das Gebäude, hinaus durch „Ausgang“: Man steht wieder vor der richtigen Tür), Hochzeit, Museumsladen, Rüstung. Behoben:

- **Fotoalbum Dalt Vila** erschien schon mit der Kamera in der Tasche. Jetzt wie jede Sammlung erst mit dem ersten Bild (`zusammen.test.mjs` Nr. 29).
- **Fernrohre.** Gezeichnet ist ein Münzfernrohr an der ersten Aussicht jedes Orts (`tools/stadt/render.py`). Das Fernrohr auf Santa Llúcia lag an der zweiten; alle drei
  trugen `zeichen: 'lupe'` (im Rahmen: Verborgenes, nur Glitzern) und lagen unter dem Zeichen der Aussicht. Jetzt: `amRohr(ort)` in `bollwerk.js`, ein Feld neben der
  ersten Aussicht, `art: 'ansehen'`.
- **Korb mit Tüchern** lag ein Feld neben dem Türfeld der Kathedrale und fing jeden Tipp auf das Portal ab. Jetzt bei 224/101.
- **Bauzaun.** Die Ronda läuft auf der fertigen Karte hinter dem höchsten Punkt weiter nach Osten bis zum Baluard de Sant Jaume, und der einzige Zugang zum Baluard de
  Sant Jordi zweigt von ihr ab. Die Regel reichte bis Feld 292: Von Osten stand man vor einem Zaun, den es nicht gab, und Sant Jordi war nur durch das Loch zu
  erreichen. Jetzt endet die Baustelle an einem zweiten Zaun (Kulisse auf 264/44 bis 264/47, `hinterZaun` bis Feld 264). Sant Jordi erreicht man von Osten zu Fuß.
- **Treffpunkt der Burg** liegt auf der fertigen Karte am Túnel de la Catedral, dreißig Felder vom Zaun. Das Motiv „Schöner Zaun“ lag dort und liegt jetzt am Zaun
  (245/52); der Wachmann schickt einen nach dem Pfiff vor den Zaun zurück (`DAVOR` in `museum.js`) statt hinunter zum Tunnel.

Gemeldet, nicht behoben (Rahmen): `__welt.versetze({ ort: 'stadt.burg' })` ohne Platz nimmt die Mitte des Rechtecks; dort ist im Umkreis von acht Feldern kein
begehbares Feld, die Gruppe steht auf dem Dach der Burg. Mit `platz: 'treff'` (so benutzt es das Paket) steht sie am Túnel de la Catedral. Ein Tipp genau auf ein
Türfeld der Stadt (221/98, 335/50) führt nicht hinein, nur der Tipp auf die Mauer daneben (`js/quest/view.js`, Gebäudetipp).

## Offen und ungeprüft

- **Fotomotive liegen im eigenen Album `altstadt-fotos`, nicht in `entdecken-fotos`.** Benutzt wird die Kamera von `entdecken` (`traegt: 'entdecken-kamera'`), der
  Museumsladen verkauft eine. Grund: `test/ibiza-welt/entdecken-fotos.test.mjs` verlangt, dass das Album von `entdecken` genau dessen Motive enthält
  (`offen.length === MOTIVE.length`); fremde Einträge brächen diesen Test. Umhängen wäre eine Zeile (`FOTOS` in `hilfe.js`), wenn der Test das zulässt.
- Der Bauzaun ist Kulisse (sechs Bilder auf den Feldern 250/48 bis 250/53, vier auf 264/44 bis 264/47) plus Regel. Die Zeichner der Karte wissen nichts davon; steht dort später etwas anderes,
  müssen `ZAUN`, `LOCH`, `SCHILD`, `GIPFEL`, `DRUEBEN` und `hinterZaun` in `museum.js` mit. Dasselbe gilt für alle Stellen aus `bei('stadt', x, y)` (Karren, Kletterstelle,
  Gartentor, Regenrinne, Tunnel, Luke) und die festen Felder von Publikum (`KANTE`) und Reisegruppe (`FELDER`): Sie hängen am Feldraster des Plans.
- Rechtecke der Bollwerke reichen bis unter die Mauer. Figuren ohne festen Platz stünden dort verstreut; deshalb die festen Felder. Die zwölf Hochzeitsgäste und die
  Messdiener verteilen sich auf dem Kathedralplatz ohne feste Felder.
- Im Firefox angesehen (Rohkarte der Stadt, 412 × 780): beide Räume, Kerzen, Glocke, Hochzeit, Rüstungen, Museumsladen, Tor mit Karren und Statuen, Brunnen, Burg mit
  Zaun und Wachmann, Kanonen, Aussicht, Führung an den Kanonen, Sonnenuntergang mit Publikum, Doña Pepita, „Heute“ mit der Führung, Album. Keine Fehler in der Seite.
  **Nicht angesehen:** die dummen Wege beim Ablauf (nur im Test), Jagd mit der Rüstung, Wachen beim Zugreifen, Fernrohr, Sakristei, die fertige gezeichnete Karte. Nicht am Handy.
- Geräusche hat niemand gehört (Orgel bei der Hochzeit, Glocke).
- Jagd: Nur die Rüstung löst eine aus (`von: 'security'`, also Wärter und die Streife von `stadtleute`). Was nach dem Fassen geschieht, entscheidet `fahndung`/`ausflug`; nicht zusammen geprüft.
- Figuren mit `personal` (Küster, Wärter, Wachmann, Toni, Kasse) bekommen über `anhang` anderer Pakete deren Sprüche für Personal (Fahndung, Coup, Chaos). Nicht durchgesehen.
- Preise (Turm 250, Museum 300, Tücher 200, Laden 80 bis 900) sind nicht mit den anderen Stadtpaketen abgestimmt.
- Der Leistungstest in `figuren.test.mjs` („3.000 Figuren unter 2 ms“) fiel auf dem voll belasteten Rechner durch, mit und ohne dieses Paket (3,0 bis 3,9 ms gegen 3,5 ms). Einzeln nachprüfen.
- `langlauf.test.mjs` fiel in diesem Baum (e1dffd6 plus `st-plan`) mit allen drei Tests durch, mit und ohne dieses Paket (je ein Lauf). Größe des Spielstands am 14. Tag:
  mit Paket 53.057 und 51.778 Zeichen, ohne 48.288 und 49.820. Ob der Unterschied am Paket liegt oder am anderen Weg des Bots, ist nicht untersucht. Der eigene Teil im
  Spielstand ist begrenzt (`clean`: neun Kanonen, je sechs Dinge), dazu ein Zähler, rund 35 Tagesmerker und die Merker fürs Wissen.
- `leute`, `licht`, `eigenleben`, `kern`, `uhr`, `ausfall` liefen mit dem Paket in `PAKETE` nicht bis zum Ende (Zeitlimit).
- In der Stadt laufen Durchsagen und Sprüche des Hotels weiter (schon vom Plan gemeldet).
