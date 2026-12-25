// Ibiza-Welt, Paket „entdecken“: Festquatschen (einer hält auf, die anderen gehen hinter dem Rücken vorbei) und Wachen, die jeden Trupp sehen:
// Wer allein in einer verbotenen Ecke steht, sitzt danach an der Rezeption und wird dort abgeholt.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { ECKEN } from '../../js/ibiza/entdecken/ecken.js';
import { testWelt, fakeG, ohneZufall } from './hilfe.mjs';

ohneZufall();
const { ORTE } = K, CHR = 0, HIL = 1, VIK = 2, REZ = 'lobby-palace.rezeption', ZEITEN = ['11:10', '15:15', '08:15', '12:20', '16:25', '09:25', '06:30', '14:05', '17:30', '07:05', '18:40', '10:00', '13:30', '19:30', '20:30'];
function spiel(karte, x, y, zeit = '11:00') {
  stelle({ versatz: 0 });
  const T = testWelt({ rng: () => 0.9 }), W = T.welt;
  T.zeig = (k, a, b) => { T.v?.ebene?.verlaesst(); T.v = T.view(k, a, b, 3); }; T.zeig(karte, x, y); W.stelle({ zeit, tag: 'di' });
  T.u = i => T.v.st.units[i]; T.setz = (i, a, b) => { T.u(i).x = a; T.u(i).y = b; W.takt(16); };
  T.lauf = sek => { for (let i = 0; i < sek * 4; i++) { T.e.t += 250; W.takt(250); } };
  T.waehle = re => { const b = W.blatt, i = b?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `${re} fehlt: „${b?.text}“ [${b?.wahl?.map(o => o.text).join(' | ')}]`); W.waehle(i); };
  T.trupp = i => W.trupps.find(t => t.ids.includes(i)); T.fig = id => { const f = F.figur(W.figuren, id); return { fig: f, p: F.stand(W.figuren, f, W.lage) }; };
  return T;
}
const wachen = (T, o) => T.welt.figuren.figs.map(fig => ({ fig, p: F.stand(T.welt.figuren, fig, T.welt.lage) })).filter(({ fig, p }) => { const R = K.REG.wachen.get(`entdecken-wache-${o.kurz}`); return p && !p.geht && [].concat(o.ort).some(id => { const O = ORTE[id], [a, b, c, d] = O.rect; return p.karte === O.map && p.x >= a && p.x < c + 1 && p.y >= b && p.y < d + 1; }) && R.tags.some(t => fig.def.tags?.includes(t) || p.e?.tags?.includes(t)); });
const frei = (T, p, dx = 0, dy = 0) => { const f = F.naheFrei(T.welt.figuren.N.G[p.karte], p.x + dx, p.y + dy, 5); return [f[0] + 0.5, f[1] + 0.5]; };
// Viktor allein vor einer Wache dieser Ecke, die anderen am Rand der Karte (außer Sicht, im Kittelfreien)
function allein(o, offen = false) {
  const map = ORTE[[].concat(o.ort)[0]].map;
  for (const zeit of ZEITEN) {
    const T = spiel('out', 77, 57, zeit), w = wachen(T, o)[0];
    if (!w) continue;
    const [x, y] = frei(T, w.p, 1);
    if (![].concat(o.ort).some(id => { const [a, b, c, d] = ORTE[id].rect; return x >= a && x < c + 1 && y >= b && y < d + 1; })) continue;
    T.zeig(map, x, y); T.welt.stand.zust['entdecken-geduldet'] = T.welt.lage.ms + 9e6; T.welt.stand.zustVon['entdecken-geduldet'] = { christian: 9e15, hildegard: 9e15 }; // die beiden anderen sind geduldet
    if (o.nurWenn) T.welt.stand.zust['entdecken-auf-der-buehne'] = T.welt.lage.ms + 9e6;
    T.welt.waehleWer(VIK); T.welt.waehleWer(HIL); if (offen) T.trupp(VIK).blatt = { art: 'rede', text: '', wahl: [] }; T.lauf(4);
    if (T.trupp(VIK).fort) return T;
  }
  return null;
}

