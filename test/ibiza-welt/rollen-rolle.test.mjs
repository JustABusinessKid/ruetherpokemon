// Paket „rollen“, Punkte 1, 2, 4 und 5: Kleidung auf zwei Wegen, für echt gehalten, Glaubwürdigkeit, Auffliegen, Lohn, Kollegen, Rollenbuch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { als, zieh, antwort, tagWeiter, punkt, texte, wirke, S, K } from './rollen-hilfe.mjs';
import { QUELLEN } from '../../js/ibiza/rollen/kleidung.js';
import { ROLLEN, ALLE, ding, tag, kann, glaube, auffliegen, clean, GLAUBE, NAMEN } from '../../js/ibiza/rollen/rolle.js';

const g = (T, r) => S(T).g[r], mit = (T, f) => { const k = T.welt.kontext(); f(k); return k.meld.map(m => m.text).join(' '); };

// [Rolle, Ort, Zeit, Figur oder Punkt, Knopf]
const WEGE = [
  ['koch', 'personal.kueche', '15:30', 'p:haken', /Aufsetzen/], ['koch', 'la-sal', '13:20', 'gaeste-koch', /Mütze muss/], ['koch', 'la-sal', '13:20', 'gaeste-koch', /Dosenbier/],
  ['bademeister', 'rettungsturm', '11:00', 'strand-retter', /Dosenbier/], ['bademeister', 'rettungsturm', '11:00', 'strand-retter', /Ablösung/], ['bademeister', 'personal.waescherei', '13:15', 'p:waescheregal', /Anziehen/], ['bademeister', 'shop-wi', '11:00', 'k:k-bademeister'],
  ['arzt', 'spa.umkleide', '11:00', 'p:spind-arzt', /Kittel anziehen/], ['arzt', 'pool-palace', '11:00', 'familie-joerg', /Kittel/],
  ['animateur', 'pool-palace', '11:00', 'gaeste-animateur', /Vertretung/], ['animateur', 'personal.personalraum', '10:00', 'p:spind-animateur', /Anziehen/], ['animateur', 'shop-wi', '11:00', 'k:k-animateur'],
  ['inspektor', 'kongress.foyer', '11:00', 'p:brett', /Arm klemmen/], ['inspektor', 'lobby-palace.rezeption', '11:00', 'gaeste-rezeption', /Klemmbrett/],
];
test('Punkt 1: jede Kleidung gibt es auf mindestens zwei Arten; man trägt sie sofort und das Rollenbuch kommt mit', () => {
  for (const r of ALLE) assert.ok(WEGE.filter(w => w[0] === r).length >= 2 && QUELLEN[r].length >= 2, r);
  for (const [r, ort, zeit, wen, re] of WEGE) {
    const T = als(null, { ort, zeit, immer: 0 }), was = `${r} über ${wen}`; K.gib(T.s, 'dosenbier', 1);
    if (wen.startsWith('k:')) { T.welt.punkt('rollen-staender-p'); T.welt.bestelle(`rollen-${wen.slice(2)}`); T.sek(8); } else { if (wen.startsWith('p:')) T.welt.punkt(`rollen-${wen.slice(2)}`); else T.welt.sprich(wen); T.waehle(re); }
    assert.ok(K.hat(T.s, ding(r)), `${was}: ${T.welt.blatt?.text} ${texte(T)}`); assert.equal(T.s.an[K.REG.dinge.get(ding(r)).platz], ding(r), `${was}: angezogen`);
    assert.ok(K.hat(T.s, 'rollen-buch') && T.s.alben['rollen-rollen'][`rollen-r-${r}`] != null, `${was}: Buch und Sammlung`);
    T.welt.zu(); T.min(1); assert.ok(g(T, r) >= 25, `${was}: Rolle beginnt`);
    const D = K.REG.dinge.get(ding(r)); assert.ok(D.tags.includes(tag(r)) && D.zeichne, `${was}: Tag und sichtbar`);
  }
});

test('Punkt 1: Wer als Koch gilt, wird in der Hotelküche geduldet, ohne Mütze nicht', () => {
  for (const [r, erlaubt] of [['koch', true], ['inspektor', true], ['animateur', false], [null, false]]) {
    const T = als(r, { ort: 'personal.kueche', zeit: '10:00' }); T.min(1);
    assert.equal(K.aktivVon(T.s, 'hildegard').includes('entdecken-geduldet'), erlaubt, `${r}`);
    T.s.zaehler.erwischt = 0; T.sek(20); if (erlaubt) assert.equal(T.s.zaehler.erwischt, 0, 'niemand wirft den Koch hinaus');
  }
});

test('Punkt 2: verschiedene Rüther passen verschieden gut, sichtbar als Größe und Zustand', () => {
  assert.ok(kann('koch', 'hildegard') > kann('koch', 'viktor') && kann('animateur', 'viktor') < 0.2 && kann('inspektor', 'christian') > kann('inspektor', 'micha'));
  const start = (r, p) => { const T = als(r, { team: [p] }); return [g(T, r), T]; };
  const [hi, T] = start('koch', 'hildegard'), [vi] = start('koch', 'viktor'); assert.ok(hi > vi + 15, `${hi} ${vi}`);
  assert.equal(Math.round(T.s.leib?.hildegard?.werte?.[GLAUBE] ?? T.s.werte[GLAUBE]), hi); T.min(1); assert.ok(K.aktivVon(T.s, 'hildegard').includes('rollen-sitzt'));
});

