// Ibiza-Welt: Kern (Bedingungen, Wirkungen, Urlaubsgefühl, Tasche, Sammlungen, Gespräche, Karten, Spielstand)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { lage, setWetter, stelle, TAG_MS } from '../../js/ibiza/uhr.js';
import { nurProbe } from './probe/allein.mjs';

nurProbe();
setWetter('schoen'); stelle({ versatz: 0 });
const T0 = Date.UTC(2027, 7, 3, 9, 0);
const sats = (n = 1000) => { const o = { n, get: () => o.n, add: x => { o.n += x; }, take: x => { o.n -= x; } }; return o; };
const neu = (x = {}, ms = T0) => { const s = K.cleanStand(null), k = K.kontext(s, lage(ms, ms), { env: { sats: sats() }, team: ['christian', 'viktor'], rng: () => 0.5, ...x }); K.aktive(s, k); return k; };
const um = (zeit, x) => { stelle({ versatz: 0 }); stelle({ zeit }, T0); const k = neu(x); return k; };

test('Kennungen: Pakete dürfen nur eigene anlegen, nichts doppelt', () => {
  assert.throws(() => K.installPaket({ id: 'fremd', dinge: { dosenbier2: { name: 'x' } } }), /muss mit „fremd-“ beginnen/);
  assert.throws(() => K.installPaket({ id: 'probe' }), /geht nicht/);
  assert.throws(() => K.installPaket({ id: 'zwei', figuren: [{ id: 'zwei-a' }] }), /ohne Tagesablauf/);
  assert.throws(() => K.installPaket({ id: 'drei', orte: { 'la-sal': { offen: [['07:00', '08:00']] } } }), /Öffnungszeiten hat schon probe/);
  assert.throws(() => K.installiere({ id: 'vier', quest: { missions: [{ id: 'falsch' }] } }), /muss mit „iw-“ beginnen/);
});

test('Bedingungen: Zeit, Wetter, Zustand, Tasche, Kleidung, Bändchen, Ruf, Gedächtnis, Verschachtelung', () => {
  const k = um('08:00');
  assert.ok(K.gilt({ zeit: ['07:00', '10:30'], phase: 'fruehstueck', wetter: 'schoen' }, k));
  assert.ok(!K.gilt({ zeit: ['10:30', '13:00'] }, k));
  assert.ok(K.gilt({ zeit: [['05:30', '06:00'], ['07:30', '08:30']] }, k));
  assert.ok(!K.gilt({ hat: 'dosenbier' }, k));
  K.wirke({ gib: { dosenbier: 2, 'probe-hose': 1 }, trage: 'probe-hose', ruf: { personal: 4 }, flag: { zimmer: 'wing-2000', n: '+1' } }, k);
  assert.ok(K.gilt({ hat: { dosenbier: 2 }, traegt: { tag: 'lange-hose' }, ruf: { personal: 4 }, flag: { zimmer: 'wing-2000', n: 1 } }, k));
  assert.ok(K.gilt({ traegt: 'probe-hose', band: 'blau', nicht: { band: 'gold' } }, k));
  assert.ok(K.gilt({ eins: [{ hat: 'gibtsnicht' }, { team: 'viktor' }], alle: [{ raum: 'out' }, { draussen: true }] }, k));
  assert.ok(!K.gilt({ quatsch: 1 }, k), 'unbekannter Schlüssel gilt nie');
  assert.ok(K.gilt(c => c.s.band === 'blau', k), 'Funktion als Notbehelf');
  k.s.werte.pegel = 70; K.aktive(k.s, k);
  assert.ok(K.gilt({ zustand: 'betrunken', ohne: ['voll', 'nass'], wert: { pegel: [60, 80], satt: { bis: 60 } } }, k));
  assert.ok(K.gilt({ einmal: 'x', nie: 'x' }, k)); K.wirke({ einmal: 'x' }, k); assert.ok(!K.gilt({ einmal: 'x' }, k));
  K.wirke({ nimm: { 'probe-hose': 1 } }, k);
  assert.ok(!K.gilt({ traegt: 'probe-hose' }, k), 'was weg ist, trägt man nicht mehr');
});

