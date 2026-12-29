# Paket kueche: Restaurants, Bars, Cafés

Siebzehn Lokale aus Detailbuch D und die Premium-Lounge. Jedes Lokal ist eine Beschreibung in `js/park/kueche/lokale/{maschinen,hafen,dschungel,polar}.js`;
`bau.js` macht daraus Ort (Öffnungszeiten), Karte, Personal, Tische, Küchenstellen, Abholfenster. Bild: `js/park/bild/kueche.js`. Symbole: `python -B art/park/kueche/bilder.py`.

**Wo die Zahlen herkommen.** Offen und zu: Uhrzeit des Lokals, dazu `offen(k, ort)` der Simulation (Strom, Räumung, Personal). Was aus ist, sagt `betrieb` (`artikel[].fehlt`,
`betriebe[].ausverkauft`): Der Posten bleibt sichtbar, grau, mit Grund. Bons unter der Haube hängen nach dem Verkaufstakt von `betrieb`. Ohne Simulation gelten die eigenen Zeiten.

## Eigentümerzettel (für alle Pakete)

Bezahlt wird nie einzeln. `js/park/kueche/zettel.js`:

- **Karte eines anderen Pakets**: `...ZETTEL` aus `kueche/bau.js` (`zettel: 'je Kopf auf den Zettel'`, `nurEuro: true`) und je Posten `euro`. Gebucht wird von allein (`on.serviert`), je Kopf; `stueck: true` bucht einmal, dazu gehört `zettel: 'auf den Zettel'`.
- **Ohne Karte**: `schreibeAn(k, { name, wo, euro, zahl })`.
- **Lesen**: Merker `s.flags['kueche-zettel-summe']` (Euro) und `s.flags['kueche-zettel-tag']`, immer auf dem neuesten Stand; `heute(k)`, `summe(k)`, `kommentar(k)` für den Tagesbericht.
- Ab 21:40 Uhr bringt Frau Quittek den Zettel, sobald nichts anderes läuft. Unterschreiben, Zeile für Zeile prüfen, 70 Prozent aufschlagen oder morgen. Christians Satz richtet sich nach Summe und größtem Posten.
- Der Zettel liegt nach dem ersten Posten in der Tasche und ist jederzeit zu lesen. Die letzten Tage stehen in `s.pakete.kueche.tage` (`{ tag, summe, zahl, satz }`, `satz` ist Christians Kommentar).
- Wer vor 21:40 Uhr schläft oder unterwegs ist, findet den Zettel morgens unter der Tür (`nachgereicht`): Meldung und Tagebuch, mit Christians Satz.
- **Trinkgeld** (Merkmal `trinkgeld` in `ZETTEL` und `STUECK`): fünf Euro als eigener Posten, sonst zöge der Rahmen 100 Sats aus der Tasche.
- **Tagesbericht**: `tageszettel(k)` ist die Zeile im Leitstand, Seite „Tagesbericht“ (ab 23 Uhr der Zettel von heute, sonst der von gestern). Herr Klemm (`eigentuemer-klemm`, Paket `eigentuemer`) bekommt über `anhang` die Frage „Und unser eigener Zettel?“, sobald `flags['eigentuemer-da']` steht und heute oder gestern etwas angeschrieben ist. Ohne das Paket ruht der Anhang.

## Vorbestellen und Tische (`vor.js`)

Ein Bestand für alle Wege. Bestellt und reserviert wird auf den Seiten der Park-App (Paket `parkapp`), auch wenn man beim Personal danach fragt; Madame Zineb schreibt mit denselben Zeiten selbst ins Buch.

