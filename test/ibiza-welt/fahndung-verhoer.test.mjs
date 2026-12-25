// Ibiza-Welt, Paket „fahndung“: Phantombild, Gegenüberstellung, Verhör, Strafe, Flucht, Bank, Gedächtnis und einmal alles von der Tat bis zur geschlossenen Akte
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { K, F, REG, frisch, laufe, stell, punktFeld, waehle, naechsterTag, figAn, assert } from './entdecken-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';
import { SCHICHTEN } from '../../js/ibiza/bild/index.js';
import { verzerre, N, HOCH } from '../../js/ibiza/fahndung/phantom.js';
import { lohn } from '../../js/ibiza/fahndung/bild.js';
import { taeter, meint } from '../../js/ibiza/fahndung/reihe.js';
import { pRedet, kautionFuer } from '../../js/ibiza/fahndung/verhoer.js';
ohneZufall();

const f = n => `fahndung-${n}`, S = T => T.welt.stand, M = T => S(T).pakete.fahndung, wert = (T, w) => K.leibVon(S(T), w).werte.fahndung;
const setze = (T, n, wen = T.welt.kontext().alle) => { for (const w of [].concat(wen)) K.wirke({ setze: { fahndung: n } }, { ...T.welt.kontext(), fuer: [w] }); T.vor(1); };
const neu = (x = {}) => { const T = frisch({ rng: () => 0.5, ...x }); T.welt.stelle({ tag: 'mi', zeit: '11:00', wetter: 'schoen' }); stell(T, 'out', 60, 60); return T; };
const zu = (T, id) => { const q = punktFeld(REG.punkte.get(id)); T.welt.zu(); stell(T, q.karte, q.x, q.y); return T.welt.punkt(id); };
const texte = T => T.welt.blatt?.wahl?.map(o => o.text) || [];
// Die Ansicht folgt einem Kartenwechsel (im Spiel macht das die Ansicht selbst)
const folge = T => { const o = T.e.versetzt.at(-1); if (!o || o === T.war) return; T.war = o; T.welt.zu(); T.karte = null; const a = o.at || [o.x, o.y]; stell(T, o.karte || o.map || o.id, Math.floor(a[0]), Math.floor(a[1])); T.vor(1); };
const taten = (T, l) => { const k = T.welt.kontext(); k.zeuge = () => ({ id: 'gaeste-kellner' }); for (const [was, schwere] of l) K.wirke({ tat: { was, schwere } }, k); T.vor(1); };
const fest = (T, wen = T.welt.kontext().team, grund = 'Test') => { T.welt.zu(); T.welt.tun({ wirkung: k => K.wirke({ festnahme: { grund } }, { ...k, fuer: wen }) }); folge(T); laufe(T, 6); return T; };
const imVerhoer = (l = [['Golfwagen geklaut', 30]], x = {}) => { const T = neu(x); taten(T, l); return fest(T); };
const weiter = (T, wahl) => { if (T.welt.blatt?.wahl?.length === 1 && !wahl) T.welt.waehle(0); else waehle(T, wahl); if (T.welt.blatt && !texte(T).length) T.welt.weiter(); folge(T); laufe(T, 1); };

