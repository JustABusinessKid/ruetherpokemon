// v19 Feuerwerk (Spec §7.3): Effekte, Obergrenze, Finale im Schrittmodus, Formen, Gesichter-Raster, Rückrufe, Aufräumen.
// Ohne Browser: eine Canvas-Attrappe, die nur zählt, was aufgelegt wird.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createFireworks, TYPES, CAPS, FINALE_S, DIGITS, BTC, bitmapPoints, textPoints, sampleFace } from '../js/fireworks.js';

function mockCanvas(w = 360, h = 640) {
  const calls = { put: 0, clear: 0 };
  return {
    clientWidth: w, clientHeight: h, style: {}, calls,
    getContext: () => ({
      createImageData: (a, b) => ({ width: a, height: b, data: new Uint8ClampedArray(a * b * 4) }),
      putImageData() { calls.put++; }, clearRect() { calls.clear++; },
    }),
  };
}
// einfarbiges Testbild mit vier Vierteln: rot, grün, blau, weiß
function quadImage(s = 64) {
  const data = new Uint8ClampedArray(s * s * 4), col = [[220, 30, 20], [20, 200, 40], [30, 40, 210], [240, 240, 240]];
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) data.set([...col[(y < s / 2 ? 0 : 2) + (x < s / 2 ? 0 : 1)], 255], (y * s + x) * 4);
  return { w: s, h: s, data };
}
const key = (x, y) => x + ',' + y;
const set = bm => { const s = new Set(); for (let i = 0; i < bm.pts.length; i += 2) s.add(key(bm.pts[i], bm.pts[i + 1])); return s; };
// rAF-Attrappe: tick(ms) spielt das nächste Bild ab
function fakeRaf() {
  let cb = null, t = 0;
  globalThis.requestAnimationFrame = f => { cb = f; return 1; };
  globalThis.cancelAnimationFrame = () => { cb = null; };
  return {
    tick(ms) { t += ms; const f = cb; cb = null; f?.(t); return !!f; },
    pending: () => !!cb,
    restore() { delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame; },
  };
}

test('Schnittstelle: neun Effekte, alle Methoden da', () => {
  const fw = createFireworks(mockCanvas());
  assert.deepEqual(fw.TYPES, ['kugel', 'ring', 'weide', 'palme', 'crossette', 'knister', 'doppel', 'bitcoin', 'gesicht']);
  assert.equal(fw.TYPES, TYPES);
  for (const m of ['start', 'stop', 'launch', 'battery', 'finale', 'pause', 'step', 'count']) assert.equal(typeof fw[m], 'function', m);
  assert.equal(fw.count(), 0);
});

test('Jeder Effekt erzeugt Partikel und läuft sauber aus', () => {
  const peaks = {};
  for (const type of TYPES) {
    const c = mockCanvas(), fw = createFireworks(c, { faces: [quadImage()], quality: 'high', seed: 1 });
    fw.launch(180, 230, { type });
    assert.equal(fw.view().rockets, 1, type);
    let peak = 0, t = 0;
    for (; t < 15000 && (fw.count() || fw.view().rockets || t < 100); t += 16) { fw.step(16); peak = Math.max(peak, fw.count()); }
    assert.ok(peak >= 40, `${type}: ${peak} Partikel`);
    assert.equal(fw.count(), 0, type);
    assert.equal(fw.view().rockets, 0, type);
    assert.ok(c.calls.put > 10, type);
    peaks[type] = peak;
  }
  assert.ok(peaks.gesicht >= 32 * 32, 'Gesicht: ein Partikel je Rasterpunkt');
  assert.ok(peaks.weide > peaks.ring, 'Weide lässt Glut zurück');
});

