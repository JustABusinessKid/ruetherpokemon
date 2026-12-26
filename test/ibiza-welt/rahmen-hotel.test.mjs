// Ibiza-Welt, Rahmen: die alte Hotelwelt neben den Zusatzkarten (Abnahme vom 26.12.2026). Was im Hotel galt, gilt weiter, auch wenn die Gruppe
// zwischendurch in der Stadt, auf dem Dach, im Tunnel oder unter Wasser war.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG, KARTEN } from './hilfe.mjs';
import * as K from '../../js/ibiza/index.js';
import { createWelt } from '../../js/ibiza/welt.js';
import { PHASEN } from '../../js/ibiza/uhr.js';

const male = v => { const u = v.st.units[0]; v.ebene.male('boden', fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, 0); };
// wie die App: versetze auf eine andere Karte lädt sie und stellt die Gruppe dorthin
const hin = (T, ort) => { T.welt.versetze({ ort }); const z = T.e.versetzt.at(-1); const v = T.view(z.karte, z.x + 0.5, z.y + 0.5, 3); male(v); return v; };

test('die goldene Spur zu einem Ziel im Hotel übersteht den Ausflug: gemerkt, aber unterwegs nicht angezeigt', () => {
  for (const fort of ['stadt.bushalt', 'dach.beachouse', 'tunnel.raucherecke', 'meer.badezone']) {
    const T = testWelt(), S = () => T.welt.stand;
    male(T.view('out', 91, 58, 3)); hin(T, fort); hin(T, 'vorfahrt-palace'); // der erste Besuch stellt eigene Wegweiser auf (Stadt: zum Obelisken), danach nicht mehr
    S().flags['ziel-ort'] = 'la-sal'; male(T.view('out', 91, 58, 3));
    assert.equal(T.welt.hud().ziel, 'La Sal', 'im Hotel steht das Ziel im Kopf');
    hin(T, fort);
    assert.equal(S().flags['ziel-ort'], 'la-sal', `${fort}: Von hier führt kein Weg ins La Sal, das Ziel bleibt trotzdem gemerkt`);
    assert.equal(T.welt.hud().ziel, '', `${fort}: ohne Spur kein Schild „Weg: La Sal“`);
    hin(T, 'vorfahrt-palace');
    assert.equal(S().flags['ziel-ort'], 'la-sal', `${fort}: zurück im Hotel liegt die Spur wieder`);
    assert.equal(T.welt.hud().ziel, 'La Sal');
  }
});

test('umgekehrt: ein Ziel in der Stadt bleibt gemerkt, wenn die Gruppe ins Hotel zurückfährt', () => {
  const T = testWelt(), S = () => T.welt.stand;
  T.view('out', 91, 58, 3); hin(T, 'stadt.bushalt');
  S().flags['ziel-ort'] = 'stadt.obelisk'; male(T.view('stadt', 373.5, 318.5, 3));
  assert.equal(T.welt.hud().ziel, 'Obelisk der Korsaren');
  hin(T, 'vorfahrt-palace');
  assert.equal(S().flags['ziel-ort'], 'stadt.obelisk'); assert.equal(T.welt.hud().ziel, '');
  hin(T, 'stadt.bushalt');
  assert.equal(T.welt.hud().ziel, 'Obelisk der Korsaren');
});

test('wer am Ziel ankommt, ist die Spur los (wie bisher)', () => {
  const T = testWelt(), S = () => T.welt.stand, v = T.view('out', 91, 58, 3);
  T.welt.versetze({ ort: 'pool-palace' }); S().flags['ziel-ort'] = 'vorfahrt-palace'; male(v);
  assert.equal(S().flags['ziel-ort'], 'vorfahrt-palace'); assert.equal(T.welt.hud().ziel, 'Vorfahrt');
  T.welt.versetze({ ort: 'vorfahrt-palace' }); male(v);
  assert.equal(S().flags['ziel-ort'], undefined);
});

// Welt mit Oberfläche (nur dann stehen Durchsagen an und kommen nacheinander), wie in pruefung.test.mjs
function weltMitUi() {
  const s = [], still = new Proxy({}, { get: () => () => {} }); let t = Date.UTC(2027, 7, 3, 9, 0), stand = null;
  const welt = createWelt({ stand: { get: () => stand, set: x => { stand = x; } }, persist() {}, orte: K.ORTE, karten: KARTEN, now: () => t, rng: () => 0.5, team: () => ['viktor'], sats: { get: () => 100, add() {}, take() {} }, versetze() {}, startMission() {}, ui: () => still });
  const sicht = (karte, x, y) => { const u = { i: 0, id: 'viktor', x, y, down: false, path: [] }, v = { st: { mission: { id: karte === 'out' ? 'ibiza-preview' : `ibiza-${karte}`, unitScale: 1 }, units: [u], speedMult: 1, walk: new Set('.'), paths: new Map() }, TILE: 32, msg: x => s.push(x), sagt() {}, label() {}, img: () => null, loadImg() {}, faceFrame() {}, upos: q => q, fuehrer: () => u, geh() {} }; welt.betritt(v.st, v); return v; };
  return { welt, s, sicht, lauf: n => { for (let i = 0; i < n; i++) { t += 500; welt.takt(500); } } };
}
test('Durchsagen der Anlage, die noch anstehen, fahren nicht mit in die Stadt (und kommen im Hotel weiter nacheinander)', () => {
  const P = PHASEN[3], PROBE = ['Probe eins: Die Anlage sagt etwas durch.', 'Probe zwei: Die Anlage sagt noch etwas durch.', 'Probe drei: Und noch etwas.'];
  K.installPaket({ id: 'abnahmeprobe', ansagen: PROBE.map(text => ({ phase: P.id, text })) });
  const bisPhase = W => { W.sicht('out', 91, 58); W.welt.stelle({ zeit: K.hhmm(P.a - 4), tag: 'mi' }); W.lauf(30); W.s.length = 0; for (let i = 0; i < 30 && W.welt.lage.phase !== P.id; i++) W.lauf(1); assert.equal(W.welt.lage.phase, P.id); };
  const proben = l => l.filter(x => PROBE.some(p => x.includes(p)));
  const H = weltMitUi(); bisPhase(H); H.lauf(60);
  assert.equal(proben(H.s).length, 3, 'im Hotel kommen alle drei nacheinander');
  const S = weltMitUi(); bisPhase(S);
  const schon = proben(S.s).length; assert.ok(schon < 3, 'beim Wechsel der Phase stehen noch welche an');
  S.welt.versetze({ ort: 'stadt.bushalt' }); const o = S.welt.stand.ort; assert.equal(o.karte, 'stadt'); S.sicht('stadt', o.x + 0.5, o.y + 0.5); S.lauf(60);
  assert.deepEqual(proben(S.s).slice(schon), [], 'am Hafen sagt die Anlage nichts mehr durch');
});
