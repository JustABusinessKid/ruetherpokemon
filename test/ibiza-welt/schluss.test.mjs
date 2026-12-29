// Ibiza-Welt: jemanden dazurufen, wer redet (redner.js) und Ladenschluss (weltlauf/schluss.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { WACHE } from '../../js/ibiza/bild/nachtwache.js';
import { HAUS, TRESEN_ZU, rest } from '../../js/ibiza/weltlauf/schluss.js';
import { stelle } from '../../js/ibiza/uhr.js';
import * as Rez from '../../js/ibiza/entdecken/rezeption.js';
import { hinweis } from '../../js/ibiza/zustand.js';
import { testWelt, ohneZufall, kleide } from './hilfe.mjs';

ohneZufall();
const { REG, ORTE } = K, AUS = ['personal', 'personal.lager', 'dach-lobby', 'lieferhof']; // eigene Regeln (entdecken/ecken.js)
function spiel(karte, x, y, zeit, { n = 1, ...opt } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ rng: () => 0.9, team: ['christian', 'ramona', 'viktor'], ...opt });
  T.v = T.view(karte, x, y, n); T.welt.stelle({ zeit, tag: 'di' });
  T.u = i => T.v.st.units[i]; T.zu = () => T.welt.stand.pakete.weltlauf.zu;
  T.sek = s => { for (let i = 0; i < s * 10; i++) { T.e.t += 100; T.welt.takt(100); } };
  T.bis = (zeit, max = 90) => { const um = K.minuten(zeit); for (let i = 0; i < max * 25 && T.welt.lage.min < um; i++) { T.e.t += 200; T.welt.takt(200); } };
  T.sagte = re => T.e.gesagt.some(t => re.test(t));
  T.punkt = id => { const P = REG.punkte.get(id); T.welt.tun({ rede: P.rede }, P); return T.welt.blatt; };
  T.nimm = re => { const i = T.welt.blatt.wahl.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Knopf ${re} fehlt: ${T.welt.blatt.wahl.map(o => o.text).join(' | ')}`); T.welt.waehle(i); };
  return T;
}

test('Rufen: Wer für eine Option fehlt, steht blass da; ein Tipp holt ihn, und dann geht sie', () => {
  const T = spiel('shop', 8, 9, '15:00', { n: 3 });
  T.welt.waehleWer(0); T.u(0).x = 5.5; T.u(0).y = 6.5; T.welt.takt(16);
  const V = REG.figuren.get('zimmer-verkauf'); T.welt.tun({ rede: V.rede }, V);
  const blass = () => T.welt.blatt.wahl.filter(o => o.ruf);
  assert.equal(blass().length, 1); assert.equal(blass()[0].ruf, 'ramona'); assert.match(blass()[0].klein, /\d+ m/);
  T.welt.waehle(T.welt.blatt.wahl.findIndex(o => o.ruf)); T.sek(10);
  assert.ok(T.welt.ich.ids.includes(1), 'Ramona steht beim Trupp'); assert.ok(!T.welt.ich.ids.includes(2), 'Viktor bleibt, wo er ist');
  assert.equal(blass().length, 0); assert.ok(T.welt.blatt.wahl.some(o => /Ramona/.test(o.text) && !o.aus));
  const P = spiel('out', 60, 60, '12:30', { n: 3 }); P.welt.versetze({ ort: 'pool-palace' }); P.sek(0.3); P.welt.waehleWer(1); P.welt.starteAkt('familie-treffen-liege'); P.sek(1); assert.ok(P.welt.akt);
  P.welt.waehleWer(0); P.welt.versetze({ ort: 'bossa' }); P.sek(0.5); P.welt.tun({ rede: [{ sagt: 'Ja?', wahl: [{ text: 'Vor', wenn: { team: 'ramona' }, sagt: 'ok' }] }] }); assert.match(P.welt.blatt.wahl[0].klein, /beschäftigt/); P.welt.waehle(0); P.sek(30);
  assert.ok(P.welt.ich.ids.includes(1) && P.welt.trupps.every(t => !t.akt && !t.pose), 'sie steht auf, die Liege ist frei'); assert.ok(!P.welt.ich.orte?.has('pool-palace'));
  const allein = spiel('shop', 5.5, 6.5, '15:00', { team: ['christian', 'viktor'] }); allein.welt.tun({ rede: V.rede }, V);
  assert.ok(!allein.welt.blatt.wahl.some(o => o.ruf || /Ramona/.test(o.text)), 'wer nicht mit ist, bleibt unsichtbar');
  const R = spiel('shop', 8, 9, '15:00', { n: 3 }); Rez.setze(R.welt.kontext(), 'ramona', 'dach-lobby'); R.sek(1); R.welt.waehleWer(0); R.welt.tun({ rede: V.rede }, V); assert.ok(!R.welt.blatt.wahl.some(o => o.ruf === 'ramona'), 'wer an der Rezeption sitzt, kommt nicht auf Zuruf');
  assert.equal(R.welt.kontext().stehen().length, 2, 'und zählt beim Verstecken nicht mit');
});

test('Redner: Der Würfel hängt daran, wer redet; man liest vorher und nachher warum, und die Figur fragt nach ihm', () => {
  const c = { kunst: 'handeln', basis: 0.4 }, p = team => K.chance(c, spiel('shop', 5.5, 6.5, '15:00', { team }).welt.kontext());
  assert.ok(p(['ramona']) > p(['viktor']) + 0.1 && p(['viktor']) > p(['christian']));
  assert.equal(p(['christian', 'ramona']), p(['ramona']), 'es redet, wer es am besten kann');
  const T = spiel('shop', 5.5, 6.5, '15:00', { rng: () => 0.01 }), V = { ...REG.figuren.get('zimmer-verkauf'), rede: [{ sagt: 'Ja bitte?', wahl: [{ text: 'Handeln', chance: c, gut: { sagt: 'Gut.' }, schlecht: { sagt: 'Nein.' } }] }] };
  T.welt.tun({ rede: V.rede }, V);
  assert.match(T.welt.blatt.wahl[0].klein, /Ramona handelt gut/);
  T.welt.waehle(0); assert.match(JSON.stringify([T.welt.blatt, T.e.gesagt.slice(-2)]), /Augenbraue/);
  assert.equal(T.welt.stand.merk['zimmer-verkauf'].redner, 'ramona');
  T.bis('16:10'); T.welt.tun({ rede: V.rede }, V); assert.match(T.welt.blatt.text, /Ramona/);
});

test('Ladenschluss: Jedes Haus und jeder Tresen, der schließt, sagt Bescheid; Zimmer und Lobbys nie', () => {
  for (const [id, O] of Object.entries(ORTE)) if (O.offen && O.map === id && !AUS.includes(id)) assert.ok(HAUS[id], `${id} schließt, ohne dass jemand etwas sagt`);
  for (const [H, h] of Object.entries(HAUS)) { assert.equal(ORTE[H].map, H); assert.ok(!h.wer || REG.figuren.has(h.wer), h.wer); for (const t of h.an) assert.ok(t.length <= 60, t); }
  for (const [o, [wer, t]] of Object.entries(TRESEN_ZU)) assert.ok(ORTE[o] && REG.figuren.has(wer) && t.length <= 60, o);
  assert.ok(!HAUS['zimmer-west'] && !HAUS['lobby-palace'] && !HAUS.savina);
  const k = spiel('nassau', 10.5, 12.5, '00:20').welt.kontext();
  assert.equal(rest('nassau', k), 10, 'um halb eins ist Schluss');
});

test('Ladenschluss im Spa: 20:45 und 20:55 Bescheid, um 21:00 in Straßensachen vor der Tür, ohne Strafe für das, was man tat', () => {
  const T = spiel('spa', 20.5, 25.5, '20:44'), s = T.welt.stand, P = s.pakete.zimmer;

  (P.spind.christian ||= {}).beine = 'zimmer-hose'; K.gib(s, 'zimmer-hose');
  T.bis('20:46'); assert.ok(T.sagte(/schließt um 21:00/)); T.bis('20:56'); assert.ok(T.sagte(/Letzter Aufruf/));
  assert.ok(K.aktivVon(s).includes('weltlauf-feierabend')); assert.equal(T.e.versetzt.length, 0);
  T.bis('21:01');
  assert.deepEqual(T.e.versetzt[0], { karte: 'out', x: 118, y: 42 }); assert.ok(T.sagte(/Tür auf/));
  assert.equal(Object.keys(P.spind).length, 0); assert.equal(K.als(s, 'christian', () => s.an.beine), 'zimmer-hose');
  assert.equal(s.merk['zimmer-empfang'].schluss, 1);
  // Bescheid gesagt, dann das Spiel zugemacht: Wer erst nach Schluss wieder öffnet, steht allein im Haus, bis ihn die Nachtwache findet, und gilt nicht als Sitzenbleiber
  const A = spiel('spa', 20.5, 25.5, '20:44'); A.bis('20:50'); assert.ok(A.zu().gewarnt); A.e.t += 60 * 5000; A.bis('21:55');
  assert.ok(A.sagte(/Hier ist geschlossen/) && !A.e.versetzt.length && A.welt.stand.ort); assert.ok(!A.welt.stand.merk['zimmer-empfang']?.schluss, 'kein Strich');
});

test('Aufschub: helfen, bitten und fertig essen; danach geht es trotzdem hinaus', () => {
  const T = spiel('la-sal', 15.5, 25.5, '21:20', { rng: () => 0.01 }), O = K.mitAnhang(REG.figuren.get('gastro-ober')); T.bis('21:21');
  T.welt.tun({ rede: O.rede }, O); T.nimm(/Stühle hochstellen/); T.sek(3); assert.equal(T.zu().hilfe, 1);
  T.welt.zu(); T.welt.tun({ rede: O.rede }, O); T.nimm(/zehn Minuten/); T.welt.zu();
  T.bis('21:38'); assert.equal(T.e.versetzt.length, 0, 'zehn Minuten Aufschub gelten');
  T.bis('21:42'); assert.equal(T.e.versetzt.length, 1); assert.ok(!T.welt.stand.merk['gastro-ober']?.schluss, 'wer hilft, wird nicht gemerkt');
  const E = spiel('la-sal', 15.5, 25.5, '21:28'); kleide(E, 'zimmer-hose'); E.welt.stand.pakete.gastro.teller = ['gastro-salat']; E.welt.tun({ aktivitaet: 'gastro-essen-la-sal' });
  assert.ok(E.welt.akt); let drin = 0; for (let i = 0; i < 4000 && !E.e.versetzt.length; i++) { E.e.t += 200; E.welt.takt(200); if (E.welt.akt && E.welt.lage.min >= 1291) drin++; }
  assert.ok(drin && E.sagte(/aufgegessen/), 'bezahltes Essen wird aufgegessen'); assert.ok(!E.welt.akt && E.welt.lage.min > 1291 && E.e.versetzt.length === 1);
});

const wache = (T, id = WACHE) => { const W = T.welt.figuren; return F.stand(W, F.figur(W, id), T.welt.lage); };
test('Verstecken: Wer rechtzeitig hockt, bleibt allein im Haus; die Nachtwache findet, wer herumsteht', () => {
  const start = rng => { const T = spiel('kids', 11.5, 6.5, '19:05', { rng }); T.bis('19:06'); T.punkt('weltlauf-versteck-kids'); T.nimm(/bleiben, bis alle weg/); T.welt.zu(); T.bis('19:20'); return T; };
  const T = start(() => 0.5); assert.equal(T.e.versetzt.length, 0); assert.ok(T.zu().versteckt && T.zu().seit);
  T.bis('19:33'); assert.ok(T.sagte(/Schritte/)); T.bis('19:36'); const w = wache(T); assert.equal(w?.karte, 'kids', 'er kommt wirklich herein'); T.bis('19:48'); assert.ok(T.sagte(/wandert vorbei/)); assert.notEqual(wache(T)?.karte, 'kids', 'und geht wieder'); assert.equal(T.e.versetzt.length, 0);
  T.punkt('weltlauf-versteck-kids'); T.nimm(/Leise hinaus/); assert.equal(T.e.versetzt.length, 1);
  const A = start(() => 0.5); A.u(0).x = 20.5; A.u(0).y = 9.5; for (let i = 0; i < 900 && A.welt.blatt?.art !== 'rede'; i++) A.sek(0.2);
  assert.match(A.welt.blatt?.text || '', /Taschenlampe/); assert.ok(A.welt.blatt.wahl.some(o => /eingeschlafen/.test(o.text) && o.klein));
  A.nimm(/Wir gehen/); assert.equal(A.e.versetzt.length, 1);
  assert.deepEqual(REG.pakete.get('weltlauf').clean({ zu: { ort: 'gibtsnicht' } }).zu, null);
});

test('Ladenschluss im Zusammenspiel: Schlafende wachen auf, Bestelltes kommt noch, ein Stand von gestern zählt nicht, kein Satz wiederholt seinen Namen', () => {
  const S = spiel('spa', 20.5, 25.5, '20:39', { rng: () => 0.5 }); S.welt.tun({ wirkung: { 'zimmer-muede': 95 } }); S.welt.tun({ aktivitaet: 'zimmer-ruhen' });
  S.bis('20:59'); assert.ok(S.welt.akt?.nick, 'eingenickt'); S.bis('21:02'); assert.equal(S.e.versetzt.length, 1);
  assert.ok(S.sagte(/Wieder wach/) && !K.aktivVon(S.welt.stand).includes('zimmer-eingenickt'), 'draußen schläft keiner mehr');
  const B = spiel('portofino', 0, 0, '16:29'), Ka = REG.karten.get('gastro-portofino'), R = ORTE[Ka.ort].rect; kleide(B, 'zimmer-hose'); B.u(0).x = R[0] + 1.5; B.u(0).y = R[1] + 1.5;
  B.welt.oeffneKarte(Ka.id); B.welt.bestelle(B.welt.blatt.posten.find(q => !q.aus).id); assert.ok(B.welt.warte.bis > B.welt.lage.ms + K.MIN_MS, 'kommt erst nach Schluss');
  const satt = B.welt.stand.werte.satt; B.bis('16:45'); assert.ok(B.sagte(/bestellt ist, kommt noch/) && B.welt.stand.werte.satt > satt, 'die letzte Bestellung wird serviert'); assert.ok(B.e.versetzt.length, 'und dann geht es hinaus');
  const G = spiel('spa', 20.5, 25.5, '20:47'); G.bis('20:48'); Object.assign(G.zu(), { um: G.zu().um - 1140, stufe: 2, hilfe: 1 }); G.bis('20:50'); assert.deepEqual([G.zu().hilfe, G.zu().stufe], [0, 1], 'Hilfe von gestern gilt heute nicht');
  const E = K.mitAnhang(REG.figuren.get('zimmer-empfang')), O = spiel('spa', 20.5, 25.5, '20:43'); O.welt.tun({ rede: E.rede }, E); assert.ok(!O.welt.blatt.wahl.some(o => /zehn Minuten/.test(o.text))); O.bis('20:46'); assert.match(O.welt.blatt.wahl[0].text, /Handtücher zählen/, 'im offenen Gespräch steht es sofort, und zwar oben');
  const V = REG.punkte.get('weltlauf-versteck-la-sal').wenn; assert.ok(!K.gilt(V, spiel('la-sal', 20.5, 14.5, '10:20').welt.kontext()), 'nach dem Frühstück kommt keine Nachtwache'); assert.ok(K.gilt(V, spiel('la-sal', 20.5, 14.5, '21:20').welt.kontext()));
  for (const id of REG.zustaende.keys()) { const [n, s] = hinweis(id).split(': '); assert.ok(!s?.startsWith(n), hinweis(id)); }
});

test('Einsteigen bei Nacht: In jedem Haus ist man drin, bis der Nachtwächter sichtbar hereinkommt und einen wirklich sieht; keiner fliegt von Geisterhand hinaus', () => {
  for (const H of Object.keys(HAUS)) {
    const O = ORTE[H].rect, T = spiel(H, Math.floor((O[0] + O[2]) / 2), Math.floor((O[1] + O[3]) / 2), '02:00', { rng: () => 0.5 }), G = T.welt.figuren.N.G[H], [fx, fy] = F.naheFrei(G, T.u(0).x, T.u(0).y, 12); T.u(0).x = fx + 0.5; T.u(0).y = fy + 0.5; T.sek(1);
    assert.ok(T.sagte(/Hier ist geschlossen/), H); T.bis('02:07'); assert.equal(T.e.versetzt.length, 0, `${H}: hinausgeworfen, bevor jemand da war`); assert.ok(T.sagte(/Schlüsselbund/), H);
    let da = 0; for (let i = 0; i < 900 && T.welt.blatt?.art !== 'rede' && !T.sagte(/wandert vorbei/); i++) { T.sek(0.2); if (wache(T)?.karte === H) da++; assert.equal(T.e.versetzt.length, 0, `${H}: hinausgeworfen, ohne ertappt zu sein`); }
    assert.ok(da > 5, `${H}: Man sieht ihn ${da} Bilder lang`); assert.equal(T.welt.blatt?.art, 'rede', `${H}: Wer mitten im Raum steht, wird gefunden`); assert.match(T.welt.blatt.text, /Taschenlampe/);
    T.sek(4); const w = wache(T); assert.ok(w.karte === H && Math.hypot(w.x - T.u(0).x, w.y - T.u(0).y) < 5, `${H}: Er steht bei der Gruppe`);
    T.nimm(/Wir gehen/); assert.equal(T.e.versetzt.length, 1, H);
  }
});
test('Einsteigen bei Nacht: Im Versteck findet er keinen, die Runden kommen wieder, und wenn das Haus öffnet, ist man einfach Gast', () => {
  const T = spiel('kongress', 1, 4, '02:00', { rng: () => 0.5 }); T.bis('02:25'); assert.ok(T.sagte(/wandert vorbei/)); assert.equal(T.e.versetzt.length, 0); assert.ok(!T.zu().erwischt);
  T.punkt('weltlauf-versteck-kongress'); assert.match(T.welt.blatt.text, /Nachtwache in \d+ Minuten/); T.welt.zu(); T.e.gesagt.length = 0; T.bis('02:45'); assert.ok(T.sagte(/Schlüsselbund/) && T.sagte(/wandert vorbei/), 'nach zwanzig Minuten kommt er wieder');
  assert.ok(K.aktivVon(T.welt.stand).includes('weltlauf-nachtsimhaus') && !K.aktivVon(T.welt.stand).includes('weltlauf-feierabend'));
  const G = spiel('spa', 32, 5, '02:00', { rng: () => 0.5 }); G.sek(1); assert.ok(G.zu().ein); G.welt.stelle({ zeit: '11:00', tag: 'mi' }); G.sek(6); assert.equal(G.zu(), null); assert.equal(G.e.versetzt.length, 0);
  const B = spiel('kids', 20, 9, '02:00', { rng: () => 0.5 }); (B.welt.stand.merk[WACHE] ||= {}).bier = 1; for (let i = 0; i < 900 && B.welt.blatt?.art !== 'rede'; i++) B.sek(0.2); B.nimm(/Dosenbier neulich/); B.welt.zu(); B.sek(20); assert.equal(B.e.versetzt.length, 0, 'wer ihm ein Bier gegeben hat, darf einmal bleiben');
});
test('Einsteigen in Dienstkleidung: Den Kittel und die Rollenkleidung hält jeder für Personal', () => {
  for (const d of ['zimmer-kittel', 'rollen-arzt', 'nachts-muetze']) {
    const T = spiel('kids', 20, 9, '02:06', { rng: () => 0.5, team: ['ramona'] }); kleide(T, d); let da = 0;
    for (let i = 0; i < 300; i++) { T.sek(0.2); if (wache(T)?.karte === 'kids') da++; } assert.ok(da > 5 && T.welt.blatt?.art !== 'rede' && !T.zu().erwischt, d);
  }
});
test('Einsteigen am Tag: Zwischen den Mahlzeiten schickt einen nur hinaus, wer vom Haus wirklich da ist', () => {
  const T = spiel('la-sal', 15, 20, '11:00', { rng: () => 0.5 }); T.sek(1); assert.ok(T.sagte(/gerade geschlossen/) && !T.sagte(/Nachtwache/));
  for (let i = 0; i < 900 && T.welt.blatt?.art !== 'rede' && !T.sagte(/fällt wieder zu/); i++) { T.sek(0.2); assert.equal(T.e.versetzt.length, 0); }
  if (T.welt.blatt?.art === 'rede') { assert.match(T.welt.blatt.text, /Hier ist geschlossen/); T.nimm(/Wir gehen/); assert.equal(T.e.versetzt.length, 1); }
});
