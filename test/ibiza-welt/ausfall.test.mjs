// Was sich ausschließt (uhr.js sperrt): Sperrung, Sturm, Alarm, Streik, Quallen und Regen gegen das Programm am selben Ort. Das Ausgefallene findet
// wirklich nicht statt, steht durchgestrichen in „Heute“, wird durchgesagt, und Figuren und Tafeln sagen es auch.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { ereignisZeiten, ausfaelle, ortVon, lage, stelle, setWetter, tagesplan } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { testWelt, ohneZufall } from './hilfe.mjs';

const { REG, WT } = K, urbild = new Map([...REG.ereignisse].filter(([, E]) => E.chance != null && !E.in));
ohneZufall();
// Ein gewürfeltes Ereignis an genau diesem Wochentag zu dieser Zeit stattfinden lassen
const setze = (id, tag, um) => { const { chance, von, mal, ...E } = urbild.get(id) || REG.ereignisse.get(id); REG.ereignisse.set(id, { ...E, tage: [tag], um }); REG.stand++; };
const weg = id => { REG.ereignisse.set(id, { ...urbild.get(id), tage: [] }); REG.stand++; };
const welt = (tag, zeit, x = {}) => { stelle({ versatz: 0 }); const T = testWelt(x); T.v = T.view('out', 60, 60); T.welt.stelle({ zeit, tag }); return T; };
const heute = (T, id) => { T.welt.heute(); const p = T.welt.blatt.punkte.find(q => q.id === id); T.welt.zu(); return p; };

test('Poolsperrung: Der Arschbomben-Wettbewerb findet nicht statt, steht durchgestrichen im Programm, wird durchgesagt; Merken meldet es', () => {
  setze('weltlauf-poolsperrung', 'mi', '13:30');
  const T = welt('mi', '13:10');
  assert.ok(!heute(T, 'gaeste-arschbombe').aus, 'vor der Sperrung weiß es keiner');
  T.welt.merken('gaeste-arschbombe'); T.welt.zu(); T.e.gesagt.length = 0;
  T.vor(21); T.vor(1);
  assert.ok(T.e.gesagt.some(x => /Fällt aus: Arschbomben-Wettbewerb\. Grund: Poolsperrung/.test(x)), T.e.gesagt.join(' | '));
  assert.ok(T.e.gesagt.some(x => /Arschbomben-Wettbewerb: fällt aus \(Poolsperrung\)/.test(x)), 'wer es sich gemerkt hat, erfährt es');
  const p = heute(T, 'gaeste-arschbombe'); assert.ok(p.aus && /fällt aus \(Poolsperrung\)/.test(p.ausfall) && !p.laeuft);
  for (let i = 0; i < 80; i++) { T.vor(1); assert.ok(!T.welt.lage.ereignisse.includes('gaeste-arschbombe') && !T.welt.lage.ereignisse.includes('gaeste-bombe'), T.welt.lage.zeit); }
  assert.ok(!tagesplan(T.welt.lage).some(z => z.id === 'gaeste-arschbombe'));
  // Personal am Pool sagt es von selbst, die Rezeption auf Nachfrage, die Tafel mit rotem Zettel
  T.welt.stelle({ zeit: '13:40', tag: 'mi' }); T.vor(1);
  const k = T.welt.kontext(), boy = REG.anhang.find(a => a.paket === 'weltlauf' && a.tags.includes('poolboy') && a.nah).nah[0];
  assert.ok(K.gilt(boy.wenn, k)); assert.match(boy.sagt(k), /^Arschbomben-Wettbewerb fällt aus\./); assert.ok(boy.sagt(k).length <= 60);
  T.welt.sprich('gaeste-rezeption'); const i = T.welt.blatt.wahl.findIndex(o => o.text === 'Was fällt heute aus?'); assert.ok(i >= 0); T.welt.waehle(i); assert.match(T.welt.blatt.text, /14:30 Arschbomben-Wettbewerb: fällt aus \(Poolsperrung\)/); T.welt.zu();
  assert.match(T.welt.punkt('weltlauf-absage-0').text, /Quer über das Programm geklebt: .*Arschbomben/); T.welt.zu();
  weg('weltlauf-poolsperrung');
  T.welt.stelle({ zeit: '14:35', tag: 'mi' }); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes('gaeste-arschbombe'), 'ohne Sperrung läuft er'); assert.equal(T.welt.punkt('weltlauf-absage-0'), null);
});

