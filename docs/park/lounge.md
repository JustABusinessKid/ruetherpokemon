# Paket lounge: Flughafen-Lounge Frankfurt

Karte `park-lounge`, 21 × 13 Felder. Schauplatz der Schritte 1 bis 6 der Ankunft (`docs/park/einzug.md`), danach jederzeit wieder erreichbar.

## Was da ist

| Funktion | Datei |
|---|---|
| Vier Nischen zum Ausprobieren (Dampf, Wellen, Trommeln, Schnee), Sammlung `lounge-welten`, Schneekugel für alle vier. Vor der Übergabe „Gäste heute: 0.“, danach die Zahlen der Simulation | `js/park/lounge/index.js` |
| Buchung bei Frau Sommer: erste Welt der Ankunft. Später einmal am Tag eine Reisegruppe für morgen (Saison in der Leitung, die Gruppe steht am nächsten Tag von 9:30 bis 14 Uhr vor dem Haupteingang), 50 Plätze Premium Day oder 5 Plätze VIP mehr | dort |
| Check-in bei Herrn Waage: 31 statt 23 Kilo (umpacken, aufessen, zahlen), Bordkarten, der Koffer steht nachher in der Suite. Später einmal am Tag eine Schicht am Schalter, drei Gäste aus sieben Fällen | dort |
| Erfrischungen: Getränke frei, Essen auf den Lounge-Zettel; abgerechnet wird bei Detlef oder Uwe, auch in Teilen: Der Zettel nennt den Rest | dort |
| Transfer: Detlef zum Park, Uwe am Haupteingang zurück, je 35 Minuten | dort |
| Bus vor dem Haupteingang, vier Lämpchen auf dem Parkmodell nach Auslastung der Welten | `js/park/lounge/bild.js` |
| Eine Zeile unter „Heute“: was für morgen gebucht ist, wann die Gruppe da ist oder dass noch nichts gebucht ist | dort |
| Reisende, Schlafende, Reisegruppe | `index.js` |

## Eigene Kennungen

- `lounge-erste-welt` (`maschinen`, `hafen`, `dschungel`, `polar`), `lounge-koffer`, `lounge-gepaeck` (`angezogen`, `gegessen`, `gezahlt`).
- `lounge-rechnung`: offener Betrag des Lounge-Zettels in Sats. `lounge-gruppe`, `lounge-gruppe-tag`: gebuchte Gruppe und der Tag der Buchung.
- Figuren `lounge-sommer`, `-waage`, `-detlef`, `-uwe`, `-bar`. Uwe steht am Bus, `park` 284,420.

## Was es liest

`simwelt.js` (`dichte`, `schlange`, `parkuhr`, `park(k)` mit `saison` und `kontingent` der Leitung) und `einzug/schritt.js`. Ohne Simulation bleiben Lämpchen aus und Zahlen weg, alles andere geht.

## Messwerte

`test/park/lounge-*.test.mjs`: 9 Tests. Bildrate in der Lounge 17 ms im Median, 95 Prozent unter 20 ms.

## Annahmen

`docs/park/ANNAHMEN.md`, E9 bis E12 und E17. P30 (Einbahnstraße) gilt nicht mehr.

## Fehlt

- Der Rückweg ist eine Fahrt mit Uwe, keine Tür: Der Parkplan führt nicht in die Lounge, und wer sie auf dem Plan sucht, findet sie dort nicht.
- Die Reisegruppe steht vor dem Haupteingang, läuft aber nicht durch den Park.
