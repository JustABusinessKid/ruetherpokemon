// Ibiza-Welt: Figuren mit Tagesablauf auf der echten Karte (Ortsverzeichnis, Türnetz, Wege durch Türen, Plätze, Schlangen, Lage, Leistung)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { lage, stelle, setWetter } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { KARTEN, ZUSATZKARTEN, fakeG } from './hilfe.mjs';
import { nurProbe } from './probe/allein.mjs';

nurProbe();
const T0 = Date.UTC(2027, 7, 3, 9, 0), N = F.baueNetz(KARTEN);
// plus in echten ms: 5000 ms sind eine Urlaubsminute
const um = (zeit, plus = 0) => { stelle({ versatz: 0 }); setWetter('schoen'); stelle({ zeit }, T0); return lage(T0 + plus, T0); };
const xy = p => [p.x, p.y];

test('Ortsverzeichnis: 348 Orte, Stellen mit Kommastelle auf der Karte; ein Raum sammelt die Stellen seiner Bereiche; belegt nennt gemalte Gäste', () => {
  assert.ok(Object.keys(K.ORTE).length >= 340);
  for (const [id, O] of Object.entries(K.ORTE)) {
    const G = N.G[O.map];
    assert.ok(O.name && G && O.rect.length === 4 && O.rect[0] <= O.rect[2] && O.rect[1] <= O.rect[3] && typeof O.kind === 'string' && Array.isArray(O.tags), `Ort ${id}`);
    for (const [art, sp] of Object.entries(O.spots || {})) for (const p of sp) {
      assert.ok(p[0] >= 0 && p[1] >= 0 && p[0] < G.w && p[1] < G.h, `Ort ${id}: Stelle ${art} ${p}`);
      const f = F.naheFrei(G, ...(art === 'bildschirm' ? p.slice(5) : p.slice(0, 2)), 2); // ein Bildschirm hängt an der Wand, davor liegt das Feld zum Hinsehen
      assert.ok(G.frei(f[0], f[1]), `Ort ${id}: von ${art} ${p} aus ist kein begehbares Feld in der Nähe`);
    }
  }
  // Raum = eigene Stellen und die aller Teilbereiche; was filtert das dritte Feld; gemalte Gäste sitzen schon
  assert.equal(K.ORTE['la-sal'].spots.sitz.length, 1);
  assert.ok(K.stellen('la-sal', 'sitz').length > 150, 'alle Stühle des La Sal');
  assert.deepEqual(K.stellen('la-sal', 'sitz').slice(0, 1), K.ORTE['la-sal'].spots.sitz);
  assert.equal(K.stellen('wassersport', 'boot', 'tretboot').length, 2);
  assert.equal(K.stellen('haus-personal', 'tuer', 'la-sal').length, 1);
  const bar = K.stellen('lobby-palace.bar', 'theke');
  assert.ok(K.istGemalt('lobby-palace.bar', bar[1]) && !K.istGemalt('lobby-palace.bar', bar[0]), 'belegt: gleiche Koordinaten wie der Platz');
  assert.ok(K.istGemalt('lobby-palace', bar[1]), 'auch vom Raum aus gefragt');
  assert.deepEqual(F.stelleVon({ ort: 'wing-3000.zimmer-3102', platz: 'bett' }, K.ORTE), { karte: 'wing-3000', x: 2, y: 21 });
  assert.deepEqual(F.stelleVon({ at: [10, 12], karte: 'la-sal' }, K.ORTE), { karte: 'la-sal', x: 10.5, y: 12.5 });
});

test('Türnetz: von draußen kommt man in jeden der 27 Innenräume und zurück (auch Fitnessraum, Personalbereich, Dach)', () => {
  const W = F.baue(KARTEN, K.ORTE, N), raeume = Object.keys(KARTEN).filter(k => k !== 'out' && !ZUSATZKARTEN[k]); // Zusatzkarten (Stadt, Dach …) hängen nicht alle am Türnetz: zusatzkarten.test.mjs
  assert.equal(raeume.length, 27);
  for (const raum of raeume) for (const [a, b] of [['out', raum], [raum, 'out']]) {
    const vor = new Set([a]), q = [a];
    while (q.length) for (const e of N.kanten[q.shift()] || []) if (!vor.has(e.zu)) { vor.add(e.zu); q.push(e.zu); }
    assert.ok(vor.has(b), `kein Weg von ${a} nach ${b}`);
  }
  assert.ok(N.kanten.personal.some(e => e.zu === 'dach-lobby') && N.kanten['dach-lobby'].some(e => e.zu === 'personal') && N.kanten['lobby-palace'].some(e => e.zu === 'personal') && N.kanten.out.some(e => e.zu === 'gym'));
  assert.ok(W.figs.length >= 12);
});

