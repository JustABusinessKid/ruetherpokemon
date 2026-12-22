# Rüther GO × Wall Street (m01-wallstreet), Agent B: Welt

Fenster 7.–31.1.2027. Gilt die Detailfassung aus `docs/jahr/m01-wallstreet-plan.md` (Fassung 2).

## Annahmen über den Partner (Agent A)

- Missions-Kennungen aus der Tabelle „Feste Kennungen“: `m01-glocke` (Finale, Erfolg „Die Glocke“ über `c.done('m01-glocke')`) und
  `m01-fifth` (Fifth Avenue, Erfolg „Unlimited Credits“).
- **„Ohne Kartensperre“** lese ich aus dem Ergebnis der Mission: `summary.result === 'success'` und `summary.caught` ist leer oder 0.
  Das heißt: Christian sperrt die Karte, indem er Ramona erwischt (Festquatschen oder Abnehmen, die Engine zählt beides in
  `st.caught`). Es zählt damit auch, wenn ein Kaufhausdetektiv sie erwischt; feiner lässt es sich aus `summary` nicht ablesen.
  Baut A die Kartensperre anders (z. B. über eine Leiste), muss `on.quest` in `js/jahr/m01-wallstreet/welt.js` angepasst werden.
- **Kurssprung am Missionstag**: Die Tage stehen fest in `NEWS` (`js/jahr/m01-wallstreet/b/aktien.js`), nach den Kapiteln des Plans:
  7.1. RAMO (Fifth Avenue), 14.1. CHRI und MICH, 21.1. VIKT und HILD, 28.1. VIKT (Die Glocke). Legt A eine Mission auf einen anderen
  Tag, muss die Zeile in `NEWS` mitziehen (B kann die Termine von A nicht lesen: keine gemeinsame Datei).
- Variante `wallstreet` für die Kapitel-Belohnungen ist angelegt (`skins`). Inventar braucht der Monat keins.
- Der Event-Screen heißt über das Banner „New York“ (`banner.title`); den Titel des Events selbst setzt A (`events[].title`).

## Was gebaut ist

| Planpunkt | Wo | Kennung |
|---|---|---|
| Arena Bullen-Statue, Boss Der Bulle: Hornstoß, Stampede (Betäubung), Bullenmarkt (Heilung), Rotes Tuch (Gift) | `welt.js` `bosses`, `arenas`, `lines` | Arena `m01-statue`, Boss `m01-bulle` |
| Arena Börsenparkett, Boss Der Wolf vom Parkett: Verkaufszettel, Penny-Stocks (Gift), Telefon-Pitch („am Telefon“), Champagnerdusche (Heilung) | ebenda | `m01-parkett`, `m01-wolf` |
| Arena Hedgefonds-Turm, Boss Der Leerverkäufer: Short-Order, Margin Call (großer Treffer), Insider-Info (Betäubung), Bailout (Heilung), doppelter Schaden gegen Christian | ebenda, `rules: [{ ruether: 'christian', taken: 2 }]` | `m01-turm`, `m01-leerverkaeufer` |
| 5 Level, normaler Kampf, bleiben nach dem Januar | `bleibt: true`, `levels` je Arena | |
| Charter-Haunebu gratis nach New York im Januar, danach normales Haunebu-Ziel | `charter: true`, `lat`/`lon` je Arena | |
| System Rüther-Aktien: 6 Titel CHRI, HILD, MICH, VIKT, RAMO, MOSH; Kauf und Verkauf in Sats mit 1 % Gebühr | `b/aktien.js` (`TITEL`, `kaufen`, `verkaufen`, `gebuehr`) | System des Monats |
| Kurs aus festem Startwert je Tag und Stunde, für alle gleich, offline | `b/aktien.js` `wuerfel`, `KURSE`, `kurs` | |
| Ticker-Nachrichten bewegen den Kurs (drei Beispiele des Plans wörtlich, dazu 37 eigene) | `b/aktien.js` `NEWS` | |
| Kurssprung am Tag einer neuen Mission | `NEWS` um 0 Uhr am 7., 14., 21., 28.1. (+25 %) | |
| Viktor leerverkaufen, nur VIKT | `b/aktien.js` `leerverkaufen`, `eindecken`, `marginCall` | |
| Wall-Street-Insider-Brief, 2.000 Sats, liegt in der Hälfte der Fälle falsch | `welt.js` `shop`, `band`; `b/aktien.js` `briefTipps` | Shop-Artikel `m01-brief` |
| Depotwert als Spalte der Online-Rangliste, geht mit der normalen Meldung mit | `welt.js` `system.sync`, `online.sync.depot`, `board` | sync-Feld `depot` |
| 31.1. um Mitternacht: Auszahlung zum Schlusskurs | `welt.js` `system.tick` (ab `z.vorbei`), `b/aktien.js` `auszahlen` | |
| Depot im Event-Screen „New York“ | `welt.js` `system.sections`/`screen`, `b/depot.js` | Abschnitt `depot` |
| Wall-Street-Rüther: Anzug und Hosenträger als Overlay, 25 % der Spawns, eigene Dex-Zeile | `welt.js` `skins`, `css/jahr/m01-wallstreet-b.css` `.x-wallstreet`, `art/…/skin-wallstreet.png` | Variante `wallstreet` |
| Börsenticker in der Kopfzeile zeigt die Rüther-Aktien | `welt.js` `news` → `b/aktien.js` `tickerZeilen` | |
| Gelbe Taxis fahren über die Karte | `welt.js` `deco`, CSS `.m01b-taxi` | Deko `m01-taxi0…3` |
| Hot-Dog-Stände ersetzen die Dosenbier-Stops | `welt.js` `stops` | |
| Haunebu mit Freiheitsstatuen-Fackel | CSS `body[data-jahr~="m01-wallstreet"] .haunebu-fab::after`, `.beam-chip::after` | |
| New-York-Winter mit grauem Matsch | CSS `body[data-jahr~="m01-wallstreet"] .map-wrap::after`, Kacheln entsättigt | |
| Finale am 31.1.: Glockenszene, alle Rüther mit echtem Gesicht auf dem Balkon, Viktor läutet, Konfetti aus Aktienzertifikaten, alle Kurse springen | `welt.js` `system.tick` (Tag `finale`), `b/depot.js` `glockeHtml`, CSS `.m01b-glocke`; Sprung in `NEWS` am 31.1. 0 Uhr | |
| Erfolge „Die Glocke“, „Wolf gezähmt“, „Gegen Viktor gewettet“, „Unlimited Credits“ | `welt.js` `achievements` | `m01-glocke`, `m01-wolf`, `m01-short`, `m01-credits` |
| Sprüche im Fenster, Banner | `welt.js` `mix`, `banner` | |
| Beitrag zum Jahresrückblick | `welt.js` `wrapped` | Karte `m01-depot` (höchster Depotstand) |

