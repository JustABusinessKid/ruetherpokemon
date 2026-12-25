// Paket „chaos“, Punkt 18: Auslöser, Kettenreaktion, Bremse, der Tag danach. Gespielt wird über die Laufzeit (antippen, wählen, Uhr laufen lassen).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { HEBEL } from '../../js/ibiza/chaos/hebel.js';
import { istBier, istWarm } from '../../js/ibiza/chaos/kette.js';
import { clean, bremse, GROSS } from '../../js/ibiza/chaos/stand.js';
import { testWelt, ohneZufall } from './hilfe.mjs';

ohneZufall();
export const welt = (karte, x, y, { zeit = '11:30', tag = 'di', team = ['christian', 'hildegard'], rng = () => 0.4, wetter } = {}) => {
  stelle({ versatz: 0 }); const T = testWelt({ team, rng, ...(wetter && { wetter }) }); T.v = T.view(karte, x, y, team.length);
  T.welt.stelle({ zeit, tag }); T.welt.takt(16); T.welt.zu(); return T;
};
const vor = (T, n) => { for (let i = 0; i < n; i++) T.vor(1); }; // Minute für Minute, wie im Spiel: Die Kette rechnet je Urlaubsminute
const P = T => T.welt.stand.pakete.chaos, an = (T, id) => T.welt.lage.ereignisse.includes(id), bis = (T, id, max = 200) => { for (let i = 0; i < max && !an(T, id); i++) T.vor(1); assert.ok(an(T, id), `${id} kommt nicht (${T.welt.lage.zeit}, ${T.welt.lage.ereignisse})`); };
const nimm = (T, re) => { const w = T.welt.blatt?.wahl || [], i = w.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `${re} fehlt in: ${T.welt.blatt?.text} → ${w.map(o => o.text)}`); assert.ok(!w[i].aus, `${re} gesperrt: ${w[i].grund}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt?.text || ''; };
const tipp = (T, id, re) => { T.welt.zu(); T.welt.punkt(id); assert.ok(T.welt.blatt, `${id} öffnet nichts`); return re ? nimm(T, re) : T.welt.blatt.text; };
const posten = (T, karte) => K.karte(karte, T.welt.kontext()).posten;
const strom = T => { tipp(T, 'chaos-sicherung', /umlegen/); T.welt.zu(); };

test('Zehn Auslöser an echten Stellen: jeder eine Tat mit sofort sichtbarem Ereignis, geht einmal am Tag und lässt sich richten', () => {
  assert.ok(HEBEL.length >= 8);
  for (const H of HEBEL) for (const w of H.wahl) {
    const { karte, at } = H.stelle, T = welt(karte, ...at);
    tipp(T, H.id, /^/); T.welt.zu(); // nichts Voreiliges: Die erste Wahl ist gleich die erste Tat
    const E = welt(karte, ...at); tipp(E, H.id); const i = E.welt.blatt.wahl.findIndex(o => o.text === w.text), taten = E.welt.stand.akte.length;
    E.welt.waehle(i); E.vor(1);
    assert.ok(an(E, w.ev), `${H.id} löst ${w.ev} aus`); assert.equal(E.welt.stand.akte.length, taten + 1, `${H.id} steht in der Akte`); assert.equal(P(E).serie[0].id, w.ev);
    if (!H.richten) continue;
    nimm({ ...E, welt: (tipp(E, H.id), E.welt) }, new RegExp(H.richten.text.slice(0, 12).replace(/[^\wäöüß ]/g, '.'))); E.vor(1);
    assert.ok(!an(E, w.ev), `${H.id}: ${w.ev} gerichtet`); assert.match(tipp(E, H.id), /Heute habt ihr hier schon/);
  }
});
test('Bremse: kein zweites Großereignis nebenher, höchstens drei am Tag, der Grund steht da, am nächsten Morgen geht es wieder', () => {
  const T = welt('personal', 12, 12); strom(T); T.vor(1);
  assert.match(bremse(T.welt.kontext()), /Es läuft schon etwas: .+ bis etwa \d\d:\d\d/);
  T.v = T.view('out', 122, 47, 2); assert.match(tipp(T, 'chaos-haupthahn'), /Es läuft schon etwas/); assert.ok(!T.welt.blatt.wahl?.length);
  T.welt.tun({ wirkung: { loeseAus: ['weltlauf-stromausfall'] } }); P(T).gross = 3; T.vor(1); assert.match(bremse(T.welt.kontext()), /Für heute reicht es/);
  T.welt.stelle({ zeit: '10:00', tag: 'mi' }); T.vor(1); assert.equal(bremse(T.welt.kontext()), '');
  for (const id of GROSS.filter(x => /^(chaos|weltlauf)/.test(x))) assert.ok(K.REG.ereignisse.has(id), id);
});
test('Strom weg → Küche zu → alle an die Poolbar → Bier leer → Aufstand: jede Stufe kommt aus der vorigen, und was fehlt, ist wirklich nicht zu bestellen', () => {
  const T = welt('personal', 12, 12), bier = [...K.REG.karten.values()].filter(q => q.posten.some(p => istBier(p, q))), warm = [...K.REG.karten.values()].filter(q => q.posten.some(p => istWarm(p, q)));
  assert.ok(bier.length >= 5 && warm.length >= 4, `${bier.length} Karten mit Bier, ${warm.length} mit Warmem`);
  const vorher = T.welt.kontext().zaehle('bossa');
  strom(T); bis(T, 'chaos-kueche-zu', 8);
  for (const q of warm) for (const x of posten(T, q.id)) if (istWarm(x.p, q)) assert.ok(x.aus && x.grund, `${q.id}/${x.p.id} gibt es ohne Strom nicht`);
  bis(T, 'chaos-durst', 10); assert.ok(!an(T, 'chaos-bier-leer')); const b0 = P(T).bier;
  const steht = []; for (let i = 0; i < 4; i++) { vor(T, 12); steht.push(T.welt.kontext().zaehle('bossa')); }
  assert.ok(steht[3] > vorher + 30 && steht[3] > steht[1] && steht[1] >= steht[0], `die Schlange wächst: ${vorher} → ${steht}`); assert.ok(P(T).bier < b0 - 20, 'und trinkt das Fass leer');
  bis(T, 'chaos-bier-leer', 60); for (const q of bier) for (const x of posten(T, q.id)) if (istBier(x.p, q)) assert.ok(x.aus, `${q.id}/${x.p.id} ist aus`);
  bis(T, 'chaos-aufstand', 60); assert.ok(T.e.gesagt.some(x => /NO BEER, NO PEACE/.test(x))); assert.equal(P(T).ergebnis, '');
  bis(T, 'chaos-zug-3', 60); vor(T, 12); const L = T.welt.lage, wo = T.welt.figuren.figs.filter(f => f.def.tags?.includes('englaender') && f.c?.e?.vorrang).map(f => f.c.e.ort); assert.ok(wo.length > 20 && wo.every(o => ['bossa', 'pool-palace'].includes(o)), `Engländer stehen an der Barrikade: ${wo.length} (${L.zeit})`);
  assert.ok(posten(T, 'chaos-zapf').every(x => x.aus), 'hinter der Barrikade gibt es nichts');
});
test('Jede Stufe lässt sich abwenden: Strom zurück, rationieren, ein Fass holen, beruhigen', () => {
  const lauf = tu => { const T = welt('personal', 12, 12); strom(T); bis(T, 'chaos-durst', 20); vor(T, 20); tu(T); vor(T, 45); return T; };
  const ohne = lauf(() => {}); assert.ok(an(ohne, 'chaos-bier-leer'));
  const held = lauf(T => { for (let i = 0; i < 3 && T.welt.stand.einmal['weltlauf-hebel'] !== T.welt.lage.tag; i++) { tipp(T, 'weltlauf-sicherung'); T.welt.waehle(i); T.vor(1); } }); // drei Hebel am Kasten, einer ist heute richtig
  assert.ok(!an(held, 'weltlauf-stromausfall') && !an(held, 'chaos-kueche-zu') && !an(held, 'chaos-durst') && P(held).held && held.welt.stand.alben['chaos-momente']['chaos-m-held'] != null);
  const ration = lauf(T => { T.v = T.view('out', 46, 118, 2); T.welt.takt(16); T.welt.sprich('gastro-dani'); nimm(T, /Rationieren/); }); assert.ok(P(ration).ration && P(ration).bier > 0 && !an(ration, 'chaos-bier-leer')); assert.ok(posten(ration, 'chaos-zapf').find(x => x.p.id === 'chaos-fass-gross').aus);
  const fass = lauf(T => { const k = T.welt.kontext(); K.wirke(K.REG.aktivitaeten.get('chaos-fass').geschafft, k); }); assert.ok(P(fass).bier > 20 && !an(fass, 'chaos-bier-leer'));
});
test('Das Fass rollt man wirklich: Aktivität vom Lieferhof bis an die Poolbar, danach gibt es wieder Bier', () => {
  const T = welt('out', 66, 38); T.welt.tun({ wirkung: { loese: 'weltlauf-stromausfall' } }); bis(T, 'chaos-durst', 20); P(T).bier = 1; bis(T, 'chaos-bier-leer', 60);
  tipp(T, 'chaos-ersatzfass', /rollen/); T.welt.weiter(); T.welt.takt(16); const A = K.REG.aktivitaeten.get('chaos-fass'); assert.equal(A.ziel, 'bossa');
  T.v.st.units.forEach(u => { u.x = 47.5; u.y = 117.5; }); for (let i = 0; i < 20; i++) { T.e.t += 300; T.welt.takt(300); } T.vor(1);
  assert.ok(P(T).bier > 40 && !an(T, 'chaos-bier-leer'), `Bier ${P(T).bier}`); assert.equal(T.welt.stand.zaehler['chaos-fass'], 1);
});
test('Not macht Preise: Dosenbier verkauft sich in der Schlange, mit der Wut steigt der Kurs', () => {
  const T = welt('personal', 12, 12); T.welt.stelle({ gib: { dosenbier: 6 } }); strom(T); bis(T, 'chaos-bier-leer', 90); T.v = T.view('out', 46, 117, 2); T.welt.takt(16);
  const F = T.welt.figuren.figs.find(f => f.def.id === 'gaeste-englaender'), preis = () => +/\((\d+) Sats/.exec(T.welt.blatt.wahl.find(o => /Dosenbier verkaufen/.test(o.text)).text)[1];
  T.welt.sprich(F.def.id); const a = preis(), sats = T.e.sats; nimm(T, /Dosenbier verkaufen/); assert.equal(T.e.sats, sats + a); assert.equal(P(T).verkauft, 1);
  T.welt.zu(); P(T).wut = 60; T.welt.sprich(F.def.id); assert.ok(preis() > a);
});
test('Hauptweg: Hebel umlegen, Sprecher werden, Forderung wählen, verhandeln, am nächsten Tag das Vorrecht, der Aushang und Frau Costa', () => {
  const T = welt('personal', 12, 12, { rng: () => 0.05 }); strom(T); bis(T, 'chaos-aufstand', 160); T.welt.zu();
  T.v = T.view('out', 51, 118, 2); T.welt.takt(16); assert.match(tipp(T, 'chaos-kiste'), /Gesucht wird ein Sprecher/); assert.match(nimm(T, /Hochsteigen/), /Gewählt/); nimm(T, /nie wieder an/);
  assert.equal(P(T).rolle, 'anfuehrer'); assert.equal(P(T).forderung, 'vorrecht'); assert.match(tipp(T, 'chaos-kiste'), /Poolbar|Frau Costa/);
  bis(T, 'chaos-zug-3', 60); vor(T, 10); T.welt.zu(); T.welt.sprich('chaos-costa'); assert.match(T.welt.blatt.text, /Sie sind also der Sprecher/); nimm(T, /Hart bleiben/); T.vor(1);
  assert.equal(P(T).ergebnis, 'vorrecht'); assert.ok(!an(T, 'chaos-aufstand') && !an(T, 'chaos-bier-leer')); assert.ok(T.welt.stand.alben['chaos-momente']['chaos-m-anfuehrer'] != null);
  T.welt.stelle({ zeit: '10:00', tag: 'mi' }); vor(T, 2); const p = P(T);
  assert.equal(p.gestern.ergebnis, 'vorrecht'); assert.equal(p.serie.length, 0); assert.equal(p.bier, 100, 'das Bier ist wieder da'); assert.ok(K.aktivVon(T.welt.stand).includes('chaos-vorrecht'));
  assert.ok(posten(T, 'chaos-zapf').some(x => !x.aus));
  T.v = T.view('lobby-palace', 24, 20, 2); T.welt.takt(16); const blatt = tipp(T, 'chaos-aushang'); assert.match(blatt, /AUFSTAND BEENDET/); assert.match(blatt, /STROM WEG/);
  T.welt.zu(); T.welt.sprich('chaos-costa'); assert.match(T.welt.blatt.text, /Jemand hat daran gedreht/); const sats = T.e.sats; nimm(T, /Alles zugeben/); assert.equal(T.e.sats, sats - 500);
  T.welt.stelle({ zeit: '10:00', tag: 'do' }); vor(T, 2); assert.equal(P(T).gestern.ergebnis, '', 'nach einem Tag ist es Geschichte');
});
test('Andere Startpunkte, andere Ketten: Alarm räumt die Zimmer, der Hahn schließt Spa und Kaffee, die Durchsage füllt die Bar', () => {
  const A = welt('lobby-palace', 23, 28); tipp(A, 'chaos-melder', /einschlagen/); vor(A, 14); const baden = A.welt.figuren.figs.filter(f => f.c?.e?.vorrang && f.c.e.ort === 'platz-lobby-west'); assert.ok(baden.length > 10 && baden.every(f => f.c.e.als?.hemd === '#FFFFFF'), `${baden.length} im Bademantel`);
  A.v = A.view('out', 53, 86, 2); A.welt.takt(16); assert.equal(K.zugang('wing-2000', A.welt.kontext()).ok, false, 'die Haustür ist zu'); tipp(A, 'chaos-flucht-0', /Gegen den Strom/); assert.equal(A.e.versetzt.at(-1).karte, 'wing-2000');
  A.v = A.view('wing-2000', 9, 14, 2); A.welt.takt(16); const taten = A.welt.stand.akte.length; tipp(A, 'chaos-offen-0', /zugreifen/); assert.equal(A.welt.stand.tasche['chaos-wecker'], 1); assert.equal(A.welt.stand.akte.length, taten + 1); assert.ok(K.REG.dinge.get('chaos-wecker').tags.includes('diebesgut'));
  A.v = A.view('out', 54, 61, 2); A.welt.takt(16); tipp(A, 'chaos-tafel', /Fehlalarm/); A.vor(1); assert.ok(!an(A, 'weltlauf-feueralarm'));
  const B = welt('out', 122, 47); tipp(B, 'chaos-haupthahn', /Zudrehen/); vor(B, 2); assert.equal(K.zugang('spa', B.welt.kontext()).ok, false); bis(B, 'chaos-durst', 12);
  const C = welt('lobby-palace', 25, 23); tipp(C, 'chaos-mikrofon', /Freibier/); bis(C, 'chaos-durst', 12);
  const D = welt('lobby-palace', 25, 23, { zeit: '21:00' }); tipp(D, 'chaos-mikrofon', /Freibier/); bis(D, 'chaos-durst-abend', 12); vor(D, 30); assert.ok(D.welt.kontext().zaehle('lobby-palace.bar') > 15, `${D.welt.kontext().zaehle('lobby-palace.bar')} an der Lobbybar`);
});
test('Kein Dauerzustand: Spätestens am nächsten Morgen ist alles vorbei, auch wenn niemand etwas tut', () => {
  const T = welt('personal', 12, 12); strom(T); T.vor(1); T.welt.zu(); for (let i = 0; i < 44; i++) { vor(T, 30); T.welt.zu(); }
  assert.ok(!T.welt.lage.ereignisse.some(x => x.startsWith('chaos-') || x === 'weltlauf-stromausfall'), T.welt.lage.ereignisse.join()); assert.ok(posten(T, 'chaos-zapf').some(x => !x.aus) || !K.karte('chaos-zapf', T.welt.kontext()).ok);
  for (const q of K.REG.karten.values()) for (const p of K.karte(q.id, T.welt.kontext()).posten) assert.doesNotMatch(p.grund || '', /Küche ist kalt|Bier ist alle|Ohne Strom/);
});
test('Spielstand: clean übersteht jeden Unsinn und ist stabil', () => {
  for (const x of [undefined, null, 'x', 7, [], {}, { serie: 'nein', bier: NaN, gestern: { serie: [{ id: 3 }, { id: 'a' }] }, gut: { weg: [1, -4, 'x', 2.5] }, hut: [{}, { ding: 'x', i: 4 }], rekord: 4 }]) { const a = clean(x); assert.deepEqual(clean(JSON.parse(JSON.stringify(a))), a); }
});
