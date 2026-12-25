// Paket „weltlauf“: alles einmal durch die Laufzeit (jede Figur, jeder Punkt, jede Option mit gutem und schlechtem Würfel, jede Karte, jede
// Aktivität), der Notausgang im Kern, das Fundalbum von entdecken, die Leistung bei vollen Ereignissen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { PHASEN } from '../../js/ibiza/uhr.js';
import { pruefePaket, fakeG } from './hilfe.mjs';
import { welt, mein, paket } from './weltlauf-hilfe.mjs';

const KARTEN = ['out', 'lobby-palace', 'la-sal', 'sa-prunera', 'savina', 'personal', 'wing-3000', 'xtra-time'];
// Lagen, in denen zusammen alles vorkommt: jedes Ereignis, jede Phase, jeder Themenabend trocken und nass, jedes Wetter
const LAGEN = [...mein(K.REG.ereignisse).map(E => ({ ereignis: E.id })), ...PHASEN.map(P => ({ zeit: P.von, tag: 'mi' })), ...K.WT.flatMap(tag => ['schoen', 'regen'].map(wetter => ({ zeit: '20:10', tag, wetter }))), ...['regen', 'flut', 'nachflut'].map(wetter => ({ zeit: '14:00', tag: 'do', wetter })), ...['fr', 'mo'].map(tag => ({ zeit: '16:00', tag })), { zeit: '10:00', tag: 'so' }, { zeit: '17:20', tag: 'sa', wetter: 'regen' }, { zeit: '18:46', tag: 'sa', wetter: 'regen' }];
const LADENSCHLUSS = [['spa', '20:47'], ['gym', '21:47'], ['shop', '21:47'], ['la-sal', '21:17'], ['kongress', '19:47'], ['kids', '19:02']].map(([karte, zeit]) => [{ zeit, tag: 'di' }, karte]); // Verstecke und Hanteln gibt es nur kurz vor Schluss (schluss.js)
const BEUTE = { dosenbier: 5, handtuch: 2, 'weltlauf-gutschein': 3, 'weltlauf-einladung': 1, 'weltlauf-attest': 1, 'weltlauf-autogramm': 1, 'weltlauf-ente': 1, 'weltlauf-flipflop': 1, 'weltlauf-flaschenpost': 1, 'weltlauf-schwimmfluegel': 1 };

test('Pflichtprüfung', () => { pruefePaket('weltlauf'); });

