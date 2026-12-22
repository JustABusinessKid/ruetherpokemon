# Ibiza-Welt, Paket „zimmer“: Übergabe

Punkte 9 (Zentropia, Fitnessraum), 10 (Shops, Kleidung), 11 (eigenes Zimmer, Flure), 12 (Rezeption), 24 (Handtuch-Tiere). Rahmen und
Datenformen: `docs/ibiza-welt.md`.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/zimmer/index.js` | setzt die Teile zusammen, Sprüche der eigenen Rüther, `on` |
| `gemein.js` | eigener Teil im Spielstand (`clean`, `P`), Merker (`m`, `zahl`, `setze`), Zeitstempel (`stempel`, `seit`), Garnitur anziehen, Fächer, Verschenken |
| `shops.js` | alle Dinge (25 Kleidungsstücke, 17 Sachen), 14 Karten, Verkäufer, Feilschen, Umtausch, Auslage des Tages, Garderobe |
| `spa.js` | Duschen mit Viktor, Sauna-Reihenfolge, Anwendungen mit Termin, Saunameister (Wache), Fitnessraum, Aufguss und Spinning-Kurs |
| `zuhause.js` | Putzkolonne, Schlafen und Morgen danach, Bett, Schrank, Minibar, Safe, Balkon, Bad, TV, Telefon, Flure, Aufzüge, Karte verlieren |
| `rezeption.js` | Tresen-Gespräch (`SCHALTER`), Beschwerden, Bändchen, Ersatzkarte, Schlange, An- und Abreisende, Page, Gepäckwagen |
| `tiere.js` | 20 Handtuch-Tiere, Auswahlregel `tierFuer`, Sammlung |
| `auskunft.js` | Tagesprogramm, Wetterbericht, Kurs (Rezeption, Telefon, Fernseher) |
| `art/ibiza-welt/zimmer/zimmer.py` | erzeugt alle 81 Bilder; `--blatt datei.png` schreibt einen Kontaktbogen |
| `test/ibiza-welt/zimmer-durchlauf.test.mjs` | jede Option, jeder Posten, jedes Ding, jede Aktivität, beide Würfelseiten |
| `test/ibiza-welt/zimmer-welt.test.mjs` | Pflichten und Folgen durch die Laufzeit |

## Was andere Pakete benutzen können

- **Kleidungs-Tags:** `lange-hose` (`zimmer-hose`, `zimmer-weissehose`), `schick`, `sonnenschutz`, `sonnenbrille`, `badesachen`, `weiss`, `kittel`
  (`zimmer-kittel`, `zimmer-polo`), dazu eigen: `peinlich`.
- **Zustände:** `zimmer-geduscht` (180 Minuten; verfällt, wenn Viktor erst danach ins Team kommt), `zimmer-schick` (schickes Teil und lange Hose, nicht
  nass), `zimmer-aufgeheizt`, `zimmer-abgekuehlt`, `zimmer-tiefenentspannt`, `zimmer-kreislauf`, `zimmer-verschwitzt`, `zimmer-querulant`, `zimmer-tourist`.
- **Merker:** `zimmer-safe` (Sats im Safe), `zimmer-karte-weg` (Karte verloren, Zeitstempel), `zimmer-ordnung` (1 bis 100), `zimmer-dnd`, `zimmer-rechnung`,
  `zimmer-tier` (Tier von heute), `zimmer-drin` (die Gruppe ist im Zimmer; ohne Karte darf sie sich drin bewegen).
- **Zähler:** `zimmer-viktor-dusche`, `zimmer-oeffentlich`, `zimmer-training`, `zimmer-klage`, `zimmer-karte-weg`. **Ereignisse:** `zimmer-aufguss`, `zimmer-spinning`.
- **Fundbüro:** Die verlorene Karte liegt eine Stunde nach dem Verlust als Punkt `zimmer-p-fundkarte` in `personal.fundbuero` (Theke, Platz 3). Einen Eintrag
  in `entdecken-fund` kann dieses Paket nicht anlegen: `zimmer` wird vor `entdecken` eingehängt, die Sammlung gibt es dann noch nicht.

## Fremde Kennungen, die dieses Paket liest oder setzt

`familie-ramona` (Gespräch, `einkauf`), `familie-stefan` (Gespräch, `training`), `familie-moshe` (Gespräch, `verpetzt`), `gaeste-putzkolonne` (`trinkgeld`, `tier`, `kittel`),
`gastro-spiel`, `weltlauf-stromausfall`, `weltlauf-reisebus`, `entdecken-fund`; Tags `familie`, `kraemer`, `englaender`, `personal`; alle vier Ruf-Kreise; Zähler `erwischt`.

## Änderungen außerhalb der eigenen Dateien

- `js/quest/view.js` und `js/ibiza/welt.js`, je ein Block `ibiza:zimmer`: Die Ansicht legt die Gesichter der Gruppe noch einmal mit 45 Prozent über Kronen und
  Schirme. Damit lag das blanke Gesicht über Hut, Brille und Hemd, Kleidung war kaum zu sehen. Jetzt kommen Gesicht und Getragenes (`anFigur` der
  Weltebene) zusammen auf ein Bild und dann durchscheinend ins Spiel. Ohne Weltebene zeichnet die Ansicht wie vorher. Test am Ende von `zimmer-welt.test.mjs`.
- `test/ibiza-welt/rahmen.test.mjs`: beide Blöcke eingetragen, `js/ibiza` wird mit durchsucht.
- `test/ibiza-welt/probe.test.mjs`: Die Sammlungsliste prüft nur noch die Sammlungen der Probe (sonst scheitert sie an jedem Paket mit eigener Sammlung).

## Wissen für später

- `versetze` auf eine andere Karte braucht am Ziel 2 × 2 freie Felder (`outsideAt` in `js/app.js`). Im Zimmer gibt es die nur auf dem Balkon: `versetze: '@zimmer'`
  von einer anderen Karte landet auf dem Flur vor der Tür. `{ ort: '@zimmer', platz: 'balkon' }` landet im Zimmer.
- Die Minibar bucht auf die Zimmerrechnung; die Oberfläche zeigt bei Posten ohne Sofortpreis immer „inklusive“. Der Kartentext macht daraus die Pointe.

## Ungeprüft

- Nur per Test: Geräuschkulissen, Sturm auf dem Balkon, Filmriss, Beschwerden mit Folge, Late Checkout und Weckruf, Safe-Sperre, Reisebus-Schlange, Muskelkater.
- Zusammenspiel mit den echten Inhalten der anderen Pakete (hier waren sie Stubs): Dresscode-Tür mit einem Test-Restaurant geprüft.