test('Die Effekte unterscheiden sich: Crossette platzt zweimal, Knistern knistert, Doppelfarbe wechselt die Farbe', () => {
  const run = (type, cb = {}) => { const fw = createFireworks(mockCanvas(), { quality: 'high', seed: 2, ...cb }); fw.launch(180, 200, { type, color: 0, color2: 5 }); return fw; };
  let crackles = 0;
  const kn = run('knister', { onCrackle() { crackles++; } });
  for (let t = 0; t < 4000; t += 16) kn.step(16);
  assert.ok(crackles >= 3 && crackles <= 8, `Knistern: ${crackles}`); // gebündelt, höchstens alle 0,3 s
  // Crossette: nach dem ersten Knall (16 Sterne und etwas Schweif) werden es beim zweiten Platzen deutlich mehr
  const cr = run('crossette'); let first = 0, peak = 0;
  for (let t = 0; t < 3000; t += 16) { cr.step(16); if (!cr.view().rockets && !first) first = cr.count(); peak = Math.max(peak, cr.count()); }
  assert.ok(peak > first + 100, `Crossette: ${first} -> ${peak}`);
  // Doppelfarbe: früh rot (Palette 0), später blau (Palette 5)
  const hue = fw => { const v = fw.view(); let r = 0, b = 0; for (let o = 0; o < v.data.length; o += 4) { r += v.data[o] * v.data[o + 3]; b += v.data[o + 2] * v.data[o + 3]; } return r > b ? 'rot' : 'blau'; };
  const dp = run('doppel'); let t = 0;
  for (; dp.view().rockets || t < 100; t += 16) dp.step(16);
  for (let k = 0; k < 12; k++) dp.step(16);
  assert.equal(hue(dp), 'rot');
  for (let k = 0; k < 50; k++) dp.step(16);
  assert.equal(hue(dp), 'blau');
});

test('Obergrenze wird nie überschritten, auch unter Dauerfeuer', () => {
  for (const q of ['low', 'mid', 'high']) {
    const fw = createFireworks(mockCanvas(), { faces: [quadImage()], quality: q, seed: 3 });
    assert.equal(fw.quality().cap, CAPS[q]);
    let peak = 0;
    for (let t = 0; t < 6000; t += 16) {
      if (t % 160 === 0) { fw.launch(40 + (t * 7) % 280, 120 + (t * 3) % 200, { type: TYPES[(t / 160) % TYPES.length] }); fw.battery(180, 200); }
      fw.step(16); peak = Math.max(peak, fw.count());
      assert.ok(fw.count() <= CAPS[q]);
    }
    assert.ok(peak > CAPS[q] * 0.9, `${q}: Last reicht an den Deckel (${peak})`);
    for (let t = 0; t < 12000; t += 32) fw.step(32);
    assert.equal(fw.count(), 0);
  }
  assert.deepEqual(CAPS, { low: 900, mid: 1800, high: 3600 });
});

test('Finale: läuft im Schrittmodus genau 60 s, erfüllt das Promise und hält die Obergrenze', async () => {
  for (const q of ['low', 'high']) {
    const fw = createFireworks(mockCanvas(), { faces: [quadImage(), quadImage()], quality: q });
    let done = false;
    const p = fw.finale({ year: 2027 }); p.then(() => { done = true; });
    assert.equal(fw.finale({ year: 2027 }), p, 'zweiter Aufruf im Lauf: dasselbe Promise');
    let peak = 0;
    for (let i = 1; i < FINALE_S * 10; i++) { fw.step(100); peak = Math.max(peak, fw.count()); assert.ok(fw.count() <= CAPS[q]); }
    await null; await null;
    assert.equal(done, false, 'nach 59,9 s noch nicht fertig');
    fw.step(100);
    await p;
    assert.equal(done, true);
    assert.equal(fw.view().time, 60000);
    assert.ok(peak > CAPS[q] * 0.8, `${q}: ${peak}`);
    for (let t = 0; t < 10000; t += 50) fw.step(50);
    assert.equal(fw.count(), 0);
    assert.ok(fw.view().data.every(v => v === 0), 'Himmel am Ende leer');
  }
});

