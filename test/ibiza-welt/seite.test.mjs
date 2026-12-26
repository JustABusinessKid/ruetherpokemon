// Ibiza-Welt, Rahmen: Anlage und Ibiza-Stadt sind zwei Seiten (Korrekturrunde nach der Abnahme vom 26.12.2026). Kopfzeile, Warteziele, „Heute“,
// Durchsagen, Wetterlage und Fehdeheft zeigen und sagen nur, was auf der Seite der Gruppe gilt; dazu die kleinen Nahtstellen (Meldungen ab der vierten,
// „Hin“ ohne Ort, Plan ohne Bummelzug, Kartenname, Licht ohne Kontext).
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN } from './hilfe.mjs';
import * as K from '../../js/ibiza/index.js';
import * as Wege from '../../js/ibiza/wege.js';
import { createWelt } from '../../js/ibiza/welt.js';
import { stelle } from '../../js/ibiza/uhr.js';
import fassaden from '../../js/ibiza/bild/fassaden.js';
import stadtSchicht from '../../js/ibiza/bild/stadt.js';

const STADT = /Mercat|Stadtführung|in der Stadt|Altstadt|Hafen/, HOTEL = /Aufguss|Sauna|Wassergymnastik|Salinen|Frühstück|Mittagessen|Abendessen/;
// wie die App: versetze auf eine andere Karte lädt sie und stellt die Gruppe dorthin
const hin = (T, ort) => { T.welt.versetze({ ort }); const z = T.e.versetzt.at(-1); return T.view(z.karte, z.x + 0.5, z.y + 0.5, 1); };
const welt = (zeit, ort = null) => { stelle({ versatz: 0 }); const T = testWelt(); T.view('out', 91, 58, 1); T.welt.stelle({ zeit, tag: 'di' }); if (ort) hin(T, ort); T.welt.takt(16); return T; };
const drueben = (T, z) => { const O = K.ORTE[K.ortRef(z.ort, T.welt.kontext())]; return O ? K.fern(O.map) : null; };

