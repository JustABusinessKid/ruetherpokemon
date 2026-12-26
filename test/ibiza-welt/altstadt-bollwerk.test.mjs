// Ibiza-Welt, Paket „altstadt“: Bollwerke. Kanonen (schauen, verstecken, wiederfinden, montags geputzt), Aussicht zeigt, was unten wirklich los ist,
// Fernrohr gegen Münze, Sonnenuntergang auf dem Baluard de Sant Pere mit begehrten Plätzen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import * as Zei from '../../js/ibiza/zeichen.js';
import { unten as UNTEN } from '../../js/ibiza/altstadt/bollwerk.js';
import { A, ST, MUS, stadt, punkt, sprich, waehle, kann, texte, zu, geh, zum, laufe, fertig, bis, morgen, gesagt, hatte, tat, steht } from './altstadt-hilfe.mjs';

const KANONE = `${A('kanone-l')}#0`, SONNE = A('sonnenuntergang'), PERE = ST('bastion-sant-pere'), SCHLUESSEL = A('turmschluessel'), KAMERA = 'entdecken-kamera';
const unten = X => UNTEN(X.welt.kontext()).join(' ');
const schaue = (T, id = `${A('blick-bastion-santa-llucia')}#0`) => { zum(T, id); const n = T.e.gesagt.length; T.welt.punkt(id); fertig(T); return T.e.gesagt.slice(n).join(' '); };

test('Kanone: hineinschauen findet einmal am Tag etwas, anfassen und Viktor obendrauf gehen immer', () => {
  const T = stadt({ zeit: '13:00' }); assert.match(punkt(T, KANONE).text, /Bronzekanone/); assert.ok(kann(T, /Viktor: Draufsetzen/)); waehle(T, /Hineinschauen/); const erster = T.welt.blatt?.text || gesagt(T); zu(T);
  punkt(T, KANONE); waehle(T, /Hineinschauen/); assert.match(`${T.welt.blatt?.text} ${gesagt(T)}`, /heute schon nachgesehen/); zu(T);
  punkt(T, KANONE); assert.match(waehle(T, /Anfassen/).text, /Bügeleisen/); assert.ok(erster.length > 10);
  assert.equal(K.ORTE[ST('bastion-santa-llucia')].spots.kanone.length + K.ORTE[ST('bastion-sant-jaume')].spots.kanone.length, 9, 'neun Kanonen auf zwei Bollwerken'); assert.match(punkt(T, `${A('kanone-j')}#4`).text, /Bronzekanone/);
});

test('Beute in der Kanone verstecken und wiederfinden: Sie ist aus der Tasche, liegt am nächsten Tag noch da, und kommt zurück', () => {
  const T = stadt({ zeit: '11:00', tag: 'di', gib: { [SCHLUESSEL]: 1 } }); punkt(T, KANONE); assert.ok(!kann(T, /Herausholen/)); waehle(T, /Beute im Rohr verstecken/); zu(T);
  assert.equal(K.hat(T.S(), SCHLUESSEL), 0); assert.deepEqual(T.p().rohr.l0.d, { [SCHLUESSEL]: 1 });
  morgen(T, '11:00'); assert.match(punkt(T, KANONE).text, /Im Rohr steckt etwas: Turmschlüssel/); assert.ok(!kann(T, /Hineinschauen/)); assert.doesNotMatch(punkt(T, `${A('kanone-l')}#1`).text, /Im Rohr steckt/);
  punkt(T, KANONE); waehle(T, /Herausholen/); zu(T); assert.equal(K.hat(T.S(), SCHLUESSEL), 1); assert.equal(T.p().rohr.l0, undefined);
});

test('Montags werden die Kanonen geputzt: Was drin war, steht danach im Museum in der Vitrine', () => {
  const T = stadt({ zeit: '11:00', tag: 'sa', gib: { dosenbier: 2 } }); punkt(T, `${A('kanone-j')}#2`); waehle(T, /Dosenbier kaltstellen/); zu(T); assert.equal(K.hat(T.S(), 'dosenbier'), 0); assert.ok(T.p().rohr.j2);
  morgen(T, '11:00'); assert.ok(T.p().rohr.j2, 'sonntags noch da'); morgen(T, '11:00'); assert.equal(T.L().wt, K.WT.indexOf('mo')); assert.deepEqual(T.p().rohr, {}); assert.match(T.p().fund, /Dosenbier/);
  assert.ok(T.S().buch.some(e => /Kanonen geputzt/.test(JSON.stringify(e)))); T.welt.stelle({ flag: {} }); T.S().einmal[A('eintritt')] = T.L().tag; assert.match(punkt(T, A('fund')).text, /Fund aus einer Kanone.*Dosenbier/);
});

