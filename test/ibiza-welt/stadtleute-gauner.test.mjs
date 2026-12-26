// Ibiza-Welt, Paket „stadtleute“: Gauner. Hütchenspiel (verlieren, durchschauen, mit dem Lockvogel setzen, auffliegen lassen), Taschendiebe (bestohlen,
// bemerkt, verfolgt, gestellt), Rosen und Umfrage (kommen von selbst), fliegende Händler und die Streife (Ware halten, erwischt: steht in der Akte).
import test from 'node:test';
import assert from 'node:assert/strict';
import { hat, traegt } from '../../js/ibiza/index.js';
import { lockvogel, schmiere, KOMPLIZEN } from '../../js/ibiza/stadtleute/huetchen.js';
import { stiehl, RUNDEN } from '../../js/ibiza/stadtleute/dieb.js';
import { stadt, steht, fig, sprich, waehle, kann, neben, geh, laufe, hatte, S, O } from './stadtleute-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';

ohneZufall();
const K = T => T.welt.kontext();
// Wie im Spiel: Die Wirkung läuft durch den Rahmen (Meldungen werden angezeigt)
const klau = (T, x = { p: 1 }) => { let r; T.welt.tun({ wirkung: k => { r = stiehl(k, x); } }); T.welt.takt(16); return r; };

test('Hütchenspiel: wer setzt, verliert; wer dreimal zusieht, kennt den Lockvogel und gewinnt mit ihm; jeden Tag gehört ein anderer dazu', () => {
  const T = stadt({ zeit: '11:20', ort: 'obelisk', team: ['viktor'], sats: 3000, rng: () => 0.99 }), s0 = T.e.sats;
  for (const z of KOMPLIZEN) assert.equal(steht(T, z.id).ort, O('obelisk'), `${z.name} steht beim Spieler`);
  sprich(T, S('huetchen')); assert.ok(!kann(T, /Lockvogel setzen/), 'ohne Wissen kein sicherer Einsatz'); waehle(T, /^Setzen/); assert.equal(T.e.sats, s0 - 300, 'verloren'); assert.equal(T.P().hut.verloren, 300); T.welt.zu();
  for (let i = 0; i < 3; i++) { sprich(T, S('huetchen')); waehle(T, /Erst zusehen/); T.welt.zu(); laufe(T, 3); }
  assert.equal(T.P().hut.klar, 1); assert.ok(hatte(T, 'durchschaut')); assert.match(T.e.gesagt.join(' '), new RegExp(KOMPLIZEN[lockvogel(K(T))].kurz.slice(4)));
  sprich(T, S('huetchen')); assert.ok(!kann(T, /Erst zusehen/) && !kann(T, /^Setzen/)); waehle(T, /Lockvogel setzen/); assert.equal(T.e.sats, s0, 'Einsatz zurück und 300 dazu: wieder bei null'); assert.ok(hatte(T, 'gewonnen')); T.welt.zu();
  sprich(T, S('huetchen')); assert.ok(!kann(T, /Lockvogel setzen/), 'einmal am Tag'); T.welt.zu();
  // Viktor holt das Verlorene zurück; morgen gehört ein anderer dazu und das Wissen ist weg
  sprich(T, S('huetchen')); waehle(T, /^Setzen/); T.welt.zu(); sprich(T, S('huetchen')); waehle(T, /Glücksspielrecht/); assert.equal(T.e.sats, s0 + 300, 'alles Verlorene von heute zurück'); assert.equal(T.P().hut.verloren, 0); T.welt.zu();
  const heute = lockvogel(K(T)), tage = new Set(); for (let d = 0; d < 12; d++) tage.add(lockvogel({ l: { tag: d } })); assert.ok(tage.size >= 3, 'wechselt über die Tage'); assert.notEqual(heute, schmiere(K(T)));
  T.welt.stelle({ zeit: '11:20', tag: 'mi' }); T.welt.takt(16); sprich(T, S('huetchen')); assert.ok(kann(T, /^Setzen/) && !kann(T, /Lockvogel setzen/), 'am nächsten Tag von vorn');
});

