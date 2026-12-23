// Ibiza-Welt, Paket „entdecken“, Punkt 21: Fundbüro. Jede Fundsache taucht auf, jeder Besitzer bekommt, vermisst und erkennt sie.
import test from 'node:test';
import { K, REG, frisch, laufe, stell, punktFeld, nahDran, waehle, naechsterTag, figAn, insBoot, andereWachen, assert } from './entdecken-hilfe.mjs';
import { FUNDE, STELLEN, dingVon, verlorenHeute, verliere, vermisst } from '../../js/ibiza/entdecken/fund.js';
import { rnd, hashStr } from '../../js/ibiza/kern.js';
import { tagBeginn, versatzVon, stelle as stelleUhr, uhr } from '../../js/ibiza/uhr.js';
import { E, B, FUND, VERMERK, mein, clean, erreichbar } from '../../js/ibiza/entdecken/hilfen.js';
import { datei } from './hilfe.mjs';
import { verliereKarte } from '../../js/ibiza/zimmer/zuhause.js';

const aufTag = (T, tag, zeit = '12:00') => { stelleUhr({ versatz: versatzVon() + tagBeginn(tag) - uhr(T.e.t).ms + 60_000 }); T.welt.stelle({ zeit }); T.welt.takt(16); };
const holen = (T, f) => { // zum nächsten Urlaubstag springen, an dem sie liegt, und sie aufheben
  T.welt.stelle({ wetter: f.wenn?.wetter || 'schoen' });
  const t0 = T.welt.lage.tag; let tag = t0 + 1;
  while (rnd(tag, hashStr(f.kurz)) >= (f.p ?? 0.35) && tag < t0 + 200) tag++;
  aufTag(T, tag);
  assert.ok(verlorenHeute(T.welt.kontext(), f), `${f.kurz}: liegt heute`);
  const at = f.at[Math.floor(rnd(tag, hashStr(E(`fund-${f.kurz}`))) * f.at.length)], n = nahDran(f.karte, ...at);
  stell(T, f.karte, ...n);
  T.welt.punkt(E(`fund-${f.kurz}`));
  assert.ok(K.hat(T.welt.stand, dingVon(f)), `${f.kurz} aufgehoben`);
};
// Neben die Figur stellen und warten, bis sie mit diesem Text etwas sagt
const treffen = (T, figur, re, zeiten = ['09:20', '11:15', '13:30', '15:15', '18:45', '20:30', '06:30']) => {
  for (const z of [null, ...zeiten]) {
    if (z) T.welt.stelle({ zeit: z, wetter: 'schoen' });
    const p0 = figAn(T, figur); if (!p0 || !nahDran(p0.karte, Math.floor(p0.x), Math.floor(p0.y))) continue;
    stell(T, p0.karte, ...nahDran(p0.karte, Math.floor(p0.x), Math.floor(p0.y)));
    for (let i = 0; i < 60; i++) { if (T.welt.anliegen) T.welt.antworten(); if (T.welt.blatt) { if (re.test(T.welt.blatt.text || '')) return T.welt.blatt; T.welt.zu(); } laufe(T, 1); const p = figAn(T, figur); if (p?.karte === T.karte) { T.v.u.x = p.x + 0.8; T.v.u.y = p.y + 0.4; } }
  }
  return null;
};
const esc = s => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

test('Fundsachen: viele, überall verteilt, jede mit Bild, Geschichte, Finderlohn; jede Stelle erreichbar; jeden Tag liegt etwas anderes', () => {
  assert.ok(FUNDE.length >= 35, `${FUNDE.length} Fundsachen`);
  for (const f of FUNDE) {
    assert.ok(f.story.length > 20 && f.text && f.lohn > 0 && datei(`art/${B(`f-${f.kurz}`)}.png`), f.kurz);
    for (const [x, y] of f.at) assert.ok(nahDran(f.karte, x, y), `${f.kurz}: ${f.karte} ${x}/${y} nicht erreichbar`);
  }
  const T = frisch(); stell(T, 'out', 77, 57);
  const tage = Array.from({ length: 12 }, () => { naechsterTag(T); return vermisst(T.welt.kontext()).map(f => f.kurz); });
  assert.ok(tage.every(t => t.length >= 5 && t.length <= 24), `je Tag: ${tage.map(t => t.length)}`);
  assert.ok(new Set(tage.map(t => t.join())).size >= 11, 'wechselt je Urlaubstag');
});

