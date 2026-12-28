// Park-Simulation, Modul sicherheit: Störfälle kommen von selbst. Zeitplan über 28 Tage, Verschleiß, Folgen am nächsten Tag,
// Gleichlauf dt = 1 gegen dt = 30, Rechenzeit eines Tages, Zustand als JSON.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARK, ctxNeu, laufe, uhr } from './sim-hilfe.mjs';
import * as M from '../../js/park/sim/sicherheit/index.js';
import { ABLAEUFE, ARTEN } from '../../js/park/sim/sicherheit/ablaeufe.js';
import { tagesplan, monatsplan, verschleiss, SCHWER } from '../../js/park/sim/sicherheit/plan.js';
import { PLAN } from '../../js/park/sim/sicherheit/regeln.js';

const SEED = 4711;
const zaehle = (seed, eingang) => {
  const n = Object.fromEntries(ARTEN.map((a) => [a, 0]));
  let hoechstens = 0, gesamt = 0, leer = 0;
  for (let tag = 1; tag <= 28; tag++) { const p = tagesplan(seed, tag, eingang).plan; hoechstens = Math.max(hoechstens, p.length); gesamt += p.length; if (!p.length) leer++; for (const e of p) n[e.art]++; }
  return { n, hoechstens, gesamt, leer };
};
const text = (n) => ARTEN.map((a) => `${ABLAEUFE[a].name} ${n[a]}`).join(', ');

test('Zeitplan über 28 Tage: Anzahl je Art, höchstens vier am Tag, Abstand, nie zwei schwere im selben Fenster', (t) => {
  const z = zaehle(SEED);
  for (const a of ARTEN) assert.ok(z.n[a] >= 1, `${a} kommt im Monat vor`);
  assert.ok(z.hoechstens <= PLAN.hoechstens);
  for (let tag = 1; tag <= 28; tag++) {
    const p = tagesplan(SEED, tag).plan;
    assert.deepEqual(p, tagesplan(SEED, tag).plan, 'gleicher Seed, gleicher Plan');
    let schwerFrei = 0;
    p.forEach((e, i) => {
      assert.ok(e.minute >= PLAN.von && e.minute <= PLAN.bis, `Tag ${tag}: ${e.art} um ${uhr(e.minute)}`);
      if (i) assert.ok(e.minute - p[i - 1].minute >= PLAN.abstandMin);
      if (SCHWER[e.art]) { assert.ok(e.minute >= schwerFrei, `Tag ${tag}: zwei schwere zu dicht`); schwerFrei = e.minute + PLAN.reserveMin[e.art]; }
    });
  }
  const fest = monatsplan(SEED, 0);
  assert.equal(new Set([fest.strom, fest.rohrbruch, fest.kaelte, fest.raeumung, ...fest.gewitter]).size, 4 + PLAN.gewitterTageJe28);
  assert.notDeepEqual(zaehle(SEED + 1).n, z.n, 'anderer Seed, anderer Monat');
  t.diagnostic(`MESSWERT Seed ${SEED}, 28 Tage: ${z.gesamt} Störfälle, höchstens ${z.hoechstens} am Tag, ${z.leer} Tage ohne Störfall: ${text(z.n)}`);
  for (const s of [1, 2, 3]) { const y = zaehle(s); t.diagnostic(`  Seed ${s}: ${y.gesamt} Störfälle, höchstens ${y.hoechstens} am Tag: ${text(y.n)}`); }
  let summe = 0;
  for (let s = 100; s < 300; s++) summe += zaehle(s).gesamt;
  t.diagnostic(`  Mittel über 200 Seeds: ${(summe / 200).toFixed(1).replace('.', ',')} Störfälle in 28 Tagen (${(summe / 200 / 28).toFixed(2).replace('.', ',')} am Tag)`);
});

