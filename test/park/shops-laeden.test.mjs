// Park-Welt, Paket „shops“: vier Läden, Bote, Andenken in der Suite, Fotodruck, Grabungskiste, Postkarten
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { testWelt, kleide, KARTEN, ORTE } from './hilfe.mjs';
import { REG, karte, serviere, zugang, stellen, wirke, cleanStand, hat } from '../../js/ibiza/kern.js';
import { gitter, naheFrei } from '../../js/ibiza/figuren.js';
import { summe } from '../../js/park/kueche/zettel.js';
import { cleanShops, stand } from '../../js/park/shops/stand.js';
import { STAENDE, aufDemBild } from '../../js/park/shops/foto.js';
import { PLATZ } from '../../js/park/shops/suite.js';
import { planEbenen, KREUZE } from '../../js/park/shops/index.js';
import { stand as kueche } from '../../js/park/kueche/zettel.js';
import { nutze } from '../../js/ibiza/kleider.js';
import { kuerzeste } from '../../js/park/shops/laeden.js';

const LAEDEN = ['mechanikerladen', 'schiffskammer', 'tempelwaechter', 'arktisstation'].map(l => `shops-${l}`);
const welt = (zeit = '12:00', x) => { const T = testWelt(x); T.welt.stelle({ zeit }); T.view(); T.vor(1); return T; };
const kaufe = (T, id, ding) => { const r = serviere(id, `shops-${ding}-kauf`, T.welt.kontext()); assert.ok(r.ok, `${ding}: ${r.grund}`); };
const oeffne = (T, id) => { T.welt.zu(); const p = REG.punkte.get(id), [x, y] = p.at || stellen(p.ort, p.platz, p.was)[p.i ?? 0], m = p.karte || ORTE[p.ort].map, [a, b] = naheFrei(gitter(KARTEN[m]), Math.floor(x), Math.floor(y)); T.view(m, a, b); T.welt.punkt(id); assert.ok(T.welt.blatt, id); return T.welt.blatt; };
const waehl = (T, text) => { const b = T.welt.blatt, i = b.wahl.findIndex(w => w.text.includes(text)); assert.ok(i >= 0, `„${text}“ in: ${b.wahl.map(w => w.text).join(' | ')}`); T.welt.waehle(i); return T.welt.blatt; };
const satz = b => b.text ?? b.knoten?.sagt;

test('Vier Läden: je mindestens acht Waren, zwei Leute dahinter, 9 bis 20 Uhr, alles auf dem Zettel', () => {
  const T = welt('08:00', { sats: 900 });
  for (const id of LAEDEN) { const K = REG.karten.get(id); assert.ok(K.posten.length >= 8, id); assert.ok(K.zettel && K.nurEuro && K.stueck, id); for (const p of K.posten) assert.ok(p.euro > 0 && p.text && p.sagt, p.id);
    assert.ok([...REG.figuren.values()].filter(f => f.id.startsWith(`${id}-`)).length >= 2, id); const r = karte(id, T.welt.kontext()); assert.equal(r.ok, false, id); assert.match(r.grund, /9:00 bis 20:00/); }
  T.welt.stelle({ zeit: '12:00' }); T.vor(1); kaufe(T, 'shops-mechanikerladen', 'schiebermuetze'); const k = T.welt.kontext(); assert.equal(summe(k), 24, 'eine Mütze, nicht eine je Kopf'); assert.equal(T.e.sats, 900);
  for (const id of LAEDEN) assert.equal(karte(id, k).ok, true, `${id}: ${karte(id, k).grund}`);
  for (const p of REG.karten.get('shops-mechanikerladen').posten) if (p.id !== 'shops-schiebermuetze-kauf') { const vor = JSON.stringify([k.s.tasche, stand(k).pakete]); kaufe(T, 'shops-mechanikerladen', p.id.slice(6, -5)); assert.notEqual(JSON.stringify([T.welt.kontext().s.tasche, stand(T.welt.kontext()).pakete]), vor, p.id); }
  assert.equal(serviere('shops-mechanikerladen', 'shops-taschenuhr-kauf', T.welt.kontext()).ok, false, 'die Uhr hat man einmal');
});