Dateien: `js/jahr/m01-wallstreet/welt.js`, `js/jahr/m01-wallstreet/b/aktien.js`, `js/jahr/m01-wallstreet/b/depot.js`,
`css/jahr/m01-wallstreet-b.css`, `art/jahr/m01-wallstreet/b/make.py` mit 21 PNGs (3 Bosse, 3 Kulissen, 9 Attacken-Requisiten, Hot Dog,
Brief, Taxi, Fackel, Glocke, Overlay), Tests `test/jahr/m01-wallstreet-b-arenen.test.mjs` (10) und `-b-aktien.test.mjs` (11), dazu
der Stub-Test `-b-welt.test.mjs`. Grafik neu erzeugen: `python -B art/jahr/m01-wallstreet/b/make.py` (mit `--bogen <Datei>` ein
Kontaktbogen zum Ansehen).

Nicht gebaut, weil es der Plan nicht nennt: Geburtstag, Sperren, Stärkungen, Preisregel, eigene Online-Nachrichtenart, Arena-Preis.

## Eigene Entscheidungen (im Plan offen)

- **Bosse als Tiere**: Bulle (Bronze-Statue), Wolf im Hemd mit Hosenträgern und Telefon, der Leerverkäufer als Bär im Anzug (Bär =
  fallende Kurse). Alle drei ausgedacht, keine echte Person.
- **Werte**: Bulle 560 BTC, Wolf 680, Leerverkäufer 760. Schaden schnell 16/15/17; Stampede 24 + 2 s Betäubung, Bullenmarkt heilt 50,
  Rotes Tuch 12 + Gift 5/s für 6 s; Penny-Stocks 12 + Gift 4/s für 6 s, Telefon-Pitch 8 + 2,5 s Betäubung, Champagnerdusche heilt 55;
  Margin Call 48, Insider-Info 10 + 2,2 s Betäubung, Bailout heilt 60. Wut-Phase: die normale bei 50 %.
- **Level-Namen**: Statue Kalb, Jungbulle, Bulle, Bullenmarkt, Allzeithoch. Parkett Praktikant, Analyst, Vice President, Managing
  Director, Der Wolf persönlich. Turm Lobby, 12. Stock, 40. Stock, Chefetage, Dachterrasse.
- **Orte**: Bowling Green (40.705576, −74.013421), Wall Street (40.706877, −74.011265), Park Avenue als ausgedachter Ort des
  Hedgefonds-Turms (40.756320, −73.974580). Kein echter Firmenname.