test('Urlaubsgefühl: Größen beeinflussen sich, Zustände haben Folgen für Bild, Ton, Tempo, Wartezeit und Fundglück', () => {
  const leer = um('12:00'), voll = um('12:00');
  leer.s.werte.satt = 10; voll.s.werte.satt = 80;
  K.aktive(leer.s, leer); K.aktive(voll.s, voll);
  K.wirke({ pegel: 30 }, leer); K.wirke({ pegel: 30 }, voll);
  assert.ok(leer.s.werte.pegel > 40 && voll.s.werte.pegel < 22, `leerer Magen treibt den Pegel (${leer.s.werte.pegel}), voller bremst (${voll.s.werte.pegel})`);
  const k = um('12:00');
  k.s.werte.pegel = 90; K.aktive(k.s, k);
  const w = K.wahrnehmung(k.s);
  assert.ok(w.schwank === 1 && w.unscharf > 1 && w.dumpf > 0 && w.tempo < 0.8 && w.warte > 1 && w.fund < 0.5 && w.tipp > 1, 'voll: Bild schwankt, unscharf, dumpf, langsam, wartet, findet nichts, tippt daneben');
  assert.deepEqual(K.wahrnehmung(K.cleanStand(null)), { schwank: 0, saett: 1, hell: 1, kontrast: 1, farbton: 0, unscharf: 0, rot: 0, dumpf: 0, tempo: 1, warte: 1, fund: 1, tipp: 0 });
  // Zeit vergeht draußen in der Sonne: Sonne steigt, satt sinkt, Pegel baut ab; der Hut schützt
  const a = um('11:00'), b = um('11:00');
  K.wirke({ gib: { 'probe-hut': 1 }, trage: 'probe-hut' }, b);
  K.tick(a.s, a, 180); K.tick(b.s, b, 180);
  assert.ok(a.s.werte.sonne > 28 && b.s.werte.sonne < a.s.werte.sonne * 0.65, `Sonne ohne Hut ${a.s.werte.sonne}, mit Hut ${b.s.werte.sonne}`);
  assert.ok(a.s.werte.satt < 40, 'satt sinkt');
  // Regen macht nass, nass kommt nicht ins La Sal
  setWetter('regen'); const r = um('08:00'); K.tick(r.s, r, 15);
  assert.ok(K.aktivVon(r.s).includes('nass'));
  const zu = K.zugang('la-sal', r);
  assert.deepEqual([zu.ok, zu.grund, zu.wer, zu.art, zu.ort], [false, 'So tropfnass kommst du hier nicht rein.', null, 'regel', 'la-sal']); // art, ort, regel: daraus macht wege.js den Ausweg
  setWetter('schoen');
  // eigener Zustand eines Pakets mit Wahrnehmung, Tagebuch und Meldung
  const z = um('12:00'); K.wirke({ 'probe-zucker': 60 }, z); K.tick(z.s, z, 1);
  assert.ok(K.aktivVon(z.s).includes('probe-zuckerschock') && K.wahrnehmung(z.s).farbton === 20 && K.wahrnehmung(z.s).tempo > 1);
  assert.ok(z.s.buch.some(e => e.text === 'Zu viel Blaues getrunken.') && z.meld.some(m => m.zustand === 'probe-zuckerschock'));
  // Zustand auf Zeit
  K.wirke({ zustand: { 'probe-sauna': 60 } }, z); K.aktive(z.s, z); assert.ok(K.aktivVon(z.s).includes('probe-sauna'));
  K.aktive(z.s, K.kontext(z.s, lage(T0 + 61 * K.MIN_MS + (z.l.ms - T0), T0))); assert.ok(!K.aktivVon(z.s).includes('probe-sauna'), 'läuft ab');
});

test('Die Nacht: wer voll war, ist am nächsten Morgen verkatert; Kaffee hilft; nach langer Pause beginnt ein frischer Tag', () => {
  stelle({ versatz: 0 }); stelle({ zeit: '22:00' }, T0);
  const s = K.cleanStand(null), k1 = K.kontext(s, lage(T0, T0), { env: { sats: sats() } });
  K.lauf(s, k1); K.wirke({ pegel: 60 }, k1); K.wirke({ pegel: 40 }, k1);
  assert.ok(s.heute.max.pegel >= 85);
  stelle({ zeit: '08:00' }, T0); // nächster Urlaubstag
  const k2 = K.kontext(s, lage(T0, T0), { env: { sats: sats() } });
  assert.equal(k2.l.tag, k1.l.tag + 1);
  K.lauf(s, k2);
  assert.ok(s.werte.kater > 40 && s.werte.pegel === 0 && s.werte.satt <= 30, `Kater ${s.werte.kater}`);
  assert.ok(K.aktivVon(s).includes('verkatert') && K.wahrnehmung(s).saett < 0.8 && K.wahrnehmung(s).dumpf > 0.3);
  assert.ok(s.buch.some(e => e.text === 'Der Morgen danach.'));
  const vorher = s.werte.kater; K.wirke({ kater: -20 }, k2); assert.ok(s.werte.kater < vorher);
  const k3 = K.kontext(s, lage(T0 + 5 * TAG_MS, T0), {}); K.lauf(s, k3);
  assert.ok(s.werte.kater < 10 && !K.aktivVon(s).includes('verkatert'), 'fünf Tage später: frischer Tag');
});

