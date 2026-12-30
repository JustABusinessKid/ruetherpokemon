// Paket „hafenstadt“: Hafenbuch, Hafenleute, Markt, Schatzsuche und Wintertraum im laufenden Spiel
import { test } from 'node:test';
import assert from 'node:assert/strict';
import paket from '../../js/park/hafenstadt/index.js';
import * as K from '../../js/ibiza/kern.js';
import * as Wege from '../../js/ibiza/wege.js';
import { gitter } from '../../js/ibiza/figuren.js';
import { ausfaelle } from '../../js/ibiza/uhr.js';
import { tageslicht } from '../../js/ibiza/licht.js';
import leben from '../../js/park/bild/leben.js';
import { KARTEN, fakeG } from './hilfe.mjs';
import { setSimulation } from '../../js/park/simwelt.js';
import { FUNDE, FERN } from '../../js/park/hafenstadt/funde.js';
import { SEITEN, WORT, TRUHE } from '../../js/park/hafenstadt/schatz.js';
import { BUDEN, BAUM, PILZE, DACH, unterm } from '../../js/park/hafenstadt/winter.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';
import { MOTIVE } from '../../js/park/hafenstadt/motive.js';
import { FAHREN } from '../../js/park/bild/hafenstadt.js';
import { BAHNEN } from '../../js/park/bahnen/plan.js';
import * as Lauf from '../../js/park/bahnen/lauf.js';
import { existsSync } from 'node:fs';
import { spiel, H, F } from './hafenstadt-hilfe.mjs';

setSimulation(null);
const G = gitter(KARTEN.park), gitterVon = k => (k === 'park' ? G : gitter(KARTEN[k]));
const ALLES = ['hering', 'tau', 'seekarte', 'laterne'];
const mitTasche = (o = {}) => { const T = spiel({ team: ['viktor', 'christian', 'micha'], ...o }); for (const d of ALLES) T.s().tasche[H(d)] = 3; return T; };

test('Funde: jeder steht auf freiem Boden, jede Antwort sagt etwas, der erste Weg führt ins Hafenbuch', () => {
  assert.ok(paket.sammlungen[H('entdeckungen')].eintraege.length >= 25);
  for (const F of FUNDE) {
    assert.ok(G.frei(...F.at), `${F.id}: ${F.at} ist nicht begehbar`);
    for (const wurf of [0, 0.99]) {
      let i = 0, n = 1, im = false;
      for (; i < n; i++) {
        const T = mitTasche({ zeit: F.id === 'kapsel' ? '18:20' : '13:30', x: F.at[0] + 0.5, y: F.at[1] + 0.5, wetter: 'schoen' }); T.wuerfel(wurf);
        if (F.id === 'schneemann') { T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.welt.stelle({ zeit: '13:31' }); T.lauf(5000); }
        assert.ok(T.punkt(`f-${F.id}`), `${F.id} sagt nichts`); const b = T.welt.blatt; n = b.wahl?.length || 0; if (b.wahl[i].aus) continue;
        T.welt.waehle(i); im ||= T.album(`e-${F.id}`);
      }
      assert.ok(im, `${F.id} kommt nicht ins Hafenbuch (Wurf ${wurf})`);
    }
  }
});

test('Fernrohr: führt die Kamera an die gewählte Stelle', () => {
  const T = mitTasche(); FERN.neu = 0; T.punkt('f-fernrohr'); T.wahl(/Maschinen/); assert.equal(FERN.neu, 1); assert.ok(FERN.x > 0 && FERN.y > 0 && FERN.breit > 20);
});

test('Hafenleute: Kater, Robbe, Taucherin, Hafenmeister, Laternenmann und Möwen stehen da und kommen ins Hafenbuch', () => {
  const T = mitTasche({ zeit: '11:30' }); T.lauf(20000);
  for (const [id, re, e] of [['kater', /Hering/, 'kater'], ['robbe', /Hering/, 'robbe'], ['taucherin', /Pokal/, 'taucherin'], ['fischfrau', /in die Luft/, 'moewen']]) { assert.ok(T.fig(id), `${id} ist nicht da`); T.sprich(id); T.wahl(re); assert.ok(T.album(`e-${e}`), e); }
  T.sprich('hafenmeister'); assert.ok(T.welt.blatt.wahl.every(o => /^\d+$/.test(o.text))); T.welt.waehle(0); assert.ok(T.album('e-boote'));
  T.zeit('17:30'); T.lauf(20000); assert.ok(T.fig('laternenmann')); T.sprich('laternenmann'); T.wahl(/Selbst/); assert.ok(T.album('e-laterne'));
});

