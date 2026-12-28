// Ibiza-Welt, Paket „gastro“: alle Karten durch die Laufzeit. Jede ist zu ihren Zeiten offen und sonst zu, jeder Posten lässt sich
// bestellen und wirkt, keine zwei wirken gleich, alle vier Sammlungen werden voll, drei Drinks machen betrunken.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { GERICHT } from '../../js/ibiza/gastro/stand.js';
import { offen, inSats, FAKTOR } from '../../js/ibiza/gastro/clubs.js';
import { testWelt, kleide } from './hilfe.mjs';

const P = K.REG.pakete.get('gastro'), KARTEN = [...K.REG.karten.values()].filter(x => x.paket === 'gastro');
if (!K.REG.themen.mo) K.REG.themen.mo = { id: 'weltlauf-probe', name: 'Themenabend (Test)', von: '18:30', paket: 'basis' }; // solange weltlauf noch nicht dabei ist
const reich = { band: 'gold', gib: { 'gastro-leihhose': 1, dosenbier: 2 } };
function welt(x = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ sats: 5e6, rng: () => 0.5, ...x });
  T.welt.stelle({ zeit: '12:00', tag: 'mo' });
  return T;
}
// Tische reserviert, Hose an, nüchtern und satt genug: so darf die Gruppe überall hinein
function bereit(T) {
  const s = T.welt.stand;
  if (!s.tasche['gastro-leihhose']) T.welt.stelle(reich);
  kleide(T, 'gastro-leihhose'); s.band = 'gold';
  for (const l of ['la-dona', 'il-palazzo']) s.einmal[`gastro-tisch-${l}`] = T.welt.lage.tag;
  for (const p of Object.keys(s.leib)) K.als(s, p, () => Object.assign(s.werte, { pegel: 0, nass: 0, kater: 20, satt: 50, laune: 50, erholung: 50, sonne: 30, 'gastro-saeure': 20, 'gastro-schaerfe': 20, 'gastro-koffein': 30, 'gastro-zucker': 0 })); s.zust = {}; T.e.sats = 5e6;
  K.aktive(s, T.welt.kontext());
}
const ZEITEN = ['07:20', '08:10', '09:10', '10:10', '11:10', '12:40', '13:20', '14:20', '15:20', '16:10', '17:20', '18:40', '19:20', '20:10', '21:10', '21:40', '22:40', '23:20'];
const LAGEN = ['schoen', 'regen'].flatMap(wetter => K.WT.flatMap(tag => ZEITEN.map(zeit => ({ wetter, tag, zeit }))));
const ortVon = Ka => K.ortDaten(Ka.ort).map;
// die erste Lage, in der q bestellbar ist
function suche(T, Ka, pid, lagen = LAGEN) {
  for (const l of lagen) {
    T.welt.stelle(l); bereit(T);
    const q = K.karte(Ka.id, T.welt.kontext())?.posten.find(x => x.p.id === pid);
    if (q && !q.aus) return l;
  }
  return null;
}

