# Paket belegschaft: Personal

Die Leute der Simulation (`js/park/sim/betrieb`, über `personal(k)` aus `simwelt.js`) als Figuren, dazu 24 benannte Mitarbeiter mit Anliegen, Gedächtnis und Folgen,
unterbesetzte Stationen, Schwarzes Brett, Kantine, Mannschaftswagen zum Schichtwechsel und ein Betriebsfest.

## Dateien

| Datei | Inhalt |
|---|---|
| `stellen.js` | Wo jede Station arbeitet: `PLAN[station] = { fest, geht, orte }`, `luecke(id)` (der letzte feste Platz bleibt leer, wenn jemand fehlt), `aufstellung(karte, leute, um)` → `[{ p, x, y, rolle, haltung, fest, ort, tut }]` |
| `kleidung.js` | `KLEID` je Welt (Detailbuch G3), `anzug(kleid, id, rolle)` = Aussehen, `nameVon(id)` |
| `bild.js` | Schicht `belegschaft`: 90 Figuren (`belegschaft-p0…p89`), wer im Ausschnitt arbeitet, bekommt eine. Rechnet je Parkminute 2 bis 4 ms, je Bild unter 0,1 ms |
| `reden.js` | Was Namenlose sagen: Auskunft ihrer Station aus der laufenden Simulation (`lage(k, id)`), Lob, Vorstellung, Gruß |
| `leute.js` | Baukasten `mensch({ … })` für Benannte; `entscheide`, `wahl`, `seit`, `ruf`, `fort` (kurz nicht da), Gäste des Betriebsfests |
| `vorn.js`, `hinten.js` | die 24 Leute (im Park, im Betrieb) |
| `tag.js` | Tafeln, Schilder an leeren Stellen, Kantine, Punkte, Dinge, Sammlung, Aktivitäten, Tagesereignisse, `on.minute` |
| `wagen.js` | Schicht `belegschaft-wagen`: Mannschaftswagen, gemeldete Warenfahrten, Enten |
| `stand.js` | `s.pakete.belegschaft` = `{ lob, hilfe, kennt, knapp, tag }`, Fragen und Befehle an die Simulation (`fehlt`, `springer`, `schicke`, `bahn`) |

## Feste Kennungen

- **Figuren** `belegschaft-<id>`: samuel, ines, fiete, jonte, paula, nele, renate, sina, luca, hatun, oksana, kallmeyer · tadsen, broemme, yusuf, marlies, torben, gisela, bogdan, anselm, hannelore, eberhard, tilda, klaas.
  Merkmale `personal`, `belegschaft`; nachts arbeitend zusätzlich `nachtschicht`. Die Entscheidung steht in `s.merk['belegschaft-<id>'].wahl`, ihr Tag in `.seit`.
- **Sammlung** `belegschaft-namen` (ab 6 eine Tasse, ab 12 ein Spind: Merker `belegschaft-spind`).
- **Ereignisse** `belegschaft-anlieferung` 05:30, `-frueh` 06:30, `-pruefung` 07:00, `-rundgang` 08:30, `-spaet` 13:00, `-nachtschicht` 22:00, `-fest` (nur über `loese`, Tag in Merker `belegschaft-fest-tag`).
- **Zustand** `belegschaft-knapp` (Wartezeit × 1,7), solange die Gruppe in einem Haus steht, in dem jemand fehlt.
- **Punkte** `belegschaft-tafel-{umkleiden,kantine,verwaltung}`, `belegschaft-fehlt-<station>`, `belegschaft-kantine-theke`. **Karte** `belegschaft-kantine`.
- **Zähler** `belegschaft-einsatz` (selbst mitgearbeitet), `belegschaft-verlobung`. **Ding** `belegschaft-warn` (Arbeitsblau, Merkmal `kittel`), `belegschaft-ente`.
- Ruf: `s.ruf.personal`, −50 bis 100.

## Was entschieden wird und was es ändert

Drei Entscheidungen gehen als Befehl in die Simulation: Yusuf (Technik nachts mit zwei Leuten, `schicht`), Marlies (Einstellung, `schicht` +1 bei der Station mit der größten Lücke, alle zwei Tage), Jonte (`versetzen`
Leuchtturm → Rundfahrt), dazu Sina (Prävention in eine andere Welt) und jeder Springer. Sichtbar in der Welt: Samuels Zeichnungen am Tor, Fietes Bootsname, Bogdans 361 Enten im Kanal, Brömmes Currywurst am
Freitag, Oksanas Suppe nach 23 Uhr, Lucas Kohle auf dem Wagen, Kallmeyers Schild über den Tafeln, das Fest am Montag. Eine Kette über vier Leute: Gisela → Fiete → Jonte → Paula (Ring).

## Nähte

- **gaenge**: `gaenge/verkehr.js` fährt den allgemeinen Verkehr um die Gruppe. `wagen.js` fährt nur zum Schichtwechsel (06:37, 09:07, 13:07, 14:59, 21:59, 22:07, je eine halbe Parkstunde) und die Fahrten,
  die die Simulation meldet. Beide halten vor der Gruppe, aber nicht voreinander. Beim Zusammenführen: `flotte()` aus `wagen.js` liefert `l` und `ware` mit `q = { x, y, dx, dy }`.
- **betriebshof**: Öffnet ein anderes Paket an einem Punkt in `park-kantine` eine Karte, verschwindet `belegschaft-kantine-theke` von selbst (`fremd()` in `tag.js`).
- **kueche**: In Restaurants steht nur namenloses Personal; wer dort eigene Figuren aufstellt, hat Vorrang, `bild.js` weicht aus.
- **js/park/personal.js** (Posten): zählen in `bild.js` als belegte Stelle.

## Fehlt

- Der Tag der Anlieferung beginnt in der Weltuhr um 05:30; die halbe Stunde davor (LKW an der Rampe) sieht niemand, nur ihre Paletten bis 06:15.
- In der Kantine ist es zur echten Pausenzeit der Simulation voll (ab 14:20), um zwölf nicht.
- Leerfahrten: Die zwei Prüfer stehen am Gleis und warten auf den Zug; den Zug selbst zeigt das Paket `bahnen`.
