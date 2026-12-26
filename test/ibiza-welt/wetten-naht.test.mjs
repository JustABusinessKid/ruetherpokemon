// Ibiza-Welt, Paket „wetten“: Nahtstellen zu den Paketen der Runde vom 26.12.2026 (Abnahme auf dem zusammengeführten Stand).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE, stellen } from '../../js/ibiza/index.js';
import { BELEGUNG, zimmerVon, bewohner, daheim } from '../../js/ibiza/einbruch/bewohner.js';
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