test('Jede Fundsache: aufheben, ins Fundbuch, dem Besitzer zurückgeben (Lohn, Ruf, Gedächtnis); am Tag darauf wissen es Besitzer und Büro', () => {
  for (const f of FUNDE) {
    const T = frisch({ sats: 0, rng: () => 0.3 }); stell(T, 'out', 77, 57); holen(T, f);
    assert.ok(T.welt.stand.alben[FUND][dingVon(f)] != null, `${f.kurz}: Fundbuch`);
    const s0 = T.e.sats;
    if (f.von?.figur) {
      const b = treffen(T, f.von.figur, esc(f.von.frage)); assert.ok(b, `${f.kurz}: ${f.von.figur} fragt nie`);
      const r0 = T.welt.stand.ruf[f.von.kreis] || 0;
      assert.match(waehle(T, 'Hier. Gefunden.'), esc(f.von.dank.slice(0, 20)));
      assert.ok(!K.hat(T.welt.stand, dingVon(f)) && T.e.sats >= s0 + f.lohn && T.welt.stand.ruf[f.von.kreis] === r0 + 3 && T.welt.stand.merk[f.von.figur].fund === 1, f.kurz);
      assert.equal(T.welt.stand.zaehler.erwischt || 0, andereWachen(T));
      if (f.von.spaeter) { T.welt.zu(); naechsterTag(T); const w = treffen(T, f.von.figur, esc(f.von.spaeter.sagt.slice(0, 25))); assert.ok(w, `${f.kurz}: kommt am nächsten Tag nicht darauf zurück`); waehle(T, 'Danke!'); assert.ok(T.welt.stand.einmal[E(`sp-${f.kurz}`)] === 1e9); }
    } else if (f.zimmer) {
      const nr = mein(T.welt.kontext()).ziel[dingVon(f)], p = REG.punkte.get(E(`tuer-${nr}`)); assert.ok(p, `Tür ${nr}`);
      const q = punktFeld(p); assert.ok(erreichbar(q.karte).frei(q.x, q.y)); stell(T, q.karte, q.x, q.y);
      T.welt.punkt(E(`tuer-${nr === 4101 ? 4102 : 4101}`)); if (T.welt.blatt) assert.fail('falsche Tür geht auf');
      T.welt.punkt(E(`tuer-${nr}`)); waehle(T, `${f.name} zurückgeben`);
      assert.ok(!K.hat(T.welt.stand, dingVon(f)) && T.e.sats >= s0 + f.lohn && T.welt.stand.ruf.personal >= 2, f.kurz);
    }
    assert.ok(!(T.welt.stand.zaehler[E('behalten')] > 0), 'nichts behalten');
  }
});

test('Fundbüro: abgeben bei Frau Ferrer (gekürzt mit Vermerken) oder in den Kasten, Aushang nennt, was heute fehlt; ihr Gruß folgt der Vorgeschichte', () => {
  const f = FUNDE.find(x => x.kurz === 'gebiss'), T = frisch({ sats: 0 }); T.welt.stelle({ zeit: '09:30' }); stell(T, 'lobby-palace', 32, 23);
  const s = T.welt.stand, d = dingVon(f), geb = () => { T.welt.zu(); K.gib(s, d, 1); T.welt.takt(16); T.welt.sprich(E('ferrer')); return T.welt.blatt.text; };
  geb(); const v = waehle(T, 'Was wird heute vermisst?'); assert.match(v, /^Heute (gemeldet|ist nichts)/);
  geb(); waehle(T, 'Gebiss im Glas abgeben'); assert.equal(T.e.sats, Math.round(f.lohn * 0.4));
  s.flags[VERMERK] = 3; assert.match(geb(), /dreimal in meinem Buch/); const s1 = T.e.sats; waehle(T, 'Gebiss im Glas abgeben'); assert.equal(T.e.sats, s1 + Math.round(f.lohn * 0.15), 'Vermerke kosten Finderlohn');
  T.welt.zu(); T.welt.sprich(E('ferrer')); T.e.sats = 500; waehle(T, /^Vermerk streichen/); assert.equal(s.flags[VERMERK], 2);
  s.flags[VERMERK] = 0; s.zaehler[E('zurueck')] = 9; assert.match(geb(), /bester Finder/);
  s.zaehler[E('zurueck')] = 0; s.zaehler[E('behalten')] = 5; assert.match(geb(), /wird viel vermisst/);
  T.welt.zu(); T.welt.punkt(E('fundkasten')); waehle(T, 'Gebiss im Glas einwerfen'); assert.ok(!K.hat(s, d) && s.zaehler[E('buero')] === 3);
});

