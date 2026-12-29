// Paket „einzug“: das Finale am 28.2. (Bilanz, Schlüssel) und die Bildschicht am Tor
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import { spiel, F } from './einzug-spiel.mjs';
import { park, setSimulation } from '../../js/park/simwelt.js';
import { bilanz, AB } from '../../js/park/einzug/finale.js';
import { FIN } from '../../js/park/einzug/schritt.js';
import einzug from '../../js/park/einzug/index.js';
import tor, { DAUER } from '../../js/park/einzug/tor.js';

const T28 = AB + 11 * 3600e3;
function finale(t, sim) {
  if (sim !== undefined) setSimulation(sim);
  const T = testWelt({ t, team: ['christian', 'viktor'] }); T.view('park', 280, 400); Object.assign(T.welt.stand.flags, { 'eigentuemer-umbenannt': true, 'einzug-schild': 1, 'einzug-wartung': 'nachts' }); T.welt.stelle({ zeit: '11:00' }); T.vor(1); T.vor(1); T.vor(1); return T;
}
const durch = (T, muster) => { const l = []; for (let i = 0; i < 400; i++) { const b = T.welt.blatt; if (b?.art === 'rede') { if (l.at(-1) !== b.text) l.push(b.text); const j = muster ? b.wahl.findIndex(o => muster.test(o.text)) : -1; if (!b.wahl.length) T.welt.weiter(); else T.welt.waehle(j >= 0 ? j : 0); } else if (b) T.welt.zu(); else if (T.welt.stand.einmal['einzug-finale-fertig'] != null) break; else if (!T.welt.reise) T.welt.knopf('einzug-weiter'); T.welt.takt(400); } return l; };