test('Verschleiß aus bahnen und netze: Wer nicht wartet, hat mehr technische Störfälle', (t) => {
  assert.equal(verschleiss(null), null);
  assert.equal(verschleiss({ 'bahn-dive': { status: 'läuft', verschleiss: 0.2 }, 'bahn-mlc': { verschleiss: 0.6 } }), 0.4);
  assert.equal(verschleiss({ strom: { ok: true }, anlagen: { pumpe: { verschleiss: 80 } } }), 0.8);
  const technik = (n) => n.bahn + n.strom + n.rohrbruch + n.kaelte;
  let gut = 0, mittel = 0, schlecht = 0;
  for (let s = 1; s <= 100; s++) { gut += technik(zaehle(s, { bahnen: 0.05, netze: 0.05 }).n); mittel += technik(zaehle(s).n); schlecht += technik(zaehle(s, { bahnen: 0.9, netze: 0.9 }).n); }
  assert.ok(gut < mittel && mittel < schlecht);
  // Das Modul liest den Verschleiß beim Tagesbeginn über ctx.lies.
  const plan = (lagen) => { const ctx = ctxNeu({ lagen }), z = M.neu(PARK, 7); M.tick(z, { tag: 5, minute: 0, dt: 1 }, ctx); return z.plan.map((e) => e.art + '@' + e.minute); };
  const alle = (v) => { const ctx = ctxNeu({ lagen: { bahnen: { a: { verschleiss: v } }, netze: { strom: { ok: true, verschleiss: v } } } }), z = M.neu(PARK, 7); let n = 0; for (let tag = 1; tag <= 28; tag++) { M.tick(z, { tag, minute: 0, dt: 1 }, ctx); n += z.plan.filter((e) => PLAN.technik[e.art]).length; z.zeit = tag * 1440 - 1; z.ablaeufe = []; z.einsaetze = []; z.gestoppt = []; } return n; };
  assert.deepEqual(plan({}), tagesplan(7, 5).plan.map((e) => e.art + '@' + e.minute));
  assert.ok(alle(0.95) >= alle(0.05));
  t.diagnostic(`MESSWERT technische Störfälle (Bahn, Strom, Rohr, Kälte) in 28 Tagen, Mittel über 100 Seeds: Verschleiß 5 %: ${(gut / 100).toFixed(1).replace('.', ',')}, mittel (33 %): ${(mittel / 100).toFixed(1).replace('.', ',')}, Verschleiß 90 %: ${(schlecht / 100).toFixed(1).replace('.', ',')}`);
});

/** Ein Lauf über ganze Tage. Rückgabe: Zustand, Ereignisse, Lage am Ende, Zählungen aus dem Lauf. */
function monat({ modus, dt, tage = 28, seed = SEED, lagen = {} }) {
  const ctx = ctxNeu({ modus, lagen }), z = M.neu(PARK, seed), fehler = [], je = Object.fromEntries(ARTEN.map((a) => [a, 0])), urteile = { sauber: 0, holprig: 0, verschleppt: 0 };
  let schwerZugleich = 0, offenAmTagesende = 0, gesehen = new Set();
  const ms = laufe(M, z, ctx, { minuten: tage * 1440, dt, vor: (t) => {
    if (t.minute % 30 === 0) fehler.push(...M.pruefe(z, ctx));
    schwerZugleich = Math.max(schwerZugleich, z.ablaeufe.filter((a) => ABLAEUFE[a.art].schwer).length);
    for (const f of z.archiv) if (!gesehen.has(z.tag + f.id)) { gesehen.add(z.tag + f.id); je[f.art]++; urteile[f.urteil]++; }
    if (t.minute === 1440 - dt) offenAmTagesende = Math.max(offenAmTagesende, z.ablaeufe.length);
  } });
  for (const f of z.archiv) if (!gesehen.has(z.tag + f.id)) { gesehen.add(z.tag + f.id); je[f.art]++; urteile[f.urteil]++; }
  return { z, ctx, ms, fehler, je, urteile, schwerZugleich, offenAmTagesende, lage: M.lage(z, ctx) };
}

test('28 Tage Casual: Jeder Störfall aus dem Plan läuft bis zum Ende, nie zwei schwere zugleich', (t) => {
  const m = monat({ modus: 'casual', dt: 1 });
  const geplant = zaehle(SEED);
  const gestartet = ARTEN.reduce((s, a) => s + m.je[a], 0);
  assert.deepEqual(m.fehler, []);
  assert.ok(m.schwerZugleich <= 1, `schwere zugleich: ${m.schwerZugleich}`);
  assert.equal(m.z.ablaeufe.length, 0);
  assert.equal(m.urteile.sauber, gestartet, 'in Casual läuft jeder Störfall sauber durch');
  assert.ok(gestartet <= geplant.gesamt && gestartet >= geplant.gesamt - 4, `gestartet ${gestartet}, geplant ${geplant.gesamt}`);
  assert.equal(m.lage.alarmstufe, 'gruen');
  t.diagnostic(`MESSWERT 28 Tage Casual: ${gestartet} von ${geplant.gesamt} geplanten Störfällen gelaufen und beendet (${text(m.je)}), schwere zugleich höchstens ${m.schwerZugleich}, am Tagesende noch offen höchstens ${m.offenAmTagesende}, Rechenzeit ${m.ms.toFixed(0)} ms für 40.320 Schritte`);
});

