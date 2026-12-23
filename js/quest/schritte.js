// Führung durch eine Mission in Schritten (mission.regie, siehe js/quest/engine.js): Es ist immer genau ein Schritt dran. Er steht oben, eine Spur
// aus Punkten auf dem Boden führt hin, über dem Ziel wippt ein Pfeil. Weg und Spur machen einen Bogen um Blickkegel.
//   fuehrung({ schritte: [{ ch, text }], tarnung: { ab, typen, text }, reden })
//   ch    Zeichen der Legende; mehrere ('faq') = alle, in beliebiger Reihenfolge, gezeigt wird das nächste
//   tarnung  sobald Schritt ab (Index) erledigt ist, beachten einen Figuren dieser typen nicht mehr (Verkleidung), ihre Kegel verschwinden
//   reden    so lange wird man höchstens festgequatscht (ms)
// Ziel der Mission: objective { type: 'regie' }, gezählt werden die Schritte (bei mehreren Zeichen jedes einzeln).
import { malSpur, malZiel, malPfeil, spurAn } from './spur.js';

const ALLE = 400; // so oft (ms) werden Kegel, Ziel und Spur neu berechnet

export function fuehrung({ schritte, tarnung = null, reden = 3500 }) {
  const objekte = (st, s) => st.objs.filter(o => o.kind === 'obj' && s.ch.includes(o.ch));
  const offene = (st, s) => objekte(st, s).filter(o => !o.count);
  const jetzt = st => schritte.findIndex((s, i) => !st.regie.ok[i] && offene(st, s).length);
  // Der Weg läuft im Raster im Zickzack. Für die Spur bleiben nur die Ecken stehen, um die man wirklich herummuss: Von jedem Punkt so weit
  // voraus, wie dazwischen (mit einer halben Figur Platz links und rechts) alles frei ist und kein Blickkegel liegt, den der Weg umgeht
  const gerade = (st, u, p, R) => {
    const Z = st.regie, frei = (x, y) => R.frei(st, x, y) && !Z.kegel.has(Math.floor(y) * st.w + Math.floor(x));
    const sicht = (a, b) => { const l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(l * 4), ex = -(b.y - a.y) / (l || 1) * 0.42, ey = (b.x - a.x) / (l || 1) * 0.42; for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n + 0.5, y = a.y + (b.y - a.y) * i / n + 0.5; if (!frei(x, y) || !frei(x + ex, y + ey) || !frei(x - ex, y - ey)) return false; } return true; };
    const l = [{ x: u.x - 0.5, y: u.y - 0.5 }, ...p], out = [];
    for (let i = 0; i < l.length - 1;) { let j = Math.min(l.length - 1, i + 24); while (j > i + 1 && !sicht(l[i], l[j])) j--; out.push(l[j]); i = j; }
    return out;
  };
  const F = {
    zweizeilig: true,
    start(st) {
      st.regie = { ok: schritte.map(() => false), i: 0, ziel: null, spur: [], kegel: new Set(), neu: 0, tarn: false, wer: 0 };
      for (const e of st.enemies) e.opt = { ...e.opt, talks: Math.min(e.opt.talks ?? reden, reden) };
    },
    schritt(st, dt, ev, R) {
      const Z = st.regie, u = st.units[0];
      schritte.forEach((s, i) => { if (!Z.ok[i] && !offene(st, s).length) { Z.ok[i] = true; Z.neu = 0; ev.push({ type: 'schritt', i }); } });
      if (tarnung && !Z.tarn && Z.ok[tarnung.ab]) {
        Z.tarn = true; Z.neu = 0;
        for (const e of st.enemies) if (tarnung.typen.includes(e.type)) { e.opt = { ...e.opt, blind: true }; if (!['patrol', 'talk'].includes(e.state)) R.calm(st, e, ev); }
        ev.push({ type: 'tarnung' });
      }
      if (st.time < Z.neu) return;
      Z.neu = st.time + ALLE; Z.i = jetzt(st); Z.kegel.clear();
      for (const e of st.enemies) {
        const r = 8, ex = Math.floor(e.x), ey = Math.floor(e.y);
        if (e.opt.blind || Math.hypot(e.x - u.x, e.y - u.y) > 26) continue;
        for (let y = ey - r; y <= ey + r; y++) for (let x = ex - r; x <= ex + r; x++) if (x >= 0 && y >= 0 && x < st.w && y < st.h && R.sieht(st, e, x + 0.5, y + 0.5)) Z.kegel.add(y * st.w + x);
      }
      const s = schritte[Z.i];
      const alt = Z.ziel && s && s.ch.includes(Z.ziel.ch) && !Z.ziel.count ? Z.ziel : null; // einmal gezeigt, bleibt es dabei, bis es erledigt ist
      Z.ziel = null; Z.spur = [];
      if (!s) return;
      for (const o of alt ? [alt] : offene(st, s)) { // das nächste offene Ziel zu Fuß
        const p = R.pathTo(st, u, o.x, o.y, 1);
        if (p && (!Z.ziel || p.length < Z.spur.length)) { Z.ziel = o; Z.spur = p; }
      }
      if (Z.ziel) Z.spur = gerade(st, u, Z.spur, R);
    },
    ziel(st) {
      const total = schritte.reduce((n, s) => n + (s.ch.length > 1 ? s.ch.length : 1), 0);
      return { done: schritte.reduce((n, s, i) => n + (s.ch.length > 1 ? objekte(st, s).filter(o => o.count).length : +st.regie.ok[i]), 0), total, min: total };
    },
    kosten: st => (x, y) => (st.regie.kegel.has(y * st.w + x) ? 6 : 0),
    auftrag: st => { const s = schritte[st.regie.i], o = st.regie.ziel; return !s ? 'Geschafft!' : s.ch.length > 1 && o ? `${s.text}${st.legend[o.ch].name}` : s.text.replace(/: $/, ''); },
    ereignis(e, V) { if (e.type === 'tarnung') { V.msg(tarnung.text, 4500); return true; } return e.type === 'schritt'; },
    male(ebene, st, V) {
      const Z = st.regie, T = V.TILE, z = Z.ziel;
      if (!z) return;
      const x = (z.x + 0.5) * T, y = (z.y + 0.5) * T;
      if (ebene === 'boden') { malZiel(V.g, x, y + 8, V.rt); if (spurAn()) { const u = V.upos(st.units[Z.wer]); malSpur(V.g, [[u.x, u.y], ...Z.spur.map(p => [p.x + 0.5, p.y + 0.5]), [z.x + 0.5, z.y + 0.5]], { TILE: T, t: V.rt }); } }
      else if (ebene === 'oben') malPfeil(V.g, x, y - 36, V.rt);
    },
  };
  return F;
}
