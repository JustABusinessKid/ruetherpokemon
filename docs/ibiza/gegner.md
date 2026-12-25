# Paket gegner: Ihr zwei gegeneinander

Zwei Spieler ärgern sich zeitversetzt über die Online-Art `ibiza-gegner` (Postfach-Prinzip). Ohne zweiten Spieler spielen Krämers dieselben Züge im
eigenen Fach des Spielstands, ohne eine Nachricht. Geteilte Fristen laufen in echter Zeit, alles andere in Urlaubszeit.

## Was es gibt

| Teil | Datei | Täter | Opfer |
|---|---|---|---|
| Einbruch | `zimmer.js` | Tür mit Türschild `gegner-tuer-<nr>`: Zweitkarte (Rezeption), Putzkolonne (10:30 bis 12:30), Balkon. Eine halbe Stunde drinnen: lesen, ein Ding mitnehmen, umräumen, Zettel, Spuren verwischen. Ein Besuch = eine Nachricht | 3102 sieht so aus, sobald man es betritt; Zustände bis zum Herrichten; Fehlendes zurückholen oder nach drei echten Tagen Ersatz |
| Unterschieben | `zimmer.js`, `faelle.js` | Diebesgut unters Kopfkissen, in die Reisetasche oder in der Lobby auf den Gepäckwagen | selbst finden (behalten, abgeben), sonst findet es die Putzkolonne am nächsten Vormittag (`fahndung` +15) oder die Security in der Tasche |
| Melden | `melden.js`, `faelle.js` | Rezeption (Bluff möglich) oder Beschwerdekasten (nur Wahres). Unglaubwürdig: eigene `fahndung` +12, Zustand `gegner-verleumder` | Security kommt: Tasche öffnen, herausreden, zwei Dosenbier. Höchstens eine Festnahme je Urlaubstag, ab `fahndung` 40 |
| Handtasche | `tasche.js` | Hildegard ablenken oder in der Siesta zugreifen (reist sie mit: Stuhl in 3102), 14 Verstecke, 2/4/6 Dosenbier, 4 Übergabeorte, abholen oder erst beobachten | drei Hinweise (Brief, Hildegard, Suchzettel), suchen, bieten, zahlen, Falle. Nach 48 echten Stunden findet Hildegard sie selbst, Bier zurück |
| Wer war es? | `faelle.js` | Spuren-Bits 1 Papier/Teppich (Flügel), 2 Gesicht (Rüther), 4 Uhrzeit und Weg | drei Stellen fragen, im Fehdeheft beschuldigen: richtig = Beweis (nächste Meldung sitzt), falsch = Ruf weg, bis morgen gesperrt |
| Stand, Frieden | `heft.js` | Ding `gegner-heft` (ab dem zweiten Urlaubstag oder sobald der andere anfängt): Stand, letzte Taten, Ideen, nächster Schritt, Waffenstillstand (48 echte Stunden). Dieselben Schritte stehen unter „Man hört“ | offene Rechnung: +0,15 auf Chancen, ein Punkt mehr |
| Krämers | `heft.js` | etwa ein Zug je Urlaubstag, in laufenden Fällen nach 45 bis 60 Urlaubsminuten; Fristen 2 echte Stunden statt 48 | zu zweit gelegentlich ein eigener kleiner Fall, damit der Verdacht nicht von selbst stimmt |

Das Zimmer des anderen: `zimmerVon(<Kennung>)` wählt aus 16 vorhandenen, offenen Zimmern anderer Flügel; auf beiden Geräten gleich. Man selbst wohnt immer in 3102.

## Kennungen für andere Pakete

- Dinge: `gegner-heft`, `gegner-karte`, `gegner-handtasche` (kein `diebesgut`), `gegner-keks`; mit Tag `diebesgut`: `gegner-loeffel`, `gegner-fernbedienung`,
  `gegner-kissen`, `gegner-latsche`, `gegner-stoepsel`, `gegner-kapseln`. Unterschieben lässt sich jedes Ding mit Tag `diebesgut`, auch aus anderen Paketen.
- Zustände: `gegner-drin`, `-rechnung`, `-beweis`, `-verleumder`, `-tasche-weg`, `-bett`, `-klima`, `-schuhe`, `-alphabet`, `-fehlt`, `-schwer`. Ereignis `gegner-suche` (nur selbst ausgelöst).
- Merker `gegner-zimmer` (Ort `@gegner-zimmer`), Zähler `gegner-einbruch`, `gegner-meldung`. `s.akte` der letzten drei Urlaubstage entscheidet, welche Meldung über einen stimmt.

## Online-Art `ibiza-gegner`

Nachricht `{ a, i, l, m, … }`: nur Nummern in feste Listen (`tafeln.js`, nur anhängen) und Kennungen. `i` = Sekunde der Tat, steigt je Absender: Wiederholungen
zählen nicht. Tageslimit je Spieler (`GRENZE`): bruch 3, unter 3, meld 2, ueber 4, frieden 4, tasche 10. Fach: höchstens 6 Leute, 10 Nachrichten je Postfach. Eigene
Taten warten im Ausgang, bis sie im Fach stehen (alle 90 s, höchstens sechsmal). Anwesenheit einmal in 20 Stunden, bei neuem Kerbholz frühestens nach 3.

## Notausgang in `js/ibiza/kern.js` (3 Blöcke)

- `einlass: [Bedingung …]` an einem Ort: Wer eine erfüllt, kommt trotz `zugang` hinein (Merge in `installPaket`, Prüfung in `zugang`).
- `tag: […]` in `anhang`: Planeinträge für eine fremde Figur, die vorgehen, solange ihr `wenn` gilt.

## Ausprobieren

`__welt.stelle({ gib: { 'gegner-heft': 1, 'gegner-loeffel': 1, 'gegner-karte': 1, dosenbier: 6 } })`, dann das Heft in der Tasche aufschlagen („Was kann ich anstellen?“,
„Zum Zimmer gehen“). Handtasche: `__welt.stelle({ zeit: '15:10' })`, Hildegard ansprechen. Krämers sofort ziehen lassen (nach dem ersten Blick ins Heft): `__welt.stand.pakete.gegner.ki.ab = 1`
(`ki.n` 0 bis 4 = Einbruch, Meldung, Handtasche, Diebstahl, Unterschieben). Zwei Spieler nur in `test/ibiza-welt/gegner-zwei.test.mjs` (Attrappe), nie im echten Topic.

## Ausgedacht

Beschwerdekasten, Gepäckwagen, Suchzettel, Vorlegelöffel, die Nachbarn in 3104, dass Krämers in 9110 wohnen, die Einrichtung der fremden Zimmer. Verstecke und Übergabeorte sind echte Orte der Anlage.
