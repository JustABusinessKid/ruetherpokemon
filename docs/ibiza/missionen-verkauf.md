# Ibiza-Welt, Paket „missionen“, Gruppe „verkauf“: Übergabe

> **Zusammengeführt:** Stellen, Haken (`mission.regie`), Merker und offene Punkte stehen aktuell in `docs/ibiza-welt.md`, Abschnitt „Missionen“. Dieser Text beschreibt den Stand davor.

Zwei Missionen, jede mit eigener Mechanik statt neuer Karten für alte Regeln. Dateien: `js/ibiza/missionen/verkauf.js` (Startpunkte,
Folgen in der Welt), `js/ibiza/missionen/verkauf/strand.js`, `js/ibiza/missionen/verkauf/boutique.js`, Grafik
`art/ibiza-welt/missionen/verkauf/` (`zeichnen.py`), CSS-Regel `.q-regel` in `css/ibiza/missionen.css`, Tests
`test/ibiza-welt/missionen-verkauf-{strand,boutique,faehigkeiten,welt}.test.mjs`.

## „Strandverkauf“ (`missionen-strandverkauf`, `iw-strandverkauf`, Micha solo)
- **Ort:** Außenkarte, Strand vor dem Portofino. Bollerwagen in der Nische hinter den Büschen (67/163), Gäste auf den Handtüchern der Karte.
- **Mechanik:** Zwölf Gäste, je Runde neu verteilt: kauft, petzt, bringt zurück. Ansprechen verrät es (je Gast drei eigene Sätze), danach
  steht es an der Figur. Die Streife sieht nur getragene Wallets; „Eingraben“ versteckt sie überall im Sand, die Strandmuschel sicher.
  Petzen rufen die Streife, wenn Ware länger als 1,6 s in ihrem Kreis ist (Eis macht still). Wer reklamiert, läuft Micha nach: erwischt =
  Verkauf rückgängig (beim nächsten Mal behält er sie), Christian = berät ihn für immer, 40 s abgehängt = Frist vorbei. Engländer kaufen
  drei auf einmal nach einem Dosenbier und singen danach auf Wunsch (lockt die Streife). Hildegard hält auf und verkauft einmal selbst eine.
- **Ende:** 10 von 18 verkauft. Verloren bei 10 Minuten oder wenn der Rest nicht mehr reicht (dritte volle Beschlagnahme).
- **Varianten:** `mittag` (zwei Streifen, 5 Käufer, 3 Petzen, 4 Reklamationen), `siesta` (eine Streife, Gäste im Schatten, 4/3/5, ein
  Sondengänger gräbt Vergrabenes aus).
- **Fähigkeiten hier:** Hardware-Wallet-Umbau zieht eine Wallet aus dem Lager direkt in die Hand (Stufe 3: zwei; 25 s), weil es am Strand
  weder Tresor noch Drohne gibt. Controller 6 s flach / 26 s Abklingzeit, Vibration 4 s / 16 s: Luft, aber keine Dauersperre der Streife.

## „Unlimited Credits“ (`missionen-credits`, `iw-credits`, Ramona solo)
- **Ort:** Karte `shop`. Bewusst nur dieser Raum: `shop-wi` hat denselben Grundriss, die Lobby keine Regale; die Enge ist die Mechanik.
- **Kern:** die Tütenschlange. Jeder Kauf hängt eine Tüte an den Zug (jede bremst). Kundschaft bleibt 1,3 s davor stehen, dann stolpert
  sie: alles ab dieser Tüte zurück ins Regal, Chaos steigt. Durch den eigenen Zug geht es nur mit zweitem Tipp. Laufwege sind gepunktet.
- **Abschnitte** (`variant.plan`, je Abschnitt eine eigene Regel, `art`):
  - `ziehen`: Regale leerkaufen, Abgabe bei Christian oder Viktor. Ab sechs Tüten auf einmal sinkt das Chaos.
  - `sortiert` (nur `vormittag`): Christian nimmt nur Rosa, Viktor nur Türkis, beide nur vom Ende des Zugs. Die Reihenfolge beim Kaufen zählt.
  - `fuehrung` (nur `bus`): acht Touristen hängen sich an den Zug (oder an Ramona) und müssen zu Christian in den Bus. Sieht die
    Reiseleiterin sie, pfeift sie alle zurück. Viktor nimmt keine Touristen.
  - `lasso`: Der Zug ist jetzt ein Seil und bleibt dran (höchstens 18). Mit acht Tüten einen Ständer antippen = einmal rum = gekauft; zwei auf
    einmal senkt das Chaos. Wer in der Schlinge steht, sitzt fest. Stolperer reißen nur drei Tüten heraus. In `bus` gehört auch die
    Reiseleiterin auf den Bon: antippen, wenn sie stehen bleibt (`fang`).
  - `laden` (Schluss): 15 Tüten einmal um die Kasse, dann 7 s stillhalten, bis der Bon gedruckt ist. Reißt die Schleife oder spricht jemand
    Ramona an, reißt der Bon.