test('Markt: vier Händler, jeder verkauft, was der Hafen braucht, alles auf den Zettel, bei Gewitter ist zu', () => {
  const T = spiel({ zeit: '11:00' }); assert.ok(T.da('markt')); T.lauf(20000);
  for (const id of ['fischfrau', 'seiler', 'kartenfrau', 'laternenmacher']) assert.ok(T.fig(id), id);
  for (const [f, karte] of [['fischfrau', 'fischstand'], ['seiler', 'seilstand'], ['kartenfrau', 'kartenstand'], ['laternenmacher', 'laternenstand']]) { const Q = K.REG.karten.get(H(karte)); assert.ok(Q.zettel === 'auf den Zettel' && Q.stueck && Q.nurEuro && Q.posten.every(p => p.euro > 0 && !p.sats), karte); T.sprich(f); T.wahl(/gibt es/); assert.equal(T.welt.blatt?.art, 'karte', `${f} öffnet keine Karte`); }
  T.zeit('11:00', { wetter: 'gewitter' }); assert.ok(!T.da('markt'));
});

// Das größte zusammenhängende Stück Boden einer Karte: Was darin liegt, erreicht man zu Fuß
function groesstes(g) {
  const da = new Set(); let beste = new Set();
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.frei(x, y) && !da.has(`${x},${y}`)) { const l = [[x, y]], hier = new Set([`${x},${y}`]); while (l.length) { const [a, b] = l.pop(); for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (g.frei(c, d) && !hier.has(`${c},${d}`)) { hier.add(`${c},${d}`); l.push([c, d]); } } for (const q of hier) da.add(q); if (hier.size > beste.size) beste = hier; }
  return beste;
}
test('Schatzsuche: jedes Blatt liegt da, wo man zu Fuß hinkommt, und nicht im Wasser', () => {
  const gross = {};
  for (const S of SEITEN) { const [x, y] = S.vor || S.at, g = gross[S.karte] ||= groesstes(gitterVon(S.karte)); assert.ok(g.has(`${x},${y}`), `${S.name}: ${x},${y} auf ${S.karte} ist nicht zu Fuß zu erreichen`); assert.ok(Math.hypot(x - S.at[0], y - S.at[1]) <= 2, `${S.name}: weiter als zwei Felder, da geht das Blatt nicht auf`); if (S.karte === 'park') assert.equal(KARTEN.park.layouts[0].map[S.at[1]][S.at[0]] === 'W', false, `${S.name} schwimmt`); }
  assert.ok(gross.park.has(TRUHE.join()));
});

test('Blätter draußen: Wer eins antippt, bleibt zwei Felder davor stehen, das Blatt bleibt zu sehen', () => {
  const T = spiel({ zeit: '13:00', n: 3 }), draussen = SEITEN.filter(S => S.karte === 'park'); assert.equal(draussen.length, 3);
  for (const S of draussen) {
    T.s().flags[H('logbuch')] = SEITEN.indexOf(S) + 1; const [x, y] = S.at; T.geh('park', x + 0.5, y + 6.5); T.v.ging.length = 0; T.welt.tipp(x + 0.5, y + 0.5);
    const z = T.v.ging.at(-1); assert.ok(z, S.name); assert.ok(z[1] - (y + 0.5) >= 2 && Math.abs(z[0] - x - 0.5) < 1, `${S.name}: Gruppe geht nach ${z}, Blatt ${S.at}`); assert.ok(G.frei(...z.map(Math.floor)));
  }
});

