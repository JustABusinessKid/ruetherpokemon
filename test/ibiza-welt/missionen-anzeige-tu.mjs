// Was der Spieler ohne Vorwissen außer „Ziel antippen“ noch tut, je Mission. Nur, was auf dem Schirm steht: Türen antippen, Knöpfe drücken, werfen.
import { canExtract } from '../../js/quest/engine.js';
const tuer = (st, z) => (z?.tuer != null && !st.units[0].intent && !st.units[0].busy ? { type: 'door', unit: 0, door: z.tuer } : null);
export const TU = {
  'iw-abreise-4': () => st => (canExtract(st) ? { type: 'extract' } : null), // der Knopf „Abheben“
  'iw-hose-flur': () => tuer,
  'iw-credits': () => st => (/Reiseleiterin antippen/.test(st.regie.sagt) && !st.units[0].path.length ? { type: 'regel', unit: 0, was: 'einwickeln', enemy: st.enemies.find(e => e.type === 'iw-reiseleiterin').i } : null),
  'iw-strandverkauf': () => st => (/Eingraben/.test(st.regie.sagt) ? { type: 'regel', unit: 0, was: 'graben' } : null),
};
// Dieselbe Anzeige, gespielt mit „Alle“: Jeder Tipp schickt das ganze Team, wie beim Antippen auf der Karte (js/quest/view.js, tap)
export const mitAllen = tu => (st, z) => {
  const eigen = tu?.(st, z), da = st.units.filter(u => !u.held && !u.down), los = da.filter(u => !st.mission.regie.bleibt?.(st, u)), ids = los.length ? los : da;
  if (eigen) return eigen;
  if (!z || !ids.length || ids.some(u => u.busy || u.intent || u.path.length)) return { type: 'nichts' };
  const D = z.ch && st.legend[z.ch], to = { x: Math.floor(z.x) + 0.5, y: Math.floor(z.y) + 0.5 }, geh = u => ({ type: 'move', unit: u.i, to });
  if (!D) return ids.map(geh);
  const kann = ids.filter(u => (!D.packt || u.thing) && (!D.needs || u.thing === D.needs) && (!D.only || [].concat(D.only).includes(u.id)) && (!D.gives || D.needs || !u.thing));
  if ((D.zu && !kann.length) || (D.packt && !ids.some(u => u.thing))) return ids.map(geh);
  const leer = ids.filter(u => !u.thing);
  const i = (D.tor && leer.length ? leer : kann.length ? kann : ids).sort((a, b) => Math.hypot(a.x - to.x, a.y - to.y) - Math.hypot(b.x - to.x, b.y - to.y))[0];
  return D.tor ? geh(i) : [{ type: 'interact', unit: i.i, obj: z.id }, ...(st.koffer && D.only ? [] : ids.filter(u => u !== i).map(geh))];
};
