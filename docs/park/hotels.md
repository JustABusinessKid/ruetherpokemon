# Paket hotels: Hotels und versteckte Unterkünfte

Stand 29.12.2026, Branch `pk-x-hotels`. Hafenhotel und Polarforschungsstation sind bewohnt, Zimmer 528 ist das Zuhause der Familie, elf versteckte Betten sind elf Nächte.
Rechenkern: `js/park/sim/leitung/` (`docs/park/sim-leitung.md`), gelesen über `js/park/simwelt.js`.

## Was da ist

| Datei (`js/park/hotels/`) | Inhalt |
|---|---|
| `verstecke.js` | Datentafel der elf Unterkünfte: Wäschesack und Feld daneben (`davor`, dort endet der Weg vom Brett), Tür (Bedingung und Handgriffe), Abend, Aufwachzeit (`weckzeit`, danach `FRUEH` = 90 Minuten Morgen), drei Nächte, Morgen, Zustand am Tag danach. Neue Texte und Zeiten nur hier |
| `naechte.js` | Ablauf der elf Nächte: Schlüsselbrett, Säcke, `offenFuer(k, id)`, Bett, Morgen, Sammlungen `hotels-naechte` und `hotels-morgen`, Schlüsselbund |
| `leute.js` | Personal beider Häuser, 31 Gäste mit eigenem Zimmer und Tageslauf, Belegung der 229 Zimmer, Klopfen, Kissen (eins je Zimmer und Tag, drei im Haus) |
| `bar.js` | Hotelbar, drei Séparées auf Einladung, Sperrstunde in Bar, Séparées und auf der Terrasse (22:45 Gong, 23:00 Barkeeper), Nachtportier. `GASTGEBER` = wo Boysen, Brandts und Frau Adebar wann sind; Türschild, Butler und Barkeeper lesen nur diese Tafel. Karten, Preise und Zeiten der Bar und der Séparées führt `kueche` |
| `suite.js` | Bett mit drei Weckzeiten, Schrank, Minibar, Klingel, Bürofenster zur Abendshow (19:26 bis 19:45 Uhr, bei Gewitter fällt sie aus), Klavier (nach zehn klopft Janosch, nach elf Herr Voss), Türschild, Swantje um elf |
| `polar.js` | Funkgerät, Logbuch, Sternführung, Klang der Lüftung, Gang zur Halle ab 23 Uhr |
| `bild.js` | drei Bildschichten: Bewegung und Nacht in den Unterkünften, Wetter und Abendshow am Hafenhotel, Wäschesäcke. `showBei(min)` = Uhr der Abendshow, `frueh(id, min)` = Stärke des Morgenbilds, hängt an der Weckzeit |
| `gemein.js` | eigener Stand `P(k)`, `schreibAn(was, euro)` auf den Eigentümerzettel, Schlaf (`bucht`, `ausgeschlafen`) |

## Worauf sich andere verlassen dürfen

- Zähler `hotels-suite`, `hotels-spaet` (nach elf heimgekommen), `hotels-abendshow`, `hotels-geweckt`, `hotels-klavier`, `hotels-harms`, `hotels-brandt`, `hotels-adebar`; Sammlung `hotels-naechte` mit den Einträgen `hotels-n-<unterkunft>` (Kennungen aus `verstecke.js`), `hotels-morgen` mit `hotels-m-<unterkunft>`.
- Zustände: `hotels-direktion` (Direktorenjacke an) und die elf Morgen, etwa `hotels-fruehwach`, `hotels-klar`, `hotels-durchgefroren`.
- Dinge: `hotels-jacke` (Merkmal `hotels-amtlich`), `hotels-muetze`, `hotels-parka`, `hotels-schirm`, `hotels-pfeife`, `hotels-schluesselbund`.
- Ansehen: Kreis `hotel`. Figuren mit Merkmal `hotels-janosch`, `hotels-nachtportier`, `hotels-gast`.
- Karten `hotels-minibar` und `hotels-etage` schreiben auf den Eigentümerzettel, sie buchen nie ab. Die Karten der Bar sind `kueche-hotelbar` und `kueche-separee-1` bis `-3`.

## Was dieses Paket liest

`leitung.hotels` (Zahl der belegten Zimmer), `stoerfaelle(k)` (Satz an der Rezeption). Fehlt die Simulation, gilt „gut gebucht“ (rund 80 Prozent), alles andere läuft gleich.
Kein anderes Paket wird gebraucht. Die Regel an `park-polarhalle` gilt nur, wenn man aus der Station kommt; andere Eingänge der Halle gehören anderen.

## Die Abendshow, wie sie hier läuft

19:30 Leuchtturm aus, Kapitän Sturmwind auf den Kontorhäusern · 19:34 Sturm, Wellen über die Fassaden · 19:38 das Schiff fährt über die Häuser · 19:42 warmes Licht, Fenster und Leuchtturm gehen wieder an · 19:45 Schluss.
Danach bis elf jede Viertelstunde das Schiff. Ufer, Häuser und Leuchtturm malt `ufer()` ab der Dämmerung; in den Obergeschossen liegt das Ufer weiter nördlich, damit das Blatt es nicht verdeckt.

## Ergänzungen am Rahmen (Commits f9acee54, 495e0be1, d6d8ef08)

`orte[…].frei: true` macht einen Bereich einer Innenkarte zu freiem Himmel: `draussen`, Tageslicht und Nässe gelten dort, `c.freie` nennt Bildschichten die Rechtecke (`js/ibiza/kern.js`, `welt.js`, `licht.js`). Treppen hinunter
heißen in den Obergeschossen „Treppe“ (`js/park/index.js`). Wer in einem Bereich ist, während er schließt, kann sich darin bewegen und hinausgehen, aber nicht wieder hinein;
`blick` führt die Kamera bei jeder Aktivität; `besuch.von: [x, y]` ist das Feld der Zimmertür, durch die der Besuch kommt (alle `js/ibiza/welt.js`). Test: `test/park/hotels-rahmen.test.mjs`.

## Testwerte

`node --test test/park/hotels-*.test.mjs`: 60 Prüfungen. Von Hand: `__welt.versetze({ karte: 'park', at: [262.5, 124] })` (Wäschesack am Wasserfall), `__welt.stelle({ zeit: '19:34' })` auf der Terrasse, `__welt.sprich('hotels-harms')` ab 17:25 Uhr.

## Fehlt

- Fenster der Innenräume zeigen weiter kein Wetter; nur vor dem Hafenhotel (Terrasse, Straße, Hafenwasser) fällt es.
- Die Kontorhäuser am Nordufer sind nur für die Show gemalt: Von Suite und Terrasse sieht man sie ab der Dämmerung, tagsüber steht dort die gemalte Karte.
- Anziehsachen aus dem Schrank haben keine eigenen Bilder, sie nutzen die Formen Hemd, Kappe, Schuhe.
- Frühstück gibt es nur über den Etagenservice; die drei Frühstückscafés gehören der Küche.
- Am Handy ist nichts gemessen, nur in Firefox bei 412 × 780.