test('Behalten nützt etwas, aber der Besitzer erkennt es an einem; lügen merkt er sich', () => {
  for (const kurz of ['schuerze', 'schal', 'latschen', 'lesebrille']) {
    const f = FUNDE.find(x => x.kurz === kurz), T = frisch({ rng: () => 0.9 }); T.welt.stelle({ zeit: '09:20' }); stell(T, 'out', 77, 57);
    K.gib(T.welt.stand, dingVon(f), 1); K.trage(T.welt.stand, dingVon(f));
    assert.ok(treffen(T, f.von.figur, esc(f.von.meins)), `${kurz}: erkennt sie nicht`);
    assert.ok(T.welt.stand.ruf[f.von.kreis] === -2 && T.welt.stand.merk[f.von.figur].dieb === 1 && T.welt.stand.zaehler.erwischt >= 1);
    waehle(T, 'Das ist meins.'); assert.ok(!K.hat(T.welt.stand, dingVon(f)) && T.welt.stand.ruf[f.von.kreis] === -6, 'weggenommen');
  }
  const f = FUNDE.find(x => x.kurz === 'handy'), T = frisch(); T.welt.stelle({ zeit: '12:30' }); stell(T, 'out', 77, 57); K.gib(T.welt.stand, dingVon(f), 1);
  T.welt.benutze(dingVon(f)); assert.ok(K.hat(T.welt.stand, dingVon(f)), 'der Kurs-Blick verbraucht es nicht');
  treffen(T, f.von.figur, esc(f.von.frage)); waehle(T, 'Nein. Nie gesehen.'); assert.equal(T.welt.stand.merk[f.von.figur].luege, 1);
  T.welt.zu(); naechsterTag(T); assert.match(treffen(T, f.von.figur, esc(f.von.frage)).text, /Und diesmal ehrlich/);
  // jede behaltene Sache, die sich benutzen lässt, tut etwas
  for (const x of FUNDE.filter(y => y.nutzen?.benutzen)) {
    const U = frisch({ sats: 5000 }); stell(U, 'out', 77, 57); K.gib(U.welt.stand, dingVon(x), 1); K.gib(U.welt.stand, E('f-lesebrille'), 1);
    const w = x.nutzen.benutzen.wenn; if (w?.ort) { const o = [].concat(w.ort)[0], e = Object.entries(K.ORTE).find(([id, O]) => id === (o === '@zimmer' ? 'wing-3000.zimmer-3102' : o) || (o.startsWith('tag:') && O.tags.includes(o.slice(4)))); const N = erreichbar(e[1].map); let n = null; for (let yy = e[1].rect[1]; yy <= e[1].rect[3] && !n; yy++) for (let xx = e[1].rect[0]; xx <= e[1].rect[2] && !n; xx++) if (N.frei(xx, yy)) n = [xx, yy]; stell(U, e[1].map, ...n); }
    const vor = JSON.stringify([U.welt.stand.werte, U.welt.stand.zaehler, U.welt.stand.flags, U.welt.stand.zust, U.welt.stand.tasche, U.e.sats, U.e.toene]); U.e.gesagt.length = 0;
    U.welt.benutze(dingVon(x)); assert.notEqual(JSON.stringify([U.welt.stand.werte, U.welt.stand.zaehler, U.welt.stand.flags, U.welt.stand.zust, U.welt.stand.tasche, U.e.sats, U.e.toene]), vor, `${x.kurz}: benutzen ohne Folge (${U.e.gesagt})`);
  }
});