test('Tagesablauf: Hildegard steht früh vorn in der Schlange, geht hinein, sobald sie dran ist, und sitzt auf ihrem Platz', () => {
  const W = F.baue(KARTEN, K.ORTE, N), H = F.figur(W, 'probe-hildegard'), Q = W.schlangen.get('probe-la-sal');
  const frueh = F.stand(W, H, um('05:45'));
  assert.deepEqual([frueh.karte, frueh.e.ort, frueh.e.tut, frueh.haltung, frueh.platz], ['out', 'la-sal-terrasse', 'wartet aufs Frühstück', 'steht', 0]);
  assert.deepEqual(xy(frueh), Q.slots[0], 'am Kopf der Schlange, vor der Tür des La Sal');
  assert.equal(F.stand(W, H, um('07:01')).e.schlange, 'probe-la-sal', 'um sieben wird geöffnet; sie wartet, bis sie dran ist (Takt zwei Minuten)');
  // 07:02: dran. Erst draußen zur Tür, dann drinnen zum Tisch (sichtbar auf beiden Karten, nie auf beiden zugleich)
  const karten = [];
  for (let s = 0; s < 60; s += 1) { const L = um('07:02', s * 1000), p = F.stand(W, H, L); karten.push(p.karte); assert.equal(F.sichtbar(W, L, 'out', null).some(x => x.fig === H), p.karte === 'out'); assert.equal(F.sichtbar(W, L, 'la-sal', null).some(x => x.fig === H), p.karte === 'la-sal'); }
  assert.ok(karten[0] === 'out' && karten[karten.length - 1] === 'la-sal', 'erst draußen, dann drinnen');
  assert.ok(karten.slice(karten.indexOf('la-sal')).every(k => k === 'la-sal'), 'kein Hin und Her');
  const sitzt = F.stand(W, H, um('09:00')), platz = K.stellen('la-sal', 'sitz')[sitzt.e.pi];
  assert.deepEqual([sitzt.karte, sitzt.haltung, sitzt.x, sitzt.y], ['la-sal', 'sitzt', platz[0], platz[1]]);
  assert.ok(!K.istGemalt('la-sal', platz), 'nie auf einem Stuhl, auf dem im Bild schon jemand sitzt');
  // unterwegs läuft sie über begehbare Felder
  for (let s = 1; s < 9; s += 0.5) { const p = F.stand(W, H, um('07:02', s * 1000)); if (p.geht) assert.ok(N.G[p.karte].frei(p.x, p.y), `Feld ${p.x}/${p.y} in ${p.karte}`); }
  assert.equal(F.stand(W, H, um('22:00')), null, 'nachts nicht in der Welt');
  // gleiche Uhr, gleiche Welt: ein zweiter Aufbau (anderer Spieler, Neustart) sieht dasselbe
  const W2 = F.baue(KARTEN, K.ORTE, F.baueNetz(KARTEN)), L = um('07:02', 4000);
  assert.deepEqual(W2.figs.map(f => { const p = F.stand(W2, f, L); return p && [p.karte, p.x, p.y]; }), W.figs.map(f => { const p = F.stand(W, f, L); return p && [p.karte, p.x, p.y]; }));
});

