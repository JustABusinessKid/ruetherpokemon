# Paket dach: die Dachlandschaft des ganzen Resorts (Punkt 42)

Eine eigene, gebackene Karte `dach` über dem Hotel: dieselben Felder wie `out` (224 × 224, 2,5 m je Feld), unter freiem Himmel. Begehbar sind die Dächer und was sie
verbindet. Der Boden liegt abgedunkelt darunter, mit Schlagschatten und den Hauswänden, die nach unten wegfallen.

## Dateien

| Datei | Inhalt |
|---|---|
| `tools/ibiza/dach.py` | Backstraße: Boden aus `art/ibiza/` (abgedunkelt), Dächer aus `scene.py`/`buildings.py` (Umrisse, Geschosse), Solar, Terrassen und Glas aus `roofmat` und `features.ROOF_GLASS`, Stege, Leitern, alle Dinge, Feldraster, Orte, `plan.gen.js` |
| `tools/ibiza/dach_bild.py` | Dachhaut je Bauart (Kies, Bitumen, weiße Bahn, Stehfalzblech, Ziegel mit First, Holz, bunte Bahnen) und rund 30 Dinge (Klimageräte, Hauben, Oberlichter mit dem Raum darunter, Antennen, Schüsseln, Tanks, Dachhaus, Taubenschlag, Leuchtschrift von hinten, Funkmast, Seilrutsche, Werkbank, Wäsche …) |
| `art/ibiza/in-dach/` | gebackene Karte, 3 Stufen |
| `js/quest/karten/dach.gen.js`, `js/ibiza/orte/dach.gen.js` | Karte und Orte (über `tools/ibiza/zusatz.py`) |
| `js/ibiza/dach/plan.gen.js` | erzeugt: alle Felder, an denen das Paket etwas tut (`PLAN.auf`, `stege`, `fest`, `stellen`, `balkon`, `fund`, `daecher`, `rand`, `start`, `seil`, `pool`) |
| `js/ibiza/dach/wege.js` | hinauf, hinunter, hinüber, hinein |
| `js/ibiza/dach/oben.js` | Regeln oben, Ausblicke, Manolo, Personal, Tiere, Funde, Sterne, Funk, Sammlung, Fotomotive |
| `js/ibiza/dach/hilfe.js` | Felder, eigener Stand (`k.s.pakete.dach`), Fallen, Aussicht beim Springen |
| `art/ibiza-welt/dach/alles.py` | 7 PNG (Möwe, Taube, Katze, Schlüssel, Dreizehner, Fernglas, Feder) |
| `test/ibiza-welt/dach-{wege,oben}.test.mjs` | 20 Tests, dazu der Stub-Test |

Stand der Karte: 3.328 begehbare Felder auf 23 Dächern, 22 Leitern und Feuertreppen, 7 Stege, 29 feste Dinge, rund 570 Dinge insgesamt; gebacken 10,6 MB.

Neu backen: `python tools/ibiza/dach.py all` (rund 5 Minuten; `schnell` packt schwächer). Kontrollbilder: `python tools/ibiza/dach.py 56,40,30,30,1,bild.png,raster` (Felder, Zoom, Datei; `raster` zeigt die begehbaren Felder).
Nach einem neuen Backen der Hotelkarte oder geänderten Gebäuden die Karte `dach` neu backen: Sie liest `art/ibiza/base-0-*`, `top-0-*` und das Feldraster von `out`.

## Die Karte