test('Schatzsuche: von der Information über fünf Seiten zur Truhe und zum Kapitän, das Rätsel steht immer im Logbuch', () => {
  assert.equal([...SEITEN.map(S => S.buchstabe)].sort().join(''), [...WORT].sort().join('')); assert.ok(G.frei(...TRUHE)); assert.match(SEITEN.map(S => S.text).join(' '), /halb acht/);
  const T = spiel({ zeit: '11:00', sats: 0 }), gross = {};
  T.punkt('truhe'); T.wahl(/Zur Information/); assert.ok(ORTE['park.info-ha'] && T.s().kennt.includes('park.info-ha'), 'die Information steht im Plan');
  assert.match(T.sprich('petersen'), /Logbuch/); T.wahl(/suchen/); assert.ok(T.hat('logbuch')); assert.equal(T.flag('logbuch'), 1);
  SEITEN.forEach((S, i) => {
    T.welt.zu(); T.welt.benutze?.(H('logbuch')); if (T.welt.blatt) { assert.match(T.text(), new RegExp(`Rätsel ${i + 1} von 5`)); }
    T.sprich('petersen'); T.wahl(/Rätsel noch mal/); assert.match(T.text(), new RegExp(`Rätsel ${i + 1} von 5`)); T.wahl(new RegExp(`^${S.antworten[1]}$`)); assert.match(T.text(), new RegExp(`Rätsel ${i + 1} von 5`)); T.wahl(new RegExp(`^${S.antworten[0]}$`));
    assert.equal(T.s().flags['ziel-ort'], H(`seite-${i + 1}`)); assert.equal(ORTE[S.ort].map, S.karte); const [x, y] = S.vor || S.at, weg = [...(gross[S.karte] ||= groesstes(gitterVon(S.karte)))].map(q => q.split(',').map(Number)).filter(([a, b]) => Math.hypot(a - x, b - y) > 4 && Math.hypot(a - x, b - y) < 14)[0];
    T.geh(S.karte, weg[0] + 0.5, weg[1] + 0.5); T.malt(); assert.equal(T.s().flags['ziel-ort'], H(`seite-${i + 1}`), `Spur weg bei ${weg}, Blatt ${i + 1} liegt bei ${S.at}`); T.geh(S.karte, x + 0.5, y + 0.5); T.malt(); assert.equal(T.s().flags['ziel-ort'], undefined, 'davor ist die Spur zu Ende'); T.punkt(`seite-${i + 1}`); assert.match(T.text(), new RegExp(`${S.buchstabe}\\.$`)); T.wahl(/ins Logbuch/); assert.equal(T.flag('logbuch'), i + 2);
  });
  T.geh('park', 182.5, 212.5); T.punkt('truhe'); T.wahl(/TRUMS/); T.punkt('truhe'); T.wahl(/STURM/); assert.equal(T.flag('logbuch'), 7); assert.ok(T.hat('suedwester')); assert.equal(T.e.sats, 1500);
  assert.match(T.sprich('sturmwind'), /Logbuch|Seite/); T.wahl(/oben|Lampe|hoch|Turm/i); assert.match(JSON.stringify(T.e.versetzt.at(-1)), /leuchtturm-og1/);
  T.geh('park-leuchtturm-og1', 5.5, 8.5); T.punkt('leuchtfeuer'); T.wahl(/kurbeln/); assert.ok(T.album('e-leuchtfeuer')); assert.match(T.sprich('petersen'), /wieder/);
});

test('Wintertraum: der Merker schaltet Schnee, Baum und Weihnachtsmarkt ein und den Markt am Kai aus, ohne Merker ist alles wie vorher', () => {
  for (const [x, y] of [...BUDEN.map(b => b.wer), ...PILZE.map(p => p.map(Math.floor))]) assert.ok(G.frei(x, y), `${x},${y}`); void BAUM;
  const T = spiel({ zeit: '11:00', x: 175.5, y: 116.5 }); assert.ok(!T.da('wintertraum') && T.da('markt'));
  T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.lauf(5100); T.lauf(5100); assert.ok(T.da('wintertraum') && !T.da('markt') && !T.da('weihnachtsmarkt'));
  const W = paket.schichten.find(q => q.id === 'hafenstadt-winter'); for (let i = 0; i < 30; i++) W.takt({ L: T.welt.lage }, 100); assert.ok(W.hell({}, T.welt.lage, 'park').schnee.k > 0.8); assert.equal(W.hell({}, T.welt.lage, 'ibiza').schnee, undefined);
  T.zeit('15:00'); T.lauf(20000); assert.ok(T.da('weihnachtsmarkt')); for (const id of ['gluehwirt', 'maronenmann', 'kerzenfrau', 'marktgaeste']) assert.ok(T.fig(id), id);
  T.sprich('gluehwirt'); T.wahl(/Karte/); assert.ok(T.welt.blatt);
  T.punkt('pilz-0'); T.wahl(/Mai/); T.zeit('17:16'); assert.ok(T.da('baum-an'));
  T.zeit('19:10'); for (let i = 0; i < 14; i++) T.lauf(5000); assert.equal(T.fig('sturmwind')?.als?.ansicht, 'winter', 'der Kapitän steht im Wintermantel auf dem Steg');
  T.zeit('11:00', { tag: T.welt.lage.tag + 1 }); T.lauf(5100); T.lauf(5100); assert.ok(T.da('wintertraum'), 'auch am nächsten Tag');
  T.sprich('petersen'); T.wahl(/Auskunft/); T.wahl(/wieder weg/); T.lauf(5100); T.lauf(5100); assert.ok(!T.da('wintertraum') && T.da('markt'));
  T.sprich('petersen'); T.wahl(/Auskunft/); T.wahl(/kein Schnee/); assert.equal(T.s().flags['eigentuemer-jahreszeit'], 'winter'); T.lauf(5100); T.lauf(5100); assert.ok(T.da('wintertraum'), 'der Schalter unter dem Tresen');
});

