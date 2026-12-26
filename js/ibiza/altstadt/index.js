// Ibiza-Welt, Paket „altstadt“ (Runde vom 26.12.2026): Dalt Vila vom Tor bis zur Burg. Der Weg hinauf (weg.js), Bollwerke mit Kanonen, Aussicht und
// Sonnenuntergang (bollwerk.js), Kathedrale mit Turm und Glocke (kathedrale.js), Museum und Burg (museum.js), Stadtführung (fuehrung.js), Bewohner, Katzen
// und Fotomotive (leute.js). Bausteine: docs/ibiza-welt.md, Übergabe: docs/ibiza/altstadt.md.
import { fuege } from '../strand/hilfe.js';
import { A, DV, WEGE, FOTOS, BOLLWERKE, clean, mein, raeume } from './hilfe.js';
import weg, { minute, ort, TABELLE } from './weg.js';
import bollwerk, { tag as kanonenTag } from './bollwerk.js';
import kathedrale, { tag as kerzenTag } from './kathedrale.js';
import museum from './museum.js';
import fuehrung from './fuehrung.js';
import leute from './leute.js';

const TEILE = [weg, bollwerk, kathedrale, museum, fuehrung, leute];
export default {
  ...fuege('altstadt', ...TEILE), clean, wege: TABELLE,
  // was in Funktionen vergeben wird (liest der Rahmen nicht; so sieht die Pflichtprüfung, woher Dinge und Einträge kommen)
  daten: [{ gib: { [A('ruestung')]: 1 }, zustand: { [A('im-turm')]: 90, [A('eingestiegen')]: 120, [A('durch-zaun')]: 60 }, sammle: { [WEGE]: TABELLE.map(z => A(`w-${z.id}`)), [FOTOS]: [A('m-sonne')], [DV]: [...BOLLWERKE, 'es-revelli', 'tor-taules', 'tor-nou', 'turm', 'burg', 'fuehrung'].map(d => A(`d-${d}`)) } }],
  on: {
    minute(k) { mein(k); raeume(k); minute(k); },
    ort,
    tag(k) { kanonenTag(k); kerzenTag(k); },
  },
};
