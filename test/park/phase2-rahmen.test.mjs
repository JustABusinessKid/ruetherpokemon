// Rahmen-Ergänzung, die das Paket phase2 braucht: blick().zoom wählt den Ausschnitt. Gemessen an der echten Kamera aus js/quest/view.js, Bild für Bild,
// mit dem echten Ausblick des Pakets als Ziel (dieselben Zeilen wie im Paket bahnen).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Q, schicht as S, laeuft } from '../../js/park/phase2/bild.js';
import { welt, waehle, punkt, laufe } from './nacht-hilfe.mjs';

const kamera = zoom => { // camera() aus view.js mit eigenen Ständen; das Bild ist 412 mal 780, die Karte 430 mal 410 Felder
  const quelle = readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8').match(/\n {2}function camera\(\) \{[\s\S]*?\n {2}\}\r?\n/)[0];
  return new Function('start', 'blick', `const TILE = 32, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), blickpunkt = l => l[0], pos = u => u, traegtLast = () => false, st = { w: 430, h: 410, units: [{ x: 71, y: 283 }] }, sel = [0], vw = 412, vh = 780, frameDt = 16, welt = { blick };
    let follow = true, geschwenkt = false, vorZoom = 0, zoom = start, cam = { x: 71 * TILE, y: 283 * TILE }; ${quelle}
    return { bilder(n) { for (let i = 0; i < n; i++) camera(); return zoom; }, zieht() { follow = false; }, befiehlt() { follow = true; } };`)(zoom, () => S.blick('park'));
};
const steigt = () => { const T = welt({ zeit: '10:00', x: 71, y: 283 }); T.S().flags['eigentuemer-phase2'] = 'an'; T.vor(1); punkt(T, Q('ausblick')); waehle(T, /Hochsteigen/); return T; };

test('Rahmen: blick().zoom zieht den Ausschnitt weich auf; wird abgebrochen, kommt der eigene Ausschnitt zurück, egal welcher es war', () => {
  for (const eigen of [1.25, 0.7, 2.1]) {
    const T = steigt(), K = kamera(eigen); laufe(T, 12); const weit = K.bilder(200); assert.ok(weit < 0.15, `aufgezogen: ${weit}`);
    T.welt.aktKnopf('ab'); T.welt.takt(16); assert.equal(laeuft(), null); assert.ok(K.bilder(20) > weit, 'es geht sofort zurück'); assert.equal(K.bilder(220), eigen, 'nach dreieinhalb Sekunden wieder der eigene Ausschnitt');
  }
});
test('Rahmen: Wer während der Fahrt selbst schiebt, bekommt seinen Ausschnitt mit dem nächsten Befehl zurück', () => {
  const T = steigt(), K = kamera(1.25); laufe(T, 12); K.bilder(200); K.zieht(); T.welt.aktKnopf('ab'); T.welt.takt(16); assert.ok(K.bilder(50) < 0.15); K.befiehlt(); assert.equal(K.bilder(240), 1.25);
});
