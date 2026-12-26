// Gemeinsames der hafen-Tests: eine Welt in Ibiza-Stadt an einem Wochentag zu einer Uhrzeit, hingehen, ansprechen, wählen, Zeit laufen lassen. Alles geht durch die Laufzeit.
import assert from 'node:assert/strict';
import { REG, ORTE, WT, zugang } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { ohneZufall, testWelt } from './hilfe.mjs';

ohneZufall(...[...REG.pakete.keys()].filter(p => p !== 'hafen')); // gewöhnliche Tage: kein Stromausfall, kein Alarm
export const H = n => `hafen-${n}`, ALBUM = H('album'), YACHT = 'stadt-yacht';
export function hafen({ tag = 'di', zeit = '09:00', wetter = 'schoen', karte = 'stadt', x = 236.5, y = 292.5, team = ['christian', 'hildegard', 'viktor'], n = team.length, ...rest } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ team, sats: 20000, ...rest, wetter }); T.n = n; T.v = T.view(karte, x, y, n); T.welt.stelle({ zeit, tag, wetter }); T.welt.takt(16); if (T.welt.blatt) T.welt.zu();
  T.S = () => T.welt.stand; T.L = () => T.welt.lage; T.k = () => T.welt.kontext(); return T;
}
export const zu = T => { for (let i = 0; i < 4 && T.welt.blatt; i++) T.welt.zu(); };
export const geh = (T, karte, x, y) => { zu(T); T.v = T.view(karte, x, y, T.n); T.welt.takt(16); T.welt.takt(16); return T; };
export const stelleZeit = (T, zeit, tag) => { zu(T); T.welt.stelle(tag ? { zeit, tag } : { zeit }); T.welt.takt(16); zu(T); return T; };
export const morgen = (T, zeit = '09:00') => stelleZeit(T, zeit, WT[(T.L().wt + 1) % 7]);
export const ortVon = id => { const p = REG.punkte.get(id); if (p.at) { const a = Array.isArray(p.at[0]) ? p.at[0] : p.at; return { karte: p.karte || 'out', x: a[0] + 0.5, y: a[1] + 0.5 }; } return F.stelleVon(p, ORTE); };
export const zuPunkt = (T, id) => { const s = ortVon(id); return geh(T, s.karte, s.x, s.y); };
export const steht = (T, id) => { const W = T.welt.figuren, f = W.figs.find(q => q.def.id === id), p = f && F.stand(W, f, T.L()); return p ? { karte: p.karte, x: p.x, y: p.y, tut: p.e?.tut, ort: p.e?.ort } : null; };
export const alleDa = (T, id) => T.welt.figuren.figs.filter(q => q.def.id === id).map(f => F.stand(T.welt.figuren, f, T.L())).filter(Boolean);
export const neben = (T, id) => { const p = steht(T, id); assert.ok(p, `${id} ist da (${T.L().zeit})`); return geh(T, p.karte, p.x + 0.8, p.y); };
export const texte = T => (T.welt.blatt?.wahl || []).map(o => `${o.text}${o.aus ? ' [aus]' : ''}`);
export const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
export const waehle = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} fehlt: ${T.welt.blatt?.text} ${JSON.stringify(texte(T))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt; };
export const punkt = (T, id) => { zuPunkt(T, id); T.welt.punkt(id); assert.ok(T.welt.blatt, `${id}: kein Blatt (${T.e.gesagt.slice(-2)})`); return T.welt.blatt; };
export const sprich = (T, id) => { neben(T, id); T.welt.sprich(T.welt.figuren.figs.find(q => q.def.id === id).id); assert.ok(T.welt.blatt, `${id}: kein Gespräch`); return T.welt.blatt; };
export const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } }; // echte Zeit: 5 s = eine Urlaubsminute
export const fertig = T => { assert.ok(T.welt.akt, `es läuft etwas: ${T.e.gesagt.slice(-2)}`); for (let i = 0; i < 900 && T.welt.akt; i++) laufe(T, 0.5); assert.ok(!T.welt.akt, 'Aktivität endet'); zu(T); };
export const hatte = (T, id) => !!T.S().alben[ALBUM]?.[H(`a-${id}`)];
export const darfRein = T => zugang(YACHT, T.k());
export const gesagt = T => T.e.gesagt.join('\n');
// Die App lädt nach versetze die andere Karte: Hier stellt der Test die Ansicht dorthin
export const folge = T => { const o = T.e.versetzt.at(-1); assert.ok(o, 'es wurde versetzt'); T.v = T.view(o.karte, o.x + 0.5, o.y + 0.5, T.n); T.welt.takt(16); T.welt.takt(16); return o; };
