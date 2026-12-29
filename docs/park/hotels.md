# Paket hotels: Hotels und versteckte Unterkünfte

Stand 29.12.2026, Branch `pk-x-hotels`. Hafenhotel und Polarforschungsstation sind bewohnt, Zimmer 528 ist das Zuhause der Familie, elf versteckte Betten sind elf Nächte.
Rechenkern: `js/park/sim/leitung/` (`docs/park/sim-leitung.md`), gelesen über `js/park/simwelt.js`.

## Was da ist

| Datei (`js/park/hotels/`) | Inhalt |
|---|---|
| `verstecke.js` | Datentafel der elf Unterkünfte: Wäschesack, Tür (Bedingung und Handgriffe), Abend, Aufwachzeit, drei Nächte, Morgen, Zustand am Tag danach. Neue Texte und Zeiten nur hier |
| `naechte.js` | Ablauf der elf Nächte: Schlüsselbrett, Säcke, `offenFuer(k, id)`, Bett, Morgen, Sammlungen `hotels-naechte` und `hotels-morgen`, Schlüsselbund |
| `leute.js` | Personal beider Häuser, 31 Gäste mit eigenem Zimmer und Tageslauf, Belegung der 229 Zimmer, Klopfen, Kissen |
| `bar.js` | Hotelbar, drei Séparées auf Einladung, Sperrstunde (22:45 Gong, 23:00 Barkeeper), Nachtportier |
| `suite.js` | Bett mit drei Weckzeiten, Schrank, Minibar, Klingel, Sofa zur Abendshow, Klavier, Türschild, Swantje um elf |
| `polar.js` | Funkgerät, Logbuch, Sternführung, Klang der Lüftung, Gang zur Halle ab 23 Uhr |
| `bild.js` | drei Bildschichten: Bewegung und Nacht in den Unterkünften, Wetter und Abendshow am Hafenhotel, Wäschesäcke. `showBei(min)` = Uhr der Abendshow |
| `gemein.js` | eigener Stand `P(k)`, Zimmerrechnung (`schreibAn(was, euro)`, `rechnung`, `bezahle`), Schlaf (`bucht`, `ausgeschlafen`) |

## Worauf sich andere verlassen dürfen

- Zähler `hotels-suite`, `hotels-spaet` (nach elf heimgekommen), `hotels-abendshow`, `hotels-geweckt`, `hotels-klavier`, `hotels-harms`, `hotels-brandt`, `hotels-adebar`; Sammlung `hotels-naechte` mit den Einträgen `hotels-n-<unterkunft>` (Kennungen aus `verstecke.js`), `hotels-morgen` mit `hotels-m-<unterkunft>`.
- Zustände: `hotels-direktion` (Direktorenjacke an) und die elf Morgen, etwa `hotels-fruehwach`, `hotels-klar`, `hotels-durchgefroren`.
- Dinge: `hotels-jacke` (Merkmal `hotels-amtlich`), `hotels-muetze`, `hotels-parka`, `hotels-schirm`, `hotels-pfeife`, `hotels-schluesselbund`.
- Ansehen: Kreis `hotel`. Figuren mit Merkmal `hotels-janosch`, `hotels-nachtportier`, `hotels-gast`.
- Karten `hotels-bar`, `hotels-minibar`, `hotels-etage` schreiben auf die Zimmerrechnung, sie buchen nie ab.

## Was dieses Paket liest

`leitung.hotels` (Zahl der belegten Zimmer), `stoerfaelle(k)` (Satz an der Rezeption). Fehlt die Simulation, gilt „gut gebucht“ (rund 80 Prozent), alles andere läuft gleich.
Kein anderes Paket wird gebraucht. Die Regel an `park-polarhalle` gilt nur, wenn man aus der Station kommt; andere Eingänge der Halle gehören anderen.

## Ergänzungen am Rahmen (Commit f9acee54)

`orte[…].frei: true` macht einen Bereich einer Innenkarte zu freiem Himmel: `draussen`, Tageslicht und Nässe gelten dort, `c.freie` nennt Bildschichten die Rechtecke (`js/ibiza/kern.js`, `welt.js`, `licht.js`). Treppen hinunter
heißen in den Obergeschossen „Treppe“ (`js/park/index.js`). Test: `test/park/hotels-rahmen.test.mjs`.

## Testwerte

`node --test test/park/hotels-*.test.mjs`: 33 Prüfungen. Von Hand: `__welt.versetze({ karte: 'park', at: [262.5, 124] })` (Wäschesack am Wasserfall), `__welt.stelle({ zeit: '19:34' })` auf der Terrasse, `__welt.sprich('hotels-harms')` ab 17:25 Uhr.

## Fehlt

- Fenster der Innenräume zeigen weiter kein Wetter; nur vor dem Hafenhotel (Terrasse, Straße, Hafenwasser) fällt es.
- Abendshow in der Suite und auf der Terrasse ist Wasser und Licht; Kapitän Sturmwind selbst ist von hier nicht zu sehen.
- Anziehsachen aus dem Schrank haben keine eigenen Bilder, sie nutzen die Formen Hemd, Kappe, Schuhe.
- Frühstück gibt es nur über den Etagenservice; die drei Frühstückscafés gehören der Küche.
- Am Handy ist nichts gemessen, nur in Firefox bei 412 × 780.
