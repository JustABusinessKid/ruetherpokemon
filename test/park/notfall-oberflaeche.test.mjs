// Alle Pakete zusammen: Was an einem ganzen Tag auf die Oberfläche kommt. Gezählt wird ein normaler Tag und einer mit fünf Störfällen, beide im Modus Simulation (da meldet sich am meisten).
// Die Grenzen stehen in docs/park/welt.md „Was gleichzeitig zu sehen ist“; durchgesetzt werden sie in js/park/index.js (knoepfe, heute, ruhe) und js/ibiza/welt.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { hhmm } from '../../js/ibiza/kern.js';
import * as Wege from '../../js/ibiza/wege.js';
import { park, MODUS, stoerfaelle } from '../../js/park/simwelt.js';

const GRENZE = { teile: 3, knoepfe: 2, heute: 10, tasche: 20, umschauen: 15, ruhe: 180 };
const zeilen = b => [...b.gehoert.map(g => Math.ceil(g.text.length / 33) + (g.ort || g.wann ? 1.2 : 0.5)), ...b.punkte.map(z => Math.ceil(z.name.length / 33) + 1.2)].reduce((a, h) => a + h, 0);

function tag(plan) {
  const tafeln = [], uhr = () => T.welt.kontext().l.min, ui = new Proxy({}, { get: (t, k) => t[k] || (() => {}) }), T = testWelt({ wetter: 'schoen', ui: () => ui }), v = T.view(undefined, undefined, undefined, 3), z = { knoepfe: 0, heute: 0, zeilen: 0, tasche: 0, umschauen: 0, anliegen: 0, stoer: 0 };
  T.welt.stelle({ zeit: '05:30' }); T.e.save.flags[MODUS] = 'simulation'; let da = null;
  v.msg = (t, ms) => tafeln.push({ um: uhr(), t, ms, stoer: stoerfaelle(T.welt.kontext()).length > 0 });
  for (let m = 330; m < 1735; m++) {
    if (plan[m]) assert.ok(park(T.welt.kontext()).befehl('sicherheit', { art: 'ausloesen', ablauf: plan[m], echt: true }).ok, plan[m]);
    T.welt.takt(5000); if (stoerfaelle(T.welt.kontext()).length) z.stoer++;
    z.knoepfe = Math.max(z.knoepfe, T.welt.knoepfe().length); const A = T.welt.anliegen; if (A && A !== da) z.anliegen++; da = A;
    if (m % 60 === 0) { const blatt = f => { T.welt[f](); const b = T.welt.blatt; T.welt.zu(); return b; }, h = blatt('heute'); z.heute = Math.max(z.heute, h.gehoert.length + h.punkte.length); z.zeilen = Math.max(z.zeilen, zeilen(h)); z.tasche = Math.max(z.tasche, blatt('tasche').dinge.length); z.umschauen = Math.max(z.umschauen, blatt('umschauen')?.wahl.length ?? 0); }
  }
  return { tafeln, z };
}
// Dieselbe Nachricht kommt nur einmal: jeder Satz einer Tafel höchstens einmal in drei Parkstunden
function pruefe({ tafeln, z }) {
  const war = new Map(), doppelt = [], lang = [], zugleich = [];
  tafeln.forEach(({ um, t, ms, stoer }, i) => {
    const l = t.split(' · '); if (l.length > GRENZE.teile) lang.push(`${hhmm(Math.floor(um))} ${t}`);
    for (const q of l) { if (war.has(q) && um - war.get(q) < GRENZE.ruhe) doppelt.push(`${hhmm(Math.floor(um))} ${q}`); war.set(q, um); }
    const n = tafeln[i + 1]; if (n && !stoer && !n.stoer && (n.um - um) * 5000 < Math.min(ms ?? 2600, 2600)) zugleich.push(`${hhmm(Math.floor(um))} ${t} || ${n.t}`);
  });
  assert.deepEqual(doppelt, [], 'zweimal dasselbe'); assert.deepEqual(lang, [], 'zu viel auf einer Tafel'); assert.deepEqual(zugleich, [], 'zwei Tafeln zugleich, ohne dass etwas passiert ist');
  assert.ok(z.knoepfe <= GRENZE.knoepfe, `${z.knoepfe} Knöpfe`); assert.ok(z.heute <= GRENZE.heute, `Heute: ${z.heute} Einträge`); assert.ok(z.zeilen <= 25, `Heute: ${z.zeilen} Zeilen`); assert.ok(z.tasche <= GRENZE.tasche, `Tasche: ${z.tasche}`); assert.ok(z.umschauen <= GRENZE.umschauen, `Umschauen: ${z.umschauen}`);
}