test('Phantombild: ab 40 hängt der Meistgesuchte an vier Orten, unter 15 nicht mehr; gezeichnet aus dem echten Gesicht, verzerrt, mit wachsender Nase', () => {
  const T = neu(); setze(T, 30); assert.ok(!M(T).bild); setze(T, 50, 'viktor'); T.vor(1); assert.equal(M(T).bild.wer, 'viktor');
  const P = [...REG.punkte.values()].filter(p => p.plakat); assert.equal(P.length, 4); assert.equal(new Set(P.map(p => punktFeld(p).karte + punktFeld(p).x)).size, 4);
  for (const p of P) { zu(T, p.id); assert.match(T.welt.blatt.text, /GESUCHT: Viktor.*Belohnung: \d+ Sats/); assert.equal(typeof T.welt.blatt.knoten.quelle.male, 'function'); assert.equal(T.welt.blatt.knoten.quelle.zeigt?.wer, 'viktor'); } T.welt.zu();
  const px = new Uint8ClampedArray(N * N * 4); for (let i = 0; i < N * N; i++) { const v = (i % N) * 8; px.set([v, v, v, 255], i * 4); }
  const a = verzerre(px, 0), b = verzerre(px, 3); assert.equal(a.length, N * HOCH * 4); assert.equal(a[3], 0, 'ausgeschnitten'); assert.ok(a[(20 * N + 16) * 4 + 3] === 255); assert.notDeepEqual(a, b, 'die Nase ändert das Bild');
  assert.ok([...Array(N * HOCH).keys()].filter(i => a[i * 4 + 3]).every(i => a[i * 4] !== a[i * 4 + 1]), 'falsche Farben'); assert.doesNotMatch(readFileSync(new URL('../../js/ibiza/fahndung/phantom.js', import.meta.url), 'utf8'), /toDataURL|localStorage/);
  setze(T, 5, 'viktor'); T.vor(1); assert.ok(!M(T).bild);
});

test('Am Plakat: abreißen senkt, dazumalen legt eine falsche Spur, Hildegard beschwert sich über die Nase, die Belohnung kostet einen Rüther', () => {
  const T = neu(); setze(T, 50, 'viktor'); T.vor(1); zu(T, f('bild-savina')); assert.ok(!texte(T).some(t => /Belohnung/.test(t)), 'nur an der Rezeption'); const v = wert(T, 'viktor'); waehle(T, 'Abreißen'); assert.ok(wert(T, 'viktor') < v && K.hat(S(T), f('steckbrief')));
  zu(T, f('bild-savina')); assert.match(T.welt.blatt.text, /Klebestreifen/); setze(T, 60, 'viktor');
  zu(T, f('bild-xtra')); waehle(T, 'Etwas dazumalen'); waehle(T, 'Schnurrbart'); assert.equal(M(T).bild.gemalt.was, 'bart'); assert.ok(S(T).zust[f('falsche-spur')] > T.welt.lage.ms + 100 * K.MIN_MS); T.vor(1); assert.ok(K.aktivVon(S(T), 'viktor').includes(f('falsche-spur')));
  T.vor(121); assert.ok(!M(T).bild?.gemalt, 'nach zwei Stunden ist es sauber'); setze(T, 60, 'viktor'); T.vor(1);
  zu(T, f('bild-rezeption')); const n = wert(T, 'viktor'); waehle(T, 'Hildegard: „So sieht keine Nase aus.“'); assert.equal(M(T).bild.nase, 1); assert.ok(wert(T, 'viktor') < n - 15); setze(T, 60, 'viktor');
  zu(T, f('bild-rezeption')); const sats = T.e.sats, k = T.welt.kontext(), hoehe = lohn(k, 'viktor'); waehle(T, 'Belohnung kassieren'); waehle(T, /Er steht hier. Viktor|Verraten, wo Viktor/); assert.equal(T.e.sats, sats + hoehe); assert.ok([M(T).haft, M(T).bank].some(h => h?.wen.includes('viktor')), 'Viktor ist gefasst'); assert.ok(M(T).merk.viktor, 'und merkt es sich');
  folge(T); zu(T, f('bild-rezeption')); assert.ok(!texte(T).some(t => /Belohnung/.test(t)), 'kein zweites Mal');
});