test('Jede verbotene Ecke: Wer dort steht, ohne gesteuert zu werden, wird gesehen und sitzt danach an der Rezeption', () => {
  for (const o of ECKEN) {
    const T = allein(o); assert.ok(T, `${o.kurz}: Viktor bleibt unsichtbar`);
    const W = T.welt, h = W.hud().leute.find(l => l.id === 'viktor');
    assert.ok(W.stand.zaehler[`wache:entdecken-wache-${o.kurz}`] === 1 && h.fort && h.ruf, `${o.kurz}: Zeichen am Gesicht`);
    assert.ok(W.stand.ruf.personal < 0 && T.e.gesagt.some(t => /^Viktor: Aufgefallen.*Rezeption/.test(t)), `${o.kurz}: ${T.e.gesagt.slice(-3)}`);
    assert.deepEqual([W.ich.ids, W.blatt], [[HIL], null], 'wer gesteuert wird, merkt nur die Meldung');
    assert.ok(T.trupp(VIK).orte.has(REZ) && (ORTE[[].concat(o.ort)[0]].map === 'lobby-palace' || T.u(VIK).x < 0), `${o.kurz}: nicht mehr im Bild`);
  }
});

test('Ein Gespräch, das an seinem Gesicht wartet, macht in der Küche nicht unsichtbar', () => assert.ok(allein(ECKEN.find(o => o.kurz === 'kueche'), true)));

test('Der Kittel tarnt nur den, der ihn trägt: Zusammen fallen die anderen auf und werden genannt, allein kommt er durch', () => {
  const o = ECKEN.find(q => q.kurz === 'gang');
  for (const allein of [false, true]) {
    const T = spiel('out', 77, 57, '11:10'), z = ZEITEN.find(zeit => { T.welt.stelle({ zeit }); return wachen(T, o)[0]?.p.karte === 'personal'; }), w = wachen(T, o)[0], [x, y] = frei(T, w.p, 1), W = T.welt, s = W.stand; assert.ok(z);
    K.gib(s, 'entdecken-kittel', 1); K.als(s, 'christian', () => K.trage(s, 'entdecken-kittel')); T.zeig('personal', x, y);
    if (allein) { W.waehleWer(CHR); s.zust['entdecken-geduldet'] = W.lage.ms + 9e6; s.zustVon['entdecken-geduldet'] = { hildegard: 9e15, viktor: 9e15 }; }
    T.lauf(4); if (allein) assert.equal(s.zaehler.erwischt || 0, 0); else assert.match(W.blatt.text, /Gemeint: Hildegard und Viktor\.$/);
  }
});

test('Wer sich in einer verbotenen Ecke schlafen legt, wird dort gefunden, gesteuert oder nicht', () => {
  for (const zurueck of [false, true]) {
    const o = ECKEN.find(q => q.kurz === 'lager'), T = spiel('out', 77, 57), z = ZEITEN.find(zeit => { T.welt.stelle({ zeit }); return wachen(T, o)[0]; }), w = wachen(T, o)[0], [x, y] = frei(T, w.p, 1), W = T.welt, s = W.stand; assert.ok(z);
    T.zeig('personal', x, y); s.zust['entdecken-geduldet'] = W.lage.ms + 9e6; s.zustVon['entdecken-geduldet'] = { christian: 9e15, hildegard: 9e15 };
    W.waehleWer(VIK); W.starteAkt('entdecken-pommesschlaf'); assert.ok(W.akt && W.pose.art === 'liegt'); if (zurueck) W.waehleWer(HIL);
    T.lauf(4); assert.ok(!T.trupp(VIK).akt && s.zaehler.erwischt === 1); assert.ok(zurueck ? T.trupp(VIK).fort : W.blatt?.art === 'rede');
  }
});

test('Fallen auch die anderen auf, bietet das Gespräch nicht mehr an, dass die anderen weitergehen', () => {
  const o = ECKEN.find(q => q.kurz === 'kueche'), T = spiel('out', 77, 57, '11:10'), w = wachen(T, o)[0], [x, y] = frei(T, w.p, 1), W = T.welt; T.zeig('personal', x, y);
  W.waehleWer(VIK); T.lauf(4); assert.ok(W.blatt.wahl.some(q => /Einer redet/.test(q.text))); T.lauf(30); assert.ok(W.trupps.some(t => t.fort) && W.blatt?.art === 'rede', 'nach der Pause der Wache auch die anderen'); assert.ok(W.blatt.wahl.length > 3 && !W.blatt.wahl.some(q => /Einer redet/.test(q.text)));
});

