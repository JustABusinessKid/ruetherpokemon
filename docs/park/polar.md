# Paket polar: Polarlichterwelt

Schneedorf, Klimaschleuse, Kühlhaustor und die Halle, soweit kein anderes Paket sie hat (Bahnen: `bahnen`, Karten der Lokale: `kueche`, Läden: `shops`, Hotel: `hotels`).

## Was da ist

| Funktion | Datei |
|---|---|
| **Kälte** je Person, 0 bis 100: Dorf, Halle (Grad aus der Simulation), Eisbar; „Fröstelt“ ab 35, „Durchgefroren“ ab 70 (Tempo 0,8, Bild blasser). Es wärmen vier Feuerschalen und das große Feuer am Steg (jedes ein eigener Punkt, `SCHALEN` in `grund.js`), Öfen, jedes Haus, Schokolade, Umhang. Im Reich der Maschinen ist es warm: Es zählt der Umriss (`beiMaschinen`), nicht das Rechteck von `park.polar` | `js/park/polar/kaelte.js` |
| **Umhang** der Eisbar: Runa hängt ihn um und kommt damit an die Theke, wenn einer ohne sitzt; zurück an Runa oder Lauritz, sonst über Nacht | `kaelte.js`, `figuren.js` |
| **Brunas Schokoladenwagen** auf dem Dorfplatz, 9:30 bis 21 Uhr: alles auf den Deckel, gezahlt in einem Betrag; wer nichts hat, spült | `kaelte.js`, Bild des Wagens in `js/park/bild/polar.js` |
| **Klimaschleuse** in acht Schritten: Grad, Klang, Licht, Schilder, Glühwürmchen werden Schnee. **Kühlhaustor** in sechs: Frost und Stille werden Dampf, Glut und Stampfen | `klang.js`, `bild/polar.js` |
| **Polarlicht** an der Hallendecke: vier Formen, drei Farben, wandert alle 20 Minuten, nachts gedimmt, bei Stromausfall dunkel (Notlicht: ein Rest), Abglanz auf dem Boden | `decke.js` (was), `bild/polar.js` (wie), `css/park/polar.css` |
| **Eiswand**: drei Routen, wer gesteuert wird, klettert sichtbar am Seil, an jeder der sechs Schlüsselstellen eine Entscheidung mit eigenen Sätzen; Steigeisen helfen, der Umhang stört; wer abrutscht, wird abgelassen. Vier Gäste klettern mit | `wand.js` (mit eigener Bildschicht) |
| **Forschungslager**: Bohrkern bohren und deuten, Funk mit vier Kanälen (Kanal 1 liest die Simulation vor), Polarlicht mit den Händen, Spuren lesen. Danach Ausweis und Jacken von Dr. Edda Frost | `lager.js` |
| 14 **Figuren** mit Tagesplan (Bruna, Ole, Hund Frost, Lauritz, Runa, Sturla, Ylva, Dr. Edda Frost, Nils, Juni, Frau mit Kamera, zwei Gäste in Sommerkleidung, Polarfuchs) | `figuren.js` |
| **Polar-Tagebuch** (35 Entdeckungen) und **Bilder aus dem Eis** (14 Motive, jedes nur in seinem Moment: Feuer, Schneefall, Tageslicht, Dämmerung, Laternen, jemand in der Wand, Farbe der Decke, Krone) | `album.js` |
| Klang je Ort, Atemwolken, Feuerschein, Schneeglitzern, Glocke, Bohrer, der Fuchs (rennt weg oder bleibt sitzen, `zeig.fuchs`) | `klang.js`, `bild/polar.js` |
| Alle Bilder des Pakets | `art/park/polar/bilder.py` (schreibt die PNG daneben) |

## Kennungen für andere Pakete

- Größe `polar-kaelte` (0 bis 100). Wer etwas Heißes verkauft: `wirkung: { 'polar-kaelte': -45, zustand: { 'polar-aufgewaermt': 90 } }`. Wer Kleidung verkauft: Ding mit `schutz: { 'polar-kaelte': 0.3 }` (Anteil, der durchkommt).
- Zustände `polar-froestelt`, `polar-durchgefroren`, `polar-aufgewaermt`; Dinge `polar-umhang`, `polar-jacke`, `polar-steigeisen`, `polar-kristall`, `polar-ausweis`; Aktivitäten `polar-feuer`, `polar-ofen`, `polar-iglu`.
- Alben `polar-entdeckungen` (Einträge `polar-e-…`), `polar-motive`; Merker `polar-route-blau`, `-violett`, `-weiss`; Zähler `polar-schoko`, `polar-klettert`.
- Polarlicht lesen: `decke(l, s.pakete.polar?.decke, strom)` aus `js/park/polar/decke.js`.

## Was gelesen wird

Simulation (alles mit Ausweichwert): `netze.kaelte.halle`, `netze.strom`, `simwelt.stoerfaelle`, `dichte`, `parkuhr`. Feuerzeiten aus `js/park/bild/licht.js`, Wetter aus der Lage. Kein anderes Inhalts-Paket.

## Spielstand

`s.pakete.polar`: `deckel` (Striche bei Bruna), `decke` (von Hand gestellt, 20 Minuten), `bohrung` (Tag, gebohrte Tiefen). Ein Klettergang wird nicht gespeichert: Wer neu lädt, steht wieder am Fuß der Wand oder an der letzten gesicherten Stelle und kann weitergehen.

## Annahmen

`docs/park/ANNAHMEN.md`, Zeilen mit `polar`.

## Messwerte

Firefox, 412 x 780, doppelte Auflösung, Bildzeit in ms (Median / 95 % / Höchstwert): Dorf 17 / 20 / 22, Halle 17 / 20 / 26. Halle ganz herausgezoomt: 17 / 23 / 33.

## Fehlt

- Atem haben die Figuren mit Namen und die Gruppe. Die Gästemenge zeichnet `besucher`; sie atmet erst, wenn dort jemand `koepfe` ergänzt.
- Der Zugang aus dem Hotelgang bis 23 Uhr gehört `hotels`; hier wird nur das Licht danach dunkler.
- Auf einem echten Handy ist nichts geprüft.
