// Ibiza-Welt, Paket „liegen“, Punkt 27: Trinkgeld und Ruf, durch die Laufzeit gespielt; dazu die Notausgang-Blöcke (anhang, rufworte, blick).
// Das Personal sind Testfiguren mit den Tags von gaeste (dort noch Stubs); sie stehen nur in dieser Datei.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { rufStufe } from '../../js/ibiza/liegen/hilfe.js';
import { ABT, ZAHLT, NACHTS } from '../../js/ibiza/liegen/ruf.js';
import { testWelt } from './hilfe.mjs';

const { REG } = K, ORT = { kellner: 'lobby-palace.salinas', poolboy: 'lobby-palace.lounge', putzkolonne: 'lobby-palace.eingang', rezeption: 'lobby-palace.rezeption', security: 'lobby-palace.sitzgruppe', animateur: 'lobby-palace.buehne' };
REG.figuren.clear();
const personal = (id, abt, x = {}) => REG.figuren.set(id, { id, name: id, look: { hemd: '#28282F' }, tags: ['personal', abt], paket: 'gaeste', tag: [{ von: '05:30', ort: ORT[abt] }], ...x });
for (const a of ABT) personal(a === 'animateur' ? 'gaeste-animateur' : `gaeste-${a}`, a);
personal('gaeste-kellner', 'kellner', { rede: [{ sagt: 'Bitte?', wahl: [{ text: 'Nichts' }] }, { id: 'nur', nur: true, sagt: 'x' }], nah: [{ sagt: 'Hola.', einmal: 'besuch' }] });
personal('gaeste-barmann', 'kellner', { rede: [{ sagt: 'Hier gibt es schon Trinkgeld.', wahl: [{ text: 'Trinkgeld geben', kostet: { sats: 50 }, sagt: 'Eigenes.' }] }] });
REG.stand++;
REG.karten.set('gastro-ruftest', { id: 'gastro-ruftest', paket: 'gastro', name: 'Testbar', ort: 'lobby-palace.bar', ai: true, warte: 2, ruf: 'personal', posten: [{ id: 'gastro-cola', name: 'Limo', wirkung: { laune: 1 } }] });

const welt = (x = {}, karte = 'lobby-palace', px = 28, py = 24) => { stelle({ versatz: 0 }); const T = testWelt({ rng: () => 0.1, sats: 20_000, ...x }); T.v = T.view(karte, px, py); T.welt.stelle({ zeit: '11:00' }); T.welt.takt(16); return T; };
const vor = (T, min) => { for (let i = 0; i < min; i++) T.vor(1); };
const lauf = (T, sek) => { for (let i = 0; i < sek * 5; i++) { T.e.t += 200; T.welt.takt(200); } };
const S = T => T.welt.stand, buch = T => S(T).buch.map(b => b.text).join('\n'), gesagt = T => T.e.gesagt.join('\n'), zu = T => { if (T.welt.blatt) T.welt.zu(); };
const opt = (T, re) => T.welt.blatt.wahl.find(o => re.test(o.text));
const waehle = (T, re) => { const o = opt(T, re); assert.ok(o, `${re} fehlt in: ${T.welt.blatt.wahl.map(q => q.text).join(' | ')}`); assert.ok(!o.aus, `${o.text}: ${o.grund}`); T.welt.waehle(T.welt.blatt.wahl.indexOf(o)); return T.welt.blatt?.text || ''; };
const ruf = (T, n) => { S(T).ruf.personal = n; T.welt.takt(16); };
const augen = (T, id) => { zu(T); T.welt.sprich(id); return waehle(T, /Unter vier Augen/); };