test('Gegen den Besitzer verwenden: jede solche Möglichkeit geht auf und hat Folgen', () => {
  for (const f of FUNDE.filter(x => x.von?.gegen)) {
    const T = frisch({ sats: 0, rng: () => 0.1 }); T.welt.stelle({ zeit: '09:20' }); stell(T, 'out', 77, 57); K.gib(T.welt.stand, dingVon(f), 1);
    for (const k of [].concat(f.von.gegen.wenn || [])) if (k.flag) T.welt.stand.flags[k.flag] = true;
    const b = treffen(T, f.von.figur, esc(f.von.frage)), vor = JSON.stringify([T.welt.stand.ruf, T.e.sats, T.welt.stand.werte.laune]); assert.ok(b, f.kurz);
    waehle(T, f.von.gegen.text); assert.notEqual(JSON.stringify([T.welt.stand.ruf, T.e.sats, T.welt.stand.werte.laune]), vor, f.kurz);
  }
});

test('Eigene Sachen gehen verloren (Filmriss, Wind auf dem Wasser) und lassen sich wiederfinden, am Tag danach im Büro; die Zimmerkarte liegt am Pool', () => {
  const T = frisch({ rng: () => 0 }); stell(T, 'out', 77, 57); const s = T.welt.stand;
  for (const d of Object.keys(s.tasche)) if (d !== 'zimmerkarte') K.nimm(s, d, s.tasche[d]);
  K.gib(s, 'dosenbier', 1); T.welt.stelle({ werte: { pegel: 90 } }); naechsterTag(T);
  assert.ok(!K.hat(s, 'dosenbier') && mein(T.welt.kontext()).weg.dosenbier?.wo === 'bar' && s.buch.some(b => /Filmriss/.test(b.text)));
  const q = punktFeld({ ort: STELLEN.bar.ort, platz: STELLEN.bar.platz, i: STELLEN.bar.i }), n = nahDran(q.karte, q.x, q.y); stell(T, 'out', ...n);
  T.welt.punkt(E('meins-bar')); assert.ok(K.hat(s, 'dosenbier') === 1 && !Object.keys(mein(T.welt.kontext()).weg).length);
  assert.ok(verliere(T.welt.kontext(), 'pool')); naechsterTag(T, 2); T.welt.stelle({ zeit: '09:30' }); stell(T, 'lobby-palace', 32, 23);
  s.zaehler[E('zurueck')] = 1; T.welt.sprich(E('ferrer')); assert.match(waehle(T, 'Ist etwas für mich abgegeben worden?'), /kostenlos: Dosenbier/); assert.equal(K.hat(s, 'dosenbier'), 1);
  for (const st of Object.values(STELLEN)) { const p = punktFeld(st); assert.ok(nahDran(p.karte, p.x, p.y), st.name); }
  verliereKarte(T.welt.kontext()); T.welt.zu(); stell(T, 'out', 50, 104); T.welt.punkt(E('fund-zimmerkarte')); assert.equal(K.hat(s, 'zimmerkarte'), 1, 'die eigene Zimmerkarte');
  // Wind auf dem Wasser: der Hut fliegt vom Boot und liegt dann am Strand
  const W = frisch({ rng: () => 0 }); stell(W, 'out', 100, 188); W.welt.stelle({ zeit: '10:00', gib: { 'zimmer-strohhut': 1 } }); K.trage(W.welt.stand, 'zimmer-strohhut'); assert.ok(insBoot(W));
  for (let i = 0; i < 300 && K.hat(W.welt.stand, 'zimmer-strohhut'); i++) W.vor(1);
  assert.ok(!W.welt.stand.an.kopf && mein(W.welt.kontext()).weg['zimmer-strohhut']?.wo === 'strand' && W.welt.stand.in, 'Hut weg, Gruppe noch an Bord');
  assert.deepEqual(clean({ weg: { 'x y': 1, dosenbier: { tag: 3, wo: 'bar' } }, ziel: { a: 'b', 'entdecken-f-krimi': 4107 } }), { weg: { dosenbier: { tag: 3, wo: 'bar' } }, ziel: { 'entdecken-f-krimi': 4107 } });
});

