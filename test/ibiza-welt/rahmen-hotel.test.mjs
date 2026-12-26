// Ibiza-Welt, Rahmen: die alte Hotelwelt neben den Zusatzkarten (Abnahme vom 26.12.2026). Was im Hotel galt, gilt weiter, auch wenn die Gruppe
// zwischendurch in der Stadt, auf dem Dach, im Tunnel oder unter Wasser war.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';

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