test('Finale: Abschnitte der Choreografie (Countdown, Jahreszahl, Wellen, Gesichter, Goldregen, ₿)', () => {
  const bangs = [], whistles = [];
  let t = 0;
  const fw = createFireworks(mockCanvas(), { faces: Array(5).fill(quadImage()), quality: 'high', onBang: b => bangs.push({ t, ...b }), onWhistle: () => whistles.push(t) });
  fw.finale({ year: 2027 });
  const count = {}, bright = {};
  const lit = () => { const v = fw.view(); let k = 0; for (let o = 3; o < v.data.length; o += 4) if (v.data[o] > 40) k++; return k / (v.w * v.h); };
  for (t = 20; t <= 60000; t += 20) {
    fw.step(20);
    if (t % 500 === 0) { count[t] = fw.count(); bright[t] = lit(); }
  }
  // Countdown: zehn Schläge im Sekundentakt, der zehnte ist die Jahreszahl mit vollem Knall
  for (let s = 0; s < 10; s++) assert.ok(bangs.some(b => Math.floor(b.t / 1000) === s), `Ziffer in Sekunde ${s}`);
  assert.ok(bangs.some(b => b.t >= 10000 && b.t < 10600 && b.power === 1), 'Jahreszahl knallt mit voller Stärke');
  // Wellen steigern sich: Raketenstarts je Abschnitt
  const starts = (a, b) => whistles.filter(w => w >= a * 1000 && w < b * 1000).length;
  const [w1, w2, w3] = [starts(14.6, 22), starts(22.2, 29), starts(29.2, 35.2)];
  assert.ok(w1 >= 10 && w2 / 6.8 > 1.5 * w1 / 7.4 && w3 / 6 > 1.2 * w2 / 6.8, `Wellen ${w1}/${w2}/${w3}`); // Starts je Sekunde steigen
  // Fünf Gesichter nacheinander: fünf Knalle mit voller Stärke zwischen 38 und 50 s, je rund 2,5 s auseinander
  const faces = bangs.filter(b => b.t > 37500 && b.t < 50500 && b.power === 1).map(b => b.t);
  assert.equal(faces.length, 5);
  for (let i = 1; i < 5; i++) assert.ok(faces[i] - faces[i - 1] > 2000 && faces[i] - faces[i - 1] < 3000);
  // Gesicht steht: großer deckender Fleck; Goldregen: Funken über den ganzen Schirm; ₿ steht um Sekunde 56
  assert.ok(count[39500] >= 1024 && bright[39500] > 0.25, 'erstes Gesicht steht');
  assert.ok(count[53000] > 1500, 'Goldregen');
  assert.ok(bangs.some(b => b.t > 53000 && b.t < 54500 && b.color === '#ffc94c' && b.power === 0.9), 'das große ₿ in Gold');
  assert.ok(bright[56000] > 0.08, '₿ steht');
  assert.equal(count[60000], 0);
});

test('Finale: die Choreografie ist bei gleichem Aufruf gleich', () => {
  const run = (fw, log) => { fw.finale({ year: 2027 }); for (let i = 0; i < 2400; i++) { fw.step(25); log.push(fw.count()); } };
  const logs = [[], [], []], mk = i => createFireworks(mockCanvas(), { quality: 'mid', seed: i * 99, onBang: b => logs[i].push(`${b.color}|${b.power}|${b.x.toFixed(1)}|${b.y.toFixed(1)}`) });
  const a = mk(0), b = mk(1);
  // b hat vorher schon etwas anderes gemacht: darf das Finale nicht verändern
  b.launch(100, 100, { type: 'kugel' }); for (let i = 0; i < 50; i++) b.step(16); logs[1].length = 0;
  run(a, logs[0]); run(b, logs[1]);
  assert.ok(logs[0].length > 2500);
  assert.deepEqual(logs[1], logs[0]);
  // und ein zweites Mal auf derselben Instanz
  logs[2] = logs[0].splice(0); for (let i = 0; i < 200; i++) a.step(50);
  run(a, logs[0]);
  assert.deepEqual(logs[0], logs[2]);
});

