# Hagener Summer Splash (m07-splash), Agent B: Welt

Fenster 1.7.–31.7.2027. Gebaut ist alles aus dem Plan, was nicht Mission ist: Charter nach Hagen, Arena mit Boss, System
Wasserbomben, Variante, Deko, Erfolge, Beitrag zum Jahresrückblick. Keine Änderung außerhalb der eigenen Dateien, kein Notausgang.

## Annahmen über den Partner (Agent A)

- Missions-Kennungen aus „Feste Kennungen“: `m07-rutsche`, `m07-nass`, `m07-bierdusche`, `m07-tretboot` (in `done()` der Erfolge).
  `m07-sale`, `m07-aqua`, `m07-splash` nennt B nirgends.
- Termine der Missionen laut Plan: Die Rutsche 1.7., Nicht nass werden 10.7., Die Bierdusche 15.7., Tretboot-Rennen 25.7. An
  diesen Tagen werden die zugehörigen Erfolge sichtbar (`ERFOLGE[].ab` in `welt.js`). Legt A einen Termin anders, muss `ab` mit.
- Inventar: `bombe` und `schirm` (`api.inv`). Belohnungen von A mit `give: { bombe: n, schirm: n }` landen im selben Vorrat; die
  Obergrenzen (Eimer 6, Schirme 2) gelten nur für das, was B selbst vergibt.
- Variante `splash` (für Belohnungen `ruether: { skin: 'splash' }`).
- Solange A der leere Stub ist, läuft alles: Die vier Missions-Erfolge sind dann nur nicht erreichbar.

## Was gebaut ist

