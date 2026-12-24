// Führung durch eine Mission in Schritten (mission.regie, siehe js/quest/engine.js): Es ist immer genau ein Schritt dran. Er steht oben, eine Spur
// aus Punkten auf dem Boden führt hin, über dem Ziel wippt ein Pfeil. Weg und Spur machen einen Bogen um Blickkegel.
//   fuehrung({ schritte: [{ ch, text }], tarnung: { ab, typen, text }, reden })
//   ch    Zeichen der Legende; mehrere ('faq') = alle, in beliebiger Reihenfolge, gezeigt wird das nächste
//   tarnung  sobald Schritt ab (Index) erledigt ist, beachten einen Figuren dieser typen nicht mehr (Verkleidung), ihre Kegel verschwinden
//   reden    so lange wird man höchstens festgequatscht (ms)
// Ziel der Mission: objective { type: 'regie' }, gezählt werden die Schritte (bei mehreren Zeichen jedes einzeln). Jede andere objective bleibt, wie sie
// ist; dann führt das hier nur. Weitere Möglichkeiten:
//   { text, ziele: st => [{ x, y, art?, wer? }], fertig: st => bool }  Schritt ohne Legendenzeichen (Tresore, Bäume, Orte, Figuren); wer = nur diese Einheit
//   text als Funktion (st, ziel) => string · ruhig: true am Schritt = Text ohne Spur (hier sucht, wartet oder schleicht der Spieler selbst)
//   mit: andere Regie der Mission; beide laufen, die Führung liefert Auftrag und Spur · reden: null lässt die Gesprächsdauer, wie sie ist
//   satt     Wer einen festgequatscht hat, lässt danach alle so lange in Ruhe (ms), beim zweiten Mal doppelt, beim dritten dreimal so lange (0 = aus).
//            Wer einem zweimal etwas abgenommen hat, gibt auf und beachtet keinen mehr: Sonst lief man denselben Weg beliebig oft
//   umZonen: true = die Spur umgeht auch Kameras und Bewegungsmelder (Zonen)
// Im Team zeigt die Spur von dem, der am schnellsten dort ist und das Ziel benutzen kann (only, needs).
import { malSpur, malZiel, malPfeil, spurAn } from './spur.js';

const ALLE = 400; // so oft (ms) werden Kegel, Ziel und Spur neu berechnet

