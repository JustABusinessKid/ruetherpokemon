# Paket `ausflug`: hin, zurück und was dazwischen schiefgeht

Bus, Boot und Taxi zwischen dem Hotel und Ibiza-Stadt. Jede Fahrt ist ein Gespräch (Fahrer oder Kapitän, eine kleine Szene unterwegs, im Bus manchmal der
Kontrolleur) und kostet Urlaubszeit und Sats. Wer beim Einsteigen im gesteuerten Trupp steht, fährt mit; die anderen bleiben im Hotel.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/ausflug/plan.js` | Fahrpläne, Preise, Ausfälle (Flut, Regen), Tageskarte, Taxipreis, Stand und `clean` |
| `js/ibiza/ausflug/fahrten.js` | Einsteigen (`einsteigen`), Szenen unterwegs je Verkehrsmittel und Rüther, Kontrolleur, Ankunft (`ankunft`), Fahrer, Kapitän, Taxi |
| `js/ibiza/ausflug/stadt.js` | die sechs Halte (Punkte), Schlangen und Fahrgäste, Dinge, Sammlung, letzter Bus, Nachtbus, durchgemacht, Polizei, „Man hört“, Rezeption |
| `js/ibiza/ausflug/daheim.js` | wer im Hotel bleibt: Quelle des Trupps „fort“, was jeder so lange treibt, Rückkehr |
| `art/ibiza-welt/ausflug/bilder.py` | acht Bilder (Bus, Haltestelle, Boot, Taxi, Fahrschein, Tageskarte, Faltplan, Busfahrer) |
| `test/ibiza-welt/ausflug-fahrt.test.mjs`, `ausflug-hilfe.mjs`, `ausflug-stub.test.mjs` | zehn Tests durch die Laufzeit, der letzte spielt den ganzen Weg |
| `test/ibiza-welt/ausflug-abnahme.test.mjs` | Abnahme auf dem zusammengeführten Stand: Ausstieg an der Haltestelle, der Morgen danach, Halte und Schlange auf der fertigen Stadtkarte |
| `css/ibiza/ausflug.css` | leer (keine eigene Oberfläche); `index.html` bindet sie nicht ein |

## Ablauf

| | Bus | Boot | Taxi |
|---|---|---|---|
| Hotel | `kreisel` (Platz `halt`), Punkt `ausflug-halt` | `wassersport` (Platz `verkauf`), `ausflug-boot` | `vorfahrt-palace` (Platz `parkplatz`), `ausflug-taxi` |
| Stadt | `stadt.bushalt`, `ausflug-s-halt` | `stadt.anleger`, `ausflug-s-boot` | `stadt.taxistand`, `ausflug-s-taxi` |
| hin | alle 30 Minuten 08:30 bis 23:30 | stündlich 10:00 bis 19:00 | jederzeit |
| zurück | alle 30 Minuten 06:10 bis 00:10, Nachtbus 02:30 | stündlich 10:30 bis 19:30 | jederzeit |
| Fahrzeit | 25 Minuten (Nachtbus 40) | 35 Minuten | 12 Minuten |
| Preis (für alle, die mitfahren) | Fahrschein 120, beim Fahrer 150, Tageskarte 300, Nachtbus 200 | 450 | 900, von 00:00 bis 06:00 doppelt, nach Trinkgeld 150 weniger |
| fällt aus | bei Flut im Hotel | bei Regen und Flut | nie |

- **Bus.** Fahrplan und Automat am Halt, dann Anstellen (Aktivität `ausflug-anstehen` bzw. `ausflug-anstehen-stadt`, Schlangen `ausflug-bus` und `ausflug-bus-stadt`). Der Bus steht acht
  Minuten vor der Abfahrt da, erst dann rückt die Schlange. Vorn fragt der Fahrer nach dem Fahrschein: abgeben, Tageskarte zeigen, bei ihm lösen, hinten einsteigen
  (Tat „Schwarzgefahren“, Schwere 5, ohne Zeugen) oder Hildegard reden lassen. Etwa jede dritte Fahrt steigt der Kontrolleur zu: mit Fahrschein ein Loch, ohne zahlen (600 Sats),
  Ausrede, Viktors Rechtslage, Hildegards Keks; geht es schief, Tat „Beim Schwarzfahren erwischt“ (Schwere 6, mit Zeuge, also Fahndung).
- **Boot.** Warten, bis es anlegt, dann an Bord. Viktor meidet Wasser: Er muss überredet werden (Würfel, das Geld ist auch bei Nein weg) oder bleibt am Strand zurück und damit
  im Hotel. Unterwegs die Hafeneinfahrt (Eintrag `ausflug-s-einfahrt`).
- **Taxi.** Der Fahrer redet und nennt dabei einen Ort der Stadt (`kennt`). Trinkgeld setzt den Merker `ausflug-taxi-stamm`.
- **Ankommen.** `versetze` an den Treffpunkt des Ankunftsorts. Beim ersten Betreten der Stadt (egal wie): ein Satz, das Ding `ausflug-faltplan`, Spur zum Obelisken (`ziel-ort`).
  Zustand `ausflug-unterwegs` sagt die Regel: Bändchen gilt nicht, alles kostet Sats, Tasche, Kleidung und Zustände kommen mit.
- **Faltplan.** Benutzen (nur in der Stadt) nennt neun Orte, setzt die Spur, macht sie auf dem Plan bekannt.
- **Letzter Bus.** Ereignis `ausflug-letzter-bus` (23:40 bis 00:10, Ort `stadt.bushalt`, ohne Durchsage im Hotel); in der Stadt hupt es mit Ansage. Danach am Halt: auf den Nachtbus warten,
  Taxistand, durchmachen.
- **Um 05:00 noch in der Stadt.** Die Nacht rechnet `zimmer` („durchgemacht“). `on.tag` setzt dazu den Zustand `ausflug-gestrandet` (vier Stunden), Tagebuch und Eintrag, aber nur, wenn die Gruppe den Tageswechsel wach erlebt hat (nicht nach einer Nacht im Fischerboot, nicht wenn die Seite zu war). Der Satz
  mit dem ersten Bus kommt eine Minute später (`on.minute`, Merker `ausflug-morgen`): Zum Tageswechsel melden sich alle Pakete im selben Takt, der Rahmen zeigt davon nur drei.
- **Wer im Hotel bleibt.** Stand `pakete.ausflug.daheim = { wer, ort: 'lobby-palace', tag, min, da }`. Auf den Karten der Stadt sind sie der Trupp „fort“: nicht zu sehen, nicht
  in `k.team`, ihr Gesicht rechts sagt, was sie treiben (anrufen geht einmal am Tag). Zurück am Hotel stehen sie wieder da, einer sagt, was er gemacht hat, und jeder hat es gemacht
  (Wirkung nur für ihn, wenn die anderen länger als 90 Minuten fort waren). Über Nacht fortgeblieben: Ruf in der Familie −2.
- **Polizei.** `on.gefasst` auf einer Karte der Stadt: Satz, 15 Minuten Streifenwagen, Eintrag. Das Versetzen ins Vernehmungszimmer und alles Weitere macht `fahndung`. Die
  Daheimgebliebenen kommen erst dazu, wenn der Merker `fahndung-haft` weg ist.
- **Im Hotel sichtbar.** Drei Punkte mit dem Zeichen „Fahren“, dazu um 09:00 und 17:05 der Shuttle des Pakets `weltlauf` am Kreisel (seine Tür trägt `fahrer('hin')`, also dieselbe Fahrt); „Man hört“ nennt den Bus (bei Flut oder nachts das Taxi), bis man einmal drüben war; die Rezeption (Merkmal
  `rezeption`) hat die Frage „Kommt man von hier in die Stadt?“. In der Stadt stehen die drei Rückwege mit nächster und letzter Abfahrt unter „Heute“.

## Kennungen für andere

- Bedingung „in der Stadt“: `IN_STADT` aus `plan.js` (`raum:` die Stadt und ihre sechs Räume). Kommt ein Raum dazu, muss er in `STADT` stehen.
- Ereignis `ausflug-letzter-bus`. Zähler `ausflug-hin`, `ausflug-zurueck`, `ausflug-bus`, `ausflug-boot`, `ausflug-taxi`, `ausflug-nachtbus`, `ausflug-streife`. Einmal: `ausflug-war-da` (je
  mit dem Ausflug angekommen), `ausflug-orientiert` (je in der Stadt gewesen).
- Dinge `ausflug-fahrschein`, `ausflug-tageskarte` (gilt am Tag im Merker `ausflug-karte-tag`), `ausflug-faltplan`. Sammlung `ausflug-album` mit Einträgen `ausflug-s-…` (Wege, Pannen,
  sieben Viertel über das Merkmal `viertel-<name>` der Orte).
- Wer selbst hinbringen will: `einsteigen(k, 'bus' | 'boot' | 'taxi' | 'nachtbus', 'hin' | 'zurueck', { schwarz, ohne: [Rüther] })` aus `fahrten.js`.
- **Notausgang (für alle benutzbar): `paket.fort`** in `js/ibiza/welt.js`, zwei Blöcke `ibiza:ausflug`. Ein Paket mit
  `fort: { an(s), wer(s, l) → [Rüther], entlasse(s), ort(s), zurueck(s), satz(wer, s), anruf(k, wer, name, hin), abholung(wer, name, frei, s) }` speist den Trupp „fort“, solange `an(s)`
  gilt; sonst bleibt es bei der Rezeption (`entdecken`) und der Bank (`fahndung`). Eingetragen in `rahmen.test.mjs`.
- `js/ibiza/index.js`: eine Importzeile und `installiere(ausflug)` nach der Schleife (die Paketliste der ersten Runde und ihr Test bleiben).

## Ausprobieren in der Konsole

```js
__welt.stelle({ zeit: '10:52' }); __welt.versetze({ ort: 'kreisel', platz: 'halt' }); __welt.punkt('ausflug-halt')     // Fahrplan, Automat, Anstellen
__welt.versetze({ ort: 'wassersport', platz: 'verkauf' }); __welt.punkt('ausflug-boot'); __welt.punkt('ausflug-taxi')
__welt.versetze({ ort: 'stadt.bushalt' }); __welt.stelle({ zeit: '00:20' }); __welt.punkt('ausflug-s-halt')              // letzter Bus weg
__welt.benutze('ausflug-faltplan'); __welt.heute(); __welt.stand.pakete.ausflug
__welt.tun({ wirkung: { festnahme: 'Test' } })                                                                           // in der Stadt: Streifenwagen
```

## Erfunden

Alle Zeiten außer den Vorgaben des Auftrags (Rückfahrten ab 06:10, Boot zurück zur halben Stunde, Nachtbus 40 Minuten), alle Preise, die acht Minuten Einstieg, die Quote des
Kontrolleurs, die Strafe von 600 Sats, alle Texte und Szenen (Huhn im Bus, Strohhüte, der Schwager mit dem Boot), die Fahrgäste, der Automat an der Haltestelle, die Bilder.
Dass die Daheimgebliebenen „in der Lobby“ gelten (drinnen, damit sie weder Sonne noch Regen abbekommen), und was jeder dort treibt.

## Offen und ungeprüft

- **Abnahme 26.12.2026** (zusammengeführter Stand, fertige Stadtkarte, Firefox 412 × 780, keine Fehler in der Seite): Bus hin und zurück mit Schlange, Fahrer und Kontrolleur, Boot hin,
  Taxi hin, die drei Halte der Stadt bei Tag, Nacht, Regen und Flut, Ansage zum letzten Bus, verpasst, Nachtbus, durchgemacht, Streifenwagen bis ins Vernehmungszimmer. Halte,
  Treffpunkte und alle acht Plätze der Schlange liegen auf begehbaren Feldern neben Bus und Taxis. Behoben: Der Bus zurück setzte die Gruppe auf die Insel mitten im Kreisel
  (`treff`), jetzt an die Haltestelle (`halt`); der Satz zum Morgen danach ging hinter den Meldungen anderer Pakete verloren.
- Behoben (26.12.2026): Wer in der Stadt schläft (Fischerboot, Paket `hafen`) oder die Seite über den Tageswechsel zu hat, bekam „Durchgemacht“ und „Gestrandet“. `on.tag` verlangt jetzt, dass der Tageswechsel wach erlebt wurde (`k.l.ms - k.s.t < 5 * MIN_MS`: kein Sprung der Uhr, dieselbe Grenze wie `werteNacht` in `zimmer/schlaf.js`). Die Regel „zwei Stunden am Stück wach“ von `zimmer` gilt hier nicht: Wer um drei in die Stadt kommt und bleibt, ist um fünf gestrandet. Test: `hafen-fischer.test.mjs` (Nacht im Boot, Sprung über den Tag).
- Im Firefox nicht gespielt: Boot zurück und Taxi zurück bis zur Ankunft, Daheimgebliebene (Gesicht rechts, Anruf, Rückkehr), Kontrolleur ohne Fahrschein. Alle im Test.

- Im Firefox (Handybreite, Rohkarte der Stadt, lokal gebacken) angesehen, ohne Fehler in der Seite: Halt am Kreisel mit Schild, Fahrplan, Fahrer, Szene im Bus, Ankunft am Hafen mit
  Spur und Zustand „In der Stadt“, Faltplan, „Heute“ mit den drei Rückwegen, die drei Halte der Stadt, Taxi zurück an die Vorfahrt, Anleger am Strand. Nicht im Firefox: Schlange mit
  Wartezeit, Kontrolleur, Nachtbus, durchgemacht, Streifenwagen, Daheimgebliebene (alle nur im Test). Nicht am Handy. Die fertige Karte der Stadt gab es beim Bauen noch nicht: Bus, Boot und Taxi sind in der Stadt nur Punkte
  mit Bild, kein gezeichnetes Fahrzeug am Kai.
- Der Bus selbst ist nicht zu sehen (kein Fahrzeug, das vorfährt); die Haltestelle trägt das Schild, die Fahrt ist ein Gespräch.
- Durchsagen und Tagesprogramm des Hotels laufen in der Stadt weiter (Rahmen). Das gehört abgestellt, aber nicht über dieses Paket.
- Trupp „fort“: Solange jemand daheim ist, gehen die Rezeption (`entdecken`) und die Bank (`fahndung`) für einzeln Erwischte nicht (ein Trupp „fort“, eine Quelle). In der Stadt
  kommt das nur vor, wenn dort einer allein gefasst wird, während man einen anderen steuert.
- Zu zweit fahren, während der Dritte bleibt, geht mit der Bedienung des Rahmens nur über Umwege (ein Tipp auf ein Gesicht trennt genau einen ab); allein fahren und „ohne Viktor
  aufs Boot“ gehen direkt.
- Bricht man das Gespräch während der Fahrt ab, kommt die Gruppe nach drei Urlaubsminuten trotzdem an, ohne Szene (`on.minute`, im Test).
- Eine Mission, die in der Stadt startet, holt die Daheimgebliebenen dazu (`entlasse`). Nicht getestet.
- Die Belohnung „alles gesehen“ verlangt den Streifenwagen; wer brav bleibt, bekommt sie nie.
