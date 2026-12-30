// Paket „jahreszeit“: das Rad im Büro, die Öffnungszeit im Rechenkern, das Mitmachen am Verteilerplatz, Schulklassen, Laternenzug, Halloween, Bildschicht
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REG } from '../../js/park/index.js';
import { park, setSimulation } from '../../js/park/simwelt.js';
import { J, JAHR, FLAGGE, jahr, ereignis, NAECHSTE, DABEI } from '../../js/park/jahreszeit/jahr.js';
import { fakeG, KARTEN } from './hilfe.mjs';
import { gitter } from '../../js/ibiza/figuren.js';
import { welt, um, naechste, bild, geh, waehle, kann, punkt, sprich, steht, laufe, hatte, schicht, imBlick, treff } from './nacht-hilfe.mjs';

const RAD = J('rad'), auf = T => park(T.welt.kontext()).lies('leitung').oeffnung;
const dreh = (T, id) => { punkt(T, RAD); waehle(T, new RegExp(`^${JAHR.find(z => z.id === id).name}`)); T.welt.zu(); T.welt.takt(16); };
const neu = (zeit = '11:00', o = {}) => welt({ zeit, karte: 'park-gaenge', x: 270.5, y: 195.5, ...o });

test('Jahresrad: jede Jahreszeit setzt den Merker, die Öffnungszeit und eine Durchsage; Februar nimmt alles zurück', () => {
  const T = neu(); assert.equal(jahr(T.S()).id, 'februar'); assert.equal(T.S().flags[FLAGGE], undefined);
  for (const z of [...JAHR.slice(1), JAHR[0]]) {
    dreh(T, z.id); assert.equal(T.S().flags[FLAGGE], z.id === 'februar' ? undefined : z.id); assert.deepEqual([auf(T).von, auf(T).bis], z.zeit, z.id);
    for (const q of JAHR.slice(1)) assert.equal(!!T.S().eigen[ereignis(q.id)] && T.S().eigen[ereignis(q.id)].bis > T.L().min, q.id === z.id, `${q.id} bei ${z.id}`);
    punkt(T, RAD); assert.ok(!kann(T, new RegExp(`^${z.name}`)), 'steht schon so'); T.welt.zu();
  }
});
test('Merker von außen (Leitstand) und ausgeschriebene Werte gelten genauso; ohne Simulation bleibt der Schmuck', () => {
  for (const [w, id] of [['fruehlingserwachen', 'fruehling'], ['Frühling', 'fruehling'], ['nachtpark', 'sommer'], ['wintertraum', 'winter'], ['quatsch', 'februar']]) assert.equal(jahr({ flags: { [FLAGGE]: w } }).id, id, w);
  const T = neu(); T.welt.stelle({ flag: { [FLAGGE]: 'halloween' } }); T.vor(2); assert.equal(auf(T).bis, 1380);
  setSimulation(null); try { const O = neu(); dreh(O, 'winter'); assert.equal(jahr(O.S()).id, 'winter'); geh(O, 'park', 270, 379); bild(O); } finally { setSimulation(); }
});
test('Am nächsten Tag läuft die Jahreszeit weiter', () => { const T = neu(); dreh(T, 'winter'); naechste(T, '12:00'); T.vor(2); assert.ok(T.S().eigen[ereignis('winter')].bis > T.L().min); assert.equal(T.S().eigen[ereignis('winter')].tag, T.L().tag); });
test('Frau Lohse: eins am Tag, es bleibt stehen, nach dreien gibt es ein Ding, nach acht ist Schluss', () => {
  for (const z of JAHR.slice(1)) {
    const T = neu('09:40'); dreh(T, z.id); um(T, '13:00'); T.vor(40); um(T, '13:45');
    for (let i = 0; i < NAECHSTE; i++) {
      assert.equal(steht(T, J('lohse')).ort, 'park.verteilerplatz', z.id); sprich(T, J('lohse')); waehle(T, new RegExp(`^${z.mach.wahl[i % 3][0].replace(/[%„“]/g, '.')}$`)); T.welt.zu(); assert.equal(T.S().pakete.jahreszeit.werk[z.id].length, i + 1);
      punkt(T, J('platz')); assert.ok(!kann(T, new RegExp(z.mach.wahl[0][0]))); T.welt.zu(); assert.equal(!!T.S().tasche[J(`ding-${z.id}`)], i >= 2, `${z.id} ${i}`);
      if (i < NAECHSTE - 1) { naechste(T, '13:00'); T.vor(45); um(T, '13:50'); }
    }
    assert.ok(hatte(T, DABEI, J(`e-${z.id}`))); geh(T, 'park', 270, 379); bild(T); um(T, '21:00'); bild(T); naechste(T, '14:00'); sprich(T, J('lohse')); assert.ok(!kann(T, new RegExp(z.mach.wahl[0][0]))); T.welt.zu();
  }
});
test('Schulklassen: im Frühling drei Fächer an drei Orten, eine richtige Antwort zählt, falsch gibt es ein Pausenbrot; ohne Frühling keine Klasse', () => {
  const T = neu(); for (const f of ['industrie', 'meer', 'oeko']) assert.equal(steht(T, J(`lehr-${f}`)), null);
  dreh(T, 'fruehling'); um(T, '13:00');
  for (const [f, re] of [['industrie', /Zwölf/], ['meer', /Kreislauf/], ['oeko', /Abwärme/]]) { sprich(T, J(`lehr-${f}`)); waehle(T, re); T.welt.zu(); assert.ok(hatte(T, DABEI, J(`e-k-${f}`)), f); sprich(T, J(`lehr-${f}`)); assert.ok(!kann(T, re)); T.welt.zu(); const l = steht(T, J(`lehr-${f}`)), G = gitter(KARTEN.park), alle = [0, 1, 2, 3, 4, 5].map(i => steht(T, J(`kind-${f}-${i}`)));
    alle.forEach((q, i) => { assert.ok(q, `${f} Kind ${i}`); assert.ok(Math.hypot(l.x - q.x, l.y - q.y) < 5, `${f}: Kind ${i} beim Lehrer (${q.x}/${q.y})`); assert.ok(G.frei(q.x, q.y), `${f}: Kind ${i} steht frei`); }); assert.equal(new Set([l, ...alle].map(q => `${q.x}/${q.y}`)).size, 7, `${f}: jeder auf seinem Feld`); }
  naechste(T, '12:58'); T.vor(3); sprich(T, J('lehr-industrie')); waehle(T, /Siebzig/); assert.match(T.welt.blatt?.text ?? T.e.gesagt.at(-1), /Zwölf/); T.welt.zu();
});
test('Nachtpark: Der Zug sammelt sich, zieht zum Leuchtturm, eine Laterne je Abend; die Lichter im Park bleiben bis dreiundzwanzig Uhr voll', () => {
  const T = neu(); const hell = zeit => { um(T, zeit); return T.v.ebene.lichtJetzt().lampen; }; geh(T, 'park', 200, 200); const vorher = hell('21:30');
  naechste(T, '11:00'); dreh(T, 'sommer'); geh(T, 'park', 200, 200); assert.ok(hell('21:30') > vorher); assert.ok(hell('23:20') <= vorher);
  naechste(T, '20:16'); T.vor(12); assert.equal(steht(T, J('zug')).ort, 'park.verteilerplatz'); um(T, '21:40'); assert.equal(steht(T, J('zug')).ort, 'park.leuchtturm'); sprich(T, J('zug')); waehle(T, /aufs Wasser/); T.welt.zu(); assert.ok(hatte(T, DABEI, J('e-wasser'))); assert.equal(T.S().pakete.jahreszeit.werk.wasser.length, 1);
  sprich(T, J('zug')); assert.ok(!kann(T, /aufs Wasser/)); T.welt.zu(); geh(T, 'park', 165, 200); bild(T);
});
test('Halloween: vierzig Zusatzkräfte, um fünf in der Maske, ab sechs auf vier Plätzen, um elf weg', () => {
  const T = neu(); dreh(T, 'halloween'); const Z = [0, 1, 2, 3].map(g => J(`zusatz-${g}`)); assert.equal(REG.pakete.get('jahreszeit').figuren.filter(f => Z.includes(f.id)).reduce((s, f) => s + f.n, 0), 40);
  um(T, '17:25'); for (const id of Z) assert.equal(steht(T, id).ort, 'park.verteilerplatz'); um(T, '19:30'); assert.equal(new Set(Z.map(id => steht(T, id).ort)).size, 4); sprich(T, Z[0]); waehle(T, /erschrecken/); T.welt.zu(); um(T, '23:30'); for (const id of Z) assert.equal(steht(T, id), null);
});
const hoert = T => REG.pakete.get('jahreszeit').gehoert(T.welt.kontext()), an = (id, zeit) => { const T = neu('09:40'); dreh(T, id); T.vor(1); steht(T, J('lohse')); /* wer am Rad steht, sieht sie losgehen: Gut zwanzig Minuten ist sie mit der Kiste unterwegs */ um(T, zeit); T.vor(1); return T; };
test('„Man hört“: Im Februar führt es zum Rad, danach zu dem, was die Jahreszeit gerade hat; erledigt ist erledigt', () => {
  const T = neu(), l = hoert(T); assert.deepEqual(l.map(z => z.ort), ['park-gaenge.buero']); assert.match(l[0].text, /Jahresrad/); assert.equal(l[0].jetzt, true); const [x, y] = REG.punkte.get(RAD).at, q = treff(l[0].ort); assert.equal(q.karte, 'park-gaenge'); assert.ok(imBlick([q.x, q.y], { x: x + 0.5, y: y + 0.5 }), 'vom Ziel aus sieht man das Rad');
  for (const e of REG.sammlungen.get(DABEI).eintraege.filter(e => /Jahresrad/.test(e.hinweis))) assert.match(e.hinweis, /Büro des Eigentümers/);
  for (const [id, zeit, soll] of [['fruehling', '11:00', ['werk', 'k-industrie', 'k-meer', 'k-oeko']], ['sommer', '20:20', ['werk', 'sammeln', 'zug']], ['sommer', '21:40', ['zug']], ['halloween', '17:00', ['werk', 'maske', 'spuk']], ['halloween', '19:00', ['werk', 'spuk']], ['winter', '14:00', ['werk']], ['winter', '22:30', []]]) {
    const U = an(id, zeit), m = hoert(U); assert.deepEqual(m.map(z => z.id), soll.map(s => J(`h-${s}`)), `${id} ${zeit}`);
    for (const z of m) if (z.jetzt) { // „Hin“ führt vor Augen, wovon der Satz spricht
      const wer = z.id === J('h-werk') ? 'lohse' : z.id.startsWith(J('h-k-')) ? `lehr-${z.id.slice(J('h-k-').length)}` : { [J('h-sammeln')]: 'zug', [J('h-zug')]: 'zug', [J('h-maske')]: 'zusatz-0', [J('h-spuk')]: 'zusatz-0' }[z.id], p = steht(U, J(wer)), v = treff(z.ort);
      assert.ok(p, `${z.id}: ${wer} ist da`); for (let i = 0; wer.startsWith('lehr-') && i < 6; i++) assert.ok(imBlick([v.x, v.y], steht(U, J(`kind-${wer.slice(5)}-${i}`))), `${wer}: Kind ${i} im Bild`); assert.ok(imBlick([v.x, v.y], p), `${id} ${zeit} ${z.id}: ${v.x}/${v.y} gegen ${p.x}/${p.y}`);
    }
  }
  const W = an('winter', '14:00'); sprich(W, J('lohse')); waehle(W, new RegExp(JAHR.find(z => z.id === 'winter').mach.wahl[0][0])); W.welt.zu(); assert.deepEqual(hoert(W), []); naechste(W, '14:00'); assert.equal(hoert(W).length, 1); dreh(W, 'februar'); assert.deepEqual(hoert(W), [], 'wer gekurbelt und mitgemacht hat, kennt das Rad');
  const K = an('fruehling', '11:00'); sprich(K, J('lehr-meer')); waehle(K, /Kreislauf/); K.welt.zu(); assert.ok(!hoert(K).some(z => z.id === J('h-k-meer')));
});
test('Der Name der Jahreszeit steht auf dem Tuch, nirgends sonst: von Frau Lohse aus unter dem Horizont, ohne Tuch kein Name', () => {
  const S = schicht('jahreszeit', 'jahreszeit-bild');
  for (const z of JAHR.slice(1)) {
    const T = an(z.id, '14:00'), schrift = []; let farbe, tuch; const u = T.v.u, male = (y0, y1) => { schrift.length = 0; tuch = null; const g = new Proxy(fakeG(), { get: (o, k) => k === 'fillText' ? (t, x, y) => schrift.push([t, x / 48, y / 48]) : k === 'fillRect' ? (x, y, w, h) => { if (farbe === z.farbe && w > 250 && h > 40) tuch = [x / 48, y / 48, w / 48, h / 48]; } : o[k], set: (o, k, v) => { if (k === 'fillStyle') farbe = v; o[k] = v; return true; } });
      const c = { karte: 'park', s: T.S(), L: T.L(), t: T.e.t, u, TILE: 48, view: { x0: 262, x1: 282, y0, y1 }, v: { label: (x, y, t) => schrift.push([t, x / 48, y / 48]) } }; S.boden(g, c); S.kronen(g, c); };
    male(366, 390); assert.equal(schrift.length, 1, z.id); assert.equal(schrift[0][0], z.name); assert.ok(tuch, `${z.id}: Tuch gemalt`); const [, x, y] = schrift[0]; assert.ok(x > tuch[0] && x < tuch[0] + tuch[2] && y > tuch[1] && y < tuch[1] + tuch[3], 'Schrift auf dem Tuch'); assert.ok(380.5 - tuch[1] < 9, 'von Frau Lohse (380,5) aus unter dem Horizont'); assert.ok(tuch[1] > 374.5, 'nicht unter den Schienen'); assert.ok(tuch[0] + tuch[2] < 273, 'nicht unter der Baumkrone');
    male(396, 420); assert.deepEqual(schrift, []);
  }
});
test('Bildschicht malt jede Jahreszeit am Tag und in der Nacht, der Stand übersteht die Reinigung', () => {
  const T = neu(), S = schicht('jahreszeit', 'jahreszeit-bild'); bild(T);
  for (const z of JAHR) for (const zeit of ['14:00', '21:00']) { T.welt.stelle({ flag: { [FLAGGE]: z.id } }); um(T, zeit); for (const [x, y] of [[270, 379], [270, 372], [165, 200], [330, 190]]) { geh(T, 'park', x, y); bild(T); } }
  const c = REG.pakete.get('jahreszeit').clean; assert.deepEqual(c({ an: 'winter', werk: { winter: [0, 2, 9, 'x'], fremd: [1] }, x: 1 }), { an: 'winter', werk: { winter: [0, 2] } }); assert.deepEqual(c(null), { werk: {} }); assert.ok(S.boden && S.kronen); laufe(T, 1);
});
test('Jahreszeit und Phase 2 nehmen niemandem den Platz weg, auch wenn ihr Ereignis gar nicht läuft', () => {
  const lage = () => new Map(neu().welt.figuren.figs.map(f => [f.id, f.plan.map(p => (p.weg ? 'weg' : [p.ort, p.x, p.y, p.pi].join('/')))])), mit = lage(), alle = [...REG.figuren];
  try { for (const [id, d] of alle) if (['jahreszeit', 'phase2'].includes(d.paket)) REG.figuren.delete(id); for (const [id, plan] of lage()) assert.deepEqual(mit.get(id), plan, id); }
  finally { REG.figuren.clear(); for (const [id, d] of alle) REG.figuren.set(id, d); }
});