test('Fotostellen: jede liegt frei, wartet auf ihren Augenblick und kommt dann ins Album', () => {
  const T = spiel({ zeit: '12:00' }); const wo = n => T.punkt(`foto-${n}`);
  for (const [id, at] of MOTIVE) { assert.ok(G.frei(...at), id); assert.ok(wo(id), id); }
  for (const [id, zeit, wetter] of [['sonne', '07:30', 'schoen'], ['regen', '12:00', 'regen'], ['blitz', '12:00', 'gewitter'], ['schnee', '12:00', 'schnee'], ['moewen', '12:00', 'schoen'], ['markt', '12:01', 'schoen'], ['bruecke', '12:02', 'schoen'], ['laternen', '18:00', 'schoen'], ['licht', '20:01', 'schoen'], ['turm', '21:30', 'schoen'], ['turm', '20:20', 'schoen'], ['schiff', '19:42', 'schoen'], ['baum', '17:30', 'schoen']]) {
    if (id === 'baum') { T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.lauf(5100); T.lauf(5100); } else delete T.s().alben[H('motive')]?.[H(`m-${id}`)];
    if (!['moewen', 'markt', 'bruecke'].includes(id)) { T.zeit(id === 'sonne' ? '06:16' : id === 'turm' ? '12:00' : '07:00', { wetter: 'schoen' }); wo(id); assert.ok(!T.kann(/Abdrücken/), `${id} geht zur falschen Zeit`); }
    T.zeit(zeit, { wetter }); wo(id); T.wahl(/Abdrücken/); assert.ok(T.album(`m-${id}`, 'motive'), id); assert.match(wo(id), /habt ihr/);
  }
});

test('Klang: Wellen am Becken, jeder Akt hat seine Musik, die Möwe ruft nur, wer im Hafen steht', () => {
  const T = spiel({ zeit: '11:00', x: 176.5, y: 176.5 }); T.lauf(3000); assert.ok(T.e.kulisse?.rauschen, 'keine Wellen');
  for (let i = 0; i < 30; i++) T.lauf(5000); assert.ok(T.e.toene.some(t => Array.isArray(t) && t[0].f2 < t[0].f), 'keine Möwe');
  T.zeit('23:30'); const m = T.e.toene.length; for (let i = 0; i < 20; i++) T.lauf(5000); assert.ok(T.e.toene.slice(m).some(t => Array.isArray(t) && t.length === 2 && t[0].f2 > t[0].f), 'nachts knarrt kein Holz am Becken'); T.zeit('11:00');
  const n = T.e.toene.length; T.geh('park-info-ha', 5.5, 6.5); for (let i = 0; i < 30; i++) T.lauf(5000); assert.equal(T.e.toene.slice(n).filter(t => Array.isArray(t)).length, 0);
});

test('Schichten Funde und Winter: zeichnen frisch, benutzt, bei Schnee, Nacht, ohne Ansicht, ohne zu werfen; das Fernrohr führt die Kamera und lässt wieder los', () => {
  const D = paket.schichten.find(q => q.id === 'hafenstadt-dinge'), W = paket.schichten.find(q => q.id === 'hafenstadt-winter'), T = mitTasche({ zeit: '11:00' }), view = { x0: 150, y0: 90, x1: 232, y1: 244 };
  const c = (x = {}) => ({ L: T.welt.lage, t: 1000, echt: 1000, view, karte: 'park', TILE: 32, s: T.s(), hell: { dunkel: 0.8 }, v: { zoom: 1 }, blase() {}, ...x }), alles = o => { for (const S of [D, W]) for (const was of ['takt', 'boden', 'figuren', 'kronen', 'licht']) S[was]?.(...(was === 'takt' ? [o, 100] : was === 'licht' ? [o] : [fakeG(), o])); };
  alles(c()); alles(c({ view: undefined })); FERN.neu = 0;
  for (const F of FUNDE) T.s().flags[H(`t-${F.id}`)] = T.welt.lage.ms - 3000; T.s().flags[H('logbuch')] = 6; alles(c());
  T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.zeit('20:30'); T.lauf(5100); T.lauf(5100); for (let i = 0; i < 20; i++) alles(c()); assert.ok(W.licht(c()).length >= 7, 'Baum, Buden, Strahler leuchten');
  Object.assign(FERN, { x: 300, y: 200, breit: 40, neu: 1 }); alles(c()); assert.equal(D.blick('park').x, 300); assert.equal(D.blick('ibiza'), null); alles(c({ echt: 7600, u: { x: 206.5, y: 187.5 } })); assert.deepEqual(D.blick('park'), { x: 206.5, y: 187.5, zoom: 1 }); alles(c({ echt: 20000 })); assert.equal(D.blick('park'), null);
});

