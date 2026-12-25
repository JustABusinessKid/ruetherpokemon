// Ibiza-Welt, Paket „nachts“: Nachtschicht (Punkt 1) und Schlafwandler (Punkt 2) mit ihren Folgen, durch die Laufzeit gespielt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WT, hat, traegt, als } from '../../js/ibiza/index.js';
import { nacht, geh, neben, punkt, sprich, waehle, kann, laufe, fertig, steht, hatte, N } from './nachts-hilfe.mjs';
import { familieHeute, morgen } from '../../js/ibiza/nachts/wandler.js';

const hier = (T, ort) => T.welt.kontext().orte.has(ort);

test('Belegschaft: nachts alle fünf auf Posten, tags höchstens schlafend; der Portier schläft bis zwanzig nach vier', () => {
  const T = nacht({ tag: 'mi', zeit: '03:00' });
  for (const [id, ort] of [['portier', 'lobby-palace.eingang'], ['baecker', 'personal.kueche'], ['bohnertrupp', /^lobby-palace/], ['wache', /white-island/], ['poolreiniger', /pool/]]) { const p = steht(T, N(id)); assert.ok(p && (ort.test ? ort.test(p.ort) : p.ort === ort), `${id}: ${p?.ort}`); }
  T.vor(100); assert.equal(steht(T, N('portier')).tut, 'trinkt seinen ersten Kaffee');
  const M = nacht({ zeit: '08:30' }); for (const id of ['portier', 'baecker', 'bohnertrupp', 'wache', 'poolreiniger']) assert.equal(steht(M, N(id)), null, id);
});

test('Portier: austricksen gibt Schlüssel oder Mütze, wecken kostet Ruf, dreimal Karten bringt das Klopfzeichen und am Tag einen Gruß', () => {
  const T = nacht({ zeit: '00:55', rng: () => 0.1 }), S = T.S;
  assert.match(sprich(T, N('portier')).text, /schläft im Sitzen/); waehle(T, /Schlüsselbrett/); assert.equal(hat(S(), N('schluessel')), 1); assert.ok(S().akte.length, 'steht in der Akte');
  sprich(T, N('portier')); waehle(T, /Mütze leihen/); assert.ok(traegt(S(), N('muetze')));
  const P = nacht({ zeit: '00:55', rng: () => 0.95 }); const r0 = P.S().ruf.personal || 0; sprich(P, N('portier')); waehle(P, /Schlüsselbrett/); assert.ok(P.S().ruf.personal < r0 && !hat(P.S(), N('schluessel'))); assert.match(P.welt.blatt.text, /Schlüssel|Willkommen|Sorten/);
  const K = nacht({ zeit: '00:55', rng: () => 0.95 }); // immer verlieren: Klopfzeichen gibt es trotzdem
  for (let i = 0; i < 3; i++) { if (!K.S().einmal[N('portier-wach')] || K.S().einmal[N('portier-wach')] !== K.L().tag) { sprich(K, N('portier')); waehle(K, /Sanft wecken/); } K.welt.zu(); sprich(K, N('portier')); waehle(K, /Runde Karten/); fertig(K); sprich(K, N('portier')); assert.ok(!kann(K, /Runde Karten/), 'eine Partie je Nacht'); K.welt.zu(); K.welt.stelle({ zeit: '00:55', tag: WT[(K.L().wt + 1) % 7] }); }
  assert.equal(K.S().flags[N('klopfzeichen')], true); assert.equal(K.S().merk[N('portier')].schuld, 1);
  K.S().flags['entdecken-vermerk'] = 1; K.welt.stelle({ zeit: '10:00', tag: WT[(K.L().wt + 1) % 7] }); sprich(K, 'gaeste-rezeption'); waehle(K, /Don Eladio/); assert.equal(K.S().flags['entdecken-vermerk'] || 0, 0, 'Vermerk gestrichen');
});

