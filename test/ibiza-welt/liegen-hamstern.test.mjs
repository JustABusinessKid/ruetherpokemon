// Ibiza-Welt, Paket „liegen“, Punkt 28: Hildegard hamstert, durch die Laufzeit gespielt. Personal und Hildegard sind Testfiguren mit den
// Kennungen und Tags von gaeste und familie (dort noch Stubs); sie stehen nur in dieser Datei.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle, setWetter } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { STATIONEN, GROESSE, frei, platz, soll, stufeH, altern, last } from '../../js/ibiza/liegen/hamstern.js';
import { testWelt } from './hilfe.mjs';

const { REG } = K;
REG.figuren.clear();
for (const f of [
  // Der Kellner dreht seine Runde: Lobby, La Sal, Pool. Die Putzkolonne geht vormittags durch den Flur von Flügel 3000 und ist mittags weg.
  { id: 'gaeste-kellner', name: 'Kellner', tags: ['personal', 'kellner'], look: { hemd: '#28282F', hand: 'tablett' }, tag: [{ von: '05:30', weg: true }, { von: '07:00', runde: ['la-sal.zugang', 'lobby-palace.lounge', 'pool-palace'], takt: 20 }, { von: '12:00', weg: true }] },
  { id: 'gaeste-putzkolonne', name: 'Putzkolonne', tags: ['personal', 'putzkolonne'], look: { hemd: '#9fd0ea', hand: 'besen' }, tag: [{ von: '05:30', weg: true }, { von: '08:00', ort: 'wing-3000.halle' }, { von: '09:00', weg: true }] },
  { id: 'familie-hildegard', name: 'Hildegard', gesicht: 'hildegard', tags: ['familie'], tag: [{ von: '05:30', ort: 'la-sal.tische-west', platz: 'sitz' }] },
]) REG.figuren.set(f.id, { ...f, paket: 'familie' });
REG.stand++;

const welt = (x = {}, karte = 'la-sal', px = 11.5, py = 20.5) => { stelle({ versatz: 0 }); setWetter('schoen'); const T = testWelt({ rng: () => 0.1, ...x }); T.v = T.view(karte, px, py); T.welt.stelle({ zeit: '09:30' }); T.welt.takt(16); return T; };
const vor = (T, min) => { for (let i = 0; i < min; i++) T.vor(1); };
const lauf = (T, sek) => { for (let i = 0; i < sek * 5; i++) { T.e.t += 200; T.welt.takt(200); } };
const S = T => T.welt.stand, P = T => S(T).pakete.liegen, gesagt = T => T.e.gesagt.join('\n'), buch = T => S(T).buch.map(b => b.text).join('\n'), zu = T => { if (T.welt.blatt) T.welt.zu(); };
const opt = (T, re) => T.welt.blatt.wahl.find(o => re.test(o.text));
const waehle = (T, re) => { const o = opt(T, re); assert.ok(o, `${re} fehlt in: ${T.welt.blatt?.wahl.map(q => q.text).join(' | ')}`); assert.ok(!o.aus, `${o.text}: ${o.grund}`); T.welt.waehle(T.welt.blatt.wahl.indexOf(o)); return T.welt.blatt?.text || ''; };
const punkt = (T, id) => { zu(T); T.welt.takt(1100); const b = T.welt.punkt(id); assert.equal(b?.art, 'rede', id); return b; };
const geh = (T, karte, x, y) => { T.v.ebene.verlaesst(); T.v = T.view(karte, x, y); T.welt.takt(300); };
const heim = T => geh(T, 'wing-3000', 3.5, 20.5);
const hatD = (T, d) => K.hat(S(T), `liegen-${d}`);

test('Auftrag je Mahlzeit: Hildegard sagt an, was sie will; nicht geliefert hat Folgen, abends kommt ein neuer', () => {
  const T = welt(); vor(T, 1);
  assert.deepEqual([P(T).auf.mahl, P(T).auf.ok], ['frueh', false]); assert.deepEqual(soll(T.welt.kontext(), 'frueh'), { 'liegen-broetchen': 3 }); assert.match(buch(T), /Hildegards Auftrag zum Frühstück: 3 Brötchen/);
  const ruf = S(T).ruf.familie || 0;
  T.welt.stelle({ zeit: '19:00' }); vor(T, 1); assert.equal(P(T).auf.mahl, 'abend'); assert.equal(S(T).ruf.familie, ruf - 1); assert.equal(S(T).merk['familie-hildegard'].verpasst, 1); assert.match(gesagt(T), /trocken Zwieback/);
  const A = welt(); A.welt.stelle({ zeit: '06:50' }); A.e.gesagt.length = 0; vor(A, 12); assert.match(gesagt(A), /Junge! 3 Brötchen aufs Zimmer/, 'Ansage zur Essenszeit');
  A.welt.sprich('familie-hildegard'); waehle(A, /Was soll aufs Zimmer/); assert.match(waehle(A, /Was soll ich holen/), /3 Brötchen/);
});

