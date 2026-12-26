// Ibiza-Welt, Paket „wetten“: Nahtstellen zu den Paketen der Runde vom 26.12.2026 (Abnahme auf dem zusammengeführten Stand).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE, stellen } from '../../js/ibiza/index.js';
import { BELEGUNG, zimmerVon, bewohner, daheim } from '../../js/ibiza/einbruch/bewohner.js';
import { schlaf, WETTE, nummern } from '../../js/ibiza/wetten/welt.js';
import { spiel, ENG } from './wetten-hilfe.mjs';

const drin = (ort, [x, y]) => { const [a, b, c, d] = ORTE[ort].rect; return x >= a && x <= c + 1 && y >= b && y <= d + 1; };

test('Die sechs Wecker stehen in dem Zimmer, in dem die Engländer laut Paket einbruch wohnen, und die Tür sagt, ob sie gerade da sind', () => {
  const P = REG.punkte.get('wetten-wecker'), nr = zimmerVon('gaeste-englaender');
  assert.ok(nr, 'einbruch kennt das Zimmer der Engländer'); assert.equal(ENG.nr, nr);
  assert.equal(stellen(P.ort, P.platz, P.was)[P.i || 0][2], nr, `die Wecker stehen an Tür ${stellen(P.ort, P.platz, P.was)[P.i || 0][2]}, die Engländer wohnen in ${nr}`);
  assert.equal(BELEGUNG[stellen(P.ort, P.platz, P.was)[P.i || 0][2]], 'gaeste-englaender');
  for (const zeit of ['05:40', '21:00']) { // früh schlafen sie noch, abends sitzen sie im Xtra Time: Das Zimmer ist dann leer, wie das Türschloss von einbruch es auch sieht
    const S = spiel({ zeit, tag: 'di', ...ENG }), da = daheim(bewohner(nr), S.k()), b = S.punkt('wetten-wecker');
    assert.ok(b, 'die Tür ist vom Flur aus da'); assert.match(b.text, new RegExp(`Zimmer ${nr}`)); assert.equal(da, zeit === '05:40');
    assert.equal(/schnarcht/.test(b.text), da, `${zeit}: ${b.text}`); assert.equal(/Keiner da/.test(b.text), !da, `${zeit}: ${b.text}`);
    assert.ok(S.opt(/Wecker auf elf|stellt alle sechs auf elf/) && !S.opt(/Wecker auf elf|stellt alle sechs auf elf/).aus, 'zu beiden Zeiten lassen sich die Wecker stellen');
  }
  // Die Tür liegt im eigenen Flügel: Um neun steht dort der Page und sieht zu, um zehn nach acht ist der Flur leer
  for (const [zeit, gesehen] of [['21:00', true], ['20:10', false]]) { const S = spiel({ zeit, tag: 'di', ...ENG }); S.punkt('wetten-wecker'); S.waehle(/Wecker auf elf/); assert.equal(!!S.s.akte.at(-1).zeuge, gesehen, zeit); assert.equal(S.p.sperre > 0, gesehen, `${zeit}: Hausverbot nur, wenn einer vom Haus zusieht`); }
});

test('Die Tür „Privat“ im Xtra Time: Der Text nennt die Stelle, an der sie wirklich ist (Podest mit Wandtresen, nicht das Billard)', () => {
  const P = REG.punkte.get('wetten-privat'); assert.equal(P.karte, 'xtra-time');
  assert.ok(drin('xtra-time.podest', P.at), 'die Tür liegt am Podest'); assert.ok(!drin('xtra-time.billard', P.at));
  const S = spiel({ zeit: '14:00', karte: 'xtra-time', x: 2, y: 13 }); S.p.kennt = 1;
  const b = S.punkt('wetten-privat'); assert.match(b.text, /Podest/); assert.doesNotMatch(b.text, /Billard/);
});

