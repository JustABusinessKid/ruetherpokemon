// Ibiza-Welt: Eigenleben. Wer stehen bleibt, geht nach einer Minute seinen Gewohnheiten nach; was er dabei bekommt, ist echt.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { GEWOHNHEITEN, FUER_ALLE } from '../../js/ibiza/eigenleben.js';
import { testWelt, ohneZufall } from './hilfe.mjs';

ohneZufall();
const { ORTE, REG } = K, TEAM = ['christian', 'hildegard', 'micha', 'ramona', 'viktor'], CHR = 0, HIL = 1, SATT = { satt: 60, sonne: 10, erholung: 70 };
function spiel({ zeit = '14:00', wetter = 'schoen', karte = 'out', x = 60, y = 100, werte = SATT, nur = {}, ...opt } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ team: TEAM, wetter, ...opt }); T.v = T.view(karte, x, y, TEAM.length); T.welt.stelle({ zeit, wetter, werte });
  for (const [wer, id] of Object.entries(nur)) for (const H of [...GEWOHNHEITEN[wer], ...FUER_ALLE]) if (H.id !== id) T.welt.stand.heute.n[`leben-${wer}-${H.id}`] = 99; // die anderen Gewohnheiten sind für heute durch
  T.trupp = i => T.welt.trupps.find(t => t.ids.includes(i)); T.leben = i => T.trupp(i).leben?.H.id; T.pegel = wer => K.als(T.welt.stand, wer, () => T.welt.stand.werte.pegel);
  T.lauf = (min, jede) => { for (let i = 0; i < min * 10; i++) { T.e.t += 500; T.welt.takt(500); jede?.(); } }; // Urlaubsminuten
  T.bis = (f, min, was) => { for (let i = 0; i < min && !f(); i++) T.lauf(1); assert.ok(f(), `${was} (${T.welt.lage.zeit}, ${T.e.gesagt.slice(-3).join(' / ')})`); };
  return T;
}
const allein = (T, i, dann) => { T.welt.waehleWer(i); T.welt.waehleWer(dann); };

