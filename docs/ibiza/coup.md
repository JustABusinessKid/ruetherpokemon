# Paket „coup“: Der große Coup

Ein Einbruch über mehrere Urlaubstage in den Tresor der Direktion. Danach drei Tage Gerede, nach vier Tagen eine zweite, andere Beute, danach ein offener Tresor mit Pausenbrot.

## Dateien

| Datei | Inhalt |
|---|---|
| `js/ibiza/coup/hilfen.js` | Kennungen, eigener Spielstand (`clean`), wer ist wann wo (aus den Tagesplänen), Code, Anstoß |
| `js/ibiza/coup/plan.js` | vier Anstöße, der Bierdeckel (`PLANREDE`), Vorbereitung (`VORB`), „Man hört“ (`gehoert`) |
| `js/ibiza/coup/rollen.js` | fünf Rollen × sechs Leute (`ROLLEN`), Anwerben, Figuren auf Posten |
| `js/ibiza/coup/nacht.js` | Frist, Lärm, Alarm, Kamera, Tresor, Speiseaufzug, Zwischenfälle, Hinaus |
| `js/ibiza/coup/nachspiel.js` | Beute, Verdächtige, Verschenken und Verkaufen, zweite Beute |
| `test/ibiza-welt/coup-ablauf.test.mjs` | je Auftragspunkt die Folge, dazu der ganze Weg am Stück |

Kein eigenes CSS, keine Bilder.

## Ablauf

`coup-schritt` (Flag): 0 nichts · 1 Vorbereitung · 2 alles beisammen · 3 die Nacht läuft · 4 gelungen, das Haus redet · 5 zweite Beute · 6 auch die ist weg · 7 der Tresor steht offen.

1. **Anstoß:** Schichtwechsel an der Rezeption mithören (14:00 bis 23:30, einfach vorbeigehen) · Lieferschein in der Anlieferung · Maita oder Jörg nach ihrem Gold fragen · der Tresor selbst. Danach liegt `coup-plan` in der Tasche.
2. **Vorbereitung** (Reihenfolge egal, je ein Weg reicht):
   - Schichtplan: Ortega beim Feierabend (Dosenbier oder Mitleid), Iker (nach dem Spülen umsonst, sonst 300 Sats), Brett im Personalraum (abschreiben, Micha fotografiert). Er rechnet aus den Tagesplänen, wann der Personalbereich leer ist, und bringt 20 Minuten.
   - Schlüssel: Montse (nach dem Falten, mit Blumen oder als Ausrede), Rafa (Leiter, zwei Dosenbier, 900 Sats), Schlüsselbrett (im Kittel sicher, sonst Glück, einmal am Tag). Der Generalschlüssel zählt auch.
   - Kittel: Haken in der Wäscherei (Paket entdecken), Montse, Moshe (700 Sats).
   - Fluchtweg `coup-fluchtweg`: `hof` (Chema oder Keil), `waesche` (Montse oder Decke), `lobby` (Rezeption abends oder Kaugummi). Der letzte gilt.
3. **Rollen:** Ablenkung, Kamera, Speiseaufzug, Tresor, Flucht. Wer nicht in der Gruppe ist, wird am Ort gefragt und steht nachts als `coup-f-<person>` auf dem Posten. Unbesetzt macht man es selbst.
4. **Die Nacht:** zwischen 00:30 und 04:00 in Lobby oder Personalgang den Bierdeckel nehmen, „Es geht los“. Frist 45 Minuten, +20 Schichtplan, +10 oder +20 Ablenkung. Lärm ab 60 oder Frist um = Jagd. Drei Ziffern: Sport (Foto), Urlaub (Kalender), Ärger (Akte 3102). Wer die Direktion einmal regulär betreten hat, für den bleibt sie an dem Tag offen. Kamera an = gefilmt, die Tat hat dann einen Zeugen.
5. **Scheitern:** Kassette und Schlüssel (sonst der Fluchtweg) weg, alles andere und die gemerkten Ziffern bleiben, nächste Nacht neuer Versuch. Ein Versuch je Nacht. Frist draußen verstrichen = nichts verloren.
6. **Nachspiel:** `coup-spur` bestimmt den falschen Verdächtigen (`englaender`, `moshe`, `kraemer`, `tourist`, `haus`, `direktor`). Aushang in der Lobby mit Rollen, Kamera und Aufzug. Verdächtige lassen sich entlasten.
7. **Zweite Beute** (ab dem vierten Tag danach, 09:00 bis 18:00): Goldene Ananas. Auftrag (Rafa, Rezeption, Auftragsbuch), Kittel an, echte Ananas (Obstkiste, Carmen, Moshe), Goldpapier (Hildegard, Maita). Die Waage zeigt 1400 Gramm, die echte wiegt 1200.

