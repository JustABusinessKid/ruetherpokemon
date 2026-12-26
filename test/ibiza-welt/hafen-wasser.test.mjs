// Ibiza-Welt, Paket „hafen“: das Becken und was drumherum steht. Hineinspringen und hineinfallen, Hafenpolizei, Treibgut, der Weg vom Wasser und nachts über die
// Festmacher an Bord, Angler, Mole mit Leuchtfeuer, Obelisk, Kaibank mit und ohne Fernglas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, hat } from '../../js/ibiza/index.js';
import { hafen, zu, geh, laufe, fertig, steht, sprich, punkt, waehle, kann, stelleZeit, morgen, hatte, texte, gesagt, folge, ortVon, H, YACHT } from './hafen-hilfe.mjs';

const IM = T => T.S().in === H('schwimmen');
const springe = T => { punkt(T, H('aussicht')); waehle(T, /Hineinspringen/); zu(T); assert.ok(IM(T), 'im Becken'); };

test('Hafenbecken: Hineinspringen ist eine Tat, macht nass und ruft die Hafenpolizei; zahlen, herausreden, Viktor kennt die Hafenordnung; danach riecht man', () => {
  const T = hafen({ zeit: '11:00', rng: () => 0.99 }), s0 = T.e.sats; springe(T); assert.ok(T.S().akte.some(a => /Hafenbecken gebadet/.test(a.was))); assert.ok(hatte(T, 'becken')); assert.equal(T.S().zaehler[H('gebadet')], 1);
  const p = steht(T, H('polizei')); assert.ok(p && p.karte === 'stadt', 'das Polizeiboot fährt Streife'); T.v.u.x = p.x + 3; T.v.u.y = p.y; for (const u of T.v.st.units) { u.x = p.x + 3; u.y = p.y; } laufe(T, 8);
  assert.match(T.welt.blatt?.text || '', /BADEN IM HAFENBECKEN IST VERBOTEN/, gesagt(T).slice(-160)); waehle(T, /Bezahlen/); zu(T); assert.equal(T.e.sats, s0 - 400); assert.ok(hatte(T, 'polizei'));
  T.welt.steigAus(); assert.ok(!IM(T)); assert.ok(T.S().zust[H('hafenwasser')] != null, 'riecht nach Hafen');
  const V = hafen({ zeit: '11:00', rng: () => 0.01 }), v0 = V.e.sats; springe(V); const q = steht(V, H('polizei')); for (const u of V.v.st.units) { u.x = q.x + 3; u.y = q.y; } laufe(V, 8); waehle(V, /Viktor: Nach Hafenordnung/); assert.equal(V.e.sats, v0, 'Viktor hat recht bekommen');
  const F = hafen({ zeit: '11:00', rng: () => 0.99 }); springe(F); const r = steht(F, H('polizei')); for (const u of F.v.st.units) { u.x = r.x + 3; u.y = r.y; } laufe(F, 8); waehle(F, /Abtauchen/); zu(F); assert.ok(F.S().zaehler.gefasst >= 1, 'wer wegschwimmt und nicht entkommt, ist festgenommen (Paket fahndung macht weiter)');
  assert.equal(REG.fahrzeuge.get(H('schwimmen')).schwimmt, true); assert.ok(!REG.wachen.get(H('becken')).orte, 'gilt im ganzen Becken');
});

test('Wer betrunken an der Kaikante steht, fällt hinein; nüchtern nie', () => {
  const T = hafen({ zeit: '20:00', x: 287.5, y: 292.5 }); T.welt.stelle({ werte: { pegel: 75 } }); T.welt.takt(16); zu(T); let n = 0; while (!IM(T) && n++ < 240) { T.vor(1); zu(T); for (const u of T.v.st.units) { if (!IM(T)) { u.x = 287.5; u.y = 292.5; } } }
  assert.ok(IM(T), 'irgendwann ist der Kai zu Ende'); assert.ok(hatte(T, 'gefallen')); assert.match(gesagt(T), /Der Kai war zu Ende/);
  const N = hafen({ zeit: '20:00', x: 287.5, y: 292.5 }); for (let i = 0; i < 240; i++) N.vor(1); assert.ok(!IM(N));
});

