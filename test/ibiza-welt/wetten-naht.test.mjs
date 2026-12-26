// Ibiza-Welt, Paket „wetten“: Nahtstellen zu den Paketen der Runde vom 26.12.2026 (Abnahme auf dem zusammengeführten Stand).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE, stellen } from '../../js/ibiza/index.js';
import { BELEGUNG, zimmerVon, bewohner, daheim } from '../../js/ibiza/einbruch/bewohner.js';
import { schlaf } from '../../js/ibiza/wetten/welt.js';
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