test('Ziffern: zehn verschiedene 5×7-Bilder mit der erwarteten Form', () => {
  const seen = new Set();
  for (let d = 0; d <= 9; d++) {
    const bm = bitmapPoints(DIGITS[d]);
    assert.equal(bm.w, 5); assert.equal(bm.h, 7);
    assert.ok(bm.pts.length / 2 >= 10 && bm.pts.length / 2 <= 24, `Ziffer ${d}`);
    seen.add(DIGITS[d]);
  }
  assert.equal(seen.size, 10);
  // Die 1: Senkrechte in der Mitte, Fähnchen links oben, Fuß unten
  assert.deepEqual([...set(bitmapPoints(DIGITS[1]))].sort(), ['2,0', '1,1', '2,1', '2,2', '2,3', '2,4', '2,5', '1,6', '2,6', '3,6'].sort());
  // Die 7: Balken oben, nichts in der linken Spalte darunter
  const seven = set(bitmapPoints(DIGITS[7]));
  for (let x = 0; x < 5; x++) assert.ok(seven.has(key(x, 0)));
  for (let y = 1; y < 7; y++) assert.ok(!seven.has(key(0, y)));
  // Die 8 und die 0 sind links-rechts-symmetrisch bis auf den Schrägstrich der 0; die 8 hat zwei Löcher
  const eight = set(bitmapPoints(DIGITS[8]));
  for (const p of eight) { const [x, y] = p.split(',').map(Number); assert.ok(eight.has(key(4 - x, y))); }
  assert.ok(!eight.has('2,1') && !eight.has('2,5') && eight.has('2,3'));
  // Ziffernfolge: 5 breit, eine Spalte Abstand
  const y = textPoints(2027);
  assert.equal(y.w, 23); assert.equal(y.h, 7);
  assert.equal(y.pts.length, [2, 0, 2, 7].reduce((n, d) => n + bitmapPoints(DIGITS[d]).pts.length, 0));
  assert.equal(textPoints('10').w, 11);
  assert.ok(set(textPoints('10')).has('6,3'), 'die 0 beginnt in Spalte 6');
});

test('₿: Stamm, zwei Bäuche mit Löchern, je zwei Striche oben und unten', () => {
  const bm = bitmapPoints(BTC), s = set(bm);
  assert.equal(bm.w, 11); assert.equal(bm.h, 16);
  for (const y of [0, 1, 14, 15]) assert.deepEqual([...Array(11).keys()].filter(x => s.has(key(x, y))), [3, 6], `Striche in Zeile ${y}`);
  for (let y = 2; y <= 13; y++) assert.ok(s.has(key(1, y)) && s.has(key(2, y)), `Stamm in Zeile ${y}`);
  for (const [x, y] of [[4, 5], [5, 5], [5, 10], [6, 10]]) assert.ok(!s.has(key(x, y)), `Loch bei ${x},${y}`);
  assert.ok(s.has('5,7') && s.has('5,8'), 'Steg zwischen den Bäuchen');
  assert.ok(s.has('10,10') && !s.has('10,5'), 'unterer Bauch ragt weiter heraus');
});

