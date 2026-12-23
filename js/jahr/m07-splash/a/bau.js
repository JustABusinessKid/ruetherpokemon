// Hagener Summer Splash: Raum-Baukasten für die Karten (gleiche Idee wie plan() in js/quest/kraemer-missions.js, das ihn nicht
// exportiert). Raster aus Wand; room schneidet Boden hinein (Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen.
import { ENEMY_TYPES } from '../../../quest/engine.js';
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
// Bildpfad einer eigenen Grafik (art/jahr/m07-splash/a/<name>.png) in der Schreibweise der Missionsdaten
export const A = name => `jahr/m07-splash/a/${name}`;
// Alle großen Missionen des Monats: Erwischtwerden kostet Zeit, keine Zeitgrenze, Ende mit dem Ziel
export const BASIS = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };
// Ziele für fuehrung() (js/quest/schritte.js), wenn mehrmals etwas zu holen und hinzubringen ist: Wer die Sache trägt, sieht die offenen
// Stellen, wer nichts trägt, die Quelle (solange noch einer eine braucht). auf(st, o) = diese Stelle ist gerade dran.
export const stellen = (st, zeichen) => st.objs.filter(o => o.kind === 'obj' && zeichen.includes(o.ch));
export const holBring = (quelle, sache, ziel, auf = (st, o) => !o.done) => st => {
  const offen = stellen(st, ziel).filter(o => auf(st, o)), traegt = st.units.filter(u => u.thing === sache).length, q = stellen(st, quelle).filter(o => !o.done);
  return st.units.flatMap(u => (u.thing === sache ? offen : [...offen.filter(o => o.free), ...(!u.thing && offen.filter(o => !o.free).length > traegt ? q : [])]).map(o => ({ ...o, wer: u.i })));
};
// Sitzt gerade ein Dauerparker (blocker) auf dieser Stelle?
export const besetzt = (st, o) => st.enemies.some(e => e.opt.blocker && !e.gone && e.state !== 'ko' && Math.hypot(e.x - o.x - 0.5, e.y - o.y - 0.5) <= 1.6);
// Leiste für einen Wettläufer (opt.runner), als mit von fuehrung(): erst, wann er losgeht (vor), dann, wie lange er noch braucht (lauf). Die Mission
// braucht dafür meter: { label } (sonst zeigt die Ansicht keine Leiste); gefüllt wird sie nur in der Anzeige, scheitern lässt sie nichts.
export const uhr = ms => `${Math.floor(ms / 60_000)}:${String(Math.ceil(ms % 60_000 / 1000) % 60).padStart(2, '0')}`;
export const rivale = (typ, vor, lauf) => ({
  leiste(st) {
    const e = st.enemies.find(x => x.type === typ), ab = (e.opt.start || 0) - st.time, R = st.regie.rennen ??= { von: 0, rest: 0 };
    if (ab > 0) return { text: `${vor} ${uhr(ab)}`, k: 0, low: false };
    if (e.path.length) { R.rest = e.path.length; R.von = Math.max(R.von, R.rest); }
    const ms = R.rest / ENEMY_TYPES[typ].speed * 1000;
    return { text: `${lauf} ${uhr(ms)}`, k: R.von ? 1 - R.rest / R.von : 0, low: ms < 20_000 };
  },
});
// Die Spur macht einen Bogen um die Kreise dieser Objekte (Zonen), so wie um Blickkegel. Verträgt sich mit jeder fuehrung().
export function meide(F, zeichen, rand = 0) {
  const kosten = F.kosten;
  F.kosten = (st, ...a) => {
    const Z = st.regie; // ponytail: Objekte stehen fest, ein Mal je Mission rechnen reicht
    Z.kreise ??= stellen(st, zeichen).flatMap(o => { const l = [], r = st.legend[o.ch].zone.r + rand, n = Math.ceil(r); for (let y = o.y - n; y <= o.y + n; y++) for (let x = o.x - n; x <= o.x + n; x++) if (Math.hypot(x - o.x, y - o.y) <= r) l.push(y * st.w + x); return l; });
    for (const i of Z.kreise) Z.kegel.add(i);
    return kosten(st, ...a);
  };
  return F;
}