- **Felder:** `.` Kies und Dachbahn · `:` Blech (mittags heiß) · `,` Ziegel am Rand (bei Regen glatt; der First ist nicht begehbar) · `_` Terrasse · `=` Steg · `H` alles andere (Abgrund, Geräte, Glas, Solar). Der Abgrund versperrt die Sicht nicht.
- **Inseln:** Haupthaus + Flügel 2000 (Rohrbrücke) · Kongress + Lagerhaus (Planke) + Flügel 4000 (Kabelsteg) · White Island + 6000 (Planke) + 9000 (Kabelsteg) · Zentropia + Wirtschaftshof + Fitnessraum (Planke) + Küchentrakt + La Doña · Schuppen + Kinderclub (Planke) · einzeln: 3000, 5000, Portofino, Beachouse, Tanit, Nassau, Nebenhaus White Island.
- **Kulisse ohne Betreten:** Flachbauten am Kinderclub, Schuppen White Island (unter 30 Feldern gelten Flecken im Spiel als zu; die Backstraße schließt sie und meldet es), das Nachbarhotel.
- **Orte:** `dach` (ganze Karte), `dach.<dach>` je Dach (`haupthaus`, `fluegel-2000` … `fluegel-9000`, `kongress`, `lager`, `portofino`, `beachouse`, `white-island`, `wi-nebenhaus`, `nassau`, `tanit`, `zentropia`, `dona-palazzo`, `gym`, `kinderclub`, `wirtschaftshof`, `kuechentrakt`, `schuppen`), dazu `dach.schacht`, `dach.manolo`, `dach.pause-3000`, `-2000`, `-wi`, `dach.katze`, `dach.sterne`, `dach.sterne-wi`. Art `dach`, Merkmale `dach`, Dachhaut, `hoch` ab drei Geschossen. Stellen: `geraet` (klimageraet, lueftung, oberlicht, schuessel, tank, funk), `aussicht`, `moewe`, `liege`, `treff`, `gecko` (Lampe an den Dachhäusern und bei Manolo).

## Hinauf, hinunter, hinüber, hinein

| Was | Punkte | Regel |
|---|---|---|
| 22 Leitern und Feuertreppen | unten `dach-hoch-<id>` (Karte `out`), oben `dach-runter-<id>` | hinauf ist eine Tat (5), wenn es einer sieht; die Steigleiter am Lieferhof braucht `dach-schluessel` oder den Generalschlüssel |
| Dachhaus Lobby | `dach-haus-lobby` ↔ `dach-bruestung` (auf `dach-lobby`) | frei in beide Richtungen: So hängt die alte Karte an |
| Dachhäuser 3000, 4000, 7000, 8000 | innen `dach-treppe-<n>` (Halle des Flügels), oben `dach-haus-<n>` | von innen 10:00–11:30 (Manolo lüftet) oder mit Schlüssel; wer hinaufgeht, klemmt einen Keil (heute geht die Tür dann auch von außen) |
| Balkone (`fahrt`) | am letzten Balkon jedes Flügels „Hinauf aufs Dach“, oben `dach-balkon-<flügel>` | Würfel wie beim Klettern |
| Stege | begehbar; `dach-steg-<id>` sagt, was es ist | bei Sturm rutscht man ab |
| Sprünge, Seil, Regenrinne | `dach-ueber-<stelle>` | Würfel je Rüther (Micha gut, Hildegard vorsichtig), nachts und bei Wind schwerer; Viktor springt nicht; schief = Busch am Fuß des nächsten Aufgangs (`faellt`, gilt auch für Sturm und nasse Ziegel) |
| Sprung in den Pool | `dach-poolsprung` (Flügel 2000) | nass, Wertung, Tat 12 mit Zeugen, Ruf Engländer +3, danach `dach-schild` am Becken |
| Seilrutsche der Animation | `dach-seilrutsche` (Haupthaus → The Stage) | Tat 8, außer als Animateur verkleidet; während der Show: Applaus |
| Lüftungshauben | `dach-haube-lobby`, `-kongress`, `-zentropia`, `-gym`, `-wi` | staubig; nicht mit Viktor, nicht pappsatt; in einen geschlossenen Raum ist es Einbruch (15) und kostet keine Zeit (`kriecht`): Der Zeitraffer liefe nach der Ankunft ab und verbrauchte die drei Minuten, die der Ladenschluss (`weltlauf/schluss.js`) einem drinnen lässt |
| Oberlichter | `dach-oberlicht-lasal`, `-xtra`, `-kongress`, `-palazzo`, `-prunera` | hineinschauen gibt `dach-ueberblick`; einsteigen mit Würfel, nachts Einbruch (20) |
| Schacht | `dach-schacht` → `tunnel.schacht-lobby`, sonst `personal.gang` | Ort für den Rückweg: `dach.schacht`. Wer hinuntersteigt, kennt unten den Ausgang `lobby` und lässt das Gitter offen (`lerne`, `lassAuf` aus `tunnel/hilfe.js`): Zurück geht es an `tunnel-aus-lobby` ohne Hindernis |

