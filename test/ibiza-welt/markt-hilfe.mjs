// Ibiza-Welt, Paket „markt“: Bauhilfen für markt-*.test.mjs. Alles geht durch die Laufzeit: hingehen, antippen, wählen, Uhr laufen lassen.
import assert from 'node:assert/strict';
import * as F from '../../js/ibiza/figuren.js';
import { REG } from '../../js/ibiza/index.js';
import { ohneZufall, testWelt } from './hilfe.mjs';

ohneZufall(...[...REG.pakete.keys()].filter(p => p !== 'markt')); // gewöhnliche Tage: kein Stromausfall, kein Alarm
export function spiel({ karte = 'out', x = 45, y = 112, zeit = '09:00', ...o } = {}) {
  const T = testWelt({ sats: 1000, rng: () => 0.1, ...o });
  T.v = T.view(karte, x + 0.5, y + 0.5); T.welt.stelle({ zeit, tag: 'di' }); T.welt.takt(16);
  const zu = () => { if (T.welt.blatt) T.welt.zu(); };
  const S = { T, zu, get p() { return T.welt.stand.pakete.markt; }, get s() { return T.welt.stand; }, get min() { return T.welt.lage.min; }, get blatt() { return T.welt.blatt; }, get gesagt() { return T.e.gesagt.join('\n'); },
    k: () => T.welt.kontext(),
    geh(a, b, k = null) { zu(); if (k && k !== S.karte) { T.v = T.view(k, a + 0.5, b + 0.5); S.karte = k; } T.v.u.x = a + 0.5; T.v.u.y = b + 0.5; T.welt.takt(16); },
    karte,
    punkt(id) { zu(); T.welt.punkt(id); return T.welt.blatt; },
    sprich(id) { zu(); T.welt.sprich(id); assert.ok(T.welt.blatt, `${id} ist nicht da`); return T.welt.blatt; },
    texte: () => (T.welt.blatt?.wahl || []).map(q => q.text).join(' | '),
    opt: re => (T.welt.blatt?.wahl || []).find(q => re.test(q.text)),
    waehle(re) { const q = S.opt(re); assert.ok(q, `${re} fehlt in: ${S.texte()}`); assert.ok(!q.aus, `${q.text}: ${q.grund}`); T.welt.waehle(T.welt.blatt.wahl.indexOf(q)); return T.welt.blatt; },
    vor(n) { zu(); for (let i = 0; i < n; i++) T.vor(1); },
    bis(zeit) { zu(); T.welt.stelle({ zeit }); T.vor(1); T.vor(1); },
    akt() { for (let i = 0; i < 200 && T.welt.akt; i++) { T.e.t += 250; T.welt.takt(250); } assert.ok(!T.welt.akt, 'Aktivität endet'); zu(); },
    morgen(zeit = '09:00') { zu(); T.vor(Math.ceil(1740 - S.min) + 1); T.vor(1); T.welt.stelle({ zeit }); T.vor(1); },
    wo(id) { const f = F.figur(T.welt.figuren, id), q = f && F.stand(T.welt.figuren, f, T.welt.lage); return q ? { karte: q.karte, x: q.x, y: q.y, tut: q.tut } : null; },
    auslegen() { S.geh(38, 99); S.punkt('markt-tafel'); S.waehle(/Handtücher auslegen/); S.akt(); T.vor(1); },
  };
  return S;
}