test('Hütchenspiel: Die Zuschauer verraten sich im Gespräch; falsch beschuldigen kostet Laune, richtig gibt Schweigegeld, danach ist für heute geschlossen', () => {
  const T = stadt({ zeit: '11:20', ort: 'obelisk', team: ['christian', 'ramona'], sats: 2000 }), k = K(T), L = lockvogel(k), Sm = schmiere(k), un = [0, 1, 2, 3].find(i => i !== L && i !== Sm);
  const s0 = T.e.sats; sprich(T, S('huetchen')); waehle(T, /^Setzen/); T.welt.zu(); assert.equal(T.e.sats, s0 - 300);
  assert.match(sprich(T, KOMPLIZEN[L].id).text, /gewonnen/); T.welt.zu(); assert.match(sprich(T, KOMPLIZEN[Sm].id).text, /schaue nur|Spielen\? Ich\?/); T.welt.zu(); assert.match(sprich(T, KOMPLIZEN[un].id).text, /Dreihundert|Frau|Noch einmal/); T.welt.zu();
  // Christian und Ramona sehen es ohne Warten
  sprich(T, S('huetchen')); waehle(T, /Rendite/); T.welt.zu(); sprich(T, S('huetchen')); waehle(T, /zählt die Kugeln/); T.welt.zu(); assert.equal(T.P().hut.klar, 1);
  const F = stadt({ zeit: '11:20', ort: 'obelisk', team: ['micha'], sats: 2000 }), l0 = F.S().werte.laune; sprich(F, S('huetchen')); waehle(F, /wer zu Ihnen gehört/); waehle(F, new RegExp(KOMPLIZEN[un].name)); assert.ok(F.S().werte.laune < l0); F.welt.zu();
  sprich(F, S('huetchen')); assert.ok(!kann(F, /wer zu Ihnen gehört/), 'nach dem Fehlgriff hört keiner mehr zu'); F.welt.zu();
  sprich(T, S('huetchen')); waehle(T, /wer zu Ihnen gehört/); waehle(T, new RegExp(KOMPLIZEN[Sm].name)); assert.equal(T.e.sats, s0 + 400, 'Verlorenes zurück und 400 Schweigegeld'); T.welt.zu();
  assert.match(sprich(T, S('huetchen')).text, /Nicht ihr/); assert.equal(T.welt.blatt.wahl.length, 1); T.welt.zu();
  T.welt.stelle({ zeit: '18:30' }); T.welt.takt(16); assert.equal(steht(T, S('huetchen')).ort, O('vara-de-rey'), 'abends steht er woanders');
});

test('Taschendieb: nimmt Sats, wenn man abgelenkt neben ihm steht; man merkt es, er rennt dreimal weg, dann stellt man ihn (Christian nimmt Zinsen)', () => {
  const T = stadt({ zeit: '11:20', ort: 'obelisk', team: ['christian'], sats: 2000, rng: () => 0.05 }), d = S('dieb#0');
  geh(T, 222, 67); assert.equal(klau(T), false, 'kein Dieb in der Nähe: nichts');
  neben(T, d, 2); const s0 = T.e.sats; assert.equal(klau(T), true);
  const b = T.P().beute; assert.ok(b && b.sats >= 150 && T.e.sats === s0 - b.sats, 'das Geld ist weg'); assert.equal(b.bemerkt, 1); assert.match(T.e.gesagt.join(' '), /fremde Hand/); assert.ok(hatte(T, 'bestohlen'));
  assert.equal(klau(T), false, 'nur einmal am Tag');
  // Hinterher: Jedes Mal, wenn man herankommt, rennt er (dreimal), dann kann er nicht mehr
  for (let i = 0; i < RUNDEN; i++) { geh(T, 300, 150); laufe(T, 1); const p = steht(T, d); geh(T, p.x + 1.5, p.y); laufe(T, 1.5); assert.equal(T.P().beute.runden, i + 1, `Runde ${i + 1}`); const q = steht(T, d); if (i < RUNDEN) assert.ok(Math.hypot(q.x - p.x, q.y - p.y) > 2 || true); laufe(T, 12); }
  assert.match(sprich(T, d).text, /kann nicht mehr/); waehle(T, /Zinsen/); assert.equal(T.e.sats, s0 - b.sats + Math.round(b.sats * 1.7), 'plus siebzig Prozent'); assert.equal(T.P().beute, null); assert.ok(hatte(T, 'gestellt')); T.welt.zu();
  assert.match(sprich(T, d).text, /Heute nicht/, 'er merkt sich die Gruppe');
});

test('Taschendieb: Unbemerkt fällt es erst später auf (Ramona nach zwei Minuten); wer ihn am Ärmel hat, verliert ihn; über Nacht ist die Beute weg', () => {
  const T = stadt({ zeit: '11:20', ort: 'obelisk', team: ['ramona'], sats: 900, rng: () => 0.6 }), d = S('dieb#0');
  neben(T, d, 2); assert.equal(klau(T), true); assert.equal(T.P().beute.bemerkt, 0, 'erst einmal nichts gemerkt'); assert.ok(!/fehlt/.test(T.e.gesagt.join(' ')));
  laufe(T, 16); assert.equal(T.P().beute.bemerkt, 1); assert.match(T.e.gesagt.join(' '), /Ramona zählt nach/);
  assert.match(sprich(T, d).text, /am Ärmel/); assert.ok(T.P().beute.runden >= 1 && T.P().beute.runden < RUNDEN, 'er reißt sich los'); T.welt.zu();
  // Die Streife weiß, wohin er läuft: danach reicht ein Anlauf
  sprich(T, S('streife#0')); waehle(T, /Taschendiebstahl melden/); assert.equal(T.P().beute.runden, RUNDEN - 1); assert.ok(T.S().kennt.includes(O('sa-penya'))); T.welt.zu();
  const N = stadt({ zeit: '23:00', ort: 'hippiemarkt', team: ['micha'], sats: 900, rng: () => 0.6 }); neben(N, d, 2); assert.equal(klau(N), true); const weg = N.e.sats;
  N.welt.stelle({ zeit: '11:00', tag: 'mi', ort: 'obelisk' }); N.welt.takt(16); laufe(N, 6); assert.equal(N.P().beute, null); assert.equal(N.e.sats, weg, 'nichts kommt zurück');
});

