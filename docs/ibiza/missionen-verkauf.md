# Ibiza-Welt, Paket „missionen“, Gruppe „verkauf“: Übergabe

Zwei Missionen, jede mit eigener Mechanik statt neuer Karten für alte Regeln. Dateien: `js/ibiza/missionen/verkauf.js` (Startpunkte,
Folgen in der Welt), `js/ibiza/missionen/verkauf/strand.js`, `js/ibiza/missionen/verkauf/boutique.js`, Grafik
`art/ibiza-welt/missionen/verkauf/` (`zeichnen.py`), CSS-Regel `.q-regel` in `css/ibiza/missionen.css`, Tests
`test/ibiza-welt/missionen-verkauf-{strand,boutique,welt}.test.mjs`.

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

## „Unlimited Credits“ (`missionen-credits`, `iw-credits`, Ramona solo)
- **Ort:** Karte `shop`. Bewusst nur dieser Raum: `shop-wi` hat denselben Grundriss, die Lobby keine Regale; die Enge ist die Mechanik.
- **Mechanik:** die Tütenschlange. Jeder Kauf hängt eine Tüte an den Zug (höchstens 12, jede bremst). Kundschaft bleibt 1,3 s davor stehen,
  dann stolpert sie: alles ab dieser Tüte zurück ins Regal, Chaos steigt. Durch den eigenen Zug geht es nur mit zweitem Tipp. Abgabe bei
  Christian (Haupttür) oder Viktor (linke Tür), danach ist der eine Weile unterwegs; ab sechs Tüten sinkt das Chaos. Maita jagt die letzte
  Tüte, der Spiegel lenkt sie ab, die Durchsage lockt alle zur Kasse. Laufwege sind gepunktet zu sehen.
- **Ende:** drei Lieferungen (8, 12, 24 Tüten), dann die Kasse. Verloren bei vollem Chaos (Hausverbot) oder nach 10 Minuten.
- **Varianten:** `vormittag` (Maita ab Lieferung 2, Reisegruppe ab 3), `bus` (Reisegruppe von Anfang an, Maita ab 3).

## Merker und Folgen
- Bedingung `mission: 'missionen-strandverkauf'` / `'missionen-credits'`. Merker: `missionen-wallets` (Zahl, +10 je Erfolg),
  `missionen-boutique` (true). Gedächtnis: `familie-micha.wallets`, `familie-ramona.laden`, `familie-maita.taschen`.
- Ruf: Strandverkauf englaender +3, familie +2, personal −2; Unlimited Credits personal +3, kraemer −2, familie +1.
- Danach in der Welt: ein Kunde mit PS3 reklamiert einmal täglich am Strand (`missionen-reklamation`; gibt das Ding `missionen-wallet`),
  in der Boutique steht das Schild der Inhaberin (`missionen-inhaberin`: Tageskasse, Feierabend, je einmal täglich).

## Notausgang (`ibiza:missionen`)
- `js/quest/engine.js`, zwei Blöcke und markierte Einzeiler: `mission.regeln` = eigene Regeln einer Mission an festen Stellen
  (`start`, `schritt`, `befehl`, `kosten`, `weg`, `darf`, `fertig`, `gestellt`, `gegner`, `ziel` mit `objective.type: 'regel'`), `E` = Werkzeuge der
  Engine. Dazu Gegner-Eigenschaft `blind: true` und `confiscate: '<sache>'` (sieht nur diese Sache).
- `js/quest/view.js`, ein Block und markierte Einzeiler: `mission.bild` (`objekt`, `boden`, `oben`, `ereignis`, `leiste`, `knopf`, `tippbar`,
  `bilder`, `gesichter`).
- Ohne `regeln`/`bild` bleibt alles, wie es war (Test „Engine-Einhängepunkte“). Eingetragen in `test/ibiza-welt/rahmen.test.mjs`.