test('Jeder Punkt der Läden, Fotostände und der Suite liegt neben einem Feld, das man von der Tür aus erreicht', () => {
  const feld = new Map(), erreicht = karte => { if (feld.has(karte)) return feld.get(karte); const G = gitter(KARTEN[karte]), a = naheFrei(G, ...KARTEN[karte].layouts[0].gate), da = new Set([a.join()]), q = [a]; while (q.length) { const [x, y] = q.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + i, y + j]; if (!da.has(n.join()) && G.frei(...n)) { da.add(n.join()); q.push(n); } } } feld.set(karte, da); return da; };
  const weit = [];
  for (const p of REG.punkte.values()) if (p.paket === 'shops') { const s = p.at || stellen(p.ort, p.platz, p.was)[p.i ?? 0], m = p.karte || ORTE[p.ort].map, da = erreicht(m); let d = 99; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (da.has([Math.floor(s[0]) + x, Math.floor(s[1]) + y].join())) d = Math.min(d, Math.hypot(x, y)); if (d > 2.3) weit.push(`${p.id} (${m} ${s.slice(0, 2)}): ${d.toFixed(1)}`); }
  assert.deepEqual(weit, []);
});

test('Sperriges bringt der Bote: eine Stunde später Meldung, auspacken, hinstellen, benutzen, einpacken', () => {
  const T = welt(); kaufe(T, 'shops-mechanikerladen', 'dampfmaschine'); let k = T.welt.kontext(); assert.equal(hat(k.s, 'shops-dampfmaschine'), 0); assert.equal(stand(k).pakete.length, 1);
  assert.equal(serviere('shops-mechanikerladen', 'shops-dampfmaschine-kauf', k).ok, false, 'schon bestellt'); assert.match(satz(oeffne(T, 'shops-pakete-suite')), /braucht eine Stunde/); T.welt.zu();
  T.vor(62); k = T.welt.kontext(); assert.ok(stand(k).pakete[0].da); assert.equal(T.welt.blatt?.name, 'Bote Lasse', 'ihr steht in der Suite: Er klopft selbst'); assert.match(satz(T.welt.blatt), /Mini-Dampfmaschine/); waehl(T, 'In die Diele'); T.welt.zu();
  oeffne(T, 'shops-pakete-suite'); waehl(T, 'Auspacken'); k = T.welt.kontext(); assert.equal(hat(k.s, 'shops-dampfmaschine'), 1); assert.equal(stand(k).pakete.length, 0);
  assert.match(satz(oeffne(T, 'shops-andenken')), /sind frei/); waehl(T, 'Mini-Dampfmaschine'); k = T.welt.kontext(); assert.equal(stand(k).regal.at(-1), 'shops-dampfmaschine', 'Großes kommt auf die Seekiste'); assert.equal(hat(k.s, 'shops-dampfmaschine'), 0);
  oeffne(T, `shops-platz-${PLATZ.length - 1}`); waehl(T, 'Anheizen'); k = T.welt.kontext(); assert.ok(stand(k).heiss['shops-dampfmaschine'] > k.l.ms);
  assert.ok(!oeffne(T, `shops-platz-${PLATZ.length - 1}`).wahl.some(w => /Anheizen/.test(w.text)), 'einmal am Tag'); waehl(T, 'Einpacken'); k = T.welt.kontext(); assert.equal(stand(k).regal.at(-1), null); assert.equal(hat(k.s, 'shops-dampfmaschine'), 1);
});

test('Bote nach Wahl: An der Kasse ins Hotel oder zum Ausgang, Angezogenes und Handwärmer bleiben bei euch', () => {
  const T = welt(); kaufe(T, 'shops-arktisstation', 'parka'); kaufe(T, 'shops-arktisstation', 'handwaermer'); kaufe(T, 'shops-schiffskammer', 'buddelschiff'); kaufe(T, 'shops-arktisstation', 'elchpulli'); kleide(T, 'shops-parka');
  T.view('park-arktisstation', 7, 8); T.vor(1); let k; T.welt.sprich('shops-arktisstation-kasse'); assert.ok(T.welt.blatt.wahl.some(w => /ins Hotel/.test(w.text))); waehl(T, 'zum Ausgang'); k = T.welt.kontext();
  assert.equal(hat(k.s, 'shops-parka'), 3, 'drei haben ihn an, der vierte geht mit'); assert.equal(hat(k.s, 'shops-handwaermer'), 3); assert.equal(hat(k.s, 'shops-buddelschiff'), 0); assert.deepEqual(stand(k).pakete.map(p => [p.d, p.wo]).sort(), ['shops-buddelschiff', 'shops-elchpulli', 'shops-parka'].map(d => [d, 'ausgang']));
  T.welt.zu(); T.vor(62); assert.match(JSON.stringify(T.e.gesagt), /Im Schließfach 528 am Ausgang/); oeffne(T, 'shops-pakete-ausgang'); waehl(T, 'Auspacken'); assert.equal(hat(T.welt.kontext().s, 'shops-elchpulli'), 1);
});