test('Fotostelle Lichtkegel: frei genau dann, wenn der Strahl zu sehen ist, auch früh am Abend und nicht, solange die Show ihn löscht', () => {
  const show = paket.schichten.find(q => q.id === 'hafenstadt-show'), wenn = MOTIVE.find(m => m[0] === 'turm')[3], view = { x0: 160, y0: 180, x1: 204, y1: 220 }, sah = new Set();
  const T = spiel({ zeit: '12:00' });
  for (const z of ['06:30', '08:30', '12:00', '17:00', '17:40', '19:20', '19:35', '19:42', '19:44', '20:20', '21:30', '23:30']) {
    T.zeit(z); const L = T.welt.lage, c = { L, echt: 1e6, t: 1e6, view, karte: 'park', s: T.s(), v: { st: { units: [] }, zoom: 1 } }; for (let i = 0; i < 12; i++) show.takt(c, 100);
    const lampen = tageslicht(L.min).lampen, hell = show.hell({ dunkel: lampen, lampen, fenster: 1, feuer: 0 }, L, 'park'), kegel = q => leben.licht({ ...c, hell: q }).length;
    const strahlt = lampen > 0.35 && kegel(hell) > kegel({ ...hell, turmAus: true }); sah.add(strahlt); assert.equal(wenn({ l: L }), strahlt, `${z} Uhr`);
  }
  assert.equal(sah.size, 2);
});

test('Leuchtfeuer: Der Text nennt die Umdrehung, die man sieht', () => {
  const bei = t => JSON.stringify(leben.licht({ L: { min: 1300, tag: 3, wetter: {} }, t, view: { x0: 160, y0: 180, x1: 204, y1: 220 }, hell: { dunkel: 0.9, feuer: 0 } }).map(q => q.slice(0, 2).map(n => +n.toFixed(2)))); assert.equal(bei(1e6), bei(1e6 + 16000)); assert.notEqual(bei(1e6), bei(1e6 + 12000));
  assert.match(JSON.stringify(FUNDE.find(F => F.id === 'leuchtfeuer') || paket.punkte.find(p => p.id === H('leuchtfeuer'))), /einmal in sechzehn Sekunden/);
});

test('Bedienung: Wer angesprochen wird, bleibt zu sehen; die Gruppe steht den ganzen Tag über auf freiem Boden vor ihm', () => {
  const gesehen = new Set(), netz = {}, T = spiel({ zeit: '06:00' }), pflicht = ['sturmwind', 'petersen', 'soenke', 'gesa', 'hafenmeister', 'netzflicker', 'taucherin', 'kater', 'robbe', 'fischfrau', 'seiler', 'kartenfrau', 'laternenmacher', 'gluehwirt', 'maronenmann', 'kerzenfrau'];
  for (const winter of [false, true]) {
    if (winter) { T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.lauf(5100); T.lauf(5100); }
    for (let h = 6.5; h < 23.5; h += 0.75) {
      T.zeit(K.hhmm(h * 60)); T.lauf(5100); T.lauf(20000);
      for (const F of paket.figuren) { const p = F.vor && T.fig(F.id.slice(11)), q = p && F.vor(p); if (!q) continue; gesehen.add(F.id); const w = Math.hypot(q[0] + 0.5 - p.x, q[1] + 0.5 - p.y); assert.ok((netz[p.karte] ||= gitterVon(p.karte)).frei(...q), `${F.id} ${T.welt.lage.zeit}: ${q} ist nicht begehbar`); assert.ok(w >= 1.6 && w < 3.6, `${F.id} ${T.welt.lage.zeit}: ${w.toFixed(1)} Felder daneben`); }
    }
  }
  assert.deepEqual(pflicht.filter(id => !gesehen.has(H(id))), []);
});

test('Nichts lässt sich melken: Dieselbe Antwort bringt am selben Tag kein zweites Mal Ansehen oder Sats, Tassen bringen nie Geld', () => {
  const stand = T => T.e.sats + 1000 * Object.values(T.s().ruf).reduce((a, b) => a + b, 0); let n = 0;
  const pruefe = (auf, zeit, was, x = {}) => {
    const neu = () => { const T = mitTasche({ zeit, wetter: 'schoen', ...x }); T.wuerfel(0); T.lauf(20000); return T; }, A = neu(); auf(A); const texte = (A.welt.blatt?.wahl || []).filter(o => !o.aus).map(o => o.text);
    for (const t of texte) { const T = neu(); let vorher = null; for (let i = 0; i < 3; i++) { auf(T); const j = T.welt.blatt?.wahl?.findIndex(o => o.text === t && !o.aus) ?? -1; if (j < 0) break; const tasche = JSON.stringify(T.s().tasche); T.welt.waehle(j); if (JSON.stringify(T.s().tasche) !== tasche) break; /* kostet etwas */ const s = stand(T); if (vorher != null) { n++; assert.ok(s <= vorher, `${was}: „${t}“ bringt beim ${i + 1}. Mal noch etwas`); } vorher = s; } }
  };
  for (const F of FUNDE) if (F.id !== 'schneemann') pruefe(T => T.punkt(`f-${F.id}`), F.id === 'kapsel' ? '18:20' : '13:30', F.id, { x: F.at[0] + 0.5, y: F.at[1] + 0.5 });
  for (const [id, z] of [['sturmwind', '10:30'], ['petersen', '11:00'], ['soenke', '11:00'], ['gesa', '11:00'], ['hafenmeister', '11:00'], ['netzflicker', '11:00'], ['taucherin', '11:00'], ['kater', '11:00'], ['robbe', '11:00'], ['laternenmann', '17:30'], ['fischfrau', '11:00'], ['seiler', '11:00'], ['kartenfrau', '11:00'], ['laternenmacher', '11:00']]) pruefe(T => T.sprich(id), z, id);
  assert.ok(n > 40, `${n} Wiederholungen geprüft`);
  const T = spiel({ zeit: '15:00', x: 170.5, y: 116.5 }); T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.lauf(5100); T.lauf(5100); T.zeit('15:00'); T.lauf(20000); T.s().tasche[H('tasse')] = 5; const s = T.e.sats; for (let i = 0; i < 5; i++) { T.sprich('gluehwirt'); assert.match(T.wahl(/Tasse zurück/), /Pfand/); } assert.equal(T.e.sats, s); assert.ok(!T.s().tasche[H('tasse')]);
  for (const k of ['gluehstand', 'maronenstand', 'kerzenstand']) { const Q = K.REG.karten.get(H(k)); assert.ok(Q.zettel === 'je Kopf auf den Zettel' && Q.nurEuro && !Q.stueck, k); }
});

