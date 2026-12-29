// Park-Welt, alle Pakete zusammen: Wer steht, steht für sich. Jede volle Stunde des Tages und jede Karte: Figuren mit Dienstplan (Personal, Posten, Bekannte, Belegschaft) und die Menge
// (Grüppchen, Schlangen, Tische) aus js/park/besucher. Keine zwei stehenden näher als 0,6 Felder, an Tischen und Bänken 0,45 (so eng stehen die Stühle); wer zusammengehört, darf näher stehen,
// aber nicht im anderen (0,25). Gezählt wird, was eine gute Sekunde später immer noch so ist: Wer gerade vorbeigeht oder ankommt, tritt zur Seite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN, fakeG } from './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';
import * as B from '../../js/park/besucher/bild.js';
import { WER } from '../../js/park/belegschaft/bild.js';

const STUNDEN = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4], stamm = id => String(id || '').split('#')[0];
const gehoert = (a, b) => a.fig.def === b.fig.def && a.fig.def.zusammen || [[a, b], [b, a]].some(([p, q]) => [p.p.e?.neben, p.p.e?.will?.mit].some(id => id && stamm(id) === q.fig.def.id));

function stehende(T, karte, rect, units) { // [{ wer, name, x, y, sitzt, gruppe, f }]
  const l = [], M = B.M;
  for (const f of F.sichtbar(T.welt.figuren, T.welt.lage, karte, rect, { n: 0 }, units)) if (!f.p.geht && f.p.haltung !== 'schwimmt') l.push({ wer: f.fig.id, name: f.fig.def.pool ? `Vorrat ${WER.get(f.fig.def.id)?.station}` : f.fig.id, x: f.p.x, y: f.p.y, sitzt: f.p.haltung !== 'steht', f });
  for (const g of M.gruppen) if (g.z !== 'weg' && (g.z !== 'geht' || g.halt > M.takt)) for (const k of g.koepfe) if (!k.p.geht) l.push({ wer: k, name: `Gast ${g.z}${g.halt > M.takt ? " redet" : ""}${g.fest ? " fest" : ""}${g.dann ? ` ${g.dann}` : ""}`, x: k.x, y: k.y, sitzt: k.p.haltung === 'sitzt', gruppe: g });
  for (const S of M.haus?.reihen || M.schlangen?.values() || []) for (const k of S.leute) if (!k.p.geht) l.push({ wer: k, name: `Schlange ${S.key}`, x: k.x, y: k.y, gruppe: S });
  return l.filter(q => q.x >= rect.x0 && q.x <= rect.x1 && q.y >= rect.y0 && q.y <= rect.y1);
}
function zuNah(l) {
  const aus = []; l.sort((a, b) => a.x - b.x);
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length && l[j].x - l[i].x < 0.6; j++) {
    const a = l[i], b = l[j], d = Math.hypot(a.x - b.x, a.y - b.y), eins = a.gruppe && a.gruppe === b.gruppe;
    if (d < (eins ? 0.25 : a.sitzt || b.sitzt ? 0.45 : 0.6) - 1e-6 && !(a.f && b.f && gehoert(a.f, b.f))) aus.push({ a, b, d });
  }
  return aus;
}
export function pruefe(T, karte, x, y, rect) { // ansehen, zwei Sekunden laufen lassen, nachsehen
  const v = T.view(karte, x, y); v.st.objs = []; v.st.legend = {};
  const lauf = n => { for (let i = 0; i < n; i++) { T.e.t += 33; if (i % 6 === 0) for (const e of ['boden', 'figuren']) v.ebene.male(e, fakeG(), rect, T.e.t); T.welt.takt(33); } }, seh = () => stehende(T, karte, rect, v.st.units);
  lauf(60); const l = seh(), erst = zuNah(l); if (!erst.length) return { n: l.length, faelle: [] };
  lauf(40); return { n: l.length, faelle: zuNah(seh()).filter(q => erst.some(p => p.a.wer === q.a.wer && p.b.wer === q.b.wer || p.a.wer === q.b.wer && p.b.wer === q.a.wer)).map(q => `${T.welt.lage.zeit} ${karte} ${q.a.x.toFixed(1)}/${q.a.y.toFixed(1)}: ${q.a.name} und ${q.b.name}, ${q.d.toFixed(2)}`) };
}
const gross = { park: 1, 'park-gaenge': 1 }, faelle = [];
function tag(karten, wetter, stunden = STUNDEN) {
  const T = testWelt(), W = () => T.welt.figuren; let n = 0; faelle.length = 0;
  for (const h of stunden) {
    T.view('park', 280, 380); T.welt.stelle({ zeit: `${String(h).padStart(2, '0')}:00`, ...(wetter && { wetter }) }); T.vor(0);
    for (const karte of karten) {
      const { map, gate } = KARTEN[karte].layouts[0]; if (!gross[karte]) { const r = pruefe(T, karte, gate[0] + 0.5, gate[1] + 0.5, { x0: 0, y0: 0, x1: map[0].length, y1: map.length }); n += r.n; faelle.push(...r.faelle); continue; }
      const fenster = new Set(); for (const f of W().figs) { const p = F.stand(W(), f, T.welt.lage, { n: 0 }); if (p?.karte === karte) fenster.add(`${Math.floor(p.x / 28)},${Math.floor(p.y / 40)}`); } // so viel zeigt ein Handy hochkant
      for (const f of fenster) { const [a, b] = f.split(',').map(Number), r = pruefe(T, karte, a * 28 + 14, b * 40 + 20, { x0: a * 28, y0: b * 40, x1: a * 28 + 28, y1: b * 40 + 40 }); n += r.n; faelle.push(...r.faelle); }
    }
  }
  return n;
}
const PARK = Object.keys(KARTEN).filter(k => k === 'park' || k.startsWith('park-')), haeuser = PARK.filter(k => !gross[k]);

test('Alle Häuser, jede volle Stunde: Keine zwei stehen ineinander', () => { const n = tag(haeuser); assert.ok(n > 8000, `${n} Leute`); assert.deepEqual([...faelle], []); });
test('Servicegänge, jede volle Stunde: Keine zwei stehen ineinander', () => { const n = tag(['park-gaenge']); assert.ok(n > 1000, `${n} Leute`); assert.deepEqual([...faelle], []); });
test('Draußen, jede volle Stunde: Keine zwei stehen ineinander', () => { const n = tag(['park']); assert.ok(n > 10000, `${n} Leute`); assert.deepEqual([...faelle], []); });
test('Bei Regen drängen alle unter Dächer und in die Häuser: Auch dann steht jeder für sich', () => { const n = tag(PARK, 'regen', [12, 17]); assert.ok(n > 1000, `${n} Leute`); assert.deepEqual([...faelle], []); });