- `bestelle(k, lokal, korb, um)`: steht sofort auf dem Zettel, höchstens drei laufen zugleich, abgeholt wird bei der Figur am Abholfenster. 45 Minuten warm, nach zwei Stunden weg. Eine Bestellung mit `gast` steht nicht auf dem Zettel.
- `tischzeiten`, `reserviere`, `setzeTisch`, `absagen`; `amTisch(k, id)` = darf jetzt hinein (eine Viertelstunde vorher, nie vor der Öffnung, bis eine halbe Stunde danach). Ein Tisch je Abend.
- `speisen(k, lokal)` = die Posten der Karte am Tresen mit `aus` (Grund, warum heute nicht). `zeiten` und `lage` aus `bau.js` sind die Öffnungszeiten für Tür, Karte und App.
- Hildegards langer Tisch (17:50 bis 19:05 Uhr, Paket `bekannte`): Wem sie heute gesagt hat, dass um sechs Essen ist (`merk['bekannte-hildegard'].auftrag` oder `.tisch` = heute), der geht ohne Buch und ohne Sakko durch. Alle anderen führt Madame Zineb im Sakko hin.

## Mobile Stände

Fünfzehn, je einer dahinter, geöffnet von 12 bis 14 Uhr (wie im Rechenkern): Grubenwagen der Kohlen-Lore 5 (die fahrende Lore auf den Gleisen gehört `maschinen`), Fischkarren 4 (Gesche, Onno, Keno, Talke), Spießkarren 4 (Tadeo, Nila, Kwame, Rosalie), Suppenschlitten 2 (Eila, Mikkel). Wer dort steht, reicht die Karte des
Wagens. In `lokale/*.js`: `mobil: { name, stellen, posten, leute }`, ein Mensch je Stelle.

## Türen

| Tür | Bedingung | Weg für alle, die nichts dabeihaben |
|---|---|---|
| Tempelsaal | Tisch, halbstündlich von 17 bis 21 Uhr (Madame Zineb ab zehn Uhr oder die App) und feine Kleidung (Merkmal `schick`, jeder) | Leihsakko an der Garderobe, zurückgeben beim Gehen |
| Tempelbar | Antwort auf das Rätsel des Tages (Bartas) | die Lösung verrät einer im Tempelsaal; falsch geraten darf man noch einmal |
| Eisbar | Merkmal `warm`, jeder | Runa hängt die Umhänge um und nimmt sie wieder (`polar-umhang`, Paket `polar`) |
| Dachrestaurant | Einladung (Ding `kueche-einladung`) | am selben Tag unten in der Kapitänskajüte essen, dann in der Küche mit Levke reden |
| Séparée der Hotelbar | eingeladen (Paket `hotels`, `bar.js`), je Séparée ein Gastgeber | in den Küchen bekannt sein oder heute fein gegessen haben (`separeeReif`), dann lädt Corvin an der Bar in alle drei ein |
| Forschungsstation ab 17 Uhr | Zimmernummer am Empfang | die Suite 528 zählt |

Kleidung mit `schick` oder `warm` zählt aus jedem Paket (`shops`: Weste, Kapitänsmütze, Parka, Troyer, Elchpulli, Fellmütze, Stiefel).

## Kennungen

Karten (sechs bis acht Posten) `kueche-kesselhaus`, `-dampfkessel`, `-schornstein`, `-kohlenlore`, `-hafenkneipe`, `-kajuete`, `-markthalle`, `-eiskiosk`, `-tempelsaal`, `-dschungelcamp`, `-tempelbar`, `-expeditionscafe`,
`-forschungsstation`, `-eisbar`, `-polarimbiss`, `-arktiscafe`, `-hotelbar`, `-lounge`, `-dach`, `kueche-separee-1` bis `-3`, mobile Stände `-markthalle-mobil`, `-dschungelcamp-mobil`, `-polarimbiss-mobil`; vorbestellt wird in der App. Ding `kueche-zettel`. Zustände `kueche-warm`, `kueche-koma`, `kueche-loch` und weitere in
`gefuehl.js`. Sammlung „Durch alle Küchen“: ein Stempel je Lokal. Posten tragen `drin` (Allergene) und `veg`.

## Fehlt

- Der Tagesbericht selbst gehört den Paketen `leitstand` und `eigentuemer`; hier liegen nur die Zeile und der Anhang an Herrn Klemm.
- Die Tische der Gäste sind die Statisten der Welt; wer dort isst, ist nicht einzeln mit einer Bestellung verknüpft.