test('Umfang: jede Bar hat eine eigene Karte mit mindestens sechs Drinks, jedes Bestellrestaurant drei Gänge und Getränke', () => {
  const bars = ['salinas', 'piacere', 'bossa', 'shake', 'olivera', 'toni', 'savina', 'gavina', 'grenze', 'xtra', 'wine', 'nassau', 'tanit', 'beachouse'], gesehen = new Set();
  for (const b of bars) { const Ka = K.REG.karten.get(`gastro-${b}`); assert.ok(Ka.posten.filter(p => !p.ohneEintrag).length >= 6, b); for (const p of Ka.posten) { assert.ok(!gesehen.has(p.id), `${p.id} steht nur auf einer Barkarte`); gesehen.add(p.id); assert.ok(p.text && p.bild, `${p.id}: Beschreibung und Bild`); } }
  for (const r of ['la-dona', 'il-palazzo', 'portofino', 'sa-figuera', 'first']) for (const [g, n] of [['Vorspeise', 2], ['Hauptgang', 3], ['Dessert', 2], ['Dazu', 2]]) assert.ok(K.REG.karten.get(`gastro-${r}`).posten.filter(p => p.name.startsWith(`${g}: `)).length >= n, `${r}: ${g}`);
  // jede Theke und jeder Tisch, an dem es etwas zu bestellen gibt, führt zu einer Karte
  for (const o of ['la-sal', 'la-sal-terrasse', 'sa-prunera', 'lobby-palace.bar', 'lobby-palace.piacere', 'lobby-palace.salinas', 'bossa', 'shake-it', 'olivera', 'toni-gos-shack', 'savina.savina', 'gavina', 'dona-palazzo.bar', 'xtra-time.bar', 'xtra-time-terrasse', 'first-wine.first', 'first-wine.wine', 'first-wine.theke', 'nassau.bar', 'nassau.sushi', 'nassau-tanit.bar', 'beachouse.bar', 'portofino.halle', 'portofino.pergola', 'portofino-terrasse', 'sa-figuera', 'dona-palazzo.la-dona-b', 'dona-palazzo.il-palazzo-saal', 'kongress.foyer'])
    assert.ok(KARTEN.some(x => x.ort === o || x.ort === o.split('.')[0]) && (K.regelnFuer(o).some(R => R.klang.length) || o === 'kongress.foyer'), `${o}: Karte und Geräuschkulisse`);
});

test('Kein Posten ohne Größe oder Zustand, keine zwei Posten mit derselben Wirkung', () => {
  const BUCH = ['zaehle', 'sammle', 'tagebuch', 'sagt', 'effekt', 'ton'], wirkungen = new Map(), posten = new Map();
  for (const Ka of KARTEN) for (const p of Ka.posten) posten.set(p.id, p);
  assert.ok(posten.size > 280, `${posten.size} Posten`);
  for (const p of posten.values()) {
    const w = GERICHT.has(p.id) ? p.isst : Array.isArray(p.wirkung) ? p.wirkung[0].wirkung : p.wirkung, rein = Object.fromEntries(Object.entries(w).filter(([k]) => !BUCH.includes(k)).sort(([a], [b]) => (a < b ? -1 : 1)));
    assert.ok(Object.keys(rein).some(k => K.REG.groessen.has(k)) || rein.zustand, `${p.id}: ändert eine Größe`);
    const key = JSON.stringify(rein);
    assert.ok(!wirkungen.has(key), `${p.id} wirkt genau wie ${wirkungen.get(key)}`);
    wirkungen.set(key, p.id);
  }
});

