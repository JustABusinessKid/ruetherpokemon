// Park-Welt, Paket „dschungel“: die Bildschicht. Eine Attrappe spielt die Zeichenfläche und schreibt mit, was gemalt wird; Klang und Fahrbetrieb kommen aus einem Kontext von Hand.
import test from 'node:test';
import assert from 'node:assert/strict';

const flaeche = () => { const g = new Proxy({ rufe: [], globalAlpha: 1 }, { get: (z, k) => (k in z ? z[k] : (...a) => { z.rufe.push([k, z.globalAlpha, z.fillStyle, ...a]); }), set: (z, k, v) => { z[k] = v; return true; } }); return g; };
globalThis.document = { createElement: () => ({ getContext: flaeche }) };
const B = await import('../../js/park/bild/dschungel.js'), { setSimulation } = await import('../../js/park/simwelt.js'), bild = B.default;

// Der Sturz ist das Boot der Bahn: seine Uhr so stellen, dass es bei Sekunde s steht (0 oben an der Kante)
const Lauf = await import('../../js/park/bahnen/lauf.js'), { wagenBei, sekBeiMeter } = await import('../../js/park/bahnen/plan.js');
function boot(s, ms) { Lauf.vergiss(); const U = Lauf.stelleUhr(B.WW, 'faehrt'); for (let i = 0; i < 1300; i++) { const S = B.sturz({ ms }); if (Math.abs(S.s - s) < 0.06) return S; U.e += 0.05; } throw new Error(`kein Boot bei ${s}`); }
const lage = (o = {}) => ({ ms: 0, tag: 20487, min: 720, ereignisse: [], wind: { x: 1, y: 0, kraft: 0.2 }, wetter: { schoen: true, klar: true, naesse: 0, nebel: 0, faellt: 0, staerke: 0 }, ...o });
const HELL = { sonne: [1, 1, 1], schatten: [1, 1, 1], dunkel: 0, lampen: 0, ruhe: 0 }, NACHT = { sonne: [0.3, 0.3, 0.5], schatten: [0.2, 0.2, 0.4], dunkel: 1, lampen: 1, ruhe: 0 };
function c(x, y, o = {}) {
  const L = lage(o.L), toene = [], s = { flags: {}, ...o.s };
  return { L, t: o.t ?? 5000, echt: o.t ?? 5000, view: { x0: x - 7, y0: y - 12, x1: x + 7, y1: y + 12 }, TILE: 32, karte: 'park', s, hell: { ...HELL, ...o.hell }, u: { x, y }, v: { st: { units: [{ i: 0, x, y }] } }, toene, kx: () => ({ l: L, s, env: { ton: q => toene.push(q) } }) };
}
const male = q => { const g = flaeche(); bild.takt(q, 16); bild.boden(g, q); const n = g.rufe.length; bild.kronen(g, q); return { g, unten: g.rufe.slice(0, n), oben: g.rufe.slice(n) }; };
const bilder = l => l.filter(r => r[0] === 'drawImage').length;
setSimulation(null); // ohne Simulation gilt die Uhr

test('Tiefe: an jedem der drei Tore wächst der Dschungel über den Weg, ohne Sprung', () => {
  const wege = { hafen: [[238, 163], [252, 161], [262, 157], [268, 152], [271, 140]], maschinen: [[281, 236], [282, 229], [284, 222], [289, 209], [290, 190]], polar: [[403, 224], [400, 209], [404, 200], [405, 194], [394, 180]] };
  for (const [tor, l] of Object.entries(wege)) {
    let vor = 0, sprung = 0, ende = 0;
    for (let i = 1; i < l.length; i++) for (let k = 0; k <= 20; k++) { const d = B.tiefe(l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k / 20, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k / 20); sprung = Math.max(sprung, Math.abs(d - vor)); vor = ende = d; }
    assert.equal(B.tiefe(...l[0]), 0, `${tor}: draußen ist kein Dschungel`); assert.ok(ende > 0.95, `${tor}: innen ganz (${ende})`); assert.ok(sprung < 0.08, `${tor}: größter Schritt ${sprung.toFixed(3)}`);
  }
  assert.equal(B.tiefe(280, 420), 0);
  assert.deepEqual([[251, 161], [281, 229], [403, 210], [300, 140]].map(p => B.tor(...p)?.id ?? null), ['hafen', 'maschinen', 'polar', null]);
});

test('Licht: im Tor wird es dunkel, in der Klimaschleuse kalt, draußen bleibt es, wie es war', () => {
  const an = (x, y) => { B.probe(); bild.takt(c(x, y), 16); return bild.hell(HELL); };
  assert.equal(an(280, 420), HELL); const drin = an(300, 140), schleuse = an(403, 211);
  assert.ok(drin.sonne[1] > 0.95 && drin.sonne[0] < drin.sonne[1], 'ein wenig grün'); assert.ok(schleuse.sonne[2] < 0.7 && schleuse.sonne[0] < schleuse.sonne[2], 'dunkel und blau');
});