Alle Auf- und Abgänge haben `jagd: true`. Wer auf der Flucht hinaufsteigt, ist die Verfolger los; an diesem Aufgang wartet 25 Urlaubsminuten lang einer (`k.s.pakete.dach.sucht`). Dort hinunter startet die Jagd neu, jeder andere Abgang ist frei.

## Oben

- **Gesehen:** Nur am Rand (`PLAN.rand`), nur bei Tag, je mehr Leute unten am Ort sind, desto eher. Tat „Auf dem Dach herumgelaufen“ (6, mit Zeuge), Zustand `dach-gesehen`. Kittel und Warnweste schützen.
- **Manolo** (`dach-manolo`, Haustechniker, erfunden) sitzt 8:30 bis 19:30 oben, dreht Runden über Haupthaus und Flügel 2000 und stellt Fremde (Wache `dach-revier`): Ausrede, Dosenbier oder Abgang. Sein Dreizehner liegt auf dem Flügel 2000 (`dach-dreizehner`); wer ihn bringt, bekommt `dach-schluessel` und `dach-weste` (Merkmal `kittel`).
- **Hitze:** 12:00 bis 16:30 Sonne +8 auf der ganzen Karte, auf Blech ohne Schuhe `dach-sohlen`. **Sturm** (`chaos-sturm` oder Wind 3): auf Stegen und am Rand rutscht man ab, Sprünge, Poolsprung und Seilrutsche gehen nicht. **Regen:** auf Ziegeln rutscht man ab. **Nacht:** Springen schwerer, Funde unsichtbar, dafür Sterne (`dach-sterne`) und der Funk am Mast (`dach-funk`).
- **Ausblicke** `dach-blick-<ort>` (neun Stück): Zahl der Leute unten (`k.zaehle`), Standort der Security aus ihrem Tagesplan, mit `dach-fernglas` die Namen der Familie. Jeder gibt den Zustand `dach-ueberblick` (`blick: 0.8`).
- **Sammlung** `dach-ueber` „Über den Dächern“: je Dach ein Eintrag (beim Betreten oder an der Messingmarke `dach-marke-<dach>`), dazu 13 besondere und drei Fotos (Punkte `dach-foto-schrift`, `-pool`, `-nacht`, nur mit der Kamera von `entdecken` in der Hand). Ins Album `entdecken-fotos` hängen sie nicht: Dessen Test zählt die Motive genau.

## Kennungen für andere Pakete

- Wissen von oben: Zustand `dach-ueberblick` (aktiv = Die Gruppe weiß, wo wer steht). Für Einbruch und Wetten: `{ zustand: 'dach-ueberblick' }`.
- Hinbringen: `versetze: { ort: 'dach.schacht' }` (aus dem Tunnel), `{ ort: 'dach.<dach>' }`, `{ karte: 'dach', at: PLAN.start }`.
- Dinge: `dach-schluessel`, `dach-weste` (Kittel), `dach-dreizehner`, `dach-fernglas`, `dach-ball`, `dach-feder`. Zähler: `dach-hinauf`, `dach-hinunter`, `dach-gesprungen`, `dach-gefallen`, `dach-gerutscht` (nasse Ziegel, Sturm), `dach-poolsprung`, `dach-seilrutsche`, `dach-eingestiegen`, `dach-schacht`, `dach-ausblick`, `dach-gefunden`, `dach-gefunkt`.
- Figuren: `dach-manolo`, `dach-loli`, `dach-vicente`, `dach-maribel` (Pause; Merkmal `pause`, kein `personal`: Sie verpetzen niemanden), `dach-moewen`, `dach-moewen-wi`, `dach-tauben`, `dach-katze`.