test('Gegenüberstellung: Viktor, Micha und Christian stehen in der Lobby (auch wer nicht dabei ist), der Rentner zeigt auf den Falschen, die Fahndung aller drei ändert sich', () => {
  const id = f('gegenueberstellung'), schicht = SCHICHTEN.find(x => x.id === 'fahndung');
  const auf = (x = {}) => { const T = neu({ team: ['christian', 'hildegard'], ...x }); setze(T, 50, 'christian'); for (const w of ['viktor', 'micha']) K.leibVon(S(T), w).werte.fahndung = 30; T.welt.tun({ wirkung: { loese: { [id]: 60 } } }); T.vor(1); zu(T, f('reihe')); return T; };
  assert.deepEqual(REG.ereignisse.get(id).tage, ['di', 'fr']);
  { const T = auf(); const c = { L: T.welt.lage, s: S(T), W: T.welt.figuren, karte: 'lobby-palace', u: T.v.st.units[0], v: T.v, view: {}, echt: 0 }; schicht.takt(c);
    for (const w of ['familie-viktor', 'familie-micha', 'gaeste-rentner', f('falco')]) { const p = figAn(T, w); assert.ok(p?.karte === 'lobby-palace' && Math.abs(p.x - 29.5) < 4 && Math.abs(p.y - 24) < 4, `${w} steht da`); }
    assert.ok(!F.figur(T.welt.figuren, 'familie-christian')?.lokal, 'Christian ist als Rüther da, nicht doppelt'); assert.equal(taeter(T.welt.kontext()), 'christian'); const wen = meint(T.welt.kontext()); assert.notEqual(wen, 'christian'); assert.ok(T.welt.blatt.text.includes(K.rufname(wen)), 'es ist vorher zu sehen');
    waehle(T, 'Abwarten, was er sagt'); assert.ok(wert(T, wen) > 50 && wert(T, 'christian') < 25 && wert(T, ['viktor', 'micha'].find(w => w !== wen)) < 20, `${['viktor', 'micha', 'christian'].map(w => wert(T, w))}`);
    assert.equal(S(T).merk[`familie-${wen}`].reiheAuf, 1); const N = F.figur(T.welt.figuren, `familie-${wen}`).def.nah.find(n => typeof n.wenn === 'function' && n.wenn(T.welt.kontext())); assert.ok(N, 'spricht es später an'); T.vor(1); schicht.takt(c); assert.ok(!F.figur(T.welt.figuren, 'familie-viktor').lokal, 'danach geht jeder seiner Wege'); assert.match((zu(T, f('reihe')), T.welt.blatt?.text || 'vorbei'), /vorbei/); }
  { const T = auf(); K.gib(S(T), 'familie-lesebrille', 1); zu(T, f('reihe')); waehle(T, 'Ihm eine Lesebrille geben'); assert.ok(wert(T, 'christian') > 50 && wert(T, 'viktor') === 0, 'mit Brille sieht er den Richtigen'); }
  { const T = auf(); assert.ok(texte(T).includes('Ihm eine Brille geben')); K.gib(S(T), 'zimmer-sonnenbrille', 1); zu(T, f('reihe')); waehle(T, 'Ihm eine Sonnenbrille aufsetzen'); assert.match(T.welt.blatt.text, /Palme/); assert.ok(wert(T, 'christian') < 25 && wert(T, 'viktor') < 16); }
  { const T = auf(); waehle(T, 'Hildegard gibt ihm einen Keks und flüstert einen Namen'); waehle(T, 'Micha'); assert.ok(wert(T, 'micha') > 50 && wert(T, 'viktor') < 16); }
  { const T = auf({ team: ['christian', 'ramona'] }), sats = T.e.sats; waehle(T, /Einen Keks von der Rezeption/); assert.equal(T.e.sats, sats - 40); waehle(T, 'Viktor'); assert.ok(wert(T, 'viktor') > 50); }
  { const T = auf(); K.gib(S(T), 'zimmer-strohhut', 1); zu(T, f('reihe')); waehle(T, 'Einem der drei einen Hut aufsetzen'); waehle(T, 'Viktor'); assert.ok(wert(T, 'viktor') > 50); }
  { const T = neu(); T.welt.sprich(f('falco')); waehle(T, '„Machen Sie doch eine Gegenüberstellung.“'); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes(id), 'auf Wunsch sofort'); }
});