test('Gespräch: erster passender Eintrag, Gedächtnis, etwas geben und bekommen, Würfel mit Ruf, Sprung, Folge', () => {
  const H = K.REG.figuren.get('probe-hildegard'), k = um('09:00', { bei: 'la-sal' });
  let n = K.rede(H, k);
  assert.ok(['Junge, hast du was gegessen?', 'Setz dich gerade hin.'].includes(n.sagt));
  assert.deepEqual(n.wahl.map(o => [o.text, o.aus]), [['Dosenbier geben', true], ['Brötchen schnorren', false], ['Was gibt es heute?', false]]);
  assert.equal(n.wahl[0].grund, 'Du hast kein Dosenbier.');
  assert.equal(K.waehle(n, 0, k).ok, false);
  const pech = K.waehle(n, 1, { ...k, rng: () => 0.9 });
  assert.equal(pech.gut, false); assert.equal(pech.weiter.sagt, 'Früher hätte es das nicht gegeben.');
  assert.deepEqual(K.waehle(n, 2, k).tun, { karte: 'probe-buffet' });
  K.wirke({ gib: { dosenbier: 1 } }, k);
  n = K.rede(H, k);
  const r = K.waehle(n, 0, k);
  assert.ok(r.ok && r.sagt === 'Na gut. Aber nur eins.' && !K.hat(k.s, 'dosenbier') && K.hat(k.s, 'probe-brot') === 1 && k.s.ruf.familie === 2);
  assert.equal(k.s.merk['probe-hildegard'].bier, 1);
  assert.equal(K.rede(H, k).sagt, 'Du schon wieder. Das Bier von neulich war warm.', 'sie merkt es sich');
  assert.equal(K.rede(H, um('05:45', { bei: 'la-sal-terrasse', tut: 'wartet aufs Frühstück' })).sagt, 'Um Viertel vor sechs stehen hier nur die, die es ernst meinen.', 'je nach Ort und Tätigkeit ein anderer Spruch');
  const im = um('09:00', { bei: 'la-sal.tische-west' });
  assert.ok(K.gilt({ bei: 'la-sal.tische-west' }, im) && K.gilt({ bei: 'la-sal' }, im) && !K.gilt({ bei: 'lobby-palace' }, im), 'bei: der Bereich oder sein Raum');
  assert.ok(K.chance({ basis: 0.3, ruf: { familie: 0.1 } }, k) > 0.45);
});

