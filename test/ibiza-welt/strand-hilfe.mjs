// Gemeinsames der strand-Tests. familie-micha gehört dem Paket „familie“. Solange es ihn nicht gibt, steht hier ein Stellvertreter mit
// demselben Plan am Strand (15 bis 17 Uhr, Handtuchplatz vor dem Palace), damit Michas Stand mit Micha geprüft werden kann.
import { REG } from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt } from './hilfe.mjs';
export function micha() {
  if (REG.figuren.has('familie-micha')) return;
  REG.figuren.set('familie-micha', { id: 'familie-micha', name: 'Onkel Micha', gesicht: 'micha', tags: ['familie'], paket: 'test', tag: [{ von: '05:30', weg: true }, { von: '15:00', ort: 'strand-palace', platz: 'handtuch', haltung: 'sitzt', wenn: { wetter: 'schoen' } }, { von: '17:00', weg: true }] });
  REG.stand++;
}
export const frisch = (x = {}) => { stelle({ versatz: 0 }); return testWelt(x); };
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } }; // echte Zeit (5 s = eine Urlaubsminute)
// Option nach Textanfang wählen; ohne Treffer ein klarer Fehler
export function waehle(T, text) { const i = T.welt.blatt?.wahl?.findIndex(o => o.text.startsWith(text)); if (!(i >= 0)) throw new Error(`Option „${text}“ fehlt in ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); T.welt.waehle(i); return T.welt.blatt?.text ?? ''; }