test('28 Tage Simulation ohne Parkleiter: Der Park läuft weiter, alles endet, Folgen am nächsten Tag', (t) => {
  const m = monat({ modus: 'simulation', dt: 1 });
  const gelaufen = ARTEN.reduce((s, a) => s + m.je[a], 0);
  assert.deepEqual(m.fehler, []);
  assert.ok(m.schwerZugleich <= 1);
  assert.equal(m.urteile.verschleppt, gelaufen, 'ohne Parkleiter ist jeder Störfall verschleppt');
  assert.equal(m.z.ablaeufe.length, 0);
  const folgen = m.ctx.ereignisse.filter((e) => e.art === 'sicherheit-folge'), arten = {};
  for (const f of folgen) arten[f.folge] = (arten[f.folge] ?? 0) + 1;
  assert.ok(folgen.length >= gelaufen - 3);
  assert.ok(arten.ruf && arten.auflage && arten['bahn-pruefung']);
  t.diagnostic(`MESSWERT 28 Tage Simulation ohne Befehl: ${gelaufen} Störfälle, alle verschleppt und von der Schichtleitung beendet; ${folgen.length} Folgen an Folgetagen: ${Object.entries(arten).map(([k, n]) => `${k} ${n}`).join(', ')}`);
});

test('Folgen von gestern: stehen in lage, die Auflage hält Gelb bis 12 Uhr', () => {
  const ctx = ctxNeu({ modus: 'simulation' }), z = M.neu(PARK, SEED);
  M.tick(z, { tag: 1, minute: 0, dt: 1 }, ctx);
  z.plan.length = 0;   // nur der ausgelöste Fall
  laufe(M, z, ctx, { tag: 1, minute: 1, minuten: 599 });
  M.befehl(z, { art: 'ausloesen', ablauf: 'gewitter' }, ctx);
  laufe(M, z, ctx, { tag: 1, minute: 600, minuten: 840 });
  let l = M.lage(z, ctx);
  assert.equal(l.folgen.length, 0); assert.equal(l.folgenMorgen.length, 1); assert.equal(l.folgenMorgen[0].art, 'auflage'); assert.equal(l.folgenMorgen[0].tag, 2);
  assert.ok(l.zufriedenheit < 0); assert.equal(l.heute.verschleppt, 1);
  laufe(M, z, ctx, { tag: 2, minute: 0, minuten: 600 });
  l = M.lage(z, ctx);
  assert.equal(l.folgen[0].art, 'auflage'); assert.equal(l.folgenMorgen.length, 0);
  assert.equal(l.gestern.verschleppt, 1); assert.equal(l.gestern.tag, 1);
  assert.equal(l.alarmstufe, 'gelb'); assert.match(l.alarmGrund, /Auflage/);
  const nein = M.befehl(z, { art: 'alarm', stufe: 'gruen' }, ctx);
  assert.equal(nein.ok, false); assert.match(nein.text, /12:00/);
  laufe(M, z, ctx, { tag: 2, minute: 600, minuten: 125 });
  assert.equal(M.lage(z, ctx).alarmstufe, 'gruen');
  assert.ok(M.lage(z, ctx).heute.gelbMin >= 720);
});

test('Gleichlauf: dt = 1 und dt = 30 kommen zum selben Tagesergebnis', (t) => {
  for (const modus of ['casual', 'simulation']) {
    const a = monat({ modus, dt: 1, tage: 28 }), b = monat({ modus, dt: 30, tage: 28 }), c = monat({ modus, dt: 60, tage: 28 });
    assert.deepEqual(JSON.parse(JSON.stringify(b.z)), JSON.parse(JSON.stringify(a.z)), modus + ': Zustand');
    assert.deepEqual(b.lage, a.lage, modus + ': Lage');
    assert.deepEqual(b.ctx.ereignisse, a.ctx.ereignisse, modus + ': Ereignisse');
    assert.deepEqual(c.ctx.ereignisse, a.ctx.ereignisse, modus + ': Ereignisse bei dt = 60');
    t.diagnostic(`MESSWERT ${modus}, 28 Tage: ${a.ctx.ereignisse.length} Ereignisse, Zustand, Lage und Ereignisse bei dt = 1, 30 und 60 gleich (Abweichung 0)`);
  }
  // Ein einzelner Tag mit Störfällen.
  const tag = Array.from({ length: 28 }, (_, i) => i + 1).find((d) => tagesplan(SEED, d).plan.length >= 3);
  const lauf = (dt) => { const ctx = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, SEED); laufe(M, z, ctx, { tag, minuten: 1440, dt }); return { z, n: ctx.ereignisse.length, l: M.lage(z, ctx) }; };
  const x = lauf(1), y = lauf(30);
  assert.deepEqual(y.l, x.l); assert.equal(x.l.heute.stoerfaelle, tagesplan(SEED, tag).plan.length);
  t.diagnostic(`  Tag ${tag} mit ${x.l.heute.stoerfaelle} Störfällen: ${x.n} Ereignisse, Lage gleich`);
});