test('Die Kanonenkugel aus dem Museumsladen passt in die echte Kanone: Tat heute, entschärft am nächsten Morgen', () => {
  const T = stadt({ zeit: '11:00', gib: { [A('kugel')]: 1 } }); punkt(T, KANONE); waehle(T, /Kanonenkugel einlegen/); zu(T); assert.ok(T.S().flags[A('geladen')] && tat(T, /geladen/) && K.hat(T.S(), A('kugel')) === 0);
  morgen(T); assert.ok(!T.S().flags[A('geladen')] && T.S().flags[A('entschaerft')] === T.L().tag); assert.ok(T.S().buch.some(e => /entschärft/.test(JSON.stringify(e))));
});

test('Aussicht ist eine Aktivität mit Dauer und zeigt, was unten gerade läuft: Kreuzfahrtschiff, Siesta, Parade, Führung, Glocke', () => {
  const T = stadt({ zeit: '09:00' }); const min = T.L().min; let t = schaue(T); assert.match(t, /\d\d Meter über dem Hafen/); assert.ok(T.L().min >= min + 7, 'kostet Urlaubszeit'); assert.doesNotMatch(t, /Kreuzfahrtschiff|Siesta|Parade/);
  T.welt.tun({ wirkung: { loese: { 'hafen-kreuzfahrt': 120 } } }); zu(T); T.vor(1); t = schaue(T); assert.match(t, /Kreuzfahrtschiff/);
  T.welt.tun({ wirkung: { loeseAus: 'hafen-kreuzfahrt', loese: { 'stadtleute-siesta': 60 } } }); zu(T); T.vor(1); t = schaue(T, `${A('blick-rathausplatz')}#0`); assert.match(t, /Siesta/); assert.doesNotMatch(t, /Kreuzfahrtschiff/);
  T.welt.tun({ wirkung: { loeseAus: 'stadtleute-siesta', loese: { 'nachtleben-parade': 60, [A('gelaeut')]: 30 } } }); zu(T); T.vor(1); t = schaue(T, `${A('blick-kathedralplatz')}#0`); assert.match(t, /Parade/); assert.match(unten(T), /Glocke/);
  bis(T, '10:45'); assert.ok(T.L().ereignisse.includes(A('fuehrung'))); assert.match(unten(T), /gelber Schirm/);
  bis(T, '22:30'); assert.match(unten(T), /Leuchtfeuer/); const R = stadt({ zeit: '11:00', wetter: 'regen' }); assert.match(unten(R), /Regen zieht/);
});

test('Aussicht zählt wirklich: Stehen Leute am Kai, steht die Zahl im Text', () => {
  const T = stadt({ zeit: '09:00' }), k = T.welt.kontext(); assert.match(UNTEN({ ...k, zaehle: () => 0 }).join(' '), /Der Kai ist leer/); assert.match(UNTEN({ ...k, zaehle: o => (o === ST('kai-west') ? 5 : 0) }).join(' '), /Am Kai stehen 5 Leute/);
});

test('Abnahme: Jedes Fernrohr steht dort, wo eins gezeichnet ist (erste Aussicht des Orts), und zeigt sich offen neben dem Zeichen der Aussicht', () => {
  for (const [id, ort] of [['llucia', 'bastion-santa-llucia'], ['platz', 'kathedralplatz'], ['bernat', 'bastion-sant-bernat']]) {
    const p = K.REG.punkte.get(A(`fernrohr-${id}`)), [x, y] = K.ORTE[ST(ort)].spots.aussicht[0], d = Math.hypot(p.at[0] + 0.5 - x, p.at[1] + 0.5 - y);
    assert.ok(d >= 0.95 && d <= 2.2, `${id}: ${d.toFixed(2)} Felder vom gezeichneten Fernrohr`); assert.equal(Zei.artVon(p), 'ansehen', `${id} glitzert nicht nur`);
    const T = stadt({ x: p.at[0], y: p.at[1] + 1, zeit: '11:00' }), blick = K.REG.punkte.get(A(`blick-${ort}`)), u = { x: p.at[0] + 0.5, y: p.at[1] + 1.5 };
    const Z = Zei.auswahl([{ p, x: p.at[0] + 0.5, y: p.at[1] + 0.5 }, { p: blick, x, y }], u, T.welt.kontext()).filter(z => z.stufe === 'voll').map(z => z.p.id);
    assert.ok(Z.includes(A(`fernrohr-${id}`)) && Z.includes(A(`blick-${ort}`)), `${id}: beide Zeichen groß zu sehen (${Z})`);
  }
});
test('Fernrohr gegen Münze: 100 Sats, danach steht der Hafen im Plan; Micha versucht es mit dem Faden', () => {
  const T = stadt({ zeit: '11:00' }); const s = T.e.sats; punkt(T, A('fernrohr-llucia')); waehle(T, /Münze einwerfen/); zu(T); assert.equal(T.e.sats, s - 100); for (const o of ['mole', 'kai-west', 'faehrterminal', 'bushalt']) assert.ok(T.S().kennt.includes(ST(o)), o);
  const M = stadt({ zeit: '11:00', team: ['micha'], n: 1, rng: () => 0.05 }), m = M.e.sats; punkt(M, A('fernrohr-platz')); waehle(M, /Micha: Münze am Faden/); zu(M); assert.equal(M.e.sats, m); assert.ok(tat(M, /Faden/) && M.S().kennt.includes(ST('mole')));
  const F = stadt({ zeit: '11:00', team: ['micha'], n: 1, rng: () => 0.99 }), f = F.e.sats; punkt(F, A('fernrohr-bernat')); waehle(F, /Micha: Münze am Faden/); assert.equal(F.e.sats, f - 100); assert.ok(!F.S().kennt.includes(ST('mole')));
});