test('Ein normaler Tag: höchstens 45 Tafeln, keine zweimal, nie zwei zugleich, zwei Knöpfe, „Heute“ auf einer Seite', t => {
  const d = tag({}); t.diagnostic(`${d.tafeln.length} Tafeln, ${JSON.stringify(d.z)}`); pruefe(d); assert.ok(d.tafeln.length >= 15 && d.tafeln.length <= 45, `${d.tafeln.length} Tafeln`); assert.ok(d.z.anliegen <= 12, `${d.z.anliegen} Anliegen`);
});

test('Ein Tag mit Kind, Bahn, Notfall, Gedränge und Räumung: höchstens 85 Tafeln, auch da keine zweimal', t => {
  const d = tag({ 660: 'kind', 750: 'bahn', 840: 'medizin', 900: 'gasse', 990: 'raeumung' }); t.diagnostic(`${d.tafeln.length} Tafeln, ${JSON.stringify(d.z)}`); pruefe(d); assert.ok(d.z.stoer > 120, `${d.z.stoer} Minuten Störfall`); assert.ok(d.tafeln.length <= 85, `${d.tafeln.length} Tafeln`);
  const text = d.tafeln.map(q => q.t).join('\n'); for (const m of [/Ein Kind ist weg/, /Bahnstillstand/, /Medizinischer Notfall/, /ist zu voll/, /Rauchmelder/, /Alle 11 Ausgänge/]) assert.match(text, m); // gekürzt ist nichts Wichtiges
});

test('„Heute“ auf einer Seite: zuerst drei Hinweise und die Termine mit Ort, Wiederholungen in einer Zeile, der Rest wird gezählt', () => {
  const H = Array.from({ length: 12 }, (_, i) => ({ text: `Hinweis ${i} mit einem Satz, der über zwei Zeilen geht.`, wann: 'jetzt', paket: i === 9 ? 'einzug' : 'probe' })), l = [...Array.from({ length: 12 }, (_, i) => ({ id: `t${i}`, name: `Termin ${i}`, ort: i % 2 ? null : 'park.tor', von: 600 + i * 10, bis: 700 })), { id: 'zug', name: 'Parade', ort: 'park.tor', von: 605, bis: 620 }, { id: 'zug', name: 'Parade', ort: 'park.tor', von: 905, bis: 920 }];
  const R = Wege.eineSeite(H, l, { zeilen: 26, breite: 33, vorn: ['einzug'] }); assert.equal(R.gehoert[0].paket, 'einzug'); assert.equal(R.gehoert.length, 3); assert.deepEqual(R.l.filter(z => z.name === 'Parade').map(z => [z.von, z.auch]), [[605, [905]]]); assert.ok(R.l.filter(z => z.ort).length === 7); assert.ok(R.l.every((z, i) => !i || z.von >= R.l[i - 1].von)); assert.ok(zeilen({ gehoert: R.gehoert, punkte: R.l }) <= 25);
});

test('Bis zum Hebel am Stahltor führt den Park noch die alte Direktion: keine Durchsage, kein Funk, keine App, auch wenn drüben etwas passiert; danach gilt alles sofort', () => {
  const ui = new Proxy({}, { get: (t, k) => t[k] || (() => {}) }), T = testWelt({ wetter: 'schoen', ui: () => ui }), l = []; Object.assign(T.welt.stand.flags, { 'ankunft-schritt': 3, [MODUS]: 'simulation' }); T.welt.stelle({ zeit: '10:01' }); const v = T.view('park-lounge'); v.msg = t => l.push(t);
  const lauf = n => { for (let i = 0; i < n; i++) T.welt.takt(5000); }, K = () => T.welt.kontext(); lauf(3); l.length = 0;
  for (const ablauf of ['kind', 'bahn']) assert.ok(park(K()).befehl('sicherheit', { art: 'ausloesen', ablauf }).ok); lauf(6); assert.ok(stoerfaelle(K()).length >= 2);
  assert.deepEqual(l.filter(t => !/^(Detlef|Hungrig|VIP)/.test(t)), []); assert.ok(!T.welt.knoepfe().some(x => /Funk|App/.test(x.name)), T.welt.knoepfe().map(x => x.name).join()); assert.ok(!T.e.save.tasche['parkapp-handy']);
  delete T.e.save.flags['ankunft-schritt']; lauf(2); assert.match(l.join('\n'), /Die Park-App ist da/); assert.match(l.join('\n'), /Der Knopf „Funk“ oben/); assert.ok(T.welt.knoepfe().some(x => /Funk/.test(x.name)));
});
