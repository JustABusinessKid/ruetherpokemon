// Ibiza-Welt, Paket „fahrt“: Tretboot kapern (und bezahlen), Schwimmen (nass, Kamera, Viktor, Pegel, Rettung, Pool-Insel), Roller und Wäschewagen
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { schuld } from '../../js/ibiza/fahrt/meer.js';
import { gefahr, STUFEN } from '../../js/ibiza/fahrt/beiseite.js';
import { ZIELE } from '../../js/ibiza/fahrt/rollen.js';
import { testWelt, ohneZufall, fakeG } from './hilfe.mjs';
ohneZufall();
const S = T => T.welt.stand, M = T => S(T).pakete.fahrt, N = T => T.welt.figuren.N.G, W = (T, id) => K.leibVon(S(T), id).werte;
const geh = (T, x, y) => { for (const u of T.v.st.units) { u.x = x + 0.5; u.y = y + 0.5; } T.e.t += 16; T.welt.takt(16); };
const nimm = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `Option ${re} fehlt: ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); };
function los({ team = ['christian', 'hildegard'], zeit = '11:00', at = [107, 190], rng = () => 0.1, karte = 'out', wetter = 'schoen' } = {}) { stelle({ versatz: 0 }); const T = testWelt({ team, rng, wetter }); T.v = T.view(karte, at[0] + 0.5, at[1] + 0.5, team.length); T.welt.stelle({ zeit, tag: 'di', wetter, neu: true }); T.welt.takt(16); T.welt.zu(); return T; }
const still = T => { T.welt.tun({ wirkung: { jagd: false } }); T.welt.zu(); };

test('Tretboot kapern: Insassen bleiben an Bord und tauen auf, Pepe ruft, es ist eine Tat mit Schuld', () => {
  const T = los(); T.welt.punkt('fzg:fahrt-tretboot'); nimm(T, /Rutschen Sie mal/); assert.equal(S(T).in, 'fahrt-tretboot'); assert.equal(S(T).akte.at(-1).schwere, 20); assert.equal(schuld(T.welt.kontext()), 250); assert.ok(T.v.st.walk.has('W'));
  still(T); geh(T, 107, 198); const vorher = T.e.gesagt.length; for (let i = 0; i < 14; i++) T.vor(1); const t = T.e.gesagt.slice(vorher).join(' '); assert.match(t, /Bernd, tu was/); assert.match(t, /Schneller! Die holen auf/); assert.equal(S(T).merk['fahrt-paar'].froh, 1);
  T.welt.punkt('fzg:fahrt-tretboot'); assert.match(T.welt.blatt.text, /Jutta steuert/); nimm(T, /An Land/); T.welt.takt(16); assert.equal(S(T).in, null); assert.equal(S(T).fzg['fahrt-tretboot'], undefined, 'Jutta und Bernd fahren es zurück'); assert.ok(N(T).out.frei(Math.floor(T.v.u.x), Math.floor(T.v.u.y)));
});
test('Am nächsten Tag will Pepe Geld: zahlen, handeln, leugnen oder schrubben; Jutta und Bernd wollen noch einmal', () => {
  const gestern = (x = {}) => { const T = los(x); T.welt.punkt('fzg:fahrt-tretboot'); nimm(T, /Rutschen Sie mal/); still(T); S(T).merk['fahrt-paar'].froh = 1; T.welt.steigAus(); T.welt.stelle({ zeit: '11:00', tag: 'mi' }); T.vor(1); T.welt.zu(); return T; };
  const A = gestern(); A.welt.sprich('strand-verleiher'); const vor = A.e.sats; nimm(A, /bezahlen \(250 Sats\)/); assert.equal(A.e.sats, vor - 250); assert.equal(schuld(A.welt.kontext()), 0); A.welt.zu(); A.welt.sprich('strand-verleiher'); assert.ok(!A.welt.blatt.wahl.some(o => /bezahlen/.test(o.text)));
  const B = gestern(); B.welt.sprich('strand-verleiher'); nimm(B, /über den Preis/i); assert.equal(schuld(B.welt.kontext()), 125); B.welt.zu(); B.welt.sprich('strand-verleiher'); nimm(B, /schrubben/); assert.equal(schuld(B.welt.kontext()), 0);
  const C = gestern(); C.e.sats = 0; C.welt.sprich('strand-verleiher'); assert.ok(!C.welt.blatt.wahl.some(o => /bezahlen/.test(o.text))); nimm(C, /nicht da/); assert.match(C.welt.blatt.text, /Schwamm/); C.welt.zu();
  C.welt.stelle({ zeit: '11:00', tag: 'fr' }); C.vor(1); assert.ok(schuld(C.welt.kontext()) >= 300); geh(C, 101, 188); C.welt.punkt('fahrt-aushang'); assert.match(C.welt.blatt.text, /Gesucht: Familie/); C.welt.zu(); C.welt.sprich('fahrt-paar'); assert.match(C.welt.blatt.text, /Entführung/);
});
test('Schwimmen: Kleidung wird nass (Badesachen weniger), Viktor leidet, mit Nudel weniger; vom Beckenrand hinein und drüben heraus', () => {
  const T = los({ team: ['christian', 'viktor'], at: [75, 122] }); const l0 = S(T).werte.laune; T.welt.punkt('fahrt-rein-ovalada'); nimm(T, /Hineinspringen/); assert.equal(S(T).in, 'fahrt-schwimmen'); assert.ok(N(T).out.wasser(Math.floor(T.v.u.x), Math.floor(T.v.u.y))); assert.equal(W(T, 'christian').nass, 100); assert.ok(S(T).werte.laune < l0);
  assert.ok(T.v.ebene.haltung(T.v.st.units[0]).nass); geh(T, 87, 122); assert.ok(T.welt.steigAus()); assert.equal(S(T).in, null); assert.ok(T.v.u.x > 86, 'die Abkürzung führt auf die andere Seite');
  const B = los({ team: ['viktor'], at: [75, 122] }); K.gib(S(B), 'zimmer-badehose', 1); K.als(S(B), 'viktor', () => K.trage(S(B), 'zimmer-badehose')); B.welt.punkt('fahrt-rein-ovalada'); nimm(B, /Schwimmnudel/); B.welt.zu(); const l1 = S(B).werte.laune; B.welt.punkt('fahrt-rein-ovalada'); nimm(B, /Hineinspringen/); assert.ok(W(B, 'viktor').nass <= 60); assert.ok(S(B).werte.laune >= l1);
});
test('Kamera in der Tasche: wird nass, geht aber nie verloren (Reis oder eine Nacht); im Gefrierbeutel bleibt sie trocken', () => {
  const rein = T => { geh(T, 75, 122); T.welt.punkt('fahrt-rein-ovalada'); nimm(T, /Hineinspringen/); T.welt.steigAus(); T.welt.zu(); }, KAM = 'entdecken-kamera';
  const A = los({ at: [75, 122] }); K.gib(S(A), KAM, 1); rein(A); assert.equal(K.hat(S(A), KAM), 0); assert.equal(K.hat(S(A), 'fahrt-nasses-geraet'), 1); rein(A); assert.equal(K.hat(S(A), 'fahrt-nasses-geraet'), 1);
  assert.deepEqual(K.cleanStand(JSON.parse(JSON.stringify(S(A)))).pakete.fahrt.nass, M(A).nass); A.v = A.view('la-sal', 19, 5, 2); A.welt.punkt('fahrt-reis'); nimm(A, /in den Reis/); assert.equal(K.hat(S(A), KAM), 1); assert.equal(K.hat(S(A), 'fahrt-nasses-geraet'), 0);
  const B = los({ at: [75, 122] }); K.gib(S(B), KAM, 1); rein(B); B.welt.stelle({ zeit: '09:00', tag: 'mi' }); B.vor(1); assert.equal(K.hat(S(B), KAM), 1); B.v = B.view('la-sal', 19, 5, 2); B.welt.punkt('fahrt-reis'); nimm(B, /Gefrierbeutel/); B.welt.zu(); B.v = B.view('out', 75, 122, 2); rein(B); assert.equal(K.hat(S(B), KAM), 1);
});
test('Pegel und Meer: Betrunkene werden herausgeholt, voll geht es nicht, zu weit draußen kommt der Retter; nachts im Pool ist es eine Tat', () => {
  const B = los({ at: [75, 122] }); for (const w of ['christian', 'hildegard']) W(B, w).pegel = 72; B.vor(1); B.welt.zu(); B.welt.punkt('fahrt-rein-ovalada'); nimm(B, /Hineinspringen/); for (let i = 0; i < 4; i++) B.vor(1); assert.equal(S(B).in, null); assert.equal(S(B).zaehler['fahrt-gerettet'], 1);
  const V = los({ at: [75, 122] }); for (const w of ['christian', 'hildegard']) W(V, w).pegel = 95; V.vor(1); V.welt.zu(); V.welt.punkt('fahrt-rein-ovalada'); const o = V.welt.blatt.wahl.find(x => /Hineinspringen/.test(x.text)); assert.ok(o.aus && /Pegel/.test(o.grund));
  const R = los({ at: [84, 191] }); R.welt.punkt('fahrt-rein-meer'); nimm(R, /Hineinspringen/); geh(R, 84, 210); for (let i = 0; i < 11; i++) R.vor(1); assert.equal(S(R).in, null); assert.ok(R.v.u.y < 192); assert.equal(S(R).akte.length, 0, 'Baden im Meer ist keine Tat');
  const N0 = los({ at: [75, 122], zeit: '22:30' }); N0.welt.punkt('fahrt-rein-ovalada'); nimm(N0, /Hineinspringen/); assert.match(S(N0).akte.at(-1).was, /Nachts/);
});
test('Pool-Insel: offiziell mit der Fähre, dämlich geschwommen, in der Jagd ein Versteck', () => {
  const T = los({ at: [75, 124] }); T.welt.punkt('fahrt-insel'); nimm(T, /Offiziell/); assert.equal(T.e.sats, 4960); T.welt.zu(); assert.ok(!S(T).alben['fahrt-wege']); T.welt.punkt('fahrt-rein-ovalada'); nimm(T, /Hineinspringen/); geh(T, 82, 124); T.welt.punkt('fahrt-insel'); assert.match(T.welt.blatt.text, /seit Dienstag/); assert.ok(S(T).alben['fahrt-wege']['fahrt-w-insel'] != null);
  T.welt.zu(); T.welt.punkt('fahrt-insel'); assert.match(T.welt.blatt.text, /Nachbarn/); T.welt.zu(); T.welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); T.welt.punkt('fahrt-insel'); nimm(T, /Hinter der Palme/); assert.ok(K.aktivVon(S(T), 'christian').includes('versteckt') || S(T).zust.versteckt);
});
test('Roller: offiziell mit Helm und Pfand, genommen mit Tat und Nachforderung', () => {
  const T = los({ at: [95, 63] }); T.welt.punkt('fzg:fahrt-roller'); nimm(T, /Bei Fina leihen/); assert.equal(S(T).in, 'fahrt-roller'); assert.equal(T.e.sats, 4940); assert.equal(S(T).akte.length, 0); assert.ok(Object.values(K.leibVon(S(T), 'christian').an).includes('fahrt-helm') || Object.values(K.leibVon(S(T), 'hildegard').an).includes('fahrt-helm')); T.welt.zu(); geh(T, 95, 63); T.welt.punkt('fzg:fahrt-roller'); nimm(T, /Zurückgeben/); T.welt.takt(16); assert.equal(S(T).in, null); assert.equal(T.e.sats, 4960);
  const D = los({ at: [95, 63] }); D.welt.punkt('fzg:fahrt-roller'); nimm(D, /Haargummi/); assert.equal(S(D).akte.at(-1).was, 'Roller genommen'); still(D); D.welt.tun({ wirkung: { steig: false } }); D.welt.stelle({ zeit: '10:00', tag: 'mi' }); D.vor(1); D.welt.sprich('fahrt-fina'); assert.match(D.welt.blatt.text, /Haargummi/); nimm(D, /Leihgebühr/); D.welt.zu(); D.welt.sprich('fahrt-fina'); assert.doesNotMatch(D.welt.blatt.text, /falschen Ende/);
});
test('Roller stürzt auf Stufen, am Becken, bei Regen und im Sand, sonst nicht; der Helm halbiert es und spart das Pflaster', () => {
  const T = los({ at: [95, 63], rng: () => 0.2 }), G = N(T).out, L = T.welt.lage; for (const [r] of STUFEN) assert.equal(gefahr(G, r[0] + 0.5, r[1] + 0.5, L)[0], 0.3); assert.match(gefahr(G, 75.5, 122.5, L)[1], /Becken/); assert.equal(gefahr(G, 95.5, 63.5, L), null); assert.match(gefahr(G, 84.5, 185.5, L)[1], /Sand/);
  const fahr = (T, x, y) => { geh(T, x, y); for (let i = 0; i < 12 && S(T).in; i++) { for (const u of T.v.st.units) u.x += 0.4; T.e.t += 200; T.welt.takt(200); } };
  T.welt.tun({ wirkung: { steig: 'fahrt-roller' } }); fahr(T, 95, 63); assert.equal(S(T).in, 'fahrt-roller', 'auf trockenem Weg'); fahr(T, STUFEN[2][0][0], STUFEN[2][0][1] + 2); assert.equal(S(T).in, null); assert.ok(S(T).zust['fahrt-pflaster']); assert.equal(S(T).zaehler['fahrt-sturz'], 1);
  const H = los({ at: [95, 63], rng: () => 0.2 }); K.gib(S(H), 'fahrt-helm', 2); for (const w of ['christian', 'hildegard']) K.als(S(H), w, () => K.trage(S(H), 'fahrt-helm')); H.welt.tun({ wirkung: { steig: 'fahrt-roller' } }); fahr(H, STUFEN[2][0][0], STUFEN[2][0][1] + 2); assert.equal(S(H).in, 'fahrt-roller', 'mit Helm reicht 0,2 nicht zum Sturz');
});
test('Wäschewagen: Man gilt als versteckt, rollt langsam, bleibt es über Minuten und durch Türen; beim Aussteigen ist es vorbei', () => {
  const T = los({ karte: 'personal', at: [17, 6], zeit: '13:20', rng: () => 0.9 }); const st = K.REG.fahrzeuge.get('fahrt-waeschewagen'); assert.ok(st.tempo < 0.7 && st.verdeckt); T.welt.punkt('fzg:fahrt-waeschewagen'); nimm(T, /Hineinsetzen/); assert.equal(S(T).in, 'fahrt-waeschewagen'); T.welt.zu();
  const ver = () => ['christian', 'hildegard'].every(w => K.aktivVon(S(T), w).includes('versteckt')); T.vor(1); assert.ok(ver()); assert.equal(T.welt.kontext().zeuge(8), null, 'keiner sieht einen'); T.v.st.units[0].path = [{ x: 18, y: 6 }]; for (let i = 0; i < 40; i++) T.vor(1); assert.ok(ver(), 'auch beim Rollen'); assert.equal(S(T).in, 'fahrt-waeschewagen');
  T.v.ebene.male('oben', fakeG(), { x0: 10, y0: 0, x1: 30, y1: 14 }, 0); T.v = T.view('out', 67, 44, 2); assert.equal(S(T).in, 'fahrt-waeschewagen', 'rollt mit hinaus'); T.vor(1); assert.ok(ver()); T.welt.punkt('fzg:fahrt-waeschewagen'); nimm(T, /Aussteigen/); T.vor(1); assert.equal(S(T).in, null); assert.ok(!ver());
});
test('Wäschewagen: Montse schiebt, wohin man sie bittet und wohin sie will; hebt jemand den Deckel, hilft Stillhalten oder nur noch Rennen', () => {
  for (const z of ZIELE.filter(x => x.id !== 'waescherei')) { const T = los({ karte: 'personal', at: [17, 6], zeit: '10:00' }); T.welt.sprich('entdecken-montse'); nimm(T, /Schieben Sie uns/); nimm(T, new RegExp(z.name)); if (z.karte !== 'personal') { assert.equal(T.e.versetzt.at(-1).karte, z.karte); T.v = T.view(z.karte, 5, 5, 2); } assert.equal(S(T).in, 'fahrt-waeschewagen', z.id); assert.ok(Math.hypot(T.v.u.x - z.at[0], T.v.u.y - z.at[1]) < 3, z.id); T.vor(1); assert.ok(K.aktivVon(S(T), 'christian').includes('versteckt')); }
  const M1 = los({ karte: 'personal', at: [17, 6], zeit: '10:00', rng: () => 0.05 }); M1.welt.tun({ wirkung: { steig: 'fahrt-waeschewagen' } }); const f = M1.welt.figuren.figs.find(x => x.def.id === 'entdecken-montse'); assert.ok(f); const p = M1.welt.kontext().nahe(['personal'], 40); assert.ok(p); const st = F.stand(M1.welt.figuren, f, M1.welt.lage); geh(M1, Math.floor(st.x), Math.floor(st.y) + 1); M1.vor(1); assert.equal(S(M1).zaehler['fahrt-geschoben'], 1, 'sie schiebt von selbst');
  const D = los({ karte: 'personal', at: [17, 6], zeit: '13:20', rng: () => 0.1 }); D.welt.tun({ wirkung: { steig: 'fahrt-waeschewagen' } }); K.installPaket({ id: 'fd', figuren: [{ id: 'fd-wache', name: 'Wache', look: {}, tags: ['personal'], tag: [{ von: '05:30', ort: 'personal.waescherei', platz: 'personal' }] }] });
  const E = los({ karte: 'personal', at: [17, 6], zeit: '13:20', rng: () => 0.1 }); E.welt.tun({ wirkung: { steig: 'fahrt-waeschewagen' } }); const w0 = F.stand(E.welt.figuren, E.welt.figuren.figs.find(x => x.def.id === 'fd-wache'), E.welt.lage); geh(E, Math.floor(w0.x) + 1, Math.floor(w0.y)); E.vor(1); assert.match(E.welt.blatt?.name || '', /hebt ein Laken an/); nimm(E, /Stillhalten/); assert.equal(S(E).in, 'fahrt-waeschewagen');
  E.welt.zu(); for (let i = 0; i < 3 && !/hebt/.test(E.welt.blatt?.name || ''); i++) E.vor(1); nimm(E, /rennen/); assert.equal(S(E).in, null); assert.ok(E.welt.jagd); assert.equal(S(E).akte.at(-1).schwere, 10);
});
