// Ibiza-Welt, Paket „einbruch“: Bauhilfe für einbruch-*.test.mjs. Alles geht durch die Laufzeit: hingehen, antippen, wählen, Uhr laufen lassen.
import assert from 'node:assert/strict';
import * as F from '../../js/ibiza/figuren.js';
import { REG, stellen } from '../../js/ibiza/index.js';
import { ohneZufall, testWelt, kleide } from './hilfe.mjs';
import { lerne } from '../../js/ibiza/einbruch/stand.js';
import { ZIMMER } from '../../js/ibiza/einbruch/bewohner.js';

ohneZufall(...[...REG.pakete.keys()].filter(p => p !== 'einbruch')); // gewöhnliche Tage: kein Stromausfall, kein Alarm, keine Razzia
export const E = n => `einbruch-${n}`;
// neu: true = die Gruppe hat mit langen Fingern noch nicht angefangen (sonst ist der Merker einbruch-los gesetzt, wie nach dem ersten Blick auf den Putzplan)
// unbekannt: true = die Gruppe weiß noch von keinem Zimmer, wer dort wohnt (sonst kennt sie alle, wie nach den Putzplänen)
export function spiel({ karte = 'wing-3000', x = 8, y = 14, zeit = '10:30', tag = 'di', n = 1, neu = false, unbekannt = neu, ...o } = {}) {
  const T = testWelt({ sats: 1000, rng: () => 0.01, ...o });
  T.v = T.view(karte, x + 0.5, y + 0.5, n); T.welt.stelle({ zeit, tag, ...(!neu && { flag: { 'einbruch-los': true } }) }); T.welt.takt(16);
  if (!unbekannt) lerne(T.welt.kontext(), ...ZIMMER);
  const zu = () => { if (T.welt.blatt) T.welt.zu(); };
  const S = { T, zu, karte, get p() { return T.welt.stand.pakete.einbruch; }, get s() { return T.welt.stand; }, get min() { return T.welt.lage.min; }, get blatt() { return T.welt.blatt; }, get gesagt() { return T.e.gesagt.join('\n'); },
    k: () => T.welt.kontext(),
    geh(a, b, k = null) { zu(); if (k && k !== S.karte) { T.v = T.view(k, a + 0.5, b + 0.5, n); S.karte = k; } for (const u of T.v.st.units) { u.x = a + 0.5; u.y = b + 0.5; u.path = []; } T.welt.takt(16); },
    // die Welt hat die Gruppe versetzt (auch auf eine andere Karte): dorthin folgen, wie es die App täte
    folge() { const o = T.e.versetzt.pop(); T.e.versetzt.length = 0; if (o) { T.v = T.view(o.karte, o.x + 0.5, o.y + 0.5, n); S.karte = o.karte; T.welt.takt(16); } return o; },
    punkt(id) { zu(); T.welt.punkt(id); return T.welt.blatt; },
    sprich(id) { zu(); T.welt.sprich(id); assert.ok(T.welt.blatt, `${id} ist nicht da`); return T.welt.blatt; },
    texte: () => (T.welt.blatt?.wahl || []).map(q => q.text).join(' | '),
    opt: re => (T.welt.blatt?.wahl || []).find(q => re.test(q.text)),
    waehle(re) { const q = S.opt(re); assert.ok(q, `${re} fehlt in: ${S.texte()}`); assert.ok(!q.aus, `${q.text}: ${q.grund}`); T.welt.waehle(T.welt.blatt.wahl.indexOf(q)); return T.welt.blatt; },
    vor(m) { zu(); for (let i = 0; i < m; i++) T.vor(1); },
    lass(m) { for (let i = 0; i < m; i++) T.vor(1); },   // die Uhr läuft, das Blatt bleibt offen
    bis(zeit2) { zu(); T.welt.stelle({ zeit: zeit2 }); T.vor(1); },
    morgen(zeit2 = '09:00') { zu(); T.vor(Math.ceil(1740 - S.min) + 1); T.vor(1); T.welt.stelle({ zeit: zeit2 }); T.vor(1); },
    wo(id) { const f = F.figur(T.welt.figuren, id), q = f && F.stand(T.welt.figuren, f, T.welt.lage); return q ? { karte: q.karte, x: q.x, y: q.y, tut: q.e?.tut } : null; },
    zu_(id, dx = 1) { const q = S.wo(id); assert.ok(q, `${id} steht nirgends`); S.geh(Math.floor(q.x) + dx, Math.floor(q.y), q.karte); return q; },
    tuer(nr) { const ort = `wing-${Math.floor(nr / 1000)}000.flur`, i = stellen(ort, 'zimmertuer').findIndex(t => t[2] === nr), t = stellen(ort, 'zimmertuer')[i]; S.geh(Math.floor(t[0]), 14, `wing-${Math.floor(nr / 1000)}000`); return S.punkt(`${E(`schloss-${Math.floor(nr / 1000)}000`)}#${i}`); },
    kleide: d => kleide(T, d), jagd: () => T.welt.hud().jagd, akte: () => T.welt.stand.akte,
  };
  return S;
}