test('Gesichter-Raster nimmt die Bildfarben und steht deckend am Himmel', () => {
  const im = quadImage(64);
  for (const n of [2, 24, 32]) {
    const g = sampleFace(im.data, 64, 64, n), at = (x, y) => [...g.subarray((y * n + x) * 4, (y * n + x) * 4 + 4)];
    assert.equal(g.length, n * n * 4);
    assert.deepEqual(at(0, 0), [220, 30, 20, 255]);
    assert.deepEqual(at(n - 1, 0), [20, 200, 40, 255]);
    assert.deepEqual(at(0, n - 1), [30, 40, 210, 255]);
    assert.deepEqual(at(n - 1, n - 1), [240, 240, 240, 255]);
  }
  // Mittelung: 2×2 Bildpunkte in einem Rasterpunkt
  assert.deepEqual([...sampleFace(new Uint8ClampedArray([10, 20, 30, 255, 30, 40, 50, 255, 50, 60, 70, 255, 70, 80, 90, 255]), 2, 2, 1)], [40, 50, 60, 255]);
  // Am Himmel: eine Sekunde nach dem Knall stehen die vier Viertel in ihren Farben, voll deckend, mit hellem Rand
  const fw = createFireworks(mockCanvas(), { faces: [im], quality: 'high', seed: 4 });
  fw.launch(180, 240, { type: 'gesicht', face: 0 });
  let t = 0;
  for (; fw.view().rockets; t += 16) fw.step(16);
  assert.equal(fw.count() >= 32 * 32 + 4 * 33, true);
  for (let k = 0; k < 62; k++) fw.step(16);
  const v = fw.view(), px = (x, y) => [...v.data.subarray((Math.round(y) * v.w + Math.round(x)) * 4, (Math.round(y) * v.w + Math.round(x)) * 4 + 4)];
  const cx = 180 / v.cell, cy = 240 / v.cell, near = (got, want) => got.every((c, i) => Math.abs(c - want[i]) <= 8);
  assert.ok(near(px(cx - 24, cy - 24), [220, 30, 20, 255]), 'oben links rot: ' + px(cx - 24, cy - 24));
  assert.ok(near(px(cx + 24, cy - 24), [20, 200, 40, 255]), 'oben rechts grün');
  assert.ok(near(px(cx - 24, cy + 24), [30, 40, 210, 255]), 'unten links blau');
  assert.ok(near(px(cx + 24, cy + 24), [240, 240, 240, 255]), 'unten rechts weiß');
  // Rand: gleich außerhalb des 96 Zellen breiten Bildes hell, zwei Zellen weiter dunkel
  const edge = px(cx - 49, cy - 10);
  assert.ok(edge[3] > 150 && edge[0] > 180 && edge[1] > 170, 'heller Rand: ' + edge);
  assert.equal(px(cx - 54, cy - 10)[3], 0);
  // danach fällt es als Funken herab und verschwindet
  for (let k = 0; k < 400; k++) fw.step(16);
  assert.equal(fw.count(), 0);
});

test('Fehlende Gesichter brechen nichts: Der Effekt fällt auf eine Kugel zurück', () => {
  const bangs = [];
  const fw = createFireworks(mockCanvas(), { faces: ['sprites/gibtsnicht.png'], quality: 'high', seed: 6, onBang: b => bangs.push(b) }); // in Node lädt kein Bild
  fw.launch(180, 200, { type: 'gesicht' });
  let peak = 0;
  for (let t = 0; t < 6000; t += 16) { fw.step(16); peak = Math.max(peak, fw.count()); }
  assert.ok(peak > 80 && peak < 400, `Kugel statt Gesicht: ${peak}`);
  assert.equal(bangs.length, 1); assert.equal(bangs[0].power, 0.7);
  assert.equal(fw.count(), 0);
  // ganz ohne faces und ohne Rückrufe
  const bare = createFireworks(mockCanvas());
  bare.launch(100, 100, { type: 'gesicht' }); bare.battery(100, 100);
  for (let t = 0; t < 8000; t += 40) bare.step(40);
  assert.equal(bare.count(), 0);
  // ohne 2D-Kontext (und ganz ohne Canvas) läuft die Logik weiter
  for (const c of [{}, undefined]) { const f = createFireworks(c); f.launch(50, 50, { type: 'ring' }); for (let t = 0; t < 1500; t += 16) f.step(16); assert.ok(f.count() > 0); }
});