test('Punkt 2: Pegel, falsche Kleidung, Rollenwechsel und die eigene Familie senken die Glaubwürdigkeit', () => {
  const sinkt = (name, f, r = 'koch') => { const T = als(r, { ort: r === 'koch' ? 'la-sal' : 'pool-palace', zeit: '13:20' }), vor = g(T, r); f(T); T.min(21); assert.ok(g(T, r) < vor, `${name}: ${vor} → ${g(T, r)} ${texte(T)}`); };
  sinkt('Pegel', T => T.welt.stelle({ werte: { pegel: 95 } })); sinkt('nass', T => wirke(T, { setze: { nass: 100 }, zustand: { nass: 300 } }));
  sinkt('zwei Rollen', T => { K.gib(T.s, 'rollen-arzt', 1); K.trage(T.s, 'rollen-arzt'); });
  const T = als('koch', { ort: 'la-sal', zeit: '13:20', team: ['christian'] }), vor = g(T, 'koch'), Hi = K.REG.figuren.get('familie-hildegard'), k = { ...T.welt.kontext(), f: Hi }, N = K.REG.anhang.filter(a => a.paket === 'rollen' && a.tags?.includes('familie')).flatMap(a => a.nah).find(n => K.gilt(n.wenn, k));
  assert.match(N.sagt(k), /^Christian! /); K.wirke(N.wirkung, k); assert.equal(g(T, 'koch'), vor - 8);
  T.welt.sprich('familie-hildegard'); assert.ok(T.welt.blatt.wahl.some(o => /verwechseln/.test(o.text)), 'Ausweg im Gespräch');
});

test('Punkt 2: Bei null fliegt man auf: Tat und Jagd, komischer Ausweg oder mithelfen; am nächsten Tag geht es wieder', () => {
  for (const [re, nach] of [[/Rennen/, T => assert.ok(T.welt.jagd, 'Jagd')], [/Polonaise/, T => assert.ok(!T.welt.jagd && T.s.zaehler['rollen-witz'] === 1)], [/zugeben/, T => assert.ok(!T.welt.jagd)]]) {
    const T = als('animateur', { immer: 0 }); S(T).g.animateur = 5; K.trage(T.s, 'rollen-animateur'); wirke(T, { zustand: { mies: 60 } }); T.welt.stelle({ werte: { pegel: 95 } }); T.min(12); // betrunken im Dienst: von allein
    assert.equal(T.welt.blatt?.name, 'Aufgeflogen: Animateur'); T.waehle(re); nach(T);
    assert.equal(S(T).aus.animateur, T.welt.lage.tag);
    assert.ok(!K.aktivVon(T.s, 'hildegard').some(z => z.startsWith('rollen-')), 'die Verkleidung wirkt heute nicht mehr');
  }
  const T = als('animateur'); S(T).aus.animateur = T.welt.lage.tag; S(T).auf.animateur = 1; tagWeiter(T, 'mi'); if (!K.hat(T.s, 'rollen-animateur')) zieh(T, 'animateur'); K.trage(T.s, 'rollen-animateur'); T.min(2);
  assert.ok(g(T, 'animateur') > 0 && g(T, 'animateur') < 25 + 45 * kann('animateur', 'hildegard') + 1, 'morgen wieder, mit Misstrauen');
});

test('Punkt 2: durchhalten bringt Trinkgeld, Foto am Brett und eine eigene Schicht am nächsten Tag', () => {
  const T = als('bademeister', { immer: 0 }), sats = T.e.sats;
  for (const id of ['ertrinkt', 'braun', 'liege', 'pferd', 'kalt']) { const R = K.REG.wachen.get(`rollen-a-${id}`), k = T.welt.kontext(), o = R.folge.rede[0].wahl.find(q => K.gilt(q.wenn, k)); K.wirke(o.wirkung, k); }
  assert.ok(T.e.sats >= sats + 300, 'Trinkgeld'); T.min(95);
  assert.equal(S(T).monat?.p, 'hildegard', JSON.stringify(S(T))); assert.ok(K.hat(T.s, 'rollen-dienstplan')); assert.ok(punkt(T, 'foto-hildegard-0') && punkt(T, 'foto-hildegard-1') && !punkt(T, 'foto-viktor-0') && punkt(T, 'rahmen-0'), 'das echte Gesicht hängt');
  assert.equal(K.REG.punkte.get('rollen-foto-hildegard-0').gesicht, 'hildegard');
  assert.ok(K.REG.pakete.get('rollen').gehoert(T.welt.kontext()).some(q => /Dienstplan/.test(q.text)), 'steht unter „Heute“');
  tagWeiter(T, 'mi', '09:30'); K.trage(T.s, 'rollen-bademeister'); const s2 = T.e.sats; texte(T); T.min(155); const t = texte(T);
  assert.match(t, /beginnt die Schicht/); assert.match(t, /Lohntüte/); assert.ok(T.e.sats >= s2 + 1200 && !S(T).schicht && !K.hat(T.s, 'rollen-dienstplan'));
  // wer nicht kommt, steht als unentschuldigt am Brett, und das Personal sagt es
  const U = als('bademeister'); S(U).schicht = { r: 'bademeister', tag: U.welt.lage.tag + 1, da: 0, ruf: 0 }; const ruf = U.s.ruf.personal || 0; tagWeiter(U, 'mi', '11:58'); U.karte('lobby-palace', 28, 20); U.min(5);
  assert.deepEqual(S(U).f.schicht, [U.welt.lage.tag, 'fehlt']); assert.ok((U.s.ruf.personal || 0) < ruf);
});