test('Zu zweit: der Begleiter tut, was Hildegard tut, auf dem Platz neben ihr; ihr Handtuch bleibt auf der Liege, wenn sie an die Bar geht', () => {
  const W = F.baue(KARTEN, K.ORTE, N), H = F.figur(W, 'probe-hildegard'), B = F.figur(W, 'probe-begleiter');
  assert.equal(F.stand(W, B, um('06:00')), null, 'er kommt erst um sieben');
  for (const z of ['09:00', '12:00', '13:30', '19:30']) {
    const L = um(z), h = F.stand(W, H, L), b = F.stand(W, B, L);
    assert.deepEqual([b.karte, b.e.ort, b.haltung], [h.karte, h.e.ort, h.haltung], `${z}: am selben Ort, in derselben Haltung`);
    assert.ok(Math.hypot(h.x - b.x, h.y - b.y) > 0.3 && Math.hypot(h.x - b.x, h.y - b.y) < 4, `${z}: daneben, nicht auf demselben Platz (${Math.hypot(h.x - b.x, h.y - b.y).toFixed(1)} Felder)`);
  }
  const liege = xy(F.stand(W, H, um('12:00')));
  assert.equal(K.stellen('pool-palace', 'liege').find(p => p[0] === liege[0] && p[1] === liege[1])[2], 1, 'erste Reihe (reihe: 1)');
  const L = um('13:30'), ab = F.ablagen(W, L, 'out').find(a => a.fig === H);
  assert.deepEqual([ab.x, ab.y, ab.form, F.stand(W, H, L).e.ort], [...liege, 'handtuch', 'bossa'], 'sie steht an der Poolbar, das Handtuch liegt');
  assert.deepEqual(F.besetztBei(W, L, 'out', liege).nurDing, true);
  assert.deepEqual(xy(F.stand(W, H, um('14:30'))), liege, 'zurück auf derselben Liege');
  assert.equal(F.besetztBei(W, um('14:30'), 'out', liege).nurDing, false);
  assert.equal(F.ablagen(W, um('19:00'), 'out').length, 0, 'abends ist alles weggeräumt');
});

test('Feste Felder: at am Planeintrag verteilt die genannten Felder reihum, auch an den Begleiter und die Stationen einer Runde; danach irgendwo im Ort', () => {
  const O = K.ORTE['pool-palace'], G = N.G.out, felder = []; for (let y = O.rect[1]; y <= O.rect[3] && felder.length < 4; y++) for (let x = O.rect[0]; x < O.rect[2] && felder.length < 4; x += 2) if (G.frei(x, y) && G.frei(x + 1, y)) felder.push([x, y], [x + 1, y]);
  K.installPaket({ id: 'fest', figuren: [
    { id: 'fest-a', look: {}, tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'pool-palace', at: felder.slice(0, 2) }, { von: '12:00', runde: ['pool-palace'], takt: 30, at: felder.slice(2) }, { von: '14:00', weg: true }] },
    { id: 'fest-b', look: {}, tag: [{ von: '05:30', weg: true }, { von: '09:00', mit: 'fest-a' }, { von: '12:00', weg: true }] }] });
  const W = F.baue(KARTEN, K.ORTE, N), wo = (id, zeit) => { const e = F.figur(W, id).plan.filter(x => !x.weg && x.von <= zeit && x.bis > zeit)[0]; return [Math.floor(e.x), Math.floor(e.y)]; };
  assert.deepEqual([wo('fest-a', 600), wo('fest-b', 600)], felder.slice(0, 2), 'nebeneinander');
  assert.deepEqual([wo('fest-a', 725), wo('fest-a', 755)], felder.slice(2), 'jede Station der Runde eines');
  const [x, y] = wo('fest-a', 785); assert.ok(x >= O.rect[0] && x <= O.rect[2] && y >= O.rect[1] && y <= O.rect[3], 'sind alle vergeben: irgendwo im Ort');
});