- **Betäubungen**: Stampede und Insider-Info laufen über die vorhandene Animation `fx: 'wild'` mit Sprechblase („MUUUH!“, „Psst.
  Morgen fällt alles.“), weil die Kampf-Ansicht nur für bekannte `fx` einen eigenen Text zeigt („sprachlos“). Eine Betäubung mit
  `show`-Animation zeigt sonst den PS3-Balken „Firmware-Update…“ (`js/battle-ui.js`, Fall `stun`). Telefon-Pitch nutzt `fx: 'phone'`
  und zeigt damit „am Telefon“ wie im Plan.
- **Kursformel**: Startwerte CHRI 700, HILD 600, MICH 300, VIKT 150, RAMO 250, MOSH 499. Je Stunde zieht der Kurs 3 % zurück zum
  Startwert, dazu ein Würfelschritt (HILD ±1,2 %, MICH ±2,5 %, CHRI und RAMO ±3 %, MOSH ±4 %, VIKT ±4,5 %), dazu der Sprung einer
  Nachricht. Nachrichten verpuffen so in ein bis zwei Tagen. Der Kurs gilt nach Ortszeit des Geräts.
- **Kurssprung am Missionstag**: +25 % um 0 Uhr. Am 31.1. springen alle um +20 %, VIKT um +40 %.
- **Handelslimit 100 Stück je Titel** (auch für den Leerverkauf). Grund: Projektregel „auch mit vielen Sats eine Herausforderung“;
  ohne Limit entscheidet der Kontostand über die Rangliste und ein „Plus 70 Prozent“ sprengt die Sats-Wirtschaft.
- **Leerverkauf**: Hinterlegt wird der Kurswert als Sicherheit (plus 1 % Gebühr). Eindecken zahlt Sicherheit plus Kursverlust minus
  Kursgewinn zurück, nie unter 0. Verdoppelt sich VIKT seit dem Einstieg, ist die Sicherheit weg und die Position wird geschlossen
  („Margin Call!“). Der Erfolg zählt, wenn nach allen Gebühren Gewinn bleibt.
- **Insider-Brief**: sagt je Titel den Kurs von morgen 12 Uhr. Je Titel und Tag fest gewürfelt richtig oder falsch (über den Monat
  71 von 144 falsch); falsch = gespiegelt um den Kurs von heute Mittag. Eine Ausgabe je Tag, am 31.1. keine mehr („Vergriffen“).
  Verkauft wird er im Shop mit Moshes Kopfzeile; Moshes Anzeige auf der Karte (`js/ad.js`) bleibt unverändert, dafür gibt es keinen
  Erweiterungspunkt. An Tagen mit BTC-Kurssturz gehört die Kopfzeile dem Shop-Rabatt des echten Kurses.
- **Ticker neben dem echten BTC-Kurs**: Die Rüther-Aktien laufen als Meldungszeilen (Nachrichten der letzten 24 Stunden, dann die
  sechs Kurse in zwei Zeilen) neben dem echten Kurs. Im Protokoll war offen, wie beides zusammen aussieht.
- **Auszahlung**: Schlusskurs = Kurs der Stunde 23 Uhr am 31.1., ohne Gebühr, beim ersten Öffnen ab dem 1.2. 0 Uhr (auch Monate
  später), mit Popup „Börsenschluss“. Die Glockenszene kommt am 31.1. beim ersten Öffnen, unabhängig davon, ob die Mission geschafft ist.
- **Depotwert** = Kurswert aller Aktien plus Wert des offenen Leerverkaufs. Im Depot-Screen steht dazu eine eigene Depot-Rangliste aus
  denselben sync-Werten.
- **Verkaufserlöse ohne Sats-Faktor**: Die App legt auf jeden Sats-Zuwachs den laufenden Faktor (Geburtstag doppelt, „nass“ −10 %).
  `gutschrift()` in `b/aktien.js` rechnet ihn bei Verkauf und Auszahlung heraus, sonst wäre Kaufen und Verkaufen an so einem Tag eine
  Gelddruckmaschine. Im Januar läuft kein Faktor; es betrifft nur eine späte Auszahlung.
- **Taxis**: vier Stück an festen Plätzen in einem Raster um den Spieler, die CSS lässt sie hin- und herfahren.
- **Overlay**: Kragen, Krawatte, Hosenträger und Sakko sitzen unter dem Kinn (`--skin-inset: -4% -12% -20%`), das Gesicht bleibt frei.

## Notausgang

- `js/jahr/kern.js`, Zeilen 388–391, in `apiFor`: Getter `api.stand` (eigener Stand nur zum Lesen, `null` = es gibt keinen).
  Grund: Die Auszahlung läuft nach dem Fenster im Sekundentakt (`api.z.vorbei`, wie in der Anleitung vorgesehen). `api.state` legt
  dabei `save.jahr['m01-wallstreet']` bei jedem Spieler an, auch wenn er im Januar nie da war; die gemeinsamen Tests verlangen aber,
  dass der Spielstand dann unberührt bleibt (`fundament2.test.mjs` „Vor ihrem Datum …“, `kurs.test.mjs` „Allzeithoch …“,
  `probemonat.test.mjs` Test 8). Eine Lese-Abfrage ohne Anlegen gab es in `api` nicht. Allgemein, ohne Monatsnamen, ändert kein
  vorhandenes Verhalten. Test: `test/jahr/m01-wallstreet-b-aktien.test.mjs`, „Börsenschluss …“ (Abschnitt „wer im Januar nie da war“).
  Betrifft vermutlich jeden Monat, der nach seinem Fenster abrechnet (das April-Beispiel der Anleitung fasst `api.state` genauso an).