**Speiseaufzug** Küche (22,16) ↔ Direktion (61,4), jederzeit: höchstens 90 Kilo. Zu schwer ist, wer mit Viktor fährt oder wer pappsatt ist: `coup-steckt` (höchstens 12 Minuten, vier Auswege), danach ist der Aufzug bis morgen außer Betrieb. Ohne Strom steht er.

## Kennungen für andere Pakete

- Flags: `coup-schritt`, `coup-tag` (Urlaubstag der Beute), `coup-spur`, `coup-film`, `coup-fluchtweg`, `coup-rolle-<rolle>`, `coup-dabei-<person>`, `coup-anlauf` (Zahl der gescheiterten Versuche)
- Zähler: `coup-gelungen` (1 oder 2), `coup-verschenkt`, `coup-umgebunden`, `coup-steckt`, `coup-dunkel`, `coup-alarm`, `coup-hinweis`, `coup-pausenbrot`
- Dinge: `coup-plan`, `coup-schichtplan`, `coup-schluessel`, `coup-kassette` (Hehler 9000), `coup-goldband` (900), `coup-ananas` (15000), `coup-auftrag`, `coup-ananas-echt`, `coup-goldpapier`. Beute trägt die Tags `diebesgut` und `markt-g-gold`.
- Zustand `coup-steckt`; Figuren-Tag `coup-bande`; Ereignisse `coup-<person>-<rolle>`; Merker `coup-gold` an verschenkten Figuren, `coup-entlastet` an Moshe
- Grund bei Jagd, Festnahme und Tat: `Der große Coup`, `Die Goldene Ananas`; weitere Taten: Dienstplan abgeschrieben, Schlüssel zur Direktion eingesteckt, Hoftür verkeilt, Kaugummi auf dem Türkontakt, Stromausfall ausgelöst, Fehlalarm ausgelöst, Wartungsauftrag gefälscht, Ananas geklaut
- Benutzt, wenn da: `fahndung` (`on.gefasst` bestimmt dann, wo man landet; sonst Rezeption), `markt` (Hehler). Ohne beide läuft alles.

## Ausprobieren (Konsole)

```js
__welt.stelle({ zeit: '14:40', neu: true })                          // Anstoß: in der Lobby an der Rezeption vorbeigehen
__welt.stelle({ flag: { 'coup-schritt': 1 }, gib: { 'coup-plan': 1 } }) // Vorbereitung
__welt.stelle({ zeit: '00:35', flag: { 'coup-schritt': 2, 'coup-fluchtweg': 'lobby' }, gib: { 'coup-plan': 1, 'coup-schichtplan': 1, 'coup-schluessel': 1, 'entdecken-kittel': 1 } }) // die Nacht: Lobby, Bierdeckel antippen
__welt.stand.flags['coup-code']                                       // die drei Ziffern (erst nach dem Anstoß)
__welt.stelle({ flag: { 'coup-schritt': 4, 'coup-spur': 'moshe' }, gib: { 'coup-goldband': 6, 'coup-plan': 1 } }); __welt.stand.flags['coup-tag'] = __welt.lage.tag - 1 // Gerede
__welt.stelle({ zeit: '10:00', flag: { 'coup-schritt': 5 }, gib: { 'coup-plan': 1, 'coup-auftrag': 1, 'coup-ananas-echt': 1, 'coup-goldpapier': 1, 'entdecken-kittel': 1 } }) // zweite Beute
```

## Ausgedacht

Tresor, Speiseaufzug, Direktor („bis Januar nicht zu sprechen“), goldene Bändchen im Tresor, Goldene Ananas, Kamera, Türkontakt, Personalturnier und Akte 3102. Im echten Haus gibt es dafür keine Vorlage.

## Gemeinsame Dateien

`js/ibiza/kern.js` (`zugang`, Block `ibiza:coup`): Die Öffnungszeit eines Raums gilt an seiner Außentür. Wer schon drin ist, scheiterte vorher an jedem dichten Raum innen (nachts an der Direktion, obwohl er den Schlüssel hatte).

`test/ibiza-welt/langlauf.test.mjs` (Block `ibiza:coup`): Ereignisse mit `tage: []` finden nur über die Wirkung `loese` statt, der Langlauf wartet nicht mehr auf sie. Beide Blöcke stehen in der Liste in `rahmen.test.mjs`.
