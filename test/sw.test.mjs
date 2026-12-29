// Service Worker (sw.js, erzeugt von tools/make_sw.py): Ein Update holt nur, was sich geändert hat, und hört auf, sobald GitHub sperrt.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const QUELLE = readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), ORT = 'https://spiel.test/go/';
const wert = t => createHash('sha256').update(t).digest('hex').slice(0, 10);
// sw.js mit einer eigenen Dateiliste; netz: Pfad → Text oder Status, laeden: was von früher noch im Browser liegt
function lauf(dateien, netz, laeden = new Map()) {
  const js = QUELLE.replace(/const PRECACHE = \{[^]*?\n\};/, `const PRECACHE = ${JSON.stringify(Object.fromEntries(Object.entries(dateien).map(([u, t]) => [u, wert(t)])))};`).replace(/VERSION = '[^']+'/, `VERSION = '${wert(JSON.stringify(dateien))}'`);
  assert.ok(js.includes(JSON.stringify(Object.keys(dateien)[0])), 'die Dateiliste ist eingesetzt');
  const url = u => new URL(u.url ?? u, ORT).href, hoerer = {}, geholt = [];
  const caches = { keys: async () => [...laeden.keys()], delete: async k => laeden.delete(k), open: async k => {
    if (!laeden.has(k)) laeden.set(k, new Map()); const m = laeden.get(k);
    return { keys: async () => [...m.keys()].map(u => ({ url: u })), match: async u => m.get(url(u))?.clone(), put: async (u, r) => { m.set(url(u), r); } }; } };
  const self = { addEventListener: (n, f) => { hoerer[n] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  const fetch = async q => { const u = url(q); if (!u.startsWith(ORT)) throw new Error('kein Netz'); geholt.push(u.slice(ORT.length)); const x = netz(u.slice(ORT.length)); return typeof x === 'number' ? new Response('', { status: x }) : new Response(x); };
  vm.runInNewContext(js, { self, caches, fetch, crypto: globalThis.crypto, location: { href: `${ORT}sw.js`, origin: new URL(ORT).origin }, URL, Request, Response, Uint8Array, setTimeout: f => setImmediate(f) });
  const ruf = n => { let p; hoerer[n]({ waitUntil: q => { p = q; } }); return p; };
  return { geholt, laeden, install: () => ruf('install'), activate: () => ruf('activate') };
}
const ALT = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`js/${i}.js`, `alt ${i}`])), NEU = { ...ALT, 'js/3.js': 'neu 3', 'js/neu.js': 'dazu' };

test('Service Worker: Das erste Mal holt alles, ein Update nur Geändertes und Neues, danach ist der alte Vorrat weg', async () => {
  const a = lauf(ALT, u => ALT[u]); await a.install(); await a.activate(); assert.deepEqual(a.geholt.sort(), Object.keys(ALT).sort());
  const b = lauf(NEU, u => NEU[u], a.laeden); await b.install(); assert.deepEqual(b.geholt.sort(), ['js/3.js', 'js/neu.js']);
  await b.activate(); assert.equal(b.laeden.size, 1 + [...b.laeden.keys()].filter(k => !k.startsWith('app-')).length, 'ein Vorrat bleibt');
  const [, vorrat] = [...b.laeden].find(([k]) => k.startsWith('app-')); assert.equal(vorrat.size, Object.keys(NEU).length);
  for (const [u, t] of Object.entries(NEU)) assert.equal(await vorrat.get(ORT + u).clone().text(), t, u);
});

test('Service Worker: Sperrt GitHub (429), ist nach wenigen Anfragen Schluss, der alte Stand bleibt, und der nächste Anlauf holt nur den Rest', async () => {
  let frei = 15; const a = lauf(ALT, u => (frei-- > 0 ? ALT[u] : 429));
  await assert.rejects(a.install(), /429/); await new Promise(r => setTimeout(r, 20)); assert.ok(a.geholt.length <= 15 + 6, `${a.geholt.length} Anfragen, höchstens eine je Helfer nach der Sperre`);
  const b = lauf(ALT, u => ALT[u], a.laeden); await b.install(); assert.equal(b.geholt.length, 40 - 15); assert.equal(new Set([...b.geholt, ...a.geholt.slice(0, 15)]).size, 40);
});