## Gemeinsame Tests, die jetzt reißen (nicht von mir zu lösen)

- `test/jahr/probemonat.test.mjs`, Test „1 Zeitfenster“ und „7 Erfolge eines Monats“: Beide erwarten, dass im August 2027 nur die
  Erfolge des Probemonats sichtbar sind. Laut Rahmen sind die Erfolge jedes begonnenen Monats sichtbar („ab Monatsstart, auch nach
  dem Fenster“), also auch die vier vom Januar. Das trifft jeden Monat vor August mit Erfolgen. Mit einem Filter auf `m99-` in den
  zwei Zeilen läuft die ganze Datei durch (als Kopie geprüft, Kopie wieder gelöscht).
- `test/jahr/rahmen.test.mjs`, Test „Ordner“: reißt schon im Ausgangsstand, weil `docs/jahr/auftrag-monat.md` nicht ins Muster passt.

## Im Browser ansehen (nicht geprüft, keine Browser-Werkzeuge erlaubt)

Jeweils mit `&slot=7`, Handybreite.

1. `?debug=1&date=2027-01-12T15:00`: Karte mit Banner „New York“, im Ticker laufen Nachrichten und die sechs Kurse neben dem BTC-Kurs,
   vier Taxis fahren, Stops tragen den Hot Dog und heißen „Hot-Dog-Stand“, die Karte ist grauer und hat unten einen Matschstreifen.
   Haunebu besitzen (Debug): Knopf und Chip tragen die Fackel.
2. Event-Screen → „Rüther-Aktien“ → „Handeln“: sechs Karten mit Gesicht, Kurs, Balken-Chart, vier Knöpfe; passt alles auf 375 px?
   Kaufen, verkaufen, bei VIKT leerverkaufen und eindecken; Toasts; Rangliste unten.
3. Shop: Kopfzeile mit Moshe, Artikel „Wall-Street-Insider-Brief“ kaufen, danach stehen im Depot sechs Vorhersagen.
4. Event-Screen → Arenen: alle drei starten. Kulisse, Boss-Bild, Level-Name im Intro, Flug der Requisiten (Horn, Tuch, Zettel, Münzen,
   Sektflasche, roter Pfeil, Margin-Call-Zettel, Geldsack), Stampede und Insider-Info als Sprechblase mit „sprachlos“, Telefon-Pitch mit
   „am Telefon“. Gegen den Leerverkäufer mit Christian vorn: doppelter Schaden.
5. Event-Screen → Charter-Haunebu → „Hinfliegen“: Karte in New York, Schild der Arena antippen.
6. Sammlung und Dex: ein Wall-Street-Rüther (Debug-Spawns im Januar): sitzt das Overlay unter dem Kinn, auch am Marker auf der Karte?
7. `?debug=1&date=2027-01-31T10:00`: Popup „Die Glocke“ (Balkon mit fünf Gesichtern, Glocke schwingt, Viktor hüpft, Zertifikate fallen).
8. Erst im Januar kaufen, dann `?debug=1&date=2027-02-01T00:05`: Popup „Börsenschluss“ mit Liste und Gutschrift; die Arenen stehen
   weiter im Haunebu-Flugziel-Menü, Taxis, Hot Dogs, Ticker und Depot sind weg.
9. Mit `?online=ruether-go-test-<zufall>`: Rangliste zeigt „Depot … Sats“.

## Ungeprüft

- Alles Sichtbare: Layout des Depot-Screens, CSS (Fackel, Matsch, Taxis, Glockenszene, Overlay am Rahmen), Kampf-Animationen.
- Ob der Filter auf der Kartenebene (`saturate`) auf schwachen Handys das Schieben der Karte bremst.
- Schwierigkeit der drei Arenen im echten Spiel. Belegt ist nur: Ein starkes Team mit Ausweichen gewinnt auf Lv. 1 und Lv. 5, ein
  mittleres Team ohne Ausweichen verliert auf Lv. 5 gegen den Leerverkäufer.
- Zusammenspiel mit der Hälfte von A (dort stand beim Bauen noch der leere Stub): Kapitel-Belohnung mit Variante, `summary.caught`
  der Fifth Avenue, Missionstage.
- `sw.js` ist nicht neu erzeugt und nicht committet.
