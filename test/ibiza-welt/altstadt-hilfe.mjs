// Ibiza-Welt, Paket „altstadt“: Bauhilfen für altstadt-*.test.mjs. Alles geht durch die Laufzeit: hingehen, antippen, wählen, Uhr laufen lassen.
// Die Weltuhr gehört allen Welten eines Laufs gemeinsam: nacheinander spielen, nie abwechselnd.
import assert from 'node:assert/strict';
import { REG, ORTE, WT, installiere } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import altstadt from '../../js/ibiza/altstadt/index.js';
import { ohneZufall, testWelt } from './hilfe.mjs';

if (!REG.pakete.has('altstadt')) installiere(altstadt); // bis die Paketliste des Rahmens die Zeile hat
ohneZufall(); // gewöhnliche Tage: kein Stromausfall, kein Alarm, kein Sturm
// Was die anderen Stadtpakete bringen und hier (noch) fehlen kann, als einfachste Attrappen. Nach dem Zusammenführen greifen die echten.
for (const [id, name, ort] of [['hafen-kreuzfahrt', 'Kreuzfahrtschiff am Kai', 'stadt.kai-ost'], ['nachtleben-parade', 'Parade durch La Marina', 'stadt.hippiemarkt'], ['stadtleute-siesta', 'Siesta', 'stadt.sa-penya'], ['ausflug-letzter-bus', 'Letzter Bus', 'stadt.bushalt']])
  if (!REG.ereignisse.has(id)) REG.ereignisse.set(id, { id, name, chance: 0, dauer: 120, ort, still: true, paket: 'attrappe' });
REG.stand++;
export const A = n => `altstadt-${n}`, ST = n => `stadt.${n}`, KAT = 'stadt-kathedrale', MUS = 'stadt-museum';
// Eine Welt in der Stadt: steht um zeit am Wochentag tag auf (x, y) der Karte. rng 0.1 = Würfel gelingen, 0.95 = sie misslingen
export function stadt({ karte = 'stadt', x = 241, y = 180, zeit = '10:00', tag = 'di', wetter = 'schoen', team = ['christian', 'hildegard', 'viktor'], n = 3, rng = () => 0.1, sats = 5000, gib = null, flag = null } = {}) {
  const T = testWelt({ team, rng, sats, wetter }); T.v = T.view(karte, x + 0.5, y + 0.5, n); T.welt.stelle({ zeit, tag, wetter, ...(gib && { gib }), ...(flag && { flag }) }); T.welt.takt(16); if (T.welt.blatt) T.welt.zu();
  T.S = () => T.welt.stand; T.L = () => T.welt.lage; T.p = () => T.welt.stand.pakete.altstadt; T.karte = karte; return T;
}
export const zu = T => { if (T.welt.blatt) T.welt.zu(); };
export const geh = (T, karte, x, y) => { zu(T); if (karte !== T.karte) { T.v = T.view(karte, x, y, T.v.st.units.length); T.karte = karte; } for (const u of T.v.st.units) { u.x = x; u.y = y; u.path = []; } T.welt.takt(16); T.welt.takt(16); return T; };
export const stelleVon = id => { const p = REG.punkte.get(id) || REG.punkte.get(id.split('#')[0]); assert.ok(p, `Punkt ${id} gibt es nicht`); if (p.at) { const a = Array.isArray(p.at[0]) ? p.at[0] : p.at; return { karte: p.karte || 'stadt', x: a[0] + 0.5, y: a[1] + 0.5 }; } const i = id.includes('#') ? +id.split('#')[1] : p.i ?? 0; return F.stelleVon({ ...p, i }, ORTE); };
export const zum = (T, id) => { const s = stelleVon(id); return geh(T, s.karte, s.x, s.y); };
export const punkt = (T, id) => { zum(T, id); T.welt.punkt(id); return T.welt.blatt; };
export const steht = (T, id) => { const W = T.welt.figuren, f = W.figs.find(q => q.def.id === id), p = f && F.stand(W, f, T.L()); return p ? { karte: p.karte, x: p.x, y: p.y, tut: p.e?.tut, ort: p.e?.ort } : null; };
export const sprich = (T, id) => { const p = steht(T, id); assert.ok(p, `${id} ist nicht da (${T.L().zeit})`); geh(T, p.karte, p.x + 1, p.y); T.welt.sprich(T.welt.figuren.figs.find(q => q.def.id === id).id); assert.ok(T.welt.blatt, `${id} spricht nicht`); return T.welt.blatt; };
export const texte = T => (T.welt.blatt?.wahl || []).map(o => o.text).join(' | ');
export const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
export const waehle = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} fehlt: ${T.welt.blatt?.text} [${texte(T)}]`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund || T.welt.blatt.wahl[i].aus}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt; };
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } }; // echte Zeit: 5 s = eine Urlaubsminute
export const fertig = T => { assert.ok(T.welt.akt, `es läuft nichts: ${T.e.gesagt.slice(-2)}`); for (let i = 0; i < 900 && T.welt.akt; i++) laufe(T, 0.5); assert.ok(!T.welt.akt, 'Aktivität endet'); zu(T); };
export const bis = (T, zeit, tag) => { zu(T); T.welt.stelle({ zeit, ...(tag && { tag }) }); T.welt.takt(16); T.vor(1); zu(T); };
export const morgen = (T, zeit = '09:00') => { zu(T); T.welt.stelle({ zeit, tag: WT[(T.L().wt + 1) % 7] }); T.welt.takt(16); T.vor(1); zu(T); };
export const gesagt = T => T.e.gesagt.join('\n');
export const hatte = (T, sammlung, id) => T.S().alben[sammlung]?.[id] != null;
export const tat = (T, re) => T.S().akte.some(t => re.test(t.was));