## Geändert außerhalb des Pakets

- `js/ibiza/fahrt/klettern.js` (laut Auftrag erlaubt): Option „Hinauf aufs Dach“ am letzten Balkon jedes Flügels, Export `vomDach(k, nr)`.
- `js/ibiza/index.js`: Importzeile und eine Zeile `PAKETE.splice(…)`.
- `js/quest/karten/index.js`, `js/ibiza/orte/index.js`: je zwei Zeilen (von `zusatz.py`).

Kein Notausgang-Block.

## Ausprobieren

`?debug=1&slot=7`, dann in der Konsole:

```js
__welt.versetze({ karte: 'dach', at: [70, 59] })            // vor dem Dachhaus der Lobby
__welt.stelle({ zeit: '13:00' }); __welt.punkt('dach-seilrutsche'); __welt.punkt('dach-poolsprung'); __welt.punkt('dach-schacht')
__welt.stelle({ zeit: '23:00' }); __welt.punkt('dach-funk'); __welt.punkt('dach-sterne')
__welt.sprich('dach-manolo'); __welt.stelle({ gib: { 'dach-dreizehner': 1 } })
__welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); __welt.punkt('dach-hoch-treppe-2000')     // auf der Karte out
```

## Erfunden

Alles auf den Dächern außer dem, was das Luftbild zeigt (Umrisse, Solarfelder, weiße Terrassen, Glasdächer, Ziegelflächen): Stege, Leitern, Feuertreppen, Dachhäuser, Schacht, Hauben, Oberlichter und ihre Lage, Tanks, Antennen, Taubenschlag, Funkmast, Seilrutsche, die Leuchtschrift, Manolo mit Werkbank, Loli, Vicente, Maribel, die Katze, das „Lagerhaus am Kreisel“, „Küchentrakt“, „Schuppenzeile“ und „Wirtschaftshof“ als Namen der kleinen Bauten, alle Texte und Zahlen.

## Geprüft

- `node --test test/ibiza-welt/dach-*.test.mjs` (21 Tests), dazu `zusatzkarten`, `fahrt-*`, `entdecken-fotos`, `entdecken-orte`, `figuren`, `probe`, `kette`, `test/ibiza.test.mjs`: grün.
- Im Firefox (Handybreite, zwei Durchläufe, keine Fehler in der Seite): Start am Dachhaus, Leuchtschrift mit Blatt, Manolo (stellt die Gruppe von sich aus), Rohrbrücke, Kante und Sprung in den Pool, Feuertreppe hinauf, Oberlicht, Taubenschlag, Terrasse mit Loli, Seilrutsche bis zur Bühne, Regen auf dem Ziegeldach, Nacht am Funkmast, Sterne schauen (die Gruppe liegt), eigener Plan, Schacht bis in den Personalgang.
- Kontrollbilder der Backstraße in vier Runden angesehen (ganze Karte, Haupthaus, Nordgruppe, White Island, Strandclubs, Kongress, Flügel 2000, 3000, 4000).

## Offen und ungeprüft

