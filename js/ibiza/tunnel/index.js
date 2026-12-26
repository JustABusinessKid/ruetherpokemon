// Ibiza-Welt, Paket „tunnel“ (Punkt 42): der Versorgungstunnel unter dem Resort. Alles ausgedacht.
// hilfe.js Kennungen, Spielstand, Stellen, Licht · ausgaenge.js dreizehn Ein- und Ausgänge mit Hindernis, Flucht · unten.js Räume, Hebel, Lager, Leute, Sammlung · bild.js Dunkelheit und Wasser
// Karte: tools/ibiza/tunnel.py → js/quest/karten/tunnel.gen.js, js/ibiza/orte/tunnel.gen.js, art/ibiza/in-tunnel/. Übergabe: docs/ibiza/tunnel.md
import { clean } from './hilfe.js';
import * as aus from './ausgaenge.js';
import * as unten from './unten.js';

export default {
  id: 'tunnel', clean, gehoert: unten.gehoert,
  punkte: [...aus.punkte, ...unten.punkte], figuren: unten.figuren, wachen: unten.wachen, orte: unten.orte, dinge: unten.dinge, zustaende: unten.zustaende, aktivitaeten: unten.aktivitaeten,
  ereignisse: unten.ereignisse, sammlungen: unten.sammlungen, sprueche: unten.sprueche, daten: [aus.daten, unten.daten], on: unten.on,
};