test('Notausgang anhang: Trinkgeld und „Unter vier Augen“ hängen an jeder Figur mit dem Tag personal, eigene Optionen bleiben vorn, nichts doppelt', () => {
  const T = welt(), AUFHALTEN = 'Aufhalten, damit die anderen ungesehen vorbeikommen'; // entdecken/aufhalten.js
  T.welt.sprich('gaeste-kellner'); assert.deepEqual(T.welt.blatt.wahl.map(o => o.text), [AUFHALTEN, 'Trinkgeld geben (100 Sats)', 'Unter vier Augen …', 'Nichts'], 'Verabschieden steht unten'); zu(T);
  T.welt.sprich('gaeste-barmann'); assert.deepEqual(T.welt.blatt.wahl.map(o => o.text), ['Trinkgeld geben', AUFHALTEN, 'Unter vier Augen …'], 'eigenes Trinkgeld geht vor'); zu(T);
  T.welt.sprich('gaeste-security'); assert.equal(T.welt.blatt.wahl.length, 3, 'auch wer kein Gespräch hat'); zu(T);
  const def = { id: 'x', tags: ['ohne-anhang'], rede: [{ sagt: 'a' }] }; assert.equal(K.mitAnhang(def), def, 'ohne Merkmal unverändert');
  const d = K.mitAnhang(REG.figuren.get('gaeste-kellner')); assert.equal(d.nah.at(-1).sagt, 'Hola.'); assert.equal(d.rede.find(e => e.id === 'nur').wahl, undefined, 'Zwischenschritte bekommen nichts angehängt'); assert.equal(REG.figuren.get('gaeste-kellner').rede[0].wahl.length, 1, 'das Original bleibt');
  for (const A of REG.anhang) { const ids = new Set((A.rede || []).map(e => e.id)); for (const o of [...(A.wahl || []), ...(A.rede || []).flatMap(e => e.wahl)]) { assert.ok(o.text); if (o.weiter) assert.ok(ids.has(o.weiter), `weiter ${o.weiter}`); if (o.chance != null) assert.ok(o.gut && o.schlecht); } for (const e of A.rede || []) assert.ok(e.id && e.nur); for (const n of A.nah || []) assert.ok(n.sagt.length <= 60, n.sagt); }
});

test('Notausgang rufworte: überall ein Wort statt der Zahl, passend zu den Stufen; ohne Worte bleibt die Zahl', () => {
  for (const [n, w] of [[-50, 'verrufen'], [-15, 'verrufen'], [-5, 'nicht gern gesehen'], [0, 'ein Gast wie jeder andere'], [4.9, 'ein Gast wie jeder andere'], [5, 'gern gesehen'], [15, 'Stammgast'], [30, 'Liebling des Hauses'], [100, 'Liebling des Hauses']]) { assert.equal(K.rufWort('personal', n), w); }
  const T = welt(), stufen = [-50, -10, 0, 7, 20, 40].map(n => { ruf(T, n); return rufStufe(T.welt.kontext()); }); assert.deepEqual(stufen, [-2, -1, 0, 1, 2, 3]);
  for (const kreis of ['personal', 'englaender', 'familie', 'kraemer']) for (const n of [-50, -10, 0, 7, 100]) assert.ok(!/^-?\d/.test(K.rufWort(kreis, n)) && K.rufName(kreis) !== kreis);
  assert.equal(K.rufWort('unbekannt', 3.4), '3'); assert.equal(K.rufName('unbekannt'), 'unbekannt');
});

test('Trinkgeld von Hand: wirkt sofort bei der Abteilung, spricht sich mit Verzögerung herum, und genau diese Figur merkt es sich', () => {
  const T = welt(); T.welt.sprich('gaeste-poolboy'); const erst = waehle(T, /Trinkgeld geben/); zu(T);
  assert.ok(T.e.sats === 19_900 && S(T).flags['liegen-abt-poolboy'] === 1 && S(T).merk['gaeste-poolboy'].tg === 1 && !S(T).merk['gaeste-kellner']?.tg);
  assert.equal(S(T).ruf.personal || 0, 0, 'das Haus weiß es noch nicht'); assert.equal(S(T).flags['liegen-funk'], 0.5);
  for (let i = 0; i < 4; i++) { T.welt.sprich('gaeste-poolboy'); waehle(T, /Trinkgeld geben/); zu(T); }
  T.welt.sprich('gaeste-poolboy'); assert.notEqual(waehle(T, /Trinkgeld geben/), erst, 'der Dank ändert sich'); zu(T);
  const f = S(T).flags['liegen-funk']; vor(T, 1); vor(T, 60);
  assert.ok(S(T).ruf.personal >= 1 && (S(T).flags['liegen-funk'] || 0) < f, 'nach einer Stunde kommt ein Teil an');
  T.welt.tun({ wirkung: { schlafe: true } }); assert.ok(!S(T).flags['liegen-funk'] && S(T).ruf.personal >= 3, 'über Nacht der Rest'); assert.equal(buch(T).includes(NACHTS[2]), false, 'nichts Neues, kein Satz'); S(T).ruf.personal = 40; T.welt.tun({ wirkung: { schlafe: true } }); assert.ok(rufStufe(T.welt.kontext()) > 0 && buch(T).includes(NACHTS[rufStufe(T.welt.kontext()) + 2]), 'neue Stufe steht im Tagebuch, als Satz');
  assert.match(augen(T, 'gaeste-poolboy'), /gerade hin|persönlich abgewischt/);
});