test('Schlange: wer früher kommt, steht weiter vorn; alle rücken vor; die Gruppe stellt sich hinten an und kann sich vordrängeln', () => {
  K.installPaket({ id: 'reihe', figuren: [{ id: 'reihe-gast', n: 8, versatz: 30, look: {}, tag: [{ von: '05:30', weg: true }, { von: '06:10', schlange: 'probe-la-sal' }, { von: '07:00', ort: 'la-sal', platz: 'sitz' }] }] });
  const W = F.baue(KARTEN, K.ORTE, N), Q = W.schlangen.get('probe-la-sal'), drin = L => W.figs.map(f => F.stand(W, f, L)).filter(p => p?.e.schlange);
  const vor = drin(um('06:58'));
  assert.equal(vor.length, 9, 'Hildegard und acht Gäste warten');
  assert.deepEqual(vor.map(p => p.platz).sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(new Set(vor.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)).size, 9, 'jede an ihrer Stelle');
  assert.equal(vor.find(p => p.platz === 0).e.tut, 'wartet aufs Frühstück', 'Hildegard war zuerst da');
  assert.deepEqual(vor.find(p => p.platz === 3) && xy(vor.find(p => p.platz === 3)), Q.slots[3]);
  // ab sieben ist alle zwei Urlaubsminuten die Nächste dran: die Schlange wird kürzer, alle rücken auf
  const n = z => drin(um(z, 3000)).length;
  assert.deepEqual([n('07:01'), n('07:03'), n('07:05'), n('07:11'), n('07:19')], [9, 8, 7, 4, 0]);
  const L3 = um('07:05', 4000), zweite = drin(L3).sort((a, b) => a.platz - b.platz);
  assert.deepEqual(zweite.map(p => p.platz), [0, 1, 2, 3, 4, 5, 6]);
  // die Gruppe: hinten anstellen, wer danach kommt, steht hinter ihr
  const L = um('06:40');
  assert.deepEqual(F.gastRein(W, L, 'probe-la-sal').vorne, drin(L).length, 'hinten');
  const hinten = F.gastStand(W, L);
  assert.deepEqual([hinten.x, hinten.y, hinten.offen], [...Q.slots[hinten.vorne], false]);
  F.gastVor(W, L, 2);
  assert.equal(F.gastStand(W, L).vorne, hinten.vorne - 2, 'zwei Plätze vorgedrängelt');
  const danach = drin(L).map(p => p.platz).sort((a, b) => a - b);
  assert.ok(!danach.includes(hinten.vorne - 2) && danach.includes(hinten.vorne), 'wo die Gruppe steht, steht keine Figur; die dahinter sind einen Platz zurück');
  F.gastVor(W, L, -1);
  assert.equal(F.gastStand(W, L).vorne, hinten.vorne, 'erwischt: zurück ans Ende');
  const spaet = um('07:21');
  assert.deepEqual([F.gastStand(W, spaet).vorne, F.gastStand(W, spaet).offen], [0, true], 'alle vor ihr waren dran: jetzt die Gruppe');
  F.gastRaus(W);
  assert.equal(F.gastStand(W, spaet), null);
});

