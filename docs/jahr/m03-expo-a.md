# Rabino Expo (m03-expo), Agent A: Missionen

Stand: fertig gebaut, mit Tests geprüft, im Browser nicht angesehen (Vorgabe: keine Browser-Werkzeuge für Monats-Agenten).

## Annahmen über den Partner (Agent B)

- Variante `coach` (Tabelle „Feste Kennungen“): Die vier Kapitel-Belohnungen nennen `skin: 'coach'`. Solange B sie nicht anlegt,
  kommt der epische Rüther ohne Variante (so sieht es der Rahmen vor, `test/jahr/m03-expo-a-termine.test.mjs` prüft beide Fälle).
- B fragt Missionen mit `done('m03-…')` ab. Gedacht für die Erfolge: „Lambo zurückgegeben“ = `m03-lambo`, „Bot abgeklemmt“ =
  `m03-bot`, „Masterclass gesprengt“ = `m03-masterclass`, „Zertifizierter Rabino Coach“ = alle acht (dann ist auch
  `save.jahr['m03-expo'].ev.fin['m03-kurs']` gesetzt).
- „Die Anzeige läuft danach weiter: Nächste Masterclass im April“ ist Sache der Anzeige (B), ausgelöst über
  `done('m03-masterclass')`. Bei mir steht der Satz nur im Erfolgstext des Finales.
- Der Event-Screen kommt vom Rahmen: oben Bs Einstiege (Downline), dann mein Event „Masterclass“ mit den vier Modulen, dann Bs
  Arenen. Stundenplan und Zertifikat habe ich so weit abgebildet, wie es der Event-Screen hergibt (Kapiteltext mit Woche und Datum,
  Abschlusszeile „Zertifikat …“); das Zertifikat als Bild gehört zum Erfolg von B.
- Kein Inventar, keine Event-Fähigkeit, keine Online-Art von meiner Seite. Neue Kennungen außerhalb der Tabelle brauche ich von B nicht.

## Was gebaut ist

| Planpunkt | Wo | Kennung |
|---|---|---|
| Kurs in 4 Modulen, je Woche ein Gast-Guru, Stundenplan | `js/jahr/m03-expo/missionen.js` `events[0]` | Event `m03-kurs` („Masterclass“), Kapitel `modul1` bis `modul4` |
| Termine: Modul 1 ab 1.3., 2 ab 8.3., 3 ab 15.3., 4 ab 22.3., Finale 25.3. | ebenda `missions[*].from` | – |
| Missionen 4.000 Sats, Finale 12.000 | ebenda `sats` (jeder weitere Erfolg 10 %: 400 bzw. 1.200) | – |
| Ein abgeschlossenes Modul bringt einen Coach-Rüther in Episch | ebenda `chapters[*].reward` | `{ ruether: { rarity: 'episch', skin: 'coach', id: 'random' } }` |
| Abschluss: Zertifikat „Zertifizierter Rabino Coach“ | ebenda `final.text` (ohne eigene Belohnung, der Erfolg ist von B) | – |
| Lambo-Fotoshooting: 3 Leasingverträge aus dem gemieteten Lambo an die Infotafel, Christian steht im Weg („Plus 70 Prozent mit Lambo!“) | `a/modul1.js` | `m03-lambo`, Karte 40×26, Varianten `shooting`, `umgeparkt`, bis zu 3 Rüther ohne Christian |
| Teilnehmer retten: Hildegard holt 4 Teilnehmer mit „Junge, komm mal her!“ raus, bevor sie unterschreiben | `a/modul1.js` | `m03-teilnehmer`, 40×26, `vortrag`, `pause`, solo Hildegard, Uhr bis zur Unterschrift |
| Das Lager in Zypern: Micha tauscht 3 Etiketten gefälschter PS3, Ramona kauft im Weg alles mit Unlimited Credits | `a/modul2.js` | `m03-zypern`, 44×28, `einkauf`, `inventur`, solo Micha, Ramona als Zurücksetzer |
| Paketflut: Ramona solo schmuggelt 5 Pakete zurück ins Lager (Rückgabe ausgeschlossen) | `a/modul2.js` | `m03-paketflut`, 44×28, `tagschicht`, `inventur`, solo Ramona |
| Bot abklemmen: Micha und eine weitere Figur ziehen 3 Kabel, Christian lässt den Bot laufen („Der macht plus 70!“) | `a/modul3.js` | `m03-bot`, 40×26, `live`, `wartung`, feste Besetzung Micha und Hildegard |
| Insider-Tipp: Viktor schleicht in die VIP-Lounge und streut in 3 Chatgruppen sein Crash-Gerücht | `a/modul3.js` | `m03-insider`, 40×26, `empfang`, `afterparty`, solo Viktor |
| Hinter der Kulisse: 3 Stützen der Dubai-Villen-Kulisse umstoßen, dahinter die Lagerhalle in Zypern | `a/modul4.js` | `m03-kulisse`, 44×28, `dreh`, `pause`, bis zu 3 Rüther |
| Finale „Masterclass sprengen“ (25.3.): Bühne mit allen vier Gurus, bis zu 3 Rüther | `a/modul4.js` | `m03-masterclass`, 60×40, `keynote`, `fragerunde`, 3 Verwarnungen mit Speicherpunkten |
| Wer die Masterclass sprengt, sieht Moshe mit dem Koffer zum Flughafen rennen | im Spiel: Saalmikrofon mit `clears`, die vier Gurus laufen zum Ausgang; im Ergebnis: `css/jahr/m03-expo-a.css` tauscht bei Erfolg die Kulisse gegen `bg-flughafen.png` und lässt `moshe-koffer.png` durchs Bild laufen | – |
| Gegnertypen (Gurus ausgedacht, Witze aufs Genre) | `a/figuren.js` | `m03-lambo-guru`, `m03-drop-guru`, `m03-bot-guru` (Spezialgegner), `m03-closer`, `m03-teilnehmer`, `m03-lagerist`, `m03-crew`, `m03-trader`, `m03-vip`; Moshe ist der vorhandene Typ `moshe` mit eigenen Sprüchen (`MOSHE`) |
| Schauplätze mit Farbpaletten und Kachelmalern | `a/schauplaetze.js` | `m03-messe`, `m03-finale`, `m03-lager`, `m03-server`, `m03-lounge`, `m03-studio` |
| Gegenstände | `legend`/`things` je Mission | Vertrag, Teilnehmer, Etikett, Retoure, VIP-Bändchen, Brecheisen, Lambo-Schlüssel, Stick, Bühnenpass |
| Grafik | `art/jahr/m03-expo/a/expo.py` (Pillow) | 7 Figuren, 18 Gegenstände, 3 Kulissen, `moshe-koffer.png` |

