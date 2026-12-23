// Mai 2027, Agent A: Raum-Baukasten für die Karten (wie plan() in js/quest/kraemer-missions.js) und gemeinsame Vorgaben.
// Raster aus Wand; room schneidet Boden hinein (Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen.
import { fuehrung } from '../../../quest/schritte.js';

export function plan(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill('#'));
  const P = {
    room(x0, y0, x1, y1, ch = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; return P; },
    block(x0, y0, x1, y1) { return P.room(x0, y0, x1, y1, '#'); },
    put(ch, ...pts) { for (const [x, y] of pts) g[y][x] = ch; return P; },
    h(ch, y, x0, x1, step = 1) { for (let x = x0; x <= x1; x += step) g[y][x] = ch; return P; },
    v(ch, x, y0, y1, step = 1) { for (let y = y0; y <= y1; y += step) g[y][x] = ch; return P; },
    rows: () => g.map(r => r.join('')),
  };
  return P;
}
// Alle Mai-Missionen: niemand kämpft (erwischt = festgequatscht), Ende mit dem Ziel, nie gespiegelt (die Texte nennen Himmelsrichtungen)
export const MAI = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };
export const ART = 'jahr/m05-mai/a/'; // Bilder dieses Agenten: art/jahr/m05-mai/a/<name>.png

// Eine Regel im Spiel (js/quest/tipps.js): kommt, wenn man sie zum ersten Mal braucht
export const R = (id, sagt, wann, x) => ({ id, sagt, wann, ...x });

// ---------- Führung ----------
// Was ist jetzt dran? Die Missionen dieses Monats haben freie Reihenfolge, Teams und Figuren, die einem Sachen abnehmen. Deshalb rechnet die Führung
// den nächsten Handgriff aus dem Stand aus statt aus einer festen Liste: Wer die Zutat schon trägt, bringt sie hin, sonst wird sie geholt (Kette
// needs/gives der Legende). Wohin schon jemand unterwegs ist, das zeigt sie dem Nächsten nicht noch einmal.
//   dran(st, 'ar', { x: 'micha' }) → [{ x, y, ch, id, wer }]   Ziel-Zeichen in Reihenfolge; wer = wen sie dafür vorschlägt, wenn er die Hände frei hat;
//   darf(st, Zeichen, u) → false = für den gerade nichts
const zahl = D => D.n ?? (D.gives && !D.goal ? Infinity : 1);
export function dran(st, ziele, wer = {}, darf = null) {
  const hin = u => u.intent?.obj ?? u.busy?.obj, objs = ch => st.objs.filter(o => o.kind === 'obj' && o.ch === ch);
  const da = st.units.filter(u => !u.down), leer = da.filter(u => !u.thing && hin(u) == null);
  const offen = ch => {
    const D = st.legend[ch], l = objs(ch), treffer = l.filter(o => o.content === 'hit' && o.open && !o.count);
    return D.kind !== 'search' ? l.filter(o => (o.count || 0) < zahl(D)) : treffer.length ? treffer : l.some(o => o.count) ? [] : l.filter(o => !o.open);
  };
  const paare = (l, us) => l.flatMap(o => us.filter(u => !darf || darf(st, o.ch, u)).map(u => ({ x: o.x, y: o.y, ch: o.ch, id: o.id, wer: u.i, warten: o.cdUntil > st.time })));
  const listen = [], kette = new Set();
  const plane = (ch, noch) => {
    kette.add(ch);
    const D = st.legend[ch], l = offen(ch), frei = D.needs && l.some(o => o.free), traeger = D.needs && !frei ? da.filter(u => u.thing === D.needs) : null;
    if (!l.length || noch <= 0) return;
    if (!traeger) { const lieb = leer.filter(u => u.id === wer[ch]); listen.push(paare(l, lieb.length ? lieb : leer)); return; }
    if (traeger.length) listen.push(paare(l, traeger));
    if (noch > traeger.length) plane(Object.keys(st.legend).find(c => st.legend[c].gives === D.needs), noch - traeger.length);
  };
  for (const ch of ziele) plane(ch, offen(ch).reduce((n, o) => n + zahl(st.legend[ch]) - (o.count || 0), 0));
  const frei = listen.map(l => l.filter(z => !st.units.some(u => hin(u) === z.id))), los = frei.map(l => l.filter(z => !z.warten)).find(l => l.length) || frei.find(l => l.length);
  // sonst: wer schon dran ist, damit Text und Spur stehen bleiben, bis es erledigt ist
  return los || da.map(u => ({ u, o: st.objs[hin(u)] })).filter(q => q.o && kette.has(q.o.ch)).map(({ u, o }) => ({ x: o.x, y: o.y, ch: o.ch, id: o.id, wer: u.i }));
}
// Die Führung dazu: ein Schritt, dessen Ziel und Text aus dem Stand kommen. texte = { Zeichen: 'was: wo' | (st, ziel) => Text }, im Team steht der Name davor.
// ziele(st) statt des Ziel-Zeichens, sonst(st) = Text, solange nichts zu zeigen ist. Wege und Spur machen einen Bogen um Blickkegel, knarzende Felder (k) und Zonen.
const NAME = { christian: 'Christian', hildegard: 'Hildegard', micha: 'Micha', viktor: 'Viktor', ramona: 'Ramona' };
export function lotse({ ziele, texte = {}, wer = {}, darf = null, sonst = () => 'Gleich geht es weiter', bilder = [], ...rest }) {
  const text = (st, z) => {
    if (!z) return sonst(st);
    const T = z.text ?? texte[z.ch], t = typeof T === 'function' ? T(st, z) : T;
    return st.units.length > 1 && z.wer != null && !z.alle ? `${NAME[st.units[z.wer].id]}: ${t}` : t;
  };
  const F = fuehrung({ schritte: [{ text, ziele: typeof ziele === 'function' ? ziele : st => dran(st, ziele, wer, darf), fertig: () => false }], ...rest });
  F.bilder = bilder; // für den Wegweiser am Rand, was nicht schon als Sache oder Station geladen wird
  const kegel = F.kosten;
  F.kosten = st => {
    const k = kegel(st), Z = st.objs.filter(o => o.kind === 'obj' && st.legend[o.ch].zone && !o.done).map(o => [o.x, o.y, st.legend[o.ch].zone.r + 0.7]);
    return (x, y) => k(x, y) + (st.tiles[y * st.w + x] === 'k' ? 20 : 0) + (Z.some(([a, b, r]) => Math.hypot(x - a, y - b) < r) ? 12 : 0);
  };
  return F;
}