- **`test/ibiza-welt/rahmen.test.mjs`, erster Test** (feste Paketliste) schlägt an, bis beim Zusammenführen `dach` in `NAMEN`, in `index.html` (`css/ibiza/dach.css`) und in `sw.js` steht. Das dürfen Pakete nicht selbst.
- Das Bild ist ein Standbild: Wäsche und Seil bewegen sich nicht, die Leuchtschrift leuchtet nachts nicht eigens (keine eigene Bildschicht).
- „Leicht verkleinert“ entsteht aus Abdunklung, Schatten, Wänden und einem kleinen Überstand der Dächer, nicht aus echter Verkleinerung des Bodens (sonst läge der Pool nicht mehr unter der Kante).
- Wer von unten hochsieht, wird aus der Zahl der Figuren am Ort darunter gerechnet (`k.zaehle`), nicht aus Blickrichtungen. Statisten der Kulisse zählen nicht mit.
- Sprünge gibt es nur an zwei schmalen Lücken (Gasse am Il Palazzo, Lichtschacht White Island), dazu Seil und Regenrinne: Die Flügel des Palace stehen 15 m und mehr auseinander.
- Nicht im Browser gesehen: Sturm (nur im Test), Lüftungshauben, Dachhäuser der Flügel, Balkon ↔ Dach, Fundstücke, Nester, Katze, die Dächer von Portofino, Beachouse, Tanit, Lagerhaus, Nebenhaus, Flügel 5000, 6000, 9000 aus der Nähe. Nicht am Handy geprüft. Töne nicht gehört.
- Verfolger „suchen an den Ausgängen“ ist ein Merker mit Frist am benutzten Aufgang, keine Figur, die dort sichtbar steht.
- Die Karte ist 10,6 MB groß (verlustfrei). Kleiner ginge nur mit weniger Stufen oder gröberem Boden.
- Leitern und Feuertreppen sind nur auf der Karte `dach` gezeichnet. Unten auf `out` steht an ihrem Fuß nur das Zeichen mit Namen (die Hotelkarte backt ein anderes Werkzeug). Korrektur 26.12.: Der Fuß jeder Leiter liegt mindestens vier Felder (größere Achse) von jeder Tür der Karte `out` und nicht am Wasser (`fusspunkt`, `TUER_FERN` in `tools/ibiza/dach.py`): Ein Tipp auf eine Fassade sucht 2,4 Felder weit nach einer Stelle und traf neben der Tür die Leiter. Acht Fußpunkte versetzt (Haupthaus, Beachouse, Tanit, Nassau, Zentropia, Wirtschaftshof, Feuertreppen 6000 und 8000); der am Nassau hat einen festen Anker östlich des Vordachs (`FUSS`), das Raster kennt keine Vordächer. Am Zentropia und an der Feuertreppe 8000 ist die nächste freie Wand die des Nachbarhauses. `python tools/ibiza/dach.py boden` schreibt nur die Fußpunkte in `plan.gen.js` neu, ohne zu backen (das Bild hängt nicht an ihnen).
- In einem geschlossenen Haus setzt der Ladenschluss die Gruppe nach drei Urlaubsminuten vor die Tür (Paket `weltlauf`), auch nach dem Einstieg von oben. Wer bleiben will, muss sich dort verstecken.

## Abnahme am 26.12.2026 (zusammengeführter Stand)

Korrektur danach: Sammlung „Über den Dächern“ hat den Eintrag `dach-u-flucht` („Sie klettern nicht“), den `entkommen()` vergibt (`wege.js`, als Daten in `daten`).

Im Firefox gespielt (Handybreite, keine Fehler in der Seite): alle 22 Leitern und Feuertreppen hinunter und hinauf, Dachhaus Lobby ↔ `dach-lobby`, die vier Treppenhäuser (zu, offen beim Lüften, Keil), von allen acht Flügeln hinunter auf den Balkon und von sechs wieder hinauf (die übrigen Versuche endeten nach dem Würfel im Busch), fünf Hauben, fünf Oberlichter, sieben Stege, acht Sprungstellen, Poolsprung mit Schild, Seilrutsche, Schacht in den Tunnel und zurück, Flucht bei einer Jagd, Manolo, Funde, Sammlung, eigener Plan; Tag, Mittag, Nacht, Regen (Ziegel am Tanit) und Sturm (Rohrbrücke). Bildrate: 60 Bilder je Sekunde bei Tag, Nacht, Regen und Sturm, im Stehen und im Gehen, auch ganz herausgezoomt (gleich nach dem Herauszoomen kurz 52, solange Bildstücke laden).

Behoben: Gitter am Tunnelausgang klemmte direkt nach dem Abstieg vom Dach; Fallen vom Seil am Südende des Haupthauses endete 110 Meter weiter im bewachten Lieferhof; Hauben und Oberlichter nannten den Raum ohne Haus („Darunter liegt: Kraft“); der Einstieg in ein geschlossenes Haus endete sofort vor der Tür.
