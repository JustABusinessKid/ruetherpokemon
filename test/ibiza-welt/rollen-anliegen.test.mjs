// Paket „rollen“: Anliegen (Auftrag Punkt 1). Zu jedem gibt es Leute, die es wirklich haben können: am richtigen Ort, zu einer Zeit, bei Sonne.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { bei } from './zusammen-hilfe.mjs';
import { ANLIEGEN } from '../../js/ibiza/rollen/anliegen.js';
import { ROLLEN } from '../../js/ibiza/rollen/rolle.js';

const passt = (o, ort) => { const O = K.ORTE[ort]; if (!O) return false; return o.startsWith('kind:') ? [O, K.ORTE[O.teil]].some(q => q?.kind === o.slice(5)) : o.startsWith('tag:') ? O.tags.includes(o.slice(4)) : ort === o || ort.startsWith(`${o}.`) || O.teil === o; };
const ZEITEN = ['08:30', '10:30', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:30'];
// wer an welchem Wochentag wo steht: [Kennung, Tags, Ort]
const TAGE = ['di', 'sa'].map(tag => { const T = bei('pool-palace', { tag }), W = T.welt.figuren, out = []; for (const zeit of ZEITEN) { T.welt.stelle({ zeit, tag }); for (const fig of W.figs) { const p = F.stand(W, fig, T.welt.lage, { n: 0 }); if (p?.e?.ort) out.push([zeit, fig.def.tags || [], p.e.ort, p.e.tags || []]); } } return out; });

test('je Rolle mindestens acht Anliegen, jedes mit drei Antworten, jedes hat zu mehreren Tageszeiten einen Absender', () => {
  for (const r of ['koch', 'bademeister', 'arzt', 'animateur']) assert.ok(ANLIEGEN.filter(x => x.rolle === r).length >= 8, r);
  const arm = [];
  for (const x of ANLIEGEN.filter(q => !q.wenn)) {
    assert.ok(x.wahl.length >= 3, x.id);
    const da = TAGE.map(l => new Set(l.filter(([, tags, ort, et]) => x.tags.some(t => tags.includes(t) || et.includes(t)) && (!x.orte || x.orte.some(o => passt(o, ort)))).map(q => q[0])).size);
    if (Math.min(...da) < 2) arm.push(`${x.id}: ${da}`);
  }
  assert.deepEqual(arm, []);
  assert.equal(new Set(ANLIEGEN.map(x => x.id)).size, ANLIEGEN.length); assert.ok(ROLLEN.koch);
});