test('Treibgut: vom Kai aus nur zu sehen, schwimmend herauszufischen; jeden Tag woanders; der Fender ist Diebesgut, die Flasche hat Post', () => {
  const T = hafen({ zeit: '11:00' }), a = ortVon(H('treib-fender'));
  geh(T, 'stadt', 284.5, 294.5); T.welt.punkt(H('treib-fender')); assert.match(T.welt.blatt?.text || gesagt(T), /hinschwimmen|Fender/); zu(T);
  T.welt.tun({ wirkung: { steig: H('schwimmen') } }); zu(T); assert.ok(IM(T));
  for (const id of ['fender', 'flasche', 'sandale', 'hut']) { const P = REG.punkte.get(H(`treib-${id}`)); const at = P.at[T.L().tag % P.at.length]; for (const u of T.v.st.units) { u.x = at[0] + 0.5; u.y = at[1] + 0.5; } T.welt.takt(16); T.welt.punkt(H(`treib-${id}`)); assert.ok(T.welt.blatt, `${id}: ${gesagt(T).slice(-80)}`); waehle(T, /Herausfischen/); zu(T); assert.ok(hatte(T, `treib-${id}`), id); }
  assert.equal(hat(T.S(), H('fender')), 1); assert.ok(REG.dinge.get(H('fender')).tags.includes('diebesgut')); assert.equal(hat(T.S(), H('flaschenpost')), 1);
  const s0 = T.e.sats; T.welt.benutze(H('flaschenpost')); zu(T); assert.equal(T.e.sats, s0 + 150); assert.ok(hatte(T, 'flaschenpost'));
  assert.equal(REG.punkte.get(H('treib-hut')).wechselt, true); assert.ok(a);
});

test('An Bord vom Wasser (Badeleiter) und nachts über die Festmacher: mit Wissen vom Heck sicher, ohne riskant; wer fällt, schwimmt', () => {
  const T = hafen({ zeit: '16:00' }); T.welt.tun({ wirkung: { steig: H('schwimmen') } }); zu(T); for (const u of T.v.st.units) { u.x = 303.5; u.y = 342.5; } T.welt.takt(16);
  T.welt.punkt(H('heckleiter')); assert.match(T.welt.blatt?.text || '', /weiße Wand/); waehle(T, /Hinaufklettern/); zu(T); assert.equal(folge(T).karte, YACHT); assert.ok(hatte(T, 'heck')); assert.ok(T.S().zust[H('geduldet')] != null, 'ein paar Minuten Vorsprung');
  punkt(T, H('badeleiter')); waehle(T, /Hinunter und weg/); zu(T); assert.equal(folge(T).karte, 'stadt'); assert.ok(IM(T), 'wieder im Wasser');
  const N = hafen({ zeit: '23:30', rng: () => 0.6 }); punkt(N, H('festmacher')); assert.ok(kann(N, /Hinüberhangeln/)); waehle(N, /Hinüberhangeln/); zu(N); assert.equal(N.e.versetzt.length, 0); assert.ok(IM(N), 'ohne Wissen: ins Wasser');
  const W = hafen({ zeit: '23:30', rng: () => 0.6 }); W.welt.tun({ wirkung: { flag: H('w-heck') } }); zu(W); punkt(W, H('festmacher')); waehle(W, /durchhängende Leine/); zu(W); assert.equal(folge(W).karte, YACHT, 'mit Wissen klappt es'); assert.ok(hatte(W, 'festmacher'));
  const D = hafen({ zeit: '12:00' }); geh(D, 'stadt', 304.5, 333.5); D.welt.punkt(H('festmacher')); assert.ok(!D.welt.blatt, 'tagsüber steht Kuhnert daneben: kein Punkt');
});