test('Gefasst: Es geht ins Vernehmungszimmer, Diebesgut ist weg, sonst nichts, und vorgelesen wird die wirkliche Akte', () => {
  const T = neu(); K.gib(S(T), f('weste'), 1); K.gib(S(T), 'dosenbier', 2); taten(T, [['Golfwagen geklaut', 30], ['Kiesmandala betreten', 5]]);
  let sah = null; REG.pakete.set('zz-test', { id: 'zz-test', on: { gefasst: k => { sah = K.hat(k.s, f('weste')); } } }); fest(T); REG.pakete.delete('zz-test'); assert.equal(sah, 1, 'andere Pakete sehen in on.gefasst noch, was man dabeihatte'); assert.match(JSON.stringify(S(T).buch), /Beschlagnahmt: Weste/);
  assert.equal(T.karte, 'personal'); assert.equal(M(T).haft.schritt, 'verhoer'); assert.equal(S(T).flags['fahndung-haft'], M(T).haft.wen.join(',')); assert.ok(!K.hat(S(T), f('weste')) && K.hat(S(T), 'dosenbier') === 2);
  assert.match(T.welt.blatt.text, /Golfwagen geklaut.*Kiesmandala betreten/s); assert.ok(K.aktivVon(S(T), 'christian').includes(f('gewahrsam')));
  T.vor(3); assert.equal(T.welt.jagd, null, 'im Verhör jagt keiner');
});

test('Zwei werden getrennt befragt: Die Strafe hängt an beiden; wer verpfiffen wurde, merkt es sich und spricht es später an; Charakter und Vergangenheit entscheiden', () => {
  const T0 = neu(), k0 = T0.welt.kontext(); assert.ok(pRedet(k0, 'hildegard', 'christian') < pRedet(k0, 'viktor', 'christian')); const vorher = pRedet(k0, 'viktor', 'christian'); M(T0).merk.viktor = { von: 'christian', tag: 0, n: 1, gesagt: true }; assert.ok(pRedet(k0, 'viktor', 'christian') > vorher + 0.3); delete M(T0).merk.viktor; S(T0).ruf.familie = 50; assert.ok(pRedet(k0, 'viktor', 'christian') < vorher);
  const lauf = (rng, wahl) => { let r = () => 0.5; const T = imVerhoer([['Golfwagen geklaut', 60]], { team: ['christian', 'viktor'], rng: () => r() }); r = rng; waehle(T, wahl); return { T, p: { ...M(T).haft.punkte }, last: M(T).haft.last }; };
  const still = lauf(() => 0.99, 'Schweigen'), verraten = lauf(() => 0, 'Schweigen'), petze = lauf(() => 0.99, '„Es war Viktor.“'), beide = lauf(() => 0, '„Es war Viktor.“'), allein = lauf(() => 0, '„Ich war das alles allein.“');
  assert.deepEqual(still.p, { christian: still.last * 0.5, viktor: still.last * 0.5 }); assert.deepEqual(verraten.p, { christian: verraten.last * 1.3, viktor: 0 }); assert.deepEqual(petze.p, { christian: 0, viktor: petze.last * 1.3 }); assert.deepEqual(beide.p, { christian: beide.last * 0.8, viktor: beide.last * 0.8 }); assert.equal(allein.p.viktor, 0);
  assert.match(verraten.T.welt.blatt.text, /Viktor hat die Rechtslage dargelegt/); assert.equal(petze.T.welt.stand.pakete.fahndung.merk.viktor.von, 'christian');
  const T = petze.T; waehle(T, /Kaution hinterlegen/); folge(T); T.welt.zu(); T.vor(5); assert.ok(!T.welt.blatt, 'nicht sofort'); for (let i = 0; i < 40 && !T.welt.blatt; i++) { T.vor(5); laufe(T, 0.5); } assert.match(T.welt.blatt?.text || '', /Du hast mich belastet/); waehle(T, 'Es tut mir leid.'); assert.ok(!M(T).merk.viktor, 'vergeben');
});

test('Ein Einzelner: Die Beamtin blufft; durchschaut kostet es fast nichts, sonst mehr', () => {
  for (const [r, mal] of [[0, 0.3], [0.99, 1.2]]) { const T = imVerhoer([['Golfwagen geklaut', 40]], { team: ['viktor'], rng: () => r }); assert.match(T.welt.blatt.text, /Komplize hat schon alles erzählt/); waehle(T, '„Welcher Komplize?“'); assert.equal(M(T).haft.punkte.viktor, M(T).haft.last * mal); }
});