test('Trinkgeld an einer Karte: wer in der Nähe steht, merkt es sich; der Zähler gilt auch für fremde Pakete', () => {
  const T = welt(); const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gaeste-kellner'), T.welt.lage); T.v.u.x = p.x; T.v.u.y = p.y + 1; T.welt.takt(16);
  T.welt.oeffneKarte('gastro-ruftest'); T.welt.trinkgeld(100); zu(T); vor(T, 2);
  assert.equal(S(T).merk['gaeste-kellner'].tg, 1); assert.ok(S(T).ruf.personal >= 1 && S(T).flags['liegen-abt-kellner'] === 1);
});

test('Ruf ändert Wartezeiten, in beide Richtungen und bei jeder Stufe', () => {
  const T = welt(), ms = n => { ruf(T, n); const w = K.warteMs(REG.karten.get('gastro-ruftest'), T.welt.kontext()); return w; }, reihe = [-20, -8, 0, 7, 20, 40].map(ms);
  for (let i = 1; i < reihe.length; i++) assert.ok(reihe[i] < reihe[i - 1], `Stufe ${i}: ${reihe}`);
  assert.ok(reihe[0] > reihe[2] * 2 && reihe[5] < reihe[2] / 2, `spürbar: ${reihe}`);
});

test('Danebenbenehmen aus allen Paketen: Zähler gehen in den Funk, mit Deckel; voll in der Lobby und tropfnass zählen von selbst', () => {
  const T = welt(); vor(T, 1);
  K.wirke({ zaehle: ['erwischt', 'daneben'] }, T.welt.kontext()); vor(T, 1); assert.equal((S(T).flags['liegen-funk'] || 0) + (S(T).ruf.personal || 0), -2);
  for (let i = 0; i < 30; i++) K.wirke({ zaehle: 'daneben' }, T.welt.kontext()); vor(T, 1);
  assert.equal((S(T).flags['liegen-funk'] || 0) + (S(T).ruf.personal || 0), -9, 'höchstens acht am Tag');
  assert.deepEqual(ZAHLT.map(z => z[0]), ['daneben', 'erwischt', 'nett', 'trinkgeld']);
  const V = welt(); V.welt.stelle({ werte: { pegel: 95 } }); vor(V, 3); assert.equal(S(V).zaehler.daneben, 1); assert.match(gesagt(V), /Palme/); vor(V, 5); assert.equal(S(V).zaehler.daneben, 1, 'einmal am Tag');
  const N = welt(); N.welt.stelle({ werte: { nass: 90 } }); vor(N, 3); assert.match(gesagt(N), /Mopp/);
});

test('Stufen: Wechsel wird erzählt; oben kommt etwas aufs Haus, unten kommt es warm', () => {
  const bestell = (n, rng) => { const T = welt({ rng: () => rng }); ruf(T, n); vor(T, 1); T.welt.oeffneKarte('gastro-ruftest'); T.welt.bestelle('gastro-cola'); lauf(T, 40); zu(T); vor(T, 1); return T; };
  const H = bestell(20, 0.01); assert.match(gesagt(H), /Stammgast/); assert.match(gesagt(H), /Aufs Haus/); assert.ok(S(H).alben['liegen-haus']['liegen-post-getraenk'] != null && K.hat(S(H), 'dosenbier') === 1);
  const W = bestell(-20, 0.01); assert.match(gesagt(W), /unten durch/); assert.match(gesagt(W), /Es kommt warm/); assert.equal(S(W).zaehler['liegen-warm'], 1);
  const N = bestell(0, 0.01); assert.ok(!/Aufs Haus|warm/.test(gesagt(N)));
  const L = welt(); ruf(L, 35); vor(L, 1); assert.ok(S(L).alben['liegen-haus']['liegen-post-brief'] != null, 'Brief vom Direktor');
});

