// Was der Februar (js/jahr/park.js) aus dem Stand der Welt liest, muss die Welt auch schreiben. Ein noch leeres Paket ist erlaubt: Dann zählt die Kennung
// als „noch nicht“. Sobald es gefüllt ist, prüft diese Datei von selbst mit; wer dort eine Kennung umbenennt, erfährt es hier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { testWelt } from './hilfe.mjs';
import { REG } from '../../js/ibiza/kern.js';
import { LIEST, BAHNEN, stand } from '../../js/jahr/park.js';
import { park } from '../../js/park/simwelt.js';

const leer = p => Object.keys(REG.pakete.get(p) || {}).length <= 1;
const text = p => { const wo = new URL(`../../js/park/${p}/`, import.meta.url); return readdirSync(wo).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL(f, wo), 'utf8')).join('\n'); };
// Kennungen werden auch zusammengesetzt (N('viktor-nass')): Es reicht der Teil hinter dem Paketnamen
const schreibt = (p, id) => { const t = text(p), teil = id.replace(`${p}-`, ''); return t.includes(id) || new RegExp(`['"\`]${teil}['"\`]`).test(t); };

test('Kennungen: Merker, Zähler und Alben, die der Februar liest, gibt es in ihrem Paket (oder das Paket ist noch leer)', t => {
  for (const [was, [p, id]] of Object.entries(LIEST)) {
    assert.ok(REG.pakete.has(p), p);
    if (leer(p)) { t.diagnostic(`${p} ist noch leer: ${id} zählt als „noch nicht“`); continue; }
    if (was === 'betten' || was === 'nachts') assert.ok(REG.sammlungen.get(id)?.eintraege.length >= { betten: 3, nachts: 12 }[was], `Album ${id}`);
    else assert.ok(schreibt(p, id), `${p} schreibt ${id} nicht`);
  }
  if (!leer('einzug')) for (const id of ['ankunft-da', 'eigentuemer-umbenannt']) assert.ok(text('einzug').includes(id), id);
  if (!leer('bahnen')) for (const x of BAHNEN) assert.ok(REG.aktivitaeten.has(`bahnen-${x}-fahrt`) || REG.aktivitaeten.has(`bahnen-${x}`) || new RegExp(`['"\`]${x}['"\`]|\\b${x}:`).test(text('bahnen')), `bahnen-${x}`);
});

test('Tagesbericht: Der Februar findet die Tage der Leitung dort, wo die echte Welt sie ablegt, ab 23 Uhr', () => {
  const T = testWelt(), lies = () => stand(JSON.parse(JSON.stringify(T.e.save))); T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit: '05:30' }); T.vor(1);
  assert.equal(stand(null), null); assert.deepEqual([lies().tage, lies().zuf], [0, null]);
  T.welt.stelle({ zeit: '19:30' }); T.vor(2); const mittag = lies(); assert.equal(mittag.tage, 0); assert.ok(mittag.umsatz > 10_000 && mittag.heute > 1000, JSON.stringify([mittag.umsatz, mittag.heute]));
  T.welt.stelle({ zeit: '23:05' }); T.vor(2); const s = lies(), b = park(T.welt.kontext()).lies('leitung').bericht;
  assert.deepEqual([s.tage, s.letzter.tag, Math.round(s.letzter.gaeste), s.satz], [1, b.tag, Math.round(b.gaeste), [b.satz.name, b.satz.text]]); assert.ok(s.zuf > 40 && s.zuf <= 100 && s.umsatz >= mittag.umsatz);
});