test('Bleibt nach der Sperre Zeit, geht es später los oder weiter, sonst nicht mehr', () => {
  setze('weltlauf-feueralarm', 'mo', '10:50'); // bis 11:25, das Seminar läuft seit 10:30 und geht bis 12:00
  const T = welt('mo', '10:40'), da = id => T.welt.lage.ereignisse.includes(id);
  assert.ok(da('strand-seminar')); T.vor(12); assert.ok(!da('strand-seminar') && !da('strand-thema-mo'), 'der Saal ist geräumt');
  T.vor(8); const p = heute(T, 'strand-thema-mo'); assert.match(p.ausfall, /unterbrochen \(Feueralarm\)/);
  const z = T.welt.figuren.figs.filter(f => f.def.id === 'strand-zuhoerer').map(f => F.stand(T.welt.figuren, f, T.welt.lage)); assert.ok(z.every(q => q.e.ort === 'parkplatz-kongress'), 'die Teilnehmer stehen draußen');
  T.vor(27); assert.ok(da('strand-seminar'), 'danach geht es weiter');
  weg('weltlauf-feueralarm'); setze('weltlauf-sandsturm', 'mo', '15:50'); // bis 16:35: Aquajogging 16:15 bis 16:45 hätte nur noch zehn Minuten
  T.welt.stelle({ zeit: '16:00', tag: 'mo' }); T.vor(1); assert.equal(heute(T, 'gaeste-aquajogging').aus, true); T.vor(38); assert.ok(!da('gaeste-aquajogging'));
  weg('weltlauf-sandsturm');
});

test('Streik: kein Programmpunkt der Animation und keine Minidisco, und auf der Bühne tanzt auch keiner', () => {
  setze('weltlauf-streik', 'mi', '10:30');
  const T = welt('mi', '10:35'); T.vor(1);
  const aus = ausfaelle(T.welt.lage).filter(a => a.art === 'aus').map(a => a.id);
  for (const id of ['gaeste-wassergymnastik', 'gaeste-arschbombe', 'gaeste-aquajogging', 'gaeste-bingo', 'strand-minidisco']) assert.ok(aus.includes(id), id);
  T.welt.stelle({ zeit: '17:30' }); T.vor(6);
  const wo = id => F.stand(T.welt.figuren, F.figur(T.welt.figuren, id), T.welt.lage)?.e;
  assert.equal(wo('strand-betreuerin').tut, 'streikt mit'); assert.ok(!T.welt.lage.ereignisse.includes('strand-minidisco'));
  assert.equal(T.welt.figuren.figs.filter(f => f.def.tags?.includes('strand-kind') && F.stand(T.welt.figuren, f, T.welt.lage)?.e?.ort === 'the-stage').length, 0);
  weg('weltlauf-streik');
});

