// Rahmen-Ergänzungen, die die Park-App braucht: eigenes Blatt eines Pakets (kern.js blaetter), Tipp auf ein Gebäude (Paketfeld haus)
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as Wege from '../../js/ibiza/wege.js';

const P = K.installPaket({ id: 'blattprobe',
  blaetter: { 'blattprobe-a': { baue: (k, x) => ({ seite: x.seite || 'start', um: Math.floor(k.l.min), min: 7, text: 'Probe' }), html: b => b.seite, tu: (k, was, w, x) => { if (was === 'zu') return null; if (was === 'fort') { K.wirke({ blatt: { id: 'blattprobe-b', n: 3 } }, k); return x; } K.wirke({ zaehle: 'blattprobe-n' }, k); return { seite: w }; } },
    'blattprobe-b': { baue: (k, x) => ({ seite: 'b', n: x.n }), html: () => '', tu: () => undefined } },
  zeitText: ort => (ort === 'park-kesselhaus' ? 'Probe' : null),
  haus: (k, h) => (h.x === 9 ? { blatt: { id: 'blattprobe-b', n: h.enter } } : null) });
const los = () => { const T = testWelt({ wetter: 'schoen' }); T.view(undefined, undefined, undefined, 2); T.welt.stelle({ zeit: '10:00' }); T.vor(1); return T; };

test('Eigenes Blatt: Wirkung öffnet es, ein Knopf ändert es, jede Minute baut es sich neu, null macht zu', () => {
  const T = los(); T.welt.tun({ wirkung: { blatt: 'blattprobe-a' } });
  assert.equal(T.welt.blatt.art, 'eigen'); assert.equal(T.welt.blatt.form, 'blattprobe-a'); assert.equal(T.welt.blatt.seite, 'start'); assert.equal(T.welt.blatt.min, 7, 'Felder des Pakets bleiben, wie sie sind');
  T.welt.eigenTu('geh', 'zwei'); assert.equal(T.welt.blatt.seite, 'zwei'); assert.equal(T.welt.stand.zaehler['blattprobe-n'], 1, 'die Wirkung im Knopf gilt');
  const um = T.welt.blatt.um; T.vor(3); assert.ok(T.welt.blatt.um > um, 'steht noch die alte Minute da'); assert.equal(T.welt.blatt.seite, 'zwei', 'die Wahl bleibt');
  T.welt.eigenTu('fort'); assert.equal(T.welt.blatt.form, 'blattprobe-b', 'führt der Knopf woandershin, gilt das'); assert.equal(T.welt.blatt.n, 3);
  T.welt.tun({ wirkung: { blatt: 'blattprobe-a' } }); T.welt.eigenTu('zu'); assert.equal(T.welt.blatt, null);
  T.welt.tun({ wirkung: { blatt: 'gibt-es-nicht' } }); assert.equal(T.welt.blatt, null); T.welt.eigenTu('geh', 'x');
});
test('Tipp auf ein Gebäude: Das Paket bekommt Feld und Tür; sagt es nichts, geht es wie bisher hinein', () => {
  const T = los(); assert.equal(T.welt.haus(9, 4, 'blattprobe-tuer'), true); assert.equal(T.welt.blatt.n, 'blattprobe-tuer'); T.welt.zu();
  assert.equal(T.welt.haus(9, 4, undefined), true); assert.equal(T.welt.blatt.n, null, 'ohne Tür: null'); T.welt.zu();
  assert.equal(T.welt.haus(-1, 4, 'gibt-es-nicht'), false);
});
test('Kennung eines Blatts beginnt mit dem Paket', () => { assert.throws(() => K.installPaket({ id: 'blattprobe2', blaetter: { 'fremd-a': { baue: () => ({}), html: () => '' } } }), /muss mit/); assert.ok(P); });
test('Zeit neben einem Ort: Was ein Paket nennt, geht vor; null heißt „nicht mein Ort“', () => {
  const T = los(), k = T.welt.kontext();
  assert.equal(Wege.zeitText('park-kesselhaus', k), 'Probe');
  assert.equal(Wege.zeitText('park-kesselhaus.gastraum', k), 'offen', 'nennt kein Paket etwas, gilt das Ortsverzeichnis'); assert.equal(Wege.zeitText('gibt-es-nicht', k), '');
});