| Planpunkt | Datei | Kennung |
|---|---|---|
| Charter-Haunebu gratis nach Hagen (ohne Orts- und Uhrzeit-Pflicht) | `js/jahr/m07-splash/welt.js` `arenas[0]` (`charter: true`, `lat`/`lon`) | Ziel `m07-hausanschluss` |
| Arena „Hüttenbergstraße, Hausanschluss“, bleibt | `welt.js` `arenas` | `m07-hausanschluss` (`bleibt: true`, 25 m südlich und 15 m östlich der Arena `huettenberg`) |
| Boss „Der Wasserzähler“ | `welt.js` `bosses`, `lines`; Bild `art/jahr/m07-splash/b/boss-zaehler.png` | `m07-zaehler`, 700 BTC |
| schnell „Zähler dreht“ | `bosses['m07-zaehler'].fast` | 14 Schaden, alle 2,4 s |
| Lade „Nachzahlung“ (nimmt echte Sats, Sieg gibt sie zurück) | `charged[0]`, Arena `refund: 0` | 10 %, höchstens 500, unter 50 „Ratenzahlung“, fünf eigene Buchungstexte |
| Lade „Rohrbruch“ (Betäubung, Bühne unter Wasser) | `charged[1]`; Wasser in `css/jahr/m07-splash-b.css` | 20 Schaden, 2,2 s Betäubung |
| Lade „Kalk“ (Gift) | `charged[2]` | 12 Schaden, 4 je s über 6 s |
| Lade „Hildegard zahlt das Wasser“ (Heilung) | `charged[3]` | +50, Hildegards Handtasche steigt auf (`art/fx-handbag.png`), gleiche Heilung wie „Hildegard zahlt den Strom“ |
| Wut „Jahresabrechnung“: alle Attacken schneller | `rage` | schnell alle 1,5 s, Lade alle 5,5 s (gewöhnliche Wut: 1,8 s und 7 s) |
| Viktor nimmt nur halben Schaden | `rules` | `{ ruether: 'viktor', taken: 0.5 }` |
| Level Abschlag, Nachzahlung, Mahnung, Sperrandrohung, Wasser abgestellt | `arenas[0].levels` | |
| System Wasserbomben | `js/jahr/m07-splash/b/bomben.js` (Logik), `b/screen.js` (Screen), `welt.js` `system`, `online` | Online-Art `m07-bombe`, sync-Feld `splash` |
| bis zu 3 Würfe am Tag, eine Online-Nachricht je Wurf | `bomben.js` `werfen`, `bombenArt.apply` | Limit auf dem Gerät und in der Zusammenführung |
| nass: tropft sichtbar, 1 Stunde −10 % Stärke | `bomben.js` `nassFaktoren`, `welt.js` `battle`; Tropfen: `screen.js` `takt` + CSS `.m07b-nass-<rüther>` | `units: { <rüther>: 0.9 }` |
| Bomben aus Fängen und Stops, Schirme aus Arenasiegen | `welt.js` `system.on`, `bomben.js` `fuellen`, `schirmHolen` | Inventar `bombe`, `schirm` |
| Schirm fängt die nächste Bombe ab, Werfer wird selbst nass | `bomben.js` `auspacken` | Antwort `a: 's'` |
| Feed meldet jeden Treffer | `bomben.js` `auspacken` | „Adolf hat BTCs Christian erwischt“ |
| Titel „Splash-König“ am Monatsende | `bomben.js` `kroenen`, `wertung` | `sys.krone === 2`, Erfolg, Feed „ist Splash-König 2027“ |
| Splash-Variante (Schwimmflügel, Taucherbrille), Dex-Zeile, 25 % | `welt.js` `skins`, CSS `.x-splash::before`, `skin-splash.png` | `splash` |
| Wasserfontänen an den Markern | CSS (`.spawn-icon::after`, `.arena-icon::before`), `deco-fontaene.png` | |
| Planschbecken statt Dosenbier-Stops | `welt.js` `stops`, `icon-planschbecken.png` | |
| Haunebu mit Wasserkanone | CSS (`.haunebu-fab::before`, `.flight .fl-body::after/::before`), `deco-kanone.png` | |
| ab und zu Wasser über den Bildschirm | `screen.js` `takt`, CSS `.m07b-spritzer`, `deco-spritzer.png` | alle 100 bis 180 s, nur im Fenster |
| Erfolge (6) | `welt.js` `ERFOLGE` | `m07-rutsche-gebaut`, `m07-trocken`, `m07-schaumparty`, `m07-tretboot-koenig`, `m07-splash-koenig`, `m07-hildegard-zahlt` |
| Rahmen (Hildegard ruft aus, keine Genehmigung) | `welt.js` `news`, `mix`, `banner`, Sprüche des Bosses | |
| Rüther Wrapped | `welt.js` `wrapped` | Karte `m07-treffer` |
| Ranglisten-Zusatz | `welt.js` `board`, `system.sync`, `online.sync` | „n Splash-Treffer“ |

Grafik: `art/jahr/m07-splash/b/splash.py` (Pillow, Aufruf `python -B art/jahr/m07-splash/b/splash.py`, mit Selbsttest) erzeugt
alle 14 Bilder: `boss-zaehler` (256), `bg-hausanschluss` (1280×720, Hausanschlussraum im Keller mit Kellerfenster zur Rutsche),
`fx-tropfen`, `fx-rechnung`, `fx-rohr`, `fx-kalk` (192), `skin-splash`, `icon-planschbecken`, `icon-bombe`, `icon-schirm`,
`deco-kanone` (64), `deco-fontaene` (96×32, drei Bilder), `nass` (128×64, zwei Bilder), `deco-spritzer` (192×320). Alle angesehen
(Kontaktbogen, Variante über einem echten Gesicht, Kulisse im Handy-Ausschnitt): kein Text, keine Logos.

Tests: `test/jahr/m07-splash-b-welt.test.mjs` (Stub, `pruefeB`), `-kampf` (11), `-bomben` (11), `-fenster` (5).

## So funktionieren die Wasserbomben

1. Fang oder Stop im Juli: +1 Bombe (Eimer fasst 6). Arenasieg (jede Arena): +1 Schirm (höchstens 2).
2. Event-Screen → „Wasserbomben“ → beim anderen Spieler eins der fünf Gesichter antippen → bestätigen. Das Gerät sendet
   `m07-bombe { to, r }`. Höchstens 3 am Tag (Tag in fester Zeit UTC+1 wie bei den anderen Postfächern).
