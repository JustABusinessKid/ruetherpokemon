// Führung durch eine Mission in Schritten (mission.regie, siehe js/quest/engine.js): Es ist immer genau ein Schritt dran. Er steht oben, eine Spur
// aus Punkten auf dem Boden führt hin, über dem Ziel wippt ein Pfeil. Weg und Spur machen einen Bogen um Blickkegel.
//   fuehrung({ schritte: [{ ch, text }], tarnung: { ab, typen, text }, reden })
//   ch    Zeichen der Legende; mehrere ('faq') = alle, in beliebiger Reihenfolge, gezeigt wird das nächste
//   tarnung  sobald Schritt ab (Index) erledigt ist, beachten einen Figuren dieser typen nicht mehr (Verkleidung), ihre Kegel verschwinden
//   reden    so lange wird man höchstens festgequatscht (ms)
// Ziel der Mission: objective { type: 'regie' }, gezählt werden die Schritte (bei mehreren Zeichen jedes einzeln).
const ALLE = 400; // so oft (ms) werden Kegel, Ziel und Spur neu berechnet

export function fuehrung({ schritte, tarnung = null, reden = 3500 }) {
  const objekte = (st, s) => st.objs.filter(o => o.kind === 'obj' && s.ch.includes(o.ch));
  const offene = (st, s) => objekte(st, s).filter(o => !o.count);
  const jetzt = st => schritte.findIndex((s, i) => !st.regie.ok[i] && offene(st, s).length);
  const F = {
    zweizeilig: true,
    start(st) {
      st.regie = { ok: schritte.map(() => false), i: 0, ziel: null, spur: [], kegel: new Set(), neu: 0, tarn: false };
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
    },
    ziel(st) {
      const total = schritte.reduce((n, s) => n + (s.ch.length > 1 ? s.ch.length : 1), 0);
      return { done: schritte.reduce((n, s, i) => n + (s.ch.length > 1 ? objekte(st, s).filter(o => o.count).length : +st.regie.ok[i]), 0), total, min: total };
    },
    kosten: st => (x, y) => (st.regie.kegel.has(y * st.w + x) ? 6 : 0),
    auftrag: st => { const s = schritte[st.regie.i], o = st.regie.ziel; return !s ? 'Geschafft!' : s.ch.length > 1 && o ? `${s.text}${st.legend[o.ch].name}` : s.text.replace(/: $/, ''); },
    ereignis(e, V) { if (e.type === 'tarnung') { V.msg(tarnung.text, 4500); return true; } return e.type === 'schritt'; },
    male(ebene, st, V) {
      const Z = st.regie, T = V.TILE, g = V.g;
      if (ebene === 'boden') { // laufende Punkte vom Rüther zum Ziel
        const lauf = Math.floor(V.rt / 160) % 3;
        Z.spur.forEach((p, i) => { if (i < 1 || i > 40 || i % 3 !== lauf && i % 3 !== (lauf + 1) % 3) return; const x = Math.round((p.x ?? p[0]) * T + T / 2), y = Math.round((p.y ?? p[1]) * T + T / 2), n = i % 3 === lauf ? 8 : 5; g.fillStyle = V.INK; g.fillRect(x - n / 2 - 2, y - n / 2 - 2, n + 4, n + 4); g.fillStyle = V.GOLD; g.fillRect(x - n / 2, y - n / 2, n, n); });
      } else if (ebene === 'oben' && Z.ziel) { // Pfeil über dem Ziel
        const x = Math.round((Z.ziel.x + 0.5) * T), y = Math.round(Z.ziel.y * T - 10 + Math.sin(V.rt / 200) * 4);
        for (const [c, d] of [[V.INK, 3], [V.GOLD, 0]]) { g.fillStyle = c; g.fillRect(x - 5 - d, y - 22 - d, 10 + 2 * d, 12 + d); for (let k = 0; k < 6; k++) g.fillRect(x - 11 + k * 2 - d, y - 10 + k * 2 - (d ? 1 : 0), 22 - k * 4 + 2 * d, 2 + d); }
      }
    },
  };
  return F;
}