test('Angler, Mole, Leuchtfeuer, Obelisk, Kaibank: sitzen, schauen, etwas mitnehmen (Fisch, Wissen, Einträge)', () => {
  const T = hafen({ zeit: '06:30', rng: () => 0.1 }); assert.equal(steht(T, H('anselmo')).tut, 'angelt'); sprich(T, H('anselmo')); waehle(T, /zweite Rute/); assert.equal(T.welt.akt?.id, H('angeln')); fertig(T); assert.equal(hat(T.S(), H('fang')), 1, 'gebissen'); assert.ok(hatte(T, 'angeln'));
  sprich(T, H('anselmo')); assert.ok(texte(T).some(t => /zweite Rute.*\[aus\]/.test(t))); waehle(T, /Viktor setzt sich dazu/); zu(T); assert.ok(hatte(T, 'schweigen'));
  const N = hafen({ zeit: '06:30', rng: () => 0.9 }); sprich(N, H('anselmo')); waehle(N, /zweite Rute/); fertig(N); assert.equal(hat(N.S(), H('fang')), 0); assert.match(gesagt(N), /So ist das hier/);
  stelleZeit(T, '12:00'); punkt(T, H('leuchtfeuer')); assert.ok(texte(T).some(t => /Takt mitzählen.*\[aus\]/.test(t)), 'tagsüber blinkt nichts'); zu(T);
  stelleZeit(T, '19:45'); punkt(T, H('molebank')); assert.equal(T.welt.akt?.id, H('molesitzen')); fertig(T); assert.ok(hatte(T, 'mole') && hatte(T, 'abendmole'));
  stelleZeit(T, '22:30'); punkt(T, H('leuchtfeuer')); waehle(T, /Takt mitzählen/); assert.ok(hatte(T, 'leuchtfeuer')); zu(T);
  morgen(T, '11:00'); punkt(T, H('obelisk')); waehle(T, /Viktor erklärt die Rechtslage/); assert.ok(hatte(T, 'obelisk')); zu(T); punkt(T, H('obelisk')); waehle(T, /Stufen/); assert.equal(T.welt.akt?.id, H('stufen')); fertig(T);
  punkt(T, H('kaibank')); fertig(T); assert.ok(hatte(T, 'gucken')); assert.ok(T.S().flags[H('w-heck')] && !T.S().flags[H('w-tresor')], 'mit bloßem Auge nur das Heck');
  T.welt.tun({ wirkung: { gib: { [H('fernglas')]: 1 } } }); zu(T); punkt(T, H('kaibank')); fertig(T); assert.ok(T.S().flags[H('w-tresor')] && T.S().flags[H('w-wache')], 'mit Fernglas auch Tresor und Wache');
  punkt(T, H('tafel-gebuehr')); waehle(T, /Christian rechnet/); assert.ok(hatte(T, 'gebuehr'));
});

test('Abnahme auf der fertigen Karte: Badeleiter im Wasser am Rumpf, kein zweites Rundfahrtboot über dem gezeichneten, Leuchtfeuer rot-weiß, Biel am Boot', async () => {
  const { KARTEN } = await import('./hilfe.mjs'), M = KARTEN.stadt.layouts[0].map, [x, y] = REG.punkte.get(H('heckleiter')).at;
  assert.equal(M[y][x], 'W', 'die Leiter hängt im Wasser'); assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => M[y + b][x + a] === '#'), 'und zwar am Rumpf der Yacht, nicht mitten auf dem gezeichneten Deck');
  const bild = (await import('../../js/ibiza/hafen/bild.js')).default, mal = []; const g = new Proxy({}, { get: (t, k) => (k === 'fillRect' ? (...a) => mal.push(a) : k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  bild.boden(g, { L: { min: 720, ereignisse: [], wetter: {} }, TILE: 32, view: { x0: 265, x1: 290, y0: 290, y1: 305 }, t: 0 }); assert.equal(mal.length, 0, 'am Westkai malt die Schicht kein Boot über das gebackene');
  const T = hafen({ zeit: '12:00' }); assert.match(punkt(T, H('leuchtfeuer')).text, /rot und weiß/); zu(T);
  stelleZeit(T, '10:30'); assert.deepEqual([steht(T, H('biel')).x, steht(T, H('biel')).y], [70.5, 295], 'Biel spritzt das Deck des Boots ab, das es gibt (die Liegeplätze mit 9 m liegen an Land)');
});
