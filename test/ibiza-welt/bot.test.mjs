// Ibiza-Welt: Der Bot aus bot.mjs zählt richtig. Auf seine Zahlen stützen sich die Grenzen in langlauf.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bot } from './bot.mjs';

// Was getragen wird (Form „weg“), läuft über viele Runden, sein Blatt bleibt dabei offen. Der Bot zählte es bei jedem Blick aufs Blatt neu (Urlaub 11: gaeste-boxen 42-mal)
test('Der Bot zählt jede Aktivität einmal, auch was er über viele Runden trägt', () => {
  let vorher = -1, liefen = 0, lief = null, takte = 0;
  const { Z } = bot({ seed: 5, tage: 2, malen: false, melde: (tag, T, Z) => {
    if (tag) return;
    // nach dem ersten Morgen zählt der Test selbst mit: jede neue laufende Aktivität, die die Welt nach einem Takt hat. Dann bekommt der Bot die Musikbox in die Hand
    const takt = T.welt.takt; vorher = Z.akt;
    T.welt.takt = (...a) => { takt(...a); const A = T.welt.akt; if (A && A !== lief) { lief = A; liefen++; } if (A?.id === 'gaeste-boxen') takte++; };
    T.welt.tun({ aktivitaet: 'gaeste-boxen' }); assert.equal(T.welt.akt?.form, 'weg');
  } });
  assert.ok(takte > 100, `die Box wird über viele Runden getragen (${takte} Takte)`);
  assert.ok(Z.akt - vorher >= 1 && Z.akt - vorher <= liefen, `${Z.akt - vorher} gezählt, ${liefen} liefen`);
});