test('Strafen nach Schwere: Ermahnung, Kaution mit Rückgabe, Sozialstunden mit Fortschritt, Absitzen mit Möglichkeiten; danach ist die Akte abgegolten', () => {
  const E = imVerhoer([['Laut gelacht', 4]], { team: ['viktor'] }); waehle(E, 'Alles zugeben'); assert.deepEqual(texte(E), ['Verstanden.']); weiter(E); assert.ok(!M(E).haft && !S(E).flags['fahndung-haft'] && wert(E, 'viktor') <= 8); assert.equal(E.karte, 'lobby-palace');
  const K1 = imVerhoer([['Golfwagen geklaut', 60]], { team: ['viktor'] }); waehle(K1, 'Schweigen'); const s = K1.e.sats, n = M(K1).haft.punkte.viktor; weiter(K1, /Kaution hinterlegen/); assert.equal(K1.e.sats, s - kautionFuer(n)); assert.ok(K.aktivVon(S(K1), 'viktor').includes(f('kaution')) || (K1.vor(1), K.aktivVon(S(K1), 'viktor').includes(f('kaution')))); naechsterTag(K1); assert.equal(K1.e.sats, s, 'am Morgen zurück');
  const K2 = imVerhoer([['Golfwagen geklaut', 60]], { team: ['viktor'] }); waehle(K2, 'Schweigen'); const s2 = K2.e.sats; weiter(K2, /Kaution hinterlegen/); taten(K2, [['Schon wieder', 5]]); assert.ok(!M(K2).kaution); naechsterTag(K2); assert.ok(K2.e.sats < s2, 'aufgefallen: weg');
  const A = imVerhoer([['Golfwagen geklaut', 60]], { team: ['viktor'] }); waehle(A, 'Schweigen'); A.e.sats = 10; const pleite = imVerhoer([['Golfwagen geklaut', 60]], { team: ['viktor'], sats: 10 }); waehle(pleite, 'Schweigen'); assert.ok(texte(pleite).some(t => /so viel ist nicht da/.test(t)));
  waehle(A, /^Sozialstunden \(\d\)/); folge(A); T_sozial(A);
  const B = imVerhoer([['Golfwagen geklaut', 60]], { team: ['viktor', 'hildegard'] }); waehle(B, 'Schweigen'); weiter(B, /^Absitzen/); const r = M(B).haft.runden; assert.ok(r >= 2 && texte(B).length >= 4, texte(B).join('|')); weiter(B, 'Dösen'); assert.equal(M(B).haft.runden, r - 1); if (M(B).haft) weiter(B, 'Hildegard verteilt Kekse (kürzt ab)'); while (M(B).haft) weiter(B, /Engländer|Bilder|Dösen/); assert.equal(B.karte, 'lobby-palace');
});
function T_sozial(T) {
  const z = M(T).sozial; assert.ok(z.n >= 2); const ganz = z.n;
  for (let i = 0; i < ganz; i++) {
    T.vor(1); const G = REG.pakete.get('fahndung').gehoert(T.welt.kontext()).find(x => x.id === f('sozial')); assert.match(G.text, new RegExp(`Sozialstunde ${i + 1} von ${ganz}`));
    const P = [...REG.punkte.values()].filter(p => p.id.startsWith(f('dienst-')) && K.gilt(p.wenn, T.welt.kontext())); assert.equal(P.length, 1, 'genau die nächste Station ist zu sehen'); zu(T, P[0].id); assert.ok(T.welt.akt, 'die Arbeit läuft mit Fortschritt'); for (let j = 0; j < 60 && T.welt.akt; j++) laufe(T, 0.5); T.welt.zu();
  }
  assert.ok(!M(T).sozial && wert(T, 'viktor') === 0, 'geschafft: Fahndung auf null');
}

