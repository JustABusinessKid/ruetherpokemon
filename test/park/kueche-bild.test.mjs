// Park-Welt, Bildschicht „kueche“: läuft ohne Bildschirm, nur bei offenem Lokal, Bons nach dem Verkauf
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN } from './hilfe.mjs';
import schicht, { KUECHEN } from '../../js/park/bild/kueche.js';

const flaeche = () => { const l = []; return { l, set fillStyle(v) { this.f = v; }, fillRect(x, y, w, h) { assert.ok([x, y, w, h].every(Number.isFinite)); l.push(this.f); } }; };
test('Jede Küche arbeitet, wenn das Lokal offen hat, und ist still, wenn es zu ist', () => {
  for (const karte of schicht.karten) {
    const L = KARTEN[karte].layouts[0], [w, h] = [Math.max(...L.map.map(z => z.length)), L.map.length]; for (const [art, x, y] of KUECHEN[karte].geraete) assert.ok(x > 0 && x < w && y > 0 && y < h, `${karte} ${art}`);
    let t = 5000; const male = zeit => { const T = testWelt(); T.welt.stelle({ zeit }); T.view(); T.vor(1); const g = flaeche(); t += 2000; const c = { t, view: { x0: 0, y0: 0, x1: w, y1: h }, TILE: 48, karte, kx: () => T.welt.kontext() }; schicht.boden(g, c); schicht.kronen(g, c); return [g.l.length, schicht.licht(c)]; };
    const offen = { 'park-schornstein-lounge': '09:30', 'park-premium-lounge': '12:00' }[karte] || '18:30';
    if (karte !== 'park-expeditionscafe') assert.ok(male(offen)[0] > 0, `${karte} um ${offen}`); else assert.ok(male('09:00')[0] > 0, karte);
    assert.deepEqual(male('03:30'), [0, []], `${karte} nachts`);
  }
});