test('Hafenmeister: drei verschiedene Zahlen, eine stimmt, auch wenn keins oder nur eins fährt', () => {
  const schicht = paket.schichten.find(q => q.id === 'hafenstadt'), T = spiel({ zeit: '11:30' }), zahlen = () => { T.s().einmal[H('boote')] = null; T.sprich('hafenmeister'); return T.welt.blatt.wahl.map(o => +o.text); };
  const c = (min, wetter = {}) => ({ L: { min, tag: T.welt.lage.tag, ereignisse: [], wetter }, echt: 5e6 }); Lauf.vergiss(); // erst ohne die Rundfahrt
  for (const [min, wetter, erwartet] of [[422, {}, null], [780, {}, null], [780, { gewitter: true }, 0], [1500, {}, 0]]) {
    for (let i = 0; i < 60; i++) schicht.takt(c(min, wetter), 100); if (erwartet != null) assert.equal(FAHREN.n, erwartet, `${min}: gezeichnet wird keins`); const richtig = FAHREN.n, z = zahlen();
    assert.equal(new Set(z).size, 3, z.join(' / ')); assert.ok(z.includes(richtig) && z.every(q => q >= 0), `${z.join(' / ')}, es sind ${richtig}`);
    FAHREN.n = 99; /* während der Frage fährt noch eins los */ const vorher = T.s().zaehler[H('boote-richtig')] || 0; assert.match(T.wahl(new RegExp(`^${richtig}$`)), /Stimmt/); assert.equal(T.s().zaehler[H('boote-richtig')], vorher + 1);
    FAHREN.n = richtig; const y = zahlen(); assert.match(T.wahl(new RegExp(`^${y.find(q => q !== richtig)}$`)), new RegExp(`„${richtig}\\.“`));
  }
  Lauf.stelleUhr(BAHNEN.rundfahrt, 'faehrt'); schicht.takt(c(1500), 100); assert.ok(FAHREN.n >= 2, 'die Barkassen der Rundfahrt zählen mit'); Lauf.vergiss();
});

test('Information Hafen nach dem Detailbuch: zwei Leute, Pflaster, Sonnencreme, Poncho, Ladekabel, Auskunft; alle in Hafenkleidung', () => {
  const T = mitTasche({ zeit: '11:00' }); T.lauf(20000); const a = T.fig('petersen'), b = T.fig('soenke'); assert.ok(a && b && a.karte === 'park-info-ha' && b.karte === a.karte && Math.hypot(a.x - b.x, a.y - b.y) > 0.8);
  T.s().flags[H('logbuch')] = 7; T.sprich('petersen'); T.wahl(/Auskunft/); assert.ok(['Regenponchos für alle', 'Ein Pflaster', 'Sonnencreme'].every(t => T.welt.blatt.wahl.some(o => o.text === t && !o.aus)));
  T.wahl(/Sonnencreme/); T.sprich('soenke'); T.wahl(/Ladekabel/); T.lauf(1000); T.sprich('soenke'); assert.ok(!T.kann(/Ladekabel/), 'einmal am Tag');
  for (const id of ['petersen', 'soenke', 'gesa', 'hafenmeister', 'netzflicker', 'laternenmann', 'fischfrau', 'seiler', 'kartenfrau', 'laternenmacher']) { const l = paket.figuren.find(f => f.id === H(id)).look, streifen = l.teile.filter(t => t[3] === 6 && t[4] === 0.8); assert.ok(streifen.length === 3 && l.teile.some(t => t[2] === -18) && l.teile.some(t => t[2] === -10.6), `${id}: Streifenhemd, Wollmütze, Tuch`); }
  assert.match(JSON.stringify(paket.figuren.find(f => f.id === H('laternenmacher')).rede), /Um fünf geht Fiete los/);
});