- **Varianten:** `vormittag` „Maita war zuerst da“ (Maita jagt das Zugende: in Bewegung bleiben, sortieren), `bus` „Der Reisebus steht
  draußen“ (keine Maita: Blickfeld der Reiseleiterin lesen, Touristen vorbeischleusen).
- **Ende:** 27 (`vormittag`) bzw. 32 (`bus`) Schritte. Verloren bei vollem Chaos (Hausverbot) oder nach 12 Minuten.
- **Fähigkeiten hier:** `mms` 8 s / 26 s, `credits` 12 s / 32 s, `horde` 9 s. Wer bestochen, satt oder benommen ist, stolpert nicht.
- **Stellschrauben:** `ZUG` in `boutique.js`. Bot über 8 Seeds je Variante: aufmerksam 15 von 16 geschafft, blind 6 von 16.
- **Anzeige:** Start mit `zoomGenau: 0.75` (375 px: etwa zwei Drittel der Ladenbreite), Aufgabe oben in der Leiste wechselt je Abschnitt.

## Merker und Folgen
- Bedingung `mission: 'missionen-strandverkauf'` / `'missionen-credits'`. Merker: `missionen-wallets` (Zahl, +10 je Erfolg),
  `missionen-boutique` (true). Gedächtnis: `familie-micha.wallets`, `familie-ramona.laden`, `familie-maita.taschen`.
- Ruf: Strandverkauf englaender +3, familie +2, personal −2; Unlimited Credits personal +3, kraemer −2, familie +1.
- Danach in der Welt: ein Kunde mit PS3 reklamiert einmal täglich am Strand (`missionen-reklamation`; gibt das Ding `missionen-wallet`),
  in der Boutique steht das Schild der Inhaberin (`missionen-inhaberin`: Tageskasse, Feierabend, je einmal täglich).

## Notausgang (`ibiza:missionen`)
- `js/quest/engine.js`, zwei Blöcke und markierte Einzeiler: `mission.regeln` = eigene Regeln einer Mission an festen Stellen
  (`start`, `schritt`, `befehl`, `kosten`, `weg`, `darf`, `fertig`, `gestellt`, `gegner`, `faehigkeit`, `ziel` mit `objective.type: 'regel'`), `E` = Werkzeuge der
  Engine. Dazu Gegner-Eigenschaft `blind: true` und `confiscate: '<sache>'` (sieht nur diese Sache). `mission.faehigkeiten` = Werte und
  Texte einzelner Fähigkeiten nur für diese Mission (gilt in Engine und Anzeige).
- `js/quest/view.js`, ein Block und markierte Einzeiler: `mission.bild` (`objekt`, `boden`, `oben`, `ereignis`, `leiste`, `knopf`, `tippbar`,
  `bilder`, `gesichter`, `auftrag` = Aufgabentext, `sofort` = Fähigkeiten ohne Zielwahl, `gegnerTipp` = Tipp auf eine Figur als Befehl),
  dazu `mission.zoomGenau` (Startzoom ohne Rundung).
- Ohne `regeln`/`bild` bleibt alles, wie es war (Test „Engine-Einhängepunkte“). Eingetragen in `test/ibiza-welt/rahmen.test.mjs`.

## Nachtrag 23.12.2026

`intro` und `hint` stehen nicht mehr an der Mission, sondern mit den Regeln (`tipps`) in `js/ibiza/missionen/briefing.js` (nur ein eigenes `intro` je Variante bleibt in `over`).
Beschreibung: `docs/ibiza-welt.md`, Abschnitt „Missionen“.

## Nachtrag 23.12.2026: Verständlich

Führung aller Missionen: `missionen-fuehrung.md`. Geänderte Regeln (gehen den Angaben oben vor):

- **Strandverkauf:** Lager 21, Micha trägt fünf, der Bollerwagen steht am Strand. `mittag` hat eine Streife, der Sondengänger gräbt eine Wallet auf einmal aus.
- **Unlimited Credits:** 15 Minuten statt 12. Bei Chaos über 40 % führt die Spur schon nach zwei Tüten zur Abgabe. In den Seil-Abschnitten werden Ständer gezeigt, an denen gerade keiner läuft.
  `bus`: keine Kundin mehr, die Reiseleiterin steht 25 s und geht dann. `vormittag`: Am Schluss ist die Verkäuferin hinten.