test('Sonnenuntergang: Ereignis mit Ort fürs Programm, alle kommen, einer klatscht; bei Regen fällt er aus', () => {
  const E = K.REG.ereignisse.get(SONNE); assert.equal(E.ort, PERE); assert.equal(E.um, '19:05');
  const T = stadt({ zeit: '18:50' }); assert.ok(!T.L().ereignisse.includes(SONNE)); assert.equal(steht(T, A('publikum')), null);
  bis(T, '19:25'); assert.ok(T.L().ereignisse.includes(SONNE)); const p = steht(T, A('publikum')); assert.equal(p.ort, PERE); assert.ok(p.x >= 385 && p.x <= 392 && p.y >= 129 && p.y <= 139, `sie sitzen auf der Mauerkrone (${p.x}/${p.y})`); assert.equal(steht(T, A('klatscher')).tut, 'wartet auf den Einsatz');
  assert.equal(new Set(T.welt.figuren.figs.filter(f => f.def.id === A('publikum')).map(f => { const q = F.stand(T.welt.figuren, f, T.L()); return `${Math.floor(q.x)},${Math.floor(q.y)}`; })).size, 9, 'neun Leute, neun Plätze');
  bis(T, '20:13'); assert.ok(T.L().ereignisse.includes(A('klatschen'))); assert.equal(steht(T, A('klatscher')).tut, 'klatscht');
  sprich(T, A('klatscher')); waehle(T, /Mitklatschen/); assert.equal(T.S().merk[A('klatscher')].geklatscht, 1); bis(T, '20:40'); assert.equal(steht(T, A('publikum')), null);
  const R = stadt({ zeit: '19:45', wetter: 'regen' }); assert.equal(steht(R, A('klatscher')), null); assert.ok(!R.L().ereignisse.includes(SONNE)); assert.equal(steht(R, A('publikum')), null);
});

test('Die Plätze auf der Mauer sind begehrt: Wer nachmittags ein Handtuch hinlegt, sitzt abends vorn; wer spät kommt, quetscht oder steht', () => {
  const T = stadt({ zeit: '16:00', gib: { handtuch: 1, [KAMERA]: 1 } }); T.welt.tun({ wirkung: { trage: KAMERA } }); zu(T); const n = K.hat(T.S(), 'handtuch');
  assert.match(punkt(T, A('mauerplatz')).text, /breit genug zum Sitzen/); waehle(T, /Handtuch drauflegen/); zu(T); assert.equal(K.hat(T.S(), 'handtuch'), n - 1);
  bis(T, '19:40'); assert.match(punkt(T, A('mauerplatz')).text, /Euer Platz/); waehle(T, /auf euren Platz/); fertig(T);
  assert.equal(T.S().einmal[A('sonne-gesehen')], T.L().tag); assert.ok(hatte(T, A('fotos'), A('m-sonne'))); assert.ok(T.S().buch.some(e => /erste Reihe/.test(JSON.stringify(e))));
  const S = stadt({ zeit: '19:40', rng: () => 0.99 }); assert.match(punkt(S, A('mauerplatz')).text, /Die Mauer ist voll/); assert.ok(!kann(S, /auf euren Platz/)); waehle(S, /Dazwischenquetschen/); zu(S); assert.notEqual(S.S().einmal[A('mauerplatz')], S.L().tag);
  punkt(S, A('mauerplatz')); waehle(S, /Von hinten zusehen/); fertig(S); assert.ok(S.S().buch.some(e => /Hinterköpfe/.test(JSON.stringify(e))));
  const B = stadt({ zeit: '19:30', gib: { dosenbier: 1 } }); sprich(B, A('publikum')); waehle(B, /Dosenbier tauschen/); assert.equal(B.S().einmal[A('mauerplatz')], B.L().tag, 'ein Platz gegen ein Dosenbier');
});
