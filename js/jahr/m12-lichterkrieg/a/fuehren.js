// Lichterkrieg, Agent A: die Führung der sieben Missionen (js/quest/schritte.js). Sie besteht aus einem Schritt, dessen Ziel sich aus der Lage
// ergibt: Wer etwas trägt, wird dorthin geführt, wo es hingehört, sonst dorthin, wo es das Nächste gibt. So bleibt die Reihenfolge frei, und was
// jemand wieder abreißt oder abnimmt, kommt von selbst wieder dran.
//   fuehre({ ziele: st => [{ x, y, id?, ch?, wer? }], text: (st, ziel) => string, warte: Text, solange jemand etwas hält })
import { fuehrung } from '../../../quest/schritte.js';

export const JETZT = 'Jetzt weg! Tipp irgendwo anders hin';
export const alle = (st, ch) => st.objs.filter(o => o.ch === ch);
export const offen = (st, chs) => st.objs.filter(o => o.kind === 'obj' && chs.includes(o.ch) && o.count < (st.legend[o.ch].n ?? 1) && !(o.cdUntil > st.time));
export const fuer = (st, sache, l) => st.units.filter(u => u.thing === sache).flatMap(u => l.map(o => ({ ...o, wer: u.i })));
export const fuehre = ({ ziele, text, warte = '', reden = 3500 }) => fuehrung({
  reden,
  schritte: [{
    text: (st, z) => { const h = st.units.filter(u => u.busy?.hold); return h.some(u => u.busy.ready) ? JETZT : h.length ? warte : z ? text(st, z) : st.objective.done >= st.objective.min ? 'Geschafft!' : 'Einen Moment …'; },
    // die Spur springt nicht: Ein Ziel bleibt, solange es für denselben Rüther noch eines ist
    ziele: st => { const l = ziele(st), a = st.regie.alt, alt = a ? l.filter(o => o.x === a.x && o.y === a.y && o.wer === a.wer) : []; return alt.length ? alt : l; },
    fertig: st => st.objective.done >= st.objective.min,
  }],
  mit: {
    schritt(st, dt, ev) {
      if (st.regie.ziel) st.regie.alt = st.regie.ziel;
      // zu lange gehalten: Es knallt und zählt nicht, aber was man in der Hand hatte, behält man
      for (const e of ev) { const D = e.type === 'bang' && st.legend[st.objs[e.obj]?.ch], u = st.units[e.unit]; if (D?.hold && D.needs && u && !u.thing) u.thing = D.needs; }
    },
  },
});