test('Unter vier Augen: Gefallen und Tipps je Abteilung, jeder mit eigener Folge, nur für Leute, die man mag, einmal am Tag', () => {
  const T = welt();
  augen(T, 'gaeste-kellner'); assert.ok(opt(T, /aufs Haus/).aus && opt(T, /Prospekt/).aus);
  ruf(T, 20);
  augen(T, 'gaeste-kellner'); waehle(T, /aufs Haus/); assert.ok(K.hat(S(T), 'dosenbier') === 1 && S(T).alben['liegen-haus']['liegen-post-getraenk'] != null); augen(T, 'gaeste-kellner'); assert.ok(opt(T, /aufs Haus/).aus, 'einmal am Tag');
  const wirkt = (id, re, ok) => { augen(T, id); waehle(T, re); T.welt.takt(16); assert.ok(ok(), id); };
  wirkt('gaeste-poolboy', /vorn noch/, () => Object.keys(S(T).plaetze).length === 1);
  wirkt('gaeste-putzkolonne', /größere Tiere/, () => S(T).flags['liegen-tier'] === T.welt.lage.tag);
  wirkt('gaeste-rezeption', /guten Tisch/, () => K.aktivVon(S(T)).includes('liegen-tisch'));
  wirkt('gaeste-security', /woandershin/, () => K.aktivVon(S(T)).includes('liegen-auge') && K.blickVon(S(T)) < 0.4);
  const laune = S(T).werte.laune; wirkt('gaeste-animateur', /Stimmung/, () => S(T).werte.laune > laune);
  for (const [id, z] of [['kellner', 'liegen-tipp-brot'], ['putzkolonne', 'liegen-tipp-flur'], ['security', 'liegen-auge'], ['poolboy', 'liegen-tipp'], ['rezeption', 'liegen-tipp'], ['animateur', 'liegen-tipp']]) { S(T).zust = {}; const t = augen(T, `gaeste-${id}`); assert.ok(t.length > 20); assert.ok(waehle(T, /Prospekt/).length > 40); T.welt.takt(16); assert.ok(K.aktivVon(S(T)).includes(z) && K.wahrnehmung(S(T)).fund > 1.2, id); }
  assert.ok(S(T).alben['liegen-haus']['liegen-post-tipp'] != null && S(T).alben['liegen-haus']['liegen-post-auge'] != null);
  augen(T, 'gaeste-kellner'); assert.match(waehle(T, /Großzügig/), /erzähle ich herum/); assert.equal(S(T).merk['gaeste-kellner'].tg, 3);
});

test('Wiedergutmachung: Entschuldigung, Tabletts tragen, Kaffeerunde, Dankeszettel; aus „verrufen“ kommt man wieder heraus', () => {
  const T = welt(); ruf(T, -16); vor(T, 1);
  const sorry = augen(T, 'gaeste-rezeption'); assert.match(sorry, /Akte|Akt|Zettel/i); waehle(T, /Entschuldigung/); assert.ok(S(T).flags['liegen-abt-rezeption'] === 3 && S(T).zaehler.nett === 1); augen(T, 'gaeste-rezeption'); assert.ok(!opt(T, /Entschuldigung/), 'heute nicht noch einmal'); zu(T);
  augen(T, 'gaeste-kellner'); waehle(T, /Tabletts/); if (T.welt.blatt?.dann) T.welt.weiter(); assert.equal(T.welt.akt.id, 'liegen-tabletts'); lauf(T, 9); assert.ok(S(T).flags['liegen-abt-kellner'] === 3 && S(T).ruf.personal > -16);
  T.welt.punkt('liegen-kaffeekasse'); waehle(T, /Runde für alle/); zu(T); assert.ok(ABT.every(a => S(T).flags[`liegen-abt-${a}`] >= 1)); T.welt.punkt('liegen-kaffeekasse'); assert.ok(opt(T, /Runde/).aus); waehle(T, /100 Sats/); zu(T);
  for (let tag = 0; tag < 3; tag++) { vor(T, 2); T.welt.tun({ wirkung: { schlafe: true } }); }
  assert.ok(rufStufe(T.welt.kontext()) >= -1 && S(T).ruf.personal > -8, `wieder im Rahmen: ${S(T).ruf.personal}`);
  const B = welt({ rng: () => 0.95 }); augen(B, 'gaeste-rezeption'); zu(B); ruf(B, -8); augen(B, 'gaeste-rezeption'); assert.match(waehle(B, /Entschuldigung/), /der Letzte auch/); assert.ok(!S(B).flags['liegen-abt-rezeption']);
  B.welt.punkt('liegen-kaffeekasse'); waehle(B, /Hineingreifen/); zu(B); assert.ok(S(B).ruf.personal === -12 && S(B).flags['liegen-abt-rezeption'] === -4, 'die Hand steckt im Schwein');
});

