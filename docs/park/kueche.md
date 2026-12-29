# Paket kueche: Restaurants, Bars, Cafés

Siebzehn Lokale aus Detailbuch D und die Premium-Lounge. Jedes Lokal ist eine Beschreibung in `js/park/kueche/lokale/{maschinen,hafen,dschungel,polar}.js`;
`bau.js` macht daraus Ort (Öffnungszeiten), Karte, Personal, Tische, Küchenstellen, Abholfenster. Bild: `js/park/bild/kueche.js`. Symbole: `python -B art/park/kueche/bilder.py`.

**Wo die Zahlen herkommen.** Offen und zu: Uhrzeit des Lokals, dazu `offen(k, ort)` der Simulation (Strom, Räumung, Personal). Was aus ist, sagt `betrieb` (`artikel[].fehlt`,
`betriebe[].ausverkauft`): Der Posten bleibt sichtbar, grau, mit Grund. Bons unter der Haube hängen nach dem Verkaufstakt von `betrieb`. Ohne Simulation gelten die eigenen Zeiten.

## Eigentümerzettel (für alle Pakete)

Bezahlt wird nie einzeln. `js/park/kueche/zettel.js`:

- **Karte eines anderen Pakets**: `...ZETTEL` aus `kueche/bau.js` (`zettel: 'auf den Zettel'`, `nurEuro: true`) und je Posten `euro`. Gebucht wird von allein (`on.serviert`), je Kopf; `stueck: true` bucht einmal.
- **Ohne Karte**: `schreibeAn(k, { name, wo, euro, zahl })`.
- **Lesen**: Merker `s.flags['kueche-zettel-summe']` (Euro) und `s.flags['kueche-zettel-tag']`, immer auf dem neuesten Stand; `heute(k)`, `summe(k)`, `kommentar(k)` für den Tagesbericht.
- Ab 21:40 Uhr bringt Frau Quittek den Zettel, sobald nichts anderes läuft. Unterschreiben, Zeile für Zeile prüfen, 70 Prozent aufschlagen oder morgen. Christians Satz richtet sich nach Summe und größtem Posten.
- Der Zettel liegt nach dem ersten Posten in der Tasche und ist jederzeit zu lesen. Die letzten Tage stehen in `s.pakete.kueche.tage`.

## Türen

| Tür | Bedingung | Weg für alle, die nichts dabeihaben |
|---|---|---|
| Tempelsaal | Tisch um 17:00, 18:30 oder 20:00 Uhr (Madame Zineb, ab zehn Uhr) und feine Kleidung (Merkmal `schick`, jeder) | Leihsakko an der Garderobe, zurückgeben beim Gehen |
| Tempelbar | Antwort auf das Rätsel des Tages (Bartas) | die Lösung verrät einer im Tempelsaal; falsch geraten darf man noch einmal |
| Eisbar | Merkmal `warm`, jeder | Umhänge am Einlass, Tjark nimmt sie wieder |
| Dachrestaurant | Einladung (Ding `kueche-einladung`) | am selben Tag unten in der Kapitänskajüte essen, dann in der Küche mit Levke reden |
| Séparée der Hotelbar | Merker `kueche-separee` | in den Küchen bekannt sein oder heute fein gegessen haben, dann an der Bar nach der Kordel fragen |
| Forschungsstation ab 17 Uhr | Zimmernummer am Empfang | die Suite 528 zählt |

Kleidung mit `schick` oder `warm` zählt aus jedem Paket (`shops`: Weste, Kapitänsmütze, Parka, Troyer, Elchpulli, Fellmütze, Stiefel).

## Kennungen

Karten (sechs bis acht Posten) `kueche-kesselhaus`, `-dampfkessel`, `-schornstein`, `-kohlenlore`, `-hafenkneipe`, `-kajuete`, `-markthalle`, `-eiskiosk`, `-tempelsaal`, `-dschungelcamp`, `-tempelbar`, `-expeditionscafe`,
`-forschungsstation`, `-eisbar`, `-polarimbiss`, `-arktiscafe`, `-hotelbar`, `-lounge`, `-dach`, `kueche-separee-1` bis `-3`, mobile Stände `-markthalle-mobil`, `-dschungelcamp-mobil`, `-polarimbiss-mobil`; Vorbestellung `kueche-vor-<lokal>`. Ding `kueche-zettel`. Zustände `kueche-warm`, `kueche-koma`, `kueche-loch` und weitere in
`gefuehl.js`. Sammlung „Durch alle Küchen“: ein Stempel je Lokal. Posten tragen `drin` (Allergene) und `veg`.

## Fehlt

- Der Tagesbericht gehört nicht diesem Paket: Christians Kommentar kommt am Abend über Frau Quittek und über die beiden Merker.
- Die Tische der Gäste sind die Statisten der Welt; wer dort isst, ist nicht einzeln mit einer Bestellung verknüpft.