test('Kleidung wirkt: Weste in den Tempelsaal, Parka in die Eisbar, Ölzeug hält den Regen ab', () => {
  const T = welt('18:30'), k = T.welt.kontext(); kueche(k).tisch = { l: 'tempelsaal', tag: k.l.tag, um: 1110, ab: 1095, n: 3 }; // der Tisch ist frei: Jetzt entscheidet nur noch die Kleidung
  const tempel = 'park-pyramide.tempelsaal', eis = 'park-eisbar', ziel = [tempel, eis].map(o => (ORTE[o] ? o : Object.keys(ORTE).find(x => x.includes(o.split('.').at(-1).replace('park-', '')))));
  const art = () => ziel.map(o => zugang(o, T.welt.kontext())); const vorher = art(); wirke({ gib: { 'shops-weste': 5, 'shops-parka': 5 } }, k);
  kleide(T, 'shops-weste'); const mitWeste = art()[0]; kleide(T, 'shops-parka'); const mitParka = art()[1];
  assert.notDeepEqual([mitWeste.ok && vorher[0].ok, mitParka.ok && vorher[1].ok], [true, true], 'ohne kommt man nicht hinein'); assert.ok(mitParka.ok, mitParka.grund);
  assert.equal(vorher[0].ok, false); assert.match(vorher[0].grund, /etwas Feines|Leihsakko/, 'ohne Weste scheitert es an der Kleidung, nicht am Tisch'); assert.equal(mitWeste.ok, true, mitWeste.grund); assert.equal(art()[0].ok, false, 'der Parka ist nichts Feines'); assert.equal(vorher[1].ok, false);
  assert.ok(!/fein|Kleid|Sakko/i.test(mitWeste.grund || ''), mitWeste.grund);
  const nass = d => { const R = testWelt({ wetter: 'regen' }); R.welt.stelle({ zeit: '12:00', wetter: 'regen' }); R.view('park', 280.5, 420.5); R.vor(1); if (d) kleide(R, d); for (let i = 0; i < 20; i++) R.vor(1); return R.welt.kontext().s.werte.nass; };
  assert.ok(nass() > 60); assert.equal(nass('shops-oelzeug'), 0); assert.equal(nass('shops-parka'), 0);
});

test('Fotodruck: ohne Fahrt nur der Pappwagen, nach der Fahrt das Bild aus dem Mitfahr-Pass, Abzug in Mappe und Rahmen', () => {
  const T = welt(), bild = (tag, n = 1) => ({ wer: ['christian', 'viktor'], sitz: 0, wahl: 0, tag, min: 700, fotos: [{ nr: 0, tempo: 72, h: 2, g: 3 }, { nr: 1, tempo: 40, h: 9, g: 1 }].slice(0, n) }), S = b => STAENDE.find(s => s.b === b);
  assert.match(satz(oeffne(T, 'shops-foto-mlc')), /Auf den Bildern seid ihr nicht/); waehl(T, 'Pappwagen'); let k = T.welt.kontext(); assert.equal(stand(k).fotos.length, 1); assert.ok(stand(k).fotos[0].bild.pappe); assert.equal(summe(k), 12); assert.equal(k.s.pakete.bahnen?.bild?.mlc, undefined, 'Pappe klebt nicht im Pass'); assert.equal(hat(k.s, 'shops-mappe'), 1);
  k.s.pakete.bahnen = { v: 1, fahrten: 1, bild: { mlc: bild(k.l.tag - 1) } }; assert.equal(aufDemBild(k, S('mlc')), null, 'von gestern hängt nichts mehr'); k.s.pakete.bahnen.bild.mlc = bild(k.l.tag, 2); assert.equal(aufDemBild(k, S('mlc')).bild, k.s.pakete.bahnen.bild.mlc);
  assert.match(satz(oeffne(T, 'shops-foto-mlc')), /Da seid ihr.*Viktor/); waehl(T, 'Abzug kaufen'); k = T.welt.kontext(); assert.equal(summe(k), 24); assert.ok(!oeffne(T, 'shops-foto-mlc').wahl.some(w => /Abzug/.test(w.text)), 'ein Abzug je Bild');
  k.s.pakete.bahnen.bild.mlc.wahl = 1; assert.ok(oeffne(T, 'shops-foto-mlc').wahl.some(w => /Abzug/.test(w.text)), 'das der anderen Kamera ist ein anderes'); assert.equal(stand(k).fotos.at(-1).bild.wahl, 0, 'der Abzug ändert sich nicht mehr'); k.s.pakete.bahnen.bild.grabkammern = bild(k.l.tag); assert.equal(aufDemBild(k, S('wildwasser')).b, 'grabkammern', 'in der Pyramide ein Stand für beide Bahnen');
  oeffne(T, 'shops-fotowand'); waehl(T, 'aufhängen'); assert.equal(stand(T.welt.kontext()).wand.length, 2); assert.deepEqual(cleanShops(JSON.parse(JSON.stringify(stand(k)))).wand, stand(k).wand);
  T.welt.zu(); T.welt.benutze('shops-mappe'); assert.match(satz(T.welt.blatt), /2 Bilder/); T.welt.zu(); T.welt.stelle({ zeit: '21:00' }); T.vor(1); assert.match(satz(oeffne(T, 'shops-foto-mlc')), /schwarz/);
  for (const s of STAENDE) { assert.ok(existsSync(new URL(`../../art/park/shops/foto-${s.auch || s.b}.png`, import.meta.url)), `Pappwagen ${s.auch || s.b}: keine Kulisse`); const L = KARTEN[s.karte].layouts[0]; assert.ok(s.schirm[0] < L.map[0].length && s.schirm[1] < L.map.length && s.schirm[1] > 1, s.b); }
});

