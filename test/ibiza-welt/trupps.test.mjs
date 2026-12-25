// Ibiza-Welt: jeder für sich (Trupps). Einer liegt am Pool, der andere bestellt an der Bar, die Uhr ist für alle dieselbe; „Alle“ holt sie zusammen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { schattenVon } from '../../js/ibiza/strand/haut.js';
import { testWelt, fakeG, ohneZufall } from './hilfe.mjs';

ohneZufall();
const { ORTE, REG } = K, CHR = 0, HIL = 1, VIK = 2;
function spiel({ zeit = '12:30', tag = 'di', karte = 'out', x = 60, y = 60, ...opt } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ rng: () => 0.9, ...opt });
  T.zeig = (k, a, b) => { T.v?.ebene?.verlaesst(); T.v = T.view(k, a, b, 3); }; T.zeig(karte, x, y); T.welt.stelle({ zeit, tag });
  T.u = i => T.v.st.units[i];
  T.hin = (ort, l = T.welt.ich.ids) => { const r = ORTE[ort].rect, G = T.welt.figuren.N.G[ORTE[ort].map], f = F.naheFrei(G, (r[0] + r[2] + 1) / 2, (r[1] + r[3] + 1) / 2, 14); for (const i of l) { T.u(i).x = f[0] + 0.5; T.u(i).y = f[1] + 0.5; } T.welt.takt(16); };
  T.male = () => { const q = T.v.u, r = { x0: q.x - 20, y0: q.y - 20, x1: q.x + 20, y1: q.y + 20 }; for (const e of ['boden', 'figuren', 'oben', 'ganz-oben']) T.v.ebene.male(e, fakeG(), r, T.e.t); };
  T.lauf = (sek, dt = 200) => { for (let i = 0; i < sek * 1000 / dt; i++) { T.e.t += dt; T.welt.takt(dt); if (i % 10 === 0) T.male(); } };
  T.vor2 = min => T.welt.takt(min * K.MIN_MS); // so viele Urlaubsminuten vergehen Bild für Bild
  T.waehle = re => { const b = T.welt.blatt, i = b?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `${re} fehlt: ${b?.name} „${b?.text}“ [${b?.wahl?.map(o => o.text).join(' | ')}]`); T.welt.waehle(i); };
  T.trupp = i => T.welt.trupps.find(t => t.ids.includes(i)); T.wo = i => [T.u(i).x, T.u(i).y];
  return T;
}
const ids = T => T.welt.trupps.map(t => [...t.ids].sort().join('')).sort().join('|');

