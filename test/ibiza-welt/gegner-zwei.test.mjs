// Ibiza-Welt, Paket „gegner“: zwei Welten an einem gemeinsamen Fach (Attrappe, nie das echte Topic). Jede Tat vom Täter bis zur Wirkung beim Opfer.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { ART, KIND } from '../../js/ibiza/gegner/online.js';
import { feind, zimmerVon, nrVon, fluegelVon, punkte, kerbholz, ZIMMER } from '../../js/ibiza/gegner/hilfe.js';
import { UEBERGABEN } from '../../js/ibiza/gegner/tafeln.js';
import { baue, stand } from '../../js/ibiza/figuren.js';
import { testWelt, ohneZufall, KARTEN } from './hilfe.mjs';

ohneZufall();
const warn = []; console.warn = (...x) => { warn.push(x.map(e => e?.stack || e).join(' ')); }; // Ein Fehler in einem Haken (on.*) landet sonst nur hier
test.afterEach(() => { assert.deepEqual(warn.splice(0), [], 'keine Fehler in den Haken'); });
const A = 'a'.repeat(43), B = 'b'.repeat(43), T0 = Date.UTC(2027, 7, 3, 9, 0), STD = 3_600_000, players = { [A]: { nickname: 'Adolf', dex: 12 }, [B]: { nickname: 'BTC', dex: 7 } };
const G = T => T.welt.stand.pakete.gegner, k = T => T.welt.kontext(), F = T => feind(k(T)), alles = T => T.e.gesagt.join('\n'), neues = T => T.e.gesagt.splice(0).join('\n');
const weit = (min, ...wer) => { for (let i = 0; i < min / 10; i++) for (const T of wer) { T.e.t += 50_000; T.welt.takt(50); } }; // viele Stunden in groben Schritten
function zwei({ zeit = '11:00', netz = { an: true }, wuerfel = 0.1, team } = {}) {
  stelle({ versatz: 0 });
  const fach = {}, raus = [], uhr = { t: T0 };
  const online = id => ({ fach: art => (art === KIND ? structuredClone(fach) : {}), ich: () => id, send(art, d) {
    if (art !== KIND) return;
    raus.push([id, d]); const c = ART.clean(d); assert.ok(c, `die Welt sendet nur Gültiges: ${JSON.stringify(d)}`); assert.deepEqual(c, d, 'und nichts Überflüssiges');
    if (netz.an) ART.apply(fach, { id, t: uhr.t, d: c }, { players }); } });
  const mach = id => { const T = testWelt({ online: online(id), rng: () => wuerfel, ...(team && { team }) }); T.v = T.view('out', 55, 100, 1); return T; };
  const a = mach(A), b = mach(B);
  const lauf = (min, wer = [a, b]) => { for (let i = 0; i < min; i++) for (const T of wer) { T.e.t += 5000; uhr.t = Math.max(uhr.t, T.e.t); T.welt.takt(5000); } };
  a.welt.stelle({ zeit }); for (const T of [a, b]) { T.welt.stelle({ gib: { 'gegner-heft': 1, dosenbier: 8 } }); heft(T); T.welt.zu(); }
  lauf(3); neues(a); neues(b); raus.length = 0;
  return { a, b, fach, raus, lauf, netz };
}
const blatt = T => T.welt.blatt?.text || '', optionen = T => (T.welt.blatt?.wahl || []).map(o => `${o.aus ? '(-) ' : ''}${o.text}`);
function w(T, re) { const l = T.welt.blatt?.wahl || [], i = l.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} in ${optionen(T).join(' | ')} („${blatt(T)}“)`); assert.ok(!l[i].aus, `${l[i].text}: ${l[i].grund}`); T.welt.waehle(i); return blatt(T); }
function an(T, id) { T.welt.zu(); T.welt.punkt(id); assert.equal(T.welt.blatt?.art, 'rede', `Punkt ${id} öffnet ein Gespräch`); return blatt(T); }
function heft(T) { T.welt.zu(); T.welt.benutze('gegner-heft'); return blatt(T); }
function hin(T, karte, x, y) { T.welt.zu(); T.v = T.view(karte, x, y, 1); T.welt.takt(16); }
const heim = T => hin(T, 'wing-3000', 3, 22), lobby = T => hin(T, 'lobby-palace', 30, 28);
const tuer = T => { const z = F(T).zimmer; hin(T, `wing-${fluegelVon(z)}`, 30, 15); return an(T, `gegner-tuer-${nrVon(z)}`); };
const rein = T => { tuer(T); w(T, /Nachbarbalkon/); assert.ok(k(T).orte.has(F(T).zimmer), 'steht im fremden Zimmer'); };
const drin = (T, ding, ...wahl) => { an(T, `gegner-z-${ding}`); for (const re of wahl) w(T, re); };
const hinaus = T => { drin(T, 'balkon', /raus hier/); assert.ok(!k(T).orte.has(F(T).zimmer)); };
const sprich = (T, fig) => { T.welt.zu(); T.welt.sprich(fig); assert.equal(T.welt.blatt?.art, 'rede', `${fig} redet`); return blatt(T); };

test('Zimmer: jeder hat für den anderen ein festes, vorhandenes Zimmer in einem anderen Flügel; ohne Einbruch bleibt die Tür zu', () => {
  const { a, b } = zwei();
  assert.equal(ZIMMER.length, 16); assert.equal(F(a).zimmer, zimmerVon(B)); assert.equal(F(b).zimmer, zimmerVon(A)); assert.equal(F(a).name, 'BTC');
  for (const z of ZIMMER) assert.ok(K.ORTE[z] && !z.startsWith('wing-3000'));
  assert.equal(K.zugang(F(b).zimmer, k(b)).ok, false, 'fremdes Zimmer'); rein(b); assert.equal(K.zugang(F(b).zimmer, k(b)).ok, true); assert.equal(K.zugang('wing-5000.zimmer-5108', k(b)).ok, F(b).zimmer.endsWith('5108'), 'nur dieses eine');
  assert.match(tuer(a), /Türschild steht „BTC“/);
});

test('Einbruch: lesen, mitnehmen, umräumen, Zettel; beim Opfer sieht 3102 wirklich so aus, Indizien führen zum Täter, der Beweis zählt', () => {
  const { a, b, fach, raus, lauf } = zwei();
  a.welt.stand.akte.push({ was: 'x', schwere: 10, tag: k(a).l.tag, min: 1, wer: [], zeuge: null }); heft(a); w(a, /Krieg/); a.welt.zu();
  rein(b); drin(b, 'bett', /Umsehen/); assert.match(blatt(b), /Rüther-Album: 12 drin/); assert.match(blatt(b), /Adolf 0, du 0/);
  drin(b, 'sideboard', /Kopfkissen einstecken/); assert.equal(b.welt.stand.tasche['gegner-kissen'], 1);
  drin(b, 'moebel', /Bett quer/); drin(b, 'spiegel', /Revanche/); hinaus(b); lauf(2);
  assert.equal(raus.filter(([, d]) => d.a === 'bruch').length, 1, 'ein Besuch, eine Nachricht'); assert.equal(fach.punkte[B], 2); assert.ok(b.welt.stand.werte.fahndung >= 0);
  assert.equal(G(a).faelle[0].st, 'neu'); assert.ok(!K.aktivVon(a.welt.stand).includes('gegner-bett'), 'noch nichts gemerkt');
  assert.ok(K.REG.pakete.get('gegner').gehoert(k(a)).some(x => x.ort === '@zimmer' && x.jetzt), 'nächster Schritt steht unter „Man hört“');
  heim(a); lauf(1, [a]);
  assert.match(alles(a), /Hier war jemand\. Das Bett steht quer/); assert.ok(!/BTC/.test(alles(a)), 'kein Klartext'); assert.equal(a.welt.stand.flags['zimmer-ordnung'], 35);
  for (const z of ['gegner-bett', 'gegner-fehlt', 'gegner-rechnung']) assert.ok(K.aktivVon(a.welt.stand).includes(z), z);
  assert.match(an(a, 'gegner-tatort'), /steht quer.*fehlt ein Kopfkissen/); w(a, /Zettel/); assert.match(blatt(a), /Bett steht quer/); w(a, /Teppich/); assert.match(blatt(a), /Bett|Fussel/);
  an(a, 'gegner-nachbar'); assert.match(w(a, /Fragen, wer/), /Christian/); // Bit 2: das Gesicht
  an(a, 'gegner-tatort'); w(a, /herrichten/); lauf(1, [a]); assert.ok(!K.aktivVon(a.welt.stand).includes('gegner-bett')); assert.equal(a.welt.stand.flags['zimmer-ordnung'], 80);
  heft(a); w(a, /Wer war das/); assert.match(blatt(a), new RegExp(`Flügel ${fluegelVon(zimmerVon(B))}.*Christian.*Wer war es`)); neues(b); w(a, /^BTC$/); lauf(3);
  assert.match(alles(b), /Aufgeflogen\. Adolf weiß/); assert.ok(b.welt.stand.werte.fahndung >= 9); assert.equal(fach.punkte[A], 1); assert.ok(K.aktivVon(a.welt.stand).includes('gegner-beweis'));
  // Vergeltung: das Kissen zurückholen, ein Punkt extra
  rein(a); drin(a, 'sideboard', /Kopfkissen zurückholen/); hinaus(a); lauf(3); assert.equal(fach.weg[A], undefined); assert.ok(!K.aktivVon(a.welt.stand).includes('gegner-fehlt')); assert.equal(fach.punkte[A], 4); assert.ok(!b.welt.stand.tasche['gegner-kissen'], 'der Dieb hat es nicht mehr'); assert.ok(!K.aktivVon(a.welt.stand).includes('gegner-rechnung'));
});

test('Unterschieben ins Zimmer: Wer nachsieht, hat das Ding (abgeben, behalten); wer nicht nachsieht, dem meldet es die Putzkolonne', () => {
  for (const findet of [true, false]) {
    const { a, b, fach, lauf } = zwei(); b.welt.stelle({ gib: { 'gegner-loeffel': 1 } });
    rein(b); drin(b, 'bett', /Kopfkissen schieben/, /Vorlegelöffel/); assert.ok(!b.welt.stand.tasche['gegner-loeffel'], 'der Löffel ist weg'); hinaus(b); lauf(3);
    assert.equal(fach.post[A][0].b, 'gegner-loeffel'); assert.equal(G(a).fund.length, 1);
    if (findet) {
      heim(a); lauf(1, [a]); an(a, 'gegner-tatort'); w(a, /Kopfkissen nachsehen/); assert.match(blatt(a), /Vorlegelöffel.*Rezeption abgeben/); assert.equal(a.welt.stand.tasche['gegner-loeffel'], 1);
      a.welt.stand.werte.fahndung = 30; lobby(a); sprich(a, 'gaeste-rezeption'); w(a, /nicht meins: Vorlegelöffel/); assert.ok(a.welt.stand.werte.fahndung <= 20 && !a.welt.stand.tasche['gegner-loeffel'], 'zurückgeben entlastet');
      weit(1300, a, b); assert.ok(!/Putzkolonne hat unter/.test(alles(a)), 'nichts mehr zu finden');
    } else {
      neues(a); const vorher = a.welt.stand.werte.fahndung || 0; weit(1420 + 30, a, b); assert.match(alles(a), /Putzkolonne hat unter deinem Kopfkissen etwas gefunden: Vorlegelöffel/); assert.ok(vorher < 1 && G(a).fund.length === 0); assert.ok(a.welt.stand.ruf.personal <= -2);
      assert.ok(!a.welt.stand.tasche['gegner-loeffel']);
    }
  }
});

test('Unterschieben in die Tasche (Gepäckwagen): Security will hineinsehen, das Fehdeheft räumt sie vorher aus', () => {
  const { a, b, lauf } = zwei(); b.welt.stelle({ gib: { 'gegner-loeffel': 2 } }); lobby(b);
  an(b, 'gegner-gepaeck'); w(b, /Diebesgut in die Tasche/); w(b, /Vorlegelöffel/); assert.match(blatt(b), /Anhänger drauf/); lauf(3);
  assert.ok(K.aktivVon(a.welt.stand).includes('gegner-schwer')); assert.match(alles(a), /schwerer als vorhin/); assert.ok(!/BTC hat/.test(alles(a)));
  heft(a); w(a, /Tasche ausräumen/); assert.match(blatt(a), /Vorlegelöffel/); assert.equal(a.welt.stand.tasche['gegner-loeffel'], 1); lauf(1, [a]); assert.ok(!K.aktivVon(a.welt.stand).includes('gegner-schwer'));
  assert.ok(K.REG.dinge.get('gegner-loeffel').hehler > 0, 'Micha kauft es');
  // beim zweiten Mal ist die Security schneller
  lobby(b); an(b, 'gegner-gepaeck'); w(b, /Diebesgut in die Tasche/); w(b, /Vorlegelöffel/); lauf(3); a.welt.stand.tasche = { 'gegner-heft': 1 }; a.welt.zu();
  const N = K.mitAnhang(K.REG.figuren.get('gaeste-security')).nah.find(x => /klappert/.test(x.sagt)), kx = k(a); assert.ok(K.gilt(N.wenn, kx)); K.wirke(N.wirkung, kx); assert.ok(G(a).besuch);
  lobby(a); lauf(2, [a]); assert.match(blatt(a), /Darf ich in die Tasche sehen/); w(a, /Tasche öffnen/); assert.match(blatt(a), /Er findet: Vorlegelöffel/); assert.ok(a.welt.stand.werte.fahndung >= 14); lauf(1, [a]); assert.ok(!K.aktivVon(a.welt.stand).includes('gegner-schwer') && !G(a).besuch);
});

test('Melden: Was stimmt, bringt dem anderen Besuch von der Security (höchstens eine Festnahme am Tag); Erfundenes fällt zurück', () => {
  const { a, b, fach, lauf } = zwei(); lobby(b);
  a.welt.stand.akte.push({ was: 'x', schwere: 10, tag: k(a).l.tag, min: 1, wer: [], zeuge: null }); assert.equal(kerbholz(k(a)), 2);
  heft(a); w(a, /Krieg/); w(a, /anbieten/); a.welt.zu(); lauf(2); heft(b); w(b, /Krieg/); w(b, /Annehmen/); lauf(2); assert.match(alles(a), /Waffenstillstand mit BTC/); // nebenbei: a veröffentlicht sein Kerbholz
  an(b, 'gegner-kasten'); assert.match(blatt(b), /Waffenstillstand/); heft(b); w(b, /Krieg/); w(b, /kündigen/); lauf(2); assert.equal(fach.punkte[B], -2);
  // falsch: im Kasten zählt nur die Wahrheit
  an(b, 'gegner-kasten'); w(b, /Etwas melden/); w(b, /Tresor/); assert.match(blatt(b), /Bumerang/); assert.ok(b.welt.stand.werte.fahndung >= 12); neues(a); lauf(1); assert.ok(K.aktivVon(b.welt.stand).includes('gegner-verleumder')); an(b, 'gegner-kasten'); assert.match(blatt(b), /deinen Namen auf den Schlitz/);
  lauf(12); assert.match(blatt(a), /Wir glauben kein Wort/); w(a, /Zettel ansehen/); assert.match(blatt(a), new RegExp(`Flügel ${fluegelVon(zimmerVon(B))}`)); a.welt.zu(); assert.ok((a.welt.stand.werte.fahndung || 0) < 1); assert.equal(fach.punkte[A], 1);
  // der Gemeldete fragt herum und kontert
  sprich(a, 'gaeste-security'); w(a, /Wer hat mich da hingehängt/); assert.match(blatt(a), /Keine Spur/, 'am Kasten sieht einen keiner'); sprich(a, 'gaeste-putzkolonne'); w(a, /an meinen Sachen/); assert.match(blatt(a), /Uhr auf meiner Uhr/);
  heft(a); w(a, /Wer war das/); w(a, /^BTC$/); assert.match(blatt(a), /Treffer/); a.welt.zu(); lauf(3); assert.equal(fach.punkte[A], 2); assert.match(alles(b), /Aufgeflogen/);
  // wahr
  delete b.welt.stand.zust['gegner-verleumder']; lobby(b); an(b, 'gegner-kasten'); w(b, /Etwas melden/); w(b, /mitgehen/); assert.match(blatt(b), /Adolf bekommt Besuch/);
  a.welt.stelle({ gib: { 'gegner-loeffel': 1 } }); a.welt.stand.werte.fahndung = 45; lauf(14); assert.match(blatt(a), /Uns liegt ein Hinweis vor\. Vorwurf: „Lässt Sachen mitgehen/); a.welt.zu(); lauf(32, [a]); assert.match(blatt(a), /Uns liegt ein Hinweis vor/, 'weglaufen verschiebt es nur');
  w(a, /Tasche öffnen/); assert.match(blatt(a), /Er findet: Vorlegelöffel.*Sie kommen bitte mit/); assert.equal(a.welt.stand.zaehler.gefasst, 1);
});

// ---------- Hildegards Handtasche ----------
const OHNE = ['christian', 'viktor', 'micha'], HI = 'familie-hildegard', stelleVon = (T, i) => { const V = K.REG.punkte.get(`gegner-versteck-${i}`); hin(T, K.ORTE[V.ort].map, ...K.stellen(V.ort, V.platz)[V.i].slice(0, 2)); };
const dran = (T, u) => { const U = UEBERGABEN[u]; hin(T, 'out', ...K.stellen(U.ort, 'treff')[0].slice(0, 2)); return an(T, `gegner-uebergabe-${u}`); };
function entfuehrt(o = {}, menge = /^4 Dosenbier/) { // b nimmt sie am Mittag, versteckt sie an der Bushaltestelle (10), Übergabe auf der Brücke (0)
  const Z = zwei({ zeit: '15:10', team: OHNE, ...o }), { b, lauf } = Z;
  sprich(b, HI); w(b, /Handtasche mitnehmen/); w(b, /Leise zugreifen/); assert.equal(b.welt.stand.tasche['gegner-handtasche'], 1); lauf(1);
  assert.ok(K.REG.pakete.get('gegner').gehoert(k(b)).some(x => /Versteck/.test(x.text)));
  stelleVon(b, 10); an(b, 'gegner-versteck-10'); w(b, menge); w(b, /Brücke/); assert.match(blatt(b), /Brief ist unterwegs/); assert.ok(!b.welt.stand.tasche['gegner-handtasche']); b.welt.zu(); lauf(3);
  return Z;
}

test('Handtasche: Hildegard merkt es in beiden Welten (Plan, Gespräch, Kekse, Laune, Programm); Suchen nach Hinweisen, zurückbringen', () => {
  const { a, b, fach, lauf } = entfuehrt();
  assert.deepEqual([fach.tasche.von, fach.tasche.m, fach.tasche.v, fach.tasche.u], [B, 4, 10, 0]);
  for (const T of [a, b]) {
    assert.ok(K.aktivVon(T.welt.stand).includes('gegner-tasche-weg')); assert.ok(k(T).l.ereignisse.includes('gegner-suche'), 'im Programm');
    sprich(T, HI); w(T, /Hast du einen Keks/); assert.match(blatt(T), /Es gibt keine Kekse/);
    assert.ok(K.mitAnhang(K.REG.figuren.get(HI)).nah.some(n => n.kommt && /WEG/.test(n.sagt) && K.gilt(n.wenn, k(T))));
  }
  assert.match(alles(a), /Handtasche\. 4 Dosenbier\. Kein Personal/); assert.ok(!/Handtasche\. 4/.test(alles(b)));
  heft(a); assert.match(blatt(a), /BTC verlangt 4 Dosenbier, auf der Brücke \(noch 48 echte Stunden\).*Asphalt/);
  sprich(a, HI); w(a, /Handtasche passiert/); assert.match(blatt(a), /Bus, den es laut Fahrplan gibt/);
  lobby(a); an(a, 'gegner-suchzettel'); assert.match(blatt(a), /Bushaltestelle am Kreisel/); a.welt.zu(); assert.ok(K.REG.pakete.get('gegner').gehoert(k(a)).some(x => x.ort === 'kreisel'));
  stelleVon(a, 0); an(a, 'gegner-versteck-0'); w(a, /absuchen/); assert.match(blatt(a), /keine Handtasche/); an(a, 'gegner-versteck-0'); assert.match(blatt(a), /schon gesucht/);
  stelleVon(a, 10); an(a, 'gegner-versteck-10'); w(a, /absuchen/); assert.match(blatt(a), /Da ist sie/); assert.equal(a.welt.stand.tasche['gegner-handtasche'], 1); a.welt.zu(); lauf(3);
  assert.equal(fach.tasche.ende, 'fund'); assert.equal(fach.punkte[A], 3); assert.match(alles(b), /Adolf hat das Versteck gefunden/); assert.ok(!K.aktivVon(b.welt.stand).includes('gegner-tasche-weg')); assert.ok(!k(b).l.ereignisse.includes('gegner-suche'));
  const ruf = a.welt.stand.ruf.familie || 0; sprich(a, HI); w(a, /Hier ist deine Handtasche/); assert.ok(a.welt.stand.tasche['gegner-keks'] >= 3 && a.welt.stand.ruf.familie > ruf); lauf(1); assert.ok(!K.aktivVon(a.welt.stand).includes('gegner-tasche-weg'));
  sprich(b, HI); assert.ok(!optionen(b).some(o => /Handtasche mitnehmen/.test(o)), 'erst einmal hält sie sie fest');
});

test('Handtasche: handeln, zahlen, abholen; das Bier wechselt den Besitzer genau einmal', () => {
  const { a, b, fach, lauf } = entfuehrt();
  heft(a); w(a, /2 Dosenbier bieten/); lauf(2); assert.match(alles(b), /Gegenangebot von Adolf: 2/); heft(b); w(b, /2 Dosenbier annehmen/); lauf(2); assert.equal(fach.tasche.m, 2); assert.match(alles(a), /Abgemacht\. 2 Dosenbier, auf der Brücke/);
  const va = a.welt.stand.tasche.dosenbier, vb = b.welt.stand.tasche.dosenbier;
  dran(a, 0); w(a, /2 Dosenbier hinstellen/); assert.equal(a.welt.stand.tasche.dosenbier, va - 2); lauf(2);
  assert.match(alles(b), /Adolf hat geliefert.*Brücke/); assert.ok(K.REG.pakete.get('gegner').gehoert(k(b)).some(x => /Lösegeld/.test(x.text) && x.ort === 'bruecke'));
  dran(b, 0); w(b, /Gebüsch zusehen/); assert.match(blatt(b), /sauber/); dran(b, 0); w(b, /Karton nehmen/); assert.equal(b.welt.stand.tasche.dosenbier, vb + 2); b.welt.zu(); lauf(3);
  assert.equal(fach.tasche.ende, 'bezahlt'); assert.equal(a.welt.stand.tasche.dosenbier, va - 2, 'nichts kommt doppelt zurück'); assert.match(alles(a), /Handtasche ist wieder da/); assert.equal(a.welt.stand.tasche['gegner-keks'], 1); assert.equal(G(a).tasche, null); assert.equal(G(b).tasche, null);
});

test('Handtasche: Falle an der Übergabe; wer genau hinsieht, sagt ab; wer zugreift, hat Wasser', () => {
  for (const sieht of [true, false]) {
    const { a, b, fach, lauf } = entfuehrt(), va = a.welt.stand.tasche.dosenbier, vb = b.welt.stand.tasche.dosenbier;
    dran(a, 0); w(a, /Falle stellen/); assert.equal(a.welt.stand.tasche.dosenbier, va); lauf(2); assert.ok(!/Falle/.test(neues(b)), 'der Täter erfährt nichts davon');
    dran(b, 0);
    if (sieht) { w(b, /Gebüsch zusehen/); assert.match(blatt(b), /Das ist eine Falle/); dran(b, 0); w(b, /Absagen/); lauf(2); assert.equal(fach.tasche.u, 1); assert.equal(fach.tasche.st, 'weg'); } else { w(b, /Karton nehmen/); assert.match(blatt(b), /Wasser/); b.welt.zu(); lauf(2); assert.equal(fach.tasche.ende, 'falle'); assert.equal(fach.punkte[A], 3); assert.match(alles(a), /Falle ist zugeschnappt/); }
    assert.equal(b.welt.stand.tasche.dosenbier, vb);
  }
});

test('Handtasche: Meldet sich keiner, findet Hildegard sie nach zwei echten Tagen selbst; hinterlegtes Bier kommt zurück', () => {
  for (const zahlt of [false, true]) {
    const { a, b, lauf } = entfuehrt(), va = a.welt.stand.tasche.dosenbier;
    if (zahlt) { dran(a, 0); w(a, /4 Dosenbier hinstellen/); lauf(2); a.welt.zu(); assert.equal(a.welt.stand.tasche.dosenbier, va - 4); }
    for (const T of [a, b]) { T.welt.zu(); T.e.t += 50 * STD; } neues(a); neues(b); lauf(3);
    assert.match(alles(a), /Hildegard hat ihre Handtasche selbst gefunden/); assert.match(alles(b), /selbst gefunden/); assert.equal(a.welt.stand.tasche.dosenbier, va); for (const T of [a, b]) { assert.equal(G(T).tasche, null); assert.ok(!K.aktivVon(T.welt.stand).includes('gegner-tasche-weg')); }
  }
});

test('Handtasche, wenn Hildegard selbst mitreist: Sie steht in 3102 auf dem Stuhl; wer sie über Nacht behält, verliert sie an sie', () => {
  const { b, lauf } = zwei({ team: ['christian', 'hildegard', 'viktor'] });
  heim(b); an(b, 'gegner-stuhl'); w(b, /Mitnehmen/); assert.equal(b.welt.stand.tasche['gegner-handtasche'], 1); weit(1420, b); lauf(1, [b]);
  assert.ok(!b.welt.stand.tasche['gegner-handtasche']); assert.match(alles(b), /in deinem Rucksack gefunden/);
});

test('Rahmen: tag am Anhang gibt einer fremden Figur Planeinträge, die nur mit ihrem wenn gelten; einlass öffnet nur, wo eine Bedingung gilt', () => {
  const tut = T => { const W = baue(KARTEN, K.ORTE), l = { ...k(T).l }; return stand(W, W.figs.find(x => x.id === HI), l)?.e?.tut || ''; };
  assert.match(tut(zwei({ zeit: '15:10', team: OHNE }).a), /Siesta/); const { a } = entfuehrt(); assert.match(tut(a), /verhört die Familie/);
  assert.equal(K.mitAnhang({ id: 'x', tags: ['rezeption'], tag: [{ von: '05:30', weg: true }] }).tag.length, 1, 'ohne tag am Anhang bleibt der Plan, wie er ist');
  assert.ok(K.REG.orte.get('kind:zimmer').einlass.length === 1 && K.REG.orte.get('kind:zimmer').zugang.length >= 2); assert.equal(K.zugang('wing-5000.zimmer-5108', k(a)).ok, false);
});

test('Drei Wege hinein und die Theke: Zweitkarte, Putzkolonne, Balkon; was schiefgeht, sagt warum und kostet wenig', () => {
  const { a, b, lauf } = zwei(); lobby(b); sprich(b, 'gaeste-rezeption'); w(b, /Karte für \d+ verloren/); assert.equal(b.welt.stand.tasche['gegner-karte'], 1); tuer(b); w(b, /Zweitkarte öffnen/); assert.ok(k(b).orte.has(F(b).zimmer) && !b.welt.stand.tasche['gegner-karte'], 'gilt einmal'); hinaus(b);
  tuer(b); w(b, /Putzkolonne hinterhergehen/); assert.ok(k(b).orte.has(F(b).zimmer)); lauf(1, [b]); heim(b); lauf(1, [b]); assert.equal(G(b).drin, null, 'wer hinausgeht, ist draußen');
  rein(b); drin(b, 'moebel', /Alphabet/); weit(40, b); lauf(3); assert.equal(G(b).drin, null); assert.ok(!k(b).orte.has(F(b).zimmer)); assert.match(alles(b), /Putzkolonne steht in der Tür/); assert.equal(G(a).faelle[0].s, 7, 'erwischt: alle Spuren');
  const P = zwei({ wuerfel: 0.99 }); tuer(P.b); w(P.b, /Nachbarbalkon/); assert.match(blatt(P.b), /Kreuzworträtsel/); assert.equal(G(P.b).drin, null); tuer(P.b); assert.ok(optionen(P.b).some(o => o.startsWith('(-) Mit der Zweitkarte'))); w(P.b, /Putzkolonne/); assert.match(blatt(P.b), /Sie wohnen in 3102/);
  // An der Theke darf man auch bluffen: einmal geglaubt, einmal nicht
  for (const [Z, ok] of [[zwei(), true], [P, false]]) { lobby(Z.b); sprich(Z.b, 'gaeste-rezeption'); w(Z.b, /vertraulich etwas melden/); w(Z.b, /Tresor/); assert.match(blatt(Z.b), ok ? /Adolf bekommt Besuch/ : /Bumerang/); }
});

test('Kerbholz: Wer seit der letzten Meldung etwas angestellt hat, bei dem liest man es im Zimmer, und die Meldung sitzt', () => {
  const { a, b, fach, raus, lauf } = zwei(); a.welt.stand.akte.push({ was: 'x', schwere: 40, tag: k(a).l.tag, min: 1, wer: [], zeuge: null }); lauf(5); assert.equal(fach.wer[A].m, 0); assert.equal(raus.length, 0, 'nicht bei jeder Kleinigkeit');
  weit(3 * 720 + 30, a, b); lauf(3); assert.equal(fach.wer[A].m & 16, 16); rein(b); drin(b, 'bett', /Umsehen/); assert.match(blatt(b), /Grundriss/); hinaus(b); lobby(b); an(b, 'gegner-kasten'); w(b, /Etwas melden/); assert.ok(optionen(b).some(o => /Tresor.*weißt du sicher/.test(o))); w(b, /Tresor/); assert.match(blatt(b), /bekommt Besuch/);
});

test('Beide greifen gleichzeitig zu: Es gibt nur eine, wer später versteckt, hat die von Mrs. Higgins', () => {
  const { a, b, fach, lauf } = zwei({ zeit: '15:10', team: OHNE }); for (const T of [a, b]) { sprich(T, HI); w(T, /Handtasche mitnehmen/); w(T, /Leise/); T.welt.zu(); }
  stelleVon(b, 2); an(b, 'gegner-versteck-2'); w(b, /^4 Dosen/); w(b, /Rondell/); lauf(3); assert.equal(fach.tasche.von, B); assert.ok(!a.welt.stand.tasche['gegner-handtasche']); assert.match(alles(a), /Mrs\. Higgins/); assert.match(heft(a), /BTC verlangt 4/);
});

// ---------- Fehde, Netz, allein ----------
test('Fehdeheft: Stand, offene Rechnung mit Vorteil, letzte Taten ohne Klartext, Waffenstillstand', () => {
  const { a, b, fach, lauf } = zwei(); rein(b); drin(b, 'moebel', /Alphabet/); hinaus(b); lauf(3); heim(a); lauf(1, [a]);
  assert.match(heft(a), /Du 0, BTC 2\. BTC führt\. Offene Rechnung: 1/); w(a, /Letzte Taten/); assert.match(blatt(a), /Jemand hat umgeräumt/); assert.ok(!/BTC/.test(blatt(a)), 'wer es war, muss man herausfinden');
  assert.match(heft(b), /Du 2, Adolf 0\. Du führst\. Adolf hat noch 1 Rechnung mit dir offen/); w(b, /Letzte Taten/); assert.match(blatt(b), /Du hast umgeräumt, eben/);
  const O = K.REG.punkte.get(`gegner-tuer-${nrVon(F(a).zimmer)}`).rede[1].wahl.find(o => /Nachbarbalkon/.test(o.text)); assert.ok(O.chance.zustand['gegner-rechnung'] > 0 && K.aktivVon(a.welt.stand).includes('gegner-rechnung'));
  heft(a); w(a, /Krieg/); w(a, /anbieten/); lauf(2); assert.match(alles(b), /Adolf schlägt einen Waffenstillstand vor/); heft(b); w(b, /Krieg/); w(b, /Annehmen/); lauf(3);
  assert.match(heft(a), /Waffenstillstand, noch 48 echte Stunden/); assert.ok(!K.aktivVon(a.welt.stand).includes('gegner-rechnung')); assert.match(tuer(a), /ist Waffenstillstand\. Kündigen/); assert.deepEqual(optionen(a), ['Weitergehen']); lobby(b); assert.match(an(b, 'gegner-gepaeck'), /ist Waffenstillstand/);
  for (const T of [a, b]) { T.welt.zu(); T.e.t += 49 * STD; } lauf(2); assert.ok(!/Waffenstillstand/.test(heft(a)), 'nach zwei echten Tagen ist es vorbei'); assert.equal(punkte(F(a), B), 2); assert.ok(JSON.stringify(fach).length < 3000);
});

test('Falscher Verdacht kostet und sperrt bis morgen; auch zu zweit waren es manchmal Krämers', () => {
  const { a, b, raus, lauf } = zwei(); rein(b); drin(b, 'moebel', /Alphabet/); drin(b, 'spuren', /verwischen/, ); drin(b, 'spuren', /verwischen/); assert.match(blatt(b), /Sauberer/); hinaus(b); assert.match(alles(b), /Spuren gibt es keine/); lauf(3); heim(a); lauf(1, [a]);
  an(a, 'gegner-nachbar'); w(a, /Fragen/); assert.match(blatt(a), /Keine Spur/, 'wer aufräumt, bleibt unerkannt'); const n = raus.length;
  heft(a); w(a, /Wer war das/); w(a, /Krämers/); assert.match(blatt(a), /Falsch geraten/); heft(a); w(a, /Wer war das/); assert.match(blatt(a), /Morgen wieder/); assert.deepEqual(optionen(a), ['Noch nicht']); assert.equal(raus.length, n);
  G(a).faelle = []; const tage = k(a).l.tag; for (let i = 0; i < 5 && !G(a).faelle.length; i++) weit(1420, a); assert.ok(k(a).l.tag > tage && G(a).faelle[0].name === 'Krämers', 'ein eigener Fall ohne Nachricht'); assert.ok(!raus.slice(n).some(([, d]) => d.a !== 'da'));
  heim(a); lauf(1, [a]); heft(a); w(a, /Wer war das/); w(a, /^BTC$/); assert.match(blatt(a), /Falsch geraten/, 'voreilig');
});

test('Funkloch: Die Tat gilt sofort im eigenen Heft, wird wiederholt, kommt einmal an; ohne Ende Funkstille verfällt sie', () => {
  const { a, b, fach, raus, lauf, netz } = zwei(); netz.an = false; rein(b); drin(b, 'moebel', /Alphabet/); hinaus(b); lauf(10); assert.equal(fach.punkte, undefined); assert.match(heft(b), /Du 2, Adolf 0/); b.welt.zu(); assert.equal(raus.length, 1, 'kein Dauerfeuer');
  netz.an = true; lauf(20); assert.equal(fach.punkte[B], 2); assert.equal(fach.post[A].length, 1); weit(60, a, b); lauf(1); assert.equal(raus.length, 2); assert.equal(G(b).ab.length, 0);
  netz.an = false; rein(b); drin(b, 'moebel', /Alphabet/); hinaus(b); weit(200, a, b); assert.ok(raus.length <= 8); assert.equal(G(b).ab.length, 0); assert.match(alles(b), /Funkloch/); assert.ok(G(a).faelle.length === 1);
});

test('Allein: Krämers spielen mit, ohne eine einzige Nachricht; der ganze Weg vom Heft bis zum gewonnenen Lösegeld', () => {
  stelle({ versatz: 0 }); const T = testWelt({ team: OHNE, rng: () => 0.1, online: { fach: () => null, ich: () => null, send() { throw new Error('ohne Netz sendet nichts'); } } }); T.v = T.view('out', 55, 100, 1);
  const lauf = min => { for (let i = 0; i < min; i++) { T.e.t += 5000; T.welt.takt(5000); } }, hoert = re => assert.ok(K.REG.pakete.get('gegner').gehoert(k(T)).some(x => re.test(x.text)), `Man hört ${re}`);
  T.welt.stelle({ zeit: '09:00', gib: { dosenbier: 4 } }); lauf(1); assert.ok(!T.welt.stand.tasche['gegner-heft']); weit(1440, T); lauf(1); assert.match(alles(T), /Unter der Tür lag ein Heft/); assert.equal(G(T).los, false);
  assert.match(heft(T), /Kein Netz zum anderen Spieler.*gegen Krämers/); w(T, /anstellen/); assert.match(blatt(T), /Einbrechen.*Unterschieben.*Melden.*Entführen/); T.welt.zu(); neues(T);
  lauf(120); hoert(/3102 stimmt etwas nicht/); heim(T); lauf(1); assert.match(alles(T), /Alles steht nach dem Alphabet/); hoert(/3104 fragen/);
  an(T, 'gegner-nachbar'); w(T, /Fragen/); assert.match(blatt(T), /Dame ganz in Weiß/); an(T, 'gegner-tatort'); w(T, /Ich weiß, wer/); w(T, /Krämers/); assert.match(blatt(T), /Wir haben nur gelüftet/); assert.equal(T.welt.stand.tasche.dosenbier, 6);
  // Vergeltung mit Beweis, dann die Handtasche
  lobby(T); an(T, 'gegner-kasten'); w(T, /Etwas melden/); w(T, /Tresor/); assert.match(blatt(T), /Krämers bekommen Besuch/); assert.equal(punkte(F(T), F(T).ich), 4);
  T.welt.stelle({ zeit: '15:10' }); lauf(1); sprich(T, HI); w(T, /Handtasche mitnehmen/); w(T, /Leise/); stelleVon(T, 3); an(T, 'gegner-versteck-3'); w(T, /^2 Dosen/); w(T, /Brücke/); T.welt.zu();
  for (let i = 0; i < 6 && F(T).fach.tasche.st !== 'bezahlt' && !F(T).fach.tasche.ende; i++) lauf(30);
  assert.ok(F(T).fach.tasche.st === 'bezahlt' || F(T).fach.tasche.ende, 'Krämers antworten in Minuten'); if (!F(T).fach.tasche.ende) { hoert(/Lösegeld abholen/); dran(T, 0); w(T, /Karton nehmen/); }
  T.welt.zu(); lauf(2); assert.ok(F(T).fach.tasche.ende); assert.ok(!K.aktivVon(T.welt.stand).includes('gegner-tasche-weg'));
  weit(6 * 1420, T); assert.ok(G(T).solo.punkte && G(T).faelle.length, 'sie machen weiter'); assert.ok(JSON.stringify(T.e.save.pakete.gegner).length < 12_000);
});

test('Der Stand übersteht Speichern und Müll; ein fremder Ding- oder Raumname kommt nicht hinein', () => {
  const { b } = zwei(); rein(b); const c = K.REG.pakete.get('gegner').clean, s = JSON.parse(JSON.stringify(G(b))); assert.deepEqual(c(s), s, 'mitten im Einbruch');
  const m = c({ drin: { bis: 5, b: 'dosenbier', raum: 'hier' }, fund: [{ d: 'x' }], faelle: [{ name: 7 }], ab: [{ t: 1, d: { a: 'böse' } }], tasche: { i: 3, bier: 99 }, fremd: ['sats'] }); assert.deepEqual([m.drin.b, m.drin.raum, m.fund, m.ab, m.tasche.bier, m.fremd, m.faelle[0].name], ['', '', [], [], 6, [], '']);
});