test('Der Sturz ist das Boot der Bahn: Es fällt auf der gemalten Rutsche immer schneller, schlägt im See auf und fährt unter die Pyramide zurück', () => {
  const auf = sekBeiMeter(B.WW, B.STURZ.meter), an = s => wagenBei(B.WW, auf + s)[0], y = [-2.6, -2, -1.4, -0.8, -0.2].map(s => an(s).y), weg = y.slice(1).map((v, i) => v - y[i]);
  assert.ok(weg.every((v, i) => v > 0 && (!i || v > weg[i - 1])), `schneller: ${weg.map(v => v.toFixed(1))}`); assert.ok(Math.hypot(an(0).x - B.SEE[0], an(0).y - B.SEE[1]) < 1, 'der Aufschlag liegt, wo die Gischt steigt');
  for (let s = -3; s < 32; s += 0.5) { const w = an(s); if (w.karte === 'park') assert.ok(w.x > 347.5 && w.x < 361 && w.y > 145 && w.y < 190.5, `${s}: ${w.x.toFixed(1)}/${w.y.toFixed(1)} im See`); }
  const eins = boot(2, 1000), U = Lauf.uhr(B.WW); assert.ok(Math.abs(B.sturz({ ms: 2500 }).s - eins.s - 1.5) < 0.06, 'wer nachfragt, holt die Uhr nach'); const e = U.e; Lauf.takte(B.WW, 1.5, 2500); assert.equal(U.e, e, 'und die Schicht rechnet es nicht doppelt');
  const an2 = (min, extra = {}) => { B.probe(); boot(6, 2500); return male(c(354, 176, { L: { ms: 2500, min, ...extra }, t: 2500 })).unten.filter(r => r[0] === 'fillRect' && r[2] === '#E6F8FF').length; };
  assert.ok(an2(720) > 20, 'mittags laufen Ringe über den See'); assert.equal(an2(1300), 0, 'nach Schluss nicht'); assert.equal(an2(720, { wetter: { gewitter: true, naesse: 1, nebel: 0 } }), 0, 'bei Gewitter nicht');
});

test('Man hört ihn im ganzen Dschungel, mit dem Weg leiser und später; im Hafen nicht', () => {
  const hoere = (x, y) => { B.probe(); boot(B.STURZ.kippt + B.STURZ.faellt - 0.2, 3300); const l = []; for (let ms = 3300; ms < 5400; ms += 20) { const q = c(x, y, { L: { ms }, t: ms }); bild.takt(q, 20); for (const w of q.toene) if (!Array.isArray(w) && w.type === 'sawtooth' && w.f < 200) l.push([ms, w.g]); } return l[0]; };
  const nah = hoere(354, 196), mitte = hoere(300, 142), tor = hoere(262, 157);
  assert.ok(nah && mitte && tor, 'am See, am Pfad der Ahnen und am Wurzeltunnel zu hören'); assert.ok(nah[1] > mitte[1] && mitte[1] > tor[1] && tor[1] > 0.004); assert.ok(nah[0] < mitte[0] && mitte[0] < tor[0], 'der Schall braucht seine Zeit');
  assert.equal(hoere(230, 170), undefined);
});

test('Und man sieht ihn: Steht die Pyramide außerhalb des Bildes, steigt an ihrem Rand der Dunst auf', () => {
  const rand = B.amRand({ x0: 293, y0: 130, x1: 307, y1: 154 }); assert.equal(rand[0], 307, 'die Pyramide steht im Osten'); assert.equal(B.amRand({ x0: 347, y0: 160, x1: 361, y1: 184 }), null);
  const an = min => { B.probe(); boot(5.1, 4600); return bilder(male(c(300, 142, { L: { ms: 4600, min } })).oben); };
  assert.equal(an(1199) - an(1201), 9, 'eine Minute vor Schluss neun Ballen mehr als danach');
});

test('Trommeln: am Tag alle paar Takte, bei der Zeremonie durch, nach Schluss nie', () => {
  const zaehle = (min, ereignisse = []) => { B.probe(); let n = 0; for (let t = 0; t < 20_000; t += 40) { const q = c(312, 170, { L: { ms: 12_000, min, ereignisse }, t }); bild.takt(q, 40); n += q.toene.filter(w => w.f === 96).length; } return n; };
  const tag = zaehle(720), fest = zaehle(720, ['dschungel-trommeln']); assert.ok(tag >= 6 && fest > 2 * tag, `${tag} und ${fest} tiefe Schläge`); assert.equal(zaehle(1300), 0);
});