test('Wetter und Ereignis werfen den Plan um; Plätze nimmt, wer zuerst kommt; Andrang, besetzte Liegen, Wächter mit Sicht', () => {
  const W = F.baue(KARTEN, K.ORTE, N), H = F.figur(W, 'probe-hildegard');
  const am = F.stand(W, H, um('12:00'));
  assert.equal(am.e.ort, 'pool-palace');
  assert.equal(F.besetzt(W, um('12:00'), 'pool-palace', 'liege', am.e.pi), H);
  const frei = K.stellen('pool-palace', 'liege').findIndex((p, i) => !K.istGemalt('pool-palace', p) && !F.besetzt(W, um('12:00'), 'pool-palace', 'liege', i));
  assert.ok(frei >= 0, 'es gibt noch freie Liegen');
  setWetter('regen');
  const L = lage(T0 + 1000, T0), jetzt = F.stand(W, H, L);
  assert.equal(jetzt.karte, 'out', 'der Regen kommt: sie ist noch am Pool');
  const spaeter = F.stand(W, H, lage(T0 + 240_000, T0));
  assert.deepEqual([spaeter.karte, spaeter.e.ort, spaeter.haltung], ['lobby-palace', 'lobby-palace.salinas', 'sitzt'], 'vier Minuten später sitzt sie in der Salinas-Halle');
  setWetter('schoen');
  // Ereignis: beim Probealarm steht das Personal in der Lobby
  const gast = F.figur(W, 'probe-gast#0');
  assert.equal(F.stand(W, gast, um('14:40')).e.ort, 'lobby-palace');
  F.stand(W, gast, um('14:46')); // der Alarm ist vorbei: von der Lobby zurück an den Pool
  assert.deepEqual([F.stand(W, gast, um('16:00')).e.ort, F.stand(W, gast, um('16:00')).karte], ['pool-palace', 'out']);
  // Runde: wechselt alle 30 Minuten zwischen zwei Orten
  const orte = new Set(['06:10', '06:40', '07:10', '07:40'].map(z => F.stand(W, gast, um(z, 200_000))?.e.ort));
  assert.deepEqual([...orte].sort(), ['la-sal-terrasse', 'pool-palace']);
  // abends an der Theke: jede Figur an ihrem eigenen Platz, keine auf einem gemalten Gast
  const Lab = um('21:00'), an = W.figs.filter(f => f.def.id === 'probe-gast').map(f => F.stand(W, f, Lab));
  assert.equal(new Set(an.map(p => `${p.x},${p.y}`)).size, 6, 'sechs Figuren, sechs Plätze');
  assert.ok(an.every(p => p.e.platz === 'theke' && !K.istGemalt('lobby-palace.bar', [p.x, p.y])));
  assert.equal(F.zaehle(W, Lab, 'lobby-palace.bar'), 6);
  assert.equal(F.zaehle(W, Lab, 'lobby-palace'), 6, 'der Raum zählt seine Bereiche mit');
  assert.ok(F.nahe(W, Lab, 'lobby-palace', an[0].x, an[0].y + 1, ['personal'], 3) && !F.nahe(W, Lab, 'lobby-palace', 30, 5, ['personal'], 3));
  assert.equal(F.lookVon(F.figur(W, 'probe-gast#1'), F.stand(W, gast, Lab).e).hand, 'krug', 'abends mit Krug (als)');
  // Sicht: eine Wand dazwischen versperrt den Blick, Möbel nicht
  const G = N.G['wing-3000'];
  assert.ok(F.sieht(G, 3.5, 14.5, 30.5, 14.5), 'den Flur entlang');
  assert.ok(!F.sieht(G, 10.5, 14.5, 2.5, 21.5), 'vom Flur nicht durch die Wand ins Zimmer');
  const waechter = F.figur(W, 'probe-waechter'), w = F.stand(W, waechter, Lab);
  assert.equal(F.nahe(W, Lab, 'personal', w.x + 3, w.y, ['aufsicht'], 5, true), waechter);
  // Gruppe, die zusammenbleibt: Liegen nebeneinander, Handtücher liegen ab sechs, sie selbst kommen mittags
  const tuch = W.figs.filter(f => f.def.id === 'probe-tuch'), frueh = um('06:40'), mittag = um('12:30');
  assert.deepEqual(tuch.map(f => F.stand(W, f, frueh)), [null, null, null]);
  assert.equal(F.ablagen(W, frueh, 'out').filter(a => a.fig.def.id === 'probe-tuch').length, 3);
  const lg = tuch.map(f => F.stand(W, f, mittag));
  assert.ok(lg.every(p => p.haltung === 'liegt') && Math.max(...lg.map(p => Math.hypot(p.x - lg[0].x, p.y - lg[0].y))) < 4, 'beieinander');
  assert.ok(F.ablagen(W, frueh, 'out').every(a => lg.some(p => p.x === a.x && p.y === a.y)), 'auf den Liegen mit ihren Handtüchern');
  // im Wasser
  const sw = F.stand(W, F.figur(W, 'probe-schwimmer'), mittag);
  assert.ok(sw.haltung === 'schwimmt' && N.G.out.wasser(sw.x, sw.y));
});

test('Örtlich: eine Figur bleibt stehen, solange man mit ihr spricht, kommt zur Gruppe und geht danach ohne Sprung weiter', () => {
  const W = F.baue(KARTEN, K.ORTE, N), H = F.figur(W, 'probe-hildegard');
  const L0 = um('07:02', 3000), p0 = F.stand(W, H, L0);
  assert.ok(p0.geht, 'unterwegs zum Frühstück');
  F.halte(W, H, L0);
  const p1 = F.stand(W, H, um('07:02', 9000));
  assert.deepEqual([p1.x, p1.y, p1.haltung, p1.geht], [p0.x, p0.y, 'steht', undefined], 'sie bleibt stehen');
  const L2 = um('07:02', 20_000);
  F.lasse(W, H, L2);
  const p2 = F.stand(W, H, um('07:02', 20_100));
  assert.ok(p2.karte === p0.karte && Math.hypot(p2.x - p0.x, p2.y - p0.y) < 1.5, 'sie geht von dort weiter, wo sie stand');
  assert.equal(F.stand(W, H, um('07:20')).haltung, 'sitzt', 'und kommt an');
  // herkommen: geht zur genannten Stelle und wartet dort
  const g = F.figur(W, 'probe-gast#0'), La = um('21:00'), a = F.stand(W, g, La);
  F.hole(W, g, La, a.x + 4, a.y + 2);
  assert.ok(F.stand(W, g, um('21:00', 600)).geht);
  const da = F.stand(W, g, um('21:00', 8000));
  assert.ok(!da.geht && Math.hypot(da.x - (a.x + 4), da.y - (a.y + 2)) < 1.6, 'angekommen');
  F.lasse(W, g, um('21:00', 9000));
  assert.deepEqual(xy(F.stand(W, g, um('21:10'))), xy(a), 'zurück an ihrem Platz');
});