test('Ein Gesicht antippen: Er geht allein, die anderen bleiben stehen; „Alle“ holt sie wieder zusammen', () => {
  const T = spiel(); assert.equal(ids(T), '012');
  T.welt.waehleWer(VIK); assert.equal(ids(T), '01|2'); assert.deepEqual(T.v.gewaehlt, [VIK]); assert.deepEqual(T.welt.ich.ids, [VIK]);
  const da = T.wo(CHR); T.hin('bossa'); assert.deepEqual(T.wo(CHR), da); assert.ok(T.trupp(VIK).orte.has('bossa') && !T.trupp(CHR).orte.has('bossa'), 'jeder ist an seinem Ort');
  assert.deepEqual(T.welt.kontext().team, ['viktor']); assert.deepEqual(T.welt.kontext().alle, ['christian', 'hildegard', 'viktor']);
  T.welt.waehleWer(HIL); assert.equal(ids(T), '0|1|2'); assert.deepEqual(T.welt.ich.ids, [HIL]);
  T.welt.waehleWer(VIK); assert.deepEqual(T.welt.ich.ids, [VIK]); assert.equal(ids(T), '0|1|2'); assert.ok(T.welt.ich.orte.has('bossa'));
  T.welt.sammle(); assert.equal(ids(T), '012'); for (const i of [CHR, HIL]) assert.ok(Math.hypot(T.u(i).x - T.u(VIK).x, T.u(i).y - T.u(VIK).y) < 3, 'sie kommen zu ihm'); assert.match(T.e.gesagt.at(-1), /Hildegard/);
});
test('Viktor liegt am Pool, während Hildegard an der Bar bestellt: beides läuft, beides wirkt', () => {
  const T = spiel(); T.hin('pool-palace'); T.welt.waehleWer(VIK);
  T.welt.tun({ aktivitaet: 'gaeste-englische-reihe' }); assert.equal(T.welt.akt?.id, 'gaeste-englische-reihe', T.e.gesagt.at(-1)); T.lauf(1); const platz = T.wo(VIK);
  T.welt.waehleWer(HIL); assert.equal(T.welt.akt, null); assert.equal(T.trupp(VIK).akt?.id, 'gaeste-englische-reihe', 'er bleibt dabei');
  const vor = T.trupp(VIK).akt.rest; T.hin('bossa'); T.welt.oeffneKarte('gastro-bossa'); T.welt.bestelle('gastro-kokos'); assert.equal(T.welt.blatt?.art, 'warte', T.e.gesagt.at(-1));
  T.lauf(3); assert.ok(T.trupp(VIK).akt.rest < vor, 'die Zeit läuft auch für ihn'); assert.deepEqual(T.wo(VIK), platz);
  T.lauf(5); T.vor2(50); assert.equal(T.welt.stand.zaehler['akt:gaeste-englische-reihe'], 1, 'im Hintergrund zu Ende gebracht'); assert.ok(!T.trupp(VIK).akt && !T.welt.warte);
  assert.ok(K.hat(T.welt.stand, 'gastro-kokos') || T.welt.stand.alben['gastro-cocktails']?.['gastro-kokos'], 'die Bestellung ist da');
});
test('Bestellen im Hintergrund: Der Kellner bringt es auch, wenn man gerade jemand anderen steuert', () => {
  const T = spiel(); T.welt.waehleWer(HIL); T.hin('bossa'); T.welt.oeffneKarte('gastro-bossa'); T.welt.bestelle('gastro-kokos'); assert.ok(T.welt.warte);
  T.welt.waehleWer(VIK); assert.ok(!T.welt.warte && !T.welt.blatt && T.trupp(HIL).warte); T.lauf(35); assert.ok(!T.trupp(HIL).warte);
  assert.ok(K.hat(T.welt.stand, 'gastro-kokos') || T.welt.stand.alben['gastro-cocktails']?.['gastro-kokos']); assert.equal(T.welt.blatt, null, 'kein fremdes Blatt'); assert.deepEqual(T.welt.ich.ids, [VIK]);
});
test('Getrennt bestellt, dann „Alle“: Es trinkt, wer bestellt hat', () => {
  const T = spiel(); T.welt.waehleWer(HIL); T.hin('bossa'); T.welt.oeffneKarte('gastro-bossa'); T.welt.bestelle('gastro-kokos'); T.welt.sammle(); assert.equal(ids(T), '012'); T.lauf(35); assert.ok(!T.welt.warte);
  const pegel = id => K.leibVon(T.welt.stand, id).werte.pegel || 0; assert.ok(pegel('hildegard') > 0 && !pegel('christian') && !pegel('viktor'), ['hildegard', 'christian', 'viktor'].map(pegel).join(' '));
});
test('Siesta unter Schirmen: Wer von Schatten zu Schatten geht, hört es einmal, nicht unter jedem Schirm', () => {
  const T = spiel({ zeit: '15:40' }), [x0, y0, x1, y1] = ORTE['pool-palace'].rect, L = T.welt.lage, S = [], H = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (T.welt.figuren.N.G.out.frei(x, y)) (schattenVon(L, x + 0.5, y + 0.5) ? S : H).push([x + 0.5, y + 0.5]);
  assert.ok(S.length && H.length); T.e.gesagt.length = 0;
  for (let n = 0; n < 12; n++) { for (const i of [0, 1, 2]) [T.u(i).x, T.u(i).y] = (n + i) % 2 ? S[0] : H[0]; T.lauf(2); }
  assert.equal(T.e.gesagt.filter(t => /Siesta( \(.*\))?:/.test(t)).length, 1, T.e.gesagt.join(' | '));
});
test('Liegen teilen: Wer aufsteht, geht allein, die anderen bleiben auf ihren Liegen', () => {
  const T = spiel(); T.hin('pool-palace'); T.welt.tun({ aktivitaet: 'gaeste-englische-reihe' }); T.lauf(1); const vorher = [CHR, HIL].map(T.wo), art = T.welt.pose?.art; assert.ok(art);
  T.welt.waehleWer(VIK); assert.equal(ids(T), '01|2'); T.lauf(1); assert.equal(T.trupp(CHR).pose?.art, art); assert.equal(T.welt.pose, null); assert.deepEqual([CHR, HIL].map(T.wo), vorher); assert.ok(T.welt.figuren.N.G.out.frei(...T.wo(VIK)), 'er steht auf freiem Boden');
  assert.equal(T.v.ebene.haltung(T.u(VIK)), null); assert.ok(T.v.ebene.haltung(T.u(CHR)));
});
test('Zwei liegen auf zwei Liegen: jeder bekommt den Ertrag seiner eigenen, wer aufsteht, bricht den anderen nicht ab', () => {
  const T = spiel(); T.hin('pool-palace'); T.welt.stelle({ gib: { handtuch: 3 } });
  const id = [...REG.aktivitaeten.keys()].find(q => q.startsWith('liegen-') && REG.aktivitaeten.get(q).form === 'platz' && REG.aktivitaeten.get(q).ort === 'pool-palace' && REG.aktivitaeten.get(q).platz === 'liege');
  const lege = (wer, i, q) => { T.welt.waehleWer(wer); T.u(wer).x = q[0]; T.u(wer).y = q[1] + 1; T.welt.tun({ platz: [id, i] }); T.welt.platzKnopf(); T.welt.punkt(`liegen-m-liege-pool-palace#${i}`); T.waehle(/Dösen/); assert.equal(T.welt.akt?.id, 'liegen-doesen', T.e.gesagt.at(-1)); };
  const frei = q => K.stellen('pool-palace', 'liege').indexOf(q), k0 = T.welt.kontext(), l = K.stellen('pool-palace', 'liege').filter((q, n) => !K.platzStand(id, n, k0).wer);
  const a = l[0], b = l.find(q => Math.hypot(q[0] - a[0], q[1] - a[1]) > 5 && q !== a);
  lege(VIK, frei(a), a); T.lauf(0.4); lege(HIL, frei(b), b); T.lauf(0.4);
  const key = q => `pool-palace:liege:${frei(q)}`; assert.equal(T.trupp(VIK).akt.merke, key(a)); assert.equal(T.welt.akt.merke, key(b)); assert.notDeepEqual(T.wo(VIK), T.wo(HIL));
  T.welt.aktKnopf('ab'); assert.equal(T.welt.akt, null); assert.equal(T.trupp(VIK).akt?.id, 'liegen-doesen'); T.vor2(95); assert.ok(!T.trupp(VIK).akt); assert.equal(T.welt.stand.zaehler['akt:liegen-doesen'], 1);
});
test('Schlafen beendet den Tag für alle: Wer noch etwas vorhat, wird vorher gefragt', () => {
  const T = spiel({ zeit: '22:00' }), Z = 'wing-3000.zimmer-3102', r = ORTE[Z].rect; T.zeig(ORTE[Z].map, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2); T.hin(Z); const tag = T.welt.lage.tag;
  T.welt.waehleWer(VIK); T.welt.tun({ aktivitaet: 'zimmer-balkonsitzen' }); assert.ok(T.welt.akt, T.e.gesagt.at(-1)); T.welt.waehleWer(HIL);
  T.welt.punkt('zimmer-bett'); T.waehle(/Ausschlafen/); assert.equal(T.welt.lage.tag, tag); assert.match(T.welt.blatt.text, /Viktor/); T.waehle(/Alle mitnehmen/);
  assert.deepEqual([T.welt.lage.tag, T.welt.lage.zeit], [tag + 1, '07:30']); assert.equal(ids(T), '012');
});
test('Türen, Boote und Missionen nur zusammen: Wer noch beschäftigt ist, wird gefragt; die anderen kommen einfach mit', () => {
  const T = spiel(); T.welt.waehleWer(VIK); let n = 0; assert.equal(T.welt.darfDurch('lobby-palace', { wer: VIK, nochmal: () => n++ }), true); assert.equal(ids(T), '012', 'die anderen hatten nichts vor');
  T.hin('pool-palace'); T.welt.waehleWer(VIK); T.welt.tun({ aktivitaet: 'gaeste-englische-reihe' }); T.lauf(1); T.welt.waehleWer(HIL);
  assert.equal(T.welt.darfDurch('lobby-palace', { wer: HIL, nochmal: () => n++ }), false); assert.match(T.welt.blatt.text, /Viktor/); T.waehle(/bleiben/); assert.ok(T.trupp(VIK).akt && n === 0 && ids(T) !== '012');
  T.welt.zu(); assert.equal(T.welt.darfDurch('lobby-palace', { wer: HIL, nochmal: () => n++ }), false); T.waehle(/Alle mitnehmen/); assert.equal(n, 1); assert.equal(ids(T), '012'); assert.ok(!T.welt.akt && !T.welt.blatt);
  // steht ein anderer an der Tür, wartet er dort, bis man zu ihm wechselt
  const U = spiel(); U.welt.waehleWer(VIK); U.welt.waehleWer(HIL); let m = 0; assert.equal(U.welt.darfDurch('lobby-palace', { wer: VIK, nochmal: () => m++ }), false); assert.equal(m, 0); assert.match(U.e.gesagt.at(-1), /Viktor.*Tür/); assert.ok(U.trupp(VIK).tuer);
  U.welt.waehleWer(VIK); assert.equal(m, 1); assert.equal(U.trupp(VIK).tuer, null);
});
test('Eine Schlange reicht; die nächste Karte beginnt gemeinsam', () => {
  const T = spiel({ zeit: '18:20' }); T.hin('la-sal-terrasse'); T.welt.waehleWer(VIK); T.welt.tun({ aktivitaet: 'gastro-anstehen' });
  if (T.welt.akt) { T.welt.waehleWer(HIL); T.welt.tun({ aktivitaet: 'gastro-anstehen' }); assert.equal(T.welt.akt, null); assert.match(T.e.gesagt.at(-1), /Viktor.*steht schon an/); T.lauf(2); }
  else assert.fail(T.e.gesagt.at(-1));
  T.welt.sammle(); assert.equal(T.welt.akt, null); assert.equal(ids(T), '012');
  T.welt.waehleWer(CHR); T.zeig('lobby-palace', 32, 23); assert.equal(ids(T), '012'); T.lauf(1);
});
test('Zufälliges Umschalten über einen halben Tag: nichts geht verloren, nichts bleibt hängen, keine zwei auf einem Platz', () => {
  const T = spiel({ zeit: '10:00' }); let z = 7, hinten = 0; const r = n => { z = (Math.imul(z, 1103515245) + 12345) & 0x7fffffff; return (z >> 12) % n; /* die unteren Bits wiederholen sich */ };
  const orte = ['pool-palace', 'bossa', 'strand-palace', 'la-sal-terrasse', 'shake-it', 'olivera'];
  for (let i = 0; i < 260; i++) {
    const a = r(8);
    if (a < 3) T.welt.waehleWer(r(3)); else if (a === 3) T.hin(orte[r(orte.length)]); else if (a === 4) { if (!T.welt.akt) T.welt.tun({ aktivitaet: ['gaeste-englische-reihe', 'gaeste-bahnen', 'gaeste-kurs-wassergymnastik'][r(3)] }); } else if (a === 5 && r(4) === 0) T.welt.sammle(); else if (a === 6 && T.welt.blatt?.wahl) T.welt.zu(); else if (a === 7) { T.welt.oeffneKarte('gastro-bossa'); T.welt.bestelle('gastro-kokos'); }
    T.lauf(1.6); const o = T.e.versetzt.shift(); if (o) T.zeig(o.karte, o.x + 0.5, o.y + 0.5);
    assert.deepEqual(T.welt.trupps.flatMap(t => t.ids).sort(), [0, 1, 2], `Schritt ${i}`); assert.ok(T.welt.trupps.includes(T.welt.ich) && T.welt.ich.ids.length);
    if (T.welt.trupps.some(t => t !== T.welt.ich && (t.akt || t.warte))) hinten++;
    for (const u of T.v.st.units) assert.ok(Number.isFinite(u.x) && Number.isFinite(u.y));
    const P = T.welt.trupps.flatMap(t => (t.pose ? t.ids.filter(q => t.pose.wer.includes(q)) : [])).map(q => T.wo(q).map(c => c.toFixed(2)).join()); assert.equal(new Set(P).size, P.length, `Schritt ${i}: keine zwei auf einem Platz (${P})`);
  }
  const Z = T.welt.stand.zaehler; assert.ok(hinten > 20 && Object.keys(Z).filter(k => k.startsWith('akt:')).length >= 2, `im Hintergrund war etwas los: ${hinten} ${JSON.stringify(Z)}`);
  assert.ok(Object.values(T.welt.stand.werte).every(Number.isFinite));
});
test('Dieselbe Sache machen nicht zwei Trupps; hinausgeschickt wird nur, wer im gesperrten Bereich steht; dauert im Hintergrund hält die Uhr nicht an', () => {
  const T = spiel({ zeit: '14:00' }); T.hin('pool-palace'); T.welt.waehleWer(VIK); T.welt.tun({ aktivitaet: 'gaeste-englische-reihe' }); T.lauf(0.4); assert.ok(T.welt.akt, T.e.gesagt.at(-1));
  T.welt.waehleWer(HIL); T.welt.tun({ aktivitaet: 'gaeste-englische-reihe' }); assert.equal(T.welt.akt, null); assert.match(T.e.gesagt.at(-1), /macht das schon/); assert.ok(T.trupp(VIK).akt, 'sein Platz bleibt');
  const U = spiel({ zeit: '14:00' }); U.welt.waehleWer(VIK); U.hin('spielplatz', [VIK]); assert.ok(U.trupp(VIK).orte.has('spielplatz')); U.welt.waehleWer(HIL); U.hin('bossa', [HIL]); const da = U.wo(HIL);
  U.welt.stelle({ wetter: 'flut' }); for (let i = 0; i < 4; i++) U.vor2(1); assert.ok(!U.trupp(VIK).orte.has('spielplatz'), 'er wird hinausgewinkt'); assert.deepEqual(U.wo(HIL), da, 'sie bleibt, wo sie ist');
});
