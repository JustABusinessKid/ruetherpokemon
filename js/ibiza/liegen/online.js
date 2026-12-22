// Ibiza-Welt, Paket „liegen“: Online-Art „ibiza-liege“ (Punkt 25, „Liege frei!“ zwischen den beiden Spielern). Rein, ohne DOM.
// Fach: { '<ort>:<platz>:<nr>': { id, name, bis }, post: { [kennung]: [{ von, name, tat, p, t }] }, n: { [kennung]: [tag, anzahl] } }
// Die Plätze liest der Rahmen (kern.js platzStand): wer zuerst kommt, hat die Liege, bis die Zeit um ist (bis in echter Zeit).
// Nachrichten:
//   { p, bis }                 reservieren, verlängern, mit bis: 0 freigeben (sendet der Rahmen beim Handtuch-Drauflegen und Freigeben)
//   { p, tat: 'frei' }         „Liege frei!“: das Handtuch des anderen kommt weg, die Liege ist frei
//   { p, tat: 'weg', bis }     wegnehmen: die Liege gehört jetzt mir
//   { p, tat: 'neben', n, bis } Handtuch danebenlegen: ich bekomme die freie Nachbarliege n
// Jede Tat gegen die Liege des anderen hinterlässt eine Notiz in seinem Postfach (die Welt zeigt sie ihm und zieht die Folgen).
import { tagOf } from '../../jahr/muster.js';

const KEY = /^[a-z0-9.-]{3,40}:(liege|tagesbett|handtuch):\d{1,3}$/;
const zahl = v => typeof v === 'number' && Number.isFinite(v);
export const TATEN = ['frei', 'weg', 'neben'];

export function liegeArt({ orte = [], max = 6 * 3600_000, post = 12, proTag = 12 } = {}) {
  const ok = p => typeof p === 'string' && KEY.test(p) && orte.includes(p.split(':')[0]);
  return {
    clean(d) {
      if (!d || typeof d !== 'object' || Array.isArray(d) || !ok(d.p)) return null;
      if (d.tat == null) return zahl(d.bis) && d.bis >= 0 ? { p: d.p, bis: Math.floor(d.bis) } : null;
      if (!TATEN.includes(d.tat)) return null;
      if (d.tat === 'frei') return { p: d.p, tat: 'frei' };
      if (!zahl(d.bis) || !(d.bis > 0)) return null;
      if (d.tat === 'weg') return { p: d.p, tat: 'weg', bis: Math.floor(d.bis) };
      return ok(d.n) && d.n !== d.p ? { p: d.p, tat: 'neben', n: d.n, bis: Math.floor(d.bis) } : null;
    },
    apply(fach, { id, t, d }, { players } = {}) {
      const name = players?.[id]?.nickname || '', alt = fach[d.p], lebt = !!alt && alt.bis > t;
      const nimm = (p, bis) => { if (bis > t) fach[p] = { id, name, bis: Math.min(bis, t + max) }; };
      if (!d.tat) { // wie platzArt im Rahmen: wer zuerst kommt, hat sie; der Besitzer verlängert oder gibt frei
        if (lebt && alt.id !== id) return;
        if (!(d.bis > t)) { if (alt?.id === id) delete fach[d.p]; } else nimm(d.p, d.bis);
      } else {
        if (!lebt || alt.id === id) return; // eine Tat gibt es nur gegen die belegte Liege des anderen
        const zaehler = (fach.n ||= {}), tag = tagOf(t), heute = zaehler[id]?.[0] === tag ? zaehler[id][1] : 0;
        if (heute >= proTag) return; // Liegen-Krieg ja, Dauerfeuer nein
        zaehler[id] = [tag, heute + 1];
        if (d.tat === 'frei') delete fach[d.p];
        else if (d.tat === 'weg') { if (!(d.bis > t)) return; nimm(d.p, d.bis); }
        else { const nb = fach[d.n]; if (!(nb && nb.bis > t && nb.id !== id)) nimm(d.n, d.bis); }
        const box = ((fach.post ||= {})[alt.id] ||= []);
        box.push({ von: id, name, tat: d.tat, p: d.p, t });
        box.splice(0, box.length - post);
      }
      for (const key of Object.keys(fach)) if (key.includes(':') && !(fach[key].bis > t)) delete fach[key];
    },
  };
}
// Notizen für mich, neuer als seit
export const notizen = (fach, ich, seit = 0) => (fach?.post?.[ich] || []).filter(n => n.t > seit);