test('Rückrufe: Pfeifen beim Start, Knall verzögert nach der Explosion, höher = später', () => {
  const delay = y => {
    let t = 0, bang = null, whistle = null, boom = null;
    const fw = createFireworks(mockCanvas(), { quality: 'high', seed: 7, onBang: b => { bang = { t, ...b }; }, onWhistle: w => { whistle = { t, ...w }; } });
    fw.launch(200, y, { type: 'kugel', color: 3, scale: 1 });
    assert.equal(whistle.t, 0); assert.equal(whistle.x, 200); assert.ok(whistle.duration > 0.5);
    for (t = 4; t < 4000 && !bang; t += 4) { fw.step(4); if (boom == null && !fw.view().rockets) { boom = t; assert.equal(bang, null, 'kein Knall im Bild der Explosion'); } }
    assert.equal(bang.color, '#3fe6cd'); assert.equal(bang.power, 0.7);
    assert.equal(bang.x, 200); assert.equal(bang.y, y);
    return bang.t - boom;
  };
  const high = delay(60), low = delay(500);
  assert.ok(low >= 60, `tief: ${low} ms`);
  assert.ok(high > low + 150, `hoch ${high} ms, tief ${low} ms`);
  assert.ok(high < 500);
  // Ein Fehler im Rückruf hält nichts an
  const fw = createFireworks(mockCanvas(), { onBang() { throw new Error('kaputt'); }, onWhistle() { throw new Error('kaputt'); } });
  fw.launch(100, 100, { type: 'ring' });
  for (let t = 0; t < 5000; t += 16) fw.step(16);
  assert.equal(fw.count(), 0);
});

test('battery: fünf Schuss kurz nacheinander', () => {
  const w = []; let t = 0;
  const fw = createFireworks(mockCanvas(), { seed: 8, onWhistle: () => w.push(t) });
  fw.battery(180, 200);
  for (t = 10; t < 2000; t += 10) fw.step(10);
  assert.equal(w.length, 5);
  assert.ok(w[4] - w[0] >= 600 && w[4] - w[0] <= 800);
  for (let i = 1; i < 5; i++) assert.ok(w[i] > w[i - 1]);
});

test('stop() räumt auf: ohne rAF sofort, mit rAF brennt es aus und der Takt endet', () => {
  // ohne rAF (Node, verstecktes Pane): sofort leer
  const c = mockCanvas(), fw = createFireworks(c, { seed: 9 });
  fw.start({ auto: true });
  for (let t = 0; t < 8000; t += 16) fw.step(16);
  assert.ok(fw.count() > 0 || fw.view().rockets > 0 || fw.view().smoke > 0, 'Dauerbetrieb schießt von selbst');
  let ended = false; fw.finale({ year: 2027 }).then(() => { ended = true; });
  fw.step(500);
  fw.stop();
  assert.equal(fw.count(), 0); assert.equal(fw.view().rockets, 0); assert.equal(fw.view().smoke, 0);
  assert.ok(fw.view().data.every(v => v === 0));
  assert.ok(c.calls.clear > 0);
  fw.step(5000);
  assert.equal(fw.count(), 0, 'nach stop() kommt nichts mehr');
  return Promise.resolve().then(() => {
    assert.equal(ended, true, 'stop() lässt ein laufendes Finale nicht hängen');
    // mit rAF
    const raf = fakeRaf();
    try {
      const c2 = mockCanvas(), f2 = createFireworks(c2, { seed: 10, quality: 'high' });
      assert.equal(raf.pending(), false, 'vor start() läuft kein rAF');
      f2.start({ auto: true });
      assert.equal(raf.pending(), true);
      for (let i = 0; i < 400; i++) raf.tick(16);
      assert.ok(f2.count() > 0 || f2.view().rockets > 0);
      f2.pause(true); assert.equal(raf.pending(), false, 'pause hält den Takt an');
      const frozen = f2.view().time; f2.pause(false); assert.equal(raf.pending(), true);
      assert.equal(f2.view().time, frozen);
      f2.launch(180, 200, { type: 'weide' });
      f2.stop();
      assert.equal(raf.pending(), true, 'brennt noch aus');
      let frames = 0; while (raf.tick(16) && frames < 2000) frames++;
      assert.ok(frames > 60 && frames < 2000, `ausgebrannt nach ${frames} Bildern`);
      assert.equal(raf.pending(), false, 'kein rAF mehr');
      assert.equal(f2.count(), 0); assert.equal(f2.view().rockets, 0);
      assert.ok(f2.view().data.every(v => v === 0), 'Canvas leer');
      assert.ok(c2.calls.clear > 0);
      // eigene Rakete ohne start(): Takt läuft an und endet von selbst
      f2.launch(100, 100, { type: 'ring' });
      assert.equal(raf.pending(), true);
      frames = 0; while (raf.tick(16) && frames < 2000) frames++;
      assert.equal(raf.pending(), false); assert.equal(f2.count(), 0);
    } finally { raf.restore(); }
  });
});

