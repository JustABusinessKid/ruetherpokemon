# Paket dschungel: Dschungelabenteuer

Die Welt draußen, dazu die Information Dschungel und Vorhalle und Galerie der Pyramide. Essen gehört `kueche`, Fahrten `bahnen`, Läden `shops`.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/park/bild/dschungel.js` | Bildschicht: Nebel, Düsen, Vogelschwärme, Papageien, Falter, Glühwürmchen, Trommeln und Rufe nach Entfernung, Wasserfälle (nachts grün und gold), Sturz der Wildwasserbahn mit Gischt, Regenbogen und Donner, Klimaschleuse, Wurzel- und Dampftunnel, Frühlingsblüten, erwachtes Idol, gelöste Zeichen |
| `js/park/dschungel/kronen.gen.js` | Baumkronen aus dem Kartenbild (`art/park/dschungel/kronen.py`) |
| `gemein.js`, `leute.js` | Schritte des Forscherbuchs, Hilfen; elf Figuren und die drei Trommler |
| `tiere.js` | dreizehn Tiere (`art/park/dschungel/tiere.py`) |
| `pfad.js` | fünf Zeichen, Fotomotive, Aktivitäten, Blüten, Geschichten |
| `funde.js` | vierzehn versteckte Szenen, dazu das Ohr |
| `haeuser.js` | Henni, Juna und Herr Pohl; Herr Quast, vier Ahnen, Sphinx |

## Abläufe

- **Forscherbuch:** Prof. Morgenthau im Lager gibt es aus. Sonne (Scheibe zum Teich drehen), Frosch (Kalebasse am Teich füllen, hineinleeren; bei Nässe reichen die Ärmel), Katze (die steinerne an der Caféwand anstarren statt anfassen), Trommel (kurz, kurz, lang an die Wurzeltür), Idol (Hand auf die Stirn). Merker `dschungel-schritt` 1 bis 6. Danach Hut und Antrag; das Idol lässt sich einmal am Tag wecken, von 9:00 bis 19:45 (`weckbar`), solange die Trommler da sind.
- **Wo es weitergeht:** `naechstes(s)` in der Bildschicht nennt die Stelle für Goldstaub und Plan, `spurZu(k)` in `gemein.js` legt die goldene Spur zum selben Punkt. Im zweiten Schritt ist das ohne Wasser die Kalebasse, danach der Frosch. Auch die Spuren zu den versteckten Stellen enden vor dem Punkt, nicht am Rand eines Wegstücks.
- **Tagesplan:** Zeremonie 11:30, 14:30, 17:30 (Anmarsch der Trommler 20 Minuten vorher), Lagerfeuer 18:30 bis 20:15 mit einer Geschichte je Abend (nach vier von vorn, leicht übertrieben), Nachtschicht der Figurentechnik ab 20:30. Bei Gewitter sitzen alle im Expeditionscafé, die Tiere bleiben.
- **Folgen am nächsten Tag:** Papagei (Satz), Tukan (geölt), Faultier (weiter), Affe (volle Dose beim Koch; misslingt das Zurückholen, ist sie leer), Opferschale, Herr Pohl (wieder weg).
- **Nebelmeister Tau** stellt den Nebel für den Träger des Generalschlüssels: `dschungel-nebel` 0, 1, 2; „alle Düsen“ macht für zwölf Minuten dicht, egal welche Stufe steht, und holt den Frosch heraus.
- **Alben:** Tiere 13, Bilder 12, Funde 14, Stimmen der Pyramide 5, Geschichten 4 (48 ohne Frühling), Blüten 4.

## Feste Kennungen für andere

- Ereignisse: `dschungel-trommeln`, `dschungel-lagerfeuer`, `dschungel-erwacht`, `dschungel-nebelstoss`.
- Merker: `dschungel-schritt` (6 = Idol war wach), `dschungel-nebel`, `dschungel-antrag` (`ja`, `nein`).
- Dinge: `dschungel-hut`, `dschungel-forscherbuch`, `dschungel-poncho`.
- Gelesen: `eigentuemer-jahreszeit` (beginnt mit „frueh“ oder „früh“ = Blüten), `generalschluessel`, `dosenbier`; aus der Simulation `offen` und `schlange` von `bahnen-wildwasser`, `-inka`, `-schweber`. Ohne Simulation gilt die Uhr (9 bis 20, kein Gewitter).
- Der Sturz: `sturz(L, k)` → `{ nr, s }` aus dem wirklichen Boot der Bahn (`vorbei` in `js/park/bahnen/lauf.js`; k stellt die Uhr nach dem Stand der Bahn), `STURZ.kippt`, `faehrt(k)`, `bogen(L)`; `AUSBLICK` ist das Geländer am See.

## Rahmen

- `js/park/bild/leben.js`: `ballen` und `heller` sind exportiert, sonst unverändert.
- `js/ibiza/kern.js`, `welt.js`: `ziel-ort` nimmt auch die Kennung eines Punkts mit `karte` und `at`; die Spur führt bis vor ihn (`vor`, sonst `at`) und erlischt dort.
- `js/ibiza/welt.js`: `plausch: [{ mit: '<figur>', zeilen }]` nennt, wer antwortet; ohne `mit` wie bisher der Nächste. Tests zu beidem: `test/park/dschungel-rahmen.test.mjs`.

## Tests

`test/park/dschungel-bild.test.mjs` (12), `dschungel-welt.test.mjs` (24, gespielt durch die Laufzeit), `dschungel-rahmen.test.mjs` (2), `dschungel-stub.test.mjs`.

## Fehlt

- Zoom der Kamera am See: `blick()` gibt `zoom` zurück, wirksam erst mit einer Ansicht, die es liest (Strang `bahnen`).
- Das Boot der Wildwasserbahn zeichnet nur `bahnen`; hier entstehen Gischt, Ringe, Donner, Regenbogen, aufgescheuchte Vögel und die Fotomotive dazu. Ein Boot je Minute am Bildschirm (zwölf Parkminuten), wie in der Simulation.

- Forscherlager und Krokodilboote sind auf der Karte nicht begehbar; die Punkte dort werden vom Weg aus bedient.
- Fahrten, Küche und Läden der Dschungelhäuser kommen aus den genannten Paketen.