test('Jede Figur, jeder Punkt, jede Gesprächsoption (gut und schlecht) und jede Karte wird benutzt; der Stand bleibt gültig', () => {
  const punkte = new Set(mein(K.REG.punkte).filter(p => !p.passiv).map(p => p.id)), figuren = new Set(mein(K.REG.figuren).map(f => f.id)), karten = new Set(mein(K.REG.karten).map(x => x.id)), optionen = new Set(), stumm = [];
  const klicke = (T, oeffne, name) => { // alle Optionen eines Gesprächs, jede mit w = 0.01 und 0.99, eine Ebene tiefer dasselbe
    const n = T.welt.blatt?.wahl?.length || 0; if (!T.welt.blatt?.text) stumm.push(name);
    for (let i = 0; i < n; i++) for (const w of [0.01, 0.99]) {
      T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab'); T.s().einmal = {}; T.welt.stelle({ gib: BEUTE }); T.w = w; oeffne(); const o = T.welt.blatt?.wahl?.[i]; if (!o || o.aus) continue;
      T.welt.waehle(i); optionen.add(`${name}:${o.text}`);
      for (let tief = 0; tief < 3 && T.welt.blatt?.art === 'rede' && T.welt.blatt.wahl.length; tief++) { const j = T.welt.blatt.wahl.findIndex(x => !x.aus); if (j < 0) break; optionen.add(`${name}:${T.welt.blatt.wahl[j].text}`); T.welt.waehle(j); }
      if (T.welt.blatt?.art === 'rede') T.welt.weiter(); if (T.welt.akt) T.welt.aktKnopf('ab'); T.welt.steigAus(); T.welt.zu();
      for (const [g, v] of Object.entries(T.s().werte)) assert.ok(Number.isFinite(v), `${name}: ${g}`);
    }
  };
  for (const [L, karte] of [...LAGEN.flatMap(L => KARTEN.map(karte => [L, karte])), ...LADENSCHLUSS]) {
    const T = welt({ sats: 1e6, wetter: L.wetter || 'schoen' }); T.geh(karte, karte === 'out' ? 60 : 20, karte === 'out' ? 64 : 20); T.welt.stelle({ wetter: 'schoen', ...L }); T.vor(1); T.vor(6); T.s().flags['weltlauf-g-gast'] = true; T.s().einmal['weltlauf-schatzkarte'] = T.welt.lage.tag;
    for (const id of [...punkte]) { T.s().einmal['weltlauf-schatzkarte'] = T.welt.lage.tag; const p = K.REG.punkte.get(id), oeffne = () => T.punkt(p.jede ? `${id}#0` : id), vor = [T.e.gesagt.length, JSON.stringify(T.s())]; const b = oeffne(); if (!b && T.e.gesagt.length === vor[0] && JSON.stringify(T.s()) === vor[1]) continue; punkte.delete(id); if (b?.art === 'karte') karten.delete(b.id); if (b?.art === 'rede') klicke(T, oeffne, id); T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab'); }
    if (karte === 'out') for (const id of [...figuren]) { const p = T.wo(id)[0]; if (!p) continue; figuren.delete(id); if (K.REG.figuren.get(id).rede && T.sprich(id)) klicke(T, () => T.sprich(id), id); T.welt.zu(); }
  }
  assert.deepEqual([[...punkte], [...figuren], stumm], [[], [], []], 'nie benutzt bzw. stumm');
  for (const id of karten) assert.ok(mein(K.REG.figuren).some(f => JSON.stringify(f.rede || []).includes(`"${id}"`)), `Karte ${id} öffnet eine Figur`);
  assert.ok(optionen.size > 140, `Optionen benutzt: ${optionen.size}`);
});

test('Jeder Posten jeder Karte lässt sich bestellen und wirkt', () => {
  for (const x of mein(K.REG.karten)) for (const p of x.posten) { const T = welt(); T.w = 0.9; T.an('platz-lobby-west'); T.vor(1); T.welt.stelle({ werte: { pegel: 50, nass: 50, sonne: 50, satt: 40, 'weltlauf-heimweh': 50 }, gib: { 'weltlauf-gutschein': 1 } }); T.s().zust['weltlauf-grummeln'] = 1e15; const k = { ...T.welt.kontext(), rng: () => 0.9 }; const v = JSON.stringify([T.s().werte, T.s().tasche, T.s().ruf]); K.wirke(p.wirkung, k); assert.notEqual(JSON.stringify([T.s().werte, T.s().tasche, T.s().ruf]), v, p.id); assert.ok(p.text && p.name, p.id); }
});

test('Jede Aktivität läuft bis zum Ende und hinterlässt etwas', () => {
  const lage = { 'weltlauf-bank': { zeit: '15:30' }, 'weltlauf-sonnenaufgang': { zeit: '06:00' }, 'weltlauf-sonnenuntergang': { zeit: '19:30' }, 'weltlauf-nickerchen': { zeit: '15:30' }, 'weltlauf-sterne': { zeit: '22:30' }, 'weltlauf-stapeln': { ereignis: 'weltlauf-liegenstapeln' }, 'weltlauf-polonaise': { zeit: '20:30', tag: 'sa' }, 'weltlauf-koffer': { ereignis: 'weltlauf-reisebus' }, 'weltlauf-mitziehen': { ereignis: 'weltlauf-jga' }, 'weltlauf-demo': { ereignis: 'weltlauf-streik' }, 'weltlauf-warteschleife': { ereignis: 'weltlauf-fluglotsen' }, 'weltlauf-regentanz': { wetter: 'regen' }, 'weltlauf-sandsack': { wetter: 'regen' }, 'weltlauf-wischen': { wetter: 'nachflut' }, 'weltlauf-bergen': { wetter: 'nachflut' }, 'weltlauf-schaufeln-0': { wetter: 'nachflut' }, 'weltlauf-schaufeln-1': { wetter: 'nachflut' } };
  for (const A of mein(K.REG.aktivitaeten)) {
    const T = welt(); T.w = 0.2; if (A.ort) T.an(A.ort); else T.geh('out', 60, 64); if (A.id === 'weltlauf-bank') T.geh('out', 77.3, 95.9); T.welt.stelle({ zeit: '12:00', ...lage[A.id] }); T.vor(1); const v = JSON.stringify([T.s().alben, T.s().einmal, T.s().zust, T.s().ruf]);
    if (A.wenn && !lage[A.id]) assert.fail(`${A.id}: Lage fehlt`); T.welt.starteAkt(A.id); assert.equal(T.welt.akt?.id, A.id, `${A.id}: ${T.e.gesagt.slice(-1)}`);
    if (A.form === 'weg') { const O = K.ORTE[A.ziel], g = T.welt.figuren.N.G[O.map], f = F.naheFrei(g, (O.rect[0] + O.rect[2]) / 2, (O.rect[1] + O.rect[3]) / 2); T.geh(O.map, f[0] + 0.5, f[1] + 0.5); }
    for (let i = 0; i < 60 && T.welt.akt; i++) T.welt.takt(250);
    assert.ok(!T.welt.akt && T.s().zaehler[`akt:${A.id}`] === 1, `${A.id}: zu Ende (${T.e.gesagt.slice(-1)})`); assert.notEqual(JSON.stringify([T.s().alben, T.s().einmal, T.s().zust, T.s().ruf]), v, A.id);
  }
});

test('Dinge zum Benutzen und Tragen; jede Wetterlage lässt sich zeichnen', () => {
  const T = welt(); T.geh('out', 60, 64, 3); T.vor(1);
  for (const D of mein(K.REG.dinge)) { T.welt.stelle({ gib: { [D.id]: 1 }, werte: { 'weltlauf-heimweh': 60 } }); if (D.platz) { T.welt.benutze(D.id); assert.ok(K.traegt(T.s(), D.id), D.id); } else if (D.benutzen) { const n = T.e.gesagt.length; T.welt.benutze(D.id); assert.ok(T.e.gesagt.length > n, D.id); } else assert.ok(D.text, D.id); }
  for (const L of LAGEN) { T.welt.stelle({ wetter: 'schoen', ...L }); T.vor(2); for (const e of ['boden', 'figuren', 'oben']) T.v.ebene.male(e, fakeG(), { x0: 40, y0: 40, x1: 110, y1: 120 }, 1000); }
});

test('Notausgang im Kern: klang mit vor: true steht vor der Grundkulisse, das Feld selbst bleibt nicht in den Daten; ohne vor gilt die alte Reihenfolge', () => {
  K.installPaket({ id: 'eins', orte: { gavina: { klang: [{ wenn: { phase: 'pool' }, rauschen: { laut: 0.11 } }] } } }); K.installPaket({ id: 'zwei', orte: { gavina: { klang: [{ rauschen: { laut: 0.22 } }, { vor: true, wenn: { thema: true }, rauschen: { laut: 0.33 } }] } } });
  const l = K.REG.orte.get('gavina').klang, laut = x => l.findIndex(q => q.rauschen?.laut === x); assert.ok(laut(0.33) === 0 && laut(0.11) < laut(0.22) && laut(0.11) > 0 && l.every(q => !('vor' in q)));
});

test('Notausgang in der Oberfläche: der Test-Knopf zeigt alle Ereignisse', () => { const t = readFileSync(new URL('../../js/ibiza/ui.js', import.meta.url), 'utf8'); assert.ok(/\[\.\.\.REG\.ereignisse\.values\(\)\]\.map\(/.test(t) && !/ereignisse\.values\(\)\]\.slice/.test(t)); });

test('Treibgut landet im Fundalbum von entdecken, sobald es das gibt', () => {
  if (!K.REG.sammlungen.has('entdecken-fund')) K.REG.sammlungen.set('entdecken-fund', { id: 'entdecken-fund', name: 'Fundbüro', belohnung: [], eintraege: [], paket: 'entdecken' });
  const e = paket.sammlungen['entdecken-fund'].eintraege; assert.equal(e.length, 5); const S = K.REG.sammlungen.get('entdecken-fund'); for (const x of e) if (!S.eintraege.some(y => y.id === x.id)) S.eintraege.push(x);
  const T = welt({ wetter: 'nachflut' }); T.geh('out', 60, 64); T.vor(1); T.punkt('weltlauf-gut-ente'); assert.ok(T.s().alben['entdecken-fund']['weltlauf-fund-ente'] != null);
});

test('Leistung weltlauf: volle Ereignisse mit allen Figuren kosten im Schnitt unter 3 ms je Bild', () => {
  const n = mein(K.REG.figuren).reduce((s, f) => s + (f.n || 1), 0); let schlimm = 0;
  for (const id of ['weltlauf-hochzeit', 'weltlauf-feueralarm', 'weltlauf-fluglotsen', 'weltlauf-jga']) { const T = welt(); T.geh('out', 60, 64, 3); T.zu(id, 6); const g = fakeG(); for (let i = 0; i < 60; i++) { T.e.t += 16; T.welt.takt(16); } const t0 = performance.now(); for (let i = 0; i < 300; i++) { T.e.t += 16; T.welt.takt(16); for (const e of ['boden', 'figuren', 'oben']) T.v.ebene.male(e, g, { x0: 45, y0: 48, x1: 80, y1: 108 }, i * 16); } schlimm = Math.max(schlimm, (performance.now() - t0) / 300); }
  console.log(`# weltlauf: ${n} Figuren, ${mein(K.REG.punkte).length} Punkte, langsamstes Ereignis ${schlimm.toFixed(2)} ms je Bild`); assert.ok(schlimm < 3, `${schlimm.toFixed(2)} ms`);
});
