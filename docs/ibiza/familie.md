# Ibiza-Welt, Paket „familie“: Übergabe

Punkte 1, 4, 5: Rüthers mit eigenem Tag, Krämers im Urlaub, Stefan im Fitnessraum, Moshe in der Lobby.

## Was es gibt

| Datei | Inhalt |
|---|---|
| `js/ibiza/familie/ruethers.js` | Hildegard, Christian, Micha, Ramona, Viktor; dazu Michas zwölf WLAN-Messpunkte |
| `js/ibiza/familie/kraemers.js` | Maita, Jörg, die Statisten Jana und Finn; Terminkalender der Krämers, drei Treffen, Reiseapotheke |
| `js/ibiza/familie/stefan.js` | Stefan, Training, Butter, Ernährung |
| `js/ibiza/familie/moshe.js` | Moshe, Verkaufsgespräch, Rückgabe, das „Studio“ im Lager |
| `js/ibiza/familie/index.js` | Dinge, Alben, Zustände, Aufträge, Fundstellen, Sprüche der Reisegruppe, Folgen über Nacht |
| `js/ibiza/familie/hilfe.js` | Bauhilfen: `plan` (Zeilen je Zeit, Ereignisse davor, Flut vor Regen), `figur` (ein Spruch je Planeintrag), Gedächtnis mit Tagesbezug |
| `art/ibiza-welt/familie/zeichne.py` | zeichnet alle 29 PNGs neu |
| `test/ibiza-welt/familie-plan.test.mjs` | Orte, Sprüche, Reaktionen, jede Gesprächsoption, Bilder |
| `test/ibiza-welt/familie-geschichten.test.mjs` | die Folgen, durch die Laufzeit gespielt |

Umfang: 11 Figuren (9 mit Gespräch, 2 Statisten), 457 Planeinträge, 770 gesprochene Zeilen (Gespräch und Reaktionen), 145 Optionen (26 mit
Würfel), 103 nah-Reaktionen, 32 Plausche, 14 Aktivitäten, 12 Dinge, 6 Zustände, 15 Punkte, 1 Karte, 2 Alben (16 und 12 Einträge).

## Fäden, die über den Moment hinausgehen

- **Hildegard:** Platz in der Schlange halten (nächster Morgen: Stulle), Handtuch einstecken (sie fragt), Essen zu Christian (er tauscht
  es, sie fragt nach), Lesebrille, sonntags um 17:00 Familienrat (Ereignis `familie-familienrat`, zahlt nach Ruf).
- **Christian:** 500 Sats anlegen, höchstens drei Nächte; Dosenbier zum Tageskurs; Platz vor dem Bildschirm; der Bierdeckel gegen Moshe.
- **Micha:** jeden Tag hat eine andere der zwölf Stellen volle Balken (heiß und kalt); drei Nächte Netz machen die PS3 zur Wallet.
- **Ramona:** Tüten mit Frist (130 s), Kompliment mit Würfel, M&Ms von 2019.
- **Viktor:** drei Runden Streit übers Duschen; gewonnen merkt es Hildegard, verloren ist man „zerredet“.
- **Krämers:** eine Anfrage je Urlaubstag, dann Verschiebung oder Absage. Erst nach drei Absagen und Ruf 10 bleibt ein Termin stehen.
  Abendessen, Drink und Liege haben je eigene Ausreden, Hindernisse je Wochentag und Belohnung. Stand: `save.ibiza.pakete.familie.kr`.
- **Stefan:** höchstens drei Sätze am Tag, der dritte gibt am nächsten Morgen Muskelkater; drei Tage in Folge geben das Stirnband.
- **Moshe:** fünf Stufen (3.000, 1.800, 900 Sats). Wer kauft, zahlt jeden Morgen Nebenkosten. Auswege: Rückgabe (Rezeption oder das Studio
  im Lager), Verkauf an Jörg, Bierdeckel. Als Vermittler kann man Micha und Viktor schicken.

## Im Browser ansehen

Einrichtung wie in `docs/ibiza-welt.md` („Starten und Stellen“). Dann zum Beispiel:

```js
__welt.stelle({ zeit: '09:10', tag: 'di', wetter: 'schoen' }); __welt.versetze({ ort: 'lobby-palace.eingang' }); // danach:
__welt.sprich('familie-moshe');
__welt.stelle({ ereignis: 'familie-familienrat' }); __welt.versetze({ ort: 'lobby-palace.sitzgruppe' });
// Krämers sofort reif: der Termin von heute steht fest
__welt.stand.ruf.kraemer = 20; Object.assign(__welt.stand.pakete.familie.kr, { ab: 3, t: { art: 'drink', tag: __welt.lage.tag, st: 'fest', mv: 0 } });
__welt.stelle({ zeit: '21:45' }); __welt.versetze({ ort: 'lobby-palace.bar' });
```

## Änderungen außerhalb des Pakets (Notausgang, Blöcke `>>> ibiza:familie`)

- `js/ibiza/figuren.js` (`male`): `bilder: { sitzt, liegt, <name> }` an einer gezeichneten Figur, gewählt nach Haltung oder mit
  `als: { ansicht: '<name>' }`. Ohne das standen Figuren mit `bild` auf Stuhl und Liege aufrecht. Ohne `bilder` ändert sich nichts.
- `js/ibiza/welt.js` (`betritt`): lädt diese Bilder vorab.
- `test/ibiza-welt/figuren.test.mjs`, `test/ibiza-welt/probe.test.mjs`: Die Probe läuft ohne die Figuren der Pakete. Die Prüfungen dort
  zählen alle Handtücher und Sprechblasen der Welt; Maitas verlangte Handtücher um 06:40 widersprechen dem. Keine Prüfung ist geändert.
- `test/ibiza-welt/rahmen.test.mjs`: Liste der Blöcke ergänzt, sucht jetzt auch in `js/ibiza`.

`sw.js` ist nicht neu erzeugt (kommt beim Zusammenführen).

## Ungeprüft

- Das Zusammenspiel mit den anderen Paketen: Sie waren beim Bau Stubs. Reaktionen auf ihre Ereignisse, Dinge und Zustände sind nur mit
  Attrappen getestet, die Schlange `gastro-la-sal` fehlte (Hildegard steht so lange auf der Terrasse).
- Keine Geschichte ist von Hand am Stück gespielt; Preise, Chancen und Fristen sind gesetzt, nicht erprobt.
- Was im Browser zu sehen war und was nur Tests belegen, steht im Abschlussbericht des Pakets.