test('Glasdach am Weihnachtsmarkt: Wer darunter steht, bleibt im Regen trocken, daneben nicht', () => {
  for (const [x, y] of [[170, 116], [172, 116]]) assert.ok(unterm(x + 0.5, y + 0.5) && G.frei(x, y)); assert.ok(unterm(...PILZE[0]) && DACH[2] - DACH[0] > 3);
  const nass = (x, y, winter = true) => { const T = spiel({ zeit: '15:00', x, y }); if (winter) T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.lauf(5100); T.lauf(5100); T.zeit('15:00', { wetter: 'regen' }); T.s().leib.viktor.werte.nass = T.s().werte.nass = 0; for (let i = 0; i < 30; i++) T.lauf(5000); return T.s().leib.viktor.werte.nass; };
  assert.equal(nass(171.5, 116.5), 0); assert.ok(nass(171.5, 110.5) > 5, 'daneben wird man nass'); assert.ok(nass(171.5, 116.5, false) > 5, 'ohne Weihnachtsmarkt steht da kein Dach');
});

test('Heute: eine Zeile für alle Lichtbilder, bei Gewitter steht Gewitter als Grund', () => {
  const T = spiel({ zeit: '11:30' }), zeilen = () => Wege.programm(K.kontext(T.s(), T.welt.lage, {})); let l = zeilen(); assert.equal(l.filter(z => /Lichtbild/.test(z.name)).length, 1); assert.ok(l.some(z => /19:45|Lichtbilder am Nordufer, alle 15 Minuten/.test(z.name)));
  T.zeit('11:30', { wetter: 'gewitter' }); l = zeilen(); assert.equal(l.filter(z => /Lichtbild/.test(z.name)).length, 1); const aus = ausfaelle(T.welt.lage).filter(a => a.id.startsWith('hafenstadt-')); assert.ok(aus.length >= 4, aus.map(a => a.id).join()); for (const a of aus) assert.equal(a.grund, 'Gewitter', a.id);
});

test('Buden und Stände: Wenn das Schild „offen“ sagt, steht auch einer da', () => {
  const T = spiel({ zeit: '09:30' }); T.zeit('09:36'); for (let i = 0; i < 27; i++) T.lauf(5000); assert.ok(T.da('markt') || T.welt.lage.min < 600); while (!T.da('markt')) T.lauf(5000);
  const da = (id, [x, y]) => { const p = T.fig(id); assert.ok(p?.karte === 'park' && Math.hypot(p.x - x - 0.5, p.y - y - 0.5) < 0.7, `${id} um ${T.welt.lage.zeit}: ${p?.karte} ${p?.x.toFixed(1)},${p?.y.toFixed(1)}`); };
  da('fischfrau', [205, 203]); da('seiler', [203, 208]); da('kartenfrau', [201, 214]); da('laternenmacher', [197, 217]);
  T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.zeit('13:00'); T.lauf(5100); T.lauf(5100); T.zeit('13:36'); while (!T.da('weihnachtsmarkt')) T.lauf(5000); for (const [i, id] of ['gluehwirt', 'maronenmann', 'kerzenfrau'].entries()) da(id, BUDEN[i].wer);
  T.zeit('12:00', { tag: T.welt.lage.tag + 1 }); T.lauf(20000); const r = T.fig('taucherin'); assert.ok(Math.hypot(r.x - 181.5, r.y - 209.5) > 8, 'Rike steht nicht vor der Turmtür');
});

