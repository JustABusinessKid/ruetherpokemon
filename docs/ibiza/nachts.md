# Paket nachts: 00:30 bis 05:00

Von halb eins bis fünf (Phase `tief`) ist die Anlage begehbar und voll. Eine Nacht gehört zum Tag davor. Wochentag, Mond (`tag % 8`, 0 Neumond, 4 Vollmond) und Wetter entscheiden, was los ist: 56 verschiedene Nächte, dazu Regen.

Dateien: `js/ibiza/nachts/` (`nacht` Kalender, `schicht` 1, `wandler` 2, `schmuggel` 3, `party` 4, `nurnachts` 5, `geraedert` 6, `bild` Schicht für 7), Bilder `art/ibiza-welt/nachts/` (alle mit `bilder.py` gemalt).

## Was es gibt

| | Wann | Was | Danach |
|---|---|---|---|
| Nachtschicht (Tag `nachtschicht`) | jede Nacht | `nachts-portier` Don Eladio (schläft bis 04:20), `nachts-baecker` Fermín (Küche ab 02:00, Ofen 03:00, 02:35 draußen vor der Lobby), `nachts-poolreiniger` Quique, `nachts-bohnertrupp`, `nachts-wache` Begoña (White Island) | Schlüssel, Mütze, Brötchen, Gebiss, Toupet, Funk; schiefe Brötchen im La Sal, glatte Lobby, Rekordtafel, gestrichener Vermerk |
| Schlafwandler | Albers Mo Do Sa 00:50, Wendland Di Fr So 01:10, Whitcombe Mi Sa Mo 01:00, Bellini Do So Di 01:30; bei Vollmond alle; Familie in etwa jeder zweiten Nacht einer, der nicht gespielt wird | folgen (Abstand halten), an die Hand nehmen, heimbringen (`nachts-heim-<id>`), wecken | Fund am Ziel, Trinkgeld oder Vorwurf am Tag, Spur der Familie (`nachts-spur-<id>`), „Gut geschlafen?“ |
| Boot ohne Licht `nachts-schmuggel` | Di Oststrand, Do Strand Palace, So mittlerer Strand, 01:40, trocken, Wind bis 2 | zusehen, tragen, Kiste klauen (Jagd von `nachts-traeger`), verpfeifen, bestellen (Vertrauen 3), mitfahren (Vertrauen 6) | Lieferung vor der Tür, Razzia-Buffet, Hummus für Moshe, Leberwurst für Hildegard, Enten, Zwerg Manfred |
| Party `nachts-party` | Mi Sa 01:00 bis 03:30, `personal.personalraum` | hinein: Kittel, Portiersmütze, Klopfzeichen, Ruf 10, Mitbringsel, Bluff, Nachtschlüssel | Duzen (`merk du`) und Foto als Druckmittel bei Ortega, Carmen, Iker, Montse, Rafa, Ferrer |
| Nur nachts | je nach Mond und Wetter | Leuchtmeer, Salzsee, Sternbilder, Sand, Buffet, Wasserpilz, Bühne, Pool, Automat, Nachtbus 02:15, Flutlicht, Auto, Minigolf, Stimme, Igel, Flamingo, Frösche, Sprenger, Papierboot, Schirm, Eimer | fast alles hat am Morgen einen eigenen Punkt am selben Ort |
| Gerädert `nachts-geraedert` | nach zu wenig Schlaf (`pakete.zimmer.nacht.muede` ab 30) | langsamer, Augenringe, Einnicken `nachts-weggenickt` an falschen Orten, höchstens zweimal am Tag | Kaffee hilft, solange er wirkt; Mittagsschlaf für den Rest des Tages |
| Wecker | Bett, 20:00 bis 03:45 | „Wecker auf 01:00 / 02:00 / 03:00 / 04:00“ | Vorschlaf zählt: `nachts-vorschlaf` = `<tag>:<minuten>` |

Woanders aufwachen: ein gespielter Rüther mit Kater ab 30 und zu wenig Schlaf, 30 Prozent, höchstens alle vier Tage, ohne Verlust.

Hinweise: Nachtzettel am Eingang der Lobby ab 20:00, Ereignis `nachts-offen` im Tagesprogramm (den ganzen Tag), „Man hört“ ab 20:00 mit den drei wichtigsten Sachen, dazu der Stand bei Tito, der Satz um 00:30, der Hinweis um 23:45, die Auswahl am Bett.

## Für andere Pakete

- Diebesgut: `nachts-kiste` (Hehler 700). Dinge: `nachts-schluessel`, `nachts-muetze`, `nachts-broetchen`, `nachts-gebiss`, `nachts-toupet`, `nachts-funk`, `nachts-hummus`, `nachts-leberwurst`, `nachts-strohhut`, `nachts-ente`, `nachts-zwerg`, `nachts-foto`, `nachts-fahrschein`, `nachts-mondsalz`.
- Ereignisse: `nachts-party`, `nachts-schmuggel`, `nachts-flutlicht`, `nachts-wandelt-<id>`. Merker: `nachts-klopfzeichen`, `nachts-handrad`.
- Sammlungen: `nachts-nur`, `nachts-himmel`, `nachts-wege`, `nachts-fracht`, `nachts-gesichter`.
- Rahmen: `still: true` am Ereignis = keine Durchsage. `auswege(ort, z, k)` am Paket = eigene Wege im Gespräch an einer verschlossenen Tür. Beides in `wege.js`. `ort: "<ort>"` am Ereignis = Ort im Tagesprogramm (`uhr.js`).

## Ausprobieren (Konsole)

```js
__welt.stelle({ zeit: '01:10', tag: 'mi' })   // Party; Personaltür hinten in der Lobby Palace
__welt.stelle({ zeit: '01:45', tag: 'di' })   // Boot am Oststrand
__welt.stelle({ zeit: '00:55', tag: 'mo' })   // Herr Albers läuft los, Flügel 4000
__welt.stelle({ zeit: '02:20' })              // Nachtbus am Kreisel
__welt.stelle({ gib: { 'nachts-muetze': 1 }, zeit: '01:10', tag: 'sa' })
__welt.stelle({ zeit: '20:30' })              // dann ans Bett in 3102: Wecker stellen
```

## Erfunden

Alle Namen und Gesichter der Nachtschicht, Tito, die Schlafwandler unter den Gästen, die Sternbilder und die Linie 0. Schlafwandelnde Rüthers tun nur Harmloses und erinnern sich nicht.