test('Ausweichen: Figuren stehen nicht aufeinander und nicht auf der Gruppe', () => {
  K.installPaket({ id: 'eng', figuren: [{ id: 'eng-leute', n: 60, look: {}, tag: [{ von: '05:30', ort: 'lobby-palace.eingang' }] }] });
  const W = F.baue(KARTEN, K.ORTE, N), L = um('12:00'), v = { x0: 0, y0: 0, x1: 40, y1: 40 };
  const roh = F.sichtbar(W, L, 'lobby-palace', null).filter(o => o.fig.def.id === 'eng-leute'), eng = l => { let n = 0; for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(l[i].p.x - l[j].p.x, l[i].p.y - l[j].p.y) < 0.5) n++; return n; };
  const gruppe = [{ x: roh[0].p.x, y: roh[0].p.y }], frei = F.sichtbar(W, L, 'lobby-palace', v, { n: 3 }, gruppe).filter(o => o.fig.def.id === 'eng-leute');
  assert.ok(eng(roh) > 3, 'ohne Ausweichen stehen einige auf demselben Feld');
  assert.ok(eng(frei) <= eng(roh) / 3, `mit Ausweichen kaum noch (${eng(frei)} statt ${eng(roh)})`);
  assert.ok(frei.every(o => Math.hypot(o.p.x - gruppe[0].x, o.p.y - gruppe[0].y) > 0.5), 'niemand steht auf der Gruppe');
  assert.ok(frei.every(o => N.G['lobby-palace'].frei(o.p.x, o.p.y)), 'ausgewichen wird nur auf begehbare Felder');
});

test('Zeichnen wirft nicht (alle Haltungen, echtes Gesicht, Gruppe, Dinge in der Hand)', () => {
  const W = F.baue(KARTEN, K.ORTE, N), g = fakeG(), api = { img: () => null, faceFrame() {} };
  for (const z of ['05:45', '07:02', '09:00', '12:00', '13:30', '20:30', '21:00']) { const L = um(z, 3000); for (const karte of ['out', 'la-sal', 'lobby-palace', 'xtra-time', 'personal']) for (const { fig, p } of F.sichtbar(W, L, karte, { x0: 0, y0: 0, x1: 224, y1: 224 })) F.male(g, fig, { ...p, hops: z === '20:30' }, p.x * 32, p.y * 32, 1234, api, 1.2); }
  for (const form of [...Object.keys(F.DING_FORM), 'unbekannt']) F.maleDing(g, form, '#F2C94C', 10, 10, 2);
});

test('Leistung: 3.000 Figuren kosten je Bild im Mittel weniger als 2 ms (nur rechnen, was auf der Karte und im Bild ist)', () => {
  K.installPaket({ id: 'masse', figuren: [{ id: 'masse-leute', n: 3000, versatz: 40, look: {},
    tag: [{ von: '05:30', runde: ['pool-palace', 'la-sal-terrasse', 'la-sal', 'lobby-palace.salinas', 'xtra-time', 'lobby-palace.rezeption'], takt: 25 }, { von: '13:00', ort: 'la-sal', platz: 'sitz' }, { von: '15:00', runde: ['lobby-palace.salinas', 'pool-palace', 'shop'], takt: 40 }, { von: '21:00', ort: 'xtra-time' }] }] });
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
  // gemessen: 0,3 ms im Spiel, 0,7 ms im Härtetest. Die Schranken lassen Luft für einen ausgelasteten Rechner (lastabhängig: einzeln nachprüfen).
  assert.ok(spiel.mittel < 2, `im Spiel im Mittel ${spiel.mittel.toFixed(2)} ms je Bild`);
  assert.ok(hetze.mittel < 8, `im Härtetest im Mittel ${hetze.mittel.toFixed(2)} ms je Bild`);
});