test('Jede Gewohnheit zeigt auf echte Plätze, Dinge und Figuren, passt in die Sprechblase und kostet nur Kleingeld', () => {
  for (const wer of TEAM) assert.ok(GEWOHNHEITEN[wer]?.length >= 3, `${wer}: mehrere Gewohnheiten`);
  const s = { ...testWelt().welt.stand }, k = { ...testWelt().welt.kontext(), s };
  for (const [wer, l] of [...Object.entries(GEWOHNHEITEN), ['alle', FUER_ALLE]]) for (const H of l) {
    const was = `${wer}/${H.id}`; let plaetze = H.at || H.zu ? 1 : 0;
    for (const [ort, platz, art] of H.ziele ? H.ziele(k) : H.wo) { assert.ok(ORTE[ort], `${was}: Ort ${ort}`); assert.ok(H.ziele || !ORTE[ort].tags.includes('verboten'), `${was}: ${ort} ist verboten`); plaetze += K.stellen(ort, platz, art).length; }
    assert.ok(plaetze > 0, `${was}: kein Platz`); if (H.akt) assert.ok(REG.aktivitaeten.has(H.akt), was);
    for (const zufall of [0, 0.3, 0.65, 0.99]) {
      const r = typeof H.wirkt === 'function' ? H.wirkt({ ...k, rng: () => zufall }, { z: { ort: 'pool-palace' } }) : { wirkung: H.wirkt || {} };
      assert.ok((r.wirkung.sats ?? 0) >= -150 && (!(r.wirkung.sats < 0) || (H.tag === 1 && H.mal === 1)), `${was}: höchstens 150 Sats, einmal am Tag`);
      for (const d of Object.keys(r.wirkung.gib || {})) assert.ok(REG.dinge.has(d), `${was}: Ding ${d}`);
      for (const satz of [...H.hin, ...H.da, ...H.heim, r.heim || '']) assert.ok(satz.length <= 60, `${was}: zu lang „${satz}“`);
    }
  }
});
test('Auf eine Liege, die der andere Spieler reserviert hat, legt sich niemand von allein', () => {
  const legt = fach => { const T = spiel({ nur: { christian: 'liege' }, online: { fach: () => fach, send() {}, ich: () => 'ich' } }); allein(T, CHR, HIL); T.lauf(18); return T.leben(CHR); };
  const alle = id => Object.fromEntries(Object.entries(ORTE).flatMap(([o, O]) => (O.spots?.liege || []).map((_, i) => [`${o}:liege:${i}`, { id, name: 'Kai', bis: 1e14 }])));
  assert.equal(legt(alle('ich')), 'liege'); assert.equal(legt(alle('anderer')), undefined);
});
test('Christian allein gelassen: nach einer Minute zur Theke, der Pegel steigt nur bei ihm; wer ihn holt, erfährt es, und am nächsten Tag kennt man ihn', () => {
  const T = spiel({ nur: { christian: 'theke' } }); allein(T, CHR, HIL);
  T.lauf(10); assert.equal(T.leben(CHR), undefined, 'eine Minute lang steht er nur da');
  T.bis(() => T.leben(CHR) === 'theke', 6, 'er geht los'); T.bis(() => T.trupp(CHR).leben.da != null, 15, 'er kommt an');
  const { ort } = T.trupp(CHR).leben.z; assert.ok(T.trupp(CHR).pose, 'er nimmt Platz'); assert.equal(T.trupp(CHR).karte ?? 'out', 'out');
  const c = T.pegel('christian'), h = T.pegel('hildegard'); T.bis(() => T.trupp(CHR).leben.n === 1, 14, 'das erste Bier'); assert.ok(T.pegel('christian') > c + 8 && T.pegel('hildegard') <= h, 'nur sein Körper');
  T.welt.waehleWer(CHR); assert.match(T.e.gesagt.at(-1), /Christian: 1 Bier an der Theke/); assert.equal(T.trupp(CHR).leben, null); assert.equal(T.trupp(CHR).pose, null);
  assert.ok(T.welt.stand.buch.some(b => /Christian/.test(b.text)), 'Tagebuch');
  const kennt = Object.entries(T.welt.stand.merk).filter(([, m]) => m['leben-christian'] > 0).map(([f]) => f); assert.equal(kennt.length, 1, `der Wirt an ${ort} merkt ihn sich`);
  const gruss = `leben-gruss-${kennt[0]}-christian`; T.lauf(3); assert.equal(T.welt.stand.einmal[gruss], undefined, 'wer eben erst da saß, wird nicht begrüßt');
  const heute = T.welt.lage.tag; T.welt.stelle({ tag: 'fr', zeit: '14:30', wetter: 'schoen' }); assert.notEqual(T.welt.lage.tag, heute); T.bis(() => T.welt.stand.einmal[gruss] === T.welt.lage.tag, 3, 'am nächsten Tag grüßt er ihn');
});
test('Hildegard um 18 Uhr beim La Sal stehen lassen: Sie steht an und wartet vorne auf euch', () => {
  const T = spiel({ zeit: '18:20', x: 46, y: 45, nur: { hildegard: 'schlange' } }); allein(T, HIL, CHR);
  T.bis(() => T.trupp(HIL).akt?.id === 'gastro-anstehen', 25, 'sie steht an'); T.bis(() => T.trupp(HIL).tuer, 60, 'sie ist vorn'); T.lauf(1);
  assert.ok(T.e.gesagt.some(g => /Hildegard: steht ganz vorn/.test(g)), 'man erfährt, was man tun kann'); assert.deepEqual(T.welt.ich.ids, [CHR], 'niemand wird umgesetzt');
});
test('„Bleib hier“ hält fest, Aktivitäten gehen vor, und Müdigkeit bricht eine Gewohnheit ab', () => {
  const T = spiel(); T.welt.waehleWer(CHR); T.welt.bleibHier(); T.welt.waehleWer(HIL); T.lauf(45);
  assert.equal(T.leben(CHR), undefined, 'er bleibt'); assert.ok(T.trupp(CHR).bleib);
  T.welt.waehleWer(CHR); T.welt.waehleWer(HIL); T.bis(() => T.leben(CHR), 20, 'einmal geholt, darf er wieder');
  const U = spiel({ nur: { christian: 'theke' } }); allein(U, CHR, HIL); U.bis(() => U.trupp(CHR).leben?.da != null, 30, 'an der Theke');
  U.welt.stand.heute.n['leben-christian-muede'] = 0; K.als(U.welt.stand, 'christian', () => { U.welt.stand.werte.erholung = 5; }); U.bis(() => U.leben(CHR) === 'muede', 30, 'er legt sich hin');
});
test('Ein halber Tag zu fünft: niemand geht durch eine Tür oder auf verbotenes Gelände, keine zwei auf einem Platz, die Ausgaben bleiben klein', () => {
  let z = 11; const T = spiel({ zeit: '10:00', rng: () => (Math.imul(++z, 2654435761) >>> 0) / 2 ** 32 }), start = T.e.sats, was = new Set(), hoefe = Object.values(ORTE).filter(O => O.map === 'out' && O.tags.includes('verboten')); T.welt.waehleWer(CHR);
  T.lauf(240, () => {
    for (const t of T.welt.trupps) if (t !== T.welt.ich) { if (t.leben) was.add(`${t.leben.wer}:${t.leben.H.id}`); assert.ok(!t.leben || !t.leben.wer || t.ids.length === 1); }
    for (const u of T.v.st.units) assert.ok(!hoefe.some(O => u.x >= O.rect[0] && u.x < O.rect[2] + 1 && u.y >= O.rect[1] && u.y < O.rect[3] + 1), `${u.id} im Verbotenen`);
    const P = T.welt.trupps.filter(t => t.leben?.da != null && t.pose).map(t => T.v.st.units[t.ids[0]]).map(u => `${u.x.toFixed(1)},${u.y.toFixed(1)}`); assert.equal(new Set(P).size, P.length, `zwei auf einem Platz: ${P}`);
  });
  assert.ok(was.size >= 8, `es war etwas los: ${[...was]}`); assert.ok(T.e.sats >= start - 340, `Sats ${start} → ${T.e.sats}`); assert.ok(!T.e.versetzt.length, 'niemand wird umgesetzt');
  T.welt.sammle(); assert.equal(T.welt.trupps.length, 1); assert.ok(!T.welt.ich.leben && !T.welt.ich.bleib);
});
test('Zusammenspiel: Wer gerufen wird, hört auf und erzählt; in eine besetzte Schlange stellt sich keiner; Regen treibt an die Wand und lässt wieder los; im Versteck bleibt jeder', () => {
  const T = spiel({ nur: { christian: 'theke' } }); allein(T, CHR, HIL); T.bis(() => T.trupp(CHR).leben?.n === 1, 45, 'ein Bier');
  T.welt.tun({ rede: [{ sagt: 'Ja?', wahl: [{ text: 'Rechne', wenn: { team: 'christian' }, sagt: 'ok' }] }] }); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => o.ruf));
  assert.equal(T.leben(CHR), undefined, 'gerufen: Schluss damit'); assert.ok(T.e.gesagt.some(g => /Christian: 1 Bier an der Theke/.test(g)), 'was dabei herauskam');
  const S = spiel({ zeit: '18:05', x: 50, y: 47, nur: { hildegard: 'schlange' } }); S.welt.waehleWer(CHR); S.welt.tun({ aktivitaet: 'gastro-anstehen' }); assert.ok(S.welt.akt?.schlange); S.lauf(20);
  assert.ok(!S.e.gesagt.some(g => /Hildegard: .*(schon an|Schlange)/.test(g)), 'einer von uns steht schon an');
  const R = spiel({ zeit: '14:30', wetter: 'regen', x: 59, y: 61 }); allein(R, HIL, CHR); R.bis(() => R.leben(HIL) === 'regen' && R.trupp(HIL).leben.da != null, 30, 'untergestellt'); R.welt.stelle({ wetter: 'schoen' }); R.lauf(1); assert.notEqual(R.leben(HIL), 'regen', 'der Regen ist vorbei');
  const drin = versteckt => { const V = spiel({ karte: 'la-sal', zeit: '13:10', x: 24, y: 16 }); allein(V, HIL, CHR); let war; V.lauf(18, () => { V.welt.stand.pakete.weltlauf.zu = versteckt ? { ort: 'la-sal', versteckt: 1, um: 1e9, stufe: 2, bis: 0, seit: 0 } : null; war ||= V.leben(HIL); }); return war; };
  assert.ok(drin(false), 'im La Sal setzt sie sich hin'); assert.equal(drin(true), undefined, 'aber keiner verlässt das Versteck');
});