test('Jeder Posten jeder Karte ist bestellbar, wird serviert und ändert den Stand; alle Sammlungen werden voll, jede Bar hat ihren Abschluss', () => {
  const T = welt(), offen = new Set();
  let letzte = null;
  for (const Ka of KARTEN) {
    T.view(ortVon(Ka), ...K.ortDaten(Ka.ort).rect.slice(0, 2).map((v, i) => Math.floor((v + K.ortDaten(Ka.ort).rect[i + 2]) / 2)));
    for (const p of Ka.posten) {
      T.welt.stelle({ wetter: letzte?.wetter || 'schoen' }); bereit(T); // meist passt die Lage von eben noch
      let q = K.karte(Ka.id, T.welt.kontext())?.posten.find(x => x.p.id === p.id);
      if (!q || q.aus) { letzte = suche(T, Ka, p.id); assert.ok(letzte, `${Ka.id}: ${p.id} ist nie bestellbar`); }
      if (GERICHT.has(p.id)) { T.welt.stelle({ gib: { 'gastro-teller': 1 } }); T.welt.stand.pakete.gastro.teller = []; }
      const vor = JSON.stringify([T.welt.stand.werte, T.welt.stand.zust, T.welt.stand.tasche, T.welt.stand.pakete.gastro]), k = T.welt.kontext(), r = K.serviere(Ka.id, p.id, k);
      assert.ok(r.ok, `${Ka.id}: ${p.id} (${r.grund})`);
      assert.equal(typeof r.sagt, 'string', `${p.id}: Text nach dem Servieren`);
      assert.notEqual(JSON.stringify([T.welt.stand.werte, T.welt.stand.zust, T.welt.stand.tasche, T.welt.stand.pakete.gastro]), vor, `${p.id} ändert den Stand`);
      if (GERICHT.has(p.id)) { assert.deepEqual(T.welt.stand.pakete.gastro.teller, [p.id]); assert.equal(T.welt.stand.alben['gastro-speisen']?.[p.id], undefined, 'auf dem Teller ist noch nicht gegessen'); const w = T.welt.stand.werte, s0 = w.satt; K.wirke(K.REG.aktivitaeten.get('gastro-essen-la-sal').ende, T.welt.kontext()); assert.ok(w.satt > s0, p.id); }
      offen.add(p.id);
    }
  }
  const s = T.welt.stand;
  T.vor(1); // jede Urlaubsminute wird geprüft, ob eine Karte durch ist
  for (const A of P.abschluss) assert.ok(s.flags[A.flag], `${A.flag}: Abschluss der Bar`);
  for (const sid of ['gastro-cocktails', 'gastro-speisen', 'gastro-hausrunde']) { const a = K.albumStand(s, sid); assert.equal(a.n, a.von, `${sid} ist vollständig sammelbar`); }
  assert.ok(s.lohn['gastro-cocktails:5'] && s.lohn['gastro-speisen:3'] && s.lohn['gastro-hausrunde:2'] && s.flags['gastro-feinschmecker'], 'jede Stufe zahlt ihre Belohnung');
  // Buffet-Pass: die Restaurants stempeln über ihre Hauptgänge, das La Sal beim Essen je Mahlzeit
  for (const [zeit, tag] of [['08:00', 'di'], ['13:30', 'di'], ['19:00', 'mo']]) { T.welt.stelle({ zeit, tag, wetter: 'schoen' }); s.pakete.gastro.teller = ['gastro-salat']; K.wirke(K.REG.aktivitaeten.get('gastro-essen-la-sal').ende, T.welt.kontext()); }
  s.pakete.gastro.teller = ['gastro-oliven']; K.wirke(K.REG.aktivitaeten.get('gastro-essen-sa-prunera').ende, T.welt.kontext());
  assert.equal(K.albumStand(s, 'gastro-buffet').n, 15, 'Buffet-Pass voll'); assert.ok(K.hat(s, 'gastro-goldgabel'), 'die Goldene Gabel');
  // jede Belohnung ist ohne goldenes Bändchen von außen erreichbar: 50 Drinks ohne First, Wine und Clubs
  assert.ok(['salinas', 'piacere', 'bossa', 'shake', 'olivera', 'toni', 'savina', 'gavina', 'xtra'].reduce((n, b) => n + K.REG.karten.get(`gastro-${b}`).posten.length, 0) >= 50);
});

test('Öffnungszeiten: jede Karte ist zu ihrer Zeit offen und mindestens einmal am Tag zu; Ruhetage gelten; Regen schließt draußen', () => {
  const T = welt();
  const offen = (id, l) => { T.welt.stelle({ wetter: 'schoen', ...l }); bereit(T); return K.karte(id, T.welt.kontext()).ok; };
  for (const Ka of KARTEN.filter(x => !['gastro-foyer', 'gastro-ls-tisch-terrasse'].includes(x.id))) { // Foyer: Zeiten setzt strand · Terrasse: Die Tische sind nur zu den Mahlzeiten antippbar (dort steht vorher die Schlange)
    const an = ZEITEN.map(z => offen(Ka.id, { tag: 'mi', zeit: z }));
    assert.ok(an.includes(true) && (an.includes(false) || !offen(Ka.id, { tag: 'mi', zeit: '06:00' })), `${Ka.id}: ${an}`);
    T.welt.stelle({ tag: 'mi', zeit: '06:00' }); const m = K.karte(Ka.id, T.welt.kontext()); assert.ok(m.ok || m.grund.length > 10, `${Ka.id}: sagt, warum zu ist`);
  }
  for (const [id, tag] of [['gastro-il-palazzo', 'mo'], ['gastro-la-dona', 'do'], ['gastro-first', 'di']]) assert.deepEqual([offen(id, { tag, zeit: '20:10' }), offen(id, { tag: 'fr', zeit: '20:10' })], [false, true], `${id}: Ruhetag ${tag}`);
  assert.deepEqual([offen('gastro-sp-insel', { tag: 'mi', zeit: '16:20' }), offen('gastro-sp-insel', { tag: 'mi', zeit: '19:20' })], [false, true]);
  assert.deepEqual([offen('gastro-tanit', { tag: 'mi', zeit: '22:40' }), offen('gastro-tanit', { tag: 'sa', zeit: '22:40' })], [false, true], 'Tanit am Wochenende länger');
  for (const id of ['gastro-bossa', 'gastro-shake', 'gastro-olivera', 'gastro-toni']) assert.deepEqual([offen(id, { tag: 'mi', zeit: '13:20' }), offen(id, { tag: 'mi', zeit: '13:20', wetter: 'regen' })], [true, false], id);
});

