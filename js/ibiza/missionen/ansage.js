// Ibiza-Welt, Paket „missionen“: Führung für Missionen mit eigener Mechanik. Die Schritte hier haben keine feste Reihenfolge (Handtuch holen, tauschen,
// wieder holen …), deshalb wird aus dem Stand abgelesen, was jetzt dran ist: ansage(regie, st => ({ text, zu })). text steht oben (höchstens 42 Zeichen,
// „was: wo“), zu = Ziele für die goldene Spur (das nächste zählt), leer = warten oder selbst suchen. Spur, Pfeil und Randzeiger macht js/quest/schritte.js.
import { fuehrung } from '../../quest/schritte.js';

export function ansage(regie, was) {
  const F = fuehrung({ reden: null, mit: { ziel: st => st.objective, ...regie }, schritte: [{ text: st => st.regie.sagt ?? was(st).text, ziele: st => { const w = was(st); st.regie.sagt = w.text; return w.zu || []; }, fertig: () => false }] });
  return regie.kosten ? { ...F, kosten: regie.kosten } : F;
}
// Ein Punkt in Feldern (Mitte) als Ziel: Figuren, Stühle, Wagen
export const bei = (p, mehr) => ({ x: p.x - 0.5, y: p.y - 0.5, ...mehr });
export const nah = (st, u, liste) => [...liste].sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y));
