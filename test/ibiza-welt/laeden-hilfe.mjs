// Ibiza-Welt, Paket „laeden“: Bauhilfe für laeden-*.test.mjs. Alles geht durch die Laufzeit: hinstellen, ansprechen, wählen, kaufen, Uhr laufen lassen.
import assert from 'node:assert/strict';
import * as F from '../../js/ibiza/figuren.js';
import { REG, ORTE, stellen } from '../../js/ibiza/index.js';
import { ohneZufall, testWelt } from './hilfe.mjs';

ohneZufall(); // gewöhnliche Tage: keine Streife, kein Stromausfall, keine Razzia (wer sie braucht, löst sie aus)
export const D = n => `laeden-${n}`, X = n => `laeden-x-${n}`, H = nr => `laeden-h-${nr}`, O = nr => `stadt.laden-${nr}`;
export function spiel({ ort = 'stadt.anleger', zeit = '11:00', tag = 'di', sats = 20000, rng = () => 0.01, suche = 8, ...o } = {}) {
  const T = testWelt({ sats, rng, ...o });
  const an = (id, platz = 'treff') => { const Ot = ORTE[id], p = stellen(id, platz)[0] || [(Ot.rect[0] + Ot.rect[2]) / 2, (Ot.rect[1] + Ot.rect[3]) / 2]; return { karte: Ot.map, x: Math.floor(p[0]), y: Math.floor(p[1]) }; };
  let wo = an(ort);
  T.v = T.view(wo.karte, wo.x + 0.5, wo.y + 0.5, 1);
  T.welt.stelle({ zeit, tag, ...(suche && { flag: { 'laeden-suche': suche } }) }); T.welt.takt(16); // suche: 8 = die Eidechse ist erledigt (sonst beginnt sie beim ersten Schritt in die Stadt)
  const zu = () => { if (T.welt.blatt) T.welt.zu(); };
  const S = { T, zu, get s() { return T.welt.stand; }, get p() { return T.welt.stand.pakete.laeden; }, get sats() { return T.e.sats; }, get blatt() { return T.welt.blatt; }, get gesagt() { return T.e.gesagt.join('\n'); }, get min() { return T.welt.lage.min; }, get tag() { return T.welt.lage.tag; },
    k: () => T.welt.kontext(), merk: id => T.welt.stand.merk[id] || {}, hat: id => T.welt.stand.tasche[id] || 0,
    // dorthin (auch auf eine andere Karte), wie es die App nach einem Kartenwechsel täte
    geh(id, platz = 'treff') { zu(); const z = an(id, platz); if (z.karte !== wo.karte) T.v = T.view(z.karte, z.x + 0.5, z.y + 0.5, 1); else for (const u of T.v.st.units) { u.x = z.x + 0.5; u.y = z.y + 0.5; u.path = []; } wo = z; T.welt.takt(16); },
    stell(a, b, karte = wo.karte) { zu(); if (karte !== wo.karte) T.v = T.view(karte, a + 0.5, b + 0.5, 1); else for (const u of T.v.st.units) { u.x = a + 0.5; u.y = b + 0.5; u.path = []; } wo = { karte, x: a, y: b }; T.welt.takt(16); },
    wo: id => { const f = F.figur(T.welt.figuren, id), q = f && F.stand(T.welt.figuren, f, T.welt.lage); return q ? { karte: q.karte, x: q.x, y: q.y, tut: q.e?.tut, ort: q.e?.ort } : null; },
    zuFigur(id) { const q = S.wo(id); assert.ok(q, `${id} ist nicht in der Welt (${T.welt.lage.zeit})`); S.stell(Math.floor(q.x) + 1, Math.floor(q.y), q.karte); return q; },
    sprich(id) { S.zuFigur(id); T.welt.sprich(id); assert.ok(T.welt.blatt, `${id}: kein Gespräch`); return T.welt.blatt; },
    punkt(id) { zu(); T.welt.punkt(id); return T.welt.blatt; },
    texte: () => (T.welt.blatt?.wahl || []).map(q => q.text).join(' | '),
    opt: re => (T.welt.blatt?.wahl || []).find(q => re.test(q.text)),
    waehle(re) { const q = S.opt(re); assert.ok(q, `${re} fehlt in: ${S.texte()}`); assert.ok(!q.aus, `${q.text}: ${q.grund}`); T.welt.waehle(T.welt.blatt.wahl.indexOf(q)); return T.welt.blatt; },
    // an der Karte kaufen: → true, wenn es geklappt hat; sonst steht der Grund in S.grund
    kaufe(karte, posten) { zu(); T.welt.oeffneKarte(karte); if (T.welt.blatt?.art !== 'karte') { S.grund = T.e.gesagt.at(-1) || T.welt.blatt?.text || ''; zu(); return false; } const q = T.welt.blatt.posten.find(x => x.id === posten); assert.ok(q, `${posten} steht nicht auf ${karte}`); if (q.aus) { S.grund = q.grund; zu(); return false; }
      T.welt.bestelle(posten); assert.ok(T.welt.warte, `${posten}: ${T.e.gesagt.at(-1)}`); for (let i = 0; i < 12 && (T.welt.warte || T.welt.raffer > 1); i++) T.vor(1); zu(); return true; },
    vor(m) { zu(); for (let i = 0; i < m; i++) T.vor(1); },
    bis(z, t) { zu(); T.welt.stelle({ zeit: z, ...(t && { tag: t }) }); T.vor(1); },
    morgen(z = '11:00') { zu(); T.vor(Math.ceil(1740 - T.welt.lage.min) + 1); T.vor(1); T.welt.stelle({ zeit: z }); T.vor(1); },
    echt(ms) { for (let r = ms; r > 0; r -= 200) { T.e.t += 200; T.welt.takt(200); } },   // echte Zeit: Figuren kommen, rufen, rennen
    akte: () => T.welt.stand.akte, jagd: () => T.welt.hud().jagd, gesammelt: id => T.welt.stand.alben['laeden-souvenirs']?.[id] != null,
    gib(o) { T.welt.stelle({ gib: o }); },
  };
  return S;
}
export const meineFiguren = () => [...REG.figuren.values()].filter(f => f.paket === 'laeden'), meinePunkte = () => [...REG.punkte.values()].filter(p => p.paket === 'laeden'), meineKarten = () => [...REG.karten.values()].filter(K => K.paket === 'laeden');