3. Der andere öffnet das Spiel: Sein Gerät packt aus (`system.tick`). Mit Schirm: Schirm weg, Antwort `{ to, a: 's', r }`. Ohne:
   Rüther `r` ist ab jetzt eine Stunde nass, Antwort `{ to, a: 'h', r }`.
4. Das Gerät des Werfers packt die Antwort aus: `h` = Treffer zählt, Feed „hat BTCs Christian erwischt“; `s` = der erste Rüther
   im eigenen Team ist eine Stunde nass, Feed „ist an BTCs Schirm abgeprallt und selbst nass“.
5. Die Zusammenführung zählt je Werfer `[Treffer, abgefangen, Würfe]` (`fach.s`); eine Antwort zählt nur auf einen offenen Wurf.
   Würfe außerhalb des Juli 2027 verwirft sie. Ab dem 1.8.: Wer die meisten Treffer hat (mindestens einen), ist Splash-König.

## Eigene Entscheidungen (im Plan offen)

- **Wer getroffen wird:** Der Werfer zielt auf einen der fünf Rüther. Nass ist dann dieser Rüther beim anderen (alle Exemplare),
  egal ob er gerade im Team steht. So stimmt die Feed-Zeile „Adolf hat BTCs Christian erwischt“.
- **Zweite Nachricht je Wurf:** Der Getroffene antwortet (Treffer oder Schirm). Nur so erfährt der Werfer vom Schirm, und die
  Treffer sind für beide Geräte gleich zählbar. Kosten: höchstens 3 Würfe + 3 Antworten + 3 Feed-Zeilen je Spieler und Tag.
- **Nass ab dem Auspacken**, nicht ab dem Wurf (sonst wäre eine Bombe trocken, bevor der andere das Spiel öffnet).
- **Beim Schirm wird der erste Rüther im Team des Werfers nass.**
- **Mengen:** je Fang und je Stop eine Bombe, Eimer 6; je Arenasieg ein Schirm, höchstens 2. Nichts davon ist kaufbar.
- **Splash-König:** die meisten bestätigten Treffer im Juli, mindestens einer; bei Gleichstand beide. Gewertet wird beim ersten
  Öffnen ab dem 1.8. mit geladenem Online-Stand. Trifft eine Antwort später ein und ändert die Reihenfolge, rückt die Krone nach;
  aberkannt wird sie nie.
- **„Viktor im Team nimmt nur halben Schaden“:** gilt für Viktor selbst (wie „Ist Micha im Team, macht er doppelten Schaden“ in
  den anderen Monaten), nicht für das ganze Team.
- **Wut:** nur schneller, keine zusätzliche Attacke (so steht es im Plan; das Beispiel in `docs/jahr-2027.md` hatte eine).
- **Level-Namen** nach dem Plan (Abschlag, Nachzahlung, Mahnung, Sperrandrohung, Wasser abgestellt), nicht nach dem Beispiel in
  `docs/jahr-2027.md`.
- **Werte des Bosses:** 700 BTC, Schaden wie oben (im Rahmen von Stefan 620 und Moshe 800).
- **„Ein Sieg gibt sie zurück“:** `refund: 0` = genau das Genommene, ohne Aufschlag.
- **Erfolg „Hildegard zahlt“:** Meisterung der Arena (Level 5 besiegt). **„Splash-König“:** die Krone.
- **Erfolge erscheinen mit ihrer Mission:** `achievements` ist ein Getter und zeigt „Trocken geblieben“, „Schaumparty“ und
  „Tretboot-König“ erst ab dem 10., 15. und 25.7. (Updates sind Überraschungen; der Rahmen zeigte sonst alle ab dem 1.7.).