test('Übergang Maschinen → Hafen: Lärm leiser, Salzluft und Möwen dichter, je näher das Wasser; das Fass am Weg lässt sich verstellen und jeder riecht es', async () => {
  const { salzig, KREISE } = await import('../../js/park/bild/hafenstadt-salz.js'), { FAESSER, duft } = await import('../../js/park/hafenstadt/hilfe.js'), { HIER } = await import('../../js/park/maschinen/takt.js'), { wellen } = await import('../../js/park/hafenstadt/klang.js');
  const weg = [[182, 283], [176, 270], [169, 262], [162, 250], [158, 230]], nah = (l, x, y) => l.reduce((s, [a, b, k = 1]) => s + k / (3 + Math.hypot(a - x, b - y)), 0);
  assert.ok(salzig(283) === 0 && salzig(255) === 1); const salz = weg.slice(0, 4).map(([x, y]) => nah(FAESSER, x, y)); assert.ok(salz[2] > salz[0] * 1.3 && salz[3] > salz[0] * 1.2, salz.map(v => v.toFixed(2)).join(' '));
  assert.equal(KREISE.filter(q => q[1] > 268).length, 1); assert.equal(KREISE.filter(q => q[1] < 263).length, 4);
  const laut = [[250, 340], [200, 300], [176, 270], [162, 250], [158, 230], [158, 208]].map(([x, y]) => { HIER.x = x; HIER.y = y; return wellen(700, {}).laut; }); for (let i = 1; i < 5; i++) assert.ok(laut[i] < laut[i - 1], `die Maschinen werden nicht leiser: ${laut}`); assert.ok(laut[5] > laut[4] * 2, `das Wasser kommt nicht: ${laut}`);
  const nass = KARTEN.park.layouts[0].map.flatMap((r, y) => [...r].flatMap((c, x) => (c === 'W' ? [[x, y]] : []))), ufer = [[180, 269], [168, 257], [163, 251], [160, 239], [160, 227], [158, 215]].map(([x, y]) => Math.min(...nass.map(([a, b]) => Math.hypot(a - x, b - y)))); assert.ok(ufer[0] > 25 && ufer.slice(1).every(d => d < 15) && ufer[5] < 2, `der Weg folgt dem Wasser nicht: ${ufer.map(d => d.toFixed(1))}`); // Felder bis zum Kanal, vom Schmugglertor bis ans Becken
  const T = spiel({ zeit: '11:00', x: 171.5, y: 268.5, wetter: 'schoen' }), d = () => duft(T.s(), T.welt.lage); assert.equal(d(), 0);
  T.punkt('f-salzluft'); T.wahl(/Fisch/); assert.equal(d(), 1); assert.ok(T.album('e-salzluft')); T.punkt('f-salzluft'); assert.match(T.text(), /Sehr viel Fisch/); assert.ok(!T.kann(/Fisch/)); T.wahl(/Sturm/); assert.equal(d(), 2); T.punkt('f-salzluft'); T.wahl(/zurückdrehen/); assert.equal(d(), 0);
  const da = paket.sprueche.filter(q => q.wenn({ orte: new Set(['park.weg-schmugglertor']), s: T.s(), l: T.welt.lage })); assert.equal(da.length, 3); assert.ok(!paket.sprueche.some(q => q.wenn({ orte: new Set(['park.hansaplatz']), s: T.s(), l: T.welt.lage })));
});

test('Rollstuhlplätze am Westkai: zwei Gäste im Rollstuhl mit Blick aufs Wasser, kein anderer steht oder läuft darauf, von Mittag bis nach der Show', async () => {
  const { ROLLPLATZ: R } = await import('../../js/park/hafenstadt/hilfe.js'), { KAI, rollis } = await import('../../js/park/hafenstadt/show.js'), B = await import('../../js/park/besucher/bild.js');
  const drauf = p => p.x > R[0] && p.x < R[2] && p.y + 0.375 > R[1] && p.y + 0.375 < R[3], V = { x0: 142, y0: 186, x1: 170, y1: 226 }; assert.ok(!KAI.some(([x, y]) => drauf({ x: x + 0.5, y: y + 0.5 })));
  for (const f of rollis) for (const q of [f.bild, f.bilder.geht]) assert.ok(existsSync(new URL(`../../art/${q}.png`, import.meta.url)), q); assert.notEqual(rollis[0].bild, rollis[1].bild);
  setSimulation(); let koepfe = 0; const fremd = [];
  for (const zeit of ['12:00', '17:20', '19:28']) { // die laufende Menge eine Minute lang, dazu alle Figuren mit Tagesplan
    const T = spiel({ zeit, x: 158.5, y: 200.5 }); T.v.st.objs = []; T.v.st.legend = {};
    for (let i = 0; i < 1200; i++) { T.e.t += 33; if (i % 6 === 0) for (const e of ['boden', 'figuren']) T.v.ebene.male(e, fakeG(), V, T.e.t); T.welt.takt(33); if (i % 20) continue;
      for (const g of B.M.gruppen) for (const k of g.koepfe) { if (Math.hypot(k.x - 154.2, k.y - 205) < 8) koepfe++; if (drauf(k)) fremd.push(`${T.welt.lage.zeit} Gast ${g.z} ${k.x.toFixed(1)}/${k.y.toFixed(1)}`); }
      for (const o of F.sichtbar(T.welt.figuren, T.welt.lage, 'park', V, { n: 0 }, T.v.st.units)) if (drauf(o.p) && !rollis.some(f => f.id === o.fig.def.id)) fremd.push(`${T.welt.lage.zeit} ${o.fig.id} ${o.p.x.toFixed(1)}/${o.p.y.toFixed(1)}`); }
    for (const id of ['rollplatz', 'rollplatz-2']) { const p = T.fig(id); if (zeit === '19:28') assert.ok(p && p.haltung === 'sitzt' && drauf(p), JSON.stringify(p && [p.x, p.y, p.haltung])); else if (zeit === '12:00') assert.equal(p, null); }
  }
  assert.ok(koepfe > 300, `${koepfe} Köpfe in der Nähe`); assert.deepEqual([...new Set(fremd)], []);
});