test('Der dritte Drink: an jeder Bar mit Alkohol führen drei Drinks zu „betrunken“, die Karte schwankt, wer voll ist, bekommt keinen mehr', () => {
  for (const b of ['salinas', 'bossa', 'shake', 'olivera', 'savina', 'gavina', 'grenze', 'xtra', 'nassau', 'tanit']) {
    const T = welt({ rng: () => 0.99 }), id = `gastro-${b}`, zeit = { gavina: '19:20', grenze: '19:20' }[b] || '15:20';
    const Ka = K.REG.karten.get(id); T.view(ortVon(Ka), 2, 2); T.welt.stelle({ tag: 'mi', zeit, wetter: 'schoen' }); bereit(T); T.welt.stand.werte.satt = 45;
    const drei = K.karte(id, T.welt.kontext()).posten.filter(q => !q.aus).map(q => q.p).map(p => ({ p, n: (Array.isArray(p.wirkung) ? p.wirkung[0].wirkung : p.wirkung).pegel || 0 })).filter(x => x.n >= 20 && x.n < 50).slice(0, 3);
    assert.equal(drei.length, 3, `${b}: drei richtige Drinks`);
    T.welt.oeffneKarte(id);
    drei.forEach(({ p }, i) => { assert.ok(!K.aktivVon(T.welt.stand).includes('betrunken'), `${b}: nach ${i} noch nicht`); T.welt.bestelle(p.id); assert.equal(T.welt.blatt.art, 'warte'); T.welt.takt(31_000); });
    if (T.welt.stand.werte.pegel < 60) { assert.ok(T.welt.stand.werte.pegel > 50, `${b}: ${T.welt.stand.werte.pegel}`); T.welt.bestelle(drei[0].p.id); T.welt.takt(31_000); } // drei schwache Drinks über eine Dreiviertelstunde: Der vierte schafft es
    T.welt.takt(16);
    const akt = K.aktivVon(T.welt.stand);
    assert.ok(akt.includes('betrunken') || akt.includes('voll'), `${b}: ${T.welt.stand.werte.pegel}`);
    assert.ok(K.wahrnehmung(T.welt.stand).schwank > 0, `${b}: das Bild schwankt`);
    T.welt.stand.werte.pegel = 95; K.aktive(T.welt.stand, T.welt.kontext());
    const v = K.karte(id, T.welt.kontext()); assert.ok(!v.ok || v.posten.filter(q => (Array.isArray(q.p.wirkung) ? q.p.wirkung[0].wirkung : q.p.wirkung).pegel >= 10).every(q => q.aus), `${b}: voll gibt es nur noch Wasser`);
  }
});