test('Grabungskiste braucht das Set, gibt dreimal am Tag etwas her und füllt die Sammlung', () => {
  const T = welt(); assert.match(satz(oeffne(T, 'shops-grabungskiste')), /mit bloßen Händen/i); T.welt.zu(); kaufe(T, 'shops-tempelwaechter', 'grabungsset');
  for (let i = 0; i < 3; i++) { oeffne(T, 'shops-grabungskiste'); waehl(T, 'Graben'); } assert.match(satz(oeffne(T, 'shops-grabungskiste')), /durchwühlt/); const n = Object.keys(T.welt.kontext().s.alben['shops-funde']).length; assert.ok(n >= 1 && n <= 3);
  for (let t = 0; t < 12; t++) { T.welt.zu(); T.vor(1440); for (let i = 0; i < 3; i++) { oeffne(T, 'shops-grabungskiste'); if (T.welt.blatt.wahl.some(w => w.text === 'Graben')) waehl(T, 'Graben'); } } assert.equal(Object.keys(T.welt.kontext().s.alben['shops-funde']).length, 6);
});

test('Hinter dem linken Regal im Tempelwächter liegt der Gang ins Herz der Pyramide', () => {
  const T = welt(); assert.match(satz(oeffne(T, 'shops-regal')), /Kratzer/); waehl(T, 'roten Buch'); assert.match(satz(oeffne(T, 'shops-regal')), /steht offen/);
  const t = T.welt.figuren.N.kanten['park-pyramide'].find(q => q.zu === 'park-u-herz-der-pyramide'); assert.ok(Math.hypot(t.x + 0.5 - 28.5, t.y + 0.5 - 13.5) < 1.5, 'die Tür ist da, wo das Regal steht');
});

test('Jedes Kreuz auf den vier Karten ist eine echte Tür: im Freien ein Kreuz, unten oder im Haus ein Kästchen, und der Text nennt die richtige Zahl', () => {
  const T = welt(), N = T.welt.figuren.N, ziele = [], ZAHL = ['', 'ein', 'Zwei', 'Drei', 'Vier']; T.view();
  for (const [d, [name, , l]] of Object.entries(KREUZE)) {
    for (const [x, y, drin] of l) { const m = drin || 'park', R = ORTE[m.replace('park-', 'park.')]?.rect || [0, 0], tuer = N.kanten[m].filter(e => e.x === x - R[0] && e.y === y - R[1]).map(e => e.zu); assert.equal(tuer.length, 1, `${name} ${x}/${y}: ${tuer}`); assert.match(tuer[0], /^park-u-/); ziele.push(tuer[0]);
      assert.equal(!!drin, !N.kanten.park.some(e => e.zu === tuer[0] && !e.her), `${tuer[0]}: Kästchen heißt, im Freien gibt es keine Tür`); }
    const D = REG.dinge.get(d), kaesten = l.filter(p => p[2]).length; assert.match(D.text, new RegExp(`${ZAHL[l.length]} Kreuz`, 'i'), d); assert.equal(/Kästchen/.test(D.text), kaesten > 0, d); assert.ok(kaesten < 2, 'der Text spricht von einem');
  }
  assert.deepEqual(ziele.map(z => z.slice(7)).sort(), ['dschungelversteck', 'eishoehle', 'grabkammer', 'kanalgrotte', 'maschinenkammer', 'untergrundgrotte', 'unterwasserkapsel', 'wasserfall', 'wasserfallgrotte', 'wurzelhoehle'], 'keine zweimal, keine leere');
  wirke({ gib: Object.fromEntries(Object.keys(KREUZE).map(d => [d, 1])) }, T.welt.kontext()); const E = planEbenen('park', T.welt.kontext()); assert.deepEqual(E.map(x => x.punkte.length), [2, 3, 4, 1]); for (const x of E) assert.equal(x.linien.length, x.punkte.length * 2);
});

