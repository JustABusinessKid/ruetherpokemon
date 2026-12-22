// Ibiza-Welt: Figuren mit Tagesablauf auf der echten Karte (Türnetz, Wege durch Türen, feste Plätze, Lage, Leistung)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { lage, stelle, setWetter } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { KARTEN, fakeG } from './hilfe.mjs';
import probe from './probe/paket.js';

K.installiere(probe);
const T0 = Date.UTC(2027, 7, 3, 9, 0), N = F.baueNetz(KARTEN);
const um = (zeit, plus = 0) => { stelle({ versatz: 0 }); setWetter('schoen'); stelle({ zeit }, T0); return lage(T0 + plus, T0); };

test('Ortsdaten: Form wie vereinbart, alle Plätze liegen auf der Karte, Steh- und Thekenplätze sind begehbar', () => {
  for (const [id, O] of Object.entries(K.ORTE)) {
    const G = N.G[O.map];
    assert.ok(O.name && G && O.rect.length === 4 && O.rect[0] <= O.rect[2] && O.rect[1] <= O.rect[3] && typeof O.kind === 'string' && Array.isArray(O.tags), `Ort ${id}`);
    assert.ok(O.rect[0] >= 0 && O.rect[1] >= 0 && O.rect[2] < G.w && O.rect[3] < G.h, `Ort ${id}: rect in der Karte ${O.map}`);
    for (const [art, sp] of Object.entries(O.spots || {})) for (const p of sp) {
      assert.ok(p[0] >= 0 && p[1] >= 0 && p[0] < G.w && p[1] < G.h, `Ort ${id}: Platz ${art} ${p}`);
      if (art === 'tuer') assert.ok(p[2] === 'out' || KARTEN[p[2]], `Ort ${id}: Türziel ${p[2]}`);
      else if (!['sitz', 'liege', 'bett', 'bank'].includes(art)) assert.ok(G.frei(p[0], p[1]), `Ort ${id}: Platz ${art} ${p} ist nicht begehbar`);
      else assert.ok([-1, 0, 1].some(dy => [-1, 0, 1].some(dx => G.frei(p[0] + dx, p[1] + dy))), `Ort ${id}: Platz ${art} ${p} ist nicht erreichbar`);
    }
  }
});

test('Türnetz: von draußen kommt man in jeden der 24 Innenräume und zurück', () => {
  const W = F.baue(KARTEN, K.ORTE, N);
  for (const raum of Object.keys(KARTEN).filter(k => k !== 'out')) for (const [a, b] of [['out', raum], [raum, 'out']]) {
    const vor = new Set([a]), q = [a];
    while (q.length) for (const e of N.kanten[q.shift()] || []) if (!vor.has(e.zu)) { vor.add(e.zu); q.push(e.zu); }
    assert.ok(vor.has(b), `kein Weg von ${a} nach ${b}`);
  }
  assert.ok(W.figs.length >= 7);
});

test('Tagesablauf: Hildegard steht um Viertel vor sechs vor dem La Sal, geht durch die Tür hinein und sitzt auf ihrem Platz', () => {
  const W = F.baue(KARTEN, K.ORTE, N), H = F.figur(W, 'probe-hildegard');
  const frueh = F.stand(W, H, um('05:45'));
  assert.deepEqual([frueh.karte, frueh.e.ort, frueh.e.tut, frueh.haltung], ['out', 'la-sal-tuer', 'wartet aufs Frühstück', 'steht']);
  // um sieben geht sie los: erst draußen zur Tür, dann drinnen zum Tisch (sichtbar auf beiden Karten, nie auf beiden zugleich)
  const karten = [];
  for (let s = 0; s < 120; s += 2) { const L = um('07:00', s * 1000), p = F.stand(W, H, L); karten.push(p.karte); assert.equal(F.sichtbar(W, L, 'out', null).some(x => x.fig === H), p.karte === 'out'); assert.equal(F.sichtbar(W, L, 'la-sal', null).some(x => x.fig === H), p.karte === 'la-sal'); }
  assert.ok(karten[0] === 'out' && karten[karten.length - 1] === 'la-sal' && karten.indexOf('la-sal') > 2, 'erst draußen, dann drinnen');
  assert.ok(karten.slice(karten.indexOf('la-sal')).every(k => k === 'la-sal'), 'kein Hin und Her');
  const sitzt = F.stand(W, H, um('09:00'));
  assert.deepEqual([sitzt.karte, sitzt.haltung, sitzt.x, sitzt.y], ['la-sal', 'sitzt', 2.5, 22.5]);
  // unterwegs läuft sie über begehbare Felder
  for (let s = 70; s < 110; s += 3) { const p = F.stand(W, H, um('07:00', s * 1000)); if (p.geht) assert.ok(N.G[p.karte].frei(Math.floor(p.x), Math.floor(p.y)), `Feld ${p.x}/${p.y} in ${p.karte}`); }
  assert.equal(F.stand(W, H, um('22:00')), null, 'nachts nicht in der Welt');
  // gleiche Uhr, gleiche Welt: ein zweiter Aufbau (anderer Spieler, Neustart) sieht dasselbe
  const W2 = F.baue(KARTEN, K.ORTE, F.baueNetz(KARTEN)), L = um('07:00', 40_000);
  assert.deepEqual(W2.figs.map(f => { const p = F.stand(W2, f, L); return p && [p.karte, p.x, p.y]; }), W.figs.map(f => { const p = F.stand(W, f, L); return p && [p.karte, p.x, p.y]; }));
});