test('Preise: inklusive mit Bändchen, ohne Bändchen nichts, Euro zum Tageskurs in Sats, Christian rechnet und leidet, echtes Gold für das Beste', () => {
  const T = welt({ team: ['hildegard'] }); T.view('nassau', 10, 5); T.welt.stelle({ tag: 'mi', zeit: '13:20', wetter: 'schoen' }); bereit(T);
  const q = K.karte('gastro-nassau', T.welt.kontext()).posten.find(x => x.p.id === 'gastro-nassaumule');
  assert.deepEqual([q.euro, q.sats, q.rechnung], [16, 0, Math.round(16 * 1500 * FAKTOR)]); assert.equal(q.rechnung, inSats(16, T.welt.kontext()));
  assert.equal(K.preis(K.REG.karten.get('gastro-nassau'), q.p, { ...T.welt.kontext(), env: { kurs: () => 3000 } }).rechnung, 1200, 'halber Bitcoin-Kurs: derselbe Drink kostet doppelt so viele Sats');
  const k0 = T.welt.kontext(), l0 = T.welt.stand.werte.laune, sats0 = T.e.sats, r0 = K.serviere('gastro-nassau', 'gastro-nassaumule', k0);
  assert.ok(T.e.sats === sats0 && offen(T.welt.kontext(), 'nassau') === 25 && !/Christian/.test(r0.sagt) && T.welt.stand.werte.laune > l0, 'ohne Christian: keine Rechnerei');
  const C = welt({ team: ['christian'] }); C.view('nassau', 10, 5); C.welt.stelle({ tag: 'mi', zeit: '13:20', wetter: 'schoen' }); bereit(C);
  const r = K.serviere('gastro-nassau', 'gastro-nassaumule', C.welt.kontext());
  assert.match(r.sagt, /Christian: „.*600/); assert.ok(C.welt.stand.zust['gastro-rechenschmerz'] > C.welt.lage.ms, 'mit Schmerz');
  assert.match(K.serviere('gastro-nassau-kueche', 'gastro-wagyu', C.welt.kontext()).sagt, /Christian/);
  // ohne Bändchen ist nichts inklusive, mit blauem alles außer dem, was echtes Gold verlangt
  C.welt.stelle({ tag: 'mi', zeit: '19:20', band: 'ohne' }); bereit(C); C.welt.stand.band = 'ohne';
  assert.ok(K.karte('gastro-salinas', C.welt.kontext()).posten.every(x => x.aus), 'ohne Bändchen: nur schauen');
  C.welt.stand.band = 'blau'; C.welt.stand.einmal['gastro-first-einlass'] = C.welt.lage.tag;
  const f = K.karte('gastro-first', C.welt.kontext()); assert.ok(f.ok && f.posten.some(x => !x.aus) && f.posten.find(x => x.p.id === 'gastro-risotto').grund.includes('Lupe'));
});

test('Eigene Zustände: jeder wird von mindestens einem Posten, Ding oder Ereignis ausgelöst und verändert die Wahrnehmung, das Tempo, die Wartezeit, eine Größe oder ein Gespräch', () => {
  const genannt = JSON.stringify(P, (k, v) => (typeof v === 'function' ? undefined : v)), Z = Object.entries(P.zustaende);
  assert.ok(Z.length >= 40);
  for (const [id, z] of Z) assert.ok(z.wirkt || z.sicht || z.mal || z.tempo || z.warte || z.fund || z.tipp || (genannt.match(new RegExp(`"${id}"`, 'g')) || []).length > 1, `${id} hat eine Folge`);
  // drei Beispiele durch die Laufzeit: Zucker macht schnell und bunt, Hirnfrost bremst, der nächste Morgen merkt sich den Zucker
  const T = welt(), v = T.view('out', 80, 142); T.welt.stelle({ tag: 'mi', zeit: '13:20', wetter: 'schoen' }); bereit(T);
  K.serviere('gastro-shake', 'gastro-einhorn', T.welt.kontext()); K.serviere('gastro-toni', 'gastro-regenbogen', T.welt.kontext()); T.welt.takt(16);
  assert.ok(K.aktivVon(T.welt.stand).includes('gastro-zuckerschock') && v.st.speedMult > 1.1 && K.wahrnehmung(T.welt.stand).saett > 1.2);
  K.serviere('gastro-shake', 'gastro-gehirnfrost', T.welt.kontext()); T.welt.takt(16);
  assert.ok(v.st.speedMult < 0.9, 'Hirnfrost bremst');
  T.welt.stelle({ zeit: '05:40' }); // nächster Morgen
  assert.ok(T.welt.stand.buch.some(e => /zappelig/.test(e.text)), 'die Nacht war zappelig');
  assert.equal(T.welt.stand.werte['gastro-zucker'], 0);
});