test('Ein Tag rechnet in unter 50 ms', (t) => {
  const tag = Array.from({ length: 28 }, (_, i) => i + 1).find((d) => tagesplan(SEED, d).plan.length >= PLAN.hoechstens - 1);
  const messe = (dt, modus) => { let best = Infinity; for (let i = 0; i < 7; i++) { const ctx = ctxNeu({ modus }), z = M.neu(PARK, SEED); best = Math.min(best, laufe(M, z, ctx, { tag, minuten: 1440, dt })); } return best; };
  const m1 = messe(1, 'casual'), m30 = messe(30, 'casual'), s1 = messe(1, 'simulation');
  // Mit Lage nach jedem Schritt, wie sie ein Leitstand abruft.
  let mitLage = Infinity;
  for (let i = 0; i < 5; i++) { const ctx = ctxNeu({ modus: 'casual' }), z = M.neu(PARK, SEED), t0 = performance.now(); for (let m = 0; m < 1440; m++) { M.tick(z, { tag, minute: m, dt: 1 }, ctx); M.lage(z, ctx); } mitLage = Math.min(mitLage, performance.now() - t0); }
  assert.ok(m1 < 50, `dt = 1: ${m1.toFixed(1)} ms`);
  assert.ok(m30 < 50 && s1 < 50);
  t.diagnostic(`MESSWERT Tag ${tag} (${tagesplan(SEED, tag).plan.length} Störfälle), bester von 7 Läufen: dt = 1 Casual ${m1.toFixed(1).replace('.', ',')} ms, dt = 1 Simulation ${s1.toFixed(1).replace('.', ',')} ms, dt = 30 ${m30.toFixed(2).replace('.', ',')} ms; mit lage() nach jedem der 1440 Schritte ${mitLage.toFixed(1).replace('.', ',')} ms`);
});

test('Zustand besteht nur aus JSON-Werten: speichern, laden, weiterrechnen gibt dasselbe', () => {
  const tag = Array.from({ length: 28 }, (_, i) => i + 1).find((d) => tagesplan(SEED, d).plan.length >= 3);
  const c1 = ctxNeu({ modus: 'simulation' }), z1 = M.neu(PARK, SEED);
  assert.deepEqual(JSON.parse(JSON.stringify(z1)), z1);
  let mitten = null;
  laufe(M, z1, c1, { tag, minuten: 1440, vor: () => { if (!mitten && z1.ablaeufe.some((a) => a.offen)) mitten = { z: JSON.stringify(z1), n: c1.ereignisse.length, zeit: z1.zeit }; } });
  assert.ok(mitten, 'ein Ablauf wartet auf eine Entscheidung');
  const z2 = JSON.parse(mitten.z), c2 = ctxNeu({ modus: 'simulation' });
  assert.deepEqual(JSON.parse(JSON.stringify(z2)), z2);
  laufe(M, z2, c2, { tag, minute: mitten.zeit % 1440, minuten: 1440 - (mitten.zeit % 1440) });
  assert.deepEqual(z2, JSON.parse(JSON.stringify(z1)));
  assert.deepEqual(c2.ereignisse, c1.ereignisse.slice(mitten.n));
  // Einstieg mitten am Tag: Was vorher im Plan stand, entfällt, nichts bricht.
  const c3 = ctxNeu(), z3 = M.neu(PARK, SEED);
  laufe(M, z3, c3, { tag, minute: 900, minuten: 540 });
  assert.deepEqual(M.pruefe(z3, c3), []);
  assert.ok(z3.plan.filter((e) => e.minute < 900).every((e) => e.status === 'entfallen'));
  // lage ändert den Zustand nicht.
  const vorher = JSON.stringify(z3); M.lage(z3, c3); M.pruefe(z3, c3);
  assert.equal(JSON.stringify(z3), vorher);
});
