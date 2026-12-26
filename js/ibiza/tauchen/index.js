// Ibiza-Welt, Paket „tauchen“ (Punkt 42): unter Wasser. Abtauchen überall, wo man schwimmt (Meer und die drei großen Becken), Luft je Rüther, die Karte „meer“
// (lagegleich zu „out“: Meeresgrund, Becken von unten, Grotte), unter Bojenleine und Trennleine durch, Fundsachen, Wrack, Krake, Schmugglerkiste, Beute unterm Boot.
// tauchen.js Kern (ab, auf, Luft, Regeln, Knöpfe) · grund.js Meer und Grotte · becken.js Becken und Brunnen · zeug.js Ausrüstung, Sammlung, „Man hört“ ·
// bild.js Bildschicht · lage.gen.js Stellen der Karte (tools/ibiza/meer.py). Übergabe: docs/ibiza/tauchen.md
import * as kern from './tauchen.js';
import * as grund from './grund.js';
import * as becken from './becken.js';
import * as zeug from './zeug.js';
import { zustaende as bildZustaende } from './bild.js';

const TEILE = [kern, grund, becken, zeug], liste = n => TEILE.flatMap(t => t[n] || []), tab = n => Object.assign({}, ...TEILE.map(t => t[n] || {}));
const haken = n => (k, x) => { for (const t of TEILE) t.on?.[n]?.(k, x); };
export default {
  id: 'tauchen', clean: kern.clean,
  punkte: liste('punkte'), knoepfe: liste('knoepfe'), ereignisse: liste('ereignisse'), anhang: liste('anhang'), sprueche: liste('sprueche'), daten: liste('daten'),
  dinge: tab('dinge'), groessen: tab('groessen'), zustaende: { ...tab('zustaende'), ...bildZustaende }, sammlungen: tab('sammlungen'),
  gehoert: zeug.gehoert, on: { tag: haken('tag'), minute: haken('minute') },
};
