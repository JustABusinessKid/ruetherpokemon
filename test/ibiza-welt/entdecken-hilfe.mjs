// Ibiza-Welt, Paket „entdecken“: gemeinsame Helfer der eigenen Tests (entdecken-*.test.mjs). Fährt die Welt ohne Browser.
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle as stelleUhr, setWetter, ereignisZeiten } from '../../js/ibiza/uhr.js';
import { erreichbar, KAMERA } from '../../js/ibiza/entdecken/hilfen.js';
import { MOTIVE } from '../../js/ibiza/entdecken/fotos.js';
import { FUNDE } from '../../js/ibiza/entdecken/fund.js';
import { testWelt } from './hilfe.mjs';

const { REG } = K, arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
// Was andere Pakete bringen und hier (noch) fehlen kann: Figuren, Ereignisse, Dinge, Tretboot, Themenabend als einfachste Attrappen.
// Nach dem Zusammenführen greifen die echten; dann legt diese Funktion nichts an.
const ORT_FUER = { 'familie-hildegard': 'la-sal-terrasse', 'familie-christian': 'xtra-time', 'familie-viktor': 'lobby-palace.salinas', 'gaeste-kellner': 'la-sal-terrasse' };
for (const id of new Set([...MOTIVE.map(m => m.figur), ...FUNDE.map(f => f.von?.figur)].filter(Boolean))) if (!REG.figuren.has(id)) REG.figuren.set(id, { id, name: id.split('-')[1], look: {}, tags: [id.startsWith('familie') ? 'familie' : 'personal'], paket: 'attrappe', tag: [{ von: '05:30', ort: ORT_FUER[id] || 'lobby-palace.salinas' }] });
for (const m of MOTIVE) for (const b of arr(m.wenn)) for (const e of arr(b?.ereignis)) if (typeof e === 'string' && !REG.ereignisse.has(e)) REG.ereignisse.set(e, { id: e, name: e, um: '16:00', dauer: 60, paket: 'attrappe' });
for (const [d, x] of Object.entries({ 'gastro-teller': { platz: 'hand' }, 'liegen-broetchen': {}, 'zimmer-strohhut': { platz: 'kopf', tags: ['sonnenschutz'] }, 'zimmer-hose': { platz: 'beine', tags: ['lange-hose', 'schick'] } })) if (!REG.dinge.has(d)) REG.dinge.set(d, { id: d, name: d, paket: 'attrappe', ...x });
const BOOT = 'strand-tretboot';
// Boot fahren: erst bei Pepe gemietet (Merker des Pakets strand), dann einsteigen
export const insBoot = T => { Object.assign(T.welt.stand.flags, { 'strand-boot': 'tretboot', 'strand-boot-pfand': 'sats', 'strand-boot-bis': 1e12 }); return T.welt.steigEin(BOOT); };
if (!REG.fahrzeuge.has(BOOT)) REG.fahrzeuge.set(BOOT, { id: BOOT, name: 'Tretboot', ort: 'wassersport', platz: 'boot', was: 'tretboot', auf: 'wasser', zeichne: { form: 'tretboot' }, paket: 'attrappe' });
if (!Object.values(REG.themen).length) REG.themen.mo = { id: 'weltlauf-weiss', name: 'Attrappe', von: '18:30', paket: 'attrappe' };
REG.stand++;

