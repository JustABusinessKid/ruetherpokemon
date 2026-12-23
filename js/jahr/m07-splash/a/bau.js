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
// Wer gerade nichts zu tun hat (sonst alle): Im Team zeigt die Führung zuerst denen etwas
export const bereit = st => { const l = st.units.filter(u => !u.busy && !u.intent && !u.path.length && !u.held); return l.length ? l : st.units; };
// Stellen, um die sich noch keiner kümmert (sonst alle)
export const unvergeben = (st, l) => { const o = l.filter(x => !st.units.some(u => (u.intent?.obj ?? u.busy?.obj) === x.id)); return o.length ? o : l; };
// Sitzt gerade ein Dauerparker (blocker) auf dieser Stelle?
export const besetzt = (st, o) => st.enemies.some(e => e.opt.blocker && !e.gone && e.state !== 'ko' && Math.hypot(e.x - o.x - 0.5, e.y - o.y - 0.5) <= 1.6);
// Leiste für einen Wettläufer (opt.runner), als mit von fuehrung(): erst, wann er losgeht (vor), dann, wie lange er noch braucht (lauf). Die Mission
// braucht dafür meter: { label } (sonst zeigt die Ansicht keine Leiste); gefüllt wird sie nur in der Anzeige, scheitern lässt sie nichts.
export const uhr = ms => `${Math.floor(ms / 60_000)}:${String(Math.ceil(ms % 60_000 / 1000) % 60).padStart(2, '0')}`;
// Mehrere Läufer (typ als Liste, lauf dann als Funktion des Typs): gezeigt wird, wer zuerst da ist.
export const rivale = (typ, vor, lauf) => ({
  leiste(st) {
    const R = st.regie.rennen ??= {}, l = [].concat(typ).flatMap(t => {
      const e = st.enemies.find(x => x.type === t), r = R[t] ??= { von: 0, rest: 0 };
      if (!e) return [];
      if (e.path.length) { r.rest = e.path.length; r.von = Math.max(r.von, r.rest); }
      return [{ t, ab: (e.opt.start || 0) - st.time, k: r.von ? 1 - r.rest / r.von : 0, ms: r.rest / ENEMY_TYPES[t].speed * 1000 }];
    }), x = l.filter(o => o.ab <= 0).sort((a, b) => a.ms - b.ms)[0];
    if (!x) return { text: `${vor} ${uhr(Math.min(...l.map(o => o.ab)))}`, k: 0, low: false };
    return { text: `${typeof lauf === 'function' ? lauf(x.t) : lauf} ${uhr(x.ms)}`, k: x.k, low: x.ms < 20_000 };
  },
});
// Die Spur macht einen Bogen um die Kreise dieser Objekte (Zonen), so wie um Blickkegel; preis macht sie teurer als die.
export function meide(F, zeichen, { rand = 0, preis = 0 } = {}) {
  const kosten = F.kosten;
  F.kosten = (st, ...a) => {
    const Z = st.regie; // ponytail: Objekte stehen fest, ein Mal je Mission rechnen reicht
    Z.kreise ??= new Set(stellen(st, zeichen).flatMap(o => { const l = [], r = st.legend[o.ch].zone.r + rand, n = Math.ceil(r); for (let y = o.y - n; y <= o.y + n; y++) for (let x = o.x - n; x <= o.x + n; x++) if (Math.hypot(x - o.x, y - o.y) <= r) l.push(y * st.w + x); return l; }));
    for (const i of Z.kreise) Z.kegel.add(i);
    const k = kosten(st, ...a);
    return (x, y) => k(x, y) + (Z.kreise.has(y * st.w + x) ? preis : 0);
  };
  return F;
}
// Welcher Kreis im Takt (Zone mit meter) liegt auf den nächsten Metern der Spur? { o, Z, weg = Felder, bis der Rüther hindurch ist, drin }
const TEMPO = 2.6;
export function voraus(st) {
  const u = st.units[0], P = [u, ...st.regie.spur.map(p => ({ x: p.x + 0.5, y: p.y + 0.5 }))], kreise = st.objs.filter(o => st.legend[o.ch]?.zone?.meter && st.legend[o.ch].zone.a);
  let weg = 0, t = null;
  for (let i = 1; i < P.length && weg < 11; i++) for (let l = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y), d = 0; d < l; d += 0.5, weg += 0.5) {
    const x = P[i - 1].x + (P[i].x - P[i - 1].x) * d / l, y = P[i - 1].y + (P[i].y - P[i - 1].y) * d / l;
    const o = (t ? [t.o] : weg < 5 ? kreise : []).find(k => Math.hypot(k.x + 0.5 - x, k.y + 0.5 - y) <= st.legend[k.ch].zone.r + 0.2);
    if (o) t = { o, Z: st.legend[o.ch].zone, weg: weg + 0.5, drin: t ? t.drin : weg === 0 }; else if (t) return t;
  }
  return t;
}
// Schritttext, der an so einem Kreis sagt, ob man warten oder durchgehen soll; sonst der Text des Schritts
export function imTakt(st, text, wer, { warte, los }) {
  const v = voraus(st);
  if (!v) return text;
  const ph = (st.time + (v.Z.offset || 0)) % (v.Z.a + v.Z.b), an = ph >= v.Z.a, name = st.units[0].name.split(' ')[0];
  if (v.drin) return an ? `Raus hier: ${name} wird nass` : 'Schnell durch, gleich spritzt es';
  return !an && v.Z.a - ph > v.weg / TEMPO * 1000 ? `Jetzt durch: ${wer(v.o)} ${los}` : `Vor dem Kreis warten: ${wer(v.o)} ${warte}`;
}