test('Abholen: Gesicht antippen, hinlaufen, unterschreiben; der Stand übersteht das Speichern, nach einer Stunde kommt er von selbst', () => {
  const T = allein(ECKEN.find(o => o.kurz === 'kueche')), W = T.welt;
  W.waehleWer(VIK); assert.match(W.blatt.text, /Viktor sitzt an der Rezeption.*Küche/); assert.deepEqual(W.ich.ids, [HIL], 'steuern kann man ihn nicht'); T.waehle(/abholen/); assert.equal(W.reise?.ort, REZ);
  assert.equal(W.darfDurch('lobby-palace', { wer: HIL }), true, 'keine Tür fragt nach ihm'); assert.ok(T.trupp(VIK).fort, 'und er kommt nicht mit');
  T.e.save = K.cleanStand(JSON.parse(JSON.stringify(T.e.save))); assert.ok(T.e.save.pakete.entdecken.fort.viktor); assert.deepEqual(K.cleanStand({ pakete: { entdecken: { weg: {} } } }).pakete.entdecken, { weg: {}, ziel: {} }, 'alter Stand');
  T.zeig('lobby-palace', 32, 40); T.lauf(1); assert.ok(T.trupp(VIK).fort && T.u(VIK).x > 0 && W.ich.ids.length === 2); assert.deepEqual(T.v.ebene.wer(), [CHR, HIL], 'die Kamera bleibt bei den anderen');
  T.setz(CHR, T.u(VIK).x - 1.5, T.u(VIK).y); T.setz(HIL, T.u(VIK).x - 1.5, T.u(VIK).y); T.lauf(1); assert.match(W.blatt.text, /zu Ihnen/);
  T.waehle(/Nie gesehen/); W.zu(); T.lauf(2); assert.ok(T.trupp(VIK).fort && !W.blatt, 'er bleibt sitzen, und gefragt wird nicht sofort wieder'); W.waehleWer(VIK); W.zu();
  T.setz(CHR, 32, 40); T.setz(HIL, 32, 40); T.lauf(1); T.setz(CHR, T.u(VIK).x - 1.5, T.u(VIK).y); T.lauf(1); T.waehle(/Ja\. Leider/); assert.deepEqual([...W.ich.ids].sort(), [0, 1, 2]); assert.equal(W.trupps.length, 1);
  const U = allein(ECKEN[0]); U.welt.stelle({ zeit: K.hhmm(U.welt.lage.min + 62) }); U.lauf(1); assert.ok(!U.trupp(VIK).fort && U.u(VIK).x > 0 && U.e.gesagt.some(t => /Wieder da/.test(t)));
  const V = allein(ECKEN[0]); V.welt.sammle(); assert.match(V.welt.blatt?.text || V.e.gesagt.at(-1), /Rezeption|herüber/); assert.ok(V.trupp(VIK).fort, '„Alle“ holt ihn nicht durch die Wand');
});