test('Regen: Programm im Freien fällt aus, die Minidisco und die Show ziehen um, Wassergymnastik wird zu Gymnastik ohne Wasser; alles steht in „Heute“', () => {
  const T = welt('di', '09:50', { wetter: 'schoen' }); T.e.gesagt.length = 0;
  T.welt.stelle({ wetter: 'regen' }); T.vor(1);
  assert.ok(T.e.gesagt.some(x => /Fällt aus: Bogenschießen.*Grund: Regen/.test(x)), T.e.gesagt.join(' | '));
  const b = heute(T, 'gaeste-bogenschiessen'); assert.ok(b.aus && /fällt aus \(Regen\)/.test(b.ausfall));
  assert.match(heute(T, 'gaeste-trockengym').ausfall, /statt Wassergymnastik/); assert.equal(heute(T, 'gaeste-wassergymnastik'), undefined, 'nicht zweimal');
  const m = heute(T, 'strand-minidisco'); assert.ok(m.ort === 'kids' && /verlegt/.test(m.ausfall) && !m.aus); assert.equal(heute(T, 'strand-show-musical').ort, 'lobby-palace.salinas');
  T.welt.stelle({ wetter: 'nachflut' }); assert.equal(ortVon('strand-show-musical', T.welt.lage), 'lobby-palace.salinas', 'nach der Flut steht die Show auch drinnen');
  // samstags bei Regen heiratet jemand auf der Bühne der Lobby: Dort ist dann kein Tanzkurs
  T.welt.stelle({ zeit: '17:30', tag: 'sa', wetter: 'regen' }); T.vor(1); assert.match(heute(T, 'gaeste-tanzkurs').ausfall, /fällt aus \(Hochzeit in der Lobby\)/); assert.equal(ortVon('weltlauf-hochzeit', T.welt.lage), 'lobby-palace.buehne');
  T.welt.stelle({ wetter: 'schoen' }); assert.ok(!heute(T, 'gaeste-tanzkurs').aus);
  setWetter('schoen');
});

test('An keinem Wochentag und bei keinem Wetter stehen zwei Programmpunkte zur selben Zeit am selben Ort', () => {
  const erlaubt = new Set(['gastro-piano', 'weltlauf-jga']); // der Pianist begleitet, der Junggesellenabschied zieht durch alle Bars
  for (const w of ['schoen', 'regen', 'flut', 'nachflut']) for (let tag = 7000; tag < 7007; tag++) {
    setWetter(w); const l = { ...lage(), tag, wt: ((tag % 7) + 7) % 7 };
    const p = [...REG.ereignisse.values()].filter(E => !E.in && !E.dach && E.chance == null && !erlaubt.has(E.id) && K.gilt(E.wenn, { l })).flatMap(E => ereignisZeiten(E, tag).map(z => ({ id: E.id, z, o: ortVon(E.id, l) }))).filter(x => x.o);
    for (const a of p) for (const b of p) if (a.id < b.id && a.o === b.o) assert.ok(a.z.bis <= b.z.von || b.z.bis <= a.z.von, `${WT[l.wt]} ${w}: ${a.id} und ${b.id} an ${a.o}`);
  }
  setWetter('schoen');
});

test('Jedes sperrende Ereignis trifft bekannte Orte und Ereignisse; nichts läuft an einem gesperrten Ort weiter', () => {
  for (const E of [...urbild.values(), REG.ereignisse.get('weltlauf-hochzeit')]) { if (!E.sperrt) continue; const S = E.sperrt; assert.ok(S.grund, E.id);
    for (const o of S.orte || []) assert.ok(K.ORTE[o], `${E.id}: ${o}`);
    for (const e of [...(S.ereignisse || []), ...(S.pausiert || [])]) assert.ok([...REG.ereignisse.keys()].some(id => (e.endsWith('-') ? id.startsWith(e) : id === e)), `${E.id}: ${e}`); }
  for (const id of ['weltlauf-poolsperrung', 'weltlauf-feueralarm', 'weltlauf-sandsturm', 'weltlauf-streik', 'strand-quallen']) for (const tag of WT) for (const um of ['10:30', '11:05', '13:00', '14:25', '16:20', '17:20']) {
    setze(id, tag, um); const S = REG.ereignisse.get(id).sperrt; stelle({ versatz: 0 }); stelle({ zeit: um, tag }); const L = lage(Date.now() + 5000);
    assert.ok(L.ereignisse.includes(id));
    for (const e of L.ereignisse) if (e !== id && !REG.ereignisse.get(e).sperrt) assert.ok(!(S.orte || []).some(o => { const w = ortVon(e, L); return w === o || w?.startsWith(`${o}.`); }) || REG.ereignisse.get(e).in, `${id} ${tag} ${um}: ${e}`);
    weg(id);
  }
  stelle({ versatz: 0 });
});