test('Bäcker: helfen gibt warme Brötchen, am Morgen liegen schiefe im La Sal und Hildegard freut sich', () => {
  const T = nacht({ zeit: '02:10', team: ['christian', 'micha'] }), S = T.S; sprich(T, N('baecker')); waehle(T, /formen helfen/); fertig(T);
  assert.equal(hat(S(), N('broetchen')), 4); assert.ok(hatte(T, N('nur'), N('o-backen')));
  T.welt.stelle({ zeit: '08:00', tag: WT[(T.L().wt + 1) % 7] }); T.welt.takt(16); assert.match(punkt(T, N('schiefe')).text, /schiefen Brötchen/); waehle(T, /eigenen Brötchen/);
  const r = S().ruf.familie || 0; T.welt.stelle({ zeit: '12:00' }); sprich(T, 'familie-hildegard'); waehle(T, /selbst gebacken/); assert.ok(S().ruf.familie > r);
});

test('Poolreiniger, Bohnertrupp, Wache: Kollege darf schwimmen, die Lobby ist morgens glatt, ein richtiges Wort gibt den Nachtfunk', () => {
  const T = nacht({ zeit: '01:00' }), S = T.S; sprich(T, N('poolreiniger')); assert.match(waehle(T, /Dürfen wir/).text, /Wer keschert/); sprich(T, N('poolreiniger')); waehle(T, /Kescher halten/); fertig(T); assert.equal(S().merk[N('poolreiniger')].hilfe, 1);
  punkt(T, N('gesperrt')); waehle(T, /Bahnen ziehen/); fertig(T); assert.equal(S().zaehler[N('bahnen')], 1);
  sprich(T, N('bohnertrupp')); waehle(T, /mitfahren/); fertig(T);
  T.welt.stelle({ zeit: '03:00' }); sprich(T, N('wache')); const i = [0, 1, 2].find(i => (i + T.L().tag % 3) % 3 === 0), opt = T.welt.blatt.wahl[i]; T.welt.waehle(i); assert.match(T.welt.blatt?.text || T.e.gesagt.join(' '), /Passt!/, opt.text); assert.equal(hat(S(), N('funk')), 1);
  T.welt.stelle({ zeit: '09:00', tag: WT[(T.L().wt + 1) % 7] }); assert.match(punkt(T, N('glatteis')).text, /Von euch/); assert.match(punkt(T, N('rekord')).text, /20 Bahnen/);
});

test('Schlafwandler: folgen führt zum Fund, zu nah weckt, nach Hause bringen zahlt sich am Tag aus', () => {
  const T = nacht({ tag: 'mo', m: 1, zeit: '00:52', team: ['christian', 'hildegard', 'viktor', 'micha', 'ramona', 'stefan'] }), S = T.S, id = N('wandler-albers'); T.vor(4);
  sprich(T, id); waehle(T, /Leise folgen/); T.welt.zu(); assert.equal(S().flags[N('hinter')], 'albers');
  for (let i = 0; i < 160 && !S().flags[N('klopfzeichen')]; i++) { const p = steht(T, id); assert.ok(p, 'er läuft noch'); geh(T, p.karte, p.x + 4, p.y); laufe(T, 5, 250); } // vier Schritte hinterher
  assert.equal(S().flags[N('klopfzeichen')], true, 'er klopft im Schlaf vor'); assert.ok(hatte(T, N('wege'), N('w-albers'))); assert.ok(!S().flags[N('hinter')]);
  const W = nacht({ tag: 'mo', m: 1, zeit: '00:52', team: ['christian'] }), w = N('wandler-albers'), r0 = W.S().ruf.personal || 0; W.vor(4); sprich(W, w); waehle(W, /Leise folgen/); W.welt.zu();
  for (let i = 0; i < 80 && W.S().flags[N('hinter')]; i++) { const p = steht(W, w); if (!p) break; geh(W, p.karte, p.x + 0.5, p.y); laufe(W, 0.5); }
  assert.equal(W.S().merk[w].geweckt, W.L().tag, 'zu nah: aufgewacht'); assert.ok(W.S().ruf.personal < r0); W.vor(3); assert.equal(steht(W, w), null, 'rennt nach Hause');
  const H = nacht({ tag: 'di', m: 1, zeit: '01:15', team: ['christian'] }), v = N('wandler-wendland'); H.vor(4); sprich(H, v); waehle(H, /Nach Hause/); assert.equal(H.welt.akt?.id, N('heim-wendland')); laufe(H, 12); assert.equal(H.S().flags[N('hand')], 'wendland');
  geh(H, 'wing-2000', 22.5, 21.5); laufe(H, 2); assert.ok(!H.welt.akt); assert.equal(H.S().merk[v].heim, H.L().tag); H.welt.stelle({ zeit: '11:30', tag: 'mi' }); assert.match(sprich(H, v).text, /Zettel/); const s0 = H.e.sats; waehle(H, /Trinkgeld/); assert.ok(H.e.sats >= s0 + 400);
});