- **Ticker:** Zeilen zu Wasserpistolen und Viktor erst ab dem 5.7. bzw. 10.7.
- **Variante:** Taucherbrille auf die Stirn geschoben, Schnorchel seitlich, Schwimmflügel unten außen. Das Gesicht bleibt frei.
- **Nasse Rüther tropfen** dort, wo eigene Rüther stehen: Sammlung, eigener Kämpfer, Team-Wahl, Wasserbomben-Screen.
- **Kein Shop-Eintrag, keine Preisregel, keine Sperren, kein Geburtstag:** Der Plan nennt für den Juli keine.

## Außerhalb der Regel, ohne gemeinsame Datei zu ändern

- `css/jahr/m07-splash-b.css` hat vier Regeln unter `#screen-battle[data-arena="m07-hausanschluss"]` statt unter
  `body[data-jahr~="m07-splash"]`: Die Arena bleibt nach dem Juli, die Bühne unter Wasser muss dann weiter gehen. Sie hängen an
  der eigenen Arena-Kennung und wirken nirgends sonst. Bei Betäubung zeigt `battle-ui.js` für Bosse ohne eigenen Text den
  PS3-Balken „Firmware-Update…“; in dieser Arena blendet die CSS dessen Bild aus und beschriftet ihn „Land unter“.
- `screen.js` setzt am `body` die Klassen `m07b-nass-<rüther>` und hängt für 2,2 s ein `div.m07b-spritzer` an (nur aus
  `system.tick`, nie über Kampf, Fang, Quest, Flug).
- `js/ui.js` lässt sich in Node nicht laden (`document`), deshalb hat `screen.js` ein eigenes `esc`.

## Gemeinsame Tests, die mit dem gefüllten Juli nicht mehr durchlaufen

Sie prüfen „vor dem Start ist nichts da“ an Tagen im Juli 2027 oder vergleichen im August ganze Listen. Mit echtem Juli-Inhalt
kann das nicht stimmen; die Tests gehören dem Fundament und sind nicht angefasst.

| Test | Stelle | Grund |
|---|---|---|
| `fundament2.test.mjs` „Charter-Haunebu …“ | Zeile 43, Uhr 31.7.2027 | erwartet keine Charter-Ziele, der Hausanschluss ist im Juli eins |
| `fundament2.test.mjs` „Vor ihrem Datum …“ | Zeile 372, Uhr 31.7.2027 | dasselbe |
| `probemonat.test.mjs` „1 Zeitfenster …“ | Zeile 71, Uhr 31.7.2027 | erwartet 0 Erfolge, keinen Stop-Tausch, keine Dex-Zeile, keinen Ranglisten-Zusatz |
| `probemonat.test.mjs` „7 Erfolge …“ | Zeile 281, Uhr 3.8.2027 | erwartet genau die drei Probe-Erfolge; die sechs des Juli bleiben sichtbar |
| `probemonat.test.mjs` „8 System …“ | Zeile 299, Uhr 20.7.2027 | erwartet einen unberührten Spielstand nach Takt und Fang; im Juli gibt ein Fang eine Bombe |
| `rahmen.test.mjs` „Ordner …“ | Zeile 45 | `docs/jahr/auftrag-monat.md` passt nicht zum Namensmuster; war schon vor meiner Arbeit rot |

## Im Browser ansehen

Immer `?debug=1&slot=7`, Service Worker abmelden, `localStorage['ruether-go-pin']='ok'`, Handybreite, im Debug-Menü „Alle
Rüthers fangen“.

1. `&date=2027-06-30T23:00`: nichts vom Splash (kein Banner, keine Fontänen, Stops sind Dosenbier, kein Erfolg im Profil).
2. `&date=2027-07-02T12:00`, Karte: Fontänen über Rüther-Markern und Arena-Schildern (drei Bilder im Wechsel), Stops zeigen das
   Planschbecken, am Haunebu-Knopf sitzt die Wasserkanone, nach rund 45 s läuft einmal Wasser über den Bildschirm. Rund jeder
   vierte Rüther trägt Taucherbrille, Schnorchel und Schwimmflügel; das Gesicht muss frei sein (Marker, Fang-Screen, Sammlung, Dex).