test('Kopfzeile und Warteziele: im Hotel nichts aus der Stadt, in der Stadt nichts vom Hotel; die Phase heißt in der Stadt nach der Tageszeit', () => {
  for (const zeit of ['07:30', '10:40', '13:10', '14:13', '19:00']) {
    const H = welt(zeit), S = welt(zeit, 'stadt.bushalt'), kH = H.welt.kontext(), kS = S.welt.kontext();
    assert.ok(Wege.programm(kH).some(z => drueben(H, z)) || zeit === '19:00', `${zeit}: Das Programm kennt beide Seiten`);
    for (const [T, k, dort, fremd] of [[H, kH, false, STADT], [S, kS, true, HOTEL]]) {
      const n = Wege.naechster(k), h = T.welt.hud();
      if (n?.ort) assert.equal(drueben(T, n), dort, `${zeit}: „dann ${n.name}“ liegt ${dort ? 'in der Stadt' : 'auf der Anlage'}`);
      assert.doesNotMatch(h.naechstes, fremd, `${zeit}: Kopfzeile ${dort ? 'in der Stadt' : 'im Hotel'}`);
      for (const w of Wege.warteZiele(k)) assert.doesNotMatch(w.text, dort ? /Aufguss|Sauna|Wassergymnastik|Salinen|Poolzeit|Showzeit|Frühstück \(|Mittagessen \(|Abendessen \(/ : STADT, `${zeit}: Warteziel ${w.text}`);
    }
  }
  assert.equal(welt('13:10').welt.hud().naechstes.includes('Siesta in der Stadt'), false);
  assert.equal(welt('11:00').welt.hud().phase, 'Poolzeit'); assert.equal(welt('11:00', 'stadt.bushalt').welt.hud().phase, 'Vormittag', 'am Hafen ist keine Poolzeit');
  assert.equal(welt('15:30', 'stadt.bushalt').welt.hud().phase, 'Siesta', 'die gibt es auch in der Stadt');
});

test('Blatt „Heute“: Programm und „Man hört“ der eigenen Seite; von drüben nur der Weg (ausflug) und im Hotel höchstens zwei Hinweise', () => {
  for (const zeit of ['11:00', '14:13', '22:37']) {
    const H = welt(zeit), S = welt(zeit, 'stadt.bushalt');
    H.welt.heute(); S.welt.heute();
    const h = H.welt.blatt, s = S.welt.blatt;
    assert.deepEqual(h.punkte.filter(p => p.ort && drueben(H, p)).map(p => p.name), [], `${zeit}: im Hotel steht kein Programm der Stadt`);
    assert.deepEqual(s.punkte.filter(p => p.ort && !drueben(S, p)).map(p => p.name), [], `${zeit}: in der Stadt steht kein Programm des Hotels`);
    const fremdS = s.gehoert.filter(g => !Wege.inStadt(g, S.welt.stand)), fremdH = h.gehoert.filter(g => Wege.inStadt(g, H.welt.stand));
    assert.deepEqual(fremdS.filter(g => g.paket !== 'ausflug').map(g => g.id), [], `${zeit}: in der Stadt hört man vom Hotel nur den Weg zurück`);
    assert.ok(fremdH.filter(g => g.paket !== 'ausflug').length <= 2, `${zeit}: im Hotel höchstens zwei Hinweise auf die Stadt (${fremdH.map(g => g.id)})`);
    // innerhalb der Seite: was auf dieser Karte liegt, zuerst
    const eigen = s.gehoert.filter(g => Wege.inStadt(g, S.welt.stand)).map(g => K.ORTE[g.ort]?.map === 'stadt'), erste = eigen.indexOf(false);
    assert.ok(erste < 0 || !eigen.slice(erste).includes(true), `${zeit}: Orte der Karte stadt stehen vorn`);
    for (const w of s.warten) assert.doesNotMatch(w.text, /Aufguss|Sauna|Salinen|Poolzeit/);
  }
});

// Welt mit Oberfläche (nur dann stehen Durchsagen an und kommen nacheinander), wie in rahmen-hotel.test.mjs
function weltMitUi() {
  const s = [], still = new Proxy({}, { get: () => () => {} }); let t = Date.UTC(2027, 7, 3, 9, 0), stand = null;
  const w = createWelt({ stand: { get: () => stand, set: x => { stand = x; } }, persist() {}, orte: K.ORTE, karten: KARTEN, now: () => t, rng: () => 0.5, team: () => ['viktor'], sats: { get: () => 100, add() {}, take() {} }, versetze() {}, startMission() {}, ui: () => still });
  const sicht = (karte, x, y) => { const u = { i: 0, id: 'viktor', x, y, down: false, path: [] }, v = { st: { mission: { id: karte === 'out' ? 'ibiza-preview' : `ibiza-${karte}`, unitScale: 1 }, units: [u], speedMult: 1, walk: new Set('.'), paths: new Map() }, TILE: 32, msg: x => s.push(x), sagt() {}, label() {}, img: () => null, loadImg() {}, faceFrame() {}, upos: q => q, fuehrer: () => u, geh() {} }; w.betritt(v.st, v); return v; };
  return { welt: w, s, sicht, lauf: n => { for (let i = 0; i < n; i++) { t += 500; w.takt(500); } } };
}
const FUENF = ['Probe A.', 'Probe B.', 'Probe C.', 'Probe D.', 'Probe E.'];
let probeAn = false;
K.installPaket({ id: 'seitenprobe', on: { minute(k) { if (probeAn) { probeAn = false; for (const text of FUENF) k.meld.push({ art: 'text', text }); } } } });

test('fertig(): ab der vierten Meldung desselben Handgriffs fällt nichts weg, der Rest kommt als nächste Durchsage', () => {
  const T = welt('11:00'); T.e.gesagt.length = 0; probeAn = true; T.vor(1); T.vor(1);
  for (const p of FUENF) assert.ok(T.e.gesagt.join(' | ').includes(p), `${p} wurde gesagt (ohne Oberfläche sofort)`);
  const W = weltMitUi(); W.sicht('out', 91, 58); W.welt.stelle({ zeit: '11:00', tag: 'di' }); W.lauf(20); W.s.length = 0; probeAn = true; W.lauf(80);
  const l = W.s.filter(x => /Probe/.test(x));
  assert.equal(l.length, 2, 'zwei Meldungen nacheinander'); assert.match(l[0], /Probe A.*Probe B.*Probe C/); assert.match(l[1], /Probe D.*Probe E/);
});

test('was die Uhr auf der Anlage gebracht hat und noch ansteht, fährt nicht mit in die Stadt', () => {
  const W = weltMitUi(); W.sicht('out', 91, 58); W.welt.stelle({ zeit: '11:00', tag: 'di' }); W.lauf(20); W.s.length = 0; probeAn = true;
  for (let i = 0; i < 40 && !W.s.some(x => /Probe A/.test(x)); i++) W.lauf(1);
  assert.ok(W.s.some(x => /Probe A/.test(x)) && !W.s.some(x => /Probe D/.test(x)), 'der Rest steht noch an');
  W.welt.versetze({ ort: 'stadt.bushalt' }); const o = W.welt.stand.ort; W.sicht('stadt', o.x + 0.5, o.y + 0.5); W.lauf(60);
  assert.ok(!W.s.some(x => /Probe D/.test(x)), 'am Hafen kommt er nicht mehr');
});

test('Wetterlage der Anlage (Flut-Durchsage, Tagebuch, Ton) kommt in der Stadt nicht', () => {
  const lauf = (T, n) => { for (let i = 0; i < n; i++) { T.e.t += 5000; T.welt.takt(5000); } };
  const flut = ort => { const T = welt('11:00', ort); lauf(T, 2); T.e.gesagt.length = 0; T.e.toene.length = 0; T.welt.stelle({ wetter: 'flut' }); lauf(T, 3); return T; };
  const H = flut(null), S = flut('stadt.bushalt'), buch = T => T.welt.stand.buch.map(e => e.text).join(' ');
  assert.match(H.e.gesagt.join(' '), /Durchsage: „Das Wasser steht jetzt in der Lobby/); assert.match(buch(H), /Land unter/); assert.ok(H.e.toene.includes('warn'));
  assert.doesNotMatch(S.e.gesagt.join(' '), /Durchsage|Lobby/); assert.doesNotMatch(buch(S), /Land unter/); assert.ok(!S.e.toene.includes('warn'));
  for (const A of K.REG.pakete.get('weltlauf').wetterlage) assert.equal(typeof A.text === 'function' ? A.text({ karte: 'stadt' }) : A.text, '', `Wetterlage „${A.neu}“ schweigt in der Stadt`);
  setTimeout(() => stelle({ versatz: 0 }), 0);
});

test('Fehdeheft: „Unter der Tür lag ein Heft“ kommt nicht am Bushalt in der Stadt, sondern nach der Rückkehr auf die Anlage', () => {
  const T = welt('09:00', 'stadt.bushalt'), lauf = n => { for (let i = 0; i < n; i++) { T.e.t += 5000; T.welt.takt(5000); } }, weit = min => { for (let i = 0; i < min / 10; i++) { T.e.t += 50_000; T.welt.takt(50); } };
  lauf(1); weit(1440); lauf(2);
  assert.ok(T.welt.stand.pakete.gegner.seit > 0 && T.welt.lage.tag > T.welt.stand.pakete.gegner.seit, 'ein Tag ist um');
  assert.doesNotMatch(T.e.gesagt.join(' '), /Unter der Tür/); assert.ok(!T.welt.stand.tasche['gegner-heft'], 'in der Stadt gibt es keine Zimmertür');
  hin(T, 'vorfahrt-palace'); lauf(2);
  assert.match(T.e.gesagt.join(' '), /Unter der Tür lag ein Heft/); assert.equal(T.welt.stand.tasche['gegner-heft'], 1);
});

test('Plan einer Karte mit eigenem Plan nennt keinen Bummelzug; der Kartenname fällt auf den Namen der Karte zurück', () => {
  const T = welt('11:00'); T.welt.plan(); assert.equal(T.welt.blatt.art, 'plan'); assert.ok(!T.welt.blatt.ohneZug, 'im Hotel fährt er'); T.welt.zu();
  for (const ort of ['stadt.bushalt', 'dach.beachouse', 'tunnel.raucherecke', 'meer.badezone']) { hin(T, ort); T.welt.plan(); assert.equal(T.welt.blatt.ohneZug, true, ort); T.welt.zu(); }
  assert.equal(K.kartenName('stadt-laden'), KARTEN['stadt-laden'].name); assert.ok(K.kartenName('stadt-laden').length > 3);
  assert.equal(K.kartenName('out'), 'Playa Rüther'); assert.equal(K.kartenName('lobby-palace'), '', 'Räume des Hotels wie bisher');
  for (const [id, M] of Object.entries(KARTEN)) if (M.welt?.name) assert.equal(K.kartenName(id), M.welt.name);
});

test('Bildschichten: Licht ohne hell im Kontext wirft nicht (es ist dann Tag)', () => {
  const c = { L: welt('23:00').welt.lage, t: 0, echt: 0, TILE: 32, karte: 'stadt', view: { x0: 300, y0: 250, x1: 330, y1: 290 } };
  assert.deepEqual(stadtSchicht.licht(c), []); assert.deepEqual(fassaden.licht({ ...c, karte: 'out' }), []);
  assert.doesNotThrow(() => fassaden.kronen({}, { ...c, karte: 'out' }));
});

test('Oberfläche: „Hin“ nur mit Ort, Plan-Satz ohne Bummelzug', async () => {
  const dom = () => { const f = function () {}, p = new Proxy(f, { get: (t, key) => (key === 'then' ? undefined : key === Symbol.toPrimitive ? () => '' : key in t && !(key in Function.prototype) ? t[key] : p), set: (t, key, v) => { t[key] = v; return true; }, apply: () => p, construct: () => p }); return p; };
  const alt = { document: globalThis.document, window: globalThis.window, ResizeObserver: globalThis.ResizeObserver, Image: globalThis.Image };
  const made = [], doc = dom(); doc.createElement = () => { const d = dom(); made.push(d); return d; };
  Object.assign(globalThis, { document: doc, window: dom(), ResizeObserver: dom(), Image: dom() });
  try {
    const { createUi } = await import('../../js/ibiza/ui.js'), ui = createUi(dom(), dom()), wurzel = made[0];
    ui.blatt({ art: 'heute', tag: 'Dienstag', zeit: '11:00', wetter: 'Sonne', warten: [], punkte: [], gehoert: [{ id: 'a', jetzt: false, text: 'Ohne Ort.', ort: null, wo: '' }, { id: 'b', jetzt: true, text: 'Mit Ort.', ort: 'la-sal', wo: 'La Sal' }] });
    const html = String(wurzel.innerHTML);
    assert.equal((html.match(/data-a="hin"/g) || []).length, 1, 'ein Knopf, beim Eintrag mit Ort'); assert.match(html, /data-id="la-sal" data-ev="b"/); assert.doesNotMatch(html, /data-id="null"|data-id=""/);
    ui.blatt({ art: 'plan', titel: 'Dach', ohneZug: true, orte: [], rest: 20, wahl: null, leute: [], b: 10, h: 10, bilder: {} });
    assert.match(String(wurzel.innerHTML), /20 Orte fehlen noch\. Hingehen oder fragen\./);
    ui.blatt({ art: 'plan', orte: [], rest: 45, wahl: null, leute: [], b: 10, bilder: {} });
    assert.match(String(wurzel.innerHTML), /45 Orte fehlen noch\. Hingehen, fragen oder Bummelzug fahren\./);
    await new Promise(r => setTimeout(r, 20));
  } finally { for (const [key, v] of Object.entries(alt)) if (v === undefined) delete globalThis[key]; else globalThis[key] = v; }
});