test('Geschwänzte Sozialstunden stehen am nächsten Morgen in der Akte; freiwillig melden senkt die Fahndung', () => {
  const T = neu({ team: ['viktor'] }); setze(T, 30); T.welt.sprich(f('falco')); waehle(T, 'Sich freiwillig zu Sozialstunden melden (2)'); assert.equal(M(T).sozial.n, 2); assert.ok(wert(T, 'viktor') <= 20.1); T.welt.zu(); naechsterTag(T); assert.ok(!M(T).sozial && S(T).akte.at(-1).was === 'Sozialstunden geschwänzt' && wert(T, 'viktor') > 25);
});

test('Flucht: zur Toilette, in die Wäscherei, in den Wagen; draußen ist man frei, aber gesucht; wer trödelt, wird gejagt', () => {
  const los = () => { const T = imVerhoer([['Golfwagen geklaut', 60]], { team: ['viktor'] }); waehle(T, 'Schweigen'); waehle(T, '„Darf ich mal zur Toilette?“'); T.welt.zu(); assert.equal(M(T).haft.schritt, 'flucht'); T.vor(1); return T; };
  const T = los(); assert.ok(REG.pakete.get('fahndung').gehoert(T.welt.kontext()).some(x => /Wäschewagen/.test(x.text)), 'der Weg steht unter „Man hört“'); zu(T, f('fluchtwagen')); folge(T);
  if (!REG.fahrzeuge.has('fahrt-waeschewagen')) { assert.equal(T.karte, 'wing-3000'); assert.ok(!M(T).haft && S(T).zaehler[f('geflohen')] === 1 && wert(T, 'viktor') >= 25 && S(T).akte.at(-1).was === 'Aus der Vernehmung entwischt'); }
  else { assert.equal(S(T).in, 'fahrt-waeschewagen', 'mit dem Paket fahrt rollt man selbst'); assert.equal(M(T).haft.schritt, 'flucht'); stell(T, 'lobby-palace', 27, 26); T.vor(1); assert.ok(!M(T).haft && S(T).zaehler[f('geflohen')] === 1, 'in der Lobby ist man draußen'); }
  const L = los(); for (let i = 0; i < 20 && !L.welt.jagd; i++) { L.vor(1); L.welt.zu(); } assert.ok(L.welt.jagd, 'nach gut einer Minute sucht sie'); laufe(L, 40); assert.ok(L.welt.jagd || M(L).haft?.schritt === 'urteil' || !M(L).haft);
  const H = los(); stell(H, 'lobby-palace', 27, 26); H.vor(1); assert.ok(!M(H).haft && S(H).zaehler[f('geflohen')] === 1, 'zu Fuß hinaus geht auch');
});

test('Wer nicht gefasst wurde, darf mit hinein und die anderen herausholen', () => {
  const T = neu({ rng: () => 0 }); taten(T, [['Golfwagen geklaut', 60]]); fest(T, ['viktor']); assert.deepEqual(M(T).haft.wen, ['viktor']); waehle(T, 'Schweigen'); waehle(T, /lenkt sie ab, alle anderen hinaus/); folge(T); assert.ok(!M(T).haft && S(T).zaehler[f('befreit')] === 1); assert.equal(T.karte, 'lobby-palace');
});