test("quality 'auto': unter 40 Bildern je Sekunde halbiert sich die Dichte, feste Stufen bleiben", () => {
  const raf = fakeRaf();
  try {
    const load = fw => { for (let i = 0; i < 12; i++) fw.launch(30 + i * 25, 150 + (i % 3) * 60, { type: 'weide' }); };
    const auto = createFireworks(mockCanvas(), { quality: 'auto', seed: 11 }), q0 = auto.quality();
    assert.ok(q0.cap === CAPS.high || q0.cap === CAPS.mid);
    load(auto);
    for (let i = 0; i < 120; i++) { raf.tick(40); assert.ok(auto.count() <= auto.quality().cap); } // 25 Bilder je Sekunde
    const q1 = auto.quality();
    assert.ok(q1.density <= q0.density / 2, `Dichte ${q0.density} -> ${q1.density}`);
    assert.ok(q1.cap >= CAPS.low && q1.cap < q0.cap);
    auto.stop(); while (raf.tick(16));
    const fast = createFireworks(mockCanvas(), { quality: 'auto', seed: 11 });
    load(fast);
    for (let i = 0; i < 300; i++) raf.tick(16); // 60 Bilder je Sekunde: bleibt
    assert.deepEqual(fast.quality(), q0);
    fast.stop(); while (raf.tick(16));
    const fixed = createFireworks(mockCanvas(), { quality: 'high', seed: 11 });
    load(fixed);
    for (let i = 0; i < 120; i++) raf.tick(40);
    assert.deepEqual(fixed.quality(), { level: 'high', cap: 3600, density: 1 });
  } finally { raf.restore(); }
});

test('Canvas: grobes Raster, passt sich Größe und Geräte-Pixel-Faktor an', () => {
  const c = mockCanvas(360, 640), fw = createFireworks(c);
  assert.equal(c.width, 180); assert.equal(c.height, 320); // 2 CSS-Pixel je Zelle
  assert.equal(c.style.imageRendering, 'pixelated');
  fw.launch(180, 200, { type: 'kugel' }); fw.step(16);
  c.clientWidth = 640; c.clientHeight = 360; fw.step(16); // gedreht: beim nächsten Schritt angepasst
  assert.equal(c.width, 320); assert.equal(c.height, 180);
  assert.equal(fw.view().data.length, 320 * 180 * 4);
  globalThis.devicePixelRatio = 2.625; // krumme Geräte: ganze Geräte-Pixel je Zelle
  try {
    const c2 = mockCanvas(412, 915), f2 = createFireworks(c2), cell = f2.view().cell;
    assert.ok(Math.abs(cell * 2.625 - Math.round(cell * 2.625)) < 1e-9);
    assert.ok(c2.width >= 170 && c2.width <= 210);
  } finally { delete globalThis.devicePixelRatio; }
  // großes Tablet: die kurze Seite bleibt bei rund 190 Zellen, der Aufwand je Bild damit begrenzt
  const big = mockCanvas(1024, 1366); createFireworks(big);
  assert.ok(big.width >= 180 && big.width <= 215, String(big.width));
});