export function fuehrung({ schritte, tarnung = null, reden = 3500, mit = null, umZonen = false, satt = 10_000 }) {
  const objekte = (st, s) => (s.ch ? st.objs.filter(o => o.kind === 'obj' && s.ch.includes(o.ch)) : []);
  const offene = (st, s) => (s.ziele ? s.ziele(st) : objekte(st, s).filter(o => !o.count));
  const fertig = (st, s) => (s.fertig ? s.fertig(st) : !offene(st, s).length);
  const viele = s => s.ch?.length > 1;
  const kann = (st, u, z) => { const D = z.ch && st.legend[z.ch]; return !u.down && (z.wer == null || z.wer === u.i) && (!D?.only || [].concat(D.only).includes(u.id)) && (!D?.needs || z.free || u.thing === D.needs); };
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
    start(st, R) {
      mit?.start?.(st, R);
      st.regie = { ...st.regie, ok: schritte.map(() => false), i: 0, ziel: null, spur: [], kegel: new Set(), neu: 0, tarn: false, wer: 0 };
      if (reden != null) for (const e of st.enemies) e.opt = { ...e.opt, talks: Math.min(e.opt.talks ?? reden, reden) };
    },
    gestellt(st, e, u, ev, R) {
      const c = e.opt.confiscate, r = mit?.gestellt?.(st, e, u, ev, R);
      if (satt && !r && u.thing && (c === true || c === u.thing) && (e.nahm = (e.nahm || 0) + 1) >= 2) e.opt = { ...e.opt, blind: true };
      return r;
    },
    schritt(st, dt, ev, R) {
      if (satt) for (const e of st.enemies) if (e.state === 'talk') e.redet = st.units.find(u => u.held?.by === e.i) || e.redet || true; else if (e.redet) { const u = e.redet; e.redet = null; e.calmUntil = Math.max(e.calmUntil, st.time + satt * (e.oft = (e.oft || 0) + 1)); if (u !== true) u.immuneUntil = Math.max(u.immuneUntil, st.time + 0.8 * satt); }
      mit?.schritt?.(st, dt, ev, R);
      const Z = st.regie;
      schritte.forEach((s, i) => { if (!Z.ok[i] && fertig(st, s) && (s.ch || schritte.slice(0, i).every((_, k) => Z.ok[k]))) { Z.ok[i] = true; Z.neu = 0; ev.push({ type: 'schritt', i }); } });
      if (tarnung && !Z.tarn && Z.ok[tarnung.ab]) {
        Z.tarn = true; Z.neu = 0;
        for (const e of st.enemies) if (tarnung.typen.includes(e.type)) { e.opt = { ...e.opt, blind: true }; if (!['patrol', 'talk'].includes(e.state)) R.calm(st, e, ev); }
        ev.push({ type: 'tarnung' });
      }
      if (st.time < Z.neu) return;
      Z.neu = st.time + ALLE; Z.i = Z.ok.indexOf(false); Z.kegel.clear();
      for (const e of st.enemies) {
        const r = 8, ex = Math.floor(e.x), ey = Math.floor(e.y);
        if (e.opt.blind || st.units.every(u => Math.hypot(e.x - u.x, e.y - u.y) > 26)) continue;
        for (let y = ey - r; y <= ey + r; y++) for (let x = ex - r; x <= ex + r; x++) if (x >= 0 && y >= 0 && x < st.w && y < st.h && R.sieht(st, e, x + 0.5, y + 0.5)) Z.kegel.add(y * st.w + x);
      }
      // >>> jahr:m11-blackout-a  Warum: Kameras und Bewegungsmelder (Zonen im Takt) lagen mitten auf der Spur, sie führte den Spieler hinein.
      // Jetzt macht sie einen Bogen darum wie um Blickkegel; gibt es keinen anderen Weg, geht sie hindurch. Nur mit umZonen: true.
      if (umZonen) for (const o of st.objs) { const q = o.kind === 'obj' && !o.done && st.legend[o.ch].zone; if (q?.noise || q?.hold || q?.meter) for (let y = Math.floor(o.y - q.r); y <= o.y + q.r + 1; y++) for (let x = Math.floor(o.x - q.r); x <= o.x + q.r + 1; x++) if (x >= 0 && y >= 0 && x < st.w && y < st.h && Math.hypot(x - o.x, y - o.y) <= q.r) Z.kegel.add(y * st.w + x); }
      // <<<
      const s = schritte[Z.i];
      const alt = Z.ziel && s?.ch?.includes(Z.ziel.ch) && !Z.ziel.count ? Z.ziel : null; // einmal gezeigt, bleibt es dabei, bis es erledigt ist
      // >>> jahr:m03-expo-a  Warum: ziele(st) lief erst, nachdem Z.ziel schon null war. Eine Mission konnte das eben gezeigte Ziel also nicht
      // festhalten, und bei zwei ähnlich weiten Zielen sprang die Spur unterwegs hin und her. Jetzt sieht ziele(st) noch das alte.
      const liste = !s || s.ruhig ? [] : alt ? [alt] : offene(st, s);
      // <<<
      Z.ziel = null; Z.spur = [];
      if (!s || s.ruhig) return;
      for (const o of liste) { // das nächste offene Ziel zu Fuß
        const wer = st.units.filter(u => kann(st, u, o));
        for (const u of wer.length ? wer : st.units.filter(x => !x.down)) { const p = R.pathTo(st, u, Math.floor(o.x), Math.floor(o.y), 1); if (p && (!Z.ziel || p.length < Z.spur.length)) { Z.ziel = o; Z.spur = p; Z.wer = u.i; } }
      }
      if (Z.ziel) Z.spur = gerade(st, st.units[Z.wer], Z.spur, R);
    },
    ziel(st, R) {
      if (mit?.ziel) return mit.ziel(st, R);
      const total = schritte.reduce((n, s) => n + (viele(s) ? s.ch.length : 1), 0);
      return { done: schritte.reduce((n, s, i) => n + (viele(s) ? objekte(st, s).filter(o => o.count).length : +st.regie.ok[i]), 0), total, min: total };
    },
    kosten: st => (x, y) => (st.regie.kegel.has(y * st.w + x) ? 6 : 0),
    auftrag: st => { const s = schritte[st.regie.i], o = st.regie.ziel; return !s ? 'Geschafft!' : typeof s.text === 'function' ? s.text(st, o) : viele(s) && o ? `${s.text}${st.legend[o.ch].name}` : s.text.replace(/: $/, ''); },
    ereignis(e, V) { if (e.type === 'tarnung') { V.msg(tarnung.text, 4500); return true; } return e.type === 'schritt' || !!mit?.ereignis?.(e, V); },
    // >>> jahr:m10-uptober-a  Warum: Stehen mehrere Rüther neben dem Ziel, fächert die Ansicht sie darüber auf, und der Tipp aufs Ziel wählte immer
    // wieder den davor statt den Befehl zu geben. Ist nur der gewählt, den die Spur führt, gilt ein Tipp genau aufs Ziel dem Ziel.
    tipp(sx, sy, st) {
      const eigen = mit?.tipp?.(sx, sy, st), z = st.regie.ziel, V = st.regie.V;
      if (eigen || !V || z?.id == null || V.auswahl.length !== 1 || V.auswahl[0] !== st.regie.wer) return eigen;
      const p = V.toScreen((z.x + 0.5) * V.TILE, (z.y + 0.5) * V.TILE);
      return Math.hypot(p.x - sx, p.y - sy) <= 14 ? { obj: z.id } : eigen;
    },
    // <<<
    male(ebene, st, V) {
      st.regie.V = V; // jahr:m10-uptober-a: für tipp
      mit?.male?.(ebene, st, V);
      const Z = st.regie, T = V.TILE, z = Z.ziel;
      if (!z) return;
      const x = (z.x + 0.5) * T, y = (z.y + 0.5) * T;
      // >>> jahr:m11-blackout-a  Warum: In dunklen Missionen lag die Spur unter der Dunkelheit und war außerhalb des Lichtkreises weg. Dort malt
      // sie die Ebene 'dunkel' (js/quest/view.js, über der Dunkelheit, unter Kegeln und Figuren), mit Schein (spur.js).
      if (ebene === (st.dark ? 'dunkel' : 'boden')) { malZiel(V.g, x, y + 8, V.rt); if (spurAn()) { const u = V.upos(st.units[Z.wer]); malSpur(V.g, [[u.x, u.y], ...Z.spur.map(p => [p.x + 0.5, p.y + 0.5]), [z.x + 0.5, z.y + 0.5]], { TILE: T, t: V.rt, dunkel: st.dark }); } }
      // <<<
      if (ebene === 'oben') malPfeil(V.g, x, y - 36, V.rt);
    },
  };
  for (const k of Object.keys(mit || {})) F[k] ??= mit[k]; // alles, was die Führung nicht selbst macht (sieht, fertig, knopf, leiste, …)
  return F;
}