test('Wer gefasst wird, während man andere steuert, wartet auf der Bank: freikaufen, ablenken oder warten; nie länger als zwei echte Minuten', () => {
  const bank = () => { const T = neu(); REG.pakete.get('fahndung').on.gefasst({ ...T.welt.kontext(), team: ['christian', 'hildegard'], fuer: ['viktor'] }, { wen: ['viktor'], grund: 'Test' }); assert.deepEqual(M(T).bank.wen, ['viktor']); assert.ok(M(T).bank.bis - T.welt.lage.ms <= 24 * K.MIN_MS && 24 * K.MIN_MS <= 120_000); return T; };
  const drei = r => { // Christian und Hildegard sind unterwegs, Viktor wird allein gefasst
    const T = frisch({ rng: () => r }), W = T.welt; T.zeig = (k, a, b) => { T.v?.ebene?.verlaesst(); T.v = T.view(k, a, b, 3); T.karte = k; }; T.zeig('out', 60, 60); W.stelle({ zeit: '11:00', tag: 'mi' }); setze(T, 50, 'viktor'); W.waehleWer(2); W.waehleWer(1); W.zu();
    W.tun({ wirkung: k => K.wirke({ festnahme: { grund: 'Test' } }, { ...k, fuer: ['viktor'] }) }); laufe(T, 1); const V = W.trupps.find(t => t.ids.includes(2)); assert.ok(V.fort && !W.ich.ids.includes(2), 'sitzt auf der Bank'); W.zu();
    W.waehleWer(2); assert.match(W.blatt.text, /Viktor sitzt auf der Bank im Security-Büro/); waehle(T, 'Hingehen'); assert.equal(W.reise?.ort || W.reise?.ziel, 'personal.security'); assert.equal(K.zugang('personal.security', W.kontext()).ok, true, 'Besuch darf hinein');
    T.zeig('personal', 20, 14); laufe(T, 1); const q = T.v.st.units[2]; assert.ok(q.x > 40, 'dort sitzt er'); for (const i of [0, 1]) { T.v.st.units[i].x = q.x - 1.4; T.v.st.units[i].y = q.y; } W.zu(); laufe(T, 1); assert.match(W.blatt?.text || '', /Gehört das Ihnen/); return T;
  };
  const A = drei(0.4), sats = A.e.sats; waehle(A, /^Kaution hinterlegen/); A.welt.zu(); laufe(A, 1); assert.ok(A.e.sats < sats && !M(A).bank && !A.welt.trupps.some(t => t.fort) && wert(A, 'viktor') <= 8, 'freigekauft');
  const B = drei(0); waehle(B, 'Ablenken und mitnehmen'); B.welt.zu(); laufe(B, 1); assert.ok(!M(B).bank && S(B).zaehler[f('befreit')] === 1 && S(B).akte.at(-1).was === 'Gefangene befreit');
  const C = drei(0.4); waehle(C, 'Hildegard: „Ich regel das.“'); C.welt.zu(); laufe(C, 1); assert.ok(!M(C).bank && !S(C).flags['fahndung-haft']);
  const T = bank(); assert.equal(S(T).flags['fahndung-haft'], 'viktor'); T.vor(30); T.vor(1); assert.ok(!M(T).bank && !S(T).flags['fahndung-haft'], 'von selbst vorbei');
});

test('Der ganze Weg: Taten, Fahndung, Plakat, Jagd, gefasst, Verhör zu zweit, Sozialstunden, Akte zu, Plakat weg', () => {
  const T = neu({ team: ['viktor', 'christian'] }), eine = T.view; T.view = (a, b, c) => eine(a, b, c, 2); T.karte = null; stell(T, 'out', 60, 60); taten(T, [['Golfwagen geklaut', 30], ['Rosa Flamingo entführt', 25]]); T.vor(1); assert.equal(M(T).bild.wer, 'viktor');
  const tor = figAn(T, 'gaeste-security-tor'); stell(T, 'lobby-palace', 27, 32); assert.ok(tor); for (let i = 0; i < 40 && !T.welt.jagd && !M(T).haft; i++) laufe(T, 0.25); assert.ok(T.welt.jagd, 'die Security rennt'); assert.match(T.welt.hud().jagd ? 'ja' : '', /ja/); laufe(T, 15); assert.equal(S(T).zaehler.gefasst, 1); folge(T); laufe(T, 6);
  assert.match(T.welt.blatt.text, /Rosa Flamingo entführt.*Christian sitzt nebenan/s); waehle(T, 'Schweigen'); waehle(T, /^Sozialstunden/); folge(T); assert.equal(T.karte, 'lobby-palace'); T.vor(21); setze(T, 20, 'viktor'); neben_tor(T); assert.equal(T.welt.jagd, null, 'wer arbeitet, wird nicht gejagt'); T_sozial(T); T.vor(1); assert.ok(!M(T).bild, 'das Plakat ist abgehängt'); assert.ok(S(T).buch.some(b => /Sozialstunden geleistet/.test(b.text)));
});
function neben_tor(T) { stell(T, 'lobby-palace', 27, 32); laufe(T, 3); T.welt.zu(); }