test('Wettschein in der Stadt: Keine Spur wird versprochen, die es von dort nicht gibt; der Schein sagt, wie es zurück ins Hotel geht. Im Hotel markiert er den Weg', () => {
  const bus = ORTE['stadt.bushalt'].spots.treff[0], S = spiel({ zeit: '16:30', tag: 'di', karte: 'stadt', x: Math.floor(bus[0]), y: Math.floor(bus[1]) });
  S.T.welt.stelle({ gib: { 'wetten-schein': 1 } }); S.p.kennt = 1; S.p.scheine.push({ w: 'wasserball', o: 's0', tag: S.tag, sats: 100, q: 2, wer: '' }); S.p.scheine.push({ w: 'wasserball', o: 's1', tag: S.tag, sats: 100, q: 2, wer: '' });
  S.T.welt.benutze('wetten-schein'); S.waehle(/Hingehen und zusehen/); assert.match(S.blatt.text, /ovaler Pool/); assert.match(S.blatt.text, /Zurück ins Hotel geht es mit dem Bus/); const spur = S.s.flags['ziel-ort']; assert.notEqual(spur, 'pool-ovalada', 'kein Ziel, das der Rahmen gleich wieder löscht (und die Spur durch die Stadt bleibt, wie sie war)');
  S.bis('16:41'); assert.equal(S.p.scheine.length, 0, 'abgerechnet wird auch in der Stadt'); assert.equal(S.p.kasse, 200); assert.match(S.gesagt, /Wettschein: Wasserball: Orcas gegen Bojen \d+:\d+.*Gewonnen/);
  S.T.welt.benutze('wetten-schein'); S.waehle(/Zu Tomeu/); assert.doesNotMatch(S.blatt.text, /markiert/); assert.match(S.blatt.text, /Büro ist im Hotel.*Zurück ins Hotel geht es mit dem Bus/); assert.equal(S.s.flags['ziel-ort'], spur);
  S.geh(62, 96, 'out'); S.T.welt.benutze('wetten-schein'); S.waehle(/Zu Tomeu/); assert.match(S.blatt.text, /Der Weg zum Büro ist markiert/); assert.equal(S.s.flags['ziel-ort'], 'hinterzimmer.tafel');
});

test('Wettschlafen: Nie wachen zwei in derselben Minute auf (sonst stünde im Ergebnis „schlief 61 Minuten, der Zweite nur 61“)', () => {
  const S = spiel({ zeit: '10:00', tag: 'mo' }), k = S.k();
  for (let tag = S.tag; tag < S.tag + 200; tag++) { const l = schlaf(k, tag); assert.equal(l.length, 4, 'drei Stammgäste und der Verwandte'); assert.equal(new Set(l.map(x => x.wach)).size, 4, `Tag ${tag}: ${l.map(x => `${x.name} ${x.wach}`).join(', ')}`); assert.ok(l[0].wach > l[1].wach); }
});

test('Ohne Tipp kommt man auch über „Hin“ beim Gerücht nicht ins Hinterzimmer: Die Reise endet vor der Tür ohne Klinke; mit Tipp führt sie hinein', () => {
  const S = spiel({ zeit: '10:30', x: 62, y: 96 }), W = S.T.welt, reise = () => { S.zu(); assert.ok(W.reiseNach('hinterzimmer')); for (let i = 0; i < 400 && W.reise; i++) W.takt(250); };
  W.heute(); assert.ok(W.blatt.gehoert.some(g => g.ort === 'hinterzimmer' && /Barry kennt ihn/.test(g.text)), 'das Gerücht zeigt aufs Hinterzimmer'); assert.equal(S.p.kennt, 0);
  reise(); assert.ok(!S.T.e.versetzt.some(o => o.karte === 'hinterzimmer'), 'die Tür bleibt zu'); assert.match(S.gesagt, /muss wohl jemanden kennen/);
  S.p.kennt = 1; S.geh(62, 96); reise(); assert.equal(S.T.e.versetzt.at(-1)?.karte, 'hinterzimmer', 'wer Tomeu kennt, den führt die Reise durch die Tür');
});

test('Hausverbot wegen Schulden: Tomeu nennt das kleine Heft, nicht eine Schiebung, die es nie gab', () => {
  const S = spiel({ zeit: '09:00' }); S.sprich('wetten-tomeu'); S.waehle(/Anschreiben/); S.zu();
  for (let i = 0; i < 5; i++) S.morgen('09:00');
  assert.ok(S.p.mahn >= 3 && S.p.sperre >= S.tag); S.sprich('wetten-tomeu'); assert.match(S.blatt.text, /Hausverbot, bis das kleine Heft glatt ist: \d+ Sats/); assert.doesNotMatch(S.blatt.text, /Geschoben/); assert.ok(S.opt(/Schulden zahlen/)); S.zu();
  const R = spiel({ zeit: '09:00' }); R.p.sperre = R.tag + 2; R.p.schub.show = { tag: R.tag, was: 'band', o: 'n1', n: 0, pid: '', auf: 1 }; R.sprich('wetten-tomeu'); assert.match(R.blatt.text, /Geschoben und gesehen worden/);
});

test('Show: Das Ergebnis zählt Auftritte, nicht „Nummern“ (in der Gästeshow heißt der dritte Auftritt „Nummer sieben“)', () => {
  const S = spiel({ zeit: '10:00', tag: 'mi' }), namen = nummern(S.tag).map(n => REG.ereignisse.get(n.id)?.name);
  assert.ok(namen.some((n, i) => /^Nummer /.test(n) && !new RegExp(`^Nummer ${['eins', 'zwei', 'drei', 'vier', 'fünf'][i]}\\b`).test(n)), `mittwochs heißen Auftritte „Nummer …“ mit anderer Zahl: ${namen.join(' · ')}`);
  const t = WETTE.show.aus(S.k(), S.tag).text; assert.match(t, /^Show: gepatzt hat Auftritt [1-5], „/); assert.doesNotMatch(t, /hat Nummer \d/);
});
