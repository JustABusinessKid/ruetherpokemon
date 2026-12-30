// Füllen des Vorrats (index.html rgVorrat): Bricht der Browser die Installation ab, geht es nach einer Pause weiter, beim Erstbesuch und beim Update
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), i = html.indexOf('const rgVorrat = n =>'), code = html.slice(i, html.indexOf('rgVorrat(5);', i));
const spiel = async (update, ende, n = 5) => {
  let rufe = 0; const pausen = [], w = { state: 'installing', addEventListener: (_, f) => queueMicrotask(() => { w.state = ende; f(); }) }, r = { installing: w, update };
  const los = new Function('navigator', 'setTimeout', `${code} return rgVorrat;`)({ serviceWorker: { register: async () => { rufe++; return r; } } }, (f, ms, ...a) => { pausen.push(ms); setImmediate(() => { w.state = 'installing'; f(...a); }); });
  los(n); await new Promise(f => setTimeout(f, 60)); return { rufe, pausen };
};
test('Update: Bricht das Füllen ab, versucht es die Seite nach einer Minute wieder, höchstens fünfmal', async () => { const q = await spiel(async () => {}, 'redundant'); assert.equal(q.rufe, 6); assert.deepEqual(q.pausen, Array(5).fill(60000)); });
test('Erstbesuch: update() scheitert, auch dann geht es nach einer Minute weiter', async () => { assert.equal((await spiel(async () => { throw new Error('ab'); }, 'installing', 2)).rufe, 3); });
test('Läuft das Füllen durch, bleibt es bei einem Versuch', async () => { assert.equal((await spiel(async () => {}, 'installed')).rufe, 1); });
