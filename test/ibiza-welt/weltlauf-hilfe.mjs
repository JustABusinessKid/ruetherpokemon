// Paket „weltlauf“: gemeinsame Handgriffe seiner Tests (keine eigene Testdatei).
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt } from './hilfe.mjs';

// Welt mit einstellbarem Würfel: T.w = 0.01 (alles gelingt) bis 0.99 (alles misslingt)
export function welt(x = {}) {
  stelle({ versatz: 0 });
  const W = { w: 0.5 }, T = testWelt({ sats: 50_000, rng: () => W.w, ...x });
  Object.defineProperty(T, 'w', { get: () => W.w, set: v => { W.w = v; } });
  T.geh = (karte, x, y, n = 1) => { T.v = T.view(karte, x, y, n); T.welt.takt(16); return T.v; };
  T.an = (ort, dx = 0) => { const O = K.ORTE[ort], s = Object.values(O.spots).flat().find(p => p[0] >= O.rect[0] && p[0] < O.rect[2] + 1 && p[1] >= O.rect[1] && p[1] < O.rect[3] + 1); return s ? T.geh(O.map, s[0] + dx, s[1]) : T.geh(O.map, (O.rect[0] + O.rect[2]) / 2, (O.rect[1] + O.rect[3]) / 2); };
  T.zu = (id, min = 2) => { T.welt.stelle({ ereignis: id }); T.vor(1); if (min > 1) T.vor(min - 1); return T.welt.lage; }; // zum Ereignis springen und hinein
  T.s = () => T.welt.stand;
  T.p = () => T.welt.stand.pakete.weltlauf;
  T.aktiv = z => K.aktivVon(T.welt.stand).includes(z);
  T.waehle = re => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)); if (!(i >= 0)) throw new Error(`Option ${re} fehlt: ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); T.welt.waehle(i); return T.welt.blatt; };
  T.sprich = id => { T.welt.zu(); return T.welt.sprich(id); };
  T.punkt = id => { T.welt.zu(); return T.welt.punkt(id); };
  T.akt = (id, sek = 14) => { T.welt.zu(); T.welt.starteAkt(id); for (let i = 0; i < sek * 4 && T.welt.akt; i++) T.welt.takt(250); return T; }; // echte Zeit läuft, die Weltuhr steht
  T.tag1 = () => { T.p().tage = 1; T.s().flags['weltlauf-tag'] = 1; T.welt.takt(16); return T; }; // die Zeitsprünge der Tests zählen als Urlaubstage: von vorn
  T.wo = id => { const out = []; for (const f of T.welt.figuren.figs) if (f.def.id === id) { const p = F.stand(T.welt.figuren, f, T.welt.lage); if (p) out.push({ karte: p.karte, ort: p.e?.ort, tut: p.e?.tut, x: p.x, y: p.y, p }); } return out; };
  T.morgen = () => { T.welt.zu(); T.welt.tun({ wirkung: { schlafe: true } }); T.vor(1); T.vor(1); return T; };
  T.buch = re => T.s().buch.some(e => re.test(e.text));
  return T;
}
export const paket = K.REG.pakete.get('weltlauf');
export const mein = m => [...m.values()].filter(x => x.paket === 'weltlauf');