test('Punkt 4: Kollegen: Ausrede, Gefallen mit Rückendeckung, Verpfeifen bei schlechtem Ruf', () => {
  const T = als('bademeister', { ort: 'rettungsturm', immer: 0 }), v = g(T, 'bademeister'); K.gib(T.s, 'dosenbier', 1);
  antwort(T, 'kollege-2', /Dosenbier/); assert.equal(S(T).deckt.bademeister, 3); assert.equal(NAMEN[2], 'Marlon'); assert.ok(g(T, 'bademeister') > v);
  mit(T, k => auffliegen(k, 'bademeister', 'hildegard')); assert.ok(g(T, 'bademeister') === 38 && !S(T).deckt.bademeister && S(T).aus.bademeister == null, 'einmal gerettet');
  mit(T, k => auffliegen(k, 'bademeister', 'hildegard')); assert.equal(S(T).aus.bademeister, T.welt.lage.tag, 'zweimal nicht');
  // von sich aus: Wer dichthält, stellt sich dazu, wenn es wackelt; wer schlecht denkt, ruft es über den Platz
  const U = als('bademeister', { ort: 'rettungsturm' }), an = i => K.REG.anhang.filter(a => a.paket === 'rollen' && a.figur === 'strand-retter').flatMap(a => a.nah || [])[i]; S(U).deckt.bademeister = 1; S(U).g.bademeister = 40;
  const k = U.welt.kontext(); assert.ok(K.gilt(an(0).wenn, k)); K.wirke(an(0).wirkung, k); assert.equal(S(U).g.bademeister, 52); assert.ok(!K.gilt(an(0).wenn, U.welt.kontext()), 'einmal am Tag');
  U.s.ruf.personal = -20; delete S(U).deckt.bademeister; antwort(U, 'kollege-2', /Umdrehen/); const q = U.welt.kontext(), v2 = S(U).g.bademeister; assert.ok(K.gilt(an(1).wenn, q)); K.wirke(an(1).wirkung, q); assert.equal(S(U).g.bademeister, v2 - 25);
  assert.match(antwort(U, 'kollege-3', /Schnell weiter/), /Der wischt NIE/);
});

test('Punkt 5: Rollenbuch nennt Quellen, Eignung und wie gut man war; Weg wird eingezeichnet', () => {
  const T = als(null, { ort: 'lobby-palace.rezeption', immer: 0 }); T.welt.punkt('rollen-aushang'); T.waehle(/Zettel abreißen/); T.welt.zu(); assert.ok(K.hat(T.s, 'rollen-buch'));
  zieh(T, 'koch'); T.welt.tasche(); T.welt.benutze('rollen-buch'); assert.match(T.welt.blatt.text, /Fünf Rollen, 1 gespielt/, T.welt.blatt.text);
  T.waehle(/^Koch/); assert.match(T.welt.blatt.text, /Bestwert: \d+ \(Hildegard\)/); assert.match(T.welt.blatt.text, /Reihenfolge: Hildegard/); T.waehle(/Zurück/);
  T.waehle(/^Arzt/); assert.match(T.welt.blatt.text, /Noch nie gespielt/); T.waehle(/Jörg/); assert.equal(T.s.flags['ziel-ort'], 'pool-palace');
  assert.ok(ALLE.every(r => ROLLEN[r].dazu));
});

test('Spielstand: kaputte Werte fallen heraus, gute bleiben', () => {
  const T = als('koch'), heil = clean(JSON.parse(JSON.stringify(S(T)))); assert.deepEqual(heil, S(T));
  const c = clean({ g: { koch: 'x', quatsch: 5, arzt: 40 }, f: { a: [1, {}], b: [2, 'gut'], 'KAPUTT!': [1, 1] }, m: [3, 'nudel'], monat: { p: 'fremd', r: 'koch', tag: 1 }, schicht: { r: 'inspektor', tag: 3 }, insp: { n: 'x' }, best: { koch: { p: 'viktor', n: 12.4 } } });
  assert.deepEqual([c.g, c.f, c.m, c.monat, c.schicht, c.insp, c.best], [{ arzt: 40 }, { b: [2, 'gut'] }, ['nudel'], null, null, null, { koch: { p: 'viktor', n: 12 } }]);
});