test('Vor dem 28.2. steht nichts vom Finale da', () => { const T = finale(AB - 26 * 3600e3); assert.ok(!T.welt.stand.flags[FIN]); assert.equal(F(T, 'einzug-rost-schluss'), null); assert.match(JSON.stringify(einzug.gehoert(T.welt.kontext())), /28\. Februar kommt/); assert.deepEqual(einzug.gehoert(finale(AB - 80 * 3600e3).welt.kontext()), []); });
test('28.2.: Direktion, ganze Familie und Moshe stehen am Tor, wer in der Gruppe ist, nicht doppelt; Schlüssel, zweiter Bund, danach läuft der Park weiter', () => {
  const T = finale(T28); assert.equal(T.welt.stand.flags[FIN], true); assert.match(T.welt.knoepfe()[0].name, /Schlüsselübergabe/);
  for (const id of ['einzug-rost-schluss', 'einzug-kessel-schluss', 'einzug-kolben-schluss', 'einzug-f-hildegard', 'einzug-f-micha', 'einzug-f-ramona', 'einzug-f-moshe']) assert.equal(F(T, id)?.karte, 'park', id);
  for (const id of ['einzug-f-christian', 'einzug-f-viktor']) assert.equal(F(T, id), null, `${id} ist in der Gruppe`);
  const l = durch(T, /^Micha$/).join('\n'); assert.match(l, /Millionen Euro|Umsatz/); assert.match(l, /Ventil neun zurück/); assert.equal(T.welt.stand.tasche['einzug-goldschluessel'], 1); assert.equal(T.welt.stand.flags['einzug-zweitschluessel'], 'micha');
  assert.ok(!T.welt.stand.flags[FIN]); T.vor(3); assert.ok(!T.welt.stand.flags[FIN], 'es beginnt nicht noch einmal'); assert.ok(!/gescheitert|versagt|verloren/i.test(l));
  const tag = T.welt.lage.tag; for (let i = 0; i < 60 && T.welt.lage.tag === tag; i++) { T.vor(30); T.welt.zu(); } T.vor(1); assert.match(T.welt.stand.buch.map(x => x.text).join('\n'), /Micha hat aufgeschlossen/);
});
test('Bilanz: jede der vier Wertungen hat ihre Sätze, keine ist ein Scheitern; ohne Simulation geht es auch', () => {
  const titel = ['Parkleiter mit Auszeichnung', 'Solide geführt', 'Der Park lief', 'Der Februar ist geschafft'], saetze = new Set();
  const echt = bilanz(finale(T28).welt.kontext()); assert.ok(echt.umsatz >= 0 && echt.zuf > 0 && echt.stufe >= 0 && echt.stufe < 4);
  for (const t of titel) {
    const L = { bilanz: { tage: 28, umsatz: 21_400_000, gaeste: 301_000, zufriedenheit: 80, stoerfaelle: 31, entscheidungen: { selbst: 12, stellvertreter: 3 }, wertung: { titel: t } }, preise: {}, umsatz: {}, gaeste: {}, zufriedenheit: {}, entscheidungen: [] };
    const T = finale(T28, () => ({ z: {}, tick() {}, lies: m => (m === 'leitung' ? L : null), befehl: () => ({ ok: true }), pruefe: () => [], speichern: () => ({}) })), l = durch(T); setSimulation();
    assert.match(l.join('\n'), new RegExp(t)); assert.match(l.join('\n'), /21,4 Millionen/); saetze.add(l[2]);
  }
  assert.equal(saetze.size, 4);
  const T = finale(T28, null); try { assert.equal(bilanz(T.welt.kontext()), null); assert.ok(durch(T).length > 5); assert.equal(T.welt.stand.tasche['einzug-goldschluessel'], 1); } finally { setSimulation(); }
});
test('Bildschicht: Schild alt, Wechsel, neu; Räder, Bühne und Feuerwerk; die Kamera schaut nur so lange hin; ohne Bilder wirft nichts', () => {
  const bilder = [], G = fakeG(); G.drawImage = (im, ...r) => bilder.push([im.n, ...r]);
  const c = (flags, ms, mit = true, ereignisse = []) => ({ L: { ms, ereignisse }, echt: ms, t: ms, karte: 'park', view: { x0: 240, y0: 288, x1: 290, y1: 392 }, TILE: 32, s: { flags }, v: mit ? { img: n => ({ n: n.split('/').pop(), width: 164, height: 40 }), loadImg() {} } : null });
  const male = x => { bilder.length = 0; tor.takt(x); tor.boden(G, x); tor.kronen(G, x); tor.licht(x); return bilder.map(b => b[0]); };
  assert.deepEqual(male(c({}, 1e6)), ['schild-alt.png']); assert.deepEqual(male(c({ 'eigentuemer-umbenannt': true }, 1e6)), ['schild-neu.png']); assert.equal(tor.blick('park'), null);
  const um = { 'eigentuemer-umbenannt': true, 'einzug-schild': 1e6 }; assert.deepEqual(male(c(um, 1e6 + 1000)), ['schild-alt.png']); assert.ok(tor.blick('park')); assert.deepEqual(male(c(um, 1e6 + 6000)), ['schild-neu.png']); male(c(um, 1e6 + DAUER.schild + 1)); assert.equal(tor.blick('park'), null);
  assert.equal(male(c({ 'einzug-tor': 1e6 }, 1e6 + 500)).filter(n => /rad/.test(n)).length, 7); assert.ok(male(c({}, 1e6, true, ['einzug-festakt'])).includes('buehne.png'));
  const l = { sonne: [1, 1, 1], schatten: [1, 1, 1], dunkel: 0, lampen: 0 }, fw = c({ 'einzug-feuerwerk': 1e6 }, 1e6 + 6000); male(fw); assert.ok(tor.hell(l, fw.L, 'park').sonne[0] < 0.5); assert.equal(tor.hell(l, { ms: 1e6 + DAUER.feuerwerk + 1 }, 'park'), l);
  for (const d of [0, 500, 3900, 8000, 14000]) assert.doesNotThrow(() => male(c({ 'einzug-tor': 1e6, 'einzug-schild': 1e6, 'einzug-feuerwerk': 1e6 }, 1e6 + d, false, ['einzug-festakt']))); tor.geht(); assert.equal(tor.blick('park'), null);
});