test('An der Hand: der Schlafende geht mit, tut unterwegs, was am Ort zu tun ist, und wundert sich am Tag', () => {
  const T = nacht({ tag: 'mi', m: 2, zeit: '01:05', team: ['christian'] }), w = N('wandler-whitcombe'); T.vor(4); sprich(T, w); waehle(T, /An die Hand/); T.welt.zu(); laufe(T, 20);
  const p = steht(T, w), u = T.v.u; assert.ok(p.karte === 'out'); geh(T, 'out', 134, 100); // bis zum Kreisel ist er nachgekommen oder verloren: hier steht er per Uhr
  T.S().flags[N('hand')] ||= 'whitcombe'; geh(T, p.karte, p.x + 1, p.y); laufe(T, 6); assert.ok(T.S().flags[N('hand')], `er geht mit (${u.x})`); assert.ok(T.welt.kontext().nahe([w], 4), 'steht neben uns');
});

test('Einer aus der Familie wandelt, nie einer, den man steuert; am Morgen erinnert er sich nicht, aber es gibt Spuren', () => {
  let n = 0;
  for (let i = 0; i < 14; i++) { const T = nacht({ passt: t => t % 14 === i, zeit: '01:10', team: ['christian', 'hildegard'] }); const an = familieHeute(T.welt.kontext()); for (let j = 0; j < 4; j++) T.vor(5);
    const l = T.L().ereignisse.filter(e => /wandelt-(hildegard|christian|micha|ramona|viktor|stefan)/.test(e)); assert.equal(l.length, an ? 1 : 0); if (!an) continue; n++; assert.ok(!/hildegard|christian/.test(l[0])); const wer = l[0].split('-').pop();
    assert.ok(steht(T, N(`wandler-${wer}`)), wer); T.welt.stelle({ zeit: '09:30', tag: WT[(T.L().wt + 1) % 7] }); T.welt.takt(16); assert.match(punkt(T, N(`spur-${wer}`)).name, /./); }
  assert.ok(n >= 4 && n < 13, `manche Nächte: ${n}`);
  const T = nacht({ m: 4, zeit: '09:30', team: ['christian'] }); (T.S().merk[N('wandler-viktor')] ||= {}).gewandelt = T.L().tag - 1; for (const zeit of ['09:30', '11:00', '13:30', '16:00']) if (!steht(T, 'familie-viktor')) T.welt.stelle({ zeit }); sprich(T, 'familie-viktor'); waehle(T, /Gut geschlafen/); assert.match(T.welt.blatt.text, /nass/); waehle(T, /Alles erzählen/); assert.equal(T.S().einmal[N('sagen-viktor')], T.L().tag);
});

test('Selber woanders aufwachen: nur mit Kater und zu wenig Schlaf, selten, ohne Verlust', () => {
  let da = 0; for (let i = 0; i < 40; i++) { const T = nacht({ passt: t => t % 40 === i, zeit: '05:35', team: ['christian'] }), S = T.S(), vor = { ...S.tasche }, sats = T.e.sats; S.pakete.zimmer.nacht = { tag: T.L().tag - 1, art: 'bett', von: 1700, ruhe: 5, muede: 40 };
    const k = T.welt.kontext(); morgen(k); assert.ok(!S.flags[N('woanders')], 'ohne Kater nie'); als(S, 'christian', () => { S.werte.kater = 60; }); T.welt.tun({ wirkung: q => morgen(q) }); T.welt.takt(16);
    if (S.flags[N('woanders')]) { da++; assert.ok(T.e.sats >= sats && Object.keys(vor).every(d => (S.tasche[d] || 0) >= vor[d])); assert.ok(hatte(T, N('wege'), N('w-selbst'))); } }
  assert.ok(da >= 4 && da <= 20, `${da} von 40`);
});