Jede Karte hat zwei Varianten (andere Aufstellung, zum Teil umgestellte Ziele per `patch`, Takt an oder aus, einmal dunkel), Deckung,
zu jedem Ziel mehr als einen Weg (geprüft: keine einzelne Kachel sperrt alle Wege), eine Ablenkung per Knall (`fuse`), ein
Zeitfenster (Takt der Mission, Zone im Takt, Uhr oder Zurücksetzer auf Runde) und zwei Fundstücke mit Spruch.

Die Kniffe je Mission:

- `m03-lambo`: Closer nehmen den Vertrag ab (liegt dann wieder im Lambo), beim Blitzlicht sehen Guru und Fotograf nichts, drei Zugänge zum Podest. Guru und Fotograf stehen sich rechts gegenüber, Christian vorn links: Der Weg zum Lambo ist mit einem Bogen um die Kegel zu schaffen.
- `m03-teilnehmer`: Ziel `bring` (4 Teilnehmer zur Fußmatte), Uhr `oven` 130 s, jeder Abgeholte bringt 40 s; Closer setzen den Teilnehmer zurück an den Tisch; Hildegards „Junge, komm mal her!“ zieht Closer weg (eigener Spruch).
- `m03-zypern`: alle drei Paletten gleichzeitig beklebt (`do`, zählt live); Ramona (`resets`) kommt auf ihrer Runde an jeder vorbei. Die Rolle Etiketten bleibt in der Hand (`keep`), die Spur führt immer hinter Ramona her (`hinterher` in `karte.js`).
- `m03-paketflut`: Kontrolleure mit `confiscate` an Rampe, oberem Gang und Pausenraum; Lichtschranke als Zone im Takt am Rolltor, dazu Haupttor (nächster Weg, frei) und Seitentür.
- `m03-bot`: Christian mit `resets` und `resetAfter: 30000`; Bewegungsmelder als Zone im Takt; Lamellenvorhänge als Deckung; Hildegard hält Christian mit „Junge, komm mal her!“ fest.
- `m03-insider`: Tür `L` mit VIP-Bändchen aus der Garderobe (suchen) oder ohne Bändchen durch die Küche; mit Bändchen lassen Türsteher und Kellner Viktor in Ruhe (`tarnung`); jede Chatgruppe knallt nach dem Gerücht (`fuse`).
- `m03-kulisse`: Brecheisen vom Werkzeugwagen (`keep`), jede Stütze fällt mit Knall; Kulisse als T-Reihe mit Bühnentür und zwei Enden.
- `m03-masterclass`: fünf Schritte (Lambo-Schlüssel in die Rückgabe-Box, Bestellungen stornieren, Bot-Kabel, Beamer mit Stick aus der Garderobe, Saalmikrofon). Der Beamer gibt den Bühnenpass für den Aufgang `L`; die Bühnenkante ist eine Reihe Deko-Objekte (kein Weg, freie Sicht). Danach zurück zur Plattform („Abgang“); dabei schaut keiner mehr hin (`tarnung`). Keine Verwarnungen, kein Rauswurf: Abgenommenes liegt wieder dort, wo man es geholt hat.