3. Stop drehen: Titel „Planschbecken“, Bild, Spruch; Toast „Planschbecken: eine Wasserbombe. Eimer 1 von 6.“ Einen Rüther fangen:
   Toast „Fang: eine Wasserbombe.“
4. Quests → Banner „Hagener Summer Splash“ → Event-Screen: Eintrag „Wasserbomben“, darunter die Arena „Hüttenbergstraße,
   Hausanschluss“ und unter „Charter-Haunebu“ das Ziel. „Hinfliegen“: Im Flug trägt die Scheibe die Kanone mit Strahl; am Ziel
   steht das Schild neben dem der Hüttenbergstraße.
5. „Zur Arena“ → Kampf: Kulisse Hausanschlussraum, Boss lesbar, Level „Lv. 1 · Abschlag“. Ansehen: Tropfen fliegt (Zähler dreht),
   Rechnung fliegt und der Sats-Chip zählt (Nachzahlung), Rohr schlägt ein mit „Land unter!“, danach steht Wasser im unteren
   Drittel der Bühne und über dem eigenen Rüther „Land unter“ mit Balken (Rohrbruch), Kalkbrocken fällt (Kalk), Handtasche steigt
   beim Boss auf mit „Bezahlt!“ (Hildegard zahlt das Wasser), bei halber Leiste „Jahresabrechnung!“. Mit Viktor vorn halber
   Schaden. Nach dem Sieg „Zurückgeholt: +n Sats“.
6. „Wasserbomben“ → Screen: Vorrat oben, fünf Gesichter je anderem Spieler (lokal ohne Online-Welt: Hinweis „Die Online-Welt ist
   aus …“, Knöpfe fehlen). Mit `&online=ruether-go-test-<zufall>` und zwei Fenstern (`slot=7`, `slot=8`, zwei Namen): werfen,
   im anderen Fenster Toast und tropfende Rahmen (Sammlung, Kampf, Wasserbomben-Screen), Banner „… ist nass: −10 % Stärke“,
   zurück im ersten Fenster Toast „Treffer!“, Feed-Zeile in der Rangliste, Zusatz „1 Splash-Treffer“. Mit Schirm (vorher eine
   Arena gewinnen) dasselbe mit Abprall.
7. `&date=2027-07-10T12:00`, Profil: Erfolg „Trocken geblieben“ ist jetzt in der Liste (am 9.7. noch nicht).
8. `&date=2027-08-02T12:00`: Deko weg, kein Einstieg „Wasserbomben“, die Arena steht weiter in der Zielliste der Haunebu und als
   Schild in Hagen, Kampf dort wie im Juli (Bühne unter Wasser beim Rohrbruch). Mit Online-Welt und Treffern: Toast „Du bist
   Splash-König …“ und Erfolg.

## Ungeprüft

- Alles Sichtbare: Browser-Werkzeuge waren laut Auftrag gesperrt. Die CSS (Fontänen, Kanone, Spritzer, Tropfen, Bühne unter
  Wasser, Screen-Layout auf 375 px) ist nur über einen Test abgesichert, der Bildpfade und Selektoren prüft. `screen.js` läuft im
  Test gegen ein Ersatz-DOM, nicht gegen einen Browser.
- Die Tropfen im Kampf hängen an `#screen-battle .fighter.me .frame > img[src$="sprites/<id>.png"]`. `battle-ui.js` setzt das
  eigene Bild mit genau diesem Pfad (Zeilen 32 und 1197, gelesen); gesehen ist es nicht.
- `refund: 0` bucht `js/app.js` (`bookArena`); im Test ist nur die Rechnung nachgestellt, nicht die Buchung selbst.
- Echte Online-Welt (ntfy, GitHub Action): Die Zusammenführung und `tools/online-sync.mjs` sind mit signierten Nachrichten
  getestet, der Bus selbst nicht.
- Geht nach einer gesendeten Antwort die App zu, bevor gespeichert ist, geht dieselbe Antwort noch einmal raus. Hat der Werfer
  dann einen zweiten offenen Wurf, beantwortet sie den falschen. Selten, nicht abgefangen.