test('Andenken sagen, wo sie hinkommen: Text, Aufstellen aus der Tasche in der Suite, unterwegs ein Wegweiser', () => {
  const T = welt(), alle = ['dampfmaschine', 'dreimaster', 'buddelschiff', 'laterne', 'mumie', 'schneekugel', 'polarlicht', 'eisbaer'].map(w => [`shops-${w}`, REG.dinge.get(`shops-${w}`)]);
  for (const [id, D] of alle) assert.match(D.text, /Suite 528 im Hafenhotel/, id);
  for (const z of ['shops-buddelschiff', 'shops-mumie']) { const D = REG.dinge.get(z); assert.equal(D.benutzen.text, 'Aufstellen'); wirke({ gib: z }, T.welt.kontext());
    T.view('park', 187, 116); T.vor(1); let k = T.welt.kontext(); assert.match(nutze(k, z), /Suite 528, fünfter Stock im Hafenhotel/); assert.equal(hat(k.s, z), 1, 'unterwegs bleibt es in der Tasche');
    T.view('park-hafenhotel-og5', 8, 137); T.vor(1); k = T.welt.kontext(); assert.match(nutze(k, z), /^Platz gefunden: /); assert.equal(hat(k.s, z), 0); assert.ok(stand(k).regal.includes(z)); }
  const k = T.welt.kontext(); stand(k).regal = stand(k).regal.map(x => x || 'shops-dreimaster'); wirke({ gib: 'shops-schneekugel' }, k); assert.match(nutze(k, 'shops-schneekugel'), /Alle sechs Plätze sind belegt/); assert.equal(hat(k.s, 'shops-schneekugel'), 1);
});

test('Postkarten kommen beantwortet zurück, Karten zeichnen Kreuze in den Plan, das Fernrohr liest die Schlangen der Simulation', () => {
  const T = welt(); kaufe(T, 'shops-tempelwaechter', 'postkarten'); T.welt.tasche(); T.welt.benutze('shops-postkarten'); waehl(T, 'Kapitän'); let k = T.welt.kontext(); assert.equal(hat(k.s, 'shops-postkarten'), 9); T.welt.zu(); T.vor(1440); assert.ok(T.welt.kontext().s.buch.some(e => /Sand ist nur Meer/.test(e.text)));
  assert.deepEqual(planEbenen('park', T.welt.kontext()), []); T.welt.stelle({ zeit: '12:00' }); T.vor(1); kaufe(T, 'shops-schiffskammer', 'seekarte'); const E = planEbenen('park', T.welt.kontext()); assert.equal(E.length, 1); assert.equal(E[0].punkte.length, 3); assert.equal(E[0].linien.length, 6);
  k = T.welt.kontext(); const l = kuerzeste(k); assert.ok(l.length > 5); assert.ok(l[0].minuten <= l.at(-1).minuten);
});

test('Mechanikerhose: Einmal am Tag hält einen jemand für Personal; der Stand hält Unsinn aus', () => {
  const T = welt('10:30'); wirke({ gib: 'shops-latzhose' }, T.welt.kontext()); kleide(T, 'shops-latzhose'); for (let i = 0; i < 400 && !T.welt.blatt; i++) T.vor(1); const b = T.welt.blatt; assert.ok(b?.name === 'Herr mit Parkplan' || T.welt.kontext().s.einmal['shops-verirrt'], 'er kommt irgendwann');
  for (const x of [null, 3, [], { regal: 'x', pakete: [{ d: 'fremd' }, { d: 'shops-becher', n: -4, ab: 'x' }], fotos: [{ b: 'mlc', w: ['a', 3] }, { b: 'nix' }], heiss: { a: 1 }, grab: 7 }]) { const c = cleanShops(x); assert.deepEqual(cleanShops(JSON.parse(JSON.stringify(c))), c); assert.equal(c.regal.length, 6); }
  const s = T.welt.kontext().s; assert.ok(cleanStand(JSON.parse(JSON.stringify(s))).pakete.shops);
});