test('Schwarzes Brett im Personalraum: man liest, was über einen geredet wird, und kann eingreifen', () => {
  const T = welt({}, 'personal', 31, 5); K.wirke({ zaehle: ['erwischt', 'daneben'] }, T.welt.kontext()); vor(T, 1);
  assert.match(T.welt.punkt('liegen-brett').text, /Fundbüro/); waehle(T, /abreißen/); zu(T); assert.ok(!S(T).flags['liegen-funk'], 'was keiner liest, erzählt keiner');
  T.welt.punkt('liegen-brett'); waehle(T, /Dankeszettel/); zu(T); assert.ok(S(T).alben['liegen-haus']['liegen-post-brett'] != null && S(T).flags['liegen-funk'] > 0); T.welt.punkt('liegen-brett'); assert.ok(opt(T, /Dankeszettel/).aus);
});

test('Ungefragt: das Personal spricht die Gruppe an, je nach Ruf, persönlichem Gedächtnis und Brötchen-Vergangenheit', () => {
  const sagt = tu => { const T = welt(); tu(T); const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gaeste-security'), T.welt.lage); T.v.u.x = p.x + 1; T.v.u.y = p.y; lauf(T, 1); return T.welt.blasen.map(b => b.text).join('|'); };
  assert.match(sagt(T => { S(T).flags['liegen-abt-security'] = 5; }), /sehe Sie gar nicht/); assert.match(sagt(T => ruf(T, -20)), /im Blick/); assert.match(sagt(T => { S(T).merk['gaeste-security'] = { brot: 1 }; }), /Taschen heute leer/); assert.equal(sagt(() => {}), '');
});

test('Notausgang blick: wer unbeliebt ist, wird früher und schneller gesehen, wer beliebt ist, später; Wächter und Wachen rechnen damit', () => {
  const T = welt(), b = n => { ruf(T, n); return K.blickVon(S(T)); }; assert.ok(b(-20) > b(-8) && b(-8) > 1 && b(0) === 1 && b(7) < 1 && b(20) < b(7) && b(40) < b(20));
  // Wächter der Aktivität weg: der gefragte Abstand folgt dem Faktor
  let r = 0; const k = T.welt.kontext({ nahe: (tags, x) => { r = x; return null; } }); ruf(T, 40); K.aktTakt({ id: 'liegen-schmuggeln', form: 'weg', t: 0, sek: 0 }, k, 16); assert.ok(Math.abs(r - 3 * 0.55) < 1e-9); ruf(T, 0); K.aktTakt({ id: 'liegen-schmuggeln', form: 'weg', t: 0, sek: 0 }, k, 16); assert.equal(r, 3);
  // Wache: dieselbe Entfernung, derselbe Blick, nur der Ruf ist anders
  REG.wachen.clear(); REG.wachen.set('liegen-testwache', { id: 'liegen-testwache', tags: ['security'], wenn: { zeit: ['05:30', '00:30'] }, r: 4, frist: 1, pause: 99, folge: { sagt: 'Hier!' } });
  const gesehen = n => { const W = welt(); ruf(W, n); const p = F.stand(W.welt.figuren, F.figur(W.welt.figuren, 'gaeste-security'), W.welt.lage), G = W.welt.figuren.N.G['lobby-palace']; let da = null; for (let a = 0; a < 64 && !da; a++) { const x = p.x + Math.cos(a / 10) * 3, y = p.y + Math.sin(a / 10) * 3; if (G.frei(x, y) && F.sieht(G, p.x, p.y, x, y)) da = [x, y]; } assert.ok(da); [W.v.u.x, W.v.u.y] = da; lauf(W, 4); return S(W).zaehler['wache:liegen-testwache'] || 0; };
  assert.equal(gesehen(0), 1); assert.equal(gesehen(40), 0, 'dem Liebling des Hauses sieht man nicht nach');
});

test('Kontrolle des Bändchens und „alles reserviert“ treffen nur Unbeliebte; der gute Tisch der Rezeption hebt es auf', () => {
  const paket = REG.pakete.get('liegen'), R = paket.wachen.find(w => w.id === 'liegen-bandkontrolle'); REG.wachen.clear(); REG.wachen.set(R.id, R);
  const T = welt(); const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'gaeste-rezeption'), T.welt.lage); T.v.u.x = p.x; T.v.u.y = p.y + 1; lauf(T, 5); assert.ok(!T.welt.blatt, 'normale Gäste nie');
  ruf(T, -8); lauf(T, 5); assert.equal(T.welt.blatt?.art, 'rede'); assert.match(T.welt.blatt.text, /Bändchen.*blau/); waehle(T, /angewachsen/); zu(T); assert.equal(S(T).flags['liegen-abt-rezeption'], 1); lauf(T, 90); assert.ok(!T.welt.blatt, 'einmal am Tag');
  const O = welt(); K.wirke({ band: 'ohne' }, O.welt.kontext()); ruf(O, -8); O.v.u.x = p.x; O.v.u.y = p.y + 1; lauf(O, 5); waehle(O, /Umdrehen/); assert.equal(S(O).zaehler.daneben, 1);
  for (const o of ['dona-palazzo', 'portofino', 'first-wine']) {
    const Z = welt(), z = () => K.REG.orte.get(o).zugang.filter(x => /reserviert/.test(x.sonst)).every(x => K.gilt(x.wenn, Z.welt.kontext()));
    assert.ok(z()); ruf(Z, -20); assert.ok(!z(), `${o}: für Verrufene kein Tisch`); K.wirke({ einmal: 'liegen-tisch' }, Z.welt.kontext()); assert.ok(z(), 'auf der Liste');
  }
});