Führung: Jede Mission hat eine `regie: fuehrung({…})` (`js/quest/schritte.js`): ein Auftrag „was: wo“ mit Spur, dazu Raumnamen (`labels`) und
Regeln erst, wenn man sie braucht (`tipps`). Was sich wiederholt (holen und bringen, hinter dem Zurücksetzer her, Himmelsrichtung im Text), steht in
`karte.js` und gilt auch für Ostern. Beweis: `test/jahr/m03-expo-a-anzeige.test.mjs` spielt jede Mission nur nach der Anzeige.

## Eigene Entscheidungen (im Plan offen)

- Zweite Figur bei „Bot abklemmen“: Hildegard, als feste Besetzung mit Micha. Die Team-Regel des Rahmens kennt kein Pflichtmitglied
  mit freier Zweitwahl; „fest“ sichert Micha, und Hildegards „Junge, komm mal her!“ wirkt auf Christian.
- Beide Missionen eines Moduls erscheinen am Montag der Woche, ohne Reihenfolge. Keine Mission sperrt eine andere, auch das Finale nicht
  („alle Missionen und Arenen sind frei“).
- Das Finale ist nur am 25.3. spielbar (Fenster des Monats endet an dem Tag, Karfreitag beginnt April). So steht es im Plan; wer den Tag
  verpasst, verpasst Finale, Modul 4 und das Zertifikat. Wenn das nicht gewollt ist: `events[0].to` verlängern.
- Abschluss des Events ohne eigene Belohnung (der Plan nennt nur Modul-Belohnungen und das Zertifikat).
- Besetzung, wo der Plan nichts sagt: Lambo, Kulisse und Finale mit bis zu 3 Rüthern; beim Lambo ohne Christian.
- Karten mittelgroß (40×26 bis 44×28), nur das Finale groß (60×40). Nie gespiegelt.
- Zahlen der Kniffe (Uhr 130 s, +40 s, `resetAfter` 30 s, Takte) nach den Bot-Durchläufen gesetzt, nicht von Hand gespielt.
- „Paketflut“: nur drei der Lagerarbeiter nehmen Pakete ab, die anderen halten nur auf (mit fünf Kontrolleuren kam der sture Bot nicht durch).
- „Hinter der Kulisse“: Brecheisen als Zwischenschritt dazu (sonst war die Mission in einer Minute vorbei).
- Ergebnis-Kulissen: neu gezeichnet `bg-expo`, `bg-finale`, `bg-flughafen`; sonst vorhandene (`art/bg-lager.png`, `bg-keller.png`, `bg-bank.png`, `bg-video.png`).
- Kapiteltexte nennen Woche und Datum des eigenen Moduls, nie ein späteres (keine Vorschau).

## Notausgang

Einer: `js/quest/schritte.js`, `schritt()`. `ziele(st)` lief erst, nachdem `st.regie.ziel` schon null war; eine Mission konnte das gezeigte Ziel
nicht festhalten (`jeder` in `karte.js`), und die Spur sprang unterwegs zwischen zwei ähnlich weiten Zielen. Jetzt läuft `ziele(st)` davor.
Test in `m03-expo-a-anzeige.test.mjs`, Eintrag in `naehte.test.mjs`. Eine Besonderheit in der eigenen CSS: Die Regel für das Finale hängt nicht an einer Klasse
`.m03a-…`, sondern an `#screen-questresult.won[style*="jahr/m03-expo/a/bg-finale"]`, weil der Ergebnis-Screen keine eigene Klasse je
Mission trägt. Sie greift nur für dieses eine Bild (Test in `m03-expo-a-karten.test.mjs`).