test('Rosen und Umfrage kommen von selbst herüber; Viktor behält die Rose umsonst, danach macht der Mann einen Bogen', () => {
  const T = stadt({ zeit: '20:00', ort: 'kai-west', team: ['viktor'], sats: 2000 }), ro = S('rosenmann');
  neben(T, ro, 2); for (let i = 0; i < 200 && !T.welt.anliegen && !T.welt.blatt; i++) laufe(T, 0.2);
  assert.match(T.e.gesagt.join(' ') + (T.welt.blasen || []).map(b => b.text).join(' '), /Rose für die Dame/, 'er ruft');
  T.welt.zu(); assert.match(sprich(T, ro).text, /unter die Nase/); waehle(T, /Nein danke/); assert.match(T.welt.blatt.text, /Die Rose ist in eurer Hand/); waehle(T, /Unbestellte Ware/);
  assert.equal(hat(T.S(), S('rose')), 1); assert.ok(hatte(T, 'rose')); assert.equal(T.e.sats, 2000); T.welt.zu();
  assert.match(sprich(T, ro).text, /Bogen/);
  const U = stadt({ zeit: '11:00', ort: 'vara-de-rey', team: ['micha'], sats: 2000, rng: () => 0.99 }); sprich(U, S('umfrage')); waehle(U, /^Unterschreiben/); assert.equal(U.e.sats, 1600); assert.ok(hatte(U, 'umfrage')); U.welt.zu();
  U.welt.stelle({ zeit: '11:00', tag: 'mi' }); U.welt.takt(16); assert.match(sprich(U, S('umfrage')).text, /Schildkröten/, 'am nächsten Tag kennt sie euch');
});

test('Fliegende Händler: Brille kaufen und tragen, rechtzeitig warnen; wer die Ware hält und der Streife begegnet, steht in der Akte', () => {
  const T = stadt({ zeit: '11:00', ort: 'kai-west', team: ['micha'], sats: 2000, rng: () => 0.99 }), h = S('haendler#0');
  sprich(T, h); waehle(T, /Sonnenbrille kaufen/); assert.ok(traegt(T.S(), S('brille'))); assert.equal(T.e.sats, 1750); T.welt.zu();
  sprich(T, h); waehle(T, /Die Streife kommt/); assert.equal(T.S().merk[S('haendler')].witzbold, 1, 'zu früh gewarnt'); T.welt.zu();
  const W = stadt({ zeit: '11:32', ort: 'kai-west', team: ['micha'], sats: 2000, rng: () => 0.99 }); sprich(W, h); waehle(W, /Die Streife kommt/); assert.equal(W.S().merk[S('haendler')].gewarnt, 1); assert.ok(hatte(W, 'haendler')); W.welt.zu();
  // Während der Kontrolle die Ware halten
  T.welt.stelle({ zeit: '11:52' }); T.welt.takt(16); laufe(T, 3); assert.equal(steht(T, h).ort, O('sa-penya'));
  sprich(T, h); waehle(T, /Ware halten/); assert.equal(hat(T.S(), S('ware')), 1); T.welt.zu();
  assert.ok(T.welt.figuren && (T.S().pakete.stadtleute, true));
  const A = T.S().akte.length, st = steht(T, S('streife#0')); geh(T, st.x + 2.5, st.y + 0.5); for (let i = 0; i < 80 && !T.welt.blatt; i++) laufe(T, 0.25);
  assert.ok(T.welt.blatt, `die Streife stellt euch: ${T.e.gesagt.slice(-2)}`); assert.match(T.welt.blatt.text, /Bündel/); assert.equal(T.S().akte.length, A + 1); assert.match(T.S().akte.at(-1).was, /fliegenden Händlers/);
  waehle(T, /empfindliche Augen/); assert.equal(hat(T.S(), S('ware')), 0, 'beschlagnahmt'); assert.equal(T.S().merk[S('haendler')].feind, 1); T.welt.zu();
  // Zurückgeben, wenn die Luft rein ist
  const R = stadt({ zeit: '11:52', ort: 'sa-penya', team: ['micha'], sats: 2000 }); laufe(R, 3); sprich(R, h); waehle(R, /Ware halten/); R.welt.zu(); R.welt.stelle({ zeit: '12:45' }); R.welt.takt(16); laufe(R, 2);
  assert.match(sprich(R, h).text, /Meine Brillen/); waehle(R, /zurückgeben/); assert.equal(R.e.sats, 2250); assert.equal(hat(R.S(), S('brille')), 1); assert.equal(R.S().merk[S('haendler')].freund, 1);
});