// Christian hält Ortega im Gang auf, die anderen stehen hinter ihm
function gang(wer = /Christian/) {
  for (const zeit of ZEITEN) {
    const T = spiel('out', 77, 57, zeit), w = wachen(T, ECKEN[0])[0], G = T.welt.figuren.N.G.personal;
    if (!w || w.p.karte !== 'personal') continue;
    const s = [-1, 1].find(s => [1.6, -2, -4].every(d => G.frei(w.p.x + s * d, w.p.y))); if (!s) continue;
    T.zeig('personal', w.p.x + s * 1.6, w.p.y); T.welt.stand.zust['entdecken-geduldet'] = T.welt.lage.ms + 4000; T.lauf(0.3);
    T.s = s; T.o = w; T.welt.zu(); T.welt.sprich(w.fig.def.id); T.waehle(/^Aufhalten/); T.waehle(wer); return T;
  }
  assert.fail('Ortega steht nie still im Gang');
}
test('Festquatschen: Einer redet, die anderen sind gleich gesteuert und gehen im Rücken vorbei; davor fällt es auf', () => {
  const T = gang(), W = T.welt, { fig, p } = T.o, L = T.trupp(CHR);
  assert.deepEqual([W.ich.ids, L.ids], [[HIL, VIK], [CHR]]); assert.equal(L.akt?.id, 'entdecken-auf-christian'); assert.ok(fig.lokal?.zu && L.akt.f === 1, 'er schaut ihn an, ohne Zeitraffer');
  for (const i of [HIL, VIK]) T.setz(i, p.x - T.s * 2, p.y);
  T.lauf(10); assert.equal(W.stand.zaehler.erwischt || 0, 0, 'im Rücken sieht er nichts'); assert.ok(W.hud().leute[CHR].k < 90, 'der Balken läuft ab'); assert.ok(T.e.gesagt.includes('Weißt du, was ein Bitcoin ist?'));
  W.sprich(fig.def.id); assert.equal(W.blatt, null); assert.ok(fig.lokal?.zu, 'den hat Christian'); T.v.ebene.male('boden', fakeG(), { x0: p.x - 9, y0: p.y - 9, x1: p.x + 9, y1: p.y + 9 }, 0); assert.ok(fig.lokal.feld.length > 10);
  const ruf = W.stand.ruf.personal || 0; for (const i of [HIL, VIK]) T.setz(i, p.x + T.s * 2, p.y); T.lauf(3); assert.equal(W.stand.zaehler.erwischt, 1, 'vor der Nase schon');
  assert.ok(!T.trupp(CHR).akt && W.stand.ruf.personal === ruf - 2 && W.stand.merk[fig.def.id]['auf-flog'] === W.lage.tag, 'aufgeflogen: beide');
});
test('Zusammen erwischt: Einer bleibt und redet, die anderen haben Zeit, hinter den Rücken zu kommen', () => {
  const o = ECKEN.find(q => q.kurz === 'kueche');
  const T = spiel('out', 77, 57, '11:10'), w = wachen(T, o)[0], [x, y] = frei(T, w.p, 1), W = T.welt; T.zeig('personal', x, y); T.lauf(4); assert.equal(W.stand.zaehler.erwischt, 1);
  const f = W.figuren.figs.find(q => q.lokal?.zu); T.waehle(/^Einer redet/); T.waehle(/Christian/); T.lauf(4); assert.equal(W.stand.zaehler.erwischt, 1); assert.deepEqual([W.ich.ids, T.trupp(CHR).akt.fig], [[HIL, VIK], f]);
  const q = T.fig(f.def.id).p; assert.ok(Math.hypot(T.u(CHR).x - q.x, T.u(CHR).y - q.y) > 0.9, 'er steht daneben, nicht darauf');
  for (const i of [HIL, VIK]) T.setz(i, T.u(CHR).x, T.u(CHR).y); T.lauf(26); assert.equal(W.stand.zaehler.erwischt, 2, 'wer davor stehen bleibt, fällt auf');
});
test('Gedächtnis: Am selben Tag nicht noch einmal, am nächsten Tag wird man angesprochen; Viktor verdirbt es für alle', () => {
  const T = gang(/Viktor/), W = T.welt, id = T.o.fig.def.id; T.lauf(0.5); for (let i = 0; i < 14; i++) T.vor(1);
  assert.ok(!T.trupp(VIK).akt && !T.o.fig.lokal && W.stand.zaehler['akt:entdecken-auf-viktor'] === 1, 'nach zwölf Minuten ist Schluss'); assert.equal(W.stand.merk[id]['auf-sauer'], W.lage.tag);
  for (const wer of ['christian', 'viktor']) { const k = W.kontext({ f: T.o.fig.def, team: [wer] }), n = K.rede({ ...T.o.fig.def, ohneMerk: true }, k, 'entdecken-auf-wer'); assert.match(n.wahl[0].text, /noch einmal/); assert.match(K.waehle(n, n.wahl[0].i, k).sagt, /keine Gespräche/); assert.equal(k.meld.length, 0); }
  const k = W.kontext({ f: T.o.fig.def, team: ['viktor'] }); k.l = { ...k.l, tag: k.l.tag + 1 }; const N = T.o.fig.def.nah.find(n => K.gilt(n.wenn, k)); assert.match(N.sagt(k), /nicht diskutiert/);
  assert.ok(K.rede({ ...T.o.fig.def, ohneMerk: true }, k, 'entdecken-auf-wer').wahl[0].text.startsWith('Viktor diskutiert'), 'am nächsten Tag geht es wieder');
});
test('Am Buffet: Der aufgehaltene Kellner sieht den Griff nicht, und nach der Beule fragt man nur den, der zugegriffen hat', () => {
  const T = spiel('la-sal', 20, 20, '08:30'), W = T.welt, w = W.figuren.figs.map(fig => ({ fig, p: F.stand(W.figuren, fig, W.lage) })).find(q => q.p?.karte === 'la-sal' && !q.p.geht && q.fig.def.tags?.includes('kellner')); assert.ok(w);
  const nahe = wacht => F.nahe(W.figuren, W.lage, 'la-sal', w.p.x - 2, w.p.y, [w.fig.def.id], 4, false, wacht);
  assert.ok(nahe(true)); F.halte(W.figuren, w.fig, W.lage, { x: w.p.x + 1.5, y: w.p.y }); assert.equal(nahe(true), null); assert.ok(nahe(false));
  const s = W.stand, R = K.REG.wachen.get('liegen-brotwache'), k = team => W.kontext({ team, orte: new Set(['la-sal']) }); K.gib(s, 'liegen-broetchen', 2); s.flags['liegen-wer'] = 'hildegard'; assert.ok(R.wenn(k(['hildegard'])) && !R.wenn(k(['viktor'])));
});