test('Zimmer: für Freunde ein Elefant aus sieben Handtüchern, für Unbeliebte ein Waschlappen; beides hat Folgen', () => {
  const T = welt({}, 'wing-3000', 3, 21); assert.ok(!T.welt.punkt('liegen-riesentier') && !T.welt.punkt('liegen-lappen'));
  S(T).flags['liegen-tier'] = T.welt.lage.tag; assert.match(T.welt.punkt('liegen-riesentier').text, /Elefant/); waehle(T, /Handtuch herausziehen/); zu(T); assert.ok(K.hat(S(T), 'handtuch') === 2 && S(T).alben['liegen-haus']['liegen-post-tier'] != null && !T.welt.punkt('liegen-riesentier'));
  ruf(T, -8); assert.match(T.welt.punkt('liegen-lappen').text, /Flunder/); waehle(T, /Zurückfalten/); zu(T); assert.ok(S(T).flags['liegen-abt-putzkolonne'] === 1 && !T.welt.punkt('liegen-lappen'));
});

test('Sammlung „Aufs Haus“: alle Einträge sind oben erspielt; die Belohnungen (Dankeskarte, Bändchen) kommen und wirken', () => {
  const T = welt(), k = T.welt.kontext(), S0 = REG.sammlungen.get('liegen-haus'); S0.eintraege.forEach((e, i) => { K.sammle(S(T), 'liegen-haus', e.id, k); if (i === 1) assert.equal(K.hat(S(T), 'liegen-dankkarte'), 1); });
  assert.equal(S(T).band, 'gold'); assert.equal(T.e.sats, 20_000 + 1200 + 2000);
});
