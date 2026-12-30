# Paket shops: Läden, Fotodruck, Andenken

Vier Läden aus Detailbuch E, 9 bis 20 Uhr, je acht bis neun Waren, zwei Leute dahinter. Alles auf den Eigentümerzettel (`docs/park/kueche.md`), je Stück, nicht je Kopf.

| Datei | Inhalt |
|---|---|
| `js/park/shops/laeden.js` | Mechanikerladen, Schiffskammer, Tempelwächter, Arktisstation: Waren, Personal, Beratung nach Wetter und Kleidung |
| `js/park/shops/bote.js` | Bote Lasse: Sperriges geht immer in die Suite, der Rest auf Wunsch (an der Kasse fragen) ins Hotel oder in Schließfach 528 am Ausgang, eine Stunde später da |
| `js/park/shops/suite.js` | Suite 528: sechs Plätze für Andenken, vier Fotorahmen in der Diele |
| `js/park/shops/foto.js` | neun Fotostände |
| `js/park/shops/stand.js` | Spielstand `s.pakete.shops`, `cleanShops` |
| `js/park/shops/index.js` | Karten im Plan, Grabungskiste, Regal vor dem Geheimgang, Postkarten, Mechanikerhose |
| `js/park/bild/shops.js` | Riemen, Räder, Globus, Steuerrad, Polarlichtfotos, Fotoschirme, Hingestelltes, das neue Foto groß |

## Was die Sachen tun

- **Tragen** (an der Figur zu sehen): `schick` Weste, Kapitänsmütze (Tempelsaal) · `warm` Parka, Troyer, Elchpulli, Fellmütze, Stiefel (Eisbar, draußen Laune) · `regenfest` Ölzeug, Parka (Regen macht nicht nass) · `dienst` Mechanikerhose (einmal am Tag hält euch ein Gast für Personal) · dazu `vintage`, `maritim`, `abenteuer`, `peinlich`, `licht` für andere Pakete.
- **Hinstellen**: Dampfmaschine (anheizen, dampft eine halbe Stunde), Dreimaster, Buddelschiff, Laterne, Mumie Herbert (Augen leuchten nachts), Schneekugel, Polarlichtfoto (leuchtet), Eisbär Bodo. Jedes einmal am Tag benutzbar; morgens hebt die Einrichtung die Laune. Jeder Warentext nennt den Platz (Suite 528). Aus der Tasche benutzt: In der Suite steht es sofort, unterwegs sagt es, wo es hingehört.
- **Benutzen**: Taschenuhr (Zeit bis Parkschluss), Fernrohr (kürzeste Schlangen aus dem Kern `gaeste`), Kompass, Zahnrad, Kakaobecher, Handwärmer, zehn Postkarten (Antwort am nächsten Tag).
- **Karten**: Blaupause, Seekarte, Papyrus, Expeditionskarte. Jede ist eine Ebene im Plan. Ein Kreuz ist eine Tür im Freien, ein Kreuz im Kästchen liegt in den Servicegängen (Maschinenkammer, Kanalgrotte) oder in einem Haus (Grabkammer in der Pyramide, Eishöhle in der Polarlichterhalle). Zehn Kreuze, zehn Unterkünfte; Notausgänge und Reserveräume fehlen mit Absicht (`KREUZE` in `index.js`).
- **Grabungskiste** im Tempelwächter: mit Grabungsset dreimal am Tag, sechs Funde (Sammlung `shops-funde`).

## Fotodruck

Neun Stände, je einer am Ausgang: Sturz der Maschine, Volldampf, Rache der Inka, Familienachterbahn (auf dem Ausstieg), Wildwasserbahn (druckt auch die Grabkammern), Flug über die Arktis, Legende des Nordlichts, Durch das Eis, Schmugglergrotte.
Das Bild gehört dem Paket `bahnen` (`bildVon`, `maleFoto` in `js/park/bahnen/foto.js`); der Schirm zeigt es, wenn es von heute ist, dazwischen andere Wagen mit gezeichneten Gästen. Verkauft wird Papier: `s.pakete.shops.fotos` und `wand` sind Abzüge `{ b, bild }`.
Der Pappwagen (`bild.pappe`) hat dieselbe Form und die Kulisse `art/park/shops/foto-<bahn>.png`. Gesammelt werden Fahrten nur im Mitfahr-Pass.

## Fehlt

- Der Rechenkern `betrieb` kennt für die vier Läden keine Artikel: Waren gehen dort nie aus. Bekommt er welche, gehört die Artikelkennung an den Posten und `shops` in die Regel `engpaesse` (`js/park/kueche/bau.js`), die bisher nur `kueche` prüft.
- Fotostände gibt es nur, wo die Karten einen haben, dazu an der Familienachterbahn. Dschungel-Schweber, Rafting, Leuchtturm und Hafenrundfahrt haben keinen Platz dafür.