export { K, F, REG, arr };
// so oft wurde die Gruppe von echten Wachen anderer Pakete erwischt (die stehen in der vollen Welt auch da)
export const andereWachen = T => Object.entries(T.welt.stand.zaehler).reduce((n, [z, x]) => n + (z.startsWith('wache:') ? x : 0), 0);
export const frisch = (x = {}) => { stelleUhr({ versatz: 0 }); return testWelt(x); };
export const laufe = (T, sek, schritt = 250) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } };
// Die Gruppe auf ein Feld stellen (Karte wechseln, wenn nötig)
export function stell(T, karte, x, y) { if (T.v?.ebene && T.karte === karte) { for (const u of T.v.st.units) { u.x = x + 0.5; u.y = y + 0.5; } } else { T.v?.ebene?.verlaesst(); T.v = T.view(karte, x + 0.5, y + 0.5); T.karte = karte; } T.welt.takt(16); return T.v; }
export const punktFeld = p => { const a = p.at ? (Array.isArray(p.at[0]) ? p.at[0] : p.at) : null, s = a ? { karte: p.karte || 'out', x: a[0], y: a[1] } : F.stelleVon(p, K.ORTE); return { karte: s.karte, x: Math.floor(s.x), y: Math.floor(s.y) }; };
export const nahDran = (karte, x, y, r = 2.3) => { const N = erreichbar(karte), l = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (N.frei(x + dx, y + dy) && Math.hypot(dx, dy) <= r) l.push([x + dx, y + dy, Math.hypot(dx, dy)]); l.sort((p, q) => p[2] - q[2]); return l[0]?.slice(0, 2) || null; };
export const waehle = (T, text) => { const b = T.welt.blatt, i = b?.wahl?.findIndex(o => (text instanceof RegExp ? text.test(o.text) : o.text === text)); assert.ok(i >= 0, `Auswahl „${text}“ fehlt bei „${b?.name}“: ${b?.text} [${b?.wahl?.map(o => o.text).join(' | ')}]`); T.welt.waehle(i); return T.welt.blatt?.text; };
export const naechsterTag = (T, n = 1) => { for (let i = 0; i < n; i++) { T.welt.zu(); T.welt.stelle({ zeit: '23:59' }); T.welt.takt(16); T.welt.stelle({ zeit: '05:30' }); T.welt.takt(16); } };
export const figAn = (T, id) => { const W = T.welt.figuren, fig = F.figur(W, id), p = fig && F.stand(W, fig, T.welt.lage, { n: 5 }); return p ? { fig, ...p } : null; };
export const kamera = T => { K.gib(T.welt.stand, KAMERA, 1); K.trage(T.welt.stand, KAMERA); };

// Eine Bedingung in der Welt herstellen (Uhr, Wetter, Ereignis, Zustand, Kleidung, Tasche). Was sie braucht, steht in den Daten selbst.
const WERTE = { betrunken: { pegel: 70 }, voll: { pegel: 90 }, verkatert: { kater: 50 }, sonnenbrand: { sonne: 90 }, 'strand-gebraeunt': { 'strand-braun': 60 }, nass: { nass: 80 }, pappsatt: { satt: 97 }, erholt: { erholung: 90 } };
export function herstellen(T, wenn) {
  for (const b of arr(wenn)) {
    if (typeof b === 'function' || !b) continue;
    if (b.wetter) T.welt.stelle({ wetter: arr(b.wetter).map(w => ({ klar: 'schoen' }[w] || w))[0] });
    if (b.zeit) T.welt.stelle({ zeit: K.hhmm(K.minuten((Array.isArray(b.zeit[0]) ? b.zeit[0] : b.zeit)[0]) + 5) });
    if (b.ereignis) { const E = REG.ereignisse.get(arr(b.ereignis)[0]), P = E.in ? REG.ereignisse.get(E.in) : E; assert.ok(E, `Ereignis ${b.ereignis}`); for (const w of [E, P]) if (w.wenn?.wetter) T.welt.stelle({ wetter: arr(w.wenn.wetter)[0] }); T.welt.stelle({ ereignis: E.id }); for (let i = 0; i < 40 && !T.welt.lage.ereignisse.includes(E.id); i++) T.vor(0.25); }
    if (b.thema) { const wt = Object.keys(REG.themen)[0]; T.welt.stelle({ tag: wt, zeit: '20:00' }); }
    if (b.zustand) T.welt.stelle({ werte: WERTE[arr(b.zustand)[0]] || {} });
    for (const t of arr(b.traegt)) { const D = typeof t === 'string' ? REG.dinge.get(t) : [...REG.dinge.values()].find(d => d.tags?.includes(t.tag) && d.platz !== 'hand'); K.gib(T.welt.stand, D.id, 1); K.trage(T.welt.stand, D.id); }
    for (const d of arr(b.hat)) if (typeof d === 'string') K.gib(T.welt.stand, d, 1);
  }
  T.welt.takt(16);
}
export { ereignisZeiten, setWetter, assert };
