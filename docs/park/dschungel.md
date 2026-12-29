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

- **Forscherbuch:** Prof. Morgenthau im Lager gibt es aus. Sonne (Scheibe zum Teich drehen), Frosch (Kalebasse füllen, hineinleeren; bei Nässe reichen die Ärmel), Katze (anstarren statt anfassen), Trommel (kurz, kurz, lang an die Wurzeltür), Idol (Hand auf die Stirn). Merker `dschungel-schritt` 1 bis 6. Danach Hut und Antrag; das Idol lässt sich einmal am Tag wecken.
- **Tagesplan:** Zeremonie 11:30, 14:30, 17:30 (Anmarsch der Trommler 20 Minuten vorher), Lagerfeuer 18:30 bis 20:15 mit einer Geschichte je Abend, Nachtschicht der Figurentechnik ab 21:30. Bei Gewitter sitzen alle im Expeditionscafé, die Tiere bleiben.
- **Folgen am nächsten Tag:** Papagei (Satz), Tukan (geölt), Faultier (weiter), Affe (Dose beim Koch), Opferschale, Herr Pohl (wieder weg).
- **Nebelmeister Tau** stellt den Nebel für den Träger des Generalschlüssels: `dschungel-nebel` 0, 1, 2; „alle Düsen“ holt den Frosch heraus.
- **Alben:** Tiere 13, Bilder 12, Funde 14, Stimmen der Pyramide 5, Geschichten 4 (48 ohne Frühling), Blüten 4.

## Feste Kennungen für andere

- Ereignisse: `dschungel-trommeln`, `dschungel-lagerfeuer`, `dschungel-erwacht`, `dschungel-nebelstoss`.
- Merker: `dschungel-schritt` (6 = Idol war wach), `dschungel-nebel`, `dschungel-antrag` (`ja`, `nein`).
- Dinge: `dschungel-hut`, `dschungel-forscherbuch`, `dschungel-poncho`.
- Gelesen: `eigentuemer-jahreszeit` (beginnt mit „frueh“ oder „früh“ = Blüten), `generalschluessel`, `dosenbier`; aus der Simulation `offen` und `schlange` von `bahnen-wildwasser`, `-inka`, `-schweber`. Ohne Simulation gilt die Uhr (9 bis 20, kein Gewitter).
- Das Bild des Sturzes: `sturz(L)` → `{ s, … }`, `STURZ.kippt`, `faehrt(k)`, `bogen(L)`; `AUSBLICK` ist das Geländer am See.

## Rahmen

`js/park/bild/leben.js`: `ballen` und `heller` sind exportiert, sonst unverändert.

## Tests

`test/park/dschungel-bild.test.mjs` (12), `dschungel-welt.test.mjs` (20, gespielt durch die Laufzeit), `dschungel-stub.test.mjs`.

## Fehlt

- Zoom der Kamera am See: `blick()` gibt `zoom` zurück, wirksam erst mit einer Ansicht, die es liest (Strang `bahnen`).
- `bahnen` (Strang `pk-x-bahnen`, `js/park/bild/bahnen.js`) lässt eigene Boote über die Fassade fahren: Nach dem Zusammenführen sind zwei zu sehen, und ihr Takt passt nicht zu Gischt, Schrei und Foto. Das Boot hier zeichnet die eine Zeile `if (Z.faehrt) malBoot(…)` in `boden()`; der Takt steckt in `sturz(L)`.
- Forscherlager und Krokodilboote sind auf der Karte nicht begehbar; die Punkte dort werden vom Weg aus bedient.
- Fahrten, Küche und Läden der Dschungelhäuser kommen aus den genannten Paketen.