test('Versteigerung am Freitag, Kescher holt vom Beckengrund, Yoga, Emil malt am Tag nach dem Teddy', () => {
  const T = frisch({ sats: 3000, rng: () => 0.1 }); T.welt.stelle({ tag: 'fr', zeit: '17:10' }); stell(T, 'lobby-palace', 32, 23);
  assert.ok(T.welt.lage.ereignisse.includes(E('versteigerung')));
  T.welt.sprich(E('ferrer')); waehle(T, 'Zur Versteigerung'); assert.equal(T.welt.blatt.art, 'karte');
  for (const p of REG.karten.get(E('versteigerung')).posten) { T.welt.bestelle(p.id); T.welt.takt(40_000); }
  assert.ok(T.e.sats === 3000 - 1150 && K.hat(T.welt.stand, E('regenschirm')) && K.hat(T.welt.stand, E('sardine')) === 4);
  const P = frisch({ sats: 0, rng: () => 0.1 }), g = punktFeld(REG.punkte.get(E('poolgrund'))); stell(P, 'out', ...nahDran('out', g.x, g.y)); P.welt.punkt(E('poolgrund')); assert.equal(P.e.sats, 0, 'ohne Kescher nichts');
  K.gib(P.welt.stand, E('f-kescher'), 1); P.welt.takt(1100); P.welt.punkt(E('poolgrund')); assert.equal(P.e.sats, 210);
  const Y = frisch(); Y.welt.stelle({ zeit: '06:30' }); stell(Y, 'beachouse', 21, 12); Y.welt.sprich(E('solveig')); if (!Y.welt.blatt.wahl.length) { Y.welt.zu(); Y.welt.sprich(E('solveig')); }
  waehle(Y, 'Mitmachen'); if (Y.welt.blatt?.dann) Y.welt.weiter(); laufe(Y, 10); assert.equal(Y.welt.stand.zaehler[E('yoga')], 1);
  const M = frisch(); M.welt.stelle({ zeit: '09:30' }); stell(M, 'kids', 18, 12); M.welt.stand.merk[E('emil')] = { fund: 1, fundtag: M.welt.lage.tag - 1 }; M.welt.stand.einmal[E('su-teddy')] = M.welt.stand.einmal[E('su-schwimmfluegel')] = M.welt.lage.tag;
  M.welt.sprich(E('emil')); assert.ok(K.hat(M.welt.stand, E('emilbild')), M.welt.blatt.text);
});

test('Suchauftrag: Wer etwas vermisst, spricht die Gruppe am selben Tag an und sagt, wo es liegen könnte (einmal am Tag, im Tagebuch)', () => {
  for (const f of FUNDE.filter(x => x.von?.figur?.startsWith('familie') || x.kurz === 'ehering')) {
    const T = frisch(); stell(T, 'out', 77, 57); T.welt.stelle({ wetter: 'schoen' });
    let tag = T.welt.lage.tag + 1; while (rnd(tag, hashStr(f.kurz)) >= (f.p ?? 0.35)) tag++;
    aufTag(T, tag, '09:20');
    for (const o of FUNDE) if (o !== f) T.welt.stand.einmal[E(`su-${o.kurz}`)] = tag; // von sich aus fragen höchstens zwei am Tag: hier nur dieser
    const b = treffen(T, f.von.figur, esc(f.von.wo)); assert.ok(b, `${f.kurz}: kein Suchauftrag`);
    if (b.wahl.length) waehle(T, 'Ich halte die Augen offen.');
    assert.ok(T.welt.stand.buch.some(x => x.text.startsWith('Suchauftrag (') && x.text.includes(f.gegend)) && T.welt.stand.zaehler[E('auftrag')] === 1, f.kurz);
  }
});