test('Einstecken: wie viel passt, hängt an Kleidung und Tasche; voll ist voll', () => {
  const T = welt(), k = () => T.welt.kontext(); K.nimm(S(T), 'handtuch', 1); const nackt = platz(k()); assert.equal(nackt, 3, 'Hände und Badehose');
  for (const [d, p, tags] of [['zimmer-hose', 'beine', ['lange-hose']], ['zimmer-hemd-t', 'oben', []], ['zimmer-strohhut', 'kopf', []]]) { if (!REG.dinge.has(d)) REG.dinge.set(d, { id: d, name: d, platz: p, tags }); K.gib(S(T), d, 1); const alt = platz(k()); K.trage(S(T), d); assert.ok(platz(k()) > alt, d); }
  assert.equal(platz(k()), 2 + 4 + 3 + 2); K.gib(S(T), 'handtuch', 1); assert.equal(platz(k()), 14); K.gib(S(T), 'liegen-beutel'); assert.equal(platz(k()), 20);
  const N = welt(); K.nimm(S(N), 'handtuch', 1); punkt(N, 'liegen-brotkorb'); assert.match(N.welt.blatt.text, /Brotkorb.*Platz: noch 3 von 3/); waehle(N, /Brötchen einstecken/); assert.equal(hatD(N, 'broetchen'), 1); assert.ok(opt(N, /Brötchen einstecken/).aus, 'ein zweites passt nicht'); waehle(N, /Butter/); assert.equal(frei(N.welt.kontext()), 0);
  punkt(N, 'liegen-brotwagen'); waehle(N, /Papiertüte/); assert.ok(platz(N.welt.kontext()) === 11 && opt(N, /Papiertüte/).aus);
});

test('Jede Station hat zu den Essenszeiten ihre Ware; was Hildegard noch nicht will, ist gesperrt; danach ist das Buffet zu', () => {
  for (const s of STATIONEN) {
    const raum = s.ort.split('.')[0], T = welt({}, raum); const p = REG.punkte.get(s.id); T.v.u.x = p.at[0]; T.v.u.y = p.at[1]; K.gib(S(T), 'liegen-handtasche', 1); K.trage(S(T), 'liegen-handtasche'); K.gib(S(T), 'liegen-thermoskanne', 1);
    for (const g of s.griffe) {
      S(T).flags['liegen-h-stufe'] = 1; punkt(T, s.id); if (g.ab) assert.ok(T.welt.blatt.wahl.find(o => o.text === g.text).aus, `${g.ding} erst ab Stufe ${g.ab}`);
      S(T).flags['liegen-h-stufe'] = 5; punkt(T, s.id); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => o.text === g.text)); assert.equal(K.hat(S(T), g.ding), 1, `${s.id}: ${g.ding}`);
    }
    T.welt.stelle({ zeit: '15:00' }); zu(T); T.welt.takt(1100); assert.equal(T.welt.punkt(s.id), null, `${s.id}: nachmittags zu`);
  }
  assert.equal(new Set(STATIONEN.flatMap(s => s.griffe.map(g => g.ding))).size, 7);
});

test('Erwischt am Buffet: drei Verwarnungen, danach Aufsicht; steht ein Kellner daneben, geht es öfter schief', () => {
  const T = welt({ rng: () => 0.97 }); for (let i = 0; i < 3; i++) { punkt(T, 'liegen-brotkorb'); waehle(T, /Brötchen einstecken/); }
  assert.ok(!hatD(T, 'broetchen') && S(T).flags['liegen-verwarnung'] === 3 && S(T).zaehler.daneben === 3); assert.match(gesagt(T), /Dritte Verwarnung/); assert.ok(S(T).zust['liegen-unter-aufsicht'] > 0 && S(T).merk['familie-hildegard'].verwarnt === 1);
  T.welt.tun({ wirkung: { schlafe: true } }); assert.equal(S(T).flags['liegen-verwarnung'], 2, 'je Nacht verblasst eine');
  const nah = weit => { const W = welt({ rng: () => 0.6 }); const k = W.welt.kontext({ nahe: () => (weit ? null : { id: 'gaeste-kellner', name: 'Kellner', tags: ['kellner'] }) }); const p = { ...REG.punkte.get('liegen-brotkorb') }; const n = K.rede(p, k); K.waehle(n, 0, k); return hatD(W, 'broetchen'); };
  assert.equal(nah(true), 1); assert.equal(nah(false), 0, 'derselbe Wurf, nur steht jemand daneben');
});

