// Ibiza-Welt, Paket „einbruch“ (Punkt 30): Gästezimmer ausräumen, Taschendiebstahl.
// stand.js eigener Teil im Spielstand · bewohner.js wer wo wohnt, Sachen, Safe-Zahl, Tagesablauf, drei neue Gäste · zimmer.js hinein, drinnen, Rückkehr, Verstecke,
// hinaus, Putzwagen · finger.js Taschendiebstahl, zurückgeben, zustecken, alle Dinge · folgen.js Verlust bemerkt, Türkontrolle, Rezeption, „Man hört“, Sammlung.
// Übergabe: docs/ibiza/einbruch.md
import { wirke } from '../kern.js';
import { clean, P, jetzt } from './stand.js';
import { figuren } from './bewohner.js';
import zimmer, { minute as zimmerMinute, betreten } from './zimmer.js';
import finger from './finger.js';
import folgen, { minute as folgenMinute, tag, gehoert } from './folgen.js';

const TEILE = [zimmer, finger, folgen], alle = key => TEILE.flatMap(t => t[key] || []), zusammen = key => Object.assign({}, ...TEILE.map(t => t[key] || {}));
export default {
  id: 'einbruch', clean, gehoert,
  figuren: [...figuren, ...alle('figuren')], punkte: alle('punkte'), ereignisse: alle('ereignisse'), wachen: alle('wachen'), anhang: alle('anhang'), sprueche: alle('sprueche'),
  orte: zimmer.orte, dinge: zusammen('dinge'), zustaende: zusammen('zustaende'), sammlungen: zusammen('sammlungen'),
  daten: TEILE.map(t => t.daten).filter(Boolean),
  on: { minute(k) { zimmerMinute(k); folgenMinute(k); }, tag,
    ort(k, ort) {
      const p = P(k); // im eigenen Zimmer ist man die los, die einem wegen langer Finger nachlaufen
      if (ort === k.s.flags.zimmer && k.jagd && p.hetz && jetzt(k) - p.hetz < 90) { p.hetz = 0; wirke({ jagd: false, sagt: 'Tür zu, Kette vor. Draußen rüttelt jemand an der Klinke. Dann Schritte, die leiser werden.' }, k); }
      betreten(k, ort);
    } },
};
