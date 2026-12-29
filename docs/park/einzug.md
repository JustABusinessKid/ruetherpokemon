# Paket einzug: Auftakt, erste Stunde, Finale

Einziges Paket mit `anreise`. Beginnt am 1.2. um 10 Uhr in der Flughafen-Lounge und führt in zwölf Schritten bis zur ersten Entscheidung; am 28.2. kommt die alte Direktion zurück.
Die Schritte 3 bis 6 spielen in der Lounge, ihre Gespräche liegen im Paket `lounge` (`docs/park/lounge.md`).

## Was da ist

| Funktion | Datei |
|---|---|
| Der rote Faden: 8 Schritte Ankunft, 4 Schritte erste Stunde, Finale. Knopf „Weiter: …“ oben im Bild, Fußspuren, Eintrag unter „Heute“, Auftritte der Figuren, Nachholen nach Mitternacht oder Neuladen | `js/park/einzug/schritt.js`, `index.js` |
| Los in Ramonas Packung, Ziehung mit Gitti Glück, Übergabe am Stahltor (Eberhard von Rost, Frau Kessel, Herr Kolben), Absage der Wartung, Festakt am Kesselplatz mit Kapelle, Personal und ganzer Familie, Taufe | `auftakt.js` |
| Die Familie: Drei gehen in der Gruppe, die anderen stehen bei jedem Schritt an ihrem Platz (Lounge, Tor, Festakt, Suite, Leitstand, alle vier Bahnen, Büro, Finale), Winterkleidung, eigene Sätze | `familie.js` |
| Suite (Rosi Polster, wer bekommt das große Bett), Leitstand (Casual oder Simulation), Parkleiter-Mappe, erste Fahrt mit der Fahrtleitung der gebuchten Welt, Büro (Gerlinde Ordner, Eintritt: gleich, plus 70 Prozent, 20 Prozent weniger) | `stunde.js` |
| 28.2.: Bilanz aus der Leitung (vor dem 28. gerechneten Tag über die abgeschlossenen Tage, dieselbe Regel), vier Wertungen mit eigenen Sätzen, ab dem 26.2. über Mappe oder Leitstand früher zu bestellen, Schlüssel hin und zurück, zweiter Bund, Feuerwerk | `finale.js` |
| Bild am Tor: zwei Torflügel, zu bis zum Hebel, dann schwenken sie auf; Schild alt und neu, Wechsel an Ketten mit zwei Monteuren, sieben drehende Zahnräder mit Dampf, Bühne mit Tuch, Feuerwerk mit Abendlicht; die Kamera schaut hin | `tor.js` |
| Bilder | `art/park/einzug/einzug.py` malt alle PNG beider Pakete |

Ein Stand, der schon im Park war, bevor es diesen Auftakt gab, bekommt ihn beim nächsten Betreten nach (`nachholen` in `auftakt.js`). Vor dem Hebel kommt niemand durch das Stahltor (`pflege` in `schritt.js`).

Überspringen geht an vier Stellen („Ankunft überspringen“) und legt alles in die Tasche, was der Weg bringt. Der Rundgang der ersten Stunde endet auch über die Mappe („Rundgang beenden“).

## Kennungen, auf die andere sich verlassen dürfen

- `eigentuemer-umbenannt` (Merker) setzt der Festakt. Ab da heißt der Park überall „Rütherland“: Ortsschild, Plan und Wegweiser über `WELT.heisst` (`js/park/index.js`), `ORTE.park.name` und `weltWort('ort')` über `taufe` in `schritt.js`, auch beim Laden.
- `ankunft-schritt` 1 bis 8, danach weg. `einzug-schritt` 1 bis 4, danach weg; `einmal['einzug-fertig']`: die erste Stunde ist vorbei. `einzug-finale`: die Übergabe läuft; `einmal['einzug-finale-fertig']`: vorbei.
- Ereignisse der Auftritte: `SZENEN` in `schritt.js`, dazu `einzug-mit-<person>` (`hildegard`, `christian`, `micha`, `viktor`, `ramona`, `moshe`). Solange `einzug-mit-<person>` läuft, steht diese Person in der Szene von `einzug`: Wer dieselbe Person im Park zeigt, nimmt sie so lange weg (`{ nicht: { ereignis: 'einzug-mit-<person>' } }`).
- `sim-modus` (`casual`, `simulation`): umschalten an den Punkten `einzug-pult-suite`, `einzug-pult-buero` und in der Mappe (`einzug-mappe`).
- `einzug-wartung` (`nachts`, `gestrichen`), `einzug-bett`, `einzug-preis`, `einzug-zweitschluessel`: Antworten des Spielers, für Sätze anderer Pakete.

## Was es liest

- `simwelt.js`: `park(k).lies('leitung')`, `befehl('leitung', preis | plus70 | listenpreis)`, `offen`, `schlange`, `stoerfaelle`, `parkuhr`. Ohne Simulation läuft jeder Schritt mit festen Sätzen.
- Paket `bahnen`: Gibt es die Aktivität `<bahn>-fahrt`, ist die erste Fahrt die echte (dazu `<bahn>-anstehen`), und nach dem Aussteigen führt die Fahrtleitung weiter. Fehlt sie, erzählt die Fahrtleitung die Fahrt.
  Bahnen: `bahnen-mlc`, `bahnen-rafting`, `bahnen-familie`, `bahnen-flug`.
- Paket `lounge`: Gespräche der Schritte 3 bis 6, `lounge-erste-welt`, `lounge-koffer`.

## Messwerte

- `test/park/einzug-*.test.mjs`: 32 Tests, darunter der ganze Weg nur über den Knopf, ein alter Stand, jede erste Bahn mit und ohne Simulation und bei stehender Bahn, alle vier Wertungen, die Bilanz zu drei Tageszeiten, die Familie in allen 15 Szenen.
- Firefox, 412 × 780, echtes Tippen: vom Los bis zur ersten Entscheidung in 171 Sekunden, mit Neuladen mitten im Check-in. Weltzeit 10:01 bis 12:31 Uhr. Längste Fußwege: zur Suite 43, zur Turbinenhalle 47 Sekunden.
- Bildrate am Tor 17 ms im Median (ruhig wie beim Feuerwerk), 95 Prozent unter 20 ms, beim Feuerwerk unter 28 ms.

## Annahmen

`docs/park/ANNAHMEN.md`, E1 bis E8 und E13 bis E16.

## Fehlt

- Zu sehen ist die erste Fahrt erst mit dem Paket `bahnen`; ohne es bleibt sie ein Gespräch mit Ton, Wackeln und Spritzwasser.
- Nach dem 28.2. ist der Park zu (`js/jahr/park.js`). Wer weder ab dem 26.2. bestellt noch am 28.2. hereinschaut, sieht das Finale nicht.
- Am Handy hat es noch niemand gespielt.