test('Wetter und Ereignis werfen den Plan um; feste Plätze, Andrang und besetzte Liegen', () => {
  const W = F.baue(KARTEN, K.ORTE, N), H = F.figur(W, 'probe-hildegard');
  assert.equal(F.stand(W, H, um('12:00')).e.ort, 'pool-palace');
  assert.equal(F.besetzt(W, um('12:00'), 'pool-palace', 'liege', 0), H);
  assert.equal(F.besetzt(W, um('12:00'), 'pool-palace', 'liege', 3), null);
  setWetter('regen');
  const L = lage(T0 + 1000, T0), jetzt = F.stand(W, H, L);
  assert.equal(jetzt.karte, 'out', 'der Regen kommt: sie ist noch am Pool');
  const spaeter = F.stand(W, H, lage(T0 + 240_000, T0));
  assert.deepEqual([spaeter.karte, spaeter.e.ort, spaeter.haltung], ['lobby-palace', 'salinas', 'sitzt'], 'vier Minuten später sitzt sie in der Salinas');
  setWetter('schoen');
  // Ereignis: beim Probealarm steht das Personal in der Lobby
  const gast = F.figur(W, 'probe-gast#0');
  assert.equal(F.stand(W, gast, um('14:40')).e.ort, 'lobby-palace');
  F.stand(W, gast, um('14:46')); // der Alarm ist vorbei: von der Lobby zurück an den Pool
  assert.equal(F.stand(W, gast, um('16:00')).e.ort, 'pool-palace');
  assert.equal(F.stand(W, gast, um('16:00')).karte, 'out');
  // Runde: wechselt alle 30 Minuten zwischen zwei Orten
  const orte = new Set(['06:10', '06:40', '07:10', '07:40'].map(z => F.stand(W, gast, um(z, 200_000))?.e.ort));
  assert.deepEqual([...orte].sort(), ['la-sal-tuer', 'pool-palace']);
  // abends an der Theke: jede Figur an ihrem eigenen Platz, wer keinen bekommt, steht daneben
  const Lab = um('21:00'), plaetze = W.figs.filter(f => f.def.id === 'probe-gast').map(f => F.stand(W, f, Lab)).filter(p => p.e.platz === 'theke').map(p => `${p.x},${p.y}`);
  assert.equal(new Set(plaetze).size, 4, 'vier Thekenplätze, vier verschiedene Figuren');
  assert.equal(F.zaehle(W, Lab, 'salinas'), 6);
  assert.ok(F.nahe(W, Lab, 'lobby-palace', 6.5, 31.5, ['personal'], 3) && !F.nahe(W, Lab, 'lobby-palace', 30, 5, ['personal'], 3));
  assert.equal(F.lookVon(F.figur(W, 'probe-gast#1'), F.stand(W, gast, Lab).e).hand, 'dose', 'abends mit Dose (als)');
});

test('Zeichnen wirft nicht (alle Haltungen, echtes Gesicht, Gruppe)', () => {
  const W = F.baue(KARTEN, K.ORTE, N), g = fakeG(), api = { img: () => null, faceFrame() {} };
  for (const z of ['05:45', '07:01', '09:00', '12:00', '21:00']) { const L = um(z, 30_000); for (const karte of ['out', 'la-sal', 'lobby-palace']) for (const { fig, p } of F.sichtbar(W, L, karte, null)) F.male(g, fig, p, p.x * 32, p.y * 32, 1234, api, 1.2); }
});

test('Leistung: 3.000 Figuren kosten je Bild im Mittel weniger als 2 ms (nur rechnen, was auf der Karte und im Bild ist)', () => {
  K.installPaket({ id: 'masse', figuren: [{ id: 'masse-leute', n: 3000, versatz: 40, look: {},
    tag: [{ von: '05:30', runde: ['pool-palace', 'la-sal-tuer', 'la-sal', 'salinas', 'xtra-time', 'rezeption'], takt: 25 }, { von: '13:00', ort: 'la-sal', platz: 'sitz' }, { von: '15:00', runde: ['salinas', 'pool-palace', 'shop'], takt: 40 }, { von: '21:00', ort: 'xtra-time' }] }] });
  const W = F.baue(KARTEN, K.ORTE, N), v = { x0: 40, y0: 90, x1: 62, y1: 124 }; // Handy-Ausschnitt am Pool
  assert.equal(W.figs.filter(f => f.def.id === 'masse-leute').length, 3000);
  stelle({ versatz: 0 }); stelle({ zeit: '06:00' }, T0);
  F.sichtbar(W, lage(T0, T0), 'out', v); // erster Aufbau der Abschnitte
  const messe = schritt => {
    const zeiten = [];
    let gesehen = 0;
    for (let i = 0; i < 600; i++) { const L = lage(T0 + 3_600_000 + i * schritt, T0), t = performance.now(); gesehen += F.sichtbar(W, L, 'out', v, { n: 3 }).length; zeiten.push(performance.now() - t); }
    return { mittel: zeiten.reduce((a, b) => a + b, 0) / zeiten.length, gesehen: gesehen / zeiten.length };
  };
  const spiel = messe(16), hetze = messe(25_000); // wie im Spiel (60 Bilder je Sekunde) und als Härtetest (jedes Bild fünf Urlaubsminuten weiter, lauter Planwechsel)
  assert.ok(spiel.gesehen > 50, `es ist jemand im Bild (${spiel.gesehen.toFixed(0)} Figuren)`);
  // gemessen: 0,3 ms im Spiel, 1,5 ms im Härtetest. Die Schranken lassen Luft für einen ausgelasteten Rechner (lastabhängig: einzeln nachprüfen).
  assert.ok(spiel.mittel < 2, `im Spiel im Mittel ${spiel.mittel.toFixed(2)} ms je Bild`);
  assert.ok(hetze.mittel < 8, `im Härtetest im Mittel ${hetze.mittel.toFixed(2)} ms je Bild`);
});