test('Orte und Karten: Öffnungszeiten, Dresscode, Bändchen, all inclusive, Preis, Wartezeit nach Ruf, Trinkgeld, Sammlung', () => {
  assert.equal(K.zugang('la-sal', um('06:00')).grund, 'La Sal hat zu. Frühstück ab sieben.');
  assert.ok(K.zugang('la-sal', um('08:00')).ok);
  const abend = um('19:00');
  assert.equal(K.zugang('la-sal', abend).grund, 'Abends nur mit langer Hose.');
  K.wirke({ gib: { 'probe-hose': 1 }, trage: 'probe-hose' }, abend); assert.match(K.zugang('la-sal', abend).grund, /Gemeint: /);
  K.wirke({ gib: { 'probe-hose': 2 }, trage: 'probe-hose' }, abend);
  assert.ok(K.zugang('la-sal', abend).ok);
  assert.equal(K.zugang('xtra-time', abend).grund, 'Nur mit goldenem Bändchen.');
  const k = um('20:30');
  const v = K.karte('probe-bar', k);
  assert.deepEqual(v.posten.map(q => [q.p.id, q.sats, q.aus]), [['probe-schirmchen', 0, false], ['probe-zuckerbombe', 0, false], ['probe-gold', 0, true], ['probe-flasche', 300, false], ['probe-import', 3000, true], ['probe-pfand', 0, true]]);
  assert.match(v.posten[2].grund, /Bändchen „gold“/);
  // Preis in zwei Währungen: Euro auf der Karte, bezahlt wird in Sats zum Tageskurs (env.kurs, sonst 1.500 je Euro); oder in Dingen
  assert.deepEqual([v.posten[4].euro, v.posten[4].grund, v.posten[5].nimmt, v.posten[5].grund], [2, 'Zu teuer.', '2 Brötchen', 'Das hast du nicht.']);
  const reich = um('20:30', { env: { sats: sats(9000), kurs: () => 1234.4 } });
  assert.equal(K.karte('probe-bar', reich).posten[4].sats, 2468);
  K.wirke({ gib: { 'probe-brot': 3 } }, reich);
  assert.ok(K.serviere('probe-bar', 'probe-pfand', reich).ok && K.hat(reich.s, 'probe-brot') === 1 && reich.env.sats.n === 9000, 'bezahlt mit zwei Brötchen');
  assert.ok(K.serviere('probe-bar', 'probe-import', reich).ok && reich.env.sats.n === 9000 - 2468);
  const lang = K.bestelle('probe-bar', 'probe-schirmchen', k).warteMs;
  assert.ok(K.trinkgeld('probe-bar', 300, k) && k.s.ruf.personal === 3 && k.env.sats.n === 700);
  K.wirke({ ruf: { personal: 20 } }, k);
  assert.ok(K.bestelle('probe-bar', 'probe-schirmchen', k).warteMs < lang * 0.7, 'wer gibt, wird schneller bedient');
  assert.equal(K.serviere('probe-bar', 'probe-schirmchen', k).sagt, 'Salud!');
  assert.ok(k.s.werte.pegel > 10 && k.s.alben['probe-cocktails']['probe-schirmchen'] != null && k.s.buch.some(e => e.text === 'Probe-Cocktailkarte: Schirmchen Royal.'));
  K.serviere('probe-bar', 'probe-zuckerbombe', k);
  assert.ok(k.s.lohn['probe-cocktails:0'], 'Belohnung ab zwei Einträgen');
  K.serviere('probe-bar', 'probe-flasche', k);
  assert.ok(K.hat(k.s, 'dosenbier') === 2 && k.env.sats.n === 400 && K.albumStand(k.s, 'probe-cocktails').von === 3, 'kostet Sats, kein Eintrag');
  assert.equal(K.bestelle('probe-bar', 'probe-gold', k).ok, false);
  K.wirke({ band: 'gold' }, k); K.serviere('probe-bar', 'probe-gold', k);
  assert.ok(k.s.lohn['probe-cocktails:1'] && K.albumStand(k.s, 'probe-cocktails').n === 3, 'alle gesammelt');
});

test('Spielstand: alte, kaputte und bearbeitete Stände legen nichts lahm', () => {
  for (const mist of [undefined, null, 7, 'x', [], { werte: 'x', tasche: [1], an: { kopf: 'gibtsnicht' }, buch: 'nein', merk: { a: 5 }, alben: { 'probe-fotos': { quatsch: 1 } }, pakete: { probe: [] }, ort: { karte: 5 }, band: 'platin', einmal: { a: 'b' } },
    { werte: { pegel: 1e99, satt: -5, kater: NaN }, tasche: { dosenbier: 1e9, 'probe-hut': 1 }, an: { kopf: 'probe-hut', beine: 'probe-hut' }, buch: Array.from({ length: 500 }, (_, i) => ({ tag: i, min: 400, text: 'x'.repeat(999) })), heute: null }]) {
    const s = K.cleanStand(mist);
    assert.deepEqual(K.cleanStand(JSON.parse(JSON.stringify(s))), s, 'stabil');
    assert.ok(Object.values(s.werte).every(v => v >= 0 && v <= 100) && K.BAENDER.includes(s.band) && s.buch.length <= 80 && typeof s.pakete.probe.besuche === 'number');
    assert.doesNotThrow(() => K.lauf(s, K.kontext(s, lage(T0, T0))));
  }
  const s = K.cleanStand({ werte: { pegel: 1e99 }, tasche: { dosenbier: 1e9, 'probe-hut': 1 }, an: { kopf: 'probe-hut', beine: 'probe-hut' } });
  assert.deepEqual([s.werte.pegel, s.tasche.dosenbier, s.an], [100, 12, { kopf: 'probe-hut' }]);
});