test('Schmuggeln gelingt oder scheitert je nach Runde des Personals', () => {
  const los = (zeit, umweg = null) => { const T = welt(); T.welt.stelle({ zeit, gib: { 'liegen-broetchen': 3 } }); const p = F.figur(T.welt.figuren, 'gaeste-kellner'), wo = () => F.stand(T.welt.figuren, p, T.welt.lage); T.welt.tun({ aktivitaet: 'liegen-schmuggeln' }); assert.equal(T.welt.akt?.form, 'weg'); if (umweg) umweg(T, wo); return T; };
  // 08:20: Der Weg führt am Eingang des Flügels vorbei, dort wischt gerade die Putzkolonne
  const A = los('08:20'); geh(A, 'lobby-palace', 20, 24); assert.ok(A.welt.akt, 'durch die Lobby'); const fl = F.stand(A.welt.figuren, F.figur(A.welt.figuren, 'gaeste-putzkolonne'), A.welt.lage); geh(A, 'wing-3000', fl.x + 1, fl.y); lauf(A, 1);
  assert.ok(!A.welt.akt && S(A).zaehler['liegen-gestellt'] === 1 && S(A).merk['gaeste-putzkolonne'].brot === 1, 'gestellt'); assert.match(gesagt(A), /stellt sich in den Weg/); assert.equal(hatD(A, 'broetchen'), 3, 'noch nicht verloren: jetzt muss man reden');
  // 09:20: dieselbe Stelle, die Putzkolonne ist durch
  const B = los('09:20'); geh(B, 'lobby-palace', 20, 24); geh(B, 'wing-3000', fl.x + 1, fl.y); lauf(B, 1); assert.ok(B.welt.akt, 'niemand da'); heim(B); lauf(B, 1);
  assert.ok(!B.welt.akt && !hatD(B, 'broetchen') && P(B).auf.ok && S(B).zaehler['liegen-lauf'] === 1 && S(B).flags['liegen-lager'] === 3, 'geliefert'); assert.ok(S(B).alben['liegen-hamster']['liegen-h-lauf'] != null && S(B).alben['liegen-hamster']['liegen-h-erste'] != null);
  assert.match(gesagt(B), /keiner hat dich gesehen/); assert.ok(B.e.sats === 5350 && S(B).ruf.familie >= 1);
  // Der Kellner auf seiner Runde: im selben Raum gestellt, zwanzig Minuten später ist derselbe Raum frei
  const gleich = zeit => { const T = los(zeit); const w = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gaeste-kellner'), T.welt.lage); return [T, w]; }, orte = ['07:10', '07:30', '07:50'].map(z => { const [, w] = gleich(z); return w?.karte; });
  assert.ok(new Set(orte).size >= 2, `der Kellner ist unterwegs: ${orte}`);
  const da = ['07:10', '07:30', '07:50'].find((z, i) => orte[i] === 'la-sal'), weg = ['07:10', '07:30', '07:50'].find((z, i) => orte[i] !== 'la-sal'); const [, w] = gleich(da);
  const C = los(da); C.v.u.x = w.x + 1; C.v.u.y = w.y; lauf(C, 1); assert.ok(!C.welt.akt); const D = los(weg); D.v.u.x = w.x + 1; D.v.u.y = w.y; lauf(D, 1); assert.ok(D.welt.akt, 'gleiche Stelle, andere Zeit');
});

test('Tüte und Kuchen: mehr Platz, aber auffälliger (größerer Umkreis, langsamer)', () => {
  const A = ['liegen-schmuggeln', 'liegen-schmuggeln-tuete', 'liegen-schmuggeln-kuchen'].map(id => REG.aktivitaeten.get(id)); assert.ok(A[0].r < A[1].r && A[1].r < A[2].r && A[0].tempo > A[1].tempo && A[1].tempo > A[2].tempo);
  for (const [d, akt] of [['tuete', 'liegen-schmuggeln-tuete'], ['kuchen', 'liegen-schmuggeln-kuchen']]) { const T = welt(); T.welt.stelle({ zeit: '09:20', gib: { 'liegen-broetchen': 1, [`liegen-${d}`]: 1 } }); punkt(T, 'liegen-brotkorb'); waehle(T, /Ab aufs Zimmer/); assert.equal(T.welt.akt.id, akt); heim(T); lauf(T, 1); assert.ok(!hatD(T, d), 'angekommen'); }
});

test('Gestellt: jede Ausrede ist ein Würfel mit Folgen; Trinkgeld hilft immer; zurückgeben kostet nichts', () => {
  const stell = (rng, gib = { 'liegen-broetchen': 3 }) => { const T = welt({ rng: () => rng }); T.welt.stelle({ zeit: '08:20', gib }); const fl = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gaeste-putzkolonne'), T.welt.lage); geh(T, 'wing-3000', fl.x, fl.y - 2); lauf(T, 5); assert.equal(T.welt.blatt?.art, 'rede', 'die Wache stellt einen'); assert.match(T.welt.blatt.text, /Paragraf sieben/); return T; };
  for (const re of [/Katzen/, /Mutter/, /Welche/]) {
    const G = stell(0.05); waehle(G, re); zu(G); assert.ok(hatD(G, 'broetchen') === 3 && S(G).alben['liegen-hamster']['liegen-h-ausrede'] != null, `${re} klappt`); lauf(G, 50); assert.ok(!G.welt.blatt, 'durchgewinkt');
    const B = stell(0.95); waehle(B, re); zu(B); assert.ok(!hatD(B, 'broetchen') && S(B).flags['liegen-verwarnung'] === 1 && S(B).merk['familie-hildegard'].erwischt === 1 && S(B).ruf.familie <= -1, `${re} geht schief`); assert.match(gesagt(B), /Dein Vater hat sich nie erwischen lassen/); assert.equal(S(B).ruf.personal || 0, /Welche/.test(String(re)) ? -2 : 0);
  }
  const T = stell(0.95); waehle(T, /Trinkgeld/); zu(T); assert.ok(hatD(T, 'broetchen') === 3 && T.e.sats === 4700);
  const Z = stell(0.95); waehle(Z, /zurückgeben/); zu(Z); assert.ok(!hatD(Z, 'broetchen') && !S(Z).flags['liegen-verwarnung']);
  const K1 = stell(0.95, { 'liegen-kanne-voll': 1, 'liegen-broetchen': 1 }); waehle(K1, /Welche/); zu(K1); assert.equal(hatD(K1, 'thermoskanne'), 1, 'die Kanne bleibt Hildegards');
  const E = welt(); E.welt.stelle({ zeit: '08:20', gib: { 'liegen-broetchen': 1 } }); const fl = F.stand(E.welt.figuren, F.figur(E.welt.figuren, 'gaeste-putzkolonne'), E.welt.lage); geh(E, 'wing-3000', fl.x, fl.y - 2); lauf(E, 5); assert.ok(!E.welt.blatt, 'ein einzelnes Brötchen ist ein Snack');
});

test('Das Lager wächst sichtbar, wird alt und spricht sich herum; Trinkgeld auf dem Kissen hilft', () => {
  const T = welt({}, 'wing-3000', 3.5, 20.5), bild = () => { T.welt.takt(1100); return [0, 1, 2, 3].filter(i => { zu(T); return T.welt.punkt(`liegen-lager-${i}`); }); };
  assert.deepEqual(bild(), [0]); const rein = n => { K.gib(S(T), 'liegen-broetchen', n); punkt(T, `liegen-lager-${bild()[0]}`); waehle(T, /Einlagern/); zu(T); };
  rein(3); assert.deepEqual(bild(), [1]); punkt(T, 'liegen-lager-1'); assert.match(T.welt.blatt.text, /3 Brötchen/); rein(6); assert.deepEqual(bild(), [2]); rein(6); rein(6); assert.deepEqual(bild(), [3]); assert.ok(K.gilt(REG.punkte.get('liegen-lager-minibar').wenn, T.welt.kontext()), 'auch auf der Minibar'); assert.ok(S(T).alben['liegen-hamster']['liegen-h-dutzend'] != null); rein(6); rein(6); assert.ok(K.gilt(REG.punkte.get('liegen-lager-balkon').wenn, T.welt.kontext()), 'und auf dem Balkon');
  punkt(T, 'liegen-lager-3'); waehle(T, /herausnehmen/); zu(T); assert.ok(hatD(T, 'broetchen') === 1 && S(T).flags['liegen-lager'] === 32);
  assert.ok(T.welt.stand.flags['liegen-lager'] >= 12 && REG.sprueche.filter(r => r.paket === 'liegen' && r.wer === 'ramona' && K.gilt(r.wenn, T.welt.kontext())).length === 1, 'Ramona sagt etwas dazu');
  for (let i = 0; i < 3; i++) T.welt.tun({ wirkung: { schlafe: true } });
  assert.ok(!S(T).flags['liegen-lager'], 'nach drei Nächten verdorben'); assert.match(gesagt(T), /Verderben lassen/); assert.match(buch(T), /Mit Handschuhen/); assert.ok(S(T).ruf.personal < 0);
  const G = welt({}, 'wing-3000', 3.5, 20.5); K.gib(S(G), 'liegen-obst', 4); punkt(G, 'liegen-lager-0'); waehle(G, /Einlagern/); zu(G); for (let i = 0; i < 2; i++) { punkt(G, 'liegen-lager-1'); waehle(G, /Kopfkissen/); zu(G); G.welt.tun({ wirkung: { schlafe: true } }); } assert.match(gesagt(G), /diskret entsorgt/); assert.ok(!(S(G).ruf.personal < 0));
  // Butter und Aufschnitt: nur sechs Stück passen in die Minibar, der Rest überlebt die Nacht nicht
  const M = welt(), k = M.welt.kontext(); P(M).lager = [['liegen-butter', 8, k.l.tag - 1]]; altern(k); assert.deepEqual(P(M).lager, [['liegen-butter', 6, k.l.tag - 1]]);
});

test('Hildegards Wünsche steigen über die Urlaubstage bis zum ganzen Kuchen; am Ende steht das Zimmerbuffet', () => {
  const T = welt({}, 'wing-3000', 3.5, 20.5), liefere = mahl => { const w = soll(T.welt.kontext(), mahl); for (const [d, n] of Object.entries(w)) K.gib(S(T), d, n); if (w['liegen-kanne-voll']) K.nimm(S(T), 'liegen-thermoskanne', 1); punkt(T, `liegen-lager-${[3, 2, 1, 0].find(i => K.gilt(REG.punkte.get(`liegen-lager-${i}`).wenn, T.welt.kontext()))}`); waehle(T, /Einlagern/); zu(T); };
  const wuensche = [];
  for (let tag = 1; tag <= 5; tag++) {
    T.welt.stelle({ zeit: '09:00' }); vor(T, 1); assert.equal(stufeH(T.welt.kontext()), tag); wuensche.push(Object.keys(soll(T.welt.kontext(), 'frueh')).length + Object.keys(soll(T.welt.kontext(), 'abend')).length);
    liefere('frueh'); assert.ok(P(T).auf.ok, `Tag ${tag}: Frühstück`); T.welt.stelle({ zeit: '19:00' }); vor(T, 1); liefere('abend'); assert.ok(P(T).auf.ok, `Tag ${tag}: Abendessen`);
    if (tag < 5) T.welt.tun({ wirkung: { schlafe: true } });
  }
  assert.ok(wuensche.every((n, i) => !i || n >= wuensche[i - 1]) && wuensche[4] > wuensche[0] + 3, `${wuensche}`); assert.match(buch(T), /ganzer Kuchen/); assert.ok(hatD(T, 'thermoskanne') >= 0 && S(T).alben['liegen-hamster']['liegen-h-kuchen'] != null && S(T).alben['liegen-hamster']['liegen-h-kanne'] != null);
  assert.ok(S(T).flags['liegen-h-finale']); punkt(T, 'liegen-lager-3'); assert.match(T.welt.blatt.text, /Viertel vor sechs. Bei uns/); const satt = S(T).werte.satt; waehle(T, /Zimmerbuffet/); zu(T);
  assert.ok(S(T).werte.satt > satt && S(T).alben['liegen-hamster']['liegen-h-buffet'] != null && !S(T).flags['liegen-h-finale']); assert.match(buch(T), /Zimmerbuffet in 3102/); assert.equal(S(T).merk['familie-hildegard'].lieferung, 10);
  punkt(T, `liegen-lager-${[3, 2, 1, 0].find(i => K.gilt(REG.punkte.get(`liegen-lager-${i}`).wenn, T.welt.kontext()))}`); assert.ok(!opt(T, /Zimmerbuffet/), 'erst nach dem nächsten Kuchen wieder');
});

test('Stromausfall und Feueralarm lenken ab: Sichtweite schrumpft, einstecken klappt eher', () => {
  for (const id of ['weltlauf-stromausfall', 'weltlauf-feueralarm']) {
    const alt = REG.ereignisse.get(id); REG.ereignisse.set(id, { id, name: id, um: '09:40', dauer: 30, paket: 'weltlauf' }); REG.stand++;
    const griff = zeit => { const T = welt({ rng: () => 0.9 }); T.welt.stelle({ zeit }); T.welt.takt(16); punkt(T, 'liegen-brotkorb'); waehle(T, /Brötchen einstecken/); return [K.blickVon(S(T)), hatD(T, 'broetchen')]; };
    assert.deepEqual(griff('09:20'), [1, 0]); assert.deepEqual(griff('09:50'), [0.35, 1]);
    if (alt) REG.ereignisse.set(id, alt); else REG.ereignisse.delete(id); REG.stand++;
  }
});

test('Herausnehmen und wieder hineinlegen erfüllt keinen Auftrag', () => {
  const T = welt({}, 'wing-3000', 3.5, 20.5); vor(T, 1); K.gib(S(T), 'liegen-broetchen', 2); punkt(T, 'liegen-lager-0'); waehle(T, /Einlagern/); for (let i = 0; i < 4; i++) { waehle(T, /herausnehmen/); waehle(T, /Einlagern/); }
  assert.ok(!P(T).auf.ok && P(T).auf.ist['liegen-broetchen'] === 2);
});

test('Telefon, Taschen zeigen, warmes Brötchen, Handtasche: Hildegard merkt sich alles; die Sammlung wird voll', () => {
  const T = welt({}, 'wing-3000', 3.5, 20.5); S(T).flags['liegen-h-stufe'] = 4; punkt(T, 'liegen-lager-0'); waehle(T, /anrufen/); if (T.welt.blatt.dann) T.welt.weiter(); assert.equal(T.welt.blatt.gesicht, 'hildegard'); waehle(T, /Thermoskanne/); assert.equal(hatD(T, 'thermoskanne'), 1);
  zu(T); punkt(T, 'liegen-lager-0'); waehle(T, /anrufen/); if (T.welt.blatt.dann) T.welt.weiter(); assert.match(waehle(T, /Wie stehe ich/), /0 Lieferungen/); zu(T); punkt(T, 'liegen-lager-0'); waehle(T, /anrufen/); if (T.welt.blatt.dann) T.welt.weiter(); const r = S(T).ruf.familie || 0; waehle(T, /nicht mehr/); assert.equal(S(T).ruf.familie, r - 1);
  const W = welt(); W.v.u.x = 18.5; W.v.u.y = 5.5; punkt(W, 'liegen-brotwagen'); waehle(W, /Warmes/); zu(W); W.welt.sprich('familie-hildegard'); waehle(W, /Was soll aufs Zimmer/); waehle(W, /Taschen zeigen/); zu(W); W.welt.takt(16); assert.ok(K.aktivVon(S(W)).includes('liegen-gerade') && S(W).ruf.familie === 1);
  heim(W); punkt(W, 'liegen-lager-0'); waehle(W, /Einlagern/); assert.ok(S(W).alben['liegen-hamster']['liegen-h-warm'] != null);
  const k = W.welt.kontext(); for (const e of REG.sammlungen.get('liegen-hamster').eintraege) K.sammle(S(W), 'liegen-hamster', e.id, k); assert.ok(hatD(W, 'beutel') === 1 && K.traegt(S(W), 'liegen-handtasche'));
  for (const d of Object.keys(GROESSE)) { K.gib(S(W), d, 1); const n = K.hat(S(W), d), a = JSON.stringify(S(W).werte); S(W).werte.satt = 10; S(W).werte.kater = 50; W.welt.benutze(d); assert.ok(K.hat(S(W), d) === n - 1 && JSON.stringify(S(W).werte) !== a, `${d} lässt sich essen`); }
  assert.equal(last(S(W)), 0);
});