## Dateien

`js/jahr/m03-expo/missionen.js`, `js/jahr/m03-expo/a/{karte,figuren,schauplaetze,modul1,modul2,modul3,modul4}.js`,
`css/jahr/m03-expo-a.css`, `art/jahr/m03-expo/a/expo.py` und 29 PNGs, `test/jahr/m03-expo-a-{karten,durchlauf,termine}.test.mjs`
(der Stub-Test `m03-expo-a-missionen.test.mjs` bleibt), diese Datei.

## Tests

`node --test "test/jahr/m03-expo-a-*.test.mjs"`: 30 Tests. Karten-Prüfung aller 16 Varianten; je Mission und Variante drei Durchläufe
(Seeds 7, 1, 2) mit der echten Engine bis zum Erfolg, der Bot lässt sich dabei erwischen, bestehlen und rauswerfen; Kniffe je Mission;
Termine, Sichtbarkeit, Besetzung, Belohnungen, Speichern und Laden.

`test/jahr/rahmen.test.mjs` „Ordner: …“ schlägt fehl, seit `docs/jahr/auftrag-monat.md` im Ordner liegt (Commit 77440c2): Die Datei
passt nicht auf das Namensmuster des Tests. Das hat nichts mit diesem Monat zu tun und gehört dem Hauptagenten.

## Im Browser ansehen

Immer mit `?debug=1&slot=7`, vorher im Debug-Menü „Alle Rüthers fangen“.

1. `&date=2027-02-28T12:00`: kein Banner, kein Event.
2. `&date=2027-03-01T12:00`: Banner „Rabino Expo“, Event-Screen mit „Masterclass“ und Modul 1 (zwei Missionen, „seit 1.3.“). Beide
   starten: Lambo (Team-Wahl ohne Christian, Roll-ups, Standwände, Blitzlicht-Takt oben), Teilnehmer (Hildegard allein, Uhr mit den
   vier Beschriftungen, Teilnehmer über dem Kopf beim Tragen).
3. `&date=2027-03-08T12:00`: Modul 2. Zypern (Ramona mit echtem Gesicht auf Runde, Etikett kleben, „Gekauft!“), Paketflut (Auto statt
   Fußmatte, Kreis der Lichtschranke am Haupttor).
4. `&date=2027-03-15T12:00`: Modul 3. Bot (startet ohne Team-Wahl mit Micha und Hildegard; Schrankwände, Lamellenvorhänge, Kreis des
   Bewegungsmelders), Insider (Tür mit Schloss, Kordeln und Sektkühler, „PLING!“ nach dem Gerücht).
5. `&date=2027-03-22T12:00`: Modul 4 nur mit „Hinter der Kulisse“ (Dubai-Kulisse als Reihe, Scheinwerfer, „KRACH!“).
6. `&date=2027-03-25T12:00`: Finale. Bühnenkante als Reihe, vier Gurus auf der Bühne, Stuhlreihen. Durchspielen bis zur Durchsage:
   Die vier laufen zum Ausgang. Nach „Abgang“: Ergebnis mit Flughafen statt Bühne, Moshe mit Koffer läuft von links nach rechts,
   der Screen lässt sich nicht seitlich schieben. Danach Kapitel-Belohnung (Coach-Rüther) und Zeile „Zertifikat …“ im Event-Screen.
7. `&date=2027-03-26T12:00`: Event weg, Erspieltes bleibt.
8. Konsole ohne Fehler; alle neuen Bilder laden (Figuren, Gegenstände, Kulissen der Ergebnis-Screens).

## Ungeprüft

- Alles Sichtbare im Browser: Kachelmaler in der echten Karte (nur außerhalb des Spiels nachgezeichnet und angesehen), Figuren und
  Gegenstände in Spielgröße, die CSS-Regel für das Finale samt Lauf-Animation.
- Schwierigkeit und Spielgefühl von Hand. Der Bot schafft jede Variante mit jedem geprüften Seed; ob die Uhr bei „Teilnehmer retten“
  und Christians 15 Sekunden bei „Bot abklemmen“ gut sitzen, zeigt erst das Spielen.
- Sprüche der Rüther-Teammitglieder an Objekten sind bei den Missionen mit freiem Team neutral gehalten (sie sagt, wer gerade handelt).
