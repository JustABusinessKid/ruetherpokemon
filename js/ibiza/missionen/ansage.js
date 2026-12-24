// Ibiza-Welt, Paket „missionen“: Führung für Missionen mit eigener Mechanik. Die Schritte hier haben keine feste Reihenfolge (Handtuch holen, tauschen,
// wieder holen …), deshalb wird aus dem Stand abgelesen, was jetzt dran ist: ansage(regie, st => ({ text, zu })). text steht oben (höchstens 42 Zeichen,
// „was: wo“), zu = Ziele für die goldene Spur (das nächste zählt), leer = warten oder selbst suchen. Spur, Pfeil und Randzeiger macht js/quest/schritte.js.
import { fuehrung } from '../../quest/schritte.js';

// Vor dem ersten Schritt (das Briefing steht noch offen, gezeichnet wird schon) gibt es den Stand der Mission nicht: Bis dahin steht das Ziel oben
export function ansage(regie, was) {
  const F = fuehrung({ reden: null, satt: 0, mit: { ziel: st => st.objective, ...regie }, schritte: [{ text: st => st.regie.sagt ?? st.mission.objective.label, ziele: st => { const w = was(st); st.regie.sagt = w.text; return w.zu || []; }, fertig: () => false }] });
  return regie.kosten ? { ...F, kosten: regie.kosten } : F;
}
// Im Team: Wer gerade nichts zu tun hat, bekommt die Ansage. je(u, frei) → { text, zu } oder null; frei(liste) = was noch keiner macht, das Nächste zuerst
export function reihum(st, je, sonst = { text: 'Kurz warten' }) {
  for (const u of st.units.filter(x => !x.busy && !x.intent && !x.path.length && !x.held && !x.down)) {
    const vergeben = new Set(st.units.filter(x => x !== u).map(x => x.intent?.obj ?? x.busy?.obj)), w = je(u, l => nah(st, u, l.filter(o => !o.done && !vergeben.has(o.id))));
    if (w) return { text: w.text, zu: (w.zu || []).slice(0, 1).map(o => ({ ...o, wer: u.i })) };
  }
  return { ...sonst, text: st.regie.sagt || sonst.text }; // alle unterwegs: Die letzte Ansage bleibt stehen
}
// Baustein für die Regie: Wer gerade jemanden festgequatscht hat, hat danach ms lang genug und achtet auf keinen; wer nur dasteht, für immer
export const satt = ms => ({
  vorab(st) { for (const e of st.enemies) if (e.state === 'talk') (st.regie.satt ||= {})[e.i] = st.time + (e.patrol.length ? ms : 1e9); },
  sieht: (st, e) => (st.time < (st.regie.satt?.[e.i] || 0) ? false : undefined),
});
// Ein Punkt in Feldern (Mitte) als Ziel: Figuren, Stühle, Wagen
export const bei = (p, mehr) => ({ x: p.x - 0.5, y: p.y - 0.5, ...mehr });
export const nah = (st, u, liste) => [...liste].sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y));
