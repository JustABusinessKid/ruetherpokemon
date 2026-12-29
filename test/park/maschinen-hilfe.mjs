// Park-Welt, Paket „maschinen“: Helfer der eigenen Tests. Fährt die Welt ohne Browser, die Gruppe steht wirklich an der Stelle, die sie antippt.
import assert from 'node:assert/strict';
import { testWelt, KARTEN, ORTE } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle as stelleUhr } from '../../js/ibiza/uhr.js';
import { M, HIER } from '../../js/park/maschinen/takt.js';

export { assert, K, F, M, KARTEN, ORTE };
export const { REG } = K, FUNDE = M('entdeckungen'), FOTOS = M('fotos');
export const WELTEN = []; // jede Testwelt dieser Datei: Am Ende muss jeder Fund in einer davon vergeben worden sein
export const frisch = (x = {}) => { stelleUhr({ versatz: 0 }); HIER.x = HIER.y = null; const T = testWelt({ sats: 200_000, team: ['christian', 'hildegard', 'viktor'], ...x }); WELTEN.push(T); return T; };
export function stell(T, karte, x, y) { if (T.v?.ebene && T.karte === karte) for (const u of T.v.st.units) { u.x = x + 0.5; u.y = y + 0.5; } else { T.v?.ebene?.verlaesst(); T.v = T.view(karte, x + 0.5, y + 0.5, 3); T.karte = karte; } HIER.x = karte === 'park' ? x + 0.5 : null; HIER.y = karte === 'park' ? y + 0.5 : null; T.welt.takt(16); return T.v; }
export const uhr = (T, zeit, mehr = {}) => { T.welt.stelle({ zeit, ...mehr }); T.welt.takt(16); };
let G = null, da = null; // begehbare Felder des Parks, die vom Kesselplatz aus zu Fuß zu erreichen sind
export function erreichbar(x, y) {
  if (!da) { G = F.gitter(KARTEN.park, 'park'); da = new Set(); const q = [[253, 320]]; while (q.length) { const [a, b] = q.pop(), s = `${a},${b}`; if (da.has(s) || a < 100 || a > 360 || b < 210 || b > 400 || !G.frei(a, b)) continue; da.add(s); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } }
  return da.has(`${x},${y}`);
}
export function nahDran(x, y, r = 2.3) { const l = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dy) <= r && erreichbar(x + dx, y + dy)) l.push([x + dx, y + dy, Math.hypot(dx, dy)]); return l.sort((a, b) => a[2] - b[2])[0]?.slice(0, 2) || null; }
export function tippe(T, kurz) { const p = REG.punkte.get(M(kurz)), n = nahDran(...p.at); assert.ok(n, `${kurz}: Stelle ${p.at} ist zu Fuß nicht zu erreichen`); stell(T, p.karte, ...n); T.welt.punkt(p.id); T.welt.takt(16); return T.welt.blatt; }
export function sprich(T, kurz) { const id = M(kurz), W = T.welt.figuren, f = F.figur(W, id), p = f && F.stand(W, f, T.welt.lage, { n: 0 }); assert.ok(p, `${kurz} ist um ${T.welt.lage.zeit} nicht da`); if (p.karte === 'park') { const n = nahDran(Math.floor(p.x), Math.floor(p.y)); assert.ok(n, `${kurz}: bei ${p.x}/${p.y} kommt keiner heran`); stell(T, 'park', ...n); } else stell(T, p.karte, Math.floor(p.x), Math.floor(p.y)); T.welt.sprich(id); T.welt.takt(16); return T.welt.blatt; }
export function waehle(T, text) { const b = T.welt.blatt, i = b?.wahl?.findIndex(o => (text instanceof RegExp ? text.test(o.text) : o.text === text)); assert.ok(i >= 0, `Auswahl „${text}“ fehlt bei „${b?.name}“: ${b?.text} [${b?.wahl?.map(o => o.text).join(' | ')}]`); assert.ok(!b.wahl[i].aus, `Auswahl „${text}“ ist gesperrt: ${b.wahl[i].grund}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt; }
export const hat = (T, id) => T.welt.stand.alben[FUNDE]?.[M(`e-${id}`)] != null;
export const flag = (T, id) => T.welt.stand.flags[M(id)];
export const gesagt = T => T.e.gesagt.join(' · ');
