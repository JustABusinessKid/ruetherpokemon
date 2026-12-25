// Ibiza-Welt, Paket „markt“: Schwarzmarkt. Beute und Micha (beute.js, handel.js), Liegen-Verleih (verleih.js), Goldbändchen (gold.js), Dave (dave.js),
// Razzia (razzia.js), Kassenbuch (buch.js). Bausteine und Kennungen: docs/ibiza-welt.md, was es gibt und wie man es ausprobiert: docs/ibiza/markt.md
import { rnd } from '../kern.js';
import { P, clean, michaMeldet, stufe, heiz, beende } from './stand.js';
import beute from './beute.js';
import handel, { gesucht, gruppenName } from './handel.js';
import verleih, * as V from './verleih.js';
import dave, * as D from './dave.js';
import gold, * as G from './gold.js';
import razzia, * as Z from './razzia.js';
import buch from './buch.js';

const TEILE = [beute, handel, verleih, dave, gold, razzia, buch], alle = was => TEILE.flatMap(t => t[was] || []);
const EIGENE = alle('ereignisse').map(E => E.id);

function tag(k) {
  const p = P(k);
  beende(k, EIGENE); // von gestern
  V.neuerTag(k);
  p.heute = 0; p.hitze = Math.round(p.hitze * 0.6); p.feil = {}; p.gold.um = Math.round(p.gold.um * 7) / 10; p.gold.mies = Math.min(p.gold.mies, Math.ceil(p.gold.um));
  p.satt = Object.fromEntries(Object.entries(p.satt).map(([id, n]) => [id, Math.round(n * 5) / 10]).filter(([, n]) => n >= 0.5)); // die Hälfte hat Micha über Nacht verkauft
  for (const [id, bis] of Object.entries(p.kette)) if (bis < k.l.tag) delete p.kette[id];
  D.neuerTag(k); Z.neuerTag(k);
  if (stufe(k) >= 1 && rnd(k.l.tag, 31) < 0.7) michaMeldet(k, `„Heute suche ich ${gruppenName(gesucht(k.l.tag))}.“`);
}

export default {
  id: 'markt', clean,
  figuren: alle('figuren'), punkte: alle('punkte'), dinge: alle('dinge'), aktivitaeten: alle('aktivitaeten'), wachen: alle('wachen'), schlangen: alle('schlangen'), ereignisse: alle('ereignisse'), anhang: alle('anhang'),
  on: {
    tag,
    minute(k) { V.minute(k); D.minute(k); G.minute(k); Z.minute(k); },
    tat(k, T) { if (T.zeuge) heiz(k, T.schwere / 3); },
    gefasst(k) { G.legeAb(k); }, // die Ware nimmt fahndung, das falsche Bändchen bleibt auch dort
  },
};