test('Nebel: am Morgen dicht, der Merker des Nebelmeisters stellt ihn; im Bild sind es entsprechend mehr Bänke', () => {
  const s = n => ({ flags: { [B.NEBEL]: n } }), L = lage(), frueh = lage({ min: 400 });
  assert.ok(B.nebel(frueh, {}) > B.nebel(L, {}) && B.nebel(L, s(0)) < B.nebel(L, {}) && B.nebel(L, {}) < B.nebel(L, s(2)) && B.nebel(lage({ ereignisse: ['dschungel-nebelstoss'] }), {}) > B.nebel(L, {}));
  const dichte = n => { B.probe(); return male(c(300, 142, { s: s(n) })).oben.filter(r => r[0] === 'drawImage' && r[6] === 288).reduce((q, r) => q + r[1], 0); };
  assert.ok(dichte(2) > dichte(0) * 1.5);
  const schleier = (n, ereignisse) => { B.probe(); return male(c(275, 115, { s: s(n), L: { ereignisse } })).oben.filter(r => r[0] === 'fillRect' && r[2] === '#E6EFEC').reduce((q, r) => q + r[1], 0); };
  for (const n of [0, 1, 2]) assert.ok(schleier(n, ['dschungel-nebelstoss']) > 0.3, `alle Düsen auf einmal: dicht, auch nach Stufe ${n}`); assert.equal(schleier(0, []), 0);
});

test('Frühling: Blüten auf den Kronen, Blätter am Boden, mehr Falter; ohne den Merker keine', () => {
  const an = s => { B.probe(); return bilder(male(c(262, 214, { s })).oben); }, ohne = an({ flags: {} });
  for (const w of ['fruehling', 'fruehlingserwachen', 'Frühling']) assert.ok(an({ flags: { 'eigentuemer-jahreszeit': w } }) > ohne + 10, w);
  assert.equal(an({ flags: { 'eigentuemer-jahreszeit': 'winter' } }), ohne);
});

test('Nachts: Wasser in Grün und Gold, Statuen golden, Kronen grün; bei Stromausfall bleibt es dunkel', () => {
  const l = (x, y, hell) => bild.licht(c(x, y, { L: { min: 1150 }, hell }));
  const f = [0, 2600 * Math.PI].map(t => B.farbe(t + 2600 * Math.PI / 2)); assert.ok(f[0][0] > 0.95 && f[1][0] < 0.3 && f[1][1] > 0.95, 'erst Gold, dann Grün');
  assert.ok(l(263, 138, NACHT).length >= 4); assert.ok(l(330, 180, NACHT).some(q => q[3][0] === 1 && q[3][2] < 0.3)); assert.deepEqual(l(263, 138, HELL), []); assert.deepEqual(l(263, 138, { ...NACHT, ohneStrom: true }), []);
});

test('Vögel: Wer an ein Totem herantritt, scheucht den Papagei auf; nach einer Dreiviertelminute sitzt er wieder da', () => {
  B.probe(); const an = (x, t) => male(c(x, 106, { t })).oben.filter(r => r[0] === 'drawImage' && r[4] === Math.round(275.4 * 32) - 7 && Math.abs(r[5] - 104.6 * 32 + 16) < 4).length;
  assert.equal(an(284, 1000), 1); assert.equal(an(276, 2000), 0); assert.equal(an(284, 9000), 0); assert.equal(an(284, 48_000), 1);
});

test('Aus dem warmen Dschungel in die Kälte: Die Gruppe dampft; wer nur kurz drin war, nicht', () => {
  const an = sek => { B.probe(); for (let t = 0; t < sek * 1000; t += 250) bild.takt(c(390, 170, { t }), 250); const q = c(403, 221, { t: sek * 1000 }); bild.takt(q, 16); const g = flaeche(); bild.kronen(g, q); const y = 221 * 32; return g.rufe.filter(r => r[0] === 'drawImage' && Math.abs(r[3 + 1] - 403 * 32) < 40 && r[5] < y && r[5] > y - 110).length; };
  assert.ok(an(30) >= an(5) + 5);
});

test('Tempel erwacht: goldene Ringe und Sonnenstein; die Schicht hält jede Lage aus und lässt die Deckkraft, wie sie war', () => {
  B.probe(); const an = e => male(c(315, 179, { L: { ereignisse: e, min: 1000 } })), L = [an(['dschungel-erwacht']).unten.length, an([]).unten.length]; assert.ok(L[0] > L[1] + 100);
  for (const [x, y] of [[251, 161], [281, 229], [403, 210], [263, 138], [354, 168], [280, 420], [417, 191]]) for (const min of [340, 720, 1150, 1700]) for (const regen of [false, true]) {
    const q = c(x, y, { L: { min, wetter: { regen, nass: regen, naesse: regen ? 1 : 0, nebel: 0.3, staerke: regen ? 1 : 0 } }, hell: min > 1100 ? NACHT : HELL }), { g } = male(q); assert.equal(g.globalAlpha, 1, `${x}/${y} ${min}`); bild.licht(q);
  }
});
